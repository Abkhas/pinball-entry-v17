// plunger.js — the launch spring in the right lane. Hold SPACE to charge,
// release to launch. The charge tier sets the skill-shot value and the
// launch power; a full charge wraps the orbit.
import { LANE_DIVIDER_X, TABLE_RIGHT, FLIPPER_Y } from './constants.js';

export function rearmPlunger(plunger, ball) {
  if (!ball) return;
  const inLane = ball.x > LANE_DIVIDER_X + 6 && ball.x < TABLE_RIGHT - 6;
  const atRest = ball.y > FLIPPER_Y - 40 && Math.abs(ball.vy) < 60;
  if (inLane && atRest && !plunger.ballReady) {
    plunger.ballReady = true;
    ball.x = LANE_DIVIDER_X + 32;
    ball.vx = 0; ball.vy = 0;
  }
}

// Returns the launch tier (0, 1, 2) on release, or -1 while charging.
export function tickPlunger(plunger, dt, spaceDown, ball) {
  if (!plunger.ballReady || !ball) return -1;
  if (spaceDown) {
    plunger.charging = true;
    plunger.charge = Math.min(1, plunger.charge + dt * 1.4);
    return -1;
  }
  if (plunger.charging) {
    const tier = plunger.charge < 0.34 ? 0 : plunger.charge < 0.67 ? 1 : 2;
    // Launch power: tier 0 reaches the upper orbit, tier 1 the top, tier 2 wraps it.
    const power = [1180, 1560, 1980][tier];
    ball.vy = -power;
    ball.vx = 0;
    plunger.ballReady = false;
    plunger.charging = false;
    plunger.charge = 0;
    plunger.power = power;
    return tier;
  }
  return -1;
}
