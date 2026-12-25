import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

function copyFileSafe(src, dst) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

/**
 * STAGE 5 — WEB-READY OFFLINE PACKAGE
 * Bundles pinned local Three.js + GSAP dependencies (ZERO external network requests!),
 * exports self-contained viewer reading `model.glb`, `parts.json`, `motion.json`, and
 * `motion_graphics.json`, and writes `manifest.json` with SHA-256 hashes.
 */
export function runStage5Package({ job, reconstruction, partsJson, motionJson, motionGraphicsJson, outDir }) {
  const vendorDir = path.join(outDir, 'vendor');
  fs.mkdirSync(vendorDir, { recursive: true });

  // 1. Bundle pinned Three.js (0.174.0) + GSAP (3.12.7) locally
  const threeRoot = path.join(PKG_ROOT, 'node_modules', 'three');
  const gsapRoot = path.join(PKG_ROOT, 'node_modules', 'gsap');

  copyFileSafe(path.join(threeRoot, 'build', 'three.module.js'), path.join(vendorDir, 'three', 'build', 'three.module.js'));
  copyFileSafe(path.join(threeRoot, 'build', 'three.core.js'), path.join(vendorDir, 'three', 'build', 'three.core.js'));
  copyFileSafe(path.join(threeRoot, 'examples', 'jsm', 'loaders', 'GLTFLoader.js'), path.join(vendorDir, 'three', 'examples', 'jsm', 'loaders', 'GLTFLoader.js'));
  copyFileSafe(path.join(threeRoot, 'examples', 'jsm', 'controls', 'OrbitControls.js'), path.join(vendorDir, 'three', 'examples', 'jsm', 'controls', 'OrbitControls.js'));
  copyFileSafe(path.join(threeRoot, 'examples', 'jsm', 'utils', 'BufferGeometryUtils.js'), path.join(vendorDir, 'three', 'examples', 'jsm', 'utils', 'BufferGeometryUtils.js'));
  copyFileSafe(path.join(threeRoot, 'LICENSE'), path.join(vendorDir, 'three', 'LICENSE'));

  // Copy GSAP ESM files
  for (const f of ['index.js', 'gsap-core.js', 'CSSPlugin.js', 'package.json']) {
    const src = path.join(gsapRoot, f);
    if (fs.existsSync(src)) copyFileSafe(src, path.join(vendorDir, 'gsap', f));
  }

  // Copy shared pure evaluator, FX shaders & Solnik Genie offline browser assistant into package
  copyFileSafe(path.join(__dirname, 'motion_evaluator.mjs'), path.join(outDir, 'motion_evaluator.mjs'));
  copyFileSafe(path.join(__dirname, 'fx_shaders.mjs'), path.join(outDir, 'fx_shaders.mjs'));
  copyFileSafe(path.join(__dirname, 'solnik_genie_ui.mjs'), path.join(outDir, 'solnik_genie_ui.mjs'));

  const isCoin = partsJson.parts.length === 31;

  // 2. Write Stylesheet (zero external fonts — crisp system serif/sans/mono stack)
  const css = `
:root {
  --bg: #04070d;
  --panel: rgba(8, 13, 22, 0.84);
  --border: rgba(216, 171, 76, 0.30);
  --border-cyan: rgba(30, 230, 255, 0.42);
  --gold: #e6be62;
  --bronze: #9e7544;
  --cyan: #24ecff;
  --text: #eae6dc;
  --muted: #98a4b5;
}
* { box-sizing: border-box; }
html, body {
  margin: 0; padding: 0; width: 100%; height: 100%;
  background: radial-gradient(circle at 50% 42%, #0c1726 0%, #04070d 72%);
  color: var(--text);
  font-family: "Segoe UI", system-ui, -apple-system, sans-serif;
  overflow: hidden;
  user-select: none;
}
#stage {
  position: fixed; inset: 0; width: 100vw; height: 100vh; display: block;
}
.hud-top {
  position: fixed; top: 14px; left: 16px; right: 16px;
  display: flex; align-items: center; justify-content: space-between;
  pointer-events: none; z-index: 10;
}
.brand-pill, .mode-bar {
  pointer-events: auto;
  background: var(--panel);
  border: 1px solid var(--border);
  backdrop-filter: blur(10px);
  border-radius: 10px;
  padding: 8px 14px;
  display: flex; align-items: center; gap: 10px;
}
.brand-title {
  font-family: Georgia, "Times New Roman", serif;
  letter-spacing: 0.14em; font-size: 13px; color: var(--gold); font-weight: 700;
}
.brand-sub { font-size: 11px; color: var(--muted); letter-spacing: 0.06em; }
.badge {
  font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
  padding: 3px 8px; border-radius: 999px; border: 1px solid var(--border-cyan); color: var(--cyan);
  background: rgba(12, 42, 56, 0.6);
}
.badge.warn { border-color: #f5b942; color: #ffd470; background: rgba(68, 44, 10, 0.72); }
.btn {
  background: linear-gradient(180deg, rgba(46, 36, 22, 0.92), rgba(20, 16, 12, 0.94));
  border: 1px solid var(--border);
  color: var(--gold);
  border-radius: 7px;
  padding: 6px 11px;
  font-size: 11px; font-weight: 600; letter-spacing: 0.05em;
  cursor: pointer; transition: all 0.16s ease;
}
.btn:hover { border-color: var(--cyan); color: var(--cyan); }
.btn.active { background: rgba(16, 62, 78, 0.85); border-color: var(--cyan); color: #fff; }
.btn.primary {
  background: linear-gradient(135deg, rgba(168, 126, 48, 0.9), rgba(92, 62, 20, 0.95));
  color: #fff8e6; border-color: #f4d078;
}
.hud-left {
  position: fixed; top: 70px; left: 16px; bottom: 96px; width: 286px;
  background: var(--panel); border: 1px solid var(--border); border-radius: 12px;
  backdrop-filter: blur(10px); display: flex; flex-direction: column;
  z-index: 10; overflow: hidden;
}
.panel-head {
  padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.08);
  font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: var(--gold);
  text-transform: uppercase; display: flex; justify-content: space-between; align-items: center;
}
.layer-list { flex: 1; overflow-y: auto; padding: 6px; }
.layer-item {
  padding: 7px 9px; margin-bottom: 4px; border-radius: 7px;
  border: 1px solid transparent; cursor: pointer;
  display: flex; align-items: center; gap: 8px; font-size: 11.5px;
  background: rgba(255,255,255,0.02);
}
.layer-item:hover { border-color: var(--border); background: rgba(216,171,76,0.08); }
.layer-item.selected { border-color: var(--cyan); background: rgba(24, 96, 118, 0.34); }
.layer-item.locked { opacity: 0.42; cursor: not-allowed; }
.layer-num {
  width: 22px; height: 22px; border-radius: 5px; display: grid; place-items: center;
  font-size: 10px; font-weight: 700; background: rgba(216,171,76,0.14); color: var(--gold);
  flex-shrink: 0;
}
.hud-right {
  position: fixed; top: 70px; right: 16px; bottom: 96px; width: 312px;
  background: var(--panel); border: 1px solid var(--border); border-radius: 12px;
  backdrop-filter: blur(10px); display: flex; flex-direction: column;
  z-index: 10; overflow-y: auto; padding: 12px; gap: 10px;
}
.section-card {
  background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.07);
  border-radius: 8px; padding: 10px;
}
.section-card h3 {
  margin: 0 0 6px 0; font-size: 11px; letter-spacing: 0.09em; text-transform: uppercase; color: var(--cyan);
}
.info-title { font-family: Georgia, serif; font-size: 15px; color: var(--gold); margin: 0 0 3px 0; }
.info-sub { font-size: 11px; color: var(--cyan); margin: 0 0 6px 0; }
.info-body { font-size: 11.5px; line-height: 1.45; color: #d6dce5; margin: 0; }
.kv { display: flex; justify-content: space-between; font-size: 11px; padding: 3px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
.kv span:first-child { color: var(--muted); }
.kv span:last-child { color: var(--text); font-family: Consolas, monospace; }
.control-row { margin-top: 7px; }
.control-row label { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); margin-bottom: 3px; }
.control-row input[type="range"], .control-row select { width: 100%; accent-color: var(--cyan); }
.signin-keys { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 8px; }
.signin-btn {
  padding: 6px 8px; border-radius: 6px; border: 1px solid var(--border-cyan);
  background: rgba(10, 26, 38, 0.85); color: #e8f8ff; font-size: 11px; cursor: pointer;
  text-align: left;
}
.signin-btn:hover { background: rgba(26, 98, 124, 0.72); border-color: var(--gold); }
.hud-bottom {
  position: fixed; left: 16px; right: 16px; bottom: 14px;
  background: var(--panel); border: 1px solid var(--border); border-radius: 12px;
  backdrop-filter: blur(10px); padding: 10px 16px; z-index: 10;
  display: flex; align-items: center; gap: 12px;
}
.scrubber-wrap { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.scrubber-meta { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); }
#progressRange { width: 100%; accent-color: var(--gold); cursor: pointer; }
#eventLog {
  font-family: Consolas, monospace; font-size: 10.5px; color: #9beeff;
  background: rgba(0, 12, 20, 0.7); padding: 6px 8px; border-radius: 6px;
  max-height: 76px; overflow-y: auto; line-height: 1.4;
}
.hidden-ui .hud-top, .hidden-ui .hud-left, .hidden-ui .hud-right, .hidden-ui .hud-bottom { opacity: 0; pointer-events: none; }
`;
  fs.writeFileSync(path.join(outDir, 'styles.css'), css.trim() + '\n');

  // 3. Write HTML entry point using strict local importmap (ZERO external URLs!)
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>PROVADIA EVOLUTION — ${partsJson.objectName}</title>
  <link rel="stylesheet" href="./styles.css" />
  <script type="importmap">
  {
    "imports": {
      "three": "./vendor/three/build/three.module.js",
      "three/addons/": "./vendor/three/examples/jsm/",
      "gsap": "./vendor/gsap/index.js"
    }
  }
  </script>
</head>
<body>
  <canvas id="stage"></canvas>

  <header class="hud-top">
    <div class="brand-pill">
      <div>
        <div class="brand-title">PROVADIA // EVOLUTION 3D</div>
        <div class="brand-sub">${isCoin ? '31-Layer Civilization Instrument · Real 3D · Offline Local Runtime' : `${partsJson.objectName} · Generalization Proof · Offline Local Runtime`}</div>
      </div>
      <span id="modeBadge" class="badge">VISITOR MODE</span>
      <span id="fpsBadge" class="badge">-- FPS</span>
    </div>
    <div class="mode-bar">
      <button id="btnVisitorMode" class="btn active">Visitor Mode</button>
      <button id="btnInspectMode" class="btn">Local Inspection Mode</button>
      <button id="btnPressMechanism" class="btn primary">Press Latch: Open</button>
      <button id="btnResetView" class="btn">Reset Camera</button>
    </div>
  </header>

  <aside class="hud-left">
    <div class="panel-head">
      <span>Assemblies (${partsJson.parts.length})</span>
      <span id="gapCounter">0 / ${Math.max(0, partsJson.parts.length - 1)} Gaps</span>
    </div>
    <div id="layerList" class="layer-list"></div>
  </aside>

  <aside class="hud-right">
    <div class="section-card">
      <h3>Selected Assembly</h3>
      <div id="selTitle" class="info-title">Ready</div>
      <div id="selSub" class="info-sub">Click any layer or press latch</div>
      <p id="selBody" class="info-body"></p>
      <div style="display:flex;gap:6px;margin-top:8px;">
        <button id="btnLocalOpen" class="btn primary" style="flex:1">Open Selected Layer Only</button>
        <button id="btnLocalClose" class="btn">Close Layer</button>
      </div>
    </div>

    ${isCoin ? `
    <div class="section-card">
      <h3>Layer 31 · 5 Sign-In Keys</h3>
      <div class="info-body" style="font-size:10.5px;color:#98a4b5;">Physical 3D keys carried on the coin face. No fake auth success; binds to house OAuth in production.</div>
      <div class="signin-keys" id="signinKeysPanel"></div>
    </div>

    <div class="section-card">
      <h3>Layer 30 · Black Keel Readings</h3>
      <div id="keelReadings"></div>
    </div>
    ` : ''}

    <div class="section-card">
      <h3>Motion Graphics Engine</h3>
      <div class="control-row">
        <label><span>Preset</span><span id="presetLabel">Ancient Ceremonial</span></label>
        <select id="presetSelect">
          <option value="ancient_ceremonial">Ancient Ceremonial</option>
          <option value="tactical_precision">Tactical Precision</option>
          <option value="orbital_showcase">Orbital Showcase</option>
        </select>
      </div>
      <div class="control-row">
        <label><span>Energy Streams &amp; Particles</span><span id="valEnergy">1.00</span></label>
        <input id="slEnergy" type="range" min="0" max="1.6" step="0.05" value="1.0" />
      </div>
      <div class="control-row">
        <label><span>Glow &amp; Lighting</span><span id="valGlow">1.15</span></label>
        <input id="slGlow" type="range" min="0.2" max="1.8" step="0.05" value="1.15" />
      </div>
      <div class="control-row">
        <label><span>Accordion Breathing</span><span id="valAccordion">1.00</span></label>
        <input id="slAccordion" type="range" min="0" max="1.6" step="0.05" value="1.0" />
      </div>
      <div class="control-row" style="display:flex;gap:8px;align-items:center;margin-top:8px;">
        <label style="margin:0;gap:5px;align-items:center;cursor:pointer;">
          <input id="chkCamRail" type="checkbox" /> Cinematic Camera Rail
        </label>
        <label style="margin:0;gap:5px;align-items:center;cursor:pointer;">
          <input id="chkSatellites" type="checkbox" checked /> 3D Satellites
        </label>
      </div>
    </div>

    <div class="section-card">
      <h3>Diagnostic &amp; Auth Hook Log</h3>
      <div id="eventLog">Booting offline EVOLUTION runtime...</div>
    </div>
  </aside>

  <footer class="hud-bottom">
    <button id="btnPlay" class="btn primary">Play</button>
    <button id="btnPause" class="btn">Pause</button>
    <button id="btnReverse" class="btn">Reverse</button>
    <div class="scrubber-wrap">
      <div class="scrubber-meta">
        <span id="phaseLabel">Phase: Present Whole Artifact</span>
        <span id="progressReadout">Progress: 0.000 · Return-to-Rest: 0.00e+0</span>
      </div>
      <input id="progressRange" type="range" min="0" max="1" step="0.001" value="0" />
    </div>
  </footer>

  <script type="module" src="./viewer.mjs"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(outDir, 'index.html'), html);

  // 4. Write Viewer Runtime (`viewer.mjs`) consuming model.glb + parts.json + motion.json + motion_graphics.json via Three.js + GSAP
  const viewerJs = `import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { gsap } from 'gsap';
import { evaluateMotionState } from './motion_evaluator.mjs';
import { createOfflineStudioEnv, createEvolutionFxRig } from './fx_shaders.mjs';
import { mountSolnikGenieWidget } from './solnik_genie_ui.mjs';

const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#04070d');
scene.environment = createOfflineStudioEnv(THREE, renderer);

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.05, 80);
camera.position.set(0.0, 2.35, 2.15);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.minDistance = 0.85;
controls.maxDistance = 16.0;
controls.target.set(0, 0, 0);

const eventLogEl = document.getElementById('eventLog');
function logEvent(msg) {
  const line = '[' + new Date().toISOString().slice(11, 19) + '] ' + msg;
  eventLogEl.textContent = line + '\\n' + eventLogEl.textContent;
}

// State
const state = {
  mode: 'visitor', // 'visitor' | 'inspection'
  progress: 0.0,
  localOpenLayerId: null,
  localOpenProgress: 0.0,
  selectedLayerId: null,
  preset: 'ancient_ceremonial',
  energyIntensity: 1.0,
  glowIntensity: 1.15,
  accordionStrength: 1.0,
  particleCount: 420,
  cinematicCamera: false,
  showSatellites: true,
  isCoin: false,
  ready: false,
  fps: 0,
};

let partsData = null;
let motionData = null;
let mgData = null;
let rootGroup = null;
let fxRig = null;
const nodeById = new Map();
const clickableMeshes = [];

// GSAP Master Timeline (fully reversible, scrubbable, direct-seekable)
const tlProxy = { progress: 0 };
const masterTimeline = gsap.timeline({ paused: true });
masterTimeline.to(tlProxy, {
  progress: 1,
  duration: 7.5,
  ease: 'none',
  onUpdate: () => {
    state.progress = tlProxy.progress;
    syncUiFromState();
    applyDeterministicFrame();
  },
});

const localProxy = { value: 0 };
let localTween = null;

function setProgressDirect(val) {
  const p = Math.max(0, Math.min(1, Number(val) || 0));
  masterTimeline.pause();
  masterTimeline.progress(p);
  tlProxy.progress = p;
  state.progress = p;
  syncUiFromState();
  applyDeterministicFrame();
}

function openLayerLocally(layerId, targetVal = 1.0, instant = false) {
  if (state.mode === 'visitor' && state.isCoin && layerId !== 'layer_31_provadia_face') {
    logEvent('VISITOR_GATE: Only Layer 31 (PROVADIA Face) responds before confirmed sign-in.');
    return;
  }
  state.selectedLayerId = layerId;
  state.localOpenLayerId = layerId;
  if (localTween) localTween.kill();
  if (instant) {
    localProxy.value = targetVal;
    state.localOpenProgress = targetVal;
    applyDeterministicFrame();
    renderLayerDetails(layerId);
    highlightLayerList();
    return;
  }
  localTween = gsap.to(localProxy, {
    value: targetVal,
    duration: 1.15,
    ease: 'power3.inOut',
    onUpdate: () => {
      state.localOpenProgress = localProxy.value;
      applyDeterministicFrame();
    },
  });
  renderLayerDetails(layerId);
  highlightLayerList();
  logEvent((targetVal > 0 ? 'LOCAL_OPEN: ' : 'LOCAL_CLOSE: ') + layerId + ' (all neighbors stationary)');
}

function applyDeterministicFrame() {
  if (!motionData || !rootGroup) return;
  const poses = evaluateMotionState(motionData, {
    progress: state.progress,
    localOpenLayerId: state.localOpenLayerId,
    localOpenProgress: state.localOpenProgress,
    accordionStrength: state.accordionStrength,
  });

  for (const [id, pose] of poses.entries()) {
    const obj = nodeById.get(id);
    if (!obj) continue;
    obj.position.set(pose.translation[0], pose.translation[1], pose.translation[2]);
    obj.quaternion.set(
      pose.rotationQuaternion[0],
      pose.rotationQuaternion[1],
      pose.rotationQuaternion[2],
      pose.rotationQuaternion[3]
    );
    obj.scale.set(pose.scale[0], pose.scale[1], pose.scale[2]);
  }

  // Subtle reversible turntable spin when unfolding (returns cleanly to 0 at progress=0)
  // For coin (all layer pivots on Y axis), pausing spin on local open keeps neighbors strictly stationary.
  // For off-axis architectural assemblies, spin stays invariant to localOpenProgress so neighbors never drift!
  const baseSpin = mgData?.presets?.[state.preset]?.spinSpeedRadPerProgress ?? 0.55;
  const spinFactor = state.isCoin ? (state.localOpenProgress > 0.01 ? 0.0 : baseSpin) : baseSpin;
  rootGroup.rotation.y = state.progress * Math.PI * spinFactor;

  // Optional reversible cinematic camera rail
  if (state.cinematicCamera && mgData?.reversibleEffects?.cameraRails) {
    const rails = mgData.reversibleEffects.cameraRails;
    const p = state.progress;
    const a = p < 0.5 ? rails.closedPose : rails.midPose;
    const b = p < 0.5 ? rails.midPose : rails.fullOpenPose;
    const t = p < 0.5 ? p * 2 : (p - 0.5) * 2;
    camera.position.set(
      a.position[0] + (b.position[0] - a.position[0]) * t,
      a.position[1] + (b.position[1] - a.position[1]) * t,
      a.position[2] + (b.position[2] - a.position[2]) * t
    );
    controls.target.set(0, 0, 0);
  }

  let selWorldPos = null;
  if (state.selectedLayerId && nodeById.has(state.selectedLayerId)) {
    selWorldPos = new THREE.Vector3();
    nodeById.get(state.selectedLayerId).getWorldPosition(selWorldPos);
  }

  if (fxRig) {
    fxRig.update({
      progress: state.progress,
      energyIntensity: state.energyIntensity,
      glowIntensity: state.glowIntensity,
      particleCount: state.particleCount,
      showSatellites: state.showSatellites,
      selectedLayerWorldPos: selWorldPos,
      localOpenProgress: state.localOpenProgress,
    });
  }
}

function measureReturnToRestError() {
  if (!motionData) return 0;
  let maxErr = 0;
  for (const track of motionData.tracks) {
    const obj = nodeById.get(track.nodeId);
    if (!obj) continue;
    const rt = track.restTransform.translation;
    const rq = track.restTransform.rotationQuaternion;
    const posErr = Math.hypot(obj.position.x - rt[0], obj.position.y - rt[1], obj.position.z - rt[2]);
    const qErr = Math.hypot(
      obj.quaternion.x - rq[0],
      obj.quaternion.y - rq[1],
      obj.quaternion.z - rq[2],
      obj.quaternion.w - rq[3]
    );
    maxErr = Math.max(maxErr, posErr, qErr);
  }
  return maxErr;
}

function syncUiFromState() {
  const slider = document.getElementById('progressRange');
  slider.value = state.progress.toFixed(3);
  const gaps = Math.round(state.progress * Math.max(0, (partsData?.parts?.length || 1) - 1));
  document.getElementById('gapCounter').textContent = gaps + ' / ' + Math.max(0, (partsData?.parts?.length || 1) - 1) + ' Gaps';
  const errStr = state.progress === 0 && state.localOpenProgress === 0
    ? measureReturnToRestError().toExponential(2)
    : 'active';
  document.getElementById('progressReadout').textContent = 'Progress: ' + state.progress.toFixed(3) + ' · Return-to-Rest: ' + errStr;

  let phaseText = 'Present Whole Artifact';
  for (const ph of motionData?.choreographyPhases || []) {
    if (state.progress >= ph.range[0] && state.progress <= ph.range[1]) phaseText = ph.label;
  }
  document.getElementById('phaseLabel').textContent = 'Phase: ' + phaseText;
  document.getElementById('btnPressMechanism').textContent = state.progress > 0.5 ? 'Press Latch: Reassemble' : 'Press Latch: Open';
}

function renderLayerDetails(layerId) {
  const part = partsData.parts.find((p) => p.id === layerId);
  if (!part) return;
  document.getElementById('selTitle').textContent = String(part.index).padStart(2, '0') + ' · ' + part.worldName;
  document.getElementById('selSub').textContent = part.instrumentName + ' [' + part.provenance + ']';
  document.getElementById('selBody').textContent = part.summary || '';
}

function highlightLayerList() {
  document.querySelectorAll('.layer-item').forEach((el) => {
    const id = el.dataset.layerId;
    el.classList.toggle('selected', id === state.selectedLayerId);
    const locked = state.mode === 'visitor' && state.isCoin && id !== 'layer_31_provadia_face';
    el.classList.toggle('locked', locked);
  });
}

function renderKeelPanel() {
  const el = document.getElementById('keelReadings');
  if (!el) return;
  const keel = partsData.parts.find((p) => p.id === 'layer_30_black_keel');
  if (!keel) return;
  const isInspect = state.mode === 'inspection';
  const fixtureValues = {
    coin: 'PROVADIA [TEST FIXTURE]',
    mint: 'SEAL-READY [TEST FIXTURE]',
    pool: 'COMB-SYNC [TEST FIXTURE]',
    price: 'OFFLINE-BENCH-ONLY (NOT LIVE)',
    activity: '0 LIVE TX [TEST FIXTURE]',
  };
  el.innerHTML = (keel.attachmentPoints || []).map((ap) => {
    const val = isInspect ? fixtureValues[ap.reading] : 'UNBOUND_PRODUCTION_FEED';
    return '<div class="kv"><span>' + ap.reading.toUpperCase() + ' (' + ap.id + ')</span><span>' + val + '</span></div>';
  }).join('');
}

function setMode(mode) {
  state.mode = mode;
  const badge = document.getElementById('modeBadge');
  document.getElementById('btnVisitorMode').classList.toggle('active', mode === 'visitor');
  document.getElementById('btnInspectMode').classList.toggle('active', mode === 'inspection');
  if (mode === 'visitor') {
    badge.textContent = 'VISITOR MODE (LOCKED TO FACE)';
    badge.classList.remove('warn');
    if (state.isCoin) {
      state.localOpenLayerId = null;
      state.localOpenProgress = 0;
      setProgressDirect(0);
      state.selectedLayerId = 'layer_31_provadia_face';
      renderLayerDetails('layer_31_provadia_face');
    }
    logEvent('MODE: Visitor Mode active — only Layer 31 Face responds before confirmed sign-in.');
  } else {
    badge.textContent = 'LOCAL INSPECTION MODE · TEST FIXTURES';
    badge.classList.add('warn');
    logEvent('MODE: Local Inspection Mode active — all 31 mechanisms unlocked with labeled offline fixtures.');
  }
  highlightLayerList();
  renderKeelPanel();
}

function applyPreset(presetKey) {
  const pr = mgData?.presets?.[presetKey];
  if (!pr) return;
  state.preset = presetKey;
  state.energyIntensity = pr.energyStreamIntensity;
  state.glowIntensity = pr.glowIntensity;
  state.accordionStrength = pr.accordionStrength;
  state.particleCount = pr.particleCount;
  state.showSatellites = pr.orbitalSatellites;
  masterTimeline.duration(pr.autoPlayDurationSec);
  document.getElementById('presetLabel').textContent = pr.label;
  document.getElementById('slEnergy').value = state.energyIntensity;
  document.getElementById('valEnergy').textContent = state.energyIntensity.toFixed(2);
  document.getElementById('slGlow').value = state.glowIntensity;
  document.getElementById('valGlow').textContent = state.glowIntensity.toFixed(2);
  document.getElementById('slAccordion').value = state.accordionStrength;
  document.getElementById('valAccordion').textContent = state.accordionStrength.toFixed(2);
  document.getElementById('chkSatellites').checked = state.showSatellites;
  applyDeterministicFrame();
  logEvent('PRESET: ' + pr.label);
}

// Boot: load local model.glb + JSON files (zero external requests)
async function boot() {
  const [pRes, mRes, mgRes] = await Promise.all([
    fetch('./parts.json'),
    fetch('./motion.json'),
    fetch('./motion_graphics.json'),
  ]);
  partsData = await pRes.json();
  motionData = await mRes.json();
  mgData = await mgRes.json();
  state.isCoin = partsData.parts.length === 31;

  const loader = new GLTFLoader();
  const useMobile = window.innerWidth <= 768 || Boolean(navigator.connection?.saveData);
  const candidateGlb = useMobile ? './model.mobile.glb' : './model.desktop.glb';
  let loadedProfile = useMobile ? 'mobile' : 'desktop';
  const gltf = await new Promise((resolve, reject) => {
    loader.load(candidateGlb, resolve, undefined, () => {
      loadedProfile = 'canonical';
      loader.load('./model.glb', resolve, undefined, reject);
    });
  });

  rootGroup = gltf.scene;
  scene.add(rootGroup);

  // Index GLB nodes by exact ID
  rootGroup.traverse((obj) => {
    if (obj.name) nodeById.set(obj.name, obj);
    if (obj.isMesh) clickableMeshes.push(obj);
  });

  fxRig = createEvolutionFxRig(THREE, scene, motionData, mgData);

  // Populate layer list (top crown down to base)
  const listEl = document.getElementById('layerList');
  const ordered = [...partsData.parts].reverse();
  for (const part of ordered) {
    const item = document.createElement('div');
    item.className = 'layer-item';
    item.dataset.layerId = part.id;
    item.innerHTML = '<div class="layer-num">' + String(part.index).padStart(2, '0') + '</div>'
      + '<div><div style="font-weight:600;color:#efe9dc;">' + part.worldName + '</div>'
      + '<div style="font-size:10px;color:#8fa0b5;">' + part.instrumentName + '</div></div>';
    item.addEventListener('click', () => {
      if (state.mode === 'visitor' && state.isCoin && part.id !== 'layer_31_provadia_face') {
        logEvent('VISITOR_GATE: Sign in via Layer 31 Face before inspecting ' + part.worldName + '.');
        return;
      }
      state.selectedLayerId = part.id;
      renderLayerDetails(part.id);
      highlightLayerList();
      applyDeterministicFrame();
    });
    listEl.appendChild(item);
  }

  // Populate 5 Sign-In Keys on Layer 31
  const signInPanel = document.getElementById('signinKeysPanel');
  if (signInPanel && state.isCoin) {
    const face = partsData.parts.find((p) => p.id === 'layer_31_provadia_face');
    for (const ap of face.attachmentPoints || []) {
      const b = document.createElement('button');
      b.className = 'signin-btn';
      b.textContent = '• ' + ap.provider;
      b.addEventListener('click', () => {
        logEvent('SIGNIN_KEY_PRESSED: ' + ap.provider + ' (' + ap.id + ') -> UNBOUND_PRODUCTION_OAUTH (no fake sign-in)');
      });
      signInPanel.appendChild(b);
    }
  }

  // Wire UI controls
  document.getElementById('btnVisitorMode').addEventListener('click', () => setMode('visitor'));
  document.getElementById('btnInspectMode').addEventListener('click', () => setMode('inspection'));
  document.getElementById('btnResetView').addEventListener('click', () => {
    camera.position.set(0.0, 2.35, 2.15);
    controls.target.set(0, 0, 0);
    controls.update();
  });

  document.getElementById('btnPressMechanism').addEventListener('click', () => {
    if (state.mode === 'visitor' && state.isCoin) {
      logEvent('VISITOR_GATE: Full stack latch locked before confirmed sign-in. Switch to Local Inspection Mode to test offline.');
      return;
    }
    if (state.progress < 0.5) {
      masterTimeline.play();
    } else {
      masterTimeline.reverse();
    }
  });

  document.getElementById('btnPlay').addEventListener('click', () => {
    if (state.mode === 'visitor' && state.isCoin) {
      logEvent('VISITOR_GATE: Switch to Local Inspection Mode to scrub all 31 layers offline.');
      return;
    }
    masterTimeline.play();
  });
  document.getElementById('btnPause').addEventListener('click', () => masterTimeline.pause());
  document.getElementById('btnReverse').addEventListener('click', () => {
    if (state.mode === 'visitor' && state.isCoin) return;
    masterTimeline.reverse();
  });

  document.getElementById('progressRange').addEventListener('input', (e) => {
    if (state.mode === 'visitor' && state.isCoin) {
      e.target.value = '0';
      logEvent('VISITOR_GATE: Scrubbing locked before confirmed sign-in. Switch to Local Inspection Mode.');
      return;
    }
    setProgressDirect(parseFloat(e.target.value));
  });

  document.getElementById('btnLocalOpen').addEventListener('click', () => {
    if (state.selectedLayerId) openLayerLocally(state.selectedLayerId, 1.0, false);
  });
  document.getElementById('btnLocalClose').addEventListener('click', () => {
    if (state.localOpenLayerId) openLayerLocally(state.localOpenLayerId, 0.0, false);
  });

  // Editable Motion Graphics Controls
  document.getElementById('presetSelect').addEventListener('change', (e) => applyPreset(e.target.value));
  document.getElementById('slEnergy').addEventListener('input', (e) => {
    state.energyIntensity = parseFloat(e.target.value);
    document.getElementById('valEnergy').textContent = state.energyIntensity.toFixed(2);
    applyDeterministicFrame();
  });
  document.getElementById('slGlow').addEventListener('input', (e) => {
    state.glowIntensity = parseFloat(e.target.value);
    document.getElementById('valGlow').textContent = state.glowIntensity.toFixed(2);
    applyDeterministicFrame();
  });
  document.getElementById('slAccordion').addEventListener('input', (e) => {
    state.accordionStrength = parseFloat(e.target.value);
    document.getElementById('valAccordion').textContent = state.accordionStrength.toFixed(2);
    applyDeterministicFrame();
  });
  document.getElementById('chkCamRail').addEventListener('change', (e) => {
    state.cinematicCamera = e.target.checked;
    applyDeterministicFrame();
  });
  document.getElementById('chkSatellites').addEventListener('change', (e) => {
    state.showSatellites = e.target.checked;
    applyDeterministicFrame();
  });

  // Shift+Wheel scrubs timeline reversibly without fighting OrbitControls zoom
  window.addEventListener('wheel', (e) => {
    if (!e.shiftKey) return;
    if (state.mode === 'visitor' && state.isCoin) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.03 : -0.03;
    setProgressDirect(state.progress + delta);
  }, { passive: false });

  // 3D Raycast click selection (pressable 3D sign-in keys & layers)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };
  canvas.addEventListener('pointerdown', (e) => { downPos = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (!hits.length) return;
    let cur = hits[0].object;
    while (cur && cur.parent) {
      if (cur.name && cur.name.startsWith('signin_key_')) {
        logEvent('3D_SIGNIN_KEY_PRESSED: ' + cur.name + ' -> UNBOUND_PRODUCTION_OAUTH (no fake sign-in)');
        return;
      }
      if (cur.name && partsData.parts.some((p) => p.id === cur.name)) {
        if (state.mode === 'visitor' && state.isCoin && cur.name !== 'layer_31_provadia_face') {
          logEvent('VISITOR_GATE: Only Layer 31 Face responds before sign-in.');
          return;
        }
        state.selectedLayerId = cur.name;
        renderLayerDetails(cur.name);
        highlightLayerList();
        applyDeterministicFrame();
        logEvent('SELECTED_3D: ' + cur.name);
        return;
      }
      cur = cur.parent;
    }
  });

  state.selectedLayerId = state.isCoin ? 'layer_31_provadia_face' : partsData.parts[0].id;
  renderLayerDetails(state.selectedLayerId);
  applyPreset(mgData.activePreset || 'ancient_ceremonial');
  setMode(state.isCoin ? 'visitor' : 'inspection');
  setProgressDirect(0);
  mountSolnikGenieWidget({
    getState: () => ({ ...state, returnToRestError: measureReturnToRestError() }),
    setMode,
    setProgress: setProgressDirect,
    openLayerLocally: (id, v = 1.0) => openLayerLocally(id, v, true),
    applyPreset,
    setCamera: (px, py, pz, tx = 0, ty = 0, tz = 0) => window.__EVOLUTION__.setCamera(px, py, pz, tx, ty, tz),
    partsData,
    logEvent,
  });
  state.ready = true;
  logEvent('READY: Loaded model.glb (' + partsData.parts.length + ' assemblies) + Solnik Genie (MCR-0150) offline.');
}

// Programmatic verification & camera harness API
window.__EVOLUTION__ = {
  getState: () => ({ ...state, returnToRestError: measureReturnToRestError() }),
  setMode,
  setProgress: setProgressDirect,
  openLayerLocally: (id, v = 1.0) => openLayerLocally(id, v, true),
  setCamera: (px, py, pz, tx = 0, ty = 0, tz = 0) => {
    state.cinematicCamera = false;
    const prevDamp = controls.enableDamping;
    controls.enableDamping = false;
    camera.position.set(px, py, pz);
    controls.target.set(tx, ty, tz);
    controls.update();
    controls.enableDamping = prevDamp;
    renderer.render(scene, camera);
  },
  setHudHidden: (hidden) => document.body.classList.toggle('hidden-ui', Boolean(hidden)),
  getNodeWorldPositions: () => {
    const out = {};
    for (const part of partsData?.parts || []) {
      const n = nodeById.get(part.id);
      if (n) {
        const v = new THREE.Vector3();
        n.getWorldPosition(v);
        out[part.id] = [Number(v.x.toFixed(6)), Number(v.y.toFixed(6)), Number(v.z.toFixed(6))];
      }
    }
    return out;
  },
};

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// FPS meter + Render loop
let frames = 0;
let lastFpsTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
  frames++;
  if (now - lastFpsTime >= 500) {
    state.fps = Math.round((frames * 1000) / (now - lastFpsTime));
    document.getElementById('fpsBadge').textContent = state.fps + ' FPS';
    frames = 0;
    lastFpsTime = now;
  }
}

boot().catch((err) => {
  console.error(err);
  logEvent('BOOT_ERROR: ' + err.message);
});
requestAnimationFrame(animate);
`;
  fs.writeFileSync(path.join(outDir, 'viewer.mjs'), viewerJs);

  // 5. Write Manifest with full input & output SHA-256 hashes
  const filesToHash = [
    'model.glb',
    'model.desktop.glb',
    'model.mobile.glb',
    'parts.json',
    'part_hierarchy.json',
    'kinematics_and_collision.json',
    'motion.json',
    'motion_graphics.json',
    'optimization_report.json',
    'scene.json',
    'export_bundle.json',
    'scientific_validation.json',
    'index.html',
    'viewer.mjs',
    'styles.css',
    'motion_evaluator.mjs',
    'fx_shaders.mjs',
    'solnik_genie_ui.mjs',
    'stage1/job.json',
    'stage2/body_raw.glb',
    'stage2/reconstruction.json',
    'stage2/comparison_input_vs_reconstructed.png',
  ];
  const outputs = {};
  let totalBytes = 0;
  for (const rel of filesToHash) {
    const abs = path.join(outDir, rel);
    if (fs.existsSync(abs)) {
      const sz = fs.statSync(abs).size;
      totalBytes += sz;
      outputs[rel] = { bytes: sz, sha256: sha256File(abs) };
    }
  }

  // Sum vendor size too
  let vendorBytes = 0;
  const walkVendor = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const fp = path.join(d, entry.name);
      if (entry.isDirectory()) walkVendor(fp);
      else vendorBytes += fs.statSync(fp).size;
    }
  };
  walkVendor(vendorDir);

  const manifest = {
    schemaVersion: '1.0.0',
    generator: 'PROVADIA EVOLUTION v1.0.0',
    createdAt: new Date().toISOString(),
    objectName: partsJson.objectName,
    input: {
      sourcePath: job.input.sourcePath,
      preservedPath: job.input.preservedPath,
      sha256: job.input.sha256,
      bytes: job.input.bytes,
    },
    reconstructionBackend: reconstruction.backend,
    counts: partsJson.counts,
    bundledDependencies: {
      three: { version: '0.174.0', license: 'MIT', localPath: 'vendor/three/' },
      gsap: { version: '3.12.7', license: 'GSAP Standard No-Charge License', localPath: 'vendor/gsap/' },
    },
    packageSizeBytes: totalBytes + vendorBytes,
    coreExportBytes: totalBytes,
    vendorBundleBytes: vendorBytes,
    offlineGuarantee: {
      zeroExternalRequests: true,
      zeroRuntimeApiKeys: true,
      zeroGpuStreamingCharges: true,
    },
    outputs,
  };

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  return manifest;
}
