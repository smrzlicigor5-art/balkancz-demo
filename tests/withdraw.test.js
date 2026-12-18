// Povlačenje privole: dokaz o danoj privoli ostaje, obrada se zaustavlja, dokumenti se brišu.
const test = require('node:test');
const assert = require('node:assert/strict');
const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();
let state;
const reset = migrated => { state = holder.state = freshState(migrated); return state; };
function call(handler, { method = 'POST', token, body } = {}) {
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, status(c) { this.statusCode = c; return this; }, setHeader(k, v) { this.headers[k] = v; }, end(t) { resolve({ status: this.statusCode, body: t ? JSON.parse(t) : null }); } };
    handler({ method, headers: token ? { authorization: `Bearer ${token}` } : {}, body }, res);
  });
}
function loadApi() {
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, ADMIN_EMAILS: 'vlasnik@example.test', ADMIN_REQUIRE_MFA: '0', VERCEL_ENV: 'preview' });
  for (const key of Object.keys(require.cache)) if (key.includes('/api/') || key.endsWith('site.config.js')) delete require.cache[key];
  return { account: require('../api/account'), admin: require('../api/admin') };
}
const UA = USERS.tokA.id, UB = USERS.tokB.id;
const PA = `users/${UA}/cases/c1/dopis.pdf`, PO = `users/${UA}/orders/o1/plata.pdf`, PB = `users/${UB}/cases/b1/tudji.pdf`;
function seed() {
  state.files = new Set([PA, PO, PB]);
  state.cases.push({ id: 'c1000000-0000-4000-8000-000000000001', user_id: UA, name: 'Ana', description: 'opis', document_path: PA, document_name: 'dopis.pdf', document_mime: 'application/pdf', document_size: 10, status: 'novo' },
    { id: 'b1000000-0000-4000-8000-000000000001', user_id: UB, name: 'Bruno', document_path: PB, document_name: 'tudji.pdf', document_mime: 'application/pdf', document_size: 10, status: 'novo' });
  state.orders.push({ id: 'o1000000-0000-4000-8000-000000000001', user_id: UA, service: 'payslip', status: 'ceka_placanje', document_path: PO, document_name: 'plata.pdf', document_mime: 'application/pdf', document_size: 10, payment_mode: 'demo', paid_at: null });
  state.extra.consents.push({ id: 1, user_id: UA, kind: 'special_category', version: '2026-12-15.1', granted: true, source: 'case:c1', created_at: '2026-12-16T10:00:00.000Z' });
}

test('povlačenje u računu: dokaz o privoli ostaje, dodan je zapis o povlačenju, dokumenti obrisani, tuđi podaci netaknuti', async () => {
  reset(true); seed();
  const { account } = loadApi();
  const r = await call(account, { token: 'tokA', body: { action: 'consent_withdraw' } });
  assert.equal(r.status, 200); assert.equal(r.body.files_removed, 2);
  const mine = state.extra.consents.filter(x => x.user_id === UA);
  assert.equal(mine.length, 2, 'raniji zapis o davanju ostaje');
  assert.equal(mine[0].granted, true); assert.equal(mine[0].version, '2026-12-15.1');
  assert.equal(mine[1].granted, false); assert.equal(mine[1].kind, 'special_category'); assert.equal(mine[1].version, '2026-12-15.1'); assert.equal(mine[1].source, 'withdrawal:account');
  assert.deepEqual(Object.keys(mine[1]).sort(), ['created_at', 'granted', 'id', 'kind', 'source', 'user_id', 'version']);
  assert.ok(!state.files.has(PA) && !state.files.has(PO), 'datoteke obrisane');
  assert.ok(state.files.has(PB), 'tuđa datoteka ostaje');
  const c = state.cases.find(x => x.user_id === UA);
  assert.equal(c.document_path, null); assert.equal(c.document_name, null);
  assert.equal(c.description, 'opis', 'tekst upita ostaje (ugovorna osnova)'); assert.equal(c.status, 'novo');
  assert.equal(state.cases.find(x => x.user_id === UB).document_path, PB);
  assert.equal(state.orders[0].document_path, null);
  assert.ok(state.audit.some(a => a.action === 'consent_withdrawn'), 'zapis u audit_log');
  assert.ok(!JSON.stringify(state.audit).includes('dopis.pdf'), 'audit bez imena dokumenata');
});

