// Fully Responsive Scroll-Driven Pop-Up Book Web App (Desktop, Ultrawide, Tablet & Mobile Portrait)
import './style.css';
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, lerp, seg, ss, eio, eo, back, TAU, mulberry, track, spring } from './lib.js';
import { makeBook, coverCanvases, texOf, BW, BD, PG } from './book.js';
import { setArtScale } from './art.js';
import { pagesAsync, buildSetsAsync, buildSlats, updatePops, RISE, FOLD } from './sets.js';
import { makeActor } from './actors.js';
import { particles, configureCutMesh, paperBumpTex } from './cutmesh.js';
import { makePost } from './post.js';
import { DUR, OPEN, CLOSE, TURNS, POST_CREDITS_AT } from './story.js';
import * as HUD from './hud.js';
import { createStudioIntro } from './intro.js';
import { buildRoom } from './room.js';
import { preloadSfx, authorizeSfx, pauseSfx, resetSfxCursor, updateSfx, playCardClick } from './sfx.js';

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches || false;
const isMobileDevice = isCoarsePointer || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
if (isMobileDevice) document.body.classList.add('mobile-lite');
configureCutMesh({ anisotropy: isMobileDevice ? 2 : 8, alphaToCoverage: !isMobileDevice });
setArtScale(isMobileDevice ? 0.54 : 0.85);

const stageEl = document.getElementById('stage');
const ov = document.getElementById('ov'), OX = ov.getContext('2d');
const studioIntro = createStudioIntro(document.body);
let introT = 0;
let introDone = false;
let appAssetsReady = false;

studioIntro.update(0);

const yieldFrame = () => new Promise(resolve => requestAnimationFrame(() => resolve()));

// Smooth 60fps wordmark intro loop running continuously while background assets build incrementally
const preIntroStartWall = performance.now();
let preIntroRaf = 0;
function preIntroTick() {
  if (appAssetsReady || introDone) return;
  introT = Math.min(3.45, Math.max(0, (performance.now() - preIntroStartWall) / 1000));
  studioIntro.update(introT);
  preIntroRaf = requestAnimationFrame(preIntroTick);
}
preIntroRaf = requestAnimationFrame(preIntroTick);

const getWebglDpr = () => Math.min(isMobileDevice ? 1.15 : 1.5, window.devicePixelRatio || 1);
const getHudDpr = () => Math.min(1.5, window.devicePixelRatio || 1);

let viewW = Math.max(1, stageEl.clientWidth || window.innerWidth);
let viewH = Math.max(1, stageEl.clientHeight || window.innerHeight);
let dpr = getWebglDpr();
let hudDpr = getHudDpr();

const renderer = new THREE.WebGLRenderer({ antialias: isMobileDevice, powerPreference: 'high-performance' });
renderer.debug.checkShaderErrors = !import.meta.env.PROD;
renderer.setPixelRatio(dpr);
renderer.setSize(viewW, viewH, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = isMobileDevice ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.94;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stageEl.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(30, viewW / Math.max(1, viewH), 0.004, 30);
const post = makePost(renderer, scene, cam, Math.max(1, Math.round(viewW * dpr)), Math.max(1, Math.round(viewH * dpr)), { mobile: isMobileDevice });

let appliedW = 0, appliedH = 0, appliedDpr = 0, resizeTimer = 0;
function commitRenderSize(w, h, nextDpr, nextHudDpr) {
  appliedW = w;
  appliedH = h;
  appliedDpr = nextDpr;
  dpr = nextDpr;
  hudDpr = nextHudDpr;
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, false);
  post.resize(w, h, dpr);
  ov.width = Math.round(w * hudDpr);
  ov.height = Math.round(h * hudDpr);
  OX.setTransform(hudDpr, 0, 0, hudDpr, 0, 0);
}

function resizeAll() {
  viewW = Math.max(1, stageEl.clientWidth || document.documentElement.clientWidth);
  viewH = Math.max(1, stageEl.clientHeight || window.innerHeight);
  const nextDpr = getWebglDpr();
  const nextHudDpr = getHudDpr();
  cam.aspect = viewW / viewH;
  cam.updateProjectionMatrix();

  const widthChanged = Math.abs(viewW - appliedW) > 2;
  const dprChanged = Math.abs(nextDpr - appliedDpr) > 0.01;
  // On phones, scrolling collapses/expands the URL bar (changing height repeatedly); defer heavy WebGL RT reallocs until height settles
  if (!isMobileDevice || appliedW === 0 || widthChanged || dprChanged) {
    window.clearTimeout(resizeTimer);
    commitRenderSize(viewW, viewH, nextDpr, nextHudDpr);
  } else if (Math.abs(viewH - appliedH) > 2) {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      commitRenderSize(viewW, viewH, getWebglDpr(), getHudDpr());
    }, 160);
  }
}
window.addEventListener('resize', resizeAll, { passive: true });
resizeAll();

// ---------- Parallel Asset Preload (Fonts, Family Photographs, HDR & CC0 Props) ----------
const fontList = [
  '500 40px Fredoka', '600 40px Fredoka', '700 40px Fredoka',
  '40px "Lilita One"', '40px "IM Fell English"', 'italic 40px "IM Fell English"',
  'bold 40px "Baloo 2"',
];
const PHOTO_NAMES = [
  'arrival_stairs', 'nahay_prep', 'dadi', 'babaji', 'kharna_nihit', 'kharna_stairs', 'kharna_night',
  'thekua_prep', 'sandhya_daura', 'sandhya_vratis', 'usha_arches', 'usha_sunrise', 'usha_family',
  'arya_arghya', 'sandhya_boys', 'tushar', 'vratis_group', 'nihit_treats', 'rahul_gang',
  'yash', 'funny_selfie', 'mohan_shaadi',
];
const photos = {};
const tl = new THREE.TextureLoader();
const gl = new GLTFLoader();

async function loadProp(url, x, z, s, ry) {
  try {
    const m = (await gl.loadAsync(url)).scene;
    m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry;
    m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    scene.add(m); return m;
  } catch { return null; }
}

const [ , , hdr, lamp, , tea, realClock ] = await Promise.all([
  Promise.all(fontList.map(f => document.fonts.load(f, 'Chhath छठ २०२६ नहाय-खाय खरना संध्या अर्घ्य उषा').catch(() => {}))),
  Promise.all(PHOTO_NAMES.map(name => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { photos[name] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `/assets/photos/${name}.jpg`;
  }))),
  new RGBELoader().loadAsync('/assets/polyhaven/lythwood_lounge_2k.hdr'),
  loadProp('/assets/polyhaven/desk_lamp_arm_01/desk_lamp_arm_01.gltf', -0.34, 0.43, 0.54, -0.76),
  loadProp('/assets/potted_plant_04/potted_plant_04.gltf', 0.385, -0.02, 0.88, 0.4),
  loadProp('/assets/polyhaven/tea_set_01/tea_set_01.gltf', 0, 0, 1, 0),
  loadProp('/assets/alarm_clock_01/alarm_clock_01.gltf', -0.33, 0.14, 0.98, 0.78),
]);

hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.backgroundRotation.set(0, 2.2, 0); scene.environmentRotation.set(0, 2.2, 0);

const wt = n => {
  const t = tl.load(`/assets/polyhaven/walnut_${n}.jpg`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.4); t.anisotropy = isMobileDevice ? 2 : 8;
  return t;
};
const wdiff = wt('diff'), wnor = wt('nor'), wrough = wt('rough');
wdiff.colorSpace = THREE.SRGBColorSpace;
const deskShape = new THREE.Shape();
deskShape.moveTo(-1.595, -1.095); deskShape.lineTo(1.595, -1.095);
deskShape.lineTo(1.595, 1.095); deskShape.lineTo(-1.595, 1.095); deskShape.closePath();
const deskGeo = new THREE.ExtrudeGeometry(deskShape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 });
deskGeo.rotateX(Math.PI / 2);
deskGeo.translate(0, 0.016, 0);
{
  const p = deskGeo.attributes.position, uv = deskGeo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 3.2 + 0.5, p.getZ(i) / 2.2 + 0.5);
  uv.needsUpdate = true;
}
const desk = new THREE.Mesh(
  deskGeo,
  new THREE.MeshStandardMaterial({
    map: wdiff, normalMap: wnor, normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: wrough, roughness: 0.82, color: '#c49d7d', envMapIntensity: 0.42,
  })
);
desk.position.set(0, -0.02, 0.28); desk.receiveShadow = true; scene.add(desk);
const room = buildRoom(scene, { diff: wdiff, nor: wnor, rough: wrough });
await yieldFrame();

