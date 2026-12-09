// SUGARWORKS — drain and ball flow. A drain is never just a lost ball:
// the save window, the multiplier reset, the multiball end and the
// bonus countdown all live here, not in the conductor.
import { sfx } from './audio.js';
import { tryBallSave } from './ballsave.js';
import { countBonus } from './bonus.js';
import { endMultiball } from './multiball.js';
import { resetMultiplier } from './scoring.js';

export function drainBall(game, state, b) {
  if (tryBallSave(state)) {
    sfx.save();
    game.serveBall();
    return;
  }
  sfx.drain();
  state.balls = state.balls.filter((x) => x !== b);
  resetMultiplier(state);
  if (state.multiball && state.balls.length <= 1) endMultiball(state);
  if (state.balls.length === 0) {
    state.longestBallMs = Math.max(state.longestBallMs, state.time - state.ballStartMs);
    countBonus(state);
    game.bonusTimer = 2600;
  }
}
