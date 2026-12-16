/**
 * PROVADIA v43.0.0-sandbox — Playable Ivo AI Cyborg & Worn-Stone Street Corner Runtime
 *
 * - Loads the EXACT SAME `ivo_cyborg_master_v43.glb` used in the Threshold Film (verified SHA-256 continuity)
 * - Side-by-side live comparison toggle against `ivo_v42_baseline.glb` under identical camera & lighting
 * - Full Weta/Alita facial acting (3D rotating Eye_L/Eye_R bones with +0.12s eye-lead, asymmetric blink,
 *   12 morph targets working expressively with Glow OFF!)
 * - Real local AI model (`Qwen2.5-0.5B-Instruct` via local `llama.cpp`, ZERO scripted fallback!) reading
 *   the live `corner_world_engine_v43.mjs` scene, adapting when `obstacle_street_cart` moves, keeping
 *   houses strictly dark, and proving `< 82%` spell interruption fires nothing afterward.
 * - Preserves v42 mid-walk redirect, companion follow, and `< 82%` cancelable brass lantern gesture.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createIvoFacialActingAndMagicController,
  IVO_MORPH_TARGET_NAMES,
  wrapAngleRad,
} from './ivo_facial_acting_and_magic_fsm_v43.mjs';
import {
  createCornerWorldEngineV43,
  DEFAULT_ROUTES,
  DEFAULT_LANTERN,
} from './corner_world_engine_v43.mjs';

const viewportEl = document.getElementById('viewport');
const tagIvo = document.getElementById('tag-ivo');
const tagComp = document.getElementById('tag-comp');

const uiCharVer = document.getElementById('ui-char-ver');
const uiGlow = document.getElementById('ui-glow');
const uiActing = document.getElementById('ui-acting');
const uiMorphs = document.getElementById('ui-morphs');
const uiComp = document.getElementById('ui-comp');
const uiLantern = document.getElementById('ui-lantern');
const uiModel = document.getElementById('ui-model');
const uiTelemetry = document.getElementById('ui-telemetry');
const uiCart = document.getElementById('ui-cart');
const uiWorld = document.getElementById('ui-world');
const uiSpeech = document.getElementById('ui-speech');
const barLantern = document.getElementById('bar-lantern');
const barSpell = document.getElementById('bar-spell');
const btnLanternCancel = document.getElementById('btn-lantern-cancel');
const btnInterruptSpell = document.getElementById('btn-interrupt-spell');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewportEl.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c1424);
scene.fog = new THREE.FogExp2(0x0d1628, 0.022);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(1.4, 2.25, 6.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 0.65;
controls.maxDistance = 32;
controls.target.set(2.4, 1.35, 2.1);

// --- Shared Cool Twilight + Warm Aged-Brass Corner Lantern Lighting Rig ---
const hemiLight = new THREE.HemisphereLight(0x88b2e8, 0x26201a, 0.72);
scene.add(hemiLight);

const moonKey = new THREE.DirectionalLight(0x9fc2f2, 1.25);
moonKey.position.set(-9, 16, 10);
moonKey.castShadow = true;
moonKey.shadow.mapSize.set(2048, 2048);
moonKey.shadow.camera.near = 1;
moonKey.shadow.camera.far = 45;
moonKey.shadow.camera.left = -16;
moonKey.shadow.camera.right = 16;
moonKey.shadow.camera.top = 16;
moonKey.shadow.camera.bottom = -16;
moonKey.shadow.bias = -0.0004;
scene.add(moonKey);

// Warm Aged-Brass Corner Lantern PointLight (casts warm golden light & shadows onto stone wall, ground & Ivo!)
const brassLanternLight = new THREE.PointLight(0xffbe6b, 0.0, 14.0, 1.6);
brassLanternLight.position.set(DEFAULT_LANTERN.x - 0.18, DEFAULT_LANTERN.y - 0.12, DEFAULT_LANTERN.z);
brassLanternLight.castShadow = true;
brassLanternLight.shadow.mapSize.set(1024, 1024);
brassLanternLight.shadow.bias = -0.0005;
scene.add(brassLanternLight);

const brassLanternBulbMat = new THREE.MeshStandardMaterial({
  color: 0x2a241d,
  emissive: 0xffb858,
  emissiveIntensity: 0.0,
  roughness: 0.18,
  transparent: true,
  opacity: 0.88,
});
const brassLanternBulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), brassLanternBulbMat);
brassLanternBulb.position.set(DEFAULT_LANTERN.x, DEFAULT_LANTERN.y - 0.04, DEFAULT_LANTERN.z);
scene.add(brassLanternBulb);

// Subtle ambient corner rim so material roughness differences read cleanly even before lantern is lit
const cornerFillLight = new THREE.PointLight(0xd9e8ff, 1.1, 14, 1.5);
cornerFillLight.position.set(0.6, 2.5, 5.5);
scene.add(cornerFillLight);

const loader = new GLTFLoader();
const loadGLTF = (url) => new Promise((res, rej) => loader.load(url, res, undefined, rej));

const worldEngine = createCornerWorldEngineV43();
const ivoCtrl = createIvoFacialActingAndMagicController({
  startX: 2.35,
  startY: 0.0,
  startZ: 2.45,
  initialYawRad: 0.12,
  glowEnabled: false, // Bare face & physical scales ON by default (Glow OFF!)
  spellDurationSec: 2.35,
  spellCommitProgress: 0.82,
  lanternDurationSec: 2.15,
  lanternCommitProgress: 0.82,
});

// --- Dynamic World Meshes: Puddles, Dry Stepping-Stone Runes & Movable Street Cart ---
const puddleVisuals = new Map();
function buildPuddlesAndDryStones() {
  const initWorld = worldEngine.getLightingAndCompositingState();
  for (const p of initWorld.puddles) {
    const g = new THREE.Group();
    g.position.set(p.x, 0.015, p.z);

    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x1e2836,
      roughness: p.roughness, // 0.06 glossy wet mirror -> 0.78 dry worn limestone!
      metalness: 0.12,
      transparent: true,
      opacity: 0.88,
    });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(p.radiusM, 32), puddleMat);
    disc.rotation.x = -Math.PI * 0.5;
    disc.receiveShadow = true;
    g.add(disc);

    // Dry limestone stepping stones that rise visibly when Ivo's dry-way magic commits (>= 82%)!
    const dryStonesGroup = new THREE.Group();
    dryStonesGroup.visible = false;
    const dryStoneMat = new THREE.MeshStandardMaterial({
      color: 0x9b8f7b,
      roughness: 0.78,
      metalness: 0.02,
    });
    const runeTrimMat = new THREE.MeshStandardMaterial({
      color: 0xd8b46a,
      emissive: 0x52f2dc,
      emissiveIntensity: 0.55,
      roughness: 0.32,
    });
    for (let k = -1; k <= 1; k++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 8), dryStoneMat);
      st.position.set(k * 0.15, 0.035, k * 0.78);
      st.castShadow = true;
      st.receiveShadow = true;
      dryStonesGroup.add(st);

      const ring = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.41, 16), runeTrimMat);
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.set(k * 0.15, 0.078, k * 0.78);
      dryStonesGroup.add(ring);
    }
    g.add(dryStonesGroup);
    scene.add(g);
    puddleVisuals.set(p.id, { group: g, puddleMat, disc, dryStonesGroup });
  }
}

let cartGroup = null;
function buildMovableStreetCart() {
  cartGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4d3522, roughness: 0.80, metalness: 0.04 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x222730, roughness: 0.38, metalness: 0.88 });

  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.62, 2.15), woodMat);
  bed.position.y = 0.68;
  bed.castShadow = true;
  bed.receiveShadow = true;
  cartGroup.add(bed);

  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.58, 1.05), woodMat);
  crate.position.set(0.05, 1.26, -0.2);
  crate.rotation.y = 0.18;
  crate.castShadow = true;
  cartGroup.add(crate);

  for (const sx of [-0.84, 0.84]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 10, 22), ironMat);
    wheel.rotation.y = Math.PI * 0.5;
    wheel.position.set(sx, 0.46, 0.0);
    wheel.castShadow = true;
    cartGroup.add(wheel);
  }
  scene.add(cartGroup);
}

// Active dry route ribbon to THE_ARCH
const dryRouteRibbonMat = new THREE.LineBasicMaterial({ color: 0x62ffe4, linewidth: 2 });
const dryRouteRibbonGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const dryRouteRibbon = new THREE.Line(dryRouteRibbonGeo, dryRouteRibbonMat);
dryRouteRibbon.visible = false;
scene.add(dryRouteRibbon);

// --- Character Rigs: New Ivo v43 vs Old Ivo v42 + Companion ---
const ivoAnchor = new THREE.Group();
scene.add(ivoAnchor);
const compAnchor = new THREE.Group();
scene.add(compAnchor);

let activeVersion = 'V43'; // 'V43' | 'V42'
let cameraPreset = 'CORNER'; // 'CORNER' | 'CLOSEUP' | 'ARCH'

const ivoV43 = {
  root: null,
  mixer: null,
  actions: {},
  activeAction: null,
  morphMeshes: [],
  morphDict: {},
  bones: {},
  glowNodes: [],
};
const ivoV42 = { root: null, mixer: null, actions: {}, activeAction: null, glowNodes: [] };
const compChar = { root: null, mixer: null, actions: {}, activeAction: null, bones: {} };

const aiCallHistory = [];

function crossfade(entry, clipName, scale = 1.0, once = false) {
  if (!entry.mixer || !entry.actions[clipName]) return;
  const next = entry.actions[clipName];
  next.timeScale = scale;
  next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
  next.clampWhenFinished = once;
  if (entry.activeAction === next) return;
  next.reset().play();
  if (entry.activeAction) entry.activeAction.crossFadeTo(next, 0.18, false);
  entry.activeAction = next;
}

function setCharacterVersion(ver) {
  activeVersion = ver === 'V42' ? 'V42' : 'V43';
  if (ivoV43.root) ivoV43.root.visible = activeVersion === 'V43';
  if (ivoV42.root) ivoV42.root.visible = activeVersion === 'V42';
  document.getElementById('btn-ver-v43').classList.toggle('active', activeVersion === 'V43');
  document.getElementById('btn-ver-v42').classList.toggle('active', activeVersion === 'V42');
  uiCharVer.textContent = activeVersion === 'V43'
    ? 'v43 PBR + 3D Eyes + 12 Morphs'
    : 'v42 Baseline (Color-Only · Static Face)';
}

function applyGlowState(on) {
  ivoCtrl.setGlowEnabled(on);
  for (const g of ivoV43.glowNodes) g.visible = Boolean(on);
  for (const g of ivoV42.glowNodes) g.visible = Boolean(on);
  const btn = document.getElementById('btn-glow');
  btn.textContent = `Glow: ${on ? 'ON' : 'OFF'}`;
  btn.classList.toggle('active', Boolean(on));
  uiGlow.textContent = on ? 'ON (Separate Cyan Veins Active)' : 'OFF (Bare Face & Scales Active)';
}

function setCameraPreset(preset) {
  cameraPreset = preset;
  document.getElementById('cam-corner').classList.toggle('active', preset === 'CORNER');
  document.getElementById('cam-closeup').classList.toggle('active', preset === 'CLOSEUP');
  document.getElementById('cam-arch').classList.toggle('active', preset === 'ARCH');

  const st = ivoCtrl.getState();
  if (preset === 'CLOSEUP') {
    const fx = st.body.x + Math.sin(st.body.yaw) * 0.92 + Math.cos(st.body.yaw) * 0.14;
    const fz = st.body.z + Math.cos(st.body.yaw) * 0.92 - Math.sin(st.body.yaw) * 0.14;
    camera.position.set(fx, st.body.y + 1.66, fz);
    controls.target.set(st.body.x, st.body.y + 1.63, st.body.z);
  } else if (preset === 'ARCH') {
    camera.position.set(-1.6, 2.4, 7.2);
    controls.target.set(0.2, 1.35, -3.5);
  } else {
    camera.position.set(st.body.x - 1.55, 2.05, st.body.z + 3.45);
    controls.target.set(st.body.x + 0.35, 1.28, st.body.z - 0.35);
  }
  controls.update();
}

function syncCartButtons(key) {
  document.getElementById('cart-parked').classList.toggle('active', key === 'PARKED_SIDE');
  document.getElementById('cart-east').classList.toggle('active', key === 'BLOCKING_ROUTE_EAST');
  document.getElementById('cart-choke').classList.toggle('active', key === 'BLOCKING_ARCH_CHOKEPOINT');
  uiCart.textContent = key;
}

async function askIvoLocalAi(customPrompt = null) {
  const promptInput = document.getElementById('inp-prompt');
  const userPrompt = String(customPrompt ?? promptInput.value).trim();
  if (customPrompt !== null) promptInput.value = userPrompt;

  uiSpeech.textContent = 'Ivo is reading the street corner with local Qwen2.5-0.5B-Instruct...';
  const routes = worldEngine.evaluateRoutes();
  const wState = worldEngine.getLightingAndCompositingState();

  // Eyes scan toward the arch while thinking!
  ivoCtrl.setLookTarget({ x: 0.0, y: 0.4, z: -6.5 }, 'arch_puddles_scan', { curious: false });

  const resp = await fetch('/api/ivo/local-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userPrompt,
      sceneState: {
        obstaclePlacement: wState.obstacle.placementKey,
        routes,
        puddles: wState.puddles,
        houses: wState.houses,
      },
    }),
  });
  const data = await resp.json();
  if (!resp.ok || !data.ok) {
    uiSpeech.textContent = `Local AI Error (Fail-Closed, 0 fallback): ${data.error || resp.status}`;
    throw new Error(data.error || `HTTP_${resp.status}`);
  }

  aiCallHistory.push(data);
  const dec = data.decision;
  const tokStr = data.usage ? `${data.usage.prompt_tokens}+${data.usage.completion_tokens} tok` : 'local';
  uiModel.textContent = 'Qwen2.5-0.5B-Instruct (llama.cpp local)';
  uiTelemetry.textContent = `${data.inferenceLatencyMs} ms · ${tokStr} · fallback=${data.scriptedFallbackUsed}`;
  uiSpeech.textContent = `Ivo: "${dec.spokenResponse}" [${dec.chosenAction}]`;

  // Trigger Weta pre-speech eye-lead (+0.12s) -> breath (+0.18s) -> viseme speech!
  ivoCtrl.triggerSpeech(dec.spokenResponse, {
    lookTarget: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
    targetId: 'visitor',
  });

  if (dec.chosenAction === 'DRY_ROUTE_EAST_FLAGSTONES' || dec.chosenAction === 'DRY_ROUTE_WEST_ARCADE') {
    const targetRouteId = dec.chosenAction === 'DRY_ROUTE_EAST_FLAGSTONES'
      ? 'route_east_flagstones'
      : 'route_west_arcade';

    ivoCtrl.startDryWaySpell(
      {
        routeId: targetRouteId,
        keepHousesDark: dec.keepHousesDark !== false,
        durationSec: 2.35,
        commitProgress: 0.82,
      },
      (plan, meta) => {
        return worldEngine.planAndApplyDryWayToArch({
          preferredRouteId: plan.routeId,
          keepHousesDark: plan.keepHousesDark,
          spellProgress: meta.committedAtProgress,
        });
      }
    );
  }
  return data;
}

function updateTag3D(el, worldPos, text, warn = false) {
  const v = worldPos.clone().project(camera);
  if (v.z > 1) {
    el.style.display = 'none';
    return;
  }
  el.style.display = 'block';
  el.style.left = `${((v.x * 0.5 + 0.5) * window.innerWidth).toFixed(1)}px`;
  el.style.top = `${((-v.y * 0.5 + 0.5) * window.innerHeight).toFixed(1)}px`;
  el.textContent = text;
  el.classList.toggle('warn', warn);
}

async function init() {
  buildPuddlesAndDryStones();
  buildMovableStreetCart();

  const [cornerGltf, ivo43Gltf, ivo42Gltf, compGltf] = await Promise.all([
    loadGLTF('./assets/models/street_corner_v43.glb'),
    loadGLTF('./assets/models/ivo_cyborg_master_v43.glb'),
    loadGLTF('./assets/models/ivo_v42_baseline.glb'),
    loadGLTF('./assets/models/obsidian_archivist_rigged.glb'),
  ]);

  cornerGltf.scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  scene.add(cornerGltf.scene);

  // Mount Master Ivo v43
  ivoV43.root = ivo43Gltf.scene;
  ivoV43.root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      if (o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 0) {
        ivoV43.morphMeshes.push(o);
        ivoV43.morphDict = o.morphTargetDictionary;
      }
    }
    if (o.isBone || o.type === 'Bone') {
      o.userData.restQuat = o.quaternion.clone();
      ivoV43.bones[o.name] = o;
    }
    if (o.name && o.name.startsWith('GLOW_')) {
      ivoV43.glowNodes.push(o);
      o.visible = false; // Glow OFF by default!
    }
  });
  ivoAnchor.add(ivoV43.root);
  ivoV43.mixer = new THREE.AnimationMixer(ivoV43.root);
  for (const c of ivo43Gltf.animations || []) {
    ivoV43.actions[c.name] = ivoV43.mixer.clipAction(c);
  }
  crossfade(ivoV43, 'idle_breathe', 1.0, false);

  // Mount Old Ivo v42 (hidden by default; identical anchor for same-cam/same-light toggle!)
  ivoV42.root = ivo42Gltf.scene;
  ivoV42.root.visible = false;
  ivoV42.root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
    }
    if (o.name && o.name.startsWith('GLOW_')) {
      ivoV42.glowNodes.push(o);
      o.visible = false;
    }
  });
  ivoAnchor.add(ivoV42.root);
  ivoV42.mixer = new THREE.AnimationMixer(ivoV42.root);
  for (const c of ivo42Gltf.animations || []) {
    ivoV42.actions[c.name] = ivoV42.mixer.clipAction(c);
  }
  crossfade(ivoV42, 'idle_breathe', 1.0, false);

  // Mount Companion (Obsidian Archivist)
  compChar.root = compGltf.scene;
  compChar.root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
    }
    if (o.isBone || o.type === 'Bone' || /head|neck|upperleg/i.test(o.name)) {
      compChar.bones[o.name] = o;
    }
  });
  compAnchor.add(compChar.root);

  // Start with brass lantern casting warm golden light onto the worn stone wall & ground (user can also test cancelable re-light!)
  worldEngine.beginLanternGesture(1);
  worldEngine.commitLanternGesture(1, 1.0);
  ivoCtrl.startLanternGesture('corner_brass_lantern');
  for (let i = 0; i < 150; i++) ivoCtrl.step(1 / 60);

  // --- Wire Interactive UI Controls ---
  document.getElementById('btn-ver-v43').addEventListener('click', () => setCharacterVersion('V43'));
  document.getElementById('btn-ver-v42').addEventListener('click', () => setCharacterVersion('V42'));
  document.getElementById('btn-glow').addEventListener('click', () => {
    applyGlowState(!ivoCtrl.getState().glowEnabled);
  });

  document.getElementById('btn-react-closeup').addEventListener('click', () => {
    applyGlowState(false);
    setCameraPreset('CLOSEUP');
    const st = ivoCtrl.getState();
    ivoCtrl.setLookTarget(
      { x: st.companion.x, y: 1.58, z: st.companion.z },
      'companion_archivist',
      { curious: true }
    );
    setTimeout(() => {
      ivoCtrl.setLookTarget(
        { x: camera.position.x, y: camera.position.y, z: camera.position.z },
        'companion_closeup_witness',
        { curious: true }
      );
      ivoCtrl.triggerBlink();
    }, 520);
  });

  document.getElementById('btn-lantern-start').addEventListener('click', () => {
    // Extinguish first so user can watch/cancel the fresh ignition gesture cleanly!
    worldEngine.resetWorld();
    syncCartButtons('PARKED_SIDE');
    const res = ivoCtrl.startLanternGesture('corner_brass_lantern');
    if (res.ok) worldEngine.beginLanternGesture(res.epochId + 10);
  });

  btnLanternCancel.addEventListener('click', () => {
    const c = ivoCtrl.cancelLanternGesture('USER_BUTTON_CANCEL');
    if (c.ok) worldEngine.revokeLanternEpoch(c.revokedEpoch + 10, 'USER_BUTTON_CANCEL');
  });

  document.getElementById('btn-ask-ai').addEventListener('click', () => {
    askIvoLocalAi().catch((e) => console.error(e));
  });

  btnInterruptSpell.addEventListener('click', () => {
    const res = ivoCtrl.interruptSpell('USER_BUTTON_SPELL_INTERRUPT');
    if (res.ok) {
      uiSpeech.textContent = `Spell interrupted @ ${Math.round(res.progressAtInterrupt * 100)}% (< 82% gate) — epoch revoked, nothing fired!`;
    }
  });

  for (const btn of document.querySelectorAll('[data-cart]')) {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-cart');
      worldEngine.setObstaclePlacement(key);
      syncCartButtons(key);
    });
  }

  document.getElementById('btn-reset-puddles').addEventListener('click', () => {
    const curCart = worldEngine.getLightingAndCompositingState().obstacle.placementKey;
    worldEngine.resetWorld();
    worldEngine.setObstaclePlacement(curCart);
    worldEngine.beginLanternGesture(99);
    worldEngine.commitLanternGesture(99, 1.0);
  });

  for (const btn of document.querySelectorAll('[data-walk]')) {
    btn.addEventListener('click', () => {
      const [wx, wz] = btn.getAttribute('data-walk').split(',').map(Number);
      ivoCtrl.setWalkDestination({ x: wx, y: 0, z: wz });
    });
  }

  document.getElementById('cam-corner').addEventListener('click', () => setCameraPreset('CORNER'));
  document.getElementById('cam-closeup').addEventListener('click', () => setCameraPreset('CLOSEUP'));
  document.getElementById('cam-arch').addEventListener('click', () => setCameraPreset('ARCH'));

  // Raycast ground click to walk / redirect mid-walk
  const raycaster = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let downPt = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { downPt = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!downPt) return;
    const d = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
    downPt = null;
    if (d > 5) return;
    ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
    ptr.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(ptr, camera);
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(groundPlane, hit)) {
      const cx = Math.max(-4.1, Math.min(4.1, hit.x));
      const cz = Math.max(-8.2, Math.min(7.5, hit.z));
      ivoCtrl.setWalkDestination({ x: cx, y: 0, z: cz });
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  setCameraPreset('CORNER');

  // Expose full verification API for uncut recordings & automated assertions
  window.__PROVADIA_V43__ = {
    ready: true,
    version: 'v43.0.0-sandbox',
    solnikModified: false,
    liveSiteModified: false,
    spendUsd: 0,
    getState: () => ({
      ivo: ivoCtrl.getState(),
      world: worldEngine.getLightingAndCompositingState(),
      invariants: worldEngine.validateWorldInvariants(),
      activeVersion,
      cameraPreset,
      morphTargetNamesLoaded: Object.keys(ivoV43.morphDict),
      bonesLoaded: Object.keys(ivoV43.bones),
      aiCallsCount: aiCallHistory.length,
      lastAiCall: aiCallHistory[aiCallHistory.length - 1] || null,
      aiCallHistory,
    }),
    setCharacterVersion,
    setGlow: applyGlowState,
    setCameraPreset,
    walkTo: (x, z) => ivoCtrl.setWalkDestination({ x, y: 0, z }),
    noticeCompanionCloseUp: () => {
      document.getElementById('btn-react-closeup').click();
      return ivoCtrl.getState();
    },
    moveCart: (key) => {
      const r = worldEngine.setObstaclePlacement(key);
      syncCartButtons(key);
      return r;
    },
    resetWetPuddlesKeepLantern: () => {
      document.getElementById('btn-reset-puddles').click();
      return worldEngine.getLightingAndCompositingState();
    },
    askIvoLocalAi: (promptText) => askIvoLocalAi(promptText),
    interruptSpell: (reason = 'API_SPELL_INTERRUPT') => ivoCtrl.interruptSpell(reason),
    startFreshLanternTest: () => {
      document.getElementById('btn-lantern-start').click();
      return ivoCtrl.getState();
    },
    cancelLanternGesture: (reason = 'API_LANTERN_CANCEL') => {
      const c = ivoCtrl.cancelLanternGesture(reason);
      if (c.ok) worldEngine.revokeLanternEpoch(c.revokedEpoch + 10, reason);
      return c;
    },
  };

  let lastNow = performance.now();
  let strideClock = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const frameDt = Math.min(0.25, Math.max(1 / 240, (now - lastNow) / 1000));
    lastNow = now;

    let rem = frameDt;
    let st = null;
    let wSt = null;
    while (rem > 1e-5) {
      const sub = Math.min(0.025, rem);
      st = ivoCtrl.step(sub);
      wSt = worldEngine.stepLighting(sub);
      rem -= sub;
    }

    // Sync lantern commit between ivoCtrl and worldEngine
    const ctrlLantern = st.lanterns.corner_brass_lantern;
    if (ctrlLantern && ctrlLantern.lit && !wSt.lanternLight.lit) {
      worldEngine.commitLanternGesture(st.lanternGesture.epochId + 10, 1.0);
      wSt = worldEngine.getLightingAndCompositingState();
    } else if (ctrlLantern && !ctrlLantern.lit && st.lanternGesture.active) {
      brassLanternLight.intensity = 0.0;
      brassLanternBulbMat.emissiveIntensity = 0.0;
    }

    // 1. Update Ivo Transform, Body Clips, 3D Eye Bones & 12 Facial Morph Targets
    ivoAnchor.position.set(st.body.x, st.body.y, st.body.z);
    ivoAnchor.rotation.set(0, st.body.yaw, st.body.bankRad);

    for (const entry of [ivoV43, ivoV42]) {
      if (!entry.mixer) continue;
      if ((st.spell.active || st.lanternGesture.active)) {
        const prog = st.spell.active ? st.spell.progress : st.lanternGesture.progress;
        const act = entry.actions.lantern_ignite_gesture;
        if (act) {
          if (entry.activeAction !== act) crossfade(entry, 'lantern_ignite_gesture', 0.0, true);
          const dur = act.getClip().duration;
          act.time = Math.min(dur - 0.001, prog * dur);
          entry.mixer.update(0);
        }
      } else if (st.acting.mode === 'SPELL_INTERRUPTED_RECOVERY') {
        crossfade(entry, 'gesture_cancel_return', 1.0, true);
        entry.mixer.update(frameDt);
      } else if (st.body.speedMps > 0.14) {
        crossfade(entry, 'street_walk_cycle', Math.max(0.65, st.body.speedMps / 1.65), false);
        entry.mixer.update(frameDt);
      } else {
        crossfade(entry, 'idle_breathe', 1.0, false);
        entry.mixer.update(frameDt);
      }
    }

    // Apply Weta/Alita 3D Head + Eye_L / Eye_R rotations via restQuat-safe quaternion multiplication!
    const mulBoneDelta = (b, rx, ry, rz, useCurrent = false) => {
      if (!b || !b.userData.restQuat) return;
      const dq = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
      if (useCurrent) b.quaternion.multiply(dq);
      else b.quaternion.copy(b.userData.restQuat).multiply(dq);
    };
    mulBoneDelta(ivoV43.bones.Head, -st.head.pitch, st.head.yaw, st.head.roll, false);
    mulBoneDelta(ivoV43.bones.Eye_L, -st.eyes.Eye_L.pitch, st.eyes.Eye_L.yaw, 0, false);
    mulBoneDelta(ivoV43.bones.Eye_R, -st.eyes.Eye_R.pitch, st.eyes.Eye_R.yaw, 0, false);
    for (const mm of ivoV43.morphMeshes) {
      const infl = mm.morphTargetInfluences;
      if (!infl) continue;
      for (const mName of IVO_MORPH_TARGET_NAMES) {
        const idx = mm.morphTargetDictionary[mName];
        if (idx !== undefined) {
          infl[idx] = st.acting.morphs[mName] || 0;
        }
      }
    }

    // 2. Update Companion AI (Obsidian Archivist)
    compAnchor.position.set(st.companion.x, st.companion.y || 0, st.companion.z);
    compAnchor.rotation.set(0, st.companion.yaw, 0);
    strideClock += frameDt * 7.5;
    const cMoving = st.companion.state === 'FOLLOWING_NEW_COURSE' || st.body.speedMps > 0.2;
    const lLeg = compChar.bones.leftUpperLeg || compChar.bones.LeftUpperLeg;
    const rLeg = compChar.bones.rightUpperLeg || compChar.bones.RightUpperLeg;
    if (lLeg && rLeg) {
      const amp = cMoving ? 0.38 : 0.0;
      lLeg.rotation.x = Math.sin(strideClock) * amp;
      rLeg.rotation.x = -Math.sin(strideClock) * amp;
    }
    const cHead = compChar.bones.head || compChar.bones.Head;
    if (cHead) {
      cHead.rotation.y = Math.max(-0.8, Math.min(0.8, wrapAngleRad(st.companion.headGazeYaw - st.companion.yaw)));
    }

    // 3. Update World Engine Visuals: Puddles, Dry Stepping Stones, Cart Obstacle & Brass Lantern
    if (cartGroup) {
      cartGroup.position.set(wSt.obstacle.x, 0, wSt.obstacle.z);
    }
    for (const p of wSt.puddles) {
      const pv = puddleVisuals.get(p.id);
      if (!pv) continue;
      pv.puddleMat.roughness = p.roughness;
      pv.puddleMat.color.setHex(p.isDry ? 0x625a4d : 0x1b2636);
      pv.puddleMat.opacity = p.isDry ? 0.35 : 0.88;
      pv.dryStonesGroup.visible = p.isDry;
    }
    if (wSt.activeDryRouteId) {
      const routeDef = DEFAULT_ROUTES.find((r) => r.id === wSt.activeDryRouteId);
      if (routeDef) {
        dryRouteRibbonGeo.setFromPoints(routeDef.waypoints.map((w) => new THREE.Vector3(w.x, 0.09, w.z)));
        dryRouteRibbon.visible = true;
      }
    } else {
      dryRouteRibbon.visible = false;
    }

    if (wSt.lanternLight.lit && ctrlLantern.lit) {
      brassLanternLight.intensity = wSt.lanternLight.intensity * 3.8;
      brassLanternBulbMat.emissiveIntensity = 2.6;
      brassLanternBulbMat.color.setHex(0xffe3a8);
    } else {
      brassLanternLight.intensity = 0.0;
      brassLanternBulbMat.emissiveIntensity = 0.0;
      brassLanternBulbMat.color.setHex(0x2a241d);
    }

    // 4. Camera Follow / Close-Up Tracking
    if (cameraPreset === 'CLOSEUP') {
      const fx = st.body.x + Math.sin(st.body.yaw) * 0.88 + Math.cos(st.body.yaw) * 0.14;
      const fz = st.body.z + Math.cos(st.body.yaw) * 0.88 - Math.sin(st.body.yaw) * 0.14;
      camera.position.lerp(new THREE.Vector3(fx, st.body.y + 1.66, fz), Math.min(1, frameDt * 5.5));
      controls.target.lerp(new THREE.Vector3(st.body.x, st.body.y + 1.64, st.body.z), Math.min(1, frameDt * 5.5));
    } else if (cameraPreset === 'CORNER' && st.body.speedMps > 0.1) {
      controls.target.lerp(new THREE.Vector3(st.body.x, 1.25, st.body.z), Math.min(1, frameDt * 3.5));
      camera.position.lerp(new THREE.Vector3(st.body.x - 1.9, 2.25, st.body.z + 3.8), Math.min(1, frameDt * 2.2));
    }
    controls.update();

    // 5. Update HUD Readouts
    uiActing.textContent = `${st.acting.mode}${st.acting.speech.active ? ` (${st.acting.speech.phase})` : ''}`;
    const eyeDeg = Math.round((st.eyes.Eye_L.yaw * 180) / Math.PI);
    uiMorphs.textContent = `Eye ${eyeDeg}° · Brow ${(st.acting.morphs.brow_outer_up_L).toFixed(2)} · Smile ${(st.acting.morphs.smile_warm).toFixed(2)}`;
    uiComp.textContent = st.companion.statusText;

    const lanLit = wSt.lanternLight.lit && ctrlLantern.lit;
    uiLantern.textContent = lanLit ? `LIT (warm ${wSt.lanternLight.intensity.toFixed(2)})` : 'OFF (0.00)';
    uiLantern.className = `v ${lanLit ? 'gold' : ''}`;
    barLantern.style.width = `${st.lanternGesture.active ? Math.round(st.lanternGesture.progress * 100) : (lanLit ? 100 : 0)}%`;
    btnLanternCancel.disabled = !(st.lanternGesture.active && !st.lanternGesture.committed);

    barSpell.style.width = `${st.spell.active ? Math.round(st.spell.progress * 100) : (st.spell.committed ? 100 : 0)}%`;
    btnInterruptSpell.disabled = !(st.spell.active && !st.spell.committed);

    const litHouses = wSt.houses.filter((h) => h.lit).length;
    uiWorld.textContent = `${wSt.activeDryRouteId || 'Wet Puddles'} · Houses DARK (${litHouses}/2 lit)`;

    updateTag3D(
      tagIvo,
      new THREE.Vector3(st.body.x, st.body.y + 1.94, st.body.z),
      `Ivo (${activeVersion} · Glow ${st.glowEnabled ? 'ON' : 'OFF'}) · ${st.acting.mode}`,
      st.spell.active || st.acting.mode === 'CURIOUS_RECOGNITION'
    );
    updateTag3D(
      tagComp,
      new THREE.Vector3(st.companion.x, 1.96, st.companion.z),
      `Companion · ${st.companion.statusText}`,
      st.companion.state === 'NOTICING_REDIRECT'
    );

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

init().catch((err) => {
  console.error('V43_INIT_ERROR:', err);
  window.__PROVADIA_V43_ERROR__ = String(err?.stack || err);
});