if (lamp) lamp.traverse(o => {
  if (o.isMesh && o.material.name.includes('light')) {
    o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffd89c'); o.material.emissiveIntensity = 5.0;
  }
});
if (tea) {
  const keep = { tea_set_01_teapot_01: [0.365, 0.13, 0.5], tea_set_01_teapot_01_lid: [0.365, 0.13, 0.5], tea_set_01_cup_small_01: [0.325, 0.27, 2.2], tea_set_01_saucer_circular_04: [0.325, 0.27, 0] };
  const drop = [];
  tea.traverse(o => {
    if (!o.name.startsWith('tea_set_01_')) return;
    const k = keep[o.name];
    if (!k) drop.push(o);
    else { o.position.x = k[0]; o.position.z = k[1]; o.rotation.y = k[2]; if (o.name.includes('cup_small')) o.position.y += 0.012; }
  });
  drop.forEach(o => o.parent?.remove(o));
}
if (realClock) realClock.traverse(o => {
  if (o.isMesh && o.material.name.includes('Glass')) {
    o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.18; o.material.roughness = 0.05; o.castShadow = false;
  }
});

// ---------- Book & Five Spreads (built incrementally so opening animation stays 60fps) ----------
const texScale = isMobileDevice ? 0.625 : 1;
const book = makeBook(coverCanvases(texScale));
scene.add(book.root);
await yieldFrame();

const P = await pagesAsync(texScale, yieldFrame), PT = {};
for (const k in P) PT[k] = texOf(P[k]);
const SPREAD = [
  { sky: PT.sky0, ground: PT.ground0 },
  { sky: PT.sky1day, skyNight: PT.sky1night, ground: PT.ground1, groundNight: PT.ground1night },
  { sky: PT.sky2, ground: PT.ground2 },
  { sky: PT.sky3, skyDawn: PT.sky3dawn, ground: PT.ground3, groundDawn: PT.ground3dawn },
  { skyThanks: PT.sky4thanks, groundThanks: PT.ground4thanks, sky: PT.sky4, ground: PT.ground4 },
];
const { L: POPS, ex: EX } = await buildSetsAsync(book, photos, yieldFrame);
const PHOTO_CARDS = POPS.filter(r => r.photo && r.photoMesh);
const photoRaycaster = new THREE.Raycaster();
const photoPointer = new THREE.Vector2();
let hoveredPhoto = null;
let activeSpread = 0;
buildSlats(book, PT.sky1day, PT.sky1night, EX);
await yieldFrame();

// Scene-scoped photo viewer: only cards belonging to the currently open spread are navigable.
const viewer = document.getElementById('photo-viewer');
const viewerImage = document.getElementById('photo-viewer-image');
const viewerTitle = document.getElementById('photo-viewer-title');
const viewerCount = document.getElementById('photo-viewer-count');
const viewerThumbs = document.getElementById('photo-viewer-thumbs');
let galleryItems = [];
let galleryIndex = 0;

function showGalleryItem(index) {
  if (!galleryItems.length) return;
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[galleryIndex];
  viewerImage.classList.add('changing');
  viewerImage.src = item.photo.image.src;
  viewerImage.alt = item.photo.label;
  viewerTitle.textContent = item.photo.label;
  viewerCount.textContent = `${galleryIndex + 1} / ${galleryItems.length}`;
  [...viewerThumbs.children].forEach((thumb, i) => {
    thumb.classList.toggle('active', i === galleryIndex);
    thumb.setAttribute('aria-current', i === galleryIndex ? 'true' : 'false');
  });
  requestAnimationFrame(() => viewerImage.classList.remove('changing'));
}

function openGallery(selected) {
  galleryItems = PHOTO_CARDS.filter(r => r.spread === activeSpread && r.g.visible && r.photo?.image);
  if (!galleryItems.length) return;
  authorizeSfx();
  playCardClick();
  galleryIndex = Math.max(0, galleryItems.indexOf(selected));
  viewerThumbs.replaceChildren(...galleryItems.map((r, i) => {
    const button = document.createElement('button');
    button.className = 'photo-thumb';
    button.type = 'button';
    button.setAttribute('aria-label', `View ${r.photo.label}`);
    const image = document.createElement('img');
    image.src = r.photo.image.src;
    image.alt = '';
    button.append(image);
    button.addEventListener('click', () => showGalleryItem(i));
    return button;
  }));
  viewer.classList.remove('hidden');
  viewer.setAttribute('aria-hidden', 'false');
  showGalleryItem(galleryIndex);
  viewer.querySelector('[data-gallery-close]').focus();
}

function closeGallery() {
  viewer.classList.add('hidden');
  viewer.setAttribute('aria-hidden', 'true');
  renderer.domElement.focus?.();
}

