// Chhath 2026 Cut-Paper Art: Canvas2D drawings with dark-brown ink, crescent shading, off-white borders & paper grain
import { mulberry, TAU, clamp, lerp } from './lib.js';
import { cv, finishCut, sh, blob, smoothClosed, smoothOpen, crescent, INK, rr } from './paper.js';

export const PPM = 5200; // canonical drawing scale (pixels per metre)
let artScale = 0.85;
export function setArtScale(s) {
  artScale = clamp(s, 0.35, 1.0);
}
const LW = 9, LW2 = 5;

export function cut(wm, hm, draw, o = {}) {
  const s = o.scale ?? artScale;
  const rawPad = o.pad ?? 28;
  const pad = Math.round(rawPad * s);
  const ppm = PPM * s;
  const cw = Math.round(wm * ppm) + pad * 2;
  const ch = Math.round(hm * ppm) + pad * 2;
  const c = cv(cw, ch), x = c.getContext('2d');
  x.save();
  x.scale(s, s);
  x.translate(rawPad, rawPad);
  draw(x, wm * PPM, hm * PPM);
  x.restore();
  const fin = o.raw ? c : finishCut(c, Math.max(4, Math.round((o.border ?? 14) * s)), o);
  return {
    c: fin,
    w: fin.width / ppm,
    h: fin.height / ppm,
    ax: o.ax ?? 0.5,
    ay: o.ay ?? (1 - pad / fin.height),
    pad,
  };
}

// Mount a real EXIF-normalized family JPEG inside a Polaroid cut-paper prop with washi tape and crisp label
export function photoCard(img, label, wm, o = {}) {
  const borderRatio = o.borderRatio ?? 0.08;
  const labelH = label ? 0.24 : 0.09;
  const rawAspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const cardAspect = clamp(rawAspect, 0.72, 1.18);
  const hm = wm * cardAspect * (1 + labelH * 0.45) + wm * 0.06;
  const tapeCols = ['#ef4444', '#f59e0b', '#0d9488', '#ec4899'];
  const tapeCol = o.tape || tapeCols[(o.seed || 1) % tapeCols.length];
  const card = cut(wm, hm, (x, w, h) => {
    const padX = w * borderRatio, padTop = w * borderRatio, padBot = h * (label ? 0.21 : 0.09);
    rr(x, 0, 14, w, h - 14, 18);
    sh(x, o.goldFrame ? '#fffbeb' : '#fcf8ed', LW, o.goldFrame ? '#b45309' : INK);
    if (o.goldFrame) {
      rr(x, 10, 24, w - 20, h - 34, 14);
      sh(x, null, 5, '#eab308');
    }
    const pw = w - padX * 2, ph = h - 14 - padTop - padBot;
    x.save();
    rr(x, padX, 14 + padTop, pw, ph, 6);
    x.clip();
    const ir = img.naturalWidth / img.naturalHeight, br = pw / ph;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh2 = img.naturalHeight;
    if (ir > br) { sw = sh2 * br; sx = (img.naturalWidth - sw) * 0.5; }
    else { sh2 = sw / br; sy = (img.naturalHeight - sh2) * 0.22; } // bias top-center so faces stay framed!
    x.drawImage(img, sx, sy, sw, sh2, padX, 14 + padTop, pw, ph);
    x.restore();
    rr(x, padX, 14 + padTop, pw, ph, 6);
    sh(x, null, 4, '#b8a898');
    if (label) {
      x.fillStyle = INK;
      x.font = `700 ${Math.round(w * 0.092)}px Fredoka, "Baloo 2"`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(label, w * 0.5, h - padBot * 0.45);
    }
    x.save();
    x.translate(w * 0.5, 16);
    x.rotate(((o.seed || 1) % 2 === 0 ? 1 : -1) * 0.06);
    x.globalAlpha = 0.88;
    rr(x, -w * 0.18, -14, w * 0.36, 30, 5);
    sh(x, tapeCol, 4, INK);
    x.restore();
  }, { border: o.cutBorder ?? 12, scale: o.scale ?? Math.max(artScale, 1.05), ...o });
  card.photoSource = img;
  card.photoLabel = label;
  return card;
}

// Standing cut-paper archway / signboard
export function signBoard(wm, hm, topText, subText, col = '#fef3c7', o = {}) {
  return cut(wm, hm, (x, w, h) => {
    const pw = w * 0.06;
    rr(x, w * 0.24 - pw / 2, h * 0.52, pw, h * 0.48, 8); sh(x, '#8a5a34', LW2);
    rr(x, w * 0.76 - pw / 2, h * 0.52, pw, h * 0.48, 8); sh(x, '#8a5a34', LW2);
    rr(x, 4, 4, w - 8, h * 0.62, 22);
    sh(x, col, LW);
    x.strokeStyle = o.accent || '#d97706'; x.lineWidth = 4;
    rr(x, 16, 16, w - 32, h * 0.62 - 24, 16); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = o.textCol || INK;
    x.font = `${Math.round(h * 0.24)}px "Lilita One"`;
    x.fillText(topText, w * 0.5, h * (subText ? 0.24 : 0.33));
    if (subText) {
      x.font = `700 ${Math.round(h * 0.14)}px Fredoka, "Baloo 2"`;
      x.fillStyle = o.subCol || '#9a3412';
      x.fillText(subText, w * 0.5, h * 0.45);
    }
  }, o);
}

// Stylized blue & saffron cut-paper express train (Opening arrival)
export function steamTrain(wm = 0.14) {
  const hm = wm * 0.48;
  return cut(wm, hm, (x, w, h) => {
    // Steam clouds trailing back
    for (const [cx, cy, r, sd] of [[w * 0.14, h * 0.26, 28, 1], [w * 0.24, h * 0.16, 36, 2], [w * 0.35, h * 0.21, 22, 3]]) {
      blob(x, cx, cy, r, r * 0.72, 0.08, sd);
      sh(x, '#ffffff', LW2);
    }
    // Engine boiler & cab
    rr(x, w * 0.25, h * 0.34, w * 0.54, h * 0.44, 16); sh(x, '#1d4ed8', LW);
    rr(x, w * 0.08, h * 0.40, w * 0.17, h * 0.38, 12); sh(x, '#f59e0b', LW);
    rr(x, w * 0.11, h * 0.45, w * 0.10, h * 0.14, 6); sh(x, '#fffbeb', 4);
    // Yellow stripe & nose
    x.fillStyle = '#facc15'; x.fillRect(w * 0.26, h * 0.54, w * 0.52, h * 0.08);
    // Chimney
    rr(x, w * 0.62, h * 0.16, w * 0.09, h * 0.20, 6); sh(x, '#374151', LW2);
    // Front headlight
    x.beginPath(); x.arc(w * 0.78, h * 0.54, 18, 0, TAU); sh(x, '#fef08a', LW2);
    // Wheels
    for (const wx of [0.16, 0.36, 0.56, 0.72]) {
      x.beginPath(); x.arc(w * wx, h * 0.84, h * 0.13, 0, TAU); sh(x, '#475569', LW);
      x.beginPath(); x.arc(w * wx, h * 0.84, h * 0.05, 0, TAU); sh(x, '#fbbf24', 3);
    }
  });
}

