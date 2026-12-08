// Signed-in user's own account: profile, consents, own cases with replies, extra documents,
// GDPR export and deletion request. Every query is filtered by the verified user id on the server;
// the service key is used only after that check and never leaves the server.
const { getUser, sendJson, readBody } = require('./_auth');
const { env, rest, UUID_RE, clip, reference, parseDocument, safeFileName, uploadDocument, rateLimit, signedUrl } = require('./_db');
const { sendMail, notifyAdmin } = require('./_notify');
const { LANGUAGES, normalizeLanguage } = require('./_lang');

const TERMS_VERSION = '2026-12-04';
const fail = (res, status, code) => sendJson(res, status, { ok: false, code });

async function ensureProfile(user) {
  let found = await rest(`profiles?select=id,full_name,phone,language,role,deletion_requested_at,created_at&id=eq.${user.id}`, { as: 'service' });
  if (found.ok && found.data?.length) return found.data[0];
  const language = LANGUAGES.includes(user.metadata?.language) ? user.metadata.language : 'hr';
  await rest('profiles', { as: 'service', method: 'POST', body: { id: user.id, language }, prefer: 'resolution=ignore-duplicates,return=minimal' });
  found = await rest(`profiles?select=id,full_name,phone,language,role,deletion_requested_at,created_at&id=eq.${user.id}`, { as: 'service' });
  return found.ok ? found.data?.[0] || null : null;
}

// First visit after e-mail confirmation: store the terms/privacy acceptance given at registration and send a welcome e-mail.
async function firstVisit(user, profile) {
  const consents = await rest(`consents?select=kind,version,created_at,source&user_id=eq.${user.id}&order=created_at.desc`, { as: 'service' });
  const list = consents.ok ? consents.data || [] : [];
  if (!list.some(row => row.kind === 'terms') && user.metadata?.terms_version) {
    const rows = ['terms', 'privacy'].map(kind => ({ user_id: user.id, kind, version: String(user.metadata.terms_version).slice(0, 40), source: 'registration' }));
    await rest('consents', { as: 'service', method: 'POST', body: rows, prefer: 'return=minimal' });
    list.unshift(...rows.map(row => ({ ...row, created_at: user.metadata.terms_accepted_at || new Date().toISOString() })));
  }
  if (user.confirmed) {
    const welcomed = await rest(`notification_log?select=id&kind=eq.welcome&user_id=eq.${user.id}&limit=1`, { as: 'service' });
    if (welcomed.ok && !welcomed.data?.length) await sendMail(user.email, 'welcome', null, profile?.language, false, { userId: user.id });
  }
  return list;
}

