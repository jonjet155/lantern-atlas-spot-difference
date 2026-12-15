// Tiny WebAudio synth: pops, buzzes and a win arpeggio, no sound files.

let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (muted) return null;
  try {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') context.resume();
    return context;
  } catch {
    return null;
  }
}

function tone(freq, startOffset, duration, type, volume, slideTo) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playFound(combo) {
  const base = 520 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.14, 'sine', 0.22, base * 1.6);
  tone(base * 2, 0.05, 0.16, 'triangle', 0.14);
}

export function playWrong() {
  tone(180, 0, 0.2, 'sawtooth', 0.1, 120);
}

export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.14, 1320);
  tone(1320, 0.12, 0.2, 'sine', 0.1);
}

export function playClick() {
  tone(660, 0, 0.07, 'triangle', 0.1);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.13, 0.34, 'triangle', 0.18));
}

export function playFail() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.16, 0.3, 'sine', 0.14));
}
