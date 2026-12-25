// PROVADIA v80 — SW-336 SUITE-OCEANIC-TRILLION-100 live workstation (Master Plate 28 layout, Three.js r187)
// Every number on screen comes from a live POST to the :4575 hot bus (https://api.provadiacoin.com/api/all-softwares/execute,
// sku SW-336). The yacht hull is the solver's own binary .glb + offsets; the 7-stage submersible is dimensioned from the
// solver's pressure-hull pillar; the cards plot the solver's GZ curve, Lame/Kirsch stress field and B-series curves.
// Peaceful civilian / scientific marine engineering only. A PROVADIA Production.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const API_BASE = location.hostname === 'api.provadiacoin.com' ? '' : 'https://api.provadiacoin.com';
const SKU = 'SW-336';
const SKIN_BASE = API_BASE + '/vault-skins-495/SW-336/frames/f_';
const $ = (id) => document.getElementById(id);
const fmt = (x, d = 2) => (x === null || x === undefined || !Number.isFinite(Number(x))) ? '—' : Number(x).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const DEG = Math.PI / 180;
const isMobile = () => window.innerWidth < 760;

export const PRESETS = {
  superyacht: { lengthM: 60, beamM: 11, draftToBeam: 0.3, depthToDraft: 1.75, blockCoeff: 0.48, midshipCoeff: 0.82, designFroude: 0.3, propellerCount: 2, subDepthM: 11000, subMaterial: 'Ti-6Al-4V', sphereWallMm: 120, shipType: 'cruise_passenger', significantWaveHeightM: 2.5, peakPeriodS: 8 },
  cargo: { lengthM: 120, beamM: 20, draftToBeam: 0.36, depthToDraft: 1.5, blockCoeff: 0.7, midshipCoeff: 0.975, aftFullness: 0.9, designFroude: 0.2, propellerCount: 1, propDiameterToDraft: 0.7, bladeCount: 4, bladeAreaRatio: 0.55, subDepthM: 900, subMaterial: 'HY-100', sphereInnerRadiusM: 1, sphereWallMm: 40, cylWallMm: 30, deckThickMm: 16, bottomThickMm: 17, sideThickMm: 14, stiffenerSpacingMm: 750, batteryKWh: 6000, fuelCellKW: 0, hydrogenKg: 0, rotorCount: 2, rotorDiameterM: 5, rotorHeightM: 30, fuel: 'HFO', shipType: 'general_cargo', annualSeaDays: 250, significantWaveHeightM: 3.5, peakPeriodS: 10, jonswapGamma: 2 },
  research: { lengthM: 85, beamM: 17, draftToBeam: 0.33, depthToDraft: 1.65, blockCoeff: 0.58, midshipCoeff: 0.93, aftFullness: 1.25, designFroude: 0.24, propellerCount: 2, propDiameterToDraft: 0.6, bladeCount: 4, bladeAreaRatio: 0.85, subDepthM: 300, subMaterial: 'Acrylic', sphereInnerRadiusM: 0.8, sphereWallMm: 110, viewportRadiusM: 0.05, cylInnerRadiusM: 0.35, cylWallMm: 12, cylLengthM: 1.6, batteryKWh: 4200, fuelCellKW: 800, hydrogenKg: 1500, rotorCount: 0, fuel: 'METHANOL', shipType: 'ro_pax', annualSeaDays: 210, significantWaveHeightM: 1.8, peakPeriodS: 6.5, jonswapGamma: 1 }
};

const S = {
  out: null, receipt: null, elapsedMs: null, glbBytes: null, lastInputs: null,
  awaken: 0, awakenTarget: 0, mode: 'overview', heel: 0, fps: 0, frames: 0, lastFpsT: performance.now(),
  camFrom: null, camTo: null, camT: 1, fieldImg: null, particles: [], stressRot: 0
};
window.__sw336 = S;
window.__sw336Fps = 0;

// ------------------------------------------------------------------ inputs / presets / share
function readInputs() {
  const inp = {};
  document.querySelectorAll('[data-key],[data-opt]').forEach((el) => {
    const k = el.dataset.key || el.dataset.opt;
    if (el.value === '') return;
    inp[k] = el.tagName === 'SELECT' ? el.value : Number(el.value);
  });
  return inp;
}
function writeInputs(obj) {
  document.querySelectorAll('[data-key],[data-opt]').forEach((el) => {
    const k = el.dataset.key || el.dataset.opt;
    if (obj[k] !== undefined) el.value = obj[k];
  });
}
function initialInputs() {
  const q = new URLSearchParams(location.search);
  const enc = q.get('in');
  if (enc) {
    try {
      const o = JSON.parse(atob(enc.replace(/-/g, '+').replace(/_/g, '/')));
      if (o && typeof o === 'object') {
        const clean = {};
        for (const [k, v] of Object.entries(o)) if (/^[A-Za-z]{2,32}$/.test(k) && (typeof v === 'number' || (typeof v === 'string' && v.length < 40))) clean[k] = v;
        return { ...PRESETS.superyacht, ...clean };
      }
    } catch (_) { /* fall through to the preset */ }
  }
  const p = q.get('preset');
  return { ...(PRESETS[p] || PRESETS.superyacht) };
}

// ------------------------------------------------------------------ live solver call
async function runSolver(extra = {}) {
  const status = $('solverStatus');
  const input = { ...S.lastInputs, ...readInputs(), ...extra, includeGlb: 1, mode: 'full' };
  status.textContent = 'EXECUTING SW-336 ON :4575 …';
  status.className = 'status busy';
  let res, json;
  const t0 = performance.now();
  try {
    res = await fetch(API_BASE + '/api/all-softwares/execute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sku: SKU, input }) });
    json = await res.json();
  } catch (e) {
    status.textContent = 'API UNREACHABLE — ' + String(e && e.message || e).slice(0, 80);
    status.className = 'status bad';
    return false;
  }
  if (!json || json.ok !== true) {
    const errs = (json && json.validationErrors || []).map((x) => x.field + ': ' + x.reason).join(' · ');
    status.textContent = 'HTTP ' + (res && res.status) + ' ' + (json && json.errorCode || 'ERROR') + (errs ? ' — ' + errs : '');
    status.className = 'status bad';
    return false;
  }
  S.out = json.deterministicOutput;
  S.receipt = json.receiptSha256;
  S.elapsedMs = performance.now() - t0;
  S.lastInputs = input;
  status.textContent = 'LIVE :4575 • SOLVER ' + fmt(S.out.measuredLatencyMs, 1) + ' ms • ROUND-TRIP ' + fmt(S.elapsedMs, 0) + ' ms • RECEIPT ' + String(S.receipt).slice(0, 12);
  status.className = 'status ok';
  applyResult();
  return true;
}

// ------------------------------------------------------------------ Three.js scene
const canvas = $('sw336Canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setClearColor(0x000000, 0);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400);
camera.position.set(0.2, 6.6, 25);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(0.2, 1.3, 0);
controls.minDistance = 6;
controls.maxDistance = 60;
controls.maxPolarAngle = Math.PI * 0.62;

scene.add(new THREE.AmbientLight(0x31445a, 0.7));
const key = new THREE.DirectionalLight(0xfff1d6, 2.1); key.position.set(7, 11, 9); scene.add(key);
const rim = new THREE.DirectionalLight(0x37d7ff, 1.1); rim.position.set(-9, 3, -7); scene.add(rim);
const goldPt = new THREE.PointLight(0xf5c85b, 18, 18, 2); goldPt.position.set(0, 3, 4); scene.add(goldPt);

const MAT = {
  ti: new THREE.MeshStandardMaterial({ color: 0x9ea7b1, metalness: 0.92, roughness: 0.32 }),
  tiDark: new THREE.MeshStandardMaterial({ color: 0x5d646d, metalness: 0.85, roughness: 0.45 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a93f, metalness: 1, roughness: 0.26, emissive: 0x2a1800, emissiveIntensity: 0.25 }),
  bronze: new THREE.MeshStandardMaterial({ color: 0xb8793a, metalness: 1, roughness: 0.3 }),
  acrylic: new THREE.MeshPhysicalMaterial({ color: 0xcfeeff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.2, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide, depthWrite: false }),
  sapphire: new THREE.MeshStandardMaterial({ color: 0x0b2c66, metalness: 0.4, roughness: 0.25, emissive: 0x0d6bff, emissiveIntensity: 0.9 }),
  cyanGlow: new THREE.MeshBasicMaterial({ color: 0x5ff3ff }),
  lamp: new THREE.MeshBasicMaterial({ color: 0xfff6d8 }),
  screen: new THREE.MeshBasicMaterial({ color: 0x29e1ff }),
  seat: new THREE.MeshStandardMaterial({ color: 0x23272e, metalness: 0.2, roughness: 0.7 })
};

// sapphire bathymetric wave grid (line segments only, animated in the vertex shader)
const grid = (() => {
  const pts = [], N = 64, size = 96, half = size / 2, step = size / N;
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j < N; j++) {
      pts.push(-half + i * step, 0, -half + j * step, -half + i * step, 0, -half + (j + 1) * step);
      pts.push(-half + j * step, 0, -half + i * step, -half + (j + 1) * step, 0, -half + i * step);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const m = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uHs: { value: 2.5 } },
    vertexShader: 'uniform float uTime; uniform float uHs; varying float vFade; varying float vH; void main(){ vec3 p = position; float a = 0.16 + 0.05*uHs; float h = a*(sin(p.x*0.16+uTime*0.55)*1.4 + cos(p.z*0.21+uTime*0.42)*1.1 + sin((p.x+p.z)*0.07-uTime*0.31)*2.0); p.y += h; vH = h; vFade = 1.0 - smoothstep(12.0, 46.0, length(p.xz)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'varying float vFade; varying float vH; void main(){ vec3 c = mix(vec3(0.05,0.32,0.95), vec3(0.25,0.85,1.0), clamp(0.5+vH*0.6,0.0,1.0)); gl_FragColor = vec4(c, 0.42*vFade); }',
    transparent: true, depthWrite: false
  });
  const lines = new THREE.LineSegments(g, m);
  lines.position.y = -4.6;
  scene.add(lines);
  return lines;
})();

