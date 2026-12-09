// backdrop.js — the night behind the table: a deep green gradient, a
// moon, drifting stars and a distant treeline. Painted once per frame
// under everything else.
import { GAME_W, GAME_H, HUD_H } from './constants.js';
import { PALETTE as P } from './palette.js';

const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 173) % GAME_W, y: HUD_H + ((i * 97) % 300), r: 0.6 + (i % 3) * 0.5, ph: i * 0.9,
}));

export function drawBackdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, GAME_H);
  g.addColorStop(0, P.bgTop);
  g.addColorStop(0.45, P.bgMid);
  g.addColorStop(1, P.bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  // Moon.
  ctx.save();
  ctx.fillStyle = '#f7f3d8';
  ctx.beginPath();
  ctx.arc(820, 150, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247,243,216,0.25)';
  ctx.beginPath();
  ctx.arc(820, 150, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Stars.
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.4 + s.ph);
    ctx.fillStyle = '#e8f5e0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Distant treeline silhouettes along the top of the table.
  ctx.fillStyle = '#052015';
  ctx.beginPath();
  ctx.moveTo(0, 180);
  for (let x = 0; x <= GAME_W; x += 48) {
    ctx.lineTo(x, 150 + ((x * 37) % 50));
    ctx.lineTo(x + 24, 185);
  }
  ctx.lineTo(GAME_W, 180);
  ctx.lineTo(GAME_W, 220);
  ctx.lineTo(0, 220);
  ctx.closePath();
  ctx.fill();
}
