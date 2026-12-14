// Roles and permissions (RBAC). Everything is decided here on the server; the page only adapts the menu.
// Files starting with "_" in /api are not deployed as separate functions on Vercel.
// Bootstrap: an e-mail listed in ADMIN_EMAILS is always SUPER_ADMIN (the owner), so nobody can be locked out.
const ROLES = ['super_admin', 'partner', 'collaborator', 'external_expert', 'client'];

// Permission names follow docs/PERMISSIONS_MATRIX.md. "own" and "assigned" scopes are checked by the endpoint that uses them.
const PERMISSIONS = {
  super_admin: ['case.read_all', 'case.write', 'case.assign', 'case.status', 'case.reply', 'documents.read', 'orders.read_all', 'finance.read', 'finance.write', 'payout.write', 'rules.write', 'users.manage', 'audit.read', 'security.read', 'ai.use', 'settings.write', 'cms.write', 'own.read'],
  partner: ['case.read_all', 'case.read_assigned', 'case.write_assigned', 'case.assign_collaborator', 'case.status_assigned', 'case.reply_assigned', 'documents.read_assigned', 'orders.read_all', 'finance.read', 'rules.read', 'users.read_collaborators', 'own.read'],
  collaborator: ['case.read_assigned', 'case.write_assigned', 'case.status_assigned', 'case.reply_assigned', 'documents.read_assigned', 'earnings.read_own', 'own.read'],
  external_expert: ['case.read_assigned', 'documents.read_assigned', 'own.read'],
  client: ['case.read_own', 'case.reply_own_after_payment', 'documents.write_own', 'orders.read_own', 'own.read']
};

const MFA_ROLES = ['super_admin', 'partner'];

function adminEmails() {
  return String(process.env.ADMIN_EMAILS || '').split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
}

// Active roles: not revoked, not expired.
function activeRoles(rows, now = Date.now()) {
  return [...new Set((rows || []).filter(row => ROLES.includes(row.role) && !row.revoked_at && (!row.expires_at || Date.parse(row.expires_at) > now)).map(row => row.role))];
}

function permissionsFor(roles) {
  return new Set((roles || []).flatMap(role => PERMISSIONS[role] || []));
}

function can(roles, permission) {
  return permissionsFor(roles).has(permission);
}

// Roles of a signed-in user. `fetchRows(userId)` returns rows of public.user_roles (service role).
async function rolesOf(user, fetchRows) {
  const roles = new Set();
  if (user?.confirmed && adminEmails().includes(String(user.email).toLowerCase())) roles.add('super_admin');
  if (user?.id && fetchRows) {
    try { for (const role of activeRoles(await fetchRows(user.id))) roles.add(role); } catch { /* no roles table yet: owner bootstrap only */ }
  }
  return [...roles];
}

// Does this session satisfy the MFA rule of its roles?
function mfaOk(roles, user, requireMfa) {
  return !requireMfa || !roles.some(role => MFA_ROLES.includes(role)) || user?.aal === 'aal2';
}

// Rules for changing roles. Pure function, easy to test.
//   actor: { id, roles }, target: { id }, action: 'grant' | 'revoke', role, expiresAt,
//   activeSuperAdmins: number of other active super admins (excluding the target's own grant when revoking).
function checkRoleChange({ actor, targetId, action, role, expiresAt, otherActiveSuperAdmins = 0, now = Date.now() }) {
  if (!ROLES.includes(role)) return { ok: false, code: 'bad_role' };
  if (!actor?.roles?.includes('super_admin')) return { ok: false, code: 'forbidden' };
  if (!targetId) return { ok: false, code: 'bad_target' };
  if (actor.id === targetId && role !== 'client') return { ok: false, code: 'no_self_change' };
  if (action === 'grant') {
    if (role === 'external_expert' && !expiresAt) return { ok: false, code: 'expiry_required' };
    if (expiresAt && !(Date.parse(expiresAt) > now)) return { ok: false, code: 'bad_expiry' };
    return { ok: true };
  }
  if (action === 'revoke') {
    if (role === 'super_admin' && otherActiveSuperAdmins < 1) return { ok: false, code: 'last_super_admin' };
    return { ok: true };
  }
  return { ok: false, code: 'bad_action' };
}

module.exports = { ROLES, PERMISSIONS, MFA_ROLES, adminEmails, activeRoles, permissionsFor, can, rolesOf, mfaOk, checkRoleChange };