// ------------------------------------------------------------------ yacht hull (solver .glb + offsets linesplan)
const yacht = new THREE.Group();
yacht.position.set(-1.2, 3.4, -7.5);
yacht.rotation.y = -0.72;
yacht.rotation.z = 0.04;
scene.add(yacht);
const loader = new GLTFLoader();
let waterPlane = null;

function b64ToArrayBuffer(b64) {
  const bin = atob(b64); const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8.buffer;
}
function disposeGroup(g) {
  g.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  while (g.children.length) g.remove(g.children[0]);
}
function buildYacht(out) {
  disposeGroup(yacht);
  const p1 = out.pillar1_hullForm;
  const L = p1.lengthM, B = p1.beamM, T = p1.draftM, D = p1.depthM;
  const s = 13 / L;
  const inner = new THREE.Group();
  inner.scale.setScalar(s);
  inner.position.y = -T * s;
  yacht.add(inner);
  S.yachtScale = s;
  // 1) the solver's binary glTF hull
  const b64 = p1.glb && p1.glb.base64;
  if (b64) {
    loader.parse(b64ToArrayBuffer(b64), '', (gltf) => {
      S.glbParsedMeshes = 0;
      gltf.scene.traverse((o) => {
        if (o.isMesh) {
          const wire = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: 0x3fc7ff, wireframe: true, transparent: true, opacity: 0.16, depthWrite: false }));
          const skin = new THREE.Mesh(o.geometry, new THREE.MeshStandardMaterial({ color: 0x0d2747, metalness: 0.3, roughness: 0.5, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
          inner.add(skin, wire);
          S.glbParsedMeshes++;
        }
      });
    }, (err) => { $('glbInfo').textContent = 'GLB PARSE FAILED: ' + String(err && err.message || err).slice(0, 80); });
  }
  // 2) offsets linesplan: stations (sections) and waterlines straight from the offsets table
  const xs = p1.stationsXFromMidshipM, zs = p1.waterlinesZAboveKeelM, off = p1.halfBreadthOffsetsM;
  const stMat = new THREE.LineBasicMaterial({ color: 0x7fe6ff, transparent: true, opacity: 0.85 });
  const wlMat = new THREE.LineBasicMaterial({ color: 0xf5c85b, transparent: true, opacity: 0.55 });
  xs.forEach((x, i) => {
    const pts = [];
    for (let j = zs.length - 1; j >= 0; j--) pts.push(new THREE.Vector3(x, zs[j], -off[i][j]));
    for (let j = 0; j < zs.length; j++) pts.push(new THREE.Vector3(x, zs[j], off[i][j]));
    inner.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), stMat));
  });
  zs.forEach((z, j) => {
    if (j % 2 && j !== 10) return;
    for (const side of [1, -1]) {
      const pts = xs.map((x, i) => new THREE.Vector3(x, z, side * off[i][j]));
      inner.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), j === 10 ? stMat : wlMat));
    }
  });
  // 3) visual-only superstructure tiers traced from the solver's own deck-edge offsets (not part of the hydrostatic model)
  const ssMat = new THREE.LineBasicMaterial({ color: 0x59d2ff, transparent: true, opacity: 0.55 });
  const deckHb = (x) => {
    const j = zs.length - 1;
    if (x <= xs[0]) return off[0][j];
    for (let i = 0; i < xs.length - 1; i++) if (x <= xs[i + 1]) { const t = (x - xs[i]) / (xs[i + 1] - xs[i]); return off[i][j] + t * (off[i + 1][j] - off[i][j]); }
    return off[xs.length - 1][j];
  };
  let zBase = D;
  [[-0.42, 0.24, 0.84, 0.05], [-0.33, 0.13, 0.72, 0.044], [-0.2, 0.03, 0.56, 0.038]].forEach(([x0f, x1f, wf, hf]) => {
    const n = 14, h = L * hf, rake = L * 0.035;
    const bot = [], top = [];
    for (let side of [1, -1]) {
      const seq = [];
      for (let i = 0; i <= n; i++) {
        const fx = side === 1 ? i / n : 1 - i / n;
        const xb = L * (x0f + (x1f - x0f) * fx), xt = L * (x0f + (x1f - x0f - rake / L) * fx);
        seq.push([xb, xt, side * wf * deckHb(xb), side * wf * 0.94 * deckHb(xt)]);
      }
      for (const [xb, xt, yb, yt] of seq) { bot.push(new THREE.Vector3(xb, zBase, yb)); top.push(new THREE.Vector3(xt, zBase + h, yt)); }
    }
    bot.push(bot[0].clone()); top.push(top[0].clone());
    inner.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(bot), ssMat));
    inner.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(top), ssMat));
    const posts = [];
    for (let k = 0; k < bot.length - 1; k += 2) posts.push(bot[k], top[k]);
    inner.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(posts), ssMat));
    zBase += h;
  });
  // 4) design waterplane (shown in BUOYANCY mode)
  waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(L * 1.18, B * 1.9), new THREE.MeshBasicMaterial({ color: 0x1c8dff, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }));
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.y = T;
  inner.add(waterPlane);
  S.yachtAnchors = { bow: new THREE.Vector3(L * 0.36, D * 0.7, 0), mid: new THREE.Vector3(-L * 0.05, D, 0) };
  S.yachtInner = inner;
}

// ------------------------------------------------------------------ 7-stage separating research submersible (pillar 4 dimensions)
const sub = new THREE.Group();
sub.position.set(-1.5, 0.2, 2.2);
scene.add(sub);
const stages = [];
const wake = new THREE.Group();
let propHub = null;

