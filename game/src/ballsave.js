// ballsave.js — the grace window after a launch: a drain inside it puts
// the ball back on the right flipper instead of costing a ball. The
// MUSHROOM grove extends the window by 5 seconds.
import { BALL_SAVE_MS } from './constants.js';

export function armBallSave(g) {
  const extra = g.tour.lit[2] ? 5000 : 0;
  g.ballSaveUntil = g.time + (BALL_SAVE_MS + extra) / 1000;
}

export function ballSaveActive(g) {
  return g.time < g.ballSaveUntil;
}

export function tickBallSave(g, now) {
  if (g.ballSaveUntil && now >= g.ballSaveUntil) g.ballSaveUntil = 0;
}
