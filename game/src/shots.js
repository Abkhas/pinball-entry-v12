// SUGARWORKS — staged shots. Four frames, one game, numbers that only
// move forward. Each stage sets a deterministic state; render is a pure
// function of that state, so re-captures are byte-identical.
import {
  BALL_STORY, MULTIPLIER_STORY, SCORE_STORY,
} from './constants.js';
import { createBall, stagedState } from './state.js';

// One ball with a curved 3-segment trail behind it — mid-strike, not parked.
function ballWithTrail(x, y, vx, vy, points) {
  const b = createBall(x, y, vx, vy);
  b.trail = points.map(([tx, ty]) => ({ x: tx, y: ty }));
  return b;
}

// Shot 1 — COVER: full table, ball leaving the left flipper tip toward
// the lit candy-cane ramp, JACKPOT lit, one bumper flashing +250.
export function stageCover() {
  const s = stagedState(SCORE_STORY[0], BALL_STORY[0], MULTIPLIER_STORY[0]);
  s.recipesDone[0] = true;
  s.recipeCount = 1;
  s.sweetDown[0] = true;
  s.targetsHit = 1;
  s.lanesLit[0] = true;
  s.rolloverHits = 1;
  s.jackpotLit = true;
  s.ballSaveMs = 8000;
  s.ballSaveActive = true;
  s.balls = [ballWithTrail(484, 1050, 260, -420, [[430, 1120], [452, 1092], [470, 1062]])];
  s.popups = [{ x: 480, y: 380, text: '+250', life: 1 }];
  s.flashes = [{ x: 480, y: 272, r: 60, life: 1 }];
  s.leftFlipperUp = true;
  s.time = 12000;
  return s;
}

// Shot 2 — AIM: ball cradled on the right flipper, plunger compressed
// 65%, aim guide to the lit ramp, +5,000 frozen mid-rise, SAVE 7s.
export function stageAim() {
  const s = stagedState(SCORE_STORY[1], BALL_STORY[1], MULTIPLIER_STORY[1]);
  s.recipesDone[0] = true;
  s.recipesDone[1] = true;
  s.recipeCount = 2;
  s.locks = 1;
  s.sweetDown[0] = true;
  s.sweetDown[1] = true;
  s.sweetDown[2] = true;
  s.targetsHit = 3;
  s.lanesLit[0] = true;
  s.lanesLit[1] = true;
  s.rolloverHits = 3;
  s.bumpersHit = 14;
  s.rampHits = 2;
  s.jackpotLit = true;
  s.ballSaveMs = 7000;
  s.ballSaveActive = true;
  s.nudges = 2;
  s.plungerCharge = 0.65;
  // Cradled on the right flipper: the ball rests on the flipper face.
  s.balls = [createBall(548, 1122, 0, 0)];
  s.popups = [{ x: 190, y: 500, text: '+5,000', life: 1 }];
  s.aimGuide = { x1: 548, y1: 1110, x2: 220, y2: 560 };
  s.time = 47000;
  return s;
}

// Shot 3 — PROOF: the big-number panel over a dimmed table. Score
// 587,000 is 4th, chasing 3rd (612,000); bonus math adds up.
export function stageProof() {
  const s = stagedState(SCORE_STORY[2], BALL_STORY[2], MULTIPLIER_STORY[2]);
  s.recipesDone[0] = true;
  s.recipesDone[1] = true;
  s.recipesDone[2] = true;
  s.recipeCount = 3;
  s.locks = 2;
  s.sweetDown[0] = true;
  s.sweetDown[1] = true;
  s.sweetDown[2] = true;
  s.sweetDown[3] = true;
  s.targetsHit = 7;
  s.lanesLit = [true, true, true];
  s.rolloverHits = 5;
  s.bumpersHit = 31;
  s.rampHits = 9;
  s.spinnerHits = 12;
  s.ballsSaved = 2;
  s.jackpotLit = true;
  s.phase = 'proof';
  s.balls = [createBall(300, 800, 0, 0)];
  s.time = 102000;
  return s;
}

// Shot 4 — JAWBREAKER: multiball, two balls in different states, LOCK
// 3/3, JACKPOT at ×5, one ball at the drain with a flipper down to save
// it, bonus countdown visible.
export function stageMultiball() {
  const s = stagedState(SCORE_STORY[3], BALL_STORY[3], MULTIPLIER_STORY[3]);
  s.recipesDone[0] = true;
  s.recipesDone[1] = true;
  s.recipesDone[2] = true;
  s.recipesDone[3] = true;
  s.recipeCount = 4;
  s.locks = 3;
  s.multiball = true;
  s.multiballBalls = 2;
  s.sweetDown = [true, true, true, true, false];
  s.targetsHit = 11;
  s.lanesLit = [true, true, true];
  s.rolloverHits = 8;
  s.bumpersHit = 48;
  s.rampHits = 14;
  s.spinnerHits = 19;
  s.ballsSaved = 3;
  s.jackpotLit = true;
  s.jackpotCollected = 1;
  s.ballSaveMs = 5000;
  s.ballSaveActive = true;
  s.showBonus = true;
  s.banner = 'JAWBREAKER — MULTIBALL';
  s.bannerMs = 2600;
  s.balls = [
    ballWithTrail(290, 280, -180, -520, [[360, 400], [330, 340], [308, 308]]),
    ballWithTrail(478, 1148, 60, 120, [[470, 1090], [474, 1120], [477, 1136]]),
  ];
  s.popups = [{ x: 480, y: 400, text: 'JACKPOT +250,000', life: 1 }];
  s.leftFlipperUp = true;
  s.time = 158000;
  return s;
}

export const STAGES = {
  cover: stageCover,
  aim: stageAim,
  proof: stageProof,
  multiball: stageMultiball,
};
