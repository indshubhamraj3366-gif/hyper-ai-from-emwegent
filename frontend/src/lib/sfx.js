/**
 * HYPER AI — tiny WebAudio sound effects (no assets, battery friendly).
 */
let ctx = null;

function ensureCtx() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

function tone(freq, durMs, type = 'sine', gain = 0.05, delayMs = 0) {
  const c = ensureCtx();
  if (!c) return;
  const t0 = c.currentTime + delayMs / 1000;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + durMs / 1000);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + durMs / 1000 + 0.05);
}

export const sfx = {
  win() {
    tone(880, 140, 'sine', 0.06);
    tone(1318, 220, 'sine', 0.05, 120);
  },
  lose() {
    tone(440, 160, 'triangle', 0.05);
    tone(311, 260, 'triangle', 0.045, 140);
  },
  tick() {
    tone(1250, 60, 'square', 0.02);
  },
  tap() {
    tone(660, 50, 'sine', 0.03);
  },
};
