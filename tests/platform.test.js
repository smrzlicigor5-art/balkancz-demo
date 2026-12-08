// Završna faza: admin (2FA, odgovori, statusi, CMS, prijevodi, postavke, korisnici, GDPR, retencija),
// korisnički račun (profil, vlastiti upiti, dopune, izvoz, zahtjev za brisanje), e-mail način rada i zaštite.
// Pokretanje: node --test tests/platform.test.js (lažni Supabase/Resend u memoriji, bez mreže).
const test = require('node:test');
const assert = require('node:assert/strict');
const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();
let state;
const reset = () => { state = holder.state = freshState(true); return state; };
function call(handler, { method = 'POST', token, body, headers = {} } = {}) {
  return new Promise(resolve => {
    const res = {
      statusCode: 200, headers: {},
      status(code) { this.statusCode = code; return this; },
      setHeader(key, value) { this.headers[key] = value; },
      end(text) { resolve({ status: this.statusCode, body: text ? JSON.parse(text) : null, headers: this.headers }); }
    };
    handler({ method, headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers }, body }, res);
  });
}
function loadApi(envOverrides = {}) {
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, TELEGRAM_BOT_TOKEN: '', TELEGRAM_CHAT_ID: '', RESEND_API_KEY: 'r', MAIL_FROM: 'BalkanCZ <test@example.test>', DEMO_PAYMENTS: '1', VERCEL_ENV: 'preview', MAIL_MODE: 'live', ADMIN_REQUIRE_MFA: '0', ADMIN_EMAILS: 'vlasnik@example.test', MAIL_TEST_RECIPIENT: '', ADMIN_NOTIFY_EMAIL: '' }, envOverrides);
  for (const key of Object.keys(require.cache)) if (key.includes('/api/')) delete require.cache[key];
  return { submit: require('../api/submit'), admin: require('../api/admin'), account: require('../api/account'), content: require('../api/content') };
}
const PDF = `data:application/pdf;base64,${Buffer.from('%PDF-1.4 synthetic test document').toString('base64')}`;
const caseBody = (id, extra = {}) => ({ submission_id: id, language: 'hr', client: { name: 'Test Testić', email: 'ana@example.test', phone: '+420 700 000 000' }, problem: 'Stigao mi je dopis', problem_id: 'office', description: 'Izmišljeni opis.', consent: true, ...extra });
const CASE_A = 'a1a1a1a1-0000-4000-8000-000000000001';

test('upload: declared PDF must really be a PDF (magic bytes)', async () => {
  reset();
  const { submit } = loadApi();
  const fake = `data:application/pdf;base64,${Buffer.from('MZ this is not a pdf').toString('base64')}`;
  const result = await call(submit, { token: 'tokA', body: caseBody(CASE_A, { document: { filename: 'x.pdf', data_url: fake } }) });
  assert.equal(result.body.code, 'file_type');
  assert.equal(state.cases.length, 0);
});

test('submit: rate limit, honeypot, consent evidence and admin notification', async () => {
  reset();
  const { submit } = loadApi();
  const ok = await call(submit, { token: 'tokA', body: caseBody(CASE_A) });
  assert.equal(ok.status, 200);
  assert.equal(state.tables.consents.length, 1);
  assert.equal(state.tables.consents[0].kind, 'document_processing');
  assert.ok(state.mails.some(mail => mail.to[0] === 'vlasnik@example.test' && /novi upit A1A1A1A1/.test(mail.subject)));
  assert.ok(!state.mails.find(mail => mail.to[0] === 'vlasnik@example.test').text.includes('Izmišljeni'));
  const bot = await call(submit, { token: 'tokA', body: caseBody('a1a1a1a1-0000-4000-8000-000000000002', { website: 'http://spam' }) });
  assert.equal(bot.status, 200);
  assert.equal(state.cases.length, 1, 'honeypot submission is not stored');
  state.rateLimit = 0;
  assert.equal((await call(submit, { token: 'tokA', body: caseBody('a1a1a1a1-0000-4000-8000-000000000003') })).status, 429);
});

test('e-mail test mode: only to MAIL_TEST_RECIPIENT, skipped without it, logged', async () => {
  reset();
  let api = loadApi({ MAIL_MODE: 'test', MAIL_TEST_RECIPIENT: 'owner@example.test' });
  await call(api.submit, { token: 'tokA', body: caseBody(CASE_A, { language: 'en' }) });
  assert.ok(state.mails.length >= 1);
  for (const mail of state.mails) assert.deepEqual(mail.to, ['owner@example.test']);
  assert.ok(state.mails.some(mail => /^\[TEST\] BalkanCZ – we received your request/.test(mail.subject)));
  assert.ok(state.tables.notification_log.every(row => row.status === 'redirected'));
  reset();
  api = loadApi({ MAIL_MODE: 'test', MAIL_TEST_RECIPIENT: '' });
  await call(api.submit, { token: 'tokA', body: caseBody(CASE_A) });
  assert.equal(state.mails.length, 0);
  assert.ok(state.tables.notification_log.every(row => row.status === 'skipped'));
});

