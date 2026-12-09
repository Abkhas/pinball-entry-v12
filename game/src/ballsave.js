// SUGARWORKS — ball save, nudge and tilt. Survival is a managed
// resource: an 8-second save window after every serve, a nudge budget
// of three, two warnings and then a tilt ends the ball.
import { BALL_SAVE_MS, NUDGE_MAX, TILT_WARNINGS } from './constants.js';

export function armBallSave(state) {
  state.ballSaveMs = BALL_SAVE_MS;
  state.ballSaveActive = true;
}

export function updateBallSave(state, dt) {
  if (!state.ballSaveActive) return;
  state.ballSaveMs -= dt;
  if (state.ballSaveMs <= 0) {
    state.ballSaveActive = false;
    state.ballSaveMs = 0;
  }
}

// A drain during the save window returns the ball, it does not end it.
export function tryBallSave(state) {
  if (!state.ballSaveActive) return false;
  state.ballSaveActive = false;
  state.ballsSaved += 1;
  state.banner = 'BALL SAVED';
  state.bannerMs = 1800;
  return true;
}

export function nudge(state, dx, dy) {
  if (state.tilted || state.nudges >= NUDGE_MAX) return false;
  state.nudges += 1;
  state.shake = 6;
  for (const b of state.balls) {
    b.vx += dx * 160;
    b.vy += dy * 90;
  }
  if (state.nudges >= TILT_WARNINGS) {
    state.tiltWarnings += 1;
    state.banner = 'TILT WARNING';
    state.bannerMs = 1600;
  }
  if (state.nudges >= NUDGE_MAX) {
    state.tilted = true;
    state.banner = 'TILT — BALL LOST';
    state.bannerMs = 2400;
  }
  return true;
}

export function drawSaveMeter(ctx, state, x, y) {
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  if (state.ballSaveActive) {
    const s = Math.ceil(state.ballSaveMs / 1000);
    ctx.fillStyle = '#4fe3b0';
    ctx.fillText(`BALL SAVE ${s}s`, x, y);
  } else {
    ctx.fillStyle = 'rgba(255, 243, 214, 0.5)';
    ctx.fillText('BALL SAVE —', x, y);
  }
  ctx.fillStyle = state.tilted ? '#ff5fa2' : '#fff3d6';
  ctx.fillText(`NUDGE ${'●'.repeat(state.nudges)}${'○'.repeat(NUDGE_MAX - state.nudges)}`, x, y + 22);
  if (state.tiltWarnings > 0 && !state.tilted) {
    ctx.fillStyle = '#ffc93c';
    ctx.fillText('TILT WARNING', x, y + 44);
  }
}
