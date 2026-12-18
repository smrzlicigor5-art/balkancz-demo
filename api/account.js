// Personal data of the signed-in user (GDPR): export, deletion request, cancel and status.
// Every action works only on the account of the verified token; ids in the request body are ignored.
// Writes use the service role key; it never leaves the server.
const { getUser, sendJson } = require('./_auth');
const { env, rest, UUID_RE, reference } = require('./_db');
const { rateLimit } = require('./_rate');
const { normalizeLanguage } = require('./_lang');
const { sendMail } = require('./_notify');
const { withdrawConsent } = require('./_consent');

const CASE_FIELDS = 'id,created_at,status,language,name,email,phone,problem,problem_id,expert,description,consent,document_name,document_mime,document_size,reply,replied_at';
const ORDER_FIELDS = 'id,created_at,updated_at,service,status,language,price_czk,price_is_demo,payment_mode,payment_provider,payment_ref,paid_at,note,document_name,document_mime,document_size,explanation,delivered_at,followup_used';
const REQUEST_FIELDS = 'id,kind,status,created_at,due_at,completed_at';
const SIGNED_URL_SECONDS = 900;
// Internal notes (cases.notes, orders.admin_notes) are NOT exported. Open decision of the owner (see NASTAVAK.md).
const FRESH_LOGIN_SECONDS = 600;
const DELETION_DAYS = 30;

function fail(res, status, code) {
  return sendJson(res, status, { ok: false, code });
}

function tableMissing(result) {
  return result.status === 404 || /PGRST205|does not exist/i.test(result.text || '');
}

// Returns the rows, or null when the table does not exist yet (migration not applied).
async function ownRows(table, fields, userId, { optional = false } = {}) {
  const pageSize = 100;
  const rows = [];
  for (let offset = 0; ; offset += pageSize) {
    const result = await rest(
      `${table}?select=${fields}&user_id=eq.${userId}&order=id.asc&limit=${pageSize}&offset=${offset}`,
      { as: 'service' }
    );
    if (optional && tableMissing(result)) return null;
    if (!result.ok || !Array.isArray(result.data)) throw new Error('database');
    rows.push(...result.data);
    if (result.data.length < pageSize) return rows;
  }
}

