// Erasure of one user's data (GDPR). Used only by api/admin.js (action data_request_execute).
// Every step is idempotent: running the whole procedure again after an interruption finishes the job.
// Nothing here logs personal data; summaries and errors carry only counters and short codes.
const { env, rest, UUID_RE, reference } = require('./_db');
const { sendMail } = require('./_notify');

// Assumption to be confirmed with the accountant (see NASTAVAK.md).
const ACCOUNTING_RETENTION_YEARS = 10;
const STALE_PROCESSING_MS = 10 * 60 * 1000;
const PAGE = 100;

function serviceHeaders(extra = {}) {
  const { service } = env();
  return { apikey: service, Authorization: `Bearer ${service}`, ...extra };
}

function tableMissing(result) {
  return result.status === 404 || /PGRST205|does not exist/i.test(result.text || '');
}

async function authUser(userId) {
  const response = await fetch(`${env().url}/auth/v1/admin/users/${encodeURIComponent(userId)}`, { headers: serviceHeaders() });
  if (response.status === 404) return { exists: false };
  if (!response.ok) throw new Error('auth');
  const data = await response.json();
  return data?.id === userId ? { exists: true, email: data.email || '', confirmed: Boolean(data.email_confirmed_at) } : { exists: false };
}

// All file paths under a prefix (folders are walked), with paging.
async function listFiles(prefix, depth = 0) {
  if (depth > 6) throw new Error('storage');
  const files = [];
  for (let offset = 0; ; offset += PAGE) {
    const response = await fetch(`${env().url}/storage/v1/object/list/documents`, {
      method: 'POST', headers: serviceHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ prefix, limit: PAGE, offset, sortBy: { column: 'name', order: 'asc' } })
    });
    if (!response.ok) throw new Error('storage');
    const items = await response.json();
    if (!Array.isArray(items)) throw new Error('storage');
    for (const item of items) {
      if (typeof item?.name !== 'string' || !item.name || item.name.includes('/')) throw new Error('storage');
      const path = `${prefix.replace(/\/$/, '')}/${item.name}`;
      if (item.id === null || item.id === undefined) files.push(...await listFiles(path, depth + 1));
      else files.push(path);
    }
    if (items.length < PAGE) return files;
  }
}

async function deleteFiles(paths) {
  for (let index = 0; index < paths.length; index += PAGE) {
    const response = await fetch(`${env().url}/storage/v1/object/documents`, {
      method: 'DELETE', headers: serviceHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ prefixes: paths.slice(index, index + PAGE) })
    });
    if (!response.ok) throw new Error('storage');
  }
}

function retainedOrder(order) {
  return order.payment_mode === 'live' && Boolean(order.paid_at);
}

function retainUntil(paidAt) {
  const date = new Date(paidAt);
  date.setUTCFullYear(date.getUTCFullYear() + ACCOUNTING_RETENTION_YEARS);
  return date.toISOString().slice(0, 10);
}

// What would be removed and kept. Reads only.
async function preview(userId) {
  const [cases, orders, files, owner] = await Promise.all([
    rest(`cases?select=id&user_id=eq.${userId}`, { as: 'service' }),
    rest(`orders?select=id,payment_mode,paid_at&user_id=eq.${userId}`, { as: 'service' }),
    listFiles(`users/${userId}`),
    authUser(userId)
  ]);
  if (!cases.ok || !orders.ok) throw new Error('database');
  const orderRows = orders.data || [];
  return {
    cases: (cases.data || []).length,
    orders_deleted: orderRows.filter(order => !retainedOrder(order)).length,
    orders_retained: orderRows.filter(retainedOrder).length,
    documents: files.length,
    account_exists: owner.exists
  };
}

async function patchRequest(id, body) {
  return rest(`data_requests?id=eq.${id}`, { as: 'service', method: 'PATCH', body: { ...body, updated_at: new Date().toISOString() }, prefer: 'return=representation' });
}

// Atomically takes the request for processing. Only one caller can win.
async function claim(id, attempts) {
  const now = new Date().toISOString();
  const patch = { status: 'processing', processing_started_at: now, attempts: attempts + 1, last_error_code: null, updated_at: now };
  const fresh = await rest(`data_requests?id=eq.${id}&kind=eq.delete&status=in.(pending,failed)`, { as: 'service', method: 'PATCH', body: patch, prefer: 'return=representation' });
  if (fresh.ok && fresh.data?.length) return fresh.data[0];
  const stale = new Date(Date.now() - STALE_PROCESSING_MS).toISOString();
  const taken = await rest(`data_requests?id=eq.${id}&kind=eq.delete&status=eq.processing&processing_started_at=lt.${stale}`, { as: 'service', method: 'PATCH', body: patch, prefer: 'return=representation' });
  return taken.ok && taken.data?.length ? taken.data[0] : null;
}

