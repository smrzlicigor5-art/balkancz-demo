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
