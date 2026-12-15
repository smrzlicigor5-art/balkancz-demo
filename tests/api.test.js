// Local tests for the Vercel API handlers with an in-memory fake of Supabase, Resend and Telegram.
// Run: node --test tests/
const test = require('node:test');
const assert = require('node:assert/strict');

const { USERS, SERVICE, freshState, holder, install } = require('./fake-supabase');
install();
let state;
const reset = migrated => { state = holder.state = freshState(migrated); return state; };
function call(handler, { method = 'POST', token, body } = {}) {
  return new Promise(resolve => {
    const res = {
      statusCode: 200, headers: {},
      status(code) { this.statusCode = code; return this; },
      setHeader(key, value) { this.headers[key] = value; },
      end(text) { resolve({ status: this.statusCode, headers: this.headers, body: text ? JSON.parse(text) : null }); }
    };
    handler({ method, headers: token ? { authorization: `Bearer ${token}` } : {}, body }, res);
  });
}

function loadApi(envOverrides = {}) {
  Object.assign(process.env, { SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: SERVICE, TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '1', RESEND_API_KEY: 'r', MAIL_FROM: 'BalkanCZ <test@example.test>', DEMO_PAYMENTS: '1', VERCEL_ENV: 'preview', ADMIN_REQUIRE_MFA: '0' }, envOverrides);
  for (const key of Object.keys(require.cache)) if (key.includes('/api/')) delete require.cache[key];
  return { submit: require('../api/submit'), orders: require('../api/orders'), pay: require('../api/order-pay'), config: require('../api/config'), myCases: require('../api/my-cases'), admin: require('../api/admin') };
}

const PDF = `data:application/pdf;base64,${Buffer.from('%PDF-1.4 synthetic test document').toString('base64')}`;
const caseBody = (id, extra = {}) => ({ submission_id: id, language: 'exyu', client: { name: 'Test Testić', email: 'ana@example.test', phone: '+420 700 000 000' }, problem: 'Stigao mi je dopis', problem_id: 'office', description: 'Izmišljeni opis.', consent: true, special_consent: true, ...extra });

test('before the owner migration: submit fails closed, no anonymous fallback', async () => {
  reset(false);
  const { submit } = loadApi();
  const result = await call(submit, { token: 'tokA', body: caseBody('11111111-1111-4111-8111-111111111111', { document: { filename: 'dopis.pdf', data_url: PDF } }) });
  assert.equal(result.status, 502);
  assert.equal(state.cases.length, 0);
  assert.equal(state.files.size, 0);
  assert.equal(state.mails.length, 0);
});

test('after the migration: owner set, per-user document path, idempotent per user', async () => {
  reset(true);
  const { submit } = loadApi();
  const id = '22222222-2222-4222-8222-222222222222';
  const first = await call(submit, { token: 'tokA', body: caseBody(id, { document: { filename: 'dopis.pdf', data_url: PDF } }) });
  assert.equal(first.status, 200);
  assert.equal(first.body.emailSent, true);
  assert.equal(state.cases[0].user_id, USERS.tokA.id);
  assert.ok(state.files.has(state.cases[0].document_path));
  assert.ok(state.cases[0].document_path.startsWith(`users/${USERS.tokA.id}/cases/${id}/`));
  const again = await call(submit, { token: 'tokA', body: caseBody(id, { document: { filename: 'dopis.pdf', data_url: PDF } }) });
  assert.equal(again.status, 200);
  assert.equal(again.body.duplicate, true);
  assert.equal(state.cases.length, 1);
  const otherUser = await call(submit, { token: 'tokB', body: caseBody(id) });
  assert.equal(otherUser.status, 409);
  assert.equal(otherUser.body.code, 'conflict');
});

test('submit: auth, validation and error codes', async () => {
  reset(true);
  const { submit } = loadApi();
  assert.equal((await call(submit, { body: caseBody('33333333-3333-4333-8333-333333333333') })).body.code, 'auth_required');
  assert.equal((await call(submit, { token: 'tokA', body: caseBody('33333333-3333-4333-8333-333333333333', { consent: false }) })).body.code, 'consent');
  assert.equal((await call(submit, { token: 'tokA', body: caseBody('33333333-3333-4333-8333-333333333333', { client: { email: 'x' } }) })).body.code, 'invalid_email');
  assert.equal((await call(submit, { token: 'tokA', body: caseBody('33333333-3333-4333-8333-333333333333', { document: { filename: 'a.exe', data_url: 'data:application/x-msdownload;base64,AAAA' } }) })).body.code, 'file_type');
  const big = `data:application/pdf;base64,${Buffer.alloc(3 * 1024 * 1024 + 1).toString('base64')}`;
  assert.equal((await call(submit, { token: 'tokA', body: caseBody('33333333-3333-4333-8333-333333333333', { document: { filename: 'big.pdf', data_url: big } }) })).body.code, 'file_size');
  assert.equal(state.cases.length, 0);
});

test('notification failures do not undo a saved case', async () => {
  reset(true);
  state.failTelegram = true; state.failMail = true;
  const { submit } = loadApi();
  const result = await call(submit, { token: 'tokA', body: caseBody('44444444-4444-4444-8444-444444444444') });
  assert.equal(result.status, 200);
  assert.equal(result.body.ok, true);
  assert.equal(result.body.emailSent, false);
  assert.equal(state.cases.length, 1);
});

test('telegram gets only the minimum: no name, e-mail, phone or description', async () => {
  reset(true);
  const { submit } = loadApi();
  await call(submit, { token: 'tokA', body: caseBody('55555555-5555-4555-8555-555555555555') });
  const text = state.telegram[0];
  assert.match(text, /55555555/);
  for (const secret of ['Test Testić', 'ana@example.test', '+420', 'Izmišljeni']) assert.ok(!text.includes(secret));
});

