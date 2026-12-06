// Procedural Web Audio API Sound Effects (zero narration, zero external audio assets)
let ctx = null;
const fired = new Map();

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function unlockSfx() {
  ensureCtx();
}

function noiseBuffer(c, dur) {
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function playPaper(dur = 0.28, freq = 1400, vol = 0.12) {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, dur);
  const f = c.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.setValueAtTime(freq, now); f.Q.value = 1.4;
  const g = c.createGain();
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(vol, now + 0.04);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(now); src.stop(now + dur);
}

function playTrainWhistle() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  for (const [start, len] of [[0, 0.34], [0.42, 0.52]]) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now + start);
    g.gain.exponentialRampToValueAtTime(0.06, now + start + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + start + len);
    g.connect(c.destination);
    for (const freq of [440, 554.37, 659.25]) {
      const o = c.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now + start);
      o.connect(g);
      o.start(now + start); o.stop(now + start + len);
    }
  }
}

function playAlarmBell() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  for (let i = 0; i < 6; i++) {
    const t = now + i * 0.075;
    const o = c.createOscillator();
    o.type = 'sine'; o.frequency.setValueAtTime(i % 2 ? 1980 : 2240, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 0.07);
  }
}

function playSplash() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.65);
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(950, now);
  f.frequency.exponentialRampToValueAtTime(2600, now + 0.18);
  f.frequency.exponentialRampToValueAtTime(650, now + 0.60);
  f.Q.value = 0.9;
  const g = c.createGain();
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(0.16, now + 0.05);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
  src.connect(f).connect(g).connect(c.destination);
  src.start(now); src.stop(now + 0.65);
}

function playFirework() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const o = c.createOscillator();
  o.type = 'sine'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(42, now + 0.22);
  const g = c.createGain();
  g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  o.connect(g).connect(c.destination);
  o.start(now); o.stop(now + 0.25);
  playPaper(0.32, 3200, 0.07);
}

function playSuspense() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(174.61, now);
  o.frequency.exponentialRampToValueAtTime(220, now + 1.05);
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(0.035, now + 0.38);
  g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
  o.connect(g).connect(c.destination);
  o.start(now); o.stop(now + 1.22);
}

function playBookClose() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const o = c.createOscillator();
  o.type = 'sine'; o.frequency.setValueAtTime(110, now); o.frequency.exponentialRampToValueAtTime(48, now + 0.14);
  const g = c.createGain();
  g.gain.setValueAtTime(0.14, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  o.connect(g).connect(c.destination);
  o.start(now); o.stop(now + 0.17);
}

const CUES = [
  ['open', 0.90, () => playPaper(0.35, 1100, 0.11)],
  ['train', 2.65, playTrainWhistle],
  ['turn0', 7.25, () => playPaper(0.26, 1500, 0.12)],
  ['alarm', 8.65, playAlarmBell],
  ['turn1', 18.40, () => playPaper(0.26, 1500, 0.12)],
  ['splash', 22.80, playSplash],
  ['turn2', 25.75, () => playPaper(0.26, 1500, 0.12)],
  ['fw1', 28.75, playFirework],
  ['fw2', 29.15, playFirework],
  ['fw3', 29.55, playFirework],
  ['turn3', 33.25, () => playPaper(0.26, 1500, 0.12)],
  ['finale', 40.12, playSuspense],
  ['close', 44.35, playBookClose],
];

let prevT = 0;
export function updateSfx(t) {
  const nowMs = performance.now();
  for (const [id, cueT, fn] of CUES) {
    const crossed = (prevT < cueT && t >= cueT) || (prevT > cueT && t <= cueT && Math.abs(t - cueT) < 0.25);
    if (crossed) {
      const last = fired.get(id) || 0;
      if (nowMs - last > 900) {
        fired.set(id, nowMs);
        fn();
      }
    }
  }
  prevT = t;
}
