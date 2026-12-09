// gameflow.js — ball lifecycle: start a game, serve the next ball, and
// the per-ball physics tick (gravity, drag, cap) that collisions.js calls
// into.
import { makeBall } from './state.js';
import { LANE_DIVIDER_X, FLIPPER_Y, DRAIN_Y, GRAVITY, AIR_DRAG, FIXED_DT, SUBSTEPS } from './constants.js';
import { tickCollisions } from './collisions.js';
import { armBallSave } from './ballsave.js';

export function startGame(g) {
  g.phase = 'playing';
  g.ballNumber = 1;
  g.ballsPerGame = 3;
  g.score = 0;
  g.scoring.score = 0;
  g.spores = 0;
  g.harvests = 0;
  g.rides = 0;
  g.jackpots = 0;
  g.banks.forEach((b) => { b.targets.forEach((t) => { t.lit = false; }); b.harvests = 0; });
  g.tour.lit.fill(false);
  g.tour.next = 0;
  g.tour.extraBallLit = false;
  g.tour.extraBallAwarded = false;
  g.locks.forEach((l) => { l.lit = false; l.locked = 0; });
  g.multiball.active = false;
  g.multiball.jackpotLit = false;
  g.wizard.active = false;
  g.wizard.lit = false;
  g.wizard.jackpotLit = false;
  g.scoring.multiplier = 1;
  g.scoring.log = [];
  g.scoring.popups = [];
  g.showProof = false;
  g.balls = [makeBall(LANE_DIVIDER_X + 32, FLIPPER_Y - 8)];
  g.plunger.ballReady = true;
  armBallSave(g);
}

export function nextBallOrGameOver(g) {
  if (g.ballNumber >= g.ballsPerGame) {
    g.phase = 'gameover';
    g.showProof = true;
    return;
  }
  g.ballNumber += 1;
  g.phase = 'playing';
  g.balls = [makeBall(LANE_DIVIDER_X + 32, FLIPPER_Y - 8)];
  g.plunger.ballReady = true;
  g.plunger.charge = 0;
  g.plunger.charging = false;
  g.scoring.skillTier = -1;
  g.scoring.skillAwarded = false;
  armBallSave(g);
}

// One fixed step for one ball. Returns 'drained' / 'locked' / 'alive'.
export function tickBall(g, b, dt) {
  const sub = dt / SUBSTEPS;
  for (let i = 0; i < SUBSTEPS; i++) {
    if (b.rail) {
      tickCollisions(g, b, sub, true);
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 12) b.trail.shift();
      continue;
    }
    b.vy += GRAVITY * sub;
    b.vx *= (1 - AIR_DRAG * sub);
    b.vy *= (1 - AIR_DRAG * sub * 0.4);
    b.x += b.vx * sub;
    b.y += b.vy * sub;
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 12) b.trail.shift();
    if (tickCollisions(g, b, sub, false) === 'locked') return 'locked';
    if (b.y > DRAIN_Y) return 'drained';
  }
  return 'alive';
}
