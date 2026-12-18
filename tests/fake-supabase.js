// In-memory fake of Supabase (Auth user lookup, REST cases/orders, Storage), Resend and Telegram.
// Mirrors the RLS rules of the proposed migration (`migrated: true`) and of the current database (`false`).
const USERS = { tokA: { id: 'aaaaaaaa-0000-4000-8000-000000000001', email: 'ana@example.test', email_confirmed_at: '2026-12-01T00:00:00Z', created_at: '2026-11-01T10:00:00Z', last_sign_in_at: '2026-12-02T10:00:00Z' }, tokB: { id: 'bbbbbbbb-0000-4000-8000-000000000002', email: 'bob@example.test', email_confirmed_at: '2026-12-01T00:00:00Z' }, tokAdmin: { id: 'cccccccc-0000-4000-8000-000000000003', email: 'Vlasnik@Example.test', email_confirmed_at: '2026-12-01T00:00:00Z' }, tokUnconfirmed: { id: 'dddddddd-0000-4000-8000-000000000004', email: 'nepotvrden@example.test' } };
const SERVICE = 'service-key';

function freshState(migrated) {
  return { migrated, gdprMigrated: migrated, deletedUsers: new Set(), dataRequests: [], userRoles: [], audit: [], history: [], payments: [], paymentEvents: [], refunds: [], failAudit: false, extraTables: false, extra: { gdpr_requests: [], consents: [], notification_log: [] }, cases: [], orders: [], files: new Set(), mails: [], telegram: [], failTelegram: false, failMail: false };
}
const holder = { state: freshState(false) };