// Returns { status, body } for the HTTP response.
async function execute(id, { adminEmails }) {
  const found = await rest(`data_requests?select=id,user_id,kind,status,attempts,summary&id=eq.${id}`, { as: 'service' });
  if (tableMissing(found)) return { status: 503, body: { ok: false, code: 'unavailable' } };
  if (!found.ok) return { status: 502, body: { ok: false, code: 'database' } };
  const row = found.data?.[0];
  if (!row || row.kind !== 'delete') return { status: 404, body: { ok: false, code: 'not_found' } };
  if (row.status === 'completed') return { status: 200, body: { ok: true, already: true } };
  if (row.status === 'cancelled') return { status: 409, body: { ok: false, code: 'cancelled' } };
  const userId = row.user_id;
  if (!userId || !UUID_RE.test(userId)) return { status: 409, body: { ok: false, code: 'no_user' } };

  let owner;
  try { owner = await authUser(userId); } catch { return { status: 502, body: { ok: false, code: 'auth' } }; }
  if (owner.exists && adminEmails.includes(String(owner.email).toLowerCase())) {
    return { status: 409, body: { ok: false, code: 'admin_account' } };
  }

  const taken = await claim(id, row.attempts || 0);
  if (!taken) return { status: 409, body: { ok: false, code: 'not_claimable' } };

  const summary = { ...(taken.summary || row.summary || {}) };
  const add = (key, count) => { summary[key] = (Number(summary[key]) || 0) + count; };
  const step = async name => {
    const saved = await patchRequest(id, { step: name, summary });
    if (!saved.ok) throw new Error('database');
  };
  let current = 'storage';
  try {
    // 1. Files, found by prefix so that orphaned files are removed too.
    const files = await listFiles(`users/${userId}`);
    await deleteFiles(files);
    if ((await listFiles(`users/${userId}`)).length) throw new Error('storage_leftover');
    add('documents', files.length);
    await step('storage');

    // 2. Cases (name, e-mail, phone, description, notes, replies).
    current = 'cases';
    const cases = await rest(`cases?user_id=eq.${userId}`, { as: 'service', method: 'DELETE', prefer: 'return=representation' });
    if (!cases.ok) throw new Error('database');
    add('cases', (cases.data || []).length);
    // Related personal data in tables that exist only in some environments (404 = table not there).
    for (const table of ['gdpr_requests', 'consents', 'notification_log']) {
      const purged = await rest(`${table}?user_id=eq.${userId}`, { as: 'service', method: 'DELETE', prefer: 'return=minimal' });
      if (!purged.ok && !tableMissing(purged)) throw new Error('database');
    }
    await step('cases');

    // 3. Orders: unpaid and demo orders are deleted; paid live orders stay without personal data.
    current = 'orders';
    const orders = await rest(`orders?select=id,payment_mode,paid_at&user_id=eq.${userId}`, { as: 'service' });
    if (!orders.ok) throw new Error('database');
    let deleted = 0;
    let retained = 0;
    for (const order of orders.data || []) {
      if (retainedOrder(order)) {
        const scrubbed = await rest(`orders?id=eq.${order.id}`, {
          as: 'service', method: 'PATCH', prefer: 'return=minimal',
          body: {
            user_id: null, note: null, explanation: null, admin_notes: null,
            document_path: null, document_name: null, document_mime: null, document_size: null,
            anonymized_at: new Date().toISOString(), retain_until: retainUntil(order.paid_at)
          }
        });
        if (!scrubbed.ok) throw new Error('database');
        retained += 1;
      } else {
        const removed = await rest(`orders?id=eq.${order.id}`, { as: 'service', method: 'DELETE', prefer: 'return=minimal' });
        if (!removed.ok) throw new Error('database');
        deleted += 1;
      }
    }
    add('orders', deleted);
    add('orders_retained', retained);
    await step('orders');

    // 4. The account itself (404 means it is already gone).
    current = 'auth';
    const removedUser = await fetch(`${env().url}/auth/v1/admin/users/${encodeURIComponent(userId)}`, { method: 'DELETE', headers: serviceHeaders() });
    if (!removedUser.ok && removedUser.status !== 404) throw new Error('auth');

    // 5. Finish.
    current = 'complete';
    const now = new Date().toISOString();
    const done = await patchRequest(id, { status: 'completed', completed_at: now, step: 'done', summary, last_error_code: null });
    if (!done.ok) throw new Error('database');
  } catch (error) {
    const code = String(error?.message || '').replace(/[^a-z_]/g, '').slice(0, 50) || current;
    await patchRequest(id, { status: 'failed', last_error_code: code, summary }).catch(() => null);
    return { status: 502, body: { ok: false, code, step: current } };
  }

  let emailSent = false;
  if (owner.exists && owner.confirmed && owner.email) emailSent = await sendMail(owner.email, 'delete_done', reference(id), taken.language);
  return { status: 200, body: { ok: true, summary, emailSent } };
}

module.exports = { execute, preview, listFiles, deleteFiles, authUser, tableMissing, ACCOUNTING_RETENTION_YEARS };
