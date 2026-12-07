// Detailed 5 Colour-Coded Spreads for Interactive Scroll Website (all 24 curated Polaroids & festival cut-outs)
import * as THREE from 'three';
import * as A from './art.js';
import { cv, INK, GRAIN } from './paper.js';
import { mulberry, seg, back, ss, TAU } from './lib.js';
import { BW, BD, texOf } from './book.js';
import { cutMesh, thread } from './cutmesh.js';
import { OPEN, TURNS, POST_CREDITS_AT } from './story.js';

const PW = 2048, PH = Math.round(2048 * BD / BW);
const gx = xm => (xm / BW + 0.5) * PW;
const gz = zm => (zm / BD) * PH;

export const RISE = [OPEN[0] + 0.9, TURNS[0][1] - 0.15, TURNS[1][1] - 0.15, TURNS[2][1] - 0.15, TURNS[3][1] - 0.15];
export const FOLD = [TURNS[0][0] - 0.25, TURNS[1][0] - 0.25, TURNS[2][0] - 0.25, TURNS[3][0] - 0.25, 43.00];

function page(fn, seed, scale = 1) {
  const cw = Math.round(PW * scale), ch = Math.round(PH * scale);
  const c = cv(cw, ch), x = c.getContext('2d');
  x.save();
  if (scale !== 1) x.scale(cw / PW, ch / PH);
  fn(x);
  x.globalAlpha = 0.72; x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.fillRect(0, 0, PW, PH);
  x.restore();
  return c;
}
function grad(x, stops) {
  const g = x.createLinearGradient(0, 0, 0, PH);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  x.fillStyle = g; x.fillRect(0, 0, PW, PH);
}
function softClouds(x, seed, col = 'rgba(255,255,255,0.55)', n = 6, y0 = 0.1, y1 = 0.5) {
  const R = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const cx = R() * PW, cy = PH * (y0 + R() * (y1 - y0)), w = 170 + R() * 240;
    x.fillStyle = col;
    for (let k = 0; k < 5; k++) {
      x.beginPath(); x.ellipse(cx + (k - 2) * w * 0.22, cy - Math.sin(k / 4 * Math.PI) * w * 0.12, w * 0.2, w * 0.13, 0, 0, TAU); x.fill();
    }
  }
}
function pathStroke(x, pts, w, col, edge) {
  x.lineCap = 'round'; x.lineJoin = 'round';
  const n = pts.length;
  const strokePath = () => {
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) x.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    x.lineTo(pts[n - 1][0], pts[n - 1][1]);
  };
  if (edge) { strokePath(); x.lineWidth = w + 14; x.strokeStyle = edge; x.stroke(); }
  strokePath(); x.lineWidth = w; x.strokeStyle = col; x.stroke();
}
function dots(x, seed, n, cols, y0 = 0, y1 = PH, r0 = 5, r1 = 11) {
  const R = mulberry(seed);
  for (let i = 0; i < n; i++) {
    x.beginPath(); x.arc(R() * PW, y0 + R() * (y1 - y0), r0 + R() * (r1 - r0), 0, TAU);
    x.fillStyle = cols[(R() * cols.length) | 0]; x.fill();
  }
}

