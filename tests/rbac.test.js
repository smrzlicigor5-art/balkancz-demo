// RBAC: pravila uloga (čiste funkcije) i endpoint /api/roles, uključujući pokušaje zaobilaženja ovlasti.
const test = require('node:test');
const assert = require('node:assert/strict');
const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();
const R = require('../api/_rbac');

const ADMIN_AAL2 = 'eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-admin';
let state;
function setup(envExtra = {}) {
  state = holder.state = freshState(true);
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, ADMIN_EMAILS: 'vlasnik@example.test', ADMIN_REQUIRE_MFA: '1', ...envExtra });
  delete process.env.VERCEL_ENV;
  for (const key of Object.keys(require.cache)) if (key.includes('/api/')) delete require.cache[key];
  return require('../api/roles');
}
function call(handler, { method = 'POST', token, body } = {}) {
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, status(code) { this.statusCode = code; return this; }, setHeader(k, v) { this.headers[k] = v; }, end(text) { resolve({ status: this.statusCode, body: text ? JSON.parse(text) : null }); } };
    handler({ method, headers: token ? { authorization: `Bearer ${token}` } : {}, body }, res);
  });
}
const A = USERS.tokA.id, B = USERS.tokB.id, OWNER = USERS.tokAdmin.id;
const grant = (token, user_id, role, extra = {}) => ({ token, body: { action: 'grant', user_id, role, ...extra } });

test('rbac: permissions follow the matrix', () => {
  assert.ok(R.can(['super_admin'], 'users.manage'));
  assert.equal(R.can(['partner'], 'users.manage'), false);
  assert.equal(R.can(['partner'], 'finance.write'), false);
  assert.ok(R.can(['partner'], 'finance.read'));
  assert.equal(R.can(['collaborator'], 'finance.read'), false);
  assert.equal(R.can(['collaborator'], 'case.read_all'), false);
  assert.ok(R.can(['collaborator'], 'earnings.read_own'));
  assert.equal(R.can(['external_expert'], 'case.reply_assigned'), false);
  assert.ok(R.can(['client'], 'case.reply_own_after_payment'));
  assert.equal(R.can([], 'own.read'), false);
});

test('rbac: expired and revoked grants do not count', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');
  const rows = [{ role: 'partner' }, { role: 'collaborator', expires_at: '2026-12-01T00:00:00Z' }, { role: 'client', revoked_at: '2026-12-02T00:00:00Z' }, { role: 'external_expert', expires_at: '2026-12-31T00:00:00Z' }, { role: 'hacker' }];
  assert.deepEqual(R.activeRoles(rows, now).sort(), ['external_expert', 'partner']);
});

test('rbac: role change rules (pure)', () => {
  const actor = { id: OWNER, roles: ['super_admin'] };
  const base = { actor, targetId: A, action: 'grant', role: 'partner' };
  assert.equal(R.checkRoleChange(base).ok, true);
  assert.equal(R.checkRoleChange({ ...base, actor: { id: B, roles: ['partner'] } }).code, 'forbidden');
  assert.equal(R.checkRoleChange({ ...base, targetId: OWNER, role: 'partner' }).code, 'no_self_change');
  assert.equal(R.checkRoleChange({ ...base, role: 'external_expert' }).code, 'expiry_required');
  assert.equal(R.checkRoleChange({ ...base, role: 'external_expert', expiresAt: '2020-01-01T00:00:00Z' }).code, 'bad_expiry');
  assert.equal(R.checkRoleChange({ ...base, role: 'root' }).code, 'bad_role');
  assert.equal(R.checkRoleChange({ ...base, action: 'revoke', role: 'super_admin', otherActiveSuperAdmins: 0 }).code, 'last_super_admin');
  assert.equal(R.checkRoleChange({ ...base, action: 'revoke', role: 'super_admin', otherActiveSuperAdmins: 1 }).ok, true);
});

test('roles endpoint: anonymous, normal user and unconfirmed admin are refused; refusal is audited', async () => {
  const roles = setup();
  assert.equal((await call(roles, { method: 'GET' })).status, 401);
  const user = await call(roles, grant('tokA', A, 'super_admin'));
  assert.equal(user.status, 403);
  assert.equal(state.userRoles.length, 0);
  assert.ok(state.audit.some(row => row.action === 'rbac.denied' && row.actor_id === A));
  const unconfirmed = setup({ ADMIN_EMAILS: 'nepotvrden@example.test' });
  assert.equal((await call(unconfirmed, grant('tokUnconfirmed', A, 'partner'))).status, 403);
});

test('roles endpoint: owner without MFA is refused, with MFA can grant and revoke', async () => {
  const roles = setup();
  assert.equal((await call(roles, grant('tokAdmin', A, 'partner'))).body.code, 'mfa_required');
  const ok = await call(roles, grant(ADMIN_AAL2, A, 'partner'));
  assert.equal(ok.status, 200);
  assert.equal(state.userRoles.length, 1);
  assert.equal(state.userRoles[0].granted_by, OWNER);
  assert.equal(state.audit.at(-1).action, 'rbac.grant');
  assert.equal((await call(roles, grant(ADMIN_AAL2, A, 'partner'))).status, 409);
  const listed = await call(roles, { method: 'GET', token: ADMIN_AAL2 });
  assert.equal(listed.body.roles.length, 1);
  assert.equal((await call(roles, { token: ADMIN_AAL2, body: { action: 'revoke', user_id: A, role: 'partner' } })).status, 200);
  assert.ok(state.userRoles[0].revoked_at);
  assert.equal((await call(roles, { token: ADMIN_AAL2, body: { action: 'revoke', user_id: A, role: 'partner' } })).status, 404);
});

