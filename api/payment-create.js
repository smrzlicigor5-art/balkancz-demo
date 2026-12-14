// Starts a (test) payment for the user's own order. The amount and currency are locked here from the order's price,
// which the server computed from site.config.js when the order was created. The page never sends an amount.
//   POST /api/payment-create { order_id }  ->  { ok, payment: { id, amount_minor, currency, status } }
const { getUser, sendJson } = require('./_auth');
const { env, rest, UUID_RE } = require('./_db');
const { providerMode } = require('./_payments');
const { czkToMinor } = require('./_money');
const { rateLimit } = require('./_rate');

const fail = (res, status, code) => sendJson(res, status, { ok: false, code });
const publicPayment = row => ({ id: row.id, amount_minor: row.amount_minor, currency: row.currency, status: row.status });

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method');
  if (providerMode() !== 'test') return fail(res, 403, 'payments_unavailable');
  if (!env().url || !env().service) return fail(res, 503, 'not_configured');
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required');
  if (!user.confirmed) return fail(res, 403, 'email_unconfirmed');
  if (!rateLimit(res, user.id, 'payment_create')) return fail(res, 429, 'rate');
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  if (!UUID_RE.test(body?.order_id || '')) return fail(res, 400, 'bad_request');
  const orderId = body.order_id.toLowerCase();

  const found = await rest(`orders?select=id,status,price_czk&id=eq.${orderId}&user_id=eq.${user.id}`, { as: 'service' });
  if (!found.ok) return fail(res, 502, 'database');
  const order = found.data?.[0];
  if (!order) return fail(res, 404, 'not_found');
  if (order.status !== 'ceka_placanje') return fail(res, 409, 'not_payable');
  if (!Number.isSafeInteger(order.price_czk) || order.price_czk <= 0) return fail(res, 409, 'not_payable');

  // One open payment per order: return it instead of creating a second one.
  const open = await rest(`payments?select=id,amount_minor,currency,status&order_id=eq.${orderId}&status=eq.pending`, { as: 'service' });
  if (open.ok && open.data?.[0]) return sendJson(res, 200, { ok: true, payment: publicPayment(open.data[0]), duplicate: true });

  const insert = await rest('payments', { as: 'service', method: 'POST', prefer: 'return=representation', body: { order_id: orderId, user_id: user.id, provider: 'test', amount_minor: czkToMinor(order.price_czk), currency: 'CZK', status: 'pending' } });
  if (insert.status === 409) return fail(res, 409, 'not_payable');
  if (!insert.ok || !insert.data?.[0]) return fail(res, 502, 'database');
  return sendJson(res, 200, { ok: true, payment: publicPayment(insert.data[0]) });
};
