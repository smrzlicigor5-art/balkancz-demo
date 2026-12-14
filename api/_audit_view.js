// Audit log view for SUPER_ADMIN (with MFA). Read-only: nothing here can change the log.
// Served through api/roles.js (Vercel Hobby allows 12 functions only): add ?view=audit.
//   GET  /api/roles?view=audit&limit=100  -> newest entries (no hashes, no secrets: details were cleaned when written)
//   POST /api/roles?view=audit { action: 'verify' } -> walks the whole hash chain and reports whether it is intact
const { getUser, sendJson } = require('./_auth');
const { env, rest } = require('./_db');
const { rolesOf, mfaOk } = require('./_rbac');
const { audit, verifyChain } = require('./_audit');
const { rateLimit } = require('./_rate');

const fetchRows = async userId => {
  const result = await rest(`user_roles?select=role,expires_at,revoked_at&user_id=eq.${userId}`, { as: 'service' });
  if (!result.ok) throw new Error('roles');
  return result.data || [];
};
const fail = (res, status, code) => sendJson(res, status, { ok: false, code });
const PAGE = 1000, MAX_ROWS = 50000;

module.exports = async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return fail(res, 405, 'method');
  if (!env().url || !env().service) return fail(res, 503, 'not_configured');
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required');
  if (!user.confirmed) return fail(res, 403, 'email_unconfirmed');
  const roles = await rolesOf(user, fetchRows);
  const requireMfa = process.env.VERCEL_ENV === 'production' || process.env.ADMIN_REQUIRE_MFA !== '0';
  if (!roles.includes('super_admin')) { await audit(user, 'audit.denied', 'audit_log', null, { method: req.method }); return fail(res, 403, 'forbidden'); }
  if (!mfaOk(roles, user, requireMfa)) return fail(res, 403, 'mfa_required');
  if (!rateLimit(res, user.id, 'audit')) return fail(res, 429, 'rate');

  if (req.method === 'GET') {
    const raw = Number.parseInt(String(req.query?.limit ?? new URL(req.url || '/', 'http://x').searchParams.get('limit') ?? '100'), 10);
    const limit = Math.min(Math.max(Number.isFinite(raw) ? raw : 100, 1), 200);
    const result = await rest(`audit_log?select=id,created_at,actor_email,action,target_type,target_id,details&order=id.desc&limit=${limit}`, { as: 'service' });
    if (!result.ok) return fail(res, 502, 'database');
    return sendJson(res, 200, { ok: true, entries: result.data || [] });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  if (body?.action !== 'verify') return fail(res, 400, 'bad_action');
  const rows = [];
  let after = 0;
  while (rows.length < MAX_ROWS) {
    const page = await rest(`audit_log?select=id,created_at,actor_id,action,target_type,target_id,details,prev_hash,row_hash&id=gt.${after}&order=id.asc&limit=${PAGE}`, { as: 'service' });
    if (!page.ok) return fail(res, 502, 'database');
    const data = page.data || [];
    rows.push(...data);
    if (data.length < PAGE) break;
    after = data[data.length - 1].id;
  }
  if (rows.length >= MAX_ROWS) return fail(res, 413, 'too_large');
  const result = verifyChain(rows);
  await audit(user, 'audit.verify', 'audit_log', null, { intact: result.ok, count: rows.length, broken_at: result.ok ? null : String(result.brokenAt) });
  return sendJson(res, 200, { ok: true, intact: result.ok, count: rows.length, broken_at: result.ok ? null : result.brokenAt });
};
