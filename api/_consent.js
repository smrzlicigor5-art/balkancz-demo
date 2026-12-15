// Evidencija privola (tablica public.consents; pisanje samo s poslužitelja).
// Minimizacija: zapisuju se samo vrsta, verzija teksta, ishod, izvor (npr. "case:<id>") i vrijeme (created_at).
// Ne zapisuju se IP adresa, preglednik ni sadržaj dokumenta. Pravna osnova za posebne kategorije: čl. 9. st. 2. t. (a) GDPR (izričita privola).
// Datoteke s "_" u /api nisu zasebne funkcije na Vercelu.
const { rest } = require('./_db');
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

module.exports = { recordConsent, currentVersion, KINDS };
