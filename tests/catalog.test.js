// Katalog „Vize i boravak": cjelovitost, cijene s „od", jezici, bez duplikata.
const test = require('node:test');
const assert = require('node:assert/strict');
const K = require('../catalog.js');
const plain = text => text.replace(/\u00a0/g, ' ');

test('catalog: 120 unique services in 10 categories, no duplicate ids', () => {
  assert.equal(K.categories.length, 10);
  assert.equal(K.services.length, 120);
  assert.equal(new Set(K.services.map(s => s.id)).size, 120);
  const rows = K.categories.reduce((sum, c) => sum + K.inCategory(c.id).length, 0);
  assert.equal(rows, 131);
});

test('catalog: every service and category has text in all 7 languages', () => {
  for (const s of K.services) for (const l of K.languages) assert.ok(K.name(s, l), `${s.id} ${l}`);
  for (const c of K.categories) for (const l of K.languages) assert.ok(c.title[l], `${c.id} ${l}`);
  for (const key of Object.keys(K.ui)) {
    const value = K.ui[key];
    for (const item of Array.isArray(value) ? value : [value]) for (const l of K.languages) assert.ok(item[l], `${key} ${l}`);
  }
  assert.equal(K.ui.terms.length, 8);
});

test('catalog: services in several categories are one record; every category id exists', () => {
  const ids = new Set(K.categories.map(c => c.id));
  for (const s of K.services) for (const c of s.categories) assert.ok(ids.has(c), s.id);
  const multi = K.services.filter(s => s.categories.length > 1);
  assert.equal(multi.length, 11);
  for (const s of multi) assert.ok(s.categories.includes('c9'));
});

test('catalog: paid prices start with "from" in every language, free assessment has none', () => {
  const fromWord = { hr: 'od', sr: 'od', bs: 'od', mk: 'од', ro: 'de la', uk: 'від', cs: 'od', en: 'from' };
  for (const s of K.services) {
    for (const l of K.languages) {
      const text = K.priceText(s.price, l);
      if (s.price.type === 'from') assert.ok(text.startsWith(fromWord[l] + ' '), `${s.id} ${l}: ${text}`);
      else assert.ok(!text.startsWith(fromWord[l] + ' '), `${s.id} ${l}: ${text}`);
    }
  }
  assert.equal(K.priceText(K.find('i-free').price, 'hr'), 'Besplatno');
  assert.equal(plain(K.priceText(K.find('o-assistance').price, 'hr')), 'od 1.500 Kč + putni troškovi');
  assert.equal(plain(K.priceText(K.find('o-assistance').price, 'en')), 'from 1,500 Kč + travel costs');
  assert.equal(K.priceText(K.find('o-other').price, 'hr'), 'Prema dogovoru');
});

test('catalog: business services are only in c10, no ID-card or passport services', () => {
  for (const s of K.services) assert.equal(s.audience === 'business', s.categories.length === 1 && s.categories[0] === 'c10');
  assert.equal(K.inCategory('c10').length, 15);
  for (const s of K.services) assert.doesNotMatch(K.name(s, 'hr'), /osobn[aeu] iskaznic|putovnic/i);
});

test('catalog: the "other additional help" category links existing services (same ids, same price)', () => {
  const linked = K.inCategory('c9').filter(s => s.categories.length > 1);
  assert.equal(linked.length, 11);
  assert.equal(new Set(K.inCategory('c9').map(s => s.id)).size, 13);
});
