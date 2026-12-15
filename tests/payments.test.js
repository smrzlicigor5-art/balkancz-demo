// Faza 4: Payment Engine (testni način): zaključana cijena, potpis webhooka, idempotencija, nepodudaranja, povrati, usklađivanje.
const test = require('node:test');
const assert = require('node:assert/strict');
const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();
const P = require('../api/_payments');
const M = require('../api/_money');

const SECRET = 'whsec_test_only';
const A = USERS.tokA.id, B = USERS.tokB.id;
const ORDER = '11111111-1111-4111-8111-111111111111';
const ORDER2 = '22222222-2222-4222-8222-222222222222';
let state;
function setup(env = {}) {
  state = holder.state = freshState(true);
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, PAYMENT_PROVIDER: 'test', PAYMENT_WEBHOOK_SECRET: SECRET });
  delete process.env.VERCEL_ENV;
  Object.assign(process.env, env);
  for (const key of Object.keys(require.cache)) if (key.includes('/api/')) delete require.cache[key];
  return { create: require('../api/_payment_create'), hook: require('../api/_payment_webhook') };
}
const order = (id, extra = {}) => ({ id, user_id: A, status: 'ceka_placanje', price_czk: 490, service: 'payslip', ...extra });
function run(handler, req) {
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, status(code) { this.statusCode = code; return this; }, setHeader(k, v) { this.headers[k] = v; }, end(text) { resolve({ status: this.statusCode, body: text ? JSON.parse(text) : null }); } };
    handler(req, res);
  });
}
const create = (h, token, body) => run(h.create, { method: 'POST', headers: token ? { authorization: `Bearer ${token}` } : {}, body });
function hook(h, event, { secret = SECRET, t = Math.floor(Date.now() / 1000), tamper = false } = {}) {
  const raw = JSON.stringify(event);
  const signature = P.sign(secret, t, raw);
  return run(h.hook, { method: 'POST', headers: { 'x-payment-signature': signature }, rawBody: tamper ? raw.replace('490', '1') : raw });
}
const ev = (id, type, payment, extra = {}) => ({ id, type, payment_id: payment.id, amount_minor: payment.amount_minor, currency: payment.currency, ...extra });
async function pendingPayment(h) { state.orders.push(order(ORDER)); const r = await create(h, 'tokA', { order_id: ORDER }); assert.equal(r.status, 200); return state.payments[0]; }

test('money: integers only, formatting', () => {
  assert.equal(M.czkToMinor(490), 49000);
  assert.throws(() => M.czkToMinor(4.9));
  assert.throws(() => M.assertMinor(0.5));
  assert.equal(M.formatMinor(1234567), '12.345,67 Kč');
});

test('signature: valid passes; tampered, wrong secret, stale, malformed fail', () => {
  const raw = '{"a":1}', t = 1_800_000_000, now = t * 1000;
  const header = P.sign(SECRET, t, raw);
  assert.equal(P.verifySignature({ secret: SECRET, header, rawBody: raw, now }), true);
  assert.equal(P.verifySignature({ secret: SECRET, header, rawBody: raw + ' ', now }), false);
  assert.equal(P.verifySignature({ secret: 'other', header, rawBody: raw, now }), false);
  assert.equal(P.verifySignature({ secret: SECRET, header, rawBody: raw, now: now + 10 * 60 * 1000 }), false);
  for (const bad of ['', 'v1=abc', `t=${t}`, `t=${t},v1=zz`, `t=x,v1=${header.split('v1=')[1]}`]) assert.equal(P.verifySignature({ secret: SECRET, header: bad, rawBody: raw, now }), false);
  assert.equal(P.verifySignature({ secret: '', header, rawBody: raw, now }), false);
});

test('mode: off unless the test provider is configured; production is always off', async () => {
  const h = setup({ PAYMENT_PROVIDER: '' });
  state.orders.push(order(ORDER));
  assert.equal((await create(h, 'tokA', { order_id: ORDER })).body.code, 'payments_unavailable');
  assert.equal((await hook(h, { id: 'e', type: 'payment.succeeded', payment_id: 'x' })).status, 403);
  const prod = setup({ VERCEL_ENV: 'production' });
  state.orders.push(order(ORDER));
  assert.equal((await create(prod, 'tokA', { order_id: ORDER })).status, 403);
  assert.equal(P.providerMode(), 'off');
});

test('create: amount is locked from the server-side order price; client amount is ignored', async () => {
  const h = setup();
  state.orders.push(order(ORDER, { price_czk: 490 }));
  const r = await create(h, 'tokA', { order_id: ORDER, amount_minor: 1, price_czk: 1 });
  assert.equal(r.body.payment.amount_minor, 49000);
  assert.equal(r.body.payment.currency, 'CZK');
  assert.equal((await create(h, 'tokA', { order_id: ORDER })).body.duplicate, true);
  assert.equal(state.payments.length, 1);
});

