// collisions.js — one substep of ball contact: walls, flippers, bumpers,
// slings, mushroom banks, the GROVE target, rollovers, the spinner, the
// rail entry and the lock lanes. Returns 'locked' when the ball is
// captured into a lock, 'alive' otherwise.
import { RESTITUTION } from './constants.js';
import { buildWalls, SLINGS, GROVE_TARGET } from './walls.js';
import { collideSegment, collideCircle, collideFlipper, collideDome, clampSpeed } from './physics.js';
import { flipperSegment } from './flippers.js';
import { tickBumpers } from './bumpers.js';
import { tickSlings } from './slingshots.js';
import { hitTarget, tickTargets, targetRect } from './targets.js';
import { tickLanes } from './lanes.js';
import { tickSpinner } from './spinner.js';
import { tryRailEntry, tickRail } from './rails.js';
import { tickLocks, maybeStartSwarm, tryJackpot } from './multiball.js';
import { hitGroveTarget } from './modes.js';
import { judgeSkillShot } from './skillshot.js';
import { sfx } from './audio.js';

const WALLS = buildWalls();

function hitBankTargets(g, b) {
  for (const bank of g.banks) {
    for (let i = 0; i < 3; i++) {
      const r = targetRect(bank, i);
      const t = bank.targets[i];
      if (t.cool > 0) continue;
      const nx = Math.max(r.x, Math.min(b.x, r.x + r.w));
      const ny = Math.max(r.y, Math.min(b.y, r.y + r.h));
      const dx = b.x - nx, dy = b.y - ny;
      const d2 = dx * dx + dy * dy;
      if (d2 < 11 * 11) {
        const d = Math.sqrt(d2) || 1;
        b.x = nx + (dx / d) * 11;
        b.y = ny + (dy / d) * 11;
        const vn = b.vx * (dx / d) + b.vy * (dy / d);
        if (vn < 0) {
          b.vx -= 1.3 * vn * (dx / d);
          b.vy -= 1.3 * vn * (dy / d);
        }
        sfx.target();
        hitTarget(g, bank, i);
      }
    }
  }
}

function hitGrove(g, b) {
  const d = Math.hypot(b.x - GROVE_TARGET.x, b.y - GROVE_TARGET.y);
  if (d < GROVE_TARGET.r + 11 && g.groveTarget.cool <= 0) {
    const nx = (b.x - GROVE_TARGET.x) / (d || 1);
    const ny = (b.y - GROVE_TARGET.y) / (d || 1);
    b.x = GROVE_TARGET.x + nx * (GROVE_TARGET.r + 11);
    b.y = GROVE_TARGET.y + ny * (GROVE_TARGET.r + 11);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= 1.4 * vn * nx;
      b.vy -= 1.4 * vn * ny;
    }
    sfx.grove();
    if (!tryJackpot(g, b)) hitGroveTarget(g, b);
  }
}

export function tickCollisions(g, b, dt, riding) {
  if (riding) {
    tickRail(g, b, dt);
    return 'alive';
  }
  collideDome(b);
  for (const w of WALLS) collideSegment(b, w[0], w[1], w[2], w[3], RESTITUTION);
  for (const side of ['left', 'right']) {
    const f = g.flippers[side];
    const seg = flipperSegment(f);
    const impact = collideFlipper(b, f, f.omega || 0, 0.25);
    if (impact > 150) {
      g.scoring.armed = true;
      g.scoring.scoredSinceArm = false;
      sfx.flipperHit();
    }
  }
  tickBumpers(g, b);
  tickSlings(g, b, dt);
  hitBankTargets(g, b);
  hitGrove(g, b);
  tickLanes(g, b, dt);
  tickSpinner(g, b, dt);
  tickTargets(g, dt);
  judgeSkillShot(g, b);
  tryRailEntry(g, b);
  tickLocks(g, b);
  if (b.locked) return 'locked';
  clampSpeed(b);
  return 'alive';
}
