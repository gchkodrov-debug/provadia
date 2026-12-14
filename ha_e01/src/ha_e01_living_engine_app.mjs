import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildKnownScientificFixtures,
  analyzeSignalDeterministic,
  compareResonanceAnalyses,
  runEducationalOscillatorSimulation,
  runScientificCoreQualification,
} from './harmonic_atlas_scientific_engine.mjs';
import {
  HarmonicAtlasAiAwakening,
  QUALIFIED_AI_PROVIDER_MODES,
  RANKED_ADDITIONAL_AI_INVENTIONS,
} from './harmonic_atlas_ai_awakening.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PKG_ROOT = path.resolve(__dirname, '..');
export const RELEASE_VERSION = '11.4.0-rc2';
export const RELEASE_ID = 'PROVADIA_HARMONIC_ATLAS_HA_E01_v11_4_0_rc2';

export const LIVING_SIGNATURE_CHAPTERS = Object.freeze([
  {
    id: 'ch1', p0: 0.00, p1: 0.20, phase: 'I · CAM-LOCK RELEASE & AWAKEN',
    title: 'Rotary Brass Cam-Lock Pawls & Oblate Pewter-Bronze Carapace',
    assembly: 'Sub01_Carapace_Left',
    bullets: [
      '<strong>What it is:</strong> 4 genuine rotary brass cam-lock pawls (0°→44°) securing an 8-tier AI reference-conditioned oxidized pewter-bronze carapace.',
      '<strong>What it does:</strong> Physically unlatches before armor separation and directly controls FFT acquisition windowing (Hann / Blackman-Harris / Rect).',
      '<strong>Nested parts:</strong> 4 rotary cam-lock pawls, 8 cascading bronze armor lames, dual wishbone linkages with brass knuckle pins.',
    ],
  },
  {
    id: 'ch2', p0: 0.20, p1: 0.56, phase: 'II · CASCADING ARTICULATION & PYLONS',
    title: '3 Telescoping Crown Support Pylons & Tooth-Coupled 44-Gear Cathedral',
    assembly: 'Sub04_Horological_Clockwork_Well',
    bullets: [
      '<strong>What it is:</strong> 3 physically supported multi-stage bronze/steel crown pylons (ZERO floating crown) + exact tooth-ratio coupled involute gears.',
      '<strong>What it does:</strong> Separates dominant spectral peak from G022-02 validated fundamental and drives coupled gear velocity from measured acoustics.',
      '<strong>Nested parts:</strong> 36T sun (+1.0×), 22T planets (-1.636×), 96T ring (-0.375×), 54T deep wheel (+0.667×), 16T/10T micro-trains, warm internal chamber illumination.',
    ],
  },
  {
    id: 'ch3', p0: 0.56, p1: 0.86, phase: 'III · CRYSTALLINE BLOOM & LIVING ENGINE',
    title: 'State-Driven Living Animation Engine, Sapphire Core & Silk Wave Field',
    assembly: 'Sub06_Telescoping_Core_And_Gimbals',
    bullets: [
      '<strong>What it is:</strong> Reusable civilization-wide mass-spring-damper Living Animation Engine elevating translucent sapphire crystal & silk FFT ribbons.',
      '<strong>What it does:</strong> Interruptible & reversible at any instant; drives dynamic internal lighting, measured FFT wave ribbons & labeled RK4 simulations.',
      '<strong>Nested parts:</strong> 4 emitter talons, 3 telescoping sleeves, 3 watchmaker filigree gimbals, translucent crystal lens, inner plasma heart.',
    ],
  },
  {
    id: 'ch4', p0: 0.86, p1: 1.01, phase: 'IV · REVERSIBLE LOCK & SOLNIK INSIDE',
    title: 'Damped Equilibrium Lock & Solnik MCR-0150 State Telemetry',
    assembly: 'Sub07_Solnik_Oculus_Medallion',
    bullets: [
      '<strong>What it is:</strong> Smooth reversible damping restoring sealed bronze symmetry with refined architectural Solnik MCR-0150 sapphire crest.',
      '<strong>What it does:</strong> Preserves offline-safe Solnik guidance, separate Cinema Sound vs. optional Scientific Sonification, and 100% LOD identity parity.',
      '<strong>Nested parts:</strong> Solnik sapphire crest, separate audio buses (zero constant drone), deterministic SHA-256 verification digest.',
    ],
  },
]);

export function buildSolnikReply({ analysis, comparison, simulation, userQuery = '', activeAssembly = 'HA_E01_Master_Root' }) {
  const m = analysis.measuredMetrics;
  const q = String(userQuery || '').toLowerCase();
  const warn = analysis.qualityWarnings.length
    ? `Notices: ${analysis.qualityWarnings.map((w) => (typeof w === 'string' ? w : (w.message || w.code))).join('; ')}.`
    : 'Signal quality clean (zero clipping, zero NaN).';

  const fundTxt = m.validatedFundamentalHz !== null && m.validatedFundamentalHz !== undefined
    ? `${Number(m.validatedFundamentalHz).toFixed(2)} Hz (${m.dominantMatchesFundamental ? 'matches dominant peak' : 'G022-02: distinct from dominant overtone'})`
    : `N/A (${m.signalPeriodicity})`;
  const thdTxt = m.fundamentalRelativeThdPct !== null && m.fundamentalRelativeThdPct !== undefined
    ? `${Number(m.fundamentalRelativeThdPct).toFixed(2)}% [${m.thdStatus}]`
    : `N/A [${m.thdStatus}]`;

  let text = '';
  if (q.includes('sim') || q.includes('oscillat')) {
    text = simulation
      ? `[EXPLICITLY LABELED SIMULATION — NOT PHYSICAL MEASUREMENT] RK4 Damped Oscillator: natural fn=${Number(simulation.analyticalNaturalFreqHz).toFixed(3)} Hz, damped fd=${Number(simulation.analyticalDampedFreqHz).toFixed(3)} Hz, zeta=${Number(simulation.dampingRatioZeta).toFixed(4)} (${simulation.regime}).`
      : 'Click the Telescoping Core (Sub06) or Run Sim to execute the explicitly labeled RK4 educational oscillator simulation.';
  } else if (q.includes('compare') || q.includes('motor') || q.includes('talon')) {
    const td = comparison && comparison.thdDeltaPct !== null ? `${comparison.thdDeltaPct >= 0 ? '+' : ''}${Number(comparison.thdDeltaPct).toFixed(2)}%` : 'N/A';
    text = comparison
      ? `[COMPARATIVE RESONANCE ATLAS] ${comparison.baselineId} -> ${comparison.currentId}: cosine=${Number(comparison.cosineSimilarity).toFixed(4)}, Δdominant=${Number(comparison.f0DeltaHz).toFixed(2)} Hz, ΔTHD=${td}, Δcentroid=${Number(comparison.centroidDeltaHz).toFixed(1)} Hz. Informational only — not structural certification.`
      : 'Click the Emitter Talons (Sub05) to compare Baseline vs. Shifted bench resonance.';
  } else {
    text = `[HA-E01 Living Master · ${activeAssembly}] Dominant peak: ${Number(m.dominantFrequencyHz).toFixed(2)} Hz (±${Number(m.dominantUncertaintyHz || 0).toFixed(2)} Hz); Validated fundamental: ${fundTxt}; Fundamental-relative THD: ${thdTxt}; Dominant-relative multiples tracked: ${(analysis.dominantRelativeHarmonicRatios || []).length}. ${warn} SHA-256: ${analysis.deterministicDigestSha256.slice(0, 16)}…`;
  }
  return {
    speaker: 'Solnik (MCR-0150 Canonical Resident Guide — Offline Mode)',
    editionId: 'HA-E01',
    hostedBrainUntouched: true,
    noCommercialRigLeak: true,
    offlineZeroKeyActive: true,
    response: text,
  };
}

