// SUGARWORKS — the ball. Weight is a trail with a memory and a shadow
// that lags the ball: three ghost circles on a curve, shadow 3–4 px
// down-right, highlight upper-left. A bare ball reads as teleported.
import { PALETTE } from './constants.js';

const TRAIL_LEN = 7;

export function pushTrail(b) {
  b.trail.push({ x: b.x, y: b.y });
  if (b.trail.length > TRAIL_LEN) b.trail.shift();
}

// Three-segment curved motion trail — the ball's velocity history.
export function drawTrail(ctx, b) {
  for (let i = 0; i < b.trail.length; i++) {
    const p = b.trail[i];
    const a = (i / b.trail.length) * 0.4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, b.r * (0.35 + 0.65 * (i / b.trail.length)), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 246, 176, ${a.toFixed(2)})`;
    ctx.fill();
  }
}

export function drawShadow(ctx, b) {
  ctx.beginPath();
  ctx.ellipse(b.x + 4, b.y + 4, b.r * 0.95, b.r * 0.7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20, 4, 14, 0.45)';
  ctx.fill();
}

// The brightest object on the table: white core, gold rim, hot highlight.
export function drawBall(ctx, b) {
  drawTrail(ctx, b);
  drawShadow(ctx, b);
  const g = ctx.createRadialGradient(b.x - 4, b.y - 5, 1, b.x, b.y, b.r + 1);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, '#fff6b0');
  g.addColorStop(1, '#ffc93c');
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ff8fbf';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(b.x - 4, b.y - 5, 3.5, 2.5, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();
}
