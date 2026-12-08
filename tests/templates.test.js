// Neslužbeni predlošci: svaki ima prijevod na 7 jezika, prazan ispis s točkicama i ispravno escapiranje unosa.
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../templates.js');

test('templates: 13 items, all languages, blank and filled rendering', () => {
  assert.equal(T.items.length, 13);
  assert.deepEqual([...new Set(T.items.map(item => item.group))], ['declaration', 'sale', 'poa']);
  for (const item of T.items) {
    for (const lang of T.LANGS) {
      assert.ok(item.text.title[lang] && item.text.desc[lang], `${item.id} ${lang}`);
      for (const key of item.fields) assert.ok(T.fields[key].label[lang], `${key} ${lang}`);
    }
    const blank = T.renderHtml(item, {}, true);
    assert.match(blank, /……/);
    const values = Object.fromEntries(item.fields.map(key => [key, `Žluťoučký <b>${key}</b>`]));
    const filled = T.renderHtml(item, values, false);
    assert.doesNotMatch(filled, /……/, item.id);
    assert.doesNotMatch(filled, /<b>p1_name<\/b>/, 'user input must be escaped');
    assert.match(filled, /Žluťoučký &lt;b&gt;p1_name&lt;\/b&gt;/);
  }
});

test('templates: optional fields left empty are omitted, vehicle POA asks for a verified signature', () => {
  const sale = T.items.find(item => item.id === 'sale-used');
  assert.match(T.renderHtml(sale, { p1_name: 'A' }, false), /nejsou známy žádné vady/);
  const poa = T.items.find(item => item.id === 'poa-general');
  assert.doesNotMatch(T.renderHtml(poa, { p1_name: 'A' }, false), /na dobu do/);
  assert.match(T.renderHtml(poa, {}, true), /na dobu do/);
  assert.match(T.renderHtml(T.items.find(item => item.id === 'poa-vehicle'), {}, true), /úředně ověřen/);
});
