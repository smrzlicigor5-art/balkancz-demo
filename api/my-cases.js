const { getUser, sendJson } = require('./_auth');

// Lists the signed-in user's own cases. The query runs with the user's own token, so
// Supabase Row Level Security decides what is visible. Until the approved migration adds
// `cases.user_id` and a "read own cases" policy, this returns `available: false`.
module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, code: 'method' });
  const user = await getUser(req);
  if (!user) return sendJson(res, 401, { ok: false, code: 'auth_required' });

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  try {
    const query = `select=id,created_at,status,problem,document_name,reply,replied_at&user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc&limit=50`;
    const response = await fetch(`${supabaseUrl}/rest/v1/cases?${query}`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${user.token}` }
    });
    if (!response.ok) {
      // 400 = column user_id does not exist yet (migration not approved/applied).
      return sendJson(res, 200, { ok: true, available: false, cases: [] });
    }
    const rows = await response.json();
    const cases = (Array.isArray(rows) ? rows : []).map(row => ({
      id: row.id,
      reply: row.replied_at ? row.reply : null,
      replied_at: row.replied_at || null,
      reference: String(row.id).slice(0, 8).toUpperCase(),
      created_at: row.created_at,
      status: row.status,
      problem: row.problem,
      document_name: row.document_name
    }));
    return sendJson(res, 200, { ok: true, available: true, cases });
  } catch {
    return sendJson(res, 502, { ok: false, code: 'database' });
  }
};
