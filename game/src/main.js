// main.js — the conductor. Boot, the fixed-timestep loop, and the wiring:
// every tick it asks each single-job module to do its job, in order, and
// every frame it asks the draw modules to paint. It does no collisions, no
// rails, no drains, no ladder, no multiball and no bonus itself — those live
// in collisions.js, rails.js, drain.js, modes.js, multiball.js and bonus.js.
// The game is FIREFLY GROVE — a moonlit forest grove.
import { GAME_W, GAME_H, FIXED_DT, LANE_DIVIDER_X, FLIPPER_Y } from './constants.js';
import { makeGame, makeBall, applyStagedState } from './state.js';
import { nextBallOrGameOver, tickBall } from './gameflow.js';
import { tickFlippers } from './flippers.js';
import { drainBall } from './drain.js';
import { tickBonus } from './bonus.js';
import { tickModes } from './modes.js';
import { tickMultiball, maybeStartSwarm } from './multiball.js';
import { tickScoring } from './scoring.js';
import { tickPlunger, rearmPlunger } from './plunger.js';
import { armSkillShot } from './skillshot.js';
import { armBallSave } from './ballsave.js';
import { makeInput, bindInput } from './input.js';
import { bindControls, tilted } from './controls.js';
import { drawBackdrop } from './backdrop.js';
import { drawTable } from './table-art.js';
import { drawTableDressing } from './table-dressing.js';
import { drawForeground } from './foreground.js';
import { drawBall } from './ball.js';
import { drawFlippers, drawPlunger, drawSlings, drawPopups, drawAimGuide } from './pieces.js';
import { drawHud, drawBanner, drawBonusLine } from './hud.js';
import { drawProofScreen } from './proof.js';
import { drawAttract, drawGameOver } from './attract.js';
import { drawFlashes, drawWobble } from './effects.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = GAME_W;
canvas.height = GAME_H;

const game = makeGame();
window.__grove = game; // playtest/debug handle
window.__scoreLog = game.scoring.log;
const input = makeInput();
bindInput(input, canvas);

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) {
  applyStagedState(game, shotName);
  document.title = `FIREFLY GROVE — ${shotName}`;
}
const statusEl = document.getElementById('status');
function announce(msg) {
  if (statusEl) statusEl.textContent = msg;
}
bindControls(game, input, announce);

function update(dt) {
  game.time += dt;
  const g = game;
  const isTilted = tilted(g);
  g.flippers.left.held = input.leftDown && !isTilted;
  g.flippers.right.held = input.rightDown && !isTilted;
  if (input.leftDown && !g.flippers.left.wasDown) sfx.flipper();
  if (input.rightDown && !g.flippers.right.wasDown) sfx.flipper();
  g.flippers.left.wasDown = input.leftDown;
  g.flippers.right.wasDown = input.rightDown;
  tickFlippers(g, dt);
  for (const b of g.balls) rearmPlunger(g.plunger, b);
  if (g.plunger.ballReady && g.balls.length > 0) {
    const tier = tickPlunger(g.plunger, dt, input.spaceDown, g.balls[0]);
    if (tier >= 0) {
      armSkillShot(g, tier);
      armBallSave(g);
      sfx.launch();
    }
  }
  tickModes(g, dt);
  tickScoring(g, dt);
  tickMultiball(g, dt);
  if (g.phase === 'bonus') {
    tickBonus(g, dt, () => nextBallOrGameOver(g));
    return;
  }
  if (g.phase !== 'playing') return;
  maybeStartSwarm(g);
  for (const b of [...g.balls]) {
    const res = tickBall(g, b, dt);
    if (res === 'drained') drainBall(g, b);
    else if (res === 'locked') {
      g.balls = g.balls.filter((x) => x !== b);
      sfx.lock();
      maybeStartSwarm(g);
      // A locked ball is held by the grove; serve a fresh ball for the
      // same ball number unless the swarm just started.
      if (!g.multiball.active && g.balls.length === 0) {
        g.balls.push(makeBall(LANE_DIVIDER_X + 32, FLIPPER_Y - 8));
        g.plunger.ballReady = true;
        armBallSave(g);
      }
    }
  }
}

function render() {
  ctx.clearRect(0, 0, GAME_W, GAME_H);
  const t = game.frozen ? game.frozenT : game.time;
  drawBackdrop(ctx, t);
  drawTable(ctx, game, t);
  drawTableDressing(ctx, game, t);
  drawSlings(ctx, game);
  drawPlunger(ctx, game);
  drawAimGuide(ctx, game, input);
  drawFlippers(ctx, game);
  game.balls.forEach((b, i) => drawBall(ctx, b, i));
  drawPopups(ctx, game.scoring.popups);
  drawFlashes(ctx, game);
  drawForeground(ctx, game, t);
  drawHud(ctx, game);
  drawBanner(ctx, game);
  drawWobble(ctx, game);
  drawBonusLine(ctx, game);
  if (game.showProof) drawProofScreen(ctx, game);
  if (game.phase === 'attract' && !game.frozen) drawAttract(ctx, game);
  if (game.phase === 'gameover' && !game.frozen) drawGameOver(ctx, game);
}

let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) {
    acc += dt;
    let steps = 0;
    while (acc >= FIXED_DT && steps < 8) {
      update(FIXED_DT);
      acc -= FIXED_DT;
      steps++;
    }
    if (steps === 8) acc = 0;
  }
  render();
  requestAnimationFrame(frame);
}
announce('FIREFLY GROVE — a moonlit forest pinball. Press ENTER to play.');
requestAnimationFrame(frame);
