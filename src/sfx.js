// Pre-Loaded Pure Event-Driven SFX Engine (ZERO background music; all PCM buffers baked once during boot/intro)
import { OPEN, CLOSE, TURNS, POST_CREDITS_AT } from './story.js';

const SR = 44100;
const RAW = new Map();
const BUFS = new Map();

let ctx = null;
let masterGain = null;
let gestureAuthorized = false;
let preloaded = false;
let prevT = 0;

function synthBuf(durSec, renderSample) {
  const len = Math.max(1, Math.round(durSec * SR));
  const out = new Float32Array(len);
  renderSample(out, len, SR);
  // Click-free 4ms fade in & 12ms tail fade out
  const fi = Math.min(len >> 2, Math.round(0.004 * SR));
  const fo = Math.min(len >> 1, Math.round(0.012 * SR));
  for (let i = 0; i < fi; i++) out[i] *= i / fi;
  for (let i = 0; i < fo; i++) out[len - 1 - i] *= i / fo;
  return out;
}

function lcg(seed = 1337) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
}

function addFilteredNoise(out, startSec, durSec, { fc0, fc1 = fc0, q = 1.4, gain = 0.25, seed = 11 }) {
  const rnd = lcg(seed);
  const i0 = Math.max(0, Math.round(startSec * SR));
  const n = Math.min(out.length - i0, Math.round(durSec * SR));
  if (n <= 0) return;
  let y1 = 0, y2 = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const env = Math.sin(Math.min(1, u * 10) * Math.PI * 0.5) * Math.pow(1 - u, 1.35);
    const fc = fc0 * Math.pow(Math.max(40, fc1) / Math.max(40, fc0), u);
    const w = 2 * Math.PI * fc / SR;
    const f = Math.min(0.85, 2 * Math.sin(w * 0.5));
    const hp = rnd() - y1 - y2 / q;
    y1 += f * hp;
    y2 += f * y1;
    out[i0 + i] += Math.tanh(y1 * 1.4) * env * gain;
  }
}

function addTone(out, startSec, durSec, { f0, f1 = f0, gain = 0.14, type = 'sine', attack = 0.006, decay = 2.4 }) {
  const i0 = Math.max(0, Math.round(startSec * SR));
  const n = Math.min(out.length - i0, Math.round(durSec * SR));
  if (n <= 0) return;
  let ph = 0;
  const attN = Math.max(1, Math.round(attack * SR));
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const freq = f0 + (f1 - f0) * u;
    ph += (2 * Math.PI * freq) / SR;
    let s = Math.sin(ph);
    if (type === 'triangle') s = (2 / Math.PI) * Math.asin(Math.sin(ph));
    else if (type === 'saw') s = 2 * ((ph / (2 * Math.PI)) % 1) - 1;
    const env = (i < attN ? i / attN : 1) * Math.exp(-decay * u);
    out[i0 + i] += s * env * gain;
  }
}