test('demo order: server price, payment only in preview demo mode, owner isolation', async () => {
  reset(true);
  let api = loadApi();
  const orderId = '66666666-6666-4666-8666-666666666666';
  const created = await call(api.orders, { token: 'tokA', body: { order_id: orderId, service: 'payslip', consent: true, special_consent: true, price_czk: 1, language: 'ro', document: { filename: 'vyplatni-paska.pdf', data_url: PDF } } });
  assert.equal(created.status, 200);
  assert.equal(created.body.order.price_czk, 299);
  assert.equal(created.body.order.price_is_demo, true);
  assert.equal(created.body.order.status, 'ceka_placanje');
  assert.ok(state.files.has(`users/${USERS.tokA.id}/orders/${orderId}/vyplatni-paska.pdf`));

  const retried = await call(api.orders, { token: 'tokA', body: { order_id: orderId, service: 'payslip', consent: true, special_consent: true, document: { filename: 'vyplatni-paska.pdf', data_url: PDF } } });
  assert.equal(retried.body.duplicate, true);
  assert.equal(state.orders.length, 1);
  assert.equal((await call(api.orders, { token: 'tokB', body: { order_id: orderId, service: 'payslip', consent: true, special_consent: true, document: { filename: 'x.pdf', data_url: PDF } } })).body.code, 'conflict');

  assert.equal((await call(api.pay, { token: 'tokB', body: { order_id: orderId } })).status, 404);
  const paid = await call(api.pay, { token: 'tokA', body: { order_id: orderId } });
  assert.equal(paid.status, 200);
  assert.equal(paid.body.order.status, 'placeno');
  assert.equal(paid.body.emailSent, true);
  assert.match(state.mails.at(-1).subject, /^\[DEMO\] Balkanis – comanda 66666666/);
  assert.equal((await call(api.pay, { token: 'tokA', body: { order_id: orderId } })).body.duplicate, true);

  const listA = await call(api.orders, { method: 'GET', token: 'tokA' });
  const listB = await call(api.orders, { method: 'GET', token: 'tokB' });
  assert.equal(listA.body.orders.length, 1);
  assert.equal(listB.body.orders.length, 0);

  assert.equal((await call(api.orders, { token: 'tokA', body: { order_id: '77777777-7777-4777-8777-777777777777', service: 'payslip', consent: true } })).body.code, 'missing_file');
  assert.equal((await call(api.orders, { token: 'tokA', body: { order_id: '77777777-7777-4777-8777-777777777777', service: 'nope', consent: true } })).body.code, 'bad_service');

  api = loadApi({ VERCEL_ENV: 'production' });
  assert.equal((await call(api.pay, { token: 'tokA', body: { order_id: orderId } })).body.code, 'payments_unavailable');
  assert.equal((await call(api.orders, { token: 'tokA', body: { order_id: '88888888-8888-4888-8888-888888888888', service: 'contract', consent: true, special_consent: true, document: { filename: 'x.pdf', data_url: PDF } } })).body.code, 'payments_unavailable');
  const config = await call(api.config, { method: 'GET' });
  assert.equal(config.body.payments, 'off');
});

test('orders before the migration report unavailable', async () => {
  reset(false);
  const api = loadApi();
  assert.equal((await call(api.orders, { token: 'tokA', body: { order_id: '99999999-9999-4999-8999-999999999999', service: 'contract', consent: true, special_consent: true, document: { filename: 'x.pdf', data_url: PDF } } })).body.code, 'orders_unavailable');
  assert.equal((await call(api.orders, { method: 'GET', token: 'tokA' })).body.available, false);
});

test('admin: only confirmed e-mails from ADMIN_EMAILS get access', async () => {
  reset(true);
  const { admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test, drugi@example.test' });
  assert.equal((await call(admin, { body: { action: 'overview' } })).status, 401);
  assert.equal((await call(admin, { token: 'tokA', body: { action: 'overview' } })).status, 403);
  assert.deepEqual((await call(admin, { token: 'tokA', body: { action: 'me' } })).body.admin, false);
  const me = await call(admin, { token: 'tokAdmin', body: { action: 'me' } });
  assert.equal(me.body.admin, true);
  const { admin: adminNoList } = loadApi({ ADMIN_EMAILS: '' });
  assert.equal((await call(adminNoList, { token: 'tokAdmin', body: { action: 'overview' } })).status, 403);
  const { admin: adminUnconfirmed } = loadApi({ ADMIN_EMAILS: 'nepotvrden@example.test' });
  assert.equal((await call(adminUnconfirmed, { token: 'tokUnconfirmed', body: { action: 'overview' } })).status, 403);
});

test('admin: overview, signed document link, case status and notes', async () => {
  reset(true);
  const { submit, admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  const id = '33333333-3333-4333-8333-333333333333';
  assert.equal((await call(submit, { token: 'tokA', body: caseBody(id, { document: { filename: 'dopis.pdf', data_url: PDF } }) })).status, 200);
  const list = await call(admin, { token: 'tokAdmin', body: { action: 'overview' } });
  assert.equal(list.status, 200);
  assert.equal(list.body.cases.length, 1);
  assert.equal(list.body.cases[0].owner, 'ana@example.test');
  assert.equal(list.body.cases[0].has_document, true);
  const doc = await call(admin, { token: 'tokAdmin', body: { action: 'document', kind: 'case', id } });
  assert.equal(doc.status, 200);
  assert.match(doc.body.url, /^https:\/\/fake\.supabase\.co\/storage\/v1\/object\/sign\/documents\/users\//);
  assert.equal((await call(admin, { token: 'tokA', body: { action: 'document', kind: 'case', id } })).status, 403);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'case', id, status: 'placeno' } })).status, 400);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'case', id, status: 'u_obradi', notes: 'Nazvati klijenta.' } })).status, 200);
  assert.equal(state.cases[0].status, 'u_obradi');
  assert.equal(state.cases[0].notes, 'Nazvati klijenta.');
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'case', id: 'nije-uuid', status: 'novo' } })).status, 400);
});

test('admin: delivery only after payment, then the customer is notified', async () => {
  reset(true);
  const { orders, pay, admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  const created = await call(orders, { token: 'tokA', body: { order_id: '44444444-4444-4444-8444-444444444444', service: 'payslip', language: 'ro', consent: true, special_consent: true, document: { filename: 'vyplatnice.pdf', data_url: PDF } } });
  assert.equal(created.status, 200, JSON.stringify(created.body));
  const id = '44444444-4444-4444-8444-444444444444';
  const early = await call(admin, { token: 'tokAdmin', body: { action: 'order', op: 'deliver', id, explanation: 'Objašnjenje.' } });
  assert.equal(early.status, 409);
  assert.equal(early.body.code, 'not_paid');
  assert.equal((await call(pay, { token: 'tokA', body: { order_id: id } })).status, 200);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'order', op: 'status', id, status: 'placeno' } })).status, 400);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'order', op: 'status', id, status: 'u_obradi' } })).status, 200);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'order', op: 'deliver', id, explanation: '' } })).body.code, 'explanation_required');
  const mailsBefore = state.mails.length;
  const delivered = await call(admin, { token: 'tokAdmin', body: { action: 'order', op: 'deliver', id, explanation: 'Na platnoj listi je ...' } });
  assert.equal(delivered.status, 200);
  assert.equal(delivered.body.emailSent, true);
  const order = state.orders.find(row => row.id === id);
  assert.equal(order.status, 'isporuceno');
  assert.ok(order.delivered_at);
  const mail = state.mails[mailsBefore];
  assert.deepEqual(mail.to, ['ana@example.test']);
  assert.match(mail.subject, /explicația/);
  assert.doesNotMatch(mail.text, /Na platnoj listi/);
  assert.equal((await call(admin, { token: 'tokAdmin', body: { action: 'order', op: 'status', id, status: 'otkazano' } })).body.code, 'already_delivered');
});

