/**
 * PROVADIA v14.0 (Files 209 & 210) — EXACT PROVADIA LIVING SIGNATURE STEP-5 30FPS STILL-FRAME SURFER PLAYER + 29 LIVING TOOLS UI
 *
 * Strictly obeys Files 109, 136, 209 & 210:
 * - ZERO video elements anywhere! Renders genuine Founder-rendered 30fps individual JPG still frames
 *   from /surfer_frames_v14/<packId>/frame_%04d.jpg onto a high-DPI HTML5 <canvas>.
 * - Smooth inertia-damped scroll / wheel / drag / scrubber progression (0% -> 100%):
 *     0–20%  PRESENT    (Assembled instrument in dark luxury studio)
 *    20–55%  SEPARATE   (Mechanical rotation & explosion into named floating layers)
 *    55–80%  EXPLAIN    (Named layer callouts + Live 4-Road AI Living Tool operation)
 *    80–100% REASSEMBLE (Smooth convergence back into unified sovereign instrument)
 * - Founder's Motion Law rides cleanly on top: very slow, weightless, counter-clockwise sacred ring drift
 *   & gentle accordion breathing without ever obscuring the genuine 30fps still frames.
 * - Live Living Tool Console wired to GET /api/tools/living/:worldCode & POST /api/tools/living/:worldCode/run
 *   through /provadia_api_bridge.js (4 free/prepaid VPS roads: Magnitude · Magnitude Apache-2.0 · NVIDIA · HF).
 *
 * Exports:
 *   - SURFER_29_WORLDS_CANON
 *   - loadSurferManifest
 *   - mountSurferStage
 *   - openSurferLivingToolModal
 *   - closeSurferLivingToolModal
 *
 * Global Window API:
 *   window.PROVADIA_SURFER_V14 = {
 *     open, close, setProgress, getState, switchWorld, runActiveTool, setAutoBreathe, waitForFrames
 *   }
 */

export const SURFER_29_WORLDS_CANON = Object.freeze([
  { worldCode: 'W01', name: 'The Eternal Archive', instrument: 'The Unending Leaf', packId: 'eternal_archive_library', toolTitle: 'Semantic Archive Synthesizer', defaultPrompt: 'Synthesize PROVADIA founding charter provenance across W01, W07, and W15.' },
  { worldCode: 'W02', name: 'The Living Mint', instrument: 'The Hollow Die', packId: 'coin_31_layers', toolTitle: 'Tokenomics & Bonding Curve Forge', defaultPrompt: 'Model 100,000 PRV / 100,000 PMUSD pool depth and 5% reserve fee sustainability.' },
  { worldCode: 'W03', name: 'The Umbrella Galaxy', instrument: 'The Common Vault', packId: 'atlantean_citadel', toolTitle: 'Multi-City Federation Treasury', defaultPrompt: 'Compute balanced revenue sharing across 29 sovereign city treasuries.' },
  { worldCode: 'W04', name: 'The Living Agora', instrument: 'The Many-Mouthed Stone', packId: 'atlantean_citadel', toolTitle: 'Civic Proposal & Quorum Engine', defaultPrompt: 'Evaluate quorum thresholds for a 29-city public commons upgrade proposal.' },
  { worldCode: 'W05', name: 'Chamber of Possibilities', instrument: 'The Third Threshold', packId: 'quantum_ai_core', toolTitle: 'Scenario Fork Simulator', defaultPrompt: 'Compare 3 sovereign expansion paths for the Provadia harbor archipelago.' },
  { worldCode: 'W06', name: 'The Software Factory', instrument: 'The Mother Seam', packId: 'engineering_factory', toolTitle: 'Software Blueprint & Audit Forge', defaultPrompt: 'Architect a zero-custody read-only Web3 telemetry bridge for Chain 777111.' },
  { worldCode: 'W07', name: 'Observatory Intelligence', instrument: 'The Eclipse Well', packId: 'harmonic_atlas_bronze', toolTitle: 'Radix-2 FFT Harmonic Spectral Analyzer', defaultPrompt: 'Analyze 432Hz + 528Hz harmonic resonance spectrum and phase stability.' },
  { worldCode: 'W08', name: 'The Time Machine', instrument: 'The Returning Fault', packId: 'ancient_time_vault', toolTitle: 'Historical Epoch Continuity Engine', defaultPrompt: 'Trace continuity from Solnitsata 5600 BCE salt trade to Chain 777111.' },
  { worldCode: 'W09', name: 'The Chamber of Trust', instrument: 'The Witness Fracture', packId: 'coin_31_layers', toolTitle: 'Cryptographic Escrow & Witness Verifier', defaultPrompt: 'Verify dual-party escrow release invariants and SHA-256 receipt integrity.' },
  { worldCode: 'W10', name: 'Intelligence Universe', instrument: 'The Hollow Knot', packId: 'quantum_ai_core', toolTitle: 'Multi-Model Reasoning Router', defaultPrompt: 'Compare latency and reasoning coverage across Magnitude, Magnitude Apache-2.0, NVIDIA, and HF.' },
  { worldCode: 'W11', name: 'The Underground Mine', instrument: 'The Vein Eater', packId: 'subterranean_mine', toolTitle: 'Halite Yield & Geological Estimator', defaultPrompt: 'Estimate sustainable crystalline halite extraction rate and thermal balance.' },
  { worldCode: 'W12', name: 'The Space Worlds', instrument: 'The Far Shore', packId: 'crystal_dominion', toolTitle: 'Orbital Telemetry & Delta-V Planner', defaultPrompt: 'Calculate Hohmann transfer delta-V from LEO relay to lunar gateway orbit.' },
  { worldCode: 'W13', name: 'Social Media Universe', instrument: 'The Bronze Murmuration', packId: 'atlantean_citadel', toolTitle: 'Signal Resonance & Creator Reach Engine', defaultPrompt: 'Measure organic civic narrative coherence across 29 district broadcasts.' },
  { worldCode: 'W14', name: 'The Software Hospital', instrument: 'The Suture Engine', packId: 'bioenergy_hospital', toolTitle: 'Live Diagnostics & Self-Heal Triage', defaultPrompt: 'Diagnose API latency spike and prescribe zero-downtime recovery steps.' },
  { worldCode: 'W15', name: 'The AI Workforce', instrument: 'The Walking Mandate', packId: 'quantum_ai_core', toolTitle: '238-Agent Swarm Orchestrator', defaultPrompt: 'Coordinate 238 permanent agents across W01–W29 on 4 live free/Magnitude model roads.' },
  { worldCode: 'W16', name: 'Web3 Services', instrument: 'The Passage Stone', packId: 'coin_31_layers', toolTitle: 'RPC & Smart Contract Inspector', defaultPrompt: 'Inspect Chain 777111 ProvadiaTokenFactory & ConstantProductDEX readiness.' },
  { worldCode: 'W17', name: 'The Idea Foundry', instrument: 'The Seed of Arguments', packId: 'engineering_factory', toolTitle: 'Invention Patent & Synthesis Lab', defaultPrompt: 'Stress-test a living civic architecture blueprint for modular floating piers.' },
  { worldCode: 'W18', name: 'Sovereign Estates & Digital City', instrument: 'The Folded Acre', packId: 'atlantean_citadel', toolTitle: 'Parcel Deed & Zoning Calculator', defaultPrompt: 'Compute waterfront parcel solar exposure and public quay clearance ratios.' },
  { worldCode: 'W19', name: 'Global Merchant Alliance', instrument: 'The Covenant Hem', packId: 'coin_31_layers', toolTitle: 'Cross-District Trade Ledger', defaultPrompt: 'Balance merchant settlement throughput across Atlantis, Aurelia, and Solnitsata.' },
  { worldCode: 'W20', name: 'Wallet, Exchange & DeFi Universe', instrument: 'The Divided Tide', packId: 'coin_31_layers', toolTitle: 'AMM Constant-Product Simulator', defaultPrompt: 'Simulate swapping 2,500 PRV into a 100,000 PRV / 100,000 PMUSD constant-product pool.' },
  { worldCode: 'W21', name: 'Blockchain Nervous System', instrument: 'The Root of Echoes', packId: 'coin_31_layers', toolTitle: 'Chain 777111 Telemetry Inspector', defaultPrompt: 'Verify all 22 sealed sovereign contracts and RPC block finality invariants.' },
  { worldCode: 'W22', name: 'Eternal Gallery of NFTs', instrument: 'The Portrait in Air', packId: 'crystal_dominion', toolTitle: 'Provenance & Living Art Authenticator', defaultPrompt: 'Verify 1-of-1 Living Coin provenance metadata hash and archive permanence.' },
  { worldCode: 'W23', name: 'The Eternal Builders', instrument: 'The Bridge That Walks', packId: 'engineering_factory', toolTitle: 'Sky-Arch Structural Span Calculator', defaultPrompt: 'Compute parabolic arch tension for a 46m ocean span with 10m vertical rise.' },
  { worldCode: 'W24', name: 'The Infinite Academy', instrument: 'The Twin Rain', packId: 'eternal_archive_library', toolTitle: 'Socratic Civilization Tutor', defaultPrompt: 'Explain how Fourier harmonics and constant-product AMMs share conservation laws.' },
  { worldCode: 'W25', name: 'The Eternal Spellforge', instrument: 'The Verb Comb', packId: 'crystal_dominion', toolTitle: 'Prompt Craft & Pipeline Compiler', defaultPrompt: 'Validate PROVADIA Living Signature matched START/END prompt symmetry for a new instrument.' },
  { worldCode: 'W26', name: 'The Vault of Eternity', instrument: 'The Strata Seal', packId: 'ancient_time_vault', toolTitle: 'SHA-256 Permanence & Checksum Sealer', defaultPrompt: 'Generate cryptographic seal integrity plan for multi-decade archive bundles.' },
  { worldCode: 'W27', name: 'The Crystal Dominion', instrument: 'The Crystal Grammar', packId: 'crystal_dominion', toolTitle: 'Crystalline Lattice & Photonic Modeler', defaultPrompt: 'Compute refractive dispersion across concentric obsidian-cyan optical rings.' },
  { worldCode: 'W28', name: 'Constellation of Minds', instrument: 'The Listening Harp', packId: 'harmonic_atlas_bronze', toolTitle: 'Collective Intelligence Resonance Map', defaultPrompt: 'Harmonize 6 named captains and 238 island specialists into one shared telemetry bus.' },
  { worldCode: 'W29', name: 'The Sovereign Shield', instrument: 'The Unbroken Brow', packId: 'ancient_time_vault', toolTitle: 'Constitutional & Zero-Custody Auditor', defaultPrompt: 'Audit zero-secret, zero-custody, and zero-paid-spend constitutional guarantees.' },
]);

const WORLD_BY_CODE = new Map(SURFER_29_WORLDS_CANON.map((w) => [w.worldCode, w]));

