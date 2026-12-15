// Faza 5: obračun udjela – cijeli brojevi, zbroj uvijek točan, verzionirana pravila, korekcije, isplate, CSV.
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../api/_settlement');

const sum = obj => Object.values(obj).reduce((a, b) => a + b, 0);

test('rules: the proposal is valid; shares must be integers adding up to 100 %', () => {
  assert.equal(S.validateRules(S.PROPOSED_RULES_V1).ok, true);
  assert.equal(S.PROPOSED_RULES_V1.status, 'proposal');
  assert.equal(S.validateRules({ version: 2, scenarios: { x: { a: 5000, b: 4999 } } }).code, 'shares_not_100');
  assert.equal(S.validateRules({ version: 2, scenarios: { x: { a: 5000.5, b: 4999.5 } } }).code, 'bad_share');
  assert.equal(S.validateRules({ version: 0, scenarios: {} }).code, 'bad_version');
  assert.equal(S.validateRules({ version: 1, scenarios: {} }).code, 'no_scenarios');
});

test('allocate: parts always add up exactly, no haléř lost (property test)', () => {
  let seed = 12345;
  const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
  for (let i = 0; i < 2000; i++) {
    const total = rnd(5_000_000);
    const a = rnd(10001), b = rnd(10001 - a);
    const shares = { x: a, y: b, z: 10000 - a - b };
    const out = S.allocate(total, shares);
    assert.equal(sum(out), total);
    for (const value of Object.values(out)) assert.ok(Number.isInteger(value) && value >= 0);
  }
});

test('allocate: 50/25/25 and the odd haléř goes to the largest remainder, deterministically', () => {
  assert.deepEqual(S.allocate(10000, { collaborator: 5000, owner: 2500, partner: 2500 }), { collaborator: 5000, owner: 2500, partner: 2500 });
  assert.deepEqual(S.allocate(10001, { owner: 5000, partner: 5000 }), { owner: 5001, partner: 5000 });
  assert.deepEqual(S.allocate(10001, { owner: 5000, partner: 5000 }), { owner: 5001, partner: 5000 });
  assert.deepEqual(S.allocate(1, { collaborator: 5000, owner: 2500, partner: 2500 }), { collaborator: 1, owner: 0, partner: 0 });
  assert.deepEqual(S.allocate(0, { a: 5000, b: 5000 }), { a: 0, b: 0 });
  assert.throws(() => S.allocate(100, { a: 5000, b: 4000 }));
  assert.throws(() => S.allocate(10.5, { a: 10000 }));
  assert.throws(() => S.allocate(-1, { a: 10000 }));
});

test('settle: base = gross - refunds - fees - direct costs, with the applied rule version stored', () => {
  const r = S.settle({ order: { gross_minor: 100000, fee_minor: 3000, direct_costs_minor: 7000 }, scenario: 'partner_performs', rules: S.PROPOSED_RULES_V1 });
  assert.equal(r.base_minor, 90000);
  assert.deepEqual(r.shares, { owner: 45000, partner: 45000 });
  assert.equal(r.rule_version, 1);
  const c = S.settle({ order: { gross_minor: 100000, fee_minor: 3000 }, scenario: 'collaborator_performs', rules: S.PROPOSED_RULES_V1 });
  assert.deepEqual(c.shares, { collaborator: 48500, owner: 24250, partner: 24250 });
  assert.equal(sum(c.shares), c.base_minor);
});

test('settle: refunds reduce the base; costs above the revenue give base 0 and report the shortfall; bad input is rejected', () => {
  const r = S.settle({ order: { gross_minor: 50000, refunded_minor: 20000, fee_minor: 1000 }, scenario: 'partner_performs', rules: S.PROPOSED_RULES_V1 });
  assert.equal(r.base_minor, 29000);
  const loss = S.settle({ order: { gross_minor: 10000, refunded_minor: 10000, fee_minor: 500 }, scenario: 'partner_performs', rules: S.PROPOSED_RULES_V1 });
  assert.equal(loss.base_minor, 0);
  assert.equal(loss.shortfall_minor, 500);
  assert.deepEqual(loss.shares, { owner: 0, partner: 0 });
  assert.throws(() => S.settle({ order: { gross_minor: 100.5 }, scenario: 'partner_performs', rules: S.PROPOSED_RULES_V1 }));
  assert.throws(() => S.settle({ order: { gross_minor: 100, refunded_minor: 200 }, scenario: 'partner_performs', rules: S.PROPOSED_RULES_V1 }));
  assert.throws(() => S.settle({ order: { gross_minor: 100 }, scenario: 'nobody', rules: S.PROPOSED_RULES_V1 }));
  assert.throws(() => S.settle({ order: { gross_minor: 100 }, scenario: 'partner_performs', rules: { version: 1, scenarios: { partner_performs: { a: 1 } } } }));
});

