// SUGARWORKS — input. Keyboard and mouse both work: Z / Left arrow is
// the left flipper, / / Right arrow the right flipper, Space holds and
// releases the plunger, N nudges. Clicking the left or right half of
// the table flips; dragging the plunger charges it.
export function bindInput(game) {
  const down = (e) => {
    if (e.repeat) return;
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') game.flipLeft(true);
    if (e.code === 'Slash' || e.code === 'ArrowRight') game.flipRight(true);
    if (e.code === 'Space') { game.holdPlunger(true); e.preventDefault(); }
    if (e.code === 'KeyN') game.nudge(0, -1);
    if (e.code === 'KeyR') game.restart();
  };
  const up = (e) => {
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') game.flipLeft(false);
    if (e.code === 'Slash' || e.code === 'ArrowRight') game.flipRight(false);
    if (e.code === 'Space') game.holdPlunger(false);
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);

  const canvas = game.canvas;
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };
  canvas.addEventListener('pointerdown', (e) => {
    const p = pos(e);
    if (p.x > 872 && p.y > 900) { game.holdPlunger(true); return; }
    if (p.x < 480) game.flipLeft(true); else game.flipRight(true);
  });
  canvas.addEventListener('pointerup', (e) => {
    const p = pos(e);
    if (p.x > 872 && p.y > 900) { game.holdPlunger(false); return; }
    if (p.x < 480) game.flipLeft(false); else game.flipRight(false);
  });
}
