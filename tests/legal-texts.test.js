// Ciljani testovi za pravne tekstove (faza 9): katalog, jezici, isključeni AI i naplata, opseg usluga.
// Ne provjeravaju pravnu ispravnost, nego da se dogovorene zaštite nehotice ne izgube.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const catalog = require(path.join(root, 'catalog.js'));
const SITE = require(path.join(root, 'site.config.js'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const LANGS = ['hr', 'sr', 'bs', 'mk', 'ro', 'uk', 'cs', 'en'];
const I18N_LANGS = ['sr', 'bs', 'mk', 'uk', 'cs', 'en'];

function loadI18n(lang) {
  const w = {};
  new Function('window', fs.readFileSync(path.join(root, 'i18n', lang + '.js'), 'utf8'))(w);
  return w.I18N[lang];
}

test('katalog: 120 usluga, jedinstveni ID-jevi, svaka ima cijenu i kategoriju', () => {
  assert.equal(catalog.services.length, 120);
  assert.equal(new Set(catalog.services.map(s => s.id)).size, 120);
  for (const s of catalog.services) {
    assert.ok(s.price && s.price.type, 'cijena: ' + s.id);
    assert.ok(Array.isArray(s.categories) && s.categories.length, 'kategorija: ' + s.id);
  }
});

test('AI asistent je isključen', () => {
  assert.equal(SITE.features.chat, false);
});

test('naplata: bez DEMO_PAYMENTS i preview okoline način je uvijek "off"', () => {
  const keep = { d: process.env.DEMO_PAYMENTS, v: process.env.VERCEL_ENV };
  try {
    delete require.cache[require.resolve('../api/_db.js')];
    process.env.DEMO_PAYMENTS = '1'; process.env.VERCEL_ENV = 'production';
    assert.equal(require('../api/_db.js').paymentsMode(), 'off');
    delete process.env.DEMO_PAYMENTS; process.env.VERCEL_ENV = 'preview';
    assert.equal(require('../api/_db.js').paymentsMode(), 'off');
  } finally {
    for (const [k, v] of [['DEMO_PAYMENTS', keep.d], ['VERCEL_ENV', keep.v]]) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
});

test('uvjeti cjenika: 9 točaka u svih 8 jezika, zadnja je o procjeni uvjeta', () => {
  assert.equal(catalog.ui.terms.length, 9);
  for (const l of LANGS) {
    assert.ok(String(catalog.ui.terms[8][l] || '').length > 40, 'terms[8] ' + l);
    assert.ok(String(catalog.ui.terms[1][l] || '').length > 20, 'terms[1] ' + l);
  }
});

test('besplatna usluga (br. 92) je informativno objašnjenje, ostaje besplatna', () => {
  const s = catalog.services.find(x => x.id === 'i-free');
  assert.deepEqual(s.price, { type: 'free' });
  for (const l of LANGS) assert.ok(!/proc[je]n|posouzen|assess|evaluar|оцінк|проценк/i.test(String(s.name[l] || s.name.exyu || '')), 'naziv ' + l);
});

test('i18n: isti ključevi u svih 6 jezika, bez praznih vrijednosti', () => {
  const base = loadI18n('cs'); const keys = Object.keys(base).sort();
  for (const l of I18N_LANGS) {
    const d = loadI18n(l);
    assert.deepEqual(Object.keys(d).sort(), keys, l);
    for (const k of keys) assert.ok(String(d[k]).trim(), l + ' ' + k);
  }
});

test('ključni ugovorni i naslovni tekstovi više ne obećavaju "procjenu/analizu"', () => {
  const keys = ['copy|hero.sub', 'copy|home.primary', 'copy|form.title', 'copy|form.submit', 'copy|form.consent', 'copy|problems.cta', 'copy|terms.sections.2.title', 'copy|privacy.sections.3.p'];
  const bad = {
    sr: /procen|analiz/i, bs: /procjen|analiz/i, mk: /проценк|анализ/i, uk: /оцінк|аналіз/i,
    cs: /posouzení|analýz|posudek/i, en: /assessment|analysis|evaluation/i,
  };
  for (const l of I18N_LANGS) {
    const d = loadI18n(l);
    for (const k of keys) if (k in d) assert.ok(!bad[l].test(d[k]), l + ' ' + k + ': ' + d[k]);
  }
});

test('index.html: hrvatski i rumunjski Uvjeti imaju svih 13 točaka; nema "procjena dopisa"', () => {
  const n13 = html.match(/title: '13\. /g) || [];
  assert.equal(n13.length, 2, 'točka 13 u hr i ro');
  assert.ok(!/Prva procjena dopisa|Prima evaluare/i.test(html));
  assert.ok(!/Pošalji dopis na procjenu|Trimite scrisoarea pentru evaluare/i.test(html));
});

test('fiktivni cjenik: nazivi "prijevod odgovora" i "administrativna pomoć OSVČ" u 8 jezika, cijene netaknute', () => {
  const by = Object.fromEntries(SITE.demoPrices.map(p => [p.id, p]));
  assert.equal(by.reply.price, '250–400 Kč');
  assert.equal(by.osvc.price, '800–1.500 Kč');
  for (const l of ['exyu', 'sr', 'bs', 'mk', 'ro', 'uk', 'cs', 'en']) {
    assert.ok(by.reply[l] && by.osvc[l], l);
    assert.ok(!/priprema odgovora|Preparing a reply|Příprava odpovědi/i.test(by.reply[l]), 'reply ' + l);
    assert.ok(!/pokretanju OSVČ|starting as OSVČ|zahájením OSVČ/i.test(by.osvc[l]), 'osvc ' + l);
  }
});

test('docs/legal-service-scopes.md: svih 120 usluga, 8 stupaca, nijedna prazna ćelija', () => {
  const t = fs.readFileSync(path.join(root, 'docs', 'legal-service-scopes.md'), 'utf8');
  const rows = t.split('\n').filter(l => /^\|\s*\d+\s*\|/.test(l)).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(x => x.trim()));
  assert.equal(rows.length, 120);
  assert.deepEqual(rows.map(r => +r[0]), Array.from({ length: 120 }, (_, i) => i + 1));
  for (const r of rows) {
    assert.equal(r.length, 8, 'stupci u retku ' + r[0]);
    r.forEach((c, i) => assert.ok(c && c !== '—', 'prazno: usluga ' + r[0] + ' stupac ' + i));
  }
  const names = catalog.services.map(s => s.name.exyu || s.name.hr);
  rows.forEach((r, i) => assert.equal(r[1], names[i], 'naziv usluge ' + r[0]));
});
