// attract.js — the title overlay on the attract screen and the game-over
// line. The proof screen carries the game-over detail; this is the door in.
import { GAME_W, GAME_H } from './constants.js';
import { PALETTE as P } from './palette.js';

function label(ctx, text, x, y, size = 13, color = P.cream, bold = true) {
  ctx.save();
  ctx.font = `${bold ? '700' : '400'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawAttract(ctx, g) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,14,9,0.72)';
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  label(ctx, 'FIREFLY GROVE', 480, 420, 52, P.goldBright);
  label(ctx, 'A MOONLIT FOREST PINBALL', 480, 470, 18, P.cream, false);
  label(ctx, 'Harvest mushrooms for SPORES · Light the five groves', 480, 540, 16, P.moss, false);
  label(ctx, 'Ride the FIREFLY FLIGHT rail · Lock 3 fireflies for the SWARM', 480, 570, 16, P.moss, false);
  label(ctx, 'MUSHROOMS STAY GROWN ACROSS A DRAIN', 480, 620, 15, P.goldBright);
  const blink = 0.6 + 0.4 * Math.sin(g.time * 3);
  ctx.globalAlpha = blink;
  label(ctx, 'PRESS ENTER TO PLAY', 480, 700, 22, P.cream);
  ctx.globalAlpha = 1;
  label(ctx, 'Z / ← left flipper · / / → right flipper · SPACE launch · N nudge', 480, 760, 13, P.creamDim, false);
  ctx.restore();
}

export function drawGameOver(ctx, g) {
  if (g.showProof) return;
  ctx.save();
  ctx.fillStyle = 'rgba(3,14,9,0.72)';
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  label(ctx, 'GAME OVER', 480, 480, 44, P.goldBright);
  label(ctx, `FINAL SCORE ${g.scoring.score.toLocaleString('en-US')}`, 480, 540, 20, P.cream);
  label(ctx, 'PRESS P FOR THE GROVE LEDGER · ENTER TO PLAY AGAIN', 480, 600, 15, P.creamDim, false);
  ctx.restore();
}
