// Case lifecycle rules (pure functions). Payment state is separate from processing state.
// Files starting with "_" in /api are not deployed as separate functions on Vercel.
const STATUSES = ['CREATED', 'AWAITING_PAYMENT', 'PAID', 'ASSIGNED', 'IN_PROGRESS', 'AWAITING_DOCUMENTS', 'UNDER_REVIEW', 'COMPLETED', 'ARCHIVED', 'CANCELLED', 'REFUNDED'];
const PAYMENT_STATUSES = ['not_required', 'awaiting', 'paid', 'refunded', 'disputed'];

const TRANSITIONS = {
  CREATED: ['AWAITING_PAYMENT', 'ASSIGNED', 'CANCELLED'],
  AWAITING_PAYMENT: ['PAID', 'CANCELLED'],
  PAID: ['ASSIGNED', 'REFUNDED'],
  ASSIGNED: ['IN_PROGRESS', 'REFUNDED'],
  IN_PROGRESS: ['AWAITING_DOCUMENTS', 'UNDER_REVIEW', 'REFUNDED'],
  AWAITING_DOCUMENTS: ['IN_PROGRESS', 'CANCELLED'],
  UNDER_REVIEW: ['IN_PROGRESS', 'COMPLETED'],
  COMPLETED: ['ARCHIVED', 'REFUNDED'],
  ARCHIVED: [],
  CANCELLED: [],
  REFUNDED: []
};

// Set only by the payment engine (phase 4), never by hand through the API.
const PAYMENT_MANAGED = ['PAID', 'REFUNDED'];
// Work on a case starts only when it is paid, or when it never needed payment (free inquiry).
const NEEDS_PAYMENT_CLEARED = ['ASSIGNED', 'IN_PROGRESS', 'AWAITING_DOCUMENTS', 'UNDER_REVIEW', 'COMPLETED', 'ARCHIVED'];
const paymentCleared = payment => payment === 'paid' || payment === 'not_required';

// Can this actor move the case from `from` to `to`?
// actor: { id, roles }, kase: { lifecycle_status, payment_status, assigned_to }
function checkTransition({ actor, kase, to }) {
  if (!STATUSES.includes(to)) return { ok: false, code: 'bad_status' };
  const from = kase.lifecycle_status;
  if (PAYMENT_MANAGED.includes(to)) return { ok: false, code: 'payment_managed' };
  if (!(TRANSITIONS[from] || []).includes(to)) return { ok: false, code: 'bad_transition' };
  if (NEEDS_PAYMENT_CLEARED.includes(to) && !paymentCleared(kase.payment_status)) return { ok: false, code: 'payment_required' };
  const roles = actor.roles || [];
  if (roles.includes('super_admin')) return { ok: true };
  const worker = roles.includes('partner') || roles.includes('collaborator');
  if (worker && kase.assigned_to && kase.assigned_to === actor.id && to !== 'ASSIGNED' && to !== 'CANCELLED') return { ok: true };
  return { ok: false, code: 'forbidden' };
}

// Assigning a case: SUPER_ADMIN to a partner or collaborator, PARTNER only to a collaborator. Never to a client or expert.
function checkAssignment({ actor, kase, assigneeRoles }) {
  const roles = actor.roles || [];
  if (!roles.includes('super_admin') && !roles.includes('partner')) return { ok: false, code: 'forbidden' };
  if (!(assigneeRoles || []).some(role => role === 'collaborator' || role === 'partner')) return { ok: false, code: 'bad_assignee' };
  if (!roles.includes('super_admin') && !assigneeRoles.includes('collaborator')) return { ok: false, code: 'forbidden' };
  if (!paymentCleared(kase.payment_status)) return { ok: false, code: 'payment_required' };
  if (!['CREATED', 'PAID', 'ASSIGNED'].includes(kase.lifecycle_status)) return { ok: false, code: 'bad_transition' };
  return { ok: true };
}

// The client may write to a case only after payment is confirmed (or when no payment is needed).
function clientMayCommunicate(kase) {
  return paymentCleared(kase.payment_status) && !['CANCELLED', 'REFUNDED', 'ARCHIVED'].includes(kase.lifecycle_status);
}

module.exports = { STATUSES, PAYMENT_STATUSES, TRANSITIONS, PAYMENT_MANAGED, checkTransition, checkAssignment, clientMayCommunicate, paymentCleared };
