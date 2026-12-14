// Business audit log (public.audit_log, written by the server only). Never put passwords, tokens, keys or document contents here.
const { rest } = require('./_db');

const FORBIDDEN_KEYS = /pass|token|secret|key|authorization|cookie|document|body|message/i;

function safeDetails(details) {
  const out = {};
  for (const [key, value] of Object.entries(details || {})) {
    if (FORBIDDEN_KEYS.test(key)) continue;
    out[key] = typeof value === 'string' ? value.slice(0, 200) : value;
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

module.exports = { audit, safeDetails };
