// BalkanCZ Admin API (stranica /admin). Svaka radnja provjerava ovlasti ovdje na poslužitelju:
//  1) prijavljen korisnik s potvrđenim e-mailom,
//  2) e-mail u ADMIN_EMAILS ILI profiles.role = 'admin',
//  3) dvofaktorska prijava (aal2), osim ako je ADMIN_REQUIRE_MFA=0 (samo za lokalne testove).
// Upisi u bazu idu service ključem koji nikad ne napušta poslužitelj. Svaka izmjena se bilježi u audit_log.
const { getUser, sendJson, readBody } = require('./_auth');
const { env, rest, UUID_RE, clip, reference, audit, storageRemove, signedUrl, resetSettingsCache } = require('./_db');
const { sendMail } = require('./_notify');
const { LANGUAGES } = require('./_lang');

const CASE_STATUSES = ['novo', 'u_obradi', 'zatvoreno'];
// "placeno" is never set by hand: payment must come from the payment confirmation.
const ORDER_STATUSES = ['u_obradi', 'otkazano'];
const CMS_KINDS = ['update', 'job', 'document', 'tax', 'listing', 'form'];
const CMS_STATUSES = ['draft', 'published', 'archived'];
const LEGAL = ['in_force', 'adopted', 'proposal', 'info'];
const SETTINGS_KEYS = ['contact', 'features', 'services', 'prices', 'home', 'retention_note', 'retention', 'hidden_cards'];
const SIGNED_URL_SECONDS = 600;

const fail = (res, status, code, extra = {}) => sendJson(res, status, { ok: false, code, ...extra });

function adminEmails() {
  return String(process.env.ADMIN_EMAILS || '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
}
const mfaRequired = () => process.env.ADMIN_REQUIRE_MFA !== '0';

async function checkAdmin(req) {
  const user = await getUser(req);
  if (!user) return { status: 401, code: 'auth_required' };
  if (!env().service) return { status: 503, code: 'not_configured', user };
  let byRole = false;
  if (user.confirmed) {
    const profile = await rest(`profiles?select=role&id=eq.${user.id}`, { as: 'service' });
    byRole = profile.ok && profile.data?.[0]?.role === 'admin';
  }
  const allowed = user.confirmed && (byRole || adminEmails().includes(String(user.email).toLowerCase()));
  if (!allowed) return { status: 403, code: 'forbidden', user };
  if (mfaRequired() && user.aal !== 'aal2') return { status: 403, code: 'mfa_required', user };
  return { user };
}

async function authUsers() {
  const { url, service } = env();
  try {
    const response = await fetch(`${url}/auth/v1/admin/users?per_page=1000`, { headers: { apikey: service, Authorization: `Bearer ${service}` } });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data?.users) ? data.users : [];
  } catch {
    return [];
  }
}

async function overview() {
  const [cases, orders, users, messages] = await Promise.all([
    rest('cases?select=id,created_at,status,language,name,email,phone,problem,problem_id,description,document_path,document_name,notes,user_id&order=created_at.desc&limit=300', { as: 'service' }),
    rest('orders?select=*&order=created_at.desc&limit=300', { as: 'service' }),
    authUsers(),
    rest('case_messages?select=id,case_id,author,body,requests_documents,document_name,document_path,created_at&order=created_at.asc&limit=2000', { as: 'service' })
  ]);
  if (!cases.ok) return null;
  const emails = Object.fromEntries(users.map(user => [user.id, user.email || '']));
  const allMessages = messages.ok ? messages.data || [] : [];
  return {
    cases: (cases.data || []).map(row => ({
      id: row.id, reference: reference(row.id), created_at: row.created_at, status: row.status, language: row.language,
      name: row.name, email: row.email, phone: row.phone, problem: row.problem, problem_id: row.problem_id,
      description: row.description, document_name: row.document_name, has_document: Boolean(row.document_path),
      notes: row.notes, owner: row.user_id ? (emails[row.user_id] || 'račun') : null, user_id: row.user_id,
      messages: allMessages.filter(message => message.case_id === row.id).map(message => ({
        id: message.id, author: message.author, body: message.body, requests_documents: message.requests_documents,
        document_name: message.document_name, has_document: Boolean(message.document_path), created_at: message.created_at
      }))
    })),
    orders: (orders.ok ? orders.data || [] : []).map(row => ({
      id: row.id, reference: reference(row.id), created_at: row.created_at, status: row.status, service: row.service,
      language: row.language, price_czk: row.price_czk, price_is_demo: row.price_is_demo, payment_mode: row.payment_mode,
      paid_at: row.paid_at, note: row.note, document_name: row.document_name, has_document: Boolean(row.document_path),
      explanation: row.explanation, delivered_at: row.delivered_at, admin_notes: row.admin_notes,
      customer_email: emails[row.user_id] || ''
    })),
    ordersAvailable: orders.ok
  };
}