function respond(status, body) {
  return new Response(body === undefined ? '' : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}
function who(headers) {
  const token = (headers.Authorization || '').replace('Bearer ', '');
  if (token === SERVICE) return { role: 'service' };
  if (token === 'anon-key') return { role: 'anon' };
  let jwtUser;
  const jwt = /^[^.]+\.([^.]+)\.[^.]+$/.exec(token);
  if (jwt) { try { const claims = JSON.parse(Buffer.from(jwt[1], 'base64url').toString('utf8')); if (claims.as && USERS[claims.as]) jwtUser = USERS[claims.as]; } catch {} }
  const user = jwtUser || USERS[token] || (token === 'eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-admin' ? USERS.tokAdmin : token === 'eyJhbGciOiJIUzI1NiJ9.eyJhYWwiOiJhYWwyIn0.test-user' ? USERS.tokA : undefined);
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
const SKIP_PARAMS = new Set(['select', 'order', 'limit', 'offset']);
function matches(row, q) {
  for (const [key, raw] of Object.entries(q)) {
    if (SKIP_PARAMS.has(key)) continue;
    const value = row[key];
    if (raw.startsWith('eq.')) { if (String(value) !== raw.slice(3)) return false; }
    else if (raw === 'is.null') { if (value != null) return false; }
    else if (raw === 'not.is.null') { if (value == null) return false; }
    else if (raw.startsWith('lt.')) { if (!(value != null && String(value) < raw.slice(3))) return false; }
    else if (raw.startsWith('gt.')) { if (!(Number(value) > Number(raw.slice(3)))) return false; }
    else if (raw.startsWith('in.(')) { if (!raw.slice(4, -1).split(',').includes(String(value))) return false; }
  }
  return true;
}
function removeRows(rows, q) {
  const gone = rows.filter(row => matches(row, q));
  for (const row of gone) rows.splice(rows.indexOf(row), 1);
  return gone;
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
      if(holder.state.failOnce?.delete('auth_delete')) return respond(500,{});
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
    if(holder.state.failOnce?.delete('storage_delete')) return respond(500,{});
    const {prefixes}=JSON.parse(init.body);
    if(!holder.state.noStorageDelete) for(const path of prefixes) holder.state.files.delete(path);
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
  if(table==='consents'&&!holder.state.noConsentsTable){
    if(actor.role!=='service')return respond(401,{});
    const rows=holder.state.extra.consents;
    if(method==='GET'){let found=rows.filter(row=>matches(row,q));if(q.order==='created_at.desc')found=found.slice().reverse().sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));return respond(200,page(found,q));}
    if(method==='POST'){const row={id:rows.length+1,created_at:new Date().toISOString(),...JSON.parse(init.body)};rows.push(row);return respond(201,[row]);}
    if(method==='DELETE')return respond(200,removeRows(rows,q));
  }
  if(['gdpr_requests','consents','notification_log'].includes(table)){
    if(!holder.state.extraTables)return respond(404,{code:'PGRST205'});
    if(actor.role!=='service')return respond(401,{});
    const rows=holder.state.extra[table];
    if(method==='GET')return respond(200,page(rows.filter(row=>matches(row,q)),q));
    if(method==='DELETE')return respond(200,removeRows(rows,q));
  }
  if(['payments','payment_events','refunds'].includes(table)){
    if(actor.role!=='service')return respond(403,{});
    const rows=holder.state[table==='payment_events'?'paymentEvents':table];
    if(method==='GET')return respond(200,page(rows.filter(row=>matches(row,q)),q));
    if(method==='DELETE'){if(holder.state.failEventDelete)return respond(500,{});return respond(200,removeRows(rows,q));}
    if(method==='POST'){
      const row={id:require('node:crypto').randomUUID(),created_at:new Date().toISOString(),refunded_minor:0,...JSON.parse(init.body)};
      if(table==='payment_events'&&rows.some(r=>r.provider===row.provider&&r.event_id===row.event_id))return respond(409,{code:'23505'});
      if(table==='refunds'&&rows.some(r=>r.payment_id===row.payment_id&&r.provider_ref===row.provider_ref))return respond(409,{code:'23505'});
      if(table==='payments'&&rows.some(r=>r.order_id===row.order_id&&r.status==='pending'))return respond(409,{code:'23505'});
      rows.push(row);return respond(201,[row]);
    }
    if(method==='PATCH'){
      const body=JSON.parse(init.body);const found=rows.filter(row=>matches(row,q));
      for(const row of found){
        if(table==='payments'){
          for(const key of ['amount_minor','currency','order_id','provider'])if(key in body&&body[key]!==row[key])return respond(400,{message:'locked'});
          if(body.status==='paid'&&holder.state.payments.some(o=>o!==row&&o.order_id===row.order_id&&['paid','partially_refunded','disputed'].includes(o.status)))return respond(409,{code:'23505'});
        }
        Object.assign(row,body);
      }
      return respond(200,found);
    }
  }
  if(table==='case_status_history'){
    if(actor.role!=='service')return respond(403,{});
    if(method==='POST'){holder.state.history.push(JSON.parse(init.body));return respond(201);}
    if(method==='GET')return respond(200,page(holder.state.history.filter(row=>matches(row,q)),q));
    return respond(405,{});
  }
  if(table==='user_roles'||table==='audit_log'){
    if(actor.role!=='service')return respond(actor.role==='user'?403:401,{});
    if(table==='audit_log'){
      if(method==='GET'){
        const all=holder.state.audit.map((row,index)=>({id:index+1,created_at:new Date(1797000000000+index*1000).toISOString(),prev_hash:null,row_hash:null,...row}));
        const found=all.filter(row=>matches(row,q));
        if(q.order==='id.desc')found.reverse();
        const cols=q.select?q.select.split(','):null;
        return respond(200,page(found,q).map(row=>cols?Object.fromEntries(cols.map(c=>[c,row[c]])):row));
      }
      if(method!=='POST')return respond(405,{});
      if(holder.state.failAudit)return respond(500,{});
      holder.state.audit.push(JSON.parse(init.body));return respond(201);
    }
    const rows=holder.state.userRoles;
    if(method==='GET')return respond(200,page(rows.filter(row=>matches(row,q)),q));
    if(method==='POST'){
      const row={id:require('node:crypto').randomUUID(),granted_at:new Date().toISOString(),revoked_at:null,...JSON.parse(init.body)};
      if(rows.some(r=>r.user_id===row.user_id&&r.role===row.role&&!r.revoked_at))return respond(409,{code:'23505'});
      rows.push(row);return respond(201);
    }
    if(method==='PATCH'){const found=rows.filter(row=>matches(row,q));found.forEach(row=>Object.assign(row,JSON.parse(init.body)));return respond(200,found);}
  }
  if(table==='data_requests'){
    if(!holder.state.gdprMigrated)return respond(404,{code:'PGRST205'});
    const rows=holder.state.dataRequests;
    const match=row=>matches(row,q);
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
      if (actor.role === 'service') return respond(200, page(holder.state.cases.filter(row => matches(row, q)), q));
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
    if (method === 'DELETE') {
      if (actor.role !== 'service') return respond(401, { code: '42501' });
      if (holder.state.failOnce?.delete('cases_delete')) return respond(500, {});
      return respond(200, removeRows(holder.state.cases, q));
    }
    if (method === 'PATCH') {
      if (actor.role !== 'service') return respond(401, { code: '42501' });
      const rows = holder.state.cases.filter(row => matches(row, q));
      rows.forEach(row => Object.assign(row, JSON.parse(init.body)));
      return respond(200, rows);
    }
  }
  if (table === 'orders') {
    if (!holder.state.migrated) return respond(404, { code: 'PGRST205', message: "Could not find the table 'public.orders'" });
    const visible = actor.role === 'service' ? holder.state.orders : actor.role === 'user' ? holder.state.orders.filter(row => row.user_id === actor.user.id) : [];
    const match = row => matches(row, q);
    if (method === 'GET') return respond(200, page(visible.filter(match), q));
    if (actor.role !== 'service') return respond(401, { code: '42501' });
    if (method === 'POST') {
      const row = { created_at: new Date().toISOString(), status: 'ceka_placanje', paid_at: null, explanation: null, delivered_at: null, ...JSON.parse(init.body) };
      if (holder.state.orders.some(existing => existing.id === row.id)) return respond(409, { code: '23505' });
      holder.state.orders.push(row);
      return respond(201, [row]);
    }
    if (method === 'DELETE') { if (holder.state.failOnce?.delete('orders_write')) return respond(500, {}); return respond(200, removeRows(holder.state.orders, q)); }
    if (method === 'PATCH') {
      if (holder.state.failOnce?.delete('orders_write')) return respond(500, {});
      const rows = holder.state.orders.filter(match);
      rows.forEach(row => Object.assign(row, JSON.parse(init.body)));
      return respond(200, rows);
    }
  }
  return respond(500, { message: `unexpected ${method} ${url}` });
};


module.exports = { USERS, SERVICE, freshState, holder, install() { global.fetch = fakeFetch; } };
