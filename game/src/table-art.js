// table-art.js — the table itself: the great glowing tree, the mushroom
// banks, the grove lamps, the golden rail, the bumpers, the spinner, the
// GROVE target, the rollovers and the lock lanes. Everything the ball can
// aim at is labelled and lit.
import { GAME_W, GAME_H, HUD_H, TABLE_LEFT, TABLE_RIGHT, TABLE_TOP, LANE_DIVIDER_X, APRON_Y, BANKS, BUMPERS, TOUR } from './constants.js';
import { PALETTE as P } from './palette.js';
import { railPathPoints } from './rails.js';
import { ROLLOVERS, LOWERS, GROVE_TARGET, SPINNER, LOCK_SENSORS } from './walls.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function label(ctx, text, x, y, size = 13, color = P.cream, bold = true) {
  ctx.save();
  ctx.font = `${bold ? '700' : '400'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawTable(ctx, g, t) {
  // Table bed.
  ctx.save();
  ctx.fillStyle = P.table;
  ctx.beginPath();
  ctx.ellipse(480, 460, 432, 376, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(TABLE_RIGHT, 1120);
  ctx.lineTo(TABLE_LEFT, 1120);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.tableEdge;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  drawTree(ctx, g, t);
  drawRail(ctx, g, t);
  drawBumpers(ctx, g, t);
  drawBanks(ctx, g, t);
  drawSpinner(ctx, g, t);
  drawGroveTarget(ctx, g, t);
  drawTourLamps(ctx, g, t);
  drawRollovers(ctx, g, t);
  drawLowers(ctx, g, t);
  drawLockLanes(ctx, g, t);
  drawApron(ctx, g, t);
}

function drawTree(ctx, g, t) {
  // Trunk rising from the bottom of the canopy to the mid-table.
  ctx.save();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.moveTo(452, 400);
  ctx.quadraticCurveTo(470, 300, 462, 210);
  ctx.lineTo(498, 210);
  ctx.quadraticCurveTo(490, 300, 508, 400);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Branches reaching toward the rail.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(470, 260); ctx.quadraticCurveTo(380, 220, 300, 200);
  ctx.moveTo(490, 250); ctx.quadraticCurveTo(580, 210, 660, 195);
  ctx.stroke();
  // Canopy: layered glowing foliage blobs across the whole upper table.
  const blobs = [
    [240, 170, 120, 62], [400, 140, 150, 70], [560, 140, 150, 70],
    [720, 170, 120, 62], [330, 210, 130, 55], [630, 210, 130, 55],
    [480, 190, 150, 60],
  ];
  for (const [x, y, rx, ry] of blobs) {
    const grad = ctx.createRadialGradient(x, y - 10, 8, x, y, rx);
    grad.addColorStop(0, P.canopyLight);
    grad.addColorStop(0.7, P.canopy);
    grad.addColorStop(1, P.canopyDark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fireflies resting in the canopy.
  for (let i = 0; i < 14; i++) {
    const x = 150 + ((i * 53) % 660);
    const y = 130 + ((i * 41) % 110);
    const glow = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3);
    ctx.globalAlpha = 0.35 + 0.5 * glow;
    ctx.fillStyle = P.firefly;
    ctx.beginPath();
    ctx.arc(x, y, 2.5 + glow, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The event banner covers this spot while it shows; hide the title then.
  const bannerOn = g.multiball.active || g.wizard.active || g.phase === 'bonus';
  if (!bannerOn) label(ctx, 'THE GREAT TREE', 480, 118, 15, P.goldBright);
  ctx.restore();
}

function drawRail(ctx, g, t) {
  const pts = railPathPoints(40);
  ctx.save();
  // Rail bed: a glowing golden line with posts.
  ctx.strokeStyle = 'rgba(255,215,106,0.35)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.strokeStyle = P.rail;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  // Posts.
  for (let i = 2; i < pts.length; i += 8) {
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(pts[i].x, pts[i].y + 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ride counter: three fireflies fill as rides complete.
  for (let i = 0; i < 3; i++) {
    const x = 700 + i * 26;
    ctx.globalAlpha = i < g.rides % 3 || (g.rides > 0 && i < 3 && g.rides % 3 === 0) ? 1 : 0.35;
    ctx.fillStyle = P.firefly;
    ctx.beginPath();
    ctx.arc(x, 152, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  label(ctx, 'FIREFLY FLIGHT', 480, 152, 12, P.gold);
  ctx.restore();
}

function drawBumpers(ctx, g, t) {
  for (const bp of BUMPERS) {
    const colors = { JADE: P.jade, AMBER: P.amber, MOSS: P.moss };
    ctx.save();
    const grad = ctx.createRadialGradient(bp.x - 6, bp.y - 8, 4, bp.x, bp.y, bp.r + 6);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, colors[bp.name]);
    grad.addColorStop(1, '#0a2e1e');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bp.x, bp.y, bp.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8f5e0';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#04160f';
    ctx.beginPath();
    ctx.arc(bp.x, bp.y, bp.r - 9, 0, Math.PI * 2);
    ctx.fill();
    label(ctx, bp.name, bp.x, bp.y, 10, P.cream);
    ctx.restore();
  }
}

function drawBanks(ctx, g, t) {
  for (const bank of g.banks) {
    const def = BANKS.find((b) => b.id === bank.id);
    const litCount = bank.targets.filter((x) => x.lit).length;
    label(ctx, def.name, def.targets[1].x, def.targets[0].y - 30, 13, litCount === 3 ? P.goldBright : P.creamDim);
    for (let i = 0; i < 3; i++) {
      const tg = def.targets[i];
      const st = bank.targets[i];
      ctx.save();
      roundRect(ctx, tg.x - 22, tg.y - 10, 44, 20, 6);
      if (st.lit) {
        ctx.fillStyle = P.gold;
        ctx.shadowColor = P.gold;
        ctx.shadowBlur = 14;
      } else {
        ctx.fillStyle = '#5a2e1e';
      }
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = st.lit ? P.goldBright : '#8a6d3b';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Mushroom cap dot.
      ctx.fillStyle = st.lit ? '#3a1a08' : '#d8c9a8';
      ctx.beginPath();
      ctx.arc(tg.x, tg.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Harvest pips under the row.
    for (let h = 0; h < Math.min(3, bank.harvests); h++) {
      ctx.fillStyle = P.moss;
      ctx.beginPath();
      ctx.arc(def.targets[0].x + h * 14, def.targets[0].y + 26, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSpinner(ctx, g, t) {
  const s = SPINNER;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(g.spinner.angle);
  ctx.fillStyle = '#2a1a3a';
  roundRect(ctx, -5, -s.half, 10, s.half * 2, 5);
  ctx.fill();
  ctx.strokeStyle = P.violet;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = P.violet;
  ctx.beginPath();
  ctx.arc(0, -s.half + 8, 5, 0, Math.PI * 2);
  ctx.arc(0, s.half - 8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  label(ctx, 'MOON MOTH', s.x, s.y - s.half - 16, 12, P.violet);
  const centre = g.locks.find((l) => l.id === 'centre');
  const sub = centre && centre.locked > 0 ? 'CENTRE LOCKED'
    : centre && centre.lit ? 'CENTRE LOCK LIT'
    : `${g.spinner.spins % 3}/3 SPINS`;
  label(ctx, sub, s.x, s.y + s.half + 16, 11, P.creamDim);
}

function drawGroveTarget(ctx, g, t) {
  const gt = GROVE_TARGET;
  const next = g.tour.next < TOUR.length ? TOUR[g.tour.next] : null;
  ctx.save();
  const lit = g.wizard.lit || (next && g.spores >= next.cost);
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  if (lit) {
    ctx.shadowColor = P.gold;
    ctx.shadowBlur = 18 * pulse;
  }
  const grad = ctx.createRadialGradient(gt.x - 5, gt.y - 6, 3, gt.x, gt.y, gt.r + 4);
  grad.addColorStop(0, lit ? P.goldBright : '#3a2a1a');
  grad.addColorStop(1, lit ? P.gold : '#1d5c3f');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(gt.x, gt.y, gt.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = P.cream;
  ctx.lineWidth = 2;
  ctx.stroke();
  label(ctx, 'GROVE', gt.x, gt.y - 1, 10, lit ? '#3a1a08' : P.cream);
  label(ctx, next ? `LIGHT ${next.name} — ${next.cost} SPORES` : 'TOUR COMPLETE', gt.x, gt.y + gt.r + 14, 11, lit ? P.goldBright : P.creamDim);
  ctx.restore();
}

function drawTourLamps(ctx, g, t) {
  label(ctx, 'GROVE TOUR', 480, 772, 13, P.goldBright);
  for (let i = 0; i < TOUR.length; i++) {
    const x = 240 + i * 120;
    const y = 800;
    const lit = g.tour.lit[i];
    ctx.save();
    if (lit) {
      ctx.shadowColor = P.gold;
      ctx.shadowBlur = 16;
    }
    ctx.fillStyle = lit ? P.gold : '#234a35';
    ctx.beginPath();
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = lit ? P.goldBright : P.slate;
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, TOUR[i].name, x, y + 26, 10, lit ? P.goldBright : P.creamDim);
    if (i < TOUR.length - 1) {
      ctx.strokeStyle = g.tour.lit[i] ? P.gold : '#234a35';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 16, y);
      ctx.lineTo(x + 104, y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawRollovers(ctx, g, t) {
  for (const r of ROLLOVERS) {
    const on = g.rollovers[r.id];
    ctx.save();
    if (on) {
      ctx.shadowColor = P.moss;
      ctx.shadowBlur = 14;
    }
    ctx.fillStyle = on ? P.moss : '#234a35';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = on ? P.goldBright : P.slate;
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, r.name, r.x, r.y, 13, on ? '#04160f' : P.cream);
    ctx.restore();
  }
  label(ctx, 'LIGHT F + Y FOR +1 SPORE', 480, 908, 11, P.creamDim);
}

function drawLowers(ctx, g, t) {
  for (const l of LOWERS) {
    ctx.save();
    roundRect(ctx, l.x - l.w / 2, l.y - l.h / 2, l.w, l.h, 6);
    ctx.fillStyle = '#5a2e1e';
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.stroke();
    label(ctx, l.name, l.x, l.y, 10, P.cream);
    ctx.restore();
  }
}

function drawLockLanes(ctx, g, t) {
  for (const s of LOCK_SENSORS) {
    const lock = g.locks.find((l) => l.id === s.id);
    if (!lock) continue;
    ctx.save();
    const lit = lock.lit || lock.locked > 0;
    if (lit) {
      ctx.shadowColor = P.jade;
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = lock.locked > 0 ? P.jade : lit ? P.gold : '#234a35';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = P.cream;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    label(ctx, lock.locked > 0 ? 'LOCKED' : lit ? 'LOCK LIT' : lock.name, s.x, s.y + 24, 9, lit ? P.goldBright : P.creamDim);
    ctx.restore();
  }
}

function drawApron(ctx, g, t) {
  // The fairness pill lives on the apron, where the eye rests at drain.
  ctx.save();
  roundRect(ctx, 180, APRON_Y + 6, 600, 26, 13);
  ctx.fillStyle = 'rgba(4,22,15,0.85)';
  ctx.fill();
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  label(ctx, 'MUSHROOMS STAY GROWN ACROSS A DRAIN', 480, APRON_Y + 19, 13, P.goldBright);
  ctx.restore();
}