export function generateLivingMasterHtml({ outDir, masterAudit, skeleton, tracks }) {
  fs.mkdirSync(outDir, { recursive: true });
  const chaptersJson = JSON.stringify(LIVING_SIGNATURE_CHAPTERS);
  const auditJson = JSON.stringify(masterAudit || {});
  const skeletonJson = JSON.stringify(skeleton || {});
  const tracksMetaJson = JSON.stringify(tracks ? { frameCount: tracks.frameCount, camera: tracks.camera } : { frameCount: 60, camera: { verticalFovDeg: 25.3608, positionThree: [0, 4.45, 8.25], targetThree: [0, 0.22, 0] } });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>PROVADIA Harmonic Atlas — HA-E01 The Living Master Instrument (v${RELEASE_VERSION})</title>
<style>
  :root {
    --bg: #040608; --gold: #e4bc72; --cyan: #58e4ff; --ink: #eef4f8;
    --muted: rgba(210, 224, 236, 0.72); --glass: rgba(5, 9, 14, 0.78);
    --border: rgba(228, 188, 114, 0.30);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%; overflow: hidden; background: var(--bg); color: var(--ink);
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; user-select: none;
  }
  #stage { position: fixed; inset: 0; width: 100vw; height: 100vh; overflow: hidden; background: #040608; }
  #gl-canvas, #frame-canvas {
    position: absolute; inset: 0; width: 100%; height: 100%; display: block;
    transition: opacity 0.28s ease;
  }
  #gl-canvas { cursor: grab; touch-action: none; z-index: 2; }
  #gl-canvas:active { cursor: grabbing; }
  #frame-canvas { z-index: 4; cursor: ns-resize; }
  #frame-canvas.hidden-mode { opacity: 0; pointer-events: none; }
  #callout-svg { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 6; }

  header.topbar {
    position: fixed; top: 12px; left: 16px; right: 16px; z-index: 16;
    display: flex; align-items: center; justify-content: space-between; gap: 10px; pointer-events: none;
  }
  .brand-pill {
    pointer-events: auto; display: flex; align-items: center; gap: 10px; padding: 7px 13px;
    background: rgba(5, 9, 14, 0.76); border: 1px solid var(--border); backdrop-filter: blur(10px);
  }
  .brand-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--cyan); box-shadow: 0 0 10px var(--cyan); }
  .brand-title { font-size: 11px; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; color: var(--gold); }
  .brand-sub { font-size: 9.5px; letter-spacing: 0.10em; color: var(--muted); }
  .top-actions { pointer-events: auto; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
  .mode-switch { display: inline-flex; border: 1px solid rgba(228,188,114,0.48); background: rgba(5,9,14,0.84); }
  .mode-pill {
    background: transparent; border: none; color: var(--muted); padding: 6px 10px;
    font-size: 9.5px; letter-spacing: 0.12em; text-transform: uppercase; cursor: pointer;
  }
  .mode-pill.active { background: rgba(228,188,114,0.22); color: var(--gold); }
  .mode-pill.active.cyan { background: rgba(88,228,255,0.22); color: var(--cyan); }
  .btn {
    background: rgba(6,10,15,0.78); border: 1px solid rgba(228,188,114,0.34); color: var(--ink);
    padding: 6px 10px; font-size: 9.5px; letter-spacing: 0.12em; text-transform: uppercase;
    cursor: pointer; backdrop-filter: blur(8px); transition: all 0.2s;
  }
  .btn:hover, .btn:focus-visible { border-color: var(--cyan); color: var(--cyan); outline: none; }

  #story-overlay { position: fixed; inset: 0; z-index: 8; pointer-events: none; transition: opacity 0.3s; }
  #story-overlay.hidden-mode { opacity: 0; pointer-events: none; }
  .story-card {
    position: absolute; width: 326px; max-width: calc(44vw - 24px); padding: 13px 15px; pointer-events: auto;
    background: var(--glass); border: 1px solid var(--border); border-left: 2px solid var(--cyan);
    backdrop-filter: blur(14px); box-shadow: 0 18px 42px rgba(0,0,0,0.58);
  }
  .story-card.left { left: 20px; top: 18%; }
  .story-card.right { right: 44px; top: 22%; border-left: 1px solid var(--border); border-right: 2px solid var(--gold); }
  .story-kicker { font-size: 9px; letter-spacing: 0.18em; color: var(--cyan); text-transform: uppercase; }
  .story-title { font-size: 15.5px; font-weight: 600; color: var(--gold); margin-top: 3px; }
  .story-bullets { list-style: none; margin-top: 8px; display: flex; flex-direction: column; gap: 5px; font-size: 11.5px; color: #dbe9f4; line-height: 1.42; }
  .story-bullets strong { color: var(--gold); }
  .story-actions { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }

  #scroll-rail { position: fixed; right: 14px; top: 50%; transform: translateY(-50%); z-index: 13; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .rail-track { width: 3px; height: 170px; background: rgba(228,188,114,0.22); position: relative; border-radius: 2px; }
  #rail-fill { position: absolute; top: 0; left: 0; width: 100%; height: 0%; background: linear-gradient(180deg, var(--gold), var(--cyan)); border-radius: 2px; }
  #rail-pct { font-size: 9px; letter-spacing: 0.14em; color: var(--gold); }

  #scrubber-bar {
    position: fixed; left: 50%; bottom: 54px; transform: translateX(-50%); z-index: 14;
    display: flex; align-items: center; gap: 10px; padding: 5px 12px;
    background: rgba(5,9,14,0.80); border: 1px solid var(--border); backdrop-filter: blur(10px);
    max-width: calc(100vw - 20px);
  }
  nav.mech-dock {
    position: fixed; left: 50%; bottom: 10px; transform: translateX(-50%); z-index: 15;
    display: flex; align-items: center; gap: 5px; max-width: calc(100vw - 20px); padding: 6px 8px;
    background: rgba(5,9,14,0.86); border: 1px solid var(--border); backdrop-filter: blur(12px);
    overflow-x: auto; scrollbar-width: none;
  }
  nav.mech-dock::-webkit-scrollbar { display: none; }
  .mech-btn {
    flex: 0 0 auto; background: transparent; border: 1px solid rgba(255,255,255,0.14);
    color: rgba(232,238,245,0.86); padding: 5px 9px; font-size: 9.5px; letter-spacing: 0.11em;
    text-transform: uppercase; cursor: pointer; white-space: nowrap; transition: all 0.2s;
  }
  .mech-btn:hover { border-color: var(--cyan); color: #fff; }
  .mech-btn.active { border-color: var(--gold); background: rgba(228,188,114,0.20); color: var(--gold); }

  aside.inspector {
    position: fixed; top: 64px; right: 16px; bottom: 104px; width: 368px; max-width: calc(100vw - 32px);
    z-index: 18; background: rgba(5, 9, 14, 0.90); border: 1px solid var(--border); backdrop-filter: blur(16px);
    display: flex; flex-direction: column; transform: translateX(410px); transition: transform 0.30s ease;
  }
  aside.inspector.open { transform: translateX(0); }
  .insp-head { display: flex; align-items: center; justify-content: space-between; padding: 11px 14px; border-bottom: 1px solid var(--border); }
  .insp-body { flex: 1; overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; font-size: 11.5px; }
  .section-box { background: rgba(10,16,24,0.68); border: 1px solid rgba(228,188,114,0.20); padding: 10px; }
  .section-label { display: flex; justify-content: space-between; font-size: 9.5px; letter-spacing: 0.15em; text-transform: uppercase; color: var(--gold); margin-bottom: 7px; }
  .row { display: flex; gap: 6px; align-items: center; }
  select, input[type=text] {
    background: rgba(4,8,13,0.92); border: 1px solid rgba(228,188,114,0.32); color: var(--ink);
    padding: 5px 7px; font-size: 11px; flex: 1; min-width: 0;
  }
  .mini-canvas { width: 100%; height: 74px; display: block; border: 1px solid rgba(88,228,255,0.22); background: #03060a; }
  .metric-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .metric-card { background: rgba(4,8,13,0.78); border: 1px solid rgba(255,255,255,0.08); padding: 6px 8px; }
  .metric-k { font-size: 8.5px; letter-spacing: 0.12em; color: var(--muted); text-transform: uppercase; }
  .metric-v { font-size: 12px; font-weight: 600; color: var(--cyan); margin-top: 2px; }

  #cinema-banner {
    position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 20;
    width: min(86vw, 1080px); padding: 14px 22px; text-align: center; pointer-events: none;
    background: rgba(4,7,11,0.82); border-top: 1px solid rgba(228,188,114,0.58);
    backdrop-filter: blur(12px); opacity: 0; transition: opacity 0.25s;
  }
  #cinema-banner.visible { opacity: 1; }
  #cinema-act { font-size: 11px; letter-spacing: 0.22em; color: var(--gold); text-transform: uppercase; font-weight: 600; }
  #cinema-line { font-size: 19px; color: #f3f9ff; margin-top: 4px; font-weight: 500; }
  #cinema-meta { font-size: 10px; letter-spacing: 0.14em; color: var(--cyan); margin-top: 5px; }

  #mech-toast {
    position: fixed; top: 64px; left: 50%; transform: translateX(-50%); z-index: 19;
    padding: 7px 14px; background: rgba(5,10,16,0.88); border: 1px solid var(--cyan);
    color: var(--ink); font-size: 11px; letter-spacing: 0.08em; opacity: 0; pointer-events: none; transition: opacity 0.22s;
  }
  #mech-toast.show { opacity: 1; }

  @media (max-width: 760px) {
    header.topbar { flex-direction: column; align-items: stretch; top: 8px; left: 8px; right: 8px; gap: 6px; }
    .brand-sub { display: none; }
    .top-actions { justify-content: flex-start; }
    .story-card.left { left: 8px; right: 8px; top: auto; bottom: 106px; width: auto; max-width: none; padding: 10px 12px; }
    .story-card.right { display: none; }
    #scroll-rail { display: none; }
    #scrubber-bar { bottom: 52px; padding: 4px 8px; }
    #scrubber-bar input { width: 120px !important; }
  }
</style>
</head>
<body>
<div id="stage">
  <canvas id="gl-canvas" aria-label="HA-E01 Interactive 3D Living Master Twin"></canvas>
  <canvas id="frame-canvas" aria-label="HA-E01 Canonical Cycles Sequential Cinema"></canvas>
  <svg id="callout-svg" aria-hidden="true"></svg>
</div>

<header class="topbar">
  <div class="brand-pill">
    <div class="brand-dot"></div>
    <div>
      <div class="brand-title" id="hdr-title">PROVADIA · HARMONIC ATLAS · HA-E01 LIVING MASTER (v${RELEASE_VERSION})</div>
      <div class="brand-sub" id="hdr-sub">ONE CANONICAL INSTRUMENT · MODE A CYCLES CINEMA + MODE B MATCHED 3D TWIN</div>
    </div>
  </div>
  <div class="top-actions">
    <div class="mode-switch" role="group" aria-label="Coherent Experience Mode">
      <button class="mode-pill active" id="btn-mode-frames" type="button">Mode A · Cycles Cinema</button>
      <button class="mode-pill" id="btn-mode-3d" type="button">Mode B · Live 3D Twin</button>
    </div>
    <button class="btn" id="btn-sound" type="button">Cinema Sound: Off</button>
    <button class="btn" id="btn-sonify" type="button">Sci Sonify: Off</button>
    <button class="btn" id="btn-lod" type="button">LOD: Desktop</button>
    <button class="btn" id="btn-drawer" type="button">Science &amp; Solnik</button>
    <button class="btn" id="btn-motion" type="button">Motion: Full</button>
  </div>
</header>

<div id="mech-toast" role="status" aria-live="polite"></div>

<div id="story-overlay">
  <section class="story-card left" aria-label="Living Signature Explanatory Callout">
    <div class="story-kicker" id="story-kicker">PHASE I · CANONICAL CYCLES FRAME 001/120</div>
    <h1 class="story-title" id="story-title">4-Tier Oxidized Bronze Carapace &amp; Polar Crown</h1>
    <ul class="story-bullets" id="story-bullets"></ul>
    <div class="story-actions">
      <button class="btn" id="btn-story-3d" type="button">Seamless 3D Handoff</button>
      <button class="btn" id="btn-story-science" type="button">Operate Science</button>
    </div>
  </section>
  <section class="story-card right" aria-label="Live Authoritative Scientific Telemetry">
    <div class="story-kicker">G022-02 VALIDATED SCIENTIFIC ENGINE</div>
    <div class="story-title" id="story-live-peak">Peak 220.0 Hz · F0 220.0 Hz</div>
    <ul class="story-bullets">
      <li><strong>One Canonical Master:</strong> Mode A WebP frames and Mode B GLB derive from the exact same Blender 5.3.1 sculpture.</li>
      <li><strong>Direct Mechanics:</strong> Click any 3D carapace, clockwork well, talon, core, or Solnik medallion to run real functions.</li>
      <li><strong>Offline Resident:</strong> Solnik MCR-0150 runs 100% locally with zero API key required.</li>
    </ul>
  </section>
</div>

<div id="scroll-rail" aria-hidden="true">
  <div class="rail-track"><div id="rail-fill"></div></div>
  <div id="rail-pct">0%</div>
</div>

<div id="cinema-banner">
  <div id="cinema-act">PROVADIA HARMONIC ATLAS · HA-E01 LIVING MASTER</div>
  <div id="cinema-line">One canonical instrument. Two coherent visual experiences.</div>
  <div id="cinema-meta">NATIVE 4K 24.000 FPS · G022-02 VALIDATED SCIENCE · SOLNIK MCR-0150 INSIDE</div>
</div>

<div id="scrubber-bar">
  <span style="font-size:9px;letter-spacing:0.15em;color:var(--gold);text-transform:uppercase;white-space:nowrap;">LIVING ENGINE</span>
  <button class="btn" id="st-sealed" type="button" style="padding:3px 7px;font-size:8.5px;">Sealed</button>
  <button class="btn" id="st-latch" type="button" style="padding:3px 7px;font-size:8.5px;">Unlatch</button>
  <button class="btn" id="st-awaken" type="button" style="padding:3px 7px;font-size:8.5px;">Awaken</button>
  <button class="btn" id="st-lock" type="button" style="padding:3px 7px;font-size:8.5px;">Reassemble</button>
  <input id="phase-scrubber" type="range" min="0" max="100" value="0" aria-label="4D Living Signature Phase" style="width:140px;accent-color:#58e4ff;cursor:pointer;" />
  <span id="phase-label" style="font-size:9px;letter-spacing:0.12em;color:var(--cyan);text-transform:uppercase;white-space:nowrap;">I · SEALED</span>
</div>

<nav class="mech-dock" id="mech-dock" aria-label="Mechanical Assemblies and Scientific Controls">
  <button class="mech-btn" data-sub="Sub01_Carapace_Left" type="button">1 · Carapace L (Window)</button>
  <button class="mech-btn" data-sub="Sub02_Carapace_Right" type="button">2 · Carapace R (Fixture)</button>
  <button class="mech-btn" data-sub="Sub03_Polar_Telemetry_Crown" type="button">3 · Polar Crown (4D Lock)</button>
  <button class="mech-btn" data-sub="Sub04_Horological_Clockwork_Well" type="button">4 · Clockwork (G022-02)</button>
  <button class="mech-btn" data-sub="Sub05_Articulated_Emitter_Talons" type="button">5 · Talons (Compare)</button>
  <button class="mech-btn" data-sub="Sub06_Telescoping_Core_And_Gimbals" type="button">6 · Core (RK4 Sim)</button>
  <button class="mech-btn" data-sub="Sub07_Solnik_Oculus_Medallion" type="button">7 · Solnik MCR-0150</button>
</nav>

<aside class="inspector" id="inspector-drawer" aria-label="Scientific Engine and Solnik Inspector">
  <div class="insp-head">
    <div>
      <div style="font-size:9px;letter-spacing:0.16em;color:var(--cyan);text-transform:uppercase;" id="insp-kicker">G022-02 VALIDATED SCIENTIFIC CORE</div>
      <div style="font-size:14px;font-weight:600;color:var(--gold);margin-top:2px;">HA-E01 — Living Master Instrument</div>
    </div>
    <button class="btn" id="btn-insp-close" type="button" style="padding:3px 8px;">&times;</button>
  </div>
  <div class="insp-body">
    <div class="section-box">
      <div class="section-label"><span>Deterministic FFT &amp; G022-02 Qualification</span><span style="color:var(--cyan);font-size:8.5px;" id="ep-badge">MEASURED</span></div>
      <div class="row" style="margin-bottom:6px;">
        <select id="fixture-select" aria-label="Signal Fixture"></select>
        <select id="window-select" aria-label="FFT Window" style="width:120px;">
          <option value="hann">Hann</option>
          <option value="blackman_harris">Blackman-Harris</option>
          <option value="rectangular">Rectangular</option>
        </select>
      </div>
      <canvas id="spectrum-canvas" class="mini-canvas" width="330" height="74"></canvas>
      <div class="metric-grid" style="margin-top:6px;">
        <div class="metric-card"><div class="metric-k">Dominant Peak</div><div class="metric-v" id="m-dom">-- Hz</div></div>
        <div class="metric-card"><div class="metric-k">Validated Fundamental</div><div class="metric-v" id="m-fund">-- Hz</div></div>
        <div class="metric-card"><div class="metric-k">Fund-Rel THD / Status</div><div class="metric-v" id="m-thd">--</div></div>
        <div class="metric-card"><div class="metric-k">Periodicity / Centroid</div><div class="metric-v" id="m-per">--</div></div>
      </div>
      <div id="g022-note" style="margin-top:6px;font-size:10px;color:#b8d7e8;line-height:1.4;"></div>
      <div class="row" style="margin-top:6px;">
        <button class="btn" id="btn-compare" type="button" style="flex:1;">Compare Motor Shift</button>
        <button class="btn" id="btn-sim" type="button" style="flex:1;">Run RK4 Sim (Labeled)</button>
      </div>
      <div id="cmp-sim-out" style="margin-top:6px;font-size:10.5px;color:#d6e9f7;"></div>
    </div>

    <div class="section-box">
      <div class="section-label"><span>Canonical Solnik Inside (MCR-0150)</span><span style="color:var(--cyan);font-size:8.5px;">OFFLINE SAFE · $0</span></div>
      <div id="solnik-reply" style="border-left:2px solid var(--cyan);padding-left:8px;color:#d9effa;line-height:1.45;">Initializing canonical Solnik…</div>
      <div class="row" style="margin-top:7px;">
        <input id="solnik-input" type="text" placeholder="Ask Solnik about G022-02, fundamental, THD, or mechanics..." />
        <button class="btn" id="btn-solnik-ask" type="button">Ask</button>
      </div>
    </div>

    <div class="section-box">
      <div class="section-label"><span>Unified Master Provenance &amp; Optional BYOK</span><span style="color:#ffcb6b;font-size:8.5px;">HOLD FOR GUARDIAN</span></div>
      <div id="master-audit-box" style="color:var(--muted);line-height:1.45;font-size:10.5px;"></div>
    </div>
  </div>
</aside>

<script type="importmap">
{
  "imports": {
    "three": "/three/build/three.module.js",
    "three/addons/": "/three/examples/jsm/"
  }
}
</script>
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ProvadiaLivingAnimationEngine, HA_E01_COUPLED_GEAR_RATIOS } from '/engine/provadia_living_animation_engine.mjs';

