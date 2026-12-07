// Pure Event-Driven Procedural Web Audio SFX (ZERO background music / ambient hum; user-gesture gated)
import { OPEN, CLOSE, TURNS, POST_CREDITS_AT } from './story.js';

let ctx = null;
let noiseBuf = null;
let gestureAuthorized = false;
let prevT = 0;
let lastTrigAt = 0;

function ensureCtx() {
  if (!gestureAuthorized) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (!noiseBuf && ctx) {
    const len = Math.floor(ctx.sampleRate * 1.4);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  return ctx && !document.hidden ? ctx : null;
}

export function authorizeSfx() {
  gestureAuthorized = true;
  ensureCtx();
}

export function pauseSfx() {
  if (ctx && ctx.state === 'running') {
    ctx.suspend().catch(() => {});
  }
}

export function resetSfxCursor(t = 0) {
  prevT = t;
}

function canPlay(nowMs = performance.now(), minGap = 95) {
  if (document.hidden || !gestureAuthorized) return false;
  if (nowMs - lastTrigAt < minGap) return false;
  lastTrigAt = nowMs;
  return Boolean(ensureCtx());
}

function tone(freq, dur, { type = 'sine', gain = 0.08, endFreq = null, delay = 0, attack = 0.008 } = {}) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, { filter = 'bandpass', freq = 1200, q = 1.2, gain = 0.09, delay = 0, attack = 0.006, endFreq = null } = {}) {
  const ac = ensureCtx();
  if (!ac || !noiseBuf) return;
  const t0 = ac.currentTime + delay;
  const src = ac.createBufferSource();
  src.buffer = noiseBuf;
  const flt = ac.createBiquadFilter();
  flt.type = filter;
  flt.frequency.setValueAtTime(freq, t0);
  if (endFreq !== null) flt.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), t0 + dur);
  flt.Q.value = q;
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(flt).connect(g).connect(ac.destination);
  src.start(t0, Math.random() * 0.25, dur + 0.04);
}

export function playCardClick() {
  if (!canPlay(performance.now(), 60)) return;
  noiseBurst(0.07, { filter: 'bandpass', freq: 1900, q: 1.8, gain: 0.08 });
  tone(520, 0.06, { type: 'triangle', gain: 0.04, endFreq: 310 });
}

function playBookOpen() {
  noiseBurst(0.32, { filter: 'bandpass', freq: 620, q: 0.9, gain: 0.10, endFreq: 1350 });
  tone(110, 0.22, { type: 'sine', gain: 0.09, endFreq: 58 });
}

function playBookClose() {
  noiseBurst(0.18, { filter: 'lowpass', freq: 950, gain: 0.11, endFreq: 260 });
  tone(98, 0.18, { type: 'triangle', gain: 0.10, endFreq: 44 });
}

function playPageTurn() {
  noiseBurst(0.28, { filter: 'bandpass', freq: 1100, q: 1.1, gain: 0.11, endFreq: 2400 });
  noiseBurst(0.18, { filter: 'highpass', freq: 2200, q: 0.7, gain: 0.05, delay: 0.10 });
}

function playTrainWhistle() {
  // Warm dual-tone nostalgic locomotive chug + classic whistle
  for (let i = 0; i < 3; i++) {
    noiseBurst(0.10, { filter: 'lowpass', freq: 620, gain: 0.055, delay: i * 0.15 });
  }
  tone(392, 0.42, { type: 'triangle', gain: 0.048, delay: 0.08 });
  tone(587.3, 0.40, { type: 'triangle', gain: 0.036, delay: 0.08 });
  tone(392, 0.28, { type: 'triangle', gain: 0.040, delay: 0.56 });
  tone(587.3, 0.26, { type: 'triangle', gain: 0.030, delay: 0.56 });
}

function playAlarmBell() {
  for (let i = 0; i < 6; i++) {
    tone(i % 2 ? 1568 : 1396, 0.075, { type: 'triangle', gain: 0.055, delay: i * 0.085 });
    tone(2790, 0.06, { type: 'sine', gain: 0.025, delay: i * 0.085 });
  }
}

function playSlatFlip() {
  for (let i = 0; i < 5; i++) {
    noiseBurst(0.055, { filter: 'bandpass', freq: 1450 + i * 160, q: 2.2, gain: 0.06, delay: i * 0.055 });
  }
}

