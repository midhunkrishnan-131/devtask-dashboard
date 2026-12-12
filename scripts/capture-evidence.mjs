import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:5500';
const root = process.cwd();
const evidence = path.join(root, 'evidence');
const statesDir = path.join(evidence, 'states');
const responsiveDir = path.join(evidence, 'responsive');
const keyboardDir = path.join(evidence, 'keyboard');
for (const dir of [statesDir, responsiveDir, keyboardDir]) await fs.mkdir(dir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const failures = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
page.on('console', message => { if (message.type() === 'error' || message.type() === 'warning') failures.push(`console ${message.type()}: ${message.text()}`); });
page.on('pageerror', error => failures.push(`pageerror: ${error.message}`));

// Capture each deliberately exposed QA state at a consistent desktop viewport.
for (const state of ['loading', 'empty', 'error', 'success']) {
  await page.goto(`${baseURL}/?state=${state}`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(statesDir, `state-${state}.png`), fullPage: true });
}

// Capture the required viewport matrix using the real application route.
const viewports = [
  ['viewport-320.png', 320, 640],
  ['viewport-768.png', 768, 1024],
  ['viewport-1024.png', 1024, 768],
  ['viewport-1440.png', 1440, 900],
  ['viewport-landscape.png', 844, 390]
];
for (const [name, width, height] of viewports) {
  await page.setViewportSize({ width, height });
  await page.goto(`${baseURL}/?state=success`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(responsiveDir, name), fullPage: true });
}

// Keyboard-only demonstration recording. All navigation/actions below are keyboard events.
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: keyboardDir, size: { width: 1280, height: 800 } }
});
const keyboardPage = await context.newPage();
keyboardPage.on('console', message => { if (message.type() === 'error' || message.type() === 'warning') failures.push(`keyboard console ${message.type()}: ${message.text()}`); });
keyboardPage.on('pageerror', error => failures.push(`keyboard pageerror: ${error.message}`));
await keyboardPage.goto(`${baseURL}/?state=success`, { waitUntil: 'networkidle' });
await keyboardPage.keyboard.press('Tab'); // skip link
await keyboardPage.keyboard.press('Enter'); // move to main content
await keyboardPage.keyboard.press('Tab'); // New task link
await keyboardPage.keyboard.press('Enter'); // navigate to the form
await keyboardPage.waitForTimeout(300);
await keyboardPage.keyboard.type('Keyboard demo task');
await keyboardPage.keyboard.press('Tab');
await keyboardPage.keyboard.type('Created using keyboard input only.');
await keyboardPage.keyboard.press('Tab'); // priority
await keyboardPage.keyboard.press('Tab'); // due date
await keyboardPage.keyboard.press('Tab'); // create button
await keyboardPage.keyboard.press('Enter');
await keyboardPage.waitForTimeout(700);
await keyboardPage.screenshot({ path: path.join(keyboardDir, 'keyboard-journey-final.png'), fullPage: true });
await context.close(); // flushes the recorded webm

await fs.writeFile(path.join(evidence, 'console-check.txt'), failures.length ? failures.join('\n') + '\n' : 'No console warnings/errors or uncaught page errors were observed by the capture script.\n');
await browser.close();
console.log(`Evidence capture complete. Console findings: ${failures.length}.`);
if (failures.length) process.exitCode = 1;
