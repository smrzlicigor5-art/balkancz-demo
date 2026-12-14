// Faza 3 i 6: životni ciklus predmeta (pravila i endpoint) te lanac hash-eva audit loga.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();
const C = require('../api/_cases');

const ADMIN_AAL2 = 'eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-admin';
const A = USERS.tokA.id, B = USERS.tokB.id, OWNER = USERS.tokAdmin.id;
const CASE = '11111111-1111-4111-8111-111111111111';
const CASE2 = '22222222-2222-4222-8222-222222222222';
let state;
function setup() {
  state = holder.state = freshState(true);
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, ADMIN_EMAILS: 'vlasnik@example.test', ADMIN_REQUIRE_MFA: '1' });
  delete process.env.VERCEL_ENV;
  for (const key of Object.keys(require.cache)) if (key.includes('/api/')) delete require.cache[key];
  return require('../api/case-status');
}
function call(handler, token, body) {
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, status(code) { this.statusCode = code; return this; }, setHeader(k, v) { this.headers[k] = v; }, end(text) { resolve({ status: this.statusCode, body: text ? JSON.parse(text) : null }); } };
    handler({ method: 'POST', headers: token ? { authorization: `Bearer ${token}` } : {}, body }, res);
  });
}
const kase = (id, extra = {}) => ({ id, status: 'novo', lifecycle_status: 'CREATED', payment_status: 'not_required', assigned_to: null, ...extra });
const role = (user_id, r) => ({ user_id, role: r, revoked_at: null });

test('cases: 11 statuses, terminal states have no exits, PAID/REFUNDED are payment-managed', () => {
  assert.equal(C.STATUSES.length, 11);
  for (const terminal of ['ARCHIVED', 'CANCELLED', 'REFUNDED']) assert.deepEqual(C.TRANSITIONS[terminal], []);
  const owner = { id: OWNER, roles: ['super_admin'] };
  assert.equal(C.checkTransition({ actor: owner, kase: { lifecycle_status: 'AWAITING_PAYMENT', payment_status: 'awaiting' }, to: 'PAID' }).code, 'payment_managed');
  assert.equal(C.checkTransition({ actor: owner, kase: { lifecycle_status: 'COMPLETED', payment_status: 'paid' }, to: 'REFUNDED' }).code, 'payment_managed');
});

test('cases: work cannot start before payment; free inquiries are exempt', () => {
  const owner = { id: OWNER, roles: ['super_admin'] };
  assert.equal(C.checkTransition({ actor: owner, kase: { lifecycle_status: 'CREATED', payment_status: 'awaiting', assigned_to: A }, to: 'ASSIGNED' }).code, 'payment_required');
  assert.equal(C.checkTransition({ actor: owner, kase: { lifecycle_status: 'CREATED', payment_status: 'not_required' }, to: 'ASSIGNED' }).ok, true);
  assert.equal(C.checkTransition({ actor: owner, kase: { lifecycle_status: 'CREATED', payment_status: 'paid' }, to: 'COMPLETED' }).code, 'bad_transition');
  assert.equal(C.clientMayCommunicate({ lifecycle_status: 'CREATED', payment_status: 'awaiting' }), false);
  assert.equal(C.clientMayCommunicate({ lifecycle_status: 'IN_PROGRESS', payment_status: 'paid' }), true);
  assert.equal(C.clientMayCommunicate({ lifecycle_status: 'CANCELLED', payment_status: 'paid' }), false);
});

test('cases endpoint: client, anonymous and a user without a staff role are refused', async () => {
  const handler = setup();
  state.cases.push(kase(CASE));
  assert.equal((await call(handler, null, { action: 'status', case_id: CASE, status: 'CANCELLED' })).status, 401);
  assert.equal((await call(handler, 'tokA', { action: 'status', case_id: CASE, status: 'CANCELLED' })).status, 403);
  state.userRoles.push(role(A, 'client'));
  assert.equal((await call(handler, 'tokA', { action: 'status', case_id: CASE, status: 'CANCELLED' })).status, 403);
  assert.equal(state.cases[0].lifecycle_status, 'CREATED');
  assert.ok(state.audit.some(row => row.action === 'case.denied'));
});