function bladeGeometry(R, ae, z) {
  // simple skewed B-series-like blade outline; chord scaled by expanded area ratio / blade count
  const sh = new THREE.Shape();
  const c = (2.2 * ae * R) / z;
  sh.moveTo(0, -0.18 * c);
  sh.bezierCurveTo(0.35 * R, -0.62 * c, 0.85 * R, -0.55 * c, R, 0.05 * c);
  sh.bezierCurveTo(0.9 * R, 0.55 * c, 0.4 * R, 0.6 * c, 0, 0.18 * c);
  sh.lineTo(0, -0.18 * c);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.025 * R, bevelEnabled: false, curveSegments: 10 });
  g.translate(0, 0, -0.0125 * R);
  g.rotateZ(Math.PI / 2); // radial direction -> +Y so blades sit in the YZ disc of an X-axis shaft
  return g;
}
function addArm(parent, side, R) {
  const arm = new THREE.Group();
  arm.position.set(-0.2 * R, -0.55 * R, side * 0.42 * R);
  const segs = [];
  let cur = arm;
  [0.7, 0.6, 0.45].forEach((len, i) => {
    const j = new THREE.Group();
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.075 * R, 12, 10), MAT.gold);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * R, 0.055 * R, len * R, 10), MAT.ti);
    bar.rotation.z = Math.PI / 2;
    bar.position.x = -len * R / 2;
    j.add(joint, bar);
    if (i > 0) j.position.x = -[0.7, 0.6][i - 1] * R;
    cur.add(j);
    segs.push(j);
    cur = j;
  });
  const claw = new THREE.Group();
  claw.position.x = -0.45 * R;
  for (const s of [1, -1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.22 * R, 0.035 * R, 0.05 * R), MAT.gold);
    f.position.set(-0.1 * R, s * 0.05 * R, 0);
    f.rotation.z = s * 0.35;
    claw.add(f);
  }
  cur.add(claw);
  parent.add(arm);
  return segs;
}

function buildSub(out) {
  disposeGroup(sub);
  stages.length = 0;
  const p4 = out.pillar4_pressureHull, p6 = out.pillar6_propeller;
  const Ri = p4.sphere.innerRadiusM, t = p4.sphere.wallMm / 1000, Ro = Ri + t;
  const cyl = p4.cylinder || { innerRadiusM: Ri * 0.45, wallMm: t * 600, lengthM: 2, frameSpacingM: 0.5 };
  const k = 1.15 / Ro;
  const R = Ro * k;
  const Rc = Math.max(0.62 * R, (cyl.innerRadiusM + cyl.wallMm / 1000) * k * 1.55);
  const Lc = Math.max(1.0, Math.min(3.2, cyl.lengthM * k * 0.9));
  S.subK = k;
  const LABEL_Y = [1.45, -1.45, 1.95, -1.95, 2.75, -2.75, 1.45];
  const mk = (name, x, gap) => { const g = new THREE.Group(); g.userData = { name, x0: x, gap, labelY: LABEL_Y[stages.length] }; g.position.x = x; sub.add(g); stages.push(g); return g; };
  // I bow probe + manipulators
  const s1 = mk('I · BOW PROBE & MANIPULATOR ARMS', -2.05 * R, -2.4);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(R * 0.98, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), MAT.ti);
  cap.rotation.z = Math.PI / 2;
  s1.add(cap);
  const capRing = new THREE.Mesh(new THREE.TorusGeometry(R * 0.98, 0.05 * R, 10, 48), MAT.gold);
  capRing.rotation.y = Math.PI / 2;
  s1.add(capRing);
  const port = new THREE.Mesh(new THREE.TorusGeometry(R * 0.32, 0.06 * R, 10, 32), MAT.gold);
  port.rotation.y = Math.PI / 2; port.position.x = -R * 0.9;
  s1.add(port);
  const portGlass = new THREE.Mesh(new THREE.CircleGeometry(R * 0.3, 32), new THREE.MeshPhysicalMaterial({ color: 0x0a1c2c, metalness: 0.1, roughness: 0.05, clearcoat: 1 }));
  portGlass.rotation.y = -Math.PI / 2; portGlass.position.x = -R * 0.93;
  s1.add(portGlass);
  for (const [a, b] of [[0.55, 0.5], [-0.55, 0.5], [0, 0.78]]) {
    const lampG = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.ConeGeometry(0.11 * R, 0.26 * R, 14), MAT.ti);
    housing.rotation.z = Math.PI / 2;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075 * R, 12, 10), MAT.lamp);
    bulb.position.x = -0.13 * R;
    lampG.add(housing, bulb);
    lampG.position.set(-Math.cos(b) * R * 0.92, Math.sin(b) * R * 0.92 * (a === 0 ? 1 : 0.6), a * R);
    s1.add(lampG);
  }
  S.arms = [addArm(s1, 1, R), addArm(s1, -1, R)];
  // II acrylic pilot dome (radius from the solver's personnel sphere)
  const s2 = mk('II · ACRYLIC 360° PILOT SPHERE', -0.95 * R, -1.2);
  s2.add(new THREE.Mesh(new THREE.SphereGeometry(Ri * k, 48, 32), MAT.acrylic));
  const seam = new THREE.Mesh(new THREE.TorusGeometry(Ri * k, 0.035 * R, 8, 64), MAT.gold);
  seam.rotation.y = Math.PI / 2;
  s2.add(seam);
  const seat = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.42 * R, 0.12 * R, 0.4 * R), MAT.seat); base.position.y = -0.3 * R;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.1 * R, 0.5 * R, 0.4 * R), MAT.seat); back.position.set(0.2 * R, -0.05 * R, 0);
  const consoleM = new THREE.Mesh(new THREE.BoxGeometry(0.08 * R, 0.24 * R, 0.5 * R), MAT.tiDark); consoleM.position.set(-0.42 * R, -0.12 * R, 0); consoleM.rotation.z = -0.4;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42 * R, 0.18 * R), MAT.screen); scr.position.set(-0.375 * R, -0.1 * R, 0); scr.rotation.y = -Math.PI / 2; scr.rotation.x = 0.0;
  seat.add(base, back, consoleM, scr);
  s2.add(seat);
  // III 24k-gold structural rib frame (ring count from the solver's frame spacing)
  const s3 = mk('III · 24K-GOLD STRUCTURAL RIB FRAME', 0.15 * R, 0.0);
  const nRings = Math.max(3, Math.min(7, Math.round((cyl.lengthM || 2) / Math.max(0.2, cyl.frameSpacingM || 0.5) / 1.5) + 2));
  const ribLen = 0.9 * R;
  for (let i = 0; i < nRings; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.9, 0.055 * R, 10, 48), MAT.gold);
    ring.rotation.y = Math.PI / 2;
    ring.position.x = -ribLen / 2 + (ribLen * i) / (nRings - 1);
    s3.add(ring);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * R, 0.03 * R, ribLen, 8), MAT.gold);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9);
    s3.add(bar);
  }
  // IV watertight titanium bulkhead
  const s4 = mk('IV · WATERTIGHT TITANIUM BULKHEAD', 1.15 * R, 1.25);
  const bh = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.96, R * 0.96, 0.55 * R, 48, 1), MAT.ti);
  bh.rotation.z = Math.PI / 2;
  s4.add(bh);
  for (const sx of [-1, 1]) {
    const fl = new THREE.Mesh(new THREE.TorusGeometry(R * 0.96, 0.05 * R, 8, 48), MAT.gold);
    fl.rotation.y = Math.PI / 2; fl.position.x = sx * 0.28 * R;
    s4.add(fl);
  }
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(R * 0.3, 0.04 * R, 8, 32), MAT.gold);
  wheel.rotation.y = Math.PI / 2; wheel.position.x = -0.3 * R;
  s4.add(wheel);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * R, 0.03 * R, 0.08 * R, 6), MAT.gold);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(-0.3 * R, Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78);
    s4.add(bolt);
  }
  // V upper & lower separated hull shells (cylinder length from the solver)
  const s5 = mk('V · UPPER & LOWER HULL SHELLS', 1.42 * R + Lc / 2, 2.2);
  const Rs = Rc * 1.32;
  const upperGeo = new THREE.CylinderGeometry(Rs, Rs, Lc, 48, 1, true, 0, Math.PI); upperGeo.rotateZ(Math.PI / 2);
  const lowerGeo = new THREE.CylinderGeometry(Rs, Rs, Lc, 48, 1, true, 0, Math.PI); lowerGeo.rotateZ(-Math.PI / 2);
  const trimU = new THREE.TorusGeometry(Rs, 0.035 * R, 8, 48, Math.PI); trimU.rotateY(Math.PI / 2);
  const trimL = trimU.clone(); trimL.rotateX(Math.PI);
  const shellMat = MAT.ti.clone(); shellMat.side = THREE.DoubleSide;
  const upperG = new THREE.Group(); upperG.add(new THREE.Mesh(upperGeo, shellMat));
  const lowerG = new THREE.Group(); lowerG.add(new THREE.Mesh(lowerGeo, shellMat));
  for (const sx of [-1, 1]) {
    const tu = new THREE.Mesh(trimU, MAT.gold); tu.position.x = sx * Lc / 2; upperG.add(tu);
    const tl = new THREE.Mesh(trimL, MAT.gold); tl.position.x = sx * Lc / 2; lowerG.add(tl);
  }
  s5.add(upperG, lowerG);
  S.shells = { upperG, lowerG };
  // VI sapphire battery & variable seawater ballast core
  const s6 = mk('VI · SAPPHIRE BATTERY & BALLAST CORE', 1.42 * R + Lc / 2, 2.2);
  const cellR = Rc * 0.3;
  [[0, 0], [0, 1], [0, -1], [0.87, 0.5], [0.87, -0.5], [-0.87, 0.5], [-0.87, -0.5]].forEach(([yy, zz]) => {
    const cell = new THREE.Mesh(new THREE.CylinderGeometry(cellR * 0.92, cellR * 0.92, Lc * 0.92, 20), MAT.sapphire);
    cell.rotation.z = Math.PI / 2; cell.position.set(0, yy * cellR * 2, zz * cellR * 2);
    s6.add(cell);
    const band = new THREE.Mesh(new THREE.TorusGeometry(cellR * 0.95, 0.015 * R, 6, 24), MAT.gold);
    band.rotation.y = Math.PI / 2; band.position.set(Lc * 0.3, yy * cellR * 2, zz * cellR * 2);
    s6.add(band);
  });
  // VII bronze Wageningen propeller (blade count & area ratio from pillar 6) + tail fins
  const s7 = mk('VII · BRONZE ' + p6.bladeCount + '-BLADE WAGENINGEN PROPELLER', 1.42 * R + Lc + 0.9 * R, 3.4);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(Rc * 1.25, 1.5 * R, 40, 1, true), MAT.ti);
  tail.rotation.z = -Math.PI / 2; tail.position.x = -0.1 * R;
  s7.add(tail);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * R, 0.06 * R, 0.6 * R, 10), MAT.tiDark);
  shaft.rotation.z = Math.PI / 2; shaft.position.x = 0.85 * R;
  s7.add(shaft);
  propHub = new THREE.Group();
  propHub.position.x = 1.05 * R;
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.14 * R, 16, 12), MAT.bronze);
  propHub.add(hub);
  const Rp = 0.95 * R;
  const bg = bladeGeometry(Rp, p6.bladeAreaRatio, p6.bladeCount);
  for (let i = 0; i < p6.bladeCount; i++) {
    const bl = new THREE.Mesh(bg, MAT.bronze);
    const holder = new THREE.Group();
    bl.rotation.y = Math.atan(p6.optimum.pitchDiameterRatio / (Math.PI * 0.7)); // pitch angle at 0.7R
    holder.add(bl);
    holder.rotation.x = (i / p6.bladeCount) * Math.PI * 2;
    propHub.add(holder);
  }
  s7.add(propHub);
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.7 * R, 0.03 * R, 0.55 * R), MAT.gold);
    const fg = new THREE.Group();
    fin.position.set(0.15 * R, 0, Rc * 1.0);
    fg.add(fin);
    fg.rotation.x = Math.PI / 4 + (i * Math.PI) / 2;
    s7.add(fg);
  }
  // turquoise wake streamlines behind the propeller
  disposeGroup(wake);
  s7.add(wake);
  const wakeMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSpeed: { value: 1 } },
    vertexShader: 'attribute float aS; varying float vS; void main(){ vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform float uTime; uniform float uSpeed; varying float vS; void main(){ float d = fract(vS*3.0 - uTime*0.6*uSpeed); float a = smoothstep(0.0,0.25,d)*(1.0-smoothstep(0.55,1.0,d)); gl_FragColor = vec4(0.2,0.95,1.0, a*(1.0-vS)*0.95); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  });
  S.wakeMat = wakeMat;
  for (let i = 0; i < 22; i++) {
    const a0 = (i / 22) * Math.PI * 2, r0 = Rp * (0.35 + 0.6 * ((i * 7) % 11) / 11);
    const pts = [], ss = [];
    for (let j = 0; j <= 60; j++) {
      const s = j / 60, x = 1.15 * R + s * 7.5 * R, contraction = 1 - 0.22 * Math.min(1, s * 3);
      const a = a0 + s * 9 * (1.1 - p6.optimum.pitchDiameterRatio * 0.4);
      pts.push(x, Math.cos(a) * r0 * contraction * (1 + s * 0.8), Math.sin(a) * r0 * contraction * (1 + s * 0.8));
      ss.push(s);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.setAttribute('aS', new THREE.Float32BufferAttribute(ss, 1));
    wake.add(new THREE.Line(g, wakeMat));
  }
  S.subAnchors = { sphere: s2, prop: s7 };
  S.subR = R;
}

