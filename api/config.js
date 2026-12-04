const { paymentsMode, env } = require('./_db');

// Public client configuration. The publishable (anon) key is meant to be used in the
// browser; what it may do is limited by Row Level Security in Supabase.
// `payments`: 'demo' only on Vercel Preview with DEMO_PAYMENTS=1, otherwise 'off'.
module.exports = function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const { url, anon, service } = env();
  const payments = paymentsMode() === 'demo' && service ? 'demo' : 'off';
  res.status(url && anon ? 200 : 503);
  res.end(JSON.stringify({ supabaseUrl: url, supabaseKey: anon, payments }));
};
