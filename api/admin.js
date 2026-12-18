const { rateLimit } = require('./_rate');
// Administration for the service owner: list cases and orders, open documents through
// short-lived links, change status, write internal notes and deliver explanations.
// Access: signed-in user with a confirmed e-mail listed in the ADMIN_EMAILS env variable
// (comma-separated). Everything is checked here on the server; the page only hides the menu.
// Database writes use the service role key, which never leaves the server.
const { getUser, sendJson } = require('./_auth');
const { env, rest, UUID_RE, clip, reference } = require('./_db');
const { withdrawConsent } = require('./_consent');
const { audit } = require('./_audit');
const { sendMail } = require('./_notify');
const erase = require('./_erase');
const { SITE } = require('./_db');

const CASE_STATUSES = ['novo', 'u_obradi', 'zatvoreno'];
// "placeno" is never set by hand: payment must come from the payment confirmation.
const ORDER_STATUSES = ['u_obradi', 'otkazano'];
const SIGNED_URL_SECONDS = 600;

function adminEmails() {
  return String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(item => item.trim().toLowerCase())
    .filter(Boolean);
}

async function checkAdmin(req) {
  const user = await getUser(req);
  if (!user) return { status: 401, code: 'auth_required' };
  const allowed = user.confirmed && adminEmails().includes(String(user.email).toLowerCase());
  if (!allowed) return { status: 403, code: 'forbidden', user };
  const requireMfa = process.env.VERCEL_ENV === 'production' || process.env.ADMIN_REQUIRE_MFA !== '0';
  if (requireMfa && user.aal !== 'aal2') return { status: 403, code: 'mfa_required', user };
  if (!env().service) return { status: 503, code: 'not_configured', user };
  return { user };
}

// id -> e-mail for the account owners (orders store only user_id).
async function userEmails() {
  const { url, service } = env();
  try {
    const response = await fetch(`${url}/auth/v1/admin/users?per_page=1000`, { headers: { apikey: service, Authorization: `Bearer ${service}` } });
    if (!response.ok) return {};
    const data = await response.json();
    const users = Array.isArray(data?.users) ? data.users : [];
    return Object.fromEntries(users.map(user => [user.id, user.email || '']));
  } catch {
    return {};
  }
}

