// en 模式冒烟：书桌/书页 HUD 英文、bi/ja 回归不变。
// 用法：node scratch/en-smoke.mjs  （需要 npm run dev 已在 5188 端口跑着）
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire(path.join('C:', 'Users', 'amane', 'AppData', 'Roaming', 'npm', 'node_modules', 'playwright', 'package.json'));
const { chromium } = require('playwright-core');

const URL = 'http://127.0.0.1:5188/';
const browser = await chromium.launch();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const setLang = async (l) => {
  await page.goto(URL, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.evaluate((v) => { try { localStorage.setItem('livebook.lang', v); } catch {} }, l);
  await page.reload({ waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(2500);
};

// 1) en 模式书桌
await setLang('en');
const brandEn = await page.locator('#hud-top .brand b').first().textContent().catch(() => null);
const segEn = await page.locator('#lang-seg button[aria-pressed="true"]').getAttribute('data-lang');
console.log('home en  brand:', JSON.stringify(brandEn), ' pressed:', segEn);

// 2) en 模式打开一本书（八下物理，有占位页）
await page.goto(URL + '?book=wuli-8x', { waitUntil: 'networkidle' }).catch(() => {});
await page.waitForTimeout(6000);
const toc = await page.locator('#btn-toc').textContent().catch(() => null);
const live = await page.locator('#btn-live').textContent().catch(() => null);
const pageLabel = await page.locator('#page-label').textContent().catch(() => null);
const desk = await page.locator('#btn-shelf').textContent().catch(() => null);
console.log('book en  toc:', JSON.stringify(toc?.trim()), ' live:', JSON.stringify(live?.trim()), ' page:', JSON.stringify(pageLabel?.trim()), ' shelf:', JSON.stringify(desk?.trim()));

// 目录抽屉
await page.locator('#btn-toc').click();
await page.waitForTimeout(800);
const drawerTitle = await page.locator('#drawer-title').textContent().catch(() => null);
console.log('book en  drawer-title:', JSON.stringify(drawerTitle?.trim()));

// 3) ja 回归
await setLang('ja');
const tocJa = await page.locator('#btn-toc').textContent().catch(() => null);
const pageLabelJa = await page.locator('#page-label').textContent().catch(() => null);
console.log('book ja  toc:', JSON.stringify(tocJa?.trim()), ' page:', JSON.stringify(pageLabelJa?.trim()));

// 4) bi 回归
await setLang('bi');
const tocBi = await page.locator('#btn-toc').textContent().catch(() => null);
const hintBi = await page.locator('#hint').textContent().catch(() => null);
console.log('book bi  toc:', JSON.stringify(tocBi?.trim()), ' hint:', JSON.stringify(hintBi?.slice(0, 40)));

console.log(errors.length ? '\n报错 ' + errors.length + ' 条：\n' + errors.slice(0, 6).join('\n') : '\n零报错');
await browser.close();
