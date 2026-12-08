// In-memory fake of Supabase (Auth user lookup, REST cases/orders, Storage), Resend and Telegram.
// Mirrors the RLS rules of the proposed migration (`migrated: true`) and of the current database (`false`).
const USERS = { tokA: { id: 'aaaaaaaa-0000-4000-8000-000000000001', email: 'ana@example.test', email_confirmed_at: '2026-12-01T00:00:00Z' }, tokB: { id: 'bbbbbbbb-0000-4000-8000-000000000002', email: 'bob@example.test', email_confirmed_at: '2026-12-01T00:00:00Z' }, tokAdmin: { id: 'cccccccc-0000-4000-8000-000000000003', email: 'Vlasnik@Example.test', email_confirmed_at: '2026-12-01T00:00:00Z' }, tokUnconfirmed: { id: 'dddddddd-0000-4000-8000-000000000004', email: 'nepotvrden@example.test' } };
const SERVICE = 'service-key';

function freshState(migrated) {
  return { migrated, cases: [], orders: [], files: new Set(), mails: [], telegram: [], failTelegram: false, failMail: false, tables: {}, rate: {}, rateLimit: 1000 };
}
const holder = { state: freshState(false) };

function respond(status, body) {
  return new Response(body === undefined ? '' : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}
function who(headers) {
  const token = (headers.Authorization || '').replace('Bearer ', '');
  if (token === SERVICE) return { role: 'service' };
  if (token === 'anon-key') return { role: 'anon' };
  const user = USERS[token];
  return user ? { role: 'user', user } : { role: 'none' };
}
function params(url) {
  const out = {};
  for (const [key, value] of url.searchParams) out[key] = value;
  return out;
}
function eq(value) { return value?.startsWith('eq.') ? value.slice(3) : undefined; }


// Generic tables added by the 2026-12-08 migration. Service role: full access; users: rows they own (read only).
const GENERIC = ['profiles', 'consents', 'case_messages', 'cms_items', 'content_overrides', 'site_settings', 'gdpr_requests', 'audit_log', 'notification_log'];
function project(rows, select) {
  if (!select || select === '*' || select.includes('*')) return rows;
  const columns = select.split(',');
  return rows.map(row => Object.fromEntries(columns.filter(column => column in row).map(column => [column, row[column]])));
}
function rowMatches(row, q) {
  for (const [key, raw] of Object.entries(q)) {
    if (['select', 'order', 'limit', 'on_conflict'].includes(key)) continue;
    const value = String(raw);
    if (value.startsWith('eq.') && String(row[key]) !== value.slice(3)) return false;
    if (value.startsWith('in.(')) { const list = value.slice(4, -1).split(','); if (!list.includes(String(row[key]))) return false; }
    if (value === 'is.null' && row[key] != null) return false;
    if (value === 'not.is.null' && row[key] == null) return false;
    if (value.startsWith('lt.') && !(String(row[key]) < value.slice(3))) return false;
  }
  return true;
}
function genericTable(table, method, q, actor, body, prefer) {
  const rows = holder.state.tables[table] = holder.state.tables[table] || [];
  if (actor.role !== 'service') {
    if (method !== 'GET') return respond(401, { code: '42501' });
    if (['cms_items'].includes(table)) return respond(200, rows.filter(row => row.status === 'published' && rowMatches(row, q)));
    if (['content_overrides', 'site_settings'].includes(table)) return respond(200, rows.filter(row => rowMatches(row, q)));
    if (actor.role !== 'user') return respond(200, []);
    const own = table === 'profiles' ? row => row.id === actor.user.id : table === 'case_messages' ? row => holder.state.cases.some(c => c.id === row.case_id && c.user_id === actor.user.id) : row => row.user_id === actor.user.id;
    return respond(200, rows.filter(row => own(row) && rowMatches(row, q)));
  }
  if (method === 'GET') return respond(200, project(rows.filter(row => rowMatches(row, q)), q.select));
  if (method === 'POST') {
    const list = (Array.isArray(body) ? body : [body]).map(row => ({ id: row.id || (table === 'profiles' ? undefined : require('crypto').randomUUID()), created_at: new Date().toISOString(), ...row }));
    const key = table === 'profiles' ? ['id'] : table === 'content_overrides' ? ['lang', 'key'] : table === 'site_settings' ? ['key'] : null;
    const out = [];
    for (const row of list) {
      const existing = key && rows.find(other => key.every(k => other[k] === row[k]));
      if (existing) {
        if (/merge-duplicates/.test(prefer || '')) { Object.assign(existing, row); out.push(existing); continue; }
        if (/ignore-duplicates/.test(prefer || '')) continue;
        return respond(409, { code: '23505' });
      }
      if (table === 'profiles') { row.role = row.role || 'user'; row.language = row.language || 'hr'; }
      if (table === 'gdpr_requests') row.status = row.status || 'novo';
      rows.push(row); out.push(row);
    }
    return respond(201, out);
  }
  if (method === 'PATCH') { const hit = rows.filter(row => rowMatches(row, q)); hit.forEach(row => Object.assign(row, body)); return respond(200, hit); }
  if (method === 'DELETE') { const hit = rows.filter(row => rowMatches(row, q)); holder.state.tables[table] = rows.filter(row => !hit.includes(row)); return respond(200, hit); }
  return respond(500, {});
}

const fakeFetch = async (input, init = {}) => {
  const url = new URL(input);
  const headers = init.headers || {};
  const method = init.method || 'GET';
  const actor = who(headers);

  if (url.hostname === 'api.telegram.org') { if (holder.state.failTelegram) throw new Error('down'); holder.state.telegram.push(JSON.parse(init.body).text); return respond(200, { ok: true }); }
  if (url.hostname === 'api.resend.com') { if (holder.state.failMail) return respond(500, {}); holder.state.mails.push(JSON.parse(init.body)); return respond(200, { id: 'm1' }); }

  if (url.pathname === '/auth/v1/user') return actor.role === 'user' ? respond(200, actor.user) : respond(401, {});
  if (url.pathname === '/auth/v1/admin/users') return actor.role === 'service' ? respond(200, { users: Object.values(USERS) }) : respond(401, {});

  if (url.pathname.startsWith('/storage/v1/object/sign/documents/')) {
    if (actor.role !== 'service') return respond(400, { message: 'not allowed' });
    const path = decodeURIComponent(url.pathname.replace('/storage/v1/object/sign/documents/', ''));
    if (!holder.state.files.has(path)) return respond(400, { message: 'Object not found' });
    return respond(200, { signedURL: `/object/sign/documents/${path}?token=signed` });
  }

  if (url.pathname.startsWith('/storage/v1/object/documents/')) {
    const path = decodeURIComponent(url.pathname.replace('/storage/v1/object/documents/', ''));
    const allowed = holder.state.migrated
      ? actor.role === 'service' || (actor.role === 'user' && path.startsWith(`users/${actor.user.id}/`))
      : actor.role === 'anon' && path.startsWith('cases/');
    if (!allowed) return respond(403, { message: 'new row violates row-level security policy' });
    if (holder.state.files.has(path)) return respond(409, { message: 'The resource already exists' });
    holder.state.files.add(path);
    return respond(200, { Key: path });
  }

  if (url.pathname === '/storage/v1/object/documents' && method === 'DELETE') {
    if (actor.role !== 'service') return respond(403, {});
    for (const path of JSON.parse(init.body).prefixes) holder.state.files.delete(path);
    return respond(200, []);
  }
  if (url.pathname.startsWith('/auth/v1/admin/users/') && method === 'DELETE') {
    if (actor.role !== 'service') return respond(401, {});
    const id = url.pathname.split('/').pop();
    for (const [token, user] of Object.entries(USERS)) if (user.id === id) holder.state.deletedUsers = [...(holder.state.deletedUsers || []), token];
    return respond(200, {});
  }
  const table = url.pathname.replace('/rest/v1/', '');
  const q = params(url);
  if (table === 'rpc/hit_rate_limit') {
    if (actor.role !== 'service') return respond(401, {});
    const { p_key } = JSON.parse(init.body);
    holder.state.rate[p_key] = (holder.state.rate[p_key] || 0) + 1;
    return respond(200, holder.state.rate[p_key] <= holder.state.rateLimit);
  }
  if (GENERIC.includes(table)) return genericTable(table, method, q, actor, init.body ? JSON.parse(init.body) : undefined, headers.Prefer);
  if (table === 'cases') {
    if (method === 'GET') {
      if (!holder.state.migrated && (q.select || '').includes('user_id')) return respond(400, { code: '42703', message: 'column cases.user_id does not exist' });
      if (actor.role === 'service') return respond(200, project(holder.state.cases.filter(row => rowMatches(row, q)), q.select));
      if (actor.role !== 'user') return respond(200, []);
      return respond(200, holder.state.cases.filter(row => row.user_id === actor.user.id && (!eq(q.id) || row.id === eq(q.id))).map(row => ({ id: row.id })));
    }
    if (method === 'POST') {
      const row = JSON.parse(init.body);
      const ok = holder.state.migrated ? actor.role === 'user' && row.user_id === actor.user.id : actor.role === 'anon' && !('user_id' in row);
      if (!ok) return respond(401, { code: '42501', message: 'new row violates row-level security policy' });
      if (holder.state.cases.some(existing => existing.id === row.id)) return respond(409, { code: '23505' });
      holder.state.cases.push(row);
      return respond(201);
    }
    if (method === 'DELETE') {
      if (actor.role !== 'service') return respond(401, { code: '42501' });
      const hit = holder.state.cases.filter(row => rowMatches(row, q));
      holder.state.cases = holder.state.cases.filter(row => !hit.includes(row));
      holder.state.tables.case_messages = (holder.state.tables.case_messages || []).filter(row => !hit.some(c => c.id === row.case_id));
      return respond(200, hit);
    }
    if (method === 'PATCH') {
      if (actor.role !== 'service') return respond(401, { code: '42501' });
      const rows = holder.state.cases.filter(row => rowMatches(row, q));
      rows.forEach(row => Object.assign(row, JSON.parse(init.body)));
      return respond(200, rows);
    }
  }
  if (table === 'orders') {
    if (!holder.state.migrated) return respond(404, { code: 'PGRST205', message: "Could not find the table 'public.orders'" });
    const visible = actor.role === 'service' ? holder.state.orders : actor.role === 'user' ? holder.state.orders.filter(row => row.user_id === actor.user.id) : [];
    const match = row => rowMatches(row, q);
    if (method === 'GET') return respond(200, visible.filter(match));
    if (actor.role !== 'service') return respond(401, { code: '42501' });
    if (method === 'POST') {
      const row = { created_at: new Date().toISOString(), status: 'ceka_placanje', paid_at: null, explanation: null, delivered_at: null, ...JSON.parse(init.body) };
      if (holder.state.orders.some(existing => existing.id === row.id)) return respond(409, { code: '23505' });
      holder.state.orders.push(row);
      return respond(201, [row]);
    }
    if (method === 'DELETE') { const hit = holder.state.orders.filter(match); holder.state.orders = holder.state.orders.filter(row => !hit.includes(row)); return respond(200, hit); }
    if (method === 'PATCH') {
      const rows = holder.state.orders.filter(match);
      rows.forEach(row => Object.assign(row, JSON.parse(init.body)));
      return respond(200, rows);
    }
  }
  return respond(500, { message: `unexpected ${method} ${url}` });
};


module.exports = { USERS, SERVICE, freshState, holder, install() { global.fetch = fakeFetch; } };
