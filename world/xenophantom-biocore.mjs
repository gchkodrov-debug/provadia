/**
 * PROVADIA v47.1.0-LIVE — XENOPHANTOM // BIO-CORE (Design #2 Stealth Web3 Front Gate)
 * ====================================================================================
 * Pure Three.js + WebGL2 ES Module (UTF-8 NO-BOM · $0.00 · Zero video-tag fakery ·
 * Zero external paid calls · Zero hardcoded user-home paths).
 *
 * Exports:
 *   - AGENT_CODENAME = "XENOPHANTOM"
 *   - LIGHT_LAYER_METRICS (FEATHER <= 2.0 MB, LIGHT <= 5.0 MB, 0 B heavy boot weights)
 *   - EXPLODED_6_LAYERS (Top 5 Front-Door Living Apps + Layer 6 Kernel)
 *   - EyeOfEternityEngine (120 Hz fixed-step seam unlatch & optic kinematics)
 *   - mountXenophantomGate(THREE, hostEl, callbacks)
 */

import {
  FOUNDER_PRICE_SCHEDULE_V1,
  getTop5AppPricing,
} from '../js/provadia_founder_price_schedule_v47.mjs';

export const AGENT_CODENAME = 'XENOPHANTOM';
export const FOUNDER_SCHEDULE_VERSION = FOUNDER_PRICE_SCHEDULE_V1.founderScheduleVersion;

const FIVE_DOOR_SVG_ICONS = Object.freeze({
  windows: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5" fill="#38bdf8"/><rect x="13" y="3" width="8" height="8" rx="1.5" fill="#22d3ee"/><rect x="3" y="13" width="8" height="8" rx="1.5" fill="#0ea5e9"/><rect x="13" y="13" width="8" height="8" rx="1.5" fill="#67e8f9"/></svg>',
  macos: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="4" width="16" height="11" rx="2" stroke="#cbd5e1" stroke-width="1.8"/><path d="M2 18h20" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>',
  ipad: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2.5" stroke="#54ecff" stroke-width="1.8"/><circle cx="19" cy="12" r="1" fill="#54ecff"/><rect x="5" y="7" width="11" height="10" rx="1" fill="rgba(84,236,255,0.18)"/></svg>',
  iphone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2.5" stroke="#f0c975" stroke-width="1.8"/><line x1="10.5" y1="5" x2="13.5" y2="5" stroke="#f0c975" stroke-width="1.4" stroke-linecap="round"/></svg>',
  android: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6" y="4" width="12" height="16" rx="2.5" stroke="#5ceab8" stroke-width="1.8"/><path d="M9 10h6M9 14h6" stroke="#5ceab8" stroke-width="1.6" stroke-linecap="round"/></svg>',
});

const FIVE_DOOR_ITEMS_DEFAULT = [
  { id: 'windows', label: 'Windows', sub: '.exe', badge: 'Windows PC .exe' },
  { id: 'macos', label: 'Mac', sub: '.dmg', badge: 'Mac Universal .dmg' },
  { id: 'ipad', label: 'iPad Edition', sub: '167px · Safari', badge: 'Dedicated iPad Edition' },
  { id: 'iphone', label: 'iPhone', sub: '.ipa', badge: 'iPhone .ipa' },
  { id: 'android', label: 'Android', sub: '.apk', badge: 'Samsung & Android .apk' },
];

export const LIGHT_LAYER_METRICS = Object.freeze({
  codename: AGENT_CODENAME,
  tier: 'FEATHER',
  featherMaxMb: 2.0,
  lightMaxMb: 5.0,
  heavyBootWeightsBytes: 0,
  openrouterSyncCalls: 0,
  agentFeeUsd: 0,
  videoFakeryElements: 0,
  kinematicsHz: 120,
});

export const EXPLODED_6_LAYERS = Object.freeze([
  {
    id: 'layer_1_ha_e01',
    layerNumber: 1,
    code: 'L1',
    name: 'HA-E01',
    subtitle: 'Harmonic Atlas · 17-Station Scientific Instrument',
    href: '/ha_e01/',
    accent: '#22d3ee',
    zOffset: 0.48,
    ...getTop5AppPricing('harmonicAtlas'),
  },
  {
    id: 'layer_2_wonderforge',
    layerNumber: 2,
    code: 'L2',
    name: 'WonderForge Kids',
    subtitle: 'Interactive 3D Learning & Safe Creative Foundry',
    href: '/w24_infinite_academy_world.html',
    accent: '#38bdf8',
    zOffset: 0.36,
    ...getTop5AppPricing('wonderForgeKids'),
  },
  {
    id: 'layer_3_ivo_desk',
    layerNumber: 3,
    code: 'L3',
    name: 'Ivo Cyborg Desk',
    subtitle: 'Playable AI Cyborg · The Threshold Arch & Local Brain',
    href: '/the_arch/',
    accent: '#60a5fa',
    zOffset: 0.24,
    ...getTop5AppPricing('ivoCyborgDesk'),
  },
  {
    id: 'layer_4_pulsescroll',
    layerNumber: 4,
    code: 'L4',
    name: 'PulseScroll 3D',
    subtitle: 'Cinema Atrium, Floating Holograms & Chronicle Stream',
    href: '/w15_cinema_world.html',
    accent: '#818cf8',
    zOffset: 0.12,
    ...getTop5AppPricing('pulseScroll3D'),
  },
  {
    id: 'layer_5_wa03_mint',
    layerNumber: 5,
    code: 'L5',
    name: 'WA03 Living Mint',
    subtitle: '7-Station Balancier Press · PROVADIA COIN -20%',
    href: '/mint/',
    accent: '#a78bfa',
    zOffset: 0.0,
    ...getTop5AppPricing('mintAndExaminerWa03'),
  },
  {
    id: 'layer_6_kernel',
    layerNumber: 6,
    code: 'L6',
    name: 'Layer 6 Kernel',
    subtitle: 'Sovereign Browser Computer · Chain 777111 · Free Core',
    href: '/computer/',
    accent: '#c084fc',
    zOffset: -0.14,
    ...getTop5AppPricing('layer_6_kernel'),
  },
]);

