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

function page(fn, seed, scale = 1, crease = 'none') {
  const cw = Math.round(PW * scale), ch = Math.round(PH * scale);
  const c = cv(cw, ch), x = c.getContext('2d');
  x.save();
  if (scale !== 1) x.scale(cw / PW, ch / PH);
  fn(x);
  x.globalAlpha = 0.72; x.fillStyle = x.createPattern(GRAIN, 'repeat'); x.fillRect(0, 0, PW, PH);
  x.globalAlpha = 1;
  // Subtle deckle outer paper edge toning + soft spine-gutter ambient occlusion depth
  x.strokeStyle = 'rgba(72,40,18,0.08)';
  x.lineWidth = 18;
  x.strokeRect(0, 0, PW, PH);
  if (crease === 'bottom') {
    const cg = x.createLinearGradient(0, PH * 0.89, 0, PH);
    cg.addColorStop(0, 'rgba(38,18,6,0)');
    cg.addColorStop(1, 'rgba(38,18,6,0.18)');
    x.fillStyle = cg; x.fillRect(0, PH * 0.89, PW, PH * 0.11);
  } else if (crease === 'top') {
    const cg = x.createLinearGradient(0, 0, 0, PH * 0.11);
    cg.addColorStop(0, 'rgba(38,18,6,0.18)');
    cg.addColorStop(1, 'rgba(38,18,6,0)');
    x.fillStyle = cg; x.fillRect(0, 0, PW, PH * 0.11);
  }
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

function drawPageSpecs(scale = 1) {
  return [
    ['sky0', () => page(x => {
      grad(x, [[0, '#bae6fd'], [0.58, '#fef3c7'], [1, '#fdba74']]);
      softClouds(x, 3, 'rgba(255,255,255,0.68)', 7);
      x.beginPath(); x.arc(PW * 0.82, PH * 0.28, 130, 0, TAU); x.fillStyle = 'rgba(251,191,36,0.28)'; x.fill();
      x.beginPath(); x.arc(PW * 0.82, PH * 0.28, 86, 0, TAU); x.fillStyle = 'rgba(253,224,71,0.58)'; x.fill();
      // Distant Aurangabad rooftop & palm silhouette border
      x.fillStyle = 'rgba(180,120,76,0.22)';
      x.fillRect(0, PH * 0.86, PW, PH * 0.14);
      x.fillRect(PW * 0.12, PH * 0.78, PW * 0.10, PH * 0.08);
      x.fillRect(PW * 0.76, PH * 0.79, PW * 0.12, PH * 0.07);
    }, 1, scale)],
    ['ground0', () => page(x => {
      grad(x, [[0, '#eed9b7'], [0.6, '#e3c08f'], [1, '#d1a46a']]);
      // Stone garden borders & courtyard railway track sleepers
      x.fillStyle = 'rgba(101,163,13,0.16)';
      x.fillRect(0, 0, PW * 0.12, PH); x.fillRect(PW * 0.88, 0, PW * 0.12, PH);
      x.fillStyle = '#64748b'; x.fillRect(0, gz(0.079), PW, 6); x.fillRect(0, gz(0.088), PW, 6);
      for (let i = 0; i < PW; i += 44) { x.fillStyle = '#78350f'; x.fillRect(i, gz(0.077), 16, 28); }
      pathStroke(x, [[gx(-0.18), gz(0.11)], [gx(-0.08), gz(0.16)], [gx(0.02), gz(0.22)], [gx(0.05), gz(0.30)]], 118, '#f5e7ce', '#c7a477');
      // Courtyard Rangoli lotus flower medallion at entrance
      const rx = gx(-0.08), ry = gz(0.165);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        x.beginPath(); x.ellipse(rx + Math.cos(a) * 34, ry + Math.sin(a) * 24, 18, 12, a, 0, TAU);
        x.fillStyle = k % 2 ? 'rgba(239,68,68,0.45)' : 'rgba(245,158,11,0.52)'; x.fill();
      }
      x.beginPath(); x.arc(rx, ry, 18, 0, TAU); x.fillStyle = 'rgba(253,224,71,0.75)'; x.fill();
      dots(x, 5, 170, ['#f59e0b', '#ef4444', '#ffffff', '#fbbf24'], 0, PH, 5, 9);
    }, 2, scale)],
    ['sky1day', () => page(x => {
      grad(x, [[0, '#7dd3fc'], [0.65, '#e0f2fe'], [1, '#fef9c3']]);
      softClouds(x, 12, 'rgba(255,255,255,0.72)', 6);
      x.beginPath(); x.arc(PW * 0.18, PH * 0.24, 88, 0, TAU); x.fillStyle = 'rgba(253,224,71,0.50)'; x.fill();
    }, 3, scale)],
    ['sky1night', () => page(x => {
      grad(x, [[0, '#090e26'], [0.55, '#1e1b4b'], [1, '#312e81']]);
      const gMoon = x.createRadialGradient(PW * 0.82, PH * 0.24, 10, PW * 0.82, PH * 0.24, 280);
      gMoon.addColorStop(0, 'rgba(254,249,195,0.42)'); gMoon.addColorStop(1, 'rgba(49,46,129,0)');
      x.fillStyle = gMoon; x.fillRect(0, 0, PW, PH);
      const R = mulberry(21);
      for (let i = 0; i < 270; i++) {
        x.beginPath(); x.arc(R() * PW, R() * PH * 0.85, 0.9 + R() * 2.8, 0, TAU);
        x.fillStyle = `rgba(254,240,138,${0.35 + R() * 0.65})`; x.fill();
      }
      x.beginPath(); x.arc(PW * 0.82, PH * 0.24, 62, 0, TAU); x.fillStyle = '#fef9c3'; x.fill();
      x.beginPath(); x.arc(PW * 0.805, PH * 0.23, 56, 0, TAU); x.fillStyle = '#fef08a'; x.fill();
    }, 4, scale)],
    ['ground1', () => page(x => {
      grad(x, [[0, '#edd9b8'], [0.6, '#d9ba8c'], [1, '#c49d68']]);
      x.strokeStyle = 'rgba(146,64,14,0.18)'; x.lineWidth = 4;
      for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(0, PH * i / 6); x.lineTo(PW, PH * i / 6); x.stroke(); }
      x.strokeStyle = 'rgba(217,119,6,0.45)'; x.lineWidth = 10; x.strokeRect(24, 24, PW - 48, PH - 48);
      dots(x, 6, 95, ['#f59e0b', '#ef4444', '#ffffff'], 0, PH, 4, 8);
    }, 5, scale)],
    ['ground1night', () => page(x => {
      grad(x, [[0, '#1e293b'], [0.55, '#1e3a5f'], [1, '#172554']]);
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 12; c++) {
          if ((r + c) % 2 === 0) {
            x.fillStyle = 'rgba(255,255,255,0.035)';
            x.fillRect(PW * c / 12, PH * r / 8, PW / 12, PH / 8);
          }
        }
      }
      // Cozy crimson & gold rooftop picnic durrie mat in the center
      x.fillStyle = 'rgba(180,35,45,0.68)'; x.fillRect(PW * 0.25, PH * 0.30, PW * 0.50, PH * 0.52);
      x.strokeStyle = '#fbbf24'; x.lineWidth = 8; x.strokeRect(PW * 0.26, PH * 0.32, PW * 0.48, PH * 0.48);
      x.strokeStyle = 'rgba(253,224,71,0.48)'; x.lineWidth = 10; x.strokeRect(24, 24, PW - 48, PH - 48);
      dots(x, 7, 130, ['#fde047', '#38bdf8', '#fb7185', '#fef3c7'], 0, PH, 4, 8);
    }, 5, scale)],
    ['sky2', () => page(x => {
      grad(x, [[0, '#7c2d12'], [0.38, '#ea580c'], [0.80, '#fb923c'], [1, '#fde047']]);
      const g = x.createRadialGradient(PW * 0.54, PH * 0.72, 10, PW * 0.54, PH * 0.72, 680);
      g.addColorStop(0, 'rgba(254,240,138,0.95)'); g.addColorStop(0.5, 'rgba(251,146,60,0.45)'); g.addColorStop(1, 'rgba(234,88,12,0)');
      x.fillStyle = g; x.fillRect(0, 0, PW, PH);
      softClouds(x, 18, 'rgba(254,215,170,0.32)', 6, 0.14, 0.48);
      x.beginPath(); x.arc(PW * 0.54, PH * 0.68, 96, 0, TAU); x.fillStyle = '#fef08a'; x.fill();
    }, 6, scale)],
    ['ground2', () => page(x => {
      grad(x, [[0, '#d97706'], [0.28, '#f59e0b'], [0.35, '#1d4ed8'], [1, '#1e3a8a']]);
      // Ghat terrace stair lines along upper shore
      x.fillStyle = 'rgba(120,53,15,0.20)';
      for (const yOff of [0.10, 0.19, 0.27]) x.fillRect(0, PH * yOff, PW, 7);
      const g = x.createLinearGradient(0, PH * 0.35, 0, PH);
      g.addColorStop(0, 'rgba(253,224,71,0.62)'); g.addColorStop(1, 'rgba(251,146,60,0.06)');
      x.fillStyle = g; x.fillRect(PW * 0.35, PH * 0.35, PW * 0.38, PH * 0.65);
      const R = mulberry(31); x.strokeStyle = 'rgba(254,243,199,0.40)'; x.lineWidth = 6; x.lineCap = 'round';
      for (let i = 0; i < 75; i++) {
        const px = R() * PW, py = PH * (0.37 + R() * 0.58);
        x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 28, py - 12, px + 56, py); x.stroke();
      }
      dots(x, 33, 40, ['rgba(253,224,71,0.55)', 'rgba(251,146,60,0.45)'], PH * 0.40, PH, 5, 10);
    }, 7, scale)],
    ['sky3', () => page(x => {
      grad(x, [[0, '#070f2b'], [0.48, '#172554'], [0.82, '#831843'], [1, '#ea580c']]);
      const R = mulberry(41);
      for (let i = 0; i < 190; i++) {
        x.beginPath(); x.arc(R() * PW, R() * PH * 0.62, 0.8 + R() * 2.2, 0, TAU);
        x.fillStyle = `rgba(255,255,255,${0.25 + R() * 0.65})`; x.fill();
      }
      softClouds(x, 23, 'rgba(251,146,60,0.20)', 5, 0.58, 0.84);
      x.beginPath(); x.arc(PW * 0.16, PH * 0.22, 62, 0, TAU); x.fillStyle = 'rgba(224,242,254,0.22)'; x.fill();
      x.beginPath(); x.arc(PW * 0.16, PH * 0.22, 42, 0, TAU); x.fillStyle = '#e0f2fe'; x.fill();
    }, 8, scale)],
    ['sky3dawn', () => page(x => {
      grad(x, [[0, '#312e81'], [0.35, '#be185d'], [0.68, '#fb923c'], [1, '#fef08a']]);
      const g = x.createRadialGradient(PW * 0.5, PH * 0.78, 12, PW * 0.5, PH * 0.78, 760);
      g.addColorStop(0, 'rgba(254,249,195,0.92)'); g.addColorStop(0.5, 'rgba(251,146,60,0.45)'); g.addColorStop(1, 'rgba(190,24,93,0)');
      x.fillStyle = g; x.fillRect(0, 0, PW, PH);
      softClouds(x, 24, 'rgba(254,243,199,0.42)', 7, 0.25, 0.68);
    }, 8, scale)],
    ['ground3', () => page(x => {
      grad(x, [[0, '#1e293b'], [0.28, '#334155'], [0.35, '#0f766e'], [1, '#134e4a']]);
      x.fillStyle = 'rgba(148,163,184,0.18)';
      for (const yOff of [0.10, 0.19, 0.27]) x.fillRect(0, PH * yOff, PW, 7);
      const R = mulberry(42); x.strokeStyle = 'rgba(153,246,228,0.24)'; x.lineWidth = 5; x.lineCap = 'round';
      for (let i = 0; i < 60; i++) {
        const px = R() * PW, py = PH * (0.38 + R() * 0.55);
        x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 26, py - 10, px + 52, py); x.stroke();
      }
      dots(x, 42, 65, ['#99f6e4', '#fde047', '#f472b6'], PH * 0.36, PH, 4, 8);
    }, 9, scale)],
    ['ground3dawn', () => page(x => {
      grad(x, [[0, '#78350f'], [0.28, '#b45309'], [0.35, '#1d4ed8'], [1, '#0f766e']]);
      const g = x.createLinearGradient(0, PH * 0.34, 0, PH);
      g.addColorStop(0, 'rgba(254,240,138,0.72)'); g.addColorStop(0.5, 'rgba(251,146,60,0.34)'); g.addColorStop(1, 'rgba(251,146,60,0.06)');
      x.fillStyle = g; x.fillRect(PW * 0.32, PH * 0.34, PW * 0.36, PH * 0.66);
      const R = mulberry(43); x.strokeStyle = 'rgba(254,243,199,0.45)'; x.lineWidth = 6; x.lineCap = 'round';
      for (let i = 0; i < 65; i++) {
        const px = R() * PW, py = PH * (0.37 + R() * 0.58);
        x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 28, py - 10, px + 56, py); x.stroke();
      }
      dots(x, 43, 60, ['#fde047', '#fb923c', '#ffffff'], PH * 0.36, PH, 4, 8);
    }, 9, scale)],
    ['sky4thanks', () => page(x => {
      grad(x, [[0, '#fffbeb'], [0.42, '#fef3c7'], [0.78, '#fde68a'], [1, '#fed7aa']]);
      const g = x.createRadialGradient(PW * 0.5, PH * 0.44, 24, PW * 0.5, PH * 0.44, 780);
      g.addColorStop(0, 'rgba(255,255,255,0.88)'); g.addColorStop(0.55, 'rgba(253,224,71,0.28)'); g.addColorStop(1, 'rgba(251,146,60,0)');
      x.fillStyle = g; x.fillRect(0, 0, PW, PH);
      x.strokeStyle = '#d97706'; x.lineWidth = 7; x.strokeRect(48, 48, PW - 96, PH - 96);
      x.strokeStyle = 'rgba(217,119,6,0.45)'; x.lineWidth = 3; x.strokeRect(70, 70, PW - 140, PH - 140);
      dots(x, 49, 130, ['#fde047', '#fb7185', '#f59e0b', '#ffffff'], 0, PH, 4, 10);
    }, 12, scale)],
    ['ground4thanks', () => page(x => {
      grad(x, [[0, '#f5e6cf'], [0.55, '#edd3ae'], [1, '#dfb984']]);
      x.strokeStyle = '#d97706'; x.lineWidth = 7; x.strokeRect(48, 48, PW - 96, PH - 96);
      x.fillStyle = 'rgba(245,158,11,0.16)';
      x.fillRect(PW * 0.34, 48, PW * 0.32, PH - 96);
      dots(x, 50, 120, ['#f59e0b', '#fb7185', '#fde047', '#ffffff'], 0, PH, 4, 9);
    }, 13, scale)],
    ['sky4', () => page(x => {
      grad(x, [[0, '#4c0519'], [0.65, '#881337'], [1, '#be123c']]);
      x.strokeStyle = '#eab308'; x.lineWidth = 8; x.strokeRect(48, 48, PW - 96, PH - 96);
      x.strokeStyle = 'rgba(253,224,71,0.45)'; x.lineWidth = 3; x.strokeRect(72, 72, PW - 144, PH - 144);
      dots(x, 51, 185, ['#fde047', '#fda4af', '#fffbeb'], 0, PH, 4, 11);
    }, 10, scale)],
    ['ground4', () => page(x => {
      grad(x, [[0, '#881337'], [1, '#4c0519']]);
      x.strokeStyle = '#eab308'; x.lineWidth = 8; x.strokeRect(48, 48, PW - 96, PH - 96);
      x.fillStyle = 'rgba(250,204,21,0.14)';
      x.fillRect(PW * 0.34, 48, PW * 0.32, PH - 96);
      dots(x, 52, 130, ['#fde047', '#fda4af', '#f59e0b'], 0, PH, 5, 10);
    }, 11, scale)],
  ];
}

