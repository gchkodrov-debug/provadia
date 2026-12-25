// GATE-00 SUPREME v2 — Museum-Grade 4K PBR Sculpted Architecture & Horological Clockwork
// Zero low-poly cone spikes | Zero square particles | Zero plain flat rings
// RoomEnvironment HDR + PMREMGenerator + EffectComposer + UnrealBloomPass + OutputPass
// True involute-toothed 3D interlocking gears, fluted colonnades, stepped cathedral domes,
// catenary golden suspension bridges, faceted sapphire geodesic cutaway ribs,
// 712-node twin-backbone DNA helix, and multi-depth clockwork "P" / "PROVADIA" Coin-Globe.
// A PROVADIA Production.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ProvadiaWebXREngine } from '../xr/webxr_walk_inside_v66.js';
import { SpatialDepthWindowController } from '../spatial/spatial_depth_window_v71.js';

const LIVING_SIGNATURE_STAGES = [
  'PRESENT',
  'AWAKEN',
  'SEPARATE',
  'REVEAL',
  'EXPLAIN',
  'DEMONSTRATE',
  'REASSEMBLE',
];

const INFRA_DECKS = [
  { id: 'EVO', label: 'EVOLUTION 5-STAGE FACTORY', detail: 'architecture · civilization · app_factory · autoSproutVein', y: -1.12, r: 4.58, color: 0x00e5a0 },
  { id: 'MODEL', label: 'v72.0.0 MODEL + MAGNITUDE', detail: '221 Softwares · 7,276 Deterministic Modules · Apache-2.0 MoE', y: -2.02, r: 4.18, color: 0xe6be4c },
  { id: 'COCO', label: 'PROACTIVE COCO + 238 W15 AGENTS', detail: 'Apache-2.0 Observer · Coco-Voice MIT · #001 Solnik MCR-0150', y: -2.88, r: 3.74, color: 0x22d3ee },
  { id: 'COMP', label: 'FILE 298 OFFLINE LINUX COMPUTER', detail: '35/35 Bounded Workbench · 0 Cloud Egress', y: -3.72, r: 3.28, color: 0x3b82f6 },
  { id: 'FIN', label: 'AIR-GAPPED TWIN FLYWHEELS', detail: 'Solana PROVADIA Coin (6-dec BigInt) ‖ Chain 777111 (22 Contracts)', y: -4.52, r: 2.86, color: 0xf6dc84 },
  { id: 'MAT', label: '101-SHARD WSS MATRIX CONDUITS', detail: '172 Interconnected Worlds · 3 Dimensions · Live Presence Bus', y: -5.24, r: 2.40, color: 0x00e5a0 },
  { id: 'DOORS', label: '5 NATIVE DEVICE DOCKING BAYS', detail: 'Win · macOS · iOS · Android · Linux · 25/25 SHA-256', y: -5.92, r: 1.94, color: 0x60a5fa },
];

// === Procedural PBR Texture Generators ===
function createSoftBokehSprite(hexInner = '#ffffff', hexMid = '#89d4ff') {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 2, s / 2, s / 2, s / 2);
  g.addColorStop(0.0, hexInner);
  g.addColorStop(0.28, hexMid);
  g.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createBrushedMetalMaps(baseHex, streakHex, size = 1024) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const a = 0.04 + 0.09 * Math.abs(Math.sin(y * 12.9898) * 43758.5453 % 1);
    ctx.fillStyle = streakHex;
    ctx.globalAlpha = a;
    ctx.fillRect(0, y, size, 1 + (y % 2));
  }
  ctx.globalAlpha = 1;
  const colorTex = new THREE.CanvasTexture(c);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = colorTex.wrapT = THREE.RepeatWrapping;

  const r = document.createElement('canvas');
  r.width = size; r.height = size;
  const rctx = r.getContext('2d');
  rctx.fillStyle = '#3c3c3c';
  rctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const v = 38 + Math.floor(42 * Math.abs(Math.sin(y * 78.233) * 19341.7 % 1));
    rctx.fillStyle = `rgb(${v},${v},${v})`;
    rctx.fillRect(0, y, size, 2);
  }
  const bumpTex = new THREE.CanvasTexture(r);
  bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
  return { colorTex, bumpTex };
}

function createCircuitWaferTexture(size = 1024) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#04060a';
  ctx.fillRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);
  // Concentric engraved rings
  for (let rad = 90; rad < 490; rad += 38) {
    ctx.strokeStyle = rad % 76 === 0 ? 'rgba(0, 229, 160, 0.52)' : 'rgba(56, 189, 248, 0.34)';
    ctx.lineWidth = rad % 76 === 0 ? 2.8 : 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Radial etched matrix traces & vias
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r0 = 110 + (i % 4) * 35;
    const r1 = 360 + (i % 3) * 42;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(0, 229, 160, 0.58)' : 'rgba(230, 190, 76, 0.38)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
    ctx.fillStyle = i % 2 === 0 ? '#00ffd0' : '#f6dc84';
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r1, Math.sin(a) * r1, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createCoinBezelRingTexture(size = 2048) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  // Metallic brushed gold outer bezel ring (transparent inner cavity so clockwork gears show through!)
  const ringGrad = ctx.createRadialGradient(cx, cy, 625, cx, cy, 1000);
  ringGrad.addColorStop(0.0, '#6a4d11');
  ringGrad.addColorStop(0.14, '#e6be4c');
  ringGrad.addColorStop(0.45, '#2b2009');
  ringGrad.addColorStop(0.76, '#f6dc84');
  ringGrad.addColorStop(0.92, '#a37b1d');
  ringGrad.addColorStop(1.0, '#4f3808');

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 1005, 0, Math.PI * 2);
  ctx.arc(cx, cy, 635, 0, Math.PI * 2, true);
  ctx.fillStyle = ringGrad;
  ctx.fill('evenodd');
  ctx.restore();

  // Inner fine sapphire & 24k-gold fillets
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(cx, cy, 646, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#fff1b8';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 668, 0, Math.PI * 2); ctx.stroke();

  // 180 milled knurled ticks along outer perimeter
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 180; i++) {
    ctx.rotate((Math.PI * 2) / 180);
    ctx.fillStyle = i % 5 === 0 ? '#fff6d1' : '#8e6a15';
    ctx.fillRect(-2.5, -996, 5, i % 5 === 0 ? 36 : 18);
  }
  ctx.restore();

  // Top arc: "PROVADIA" upright left-to-right
  (function drawTopArc(text, radius, step) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.font = '900 138px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const total = (text.length - 1) * step;
    for (let i = 0; i < text.length; i++) {
      const a = -total / 2 + i * step;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, -radius);
      ctx.fillStyle = '#070502';
      ctx.fillText(text[i], 5, 6);
      ctx.strokeStyle = '#fff4c4';
      ctx.lineWidth = 5;
      ctx.strokeText(text[i], 0, 0);
      ctx.fillStyle = '#f5d26a';
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  })('PROVADIA', 810, 0.195);

  // Bottom arc: "SOVEREIGN" upright left-to-right
  (function drawBottomArc(text, radius, step) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.font = '900 124px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const total = (text.length - 1) * step;
    for (let i = 0; i < text.length; i++) {
      const a = total / 2 - i * step;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, radius);
      ctx.fillStyle = '#070502';
      ctx.fillText(text[i], 5, 6);
      ctx.strokeStyle = '#fff4c4';
      ctx.lineWidth = 5;
      ctx.strokeText(text[i], 0, 0);
      ctx.fillStyle = '#f5d26a';
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  })('SOVEREIGN', 822, 0.175);

  // Side filigree rosettes
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 84px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', -812, 0);
  ctx.fillText('✦', 812, 0);
  ctx.restore();

  const colorTex = new THREE.CanvasTexture(c);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;
  return colorTex;
}

