// P0-7: završni tekst Privatnosti u svih 8 jezika.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const LANGS = ['sr', 'bs', 'mk', 'uk', 'cs', 'en'];
function load(l) { global.window = {}; delete require.cache[require.resolve('../i18n/' + l + '.js')]; require('../i18n/' + l + '.js'); return global.window.I18N[l]; }
function inline(marker) {
  const i = html.indexOf(marker); const j = html.indexOf('] },', i);
  return [...html.slice(i, j).matchAll(/\{ h: '((?:[^'\\]|\\.)*)', p: '((?:[^'\\]|\\.)*)' \}/g)].map(m => ({ h: m[1], p: m[2] }));
}
function all() {
  const out = { hr: inline("privacy: { title: 'Privatnost'"), ro: inline("privacy: { title: 'Confidențialitate'") };
  for (const l of LANGS) { const d = load(l); out[l] = []; for (let n = 0; d['copy|privacy.sections.' + n + '.h']; n++) out[l].push({ h: d['copy|privacy.sections.' + n + '.h'], p: d['copy|privacy.sections.' + n + '.p'] }); }
  return out;
}
test('Privatnost: 11 odjeljaka u svih 8 jezika, nijedan prazan', () => {
  const t = all();
  for (const [l, secs] of Object.entries(t)) { assert.equal(secs.length, 11, l); for (const s of secs) assert.ok(s.h.trim() && s.p.trim(), l); }
});
test('Privatnost: oznake nepotvrđenih podataka {controller}, {email}, {retention} ostaju', () => {
  const t = all();
  for (const [l, secs] of Object.entries(t)) {
    assert.ok(secs[0].p.includes('{controller}'), l + ' controller');
    assert.ok(secs[7].p.includes('{retention}'), l + ' retention');
    assert.ok(secs[4].p.includes('{email}'), l + ' email (povlačenje privole)');
    assert.ok(secs[9].p.includes('{email}'), l + ' email (maloljetnici)');
  }
});
test('Privatnost: ne tvrdi da je AI ili plaćanje aktivno, navodi Resend i čl. 9. GDPR', () => {
  const t = all();
  for (const [l, secs] of Object.entries(t)) {
    const joined = secs.map(s => s.p).join(' ');
    assert.ok(/Resend/.test(joined), l + ' Resend');
    assert.ok(/9/.test(secs[4].p) && /GDPR/.test(secs[4].p), l + ' čl. 9');
    assert.ok(!/OpenAI|Make\.com|Make webhook/i.test(joined), l + ' nema AI/Make pružatelja');
    assert.ok(/localStorage/.test(secs[10].p) && /Google Fonts/.test(secs[10].p), l + ' vanjski resursi');
  }
});
test('Privatnost: nacrt-traka i datum postoje (do pravnog pregleda P0-8)', () => {
  assert.ok(/15\. 12\. 2026/.test(html.match(/privacy: \{ title: 'Privatnost'[^\n]*/)[0]));
  assert.ok(html.includes('data-testid="draft-banner"'));
});
test('index.html: odjeljci Privatnosti su odvojeni zarezima (JSX se mora prevesti)', () => {
  assert.ok(!/p: '(?:[^'\\]|\\.)*' \}\n\s*\{ h: /.test(html.slice(html.indexOf("privacy: { title: 'Privatnost'"), html.indexOf("form: { title: 'Pošalji svoj upit'"))), 'nedostaje zarez u hr');
  assert.ok(!/p: '(?:[^'\\]|\\.)*' \}\n\s*\{ h: /.test(html.slice(html.indexOf("privacy: { title: 'Confidențialitate'"), html.indexOf("form: { title: 'Trimite-ne cererea ta'"))), 'nedostaje zarez u ro');
});