/**
 * EyeOfEternityEngine — Deterministic 120 Hz fixed-timestep kinematics for:
 *   - 12-tooth vertical split-seam unlatching (spring-damped ease)
 *   - Twin recessed cyan optic convergence & pulse
 *   - 6-Layer Core Module exploded architecture fan-out
 *   - Cyan-violet neural frequency spectrum synthesis
 */
export class EyeOfEternityEngine {
  constructor(opts = {}) {
    this.hz = 120;
    this.fixedDt = 1 / this.hz;
    this.accumulator = 0;
    this.elapsed = 0;
    this.seamProgress = 0; // 0 = CLOSED & LOCKED, 1 = OPEN
    this.seamVelocity = 0;
    this.unlatching = false;
    this.revealed = false;
    this.unlatchDuration = Math.max(0.25, Number(opts.durationSec || 1.15));
    this.unlatchElapsed = 0;
    this.explodeTarget = 0;
    this.explodeValue = 0;
    this.reducedMotion = Boolean(opts.reducedMotion);
    this._onRevealedCallbacks = [];
  }

  triggerUnlatch(onRevealed, durationSec = null) {
    if (typeof onRevealed === 'function') {
      this._onRevealedCallbacks.push(onRevealed);
    }
    if (durationSec && Number.isFinite(durationSec) && durationSec > 0.1) {
      this.unlatchDuration = durationSec;
    }
    if (this.revealed) {
      this._flushRevealed();
      return;
    }
    this.unlatching = true;
    if (this.reducedMotion) {
      this.seamProgress = 1;
      this.unlatching = false;
      this.revealed = true;
      this._flushRevealed();
    }
  }

  setExploded(flag) {
    this.explodeTarget = flag ? 1 : 0;
    if (this.reducedMotion) this.explodeValue = this.explodeTarget;
  }

  _flushRevealed() {
    const cbs = this._onRevealedCallbacks.splice(0, this._onRevealedCallbacks.length);
    for (const cb of cbs) {
      try {
        cb({
          codename: AGENT_CODENAME,
          seamProgress: this.seamProgress,
          elapsedSec: this.elapsed,
          hz: this.hz,
        });
      } catch (_) {}
    }
  }

  step(dtSec) {
    const clamped = Math.min(0.1, Math.max(0, Number(dtSec) || 0));
    this.accumulator += clamped;
    while (this.accumulator >= this.fixedDt) {
      this._fixedTick(this.fixedDt);
      this.accumulator -= this.fixedDt;
    }
    return this.getSnapshot();
  }

  _fixedTick(dt) {
    this.elapsed += dt;

    // Smooth 120 Hz spring-eased explode transition
    const expDiff = this.explodeTarget - this.explodeValue;
    this.explodeValue += expDiff * Math.min(1, dt * 9.5);

    if (this.unlatching && !this.revealed) {
      this.unlatchElapsed += dt;
      const t = Math.min(1, this.unlatchElapsed / this.unlatchDuration);
      // Quintic S-curve with subtle initial detent release for the 12-tooth seam
      const ease = t < 0.14
        ? (t / 0.14) * 0.04
        : 0.04 + 0.96 * (1 - Math.pow(1 - (t - 0.14) / 0.86, 3));
      const prev = this.seamProgress;
      this.seamProgress = Math.min(1, Math.max(0, ease));
      this.seamVelocity = (this.seamProgress - prev) / dt;
      if (t >= 1) {
        this.seamProgress = 1;
        this.seamVelocity = 0;
        this.unlatching = false;
        this.revealed = true;
        this._flushRevealed();
      }
    }
  }

  sampleSpectrum(bars = 48) {
    const out = new Float32Array(bars);
    const t = this.reducedMotion ? 0.5 : this.elapsed;
    const boost = 0.28 + 0.52 * this.seamProgress + (this.unlatching ? 0.35 : 0);
    for (let i = 0; i < bars; i += 1) {
      const n = i / Math.max(1, bars - 1);
      const wave =
        0.5 +
        0.28 * Math.sin(t * 3.1 + i * 0.42) +
        0.22 * Math.cos(t * 5.3 - i * 0.27);
      const env = Math.sin(n * Math.PI);
      out[i] = Math.min(1, Math.max(0.08, wave * (0.45 + 0.55 * env) * boost));
    }
    return out;
  }

  getSnapshot() {
    return {
      codename: AGENT_CODENAME,
      hz: this.hz,
      elapsed: this.elapsed,
      seamProgress: this.seamProgress,
      unlatching: this.unlatching,
      revealed: this.revealed,
      explodeValue: this.explodeValue,
      statusLabel: this.revealed
        ? 'SYSTEM STATUS // GATE OPEN'
        : this.unlatching
          ? 'SYSTEM STATUS // UNLATCHING 120HZ'
          : 'SYSTEM STATUS // CLOSED & LOCKED',
    };
  }
}

