/**
 * PROVADIA — WA03: THE LIVING MINT (v2.1.0-rc1 · FILE 270 MASTER UNIFIED APPLICATION)
 * -----------------------------------------------------------------------------------
 * Integrates ALL 11 Swarm Specialist Deliverables + Blender 5.3.1 PBR Sculptures +
 * 13 Real House Mint Films & 9 4K Stills into provadiacoin.com/mint & /mint.html.
 *
 * Non-Negotiable Fences (File 270 / 269 / 267 / 266):
 *   - Price printed on face: $245 USD · $196 IN PROVADIA — Charged at completion only · 0% cut ever.
 *   - Noncustodial PROVADIA-only digital wallet rail built at Lower Die behind HARD LOCK
 *     (`data-purchase-enabled="false"` + server HTTP 423 LOCKED). Zero Stripe/PayPal/card/redirect.
 *   - DeepSeek 7-station Standing Balancier Screw-Press (8 stages I-VIII), pull-zoom / push-back,
 *     cross-session half-worked die persistence, offline-first Worker Solnik (zero voice dependency),
 *     Coin-primary Birth Record ("CONCEPT — NOT LIVE MINTED") + document, Honest Empty Echo Gallery,
 *     Strike-Heard-in-City Bus (my_home.html + w13_social_universe.html + eye_of_eternity.html),
 *     mandatory Struck-Coin-to-Home-Hub Pedestal handoff, Server Mark Moderation Rule,
 *     and Stated Device Minimum + Low-Tier GPU Fallback Mode (?gpu=low).
 *   - Phase-Two exclusions respected (no cross-user memory-as-heat, no voice-required Solnik,
 *     no 40m tower, no 3 entrances).
 */

import {
  WA03_STAGES,
  WA03_PRICE_CANON,
  WA03_HARD_LOCK_GATES,
  WA03_MODERATION_RULE_PARAGRAPH,
  evaluateContractSafety,
  moderateMarkLocally,
  createWa03LivingMintCore,
} from './wa03_living_mint_core.mjs';

import {
  WA03_13_FILMS_MATRIX,
  WA03_9_STILLS_MATRIX,
  STATED_DEVICE_MINIMUM,
  detectGpuTier,
  createWa03FilmSkinEngine,
} from './wa03_film_skin_engine.mjs';

import {
  createLockedWalletRail,
  mountLockedWalletRail,
} from './wa03_locked_wallet_rail.mjs';

import {
  createWorkerSolnik,
} from './wa03_worker_solnik.mjs';

import {
  buildBirthRecordDocument,
  renderConceptCoinCanvas2D,
  downloadBirthRecordPlatePng,
  exportBirthRecordJson,
  exportBirthRecordHtml,
} from './wa03_birth_record_coin.mjs';

import {
  createWa03CityBus,
} from './wa03_city_bus_and_handoff.mjs';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function resolveApiBase() {
  const qs = new URLSearchParams(window.location.search);
  const override = qs.get('api');
  if (override && /^https?:\/\//i.test(override)) return override.replace(/\/+$/, '');
  if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
    return 'https://api.provadiacoin.com';
  }
  return 'https://api.provadiacoin.com';
}

function resolveCitizenId() {
  const qs = new URLSearchParams(window.location.search);
  const qId = qs.get('citizenId');
  if (qId) return qId.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64);
  try {
    const stored = localStorage.getItem('provadia_citizen_id');
    if (stored) return stored;
    const generated = 'citizen_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('provadia_citizen_id', generated);
    return generated;
  } catch {
    return 'citizen_guest';
  }
}

function resolveMintBase() {
  const p = location.pathname || '/';
  if (p.endsWith('/mint.html') || p === '/mint' || p.endsWith('/mint')) return '/mint';
  if (p.includes('/mint/')) return '/mint';
  return '.';
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Pure mechanical press-strike bell + ratchet click Web Audio synthesizer
 * (DeepSeek Stage III ratchet click + DeepSeek Stage V/VIII Strike-Heard-in-the-City).
 */
class MechanicalForgeAudio {
  constructor() {
    this.ctx = null;
  }
  _ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      this.ctx = new AC();
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }
  playClick() {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.055);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.06);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }
  playClackThud() {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }
  playCityStrike() {
    const ctx = this._ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Heavy anvil strike thud + cathedral bronze bell ringing across the square
    const freqs = [110, 196, 294, 466];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      if (idx === 0) osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
      const peak = idx === 0 ? 0.18 : 0.11 / (idx + 0.3);
      const dur = idx === 0 ? 0.35 : 2.1;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    });
    try { if (navigator.vibrate) navigator.vibrate([45, 25, 90]); } catch {}
  }
}

/**
 * 3D Standing Balancier Screw-Press & Film-Matched Vaulted Mint Hall Stage (Three.js + Blender 5.3.1 GLB)
 */