// ------------------------------------------------------------------ 2D cards
function setupCanvas(c) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = c.clientWidth || 300, h = c.clientHeight || 150;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}
function lineChart(c, { series, xMin, xMax, yMin, yMax, xLabel, yLabel, xTicks, yTicks, markers = [] }) {
  const { ctx, w, h } = setupCanvas(c);
  ctx.clearRect(0, 0, w, h);
  const L = 34, Rm = 8, T = 8, B = 24;
  const X = (x) => L + ((x - xMin) / (xMax - xMin)) * (w - L - Rm);
  const Y = (y) => h - B - ((y - yMin) / (yMax - yMin)) * (h - T - B);
  ctx.strokeStyle = 'rgba(95,180,255,0.16)'; ctx.lineWidth = 1;
  ctx.font = '9px ui-monospace, Menlo, monospace'; ctx.fillStyle = 'rgba(190,220,255,0.75)';
  xTicks.forEach((x) => { ctx.beginPath(); ctx.moveTo(X(x), T); ctx.lineTo(X(x), h - B); ctx.stroke(); ctx.fillText(String(x), X(x) - 6, h - B + 11); });
  yTicks.forEach((y) => { ctx.beginPath(); ctx.moveTo(L, Y(y)); ctx.lineTo(w - Rm, Y(y)); ctx.stroke(); ctx.fillText(String(y), 2, Y(y) + 3); });
  ctx.fillText(xLabel, w / 2 - 30, h - 2);
  ctx.fillText(yLabel, L + 4, T + 9);
  series.forEach((s) => {
    ctx.strokeStyle = s.color; ctx.lineWidth = s.width || 2; ctx.shadowColor = s.color; ctx.shadowBlur = 8;
    ctx.beginPath();
    s.pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.stroke(); ctx.shadowBlur = 0;
    if (s.label) { ctx.fillStyle = s.color; const lp = s.pts[Math.floor(s.pts.length * (s.labelAt || 0.6))]; if (lp) ctx.fillText(s.label, X(lp[0]) + 3, Y(lp[1]) - 4); }
  });
  markers.forEach((m) => {
    ctx.fillStyle = m.color || '#f5c85b'; ctx.beginPath(); ctx.arc(X(m.x), Y(m.y), 3.2, 0, Math.PI * 2); ctx.fill();
    if (m.label) { ctx.fillText(m.label, Math.min(w - 70, X(m.x) + 5), Math.max(10, Y(m.y) - 5)); }
    if (m.vline) { ctx.strokeStyle = 'rgba(245,200,91,0.5)'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(m.x), T); ctx.lineTo(X(m.x), h - B); ctx.stroke(); ctx.setLineDash([]); }
  });
  return { X, Y };
}
function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(Math.max(v, 1e-6)))); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
function ticks(max, n = 5) { const st = max / n; return Array.from({ length: n + 1 }, (_, i) => +(i * st).toPrecision(3)); }