function injectStylesOnce() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('xeno-biocore-v47-styles')) return;
  const style = document.createElement('style');
  style.id = 'xeno-biocore-v47-styles';
  style.textContent = `
    .xeno-root {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 540px;
      overflow: hidden;
      background: radial-gradient(circle at 50% 42%, #0b1628 0%, #050810 62%, #020308 100%);
      color: #e2f1ff;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      box-sizing: border-box;
    }
    .xeno-root *, .xeno-root *::before, .xeno-root *::after { box-sizing: border-box; }
    .xeno-gl-host { position: absolute; inset: 0; z-index: 1; }
    .xeno-top-hud {
      position: absolute; top: 12px; left: 12px; right: 12px; z-index: 4;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
      padding: 10px 14px; border-radius: 12px;
      background: rgba(6, 12, 24, 0.82); border: 1px solid rgba(34, 211, 238, 0.28);
      backdrop-filter: blur(10px);
    }
    .xeno-brand {
      font-size: 13px; font-weight: 800; letter-spacing: 0.14em; color: #22d3ee;
    }
    .xeno-pills { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .xeno-pill {
      display: inline-flex; align-items: center; justify-content: center;
      min-height: 44px; padding: 0 12px; border-radius: 999px; font-size: 11px;
      font-weight: 700; letter-spacing: 0.08em; cursor: pointer;
      border: 1px solid rgba(129, 140, 248, 0.35); background: rgba(15, 23, 42, 0.86); color: #dbeafe;
    }
    .xeno-pill-coin { border-color: rgba(250, 204, 21, 0.55); color: #fde047; }
    .xeno-pill-wallet {
      border-color: rgba(34, 211, 238, 0.7);
      background: linear-gradient(135deg, rgba(8, 145, 178, 0.42), rgba(109, 40, 217, 0.42));
      color: #ecfeff;
    }
    .xeno-seam-status {
      position: absolute; left: 50%; top: 76px; transform: translateX(-50%); z-index: 4;
      padding: 6px 14px; border-radius: 999px; font-size: 11px; font-weight: 700;
      letter-spacing: 0.14em; color: #67e8f9;
      background: rgba(5, 10, 20, 0.86); border: 1px solid rgba(34, 211, 238, 0.4);
      white-space: nowrap;
    }
    .xeno-coin-plate {
      position: absolute; left: 14px; bottom: 86px; z-index: 4; width: min(320px, calc(100% - 28px));
      padding: 12px; border-radius: 12px;
      background: rgba(7, 13, 25, 0.88); border: 1px solid rgba(34, 211, 238, 0.32);
    }
    .xeno-coin-plate-title {
      font-size: 11px; font-weight: 800; letter-spacing: 0.12em; color: #93c5fd; margin-bottom: 8px;
    }
    .xeno-coin-plate-actions { display: flex; flex-wrap: wrap; gap: 8px; }
    .xeno-btn {
      min-height: 44px; min-width: 44px; padding: 0 14px; border-radius: 10px; cursor: pointer;
      font-size: 12px; font-weight: 700; letter-spacing: 0.06em;
      border: 1px solid rgba(34, 211, 238, 0.55); background: rgba(14, 116, 144, 0.32); color: #ecfeff;
    }
    .xeno-btn-secondary {
      border-color: rgba(167, 139, 250, 0.45); background: rgba(76, 29, 149, 0.28); color: #ede9fe;
    }
    .xeno-layers-panel {
      position: absolute; right: 14px; top: 82px; bottom: 86px; z-index: 4;
      width: min(310px, calc(100% - 28px)); display: flex; flex-direction: column; gap: 8px;
      padding: 12px; border-radius: 12px; overflow-y: auto;
      background: rgba(6, 11, 22, 0.86); border: 1px solid rgba(167, 139, 250, 0.36);
    }
    .xeno-layers-head {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      font-size: 10px; font-weight: 800; letter-spacing: 0.11em; color: #c4b5fd;
    }
    .xeno-layer-card {
      width: 100%; min-height: 48px; text-align: left; padding: 8px 10px; border-radius: 10px;
      cursor: pointer; border: 1px solid rgba(56, 189, 248, 0.26);
      background: rgba(15, 23, 42, 0.78); color: #e2f1ff; transition: transform 160ms ease, border-color 160ms ease;
    }
    .xeno-layer-card:hover, .xeno-layer-card.active {
      border-color: #22d3ee; transform: translateX(-4px);
    }
    .xeno-layer-title { font-size: 12px; font-weight: 800; color: #67e8f9; }
    .xeno-layer-sub { font-size: 11px; color: #cbd5e1; margin-top: 2px; }
    .xeno-layer-price {
      display: inline-block; margin-top: 5px; padding: 2px 7px; border-radius: 6px;
      font-size: 10px; font-weight: 700; letter-spacing: 0.04em;
      color: #fde047; background: rgba(250, 204, 21, 0.10); border: 1px solid rgba(250, 204, 21, 0.34);
    }
    .xeno-spectrum-wrap {
      position: absolute; left: 14px; right: 14px; bottom: 12px; height: 60px; z-index: 4;
      border-radius: 10px; overflow: hidden;
      background: rgba(4, 8, 18, 0.88); border: 1px solid rgba(34, 211, 238, 0.28);
    }
    .xeno-spectrum-canvas { width: 100%; height: 100%; display: block; }
    .xeno-five-doors {
      position: absolute; left: 14px; top: 78px; z-index: 4; width: min(320px, calc(100% - 28px));
      padding: 10px 12px; border-radius: 12px;
      background: rgba(6, 12, 24, 0.90); border: 1px solid rgba(92, 234, 184, 0.34);
    }
    .xeno-five-doors-title {
      font-size: 10px; font-weight: 800; letter-spacing: 0.12em; color: #5ceab8; margin-bottom: 6px;
    }
    .xeno-five-doors-grid {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px;
    }
    .xeno-door-btn {
      display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 5px 8px;
      border-radius: 9px; cursor: pointer; text-align: left; color: #f3f8ff;
      background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(84, 236, 255, 0.32);
    }
    .xeno-door-btn:hover { border-color: #54ecff; }
    .xeno-door-btn-meta { display: flex; flex-direction: column; line-height: 1.15; }
    .xeno-door-btn-lbl { font-size: 10.5px; font-weight: 700; color: #e2f1ff; }
    .xeno-door-btn-sub { font-size: 9px; color: #94a3b8; }
    .xeno-layer-buy-btn {
      margin-top: 6px; margin-left: 6px; padding: 4px 8px; min-height: 30px; border-radius: 6px;
      cursor: pointer; font-size: 10px; font-weight: 700;
      color: #5ceab8; background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(92, 234, 184, 0.5);
    }
    @media (max-width: 720px) {
      .xeno-five-doors { display: none; }
      .xeno-crown-card { top: 76px !important; left: 14px !important; width: calc(100% - 28px) !important; }
      .xeno-layers-panel { top: auto; bottom: 158px; max-height: 220px; width: calc(100% - 28px); }
      .xeno-coin-plate { bottom: 82px; width: calc(100% - 28px); }
    }
  `;
  document.head.appendChild(style);
}

