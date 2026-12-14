// Faza 7, korak 4: pregled dnevnika i provjera lanca (samo SUPER_ADMIN s MFA, samo čitanje).
const test = require('node:test');
const assert = require('node:assert/strict');
const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();

let state;
function setup(env = {}) {
  state = holder.state = freshState(true);
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, ADMIN_EMAILS: 'vlasnik@example.test', ADMIN_REQUIRE_MFA: '0' }, env);
  delete process.env.VERCEL_ENV;
  for (const key of Object.keys(require.cache)) if (key.includes('/api/')) delete require.cache[key];
  return { handler: require('../api/roles'), chain: require('../api/_audit') };
}
function call(handler, token, method = 'GET', body, url = '/api/roles?view=audit') {
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, status(code) { this.statusCode = code; return this; }, setHeader(k, v) { this.headers[k] = v; }, end(text) { resolve({ status: this.statusCode, body: text ? JSON.parse(text) : {} }); } };
    handler({ method, url, query: {}, headers: token ? { authorization: `Bearer ${token}` } : {}, body }, res);
  });
}
// Rows with a valid hash chain, as the database trigger would write them.
function chained(chain, entries) {
  let prev = 'GENESIS';
  return entries.map((entry, index) => {
    const row = { created_at: new Date(1797000000000 + index * 1000).toISOString(), actor_id: null, target_type: null, target_id: null, details: {}, ...entry };
    row.prev_hash = prev;
    row.row_hash = chain.chainHash(prev, row);
    prev = row.row_hash;
    return row;
  });
}
const admin = tokenUser => tokenUser; // ADMIN_EMAILS bootstrap: see test users in fake-supabase

test('audit view: non-admins and anonymous users are refused', async () => {
  const { handler } = setup();
  assert.equal((await call(handler, null)).status, 401);
  assert.equal((await call(handler, 'tokA')).status, 403);
  assert.ok(state.audit.some(row => row.action === 'audit.denied'));
});

test('audit view: admin reads entries newest first and the answer carries no hashes', async () => {
  const { handler } = setup({ ADMIN_EMAILS: USERS.tokA.email });
  state.audit.push({ action: 'one', actor_email: 'x@example.test', details: {} }, { action: 'two', actor_email: 'y@example.test', details: { n: 1 } });
  const result = await call(handler, 'tokA');
  assert.equal(result.status, 200);
  assert.equal(result.body.entries[0].action, 'two');
  assert.ok(!JSON.stringify(result.body).includes('row_hash'));
  assert.equal((await call(handler, 'tokA', 'DELETE')).status, 405);
});

test('audit view: an intact chain is reported as intact and the check itself is logged', async () => {
  const { handler, chain } = setup({ ADMIN_EMAILS: USERS.tokA.email });
  state.audit.push(...chained(chain, [{ action: 'a' }, { action: 'b', details: { k: 'v' } }, { action: 'c' }]));
  const result = await call(handler, 'tokA', 'POST', { action: 'verify' });
  assert.equal(result.status, 200);
  assert.equal(result.body.intact, true);
  assert.equal(result.body.count, 3);
  assert.ok(state.audit.some(row => row.action === 'audit.verify'));
});

test('audit view: an edited or removed row breaks the chain and is reported', async () => {
  const { handler, chain } = setup({ ADMIN_EMAILS: USERS.tokA.email });
  const rows = chained(chain, [{ action: 'a' }, { action: 'b' }, { action: 'c' }]);
  rows[1].action = 'tampered';
  state.audit.push(...rows);
  const edited = await call(handler, 'tokA', 'POST', { action: 'verify' });
  assert.equal(edited.body.intact, false);
  assert.equal(edited.body.broken_at, 2);
  const { handler: again, chain: chain2 } = setup({ ADMIN_EMAILS: USERS.tokA.email });
  const good = chained(chain2, [{ action: 'a' }, { action: 'b' }, { action: 'c' }]);
  state.audit.push(good[0], good[2]);
  const removed = await call(again, 'tokA', 'POST', { action: 'verify' });
  assert.equal(removed.body.intact, false);
});

test('audit view: unknown actions are refused and the page shows the check button', async () => {
  const { handler } = setup({ ADMIN_EMAILS: USERS.tokA.email });
  assert.equal((await call(handler, 'tokA', 'POST', { action: 'delete' })).body.code, 'bad_action');
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /Provjeri lanac/);
  assert.match(html, /\['audit', 'Dnevnik'\]/);
});

test('audit view: MFA is required in production', async () => {
  const { handler } = setup({ ADMIN_EMAILS: USERS.tokA.email, ADMIN_REQUIRE_MFA: '1' });
  assert.equal((await call(handler, 'tokA')).body.code, 'mfa_required');
});

test('audit view: shares api/roles.js, so the number of serverless functions stays within the Hobby limit', () => {
  const fs = require('node:fs'), path = require('node:path');
  const files = fs.readdirSync(path.join(__dirname, '..', 'api')).filter(name => name.endsWith('.js') && !name.startsWith('_'));
  assert.ok(files.length <= 12, `too many functions: ${files.length}`);
});