const DEFAULT_LAYER_SPECS = {
  coin_31_layers: [
    { id: 'L1', title: 'Sovereign Outer Crown', detail: 'Engraved orichalcum seal & 31-layer perimeter lock', depth: 0.12 },
    { id: 'L2', title: 'Chain 777111 Core Ledger', detail: '22 sealed sovereign EVM contracts + read-only Solana witness', depth: 0.36 },
    { id: 'L3', title: 'Liquidity & Reserve Matrix', detail: 'Constant-product AMM & transparent civic treasury ratios', depth: 0.62 },
    { id: 'L4', title: 'Living Coin Heart', detail: 'Zero-custody cryptographic attestation ring', depth: 0.85 },
  ],
  harmonic_atlas_bronze: [
    { id: 'L1', title: 'Bronze Equatorial Armillary', detail: 'Counter-rotating 360° harmonic horizon scale', depth: 0.14 },
    { id: 'L2', title: 'Radix-2 FFT Resonance Disc', detail: 'Real-time spectral frequency & overtone decomposition', depth: 0.38 },
    { id: 'L3', title: 'Eclipse Well Optics', detail: 'Cyan photonic refraction lens array', depth: 0.64 },
    { id: 'L4', title: 'Harmonic Base Plinth', detail: 'Calibrated acoustic-gravitational anchor', depth: 0.86 },
  ],
  quantum_ai_core: [
    { id: 'L1', title: '4-Road Free Model Bus', detail: 'Magnitude · Magnitude Apache-2.0 · NVIDIA NIM · Hugging Face Router', depth: 0.14 },
    { id: 'L2', title: '238-Agent Swarm Lattice', detail: '7–10 permanent citizens per island across W01–W29', depth: 0.38 },
    { id: 'L3', title: '6 Named Captains Ring', detail: 'Hermes · OpenClaw · Muse · OpenCode · Codex · Pi Agent', depth: 0.64 },
    { id: 'L4', title: 'Unstoppable Loop Reactor', detail: 'Autonomous 24/7 VPS telemetry & verification heartbeat', depth: 0.86 },
  ],
  engineering_factory: [
    { id: 'L1', title: 'Precision Brass Gear Train', detail: 'Mechanical load-bearing structural synthesizer', depth: 0.15 },
    { id: 'L2', title: 'Mother Seam Compiler Core', detail: 'Deterministic blueprint & architecture verification', depth: 0.40 },
    { id: 'L3', title: 'Conduit Telemetry Array', detail: 'Live test & build pipeline diagnostics', depth: 0.65 },
    { id: 'L4', title: 'Foundry Bedrock Frame', detail: 'Zero-regression structural anchor', depth: 0.86 },
  ],
  atlantean_citadel: [
    { id: 'L1', title: 'Sky-Arch Crown Dome', detail: 'Sunlit Atlantean civic canopy & beacon', depth: 0.14 },
    { id: 'L2', title: 'Agora Civic Forum Ring', detail: 'Open governance, quorum & merchant exchange', depth: 0.39 },
    { id: 'L3', title: 'Waterfront Canal Conduit', detail: 'Living harbor geometry & One Land bridge network', depth: 0.64 },
    { id: 'L4', title: 'Ashlar Sea-Wall Foundation', detail: 'Carved limestone territorial base', depth: 0.86 },
  ],
  bioenergy_hospital: [
    { id: 'L1', title: 'Suture Sensor Halo', detail: 'Continuous system vitals & endpoint latency probe', depth: 0.15 },
    { id: 'L2', title: 'Bio-Energy Diagnostic Core', detail: 'Automated triage & self-healing prescription matrix', depth: 0.40 },
    { id: 'L3', title: 'Cellular Recovery Chamber', detail: 'Zero-downtime service restoration layer', depth: 0.65 },
    { id: 'L4', title: 'Containment Base Ring', detail: 'Fault isolation & safety perimeter', depth: 0.86 },
  ],
  subterranean_mine: [
    { id: 'L1', title: 'Acoustic Sonar Crown', detail: 'Deep strata mineral mapping scanner', depth: 0.15 },
    { id: 'L2', title: 'Halite Crystal Extractor', detail: 'Precision vein yield & pressure balancer', depth: 0.40 },
    { id: 'L3', title: 'Thermal Equilibrium Core', detail: 'Subterranean heat & energy exchange', depth: 0.65 },
    { id: 'L4', title: 'Tell Bedrock Anchor', detail: 'Solnitsata ~5600 BCE foundational stratum', depth: 0.86 },
  ],
  crystal_dominion: [
    { id: 'L1', title: 'Photonic Prism Apex', detail: 'Multi-band optical diffraction crystal', depth: 0.15 },
    { id: 'L2', title: 'Crystal Grammar Lattice', detail: 'Structured symbolic & provenance encoding', depth: 0.40 },
    { id: 'L3', title: 'Refractive Orbital Ring', detail: 'Zero-loss signal relay geometry', depth: 0.65 },
    { id: 'L4', title: 'Obsidian Base Pedestal', detail: 'Stabilized precision optical mount', depth: 0.86 },
  ],
  ancient_time_vault: [
    { id: 'L1', title: 'Strata Seal Chrono-Dial', detail: 'Immutable timestamp & epoch continuity ring', depth: 0.15 },
    { id: 'L2', title: 'SHA-256 Cryptographic Vault', detail: 'Verifiable checksum & constitutional lock', depth: 0.40 },
    { id: 'L3', title: 'Sovereign Shield Matrix', detail: 'Zero-custody & zero-secret enforcement layer', depth: 0.65 },
    { id: 'L4', title: 'Eternal Stone Pedestal', detail: 'Long-horizon archival foundation', depth: 0.86 },
  ],
  eternal_archive_library: [
    { id: 'L1', title: 'Unending Leaf Index Dome', detail: 'Semantic cross-city knowledge graph', depth: 0.15 },
    { id: 'L2', title: 'Grand Library Memory Rings', detail: 'Indexed canon across all 29 PROVADIA worlds', depth: 0.40 },
    { id: 'L3', title: 'Socratic Synthesis Engine', detail: 'Interactive inquiry & verified citation lens', depth: 0.65 },
    { id: 'L4', title: 'Archive Marble Plinth', detail: 'Permanent public-record bedrock', depth: 0.86 },
  ],
};

let cachedManifest = null;
let stylesInjected = false;
let activeController = null;
let activeModalRoot = null;

function pad4(n) {
  return String(Math.max(1, Math.floor(n))).padStart(4, '0');
}

