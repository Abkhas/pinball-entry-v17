// state.js — the whole game state in one factory, plus the staged states
// the four screenshots are taken from (?shot=cover|aim|swarm|proof).
import {
  BALLS_PER_GAME, BANKS, BUMPERS, FLIPPER_Y, LANE_DIVIDER_X,
  PROOF_LINES, PROOF_TOTAL, TOUR, LOCKS,
} from './constants.js';

export function makeBall(x, y, vx = 0, vy = 0) {
  return { x, y, vx, vy, r: 11, rail: false, railT: 0, trail: [], saveFlash: 0 };
}

export function makeGame() {
  return {
    time: 0,
    phase: 'attract', // attract | playing | bonus | gameover
    ballNumber: 1,
    ballsPerGame: BALLS_PER_GAME,
    balls: [makeBall(LANE_DIVIDER_X + 32, FLIPPER_Y - 8)],
    score: 0,
    spores: 0,
    harvests: 0,
    rides: 0,
    jackpots: 0,
    banks: BANKS.map((b) => ({
      id: b.id, name: b.name, basePay: b.basePay,
      targets: b.targets.map(() => ({ lit: false, cool: 0 })),
      harvests: 0,
    })),
    tour: {
      lit: TOUR.map(() => false),
      next: 0,
      extraBallLit: false,
      extraBallAwarded: false,
    },
    locks: LOCKS.map((l) => ({ id: l.id, name: l.name, lit: false, locked: 0 })),
    multiball: { active: false, balls: 0, jackpotLit: false },
    wizard: { active: false, t: 0, lit: false, jackpotLit: false },
    spinner: { angle: 0, vel: 0, spins: 0, lastPass: 0 },
    groveTarget: { hits: 0, cool: 0, flash: 0 },
    rollovers: { f: false, y: false },
    lowers: { morel: false, inkcap: false },
    lowersCool: { morel: 0, inkcap: 0 },
    scoring: {
      score: 0, multiplier: 1, combo: 0,
      log: [], popups: [], armed: false, scoredSinceArm: false,
      skillTier: -1, skillAwarded: false, skillUntil: 0,
    },
    flippers: {
      left: { pivotX: 330, pivotY: FLIPPER_Y, len: 95, angle: 0.5, target: 0.5, held: false, wasDown: false },
      right: { pivotX: 630, pivotY: FLIPPER_Y, len: 95, angle: Math.PI - 0.5, target: Math.PI - 0.5, held: false, wasDown: false },
    },
    plunger: { charge: 0, charging: false, ballReady: true, power: 0 },
    ballSaveUntil: 0,
    tilt: { nudges: 0, until: 0, shake: 0 },
    bonus: { lines: [], shown: 0, total: 0, t: 0, done: false },
    proof: { lines: PROOF_LINES, total: PROOF_TOTAL },
    showProof: false,
    frozen: false,
    frozenT: 0,
    attractT: 0,
    flashes: [],
    wobble: 0,
    fireflies: Array.from({ length: 26 }, (_, i) => ({
      x: 90 + ((i * 137) % 780), y: 110 + ((i * 89) % 420),
      ph: i * 0.7, sp: 0.4 + (i % 5) * 0.13,
    })),
  };
}

// Staged states for screenshots. Each one freezes the table mid-story so
// the sheet shows a real game, not a blank table.
export function applyStagedState(g, shot) {
  g.frozen = true;
  g.frozenT = 12.4;
  g.phase = 'playing';
  const lightBank = (id, n) => {
    const b = g.banks.find((x) => x.id === id);
    for (let i = 0; i < n && i < 3; i++) b.targets[i].lit = true;
  };
  const lightGrove = (n) => {
    for (let i = 0; i < n; i++) g.tour.lit[i] = true;
    g.tour.next = n;
  };
  if (shot === 'cover') {
    g.score = 100000; g.scoring.score = 100000;
    g.spores = 6;
    lightBank('cap', 2); lightBank('stem', 1);
    lightGrove(1);
    g.balls = [makeBall(600, 1050, 120, -320)];
    g.plunger.ballReady = false;
  } else if (shot === 'aim') {
    g.score = 320000; g.scoring.score = 320000;
    g.spores = 14;
    const gill = g.banks.find((x) => x.id === 'gill');
    gill.harvests = 1; g.harvests = 1;
    lightBank('cap', 3); lightBank('stem', 2); lightBank('spore', 2);
    lightGrove(3);
    g.scoring.multiplier = 3;
    g.balls = [makeBall(150, 260, 240, 420)];
    g.plunger.ballReady = false;
  } else if (shot === 'swarm') {
    g.score = 540000; g.scoring.score = 540000;
    g.spores = 22;
    const cap = g.banks.find((x) => x.id === 'cap');
    cap.harvests = 1; g.harvests = 1;
    lightBank('cap', 3); lightBank('stem', 3); lightBank('gill', 2); lightBank('spore', 1);
    lightGrove(4);
    g.locks.forEach((l) => { l.lit = true; });
    g.multiball.active = true; g.multiball.balls = 3; g.multiball.jackpotLit = true;
    g.scoring.multiplier = 4;
    g.balls = [
      makeBall(480, 520, -180, -420),
      makeBall(300, 700, 260, 180),
      makeBall(660, 860, -220, 320),
    ];
    g.plunger.ballReady = false;
  } else if (shot === 'proof') {
    g.phase = 'gameover';
    g.score = PROOF_TOTAL; g.scoring.score = PROOF_TOTAL;
    g.spores = 70; g.harvests = 3; g.rides = 2; g.jackpots = 1;
    g.banks.forEach((b) => { b.targets.forEach((t) => { t.lit = true; }); });
    lightGrove(4);
    g.multiball.jackpotLit = true;
    g.showProof = true;
    g.balls = [];
  }
}