// Brown leather suitcase pop-up prop
export function suitcase(wm = 0.036) {
  const hm = wm * 0.82;
  return cut(wm, hm, (x, w, h) => {
    rr(x, w * 0.34, 6, w * 0.32, h * 0.22, 8); sh(x, null, LW, INK);
    const body = () => rr(x, 6, h * 0.18, w - 12, h * 0.78, 14);
    crescent(x, body, '#78350f', 12, 10, '#b45309'); body(); sh(x, null, LW);
    for (const sx of [w * 0.28, w * 0.72]) {
      rr(x, sx - 6, h * 0.18, 12, h * 0.78, 4); sh(x, '#d97706', 4);
    }
    x.save(); x.translate(w * 0.5, h * 0.58); x.rotate(-0.15);
    rr(x, -26, -15, 52, 30, 6); sh(x, '#fef08a', 3);
    x.fillStyle = '#b91c1c'; x.font = 'bold 17px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('2026', 0, 1);
    x.restore();
  });
}

// Aurangabad home courtyard gate + veranda columns
export function courtyardArch(wm = 0.18, hm = 0.135) {
  return cut(wm, hm, (x, w, h) => {
    const main = () => rr(x, 12, 18, w - 24, h - 18, 20);
    crescent(x, main, '#e7c9a1', 26, 20, '#f8ebd2'); main(); sh(x, null, LW);
    // Painted terrace parapet & scalloped arch
    rr(x, 6, 6, w - 12, 34, 10); sh(x, '#c2410c', LW);
    // Warm sunlit teal staircase door opening
    x.beginPath();
    x.moveTo(w * 0.28, h);
    x.lineTo(w * 0.28, h * 0.42);
    x.quadraticCurveTo(w * 0.5, h * 0.22, w * 0.72, h * 0.42);
    x.lineTo(w * 0.72, h);
    x.closePath();
    sh(x, '#1e3a5f', LW);
    // Interior staircase treads peeking inside
    for (let i = 0; i < 6; i++) {
      const sy = h * (0.50 + i * 0.08);
      rr(x, w * (0.31 + i * 0.03), sy, w * (0.38 - i * 0.05), 14, 4);
      sh(x, '#60a5fa', 3);
    }
    // Marigold toran garland across lintel
    for (let i = 0; i < 11; i++) {
      const mx = lerp(w * 0.22, w * 0.78, i / 10), my = h * 0.25 + Math.sin(i / 10 * Math.PI) * 28;
      blob(x, mx, my, 15, 15, 0.08, 10 + i); sh(x, i % 2 ? '#f59e0b' : '#f97316', 4);
    }
  });
}

// Kharna giant scolding alarm clock (Chaotic Nanaji)
export function alarmClock(rm = 0.048, minuteAngle = 1.4) {
  const wm = rm * 2.3, hm = rm * 2.5;
  return cut(wm, hm, (x, w, h) => {
    const cx = w * 0.5, cy = h * 0.54, r = rm * PPM;
    // Bells on top
    for (const s of [-1, 1]) {
      x.save(); x.translate(cx + s * r * 0.65, cy - r * 0.78); x.rotate(s * 0.5);
      blob(x, 0, 0, r * 0.34, r * 0.22, 0.04, s + 5); sh(x, '#f59e0b', LW);
      x.restore();
    }
    // Clock housing
    const f = () => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); };
    crescent(x, f, '#b91c1c', 18, 18, '#ef4444'); f(); sh(x, null, LW + 2);
    x.beginPath(); x.arc(cx, cy, r * 0.80, 0, TAU); sh(x, '#fffbeb', LW2);
    // Tick marks
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * r * 0.63, cy + Math.sin(a) * r * 0.63);
      x.lineTo(cx + Math.cos(a) * r * 0.74, cy + Math.sin(a) * r * 0.74);
      x.lineWidth = i % 3 === 0 ? 8 : 4; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke();
    }
    // Hands
    x.strokeStyle = '#dc2626'; x.lineWidth = 10;
    x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(-0.6) * r * 0.45, cy + Math.sin(-0.6) * r * 0.45); x.stroke();
    x.strokeStyle = INK; x.lineWidth = 7;
    x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(minuteAngle) * r * 0.64, cy + Math.sin(minuteAngle) * r * 0.64); x.stroke();
    x.beginPath(); x.arc(cx, cy, 13, 0, TAU); sh(x, '#f59e0b', 4);
  });
}

// Red comic thundercloud above clock
export function stormCloud(wm = 0.068) {
  const hm = wm * 0.62;
  return cut(wm, hm, (x, w, h) => {
    const p = () => {
      x.beginPath();
      x.arc(w * 0.30, h * 0.48, w * 0.22, 0, TAU);
      x.arc(w * 0.50, h * 0.34, w * 0.26, 0, TAU);
      x.arc(w * 0.72, h * 0.48, w * 0.21, 0, TAU);
    };
    crescent(x, p, '#7f1d1d', 14, 14, '#dc2626'); p(); sh(x, null, LW);
    x.beginPath();
    x.moveTo(w * 0.48, h * 0.52); x.lineTo(w * 0.38, h * 0.74); x.lineTo(w * 0.52, h * 0.74); x.lineTo(w * 0.42, h * 0.96);
    x.lineTo(w * 0.62, h * 0.68); x.lineTo(w * 0.48, h * 0.68); x.closePath();
    sh(x, '#facc15', LW2);
  }, { ay: 0.5 });
}

// Rooftop Pizza Box & Captain America cut-paper shield
export function pizzaBox(wm = 0.072) {
  const hm = wm * 0.72;
  return cut(wm, hm, (x, w, h) => {
    rr(x, 8, h * 0.45, w - 16, h * 0.50, 12); sh(x, '#fef3c7', LW);
    // Open pizza pie inside
    x.beginPath(); x.ellipse(w * 0.5, h * 0.64, w * 0.36, h * 0.24, 0, 0, TAU); sh(x, '#f59e0b', LW2);
    x.beginPath(); x.ellipse(w * 0.5, h * 0.64, w * 0.30, h * 0.19, 0, 0, TAU); sh(x, '#fde047', 3);
    // Peppy red slices & warm melted golden cheese
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      x.beginPath(); x.moveTo(w * 0.5, h * 0.64);
      x.lineTo(w * 0.5 + Math.cos(a) * w * 0.30, h * 0.64 + Math.sin(a) * h * 0.19);
      x.strokeStyle = INK; x.lineWidth = 3; x.stroke();
    }
    for (const [px, py] of [[0.42, 0.58], [0.58, 0.60], [0.50, 0.72], [0.36, 0.66], [0.64, 0.68]]) {
      x.beginPath(); x.arc(w * px, h * py, 10, 0, TAU); sh(x, '#dc2626', 3);
    }
    // Tilted crimson-and-cream box lid
    x.save(); x.translate(w * 0.5, h * 0.45);
    rr(x, -w * 0.44, -h * 0.42, w * 0.88, h * 0.40, 10); sh(x, '#ffffff', LW);
    rr(x, -w * 0.39, -h * 0.36, w * 0.78, h * 0.28, 7); sh(x, '#fef2f2', 3, '#dc2626');
    x.fillStyle = '#b91c1c'; x.font = `bold ${Math.round(h * 0.15)}px "Lilita One"`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('PIZZA PARTY!', 0, -h * 0.22);
    x.restore();
  });
}

