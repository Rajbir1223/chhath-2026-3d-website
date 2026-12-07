// Chhath 2026 Cloth Pop-Up Book: vermilion cloth cover with embossed brass-gold foil & curling leaf mechanics
import * as THREE from 'three';
import { mulberry, TAU } from './lib.js';
import { cv, INK } from './paper.js';
import { texOf, paperBumpTex } from './cutmesh.js';

export const BW = 0.44, BD = 0.30;
export const BT = 0.0038, HB = 0.0112;
export const PG = BT + HB;
export { texOf };

function edgeCanvas() {
  const c = cv(1024, 128), x = c.getContext('2d');
  x.fillStyle = '#e7dbc2';
  x.fillRect(0, 0, 1024, 128);
  const R = mulberry(19);
  for (let i = 0; i < 128; i += 0.9) {
    x.fillStyle = `rgba(${R() < 0.7 ? '115,86,58' : '255,248,232'},${0.09 + R() * 0.18})`;
    x.fillRect(0, i, 1024, 0.65);
  }
  // Subtle deckle vertical fiber grain
  for (let i = 0; i < 700; i++) {
    x.fillStyle = `rgba(95,70,45,${0.03 + R() * 0.05})`;
    x.fillRect(R() * 1024, R() * 128, 2, 3 + R() * 6);
  }
  const gTop = x.createLinearGradient(0, 0, 0, 48);
  gTop.addColorStop(0, 'rgba(35,16,8,0.46)');
  gTop.addColorStop(1, 'rgba(35,16,8,0)');
  x.fillStyle = gTop; x.fillRect(0, 0, 1024, 48);
  const gBot = x.createLinearGradient(0, 96, 0, 128);
  gBot.addColorStop(0, 'rgba(35,16,8,0)');
  gBot.addColorStop(1, 'rgba(35,16,8,0.32)');
  x.fillStyle = gBot; x.fillRect(0, 96, 1024, 32);
  return c;
}

