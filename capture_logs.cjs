const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  page.on('console', msg => {
    console.log(`[CONSOLE] ${msg.type()}: ${msg.text()}`);
  });

  page.on('pageerror', err => {
    console.log(`[ERROR] ${err.message}`);
  });

  const urls = ['http://localhost:3001', 'http://localhost:3000'];
  let success = false;

  for (const url of urls) {
    try {
      console.log(`Attempting to visit ${url}...`);
      await page.goto(url, { timeout: 5000, waitUntil: 'load' });
      console.log(`Successfully reached ${url}`);
      success = true;
      // Wait a bit for async logs
      await new Promise(resolve => setTimeout(resolve, 5000));
      break;
    } catch (e) {
      console.log(`Failed to reach ${url}: ${e.message}`);
    }
  }

  if (!success) {
    console.log('Could not reach either localhost:3001 or localhost:3000');
  }

  await browser.close();
})();
