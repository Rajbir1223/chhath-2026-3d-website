// Articulated Flat Cut-Paper Actors (front & back drawings, quantized pose redraw, white border + cardboard edge)
import * as THREE from 'three';
import { TAU } from './lib.js';
import { cv, finishCut, sh, blob, crescent, INK, rr } from './paper.js';
import { texOf, blobShadow, isAlphaToCoverageEnabled } from './cutmesh.js';

const CHAR_SCALE = 0.4;
export const CHAR_W = Math.round(860 * CHAR_SCALE), CHAR_H = Math.round(1080 * CHAR_SCALE);
const sharedWorkCanvas = cv(CHAR_W, CHAR_H);
const sharedWorkCtx = sharedWorkCanvas.getContext('2d');

function drawEyes(x, ex, ey, p) {
  const { blink = 0, eyes = 'open', look = [0, 0] } = p;
  if (eyes === 'happy') {
    x.beginPath(); x.moveTo(ex - 26, ey + 6); x.quadraticCurveTo(ex, ey - 36, ex + 26, ey + 6);
    x.lineWidth = 11; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); return;
  }
  if (eyes === 'angry') {
    x.beginPath(); x.ellipse(ex + look[0] * 8, ey + 4, 22, 26, 0, 0, TAU); x.fillStyle = INK; x.fill();
    x.beginPath(); x.arc(ex - 6, ey - 6, 7, 0, TAU); x.fillStyle = '#fff'; x.fill();
    x.beginPath(); x.moveTo(ex - 30, ey - 28); x.lineTo(ex + 28, ey - 10);
    x.lineWidth = 12; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); return;
  }
  if (eyes === 'closed' || blink > 0.85) {
    x.beginPath(); x.moveTo(ex - 24, ey + 4); x.quadraticCurveTo(ex, ey + 16, ex + 24, ey + 4);
    x.lineWidth = 10; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); return;
  }
  const big = eyes === 'wide' ? 1.18 : 1, ry = 46 * big * (1 - blink * 0.9), rx = 25 * big;
  x.beginPath(); x.ellipse(ex + look[0] * 8, ey + look[1] * 10, rx, ry, 0, 0, TAU); x.fillStyle = INK; x.fill();
  if (ry > 16) {
    x.beginPath(); x.ellipse(ex + look[0] * 8 - 8, ey + look[1] * 10 - ry * 0.4, 9, 14, -0.2, 0, TAU); x.fillStyle = '#fff'; x.fill();
    x.beginPath(); x.ellipse(ex + look[0] * 8 + 7, ey + look[1] * 10 + ry * 0.42, 4.5, 6.5, 0, 0, TAU); x.fill();
  }
}

