// Atmospheric 3D Study Room, Open Paneled Doorway & Walnut Table for Smooth Entrance Fly-In
import * as THREE from 'three';
import { mulberry } from './lib.js';
import { cv } from './paper.js';

function plankTexture() {
  const c = cv(512, 512), x = c.getContext('2d');
  x.fillStyle = '#4e3524';
  x.fillRect(0, 0, 512, 512);
  const R = mulberry(91);
  const rows = 8, rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const shade = (R() - 0.5) * 14;
    x.fillStyle = `rgb(${84 + shade}, ${56 + shade * 0.7}, ${37 + shade * 0.5})`;
    x.fillRect(0, r * rh, 512, rh - 2);
    for (let s = 0; s < 16; s++) {
      x.fillStyle = `rgba(25,14,8,${0.06 + R() * 0.12})`;
      x.fillRect(0, r * rh + R() * rh, 512, 1.2 + R() * 1.5);
    }
    x.fillStyle = 'rgba(20,10,5,0.45)';
    x.fillRect(0, (r + 1) * rh - 2, 512, 2);
    const sx = ((r * 170) % 420) + 40;
    x.fillRect(sx, r * rh, 2, rh);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

function rugTexture() {
  const c = cv(512, 512), x = c.getContext('2d');
  x.fillStyle = '#e7d9c4';
  x.fillRect(0, 0, 512, 512);
  x.strokeStyle = '#9f332c';
  x.lineWidth = 22;
  x.strokeRect(24, 24, 464, 464);
  x.strokeStyle = '#d98a2b';
  x.lineWidth = 8;
  x.strokeRect(52, 52, 408, 408);
  const R = mulberry(37);
  for (let i = 0; i < 1200; i++) {
    x.fillStyle = `rgba(90,65,45,${0.06 + R() * 0.10})`;
    x.fillRect(R() * 512, R() * 512, 4, 2.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function plasterTexture() {
  const c = cv(512, 512), x = c.getContext('2d');
  const grd = x.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, '#dcd2c2');
  grd.addColorStop(0.45, '#efe7da');
  grd.addColorStop(1, '#cfc3b0');
  x.fillStyle = grd;
  x.fillRect(0, 0, 512, 512);
  const R = mulberry(63);
  for (let i = 0; i < 1200; i++) {
    x.fillStyle = `rgba(${R() < 0.5 ? '255,252,244' : '110,95,75'},${0.025 + R() * 0.04})`;
    x.fillRect(R() * 512, R() * 512, 3 + R() * 5, 3 + R() * 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wallPrintTexture(seed, sunCol, waterCol) {
  const c = cv(256, 320), x = c.getContext('2d');
  x.fillStyle = '#faf5eb';
  x.fillRect(0, 0, 256, 320);
  const g = x.createLinearGradient(0, 32, 0, 260);
  g.addColorStop(0, '#f5dec0');
  g.addColorStop(0.58, sunCol);
  g.addColorStop(0.60, waterCol);
  g.addColorStop(1, '#4d3a36');
  x.fillStyle = g;
  x.fillRect(28, 30, 200, 240);
  x.beginPath();
  x.arc(128, 138, 30, 0, Math.PI * 2);
  x.fillStyle = '#fff3cd';
  x.fill();
  const R = mulberry(seed);
  for (let i = 0; i < 16; i++) {
    x.fillStyle = 'rgba(255,235,190,0.45)';
    x.fillRect(42 + R() * 140, 178 + i * 5.5, 18 + R() * 42, 2.2);
  }
  x.strokeStyle = '#c8aa74';
  x.lineWidth = 3;
  x.strokeRect(26, 28, 204, 244);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function woodGrainTexture(baseHex = '#462c1c', streakAlpha = 0.22) {
  const c = cv(256, 256), x = c.getContext('2d');
  x.fillStyle = baseHex;
  x.fillRect(0, 0, 256, 256);
  const R = mulberry(109);
  for (let i = 0; i < 160; i++) {
    const yy = R() * 256;
    x.fillStyle = `rgba(${R() < 0.65 ? '18,9,4' : '115,78,52'},${0.05 + R() * streakAlpha})`;
    x.fillRect(0, yy, 256, 1 + R() * 2.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function cushionTexture() {
  const c = cv(256, 256), x = c.getContext('2d');
  x.fillStyle = '#ddd0ba';
  x.fillRect(0, 0, 256, 256);
  const R = mulberry(47);
  for (let i = 0; i < 256; i += 3) {
    x.fillStyle = `rgba(90,70,50,${0.04 + R() * 0.05})`;
    x.fillRect(0, i, 256, 1);
    x.fillRect(i, 0, 1, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildRoom(scene, walnutMaps) {
  const g = new THREE.Group();
  const mats = [];
  const reg = m => {
    m.transparent = false;
    m.userData.baseOpacity = m.opacity ?? 1;
    mats.push(m);
    return m;
  };
  const box = (w, h, d, mat, x, y, z, rx = 0, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    g.add(m);
    return m;
  };

  const FLOOR_Y = -0.74;
  const CEIL_Y = 1.68;
  const H_WALL = CEIL_Y - FLOOR_Y;
  const MID_Y = (FLOOR_Y + CEIL_Y) * 0.5;

  const wallMat = reg(new THREE.MeshStandardMaterial({ map: plasterTexture(), roughness: 0.96, envMapIntensity: 0.28 }));
  const hallMat = reg(new THREE.MeshStandardMaterial({ color: '#6b5b4b', roughness: 0.96, envMapIntensity: 0.22 }));
  const trimMat = reg(new THREE.MeshStandardMaterial({ map: woodGrainTexture('#4e3221', 0.20), roughness: 0.68, envMapIntensity: 0.45 }));
  const woodDarkMat = reg(new THREE.MeshStandardMaterial({ map: woodGrainTexture('#361f12', 0.24), roughness: 0.62, envMapIntensity: 0.45 }));
  const cushionMat = reg(new THREE.MeshStandardMaterial({ map: cushionTexture(), roughness: 0.94, envMapIntensity: 0.25 }));
  const floorMat = reg(new THREE.MeshStandardMaterial({ map: plankTexture(), roughness: 0.72, envMapIntensity: 0.45 }));
  const rugMat = reg(new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 0.97, envMapIntensity: 0.22 }));
  const brassMat = reg(new THREE.MeshStandardMaterial({ color: '#d8a648', metalness: 0.88, roughness: 0.22, envMapIntensity: 1.0 }));

  // Hardwood floor across corridor + study room & cozy rug under table
  box(4.6, 0.04, 6.4, floorMat, 0, FLOOR_Y - 0.02, 1.85);
  box(1.95, 0.008, 1.45, rugMat, 0, FLOOR_Y + 0.004, 0.25);

  // Study room outer enclosure (back, sides, ceiling & dark wood skirting)
  box(4.4, H_WALL, 0.08, wallMat, 0, MID_Y, -1.18);
  box(0.08, H_WALL, 5.8, wallMat, -1.92, MID_Y, 1.65);
  box(0.08, H_WALL, 5.8, wallMat, 1.92, MID_Y, 1.65);
  box(4.4, 0.08, 6.2, wallMat, 0, CEIL_Y + 0.04, 1.75);
  box(4.4, 0.13, 0.03, trimMat, 0, FLOOR_Y + 0.065, -1.13);
  box(0.03, 0.13, 5.6, trimMat, -1.87, FLOOR_Y + 0.065, 1.65);
  box(0.03, 0.13, 5.6, trimMat, 1.87, FLOOR_Y + 0.065, 1.65);

  // Subtle hallway darkness behind doorway (z = 2.65..4.65)
  box(4.2, H_WALL, 0.08, hallMat, 0, MID_Y, 4.65);

  // Partition wall with wide central doorway opening (width 1.08m, height 2.12m) at z = 2.65
  const DOOR_Z = 2.65, DOOR_W = 1.08, DOOR_TOP = FLOOR_Y + 2.12;
  const sideW = (3.92 - DOOR_W) * 0.5;
  box(sideW, H_WALL, 0.12, wallMat, -(DOOR_W * 0.5 + sideW * 0.5), MID_Y, DOOR_Z);
  box(sideW, H_WALL, 0.12, wallMat, +(DOOR_W * 0.5 + sideW * 0.5), MID_Y, DOOR_Z);
  const hdrH = CEIL_Y - DOOR_TOP;
  box(DOOR_W, hdrH, 0.12, wallMat, 0, DOOR_TOP + hdrH * 0.5, DOOR_Z);

  // Walnut doorway architrave jambs & brass threshold strip
  box(0.06, 2.14, 0.16, woodDarkMat, -DOOR_W * 0.5 - 0.01, FLOOR_Y + 1.07, DOOR_Z);
  box(0.06, 2.14, 0.16, woodDarkMat, +DOOR_W * 0.5 + 0.01, FLOOR_Y + 1.07, DOOR_Z);
  box(DOOR_W + 0.12, 0.07, 0.16, woodDarkMat, 0, DOOR_TOP + 0.02, DOOR_Z);
  box(DOOR_W + 0.04, 0.012, 0.15, brassMat, 0, FLOOR_Y + 0.006, DOOR_Z);

  // Swung-open paneled wooden door & brass knob (hinged left jamb, swung +1.46 rad INTO the room along -Z!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-DOOR_W * 0.5 + 0.018, FLOOR_Y, DOOR_Z - 0.05);
  doorPivot.rotation.y = 1.46;
  const addDoorMesh = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    doorPivot.add(m);
  };
  addDoorMesh(DOOR_W - 0.04, 2.09, 0.045, trimMat, (DOOR_W - 0.04) * 0.5, 1.045, 0);
  addDoorMesh(0.70, 0.78, 0.056, woodDarkMat, 0.52, 1.48, 0);
  addDoorMesh(0.70, 0.72, 0.056, woodDarkMat, 0.52, 0.54, 0);
  // Fine brass door hardware: escutcheon plate, front/back knobs & hinges
  addDoorMesh(0.042, 0.14, 0.054, brassMat, DOOR_W - 0.13, 0.96, 0);
  for (const hy of [0.36, 1.05, 1.74]) {
    addDoorMesh(0.022, 0.08, 0.056, brassMat, 0.012, hy, 0);
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 14), brassMat);
  knob.position.set(DOOR_W - 0.13, 0.99, 0.045);
  doorPivot.add(knob);
  const knobBack = knob.clone();
  knobBack.position.z = -0.045;
  doorPivot.add(knobBack);
  g.add(doorPivot);

  // Study writing desk apron & 4 tapered legs positioned cleanly beneath the scaled walnut tabletop (zero coplanar z-fighting)
  const DESK_W = 1.66, DESK_D = 1.04, DESK_Z = 0.28;
  box(DESK_W - 0.10, 0.07, DESK_D - 0.10, woodDarkMat, 0, -0.075, DESK_Z);
  const legH = Math.abs(FLOOR_Y) - 0.04;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      box(0.058, legH, 0.058, woodDarkMat, sx * (DESK_W * 0.5 - 0.09), -0.04 - legH * 0.5, DESK_Z + sz * (DESK_D * 0.5 - 0.09));
    }
  }

  // Crafted slatted wooden study chair cleanly separated outside right-front corner of desk (zero leg/apron overlap)
  const chair = new THREE.Group();
  chair.position.set(1.06, FLOOR_Y, 0.88);
  chair.rotation.y = -0.68;
  const cAdd = (w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    chair.add(m);
  };
  cAdd(0.42, 0.035, 0.40, trimMat, 0, 0.43, 0);
  cAdd(0.36, 0.032, 0.34, cushionMat, 0, 0.462, 0.01);
  for (const lx of [-0.175, 0.175]) {
    for (const lz of [-0.165, 0.165]) {
      cAdd(0.038, 0.43, 0.038, woodDarkMat, lx, 0.215, lz);
    }
  }
  // Chair rungs & slatted backrest
  cAdd(0.35, 0.025, 0.025, woodDarkMat, 0, 0.16, -0.165);
  cAdd(0.025, 0.025, 0.33, woodDarkMat, -0.175, 0.19, 0);
  cAdd(0.025, 0.025, 0.33, woodDarkMat, 0.175, 0.19, 0);
  cAdd(0.038, 0.44, 0.038, woodDarkMat, -0.175, 0.66, 0.165);
  cAdd(0.038, 0.44, 0.038, woodDarkMat, 0.175, 0.66, 0.165);
  cAdd(0.39, 0.055, 0.036, trimMat, 0, 0.86, 0.165);
  for (const sx of [-0.085, 0, 0.085]) {
    cAdd(0.032, 0.36, 0.020, woodDarkMat, sx, 0.65, 0.165);
  }
  g.add(chair);

  // Cozy cream-matted sunset/river prints on back wall
  const printSpecs = [
    [-0.58, 11, '#ea8c55', '#3e6288'],
    [0.02, 22, '#e2704a', '#2c4c70'],
    [0.62, 33, '#f0a35e', '#38587a'],
  ];
  for (const [fx, sd, sc, wc] of printSpecs) {
    box(0.38, 0.48, 0.025, woodDarkMat, fx, 0.68, -1.12);
    const artM = reg(new THREE.MeshStandardMaterial({ map: wallPrintTexture(sd, sc, wc), roughness: 0.78 }));
    box(0.32, 0.42, 0.028, artM, fx, 0.68, -1.112);
  }

  // Left-wall mini bookshelf
  box(0.28, 1.35, 0.92, woodDarkMat, -1.74, FLOOR_Y + 0.675, 0.45);
  ['#991b1b', '#d97706', '#0f766e', '#1d4ed8', '#eab308'].forEach((col, i) => {
    const bm = reg(new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }));
    box(0.18, 0.22, 0.045, bm, -1.72, FLOOR_Y + 1.05, 0.16 + i * 0.058);
  });

  // Moody warm interior glow & soft corridor fill added to scene permanently so hiding room never alters light shader count
  const roomLight = new THREE.PointLight('#ffd89c', 1.65, 7.5, 1.6);
  roomLight.position.set(0.15, 1.32, 0.75);
  scene.add(roomLight);

  const hallLight = new THREE.PointLight('#ffe0b8', 0.42, 5.0, 1.8);
  hallLight.position.set(-0.25, 1.05, 3.85);
  scene.add(hallLight);

  scene.add(g);

  return {
    group: g,
    setFade(alpha) {
      const a = Math.max(0, Math.min(1, alpha));
      g.visible = a > 0.005;
      roomLight.intensity = 1.65 * a;
      hallLight.intensity = 0.42 * a;
      if (!g.visible) return;
      const isBlend = a < 0.995;
      for (const m of mats) {
        m.transparent = isBlend;
        m.opacity = m.userData.baseOpacity * a;
        m.depthWrite = !isBlend;
      }
    },
  };
}