const CHAPTERS = ${chaptersJson};
const MASTER_AUDIT = ${auditJson};
const SKELETON = ${skeletonJson};
const TRACKS_META = ${tracksMetaJson};
const FRAME_COUNT = TRACKS_META.frameCount || 60;

const glCanvas = document.getElementById('gl-canvas');
const frameCanvas = document.getElementById('frame-canvas');
const frameCtx = frameCanvas.getContext('2d');
const calloutSvg = document.getElementById('callout-svg');
const storyOverlay = document.getElementById('story-overlay');
const scrollRail = document.getElementById('scroll-rail');
const railFill = document.getElementById('rail-fill');
const railPct = document.getElementById('rail-pct');
const phaseScrubber = document.getElementById('phase-scrubber');
const phaseLabel = document.getElementById('phase-label');
const drawer = document.getElementById('inspector-drawer');
const fixtureSelect = document.getElementById('fixture-select');
const windowSelect = document.getElementById('window-select');
const specCanvas = document.getElementById('spectrum-canvas');
const specCtx = specCanvas.getContext('2d');
const cinemaBanner = document.getElementById('cinema-banner');
const mechToast = document.getElementById('mech-toast');

const state = {
  viewMode: 'frames', // 'frames' | '3d'
  lodTier: window.innerWidth < 760 ? 'lod1' : 'lod0',
  progress: 0.0,
  targetProgress: 0.0,
  autoAwaken: true,
  reducedMotion: false,
  userInteracted: false,
  deterministicTime: null,
  clockSec: 0,
  activeFixture: 'harmonic_220hz',
  activeWindow: 'hann',
  activeAssembly: 'HA_E01_Master_Root',
  fixturesList: [],
  liveAnalysis: null,
  harmonics: { f1: 2.0, f2: 4.0, a1: 0.56, a2: 0.24, rms: 0.44 },
  modelLoaded: false,
  framesLoadedCount: 0,
};

function showToast(msg) {
  mechToast.textContent = msg;
  mechToast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => mechToast.classList.remove('show'), 2600);
}

// ── Three.js Matched Studio Renderer (Mirrors Blender 5.3.1 Cycles Camera & Lighting!) ──
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.90;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#06090e');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.56;

const camMeta = TRACKS_META.camera || { verticalFovDeg: 25.3608, positionThree: [0, 4.45, 8.25], targetThree: [0, 0.22, 0] };
const camera = new THREE.PerspectiveCamera(camMeta.verticalFovDeg, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(...camMeta.positionThree);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.07; controls.minDistance = 3.2; controls.maxDistance = 14.0;
controls.target.set(...camMeta.targetThree);
controls.update();

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
// Restrained museum-grade selective bloom (ZERO white blowout!)
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.16, 0.38, 0.88);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Exact 4-light Observatory Chiaroscuro Rig mirroring Blender setup_observatory_cycles_studio() (Blender Z-up -> Three Y-up)
scene.add(new THREE.HemisphereLight('#c4d8ea', '#1b140e', 0.58));
const keyLight = new THREE.DirectionalLight('#ffe6bd', 3.4); keyLight.position.set(5.4, 5.4, 4.4); scene.add(keyLight);
const rimLight = new THREE.DirectionalLight('#5cdbff', 2.2); rimLight.position.set(-5.8, 4.2, -3.8); scene.add(rimLight);
const backEdge = new THREE.DirectionalLight('#ebc78f', 1.5); backEdge.position.set(2.8, 2.8, -5.2); scene.add(backEdge);
const fillLight = new THREE.DirectionalLight('#a3c7eb', 0.72); fillLight.position.set(-3.2, -1.8, 5.2); scene.add(fillLight);
const internalAmberLight = new THREE.PointLight('#ffc25c', 0.35, 5.5, 1.4); internalAmberLight.position.set(0, 0.08, 0); scene.add(internalAmberLight);
const coreLight = new THREE.PointLight('#38d8ff', 1.8, 7.2, 1.5); coreLight.position.set(0, 0.76, 0); scene.add(coreLight);

