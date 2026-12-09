// targets.js — the four mushroom banks. Lighting all three targets of a
// bank completes a HARVEST, which pays SPORES; each completed harvest of
// that bank raises its next payout by one. Harvest progress stays grown
// across a drain — the fairness rule.
import { BANKS, TARGET_VALUE } from './constants.js';
import { addScore, flash } from './scoring.js';
import { maybeLightWizard } from './modes.js';

export function targetRect(bank, i) {
  const t = BANKS.find((b) => b.id === bank.id).targets[i];
  return { x: t.x - 22, y: t.y - 10, w: 44, h: 20, cx: t.x, cy: t.y };
}

export function hitTarget(g, bank, i) {
  const t = bank.targets[i];
  if (t.lit || t.cool > 0) return false;
  t.lit = true;
  t.cool = 0.25;
  const rect = targetRect(bank, i);
  addScore(g, TARGET_VALUE, `${bank.name} TARGET`, rect.cx, rect.cy - 18);
  flash(g, rect.cx, rect.cy, '#ffcf5c');
  if (bank.targets.every((x) => x.lit)) harvestBank(g, bank);
  return true;
}

function harvestBank(g, bank) {
  bank.targets.forEach((t) => { t.lit = false; });
  bank.harvests += 1;
  g.harvests += 1;
  const groveBonus = g.tour.lit[1] ? 1 : 0;
  const pay = bank.basePay + (bank.harvests - 1) + groveBonus;
  g.spores += pay;
  const rect = targetRect(bank, 1);
  addScore(g, 10000, `${bank.name} HARVEST +${pay} SPORES`, rect.cx, rect.cy - 40);
  g.scoring.popups.push({ x: 480, y: 500, text: `${bank.name} HARVEST +${pay} SPORES`, t: 0, life: 1.6 });
  flash(g, rect.cx, rect.cy, '#3fd68f', 60);
  // A harvest can complete the wizard's condition when the tour is done.
  maybeLightWizard(g);
}

export function tickTargets(g, dt) {
  for (const b of g.banks) for (const t of b.targets) if (t.cool > 0) t.cool -= dt;
  if (g.groveTarget.cool > 0) g.groveTarget.cool -= dt;
  if (g.groveTarget.flash > 0) g.groveTarget.flash -= dt;
}
