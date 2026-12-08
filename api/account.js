const { getUser, sendJson } = require('./_auth');
const { env, rest, UUID_RE } = require('./_db');
const { rateLimit } = require('./_rate');
const { normalizeLanguage } = require('./_lang');

const CASE_FIELDS = 'id,created_at,status,language,name,email,phone,problem,problem_id,expert,description,consent,document_name,document_mime,document_size,reply,replied_at';
const ORDER_FIELDS = 'id,created_at,service,status,language,price_czk,price_is_demo,payment_mode,paid_at,document_name,document_mime,document_size,explanation,delivered_at';
const REQUEST_FIELDS = 'id,kind,status,created_at,due_at,completed_at';
const SIGNED_URL_SECONDS = 900;

function fail(res, status, code) {
  return sendJson(res, status, { ok: false, code });
}

async function ownRows(table, fields, userId) {
  const pageSize = 100;
  const rows = [];
  for (let offset = 0; ; offset += pageSize) {
    const result = await rest(
      `${table}?select=${fields}&user_id=eq.${userId}&order=id.asc&limit=${pageSize}&offset=${offset}`,
      { as: 'service' }
    );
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

async function exportData(res, user, language) {
  if (!rateLimit(res, user.id, 'export')) return fail(res, 429, 'rate_limit');
  const [cases, orders, requests] = await Promise.all([
    ownRows('cases', CASE_FIELDS + ',document_path', user.id),
    ownRows('orders', ORDER_FIELDS + ',document_path', user.id),
    ownRows('data_requests', REQUEST_FIELDS, user.id)
  ]);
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
  const audit = await rest('data_requests', {
    as: 'service',
    method: 'POST',
    body: {
      user_id: user.id, kind: 'export', status: 'completed', completed_at: createdAt, language,
      summary: { cases: cases.length, orders: orders.length, documents: documents.length, requests: requests.length }
    }
  });
  if (!audit.ok) return fail(res, 502, 'database');
  const pick = (rows, fields) => rows.map(row => Object.fromEntries(fields.split(',').map(key => [key, row[key]])));
  res.setHeader('Content-Disposition', 'attachment; filename="balkancz-data.json"');
  return sendJson(res, 200, {
    ok: true, exported_at: createdAt, account: { id: user.id, email: user.email },
    cases: pick(cases, CASE_FIELDS), orders: pick(orders, ORDER_FIELDS), requests: pick(requests, REQUEST_FIELDS), documents
  });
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
  if (body?.action !== 'export') return fail(res, 400, 'invalid_action');
  try {
    return await exportData(res, user, normalizeLanguage(body.language));
  } catch {
    return fail(res, 502, 'export_failed');
  }
};