const stageRoot = new THREE.Group();
scene.add(stageRoot);

// Dual-Sheet Silk Translucent FFT-Driven Harmonic Wave Ribbon (Matches Cycles Gaussian Shader 1:1!)
const waveMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: {
    uTime: { value: 0 }, uOpacity: { value: 0.0 },
    uColA: { value: new THREE.Color('#42deff') }, uColB: { value: new THREE.Color('#f4c86c') },
    uF1: { value: 2.0 }, uF2: { value: 4.0 }, uA1: { value: 0.56 }, uA2: { value: 0.24 },
  },
  vertexShader: \`
    uniform float uTime, uF1, uF2, uA1, uA2;
    varying vec2 vUv; varying float vE;
    void main() {
      vUv = uv; vec3 p = position;
      float x = (uv.x - 0.5) * 2.0;
      float env = exp(-x * x * 1.48);
      float w = (sin(x * 3.14159 * uF1 - uTime * 2.1) * uA1 + sin(x * 3.14159 * uF2 + uTime * 2.9) * uA2) * 0.44 * env;
      p.y = w + (uv.y - 0.5) * 0.62 * (0.28 + 0.72 * env);
      p.z += cos(x * 3.14159 * uF1 * 0.85 - uTime * 1.6) * 0.26 * env;
      vE = clamp(abs(w) * 1.9, 0.0, 1.0);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  \`,
  fragmentShader: \`
    uniform float uOpacity; uniform vec3 uColA, uColB;
    varying vec2 vUv; varying float vE;
    void main() {
      float uFade = pow(clamp(1.0 - abs(vUv.x - 0.5) * 2.0, 0.0, 1.0), 2.1);
      float vDist = abs(vUv.y - 0.5) * 2.0;
      float vBody = pow(clamp(1.0 - vDist, 0.0, 1.0), 2.2) * 0.30;
      float vSpine = pow(clamp(1.0 - vDist, 0.0, 1.0), 7.5) * 0.62;
      vec3 col = mix(uColA, uColB, smoothstep(0.38, 0.80, vDist) * 0.85);
      gl_FragColor = vec4(col, clamp(uFade * (vBody + vSpine) * uOpacity * (0.65 + 0.40 * vE), 0.0, 0.85));
    }
  \`,
});
const waveMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.92, 140, 18), waveMat);
waveMesh.position.set(0, 0.74, 0);
stageRoot.add(waveMesh);
const waveMeshCross = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.74, 120, 14), waveMat);
waveMeshCross.position.set(0, 0.74, 0);
waveMeshCross.rotation.y = Math.PI * 0.14;
stageRoot.add(waveMeshCross);

// 140 Atmospheric Circular Starlight & Golden Bokeh Dust Motes (Soft radial glow sprite — ZERO square pixels!)
function makeBokehTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  gr.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  gr.addColorStop(0.28, 'rgba(255,244,210,0.68)');
  gr.addColorStop(0.68, 'rgba(120,220,255,0.18)');
  gr.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}
const moteCount = 140;
const motePos = new Float32Array(moteCount * 3);
const moteCol = new Float32Array(moteCount * 3);
for (let i = 0; i < moteCount; i++) {
  const rad = 1.6 + ((i * 73) % 100) * 0.036;
  const ang = (i * 2.39996) % (Math.PI * 2);
  const yy = -1.1 + ((i * 41) % 100) * 0.032;
  motePos[i * 3] = Math.cos(ang) * rad;
  motePos[i * 3 + 1] = yy;
  motePos[i * 3 + 2] = Math.sin(ang) * rad;
  const isGold = i % 3 !== 0;
  moteCol[i * 3] = isGold ? 1.0 : 0.36;
  moteCol[i * 3 + 1] = isGold ? 0.84 : 0.88;
  moteCol[i * 3 + 2] = isGold ? 0.52 : 1.0;
}
const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCol, 3));
const moteMat = new THREE.PointsMaterial({
  size: 0.085, map: makeBokehTexture(), vertexColors: true, transparent: true,
  opacity: 0.52, depthWrite: false, blending: THREE.AdditiveBlending,
});
const bokehMotes = new THREE.Points(moteGeo, moteMat);
stageRoot.add(bokehMotes);

// ── Phase 5: Separate Cinematic Music + Synchronized Mechanical Foley vs. Optional Scientific Sonification ──
const ambientAudio = new Audio('/audio/ha_e01_v11_4_rc2_cinema_music_16s_48khz.wav');
ambientAudio.loop = true;
ambientAudio.volume = 0.50;
let soundEnabled = false;
let sonifyEnabled = false;
let foleyCtx = null;
let sonifyNodes = null;

function ensureAudioCtx() {
  if (!foleyCtx) foleyCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (foleyCtx.state === 'suspended') foleyCtx.resume();
  return foleyCtx;
}

function playBronzeDetent(freqHz = 220.0, shimmer = false) {
  if (!soundEnabled) return;
  try {
    const ctx = ensureAudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(shimmer ? 920 : 480, now);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqHz, now);
    osc.frequency.exponentialRampToValueAtTime(freqHz * (shimmer ? 1.005 : 0.65), now + (shimmer ? 0.90 : 0.13));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(shimmer ? 0.042 : 0.058, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (shimmer ? 0.98 : 0.16));
    osc.connect(lpf); lpf.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + (shimmer ? 1.05 : 0.20));
  } catch {}
}

function stopScientificSonification() {
  if (sonifyNodes) {
    try {
      sonifyNodes.g.gain.exponentialRampToValueAtTime(0.0001, foleyCtx.currentTime + 0.08);
      setTimeout(() => { try { sonifyNodes?.o1?.stop(); sonifyNodes?.o2?.stop(); } catch {} sonifyNodes = null; }, 110);
    } catch { sonifyNodes = null; }
  }
}

function updateScientificSonification() {
  if (!sonifyEnabled) { stopScientificSonification(); return; }
  try {
    const ctx = ensureAudioCtx();
    stopScientificSonification();
    const m = state.liveAnalysis?.measuredMetrics || {};
    const fDom = Math.max(80, Math.min(880, Number(m.dominantFrequencyHz || 220)));
    const fFund = m.validatedFundamentalHz ? Math.max(80, Math.min(880, Number(m.validatedFundamentalHz))) : fDom;
    const o1 = ctx.createOscillator(); const o2 = ctx.createOscillator();
    const g = ctx.createGain(); const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass'; lpf.frequency.value = 1100;
    o1.type = 'sine'; o1.frequency.value = fFund;
    o2.type = 'sine'; o2.frequency.value = fDom;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 0.12);
    o1.connect(lpf); o2.connect(lpf); lpf.connect(g); g.connect(ctx.destination);
    o1.start(); o2.start();
    sonifyNodes = { o1, o2, g };
  } catch {}
}

document.getElementById('btn-sound').addEventListener('click', (e) => {
  soundEnabled = !soundEnabled;
  e.currentTarget.textContent = soundEnabled ? 'Cinema Sound: On' : 'Cinema Sound: Off';
  if (soundEnabled) {
    ambientAudio.play().catch(() => {});
    playBronzeDetent(261.63, true);
  } else {
    ambientAudio.pause();
  }
});

document.getElementById('btn-sonify').addEventListener('click', (e) => {
  sonifyEnabled = !sonifyEnabled;
  e.currentTarget.textContent = sonifyEnabled ? 'Sci Sonify: On' : 'Sci Sonify: Off';
  updateScientificSonification();
  if (sonifyEnabled) showToast('Optional Scientific Sonification Active (Measured G022-02 Peaks)');
});

// ── Phase 4: Reusable Civilization-Wide Living Animation Engine Instance ──
const livingEngine = new ProvadiaLivingAnimationEngine({
  worldId: 'HA-E01',
  stiffness: 20.0,
  damping: 8.2,
  onEvent: (ev) => {
    if (ev.type === 'LATCH_CLICK') playBronzeDetent(440.0, false);
    else if (ev.type === 'CARAPACE_GLIDE') playBronzeDetent(196.0, false);
    else if (ev.type === 'PYLON_LOCK') playBronzeDetent(360.0, false);
    else if (ev.type === 'CRYSTAL_IGNITE') playBronzeDetent(523.25, true);
    else if (ev.type === 'SEAL_LOCK') playBronzeDetent(164.81, false);
  },
});

// ── Mode A: Canonical Cycles Sequential WebP Frame Sequence ──────────────────
const frameImages = new Array(FRAME_COUNT);
let lastFrameIdx = -1;
function preloadCanonicalFrames() {
  const order = [];
  for (let i = 0; i < FRAME_COUNT; i += 4) order.push(i);
  for (let i = 0; i < FRAME_COUNT; i++) if (i % 4 !== 0) order.push(i);
  for (const idx of order) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      state.framesLoadedCount++;
      if (state.viewMode === 'frames' && (idx === 0 || state.framesLoadedCount <= 4)) drawCanonicalFrame(state.progress, true);
    };
    img.src = \`/frames/HA-E01/frame_\${String(idx + 1).padStart(4, '0')}.webp\`;
    frameImages[idx] = img;
  }
}
preloadCanonicalFrames();

function sizeFrameCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  frameCanvas.width = Math.round(window.innerWidth * dpr);
  frameCanvas.height = Math.round(window.innerHeight * dpr);
  lastFrameIdx = -1;
}
sizeFrameCanvas();

function drawCanonicalFrame(prog, force = false) {
  const idx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(prog * (FRAME_COUNT - 1))));
  let img = frameImages[idx];
  if (!img || !img.complete || img.naturalWidth === 0) {
    for (let d = 1; d < 20; d++) {
      if (idx - d >= 0 && frameImages[idx - d]?.complete && frameImages[idx - d].naturalWidth > 0) { img = frameImages[idx - d]; break; }
      if (idx + d < FRAME_COUNT && frameImages[idx + d]?.complete && frameImages[idx + d].naturalWidth > 0) { img = frameImages[idx + d]; break; }
    }
  }
  if (!img || !img.complete || img.naturalWidth === 0) return;
  if (!force && idx === lastFrameIdx) return;
  lastFrameIdx = idx;

  const cw = frameCanvas.width, ch = frameCanvas.height;
  // Exact cover fit matching 16:9 Three.js PerspectiveCamera framing!
  const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
  const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
  frameCtx.fillStyle = '#040608';
  frameCtx.fillRect(0, 0, cw, ch);
  frameCtx.drawImage(img, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh);

  const pct = Math.round(prog * 100);
  railFill.style.height = \`\${pct}%\`;
  railPct.textContent = \`\${pct}%\`;

  const chp = CHAPTERS.find((c) => prog >= c.p0 && prog < c.p1) || CHAPTERS[CHAPTERS.length - 1];
  document.getElementById('story-kicker').textContent = \`\${chp.phase} · CANONICAL CYCLES FRAME \${String(idx + 1).padStart(3, '0')}/\${FRAME_COUNT}\`;
  document.getElementById('story-title').textContent = chp.title;
  document.getElementById('story-bullets').innerHTML = chp.bullets.map((b) => \`<li>\${b}</li>\`).join('');

  if (state.viewMode === 'frames' && !cinemaBanner.classList.contains('visible')) {
    const w = window.innerWidth, h = window.innerHeight;
    const ax = w * 0.50, ay = h * 0.48;
    const lx = Math.min(346, w * 0.34), ly = h * 0.28;
    const rx = Math.max(w - 370, w * 0.66), ry = h * 0.31;
    let svg = \`<polyline points="\${lx},\${ly} \${(lx+ax)*0.5},\${ly} \${ax},\${ay}" fill="none" stroke="#58e4ff" stroke-width="1.3" opacity="0.82"/>\`;
    svg += \`<circle cx="\${ax}" cy="\${ay}" r="4" fill="#58e4ff"/><circle cx="\${ax}" cy="\${ay}" r="8.5" fill="none" stroke="#e4bc72" stroke-width="1" opacity="0.72"/>\`;
    if (w > 760) svg += \`<polyline points="\${rx},\${ry} \${(rx+ax)*0.5},\${ry} \${ax},\${ay}" fill="none" stroke="#e4bc72" stroke-width="1.1" opacity="0.68"/>\`;
    calloutSvg.innerHTML = svg;
  }
}

// ── Mode B: Load Derived Canonical GLB Twin (LOD0 Desktop / LOD1 Mobile) ─────
const gltfLoader = new GLTFLoader();
const lodCache = new Map();
let rig = null;

async function loadCanonicalTwin(tier = 'lod0') {
  state.lodTier = tier;
  document.getElementById('btn-lod').textContent = tier === 'lod0' ? 'LOD: Desktop' : 'LOD: Mobile';
  if (!lodCache.has(tier)) {
    const url = tier === 'lod0' ? '/models/HA_E01_Interactive_Twin_LOD0.glb' : '/models/HA_E01_Interactive_Twin_LOD1.glb';
    const gltf = await gltfLoader.loadAsync(url);
    const group = gltf.scene;
    const r = {
      group, rest: new Map(), byName: new Map(),
      leftTiers: [], rightTiers: [], talons: [], sleeves: [], gimbals: [], gears: [],
      camLocks: [], pylonStage2: [], pylonStage3: [],
      rootNode: null, shellL: null, shellR: null, crown: null, heart: null, filaments: null,
    };
    group.traverse((o) => {
      r.rest.set(o.uuid, { pos: o.position.clone(), rot: o.rotation.clone(), scale: o.scale.clone() });
      r.byName.set(o.name, o);
      if (o.isMesh && o.material) {
        if (o.name === 'Core_Translucent_Crystal_Shell') {
          o.material = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#78dcff'),
            emissive: new THREE.Color('#1a8cc4'),
            emissiveIntensity: 0.42,
            transparent: true,
            opacity: 0.44,
            roughness: 0.05,
            metalness: 0.06,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
            ior: 1.48,
            envMapIntensity: 1.6,
          });
        } else {
          o.material.envMapIntensity = 1.28;
          o.material.needsUpdate = true;
        }
      }
      if (o.name === 'HA_E01_Master_Root') r.rootNode = o;
      if (o.name === 'Sub01_Carapace_Left') r.shellL = o;
      if (o.name === 'Sub02_Carapace_Right') r.shellR = o;
      if (o.name === 'Sub03_Polar_Telemetry_Crown') r.crown = o;
      if (o.name === 'Core_Resonator_Assembly') r.heart = o;
      if (o.name === 'Core_Orbital_Filaments') r.filaments = o;
      if (o.name.startsWith('Carapace_L_Tier_')) r.leftTiers.push(o);
      if (o.name.startsWith('Carapace_R_Tier_')) r.rightTiers.push(o);
      if (o.name.startsWith('Emitter_Talon_Pivot_')) r.talons.push(o);
      if (o.name.startsWith('Core_Telescope_Sleeve_')) r.sleeves.push(o);
      if (o.name.startsWith('Core_Filigree_Gimbal_')) r.gimbals.push(o);
      if (o.name.startsWith('Cam_Lock_Latch_')) r.camLocks.push(o);
      if (o.name.endsWith('_Stage2')) r.pylonStage2.push(o);
      if (o.name.endsWith('_Stage3')) r.pylonStage3.push(o);
      if (o.name.endsWith('_Spin')) r.gears.push(o);
    });
    r.leftTiers.sort((a, b) => a.name.localeCompare(b.name));
    r.rightTiers.sort((a, b) => a.name.localeCompare(b.name));
    r.talons.sort((a, b) => a.name.localeCompare(b.name));
    r.sleeves.sort((a, b) => a.name.localeCompare(b.name));
    r.gimbals.sort((a, b) => a.name.localeCompare(b.name));
    r.camLocks.sort((a, b) => a.name.localeCompare(b.name));
    r.pylonStage2.sort((a, b) => a.name.localeCompare(b.name));
    r.pylonStage3.sort((a, b) => a.name.localeCompare(b.name));
    lodCache.set(tier, r);
  }
  if (rig && rig.group.parent === stageRoot) stageRoot.remove(rig.group);
  rig = lodCache.get(tier);
  stageRoot.add(rig.group);
  state.modelLoaded = true;
  applyCanonicalPoseThree(state.progress, state.progress * 10.0);
}

// ── EXACT MATCHING KINEMATIC LAW (Mirrors Blender apply_canonical_pose(p, t_sec) in Three.js Y-up!) ──
function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-9, e1 - e0)));
  return t * t * (3 - 2 * t);
}

function applyCanonicalPoseThree(p, tSec, poseOverride = null) {
  if (!rig) return;
  const pose = poseOverride || livingEngine.evaluatePose(p, tSec, false);
  const { openness: o, latch, s1, s2, s3, fieldVis, crownY, pylonStage2Y, pylonStage3Y, driveRad } = pose;

  // 1. 4 Rotary Brass Cam-Lock Pawls unlatch FIRST!
  rig.camLocks.forEach((lk, i) => {
    const a = THREE.MathUtils.degToRad(45 + 90 * i);
    lk.rotation.set(0.0, a + THREE.MathUtils.degToRad(44.0 * latch), 0.0);
  });

  // 2. Individually articulated 4-tier bronze carapace + dual linkages
  if (rig.shellL) {
    const arc = Math.sin(Math.min(1.0, s2) * Math.PI) * 0.24;
    rig.shellL.position.set(-1.18 * s2, 0.08 + arc - 0.34 * s2, 0.0);
    rig.shellL.rotation.set(0.0, 0.0, THREE.MathUtils.degToRad(24.0 * s2));
  }
  if (rig.shellR) {
    const arc = Math.sin(Math.min(1.0, s2) * Math.PI) * 0.24;
    rig.shellR.position.set(1.18 * s2, 0.08 + arc - 0.34 * s2, 0.0);
    rig.shellR.rotation.set(0.0, 0.0, THREE.MathUtils.degToRad(-24.0 * s2));
  }
  rig.leftTiers.forEach((tr, i) => {
    const rev = 3 - i;
    const tc = smoothstep(0.10 + rev * 0.065, 0.56 + rev * 0.065, o);
    tr.rotation.set(0.0, 0.0, THREE.MathUtils.degToRad((rev + 1) * 4.5 * tc));
  });
  rig.rightTiers.forEach((tr, i) => {
    const rev = 3 - i;
    const tc = smoothstep(0.10 + rev * 0.065, 0.56 + rev * 0.065, o);
    tr.rotation.set(0.0, 0.0, THREE.MathUtils.degToRad(-(rev + 1) * 4.5 * tc));
  });

  // 3. Physically Supported Polar Crown + 3 Multi-Stage Telescoping Support Pylons (ZERO floating gap!)
  if (rig.crown) {
    rig.crown.position.set(0.0, crownY, 0.0);
    rig.crown.rotation.set(0.0, THREE.MathUtils.degToRad(30.0 * s1), 0.0);
  }
  rig.pylonStage2.forEach((st) => st.position.set(0.0, pylonStage2Y, 0.0));
  rig.pylonStage3.forEach((st) => st.position.set(0.0, pylonStage3Y, 0.0));

  // 4. Articulated Emitter Talons
  rig.talons.forEach((tl, i) => {
    const a = THREE.MathUtils.degToRad(45 + 90 * i);
    tl.rotation.set(0.0, a, THREE.MathUtils.degToRad(-38.0 * s1));
  });

  // 5. Telescoping Core, Gimbals & Orbital Filaments
  rig.sleeves.forEach((sl, i) => {
    const ex = smoothstep(i * 0.16, 0.58 + i * 0.18, s3);
    sl.position.set(0.0, -0.10 + i * 0.12 + 0.22 * ex, 0.0);
  });
  if (rig.heart) rig.heart.position.set(0.0, 0.24 + 0.50 * s3, 0.0);
  rig.gimbals.forEach((g, idx) => {
    const i = idx + 1, d = i % 2 === 1 ? 1 : -1;
    g.rotation.set(tSec * (0.55 + i * 0.18) * d, i * 0.5, tSec * (0.42 + i * 0.14) * d);
  });
  if (rig.filaments) {
    const sc = 0.02 + 0.98 * smoothstep(0.32, 0.80, o);
    rig.filaments.position.set(0.0, 0.24 + 0.50 * s3, 0.0);
    rig.filaments.scale.setScalar(sc);
    rig.filaments.rotation.set(0.0, tSec * 0.34, 0.0);
  }

  // 6. Exact Tooth-Ratio Coupled Involute Gear Train (Mirrors Blender 1:1!)
  rig.gears.forEach((g) => {
    const ratio = HA_E01_COUPLED_GEAR_RATIOS[g.name] ?? 1.0;
    g.rotation.set(0.0, driveRad * ratio, 0.0);
  });

  if (rig.rootNode) {
    rig.rootNode.rotation.set(0.0, pose.rootYawRad, 0.0);
  }

  // 7. Dynamic Internal Illumination & Silk Translucent FFT Wave Ribbon
  internalAmberLight.intensity = pose.internalAmberIntensity;
  coreLight.intensity = pose.coreCyanIntensity;
  waveMat.uniforms.uTime.value = tSec;
  waveMat.uniforms.uOpacity.value = fieldVis * 0.80;
  waveMat.uniforms.uF1.value = state.harmonics.f1;
  waveMat.uniforms.uF2.value = state.harmonics.f2;
  waveMat.uniforms.uA1.value = state.harmonics.a1;
  waveMat.uniforms.uA2.value = state.harmonics.a2;
  bokehMotes.rotation.y = tSec * 0.045;
  moteMat.opacity = 0.24 + 0.42 * fieldVis;

  phaseLabel.textContent = pose.stateLabel;
}

// ── Seamless Zero-Jump Mode Switching (Matches Exact Camera & Mechanical State!) ──
function setViewMode(mode, resetCamToCanonical = true, skipRender = false) {
  state.viewMode = mode;
  const isFrames = mode === 'frames';
  frameCanvas.classList.toggle('hidden-mode', !isFrames);
  storyOverlay.classList.toggle('hidden-mode', !isFrames);
  scrollRail.style.opacity = isFrames ? '1' : '0.35';
  document.getElementById('btn-mode-frames').classList.toggle('active', isFrames);
  document.getElementById('btn-mode-3d').classList.toggle('active', !isFrames);
  document.getElementById('btn-mode-3d').classList.toggle('cyan', !isFrames);
  if (skipRender) return;
  if (isFrames) {
    drawCanonicalFrame(state.progress, true);
  } else {
    calloutSvg.innerHTML = '';
    if (resetCamToCanonical) {
      camera.position.set(...camMeta.positionThree);
      controls.target.set(...camMeta.targetThree);
      controls.update();
    }
    applyCanonicalPoseThree(state.progress, state.progress * 10.0);
    composer.render();
  }
}

// ── Direct Mechanical Assembly Interaction (3D Raycast + Mech Dock + Keyboard 1-7) ──
const WINDOWS_ORDER = ['hann', 'blackman_harris', 'rectangular'];
async function activateMechanicalAssembly(subId) {
  state.activeAssembly = subId;
  state.autoAwaken = false;
  state.userInteracted = true;
  playBronzeDetent(subId === 'Sub06_Telescoping_Core_And_Gimbals' ? 329.63 : 196.0, subId === 'Sub06_Telescoping_Core_And_Gimbals' || subId === 'Sub07_Solnik_Oculus_Medallion');
  for (const b of document.querySelectorAll('.mech-btn')) b.classList.toggle('active', b.dataset.sub === subId);

  if (subId === 'Sub01_Carapace_Left') {
    const nextW = WINDOWS_ORDER[(WINDOWS_ORDER.indexOf(state.activeWindow) + 1) % WINDOWS_ORDER.length];
    windowSelect.value = nextW;
    await runAnalysis(state.activeFixture, nextW);
    showToast(\`Sub01 Carapace L -> FFT Window switched to \${nextW.toUpperCase()}\`);
  } else if (subId === 'Sub02_Carapace_Right') {
    if (state.fixturesList.length) {
      const idx = state.fixturesList.findIndex((f) => f.id === state.activeFixture);
      const nextF = state.fixturesList[(idx + 1) % state.fixturesList.length].id;
      fixtureSelect.value = nextF;
      await runAnalysis(nextF, state.activeWindow);
      showToast(\`Sub02 Carapace R -> Scientific Fixture: \${nextF}\`);
    }
  } else if (subId === 'Sub03_Polar_Telemetry_Crown') {
    state.targetProgress = state.progress > 0.45 ? 0.0 : 0.78;
    showToast(state.targetProgress > 0.45 ? 'Sub03 Polar Crown -> Full 4D Awakening Engaged' : 'Sub03 Polar Crown -> Sealed Reassembly Locked');
  } else if (subId === 'Sub04_Horological_Clockwork_Well') {
    state.targetProgress = 0.64;
    fixtureSelect.value = 'overtone_dominant_220hz';
    await runAnalysis('overtone_dominant_220hz', state.activeWindow);
    drawer.classList.add('open');
    showToast('Sub04 Clockwork Well -> G022-02 Counterexample (Dom 440Hz vs Fund 220Hz, THD 350%)');
  } else if (subId === 'Sub05_Articulated_Emitter_Talons') {
    const c = await fetch('/api/compare?baseline=motor_baseline&current=motor_shifted').then((r) => r.json());
    document.getElementById('cmp-sim-out').textContent = \`[COMPARATIVE MEASURED] Motor Baseline -> Shifted: cosine=\${Number(c.cosineSimilarity).toFixed(4)}, ΔTHD=+\${Number(c.thdDeltaPct).toFixed(2)}%, ΔCentroid=+\${Number(c.centroidDeltaHz).toFixed(1)} Hz.\`;
    drawer.classList.add('open');
    showToast('Sub05 Emitter Talons -> Comparative Resonance Atlas Executed');
  } else if (subId === 'Sub06_Telescoping_Core_And_Gimbals') {
    state.targetProgress = 0.80;
    const s = await fetch('/api/simulate').then((r) => r.json());
    document.getElementById('cmp-sim-out').textContent = \`[LABELED SIMULATION — NOT PHYSICAL MEASUREMENT] RK4 Oscillator: fn=\${Number(s.analyticalNaturalFreqHz).toFixed(3)} Hz, ζ=\${Number(s.dampingRatioZeta).toFixed(4)} (\${s.regime}).\`;
    drawer.classList.add('open');
    showToast('Sub06 Core & Gimbals -> Labeled RK4 Educational Simulation Executed');
  } else if (subId === 'Sub07_Solnik_Oculus_Medallion') {
    drawer.classList.add('open');
    await askSolnik('Explain G022-02 fundamental vs dominant peak and mechanical controls');
    showToast('Sub07 Solnik MCR-0150 -> Offline Resident Guide Active');
  }
}

// 3D Direct Click Raycasting onto Mechanical Assemblies!
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let ptrDownPos = null;
glCanvas.addEventListener('pointerdown', (e) => { ptrDownPos = [e.clientX, e.clientY]; state.autoAwaken = false; state.userInteracted = true; });
glCanvas.addEventListener('pointerup', (e) => {
  if (!ptrDownPos || !rig || state.viewMode !== '3d') return;
  if (Math.hypot(e.clientX - ptrDownPos[0], e.clientY - ptrDownPos[1]) > 6) return;
  const rect = glCanvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(rig.group.children, true);
  if (hits.length) {
    let cur = hits[0].object;
    while (cur && !cur.name.startsWith('Sub0')) cur = cur.parent;
    if (cur && cur.name.startsWith('Sub0') && cur.name !== 'Sub00_Heavy_Clockwork_Drum_Chassis') {
      activateMechanicalAssembly(cur.name);
    } else {
      activateMechanicalAssembly('Sub04_Horological_Clockwork_Well');
    }
  }
});

// ── Wire UI Controls, Scroll, Touch & Keyboard Accessibility ─────────────────
document.getElementById('btn-mode-frames').addEventListener('click', () => setViewMode('frames'));
document.getElementById('btn-mode-3d').addEventListener('click', () => setViewMode('3d', true));
document.getElementById('btn-story-3d').addEventListener('click', () => setViewMode('3d', true));
document.getElementById('btn-story-science').addEventListener('click', () => drawer.classList.add('open'));
document.getElementById('btn-drawer').addEventListener('click', () => drawer.classList.toggle('open'));
document.getElementById('btn-insp-close').addEventListener('click', () => drawer.classList.remove('open'));
document.getElementById('btn-lod').addEventListener('click', () => loadCanonicalTwin(state.lodTier === 'lod0' ? 'lod1' : 'lod0'));
document.getElementById('btn-motion').addEventListener('click', (e) => {
  state.reducedMotion = !state.reducedMotion;
  e.currentTarget.textContent = state.reducedMotion ? 'Motion: Reduced' : 'Motion: Full';
});
document.getElementById('st-sealed').addEventListener('click', () => { state.autoAwaken = false; livingEngine.transitionTo('SEALED_DORMANT'); state.targetProgress = livingEngine.targetP; showToast('Living Engine -> SEALED DORMANT (Reversible Lock)'); });
document.getElementById('st-latch').addEventListener('click', () => { state.autoAwaken = false; livingEngine.transitionTo('LATCH_RELEASE'); state.targetProgress = livingEngine.targetP; showToast('Living Engine -> CAM-LOCK RELEASE (0°->44° Pawls)'); });
document.getElementById('st-awaken').addEventListener('click', () => { state.autoAwaken = false; livingEngine.transitionTo('HARMONIC_ACTIVE'); state.targetProgress = livingEngine.targetP; showToast('Living Engine -> CASCADING AWAKEN & CRYSTALLINE BLOOM'); });
document.getElementById('st-lock').addEventListener('click', () => { state.autoAwaken = false; livingEngine.transitionTo('REASSEMBLING'); state.targetProgress = livingEngine.targetP; showToast('Living Engine -> DETERMINISTIC REASSEMBLY'); });
for (const b of document.querySelectorAll('.mech-btn')) {
  b.addEventListener('click', () => activateMechanicalAssembly(b.dataset.sub));
}
phaseScrubber.addEventListener('input', () => {
  state.autoAwaken = false; state.userInteracted = true;
  state.targetProgress = Number(phaseScrubber.value) / 100.0;
  livingEngine.setTargetProgress(state.targetProgress);
  if (state.viewMode === 'frames') drawCanonicalFrame(state.targetProgress, false);
});
frameCanvas.addEventListener('wheel', (e) => {
  if (state.viewMode !== 'frames') return;
  e.preventDefault(); state.autoAwaken = false; state.userInteracted = true;
  state.targetProgress = Math.max(0, Math.min(1, state.targetProgress + e.deltaY * 0.00055));
}, { passive: false });
let touchY0 = null;
frameCanvas.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { touchY0 = e.touches[0].clientY; state.autoAwaken = false; } }, { passive: true });
frameCanvas.addEventListener('touchmove', (e) => {
  if (touchY0 === null || e.touches.length !== 1) return;
  const dy = touchY0 - e.touches[0].clientY; touchY0 = e.touches[0].clientY;
  state.targetProgress = Math.max(0, Math.min(1, state.targetProgress + dy * 0.0025));
}, { passive: true });
window.addEventListener('keydown', (e) => {
  if (document.activeElement?.tagName === 'INPUT') return;
  const map = { '1': 'Sub01_Carapace_Left', '2': 'Sub02_Carapace_Right', '3': 'Sub03_Polar_Telemetry_Crown', '4': 'Sub04_Horological_Clockwork_Well', '5': 'Sub05_Articulated_Emitter_Talons', '6': 'Sub06_Telescoping_Core_And_Gimbals', '7': 'Sub07_Solnik_Oculus_Medallion' };
  if (map[e.key]) activateMechanicalAssembly(map[e.key]);
  else if (e.key === 'm' || e.key === 'M') setViewMode(state.viewMode === 'frames' ? '3d' : 'frames', true);
  else if (e.key === ' ') { e.preventDefault(); activateMechanicalAssembly('Sub03_Polar_Telemetry_Crown'); }
});

// ── Authoritative G022-02 Scientific Engine & Offline Solnik Wiring ──────────
function drawSpectrum(an) {
  const w = specCanvas.width, h = specCanvas.height;
  specCtx.fillStyle = '#03060a'; specCtx.fillRect(0, 0, w, h);
  const bins = an.spectrumPreview128 || [];
  if (!bins.length) return;
  const val = (b) => typeof b === 'number' ? b : (b.amp ?? b.amplitude ?? 0);
  const mx = Math.max(1e-6, ...bins.map(val));
  specCtx.beginPath();
  for (let i = 0; i < bins.length; i++) {
    const x = (i / (bins.length - 1)) * w, y = h - 4 - (val(bins[i]) / mx) * (h - 12);
    if (i === 0) specCtx.moveTo(x, y); else specCtx.lineTo(x, y);
  }
  specCtx.strokeStyle = '#58e4ff'; specCtx.lineWidth = 1.5; specCtx.stroke();
}

async function runAnalysis(fxId, winType) {
  state.activeFixture = fxId; state.activeWindow = winType;
  const data = await fetch(\`/api/analyze?fixture=\${encodeURIComponent(fxId)}&window=\${encodeURIComponent(winType)}&assembly=\${encodeURIComponent(state.activeAssembly)}\`).then((r) => r.json());
  state.liveAnalysis = data.analysis;
  const m = data.analysis.measuredMetrics;
  document.getElementById('m-dom').textContent = \`\${Number(m.dominantFrequencyHz || 0).toFixed(2)} Hz\`;
  document.getElementById('m-fund').textContent = m.validatedFundamentalHz !== null && m.validatedFundamentalHz !== undefined
    ? \`\${Number(m.validatedFundamentalHz).toFixed(2)} Hz\${m.dominantMatchesFundamental ? '' : ' (≠Dom)'}\`
    : 'N/A (Unavailable)';
  document.getElementById('m-thd').textContent = m.fundamentalRelativeThdPct !== null && m.fundamentalRelativeThdPct !== undefined
    ? \`\${Number(m.fundamentalRelativeThdPct).toFixed(1)}% · \${m.thdStatus === 'VALIDATED' ? 'VAL' : 'QUAL'}\`
    : 'N/A · NOT_APPL';
  document.getElementById('m-per').textContent = \`\${m.signalPeriodicity.replace(/_/g, ' ')} · \${Number(m.spectralCentroidHz || 0).toFixed(0)}Hz\`;
  document.getElementById('g022-note').textContent = m.thdQualificationNote || '';
  const fStr = m.validatedFundamentalHz !== null ? \`F0 \${Number(m.validatedFundamentalHz).toFixed(1)} Hz\` : 'F0 N/A';
  const tStr = m.fundamentalRelativeThdPct !== null ? \`THD \${Number(m.fundamentalRelativeThdPct).toFixed(1)}%\` : 'THD N/A';
  document.getElementById('story-live-peak').textContent = \`Peak \${Number(m.dominantFrequencyHz || 0).toFixed(1)} Hz · \${fStr} · \${tStr}\`;
  document.getElementById('solnik-reply').textContent = data.solnik.response;
  drawSpectrum(data.analysis);
  const p = data.analysis.topPeaks || [];
  state.harmonics.f1 = Math.max(1.2, Math.min(4.6, (p[0]?.frequencyHz || 220) / 110));
  state.harmonics.f2 = Math.max(2.0, Math.min(7.2, (p[1]?.frequencyHz || 440) / 110));
  state.harmonics.rms = Number(m.rms || 0);
  livingEngine.updateScienceTelemetry({
    dominantHz: Number(m.dominantFrequencyHz || 220),
    fundamentalHz: m.validatedFundamentalHz !== null ? Number(m.validatedFundamentalHz) : Number(m.dominantFrequencyHz || 220),
    rms: state.harmonics.rms,
    thdPct: Number(m.fundamentalRelativeThdPct || 0),
    ...state.harmonics,
  });
  updateScientificSonification();
}

async function askSolnik(query) {
  const r = await fetch('/api/solnik', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, fixtureId: state.activeFixture, windowType: state.activeWindow, assembly: state.activeAssembly }),
  }).then((x) => x.json());
  document.getElementById('solnik-reply').textContent = r.response;
}

fixtureSelect.addEventListener('change', () => runAnalysis(fixtureSelect.value, windowSelect.value));
windowSelect.addEventListener('change', () => runAnalysis(fixtureSelect.value, windowSelect.value));
document.getElementById('btn-solnik-ask').addEventListener('click', () => { const i = document.getElementById('solnik-input'); if (i.value.trim()) { askSolnik(i.value.trim()); i.value = ''; } });
document.getElementById('btn-compare').addEventListener('click', () => activateMechanicalAssembly('Sub05_Articulated_Emitter_Talons'));
document.getElementById('btn-sim').addEventListener('click', () => activateMechanicalAssembly('Sub06_Telescoping_Core_And_Gimbals'));

if (MASTER_AUDIT.lod0) {
  document.getElementById('master-audit-box').innerHTML = \`<strong>Canonical Master:</strong> <code>\${MASTER_AUDIT.canonicalMasterBlend}</code> (Blender \${MASTER_AUDIT.blenderVersion}).<br/><strong>Derived Twins:</strong> LOD0 \${Number(MASTER_AUDIT.lod0.triangles).toLocaleString()} tris (\${MASTER_AUDIT.lod0.meshes} meshes) · LOD1 \${Number(MASTER_AUDIT.lod1.triangles).toLocaleString()} tris.<br/><strong>Matched Camera FOV:</strong> \${MASTER_AUDIT.cameraVerticalFovDeg}° vertical · Zero soap-bubble · Zero white core blowout.<br/><strong>Governance:</strong> Strictly offline $0 default; optional BYOK requires explicit user key &amp; consent.\`;
}

fetch('/api/fixtures').then((r) => r.json()).then((list) => {
  state.fixturesList = list;
  fixtureSelect.innerHTML = '';
  for (const fx of list) {
    const o = document.createElement('option'); o.value = fx.id; o.textContent = fx.label;
    if (fx.id === state.activeFixture) o.selected = true;
    fixtureSelect.appendChild(o);
  }
  runAnalysis(state.activeFixture, state.activeWindow);
});

loadCanonicalTwin(state.lodTier);

// ── Automatic Awakening & Unified Main Render Loop ───────────────────────────
let lastNow = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastNow) / 1000);
  lastNow = now;
  if (state.deterministicTime !== null) return;
  state.clockSec += dt;
  if (state.autoAwaken && !state.reducedMotion) {
    // Automatic smooth Living Signature presentation via weighted Living Animation Engine!
    state.targetProgress = Math.min(0.78, state.clockSec * 0.14);
    livingEngine.setTargetProgress(state.targetProgress);
    if (state.targetProgress >= 0.78) state.autoAwaken = false;
  } else {
    livingEngine.setTargetProgress(state.targetProgress);
  }
  const livePose = livingEngine.step(dt, { reducedMotion: state.reducedMotion });
  state.progress = livePose.p;
  if (document.activeElement !== phaseScrubber) phaseScrubber.value = String(Math.round(state.progress * 100));
  if (state.viewMode === 'frames') {
    drawCanonicalFrame(state.progress, false);
  } else {
    applyCanonicalPoseThree(state.progress, livePose.tSec, livePose);
    controls.update();
    composer.render();
  }
}
requestAnimationFrame(animate);

window.addEventListener('resize', () => {
  sizeFrameCanvas();
  if (state.viewMode === 'frames') drawCanonicalFrame(state.progress, true);
  camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight); composer.setSize(window.innerWidth, window.innerHeight); bloomPass.setSize(window.innerWidth, window.innerHeight);
});

// ── Deterministic Verification, Hero Proof & Native 4K Cinema Capture API ────
window.__HA_MASTER__ = {
  isReady: () => state.modelLoaded && Boolean(state.liveAnalysis),
  getState: () => ({ ...state, livingStateId: livingEngine.stateId, livingP: livingEngine.p, livingVel: livingEngine.velP, soundEnabled, sonifyEnabled }),
  transitionState: (stateId, customP = null) => { state.autoAwaken = false; state.deterministicTime = null; livingEngine.transitionTo(stateId, customP); state.targetProgress = livingEngine.targetP; },
  activateAssembly: async (id) => { await activateMechanicalAssembly(id); },
  setLod: async (tier) => { await loadCanonicalTwin(tier); },
  ensureFrameLoaded: async (p) => {
    const idx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(p * (FRAME_COUNT - 1))));
    const url = \`/frames/HA-E01/frame_\${String(idx + 1).padStart(4, '0')}.webp\`;
    await new Promise((res, rej) => {
      const im = frameImages[idx] || new Image();
      if (im.complete && im.naturalWidth > 0) return res(true);
      im.onload = () => res(true);
      im.onerror = () => rej(new Error('Failed to load canonical frame: ' + url));
      im.src = url;
      frameImages[idx] = im;
    });
  },
  setDeterministicFrame: ({ mode = '3d', progress = 0.0, tSec = null, camOffsetYaw = 0.0, showHud = true, showBanner = null, resetCam = true, directRender = false }) => {
    state.autoAwaken = false;
    state.userInteracted = true;
    const t = tSec !== null ? tSec : progress * 10.0;
    state.deterministicTime = t;
    state.progress = progress;
    state.targetProgress = progress;

    document.querySelector('header.topbar').style.display = showHud ? '' : 'none';
    document.getElementById('mech-dock').style.display = showHud ? '' : 'none';
    document.getElementById('scrubber-bar').style.display = showHud ? '' : 'none';
    storyOverlay.style.display = (mode === 'frames' && showHud) ? '' : 'none';
    scrollRail.style.display = (mode === 'frames' && showHud) ? '' : 'none';

    if (showBanner) {
      document.getElementById('cinema-act').textContent = showBanner.act;
      document.getElementById('cinema-line').textContent = showBanner.line;
      document.getElementById('cinema-meta').textContent = showBanner.meta;
      cinemaBanner.classList.add('visible');
    } else {
      cinemaBanner.classList.remove('visible');
    }

    setViewMode(mode, resetCam, true);
    if (mode === '3d') {
      calloutSvg.innerHTML = '';
      if (resetCam) {
        camera.position.set(...camMeta.positionThree);
        controls.target.set(...camMeta.targetThree);
      }
      if (camOffsetYaw !== 0.0) {
        const base = new THREE.Vector3(...camMeta.positionThree);
        base.applyAxisAngle(new THREE.Vector3(0, 1, 0), camOffsetYaw);
        camera.position.copy(base);
        controls.target.set(...camMeta.targetThree);
      }
      controls.update();
      applyCanonicalPoseThree(progress, t);
      if (directRender) renderer.render(scene, camera);
      else composer.render();
    } else {
      drawCanonicalFrame(progress, true);
    }
  },
  compositeToCanvas: (outCanvas) => {
    const ctx = outCanvas.getContext('2d');
    const w = outCanvas.width, h = outCanvas.height;
    ctx.drawImage(state.viewMode === 'frames' ? frameCanvas : glCanvas, 0, 0, w, h);
    if (cinemaBanner.classList.contains('visible')) {
      const barH = Math.round(h * 0.135), y0 = h - barH - Math.round(h * 0.032);
      ctx.fillStyle = 'rgba(4,7,11,0.82)';
      ctx.fillRect(Math.round(w * 0.08), y0, Math.round(w * 0.84), barH);
      ctx.strokeStyle = 'rgba(228,188,114,0.58)'; ctx.lineWidth = Math.max(1.5, h / 720);
      ctx.beginPath(); ctx.moveTo(Math.round(w * 0.08), y0); ctx.lineTo(Math.round(w * 0.92), y0); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e4bc72'; ctx.font = \`600 \${Math.round(h * 0.017)}px Segoe UI, sans-serif\`;
      ctx.fillText(document.getElementById('cinema-act').textContent, w / 2, y0 + Math.round(barH * 0.28));
      ctx.fillStyle = '#f3f9ff'; ctx.font = \`500 \${Math.round(h * 0.025)}px Segoe UI, sans-serif\`;
      ctx.fillText(document.getElementById('cinema-line').textContent, w / 2, y0 + Math.round(barH * 0.60));
      ctx.fillStyle = '#58e4ff'; ctx.font = \`500 \${Math.round(h * 0.015)}px Segoe UI, sans-serif\`;
      ctx.fillText(document.getElementById('cinema-meta').textContent, w / 2, y0 + Math.round(barH * 0.86));
    }
  },
};
</script>
</body>
</html>`;

  const indexPath = path.join(outDir, 'index.html');
  fs.writeFileSync(indexPath, html, 'utf-8');
  return indexPath;
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
  '.glb': 'model/gltf-binary', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