test('create: foreign order, anonymous, already paid and free orders are refused', async () => {
  const h = setup();
  state.orders.push(order(ORDER, { user_id: B }), order(ORDER2, { status: 'placeno' }));
  assert.equal((await create(h, 'tokA', { order_id: ORDER })).status, 404);
  assert.equal((await create(h, null, { order_id: ORDER })).status, 401);
  assert.equal((await create(h, 'tokA', { order_id: ORDER2 })).body.code, 'not_payable');
  assert.equal((await create(h, 'tokA', { order_id: 'bad' })).status, 400);
  state.orders.push(order('33333333-3333-4333-8333-333333333333', { price_czk: 0 }));
  assert.equal((await create(h, 'tokA', { order_id: '33333333-3333-4333-8333-333333333333' })).body.code, 'not_payable');
  assert.equal(state.payments.length, 0);
});

test('webhook: bad or missing signature changes nothing', async () => {
  const h = setup();
  const payment = await pendingPayment(h);
  const e = ev('evt_1', 'payment.succeeded', payment);
  assert.equal((await hook(h, e, { secret: 'wrong' })).status, 401);
  assert.equal((await hook(h, e, { tamper: true })).status, 401);
  assert.equal((await hook(h, e, { t: 1000 })).status, 401);
  assert.equal((await run(h.hook, { method: 'POST', headers: {}, rawBody: JSON.stringify(e) })).status, 401);
  assert.equal(state.payments[0].status, 'pending');
  assert.equal(state.orders[0].status, 'ceka_placanje');
  assert.equal(state.paymentEvents.length, 0);
});

test('webhook: success marks payment and order paid; replay is a no-op', async () => {
  const h = setup();
  const payment = await pendingPayment(h);
  const first = await hook(h, ev('evt_1', 'payment.succeeded', payment, { fee_minor: 1200 }));
  assert.deepEqual([first.status, first.body.result], [200, 'paid']);
  assert.equal(state.payments[0].status, 'paid');
  assert.equal(state.payments[0].fee_minor, 1200);
  assert.equal(state.orders[0].status, 'placeno');
  assert.equal(state.orders[0].payment_provider, 'test');
  const paidAt = state.orders[0].paid_at;
  const replay = await hook(h, ev('evt_1', 'payment.succeeded', payment));
  assert.equal(replay.body.duplicate, true);
  const second = await hook(h, ev('evt_2', 'payment.succeeded', payment));
  assert.equal(second.body.result, 'ignore');
  assert.equal(state.orders[0].paid_at, paidAt);
  assert.equal(state.audit.filter(row => row.action === 'payment.paid').length, 1);
});

test('webhook: wrong amount or currency is never paid; flagged', async () => {
  const h = setup();
  const payment = await pendingPayment(h);
  const r = await hook(h, ev('evt_1', 'payment.succeeded', payment, { amount_minor: 100 }));
  assert.equal(r.body.result, 'mismatch');
  assert.equal(state.payments[0].status, 'mismatch');
  assert.equal(state.orders[0].status, 'ceka_placanje');
  assert.ok(state.audit.some(row => row.action === 'payment.mismatch'));
  const h2 = setup();
  const p2 = await pendingPayment(h2);
  assert.equal((await hook(h2, ev('evt_1', 'payment.succeeded', p2, { currency: 'EUR' }))).body.result, 'mismatch');
  assert.equal(state.orders[0].status, 'ceka_placanje');
});

test('webhook: unknown payment, invalid event and failed payment', async () => {
  const h = setup();
  const payment = await pendingPayment(h);
  assert.equal((await hook(h, { id: 'e1', type: 'payment.succeeded', payment_id: '99999999-9999-4999-8999-999999999999', amount_minor: 1, currency: 'CZK' })).body.result, 'unknown_payment');
  assert.equal((await hook(h, { id: 'e2', type: 'payment.hack', payment_id: payment.id })).status, 400);
  assert.equal((await hook(h, { id: 'e3', type: 'payment.succeeded', payment_id: payment.id, amount_minor: 1.5, currency: 'CZK' })).status, 400);
  assert.equal((await hook(h, ev('e4', 'payment.failed', payment))).body.result, 'failed');
  assert.equal(state.payments[0].status, 'failed');
  assert.equal(state.orders[0].status, 'ceka_placanje');
});

test('webhook: partial then full refund, no refund above the paid amount, dispute', async () => {
  const h = setup();
  const payment = await pendingPayment(h);
  await hook(h, ev('e1', 'payment.succeeded', payment));
  assert.equal((await hook(h, ev('e2', 'payment.refunded', payment, { amount_minor: 10000 }))).body.result, 'refund');
  assert.equal(state.payments[0].status, 'partially_refunded');
  assert.equal(state.payments[0].refunded_minor, 10000);
  assert.equal((await hook(h, ev('e3', 'payment.refunded', payment, { amount_minor: 40000 }))).body.result, 'mismatch');
  assert.equal(state.refunds.length, 1);
  assert.equal((await hook(h, ev('e4', 'payment.refunded', payment, { amount_minor: 39000 }))).body.result, 'refund');
  assert.equal(state.payments[0].status, 'refunded');
  assert.equal(state.refunds.length, 2);
  const h2 = setup();
  const p2 = await pendingPayment(h2);
  await hook(h2, ev('e1', 'payment.succeeded', p2));
  assert.equal((await hook(h2, ev('e2', 'payment.disputed', p2))).body.result, 'disputed');
  assert.equal(state.payments[0].status, 'disputed');
});