export function fairyString(wm = 0.38, seed = 4) {
  const hm = wm * 0.16;
  return cut(wm, hm, (x, w, h) => {
    x.beginPath();
    x.moveTo(8, h * 0.14);
    x.quadraticCurveTo(w * 0.5, h * 0.85, w - 8, h * 0.14);
    x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
    const cols = ['#facc15', '#fb7185', '#38bdf8', '#4ade80', '#f97316'];
    for (let i = 1; i < 10; i++) {
      const u = i / 10, bx = lerp(8, w - 8, u);
      const by = (1 - u) * (1 - u) * h * 0.14 + 2 * (1 - u) * u * h * 0.85 + u * u * h * 0.14;
      x.beginPath(); x.ellipse(bx, by + 22, 16, 22, 0, 0, TAU);
      sh(x, cols[(i + seed) % cols.length], 5);
    }
  }, { border: 10, ay: 0.85 });
}

// Sandhya Bathroom door with "2 BATHROOMS!" card
export function bathroomDoor(wm = 0.048, hm = 0.088) {
  return cut(wm, hm, (x, w, h) => {
    rr(x, 4, 4, w - 8, h - 4, 12); sh(x, '#9a5b32', LW);
    rr(x, 18, 22, w - 36, h * 0.38, 8); sh(x, '#7c4322', 4);
    x.beginPath(); x.arc(w * 0.78, h * 0.56, 12, 0, TAU); sh(x, '#fbbf24', 4);
    x.save(); x.translate(w * 0.5, h * 0.38); x.rotate(-0.08);
    rr(x, -w * 0.42, -28, w * 0.84, 56, 8); sh(x, '#fef08a', 5);
    x.fillStyle = '#b91c1c'; x.font = `bold ${Math.round(w * 0.16)}px "Lilita One"`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('LINE x12!', 0, 0);
    x.restore();
  });
}

// Arched green cut-paper sugarcane bundles for the Chhath Ghat
export function sugarcaneArch(hm = 0.125, mirror = 1) {
  const wm = hm * 0.68;
  return cut(wm, hm, (x, w, h) => {
    x.save();
    if (mirror < 0) { x.translate(w, 0); x.scale(-1, 1); }
    for (let k = 0; k < 2; k++) {
      x.beginPath();
      const bx = w * (0.24 + k * 0.14);
      x.moveTo(bx, h);
      x.quadraticCurveTo(w * (0.28 + k * 0.12), h * 0.36, w * (0.86 - k * 0.12), h * (0.06 + k * 0.08));
      x.lineWidth = 22 - k * 4; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke();
      x.lineWidth = 14 - k * 4; x.strokeStyle = k ? '#16a34a' : '#22c55e'; x.stroke();
      // Leaf ribbons at top
      const tx = w * (0.86 - k * 0.12), ty = h * (0.06 + k * 0.08);
      for (const a of [-0.5, 0.2, 0.8]) {
        x.beginPath(); x.moveTo(tx, ty);
        x.quadraticCurveTo(tx - 48, ty + Math.sin(a) * 45, tx - 80, ty + 25 + a * 35);
        x.lineWidth = 10; x.strokeStyle = INK; x.stroke();
        x.lineWidth = 5; x.strokeStyle = '#4ade80'; x.stroke();
      }
    }
    x.restore();
  });
}

// Sacred Chhath Brass Soop + Golden Thekua Prasad Pyramid
export function brassSoop(wm = 0.082) {
  const hm = wm * 0.62;
  return cut(wm, hm, (x, w, h) => {
    // Stacked golden thekuas, coconuts & bananas peeking above tray
    for (const [cx, cy, rx, ry, col] of [
      [0.34, 0.44, 0.14, 0.18, '#9a3412'], // coconut
      [0.64, 0.40, 0.16, 0.10, '#facc15'], // banana bunch
      [0.48, 0.48, 0.12, 0.11, '#d97706'], // thekua 1
      [0.54, 0.36, 0.12, 0.11, '#b45309'], // thekua 2
    ]) {
      blob(x, w * cx, h * cy, w * rx, h * ry, 0.06, Math.round(cx * 30));
      sh(x, col, LW2);
    }
    // Woven bamboo/brass oval basket base
    const base = () => {
      x.beginPath();
      x.moveTo(w * 0.08, h * 0.56);
      x.quadraticCurveTo(w * 0.5, h * 1.05, w * 0.92, h * 0.56);
      x.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.08, h * 0.56);
      x.closePath();
    };
    crescent(x, base, '#a16207', 16, 12, '#eab308'); base(); sh(x, null, LW);
    // Glowing earthen diya tucked in front
    x.beginPath(); x.ellipse(w * 0.5, h * 0.72, 26, 12, 0, 0, TAU); sh(x, '#b45309', 4);
    x.beginPath(); x.moveTo(w * 0.5, h * 0.48); x.quadraticCurveTo(w * 0.55, h * 0.64, w * 0.5, h * 0.70);
    x.quadraticCurveTo(w * 0.45, h * 0.64, w * 0.5, h * 0.48); sh(x, '#fef08a', 3);
  });
}

// Scalloped river wave strip (sandhya saffron or usha dawn)
export function waveStrip(wm, hm, col, dark, seed = 1, n = 12) {
  return cut(wm, hm, (x, w, h) => {
    const step = w / n;
    const p = () => {
      x.beginPath(); x.moveTo(0, h); x.lineTo(0, h * 0.42);
      for (let i = 0; i < n; i++) {
        x.quadraticCurveTo(i * step + step * 0.35, -h * 0.05, (i + 0.5) * step, h * 0.35);
        x.quadraticCurveTo(i * step + step * 0.78, h * 0.58, (i + 1) * step, h * 0.38);
      }
      x.lineTo(w, h); x.closePath();
    };
    crescent(x, p, dark, 0, -h * 0.3, col); p(); sh(x, null, LW2);
  }, { border: 12 });
}