export function pages(scale = 1) {
  const P = {};
  P.sky0 = page(x => {
    grad(x, [[0, '#bae6fd'], [0.65, '#fef3c7'], [1, '#fde68a']]);
    softClouds(x, 3);
    x.beginPath(); x.arc(PW * 0.82, PH * 0.28, 100, 0, TAU); x.fillStyle = 'rgba(251,191,36,0.45)'; x.fill();
  }, 1, scale);
  P.ground0 = page(x => {
    grad(x, [[0, '#ecd3b0'], [1, '#dbb280']]);
    x.fillStyle = '#94a3b8'; x.fillRect(0, gz(0.082), PW, 18);
    pathStroke(x, [[gx(-0.18), gz(0.11)], [gx(-0.08), gz(0.16)], [gx(0.02), gz(0.22)], [gx(0.05), gz(0.30)]], 110, '#f3e5cc', '#c7a477');
    dots(x, 5, 160, ['#f59e0b', '#ef4444', '#ffffff', '#fbbf24'], 0, PH, 5, 9);
  }, 2, scale);

  P.sky1day = page(x => {
    grad(x, [[0, '#7dd3fc'], [0.7, '#e0f2fe'], [1, '#fef9c3']]);
    softClouds(x, 12, 'rgba(255,255,255,0.65)', 5);
  }, 3, scale);
  P.sky1night = page(x => {
    grad(x, [[0, '#0f172a'], [0.65, '#1e1b4b'], [1, '#312e81']]);
    const R = mulberry(21);
    for (let i = 0; i < 240; i++) {
      x.beginPath(); x.arc(R() * PW, R() * PH * 0.85, 1 + R() * 2.8, 0, TAU);
      x.fillStyle = `rgba(254,240,138,${0.35 + R() * 0.6})`; x.fill();
    }
    x.beginPath(); x.arc(PW * 0.82, PH * 0.24, 62, 0, TAU); x.fillStyle = '#fef9c3'; x.fill();
  }, 4, scale);
  P.ground1 = page(x => {
    grad(x, [[0, '#29657a'], [1, '#1e4858']]);
    x.strokeStyle = 'rgba(255,255,255,0.08)'; x.lineWidth = 4;
    for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(0, PH * i / 10); x.lineTo(PW, PH * i / 10); x.stroke(); }
    for (let i = 1; i < 14; i++) { x.beginPath(); x.moveTo(PW * i / 14, 0); x.lineTo(PW * i / 14, PH); x.stroke(); }
    dots(x, 7, 110, ['#fde047', '#38bdf8', '#fb7185'], 0, PH, 4, 8);
  }, 5, scale);

  P.sky2 = page(x => {
    grad(x, [[0, '#7c2d12'], [0.4, '#ea580c'], [0.85, '#fb923c'], [1, '#fde047']]);
    const g = x.createRadialGradient(PW * 0.54, PH * 0.72, 10, PW * 0.54, PH * 0.72, 620);
    g.addColorStop(0, 'rgba(254,240,138,0.95)'); g.addColorStop(0.5, 'rgba(251,146,60,0.4)'); g.addColorStop(1, 'rgba(234,88,12,0)');
    x.fillStyle = g; x.fillRect(0, 0, PW, PH);
    x.beginPath(); x.arc(PW * 0.54, PH * 0.68, 95, 0, TAU); x.fillStyle = '#fef08a'; x.fill();
  }, 6, scale);
  P.ground2 = page(x => {
    grad(x, [[0, '#d97706'], [0.28, '#f59e0b'], [0.35, '#1d4ed8'], [1, '#1e3a8a']]);
    const g = x.createLinearGradient(0, PH * 0.35, 0, PH);
    g.addColorStop(0, 'rgba(253,224,71,0.55)'); g.addColorStop(1, 'rgba(251,146,60,0.05)');
    x.fillStyle = g; x.fillRect(PW * 0.36, PH * 0.35, PW * 0.36, PH * 0.65);
    const R = mulberry(31); x.strokeStyle = 'rgba(254,243,199,0.35)'; x.lineWidth = 6; x.lineCap = 'round';
    for (let i = 0; i < 65; i++) {
      const px = R() * PW, py = PH * (0.38 + R() * 0.58);
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 28, py - 12, px + 56, py); x.stroke();
    }
  }, 7, scale);

  P.sky3 = page(x => {
    grad(x, [[0, '#091538'], [0.5, '#1e3a8a'], [0.82, '#be185d'], [1, '#fb923c']]);
    const R = mulberry(41);
    for (let i = 0; i < 190; i++) {
      x.beginPath(); x.arc(R() * PW, R() * PH * 0.55, 0.8 + R() * 2.2, 0, TAU);
      x.fillStyle = `rgba(255,255,255,${0.25 + R() * 0.6})`; x.fill();
    }
    x.beginPath(); x.arc(PW * 0.16, PH * 0.22, 46, 0, TAU); x.fillStyle = '#e0f2fe'; x.fill();
  }, 8, scale);
  P.ground3 = page(x => {
    grad(x, [[0, '#1e293b'], [0.28, '#334155'], [0.34, '#0f766e'], [1, '#115e59']]);
    const g = x.createRadialGradient(PW * 0.5, PH * 0.25, 20, PW * 0.5, PH * 0.25, 900);
    g.addColorStop(0, 'rgba(251,146,60,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, PW, PH);
    dots(x, 42, 95, ['#99f6e4', '#fde047', '#f472b6'], PH * 0.35, PH, 4, 9);
  }, 9, scale);

  P.sky4thanks = page(x => {
    grad(x, [[0, '#fffbeb'], [0.42, '#fef3c7'], [0.78, '#fde68a'], [1, '#fed7aa']]);
    const g = x.createRadialGradient(PW * 0.5, PH * 0.44, 24, PW * 0.5, PH * 0.44, 780);
    g.addColorStop(0, 'rgba(255,255,255,0.88)'); g.addColorStop(0.55, 'rgba(253,224,71,0.28)'); g.addColorStop(1, 'rgba(251,146,60,0)');
    x.fillStyle = g; x.fillRect(0, 0, PW, PH);
    x.strokeStyle = '#d97706'; x.lineWidth = 7; x.strokeRect(48, 48, PW - 96, PH - 96);
    x.strokeStyle = 'rgba(217,119,6,0.45)'; x.lineWidth = 3; x.strokeRect(70, 70, PW - 140, PH - 140);
    dots(x, 49, 130, ['#fde047', '#fb7185', '#f59e0b', '#ffffff'], 0, PH, 4, 10);
  }, 12, scale);
  P.ground4thanks = page(x => {
    grad(x, [[0, '#f5e6cf'], [0.55, '#edd3ae'], [1, '#dfb984']]);
    x.strokeStyle = '#d97706'; x.lineWidth = 7; x.strokeRect(48, 48, PW - 96, PH - 96);
    x.fillStyle = 'rgba(245,158,11,0.16)';
    x.fillRect(PW * 0.34, 48, PW * 0.32, PH - 96);
    dots(x, 50, 120, ['#f59e0b', '#fb7185', '#fde047', '#ffffff'], 0, PH, 4, 9);
  }, 13, scale);

  P.sky4 = page(x => {
    grad(x, [[0, '#4c0519'], [0.65, '#881337'], [1, '#be123c']]);
    x.strokeStyle = '#eab308'; x.lineWidth = 8; x.strokeRect(48, 48, PW - 96, PH - 96);
    x.strokeStyle = 'rgba(253,224,71,0.45)'; x.lineWidth = 3; x.strokeRect(72, 72, PW - 144, PH - 144);
    dots(x, 51, 185, ['#fde047', '#fda4af', '#fffbeb'], 0, PH, 4, 11);
  }, 10, scale);
  P.ground4 = page(x => {
    grad(x, [[0, '#881337'], [1, '#4c0519']]);
    x.strokeStyle = '#eab308'; x.lineWidth = 8; x.strokeRect(48, 48, PW - 96, PH - 96);
    x.fillStyle = 'rgba(250,204,21,0.14)';
    x.fillRect(PW * 0.34, 48, PW * 0.32, PH - 96);
    dots(x, 52, 130, ['#fde047', '#fda4af', '#f59e0b'], 0, PH, 5, 10);
  }, 11, scale);

  return P;
}