viewer.querySelector('[data-gallery-close]').addEventListener('click', closeGallery);
viewer.querySelector('[data-gallery-prev]').addEventListener('click', () => showGalleryItem(galleryIndex - 1));
viewer.querySelector('[data-gallery-next]').addEventListener('click', () => showGalleryItem(galleryIndex + 1));
viewer.addEventListener('click', e => { if (e.target === viewer) closeGallery(); });
viewer.addEventListener('wheel', e => e.preventDefault(), { passive: false });
document.addEventListener('keydown', e => {
  if (viewer.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeGallery();
  if (e.key === 'ArrowLeft') showGalleryItem(galleryIndex - 1);
  if (e.key === 'ArrowRight') showGalleryItem(galleryIndex + 1);
});

function photoAtPointer(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  photoPointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  photoRaycaster.setFromCamera(photoPointer, cam);
  const active = PHOTO_CARDS.filter(r => r.spread === activeSpread && r.g.visible && r.photoMesh);
  const hit = photoRaycaster.intersectObjects(active.map(r => r.photoMesh), false)[0]?.object;
  return hit ? active.find(r => r.photoMesh === hit) || null : null;
}

renderer.domElement.tabIndex = 0;
renderer.domElement.addEventListener('pointermove', event => {
  if (isMobileDevice || event.pointerType === 'touch' || !viewer.classList.contains('hidden')) return;
  hoveredPhoto = photoAtPointer(event);
  renderer.domElement.style.cursor = hoveredPhoto ? 'pointer' : 'default';
}, { passive: true });
renderer.domElement.addEventListener('pointerleave', () => {
  hoveredPhoto = null;
  renderer.domElement.style.cursor = 'default';
});
renderer.domElement.addEventListener('click', event => {
  if (viewer.classList.contains('hidden')) {
    const selected = photoAtPointer(event);
    if (selected) openGallery(selected);
  }
});

// ---------- Cast ----------
const narrator = makeActor({ top: '#d97706', topS: '#92400e', pants: '#1e3a5f', glasses: true, prop: 'suitcase' }, 0.042);
const nanaji   = makeActor({ top: '#fef3c7', topS: '#d6d3d1', pants: '#e7e5e4', hair: '#e5e7eb', glasses: true, mustache: true }, 0.046);
const mohan    = makeActor({ top: '#1d4ed8', topS: '#1e3a8a', pants: '#1f2937', prop: 'shield' }, 0.044);
const harshit  = makeActor({ top: '#10b981', topS: '#047857', pants: '#374151' }, 0.042);
const vratiCols = [['#f59e0b', '#b45309'], ['#ef4444', '#b91c1c'], ['#db2777', '#9d174d'], ['#ea580c', '#9a3412']];
const vratis = vratiCols.map(([top, topS]) => makeActor({ top, topS, saree: true, crown: 'vrati_soop' }, 0.042));
const vaibhav  = makeActor({ top: '#0284c7', topS: '#0369a1', pants: '#1e293b', prop: 'sparkler' }, 0.041);
const shinu    = makeActor({ top: '#ec4899', topS: '#be185d', pants: '#334155', prop: 'sparkler' }, 0.040);
for (const a of [narrator, nanaji, mohan, harshit, vaibhav, shinu, ...vratis]) book.stage.add(a.root, a.shadow);
await yieldFrame();

// ---------- Optimized Lighting & Adaptive Shadow Resolution ----------
const shadowSize = isMobileDevice ? 1024 : 2048;
const lampHead = new THREE.Vector3(-0.29, 0.37, 0.41);
const spot = new THREE.SpotLight('#ffefd6', 0, 3, 0.78, 0.55, 2);
spot.position.copy(lampHead); spot.target.position.set(0.02, 0, 0.16);
spot.castShadow = !isMobileDevice;
if (spot.castShadow) {
  spot.shadow.mapSize.set(shadowSize, shadowSize);
  spot.shadow.bias = -0.00008; spot.shadow.normalBias = 0.0005; spot.shadow.radius = 4;
}
scene.add(spot, spot.target);
const bulb = new THREE.PointLight('#ffcf94', 0, 0.7, 2); bulb.position.copy(lampHead).add(new THREE.Vector3(0, -0.02, 0)); scene.add(bulb);
const sun = new THREE.DirectionalLight('#fff4e0', 0);
sun.castShadow = true; sun.shadow.mapSize.set(shadowSize, shadowSize); sun.shadow.bias = -0.00008; sun.shadow.normalBias = 0.0004; sun.shadow.radius = isMobileDevice ? 2 : 3;
Object.assign(sun.shadow.camera, { left: -0.45, right: 0.45, top: 0.45, bottom: -0.45, near: 0.1, far: 3 });
scene.add(sun);
const hemi = new THREE.HemisphereLight('#ffe9cc', '#6d5540', 0);
scene.add(hemi);

const _sunBaseCol = new THREE.Color('#fff1d6');
const _sunNightCol = new THREE.Color('#6b8cff');
const _sunDuskCol = new THREE.Color('#ffaa5b');
const _lightsOut = { sunI: 0, sunCol: new THREE.Color('#fff1d6'), lampI: 0, hemiI: 0, envI: 0 };
function lightsAt(t) {
  const isNight1 = seg(t, 12.1, 12.8);
  const isDawn0  = seg(t, 26.5, 30.35) * (1 - seg(t, 30.35, 32.0));
  const sunrise  = seg(t, 30.35, 33.1);
  const coldNight = Math.max(isNight1 * (1 - seg(t, 18.4, 19.2)), isDawn0);
  const duskWarm = seg(t, 18.8, 25.6) * (1 - seg(t, 25.8, 26.5));
  const shaadiDim = seg(t, 40.05, 40.45) * (1 - seg(t, 41.50, 41.95));
  const shaadiBright = seg(t, POST_CREDITS_AT + 1.0, POST_CREDITS_AT + 1.8);
  _lightsOut.sunI = (lerp(1.44, 0.64, coldNight) + duskWarm * 0.28 + sunrise * 0.42 + shaadiBright * 0.16) * (1 - shaadiDim * 0.52);
  _lightsOut.sunCol.copy(_sunBaseCol).lerp(_sunNightCol, coldNight * 0.72).lerp(_sunDuskCol, duskWarm * 0.62 + sunrise * 0.58);
  _lightsOut.lampI = 0.42 + isNight1 * 0.32 + duskWarm * 0.25 + sunrise * 0.34 + shaadiBright * 0.18;
  _lightsOut.hemiI = (lerp(0.46, 0.24, coldNight) + sunrise * 0.16) * (1 - shaadiDim * 0.45);
  _lightsOut.envI = lerp(0.62, 0.32, coldNight) * (1 - shaadiDim * 0.35);
  return _lightsOut;
}

// ---------- Instanced Particles ----------
const PS = [];
const R_P = mulberry(77);
{
  const dustN = isMobileDevice ? 30 : 48;
  const data = [...Array(dustN)].map(() => ({ x: -0.26 + R_P() * 0.56, y: 0.03 + R_P() * 0.27, z: 0.04 + R_P() * 0.36, sp: 0.38 + R_P() * 0.62, ph: R_P() * TAU, s: 0.0009 + R_P() * 0.0014 }));
  const im = particles(new THREE.SphereGeometry(1, 5, 5), new THREE.MeshBasicMaterial({ color: '#fff2cc', transparent: true, opacity: 0.58 }), dustN, (i, t, idle) => {
    const p = data[i];
    return { x: p.x + Math.sin(idle * p.sp + p.ph) * 0.017, y: p.y + Math.sin(idle * 0.68 + p.ph) * 0.012, z: p.z + Math.cos(idle * 0.45 + p.ph) * 0.006, s: p.s };
  });
  scene.add(im); PS.push(im);
}
{
  const data = [...Array(34)].map(() => ({ vx: (R_P() - 0.5) * 0.14, vy: 0.14 + R_P() * 0.16, vz: (R_P() - 0.5) * 0.10, ph: R_P() * 0.3 }));
  const im = particles(new THREE.SphereGeometry(1, 5, 5), new THREE.MeshBasicMaterial({ color: '#bae6fd' }), 34, (i, t) => {
    const u = t - 22.8 - data[i].ph;
    if (u < 0 || u > 0.9) return null;
    const x = 0.07 + data[i].vx * u, y = Math.max(0.003, 0.02 + data[i].vy * u - 0.25 * u * u), z = 0.17 + data[i].vz * u;
    return { x, y, z, s: 0.0022 * (1 - u / 0.9) };
  });
  book.stage.add(im); PS.push(im);
}
{
  const cols = ['#fde047', '#fb7185', '#38bdf8', '#fb923c', '#ffffff'].map(c => new THREE.Color(c));
  const data = [...Array(45)].map((_, i) => ({ burst: i % 3, vx: (R_P() - 0.5) * 0.22, vy: (R_P() - 0.2) * 0.22, vz: (R_P() - 0.5) * 0.08 }));
  const bx = [-0.08, 0.01, 0.10], bt = [28.75, 29.15, 29.55];
  const im = particles(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 45, (i, t) => {
    const d = data[i], u = t - bt[d.burst];
    if (u < 0 || u > 0.9) return null;
    return { x: bx[d.burst] + d.vx * u, y: 0.145 + d.vy * u - 0.09 * u * u, z: 0.05 + d.vz * u, s: 0.0028 * (1 - u), col: cols[i % cols.length] };
  });
  book.stage.add(im); PS.push(im);
}
{
  const cols = ['#fb7185', '#fde047', '#f43f5e', '#fbbf24', '#ffffff'].map(c => new THREE.Color(c));
  const thanksCols = ['#fde047', '#fef08a', '#fbbf24', '#fed7aa'].map(c => new THREE.Color(c));
  const data = [...Array(68)].map(() => ({ x: -0.19 + R_P() * 0.38, z: 0.04 + R_P() * 0.18, y0: 0.22 + R_P() * 0.15, sp: 0.04 + R_P() * 0.045, ph: R_P() * TAU }));
  const im = particles(new THREE.PlaneGeometry(0.007, 0.0045), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 68, (i, t, idle) => {
    if (t < RISE[4] || t > CLOSE[0] - 0.05) return null;
    if (t < POST_CREDITS_AT) {
      // Soft floating golden sparkles drifting gently over Hall of Thanks
      if (i % 2 === 1) return null;
      const d = data[i], u = t + idle * 0.35;
      return {
        x: d.x + Math.sin(u * 1.4 + d.ph) * 0.014,
        y: 0.04 + ((d.y0 + u * 0.015) % 0.20),
        z: d.z,
        rx: u * 2 + d.ph, ry: u * 1.5, rz: d.ph,
        s: 0.65,
        col: thanksCols[i % thanksCols.length],
      };
    }
    const u = Math.max(0.1, t - POST_CREDITS_AT + idle * 0.25);
    const d = data[i], y = d.y0 - ((u * d.sp) % 0.26);
    if (y < 0.004) return null;
    return { x: d.x + Math.sin(u * 3 + d.ph) * 0.015, y, z: d.z, rx: u * 4 + d.ph, ry: u * 3, rz: d.ph, s: 1.05, col: cols[i % cols.length] };
  });
  book.stage.add(im); PS.push(im);
}
PS.forEach(im => {
  const fn = im.userData.update;
  im.userData.update = (t, idle = 0) => fn(t, idle);
});

const camTrack = track([
  [0.0,  [0.06, 0.36, 0.80,  0.00, 0.03, 0.16, 31, 1.6, 0]],
  [1.0,  [0.02, 0.30, 0.69,  0.00, 0.04, 0.15, 31, 1.7, 0]],
  [2.7,  [-0.02, 0.21, 0.61, 0.00, 0.075, 0.12, 31, 1.8, 0]],
  [6.4,  [0.04, 0.20, 0.58,  0.01, 0.075, 0.12, 31, 1.8, 0]],
  [7.6,  [0.00, 0.30, 0.66,  0.00, 0.08, 0.14, 32, 1.5, 0]],
  [9.2,  [-0.04, 0.19, 0.56, -0.02, 0.075, 0.09, 30, 2.0, 0]],
  [12.0, [-0.03, 0.20, 0.57, -0.01, 0.075, 0.09, 30, 2.0, 0]],
  [13.0, [0.00, 0.24, 0.62,  0.00, 0.09, 0.10, 31, 1.8, 0]],
  [17.6, [0.06, 0.21, 0.58,  0.02, 0.085, 0.10, 31, 1.8, 0]],
  [18.8, [0.00, 0.30, 0.66,  0.00, 0.08, 0.14, 32, 1.5, 0]],
  [20.2, [-0.11, 0.13, 0.50, -0.04, 0.07, 0.10, 30, 2.1, 0]],
  [24.6, [0.10, 0.13, 0.50,  0.05, 0.07, 0.10, 30, 2.1, 0]],
  [26.1, [0.00, 0.30, 0.66,  0.00, 0.08, 0.14, 32, 1.5, 0]],
  [27.4, [-0.04, 0.20, 0.58, -0.01, 0.085, 0.09, 31, 1.8, 0]],
  [30.5, [0.00, 0.17, 0.55,  0.02, 0.09, 0.07, 30, 2.0, 0]],
  [32.6, [0.04, 0.20, 0.59,  0.02, 0.085, 0.09, 31, 1.8, 0]],
  [33.6, [0.00, 0.30, 0.66,  0.00, 0.08, 0.14, 32, 1.5, 0]],
  [34.8, [-0.06, 0.23, 0.59, -0.02, 0.07, 0.09, 31, 1.7, 0]],
  [39.8, [0.05, 0.23, 0.59,  0.02, 0.07, 0.09, 31, 1.7, 0]],
  [40.4, [0.00, 0.26, 0.64,  0.00, 0.075, 0.10, 32, 1.5, 0]],
  [41.2, [0.00, 0.195, 0.56, 0.00, 0.075, 0.095, 31, 1.85, 0]],
  [43.1, [0.03, 0.30, 0.72,  0.00, 0.05, 0.13, 31, 1.6, 0]],
  [45.0, [0.06, 0.36, 0.80,  0.00, 0.03, 0.16, 31, 1.6, 0]],
]);

const _projV = new THREE.Vector3();
const toScreen = v => {
  _projV.copy(v).project(cam);
  return _projV.z > 1 ? null : [(_projV.x * 0.5 + 0.5) * viewW, (-_projV.y * 0.5 + 0.5) * viewH];
};
const blinkAt = t => { const m = t % 3.6; return m < 0.14 ? Math.sin(m / 0.14 * Math.PI) : 0; };

function setActor(a, vis, x, y, z, face, poseCfg, sc = 1) {
  a.root.visible = vis; a.shadow.visible = vis;
  if (!vis) return;
  a.pose(poseCfg);
  a.root.position.set(x, y, z);
  a.body.scale.set(face * sc, sc, sc);
  a.shadow.position.set(x, 0.0005, z);
  a.shadow.scale.setScalar(sc * clamp(1 - y * 10, 0.3, 1));
}

const _respOut = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0, fov: 30 };
function responsiveCam(px, py, pz, tx, ty, tz, fov, t) {
  const aspect = viewW / Math.max(1, viewH);
  // Fit full book horizontally AND vertically across desktop & wide screens without clipping top cover rim or front board; zoom in tightly across spreads on portrait phones
  const narrow = clamp((1.25 - aspect) / 0.8, 0, 1);
  const coverWeight = clamp(1 - seg(t, 0.9, 2.2) + seg(t, 41.6, 43.4), 0, 1);
  const deskHalfW = lerp(0.325, 0.465, coverWeight);
  const phoneHalfW = lerp(0.228, 0.445, coverWeight);
  const reqHalfW = lerp(deskHalfW, phoneHalfW, narrow);
  const reqHalfH = lerp(lerp(0.226, 0.245, coverWeight), 0.24, narrow);
  const cPx = lerp(px, 0, narrow * lerp(0.82, 1, coverWeight));
  const cTx = lerp(tx, 0, narrow * lerp(0.82, 1, coverWeight));
  const cPy = py + narrow * lerp(0.0, 0.03, coverWeight) + (1 - narrow) * (1 - coverWeight) * 0.025;
  const cTy = ty + narrow * 0.01 + (1 - narrow) * (1 - coverWeight) * 0.032;
  const effFov = lerp(fov + 2.0, lerp(36, 43, coverWeight), narrow);
  const halfTanV = Math.tan(THREE.MathUtils.degToRad(effFov) * 0.5);
  const halfTanH = halfTanV * aspect;
  const minDistH = reqHalfW / Math.max(0.1, halfTanH);
  const minDistV = reqHalfH / Math.max(0.08, halfTanV);
  const minDist = Math.max(minDistH, minDistV);
  const dx = cPx - cTx, dy = cPy - cTy, dz = pz - tz;
  const curDist = Math.hypot(dx, dy, dz) || 1;
  const scaleD = Math.max(1.06, minDist / curDist);
  _respOut.px = cTx + dx * scaleD; _respOut.py = cTy + dy * scaleD; _respOut.pz = tz + dz * scaleD;
  _respOut.tx = cTx; _respOut.ty = cTy; _respOut.tz = tz; _respOut.fov = effFov;
  return _respOut;
}

