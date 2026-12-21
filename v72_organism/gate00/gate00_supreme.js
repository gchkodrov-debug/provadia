// GATE-00 SUPREME — One-of-a-Kind 360° Incomplete-Sphere Living PROVADIA Globe-Coin
// Pure #050505 Obsidian, Brushed 24k-Varna-Gold, Ancient Bronze, Sapphire Crystal, Emerald/Cyan Matrix Light
// 100% original luxury horological civilization geometry | Local Three.js | 0 external CDNs
// A PROVADIA Production.

import * as THREE from '../../three/build/three.module.js';
import { ProvadiaWebXREngine } from '../xr/webxr_walk_inside_v66.js';
import { SpatialDepthWindowController } from '../spatial/spatial_depth_window_v71.js';

const DALLAS_STAGES = [
  'PRESENT',
  'AWAKEN',
  'SEPARATE',
  'REVEAL',
  'EXPLAIN',
  'DEMONSTRATE',
  'REASSEMBLE',
];

const INFRA_DECKS = [
  { id: 'EVO', label: 'EVOLUTION 5-STAGE FACTORY', detail: 'architecture · civilization · app_factory · autoSproutVein', y: -1.15, r: 4.55, color: 0x00e5a0 },
  { id: 'MODEL', label: 'v72.0.0 MODEL + MAGNITUDE', detail: '221 Softwares · 7,276 Deterministic Modules · Apache-2.0 MoE', y: -2.05, r: 4.15, color: 0xd4af37 },
  { id: 'COCO', label: 'PROACTIVE COCO + 238 W15 AGENTS', detail: 'Apache-2.0 Observer · Coco-Voice MIT · #001 Solnik MCR-0150', y: -2.90, r: 3.72, color: 0x22d3ee },
  { id: 'COMP', label: 'FILE 298 OFFLINE LINUX COMPUTER', detail: '35/35 Bounded Workbench · 0 Cloud Egress', y: -3.72, r: 3.28, color: 0x3b82f6 },
  { id: 'FIN', label: 'AIR-GAPPED TWIN FLYWHEELS', detail: 'Solana PROVADIA Coin (6-dec BigInt) ‖ Chain 777111 (22 Contracts)', y: -4.50, r: 2.84, color: 0xf0c954 },
  { id: 'MAT', label: '101-SHARD WSS MATRIX CONDUITS', detail: '172 Interconnected Worlds · 3 Dimensions · Live Presence Bus', y: -5.22, r: 2.38, color: 0x00e5a0 },
  { id: 'DOORS', label: '5 NATIVE DEVICE DOCKING BAYS', detail: 'Win · macOS · iOS · Android · Linux · 25/25 SHA-256', y: -5.90, r: 1.92, color: 0x60a5fa },
];