const SPECS = [
  ['cardClick', () => synthBuf(0.09, out => {
    addFilteredNoise(out, 0, 0.065, { fc0: 1850, fc1: 1100, q: 1.8, gain: 0.24, seed: 3 });
    addTone(out, 0, 0.06, { f0: 540, f1: 310, gain: 0.09, type: 'triangle', decay: 3.5 });
  })],
  ['bookOpen', () => synthBuf(0.38, out => {
    addTone(out, 0, 0.22, { f0: 118, f1: 58, gain: 0.20, type: 'sine', decay: 2.8 });
    addFilteredNoise(out, 0.02, 0.34, { fc0: 650, fc1: 1450, q: 0.9, gain: 0.24, seed: 17 });
  })],
  ['bookClose', () => synthBuf(0.24, out => {
    addFilteredNoise(out, 0, 0.18, { fc0: 950, fc1: 260, q: 1.0, gain: 0.28, seed: 23 });
    addTone(out, 0, 0.20, { f0: 102, f1: 42, gain: 0.24, type: 'triangle', decay: 3.0 });
  })],
  ['pageTurn', () => synthBuf(0.32, out => {
    addFilteredNoise(out, 0, 0.27, { fc0: 1050, fc1: 2450, q: 1.1, gain: 0.26, seed: 31 });
    addFilteredNoise(out, 0.09, 0.18, { fc0: 2100, fc1: 3200, q: 0.9, gain: 0.14, seed: 37 });
  })],
  ['trainWhistle', () => synthBuf(0.95, out => {
    for (let i = 0; i < 4; i++) {
      addFilteredNoise(out, i * 0.15, 0.11, { fc0: 540, fc1: 360, q: 1.1, gain: 0.16, seed: 41 + i });
    }
    addTone(out, 0.06, 0.42, { f0: 392, gain: 0.11, type: 'triangle', attack: 0.02, decay: 1.5 });
    addTone(out, 0.06, 0.40, { f0: 587.3, gain: 0.08, type: 'triangle', attack: 0.02, decay: 1.6 });
    addTone(out, 0.54, 0.34, { f0: 392, gain: 0.10, type: 'triangle', attack: 0.02, decay: 1.8 });
    addTone(out, 0.54, 0.32, { f0: 587.3, gain: 0.075, type: 'triangle', attack: 0.02, decay: 1.9 });
  })],
  ['alarmBell', () => synthBuf(0.62, out => {
    for (let i = 0; i < 6; i++) {
      addTone(out, i * 0.085, 0.08, { f0: i % 2 ? 1568 : 1396, gain: 0.12, type: 'triangle', decay: 3.2 });
      addTone(out, i * 0.085, 0.065, { f0: 2790, gain: 0.055, type: 'sine', decay: 3.6 });
    }
  })],
  ['slatFlip', () => synthBuf(0.42, out => {
    for (let i = 0; i < 6; i++) {
      addFilteredNoise(out, i * 0.055, 0.06, { fc0: 1350 + i * 150, fc1: 1900, q: 2.1, gain: 0.18, seed: 53 + i });
    }
  })],
  ['concertGuitar', () => synthBuf(0.74, out => {
    [196, 246.9, 293.7, 392, 493.9].forEach((f, i) => {
      addTone(out, i * 0.042, 0.52, { f0: f, gain: 0.095, type: 'triangle', attack: 0.004, decay: 2.8 });
    });
  })],
  ['waterSplash', () => synthBuf(0.55, out => {
    addFilteredNoise(out, 0, 0.22, { fc0: 880, fc1: 2250, q: 0.85, gain: 0.28, seed: 61 });
    addFilteredNoise(out, 0.06, 0.36, { fc0: 2100, fc1: 820, q: 1.0, gain: 0.18, seed: 67 });
    for (let i = 0; i < 4; i++) {
      addTone(out, 0.09 + i * 0.055, 0.08, { f0: 540 + i * 170, f1: 920 + i * 140, gain: 0.075, type: 'sine', decay: 3.5 });
    }
  })],
  ['firework0', () => synthBuf(0.68, out => {
    addTone(out, 0, 0.20, { f0: 410, f1: 1320, gain: 0.075, type: 'sine', decay: 1.4 });
    addFilteredNoise(out, 0.15, 0.28, { fc0: 500, fc1: 110, q: 0.9, gain: 0.34, seed: 71 });
    for (let i = 0; i < 6; i++) addFilteredNoise(out, 0.21 + i * 0.048, 0.065, { fc0: 2800 + i * 280, q: 1.6, gain: 0.14, seed: 79 + i });
  })],
  ['firework1', () => synthBuf(0.68, out => {
    addTone(out, 0, 0.18, { f0: 460, f1: 1480, gain: 0.075, type: 'sine', decay: 1.4 });
    addFilteredNoise(out, 0.14, 0.28, { fc0: 540, fc1: 120, q: 0.9, gain: 0.34, seed: 83 });
    for (let i = 0; i < 6; i++) addFilteredNoise(out, 0.20 + i * 0.046, 0.065, { fc0: 3000 + i * 260, q: 1.6, gain: 0.14, seed: 89 + i });
  })],
  ['sunriseChime', () => synthBuf(0.95, out => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      addTone(out, i * 0.085, 0.65, { f0: f, gain: 0.09, type: 'sine', attack: 0.012, decay: 2.6 });
    });
  })],
  ['gratitudeChime', () => synthBuf(0.82, out => {
    [587.33, 739.99, 880].forEach((f, i) => {
      addTone(out, i * 0.08, 0.58, { f0: f, gain: 0.085, type: 'sine', attack: 0.010, decay: 2.6 });
    });
  })],
  ['shaadiSurprise', () => synthBuf(1.05, out => {
    addTone(out, 0, 0.22, { f0: 122, f1: 56, gain: 0.24, type: 'triangle', decay: 3.0 });
    addFilteredNoise(out, 0.13, 0.12, { fc0: 920, q: 1.2, gain: 0.18, seed: 97 });
    addTone(out, 0.25, 0.19, { f0: 136, f1: 68, gain: 0.22, type: 'triangle', decay: 3.0 });
    [[523.25, 0.15, 0.05], [587.33, 0.15, 0.21], [659.25, 0.19, 0.37], [783.99, 0.44, 0.55]].forEach(([f, d, dl]) => {
      addTone(out, dl, d, { f0: f, gain: 0.06, type: 'saw', attack: 0.025, decay: 1.8 });
      addTone(out, dl, d * 0.85, { f0: f * 2, gain: 0.045, type: 'sine', attack: 0.02, decay: 2.0 });
    });
  })],
];

