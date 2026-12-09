// foreground.js — glass over the table: a soft diagonal glare and a
// vignette that holds the eye in the middle of the playfield.
import { GAME_W, GAME_H } from './constants.js';

export function drawForeground(ctx, g, t) {
  ctx.save();
  const glare = ctx.createLinearGradient(0, 0, GAME_W, GAME_H);
  glare.addColorStop(0, 'rgba(255,255,255,0.05)');
  glare.addColorStop(0.35, 'rgba(255,255,255,0.0)');
  glare.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = glare;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  const vg = ctx.createRadialGradient(480, 640, 420, 480, 640, 780);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  ctx.restore();
}