// --- Faza 10c: nepotvrđene oznake nikad ne smiju završiti na javnoj stranici ---
const GROUP = { hr: 'exyu', sr: 'exyu', bs: 'exyu', mk: 'exyu', ro: 'ro' };
function renderLike(text, lang, missing, retentionMissing, site = {}) {
  const controller = [site.name || missing, site.ico && `IČO ${site.ico}`, site.address || site.city].filter(Boolean).join(', ');
  return text.replace('{controller}', controller).replace('{provider}', controller).replace(/\{email\}/g, site.email || missing)
    .replace('{retention}', site.retention?.[lang] || site.retention?.[GROUP[lang]] || retentionMissing);
}
test('javni prikaz: nijedan jezik ne prikazuje {controller}, {provider}, {email} ni {retention}, ni kad su podaci prazni', () => {
  const miss = { hr: ['[podatak će biti dopunjen]', 'x'], ro: ['[informația va fi completată]', 'x'] };
  const all8 = {};
  for (const l of ['hr', 'ro']) {
    const m = html.match(l === 'hr' ? /privacy: \{ title: 'Privatnost'[^\n]*/ : /privacy: \{ title: 'Confidențialitate'[^\n]*/)[0];
    const missing = m.match(/missing: '([^']*)'/)[1], ret = m.match(/retentionMissing: '([^']*)'/)[1];
    assert.ok(missing.trim() && ret.trim(), l);
    all8[l] = { missing, ret, secs: inline(l === 'hr' ? "privacy: { title: 'Privatnost'" : "privacy: { title: 'Confidențialitate'") };
  }
  for (const l of LANGS) {
    const d = load(l);
    const missing = d['copy|privacy.missing'], ret = d['copy|privacy.retentionMissing'];
    assert.ok(missing && missing.trim() && ret && ret.trim(), l + ' nedostaje privacy.missing/retentionMissing');
    const secs = []; for (let n = 0; d['copy|privacy.sections.' + n + '.p']; n++) secs.push({ p: d['copy|privacy.sections.' + n + '.p'] });
    all8[l] = { missing, ret, secs };
  }
  const terms = {};
  for (const l of LANGS) { const d = load(l); for (const k of Object.keys(d)) if (/^copy\|terms\.sections\.\d+\.text$/.test(k)) (terms[l] = terms[l] || []).push(d[k]); }
  for (const [l, v] of Object.entries(all8)) {
    for (const s of v.secs) {
      for (const site of [{}, { email: 'a@b.test' }]) { const out = renderLike(s.p, l, v.missing, v.ret, site); assert.ok(!/[{}]/.test(out), l + ': ostala oznaka u ' + out.slice(0, 80)); }
    }
  }
  for (const [l, arr] of Object.entries(terms)) for (const t of arr) assert.ok(!/[{}]/.test(renderLike(t, l, all8[l].missing, all8[l].ret)), l + ' uvjeti');
});
test('rok čuvanja: čita se za svih 8 jezika (po jeziku ili grupi), prazan jezik daje oznaku', () => {
  assert.ok(html.includes("SITE.retention?.[lang] || SITE.retention?.[RETENTION_GROUP[lang]]"));
  assert.ok(html.includes("RETENTION_GROUP = { hr: 'exyu', sr: 'exyu', bs: 'exyu', mk: 'exyu', ro: 'ro' }"));
  const site = { retention: { exyu: 'EX', ro: 'RO', uk: 'UK', cs: 'CS', en: 'EN' } };
  const expected = { hr: 'EX', sr: 'EX', bs: 'EX', mk: 'EX', ro: 'RO', uk: 'UK', cs: 'CS', en: 'EN' };
  for (const l of Object.keys(expected)) assert.equal(renderLike('{retention}', l, 'm', 'r', site), expected[l], l);
  for (const l of Object.keys(expected)) assert.equal(renderLike('{retention}', l, 'm', 'r', { retention: {} }), 'r', l);
  assert.equal(renderLike('{retention}', 'sr', 'm', 'r', { retention: { sr: 'SR', exyu: 'EX' } }), 'SR', 'ključ jezika ima prednost');
  const cfg = require('../site.config.js');
  for (const k of ['exyu', 'ro', 'uk', 'cs', 'en']) assert.ok(k in cfg.retention, 'config ključ ' + k);
});
