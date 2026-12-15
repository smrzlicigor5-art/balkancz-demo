const { rateLimit } = require('./_rate');
const { normalizeLanguage } = require('./_lang');
const crypto = require('crypto');
const { getUser, sendJson } = require('./_auth');
const { UUID_RE, env, rest, uploadDocument, deleteDocument, parseDocument, safeFileName, clip, reference } = require('./_db');
const { sendMail, notifyTelegram } = require('./_notify');
const { recordConsent } = require('./_consent');

// Each error carries a code the page translates into the visitor's language.
function fail(res, status, code, error) {
  return sendJson(res, status, { ok: false, code, error });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method', 'Method Not Allowed');

  const { url, anon, service } = env();
  if (!url || !anon || !service) {
    console.error('submit: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY or SUPABASE_SERVICE_ROLE_KEY is missing');
    return fail(res, 503, 'not_configured', 'Slanje trenutno nije dostupno.');
  }

  // Sending a case requires a signed-in Balkanis account (checked here on the server).
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required', 'Potrebna je prijava.');

  if (!user.confirmed) return fail(res, 403, 'email_unconfirmed', 'Potvrdi e-mail računa.');

  if (!rateLimit(res, user.id, 'submit')) return fail(res, 429, 'rate_limited', 'Previše zahtjeva.');

  let payload = req.body;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch { return fail(res, 400, 'bad_request', 'Neispravan zahtjev.'); }
  }

  const client = payload?.client || {};
  const email = clip(client.email, 320);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, 'invalid_email', 'Neispravan e-mail.');
  if (payload?.consent !== true) return fail(res, 400, 'consent', 'Nedostaje privola.');

  // The page sends one id per submission, so a repeated request (double click,
  // retry after a lost response) lands on the same case instead of a duplicate.
  const caseId = UUID_RE.test(payload?.submission_id || '') ? payload.submission_id.toLowerCase() : crypto.randomUUID();
  const writeAs = 'service';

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
  record.user_id = user.id;

  const document = parseDocument(payload?.document);
  if (document.error === 'file_type') return fail(res, 400, 'file_type', 'Nedozvoljena vrsta datoteke.');
  if (document.error === 'file_size') return fail(res, 413, 'file_size', 'Datoteka je prevelika.');
  let uploadedPath = null;
  if (!document.none) {
    // A document may contain special categories of data (Art. 9 GDPR): store it only with explicit consent, recorded first.
    if (payload?.special_consent !== true) return fail(res, 400, 'special_consent', 'Nedostaje izričita privola.');
    const consent = await recordConsent({ userId: user.id, kind: 'special_category', source: `case:${caseId}` });
    if (!consent.ok) return fail(res, 502, 'database', 'Privola nije spremljena.');
    const path = `users/${user.id}/cases/${caseId}/${crypto.randomUUID()}-${safeFileName(document.filename)}`;
    const upload = await uploadDocument(path, document.mime, document.bytes, writeAs);
    if (!upload.ok) return fail(res, 502, 'storage', 'Dokument nije spremljen.');
    if (upload.created) uploadedPath = path;
    record.document_path = path;
    record.document_name = clip(document.filename, 300) || null;
    record.document_mime = document.mime;
    record.document_size = document.bytes.length;
  }

  try {
    const insert = await rest('cases', { as: writeAs, method: 'POST', body: record, prefer: 'return=minimal' });
    if (insert.status === 409) {
      if (uploadedPath && !await deleteDocument(uploadedPath)) return fail(res, 502, 'storage', 'Čišćenje dokumenta nije uspjelo.');
      // Same submission id again: accept only if the existing case belongs to this user.
      const mine = await rest(`cases?select=id&id=eq.${caseId}`, { as: user.token });
      if (!mine.ok || !Array.isArray(mine.data) || mine.data.length !== 1) {
        return fail(res, 409, 'conflict', 'Upit s tim brojem već postoji.');
      }
      return sendJson(res, 200, { ok: true, duplicate: true, reference: reference(caseId), emailSent: false });
    }
    if (!insert.ok) {
      console.error('submit: insert failed', insert.status);
      return fail(res, 502, 'database', 'Upit nije spremljen.');
    }
  } catch (error) {
    console.error('submit: insert request error', error?.name || 'unknown');
    return fail(res, 502, 'database', 'Upit nije spremljen.');
  }

  // Team notification with the minimum needed; details are read in the dashboard.
  await notifyTelegram(`Novi Balkanis upit ${reference(caseId)}\nVrsta: ${record.problem || '-'}\nJezik: ${record.language.toUpperCase()}\nDokument: ${record.document_path ? 'da' : 'ne'}`);

  const emailSent = await sendMail(user.email, 'case', reference(caseId), record.language);
  return sendJson(res, 200, { ok: true, reference: reference(caseId), emailSent });
};