test('roles endpoint: no self-escalation, expert needs expiry, bad input refused', async () => {
  const roles = setup();
  assert.equal((await call(roles, grant(ADMIN_AAL2, OWNER, 'partner'))).body.code, 'no_self_change');
  assert.equal((await call(roles, grant(ADMIN_AAL2, A, 'external_expert'))).body.code, 'expiry_required');
  assert.equal((await call(roles, grant(ADMIN_AAL2, A, 'external_expert', { expires_at: '2099-01-01T00:00:00Z' }))).status, 200);
  assert.equal((await call(roles, grant(ADMIN_AAL2, 'not-a-uuid', 'partner'))).body.code, 'bad_target');
  assert.equal((await call(roles, grant(ADMIN_AAL2, A, 'root'))).body.code, 'bad_role');
  assert.equal((await call(roles, { token: ADMIN_AAL2, body: { action: 'delete', user_id: A, role: 'partner' } })).status, 400);
});

test('roles endpoint: a partner (not super admin) cannot change roles even with MFA', async () => {
  const roles = setup();
  state.userRoles.push({ id: 'r1', user_id: USERS.tokAdmin.id === OWNER ? B : B, role: 'partner', revoked_at: null });
  const partner = await call(roles, grant('tokB', A, 'collaborator'));
  assert.equal(partner.status, 403);
  assert.equal(state.userRoles.length, 1);
});

test('roles endpoint: last super admin cannot be revoked; with a second one it can', async () => {
  const roles = setup();
  state.userRoles.push({ id: 's1', user_id: A, role: 'super_admin', revoked_at: null });
  assert.equal((await call(roles, { token: ADMIN_AAL2, body: { action: 'revoke', user_id: A, role: 'super_admin' } })).body.code, 'last_super_admin');
  state.userRoles.push({ id: 's2', user_id: B, role: 'super_admin', revoked_at: null });
  assert.equal((await call(roles, { token: ADMIN_AAL2, body: { action: 'revoke', user_id: A, role: 'super_admin' } })).status, 200);
});

test('roles endpoint: if the audit log is unavailable the change is refused; audit never stores secrets', async () => {
  const roles = setup();
  state.failAudit = true;
  assert.equal((await call(roles, grant(ADMIN_AAL2, A, 'partner'))).body.code, 'audit_unavailable');
  assert.equal(state.userRoles.length, 0);
  const { safeDetails } = require('../api/_audit');
  assert.deepEqual(safeDetails({ role: 'partner', password: 'x', api_key: 'y', authorization: 'z', document_body: 'q' }), { role: 'partner' });
});

test('roles: a user with a granted role is recognised by the server, expired roles are not', async () => {
  setup();
  const fetchRows = async id => state.userRoles.filter(row => row.user_id === id);
  state.userRoles.push({ user_id: A, role: 'collaborator', revoked_at: null }, { user_id: B, role: 'partner', expires_at: '2020-01-01T00:00:00Z', revoked_at: null });
  assert.deepEqual(await R.rolesOf({ id: A, email: 'ana@example.test', confirmed: true }, fetchRows), ['collaborator']);
  assert.deepEqual(await R.rolesOf({ id: B, email: 'bob@example.test', confirmed: true }, fetchRows), []);
  assert.deepEqual(await R.rolesOf({ id: OWNER, email: 'Vlasnik@Example.test', confirmed: true }, fetchRows), ['super_admin']);
  assert.deepEqual(await R.rolesOf({ id: OWNER, email: 'Vlasnik@Example.test', confirmed: false }, fetchRows), []);
});

test('rbac screen: GET returns the confirmed account directory, bootstrap admins and own id (never to non-admins)', async () => {
  const roles = setup();
  const listed = await call(roles, { method: 'GET', token: ADMIN_AAL2 });
  assert.equal(listed.status, 200);
  const emails = listed.body.users.map(item => item.email.toLowerCase());
  assert.ok(emails.includes('ana@example.test'));
  assert.ok(!emails.includes('nepotvrden@example.test'), 'unconfirmed accounts cannot be given a role');
  assert.deepEqual(listed.body.bootstrap, ['vlasnik@example.test']);
  assert.equal(listed.body.me, OWNER);
  assert.equal((await call(roles, { method: 'GET', token: 'tokA' })).status, 403);
});

test('admin UI: roles tab does not offer super_admin and requires an expiry for external experts', () => {
  const fs = require('node:fs');
  const html = fs.readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  const line = html.split('\n').find(l => l.includes('const GRANTABLE_ROLES'));
  assert.ok(!line.includes('super_admin'));
  assert.match(html, /required=\{form\.role === 'external_expert'\}/);
  assert.match(html, /\['roles', 'Uloge'\]/);
});