export function drawCharacterFrame(x, cfg, p = {}, isBack = false) {
  const {
    walk = 0, stride = 0, armL = 0.25, armR = 0.25,
    mouth = 'smile', lean = 0, prop = cfg.prop || null
  } = p;
  const {
    skin = '#d99b6c', skinS = '#bc7d50',
    top = '#f59e0b', topS = '#b45309',
    pants = '#1e3a5f', hair = '#291c17',
    saree = false, glasses = false, shades = false, mustache = false, crown = null
  } = cfg;

  x.clearRect(0, 0, CHAR_W, CHAR_H);
  const a = sharedWorkCtx;
  a.setTransform(CHAR_SCALE, 0, 0, CHAR_SCALE, 0, 0);
  a.clearRect(0, 0, 860, 1080);
  a.save();
  a.translate(430, 1020); a.rotate(lean); a.translate(-430, -1020);

  const s = Math.sin(walk) * stride;
  const drawLeg = (hx, ang, lift) => {
    a.save(); a.translate(hx, 880); a.rotate(ang);
    rr(a, -22, -6, 44, 96 - lift, 18); sh(a, saree ? top : pants, 7);
    blob(a, 14, 92 - lift, 42, 24, 0.04, 3); sh(a, '#5c3a21', 7);
    a.restore();
  };
  if (!saree) {
    drawLeg(395, s * 0.5, Math.max(0, -s) * 14);
    drawLeg(465, -s * 0.5, Math.max(0, s) * 14);
  }

  // Torso (Kurta / Sweater or Drape Saree)
  const torso = () => {
    a.beginPath();
    if (saree) {
      a.moveTo(356, 650); a.lineTo(318, 965); a.quadraticCurveTo(430, 995, 542, 965);
      a.lineTo(504, 650); a.closePath();
    } else {
      a.moveTo(356, 650); a.bezierCurveTo(340, 740, 342, 855, 348, 892);
      a.quadraticCurveTo(430, 916, 512, 892);
      a.bezierCurveTo(518, 855, 520, 740, 504, 650); a.closePath();
    }
  };
  crescent(a, torso, topS, 24, 0, top); torso(); sh(a, null, 9);
  if (saree) {
    // Decorative gold pallu sash diagonal
    a.beginPath(); a.moveTo(360, 652); a.lineTo(504, 830); a.lineTo(498, 910); a.lineTo(348, 725); a.closePath();
    sh(a, '#fde047', 6);
  } else {
    a.beginPath(); a.moveTo(430, 665); a.lineTo(430, 785); a.lineWidth = 6; a.strokeStyle = topS; a.stroke();
  }

  // Arms + optional hand-held props
  const drawArm = (sx, ang, side, isFront) => {
    a.save(); a.translate(sx, 682); a.rotate(ang * side);
    rr(a, -18, -8, 36, 140, 18); sh(a, top, 7);
    a.beginPath(); a.arc(0, 142, 26, 0, TAU); sh(a, skin, 7);
    if (isFront && prop === 'suitcase') {
      a.save(); a.translate(10, 175);
      rr(a, -55, -36, 110, 72, 12); sh(a, '#9a4d1e', 7);
      rr(a, -22, -52, 44, 20, 6); sh(a, '#5c2d10', 5);
      a.restore();
    } else if (isFront && prop === 'shield') {
      a.save(); a.translate(22, 115);
      a.beginPath(); a.arc(0, 0, 74, 0, TAU); sh(a, '#dc2626', 8);
      a.beginPath(); a.arc(0, 0, 54, 0, TAU); sh(a, '#ffffff', 4);
      a.beginPath(); a.arc(0, 0, 34, 0, TAU); sh(a, '#dc2626', 4);
      a.beginPath(); a.arc(0, 0, 18, 0, TAU); sh(a, '#1d4ed8', 4);
      a.restore();
    } else if (isFront && prop === 'sparkler') {
      a.save(); a.translate(8, 130);
      a.beginPath(); a.moveTo(0, 0); a.lineTo(42, -90); a.lineWidth = 8; a.strokeStyle = INK; a.stroke();
      for (let i = 0; i < 8; i++) {
        const ang2 = i / 8 * TAU;
        a.beginPath(); a.moveTo(42, -90); a.lineTo(42 + Math.cos(ang2) * 34, -90 + Math.sin(ang2) * 34);
        a.lineWidth = 6; a.strokeStyle = i % 2 ? '#facc15' : '#fb7185'; a.stroke();
      }
      a.restore();
    }
    a.restore();
  };
  drawArm(350, armL, 1, false);
  drawArm(510, -armR, 1, !isBack);

  // Back of hair (for saree/hair bun) or Head circle
  const headPath = () => { a.beginPath(); a.ellipse(430, 468, 188, 176, 0, 0, TAU); };
  if (isBack) {
    headPath(); sh(a, hair, 9);
    if (saree) { blob(a, 430, 520, 72, 62, 0.05, 8); sh(a, '#ef4444', 6); } // flower gajra bun
  } else {
    crescent(a, headPath, skinS, 28, 22, skin); headPath(); sh(a, null, 9);
    // Hair cap
    a.beginPath();
    a.ellipse(430, 370, 186, 92, 0, Math.PI, TAU);
    a.quadraticCurveTo(535, 420, 430, 412);
    a.quadraticCurveTo(325, 420, 244, 370);
    a.closePath();
    sh(a, hair, 8);
    if (saree) {
      // Crimson sindoor/bindi jewel
      a.beginPath(); a.arc(438, 430, 12, 0, TAU); sh(a, '#dc2626', 3);
    }

    const fx = 16;
    a.beginPath(); a.ellipse(430 + fx - 92, 526, 30, 18, 0, 0, TAU); a.fillStyle = 'rgba(239,68,68,0.28)'; a.fill();
    a.beginPath(); a.ellipse(430 + fx + 100, 526, 30, 18, 0, 0, TAU); a.fill();

    if (shades) {
      for (const sx of [430 + fx - 54, 430 + fx + 62]) {
        rr(a, sx - 44, 446, 88, 54, 16); sh(a, '#111827', 7);
        a.beginPath(); a.moveTo(sx - 26, 462); a.lineTo(sx - 6, 484);
        a.lineWidth = 6; a.strokeStyle = 'rgba(255,255,255,0.45)'; a.stroke();
      }
      a.beginPath(); a.moveTo(430 + fx - 10, 468); a.lineTo(430 + fx + 18, 468);
      a.lineWidth = 8; a.strokeStyle = INK; a.stroke();
    } else {
      drawEyes(a, 430 + fx - 52, 472, p);
      drawEyes(a, 430 + fx + 62, 472, p);
    }

    if (glasses) {
      for (const sx of [430 + fx - 52, 430 + fx + 62]) {
        a.beginPath(); a.arc(sx, 472, 46, 0, TAU); a.lineWidth = 8; a.strokeStyle = '#92400e'; a.stroke();
      }
      a.beginPath(); a.moveTo(430 + fx - 6, 472); a.lineTo(430 + fx + 16, 472); a.stroke();
    }

    if (mustache) {
      a.beginPath();
      a.moveTo(430 + fx - 46, 548);
      a.quadraticCurveTo(430 + fx, 524, 430 + fx + 52, 548);
      a.quadraticCurveTo(430 + fx, 562, 430 + fx - 46, 548);
      sh(a, hair, 5);
    }

    const mx = 430 + fx + 4, my = 556;
    a.lineCap = 'round'; a.strokeStyle = INK;
    if (mouth === 'smile') {
      a.beginPath(); a.moveTo(mx - 28, my - 2); a.quadraticCurveTo(mx, my + 28, mx + 28, my - 2); a.lineWidth = 9; a.stroke();
    } else if (mouth === 'frown') {
      a.beginPath(); a.moveTo(mx - 28, my + 16); a.quadraticCurveTo(mx, my - 12, mx + 28, my + 16); a.lineWidth = 9; a.stroke();
    } else if (mouth === 'open' || mouth === 'grin') {
      a.beginPath(); a.moveTo(mx - 34, my - 8); a.quadraticCurveTo(mx, my + 56, mx + 34, my - 8); a.closePath();
      sh(a, '#881337', 7);
    } else if (mouth === 'o') {
      a.beginPath(); a.ellipse(mx, my + 8, 16, 22, 0, 0, TAU); sh(a, '#881337', 7);
    }
  }

  if (crown === 'vrati_soop' && !isBack) {
    // Held forward brass Soop offering in front of palms
    a.save(); a.translate(430, 745);
    blob(a, 0, 12, 110, 42, 0.04, 15); sh(a, '#eab308', 8);
    a.beginPath(); a.arc(0, -10, 20, 0, TAU); sh(a, '#fef08a', 4);
    a.restore();
  }
  a.restore();

  const cutOut = finishCut(sharedWorkCanvas, 6, { fast: true });
  x.clearRect(0, 0, CHAR_W, CHAR_H);
  x.drawImage(cutOut, 0, 0);
}

