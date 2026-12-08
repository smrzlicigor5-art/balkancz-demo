const { normalizeLanguage } = require('./_lang');
const crypto = require('crypto');
const { getUser, sendJson } = require('./_auth');
const { UUID_RE, env, rest, uploadDocument, parseDocument, safeFileName, clip, reference, rateLimit } = require('./_db');
const { sendMail, notifyAdmin, notifyTelegram } = require('./_notify');

const CONSENT_VERSION = '2026-12-04';

// Each error carries a code the page translates into the visitor's language.
function fail(res, status, code, error) {
  return sendJson(res, status, { ok: false, code, error });
}

// Until the approved migration adds cases.user_id (and the per-user RLS policies), cases are
// written the old way: anon key, no owner. The probe answers 400 while the column is missing.
let ownerModeCache = false;
async function ownerMode(token) {
  if (ownerModeCache) return true;
  try {
    const probe = await rest('cases?select=user_id&limit=1', { as: token });
    if (probe.ok) ownerModeCache = true;
    return probe.ok;
  } catch {
    return false;
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method', 'Method Not Allowed');

  const { url, anon } = env();
  if (!url || !anon) {
    console.error('submit: SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY is missing');
    return fail(res, 503, 'not_configured', 'Slanje trenutno nije dostupno.');
  }

  // Sending a case requires a signed-in BalkanCZ account (checked here on the server).
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required', 'Potrebna je prijava.');

  let payload = req.body;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch { return fail(res, 400, 'bad_request', 'Neispravan zahtjev.'); }
  }

  // Honeypot: real visitors never fill the hidden "website" field.
  if (clip(payload?.website, 200)) return sendJson(res, 200, { ok: true, reference: 'OK', emailSent: false });
  // At most 5 cases per 10 minutes and 20 per day per account.
  if (!(await rateLimit(`submit:${user.id}:10m`, 5, 600)) || !(await rateLimit(`submit:${user.id}:1d`, 20, 86400))) {
    return fail(res, 429, 'rate_limited', 'Previše upita u kratkom vremenu.');
  }

  const client = payload?.client || {};
  const email = clip(client.email, 320);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, 'invalid_email', 'Neispravan e-mail.');
  if (payload?.consent !== true) return fail(res, 400, 'consent', 'Nedostaje privola.');

  // The page sends one id per submission, so a repeated request (double click,
  // retry after a lost response) lands on the same case instead of a duplicate.
  const caseId = UUID_RE.test(payload?.submission_id || '') ? payload.submission_id.toLowerCase() : crypto.randomUUID();
  const owned = await ownerMode(user.token);
  const writeAs = owned ? user.token : 'anon';

  const record = {
    id: caseId,
    language: normalizeLanguage(payload?.language),
    name: clip(client.name, 200) || null,
    email,
    phone: clip(client.phone, 50) || null,
    problem: clip(payload?.problem, 200) || null,
    problem_id: clip(payload?.problem_id, 50) || null,
    expert: clip(payload?.expert, 200) || null,
    description: clip(payload?.description, 5000) || null,
    consent: true
  };
  if (owned) record.user_id = user.id;

  const document = parseDocument(payload?.document);
  if (document.error === 'file_type') return fail(res, 400, 'file_type', 'Nedozvoljena vrsta datoteke.');
  if (document.error === 'file_size') return fail(res, 413, 'file_size', 'Datoteka je prevelika.');
  if (!document.none) {
    const path = owned
      ? `users/${user.id}/cases/${caseId}/${safeFileName(document.filename)}`
      : `cases/${caseId}/${safeFileName(document.filename)}`;
    const upload = await uploadDocument(path, document.mime, document.bytes, writeAs);
    if (!upload.ok) return fail(res, 502, 'storage', 'Dokument nije spremljen.');
    record.document_path = path;
    record.document_name = clip(document.filename, 300) || null;
    record.document_mime = document.mime;
    record.document_size = document.bytes.length;
  }

  try {
    const insert = await rest('cases', { as: writeAs, method: 'POST', body: record, prefer: 'return=minimal' });
    if (insert.status === 409) {
      if (owned) {
        // Same submission id again: accept only if the existing case belongs to this user.
        const mine = await rest(`cases?select=id&id=eq.${caseId}`, { as: user.token });
        if (!mine.ok || !Array.isArray(mine.data) || mine.data.length !== 1) {
          return fail(res, 409, 'conflict', 'Upit s tim brojem već postoji.');
        }
      }
      return sendJson(res, 200, { ok: true, duplicate: true, reference: reference(caseId), emailSent: false });
    }
    if (!insert.ok) {
      console.error('submit: insert failed', insert.status, insert.text.slice(0, 200));
      return fail(res, 502, 'database', 'Upit nije spremljen.');
    }
  } catch (error) {
    console.error('submit: insert request error', error?.name || 'unknown');
    return fail(res, 502, 'database', 'Upit nije spremljen.');
  }

  // Team notification with the minimum needed; details are read in the dashboard.
  await notifyTelegram(`Novi BalkanCZ upit ${reference(caseId)}\nVrsta: ${record.problem || '-'}\nJezik: ${record.language.toUpperCase()}\nDokument: ${record.document_path ? 'da' : 'ne'}`);

  // Consent evidence (document processing for this case; special categories if the user confirmed them).
  if (owned && env().service) {
    const rows = [{ user_id: user.id, kind: 'document_processing', version: CONSENT_VERSION, source: `case:${reference(caseId)}` }];
    if (payload?.special_consent === true) rows.push({ user_id: user.id, kind: 'special_category', version: CONSENT_VERSION, source: `case:${reference(caseId)}` });
    await rest('consents', { as: 'service', method: 'POST', body: rows, prefer: 'return=minimal' }).catch(() => null);
  }
  await notifyAdmin('admin_case', reference(caseId));
  const emailSent = await sendMail(record.email, 'case', reference(caseId), record.language, false, { userId: user.id });
  return sendJson(res, 200, { ok: true, reference: reference(caseId), emailSent });
};
