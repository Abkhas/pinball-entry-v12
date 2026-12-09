// SUGARWORKS — flippers. A flipper is a rotating capsule with a real
// snap(): 55 ms up-stroke, slower return, tip speed that throws the ball.
// Collision is swept-capsule — the flipper pushes, never teleports.
import {
  FLIPPER_LENGTH, FLIPPER_RADIUS, FLIPPER_RETURN_MS, FLIPPER_REST_DEG,
  FLIPPER_SNAP_MS, FLIPPER_TIP_SPEED, FLIPPER_UP_DEG,
  LEFT_FLIPPER_PIVOT, RIGHT_FLIPPER_PIVOT,
} from './constants.js';
import { collideSegment } from './physics.js';

const DEG = Math.PI / 180;

export class Flipper {
  constructor(pivot, side) {
    this.pivot = pivot;
    this.side = side; // -1 left, +1 right
    this.angle = FLIPPER_REST_DEG * DEG;
    this.target = FLIPPER_REST_DEG * DEG;
    this.angularVel = 0;
    this.pressed = false;
  }

  // The snap: pressed flips the target angle and the tip accelerates.
  // Both flippers share one angle convention: +32 deg rest (down toward
  // the drain), -26 deg snapped (up). The side only mirrors the drawing.
  snap() {
    this.pressed = true;
    this.target = FLIPPER_UP_DEG * DEG;
  }

  release() {
    this.pressed = false;
    this.target = FLIPPER_REST_DEG * DEG;
  }

  update(dt) {
    const speed = this.pressed ? (Math.PI * 0.9) / (FLIPPER_SNAP_MS / 1000)
      : (Math.PI * 0.9) / (FLIPPER_RETURN_MS / 1000);
    const prev = this.angle;
    const diff = this.target - this.angle;
    const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
    this.angle += step;
    this.angularVel = dt > 0 ? (this.angle - prev) / dt : 0;
  }

  tip() {
    const dir = this.side < 0 ? 1 : -1;
    return {
      x: this.pivot.x + dir * Math.cos(this.angle) * FLIPPER_LENGTH,
      y: this.pivot.y + Math.sin(this.angle) * FLIPPER_LENGTH,
    };
  }

  // Swept-capsule collision: the rotating segment throws the ball.
  collide(b) {
    const t = this.tip();
    const hit = collideSegment(b, this.pivot.x, this.pivot.y, t.x, t.y, 0.25);
    if (hit > 0 && this.angularVel !== 0) {
      const dir = this.side < 0 ? 1 : -1;
      const tipV = this.angularVel * FLIPPER_LENGTH;
      b.vy -= Math.abs(tipV) * 0.55;
      b.vx += dir * tipV * 0.35;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > FLIPPER_TIP_SPEED) {
        b.vx = (b.vx / sp) * FLIPPER_TIP_SPEED;
        b.vy = (b.vy / sp) * FLIPPER_TIP_SPEED;
      }
    }
    return hit;
  }

  draw(ctx) {
    const t = this.tip();
    ctx.save();
    ctx.translate(this.pivot.x, this.pivot.y);
    ctx.rotate(this.side < 0 ? this.angle : Math.PI - this.angle);
    const grad = ctx.createLinearGradient(0, -FLIPPER_RADIUS, 0, FLIPPER_RADIUS);
    grad.addColorStop(0, '#fff3d6');
    grad.addColorStop(0.5, '#ff5fa2');
    grad.addColorStop(1, '#d6336c');
    ctx.beginPath();
    ctx.moveTo(0, -FLIPPER_RADIUS);
    ctx.lineTo(FLIPPER_LENGTH - 14, -FLIPPER_RADIUS);
    ctx.arc(FLIPPER_LENGTH - 14, 0, FLIPPER_RADIUS, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(0, FLIPPER_RADIUS);
    ctx.arc(0, 0, FLIPPER_RADIUS, Math.PI / 2, -Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff6b0';
    ctx.stroke();
    // Motion arc while snapping — the snap frozen mid-swing.
    if (this.pressed) {
      ctx.beginPath();
      ctx.arc(0, 0, FLIPPER_LENGTH + 12, -0.5, 0.35);
      ctx.strokeStyle = 'rgba(255, 246, 176, 0.7)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(this.pivot.x, this.pivot.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc93c';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff3d6';
    ctx.stroke();
  }
}

export function createFlippers() {
  return [
    new Flipper(LEFT_FLIPPER_PIVOT, -1),
    new Flipper(RIGHT_FLIPPER_PIVOT, 1),
  ];
}
