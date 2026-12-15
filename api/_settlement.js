// Commission & settlement engine: pure functions, integers only (minor units, haléře). No floating point on money.
// Files starting with "_" in /api are not deployed as separate functions on Vercel.
// IMPORTANT: the percentages below are a PROPOSAL from the owner's master plan, not approved rules. Rules are versioned data;
// the final deduction, invoicing and payout rules must be approved before production use (see docs/DEVELOPMENT_STATUS.md).
const { assertMinor } = require('./_money');

// Shares are in basis points (1 % = 100 bp) so they stay integers. Each rule version must sum to 10000.
const PROPOSED_RULES_V1 = {
  version: 1,
  status: 'proposal',
  // who performs the service -> shares by beneficiary
  scenarios: {
    partner_performs: { owner: 5000, partner: 5000 },
    collaborator_performs: { collaborator: 5000, owner: 2500, partner: 2500 }
  },
  // The base for sharing = gross - payment fees - direct costs.
  base: 'gross_minus_fees_minus_direct_costs'
};

function validateRules(rules) {
  if (!rules || !Number.isInteger(rules.version) || rules.version < 1) return { ok: false, code: 'bad_version' };
  for (const [name, shares] of Object.entries(rules.scenarios || {})) {
    const values = Object.values(shares);
    if (!values.length || !values.every(v => Number.isInteger(v) && v >= 0 && v <= 10000)) return { ok: false, code: 'bad_share', scenario: name };
    if (values.reduce((a, b) => a + b, 0) !== 10000) return { ok: false, code: 'shares_not_100', scenario: name };
  }
  if (!Object.keys(rules.scenarios || {}).length) return { ok: false, code: 'no_scenarios' };
  return { ok: true };
}

// Largest-remainder allocation: the parts always add up to exactly `total`, no haléř is lost or invented.
// Ties go to the beneficiary listed first (stable, deterministic).
function allocate(total, shares) {
  assertMinor(total, 'base');
  const entries = Object.entries(shares);
  const sum = entries.reduce((acc, [, bp]) => acc + bp, 0);
  if (sum !== 10000) throw new Error('shares must add up to 10000 basis points');
  const parts = entries.map(([who, bp], index) => {
    const exact = total * bp; // integer: minor units * basis points
    return { who, index, amount: Math.floor(exact / 10000), remainder: exact % 10000 };
  });
  let left = total - parts.reduce((acc, p) => acc + p.amount, 0);
  for (const p of [...parts].sort((a, b) => b.remainder - a.remainder || a.index - b.index)) {
    if (left <= 0) break;
    p.amount += 1; left -= 1;
  }
  return Object.fromEntries(parts.map(p => [p.who, p.amount]));
}

// Settlement of one paid order.
//   order: { gross_minor, fee_minor, direct_costs_minor, refunded_minor }, scenario: key of rules.scenarios, rules: a rule version.
// The applied rule version is stored with the result so later rule changes never alter old settlements.
function settle({ order, scenario, rules }) {
  const valid = validateRules(rules);
  if (!valid.ok) throw new Error(`invalid rules: ${valid.code}`);
  if (!rules.scenarios[scenario]) throw new Error('unknown scenario');
  const gross = assertMinor(order.gross_minor, 'gross');
  const fee = assertMinor(order.fee_minor || 0, 'fee');
  const costs = assertMinor(order.direct_costs_minor || 0, 'direct costs');
  const refunded = assertMinor(order.refunded_minor || 0, 'refunded');
  if (refunded > gross) throw new Error('refund above gross');
  const net = gross - refunded;
  // Fees and costs cannot make the base negative: if they exceed what is left, the base is 0 and the shortfall is reported.
  const base = Math.max(0, net - fee - costs);
  const shortfall = Math.max(0, fee + costs - net);
  return { rule_version: rules.version, scenario, gross_minor: gross, refunded_minor: refunded, fee_minor: fee, direct_costs_minor: costs, base_minor: base, shortfall_minor: shortfall, shares: allocate(base, rules.scenarios[scenario]) };
}

// Correction (reversal): the difference between the new and the old settlement per beneficiary. Positive = more owed, negative = clawback.
// Old entries are never edited; the difference is booked as a new entry.
function correction(oldSettlement, newSettlement) {
  const keys = new Set([...Object.keys(oldSettlement.shares), ...Object.keys(newSettlement.shares)]);
  const diff = {};
  for (const key of keys) {
    const delta = (newSettlement.shares[key] || 0) - (oldSettlement.shares[key] || 0);
    if (delta !== 0) diff[key] = delta;
  }
  return diff;
}

// Balances per beneficiary: accrued (from settlements and corrections), paid out, still owed.
//   entries: [{ who, amount_minor, kind: 'accrual'|'correction'|'payout' }] (payout amounts are positive)
function balances(entries) {
  const out = {};
  for (const entry of entries) {
    const row = out[entry.who] || (out[entry.who] = { accrued_minor: 0, paid_minor: 0, owed_minor: 0 });
    if (!Number.isSafeInteger(entry.amount_minor)) throw new Error('amount must be an integer');
    if (entry.kind === 'payout') row.paid_minor += entry.amount_minor;
    else row.accrued_minor += entry.amount_minor;
  }
  for (const row of Object.values(out)) row.owed_minor = row.accrued_minor - row.paid_minor;
  return out;
}

// Monthly report rows -> CSV (semicolon separated, minor units converted to text without floating point).
function minorToText(minor) { const sign = minor < 0 ? '-' : ''; const abs = Math.abs(minor); return `${sign}${Math.floor(abs / 100)},${String(abs % 100).padStart(2, '0')}`; }
function csvCell(value) { const text = String(value ?? ''); const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text; return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; }
function monthlyCsv(rows) {
  const header = ['month', 'order', 'beneficiary', 'rule_version', 'scenario', 'base_czk', 'amount_czk'];
  const lines = [header.join(';')];
  for (const row of rows) lines.push([csvCell(row.month), csvCell(row.order), csvCell(row.who), csvCell(row.rule_version), csvCell(row.scenario), minorToText(row.base_minor), minorToText(row.amount_minor)].join(';')); // amounts are generated numbers (a negative sign is legitimate), text cells are guarded
  return lines.join('\n');
}

module.exports = { PROPOSED_RULES_V1, validateRules, allocate, settle, correction, balances, monthlyCsv, minorToText };
