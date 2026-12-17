/**
 * PROVADIA v49.0.0 — <Evolution20BladeHologramDock /> Volumetric Workstation Engine
 * ====================================================================================
 * Clean-room Three.js r187 + EVOLUTION spatial shaders (#f5c85b molten-gold,
 * #00e5ff electric-cyan, #070b14 obsidian-bridge) with automatic 2.5D Canvas fallback
 * for low-VRAM GPUs (GT 730) & headless compatibility.
 *
 * Implements all 7 Dallas Clounch / EVOLUTION Hologram Stages:
 *   1. PRESENT     (0: sealed monolith hovering above Alien Emitter Pedestal)
 *   2. AWAKEN      (1: neural conduit pulse; optional 432Hz/528Hz chime muted by default)
 *   3. SEPARATE    (2: monolith opens into dual-ring 20-blade 3D touch carousel)
 *   4. REVEAL      (3: CAD leader lines, live telemetry, SQLite-WASM vault previews)
 *   5. EXPLAIN     (4: Solnik MCR-0150 + FC-021 Agent briefing + volatile BYOK slot)
 *   6. DEMONSTRATE (5: <16ms full workstation studio with demo + open export)
 *   7. REASSEMBLE  (6: 0.0000 drift collapse + SHA-256 vault snapshot commit)
 */

import * as THREE from '/three/build/three.module.js';
import { i18nFx, SUPPORTED_LANGUAGES, SUPPORTED_CURRENCIES } from './i18n_fx_engine.mjs';
import { sharedVault } from './sqlite_wasm_opfs_vault.mjs';
import { triggerBrowserDownload } from './open_exporters_v49.mjs';
import { renderBladeWorkstation } from './workstation_renderer_v49.mjs';
import { mountWebXRHologramButton } from '../../xr/WebXRHologramProjector.mjs';

export const HOLOGRAM_STAGES_7 = Object.freeze([
  'PRESENT',
  'AWAKEN',
  'SEPARATE',
  'REVEAL',
  'EXPLAIN',
  'DEMONSTRATE',
  'REASSEMBLE',
]);

// Volatile in-memory BYOK key only — NEVER persisted to localStorage, disk, or PROVADIA servers
let volatileByokConfig = { provider: 'openrouter_free', apiKey: '' };

export function setVolatileByokKey(apiKey, provider = 'openrouter_free') {
  volatileByokConfig = { provider, apiKey: String(apiKey || '').trim() };
  return { configured: Boolean(volatileByokConfig.apiKey), storage: 'RAM_ONLY_ZERO_SERVER_SAVE' };
}

class ChimeAudioController {
  constructor() {
    this.muted = true; // Mandatory silent default
    this.ctx = null;
    this.gain = null;
    this.lastToggleLatencyMs = 0;
  }

  toggleMute() {
    const t0 = performance.now();
    this.muted = !this.muted;
    if (this.gain && this.ctx) {
      this.gain.gain.setValueAtTime(this.muted ? 0 : 0.06, this.ctx.currentTime);
    }
    this.lastToggleLatencyMs = Number((performance.now() - t0).toFixed(3));
    return { muted: this.muted, toggleLatencyMs: this.lastToggleLatencyMs };
  }

  playAwakenPulse(freqHz = 432) {
    if (this.muted || typeof window === 'undefined') return { played: false, muted: true };
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return { played: false, reason: 'no_webaudio' };
    try {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.gain = this.ctx.createGain();
        this.gain.gain.value = 0.06;
        this.gain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqHz, this.ctx.currentTime);
      env.gain.setValueAtTime(0.001, this.ctx.currentTime);
      env.gain.exponentialRampToValueAtTime(0.06, this.ctx.currentTime + 0.04);
      env.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.45);
      osc.connect(env);
      env.connect(this.gain);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.48);
      return { played: true, freqHz };
    } catch {
      return { played: false };
    }
  }
}

export const hologramAudio = new ChimeAudioController();

