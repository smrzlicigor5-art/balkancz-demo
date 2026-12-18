// Evidencija privola (tablica public.consents; pisanje samo s poslužitelja).
// Minimizacija: zapisuju se samo vrsta, verzija teksta, ishod, izvor (npr. "case:<id>") i vrijeme (created_at).
// Ne zapisuju se IP adresa, preglednik ni sadržaj dokumenta. Pravna osnova za posebne kategorije: čl. 9. st. 2. t. (a) GDPR (izričita privola).
// Datoteke s "_" u /api nisu zasebne funkcije na Vercelu.
const { rest, deleteDocument, UUID_RE } = require('./_db');
const { audit } = require('./_audit');
const SITE = require('../site.config.js');

const KINDS = { special_category: 'special_category' };

function currentVersion(kind) {
  const version = SITE.consents?.[kind]?.version;
  return typeof version === 'string' && version && version.length <= 40 ? version : null;
}

// Zapis je idempotentan: ponovljeni zahtjev (isti korisnik, vrsta, izvor, verzija) ne stvara drugi red.
// Vraća { ok: true } ili { ok: false, code } - pozivatelj mora odbiti obradu dokumenta ako zapis nije spremljen.
async function recordConsent({ userId, kind, source }) {
  const version = currentVersion(kind);
  if (!KINDS[kind] || !version || !userId || typeof source !== 'string' || source.length > 60) return { ok: false, code: 'consent_config' };
  const find = await rest(`consents?select=id&user_id=eq.${encodeURIComponent(userId)}&kind=eq.${kind}&source=eq.${encodeURIComponent(source)}&version=eq.${encodeURIComponent(version)}&granted=eq.true&limit=1`, { as: 'service' });
  if (!find.ok) return { ok: false, code: 'consent_unavailable' };
  if (Array.isArray(find.data) && find.data.length) return { ok: true, duplicate: true, version };
  const insert = await rest('consents', { as: 'service', method: 'POST', body: { user_id: userId, kind, version, granted: true, source }, prefer: 'return=minimal' });
  if (!insert.ok) return { ok: false, code: 'consent_unavailable' };
  return { ok: true, version };
}

function safePath(path, userId) {
  if (typeof path !== 'string' || !path || path.length > 500) return false;
  const segments = path.split('/');
  if (segments.some(segment => !segment || segment === '.' || segment === '..')) return false;
  return path.startsWith(`users/${userId}/`) || /^(cases|orders)\//.test(path);
}

// Povlačenje privole (čl. 7. st. 3. GDPR-a). Redoslijed je važan:
// 1) zapis o povlačenju (granted=false) - raniji zapisi o davanju privole NIKAD se ne brišu, oni su dokaz da je privola bila dana;
// 2) zaustavljanje obrade koja se temelji na privoli: dokumenti korisnika brišu se iz spremišta i iz zapisa upita i narudžbi
//    (ostaju ime stavke, status i tekst koji je korisnik sam upisao jer se oni obrađuju radi ugovora/zahtjeva);
// 3) evidencija u audit_log (bez sadržaja).
// Operacija je ponovljiva: ako korak 2 ne uspije, zapis iz koraka 1 ostaje, a ponovni poziv dovršava brisanje bez novog zapisa.
async function withdrawConsent({ userId, kind = 'special_category', actor = null, via = 'account' }) {
  if (!KINDS[kind] || !UUID_RE.test(String(userId || '')) || !['account', 'admin'].includes(via)) return { ok: false, code: 'consent_config' };
  const last = await rest(`consents?select=granted,version&user_id=eq.${userId}&kind=eq.${kind}&order=created_at.desc&limit=1`, { as: 'service' });
  if (!last.ok) return { ok: false, code: 'consent_unavailable' };
  const latest = Array.isArray(last.data) ? last.data[0] : null;
  let recorded = false;
  if (!(latest && latest.granted === false)) {
    const version = (latest && typeof latest.version === 'string' && latest.version) || currentVersion(kind);
    if (!version) return { ok: false, code: 'consent_config' };
    const insert = await rest('consents', { as: 'service', method: 'POST', body: { user_id: userId, kind, version, granted: false, source: `withdrawal:${via}` }, prefer: 'return=minimal' });
    if (!insert.ok) return { ok: false, code: 'consent_unavailable' };
    recorded = true;
  }
  let removed = 0;
  for (const table of ['cases', 'orders']) {
    const rows = await rest(`${table}?select=id,document_path&user_id=eq.${userId}&document_path=not.is.null`, { as: 'service' });
    if (!rows.ok) return { ok: false, code: 'database', recorded, files_removed: removed };
    for (const row of rows.data || []) {
      if (!safePath(row.document_path, userId)) return { ok: false, code: 'bad_path', recorded, files_removed: removed };
      if (!await deleteDocument(row.document_path)) return { ok: false, code: 'storage', recorded, files_removed: removed };
      const cleared = await rest(`${table}?id=eq.${row.id}`, { as: 'service', method: 'PATCH', prefer: 'return=minimal', body: { document_path: null, document_name: null, document_mime: null, document_size: null } });
      if (!cleared.ok) return { ok: false, code: 'database', recorded, files_removed: removed };
      removed += 1;
    }
  }
  await audit(actor || { id: userId }, 'consent_withdrawn', 'user', userId, { kind, via, files_removed: removed, recorded });
  return { ok: true, recorded, files_removed: removed };
}

module.exports = { recordConsent, withdrawConsent, currentVersion, KINDS };
