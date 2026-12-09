// SUGARWORKS — physics. Fixed timestep, sub-stepped, circles against
// segments and circles. A ball never tunnels a flipper: every step is
// 1/240 s and the flipper is a swept capsule, not a boolean.
import {
  BALL_FRICTION, FIXED_DT, GRAVITY, MAX_SPEED, RESTITUTION, SUBSTEPS,
  WALL_RESTITUTION,
} from './constants.js';

export function clampSpeed(b) {
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > MAX_SPEED) {
    b.vx = (b.vx / sp) * MAX_SPEED;
    b.vy = (b.vy / sp) * MAX_SPEED;
  }
}

// Circle vs segment: push the ball out along the normal, reflect velocity.
export function collideSegment(b, x1, y1, x2, y2, rest = WALL_RESTITUTION) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((b.x - x1) * dx + (b.y - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + dx * t;
  const cy = y1 + dy * t;
  let nx = b.x - cx;
  let ny = b.y - cy;
  let d = Math.hypot(nx, ny);
  if (d === 0) { nx = 0; ny = -1; d = 1; }
  if (d < b.r) {
    nx /= d; ny /= d;
    b.x = cx + nx * b.r;
    b.y = cy + ny * b.r;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= (1 + rest) * vn * nx;
      b.vy -= (1 + rest) * vn * ny;
    }
    return Math.abs(vn);
  }
  return 0;
}

// Circle vs circle (pop bumpers): a bumper kicks, it never swallows.
export function collideCircle(b, cx, cy, cr, rest) {
  const dx = b.x - cx;
  const dy = b.y - cy;
  const d = Math.hypot(dx, dy);
  const min = b.r + cr;
  if (d === 0 || d >= min) return 0;
  const nx = d === 0 ? 0 : dx / d;
  const ny = d === 0 ? -1 : dy / d;
  b.x = cx + nx * min;
  b.y = cy + ny * min;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + rest) * vn * nx;
    b.vy -= (1 + rest) * vn * ny;
    return Math.abs(vn);
  }
  return 0;
}

// One fixed step of the world: gravity, friction, walls, bumpers.
export function stepBall(b, dt, walls, bumpers, onBumper) {
  b.vy += GRAVITY * dt;
  b.vx *= 1 - BALL_FRICTION * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  clampSpeed(b);
  for (const w of walls) collideSegment(b, w.x1, w.y1, w.x2, w.y2, w.rest ?? WALL_RESTITUTION);
  for (const bp of bumpers) {
    const hit = collideCircle(b, bp.x, bp.y, bp.r, bp.rest ?? RESTITUTION);
    if (hit > 40 && onBumper) onBumper(bp, hit);
  }
}

// The accumulator: live play feeds real dt, the world eats fixed slices.
export function stepPhysics(state, dt, world) {
  state._acc = (state._acc ?? 0) + Math.min(dt, 0.05);
  while (state._acc >= FIXED_DT) {
    state._acc -= FIXED_DT;
    for (const b of state.balls) {
      for (let i = 0; i < SUBSTEPS; i++) {
        stepBall(b, FIXED_DT / SUBSTEPS, world.walls, world.bumpers, world.onBumper);
      }
      world.collideFeatures(state, b, FIXED_DT);
    }
  }
}
