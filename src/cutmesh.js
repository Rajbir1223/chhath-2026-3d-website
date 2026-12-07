// Cut-paper Three.js primitives: art front, tinted plain paper back, alpha-mapped silhouette shadows, threads, instanced particles
import * as THREE from 'three';

let defaultAniso = 8;
let useAlphaToCoverage = true;
export function configureCutMesh({ anisotropy = 8, alphaToCoverage = true } = {}) {
  defaultAniso = anisotropy;
  useAlphaToCoverage = alphaToCoverage;
}
export const isAlphaToCoverageEnabled = () => useAlphaToCoverage;

export function texOf(c, o = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = o.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = o.anisotropy ?? defaultAniso;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

let sharedPaperBump = null;
export function paperBumpTex() {
  if (sharedPaperBump) return sharedPaperBump;
  const c = document.createElement('canvas'); c.width = c.height = 192;
  const x = c.getContext('2d');
  x.fillStyle = '#808080'; x.fillRect(0, 0, 192, 192);
  let s = 1337;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 1800; i++) {
    const v = 96 + Math.floor(rnd() * 68);
    x.fillStyle = `rgba(${v},${v},${v},0.36)`;
    x.fillRect(rnd() * 192, rnd() * 192, 1 + rnd() * 2.4, 1 + rnd() * 1.8);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  sharedPaperBump = t;
  return t;
}

const matCache = new Map();
export function cutMats(tex, backCol = '#efe8da') {
  const k = tex.uuid + '|' + backCol;
  if (matCache.has(k)) return matCache.get(k);
  const bump = paperBumpTex();
  const front = new THREE.MeshStandardMaterial({ map: tex, bumpMap: bump, bumpScale: 0.00042, alphaTest: 0.5, alphaToCoverage: useAlphaToCoverage, roughness: 0.90, envMapIntensity: 0.28, side: THREE.FrontSide });
  const back = new THREE.MeshStandardMaterial({ map: tex, bumpMap: bump, bumpScale: 0.00042, alphaTest: 0.5, alphaToCoverage: useAlphaToCoverage, roughness: 0.94, envMapIntensity: 0.26, side: THREE.BackSide });
  const bc = new THREE.Color(backCol);
  back.onBeforeCompile = s => {
    s.uniforms.backCol = { value: bc };
    s.fragmentShader = 'uniform vec3 backCol;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = backCol;');
  };
  back.customProgramCacheKey = () => 'paperback_' + backCol;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
  const r = { front, back, depth };
  matCache.set(k, r);
  return r;
}

export function cutMesh(item, o = {}) {
  const tex = o.tex || texOf(item.c);
  const s = o.s ?? 1, w = item.w * s, h = item.h * s;
  const geo = new THREE.PlaneGeometry(w, h);
  geo.translate(w / 2 - item.ax * w, item.ay * h - h / 2, 0);
  const m = cutMats(tex, o.backCol);
  const f = new THREE.Mesh(geo, m.front), b = new THREE.Mesh(geo, m.back);
  f.castShadow = o.shadow ?? true;
  f.customDepthMaterial = m.depth;
  f.receiveShadow = true;
  b.receiveShadow = true;
  const g = new THREE.Group();
  g.add(f, b);
  g.userData = { w, h, tex, front: f, back: b };
  return g;
}

let blobTex = null;
export function blobShadow(r, a = 0.45) {
  if (!blobTex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    blobTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: a, depthWrite: false, color: '#2a1a10' }));
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 2;
  m.material.polygonOffset = true;
  m.material.polygonOffsetFactor = -2;
  return m;
}

export function thread(len, col = '#6b5a4a') {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.00018, 0.00018, len, 5), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }));
  m.geometry.translate(0, len / 2, 0);
  m.castShadow = true;
  return m;
}

export function particles(geo, mat, n, fn) {
  const im = new THREE.InstancedMesh(geo, mat, n);
  im.frustumCulled = false;
  const d = new THREE.Object3D();
  im.userData.update = t => {
    let any = false;
    for (let i = 0; i < n; i++) {
      const p = fn(i, t);
      if (!p || p.s <= 0) {
        d.position.set(0, -10, 0); d.scale.setScalar(1e-5);
      } else {
        any = true;
        d.position.set(p.x, p.y, p.z);
        d.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
        d.scale.setScalar(p.s);
      }
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
      if (p && p.col && im.instanceColor !== undefined) im.setColorAt(i, p.col);
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.visible = any;
  };
  return im;
}
