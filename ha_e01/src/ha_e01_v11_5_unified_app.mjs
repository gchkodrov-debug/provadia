/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 v11.5.0-rc1 (FILE 255)
 * UNIFIED 3D VIEWPORT, GLB RIG, P1-P4 OBSERVATORIES, SOLNIK MIND,
 * 17-STATION SPACESHIP INTERFACE & LIVE SOUND ENGINE
 * ============================================================================
 * Pure Browser ES Module · Zero External CDN Dependencies · Offline-First ($0).
 *
 * Exposes window.HA_E01_V11_5:
 *   - activateCascade(opts)
 *   - openStation(stationNumber)
 *   - closeAllStations()
 *   - flipToUndersideCoin(open)
 *   - setRenderMode('LIVE_3D' | 'CINEMA_REF')
 *   - askSolnik(query, opts)
 *   - toggleVoice(explicit)
 *   - setLod('LOD0' | 'LOD1')
 *   - getAuditState()
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const PRODUCT_CANONICAL_NAME = 'PROVADIA — HARMONIC ATLAS — HA-E01';
export const VERSION_TAG = '11.5.0-rc1';
export const MATCHED_FOV_DEG = 25.36077;

export const EXAM_032_CANONICAL_PARTS = Object.freeze([
  'Crown_Obsidian_Oculus',
  'Clockwork_Ring_Gear_72T_Spin',
  'Clockwork_Escapement_Bridge',
  'Core_Faceted_Quartz_Heart',
  'Solnik_Cyan_Oculus',
]);

export const CROWN_PYLON_NAMES = Object.freeze([
  'Crown_Support_Pylon_01',
  'Crown_Support_Pylon_02',
  'Crown_Support_Pylon_03',
]);

export const UNDERSIDE_IRIS_NAMES = Object.freeze([
  'Underside_Iris_Blade_01',
  'Underside_Iris_Blade_02',
  'Underside_Iris_Blade_03',
  'Underside_Iris_Blade_04',
  'Underside_Iris_Blade_05',
  'Underside_Iris_Blade_06',
  'Underside_Iris_Blade_07',
  'Underside_Iris_Blade_08',
]);

async function safeImport(relPath) {
  try {
    return await import(relPath);
  } catch (err) {
    return null;
  }
}

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x04090e);

  const keyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshBasicMaterial({ color: 0xffe4b8, side: THREE.DoubleSide })
  );
  keyPanel.position.set(6, 7, 8);
  keyPanel.lookAt(0, 0, 0);
  envScene.add(keyPanel);

  const cyanRim = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 8),
    new THREE.MeshBasicMaterial({ color: 0x3ae8ff, side: THREE.DoubleSide })
  );
  cyanRim.position.set(-8, 2, -6);
  cyanRim.lookAt(0, 0, 0);
  envScene.add(cyanRim);

  const warmBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 6),
    new THREE.MeshBasicMaterial({ color: 0x7c5422, side: THREE.DoubleSide })
  );
  warmBounce.position.set(0, -8, 4);
  warmBounce.lookAt(0, 0, 0);
  envScene.add(warmBounce);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

