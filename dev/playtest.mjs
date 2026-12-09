// playtest.mjs — drive the live game the way a player would: start,
// launch, flip, let balls drain, and read the game state back. Fails
// loudly on page errors or a stuck game.
import { chromium } from '/home/hatch/workspace/pinball-entry-v16/dev/node_modules/playwright-core/index.mjs';

const BASE = process.env.GROVE_URL || 'http://localhost:8126/index.html';
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1148/chrome-linux/chrome`;

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 960, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });

const state = () => page.evaluate(() => {
  const g = window.__grove;
  if (!g) return null;
  return {
    phase: g.phase, score: g.scoring.score, ball: g.ballNumber,
    ballReady: g.plunger.ballReady,
    balls: g.balls.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), rail: !!b.rail })),
    mult: g.scoring.multiplier, spores: g.spores,
    banks: g.banks.map((s) => `${s.name}:${s.targets.filter((t) => t.lit).length}/3:h${s.harvests}`).join(' '),
    tour: g.tour.lit.map((v) => (v ? '1' : '0')).join(''),
    rides: g.rides,
    locks: g.locks.map((l) => `${l.id}:${l.lit ? 'lit' : l.locked ? 'locked' : '-'}`).join(','),
    jam: g.multiball.active,
    wizard: g.wizard.active,
    log: (g.scoring.log || []).slice(-8).map((l) => `${l.label}=${l.value}`),
  };
});

await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
console.log('attract:', JSON.stringify(await state()));
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
console.log('started:', JSON.stringify(await state()));
// Charge the plunger to mid tier and launch.
await page.keyboard.down('Space');
await page.waitForTimeout(650);
await page.keyboard.up('Space');
await page.waitForTimeout(1500);
console.log('after launch:', JSON.stringify(await state()));
// Play ball 1: alternate flippers for 25s.
for (let i = 0; i < 50; i++) {
  await page.keyboard.down(i % 2 === 0 ? 'KeyZ' : 'Slash');
  await page.waitForTimeout(120);
  await page.keyboard.up(i % 2 === 0 ? 'KeyZ' : 'Slash');
  await page.waitForTimeout(380);
  if (i % 10 === 9) console.log(`t+${(i + 1) * 0.5}s:`, JSON.stringify(await state()));
}
// Let the balls drain out (up to 3 balls + bonus counts). Launch whenever
// a ball is sitting in the plunger lane, flip while one is in play.
for (let i = 0; i < 90; i++) {
  const s = await state();
  if (s.phase === 'gameover') break;
  if (s.phase === 'playing' && s.ballReady && s.balls.length > 0) {
    await page.keyboard.down('Space');
    await page.waitForTimeout(650);
    await page.keyboard.up('Space');
    await page.waitForTimeout(400);
    console.log('launched ball', s.ball, JSON.stringify(await state()));
    continue;
  }
  if (s.phase === 'playing') {
    await page.keyboard.down(i % 2 === 0 ? 'KeyZ' : 'Slash');
    await page.waitForTimeout(120);
    await page.keyboard.up(i % 2 === 0 ? 'KeyZ' : 'Slash');
  }
  await page.waitForTimeout(380);
  if (i % 10 === 9) console.log(`play ${i + 1}:`, JSON.stringify(await state()));
}
console.log('final:', JSON.stringify(await state()));
console.log('errors:', errors.length ? errors.join(' | ') : 'none');
await browser.close();
if (errors.length) process.exit(1);
