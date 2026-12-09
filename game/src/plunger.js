// SUGARWORKS — plunger and skill shot. Hold to charge, release to
// launch; a launch in the gold band pays SKILL SHOT 25,000 and lights
// the top lane. Launch is control, never random.
import { SKILL_SHOT_VALUE } from './constants.js';

export const PLUNGER_LANE_X = 902;
export const PLUNGER_REST_Y = 1140;
export const PLUNGER_TOP_Y = 150;
export const SKILL_BAND = { lo: 0.62, hi: 0.78 };

export function chargePlunger(state, dt) {
  if (!state.plungerHeld) return;
  state.plungerCharge = Math.min(1, state.plungerCharge + dt * 1.4);
}

export function launchBall(state, onLaunch) {
  const power = state.plungerCharge;
  state.plungerCharge = 0;
  state.plungerHeld = false;
  const vy = -(620 + power * 1150);
  const ball = state.balls[0];
  if (!ball) return null;
  ball.vy = vy;
  ball.vx = 0;
  state.phase = 'playing';
  state.ballStartMs = state.time;
  if (state.skillShotArmed && power >= SKILL_BAND.lo && power <= SKILL_BAND.hi) {
    state.skillShotArmed = false;
    if (onLaunch) onLaunch(SKILL_SHOT_VALUE, PLUNGER_LANE_X, 300, 'SKILL SHOT +25,000');
    return 'skill';
  }
  return 'launch';
}

export function drawPlunger(ctx, state) {
  const x = PLUNGER_LANE_X;
  const y0 = 1060;
  const y1 = 1180;
  // Lane walls.
  ctx.strokeStyle = '#ff8fbf';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 26, 120);
  ctx.lineTo(x - 26, y1);
  ctx.moveTo(x + 26, 120);
  ctx.lineTo(x + 26, y1);
  ctx.stroke();
  // Compressed spring: the charge is visible. It ends at the ball.
  const comp = state.plungerCharge * 60;
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let y = y0 + comp; y <= 1150; y += 12) {
    ctx.moveTo(x - 14, y);
    ctx.lineTo(x + 14, y + 6);
  }
  ctx.stroke();
  // Power meter — gold band marks the skill-shot window.
  const mx = x - 22;
  ctx.fillStyle = 'rgba(43, 10, 30, 0.8)';
  ctx.fillRect(mx, 980, 12, 190);
  ctx.fillStyle = '#4fe3b0';
  ctx.fillRect(mx, 980 + 190 * (1 - SKILL_BAND.hi), 12, 190 * (SKILL_BAND.hi - SKILL_BAND.lo));
  ctx.fillStyle = '#ffc93c';
  const h = state.plungerCharge * 190;
  ctx.fillRect(mx, 980 + 190 - h, 12, h);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SKILL', x, 960);
}
