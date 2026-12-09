// SUGARWORKS — audio. Synthesised WebAudio only: flipper thock,
// bumper pop, ramp chime, jackpot arpeggio. No samples, no network.
let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  flipper() { tone(220, 0.07, 'square', 0.12); },
  bumper() { tone(660, 0.09, 'sine', 0.16); tone(990, 0.06, 'sine', 0.08, 0.02); },
  target() { tone(520, 0.1, 'triangle', 0.14); },
  ramp() { tone(784, 0.12, 'sine', 0.14); tone(1046, 0.16, 'sine', 0.12, 0.08); },
  lock() { tone(392, 0.14, 'triangle', 0.16); tone(523, 0.14, 'triangle', 0.16, 0.1); },
  jackpot() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'sine', 0.16, i * 0.09));
  },
  drain() { tone(196, 0.3, 'sawtooth', 0.1); tone(131, 0.4, 'sawtooth', 0.1, 0.12); },
  save() { tone(880, 0.12, 'sine', 0.14); tone(1174, 0.2, 'sine', 0.12, 0.08); },
};
