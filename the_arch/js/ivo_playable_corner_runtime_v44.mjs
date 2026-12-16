/**
 * PROVADIA v44.0.0-sandbox — Playable Ivo AI Cyborg & Worn-Stone Street Corner Runtime
 *
 * - Loads the EXACT SAME byte-identical `ivo_cyborg_master_v44.glb` used in the Finished Crossing Shot
 * - Live toggle against `ivo_v42_baseline.glb` under identical camera & lighting (Glow OFF)
 * - Full 16-morph Wētā/Alita acting (2-layer 3D golden-amber iris disc + wet cornea, +0.14s eye-lead,
 *   16ms asymmetric blink, `lip_press_hesitate` hesitation micro-acting, mechanical-vs-organic arm inertia)
 * - Unscripted real local AI (`Qwen2.5-0.5B-Instruct` via local `llama.cpp` b13304, ZERO scripted fallback!)
 *   choosing validated world actions (`DRY_ROUTE_EAST_FLAGSTONES`, `DRY_ROUTE_WEST_ARCADE`,
 *   `LIGHT_CORNER_LANTERN`, `CANNOT_COMPLETE_ROUTE_BLOCKED`), visibly mutating the street corner,
 *   adapting when `obstacle_street_cart` blocks a route, and enforcing `< 82%` spell/lantern interruption!
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createIvoFacialActingAndMagicControllerV44,
  IVO_MORPH_TARGET_NAMES_V44,
  wrapAngleRad,
} from './ivo_facial_acting_and_magic_fsm_v44.mjs';
import {
  createCornerWorldEngineV44,
  ROUTES_V44,
  LANTERN_V44,
} from './corner_world_engine_v44.mjs';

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
renderer.toneMappingExposure = 1.16;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewportEl.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c1424);
scene.fog = new THREE.FogExp2(0x0d1628, 0.022);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(1.4, 2.25, 6.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 0.60;
controls.maxDistance = 32;
controls.target.set(2.4, 1.35, 2.1);

// Shared Cool Twilight + Warm Aged-Brass Corner Lantern Lighting Rig
const hemiLight = new THREE.HemisphereLight(0x88b2e8, 0x26201a, 0.76);
scene.add(hemiLight);

const moonKey = new THREE.DirectionalLight(0x9fc2f2, 1.28);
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

const brassLanternLight = new THREE.PointLight(0xffbe6b, 0.0, 15.0, 1.55);
brassLanternLight.position.set(LANTERN_V44.x - 0.18, LANTERN_V44.y - 0.12, LANTERN_V44.z);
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
brassLanternBulb.position.set(LANTERN_V44.x, LANTERN_V44.y - 0.04, LANTERN_V44.z);
scene.add(brassLanternBulb);

const cornerFillLight = new THREE.PointLight(0xd9e8ff, 1.25, 14, 1.5);
cornerFillLight.position.set(0.8, 2.3, 5.2);
scene.add(cornerFillLight);

const loader = new GLTFLoader();
const loadGLTF = (url) => new Promise((res, rej) => loader.load(url, res, undefined, rej));

const worldEngine = createCornerWorldEngineV44();
const ivoCtrl = createIvoFacialActingAndMagicControllerV44({
  startX: 2.35,
  startY: 0.0,
  startZ: 2.35,
  startYaw: -0.15,
  glowEnabled: false,
  lanternIds: ['corner_brass_lantern'],
});

let activeVersion = 'V44';
let cameraPreset = 'CORNER';
const aiCallHistory = [];

const ivoAnchor = new THREE.Group();
scene.add(ivoAnchor);
const compAnchor = new THREE.Group();
scene.add(compAnchor);

const ivoV44 = { root: null, mixer: null, actions: {}, activeAction: null, morphMeshes: [], morphDict: {}, bones: {}, glowNodes: [] };
const ivoV42 = { root: null, mixer: null, actions: {}, activeAction: null, glowNodes: [] };
const compChar = { root: null, bones: {} };

const puddleVisuals = new Map();
let dryRouteRibbon = null;
let dryRouteRibbonGeo = null;
let cartGroup = null;
let worldEpochSeq = 10;

function crossfade(entry, clipName, timeScale = 1.0, clampOnce = false) {
  const next = entry.actions[clipName];
  if (!next) return;
  next.timeScale = timeScale;
  if (clampOnce) {
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
  } else {
    next.setLoop(THREE.LoopRepeat, Infinity);
    next.clampWhenFinished = false;
  }
  if (entry.activeAction === next) return;
  next.reset().play();
  if (entry.activeAction) entry.activeAction.crossFadeTo(next, 0.20, false);
  entry.activeAction = next;
}

function buildPuddlesAndDryStones() {
  const wState = worldEngine.getLightingAndCompositingState();
  for (const p of wState.puddles) {
    const puddleMat = new THREE.MeshStandardMaterial({
      color: 0x1b2636,
      roughness: p.roughness,
      metalness: 0.14,
      transparent: true,
      opacity: 0.88,
    });
    const puddleMesh = new THREE.Mesh(new THREE.CircleGeometry(p.radiusM, 36), puddleMat);
    puddleMesh.rotation.x = -Math.PI * 0.5;
    puddleMesh.position.set(p.x, 0.018, p.z);
    puddleMesh.receiveShadow = true;
    scene.add(puddleMesh);

    const dryStonesGroup = new THREE.Group();
    dryStonesGroup.visible = false;
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8e8372, roughness: 0.78, metalness: 0.0 });
    const rimMat = new THREE.MeshBasicMaterial({ color: 0x62f5df, transparent: true, opacity: 0.55 });
    for (let k = -1; k <= 1; k++) {
      const stMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.09, 8), stoneMat);
      stMesh.position.set(p.x + k * 0.14, 0.048, p.z + k * 0.68);
      stMesh.castShadow = true;
      stMesh.receiveShadow = true;
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.41, 0.46, 16), rimMat);
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.set(stMesh.position.x, 0.096, stMesh.position.z);
      dryStonesGroup.add(stMesh, ring);
    }
    scene.add(dryStonesGroup);
    puddleVisuals.set(p.id, { puddleMesh, puddleMat, dryStonesGroup });
  }

  dryRouteRibbonGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.08, 0), new THREE.Vector3(0, 0.08, -1)]);
  dryRouteRibbon = new THREE.Line(dryRouteRibbonGeo, new THREE.LineBasicMaterial({ color: 0xf2c56b }));
  dryRouteRibbon.visible = false;
  scene.add(dryRouteRibbon);
}

function buildMovableStreetCart() {
  cartGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.80, metalness: 0.02 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.42, metalness: 0.86 });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 2.15), woodMat);
  bed.position.y = 0.64;
  bed.castShadow = true;
  bed.receiveShadow = true;
  cartGroup.add(bed);

  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.56, 1.24), woodMat);
  crate.position.set(0.05, 1.18, -0.15);
  crate.castShadow = true;
  cartGroup.add(crate);

  for (const sx of [-0.84, 0.84]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.055, 10, 22), ironMat);
    wheel.rotation.y = Math.PI * 0.5;
    wheel.position.set(sx, 0.44, 0.0);
    wheel.castShadow = true;
    cartGroup.add(wheel);
  }
  const wState = worldEngine.getLightingAndCompositingState();
  cartGroup.position.set(wState.obstacle.x, 0, wState.obstacle.z);
  scene.add(cartGroup);
}

function setFullBrassLanternState(lit) {
  worldEpochSeq += 2;
  worldEngine.beginActionEpoch(worldEpochSeq);
  if (lit) {
    worldEngine.executeWorldAction({ action: 'LIGHT_CORNER_LANTERN', epoch: worldEpochSeq, progress: 1.0, keepHousesDark: true });
    ivoCtrl.startLanternGesture('corner_brass_lantern');
    for (let i = 0; i < 140; i++) ivoCtrl.step(1 / 60);
  } else {
    worldEngine.executeWorldAction({ action: 'EXTINGUISH_CORNER_LANTERN', epoch: worldEpochSeq, progress: 1.0, keepHousesDark: true });
    ivoCtrl.startLanternGesture('corner_brass_lantern');
    ivoCtrl.cancelLanternGesture('RESET_LANTERN_OFF');
  }
}

function applyGlowState(enabled) {
  ivoCtrl.setGlowEnabled(enabled);
  for (const g of ivoV44.glowNodes) g.visible = enabled;
  for (const g of ivoV42.glowNodes) g.visible = enabled;
  document.getElementById('btn-glow').textContent = `Glow: ${enabled ? 'ON' : 'OFF'}`;
  document.getElementById('btn-glow').classList.toggle('active', enabled);
  uiGlow.textContent = enabled ? 'ON (Separate Veins Only)' : 'OFF (Bare Face & Scales Active)';
}

function setCharacterVersion(ver) {
  activeVersion = ver === 'V42' ? 'V42' : 'V44';
  if (ivoV44.root) ivoV44.root.visible = activeVersion === 'V44';
  if (ivoV42.root) ivoV42.root.visible = activeVersion === 'V42';
  document.getElementById('btn-ver-v44').classList.toggle('active', activeVersion === 'V44');
  document.getElementById('btn-ver-v42').classList.toggle('active', activeVersion === 'V42');
  uiCharVer.textContent = activeVersion === 'V44'
    ? 'v44 PBR + 3D Iris + 16 Morphs'
    : 'v42 Baseline (Color-Only · 0 Morphs)';
}

function setCameraPreset(preset) {
  cameraPreset = preset;
  document.getElementById('cam-corner').classList.toggle('active', preset === 'CORNER');
  document.getElementById('cam-closeup').classList.toggle('active', preset === 'CLOSEUP');
  document.getElementById('cam-arch').classList.toggle('active', preset === 'ARCH');

  const st = ivoCtrl.getState();
  if (preset === 'CLOSEUP') {
    const fx = st.body.x + Math.sin(st.body.yaw) * 0.88 + Math.cos(st.body.yaw) * 0.14;
    const fz = st.body.z + Math.cos(st.body.yaw) * 0.88 - Math.sin(st.body.yaw) * 0.14;
    camera.position.set(fx, st.body.y + 1.66, fz);
    controls.target.set(st.body.x, st.body.y + 1.635, st.body.z);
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

  uiSpeech.textContent = 'Ivo is reading the live street corner with local Qwen2.5-0.5B-Instruct...';
  const routes = worldEngine.evaluateRoutes();
  const wState = worldEngine.getLightingAndCompositingState();

  // 3D Eyes scan toward the threshold arch while reasoning!
  ivoCtrl.setLookTarget({ x: 0.0, y: 0.5, z: -6.5 }, 'arch_puddles_scan', { curious: false });

  const resp = await fetch('/api/ivo/local-ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userPrompt,
      sceneState: {
        obstaclePlacement: wState.obstacle.placementKey,
        routes,
        lanternLit: wState.lanternLight.lit,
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

  ivoCtrl.triggerSpeech(dec.spokenResponse, {
    lookTarget: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
    targetId: 'visitor',
  });

  if (dec.chosenAction === 'DRY_ROUTE_EAST_FLAGSTONES' || dec.chosenAction === 'DRY_ROUTE_WEST_ARCADE') {
    const targetRouteId = dec.chosenAction === 'DRY_ROUTE_EAST_FLAGSTONES' ? 'route_east_flagstones' : 'route_west_arcade';
    worldEpochSeq += 2;
    const ep = worldEpochSeq;
    worldEngine.beginActionEpoch(ep);

    ivoCtrl.startDryWaySpell(
      {
        routeId: targetRouteId,
        keepHousesDark: dec.keepHousesDark !== false,
        durationSec: 2.15,
        commitProgress: 0.82,
      },
      (plan, meta) => {
        return worldEngine.executeWorldAction({
          action: dec.chosenAction,
          epoch: ep,
          progress: meta.committedAtProgress,
          keepHousesDark: plan.keepHousesDark,
        });
      }
    );
  } else if (dec.chosenAction === 'LIGHT_CORNER_LANTERN') {
    worldEpochSeq += 2;
    const ep = worldEpochSeq;
    worldEngine.beginActionEpoch(ep);
    const res = ivoCtrl.startLanternGesture('corner_brass_lantern');
    if (res.ok) {
      // Sync commit occurs in animate() once lanternGesture passes >= 82%!
    }
  } else if (dec.chosenAction === 'CANNOT_COMPLETE_ROUTE_BLOCKED') {
    worldEngine.executeWorldAction({
      action: 'CANNOT_COMPLETE_ROUTE_BLOCKED',
      progress: 1.0,
      keepHousesDark: dec.keepHousesDark !== false,
    });
  }
  return data;
}

function updateTag3D(el, worldPos, text, warn = false) {
  const v = worldPos.clone().project(camera);
  if (v.z > 1) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.style.left = `${((v.x * 0.5 + 0.5) * window.innerWidth).toFixed(1)}px`;
  el.style.top = `${((-v.y * 0.5 + 0.5) * window.innerHeight).toFixed(1)}px`;
  el.textContent = text;
  el.classList.toggle('warn', warn);
}

async function init() {
  buildPuddlesAndDryStones();
  buildMovableStreetCart();

  const [cornerGltf, ivo44Gltf, ivo42Gltf, compGltf] = await Promise.all([
    loadGLTF('./assets/models/street_corner_v43.glb'),
    loadGLTF('./assets/models/ivo_cyborg_master_v44.glb'),
    loadGLTF('./assets/models/ivo_v42_baseline.glb'),
    loadGLTF('./assets/models/obsidian_archivist_rigged.glb'),
  ]);

  cornerGltf.scene.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
  });
  scene.add(cornerGltf.scene);

  ivoV44.root = ivo44Gltf.scene;
  ivoV44.root.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      if (o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 0) {
        ivoV44.morphMeshes.push(o);
        ivoV44.morphDict = o.morphTargetDictionary;
      }
    }
    if (o.isBone || o.type === 'Bone') {
      o.userData.restQuat = o.quaternion.clone();
      ivoV44.bones[o.name] = o;
    }
    if (o.name && o.name.startsWith('GLOW_')) {
      ivoV44.glowNodes.push(o);
      o.visible = false; // Glow OFF by default!
    }
  });
  ivoAnchor.add(ivoV44.root);
  ivoV44.mixer = new THREE.AnimationMixer(ivoV44.root);
  for (const c of ivo44Gltf.animations || []) ivoV44.actions[c.name] = ivoV44.mixer.clipAction(c);
  crossfade(ivoV44, 'idle_breathe', 1.0, false);

  ivoV42.root = ivo42Gltf.scene;
  ivoV42.root.visible = false;
  ivoV42.root.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; }
    if (o.name && o.name.startsWith('GLOW_')) { ivoV42.glowNodes.push(o); o.visible = false; }
  });
  ivoAnchor.add(ivoV42.root);
  ivoV42.mixer = new THREE.AnimationMixer(ivoV42.root);
  for (const c of ivo42Gltf.animations || []) ivoV42.actions[c.name] = ivoV42.mixer.clipAction(c);
  crossfade(ivoV42, 'idle_breathe', 1.0, false);

  compChar.root = compGltf.scene;
  compChar.root.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; }
    if (o.isBone || o.type === 'Bone' || /head|neck|upperleg/i.test(o.name)) compChar.bones[o.name] = o;
  });
  compAnchor.add(compChar.root);

  // Start with warm aged-brass corner lantern lit on the worn stone wall
  setFullBrassLanternState(true);

  document.getElementById('btn-ver-v44').addEventListener('click', () => setCharacterVersion('V44'));
  document.getElementById('btn-ver-v42').addEventListener('click', () => setCharacterVersion('V42'));
  document.getElementById('btn-glow').addEventListener('click', () => applyGlowState(!ivoCtrl.getState().glowEnabled));

  document.getElementById('btn-react-closeup').addEventListener('click', () => {
    applyGlowState(false);
    setCameraPreset('CLOSEUP');
    const st = ivoCtrl.getState();
    ivoCtrl.setLookTarget({ x: st.companion.x, y: 1.58, z: st.companion.z }, 'companion_archivist', { curious: true });
    if (typeof ivoCtrl.startCrossingActingArc === 'function') {
      ivoCtrl.startCrossingActingArc({ lookTarget: { x: camera.position.x, y: camera.position.y, z: camera.position.z } });
    } else {
      setTimeout(() => {
        ivoCtrl.setLookTarget({ x: camera.position.x, y: camera.position.y, z: camera.position.z }, 'closeup_witness', { curious: true });
        ivoCtrl.triggerBlink();
      }, 480);
    }
  });

  document.getElementById('btn-lantern-start').addEventListener('click', () => {
    setFullBrassLanternState(false);
    worldEpochSeq += 2;
    worldEngine.beginActionEpoch(worldEpochSeq);
    ivoCtrl.startLanternGesture('corner_brass_lantern');
  });

  btnLanternCancel.addEventListener('click', () => {
    const c = ivoCtrl.cancelLanternGesture('USER_BUTTON_CANCEL');
    if (c.ok) worldEngine.revokeActionEpoch(worldEpochSeq, 'USER_BUTTON_CANCEL');
  });

  document.getElementById('btn-ask-ai').addEventListener('click', () => {
    askIvoLocalAi().catch((e) => console.error(e));
  });

  btnInterruptSpell.addEventListener('click', () => {
    const res = ivoCtrl.interruptSpell('USER_BUTTON_SPELL_INTERRUPT');
    if (res.ok) {
      worldEngine.revokeActionEpoch(worldEpochSeq, 'USER_BUTTON_SPELL_INTERRUPT');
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
    setFullBrassLanternState(true);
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
      ivoCtrl.setWalkDestination({ x: Math.max(-4.1, Math.min(4.1, hit.x)), y: 0, z: Math.max(-8.2, Math.min(7.5, hit.z)) });
    }
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  setCameraPreset('CORNER');

  window.__PROVADIA_V44__ = {
    ready: true,
    version: 'v44.0.0-sandbox',
    sharedIvoGlb: 'assets/models/ivo_cyborg_master_v44.glb',
    solnikModified: false,
    liveSiteModified: false,
    spendUsd: 0,
    getState: () => ({
      ivo: ivoCtrl.getState(),
      world: worldEngine.getLightingAndCompositingState(),
      invariants: worldEngine.validateWorldInvariants(),
      activeVersion,
      cameraPreset,
      morphTargetNamesLoaded: Object.keys(ivoV44.morphDict),
      bonesLoaded: Object.keys(ivoV44.bones),
      aiCallsCount: aiCallHistory.length,
      lastAiCall: aiCallHistory[aiCallHistory.length - 1] || null,
      aiCallHistory,
    }),
    setCharacterVersion,
    setGlow: applyGlowState,
    setCameraPreset,
    setFullBrassLanternState,
    walkTo: (x, z) => ivoCtrl.setWalkDestination({ x, y: 0, z }),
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
    interruptSpell: (reason = 'API_SPELL_INTERRUPT') => {
      const r = ivoCtrl.interruptSpell(reason);
      if (r.ok) worldEngine.revokeActionEpoch(worldEpochSeq, reason);
      return r;
    },
    cancelLanternGesture: (reason = 'API_LANTERN_CANCEL') => {
      const c = ivoCtrl.cancelLanternGesture(reason);
      if (c.ok) worldEngine.revokeActionEpoch(worldEpochSeq, reason);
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

    const ctrlLantern = st.lanterns.corner_brass_lantern;
    if (ctrlLantern && ctrlLantern.lit && !wSt.lanternLight.lit) {
      worldEngine.executeWorldAction({
        action: 'LIGHT_CORNER_LANTERN',
        epoch: worldEpochSeq,
        progress: 1.0,
        keepHousesDark: true,
      });
      wSt = worldEngine.getLightingAndCompositingState();
    }

    ivoAnchor.position.set(st.body.x, st.body.y, st.body.z);
    ivoAnchor.rotation.set(0, st.body.yaw, st.body.bankRad);

    for (const entry of [ivoV44, ivoV42]) {
      if (!entry.mixer) continue;
      if (st.spell.active || st.lanternGesture.active) {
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

    const mulBoneDelta = (b, rx, ry, rz) => {
      if (!b || !b.userData.restQuat) return;
      const dq = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
      b.quaternion.copy(b.userData.restQuat).multiply(dq);
    };
    mulBoneDelta(ivoV44.bones.Head, -st.head.pitch, st.head.yaw, st.head.roll);
    mulBoneDelta(ivoV44.bones.Eye_L, -st.eyes.Eye_L.pitch, st.eyes.Eye_L.yaw, 0);
    mulBoneDelta(ivoV44.bones.Eye_R, -st.eyes.Eye_R.pitch, st.eyes.Eye_R.yaw, 0);

    for (const mm of ivoV44.morphMeshes) {
      const infl = mm.morphTargetInfluences;
      if (!infl) continue;
      for (const mName of IVO_MORPH_TARGET_NAMES_V44) {
        const idx = mm.morphTargetDictionary[mName];
        if (idx !== undefined) infl[idx] = st.acting.morphs[mName] || 0;
      }
    }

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
    if (cHead) cHead.rotation.y = Math.max(-0.8, Math.min(0.8, wrapAngleRad(st.companion.headGazeYaw - st.companion.yaw)));

    if (cartGroup) cartGroup.position.set(wSt.obstacle.x, 0, wSt.obstacle.z);
    for (const p of wSt.puddles) {
      const pv = puddleVisuals.get(p.id);
      if (!pv) continue;
      pv.puddleMat.roughness = p.roughness;
      pv.puddleMat.color.setHex(p.isDry ? 0x625a4d : 0x1b2636);
      pv.puddleMat.opacity = p.isDry ? 0.35 : 0.88;
      pv.dryStonesGroup.visible = p.isDry;
    }
    if (wSt.activeDryRouteId) {
      const routeDef = ROUTES_V44.find((r) => r.id === wSt.activeDryRouteId);
      if (routeDef) {
        dryRouteRibbonGeo.setFromPoints(routeDef.waypoints.map((w) => new THREE.Vector3(w.x, 0.09, w.z)));
        dryRouteRibbon.visible = true;
      }
    } else {
      dryRouteRibbon.visible = false;
    }

    const lanLit = Boolean(wSt.lanternLight.lit && ctrlLantern.lit);
    if (lanLit) {
      brassLanternLight.intensity = wSt.lanternLight.intensity * 3.9;
      brassLanternBulbMat.emissiveIntensity = 2.6;
      brassLanternBulbMat.color.setHex(0xffe3a8);
    } else {
      brassLanternLight.intensity = 0.0;
      brassLanternBulbMat.emissiveIntensity = 0.0;
      brassLanternBulbMat.color.setHex(0x2a241d);
    }

    if (cameraPreset === 'CLOSEUP') {
      const fx = st.body.x + Math.sin(st.body.yaw) * 0.88 + Math.cos(st.body.yaw) * 0.14;
      const fz = st.body.z + Math.cos(st.body.yaw) * 0.88 - Math.sin(st.body.yaw) * 0.14;
      camera.position.lerp(new THREE.Vector3(fx, st.body.y + 1.66, fz), Math.min(1, frameDt * 5.5));
      controls.target.lerp(new THREE.Vector3(st.body.x, st.body.y + 1.635, st.body.z), Math.min(1, frameDt * 5.5));
    } else if (cameraPreset === 'CORNER' && st.body.speedMps > 0.1) {
      controls.target.lerp(new THREE.Vector3(st.body.x, 1.25, st.body.z), Math.min(1, frameDt * 3.5));
      camera.position.lerp(new THREE.Vector3(st.body.x - 1.9, 2.25, st.body.z + 3.8), Math.min(1, frameDt * 2.2));
    }
    controls.update();

    uiActing.textContent = `${st.acting.mode}${st.acting.crossingBeat ? ` · ${st.acting.crossingBeat}` : ''}`;
    const eyeDeg = Math.round((st.eyes.Eye_L.yaw * 180) / Math.PI);
    const hesVal = (st.acting.morphs.lip_press_hesitate || 0).toFixed(2);
    uiMorphs.textContent = `Eye ${eyeDeg}° · Hesitate ${hesVal} · Smile ${(st.acting.morphs.smile_warm || 0).toFixed(2)}`;
    uiComp.textContent = st.companion.statusText;

    uiLantern.textContent = lanLit ? `LIT (warm ${wSt.lanternLight.intensity.toFixed(2)})` : 'OFF (0.00)';
    uiLantern.className = `v ${lanLit ? 'gold' : ''}`;
    barLantern.style.width = `${st.lanternGesture.active ? Math.round(st.lanternGesture.progress * 100) : (lanLit ? 100 : 0)}%`;
    btnLanternCancel.disabled = !(st.lanternGesture.active && !st.lanternGesture.committed);

    barSpell.style.width = `${st.spell.active ? Math.round(st.spell.progress * 100) : (st.spell.committed ? 100 : 0)}%`;
    btnInterruptSpell.disabled = !(st.spell.active && !st.spell.committed);

    const litHouses = wSt.houses.filter((h) => h.lit).length;
    uiWorld.textContent = `${wSt.activeDryRouteId || 'Wet Puddles'} · Houses DARK (${litHouses}/2 lit)`;

    updateTag3D(tagIvo, new THREE.Vector3(st.body.x, st.body.y + 1.94, st.body.z), `Ivo (${activeVersion} · Glow ${st.glowEnabled ? 'ON' : 'OFF'}) · ${st.acting.mode}`, st.spell.active);
    updateTag3D(tagComp, new THREE.Vector3(st.companion.x, 1.96, st.companion.z), `Companion · ${st.companion.statusText}`, st.companion.state === 'NOTICING_REDIRECT');

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

init().catch((err) => {
  console.error('V44_INIT_ERROR:', err);
  window.__PROVADIA_V44_ERROR__ = String(err?.stack || err);
});