test('AI chat is switched off by site.config.js (features.chat = false)', async () => {
  reset(true);
  loadApi();
  const chat = require('../api/chat');
  const result = await call(chat, { token: 'tokA', body: { question: 'Što je VZP?', language: 'exyu' } });
  assert.equal(result.status, 404);
  assert.equal(result.body.code, 'disabled');
});

test('languages: exact code stored, unknown falls back to hr, e-mail in that language', async () => {
  reset(true);
  const { submit } = loadApi();
  const ids = ['55555555-5555-4555-8555-555555555551', '55555555-5555-4555-8555-555555555552', '55555555-5555-4555-8555-555555555553'];
  for (const [id, language] of [[ids[0], 'mk'], [ids[1], 'xx'], [ids[2], 'exyu']]) {
    const result = await call(submit, { token: 'tokA', body: caseBody(id, { language }) });
    assert.equal(result.status, 200);
  }
  assert.deepEqual(state.cases.map(row => row.language), ['mk', 'hr', 'hr']);
  assert.match(state.mails[0].subject, /го примивме барањето/);
  assert.match(state.mails[1].subject, /zaprimili smo upit/);
  const { normalizeLanguage, LANGUAGES } = require('../api/_lang');
  assert.deepEqual(LANGUAGES, ['sr', 'bs', 'hr', 'mk', 'ro', 'uk', 'cs', 'en']);
  assert.equal(normalizeLanguage('UK'), 'uk');
  assert.equal(normalizeLanguage('CS'), 'cs');
});

test('case reply: admin only, single delivery, private and no notes', async () => {
  reset(true);
  const { admin, myCases, submit } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  const id = '12345678-1111-4111-8111-111111111111';
  await call(submit, { token: 'tokA', body: caseBody(id, { reply: 'forged', replied_at: '2026-12-01' }) });
  assert.equal(state.cases.length, 1);
  assert.equal(state.cases[0].reply, undefined);
  const body = {action:'reply', id, reply:'Synthetic private answer', status:'zatvoreno'};
  assert.equal((await call(admin,{body})).status,401);
  assert.equal((await call(admin,{token:'tokA',body})).status,403);
  state.cases[0].notes = 'internal only';
  state.cases[0].reply = 'not delivered';
  assert.equal((await call(myCases,{method:'GET',token:'tokA'})).body.cases[0].reply,null);
  const n = state.mails.length;
  assert.equal((await call(admin,{token:'tokAdmin',body:{...body,status:'placeno'}})).body.code,'bad_status');
  assert.equal(state.cases[0].replied_at,undefined);
  assert.equal(state.cases[0].status,'novo');
  const results = await Promise.all([call(admin,{token:'tokAdmin',body}),call(admin,{token:'tokAdmin',body})]);
  assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);
  assert.equal(state.mails.length,n+1);
  assert.deepEqual(state.mails.at(-1).to,[USERS.tokA.email]);
  assert.doesNotMatch(state.mails.at(-1).text,/Synthetic private answer/);
  const a = (await call(myCases,{method:'GET',token:'tokA'})).body.cases[0];
  assert.equal(a.id,id);
  assert.equal(a.reply,body.reply);
  assert.equal(a.status,'zatvoreno');
  assert.equal(state.cases[0].status,'zatvoreno');
  assert.ok(a.replied_at);
  assert.equal(a.notes,undefined);
  assert.equal((await call(myCases,{method:'GET',token:'tokB'})).body.cases.length,0);
  const direct = await fetch('https://fake.supabase.co/rest/v1/cases',{method:'POST',headers:{Authorization:'Bearer tokA'},body:JSON.stringify({id:'another',user_id:USERS.tokA.id,reply:'forged'})});
  assert.equal(direct.status,401);
});
test('case reply: legacy ownerless case saved without mail', async () => {
  reset(true);
  const { admin } = loadApi({ADMIN_EMAILS:'vlasnik@example.test'});
  const id='12345678-2222-4222-8222-222222222222';
  state.cases.push({id,status:'novo'});
  const result=await call(admin,{token:'tokAdmin',body:{action:'reply',id,reply:'Legacy reply'}});
  assert.equal(result.status,200);
  assert.equal(result.body.emailSent,false);
  assert.equal(state.cases[0].reply,'Legacy reply');
  assert.equal(state.cases[0].status,'novo');
  assert.equal(state.mails.length,0);
});

test('P2.1: submit mail only to confirmed account, not contact address', async () => {
  reset(true);
  const {submit, orders, pay} = loadApi();
  const id='12345678-3333-4333-8333-333333333333';
  const body=caseBody(id,{client:{email:'other@example.test'}});
  assert.equal((await call(submit,{token:'tokUnconfirmed',body})).body.code,'email_unconfirmed');
  assert.equal(state.cases.length,0);
  assert.equal((await call(orders,{token:'tokUnconfirmed',body:{}})).body.code,'email_unconfirmed');
  assert.equal((await call(pay,{token:'tokUnconfirmed',body:{}})).body.code,'email_unconfirmed');
  assert.equal((await call(submit,{token:'tokA',body})).status,200);
  assert.equal(state.cases[0].email,'other@example.test');
  assert.deepEqual(state.mails.map(m=>m.to),[[USERS.tokA.email]]);
});

