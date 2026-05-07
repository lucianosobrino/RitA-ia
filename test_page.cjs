const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));
  try {
    await page.goto('http://localhost:3001', { timeout: 30000 });
    await page.waitForTimeout(5000);
  } catch (e) {
    console.log('PAGE GOTO ERROR:', e.message);
  } finally {
    await browser.close();
  }
})();