function drawGzCard() {
  const o = S.out; if (!o) return;
  const p2 = o.pillar2_hydrostatics, p3 = o.pillar3_stability, p1 = o.pillar1_hullForm;
  $('gzTitle').textContent = 'GM ' + fmt(p3.gmFluidM, 2) + ' m • DISPLACEMENT ' + fmt(p2.displacementSaltT, 0) + ' t • HULL Cb ' + fmt(p1.blockCoeffCb, 3);
  const pts = p3.gzCurve.map((g) => [g.heelDeg, g.gzM]);
  const ymax = niceMax(Math.max(0.1, ...pts.map((p) => p[1])) * 1.15);
  const ymin = Math.min(0, ...pts.map((p) => p[1]));
  const heelNow = Math.abs(S.heel) / DEG;
  const gzNow = interpGz(heelNow);
  const markers = [{ x: p3.angleOfGzMaxDeg, y: p3.gzMaxM, label: 'GZmax ' + fmt(p3.gzMaxM, 3) + ' m @' + p3.angleOfGzMaxDeg + '°', vline: true }];
  if (p3.angleOfVanishingStabilityDeg !== null && p3.angleOfVanishingStabilityDeg <= 90) markers.push({ x: p3.angleOfVanishingStabilityDeg, y: 0, label: 'AVS ' + fmt(p3.angleOfVanishingStabilityDeg, 1) + '°', color: '#ff7a59' });
  if (S.mode === 'gz') markers.push({ x: heelNow, y: gzNow, label: 'φ ' + fmt(heelNow, 1) + '° GZ ' + fmt(gzNow, 3), color: '#5ff3ff' });
  lineChart($('gzChart'), {
    series: [
      { pts, color: '#47d7ff', width: 2.4 },
      { pts: [[0, 0], [57.3, p3.gmFluidM]], color: 'rgba(245,200,91,0.55)', width: 1, label: 'GM tangent', labelAt: 0.5 }
    ],
    xMin: 0, xMax: 90, yMin: Math.floor(ymin * 10) / 10, yMax: ymax, xLabel: 'Heel angle (deg)', yLabel: 'GZ (m)', xTicks: [0, 15, 30, 45, 60, 75, 90], yTicks: ticks(ymax, 4), markers
  });
  const rows = [
    ['Volume ∇', fmt(p2.volumeM3, 1) + ' m³'], ['Δ salt / fresh', fmt(p2.displacementSaltT, 1) + ' / ' + fmt(p2.displacementFreshT, 1) + ' t'],
    ['LCB / KB', fmt(p2.lcbFromMidshipM, 3) + ' / ' + fmt(p2.kbM, 3) + ' m'], ['TPC / MCT1cm', fmt(p2.tpcTPerCm, 3) + ' t/cm / ' + fmt(p2.mct1cmTmPerCm, 2) + ' t·m'],
    ['BM / KG', fmt(p3.bmTransverseM, 3) + ' / ' + fmt(p3.kgUsedM, 3) + ' m'], ['Areas 0-30/0-40/30-40', fmt(p3.area0to30MRad, 3) + ' / ' + fmt(p3.area0to40MRad, 3) + ' / ' + fmt(p3.area30to40MRad, 3) + ' m·rad'],
    ['Cb / Cp / Cwp / Cm', [p1.blockCoeffCb, p1.prismaticCoeffCp, p1.waterplaneCoeffCwp, p1.midshipCoeffCm].map((x) => fmt(x, 3)).join(' / ')],
    ['IMO 2008 IS Code 2.2', p3.imo2008IsCodeCriteria.filter((c) => c.pass).length + '/' + p3.imo2008IsCodeCriteria.length + (p3.imoGeneralCriteriaAllPass ? ' PASS' : ' FAIL')],
    ['Flooded GM (mid comp.)', fmt(p3.flooding.gmFloodedM, 3) + ' m' + (p3.flooding.survivesPositiveGm ? ' ✓' : ' ✗')]
  ];
  $('gzTable').innerHTML = rows.map(([a, b]) => '<div><span>' + a + '</span><b>' + b + '</b></div>').join('');
}
function interpGz(deg) {
  const c = S.out && S.out.pillar3_stability.gzCurve; if (!c) return 0;
  const i = Math.min(c.length - 2, Math.floor(deg / 5));
  const t = (deg - c[i].heelDeg) / 5;
  return c[i].gzM + t * (c[i + 1].gzM - c[i].gzM);
}

function jet(t) {
  t = Math.max(0, Math.min(1, t));
  const r = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * t - 3))), g = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * t - 2))), b = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * t - 1)));
  return [r * 255, g * 255, b * 255];
}
function drawStressCard() {
  const o = S.out; if (!o) return;
  const p4 = o.pillar4_pressureHull, sp = p4.sphere;
  const sf = Math.min(sp.yieldSafetyFactor, sp.bucklingSafetyFactor);
  $('feaTitle').textContent = fmt(p4.depthM, 0) + ' M ' + sp.material.toUpperCase() + ' SPHERE • SAFETY ' + fmt(sf, 2) + '× ' + (sf >= 1.5 ? 'PASS' : sf >= 1 ? 'MARGINAL' : 'FAIL');
  const c = $('feaSphere');
  const { ctx, w, h } = setupCanvas(c);
  const size = Math.min(w * 0.7, h * 0.98), cx = (w - 56) / 2, cy = h / 2, rad = size / 2 - 3;
  const N = Math.max(80, Math.round(size));
  const img = ctx.createImageData(N, N);
  const sm = sp.membraneStressMPa, yieldMPa = sp.vonMisesMPa * sp.yieldSafetyFactor, uMax = 1.2;
  const a = p4.viewportStressField.openingRadiusM, Rm = sp.innerRadiusM + sp.wallMm / 2000;
  const rot = S.stressRot;
  const axes = [[Math.sin(rot) * 0.9, 0.25, Math.cos(rot) * 0.9]].map((v) => { const l = Math.hypot(...v); return v.map((x) => x / l); });
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = (2 * i) / (N - 1) - 1, y = 1 - (2 * j) / (N - 1), r2 = x * x + y * y;
      const idx = 4 * (j * N + i);
      if (r2 > 1) { img.data[idx + 3] = 0; continue; }
      const z = Math.sqrt(1 - r2);
      let vm = sm, hole = false;
      for (const ax of axes) {
        const cosg = Math.max(-1, Math.min(1, x * ax[0] + y * ax[1] + z * ax[2]));
        const ratio = (Math.acos(cosg) * Rm) / a;
        if (ratio < 1) { hole = true; break; }
        vm = Math.max(vm, sm * Math.sqrt(1 + 3 / ratio ** 4));
      }
      const shade = 0.45 + 0.55 * Math.max(0, x * -0.4 + y * 0.5 + z * 0.77);
      const col = hole ? [8, 10, 14] : jet(vm / yieldMPa / uMax);
      img.data[idx] = col[0] * shade; img.data[idx + 1] = col[1] * shade; img.data[idx + 2] = col[2] * shade; img.data[idx + 3] = 255;
    }
  }
  const tmp = S.tmpCanvas || (S.tmpCanvas = document.createElement('canvas'));
  tmp.width = N; tmp.height = N;
  tmp.getContext('2d').putImageData(img, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.clip();
  ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, cx - rad, cy - rad, rad * 2, rad * 2); ctx.restore();
  ctx.strokeStyle = 'rgba(245,200,91,0.35)'; ctx.lineWidth = 1;
  for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * Math.abs(Math.cos((k * Math.PI) / 6)), 0, 0, Math.PI * 2); ctx.stroke(); }
  const bx = w - 46, by0 = 10, bh = h - 24;
  for (let k = 0; k < bh; k++) { const [r, g, b] = jet(1 - k / bh); ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')'; ctx.fillRect(bx, by0 + k, 10, 1); }
  ctx.fillStyle = 'rgba(220,235,255,0.85)'; ctx.font = '9px ui-monospace, Menlo, monospace';
  [0, 0.25, 0.5, 0.75, 1].forEach((f) => ctx.fillText(fmt((1 - f) * uMax * yieldMPa, 0), bx + 13, by0 + f * bh + 3));
  ctx.fillText('MPa', bx + 12, h - 2);
  ctx.fillStyle = 'rgba(245,200,91,0.9)';
  ctx.fillText('σy ' + fmt(yieldMPa, 0), bx - 44, by0 + (1 - 1 / uMax) * bh + 3);
  ctx.fillRect(bx - 4, by0 + (1 - 1 / uMax) * bh, 16, 1);
  $('feaTable').innerHTML = [
    ['Pressure', fmt(p4.pressureMPa, 2) + ' MPa'], ['Lamé von Mises', fmt(sp.vonMisesMPa, 1) + ' MPa'], ['Yield SF', fmt(sp.yieldSafetyFactor, 3)],
    ['Zoelly × ' + sp.bucklingKnockdown, fmt(sp.bucklingDesignMPa, 1) + ' MPa (SF ' + fmt(sp.bucklingSafetyFactor, 2) + ')'],
    ['Viewport edge (Kirsch)', fmt(p4.viewportStressField.samples[0].vonMisesMPa, 1) + ' MPa'], ['Collapse depth est.', fmt(p4.estimatedCollapseDepthM, 0) + ' m'],
    ['Ascent (drop weight)', fmt(p4.ascent.terminalVelocityMpm, 1) + ' m/min'], ['Foam / VBT', fmt(p4.ballastTrim.syntacticFoamVolumeM3, 2) + ' m³ / ±' + fmt(p4.ballastTrim.vbtTrimAuthorityKg, 0) + ' kg']
  ].map(([a2, b]) => '<div><span>' + a2 + '</span><b>' + b + '</b></div>').join('');
}