export function startLivingMasterServer(outDir = path.join(PKG_ROOT, 'out', 'ha_e01_v11_4_rc2'), port = 4475) {
  const fixtures = buildKnownScientificFixtures();
  const aiEngine = new HarmonicAtlasAiAwakening({ dbPath: path.join(outDir, 'ha_e01_living_master_notebook.sqlite') });

  const readJsonIf = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf-8')) : null);
  const masterAudit = readJsonIf(path.join(outDir, 'models', 'ha_e01_master_audit.json'));
  const skeleton = readJsonIf(path.join(outDir, 'tracks', 'ha_e01_canonical_skeleton.json'));
  const tracks = readJsonIf(path.join(outDir, 'tracks', 'ha_e01_cinema_tracks.json'));

  generateLivingMasterHtml({ outDir, masterAudit, skeleton, tracks });

  const cache = new Map();
  function getAnalysis(fxId = 'harmonic_220hz', win = 'hann') {
    const fx = fixtures[fxId] || fixtures.harmonic_220hz;
    const k = `${fx.id}|${win}`;
    if (!cache.has(k)) {
      cache.set(k, analyzeSignalDeterministic({
        samples: fx.samples, sampleRateHz: fx.sampleRateHz, fftSize: 4096, windowType: win,
        units: fx.units, fixtureId: fx.id, epistemicOrigin: fx.epistemicOrigin,
      }));
    }
    return cache.get(k);
  }

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    const p = url.pathname;
    if (p === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    if (p === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, releaseId: RELEASE_ID, version: RELEASE_VERSION, masterAudit, standaloneVendorThree: fs.existsSync(path.join(outDir, 'vendor', 'three', 'build', 'three.module.js')) }));
      return;
    }
    if (p === '/api/fixtures') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(Object.values(fixtures).map((f) => ({ id: f.id, label: f.label, sampleRateHz: f.sampleRateHz }))));
      return;
    }
    if (p === '/api/analyze') {
      const fxId = url.searchParams.get('fixture') || 'harmonic_220hz';
      const win = url.searchParams.get('window') || 'hann';
      const asm = url.searchParams.get('assembly') || 'HA_E01_Master_Root';
      const analysis = getAnalysis(fxId, win);
      const cmp = compareResonanceAnalyses(getAnalysis('motor_baseline', 'hann'), getAnalysis('motor_shifted', 'hann'));
      const aiCapabilities = aiEngine.executeAll12PlusCapabilities({ analysis, comparison: cmp, editionId: 'HA-E01' });
      const solnik = buildSolnikReply({ analysis, comparison: cmp, activeAssembly: asm });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ analysis, aiCapabilities, aiCapabilityCount: 12, inventionCount: RANKED_ADDITIONAL_AI_INVENTIONS.length, providerModes: QUALIFIED_AI_PROVIDER_MODES, solnik }));
      return;
    }
    if (p === '/api/compare') {
      const cmp = compareResonanceAnalyses(getAnalysis(url.searchParams.get('baseline') || 'motor_baseline'), getAnalysis(url.searchParams.get('current') || 'motor_shifted'));
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(cmp)); return;
    }
    if (p === '/api/simulate') {
      const sim = runEducationalOscillatorSimulation({});
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(sim)); return;
    }
    if (p === '/api/solnik' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        const d = JSON.parse(body || '{}');
        const analysis = getAnalysis(d.fixtureId || 'harmonic_220hz', d.windowType || 'hann');
        const cmp = compareResonanceAnalyses(getAnalysis('motor_baseline', 'hann'), getAnalysis('motor_shifted', 'hann'));
        const sim = runEducationalOscillatorSimulation({});
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(buildSolnikReply({ analysis, comparison: cmp, simulation: sim, userQuery: d.query || '', activeAssembly: d.assembly || 'HA_E01_Master_Root' })));
      });
      return;
    }
    if (p === '/playback-probe') {
      const src = url.searchParams.get('src') || '/media/HA_E01_v11_4_rc2_Short_Proof_6s_1080p_24fps.mp4';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html><html><body style="margin:0;background:#000"><video id="v" src="${src}" muted playsinline controls style="width:1280px;height:720px"></video></body></html>`);
      return;
    }

    let fp = null;
    if (p === '/' || p === '/index.html') fp = path.join(outDir, 'index.html');
    else if (p === '/engine/provadia_living_animation_engine.mjs') fp = path.join(__dirname, 'provadia_living_animation_engine.mjs');
    else if (p.startsWith('/models/')) fp = path.join(outDir, 'models', path.basename(p));
    else if (p.startsWith('/textures/')) fp = path.join(outDir, 'textures', path.basename(p));
    else if (p.startsWith('/tracks/')) fp = path.join(outDir, 'tracks', path.basename(p));
    else if (p.startsWith('/audio/')) fp = path.join(outDir, 'audio', path.basename(p));
    else if (p.startsWith('/media/')) {
      const m1 = path.join(outDir, 'media', path.basename(p));
      fp = fs.existsSync(m1) ? m1 : path.join(outDir, path.basename(p));
    }
    else if (p.startsWith('/frames/HA-E01/')) fp = path.join(outDir, 'frames', 'HA-E01', path.basename(p));
    else if (p.startsWith('/three/')) {
      const rel = p.slice('/three/'.length).replace(/\.\./g, '');
      fp = path.join(outDir, 'vendor', 'three', rel);
    }

    if (fp && fs.existsSync(fp) && fs.statSync(fp).isFile()) {
      const ext = path.extname(fp).toLowerCase();
      const st = fs.statSync(fp);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404); res.end('Not found');
  });

  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve({ server, port: server.address().port, outDir, masterAudit, runScientificCoreQualification })));
}
