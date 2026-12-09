// table-dressing.js — the grove itself: drifting fireflies, moss tufts, a
// little stream across the lower table, decorative mushrooms and ferns.
// Dressing only: nothing here scores, but it is what makes the table read
// as a place instead of a diagram.
import { PALETTE as P } from './palette.js';

export function drawTableDressing(ctx, g, t) {
  // Drifting fireflies over the whole table.
  for (const f of g.fireflies) {
    const x = f.x + Math.sin(t * f.sp * 0.7 + f.ph) * 14;
    const y = f.y + Math.cos(t * f.sp * 0.5 + f.ph) * 10;
    const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * f.sp + f.ph));
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.55 * glow;
    ctx.fillStyle = P.firefly;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.12 * glow;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // The stream: a winding blue-green band across the lower mid-table.
  ctx.save();
  ctx.strokeStyle = '#1d6a5a';
  ctx.lineWidth = 10;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.moveTo(60, 1000);
  ctx.bezierCurveTo(250, 960, 380, 1030, 480, 990);
  ctx.bezierCurveTo(580, 950, 700, 1020, 900, 980);
  ctx.stroke();
  ctx.strokeStyle = '#3f9e8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 1000);
  ctx.bezierCurveTo(250, 960, 380, 1030, 480, 990);
  ctx.bezierCurveTo(580, 950, 700, 1020, 900, 980);
  ctx.stroke();
  ctx.restore();
  // Moss tufts and ferns along the sides.
  ctx.save();
  ctx.fillStyle = '#2e7d52';
  const tufts = [[80, 700], [880, 700], [90, 900], [870, 900], [120, 500], [840, 500]];
  for (const [x, y] of tufts) {
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(x + (i - 2) * 5, y - (i % 3) * 4, 3, 7 - (i % 3), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // Decorative mushrooms in the corners of the lower table.
  drawMushroom(ctx, 120, 1060, 14, '#ff7a59');
  drawMushroom(ctx, 840, 1060, 14, '#b388ff');
  drawMushroom(ctx, 90, 560, 10, '#ff7a59');
  drawMushroom(ctx, 870, 560, 10, '#ffb347');
}

function drawMushroom(ctx, x, y, r, cap) {
  ctx.save();
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(x - r * 0.3, y - r * 0.4, r * 0.6, r * 0.9);
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.3, r, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fffbe0';
  ctx.beginPath();
  ctx.arc(x - r * 0.4, y - r * 0.55, r * 0.16, 0, Math.PI * 2);
  ctx.arc(x + r * 0.35, y - r * 0.7, r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
