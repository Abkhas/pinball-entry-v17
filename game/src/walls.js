// walls.js — every static segment of the table. The dome is collided
// analytically (physics.collideDome), not as segments, and no wall crosses
// the plunger lane. The outlanes bypass the flippers; the inlanes feed them.
import { TABLE_LEFT, TABLE_RIGHT, LANE_DIVIDER_X } from './constants.js';

export function buildWalls() {
  const w = [];
  // Left side wall, dome down to the outlane mouth.
  w.push([TABLE_LEFT, 460, TABLE_LEFT, 1000]);
  // Left outlane: outer wall continues, divider post at x=150.
  w.push([TABLE_LEFT, 1000, TABLE_LEFT, 1120]);
  w.push([150, 960, 150, 1070]);
  // Left inlane guide: funnels the inlane ball onto the left flipper.
  w.push([260, 1000, 305, 1092]);
  // Right side: plunger lane divider from y=360 down to the plunger. The
  // launched ball clears its top and the dome takes it around the orbit.
  w.push([LANE_DIVIDER_X, 360, LANE_DIVIDER_X, 1160]);
  // Right outlane divider post at x=758 (channel 758..848 bypasses the flipper).
  w.push([758, 960, 758, 1070]);
  // Right inlane guide onto the right flipper.
  w.push([700, 1000, 655, 1092]);
  // Right wall below the dome, outer edge of the plunger lane.
  w.push([TABLE_RIGHT, 460, TABLE_RIGHT, 1160]);
  // Plunger lane floor: a served ball rests on the plunger, never drains
  // in the lane.
  w.push([LANE_DIVIDER_X, 1160, TABLE_RIGHT, 1160]);
  return w;
}

// Slingshot triangles: each is three points; the top edge is the live face.
export const SLINGS = [
  { id: 'left', pts: [[185, 985], [305, 1000], [215, 1085]], cool: 0 },
  { id: 'right', pts: [[775, 985], [655, 1000], [745, 1085]], cool: 0 },
];

// Rollover lane sensors: F left, Y right.
export const ROLLOVERS = [
  { id: 'f', name: 'F', x: 220, y: 880, r: 15 },
  { id: 'y', name: 'Y', x: 740, y: 880, r: 15 },
];

// Lower aimed standup targets flanking the centre.
export const LOWERS = [
  { id: 'morel', name: 'MOREL', x: 330, y: 900, w: 44, h: 20 },
  { id: 'inkcap', name: 'INKCAP', x: 630, y: 900, w: 44, h: 20 },
];

// The GROVE standup target: hit it with enough SPORES to light the next
// grove; during the wizard it pays the jackpot.
export const GROVE_TARGET = { x: 480, y: 720, r: 20 };

// The MOON MOTH spinner: a vertical gate the ball spins through.
export const SPINNER = { x: 480, y: 520, half: 40 };

// Rail entry sensor, at the top of the left orbit where the ball comes
// around the dome fast.
export const RAIL_ENTRY = { x: 150, y: 260, r: 26 };

// Lock lane sensors: left orbit, right ramp, centre spinner (virtual).
export const LOCK_SENSORS = [
  { id: 'left', x: 90, y: 300, r: 24 },
  { id: 'right', x: 820, y: 300, r: 24 },
];

// Skill-shot sensor band across the top of the orbit.
export const SKILL_BAND = { y: 150, x0: 120, x1: 840 };