// 2:00 AM Bomb Squad firework flower burst on a stick / card
export function fireworkCard(rm = 0.044, col1 = '#facc15', col2 = '#f43f5e', seed = 1) {
  return cut(rm * 2.1, rm * 2.1, (x, w, h) => {
    const cx = w * 0.5, cy = h * 0.5, R = mulberry(seed), rays = 14;
    for (let i = 0; i < rays; i++) {
      const a = i / rays * TAU + R() * 0.18;
      const r2 = rm * PPM * (0.72 + R() * 0.25);
      x.beginPath(); x.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
      x.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      x.lineWidth = 14; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke();
      x.lineWidth = 7; x.strokeStyle = i % 2 ? col1 : col2; x.stroke();
      x.beginPath(); x.arc(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2, 11, 0, TAU);
      sh(x, i % 2 ? col2 : '#ffffff', 4);
    }
    x.beginPath(); x.arc(cx, cy, 24, 0, TAU); sh(x, '#ffffff', 6);
  }, { ay: 0.5 });
}

// Rising sun on a collapsible horizon pull-stick (Usha Dawn, pivot at bottom edge so it never pokes below book!)
export function sunOnStick(rm = 0.036, stickH = 0.042) {
  return cut(rm * 2.3, rm * 2 + stickH, (x, w, h) => {
    const cx = w * 0.5, cy = rm * PPM + 10;
    rr(x, cx - 10, cy, 20, stickH * PPM, 8); sh(x, '#9a683a', LW2);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * rm * PPM * 0.74, cy + Math.sin(a) * rm * PPM * 0.74);
      x.lineTo(cx + Math.cos(a) * rm * PPM * 1.12, cy + Math.sin(a) * rm * PPM * 1.12);
      x.lineWidth = 14; x.strokeStyle = '#fb923c'; x.lineCap = 'round'; x.stroke();
    }
    blob(x, cx, cy, rm * PPM * 0.80, rm * PPM * 0.80, 0.02, 77);
    sh(x, '#fde047', LW);
    blob(x, cx, cy, rm * PPM * 0.54, rm * PPM * 0.54, 0.02, 78);
    sh(x, '#fef9c3', 0);
  });
}

// Toblerone triangular prism chocolate bar cutout (Nihit's babysitting treat!)
export function tobleroneProp(wm = 0.056) {
  const hm = wm * 0.44;
  return cut(wm, hm, (x, w, h) => {
    const bar = () => {
      x.beginPath();
      x.moveTo(10, h - 10); x.lineTo(w * 0.72, h - 10);
      x.lineTo(w * 0.92, h * 0.65); x.lineTo(w * 0.45, 16);
      x.lineTo(w * 0.16, 16); x.closePath();
    };
    bar(); sh(x, '#facc15', LW);
    // Gold front triangle face
    x.beginPath(); x.moveTo(w * 0.72, h - 10); x.lineTo(w * 0.92, h * 0.65); x.lineTo(w * 0.80, h * 0.34); x.closePath();
    sh(x, '#b45309', LW2);
    // Bold crimson brand stripe
    x.save(); x.translate(w * 0.42, h * 0.52); x.rotate(-0.08);
    x.fillStyle = '#b91c1c'; x.font = `bold ${Math.round(h * 0.28)}px "Lilita One"`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('TOBLERONE', 0, 0);
    x.restore();
  });
}

// Ornate Sculpted Golden Velvet Shaadi Ring Box with Sparkling Faceted Diamond (Next Grand Meet Up)
export function shaadiRing(rm = 0.048) {
  const wm = rm * 2.4, hm = rm * 2.8;
  return cut(wm, hm, (x, w, h) => {
    const cx = w * 0.5, cy = h * 0.59, r = rm * PPM * 0.65;
    // Double velvet plaque with royal gold corner filigree
    rr(x, 12, 22, w - 24, h - 30, 34); sh(x, '#fffbeb', LW, '#92400e');
    rr(x, 26, 36, w - 52, h - 58, 24); sh(x, '#881337', 7, '#eab308');
    rr(x, 38, 48, w - 76, h - 82, 16); sh(x, null, 3, '#fde047');

    // Subtle starburst rays behind diamond jewel
    const dy = cy - r - 12;
    x.save();
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI - Math.PI * 0.5;
      x.beginPath();
      x.moveTo(cx + Math.cos(ang) * 32, dy - 16 + Math.sin(ang) * 32);
      x.lineTo(cx + Math.cos(ang) * 72, dy - 16 + Math.sin(ang) * 72);
      x.lineWidth = 5; x.strokeStyle = 'rgba(253,224,71,0.75)'; x.lineCap = 'round'; x.stroke();
    }
    x.restore();

    // Gold wedding band with warm inner glow
    x.beginPath(); x.arc(cx, cy, r, 0, TAU);
    x.lineWidth = 32; x.strokeStyle = INK; x.stroke();
    x.lineWidth = 20; x.strokeStyle = '#facc15'; x.stroke();
    x.beginPath(); x.arc(cx, cy, r - 3, Math.PI * 1.15, Math.PI * 1.75);
    x.lineWidth = 5; x.strokeStyle = '#fef9c3'; x.lineCap = 'round'; x.stroke();

    // Multi-faceted sparkling cut-paper diamond
    x.beginPath();
    x.moveTo(cx, dy + 28);
    x.lineTo(cx - 54, dy - 14); x.lineTo(cx - 30, dy - 52);
    x.lineTo(cx + 30, dy - 52); x.lineTo(cx + 54, dy - 14);
    x.closePath();
    sh(x, '#bae6fd', LW);
    x.beginPath();
    x.moveTo(cx - 54, dy - 14); x.lineTo(cx + 54, dy - 14);
    x.moveTo(cx - 22, dy - 14); x.lineTo(cx, dy + 28); x.lineTo(cx + 22, dy - 14);
    x.moveTo(cx - 30, dy - 52); x.lineTo(cx - 22, dy - 14);
    x.moveTo(cx + 30, dy - 52); x.lineTo(cx + 22, dy - 14);
    x.lineWidth = 4; x.strokeStyle = '#0284c7'; x.stroke();
  });
}

// Traditional Chhath Clay/Brass Kalash with Mango Leaves & Coconut
export function kalashProp(wm = 0.036) {
  const hm = wm * 1.35;
  return cut(wm, hm, (x, w, h) => {
    for (const a of [-0.55, -0.22, 0.22, 0.55]) {
      x.save(); x.translate(w * 0.5, h * 0.36); x.rotate(a);
      blob(x, 0, -h * 0.18, 12, 34, 0.05, Math.round((a + 1) * 10)); sh(x, '#16a34a', 5);
      x.restore();
    }
    blob(x, w * 0.5, h * 0.26, w * 0.24, w * 0.28, 0.04, 8); sh(x, '#78350f', LW2);
    const pot = () => { x.beginPath(); x.ellipse(w * 0.5, h * 0.66, w * 0.40, h * 0.29, 0, 0, TAU); };
    crescent(x, pot, '#b45309', 14, 10, '#f59e0b'); pot(); sh(x, null, LW);
    rr(x, w * 0.28, h * 0.34, w * 0.44, h * 0.11, 8); sh(x, '#fbbf24', LW2);
    x.beginPath(); x.moveTo(w * 0.42, h * 0.56); x.lineTo(w * 0.58, h * 0.56); x.lineWidth = 8; x.strokeStyle = '#dc2626'; x.stroke();
  });
}

