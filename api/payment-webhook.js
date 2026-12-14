// Provider -> server notifications. The ONLY way an order becomes "paid".
// Order of checks: signature -> valid event -> processed-once (idempotency) -> payment known -> locked amount/currency -> apply.
// The request body must be the raw text (signature is computed over it), so Vercel's body parser is switched off.
const { sendJson } = require('./_auth');
const { env, rest, reference } = require('./_db');
const { providerMode, verifySignature, parseEvent, decide } = require('./_payments');
const { notifyTelegram } = require('./_notify');
const { audit } = require('./_audit');

const fail = (res, status, code) => sendJson(res, status, { ok: false, code });

function readRaw(req) {
  if (typeof req.rawBody === 'string') return Promise.resolve(req.rawBody);
  if (typeof req.body === 'string') return Promise.resolve(req.body);
  return new Promise(resolve => {
    let data = '';
    req.on?.('data', chunk => { data += chunk; if (data.length > 20000) { data = ''; resolve(null); } });
    req.on?.('end', () => resolve(data));
    req.on?.('error', () => resolve(null));
  });
}

// If processing fails half-way, give the event back so the provider's retry is processed again (nothing was lost).
async function release(provider, eventId) {
  await rest(`payment_events?provider=eq.${provider}&event_id=eq.${encodeURIComponent(eventId)}`, { as: 'service', method: 'DELETE', prefer: 'return=minimal' });
}

async function markEvent(provider, eventId, patch) {
  await rest(`payment_events?provider=eq.${provider}&event_id=eq.${encodeURIComponent(eventId)}`, { as: 'service', method: 'PATCH', prefer: 'return=minimal', body: patch });
}

async function markOrderPaid(payment, now) {
  const order = await rest(`orders?id=eq.${payment.order_id}&status=eq.ceka_placanje`, { as: 'service', method: 'PATCH', prefer: 'return=representation', body: { status: 'placeno', paid_at: now, payment_provider: 'test', payment_ref: `PAY-${payment.id}`.slice(0, 200) } });
  return order.ok;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method');
  if (providerMode() !== 'test') return fail(res, 403, 'payments_unavailable');
  const secret = process.env.PAYMENT_WEBHOOK_SECRET || '';
  if (!secret || !env().url || !env().service) return fail(res, 503, 'not_configured');

  const raw = await readRaw(req);
  if (raw === null) return fail(res, 413, 'too_large');
  if (!verifySignature({ secret, header: req.headers?.['x-payment-signature'], rawBody: raw })) {
    await audit(null, 'payment.bad_signature', 'payment', null, {});
    return fail(res, 401, 'bad_signature');
  }
  const event = parseEvent(raw);
  if (!event) return fail(res, 400, 'bad_event');
  const provider = 'test';

  // Idempotency: the same provider event is processed once, even if the provider retries.
  const claim = await rest('payment_events', { as: 'service', method: 'POST', prefer: 'return=minimal', body: { provider, event_id: event.id, type: event.type, payment_id: event.payment_id, amount_minor: event.amount_minor ?? null, currency: event.currency ?? null } });
  if (claim.status === 409) return sendJson(res, 200, { ok: true, duplicate: true });
  if (!claim.ok) return fail(res, 502, 'database');

  const found = await rest(`payments?select=id,order_id,user_id,status,amount_minor,currency,refunded_minor&id=eq.${encodeURIComponent(event.payment_id)}`, { as: 'service' });
  if (!found.ok) { await release(provider, event.id); return fail(res, 502, 'database'); }
  const payment = found.data?.[0];
  if (!payment) { await markEvent(provider, event.id, { result: 'unknown_payment' }); return sendJson(res, 200, { ok: true, result: 'unknown_payment' }); }

  const decision = decide(payment, event);
  // Retry after a half-finished earlier attempt: the payment is already paid but the order may not be; repair it (idempotent).
  if (decision.action === 'ignore' && event.type === 'payment.succeeded' && payment.status === 'paid' && event.amount_minor === payment.amount_minor && event.currency === payment.currency) {
    if (!(await markOrderPaid(payment, new Date().toISOString()))) { await release(provider, event.id); return fail(res, 502, 'database'); }
  }
  const base = `payments?id=eq.${payment.id}`;
  let result = decision.action;

  if (decision.action === 'paid') {
    const now = new Date().toISOString();
    // Atomic: only a payment that is still pending can become paid (a second parallel event updates nothing).
    const update = await rest(`${base}&status=eq.pending`, { as: 'service', method: 'PATCH', prefer: 'return=representation', body: { status: 'paid', paid_at: now, provider_ref: event.id, fee_minor: event.fee_minor ?? null } });
    if (!update.ok) { await release(provider, event.id); return fail(res, 502, 'database'); }
    if (!update.data?.length) result = 'ignore';
    else {
      const synced = await markOrderPaid(payment, now);
      if (!synced) { await release(provider, event.id); return fail(res, 502, 'database'); }
      await audit(null, 'payment.paid', 'payment', payment.id, { order: payment.order_id, amount_minor: payment.amount_minor, currency: payment.currency });
    }
  } else if (decision.action === 'mismatch') {
    // Wrong amount or currency: never mark as paid; flag for a human.
    await rest(`${base}&status=eq.pending`, { as: 'service', method: 'PATCH', prefer: 'return=minimal', body: { status: 'mismatch' } });
    await audit(null, 'payment.mismatch', 'payment', payment.id, { expected: payment.amount_minor, got: event.amount_minor ?? null, currency: event.currency ?? null });
    await notifyTelegram(`[TEST] Neslaganje iznosa uplate ${reference(payment.id)}: očekivano ${payment.amount_minor}, primljeno ${event.amount_minor ?? '?'} ${event.currency ?? ''}`);
  } else if (decision.action === 'failed') {
    await rest(`${base}&status=eq.pending`, { as: 'service', method: 'PATCH', prefer: 'return=minimal', body: { status: 'failed' } });
  } else if (decision.action === 'refund') {
    const refund = await rest('refunds', { as: 'service', method: 'POST', prefer: 'return=minimal', body: { payment_id: payment.id, provider_ref: event.id, amount_minor: event.amount_minor, reason: 'provider' } });
    if (refund.status !== 409) {
      if (!refund.ok) { await release(provider, event.id); return fail(res, 502, 'database'); }
      await rest(base, { as: 'service', method: 'PATCH', prefer: 'return=minimal', body: { refunded_minor: (payment.refunded_minor || 0) + event.amount_minor, status: decision.full ? 'refunded' : 'partially_refunded' } });
      await audit(null, 'payment.refund', 'payment', payment.id, { amount_minor: event.amount_minor, full: decision.full });
    }
  } else if (decision.action === 'disputed') {
    await rest(base, { as: 'service', method: 'PATCH', prefer: 'return=minimal', body: { status: 'disputed' } });
    await audit(null, 'payment.disputed', 'payment', payment.id, {});
    await notifyTelegram(`[TEST] Sporna uplata ${reference(payment.id)}`);
  }
  await markEvent(provider, event.id, { result });
  return sendJson(res, 200, { ok: true, result });
};
// The signature is computed over the exact request text.
module.exports.config = { api: { bodyParser: false } };
