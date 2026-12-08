// In-memory fake of Supabase (Auth user lookup, REST cases/orders, Storage), Resend and Telegram.
// Mirrors the RLS rules of the proposed migration (`migrated: true`) and of the current database (`false`).
const USERS = { tokA: { id: 'aaaaaaaa-0000-4000-8000-000000000001', email: 'ana@example.test', email_confirmed_at: '2026-12-01T00:00:00Z' }, tokB: { id: 'bbbbbbbb-0000-4000-8000-000000000002', email: 'bob@example.test', email_confirmed_at: '2026-12-01T00:00:00Z' }, tokAdmin: { id: 'cccccccc-0000-4000-8000-000000000003', email: 'Vlasnik@Example.test', email_confirmed_at: '2026-12-01T00:00:00Z' }, tokUnconfirmed: { id: 'dddddddd-0000-4000-8000-000000000004', email: 'nepotvrden@example.test' } };
const SERVICE = 'service-key';

function freshState(migrated) {
  return { migrated, gdprMigrated: migrated, deletedUsers: new Set(), dataRequests: [], cases: [], orders: [], files: new Set(), mails: [], telegram: [], failTelegram: false, failMail: false };
}
const holder = { state: freshState(false) };

function respond(status, body) {
  return new Response(body === undefined ? '' : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}
function who(headers) {
  const token = (headers.Authorization || '').replace('Bearer ', '');
  if (token === SERVICE) return { role: 'service' };
  if (token === 'anon-key') return { role: 'anon' };
  const user = USERS[token] || (token === 'eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-admin' ? USERS.tokAdmin : token === 'eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-user' ? USERS.tokA : undefined);
  return user && !holder.state.deletedUsers.has(user.id) ? { role: 'user', user } : { role: 'none' };
}
function params(url) {
  const out = {};
  for (const [key, value] of url.searchParams) out[key] = value;
  return out;
}
function page(rows, query) {
  const offset = Number(query.offset || 0);
  return rows.slice(offset, offset + Number(query.limit || rows.length));
}
function eq(value) { return value?.startsWith('eq.') ? value.slice(3) : undefined; }

const fakeFetch = async (input, init = {}) => {
  const url = new URL(input);
  const headers = init.headers || {};
  const method = init.method || 'GET';
  const actor = who(headers);

  if (url.hostname === 'api.telegram.org') { if (holder.state.failTelegram) throw new Error('down'); holder.state.telegram.push(JSON.parse(init.body).text); return respond(200, { ok: true }); }
  if (url.hostname === 'api.resend.com') { if (holder.state.failMail) return respond(500, {}); holder.state.mails.push(JSON.parse(init.body)); return respond(200, { id: 'm1' }); }

  if (url.pathname === '/auth/v1/user') return actor.role === 'user' ? respond(200, actor.user) : respond(401, {});
  if (url.pathname.startsWith('/auth/v1/admin/users/')) {
    if (actor.role !== 'service') return respond(401, {});
    const user = Object.values(USERS).find(user => user.id === url.pathname.split('/').pop());
    if(!user || holder.state.deletedUsers.has(user.id)) return respond(404,{});
    if(method==='DELETE'){
      holder.state.deletedUsers.add(user.id);
      for(const rows of [holder.state.cases,holder.state.orders,holder.state.dataRequests]) for(const row of rows) if(row.user_id===user.id)row.user_id=null;
      return respond(200,{});
    }
    return respond(200,user);
  }
  if (url.pathname === '/auth/v1/admin/users') return actor.role === 'service' ? respond(200, { users: Object.values(USERS) }) : respond(401, {});

  if(url.pathname==='/storage/v1/object/list/documents'){
    if(actor.role!=='service')return respond(403,{});
    const {prefix='',limit=100,offset=0}=JSON.parse(init.body);
    const base=prefix?prefix.replace(/\/$/,'')+'/':'';
    const items=new Map();
    for(const file of holder.state.files) if(file.startsWith(base)){
      const parts=file.slice(base.length).split('/');
      items.set(parts[0],{name:parts[0],id:parts.length===1?'file':null,metadata:parts.length===1?{size:0}:null});
    }
    return respond(200,[...items.values()].sort((a,b)=>a.name.localeCompare(b.name)).slice(offset,offset+limit));
  }
  if (url.pathname.startsWith('/storage/v1/object/sign/documents/')) {
    if (actor.role !== 'service') return respond(400, { message: 'not allowed' });
    const path = decodeURIComponent(url.pathname.replace('/storage/v1/object/sign/documents/', ''));
    holder.state.signatures ??= [];
    holder.state.signatures.push({ path, ...JSON.parse(init.body) });
    if (!holder.state.files.has(path)) return respond(400, { message: 'Object not found' });
    return respond(200, { signedURL: `/object/sign/documents/${path}?token=signed` });
  }

  if (url.pathname === '/storage/v1/object/documents' && method === 'DELETE') {
    if(actor.role !== 'service') return respond(403,{});
    const {prefixes}=JSON.parse(init.body);
    for(const path of prefixes) holder.state.files.delete(path);
    return respond(200,[]);
  }
  if (url.pathname.startsWith('/storage/v1/object/documents/')) {
    const path = decodeURIComponent(url.pathname.replace('/storage/v1/object/documents/', ''));
    const allowed = holder.state.migrated
      ? actor.role === 'service' && path.startsWith('users/')
      : actor.role === 'anon' && path.startsWith('cases/');
    if (!allowed) return respond(403, { message: 'new row violates row-level security policy' });
    if (holder.state.files.has(path)) return respond(409, { message: 'The resource already exists' });
    holder.state.files.add(path);
    return respond(200, { Key: path });
  }

  const table = url.pathname.replace('/rest/v1/', '');
  const q = params(url);
  if(table==='data_requests'){
    if(!holder.state.gdprMigrated)return respond(404,{code:'PGRST205'});
    const rows=holder.state.dataRequests;
    const match=row=>(!eq(q.id)||row.id===eq(q.id))&&(!eq(q.user_id)||row.user_id===eq(q.user_id))&&(!eq(q.kind)||row.kind===eq(q.kind))&&(!eq(q.status)||row.status===eq(q.status))&&(!q.status?.startsWith('in.')||q.status.slice(4,-1).split(',').includes(row.status));
    if(method==='GET'){
      if(actor.role==='service')return respond(200,page(rows.filter(match), q));
      if(actor.role!=='user')return respond(401,{});
      const allowed=['id','kind','status','created_at','due_at','completed_at'];
      const cols=(q.select||'*').split(',');
      if(cols.some(c=>!allowed.includes(c)))return respond(403,{});
      return respond(200,rows.filter(row=>row.user_id===actor.user.id&&match(row)).map(row=>Object.fromEntries(cols.map(c=>[c,row[c]]))));
    }
    if(actor.role!=='service')return respond(401,{});
    if(method==='POST'){
      const row={id:require('node:crypto').randomUUID(),status:'pending',created_at:new Date().toISOString(),summary:{},...JSON.parse(init.body)};
      if(row.kind==='delete'&&['pending','processing'].includes(row.status)&&rows.some(r=>r.user_id===row.user_id&&r.kind==='delete'&&['pending','processing'].includes(r.status)))return respond(409,{code:'23505'});
      rows.push(row);return respond(201,[row]);
    }
    if(method==='PATCH'){const found=rows.filter(match);found.forEach(row=>Object.assign(row,JSON.parse(init.body)));return respond(200,found);}
  }
  if (table === 'cases') {
    if (method === 'GET') {
      if (!holder.state.migrated && (q.select || '').includes('user_id')) return respond(400, { code: '42703', message: 'column cases.user_id does not exist' });
      if (actor.role === 'service') return respond(200, page(holder.state.cases.filter(row => (!eq(q.id) || row.id === eq(q.id)) && (!eq(q.user_id) || row.user_id===eq(q.user_id))), q));
      if (actor.role !== 'user') return respond(200, []);
      return respond(200, holder.state.cases.filter(row => row.user_id === actor.user.id && (!eq(q.id) || row.id === eq(q.id))).map(row => Object.fromEntries((q.select || 'id').split(',').filter(key => key !== 'notes').map(key => [key, row[key]]))));
    }
    if (method === 'POST') {
      const row = { status: 'novo', ...JSON.parse(init.body) };
      const ok = holder.state.migrated ? actor.role === 'service' && Boolean(row.user_id) : actor.role === 'anon' && !('user_id' in row);
      if (!ok || row.reply != null || row.replied_at != null) return respond(401, { code: '42501', message: 'new row violates row-level security policy' });
      if (holder.state.cases.some(existing => existing.id === row.id)) return respond(409, { code: '23505' });
      holder.state.cases.push(row);
      return respond(201);
    }
    if (method === 'PATCH') {
      if (actor.role !== 'service') return respond(401, { code: '42501' });
      const rows = holder.state.cases.filter(row => (!eq(q.id) || row.id === eq(q.id)) && (q.replied_at !== 'is.null' || row.replied_at == null));
      rows.forEach(row => Object.assign(row, JSON.parse(init.body)));
      return respond(200, rows);
    }
  }
  if (table === 'orders') {
    if (!holder.state.migrated) return respond(404, { code: 'PGRST205', message: "Could not find the table 'public.orders'" });
    const visible = actor.role === 'service' ? holder.state.orders : actor.role === 'user' ? holder.state.orders.filter(row => row.user_id === actor.user.id) : [];
    const match = row => (!eq(q.id) || row.id === eq(q.id)) && (!eq(q.user_id) || row.user_id === eq(q.user_id)) && (!eq(q.status) || row.status === eq(q.status));
    if (method === 'GET') return respond(200, page(visible.filter(match), q));
    if (actor.role !== 'service') return respond(401, { code: '42501' });
    if (method === 'POST') {
      const row = { created_at: new Date().toISOString(), status: 'ceka_placanje', paid_at: null, explanation: null, delivered_at: null, ...JSON.parse(init.body) };
      if (holder.state.orders.some(existing => existing.id === row.id)) return respond(409, { code: '23505' });
      holder.state.orders.push(row);
      return respond(201, [row]);
    }
    if (method === 'PATCH') {
      const rows = holder.state.orders.filter(match);
      rows.forEach(row => Object.assign(row, JSON.parse(init.body)));
      return respond(200, rows);
    }
  }
  return respond(500, { message: `unexpected ${method} ${url}` });
};


module.exports = { USERS, SERVICE, freshState, holder, install() { global.fetch = fakeFetch; } };