test('webhook: a database failure releases the event, so the retry completes the order', async () => {
  const h = setup();
  const payment = await pendingPayment(h);
  state.failOnce = new Set(['orders_write']);
  const failed = await hook(h, ev('evt_1', 'payment.succeeded', payment));
  assert.equal(failed.status, 502);
  assert.equal(state.paymentEvents.length, 0);
  assert.equal(state.orders[0].status, 'ceka_placanje');
  const retry = await hook(h, ev('evt_1', 'payment.succeeded', payment));
  assert.equal(retry.status, 200);
  assert.equal(state.orders[0].status, 'placeno');
  assert.equal(state.payments[0].status, 'paid');
});

test('database: only one successful payment per order; locked amount cannot be changed', async () => {
  const h = setup();
  const payment = await pendingPayment(h);
  const direct = await fetch('https://fake.supabase.co/rest/v1/payments?id=eq.' + payment.id, { method: 'PATCH', headers: { apikey: SERVICE, Authorization: `Bearer ${SERVICE}` }, body: JSON.stringify({ amount_minor: 1 }) });
  assert.equal(direct.status, 400);
  const sql = require('fs').readFileSync(require('path').join(__dirname, '../supabase/migrations/20261214110000_payments.sql'), 'utf8');
  assert.match(sql, /payments_one_paid_per_order/);
  assert.match(sql, /locked/);
  assert.match(sql, /NIJE PRIMIJENJENO/);
});

test('reconcile: finds every kind of discrepancy and changes nothing', () => {
  const local = [
    { id: 'p1', amount_minor: 100, currency: 'CZK', status: 'paid', fee_minor: 5 },
    { id: 'p2', amount_minor: 200, currency: 'CZK', status: 'pending' },
    { id: 'p3', amount_minor: 300, currency: 'CZK', status: 'paid' },
    { id: 'p4', amount_minor: 400, currency: 'CZK', status: 'paid', fee_minor: 10 }
  ];
  const remote = [
    { payment_id: 'p1', amount_minor: 100, currency: 'CZK', status: 'paid', fee_minor: 5 },
    { payment_id: 'p2', amount_minor: 200, currency: 'CZK', status: 'paid' },
    { payment_id: 'p4', amount_minor: 400, currency: 'CZK', status: 'paid', fee_minor: 11 },
    { payment_id: 'p9', amount_minor: 900, currency: 'CZK', status: 'paid' }
  ];
  const issues = P.reconcile(local, remote).map(item => `${item.payment_id}:${item.issue}`).sort();
  assert.deepEqual(issues, ['p2:paid_at_provider_not_locally', 'p3:missing_at_provider', 'p4:fee_mismatch', 'p9:missing_locally']);
});

test('payments share api/order-pay.js: op routes to the payment engine, the default stays the demo confirmation', async () => {
  setup();
  const entry = require('../api/order-pay');
  const viaCreate = await run(entry, { method: 'POST', query: { op: 'payment-create' }, body: {}, headers: {} });
  assert.equal(viaCreate.status, 401);            // payment-create answers (no sign-in), not the demo endpoint
  const demo = await run(entry, { method: 'POST', query: {}, body: {}, headers: {} });
  assert.equal(demo.status, 403);                 // demo endpoint refuses outside demo mode
  assert.equal(entry.config.api.bodyParser, false);
  const config = JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'vercel.json'), 'utf8'));
  assert.deepEqual(config.rewrites.map(item => item.source).sort(), ['/api/payment-create', '/api/payment-webhook']);
});

test('payments: the webhook receives the raw body when the request is a stream (body parser off)', async () => {
  const h = setup();
  const { EventEmitter } = require('node:events');
  const entry = require('../api/order-pay');
  const event = { id: 'evt_stream', type: 'payment.succeeded', payment_id: '00000000-0000-4000-8000-000000000000', amount_minor: 49000, currency: 'CZK' };
  const raw = JSON.stringify(event);
  const req = new EventEmitter();
  Object.assign(req, { method: 'POST', query: { op: 'payment-webhook' }, headers: { 'x-payment-signature': P.sign(SECRET, Math.floor(Date.now() / 1000), raw) } });
  const pending = run(entry, req);
  await new Promise(resolve => setImmediate(resolve));
  req.emit('data', raw); req.emit('end');
  const result = await pending;
  assert.notEqual(result.status, 401);            // signature over the raw text verified
  assert.notEqual(result.status, 400);
});