// Rooftop Concert Acoustic Speaker Box
export function speakerAmp(wm = 0.042) {
  const hm = wm * 1.15;
  return cut(wm, hm, (x, w, h) => {
    rr(x, 6, h * 0.22, w - 12, h * 0.74, 14); sh(x, '#1e293b', LW);
    x.beginPath(); x.arc(w * 0.5, h * 0.68, w * 0.28, 0, TAU); sh(x, '#475569', 6);
    x.beginPath(); x.arc(w * 0.5, h * 0.68, w * 0.12, 0, TAU); sh(x, '#facc15', 4);
    x.beginPath(); x.arc(w * 0.5, h * 0.38, w * 0.15, 0, TAU); sh(x, '#334155', 5);
    // Musical note floating top-right
    x.fillStyle = '#fde047'; x.strokeStyle = INK; x.lineWidth = 4;
    x.beginPath(); x.arc(w * 0.72, h * 0.16, 11, 0, TAU); sh(x, '#fde047', 4);
    x.beginPath(); x.moveTo(w * 0.78, h * 0.16); x.lineTo(w * 0.78, h * 0.02); x.lineTo(w * 0.92, h * 0.06);
    x.lineWidth = 7; x.strokeStyle = '#f43f5e'; x.stroke();
  });
}

// Glowing Earthen Diya Trio along River Ghat
export function diyaRow(wm = 0.054) {
  const hm = wm * 0.48;
  return cut(wm, hm, (x, w, h) => {
    for (const dx of [0.22, 0.50, 0.78]) {
      const cx = w * dx;
      x.beginPath(); x.moveTo(cx - 28, h * 0.68); x.quadraticCurveTo(cx, h * 0.98, cx + 28, h * 0.68); x.closePath();
      sh(x, '#b45309', 5);
      x.beginPath(); x.moveTo(cx, h * 0.16); x.quadraticCurveTo(cx + 18, h * 0.45, cx, h * 0.66);
      x.quadraticCurveTo(cx - 18, h * 0.45, cx, h * 0.16); sh(x, '#fde047', 4);
    }
  });
}

// Royal Crimson & Gold Wedding Mandap Arch with Kalash Pillars, Triple Marigold Torans & Warm Fairy Lights
export function marqueeArch(wm = 0.37, hm = 0.19) {
  return cut(wm, hm, (x, w, h) => {
    // Scalloped royal mandap roof canopy beam
    x.beginPath();
    x.moveTo(14, h * 0.28);
    x.quadraticCurveTo(w * 0.25, h * 0.04, w * 0.5, h * 0.12);
    x.quadraticCurveTo(w * 0.75, h * 0.04, w - 14, h * 0.28);
    x.lineTo(w - 22, h * 0.38);
    x.quadraticCurveTo(w * 0.72, h * 0.22, w * 0.5, h * 0.27);
    x.quadraticCurveTo(w * 0.28, h * 0.22, 22, h * 0.38);
    x.closePath();
    sh(x, '#9f1239', LW, '#eab308');

    // Carved gold pillars & bases
    for (const px of [18, w - 46]) {
      rr(x, px, h * 0.26, 28, h * 0.72, 10); sh(x, '#f59e0b', LW2);
      rr(x, px - 8, h * 0.89, 44, h * 0.10, 8); sh(x, '#b45309', LW2);
      rr(x, px - 6, h * 0.23, 40, h * 0.08, 8); sh(x, '#fde047', LW2);
    }

    // Center royal crest medallion
    x.beginPath(); x.arc(w * 0.5, h * 0.14, 34, 0, TAU); sh(x, '#fbbf24', 6);
    x.beginPath(); x.arc(w * 0.5, h * 0.14, 18, 0, TAU); sh(x, '#e11d48', 4);

    // Double marigold & rose floral toran garland + warm twinkling fairy lights
    for (let i = 0; i < 23; i++) {
      const u = i / 22, mx = lerp(34, w - 34, u), my = h * 0.23 + Math.sin(u * Math.PI) * (h * 0.18);
      blob(x, mx, my, 18, 18, 0.08, 30 + i);
      sh(x, i % 3 === 0 ? '#e11d48' : (i % 2 ? '#f59e0b' : '#fde047'), 4);
      if (i % 2 === 1) {
        x.beginPath(); x.arc(mx, my + 24, 9, 0, TAU); sh(x, '#fef9c3', 3);
      }
    }
  });
}

// Sunlit Floral Garden Pergola Arch (Hall of Thanks Gallery Centerpiece)
export function gratitudeArch(wm = 0.36, hm = 0.178) {
  return cut(wm, hm, (x, w, h) => {
    // Rich sculpted sandstone & amber columns + arch beam so it pops clearly against golden sky
    rr(x, 18, h * 0.25, 28, h * 0.74, 10); sh(x, '#fde68a', LW, '#7c2d12');
    rr(x, w - 46, h * 0.25, 28, h * 0.74, 10); sh(x, '#fde68a', LW, '#7c2d12');
    x.beginPath();
    x.moveTo(10, h * 0.30);
    x.quadraticCurveTo(w * 0.5, h * 0.01, w - 10, h * 0.30);
    x.lineTo(w - 22, h * 0.38);
    x.quadraticCurveTo(w * 0.5, h * 0.14, 22, h * 0.38);
    x.closePath();
    sh(x, '#f59e0b', LW, '#7c2d12');

    // Lush emerald leaf & vibrant coral/gold garland + warm brass temple bells
    for (let i = 0; i < 19; i++) {
      const u = i / 18, mx = lerp(28, w - 28, u), my = h * 0.21 + Math.sin(u * Math.PI) * (h * 0.14);
      blob(x, mx, my + 5, 16, 11, 0.06, 50 + i); sh(x, '#15803d', 3);
      blob(x, mx, my - 2, 13, 13, 0.07, 70 + i); sh(x, i % 2 ? '#ea580c' : '#e11d48', 4);
    }
    for (const bx of [w * 0.16, w * 0.5, w * 0.84]) {
      x.beginPath(); x.moveTo(bx, h * 0.24); x.lineTo(bx, h * 0.35); x.lineWidth = 5; x.strokeStyle = '#7c2d12'; x.stroke();
      blob(x, bx, h * 0.37, 14, 16, 0.04, 88); sh(x, '#facc15', 4);
    }
  });
}

