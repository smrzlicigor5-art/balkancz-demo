// Live check of the order + demo payment flow on the Preview deployment (creates real test orders).
// PREVIEW_URL='https://...vercel.app/?_vercel_share=...' TEST_A_PASSWORD=... TEST_B_PASSWORD=... node tests/preview-orders.js
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const url = new URL(process.env.PREVIEW_URL || ''); const BASE = url.origin; const SHARE = url.search;
  const pw = [process.env.TEST_A_PASSWORD, process.env.TEST_B_PASSWORD]; if (!pw[0] || !pw[1]) throw new Error('Set PREVIEW_URL, TEST_A_PASSWORD and TEST_B_PASSWORD');
  fs.mkdirSync('test-output', { recursive: true });
  const browser = await chromium.launch();
  const runs = [['exyu', 375, 'payslip', 'balkancz-test-a@example.com', pw[0], '299'], ['ro', 1280, 'contract', 'balkancz-test-b@example.com', pw[1], '499']];
  for (const [lang, w, svc, email, pass, price] of runs) {
    const page = await (await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 })).newPage();
    page.on('pageerror', e => console.log('PAGEERROR', e.message));
    await page.goto(`${BASE}/${SHARE}`, { waitUntil: 'networkidle' });
    if (lang === 'ro') await page.click('button:has-text("RO")');
    await page.click(`[data-option="${svc}"]`);
    await page.waitForSelector('#auth-title');
    await page.locator('[role="dialog"] button', { hasText: /Već imaš račun|Ai deja cont/ }).click();
    await page.fill('[role="dialog"] input[type="email"]', email);
    await page.fill('[role="dialog"] input[type="password"]', pass);
    await page.click('[role="dialog"] button[type="submit"]');
    const m = '[data-testid="order-modal"]';
    await page.waitForSelector(m, { timeout: 20000 });
    console.log(lang, 'price', (await page.textContent('[data-testid="order-price"]')).trim(), 'unavailable?', await page.locator('[data-testid="orders-unavailable"]').count());
    await page.screenshot({ path: `test-output/order-1-review-${lang}.png` });
    await page.locator(`${m} button`, { hasText: /Nastavi|Continuă/ }).click();
    await page.setInputFiles('[data-testid="order-file"]', { name: 'test.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n% test\n') });
    await page.check('input[name="order-consent"]');
    await page.locator(`${m} button[type="submit"]`).click();
    await page.waitForSelector('[data-testid="demo-banner"]', { timeout: 20000 });
    console.log(lang, 'pay step price', (await page.textContent('[data-testid="order-price"]')).trim(), '| banner:', (await page.textContent('[data-testid="demo-banner"]')).slice(0, 90));
    await page.screenshot({ path: `test-output/order-2-pay-${lang}.png` });
    await page.locator(`${m} button.bg-coral`).click();
    await page.waitForSelector('[data-testid="order-reference"]', { timeout: 20000 });
    const ref = (await page.textContent('[data-testid="order-reference"]')).trim();
    console.log(lang, 'done', ref, '|', (await page.textContent(m)).replace(/\s+/g, ' ').slice(0, 300));
    await page.screenshot({ path: `test-output/order-3-done-${lang}.png` });
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    if (lang === 'ro') await page.click('button:has-text("RO")');
    if (w < 640) { await page.click('button[aria-label="Menu"]'); await page.click('nav[aria-label="Mobile navigation"] >> text=Moj račun'); } else await page.click('header >> text=Contul meu');
    await page.waitForSelector('[data-testid="my-orders"]', { timeout: 15000 });
    const t = await page.textContent('[data-testid="my-orders"]');
    console.log(lang, 'account has new order:', t.includes(ref), '| 0D0D0D0D visible:', t.includes('0D0D0D0D'));
    await page.screenshot({ path: `test-output/order-4-account-${lang}.png`, fullPage: true });
  }
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
