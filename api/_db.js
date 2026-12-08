// Shared server helpers: Supabase REST/Storage calls, payment mode and service prices.
// Files starting with "_" in /api are not deployed as separate functions on Vercel.
const SITE = require('../site.config.js');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_DOCUMENT_BYTES = 3 * 1024 * 1024;
const ALLOWED_MIME = ['application/pdf', 'image/jpeg', 'image/png'];

function env() {
  return {
    url: process.env.SUPABASE_URL || '',
    anon: process.env.SUPABASE_PUBLISHABLE_KEY || '',
    service: process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  };
}

// `as`: 'anon' | 'service' | a user access token.
function headersFor(as, extra = {}) {
  const { anon, service } = env();
  if (as === 'service') return { apikey: service, Authorization: `Bearer ${service}`, ...extra };
  if (as === 'anon') return { apikey: anon, Authorization: `Bearer ${anon}`, ...extra };
  return { apikey: anon, Authorization: `Bearer ${as}`, ...extra };
}

async function rest(path, { as = 'anon', method = 'GET', body, prefer } = {}) {
  const headers = headersFor(as, body !== undefined ? { 'Content-Type': 'application/json' } : {});
  if (prefer) headers.Prefer = prefer;
  const response = await fetch(`${env().url}/rest/v1/${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  const text = await response.text().catch(() => '');
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  return { status: response.status, ok: response.ok, data, text };
}

// Uploads a private document. Returns { ok, path } or { ok: false, status }.
async function uploadDocument(path, mime, bytes, as) {
  try {
    const response = await fetch(`${env().url}/storage/v1/object/documents/${path}`, {
      method: 'POST',
      headers: headersFor(as, { 'Content-Type': mime, 'x-upsert': 'false' }),
      body: bytes
    });
    if (response.ok) return { ok: true, path, created: true };
    const detail = await response.text().catch(() => '');
    // The same submission retried: the file is already there.
    if (response.status === 409 || /duplicate|already exists/i.test(detail)) return { ok: true, path, created: false };
    console.error('storage upload failed', response.status);
    return { ok: false, status: response.status };
  } catch (error) {
    console.error('storage request error', error?.name || 'unknown');
    return { ok: false, status: 0 };
  }
}

async function deleteDocument(path) {
  try {
    const response = await fetch(env().url+'/storage/v1/object/documents', {method:'DELETE',headers:headersFor('service',{'Content-Type':'application/json'}),body:JSON.stringify({prefixes:[path]})});
    return response.ok;
  } catch { return false; }
}

function parseDocument(document) {
  if (document == null) return { none: true };
  if (typeof document.data_url !== 'string' || !document.data_url) return { error: 'file_type' };
  const match = /^data:([^;]+);base64,(.+)$/.exec(document.data_url);
  if (!match || !ALLOWED_MIME.includes(match[1])) return { error: 'file_type' };
  if (match[2].length > Math.ceil(MAX_DOCUMENT_BYTES / 3) * 4) return { error: 'file_size' };
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(match[2])) return { error: 'file_type' };
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length > MAX_DOCUMENT_BYTES) return { error: 'file_size' };
  const mime = match[1];
  const signatures = { 'application/pdf': Buffer.from('%PDF-'), 'image/jpeg': Buffer.from([0xff,0xd8,0xff]), 'image/png': Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]) };
  const signature = signatures[mime];
  if (bytes.length <= signature.length || !bytes.subarray(0, signature.length).equals(signature)) return { error: 'file_type' };
  const filename = String(document.filename || 'dokument');
  const ext = /\.([^.\/\\]+)$/.exec(filename)?.[1]?.toLowerCase();
  const extensions = { 'application/pdf':['pdf'], 'image/jpeg':['jpg','jpeg'], 'image/png':['png'] };
  if ((document.mime_type && document.mime_type !== mime) || (ext && !extensions[mime].includes(ext))) return { error: 'file_type' };
  const safeExt = extensions[mime][0];
  return { mime, bytes, filename: ext ? filename : filename + '.' + safeExt };
}

function safeFileName(name) {
  const cleaned = String(name || 'dokument')
    .normalize('NFKD')
    .replace(/[^\w.\-]+/g, '_')
    .replace(/_+/g, '_')
    .slice(-120);
  return cleaned || 'dokument';
}

function clip(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function reference(id) {
  return String(id).slice(0, 8).toUpperCase();
}

// Payment confirmation without a payment provider is allowed only in the server-controlled
// demo mode, and only on Vercel Preview deployments. Production never runs in demo mode.
// A live provider is not connected yet; when it is, "paid" must come from its server-side
// confirmation (webhook), never from the browser.
function paymentsMode() {
  if (process.env.DEMO_PAYMENTS === '1' && process.env.VERCEL_ENV === 'preview') return 'demo';
  return 'off';
}

function servicePrice(serviceId) {
  const entry = SITE.services?.[serviceId];
  if (!entry) return null;
  if (Number.isInteger(entry.price)) return { price: entry.price, isDemo: false };
  if (Number.isInteger(entry.demoPrice)) return { price: entry.demoPrice, isDemo: true };
  return null;
}

module.exports = {
  SITE, UUID_RE, env, rest, uploadDocument, deleteDocument, parseDocument, safeFileName, clip, reference,
  paymentsMode, servicePrice
};
