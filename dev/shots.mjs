// shots.mjs — take the four staged screenshots for the dossier.
import { chromium } from '/home/hatch/workspace/pinball-entry-v16/dev/node_modules/playwright-core/index.mjs';
import { writeFileSync } from 'node:fs';

const BASE = process.env.GROVE_URL || 'http://localhost:8126/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const SHOTS = [
  { name: '01-cover.jpg', query: '?shot=cover&seed=1' },
  { name: '02-aim.jpg', query: '?shot=aim&seed=1' },
  { name: '03-swarm.jpg', query: '?shot=swarm&seed=1' },
  { name: '04-proof.jpg', query: '?shot=proof&seed=1' },
];

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
for (const s of SHOTS) {
  await page.goto(BASE + s.query, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
  writeFileSync(`screenshots/${s.name}`, buf);
  console.log(s.name, buf.length, 'bytes');
}
console.log('errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