const smoother = x => { const c = clamp(x, 0, 1); return c * c * c * (c * (c * 6 - 15) + 10); };

const INTRO_FLY_START = 3.55;
const INTRO_END = 12.60;

const _introPosPts = [new THREE.Vector3(0.10, 0.44, 4.52), new THREE.Vector3(0.05, 0.41, 2.65), new THREE.Vector3(), new THREE.Vector3()];
const _introTgtPts = [new THREE.Vector3(0.0, 0.04, 0.16), new THREE.Vector3(0.0, 0.05, 0.16), new THREE.Vector3(), new THREE.Vector3()];
const _introPosCurve = new THREE.CatmullRomCurve3(_introPosPts, false, 'centripetal');
const _introTgtCurve = new THREE.CatmullRomCurve3(_introTgtPts, false, 'centripetal');
const _introP = new THREE.Vector3(), _introG = new THREE.Vector3();
const _introOut = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0, fov: 43 };
let _introKey = '';

function introCam(flyU, land) {
  const aspect = viewW / Math.max(1, viewH);
  const startFov = aspect < 1 ? 52 : 43;
  const key = `${land.px.toFixed(4)}|${land.py.toFixed(4)}|${land.pz.toFixed(4)}|${land.tx.toFixed(4)}|${land.ty.toFixed(4)}|${land.tz.toFixed(4)}`;
  if (key !== _introKey) {
    _introKey = key;
    _introPosPts[2].set(lerp(0.02, land.px, 0.45), lerp(0.38, land.py, 0.45), lerp(1.52, land.pz, 0.42));
    _introPosPts[3].set(land.px, land.py, land.pz);
    _introPosCurve.needsUpdate = true;
    _introPosCurve.updateArcLengths();
    _introTgtPts[2].set(lerp(0, land.tx, 0.5), lerp(0.05, land.ty, 0.5), lerp(0.16, land.tz, 0.5));
    _introTgtPts[3].set(land.tx, land.ty, land.tz);
    _introTgtCurve.needsUpdate = true;
    _introTgtCurve.updateArcLengths();
  }
  const w = smoother(flyU);
  _introPosCurve.getPoint(w, _introP);
  _introTgtCurve.getPoint(w, _introG);
  _introOut.px = _introP.x; _introOut.py = _introP.y; _introOut.pz = _introP.z;
  _introOut.tx = _introG.x; _introOut.ty = _introG.y; _introOut.tz = _introG.z;
  _introOut.fov = lerp(startFov, land.fov, w);
  return _introOut;
}

