// SUGARWORKS — headless playtest driver. Drives the live game in Chrome
// over CDP and asserts the loop: serve, launch, flip, drain, ball save,
// bonus, next ball, multiball, game over. No game code is changed by it.
import { execSync, spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = 9223;

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox',
  `--remote-debugging-port=${PORT}`, '--window-size=960,1367',
  'http://localhost:8080/',
], { stdio: 'ignore' });

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

let ws;
async function connect() {
  for (let i = 0; i < 30; i++) {
    try {
      const list = await (await fetch(`http://localhost:${PORT}/json`)).json();
      const page = list.find((t) => t.type === 'page');
      ws = new WebSocket(page.webSocketDebuggerUrl);
      await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
      return;
    } catch { await sleep(300); }
  }
  throw new Error('no CDP target');
}

let id = 0;
const pending = new Map();
ws = null;
async function evalJs(expr) {
  const mid = ++id;
  const p = new Promise((res) => pending.set(mid, res));
  ws.send(JSON.stringify({ id: mid, method: 'Runtime.evaluate', params: { expression: expr, returnByValue: true, awaitPromise: true } }));
  const r = await p;
  if (r.error) throw new Error(JSON.stringify(r.error));
  return r.result?.result?.value;
}

async function main() {
  await connect();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
  };
  await sleep(1500);
  const errors = await evalJs(`window.__errors || []`);
  check('page loads without JS errors', Array.isArray(errors) && errors.length === 0, JSON.stringify(errors).slice(0, 200));

  const phase0 = await evalJs(`window.__game.state.phase`);
  check('serve phase at boot', phase0 === 'serve', `phase=${phase0}`);
  const ball0 = await evalJs(`JSON.stringify({x: Math.round(window.__game.state.balls[0].x), y: Math.round(window.__game.state.balls[0].y)})`);
  check('ball rests on the plunger', JSON.parse(ball0).x === 902, ball0);

  // Launch: hold Space ~600 ms, release.
  await evalJs(`window.dispatchEvent(new KeyboardEvent('keydown', {code: 'Space'}))`);
  await sleep(600);
  await evalJs(`window.dispatchEvent(new KeyboardEvent('keyup', {code: 'Space'}))`);
  await sleep(300);
  const phase1 = await evalJs(`window.__game.state.phase`);
  check('launch leaves serve phase', phase1 === 'playing', `phase=${phase1}`);
  const y1 = await evalJs(`window.__game.state.balls[0].y`);
  await sleep(1000);
  const y2 = await evalJs(`window.__game.state.balls[0].y`);
  check('ball moves after launch', Math.abs(y2 - y1) > 5, `y ${Math.round(y1)} -> ${Math.round(y2)}`);

  // Flipper snap.
  const a0 = await evalJs(`window.__game.flippers[0].angle`);
  await evalJs(`window.dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyZ'}))`);
  await sleep(120);
  const a1 = await evalJs(`window.__game.flippers[0].angle`);
  check('left flipper snaps up', a1 < a0, `angle ${a0.toFixed(2)} -> ${a1.toFixed(2)}`);
  await evalJs(`window.dispatchEvent(new KeyboardEvent('keyup', {code: 'KeyZ'}))`);

  // Bumper hit: drop the ball onto the middle bumper.
  await evalJs(`(() => { const b = window.__game.state.balls[0]; b.x = 480; b.y = 200; b.vx = 0; b.vy = 200; })()`);
  await sleep(800);
  const bumps = await evalJs(`window.__game.state.bumpersHit`);
  check('bumper registers a hit', bumps >= 1, `bumpersHit=${bumps}`);

  // Drain with ball save armed: teleport into the drain.
  await evalJs(`(() => { const b = window.__game.state.balls[0]; b.x = 480; b.y = 1235; b.vx = 0; b.vy = 50; })()`);
  await sleep(500);
  const saved = await evalJs(`window.__game.state.ballsSaved`);
  const phase2 = await evalJs(`window.__game.state.phase`);
  check('ball save returns the ball', saved >= 1 && phase2 === 'serve', `saved=${saved} phase=${phase2}`);

  // Drain again with the save expired: bonus, then next ball.
  // (Launch re-arms the save, so disarm it after launching.)
  await evalJs(`(() => { const g = window.__game; g.holdPlunger(true); })()`);
  await sleep(400);
  await evalJs(`(() => { const g = window.__game; g.holdPlunger(false); g.state.ballSaveActive = false; })()`);
  await sleep(300);
  await evalJs(`(() => { const b = window.__game.state.balls[0]; b.x = 480; b.y = 1235; b.vx = 0; b.vy = 50; })()`);
  await sleep(600);
  const phase3 = await evalJs(`window.__game.state.phase`);
  check('drain without save counts bonus', phase3 === 'bonus', `phase=${phase3}`);
  const bonus = await evalJs(`window.__game.state.bonus`);
  check('bonus total is positive', bonus > 0, `bonus=${bonus}`);
  await sleep(12000); // headless rAF runs ~1/4 speed; the 2.6 s timer needs ~11 s
  const ball2 = await evalJs(`window.__game.state.ballNumber`);
  const phase4 = await evalJs(`window.__game.state.phase`);
  check('next ball serves after bonus', ball2 === 2 && phase4 === 'serve', `ball=${ball2} phase=${phase4}`);

  // Multiball: force three locks, serve and launch, watch for 3 balls.
  await evalJs(`(() => { const g = window.__game; g.state.locks = 3; g.holdPlunger(true); })()`);
  await sleep(400);
  await evalJs(`(() => { const g = window.__game; g.holdPlunger(false); })()`);
  await sleep(1200);
  const multi = await evalJs(`window.__game.state.multiball`);
  const nBalls = await evalJs(`window.__game.state.balls.length`);
  check('three locks start JAWBREAKER multiball', multi === true && nBalls === 3, `multiball=${multi} balls=${nBalls}`);

  // Game over: last ball drains with no balls left.
  await evalJs(`(() => { const g = window.__game; g.state.ballNumber = 3; g.state.ballsRemaining = 1; g.state.multiball = false; for (const b of g.state.balls) { b.x = 480; b.y = 1235; b.vy = 50; } g.state.ballSaveActive = false; })()`);
  await sleep(800);
  const phase5 = await evalJs(`window.__game.state.phase`);
  check('bonus phase on last-ball drain', phase5 === 'bonus', `phase=${phase5}`);
  await sleep(12000); // headless rAF runs ~1/4 speed; the 2.6 s timer needs ~11 s
  const phase6 = await evalJs(`window.__game.state.phase`);
  const over = await evalJs(`window.__game.state.gameOver`);
  check('game over after last bonus', phase6 === 'gameover' && over === true, `phase=${phase6}`);

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} playtest checks passed`);
  chrome.kill();
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error('PLAYTEST ERROR', e); chrome.kill(); process.exit(2); });