test('P2.2: document signature, MIME, extension and minimum length', () => {
  const {parseDocument}=require('../api/_db');
  const make=(mime,filename,bytes)=>({filename,mime_type:mime,data_url:'data:'+mime+';base64,'+Buffer.from(bytes).toString('base64')});
  const pdf=Buffer.from('%PDF-1.4 synthetic');
  const png=Buffer.from([137,80,78,71,13,10,26,10,0]);
  const jpeg=Buffer.from([255,216,255,224,0]);
  for(const [mime,name,bytes] of [['application/pdf','a.pdf',pdf],['image/png','a.png',png],['image/jpeg','a.jpg',jpeg]]) assert.equal(parseDocument(make(mime,name,bytes)).mime,mime);
  for(const doc of [make('image/png','a.png',pdf),make('application/pdf','a.png',pdf),make('application/pdf','a.pdf',[]),make('image/png','a.png',[137,80]),make('image/jpeg','a.jpg',[255,216,255]),{...make('application/pdf','a.pdf',pdf),mime_type:'image/png'}]) assert.equal(parseDocument(doc).error,'file_type');
});

test('P2.3: MFA required for confirmed allowlisted admin', async () => {
  reset(true);
  const admin2='eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-admin';
  const user2='eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-user';
  let {admin}=loadApi({ADMIN_EMAILS:'vlasnik@example.test',ADMIN_REQUIRE_MFA:'1'});
  const body={action:'overview'};
  const low=await call(admin,{token:'tokAdmin',body});
  assert.equal(low.status,403); assert.equal(low.body.code,'mfa_required');
  assert.equal((await call(admin,{token:admin2,body})).status,200);
  assert.equal((await call(admin,{token:user2,body})).body.code,'forbidden');
  ({admin}=loadApi({ADMIN_EMAILS:'vlasnik@example.test',ADMIN_REQUIRE_MFA:'0',VERCEL_ENV:'production'}));
  assert.equal((await call(admin,{token:'tokAdmin',body})).body.code,'mfa_required');
});

test('P2.4: submit and order quotas isolated by user; Retry-After', async () => {
  reset(true);
  const {submit,orders,admin}=loadApi({ADMIN_EMAILS:'vlasnik@example.test'});
  const request=caseBody('12345678-4444-4444-8444-444444444444');
  for(let i=0;i<5;i++) assert.equal((await call(submit,{token:'tokA',body:request})).status,200);
  const blocked=await call(submit,{token:'tokA',body:request});
  assert.equal(blocked.status,429); assert.equal(blocked.body.code,'rate_limited'); assert.ok(Number(blocked.headers['Retry-After'])>0);
  assert.equal((await call(submit,{token:'tokB',body:caseBody('12345678-5555-4555-8555-555555555555')})).status,200);
  for(let i=0;i<5;i++) assert.notEqual((await call(orders,{token:'tokA',body:{}})).status,429);
  assert.equal((await call(orders,{token:'tokA',body:{}})).status,429);
  assert.notEqual((await call(orders,{token:'tokB',body:{}})).status,429);
  for(let i=0;i<120;i++) assert.equal((await call(admin,{token:'tokAdmin',body:{action:'overview'}})).status,200);
  assert.equal((await call(admin,{token:'tokAdmin',body:{action:'overview'}})).status,429);
});

test('P2.3b: TOTP enrollment and existing factor challenge promote admin session', async () => {
  reset(true);
  const {admin}=loadApi({ADMIN_EMAILS:'vlasnik@example.test',ADMIN_REQUIRE_MFA:'1'});
  const flow=require('../admin-mfa');
  let verified=false, token='tokAdmin', calls=[];
  const mfa={
    listFactors:async()=>({data:{totp:verified?[{id:'factor',status:'verified'}]:[]}}),
    enroll:async()=>({data:{id:'factor',totp:{secret:'synthetic',qr_code:'synthetic'}}}),
    challenge:async p=>{calls.push(p);return {data:{id:'challenge'}};},
    verify:async p=>{assert.equal(p.challengeId,'challenge');assert.equal(p.code,'123456');verified=true;token='eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-admin';return {data:{access_token:token}};}
  };
  assert.equal((await call(admin,{token,body:{action:'me'}})).body.code,'mfa_required');
  assert.equal(await flow.prepare(mfa),null);
  const factor=await flow.enroll(mfa);
  assert.equal(factor.secret,'synthetic');
  await assert.rejects(flow.verify(mfa,factor.id,'12'));
  await flow.verify(mfa,factor.id,'123456');
  assert.equal((await call(admin,{token,body:{action:'me'}})).body.admin,true);
  assert.deepEqual(await flow.prepare(mfa),{id:'factor'});
  await flow.verify(mfa,'factor','123456');
  assert.equal(calls.length,2);
});

test('MFA: stale unverified factors are removed and every enrolment gets a unique name', async () => {
  const flow=require('../admin-mfa');
  const removed=[], names=[];
  const mfa={
    listFactors:async()=>({data:{totp:[{id:'ok',status:'verified'}],all:[{id:'old',factor_type:'totp',status:'unverified'},{id:'ok',factor_type:'totp',status:'verified'}]}}),
    unenroll:async p=>{removed.push(p.factorId);return {data:{}};},
    enroll:async p=>{names.push(p.friendlyName);return {data:{id:'new',totp:{secret:'s',qr_code:'q'}}};}
  };
  await flow.enroll(mfa); await flow.enroll(mfa);
  assert.deepEqual(removed,['old','old']);
  assert.equal(new Set(names).size,2);
  assert.ok(names.every(n=>/^bcz-/.test(n)));
});