let lastGroundMap = null, lastBackMap = null, lastLeafFrontMap = null, lastLeafBackMap = null;
let lastFov = -1, lastAspect = -1;
const _focusIntroPos = new THREE.Vector3(0, 0.04, 0.16);
const _focusTgtPos = new THREE.Vector3();
const _tobleroneVec = new THREE.Vector3(0.048, PG + 0.032, 0.192);
const _lateVec = new THREE.Vector3(0.11, PG + 0.028, 0.145);
const _boomVec = new THREE.Vector3(0.005, PG + 0.148, 0.048);

function renderScene(t, idle = 0, flyU = 1) {
  t = clamp(t, 0, DUR);
  const op = eio(seg(t, OPEN[0], OPEN[1])) * (1 - eio(seg(t, CLOSE[0], CLOSE[1])));
  book.setOpen(Math.PI / 2 * op);

  let spread = 0;
  for (let i = 0; i < TURNS.length; i++) if (t >= TURNS[i][0] + 0.22) spread = i + 1;
  activeSpread = spread;
  let turning = -1;
  for (let i = 0; i < TURNS.length; i++) if (t >= TURNS[i][0] + 0.22 && t < TURNS[i][1] - 0.05) turning = i;

  let gMap = SPREAD[spread].ground;
  if (spread === 1 && t >= 12.45) gMap = SPREAD[1].groundNight;
  else if (spread === 3 && t >= 30.35) gMap = SPREAD[3].groundDawn;
  else if (spread === 4 && t < POST_CREDITS_AT) gMap = SPREAD[4].groundThanks;
  if (gMap !== lastGroundMap) {
    lastGroundMap = gMap;
    book.groundMat.map = gMap;
    book.groundMat.needsUpdate = true;
  }
  const skyIdx = turning >= 0 ? turning : spread;
  let bMap = SPREAD[skyIdx].sky;
  if (skyIdx === 1 && t > 12.6) bMap = SPREAD[1].skyNight;
  else if (skyIdx === 3 && t >= 30.35) bMap = SPREAD[3].skyDawn;
  else if (skyIdx === 4 && t < POST_CREDITS_AT) bMap = SPREAD[4].skyThanks;
  if (bMap !== lastBackMap) {
    lastBackMap = bMap;
    book.backMat.map = bMap;
    book.backMat.needsUpdate = true;
  }

  if (turning >= 0) {
    const lfMap = SPREAD[turning].ground;
    const lbMap = turning + 1 === 4 ? SPREAD[4].skyThanks : SPREAD[turning + 1].sky;
    if (lfMap !== lastLeafFrontMap) {
      lastLeafFrontMap = lfMap;
      book.leafFront.material.map = lfMap;
      book.leafFront.material.emissiveMap = lfMap;
      book.leafFront.material.needsUpdate = true;
    }
    if (lbMap !== lastLeafBackMap) {
      lastLeafBackMap = lbMap;
      book.leafBack.material.map = lbMap;
      book.leafBack.material.emissiveMap = lbMap;
      book.leafBack.material.needsUpdate = true;
    }
    book.setLeaf(clamp(eio(seg(t, TURNS[turning][0] + 0.22, TURNS[turning][1] - 0.05)), 0.002, 0.998));
  } else {
    book.setLeaf(0);
  }

  updatePops(POPS, t);
  if (!isMobileDevice) {
    for (const r of PHOTO_CARDS) {
      const targetS = r === hoveredPhoto && r.g.visible ? 1.055 : 1;
      const curS = r.g.scale.x || 1;
      if (Math.abs(curS - targetS) > 0.0005) r.g.scale.setScalar(lerp(curS, targetS, 0.22));
      else if (curS !== targetS) r.g.scale.setScalar(targetS);
    }
  }

  const trainMove = seg(t, 2.35, 5.2);
  EX.train.g.position.x = lerp(-0.14, 0.06, eio(trainMove));
  EX.train.m.position.y = Math.abs(Math.sin(t * 24)) * 0.0014 * Math.sin(trainMove * Math.PI);
  EX.train.m.rotation.z = Math.sin(t * 14) * 0.012 * Math.sin(trainMove * Math.PI);
  const s0vis = t > RISE[0] && t < FOLD[0] + 0.3;
  EX.s0Birds?.forEach(b => {
    b.g.visible = s0vis;
    if (!b.g.visible) return;
    b.g.position.y = b.y + Math.sin(idle * 2.2 + b.ph) * 0.005;
    b.g.rotation.z = Math.sin(idle * 3.0 + b.ph) * 0.06;
  });

  const s1vis = t > RISE[1] && t < FOLD[1] + 0.3;
  EX.clock.m.rotation.z = Math.sin(t * 28) * 0.06 * seg(t, 8.6, 9.5) * (1 - seg(t, 11.2, 12.0));
  EX.storm.visible = s1vis && t < 11.85;
  EX.storm.position.y = 0.21 + (1 - spring(t - 8.4, 4, 0.45)) * 0.14 + Math.sin(idle * 2.0) * 0.003;
  EX.slats.forEach((g, i) => {
    g.visible = s1vis;
    g.rotation.y = Math.PI * eio(seg(t, 12.14 + i * 0.085, 12.56 + i * 0.085));
  });
  EX.fairy.forEach(f => {
    f.g.visible = s1vis && t > 12.50;
    f.g.position.y = f.y + (1 - spring(t - 12.55 - f.ph * 0.03, 5, 0.4)) * 0.14 + Math.sin(idle * 1.4 + f.ph) * 0.002;
    f.g.rotation.z = Math.sin(idle * 1.1 + f.ph) * 0.016;
  });
  if (EX.speaker?.g.visible) {
    const pulse = 1 + Math.abs(Math.sin(idle * 5.2)) * 0.045;
    EX.speaker.m.scale.set(pulse, 1 / Math.sqrt(pulse), 1);
  }
  if (EX.guitar?.g.visible) {
    EX.guitar.m.rotation.z = Math.sin(idle * 3.4) * 0.045;
  }

  EX.sWaves.forEach((r, k) => {
    r.m.position.x = Math.sin((t + idle * 0.4) * 2.0 + k * 1.4) * 0.008 * (k % 2 ? -1 : 1);
  });
  if (EX.s2Boat?.g.visible) {
    EX.s2Boat.m.position.x = Math.sin((t + idle * 0.5) * 1.6) * 0.009;
    EX.s2Boat.m.rotation.z = Math.sin((t + idle * 0.5) * 2.4) * 0.035;
  }

  const s3vis = t > RISE[3] && t < FOLD[3] + 0.3;
  if (EX.bucket?.g.visible && t < 30.2) {
    EX.bucket.m.rotation.z = Math.sin(idle * 28) * 0.018;
  } else if (EX.bucket) {
    EX.bucket.m.rotation.z = 0;
  }
  const fwStart = [28.75, 29.15, 29.55];
  EX.fw.forEach((f, idx) => {
    const k = back(seg(t, fwStart[idx], fwStart[idx] + 0.35), 2.1) * (1 - ss(seg(t, 30.3, 30.8)));
    f.g.visible = s3vis && k > 0.01;
    f.g.scale.setScalar(Math.max(0.01, k));
    f.g.rotation.z = (t + idle * 0.3) * (idx % 2 ? 0.5 : -0.5);
  });
  const sunU = eo(seg(t, 30.35, 32.85));
  EX.sun.visible = s3vis && sunU > 0.01;
  if (EX.sun.visible) {
    EX.sun.position.y = lerp(0.004, 0.026, sunU);
    EX.sun.scale.set(1 + Math.sin(idle * 2.2) * 0.025, clamp(lerp(0.18, 1.0, sunU), 0.18, 1), 1);
    EX.sun.children[0].rotation.z = Math.sin(t * 1.5 + idle) * 0.04;
  }

  const s4Thanks = spread === 4 && t > RISE[4] && t < POST_CREDITS_AT - 0.22;
  EX.thanksLanterns.forEach((f, idx) => {
    f.g.visible = s4Thanks;
    if (!f.g.visible) return;
    f.g.position.y = f.y + (1 - spring(t - RISE[4] - idx * 0.08, 5, 0.4)) * 0.15 + Math.sin(idle * 1.4 + f.ph) * 0.003;
    f.g.rotation.z = Math.sin(idle * 1.2 + f.ph) * 0.045;
  });

  const s4Shaadi = t >= POST_CREDITS_AT + 0.02 && t < CLOSE[0] - 0.06;
  EX.shaadiHangings.forEach((f, idx) => {
    f.g.visible = s4Shaadi;
    if (!f.g.visible) return;
    f.g.position.y = f.y + (1 - spring(t - POST_CREDITS_AT - 0.06 - idx * 0.07, 5, 0.4)) * 0.16 + Math.sin(idle * 1.8 + f.ph) * 0.003;
    f.g.rotation.z = Math.sin(idle * 1.5 + f.ph) * 0.05;
  });
  if (EX.shaadiRing?.g.visible) {
    EX.shaadiRing.m.scale.setScalar(1 + Math.sin(idle * 3.6) * 0.032);
  }

  const bl = blinkAt(t + idle);
  const s4ThanksActors = spread === 4 && t > RISE[4] + 0.1 && t < POST_CREDITS_AT - 0.25;
  if (spread === 0 && t > 2.4 && t < TURNS[0][0]) {
    const w = seg(t, 2.6, 6.2), ph = w * 14;
    const hop = Math.sin(seg(t, 3.1, 3.6) * Math.PI) * 0.012;
    setActor(narrator, true, lerp(-0.07, 0.04, w), hop, 0.165, 1, { walk: ph, stride: w > 0 && w < 1 ? 1 : 0, armL: Math.sin(ph) * 0.4, armR: 0.25, mouth: 'happy', eyes: 'happy', blink: bl, prop: 'suitcase' });
  } else if (spread === 3 && t > TURNS[2][1] - 0.15 && t < FOLD[3] + 0.15) {
    if (t < 30.35) {
      setActor(narrator, true, -0.068 + Math.sin(t * 34) * 0.0014, 0, 0.170, 1, { eyes: 'wide', mouth: 'o', lean: Math.sin(t * 30) * 0.05, armL: -0.55, armR: -0.55, prop: null });
    } else {
      setActor(narrator, true, -0.068, 0, 0.170, 1, { eyes: 'happy', mouth: 'smile', armL: 0.45, armR: 0.45, blink: bl, prop: null });
    }
  } else if (s4ThanksActors) {
    setActor(narrator, true, -0.138, 0, 0.195, 1, { eyes: 'happy', mouth: 'smile', armL: 0.3, armR: 0.9, prop: null });
  } else if (s4Shaadi) {
    setActor(narrator, true, -0.105, Math.abs(Math.sin(idle * 4.2)) * 0.003, 0.175, 1, { eyes: 'happy', mouth: 'grin', armL: 1.35, armR: 1.35, prop: null });
  } else {
    setActor(narrator, false);
  }

  const nVis = spread === 1 && t > TURNS[0][1] - 0.2 && t < 11.85;
  setActor(nanaji, nVis, -0.04, Math.abs(Math.sin(t * 10)) * 0.004 * seg(t, 8.8, 11.0), 0.145, 1, { eyes: 'angry', mouth: 'open', armL: 0.9, armR: 1.1 + Math.sin(t * 14) * 0.3 });

  const mVis = (spread === 1 && t >= 12.60 && t < TURNS[1][0]) || s4Shaadi;
  if (s4Shaadi) {
    const hop = Math.sin(seg(t, 41.15, 41.65) * Math.PI) * 0.016 + Math.abs(Math.sin(idle * 5.0)) * 0.003;
    setActor(mohan, true, 0.008, hop, 0.145, 1, { shades: true, mouth: 'grin', armL: 1.5, armR: 1.5, prop: null });
  } else if (mVis) {
    const rescue = eo(seg(t, 12.95, 15.5));
    setActor(mohan, true, lerp(-0.085, -0.024, rescue), Math.abs(Math.sin(rescue * 10)) * 0.003, 0.174, 1, { walk: rescue * 12, stride: rescue < 1 ? 1 : 0, eyes: 'open', mouth: 'grin', prop: 'shield' });
    setActor(harshit, true, lerp(0.088, 0.044, rescue), 0, 0.172, -1, { walk: rescue * 12, stride: rescue < 1 ? 1 : 0, eyes: 'wide', mouth: 'open', armL: 1.2, armR: 1.2 });
  } else {
    setActor(mohan, false);
    setActor(harshit, false);
  }

  const qVis = (spread === 2 && t > TURNS[1][1] - 0.2 && t < TURNS[2][0]) || (spread === 3 && t >= 30.25 && t < TURNS[3][0]);
  vratis.forEach((v, idx) => {
    const px = (spread === 2 ? -0.065 : -0.072) + idx * 0.056, pz = spread === 2 ? 0.155 : 0.128;
    setActor(v, qVis, px, Math.sin((t + idle * 0.5) * 2 + idx) * 0.001, pz, 1, { eyes: 'happy', mouth: 'smile', armL: 0.35, armR: 0.35, blink: bl });
  });

  const v2 = spread === 2 && t > 21.85 && t < TURNS[2][0];
  const v3 = spread === 3 && t > 27.60 && t < 30.85;
  setActor(
    vaibhav,
    v2 || v3 || s4ThanksActors || s4Shaadi,
    v2 ? lerp(0.18, 0.09, eo(seg(t, 22.3, 23.2))) : (s4ThanksActors ? 0.136 : (s4Shaadi ? 0.112 : 0.105)),
    s4Shaadi ? Math.abs(Math.sin(idle * 4.5 + 1)) * 0.003 : 0,
    v2 ? 0.175 : (s4ThanksActors ? 0.195 : (s4Shaadi ? 0.172 : 0.176)),
    -1,
    { eyes: 'happy', mouth: 'grin', armL: 1.35, armR: 1.35, prop: v3 ? 'sparkler' : null }
  );
  setActor(
    shinu,
    v3 || s4ThanksActors || s4Shaadi,
    s4ThanksActors ? 0.090 : (s4Shaadi ? -0.145 : 0.054),
    s4Shaadi ? Math.abs(Math.sin(idle * 4.5 + 2)) * 0.003 : 0,
    s4ThanksActors ? 0.205 : (s4Shaadi ? 0.186 : 0.170),
    s4ThanksActors ? -1 : 1,
    { eyes: 'happy', mouth: 'grin', armL: 1.3, armR: 1.3, prop: v3 ? 'sparkler' : null }
  );

  const Lt = lightsAt(t);
  sun.intensity = Lt.sunI; sun.color.copy(Lt.sunCol); sun.position.set(-0.24, 0.90, 0.46);
  spot.intensity = Lt.lampI * 2.1; bulb.intensity = Lt.lampI * 0.35; hemi.intensity = Lt.hemiI;
  scene.environmentIntensity = Lt.envI; scene.backgroundIntensity = 0.54 + Lt.envI * 0.24;

  const [px, py, pz, tx, ty, tz, fov, aper, foc] = camTrack(t);
  const landCam = responsiveCam(px, py, pz, tx, ty, tz, fov, t);
  const inFly = flyU < 0.9999;
  const rc = inFly ? introCam(flyU, landCam) : landCam;

  // Smoothly cross-fade cozy room doorway out & grow tabletop upon arriving at desk
  if (inFly) {
    const sDesk = smoother((flyU - 0.66) / 0.28);
    desk.scale.set(lerp(0.518, 1.0, sDesk), 1, lerp(0.472, 1.0, sDesk));
    room.setFade(1 - smoother((flyU - 0.72) / 0.24));
  } else {
    desk.scale.set(1, 1, 1);
    room.setFade(0);
  }

  // Gentle organic handheld 50mm lens breathing once landed at the book
  const breath = inFly ? 0 : 1;
  const bx = Math.sin(idle * 0.52) * 0.0020 * breath;
  const by = Math.cos(idle * 0.38) * 0.0012 * breath;
  cam.position.set(rc.px + bx, rc.py + by, rc.pz);
  if (Math.abs(rc.fov - lastFov) > 1e-4 || Math.abs(cam.aspect - lastAspect) > 1e-4) {
    cam.fov = rc.fov;
    cam.updateProjectionMatrix();
    lastFov = rc.fov;
    lastAspect = cam.aspect;
  }
  cam.lookAt(rc.tx, rc.ty, rc.tz);
  cam.updateMatrixWorld();
  _focusTgtPos.set(rc.tx, rc.ty, rc.tz);
  post.dof.focus = inFly
    ? cam.position.distanceTo(_focusIntroPos)
    : (foc > 0.001 ? foc : cam.position.distanceTo(_focusTgtPos));
  post.dof.aper = inFly ? lerp(0.55, aper, smoother(flyU)) : aper * 1.06;
  post.dof.maxCoc = isMobileDevice ? 7 : 11;
  post.bloom.strength = 0.13; post.bloom.threshold = 2.02;

  for (const p of PS) p.userData.update(t, idle);
  post.composer.render();

  OX.clearRect(0, 0, viewW, viewH);
  const an = {};
  if (narrator.root.visible) an.narrator = toScreen(narrator.head());
  if (nanaji.root.visible)   an.nanaji   = toScreen(nanaji.head());
  if (mohan.root.visible)    an.mohan    = toScreen(mohan.head());
  if (vaibhav.root.visible)  an.vaibhav  = toScreen(vaibhav.head());
  if (EX.toblerone?.g.visible) an.nihit_card = toScreen(_tobleroneVec);

  const actions = [
    { t0: 8.95, t1: 10.50, text: 'LATE!', p: toScreen(_lateVec), col: ['#fde047', '#ef4444'] },
    { t0: 28.80, t1: 30.35, text: 'BOOM!', p: toScreen(_boomVec), col: ['#fde047', '#f43f5e'] },
  ];

  HUD.drawChapter(OX, t, viewW, viewH);
  HUD.drawAction(OX, t, actions, viewW, viewH);
  HUD.drawBubbles(OX, t, an, viewW, viewH);
  HUD.drawSubs(OX, t, viewW, viewH, isMobileDevice);
  HUD.drawEnd(OX, t, viewW, viewH, isMobileDevice);
}

