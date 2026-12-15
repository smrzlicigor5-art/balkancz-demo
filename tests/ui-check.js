// Browser check of the page against tests/dev-server.js (fake Supabase, demo payments on).
// Run: node tests/ui-check.js [outDir]   (needs Playwright + Chromium)
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const PORT = 4173;
const BASE = `http://localhost:${PORT}`;
const out = process.argv[2] || path.join(__dirname, '..', 'test-output');
fs.mkdirSync(out, { recursive: true });
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: Boolean(ok), detail }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` – ${detail}` : ''}`); };

const session = (token, user) => JSON.stringify({ access_token: token, token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: `r-${token}`, user: { id: user.id, email: user.email, aud: 'authenticated', role: 'authenticated' } });
const USERS = require('./fake-supabase').USERS;

async function newPage(browser, { width = 375, height = 812, token, experts } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'hr-HR' });
  await context.route('https://fake.supabase.co/**', route => route.fulfill({ status: 401, body: '{}' }));
  if (token) await context.addInitScript(([key, value]) => localStorage.setItem(key, value), ['sb-fake-auth-token', session(token, USERS[token])]);
  if (experts !== undefined) await context.route('**/site.config.js', async route => { const response = await route.fetch(); await route.fulfill({ response, body: (await response.text()) + '\nwindow.SITE.experts = ' + JSON.stringify(experts) + ';' }); });
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', error => page.errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') page.errors.push(message.text()); });
  return page;
}

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, 'dev-server.js'), String(PORT)], { stdio: 'ignore' });
  await new Promise(resolve => setTimeout(resolve, 800));
  const browser = await chromium.launch();
  const pdf = path.join(out, 'sinteticki-dokument.pdf');
  fs.writeFileSync(pdf, '%PDF-1.4\n% Synthetic test document, fictional data only\n');
  try {
    // 1. Logged out, mobile 375 px
    let page = await newPage(browser);
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1');
    check('no fictional experts in default homepage', !/Jelena|Draško|Amira|Verificirani stručnjak|Verified expert/i.test(await page.locator('body').innerText()));
    await page.click('[data-lang="hr"]');
    check('home h1 (HR)', (await page.textContent('h1')).includes('Praktičan portal za ljude s Balkana koji svoj život grade u Češkoj.'));
    check('six quick actions', await page.locator('[data-testid="quick-help"] button').count() === 6);
    for (const lang of ['sr','bs','hr','mk','ro','uk','cs','en']) {
      await page.click(`[data-lang="${lang}"]`);
      check(`no fictional experts (${lang})`, !/Jelena|Draško|Amira|Verificirani stručnjak|Verifikovani stručnjak|Верифіковани|Верифициран|Верификуван стручњак|Перевірений фахівець|Specialist verificat|Verified expert/i.test(await page.locator('body').innerText()));
    }
    await page.click('[data-lang="hr"]');
    check('payslip price + demo label', (await page.textContent('[data-service="payslip"]')).includes('299 Kč') && (await page.textContent('[data-service="payslip"]')).includes('Fiktivna cijena za prikaz'));
    check('contract price', (await page.textContent('[data-service="contract"]')).includes('499 Kč'));
    check('other demo prices', (await page.textContent('#usluge')).includes('800–1.500 Kč'));
    const overflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, wide: [...document.querySelectorAll('body *')].filter(el => el.getBoundingClientRect().right > window.innerWidth + 1).slice(0, 5).map(el => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`) }));
    check('no horizontal scroll at 375', overflow.sw <= overflow.iw, `scrollWidth ${overflow.sw} > ${overflow.iw}; ${overflow.wide.join(' | ')}`);
    await page.screenshot({ path: path.join(out, 'home-375-hr.png'), fullPage: true });
    await page.click('[data-ask="primary"]');
    check('logged-out service opens registration', await page.isVisible('#auth-title') && (await page.textContent('#auth-title')).includes('registracija'));
    await page.click('text=Već imaš račun? Prijavi se');
    check('forgot password link', await page.isVisible('text=Zaboravljena lozinka?'));
    await page.click('text=Zaboravljena lozinka?');
    check('reset mode', (await page.textContent('#auth-title')).includes('Obnova lozinke'));
    await page.keyboard.press('Escape');
    await page.locator('[data-service="payslip"] button').click();
    check('logged-out order opens auth', await page.isVisible('#auth-title'));
    await page.keyboard.press('Escape');
    await page.goto(`${BASE}/?view=forms`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Obrasci za preuzimanje');
    check('forms page lists 11 forms', (await page.$$('article[id^="form-"]')).length === 11);
    check('forms locked when logged out', (await page.$$('a[href*="ipc.gov.cz/wp-content"]')).length === 0);
    await page.goto(`${BASE}/?view=privacy`, { waitUntil: 'networkidle' });
    check('privacy draft banner HR+RO', (await page.textContent('[data-testid="draft-banner"]')).includes('Nacrt – prije javnog lansiranja treba pregled pravnika') && (await page.textContent('[data-testid="draft-banner"]')).includes('Proiect – înainte'));
    check('privacy region', (await page.textContent('main')).includes('eu-central-1'));
    await page.goto(`${BASE}/?view=terms`, { waitUntil: 'networkidle' });
    check('terms draft banner', (await page.textContent('[data-testid="draft-banner"]')).includes('Nacrt'));
    check('terms mention demo billing', (await page.textContent('main')).includes('naplata nije uključena'));
    await page.goto(`${BASE}/?view=visas`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="visas-page"]');
    check('visas: title and highlighted personal assistance', (await page.textContent('[data-testid="visas-title"]')).includes('Vize, boravak i OAMP') && (await page.textContent('[data-testid="assistance-highlight"]')).includes('od 1.500'));
    check('visas: 10 categories incl. B2B (9 accordions + B2B section)', (await page.$$('[data-testid="catalog-category"]')).length === 9 && (await page.$$('[data-testid="b2b-section"]')).length === 1);
    check('visas: 15 B2B rows with business-quote button', (await page.$$('[data-testid="b2b-section"] [data-testid="service-row"]')).length === 15 && (await page.textContent('[data-testid="b2b-section"]')).includes('Zatražite poslovnu ponudu'));
    await page.click('[data-testid="catalog-category"] >> nth=0 >> button');
    check('visas: first category opens with 12 services, all with "od"', (await page.$$('#cat-c1 [data-testid="service-row"]')).length === 12 && (await page.$$eval('#cat-c1 [data-testid="service-price"]', els => els.every(el => el.textContent.startsWith('od ')))));
    check('visas: general terms shown (8)', (await page.$$('[data-testid="visas-terms"] li')).length === 8);
    check('visas: nav item sits before Obrasci', await page.evaluate(() => { const names = [...document.querySelectorAll('nav[aria-label="Main navigation"] button')].map(b => b.textContent.trim()); return names.indexOf('Vize i boravak') === names.indexOf('Obrasci') - 1 && names.indexOf('Obrasci') > 0; }));
    await page.click('[data-testid="visas-cta-free"]');
    check('visas: apply while logged out opens registration (existing flow)', await page.waitForSelector('#auth-title', { timeout: 5000 }).then(() => true, () => false));
    await page.keyboard.press('Escape');
    for (const lang of ['sr', 'bs', 'mk', 'ro', 'uk', 'cs', 'en']) {
      await page.evaluate(code => localStorage.setItem('balkancz-lang', code), lang);
      await page.goto(`${BASE}/?view=visas`, { waitUntil: 'networkidle' });
      check(`visas: renders in ${lang}`, (await page.textContent('[data-testid="visas-title"]')).length > 20 && (await page.$$('[data-testid="b2b-section"] [data-testid="service-row"]')).length === 15);
    }
    await page.evaluate(() => localStorage.setItem('balkancz-lang', 'hr'));
    check('no page errors (logged out)', page.errors.filter(e => !/favicon|401/.test(e)).length === 0, page.errors.join(' | ').slice(0, 300));
    await page.context().close();

    for (const verified of [true, false]) {
      const probe = await newPage(browser, { experts: [{id:'test-expert', name:'Synthetic QA profile', spec:'QA', bio:'Synthetic fixture', languages:['hr'], verified}] });
      await probe.goto(BASE, {waitUntil:'networkidle'});
      await probe.click('[data-lang="hr"]');
      const body = await probe.locator('body').innerText();
      check('configured expert visible ' + verified, body.includes('Synthetic QA profile'));
      check('badge matches verified ' + verified, body.includes('Verificirani stručnjak') === verified);
      await probe.context().close();
    }
    const empty = await newPage(browser, {experts:[]});
    await empty.goto(BASE,{waitUntil:'networkidle'});
    await empty.click('[data-lang="hr"]');
    check('empty expert section hidden', !(await empty.locator('body').innerText()).includes('Stručnjaci i partneri'));
    await empty.context().close();

    // 2. Signed in as user A: pending action resumes, forms links, order flow, inquiry
    page = await newPage(browser, { token: 'tokA' });
    await page.goto(BASE, { waitUntil: 'networkidle' });
    try { await page.waitForSelector('text=Moj račun', { state: 'attached', timeout: 8000 }); } catch (e) {
      const info = await page.evaluate(async () => ({ keys: Object.keys(localStorage), lang: localStorage.getItem('balkancz-lang'), nav: navigator.language, sb: typeof window.supabase, cfg: await fetch('/api/config').then(r => r.text()).catch(String), header: (document.querySelector('header') || {}).innerText }));
      check('DIAG session not visible', false, JSON.stringify(info).slice(0, 600) + ' errors=' + page.errors.join(' | ').slice(0, 300));
      throw e;
    }
    await page.goto(`${BASE}/?view=forms`, { waitUntil: 'networkidle' });
    await page.waitForSelector('a[href*="ipc.gov.cz/wp-content"]');
    check('forms links delivered after login', (await page.$$('a[href*="ipc.gov.cz"], a[href*="vzp.cz/formulare"], a[href*="cssz.gov.cz/documents"], a[href*="financnisprava.gov.cz/assets"], a[href*="adisspr"], a[href*="rzp.gov.cz"]')).length >= 11);
    await page.click('#form-vzp-prihlaska >> text=Trebam pomoć s popunjavanjem');
    await page.waitForSelector('#intake-title');
    check('help opens inquiry with form chip', (await page.textContent('[role="dialog"]')).includes('Přihláška pojištěnce'));
    check('help preselects category', await page.$eval('[role="dialog"] select', el => el.value) === 'health');
    await page.keyboard.press('Escape');
    await page.click('header button[aria-label="Balkanis"]');
    await page.locator('[data-service="payslip"] button').click();
    await page.waitForSelector('[data-testid="order-modal"]');
    check('order review shows 299 Kč demo', (await page.textContent('[data-testid="order-price"]')).includes('299'));
    await page.click('[data-testid="order-modal"] >> text=Nastavi');
    await page.click('text=Nastavi na plaćanje');
    check('order without file blocked', await page.isVisible('[data-testid="order-modal"] [role="alert"]'));
    await page.setInputFiles('[data-testid="order-file"]', pdf);
    await page.check('input[name="order-consent"]');
    await page.check('input[name="order-special-consent"]');
    await page.screenshot({ path: path.join(out, 'order-document-375.png') });
    await page.click('text=Nastavi na plaćanje');
    await page.waitForSelector('[data-testid="demo-banner"]');
    check('demo payment banner', (await page.textContent('[data-testid="demo-banner"]')).includes('DEMO NAČIN RADA'));
    await page.screenshot({ path: path.join(out, 'order-pay-375.png') });
    await page.dblclick('text=Potvrdi testnu uplatu');
    await page.waitForSelector('[data-testid="order-reference"]');
    check('order confirmed', (await page.textContent('[data-testid="order-modal"]')).includes('Plaćeno – čeka obradu'));
    await page.click('text=Moje narudžbe');
    await page.waitForSelector('[data-testid="my-orders"]');
    check('account lists order status', (await page.textContent('[data-testid="my-orders"]')).includes('Plaćeno – čeka obradu'));
    let state = await (await fetch(`${BASE}/__state`)).json();
    check('one order, paid, server price', state.orders.length === 1 && state.orders[0].status === 'placeno' && state.orders[0].price_czk === 299);
    check('order doc stored per user', state.files.some(f => f.startsWith(`users/${USERS.tokA.id}/orders/`)));

    // contract order in Romanian
    await page.click('[data-lang="ro"]');
    await page.click('header button[aria-label="Balkanis"]');
    await page.locator('[data-service="contract"] button').click();
    await page.waitForSelector('[data-testid="order-modal"]');
    check('RO order price + label', (await page.textContent('[data-testid="order-modal"]')).includes('499 Kč') && (await page.textContent('[data-testid="order-modal"]')).includes('Preț fictiv, doar pentru afișare'));
    await page.click('[data-testid="order-modal"] >> text=Continuă');
    await page.setInputFiles('[data-testid="order-file"]', pdf);
    await page.check('input[name="order-consent"]');
    await page.check('input[name="order-special-consent"]');
    await page.click('text=Continuă la plată');
    await page.waitForSelector('[data-testid="demo-banner"]');
    await page.click('text=Confirmă plata de test');
    await page.waitForSelector('[data-testid="order-reference"]');
    check('RO contract order confirmed', (await page.textContent('[data-testid="order-modal"]')).includes('Comanda este confirmată'));
    await page.keyboard.press('Escape');

    // inquiry with document, double submit
    await page.click('[data-lang="hr"]');
    await page.click('[data-ask="primary"]');
    await page.waitForSelector('#intake-title');
    const dialog = page.locator('[role="dialog"]');
    await dialog.locator('input[type="email"]').fill('ana@example.test');
    await dialog.locator('input[type="text"]').first().fill('Test Testić');
    await dialog.locator('input[type="tel"]').fill('+420 700 000 000');
    await dialog.locator('textarea').fill('Izmišljeni testni opis dopisa.');
    await dialog.locator('input[type="file"]').setInputFiles(pdf);
    await dialog.locator('input[type="checkbox"]').first().check();
    await dialog.locator('[data-testid="special-consent"]').check();
    await dialog.locator('button[type="submit"]').dblclick();
    await page.waitForSelector('text=Upit je zaprimljen', { timeout: 10000 });
    state = await (await fetch(`${BASE}/__state`)).json();
    check('inquiry saved once with owner', state.cases.length === 1 && state.cases[0].user_id === USERS.tokA.id && state.cases[0].problem_id === 'general');
    check('inquiry document under user folder', state.files.some(f => f.startsWith(`users/${USERS.tokA.id}/cases/`)));
    check('email mentioned only when sent', !(await page.textContent('[role="dialog"]')).includes('Potvrdu smo poslali'));
    check('no page errors (signed in)', page.errors.filter(e => !/favicon|401/.test(e)).length === 0, page.errors.join(' | ').slice(0, 300));
    await page.context().close();

    // P1: mobile admin-to-account reply; use the inquiry created above.
    const replyText = 'Sintetički odgovor za P1 test.';
    const caseRef = state.cases[0].id.slice(0,8).toUpperCase();
    page = await newPage(browser, {width:375, token:'tokAdmin'});
    await page.goto(BASE + '/?view=admin', {waitUntil:'networkidle'});
    const card = page.locator('[data-testid="admin-cases"] article').filter({hasText:caseRef});
    await card.waitFor();
    check('P1 default status closed', await card.locator('[data-testid="reply-status"]').inputValue() === 'zatvoreno');
    await card.locator('[data-testid="reply-status"]').selectOption('u_obradi');
    await card.getByLabel('Odgovor', {exact:true}).fill(replyText);
    await card.getByRole('button',{name:'Pošalji odgovor',exact:true}).click();
    await card.getByRole('button',{name:'Potvrdi slanje',exact:true}).click();
    await card.getByText(replyText,{exact:true}).waitFor();
    check('P1 admin sees saved reply', await card.getByText(replyText,{exact:true}).isVisible());
    state = await (await fetch(BASE + '/__state')).json();
    check('P1 status saved with reply', state.cases[0].status === 'u_obradi' && state.cases[0].reply === replyText && Boolean(state.cases[0].replied_at));
    await page.context().close();

    page = await newPage(browser, {width:375,token:'tokA'});
    await page.goto(BASE, {waitUntil:'networkidle'});
    await page.click('[data-lang="hr"]');
    await page.click('button[aria-label="Menu"]');
    await page.click('nav[aria-label="Mobile navigation"] >> text=Moj račun');
    const replyDetails = page.locator('li').filter({hasText:caseRef}).locator('details');
    await replyDetails.getByText('Novi odgovor',{exact:true}).waitFor();
    check('P1 owner sees new reply badge', await replyDetails.getByText('Novi odgovor',{exact:true}).isVisible());
    await replyDetails.locator('summary').click();
    await replyDetails.getByText(replyText,{exact:true}).waitFor();
    check('P1 owner reads answer', await replyDetails.getByText(replyText,{exact:true}).isVisible());
    await replyDetails.getByText('Novi odgovor',{exact:true}).waitFor({state:'detached', timeout:5000}).catch(() => {});
    check('P1 badge cleared after opening', await replyDetails.getByText('Novi odgovor',{exact:true}).count() === 0);
    await page.context().close();

    // 3. User B sees nothing of A
    page = await newPage(browser, { token: 'tokB' });
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.click('button[aria-label="Menu"]');
    await page.click('nav[aria-label="Mobile navigation"] >> text=Moj račun');
    await page.waitForSelector('text=Još nemaš narudžbi.');
    check('user B sees no orders of A', true);
    await page.context().close();

    // 4. Desktop screenshots
    page = await newPage(browser, { width: 1280, height: 900 });
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(out, 'home-1280-hr.png'), fullPage: true });
    await page.click('[data-lang="ro"]');
    check('home h1 (RO)', (await page.textContent('h1')).includes('Un portal practic'));
    await page.screenshot({ path: path.join(out, 'home-1280-ro.png'), fullPage: true });
    await page.context().close();
  } catch (error) {
    check('script error', false, error.message.split('\n').slice(0, 4).join(' / ') + ' @ ' + ((error.stack || '').split('\n').find(l => l.includes('ui-check.js')) || '').trim());
  } finally {
    await browser.close();
    server.kill();
    const failed = results.filter(r => !r.ok).length;
    console.log(`\n${results.length - failed}/${results.length} passed`);
    process.exit(failed ? 1 : 0);
  }
})();
