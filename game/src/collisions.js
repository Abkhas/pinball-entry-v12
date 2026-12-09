// SUGARWORKS — feature collisions. Sensors and zones, not walls: the
// ramps, targets, rollovers, spinner, gumdrop and slingshots each get
// one check here. The conductor (main.js) calls this; it owns no state.
import { sfx } from './audio.js';
import { BALL_RADIUS } from './constants.js';
import { addLock, completeRecipe } from './modes.js';
import { collectJackpot, startMultiball } from './multiball.js';
import { CANE_RAMP, checkRamp, LICORICE_LOOP } from './ramps.js';
import { addScore, raiseMultiplier } from './scoring.js';
import { checkSlingshot } from './slingshots.js';
import { hitSpinner } from './spinner.js';
import { hitGumdrop, hitRollover, hitTarget, GUMDROP_TARGET, ROLLOVER_LANES, TARGET_BANK } from './targets.js';

export function collideFeatures(game, state, b) {
  // Ramps: the candy cane pays the jackpot, the licorice loop pays ×.
  for (const ramp of [CANE_RAMP, LICORICE_LOOP]) {
    if (checkRamp(state, b, ramp, (r) => {
      state.rampHits += 1;
      if (r === CANE_RAMP) {
        if (state.jackpotLit) collectJackpot(state, r.entry.x, r.entry.y - 40, (s, v, x, y, l) => addScore(s, v, x, y, l));
        else addScore(state, r.value, r.entry.x, r.entry.y - 40, `+${r.value.toLocaleString('en-US')}`);
        b.vx = -320; b.vy = -640;
        if (state.rampHits % 3 === 0 && state.recipeCount < 6) completeRecipe(state, state.recipeCount);
        sfx.ramp();
      } else {
        addScore(state, r.value, r.entry.x, r.entry.y - 40, `+${r.value.toLocaleString('en-US')}`);
        b.vx = 320; b.vy = -640;
        raiseMultiplier(state);
        sfx.ramp();
      }
    })) break;
  }
  // Drop targets: circle vs plate, bounce off.
  for (let i = 0; i < TARGET_BANK.length; i++) {
    const t = TARGET_BANK[i];
    if (state.sweetDown[i]) continue;
    if (b.x > t.x - BALL_RADIUS && b.x < t.x + t.w + BALL_RADIUS
      && b.y > t.y - BALL_RADIUS && b.y < t.y + t.h + BALL_RADIUS) {
      if (hitTarget(state, i, (s, v, x, y, l) => addScore(s, v, x, y, l))) {
        b.vy = Math.abs(b.vy) + 120;
        sfx.target();
        if (state.sweetDown.every(Boolean)) { addLock(state); state.gumdropLit = true; }
      }
    }
  }
  // Rollover lanes.
  for (let i = 0; i < ROLLOVER_LANES.length; i++) {
    const lane = ROLLOVER_LANES[i];
    if (Math.hypot(b.x - lane.x, b.y - lane.y) < 52 && !state.lanesLit[i]) {
      if (hitRollover(state, i, (s, v, x, y, l) => addScore(s, v, x, y, l))) {
        if (state.lanesLit.every(Boolean) && state.recipeCount < 6) {
          completeRecipe(state, state.recipeCount);
          state.lanesLit = [false, false, false];
        }
      }
    }
  }
  // Lollipop spinner.
  if (Math.hypot(b.x - game.spinner.x, b.y - game.spinner.y) < game.spinner.r + BALL_RADIUS) {
    if (!b._spinCooldown) {
      b._spinCooldown = 18;
      hitSpinner(state, game.spinner, (s, v, x, y, l) => addScore(s, v, x, y, l));
      b.vx = -b.vx * 0.6;
    }
  }
  if (b._spinCooldown) b._spinCooldown -= 1;
  // Gumdrop bonus target — the mid-table sweet.
  if (Math.hypot(b.x - GUMDROP_TARGET.x, b.y - GUMDROP_TARGET.y) < GUMDROP_TARGET.r + BALL_RADIUS) {
    if (!b._gumCooldown) {
      b._gumCooldown = 30;
      if (hitGumdrop(state, (s, v, x, y, l) => addScore(s, v, x, y, l))) {
        b.vy = -Math.abs(b.vy) - 200;
        sfx.target();
      }
    }
  }
  if (b._gumCooldown) b._gumCooldown -= 1;
  // Slingshots.
  for (const sl of game.slingshots) checkSlingshot(state, b, sl, (s, v, x, y, l) => addScore(s, v, x, y, l));
  if (b._slingCooldown) b._slingCooldown -= 1;
  // Plunger lane top: the ball curls back onto the playfield.
  if (b.x > 872 && b.y < 170) {
    b.x = 850;
    b.vx = -320;
    b.vy = 140;
  }
  // Locks complete the multiball.
  if (state.locks >= 3 && !state.multiball) startMultiball(state);
}