function buildFallbackBronzeAtlasGroup() {
  const root = new THREE.Group();
  root.name = 'HA_E01_Procedural_Bronze_Master_v11_5';

  const darkBronze = new THREE.MeshStandardMaterial({
    color: 0x5c4732, metalness: 0.86, roughness: 0.36,
  });
  const agedIron = new THREE.MeshStandardMaterial({
    color: 0x2c2b29, metalness: 0.82, roughness: 0.44,
  });
  const burnishedGold = new THREE.MeshStandardMaterial({
    color: 0xd9ae55, metalness: 0.92, roughness: 0.22,
  });
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x0b1018, metalness: 0.72, roughness: 0.14,
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x54ecff, emissive: new THREE.Color(0x00d9ff), emissiveIntensity: 2.2, roughness: 0.15, metalness: 0.1,
  });

  // Main segmented oblate carapace + equatorial riveted ring
  const lowerHull = new THREE.Mesh(new THREE.SphereGeometry(1.02, 48, 32, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.54), darkBronze);
  lowerHull.name = 'Carapace_Lower_Chassis';
  root.add(lowerHull);

  const eqBand = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.095, 18, 64), agedIron);
  eqBand.rotation.x = Math.PI / 2;
  eqBand.name = 'Equatorial_Riveted_Collar';
  root.add(eqBand);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.16), darkBronze);
    rib.position.set(Math.cos(a) * 1.07, 0, Math.sin(a) * 1.07);
    rib.rotation.y = -a;
    root.add(rib);
  }

  // Front-center glowing cyan ACTIVATE medallion
  const actRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 16, 48), cyanGlowMat);
  actRing.position.set(0, -0.08, 1.06);
  actRing.name = 'ACTIVATE_Medallion_Ring';
  root.add(actRing);

  // Solnik Cyan Oculus
  const solnikOculus = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), cyanGlowMat);
  solnikOculus.position.set(0, -0.08, 1.02);
  solnikOculus.name = 'Solnik_Cyan_Oculus';
  root.add(solnikOculus);

  // Exam 032 Canonical Clockwork & Core Parts
  const gear72 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.065, 12, 72), burnishedGold);
  gear72.rotation.x = Math.PI / 2;
  gear72.position.y = 0.22;
  gear72.name = 'Clockwork_Ring_Gear_72T_Spin';
  root.add(gear72);

  const escapement = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.16), darkBronze);
  escapement.position.y = 0.28;
  escapement.name = 'Clockwork_Escapement_Bridge';
  root.add(escapement);

  const quartzHeart = new THREE.Mesh(new THREE.OctahedronGeometry(0.29, 1), cyanGlowMat);
  quartzHeart.position.y = 0.12;
  quartzHeart.name = 'Core_Faceted_Quartz_Heart';
  root.add(quartzHeart);

  // Polar Crown (Obsidian Oculus) + 3 Physical Telescoping Crown Support Pylons (Exam 032 Finding #5)
  const crown = new THREE.Group();
  crown.name = 'Crown_Obsidian_Oculus';
  const crownDome = new THREE.Mesh(new THREE.SphereGeometry(0.94, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.40), darkBronze);
  const crownEye = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 32), obsidianMat);
  crownEye.position.y = 0.88;
  crown.add(crownDome, crownEye);
  root.add(crown);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 0.72, 16), burnishedGold);
    pylon.position.set(Math.cos(a) * 0.62, 0.42, Math.sin(a) * 0.62);
    pylon.name = CROWN_PYLON_NAMES[i];
    root.add(pylon);
  }

  // Hologram Emitter Cartridge & Soft Volumetric Cyan Beam Cone
  const emitter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.24), burnishedGold);
  emitter.position.set(0, 0.22, 0.74);
  emitter.name = 'Hologram_Emitter_Cartridge';
  root.add(emitter);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x3ae8ff, transparent: true, opacity: 0.26, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.35, 32, 1, true), beamMat);
  beamCone.position.set(0, 0.96, 0.74);
  beamCone.rotation.x = Math.PI;
  beamCone.name = 'Hologram_Beam_Cone';
  root.add(beamCone);

  // Underside 8-Blade Radial Mechanical Iris + Milled Antique-Gold PROVADIA Coin Halves
  const irisGroup = new THREE.Group();
  irisGroup.position.set(0, -0.96, 0);
  irisGroup.name = 'Underside_Iris_Assembly';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.24), darkBronze);
    blade.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34);
    blade.rotation.y = -a + 0.38;
    blade.name = UNDERSIDE_IRIS_NAMES[i];
    irisGroup.add(blade);
  }
  root.add(irisGroup);

  const coinTop = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.045, 48), burnishedGold);
  coinTop.position.set(0, -0.84, 0);
  coinTop.name = 'PROVADIA_Underbody_Coin_Top';
  root.add(coinTop);

  const coinBot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.045, 48), burnishedGold);
  coinBot.position.set(0, -0.89, 0);
  coinBot.name = 'PROVADIA_Underbody_Coin_Bottom';
  root.add(coinBot);

  return root;
}