// Sculpted Heart-Crowned Gratitude Crest Plaque (Hall of Thanks)
export function gratitudePlaque(wm = 0.095, hm = 0.058) {
  return cut(wm, hm, (x, w, h) => {
    rr(x, 8, h * 0.20, w - 16, h * 0.76, 20); sh(x, '#fffbeb', LW, '#92400e');
    rr(x, 20, h * 0.28, w - 40, h * 0.60, 14); sh(x, '#fef3c7', 4, '#d97706');
    // Top crimson heart wax-seal emblem
    const hx = w * 0.5, hy = h * 0.16;
    x.beginPath();
    x.moveTo(hx, hy + 24);
    x.bezierCurveTo(hx - 32, hy - 4, hx - 20, hy - 34, hx, hy - 14);
    x.bezierCurveTo(hx + 20, hy - 34, hx + 32, hy - 4, hx, hy + 24);
    sh(x, '#e11d48', 5);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#9f1239'; x.font = `${Math.round(h * 0.23)}px "Lilita One"`;
    x.fillText('THANK YOU!', w * 0.5, h * 0.49);
    x.fillStyle = '#9a3412'; x.font = `bold ${Math.round(h * 0.17)}px "Baloo 2", Fredoka`;
    x.fillText('दिल से शुक्रिया', w * 0.5, h * 0.72);
  });
}

// Brass Urn Overflowing with Pink Lotuses & Marigolds (Hall of Thanks)
export function lotusBouquet(wm = 0.056, seed = 1) {
  const hm = wm * 1.15;
  return cut(wm, hm, (x, w, h) => {
    for (const [lx, ly, ang, col] of [
      [0.24, 0.42, -0.4, '#16a34a'], [0.76, 0.42, 0.4, '#15803d'], [0.50, 0.36, 0, '#16a34a'],
    ]) {
      x.save(); x.translate(w * lx, h * ly); x.rotate(ang);
      blob(x, 0, -24, 20, 44, 0.05, seed + 1); sh(x, col, 5);
      x.restore();
    }
    for (const [fx, fy, col, r] of [
      [0.30, 0.34, '#fb7185', 28], [0.70, 0.34, '#f59e0b', 28], [0.50, 0.24, '#f43f5e', 34], [0.50, 0.38, '#fde047', 22],
    ]) {
      blob(x, w * fx, h * fy, r, r * 0.86, 0.08, seed + r); sh(x, col, 5);
    }
    const pot = () => { x.beginPath(); x.ellipse(w * 0.5, h * 0.74, w * 0.34, h * 0.22, 0, 0, TAU); };
    crescent(x, pot, '#b45309', 10, 8, '#f59e0b'); pot(); sh(x, null, LW2);
    rr(x, w * 0.24, h * 0.52, w * 0.52, h * 0.10, 8); sh(x, '#eab308', 4);
  });
}

// Scalloped Festive Paper Sky Lantern (Hall of Thanks)
export function paperLantern(wm = 0.036, col1 = '#fb923c', col2 = '#fde047', seed = 1) {
  const hm = wm * 1.45;
  return cut(wm, hm, (x, w, h) => {
    rr(x, w * 0.46, h * 0.78, w * 0.08, h * 0.20, 4); sh(x, '#facc15', 3);
    blob(x, w * 0.5, h * 0.44, w * 0.40, h * 0.36, 0.03, seed); sh(x, col1, LW2);
    blob(x, w * 0.5, h * 0.44, w * 0.22, h * 0.34, 0.02, seed + 2); sh(x, col2, 4);
    rr(x, w * 0.28, h * 0.08, w * 0.44, h * 0.10, 5); sh(x, '#9a3412', 4);
    rr(x, w * 0.30, h * 0.72, w * 0.40, h * 0.09, 5); sh(x, '#9a3412', 4);
  }, { ay: 0.5 });
}

// Wedding Dholak Drum & Crossed Golden Shehnai Horns (Next Grand Meet Up)
export function dholShehnaiProp(wm = 0.070) {
  const hm = wm * 0.92;
  return cut(wm, hm, (x, w, h) => {
    // Golden Shehnai horns in back
    for (const ang of [-0.38, 0.38]) {
      x.save(); x.translate(w * 0.5, h * 0.44); x.rotate(ang);
      x.beginPath(); x.moveTo(-12, -h * 0.36); x.lineTo(12, -h * 0.36); x.lineTo(26, h * 0.14); x.lineTo(-26, h * 0.14); x.closePath();
      sh(x, '#facc15', 5);
      x.restore();
    }
    // Festive crimson laced Dholak drum front
    x.save(); x.translate(w * 0.5, h * 0.66); x.rotate(-0.08);
    rr(x, -w * 0.40, -h * 0.22, w * 0.80, h * 0.44, 24); sh(x, '#b91c1c', LW2);
    x.strokeStyle = '#fde047'; x.lineWidth = 6; x.lineJoin = 'round';
    x.beginPath();
    for (let i = -3; i <= 3; i++) {
      const xx = (i / 3.2) * w * 0.32, yy = (i % 2 === 0 ? -1 : 1) * h * 0.15;
      if (i === -3) x.moveTo(xx, yy); else x.lineTo(xx, yy);
    }
    x.stroke();
    x.beginPath(); x.ellipse(-w * 0.38, 0, 14, h * 0.20, 0, 0, TAU); sh(x, '#fffbeb', 4);
    x.beginPath(); x.ellipse(w * 0.38, 0, 14, h * 0.20, 0, 0, TAU); sh(x, '#fffbeb', 4);
    x.restore();
  });
}

// Royal Shagun Wedding Kalash & Brass Haldi-Kumkum Thali (Next Grand Meet Up)
export function shaadiThaliProp(wm = 0.068) {
  const hm = wm * 0.88;
  return cut(wm, hm, (x, w, h) => {
    // Decorative brass platter base
    x.beginPath(); x.ellipse(w * 0.5, h * 0.78, w * 0.45, h * 0.16, 0, 0, TAU); sh(x, '#f59e0b', LW2);
    x.beginPath(); x.ellipse(w * 0.5, h * 0.76, w * 0.36, h * 0.11, 0, 0, TAU); sh(x, '#fef3c7', 3);
    // Side kumkum bowl & glowing diya
    x.beginPath(); x.arc(w * 0.24, h * 0.68, 22, 0, TAU); sh(x, '#e11d48', 4);
    x.beginPath(); x.moveTo(w * 0.76, h * 0.42); x.quadraticCurveTo(w * 0.86, h * 0.58, w * 0.76, h * 0.68);
    x.quadraticCurveTo(w * 0.66, h * 0.58, w * 0.76, h * 0.42); sh(x, '#fde047', 4);
    // Center royal coconut Kalash
    blob(x, w * 0.5, h * 0.32, 24, 28, 0.04, 4); sh(x, '#78350f', 4);
    const pot = () => { x.beginPath(); x.ellipse(w * 0.5, h * 0.58, 36, 32, 0, 0, TAU); };
    crescent(x, pot, '#b45309', 10, 8, '#eab308'); pot(); sh(x, null, LW2);
  });
}

