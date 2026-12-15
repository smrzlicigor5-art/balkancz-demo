// Bankovni QR (SPD) i uparivanje uplata po izvodu. Svi brojevi računa u testu su izmišljeni/testni.
const test = require('node:test');
const assert = require('node:assert/strict');
const Q = require('../api/_qr');

const IBAN = 'CZ6508000000192000145399'; // službeni primjer iz SPD/IBAN dokumentacije

test('iban: valid examples pass, typos and wrong checks fail', () => {
  assert.equal(Q.validIban(IBAN), true);
  assert.equal(Q.validIban('cz65 0800 0000 1920 0014 5399'), true);
  assert.equal(Q.validIban('CZ6508000000192000145398'), false);
  assert.equal(Q.validIban('CZ65'), false);
  assert.equal(Q.validIban(''), false);
  assert.equal(Q.validIban('CZ65080000001920001453991234567890123456789'), false);
});

test('spd: exact string, amount from integers, text sanitised, separator removed', () => {
  assert.equal(Q.spdString({ iban: IBAN, amountMinor: 49000, vs: 1234567890, message: 'Objašnjenje platne liste' }), 'SPD*1.0*ACC:CZ6508000000192000145399*AM:490.00*CC:CZK*MSG:OBJASNJENJE PLATNE LISTE*X-VS:1234567890');
  assert.equal(Q.spdString({ iban: IBAN, amountMinor: 1005, vs: 7, message: 'a*b' }), 'SPD*1.0*ACC:CZ6508000000192000145399*AM:10.05*CC:CZK*MSG:AB*X-VS:7');
  assert.equal(Q.spdString({ iban: IBAN, amountMinor: 1000, vs: 7 }).includes('MSG'), false);
  assert.throws(() => Q.spdString({ iban: 'CZ00', amountMinor: 100, vs: 1 }));
  assert.throws(() => Q.spdString({ iban: IBAN, amountMinor: 0, vs: 1 }));
  assert.throws(() => Q.spdString({ iban: IBAN, amountMinor: 10.5, vs: 1 }));
  assert.throws(() => Q.spdString({ iban: IBAN, amountMinor: 100, vs: '12345678901' }));
  assert.throws(() => Q.spdString({ iban: IBAN, amountMinor: 100, vs: '0123' }));
});

test('amounts: Czech and English number formats become exact integers', () => {
  const cases = { '490,00': 49000, '1 234,56': 123456, '1.234,56': 123456, '1234.56': 123456, '1,234.56': 123456, '10': 1000, '-50,00': -5000, '0,5': 50, '490,00 CZK': 49000, '1.234': 123400 };
  for (const [text, minor] of Object.entries(cases)) assert.equal(Q.parseAmountMinor(text), minor, text);
  for (const bad of ['', 'abc', '12,345,67x']) assert.equal(Q.parseAmountMinor(bad), null, bad);
});

test('statement: columns by name, leading zeros removed, unparsable rows counted, other columns never read', () => {
  const csv = '﻿Datum;Castka;Mena;Variabilni symbol;Protistrana\n14.12.2026;490,00;CZK;0000012345;Jmeno Prijmeni\n14.12.2026;-50,00;CZK;;Poplatek\nx;y;CZK;1;?\n2026-12-15;1 000,00;CZK;777;Test';
  const { rows, skipped } = Q.parseStatement(csv, { date: 'Datum', amount: 'Castka', currency: 'Mena', vs: 'Variabilni symbol' });
  assert.equal(skipped, 1);
  assert.deepEqual(rows[0], { date: '2026-12-14', amount_minor: 49000, vs: '12345', currency: 'CZK' });
  assert.deepEqual(Object.keys(rows[0]).sort(), ['amount_minor', 'currency', 'date', 'vs']);
  assert.equal(rows[2].date, '2026-12-15');
  assert.throws(() => Q.parseStatement(csv, { date: 'Datum', amount: 'Nope', vs: 'Variabilni symbol' }), /missing column/);
});

test('matching: only exact credits with the right symbol confirm; everything else goes to review', () => {
  const payments = [
    { id: 'p1', variable_symbol: 12345, amount_minor: 49000, currency: 'CZK', status: 'pending' },
    { id: 'p2', variable_symbol: 222, amount_minor: 10000, currency: 'CZK', status: 'pending' },
    { id: 'p3', variable_symbol: 333, amount_minor: 10000, currency: 'CZK', status: 'paid' },
    { id: 'p4', variable_symbol: 444, amount_minor: 10000, currency: 'CZK', status: 'pending' }
  ];
  const rows = [
    { date: '2026-12-14', amount_minor: 49000, vs: '12345', currency: 'CZK' },
    { date: '2026-12-14', amount_minor: 9999, vs: '222', currency: 'CZK' },
    { date: '2026-12-14', amount_minor: 10000, vs: '333', currency: 'CZK' },
    { date: '2026-12-14', amount_minor: 10000, vs: '999', currency: 'CZK' },
    { date: '2026-12-14', amount_minor: -10000, vs: '444', currency: 'CZK' },
    { date: '2026-12-14', amount_minor: 10000, vs: '444', currency: 'EUR' },
    { date: '2026-12-15', amount_minor: 49000, vs: '12345', currency: 'CZK' }
  ];
  const { confirmed, review } = Q.matchStatement(rows, payments);
  assert.deepEqual(confirmed.map(item => item.payment_id), ['p1']);
  assert.deepEqual(review.map(item => item.reason), ['amount_mismatch', 'not_pending', 'unknown_symbol', 'amount_mismatch', 'duplicate_row']);
});
