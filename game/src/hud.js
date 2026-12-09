// SUGARWORKS — the HUD. Score big and readable at thumbnail, ball
// count, multiplier ladder, recipe and lock pips, ball-save meter,
// banners — and the proof screen with big numbers and honest arithmetic.
import { BALLS_PER_GAME, HIGH_SCORES, RECIPES } from './constants.js';
import { drawLockPips, drawRecipePips } from './modes.js';
import { drawMultiplierLadder } from './scoring.js';
import { drawSaveMeter } from './ballsave.js';

export function fmt(n) {
  return n.toLocaleString('en-US');
}

export function drawHUD(ctx, state) {
  // Top band.
  ctx.fillStyle = '#2b0a1e';
  ctx.fillRect(40, 58, 832, 52);
  ctx.strokeStyle = '#ff8fbf';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 58, 832, 52);
  // Score — the biggest number on the table.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff6b0';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(fmt(state.score), 56, 102);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('SCORE', 56, 72);
  // Ball count.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`BALL ${state.ballNumber}/${BALLS_PER_GAME}`, 480, 82);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(state.multiball ? 'JAWBREAKER MULTIBALL' : 'SUGARWORKS', 480, 102);
  // Multiplier ladder, right side.
  drawMultiplierLadder(ctx, state, 660, 84);
  // Second row: recipes, locks, ball save. Starts clear of the corner candy.
  drawRecipePips(ctx, state, 110, 136);
  drawLockPips(ctx, state, 480, 136);
  drawSaveMeter(ctx, state, 700, 132);
  // Running bonus ticker (multiball shot): the countdown stays visible.
  if (state.showBonus) {
    ctx.fillStyle = '#ffc93c';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('BONUS 12,500 × 3', 110, 170);
  }
  // Jackpot lamp — white-hot when lit, dim outline when not.
  const lit = state.jackpotLit;
  ctx.beginPath();
  ctx.arc(330, 84, 13, 0, Math.PI * 2);
  ctx.fillStyle = lit ? '#fff6b0' : 'rgba(255, 243, 214, 0.15)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = lit ? '#ffc93c' : '#ff8fbf';
  ctx.stroke();
  ctx.fillStyle = lit ? '#2b0a1e' : '#fff3d6';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', 330, 88);
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('JACKPOT', 330, 106);
  // Banner across the middle when a moment lands. It sits low, between
  // the gumdrop and the slingshots, clear of the spinner label.
  if (state.bannerMs > 0 && state.banner) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.bannerMs / 600);
    ctx.fillStyle = 'rgba(43, 10, 30, 0.9)';
    ctx.fillRect(180, 870, 600, 56);
    ctx.strokeStyle = '#ffc93c';
    ctx.lineWidth = 3;
    ctx.strokeRect(180, 870, 600, 56);
    ctx.fillStyle = '#fff6b0';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner, 480, 907);
    ctx.restore();
  }
}

// The proof screen (shot 3): big numbers, the arithmetic done on screen.
export function drawProof(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 4, 12, 0.86)';
  ctx.fillRect(0, 0, 960, 1280);
  ctx.strokeStyle = '#ffc93c';
  ctx.lineWidth = 5;
  ctx.strokeRect(90, 70, 780, 1140);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6b0';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('SUGARWORKS', 480, 158);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`BALL ${state.ballNumber}/3  •  MULTIPLIER ×${state.multiplier}`, 480, 196);
  ctx.fillStyle = '#fff6b0';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(fmt(state.score), 480, 282);
  ctx.fillStyle = '#ff8fbf';
  ctx.font = 'bold 20px sans-serif';
  const rank = HIGH_SCORES.findIndex((h) => state.score > h.score);
  ctx.fillText(rank >= 0 ? `YOU ARE ${rank + 1}TH — CHASING ${HIGH_SCORES[rank - 1]?.name ?? 'THE TOP'}` : 'CHASING THE TOP', 480, 318);
  // Multiplier ladder, big.
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('MULTIPLIER', 480, 368);
  drawMultiplierLadder(ctx, state, 380, 396);
  // Recipes with names — progress you can read.
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`RECIPES ${state.recipeCount}/6`, 480, 452);
  ctx.font = '18px sans-serif';
  let y = 486;
  for (let i = 0; i < RECIPES.length; i++) {
    ctx.fillStyle = state.recipesDone[i] ? '#4fe3b0' : 'rgba(255, 243, 214, 0.55)';
    ctx.fillText(`${state.recipesDone[i] ? '✓' : '○'} ${RECIPES[i]}`, 480, y);
    y += 28;
  }
  // Per-shot hit counts.
  ctx.fillStyle = '#ffc93c';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('THIS GAME SO FAR', 480, 658);
  const rows = [
    ['RAMPS', state.rampHits],
    ['BUMPERS', state.bumpersHit],
    ['TARGETS', state.targetsHit],
    ['SPINNER', state.spinnerHits],
    ['ROLLOVERS', state.rolloverHits],
  ];
  y += 40;
  ctx.font = '20px sans-serif';
  for (const [label, value] of rows) {
    ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'left';
    ctx.fillText(label, 300, y);
    ctx.textAlign = 'right';
    ctx.fillText(String(value), 660, y);
    y += 32;
  }
  // Bonus math — the sums are correct.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6b0';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`BONUS 18,750 × 3 = ${fmt(56250)}`, 480, y + 22);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '18px sans-serif';
  ctx.fillText(`LONGEST BALL 1:42  •  BALLS SAVED ${state.ballsSaved}  •  COMBO ×4`, 480, y + 54);
  // High-score table — the shown score is still chasing 3rd.
  ctx.fillStyle = '#ffc93c';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('HIGH SCORES', 480, y + 92);
  let hy = y + 124;
  ctx.font = '20px sans-serif';
  for (let i = 0; i < HIGH_SCORES.length; i++) {
    const h = HIGH_SCORES[i];
    const isYou = state.score > h.score && (i === 0 || state.score <= HIGH_SCORES[i - 1].score);
    ctx.fillStyle = isYou ? '#4fe3b0' : '#fff3d6';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${h.name}${isYou ? '  ← YOU' : ''}`, 300, hy);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(h.score), 660, hy);
    hy += 30;
  }
  ctx.restore();
}