export function pages(scale = 1) {
  const P = {};
  for (const [k, build] of drawPageSpecs(scale)) P[k] = build();
  return P;
}

export async function pagesAsync(scale = 1, yieldFn) {
  const P = {};
  const specs = drawPageSpecs(scale);
  for (let i = 0; i < specs.length; i++) {
    const [k, build] = specs[i];
    const c = build();
    // Apply subtle real-book spine-gutter AO onto rendered page without altering fn signatures
    const cx = c.getContext('2d');
    const isSky = k.startsWith('sky');
    const ch = c.height, cw = c.width;
    const cg = cx.createLinearGradient(0, isSky ? ch * 0.88 : 0, 0, isSky ? ch : ch * 0.12);
    cg.addColorStop(isSky ? 0 : 1, 'rgba(36,18,6,0)');
    cg.addColorStop(isSky ? 1 : 0, 'rgba(36,18,6,0.19)');
    cx.fillStyle = cg;
    cx.fillRect(0, isSky ? ch * 0.88 : 0, cw, ch * 0.12);
    P[k] = c;
    if (yieldFn && i % 2 === 1) await yieldFn();
  }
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

export async function buildSetsAsync(book, photos, yieldFn) {
  const L = [];
  const S = book.stage, K = book.sky;
  const ex = {};
  const dz = z => (0.28 - z) * 0.65;

  // ===== SPREAD 0: Nahay-Khay Courtyard (Banana Stalks, Hanging Doves, Train, Dadi & Kalash) =====
  const s0 = 0;
  popper(L, s0, S, A.courtyardArch(0.18, 0.13), -0.08, 0, 0.024, { d: dz(0.024) });
  popper(L, s0, S, A.bananaTreeProp(0.095, 1), -0.195, 0, 0.025, { d: dz(0.025), sway: 0.02 });
  popper(L, s0, S, A.bananaTreeProp(0.092, -1), 0.195, 0, 0.026, { d: dz(0.026), sway: 0.02 });
  if (photos.nahay_prep) popper(L, s0, S, A.photoCard(photos.nahay_prep, 'Day 1 Prep', 0.072, { seed: 2 }), -0.172, 0, 0.058, { d: dz(0.058), ry: 0.16 });
  if (photos.dadi) popper(L, s0, S, A.photoCard(photos.dadi, 'Dadi', 0.064, { seed: 13 }), 0.025, 0, 0.042, { d: dz(0.042), ry: -0.05 });
  if (photos.arrival_stairs) popper(L, s0, S, A.photoCard(photos.arrival_stairs, 'Arrival Gang', 0.082, { seed: 1 }), 0.125, 0, 0.048, { d: dz(0.048), ry: -0.14 });
  ex.train = popper(L, s0, S, A.steamTrain(0.14), -0.10, 0, 0.092, { d: dz(0.092) });
  popper(L, s0, S, A.suitcase(0.038), -0.125, 0, 0.165, { d: dz(0.165), ry: 0.12 });
  popper(L, s0, S, A.kalashProp(0.036), -0.015, 0, 0.125, { d: dz(0.125) });
  popper(L, s0, S, A.signBoard(0.082, 0.048, 'AURANGABAD', 'नहाय-खाय', '#fef3c7'), 0.125, 0, 0.185, { d: dz(0.185), ry: -0.18, dir: 1 });
  ex.s0Birds = [];
  for (const [bx, by, mir, ph] of [[-0.145, 0.215, 1, 0], [0.140, 0.232, -1, 1.8]]) {
    const g = new THREE.Group();
    g.add(cutMesh(A.paperBird(0.028, mir)));
    const th = thread(0.12); th.position.set(0, 0, -0.0004); g.add(th);
    g.position.set(bx, by, 0.032); K.add(g);
    ex.s0Birds.push({ g, y: by, ph });
  }
  if (yieldFn) await yieldFn();

  // ===== SPREAD 1A: Kharna Clock & Nanaji + Nihit + Retro Scooter (folds cleanly by t=12.16) =====
  const s1 = 1;
  ex.clock = popper(L, s1, S, A.alarmClock(0.044, 1.35), 0.00, 0, 0.045, { d: 0.15, tEnd: 11.78 });
  if (photos.babaji) popper(L, s1, S, A.photoCard(photos.babaji, 'Punctual Nanaji', 0.086, { seed: 3, tape: '#ef4444' }), -0.135, 0, 0.052, { d: 0.12, ry: 0.15, tEnd: 11.78 });
  if (photos.kharna_nihit) popper(L, s1, S, A.photoCard(photos.kharna_nihit, 'Nihit & Family', 0.072, { seed: 14, tape: '#f59e0b' }), 0.138, 0, 0.052, { d: 0.18, ry: -0.14, tEnd: 11.78 });
  popper(L, s1, S, A.scooterProp(0.058), -0.145, 0, 0.160, { d: 0.22, tEnd: 11.78, ry: 0.12, dir: 1 });
  popper(L, s1, S, A.signBoard(0.072, 0.040, 'WE WERE LATE!', 'खरना • Chaos #1', '#fee2e2', { textCol: '#991b1b' }), 0.142, 0, 0.155, { d: 0.25, tEnd: 11.78, dir: 1 });
  { const g = new THREE.Group(); g.add(cutMesh(A.stormCloud(0.072))); const th = thread(0.16); th.position.set(0, 0, -0.0004); g.add(th); g.position.set(-0.02, 0.21, 0.04); K.add(g); ex.storm = g; }

  // ===== SPREAD 1B: Rooftop Pizza Party & Midnight Concert (zero louver/label overlaps) =====
  popper(L, s1, S, A.rooftopWallProp(0.37, 0.090), 0.0, 0, 0.036, { tStart: 12.62 });
  if (photos.kharna_stairs) popper(L, s1, S, A.photoCard(photos.kharna_stairs, "Madam Phua's", 0.080, { seed: 4, tape: '#38bdf8' }), -0.126, 0, 0.056, { tStart: 12.64, ry: 0.14 });
  if (photos.kharna_night) popper(L, s1, S, A.photoCard(photos.kharna_night, 'Rooftop Night', 0.086, { seed: 5, tape: '#facc15' }), 0.128, 0, 0.062, { tStart: 12.68, ry: -0.14 });
  ex.pizza = popper(L, s1, S, A.pizzaBox(0.076), 0.008, 0, 0.095, { tStart: 12.72 });
  ex.speaker = popper(L, s1, S, A.speakerAmp(0.036), -0.145, 0, 0.184, { tStart: 12.76, ry: 0.18, dir: 1 });
  ex.guitar = popper(L, s1, S, A.rooftopGuitar(0.038), -0.194, 0, 0.162, { tStart: 12.80, ry: 0.26, dir: 1 });
  popper(L, s1, S, A.signBoard(0.076, 0.042, 'PIZZA RESCUE!', 'Captain Mohan', '#e0e7ff', { textCol: '#1e1b4b' }), 0.142, 0, 0.184, { tStart: 12.84, ry: -0.18, dir: 1 });
  ex.slats = [];
  ex.fairy = [];
  for (const [yy, sd] of [[0.178, 1], [0.142, 2]]) {
    const g = new THREE.Group(); g.add(cutMesh(A.fairyString(0.36, sd)));
    const t1 = thread(0.14), t2 = thread(0.14); t1.position.set(-0.16, 0, -0.0004); t2.position.set(0.16, 0, -0.0004); g.add(t1, t2);
    g.position.set(0, yy, 0.042); K.add(g); ex.fairy.push({ g, y: yy, ph: sd * 2 });
  }
  if (yieldFn) await yieldFn();

  // ===== SPREAD 2: Sandhya Arghya (River Diya Boat, Sugarcane, Brass Soop & Glowing Diyas) =====
  const s2 = 2;
  popper(L, s2, S, A.sugarcaneArch(0.125, 1), -0.18, 0, 0.025, { d: 0.05, sway: 0.02 });
  popper(L, s2, S, A.sugarcaneArch(0.125, -1), 0.18, 0, 0.025, { d: 0.05, sway: 0.02 });
  if (photos.thekua_prep) popper(L, s2, S, A.photoCard(photos.thekua_prep, 'Thekua Prasad', 0.070, { seed: 6, tape: '#f59e0b' }), -0.12, 0, 0.042, { d: 0.12, ry: 0.14 });
  popper(L, s2, S, A.brassSoop(0.068), -0.025, 0, 0.068, { d: 0.18 });
  popper(L, s2, S, A.diyaRow(0.050), -0.025, 0, 0.185, { d: 0.22, dir: 1 });
  popper(L, s2, S, A.diyaRow(0.050), 0.115, 0, 0.185, { d: 0.24, dir: 1 });
  popper(L, s2, S, A.bathroomDoor(0.048, 0.082), -0.175, 0, 0.145, { d: 0.26, ry: 0.16, dir: 1 });
  ex.s2Boat = popper(L, s2, S, A.floatingDiyaBoat(0.044), -0.095, 0, 0.215, { d: 0.28, dir: 1 });
  if (photos.sandhya_daura) popper(L, s2, S, A.photoCard(photos.sandhya_daura, 'Daura & Queens', 0.078, { seed: 7, tape: '#ea580c' }), 0.065, 0, 0.045, { d: 0.14, ry: -0.06 });
  if (photos.sandhya_vratis) popper(L, s2, S, A.photoCard(photos.sandhya_vratis, 'संध्या अर्घ्य', 0.068, { seed: 8, tape: '#facc15' }), 0.165, 0, 0.075, { d: 0.22, ry: -0.18 });
  ex.sWaves = [];
  for (let k = 0; k < 3; k++) {
    ex.sWaves.push(popper(L, s2, S, A.waveStrip(0.42, 0.011 + k * 0.002, ['#fdba74', '#fb923c', '#38bdf8'][k], ['#ea580c', '#c2410c', '#1d4ed8'][k], 40 + k, 12), 0.02, 0, 0.095 + k * 0.038, { d: 0.2 + k * 0.04, dir: 1 }));
  }
  if (yieldFn) await yieldFn();

  // ===== SPREAD 3: Usha Arghya (Misty Temple Ghat, Folding Chair, Ice Bath, Fireworks & Dawn Sun) =====
  const s3 = 3;
  popper(L, s3, S, A.ghatHorizonProp(0.38, 0.095), 0.0, 0, 0.025, { d: 0.06 });
  popper(L, s3, S, A.sugarcaneArch(0.13, 1), -0.184, 0, 0.028, { d: 0.05, sway: 0.02 });
  popper(L, s3, S, A.sugarcaneArch(0.13, -1), 0.184, 0, 0.028, { d: 0.05, sway: 0.02 });
  if (photos.usha_arches) popper(L, s3, S, A.photoCard(photos.usha_arches, '2 AM Ghat', 0.074, { seed: 9, tape: '#38bdf8' }), -0.128, 0, 0.054, { d: 0.12, ry: 0.14 });
  if (photos.usha_sunrise) popper(L, s3, S, A.photoCard(photos.usha_sunrise, 'First Rays', 0.086, { seed: 10, tape: '#fb7185' }), 0.044, 0, 0.052, { d: 0.16, ry: -0.04 });
  if (photos.usha_family) popper(L, s3, S, A.photoCard(photos.usha_family, 'Final Arghya', 0.070, { seed: 15, tape: '#facc15' }), 0.156, 0, 0.072, { d: 0.22, ry: -0.18 });
  popper(L, s3, S, A.signBoard(0.064, 0.038, '2:00 AM!', 'उषा अर्घ्य', '#dbeafe', { textCol: '#1e3a8a' }), -0.192, 0, 0.118, { d: 0.18, ry: 0.22, dir: 1 });
  popper(L, s3, S, A.foldingChairProp(0.044), -0.156, 0, 0.204, { d: 0.21, ry: 0.22, dir: 1 });
  ex.bucket = popper(L, s3, S, A.coldBucketProp(0.040), -0.104, 0, 0.200, { d: 0.23, ry: 0.12, dir: 1 });
  popper(L, s3, S, A.diyaRow(0.050), -0.015, 0, 0.202, { d: 0.25, dir: 1 });
  popper(L, s3, S, A.rocketConeProp(0.038), 0.182, 0, 0.194, { d: 0.24, ry: -0.18, dir: 1 });

  ex.fw = [];
  for (const [fx, fy, fz, c1, c2, sd] of [
    [-0.105, 0.148, 0.045, '#fde047', '#fb7185', 1],
    [0.005, 0.166, 0.038, '#38bdf8', '#fde047', 2],
    [0.115, 0.144, 0.048, '#fb923c', '#f472b6', 3],
  ]) {
    const g = new THREE.Group(); g.add(cutMesh(A.fireworkCard(0.038, c1, c2, sd)));
    g.position.set(fx, fy, fz); S.add(g); ex.fw.push({ g, fy, ph: sd });
  }
  { const g = new THREE.Group(); g.add(cutMesh(A.sunOnStick(0.038, 0.042))); g.position.set(0.0, 0.004, 0.016); S.add(g); ex.sun = g; }
  if (yieldFn) await yieldFn();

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
  const n = 8, w = (BW - 0.006) / n, h = BD - 0.024;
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
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, envMapIntensity: 0.25, side }));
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
