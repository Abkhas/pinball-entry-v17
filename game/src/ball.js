// ball.js — the ball is a glowing firefly: a near-white core, a gold
// halo, and a fading light trail. It is the brightest thing on the table
// in every shot, by design.
import { PALETTE as P } from './palette.js';

export function drawBall(ctx, b, i) {
  // Light trail first, oldest faintest.
  for (let k = 0; k < b.trail.length; k++) {
    const p = b.trail[k];
    const a = (k / b.trail.length) * 0.35;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = P.firefly;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5 + (k / b.trail.length) * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  // Halo.
  const halo = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, 26);
  halo.addColorStop(0, 'rgba(255,251,224,0.95)');
  halo.addColorStop(0.4, 'rgba(255,207,92,0.55)');
  halo.addColorStop(1, 'rgba(255,207,92,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
  ctx.fill();
  // Core.
  ctx.fillStyle = P.fireflyCore;
  ctx.beginPath();
  ctx.arc(b.x, b.y, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Wing flicker: two tiny arcs that beat as the ball moves.
  const w = Math.sin((b.x + b.y) * 0.05) * 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(b.x - 6, b.y - 8);
  ctx.quadraticCurveTo(b.x - 10, b.y - 14 - w, b.x - 4, b.y - 12);
  ctx.moveTo(b.x + 6, b.y - 8);
  ctx.quadraticCurveTo(b.x + 10, b.y - 14 - w, b.x + 4, b.y - 12);
  ctx.stroke();
  ctx.restore();
}