// ---------- Scroll Controller ----------
const progressBar = document.getElementById('progress-bar');
const scrollCue = document.getElementById('scroll-cue');

let targetT = 0;
let curT = 0;
let curScrollY = window.scrollY || 0;
let scrollLockActive = false;
let cueWasVisible = null;
let lastProgressScale = -1;
let lastActiveAt = performance.now();
let lastUserScrollAt = -9999;
let ignoreProgrammaticScroll = false;
const markActive = () => { lastActiveAt = performance.now(); };

const updateScrollCue = () => {
  if (!scrollCue) return;
  const shouldShow = introDone && curScrollY < 24 && curT < 0.35;
  if (shouldShow !== cueWasVisible) {
    cueWasVisible = shouldShow;
    scrollCue.classList.toggle('visible', shouldShow);
  }
};

const setProgress = ratio => {
  const r = clamp(ratio, 0, 1);
  if (Math.abs(r - lastProgressScale) < 0.0002) return;
  lastProgressScale = r;
  progressBar.style.transform = `scaleX(${r})`;
};

if (window.scrollY > 0) { window.scrollTo(0, 0); curScrollY = 0; }
studioIntro?.update(introT);
updateScrollCue();

const blockIntroScroll = e => {
  if (!introDone) e.preventDefault();
};
const blockIntroKeys = e => {
  if (!introDone && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Spacebar', 'Home', 'End'].includes(e.key)) {
    e.preventDefault();
  }
};

