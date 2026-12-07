// Procedural Web Audio API Sound Effects (zero narration, zero external audio assets)
let ctx = null;
const fired = new Map();
let hum = null;
let humChord = -1;
let audioAuthorized = false;
let humFadeUntil = 0;

const HUM_CHORDS = [
  [146.83, 185.00, 220.00], // D major
  [146.83, 196.00, 246.94], // G major
  [110.00, 164.81, 220.00], // A sus
  [146.83, 185.00, 220.00], // D major
  [123.47, 146.83, 185.00], // B minor
  [146.83, 185.00, 220.00], // resolve to D
];
const HUM_MELODY = [293.66, 369.99, 440.00, 369.99, 329.63, 293.66, 246.94, null, 220.00, 293.66, 369.99, 329.63, 293.66, 246.94, 220.00, null];
const HUM_STEP = 0.74;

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

// A warm, wordless humming bed made from soft, vowel-shaped harmonics.
// The slow chord changes follow the story while keeping the sound unobtrusive.
export function startHum() {
  const c = getReadyCtx();
  if (!c || hum) return false;
  const now = c.currentTime;
  const master = c.createGain();
  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.62, now + 2.8);
  master.connect(c.destination);
  humFadeUntil = now + 2.85;

  const voices = HUM_CHORDS[0].map((frequency, index) => {
    const oscillator = c.createOscillator();
    const formant = c.createBiquadFilter();
    const voiceGain = c.createGain();
    const overtone = c.createOscillator();
    const overtoneGain = c.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    formant.type = 'lowpass';
    formant.frequency.value = 900 + index * 110;
    formant.Q.value = 0.45;
    voiceGain.gain.value = 0.018;
    overtone.type = 'sine';
    overtone.frequency.value = frequency * 2;
    overtoneGain.gain.value = 0.005;
    oscillator.connect(formant).connect(voiceGain).connect(master);
    overtone.connect(overtoneGain).connect(master);
    oscillator.start();
    overtone.start();
    return { oscillator, overtone, voiceGain, overtoneGain };
  });
  const lead = c.createOscillator();
  const leadTone = c.createBiquadFilter();
  const leadFormant = c.createBiquadFilter();
  const leadGain = c.createGain();
  const leadOvertone = c.createOscillator();
  const overtoneGain = c.createGain();
  lead.type = 'triangle';
  lead.frequency.value = HUM_MELODY[0];
  leadTone.type = 'lowpass'; leadTone.frequency.value = 1050; leadTone.Q.value = 0.35;
  leadFormant.type = 'bandpass'; leadFormant.frequency.value = 740; leadFormant.Q.value = 0.55;
  leadGain.gain.value = 0.026;
  leadOvertone.type = 'sine'; leadOvertone.frequency.value = HUM_MELODY[0] * 2;
  overtoneGain.gain.value = 0.004;
  lead.connect(leadTone).connect(leadGain).connect(master);
  lead.connect(leadFormant).connect(leadGain);
  leadOvertone.connect(overtoneGain).connect(master);
  lead.start(); leadOvertone.start();
  hum = { master, voices, lead, leadOvertone, leadGain, overtoneGain, melodyStep: -1, targetVol: 0.62 };
  humChord = 0;
  return true;
}

export function updateHum(t) {
  if (!hum || !ctx || ctx.state !== 'running' || document.hidden) return;
  const marks = [0, 7.2, 18.35, 25.7, 33.2, 40.55];
  let chord = 0;
  for (let i = 1; i < marks.length; i++) if (t >= marks[i]) chord = i;
  const now = ctx.currentTime;
  const desiredVol = t >= 44.75 ? 0.0001 : 0.62;
  if (now >= humFadeUntil && hum.targetVol !== desiredVol) {
    hum.targetVol = desiredVol;
    hum.master.gain.setTargetAtTime(desiredVol, now, desiredVol < 0.01 ? 0.65 : 0.85);
  }
  if (chord !== humChord) {
    humChord = chord;
    HUM_CHORDS[chord].forEach((frequency, i) => {
      hum.voices[i].oscillator.frequency.setTargetAtTime(frequency, now, 1.4);
      hum.voices[i].overtone.frequency.setTargetAtTime(frequency * 2, now, 1.4);
    });
  }
  const step = Math.floor(now / HUM_STEP) % HUM_MELODY.length;
  if (step === hum.melodyStep) return;
  hum.melodyStep = step;
  const note = HUM_MELODY[step];
  if (note) {
    hum.lead.frequency.setTargetAtTime(note, now, 0.11);
    hum.leadOvertone.frequency.setTargetAtTime(note * 2, now, 0.11);
    hum.leadGain.gain.setTargetAtTime(0.026, now, 0.08);
    hum.overtoneGain.gain.setTargetAtTime(0.004, now, 0.08);
  } else {
    hum.leadGain.gain.setTargetAtTime(0.001, now, 0.12);
    hum.overtoneGain.gain.setTargetAtTime(0.001, now, 0.12);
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
