// slingshots.js — the two triangular slings above the flippers. Drawn as
// unmistakable pinball hardware: rounded triangles with posts. A hit on
// the live face kicks the ball across the table and pays.
import { SLINGS } from './walls.js';
import { SLING_VALUE } from './constants.js';
import { addScore, flash } from './scoring.js';
import { collideSegment } from './physics.js';

export function tickSlings(g, b, dt) {
  for (const s of SLINGS) {
    if (s.cool > 0) { s.cool -= dt; continue; }
    const [a, c] = [s.pts[0], s.pts[1]];
    if (collideSegment(b, a[0], a[1], c[0], c[1], 0.6)) {
      s.cool = 0.22;
      const mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
      const dir = s.id === 'left' ? 1 : -1;
      b.vx += dir * 320;
      b.vy -= 260;
      addScore(g, SLING_VALUE, `${s.id.toUpperCase()} SLING`, mid[0], mid[1] - 20);
      flash(g, mid[0], mid[1], '#e8d9b0', 40);
    }
  }
}
