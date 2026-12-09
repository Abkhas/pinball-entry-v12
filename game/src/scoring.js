// SUGARWORKS — scoring. Score, multiplier ladder, combos, popups.
// The multiplier is earned and losable: a drain resets it to ×1, a
// ramp chain raises it. Popups freeze the cause next to the effect.
import { MULTIPLIER_MAX } from './constants.js';

export function addScore(state, base, x, y, label) {
  const value = base * state.multiplier;
  state.score += value;
  state.popups.push({ x, y, text: label ?? `+${value.toLocaleString('en-US')}`, life: 1 });
  if (state.popups.length > 8) state.popups.shift();
  return value;
}

export function raiseMultiplier(state) {
  if (state.multiplier < MULTIPLIER_MAX) {
    state.multiplier += 1;
    state.banner = `MULTIPLIER ×${state.multiplier}`;
    state.bannerMs = 1600;
  }
}

export function resetMultiplier(state) {
  state.multiplier = 1;
  state.combo = 0;
}

// A combo: quick successive hits within the window pay the chain.
export function comboHit(state) {
  state.combo += 1;
  state.comboTimer = 2400;
  if (state.combo >= 4) {
    raiseMultiplier(state);
    state.combo = 0;
  }
}

export function updatePopups(state, dt) {
  for (const p of state.popups) {
    p.y -= dt * 0.045;
    p.life -= dt / 1400;
  }
  state.popups = state.popups.filter((p) => p.life > 0);
  if (state.comboTimer > 0) state.comboTimer -= dt;
  if (state.comboTimer <= 0) state.combo = 0;
}

export function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  for (const p of state.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#fff6b0';
    ctx.strokeStyle = '#2b0a1e';
    ctx.lineWidth = 4;
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}

// The multiplier ladder, drawn on the HUD with the current rung marked.
export function drawMultiplierLadder(ctx, state, x, y) {
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  for (let m = 1; m <= MULTIPLIER_MAX; m++) {
    const cx = x + (m - 1) * 44;
    const cur = m === state.multiplier;
    ctx.beginPath();
    ctx.arc(cx, y, cur ? 15 : 11, 0, Math.PI * 2);
    ctx.fillStyle = cur ? '#fff6b0' : (m < state.multiplier ? '#ffc93c' : 'rgba(255, 243, 214, 0.18)');
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = cur ? '#ffc93c' : '#ff8fbf';
    ctx.stroke();
    ctx.fillStyle = cur ? '#2b0a1e' : '#fff3d6';
    ctx.fillText(`×${m}`, cx - 8, y + 5);
  }
}
