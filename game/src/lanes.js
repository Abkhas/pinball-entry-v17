// lanes.js — the rollover lanes and the lower aimed targets. Lighting
// both rollovers (F and Y) pays and banks a SPORE; the MOREL and INKCAP
// standups pay on every hit.
import { ROLLOVERS, LOWERS } from './walls.js';
import { ROLLOVER_VALUE, TARGET_VALUE } from './constants.js';
import { addScore, flash } from './scoring.js';

export function tickLanes(g, b, dt) {
  for (const r of ROLLOVERS) {
    const key = r.id;
    const inside = Math.hypot(b.x - r.x, b.y - r.y) < r.r + 11;
    if (inside && !g.rollovers[key]) {
      g.rollovers[key] = true;
      addScore(g, ROLLOVER_VALUE, `${r.name} LANE`, r.x, r.y - 22);
      flash(g, r.x, r.y, '#8fd6a0', 30);
      if (g.rollovers.f && g.rollovers.y) {
        g.spores += 1;
        addScore(g, 5000, 'F-Y PAIR +1 SPORE', 480, 820);
        g.scoring.popups.push({ x: 480, y: 800, text: 'F-Y PAIR +1 SPORE', t: 0, life: 1.4 });
        g.rollovers.f = false; g.rollovers.y = false;
      }
    } else if (!inside && g.rollovers[key] && Math.abs(b.y - r.y) > 60) {
      g.rollovers[key] = false;
    }
  }
  for (const l of LOWERS) {
    const key = l.id;
    const hit = b.x > l.x - l.w / 2 - 11 && b.x < l.x + l.w / 2 + 11
      && b.y > l.y - l.h / 2 - 11 && b.y < l.y + l.h / 2 + 11;
    if (hit && g.time > (g.lowersCool[key] || 0)) {
      g.lowersCool[key] = g.time + 0.4;
      addScore(g, TARGET_VALUE, `${l.name} TARGET`, l.x, l.y - 24);
      flash(g, l.x, l.y, '#ff7a59', 30);
      if (Math.abs(b.vy) < 500) b.vy = -Math.abs(b.vy) - 120;
    }
  }
}
