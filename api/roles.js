// Role administration (RBAC). Only SUPER_ADMIN, with MFA. Writes use the service role key, which never leaves the server.
//   GET  /api/roles                      -> active role assignments
//   POST /api/roles { action: 'grant'|'revoke', user_id, role, expires_at? }
// Every change is written to the audit log first; if that is not possible, the change is refused.
const { getUser, sendJson } = require('./_auth');
const { env, rest, UUID_RE } = require('./_db');
const { ROLES, rolesOf, mfaOk, checkRoleChange, activeRoles } = require('./_rbac');
const { audit } = require('./_audit');
const { rateLimit } = require('./_rate');

const fetchRows = async userId => {
  const result = await rest(`user_roles?select=role,expires_at,revoked_at&user_id=eq.${userId}`, { as: 'service' });
  if (!result.ok) throw new Error('roles');
  return result.data || [];
};

function fail(res, status, code) { return sendJson(res, status, { ok: false, code }); }

async function otherActiveSuperAdmins(targetId) {
  const result = await rest('user_roles?select=user_id,role,expires_at,revoked_at&role=eq.super_admin&revoked_at=is.null', { as: 'service' });
  if (!result.ok) return -1;
  return (result.data || []).filter(row => row.user_id !== targetId && activeRoles([row]).length).length;
}

module.exports = async function handler(req, res) {
  // The audit log view shares this function (function count limit): /api/roles?view=audit
  try { if (new URL(req.url || '/', 'http://x').searchParams.get('view') === 'audit' || req.query?.view === 'audit') return require('./_audit_view')(req, res); } catch { /* fall through to roles */ }
  if (!['GET', 'POST'].includes(req.method)) return fail(res, 405, 'method');
  if (!env().url || !env().service) return fail(res, 503, 'not_configured');
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required');
  const roles = await rolesOf(user, fetchRows);
  const requireMfa = process.env.VERCEL_ENV === 'production' || process.env.ADMIN_REQUIRE_MFA !== '0';

  if (!roles.includes('super_admin')) { await audit(user, 'rbac.denied', 'roles', null, { method: req.method }); return fail(res, 403, 'forbidden'); }
  if (!mfaOk(roles, user, requireMfa)) return fail(res, 403, 'mfa_required');
  if (!user.confirmed) return fail(res, 403, 'email_unconfirmed');

  if (req.method === 'GET') {
    const result = await rest('user_roles?select=id,user_id,role,granted_by,granted_at,expires_at&revoked_at=is.null&order=granted_at.desc&limit=500', { as: 'service' });
    if (!result.ok) return fail(res, 502, 'database');
    // Account directory so the screen can pick people by e-mail. Only confirmed accounts can be given a role.
    let users = [];
    try {
      const { url, service } = env();
      const response = await fetch(`${url}/auth/v1/admin/users?per_page=1000`, { headers: { apikey: service, Authorization: `Bearer ${service}` } });
      if (response.ok) {
        const data = await response.json();
        users = (Array.isArray(data?.users) ? data.users : []).filter(item => item.email && item.email_confirmed_at).map(item => ({ id: item.id, email: item.email }));
      }
    } catch { users = []; }
    const bootstrap = String(process.env.ADMIN_EMAILS || '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
    return sendJson(res, 200, { ok: true, roles: (result.data || []).filter(row => activeRoles([row]).length), users, bootstrap, me: user.id });
  }

  if (!rateLimit(res, user.id, 'roles')) return fail(res, 429, 'rate');
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const targetId = String(body?.user_id || '');
  const role = String(body?.role || '');
  const action = String(body?.action || '');
  if (!UUID_RE.test(targetId)) return fail(res, 400, 'bad_target');
  const expiresAt = body?.expires_at ? String(body.expires_at) : null;

  const rule = checkRoleChange({ actor: { id: user.id, roles }, targetId, action, role, expiresAt, otherActiveSuperAdmins: action === 'revoke' && role === 'super_admin' ? await otherActiveSuperAdmins(targetId) : 0 });
  if (!rule.ok) { await audit(user, 'rbac.refused', 'user', targetId, { action, role, reason: rule.code }); return fail(res, rule.code === 'forbidden' ? 403 : 400, rule.code); }

  if (!(await audit(user, `rbac.${action}`, 'user', targetId, { role, expires_at: expiresAt }))) return fail(res, 502, 'audit_unavailable');

  if (action === 'grant') {
    const insert = await rest('user_roles', { as: 'service', method: 'POST', prefer: 'return=minimal', body: { user_id: targetId, role, granted_by: user.id, expires_at: expiresAt } });
    if (insert.status === 409) return fail(res, 409, 'already_granted');
    if (!insert.ok) return fail(res, 502, 'database');
    return sendJson(res, 200, { ok: true });
  }
  const revoke = await rest(`user_roles?user_id=eq.${targetId}&role=eq.${role}&revoked_at=is.null`, { as: 'service', method: 'PATCH', prefer: 'return=representation', body: { revoked_at: new Date().toISOString(), revoked_by: user.id } });
  if (!revoke.ok) return fail(res, 502, 'database');
  if (!Array.isArray(revoke.data) || !revoke.data.length) return fail(res, 404, 'not_found');
  return sendJson(res, 200, { ok: true });
};
module.exports.ROLES = ROLES;
