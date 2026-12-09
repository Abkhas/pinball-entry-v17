// rails.js — the FIREFLY FLIGHT: a real rail ride along the tree branches.
// The ball enters at the top of the left orbit with speed, locks onto the
// golden rail, rides it across the canopy, and exits on the right with a
// downward kick. Each ride banks a SPORE (double when the FIREFLY grove is
// lit); the third ride pays the CANOPY BONUS.
import { RIDE_VALUE, CANOPY_BONUS, RIDES_FOR_CANOPY } from './constants.js';
import { RAIL_ENTRY } from './walls.js';
import { addScore, flash } from './scoring.js';

// The rail path: a smooth curve over the canopy, as four control points.
const RAIL_PTS = [
  [150, 260], [300, 185], [480, 165], [660, 185], [820, 280],
];

export function railPoint(t) {
  // Catmull-Rom through the control points.
  const n = RAIL_PTS.length - 1;
  const f = Math.max(0, Math.min(0.9999, t)) * n;
  const i = Math.floor(f);
  const u = f - i;
  const p0 = RAIL_PTS[Math.max(0, i - 1)];
  const p1 = RAIL_PTS[i];
  const p2 = RAIL_PTS[Math.min(n, i + 1)];
  const p3 = RAIL_PTS[Math.min(n, i + 2)];
  const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u * u + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u * u * u);
  const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u * u + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u * u * u);
  return { x, y };
}

export function railPathPoints(n = 40) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push(railPoint(i / n));
  return pts;
}

// Try to catch the ball onto the rail. Returns true when the ride starts.
export function tryRailEntry(g, b) {
  if (b.rail) return false;
  const d = Math.hypot(b.x - RAIL_ENTRY.x, b.y - RAIL_ENTRY.y);
  const speed = Math.hypot(b.vx, b.vy);
  if (d < RAIL_ENTRY.r + 11 && speed > 600) {
    b.rail = true;
    b.railT = 0;
    b.trail = [];
    return true;
  }
  return false;
}

// Advance a riding ball along the rail. Returns 'riding', 'done' or 'idle'.
export function tickRail(g, b, dt) {
  if (!b.rail) return 'idle';
  b.railT += dt / 1.1;
  if (b.railT >= 1) {
    b.rail = false;
    b.railT = 0;
    const p = railPoint(1);
    b.x = p.x; b.y = p.y;
    b.vx = -140; b.vy = 520;
    g.rides += 1;
    const pay = g.tour.lit[3] ? 2 : 1;
    g.spores += pay;
    addScore(g, RIDE_VALUE, `FIREFLY FLIGHT +${pay} SPORE`, p.x, p.y - 30);
    flash(g, p.x, p.y, '#ffd76a', 60);
    if (g.rides % RIDES_FOR_CANOPY === 0) {
      addScore(g, CANOPY_BONUS, 'CANOPY BONUS', 480, 240);
      g.scoring.popups.push({ x: 480, y: 220, text: `CANOPY BONUS +${CANOPY_BONUS.toLocaleString('en-US')}`, t: 0, life: 1.8 });
      flash(g, 480, 200, '#fff3b0', 90);
    }
    return 'done';
  }
  const p = railPoint(b.railT);
  const q = railPoint(Math.min(1, b.railT + 0.02));
  b.x = p.x; b.y = p.y;
  b.vx = (q.x - p.x) * 55;
  b.vy = (q.y - p.y) * 55;
  return 'riding';
}
