// Local UI test server: serves the page and runs the /api handlers against the in-memory fake
// Supabase from fake-supabase.js (state as after the proposed migration).
// Run: node tests/dev-server.js [port]   – then sign in by injecting a session (see tests/ui.test.js).
const http = require('http');
const fs = require('fs');
const path = require('path');
const fake = require('./fake-supabase');

fake.install();
fake.holder.state = fake.freshState(true);
Object.assign(process.env, {
  SUPABASE_URL: 'https://fake.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: fake.SERVICE,
  ADMIN_REQUIRE_MFA: '0',
  ADMIN_EMAILS: fake.USERS.tokAdmin.email,
  DEMO_PAYMENTS: process.env.DEMO_PAYMENTS ?? '1', VERCEL_ENV: process.env.VERCEL_ENV ?? 'preview'
});

const root = path.join(__dirname, '..');
const port = Number(process.argv[2] || 4173);

http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  if (url.pathname === '/__state') { res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify({ cases: fake.holder.state.cases, orders: fake.holder.state.orders, files: [...fake.holder.state.files], mails: fake.holder.state.mails.length, telegram: fake.holder.state.telegram })); }
  if (url.pathname.startsWith('/api/')) {
    const name = url.pathname.slice(5).replace(/[^a-z-]/g, '');
    const file = path.join(root, 'api', `${name}.js`);
    if (!fs.existsSync(file)) { res.statusCode = 404; return res.end('{}'); }
    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      let body = raw;
      try { body = raw ? JSON.parse(raw) : undefined; } catch {}
      const adapter = Object.assign(res, { status(code) { res.statusCode = code; return res; } });
      require(file)({ method: req.method, headers: req.headers, body }, adapter);
    });
    return;
  }
  const target = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const full = path.join(root, target);
  if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('Content-Type', full.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/javascript; charset=utf-8');
  fs.createReadStream(full).pipe(res);
}).listen(port, () => console.log(`BalkanCZ test server on http://localhost:${port}`));
