// Business audit log (public.audit_log, written by the server only). Never put passwords, tokens, keys or document contents here.
const { rest } = require('./_db');

const FORBIDDEN_KEYS = /pass|token|secret|key|authorization|cookie|document|body|message/i;

// Hash-chain safety: Postgres jsonb keeps number text such as 1.50 while JavaScript prints 1.5, so the two sides could
// disagree. Details therefore hold only strings, integers, booleans, null, arrays and objects; other numbers become text.
function plainValue(value) {
  if (typeof value === 'string') return value.slice(0, 200);
  if (typeof value === 'number') return Number.isSafeInteger(value) ? value : String(value);
  if (Array.isArray(value)) return value.map(plainValue);
  if (value && typeof value === 'object') return safeDetails(value);
  return value === undefined ? null : value;
}
function safeDetails(details) {
  const out = {};
  for (const [key, value] of Object.entries(details || {})) {
    if (FORBIDDEN_KEYS.test(key)) continue;
    out[key] = plainValue(value);
  }
  return out;
}

// Returns true if the record was stored. Failure must not break the request that is being audited, but callers of
// sensitive actions (role changes) may refuse to continue when it returns false.
async function audit(actor, action, targetType, targetId, details) {
  try {
    const result = await rest('audit_log', {
      as: 'service', method: 'POST', prefer: 'return=minimal',
      body: { actor_id: actor?.id || null, actor_email: actor?.email || null, action: String(action).slice(0, 80), target_type: targetType ? String(targetType).slice(0, 40) : null, target_id: targetId ? String(targetId).slice(0, 120) : null, details: safeDetails(details) }
    });
    return result.ok;
  } catch {
    return false;
  }
}

// Hash chain (mirrors the trigger in supabase/migrations/20261214101000_audit_immutable.sql).
// Used to verify an exported audit log: any edited or removed row breaks the chain.
const crypto = require('crypto');
// Text form of a jsonb value as PostgreSQL prints it: keys ordered by length then bytes, ": " and ", " separators.
function jsonbText(value) {
  if (Array.isArray(value)) return '[' + value.map(jsonbText).join(', ') + ']';
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort((a, b) => (a.length - b.length) || (Buffer.compare(Buffer.from(a), Buffer.from(b))));
    return '{' + keys.map(key => `${JSON.stringify(key)}: ${jsonbText(value[key])}`).join(', ') + '}';
  }
  return JSON.stringify(value);
}
function chainHash(prev, row) {
  const created = new Date(row.created_at).toISOString();
  const details = row.details == null ? '' : jsonbText(row.details);
  return crypto.createHash('sha256').update([prev, created, row.actor_id || '', row.action, row.target_type || '', row.target_id || '', details].join('|')).digest('hex');
}
function verifyChain(rows) {
  let prev = 'GENESIS';
  for (const row of rows) {
    if (row.prev_hash !== prev || row.row_hash !== chainHash(prev, row)) return { ok: false, brokenAt: row.id };
    prev = row.row_hash;
  }
  return { ok: true };
}

module.exports = { audit, safeDetails, chainHash, verifyChain, jsonbText };
