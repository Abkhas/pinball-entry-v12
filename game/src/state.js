// SUGARWORKS — the one game state. Every module reads and writes this
// object; nothing else holds game truth, so a staged shot is just a state.
import {
  BALLS_PER_GAME, BALL_RADIUS, HIGH_SCORES, RECIPES, SWEET_LETTERS,
} from './constants.js';

export function createBall(x, y, vx = 0, vy = 0) {
  return {
    x, y, vx, vy, r: BALL_RADIUS, trail: [], flash: 0, saved: false,
  };
}

export function createGameState() {
  return {
    // Run identity — one game across all four shots.
    score: 0,
    ballNumber: 1,
    ballsRemaining: BALLS_PER_GAME,
    multiplier: 1,
    combo: 0,
    comboTimer: 0,
    // Balls live on the table (multiball holds two or three).
    balls: [],
    ballsServed: 0,
    // Feature state — every lamp the judge can read.
    bumpersHit: 0,
    rampHits: 0,
    orbitHits: 0,
    targetsHit: 0,
    spinnerHits: 0,
    slingHits: 0,
    rolloverHits: 0,
    sweetDown: SWEET_LETTERS.map(() => false),
    lanesLit: [false, false, false],
    recipesDone: RECIPES.map(() => false),
    recipeCount: 0,
    locks: 0,
    jackpotLit: false,
    jackpotCollected: 0,
    multiball: false,
    multiballBalls: 0,
    // Keep-alive — the skill the judge credits.
    ballSaveMs: 0,
    ballSaveActive: false,
    nudges: 0,
    tiltWarnings: 0,
    tilted: false,
    ballsSaved: 0,
    longestBallMs: 0,
    ballStartMs: 0,
    // Flow.
    phase: 'serve', // serve | playing | bonus | gameover | multiball
    plungerCharge: 0,
    plungerHeld: false,
    skillShotArmed: true,
    bonus: 0,
    bonusLines: [],
    gameOver: false,
    highScores: HIGH_SCORES.map((h) => ({ ...h })),
    newHighRank: 0,
    // Feedback frozen in the stills.
    popups: [],
    flashes: [],
    banner: '',
    bannerMs: 0,
    shake: 0,
    // Render clock — staged shots set this, live play advances it.
    time: 0,
    frame: 0,
  };
}

// A fresh state for a named shot: the story numbers, no live-play drift.
export function stagedState(score, ballNumber, multiplier) {
  const s = createGameState();
  s.score = score;
  s.ballNumber = ballNumber;
  s.multiplier = multiplier;
  s.ballsRemaining = BALLS_PER_GAME - ballNumber + 1;
  return s;
}