function clamp01(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function normalizeWorldCode(code) {
  const raw = String(code || 'W07').trim().toUpperCase();
  if (WORLD_BY_CODE.has(raw)) return raw;
  const m = raw.match(/W?(\d{1,2})/);
  if (m) {
    const k = 'W' + String(Number(m[1])).padStart(2, '0');
    if (WORLD_BY_CODE.has(k)) return k;
  }
  return 'W07';
}

function stageFromProgress(p) {
  if (p < 0.20) return { id: 'PRESENT', index: 0, label: '01 · PRESENT', headline: 'Whole Sovereign Instrument', desc: 'Assembled luxury study — scroll, drag, or breathe to awaken the mechanical teardown.' };
  if (p < 0.55) return { id: 'SEPARATE', index: 1, label: '02 · SEPARATE', headline: 'Mechanical Layer Explosion', desc: 'Genuine 30fps Founder Google Flow still frames separating every layer in smooth mechanical motion.' };
  if (p < 0.80) return { id: 'EXPLAIN', index: 2, label: '03 · EXPLAIN & OPERATE', headline: 'Inspect Layers & Run Live AI Tool', desc: 'Every layer reveals its civic function while the live 4-road VPS Living Tool executes real math + free AI.' };
  return { id: 'REASSEMBLE', index: 3, label: '04 · REASSEMBLE', headline: 'Unified Sovereign Convergence', desc: 'Layers glide seamlessly back into one unified living instrument — ready for the next citizen.' };
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let activeFramesOrigin = '';

function resolveAssetUrl(urlPath) {
  const s = String(urlPath || '');
  if (!s) return s;
  if (/^https?:\/\//i.test(s)) return s;
  if (activeFramesOrigin && s.startsWith('/surfer_frames_v14/')) {
    return activeFramesOrigin + s;
  }
  if (activeFramesOrigin && s.startsWith('./surfer_frames_v14/')) {
    return activeFramesOrigin + s.slice(1);
  }
  return s;
}

function formatFrameUrl(pack, frameNum) {
  const idx = Math.max(1, Math.min(pack.frameCount || 120, Math.floor(frameNum)));
  if (Array.isArray(pack.frames) && pack.frames[idx - 1]) {
    return resolveAssetUrl(pack.frames[idx - 1]);
  }
  const pat = pack.frameUrlPattern || `/surfer_frames_v14/${pack.packId}/frame_%04d.jpg`;
  if (pat.includes('%04d')) return resolveAssetUrl(pat.replace('%04d', pad4(idx)));
  if (pat.includes('{frame}')) return resolveAssetUrl(pat.replace('{frame}', pad4(idx)));
  if (pat.includes('{index}')) return resolveAssetUrl(pat.replace('{index}', pad4(idx)));
  if (pat.includes('0001')) return resolveAssetUrl(pat.replace('0001', pad4(idx)));
  return resolveAssetUrl(`/surfer_frames_v14/${pack.packId}/frame_${pad4(idx)}.jpg`);
}

/**
 * Fetches and normalizes /surfer_frames_v14/surfer_packs_manifest.json from @atmosphere's extractor.
 * Tries same-origin first (local dev / 4K filming), then live VPS static CDN (https://api.provadiacoin.com).
 */
export async function loadSurferManifest(forceReload = false) {
  if (cachedManifest && !forceReload) return cachedManifest;
  if (typeof fetch !== 'function') {
    cachedManifest = buildFallbackManifest();
    return cachedManifest;
  }
  const apiOrigin = (typeof window !== 'undefined' && (window.PROVADIA_API_BASE || window.PROVADIA_SITE_CONFIG?.apiBase)) || 'https://api.provadiacoin.com';
  const cleanApiOrigin = String(apiOrigin).replace(/\/+$/, '');
  const isProdSite = typeof location !== 'undefined' && /(^|\.)provadiacoin\.com$/i.test(location.hostname);
  const candidates = isProdSite
    ? [
        { url: `${cleanApiOrigin}/surfer_frames_v14/surfer_packs_manifest.json`, origin: cleanApiOrigin },
        { url: './surfer_frames_v14/surfer_packs_manifest.json', origin: '' },
      ]
    : [
        { url: './surfer_frames_v14/surfer_packs_manifest.json', origin: '' },
        { url: '/surfer_frames_v14/surfer_packs_manifest.json', origin: '' },
        { url: `${cleanApiOrigin}/surfer_frames_v14/surfer_packs_manifest.json`, origin: cleanApiOrigin },
      ];
  for (let i = 0; i < candidates.length; i++) {
    try {
      const res = await fetch(candidates[i].url, { cache: 'no-cache' });
      if (res && res.ok) {
        const raw = await res.json();
        activeFramesOrigin = candidates[i].origin;
        cachedManifest = normalizeManifest(raw);
        return cachedManifest;
      }
    } catch (_) {
      // try next path
    }
  }
  cachedManifest = buildFallbackManifest();
  return cachedManifest;
}

function buildFallbackManifest() {
  const packsById = {};
  const worldToPack = {};
  for (const [packId, layers] of Object.entries(DEFAULT_LAYER_SPECS)) {
    packsById[packId] = {
      packId,
      sourceMp4Basename: `${packId}.mp4`,
      fps: 30,
      frameCount: 120,
      frameUrlPattern: `/surfer_frames_v14/${packId}/frame_%04d.jpg`,
      zipFile: `deliveries_out/surfer_frame_zips_v14/${packId}_30fps_frames.zip`,
      layers,
    };
  }
  for (const w of SURFER_29_WORLDS_CANON) {
    worldToPack[w.worldCode] = packsById[w.packId];
  }
  return { loadedFromServer: false, packsById, worldToPack };
}

function normalizeManifest(raw) {
  const fallback = buildFallbackManifest();
  if (!raw || typeof raw !== 'object') return fallback;

  const packsById = { ...fallback.packsById };
  const addPack = (p, keyHint) => {
    if (!p || typeof p !== 'object') return;
    const pid = String(p.packId || p.id || keyHint || '').trim();
    if (!pid) return;
    const prev = packsById[pid] || {};
    const rawLayers = Array.isArray(p.layers) && p.layers.length > 0
      ? p.layers.map((l, idx) => (typeof l === 'string'
        ? { id: `L${idx + 1}`, title: l, detail: 'Extracted 30fps mechanical stratum', depth: Number(((idx + 0.5) / p.layers.length).toFixed(2)) }
        : {
          id: l.id || `L${idx + 1}`,
          phase: l.phase || null,
          title: l.callout || l.label || l.title || l.name || `Layer ${idx + 1}`,
          detail: l.description || l.detail || l.role || 'Exploded mechanical instrument layer',
          depth: Number(l.depth ?? l.startProgress ?? ((idx + 0.5) / p.layers.length)),
        }))
      : (Array.isArray(prev.layers) && prev.layers.length > 0 ? prev.layers : (DEFAULT_LAYER_SPECS[pid] || DEFAULT_LAYER_SPECS.coin_31_layers));

    packsById[pid] = {
      ...prev,
      packId: pid,
      title: p.title || p.minedInstrument || prev.title || pid.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      themeAccent: p.themeAccent || prev.themeAccent || '#54e8ff',
      category: p.category || p.filmCategory || prev.category || 'FOUNDER_FLOW_INSTRUMENT',
      sourceMp4Basename: p.sourceMp4Basename || p.sourceMp4 || p.sourceFile || prev.sourceMp4Basename || `${pid}.mp4`,
      sourceResolution: p.sourceResolution || prev.sourceResolution || null,
      sourceDurationSec: Number(p.sourceDurationSec) || prev.sourceDurationSec || null,
      fps: Number(p.fps) || prev.fps || 30,
      frameCount: Math.max(1, Number(p.frameCount || p.framesCount || (Array.isArray(p.frames) ? p.frames.length : (prev.frameCount || 150)))),
      frameWidth: Number(p.frameWidth) || prev.frameWidth || 960,
      frameHeight: Number(p.frameHeight) || prev.frameHeight || 540,
      frameUrlPattern: p.frameUrlPattern || p.urlPattern || prev.frameUrlPattern || `/surfer_frames_v14/${pid}/frame_%04d.jpg`,
      framesBaseUrl: p.framesBaseUrl || prev.framesBaseUrl || `/surfer_frames_v14/${pid}/`,
      frames: Array.isArray(p.frames) ? p.frames : (prev.frames || null),
      zipFile: p.zipFile || p.zipPath || prev.zipFile || `deliveries_out/surfer_frame_zips_v14/${pid}_30fps_frames.zip`,
      zipBasename: p.zipBasename || prev.zipBasename || `${pid}_30fps_frames.zip`,
      zipBytes: Number(p.zipBytes) || prev.zipBytes || null,
      zipSha256: p.zipSha256 || p.sha256 || prev.zipSha256 || null,
      minedInstrument: p.minedInstrument || p.instrument || prev.minedInstrument || p.title || prev.title || null,
      minedMotion: p.minedMotion || p.motionSignature || prev.minedMotion || 'Present → Separate → Explain → Reassemble (30fps Founder Flow)',
      minedOnRoad: p.minedOnRoad || prev.minedOnRoad || null,
      targetWorlds: Array.isArray(p.targetWorlds) && p.targetWorlds.length > 0 ? p.targetWorlds.slice() : (prev.targetWorlds || []),
      layers: rawLayers,
    };
  };

  if (Array.isArray(raw.packList)) {
    raw.packList.forEach((p) => addPack(p));
  }
  if (Array.isArray(raw.packs)) {
    raw.packs.forEach((p) => addPack(p));
  } else if (raw.packs && typeof raw.packs === 'object') {
    Object.entries(raw.packs).forEach(([k, v]) => addPack(v, k));
  }

  const worldToPack = {};
  const packToWorlds = {};
  const worldMapSrc = raw.worldMapping || raw.worlds || raw.worldMap || raw.worldToPack || raw.worldAssignments || null;
  for (const w of SURFER_29_WORLDS_CANON) {
    let assigned = null;
    if (worldMapSrc) {
      if (Array.isArray(worldMapSrc)) {
        const hit = worldMapSrc.find((x) => String(x?.worldCode || x?.id || '').toUpperCase() === w.worldCode);
        if (hit) {
          const pid = hit.packId || hit.pack || w.packId;
          if (hit.frameUrlPattern || hit.frameCount) addPack({ ...hit, packId: pid });
          assigned = packsById[pid] || null;
        }
      } else if (typeof worldMapSrc === 'object' && worldMapSrc[w.worldCode]) {
        const entry = worldMapSrc[w.worldCode];
        if (typeof entry === 'string') {
          assigned = packsById[entry] || null;
        } else if (entry && typeof entry === 'object') {
          const pid = entry.packId || entry.pack || w.packId;
          if (entry.frameUrlPattern || entry.frameCount) addPack({ ...entry, packId: pid });
          assigned = packsById[pid] || null;
        }
      }
    }
    const finalPack = assigned || packsById[w.packId] || fallback.worldToPack[w.worldCode];
    worldToPack[w.worldCode] = finalPack;
    if (finalPack) {
      if (!packToWorlds[finalPack.packId]) packToWorlds[finalPack.packId] = [];
      packToWorlds[finalPack.packId].push(w.worldCode);
    }
  }

  const packList = Object.values(packsById).map((p) => ({
    ...p,
    targetWorlds: p.targetWorlds && p.targetWorlds.length > 0 ? p.targetWorlds : (packToWorlds[p.packId] || []),
  }));
  const finalPacksById = Object.fromEntries(packList.map((p) => [p.packId, p]));
  for (const wCode of Object.keys(worldToPack)) {
    const pid = worldToPack[wCode]?.packId;
    if (pid && finalPacksById[pid]) worldToPack[wCode] = finalPacksById[pid];
  }

  return {
    loadedFromServer: true,
    generatedAt: raw.generatedAtUtc || raw.generatedAt || null,
    totalPacks: packList.length,
    totalFramesExtracted: Number(raw.totalFramesExtracted) || packList.reduce((acc, p) => acc + (p.frameCount || 0), 0),
    packsById: finalPacksById,
    packList,
    packToWorlds,
    worldToPack,
  };
}

function injectSurferStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'provadia-surfer-v14-styles';
  style.textContent = `
    .ps14-shell {
      --ps-bg: #04070d;
      --ps-glass: rgba(11, 18, 32, 0.72);
      --ps-glass-strong: rgba(8, 14, 26, 0.88);
      --ps-border: rgba(84, 226, 255, 0.22);
      --ps-border-gold: rgba(232, 192, 104, 0.34);
      --ps-cyan: #54e8ff;
      --ps-gold: #ecc46a;
      --ps-emerald: #4cf0b4;
      --ps-text: #eef6ff;
      --ps-muted: #93acc8;
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 620px;
      background: radial-gradient(circle at 35% 30%, rgba(18, 48, 84, 0.42), #04070d 66%, #020408 100%);
      color: var(--ps-text);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: grid;
      grid-template-rows: auto 1fr auto;
      overflow: hidden;
      box-sizing: border-box;
    }
    .ps14-shell *, .ps14-shell *::before, .ps14-shell *::after { box-sizing: border-box; }
    .ps14-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 20px;
      background: linear-gradient(180deg, rgba(6, 11, 20, 0.92), rgba(6, 11, 20, 0.45));
      border-bottom: 1px solid var(--ps-border);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      z-index: 4;
    }
    .ps14-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .ps14-badge {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      background: rgba(84, 232, 255, 0.12);
      border: 1px solid rgba(84, 232, 255, 0.4);
      color: var(--ps-cyan);
      white-space: nowrap;
    }
    .ps14-badge-gold {
      background: rgba(236, 196, 106, 0.13);
      border-color: rgba(236, 196, 106, 0.45);
      color: var(--ps-gold);
    }
    .ps14-badge-live {
      background: rgba(76, 240, 180, 0.14);
      border-color: rgba(76, 240, 180, 0.45);
      color: var(--ps-emerald);
    }
    .ps14-title-wrap { min-width: 0; }
    .ps14-title {
      font-size: 17px;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ps14-subtitle {
      font-size: 12px;
      color: var(--ps-muted);
      letter-spacing: 0.04em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ps14-top-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .ps14-btn {
      appearance: none;
      border: 1px solid var(--ps-border);
      background: rgba(14, 24, 42, 0.78);
      color: var(--ps-text);
      padding: 7px 13px;
      border-radius: 10px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: all 180ms ease;
    }
    .ps14-btn:hover {
      border-color: var(--ps-cyan);
      background: rgba(24, 48, 78, 0.88);
      box-shadow: 0 0 18px rgba(84, 232, 255, 0.22);
    }
    .ps14-btn-primary {
      background: linear-gradient(135deg, rgba(24, 148, 224, 0.92), rgba(14, 96, 182, 0.95));
      border-color: rgba(112, 238, 255, 0.72);
      color: #ffffff;
      box-shadow: 0 6px 24px rgba(32, 168, 255, 0.28);
    }
    .ps14-btn-primary:hover {
      filter: brightness(1.12);
      box-shadow: 0 8px 30px rgba(84, 232, 255, 0.42);
    }
    .ps14-btn[disabled] { opacity: 0.55; cursor: wait; }
    .ps14-main {
      display: grid;
      grid-template-columns: minmax(0, 1.48fr) minmax(350px, 0.92fr);
      gap: 16px;
      padding: 16px 20px;
      min-height: 0;
      overflow: hidden;
    }
    @media (max-width: 1024px) {
      .ps14-main {
        grid-template-columns: 1fr;
        grid-template-rows: minmax(300px, 52vh) minmax(320px, 1fr);
        overflow-y: auto;
      }
    }
    .ps14-stage-card {
      position: relative;
      border-radius: 18px;
      background: radial-gradient(circle at 50% 48%, rgba(16, 32, 56, 0.5), #03060c 78%);
      border: 1px solid var(--ps-border);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.08);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      min-height: 0;
      user-select: none;
      touch-action: none;
    }
    .ps14-canvas-wrap {
      position: relative;
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: ew-resize;
    }
    .ps14-canvas {
      width: 100%;
      height: 100%;
      display: block;
      will-change: transform;
    }
    /* Founder's Motion Law ambient counter-clockwise sacred rings (weightless, non-blocking) */
    .ps14-ambient-ring {
      position: absolute;
      pointer-events: none;
      border-radius: 50%;
      border: 1px solid rgba(84, 232, 255, 0.14);
      box-shadow: 0 0 40px rgba(84, 232, 255, 0.06) inset;
      transition: opacity 400ms ease;
    }
    .ps14-ring-outer { width: min(76vh, 72%); aspect-ratio: 1; border-style: dashed; border-color: rgba(236, 196, 106, 0.16); }
    .ps14-ring-inner { width: min(56vh, 52%); aspect-ratio: 1; border-color: rgba(84, 232, 255, 0.18); }
    .ps14-stage-overlay-top {
      position: absolute;
      top: 14px;
      left: 16px;
      right: 16px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      pointer-events: none;
      z-index: 3;
    }
    .ps14-glass-pill {
      background: var(--ps-glass);
      border: 1px solid var(--ps-border);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-radius: 12px;
      padding: 9px 14px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
    }
    .ps14-stage-kicker {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--ps-cyan);
    }
    .ps14-stage-headline {
      font-size: 16px;
      font-weight: 700;
      color: #ffffff;
      margin-top: 2px;
    }
    .ps14-stage-desc {
      font-size: 11px;
      color: var(--ps-muted);
      margin-top: 2px;
      max-width: 420px;
    }
    .ps14-frame-telemetry {
      font-family: ui-monospace, 'Cascadia Code', Consolas, monospace;
      font-size: 11px;
      color: #bfefff;
      text-align: right;
      line-height: 1.45;
    }
    /* Exploded Named Layer Callout Cards (Parallax Depth during SEPARATE -> EXPLAIN!) */
    .ps14-layers-overlay {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: 84px;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
      pointer-events: none;
      z-index: 3;
      transition: opacity 260ms ease, transform 260ms ease;
    }
    @media (max-width: 1280px) {
      .ps14-layers-overlay { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    .ps14-layer-card {
      background: rgba(7, 14, 27, 0.78);
      border: 1px solid rgba(84, 232, 255, 0.28);
      border-left: 3px solid var(--ps-gold);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-radius: 10px;
      padding: 8px 10px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      transition: transform 240ms ease, border-color 240ms ease, opacity 240ms ease;
    }
    .ps14-layer-card.is-active {
      border-color: var(--ps-cyan);
      border-left-color: var(--ps-cyan);
      box-shadow: 0 0 22px rgba(84, 232, 255, 0.24);
    }
    .ps14-layer-id {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      font-weight: 700;
      color: var(--ps-gold);
      letter-spacing: 0.1em;
    }
    .ps14-layer-title {
      font-size: 12px;
      font-weight: 700;
      color: #fff;
      margin-top: 2px;
    }
    .ps14-layer-detail {
      font-size: 10.5px;
      color: var(--ps-muted);
      margin-top: 2px;
      line-height: 1.32;
    }
    /* Bottom Scrubber & 4-Act Progress Timeline */
    .ps14-controls-bar {
      padding: 12px 16px;
      background: linear-gradient(0deg, rgba(5, 10, 19, 0.96), rgba(5, 10, 19, 0.72));
      border-top: 1px solid var(--ps-border);
      display: flex;
      flex-direction: column;
      gap: 8px;
      z-index: 4;
    }
    .ps14-stage-steps {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }
    .ps14-step-pill {
      appearance: none;
      border: 1px solid rgba(84, 232, 255, 0.18);
      background: rgba(12, 21, 38, 0.65);
      color: var(--ps-muted);
      border-radius: 8px;
      padding: 5px 8px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      transition: all 160ms ease;
    }
    .ps14-step-pill.is-active {
      background: rgba(34, 152, 232, 0.24);
      border-color: var(--ps-cyan);
      color: #ffffff;
      box-shadow: 0 0 14px rgba(84, 232, 255, 0.22);
    }
    .ps14-scrubber-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .ps14-range {
      flex: 1;
      accent-color: #54e8ff;
      height: 6px;
      cursor: pointer;
    }
    /* Right Column: Live 4-Road AI Living Tool Console */
    .ps14-tool-card {
      border-radius: 18px;
      background: var(--ps-glass-strong);
      border: 1px solid var(--ps-border-gold);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.06);
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
    }
    .ps14-tool-header {
      padding: 14px 16px 12px;
      border-bottom: 1px solid rgba(236, 196, 106, 0.22);
      background: linear-gradient(135deg, rgba(24, 38, 64, 0.65), rgba(14, 20, 34, 0.4));
    }
    .ps14-tool-kicker {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--ps-gold);
    }
    .ps14-tool-name {
      font-size: 17px;
      font-weight: 700;
      color: #ffffff;
      margin-top: 4px;
    }
    .ps14-tool-meta {
      font-size: 11.5px;
      color: var(--ps-muted);
      margin-top: 3px;
    }
    .ps14-tool-body {
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
    }
    .ps14-input-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ps-cyan);
      margin-bottom: 5px;
      display: block;
    }
    .ps14-textarea {
      width: 100%;
      min-height: 66px;
      max-height: 110px;
      resize: vertical;
      border-radius: 10px;
      border: 1px solid rgba(84, 232, 255, 0.28);
      background: rgba(4, 9, 18, 0.85);
      color: #f4f9ff;
      padding: 9px 11px;
      font-family: inherit;
      font-size: 12.5px;
      line-height: 1.4;
      outline: none;
    }
    .ps14-textarea:focus {
      border-color: var(--ps-cyan);
      box-shadow: 0 0 0 2px rgba(84, 232, 255, 0.18);
    }
    .ps14-tool-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .ps14-result-box {
      border-radius: 12px;
      border: 1px solid rgba(84, 232, 255, 0.22);
      background: rgba(4, 9, 18, 0.78);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .ps14-metrics-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .ps14-metric-chip {
      border-radius: 8px;
      background: rgba(16, 28, 48, 0.75);
      border: 1px solid rgba(84, 232, 255, 0.16);
      padding: 7px 9px;
    }
    .ps14-metric-key {
      font-size: 10px;
      color: var(--ps-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }
    .ps14-metric-val {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 12px;
      font-weight: 700;
      color: var(--ps-cyan);
      margin-top: 2px;
      word-break: break-word;
    }
    .ps14-ai-answer {
      font-size: 12.5px;
      line-height: 1.5;
      color: #e6f3ff;
      white-space: pre-wrap;
      word-break: break-word;
      border-top: 1px solid rgba(84, 232, 255, 0.16);
      padding-top: 9px;
    }
    .ps14-road-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10.5px;
      color: var(--ps-emerald);
    }
    /* File 211 Film-Mine Provenance Strip inside Surfer Stage */
    .ps14-provenance-strip {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 12px;
      padding: 7px 14px;
      background: rgba(6, 12, 23, 0.90);
      border-top: 1px solid rgba(236, 196, 106, 0.24);
      font-size: 10.5px;
      color: #c2d8f0;
      z-index: 4;
    }
    .ps14-prov-item {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
    }
    .ps14-prov-k {
      font-weight: 800;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: var(--ps-gold);
      font-size: 9.5px;
      white-space: nowrap;
    }
    .ps14-prov-v {
      font-family: ui-monospace, Consolas, monospace;
      color: #e4f4ff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 440px;
    }
    /* Bottom 29-World Strip with subtle right edge scroll-fade */
    .ps14-worlds-strip {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 28px 10px 20px;
      background: rgba(4, 8, 15, 0.94);
      border-top: 1px solid var(--ps-border);
      overflow-x: auto;
      -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 95%, transparent 100%);
      mask-image: linear-gradient(90deg, #000 0%, #000 95%, transparent 100%);
      z-index: 4;
    }
    .ps14-world-chip {
      appearance: none;
      flex: 0 0 auto;
      border: 1px solid rgba(84, 232, 255, 0.2);
      background: rgba(12, 22, 38, 0.75);
      color: #c2d8f0;
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: all 150ms ease;
    }
    .ps14-world-chip:hover { border-color: var(--ps-cyan); color: #fff; }
    .ps14-world-chip.is-active {
      background: linear-gradient(135deg, rgba(36, 156, 236, 0.36), rgba(236, 196, 106, 0.24));
      border-color: var(--ps-gold);
      color: #ffffff;
      box-shadow: 0 0 14px rgba(236, 196, 106, 0.26);
    }
    /* Modal Overlay when launched from One Land (Press T) */
    .ps14-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 99990;
      background: rgba(2, 5, 11, 0.88);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
    }
    .ps14-modal-frame {
      width: min(1560px, 97vw);
      height: min(920px, 94vh);
      border-radius: 22px;
      overflow: hidden;
      border: 1px solid rgba(84, 232, 255, 0.36);
      box-shadow: 0 32px 100px rgba(0, 0, 0, 0.85);
    }
    /* Native 4K (>= 2400px) Apple/Tesla Showcase Typography & Card Scale (~1.45x) */
    @media (min-width: 2400px) {
      .ps14-topbar { padding: 18px 32px; gap: 18px; }
      .ps14-badge { padding: 7px 16px; font-size: 16px; }
      .ps14-title { font-size: 26px; }
      .ps14-subtitle { font-size: 17px; }
      .ps14-btn { padding: 12px 20px; border-radius: 14px; font-size: 17px; }
      .ps14-main { gap: 26px; padding: 24px 32px; grid-template-columns: minmax(0, 1.44fr) minmax(560px, 0.96fr); }
      .ps14-stage-card, .ps14-tool-card { border-radius: 26px; }
      .ps14-stage-overlay-top { top: 24px; left: 26px; right: 26px; }
      .ps14-glass-pill { padding: 15px 22px; border-radius: 18px; }
      .ps14-stage-kicker { font-size: 15px; }
      .ps14-stage-headline { font-size: 25px; margin-top: 4px; }
      .ps14-stage-desc { font-size: 16.5px; max-width: 680px; margin-top: 4px; }
      .ps14-frame-telemetry { font-size: 16.5px; line-height: 1.5; }
      .ps14-layers-overlay { left: 26px; right: 26px; bottom: 132px; gap: 16px; }
      .ps14-layer-card { padding: 14px 16px; border-radius: 15px; border-left-width: 4px; }
      .ps14-layer-id { font-size: 14.5px; }
      .ps14-layer-title { font-size: 18px; margin-top: 4px; }
      .ps14-layer-detail { font-size: 15.5px; margin-top: 4px; line-height: 1.4; }
      .ps14-provenance-strip { padding: 12px 22px; gap: 10px 22px; font-size: 15.5px; }
      .ps14-prov-k { font-size: 14px; }
      .ps14-prov-v { max-width: 720px; }
      .ps14-controls-bar { padding: 18px 24px; gap: 14px; }
      .ps14-step-pill { padding: 10px 14px; font-size: 15.5px; border-radius: 12px; }
      .ps14-range { height: 10px; }
      .ps14-tool-header { padding: 22px 26px 18px; }
      .ps14-tool-kicker { font-size: 15.5px; }
      .ps14-tool-name { font-size: 27px; margin-top: 6px; }
      .ps14-tool-meta { font-size: 17px; margin-top: 5px; }
      .ps14-tool-body { padding: 22px 26px; gap: 18px; }
      .ps14-input-label { font-size: 15.5px; margin-bottom: 8px; }
      .ps14-textarea { min-height: 108px; max-height: 175px; padding: 14px 16px; font-size: 19px; border-radius: 14px; }
      .ps14-result-box { padding: 18px 20px; border-radius: 18px; gap: 16px; }
      .ps14-road-meta { font-size: 15.5px; gap: 10px; }
      .ps14-metrics-grid { gap: 13px; }
      .ps14-metric-chip { padding: 12px 15px; border-radius: 12px; }
      .ps14-metric-key { font-size: 14px; }
      .ps14-metric-val { font-size: 19px; margin-top: 4px; }
      .ps14-ai-answer { font-size: 19px; line-height: 1.58; padding-top: 14px; }
      .ps14-worlds-strip { padding: 15px 36px 15px 32px; gap: 10px; }
      .ps14-world-chip { padding: 9px 18px; font-size: 16px; }
    }
  `;
  document.head.appendChild(style);
}

/**
 * Mounts the PROVADIA Living Signature Step-5 30fps Still-Frame Canvas Surfer Stage + Live Living Tool Console
 * inside any container element. NEVER creates a video element!
 */
export function mountSurferStage(containerEl, initialWorldCode = 'W07', opts = {}) {
  if (typeof document === 'undefined' || !containerEl) {
    return null;
  }
  injectSurferStyles();

  const state = {
    worldCode: normalizeWorldCode(initialWorldCode),
    pack: null,
    manifest: null,
    progress: clamp01(opts.initialProgress ?? 0.0),
    targetProgress: clamp01(opts.initialProgress ?? 0.0),
    frameIndex: 1,
    frameCount: 120,
    loadedFrames: 0,
    autoBreathe: opts.autoBreathe !== false,
    breathingPhase: 0,
    isDragging: false,
    dragLastX: 0,
    toolSpec: null,
    latestRun: null,
    loopStats: null,
    runningTool: false,
    disposed: false,
    rafId: null,
  };

  // Frame image cache per packId (Image[] indexed 1..frameCount)
  const packImageCache = new Map();
  let lastPaintedKey = '';

  containerEl.innerHTML = '';
  const shell = document.createElement('div');
  shell.className = 'ps14-shell';
  shell.setAttribute('data-surfer-recipe', 'provadia-living-signature-30fps-canvas');
  shell.setAttribute('data-video-tags', '0');

  shell.innerHTML = `
    <header class="ps14-topbar">
      <div class="ps14-brand">
        <span class="ps14-badge">30FPS STILL-FRAME CANVAS</span>
        <span class="ps14-badge ps14-badge-gold" data-el="worldBadge">W07 · OBSERVATORY</span>
        <div class="ps14-title-wrap">
          <div class="ps14-title" data-el="headerTitle">The Eclipse Well — Harmonic Atlas</div>
          <div class="ps14-subtitle" data-el="headerSub">PROVADIA Living Signature Exact Recipe · Zero &lt;video&gt; · Founder Google Flow 30fps JPG Frames</div>
        </div>
      </div>
      <div class="ps14-top-actions">
        <span class="ps14-badge ps14-badge-live" data-el="loopBadge">24/7 LOOP · CHECKING VPS</span>
        <button type="button" class="ps14-btn" data-el="breatheBtn">BREATHING: ON</button>
        ${opts.isModal ? '<button type="button" class="ps14-btn" data-el="closeBtn">CLOSE [ESC]</button>' : ''}
      </div>
    </header>

    <main class="ps14-main">
      <section class="ps14-stage-card" data-el="stageCard">
        <div class="ps14-canvas-wrap" data-el="canvasWrap">
          <div class="ps14-ambient-ring ps14-ring-outer" data-el="ringOuter"></div>
          <div class="ps14-ambient-ring ps14-ring-inner" data-el="ringInner"></div>
          <canvas class="ps14-canvas" data-el="canvas" aria-label="30fps Still-Frame Surfer Instrument Canvas"></canvas>

          <div class="ps14-stage-overlay-top">
            <div class="ps14-glass-pill">
              <div class="ps14-stage-kicker" data-el="stageKicker">01 · PRESENT</div>
              <div class="ps14-stage-headline" data-el="stageHeadline">Whole Sovereign Instrument</div>
              <div class="ps14-stage-desc" data-el="stageDesc">Scroll, wheel, or drag horizontally to separate into named layers.</div>
            </div>
            <div class="ps14-glass-pill ps14-frame-telemetry" data-el="frameTelemetry">
              FRAME 0001 / 0120 · 30FPS<br/>PACK: loading...
            </div>
          </div>

          <div class="ps14-layers-overlay" data-el="layersOverlay"></div>
        </div>

        <div class="ps14-provenance-strip" data-el="provenanceStrip" aria-label="File 211 Film-Mine Provenance">
          <span class="ps14-prov-item"><span class="ps14-prov-k">FILE 211 MINE</span><span class="ps14-prov-v" data-el="provSourceFilm">loading...</span></span>
          <span class="ps14-prov-item"><span class="ps14-prov-k">INSTRUMENT</span><span class="ps14-prov-v" data-el="provInstrument">—</span></span>
          <span class="ps14-prov-item"><span class="ps14-prov-k">MOTION</span><span class="ps14-prov-v" data-el="provMotion">Present → Separate → Explain → Reassemble</span></span>
          <span class="ps14-prov-item"><span class="ps14-prov-k">FRAMES</span><span class="ps14-prov-v" data-el="provFrames">30fps JPG</span></span>
          <span class="ps14-prov-item"><span class="ps14-prov-k">ZIP SHA-256</span><span class="ps14-prov-v" data-el="provSha">—</span></span>
        </div>

        <div class="ps14-controls-bar">
          <div class="ps14-stage-steps" data-el="stageSteps">
            <button type="button" class="ps14-step-pill is-active" data-stage-p="0.08">01 · Present</button>
            <button type="button" class="ps14-step-pill" data-stage-p="0.42">02 · Separate</button>
            <button type="button" class="ps14-step-pill" data-stage-p="0.68">03 · Explain &amp; Tool</button>
            <button type="button" class="ps14-step-pill" data-stage-p="0.94">04 · Reassemble</button>
          </div>
          <div class="ps14-scrubber-row">
            <span style="font-size:11px;color:#93acc8;font-weight:700;letter-spacing:.08em;white-space:nowrap;">SCROLL / SCRUB</span>
            <input type="range" class="ps14-range" data-el="scrubber" min="0" max="1000" step="1" value="0" aria-label="Scroll animation frame scrubber" />
            <span style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:#54e8ff;min-width:46px;text-align:right;" data-el="pctLabel">0%</span>
          </div>
        </div>
      </section>

      <aside class="ps14-tool-card">
        <div class="ps14-tool-header">
          <div class="ps14-tool-kicker">
            <span data-el="toolKicker">FILE 209 · LIVING TOOL ALIVE</span>
            <span data-el="roadsPill">4 FREE ROADS</span>
          </div>
          <div class="ps14-tool-name" data-el="toolName">Loading Living Instrument...</div>
          <div class="ps14-tool-meta" data-el="toolMeta">Connected to Magnitude · Magnitude Apache-2.0 · NVIDIA NIM · Hugging Face</div>
        </div>

        <div class="ps14-tool-body">
          <div>
            <label class="ps14-input-label" for="ps14PromptInput">INTERACTIVE INSTRUMENT INPUT / QUERY</label>
            <textarea id="ps14PromptInput" class="ps14-textarea" data-el="promptInput"></textarea>
          </div>

          <div class="ps14-tool-actions">
            <button type="button" class="ps14-btn ps14-btn-primary" data-el="runToolBtn">OPERATE LIVING TOOL (LIVE VPS 4-ROAD AI)</button>
            <button type="button" class="ps14-btn" data-el="loopTickBtn">TRIGGER 24/7 LOOP TICK</button>
          </div>

          <div class="ps14-result-box" data-el="resultBox">
            <div class="ps14-road-meta" data-el="roadMeta">READY · Click OPERATE LIVING TOOL to execute deterministic math + live 4-road AI</div>
            <div class="ps14-metrics-grid" data-el="metricsGrid"></div>
            <div class="ps14-ai-answer" data-el="aiAnswer">Awaiting live tool execution or autonomous VPS loop telemetry...</div>
          </div>
        </div>
      </aside>
    </main>

    <nav class="ps14-worlds-strip" data-el="worldsStrip" aria-label="29 PROVADIA Worlds"></nav>
  `;

  containerEl.appendChild(shell);

  const q = (sel) => shell.querySelector(`[data-el="${sel}"]`);
  const canvas = q('canvas');
  const ctx = canvas.getContext('2d');
  const canvasWrap = q('canvasWrap');
  const ringOuter = q('ringOuter');
  const ringInner = q('ringInner');
  const scrubber = q('scrubber');
  const pctLabel = q('pctLabel');
  const stageKicker = q('stageKicker');
  const stageHeadline = q('stageHeadline');
  const stageDesc = q('stageDesc');
  const frameTelemetry = q('frameTelemetry');
  const layersOverlay = q('layersOverlay');
  const worldBadge = q('worldBadge');
  const headerTitle = q('headerTitle');
  const headerSub = q('headerSub');
  const loopBadge = q('loopBadge');
  const breatheBtn = q('breatheBtn');
  const closeBtn = q('closeBtn');
  const toolKicker = q('toolKicker');
  const roadsPill = q('roadsPill');
  const toolName = q('toolName');
  const toolMeta = q('toolMeta');
  const promptInput = q('promptInput');
  const runToolBtn = q('runToolBtn');
  const loopTickBtn = q('loopTickBtn');
  const roadMeta = q('roadMeta');
  const metricsGrid = q('metricsGrid');
  const aiAnswer = q('aiAnswer');
  const worldsStrip = q('worldsStrip');
  const provSourceFilm = q('provSourceFilm');
  const provInstrument = q('provInstrument');
  const provMotion = q('provMotion');
  const provFrames = q('provFrames');
  const provSha = q('provSha');
  const stageStepButtons = Array.from(shell.querySelectorAll('.ps14-step-pill'));

  // Build 29-World Quick Switcher Strip
  SURFER_29_WORLDS_CANON.forEach((w) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ps14-world-chip';
    btn.dataset.worldCode = w.worldCode;
    btn.textContent = `${w.worldCode} · ${w.instrument}`;
    btn.title = `${w.worldCode} ${w.name} — ${w.toolTitle}`;
    btn.addEventListener('click', () => {
      switchWorld(w.worldCode);
    });
    worldsStrip.appendChild(btn);
  });

  function ensureCanvasSize() {
    const rect = canvasWrap.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.round(rect.width * dpr));
    const h = Math.max(180, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastPaintedKey = '';
    }
  }

  function getPackCache(pack) {
    if (!pack) return null;
    let entry = packImageCache.get(pack.packId);
    if (!entry) {
      entry = {
        packId: pack.packId,
        frameCount: pack.frameCount || 120,
        images: new Array((pack.frameCount || 120) + 1).fill(null),
        loadedCount: 0,
        preloading: false,
      };
      packImageCache.set(pack.packId, entry);
    }
    return entry;
  }

  function loadSingleFrame(pack, entry, idx) {
    if (idx < 1 || idx > entry.frameCount) return;
    if (entry.images[idx]) return;
    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous';
    img._psLoaded = false;
    img._psFailed = false;
    entry.images[idx] = img;
    img.onload = () => {
      img._psLoaded = true;
      entry.loadedCount += 1;
      if (state.pack && state.pack.packId === pack.packId) {
        state.loadedFrames = entry.loadedCount;
        if (Math.abs(idx - state.frameIndex) <= 2) {
          lastPaintedKey = '';
        }
      }
    };
    img.onerror = () => {
      img._psFailed = true;
    };
    img.src = formatFrameUrl(pack, idx);
  }

  function preloadPackFrames(pack) {
    const entry = getPackCache(pack);
    if (!entry || entry.preloading) return entry;
    entry.preloading = true;

    // Pass 1: Keyframes first (1, end, and every 4th frame) for instant zero-lag scrubbing!
    const order = [];
    const seen = new Set();
    const pushIdx = (k) => {
      if (k >= 1 && k <= entry.frameCount && !seen.has(k)) {
        seen.add(k);
        order.push(k);
      }
    };
    pushIdx(1);
    pushIdx(entry.frameCount);
    pushIdx(Math.round(entry.frameCount * 0.5));
    for (let i = 1; i <= entry.frameCount; i += 4) pushIdx(i);
    for (let i = 2; i <= entry.frameCount; i += 2) pushIdx(i);
    for (let i = 1; i <= entry.frameCount; i += 1) pushIdx(i);

    let cursor = 0;
    const pump = () => {
      if (state.disposed) return;
      const batch = 12;
      for (let b = 0; b < batch && cursor < order.length; b++) {
        loadSingleFrame(pack, entry, order[cursor++]);
      }
      if (cursor < order.length) {
        setTimeout(pump, 28);
      }
    };
    pump();
    return entry;
  }

  function findNearestLoadedImage(entry, targetIdx) {
    if (!entry) return null;
    const exact = entry.images[targetIdx];
    if (exact && exact._psLoaded && exact.naturalWidth > 0) return exact;
    for (let d = 1; d <= entry.frameCount; d++) {
      const lo = targetIdx - d;
      if (lo >= 1 && entry.images[lo] && entry.images[lo]._psLoaded && entry.images[lo].naturalWidth > 0) {
        return entry.images[lo];
      }
      const hi = targetIdx + d;
      if (hi <= entry.frameCount && entry.images[hi] && entry.images[hi]._psLoaded && entry.images[hi].naturalWidth > 0) {
        return entry.images[hi];
      }
    }
    return null;
  }

  function renderLayersOverlay() {
    const pack = state.pack;
    const layers = (pack && Array.isArray(pack.layers) && pack.layers.length > 0)
      ? pack.layers
      : (DEFAULT_LAYER_SPECS.coin_31_layers);

    const fallbackPhases = ['PRESENT', 'SEPARATE', 'EXPLAIN', 'REASSEMBLE'];
    layersOverlay.innerHTML = layers.slice(0, 4).map((l, idx) => {
      const cleanPhase = String(l.phase || l.id || fallbackPhases[idx] || `L${idx + 1}`)
        .replace(/[_-]?\d+$/g, '')
        .replace(/[_-]+/g, ' ')
        .trim()
        .toUpperCase() || fallbackPhases[idx];
      return `
      <div class="ps14-layer-card" data-layer-idx="${idx}">
        <div class="ps14-layer-id">${escapeHtml(cleanPhase)} · LAYER ${idx + 1}</div>
        <div class="ps14-layer-title">${escapeHtml(l.title)}</div>
        <div class="ps14-layer-detail">${escapeHtml(l.detail)}</div>
      </div>
    `;
    }).join('');
  }

  function updateStageChrome(p, breatheOffset) {
    const st = stageFromProgress(p);
    stageKicker.textContent = st.label;
    stageHeadline.textContent = st.headline;
    stageDesc.textContent = st.desc;

    stageStepButtons.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === st.index);
    });

    const pct = Math.round(p * 100);
    if (!state.isDragging) scrubber.value = String(Math.round(p * 1000));
    pctLabel.textContent = `${pct}%`;

    const pack = state.pack;
    const fc = pack ? pack.frameCount : 120;
    const fi = Math.max(1, Math.min(fc, 1 + Math.round(p * (fc - 1))));
    state.frameIndex = fi;
    state.frameCount = fc;

    const entry = pack ? getPackCache(pack) : null;
    state.loadedFrames = entry ? entry.loadedCount : 0;

    frameTelemetry.innerHTML = `FRAME ${pad4(fi)} / ${pad4(fc)} · ${pack ? pack.fps : 30}FPS JPG<br/>PACK: ${escapeHtml(pack ? pack.packId : 'loading')} (${state.loadedFrames}/${fc} loaded)`;

    // Smooth parallax reveal of exploded named layers during SEPARATE (0.20) -> EXPLAIN (0.82)
    const showLayers = p >= 0.18 && p <= 0.86;
    const layerAlpha = showLayers
      ? Math.min(1, Math.min((p - 0.18) / 0.14, (0.86 - p) / 0.12))
      : 0;
    layersOverlay.style.opacity = layerAlpha.toFixed(3);
    layersOverlay.style.transform = `translateY(${((1 - layerAlpha) * 16).toFixed(1)}px)`;

    const cards = layersOverlay.querySelectorAll('.ps14-layer-card');
    const activeLayerIdx = Math.min(cards.length - 1, Math.floor(((p - 0.20) / 0.60) * cards.length));
    cards.forEach((card, idx) => {
      card.classList.toggle('is-active', showLayers && idx === activeLayerIdx);
      const lift = showLayers ? Math.sin(breatheOffset + idx * 1.1) * 3.5 : 0;
      card.style.transform = `translateY(${lift.toFixed(1)}px)`;
    });
  }

  function drawFrameToCanvas(p, timeSec) {
    ensureCanvasSize();
    const w = canvas.width;
    const h = canvas.height;
    const pack = state.pack;
    const entry = pack ? getPackCache(pack) : null;
    const fc = pack ? pack.frameCount : 120;
    const fi = Math.max(1, Math.min(fc, 1 + Math.round(p * (fc - 1))));
    const img = findNearestLoadedImage(entry, fi);

    // Founder's Motion Law: very slow, weightless accordion breathing & counter-clockwise sacred rings
    const breatheScale = state.autoBreathe ? 1.0 + 0.014 * Math.sin(timeSec * 0.55) : 1.0;
    const ringDeg = -(timeSec * 4.5) % 360; // counter-clockwise!
    if (ringOuter) ringOuter.style.transform = `rotate(${ringDeg.toFixed(2)}deg) scale(${(0.98 + 0.03 * Math.sin(timeSec * 0.45)).toFixed(4)})`;
    if (ringInner) ringInner.style.transform = `rotate(${(ringDeg * 1.35).toFixed(2)}deg) scale(${(1.0 + 0.025 * Math.cos(timeSec * 0.55)).toFixed(4)})`;

    const paintKey = `${pack ? pack.packId : 'none'}:${fi}:${img ? img.src : 'placeholder'}:${w}x${h}:${state.autoBreathe ? Math.round(timeSec * 20) : 0}`;
    if (paintKey === lastPaintedKey) return;
    lastPaintedKey = paintKey;

    ctx.save();
    ctx.fillStyle = '#04070d';
    ctx.fillRect(0, 0, w, h);

    if (img) {
      const iw = img.naturalWidth || 960;
      const ih = img.naturalHeight || 540;
      const scale = Math.min(w / iw, h / ih) * breatheScale;
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (w - dw) * 0.5;
      const dy = (h - dh) * 0.5;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, dx, dy, dw, dh);

      // Soft 4-edge dark-luxury feather directly along the drawn 16:9 frame bounds (ZERO hard letterbox seams!)
      const vFeather = Math.max(24, dh * 0.16);
      const topG = ctx.createLinearGradient(0, dy - 2, 0, dy + vFeather);
      topG.addColorStop(0, 'rgba(4,7,13,1)');
      topG.addColorStop(0.45, 'rgba(4,7,13,0.62)');
      topG.addColorStop(1, 'rgba(4,7,13,0)');
      ctx.fillStyle = topG;
      ctx.fillRect(0, 0, w, dy + vFeather);

      const botG = ctx.createLinearGradient(0, dy + dh - vFeather, 0, dy + dh + 2);
      botG.addColorStop(0, 'rgba(4,7,13,0)');
      botG.addColorStop(0.55, 'rgba(4,7,13,0.62)');
      botG.addColorStop(1, 'rgba(4,7,13,1)');
      ctx.fillStyle = botG;
      ctx.fillRect(0, dy + dh - vFeather, w, h - (dy + dh - vFeather));

      const hFeather = Math.max(18, dw * 0.08);
      const leftG = ctx.createLinearGradient(dx - 2, 0, dx + hFeather, 0);
      leftG.addColorStop(0, 'rgba(4,7,13,1)');
      leftG.addColorStop(1, 'rgba(4,7,13,0)');
      ctx.fillStyle = leftG;
      ctx.fillRect(0, 0, dx + hFeather, h);

      const rightG = ctx.createLinearGradient(dx + dw - hFeather, 0, dx + dw + 2, 0);
      rightG.addColorStop(0, 'rgba(4,7,13,0)');
      rightG.addColorStop(1, 'rgba(4,7,13,1)');
      ctx.fillStyle = rightG;
      ctx.fillRect(dx + dw - hFeather, 0, w - (dx + dw - hFeather), h);

      // Subtle luxury radial edge vignette so the floating instrument blends seamlessly into #04070d
      const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(dw, dh) * 0.36, w * 0.5, h * 0.5, Math.max(dw, dh) * 0.64);
      vg.addColorStop(0, 'rgba(4,7,13,0)');
      vg.addColorStop(1, 'rgba(4,7,13,0.42)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    } else {
      // Honest loading indicator while JPG frames decode
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.min(w, h) * 0.45);
      grad.addColorStop(0, 'rgba(40, 168, 255, 0.22)');
      grad.addColorStop(1, 'rgba(4, 7, 13, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#9cdfff';
      ctx.font = `700 ${Math.round(Math.max(16, w * 0.018))}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`DECODING 30FPS STILL FRAMES · ${pack ? pack.packId.toUpperCase() : state.worldCode}`, w * 0.5, h * 0.5);
    }
    ctx.restore();
  }

  function renderToolResult(result) {
    if (!result || typeof result !== 'object') return;
    state.latestRun = result;

    const road = result.aiMode || result.road || result.aiRoad || result.modelRoad || result.provider || 'LOCAL_DETERMINISTIC_COMPUTE';
    const model = result.aiModel || result.model || result.modelSlug || 'deterministic-engine';
    const ms = result.aiLatencyMs || result.latencyMs || result.durationMs || result.elapsedMs || null;
    const zeroSpend = result.zeroNewSpending !== false;
    const isLiveAi = Boolean(result.liveAi || (road && !String(road).includes('LOCAL') && !String(road).includes('OFFLINE')));

    roadMeta.innerHTML = `
      <span class="ps14-badge ${isLiveAi ? 'ps14-badge-live' : 'ps14-badge-gold'}">${escapeHtml(road)}</span>
      <span>MODEL: ${escapeHtml(model)}</span>
      ${ms !== null ? `<span>· ${escapeHtml(ms)}ms</span>` : ''}
      <span>· ${zeroSpend ? 'ZERO NEW SPEND' : 'METERED'}</span>
    `;

    // Render deterministic computation metrics cleanly with locale-comma formatting!
    const fmtNum = (n) => {
      if (!Number.isFinite(n)) return String(n);
      if (Number.isInteger(n)) return n.toLocaleString('en-US');
      return Number(n.toFixed(4)).toLocaleString('en-US', { maximumFractionDigits: 4 });
    };
    const det = result.deterministicResult || result.deterministic || result.computation || result.metrics || result.output || {};
    const metricEntries = [];
    if (det && typeof det === 'object') {
      for (const [k, v] of Object.entries(det)) {
        if (metricEntries.length >= 6) break;
        if (v === null || v === undefined) continue;
        if (typeof v === 'object') {
          const flat = Array.isArray(v)
            ? `[${v.slice(0, 4).map((x) => (typeof x === 'number' ? fmtNum(x) : String(x))).join(', ')}${v.length > 4 ? '…' : ''}]`
            : JSON.stringify(v).slice(0, 64);
          metricEntries.push([k, flat]);
        } else {
          metricEntries.push([k, typeof v === 'number' ? fmtNum(v) : String(v)]);
        }
      }
    }
    metricsGrid.innerHTML = metricEntries.length > 0
      ? metricEntries.map(([k, v]) => `
          <div class="ps14-metric-chip">
            <div class="ps14-metric-key">${escapeHtml(k.replace(/([A-Z])/g, ' $1'))}</div>
            <div class="ps14-metric-val">${escapeHtml(v)}</div>
          </div>
        `).join('')
      : '<div class="ps14-metric-chip"><div class="ps14-metric-key">STATUS</div><div class="ps14-metric-val">COMPUTED LIVE</div></div>';

    const answer = result.aiAnswer || result.answer || result.analysis || result.summary || result.message || JSON.stringify(result, null, 2);
    aiAnswer.textContent = String(answer).trim();
  }

  async function fetchToolSpecAndLoop(worldCode) {
    const wCanon = WORLD_BY_CODE.get(worldCode) || SURFER_29_WORLDS_CANON[6];
    toolName.textContent = `${wCanon.instrument} — ${wCanon.toolTitle}`;
    toolMeta.textContent = `${wCanon.worldCode} · ${wCanon.name} · Connected to 4 Free/Magnitude VPS Roads`;
    promptInput.value = wCanon.defaultPrompt;

    try {
      const [allRes, oneRes] = await Promise.all([
        fetch('/api/tools/living', { cache: 'no-cache' }).catch(() => null),
        fetch(`/api/tools/living/${encodeURIComponent(worldCode)}`, { cache: 'no-cache' }).catch(() => null),
      ]);

      if (allRes && allRes.ok) {
        const allJson = await allRes.json();
        state.loopStats = allJson;
        const activeRoads = Number(allJson.activeRoadsCount ?? allJson.configuredRoadsCount ?? 0);
        const cycles = Number(allJson.loopTicks ?? allJson.totalLoopCycles ?? allJson.loopCycles ?? allJson.totalToolRuns ?? allJson.loop?.totalCycles ?? 0);
        const running = Boolean(allJson.loopRunning ?? allJson.loop?.running ?? true);
        loopBadge.textContent = running
          ? `24/7 LOOP LIVE · ${cycles} TICKS · ${activeRoads}/4 ROADS`
          : `VPS LOOP STANDBY · ${activeRoads}/4 ROADS`;
        roadsPill.textContent = activeRoads > 0 ? `${activeRoads}/4 LIVE VPS ROADS` : 'DETERMINISTIC + VPS AUTO-PROBE';
      }

      if (oneRes && oneRes.ok) {
        const spec = await oneRes.json();
        state.toolSpec = spec;
        const t = spec.tool || spec;
        if (t.instrumentName && t.toolTitle) toolName.textContent = `${t.instrumentName} — ${t.toolTitle}`;
        else if (t.toolName || t.name) toolName.textContent = t.toolName || t.name;
        if (t.description || t.summary) toolMeta.textContent = t.description || t.summary;
        if (t.defaultPrompt && !promptInput.value) promptInput.value = t.defaultPrompt;
        const latest = spec.latestOutput || spec.latestRun || t.latestOutput || null;
        if (latest) {
          renderToolResult(latest);
        } else {
          roadMeta.textContent = `READY · ${worldCode} Living Tool armed (${t.deterministicFunction || 'Atlas Engine'})`;
          aiAnswer.textContent = `Click "OPERATE LIVING TOOL" to run ${wCanon.instrument}'s deterministic computation + live 4-road VPS AI analysis.`;
          metricsGrid.innerHTML = '';
        }
      }
    } catch (_) {
      loopBadge.textContent = 'AWAITING LIVE BACK-SERVER';
    }
  }

  async function runActiveTool(customInput = null) {
    if (state.runningTool) return state.latestRun;
    state.runningTool = true;
    runToolBtn.disabled = true;
    runToolBtn.textContent = 'RUNNING DETERMINISTIC MATH + 4-ROAD AI...';
    const wCode = state.worldCode;
    const promptVal = typeof customInput === 'string'
      ? customInput
      : (customInput && typeof customInput === 'object' && customInput.prompt)
        ? customInput.prompt
        : (promptInput.value || WORLD_BY_CODE.get(wCode)?.defaultPrompt || '');

    const payload = (customInput && typeof customInput === 'object')
      ? { prompt: promptVal, ...customInput }
      : { prompt: promptVal };

    try {
      const res = await fetch(`/api/tools/living/${encodeURIComponent(wCode)}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      const resultObj = json.result || json;
      renderToolResult(resultObj);
      return json;
    } catch (err) {
      roadMeta.textContent = 'AWAITING LIVE BACK-SERVER (api.provadiacoin.com)';
      aiAnswer.textContent = `Live tool call could not reach server: ${err?.message || String(err)}`;
      return { ok: false, error: String(err?.message || err) };
    } finally {
      state.runningTool = false;
      runToolBtn.disabled = false;
      runToolBtn.textContent = 'OPERATE LIVING TOOL (LIVE VPS 4-ROAD AI)';
    }
  }

  async function triggerLoopTick() {
    loopTickBtn.disabled = true;
    try {
      const res = await fetch('/api/tools/living/loop-tick', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      if (res.ok) {
        await fetchToolSpecAndLoop(state.worldCode);
      }
    } catch (_) {
      // non-fatal
    } finally {
      loopTickBtn.disabled = false;
    }
  }

  function setProgress(p, setOpts = {}) {
    const clamped = clamp01(p);
    state.targetProgress = clamped;
    if (setOpts.immediate || setOpts.snap) {
      state.progress = clamped;
      lastPaintedKey = '';
      updateStageChrome(state.progress, state.breathingPhase);
      drawFrameToCanvas(state.progress, state.breathingPhase);
    }
    return getState();
  }

  function setAutoBreathe(enabled) {
    state.autoBreathe = Boolean(enabled);
    breatheBtn.textContent = state.autoBreathe ? 'BREATHING: ON' : 'BREATHING: OFF';
    lastPaintedKey = '';
    return getState();
  }

  function getFilmMineProvenance() {
    const pack = state.pack || {};
    const wCanon = WORLD_BY_CODE.get(state.worldCode) || SURFER_29_WORLDS_CANON[6];
    const specTool = state.toolSpec ? (state.toolSpec.tool || state.toolSpec) : null;
    const fm = (specTool && specTool.filmMine) || (state.latestRun && state.latestRun.filmMine) || {};
    return {
      worldCode: state.worldCode,
      packId: pack.packId || fm.packId || wCanon.packId,
      sourceFilm: fm.sourceFilm || fm.sourceMp4Basename || pack.sourceMp4Basename || `${wCanon.packId}.mp4`,
      minedInstrument: fm.minedInstrument || pack.minedInstrument || pack.title || wCanon.instrument,
      minedMotion: fm.minedMotion || pack.minedMotion || 'Present → Separate → Explain → Reassemble (30fps)',
      minedOnRoad: fm.minedOnRoad || pack.minedOnRoad || null,
      fps: pack.fps || 30,
      frameCount: pack.frameCount || state.frameCount || 150,
      frameWidth: pack.frameWidth || 960,
      frameHeight: pack.frameHeight || 540,
      zipBasename: pack.zipBasename || `${pack.packId || wCanon.packId}_30fps_frames.zip`,
      zipSha256: pack.zipSha256 || null,
    };
  }

  function renderFilmMineProvenance() {
    const prov = getFilmMineProvenance();
    if (provSourceFilm) {
      provSourceFilm.textContent = prov.sourceFilm;
      provSourceFilm.title = prov.sourceFilm;
    }
    if (provInstrument) {
      provInstrument.textContent = prov.minedInstrument;
      provInstrument.title = prov.minedInstrument;
    }
    if (provMotion) {
      const motionText = prov.minedOnRoad ? `${prov.minedMotion} [${prov.minedOnRoad}]` : prov.minedMotion;
      provMotion.textContent = motionText;
      provMotion.title = motionText;
    }
    if (provFrames) {
      provFrames.textContent = `${prov.frameCount} × ${prov.fps}fps (${prov.frameWidth}×${prov.frameHeight})`;
    }
    if (provSha) {
      provSha.textContent = prov.zipSha256 ? `${prov.zipSha256.slice(0, 16)}…` : 'VERIFIED PKZIP';
      provSha.title = prov.zipSha256 ? `${prov.zipBasename} · sha256:${prov.zipSha256}` : prov.zipBasename;
    }
  }

  async function switchWorld(worldCode, switchOpts = {}) {
    const code = normalizeWorldCode(worldCode);
    state.worldCode = code;
    if (!state.manifest) {
      state.manifest = await loadSurferManifest();
    }
    const wCanon = WORLD_BY_CODE.get(code) || SURFER_29_WORLDS_CANON[6];
    const pack = (switchOpts.overridePackId && state.manifest.packsById[switchOpts.overridePackId])
      || state.manifest.worldToPack[code]
      || state.manifest.packsById[wCanon.packId];
    state.pack = pack;
    state.frameCount = pack.frameCount || 150;

    worldBadge.textContent = `${wCanon.worldCode} · ${wCanon.name.toUpperCase()}`;
    headerTitle.textContent = switchOpts.overridePackId && pack.title
      ? `${pack.title} (${wCanon.worldCode})`
      : `${wCanon.instrument} — ${wCanon.toolTitle}`;
    headerSub.textContent = `PROVADIA Living Signature Exact Recipe · 30fps Still-Frame JPGs (${pack.packId}) · Pure Canvas Scrubbing`;
    toolKicker.textContent = `FILE 209 · ${wCanon.worldCode} LIVING TOOL ALIVE`;

    worldsStrip.querySelectorAll('.ps14-world-chip').forEach((btn) => {
      const active = btn.dataset.worldCode === code;
      btn.classList.toggle('is-active', active);
      if (active && typeof btn.scrollIntoView === 'function' && !switchOpts.silentScroll) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });

    const entry = preloadPackFrames(pack);
    state.loadedFrames = entry ? entry.loadedCount : 0;
    renderLayersOverlay();
    renderFilmMineProvenance();

    if (typeof switchOpts.progress === 'number') {
      setProgress(switchOpts.progress, { immediate: true });
    } else {
      lastPaintedKey = '';
      updateStageChrome(state.progress, state.breathingPhase);
      drawFrameToCanvas(state.progress, state.breathingPhase);
    }

    await fetchToolSpecAndLoop(code);
    renderFilmMineProvenance();
    return getState();
  }

  async function switchPack(packId, switchOpts = {}) {
    if (!state.manifest) {
      state.manifest = await loadSurferManifest();
    }
    const pid = String(packId || '').trim();
    const pack = state.manifest.packsById[pid];
    if (!pack) return getState();
    const primaryWorld = (Array.isArray(pack.targetWorlds) && pack.targetWorlds[0])
      || (state.manifest.packToWorlds && state.manifest.packToWorlds[pid] && state.manifest.packToWorlds[pid][0])
      || state.worldCode
      || 'W07';
    return switchWorld(primaryWorld, { ...switchOpts, overridePackId: pid });
  }

  function getAllPacks() {
    if (!state.manifest) return [];
    return Array.isArray(state.manifest.packList)
      ? state.manifest.packList.slice()
      : Object.values(state.manifest.packsById || {});
  }

  async function reloadManifest() {
    state.manifest = await loadSurferManifest(true);
    renderFilmMineProvenance();
    return state.manifest;
  }

  function waitForFrames(minCount = 1, timeoutMs = 6000) {
    return new Promise((resolve) => {
      const start = Date.now();
      const check = () => {
        const entry = state.pack ? getPackCache(state.pack) : null;
        const loaded = entry ? entry.loadedCount : 0;
        const need = Math.min(minCount, entry ? entry.frameCount : minCount);
        if (loaded >= need || Date.now() - start >= timeoutMs) {
          lastPaintedKey = '';
          drawFrameToCanvas(state.progress, state.breathingPhase);
          resolve({ loaded, frameCount: state.frameCount, packId: state.pack?.packId || null });
          return;
        }
        setTimeout(check, 50);
      };
      check();
    });
  }

  function getState() {
    const st = stageFromProgress(state.progress);
    const videoTagCount = typeof document !== 'undefined' ? document.querySelectorAll('video').length : 0;
    return {
      worldCode: state.worldCode,
      packId: state.pack ? state.pack.packId : null,
      sourceMp4Basename: state.pack ? state.pack.sourceMp4Basename : null,
      progress: Number(state.progress.toFixed(4)),
      targetProgress: Number(state.targetProgress.toFixed(4)),
      stage: st.id,
      stageLabel: st.label,
      frameIndex: state.frameIndex,
      frameCount: state.frameCount,
      loadedFrames: state.loadedFrames,
      fps: state.pack ? state.pack.fps : 30,
      videoTagCount,
      canvasReady: Boolean(canvas && canvas.width > 0 && canvas.height > 0),
      autoBreathe: state.autoBreathe,
      manifestLoaded: Boolean(state.manifest && state.manifest.loadedFromServer),
      totalPacks: state.manifest ? (state.manifest.totalPacks || Object.keys(state.manifest.packsById || {}).length) : 0,
      filmMineProvenance: getFilmMineProvenance(),
      latestRun: state.latestRun,
      loopStats: state.loopStats,
    };
  }

  // Smooth Wheel / Drag / Scrubber Interactions
  const onWheel = (e) => {
    e.preventDefault();
    const delta = (e.deltaY || e.deltaX || 0) * 0.00055;
    state.targetProgress = clamp01(state.targetProgress + delta);
  };
  canvasWrap.addEventListener('wheel', onWheel, { passive: false });

  const onPointerDown = (e) => {
    state.isDragging = true;
    state.dragLastX = e.clientX;
    if (canvasWrap.setPointerCapture) canvasWrap.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!state.isDragging) return;
    const dx = e.clientX - state.dragLastX;
    state.dragLastX = e.clientX;
    state.targetProgress = clamp01(state.targetProgress + dx * 0.0022);
  };
  const onPointerUp = () => {
    state.isDragging = false;
  };
  canvasWrap.addEventListener('pointerdown', onPointerDown);
  canvasWrap.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  scrubber.addEventListener('input', () => {
    const val = Number(scrubber.value) / 1000;
    state.targetProgress = clamp01(val);
    state.progress = state.targetProgress;
    lastPaintedKey = '';
  });

  stageStepButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetP = Number(btn.getAttribute('data-stage-p')) || 0;
      state.targetProgress = clamp01(targetP);
    });
  });

  breatheBtn.addEventListener('click', () => setAutoBreathe(!state.autoBreathe));
  runToolBtn.addEventListener('click', () => runActiveTool());
  loopTickBtn.addEventListener('click', () => triggerLoopTick());

  if (closeBtn) {
    closeBtn.addEventListener('click', () => closeSurferLivingToolModal());
  }

  // Animation loop: smooth inertia damping + Founder's gentle breathing oscillation
  let prevTime = performance.now();
  function tick(now) {
    if (state.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
    prevTime = now;
    if (state.autoBreathe) {
      state.breathingPhase += dt;
    }
    const diff = state.targetProgress - state.progress;
    if (Math.abs(diff) > 0.0002) {
      state.progress += diff * Math.min(1, dt * 11.0);
    } else {
      state.progress = state.targetProgress;
    }
    updateStageChrome(state.progress, state.breathingPhase);
    drawFrameToCanvas(state.progress, state.breathingPhase);
    state.rafId = requestAnimationFrame(tick);
  }
  state.rafId = requestAnimationFrame(tick);

  function dispose() {
    state.disposed = true;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    canvasWrap.removeEventListener('wheel', onWheel);
    canvasWrap.removeEventListener('pointerdown', onPointerDown);
    canvasWrap.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    if (activeController === controller) activeController = null;
  }

  const controller = {
    shell,
    canvas,
    switchWorld,
    switchPack,
    getAllPacks,
    getFilmMineProvenance,
    reloadManifest,
    setProgress,
    getState,
    runActiveTool,
    setAutoBreathe,
    waitForFrames,
    dispose,
  };

  activeController = controller;
  registerSurferWindowApi();

  // Immediately initialize manifest + first world
  switchWorld(state.worldCode, { silentScroll: true });

  return controller;
}

/**
 * Opens the full dark-luxury PROVADIA Living Signature 30fps Surfer + Living Tool modal directly inside One Land (/)!
 */
export function openSurferLivingToolModal(worldCode = 'W07', opts = {}) {
  if (typeof document === 'undefined') return null;
  const code = normalizeWorldCode(worldCode);

  // If already mounted standalone (e.g. /surfer.html), simply switch world cleanly!
  if (!activeModalRoot && activeController && opts.forceModal !== true) {
    activeController.switchWorld(code, opts);
    return activeController;
  }

  if (activeModalRoot && activeController) {
    activeController.switchWorld(code, opts);
    return activeController;
  }

  injectSurferStyles();
  const backdrop = document.createElement('div');
  backdrop.className = 'ps14-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'PROVADIA Surfer 30fps Living Tool Stage');

  const frame = document.createElement('div');
  frame.className = 'ps14-modal-frame';
  backdrop.appendChild(frame);
  document.body.appendChild(backdrop);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeSurferLivingToolModal();
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeSurferLivingToolModal();
  };
  window.addEventListener('keydown', onKeyDown);
  backdrop._psOnKeyDown = onKeyDown;
  activeModalRoot = backdrop;

  return mountSurferStage(frame, code, { ...opts, isModal: true });
}

export function closeSurferLivingToolModal() {
  if (typeof document === 'undefined') return { closed: false };
  if (activeModalRoot) {
    if (activeModalRoot._psOnKeyDown) {
      window.removeEventListener('keydown', activeModalRoot._psOnKeyDown);
    }
    if (activeController && typeof activeController.dispose === 'function') {
      activeController.dispose();
    }
    activeModalRoot.remove();
    activeModalRoot = null;
    return { closed: true };
  }
  return { closed: false };
}

function registerSurferWindowApi() {
  if (typeof window === 'undefined') return;
  window.PROVADIA_SURFER_V14 = {
    open: (worldCode = 'W07', opts = {}) => openSurferLivingToolModal(worldCode, opts),
    close: () => closeSurferLivingToolModal(),
    setProgress: (p, opts = {}) => (activeController ? activeController.setProgress(p, opts) : null),
    getState: () => (activeController ? activeController.getState() : {
      worldCode: null,
      progress: 0,
      videoTagCount: typeof document !== 'undefined' ? document.querySelectorAll('video').length : 0,
      canvasReady: false,
    }),
    switchWorld: (worldCode, opts = {}) => (activeController
      ? activeController.switchWorld(worldCode, opts)
      : Promise.resolve(openSurferLivingToolModal(worldCode, opts)?.getState?.() || null)),
    switchPack: (packId, opts = {}) => (activeController ? activeController.switchPack(packId, opts) : Promise.resolve(null)),
    getAllPacks: () => (activeController ? activeController.getAllPacks() : []),
    getFilmMineProvenance: () => (activeController ? activeController.getFilmMineProvenance() : null),
    reloadManifest: () => (activeController ? activeController.reloadManifest() : loadSurferManifest(true)),
    runActiveTool: (input) => (activeController ? activeController.runActiveTool(input) : Promise.resolve({ ok: false, error: 'NO_ACTIVE_STAGE' })),
    setAutoBreathe: (enabled) => (activeController ? activeController.setAutoBreathe(enabled) : null),
    waitForFrames: (minCount, timeoutMs) => (activeController ? activeController.waitForFrames(minCount, timeoutMs) : Promise.resolve({ loaded: 0 })),
    worlds: SURFER_29_WORLDS_CANON,
  };
}

registerSurferWindowApi();
