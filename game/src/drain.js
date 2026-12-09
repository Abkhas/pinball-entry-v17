// drain.js — what happens when a ball falls past the flippers. Inside
// the ball-save window the ball comes back; otherwise the ball is lost,
// the bonus counts, and the next ball (or the game-over screen) follows.
// Mushrooms stay grown across a drain: bank progress, lit groves and
// SPORES all survive.
import { makeBall } from './state.js';
import { LANE_DIVIDER_X, FLIPPER_Y } from './constants.js';
import { ballSaveActive } from './ballsave.js';
import { startBonus } from './bonus.js';

export function drainBall(g, b) {
  g.balls = g.balls.filter((x) => x !== b);
  if (g.multiball.active) {
    if (g.balls.length === 0) {
      g.multiball.active = false;
      g.multiball.jackpotLit = false;
      endBall(g);
    }
    return;
  }
  if (ballSaveActive(g)) {
    g.balls.push(makeBall(430, FLIPPER_Y - 60, 60, -80));
    g.scoring.popups.push({ x: 480, y: 900, text: 'BALL SAVED', t: 0, life: 1.4 });
    return;
  }
  endBall(g);
}

function endBall(g) {
  g.scoring.multiplier = 1;
  g.scoring.armed = false;
  g.scoring.scoredSinceArm = false;
  g.spinner.spins = 0;
  if (g.tour.extraBallLit && !g.tour.extraBallAwarded) {
    g.tour.extraBallAwarded = true;
    g.tour.extraBallLit = false;
    g.ballsPerGame += 1;
    g.scoring.popups.push({ x: 480, y: 900, text: 'EXTRA BALL', t: 0, life: 1.6 });
  }
  startBonus(g);
}
