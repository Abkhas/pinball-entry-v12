// SUGARWORKS — ramps and orbits. Two DRAWN paths with names and values
// printed on the art: the CANDY CANE ramp feeds the JACKPOT, the
// LICORICE LOOP builds the multiplier. A label with no drawn path
// scores nothing, so both paths are drawn as real lanes.
import { ORBIT_VALUE, RAMP_VALUE } from './constants.js';

// Candy-cane ramp: a striped loop sweeping the upper-left playfield.
export const CANE_RAMP = {
  name: 'CANDY CANE',
  value: RAMP_VALUE,
  path: [
    { x: 150, y: 560 }, { x: 120, y: 420 }, { x: 140, y: 280 },
    { x: 240, y: 190 }, { x: 380, y: 160 }, { x: 470, y: 200 },
  ],
  entry: { x: 150, y: 560, r: 46 },
};

// Licorice loop: a dark orbit ring around the upper-right playfield.
export const LICORICE_LOOP = {
  name: 'LICORICE LOOP',
  value: ORBIT_VALUE,
  path: [
    { x: 820, y: 560 }, { x: 850, y: 420 }, { x: 830, y: 280 },
    { x: 740, y: 180 }, { x: 620, y: 150 }, { x: 540, y: 190 },
  ],
  entry: { x: 820, y: 560, r: 46 },
};

function drawPath(ctx, ramp, lit) {
  ctx.save();
  ctx.lineWidth = lit ? 16 : 12;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = lit ? '#fff6b0' : 'rgba(255, 243, 214, 0.35)';
  ctx.beginPath();
  ctx.moveTo(ramp.path[0].x, ramp.path[0].y);
  for (let i = 1; i < ramp.path.length; i++) ctx.lineTo(ramp.path[i].x, ramp.path[i].y);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = lit ? '#ffc93c' : '#d6336c';
  ctx.setLineDash([10, 8]);
  ctx.stroke();
  ctx.setLineDash([]);
  // Entry chevrons show the shot direction.
  for (let i = 0; i < 3; i++) {
    const p = ramp.path[i];
    const q = ramp.path[i + 1];
    const mx = (p.x + q.x) / 2;
    const my = (p.y + q.y) / 2;
    ctx.beginPath();
    ctx.moveTo(mx - 8, my + 8);
    ctx.lineTo(mx + 6, my);
    ctx.lineTo(mx - 8, my - 8);
    ctx.strokeStyle = lit ? '#fff6b0' : '#fff3d6';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
}

// Sensor: a ball crossing the ramp mouth with upward speed rides the ramp.
export function checkRamp(state, b, ramp, onRide) {
  const e = ramp.entry;
  const d = Math.hypot(b.x - e.x, b.y - e.y);
  if (d < e.r && b.vy < -60 && !b._rampCooldown) {
    b._rampCooldown = 40;
    onRide(ramp);
    return true;
  }
  if (b._rampCooldown) b._rampCooldown -= 1;
  return false;
}

export function drawRamps(ctx, state) {
  const caneLit = state.jackpotLit || state.rampHits > 0;
  const loopLit = state.multiplier >= 3;
  drawPath(ctx, CANE_RAMP, caneLit);
  drawPath(ctx, LICORICE_LOOP, loopLit);
  // Printed names + values on the art — the shot is worth aiming for.
  // They sit below the ramp crowns, clear of the HUD and the lanes.
  ctx.textAlign = 'center';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = caneLit ? '#fff6b0' : '#ff8fbf';
  ctx.fillText('CANE ×2 — 25,000', 310, 252);
  ctx.fillStyle = loopLit ? '#fff6b0' : '#7fd4ff';
  ctx.fillText('LICORICE ×3 — 7,500', 680, 252);
  if (state.jackpotLit) {
    ctx.font = 'bold 21px sans-serif';
    ctx.fillStyle = '#fff6b0';
    ctx.fillText('★ JACKPOT 250,000 ★', 370, 224);
  }
}