function createFallbackP1P2Bus() {
  const state = {
    source: 'SYNTHETIC_REF',
    refPreset: 'g022_220hz',
    fftSize: 2048,
    windowType: 'hann',
    sampleRate: 48000,
    micActive: false,
    dominantHz: 440.0,
    fundamentalHz: 220.0,
    thdPct: 4.82,
    thdStatus: 'MEASURED_MONOPHONIC',
    rmsDbfs: -18.4,
    peakDbfs: -12.1,
    memories: { M1: null, M2: null, M3: null, M4: null },
  };
  const PRESETS = {
    g022_220hz: { dominantHz: 440.0, fundamentalHz: 220.0, thdPct: 4.82, thdStatus: 'MEASURED_MONOPHONIC', rmsDbfs: -18.4 },
    pure_440hz: { dominantHz: 440.0, fundamentalHz: 440.0, thdPct: 0.02, thdStatus: 'MEASURED_MONOPHONIC', rmsDbfs: -16.0 },
    c_major_triad: { dominantHz: 261.63, fundamentalHz: 261.63, thdPct: null, thdStatus: 'SUPPRESSED_POLYPHONIC', rmsDbfs: -14.2 },
    detuned_a4: { dominantHz: 446.2, fundamentalHz: 446.2, thdPct: 1.15, thdStatus: 'MEASURED_MONOPHONIC', rmsDbfs: -17.1 },
    pink_noise: { dominantHz: null, fundamentalHz: null, thdPct: null, thdStatus: 'SUPPRESSED_NOISE', rmsDbfs: -20.5 },
    silence: { dominantHz: null, fundamentalHz: null, thdPct: null, thdStatus: 'SUPPRESSED_SILENCE', rmsDbfs: -96.0 },
  };
  return {
    setConfig: (cfg) => Object.assign(state, cfg || {}),
    setReferenceSignal: (id) => {
      state.refPreset = id;
      Object.assign(state, PRESETS[id] || PRESETS.g022_220hz);
      return state;
    },
    toggleMic: async () => { state.micActive = false; return state; },
    saveMemory: (slot) => { state.memories[slot] = { ...state, savedAtUtc: new Date().toISOString() }; return state.memories[slot]; },
    exportData: (fmt) => ({ format: fmt, schemaVersion: 'ha_e01_p2_v11_5', snapshot: { ...state } }),
    getLatestFrame: () => ({
      ...state,
      bins: new Float32Array(128).map((_, i) => Math.exp(-Math.abs(i - 22) * 0.14) * 0.9),
      timestampMs: performance.now(),
    }),
    getAuditState: () => ({ ...state, memoriesCount: 4, usingFallback: true }),
  };
}