/**
 * Build the Design #2 Stealth Web3 Front Gate 3D mesh hierarchy:
 *   - Left & Right wet-obsidian dark-chrome monolith halves
 *   - 12-tooth vertical interlocking split-seam (6 left + 6 right)
 *   - 16 ribbed dark-titanium conduits (8 left + 8 right)
 *   - Twin recessed cyan optics
 *   - Cyan-violet neural tendrils
 *   - 6-Layer Core Module exploded plates
 */
function buildXenophantomScene(THREE) {
  const scene = new THREE.Scene();
  if (THREE.FogExp2) scene.fog = new THREE.FogExp2(0x030712, 0.045);

  const root = new THREE.Group();
  root.name = 'XENOPHANTOM_BIOCORE_ROOT';
  scene.add(root);

  const geometries = [];
  const materials = [];
  const trackGeo = (g) => {
    geometries.push(g);
    return g;
  };
  const trackMat = (m) => {
    materials.push(m);
    return m;
  };

  // Wet-obsidian dark-chrome material
  const obsidianMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b101b,
      metalness: 0.92,
      roughness: 0.14,
    })
  );
  // Dark-titanium ribbed conduit material
  const titaniumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.88,
      roughness: 0.32,
    })
  );
  // Seam edge cyan glow trim
  const cyanOpticMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 2.2,
      metalness: 0.2,
      roughness: 0.12,
    })
  );
  // Neural tendril violet-cyan material
  const tendrilMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.4,
      metalness: 0.35,
      roughness: 0.24,
    })
  );

  // Left & Right monolith gate halves
  const leftHalf = new THREE.Group();
  leftHalf.name = 'XENO_GateHalf_Left';
  const rightHalf = new THREE.Group();
  rightHalf.name = 'XENO_GateHalf_Right';
  root.add(leftHalf, rightHalf);

  const halfGeo = trackGeo(new THREE.BoxGeometry(3.6, 5.4, 0.65));
  const leftSlab = new THREE.Mesh(halfGeo, obsidianMat);
  leftSlab.name = 'XENO_ObsidianSlab_L';
  leftSlab.position.set(-1.88, 0, 0);
  leftHalf.add(leftSlab);

  const rightSlab = new THREE.Mesh(halfGeo, obsidianMat);
  rightSlab.name = 'XENO_ObsidianSlab_R';
  rightSlab.position.set(1.88, 0, 0);
  rightHalf.add(rightSlab);

  // 12-tooth vertical interlocking split-seam (6 teeth on left half, 6 staggered on right half)
  const toothGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.34, 0.72));
  const seamTeeth = [];
  for (let i = 0; i < 12; i += 1) {
    const isLeft = i % 2 === 0;
    const y = -2.2 + i * 0.4;
    const tooth = new THREE.Mesh(toothGeo, obsidianMat);
    tooth.name = `XENO_SeamTooth_${String(i + 1).padStart(2, '0')}`;
    tooth.position.set(isLeft ? -0.06 : 0.06, y, 0.03);
    (isLeft ? leftHalf : rightHalf).add(tooth);
    seamTeeth.push(tooth);
  }

  // 16 ribbed dark-titanium conduits (8 left, 8 right)
  const conduits = [];
  const conduitGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.075, 2.2, 10));
  for (let i = 0; i < 16; i += 1) {
    const isLeft = i < 8;
    const localIdx = i % 8;
    const y = -2.1 + localIdx * 0.6;
    const c = new THREE.Mesh(conduitGeo, titaniumMat);
    c.name = `XENO_RibbedConduit_${String(i + 1).padStart(2, '0')}`;
    c.rotation.z = isLeft ? Math.PI * 0.44 : -Math.PI * 0.44;
    c.position.set(isLeft ? -2.35 : 2.35, y, 0.34 + (localIdx % 2) * 0.05);
    (isLeft ? leftHalf : rightHalf).add(c);
    conduits.push(c);
  }

  // Twin recessed cyan optics
  const opticGeo = trackGeo(new THREE.SphereGeometry(0.22, 16, 12));
  const socketGeo = trackGeo(new THREE.TorusGeometry(0.28, 0.06, 10, 20));
  const opticL = new THREE.Mesh(opticGeo, cyanOpticMat);
  opticL.name = 'XENO_Optic_L';
  opticL.position.set(-1.12, 0.78, 0.32);
  const socketL = new THREE.Mesh(socketGeo, titaniumMat);
  socketL.position.set(-1.12, 0.78, 0.36);
  leftHalf.add(opticL, socketL);

  const opticR = new THREE.Mesh(opticGeo, cyanOpticMat);
  opticR.name = 'XENO_Optic_R';
  opticR.position.set(1.12, 0.78, 0.32);
  const socketR = new THREE.Mesh(socketGeo, titaniumMat);
  socketR.position.set(1.12, 0.78, 0.36);
  rightHalf.add(opticR, socketR);

  // Cyan-violet neural tendrils
  const tendrils = [];
  for (let i = 0; i < 8; i += 1) {
    const side = i < 4 ? -1 : 1;
    const k = i % 4;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.14, -1.5 + k * 0.95, 0.35),
      new THREE.Vector3(side * 0.75, -1.25 + k * 0.9, 0.46),
      new THREE.Vector3(side * 1.65, -1.45 + k * 0.85, 0.38),
    ]);
    const tGeo = trackGeo(new THREE.TubeGeometry(curve, 14, 0.024, 6, false));
    const mesh = new THREE.Mesh(tGeo, i % 2 === 0 ? cyanOpticMat : tendrilMat);
    mesh.name = `XENO_NeuralTendril_${i + 1}`;
    (side < 0 ? leftHalf : rightHalf).add(mesh);
    tendrils.push(mesh);
  }

  // 6-Layer Core Module exploded 3D planes (right-side internal core preview)
  const layerGroup = new THREE.Group();
  layerGroup.name = 'XENO_Exploded6LayerCore';
  layerGroup.position.set(0, -0.1, -0.55);
  root.add(layerGroup);

  const layerMeshes = [];
  const layerGeo = trackGeo(new THREE.BoxGeometry(1.5, 0.88, 0.04));
  for (const spec of EXPLODED_6_LAYERS) {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: Number.parseInt(spec.accent.replace('#', ''), 16),
        emissiveIntensity: 0.45,
        metalness: 0.6,
        roughness: 0.25,
      })
    );
    const m = new THREE.Mesh(layerGeo, mat);
    m.name = `XENO_${spec.id}`;
    m.position.set(0, (3.5 - spec.layerNumber) * 0.24, spec.zOffset);
    layerGroup.add(m);
    layerMeshes.push({ mesh: m, spec });
  }

  // Lighting
  const ambient = new THREE.AmbientLight(0x88b4d8, 0.75);
  const key = new THREE.DirectionalLight(0x67e8f9, 1.8);
  key.position.set(3.5, 4.5, 6.0);
  const rim = new THREE.DirectionalLight(0xa78bfa, 1.4);
  rim.position.set(-4.0, 2.0, 3.0);
  scene.add(ambient, key, rim);

  return {
    scene,
    root,
    leftHalf,
    rightHalf,
    seamTeeth,
    conduits,
    opticL,
    opticR,
    tendrils,
    layerGroup,
    layerMeshes,
    geometries,
    materials,
  };
}