test('versioning: a later rule change does not alter an earlier settlement', () => {
  const v1 = S.settle({ order: { gross_minor: 100000 }, scenario: 'partner_performs', rules: S.PROPOSED_RULES_V1 });
  const v2rules = { version: 2, scenarios: { partner_performs: { owner: 6000, partner: 4000 } } };
  const v2 = S.settle({ order: { gross_minor: 100000 }, scenario: 'partner_performs', rules: v2rules });
  assert.deepEqual(v1.shares, { owner: 50000, partner: 50000 });
  assert.deepEqual(v2.shares, { owner: 60000, partner: 40000 });
  assert.deepEqual(S.correction(v1, v2), { owner: 10000, partner: -10000 });
  assert.equal(sum(S.correction(v1, v2)), 0);
});

test('correction after a refund claws back proportionally and never edits the old entry', () => {
  const before = S.settle({ order: { gross_minor: 100000 }, scenario: 'collaborator_performs', rules: S.PROPOSED_RULES_V1 });
  const frozen = JSON.stringify(before);
  const after = S.settle({ order: { gross_minor: 100000, refunded_minor: 40000 }, scenario: 'collaborator_performs', rules: S.PROPOSED_RULES_V1 });
  const diff = S.correction(before, after);
  assert.deepEqual(diff, { collaborator: -20000, owner: -10000, partner: -10000 });
  assert.equal(JSON.stringify(before), frozen);
});

test('balances: accrued, paid and still owed per beneficiary', () => {
  const b = S.balances([
    { who: 'collaborator', amount_minor: 48500, kind: 'accrual' },
    { who: 'collaborator', amount_minor: -8500, kind: 'correction' },
    { who: 'collaborator', amount_minor: 30000, kind: 'payout' },
    { who: 'owner', amount_minor: 24250, kind: 'accrual' }
  ]);
  assert.deepEqual(b.collaborator, { accrued_minor: 40000, paid_minor: 30000, owed_minor: 10000 });
  assert.deepEqual(b.owner, { accrued_minor: 24250, paid_minor: 0, owed_minor: 24250 });
  assert.throws(() => S.balances([{ who: 'x', amount_minor: 1.5, kind: 'accrual' }]));
});

test('csv: exact decimal text without floats, formula-injection safe', () => {
  assert.equal(S.minorToText(123456), '1234,56');
  assert.equal(S.minorToText(-5), '-0,05');
  const csv = S.monthlyCsv([{ month: '2026-12', order: '=cmd|x', who: 'owner', rule_version: 1, scenario: 'partner_performs', base_minor: 90000, amount_minor: 45000 }]);
  const lines = csv.split('\n');
  assert.equal(lines[0], 'month;order;beneficiary;rule_version;scenario;base_czk;amount_czk');
  assert.equal(lines[1], "2026-12;'=cmd|x;owner;1;partner_performs;900,00;450,00");
  assert.equal(S.monthlyCsv([{ month: '2026-12', order: 'o', who: 'partner', rule_version: 1, scenario: 's', base_minor: 0, amount_minor: -1050 }]).split('\n')[1], '2026-12;o;partner;1;s;0,00;-10,50');
});

test('migration: ledger is append-only, approved rules are locked, marked as not applied', () => {
  const sql = require('fs').readFileSync(require('path').join(__dirname, '../supabase/migrations/20261214120000_settlement.sql'), 'utf8');
  assert.match(sql, /before update or delete on public\.settlement_entries/);
  assert.match(sql, /approved rule version cannot be edited/);
  assert.match(sql, /NIJE PRIMIJENJENO/);
  assert.match(sql, /PRIJEDLOG/);
});
