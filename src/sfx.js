// Procedural Web Audio API Sound Effects (zero narration, zero external audio assets)
let ctx = null;
const fired = new Map();
let hum = null;
let humChord = -1;
let audioAuthorized = false;
let humFadeUntil = 0;

const HUM_CHORDS = [
  [146.83, 220.00, 329.63], // Dadd9
  [196.00, 246.94, 369.99], // Gmaj7
  [110.00, 164.81, 293.66], // Asus4 / D
  [146.83, 220.00, 369.99], // D major warmth
  [123.47, 185.00, 293.66], // Bm7 (Hall of Thanks warmth)
  [146.83, 220.00, 369.99], // Royal Finale resolve (D)
];
// Soft nostalgic D-major pentatonic felt-piano motif with natural breathing rests
const HUM_MELODY = [
  293.66, 369.99, 440.00, null, 392.00, 369.99, 293.66, null,
  246.94, 293.66, 369.99, 329.63, 293.66, null, 220.00, null,
  293.66, 329.63, 369.99, 440.00, 369.99, null, 329.63, 293.66,
  246.94, 293.66, 329.63, null, 293.66, null, null, null,
];
const HUM_STEP = 0.62;

function playSilentUnlock(c) {
  try {
    const b = c.createBuffer(1, 1, c.sampleRate);
    const s = c.createBufferSource();
    s.buffer = b;
    s.connect(c.destination);
    s.start(0);
  } catch {}
}

function getReadyCtx() {
  if (!audioAuthorized || !ctx || document.hidden) return null;
  if (ctx.state !== 'running') return null;
  return ctx;
}

function ensureCtx() {
  return getReadyCtx();
}

export function isAudioUnlocked() {
  return audioAuthorized && !!ctx && ctx.state === 'running';
}

export function unlockSfx(onRunning) {
  audioAuthorized = true;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (!ctx) return false;
  playSilentUnlock(ctx);
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => {
      if (ctx.state === 'running' && onRunning) onRunning();
    }).catch(() => {});
  } else if (ctx.state === 'running' && onRunning) {
    onRunning();
  }
  return ctx.state === 'running';
}

export function suspendSfx() {
  if (ctx && ctx.state === 'running') {
    ctx.suspend().catch(() => {});
  }
}

export function resumeSfx(onRunning) {
  if (!audioAuthorized || !ctx || document.hidden) return;
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => {
      if (ctx.state === 'running' && onRunning) onRunning();
    }).catch(() => {});
  } else if (ctx.state === 'running' && onRunning) {
    onRunning();
  }
}

// Calm & charming felt-piano / music-box lullaby with warm dark room echo (zero harsh continuous oscillators)
function playFeltNote(freq, delayOffset = 0, peak = 0.036, decay = 2.4) {
  if (!hum || !ctx || ctx.state !== 'running') return;
  const t0 = ctx.currentTime + delayOffset;

  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t0);

  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.setValueAtTime(Math.min(1800, freq * 3.1), t0);
  tone.Q.value = 0.35;

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.linearRampToValueAtTime(peak, t0 + 0.026);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);

  osc.connect(tone).connect(env);
  env.connect(hum.dry);
  env.connect(hum.delayIn);
  osc.start(t0);
  osc.stop(t0 + decay + 0.05);

  // Soft 2nd harmonic warmth (pure sine bloom, decays gently before fundamental)
  const over = ctx.createOscillator();
  over.type = 'sine';
  over.frequency.setValueAtTime(freq * 2, t0);
  const og = ctx.createGain();
  og.gain.setValueAtTime(0.0001, t0);
  og.gain.linearRampToValueAtTime(peak * 0.16, t0 + 0.018);
  og.gain.exponentialRampToValueAtTime(0.0001, t0 + decay * 0.45);
  over.connect(og).connect(hum.dry);
  over.start(t0);
  over.stop(t0 + decay * 0.45 + 0.04);
}

function playChordRoll(chordIdx) {
  const freqs = HUM_CHORDS[chordIdx];
  if (!freqs) return;
  freqs.forEach((f, idx) => playFeltNote(f, idx * 0.11, idx === 0 ? 0.026 : 0.021, 3.1));
}