test('admin: two-factor login required by default, role from profile works', async () => {
  reset();
  let { admin } = loadApi({ ADMIN_REQUIRE_MFA: '1' });
  const denied = await call(admin, { token: 'tokAdmin', body: { action: 'overview' } });
  assert.equal(denied.status, 403);
  assert.equal(denied.body.code, 'mfa_required');
  const me = await call(admin, { token: 'tokAdmin', body: { action: 'me' } });
  assert.equal(me.body.code, 'mfa_required');
  assert.equal(me.body.mfa.required, true);
  ({ admin } = loadApi({ ADMIN_EMAILS: '' }));
  assert.equal((await call(admin, { token: 'tokB', body: { action: 'overview' } })).status, 403);
  state.tables.profiles = [{ id: USERS.tokB.id, role: 'admin' }];
  assert.equal((await call(admin, { token: 'tokB', body: { action: 'overview' } })).status, 200);
});

test('admin replies, asks for documents and changes status; user sees it, notified in own language', async () => {
  reset();
  const { submit, admin, account } = loadApi();
  await call(submit, { token: 'tokA', body: caseBody(CASE_A, { language: 'uk', document: { filename: 'dopis.pdf', data_url: PDF } }) });
  const mailsBefore = state.mails.length;
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'case', id: CASE_A, reply: 'Ovo je poziv OAMP-a.', status: 'u_obradi' } })).status, 200);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'case', id: CASE_A, request_documents: true, reply: 'Pošalji potvrdu o smještaju.' } })).status, 200);
  const userMails = state.mails.slice(mailsBefore).filter(mail => mail.to[0] === 'ana@example.test');
  assert.equal(userMails.length, 3);
  assert.ok(userMails.some(mail => /нова відповідь/.test(mail.subject)));
  assert.ok(userMails.some(mail => /в обробці/.test(mail.subject)));
  assert.ok(userMails.every(mail => !mail.text.includes('OAMP-a')), 'reply text is not e-mailed');
  const mine = await call(account, { token: 'tokA', body: { action: 'cases' } });
  assert.equal(mine.body.cases.length, 1);
  assert.equal(mine.body.cases[0].messages.length, 2);
  assert.equal(mine.body.cases[0].waiting_for_documents, true);
  assert.equal(mine.body.cases[0].status, 'u_obradi');
  assert.ok(!('notes' in mine.body.cases[0]));
  // the user answers with a document
  const reply = await call(account, { token: 'tokA', body: { action: 'case_message', case_id: CASE_A, body: 'Evo potvrde.', document: { filename: 'potvrda.pdf', data_url: PDF } } });
  assert.equal(reply.status, 200);
  const after = await call(account, { token: 'tokA', body: { action: 'cases' } });
  assert.equal(after.body.cases[0].waiting_for_documents, false);
  // another user can neither see nor add to it, nor open its documents
  assert.equal((await call(account, { token: 'tokB', body: { action: 'cases' } })).body.cases.length, 0);
  assert.equal((await call(account, { token: 'tokB', body: { action: 'case_message', case_id: CASE_A, body: 'x' } })).status, 404);
  assert.equal((await call(account, { token: 'tokB', body: { action: 'document', kind: 'case', id: CASE_A } })).status, 404);
  assert.equal((await call(account, { token: 'tokA', body: { action: 'document', kind: 'case', id: CASE_A } })).status, 200);
  const messageId = after.body.cases[0].messages.find(message => message.has_document).id;
  assert.equal((await call(account, { token: 'tokB', body: { action: 'document', kind: 'message', id: messageId } })).status, 404);
  assert.equal((await call(admin, { token: 'tokA', body: { action: 'overview' } })).status, 403);
  assert.ok(state.tables.audit_log.some(row => row.action === 'case.update'));
});

test('CMS: draft is hidden, published appears in /api/content; translations and contact settings', async () => {
  reset();
  const { admin, content } = loadApi();
  const item = { kind: 'update', status: 'draft', legal_status: 'adopted', source_url: 'https://mpsv.gov.cz/x', filter: 'work', content: { hr: { title: 'Testni članak', desc: 'Kratko', body: 'Tekst <script>alert(1)</script>' }, en: { title: 'Test article' } } };
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'cms_save', item: { ...item, source_url: 'javascript:alert(1)' } } })).body.code, 'bad_url');
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'cms_save', item: { ...item, content: { en: { title: 'x' } } } } })).body.code, 'title_required');
  const saved = await call(admin, { token: 'tokAdmin', body: { action: 'cms_save', item } });
  assert.equal(saved.status, 200);
  let publicView = await call(content, { method: 'GET' });
  assert.equal(publicView.body.items.length, 0);
  await call(admin, { token: 'tokAdmin', body: { action: 'cms_save', item: { ...saved.body.item, status: 'published' } } });
  publicView = await call(content, { method: 'GET' });
  assert.equal(publicView.body.items.length, 1);
  assert.equal(publicView.body.items[0].content.en.title, 'Test article');
  assert.match(publicView.headers['Cache-Control'], /s-maxage=30/);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'override_save', lang: 'mk', key: 'copy|home.h1', value: 'Нов наслов' } })).status, 200);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'override_save', lang: 'mk', key: 'bad key; drop', value: 'x' } })).status, 400);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'settings_save', key: 'contact', value: { email: 'kontakt@example.test', phone: '+420 111 222 333' } } })).status, 200);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'settings_save', key: 'features', value: { payments: 'live' } } })).body.code, 'payments_not_available');
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'settings_save', key: 'secret_key', value: 1 } })).body.code, 'bad_key');
  publicView = await call(content, { method: 'GET' });
  assert.equal(publicView.body.overrides[0].value, 'Нов наслов');
  assert.equal(publicView.body.settings.contact.email, 'kontakt@example.test');
  assert.equal((await call(admin, { token: 'tokA', body: { action: 'cms_save', item } })).status, 403);
});