function clothTexture() {
  const c = cv(256, 256), x = c.getContext('2d');
  x.fillStyle = '#751a22';
  x.fillRect(0, 0, 256, 256);
  const R = mulberry(31);
  for (let i = 0; i < 256; i += 2) {
    x.fillStyle = `rgba(0,0,0,${0.06 + R() * 0.08})`;
    x.fillRect(0, i, 256, 1);
    x.fillStyle = `rgba(255,205,175,${0.02 + R() * 0.04})`;
    x.fillRect(i, 0, 1, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}

function contactShadowTexture() {
  const c = cv(512, 384), x = c.getContext('2d');
  x.clearRect(0, 0, 512, 384);
  // Cover footprint in Plane(BW + 0.088, BD + 0.084) = 0.528 x 0.384 -> lb (0.454 x 0.308) maps to box [36, 38, 440, 308]
  const layers = [
    [16, 20, 480, 344, 24, 'rgba(14,7,3,0.18)', 22],
    [26, 28, 460, 328, 16, 'rgba(12,6,2,0.34)', 12],
    [32, 34, 448, 316, 10, 'rgba(8,4,1,0.68)', 5],
    [35, 37, 442, 310, 6,  'rgba(5,2,0,0.82)', 2],
  ];
  for (const [bx, by, bw, bh, rad, col, blur] of layers) {
    x.save();
    x.shadowColor = col;
    x.shadowBlur = blur;
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(bx, by, bw, bh, rad);
    x.fill();
    x.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function coverCanvases(scale = 1) {
  const rw = 2048, rh = Math.round(2048 * BD / BW);
  const cw = Math.round(rw * scale), ch = Math.round(rh * scale);
  const w = rw, h = rh;
  const c = cv(cw, ch), x = c.getContext('2d');
  const m = cv(cw, ch), y = m.getContext('2d');
  if (scale !== 1) {
    x.scale(cw / rw, ch / rh);
    y.scale(cw / rw, ch / rh);
  }

  // Rich festive crimson book cloth weave
  x.fillStyle = '#8b1f27';
  x.fillRect(0, 0, w, h);
  const R = mulberry(11);
  for (let i = 0; i < h; i += 3) { x.fillStyle = `rgba(0,0,0,${0.06 + R() * 0.08})`; x.fillRect(0, i, w, 1.3); }
  for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(255,220,180,${0.02 + R() * 0.04})`; x.fillRect(i, 0, 1.2, h); }
  for (let i = 0; i < 95; i++) {
    const px = R() * w, py = R() * h, r = 60 + R() * 280;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(${R() < 0.5 ? '40,5,10' : '220,120,90'},${0.07 * R()})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(px - r, py - r, 2 * r, 2 * r);
  }

  // Roughness (g) + metalness (b) map
  y.fillStyle = 'rgb(0,232,0)';
  y.fillRect(0, 0, w, h);

  const GOLD = '#eab64d';
  const both = fn => {
    x.save(); fn(x, GOLD); x.restore();
    y.save(); fn(y, 'rgb(0,85,255)'); y.restore();
  };

  // French-groove spine hinge crease & subtle worn linen edge patina on left edge
  const gSpine = x.createLinearGradient(18, 0, 128, 0);
  gSpine.addColorStop(0, 'rgba(30,4,8,0.34)');
  gSpine.addColorStop(0.55, 'rgba(30,4,8,0.12)');
  gSpine.addColorStop(0.75, 'rgba(255,215,175,0.08)');
  gSpine.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gSpine; x.fillRect(0, 0, 128, h);
  x.fillStyle = 'rgba(25,3,6,0.28)'; x.fillRect(54, 0, 6, h);
  x.fillStyle = 'rgba(255,210,175,0.09)'; x.fillRect(61, 0, 3, h);

  // Ornate border, bookbinding stitch lines, floral corner flourishes & marigold studs
  both((k, col) => {
    k.strokeStyle = col;
    k.lineWidth = 11; k.strokeRect(86, 86, w - 172, h - 172);
    k.lineWidth = 4; k.strokeRect(118, 118, w - 236, h - 236);
    k.save();
    k.setLineDash([14, 14]);
    k.lineWidth = 3;
    k.strokeRect(58, 58, w - 116, h - 116);
    k.restore();
    for (const [cx, cy, sx, sy] of [
      [118, 118, 1, 1], [w - 118, 118, -1, 1], [118, h - 118, 1, -1], [w - 118, h - 118, -1, -1],
    ]) {
      k.beginPath(); k.arc(cx, cy, 34, 0, TAU); k.fillStyle = col; k.fill();
      k.beginPath();
      k.moveTo(cx + sx * 42, cy + sy * 8);
      k.quadraticCurveTo(cx + sx * 68, cy + sy * 14, cx + sx * 76, cy + sy * 38);
      k.quadraticCurveTo(cx + sx * 46, cy + sy * 44, cx + sx * 42, cy + sy * 8);
      k.fill();
      k.beginPath();
      k.moveTo(cx + sx * 8, cy + sy * 42);
      k.quadraticCurveTo(cx + sx * 14, cy + sy * 68, cx + sx * 38, cy + sy * 76);
      k.quadraticCurveTo(cx + sx * 44, cy + sy * 46, cx + sx * 8, cy + sy * 42);
      k.fill();
    }
  });

  // Foil typography (cover flipped around X inside `open`, upright in camera view when closed)
  both((k, col) => {
    k.fillStyle = col; k.textAlign = 'center'; k.textBaseline = 'alphabetic';
    k.font = 'bold 110px "Baloo 2"'; k.fillText('छठ २०२६', w * 0.64, h * 0.30);
    k.font = '205px "Lilita One"'; k.fillText('CHHATH', w * 0.64, h * 0.50);
    k.font = '155px "Lilita One"'; k.fillText('2026', w * 0.64, h * 0.66);
    k.font = 'italic 64px "IM Fell English"'; k.fillText('~ Aurangabad Family Memoir ~', w * 0.64, h * 0.80);
  });

  // Left circular paper-cut medallion: Chhath sunset ghat + sugarcane arches + glowing diya
  const cx = w * 0.24, cy = h * 0.51, r = 325;
  both((k, col) => {
    k.beginPath(); k.arc(cx, cy, r + 26, 0, TAU);
    k.lineWidth = 14; k.strokeStyle = col; k.stroke();
  });

  x.save();
  x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.clip();
  const skyG = x.createLinearGradient(0, cy - r, 0, cy + r);
  skyG.addColorStop(0, '#f97316'); skyG.addColorStop(0.55, '#fde68a'); skyG.addColorStop(1, '#1e3a8a');
  x.fillStyle = skyG; x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  // Setting sun + halo
  x.beginPath(); x.arc(cx, cy - r * 0.08, r * 0.42, 0, TAU); x.fillStyle = '#fef08a'; x.fill();
  x.beginPath(); x.arc(cx, cy - r * 0.08, r * 0.29, 0, TAU); x.fillStyle = '#fb923c'; x.fill();
  // River ripples
  x.fillStyle = '#1d4ed8'; x.fillRect(cx - r, cy + r * 0.14, 2 * r, r);
  x.strokeStyle = '#fcd34d'; x.lineWidth = 10; x.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const yy = cy + r * (0.24 + i * 0.11), hw = r * (0.58 - i * 0.07);
    x.beginPath(); x.moveTo(cx - hw, yy); x.lineTo(cx + hw, yy); x.stroke();
  }
  // Cut-paper sugarcane stalks flanking medallion
  x.strokeStyle = '#14532d'; x.lineWidth = 16;
  for (const s of [-1, 1]) {
    x.beginPath();
    x.moveTo(cx + s * r * 0.52, cy + r * 0.85);
    x.quadraticCurveTo(cx + s * r * 0.44, cy - r * 0.1, cx + s * r * 0.12, cy - r * 0.65);
    x.stroke();
  }
  // Glowing earthen Diya foreground
  x.beginPath();
  x.moveTo(cx - 115, cy + r * 0.56);
  x.quadraticCurveTo(cx, cy + r * 0.84, cx + 115, cy + r * 0.56);
  x.closePath();
  x.fillStyle = '#b45309'; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
  x.beginPath();
  x.moveTo(cx, cy + r * 0.24);
  x.quadraticCurveTo(cx + 38, cy + r * 0.42, cx, cy + r * 0.54);
  x.quadraticCurveTo(cx - 38, cy + r * 0.42, cx, cy + r * 0.24);
  x.fillStyle = '#fef08a'; x.fill();
  x.restore();

  y.save(); y.beginPath(); y.arc(cx, cy, r, 0, TAU); y.fillStyle = 'rgb(0,210,0)'; y.fill(); y.restore();
  return { c, m };
}

function gutter(g, axis) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const d = axis === 'z' ? p.getZ(i) : p.getY(i), dip = -0.0045 * Math.exp(-d / 0.012);
    if (axis === 'z') p.setY(i, p.getY(i) + dip);
    else p.setZ(i, p.getZ(i) + dip);
  }
  g.computeVertexNormals();
}

function bevelBoardGeo(w, h, d, b = 0.0008) {
  const s = new THREE.Shape();
  const hw = Math.max(0.001, w * 0.5 - b), hh = Math.max(0.001, h * 0.5 - b);
  s.moveTo(-hw, -hh); s.lineTo(hw, -hh); s.lineTo(hw, hh); s.lineTo(-hw, hh); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.0004, d - b * 2), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2 });
  g.center();
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  uv.needsUpdate = true;
  return g;
}

export function makeBook(cover) {
  const root = new THREE.Group();
  const bump = paperBumpTex();
  const cloth = new THREE.MeshStandardMaterial({ map: clothTexture(), bumpMap: bump, bumpScale: 0.0005, roughness: 0.88, envMapIntensity: 0.42 });
  const edge = texOf(edgeCanvas()); edge.wrapS = edge.wrapT = THREE.RepeatWrapping;
  const edgeMat = new THREE.MeshStandardMaterial({ map: edge, bumpMap: bump, bumpScale: 0.00035, roughness: 0.94, envMapIntensity: 0.25 });
  const pageTop = new THREE.MeshStandardMaterial({ color: '#ddd0b4', roughness: 0.96, envMapIntensity: 0.22 });
  const ribbonMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.44, envMapIntensity: 0.65, side: THREE.DoubleSide });

  // Delicate crimson satin bookmark ribbon with classic swallowtail V-cut tip draped over fore-edge
  const ribbon = new THREE.Group();
  const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.0010, 0.022), ribbonMat);
  rTop.position.set(0.095, BT + HB - 0.0022, BD - 0.002);
  rTop.rotation.x = 0.35;
  const rTailShape = new THREE.Shape();
  rTailShape.moveTo(-0.0055, 0); rTailShape.lineTo(0.0055, 0);
  rTailShape.lineTo(0.0055, 0.024); rTailShape.lineTo(0, 0.018); rTailShape.lineTo(-0.0055, 0.024); rTailShape.closePath();
  const rDrop = new THREE.Mesh(new THREE.ExtrudeGeometry(rTailShape, { depth: 0.0008, bevelEnabled: false }), ribbonMat);
  rDrop.rotation.x = Math.PI * 0.46; rDrop.rotation.z = -0.14;
  rDrop.position.set(0.095, 0.0020, BD + 0.002);
  rDrop.castShadow = true;
  ribbon.add(rTop, rDrop);
  root.add(ribbon);

  // Grounding contact shadow directly beneath the hardcover onto the wood table
  const contactAO = new THREE.Mesh(
    new THREE.PlaneGeometry(BW + 0.088, BD + 0.084),
    new THREE.MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, depthWrite: false, opacity: 0.96 })
  );
  contactAO.rotation.x = -Math.PI / 2;
  contactAO.position.set(0, 0.0005, BD / 2 + 0.003);
  root.add(contactAO);

  const lbGeo = bevelBoardGeo(BW + 0.014, BD + 0.008, BT, 0.0007);
  lbGeo.rotateX(Math.PI / 2);
  const lb = new THREE.Mesh(lbGeo, cloth);
  lb.position.set(0, BT / 2, BD / 2 + 0.003);
  const lp = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.006, HB - 0.0006, BD - 0.008), [edgeMat, edgeMat, pageTop, pageTop, edgeMat, edgeMat]);
  lp.position.set(0, BT + (HB - 0.0006) / 2, BD / 2 - 0.001);
  for (const m of [lb, lp]) { m.castShadow = m.receiveShadow = true; root.add(m); }

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(PG, PG, BW + 0.014, 24, 1, false, Math.PI, Math.PI), cloth);
  spine.rotation.z = Math.PI / 2; spine.position.set(0, PG, -0.001); spine.castShadow = true; root.add(spine);

  const hinge = new THREE.Group(); hinge.position.set(0, PG, 0); root.add(hinge);
  const upper = new THREE.Group(); hinge.add(upper);
  const open = new THREE.Group(); open.rotation.x = Math.PI / 2; upper.add(open);

  const up = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.006, BD - 0.008, HB), [edgeMat, edgeMat, edgeMat, edgeMat, pageTop, pageTop]);
  up.position.set(0, BD / 2 - 0.001, -HB / 2);
  const ub = new THREE.Mesh(bevelBoardGeo(BW + 0.014, BD + 0.008, BT, 0.0007), cloth);
  ub.position.set(0, BD / 2 + 0.003, -HB - BT / 2);
  const coverTex = texOf(cover.c), mr = texOf(cover.m, { linear: true });
  const coverMat = new THREE.MeshStandardMaterial({ map: coverTex, roughnessMap: mr, metalnessMap: mr, bumpMap: bump, bumpScale: 0.0008, roughness: 1, metalness: 1, envMapIntensity: 0.85 });
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(BW + 0.010, BD + 0.004), coverMat);
  cp.rotation.x = Math.PI; cp.position.set(0, BD / 2 + 0.003, -HB - BT - 0.0003);
  for (const m of [up, ub, cp]) { m.castShadow = m.receiveShadow = true; open.add(m); }

  const groundGeo = new THREE.PlaneGeometry(BW - 0.012, BD - 0.012, 1, 30);
  groundGeo.rotateX(-Math.PI / 2); groundGeo.translate(0, 0, (BD - 0.012) / 2); gutter(groundGeo, 'z');
  const groundMat = new THREE.MeshStandardMaterial({ roughness: 0.92, bumpMap: bump, bumpScale: 0.00045, envMapIntensity: 0.24, color: '#ffffff' });
  const ground = new THREE.Mesh(groundGeo, groundMat); ground.position.y = 0.0003; ground.receiveShadow = true;
  const stage = new THREE.Group(); hinge.add(stage); stage.add(ground);

  const backGeo = new THREE.PlaneGeometry(BW - 0.012, BD - 0.012, 1, 30);
  backGeo.translate(0, (BD - 0.012) / 2, 0); gutter(backGeo, 'y');
  const backMat = new THREE.MeshStandardMaterial({ roughness: 0.92, bumpMap: bump, bumpScale: 0.00045, envMapIntensity: 0.24, color: '#ffffff' });
  const back = new THREE.Mesh(backGeo, backMat); back.position.z = 0.0003; back.receiveShadow = true; open.add(back);
  const sky = new THREE.Group(); open.add(sky);

  // Integrated curvature turning page (front = old ground, back = new sky)
  const NS = 40, mkLeafGeo = () => new THREE.PlaneGeometry(BW - 0.008, 1, 1, NS);
  const lf = mkLeafGeo(), lb2 = mkLeafGeo();
  const leafFront = new THREE.Mesh(lf, new THREE.MeshStandardMaterial({ roughness: 0.92, bumpMap: bump, bumpScale: 0.00042, envMapIntensity: 0.24, side: THREE.FrontSide }));
  const leafBack = new THREE.Mesh(lb2, new THREE.MeshStandardMaterial({ roughness: 0.92, bumpMap: bump, bumpScale: 0.00042, envMapIntensity: 0.24, side: THREE.BackSide }));
  const uvB = lb2.attributes.uv;
  for (let i = 0; i < uvB.count; i++) uvB.setY(i, 1 - lf.attributes.uv.getY(i));
  uvB.needsUpdate = true;
  for (const m of [leafFront, leafBack]) {
    m.material.emissive = new THREE.Color(0.42, 0.4, 0.38);
    m.castShadow = true; m.receiveShadow = true; m.visible = false; stage.add(m);
  }

  function setLeaf(u, bendAmt = 0.55) {
    const vis = u > 0 && u < 1;
    leafFront.visible = leafBack.visible = vis;
    if (!vis) return;
    const th = Math.PI / 2 * u, L = bendAmt * Math.sin(Math.PI * u);
    for (const g of [lf, lb2]) {
      const p = g.attributes.position;
      let zz = 0, yy = 0;
      const col = [];
      for (let iy = 0; iy <= NS; iy++) {
        const s = iy / NS;
        if (iy > 0) {
          const phi = th * (1 - L * (s - 0.5 / NS));
          zz += Math.cos(phi) * BD / NS;
          yy += Math.sin(phi) * BD / NS;
        }
        col.push([yy, zz]);
      }
      for (let iy = 0; iy <= NS; iy++) {
        for (let ix = 0; ix < 2; ix++) {
          const k = iy * 2 + ix;
          p.setY(k, col[iy][0] + 0.0009);
          p.setZ(k, col[iy][1]);
        }
      }
      p.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    }
  }

  function setOpen(th) { upper.rotation.x = -th; }
  return { root, hinge, upper, open, stage, sky, ground, back, groundMat, backMat, leafFront, leafBack, setLeaf, setOpen, coverMat };
}
