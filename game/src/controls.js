// controls.js — the buttons under the table: start, nudge, proof, mute.
// Nudge shakes the table and pushes the balls a little; three nudges in
// quick succession tilt the table and kill the flippers until the balls drain.
import { startGame } from './gameflow.js';
import { sfx } from './audio.js';
import { addShake } from './effects.js';

export function bindControls(g, input, announce) {
  const onKey = (e) => {
    if (e.code === 'Enter' && (g.phase === 'attract' || g.phase === 'gameover')) {
      if (g.phase === 'gameover' && g.showProof) {
        g.showProof = false;
        g.phase = 'attract';
        announce('FIREFLY GROVE — press ENTER to play.');
        return;
      }
      startGame(g);
      announce('FIREFLY GROVE — ball 1. Hold SPACE to launch.');
    }
    if (e.code === 'KeyN' && g.phase === 'playing') nudge(g);
    if (e.code === 'KeyM') {
      const m = sfx.toggleMute();
      announce(m ? 'Muted.' : 'Sound on.');
    }
    if (e.code === 'KeyP' && g.phase === 'gameover') g.showProof = !g.showProof;
  };
  window.addEventListener('keydown', onKey);
}

function nudge(g) {
  const now = g.time;
  if (now < g.tilt.until) return;
  g.tilt.nudges += 1;
  g.tilt.until = now + 0.5;
  addShake(g, 5);
  for (const b of g.balls) {
    b.vx += (Math.random() - 0.5) * 160;
    b.vy -= 90;
  }
  if (g.tilt.nudges >= 3) {
    g.tilt.nudges = 0;
    g.tilt.until = now + 6;
    g.scoring.popups.push({ x: 480, y: 500, text: 'TILT — FLIPPERS DEAD', t: 0, life: 2.0 });
  }
}

export function tilted(g) {
  return g.time < g.tilt.until && g.tilt.nudges === 0;
}
