// pieces.js — the moving hardware: thick outlined flippers with a
// visible snap, the plunger spring, the triangular slings with posts, the
// score popups and the launch aim guide.
import { FLIPPER_Y, LANE_DIVIDER_X, TABLE_RIGHT } from './constants.js';
import { PALETTE as P } from './palette.js';
import { SLINGS } from './walls.js';
import { flipperSegment } from './flippers.js';

export function drawFlippers(ctx, g) {
  for (const side of ['left', 'right']) {
    const f = g.flippers[side];
    const seg = flipperSegment(f);
    ctx.save();
    ctx.strokeStyle = P.flipperEdge;
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();
    ctx.strokeStyle = P.flipper;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
    ctx.stroke();
    // Pivot cap.
    ctx.fillStyle = P.gold;
    ctx.beginPath();
    ctx.arc(f.pivotX, f.pivotY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.flipperEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawPlunger(ctx, g) {
  const x = LANE_DIVIDER_X + 32;
  const floor = 1160;
  ctx.save();
  // Lane walls.
  ctx.strokeStyle = P.tableEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(LANE_DIVIDER_X, 360);
  ctx.lineTo(LANE_DIVIDER_X, floor);
  ctx.moveTo(TABLE_RIGHT, 300);
  ctx.lineTo(TABLE_RIGHT, floor);
  ctx.moveTo(LANE_DIVIDER_X, floor);
  ctx.lineTo(TABLE_RIGHT, floor);
  ctx.stroke();
  // Spring: compressed by charge, head just under the resting ball.
  const springTop = floor - 16 - g.plunger.charge * 20;
  ctx.strokeStyle = '#c9c2a4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let y = floor; y > springTop; y -= 5) {
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + 10, y - 3);
  }
  ctx.stroke();
  // Plunger head.
  ctx.fillStyle = P.gold;
  ctx.fillRect(x - 14, springTop - 10, 28, 10);
  ctx.strokeStyle = P.flipperEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 14, springTop - 10, 28, 10);
  // Charge meter.
  if (g.plunger.charging) {
    ctx.fillStyle = '#234a35';
    ctx.fillRect(x - 20, 1020, 40, 8);
    ctx.fillStyle = g.plunger.charge > 0.66 ? P.red : P.gold;
    ctx.fillRect(x - 20, 1020, 40 * g.plunger.charge, 8);
  }
  ctx.restore();
}

export function drawSlings(ctx, g) {
  for (const s of SLINGS) {
    const [a, b, c] = s.pts;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.lineTo(c[0], c[1]);
    ctx.closePath();
    ctx.fillStyle = P.sling;
    ctx.fill();
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Posts at the corners.
    for (const [px, py] of [a, b, c]) {
      ctx.fillStyle = '#3a2a1a';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = P.gold;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawPopups(ctx, popups) {
  for (const p of popups) {
    const k = 1 - p.t / p.life;
    ctx.save();
    ctx.globalAlpha = Math.min(1, k * 2);
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.goldBright;
    ctx.strokeStyle = 'rgba(4,22,15,0.9)';
    ctx.lineWidth = 4;
    ctx.strokeText(p.text, p.x, p.y - p.t * 34);
    ctx.fillText(p.text, p.x, p.y - p.t * 34);
    ctx.restore();
  }
}

export function drawAimGuide(ctx, g, input) {
  if (!g.plunger.ballReady || !g.plunger.charging) return;
  const x = LANE_DIVIDER_X + 32;
  ctx.save();
  ctx.strokeStyle = 'rgba(255,207,92,0.7)';
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, 1080);
  ctx.lineTo(x, 260);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}
