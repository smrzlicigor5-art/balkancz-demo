// Public client configuration. The publishable (anon) key is meant to be used in the
// browser; what it may do is limited by Row Level Security in Supabase.
module.exports = function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const supabaseUrl = process.env.SUPABASE_URL || '';
  const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY || '';
  res.status(supabaseUrl && supabaseKey ? 200 : 503);
  res.end(JSON.stringify({ supabaseUrl, supabaseKey }));
};
