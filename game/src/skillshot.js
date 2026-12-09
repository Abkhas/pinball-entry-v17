// skillshot.js — the launch skill shot. The ball climbs the orbit past a
// sensor band at the top: left of the band pays 25,000, the middle pays
// 50,000, the right pays 75,000. Awarded once per launch, only while the
// skill window is open.
import { SKILL_VALUES } from './constants.js';
import { SKILL_BAND } from './walls.js';
import { addScore } from './scoring.js';

export function armSkillShot(g, tier) {
  g.scoring.skillTier = tier;
  g.scoring.skillAwarded = false;
  g.scoring.skillUntil = g.time + 4;
}

export function judgeSkillShot(g, b) {
  if (g.scoring.skillAwarded || g.scoring.skillTier < 0) return;
  if (g.time > g.scoring.skillUntil) { g.scoring.skillTier = -1; return; }
  if (b.y < SKILL_BAND.y + 30 && b.y > SKILL_BAND.y - 40
    && b.x > SKILL_BAND.x0 && b.x < SKILL_BAND.x1 && b.vy < 0) {
    const zone = b.x < 360 ? 0 : b.x < 620 ? 1 : 2;
    const value = SKILL_VALUES[zone];
    g.scoring.skillAwarded = true;
    g.scoring.skillTier = -1;
    addScore(g, value, `SKILL SHOT +${value.toLocaleString('en-US')}`, b.x, b.y + 40);
    g.scoring.popups.push({ x: 480, y: 200, text: `SKILL SHOT +${value.toLocaleString('en-US')}`, t: 0, life: 1.8 });
  }
}
