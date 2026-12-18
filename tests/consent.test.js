// P0-5: evidencija izričite privole za posebne kategorije podataka + isključen AI API.
// Ništa stvarno se ne šalje: lažni Supabase u memoriji, izmišljeni korisnici i dokumenti.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();
let state;
const reset = migrated => { state = holder.state = freshState(migrated); return state; };
function call(handler, { method = 'POST', token, body } = {}) {
  return new Promise(resolve => {
    const res = { statusCode: 200, headers: {}, status(code) { this.statusCode = code; return this; }, setHeader(k, v) { this.headers[k] = v; }, end(text) { resolve({ status: this.statusCode, headers: this.headers, body: text ? JSON.parse(text) : null }); } };
    handler({ method, headers: token ? { authorization: `Bearer ${token}` } : {}, body }, res);
  });
}
function loadApi() {
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '1', RESEND_API_KEY: 'r', MAIL_FROM: 'Balkanis <test@example.test>', VERCEL_ENV: 'preview', DEMO_PAYMENTS: '1' });
  for (const key of Object.keys(require.cache)) if (key.includes('/api/') || key.endsWith('site.config.js')) delete require.cache[key];
  return { submit: require('../api/submit'), orders: require('../api/orders'), chat: require('../api/chat') };
}
const SITE = require('../site.config.js');
const PDF = `data:application/pdf;base64,${Buffer.from('%PDF-1.4 synthetic test document').toString('base64')}`;
const caseBody = (id, extra = {}) => ({ submission_id: id, language: 'hr', client: { name: 'Test Testić', email: 'ana@example.test', phone: '+420 700 000 000' }, problem: 'Dopis', problem_id: 'office', description: 'Izmišljeni opis.', consent: true, ...extra });
const withDoc = { document: { filename: 'dopis.pdf', data_url: PDF } };
const CASE_ID = '31313131-3131-4131-8131-313131313131';

test('dokument bez izričite privole: 400, ništa se ne sprema', async () => {
  reset(true);
  const { submit } = loadApi();
  for (const special_consent of [undefined, false, 'true', 1]) {
    const r = await call(submit, { token: 'tokA', body: caseBody(CASE_ID, { ...withDoc, special_consent }) });
    assert.equal(r.status, 400);
    assert.equal(r.body.code, 'special_consent');
  }
  assert.equal(state.cases.length, 0);
  assert.equal(state.files.size, 0);
  assert.equal(state.extra.consents.length, 0);
});

test('s privolom: zapis ima vrstu, verziju iz konfiguracije, izvor i korisnika, a ništa suvišno', async () => {
  reset(true);
  const { submit } = loadApi();
  const r = await call(submit, { token: 'tokA', body: caseBody(CASE_ID, { ...withDoc, special_consent: true }) });
  assert.equal(r.status, 200);
  assert.equal(state.extra.consents.length, 1);
  const row = state.extra.consents[0];
  assert.equal(row.kind, 'special_category');
  assert.equal(row.version, SITE.consents.special_category.version);
  assert.equal(row.granted, true);
  assert.equal(row.source, `case:${CASE_ID}`);
  assert.equal(row.user_id, USERS.tokA.id);
  assert.ok(!Number.isNaN(Date.parse(row.created_at)), 'vrijeme davanja privole');
  // minimizacija: nikakvi dodatni podaci o osobi ili uređaju
  assert.deepEqual(Object.keys(row).sort(), ['created_at', 'granted', 'id', 'kind', 'source', 'user_id', 'version']);
  assert.ok(row.source.length <= 60 && row.version.length <= 40);
});

test('ponovljeni zahtjev ne stvara drugi zapis privole', async () => {
  reset(true);
  const { submit } = loadApi();
  const body = caseBody(CASE_ID, { ...withDoc, special_consent: true });
  assert.equal((await call(submit, { token: 'tokA', body })).status, 200);
  assert.equal((await call(submit, { token: 'tokA', body })).body.duplicate, true);
  assert.equal(state.extra.consents.length, 1);
});