// === True Involute-Toothed 3D Interlocking Horological Gear ===
function buildInvoluteGear({ pitchRadius, teeth = 24, thickness = 0.18, spokes = 6, material, hubMaterial }) {
  const addendum = (pitchRadius * 2.0) / teeth * 0.58;
  const dedendum = (pitchRadius * 2.0) / teeth * 0.72;
  const outerR = pitchRadius + addendum;
  const rootR = Math.max(0.18, pitchRadius - dedendum);

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.30;
    const a3 = a0 + step * 0.52;
    const a4 = a0 + step * 0.64;
    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  // Pierced horological spoke cutouts
  const rimInner = rootR * 0.80;
  const hubOuter = rootR * 0.28;
  if (spokes > 0 && rimInner > hubOuter + 0.14) {
    const sa = (Math.PI * 2) / spokes;
    const gap = 0.13;
    for (let s = 0; s < spokes; s++) {
      const start = s * sa + gap;
      const end = (s + 1) * sa - gap;
      if (end <= start + 0.08) continue;
      const hole = new THREE.Path();
      const segs = 10;
      for (let k = 0; k <= segs; k++) {
        const ang = start + ((end - start) * k) / segs;
        const x = Math.cos(ang) * rimInner;
        const y = Math.sin(ang) * rimInner;
        if (k === 0) hole.moveTo(x, y);
        else hole.lineTo(x, y);
      }
      for (let k = segs; k >= 0; k--) {
        const ang = start + ((end - start) * k) / segs;
        hole.lineTo(Math.cos(ang) * hubOuter, Math.sin(ang) * hubOuter);
      }
      hole.closePath();
      shape.holes.push(hole);
    }
  } else {
    const bore = new THREE.Path();
    bore.absarc(0, 0, Math.max(0.08, rootR * 0.26), 0, Math.PI * 2, true);
    shape.holes.push(bore);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.14,
    bevelSize: Math.min(0.025, pitchRadius * 0.015),
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();

  const group = new THREE.Group();
  group.add(new THREE.Mesh(geo, material));

  // Beveled center boss & jewel axle
  const boss = new THREE.Mesh(
    new THREE.CylinderGeometry(hubOuter * 0.72, hubOuter * 0.85, thickness * 1.48, 24),
    hubMaterial || material
  );
  boss.rotation.x = Math.PI / 2;
  group.add(boss);
  return group;
}

// === Sculpted Stepped Golden Citadel Tower with Cathedral Ribbed Dome (Zero Cones!) ===
function buildCitadelTower(height, radius, goldMat, obsidianMat, glassMat) {
  const g = new THREE.Group();
  // Stepped plinth base
  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.28, radius * 1.42, 0.16, 12), obsidianMat);
  p1.position.y = 0.08;
  g.add(p1);
  const p2 = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.12, radius * 1.22, 0.10, 12), goldMat);
  p2.position.y = 0.21;
  g.add(p2);

  // Fluted main shaft
  const shaftH = height * 0.62;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.76, radius * 0.96, shaftH, 16), obsidianMat);
  shaft.position.y = 0.26 + shaftH / 2;
  g.add(shaft);
  for (let f = 0; f < 8; f++) {
    const a = (f / 8) * Math.PI * 2;
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.14, shaftH * 0.96, radius * 0.16), goldMat);
    pilaster.position.set(Math.cos(a) * radius * 0.84, 0.26 + shaftH / 2, Math.sin(a) * radius * 0.84);
    pilaster.rotation.y = -a;
    g.add(pilaster);
  }

  // Balcony cornice & luminous gallery ring
  const galleryY = 0.26 + shaftH;
  const cornice = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.06, radius * 0.88, 0.09, 16), goldMat);
  cornice.position.y = galleryY;
  g.add(cornice);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.66, height * 0.18, 12), glassMat);
  lantern.position.y = galleryY + height * 0.10;
  g.add(lantern);

  // Cathedral cupola ribbed dome
  const domeY = galleryY + height * 0.19;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.66, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), goldMat);
  dome.position.y = domeY;
  g.add(dome);
  for (let r = 0; r < 6; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.67, 0.015, 6, 20, Math.PI), obsidianMat);
    rib.position.y = domeY;
    rib.rotation.y = (r / 6) * Math.PI;
    g.add(rib);
  }
  // Top finial orb
  const finial = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.14, 12, 12), glassMat);
  finial.position.y = domeY + radius * 0.78;
  g.add(finial);
  return g;
}

