// Promjena imena brenda: skripta pokriva sve datoteke s imenom, a logo dolazi iz konfiguracije.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { plan, FILES } = require('../scripts/rebrand.js');
const root = path.join(__dirname, '..');

test('brand: logo is not hard-coded in the page', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.equal(html.includes('Balkan<span'), false);
  assert.match(html, /SITE\.brandMark/);
  assert.deepEqual(require('../site.config.js').brandMark, ['Balkanis', '']);
});

test('brand: dry run touches every file that names the brand and the host, changes nothing on disk', () => {
  const before = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const changes = plan({ name: 'ZZBrand', mark: ['ZZ', 'Brand'], host: 'zz.example.eu' });
  const files = changes.map(change => change.file);
  for (const expected of ['index.html', 'site.config.js', 'api/_notify.js', 'i18n/en.js', 'catalog.js']) assert.ok(files.includes(expected), expected);
  for (const change of changes) assert.equal(change.text.includes(require('../site.config.js').brand), false, change.file);
  assert.match(changes.find(change => change.file === 'site.config.js').text, /brandMark: \['ZZ', 'Brand'\]/);
  assert.equal(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), before);
  assert.ok(FILES.length > 10);
});

test('brand: no file outside the rebrand list contains the brand text', () => {
  const skip = new Set(['node_modules', '.git', 'docs', 'tests', 'scripts', 'supabase']);
  const listed = new Set(FILES);
  const stray = [];
  const walk = dir => { for (const name of fs.readdirSync(dir)) { if (skip.has(name)) continue; const full = path.join(dir, name); const rel = path.relative(root, full); if (fs.statSync(full).isDirectory()) walk(full); else if (/\.(js|html|md|json|txt)$/.test(name) && !listed.has(rel) && fs.readFileSync(full, 'utf8').includes('BalkanCZ')) stray.push(rel); } };
  walk(root);
  assert.deepEqual(stray.filter(file => !/^(package-lock\.json|MAKE_SETUP\.md)$/.test(file)), []);
});