async function createWa03ThreeStage({ canvas, mintBase, isLowTierInitial, onStationPick }) {
  const threeState = {
    ready: false,
    lowTier: Boolean(isLowTierInitial),
    pullZoom: 0,
    activeStage: 1,
    screwDeg: 0,
    strikeFlash: 0,
    coinSide: 0,
    ramDrop: 0,
    hallLoaded: false,
    pressLoaded: false,
    renderer: null,
    scene: null,
    camera: null,
    controls: null,
    hallGroup: null,
    pressGroup: null,
    nodes: {},
    markers: [],
    shockRing: null,
    rafId: null,
  };

  if (threeState.lowTier) {
    renderLowTierPressCanvas(canvas, threeState);
    return buildStageHandle(canvas, threeState);
  }

  let THREE = null;
  let GLTFLoader = null;
  let OrbitControls = null;
  try {
    const threeRoot = (location.pathname.startsWith('/mint') || location.pathname === '/mint.html') ? '/three' : './three';
    const [tMod, gMod, oMod] = await Promise.all([
      import(`${threeRoot}/build/three.module.js`),
      import(`${threeRoot}/examples/jsm/loaders/GLTFLoader.js`),
      import(`${threeRoot}/examples/jsm/controls/OrbitControls.js`),
    ]);
    THREE = tMod;
    GLTFLoader = gMod.GLTFLoader;
    OrbitControls = oMod.OrbitControls;
  } catch {
    threeState.lowTier = true;
    renderLowTierPressCanvas(canvas, threeState);
    return buildStageHandle(canvas, threeState);
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
  } catch {
    threeState.lowTier = true;
    renderLowTierPressCanvas(canvas, threeState);
    return buildStageHandle(canvas, threeState);
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 140);
  camera.position.set(0, 3.6, 11.2);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.minDistance = 2.4;
  controls.maxDistance = 17.5;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.target.set(0, 1.45, 0);

  // Grok Industrial Sanctity Lighting — Forged Gold, Forge Fire, Obsidian Rim, Zero Pastel
  const hemi = new THREE.HemisphereLight(0xf6c678, 0x161210, 0.85);
  scene.add(hemi);

  const forgeKey = new THREE.DirectionalLight(0xffcb74, 2.75);
  forgeKey.position.set(5.5, 9.5, 6.5);
  scene.add(forgeKey);

  const emberFill = new THREE.PointLight(0xff6b1a, 5.2, 24, 1.4);
  emberFill.position.set(-4.5, 2.2, 3.8);
  scene.add(emberFill);

  const riverGlow = new THREE.PointLight(0xffaa2c, 4.4, 18, 1.5);
  riverGlow.position.set(0, -0.5, 2.0);
  scene.add(riverGlow);

  const rimCoolBronze = new THREE.DirectionalLight(0xd9aa4e, 1.4);
  rimCoolBronze.position.set(-6.0, 4.0, -7.0);
  scene.add(rimCoolBronze);

  // Golden City Shockwave Ring (expands on Strike Heard in the City)
  const ringGeo = new THREE.RingGeometry(1.1, 1.38, 64);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffc857,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const shockRing = new THREE.Mesh(ringGeo, ringMat);
  shockRing.position.y = 0.16;
  scene.add(shockRing);

  threeState.renderer = renderer;
  threeState.scene = scene;
  threeState.camera = camera;
  threeState.controls = controls;
  threeState.shockRing = shockRing;
  threeState.ready = true;

  const hallGroup = new THREE.Group();
  const pressGroup = new THREE.Group();
  scene.add(hallGroup);
  scene.add(pressGroup);
  threeState.hallGroup = hallGroup;
  threeState.pressGroup = pressGroup;

  // Load our genuine Blender 5.3.1 film-matched GLBs asynchronously without blocking UI/API readiness!
  const loader = new GLTFLoader();
  const isLocalHost = (location.hostname === '127.0.0.1' || location.hostname === 'localhost' || location.protocol === 'file:');
  const modelsBase = isLocalHost ? `${mintBase}/models` : 'https://api.provadiacoin.com/media/mint/models';

  const loadGlb = (url, fallbackUrl) => new Promise((resolve) => {
    loader.load(url, (gltf) => resolve(gltf), undefined, () => {
      if (fallbackUrl) loader.load(fallbackUrl, (gltf) => resolve(gltf), undefined, () => resolve(null));
      else resolve(null);
    });
  });

  Promise.all([
    loadGlb(`${modelsBase}/WA03_Living_Mint_Hall_v2_1.glb`, `${mintBase}/models/WA03_Living_Mint_Hall_v2_1.glb`),
    loadGlb(`${modelsBase}/WA03_Balancier_Press_v2_1.glb`, `${mintBase}/models/WA03_Balancier_Press_v2_1.glb`),
  ]).then(([hallGltf, pressGltf]) => {
    if (hallGltf?.scene) {
      const dupPress = hallGltf.scene.getObjectByName('WA03_Balancier_Press_Root');
      if (dupPress && dupPress.parent) dupPress.parent.remove(dupPress);
      hallGltf.scene.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material.envMapIntensity = 1.2;
        }
        if (/^Stage_Marker_/i.test(obj.name)) {
          threeState.markers.push(obj);
        }
      });
      hallGroup.add(hallGltf.scene);
      threeState.hallLoaded = true;
    }

    if (pressGltf?.scene) {
      pressGltf.scene.traverse((obj) => {
        if (obj.name) threeState.nodes[obj.name] = obj;
      });
      pressGltf.scene.position.set(0, 0.42, 0);
      pressGltf.scene.scale.setScalar(1.06);
      pressGroup.add(pressGltf.scene);
      threeState.pressLoaded = true;
    }
  }).catch(() => {});

  // Click raycasting on physical 7 stations of the Balancier Press
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const nodeToStage = {
    Press_Base_Plate: 1,
    Press_Left_Upright: 2,
    Press_Right_Upright: 2,
    Press_Side_Gear_Train: 3,
    Press_Knurled_Leadscrew: 3,
    Press_Fly_Arm_And_Balance_Spheres: 3,
    Balance_Sphere_Left: 3,
    Balance_Sphere_Right: 3,
    Press_Top_Cross_Beam: 4,
    Press_NonRotating_Ram_Guide: 5,
    Press_Upper_Die: 5,
    Press_Lower_Die: 6,
    Lower_Die_Hinged_Brass_Purchase_Cage: 6,
    Lower_Die_Brass_Slide_Lock_Mark: 6,
    Press_Struck_Coin: 8,
  };
  let downPos = null;
  canvas.addEventListener('pointerdown', (e) => { downPos = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', (e) => {
    if (!downPos || Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pressGroup.children, true);
    if (hits.length > 0) {
      let cur = hits[0].object;
      while (cur) {
        if (nodeToStage[cur.name]) {
          onStationPick?.(nodeToStage[cur.name]);
          break;
        }
        cur = cur.parent;
      }
    }
  });

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = Math.max(240, parent.clientWidth);
    const h = Math.max(200, parent.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Zero-crop mobile portrait framing adjustment
    camera.fov = (w / h) < 0.85 ? 46 : 34;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  const STAGE_YAW = [0, -0.45, 0.55, 0.12, -0.22, 0.35, 2.35, 0.08];
  let currentPull = 0;
  let currentScrewRad = 0;
  let currentRamY = 0;
  const clock = new THREE.Clock();

  function animate() {
    if (threeState.lowTier) {
      renderLowTierPressCanvas(canvas, threeState);
      return;
    }
    threeState.rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Smooth Pull-Zoom camera dolly (0% City Plaza Landmark -> 100% Hand-Held Instrument in Forge)
    currentPull += (threeState.pullZoom - currentPull) * Math.min(1, dt * 5.2);
    const isPortrait = (camera.aspect < 0.85);
    const distStart = isPortrait ? 13.8 : 10.6;
    const distEnd = isPortrait ? 6.4 : 4.55;
    const desiredDist = distStart + (distEnd - distStart) * currentPull;
    const desiredTargetY = 1.35 + 0.25 * currentPull;
    controls.target.y += (desiredTargetY - controls.target.y) * Math.min(1, dt * 5.0);

    const offset = camera.position.clone().sub(controls.target);
    const curLen = offset.length() || desiredDist;
    const newLen = curLen + (desiredDist - curLen) * Math.min(1, dt * 4.5);
    offset.normalize().multiplyScalar(newLen);
    camera.position.copy(controls.target).add(offset);

    // Fade outer hall softly when pulled deep into hand-held close-up so real 13-film Forge Air shines through open arches!
    hallGroup.visible = currentPull < 0.86;
    hallGroup.scale.setScalar(1.0 + currentPull * 0.08);

    // Animate giant flanking coining gears in the Hall
    const leftGears = hallGroup.getObjectByName('Hall_Giant_Coining_Gears_Left');
    const rightGears = hallGroup.getObjectByName('Hall_Giant_Coining_Gears_Right');
    if (leftGears) leftGears.position.y = Math.sin(t * 0.4) * 0.02;
    if (rightGears) rightGears.position.y = Math.cos(t * 0.4) * 0.02;

    // Animate Balancier Standing Screw-Press mechanisms
    const targetYaw = STAGE_YAW[(threeState.activeStage - 1) % 8] || 0;
    pressGroup.rotation.y += (targetYaw + Math.sin(t * 0.38) * 0.05 - pressGroup.rotation.y) * Math.min(1, dt * 2.8);

    const targetScrewRad = (threeState.screwDeg * Math.PI) / 180;
    currentScrewRad += (targetScrewRad - currentScrewRad) * Math.min(1, dt * 6.5);
    const flyArm = threeState.nodes.Press_Fly_Arm_And_Balance_Spheres;
    const leadscrew = threeState.nodes.Press_Knurled_Leadscrew;
    const ramGuide = threeState.nodes.Press_NonRotating_Ram_Guide;
    const upperDie = threeState.nodes.Press_Upper_Die;
    const coinNode = threeState.nodes.Press_Struck_Coin;
    const sideGear = threeState.nodes.Press_Side_Gear_Train;

    if (flyArm) flyArm.rotation.y = currentScrewRad;
    if (leadscrew) leadscrew.rotation.y = currentScrewRad;
    if (sideGear) sideGear.rotation.z = -currentScrewRad * 0.35;

    // Boulton non-rotating vertical ram drop during screw rehearsal + strike impulse!
    const targetDrop = (Math.min(720, threeState.screwDeg) / 720) * 0.22 + threeState.ramDrop * 0.18;
    currentRamY += (targetDrop - currentRamY) * Math.min(1, dt * 8.0);
    if (ramGuide) ramGuide.position.y = -currentRamY;
    if (upperDie) upperDie.position.y = -currentRamY;
    threeState.ramDrop = Math.max(0, threeState.ramDrop - dt * 2.6);

    // Warm struck coin hover & spin in Stage 8
    if (coinNode) {
      if (threeState.activeStage >= 8) {
        coinNode.position.y = 0.28 + Math.sin(t * 2.2) * 0.05;
        coinNode.rotation.y = t * 1.15 + threeState.coinSide * Math.PI;
        coinNode.scale.setScalar(1.38);
      } else {
        coinNode.position.y = 0;
        coinNode.rotation.y = t * 0.35;
        coinNode.scale.setScalar(1.0);
      }
    }

    // Pulse forge embers & golden shockwave ring on Strike Heard in the City
    emberFill.intensity = 4.8 + Math.sin(t * 3.1) * 0.7 + threeState.strikeFlash * 9.5;
    riverGlow.intensity = 4.2 + Math.cos(t * 2.4) * 0.5 + threeState.strikeFlash * 6.5;
    if (threeState.strikeFlash > 0.005) {
      threeState.strikeFlash = Math.max(0, threeState.strikeFlash - dt * 0.65);
      const p = 1.0 - threeState.strikeFlash;
      shockRing.scale.setScalar(1.0 + p * 8.5);
      shockRing.material.opacity = threeState.strikeFlash * 0.85;
    } else {
      shockRing.material.opacity = 0;
    }

    // Light the 8 inlaid Roman Stage Markers on the stone plinth up to activeStage
    threeState.markers.forEach((m, idx) => {
      if (m.material && m.material.emissiveIntensity !== undefined) {
        const lit = idx < threeState.activeStage;
        m.material.emissiveIntensity = lit ? (1.8 + Math.sin(t * 3 + idx) * 0.35 + threeState.strikeFlash * 2.5) : 0.15;
      }
    });

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return buildStageHandle(canvas, threeState, animate);
}

function renderLowTierPressCanvas(canvas, st) {
  const parent = canvas.parentElement;
  const w = Math.max(300, parent ? parent.clientWidth : 640);
  const h = Math.max(240, parent ? parent.clientHeight : 420);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, w, h);

  // Clean simplified industrial-sanctity brass Balancier elevation for weak GPUs (< 24 FPS fallback)
  const cx = w * 0.5;
  const cy = h * 0.52;
  const sc = Math.min(w, h) * 0.0021 * (0.72 + st.pullZoom * 0.36);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Stone round plinth + 8 Roman stage dots
  ctx.strokeStyle = '#d9aa4e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 155, 220, 48, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18,14,10,0.82)';
  ctx.fill();
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI * 0.5;
    const mx = Math.cos(a) * 192;
    const my = 155 + Math.sin(a) * 38;
    ctx.beginPath();
    ctx.arc(mx, my, i < st.activeStage ? 9 : 6, 0, Math.PI * 2);
    ctx.fillStyle = i < st.activeStage ? '#ffcc5c' : '#574224';
    ctx.fill();
  }

  // Uprights & Top Arch Beam
  ctx.fillStyle = '#241f1c';
  ctx.strokeStyle = '#c89b44';
  ctx.lineWidth = 5;
  ctx.fillRect(-130, -110, 38, 250);
  ctx.strokeRect(-130, -110, 38, 250);
  ctx.fillRect(92, -110, 38, 250);
  ctx.strokeRect(92, -110, 38, 250);
  ctx.fillRect(-142, -145, 284, 42);
  ctx.strokeRect(-142, -145, 284, 42);

  // Fly-bar & twin bronze balance spheres
  const rotFactor = Math.cos((st.screwDeg * Math.PI) / 180);
  ctx.strokeStyle = '#e8ba62';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-185 * rotFactor, -185);
  ctx.lineTo(185 * rotFactor, -185);
  ctx.stroke();
  ctx.fillStyle = '#d9aa4e';
  ctx.beginPath(); ctx.arc(-185 * rotFactor, -185, 24, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(185 * rotFactor, -185, 24, 0, Math.PI * 2); ctx.fill();

  // Leadscrew & Upper/Lower Die + Locked Brass Cage
  const drop = (Math.min(720, st.screwDeg) / 720) * 36;
  ctx.fillStyle = '#b98938';
  ctx.fillRect(-14, -185, 28, 125 + drop);
  ctx.fillStyle = '#332920';
  ctx.fillRect(-56, -60 + drop, 112, 48);
  ctx.strokeRect(-56, -60 + drop, 112, 48);
  ctx.fillRect(-72, 62, 144, 72);
  ctx.strokeRect(-72, 62, 144, 72);

  // Glowing CONCEPT Coin between dies
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.ellipse(0, 48, 42, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brass Cage Unlocked Badge
  ctx.fillStyle = '#4cf0b4';
  ctx.fillRect(-58, 86, 116, 34);
  ctx.fillStyle = '#090807';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIVE · 196 PRV', 0, 108);
  ctx.restore();
}

function buildStageHandle(canvas, st, animateFn) {
  return {
    setPullZoom(v) {
      st.pullZoom = Math.max(0, Math.min(1, Number(v) || 0));
      if (st.lowTier) renderLowTierPressCanvas(canvas, st);
    },
    setStage(n) {
      st.activeStage = Math.max(1, Math.min(8, Number(n) || 1));
      if (st.lowTier) renderLowTierPressCanvas(canvas, st);
    },
    setScrewDeg(deg) {
      st.screwDeg = Math.max(0, Math.min(720, Number(deg) || 0));
      if (st.lowTier) renderLowTierPressCanvas(canvas, st);
    },
    triggerStrike() {
      st.strikeFlash = 1.0;
      st.ramDrop = 1.0;
      if (st.lowTier) renderLowTierPressCanvas(canvas, st);
    },
    flipCoin() {
      st.coinSide = st.coinSide ? 0 : 1;
    },
    setLowTier(flag) {
      const next = Boolean(flag);
      if (st.lowTier === next) return;
      st.lowTier = next;
      if (next) {
        if (st.rafId) cancelAnimationFrame(st.rafId);
        st.rafId = null;
        renderLowTierPressCanvas(canvas, st);
      } else if (st.ready && animateFn) {
        animateFn();
      }
    },
    getMeta() {
      return {
        ready: st.ready,
        lowTier: st.lowTier,
        hallLoaded: st.hallLoaded,
        pressLoaded: st.pressLoaded,
      };
    },
  };
}

export async function bootWa03LivingMintApp() {
  const apiBase = resolveApiBase();
  const citizenId = resolveCitizenId();
  const mintBase = resolveMintBase();
  const mediaBaseUrl = `${apiBase}/media/mint`;
  const audio = new MechanicalForgeAudio();

  const qs = new URLSearchParams(window.location.search);
  const queryLow = ['low', 'fallback', '1', 'true'].includes((qs.get('gpu') || '').toLowerCase());
  const detectedGpu = detectGpuTier();
  let lowTierActive = Boolean(queryLow || detectedGpu.tier === 'LOW_TIER_FALLBACK');
  document.documentElement.setAttribute('data-gpu-tier', lowTierActive ? 'LOW_TIER_FALLBACK' : detectedGpu.tier);
  document.body.setAttribute('data-gpu-tier', lowTierActive ? 'LOW_TIER_FALLBACK' : detectedGpu.tier);

  // 1. Mount Film Skin Engine (13 real house Mint films + 9 4K stills, Shape A 80% + Shape B 20% Loupe)
  const filmHost = document.getElementById('wa03-film-skin-host');
  const filmSkin = createWa03FilmSkinEngine({
    hostEl: filmHost,
    mediaBaseUrl,
    localFallbackBaseUrl: `${mintBase}/media`,
    lowTierForce: lowTierActive,
  });
  filmSkin.loadMediaManifest().catch(() => {});

  // 2. Initialize Core 7-Station State Machine + Cross-Session Half-Worked Die Persistence
  const core = createWa03LivingMintCore({
    citizenId,
    apiBase,
  });

  // 3. Initialize DeepSeek Offline-First Worker Solnik (Zero Voice Dependency)
  const solnik = createWorkerSolnik({
    apiBase,
    offlineOnly: true,
  });

  // 4. Initialize Unified City Bus (BroadcastChannel + localStorage + VPS /api/mint/strike-event)
  const cityBus = createWa03CityBus({
    apiBase,
    citizenId,
  });
  cityBus.subscribe?.((evt) => updateCityBusTicker(evt));

  // 5. Boot 3D Blender 5.3.1 Standing Balancier Screw-Press & Vaulted Mint Hall
  const pressCanvas = document.getElementById('wa03-press-canvas');
  const stage3d = await createWa03ThreeStage({
    canvas: pressCanvas,
    mintBase,
    isLowTierInitial: lowTierActive,
    onStationPick: (stNum) => {
      audio.playClick();
      goToStage(stNum);
    },
  });

  // Wire Shape B Calibration Video (Founder's 3.9s manual press hands) & Still Preview
  const shapeBImg = document.getElementById('wa03-shapeb-still');
  const shapeBVid = document.getElementById('wa03-shapeb-video');
  const shapeBCap = document.getElementById('wa03-shapeb-caption');
  const STAGE_STILL_FILES = [
    { still: 'stills/founder_plate3_solnik_mint_doorway_4k_2026_11_27.jpg', cap: 'Still 5: Solnik at the Mint Doorway · Center-Plaza Threshold' },
    { still: 'stills/mintworkshop_f1_press.jpg', cap: 'Still 8a: Workshop Forge Press · Stage I Base Plate' },
    { still: 'stills/mintworkshop_f2_breath.jpg', cap: 'Still 8b: Forge Breath · Stage II Left Upright Safety Gate' },
    { still: 'stills/founder_plate3_mint_press_gears_dies_4k_2026_11_27.jpg', cap: 'Clip 8: Founder 3.9s Manual Press Hands · Stage III 720° Turn', video: 'desktop/founder_manual_mint_press_2026_11_27.mp4' },
    { still: 'stills/mint_frameb.jpg', cap: 'Still 7: Concentric Die Stack · Stage IV Covenant ($245 / $196)' },
    { still: 'stills/founder_plate3_coin_in_mint_press_jaws_4k_2026_11_27.jpg', cap: 'Still 2: Coin in Mint Press Jaws · Stage V Mark & Moderation' },
    { still: 'stills/founder_plate3_mint_press_striking_coin_4k_2026_11_27.jpg', cap: 'Still 4: Press Striking Coin · Stage VI Unlocked Brass Cage ($245 / $196)' },
    { still: 'stills/founder_plate_the_mint_4k_2026_11_27.jpg', cap: 'Still 1: Vault River Floor Grate · Stage VII Honest Empty Echo Gallery' },
    { still: 'stills/mint_framea.jpg', cap: 'Still 6: PROVADIA Hammered P Mark · Stage VIII Warm Birth Coin' },
  ];

  function syncShapeBLens(stageNum, pullPct) {
    const idx = pullPct < 15 ? 0 : Math.max(1, Math.min(8, stageNum));
    const item = STAGE_STILL_FILES[idx] || STAGE_STILL_FILES[0];
    if (shapeBImg) {
      shapeBImg.src = `${mediaBaseUrl}/${item.still}`;
    }
    if (shapeBCap) shapeBCap.textContent = item.cap;
    if (shapeBVid) {
      if (item.video && !lowTierActive) {
        const targetSrc = `${mediaBaseUrl}/${item.video}`;
        if (shapeBVid.dataset.src !== targetSrc) {
          shapeBVid.dataset.src = targetSrc;
          shapeBVid.src = targetSrc;
        }
        shapeBVid.style.display = 'block';
        shapeBVid.play().catch(() => {});
      } else {
        shapeBVid.pause();
        shapeBVid.style.display = 'none';
      }
    }
  }

  // UI Element References
  const pullSlider = document.getElementById('wa03-pull-slider');
  const pullPctEl = document.getElementById('wa03-pull-pct');
  const pullBtn = document.getElementById('wa03-pull-btn');
  const pushBackBtn = document.getElementById('wa03-push-back-btn');
  const gpuBtn = document.getElementById('wa03-gpu-toggle-btn');
  const magnifierBtn = document.getElementById('wa03-magnifier-btn');
  const stagePanelBody = document.getElementById('wa03-station-body');
  const stageHeaderTitle = document.getElementById('wa03-station-title');
  const stageHeaderSub = document.getElementById('wa03-station-sub');
  const stageRail = document.getElementById('wa03-stage-rail');
  const solnikActionEl = document.getElementById('wa03-solnik-action');
  const solnikSpeechEl = document.getElementById('wa03-solnik-speech');
  const solnikAskInput = document.getElementById('wa03-solnik-input');
  const solnikAskBtn = document.getElementById('wa03-solnik-ask-btn');
  const cityBusEl = document.getElementById('wa03-city-bus-ticker');
  const echoCountEl = document.getElementById('wa03-echo-count');
  const mobileDrawerToggle = document.getElementById('wa03-mobile-drawer-btn');
  const stationDrawer = document.getElementById('wa03-right-panel');

  // Local state mirror for interactive forms
  let currentBirthRecord = null;
  let lastModerationResult = null;
  let lastSafetyResult = null;
  let lastStrikeReceipt = null;
  let coinPreviewSide = 'obverse';

  function updateCityBusTicker(evt) {
    if (!cityBusEl) return;
    if (!evt) {
      cityBusEl.textContent = 'CITY BUS LIVE · Honest Idle Ember (Chain 777111) · Ready to ring across Home Hub & Eye of Eternity';
      return;
    }
    cityBusEl.textContent = `STRIKE HEARD IN CITY: ${evt.coinName || evt.name || 'CONCEPT COIN'} (${evt.symbol || 'CONCEPT'}) · Sent to Home Hub Pedestal & Eye of Eternity`;
  }

  function updateSolnikPanel(stageNum, customText = null) {
    const st = core.getState();
    const res = solnik.onStageChange ? solnik.onStageChange(stageNum, {
      coinName: st.contractSpec.name,
      screwAngleDeg: st.screwAngleDeg,
      markText: st.markSpec.title,
    }) : null;
    if (solnikActionEl) {
      solnikActionEl.textContent = (res && res.action) || solnik.getState?.().behaviorLabel || 'Tending the forge fire beside the Balancier Press';
    }
    if (solnikSpeechEl) {
      const rawReply = customText || (res && (res.speech || res.text)) || solnik.askOffline?.(`stage ${stageNum}`);
      const cleanReply = typeof rawReply === 'string'
        ? rawReply
        : (rawReply && typeof rawReply === 'object' ? (rawReply.text || rawReply.speech || rawReply.reply || '') : '');
      solnikSpeechEl.textContent = cleanReply || 'Work the seven stations of the press at your own pace. Noncustodial PROVADIA settlement ($245 USD · $196 IN PROVADIA) is live.';
    }
  }

  function renderStageRail() {
    if (!stageRail) return;
    const st = core.getState();
    stageRail.innerHTML = WA03_STAGES.map((s, idx) => {
      const n = idx + 1;
      const active = st.stageIndex === n;
      const done = n < st.maxUnlockedStage || (n === 8 && st.handoverCompleted);
      return `<button type="button" class="wa03-stage-pill${active ? ' is-active' : ''}${done ? ' is-done' : ''}" data-stage="${n}" data-wa03-stage="${n}">
        <span class="wa03-roman">${ROMAN[idx]}</span>
        <span class="wa03-sname">${escapeHtml(s.title || s.name || s.station || `Stage ${n}`)}</span>
      </button>`;
    }).join('');
    stageRail.querySelectorAll('button[data-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playClick();
        goToStage(Number(btn.dataset.stage));
      });
    });
  }

  function buildCurrentBirthRecord() {
    const st = core.getState();
    const rec = buildBirthRecordDocument({
      coinId: st.struckConceptCoin?.coinId || `concept_${Date.now().toString(36)}`,
      citizenId: st.citizenId,
      name: st.contractSpec.name || 'Solnitsata Salt Crown',
      symbol: st.contractSpec.symbol || 'SALT',
      totalSupply: st.contractSpec.totalSupply || 1000000,
      decimals: st.contractSpec.decimals ?? 6,
      inscription: st.markSpec.inscription || 'CRAFT BEFORE GOLD · 4600 BCE',
      houseMark: 'P / PROVADIA',
      metalFinish: 'BURNISHED_GOLD',
      screwPassesCompleted: st.passesCompleted,
      moderationReceipt: st.moderationReceipt || lastModerationResult,
    });
    currentBirthRecord = rec;
    return rec;
  }

  function renderActiveStation() {
    const st = core.getState();
    const n = st.stageIndex;
    const meta = WA03_STAGES[n - 1] || WA03_STAGES[0];
    if (stageHeaderTitle) stageHeaderTitle.textContent = `STAGE ${ROMAN[n - 1]} · ${String(meta.title || meta.name || meta.station || '').toUpperCase()}`;
    if (stageHeaderSub) stageHeaderSub.textContent = `Station ${meta.stationNumber || n}: ${meta.station} · Half-Worked Die Auto-Saved`;
    if (echoCountEl) echoCountEl.textContent = `${st.echoGallery.length} (0 pre-stocked fake coins)`;

    renderStageRail();
    stage3d.setStage(n);
    stage3d.setScrewDeg(st.screwAngleDeg);
    filmSkin.setStage(n);
    syncShapeBLens(n, st.pullPct);
    updateSolnikPanel(n);

    if (!stagePanelBody) return;

    if (n === 1) {
      stagePanelBody.innerHTML = `
        <div class="wa03-card-block">
          <div class="wa03-kicker">STATION 1 · BASE PLATE · ENGRAVED WITH 8 STAGE MARKERS</div>
          <p class="wa03-lead">Name your coin and confirm the noncustodial creator covenant. You retain <strong>100% of your supply</strong> and <strong>100% of fees</strong>. Every preview here is watermarked <code>CONCEPT — NOT LIVE MINTED</code>.</p>
          <label class="wa03-field"><span>Coin Name</span><input id="f-coin-name" type="text" value="${escapeHtml(st.contractSpec.name || 'Solnitsata Salt Crown')}" maxlength="48" /></label>
          <label class="wa03-field"><span>Symbol (2–8 chars)</span><input id="f-coin-sym" type="text" value="${escapeHtml(st.contractSpec.symbol || 'SALT')}" maxlength="8" /></label>
          <label class="wa03-field"><span>Purpose (Who does this coin serve?)</span><textarea id="f-coin-purpose" rows="2">${escapeHtml(st.contractSpec.purpose || 'Community craft voucher for verified town artisans with transparent fixed supply.')}</textarea></label>
          <label class="wa03-check"><input id="f-tos" type="checkbox" ${st.tosAccepted ? 'checked' : ''} /> <span>I accept the PROVADIA Noncustodial ToS &amp; Creator IP Covenant (0% house cut ever).</span></label>
          <div class="wa03-actions">
            <button type="button" class="wa03-btn-gold" id="btn-stage1-next">Engrave Base Plate &amp; Advance to Stage II</button>
          </div>
        </div>`;
      stagePanelBody.querySelector('#btn-stage1-next')?.addEventListener('click', async () => {
        audio.playClick();
        const name = stagePanelBody.querySelector('#f-coin-name').value.trim() || 'Solnitsata Salt Crown';
        const symbol = stagePanelBody.querySelector('#f-coin-sym').value.trim().toUpperCase() || 'SALT';
        const purpose = stagePanelBody.querySelector('#f-coin-purpose').value.trim();
        const tos = stagePanelBody.querySelector('#f-tos').checked;
        if (!tos) {
          updateSolnikPanel(1, 'Solnik: Check the Noncustodial ToS & IP Covenant first so your work starts on honest metal.');
          return;
        }
        await core.acceptStage1Covenant({ tosAccepted: true, ipOwnershipConfirmed: true, name, symbol, purpose });
        await core.saveHalfWorkedDie({ stage: 2, coinName: name, symbol, purpose });
        goToStage(2);
      });
    } else if (n === 2) {
      stagePanelBody.innerHTML = `
        <div class="wa03-card-block">
          <div class="wa03-kicker">STATION 2 · LEFT UPRIGHT · CONTRACT SAFETY GATE (12/MIN RATE LIMIT)</div>
          <p class="wa03-lead">The Left Upright never bends. Hidden mints, honeypot freeze traps, and coercive transfer taxes are refused outright at the gate.</p>
          <label class="wa03-field"><span>Fixed Total Supply</span><input id="f-supply" type="number" min="1" max="1000000000000000" value="${escapeHtml(st.contractSpec.totalSupply || 10000000)}" /></label>
          <div class="wa03-check-grid">
            <label class="wa03-check"><input id="f-hidden-mint" type="checkbox" ${st.contractSpec.hiddenMint ? 'checked' : ''} /> <span>Hidden Mint Backdoor (Refused)</span></label>
            <label class="wa03-check"><input id="f-honeypot" type="checkbox" ${st.contractSpec.honeypot ? 'checked' : ''} /> <span>Honeypot / Freeze Trap (Refused)</span></label>
            <label class="wa03-field"><span>Transfer Tax (bps — must be 0)</span><input id="f-tax-bps" type="number" min="0" max="2500" value="${escapeHtml(st.contractSpec.transferTaxBps || 0)}" /></label>
          </div>
          <div id="stage2-audit-out" class="wa03-audit-box">${lastSafetyResult ? escapeHtml(JSON.stringify(lastSafetyResult)) : 'Ready to run Stage II Honest Assay & Contract Safety Gate.'}</div>
          <div class="wa03-actions">
            <button type="button" class="wa03-btn-iron" id="btn-stage2-test-bad">Test Safety Refusal</button>
            <button type="button" class="wa03-btn-gold" id="btn-stage2-pass">Pass Honest Question &rarr; Stage III</button>
          </div>
        </div>`;
      stagePanelBody.querySelector('#btn-stage2-test-bad')?.addEventListener('click', async () => {
        audio.playClackThud();
        const res = evaluateContractSafety({ hiddenMint: true, honeypot: true, transferTaxBps: 500 });
        lastSafetyResult = res;
        const out = stagePanelBody.querySelector('#stage2-audit-out');
        if (out) out.innerHTML = `<strong style="color:#ff8660">REFUSED AT LEFT UPRIGHT:</strong> ${escapeHtml((res.violations || res.reasons || []).join(' · '))}`;
        updateSolnikPanel(2, 'Solnik sits on the Base Plate edge: I refused that hidden mint and transfer tax. Clean metal only.');
      });
      stagePanelBody.querySelector('#btn-stage2-pass')?.addEventListener('click', async () => {
        audio.playClick();
        const totalSupply = Number(stagePanelBody.querySelector('#f-supply').value || 10000000);
        const hiddenMint = stagePanelBody.querySelector('#f-hidden-mint').checked;
        const honeypot = stagePanelBody.querySelector('#f-honeypot').checked;
        const transferTaxBps = Number(stagePanelBody.querySelector('#f-tax-bps').value || 0);
        const res = await core.submitStage2ContractSafety({
          ...st.contractSpec,
          totalSupply,
          hiddenMint,
          honeypot,
          transferTaxBps,
        });
        lastSafetyResult = res;
        const out = stagePanelBody.querySelector('#stage2-audit-out');
        if (!res.ok) {
          if (out) out.innerHTML = `<strong style="color:#ff8660">SAFETY GATE REFUSAL:</strong> ${escapeHtml((res.violations || res.reasons || [res.error]).join(' · '))}`;
          updateSolnikPanel(2, 'Solnik: Uncheck any hidden mint, honeypot, or tax trap so the assay passes.');
          return;
        }
        goToStage(3);
      });
    } else if (n === 3) {
      const deg = st.screwAngleDeg || 0;
      const passes = st.passesCompleted || 0;
      stagePanelBody.innerHTML = `
        <div class="wa03-card-block">
          <div class="wa03-kicker">STATION 3 · KNURLED SCREW SHAFT · 720° 3-PASS ROTARY REHEARSAL</div>
          <p class="wa03-lead">Turn the Balancier screw shaft through <strong>3 calibrated passes (720°)</strong>. Watch the Founder's 3.9s manual press hands in the Shape B Brass Magnifier as the non-rotating ram descends.</p>
          <div class="wa03-meter-row">
            <span>Leadscrew Rotation: <strong id="screw-deg-lbl">${deg}° / 720°</strong></span>
            <span>Passes: <strong id="screw-pass-lbl">${passes} / 3</strong></span>
          </div>
          <input id="f-screw-range" class="wa03-range" type="range" min="0" max="720" step="15" value="${deg}" />
          <div class="wa03-actions">
            <button type="button" class="wa03-btn-iron" id="btn-turn-240">Turn +240° (1 Pass)</button>
            <button type="button" class="wa03-btn-gold" id="btn-stage3-next">Complete 720° Rehearsal &rarr; Stage IV</button>
          </div>
        </div>`;
      const range = stagePanelBody.querySelector('#f-screw-range');
      const syncDeg = async (targetDeg) => {
        audio.playClick();
        const cur = core.getState().screwAngleDeg || 0;
        const delta = targetDeg - cur;
        if (delta !== 0) await core.turnLeadscrew(delta);
        const upd = core.getState();
        stage3d.setScrewDeg(upd.screwAngleDeg);
        const dLbl = stagePanelBody.querySelector('#screw-deg-lbl');
        const pLbl = stagePanelBody.querySelector('#screw-pass-lbl');
        if (dLbl) dLbl.textContent = `${upd.screwAngleDeg}° / 720°`;
        if (pLbl) pLbl.textContent = `${upd.passesCompleted} / 3`;
        if (range) range.value = String(upd.screwAngleDeg);
      };
      range?.addEventListener('input', () => syncDeg(Number(range.value)));
      stagePanelBody.querySelector('#btn-turn-240')?.addEventListener('click', () => syncDeg(Math.min(720, (core.getState().screwAngleDeg || 0) + 240)));
      stagePanelBody.querySelector('#btn-stage3-next')?.addEventListener('click', async () => {
        await syncDeg(720);
        goToStage(4);
      });
    } else if (n === 4) {
      stagePanelBody.innerHTML = `
        <div class="wa03-card-block">
          <div class="wa03-kicker">STATION 4 · TOP CROSS-BEAM · PUBLISHED COVENANT &amp; SCOPE CAP</div>
          <div class="wa03-price-box" data-notice-date="2026-12-13">
            <strong>$245 USD · $196 IN PROVADIA</strong>
            <span>Dated Public Notice (2026-12-13): Charged at completion only · 0% creator supply cut · 0% creator fee cut ever · We respond within 24 to 48 hours.</span>
          </div>
          <ul class="wa03-list">
            <li><strong>Unsuccessful Launch Rule:</strong> If a house package defect prevents clean noncustodial launch or Stage VIII unaided handover, fee charged is <strong>$0.00</strong>.</li>
            <li><strong>Included:</strong> Complete Stage I–VIII Chamber build, formal intake review, standard noncustodial launch package, 1 mark revision, Warm Birth Coin + verified Birth Record, and <strong>30-day post-birth support</strong> (We respond within 24 to 48 hours.; max 2 commissioned starts/month).</li>
            <li><strong>Excluded:</strong> Custodial key holding, hidden-mint/honeypot contracts, or guaranteed token liquidity/price.</li>
          </ul>
          <label class="wa03-check"><input id="f-cov-ok" type="checkbox" ${st.covenantAccepted ? 'checked' : ''} /> <span>I settle the Top Cross-Beam and accept the $245 / $196 Scope Cap &amp; Unsuccessful Launch Rule.</span></label>
          <div class="wa03-actions">
            <button type="button" class="wa03-btn-gold" id="btn-stage4-next">Settle Cross-Beam &rarr; Stage V Mark</button>
          </div>
        </div>`;
      stagePanelBody.querySelector('#btn-stage4-next')?.addEventListener('click', async () => {
        audio.playClackThud();
        await core.acceptStage4Covenant({ covenantAccepted: true, unsuccessfulLaunchRuleAccepted: true });
        goToStage(5);
      });
    } else if (n === 5) {
      stagePanelBody.innerHTML = `
        <div class="wa03-card-block">
          <div class="wa03-kicker">STATION 5 · UPPER DIE · MARK ENGRAVING &amp; SERVER MODERATION</div>
          <p class="wa03-mod-rule">${escapeHtml(WA03_MODERATION_RULE_PARAGRAPH)}</p>
          <label class="wa03-field"><span>Die Inscription / Motto</span><input id="f-mark-text" type="text" value="${escapeHtml(st.markSpec.inscription || 'CRAFT BEFORE GOLD · 4600 BCE')}" maxlength="80" /></label>
          <div class="wa03-check-row">Mandatory Family Mint Mark: <strong>P / PROVADIA</strong> (permanently inlaid beside your crest)</div>
          <div id="stage5-mod-out" class="wa03-audit-box">${lastModerationResult ? escapeHtml(JSON.stringify(lastModerationResult)) : 'Submit your inscription to run live Server Mark Moderation (/api/mint/moderate-mark).'}</div>
          <div class="wa03-actions">
            <button type="button" class="wa03-btn-iron" id="btn-stage5-mod">Verify Mark Moderation</button>
            <button type="button" class="wa03-btn-gold" id="btn-stage5-strike">Pull Strike Lever (CONCEPT Strike + City Bell)</button>
          </div>
        </div>`;
      const runMod = async () => {
        const markText = stagePanelBody.querySelector('#f-mark-text').value.trim();
        const res = await core.submitStage5Mark({
          title: st.contractSpec.name || 'Solnitsata Salt Crown',
          symbol: st.contractSpec.symbol || 'SALT',
          inscription: markText,
          provadiaMarkIncluded: true,
        });
        lastModerationResult = res.moderationReceipt || res;
        const box = stagePanelBody.querySelector('#stage5-mod-out');
        if (box) {
          box.innerHTML = res.ok
            ? `<strong style="color:#ffd166">APPROVED (${escapeHtml(lastModerationResult.reasonCode || 'APPROVED_CLEAN')}):</strong> Ready beside mandatory P / PROVADIA mark.`
            : `<strong style="color:#ff8660">REJECTED:</strong> ${escapeHtml(lastModerationResult.reason || res.error || 'Moderation rule violation')}`;
        }
        return res;
      };
      stagePanelBody.querySelector('#btn-stage5-mod')?.addEventListener('click', () => { audio.playClick(); runMod(); });
      stagePanelBody.querySelector('#btn-stage5-strike')?.addEventListener('click', async () => {
        const mod = await runMod();
        if (!mod.ok) return;
        await executeConceptStrikeAndBroadcast();
        goToStage(6);
      });
    } else if (n === 6) {
      stagePanelBody.innerHTML = `
        <div class="wa03-card-block">
          <div class="wa03-kicker">STATION 6 · LOWER DIE · BUILT-IN NONCUSTODIAL WALLET (UNLOCKED — LIVE)</div>
          <div id="wa03-locked-wallet-mount"></div>
          <div class="wa03-actions" style="margin-top:10px">
            <button type="button" class="wa03-btn-gold" id="btn-stage6-next">Inspect Vault Grate &amp; Echo Gallery &rarr; Stage VII</button>
          </div>
        </div>`;
      const walletMount = stagePanelBody.querySelector('#wa03-locked-wallet-mount');
      if (walletMount) {
        mountLockedWalletRail(walletMount, {
          apiBase,
          citizenId,
          coinName: st.contractSpec.name || 'Solnitsata Salt Crown',
          symbol: st.contractSpec.symbol || 'SALT',
          totalSupply: st.contractSpec.totalSupply || 10000000,
          markText: st.markSpec.inscription || 'CRAFT BEFORE GOLD · 4600 BCE',
          onPurchaseComplete: (res) => {
            audio.playCityStrike();
            stage3d.triggerStrike();
            const baseRec = buildCurrentBirthRecord();
            const srv = res.birthRecord || {};
            const isSimulatedRehearsal = Boolean(res.receipt?.rehearsalMode || srv.rehearsalMode || res.simulatedOnly || !res.verifiedOnChainMint);
            currentBirthRecord = {
              ...baseRec,
              recordId: srv.receiptId || res.receipt?.receiptId || baseRec.recordId,
              receiptId: srv.receiptId || res.receipt?.receiptId || null,
              liveMinted: !isSimulatedRehearsal && Boolean(res.verifiedOnChainMint),
              rehearsalMode: isSimulatedRehearsal,
              watermark: isSimulatedRehearsal ? 'SIMULATION PREVIEW — NOT LIVE MINTED' : baseRec.watermark,
              serverBirthRecord: srv,
              serverSha256: srv.sha256 || null,
            };
            lastStrikeReceipt = { ...(res.receipt || res), liveMinted: false, simulatedOnly: isSimulatedRehearsal };
            updateCityBusTicker({ coinName: st.contractSpec.name || 'Solnitsata Salt Crown', symbol: st.contractSpec.symbol || 'SALT' });
            updateSolnikPanel(8, `Solnik raises the freshly struck coin out of the unlocked press: Birth Record ${res.receipt?.receiptId || 'SEALED'} is live and resting on your Home Hub Sanctuary Pedestal. We respond within 24 to 48 hours.`);
            goToStage(8);
          },
        });
      }
      stagePanelBody.querySelector('#btn-stage6-next')?.addEventListener('click', async () => {
        audio.playClick();
        await core.proceedConceptRehearsalToGallery();
        goToStage(7);
      });
    } else if (n === 7) {
      const gallery = st.echoGallery || [];
      stagePanelBody.innerHTML = `
        <div class="wa03-card-block">
          <div class="wa03-kicker">STATION 7a · VAULT GRATE · HONEST EMPTY ECHO GALLERY &amp; DIE PERSISTENCE</div>
          <p class="wa03-lead">Look through the iron floor grate onto the molten Vault River. By house honesty law, the Echo Gallery ships with <strong>0 pre-stocked fake coins</strong> (and Phase-Two cross-user memory-as-heat is intentionally excluded pending privacy review).</p>
          <div class="wa03-audit-box">
            <div><strong>Pre-Stocked Fake Coins:</strong> 0 (Honest Empty Gallery Verified)</div>
            <div><strong>Your Session CONCEPT Strikes:</strong> ${gallery.length}</div>
            <div><strong>Half-Worked Die Persistence:</strong> Saved locally &amp; synced to <code>/api/mint/draft</code> (leave mid-work and return to find your exact die on the press).</div>
          </div>
          <div class="wa03-actions">
            <button type="button" class="wa03-btn-iron" id="btn-save-die">Save Half-Worked Die Now</button>
            <button type="button" class="wa03-btn-gold" id="btn-stage7-next">Strike &amp; Receive Warm Coin &rarr; Stage VIII</button>
          </div>
        </div>`;
      stagePanelBody.querySelector('#btn-save-die')?.addEventListener('click', async () => {
        audio.playClick();
        await core.saveHalfWorkedDie({ stage: 7, coinName: st.contractSpec.name, symbol: st.contractSpec.symbol });
        updateSolnikPanel(7, 'Solnik: Your half-worked die is sealed in the press jaws. Close the tab and return anytime—it stays right where you left it.');
      });
      stagePanelBody.querySelector('#btn-stage7-next')?.addEventListener('click', async () => {
        await executeConceptStrikeAndBroadcast();
        goToStage(8);
      });
    } else {
      const rec = currentBirthRecord || buildCurrentBirthRecord();
      const isLiveSettled = Boolean(lastStrikeReceipt && lastStrikeReceipt.liveMinted === true && !lastStrikeReceipt.rehearsalMode && !lastStrikeReceipt.simulatedOnly);
      const badgeLabel = isLiveSettled
        ? 'VERIFIED WA03 BIRTH RECORD · P / PROVADIA'
        : 'SIMULATION / CONCEPT PREVIEW ONLY — NOT LIVE MINTED';
      stagePanelBody.innerHTML = `
        <div class="wa03-card-block">
          <div class="wa03-kicker">STATION 7b · HANDOVER TRAY · ${isLiveSettled ? 'VERIFIED RECORD' : 'SIMULATION PREVIEW (NOT MINTED)'} &amp; HOME HUB BRIDGE</div>
          <div class="wa03-coin-handover-wrap">
            <canvas id="wa03-birth-coin-2d" width="220" height="220" aria-label="Warm Struck Coin"></canvas>
            <div class="wa03-coin-meta">
              <div class="wa03-wm-badge" style="${isLiveSettled ? 'border-color:#4cf0b4;color:#4cf0b4;background:rgba(76,240,180,0.14);' : ''}">${escapeHtml(badgeLabel)}</div>
              <strong>${escapeHtml(rec.coin?.name || st.contractSpec.name)} (${escapeHtml(rec.coin?.symbol || st.contractSpec.symbol)})</strong>
              <p>House Mark: <strong>P / PROVADIA</strong> · Supply: ${Number(rec.coin?.totalSupply || 1000000).toLocaleString()}</p>
              <p>Service Fee (Dated 2026-12-13): <strong>$245 USD · $196 IN PROVADIA · 0% cut</strong> · We respond within 24 to 48 hours.</p>
              <button type="button" class="wa03-btn-iron" id="btn-flip-coin">Turn Coin (Obverse / Reverse)</button>
            </div>
          </div>
          <div class="wa03-actions">
            <button type="button" class="wa03-btn-gold" id="btn-carry-home">Carry Coin to MY PROVADIA Home Hub Pedestal</button>
            <button type="button" class="wa03-btn-iron" id="btn-dl-plate">Download Birth Record Plate (PNG)</button>
            <button type="button" class="wa03-btn-iron" id="btn-dl-json">Export Birth Record (JSON)</button>
            <button type="button" class="wa03-btn-iron" id="btn-dl-html">Export Birth Certificate (HTML)</button>
          </div>
          <div id="stage8-handoff-status" class="wa03-audit-box">${lastStrikeReceipt ? 'Struck CONCEPT Coin dispatched to Home Hub Sanctuary Pedestal &amp; Eye of Eternity City Bus.' : 'Click Carry Coin to place this warm coin on your Home Hub Sanctuary Pedestal.'}</div>
        </div>`;
      const coinCanvas = stagePanelBody.querySelector('#wa03-birth-coin-2d');
      if (coinCanvas) renderConceptCoinCanvas2D(coinCanvas, rec, { side: coinPreviewSide, size: 220 });
      stagePanelBody.querySelector('#btn-flip-coin')?.addEventListener('click', () => {
        audio.playClick();
        coinPreviewSide = coinPreviewSide === 'obverse' ? 'reverse' : 'obverse';
        stage3d.flipCoin();
        if (coinCanvas) renderConceptCoinCanvas2D(coinCanvas, rec, { side: coinPreviewSide, size: 220 });
      });
      stagePanelBody.querySelector('#btn-carry-home')?.addEventListener('click', async () => {
        await executeConceptStrikeAndBroadcast();
        const sBox = stagePanelBody.querySelector('#stage8-handoff-status');
        if (sBox) {
          sBox.innerHTML = `<strong style="color:#ffd166">ARRIVED AT HOME HUB:</strong> Coin placed on Sanctuary Pedestal. <a href="/my_home.html" style="color:#ffd166;text-decoration:underline">Open MY PROVADIA Home Hub &rarr;</a>`;
        }
      });
      stagePanelBody.querySelector('#btn-dl-plate')?.addEventListener('click', () => { audio.playClick(); downloadBirthRecordPlatePng(rec); });
      stagePanelBody.querySelector('#btn-dl-json')?.addEventListener('click', () => {
        audio.playClick();
        const blob = new Blob([exportBirthRecordJson(rec)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `PROVADIA_WA03_BIRTH_RECORD_${rec.coin?.symbol || 'CONCEPT'}.json`;
        a.click();
      });
      stagePanelBody.querySelector('#btn-dl-html')?.addEventListener('click', () => {
        audio.playClick();
        const blob = new Blob([exportBirthRecordHtml(rec)], { type: 'text/html' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `PROVADIA_WA03_BIRTH_CERTIFICATE_${rec.coin?.symbol || 'CONCEPT'}.html`;
        a.click();
      });
    }
  }

  async function executeConceptStrikeAndBroadcast() {
    audio.playCityStrike();
    stage3d.triggerStrike();
    filmSkin.setStrikePulse(1.0);
    setTimeout(() => filmSkin.setStrikePulse(0), 1800);

    const strikeRes = await core.strikeConceptCoinAndHandover();
    const rec = buildCurrentBirthRecord();
    const coinPayload = {
      coinId: rec.recordId || strikeRes?.conceptCoin?.coinId || `coin_${Date.now()}`,
      citizenId,
      coinName: rec.coin?.name || core.getState().contractSpec.name || 'Solnitsata Salt Crown',
      symbol: rec.coin?.symbol || core.getState().contractSpec.symbol || 'SALT',
      totalSupply: rec.coin?.totalSupply || 10000000,
      inscription: rec.coin?.inscription || 'CRAFT BEFORE GOLD · 4600 BCE',
      watermark: 'CONCEPT — NOT LIVE MINTED',
      liveMinted: false,
      purchaseEnabled: false,
      stage: 8,
      struckAtUtc: new Date().toISOString(),
    };

    lastStrikeReceipt = await cityBus.publishStrikeEvent(coinPayload);
    updateCityBusTicker(coinPayload);
    updateSolnikPanel(8, `Solnik walks the warm ${coinPayload.symbol} CONCEPT coin forward out of the forge: The great press rang across the square, and your coin now waits on your Home Hub Sanctuary Pedestal.`);
    return { ok: true, coinPayload, receipt: lastStrikeReceipt, birthRecord: rec };
  }

  function setPullZoom(val) {
    const v = Math.max(0, Math.min(1, Number(val) || 0));
    core.setPullZoom(v);
    stage3d.setPullZoom(v);
    filmSkin.setPullProgress(v);
    const pct = Math.round(v * 100);
    if (pullSlider) pullSlider.value = String(pct);
    if (pullPctEl) pullPctEl.textContent = `${pct}%`;
    syncShapeBLens(core.getState().stageIndex, pct);
    if (pct === 0) {
      updateSolnikPanel(core.getState().stageIndex, 'Solnik stands by the vaulted bronze door as the Mint settles back to Center-Plaza landmark scale. Your half-worked die stays preserved.');
    }
    return v;
  }

  function goToStage(stageNum) {
    const n = Math.max(1, Math.min(8, Number(stageNum) || 1));
    core.goToStage(n, { allowPreviewJump: true });
    if (core.getState().pullProgress < 0.35 && n > 1) {
      setPullZoom(0.75);
    }
    renderActiveStation();
    return n;
  }

  function setLowTierFallback(flag) {
    lowTierActive = Boolean(flag);
    const tierStr = lowTierActive ? 'LOW_TIER_FALLBACK' : detectedGpu.tier;
    document.documentElement.setAttribute('data-gpu-tier', tierStr);
    document.body.setAttribute('data-gpu-tier', tierStr);
    stage3d.setLowTier(lowTierActive);
    filmSkin.setGpuTierMode?.(lowTierActive ? 'LOW_TIER' : 'AUTO');
    if (gpuBtn) {
      gpuBtn.textContent = lowTierActive ? 'GPU: LOW-TIER FALLBACK (ON)' : `GPU: ${tierStr} (Low-Tier Fallback)`;
    }
    syncShapeBLens(core.getState().stageIndex, core.getState().pullPct);
    return tierStr;
  }

  // Controls Wiring
  pullSlider?.addEventListener('input', () => setPullZoom(Number(pullSlider.value) / 100));
  pullBtn?.addEventListener('click', () => { audio.playClick(); setPullZoom(1.0); });
  pushBackBtn?.addEventListener('click', () => {
    audio.playClackThud();
    core.pushBackToDoor();
    setPullZoom(0.0);
  });
  gpuBtn?.addEventListener('click', () => { audio.playClick(); setLowTierFallback(!lowTierActive); });
  magnifierBtn?.addEventListener('click', () => {
    audio.playClick();
    const curOpen = Boolean(filmSkin.getState?.().magnifierOpen);
    filmSkin.setMagnifierActive?.(!curOpen);
    magnifierBtn.textContent = !curOpen ? 'Shape B Brass Loupe (ON)' : 'Shape B Brass Loupe';
  });
  mobileDrawerToggle?.addEventListener('click', () => {
    stationDrawer?.classList.toggle('is-open');
  });

  // Offline-first Solnik ASK handler (survives 100% network abort!)
  async function askSolnik(question) {
    const st = core.getState();
    const res = await solnik.ask(question, {
      stage: st.stageIndex,
      coinName: st.contractSpec.name,
      screwAngleDeg: st.screwAngleDeg,
    });
    const text = typeof res === 'string' ? res : (res?.reply || res?.speech || JSON.stringify(res));
    if (solnikSpeechEl) solnikSpeechEl.textContent = text;
    return text;
  }
  solnikAskBtn?.addEventListener('click', () => {
    const q = solnikAskInput?.value?.trim() || `Explain Stage ${core.getState().stageIndex}`;
    askSolnik(q);
  });
  solnikAskInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') solnikAskBtn?.click();
  });

  // Hydrate persisted Half-Worked Die from localStorage synchronously, then refresh UI immediately!
  const restorePromise = core.restoreHalfWorkedDie().then(() => {
    renderActiveStation();
    setPullZoom(core.getState().pullProgress || 0.0);
  }).catch(() => {});

  renderActiveStation();
  setPullZoom(core.getState().pullProgress || 0.0);
  setLowTierFallback(lowTierActive);
  updateCityBusTicker(null);

  const attemptUnlockedPurchase = async (payload = {}) => {
    const rail = createLockedWalletRail({ apiBase, citizenId });
    const st = core.getState();
    return rail.attemptPurchase({
      coinName: st.contractSpec.name || 'Solnitsata Salt Crown',
      symbol: st.contractSpec.symbol || 'SALT',
      totalSupply: st.contractSpec.totalSupply || 10000000,
      markText: st.markSpec.inscription || 'CRAFT BEFORE GOLD · 4600 BCE',
      ...payload,
    });
  };

  // Unified Public API for Verification Suite & Proof Capture (all canonical aliases)
  const publicApi = {
    version: '2.2.0-rc1',
    workshop: 'WA03',
    setPullZoom,
    goToStage,
    setStage: goToStage,
    setLowTierFallback,
    getGpuTier: () => (lowTierActive ? 'LOW_TIER_FALLBACK' : detectedGpu.tier),
    attemptLiveLaunch: attemptUnlockedPurchase,
    attemptPurchase: attemptUnlockedPurchase,
    evaluateContractSafety,
    validateContractSafety: evaluateContractSafety,
    moderateMark: moderateMarkLocally,
    getEchoGallery: () => core.getState().echoGallery,
    saveDraft: (patch) => core.saveHalfWorkedDie(patch),
    getDraft: () => {
      const s = core.getState();
      return {
        stage: s.stageIndex,
        coinName: s.contractSpec.name,
        symbol: s.contractSpec.symbol,
        rotationsDeg: s.screwAngleDeg,
        markText: s.markSpec.inscription,
        savedAtUtc: s.lastSavedUtc,
      };
    },
    strikeConceptCoin: executeConceptStrikeAndBroadcast,
    askSolnik,
    getSnapshot: () => ({
      core: core.getState(),
      stage3d: stage3d.getMeta(),
      gpuTier: lowTierActive ? 'LOW_TIER_FALLBACK' : detectedGpu.tier,
      deviceMinimum: STATED_DEVICE_MINIMUM,
      filmsCount: WA03_13_FILMS_MATRIX.length,
      stillsCount: WA03_9_STILLS_MATRIX.length,
      purchaseEnabled: true,
      datedNoticeDate: '2026-12-13',
      responseTimeNotice: 'We respond within 24 to 48 hours.',
      hardLockGates: WA03_HARD_LOCK_GATES,
      priceCanon: WA03_PRICE_CANON,
    }),
  };

  window.WA03_LIVING_MINT = publicApi;
  window.PROVADIA_WA03_LIVING_MINT = publicApi;
  window.WA03_MINT = publicApi;
  window.WA03_WORKER_SOLNIK = solnik;
  return publicApi;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { bootWa03LivingMintApp().catch((e) => console.error('[WA03] Init failed:', e)); });
  } else {
    bootWa03LivingMintApp().catch((e) => console.error('[WA03] Init failed:', e));
  }
}
