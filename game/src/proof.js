// proof.js — the GROVE LEDGER: a rich document, not a number chase. The
// story of how the score was won, named ledger lines that sum exactly,
// the five-row high-score table with YOU chasing WREN, and the fairness
// rule. Shown at game over.
import { GAME_W, GAME_H, HIGH_SCORES, PROOF_STORY } from './constants.js';
import { PALETTE as P } from './palette.js';

function label(ctx, text, x, y, size = 13, color = P.cream, align = 'center', bold = true) {
  ctx.save();
  ctx.font = `${bold ? '700' : '400'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawProofScreen(ctx, g) {
  ctx.save();
  ctx.fillStyle = 'rgba(3,14,9,0.94)';
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  // Ledger card.
  const cx = 480, top = 130, w = 620, h = 940;
  ctx.fillStyle = '#0d3325';
  ctx.fillRect(cx - w / 2, top, w, h);
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - w / 2, top, w, h);
  ctx.strokeStyle = P.tableEdge;
  ctx.lineWidth = 1;
  ctx.strokeRect(cx - w / 2 + 10, top + 10, w - 20, h - 20);

  let y = top + 48;
  label(ctx, 'GROVE LEDGER', cx, y, 30, P.goldBright);
  y += 40;
  label(ctx, 'FIREFLY GROVE — FINAL NIGHT', cx, y, 14, P.creamDim, 'center', false);
  y += 34;
  label(ctx, PROOF_STORY, cx, y, 13, P.moss, 'center', false);
  y += 30;
  ctx.strokeStyle = P.hudLine;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + 40, y);
  ctx.lineTo(cx + w / 2 - 40, y);
  ctx.stroke();
  y += 26;
  // Ledger lines.
  for (const line of g.proof.lines) {
    label(ctx, line.label, cx - w / 2 + 50, y, 16, P.cream, 'left');
    label(ctx, line.value.toLocaleString('en-US'), cx + w / 2 - 50, y, 16, P.goldBright, 'right');
    y += 32;
  }
  y += 6;
  ctx.strokeStyle = P.gold;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + 40, y);
  ctx.lineTo(cx + w / 2 - 40, y);
  ctx.stroke();
  y += 28;
  label(ctx, 'TOTAL', cx - w / 2 + 50, y, 20, P.cream, 'left');
  label(ctx, g.proof.total.toLocaleString('en-US'), cx + w / 2 - 50, y, 22, P.goldBright, 'right');
  y += 48;
  label(ctx, 'HIGH SCORES', cx, y, 18, P.goldBright);
  y += 34;
  for (let i = 0; i < HIGH_SCORES.length; i++) {
    const row = HIGH_SCORES[i];
    const isYou = row.name === 'YOU';
    if (isYou) {
      ctx.fillStyle = 'rgba(255,207,92,0.16)';
      ctx.fillRect(cx - w / 2 + 40, y - 16, w - 80, 32);
    }
    label(ctx, `${i + 1}. ${row.name}`, cx - w / 2 + 50, y, 16, isYou ? P.goldBright : P.cream, 'left');
    label(ctx, row.score.toLocaleString('en-US'), cx + w / 2 - 50, y, 16, isYou ? P.goldBright : P.cream, 'right');
    y += 32;
  }
  y += 22;
  label(ctx, 'YOU CAUGHT WREN BY 30,000', cx, y, 14, P.moss);
  y += 30;
  label(ctx, 'MUSHROOMS STAY GROWN ACROSS A DRAIN', cx, y, 13, P.goldBright, 'center', false);
  y += 26;
  label(ctx, 'Press ENTER to play again', cx, y, 13, P.creamDim, 'center', false);
  ctx.restore();
}