function cleanContent(content) {
  // content: { [lang]: { tag, badge, title, desc, body, read, purpose, who, submitTo, cz, group, audience, url } }
  const out = {};
  const textKeys = { tag: 40, badge: 40, title: 300, desc: 1000, body: 20000, read: 60, purpose: 1000, who: 500, submitTo: 300 };
  for (const lang of LANGUAGES) {
    const source = content && typeof content[lang] === 'object' ? content[lang] : null;
    if (!source) continue;
    const entry = {};
    for (const [key, max] of Object.entries(textKeys)) if (source[key] !== undefined && source[key] !== null && String(source[key]).trim() !== '') entry[key] = String(source[key]).slice(0, max);
    if (Object.keys(entry).length) out[lang] = entry;
  }
  const meta = content?.meta && typeof content.meta === 'object' ? content.meta : {};
  out.meta = {};
  for (const [key, max] of Object.entries({ cz: 300, group: 40, audience: 20, url: 500, form_kind: 20 })) if (meta[key]) out.meta[key] = String(meta[key]).slice(0, max);
  return out;
}

const validUrl = value => !value || /^https:\/\/[^\s<>"']{3,490}$/i.test(value);

async function deleteUserData(actor, userId) {
  // GDPR erasure: documents + cases (messages cascade) + unpaid orders. Paid orders are kept
  // for accounting (zákon o účetnictví); then the account itself is removed if possible.
  const [cases, orders, messages] = await Promise.all([
    rest(`cases?select=id,document_path&user_id=eq.${userId}`, { as: 'service' }),
    rest(`orders?select=id,document_path,paid_at&user_id=eq.${userId}`, { as: 'service' }),
    rest(`case_messages?select=document_path,case_id&author_id=eq.${userId}`, { as: 'service' })
  ]);
  const paths = [...(cases.data || []).map(row => row.document_path), ...(messages.data || []).map(row => row.document_path),
    ...(orders.data || []).filter(row => !row.paid_at).map(row => row.document_path)].filter(Boolean);
  // The whole user folder in storage.
  await storageRemove(paths);
  await rest(`cases?user_id=eq.${userId}`, { as: 'service', method: 'DELETE', prefer: 'return=minimal' });
  await rest(`orders?user_id=eq.${userId}&paid_at=is.null`, { as: 'service', method: 'DELETE', prefer: 'return=minimal' });
  const paidLeft = (orders.data || []).filter(row => row.paid_at).length;
  let accountDeleted = false;
  if (!paidLeft) {
    const { url, service } = env();
    const response = await fetch(`${url}/auth/v1/admin/users/${userId}`, { method: 'DELETE', headers: { apikey: service, Authorization: `Bearer ${service}` } }).catch(() => null);
    accountDeleted = Boolean(response && response.ok);
  }
  await rest(`gdpr_requests?user_id=eq.${userId}&kind=eq.deletion&status=in.(novo,u_obradi)`, { as: 'service', method: 'PATCH', body: { status: 'rijeseno', resolved_at: new Date().toISOString(), admin_note: accountDeleted ? 'Račun i podaci obrisani.' : `Podaci obrisani; ${paidLeft} plaćenih narudžbi zadržano zbog računovodstvenih obveza.` }, prefer: 'return=minimal' });
  await audit(actor, 'user.delete', 'user', userId, { documents: paths.length, paid_orders_kept: paidLeft, account_deleted: accountDeleted });
  return { documents: paths.length, paidOrdersKept: paidLeft, accountDeleted };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method');
  const body = readBody(req);
  const access = await checkAdmin(req);
  if (body.action === 'me') {
    if (access.status === 401) return fail(res, 401, 'auth_required');
    return sendJson(res, 200, { ok: true, admin: !access.status, code: access.code, email: access.user?.email || '', mfa: { required: mfaRequired(), aal: access.user?.aal || null, factors: access.user?.factors || 0 } });
  }
  if (access.status) return fail(res, access.status, access.code);
  const actor = access.user;
  const id = typeof body.id === 'string' ? body.id.toLowerCase() : '';

  try {
    switch (body.action) {
      case 'overview': {
        const data = await overview();
        return data ? sendJson(res, 200, { ok: true, ...data }) : fail(res, 502, 'database');
      }

      case 'document': {
        if (!UUID_RE.test(id)) return fail(res, 400, 'bad_request');
        const table = body.kind === 'order' ? 'orders' : body.kind === 'message' ? 'case_messages' : 'cases';
        const row = await rest(`${table}?select=document_path&id=eq.${id}`, { as: 'service' });
        const path = row.ok && row.data?.[0]?.document_path;
        if (!path) return fail(res, 404, 'not_found');
        const link = await signedUrl(path, SIGNED_URL_SECONDS);
        if (!link) return fail(res, 502, 'storage');
        await audit(actor, 'document.open', table, id);
        return sendJson(res, 200, { ok: true, url: link, expiresIn: SIGNED_URL_SECONDS });
      }

      case 'case': {
        if (!UUID_RE.test(id)) return fail(res, 400, 'bad_request');
        const current = await rest(`cases?select=id,status,email,language,user_id&id=eq.${id}`, { as: 'service' });
        const found = current.ok && current.data?.[0];
        if (!found) return fail(res, current.ok ? 404 : 502, current.ok ? 'not_found' : 'database');
        const patch = {};
        if (body.status !== undefined) {
          if (!CASE_STATUSES.includes(body.status)) return fail(res, 400, 'bad_status');
          if (body.status !== found.status) patch.status = body.status;
        }
        if (body.notes !== undefined) patch.notes = clip(body.notes, 5000) || null;
        const reply = clip(body.reply, 10000);
        const requestsDocuments = body.request_documents === true;
        if (!Object.keys(patch).length && !reply && !requestsDocuments) return fail(res, 400, 'bad_request');
        if (Object.keys(patch).length) {
          const result = await rest(`cases?id=eq.${id}`, { as: 'service', method: 'PATCH', body: patch, prefer: 'return=minimal' });
          if (!result.ok) return fail(res, 502, 'database');
        }
        const emails = [];
        if (reply || requestsDocuments) {
          const insert = await rest('case_messages', { as: 'service', method: 'POST', body: { case_id: id, author: 'admin', author_id: actor.id, body: reply || null, requests_documents: requestsDocuments }, prefer: 'return=minimal' });
          if (!insert.ok) return fail(res, 502, 'database');
          emails.push(await sendMail(found.email, requestsDocuments ? 'docs_request' : 'reply', reference(id), found.language, false, { userId: found.user_id }));
        }
        if (patch.status && body.notify !== false) emails.push(await sendMail(found.email, 'status', reference(id), found.language, false, { status: patch.status, userId: found.user_id }));
        await audit(actor, 'case.update', 'case', id, { status: patch.status || null, notes_changed: body.notes !== undefined, reply: Boolean(reply), request_documents: requestsDocuments });
        return sendJson(res, 200, { ok: true, emailSent: emails.some(Boolean) });
      }

      case 'order': {
        if (!UUID_RE.test(id)) return fail(res, 400, 'bad_request');
        const current = await rest(`orders?select=id,user_id,status,paid_at,language,payment_mode,delivered_at&id=eq.${id}`, { as: 'service' });
        const order = current.ok && current.data?.[0];
        if (!order) return fail(res, current.ok ? 404 : 502, current.ok ? 'not_found' : 'database');
        if (body.op === 'notes') {
          const result = await rest(`orders?id=eq.${id}`, { as: 'service', method: 'PATCH', body: { admin_notes: clip(body.admin_notes, 5000) || null }, prefer: 'return=representation' });
          await audit(actor, 'order.notes', 'order', id);
          return sendJson(res, result.ok ? 200 : 502, { ok: result.ok, code: result.ok ? undefined : 'database' });
        }
        if (body.op === 'status') {
          if (!ORDER_STATUSES.includes(body.status)) return fail(res, 400, 'bad_status');
          if (body.status === 'u_obradi' && !order.paid_at) return fail(res, 409, 'not_paid');
          if (order.delivered_at) return fail(res, 409, 'already_delivered');
          const result = await rest(`orders?id=eq.${id}`, { as: 'service', method: 'PATCH', body: { status: body.status }, prefer: 'return=representation' });
          await audit(actor, 'order.status', 'order', id, { status: body.status });
          return sendJson(res, result.ok ? 200 : 502, { ok: result.ok, code: result.ok ? undefined : 'database' });
        }
        if (body.op === 'deliver') {
          const explanation = clip(body.explanation, 20000);
          if (!explanation) return fail(res, 400, 'explanation_required');
          if (!order.paid_at) return fail(res, 409, 'not_paid');
          if (order.status === 'otkazano') return fail(res, 409, 'cancelled');
          const result = await rest(`orders?id=eq.${id}`, { as: 'service', method: 'PATCH', body: { explanation, delivered_at: new Date().toISOString(), status: 'isporuceno' }, prefer: 'return=representation' });
          if (!result.ok) return fail(res, 502, 'database');
          const users = await authUsers();
          const email = users.find(user => user.id === order.user_id)?.email;
          const emailSent = await sendMail(email, 'delivered', reference(id), order.language, order.payment_mode === 'demo', { userId: order.user_id });
          await audit(actor, 'order.deliver', 'order', id);
          return sendJson(res, 200, { ok: true, emailSent });
        }
        return fail(res, 400, 'bad_request');
      }

      case 'users': {
        const [users, profiles, cases, requests] = await Promise.all([
          authUsers(),
          rest('profiles?select=id,full_name,phone,language,role,deletion_requested_at,created_at', { as: 'service' }),
          rest('cases?select=user_id', { as: 'service' }),
          rest('gdpr_requests?select=user_id,kind,status&status=in.(novo,u_obradi)', { as: 'service' })
        ]);
        const byId = Object.fromEntries((profiles.data || []).map(row => [row.id, row]));
        const counts = {};
        for (const row of cases.data || []) if (row.user_id) counts[row.user_id] = (counts[row.user_id] || 0) + 1;
        return sendJson(res, 200, { ok: true, users: users.map(user => ({
          id: user.id, email: user.email, created_at: user.created_at, last_sign_in_at: user.last_sign_in_at,
          confirmed: Boolean(user.email_confirmed_at || user.confirmed_at), mfa: (user.factors || []).some(factor => factor.status === 'verified'),
          role: byId[user.id]?.role || 'user', full_name: byId[user.id]?.full_name || '', language: byId[user.id]?.language || 'hr',
          deletion_requested_at: byId[user.id]?.deletion_requested_at || null, cases: counts[user.id] || 0,
          open_requests: (requests.data || []).filter(row => row.user_id === user.id).map(row => row.kind),
          env_admin: adminEmails().includes(String(user.email || '').toLowerCase())
        })) });
      }

      case 'user_role': {
        if (!UUID_RE.test(id) || !['user', 'admin'].includes(body.role)) return fail(res, 400, 'bad_request');
        if (id === actor.id && body.role !== 'admin') return fail(res, 409, 'self_demote');
        const result = await rest('profiles?on_conflict=id', { as: 'service', method: 'POST', body: { id, role: body.role, updated_at: new Date().toISOString() }, prefer: 'resolution=merge-duplicates,return=minimal' });
        if (!result.ok) return fail(res, 502, 'database');
        await audit(actor, 'user.role', 'user', id, { role: body.role });
        return sendJson(res, 200, { ok: true });
      }

      case 'user_delete': {
        if (!UUID_RE.test(id)) return fail(res, 400, 'bad_request');
        if (body.confirm !== 'OBRIŠI') return fail(res, 400, 'confirm_required');
        if (id === actor.id) return fail(res, 409, 'self_delete');
        const result = await deleteUserData(actor, id);
        return sendJson(res, 200, { ok: true, ...result });
      }

      case 'cms_list': {
        const kind = CMS_KINDS.includes(body.kind) ? `&kind=eq.${body.kind}` : '';
        const result = await rest(`cms_items?select=*${kind}&order=kind.asc,sort.asc,updated_at.desc&limit=1000`, { as: 'service' });
        return result.ok ? sendJson(res, 200, { ok: true, items: result.data || [] }) : fail(res, 502, 'database');
      }

      case 'cms_save': {
        const item = body.item || {};
        if (!CMS_KINDS.includes(item.kind)) return fail(res, 400, 'bad_kind');
        if (item.status && !CMS_STATUSES.includes(item.status)) return fail(res, 400, 'bad_status');
        if (item.legal_status && !LEGAL.includes(item.legal_status)) return fail(res, 400, 'bad_legal_status');
        if (!validUrl(item.source_url) || !validUrl(item.content?.meta?.url)) return fail(res, 400, 'bad_url');
        const content = cleanContent(item.content || {});
        if (!content.hr?.title) return fail(res, 400, 'title_required');
        const record = {
          kind: item.kind, status: item.status || 'draft', sort: Number.isInteger(item.sort) ? item.sort : 0,
          filter: clip(item.filter, 40) || null, legal_status: item.legal_status || null, source_url: item.source_url || null,
          content, updated_at: new Date().toISOString(), updated_by: actor.id
        };
        let result;
        if (item.id) {
          if (!UUID_RE.test(item.id)) return fail(res, 400, 'bad_request');
          result = await rest(`cms_items?id=eq.${item.id}`, { as: 'service', method: 'PATCH', body: record, prefer: 'return=representation' });
        } else {
          result = await rest('cms_items', { as: 'service', method: 'POST', body: record, prefer: 'return=representation' });
        }
        if (!result.ok || !result.data?.length) return fail(res, result.ok ? 404 : 502, result.ok ? 'not_found' : 'database');
        await audit(actor, item.id ? 'cms.update' : 'cms.create', 'cms_item', result.data[0].id, { kind: record.kind, status: record.status, title: content.hr.title.slice(0, 120) });
        return sendJson(res, 200, { ok: true, item: result.data[0] });
      }

      case 'cms_delete': {
        if (!UUID_RE.test(id)) return fail(res, 400, 'bad_request');
        const result = await rest(`cms_items?id=eq.${id}`, { as: 'service', method: 'DELETE', prefer: 'return=representation' });
        if (!result.ok) return fail(res, 502, 'database');
        await audit(actor, 'cms.delete', 'cms_item', id, { title: result.data?.[0]?.content?.hr?.title?.slice(0, 120) || null });
        return sendJson(res, 200, { ok: true });
      }

      case 'overrides_list': {
        const result = await rest('content_overrides?select=lang,key,value,updated_at&order=updated_at.desc&limit=5000', { as: 'service' });
        return result.ok ? sendJson(res, 200, { ok: true, overrides: result.data || [] }) : fail(res, 502, 'database');
      }

      case 'override_save': {
        const lang = body.lang; const key = clip(body.key, 200);
        if (!LANGUAGES.includes(lang) || !/^[A-Za-z0-9_.]+\|[A-Za-z0-9_.]+$/.test(key)) return fail(res, 400, 'bad_request');
        const value = typeof body.value === 'string' ? body.value.slice(0, 20000) : null;
        const result = value === null || value === ''
          ? await rest(`content_overrides?lang=eq.${lang}&key=eq.${encodeURIComponent(key)}`, { as: 'service', method: 'DELETE', prefer: 'return=minimal' })
          : await rest('content_overrides?on_conflict=lang,key', { as: 'service', method: 'POST', body: { lang, key, value, updated_at: new Date().toISOString(), updated_by: actor.id }, prefer: 'resolution=merge-duplicates,return=minimal' });
        if (!result.ok) return fail(res, 502, 'database');
        await audit(actor, value ? 'translation.save' : 'translation.reset', 'translation', `${lang}:${key}`);
        return sendJson(res, 200, { ok: true });
      }

      case 'settings_get': {
        const result = await rest('site_settings?select=key,value,updated_at', { as: 'service' });
        return result.ok ? sendJson(res, 200, { ok: true, settings: Object.fromEntries((result.data || []).map(row => [row.key, row.value])) }) : fail(res, 502, 'database');
      }

      case 'settings_save': {
        const key = body.key;
        if (!SETTINGS_KEYS.includes(key)) return fail(res, 400, 'bad_key');
        const value = body.value;
        if (value === undefined || JSON.stringify(value).length > 20000) return fail(res, 400, 'bad_value');
        if (key === 'contact') {
          for (const field of ['email', 'phone', 'whatsapp', 'address']) if (value[field] && String(value[field]).length > 200) return fail(res, 400, 'bad_value');
          if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) return fail(res, 400, 'bad_email');
        }
        if (key === 'services') {
          for (const service of Object.values(value || {})) for (const field of ['price', 'demoPrice']) if (service?.[field] !== null && service?.[field] !== undefined && !(Number.isInteger(service[field]) && service[field] >= 0 && service[field] <= 100000)) return fail(res, 400, 'bad_price');
        }
        if (key === 'features' && value && value.payments === 'live') return fail(res, 400, 'payments_not_available');
        const result = await rest('site_settings?on_conflict=key', { as: 'service', method: 'POST', body: { key, value, updated_at: new Date().toISOString(), updated_by: actor.id }, prefer: 'resolution=merge-duplicates,return=minimal' });
        if (!result.ok) return fail(res, 502, 'database');
        resetSettingsCache();
        await audit(actor, 'settings.save', 'setting', key);
        return sendJson(res, 200, { ok: true });
      }

      case 'gdpr_list': {
        const [requests, users] = await Promise.all([rest('gdpr_requests?select=*&order=created_at.desc&limit=300', { as: 'service' }), authUsers()]);
        const emails = Object.fromEntries(users.map(user => [user.id, user.email]));
        return requests.ok ? sendJson(res, 200, { ok: true, requests: (requests.data || []).map(row => ({ ...row, email: emails[row.user_id] || '' })) }) : fail(res, 502, 'database');
      }

      case 'gdpr_update': {
        if (!UUID_RE.test(id) || !['novo', 'u_obradi', 'rijeseno', 'odbijeno'].includes(body.status)) return fail(res, 400, 'bad_request');
        const patch = { status: body.status, admin_note: clip(body.admin_note, 2000) || null, resolved_at: ['rijeseno', 'odbijeno'].includes(body.status) ? new Date().toISOString() : null };
        const result = await rest(`gdpr_requests?id=eq.${id}`, { as: 'service', method: 'PATCH', body: patch, prefer: 'return=minimal' });
        if (!result.ok) return fail(res, 502, 'database');
        await audit(actor, 'gdpr.update', 'gdpr_request', id, { status: body.status });
        return sendJson(res, 200, { ok: true });
      }

      case 'audit_list': {
        const result = await rest('audit_log?select=*&order=created_at.desc&limit=300', { as: 'service' });
        return result.ok ? sendJson(res, 200, { ok: true, entries: result.data || [] }) : fail(res, 502, 'database');
      }

      case 'notifications_list': {
        const result = await rest('notification_log?select=*&order=created_at.desc&limit=300', { as: 'service' });
        return result.ok ? sendJson(res, 200, { ok: true, entries: result.data || [], mail: { mode: require('./_notify').mailMode(), apiKey: Boolean(process.env.RESEND_API_KEY), testRecipient: Boolean(process.env.MAIL_TEST_RECIPIENT), from: process.env.MAIL_FROM || 'BalkanCZ <onboarding@resend.dev>' } }) : fail(res, 502, 'database');
      }

      case 'test_email': {
        const sent = await sendMail(actor.email, 'test', 'TEST', 'hr');
        await audit(actor, 'email.test', 'email', null, { sent });
        return sendJson(res, 200, { ok: true, sent });
      }

      case 'retention_preview':
      case 'retention_purge': {
        const days = Number(body.days);
        if (!Number.isInteger(days) || days < 30 || days > 3650) return fail(res, 400, 'bad_days');
        const before = new Date(Date.now() - days * 86400000).toISOString();
        const cases = await rest(`cases?select=id,document_path&status=eq.zatvoreno&created_at=lt.${before}&document_path=not.is.null`, { as: 'service' });
        if (!cases.ok) return fail(res, 502, 'database');
        const ids = (cases.data || []).map(row => row.id);
        const messages = ids.length ? await rest(`case_messages?select=id,document_path&case_id=in.(${ids.join(',')})&document_path=not.is.null`, { as: 'service' }) : { data: [] };
        const paths = [...(cases.data || []).map(row => row.document_path), ...(messages.data || []).map(row => row.document_path)];
        if (body.action === 'retention_preview') return sendJson(res, 200, { ok: true, cases: ids.length, documents: paths.length });
        const removed = await storageRemove(paths);
        if (!removed) return fail(res, 502, 'storage');
        if (ids.length) {
          await rest(`cases?id=in.(${ids.join(',')})`, { as: 'service', method: 'PATCH', body: { document_path: null }, prefer: 'return=minimal' });
          await rest(`case_messages?case_id=in.(${ids.join(',')})&document_path=not.is.null`, { as: 'service', method: 'PATCH', body: { document_path: null }, prefer: 'return=minimal' });
        }
        await audit(actor, 'retention.purge', 'documents', null, { days, cases: ids.length, documents: paths.length });
        return sendJson(res, 200, { ok: true, cases: ids.length, documents: paths.length });
      }

      default:
        return fail(res, 400, 'bad_request');
    }
  } catch (error) {
    console.error('admin: request failed', error?.name || 'unknown');
    return fail(res, 502, 'database');
  }
};