async function signedUrl(path) {
  const { url, service } = env();
  const response = await fetch(`${url}/storage/v1/object/sign/documents/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn: SIGNED_URL_SECONDS })
  });
  if (!response.ok) return null;
  const data = await response.json().catch(() => null);
  const signed = data?.signedURL || data?.signedUrl;
  if (!signed) return null;
  return /^https?:/i.test(signed) ? signed : `${url}/storage/v1${signed.startsWith('/') ? '' : '/'}${signed}`;
}

async function overview() {
  const [cases, orders, emails] = await Promise.all([
    rest('cases?select=id,created_at,status,language,name,email,phone,problem,problem_id,description,document_path,document_name,notes,user_id,reply,replied_at,lifecycle_status,payment_status,assigned_to,due_at&order=created_at.desc&limit=200', { as: 'service' }),
    rest('orders?select=*&order=created_at.desc&limit=200', { as: 'service' }),
    userEmails()
  ]);
  if (!cases.ok) return null;
  return {
    cases: (cases.data || []).map(row => ({
      id: row.id, reference: reference(row.id), created_at: row.created_at, status: row.status, language: row.language,
      name: row.name, email: row.email, phone: row.phone, problem: row.problem, problem_id: row.problem_id,
      description: row.description, document_name: row.document_name, has_document: Boolean(row.document_path),
      notes: row.notes, reply: row.replied_at ? row.reply : null, replied_at: row.replied_at,
      lifecycle_status: row.lifecycle_status, payment_status: row.payment_status, assigned_to: row.assigned_to, due_at: row.due_at, owner: row.user_id ? (emails[row.user_id] || 'račun') : null
    })),
    orders: (orders.ok ? orders.data || [] : []).map(row => ({
      id: row.id, reference: reference(row.id), created_at: row.created_at, status: row.status, service: row.service,
      language: row.language, price_czk: row.price_czk, price_is_demo: row.price_is_demo, payment_mode: row.payment_mode,
      paid_at: row.paid_at, note: row.note, document_name: row.document_name, has_document: Boolean(row.document_path),
      explanation: row.explanation, delivered_at: row.delivered_at, admin_notes: row.admin_notes,
      customer_email: emails[row.user_id] || ''
    })),
    ordersAvailable: orders.ok
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, code: 'method' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  const access = await checkAdmin(req);
  if (body.action === 'me') return sendJson(res, access.status === 401 ? 401 : access.code === 'mfa_required' ? 403 : 200, { ok: access.status !== 401, admin: !access.status, code: access.code });
  if (access.status) return sendJson(res, access.status, { ok: false, code: access.code });

  if (!rateLimit(res, access.user.id, 'admin')) return sendJson(res, 429, { ok:false, code:'rate_limited' });

  try {
    if (body.action === 'overview') {
      const data = await overview();
      if (!data) return sendJson(res, 502, { ok: false, code: 'database' });
      return sendJson(res, 200, { ok: true, ...data });
    }


    if (body.action === 'data_requests') {
      const [list, emails] = await Promise.all([
        rest('data_requests?select=id,user_id,kind,status,created_at,due_at,completed_at,step,attempts,last_error_code,summary&order=created_at.desc&limit=200', { as: 'service' }),
        userEmails()
      ]);
      if (erase.tableMissing(list)) return sendJson(res, 200, { ok: true, available: false, requests: [] });
      if (!list.ok) return sendJson(res, 502, { ok: false, code: 'database' });
      return sendJson(res, 200, {
        ok: true, available: true,
        requests: (list.data || []).map(row => ({
          id: row.id, reference: reference(row.id), kind: row.kind, status: row.status, created_at: row.created_at, due_at: row.due_at,
          completed_at: row.completed_at, step: row.step, attempts: row.attempts, error: row.last_error_code, summary: row.summary,
          email: row.user_id ? (emails[row.user_id] || '') : '', has_user: Boolean(row.user_id)
        }))
      });
    }

    if (body.action === 'legacy_cases') {
      const result = await rest('cases?select=id,created_at,status,document_path&user_id=is.null&order=created_at.desc&limit=200', { as: 'service' });
      if (!result.ok) return sendJson(res, 502, { ok: false, code: 'database' });
      return sendJson(res, 200, { ok: true, cases: (result.data || []).map(row => ({ id: row.id, reference: reference(row.id), created_at: row.created_at, status: row.status, has_document: Boolean(row.document_path) })) });
    }

    if (body.action === 'retention_report') {
      const days = Number(SITE.retentionDays);
      if (!Number.isFinite(days) || days <= 0) return sendJson(res, 200, { ok: true, configured: false });
      const limit = encodeURIComponent(new Date(Date.now() - days * 86400000).toISOString());
      const [closed, legacy, orders] = await Promise.all([
        rest(`cases?select=id&status=eq.zatvoreno&user_id=not.is.null&created_at=lt.${limit}&limit=500`, { as: 'service' }),
        rest(`cases?select=id&user_id=is.null&created_at=lt.${limit}&limit=500`, { as: 'service' }),
        rest(`orders?select=id&status=eq.isporuceno&created_at=lt.${limit}&limit=500`, { as: 'service' })
      ]);
      if (!closed.ok || !legacy.ok) return sendJson(res, 502, { ok: false, code: 'database' });
      const ids = result => (result.ok ? (result.data || []).map(row => reference(row.id)) : []);
      return sendJson(res, 200, {
        ok: true, configured: true, days,
        closed_cases: ids(closed), legacy_cases: ids(legacy), delivered_orders: ids(orders), orders_available: orders.ok
      });
    }

    if (body.action === 'consent_withdraw') {
      // Povlačenje privole na zahtjev korisnika poslan e-poštom: isti postupak kao u računu, uz zapis administratora.
      if (!UUID_RE.test(String(body.user_id || ''))) return sendJson(res, 400, { ok: false, code: 'invalid_id' });
      const outcome = await withdrawConsent({ userId: body.user_id, actor: access.user, via: 'admin' });
      if (!outcome.ok) return sendJson(res, 502, { ok: false, code: outcome.code });
      return sendJson(res, 200, { ok: true, files_removed: outcome.files_removed });
    }

    const id = typeof body.id === 'string' ? body.id.toLowerCase() : '';
    if (!UUID_RE.test(id)) return sendJson(res, 400, { ok: false, code: 'bad_request' });

    if (body.action === 'data_request_preview') {
      const row = await rest(`data_requests?select=id,user_id,kind,status&id=eq.${id}`, { as: 'service' });
      if (erase.tableMissing(row)) return sendJson(res, 503, { ok: false, code: 'unavailable' });
      const request = row.ok && row.data?.[0];
      if (!request || request.kind !== 'delete') return sendJson(res, row.ok ? 404 : 502, { ok: false, code: row.ok ? 'not_found' : 'database' });
      if (!request.user_id) return sendJson(res, 409, { ok: false, code: 'no_user' });
      const owner = await erase.authUser(request.user_id);
      const counts = await erase.preview(request.user_id);
      return sendJson(res, 200, { ok: true, status: request.status, counts, admin_account: owner.exists && adminEmails().includes(String(owner.email).toLowerCase()) });
    }

    if (body.action === 'data_request_execute') {
      const outcome = await erase.execute(id, { adminEmails: adminEmails() });
      await audit(access.user, 'admin.data_request_execute', 'data_request', id, { http: outcome.status });
      return sendJson(res, outcome.status, outcome.body);
    }

    if (body.action === 'data_request_reject') {
      const code = ['identity_unverified', 'invalid_request'].includes(body.code) ? body.code : 'invalid_request';
      const result = await rest(`data_requests?id=eq.${id}&kind=eq.delete&status=eq.pending`, { as: 'service', method: 'PATCH', body: { status: 'cancelled', last_error_code: code, completed_at: new Date().toISOString(), updated_at: new Date().toISOString() }, prefer: 'return=representation' });
      if (erase.tableMissing(result)) return sendJson(res, 503, { ok: false, code: 'unavailable' });
      if (!result.ok) return sendJson(res, 502, { ok: false, code: 'database' });
      if (!result.data?.length) return sendJson(res, 409, { ok: false, code: 'not_pending' });
      await audit(access.user, 'admin.data_request_reject', 'data_request', id, { reason: code });
      return sendJson(res, 200, { ok: true });
    }

    if (body.action === 'case_delete') {
      if (String(body.confirm_reference || '').toUpperCase() !== reference(id)) return sendJson(res, 400, { ok: false, code: 'reference_mismatch' });
      const row = await rest(`cases?select=id,user_id,document_path&id=eq.${id}`, { as: 'service' });
      if (!row.ok) return sendJson(res, 502, { ok: false, code: 'database' });
      const found = row.data?.[0];
      if (!found) return sendJson(res, 404, { ok: false, code: 'not_found' });
      const path = found.document_path;
      if (path) {
        const allowed = path.startsWith(`cases/${id}/`) || (found.user_id && path.startsWith(`users/${found.user_id}/cases/${id}/`));
        if (!allowed || path.split('/').some(segment => segment === '..' || segment === '.' || !segment)) return sendJson(res, 409, { ok: false, code: 'bad_path' });
        await erase.deleteFiles([path]);
      }
      const removed = await rest(`cases?id=eq.${id}`, { as: 'service', method: 'DELETE', prefer: 'return=minimal' });
      if (!removed.ok) return sendJson(res, 502, { ok: false, code: 'database' });
      await audit(access.user, 'admin.case_delete', 'case', id, { reference: reference(id), had_file: Boolean(path) });
      return sendJson(res, 200, { ok: true });
    }

    if (body.action === 'document') {
      const table = body.kind === 'order' ? 'orders' : 'cases';
      const row = await rest(`${table}?select=document_path&id=eq.${id}`, { as: 'service' });
      const path = row.ok && row.data?.[0]?.document_path;
      if (!path) return sendJson(res, 404, { ok: false, code: 'not_found' });
      // Otvaranje tuđeg dokumenta mora ostaviti trag; bez zapisa se poveznica ne izdaje.
      if (!(await audit(access.user, 'admin.document_view', table === 'orders' ? 'order' : 'case', id, {}))) return sendJson(res, 502, { ok: false, code: 'audit_unavailable' });
      const link = await signedUrl(path);
      if (!link) return sendJson(res, 502, { ok: false, code: 'storage' });
      return sendJson(res, 200, { ok: true, url: link, expiresIn: SIGNED_URL_SECONDS });
    }

    if (body.action === 'case') {
      const patch = {};
      if (body.status !== undefined) {
        if (!CASE_STATUSES.includes(body.status)) return sendJson(res, 400, { ok: false, code: 'bad_status' });
        patch.status = body.status;
      }
      if (body.notes !== undefined) patch.notes = clip(body.notes, 5000) || null;
      if (!Object.keys(patch).length) return sendJson(res, 400, { ok: false, code: 'bad_request' });
      const result = await rest(`cases?id=eq.${id}`, { as: 'service', method: 'PATCH', body: patch, prefer: 'return=representation' });
      if (!result.ok || !result.data?.length) return sendJson(res, result.ok ? 404 : 502, { ok: false, code: result.ok ? 'not_found' : 'database' });
      await audit(access.user, 'admin.case_update', 'case', id, { status: patch.status ?? null, notes_changed: patch.notes !== undefined });
      return sendJson(res, 200, { ok: true });
    }

    if (body.action === 'reply') {
      const reply = typeof body.reply === 'string' ? body.reply.trim() : '';
      if (!reply || [...reply].length > 20000) return sendJson(res, 400, { ok: false, code: 'reply_required' });
      if (body.status !== undefined && !CASE_STATUSES.includes(body.status)) return sendJson(res, 400, { ok: false, code: 'bad_status' });
      const patch = { reply, replied_at: new Date().toISOString() };
      if (body.status !== undefined) patch.status = body.status;
      const result = await rest(`cases?id=eq.${id}&replied_at=is.null`, { as: 'service', method: 'PATCH', body: patch, prefer: 'return=representation' });
      if (!result.ok) return sendJson(res, 502, { ok: false, code: 'database' });
      const row = result.data?.[0];
      if (!row) return sendJson(res, 409, { ok: false, code: 'already_replied' });
      let emailSent = false;
      if (row.user_id) {
        try {
          const { url, service } = env();
          const response = await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(row.user_id)}`, { headers: { apikey: service, Authorization: `Bearer ${service}` } });
          const owner = response.ok ? await response.json() : null;
          if (owner?.id === row.user_id && owner.email_confirmed_at && owner.email) emailSent = await sendMail(owner.email, 'reply', reference(id), row.language);
        } catch { /* Saved reply remains available even if mail fails. */ }
      }
      await audit(access.user, 'admin.reply', 'case', id, { status: patch.status ?? null, email_sent: emailSent });
      return sendJson(res, 200, { ok: true, emailSent });
    }

    if (body.action === 'order') {
      const current = await rest(`orders?select=id,user_id,status,paid_at,language,payment_mode,delivered_at&id=eq.${id}`, { as: 'service' });
      const order = current.ok && current.data?.[0];
      if (!order) return sendJson(res, current.ok ? 404 : 502, { ok: false, code: current.ok ? 'not_found' : 'database' });

      if (body.op === 'notes') {
        const result = await rest(`orders?id=eq.${id}`, { as: 'service', method: 'PATCH', body: { admin_notes: clip(body.admin_notes, 5000) || null }, prefer: 'return=representation' });
        if (result.ok) await audit(access.user, 'admin.order_notes', 'order', id, {});
        return sendJson(res, result.ok ? 200 : 502, { ok: result.ok, code: result.ok ? undefined : 'database' });
      }

      if (body.op === 'status') {
        if (!ORDER_STATUSES.includes(body.status)) return sendJson(res, 400, { ok: false, code: 'bad_status' });
        if (body.status === 'u_obradi' && !order.paid_at) return sendJson(res, 409, { ok: false, code: 'not_paid' });
        if (order.delivered_at) return sendJson(res, 409, { ok: false, code: 'already_delivered' });
        const result = await rest(`orders?id=eq.${id}`, { as: 'service', method: 'PATCH', body: { status: body.status }, prefer: 'return=representation' });
        if (result.ok) await audit(access.user, 'admin.order_status', 'order', id, { status: body.status });
        return sendJson(res, result.ok ? 200 : 502, { ok: result.ok, code: result.ok ? undefined : 'database' });
      }

      if (body.op === 'deliver') {
        const explanation = clip(body.explanation, 20000);
        if (!explanation) return sendJson(res, 400, { ok: false, code: 'explanation_required' });
        if (!order.paid_at) return sendJson(res, 409, { ok: false, code: 'not_paid' });
        if (order.status === 'otkazano') return sendJson(res, 409, { ok: false, code: 'cancelled' });
        const result = await rest(`orders?id=eq.${id}`, { as: 'service', method: 'PATCH', body: { explanation, delivered_at: new Date().toISOString(), status: 'isporuceno' }, prefer: 'return=representation' });
        if (!result.ok) return sendJson(res, 502, { ok: false, code: 'database' });
        let emailSent = false;
        try {
          const { url, service } = env();
          const response = await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(order.user_id)}`, { headers: { apikey: service, Authorization: `Bearer ${service}` } });
          const owner = response.ok ? await response.json() : null;
          if (owner?.id === order.user_id && owner.email_confirmed_at && owner.email) emailSent = await sendMail(owner.email, 'delivered', reference(id), order.language, order.payment_mode === 'demo');
        } catch { /* Delivery remains saved. */ }
        await audit(access.user, 'admin.order_deliver', 'order', id, { email_sent: emailSent });
        return sendJson(res, 200, { ok: true, emailSent });
      }
    }

    return sendJson(res, 400, { ok: false, code: 'bad_request' });
  } catch (error) {
    console.error('admin: request failed', error?.name || 'unknown');
    return sendJson(res, 502, { ok: false, code: 'database' });
  }
};
