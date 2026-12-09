// probe-systems.mjs — verify each system by driving the live game: banks
// + harvest, rail ride, grove lighting, locks + multiball, wizard.
import { chromium } from '/home/hatch/workspace/pinball-entry-v16/dev/node_modules/playwright-core/index.mjs';

const BASE = process.env.GROVE_URL || 'http://localhost:8126/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

const snap = () => page.evaluate(() => {
  const g = window.__grove;
  return {
    phase: g.phase, score: g.scoring.score, spores: g.spores, harvests: g.harvests,
    banks: g.banks.map((s) => `${s.name}:${s.targets.filter((t) => t.lit).length}/3:h${s.harvests}`).join(' '),
    tour: g.tour.lit.map((v) => (v ? '1' : '0')).join(''),
    rides: g.rides, mult: g.scoring.multiplier,
    locks: g.locks.map((l) => `${l.id}:${l.lit ? 'lit' : l.locked ? 'locked' : '-'}`).join(','),
    jam: g.multiball.active, balls: g.balls.length, wizard: g.wizard.active, wizardLit: g.wizard.lit,
    log: (g.scoring.log || []).slice(-4).map((l) => `${l.label}=${l.value}`),
  };
});
const drop = (x, y, vx = 0, vy = 150) => page.evaluate(({ x, y, vx, vy }) => {
  const g = window.__grove;
  const b = g.balls[0];
  if (!b) return false;
  b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.rail = false;
  return true;
}, { x, y, vx, vy });

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
await page.keyboard.down('Space');
await page.waitForTimeout(900);
await page.keyboard.up('Space');
await page.waitForTimeout(1200);
console.log('launched:', JSON.stringify(await snap()));

// 1. Banks: drop the ball onto each CAP target.
for (const x of [240, 320, 400]) {
  await drop(x, 380, 0, 200);
  await page.waitForTimeout(700);
}
console.log('after CAP drops:', JSON.stringify(await snap()));
// 2. Rail: enter at speed.
await drop(150, 260, -500, 400);
await page.waitForTimeout(300);
console.log('rail entry:', JSON.stringify(await snap()));
await page.waitForTimeout(1400);
console.log('after ride:', JSON.stringify(await snap()));
// 3. Grove: give spores, hit the GROVE target.
await page.evaluate(() => { window.__grove.spores = 12; });
await drop(480, 660, 0, 250);
await page.waitForTimeout(600);
console.log('after GROVE hit:', JSON.stringify(await snap()));
// 4. Locks: light all three, pass each lane.
await page.evaluate(() => { window.__grove.locks.forEach((l) => { l.lit = true; }); });
await drop(90, 280, 0, 200);
await page.waitForTimeout(500);
console.log('after left lock:', JSON.stringify(await snap()));
await drop(820, 280, 0, 200);
await page.waitForTimeout(500);
console.log('after right lock:', JSON.stringify(await snap()));
await drop(480, 560, 0, 200);
await page.waitForTimeout(800);
console.log('after centre lock (swarm?):', JSON.stringify(await snap()));
// 5. Wizard: four groves lit + all banks harvested; hitting GROVE lights
// the fifth grove (which lights the wizard), hitting it again starts it.
await page.evaluate(() => {
  const g = window.__grove;
  g.tour.lit = [true, true, true, true, false];
  g.tour.next = 4;
  g.banks.forEach((b) => { b.harvests = 1; });
  g.spores = 20;
  g.multiball.active = false;
});
await drop(480, 660, 0, 250);
await page.waitForTimeout(600);
console.log('after CANOPY grove lit:', JSON.stringify(await snap()));
await drop(480, 660, 0, 250);
await page.waitForTimeout(600);
console.log('after wizard GROVE hit:', JSON.stringify(await snap()));
// Wizard jackpot: hit GROVE once more while the wizard runs.
await drop(480, 660, 0, 250);
await page.waitForTimeout(600);
console.log('after wizard jackpot:', JSON.stringify(await snap()));
console.log('errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
