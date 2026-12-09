// SUGARWORKS — recipes (missions) and locks. Six named candy recipes
// with visible pips; finishing one lights an insert and advances the
// table toward the JACKPOT. Locks are earned on the gumball lane.
import { LOCKS_NEEDED, RECIPES } from './constants.js';

export function completeRecipe(state, i) {
  if (state.recipesDone[i]) return false;
  state.recipesDone[i] = true;
  state.recipeCount += 1;
  state.banner = `RECIPE DONE — ${RECIPES[i]} (${state.recipeCount}/6)`;
  state.bannerMs = 2000;
  if (state.recipeCount >= 3 && !state.jackpotLit) {
    state.jackpotLit = true;
    state.banner = 'JACKPOT LIT — CANDY CANE RAMP';
    state.bannerMs = 2400;
  }
  return true;
}

export function addLock(state) {
  if (state.locks >= LOCKS_NEEDED) return false;
  state.locks += 1;
  state.banner = `JAWBREAKER LOCK ${state.locks}/${LOCKS_NEEDED}`;
  state.bannerMs = 2000;
  return true;
}

export function drawRecipePips(ctx, state, x, y) {
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(`RECIPES ${state.recipeCount}/6`, x, y);
  for (let i = 0; i < RECIPES.length; i++) {
    const px = x + 96 + i * 26;
    ctx.beginPath();
    ctx.arc(px, y - 4, 9, 0, Math.PI * 2);
    ctx.fillStyle = state.recipesDone[i] ? '#4fe3b0' : 'rgba(255, 243, 214, 0.18)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = state.recipesDone[i] ? '#4fe3b0' : '#ff8fbf';
    ctx.stroke();
  }
}

export function drawLockPips(ctx, state, x, y) {
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(`LOCK ${state.locks}/${LOCKS_NEEDED}`, x, y);
  for (let i = 0; i < LOCKS_NEEDED; i++) {
    const px = x + 72 + i * 26;
    ctx.beginPath();
    ctx.arc(px, y - 4, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < state.locks ? '#ffc93c' : 'rgba(255, 243, 214, 0.18)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = i < state.locks ? '#ffc93c' : '#ff8fbf';
    ctx.stroke();
  }
}
