const crypto = require('crypto');
const { getUser } = require('./_auth');

const MAX_DOCUMENT_BYTES = 3 * 1024 * 1024;
const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function sendJson(res, status, payload) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.end(JSON.stringify(payload));
}

// Each error carries a code the page translates into the visitor's language.
function fail(res, status, code, error) {
  return sendJson(res, status, { ok: false, code, error });
}

function clip(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function safeFileName(name) {
  const cleaned = String(name || 'dokument')
    .normalize('NFKD')
    .replace(/[^\w.\-]+/g, '_')
    .replace(/_+/g, '_')
    .slice(-120);
  return cleaned || 'dokument';
}

function supabaseHeaders(key, extra = {}) {
  return { apikey: key, Authorization: `Bearer ${key}`, ...extra };
}

function reference(caseId) {
  return caseId.slice(0, 8).toUpperCase();
}

// Optional confirmation e-mail via Resend (free plan). Sent only when RESEND_API_KEY and
// MAIL_FROM are set. Never includes the document or the description.
async function sendConfirmation(to, ref, language) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from || !to) return false;
  const ro = language === 'ro';
  const subject = ro ? `BalkanCZ – am primit cererea ${ref}` : `BalkanCZ – zaprimili smo upit ${ref}`;
  const text = ro
    ? `Bună ziua,\n\nam primit cererea ta cu numărul ${ref}. O vom verifica și te vom contacta pe e-mail sau WhatsApp.\n\nPrima evaluare a scrisorii este gratuită. Pentru ajutor suplimentar primești mai întâi o ofertă cu preț.\n\nBalkanCZ`
    : `Pozdrav,\n\nzaprimili smo tvoj upit s brojem ${ref}. Pregledat ćemo ga i javiti ti se na e-mail ili WhatsApp.\n\nPrva procjena dopisa je besplatna. Za dodatnu pomoć prvo dobiješ ponudu s cijenom.\n\nBalkanCZ`;
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject, text })
    });
    if (!response.ok) {
      console.error('submit: confirmation e-mail failed', response.status);
      return false;
    }
    return true;
  } catch (error) {
    console.error('submit: confirmation e-mail error', error?.name || 'unknown');
    return false;
  }
}

async function notifyTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true })
    });
  } catch {
    // Obavijest nije obavezna; slučaj je već spremljen.
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method', 'Method Not Allowed');

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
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

  const client = payload?.client || {};
  const email = clip(client.email, 320);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, 'invalid_email', 'Neispravan e-mail.');
  if (payload?.consent !== true) return fail(res, 400, 'consent', 'Nedostaje privola.');

  // The page sends one id per submission, so a repeated request (double click,
  // retry after a lost response) lands on the same case instead of a duplicate.
  const caseId = UUID_RE.test(payload?.submission_id || '') ? payload.submission_id.toLowerCase() : crypto.randomUUID();

  const record = {
    id: caseId,
    language: payload?.language === 'ro' ? 'ro' : 'exyu',
    name: clip(client.name, 200) || null,
    email,
    phone: clip(client.phone, 50) || null,
    problem: clip(payload?.problem, 200) || null,
    problem_id: clip(payload?.problem_id, 50) || null,
    expert: clip(payload?.expert, 200) || null,
    description: clip(payload?.description, 5000) || null,
    consent: true
  };

  const document = payload?.document;
  if (document?.data_url) {
    const match = /^data:([^;]+);base64,(.+)$/.exec(document.data_url);
    if (!match || !ALLOWED_MIME.includes(match[1])) return fail(res, 400, 'file_type', 'Nedozvoljena vrsta datoteke.');
    const bytes = Buffer.from(match[2], 'base64');
    if (bytes.length > MAX_DOCUMENT_BYTES) return fail(res, 413, 'file_size', 'Datoteka je prevelika.');

    const path = `cases/${caseId}/${safeFileName(document.filename)}`;
    try {
      const upload = await fetch(`${supabaseUrl}/storage/v1/object/documents/${path}`, {
        method: 'POST',
        headers: supabaseHeaders(supabaseKey, { 'Content-Type': match[1], 'x-upsert': 'false' }),
        body: bytes
      });
      if (!upload.ok) {
        const detail = await upload.text().catch(() => '');
        const alreadyThere = upload.status === 409 || /duplicate|already exists/i.test(detail);
        if (!alreadyThere) {
          console.error('submit: storage upload failed', upload.status, detail.slice(0, 300));
          return fail(res, 502, 'storage', 'Dokument nije spremljen.');
        }
      }
    } catch (error) {
      console.error('submit: storage request error', error?.message);
      return fail(res, 502, 'storage', 'Dokument nije spremljen.');
    }
    record.document_path = path;
    record.document_name = clip(document.filename, 300) || null;
    record.document_mime = match[1];
    record.document_size = bytes.length;
  }

  try {
    const insert = await fetch(`${supabaseUrl}/rest/v1/cases`, {
      method: 'POST',
      headers: supabaseHeaders(supabaseKey, { 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
      body: JSON.stringify(record)
    });
    if (insert.status === 409) {
      return sendJson(res, 200, { ok: true, duplicate: true, reference: reference(caseId), emailSent: false });
    }
    if (!insert.ok) {
      console.error('submit: insert failed', insert.status, (await insert.text().catch(() => '')).slice(0, 300));
      return fail(res, 502, 'database', 'Upit nije spremljen.');
    }
  } catch (error) {
    console.error('submit: insert request error', error?.message);
    return fail(res, 502, 'database', 'Upit nije spremljen.');
  }

  await notifyTelegram(
    `Novi BalkanCZ upit ${reference(caseId)}\n\nIme: ${record.name || '-'}\nE-mail: ${record.email}\nTelefon: ${record.phone || '-'}\nProblem: ${record.problem || '-'}\nDokument: ${record.document_name || 'nema'}\n\n${record.description || ''}`.slice(0, 3900)
  );

  const emailSent = await sendConfirmation(record.email, reference(caseId), record.language);
  return sendJson(res, 200, { ok: true, reference: reference(caseId), emailSent });
};