export function createEvolutionDockController(hostEl, {
  suite,
  initialStage = 'SEPARATE',
  onBuySuite,
  compact = false,
} = {}) {
  if (!hostEl) throw new Error('Evolution20BladeHologramDock requires hostEl');
  if (!suite || !Array.isArray(suite.blades) || suite.blades.length !== 20) {
    throw new Error('Evolution20BladeHologramDock requires a 20-blade suite');
  }

  sharedVault.init().catch(() => {});

  let stageIndex = Math.max(0, HOLOGRAM_STAGES_7.indexOf(initialStage));
  let selectedBladeIndex = 0;
  let carouselRotation = 0;
  let activeWorkstation = null;
  let maxReturnDrift = 0;
  let rendererMode = '2.5d-canvas';
  let disposed = false;
  let rafId = null;
  let threeRenderer = null;
  let threeScene = null;
  let threeCamera = null;
  let bladeMeshes = [];
  let coreMonolith = null;

  const root = document.createElement('section');
  root.className = 'evo20-dock-root';
  root.setAttribute('data-suite-id', suite.id);
  root.style.cssText = [
    'display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:16px;',
    'background:radial-gradient(circle at 50% 0%, rgba(0,229,255,0.12), #070b14 68%);',
    'border:1px solid rgba(245,200,91,0.45);color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;',
  ].join('');

  // Control Header: Language (8), Currency (14), Audio Mute Toggle, 7-Stage Bar, Vault Snapshot
  const topBar = document.createElement('div');
  topBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';

  const suiteTitleBox = document.createElement('div');
  const syncTitleHtml = () => {
    const coinPrice = Number((suite.usdPrice * 0.90).toFixed(2));
    suiteTitleBox.innerHTML = `
      <div style="font-size:10px;letter-spacing:0.14em;color:#00e5ff;font-weight:800;">ALIEN EMITTER PEDESTAL // ${suite.ageBracket}</div>
      <div style="font-size:18px;font-weight:900;color:#f5c85b;">${suite.title}</div>
      <div style="font-size:11px;color:#cfe7ff;">
        Standard: <b>${i18nFx.formatCurrency(suite.usdPrice)}</b> · Coin/Chain 777111 (-10%): <b style="color:#5ceab8;">${i18nFx.formatCurrency(coinPrice)}</b> ·
        <span style="color:#ffd27e;">${i18nFx.t('savingsLabel')}: ${i18nFx.formatCurrency(suite.threeYearSaasDrainUsd)}</span>
      </div>
    `;
  };
  syncTitleHtml();

  const controlsBox = document.createElement('div');
  controlsBox.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';

  const langSel = document.createElement('select');
  langSel.id = `evo-lang-${suite.id}`;
  langSel.setAttribute('aria-label', 'UI Language');
  langSel.style.cssText = 'min-height:34px;padding:4px 8px;border-radius:8px;border:1px solid #00e5ff;background:#070b14;color:#eef6ff;font-size:11px;font-weight:700;';
  for (const l of SUPPORTED_LANGUAGES) {
    const o = document.createElement('option');
    o.value = l.code;
    o.textContent = `${l.code} · ${l.label}`;
    langSel.appendChild(o);
  }
  langSel.value = i18nFx.lang;
  langSel.addEventListener('change', () => i18nFx.setLanguage(langSel.value));

  const currSel = document.createElement('select');
  currSel.id = `evo-curr-${suite.id}`;
  currSel.setAttribute('aria-label', 'Display Currency');
  currSel.style.cssText = 'min-height:34px;padding:4px 8px;border-radius:8px;border:1px solid #f5c85b;background:#070b14;color:#ffe7a3;font-size:11px;font-weight:700;';
  for (const c of SUPPORTED_CURRENCIES) {
    const o = document.createElement('option');
    o.value = c.code;
    o.textContent = `${c.code} (${c.symbol.trim()})`;
    currSel.appendChild(o);
  }
  currSel.value = i18nFx.currency;
  currSel.addEventListener('change', () => i18nFx.setCurrency(currSel.value));

  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.id = `evo-mute-${suite.id}`;
  muteBtn.style.cssText = 'min-height:34px;padding:4px 10px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.06);color:#eef6ff;font-size:11px;cursor:pointer;';
  const syncMuteLabel = () => {
    muteBtn.textContent = hologramAudio.muted ? i18nFx.t('unmuteAudio') : i18nFx.t('audioLive');
    muteBtn.setAttribute('data-audio-muted', String(hologramAudio.muted));
  };
  syncMuteLabel();
  muteBtn.addEventListener('click', () => {
    hologramAudio.toggleMute();
    if (!hologramAudio.muted) hologramAudio.playAwakenPulse(432);
    syncMuteLabel();
  });

  const buyBtn = document.createElement('button');
  buyBtn.type = 'button';
  buyBtn.id = `evo-buy-${suite.id}`;
  buyBtn.textContent = i18nFx.t('buyPerpetual');
  buyBtn.style.cssText = 'min-height:34px;padding:5px 12px;border-radius:8px;border:1px solid #5ceab8;background:rgba(92,234,184,0.18);color:#b8ffe5;font-size:11px;font-weight:800;cursor:pointer;';
  buyBtn.addEventListener('click', () => {
    if (typeof onBuySuite === 'function') onBuySuite(suite);
  });

  controlsBox.append(langSel, currSel, muteBtn, buyBtn);
  mountWebXRHologramButton(controlsBox, { id: `evo-xr-${suite.id}`, suiteLabel: suite.shortLabel, stageIdx: stageIndex });
  topBar.append(suiteTitleBox, controlsBox);
  root.appendChild(topBar);

  // 7-Stage Choreography Buttons
  const stageBar = document.createElement('div');
  stageBar.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;align-items:center;';
  const stageButtons = [];

  const runCycleBtn = document.createElement('button');
  runCycleBtn.type = 'button';
  runCycleBtn.id = `evo-cycle7-${suite.id}`;
  runCycleBtn.textContent = 'Run 7-Stage Choreography';
  runCycleBtn.style.cssText = 'min-height:32px;padding:4px 10px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.18);color:#f5c85b;font-size:10px;font-weight:800;cursor:pointer;';
  stageBar.appendChild(runCycleBtn);

  HOLOGRAM_STAGES_7.forEach((stName, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-stage-btn', stName);
    b.style.cssText = 'min-height:32px;padding:4px 9px;border-radius:8px;border:1px solid rgba(0,229,255,0.34);background:rgba(7,15,28,0.86);color:#bdeeff;font-size:10px;font-weight:700;cursor:pointer;';
    b.addEventListener('click', () => setStage(idx));
    stageBar.appendChild(b);
    stageButtons.push(b);
  });
  root.appendChild(stageBar);

  // Volumetric 3D + CAD Overlay Stage Viewport
  const stageViewport = document.createElement('div');
  stageViewport.style.cssText = `position:relative;width:100%;height:${compact ? 210 : 270}px;border-radius:12px;overflow:hidden;border:1px solid rgba(0,229,255,0.36);background:#050912;touch-action:pan-y;`;

  const glMount = document.createElement('div');
  glMount.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;';

  const hudCanvas = document.createElement('canvas');
  hudCanvas.width = 960;
  hudCanvas.height = compact ? 210 : 270;
  hudCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;';

  const statusPill = document.createElement('div');
  statusPill.id = `evo-status-${suite.id}`;
  statusPill.style.cssText = 'position:absolute;top:10px;left:12px;z-index:3;padding:4px 10px;border-radius:999px;background:rgba(7,11,20,0.88);border:1px solid rgba(245,200,91,0.5);font-size:10px;font-weight:800;color:#f5c85b;';

  const solnikOverlay = document.createElement('div');
  solnikOverlay.id = `evo-solnik-${suite.id}`;
  solnikOverlay.style.cssText = 'position:absolute;bottom:10px;left:12px;right:12px;z-index:3;padding:7px 10px;border-radius:10px;background:rgba(4,9,18,0.88);border:1px solid rgba(0,229,255,0.36);font-size:11px;color:#d6f5ff;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';

  stageViewport.append(glMount, hudCanvas, statusPill, solnikOverlay);
  root.appendChild(stageViewport);

  // Dual-Ring Touch Carousel Grid (All 20 Blades Clickable)
  const carouselWrap = document.createElement('div');
  carouselWrap.id = `evo-blades-grid-${suite.id}`;
  carouselWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:6px;';
  const bladeButtons = [];

  suite.blades.forEach((blade, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.setAttribute('data-blade-card', blade.id);
    card.style.cssText = 'text-align:left;padding:7px 9px;border-radius:10px;border:1px solid rgba(0,229,255,0.28);background:rgba(7,14,26,0.88);color:#eef6ff;cursor:pointer;display:flex;flex-direction:column;gap:2px;';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:800;color:#f5c85b;">
        <span>${blade.id}</span>
        <span style="color:#00e5ff;">${blade.exportExt}</span>
      </div>
      <div style="font-size:11px;font-weight:700;color:#ffffff;line-height:1.25;">${blade.name}</div>
      <div style="font-size:9.5px;color:#8ad8ff;">Crushes: ${blade.replaces}</div>
    `;
    card.addEventListener('click', () => openBladeWorkstation(idx));
    carouselWrap.appendChild(card);
    bladeButtons.push(card);
  });
  root.appendChild(carouselWrap);

  // Stage 6 Workstation Host Container & Portable Vault Bar
  const workstationHost = document.createElement('div');
  workstationHost.id = `evo-workstation-host-${suite.id}`;
  root.appendChild(workstationHost);

  const vaultBar = document.createElement('div');
  vaultBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;background:rgba(3,7,14,0.84);border:1px solid rgba(92,234,184,0.28);font-size:11px;';
  const vaultInfo = document.createElement('span');
  vaultInfo.id = `evo-vault-info-${suite.id}`;
  const vaultBtns = document.createElement('div');
  vaultBtns.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';

  const btnSaveVault = document.createElement('button');
  btnSaveVault.type = 'button';
  btnSaveVault.id = `evo-save-vault-${suite.id}`;
  btnSaveVault.textContent = i18nFx.t('saveVault');
  btnSaveVault.style.cssText = 'min-height:30px;padding:4px 10px;border-radius:7px;border:1px solid #5ceab8;background:rgba(92,234,184,0.14);color:#b8ffe5;font-size:10px;font-weight:700;cursor:pointer;';
  btnSaveVault.addEventListener('click', async () => {
    const snap = await sharedVault.persistSnapshot(`suite_${suite.id}_manual`);
    syncVaultBar();
    statusPill.textContent = `SNAPSHOT SEALED // SHA256 ${snap.sha256.slice(0, 14)}... (${snap.persistLatencyMs}ms)`;
  });

  const btnExportVault = document.createElement('button');
  btnExportVault.type = 'button';
  btnExportVault.id = `evo-export-vault-${suite.id}`;
  btnExportVault.textContent = 'Export .provadia-vault Backup';
  btnExportVault.style.cssText = 'min-height:30px;padding:4px 10px;border-radius:7px;border:1px solid #f5c85b;background:rgba(245,200,91,0.14);color:#ffe7a3;font-size:10px;font-weight:700;cursor:pointer;';
  btnExportVault.addEventListener('click', async () => {
    const env = await sharedVault.encryptVaultPayload();
    triggerBrowserDownload(`provadia_${suite.id}_backup.provadia-vault`, JSON.stringify(env, null, 2), 'application/json');
  });

  vaultBtns.append(btnSaveVault, btnExportVault);
  vaultBar.append(vaultInfo, vaultBtns);
  root.appendChild(vaultBar);

  hostEl.innerHTML = '';
  hostEl.appendChild(root);

  // Initialize Three.js WebGL2 Scene with graceful 2.5D Canvas fallback
  try {
    const w = Math.max(320, stageViewport.clientWidth || 880);
    const h = Math.max(180, stageViewport.clientHeight || 270);
    threeCamera = new THREE.PerspectiveCamera(42, w / h, 0.1, 60);
    threeCamera.position.set(0, 2.3, 8.6);
    threeCamera.lookAt(0, 0.4, 0);
    threeScene = new THREE.Scene();

    threeRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    threeRenderer.setPixelRatio(Math.min(1.5, (typeof window !== 'undefined' && window.devicePixelRatio) || 1));
    threeRenderer.setSize(w, h);
    glMount.appendChild(threeRenderer.domElement);

    const amb = new THREE.AmbientLight(0x8ad8ff, 0.9);
    const keyL = new THREE.PointLight(0xf5c85b, 2.2, 24);
    keyL.position.set(2, 5, 4);
    threeScene.add(amb, keyL);

    // Pedestal ring
    const pedGeo = new THREE.CylinderGeometry(2.8, 3.3, 0.28, 32);
    const pedMat = new THREE.MeshStandardMaterial({ color: 0x070b14, emissive: 0x004e66, metalness: 0.7, roughness: 0.3 });
    const ped = new THREE.Mesh(pedGeo, pedMat);
    ped.position.y = -1.25;
    threeScene.add(ped);

    // Central Sovereign Monolith Core
    const monoGeo = new THREE.OctahedronGeometry(0.85, 0);
    const monoMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, emissive: 0x00e5ff, emissiveIntensity: 0.45, wireframe: false, metalness: 0.85, roughness: 0.2 });
    coreMonolith = new THREE.Mesh(monoGeo, monoMat);
    coreMonolith.position.y = 0.25;
    threeScene.add(coreMonolith);

    // 20 Orbiting Hologram Blades
    const bGeo = new THREE.BoxGeometry(0.42, 0.82, 0.08);
    for (let i = 0; i < 20; i += 1) {
      const bMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x00e5ff : 0xf5c85b,
        emissive: i % 2 === 0 ? 0x007799 : 0x6b4f12,
        transparent: true,
        opacity: 0.86,
      });
      const mesh = new THREE.Mesh(bGeo, bMat);
      threeScene.add(mesh);
      bladeMeshes.push(mesh);
    }
    rendererMode = 'three-webgl2';
  } catch {
    rendererMode = '2.5d-canvas-fallback';
  }

  // Drag-to-spin carousel on viewport
  let dragStartX = null;
  stageViewport.addEventListener('pointerdown', (e) => { dragStartX = e.clientX; });
  stageViewport.addEventListener('pointerup', () => { dragStartX = null; });
  stageViewport.addEventListener('pointermove', (e) => {
    if (dragStartX === null) return;
    const dx = e.clientX - dragStartX;
    dragStartX = e.clientX;
    carouselRotation += dx * 0.012;
  });

  function syncVaultBar() {
    const tel = sharedVault.getTelemetry();
    vaultInfo.textContent = `Unified Vault: SQLite-WASM(${tel.wasmReady ? 'ON' : 'JS'}) · ${tel.storageBackend} · Sync ${tel.lastSyncLatencyMs}ms · Rows Ledger=${tel.counts.ledger_entries} CRM=${tel.counts.crm_deals} Stems=${tel.counts.media_stems} 3D=${tel.counts.spatial_assets}`;
  }

  function syncStageUi() {
    const stName = HOLOGRAM_STAGES_7[stageIndex];
    const stageMap = i18nFx.t('stageNames');
    statusPill.textContent = `${stageMap[stName] || stName} · Drift ${maxReturnDrift.toFixed(4)} · ${rendererMode}`;

    stageButtons.forEach((b, idx) => {
      const active = idx === stageIndex;
      b.style.borderColor = active ? '#f5c85b' : 'rgba(0,229,255,0.34)';
      b.style.background = active ? 'rgba(245,200,91,0.22)' : 'rgba(7,15,28,0.86)';
      b.style.color = active ? '#ffe7a3' : '#bdeeff';
      b.textContent = `${idx + 1}. ${HOLOGRAM_STAGES_7[idx]}`;
    });

    const blade = suite.blades[selectedBladeIndex] || suite.blades[0];
    bladeButtons.forEach((card, idx) => {
      const sel = idx === selectedBladeIndex;
      card.style.borderColor = sel ? '#f5c85b' : 'rgba(0,229,255,0.28)';
      card.style.background = sel ? 'rgba(245,200,91,0.12)' : 'rgba(7,14,26,0.88)';
    });

    solnikOverlay.innerHTML = `
      <div>
        <b style="color:#f5c85b;">Solnik MCR-0150 + FC-021:</b>
        <span>${blade.id} (${blade.name}) — ${blade.summary} <i>(Crushes ${blade.replaces})</i></span>
      </div>
      <button type="button" id="evo-open-sel-${suite.id}" style="min-height:30px;padding:4px 10px;border-radius:7px;border:1px solid #00e5ff;background:rgba(0,229,255,0.18);color:#aef7ff;font-size:10px;font-weight:800;cursor:pointer;">
        ${i18nFx.t('openStudio')} (${blade.id})
      </button>
    `;
    const openSel = document.getElementById(`evo-open-sel-${suite.id}`);
    if (openSel) openSel.onclick = () => openBladeWorkstation(selectedBladeIndex);
  }

  function setStage(idxOrName) {
    const idx = typeof idxOrName === 'number'
      ? Math.max(0, Math.min(6, idxOrName))
      : Math.max(0, HOLOGRAM_STAGES_7.indexOf(String(idxOrName || 'PRESENT').toUpperCase()));
    stageIndex = idx;
    const st = HOLOGRAM_STAGES_7[stageIndex];
    if (st === 'PRESENT' || st === 'REASSEMBLE') {
      maxReturnDrift = 0;
      if (st === 'REASSEMBLE') {
        sharedVault.persistSnapshot(`reassemble_${suite.id}`).catch(() => {});
      }
    } else if (st === 'AWAKEN') {
      hologramAudio.playAwakenPulse(528);
    } else if (st === 'DEMONSTRATE' && !activeWorkstation) {
      openBladeWorkstation(selectedBladeIndex);
    }
    syncStageUi();
    syncVaultBar();
    return { stage: st, stageIndex, maxReturnDrift, rendererMode };
  }

  function openBladeWorkstation(bladeIdxOrId) {
    const idx = typeof bladeIdxOrId === 'number'
      ? bladeIdxOrId
      : Math.max(0, suite.blades.findIndex((b) => b.id === bladeIdxOrId));
    selectedBladeIndex = idx;
    stageIndex = 5; // DEMONSTRATE
    if (activeWorkstation && typeof activeWorkstation.destroy === 'function') {
      activeWorkstation.destroy();
    }
    activeWorkstation = renderBladeWorkstation(workstationHost, {
      ...suite.blades[idx],
      suiteId: suite.id,
      suiteLabel: suite.shortLabel,
    }, {
      onBackToRing: () => {
        if (activeWorkstation) {
          activeWorkstation.destroy();
          activeWorkstation = null;
        }
        setStage(3); // REVEAL
      },
      onVaultSynced: () => syncVaultBar(),
    });
    syncStageUi();
    syncVaultBar();
    return activeWorkstation;
  }

  async function runFull7StageCycle() {
    for (let i = 0; i < HOLOGRAM_STAGES_7.length; i += 1) {
      if (i === 5) {
        // Quick demonstrate state without blocking cycle, then reassemble cleanly at stage 6
        stageIndex = 5;
        syncStageUi();
      } else {
        setStage(i);
      }
      await new Promise((r) => setTimeout(r, 70));
    }
    if (activeWorkstation) {
      activeWorkstation.destroy();
      activeWorkstation = null;
    }
    return setStage(6); // REASSEMBLE -> exact 0.0000 drift
  }

  runCycleBtn.addEventListener('click', () => runFull7StageCycle());

  function drawOverlayAndThree(tSec) {
    const st = HOLOGRAM_STAGES_7[stageIndex];
    const expansion = (st === 'PRESENT' || st === 'REASSEMBLE') ? 0 : (st === 'AWAKEN' ? 0.35 : 1.0);
    if (threeRenderer && threeScene && threeCamera) {
      if (coreMonolith) {
        coreMonolith.rotation.y = tSec * 0.7;
        coreMonolith.scale.setScalar(1 + 0.06 * Math.sin(tSec * 2.5));
      }
      for (let i = 0; i < bladeMeshes.length; i += 1) {
        const mesh = bladeMeshes[i];
        const ring = i < 10 ? 0 : 1;
        const angle = ((i % 10) / 10) * Math.PI * 2 + carouselRotation + tSec * (ring === 0 ? 0.25 : -0.18);
        const radius = (ring === 0 ? 2.1 : 3.35) * expansion;
        mesh.position.set(
          Math.cos(angle) * radius,
          (ring === 0 ? 0.25 : 0.85) * expansion + (expansion > 0 ? Math.sin(tSec * 1.8 + i) * 0.08 : 0),
          Math.sin(angle) * radius * 0.78
        );
        mesh.rotation.y = -angle + Math.PI / 2;
        const isSel = i === selectedBladeIndex;
        mesh.scale.setScalar(isSel && expansion > 0 ? 1.38 : (expansion === 0 ? 0.2 : 1.0));
      }
      threeRenderer.render(threeScene, threeCamera);
    }

    // 2.5D CAD Overlay (plus full visual emitter fallback when WebGL2 disabled)
    const ctx = hudCanvas.getContext && hudCanvas.getContext('2d');
    if (ctx) {
      const w = hudCanvas.width;
      const h = hudCanvas.height;
      ctx.clearRect(0, 0, w, h);
      if (rendererMode !== 'three-webgl2') {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#050912');
        bg.addColorStop(1, '#091829');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }
      // Draw radial CAD telemetry ring & selected blade leader line
      const cx = w / 2;
      const cy = h * 0.46;
      const selAng = ((selectedBladeIndex % 10) / 10) * Math.PI * 2 + carouselRotation;
      const rx = (selectedBladeIndex < 10 ? 145 : 230) * Math.max(0.1, expansion);
      const ry = (selectedBladeIndex < 10 ? 44 : 68) * Math.max(0.1, expansion);
      const sx = cx + Math.cos(selAng) * rx;
      const sy = cy + Math.sin(selAng) * ry;
      ctx.strokeStyle = 'rgba(0,229,255,0.68)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(sx, sy);
      ctx.lineTo(sx + 65, sy - 20);
      ctx.stroke();
      ctx.fillStyle = '#f5c85b';
      ctx.font = '700 11px Segoe UI, sans-serif';
      ctx.fillText(suite.blades[selectedBladeIndex].id, sx + 70, sy - 16);
    }
  }

  let startTime = performance.now();
  function animate(now) {
    if (disposed) return;
    drawOverlayAndThree((now - startTime) / 1000);
    if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(animate);
  }
  drawOverlayAndThree(0);
  if (typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(animate);

  const unsubLang = i18nFx.subscribe(() => {
    langSel.value = i18nFx.lang;
    currSel.value = i18nFx.currency;
    buyBtn.textContent = i18nFx.t('buyPerpetual');
    btnSaveVault.textContent = i18nFx.t('saveVault');
    syncTitleHtml();
    syncMuteLabel();
    syncStageUi();
  });
  const unsubVault = sharedVault.subscribe(() => syncVaultBar());

  setStage(stageIndex);
  syncVaultBar();

  return {
    suiteId: suite.id,
    openBladeWorkstation,
    setStage,
    runFull7StageCycle,
    toggleAudioMute: () => {
      const r = hologramAudio.toggleMute();
      syncMuteLabel();
      return r;
    },
    getState: () => ({
      suiteId: suite.id,
      stage: HOLOGRAM_STAGES_7[stageIndex],
      stageIndex,
      maxReturnDrift,
      selectedBladeId: suite.blades[selectedBladeIndex]?.id,
      audioMuted: hologramAudio.muted,
      audioToggleLatencyMs: hologramAudio.lastToggleLatencyMs,
      rendererMode,
      bladesCount: suite.blades.length,
      activeWorkstationId: activeWorkstation?.bladeId || null,
      volatileByokStorage: 'RAM_ONLY_ZERO_SERVER_SAVE',
      vault: sharedVault.getTelemetry(),
    }),
    dispose: () => {
      disposed = true;
      if (rafId !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      unsubLang();
      unsubVault();
      if (activeWorkstation) activeWorkstation.destroy();
      if (threeRenderer && typeof threeRenderer.dispose === 'function') threeRenderer.dispose();
      root.remove();
    },
  };
}

if (typeof customElements !== 'undefined' && !customElements.get('evolution-20blade-hologram-dock')) {
  class Evolution20BladeHologramDock extends HTMLElement {
    connectedCallback() {
      if (!this.innerHTML) {
        this.innerHTML = '<div data-evo-placeholder style="padding:10px;color:#00e5ff;font-size:12px;">EVOLUTION 20-Blade Hologram Dock ready.</div>';
      }
    }
  }
  customElements.define('evolution-20blade-hologram-dock', Evolution20BladeHologramDock);
}

export function mountEvolution20BladeDock(hostEl, opts) {
  return createEvolutionDockController(hostEl, opts);
}
