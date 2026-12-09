// flippers.js — the two bats. Thick, outlined, with a visible snap: the
// angle moves fast toward its target and the angular velocity is what
// throws the ball, so a flipper hit feels like a flipper, not a wall.
import { flipperEnd } from './physics.js';

const REST_L = 0.5; // left flipper at rest: pointing down-right
const UP_L = -0.5; // left flipper up: pointing up-right
const REST_R = Math.PI - 0.5;
const UP_R = Math.PI + 0.5;
const SPEED = 22; // radians per second of snap

export function tickFlippers(g, dt) {
  for (const side of ['left', 'right']) {
    const f = g.flippers[side];
    const up = side === 'left' ? UP_L : UP_R;
    const rest = side === 'left' ? REST_L : REST_R;
    const target = f.held ? up : rest;
    const prev = f.angle;
    const step = SPEED * dt;
    if (f.angle < target) f.angle = Math.min(target, f.angle + step);
    else if (f.angle > target) f.angle = Math.max(target, f.angle - step);
    f.omega = (f.angle - prev) / dt;
    f.target = target;
  }
}

// The segment of one flipper, for collision and drawing.
export function flipperSegment(f) {
  const e = flipperEnd(f);
  return { x1: f.pivotX, y1: f.pivotY, x2: e.x, y2: e.y };
}
