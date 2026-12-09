// bumpers.js — the three pop bumpers under the tree canopy: JADE, AMBER,
// MOSS. A hit kicks the ball away hard, pays, and flashes.
import { BUMPERS, BUMPER_VALUE } from './constants.js';
import { addScore, flash } from './scoring.js';
import { collideCircle } from './physics.js';

export function tickBumpers(g, b) {
  for (const bp of BUMPERS) {
    if (collideCircle(b, bp.x, bp.y, bp.r, 1.1)) {
      // Extra kick away from the bumper centre.
      const dx = b.x - bp.x, dy = b.y - bp.y;
      const d = Math.hypot(dx, dy) || 1;
      b.vx += (dx / d) * 260;
      b.vy += (dy / d) * 260;
      addScore(g, BUMPER_VALUE, `${bp.name} BUMPER`, bp.x, bp.y - 34);
      flash(g, bp.x, bp.y, '#ffb347', 44);
    }
  }
}
