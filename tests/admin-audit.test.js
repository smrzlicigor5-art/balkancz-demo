// Admin akcije moraju ostaviti trag u audit_log (bez sadržaja), a otvaranje dokumenta ne smije proći bez zapisa.
const test = require('node:test');
const assert = require('node:assert/strict');
const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();
let state;
const reset = () => { state = holder.state = freshState(true); return state; };
function call(handler, { token, body } = {}) {
  return new Promise(resolve => {
    const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, setHeader() {}, end(t) { resolve({ status: this.statusCode, body: t ? JSON.parse(t) : null }); } };
    handler({ method: 'POST', headers: token ? { authorization: `Bearer ${token}` } : {}, body }, res);
  });
}
function loadAdmin() {
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, ADMIN_EMAILS: 'vlasnik@example.test', ADMIN_REQUIRE_MFA: '0', VERCEL_ENV: 'preview' });
  for (const key of Object.keys(require.cache)) if (key.includes('/api/') || key.endsWith('site.config.js')) delete require.cache[key];
  return require('../api/admin');
}
const UA = USERS.tokA.id;
const CID = 'c1000000-0000-4000-8000-000000000001', OID = 'a2000000-0000-4000-8000-000000000001';
const P = `users/${UA}/cases/${CID}/dopis.pdf`;
function seed() {
  state.files = new Set([P]);
  state.cases.push({ id: CID, user_id: UA, name: 'Ana Tajna', description: 'privatni opis', document_path: P, status: 'novo', language: 'hr' });
  state.orders.push({ id: OID, user_id: UA, service: 'payslip', status: 'u_obradi', paid_at: '2026-12-10T10:00:00Z', payment_mode: 'demo', language: 'hr', document_path: null });
}
const actions = () => state.audit.map(a => a.action);

test('admin akcije ostavljaju trag s adminom kao akterom, bez sadržaja', async () => {
  reset(); seed(); const admin = loadAdmin();
  const t = 'tokAdmin';
  assert.equal((await call(admin, { token: t, body: { action: 'document', kind: 'case', id: CID } })).status, 200);
  assert.equal((await call(admin, { token: t, body: { action: 'case', id: CID, status: 'u_obradi', notes: 'interna biljeska TAJNA' } })).status, 200);
  assert.equal((await call(admin, { token: t, body: { action: 'reply', id: CID, reply: 'Odgovor TAJNI sadrzaj' } })).status, 200);
  assert.equal((await call(admin, { token: t, body: { action: 'order', op: 'notes', id: OID, admin_notes: 'napomena TAJNA' } })).status, 200);
  assert.equal((await call(admin, { token: t, body: { action: 'order', op: 'status', id: OID, status: 'u_obradi' } })).status, 200);
  for (const a of ['admin.document_view', 'admin.case_update', 'admin.reply', 'admin.order_notes', 'admin.order_status']) assert.ok(actions().includes(a), a);
  const row = state.audit.find(a => a.action === 'admin.reply');
  assert.match(row.actor_email || '', /vlasnik/i);
  const dump = JSON.stringify(state.audit);
  for (const secret of ['TAJN', 'dopis.pdf', 'privatni opis', 'Ana Tajna']) assert.ok(!dump.includes(secret), 'u audit_log nema sadržaja: ' + secret);
});

test('brisanje upita ostavlja trag; otvaranje dokumenta bez mogućnosti zapisa u audit se odbija', async () => {
  reset(); seed(); const admin = loadAdmin();
  state.failAudit = true;
  const blocked = await call(admin, { token: 'tokAdmin', body: { action: 'document', kind: 'case', id: CID } });
  assert.equal(blocked.status, 502); assert.equal(blocked.body.code, 'audit_unavailable');
  assert.equal(blocked.body.url, undefined, 'poveznica se ne izdaje');
  state.failAudit = false;
  const del = await call(admin, { token: 'tokAdmin', body: { action: 'case_delete', id: CID, confirm_reference: require('../api/_db').reference(CID) } });
  assert.equal(del.status, 200);
  assert.ok(actions().includes('admin.case_delete'));
  assert.equal(state.cases.length, 0);
});