function createCoinEngravingTextures() {
  const size = 2048;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Deep obsidian brushed metal background
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.1, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, '#0a0906');
  grad.addColorStop(0.55, '#120f08');
  grad.addColorStop(0.76, '#2a200d');
  grad.addColorStop(0.84, '#d4af37');
  grad.addColorStop(0.89, '#8b6914');
  grad.addColorStop(0.95, '#f2d375');
  grad.addColorStop(1, '#5a430a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric lathe grooves
  ctx.strokeStyle = 'rgba(242, 211, 117, 0.18)';
  ctx.lineWidth = 2;
  for (let r = 180; r < 980; r += 26) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer engraved rim ticks
  ctx.save();
  ctx.translate(size / 2, size / 2);
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    ctx.rotate(Math.PI * 2 / 120);
    ctx.fillStyle = i % 5 === 0 ? '#fff0b8' : '#a88322';
    ctx.fillRect(-3, -975, 6, i % 5 === 0 ? 34 : 18);
  }
  ctx.restore();

  // Inner Sapphire & Gold ring accents
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 625, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#f5d76e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 650, 0, Math.PI * 2);
  ctx.stroke();

  // Curved high-relief "PROVADIA" engraving around the upper and lower coin rim
  function drawArcText(text, radius, startAngle, step, flip = false) {
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.font = '900 132px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const total = (text.length - 1) * step;
    for (let i = 0; i < text.length; i++) {
      const angle = startAngle - total / 2 + i * step;
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(0, flip ? radius : -radius);
      if (flip) ctx.rotate(Math.PI);
      // Deep drop shadow for high-relief engraving
      ctx.fillStyle = '#050402';
      ctx.fillText(text[i], 5, 6);
      ctx.strokeStyle = '#fff5cc';
      ctx.lineWidth = 4;
      ctx.strokeText(text[i], 0, 0);
      ctx.fillStyle = '#f4d06f';
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  drawArcText('PROVADIA', 775, 0, 0.195, false);
  // Bottom arc: upright left-to-right (no Math.PI flip needed!)
  (function drawBottomArcText(text, radius, step) {
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.font = '900 120px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const total = (text.length - 1) * step;
    for (let i = 0; i < text.length; i++) {
      const angle = total / 2 - i * step;
      ctx.save();
      ctx.rotate(angle);
      ctx.translate(0, radius);
      ctx.fillStyle = '#050402';
      ctx.fillText(text[i], 5, 6);
      ctx.strokeStyle = '#fff5cc';
      ctx.lineWidth = 4;
      ctx.strokeText(text[i], 0, 0);
      ctx.fillStyle = '#f4d06f';
      ctx.fillText(text[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  })('SOVEREIGN', 795, 0.175);

  // Subtle side stars
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.fillStyle = '#ffe599';
  ctx.font = 'bold 74px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', -775, 0);
  ctx.fillText('✦', 775, 0);
  ctx.restore();

  const colorTex = new THREE.CanvasTexture(c);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;

  // Bump map
  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bctx = bump.getContext('2d');
  bctx.drawImage(c, 0, 0);
  const bumpTex = new THREE.CanvasTexture(bump);
  return { colorTex, bumpTex };
}

function buildMonumentalPCrest(goldMat, sapphireMat) {
  // Sculpted 3D extruded "P" crest on Sovereign Coin Axis
  const pShape = new THREE.Shape();
  // Outer profile of monumental serif "P"
  pShape.moveTo(-1.15, -1.75);
  pShape.lineTo(0.20, -1.75);
  pShape.lineTo(0.20, -1.42);
  pShape.lineTo(-0.22, -1.36);
  pShape.lineTo(-0.22, -0.22);
  pShape.lineTo(0.55, -0.22);
  pShape.absarc(0.55, 0.76, 0.98, -Math.PI / 2, Math.PI / 2, false);
  pShape.lineTo(-1.15, 1.74);
  pShape.lineTo(-1.15, 1.42);
  pShape.lineTo(-0.78, 1.35);
  pShape.lineTo(-0.78, -1.36);
  pShape.lineTo(-1.15, -1.42);
  pShape.closePath();

  // Inner counter hole of "P"
  const hole = new THREE.Path();
  hole.moveTo(-0.22, 0.16);
  hole.lineTo(0.48, 0.16);
  hole.absarc(0.48, 0.76, 0.60, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(-0.22, 1.36);
  hole.closePath();
  pShape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(pShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.10,
    bevelSize: 0.07,
    bevelSegments: 5,
    curveSegments: 36,
  });
  geo.center();

  const group = new THREE.Group();
  const pMesh = new THREE.Mesh(geo, goldMat);
  pMesh.position.z = 0.25;
  group.add(pMesh);

  // Inner glowing sapphire halo behind the "P"
  const coreDisc = new THREE.Mesh(
    new THREE.RingGeometry(1.75, 2.02, 72),
    sapphireMat
  );
  coreDisc.position.z = 0.06;
  group.add(coreDisc);
  return group;
}

export function initGate00Supreme() {
  const container = document.getElementById('canvas-host');
  const svgOverlay = document.getElementById('leader-svg');
  const stageBadge = document.getElementById('dallas-stage');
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
  renderer.toneMappingExposure = 1.28;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050505, 0.011);

  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 300);
  camera.position.set(0, 2.1, 18.8);
  camera.lookAt(0, -0.8, 0);

  // WebXR & Spatial Depth-Window wiring (v66 + v71)
  const webxr = new ProvadiaWebXREngine(renderer, camera, scene);
  const depthWindow = new SpatialDepthWindowController(camera);

  // Lighting — Luxury Obsidian + 24K Gold studio illumination
  scene.add(new THREE.AmbientLight(0x283552, 0.72));
  const keyGold = new THREE.DirectionalLight(0xffe0a0, 3.2);
  keyGold.position.set(12, 16, 14);
  scene.add(keyGold);
  const rimCyan = new THREE.DirectionalLight(0x38bdf8, 2.1);
  rimCyan.position.set(-14, 6, -12);
  scene.add(rimCyan);
  const underGold = new THREE.PointLight(0xffd36b, 4.5, 45);
  underGold.position.set(0, -11, 8);
  scene.add(underGold);
  const crownGlow = new THREE.PointLight(0x00e5a0, 3.2, 32);
  crownGlow.position.set(0, 6.2, 2.5);
  scene.add(crownGlow);
  const frontCoinLight = new THREE.DirectionalLight(0xfff1c9, 2.4);
  frontCoinLight.position.set(0, -8, 16);
  scene.add(frontCoinLight);

  // Shared PBR Materials
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e14,
    metalness: 0.78,
    roughness: 0.24,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6be4c,
    metalness: 0.94,
    roughness: 0.19,
    emissive: 0x3b2705,
    emissiveIntensity: 0.42,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x8f6229,
    metalness: 0.88,
    roughness: 0.30,
  });
  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d7dff,
    metalness: 0.15,
    roughness: 0.08,
    transparent: true,
    opacity: 0.48,
    emissive: 0x0b3b96,
    emissiveIntensity: 0.65,
  });
  const sapphireSolidMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.4,
    metalness: 0.3,
    roughness: 0.15,
    side: THREE.DoubleSide,
  });
  const emeraldMat = new THREE.MeshStandardMaterial({
    color: 0x00e5a0,
    emissive: 0x00c888,
    emissiveIntensity: 1.35,
    metalness: 0.35,
    roughness: 0.22,
  });

  // Starlit celestial obsidian void
  const starGeo = new THREE.BufferGeometry();
  const starCount = 2600;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const u = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const v = (Math.sin(i * 78.233) * 43758.5453) % 1;
    const w = (Math.sin(i * 39.425) * 43758.5453) % 1;
    const theta = Math.abs(u) * Math.PI * 2;
    const phi = Math.acos(2 * Math.abs(v) - 1);
    const r = 46 + Math.abs(w) * 90;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xe6f0ff, size: 0.22, transparent: true, opacity: 0.78 })
  );
  scene.add(starField);

  // Root Globe-Coin Assembly (unconstrained 360° quaternion trackball!)
  const globeRoot = new THREE.Group();
  scene.add(globeRoot);

  // === EQUATORIAL HOROLOGICAL BEZEL (24k Gold Coin Rim + 120 milled ticks) ===
  const bezelGroup = new THREE.Group();
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(5.15, 0.24, 24, 128), goldMat);
  outerRing.rotation.x = Math.PI / 2;
  bezelGroup.add(outerRing);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(4.82, 0.10, 16, 128), bronzeMat);
  innerRing.rotation.x = Math.PI / 2;
  bezelGroup.add(innerRing);
  const matrixHalo = new THREE.Mesh(new THREE.TorusGeometry(5.52, 0.045, 12, 128), emeraldMat);
  matrixHalo.rotation.x = Math.PI / 2;
  bezelGroup.add(matrixHalo);

  // Milled horological rim teeth
  const toothGeo = new THREE.BoxGeometry(0.11, 0.42, 0.20);
  const teethMesh = new THREE.InstancedMesh(toothGeo, goldMat, 120);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 5.26, 0, Math.sin(a) * 5.26);
    dummy.rotation.set(0, -a, 0);
    dummy.scale.set(1, i % 5 === 0 ? 1.35 : 0.85, 1);
    dummy.updateMatrix();
    teethMesh.setMatrixAt(i, dummy.matrix);
  }
  bezelGroup.add(teethMesh);
  globeRoot.add(bezelGroup);

  // === UPPER / INTERIOR CROWN HEMISPHERE (3D Cities + ISLAND-00 712-node DNA + Sky-Islands) ===
  const crownGroup = new THREE.Group();
  globeRoot.add(crownGroup);

  // Obsidian & Sapphire main terraced plaza floor at y = 0
  const mainPlaza = new THREE.Mesh(new THREE.CylinderGeometry(4.78, 4.78, 0.26, 96), obsidianMat);
  mainPlaza.position.y = -0.10;
  crownGroup.add(mainPlaza);

  const plazaGoldTrim = new THREE.Mesh(new THREE.RingGeometry(4.15, 4.65, 96), goldMat);
  plazaGoldTrim.rotation.x = -Math.PI / 2;
  plazaGoldTrim.position.y = 0.045;
  crownGroup.add(plazaGoldTrim);

  // Incomplete half-open Sapphire Crystal Sky-Dome Ribs (dramatic open cutaway!)
  for (let i = 0; i < 10; i++) {
    const az = (i / 10) * Math.PI * 2;
    // Leave front sector intentionally open to expose interior 3D cities
    if (Math.sin(az) > 0.55) continue;
    const ribArc = new THREE.Mesh(
      new THREE.TorusGeometry(4.85, 0.095, 12, 64, Math.PI * 0.44),
      i % 2 === 0 ? goldMat : bronzeMat
    );
    ribArc.rotation.y = az;
    crownGroup.add(ribArc);
  }
  // Translucent rear crystal shell segment (incomplete hemisphere!)
  const shellGeo = new THREE.SphereGeometry(4.78, 64, 32, Math.PI * 0.9, Math.PI * 1.2, 0.1, Math.PI * 0.46);
  const rearShell = new THREE.Mesh(shellGeo, sapphireMat);
  crownGroup.add(rearShell);

  // ISLAND-00 712-Node 3D Golden DNA Double-Helix
  const dnaGroup = new THREE.Group();
  const nodeGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const dnaNodes = new THREE.InstancedMesh(nodeGeo, emeraldMat, 712);
  const rungGeo = new THREE.BoxGeometry(0.025, 0.025, 1.0);
  const dnaRungs = new THREE.InstancedMesh(rungGeo, goldMat, 120);
  for (let i = 0; i < 712; i++) {
    const t = i / 711;
    const strand = i % 2 === 0 ? 0 : Math.PI;
    const angle = t * Math.PI * 8.5 + strand;
    const rad = 0.58 + 0.14 * Math.sin(t * Math.PI);
    const y = 0.25 + t * 4.55;
    dummy.position.set(Math.cos(angle) * rad, y, Math.sin(angle) * rad);
    dummy.rotation.set(0, 0, 0);
    const sc = i % 16 === 0 ? 1.8 : 0.95;
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    dnaNodes.setMatrixAt(i, dummy.matrix);
  }
  for (let i = 0; i < 120; i++) {
    const t = i / 119;
    const angle = t * Math.PI * 8.5;
    const rad = 0.58 + 0.14 * Math.sin(t * Math.PI);
    dummy.position.set(0, 0.25 + t * 4.55, 0);
    dummy.rotation.set(0, -angle + Math.PI / 2, 0);
    dummy.scale.set(1, 1, rad * 2);
    dummy.updateMatrix();
    dnaRungs.setMatrixAt(i, dummy.matrix);
  }
  dnaGroup.add(dnaNodes);
  dnaGroup.add(dnaRungs);
  crownGroup.add(dnaGroup);

  // Three Connected 3D City Dimensions (spires, domes, golden suspension bridges, waterfalls)
  const goldenAngle = (137.507764 * Math.PI) / 180;
  for (let i = 0; i < 36; i++) {
    const r = 1.45 + 2.85 * Math.sqrt((i + 1) / 36);
    const th = i * goldenAngle;
    const x = Math.cos(th) * r;
    const z = Math.sin(th) * r;
    const h = 0.65 + (i % 5) * 0.42 + (r < 2.5 ? 0.85 : 0);
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 + (i % 3) * 0.04, 0.19 + (i % 3) * 0.05, h, 8),
      i % 3 === 0 ? goldMat : obsidianMat
    );
    tower.position.set(x, h / 2 + 0.04, z);
    crownGroup.add(tower);

    // Crown dome or luminous crystal pinnacle
    const cap = new THREE.Mesh(
      i % 2 === 0 ? new THREE.SphereGeometry(0.16, 12, 12) : new THREE.OctahedronGeometry(0.14),
      i % 2 === 0 ? goldMat : sapphireSolidMat
    );
    cap.position.set(x, h + 0.14, z);
    crownGroup.add(cap);
  }

  // Golden suspension bridges connecting Dimension I, II, and III quadrants
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2;
    const bridge = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.04, 8, 48, Math.PI * 0.55),
      goldMat
    );
    bridge.position.set(Math.cos(a) * 1.1, 0.35, Math.sin(a) * 1.1);
    bridge.rotation.y = a + Math.PI / 2;
    crownGroup.add(bridge);
  }

  // Luminous sapphire cascading waterfalls around the cutaway rim
  for (let w = 0; w < 6; w++) {
    const a = (w / 6) * Math.PI * 2 + 0.3;
    const wf = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 2.2),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    wf.position.set(Math.cos(a) * 4.86, -1.05, Math.sin(a) * 4.86);
    wf.rotation.y = -a + Math.PI / 2;
    crownGroup.add(wf);
  }

  // 172 Glowing Orbital World Nodes (v63/v70 Universal World Graph!)
  const worldPts = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.085), sapphireSolidMat, 172);
  for (let i = 0; i < 172; i++) {
    const th = i * goldenAngle;
    const r = 5.9 + (i % 7) * 0.28;
    const y = 0.65 + Math.sin(i * 0.7) * 1.9 + (i % 3) * 0.35;
    dummy.position.set(Math.cos(th) * r, y, Math.sin(th) * r);
    dummy.rotation.set(0, th, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    worldPts.setMatrixAt(i, dummy.matrix);
  }
  crownGroup.add(worldPts);

  // === LOWER / OPEN-CANTILEVERED SUPERSTRUCTURE HEMISPHERE (7 Real Exposed Decks!) ===
  const deckGroups = [];
  const deckAnchors = [];
  const flywheelMeshes = [];

  for (let idx = 0; idx < INFRA_DECKS.length; idx++) {
    const spec = INFRA_DECKS[idx];
    const dg = new THREE.Group();
    dg.userData = { spec, baseY: spec.y, index: idx };

    // Incomplete half-open cantilevered obsidian deck slab
    const slab = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.r, spec.r * 0.94, 0.28, 48, 1, false, Math.PI * 0.08, Math.PI * 1.84),
      obsidianMat
    );
    dg.add(slab);

    // 24k Gold deck rim ring
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(spec.r, 0.065, 12, 72),
      idx % 2 === 0 ? goldMat : bronzeMat
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.14;
    dg.add(rim);

    // Glowing subsystem status band
    const statusMat = new THREE.MeshStandardMaterial({
      color: spec.color,
      emissive: spec.color,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const band = new THREE.Mesh(new THREE.TorusGeometry(spec.r * 0.88, 0.032, 8, 64), statusMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = -0.14;
    dg.add(band);

    // Cantilevered horizontal architectural beams jutting freely into #050505 void
    const beamCount = 8;
    for (let b = 0; b < beamCount; b++) {
      const a = (b / beamCount) * Math.PI * 2 + idx * 0.22;
      const beamLen = 1.15 + (b % 3) * 0.52;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(beamLen, 0.11, 0.18), b % 2 === 0 ? goldMat : bronzeMat);
      beam.position.set(
        Math.cos(a) * (spec.r + beamLen * 0.42),
        0,
        Math.sin(a) * (spec.r + beamLen * 0.42)
      );
      beam.rotation.y = -a;
      dg.add(beam);
    }

    // Twin Counter-Rotating Air-Gapped Financial Flywheels on Deck 5 (Solana File 195 vs Chain 777111)
    if (spec.id === 'FIN') {
      const solanaWheel = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 14, 64), emeraldMat);
      solanaWheel.rotation.x = Math.PI / 2;
      solanaWheel.position.set(-1.35, 0.02, 0.25);
      dg.add(solanaWheel);
      const evmWheel = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.14, 14, 64), goldMat);
      evmWheel.rotation.x = Math.PI / 2;
      evmWheel.position.set(1.35, 0.02, -0.25);
      dg.add(evmWheel);
      flywheelMeshes.push({ mesh: solanaWheel, speed: 0.9 }, { mesh: evmWheel, speed: -0.9 });
    }

    dg.position.y = spec.y;
    globeRoot.add(dg);
    deckGroups.push(dg);

    const anchor = new THREE.Object3D();
    const side = idx % 2 === 0 ? 1 : -1;
    anchor.position.set(side * (spec.r + 0.55), 0, 0.65);
    dg.add(anchor);
    deckAnchors.push({ anchor, side, spec });
  }

  // Vertical Matrix data conduits tying crown down through all 7 cantilevered decks
  for (let c = 0; c < 12; c++) {
    const a = (c / 12) * Math.PI * 2;
    const conduit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 6.2, 8),
      c % 2 === 0 ? emeraldMat : sapphireSolidMat
    );
    conduit.position.set(Math.cos(a) * 1.45, -3.0, Math.sin(a) * 1.45);
    globeRoot.add(conduit);
  }

  // === MONUMENTAL BIG "P" & "PROVADIA" SOVEREIGN COIN-GLOBE BOTTOM AXIS (180° Flip Face!) ===
  const coinFaceGroup = new THREE.Group();
  const { colorTex, bumpTex } = createCoinEngravingTextures();
  const coinDiscMat = new THREE.MeshStandardMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.08,
    metalness: 0.88,
    roughness: 0.24,
    emissive: 0x3b2806,
    emissiveIntensity: 0.36,
  });
  const coinFace = new THREE.Mesh(new THREE.CircleGeometry(4.45, 96), coinDiscMat);
  coinFaceGroup.add(coinFace);

  // Heavy sculpted outer gold bezel rim for the Coin face
  const coinRim = new THREE.Mesh(new THREE.TorusGeometry(4.48, 0.24, 24, 96), goldMat);
  coinFaceGroup.add(coinRim);

  // Monumental sculpted 3D "P" crest protruding from center of the coin face
  const pCrest = buildMonumentalPCrest(goldMat, sapphireSolidMat);
  pCrest.position.z = 0.08;
  coinFaceGroup.add(pCrest);

  // Mount flush at bottom polar axis facing straight down (-Y) so flipping 180° presents it straight to camera!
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

  const qUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.24, 0.38, 0, 'YXZ'));
  // Flip upside-down so the bottom Sovereign Coin face ("P" + "PROVADIA") faces camera cleanly upright!
  const qFlipped = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0, 'YXZ'));
  const qExploded = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.32, 0.62, 0, 'YXZ'));

  globeRoot.quaternion.copy(qUp);

  function setView(mode) {
    viewMode = mode;
    autoSpin = false;
    if (mode === 'upright') {
      targetQuat = qUp.clone();
      targetExplode = 0;
      globeRoot.position.set(0, 0.9, 0);
      camera.position.set(0, 2.2, 22.4);
      camera.lookAt(0, -0.6, 0);
      stageBadge.textContent = 'STAGE 1/7 · PRESENT — LIVING GLOBE-COIN';
    } else if (mode === 'flipped_coin') {
      targetQuat = qFlipped.clone();
      targetExplode = 0;
      globeRoot.position.set(0, 0.35, 0);
      camera.position.set(0, 0.35, 22.8);
      camera.lookAt(0, 0.35, 0);
      stageBadge.textContent = 'SOVEREIGN COIN AXIS · 180° FLIPPED — "P" PROVADIA';
    } else if (mode === 'exploded') {
      targetQuat = qExploded.clone();
      targetExplode = 1;
      globeRoot.position.set(0, 1.35, 0);
      camera.position.set(0, 1.8, 25.4);
      camera.lookAt(0, -1.2, 0);
      stageBadge.textContent = 'STAGE 4/7 · SEPARATE / REVEAL — 7 EXPOSED INFRASTRUCTURE DECKS';
    } else if (mode === 'signin_pulse') {
      pulseIntensity = 1.0;
      targetQuat = qUp.clone();
      targetExplode = 0.25;
      globeRoot.position.set(0, 0.9, 0);
      stageBadge.textContent = 'CITIZEN_SIGN_IN_PULSE · ENTERING 3D CITIES';
    }
    // Snap immediately when called programmatically during headless verification
    return { mode, stage: stageBadge.textContent };
  }

  // Expose deterministic inspection hook
  window.__GATE00 = {
    setView(mode) {
      const r = setView(mode);
      if (targetQuat) globeRoot.quaternion.copy(targetQuat);
      explodeAmount = targetExplode;
      applyDeckOffsets(explodeAmount);
      updateLeaderLines(true);
      renderer.render(scene, camera);
      return r;
    },
    getState() {
      return {
        viewMode,
        explodeAmount,
        decks: INFRA_DECKS.length,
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

  function applyDeckOffsets(amount) {
    for (let i = 0; i < deckGroups.length; i++) {
      const dg = deckGroups[i];
      dg.position.y = dg.userData.baseY - i * 0.42 * amount;
      const lateral = (i % 2 === 0 ? 1 : -1) * 0.65 * amount;
      dg.position.x = lateral;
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
      const lx = side > 0 ? Math.min(w - 300, ax + 115) : Math.max(30, ax - 115);
      const ly = Math.max(96, Math.min(h - 140, ay));
      const tx = side > 0 ? lx + 12 : lx - 12;
      const anchorAttr = side > 0 ? 'start' : 'end';
      html += `
        <g>
          <circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="4.5" fill="#f5d76e" stroke="#050505" stroke-width="1.5"/>
          <polyline points="${ax.toFixed(1)},${ay.toFixed(1)} ${(lx).toFixed(1)},${ly.toFixed(1)}" fill="none" stroke="#d4af37" stroke-width="1.5" stroke-opacity="0.9"/>
          <text x="${tx.toFixed(1)}" y="${(ly - 4).toFixed(1)}" text-anchor="${anchorAttr}" fill="#f5d76e" font-size="13" font-weight="700" font-family="ui-monospace, monospace">${spec.label}</text>
          <text x="${tx.toFixed(1)}" y="${(ly + 13).toFixed(1)}" text-anchor="${anchorAttr}" fill="#b8d4ff" font-size="11" font-family="ui-monospace, monospace">${spec.detail}</text>
        </g>`;
    }
    svgOverlay.innerHTML = html;
  }

  // Pointer drag quaternion orbit (zero gimbal lock!)
  renderer.domElement.addEventListener('pointerdown', (e) => {
    isDragging = true;
    autoSpin = false;
    targetQuat = null;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointerup', () => { isDragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    const qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.0065);
    const qx = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.0065);
    globeRoot.quaternion.premultiply(qy).premultiply(qx);
  });
  renderer.domElement.addEventListener('wheel', (e) => {
    camera.position.z = Math.max(10.5, Math.min(34, camera.position.z + e.deltaY * 0.01));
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

  // Mandatory Multi-Provider Pre-Entry Sign-In Dock (0 ?enter=1 bypass, 0 personal names!)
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
      const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.14);
      globeRoot.quaternion.premultiply(spin);
      const stageIdx = Math.floor((frame / 180) % DALLAS_STAGES.length);
      if (stageBadge) stageBadge.textContent = `STAGE ${stageIdx + 1}/7 · ${DALLAS_STAGES[stageIdx]} — 120 HZ MECHANICS`;
    } else if (targetQuat) {
      globeRoot.quaternion.slerp(targetQuat, Math.min(1, dt * 4.5));
    }

    explodeAmount += (targetExplode - explodeAmount) * Math.min(1, dt * 4.0);
    applyDeckOffsets(explodeAmount);

    dnaGroup.rotation.y += dt * 0.35;
    for (const fw of flywheelMeshes) {
      fw.mesh.rotation.z += dt * fw.speed;
    }
    if (pulseIntensity > 0) {
      pulseIntensity = Math.max(0, pulseIntensity - dt * 0.8);
      underGold.intensity = 4.5 + pulseIntensity * 12;
      crownGlow.intensity = 3.2 + pulseIntensity * 10;
    }

    updateLeaderLines();
    renderer.render(scene, camera);
  }

  // Initial synchronous frame for crisp first paint
  updateLeaderLines(true);
  renderer.render(scene, camera);
  animate();
}

initGate00Supreme();
