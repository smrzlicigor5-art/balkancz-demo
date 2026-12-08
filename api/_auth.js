// Shared helper: verify the Supabase session sent by the page.
// Files starting with "_" in /api are not deployed as separate functions on Vercel.

function bearer(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : '';
}

async function getUser(req) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const token = bearer(req);
  if (!supabaseUrl || !supabaseKey || !token) return null;
  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` }
    });
    if (!response.ok) return null;
    const user = await response.json();
    let aal = null;
    let iat = null;
    try {
      const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'));
      aal = claims.aal || null;
      iat = Number.isFinite(claims.iat) ? claims.iat : null;
    } catch {}
    return user?.id ? { id: user.id, email: user.email || '', confirmed: Boolean(user.email_confirmed_at), aal, iat, token } : null;
  } catch {
    return null;
  }
}

function sendJson(res, status, payload) {
  res.status(status);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.end(JSON.stringify(payload));
}

module.exports = { getUser, sendJson };
