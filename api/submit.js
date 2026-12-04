const crypto = require('crypto');

const MAX_DOCUMENT_BYTES = 3 * 1024 * 1024;
const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png'];

function sendJson(res, status, payload) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.end(JSON.stringify(payload));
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
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method Not Allowed' });

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return sendJson(res, 503, { error: 'Slanje trenutno nije dostupno. Pokušaj ponovo kasnije.' });
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try { payload = JSON.parse(payload); } catch { return sendJson(res, 400, { error: 'Neispravan zahtjev.' }); }
  }

  const client = payload?.client || {};
  const email = clip(client.email, 320);
  if (!email || !email.includes('@')) return sendJson(res, 400, { error: 'Upiši ispravan e-mail.' });
  if (payload?.consent !== true) return sendJson(res, 400, { error: 'Potrebna je saglasnost za obradu podataka.' });

  const caseId = crypto.randomUUID();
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
    if (!match || !ALLOWED_MIME.includes(match[1])) {
      return sendJson(res, 400, { error: 'Dozvoljeni su samo PDF, JPG i PNG dokumenti.' });
    }
    const bytes = Buffer.from(match[2], 'base64');
    if (bytes.length > MAX_DOCUMENT_BYTES) {
      return sendJson(res, 413, { error: 'Dokument je prevelik. Odaberi datoteku do 3 MB.' });
    }
    const path = `cases/${caseId}/${safeFileName(document.filename)}`;
    try {
      const upload = await fetch(`${supabaseUrl}/storage/v1/object/documents/${path}`, {
        method: 'POST',
        headers: supabaseHeaders(supabaseKey, { 'Content-Type': match[1], 'x-upsert': 'false' }),
        body: bytes
      });
      if (!upload.ok) return sendJson(res, 502, { error: 'Dokument nije spremljen. Pokušaj ponovo.' });
    } catch {
      return sendJson(res, 502, { error: 'Dokument nije spremljen. Pokušaj ponovo.' });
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
    if (!insert.ok) return sendJson(res, 502, { error: 'Upit nije spremljen. Pokušaj ponovo.' });
  } catch {
    return sendJson(res, 502, { error: 'Upit nije spremljen. Pokušaj ponovo.' });
  }

  await notifyTelegram(
    `Novi BalkanCZ upit\n\nIme: ${record.name || '-'}\nE-mail: ${record.email}\nTelefon: ${record.phone || '-'}\nProblem: ${record.problem || '-'}\nDokument: ${record.document_name || 'nema'}\n\n${record.description || ''}`.slice(0, 3900)
  );

  return sendJson(res, 200, { ok: true, message: 'Primili smo tvoj upit. Javićemo ti se na e-mail.' });
};