test('upit bez dokumenta ne traži posebnu privolu i ne stvara zapis', async () => {
  reset(true);
  const { submit } = loadApi();
  const r = await call(submit, { token: 'tokA', body: caseBody(CASE_ID) });
  assert.equal(r.status, 200);
  assert.equal(state.extra.consents.length, 0);
});

test('ako se privola ne može spremiti, dokument se ne sprema (fail closed)', async () => {
  reset(true);
  state.extraTables = false;
  state.noConsentsTable = true; // tablica nedostupna
  const { submit } = loadApi();
  const r = await call(submit, { token: 'tokA', body: caseBody(CASE_ID, { ...withDoc, special_consent: true }) });
  assert.equal(r.status, 502);
  assert.equal(state.cases.length, 0);
  assert.equal(state.files.size, 0);
});

test('narudžba: bez privole 400; s privolom zapis order:<id>', async () => {
  reset(true);
  const { orders } = loadApi();
  const order_id = '41414141-4141-4141-8141-414141414141';
  const base = { order_id, service: 'payslip', language: 'hr', consent: true, document: { filename: 'x.pdf', data_url: PDF } };
  const denied = await call(orders, { token: 'tokA', body: base });
  assert.equal(denied.status, 400);
  assert.equal(denied.body.code, 'special_consent');
  assert.equal(state.orders.length, 0);
  assert.equal(state.files.size, 0);
  const ok = await call(orders, { token: 'tokA', body: { ...base, special_consent: true } });
  assert.equal(ok.status, 200);
  assert.equal(state.extra.consents[0].source, `order:${order_id}`);
  assert.equal(state.extra.consents[0].kind, 'special_category');
});

const LANGS = ['hr', 'sr', 'bs', 'mk', 'ro', 'uk', 'cs', 'en'];
function consentTexts() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const inline = [...html.matchAll(/consentSpecial: '([^']+)'/g)].map(m => m[1]);
  assert.equal(inline.length, 2, 'hr i ro u index.html');
  const out = { hr: inline[0], ro: inline[1] };
  for (const l of ['sr', 'bs', 'mk', 'uk', 'cs', 'en']) {
    const text = fs.readFileSync(path.join(__dirname, '..', 'i18n', l + '.js'), 'utf8');
    const m = text.match(/"copy\|form\.consentSpecial": ("(?:[^"\\]|\\.)*")/);
    assert.ok(m, 'consentSpecial ' + l);
    out[l] = JSON.parse(m[1]);
    assert.match(text, /"copy\|form\.errors\.special_consent": "/, 'error ' + l);
  }
  return out;
}

test('tekst privole postoji na svih 8 jezika, a verzija je vezana uz hash teksta', () => {
  const texts = consentTexts();
  for (const l of LANGS) assert.ok(texts[l].length > 150, 'dug i izričit tekst ' + l);
  const hash = crypto.createHash('sha256').update(LANGS.map(l => texts[l]).join('\n')).digest('hex');
  assert.equal(hash, SITE.consents.special_category.textHash, 'Tekst privole je promijenjen: povećaj verziju i hash u site.config.js');
  assert.ok(SITE.consents.special_category.version.length > 0 && SITE.consents.special_category.version.length <= 40);
});

test('AI API: s isključenim features.chat svaki izravni poziv daje 404 i ne dira OpenAI ni autentikaciju', async () => {
  reset(true);
  process.env.OPENAI_API_KEY = 'sk-test-not-real';
  const realFetch = globalThis.fetch;
  const outbound = [];
  const wrapped = (url, init) => { outbound.push(String(url)); return realFetch(url, init); };
  const { chat } = loadApi();
  assert.equal(SITE.features.chat, false);
  globalThis.fetch = wrapped;
  try {
    for (const method of ['POST', 'GET', 'OPTIONS', 'PUT', 'DELETE']) {
      for (const token of [undefined, 'tokA', 'tokAdmin']) {
        const r = await call(chat, { method, token, body: { question: 'Što je VZP?', language: 'hr' } });
        assert.equal(r.status, 404, `${method} ${token || 'bez prijave'}`);
        assert.equal(r.body.code, 'disabled');
        assert.equal(r.headers['Access-Control-Allow-Origin'], undefined);
      }
    }
  } finally { globalThis.fetch = realFetch; delete process.env.OPENAI_API_KEY; }
  assert.equal(outbound.length, 0, 'nijedan vanjski poziv');
});

