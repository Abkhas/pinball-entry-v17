// bonus.js — the end-of-ball bonus count. A real breakdown, one line per
// system, each line's value computed from the game state, and the lines
// sum exactly to the bonus total. The count ticks line by line, the way
// a real table counts it out.
import { JACKPOT } from './constants.js';

export function computeBonusLines(g) {
  const lines = [
    { label: 'SPORES BANKED', value: g.spores * 1000 },
    { label: 'GROVES LIT', value: g.tour.lit.filter(Boolean).length * 25000 },
    { label: 'HARVESTS', value: g.harvests * 10000 },
    { label: 'RAIL RIDES', value: g.rides * 5000 },
    { label: 'JACKPOTS', value: g.jackpots * JACKPOT },
    { label: 'MULTIPLIER BONUS', value: (g.scoring.multiplier - 1) * 15000 },
    { label: 'BALLS REMAINING', value: Math.max(0, g.ballsPerGame - g.ballNumber) * 50000 },
  ];
  const total = lines.reduce((s, l) => s + l.value, 0);
  return { lines, total };
}

export function startBonus(g) {
  const { lines, total } = computeBonusLines(g);
  g.bonus.lines = lines.filter((l) => l.value > 0);
  g.bonus.total = total;
  g.bonus.shown = 0;
  g.bonus.t = 0;
  g.bonus.done = false;
  g.phase = 'bonus';
}

export function tickBonus(g, dt, onDone) {
  if (g.bonus.done) return;
  g.bonus.t += dt;
  const step = 0.45;
  const want = Math.min(g.bonus.lines.length, Math.floor(g.bonus.t / step));
  while (g.bonus.shown < want) {
    const line = g.bonus.lines[g.bonus.shown];
    g.scoring.score += line.value;
    g.score = g.scoring.score;
    g.bonus.shown += 1;
  }
  if (g.bonus.shown >= g.bonus.lines.length && g.bonus.t > g.bonus.lines.length * step + 0.8) {
    g.bonus.done = true;
    onDone();
  }
}
