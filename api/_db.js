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
    if (response.ok) return { ok: true, path };
    const detail = await response.text().catch(() => '');
    // The same submission retried: the file is already there.
    if (response.status === 409 || /duplicate|already exists/i.test(detail)) return { ok: true, path };
    console.error('storage upload failed', response.status, detail.slice(0, 200));
    return { ok: false, status: response.status };
  } catch (error) {
    console.error('storage request error', error?.name || 'unknown');
    return { ok: false, status: 0 };
  }
}

function matchesMagic(mime, bytes) {
  if (mime === 'application/pdf') return bytes.slice(0, 5).toString('latin1') === '%PDF-';
  if (mime === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/png') return bytes.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  return false;
}

function parseDocument(document) {
  if (!document?.data_url) return { none: true };
  const match = /^data:([^;]+);base64,(.+)$/.exec(document.data_url);
  if (!match || !ALLOWED_MIME.includes(match[1])) return { error: 'file_type' };
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length > MAX_DOCUMENT_BYTES) return { error: 'file_size' };
  // The declared type must match the file's real content (magic bytes), not only its name.
  if (!matchesMagic(match[1], bytes)) return { error: 'file_type' };
  return { mime: match[1], bytes, filename: String(document.filename || 'dokument') };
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

// Portal settings from the database (admin panel). Public, non-secret values only; cached briefly.
let settingsCache = { at: 0, value: null };
async function loadSettings() {
  if (settingsCache.value && Date.now() - settingsCache.at < 30000) return settingsCache.value;
  const value = {};
  try {
    const result = await rest('site_settings?select=key,value', { as: env().service ? 'service' : 'anon' });
    if (result.ok && Array.isArray(result.data)) for (const row of result.data) value[row.key] = row.value;
  } catch {}
  settingsCache = { at: Date.now(), value };
  return value;
}
function resetSettingsCache() { settingsCache = { at: 0, value: null }; }

// Returns true when the request may continue. Fails open if the database is unreachable,
// so a database hiccup does not block every user; every refusal is logged.
async function rateLimit(key, limit, windowSeconds) {
  if (!env().service) return true;
  try {
    const result = await rest('rpc/hit_rate_limit', { as: 'service', method: 'POST', body: { p_key: String(key).slice(0, 200), p_limit: limit, p_window_seconds: windowSeconds } });
    if (result.ok && result.data === false) { console.warn('rate limit hit', String(key).split(':')[0]); return false; }
    return true;
  } catch {
    return true;
  }
}

async function audit(actor, action, targetType, targetId, details) {
  if (!env().service) return;
  try {
    await rest('audit_log', { as: 'service', method: 'POST', prefer: 'return=minimal', body: {
      actor_id: actor?.id || null, actor_email: actor?.email || null, action: String(action).slice(0, 80),
      target_type: targetType || null, target_id: targetId ? String(targetId).slice(0, 120) : null, details: details || null
    } });
  } catch {}
}

async function storageRemove(paths) {
  const list = (paths || []).filter(Boolean);
  if (!list.length || !env().service) return true;
  const { url, service } = env();
  const response = await fetch(`${url}/storage/v1/object/documents`, {
    method: 'DELETE', headers: { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: list })
  }).catch(() => null);
  return Boolean(response && response.ok);
}

async function signedUrl(path, seconds = 600) {
  const { url, service } = env();
  const response = await fetch(`${url}/storage/v1/object/sign/documents/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST',
    headers: { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresIn: seconds })
  }).catch(() => null);
  if (!response || !response.ok) return null;
  const data = await response.json().catch(() => null);
  const signed = data?.signedURL || data?.signedUrl;
  if (!signed) return null;
  return /^https?:/i.test(signed) ? signed : `${url}/storage/v1${signed.startsWith('/') ? '' : '/'}${signed}`;
}

// Service prices: the admin panel (site_settings.services) overrides site.config.js.
function servicePrice(serviceId, settings) {
  const entry = { ...(SITE.services?.[serviceId] || {}), ...((settings && settings.services && settings.services[serviceId]) || {}) };
  if (!SITE.services?.[serviceId] && !(settings && settings.services && settings.services[serviceId])) return null;
  if (!entry) return null;
  if (Number.isInteger(entry.price)) return { price: entry.price, isDemo: false };
  if (Number.isInteger(entry.demoPrice)) return { price: entry.demoPrice, isDemo: true };
  return null;
}

module.exports = {
  SITE, UUID_RE, env, rest, uploadDocument, parseDocument, safeFileName, clip, reference,
  paymentsMode, servicePrice, loadSettings, resetSettingsCache, rateLimit, audit, storageRemove, signedUrl, matchesMagic
};
