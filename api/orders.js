const { rateLimit } = require('./_rate');
const { normalizeLanguage } = require('./_lang');
const { getUser, sendJson } = require('./_auth');
const { UUID_RE, env, rest, uploadDocument, parseDocument, safeFileName, clip, reference, paymentsMode, servicePrice } = require('./_db');
const { recordConsent } = require('./_consent');

// GET  /api/orders  – the signed-in user's own orders (read with the user's token, RLS decides).
// POST /api/orders  – creates an order for a paid explanation. The price is taken from
//                     site.config.js on the server; the browser cannot set price or status.

function fail(res, status, code) {
  return sendJson(res, status, { ok: false, code });
}

function publicOrder(row) {
  return {
    id: row.id,
    reference: reference(row.id),
    created_at: row.created_at,
    service: row.service,
    status: row.status,
    price_czk: row.price_czk,
    price_is_demo: row.price_is_demo,
    payment_mode: row.payment_mode,
    paid_at: row.paid_at || null,
    document_name: row.document_name || null,
    explanation: row.status === 'isporuceno' ? (row.explanation || null) : null,
    delivered_at: row.delivered_at || null
  };
}

const COLUMNS = 'id,created_at,service,status,price_czk,price_is_demo,payment_mode,paid_at,document_name,explanation,delivered_at';

async function list(req, res, user) {
  const result = await rest(`orders?select=${COLUMNS}&user_id=eq.${user.id}&order=created_at.desc&limit=50`, { as: user.token });
  if (!result.ok) return sendJson(res, 200, { ok: true, available: false, orders: [] });
  return sendJson(res, 200, { ok: true, available: true, orders: (result.data || []).map(publicOrder) });
}

async function create(req, res, user) {
  const mode = paymentsMode();
  if (mode === 'off') return fail(res, 503, 'payments_unavailable');
  if (!env().service) {
    console.error('orders: SUPABASE_SERVICE_ROLE_KEY is missing');
    return fail(res, 503, 'not_configured');
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch { return fail(res, 400, 'bad_request'); }
  }
  const service = payload?.service;
  const price = servicePrice(service);
  if (!price) return fail(res, 400, 'bad_service');
  if (payload?.consent !== true) return fail(res, 400, 'consent');
  if (!UUID_RE.test(payload?.order_id || '')) return fail(res, 400, 'bad_request');
  const orderId = payload.order_id.toLowerCase();

  // A retried request returns the existing order, but only to its owner.
  const existing = await rest(`orders?select=${COLUMNS},user_id&id=eq.${orderId}`, { as: 'service' });
  if (existing.status === 404 || (!existing.ok && /PGRST205|does not exist/i.test(existing.text))) return fail(res, 503, 'orders_unavailable');
  if (existing.ok && existing.data?.length) {
    if (existing.data[0].user_id !== user.id) return fail(res, 409, 'conflict');
    return sendJson(res, 200, { ok: true, duplicate: true, order: publicOrder(existing.data[0]) });
  }

  const document = parseDocument(payload?.document);
  if (document.error === 'file_type') return fail(res, 400, 'file_type');
  if (document.error === 'file_size') return fail(res, 413, 'file_size');
  if (document.none) return fail(res, 400, 'missing_file');
  if (payload?.special_consent !== true) return fail(res, 400, 'special_consent');
  const consent = await recordConsent({ userId: user.id, kind: 'special_category', source: `order:${orderId}` });
  if (!consent.ok) return fail(res, 502, 'database');

  const path = `users/${user.id}/orders/${orderId}/${safeFileName(document.filename)}`;
  const upload = await uploadDocument(path, document.mime, document.bytes, 'service');
  if (!upload.ok) return fail(res, 502, 'storage');

  const record = {
    id: orderId,
    user_id: user.id,
    service,
    language: normalizeLanguage(payload?.language),
    price_czk: price.price,
    price_is_demo: price.isDemo,
    payment_mode: mode,
    consent: true,
    note: clip(payload?.note, 2000) || null,
    document_path: path,
    document_name: clip(document.filename, 300) || null,
    document_mime: document.mime,
    document_size: document.bytes.length
  };
  const insert = await rest('orders', { as: 'service', method: 'POST', body: record, prefer: 'return=representation' });
  if (!insert.ok) {
    console.error('orders: insert failed', insert.status);
    return fail(res, 502, 'database');
  }
  return sendJson(res, 200, { ok: true, order: publicOrder(insert.data[0]) });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return fail(res, 405, 'method');
  if (!env().url || !env().anon) return fail(res, 503, 'not_configured');
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required');
  if (req.method === 'POST' && !user.confirmed) return fail(res, 403, 'email_unconfirmed');
  if (req.method === 'POST' && !rateLimit(res, user.id, 'order')) return fail(res, 429, 'rate_limited');
  try {
    return req.method === 'GET' ? await list(req, res, user) : await create(req, res, user);
  } catch (error) {
    console.error('orders: error', error?.name || 'unknown');
    return fail(res, 502, 'database');
  }
};

module.exports.publicOrder = publicOrder;
module.exports.COLUMNS = COLUMNS;