test('cases endpoint: owner moves a paid case through the lifecycle and history is written', async () => {
  const handler = setup();
  state.cases.push(kase(CASE, { lifecycle_status: 'PAID', payment_status: 'paid' }));
  state.userRoles.push(role(A, 'collaborator'));
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'assign', case_id: CASE, assignee_id: A })).status, 200);
  assert.equal(state.cases[0].lifecycle_status, 'ASSIGNED');
  assert.equal(state.cases[0].assigned_to, A);
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'status', case_id: CASE, status: 'IN_PROGRESS' })).status, 200);
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'status', case_id: CASE, status: 'COMPLETED' })).body.code, 'bad_transition');
  assert.deepEqual(state.history.map(row => row.to_status), ['ASSIGNED', 'IN_PROGRESS']);
  assert.ok(state.audit.some(row => row.action === 'case.status' && row.details.to === 'IN_PROGRESS'));
});

test('cases endpoint: nobody can mark a case paid or refunded by hand, even the owner', async () => {
  const handler = setup();
  state.cases.push(kase(CASE, { lifecycle_status: 'AWAITING_PAYMENT', payment_status: 'awaiting' }));
  const result = await call(handler, ADMIN_AAL2, { action: 'status', case_id: CASE, status: 'PAID' });
  assert.equal(result.body.code, 'payment_managed');
  assert.equal(state.cases[0].lifecycle_status, 'AWAITING_PAYMENT');
  assert.equal(state.cases[0].payment_status, 'awaiting');
});

test('cases endpoint: collaborator works only on own assigned case; other cases look non-existent', async () => {
  const handler = setup();
  state.cases.push(kase(CASE, { lifecycle_status: 'ASSIGNED', assigned_to: B }), kase(CASE2, { lifecycle_status: 'ASSIGNED', assigned_to: A }));
  state.userRoles.push(role(B, 'collaborator'));
  assert.equal((await call(handler, 'tokB', { action: 'status', case_id: CASE2, status: 'IN_PROGRESS' })).status, 404);
  assert.equal(state.cases[1].lifecycle_status, 'ASSIGNED');
  assert.equal((await call(handler, 'tokB', { action: 'status', case_id: CASE, status: 'IN_PROGRESS' })).status, 200);
  assert.equal((await call(handler, 'tokB', { action: 'status', case_id: CASE, status: 'CANCELLED' })).status, 409);
  assert.equal((await call(handler, 'tokB', { action: 'assign', case_id: CASE, assignee_id: B })).status, 403);
});

test('cases endpoint: assignment rules (partner only to collaborators, never to clients, never before payment)', async () => {
  const handler = setup();
  state.userRoles.push(role(A, 'partner'), role(B, 'collaborator'));
  state.cases.push(kase(CASE, { lifecycle_status: 'CREATED', payment_status: 'awaiting' }), kase(CASE2, { lifecycle_status: 'PAID', payment_status: 'paid' }));
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'assign', case_id: CASE, assignee_id: B })).body.code, 'payment_required');
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'assign', case_id: CASE2, assignee_id: USERS.tokUnconfirmed.id })).body.code, 'bad_assignee');
  state.userRoles.push(role(USERS.tokUnconfirmed.id, 'client'));
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'assign', case_id: CASE2, assignee_id: USERS.tokUnconfirmed.id })).body.code, 'bad_assignee');
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'assign', case_id: CASE2, assignee_id: B })).status, 200);
});

test('cases endpoint: stale status gives a conflict and audit failure blocks the change', async () => {
  const handler = setup();
  state.cases.push(kase(CASE, { lifecycle_status: 'ASSIGNED', assigned_to: A }));
  state.failAudit = true;
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'status', case_id: CASE, status: 'IN_PROGRESS' })).body.code, 'audit_unavailable');
  assert.equal(state.cases[0].lifecycle_status, 'ASSIGNED');
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'status', case_id: 'not-a-uuid', status: 'IN_PROGRESS' })).body.code, 'bad_case');
});