export function startHum() {
  const c = getReadyCtx();
  if (!c || hum) return false;
  const now = c.currentTime;

  const master = c.createGain();
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.75, now + 1.8);
  master.connect(c.destination);
  humFadeUntil = now + 1.85;

  const dry = c.createGain();
  dry.gain.value = 0.85;
  dry.connect(master);

  // Cozy bedroom echo: single filtered delay tap loop
  const delayIn = c.createGain();
  delayIn.gain.value = 0.34;
  const delay = c.createDelay(1.0);
  delay.delayTime.value = 0.41;
  const delayFilter = c.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.value = 780;
  delayFilter.Q.value = 0.3;
  const feedback = c.createGain();
  feedback.gain.value = 0.24;

  delayIn.connect(delay);
  delay.connect(delayFilter);
  delayFilter.connect(master);
  delayFilter.connect(feedback);
  feedback.connect(delay);

  // Ultra-subtle breathing pure sine warmth underneath (no triangle harmonics)
  const warmSub = c.createOscillator();
  warmSub.type = 'sine';
  warmSub.frequency.value = HUM_CHORDS[0][0] * 0.5;
  const warmGain = c.createGain();
  warmGain.gain.value = 0.007;
  warmSub.connect(warmGain).connect(master);
  warmSub.start(now);

  hum = { master, dry, delayIn, warmSub, melodyStep: -1, lastPlayAt: -1, targetVol: 0.75 };
  humChord = 0;
  playChordRoll(0);
  return true;
}

export function updateHum(t) {
  if (!hum || !ctx || ctx.state !== 'running' || document.hidden) return;
  const marks = [0, 7.2, 18.35, 25.7, 33.2, 40.55];
  let chord = 0;
  for (let i = 1; i < marks.length; i++) if (t >= marks[i]) chord = i;
  const now = ctx.currentTime;
  const desiredVol = t >= 44.75 ? 0.0001 : 0.75;
  if (now >= humFadeUntil && hum.targetVol !== desiredVol) {
    hum.targetVol = desiredVol;
    hum.master.gain.setTargetAtTime(desiredVol, now, desiredVol < 0.01 ? 0.55 : 0.75);
  }
  if (desiredVol < 0.01) return;

  if (chord !== humChord) {
    humChord = chord;
    hum.warmSub.frequency.setTargetAtTime(HUM_CHORDS[chord][0] * 0.5, now, 1.2);
    playChordRoll(chord);
  }
  const step = Math.floor(now / HUM_STEP) % HUM_MELODY.length;
  if (step === hum.melodyStep) return;
  hum.melodyStep = step;
  const note = HUM_MELODY[step];
  if (note) {
    playFeltNote(note, 0, 0.032, 2.3);
    // Soft supportive root bass pulse at start of 8-beat phrase
    if (step % 8 === 0) playFeltNote(HUM_CHORDS[chord][0], 0.04, 0.022, 2.8);
  }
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
  for (const [start, len] of [[0, 0.34], [0.42, 0.54]]) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now + start);
    g.gain.exponentialRampToValueAtTime(0.065, now + start + 0.06);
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

function playTrainChug() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  for (let i = 0; i < 6; i++) {
    const t = now + i * 0.19;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, 0.12);
    const f = c.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(620, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t); src.stop(t + 0.12);
  }
}

function playAlarmBell() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  for (let i = 0; i < 8; i++) {
    const t = now + i * 0.068;
    const o = c.createOscillator();
    o.type = 'sine'; o.frequency.setValueAtTime(i % 2 ? 1980 : 2240, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.055, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 0.065);
  }
}

function playThunderRumble() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.85);
  const f = c.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.setValueAtTime(190, now);
  const g = c.createGain();
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(0.11, now + 0.12);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.82);
  src.connect(f).connect(g).connect(c.destination);
  src.start(now); src.stop(now + 0.85);
}

function playGuitarStrum(freqs = [196, 246.94, 293.66, 392, 493.88], gap = 0.032, vol = 0.045) {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  freqs.forEach((freq, i) => {
    const t = now + i * gap;
    const o = c.createOscillator();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 0.66);
  });
}

