// Payment engine (test mode). The provider is replaceable: only the "test" provider exists and no real money moves.
// Files starting with "_" in /api are not deployed as separate functions on Vercel.
const crypto = require('crypto');

const PROVIDERS = ['test'];
const TOLERANCE_SECONDS = 300;

// Mode is decided on the server from environment variables, never from the request.
// Real payments need an approved provider adapter, which does not exist yet, so production always answers 'off'.
function providerMode() {
  if (process.env.VERCEL_ENV === 'production') return 'off';
  return process.env.PAYMENT_PROVIDER === 'test' ? 'test' : 'off';
}

// Signature header: "t=<unix seconds>,v1=<hex hmac-sha256 of `${t}.${rawBody}`>"
function sign(secret, timestamp, rawBody) {
  return `t=${timestamp},v1=${crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')}`;
}
function verifySignature({ secret, header, rawBody, now = Date.now() }) {
  if (!secret || typeof header !== 'string' || typeof rawBody !== 'string') return false;
  const parts = Object.fromEntries(header.split(',').map(part => part.trim().split('=')).filter(pair => pair.length === 2));
  const timestamp = Number(parts.t);
  if (!Number.isInteger(timestamp) || Math.abs(now / 1000 - timestamp) > TOLERANCE_SECONDS) return false;
  const expected = Buffer.from(sign(secret, timestamp, rawBody).split('v1=')[1], 'hex');
  let given;
  try { given = Buffer.from(String(parts.v1 || ''), 'hex'); } catch { return false; }
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

const EVENT_TYPES = ['payment.succeeded', 'payment.failed', 'payment.refunded', 'payment.disputed'];

// Validates the normalised event sent by the provider adapter.
function parseEvent(raw) {
  let event;
  try { event = JSON.parse(raw); } catch { return null; }
  if (!event || typeof event.id !== 'string' || !event.id || event.id.length > 200) return null;
  if (!EVENT_TYPES.includes(event.type)) return null;
  if (typeof event.payment_id !== 'string') return null;
  if (event.amount_minor !== undefined && (!Number.isSafeInteger(event.amount_minor) || event.amount_minor <= 0)) return null;
  if (event.fee_minor !== undefined && (!Number.isSafeInteger(event.fee_minor) || event.fee_minor < 0)) return null;
  if (event.currency !== undefined && typeof event.currency !== 'string') return null;
  return event;
}

// Decision for one event against the stored payment. Pure, so every branch is easy to test.
//   -> { action: 'paid' | 'failed' | 'refund' | 'disputed' | 'mismatch' | 'ignore', ... }
function decide(payment, event) {
  if (event.type === 'payment.succeeded') {
    if (payment.status !== 'pending') return { action: 'ignore', reason: 'not_pending' };
    if (event.amount_minor !== payment.amount_minor || event.currency !== payment.currency) return { action: 'mismatch' };
    return { action: 'paid' };
  }
  if (event.type === 'payment.failed') return payment.status === 'pending' ? { action: 'failed' } : { action: 'ignore', reason: 'not_pending' };
  if (event.type === 'payment.refunded') {
    if (!['paid', 'partially_refunded'].includes(payment.status)) return { action: 'ignore', reason: 'not_paid' };
    const already = payment.refunded_minor || 0;
    if (!Number.isSafeInteger(event.amount_minor) || event.amount_minor + already > payment.amount_minor) return { action: 'mismatch' };
    return { action: 'refund', full: event.amount_minor + already === payment.amount_minor };
  }
  if (event.type === 'payment.disputed') return ['paid', 'partially_refunded'].includes(payment.status) ? { action: 'disputed' } : { action: 'ignore', reason: 'not_paid' };
  return { action: 'ignore', reason: 'type' };
}

// Reconciliation with the provider's report: returns discrepancies, changes nothing.
//   providerRows: [{ payment_id, amount_minor, currency, status: 'paid'|'refunded'|... , fee_minor }]
function reconcile(localPayments, providerRows) {
  const issues = [];
  const local = new Map(localPayments.map(payment => [payment.id, payment]));
  const seen = new Set();
  for (const row of providerRows) {
    seen.add(row.payment_id);
    const payment = local.get(row.payment_id);
    if (!payment) { issues.push({ payment_id: row.payment_id, issue: 'missing_locally' }); continue; }
    if (row.amount_minor !== payment.amount_minor || row.currency !== payment.currency) issues.push({ payment_id: payment.id, issue: 'amount_mismatch' });
    if (row.status === 'paid' && !['paid', 'partially_refunded', 'disputed'].includes(payment.status)) issues.push({ payment_id: payment.id, issue: 'paid_at_provider_not_locally' });
    if (payment.status === 'paid' && row.status !== 'paid') issues.push({ payment_id: payment.id, issue: 'paid_locally_not_at_provider' });
    if (row.fee_minor != null && payment.fee_minor != null && row.fee_minor !== payment.fee_minor) issues.push({ payment_id: payment.id, issue: 'fee_mismatch' });
  }
  for (const payment of localPayments) if (!seen.has(payment.id) && ['paid', 'partially_refunded', 'refunded', 'disputed'].includes(payment.status)) issues.push({ payment_id: payment.id, issue: 'missing_at_provider' });
  return issues;
}

module.exports = { PROVIDERS, TOLERANCE_SECONDS, providerMode, sign, verifySignature, parseEvent, decide, reconcile };
