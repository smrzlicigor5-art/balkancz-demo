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
const caseBody = (id, extra = {}) => ({ submission_id: id, language: 'exyu', client: { name: 'Test Testić', email: 'ana@example.test', phone: '+420 700 000 000' }, problem: 'Stigao mi je dopis', problem_id: 'office', description: 'Izmišljeni opis.', consent: true, ...extra });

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
  const created = await call(api.orders, { token: 'tokA', body: { order_id: orderId, service: 'payslip', consent: true, price_czk: 1, language: 'ro', document: { filename: 'vyplatni-paska.pdf', data_url: PDF } } });
  assert.equal(created.status, 200);
  assert.equal(created.body.order.price_czk, 299);
  assert.equal(created.body.order.price_is_demo, true);
  assert.equal(created.body.order.status, 'ceka_placanje');
  assert.ok(state.files.has(`users/${USERS.tokA.id}/orders/${orderId}/vyplatni-paska.pdf`));

  const retried = await call(api.orders, { token: 'tokA', body: { order_id: orderId, service: 'payslip', consent: true, document: { filename: 'vyplatni-paska.pdf', data_url: PDF } } });
  assert.equal(retried.body.duplicate, true);
  assert.equal(state.orders.length, 1);
  assert.equal((await call(api.orders, { token: 'tokB', body: { order_id: orderId, service: 'payslip', consent: true, document: { filename: 'x.pdf', data_url: PDF } } })).body.code, 'conflict');

  assert.equal((await call(api.pay, { token: 'tokB', body: { order_id: orderId } })).status, 404);
  const paid = await call(api.pay, { token: 'tokA', body: { order_id: orderId } });
  assert.equal(paid.status, 200);
  assert.equal(paid.body.order.status, 'placeno');
  assert.equal(paid.body.emailSent, true);
  assert.match(state.mails.at(-1).subject, /^\[DEMO\] BalkanCZ – comanda 66666666/);
  assert.equal((await call(api.pay, { token: 'tokA', body: { order_id: orderId } })).body.duplicate, true);

  const listA = await call(api.orders, { method: 'GET', token: 'tokA' });
  const listB = await call(api.orders, { method: 'GET', token: 'tokB' });
  assert.equal(listA.body.orders.length, 1);
  assert.equal(listB.body.orders.length, 0);

  assert.equal((await call(api.orders, { token: 'tokA', body: { order_id: '77777777-7777-4777-8777-777777777777', service: 'payslip', consent: true } })).body.code, 'missing_file');
  assert.equal((await call(api.orders, { token: 'tokA', body: { order_id: '77777777-7777-4777-8777-777777777777', service: 'nope', consent: true } })).body.code, 'bad_service');

  api = loadApi({ VERCEL_ENV: 'production' });
  assert.equal((await call(api.pay, { token: 'tokA', body: { order_id: orderId } })).body.code, 'payments_unavailable');
  assert.equal((await call(api.orders, { token: 'tokA', body: { order_id: '88888888-8888-4888-8888-888888888888', service: 'contract', consent: true, document: { filename: 'x.pdf', data_url: PDF } } })).body.code, 'payments_unavailable');
  const config = await call(api.config, { method: 'GET' });
  assert.equal(config.body.payments, 'off');
});

test('orders before the migration report unavailable', async () => {
  reset(false);
  const api = loadApi();
  assert.equal((await call(api.orders, { token: 'tokA', body: { order_id: '99999999-9999-4999-8999-999999999999', service: 'contract', consent: true, document: { filename: 'x.pdf', data_url: PDF } } })).body.code, 'orders_unavailable');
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
  const created = await call(orders, { token: 'tokA', body: { order_id: '44444444-4444-4444-8444-444444444444', service: 'payslip', language: 'ro', consent: true, document: { filename: 'vyplatnice.pdf', data_url: PDF } } });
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
  assert.deepEqual(LANGUAGES, ['sr', 'bs', 'hr', 'mk', 'ro', 'uk', 'en']);
  assert.equal(normalizeLanguage('UK'), 'uk');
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
  assert.deepEqual(exported.body.account, { id: a, email: USERS.tokA.email });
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
  assert.equal((await request('tokA')).status, 429);
  const other = await request('tokB');
  assert.equal(other.status, 200);
  assert.deepEqual(other.body.cases.map(row => row.id), ['b1']);
  assert.deepEqual(other.body.requests.map(row => row.id), ['b3']);
});