function buildFlowField() {
  const o = S.out; if (!o) return;
  const c = $('cfdField');
  const { w, h } = setupCanvas(c);
  const p1 = o.pillar1_hullForm;
  // Rankine ovoid in uniform flow sized to the hull's B/L: psi = U y - m/(2 pi) (theta1 - theta2)
  // source (strength m) at x = -a, sink at x = +a; body = dividing streamline psi = 0; half-width h from
  // U h = (m / 2 pi)(pi - 2 atan(h / a)); half-length l = sqrt(a^2 + m a / (pi U)); m chosen so h / l = B / L.
  const a = 0.72, U = 1, target = p1.beamM / p1.lengthM;
  const halfWidth = (m) => {
    let lo = 1e-6, hi = 3;
    for (let k = 0; k < 60; k++) { const y = (lo + hi) / 2; const f = U * y - (m / (2 * Math.PI)) * (Math.PI - 2 * Math.atan(y / a)); if (f > 0) hi = y; else lo = y; }
    return (lo + hi) / 2;
  };
  const ratio = (m) => halfWidth(m) / Math.sqrt(a * a + (m * a) / (Math.PI * U));
  let mlo = 1e-4, mhi = 4;
  for (let k = 0; k < 50; k++) { const m = (mlo + mhi) / 2; if (ratio(m) > target) mhi = m; else mlo = m; }
  const m = (mlo + mhi) / 2;
  const vel = (x, y) => {
    const dx1 = x + a, dx2 = x - a, r1 = dx1 * dx1 + y * y + 1e-9, r2 = dx2 * dx2 + y * y + 1e-9;
    return [U + (m / (2 * Math.PI)) * (dx1 / r1 - dx2 / r2), (m / (2 * Math.PI)) * (y / r1 - y / r2)];
  };
  const psi = (x, y) => U * y + (m / (2 * Math.PI)) * (Math.atan2(y, x + a) - Math.atan2(y, x - a));
  const lHalf = Math.sqrt(a * a + (m * a) / (Math.PI * U));
  const W = Math.round(w), H = Math.round(h);
  const img = new ImageData(W, H);
  const sx = 2.4 / W, sy = (2.4 * H) / W / H;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = -1.2 + i * sx, y = (H / 2 - j) * sy;
    const idx = 4 * (j * W + i);
    const inside = Math.abs(x) < lHalf && (Math.sign(psi(x, y)) !== Math.sign(y) || Math.abs(psi(x, y)) < 1e-6);
    if (inside) { img.data[idx] = 26; img.data[idx + 1] = 42; img.data[idx + 2] = 64; img.data[idx + 3] = 255; continue; }
    const [u, v] = vel(x, y), sp = Math.hypot(u, v);
    const [r, g, b] = jet(0.15 + (sp - 0.55) * 1.1);
    img.data[idx] = r * 0.55; img.data[idx + 1] = g * 0.55; img.data[idx + 2] = b * 0.7; img.data[idx + 3] = 255;
  }
  S.flow = { vel, psi, sx, sy, W, H, img, m, a, lHalf };
  S.particles = Array.from({ length: 140 }, (_, k) => ({ x: -1.2 + ((k * 37) % 100) / 100 * 2.4, y: (((k * 53) % 97) / 97 - 0.5) * (H * sy) }));
}
function drawFlowCard(dt) {
  const o = S.out; if (!o || !S.flow) return;
  const c = $('cfdField');
  const { ctx, w, h } = setupCanvas(c);
  ctx.putImageData(S.flow.img, 0, 0);
  const { vel, psi, sx, sy, H } = S.flow;
  const toPx = (x, y) => [(x + 1.2) / sx, H / 2 - y / sy];
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1;
  for (let k = -6; k <= 6; k++) {
    if (k === 0) continue;
    let x = -1.2, y = k * 0.06; ctx.beginPath();
    let [px, py] = toPx(x, y); ctx.moveTo(px, py);
    for (let s = 0; s < 220; s++) { const [u, v] = vel(x, y); const sp = Math.hypot(u, v) || 1; x += (0.012 * u) / sp; y += (0.012 * v) / sp; [px, py] = toPx(x, y); ctx.lineTo(px, py); if (x > 1.2) break; }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(160,250,255,0.9)';
  for (const p of S.particles) {
    const [u, v] = vel(p.x, p.y); p.x += u * dt * 0.35; p.y += v * dt * 0.35;
    if (p.x > 1.2 || (Math.abs(p.x) < S.flow.lHalf && Math.sign(psi(p.x, p.y)) !== Math.sign(p.y))) { p.x = -1.2; }
    const [px, py] = toPx(p.x, p.y); ctx.fillRect(px, py, 1.6, 1.6);
  }
  // propeller disk at the stern
  const [qx, qy] = toPx(S.flow.lHalf + 0.06, 0);
  ctx.strokeStyle = '#d99a4e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(qx, qy - 12); ctx.lineTo(qx, qy + 12); ctx.stroke();
}
function drawPropCard() {
  const o = S.out; if (!o) return;
  const p5 = o.pillar5_resistance, p6 = o.pillar6_propeller;
  $('cfdTitle').textContent = 'ITTC-1957 DRAG ' + fmt(p5.design.totalResistanceKN, 1) + ' kN & PROPELLER EFFICIENCY ' + fmt(p6.optimum.eta0 * 100, 1) + '%';
  const ow = p6.openWaterCurve;
  const jmax = ow.length ? ow[ow.length - 1].J : 1;
  const ymax = niceMax(Math.max(...ow.map((r) => Math.max(r.KT, r.tenKQ, r.eta0))) * 1.05);
  lineChart($('propChart'), {
    series: [
      { pts: ow.map((r) => [r.J, r.KT]), color: '#47d7ff', label: 'KT', labelAt: 0.15 },
      { pts: ow.map((r) => [r.J, r.tenKQ]), color: '#2ce69b', label: '10KQ', labelAt: 0.3 },
      { pts: ow.map((r) => [r.J, r.eta0]), color: '#f5c85b', label: 'η0', labelAt: 0.75 }
    ],
    xMin: 0, xMax: Math.max(0.2, Math.ceil(jmax * 10) / 10), yMin: 0, yMax: ymax, xLabel: 'Advance coefficient J', yLabel: 'KT · 10KQ · η0',
    xTicks: ticks(Math.ceil(jmax * 10) / 10, 4), yTicks: ticks(ymax, 4), markers: [{ x: p6.optimum.J, y: p6.optimum.eta0, label: 'P/D ' + fmt(p6.optimum.pitchDiameterRatio, 2) + ' J ' + fmt(p6.optimum.J, 3), vline: true }]
  });
  $('propTable').innerHTML = [
    ['Reynolds Re', Number(p5.design.reynolds).toExponential(3)], ['Froude Fn', fmt(p5.design.froude, 3)], ['CF (ITTC-57)', Number(p5.design.cfIttc57).toExponential(3)],
    ['1+k1 / Rw', fmt(p5.design.formFactor1k1, 3) + ' / ' + fmt(p5.design.waveMakingKN, 1) + ' kN'], ['EHP / BHP', fmt(p5.design.effectivePowerKW, 0) + ' / ' + fmt(p6.design.brakePowerKW, 0) + ' kW'],
    ['rpm / D', fmt(p6.optimum.rpm, 0) + ' / ' + fmt(p6.diameterM, 2) + ' m'], ['Burrill τc / limit', fmt(p6.cavitation.thrustLoadingTauC, 3) + ' / ' + fmt(p6.cavitation.burrill5pctBackCavLimit, 3) + (p6.cavitation.burrillPass ? ' ✓' : ' ✗')],
    ['Speed', fmt(p5.designSpeedKn, 2) + ' kn']
  ].map(([a, b]) => '<div><span>' + a + '</span><b>' + b + '</b></div>').join('');
}

function drawExtraPanels() {
  const o = S.out; if (!o) return;
  const p7 = o.pillar7_seakeeping, p8 = o.pillar8_hullGirder, p9 = o.pillar9_decarbonization, p10 = o.pillar10_weightsCg;
  const el = $('pillarStrip'); if (!el) return;
  const chips = [
    ['P7 SEAKEEPING', 'T heave ' + fmt(p7.heaveNaturalPeriodS, 2) + ' s · roll ' + fmt(p7.rollNaturalPeriodS, 2) + ' s · a_rms ' + fmt(p7.rmsVerticalAccelG, 3) + ' g'],
    ['P7 MOORING', 'top tension ' + fmt(p7.mooring.topTensionKN, 1) + ' kN · SF ' + fmt(p7.mooring.safetyFactorVsMbl, 2)],
    ['P8 HULL GIRDER', 'M hog ' + fmt(p8.designHogKNm / 1000, 1) + ' MN·m · Z deck ' + fmt(p8.sectionModulusDeckM3, 3) + ' m³ ' + (p8.sectionModulusPass ? '✓' : '✗')],
    ['P9 ZERO-EMISSION', 'range ' + fmt(p9.battery.rangeNm, 1) + ' nmi · rotor ' + fmt(p9.rotor.netSavingKW, 0) + ' kW · CII ' + p9.cii.rating],
    ['P10 WEIGHT-CG', 'lightship ' + fmt(p10.lightshipT, 0) + ' t · KG ' + fmt(p10.kgM, 3) + ' m · LCG ' + fmt(p10.lcgFromMidshipM, 2) + ' m']
  ];
  el.innerHTML = chips.map(([a, b]) => '<div class="chip"><b>' + a + '</b><span>' + b + '</span></div>').join('');
  $('crestReadout').innerHTML = 'Δ ' + fmt(o.summary.displacementSaltT, 0) + ' t<br>GM ' + fmt(o.summary.gmFluidM, 2) + ' m<br>' + fmt(o.pillar5_resistance.designSpeedKn, 1) + ' kn';
  $('depthReadout').innerHTML = fmt(o.pillar4_pressureHull.depthM, 0) + ' m<br>' + fmt(o.pillar4_pressureHull.pressureMPa, 1) + ' MPa<br>' + o.pillar4_pressureHull.sphere.material;
}

function applyResult() {
  const o = S.out;
  buildYacht(o);
  buildSub(o);
  grid.material.uniforms.uHs.value = o.pillar7_seakeeping.hsInputM;
  drawGzCard(); drawStressCard(); buildFlowField(); drawPropCard(); drawExtraPanels();
  S.glbBytes = o.pillar1_hullForm.glb.byteLength;
  $('glbInfo').textContent = '.GLB ' + fmt(o.pillar1_hullForm.glb.byteLength / 1024, 1) + ' KB · ' + o.pillar1_hullForm.glb.vertexCount + ' v · ' + o.pillar1_hullForm.glb.triangleCount + ' tri · ' + (o.pillar1_hullForm.glb.validation.valid ? 'VALID 0x46546C67' : 'INVALID');
  document.body.dataset.solved = '1';
}

// ------------------------------------------------------------------ vault skin (#050505 radial-feathered canvas)
const skin = $('skinCanvas');
const skinCtx = skin.getContext('2d');
const skinFrames = Array.from({ length: 48 }, (_, i) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.decoding = 'async'; im.src = SKIN_BASE + String(i + 1).padStart(2, '0') + '.webp'; return im; });
let skinIdx = 0, skinT = 0;
function drawSkin(dt) {
  skinT += dt;
  if (skinT < 1 / 9) return;
  skinT = 0; skinIdx = (skinIdx + 1) % 48;
  const w = skin.width, h = skin.height;
  skinCtx.globalCompositeOperation = 'source-over';
  skinCtx.fillStyle = '#050505'; skinCtx.fillRect(0, 0, w, h);
  const im = skinFrames[skinIdx];
  if (im.complete && im.naturalWidth > 0) {
    const s = Math.max(w / 960, h / 540) * 0.95, dw = 960 * s, dh = 540 * s;
    skinCtx.globalAlpha = 0.3;
    skinCtx.globalCompositeOperation = 'lighter';
    skinCtx.drawImage(im, (w - dw) / 2, (h - dh) / 2 + h * 0.04, dw, dh);
    skinCtx.globalAlpha = 1;
  }
  skinCtx.globalCompositeOperation = 'source-over';
  const g = skinCtx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.18, w / 2, h / 2, Math.max(w, h) * 0.62);
  g.addColorStop(0, 'rgba(5,5,5,0)'); g.addColorStop(1, 'rgba(5,5,5,1)');
  skinCtx.fillStyle = g; skinCtx.fillRect(0, 0, w, h);
}

