// SUGARWORKS — JAWBREAKER multiball. Three locks, then the table
// serves two more balls: the JACKPOT goes live at ×5 on the candy
// cane ramp and every jawbreaker hit pays double.
import { JACKPOT_VALUE, LOCKS_NEEDED } from './constants.js';
import { createBall } from './state.js';

export function startMultiball(state) {
  if (state.locks < LOCKS_NEEDED || state.multiball) return false;
  state.multiball = true;
  state.multiballBalls = 2;
  state.jackpotLit = true;
  state.banner = 'JAWBREAKER — MULTIBALL';
  state.bannerMs = 2600;
  const extra = createBall(430, 900, -140, -700);
  const extra2 = createBall(530, 900, 140, -700);
  state.balls.push(extra, extra2);
  return true;
}

export function collectJackpot(state, x, y, addScore) {
  if (!state.jackpotLit) return 0;
  const value = addScore(state, JACKPOT_VALUE, x, y, `JACKPOT +${JACKPOT_VALUE.toLocaleString('en-US')}`);
  state.jackpotCollected += 1;
  state.jackpotLit = false;
  state.banner = 'JACKPOT COLLECTED';
  state.bannerMs = 2200;
  return value;
}

export function endMultiball(state) {
  state.multiball = false;
  state.multiballBalls = 0;
  state.locks = 0;
}