function setScrollLock(locked) {
  if (locked === scrollLockActive) return;
  scrollLockActive = locked;
  if (locked) {
    // Non-passive listeners only while intro plays; removed immediately after intro so mobile scrolls on compositor thread
    window.addEventListener('wheel', blockIntroScroll, { passive: false });
    window.addEventListener('touchmove', blockIntroScroll, { passive: false });
    window.addEventListener('keydown', blockIntroKeys);
  } else {
    window.removeEventListener('wheel', blockIntroScroll);
    window.removeEventListener('touchmove', blockIntroScroll);
    window.removeEventListener('keydown', blockIntroKeys);
  }
}
setScrollLock(!introDone);

const syncTarget = () => {
  markActive();
  if (ignoreProgrammaticScroll) {
    ignoreProgrammaticScroll = false;
  } else {
    lastUserScrollAt = performance.now();
  }
  curScrollY = window.scrollY || 0;
  if (!introDone) {
    if (curScrollY !== 0) { window.scrollTo(0, 0); curScrollY = 0; }
    targetT = 0;
    curT = 0;
    setProgress(0);
    updateScrollCue();
    return;
  }
  const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  targetT = clamp(curScrollY / maxS, 0, 1) * DUR;
  setProgress(targetT / DUR);
  updateScrollCue();
};