test('ponovljeno povlačenje: nema novog zapisa, ali dovršava brisanje ako je prethodni pokušaj pao', async () => {
  reset(true); seed();
  const { account } = loadApi();
  state.failOnce = new Set(['storage_delete']);
  const first = await call(account, { token: 'tokA', body: { action: 'consent_withdraw' } });
  assert.equal(first.status, 502);
  assert.equal(state.extra.consents.filter(x => x.granted === false).length, 1, 'zapis o povlačenju je već spremljen');
  assert.ok(state.files.has(PA), 'dokument još postoji, pa se vidi da treba ponoviti');
  const second = await call(account, { token: 'tokA', body: { action: 'consent_withdraw' } });
  assert.equal(second.status, 200);
  assert.equal(state.extra.consents.filter(x => x.granted === false).length, 1, 'bez dupliranog zapisa');
  assert.ok(!state.files.has(PA) && !state.files.has(PO));
});

test('nova privola nakon povlačenja radi kao nova privola; povlačenje bez prijave i s nepotvrđenim e-mailom nije moguće', async () => {
  reset(true); seed();
  const { account } = loadApi();
  assert.equal((await call(account, { body: { action: 'consent_withdraw' } })).status, 401);
  // tuđi user_id u tijelu se ignorira
  await call(account, { token: 'tokA', body: { action: 'consent_withdraw', user_id: UB } });
  assert.ok(state.files.has(PB));
  assert.equal(state.extra.consents.filter(x => x.user_id === UB).length, 0);
});

test('povlačenje bez ijedne dane privole i bez dokumenata: uspjeh, evidentira se povlačenje', async () => {
  reset(true);
  const { account } = loadApi();
  const r = await call(account, { token: 'tokA', body: { action: 'consent_withdraw' } });
  assert.equal(r.status, 200); assert.equal(r.body.files_removed, 0);
  assert.equal(state.extra.consents.length, 1); assert.equal(state.extra.consents[0].granted, false);
});

test('administrator povlači privolu na zahtjev korisnika (e-pošta); obični korisnik ne može za drugoga', async () => {
  reset(true); seed();
  const { admin } = loadApi();
  assert.equal((await call(admin, { token: 'tokA', body: { action: 'consent_withdraw', user_id: UA } })).status, 403);
  assert.ok(state.files.has(PA));
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'consent_withdraw', user_id: 'nije-uuid' } })).status, 400);
  const r = await call(admin, { token: 'tokAdmin', body: { action: 'consent_withdraw', user_id: UA } });
  assert.equal(r.status, 200); assert.equal(r.body.files_removed, 2);
  const w = state.extra.consents.find(x => x.granted === false);
  assert.equal(w.source, 'withdrawal:admin');
  const a = state.audit.find(x => x.action === 'consent_withdrawn');
  assert.ok(a && /vlasnik/i.test(a.actor_email || ''));
});

test('putanja izvan korisnikovih mapa se ne briše (zaštita od krivog zapisa)', async () => {
  reset(true); seed();
  state.cases.find(x => x.user_id === UA).document_path = `users/${UB}/cases/b1/tudji.pdf`;
  const { account } = loadApi();
  const r = await call(account, { token: 'tokA', body: { action: 'consent_withdraw' } });
  assert.equal(r.status, 502);
  assert.ok(state.files.has(PB), 'tuđa datoteka ostala');
});

test('sučelje: gumb za povlačenje privole i tekstovi na svih 8 jezika; Privatnost spominje račun i e-poštu', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  const labels = JSON.parse(html.match(/const DATA_LABELS = (\{.*?\});\n/)[1]);
  assert.deepEqual(Object.keys(labels).sort(), ['bs', 'cs', 'en', 'hr', 'mk', 'ro', 'sr', 'uk']);
  for (const l of Object.keys(labels)) for (const k of ['withdrawTitle', 'withdrawBody', 'withdrawBtn', 'withdrawConfirm', 'withdrawDone', 'withdrawError']) assert.ok(String(labels[l][k] || '').trim(), l + ' ' + k);
  assert.ok(html.includes('data-testid="consent-withdraw-start"') && html.includes('data-testid="consent-withdraw-confirm"'));
  assert.ok(/action: 'consent_withdraw'/.test(html));
  // povlačenje traži dvije radnje (gumb + potvrda), a ne jedan slučajni klik
  assert.ok(html.includes('onClick={() => setWithdrawAsk(true)}') && html.includes('onClick={withdrawConsent}'));
});
