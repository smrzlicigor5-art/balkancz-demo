// Faza 7, korak 3: "Moj rad" – suradnik/partner/stručnjak vidi samo dodijeljene predmete, bez kontakta klijenta.
const test = require('node:test');
const assert = require('node:assert/strict');
const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();

const ADMIN_AAL2 = 'eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-admin';
const A = USERS.tokA.id, B = USERS.tokB.id;
const CASE1 = '11111111-1111-4111-8111-111111111111';
const CASE2 = '22222222-2222-4222-8222-222222222222';
let state;
function setup(env = {}) {
  state = holder.state = freshState(true);
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, ADMIN_EMAILS: 'vlasnik@example.test', ADMIN_REQUIRE_MFA: '0' }, env);
  delete process.env.VERCEL_ENV;
  for (const key of Object.keys(require.cache)) if (key.includes('/api/')) delete require.cache[key];
  return require('../api/work');
}
function call(handler, token, method = 'GET') {
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, status(code) { this.statusCode = code; return this; }, setHeader(k, v) { this.headers[k] = v; }, end(text) { resolve({ status: this.statusCode, body: text ? JSON.parse(text) : {} }); } };
    handler({ method, headers: token ? { authorization: `Bearer ${token}` } : {} }, res);
  });
}
const kase = (id, extra = {}) => ({ id, status: 'novo', lifecycle_status: 'ASSIGNED', payment_status: 'paid', assigned_to: null, name: 'Klijent Tajni', email: 'klijent@example.test', phone: '+420123456789', problem: 'Dopis', description: 'Opis', document_path: 'x/y.pdf', created_at: '2026-12-10T10:00:00Z', language: 'hr', ...extra });
const role = (user_id, r, extra = {}) => ({ user_id, role: r, revoked_at: null, expires_at: null, ...extra });

test('work: collaborator sees only own assigned cases and never contact data or documents', async () => {
  const handler = setup();
  state.cases.push(kase(CASE1, { assigned_to: A }), kase(CASE2, { assigned_to: B }));
  state.userRoles.push(role(A, 'collaborator'));
  const result = await call(handler, 'tokA');
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.cases.map(item => item.id), [CASE1]);
  const text = JSON.stringify(result.body);
  for (const secret of ['klijent@example.test', '+420123456789', 'Klijent Tajni', 'x/y.pdf']) assert.ok(!text.includes(secret), secret);
  assert.equal(result.body.can_write, true);
  assert.ok(state.audit.some(row => row.action === 'work.list'));
});

test('work: anonymous, client, unconfirmed and role-less users are refused', async () => {
  const handler = setup();
  state.cases.push(kase(CASE1, { assigned_to: A }));
  assert.equal((await call(handler, null)).status, 401);
  assert.equal((await call(handler, 'tokA')).status, 403);
  state.userRoles.push(role(A, 'client'));
  assert.equal((await call(handler, 'tokA')).body.code, 'no_staff_role');
  assert.equal((await call(handler, 'tokUnconfirmed')).status, 403);
  assert.equal((await call(handler, 'tokA', 'POST')).status, 405);
});

test('work: revoked or expired roles give no access; external expert is read-only', async () => {
  const handler = setup();
  state.cases.push(kase(CASE1, { assigned_to: A }));
  state.userRoles.push(role(A, 'collaborator', { revoked_at: '2026-12-01T00:00:00Z' }));
  assert.equal((await call(handler, 'tokA')).status, 403);
  state.userRoles.length = 0;
  state.userRoles.push(role(A, 'external_expert', { expires_at: '2020-01-01T00:00:00Z' }));
  assert.equal((await call(handler, 'tokA')).status, 403);
  state.userRoles.length = 0;
  state.userRoles.push(role(A, 'external_expert', { expires_at: '2099-01-01T00:00:00Z' }));
  const ok = await call(handler, 'tokA');
  assert.equal(ok.status, 200);
  assert.equal(ok.body.can_write, false);
});

test('work: partner in production needs MFA (aal2)', async () => {
  const handler = setup({ ADMIN_REQUIRE_MFA: '1' });
  state.cases.push(kase(CASE1, { assigned_to: A }));
  state.userRoles.push(role(A, 'partner'));
  assert.equal((await call(handler, 'tokA')).body.code, 'mfa_required');
});

test('work UI: view is registered and the page never asks for contact data', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /'admin', 'work'\]/);
  const panel = html.slice(html.indexOf('function WorkPanel'), html.indexOf('function AdminRoles'));
  assert.ok(!/item\.email|item\.phone|item\.name|document/.test(panel));
});
