// SUGARWORKS — drop targets and rollover lanes. The S-W-E-E-T bank
// spells the table's name; a half-down bank is progress you can see.
// Top rollovers SUGAR / SPICE / SWEET light one lane at a time.
import { DROP_TARGET_VALUE, ROLLOVER_VALUE, SWEET_LETTERS } from './constants.js';

export const TARGET_BANK = SWEET_LETTERS.map((letter, i) => ({
  letter,
  x: 250 + i * 96,
  y: 470,
  w: 72,
  h: 54,
}));

export const ROLLOVER_LANES = [
  { name: 'SUGAR', x: 330, y: 200 },
  { name: 'SPICE', x: 480, y: 192 },
  { name: 'SWEET', x: 630, y: 200 },
];

// The gumdrop bonus target fills the mid-table: one big sweet worth
// 10,000, lit gold when armed. It keeps the lower middle from reading empty.
export const GUMDROP_TARGET = { x: 480, y: 800, r: 44, value: 10000 };

export function hitGumdrop(state, addScore) {
  if (state.gumdropLit === false) return false;
  addScore(state, GUMDROP_TARGET.value, GUMDROP_TARGET.x, GUMDROP_TARGET.y - 60, `+${GUMDROP_TARGET.value.toLocaleString('en-US')}`);
  state.gumdropLit = false;
  state.banner = 'GUMDROP BONUS +10,000';
  state.bannerMs = 1600;
  return true;
}

export function drawGumdrop(ctx, state) {
  const lit = state.gumdropLit !== false;
  ctx.beginPath();
  ctx.arc(GUMDROP_TARGET.x, GUMDROP_TARGET.y, GUMDROP_TARGET.r + 8, 0, Math.PI * 2);
  ctx.fillStyle = lit ? 'rgba(255, 246, 176, 0.4)' : 'rgba(255, 255, 255, 0.06)';
  ctx.fill();
  const g = ctx.createRadialGradient(
    GUMDROP_TARGET.x - 10, GUMDROP_TARGET.y - 12, 4,
    GUMDROP_TARGET.x, GUMDROP_TARGET.y, GUMDROP_TARGET.r,
  );
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, lit ? '#ffc93c' : '#8a6d8a');
  g.addColorStop(1, '#2b0a1e');
  ctx.beginPath();
  ctx.arc(GUMDROP_TARGET.x, GUMDROP_TARGET.y, GUMDROP_TARGET.r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = lit ? '#fff6b0' : '#ff8fbf';
  ctx.stroke();
  ctx.fillStyle = '#2b0a1e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GUMDROP', GUMDROP_TARGET.x, GUMDROP_TARGET.y - 2);
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('10,000', GUMDROP_TARGET.x, GUMDROP_TARGET.y + 17);
}

export function hitTarget(state, i, addScore) {
  if (state.sweetDown[i]) return false;
  state.sweetDown[i] = true;
  state.targetsHit += 1;
  const t = TARGET_BANK[i];
  addScore(state, DROP_TARGET_VALUE, t.x + t.w / 2, t.y - 10, `+${DROP_TARGET_VALUE}`);
  if (state.sweetDown.every(Boolean)) {
    state.sweetDown = state.sweetDown.map(() => false);
    state.banner = 'S-W-E-E-T COMPLETE — BONUS ×2';
    state.bannerMs = 2400;
  }
  return true;
}

export function hitRollover(state, i, addScore) {
  if (state.lanesLit[i]) return false;
  state.lanesLit[i] = true;
  state.rolloverHits += 1;
  const lane = ROLLOVER_LANES[i];
  addScore(state, ROLLOVER_VALUE, lane.x, lane.y + 30, `+${ROLLOVER_VALUE}`);
  return true;
}

export function drawTargets(ctx, state) {
  for (let i = 0; i < TARGET_BANK.length; i++) {
    const t = TARGET_BANK[i];
    const down = state.sweetDown[i];
    ctx.save();
    ctx.translate(t.x + t.w / 2, t.y + (down ? 14 : 0));
    // A down target sits low and dark; a standing one glows cream.
    ctx.fillStyle = down ? '#3a0d2e' : '#fff3d6';
    ctx.strokeStyle = down ? '#6b1a4e' : '#ff5fa2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-t.w / 2, -t.h / 2, t.w, t.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = down ? '#6b1a4e' : '#d6336c';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.letter, 0, 10);
    ctx.restore();
  }
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DROP THE WORD — S-W-E-E-T', 480, 432);
}

export function drawRollovers(ctx, state) {
  for (let i = 0; i < ROLLOVER_LANES.length; i++) {
    const lane = ROLLOVER_LANES[i];
    const lit = state.lanesLit[i];
    ctx.beginPath();
    ctx.ellipse(lane.x, lane.y, 52, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = lit ? '#fff6b0' : 'rgba(255, 243, 214, 0.15)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = lit ? '#ffc93c' : '#ff8fbf';
    ctx.stroke();
    ctx.fillStyle = lit ? '#2b0a1e' : '#fff3d6';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lane.name, lane.x, lane.y + 5);
  }
}
