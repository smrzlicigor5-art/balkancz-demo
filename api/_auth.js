// Shared helper: verify the Supabase session sent by the page.
// Files starting with "_" in /api are not deployed as separate functions on Vercel.

function bearer(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : '';
}

// Reads claims from a token that Supabase has already accepted (see getUser). Not a verification by itself.
function claims(token) {
  try {
    const part = String(token).split('.')[1];
    if (!part) return {};
    return JSON.parse(Buffer.from(part.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  } catch {
    return {};
  }
}

async function getUser(req) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const token = bearer(req);
  if (!supabaseUrl || !supabaseKey || !token) return null;
  try {
    // Supabase checks the signature and expiry; an invalid or expired token is refused here.
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` }
    });
    if (!response.ok) return null;
    const user = await response.json();
    if (!user?.id) return null;
    const jwt = claims(token);
    return {
      id: user.id,
      email: user.email || '',
      confirmed: Boolean(user.email_confirmed_at || user.confirmed_at),
      metadata: user.user_metadata || {},
      aal: jwt.aal || 'aal1',
      factors: Array.isArray(user.factors) ? user.factors.filter(factor => factor.status === 'verified').length : 0,
      token
    };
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

function readBody(req) {
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  return body && typeof body === 'object' ? body : {};
}

module.exports = { getUser, sendJson, readBody, claims };
