// Supported interface languages (same order as the language menu on the site).
// Older rows use 'exyu' (shared HR/BS/SR text); new requests store the exact language.
const LANGUAGES = ['sr', 'bs', 'hr', 'mk', 'ro', 'uk', 'cs', 'en'];

function normalizeLanguage(value) {
  const code = String(value || '').toLowerCase();
  if (LANGUAGES.includes(code)) return code;
  if (code === 'exyu') return 'hr';
  return 'hr';
}

module.exports = { LANGUAGES, normalizeLanguage };