// Suspended Golden Kalire & Heart Chandelier Ornament (Next Grand Meet Up Sky)
export function shaadiHanging(wm = 0.040, col = '#fde047', seed = 1) {
  const hm = wm * 1.45;
  return cut(wm, hm, (x, w, h) => {
    const cx = w * 0.5;
    x.beginPath();
    x.moveTo(cx, h * 0.52);
    x.bezierCurveTo(cx - 46, h * 0.18, cx - 26, h * 0.04, cx, h * 0.24);
    x.bezierCurveTo(cx + 26, h * 0.04, cx + 46, h * 0.18, cx, h * 0.52);
    sh(x, '#e11d48', LW2, '#fde047');
    for (const bx of [-0.26, 0, 0.26]) {
      x.beginPath(); x.moveTo(cx + bx * w * 0.5, h * 0.50); x.lineTo(cx + bx * w * 0.7, h * 0.80);
      x.lineWidth = 4; x.strokeStyle = '#eab308'; x.stroke();
      blob(x, cx + bx * w * 0.7, h * 0.84, 14, 15, 0.05, seed + Math.round((bx + 1) * 10));
      sh(x, col, 4);
    }
  }, { ay: 0.5 });
}

// Auspicious Courtyard Banana Leaves & Marigold Pillar Stalk (Spread 0: Nahay-Khay)
export function bananaTreeProp(hm = 0.088, mirror = 1) {
  const wm = hm * 0.62;
  return cut(wm, hm, (x, w, h) => {
    x.save();
    if (mirror < 0) { x.translate(w, 0); x.scale(-1, 1); }
    rr(x, w * 0.36, h * 0.25, w * 0.20, h * 0.74, 8); sh(x, '#15803d', LW2);
    for (const [ang, lx, ly] of [[-0.65, 0.38, 0.32], [0.55, 0.52, 0.36], [-0.30, 0.40, 0.20], [0.28, 0.50, 0.22]]) {
      x.save(); x.translate(w * lx, h * ly); x.rotate(ang);
      blob(x, 0, -56, 32, 68, 0.06, Math.round((ang + 2) * 10)); sh(x, '#22c55e', 5);
      x.beginPath(); x.moveTo(0, -4); x.lineTo(0, -110); x.lineWidth = 4; x.strokeStyle = '#14532d'; x.stroke();
      x.restore();
    }
    blob(x, w * 0.46, h * 0.38, 22, 22, 0.08, 9); sh(x, '#f59e0b', 4);
    x.restore();
  });
}

// Charming Paper Dove / Sparrow Silhouette Hanging on Thread (Spread 0)
export function paperBird(wm = 0.028, mirror = 1) {
  const hm = wm * 0.72;
  return cut(wm, hm, (x, w, h) => {
    x.save();
    if (mirror < 0) { x.translate(w, 0); x.scale(-1, 1); }
    blob(x, w * 0.50, h * 0.58, w * 0.34, h * 0.22, 0.04, 1); sh(x, '#fffbeb', 4);
    x.beginPath(); x.moveTo(w * 0.45, h * 0.48); x.quadraticCurveTo(w * 0.22, h * 0.08, w * 0.62, h * 0.36); x.closePath();
    sh(x, '#fde68a', 4);
    x.beginPath(); x.moveTo(w * 0.80, h * 0.54); x.lineTo(w * 0.94, h * 0.50); x.lineTo(w * 0.82, h * 0.60); x.closePath();
    sh(x, '#f59e0b', 3);
    x.restore();
  }, { ay: 0.5 });
}

// Retro Family Scooter Rushing Late on Kharna Morning (Spread 1A)
export function scooterProp(wm = 0.062) {
  const hm = wm * 0.68;
  return cut(wm, hm, (x, w, h) => {
    for (const wx of [0.22, 0.78]) {
      x.beginPath(); x.arc(w * wx, h * 0.80, h * 0.16, 0, TAU); sh(x, '#334155', LW2);
      x.beginPath(); x.arc(w * wx, h * 0.80, h * 0.07, 0, TAU); sh(x, '#e2e8f0', 3);
    }
    const body = () => {
      x.beginPath();
      x.moveTo(w * 0.12, h * 0.64);
      x.quadraticCurveTo(w * 0.18, h * 0.42, w * 0.44, h * 0.52);
      x.lineTo(w * 0.62, h * 0.54);
      x.lineTo(w * 0.74, h * 0.26);
      x.lineTo(w * 0.86, h * 0.28);
      x.lineTo(w * 0.84, h * 0.68);
      x.closePath();
    };
    crescent(x, body, '#0f766e', 10, 8, '#14b8a6'); body(); sh(x, null, LW2);
    rr(x, w * 0.22, h * 0.40, w * 0.28, h * 0.12, 8); sh(x, '#78350f', 4);
    x.beginPath(); x.arc(w * 0.84, h * 0.34, 15, 0, TAU); sh(x, '#fef08a', 4);
  });
}

// Honey-Wood Rooftop Concert Acoustic Guitar (Spread 1B)
export function rooftopGuitar(wm = 0.044) {
  const hm = wm * 1.45;
  return cut(wm, hm, (x, w, h) => {
    rr(x, w * 0.42, h * 0.06, w * 0.16, h * 0.52, 6); sh(x, '#78350f', LW2);
    rr(x, w * 0.36, h * 0.04, w * 0.28, h * 0.12, 6); sh(x, '#451a03', 4);
    const body = () => {
      x.beginPath();
      x.ellipse(w * 0.5, h * 0.72, w * 0.38, h * 0.24, 0, 0, TAU);
      x.ellipse(w * 0.5, h * 0.54, w * 0.28, h * 0.17, 0, 0, TAU);
    };
    crescent(x, body, '#b45309', 10, 8, '#f59e0b'); body(); sh(x, null, LW);
    x.beginPath(); x.arc(w * 0.5, h * 0.58, w * 0.12, 0, TAU); sh(x, '#451a03', 4);
  });
}

// Floating Folded Paper Boat Carrying Glowing Diya (Spread 2: Sandhya River)
export function floatingDiyaBoat(wm = 0.046) {
  const hm = wm * 0.65;
  return cut(wm, hm, (x, w, h) => {
    x.beginPath();
    x.moveTo(w * 0.08, h * 0.64);
    x.lineTo(w * 0.50, h * 0.22);
    x.lineTo(w * 0.92, h * 0.64);
    x.lineTo(w * 0.74, h * 0.94);
    x.lineTo(w * 0.26, h * 0.94);
    x.closePath();
    sh(x, '#fb7185', LW2);
    x.beginPath(); x.ellipse(w * 0.5, h * 0.62, 22, 10, 0, 0, TAU); sh(x, '#b45309', 4);
    x.beginPath(); x.moveTo(w * 0.5, h * 0.36); x.quadraticCurveTo(w * 0.58, h * 0.52, w * 0.5, h * 0.60);
    x.quadraticCurveTo(w * 0.42, h * 0.52, w * 0.5, h * 0.36); sh(x, '#fef08a', 3);
  });
}

