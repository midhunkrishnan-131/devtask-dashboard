import { chromium } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:5500';
const browser = await chromium.launch({ headless: true });
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

try {
  await page.goto(`${baseURL}/?state=success`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: /Good to see you/i }).waitFor();
  await page.getByRole('link', { name: /All tasks/i }).click();
  await page.getByRole('heading', { name: /All tasks/i }).waitFor();
  await page.getByLabel('Search tasks').fill('keyboard');
  await page.getByLabel('Filter tasks by status').selectOption('pending');
  await page.getByRole('link', { name: /Add a task/i }).click();
  await page.getByLabel(/Task title/).fill('Automated verification task');
  await page.getByRole('button', { name: /Create task/ }).click();
  await page.waitForFunction(() => localStorage.getItem('devtask.tasks.v1')?.includes('Automated verification task'));
  const widths = [320, 768, 1024, 1440, 844];
  const heights = [640, 1024, 768, 900, 390];
  for (let i = 0; i < widths.length; i++) {
    await page.setViewportSize({ width: widths[i], height: heights[i] });
    await page.goto(`${baseURL}/?state=success`, { waitUntil: 'domcontentloaded' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    if (overflow) errors.push(`Horizontal overflow at ${widths[i]}x${heights[i]}`);
  }
  for (const state of ['loading', 'empty', 'error', 'success']) {
    await page.goto(`${baseURL}/?state=${state}`, { waitUntil: 'domcontentloaded' });
    if (state === 'loading') await page.locator('#task-list[aria-busy="true"]').waitFor();
    if (state === 'error') await page.getByRole('button', { name: /Try again/ }).waitFor();
  }
} catch (e) {
  errors.push(`Verification failure: ${e.message}`);
} finally {
  await browser.close();
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Automated functional checks passed. This does not replace manual screen-reader, slow-network, or Lighthouse testing.');
}
