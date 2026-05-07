const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const errors = [];
  const consoleMessages = [];

  page.on('console', msg => {
    consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });

  page.on('pageerror', err => {
    errors.push(`Page Error: ${err.message}`);
  });

  try {
    console.log('Visiting http://[::1]:3000...');
    await page.goto('http://[::1]:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('#root', { timeout: 10000 });
    console.log('Page loaded successfully.');
  } catch (err) {
    console.log(`Failed to load http://[::1]:3000: ${err.message}`);
  }

  console.log('\n--- Console Messages ---');
  consoleMessages.forEach(msg => console.log(msg));

  console.log('\n--- Errors Found ---');
  if (errors.length === 0) {
    console.log('No errors found.');
  } else {
    errors.forEach(err => console.log(err));
  }

  await browser.close();
})();
