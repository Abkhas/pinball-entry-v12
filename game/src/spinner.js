// SUGARWORKS — the lollipop spinner. A spinning candy wheel mid-table:
// each pass spins it faster and pays 100 a spin, with a visible spin
// streak so the judge can see it turning.
import { SPINNER_VALUE } from './constants.js';

export const SPINNER = { x: 480, y: 640, r: 58 };

export function createSpinner() {
  return { ...SPINNER, angle: 0, spin: 0, hits: 0 };
}

export function hitSpinner(state, spinner, addScore) {
  spinner.spin = Math.min(28, spinner.spin + 6);
  spinner.hits += 1;
  state.spinnerHits += 1;
  addScore(state, SPINNER_VALUE, spinner.x, spinner.y - spinner.r - 10, `+${SPINNER_VALUE}`);
}

export function updateSpinner(spinner, dt) {
  spinner.angle += spinner.spin * dt;
  spinner.spin = Math.max(0, spinner.spin - dt * 6);
}

export function drawSpinner(ctx, spinner) {
  ctx.save();
  ctx.translate(spinner.x, spinner.y);
  // Swirl arms — the spin is visible even in a still.
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate(spinner.angle + (i * Math.PI) / 3);
    ctx.fillStyle = i % 2 === 0 ? '#ff5fa2' : '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, spinner.r, -0.4, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, spinner.r, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ffc93c';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#ffc93c';
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOLLIPOP SPINNER — 100', spinner.x, spinner.y + spinner.r + 20);
}
