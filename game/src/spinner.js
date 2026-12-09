// spinner.js — the MOON MOTH spinner: a vertical gate in the centre of
// the table. Every pass spins it and pays; three spins light the centre
// lock for FIREFLY SWARM multiball.
import { SPINNER_VALUE } from './constants.js';
import { SPINNER as SPIN_GEOM } from './walls.js';
import { addScore, flash } from './scoring.js';

export function tickSpinner(g, b, dt) {
  const s = g.spinner;
  s.angle += s.vel * dt;
  s.vel *= Math.pow(0.25, dt);
  const dx = Math.abs(b.x - SPIN_GEOM.x);
  const dy = b.y - SPIN_GEOM.y;
  const crossing = dx < 14 && Math.abs(dy) < SPIN_GEOM.half && Math.abs(b.vy) > 120;
  if (crossing && g.time - s.lastPass > 0.45) {
    s.lastPass = g.time;
    s.vel += (b.vy > 0 ? 1 : -1) * 9;
    s.spins += 1;
    addScore(g, SPINNER_VALUE, 'MOON MOTH SPIN', SPIN_GEOM.x, SPIN_GEOM.y - 52);
    flash(g, SPIN_GEOM.x, SPIN_GEOM.y, '#b388ff', 36);
    if (s.spins % 3 === 0) {
      const lock = g.locks.find((l) => l.id === 'centre');
      if (lock && !lock.lit) {
        lock.lit = true;
        g.scoring.popups.push({ x: 480, y: 460, text: 'CENTRE LOCK LIT', t: 0, life: 1.6 });
      }
    }
  }
}
