// hud.js — the top bar (score, spores, multiplier, ball), the grove
// lamps strip, the banner for big events, and the bonus count line.
import { GAME_W, HUD_H, TOUR } from './constants.js';
import { PALETTE as P } from './palette.js';
import { nextGrove } from './modes.js';

function label(ctx, text, x, y, size = 13, color = P.cream, align = 'center') {
  ctx.save();
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawHud(ctx, g) {
  ctx.save();
  ctx.fillStyle = P.hudBg;
  ctx.fillRect(0, 0, GAME_W, HUD_H);
  ctx.strokeStyle = P.hudLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, HUD_H);
  ctx.lineTo(GAME_W, HUD_H);
  ctx.stroke();
  label(ctx, 'FIREFLY GROVE', 100, 24, 20, P.goldBright, 'left');
  label(ctx, `SCORE ${g.scoring.score.toLocaleString('en-US')}`, 100, 54, 15, P.cream, 'left');
  label(ctx, `SPORES ${g.spores}`, 480, 24, 18, P.moss);
  const nx = nextGrove(g);
  label(ctx, nx ? `NEXT GROVE: ${nx.name} — ${nx.cost} SPORES` : 'TOUR COMPLETE', 480, 54, 12, P.creamDim);
  label(ctx, `x${g.scoring.multiplier}`, 800, 24, 20, P.goldBright, 'right');
  label(ctx, `BALL ${g.ballNumber}/${g.ballsPerGame}`, 800, 54, 14, P.cream, 'right');
  // Grove lamps, mini.
  for (let i = 0; i < TOUR.length; i++) {
    const x = 620 + i * 18;
    ctx.fillStyle = g.tour.lit[i] ? P.gold : '#234a35';
    ctx.beginPath();
    ctx.arc(x, 24, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBanner(ctx, g) {
  if (g.multiball.active) {
    banner(ctx, 'FIREFLY SWARM — JACKPOT ON GROVE', P.gold);
  } else if (g.wizard.active) {
    banner(ctx, `MOONLIT CANOPY — ${Math.ceil(g.wizard.t)}s`, P.violet);
  } else if (g.phase === 'bonus') {
    banner(ctx, 'BONUS COUNT', P.cream);
  }
}

function banner(ctx, text, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,22,15,0.88)';
  ctx.fillRect(230, 96, 500, 30);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(230, 96, 500, 30);
  label(ctx, text, 480, 111, 15, color);
  ctx.restore();
}

export function drawBonusLine(ctx, g) {
  if (g.phase !== 'bonus') return;
  ctx.save();
  ctx.fillStyle = 'rgba(4,22,15,0.92)';
  ctx.fillRect(180, 380, 600, 60 + g.bonus.lines.length * 30);
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(180, 380, 600, 60 + g.bonus.lines.length * 30);
  label(ctx, 'BONUS', 480, 404, 18, P.goldBright);
  g.bonus.lines.forEach((line, i) => {
    const y = 432 + i * 30;
    const shown = i < g.bonus.shown;
    label(ctx, line.label, 210, y, 14, shown ? P.cream : '#234a35', 'left');
    label(ctx, shown ? line.value.toLocaleString('en-US') : '—', 750, y, 14, shown ? P.goldBright : '#234a35', 'right');
  });
  label(ctx, `TOTAL ${g.bonus.total.toLocaleString('en-US')}`, 480, 432 + g.bonus.lines.length * 30 + 6, 16, P.goldBright);
  ctx.restore();
}