// 2:00 AM Ice-Cold Water Bucket, Brass Mugga & Chilled Folding Camp Chair (Spread 3: Usha Arghya)
export function coldBucketProp(wm = 0.044) {
  const hm = wm * 0.98;
  return cut(wm, hm, (x, w, h) => {
    x.beginPath(); x.arc(w * 0.45, h * 0.36, w * 0.30, Math.PI, TAU);
    x.lineWidth = 6; x.strokeStyle = '#475569'; x.stroke();
    x.beginPath();
    x.moveTo(w * 0.14, h * 0.36); x.lineTo(w * 0.76, h * 0.36);
    x.lineTo(w * 0.68, h * 0.94); x.lineTo(w * 0.22, h * 0.94);
    x.closePath();
    sh(x, '#0ea5e9', LW2);
    x.beginPath(); x.ellipse(w * 0.45, h * 0.36, w * 0.31, h * 0.09, 0, 0, TAU); sh(x, '#bae6fd', 4);
    // Steel pouring mug & frost stars
    rr(x, w * 0.68, h * 0.62, w * 0.24, h * 0.32, 6); sh(x, '#e2e8f0', 4, '#334155');
    x.strokeStyle = '#e0f2fe'; x.lineWidth = 4; x.lineCap = 'round';
    for (const [sx, sy] of [[0.14, 0.20], [0.84, 0.24], [0.50, 0.14]]) {
      x.beginPath(); x.moveTo(w * sx - 9, h * sy); x.lineTo(w * sx + 9, h * sy);
      x.moveTo(w * sx, h * sy - 9); x.lineTo(w * sx, h * sy + 9); x.stroke();
    }
  });
}

export function foldingChairProp(wm = 0.048) {
  const hm = wm * 1.10;
  return cut(wm, hm, (x, w, h) => {
    // Crossed folding legs
    x.lineCap = 'round';
    for (const [x1, y1, x2, y2] of [[0.20, 0.94, 0.78, 0.56], [0.78, 0.94, 0.20, 0.56], [0.22, 0.56, 0.22, 0.14], [0.76, 0.56, 0.76, 0.14]]) {
      x.beginPath(); x.moveTo(w * x1, h * y1); x.lineTo(w * x2, h * y2);
      x.lineWidth = 11; x.strokeStyle = INK; x.stroke();
      x.lineWidth = 6; x.strokeStyle = '#94a3b8'; x.stroke();
    }
    // Navy canvas backrest & seat + draped warm scarf
    rr(x, w * 0.18, h * 0.16, w * 0.62, h * 0.24, 8); sh(x, '#2563eb', 5);
    rr(x, w * 0.16, h * 0.52, w * 0.66, h * 0.11, 6); sh(x, '#1d4ed8', 5);
    x.beginPath();
    x.moveTo(w * 0.44, h * 0.14); x.quadraticCurveTo(w * 0.68, h * 0.22, w * 0.62, h * 0.50);
    x.lineTo(w * 0.48, h * 0.52); x.quadraticCurveTo(w * 0.52, h * 0.28, w * 0.36, h * 0.16); x.closePath();
    sh(x, '#f59e0b', 4);
  });
}

export function rooftopWallProp(wm = 0.37, hm = 0.090) {
  return cut(wm, hm, (x, w, h) => {
    // Distant silhouetted Aurangabad rooftops & water tank under moonlight
    x.fillStyle = '#1e1b4b';
    x.beginPath();
    x.moveTo(10, h); x.lineTo(10, h * 0.42); x.lineTo(w * 0.14, h * 0.42); x.lineTo(w * 0.14, h * 0.28);
    x.lineTo(w * 0.28, h * 0.28); x.lineTo(w * 0.28, h * 0.52); x.lineTo(w * 0.72, h * 0.52);
    x.lineTo(w * 0.72, h * 0.30); x.lineTo(w * 0.88, h * 0.30); x.lineTo(w * 0.88, h * 0.45);
    x.lineTo(w - 10, h * 0.45); x.lineTo(w - 10, h); x.closePath();
    sh(x, '#1e293b', 4, '#0f172a');
    // Warm brick rooftop parapet rail across front
    rr(x, 8, h * 0.62, w - 16, h * 0.36, 6); sh(x, '#7c2d12', LW2);
    rr(x, 4, h * 0.54, w - 8, h * 0.12, 5); sh(x, '#b45309', 4);
    for (let i = 1; i < 14; i++) {
      const lx = lerp(24, w - 24, i / 14);
      x.beginPath(); x.arc(lx, h * 0.68, 8, 0, TAU);
      sh(x, i % 3 === 0 ? '#fde047' : (i % 2 ? '#fb7185' : '#38bdf8'), 3);
    }
  });
}

export function ghatHorizonProp(wm = 0.38, hm = 0.095) {
  return cut(wm, hm, (x, w, h) => {
    // Misty Aurangabad Ghat skyline & temple spires silhouette behind which the golden sun rises
    x.beginPath();
    x.moveTo(8, h); x.lineTo(8, h * 0.62);
    x.lineTo(w * 0.18, h * 0.62); x.lineTo(w * 0.24, h * 0.26); x.lineTo(w * 0.30, h * 0.62);
    x.lineTo(w * 0.70, h * 0.62); x.lineTo(w * 0.76, h * 0.22); x.lineTo(w * 0.82, h * 0.62);
    x.lineTo(w - 8, h * 0.62); x.lineTo(w - 8, h); x.closePath();
    sh(x, '#334155', LW2, '#0f172a');
    // Stepped sunlit ghat masonry wall
    rr(x, 8, h * 0.70, w - 16, h * 0.28, 6); sh(x, '#475569', 4);
    for (let i = 1; i < 12; i++) {
      const dx = lerp(34, w - 34, i / 12);
      x.beginPath(); x.ellipse(dx, h * 0.68, 10, 5, 0, 0, TAU); sh(x, '#b45309', 2);
      x.beginPath(); x.arc(dx, h * 0.60, 5, 0, TAU); sh(x, '#fde047', 2);
    }
  });
}

export function rocketConeProp(wm = 0.042) {
  const hm = wm * 1.25;
  return cut(wm, hm, (x, w, h) => {
    x.beginPath(); x.moveTo(w * 0.45, h * 0.16); x.lineTo(w * 0.76, h * 0.94); x.lineTo(w * 0.14, h * 0.94); x.closePath();
    sh(x, '#ef4444', LW2);
    x.beginPath(); x.moveTo(w * 0.45, h * 0.16); x.lineTo(w * 0.62, h * 0.56); x.lineTo(w * 0.28, h * 0.56); x.closePath();
    sh(x, '#facc15', 4);
    rr(x, w * 0.66, h * 0.64, w * 0.28, h * 0.30, 5); sh(x, '#7c3aed', 4, '#fde047');
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + (i / 6) * Math.PI;
      x.beginPath(); x.moveTo(w * 0.45, h * 0.14);
      x.lineTo(w * 0.45 + Math.cos(a) * 34, h * 0.14 + Math.sin(a) * 34);
      x.lineWidth = 5; x.strokeStyle = i % 2 ? '#fde047' : '#fb7185'; x.lineCap = 'round'; x.stroke();
    }
  });
}