test('account: profile, language, consents from registration, welcome e-mail once, export and deletion', async () => {
  reset();
  USERS.tokA.user_metadata = { language: 'ro', terms_version: '2026-12-04', terms_accepted_at: '2026-12-08T10:00:00Z' };
  const { submit, account, admin } = loadApi();
  const first = await call(account, { token: 'tokA', body: { action: 'profile' } });
  assert.equal(first.status, 200);
  assert.equal(first.body.profile.language, 'ro');
  assert.deepEqual(first.body.consents.map(row => row.kind).sort(), ['privacy', 'terms']);
  await call(account, { token: 'tokA', body: { action: 'profile' } });
  assert.equal(state.mails.filter(mail => /Bun venit/.test(mail.subject)).length, 1);
  assert.equal((await call(account, { token: 'tokA', body: { action: 'update_profile', full_name: 'Ana Test', language: 'xx' } })).body.code, 'bad_language');
  assert.equal((await call(account, { token: 'tokA', body: { action: 'update_profile', full_name: 'Ana Test', phone: '+420 777 000 000', language: 'en' } })).status, 200);
  assert.equal(state.tables.profiles.find(row => row.id === USERS.tokA.id).language, 'en');
  assert.equal(state.tables.profiles.find(row => row.id === USERS.tokA.id).role, 'user');
  // A user cannot raise their own role through the profile update
  await call(account, { token: 'tokA', body: { action: 'update_profile', role: 'admin' } });
  assert.equal(state.tables.profiles.find(row => row.id === USERS.tokA.id).role, 'user');
  await call(submit, { token: 'tokA', body: caseBody(CASE_A, { document: { filename: 'dopis.pdf', data_url: PDF } }) });
  const exported = await call(account, { token: 'tokA', body: { action: 'export' } });
  assert.equal(exported.body.export.cases.length, 1);
  assert.ok(!JSON.stringify(exported.body.export).includes('document_path'));
  assert.equal((await call(account, { token: 'tokA', body: { action: 'delete_request' } })).status, 200);
  assert.equal((await call(account, { token: 'tokA', body: { action: 'delete_request' } })).body.already, true);
  const requests = await call(admin, { token: 'tokAdmin', body: { action: 'gdpr_list' } });
  assert.ok(requests.body.requests.some(row => row.kind === 'deletion' && row.email === 'ana@example.test'));
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'user_delete', id: USERS.tokA.id } })).body.code, 'confirm_required');
  const deleted = await call(admin, { token: 'tokAdmin', body: { action: 'user_delete', id: USERS.tokA.id, confirm: 'OBRIŠI' } });
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.accountDeleted, true);
  assert.equal(state.cases.length, 0);
  assert.equal([...state.files].filter(path => path.includes(USERS.tokA.id)).length, 0);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'user_delete', id: USERS.tokAdmin.id, confirm: 'OBRIŠI' } })).body.code, 'self_delete');
  delete USERS.tokA.user_metadata;
});

test('retention: preview and purge only closed cases older than the limit', async () => {
  reset();
  const { submit, admin } = loadApi();
  await call(submit, { token: 'tokA', body: caseBody(CASE_A, { document: { filename: 'stari.pdf', data_url: PDF } }) });
  await call(submit, { token: 'tokA', body: caseBody('a1a1a1a1-0000-4000-8000-000000000009', { document: { filename: 'novi.pdf', data_url: PDF } }) });
  state.cases[0].status = 'zatvoreno'; state.cases[0].created_at = '2025-01-01T00:00:00Z';
  state.cases[1].created_at = new Date().toISOString();
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'retention_purge', days: 5 } })).body.code, 'bad_days');
  const preview = await call(admin, { token: 'tokAdmin', body: { action: 'retention_preview', days: 90 } });
  assert.equal(preview.body.cases, 1);
  const purge = await call(admin, { token: 'tokAdmin', body: { action: 'retention_purge', days: 90 } });
  assert.equal(purge.body.documents, 1);
  assert.equal(state.cases[0].document_path, null);
  assert.ok(state.cases[1].document_path);
  assert.ok(state.tables.audit_log.some(row => row.action === 'retention.purge'));
});