async function signedDocument(path, userId) {
  const prefix = `users/${userId}/`;
  if (typeof path !== 'string' || !path.startsWith(prefix)) return null;
  const segments = path.split('/');
  if (segments.some(segment => !/^[\w.-]+$/.test(segment) || segment === '.' || segment === '..')) return null;
  const { url, service } = env();
  const response = await fetch(`${url}/storage/v1/object/sign/documents/${segments.map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn: SIGNED_URL_SECONDS })
  });
  if (!response.ok) throw new Error('storage');
  const data = await response.json();
  const signed = data.signedURL || data.signedUrl;
  if (typeof signed !== 'string' || !signed.startsWith('/object/sign/documents/')) throw new Error('storage');
  return `${url}/storage/v1${signed}`;
}

async function accountInfo(user) {
  const info = { id: user.id, email: user.email, created_at: null, last_sign_in_at: null };
  try {
    const { url, service } = env();
    const response = await fetch(`${url}/auth/v1/admin/users/${encodeURIComponent(user.id)}`, { headers: { apikey: service, Authorization: `Bearer ${service}` } });
    const data = response.ok ? await response.json() : null;
    if (data?.id === user.id) {
      info.created_at = data.created_at || null;
      info.last_sign_in_at = data.last_sign_in_at || null;
    }
  } catch { /* The export continues without the dates. */ }
  return info;
}

async function exportData(res, user, language) {
  if (!rateLimit(res, user.id, 'export')) return fail(res, 429, 'rate_limited');
  const [cases, orders, requestRows] = await Promise.all([
    ownRows('cases', CASE_FIELDS + ',document_path', user.id),
    ownRows('orders', ORDER_FIELDS + ',document_path', user.id),
    ownRows('data_requests', REQUEST_FIELDS, user.id, { optional: true })
  ]);
  const [privacyRows, consentRows] = await Promise.all([
    ownRows('gdpr_requests', 'id,kind,status,message,created_at,resolved_at', user.id, { optional: true }),
    ownRows('consents', 'kind,version,granted,source,created_at', user.id, { optional: true })
  ]);
  const requests = requestRows || [];
  const documents = [];
  const paths = new Set();
  for (const [type, rows] of [['case', cases], ['order', orders]]) {
    for (const row of rows) {
      if (paths.has(row.document_path)) continue;
      const url = await signedDocument(row.document_path, user.id);
      if (!url) continue;
      paths.add(row.document_path);
      documents.push({ type, id: row.id, name: row.document_name, url, expires_in: SIGNED_URL_SECONDS });
    }
  }
  const createdAt = new Date().toISOString();
  let audit = 'recorded';
  if (requestRows === null) audit = 'unavailable';
  else {
    const written = await rest('data_requests', {
      as: 'service',
      method: 'POST',
      body: {
        user_id: user.id, kind: 'export', status: 'completed', completed_at: createdAt, language,
        due_at: createdAt,
        summary: { cases: cases.length, orders: orders.length, documents: documents.length, requests: requests.length }
      }
    });
    if (!written.ok) return fail(res, 502, 'database');
  }
  const pick = (rows, fields) => rows.map(row => Object.fromEntries(fields.split(',').map(key => [key, row[key]])));
  res.setHeader('Content-Disposition', 'attachment; filename="balkancz-data.json"');
  return sendJson(res, 200, {
    ok: true, exported_at: createdAt, audit, account: await accountInfo(user),
    cases: pick(cases, CASE_FIELDS), orders: pick(orders, ORDER_FIELDS), requests: pick(requests, REQUEST_FIELDS), privacy_requests: privacyRows || [], consents: consentRows || [], documents
  });
}

const publicRequest = row => row && Object.fromEntries(REQUEST_FIELDS.split(',').concat('due_at').map(key => [key, row[key]]));

async function openDeleteRequest(userId) {
  return rest(
    `data_requests?select=${REQUEST_FIELDS}&user_id=eq.${userId}&kind=eq.delete&status=in.(pending,processing)&limit=1`,
    { as: 'service' }
  );
}

async function deleteRequest(res, user, body, language) {
  if (body.confirm !== true) return fail(res, 400, 'confirm_required');
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (typeof user.iat !== 'number' || nowSeconds - user.iat > FRESH_LOGIN_SECONDS || user.iat - nowSeconds > 60) {
    return fail(res, 403, 'reauth_required');
  }
  const open = await openDeleteRequest(user.id);
  if (tableMissing(open)) return fail(res, 503, 'unavailable');
  if (!open.ok || !Array.isArray(open.data)) return fail(res, 502, 'database');
  if (open.data.length) return sendJson(res, 200, { ok: true, existing: true, request: publicRequest(open.data[0]) });
  if (!rateLimit(res, user.id, 'delete_request')) return fail(res, 429, 'rate_limited');

  const dueAt = new Date(Date.now() + DELETION_DAYS * 86400000).toISOString();
  const created = await rest('data_requests', {
    as: 'service', method: 'POST', prefer: 'return=representation',
    body: { user_id: user.id, kind: 'delete', status: 'pending', language, due_at: dueAt }
  });
  if (created.status === 409) {
    // A parallel request created it first: return that one.
    const again = await openDeleteRequest(user.id);
    if (again.ok && again.data?.length) return sendJson(res, 200, { ok: true, existing: true, request: publicRequest(again.data[0]) });
    return fail(res, 409, 'conflict');
  }
  if (!created.ok || !created.data?.[0]) return fail(res, 502, 'database');
  const row = created.data[0];
  const emailSent = await sendMail(user.email, 'delete_requested', reference(row.id), language);
  return sendJson(res, 200, { ok: true, existing: false, emailSent, request: publicRequest(row) });
}

async function cancelRequest(res, user) {
  const now = new Date().toISOString();
  const result = await rest(`data_requests?user_id=eq.${user.id}&kind=eq.delete&status=eq.pending`, {
    as: 'service', method: 'PATCH', prefer: 'return=representation', body: { status: 'cancelled', updated_at: now, completed_at: now }
  });
  if (tableMissing(result)) return fail(res, 503, 'unavailable');
  if (!result.ok) return fail(res, 502, 'database');
  if (result.data?.length) return sendJson(res, 200, { ok: true, request: publicRequest(result.data[0]) });
  const open = await openDeleteRequest(user.id);
  if (open.ok && open.data?.length) return fail(res, 409, 'processing');
  return fail(res, 404, 'not_found');
}

async function requestStatus(res, user) {
  const rows = await ownRows('data_requests', REQUEST_FIELDS, user.id, { optional: true });
  if (rows === null) return sendJson(res, 200, { ok: true, available: false, requests: [] });
  rows.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  return sendJson(res, 200, { ok: true, available: true, requests: rows.slice(0, 20).map(publicRequest) });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method');
  const user = await getUser(req);
  if (!user || !UUID_RE.test(user.id)) return fail(res, 401, 'auth_required');
  if (!user.confirmed) return fail(res, 403, 'email_unconfirmed');
  if (!env().service) return fail(res, 503, 'not_configured');
  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
  catch { return fail(res, 400, 'invalid_json'); }
  body = body || {};
  const language = normalizeLanguage(body.language);
  try {
    if (body.action === 'export') return await exportData(res, user, language);
    if (body.action === 'delete_request') return await deleteRequest(res, user, body, language);
    if (body.action === 'delete_cancel') return await cancelRequest(res, user);
    if (body.action === 'status') return await requestStatus(res, user);
    if (body.action === 'consent_withdraw') {
      if (!rateLimit(res, user.id, 'consent_withdraw')) return fail(res, 429, 'rate_limited');
      const outcome = await withdrawConsent({ userId: user.id, actor: { id: user.id, email: user.email }, via: 'account' });
      if (!outcome.ok) return fail(res, 502, outcome.code === 'consent_config' ? 'database' : outcome.code);
      return sendJson(res, 200, { ok: true, files_removed: outcome.files_removed });
    }
    return fail(res, 400, 'invalid_action');
  } catch {
    return fail(res, 502, body.action === 'export' ? 'export_failed' : 'database');
  }
};
