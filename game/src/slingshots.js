// SUGARWORKS — slingshots. Two candy triangles above the flippers:
// a ball that clips one is kicked back up with a flash and +150.
import { SLINGSHOT_VALUE } from './constants.js';

export const SLINGSHOTS = [
  { x1: 250, y1: 1010, x2: 340, y2: 960, x3: 340, y3: 1040, side: -1 },
  { x1: 710, y1: 1010, x2: 620, y2: 960, x3: 620, y3: 1040, side: 1 },
];

export function createSlingshots() {
  return SLINGSHOTS.map((s) => ({ ...s, flash: 0 }));
}

// A ball inside a sling triangle is kicked upward and outward.
export function checkSlingshot(state, b, sling, addScore) {
  const minX = Math.min(sling.x1, sling.x2, sling.x3);
  const maxX = Math.max(sling.x1, sling.x2, sling.x3);
  const minY = Math.min(sling.y1, sling.y2, sling.y3);
  const maxY = Math.max(sling.y1, sling.y2, sling.y3);
  if (b.x < minX || b.x > maxX || b.y < minY || b.y > maxY || b._slingCooldown) return false;
  b._slingCooldown = 24;
  b.vy = -Math.abs(b.vy) - 260;
  b.vx += sling.side * 220;
  sling.flash = 1;
  state.slingHits += 1;
  addScore(state, SLINGSHOT_VALUE, b.x, b.y - 20, `+${SLINGSHOT_VALUE}`);
  return true;
}

export function drawSlingshots(ctx, slings) {
  for (const s of slings) {
    s.flash = Math.max(0, s.flash - 0.04);
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.lineTo(s.x3, s.y3);
    ctx.closePath();
    ctx.fillStyle = s.flash > 0 ? '#fff6b0' : '#d6336c';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff3d6';
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    const cx = (s.x1 + s.x2 + s.x3) / 3;
    const cy = (s.y1 + s.y2 + s.y3) / 3;
    ctx.fillText('150', cx, cy + 5);
  }
}
