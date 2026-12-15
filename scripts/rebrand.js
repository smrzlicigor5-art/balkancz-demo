#!/usr/bin/env node
// Promjena imena brenda i/ili adrese stranice na jednom mjestu.
//   node scripts/rebrand.js --name "NovoIme" [--mark "Novo,Ime"] [--host novadomena.eu]        (probni prolaz, ništa ne mijenja)
//   node scripts/rebrand.js --name "NovoIme" [--mark "Novo,Ime"] [--host novadomena.eu] --write (mijenja datoteke)
// Zamjenjuje trenutno ime brenda (SITE.brand) u tekstovima (stranica, prijevodi, e-mailovi, predlošci, katalog) i,
// ako je zadan --host, stari host balkancz-demo.vercel.app. Ne dira e-mail adrese, nazive repozitorija ni kod.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FILES = ['index.html', 'site.config.js', 'templates.js', 'catalog.js', 'README.md', 'NASTAVAK.md', 'docs/MASTER_PLAN.md',
  ...fs.readdirSync(path.join(ROOT, 'i18n')).map(f => `i18n/${f}`), ...fs.readdirSync(path.join(ROOT, 'api')).map(f => `api/${f}`)]
  .filter(f => fs.existsSync(path.join(ROOT, f)));
const OLD_NAME = require('../site.config.js').brand; // trenutno ime brenda (zapisano u site.config.js)
const OLD_HOST = 'balkancz-demo.vercel.app';

function arg(name) { const i = process.argv.indexOf(`--${name}`); return i > -1 ? process.argv[i + 1] : null; }

function plan({ name, mark, host }) {
  const changes = [];
  for (const file of FILES) {
    const full = path.join(ROOT, file);
    let text = fs.readFileSync(full, 'utf8');
    const before = text;
    if (name) text = text.split(OLD_NAME).join(name);
    if (host) text = text.split(OLD_HOST).join(host);
    if (name && mark && file === 'site.config.js') text = text.replace(/brandMark: \[[^\]]*\]/, `brandMark: [${mark.map(part => JSON.stringify(part).replace(/^"|"$/g, "'")).join(', ')}]`);
    if (text !== before) changes.push({ file, text, count: before.split(name ? OLD_NAME : OLD_HOST).length - 1 });
  }
  return changes;
}

if (require.main === module) {
  const name = arg('name');
  const host = arg('host');
  const markArg = arg('mark');
  if (!name && !host) { console.error('Zadaj --name i/ili --host.'); process.exit(1); }
  if (name && /[<>&"`$\\]/.test(name)) { console.error('Ime sadrži nedopuštene znakove.'); process.exit(1); }
  if (host && !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) { console.error('Neispravan host.'); process.exit(1); }
  const mark = markArg ? markArg.split(',') : name ? [name, ''] : null;
  const changes = plan({ name, mark, host });
  for (const change of changes) console.log(`${change.file}: ${change.count}`);
  if (process.argv.includes('--write')) { for (const change of changes) fs.writeFileSync(path.join(ROOT, change.file), change.text); console.log('Zapisano.'); }
  else console.log('Probni prolaz (ništa nije promijenjeno). Dodaj --write za primjenu.');
}
module.exports = { plan, FILES };