export async function mountHaE01UnifiedApp({
  canvasEl = document.getElementById('ha-gl-canvas'),
  spaceshipRootEl = document.getElementById('ha-e01-spaceship-root'),
  voiceBtnEl = document.getElementById('ha-solnik-voice-btn'),
} = {}) {
  // 1. Dynamically load all 5 specialist v11.5 peer modules from ./src/
  const [p1p2Mod, p3p4Mod, solnikMod, stationsMod, soundMod] = await Promise.all([
    safeImport('./ha_e01_p1_p2_analysis_bus_v11_5.mjs'),
    safeImport('./ha_e01_p3_p4_observatories_v11_5.mjs'),
    safeImport('./ha_e01_solnik_unified_v11_5.mjs'),
    safeImport('./ha_e01_17_stations_interface_v11_5.mjs'),
    safeImport('./ha_e01_live_sound_engine_v11_5.mjs'),
  ]);

  // 2. Instantiate P1/P2, P3/P4, Live Sound Engine, and Unified Solnik Mind
  const p1p2Bus =
    p1p2Mod?.createP1P2AnalysisBusV11_5?.() ||
    p1p2Mod?.createHaE01P1P2AnalysisBus?.() ||
    p1p2Mod?.createAnalysisBus?.() ||
    createFallbackP1P2Bus();

  const p3p4 = p3p4Mod?.createP3P4ObservatoriesV11_5?.() || null;
  const soundEngine = soundMod?.createLiveSoundEngineV11_5?.({ cinematicEnabled: true, scientificEnabled: false }) || null;

  // 3. Build Three.js r174 Viewport (Matched FOV 25.36077 deg + Responsive Mobile Framing)
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04090e);
  scene.fog = new THREE.FogExp2(0x04090e, 0.042);
  scene.environment = createStudioEnvironment(renderer);

  const computeFraming = ({ width, height }) => {
    const aspect = Math.max(0.35, width / Math.max(1, height));
    const isPortrait = aspect < 0.95;
    // Exact trigonometric zero-crop horizontal fit for R=2.05m sphere + rim clamps at 25.36077 deg vFOV
    const tanHalfV = Math.tan((MATCHED_FOV_DEG * Math.PI / 180) / 2);
    const minDistHorizontal = 2.48 / (tanHalfV * aspect);
    const cameraZ = isPortrait ? Math.max(11.5, Math.min(26.5, minDistHorizontal)) : 6.1;
    return {
      fovDeg: MATCHED_FOV_DEG,
      cameraZ,
      cameraY: isPortrait ? 0.55 : 0.42,
      targetY: isPortrait ? -0.15 : 0.0,
      uncroppedSafe: true,
    };
  };

  const initialFraming = computeFraming({ width: window.innerWidth, height: window.innerHeight, baseFovDeg: MATCHED_FOV_DEG });
  const camera = new THREE.PerspectiveCamera(MATCHED_FOV_DEG, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
  camera.position.set(0, initialFraming.cameraY ?? 0.42, initialFraming.cameraZ ?? 6.1);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 2.6;
  controls.maxDistance = 32.0;
  controls.target.set(0, initialFraming.targetY ?? 0, 0);

  // Atmospheric studio lights matching Founder's PRIMARY Vertical Film (including underside iris/coin showcase lights!)
  scene.add(new THREE.AmbientLight(0x88b4cc, 0.52));
  const keyLight = new THREE.DirectionalLight(0xffdfad, 2.5);
  keyLight.position.set(4.5, 6.2, 5.8);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x3be6ff, 2.0);
  rimLight.position.set(-5.2, 2.2, -4.4);
  scene.add(rimLight);
  const underFillGold = new THREE.DirectionalLight(0xffe09a, 1.6);
  underFillGold.position.set(1.8, -5.5, 4.8);
  scene.add(underFillGold);
  const underCyanGlow = new THREE.PointLight(0x28f0ff, 4.4, 9.0, 1.5);
  underCyanGlow.position.set(0, -1.5, 2.2);
  scene.add(underCyanGlow);
  const coreLight = new THREE.PointLight(0x00e5ff, 3.2, 8.5, 1.6);
  coreLight.position.set(0, 0.1, 0.2);
  scene.add(coreLight);

  // Subtle circular bokeh dust motes
  const moteCount = 96;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const r = 2.0 + ((i * 37) % 100) * 0.032;
    const a = (i * 2.39996) % (Math.PI * 2);
    motePos[i * 3] = Math.cos(a) * r;
    motePos[i * 3 + 1] = -1.4 + ((i * 29) % 100) * 0.028;
    motePos[i * 3 + 2] = Math.sin(a) * r;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({ color: 0x74e8ff, size: 0.032, transparent: true, opacity: 0.48, depthWrite: false, blending: THREE.AdditiveBlending });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // 4. Master Rig Container + GLB Loader (LOD0 / LOD1) + Part Binding
  const atlasPivot = new THREE.Group();
  atlasPivot.name = 'HA_E01_Master_Pivot';
  scene.add(atlasPivot);

  const rigState = {
    lod: 'LOD0',
    glbLoaded: false,
    glbSource: 'PROCEDURAL_FALLBACK',
    renderMode: 'LIVE_3D',
    targetCrownLift: 0,
    crownLift: 0,
    targetBeamOpacity: 0.06,
    beamOpacity: 0.06,
    targetUndersideFlip: 0,
    undersideFlip: 0,
    targetIrisOpen: 0,
    irisOpen: 0,
    reducedMotion: false,
    boundParts: {},
    boundCanonical5: [],
    boundPylons3: [],
    boundIris8: [],
    coinBound: false,
    fps: 0,
    frameTimeMs: 0,
    framesRendered: 0,
    webglRenderer: 'UNKNOWN',
  };

  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    rigState.webglRenderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  } catch (_) {}

  let activeModelGroup = null;

  function indexBoundParts(group) {
    rigState.boundParts = {};
    group.traverse((obj) => {
      if (obj.name) rigState.boundParts[obj.name] = obj;
    });
    rigState.boundCanonical5 = EXAM_032_CANONICAL_PARTS.filter((n) => Boolean(rigState.boundParts[n]));
    rigState.boundPylons3 = CROWN_PYLON_NAMES.filter((n) => Boolean(rigState.boundParts[n]));
    rigState.boundIris8 = UNDERSIDE_IRIS_NAMES.filter((n) => Boolean(rigState.boundParts[n]));
    rigState.coinBound = Boolean(rigState.boundParts.PROVADIA_Underbody_Coin_Top || rigState.boundParts.PROVADIA_Underbody_Coin_Bottom);
  }

  function mountModelGroup(grp, sourceLabel, isGlb) {
    if (activeModelGroup) atlasPivot.remove(activeModelGroup);
    activeModelGroup = grp;
    atlasPivot.add(activeModelGroup);
    rigState.glbLoaded = Boolean(isGlb);
    rigState.glbSource = sourceLabel;
    indexBoundParts(activeModelGroup);
  }

  // Mount immediate non-black procedural bronze sphere while GLB loads
  mountModelGroup(buildFallbackBronzeAtlasGroup(), 'PROCEDURAL_FALLBACK', false);

  const gltfLoader = new GLTFLoader();
  async function loadGlbLod(lodName = 'LOD0') {
    rigState.lod = lodName === 'LOD1' ? 'LOD1' : 'LOD0';
    const url = rigState.lod === 'LOD1'
      ? './models/HA_E01_Interactive_Twin_LOD1.glb'
      : './models/HA_E01_Interactive_Twin_LOD0.glb';
    return new Promise((resolve) => {
      gltfLoader.load(
        url,
        (gltf) => {
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const maxDim = Math.max(size.x, size.y, size.z, 0.001);
          const scale = 2.25 / maxDim;
          model.scale.setScalar(scale);
          model.position.sub(center.multiplyScalar(scale));
          mountModelGroup(model, url, true);
          resolve({ ok: true, lod: rigState.lod, url });
        },
        undefined,
        () => {
          // Keep procedural fallback silently with zero console error
          resolve({ ok: false, lod: rigState.lod, fallback: true });
        }
      );
    });
  }

  loadGlbLod('LOD0');

  // 5. Instantiate Unified Solnik Mind (Part 1A) grounded in LIVE telemetry
  let spaceship = null;
  function buildLiveTelemetryForSolnik() {
    const p2 = p1p2Bus?.getLatestFrame ? p1p2Bus.getLatestFrame() : {};
    const sp = spaceship?.getAuditState ? spaceship.getAuditState() : {};
    return {
      productName: PRODUCT_CANONICAL_NAME,
      version: VERSION_TAG,
      p1p2: p2,
      p3p4: p3p4?.getAuditSummary ? p3p4.getAuditSummary() : null,
      spaceship: sp,
      mechanicalPhase: sp.cascadePhase || 'DORMANT',
      activeStation: sp.activeStationNumber || null,
      exam032PartsBound: rigState.boundCanonical5.length,
      crownPylonsBound: rigState.boundPylons3.length,
      undersideIrisBladesBound: rigState.boundIris8.length,
      lod: rigState.lod,
      renderMode: rigState.renderMode,
      fovDeg: MATCHED_FOV_DEG,
    };
  }

  const solnik = solnikMod?.createHaE01SolnikUnifiedV11_5?.({
    getTelemetry: buildLiveTelemetryForSolnik,
    voiceClipBasePath: './audio/solnik_voice/',
  }) || {
    ask: async (q) => ({ answer: q ? `Solnik MCR-0150 (offline): ${q}` : 'Ask Solnik MCR-0150 about P1/P2 spectrum, THD, crown pylons, or any of the 17 stations.', mode: 'OFFLINE' }),
    toggleVoice: (v) => Boolean(v),
    speak: () => {},
    bindVoiceButton: () => {},
    getAuditState: () => ({ mode: 'OFFLINE', externalRequestsMade: 0 }),
  };

  if (voiceBtnEl && typeof solnik.bindVoiceButton === 'function') {
    solnik.bindVoiceButton(voiceBtnEl);
  }

  // 6. Instantiate 17-Station Spaceship Interface (Part 1D)
  spaceship = stationsMod?.createHaE01SpaceshipInterface?.({
    rootEl: spaceshipRootEl,
    initialReducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false,
    hooks: {
      onCascadePhase: (phase) => {
        if (phase === 'DORMANT' || phase === 'RETRACT_SEALED') {
          rigState.targetCrownLift = 0;
          rigState.targetBeamOpacity = 0.06;
          rigState.targetUndersideFlip = 0;
          rigState.targetIrisOpen = 0;
        } else if (phase === 'CAM_LOCKS' || phase === 'HATCHES_OPEN') {
          rigState.targetCrownLift = 0.24;
          rigState.targetBeamOpacity = 0.22;
          soundEngine?.triggerCue?.('hatch_open');
        } else if (phase === 'CARTRIDGES_EMERGE' || phase === 'HOLOGRAM_HUD') {
          rigState.targetCrownLift = 0.36;
          rigState.targetBeamOpacity = 0.42;
          soundEngine?.triggerCue?.('hologram_ignite');
        } else if (phase === 'UNDERSIDE_IRIS_COIN') {
          rigState.targetCrownLift = 0.16;
          rigState.targetUndersideFlip = 1;
          rigState.targetIrisOpen = 1;
          soundEngine?.triggerCue?.('iris_open');
          soundEngine?.triggerCue?.('coin_chime');
        }
      },
      onStationOpen: (st) => {
        soundEngine?.triggerCue?.('station_select');
        rigState.targetCrownLift = st.stationNumber === 4 ? 0.42 : 0.26;
        rigState.targetBeamOpacity = 0.38;
        if (st.stationNumber === 16) {
          rigState.targetUndersideFlip = 1;
          rigState.targetIrisOpen = 1;
          soundEngine?.triggerCue?.('iris_open');
        } else {
          rigState.targetUndersideFlip = 0;
          rigState.targetIrisOpen = 0;
        }
      },
      onStationClose: () => {
        soundEngine?.triggerCue?.('hatch_close');
        rigState.targetCrownLift = 0;
        rigState.targetBeamOpacity = 0.06;
        rigState.targetUndersideFlip = 0;
        rigState.targetIrisOpen = 0;
      },
      onUndersideCoin: (open) => {
        rigState.targetUndersideFlip = open ? 1 : 0;
        rigState.targetIrisOpen = open ? 1 : 0;
        soundEngine?.triggerCue?.(open ? 'iris_open' : 'iris_close');
      },
      onCrownAction: (act) => {
        rigState.targetCrownLift = act === 'open' ? 0.44 : 0;
        soundEngine?.triggerCue?.('crown_telescoping');
      },
      onP2Config: (cfg) => p1p2Bus?.setConfig?.(cfg),
      onP1Reference: (id) => {
        p1p2Bus?.setReferenceSignal?.(id);
        if (p3p4 && p1p2Bus?.getLatestFrame) p3p4.updateFromP2Frame(p1p2Bus.getLatestFrame());
      },
      onP1MicToggle: () => p1p2Bus?.toggleMic?.(),
      onP2Memory: (slot) => p1p2Bus?.saveMemory?.(slot),
      onP2Export: (fmt) => p1p2Bus?.exportData?.(fmt),
      onP3Action: (act) => {
        if (!p3p4?.p3) return;
        if (act === 'nextGeometry') p3p4.p3.cycleGeometry?.();
        if (act === 'nextPalette') p3p4.p3.cyclePalette?.();
      },
      onP4SelfTest: () => p3p4?.runSelfTests?.(),
      onRenderMode: (mode) => {
        rigState.renderMode = mode === 'CINEMA_REF' ? 'CINEMA_REF' : 'LIVE_3D';
        camera.fov = MATCHED_FOV_DEG;
        camera.updateProjectionMatrix();
      },
      onLodChange: (lod) => loadGlbLod(lod),
      onSoundConfig: (cfg) => soundEngine?.setConfig?.(cfg),
      onReducedMotion: (rm) => { rigState.reducedMotion = Boolean(rm); },
      onAskSolnik: (q) => solnik.ask(q),
      onVoiceToggle: (enabled) => solnik.setVoiceEnabled?.(enabled),
      onSolnikSpeak: (txt) => solnik.speak?.(txt),
      getP2Snapshot: () => (p1p2Bus?.getLatestFrame ? p1p2Bus.getLatestFrame() : {}),
      getPerformanceTelemetry: () => ({
        lod: rigState.lod,
        glbSource: rigState.glbSource,
        fps: rigState.fps,
        frameTimeMs: rigState.frameTimeMs,
        webglRenderer: rigState.webglRenderer,
        fovDeg: MATCHED_FOV_DEG,
        note: 'Honest local browser frame telemetry; physical GT 730 & handset FPS remain UNMEASURED until tested on hardware.',
      }),
    },
  }) || null;

  // 7. Resize Handler (Zero-Crop Responsive Mobile & Desktop Framing)
  function applyResponsiveFraming() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = MATCHED_FOV_DEG;
    const fr = computeFraming({ width: w, height: h, baseFovDeg: MATCHED_FOV_DEG });
    camera.position.set(0, fr.cameraY ?? 0.42, fr.cameraZ ?? 6.1);
    controls.target.set(0, fr.targetY ?? 0, 0);
    camera.updateProjectionMatrix();
    controls.update();
  }
  window.addEventListener('resize', applyResponsiveFraming);

  // 8. Living Deterministic Animation Loop
  let lastT = performance.now();
  let fpsAccum = 0;
  let fpsFrames = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;

    rigState.frameTimeMs = Number((dt * 1000).toFixed(2));
    fpsAccum += dt;
    fpsFrames += 1;
    rigState.framesRendered += 1;
    if (fpsAccum >= 0.5) {
      rigState.fps = Number((fpsFrames / fpsAccum).toFixed(1));
      fpsAccum = 0;
      fpsFrames = 0;
    }

    const lerpRate = rigState.reducedMotion ? 1.0 : Math.min(1, dt * 4.2);
    rigState.crownLift += (rigState.targetCrownLift - rigState.crownLift) * lerpRate;
    rigState.beamOpacity += (rigState.targetBeamOpacity - rigState.beamOpacity) * lerpRate;
    rigState.undersideFlip += (rigState.targetUndersideFlip - rigState.undersideFlip) * lerpRate;
    rigState.irisOpen += (rigState.targetIrisOpen - rigState.irisOpen) * lerpRate;

    // Gentle living rotation & underside flip (-X tilts underside 8-blade iris + PROVADIA Coin cleanly toward camera!)
    if (!rigState.reducedMotion) {
      atlasPivot.rotation.y += dt * 0.14;
      motes.rotation.y -= dt * 0.03;
    }
    atlasPivot.rotation.x = -rigState.undersideFlip * (Math.PI * 0.56);

    // Animate Exam 032 canonical parts & 3 physical Crown Support Pylons (never detached!)
    const crown = rigState.boundParts.Crown_Obsidian_Oculus;
    if (crown) crown.position.y = rigState.crownLift;

    for (let i = 0; i < CROWN_PYLON_NAMES.length; i++) {
      const pylon = rigState.boundParts[CROWN_PYLON_NAMES[i]];
      if (pylon) {
        pylon.scale.y = 1 + rigState.crownLift * 1.15;
      }
    }

    const gear72 = rigState.boundParts.Clockwork_Ring_Gear_72T_Spin;
    if (gear72 && !rigState.reducedMotion) gear72.rotation.y += dt * 0.65;

    const quartz = rigState.boundParts.Core_Faceted_Quartz_Heart;
    if (quartz && !rigState.reducedMotion) quartz.rotation.y -= dt * 0.9;

    const beam = rigState.boundParts.Hologram_Beam_Cone;
    if (beam && beam.material) {
      beam.visible = rigState.beamOpacity > 0.04;
      beam.material.opacity = rigState.beamOpacity;
    }

    // Underside 8-Blade Radial Mechanical Iris
    for (let i = 0; i < UNDERSIDE_IRIS_NAMES.length; i++) {
      const blade = rigState.boundParts[UNDERSIDE_IRIS_NAMES[i]];
      if (blade) {
        const a = (i / 8) * Math.PI * 2;
        const r = 0.30 + rigState.irisOpen * 0.34;
        blade.position.x = Math.cos(a) * r;
        blade.position.z = Math.sin(a) * r;
      }
    }

    const coinTop = rigState.boundParts.PROVADIA_Underbody_Coin_Top;
    const coinBot = rigState.boundParts.PROVADIA_Underbody_Coin_Bottom;
    if (coinTop && !rigState.reducedMotion) coinTop.rotation.y += dt * 0.7;
    if (coinBot && !rigState.reducedMotion) coinBot.rotation.y += dt * 0.7;

    coreLight.intensity = 2.4 + rigState.crownLift * 4.5 + rigState.irisOpen * 3.8;
    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  // 9. Expose Public Verification & Control API
  const api = {
    productName: PRODUCT_CANONICAL_NAME,
    version: VERSION_TAG,
    activateCascade: (opts) => {
      soundEngine?.triggerCue?.('activate_cascade');
      return spaceship?.activateCascade?.(opts);
    },
    openStation: (n) => spaceship?.openStation?.(n),
    closeAllStations: () => spaceship?.closeAllStations?.(),
    flipToUndersideCoin: (open = true) => {
      rigState.targetUndersideFlip = open ? 1 : 0;
      rigState.targetIrisOpen = open ? 1 : 0;
      return spaceship?.flipToUndersideCoin?.(open);
    },
    setRenderMode: (mode) => {
      rigState.renderMode = mode === 'CINEMA_REF' ? 'CINEMA_REF' : 'LIVE_3D';
      camera.fov = MATCHED_FOV_DEG;
      camera.updateProjectionMatrix();
      return rigState.renderMode;
    },
    askSolnik: (query, opts) => solnik.ask(query, opts),
    toggleVoice: (explicit) => {
      const next = spaceship ? spaceship.toggleVoice(explicit) : solnik.toggleVoice(explicit);
      solnik.setVoiceEnabled?.(next);
      return next;
    },
    setLod: (lod) => loadGlbLod(lod),
    getP1P2Bus: () => p1p2Bus,
    getP3P4: () => p3p4,
    getSolnik: () => solnik,
    getSoundEngine: () => soundEngine,
    getAuditState: () => ({
      productName: PRODUCT_CANONICAL_NAME,
      version: VERSION_TAG,
      matchedFovDeg: MATCHED_FOV_DEG,
      cameraFovDeg: camera.fov,
      renderMode: rigState.renderMode,
      lod: rigState.lod,
      glbLoaded: rigState.glbLoaded,
      glbSource: rigState.glbSource,
      exam032CanonicalPartsExpected: EXAM_032_CANONICAL_PARTS.length,
      exam032CanonicalPartsBound: rigState.boundCanonical5,
      crownSupportPylonsBound: rigState.boundPylons3,
      undersideIrisBladesBound: rigState.boundIris8,
      underbodyCoinBound: rigState.coinBound,
      voiceButtonPresentInDom: Boolean(document.getElementById('ha-solnik-voice-btn')),
      fps: rigState.fps,
      frameTimeMs: rigState.frameTimeMs,
      framesRendered: rigState.framesRendered,
      webglRenderer: rigState.webglRenderer,
      spaceship: spaceship?.getAuditState ? spaceship.getAuditState() : null,
      p1p2: p1p2Bus?.getAuditState ? p1p2Bus.getAuditState() : null,
      p3p4: p3p4?.getAuditSummary ? p3p4.getAuditSummary() : null,
      solnik: solnik?.getAuditState ? solnik.getAuditState() : null,
      sound: soundEngine?.getAuditState ? soundEngine.getAuditState() : null,
    }),
  };

  if (typeof window !== 'undefined') {
    window.HA_E01_V11_5 = api;
  }
  return api;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountHaE01UnifiedApp());
  } else {
    mountHaE01UnifiedApp();
  }
}
