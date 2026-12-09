// effects.js — screen shake from a nudge, the wobble when a big score
// lands, and the expanding flash rings on hits.
export function addShake(g, amount) {
  g.tilt.shake = Math.min(10, (g.tilt.shake || 0) + amount);
}

export function drawFlashes(ctx, g) {
  for (const f of g.flashes) {
    const k = 1 - f.t / f.life;
    ctx.save();
    ctx.globalAlpha = k * 0.8;
    ctx.strokeStyle = f.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r * (1.6 - k * 0.6), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawWobble(ctx, g) {
  if (g.tilt.shake > 0.3) {
    g.tilt.shake *= 0.86;
  }
}
