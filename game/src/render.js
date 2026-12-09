// SUGARWORKS — render. Thin orchestration only: each feature module
// draws itself, in depth order. Nothing is drawn here but the order.
import { drawBall } from './ball.js';
import { drawBonusPanel, drawGameOver } from './bonus.js';
import { drawBumpers } from './bumpers.js';
import { drawHUD, drawProof } from './hud.js';
import { drawPlunger } from './plunger.js';
import { drawRamps } from './ramps.js';
import { drawPopups } from './scoring.js';
import { drawSlingshots } from './slingshots.js';
import { drawSpinner } from './spinner.js';
import { drawTable } from './table.js';
import { drawGumdrop, drawRollovers, drawTargets } from './targets.js';

export function render(ctx, game) {
  const { state } = game;
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    state.shake = Math.max(0, state.shake - 0.4);
  }
  drawTable(ctx, state);
  drawRamps(ctx, state);
  drawRollovers(ctx, state);
  drawTargets(ctx, state);
  drawGumdrop(ctx, state);
  drawSpinner(ctx, game.spinner);
  drawSlingshots(ctx, game.slingshots);
  drawBumpers(ctx, game.bumpers, state);
  for (const f of game.flippers) f.draw(ctx);
  drawPlunger(ctx, state);
  for (const b of state.balls) drawBall(ctx, b);
  // Faint aim guide (shot 2): the flipper-to-target sight line.
  if (state.aimGuide) {
    ctx.save();
    ctx.setLineDash([6, 8]);
    ctx.strokeStyle = 'rgba(255, 246, 176, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(state.aimGuide.x1, state.aimGuide.y1);
    ctx.lineTo(state.aimGuide.x2, state.aimGuide.y2);
    ctx.stroke();
    ctx.restore();
  }
  drawPopups(ctx, state);
  drawHUD(ctx, state);
  if (state.phase === 'proof') drawProof(ctx, state);
  if (state.phase === 'bonus') drawBonusPanel(ctx, state);
  if (state.phase === 'gameover') drawGameOver(ctx, state);
  ctx.restore();
}
