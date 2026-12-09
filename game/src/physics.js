// physics.js — pure collision math: circle vs segment, circle vs circle,
// and the flipper as a rotating segment with a moving surface. No game
// rules here, only geometry and impulses.
import { BALL_RADIUS, MAX_BALL_SPEED, RESTITUTION, DOME } from './constants.js';

export function clampSpeed(b) {
  const s = Math.hypot(b.vx, b.vy);
  if (s > MAX_BALL_SPEED) {
    b.vx = (b.vx / s) * MAX_BALL_SPEED;
    b.vy = (b.vy / s) * MAX_BALL_SPEED;
  }
}

// Circle vs static segment. Pushes the ball out and reflects the velocity
// component along the segment normal. Returns true on contact.
export function collideSegment(b, x1, y1, x2, y2, rest) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((b.x - x1) * dx + (b.y - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + dx * t, cy = y1 + dy * t;
  let nx = b.x - cx, ny = b.y - cy;
  const d = Math.hypot(nx, ny);
  if (d >= BALL_RADIUS || d === 0) return false;
  nx /= d; ny /= d;
  b.x = cx + nx * BALL_RADIUS;
  b.y = cy + ny * BALL_RADIUS;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + rest) * vn * nx;
    b.vy -= (1 + rest) * vn * ny;
  }
  return true;
}

// Circle vs static circle (a bumper body). Returns true on contact.
export function collideCircle(b, cx, cy, r, rest) {
  let nx = b.x - cx, ny = b.y - cy;
  const d = Math.hypot(nx, ny);
  const min = r + BALL_RADIUS;
  if (d >= min || d === 0) return false;
  nx /= d; ny /= d;
  b.x = cx + nx * min;
  b.y = cy + ny * min;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + rest) * vn * nx;
    b.vy -= (1 + rest) * vn * ny;
  }
  return true;
}

// Flipper segment endpoints from pivot + angle + length.
export function flipperEnd(f) {
  return {
    x: f.pivotX + Math.cos(f.angle) * f.len,
    y: f.pivotY + Math.sin(f.angle) * f.len,
  };
}

// Circle vs the moving flipper segment. The surface velocity at the
// contact point adds the flipper's snap to the ball. Returns the impact
// speed (0 when no contact) so the caller can score a flipper hit.
export function collideFlipper(b, f, omega, rest) {
  const e = flipperEnd(f);
  const dx = e.x - f.pivotX, dy = e.y - f.pivotY;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((b.x - f.pivotX) * dx + (b.y - f.pivotY) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = f.pivotX + dx * t, cy = f.pivotY + dy * t;
  let nx = b.x - cx, ny = b.y - cy;
  const d = Math.hypot(nx, ny);
  if (d >= BALL_RADIUS || d === 0) return 0;
  nx /= d; ny /= d;
  b.x = cx + nx * BALL_RADIUS;
  b.y = cy + ny * BALL_RADIUS;
  // Surface velocity at the contact point: omega cross r.
  const rx = cx - f.pivotX, ry = cy - f.pivotY;
  const svx = -omega * ry, svy = omega * rx;
  const rvx = b.vx - svx, rvy = b.vy - svy;
  const vn = rvx * nx + rvy * ny;
  const impact = Math.abs(vn);
  if (vn < 0) {
    b.vx -= (1 + rest) * vn * nx;
    b.vy -= (1 + rest) * vn * ny;
    // A rising flipper throws the ball up along the bat.
    if (omega !== 0) {
      b.vx += svx * 0.35;
      b.vy += svy * 0.35;
    }
  }
  clampSpeed(b);
  return impact;
}

// The dome, collided analytically: find the closest point on the ellipse
// to the ball (Newton iteration on the angle), push the ball out to its
// radius from the curve, and reflect the velocity component along the
// curve normal. Works whether the ball is slightly inside or outside the
// curve, so a launched ball rides the curve around the top instead of
// bouncing off its underside.
export function collideDome(b, dome = DOME) {
  if (b.y >= dome.cy) return false; // the dome is the upper half only
  const { cx, cy, rx, ry } = dome;
  const fx = ((b.x - cx) / rx) ** 2 + ((b.y - cy) / ry) ** 2;
  if (fx < 0.9) return false; // well inside; nowhere near the boundary
  let t = Math.atan2((b.y - cy) / ry, (b.x - cx) / rx);
  for (let i = 0; i < 4; i++) {
    const ct = Math.cos(t);
    const st = Math.sin(t);
    const qx = cx + rx * ct;
    const qy = cy + ry * st;
    const qpx = -rx * st;
    const qpy = ry * ct;
    const qppx = -rx * ct;
    const qppy = -ry * st;
    const dx = b.x - qx;
    const dy = b.y - qy;
    const g = dx * qpx + dy * qpy;
    const gp = -(qpx * qpx + qpy * qpy) + dx * qppx + dy * qppy;
    if (gp === 0) break;
    t -= g / gp;
  }
  const qx = cx + rx * Math.cos(t);
  const qy = cy + ry * Math.sin(t);
  if (qy > cy) return false; // closest point is on the lower half, not the dome
  const dx = b.x - qx;
  const dy = b.y - qy;
  const d = Math.hypot(dx, dy);
  if (d >= b.r || d === 0) return false;
  const nx = dx / d;
  const ny = dy / d;
  b.x = qx + nx * b.r;
  b.y = qy + ny * b.r;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + RESTITUTION) * vn * nx;
    b.vy -= (1 + RESTITUTION) * vn * ny;
  }
  clampSpeed(b);
  return true;
}
