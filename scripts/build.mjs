// Gradi /app.js, /admin.js i /styles.css iz /src. Pokretanje: npm run build:assets
// (lokalno; Vercel poslužuje već izgrađene datoteke iz repozitorija).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const resolveDep = name => { try { return require.resolve(name, { paths: [root] }); } catch { return require.resolve(name, { paths: ['/opt/npm-tools/node_modules'] }); } };
const esbuild = await import(resolveDep('esbuild'));
const nodePaths = [path.join(root, 'node_modules'), '/opt/npm-tools/node_modules'];

for (const [entry, out] of [['src/app-entry.js', 'app.js'], ['src/admin-entry.js', 'admin.js']]) {
  if (!fs.existsSync(path.join(root, entry.replace('-entry.js', '.jsx')))) continue;
  await esbuild.build({
    entryPoints: [path.join(root, entry)], outfile: path.join(root, out), bundle: true, minify: true, format: 'iife',
    target: ['es2019'], loader: { '.jsx': 'jsx' }, jsx: 'transform', define: { 'process.env.NODE_ENV': '"production"' },
    nodePaths, legalComments: 'none', logLevel: 'warning'
  });
  console.log('built', out, fs.statSync(path.join(root, out)).size, 'B');
}

// Tailwind (v4) – statični CSS samo s klasama koje se stvarno koriste.
const twDir = path.dirname(resolveDep('tailwindcss/package.json'));
const { compile } = await import(path.join(twDir, 'dist/lib.mjs'));
const theme = `@import "tailwindcss";
@theme {
  --color-trust: #0E0F12; --color-trust-deep: #0E0F12; --color-trust-light: #EDEDEA;
  --color-coral: #E5533D; --color-coral-dark: #C94530; --color-coral-light: #FCEBE7;
  --color-sky: #E5533D; --color-sky-light: #FCEBE7;
  --color-ink: #0E0F12; --color-ink-soft: #55575D; --color-ink-faint: #8A8C92;
  --color-paper: #F4F4F2; --color-line: #E6E6E3;
  --font-display: Geist, ui-sans-serif, system-ui, sans-serif; --font-body: Geist, ui-sans-serif, system-ui, sans-serif;
  --shadow-card: 0 1px 0 rgba(28,27,25,.05); --shadow-soft: 0 30px 60px -32px rgba(14,15,18,.35); --shadow-coral: none;
  --radius-card: 24px; --radius-item: 14px;
}
/* Ponašanje kao Tailwind v3 (zadana boja obruba, kursor na gumbima). */
@layer base {
  *, ::after, ::before, ::backdrop, ::file-selector-button { border-color: var(--color-line, currentColor); }
  button:not(:disabled), [role="button"]:not(:disabled) { cursor: pointer; }
  input::placeholder, textarea::placeholder { color: var(--color-ink-faint); }
}`;
const compiler = await compile(theme, { base: twDir, loadStylesheet: async (id) => { const file = id === 'tailwindcss' ? path.join(twDir, 'index.css') : id; return { content: fs.readFileSync(file, 'utf8'), base: twDir, path: file }; } });
const sources = ['src/app.jsx', 'src/admin.jsx', 'index.html', 'admin.html', 'templates.js'].filter(f => fs.existsSync(path.join(root, f))).map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
const candidates = new Set(sources.split(/[\s"'`{}()<>,;\\]+/).filter(Boolean));
const css = compiler.build([...candidates]) + '\n' + fs.readFileSync(path.join(root, 'src/base.css'), 'utf8');
const minified = (await esbuild.transform(css, { loader: 'css', minify: true })).code;
fs.writeFileSync(path.join(root, 'styles.css'), minified);
console.log('built styles.css', minified.length, 'B');
