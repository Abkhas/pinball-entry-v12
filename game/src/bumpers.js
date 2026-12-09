// SUGARWORKS — gumball pop bumpers. Three fat candy circles with lit
// rims; a hit flashes white-hot, kicks the ball, and pops "+250".
import { BUMPER_RESTITUTION, POP_BUMPER_VALUE } from './constants.js';
import { BUMPER_SPOTS } from './table.js';

export function createBumpers() {
  return BUMPER_SPOTS.map((s) => ({
    ...s, rest: BUMPER_RESTITUTION, flash: 0, hits: 0,
  }));
}

// A bumper hit: flash, count, score through the scoring module.
export function onBumperHit(state, bumper, speed, addScore) {
  bumper.flash = 1;
  bumper.hits += 1;
  state.bumpersHit += 1;
  addScore(state, POP_BUMPER_VALUE, bumper.x, bumper.y - bumper.r - 8, `+${POP_BUMPER_VALUE}`);
  state.flashes.push({ x: bumper.x, y: bumper.y, r: bumper.r + 14, life: 1 });
}

export function drawBumpers(ctx, bumpers, state) {
  for (const b of bumpers) {
    b.flash = Math.max(0, b.flash - 0.03);
    // Lit rim: bright when flashing, dim candy ring when idle.
    const glow = b.flash > 0;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r + 8, 0, Math.PI * 2);
    ctx.fillStyle = glow ? 'rgba(255, 246, 176, 0.55)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    const g = ctx.createRadialGradient(b.x - 10, b.y - 12, 4, b.x, b.y, b.r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, b.color);
    g.addColorStop(1, '#2b0a1e');
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = glow ? '#fff6b0' : '#fff3d6';
    ctx.stroke();
    ctx.fillStyle = '#2b0a1e';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x, b.y - 2);
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(String(POP_BUMPER_VALUE), b.x, b.y + 16);
  }
}