async function ownCase(user, caseId) {
  if (!UUID_RE.test(caseId || '')) return null;
  const found = await rest(`cases?select=id,status,user_id,language&id=eq.${caseId.toLowerCase()}&user_id=eq.${user.id}`, { as: 'service' });
  return found.ok ? found.data?.[0] || null : null;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method');
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required');
  if (!env().service) return fail(res, 503, 'not_configured');
  const body = readBody(req);

  try {
    if (body.action === 'profile') {
      const profile = await ensureProfile(user);
      if (!profile) return fail(res, 502, 'database');
      const consents = await firstVisit(user, profile);
      return sendJson(res, 200, { ok: true, email: user.email, confirmed: user.confirmed, mfa: { aal: user.aal, factors: user.factors },
        profile: { full_name: profile.full_name || '', phone: profile.phone || '', language: profile.language, role: profile.role, deletion_requested_at: profile.deletion_requested_at, created_at: profile.created_at },
        consents: consents.map(row => ({ kind: row.kind, version: row.version, created_at: row.created_at, source: row.source })) });
    }

    if (body.action === 'update_profile') {
      const patch = { updated_at: new Date().toISOString() };
      if (body.full_name !== undefined) patch.full_name = clip(body.full_name, 200) || null;
      if (body.phone !== undefined) {
        const phone = clip(body.phone, 50);
        if (phone && !/^[+0-9 ()\-./]{5,50}$/.test(phone)) return fail(res, 400, 'bad_phone');
        patch.phone = phone || null;
      }
      if (body.language !== undefined) {
        if (!LANGUAGES.includes(body.language)) return fail(res, 400, 'bad_language');
        patch.language = body.language;
      }
      await ensureProfile(user);
      const result = await rest(`profiles?id=eq.${user.id}`, { as: 'service', method: 'PATCH', body: patch, prefer: 'return=minimal' });
      return result.ok ? sendJson(res, 200, { ok: true }) : fail(res, 502, 'database');
    }

    if (body.action === 'cases') {
      const cases = await rest(`cases?select=id,created_at,status,problem,document_name,document_path&user_id=eq.${user.id}&order=created_at.desc&limit=50`, { as: 'service' });
      if (!cases.ok) return fail(res, 502, 'database');
      const ids = (cases.data || []).map(row => row.id);
      let messages = [];
      if (ids.length) {
        const found = await rest(`case_messages?select=id,case_id,author,body,requests_documents,document_name,document_path,created_at&case_id=in.(${ids.join(',')})&order=created_at.asc`, { as: 'service' });
        messages = found.ok ? found.data || [] : [];
      }
      return sendJson(res, 200, { ok: true, cases: (cases.data || []).map(row => ({
        id: row.id, reference: reference(row.id), created_at: row.created_at, status: row.status, problem: row.problem,
        document_name: row.document_name, has_document: Boolean(row.document_path),
        messages: messages.filter(message => message.case_id === row.id).map(message => ({
          id: message.id, author: message.author, body: message.body, requests_documents: message.requests_documents,
          document_name: message.document_name, has_document: Boolean(message.document_path), created_at: message.created_at
        })),
        waiting_for_documents: (() => { const own = messages.filter(message => message.case_id === row.id); const lastRequest = own.map(m => m.requests_documents && m.author === 'admin' ? m.created_at : null).filter(Boolean).pop(); return Boolean(lastRequest && !own.some(m => m.author === 'user' && m.created_at > lastRequest && m.document_path)); })()
      })) });
    }

    if (body.action === 'case_message') {
      const found = await ownCase(user, body.case_id);
      if (!found) return fail(res, 404, 'not_found');
      if (!(await rateLimit(`message:${user.id}:10m`, 10, 600))) return fail(res, 429, 'rate_limited');
      const text = clip(body.body, 5000);
      const document = parseDocument(body.document);
      if (document.error) return fail(res, document.error === 'file_size' ? 413 : 400, document.error);
      if (!text && document.none) return fail(res, 400, 'empty');
      const record = { case_id: found.id, author: 'user', author_id: user.id, body: text || null };
      if (!document.none) {
        const path = `users/${user.id}/cases/${found.id}/dopuna-${Date.now()}-${safeFileName(document.filename)}`;
        const upload = await uploadDocument(path, document.mime, document.bytes, 'service');
        if (!upload.ok) return fail(res, 502, 'storage');
        Object.assign(record, { document_path: path, document_name: clip(document.filename, 300), document_mime: document.mime, document_size: document.bytes.length });
      }
      const insert = await rest('case_messages', { as: 'service', method: 'POST', body: record, prefer: 'return=minimal' });
      if (!insert.ok) return fail(res, 502, 'database');
      if (found.status === 'zatvoreno') await rest(`cases?id=eq.${found.id}`, { as: 'service', method: 'PATCH', body: { status: 'u_obradi' }, prefer: 'return=minimal' });
      await notifyAdmin('admin_message', reference(found.id));
      return sendJson(res, 200, { ok: true });
    }

    if (body.action === 'document') {
      // Own case document or own message document; short-lived link.
      const kind = body.kind === 'message' ? 'message' : 'case';
      if (!UUID_RE.test(body.id || '')) return fail(res, 400, 'bad_request');
      let path = null;
      if (kind === 'case') {
        const row = await ownCase(user, body.id);
        if (row) { const full = await rest(`cases?select=document_path&id=eq.${row.id}`, { as: 'service' }); path = full.data?.[0]?.document_path; }
      } else {
        const message = await rest(`case_messages?select=case_id,document_path&id=eq.${body.id.toLowerCase()}`, { as: 'service' });
        const row = message.ok ? message.data?.[0] : null;
        if (row && await ownCase(user, row.case_id)) path = row.document_path;
      }
      if (!path) return fail(res, 404, 'not_found');
      const link = await signedUrl(path, 300);
      return link ? sendJson(res, 200, { ok: true, url: link, expiresIn: 300 }) : fail(res, 502, 'storage');
    }

    if (body.action === 'export') {
      if (!(await rateLimit(`export:${user.id}:1h`, 5, 3600))) return fail(res, 429, 'rate_limited');
      const [profile, consents, cases, orders, requests] = await Promise.all([
        rest(`profiles?select=full_name,phone,language,created_at,updated_at,deletion_requested_at&id=eq.${user.id}`, { as: 'service' }),
        rest(`consents?select=kind,version,granted,source,created_at&user_id=eq.${user.id}`, { as: 'service' }),
        rest(`cases?select=id,created_at,status,language,name,email,phone,problem,description,document_name&user_id=eq.${user.id}`, { as: 'service' }),
        rest(`orders?select=id,created_at,service,status,price_czk,price_is_demo,payment_mode,paid_at,note,document_name,explanation,delivered_at&user_id=eq.${user.id}`, { as: 'service' }),
        rest(`gdpr_requests?select=kind,status,message,created_at,resolved_at&user_id=eq.${user.id}`, { as: 'service' })
      ]);
      const caseIds = (cases.data || []).map(row => row.id);
      const messages = caseIds.length ? await rest(`case_messages?select=case_id,author,body,document_name,created_at&case_id=in.(${caseIds.join(',')})`, { as: 'service' }) : { data: [] };
      await rest('gdpr_requests', { as: 'service', method: 'POST', body: { user_id: user.id, kind: 'access', status: 'rijeseno', message: 'Automatski izvoz iz korisničkog računa', resolved_at: new Date().toISOString() }, prefer: 'return=minimal' });
      return sendJson(res, 200, { ok: true, export: {
        generated_at: new Date().toISOString(), account: { id: user.id, email: user.email, email_confirmed: user.confirmed },
        profile: profile.data?.[0] || null, consents: consents.data || [], cases: cases.data || [], case_messages: messages.data || [],
        orders: orders.data || [], gdpr_requests: requests.data || [],
        note: 'Dokumenti nisu uključeni u izvoz; otvori ih iz svog računa ili zatraži kopiju na kontakt e-mail.'
      } });
    }

    if (body.action === 'delete_request') {
      const open = await rest(`gdpr_requests?select=id&user_id=eq.${user.id}&kind=eq.deletion&status=in.(novo,u_obradi)`, { as: 'service' });
      if (open.ok && open.data?.length) return sendJson(res, 200, { ok: true, already: true });
      const insert = await rest('gdpr_requests', { as: 'service', method: 'POST', body: { user_id: user.id, kind: 'deletion', message: clip(body.message, 2000) || null }, prefer: 'return=representation' });
      if (!insert.ok) return fail(res, 502, 'database');
      await ensureProfile(user);
      await rest(`profiles?id=eq.${user.id}`, { as: 'service', method: 'PATCH', body: { deletion_requested_at: new Date().toISOString() }, prefer: 'return=minimal' });
      await notifyAdmin('admin_gdpr', reference(insert.data?.[0]?.id || user.id));
      return sendJson(res, 200, { ok: true });
    }

    if (body.action === 'gdpr_requests') {
      const found = await rest(`gdpr_requests?select=id,kind,status,created_at,resolved_at&user_id=eq.${user.id}&order=created_at.desc`, { as: 'service' });
      return sendJson(res, 200, { ok: true, requests: found.ok ? found.data || [] : [] });
    }

    return fail(res, 400, 'bad_request');
  } catch (error) {
    console.error('account: request failed', error?.name || 'unknown');
    return fail(res, 502, 'database');
  }
};
module.exports.TERMS_VERSION = TERMS_VERSION;
