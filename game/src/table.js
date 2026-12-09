// SUGARWORKS — the table itself. Walls, lanes and the drain are geometry
// the ball obeys; the candy art is the place. No empty quadrants: gumdrops,
// candy canes, lollipops and peppermints fill every corner to the frame.
import { PALETTE, TABLE_H, TABLE_W } from './constants.js';

// Outer walls as segments (x1,y1,x2,y2). The ball collides with these.
export const WALLS = [
  // Left outer wall, top to slingshot.
  { x1: 40, y1: 100, x2: 40, y2: 980 },
  // Left inlane guide into the flipper.
  { x1: 40, y1: 980, x2: 250, y2: 1090 },
  // Left outlane divider.
  { x1: 150, y1: 900, x2: 150, y2: 1060 },
  // Right playfield wall (plunger lane divider).
  { x1: 872, y1: 100, x2: 872, y2: 1180 },
  // Right inlane guide into the flipper.
  { x1: 872, y1: 980, x2: 710, y2: 1090 },
  // Right outlane divider.
  { x1: 810, y1: 900, x2: 810, y2: 1060 },
  // Top arc, left and right shoulders.
  { x1: 40, y1: 100, x2: 300, y2: 62 },
  { x1: 660, y1: 62, x2: 872, y2: 100 },
  // Plunger lane right wall and floor — the served ball rests on it.
  { x1: 928, y1: 100, x2: 928, y2: 1162 },
  { x1: 872, y1: 1162, x2: 936, y2: 1162 },
  // Apron floor under the flippers — the drain gap stays open.
  { x1: 40, y1: 1240, x2: 420, y2: 1240 },
  { x1: 540, y1: 1240, x2: 872, y2: 1240 },
  // Drain side walls funnel the ball out.
  { x1: 420, y1: 1180, x2: 420, y2: 1240 },
  { x1: 540, y1: 1180, x2: 540, y2: 1240 },
];

// Gumball bumper positions — a triangle that owns the upper middle.
export const BUMPER_SPOTS = [
  { x: 330, y: 330, r: 46, color: '#ff5fa2', label: 'GUM' },
  { x: 480, y: 272, r: 46, color: '#4fe3b0', label: 'GUM' },
  { x: 630, y: 330, r: 46, color: '#ffc93c', label: 'GUM' },
];

// The drain: the open gap between the flippers, never cropped.
export const DRAIN = { x1: 420, x2: 540, y: 1240 };

export function ballInDrain(b) {
  return b.y > DRAIN.y - 6 && b.x > DRAIN.x1 && b.x < DRAIN.x2;
}

function candyCane(ctx, x, y, h, flip) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#fff3d6';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 18);
  ctx.arc(12, 18, 12, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#ff5fa2';
  ctx.lineWidth = 5;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, 18);
  ctx.arc(12, 18, 12, Math.PI, 0);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function gumdrop(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fill();
}

function lollipop(ctx, x, y, r, color) {
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.lineTo(x, y + r + 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0.6, Math.PI * 1.4);
  ctx.stroke();
}

// The playfield background: raspberry-plum felt, cream rails, candy in
// every quadrant — the art reaches all four edges of the frame.
export function drawTable(ctx, state) {
  ctx.fillStyle = PALETTE.felt;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);
  const g = ctx.createRadialGradient(480, 480, 80, 480, 640, 900);
  g.addColorStop(0, '#6b1a4e');
  g.addColorStop(0.6, '#4a1038');
  g.addColorStop(1, '#33091f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);

  // Corner candy — the frame is filled before any feature is drawn.
  candyCane(ctx, 62, 120, 90, false);
  candyCane(ctx, 846, 120, 90, true);
  gumdrop(ctx, 90, 700, 22, '#4fe3b0');
  gumdrop(ctx, 120, 820, 16, '#ffc93c');
  gumdrop(ctx, 870, 700, 20, '#ff5fa2');
  gumdrop(ctx, 846, 830, 15, '#7fd4ff');
  lollipop(ctx, 92, 420, 24, '#ff5fa2');
  lollipop(ctx, 868, 430, 24, '#c9a7ff');

  // Peppermint dots along the rails.
  for (let y = 200; y < 900; y += 90) {
    gumdrop(ctx, 58, y, 9, '#fff3d6');
    gumdrop(ctx, 858, y, 9, '#fff3d6');
  }

  // Mid-lower candy guides — the lower middle never reads empty.
  lollipop(ctx, 200, 740, 20, '#4fe3b0');
  lollipop(ctx, 760, 740, 20, '#ff5fa2');
  gumdrop(ctx, 200, 880, 18, '#ffc93c');
  gumdrop(ctx, 760, 880, 18, '#7fd4ff');
  gumdrop(ctx, 180, 800, 12, '#c9a7ff');
  gumdrop(ctx, 780, 800, 12, '#4fe3b0');
  // A row of small sweets fills the lower middle, between gumdrop and slingshots.
  gumdrop(ctx, 360, 880, 14, '#ff5fa2');
  gumdrop(ctx, 480, 895, 14, '#4fe3b0');
  gumdrop(ctx, 600, 880, 14, '#ffc93c');
  ctx.save();
  ctx.setLineDash([4, 10]);
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(210, 700);
  ctx.lineTo(210, 940);
  ctx.moveTo(750, 700);
  ctx.lineTo(750, 940);
  ctx.stroke();
  ctx.restore();

  // Outer rail.
  ctx.strokeStyle = PALETTE.rail;
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 58, 836, 1186);
  ctx.strokeStyle = 'rgba(255, 246, 176, 0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 68, 816, 1166);

  // Apron — table name and controls printed on the frame.
  ctx.fillStyle = '#2b0a1e';
  ctx.fillRect(40, 1244, 832, 32);
  ctx.fillStyle = '#ffc93c';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('S U G A R W O R K S', 480, 1268);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Z / ← LEFT FLIPPER', 52, 1268);
  ctx.textAlign = 'right';
  ctx.fillText('RIGHT FLIPPER / →', 860, 1268);

  // Drain mouth — dark, open, unmistakable.
  ctx.fillStyle = '#12040c';
  ctx.fillRect(DRAIN.x1, 1180, DRAIN.x2 - DRAIN.x1, 64);
  ctx.fillStyle = '#ff5fa2';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAIN', 480, 1232);
}