test('AI API: ni jedna druga ruta ne poziva OpenAI/Make ni chat modul', () => {
  const root = path.join(__dirname, '..');
  for (const f of fs.readdirSync(path.join(root, 'api'))) {
    if (f === 'chat.js') continue;
    const src = fs.readFileSync(path.join(root, 'api', f), 'utf8');
    assert.doesNotMatch(src, /api\.openai\.com|MAKE_WEBHOOK|require\('\.\/chat'\)/, f);
  }
  const vercel = fs.readFileSync(path.join(root, 'vercel.json'), 'utf8');
  assert.doesNotMatch(vercel, /chat/i);
});

// --- Faza 10c: izravni API pozivi i povlačenje privole ---
test('izravni pozivi: narudžba s "krivim" vrijednostima privole, bez prijave i s lažnom verzijom iz klijenta', async () => {
  reset(true);
  const { orders, submit } = loadApi();
  const order_id = '51515151-5151-4151-8151-515151515151';
  const base = { order_id, service: 'payslip', language: 'hr', consent: true, document: { filename: 'x.pdf', data_url: PDF } };
  for (const special_consent of [undefined, null, false, 'true', 'on', 1, [true], {}]) {
    reset(true); const { orders } = loadApi(); // svjež modul: izbjegava ograničenje učestalosti
    const r = await call(orders, { token: 'tokA', body: { ...base, special_consent } });
    assert.equal(r.status, 400, String(special_consent));
  }
  reset(true);
  const { orders: ordersFresh } = loadApi();
  // bez prijave nema narudžbe ni dokumenta, s privolom ili bez nje
  const anon = await call(ordersFresh, { body: { ...base, special_consent: true } });
  assert.ok(anon.status === 401 || anon.status === 403, 'anonimna narudžba odbijena: ' + anon.status);
  assert.equal(state.orders.length, 0);
  assert.equal(state.files.size, 0);
  assert.equal(state.extra.consents.length, 0);
  // verziju i vrstu određuje poslužitelj, a ne klijent
  const r = await call(submit, { token: 'tokA', body: caseBody(CASE_ID, { ...withDoc, special_consent: true, consent_version: 'lazna', consent_kind: 'marketing', version: 'lazna' }) });
  assert.equal(r.status, 200);
  assert.equal(state.extra.consents[0].version, SITE.consents.special_category.version);
  assert.equal(state.extra.consents[0].kind, 'special_category');
});

test('povlačenje privole: red granted=false ne ruši evidenciju, a nova privola se bilježi zasebno', async () => {
  reset(true);
  const { submit } = loadApi();
  const first = await call(submit, { token: 'tokA', body: caseBody(CASE_ID, { ...withDoc, special_consent: true }) });
  assert.equal(first.status, 200);
  // povlačenje (trenutno ručno preko e-pošte): administrator upisuje red granted=false
  state.extra.consents.push({ id: 'w1', user_id: USERS.tokA.id, kind: 'special_category', version: SITE.consents.special_category.version, granted: false, source: 'withdrawal', created_at: new Date().toISOString() });
  const other = '32323232-3232-4232-8232-323232323232';
  const again = await call(submit, { token: 'tokA', body: caseBody(other, { ...withDoc, special_consent: true }) });
  assert.equal(again.status, 200, 'novi upit nakon povlačenja traži i dobiva novu privolu');
  const rows = state.extra.consents.filter(r => r.user_id === USERS.tokA.id);
  assert.equal(rows.length, 3);
  assert.equal(rows.filter(r => r.granted).length, 2);
  assert.ok(rows.find(r => r.source === `case:${other}`));
  // novi upit bez nove privole i dalje ne prolazi, bez obzira na stari zapis
  const third = await call(submit, { token: 'tokA', body: caseBody('33333333-3333-4333-8333-333333333333', { ...withDoc }) });
  assert.equal(third.status, 400);
});