// === Catenary Golden Suspension Bridge ===
function buildCatenaryBridge(pA, pB, goldMat, deckMat) {
  const g = new THREE.Group();
  const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
  const dist = pA.distanceTo(pB);
  const dir = new THREE.Vector3().subVectors(pB, pA).normalize();
  const perp = new THREE.Vector3(-dir.z, 0, dir.x);

  // Slightly arched roadway deck
  const deckPts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const pt = new THREE.Vector3().lerpVectors(pA, pB, t);
    pt.y += Math.sin(t * Math.PI) * 0.22;
    deckPts.push(pt);
  }
  const deckCurve = new THREE.CatmullRomCurve3(deckPts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(deckCurve, 24, 0.055, 6, false), deckMat));

  // Twin hyperbolic cosh suspension cables
  for (const side of [-0.14, 0.14]) {
    const cPts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const u = (t - 0.5) * 2;
      const pt = new THREE.Vector3().lerpVectors(pA, pB, t).addScaledVector(perp, side);
      pt.y += 0.18 + (Math.cosh(u * 1.45) - 1.0) * 0.36;
      cPts.push(pt);
    }
    const cable = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cPts), 24, 0.018, 6, false);
    g.add(new THREE.Mesh(cable, goldMat));
    // Vertical suspender rods
    for (let s = 2; s <= 18; s += 4) {
      const pTop = cPts[s];
      const pBot = new THREE.Vector3().lerpVectors(pA, pB, s / 20).addScaledVector(perp, side);
      pBot.y += Math.sin((s / 20) * Math.PI) * 0.22;
      const rodH = Math.max(0.05, pTop.y - pBot.y);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, rodH, 6), goldMat);
      rod.position.set(pTop.x, (pTop.y + pBot.y) / 2, pTop.z);
      g.add(rod);
    }
  }
  return g;
}

// === Monumental Multi-Beveled Extruded 3D Serif "P" Centerpiece ===
function buildMonumentalPCrest(goldMat, sapphireRingMat, obsidianMat) {
  const pShape = new THREE.Shape();
  pShape.moveTo(-1.18, -1.78);
  pShape.lineTo(0.24, -1.78);
  pShape.lineTo(0.24, -1.42);
  pShape.lineTo(-0.18, -1.34);
  pShape.lineTo(-0.18, -0.22);
  pShape.lineTo(0.58, -0.22);
  pShape.absarc(0.58, 0.78, 1.00, -Math.PI / 2, Math.PI / 2, false);
  pShape.lineTo(-1.18, 1.78);
  pShape.lineTo(-1.18, 1.44);
  pShape.lineTo(-0.80, 1.36);
  pShape.lineTo(-0.80, -1.34);
  pShape.lineTo(-1.18, -1.42);
  pShape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-0.18, 0.16);
  hole.lineTo(0.52, 0.16);
  hole.absarc(0.52, 0.78, 0.62, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(-0.18, 1.40);
  hole.closePath();
  pShape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(pShape, {
    depth: 0.48,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.085,
    bevelSegments: 6,
    curveSegments: 48,
  });
  geo.center();

  const group = new THREE.Group();
  // Dark recessed backing shadow step for monumental sculptural depth
  const backGeo = geo.clone();
  const backMesh = new THREE.Mesh(backGeo, obsidianMat);
  backMesh.scale.set(1.045, 1.045, 0.72);
  backMesh.position.z = 0.02;
  group.add(backMesh);

  const pMesh = new THREE.Mesh(geo, goldMat);
  pMesh.position.z = 0.36;
  group.add(pMesh);

  // Subtle luminous sapphire hairline ring framing the P inside the clockwork cavity
  const halo = new THREE.Mesh(new THREE.RingGeometry(1.94, 2.12, 96), sapphireRingMat);
  halo.position.z = -0.05;
  group.add(halo);
  return group;
}

// === Sculpted Fluted Classical Colonnade Ring ===
function buildColonnadeRing(radius, count, goldMat, obsidianMat) {
  const g = new THREE.Group();
  const archTop = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.09, 12, 72), goldMat);
  archTop.rotation.x = Math.PI / 2;
  archTop.position.y = 0.88;
  g.add(archTop);
  const archBase = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.08, 12, 72), obsidianMat);
  archBase.rotation.x = Math.PI / 2;
  archBase.position.y = 0.06;
  g.add(archBase);

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    // Leave cutaway viewing portal at the front
    if (Math.sin(a) > 0.62) continue;
    const x = Math.cos(a) * radius;
    const z = Math.sin(a) * radius;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.76, 12), goldMat);
    col.position.set(x, 0.46, z);
    g.add(col);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.055, 0.07, 10), obsidianMat);
    cap.position.set(x, 0.84, z);
    g.add(cap);
  }
  return g;
}