function playSplash() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.68);
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(900, now);
  f.frequency.exponentialRampToValueAtTime(2800, now + 0.16);
  f.frequency.exponentialRampToValueAtTime(620, now + 0.62);
  f.Q.value = 0.85;
  const g = c.createGain();
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(0.17, now + 0.04);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.64);
  src.connect(f).connect(g).connect(c.destination);
  src.start(now); src.stop(now + 0.68);
  for (let i = 0; i < 4; i++) {
    const t = now + 0.12 + i * 0.095;
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(920 + i * 240, t);
    o.frequency.exponentialRampToValueAtTime(1650 + i * 280, t + 0.06);
    const dg = c.createGain();
    dg.gain.setValueAtTime(0.032, t);
    dg.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    o.connect(dg).connect(c.destination);
    o.start(t); o.stop(t + 0.07);
  }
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

function playWarmChime() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  for (const [ratio, peak] of [[1, 0.035], [2.01, 0.012], [2.98, 0.006]]) {
    const oscillator = c.createOscillator();
    const gain = c.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(587.33 * ratio, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45 / Math.sqrt(ratio));
    oscillator.connect(gain).connect(c.destination);
    oscillator.start(now); oscillator.stop(now + 1.5 / Math.sqrt(ratio));
  }
}

function playSurprise() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, i) => {
    const t = now + i * 0.075;
    const o = c.createOscillator();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.085, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + 0.64);
  });
}

function playBookClose() {
  const c = ensureCtx(); if (!c) return;
  const now = c.currentTime;
  const o = c.createOscillator();
  o.type = 'sine'; o.frequency.setValueAtTime(112, now); o.frequency.exponentialRampToValueAtTime(46, now + 0.15);
  const g = c.createGain();
  g.gain.setValueAtTime(0.15, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
  o.connect(g).connect(c.destination);
  o.start(now); o.stop(now + 0.18);
  playPaper(0.14, 700, 0.06);
}

const CUES = [
  ['open', 0.90, () => playPaper(0.36, 1100, 0.11)],
  ['train', 2.65, playTrainWhistle],
  ['chug', 3.45, playTrainChug],
  ['morning-chime', 5.65, playWarmChime],
  ['turn0', 7.25, () => playPaper(0.26, 1500, 0.12)],
  ['alarm', 8.65, playAlarmBell],
  ['thunder', 9.25, playThunderRumble],
  ['concert', 12.60, () => playGuitarStrum([220, 277.18, 329.63, 440, 554.37], 0.036, 0.045)],
  ['rescue', 15.20, () => playGuitarStrum([587.33, 739.99, 880], 0.045, 0.055)],
  ['turn1', 18.40, () => playPaper(0.26, 1500, 0.12)],
  ['ritual-chime', 20.05, playWarmChime],
  ['splash', 22.80, playSplash],
  ['turn2', 25.75, () => playPaper(0.26, 1500, 0.12)],
  ['fw1', 28.75, playFirework],
  ['fw2', 29.15, playFirework],
  ['fw3', 29.55, playFirework],
  ['sunrise-chime', 31.05, playWarmChime],
  ['turn3', 33.25, () => playPaper(0.26, 1500, 0.12)],
  ['thanks-chime', 34.45, () => playGuitarStrum([329.63, 440, 523.25, 659.25], 0.08, 0.04)],
  ['finale-rise', 40.12, playSuspense],
  ['finale-surprise', 40.65, () => { playWarmChime(); playSurprise(); }],
  ['close', 44.35, playBookClose],
];

let prevT = 0;
export function resetSfxCursor(t = 0) {
  prevT = t;
}

export function updateSfx(t) {
  const stepDelta = Math.abs(t - prevT);
  if (!audioAuthorized || !ctx || ctx.state !== 'running' || document.hidden) {
    prevT = t;
    return;
  }
  // Ignore fast programmatic jumps / large scroll catchups so skipped cues never burst all at once
  if (stepDelta > 0.45) {
    prevT = t;
    return;
  }
  const nowMs = performance.now();
  for (const [id, cueT, fn] of CUES) {
    const crossed = prevT < cueT && t >= cueT;
    if (crossed && Math.abs(t - cueT) < 0.45) {
      const last = fired.get(id) || 0;
      if (nowMs - last > 900) {
        fired.set(id, nowMs);
        fn();
      }
    }
  }
  prevT = t;
}