test('P2.6: preview security headers and pinned CDN scripts', () => {
  const fs=require('node:fs');const path=require('node:path');
  const root=path.join(__dirname,'..');
  const config=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8'));
  const all=Object.fromEntries(config.headers.find(r=>r.source==='/(.*)').headers.map(h=>[h.key,h.value]));
  assert.equal(all['X-Content-Type-Options'],'nosniff');
  assert.equal(all['Referrer-Policy'],'strict-origin-when-cross-origin');
  assert.equal(all['X-Frame-Options'],'DENY');
  assert.equal(all['Permissions-Policy'],'camera=(), microphone=(), geolocation=()');
  assert.equal(all['X-Robots-Tag'],'noindex, nofollow');
  assert.match(fs.readFileSync(path.join(root,'robots.txt'),'utf8'),/User-agent: \*\s+Disallow: \//);
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.doesNotMatch(html,/@latest|react\.development\.js|react-dom\.development\.js/);
  for(const url of ['cdn.tailwindcss.com/3.4.17','react@18.3.1/umd/react.production.min.js','react-dom@18.3.1/umd/react-dom.production.min.js','@babel/standalone@7.26.10/','lucide@0.468.0/','@supabase/supabase-js@2.49.4/']) assert.ok(html.includes(url),url);
});

test('P3.0: direct client writes denied; service upload and owner path enforced', async () => {
  reset(true);
  const {submit}=loadApi();
  const id='12345678-7777-4777-8777-777777777777';
  const direct=await fetch('https://fake.supabase.co/rest/v1/cases',{method:'POST',headers:{Authorization:'Bearer tokA'},body:JSON.stringify({id,user_id:USERS.tokA.id})});
  assert.equal(direct.status,401);
  const upload=await fetch('https://fake.supabase.co/storage/v1/object/documents/users/'+USERS.tokA.id+'/fake.pdf',{method:'POST',headers:{Authorization:'Bearer tokA'},body:Buffer.from('%PDF-test')});
  assert.equal(upload.status,403);
  const body=caseBody(id,{user_id:USERS.tokB.id,document_path:'users/'+USERS.tokB.id+'/secret.pdf',document:{filename:'dopis.pdf',data_url:PDF}});
  assert.equal((await call(submit,{token:'tokA',body})).status,200);
  assert.equal(state.cases[0].user_id,USERS.tokA.id);
  assert.ok(state.cases[0].document_path.startsWith('users/'+USERS.tokA.id+'/'));
  const {submit:noService}=loadApi({SUPABASE_SERVICE_ROLE_KEY:''});
  assert.equal((await call(noService,{token:'tokA',body})).body.code,'not_configured');
});

test('P3.0 fix: duplicate insert removes only its own newly uploaded file', async()=> {
  reset(true);const {submit}=loadApi();
  const id='12345678-8888-4888-8888-888888888888';
  const body=caseBody(id,{document:{filename:'dopis.pdf',data_url:PDF}});
  assert.equal((await call(submit,{token:'tokA',body})).status,200);
  const original=state.cases[0].document_path;
  assert.equal((await call(submit,{token:'tokA',body})).body.duplicate,true);
  assert.deepEqual([...state.files],[original]);
  assert.equal((await call(submit,{token:'tokB',body})).status,409);
  assert.deepEqual([...state.files],[original]);
});

test('P3.1: data requests migration uses RLS and service-only writes', async()=>{
  const fs=require('node:fs'),path=require('node:path');
  const sql=fs.readFileSync(path.join(__dirname,'../supabase/migrations/20261209093000_data_requests.sql'),'utf8');
  assert.match(sql,/enable row level security/i);
  assert.match(sql,/create unique index[\s\S]*where kind='delete'/i);
  assert.doesNotMatch(sql,/grant[^;]*\bto anon\b/i);
  assert.doesNotMatch(sql,/grant (?:insert|update|delete)[^;]*to authenticated/i);
  reset(true);
  const post=token=>fetch('https://fake.supabase.co/rest/v1/data_requests',{method:'POST',headers:{Authorization:'Bearer '+token},body:JSON.stringify({user_id:USERS.tokA.id,kind:'delete'})});
  assert.equal((await post('tokA')).status,401);
  assert.equal((await post(SERVICE)).status,201);
  assert.equal((await post(SERVICE)).status,409);
  const read=token=>fetch('https://fake.supabase.co/rest/v1/data_requests?select=id,kind,status',{headers:{Authorization:'Bearer '+token}}).then(r=>r.json());
  assert.equal((await read('tokA')).length,1);assert.equal((await read('tokB')).length,0);
  reset(false);assert.equal((await post(SERVICE)).status,404);
});

test('P3.2: export authenticates, scopes rows and signed links, and records only counters', async () => {
  reset(true);
  loadApi();
  const account = require('../api/account');
  const a = USERS.tokA.id;
  const b = USERS.tokB.id;
  const own = `users/${a}/cases/owned.pdf`;
  const foreign = `users/${b}/orders/foreign.pdf`;
  state.files = new Set([own, foreign]);
  state.cases.push(
    { id: 'a1', user_id: a, document_path: own, notes: 'internal' },
    { id: 'a2', user_id: a, document_path: foreign },
    { id: 'a3', user_id: a, document_path: `users/${a}/../../${foreign}` },
    { id: 'b1', user_id: b, document_path: foreign }
  );
  state.orders.push({ id: 'a4', user_id: a }, { id: 'b2', user_id: b });
  state.dataRequests.push({ id: 'b3', user_id: b, kind: 'delete' });
  const request = token => call(account, { token, body: { action: 'export', user_id: b, document_path: foreign } });
  assert.equal((await request()).status, 401);
  assert.equal((await request('tokUnconfirmed')).status, 403);
  const exported = await request('tokA');
  assert.equal(exported.status, 200);
  assert.equal(exported.headers['Cache-Control'], 'no-store');
  assert.deepEqual(exported.body.account, { id: a, email: USERS.tokA.email, created_at: USERS.tokA.created_at, last_sign_in_at: USERS.tokA.last_sign_in_at });
  assert.deepEqual(exported.body.cases.map(row => row.id), ['a1', 'a2', 'a3']);
  assert.deepEqual(exported.body.orders.map(row => row.id), ['a4']);
  assert.deepEqual(exported.body.requests, []);
  assert.doesNotMatch(JSON.stringify(exported.body), /foreign|internal|document_path/);
  assert.deepEqual(state.signatures, [{ path: own, expiresIn: 900 }]);
  assert.match(exported.body.documents[0].url, /owned\.pdf\?token=/);
  assert.deepEqual(state.dataRequests[1].summary, { cases: 3, orders: 1, documents: 1, requests: 0 });
  assert.equal(state.dataRequests[1].user_id, a);
  assert.equal(state.dataRequests[1].status, 'completed');
  assert.equal((await request('tokA')).status, 200);
  assert.equal((await request('tokA')).status, 200);
  const limited = await request('tokA');
  assert.equal(limited.status, 429);
  assert.equal(limited.body.code, 'rate_limited');
  const other = await request('tokB');
  assert.equal(other.status, 200);
  assert.deepEqual(other.body.cases.map(row => row.id), ['b1']);
  assert.deepEqual(other.body.requests.map(row => row.id), ['b3']);
});

// ---- P3.2 fixes, P3.3 deletion request, P3.4 erasure, P3.5 legacy and retention ----
const jwtFor = (as, iat) => 'h.' + Buffer.from(JSON.stringify({ as, iat })).toString('base64url') + '.s';
const nowSec = () => Math.floor(Date.now() / 1000);
const UA = USERS.tokA.id, UB = USERS.tokB.id;
const RID = n => `99999999-0000-4000-8000-00000000000${n}`;
const adminCall = (admin, body, token = 'tokAdmin') => call(admin, { token, body });
function seedAccountA() {
  state.files = new Set([`users/${UA}/cases/c1/x-dopis.pdf`, `users/${UA}/orders/o1/plata.pdf`, `users/${UA}/orphan/zaostalo.pdf`, `users/${UB}/cases/b1/tudji.pdf`]);
  state.cases.push(
    { id: 'c1000000-0000-4000-8000-000000000001', user_id: UA, name: 'Ana Tajna', email: 'ana-forma@example.test', phone: '+420111', description: 'privatni opis', notes: 'interno', document_path: `users/${UA}/cases/c1/x-dopis.pdf`, status: 'novo' },
    { id: 'c1000000-0000-4000-8000-000000000002', user_id: UA, name: 'Ana Tajna', email: 'ana-forma@example.test', status: 'zatvoreno' },
    { id: 'b1000000-0000-4000-8000-000000000001', user_id: UB, name: 'Bob', email: 'bob@example.test', document_path: `users/${UB}/cases/b1/tudji.pdf` }
  );
  state.orders.push(
    { id: 'd1000000-0000-4000-8000-000000000001', user_id: UA, payment_mode: 'demo', status: 'placeno', paid_at: '2026-12-01T00:00:00Z', note: 'demo nota' },
    { id: 'd1000000-0000-4000-8000-000000000002', user_id: UA, payment_mode: 'live', status: 'ceka_placanje', paid_at: null },
    { id: 'd1000000-0000-4000-8000-000000000003', user_id: UA, payment_mode: 'live', status: 'isporuceno', paid_at: '2026-12-02T00:00:00Z', payment_ref: 'ref1', price_czk: 299, note: 'moja napomena', explanation: 'objasnjenje', admin_notes: 'bilješka', document_path: `users/${UA}/orders/o1/plata.pdf`, document_name: 'plata.pdf', document_mime: 'application/pdf', document_size: 10 },
    { id: 'e1000000-0000-4000-8000-000000000001', user_id: UB, payment_mode: 'live', status: 'placeno', paid_at: '2026-12-03T00:00:00Z', note: 'bobova', payment_ref: 'ref2' }
  );
  state.dataRequests.push({ id: RID(1), user_id: UA, kind: 'delete', status: 'pending', created_at: '2026-12-08T10:00:00Z', due_at: '2027-01-07T10:00:00Z', summary: {}, attempts: 0, language: 'hr' });
}

test('P3.2 fixes: order note and payment fields, rate_limited code, works before data_requests exists', async () => {
  reset(true);
  loadApi();
  const account = require('../api/account');
  state.orders.push({ id: 'o', user_id: UA, note: 'moja napomena', payment_ref: 'r1', payment_provider: 'demo', followup_used: false, admin_notes: 'tajno' });
  state.cases.push({ id: 'k', user_id: UA, notes: 'tajno-interno' });
  const full = await call(account, { token: 'tokA', body: { action: 'export' } });
  assert.equal(full.body.orders[0].note, 'moja napomena');
  assert.equal(full.body.orders[0].payment_ref, 'r1');
  assert.doesNotMatch(JSON.stringify(full.body), /tajno/);
  state.gdprMigrated = false;
  const before = await call(account, { token: 'tokA', body: { action: 'export' } });
  assert.equal(before.status, 200);
  assert.equal(before.body.audit, 'unavailable');
  assert.deepEqual(before.body.requests, []);
});

test('P3.3: delete request needs fresh login, is idempotent, mail goes to the account address only', async () => {
  reset(true);
  loadApi();
  const account = require('../api/account');
  const req = (token, extra = {}) => call(account, { token, body: { action: 'delete_request', confirm: true, language: 'hr', ...extra } });
  assert.equal((await req()).status, 401);
  assert.equal((await req('tokUnconfirmed')).status, 403);
  assert.equal((await req('tokA', { confirm: false })).status, 400);
  assert.equal((await req('tokA')).body.code, 'reauth_required');
  assert.equal((await req(jwtFor('tokA', nowSec() - 3600))).body.code, 'reauth_required');
  assert.equal(state.dataRequests.length, 0);
  const fresh = jwtFor('tokA', nowSec() - 30);
  const first = await req(fresh, { user_id: UB });
  assert.equal(first.status, 200);
  assert.equal(first.body.existing, false);
  assert.equal(state.dataRequests.length, 1);
  assert.equal(state.dataRequests[0].user_id, UA);
  const days = (new Date(state.dataRequests[0].due_at) - Date.now()) / 86400000;
  assert.ok(days > 29 && days <= 30);
  assert.deepEqual(state.mails.at(-1).to, [USERS.tokA.email]);
  assert.doesNotMatch(state.mails.at(-1).text, /ana@|Tajna/);
  const again = await req(fresh);
  assert.equal(again.body.existing, true);
  assert.equal(state.dataRequests.length, 1);
  assert.equal(first.body.request.id, again.body.request.id);
  assert.equal(first.body.request.user_id, undefined);
  // parallel requests give one row
  reset(true);
  loadApi();
  const both = await Promise.all([req(fresh), req(fresh)]);
  assert.deepEqual(both.map(x => x.status), [200, 200]);
  assert.equal(state.dataRequests.length, 1);
});

test('P3.3: cancel only while pending, status shows only own requests, unavailable before migration', async () => {
  reset(true);
  loadApi();
  const account = require('../api/account');
  state.dataRequests.push({ id: RID(1), user_id: UA, kind: 'delete', status: 'pending', created_at: '2026-12-08T10:00:00Z', summary: {} }, { id: RID(2), user_id: UB, kind: 'delete', status: 'pending', created_at: '2026-12-08T10:00:00Z', summary: {} });
  const status = await call(account, { token: 'tokA', body: { action: 'status' } });
  assert.deepEqual(status.body.requests.map(x => x.id), [RID(1)]);
  assert.equal((await call(account, { token: 'tokA', body: { action: 'delete_cancel' } })).status, 200);
  assert.equal(state.dataRequests[0].status, 'cancelled');
  assert.equal(state.dataRequests[1].status, 'pending');
  assert.equal((await call(account, { token: 'tokA', body: { action: 'delete_cancel' } })).status, 404);
  state.dataRequests[1].status = 'processing';
  assert.equal((await call(account, { token: 'tokB', body: { action: 'delete_cancel' } })).body.code, 'processing');
  assert.equal(state.dataRequests[1].status, 'processing');
  state.gdprMigrated = false;
  assert.equal((await call(account, { token: 'tokA', body: { action: 'status' } })).body.available, false);
  assert.equal((await call(account, { token: jwtFor('tokA', nowSec()), body: { action: 'delete_request', confirm: true } })).body.code, 'unavailable');
  assert.equal((await call(account, { token: 'tokA', body: { action: 'nesto' } })).status, 400);
});

test('P3.4: erasure removes personal data, keeps only anonymized paid live orders, leaves other users alone', async () => {
  reset(true);
  const { admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  seedAccountA();
  assert.equal((await adminCall(admin, { action: 'data_request_execute', id: RID(1) }, null)).status, 401);
  assert.equal((await adminCall(admin, { action: 'data_request_execute', id: RID(1) }, 'tokA')).status, 403);
  const preview = await adminCall(admin, { action: 'data_request_preview', id: RID(1) });
  assert.deepEqual(preview.body.counts, { cases: 2, orders_deleted: 2, orders_retained: 1, documents: 3, account_exists: true });
  assert.equal(state.cases.length, 3);
  const logs = [];
  const original = console.error;
  console.error = (...args) => logs.push(args.join(' '));
  let done;
  try { done = await adminCall(admin, { action: 'data_request_execute', id: RID(1) }); } finally { console.error = original; }
  assert.equal(done.status, 200);
  assert.deepEqual(done.body.summary, { documents: 3, cases: 2, orders: 2, orders_retained: 1 });
  assert.deepEqual(state.cases.map(x => x.user_id), [UB]);
  assert.deepEqual([...state.files], [`users/${UB}/cases/b1/tudji.pdf`]);
  const keptA = state.orders.find(x => x.id === 'd1000000-0000-4000-8000-000000000003');
  assert.equal(keptA.user_id, null);
  for (const field of ['note', 'explanation', 'admin_notes', 'document_path', 'document_name', 'document_mime', 'document_size']) assert.equal(keptA[field], null, field);
  assert.equal(keptA.payment_ref, 'ref1');
  assert.equal(keptA.price_czk, 299);
  assert.ok(keptA.anonymized_at);
  assert.match(keptA.retain_until, /^2036-12-02$/);
  assert.equal(state.orders.filter(x => x.user_id === UA).length, 0);
  assert.equal(state.orders.find(x => x.id === 'e1000000-0000-4000-8000-000000000001').note, 'bobova');
  assert.ok(state.deletedUsers.has(UA));
  const request = state.dataRequests[0];
  assert.equal(request.status, 'completed');
  assert.ok(request.completed_at);
  assert.equal(request.user_id, null);
  assert.ok(Object.values(request.summary).every(Number.isFinite));
  const leftovers = JSON.stringify({ cases: state.cases, orders: state.orders, requests: state.dataRequests, logs });
  assert.doesNotMatch(leftovers, /Tajna|ana@example|ana-forma|privatni|moja napomena|plata\.pdf|\+420111/);
  assert.deepEqual(state.mails.at(-1).to, [USERS.tokA.email]);
  assert.match(state.mails.at(-1).subject, /obrisan/);
  // running it again changes nothing
  assert.equal((await adminCall(admin, { action: 'data_request_execute', id: RID(1) })).body.already, true);
});

test('P3.4: an interrupted erasure continues where it stopped, in every step', async () => {
  for (const failing of ['storage_delete', 'cases_delete', 'orders_write', 'auth_delete']) {
    reset(true);
    const { admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
    seedAccountA();
    state.failOnce = new Set([failing]);
    const first = await adminCall(admin, { action: 'data_request_execute', id: RID(1) });
    assert.equal(first.status, 502, failing);
    assert.equal(state.dataRequests[0].status, 'failed', failing);
    assert.ok(state.dataRequests[0].last_error_code, failing);
    const second = await adminCall(admin, { action: 'data_request_execute', id: RID(1) });
    assert.equal(second.status, 200, failing);
    assert.equal(state.dataRequests[0].status, 'completed', failing);
    assert.equal(state.cases.filter(x => x.user_id === UA).length, 0, failing);
    assert.equal([...state.files].filter(x => x.startsWith(`users/${UA}/`)).length, 0, failing);
    assert.ok(state.deletedUsers.has(UA), failing);
    assert.equal(state.orders.filter(x => x.payment_mode === 'live' && x.paid_at && x.user_id === null && x.anonymized_at).length, 1, failing);
    assert.equal(state.cases.length, 1, failing);
  }
});

test('P3.4: files that cannot be removed stop the erasure before anything else is deleted', async () => {
  reset(true);
  const { admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  seedAccountA();
  state.noStorageDelete = true;
  const result = await adminCall(admin, { action: 'data_request_execute', id: RID(1) });
  assert.equal(result.status, 502);
  assert.equal(result.body.code, 'storage_leftover');
  assert.equal(state.dataRequests[0].status, 'failed');
  assert.equal(state.cases.filter(x => x.user_id === UA).length, 2);
  assert.ok(!state.deletedUsers.has(UA));
});

test('P3.4: only one of two parallel executions wins; stale processing can be taken over, fresh one cannot', async () => {
  reset(true);
  const { admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  seedAccountA();
  const both = await Promise.all([adminCall(admin, { action: 'data_request_execute', id: RID(1) }), adminCall(admin, { action: 'data_request_execute', id: RID(1) })]);
  assert.deepEqual(both.map(x => x.status).sort(), [200, 409]);
  reset(true);
  const api2 = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  seedAccountA();
  state.dataRequests[0].status = 'processing';
  state.dataRequests[0].processing_started_at = new Date().toISOString();
  const fresh = await adminCall(api2.admin, { action: 'data_request_execute', id: RID(1) });
  assert.equal(fresh.body.code, 'not_claimable');
  assert.equal(state.cases.filter(x => x.user_id === UA).length, 2);
  state.dataRequests[0].processing_started_at = new Date(Date.now() - 3600000).toISOString();
  assert.equal((await adminCall(api2.admin, { action: 'data_request_execute', id: RID(1) })).status, 200);
});

test('P3.4: admin accounts, cancelled and unknown requests, rejection and list are handled safely', async () => {
  reset(true);
  const { admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  const adminId = USERS.tokAdmin.id;
  state.dataRequests.push(
    { id: RID(1), user_id: adminId, kind: 'delete', status: 'pending', summary: {}, created_at: '2026-12-08T10:00:00Z' },
    { id: RID(2), user_id: UA, kind: 'delete', status: 'cancelled', summary: {}, created_at: '2026-12-08T10:00:00Z' },
    { id: RID(3), user_id: UB, kind: 'export', status: 'completed', summary: {}, created_at: '2026-12-08T10:00:00Z' },
    { id: RID(4), user_id: UB, kind: 'delete', status: 'pending', summary: {}, created_at: '2026-12-08T11:00:00Z' }
  );
  state.cases.push({ id: 'c0000000-0000-4000-8000-000000000009', user_id: adminId, email: 'x@example.test' });
  assert.equal((await adminCall(admin, { action: 'data_request_execute', id: RID(1) })).body.code, 'admin_account');
  assert.equal(state.cases.length, 1);
  assert.equal((await adminCall(admin, { action: 'data_request_execute', id: RID(2) })).body.code, 'cancelled');
  assert.equal((await adminCall(admin, { action: 'data_request_execute', id: RID(3) })).status, 404);
  assert.equal((await adminCall(admin, { action: 'data_request_execute', id: RID(5) })).status, 404);
  const list = await adminCall(admin, { action: 'data_requests' });
  assert.equal(list.body.requests.length, 4);
  assert.ok(list.body.requests.every(x => !('user_id' in x)));
  assert.equal((await adminCall(admin, { action: 'data_request_reject', id: RID(4), code: 'identity_unverified' })).status, 200);
  assert.equal(state.dataRequests[3].status, 'cancelled');
  assert.equal((await adminCall(admin, { action: 'data_request_reject', id: RID(4) })).body.code, 'not_pending');
  state.gdprMigrated = false;
  assert.equal((await adminCall(admin, { action: 'data_requests' })).body.available, false);
  assert.equal((await adminCall(admin, { action: 'data_request_execute', id: RID(4) })).body.code, 'unavailable');
});

test('P3.5: legacy cases without owner, deletion by reference, retention report only reads', async () => {
  reset(true);
  const { admin } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  const old = new Date(Date.now() - 400 * 86400000).toISOString();
  const legacyId = 'a0000000-0000-4000-8000-000000000001';
  state.files = new Set([`cases/${legacyId}/dopis.pdf`, `users/${UA}/cases/k/zadrzi.pdf`]);
  state.cases.push(
    { id: legacyId, user_id: null, name: 'Stari Klijent', email: 'stari@example.test', status: 'novo', created_at: old, document_path: `cases/${legacyId}/dopis.pdf` },
    { id: 'a0000000-0000-4000-8000-000000000002', user_id: UA, status: 'zatvoreno', created_at: old },
    { id: 'a0000000-0000-4000-8000-000000000003', user_id: UA, status: 'novo', created_at: new Date().toISOString(), document_path: `users/${UB}/izvan/mape.pdf` }
  );
  state.orders.push({ id: 'a0000000-0000-4000-8000-000000000004', user_id: UA, status: 'isporuceno', created_at: old });
  const legacy = await adminCall(admin, { action: 'legacy_cases' });
  assert.deepEqual(legacy.body.cases.map(x => x.id), [legacyId]);
  assert.doesNotMatch(JSON.stringify(legacy.body), /Stari|stari@/);
  assert.equal((await adminCall(admin, { action: 'legacy_cases' }, 'tokA')).status, 403);
  const off = await adminCall(admin, { action: 'retention_report' });
  assert.equal(off.body.configured, false);
  const config = require('../site.config.js');
  config.retentionDays = 365;
  const report = await adminCall(admin, { action: 'retention_report' });
  config.retentionDays = null;
  assert.deepEqual(report.body.closed_cases, ['A0000000']);
  assert.equal(report.body.legacy_cases.length, 1);
  assert.equal(report.body.delivered_orders.length, 1);
  assert.equal(state.cases.length, 3);
  assert.equal((await adminCall(admin, { action: 'case_delete', id: legacyId, confirm_reference: 'POGRESNO' })).body.code, 'reference_mismatch');
  assert.equal(state.cases.length, 3);
  assert.equal((await adminCall(admin, { action: 'case_delete', id: 'a0000000-0000-4000-8000-000000000003', confirm_reference: 'A0000000' })).body.code, 'bad_path');
  assert.ok(state.files.has(`users/${UA}/cases/k/zadrzi.pdf`));
  assert.equal((await adminCall(admin, { action: 'case_delete', id: legacyId, confirm_reference: 'a0000000' })).status, 200);
  assert.ok(!state.cases.some(x => x.id === legacyId));
  assert.deepEqual([...state.files], [`users/${UA}/cases/k/zadrzi.pdf`]);
  assert.equal((await adminCall(admin, { action: 'case_delete', id: legacyId, confirm_reference: 'A0000000' })).status, 404);
});

test('P3.4 live schema: gdpr_requests, consents and notification_log are exported and erased for that user only', async () => {
  reset(true);
  state.extraTables = true;
  const { admin, account } = loadApi({ ADMIN_EMAILS: 'vlasnik@example.test' });
  seedAccountA();
  state.extra.gdpr_requests.push({ id: 'g1', user_id: UA, kind: 'access', status: 'novo', message: 'tajna poruka A', created_at: '2026-12-01T10:00:00Z', resolved_at: null });
  state.extra.gdpr_requests.push({ id: 'g2', user_id: UB, kind: 'access', status: 'novo', message: 'poruka B', created_at: '2026-12-01T10:00:00Z', resolved_at: null });
  state.extra.consents.push({ user_id: UA, kind: 'terms', version: 'v1', granted: true, source: 'web', created_at: '2026-12-01T10:00:00Z' });
  state.extra.consents.push({ user_id: UB, kind: 'terms', version: 'v1', granted: true, source: 'web', created_at: '2026-12-01T10:00:00Z' });
  state.extra.notification_log.push({ user_id: UA, kind: 'case', status: 'sent' });
  state.extra.notification_log.push({ user_id: UB, kind: 'case', status: 'sent' });
  const exported = await call(require('../api/account'), { token: 'tokA', body: { action: 'export' } });
  assert.equal(exported.status, 200);
  assert.deepEqual(exported.body.privacy_requests.map(row => row.message), ['tajna poruka A']);
  assert.deepEqual(exported.body.consents.map(row => row.kind), ['terms']);
  assert.doesNotMatch(JSON.stringify(exported.body), /poruka B/);
  const done = await adminCall(admin, { action: 'data_request_execute', id: RID(1) });
  assert.equal(done.status, 200);
  for (const table of ['gdpr_requests', 'consents', 'notification_log']) {
    assert.deepEqual(state.extra[table].map(row => row.user_id), [UB], table);
  }
  assert.doesNotMatch(JSON.stringify(state.extra), /tajna poruka A/);
});
