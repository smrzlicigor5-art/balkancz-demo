// Potvrda e-pošte i reset lozinke gumbom: token se ne smije potrošiti pri učitavanju stranice.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const LANGS = ['hr', 'sr', 'bs', 'mk', 'ro', 'uk', 'cs', 'en'];

function run(search) {
  const start = html.indexOf('const CONFIRM_TYPES');
  const end = html.indexOf('})();', html.indexOf('const CONFIRM_LINK')) + 5;
  const code = html.slice(start, end) + '\nresult = CONFIRM_LINK;';
  const calls = [];
  const sandbox = { LANG_CODES: LANGS, URLSearchParams, result: undefined, window: { location: { search, pathname: '/' }, history: { replaceState: (a, b, url) => calls.push(url) } } };
  vm.runInNewContext(code, sandbox);
  return { link: sandbox.result, calls };
}
const HASH = 'a'.repeat(56);

test('valjan link: token se čita u memoriju i odmah miče iz adrese; ništa se ne troši', () => {
  const { link, calls } = run(`?confirm=signup&token_hash=${HASH}&lang=en&view=privacy`);
  assert.deepEqual({ ...link }, { type: 'signup', hash: HASH, lang: 'en' });
  assert.deepEqual(calls, ['/?view=privacy'], 'token_hash, confirm i lang uklonjeni, ostali parametri sačuvani');
  const r = run(`?confirm=recovery&token_hash=${HASH}`);
  assert.equal(r.link.type, 'recovery');
  assert.deepEqual(r.calls, ['/']);
});
test('nevaljani linkovi: nepoznata vrsta, loš oblik tokena, prazan token, strani jezik', () => {
  for (const q of [`?confirm=magiclink&token_hash=${HASH}`, `?confirm=email_change&token_hash=${HASH}`, `?confirm=signup&token_hash=short`, `?confirm=signup&token_hash=${'a'.repeat(300)}`,
    `?confirm=signup&token_hash=${encodeURIComponent('<script>alert(1)</script>aaaaaaaaaaaa')}`, `?confirm=signup`, `?token_hash=${HASH}`]) {
    const { link, calls } = run(q);
    assert.equal(link.type, 'invalid', q);
    assert.equal(link.hash, '', q);
    assert.deepEqual(calls, ['/'], q + ' – token se uklanja i kad je nevaljan');
  }
  assert.equal(run(`?confirm=signup&token_hash=${HASH}&lang=xx`).link.lang, null);
  assert.equal(run('?view=terms').link, null);
});
test('verifyOtp se poziva samo u runConfirm, a runConfirm samo na klik gumba', () => {
  assert.equal((html.match(/verifyOtp\(/g) || []).length, 1);
  const fn = html.slice(html.indexOf('const runConfirm'), html.indexOf('const finishConfirm'));
  assert.ok(fn.includes('verifyOtp('));
  assert.equal((html.match(/runConfirm\(/g) || []).length, 0, 'nigdje se ne poziva izravno');
  const refs = [...html.matchAll(/runConfirm/g)].length;
  assert.equal(refs, 2, 'definicija + onClick');
  assert.ok(/data-testid="confirm-button" onClick=\{runConfirm\}/.test(html));
  // dvostruki klik: zaštita i jednokratnost tokena
  assert.ok(fn.includes('confirmBusy.current') && fn.includes('confirmToken.current = null'));
});
test('nema preusmjeravanja na adresu iz URL-a (redirect_to, next, url, return)', () => {
  for (const name of ['redirect_to', 'next', 'redirect', 'return', 'returnTo', 'url']) assert.ok(!new RegExp(`searchParams\\.get\\('${name}'\\)|params\\.get\\('${name}'\\)|URLSearchParams\\([^)]*\\)\\.get\\('${name}'\\)`).test(html), name);
  // jedina navigacija je otvaranje potpisanog linka dokumenta koji vraća naš API (admin), nikad adresa iz URL-a
  const nav = html.match(/location\.(href|assign|replace)\s*=|location\.(assign|replace)\(/g) || [];
  assert.equal(nav.length, 2, 'samo opened.location.href i window.location.href = result.url (admin dokument)');
  const confirmCode = html.slice(html.indexOf('const CONFIRM_TYPES'), html.indexOf('const initialLang')) + html.slice(html.indexOf('const confirmFailed'), html.indexOf('const authError'));
  assert.ok(!/location\.(href|assign|replace)/.test(confirmCode), 'tok potvrde ne navigira');
});
test('tekstovi potvrde postoje na svih 8 jezika', () => {
  const keys = ['signupTitle', 'signupIntro', 'signupButton', 'recoveryTitle', 'recoveryIntro', 'recoveryButton', 'done', 'invalid'];
  for (const k of keys) { const m = html.match(new RegExp(`confirm: \\{[^\\n]*?${k}: '`, 'g')); assert.equal(m.length, 2, 'hr i ro: ' + k); }
  for (const l of ['sr', 'bs', 'mk', 'uk', 'cs', 'en']) {
    global.window = {}; delete require.cache[require.resolve(`../i18n/${l}.js`)]; require(`../i18n/${l}.js`);
    for (const k of keys) assert.ok(String(global.window.I18N[l][`copy|auth.confirm.${k}`] || '').trim(), l + ' ' + k);
  }
});
test('registracija šalje jezik u metapodacima (za predložak e-pošte i profil)', () => {
  assert.ok(html.includes("options: { data: { language: lang }"));
});

test('predlošci e-pošte: gumb vodi na SiteURL s token_hash, ne koriste ConfirmationURL ni RedirectTo, 8 jezika', () => {
  const dir = path.join(__dirname, '..', 'docs', 'email-predlosci');
  const expect = { 'confirm-signup.html': 'confirm=signup', 'reset-password.html': 'confirm=recovery' };
  for (const [file, marker] of Object.entries(expect)) {
    const t = fs.readFileSync(path.join(dir, file), 'utf8');
    const body = t.replace(/<!--[\s\S]*?-->/, '');
    assert.ok(body.includes(`href="{{ .SiteURL }}/?${marker}&token_hash={{ .TokenHash }}&lang={{ .Data.language }}"`), file);
    assert.ok(!/ConfirmationURL|RedirectTo|\.Token\b/.test(body), file + ' ne smije koristiti ConfirmationURL/RedirectTo/Token');
    for (const name of ['Hrvatski', 'Srpski', 'Bosanski', 'Македонски', 'Română', 'Українська', 'Čeština', 'English']) assert.ok(body.includes(name), file + ' ' + name);
    assert.equal((body.match(/<a /g) || []).length, 1, 'jedan gumb');
  }
});