const quant = v => Math.round((v || 0) * 8) / 8;

export function makeActor(cfg, H = 0.042) {
  const cF = cv(CHAR_W, CHAR_H), cB = cv(CHAR_W, CHAR_H);
  const ctxF = cF.getContext('2d'), ctxB = cB.getContext('2d');
  drawCharacterFrame(ctxF, cfg, {}, false);
  drawCharacterFrame(ctxB, cfg, {}, true);
  const tF = texOf(cF), tB = texOf(cB);
  tF.generateMipmaps = tB.generateMipmaps = false;
  tF.minFilter = tB.minFilter = THREE.LinearFilter;
  const w = H * (CHAR_W / CHAR_H), ay = 980 / 1080;

  const mkMesh = (tex, side) => {
    const g = new THREE.PlaneGeometry(w, H);
    g.translate(w / 2 - 0.5 * w, ay * H - H / 2, 0);
    const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: isAlphaToCoverageEnabled(), roughness: 0.85, side });
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = side === THREE.FrontSide;
    mesh.receiveShadow = true;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
    return mesh;
  };

  const root = new THREE.Group(), body = new THREE.Group();
  body.add(mkMesh(tF, THREE.FrontSide), mkMesh(tB, THREE.BackSide));
  root.add(body);
  const shadow = blobShadow(H * 0.34, 0.45);
  let lastKey = '';
  const poseCache = new Map();

  return {
    root, body, shadow, H,
    pose(p = {}) {
      const stride = p.stride ? 1 : 0;
      const eyes = p.eyes || 'open';
      const blinkClosed = (!p.shades && (eyes === 'open' || eyes === 'wide') && (p.blink || 0) > 0.85) ? 1 : 0;
      const norm = {
        walk: stride ? quant(p.walk) : 0,
        stride,
        armL: quant(p.armL ?? 0.25),
        armR: quant(p.armR ?? 0.25),
        lean: quant(p.lean),
        mouth: p.mouth || 'smile',
        eyes: blinkClosed ? 'closed' : eyes,
        shades: !!p.shades,
        prop: p.prop !== undefined ? p.prop : (cfg.prop || null),
      };
      const k = `${norm.walk}|${norm.stride}|${norm.armL}|${norm.armR}|${norm.lean}|${norm.mouth}|${norm.eyes}|${norm.shades ? 1 : 0}|${norm.prop || ''}`;
      if (k === lastKey) return;
      lastKey = k;

      let cached = poseCache.get(k);
      if (!cached) {
        const cf = cv(CHAR_W, CHAR_H), cb = cv(CHAR_W, CHAR_H);
        drawCharacterFrame(cf.getContext('2d'), cfg, norm, false);
        drawCharacterFrame(cb.getContext('2d'), cfg, norm, true);
        cached = { cf, cb };
        if (poseCache.size < 24) poseCache.set(k, cached);
      }
      ctxF.clearRect(0, 0, CHAR_W, CHAR_H);
      ctxF.drawImage(cached.cf, 0, 0);
      ctxB.clearRect(0, 0, CHAR_W, CHAR_H);
      ctxB.drawImage(cached.cb, 0, 0);
      tF.needsUpdate = tB.needsUpdate = true;
    },
    head(v = new THREE.Vector3()) {
      return v.set(0, H * 0.96, 0).applyMatrix4(body.matrixWorld);
    },
  };
}
