// "My work": cases assigned to the signed-in staff member (partner, collaborator, external expert).
//   GET /api/work -> assigned cases, without the client's name, e-mail or phone and without documents.
// Everything is decided on the server from the roles in the database; the page only adapts the menu.
const { getUser, sendJson } = require('./_auth');
const { env, rest, reference } = require('./_db');
const { rolesOf, mfaOk } = require('./_rbac');
const { audit } = require('./_audit');
const { rateLimit } = require('./_rate');

const STAFF = ['partner', 'collaborator', 'external_expert'];
const fetchRows = async userId => {
  const result = await rest(`user_roles?select=role,expires_at,revoked_at&user_id=eq.${userId}`, { as: 'service' });
  if (!result.ok) throw new Error('roles');
  return result.data || [];
};
const fail = (res, status, code) => sendJson(res, status, { ok: false, code });

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return fail(res, 405, 'method');
  if (!env().url || !env().service) return fail(res, 503, 'not_configured');
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required');
  if (!user.confirmed) return fail(res, 403, 'email_unconfirmed');
  const roles = await rolesOf(user, fetchRows);
  const staffRoles = roles.filter(role => STAFF.includes(role));
  if (!staffRoles.length) return fail(res, 403, 'no_staff_role');
  const requireMfa = process.env.VERCEL_ENV === 'production' || process.env.ADMIN_REQUIRE_MFA !== '0';
  if (!mfaOk(roles, user, requireMfa)) return fail(res, 403, 'mfa_required');
  if (!rateLimit(res, user.id, 'admin')) return fail(res, 429, 'rate');

  // Only cases assigned to this very person. The id comes from the verified token, never from the request.
  const result = await rest(`cases?select=id,created_at,language,problem,description,lifecycle_status,payment_status,due_at&assigned_to=eq.${user.id}&order=created_at.desc&limit=200`, { as: 'service' });
  if (!result.ok) return fail(res, 502, 'database');
  const canWrite = staffRoles.some(role => role === 'partner' || role === 'collaborator');
  await audit(user, 'work.list', 'user', user.id, { count: (result.data || []).length });
  return sendJson(res, 200, {
    ok: true,
    can_write: canWrite,
    roles: staffRoles,
    cases: (result.data || []).map(row => ({ id: row.id, reference: reference(row.id), created_at: row.created_at, language: row.language, problem: row.problem, description: row.description, lifecycle_status: row.lifecycle_status, payment_status: row.payment_status, due_at: row.due_at }))
  });
};