// ------------------------------------------------------------------ leader lines (3D anchors -> glass cards)
const svg = $('leaders');
const v3 = new THREE.Vector3();
function project(obj, local) {
  v3.copy(local || new THREE.Vector3());
  obj.localToWorld(v3);
  v3.project(camera);
  return [(v3.x * 0.5 + 0.5) * window.innerWidth, (-v3.y * 0.5 + 0.5) * window.innerHeight, v3.z < 1];
}
function leaderPath(card, side, target) {
  const r = card.getBoundingClientRect();
  if (!r.width) return '';
  const x0 = side === 'right' ? r.right : r.left, y0 = r.top + Math.min(r.height * 0.5, 120);
  const [tx, ty] = target;
  const mx = side === 'right' ? x0 + 40 : x0 - 40;
  return 'M' + x0.toFixed(1) + ',' + y0.toFixed(1) + ' L' + mx.toFixed(1) + ',' + y0.toFixed(1) + ' L' + tx.toFixed(1) + ',' + ty.toFixed(1);
}
function updateLeaders() {
  if (!S.out || !S.yachtInner || !S.subAnchors) return;
  const parts = [];
  const dots = [];
  const add = (cardId, side, obj, local) => {
    const card = $(cardId); if (!card || card.offsetParent === null) return;
    const t = project(obj, local); if (!t[2]) return;
    const d = leaderPath(card, side, t); if (!d) return;
    parts.push('<path d="' + d + '" class="ld"/>');
    dots.push('<circle cx="' + t[0].toFixed(1) + '" cy="' + t[1].toFixed(1) + '" r="3.4" class="dot"/>');
  };
  if (!isMobile()) {
    add('cardGz', 'right', S.yachtInner, S.yachtAnchors.bow);
    add('cardFea', 'right', S.subAnchors.sphere, new THREE.Vector3(0, -S.subR * 0.6, S.subR * 0.5));
    add('cardCfd', 'left', S.subAnchors.prop, new THREE.Vector3(S.subR * 1.05, 0, 0));
  }
  let labels = '';
  if (S.awaken > 0.35 && !isMobile()) {
    stages.forEach((st, i) => {
      const ly = st.userData.labelY;
      const t = project(st, new THREE.Vector3(0, S.subR * ly, 0));
      if (!t[2]) return;
      const t0 = project(st, new THREE.Vector3(0, S.subR * Math.sign(ly) * Math.min(Math.abs(ly) - 0.35, 1.0), 0));
      parts.push('<path d="M' + t0[0].toFixed(1) + ',' + t0[1].toFixed(1) + ' L' + t[0].toFixed(1) + ',' + t[1].toFixed(1) + '" class="ld thin" style="opacity:' + Math.min(1, (S.awaken - 0.35) * 2).toFixed(2) + '"/>');
      labels += '<text x="' + t[0].toFixed(1) + '" y="' + (t[1] + (ly < 0 ? 12 : -5)).toFixed(1) + '" class="stg" text-anchor="middle" style="opacity:' + Math.min(1, (S.awaken - 0.35) * 2).toFixed(2) + '">' + st.userData.name + '</text>';
    });
  }
  svg.innerHTML = parts.join('') + dots.join('') + labels;
}