/**
 * Mount the interactive XENOPHANTOM // BIO-CORE Stealth Web3 Front Gate into `hostEl`.
 */
export function mountXenophantomGate(THREE, hostEl, callbacks = {}) {
  if (!THREE) throw new Error('mountXenophantomGate requires THREE module');
  if (!hostEl) throw new Error('mountXenophantomGate requires hostEl');

  injectStylesOnce();

  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const engine = new EyeOfEternityEngine({ reducedMotion });

  const container = document.createElement('div');
  container.className = 'xeno-root';
  container.id = 'xenophantom-biocore-gate';
  container.setAttribute('data-agent-codename', AGENT_CODENAME);
  container.setAttribute('data-light-layer-tier', LIGHT_LAYER_METRICS.tier);

  const glHost = document.createElement('div');
  glHost.className = 'xeno-gl-host';
  container.appendChild(glHost);

  // Top HUD: XENOPHANTOM // BIO-CORE, LIVING SOFTWARE, PROVADIA COIN -20%, CONNECT WALLET
  const topHud = document.createElement('header');
  topHud.className = 'xeno-top-hud';

  const brand = document.createElement('div');
  brand.className = 'xeno-brand';
  brand.textContent = 'XENOPHANTOM // BIO-CORE';
  topHud.appendChild(brand);

  const pills = document.createElement('div');
  pills.className = 'xeno-pills';

  const livingPill = document.createElement('button');
  livingPill.type = 'button';
  livingPill.className = 'xeno-pill';
  livingPill.textContent = 'LIVING SOFTWARE';
  livingPill.addEventListener('click', () => {
    setExploded(!exploded);
    if (typeof callbacks.onLivingSoftware === 'function') callbacks.onLivingSoftware();
  });

  const coinPill = document.createElement('button');
  coinPill.type = 'button';
  coinPill.className = 'xeno-pill xeno-pill-coin';
  coinPill.textContent = 'PROVADIA COIN -10%';
  coinPill.addEventListener('click', () => {
    if (typeof callbacks.onProvadiaCoin === 'function') callbacks.onProvadiaCoin();
  });

  const crownPill = document.createElement('button');
  crownPill.type = 'button';
  crownPill.id = 'xeno-btn-crown-trilogy';
  crownPill.className = 'xeno-pill';
  crownPill.style.borderColor = '#f5c85b';
  crownPill.style.color = '#f5c85b';
  crownPill.textContent = '20-IN-1 TRILOGY (60 BLADES)';
  crownPill.addEventListener('click', async () => {
    const mod = await import('../src/suites/crown_trilogy_showcase_v49.mjs');
    mod.openCrownTrilogyOverlay('hypernova_youth_20in1');
  });

  const walletPill = document.createElement('button');
  walletPill.type = 'button';
  walletPill.className = 'xeno-pill xeno-pill-wallet';
  walletPill.id = 'xeno-btn-connect-wallet';
  walletPill.textContent = 'CONNECT WALLET';
  walletPill.addEventListener('click', () => {
    if (typeof callbacks.onConnectWallet === 'function') callbacks.onConnectWallet();
  });

  pills.appendChild(livingPill);
  pills.appendChild(crownPill);
  pills.appendChild(coinPill);
  pills.appendChild(walletPill);
  topHud.appendChild(pills);
  container.appendChild(topHud);

  // Vertical Split-Seam Status Badge
  const seamStatus = document.createElement('div');
  seamStatus.className = 'xeno-seam-status';
  seamStatus.id = 'xeno-seam-status';
  seamStatus.textContent = 'SYSTEM STATUS // CLOSED & LOCKED';
  container.appendChild(seamStatus);

  // Preserved Coin Door Sign-In Plate Controls
  const coinPlate = document.createElement('section');
  coinPlate.className = 'xeno-coin-plate';
  coinPlate.id = 'xeno-coin-door-signin';
  coinPlate.setAttribute('aria-label', 'Coin Door Sign-In Plate');

  const plateTitle = document.createElement('div');
  plateTitle.className = 'xeno-coin-plate-title';
  plateTitle.textContent = 'COIN DOOR // CITIZEN SIGN-IN PLATE';
  coinPlate.appendChild(plateTitle);

  const plateActions = document.createElement('div');
  plateActions.className = 'xeno-coin-plate-actions';

  const signInBtn = document.createElement('button');
  signInBtn.type = 'button';
  signInBtn.className = 'xeno-btn';
  signInBtn.id = 'xeno-btn-signin-unlatch';
  signInBtn.textContent = 'SIGN IN & UNLATCH';
  signInBtn.addEventListener('click', () => {
    if (typeof callbacks.onSignIn === 'function') {
      callbacks.onSignIn({ unlatchVerticalSeam });
    } else {
      unlatchVerticalSeam({ onRevealed: callbacks.onEnterCity });
    }
  });

  const guestBtn = document.createElement('button');
  guestBtn.type = 'button';
  guestBtn.className = 'xeno-btn xeno-btn-secondary';
  guestBtn.id = 'xeno-btn-enter-city';
  guestBtn.textContent = 'ENTER ATLANTIS';
  guestBtn.addEventListener('click', () => {
    if (typeof callbacks.canEnter === 'function' && !callbacks.canEnter()) {
      if (typeof callbacks.onRequireSignIn === 'function') {
        callbacks.onRequireSignIn({ unlatchVerticalSeam });
      } else if (typeof callbacks.onSignIn === 'function') {
        callbacks.onSignIn({ unlatchVerticalSeam });
      }
      return;
    }
    unlatchVerticalSeam({ onRevealed: callbacks.onEnterCity });
  });

  plateActions.appendChild(signInBtn);
  plateActions.appendChild(guestBtn);
  coinPlate.appendChild(plateActions);
  container.appendChild(coinPlate);

  // Customer 5-Device Download Dock (Windows, Mac, iPad Edition, iPhone, Samsung/Android)
  const fiveDock = document.createElement('section');
  fiveDock.className = 'xeno-five-doors';
  fiveDock.id = 'xeno-five-doors-dock';
  fiveDock.setAttribute('aria-label', 'Five Customer Download Doors');
  const fiveTitle = document.createElement('div');
  fiveTitle.className = 'xeno-five-doors-title';
  fiveTitle.textContent = 'FIVE CUSTOMER DOORS // v51.0.0 INSTALLERS (OTA ED25519)';
  fiveDock.appendChild(fiveTitle);
  const fiveGrid = document.createElement('div');
  fiveGrid.className = 'xeno-five-doors-grid';

  let manifestCache = null;
  async function loadFiveDoorsManifest() {
    if (manifestCache) return manifestCache;
    try {
      let r = await fetch('/downloads/five_doors_manifest_v51.json', { cache: 'no-cache' });
      if (!r.ok) r = await fetch('/downloads/five_doors_manifest_v50.json', { cache: 'no-cache' });
      if (r.ok) manifestCache = await r.json();
    } catch { /* fallback to default */ }
    return manifestCache;
  }

  async function handleFiveDoorClick(doorSpec) {
    const manifest = await loadFiveDoorsManifest();
    const matched = manifest?.doors?.find((d) => d.id === doorSpec.id) || {};
    if (doorSpec.id === 'ipad' && Array.isArray(matched.safariHomeScreenGuide)) {
      seamStatus.textContent = 'IPAD EDITION: SAFARI SHARE -> ADD TO HOME SCREEN (167px) OR UNIVERSAL .IPA';
    } else {
      seamStatus.textContent = `${doorSpec.label.toUpperCase()} DOOR: OPENING v51.0.0 INSTALLER`;
    }
    if (typeof callbacks.onDownloadDoor === 'function') {
      callbacks.onDownloadDoor({ ...doorSpec, ...matched });
      return;
    }
    const targetUrl = matched.downloadUrl || 'https://drive.google.com/drive/folders/1Air5hScW3fyJrDwAnRNYUHHkXTHgN06y';
    if (typeof window !== 'undefined' && typeof window.open === 'function') {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  }

  for (const doorSpec of FIVE_DOOR_ITEMS_DEFAULT) {
    const dBtn = document.createElement('button');
    dBtn.type = 'button';
    dBtn.className = 'xeno-door-btn';
    dBtn.setAttribute('data-five-door', doorSpec.id);
    dBtn.innerHTML = `${FIVE_DOOR_SVG_ICONS[doorSpec.id] || ''}<span class="xeno-door-btn-meta"><span class="xeno-door-btn-lbl">${doorSpec.label}</span><span class="xeno-door-btn-sub">${doorSpec.sub}</span></span>`;
    dBtn.addEventListener('click', () => handleFiveDoorClick(doorSpec));
    fiveGrid.appendChild(dBtn);
  }
  fiveDock.appendChild(fiveGrid);
  container.appendChild(fiveDock);

  // Flagship Crown Trilogy Showcase Launcher Card (Ages 13-18 / 18-25 / 25-60 — Zero Sign-Up Wall)
  const crownCard = document.createElement('section');
  crownCard.id = 'xeno-v49-crown-card';
  crownCard.className = 'xeno-crown-card';
  crownCard.style.cssText = [
    'position:absolute;left:14px;top:334px;z-index:4;width:min(320px,calc(100% - 28px));',
    'padding:10px 12px;border-radius:12px;background:rgba(7,12,24,0.92);',
    'border:1px solid rgba(245,200,91,0.55);display:flex;flex-direction:column;gap:6px;',
  ].join('');
  crownCard.innerHTML = [
    '<div style="font-size:10px;font-weight:900;letter-spacing:0.1em;color:#f5c85b;">CROWN TRILOGY // 3x 20-IN-1 (60 BLADES)</div>',
    '<div style="font-size:10px;color:#9ed4ff;">3 Super-Suites · 25 Living Softwares · 10 OneJobKits PDFs</div>',
    '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">',
    '  <button type="button" data-xeno-suite="hypernova_youth_20in1" style="padding:5px 4px;border-radius:7px;border:1px solid #00e5ff;background:rgba(0,229,255,0.12);color:#eef6ff;font-size:9.5px;font-weight:800;cursor:pointer;">13-18<br/>$99/$89.10</button>',
    '  <button type="button" data-xeno-suite="apex_creator_20in1" style="padding:5px 4px;border-radius:7px;border:1px solid #a78bfa;background:rgba(167,139,250,0.14);color:#eef6ff;font-size:9.5px;font-weight:800;cursor:pointer;">18-25<br/>$249/$224.10</button>',
    '  <button type="button" data-xeno-suite="sovereign_empire_20in1" style="padding:5px 4px;border-radius:7px;border:1px solid #f5c85b;background:rgba(245,200,91,0.14);color:#ffe7a3;font-size:9.5px;font-weight:800;cursor:pointer;">25-60<br/>$499/$449.10</button>',
    '</div>',
    '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">',
    '  <button type="button" id="xeno-open-60blades-btn" style="flex:1;min-height:32px;padding:4px 8px;border-radius:8px;border:1px solid #5ceab8;background:rgba(92,234,184,0.16);color:#b8ffe5;font-size:10px;font-weight:800;cursor:pointer;">Launch 60-Blade Hologram Showroom</button>',
    '  <button type="button" id="xeno-open-yt-cinema-btn" style="min-height:32px;padding:4px 8px;border-radius:8px;border:1px solid #ff3b4e;background:rgba(255,59,78,0.16);color:#ffd6da;font-size:10px;font-weight:800;cursor:pointer;">▶ YouTube #1</button>',
    '  <a href="/suites/" style="padding:6px 8px;border-radius:8px;border:1px solid rgba(245,200,91,0.5);color:#f5c85b;font-size:10px;font-weight:800;text-decoration:none;">/suites/ ↗</a>',
    '</div>',
  ].join('');
  crownCard.querySelectorAll('[data-xeno-suite]').forEach((b) => {
    b.addEventListener('click', async () => {
      const mod = await import('../src/suites/crown_trilogy_showcase_v49.mjs');
      mod.openCrownTrilogyOverlay(b.getAttribute('data-xeno-suite'));
    });
  });
  crownCard.querySelector('#xeno-open-60blades-btn').addEventListener('click', async () => {
    const mod = await import('../src/suites/crown_trilogy_showcase_v49.mjs');
    mod.openCrownTrilogyOverlay('hypernova_youth_20in1');
  });
  crownCard.querySelector('#xeno-open-yt-cinema-btn').addEventListener('click', async () => {
    const yt = await import('/js/provadia_youtube_theater_v50.mjs');
    yt.openYouTubeWalkthroughModal('ep01_the_ring', 'Provadia Chronicles — Episode 1: The Ring (15:00 HD)');
  });
  container.appendChild(crownCard);

  // Right-Side Interactive 6-LAYER CORE MODULE // EXPLODED ARCHITECTURE
  const layersPanel = document.createElement('aside');
  layersPanel.className = 'xeno-layers-panel';
  layersPanel.id = 'xeno-6layer-panel';

  const layersHead = document.createElement('div');
  layersHead.className = 'xeno-layers-head';
  const headText = document.createElement('span');
  headText.textContent = '6-LAYER CORE MODULE // EXPLODED ARCHITECTURE';
  const explodeBtn = document.createElement('button');
  explodeBtn.type = 'button';
  explodeBtn.className = 'xeno-btn xeno-btn-secondary';
  explodeBtn.textContent = 'EXPLODE';
  layersHead.appendChild(headText);
  layersHead.appendChild(explodeBtn);
  layersPanel.appendChild(layersHead);

  let exploded = false;
  let selectedLayerId = EXPLODED_6_LAYERS[0].id;
  const layerCards = new Map();

  function setExploded(next) {
    exploded = Boolean(next);
    engine.setExploded(exploded);
    explodeBtn.textContent = exploded ? 'COLLAPSE' : 'EXPLODE';
  }
  explodeBtn.addEventListener('click', () => setExploded(!exploded));

  function selectLayer(layerId) {
    const found = EXPLODED_6_LAYERS.find((l) => l.id === layerId) || EXPLODED_6_LAYERS[0];
    selectedLayerId = found.id;
    for (const [id, btn] of layerCards.entries()) {
      btn.classList.toggle('active', id === selectedLayerId);
    }
    if (typeof callbacks.onOpenApp === 'function') {
      callbacks.onOpenApp(found);
    }
    return found;
  }

  for (const spec of EXPLODED_6_LAYERS) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'xeno-layer-card';
    card.setAttribute('data-layer-id', spec.id);
    const t = document.createElement('div');
    t.className = 'xeno-layer-title';
    t.textContent = `${spec.code} · ${spec.name}`;
    const s = document.createElement('div');
    s.className = 'xeno-layer-sub';
    s.textContent = spec.subtitle;
    const p = document.createElement('div');
    p.className = 'xeno-layer-price';
    p.textContent = spec.priceBadge || '$0.00 FREE';
    card.appendChild(t);
    card.appendChild(s);
    card.appendChild(p);
    if (Number(spec.usdCard || 0) > 0) {
      const buyBtn = document.createElement('span');
      buyBtn.role = 'button';
      buyBtn.tabIndex = 0;
      buyBtn.className = 'xeno-layer-buy-btn';
      buyBtn.setAttribute('data-xeno-buy', spec.id);
      buyBtn.textContent = '4-Rail Buy (-10% Coin)';
      buyBtn.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        try {
          const mod = await import('../js/provadia_checkout_4rail_v49.mjs');
          mod.openCheckout4RailV49Modal({
            id: spec.id,
            title: spec.name,
            kind: 'hero_software',
            usdPrice: Number(spec.usdCard),
          });
        } catch (err) {
          seamStatus.textContent = `CHECKOUT LOAD ERROR: ${err.message || err}`;
        }
      });
      card.appendChild(buyBtn);
    }
    card.addEventListener('click', () => selectLayer(spec.id));
    layersPanel.appendChild(card);
    layerCards.set(spec.id, card);
  }
  container.appendChild(layersPanel);

  // Bottom Live Cyan-Violet Frequency Spectrum Bar
  const spectrumWrap = document.createElement('div');
  spectrumWrap.className = 'xeno-spectrum-wrap';
  const spectrumCanvas = document.createElement('canvas');
  spectrumCanvas.className = 'xeno-spectrum-canvas';
  spectrumCanvas.id = 'xeno-spectrum-canvas';
  spectrumCanvas.width = 640;
  spectrumCanvas.height = 60;
  spectrumWrap.appendChild(spectrumCanvas);
  container.appendChild(spectrumWrap);

  hostEl.appendChild(container);

  // Three.js Renderer + Camera + Stealth Gate Scene
  const width = Math.max(320, hostEl.clientWidth || 1280);
  const height = Math.max(240, hostEl.clientHeight || 720);
  const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
  camera.position.set(0, 0.15, 7.6);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
  renderer.setSize(width, height);
  glHost.appendChild(renderer.domElement);

  const sceneBundle = buildXenophantomScene(THREE);

  function drawSpectrum() {
    const ctx = spectrumCanvas.getContext && spectrumCanvas.getContext('2d');
    if (!ctx) return;
    const w = spectrumCanvas.width;
    const h = spectrumCanvas.height;
    ctx.clearRect(0, 0, w, h);
    const bars = engine.sampleSpectrum(48);
    const gap = 3;
    const barW = Math.max(2, (w - gap * (bars.length + 1)) / bars.length);
    for (let i = 0; i < bars.length; i += 1) {
      const mag = bars[i];
      const bh = Math.max(4, mag * (h - 10));
      const x = gap + i * (barW + gap);
      const y = h - bh - 4;
      const ratio = i / Math.max(1, bars.length - 1);
      ctx.fillStyle = ratio < 0.5 ? '#22d3ee' : '#a78bfa';
      ctx.fillRect(x, y, barW, bh);
    }
  }

  function applyKinematicsToScene(snap) {
    // 12-tooth vertical split-seam opens smoothly horizontally
    const splitX = snap.seamProgress * 3.1;
    sceneBundle.leftHalf.position.x = -splitX;
    sceneBundle.rightHalf.position.x = splitX;

    // Optic subtle pulse
    const pulse = reducedMotion ? 1.0 : 0.92 + 0.14 * Math.sin(snap.elapsed * 3.2);
    sceneBundle.opticL.scale.set(pulse, pulse, pulse);
    sceneBundle.opticR.scale.set(pulse, pulse, pulse);

    // 6-Layer Core Module exploded architecture fan-out
    for (const item of sceneBundle.layerMeshes) {
      const spread = 0.24 + snap.explodeValue * 0.42;
      item.mesh.position.y = (3.5 - item.spec.layerNumber) * spread;
      item.mesh.position.z = item.spec.zOffset + snap.explodeValue * (0.6 - item.spec.layerNumber * 0.16);
    }

    seamStatus.textContent = snap.statusLabel;
    drawSpectrum();
  }

  let disposed = false;
  let rafId = null;
  let lastTs = 0;

  function step(dtSec) {
    if (disposed) return engine.getSnapshot();
    const snap = engine.step(dtSec);
    applyKinematicsToScene(snap);
    renderer.render(sceneBundle.scene, camera);
    return snap;
  }

  function frameLoop(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
    lastTs = ts;
    step(dt);
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(frameLoop);
    }
  }

  if (typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(frameLoop);
  }

  function onResize() {
    if (disposed) return;
    const rw = Math.max(320, hostEl.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1280));
    const rh = Math.max(240, hostEl.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 720));
    camera.aspect = rw / rh;
    camera.updateProjectionMatrix();
    renderer.setSize(rw, rh);
  }
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('resize', onResize);
  }

  function unlatchVerticalSeam({ onRevealed, durationSec } = {}) {
    return new Promise((resolve) => {
      engine.triggerUnlatch((payload) => {
        if (typeof onRevealed === 'function') onRevealed(payload);
        resolve(payload);
      }, durationSec);
    });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('resize', onResize);
    }
    for (const g of sceneBundle.geometries) {
      if (g && typeof g.dispose === 'function') g.dispose();
    }
    for (const m of sceneBundle.materials) {
      if (m && typeof m.dispose === 'function') m.dispose();
    }
    if (renderer && typeof renderer.dispose === 'function') renderer.dispose();
    container.remove();
  }

  return {
    codename: AGENT_CODENAME,
    metrics: LIGHT_LAYER_METRICS,
    layers: EXPLODED_6_LAYERS,
    engine,
    scene: sceneBundle.scene,
    camera,
    renderer,
    seamTeethCount: sceneBundle.seamTeeth.length,
    conduitsCount: sceneBundle.conduits.length,
    unlatchVerticalSeam,
    setExploded,
    selectLayer,
    step,
    getState: () => ({
      ...engine.getSnapshot(),
      exploded,
      selectedLayerId,
      seamTeethCount: sceneBundle.seamTeeth.length,
      conduitsCount: sceneBundle.conduits.length,
      layersCount: EXPLODED_6_LAYERS.length,
      disposed,
    }),
    dispose,
  };
}
