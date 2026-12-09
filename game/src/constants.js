// FIREFLY GROVE — a moonlit forest grove. Shared constants.
// Two systems feed each other from the first ball: the SPORE ECONOMY (four
// mushroom banks take harvests and pay SPORES, and every completed harvest
// raises the next payout) and the GROVE TOUR (five groves lit by earned
// SPORES, each lit grove changes a rule and raises harvest payouts). The
// five groves are the five-rung ladder. The FIREFLY FLIGHT rail is a real
// rail ride along the tree branches.
export const GAME_W = 960;
export const GAME_H = 1280;
export const HUD_H = 76;

// Table geometry (logical pixels, y down).
export const TABLE_LEFT = 48;
export const TABLE_RIGHT = 912;
export const TABLE_TOP = 84;
export const LANE_DIVIDER_X = 848; // plunger lane starts here
export const DRAIN_Y = 1204;
export const APRON_Y = 1184;
export const FLIPPER_Y = 1128;

// Physics.
export const GRAVITY = 1500;
export const RESTITUTION = 0.42;
export const BALL_RADIUS = 11;
export const SUBSTEPS = 4;
export const FIXED_DT = 1 / 120;
export const MAX_BALL_SPEED = 2100;
export const AIR_DRAG = 0.12;

// Scoring.
export const JACKPOT = 250000;
export const WIZARD_JACKPOT = 750000;
export const CANOPY_BONUS = 100000;
export const WIZARD_SECONDS = 45;
export const GROVE_BONUS = 50000;
export const BALL_SAVE_MS = 5000;
export const BUMPER_VALUE = 250;
export const RIDE_VALUE = 5000;
export const TARGET_VALUE = 1000;
export const ROLLOVER_VALUE = 500;
export const SPINNER_VALUE = 100;
export const SLING_VALUE = 100;
export const SKILL_VALUES = [25000, 50000, 75000];
export const MULTIPLIER_MAX = 5;
export const BALLS_PER_GAME = 3;
export const MULTIBALL_BALLS = 3;
export const RIDES_FOR_CANOPY = 3;

// The dome: an ellipse centred (480, 460), rx 432, ry 376 — its top is at
// y=84 and its sides meet the side walls at y=460. It is collided
// ANALYTICALLY (see physics.collideDome), not as segments: a segmented dome
// leaves gaps between the chord and the true curve that a fast ball slips
// through, then falls back down the plunger lane.
export const DOME = { cx: 480, cy: 460, rx: 432, ry: 376 };
// light, changes one rule, and raises harvest payouts.
export const TOUR = [
  { id: 'moss', name: 'MOSS', cost: 4, bonus: 25000, rule: 'Multiplier steps to x2' },
  { id: 'fern', name: 'FERN', cost: 6, bonus: 50000, rule: 'Harvests pay +1 SPORE each' },
  { id: 'mushroom', name: 'MUSHROOM', cost: 8, bonus: 75000, rule: 'Ball save +5s, extra ball lit' },
  { id: 'firefly', name: 'FIREFLY', cost: 10, bonus: 150000, rule: 'Rail rides pay double SPORES' },
  { id: 'canopy', name: 'MOONLIT CANOPY', cost: 12, bonus: 300000, rule: 'Multiplier x5, JACKPOT lit on the main stage' },
];

// The four mushroom banks. Each bank is a row of three targets; lighting
// all three completes a HARVEST, which pays SPORES. Harvest progress stays
// grown across a drain — the fairness rule on the table. The GILL and SPORE
// rows sit mid-table so every quadrant of the table holds something to aim at.
export const BANKS = [
  { id: 'cap', name: 'CAP', basePay: 3, targets: [{ x: 240, y: 430 }, { x: 320, y: 430 }, { x: 400, y: 430 }] },
  { id: 'stem', name: 'STEM', basePay: 3, targets: [{ x: 560, y: 430 }, { x: 640, y: 430 }, { x: 720, y: 430 }] },
  { id: 'gill', name: 'GILL', basePay: 4, targets: [{ x: 200, y: 640 }, { x: 280, y: 640 }, { x: 360, y: 640 }] },
  { id: 'spore', name: 'SPORE', basePay: 4, targets: [{ x: 600, y: 640 }, { x: 680, y: 640 }, { x: 760, y: 640 }] },
];

// The three pop bumpers under the tree canopy.
export const BUMPERS = [
  { id: 'jade', name: 'JADE', x: 300, y: 330, r: 26 },
  { id: 'amber', name: 'AMBER', x: 480, y: 300, r: 26 },
  { id: 'moss', name: 'MOSS', x: 660, y: 330, r: 26 },
];

// The three lock lanes for FIREFLY SWARM multiball.
export const LOCKS = [
  { id: 'left', name: 'LEFT ORBIT', hint: 'Left orbit lane' },
  { id: 'right', name: 'RIGHT RAMP', hint: 'Right ramp lane' },
  { id: 'centre', name: 'MOON MOTH SPINNER', hint: 'Spin the moth 3 times' },
];

// High-score table: YOU just caught the house rival WREN by 30,000.
export const HIGH_SCORES = [
  { name: 'YOU', score: 1050000 },
  { name: 'WREN', score: 1020000 },
  { name: 'MOTH', score: 640000 },
  { name: 'FERN', score: 320000 },
  { name: 'MOSS', score: 150000 },
];

// The proof ledger: named lines that sum exactly to 1,050,000.
export const PROOF_LINES = [
  { label: 'HARVESTS x3', value: 120000 },
  { label: 'GROVES LIT x4', value: 200000 },
  { label: 'RAIL RIDES x2', value: 110000 },
  { label: 'SWARM JACKPOT', value: 250000 },
  { label: 'CANOPY BONUS', value: 100000 },
  { label: 'SPORES BANKED x70', value: 70000 },
  { label: 'MULTIBALL BONUS', value: 200000 },
];
export const PROOF_TOTAL = 1050000;
export const PROOF_STORY = '3 harvests · 4 groves lit · 2 rail rides · 1 swarm multiball · 70 spores banked';