// ------------------------------------------------------------------ modes / dock
const CAM = {
  overview: { pos: [0.2, 6.6, 25], tgt: [0.2, 1.3, 0] },
  hull: { pos: [-4, 8.5, 9], tgt: [-0.6, 3.0, -6.5] },
  buoyancy: { pos: [3, 5.5, 8], tgt: [-0.6, 2.8, -6.5] },
  gz: { pos: [9.5, 4.2, -6.2], tgt: [-0.6, 3.0, -6.5] },
  fea: { pos: [-3.5, 1.8, 9.5], tgt: [-1.2, 0.2, 2.2] },
  cfd: { pos: [9, 2.6, 9], tgt: [4.2, 0.2, 2.2] },
  awaken: { pos: [0.0, 5.8, 27.5], tgt: [0.1, 0.9, 1.4] }
};
function flyTo(name) {
  const c = CAM[name] || CAM.overview;
  const mob = isMobile();
  S.camFrom = { pos: camera.position.clone(), tgt: controls.target.clone() };
  // on phones the glass cards occupy the lower half: pull back and aim below the models so they sit in the upper half
  S.camTo = mob
    ? { pos: new THREE.Vector3(c.pos[0] * 1.2, c.pos[1] + 2, c.pos[2] * 1.45 + 6), tgt: new THREE.Vector3(c.tgt[0], c.tgt[1] - 6.5, c.tgt[2]) }
    : { pos: new THREE.Vector3(...c.pos), tgt: new THREE.Vector3(...c.tgt) };
  S.camT = 0;
}
function setMode(mode) {
  S.mode = mode;
  document.querySelectorAll('.dockBtn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  document.querySelectorAll('.glass').forEach((c) => c.classList.remove('focus'));
  const focus = { gz: 'cardGz', buoyancy: 'cardGz', fea: 'cardFea', cfd: 'cardCfd' }[mode];
  if (focus) $(focus).classList.add('focus');
  if (mode === 'awaken') S.awakenTarget = S.awakenTarget > 0.5 ? 0 : 1;
  if (waterPlane) waterPlane.material.opacity = mode === 'buoyancy' ? 0.35 : 0.0;
  if (mode === 'hull') downloadGlb(false);
  flyTo(mode === 'awaken' && S.awakenTarget === 0 ? 'overview' : mode);
}
function downloadGlb(force = true) {
  const g = S.out && S.out.pillar1_hullForm.glb;
  if (!g || !g.base64) return;
  if (!force && !$('autoDl').checked) return;
  const blob = new Blob([b64ToArrayBuffer(g.base64)], { type: 'model/gltf-binary' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = g.fileName || 'SW336_hull.glb';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function shareLink() {
  const enc = btoa(JSON.stringify(readInputs())).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const id = 'SW336-' + (S.receipt ? S.receipt.slice(0, 10) : 'draft');
  const url = location.origin + location.pathname + '?present=' + encodeURIComponent(id) + '&in=' + enc;
  $('shareOut').value = url;
  $('shareOut').select();
  try { navigator.clipboard && navigator.clipboard.writeText(url).catch(() => {}); } catch (_) { /* clipboard optional */ }
}

document.querySelectorAll('.dockBtn').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
$('glbBtn').addEventListener('click', () => downloadGlb(true));
$('runBtn') && $('runBtn').addEventListener('click', () => runSolver());
$('shareBtn') && $('shareBtn').addEventListener('click', shareLink);
$('drawerBtn') && $('drawerBtn').addEventListener('click', () => document.body.classList.toggle('drawerOpen'));
document.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => { writeInputs(PRESETS[b.dataset.preset]); S.lastInputs = { ...PRESETS[b.dataset.preset] }; runSolver(); }));
window.addEventListener('keydown', (e) => {
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const m = { 1: 'hull', 2: 'buoyancy', 3: 'gz', 4: 'fea', 5: 'cfd', 6: 'awaken' }[e.key];
  if (m) setMode(m);
});

// ------------------------------------------------------------------ resize + loop
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < 760 ? 52 : 36;
  camera.updateProjectionMatrix();
  skin.width = Math.round(w * 0.75); skin.height = Math.round(h * 0.75);
  if (S.out) { drawGzCard(); drawStressCard(); buildFlowField(); drawPropCard(); }
}
window.addEventListener('resize', resize);
resize();
if (isMobile()) { flyTo('overview'); S.camT = 0.999; }

const clock = new THREE.Clock();
let stressAcc = 0, gzAcc = 0;
window.__v80PauseRaf = false;
function frame() {
  requestAnimationFrame(frame);
  if (window.__v80PauseRaf) return;
  const rawDt = clock.getDelta(), dt = Math.min(0.05, rawDt), dtA = Math.min(0.25, rawDt), t = clock.elapsedTime;
  S.frames++;
  const now = performance.now();
  if (now - S.lastFpsT >= 1000) { S.fps = (S.frames * 1000) / (now - S.lastFpsT); window.__sw336Fps = S.fps; S.frames = 0; S.lastFpsT = now; const f = $('fpsReadout'); if (f) f.textContent = fmt(S.fps, 0) + ' FPS'; }
  grid.material.uniforms.uTime.value = t;
  if (S.wakeMat) { S.wakeMat.uniforms.uTime.value = t; S.wakeMat.uniforms.uSpeed.value = S.mode === 'cfd' ? 2.2 : 1; }
  // awaken separation
  S.awaken += (S.awakenTarget - S.awaken) * Math.min(1, dtA * 2.2);
  const e = S.awaken * S.awaken * (3 - 2 * S.awaken);
  stages.forEach((st) => { st.position.x = st.userData.x0 + e * st.userData.gap * (S.subR || 1) * 0.42; });
  if (S.shells) { S.shells.upperG.position.y = e * (S.subR || 1) * 1.05; S.shells.lowerG.position.y = -e * (S.subR || 1) * 1.05; }
  if (S.arms) S.arms.forEach((segs, k) => segs.forEach((sg, i) => { sg.rotation.z = Math.sin(t * 0.8 + i + k) * 0.18 * (i + 1); }));
  if (propHub && S.out) propHub.rotation.x += dt * Math.max(2, S.out.pillar6_propeller.optimum.rpm / 60) * 2 * Math.PI * 0.15;
  sub.rotation.y = Math.sin(t * 0.15) * 0.12;
  sub.position.y = 0.2 + Math.sin(t * 0.7) * 0.08;
  // GZ heel demonstration on the solver hull
  const heelTarget = S.mode === 'gz' ? Math.sin(t * 0.6) * 35 * DEG : 0;
  S.heel += (heelTarget - S.heel) * Math.min(1, dt * 3);
  yacht.rotation.x = S.heel;
  yacht.position.y = 3.1 + Math.sin(t * 0.5) * 0.06;
  // camera tween
  if (S.camT < 1 && S.camTo) {
    S.camT = Math.min(1, S.camT + dtA / 1.3);
    const k = S.camT * S.camT * (3 - 2 * S.camT);
    camera.position.lerpVectors(S.camFrom.pos, S.camTo.pos, k);
    controls.target.lerpVectors(S.camFrom.tgt, S.camTo.tgt, k);
  }
  controls.update();
  renderer.render(scene, camera);
  drawSkin(dt);
  updateLeaders();
  stressAcc += dt; gzAcc += dt;
  if (S.out && stressAcc > 0.12) { stressAcc = 0; S.stressRot += 0.05; drawStressCard(); }
  if (S.out && S.mode === 'gz' && gzAcc > 0.1) { gzAcc = 0; drawGzCard(); }
  if (S.out) drawFlowCard(dt);
}

// ------------------------------------------------------------------ boot
const init = initialInputs();
S.lastInputs = init;
writeInputs(init);
if (new URLSearchParams(location.search).get('present')) { document.body.classList.add('presentMode'); S.awakenTarget = 1; }
frame();
runSolver().then((ok) => { if (ok && document.body.classList.contains('presentMode')) flyTo('awaken'); });