// Build all PCM arrays once upfront during boot/intro so zero synthesis ever happens mid-scroll
export async function preloadSfx(yieldFn) {
  if (preloaded) return;
  for (let i = 0; i < SPECS.length; i++) {
    const [key, build] = SPECS[i];
    if (!RAW.has(key)) RAW.set(key, build());
    if (yieldFn && i % 4 === 3) await yieldFn();
  }
  preloaded = true;
}

function ensureAudioBound() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.88;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (BUFS.size < SPECS.length) {
    if (!preloaded) {
      for (const [key, build] of SPECS) if (!RAW.has(key)) RAW.set(key, build());
      preloaded = true;
    }
    for (const [key, pcm] of RAW) {
      if (!BUFS.has(key)) {
        const ab = ctx.createBuffer(1, pcm.length, SR);
        ab.copyToChannel(pcm, 0);
        BUFS.set(key, ab);
      }
    }
  }
  return !document.hidden ? ctx : null;
}

// Attempt pre-binding during boot/intro when allowed, then finish instantaneously inside user gesture
export function warmupSfxDuringIntro() {
  if (!preloaded) {
    for (const [key, build] of SPECS) if (!RAW.has(key)) RAW.set(key, build());
    preloaded = true;
  }
}

export function authorizeSfx() {
  gestureAuthorized = true;
  ensureAudioBound();
}

export function pauseSfx() {
  if (ctx && ctx.state === 'running') {
    ctx.suspend().catch(() => {});
  }
}

export function resetSfxCursor(t = 0) {
  prevT = t;
}

function playKey(key) {
  if (!gestureAuthorized || document.hidden) return false;
  const ac = ensureAudioBound();
  if (!ac || ac.state !== 'running') return false;
  const ab = BUFS.get(key);
  if (!ab) return false;
  const src = ac.createBufferSource();
  src.buffer = ab;
  src.connect(masterGain);
  src.start();
  return true;
}

export function playCardClick() {
  playKey('cardClick');
}

const STORY_CUES = [
  { t: OPEN[0] + 0.14, key: 'bookOpen', cd: 2200, dir: 'fwd', last: -9999 },
  { t: 2.70, key: 'trainWhistle', cd: 2600, dir: 'fwd', last: -9999 },
  { t: TURNS[0][0] + 0.25, key: 'pageTurn', cd: 1600, dir: 'both', last: -9999 },
  { t: 8.65, key: 'alarmBell', cd: 2400, dir: 'fwd', last: -9999 },
  { t: 12.18, key: 'slatFlip', cd: 2200, dir: 'fwd', last: -9999 },
  { t: 12.95, key: 'concertGuitar', cd: 2400, dir: 'fwd', last: -9999 },
  { t: TURNS[1][0] + 0.25, key: 'pageTurn', cd: 1600, dir: 'both', last: -9999 },
  { t: 22.75, key: 'waterSplash', cd: 2400, dir: 'fwd', last: -9999 },
  { t: TURNS[2][0] + 0.25, key: 'pageTurn', cd: 1600, dir: 'both', last: -9999 },
  { t: 28.75, key: 'firework0', cd: 1800, dir: 'fwd', last: -9999 },
  { t: 29.15, key: 'firework1', cd: 1800, dir: 'fwd', last: -9999 },
  { t: 29.55, key: 'firework0', cd: 1800, dir: 'fwd', last: -9999 },
  { t: 30.50, key: 'sunriseChime', cd: 2400, dir: 'fwd', last: -9999 },
  { t: TURNS[3][0] + 0.25, key: 'pageTurn', cd: 1600, dir: 'both', last: -9999 },
  { t: 34.45, key: 'gratitudeChime', cd: 2400, dir: 'fwd', last: -9999 },
  { t: POST_CREDITS_AT + 0.08, key: 'shaadiSurprise', cd: 2600, dir: 'fwd', last: -9999 },
  { t: CLOSE[0] + 0.20, key: 'bookClose', cd: 2200, dir: 'fwd', last: -9999 },
];

export function updateSfx(t, isActiveUserScroll = false) {
  if (!gestureAuthorized || document.hidden) {
    prevT = t;
    return;
  }
  const dt = t - prevT;
  const now = performance.now();
  // Fire crossed scene cues only while actively driven by user scroll (never random idle fire, never large seek bursts)
  if (isActiveUserScroll && Math.abs(dt) > 0.0004 && Math.abs(dt) < 4.5) {
    const fwd = dt > 0;
    const lo = Math.min(prevT, t), hi = Math.max(prevT, t);
    for (const c of STORY_CUES) {
      if (c.dir === 'fwd' && !fwd) continue;
      if (c.t > lo && c.t <= hi && now - c.last >= c.cd) {
        c.last = now;
        playKey(c.key);
      }
    }
  }
  prevT = t;
}
