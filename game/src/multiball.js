// multiball.js — FIREFLY SWARM: lock a firefly in each of the three lock
// lanes and the grove releases three balls at once. The JACKPOT (250,000)
// sits on the main stage while the swarm runs.
import { JACKPOT, MULTIBALL_BALLS } from './constants.js';
import { LOCK_SENSORS } from './walls.js';
import { addRaw, addScore, flash } from './scoring.js';
import { makeBall } from './state.js';

export function tickLocks(g, b) {
  // A lane lights on the first pass and locks the ball on the next pass
  // through it while lit, so the loop is: orbit twice, ride the rail,
  // spin the moth — then the swarm.
  for (const s of LOCK_SENSORS) {
    const lock = g.locks.find((l) => l.id === s.id);
    if (!lock || lock.locked > 0) continue;
    // Per-lane flag: the other lane's reset must not clear this lane's.
    b.lockSeen = b.lockSeen || {};
    const d = Math.hypot(b.x - s.x, b.y - s.y);
    if (d < s.r + 11) {
      if (!lock.lit) {
        lock.lit = true;
        // This pass only lights the lane; the same pass must not also lock.
        b.lockSeen[s.id] = true;
        g.scoring.popups.push({ x: 480, y: 420, text: `${lock.name} LIT`, t: 0, life: 1.4 });
      } else if (!b.lockSeen[s.id]) {
        b.lockSeen[s.id] = true;
        lock.locked = 1;
        lock.lit = false;
        b.locked = true;
        addScore(g, 10000, `${lock.name} LOCK`, s.x, s.y - 30);
        flash(g, s.x, s.y, '#3fd68f', 50);
        g.scoring.popups.push({ x: 480, y: 420, text: `FIREFLY LOCKED ${g.locks.filter((l) => l.locked).length}/3`, t: 0, life: 1.6 });
      }
    } else if (d > s.r + 40) {
      b.lockSeen[s.id] = false;
    }
  }
  // Centre lock comes from the spinner; it locks the ball on the next
  // pass through the centre lane sensor (virtual: the spinner itself).
  const centre = g.locks.find((l) => l.id === 'centre');
  if (centre && centre.lit && Math.abs(b.x - 480) < 30 && b.y > 500 && b.y < 640 && !b.centreCounted) {
    b.centreCounted = true;
    centre.locked = 1;
    centre.lit = false;
    b.locked = true;
    addScore(g, 10000, 'MOON MOTH LOCK', 480, 480);
  }
}

export function maybeStartSwarm(g) {
  const locked = g.locks.filter((l) => l.locked > 0).length;
  if (locked >= 3 && !g.multiball.active) {
    g.locks.forEach((l) => { l.locked = 0; l.lit = false; });
    g.multiball.active = true;
    g.multiball.balls = MULTIBALL_BALLS;
    g.multiball.jackpotLit = true;
    g.balls = g.balls.filter((b) => !b.locked);
    for (let i = 0; i < MULTIBALL_BALLS; i++) {
      g.balls.push(makeBall(300 + i * 180, 700 - i * 60, (i - 1) * 160, -420));
    }
    g.scoring.popups.push({ x: 480, y: 480, text: 'FIREFLY SWARM MULTIBALL', t: 0, life: 2.0 });
    flash(g, 480, 520, '#fff3b0', 100);
  }
}

export function tickMultiball(g, dt) {
  if (!g.multiball.active) return;
  if (g.balls.length === 0) {
    g.multiball.active = false;
    g.multiball.jackpotLit = false;
  }
}

// The main stage pays the jackpot while the swarm runs: hitting the GROVE
// target collects it.
export function tryJackpot(g, b) {
  if (!g.multiball.active || !g.multiball.jackpotLit) return false;
  const d = Math.hypot(b.x - 480, b.y - 720);
  if (d < 32) {
    addRaw(g, JACKPOT, 'SWARM JACKPOT');
    g.jackpots += 1;
    g.multiball.jackpotLit = false;
    g.scoring.popups.push({ x: 480, y: 640, text: `SWARM JACKPOT +${JACKPOT.toLocaleString('en-US')}`, t: 0, life: 1.8 });
    flash(g, 480, 720, '#fff3b0', 90);
    return true;
  }
  return false;
}