window.addEventListener('scroll', syncTarget, { passive: true });
window.addEventListener('touchstart', () => { markActive(); authorizeSfx(); }, { passive: true });
window.addEventListener('touchmove', () => { markActive(); lastUserScrollAt = performance.now(); authorizeSfx(); }, { passive: true });
window.addEventListener('pointerdown', () => { markActive(); authorizeSfx(); }, { passive: true });
window.addEventListener('mousedown', () => { authorizeSfx(); }, { passive: true });
window.addEventListener('wheel', () => { markActive(); lastUserScrollAt = performance.now(); authorizeSfx(); }, { passive: true });
window.addEventListener('keydown', () => { lastUserScrollAt = performance.now(); authorizeSfx(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseSfx(); });
window.addEventListener('pagehide', pauseSfx);
window.addEventListener('resize', syncTarget, { passive: true });
syncTarget();

window.setIntroTime = sec => {
  introDone = sec >= INTRO_END;
  setScrollLock(!introDone);
  introT = clamp(sec, 0, INTRO_END);
  studioIntro.update(introT);
  const flyU = clamp((introT - INTRO_FLY_START) / (INTRO_END - INTRO_FLY_START), 0, 1);
  targetT = curT = 0;
  markActive();
  updateScrollCue();
  renderScene(0, 0, flyU);
};

window.scrollToTime = t => {
  introDone = true;
  setScrollLock(false);
  introT = INTRO_END;
  studioIntro.update(99, 0);
  const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  curScrollY = (clamp(t, 0, DUR) / DUR) * maxS;
  ignoreProgrammaticScroll = true;
  window.scrollTo(0, curScrollY);
  targetT = curT = clamp(t, 0, DUR);
  lastUserScrollAt = -9999;
  resetSfxCursor(curT);
  setTimeout(() => { ignoreProgrammaticScroll = false; }, 0);
  markActive();
  setProgress(targetT / DUR);
  updateScrollCue();
  renderScene(curT, 0, 1);
};
async function warmupSceneGPUAsync() {
  // Bake all PCM sound effect buffers upfront during intro so zero audio synthesis runs mid-scroll
  await preloadSfx(yieldFrame);

  // Yield-spaced PMREM bake first so HDR prefiltering never stalls one monolithic frame
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  await yieldFrame();
  const envRT = pmrem.fromEquirectangular(hdr);
  scene.environment = envRT.texture;
  scene.background = envRT.texture;
  scene.backgroundBlurriness = 0.24;
  pmrem.dispose();
  hdr.dispose();
  await yieldFrame();

  // Pre-upload all spread pages, bump tooth & unique prop/extra cutout textures directly across lightweight animation frames
  const initTextures = new Set([paperBumpTex(), ...Object.values(PT)]);
  for (const r of POPS) {
    if (r.m?.userData?.tex) initTextures.add(r.m.userData.tex);
  }
  for (const arr of [EX.fairy, EX.fw, EX.s0Birds, EX.thanksLanterns, EX.shaadiHangings, [EX.storm, EX.sun]]) {
    if (!arr) continue;
    for (const item of arr) {
      const grp = item?.g || item;
      grp?.traverse(o => { if (o.isMesh && o.material?.map) initTextures.add(o.material.map); });
    }
  }
  const texList = [...initTextures];
  for (let i = 0; i < texList.length; i++) {
    renderer.initTexture(texList[i]);
    if (i % 4 === 3) await yieldFrame();
  }

  book.leafFront.material.map = SPREAD[0].ground;
  book.leafFront.material.emissiveMap = SPREAD[0].ground;
  book.leafFront.material.needsUpdate = true;
  book.leafBack.material.map = SPREAD[1].sky;
  book.leafBack.material.emissiveMap = SPREAD[1].sky;
  book.leafBack.material.needsUpdate = true;
  lastLeafFrontMap = SPREAD[0].ground;
  lastLeafBackMap = SPREAD[1].sky;

  book.setOpen(Math.PI / 2);
  book.setLeaf(0.45);
  cam.position.set(0.0, 0.25, 0.72);
  cam.fov = 45;
  cam.updateProjectionMatrix();
  cam.lookAt(0.0, 0.06, 0.14);
  cam.updateMatrixWorld();

  const Lt0 = lightsAt(0);
  sun.intensity = Lt0.sunI; sun.color.copy(Lt0.sunCol); sun.position.set(-0.20, 0.95, 0.42);
  spot.intensity = Lt0.lampI * 2.1; bulb.intensity = Lt0.lampI * 0.35; hemi.intensity = Lt0.hemiI;

  // Enable ONE representative of each shared material archetype (no 5-spread shadow pileup during warmup!)
  const allActors = [narrator, nanaji, mohan, harshit, vaibhav, shinu, ...vratis];
  for (const r of POPS) r.g.visible = (r.spread === 0);
  allActors.forEach((a, idx) => { a.root.visible = a.shadow.visible = (idx === 0 || idx === 1); });
  EX.slats.forEach((g, idx) => { g.visible = (idx === 0); });
  EX.storm.visible = true;
  EX.fairy.forEach((f, idx) => { f.g.visible = (idx === 0); });
  EX.fw.forEach((f, idx) => { f.g.visible = (idx === 0); });
  EX.sun.visible = true;
  EX.s0Birds?.forEach(b => { b.g.visible = true; });
  EX.thanksLanterns?.forEach((f, idx) => { f.g.visible = (idx === 0); });
  EX.shaadiHangings?.forEach((f, idx) => { f.g.visible = (idx === 0); });
  PS[1].userData.update(22.9, 0);
  PS[2].userData.update(29.0, 0);
  PS[3].userData.update(42.0, 0);
  room.setFade(0.5);

  if (renderer.compileAsync) await renderer.compileAsync(scene, cam);
  else renderer.compile(scene, cam);
  await yieldFrame();
  post.composer.render();
  await yieldFrame();

  for (const r of POPS) r.g.visible = false;
  allActors.forEach(a => { a.root.visible = false; a.shadow.visible = false; });
  EX.slats.forEach(g => { g.visible = false; });
  EX.storm.visible = false;
  EX.fairy.forEach(f => { f.g.visible = false; });
  EX.fw.forEach(f => { f.g.visible = false; });
  EX.sun.visible = false;
  EX.s0Birds?.forEach(b => { b.g.visible = false; });
  EX.thanksLanterns?.forEach(f => { f.g.visible = false; });
  EX.shaadiHangings?.forEach(f => { f.g.visible = false; });
  PS[1].userData.update(0, 0);
  PS[2].userData.update(0, 0);
  PS[3].userData.update(0, 0);

  book.groundMat.map = SPREAD[0].ground;
  book.groundMat.needsUpdate = true;
  book.backMat.map = SPREAD[0].sky;
  book.backMat.needsUpdate = true;
  lastGroundMap = SPREAD[0].ground;
  lastBackMap = SPREAD[0].sky;
  book.setLeaf(0);
  book.setOpen(0);
  room.setFade(1);
  desk.scale.set(0.518, 1, 0.472);
  lastFov = -1;
}
await warmupSceneGPUAsync();

window.READY = true;
appAssetsReady = true;
cancelAnimationFrame(preIntroRaf);

let tPrev = null;
let lastRenderAt = 0;
function tick(now) {
  if (tPrev === null) tPrev = now;
  const dt = clamp((now - tPrev) / 1000, 0, 0.05);
  tPrev = now;
  const diff = targetT - curT;
  const moving = Math.abs(diff) >= 0.0005;
  if (!moving) {
    curT = targetT;
  } else {
    // Fluid paced chase: calm low-sensitivity normal scrolling while scaling cleanly when scrubbed fast
    const maxRate = 3.8 + Math.abs(diff) * 2.2;
    const step = clamp(diff * (1 - Math.exp(-5.4 * dt)), -maxRate * dt, maxRate * dt);
    curT += step;
    markActive();
  }

  let flyU = 1;
  if (!introDone && studioIntro) {
    introT += dt;
    studioIntro.update(introT);
    flyU = clamp((introT - INTRO_FLY_START) / (INTRO_END - INTRO_FLY_START), 0, 1);
    markActive();
    if (introT >= INTRO_END) {
      introDone = true;
      setScrollLock(false);
      studioIntro.update(99, 0);
    }
  }
  updateScrollCue();
  updateSfx(curT, introDone && moving && (now - lastUserScrollAt < 2200));

  // While #studio-intro is 100% opaque (introT < 3.50), skip redrawing the hidden 3D scene behind it so logo motion stays 60fps
  const introOpaque = !introDone && introT < 3.50;
  // On mobile, throttle idle background dust sway after 400ms of stillness (~20fps) to prevent thermal throttling; stay full 60fps on touch/scroll/intro
  const idleSettled = isMobileDevice && introDone && !moving && (now - lastActiveAt > 400);
  if (!introOpaque && (!idleSettled || now - lastRenderAt >= 48)) {
    lastRenderAt = now;
    renderScene(curT, now * 0.001, flyU);
  }
  requestAnimationFrame(tick);
}
renderScene(0, 0, 0);
requestAnimationFrame(tick);
