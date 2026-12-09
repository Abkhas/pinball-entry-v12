// SUGARWORKS — boot, game loop and wiring only. The conductor: it owns
// no feature logic. Collisions live in collisions.js, drain flow in
// flow.js, every feature in its own file; this file only calls them.
import { sfx } from './audio.js';
import { createBall, createGameState } from './state.js';
import { armBallSave, nudge as doNudge, updateBallSave } from './ballsave.js';
import { countBonus, endGame, nextBall } from './bonus.js';
import { createBumpers, onBumperHit } from './bumpers.js';
import { collideFeatures } from './collisions.js';
import { TABLE_H, TABLE_W } from './constants.js';
import { drainBall } from './flow.js';
import { createFlippers } from './flippers.js';
import { bindInput } from './input.js';
import { stepPhysics } from './physics.js';
import { chargePlunger, launchBall, PLUNGER_LANE_X } from './plunger.js';
import { render } from './render.js';
import { addScore, updatePopups } from './scoring.js';
import { STAGES } from './shots.js';
import { createSlingshots } from './slingshots.js';
import { createSpinner, updateSpinner } from './spinner.js';
import { ballInDrain, WALLS } from './table.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = createGameState();
    this.flippers = createFlippers();
    this.bumpers = createBumpers();
    this.spinner = createSpinner();
    this.slingshots = createSlingshots();
    this.bonusTimer = 0;
    this.world = {
      walls: WALLS,
      bumpers: this.bumpers.map((b) => ({ x: b.x, y: b.y, r: b.r, rest: b.rest })),
      onBumper: (bp, speed) => {
        const full = this.bumpers.find((x) => x.x === bp.x && x.y === bp.y);
        if (full) {
          onBumperHit(this.state, full, speed, (s, v, x, y, l) => addScore(s, v, x, y, l));
          sfx.bumper();
        }
      },
      collideFeatures: (state, b, dt) => collideFeatures(this, state, b),
    };
    this.serveBall();
  }

  serveBall() {
    const s = this.state;
    s.balls = [createBall(PLUNGER_LANE_X, 1151, 0, 0)];
    s.phase = 'serve';
    s.skillShotArmed = true;
  }

  flipLeft(down) {
    if (down) { this.flippers[0].snap(); sfx.flipper(); }
    else this.flippers[0].release();
  }

  flipRight(down) {
    if (down) { this.flippers[1].snap(); sfx.flipper(); }
    else this.flippers[1].release();
  }

  holdPlunger(held) {
    const s = this.state;
    if (s.phase !== 'serve') return;
    if (held) { s.plungerHeld = true; return; }
    const res = launchBall(s, (v, x, y, l) => addScore(s, v, x, y, l));
    if (res) {
      armBallSave(s);
      if (res === 'skill') sfx.lock();
    }
  }

  nudge(dx, dy) {
    doNudge(this.state, dx, dy);
  }

  restart() {
    this.state = createGameState();
    this.bumpers = createBumpers();
    this.spinner = createSpinner();
    this.serveBall();
  }

  update(dt) {
    const s = this.state;
    s.time += dt;
    if (s.bannerMs > 0) s.bannerMs -= dt;
    chargePlunger(s, dt / 1000);
    for (const f of this.flippers) f.update(dt / 1000);
    updateSpinner(this.spinner, dt / 1000);
    updateBallSave(s, dt);
    updatePopups(s, dt);
    if (s.phase === 'bonus') {
      this.bonusTimer -= dt;
      if (this.bonusTimer <= 0) {
        if (nextBall(s)) this.serveBall();
        else endGame(s);
      }
      return;
    }
    if (s.phase === 'gameover' || s.phase === 'proof') return;
    stepPhysics(s, dt / 1000, this.world);
    for (const f of this.flippers) {
      for (const b of s.balls) f.collide(b);
    }
    for (const b of [...s.balls]) {
      // Trail memory — the ball's velocity history.
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 7) b.trail.shift();
      if (ballInDrain(b) || b.y > TABLE_H + 40) drainBall(this, s, b);
    }
    if (s.tilted && s.balls.length > 0) {
      // A tilt ends the ball immediately.
      s.balls = [];
      countBonus(s);
      this.bonusTimer = 2600;
    }
  }

  draw() {
    render(this.ctx, this);
  }

  loop(last) {
    const now = performance.now();
    const dt = Math.min(50, now - last);
    this.update(dt);
    this.draw();
    requestAnimationFrame((t) => this.loop(t));
  }
}

// Boot: live game, or one deterministic staged shot (?shot=cover|aim|
// proof|multiball) for the screenshots.
export function boot() {
  window.__errors = [];
  window.addEventListener('error', (e) => window.__errors.push(String(e.message)));
  const canvas = document.getElementById('game');
  canvas.width = TABLE_W;
  canvas.height = TABLE_H;
  const game = new Game(canvas);
  window.__game = game; // exposed for headless playtesting
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot && STAGES[shot]) {
    const staged = STAGES[shot]();
    game.state = staged;
    // Staged flipper poses: cover + multiball snap the left flipper up.
    if (staged.leftFlipperUp) {
      game.flippers[0].angle = (-26 * Math.PI) / 180;
      game.flippers[0].pressed = true;
    }
    game.draw();
    window.__shotReady = true;
    document.title = `SUGARWORKS shot=${shot}`;
    return game;
  }
  bindInput(game);
  requestAnimationFrame((t) => game.loop(t));
  return game;
}

window.addEventListener('DOMContentLoaded', boot);