function popper(list, spread, parent, item, x, y, z, o = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const m = cutMesh(item, o);
  if (o.flip) m.scale.x = -1;
  if (o.ry) m.rotation.y = o.ry;
  g.add(m); parent.add(g);
  const rec = {
    g, m, spread, d: o.d ?? 0, tStart: o.tStart ?? null, tEnd: o.tEnd ?? null,
    dir: o.dir ?? (z > 0.15 ? -1 : 1), sway: o.sway || 0, ph: o.ph ?? x * 40, pop: o.pop !== false,
    photo: item.photoSource ? { image: item.photoSource, label: item.photoLabel || 'Photo' } : null,
    photoMesh: item.photoSource ? m.userData.front : null,
  };
  list.push(rec);
  return rec;
}

export function riseOf(r, t) {
  const t0 = r.tStart ?? (RISE[r.spread] + r.d);
  const tf = r.tEnd ?? (FOLD[r.spread] + (0.3 - r.g.position.z) * 0.4);
  const up = r.pop ? back(seg(t, t0, t0 + 0.50), 1.65) : (t >= t0 ? 1 : 0);
  const dn = 1 - ss(seg(t, tf, tf + 0.36));
  return Math.min(up, dn);
}

export function buildSets(book, photos) {
  const L = [];
  const S = book.stage, K = book.sky;
  const ex = {};
  const dz = z => (0.28 - z) * 0.65;

  // ===== SPREAD 0: Nahay-Khay Courtyard (Enriched with Dadi & Chhath Kalash) =====
  const s0 = 0;
  popper(L, s0, S, A.courtyardArch(0.18, 0.13), -0.08, 0, 0.024, { d: dz(0.024) });
  if (photos.nahay_prep) popper(L, s0, S, A.photoCard(photos.nahay_prep, 'Day 1 Prep', 0.072, { seed: 2 }), -0.175, 0, 0.058, { d: dz(0.058), ry: 0.16 });
  if (photos.dadi) popper(L, s0, S, A.photoCard(photos.dadi, 'Dadi', 0.064, { seed: 13 }), 0.025, 0, 0.042, { d: dz(0.042), ry: -0.05 });
  if (photos.arrival_stairs) popper(L, s0, S, A.photoCard(photos.arrival_stairs, 'Arrival Gang', 0.082, { seed: 1 }), 0.125, 0, 0.048, { d: dz(0.048), ry: -0.14 });
  ex.train = popper(L, s0, S, A.steamTrain(0.14), -0.10, 0, 0.092, { d: dz(0.092) });
  popper(L, s0, S, A.suitcase(0.038), -0.125, 0, 0.165, { d: dz(0.165), ry: 0.12 });
  popper(L, s0, S, A.kalashProp(0.036), -0.015, 0, 0.125, { d: dz(0.125) });
  popper(L, s0, S, A.signBoard(0.082, 0.048, 'AURANGABAD', 'नहाय-खाय', '#fef3c7'), 0.125, 0, 0.185, { d: dz(0.185), ry: -0.18, dir: 1 });

  // ===== SPREAD 1A: Kharna Clock & Nanaji + Nihit =====
  const s1 = 1;
  ex.clock = popper(L, s1, S, A.alarmClock(0.044, 1.35), 0.00, 0, 0.045, { d: 0.15, tEnd: 12.15 });
  if (photos.babaji) popper(L, s1, S, A.photoCard(photos.babaji, 'Punctual Nanaji', 0.086, { seed: 3, tape: '#ef4444' }), -0.135, 0, 0.052, { d: 0.12, ry: 0.15, tEnd: 12.15 });
  if (photos.kharna_nihit) popper(L, s1, S, A.photoCard(photos.kharna_nihit, 'Nihit & Family', 0.072, { seed: 14, tape: '#f59e0b' }), 0.138, 0, 0.052, { d: 0.18, ry: -0.14, tEnd: 12.15 });
  popper(L, s1, S, A.signBoard(0.072, 0.040, 'WE WERE LATE!', 'खरना • Chaos #1', '#fee2e2', { textCol: '#991b1b' }), 0.142, 0, 0.155, { d: 0.25, tEnd: 12.15, dir: 1 });
  { const g = new THREE.Group(); g.add(cutMesh(A.stormCloud(0.072))); const th = thread(0.16); th.position.set(0, 0, -0.0004); g.add(th); g.position.set(-0.02, 0.21, 0.04); K.add(g); ex.storm = g; }

  // ===== SPREAD 1B: Rooftop Pizza Party + Concert Speaker =====
  ex.pizza = popper(L, s1, S, A.pizzaBox(0.082), -0.01, 0, 0.095, { tStart: 12.35 });
  popper(L, s1, S, A.speakerAmp(0.042), -0.11, 0, 0.125, { tStart: 12.40, ry: 0.12 });
  if (photos.kharna_stairs) popper(L, s1, S, A.photoCard(photos.kharna_stairs, "Madam Phua's", 0.084, { seed: 4, tape: '#38bdf8' }), -0.135, 0, 0.046, { tStart: 12.25, ry: 0.14 });
  if (photos.kharna_night) popper(L, s1, S, A.photoCard(photos.kharna_night, 'Rooftop Night', 0.090, { seed: 5, tape: '#facc15' }), 0.12, 0, 0.050, { tStart: 12.32, ry: -0.15 });
  popper(L, s1, S, A.signBoard(0.082, 0.045, 'PIZZA RESCUE!', 'Captain Mohan', '#e0e7ff', { textCol: '#1e1b4b' }), 0.14, 0, 0.165, { tStart: 12.45, ry: -0.16, dir: 1 });
  ex.slats = [];
  ex.fairy = [];
  for (const [yy, sd] of [[0.23, 1], [0.18, 2]]) {
    const g = new THREE.Group(); g.add(cutMesh(A.fairyString(0.36, sd)));
    const t1 = thread(0.14), t2 = thread(0.14); t1.position.set(-0.16, 0, -0.0004); t2.position.set(0.16, 0, -0.0004); g.add(t1, t2);
    g.position.set(0, yy, 0.032); K.add(g); ex.fairy.push({ g, y: yy, ph: sd * 2 });
  }

  // ===== SPREAD 2: Sandhya Arghya (Extra River Selfie, Boys Gang & Glowing Diyas) =====
  const s2 = 2;
  popper(L, s2, S, A.sugarcaneArch(0.125, 1), -0.18, 0, 0.025, { d: 0.05, sway: 0.02 });
  popper(L, s2, S, A.sugarcaneArch(0.125, -1), 0.18, 0, 0.025, { d: 0.05, sway: 0.02 });
  if (photos.thekua_prep) popper(L, s2, S, A.photoCard(photos.thekua_prep, 'Thekua Prasad', 0.070, { seed: 6, tape: '#f59e0b' }), -0.12, 0, 0.042, { d: 0.12, ry: 0.14 });
  popper(L, s2, S, A.brassSoop(0.068), -0.025, 0, 0.068, { d: 0.18 });
  popper(L, s2, S, A.diyaRow(0.050), -0.025, 0, 0.185, { d: 0.22, dir: 1 });
  popper(L, s2, S, A.diyaRow(0.050), 0.115, 0, 0.185, { d: 0.24, dir: 1 });
  popper(L, s2, S, A.bathroomDoor(0.048, 0.082), -0.175, 0, 0.145, { d: 0.26, ry: 0.16, dir: 1 });
  if (photos.sandhya_daura) popper(L, s2, S, A.photoCard(photos.sandhya_daura, 'Daura & Queens', 0.078, { seed: 7, tape: '#ea580c' }), 0.065, 0, 0.045, { d: 0.14, ry: -0.06 });
  if (photos.sandhya_vratis) popper(L, s2, S, A.photoCard(photos.sandhya_vratis, 'संध्या अर्घ्य', 0.068, { seed: 8, tape: '#facc15' }), 0.165, 0, 0.075, { d: 0.22, ry: -0.18 });
  ex.sWaves = [];
  for (let k = 0; k < 3; k++) {
    ex.sWaves.push(popper(L, s2, S, A.waveStrip(0.42, 0.011 + k * 0.002, ['#fdba74', '#fb923c', '#38bdf8'][k], ['#ea580c', '#c2410c', '#1d4ed8'][k], 40 + k, 12), 0.02, 0, 0.095 + k * 0.038, { d: 0.2 + k * 0.04, dir: 1 }));
  }

  // ===== SPREAD 3: Usha Arghya (Extra Family Water Photo & Diyas) =====
  const s3 = 3;
  popper(L, s3, S, A.sugarcaneArch(0.13, 1), -0.17, 0, 0.024, { d: 0.05, sway: 0.02 });
  popper(L, s3, S, A.sugarcaneArch(0.13, -1), 0.17, 0, 0.024, { d: 0.05, sway: 0.02 });
  popper(L, s3, S, A.signBoard(0.074, 0.044, '2:00 AM!', 'उषा अर्घ्य', '#dbeafe', { textCol: '#1e3a8a' }), -0.14, 0, 0.125, { d: 0.15, ry: 0.18, dir: 1 });
  if (photos.usha_arches) popper(L, s3, S, A.photoCard(photos.usha_arches, '2 AM Ghat', 0.076, { seed: 9, tape: '#38bdf8' }), -0.12, 0, 0.048, { d: 0.12, ry: 0.14 });
  if (photos.usha_sunrise) popper(L, s3, S, A.photoCard(photos.usha_sunrise, 'First Rays', 0.088, { seed: 10, tape: '#fb7185' }), 0.080, 0, 0.052, { d: 0.16, ry: -0.06 });
  if (photos.usha_family) popper(L, s3, S, A.photoCard(photos.usha_family, 'Final Arghya', 0.072, { seed: 15, tape: '#facc15' }), 0.17, 0, 0.105, { d: 0.24, ry: -0.2 });
  popper(L, s3, S, A.diyaRow(0.052), -0.02, 0, 0.10, { d: 0.25 });

  ex.fw = [];
  for (const [fx, fy, fz, c1, c2, sd] of [
    [-0.08, 0.14, 0.045, '#fde047', '#fb7185', 1],
    [0.01, 0.165, 0.038, '#38bdf8', '#fde047', 2],
    [0.10, 0.135, 0.048, '#fb923c', '#f472b6', 3],
  ]) {
    const g = new THREE.Group(); g.add(cutMesh(A.fireworkCard(0.040, c1, c2, sd)));
    g.position.set(fx, fy, fz); S.add(g); ex.fw.push({ g, fy, ph: sd });
  }
  { const g = new THREE.Group(); g.add(cutMesh(A.sunOnStick(0.038, 0.105))); g.position.set(0.0, -0.11, 0.012); S.add(g); ex.sun = g; }

  // ===== SPREAD 4: Warm Sunlit Hall of Thanks Gallery + Surprise Royal Crimson Shaadi Finale =====
  const s4 = 4;
  const thanksEnd = POST_CREDITS_AT - 0.25;
  popper(L, s4, S, A.gratitudeArch(0.36, 0.178), 0.0, 0, 0.018, { d: 0.04, tEnd: thanksEnd });
  ex.thanksLanterns = [];
  for (const [lx, ly, c1, c2, sd] of [
    [-0.172, 0.232, '#fb7185', '#fde047', 1],
    [-0.118, 0.195, '#f59e0b', '#fef08a', 2],
    [0.118, 0.195, '#f59e0b', '#fef08a', 3],
    [0.172, 0.232, '#fb7185', '#fde047', 4],
  ]) {
    const g = new THREE.Group();
    g.add(cutMesh(A.paperLantern(0.034, c1, c2, sd)));
    const th = thread(0.14); th.position.set(0, 0, -0.0004); g.add(th);
    g.position.set(lx, ly, 0.032); K.add(g);
    ex.thanksLanterns.push({ g, y: ly, ph: sd * 1.4 });
  }
  const tribItems = [
    [photos.tushar, 'Tushar · Hardworker', -0.162, 0.032, 0.060, 0.16, 0.08],
    [photos.vratis_group, 'Our 4 Vratis', -0.055, 0.030, 0.064, 0.05, 0.15],
    [photos.nihit_treats, 'Nihit · Treats', 0.055, 0.030, 0.064, -0.05, 0.22],
    [photos.rahul_gang, 'Rahul & Gang', 0.162, 0.032, 0.062, -0.16, 0.29],
    [photos.yash, 'Yash Bhaiya', -0.110, 0.128, 0.056, 0.11, 0.36],
    [photos.funny_selfie, 'Adi & Us', 0.110, 0.128, 0.058, -0.11, 0.42],
    [photos.arya_arghya, 'Arya · Bestie', -0.176, 0.124, 0.048, 0.20, 0.46],
    [photos.sandhya_boys, 'Ghat Bros', 0.176, 0.124, 0.050, -0.20, 0.50],
  ];
  for (let i = 0; i < tribItems.length; i++) {
    const [img, lbl, px, pz, pw, ry, dl] = tribItems[i];
    if (img) popper(L, s4, S, A.photoCard(img, lbl, pw, { seed: 20 + i }), px, 0, pz, { d: dl, ry, tEnd: thanksEnd, dir: pz > 0.10 ? 1 : -1 });
  }
  popper(L, s4, S, A.lotusBouquet(0.044, 1), -0.194, 0, 0.236, { d: 0.44, ry: 0.22, tEnd: thanksEnd, dir: 1 });
  popper(L, s4, S, A.lotusBouquet(0.044, 5), 0.194, 0, 0.236, { d: 0.44, ry: -0.22, tEnd: thanksEnd, dir: 1 });
  popper(L, s4, S, A.gratitudePlaque(0.088, 0.054), -0.046, 0, 0.196, { d: 0.38, ry: 0.05, tEnd: thanksEnd, dir: 1 });
  ex.toblerone = popper(L, s4, S, A.tobleroneProp(0.056), 0.048, 0, 0.192, { d: 0.35, ry: -0.06, tEnd: thanksEnd, dir: 1 });

  ex.shaadiArch = popper(L, s4, S, A.marqueeArch(0.37, 0.19), 0.0, 0, 0.028, { tStart: POST_CREDITS_AT + 0.02 });
  ex.shaadiDhol = popper(L, s4, S, A.dholShehnaiProp(0.068), -0.164, 0, 0.132, { tStart: POST_CREDITS_AT + 0.12, ry: 0.18 });
  ex.shaadiCard = popper(L, s4, S, A.photoCard(photos.mohan_shaadi, "Mohan Bhaiya's Shaadi", 0.096, { seed: 99, tape: '#f43f5e', goldFrame: true }), -0.062, 0, 0.088, { tStart: POST_CREDITS_AT + 0.08, ry: 0.07 });
  ex.shaadiRing = popper(L, s4, S, A.shaadiRing(0.047), 0.068, 0, 0.096, { tStart: POST_CREDITS_AT + 0.16, ry: -0.09 });
  ex.shaadiThali = popper(L, s4, S, A.shaadiThaliProp(0.066), 0.164, 0, 0.136, { tStart: POST_CREDITS_AT + 0.20, ry: -0.18 });
  ex.shaadiHangings = [];
  for (const [hx, hy, col, sd] of [
    [-0.162, 0.206, '#fde047', 1],
    [0.162, 0.206, '#fde047', 2],
  ]) {
    const g = new THREE.Group();
    g.add(cutMesh(A.shaadiHanging(0.036, col, sd)));
    const th = thread(0.14); th.position.set(0, 0, -0.0004); g.add(th);
    g.position.set(hx, hy, 0.034); K.add(g);
    ex.shaadiHangings.push({ g, y: hy, ph: sd * 1.7 });
  }

  return { L, ex };
}

export function buildSlats(book, dayTex, nightTex, ex) {
  const n = 4, w = (BW - 0.006) / n, h = BD - 0.024;
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    g.position.set(-BW / 2 + 0.003 + w * (i + 0.5), 0.024 + h / 2, 0.004);
    const mk = (tex, side, flipU) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) {
        const u = uv.getX(k), v = uv.getY(k);
        uv.setXY(k, (i + (flipU ? 1 - u : u)) / n, (0.024 + v * h) / BD);
      }
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side }));
      m.receiveShadow = m.castShadow = true;
      return m;
    };
    g.add(mk(dayTex, THREE.FrontSide, false));
    g.add(mk(nightTex, THREE.BackSide, true));
    book.sky.add(g);
    ex.slats.push(g);
  }
}

export function updatePops(L, t) {
  for (const r of L) {
    const k = riseOf(r, t);
    r.g.visible = k > 0.002;
    if (!r.g.visible) continue;
    r.g.rotation.x = r.dir * (Math.PI / 2) * (1 - k);
    if (r.sway) r.m.rotation.z = Math.sin(t * 1.6 + r.ph) * r.sway * k;
  }
}