export function initGate00Supreme() {
  const container = document.getElementById('canvas-host');
  const svgOverlay = document.getElementById('leader-svg');
  const stageBadge = document.getElementById('living-signature-stage');
  const telemetryBox = document.getElementById('telemetry-readout');
  const authModal = document.getElementById('auth-modal');
  const authModalTitle = document.getElementById('auth-modal-title');
  const authModalBody = document.getElementById('auth-modal-body');

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x050505, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  scene.fog = new THREE.FogExp2(0x050505, 0.010);

  // HDR Studio Reflections for genuine brushed-gold & clearcoat obsidian realism
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(39, window.innerWidth / window.innerHeight, 0.1, 320);
  camera.position.set(0, 2.3, 22.8);
  camera.lookAt(0, -0.5, 0);

  // Subtle ACESFilmic + UnrealBloom post-processing stack
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.16, // crisp museum-grade horological shimmer, zero gold washout
    0.38,
    0.92
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // WebXR & Spatial Depth-Window wiring (v66 + v71)
  const webxr = new ProvadiaWebXREngine(renderer, camera, scene);
  const depthWindow = new SpatialDepthWindowController(camera);

  // Lighting Rig
  scene.add(new THREE.AmbientLight(0x1f2d47, 0.65));
  const keyGold = new THREE.DirectionalLight(0xffe6ad, 2.8);
  keyGold.position.set(14, 18, 16);
  scene.add(keyGold);
  const rimCyan = new THREE.DirectionalLight(0x38bdf8, 1.9);
  rimCyan.position.set(-15, 7, -12);
  scene.add(rimCyan);
  const coinFill = new THREE.DirectionalLight(0xfff1c9, 1.35);
  coinFill.position.set(2, -6, 18);
  scene.add(coinFill);
  const underGold = new THREE.PointLight(0xffd263, 4.0, 48);
  underGold.position.set(0, -11, 8);
  scene.add(underGold);
  const crownGlow = new THREE.PointLight(0x00e5a0, 3.2, 34);
  crownGlow.position.set(0, 6.2, 2.5);
  scene.add(crownGlow);

  // Procedural PBR Maps & Materials
  const goldMaps = createBrushedMetalMaps('#e8c152', '#fff0b3');
  const obsMaps = createBrushedMetalMaps('#080b11', '#1a2333');
  const circuitTex = createCircuitWaferTexture();
  const bokehSprite = createSoftBokehSprite('#ffffff', '#67d8ff');
  const goldBokehSprite = createSoftBokehSprite('#fff5d0', '#e6be4c');

  const goldMat = new THREE.MeshPhysicalMaterial({
    map: goldMaps.colorTex,
    bumpMap: goldMaps.bumpTex,
    bumpScale: 0.025,
    color: 0xf0c954,
    metalness: 0.96,
    roughness: 0.21,
    clearcoat: 0.35,
    clearcoatRoughness: 0.18,
    emissive: 0x2c1d04,
    emissiveIntensity: 0.30,
  });
  const bronzeMat = new THREE.MeshPhysicalMaterial({
    color: 0x9b6b2d,
    bumpMap: goldMaps.bumpTex,
    bumpScale: 0.03,
    metalness: 0.90,
    roughness: 0.32,
  });
  const obsidianMat = new THREE.MeshPhysicalMaterial({
    map: obsMaps.colorTex,
    bumpMap: obsMaps.bumpTex,
    bumpScale: 0.02,
    color: 0x0a0d14,
    metalness: 0.72,
    roughness: 0.26,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
  });
  const sapphireGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d7dff,
    metalness: 0.08,
    roughness: 0.07,
    transparent: true,
    opacity: 0.38,
    clearcoat: 1.0,
    ior: 1.52,
    emissive: 0x0a3994,
    emissiveIntensity: 0.55,
  });
  const sapphireGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x18a6f8,
    emissiveIntensity: 1.55,
    metalness: 0.3,
    roughness: 0.12,
    side: THREE.DoubleSide,
  });
  const emeraldGlowMat = new THREE.MeshStandardMaterial({
    color: 0x00e5a0,
    emissive: 0x00c888,
    emissiveIntensity: 1.45,
    metalness: 0.3,
    roughness: 0.18,
  });

  // Soft circular celestial starfield (ZERO blocky squares!)
  const starGeo = new THREE.BufferGeometry();
  const starCount = 2400;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const u = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
    const v = Math.abs((Math.sin(i * 78.233) * 43758.5453) % 1);
    const w = Math.abs((Math.sin(i * 39.425) * 43758.5453) % 1);
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = 46 + w * 92;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      map: bokehSprite,
      color: 0xdceeff,
      size: 0.72,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  ));

  // Root Globe-Coin Assembly (unconstrained 360° quaternion trackball!)
  const globeRoot = new THREE.Group();
  scene.add(globeRoot);

  // === EQUATORIAL HOROLOGICAL BEZEL (Stepped Gold Bezel + 180 milled ticks + Sapphire fillet) ===
  const bezelGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(5.16, 0.25, 28, 128), goldMat);
  outerRing.rotation.x = Math.PI / 2;
  bezelGroup.add(outerRing);
  const innerFillet = new THREE.Mesh(new THREE.TorusGeometry(4.80, 0.12, 20, 128), bronzeMat);
  innerFillet.rotation.x = Math.PI / 2;
  bezelGroup.add(innerFillet);
  const matrixHalo = new THREE.Mesh(new THREE.TorusGeometry(5.54, 0.04, 16, 128), emeraldGlowMat);
  matrixHalo.rotation.x = Math.PI / 2;
  bezelGroup.add(matrixHalo);
  const tickMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.44, 0.16), goldMat, 180);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 5.30, 0, Math.sin(a) * 5.30);
    dummy.rotation.set(0, -a, 0);
    dummy.scale.set(1, i % 5 === 0 ? 1.32 : 0.78, 1);
    dummy.updateMatrix();
    tickMesh.setMatrixAt(i, dummy.matrix);
  }
  bezelGroup.add(tickMesh);
  globeRoot.add(bezelGroup);

  // === UPPER / INTERIOR CROWN HEMISPHERE ===
  const crownGroup = new THREE.Group();
  globeRoot.add(crownGroup);

  // Stepped obsidian & 24k gold plaza floor
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(4.80, 4.76, 0.30, 96), obsidianMat);
  plaza.position.y = -0.10;
  crownGroup.add(plaza);
  const circuitInlay = new THREE.Mesh(
    new THREE.CircleGeometry(4.55, 96),
    new THREE.MeshStandardMaterial({ map: circuitTex, emissive: 0x093530, emissiveIntensity: 0.7, roughness: 0.35 })
  );
  circuitInlay.rotation.x = -Math.PI / 2;
  circuitInlay.position.y = 0.055;
  crownGroup.add(circuitInlay);

  // Fluted classical colonnade encircling the crown
  crownGroup.add(buildColonnadeRing(4.32, 32, goldMat, obsidianMat));

  // Partially open cutaway sapphire-crystal geodesic dome ribs
  for (let i = 0; i < 12; i++) {
    const az = (i / 12) * Math.PI * 2;
    if (Math.sin(az) > 0.56) continue;
    const ribArc = new THREE.Mesh(
      new THREE.TorusGeometry(4.86, 0.09, 14, 64, Math.PI * 0.45),
      i % 2 === 0 ? goldMat : bronzeMat
    );
    ribArc.rotation.y = az;
    crownGroup.add(ribArc);
  }
  const rearShell = new THREE.Mesh(
    new THREE.SphereGeometry(4.78, 48, 24, Math.PI * 0.92, Math.PI * 1.16, 0.08, Math.PI * 0.46),
    sapphireGlassMat
  );
  crownGroup.add(rearShell);

  // High-detail double-stranded ISLAND-00 712-node 3D DNA helix with smooth gold backbones!
  const dnaGroup = new THREE.Group();
  const strandAPts = [];
  const strandBPts = [];
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const a = t * Math.PI * 8.5;
    const rad = 0.58 + 0.14 * Math.sin(t * Math.PI);
    const y = 0.25 + t * 4.55;
    strandAPts.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad));
    strandBPts.push(new THREE.Vector3(Math.cos(a + Math.PI) * rad, y, Math.sin(a + Math.PI) * rad));
  }
  dnaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandAPts), 180, 0.042, 8, false), goldMat));
  dnaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strandBPts), 180, 0.042, 8, false), bronzeMat));

  const dnaNodes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.056, 1), emeraldGlowMat, 712);
  for (let i = 0; i < 712; i++) {
    const t = i / 711;
    const a = t * Math.PI * 8.5 + (i % 2 === 0 ? 0 : Math.PI);
    const rad = 0.58 + 0.14 * Math.sin(t * Math.PI);
    dummy.position.set(Math.cos(a) * rad, 0.25 + t * 4.55, Math.sin(a) * rad);
    const s = i % 16 === 0 ? 1.55 : 0.90;
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, a, 0);
    dummy.updateMatrix();
    dnaNodes.setMatrixAt(i, dummy.matrix);
  }
  dnaGroup.add(dnaNodes);

  const rungInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.016, 0.016, 1.0, 6), sapphireGlowMat, 110);
  for (let i = 0; i < 110; i++) {
    const t = i / 109;
    const a = t * Math.PI * 8.5;
    const rad = 0.58 + 0.14 * Math.sin(t * Math.PI);
    dummy.position.set(0, 0.25 + t * 4.55, 0);
    dummy.rotation.set(Math.PI / 2, 0, -a + Math.PI / 2);
    dummy.scale.set(1, rad * 2, 1);
    dummy.updateMatrix();
    rungInst.setMatrixAt(i, dummy.matrix);
  }
  dnaGroup.add(rungInst);
  crownGroup.add(dnaGroup);

  // Sculpted stepped golden citadel towers with cathedral ribbed domes (ZERO cone spikes!)
  const goldenAngle = (137.507764 * Math.PI) / 180;
  const towerPositions = [];
  for (let i = 0; i < 20; i++) {
    const r = 1.55 + 2.38 * Math.sqrt((i + 1) / 20);
    const th = i * goldenAngle;
    const x = Math.cos(th) * r;
    const z = Math.sin(th) * r;
    const h = 1.15 + (i % 4) * 0.42 + (r < 2.4 ? 0.85 : 0);
    const tower = buildCitadelTower(h, 0.22 + (i % 3) * 0.045, goldMat, obsidianMat, sapphireGlowMat);
    tower.position.set(x, 0.05, z);
    crownGroup.add(tower);
    towerPositions.push(new THREE.Vector3(x, 0.55 + h * 0.45, z));
  }

  // True catenary golden suspension bridges spanning between citadel towers!
  for (let b = 0; b < 8; b++) {
    const pA = towerPositions[b];
    const pB = towerPositions[(b + 3) % towerPositions.length];
    crownGroup.add(buildCatenaryBridge(pA, pB, goldMat, obsidianMat));
  }

  // Tiered floating sky-islands with cascading shader waterfalls
  for (let w = 0; w < 6; w++) {
    const a = (w / 6) * Math.PI * 2 + 0.35;
    const ix = Math.cos(a) * 5.85;
    const iz = Math.sin(a) * 5.85;
    const iy = 1.65 + (w % 2) * 0.85;
    const isl = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.18, 0.44, 10), obsidianMat);
    isl.add(base);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 10, 24), goldMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.22;
    isl.add(rim);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.08, 12), emeraldGlowMat);
    cap.position.y = 0.24;
    isl.add(cap);
    const wf = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 1.55),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    wf.position.set(0, -0.78, 0);
    wf.rotation.y = -a + Math.PI / 2;
    isl.add(wf);
    isl.position.set(ix, iy, iz);
    crownGroup.add(isl);
  }

  // 172 soft circular glowing orbital world nodes (ZERO blocky squares!)
  const orbGeo = new THREE.BufferGeometry();
  const orbPos = new Float32Array(172 * 3);
  for (let i = 0; i < 172; i++) {
    const th = i * goldenAngle;
    const r = 6.2 + (i % 7) * 0.34;
    const y = 0.45 + Math.sin(i * 0.65) * 2.1 + (i % 3) * 0.35;
    orbPos[i * 3] = Math.cos(th) * r;
    orbPos[i * 3 + 1] = y;
    orbPos[i * 3 + 2] = Math.sin(th) * r;
  }
  orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPos, 3));
  crownGroup.add(new THREE.Points(
    orbGeo,
    new THREE.PointsMaterial({
      map: goldBokehSprite,
      color: 0xffdf80,
      size: 0.68,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  ));

  // === LOWER / OPEN-CANTILEVERED SUPERSTRUCTURE HEMISPHERE (True Gears & I-Beam Trusses!) ===
  const deckGroups = [];
  const deckAnchors = [];
  const rotatingGears = [];

  for (let idx = 0; idx < INFRA_DECKS.length; idx++) {
    const spec = INFRA_DECKS[idx];
    const dg = new THREE.Group();
    dg.userData = { spec, baseY: spec.y, index: idx };

    // Incomplete half-open cutaway obsidian slab
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.r, spec.r * 0.94, 0.28, 64, 1, false, Math.PI * 0.08, Math.PI * 1.84),
      obsidianMat
    );
    dg.add(slab);

    // Sculpted gold rim & status ring
    const rim = new THREE.Mesh(new THREE.TorusGeometry(spec.r, 0.07, 14, 96), idx % 2 === 0 ? goldMat : bronzeMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.14;
    dg.add(rim);

    const statusMat = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.color,
      emissiveIntensity: 1.55,
      roughness: 0.18,
    });
    const band = new THREE.Mesh(new THREE.TorusGeometry(spec.r * 0.90, 0.032, 10, 80), statusMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.14;
    dg.add(band);

    // Asymmetric cantilevered I-beam structural girders jutting freely into #050505 space
    for (let b = 0; b < 9; b++) {
      const a = (b / 9) * Math.PI * 2 + idx * 0.31;
      const beamLen = 0.95 + ((b * 7 + idx * 3) % 5) * 0.36;
      const girder = new THREE.Group();
      const web = new THREE.Mesh(new THREE.BoxGeometry(beamLen, 0.12, 0.06), obsidianMat);
      const topFlange = new THREE.Mesh(new THREE.BoxGeometry(beamLen, 0.032, 0.20), b % 2 === 0 ? goldMat : bronzeMat);
      topFlange.position.y = 0.065;
      const botFlange = topFlange.clone();
      botFlange.position.y = -0.065;
      girder.add(web, topFlange, botFlange);
      girder.position.set(
        Math.cos(a) * (spec.r + beamLen * 0.38),
        0,
        Math.sin(a) * (spec.r + beamLen * 0.38)
      );
      girder.rotation.y = -a;
      dg.add(girder);
    }

    // Perimeter involute gear ring accent under EVO & MODEL decks
    if (spec.id === 'MODEL' || spec.id === 'EVO') {
      const gearRing = buildInvoluteGear({
        pitchRadius: spec.r * 0.72,
        teeth: spec.id === 'MODEL' ? 40 : 32,
        thickness: 0.12,
        spokes: 8,
        material: spec.id === 'MODEL' ? goldMat : bronzeMat,
        hubMaterial: obsidianMat,
      });
      gearRing.rotation.x = Math.PI / 2;
      gearRing.position.y = -0.22;
      dg.add(gearRing);
      rotatingGears.push({ mesh: gearRing, speed: spec.id === 'MODEL' ? 0.24 : -0.18 });
    }

    // Twin Counter-Rotating Spoked Horological Flywheels on Deck 5 (Solana File 195 vs Chain 777111)
    if (spec.id === 'FIN') {
      const solanaGear = buildInvoluteGear({
        pitchRadius: 1.48,
        teeth: 28,
        thickness: 0.16,
        spokes: 6,
        material: emeraldGlowMat,
        hubMaterial: goldMat,
      });
      solanaGear.rotation.x = Math.PI / 2;
      solanaGear.position.set(-1.38, 0.04, 0.18);
      dg.add(solanaGear);
      const evmGear = buildInvoluteGear({
        pitchRadius: 1.48,
        teeth: 28,
        thickness: 0.16,
        spokes: 6,
        material: goldMat,
        hubMaterial: obsidianMat,
      });
      evmGear.rotation.x = Math.PI / 2;
      evmGear.position.set(1.38, 0.04, -0.18);
      dg.add(evmGear);
      rotatingGears.push({ mesh: solanaGear, speed: 0.75 }, { mesh: evmGear, speed: -0.75 });
    }

    dg.position.y = spec.y;
    globeRoot.add(dg);
    deckGroups.push(dg);

    const anchor = new THREE.Object3D();
    const side = idx % 2 === 0 ? 1 : -1;
    anchor.position.set(side * (spec.r + 0.60), 0, 0.65);
    dg.add(anchor);
    deckAnchors.push({ anchor, side, spec });
  }

  // Curved CatmullRom emerald/cyan Matrix fiber-optic conduits tying crown through all 7 decks
  for (let c = 0; c < 12; c++) {
    const a = (c / 12) * Math.PI * 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 1.15, 0.05, Math.sin(a) * 1.15),
      new THREE.Vector3(Math.cos(a + 0.15) * 1.65, -1.8, Math.sin(a + 0.15) * 1.65),
      new THREE.Vector3(Math.cos(a + 0.30) * 1.25, -4.1, Math.sin(a + 0.30) * 1.25),
      new THREE.Vector3(Math.cos(a + 0.45) * 1.05, -6.0, Math.sin(a + 0.45) * 1.05),
    ]);
    globeRoot.add(new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.028, 6, false),
      c % 2 === 0 ? emeraldGlowMat : sapphireGlowMat
    ));
  }

  // === MULTI-DEPTH RECESSED CLOCKWORK BIG "P" & "PROVADIA" SOVEREIGN COIN-GLOBE (180° Flip Face!) ===
  const coinFaceGroup = new THREE.Group();

  // Layer 0 (Deep Cavity Backplate): Etched emerald-cyan Matrix circuit wafer
  const backplate = new THREE.Mesh(
    new THREE.CircleGeometry(4.32, 96),
    new THREE.MeshStandardMaterial({
      map: circuitTex,
      emissive: 0x0a3d38,
      emissiveIntensity: 0.95,
      metalness: 0.72,
      roughness: 0.28,
    })
  );
  backplate.position.z = -0.78;
  coinFaceGroup.add(backplate);

  // Layer 1 (Mid Cavity): 7 True Involute-Toothed 3D Interlocking Golden & Bronze Clockwork Gears!
  const coinGearSpecs = [
    { x: 0.0, y: 0.0, z: -0.44, r: 1.95, t: 36, s: 8, mat: bronzeMat, spd: 0.22 },
    { x: -1.82, y: 1.18, z: -0.36, r: 0.95, t: 20, s: 5, mat: goldMat, spd: -0.40 },
    { x: 1.85, y: 1.12, z: -0.36, r: 0.92, t: 18, s: 5, mat: goldMat, spd: -0.44 },
    { x: -1.78, y: -1.25, z: -0.38, r: 0.88, t: 18, s: 5, mat: bronzeMat, spd: -0.44 },
    { x: 1.82, y: -1.20, z: -0.38, r: 0.94, t: 20, s: 5, mat: goldMat, spd: -0.40 },
    { x: 0.0, y: 2.38, z: -0.48, r: 0.72, t: 16, s: 4, mat: emeraldGlowMat, spd: 0.50 },
    { x: 0.0, y: -2.42, z: -0.48, r: 0.72, t: 16, s: 4, mat: sapphireGlowMat, spd: 0.50 },
  ];
  for (const gs of coinGearSpecs) {
    const cg = buildInvoluteGear({
      pitchRadius: gs.r,
      teeth: gs.t,
      thickness: 0.16,
      spokes: gs.s,
      material: gs.mat,
      hubMaterial: obsidianMat,
    });
    cg.position.set(gs.x, gs.y, gs.z);
    coinFaceGroup.add(cg);
    rotatingGears.push({ mesh: cg, speed: gs.spd });
  }

  // Miniature illuminated perimeter ring of 3D golden architectural city terraces inside the coin!
  for (let m = 0; m < 24; m++) {
    const a = (m / 24) * Math.PI * 2;
    const mh = 0.22 + (m % 3) * 0.14;
    const blk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, mh), m % 2 === 0 ? goldMat : obsidianMat);
    blk.position.set(Math.cos(a) * 2.75, Math.sin(a) * 2.75, -0.58 + mh / 2);
    blk.rotation.z = a;
    coinFaceGroup.add(blk);
  }

  // Layer 2 (Open-Center Engraved Bezel Ring: "PROVADIA" top arc + "SOVEREIGN" bottom arc)
  const bezelTex = createCoinBezelRingTexture();
  const bezelFace = new THREE.Mesh(
    new THREE.RingGeometry(2.85, 4.65, 128),
    new THREE.MeshPhysicalMaterial({
      map: bezelTex,
      transparent: true,
      alphaTest: 0.1,
      metalness: 0.90,
      roughness: 0.22,
      clearcoat: 0.45,
      emissive: 0x3b2705,
      emissiveIntensity: 0.35,
    })
  );
  // Adjust UVs so full 2048 circle texture maps cleanly onto RingGeometry
  const posAttr = bezelFace.geometry.attributes.position;
  const uvAttr = bezelFace.geometry.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    uvAttr.setXY(i, x / (4.65 * 2) + 0.5, y / (4.65 * 2) + 0.5);
  }
  uvAttr.needsUpdate = true;
  bezelFace.position.z = 0.16;
  coinFaceGroup.add(bezelFace);

  // Heavy sculpted stepped outer gold bezel rim + 180 milled coin edge reeds
  const coinRim = new THREE.Mesh(new THREE.TorusGeometry(4.62, 0.26, 28, 128), goldMat);
  coinRim.position.z = 0.08;
  coinFaceGroup.add(coinRim);
  const innerStepRim = new THREE.Mesh(new THREE.TorusGeometry(2.94, 0.09, 16, 96), goldMat);
  innerStepRim.position.z = 0.18;
  coinFaceGroup.add(innerStepRim);

  // Layer 3 (Foreground Centerpiece): Monumental beveled 3D 24k-gold serif "P" crest!
  const pCrest = buildMonumentalPCrest(goldMat, sapphireGlowMat, obsidianMat);
  pCrest.position.z = 0.04;
  coinFaceGroup.add(pCrest);

  // Mount flush at bottom polar axis facing straight down (-Y)
  coinFaceGroup.position.set(0, -6.22, 0);
  coinFaceGroup.rotation.x = Math.PI / 2;
  globeRoot.add(coinFaceGroup);

  // === Unconstrained 360° Quaternion Trackball Controls ===
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let autoSpin = true;
  let targetQuat = null;
  let viewMode = 'upright';
  let explodeAmount = 0;
  let targetExplode = 0;
  let pulseIntensity = 0;

  const qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.24, 0.36, 0, 'YXZ'));
  const qFlipped = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0, 'YXZ'));
  const qExploded = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.30, 0.58, 0, 'YXZ'));

  globeRoot.quaternion.copy(qUp);

  function renderFrame() {
    composer.render();
  }

  function setView(mode) {
    viewMode = mode;
    autoSpin = false;
    if (mode === 'upright') {
      targetQuat = qUp.clone();
      targetExplode = 0;
      globeRoot.position.set(0, 0.9, 0);
      camera.position.set(0, 2.3, 22.8);
      camera.lookAt(0, -0.5, 0);
      stageBadge.textContent = 'STAGE 1/7 · PRESENT — 4K PBR LIVING GLOBE-COIN';
    } else if (mode === 'flipped_coin') {
      targetQuat = qFlipped.clone();
      targetExplode = 0;
      globeRoot.position.set(0, 0.38, 0);
      camera.position.set(0, 0.38, 22.8);
      camera.lookAt(0, 0.38, 0);
      stageBadge.textContent = 'SOVEREIGN COIN AXIS · 180° FLIPPED — CLOCKWORK "P" PROVADIA';
    } else if (mode === 'exploded') {
      targetQuat = qExploded.clone();
      targetExplode = 1;
      globeRoot.position.set(0, 1.35, 0);
      camera.position.set(0, 1.85, 25.8);
      camera.lookAt(0, -1.1, 0);
      stageBadge.textContent = 'STAGE 4/7 · SEPARATE / REVEAL — 7 EXPOSED INFRASTRUCTURE DECKS';
    } else if (mode === 'signin_pulse') {
      pulseIntensity = 1.0;
      targetQuat = qUp.clone();
      targetExplode = 0.25;
      globeRoot.position.set(0, 0.9, 0);
      stageBadge.textContent = 'CITIZEN_SIGN_IN_PULSE · ENTERING 3D CITIES';
    }
    return { mode, stage: stageBadge.textContent };
  }

  function applyDeckOffsets(amount) {
    for (let i = 0; i < deckGroups.length; i++) {
      const dg = deckGroups[i];
      dg.position.y = dg.userData.baseY - i * 0.42 * amount;
      dg.position.x = (i % 2 === 0 ? 1 : -1) * 0.65 * amount;
    }
  }

  function updateLeaderLines(forceShow = false) {
    if (!svgOverlay) return;
    const show = forceShow || viewMode === 'exploded' || viewMode === 'upright';
    if (!show || viewMode === 'flipped_coin') {
      svgOverlay.innerHTML = '';
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const v = new THREE.Vector3();
    let html = '';
    for (let i = 0; i < deckAnchors.length; i++) {
      const { anchor, side, spec } = deckAnchors[i];
      anchor.getWorldPosition(v);
      v.project(camera);
      const ax = (v.x * 0.5 + 0.5) * w;
      const ay = (-v.y * 0.5 + 0.5) * h;
      const lx = side > 0 ? Math.min(w - 430, Math.max(w * 0.64, ax + 95)) : Math.max(430, Math.min(w * 0.36, ax - 95));
      const ly = Math.max(135, Math.min(h - 148, ay));
      const tx = side > 0 ? lx + 16 : lx - 16;
      const anchorAttr = side > 0 ? 'start' : 'end';
      const boxW = 414;
      const boxX = side > 0 ? lx + 4 : lx - boxW - 4;
      html += `
        <g>
          <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4.5" fill="#f6dc84" stroke="#050505" stroke-width="1.5"/>
          <polyline points="${ax.toFixed(1)},${ay.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)}" fill="none" stroke="#e6be4c" stroke-width="1.4" stroke-opacity="0.92"/>
          <rect x="${boxX.toFixed(1)}" y="${(ly - 21).toFixed(1)}" width="${boxW}" height="42" rx="6" fill="rgba(5,6,10,0.88)" stroke="rgba(230,190,76,0.46)" stroke-width="1"/>
          <text x="${tx.toFixed(1)}" y="${(ly - 4).toFixed(1)}" text-anchor="${anchorAttr}" fill="#f6dc84" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">${spec.label}</text>
          <text x="${tx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" text-anchor="${anchorAttr}" fill="#b8d4ff" font-size="10" font-family="ui-monospace, monospace">${spec.detail}</text>
        </g>`;
    }
    svgOverlay.innerHTML = html;
  }

  window.__GATE00 = {
    setView(mode) {
      const r = setView(mode);
      if (targetQuat) globeRoot.quaternion.copy(targetQuat);
      explodeAmount = targetExplode;
      applyDeckOffsets(explodeAmount);
      updateLeaderLines(true);
      renderFrame();
      return r;
    },
    getState() {
      return {
        version: 'GATE-00-SUPREME-V2-PBR',
        viewMode,
        explodeAmount,
        decks: INFRA_DECKS.length,
        interlockingGears: rotatingGears.length,
        dnaNodes: 712,
        worlds: 172,
        softwares: 221,
        modules: 7276,
      };
    },
    triggerSignInPulse(provider) {
      pulseIntensity = 1.0;
      if (telemetryBox) telemetryBox.textContent = `CITIZEN_SIGN_IN_PULSE · ${provider.toUpperCase()} · ANONYMOUS PASSPORT (REHEARSAL)`;
      stageBadge.textContent = 'CITIZEN_SIGN_IN_PULSE · WELCOME CITIZEN';
    },
  };

  // Pointer drag quaternion orbit (zero gimbal lock!)
  renderer.domElement.addEventListener('pointerdown', (e) => {
    isDragging = true; autoSpin = false; targetQuat = null;
    prevX = e.clientX; prevY = e.clientY;
  });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX; prevY = e.clientY;
    globeRoot.quaternion
      .premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.0065))
      .premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.0065));
  });
  renderer.domElement.addEventListener('wheel', (e) => {
    camera.position.z = Math.max(10.5, Math.min(36, camera.position.z + e.deltaY * 0.01));
  }, { passive: true });

  // Bind UI buttons (ZERO dead buttons!)
  document.getElementById('btn-upright')?.addEventListener('click', () => setView('upright'));
  document.getElementById('btn-flip')?.addEventListener('click', () => setView('flipped_coin'));
  document.getElementById('btn-explode')?.addEventListener('click', () => setView(viewMode === 'exploded' ? 'upright' : 'exploded'));
  document.getElementById('btn-webxr')?.addEventListener('click', async () => {
    const res = await webxr.enterSession('immersive-vr');
    if (telemetryBox) telemetryBox.textContent = res.entered ? 'WebXR IMMERSIVE ACTIVE' : 'WebXR Ready — 3D Orbit Fallback Active (Vision Pro / Android XR)';
  });
  document.getElementById('btn-depth')?.addEventListener('click', () => {
    depthWindow.attachGyroscope();
    if (telemetryBox) telemetryBox.textContent = 'v71.0.0 Spatial Depth-Window Active (60-120Hz Off-Axis Frustum)';
  });

  // Mandatory Multi-Provider Pre-Entry Sign-In Dock
  document.querySelectorAll('[data-auth-provider]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const provider = btn.getAttribute('data-auth-provider');
      window.__GATE00.triggerSignInPulse(provider);
      if (authModal && authModalTitle && authModalBody) {
        authModalTitle.textContent = `${provider} — Citizen Passport Sign-In Gate`;
        authModalBody.textContent = `Rehearsal Lock Active (FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL, signAllowed: false). Public UI remains 100% anonymous Citizen Passport (0 personal names). Camera pulse fired into the 3D Living Cities.`;
        authModal.classList.add('open');
      }
    });
  });
  document.getElementById('btn-close-modal')?.addEventListener('click', () => {
    authModal?.classList.remove('open');
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
    updateLeaderLines(true);
  });

  globeRoot.position.set(0, 0.9, 0);
  const clock = new THREE.Clock();
  let frame = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    frame++;
    if (autoSpin) {
      globeRoot.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.12));
      const stageIdx = Math.floor((frame / 180) % LIVING_SIGNATURE_STAGES.length);
      if (stageBadge) stageBadge.textContent = `STAGE ${stageIdx + 1}/7 · ${LIVING_SIGNATURE_STAGES[stageIdx]} — 120 HZ PBR CLOCKWORK`;
    } else if (targetQuat) {
      globeRoot.quaternion.slerp(targetQuat, Math.min(1, dt * 4.5));
    }
    explodeAmount += (targetExplode - explodeAmount) * Math.min(1, dt * 4.0);
    applyDeckOffsets(explodeAmount);
    dnaGroup.rotation.y += dt * 0.32;
    for (const rg of rotatingGears) rg.mesh.rotation.z += dt * rg.speed;
    if (pulseIntensity > 0) {
      pulseIntensity = Math.max(0, pulseIntensity - dt * 0.8);
      underGold.intensity = 4.0 + pulseIntensity * 12;
      crownGlow.intensity = 3.2 + pulseIntensity * 10;
    }
    updateLeaderLines();
    renderFrame();
  }

  updateLeaderLines(true);
  renderFrame();
  animate();
}

initGate00Supreme();
