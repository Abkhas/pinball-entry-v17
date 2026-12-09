// modes.js — the GROVE TOUR and the SPORE ECONOMY, the two systems that
// feed each other. SPORES earned from harvests, rides and pairs light the
// next grove when the ball hits the GROVE target; each lit grove changes
// a rule and raises harvest payouts. The wizard waits above the tour.
import { TOUR, WIZARD_SECONDS, WIZARD_JACKPOT } from './constants.js';
import { GROVE_TARGET } from './walls.js';
import { addScore, addRaw, flash, dropMultiplier } from './scoring.js';
import { sfx } from './audio.js';

export function nextGrove(g) {
  return g.tour.next < TOUR.length ? TOUR[g.tour.next] : null;
}

export function groveCost(g) {
  const nx = nextGrove(g);
  return nx ? nx.cost : 0;
}

// Hit the GROVE target: light the next grove if the player holds enough
// SPORES, or pay the wizard jackpot while the wizard runs.
export function hitGroveTarget(g, b) {
  if (g.groveTarget.cool > 0) return;
  g.groveTarget.cool = 0.3;
  g.groveTarget.flash = 0.4;
  const gx = GROVE_TARGET.x, gy = GROVE_TARGET.y;
  if (g.wizard.active) {
    if (g.wizard.jackpotLit) {
      g.wizard.jackpotLit = false;
      addRaw(g, WIZARD_JACKPOT, 'MOONLIT CANOPY JACKPOT');
      g.jackpots += 1;
      g.scoring.popups.push({ x: 480, y: 640, text: `CANOPY JACKPOT +${WIZARD_JACKPOT.toLocaleString('en-US')}`, t: 0, life: 1.8 });
      flash(g, gx, gy, '#fff3b0', 80);
    } else {
      addScore(g, 5000, 'GROVE TARGET', gx, gy - 28);
    }
    return;
  }
  const nx = nextGrove(g);
  if (!nx) {
    if (g.wizard.lit && !g.wizard.active) {
      startWizard(g);
      sfx.wizard();
      return;
    }
    addScore(g, 5000, 'GROVE TARGET', gx, gy - 28);
    return;
  }
  if (g.spores >= nx.cost) {
    g.spores -= nx.cost;
    g.tour.lit[g.tour.next] = true;
    g.tour.next += 1;
    addRaw(g, nx.bonus, `${nx.name} GROVE LIT`);
    g.scoring.popups.push({ x: 480, y: 640, text: `${nx.name} GROVE LIT — ${nx.rule.toUpperCase()}`, t: 0, life: 2.0 });
    flash(g, gx, gy, '#3fd68f', 80);
    if (nx.id === 'mushroom') {
      g.tour.extraBallLit = true;
      g.scoring.popups.push({ x: 480, y: 600, text: 'EXTRA BALL LIT', t: 0, life: 1.6 });
    }
    if (nx.id === 'canopy') {
      g.multiball.jackpotLit = true;
      g.scoring.popups.push({ x: 480, y: 600, text: 'JACKPOT LIT ON THE MAIN STAGE', t: 0, life: 1.8 });
    }
    maybeLightWizard(g);
  } else {
    addScore(g, 1000, 'GROVE TARGET', gx, gy - 28);
    g.scoring.popups.push({ x: 480, y: 680, text: `NEED ${nx.cost} SPORES FOR ${nx.name}`, t: 0, life: 1.4 });
  }
}

// The wizard lights when the tour is complete and every bank has been
// harvested at least once. Hitting the GROVE target then starts it.
export function maybeLightWizard(g) {
  if (g.tour.next >= TOUR.length && g.banks.every((b) => b.harvests >= 1)) {
    g.wizard.lit = true;
    g.scoring.popups.push({ x: 480, y: 560, text: 'MOONLIT CANOPY WIZARD LIT — HIT GROVE', t: 0, life: 2.0 });
  }
}

export function startWizard(g) {
  g.wizard.active = true;
  g.wizard.t = WIZARD_SECONDS;
  g.wizard.jackpotLit = true;
  g.scoring.popups.push({ x: 480, y: 520, text: 'MOONLIT CANOPY — 45 SECONDS', t: 0, life: 2.0 });
}

export function tickModes(g, dt) {
  if (g.wizard.active) {
    g.wizard.t -= dt;
    if (g.wizard.t <= 0) {
      g.wizard.active = false;
      g.wizard.jackpotLit = false;
      g.scoring.popups.push({ x: 480, y: 520, text: 'CANOPY FADES', t: 0, life: 1.4 });
    }
  }
  // Whiff check: a ball that falls back past y=950 without scoring since
  // it last left the flippers steps the multiplier down.
  for (const b of g.balls) {
    if (!b.rail && b.vy > 0 && b.y > 950 && g.scoring.armed && !g.scoring.scoredSinceArm) {
      g.scoring.armed = false;
      dropMultiplier(g);
    }
  }
}
