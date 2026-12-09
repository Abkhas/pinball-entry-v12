// SUGARWORKS — bonus countdown, game over, high scores. A ball that
// drains counts its bonus on screen, line by line, then the next ball
// serves. The last ball ends the game and the table shows where the
// score lands in the high-score table.
import { BALLS_PER_GAME } from './constants.js';

export function countBonus(state) {
  const lanes = state.rolloverHits * 1400;
  const bumpers = state.bumpersHit * 2100;
  const targets = state.targetsHit * 1750;
  const ramps = state.rampHits * 1000;
  const subtotal = lanes + bumpers + targets + ramps;
  const total = subtotal * state.multiplier;
  state.bonusLines = [
    { label: 'LANES', value: lanes },
    { label: 'BUMPERS', value: bumpers },
    { label: 'TARGETS', value: targets },
    { label: 'RAMPS', value: ramps },
    { label: `SUBTOTAL ×${state.multiplier}`, value: total },
  ];
  state.bonus = total;
  state.score += total;
  state.phase = 'bonus';
  return total;
}

export function nextBall(state) {
  state.ballNumber += 1;
  state.ballsRemaining = BALLS_PER_GAME - state.ballNumber + 1;
  state.multiplier = 1;
  state.combo = 0;
  state.tilted = false;
  state.nudges = 0;
  state.tiltWarnings = 0;
  state.skillShotArmed = true;
  state.phase = 'serve';
  return state.ballNumber <= BALLS_PER_GAME;
}

export function endGame(state) {
  state.gameOver = true;
  state.phase = 'gameover';
  const rank = state.highScores.findIndex((h) => state.score > h.score);
  if (rank >= 0) {
    state.highScores.splice(rank, 0, { name: 'YOU', score: state.score });
    state.highScores.pop();
    state.newHighRank = rank + 1;
  } else {
    state.newHighRank = 0;
  }
}

export function drawBonusPanel(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 4, 12, 0.82)';
  ctx.fillRect(180, 380, 600, 480);
  ctx.strokeStyle = '#ffc93c';
  ctx.lineWidth = 4;
  ctx.strokeRect(180, 380, 600, 480);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6b0';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('BONUS COUNTDOWN', 480, 440);
  ctx.font = 'bold 22px sans-serif';
  let y = 500;
  for (const line of state.bonusLines) {
    ctx.fillStyle = '#fff3d6';
    ctx.textAlign = 'left';
    ctx.fillText(line.label, 230, y);
    ctx.textAlign = 'right';
    ctx.fillText(line.value.toLocaleString('en-US'), 730, y);
    y += 44;
  }
  ctx.strokeStyle = '#ff8fbf';
  ctx.beginPath();
  ctx.moveTo(230, y - 12);
  ctx.lineTo(730, y - 12);
  ctx.stroke();
  ctx.fillStyle = '#ffc93c';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`BONUS ${state.bonus.toLocaleString('en-US')}`, 480, y + 34);
  ctx.restore();
}

export function drawGameOver(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 4, 12, 0.88)';
  ctx.fillRect(180, 300, 600, 640);
  ctx.strokeStyle = '#ff5fa2';
  ctx.lineWidth = 4;
  ctx.strokeRect(180, 300, 600, 640);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6b0';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('GAME OVER', 480, 370);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`FINAL SCORE ${state.score.toLocaleString('en-US')}`, 480, 420);
  if (state.newHighRank > 0) {
    ctx.fillStyle = '#4fe3b0';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`NEW HIGH SCORE — RANK ${state.newHighRank}`, 480, 458);
  }
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#ffc93c';
  ctx.fillText('HIGH SCORES', 480, 510);
  let y = 550;
  ctx.font = '20px sans-serif';
  for (let i = 0; i < state.highScores.length; i++) {
    const h = state.highScores[i];
    ctx.fillStyle = h.name === 'YOU' ? '#4fe3b0' : '#fff3d6';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${h.name}`, 280, y);
    ctx.textAlign = 'right';
    ctx.fillText(h.score.toLocaleString('en-US'), 680, y);
    y += 34;
  }
  ctx.restore();
}
