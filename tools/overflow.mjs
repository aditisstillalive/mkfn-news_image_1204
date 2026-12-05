// overflow.mjs — open poster/index.html in headless Chromium and list every text that poster.js had to cut short
// (window.OVERFLOW), so a pass never ships an ellipsis by accident. Uses the playwright install beside judge-check.
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const require = createRequire(resolve(homedir(), '.makefun/tools/package.json'));
const { chromium } = require('playwright');
const exe = process.env.MKFN_CHROME || resolve(homedir(), '.cache/ms-playwright/chromium-1223/chrome-linux64/chrome');
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
await page.route('**/*', (route) => (route.request().url().startsWith('file:') ? route.continue() : route.abort()));
await page.goto('file://' + resolve('poster/index.html'));
await page.waitForFunction(() => window.RENDERED === true);
const cut = await page.evaluate(() => window.OVERFLOW || []);
await browser.close();
console.log(cut.length ? `overflow (${cut.length}): ${cut.join(' | ')}` : 'overflow: none');
