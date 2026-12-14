// Case lifecycle changes: status and assignment. Decided on the server from the user's roles and the case itself.
//   POST /api/case-status { action: 'status', case_id, status, note? }
//   POST /api/case-status { action: 'assign', case_id, assignee_id }
// "PAID" and "REFUNDED" are never set here: they come from the payment engine (phase 4).
const { getUser, sendJson } = require('./_auth');
const { env, rest, UUID_RE, clip } = require('./_db');
const { rolesOf, mfaOk, can } = require('./_rbac');
const { checkTransition, checkAssignment } = require('./_cases');
const { audit } = require('./_audit');
const { rateLimit } = require('./_rate');

const fetchRows = async userId => {
  const result = await rest(`user_roles?select=role,expires_at,revoked_at&user_id=eq.${userId}`, { as: 'service' });
  if (!result.ok) throw new Error('roles');
  return result.data || [];
};
const fail = (res, status, code) => sendJson(res, status, { ok: false, code });

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return fail(res, 405, 'method');
  if (!env().url || !env().service) return fail(res, 503, 'not_configured');
  const user = await getUser(req);
  if (!user) return fail(res, 401, 'auth_required');
  if (!user.confirmed) return fail(res, 403, 'email_unconfirmed');
  const roles = await rolesOf(user, fetchRows);
  const requireMfa = process.env.VERCEL_ENV === 'production' || process.env.ADMIN_REQUIRE_MFA !== '0';
  if (!roles.some(role => ['super_admin', 'partner', 'collaborator'].includes(role))) { await audit(user, 'case.denied', 'case', null, { reason: 'role' }); return fail(res, 403, 'forbidden'); }
  if (!mfaOk(roles, user, requireMfa)) return fail(res, 403, 'mfa_required');
  if (!rateLimit(res, user.id, 'admin')) return fail(res, 429, 'rate');

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const caseId = String(body?.case_id || '');
  if (!UUID_RE.test(caseId)) return fail(res, 400, 'bad_case');
  const found = await rest(`cases?select=id,lifecycle_status,payment_status,assigned_to&id=eq.${caseId}`, { as: 'service' });
  if (!found.ok) return fail(res, 502, 'database');
  const kase = Array.isArray(found.data) ? found.data[0] : null;
  // Same answer for "does not exist" and "not yours", so case ids cannot be probed.
  const visible = kase && (roles.includes('super_admin') || can(roles, 'case.read_all') || kase.assigned_to === user.id);
  if (!visible) { await audit(user, 'case.denied', 'case', caseId, { reason: 'not_found_or_unassigned' }); return fail(res, 404, 'not_found'); }
  const actor = { id: user.id, roles };

  if (body.action === 'history') {
    const rows = await rest(`case_status_history?select=id,created_at,from_status,to_status,actor_id,note&case_id=eq.${caseId}&order=created_at.asc&limit=100`, { as: 'service' });
    if (!rows.ok) return fail(res, 502, 'database');
    return sendJson(res, 200, { ok: true, history: rows.data || [] });
  }

  if (body.action === 'status') {
    const to = String(body.status || '');
    const rule = checkTransition({ actor, kase, to });
    if (!rule.ok) { await audit(user, 'case.refused', 'case', caseId, { from: kase.lifecycle_status, to, reason: rule.code }); return fail(res, rule.code === 'forbidden' ? 403 : 409, rule.code); }
    if (!(await audit(user, 'case.status', 'case', caseId, { from: kase.lifecycle_status, to }))) return fail(res, 502, 'audit_unavailable');
    // Optimistic check: change only if the status is still the one we validated (two people at once).
    const patch = await rest(`cases?id=eq.${caseId}&lifecycle_status=eq.${kase.lifecycle_status}`, { as: 'service', method: 'PATCH', prefer: 'return=representation', body: { lifecycle_status: to } });
    if (!patch.ok) return fail(res, 502, 'database');
    if (!Array.isArray(patch.data) || !patch.data.length) return fail(res, 409, 'conflict');
    await rest('case_status_history', { as: 'service', method: 'POST', prefer: 'return=minimal', body: { case_id: caseId, from_status: kase.lifecycle_status, to_status: to, actor_id: user.id, note: clip(body.note, 500) || null } });
    return sendJson(res, 200, { ok: true, status: to });
  }

  if (body.action === 'assign') {
    const assigneeId = String(body.assignee_id || '');
    if (!UUID_RE.test(assigneeId)) return fail(res, 400, 'bad_assignee');
    const assigneeRoles = await rolesOf({ id: assigneeId, email: '', confirmed: false }, fetchRows).catch(() => []);
    const rule = checkAssignment({ actor, kase, assigneeRoles });
    if (!rule.ok) { await audit(user, 'case.refused', 'case', caseId, { action: 'assign', reason: rule.code }); return fail(res, rule.code === 'forbidden' ? 403 : 409, rule.code); }
    if (!(await audit(user, 'case.assign', 'case', caseId, { assignee: assigneeId }))) return fail(res, 502, 'audit_unavailable');
    const patch = await rest(`cases?id=eq.${caseId}&lifecycle_status=eq.${kase.lifecycle_status}`, { as: 'service', method: 'PATCH', prefer: 'return=representation', body: { assigned_to: assigneeId, lifecycle_status: 'ASSIGNED' } });
    if (!patch.ok) return fail(res, 502, 'database');
    if (!Array.isArray(patch.data) || !patch.data.length) return fail(res, 409, 'conflict');
    await rest('case_status_history', { as: 'service', method: 'POST', prefer: 'return=minimal', body: { case_id: caseId, from_status: kase.lifecycle_status, to_status: 'ASSIGNED', actor_id: user.id, note: 'assigned' } });
    return sendJson(res, 200, { ok: true, status: 'ASSIGNED', assigned_to: assigneeId });
  }
  return fail(res, 400, 'bad_action');
};
