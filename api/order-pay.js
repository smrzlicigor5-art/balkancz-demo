const crypto = require('crypto');
const { getUser, sendJson } = require('./_auth');
const { UUID_RE, env, rest, reference, paymentsMode } = require('./_db');
const { sendMail, notifyTelegram } = require('./_notify');
const { publicOrder, COLUMNS } = require('./orders');

// POST /api/order-pay  { order_id }
// TEST payment confirmation. Works only in the server-controlled demo mode on Vercel Preview
// (DEMO_PAYMENTS=1 and VERCEL_ENV=preview). Nothing is charged. In production this endpoint
// always refuses: a real "paid" status must come from the payment provider's server-side
// confirmation once a provider is connected.

function fail(res, status, code) {
  return sendJson(res, status, { ok: false, code });
}

const SERVICE_LABEL = { payslip: 'Objašnjenje platne liste', contract: 'Objašnjenje ugovora o radu' };

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method');
  if (paymentsMode() !== 'demo') return fail(res, 403, 'payments_unavailable');
  if (!env().url || !env().service) return fail(res, 503, 'not_configured');

  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required');

  if (!user.confirmed) return fail(res, 403, 'email_unconfirmed');

  let payload = req.body;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch { return fail(res, 400, 'bad_request'); }
  }
  if (!UUID_RE.test(payload?.order_id || '')) return fail(res, 400, 'bad_request');
  const orderId = payload.order_id.toLowerCase();

  try {
    const found = await rest(`orders?select=${COLUMNS},user_id,language&id=eq.${orderId}&user_id=eq.${user.id}`, { as: 'service' });
    if (!found.ok) return fail(res, 502, 'database');
    const order = found.data?.[0];
    if (!order) return fail(res, 404, 'not_found');
    if (order.payment_mode !== 'demo') return fail(res, 403, 'payments_unavailable');
    if (order.status !== 'ceka_placanje') return sendJson(res, 200, { ok: true, duplicate: true, order: publicOrder(order), emailSent: false });

    const update = await rest(`orders?id=eq.${orderId}&user_id=eq.${user.id}&status=eq.ceka_placanje`, {
      as: 'service',
      method: 'PATCH',
      prefer: 'return=representation',
      body: { status: 'placeno', paid_at: new Date().toISOString(), payment_provider: 'demo', payment_ref: `DEMO-${crypto.randomUUID()}` }
    });
    if (!update.ok) {
      console.error('order-pay: update failed', update.status, update.text.slice(0, 200));
      return fail(res, 502, 'database');
    }
    const paid = update.data?.[0];
    if (!paid) {
      // Confirmed concurrently by a second click: return the current state.
      const again = await rest(`orders?select=${COLUMNS}&id=eq.${orderId}&user_id=eq.${user.id}`, { as: 'service' });
      return sendJson(res, 200, { ok: true, duplicate: true, order: publicOrder(again.data?.[0] || order), emailSent: false });
    }

    await notifyTelegram(`[DEMO] Plaćena narudžba ${reference(orderId)}\nUsluga: ${SERVICE_LABEL[paid.service] || paid.service}\nIznos: ${paid.price_czk} Kč${paid.price_is_demo ? ' (fiktivna cijena)' : ''}`);
    const emailSent = await sendMail(user.email, 'order', reference(orderId), order.language, true);
    return sendJson(res, 200, { ok: true, order: publicOrder(paid), emailSent });
  } catch (error) {
    console.error('order-pay: error', error?.name || 'unknown');
    return fail(res, 502, 'database');
  }
};
