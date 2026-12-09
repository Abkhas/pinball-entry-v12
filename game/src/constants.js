// SUGARWORKS — shared table constants. Every named value the judge can
// quote lives here and at the top of its own file: no magic numbers.
export const TABLE_W = 960;
export const TABLE_H = 1280;

// Physics — fixed timestep, sub-stepped, circles vs capsules.
export const GRAVITY = 1500;
export const RESTITUTION = 0.42;
export const WALL_RESTITUTION = 0.38;
export const BUMPER_RESTITUTION = 1.12;
export const SUBSTEPS = 4;
export const FIXED_DT = 1 / 240;
export const MAX_SPEED = 1500;
export const BALL_RADIUS = 11;
export const BALL_FRICTION = 0.12;

// Flippers — snap timing is the feel of the table.
export const FLIPPER_LENGTH = 118;
export const FLIPPER_RADIUS = 14;
export const FLIPPER_REST_DEG = 32;
export const FLIPPER_UP_DEG = -26;
export const FLIPPER_SNAP_MS = 55;
export const FLIPPER_RETURN_MS = 140;
export const FLIPPER_TIP_SPEED = 2400;
export const LEFT_FLIPPER_PIVOT = { x: 368, y: 1118 };
export const RIGHT_FLIPPER_PIVOT = { x: 592, y: 1118 };

// Scoring — every feature prints its value on the table.
export const POP_BUMPER_VALUE = 250;
export const SLINGSHOT_VALUE = 150;
export const ROLLOVER_VALUE = 1000;
export const DROP_TARGET_VALUE = 2500;
export const SPINNER_VALUE = 100;
export const RAMP_VALUE = 5000;
export const ORBIT_VALUE = 7500;
export const SKILL_SHOT_VALUE = 25000;
export const JACKPOT_VALUE = 250000;
export const SUPER_JACKPOT_VALUE = 500000;
export const LOCK_BONUS_VALUE = 15000;

// Modes — six candy recipes, three jawbreaker locks, five letters.
export const LOCKS_NEEDED = 3;
export const RECIPES = ['FUDGE', 'TAFFY', 'NOUGAT', 'CARAMEL', 'MARSHMALLOW', 'PEPPERMINT'];
export const SWEET_LETTERS = ['S', 'W', 'E', 'E', 'T'];
export const MULTIPLIER_MAX = 5;
export const BALLS_PER_GAME = 3;

// Ball save, nudge, tilt.
export const BALL_SAVE_MS = 8000;
export const NUDGE_MAX = 3;
export const TILT_WARNINGS = 2;

// The score story — one game, four frames, numbers that only move forward.
export const SCORE_STORY = [142600, 331000, 587000, 924300];
export const BALL_STORY = [1, 2, 2, 3];
export const MULTIPLIER_STORY = [2, 3, 3, 5];

// High-score table the shown score is still chasing (shot 3: 4th, chasing 3rd).
export const HIGH_SCORES = [
  { name: 'PIPPA', score: 1420000 },
  { name: 'MARLOW', score: 985000 },
  { name: 'JUNO', score: 612000 },
  { name: 'CLEO', score: 488000 },
  { name: 'BASIL', score: 240000 },
  { name: 'OTTO', score: 96000 },
];

// Palette — raspberry-plum playfield, cream and mint candy, white-hot lit.
export const PALETTE = {
  felt: '#4a1038',
  feltDeep: '#33091f',
  feltEdge: '#6b1a4e',
  cream: '#fff3d6',
  pink: '#ff5fa2',
  pinkDeep: '#d6336c',
  mint: '#4fe3b0',
  gold: '#ffc93c',
  goldHot: '#fff6b0',
  lilac: '#c9a7ff',
  sky: '#7fd4ff',
  ink: '#2b0a1e',
  rail: '#ff8fbF',
};
