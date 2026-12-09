// probe-launch.mjs — launch once and trace the ball every 100ms.
import { chromium } from '/home/hatch/workspace/pinball-entry-v16/dev/node_modules/playwright-core/index.mjs';

const BASE = process.env.GROVE_URL || 'http://localhost:8126/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 1280 } });
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
await page.keyboard.down('Space');
await page.waitForTimeout(900);
await page.keyboard.up('Space');
for (let i = 0; i < 30; i++) {
  await page.waitForTimeout(100);
  const s = await page.evaluate(() => {
    const g = window.__grove;
    const b = g.balls[0];
    return b ? { x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), rail: !!b.rail, ready: g.plunger.ballReady } : null;
  });
  console.log(`${(i + 1) * 100}ms`, JSON.stringify(s));
  if (s && s.ready) break;
}
await browser.close();
