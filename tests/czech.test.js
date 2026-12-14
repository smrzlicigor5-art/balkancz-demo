const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const load = code => {
  const sandbox = { window: {} };
  new Function('window', fs.readFileSync(path.join(__dirname, '..', 'i18n', `${code}.js`), 'utf8'))(sandbox.window);
  return sandbox.window.I18N[code];
};
const placeholders = text => (String(text).match(/\{[a-zA-Z]+\}/g) || []).sort().join(',');

test('cs dictionary has exactly the keys of en and the same placeholders', () => {
  const en = load('en');
  const cs = load('cs');
  assert.deepEqual(Object.keys(en).filter(k => !(k in cs)), []);
  assert.deepEqual(Object.keys(cs).filter(k => !(k in en)), []);
  for (const key of Object.keys(en)) {
    assert.equal(placeholders(cs[key]), placeholders(en[key]), key);
    assert.ok(String(cs[key]).trim().length > 0, `empty: ${key}`);
  }
});

test('cs dictionary has no untranslated English values except names, codes and identical short terms', () => {
  const en = load('en');
  const cs = load('cs');
  const same = Object.keys(en).filter(k => cs[k] === en[k] && en[k].length > 25);
  assert.deepEqual(same, []);
});

test('catalog: every name, category and ui text has Czech; prices use Czech format', () => {
  const catalog = require('../catalog.js');
  assert.ok(catalog.languages.includes('cs'));
  const missing = [];
  const walk = (node, p) => {
    if (Array.isArray(node)) return node.forEach((x, i) => walk(x, `${p}.${i}`));
    if (node && typeof node === 'object') {
      if ('hr' in node && 'en' in node) { if (!node.cs) missing.push(p); return; }
      for (const k of Object.keys(node)) walk(node[k], `${p}.${k}`);
    }
  };
  walk(catalog, '');
  assert.deepEqual(missing, []);
  const tourist = catalog.find('s-tourist');
  assert.equal(catalog.priceText(tourist.price, 'cs').replace(/ /g, ' '), 'od 1 490 Kč');
  assert.equal(catalog.name(tourist, 'cs'), 'Turistické vízum');
});

test('templates: UI, fields and items have Czech text', () => {
  const T = require('../templates.js');
  assert.ok(T.LANGS.includes('cs'));
  const missing = [];
  const seen = new Set();
  const walk = (node, p) => {
    if (!node || typeof node !== 'object' || seen.has(node)) return;
    seen.add(node);
    if ('sr' in node && 'en' in node) { if (!node.cs) missing.push(p); return; }
    for (const k of Object.keys(node)) if (typeof node[k] !== 'function') walk(node[k], p ? `${p}.${k}` : k);
  };
  walk({ ui: T.ui, groups: T.groups, roles: T.roles, fields: T.fields, items: T.items }, '');
  assert.deepEqual(missing, []);
});

test('site config service labels and e-mails know Czech', () => {
  const SITE = require('../site.config.js');
  for (const row of SITE.demoPrices) assert.ok(row.cs, row.id);
  const { normalizeLanguage } = require('../api/_lang.js');
  assert.equal(normalizeLanguage('cs'), 'cs');
  const src = fs.readFileSync(path.join(__dirname, '..', 'api', '_notify.js'), 'utf8');
  assert.equal((src.match(/^ {4}cs: /gm) || []).length, 6);
});

test('index.html registers Czech everywhere a language list exists', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /<script src="\/i18n\/cs\.js"><\/script>/);
  assert.match(html, /code: 'cs', label: 'CS', name: 'Čeština', html: 'cs'/);
  assert.match(html, /DICT_LANGS = \['sr', 'bs', 'mk', 'uk', 'cs', 'en'\]/);
  assert.match(html, /cs: 'cz'/);
  assert.match(html, /"cs": \[\n/); // HOME_QUICK
  assert.match(html, /"cs":\["Odpověď"/); // CASE_REPLY_LABELS
  assert.match(html, /"cs": \{"title": "Moje údaje"/); // DATA_LABELS
  const uiLines = html.split('\n').filter(l => /^\s{6}\w+: \{ sr: /.test(l));
  assert.ok(uiLines.length >= 11);
  for (const line of uiLines) assert.match(line, /cs: '/);
});

test('migration adds cs to every language check', () => {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'supabase', 'migrations', '20261214140000_language_czech.sql'), 'utf8');
  for (const table of ['cases', 'orders', 'data_requests', 'profiles', 'content_overrides']) assert.ok(sql.includes(`'${table}'`), table);
  assert.match(sql, /handle_new_user/);
});