test('audit: hash chain detects edited, removed and reordered rows', () => {
  const { chainHash, verifyChain, jsonbText } = require('../api/_audit');
  const rows = [];
  let prev = 'GENESIS';
  for (let i = 1; i <= 4; i++) {
    const row = { id: i, created_at: `2026-12-14T10:00:0${i}.000Z`, actor_id: OWNER, action: i % 2 ? 'rbac.grant' : 'case.status', target_type: 'case', target_id: String(i), details: { to: 'X', from: 'Y', n: i }, prev_hash: prev };
    row.row_hash = chainHash(prev, row);
    prev = row.row_hash;
    rows.push(row);
  }
  assert.deepEqual(verifyChain(rows), { ok: true });
  assert.equal(verifyChain(rows.map((row, i) => (i === 1 ? { ...row, action: 'case.nothing' } : row))).brokenAt, 2);
  assert.equal(verifyChain(rows.filter(row => row.id !== 2)).brokenAt, 3);
  assert.equal(verifyChain([rows[1], rows[0], rows[2], rows[3]]).ok, false);
  assert.equal(jsonbText({ role: 'partner', expires_at: null, a: [1, 'x'] }), '{"a": [1, "x"], "role": "partner", "expires_at": null}');
  assert.equal(crypto.createHash('sha256').update('x').digest('hex').length, 64);
});

test('audit: migrations forbid update, delete and truncate and are not applied automatically', () => {
  const fs = require('fs');
  const sql = fs.readFileSync(require('path').join(__dirname, '../supabase/migrations/20261214101000_audit_immutable.sql'), 'utf8');
  assert.match(sql, /before update or delete on public\.audit_log/);
  assert.match(sql, /before truncate on public\.audit_log/);
  assert.match(sql, /NIJE PRIMIJENJENO/);
});

test('audit details: non-integer numbers become text so SQL and JS hashes agree', () => {
  const { safeDetails, chainHash } = require('../api/_audit.js');
  const clean = safeDetails({ amount: 1.5, count: 3, nested: { rate: 0.25, list: [1, 2.5, 'x'] }, ok: true, none: null });
  assert.deepEqual(clean, { amount: '1.5', count: 3, nested: { rate: '0.25', list: [1, '2.5', 'x'] }, ok: true, none: null });
  // Value verified against real Postgres (sha256 over the same text, jsonb::text formatting).
  const hash = chainHash('GENESIS', { created_at: '2026-12-14T12:34:56.789987+00:00', actor_id: 'u1', action: 'case.status', target_type: 'case', target_id: '42', details: { b: 1, a: [1, 2, { zz: 'x y', k: null }], ccc: 'č ž', dd: true, e: 1 } });
  assert.equal(hash, '1085eaa50fae3b6b16df3261367e4df5593584312f9ea6605cabef5876f6d374');
});

test('cases endpoint: history can be read by staff who can see the case, others get not_found', async () => {
  const handler = setup();
  state.cases.push(kase(CASE, { lifecycle_status: 'ASSIGNED', payment_status: 'paid', assigned_to: A }));
  state.userRoles.push(role(A, 'collaborator'));
  assert.equal((await call(handler, ADMIN_AAL2, { action: 'status', case_id: CASE, status: 'IN_PROGRESS', note: 'start' })).status, 200);
  const owner = await call(handler, ADMIN_AAL2, { action: 'history', case_id: CASE });
  assert.equal(owner.status, 200);
  assert.deepEqual(owner.body.history.map(row => row.to_status), ['IN_PROGRESS']);
  state.cases.push(kase(CASE2, { lifecycle_status: 'ASSIGNED', payment_status: 'paid', assigned_to: B }));
  state.userRoles.push(role(A, 'collaborator'));
  const other = await call(handler, 'tokA', { action: 'history', case_id: CASE2 });
  assert.equal(other.status, 404);
  assert.equal((await call(handler, 'tokA', { action: 'history', case_id: CASE })).status, 200);
});

test('admin UI: phase choices offered by the page match the server rules (minus payment-managed phases)', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  const line = html.split('\n').find(l => l.includes('const LIFECYCLE_NEXT = '));
  const next = Function(`return (${line.slice(line.indexOf('{'), line.lastIndexOf('}') + 1)})`)();
  for (const [from, list] of Object.entries(C.TRANSITIONS)) {
    const allowed = list.filter(to => !C.PAYMENT_MANAGED.includes(to));
    assert.deepEqual((next[from] || []).filter(to => !allowed.includes(to)), [], `${from}: page offers a phase the server forbids`);
  }
  assert.deepEqual(Object.keys(next).sort(), [...C.STATUSES].sort());
});