function playConcertGuitar() {
  const notes = [196, 246.9, 293.7, 392, 493.9];
  notes.forEach((f, i) => {
    tone(f, 0.48, { type: 'triangle', gain: 0.040, delay: i * 0.042, attack: 0.005 });
  });
}

function playWaterSplash() {
  noiseBurst(0.18, { filter: 'bandpass', freq: 950, q: 0.8, gain: 0.12, endFreq: 2100 });
  noiseBurst(0.36, { filter: 'highpass', freq: 1800, q: 0.9, gain: 0.08, delay: 0.05, endFreq: 750 });
  for (let i = 0; i < 4; i++) {
    tone(520 + i * 180, 0.07, { type: 'sine', gain: 0.03, endFreq: 860 + i * 150, delay: 0.09 + i * 0.055 });
  }
}

function playFirework() {
  tone(420, 0.22, { type: 'sine', gain: 0.035, endFreq: 1350 });
  noiseBurst(0.28, { filter: 'lowpass', freq: 520, gain: 0.14, delay: 0.16, endFreq: 110 });
  for (let i = 0; i < 6; i++) {
    noiseBurst(0.06, { filter: 'highpass', freq: 2800 + i * 320, gain: 0.05, delay: 0.22 + i * 0.045 });
  }
}

function playSunriseChime() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    tone(f, 0.65, { type: 'sine', gain: 0.042, delay: i * 0.09, attack: 0.012 });
  });
}

function playGratitudeChime() {
  [587.33, 739.99, 880].forEach((f, i) => {
    tone(f, 0.55, { type: 'sine', gain: 0.036, delay: i * 0.08, attack: 0.01 });
  });
}

function playShaadiSurprise() {
  // Celebratory Dholak thump + brass Shehnai motif (instant SFX, zero continuous loop)
  tone(118, 0.22, { type: 'triangle', gain: 0.10, endFreq: 56 });
  noiseBurst(0.11, { filter: 'bandpass', freq: 920, gain: 0.07, delay: 0.14 });
  tone(132, 0.18, { type: 'triangle', gain: 0.09, endFreq: 68, delay: 0.26 });
  const shehnai = [[523.25, 0.14, 0.05], [587.33, 0.14, 0.20], [659.25, 0.18, 0.35], [783.99, 0.42, 0.52]];
  for (const [f, d, dl] of shehnai) {
    tone(f, d, { type: 'sawtooth', gain: 0.024, delay: dl, attack: 0.025 });
    tone(f * 2, d * 0.85, { type: 'sine', gain: 0.016, delay: dl, attack: 0.02 });
  }
}

const CUES = [
  { t: OPEN[0] + 0.10, fn: playBookOpen },
  { t: 2.85, fn: playTrainWhistle },
  { t: TURNS[0][0] + 0.26, fn: playPageTurn },
  { t: 8.65, fn: playAlarmBell },
  { t: 12.22, fn: playSlatFlip },
  { t: 13.05, fn: playConcertGuitar },
  { t: TURNS[1][0] + 0.26, fn: playPageTurn },
  { t: 22.78, fn: playWaterSplash },
  { t: TURNS[2][0] + 0.26, fn: playPageTurn },
  { t: 28.75, fn: playFirework },
  { t: 29.55, fn: playFirework },
  { t: 30.80, fn: playSunriseChime },
  { t: TURNS[3][0] + 0.26, fn: playPageTurn },
  { t: 34.45, fn: playGratitudeChime },
  { t: POST_CREDITS_AT + 0.08, fn: playShaadiSurprise },
  { t: CLOSE[0] + 0.12, fn: playBookClose },
];

export function updateSfx(t, isUserScrolling = false) {
  if (!gestureAuthorized || document.hidden) {
    prevT = t;
    return;
  }
  const dt = t - prevT;
  // Trigger cue sounds strictly on natural forward/backward user scrolling (ignore large jumps/seeks)
  if (isUserScrolling && Math.abs(dt) > 0.0005 && Math.abs(dt) < 1.8) {
    const lo = Math.min(prevT, t), hi = Math.max(prevT, t);
    for (const c of CUES) {
      if (c.t > lo && c.t <= hi && canPlay(performance.now(), 95)) {
        c.fn();
        break;
      }
    }
  }
  prevT = t;
}
