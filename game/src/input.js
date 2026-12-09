// input.js — keyboard and mouse. Z / Left arrow: left flipper. Slash /
// Right arrow: right flipper. SPACE: plunger (hold to charge, release to
// launch). ENTER: start. N: nudge. M: mute. P: proof screen.
export function makeInput() {
  return {
    leftDown: false, rightDown: false, spaceDown: false,
    enterDown: false,
  };
}

export function bindInput(input, canvas) {
  const down = (e) => {
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') input.leftDown = true;
    if (e.code === 'Slash' || e.code === 'ArrowRight') input.rightDown = true;
    if (e.code === 'Space') { input.spaceDown = true; e.preventDefault(); }
    if (e.code === 'Enter') input.enterDown = true;
  };
  const up = (e) => {
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') input.leftDown = false;
    if (e.code === 'Slash' || e.code === 'ArrowRight') input.rightDown = false;
    if (e.code === 'Space') input.spaceDown = false;
    if (e.code === 'Enter') input.enterDown = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    if (x < canvas.width / 2) input.leftDown = true;
    else input.rightDown = true;
  });
  window.addEventListener('mouseup', () => {
    input.leftDown = false;
    input.rightDown = false;
  });
}
