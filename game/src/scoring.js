// scoring.js — every point on the table goes through here so the
// multiplier, the combo and the log stay honest. addScore applies the
// multiplier; addRaw does not (bonus lines, jackpots already multiplied).
import { MULTIPLIER_MAX } from './constants.js';

export function addScore(g, value, label, x, y) {
  const mult = g.scoring.multiplier;
  const total = value * mult;
  g.scoring.score += total;
  g.score = g.scoring.score;
  g.scoring.log.push({ label, value: total });
  if (g.scoring.log.length > 40) g.scoring.log.shift();
  if (x !== undefined) {
    g.scoring.popups.push({ x, y: y ?? 600, text: `+${total.toLocaleString('en-US')}`, t: 0, life: 1.1 });
  }
  g.scoring.scoredSinceArm = true;
  return total;
}

export function addRaw(g, value, label) {
  g.scoring.score += value;
  g.score = g.scoring.score;
  g.scoring.log.push({ label, value });
  if (g.scoring.log.length > 40) g.scoring.log.shift();
  g.scoring.scoredSinceArm = true;
  return value;
}

export function stepMultiplier(g) {
  if (g.scoring.multiplier < MULTIPLIER_MAX) {
    g.scoring.multiplier += 1;
    g.scoring.popups.push({ x: 480, y: 560, text: `MULTIPLIER x${g.scoring.multiplier}`, t: 0, life: 1.4 });
  }
}

export function dropMultiplier(g) {
  if (g.scoring.multiplier > 1) {
    g.scoring.multiplier -= 1;
    g.scoring.popups.push({ x: 480, y: 560, text: `WHIFF — MULTIPLIER x${g.scoring.multiplier}`, t: 0, life: 1.4 });
  }
}

export function tickScoring(g, dt) {
  for (const p of g.scoring.popups) p.t += dt;
  g.scoring.popups = g.scoring.popups.filter((p) => p.t < p.life);
  for (const f of g.flashes) f.t += dt;
  g.flashes = g.flashes.filter((f) => f.t < f.life);
}

export function flash(g, x, y, color, r = 26) {
  g.flashes.push({ x, y, color, r, t: 0, life: 0.35 });
}
