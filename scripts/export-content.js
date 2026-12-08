// Zapisuje /i18n/hr.js i /i18n/ro.js: izvorni hrvatski i rumunjski tekstovi iz src/app.jsx,
// koje uređivač prijevoda u /admin prikazuje uz izmjene. Pokreni nakon promjene teksta u src/app.jsx:
//   node scripts/export-content.js
const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'src/app.jsx'), 'utf8').split('\n');
const a = src.findIndex(l => l.includes('const FORMS_CHECKED')); const b = src.findIndex(l => l.includes('const initialLang'));
const window = { SITE: require(path.join(root, 'site.config.js')), I18N: {} };
for (const code of ['sr', 'bs', 'mk', 'uk', 'en']) new Function('window', fs.readFileSync(path.join(root, `i18n/${code}.js`), 'utf8'))(window);
const names = ['formsCatalog', 'requestTypes', 'copy', 'guideCategories', 'problems', 'experts', 'pageCopy', 'portalCards', 'filterLabels', 'legalSources'];
const data = new Function('window', 'SITE', 'navigator', src.slice(a, b).join('\n') + `\nreturn {${names.join(',')}};`)(window, window.SITE, { language: 'hr' });

// Base dictionaries for hr and ro (same flat keys as the other i18n files).
for (const [code, key] of [['hr', 'exyu'], ['ro', 'ro']]) {
  const out = {};
  const leaves = (o, pre) => { if (typeof o === 'string') { out[pre] = o; return; } if (o && typeof o === 'object') for (const k of Object.keys(o)) leaves(o[k], pre.endsWith('|') ? pre + k : `${pre}.${k}`); };
  const walk = (o, p) => { if (!o || typeof o !== 'object') return; if ('exyu' in o && 'ro' in o) { leaves(o[key], `${p}|`); return; } for (const k of Object.keys(o)) walk(o[k], p ? `${p}.${k}` : k); };
  for (const n of names) walk(data[n], n);
  for (const k of Object.keys(out)) if (/^https?:/.test(out[k])) delete out[k];
  fs.writeFileSync(path.join(root, `i18n/${code}.js`), `// BalkanCZ – izvorni tekst (${code}) za uređivač prijevoda u /admin. Generira scripts/export-content.js; stranica ga ne učitava.\nwindow.I18N = window.I18N || {};\nwindow.I18N.${code} = ${JSON.stringify(out, null, 0)};\n`);
}

