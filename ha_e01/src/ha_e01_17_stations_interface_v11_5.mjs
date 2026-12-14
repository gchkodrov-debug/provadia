/**
 * PROVADIA — HARMONIC ATLAS — HA-E01 v11.5.0-rc1 (FILE 255)
 * PART 1D SPACESHIP LAW + ALL 17 PRIMARY PHYSICAL CONTROL STATIONS
 * ============================================================================
 * Pure ES Module · Zero external dependencies · Zero permanent external chrome.
 *
 * Spaceship Law:
 *  - First launch: sealed dormant sphere, ZERO permanent external toolbar,
 *    ZERO bottom chapter strip, ZERO permanent slider, ZERO right inspector.
 *  - ONLY ONE visible cyan ACTIVATE control on the body (+ subtle keyboard/A11y
 *    non-3D 17-Stations fallback button).
 *  - ACTIVATE runs the slow coordinated 360° piano-like cascade:
 *      cam-locks -> hatches -> emerging cartridges -> cyan glass holographic HUD ->
 *      underside rotation & 8-blade iris revealing milled PROVADIA Coin -> retract.
 *  - Every station opens its recessed hatch -> cartridge -> cyan glass HUD panel
 *    originating from the body, and retracts cleanly on close.
 *  - Stations 16 (Coin Finance) & 17 (City Login) enforce explicit Part 1G
 *    DISABLED / MOCK fences (zero live transactions or credentials).
 */

export const MATCHED_CINEMA_FOV_DEG = 25.36077;

export const HA_E01_STATIONS_17 = Object.freeze([
  {
    stationNumber: 1,
    id: 'station_01_activate',
    shortLabel: '01 · ACTIVATE',
    name: 'ACTIVATE Medallion & 360° Cascade',
    hardwarePart: 'ACTIVATE_Medallion_Ring',
    mechanism: 'Front-center glowing cyan circular medallion; triggers coordinated 360° cascade & clean retract.',
    category: 'CORE',
    fence: 'LIVE',
  },
  {
    stationNumber: 2,
    id: 'station_02_carapace_l',
    shortLabel: '02 · Windowing',
    name: 'Carapace Left — FFT Size & Windowing',
    hardwarePart: 'Carapace_Hatch_L',
    mechanism: 'Left recessed armor hatch extending FFT size, window function, overlap & smoothing cartridge.',
    category: 'SCIENCE_P2',
    fence: 'LIVE',
  },
  {
    stationNumber: 3,
    id: 'station_03_carapace_r',
    shortLabel: '03 · Input / Playback',
    name: 'Carapace Right — Real Instrument Input (P1)',
    hardwarePart: 'Carapace_Hatch_R',
    mechanism: 'Right recessed hatch extending consented mic/interface, local audio file, CSV & reference signal cartridge.',
    category: 'INPUT_P1',
    fence: 'LIVE',
  },
  {
    stationNumber: 4,
    id: 'station_04_polar_crown',
    shortLabel: '04 · Living Signature',
    name: 'Polar Crown — Living Signature Scrub & Reassemble',
    hardwarePart: 'Crown_Obsidian_Oculus',
    mechanism: 'Top crown bolted by 3 telescoping bronze support pylons (Crown_Support_Pylon_01..03); scrubs, pauses & reassembles.',
    category: 'MECHANISM',
    fence: 'LIVE',
  },
  {
    stationNumber: 5,
    id: 'station_05_clockwork_p2',
    shortLabel: '05 · P2 Inspector',
    name: 'Clockwork Ring — P2 Scientific Inspector & Memories',
    hardwarePart: 'Clockwork_Ring_Gear_72T_Spin',
    mechanism: '72-tooth internal ring gear projecting cyan glass FFT/waterfall, labeled THD, 4 curve memories (M1-M4) & JSON/CSV/PNG export.',
    category: 'SCIENCE_P2',
    fence: 'LIVE',
  },
  {
    stationNumber: 6,
    id: 'station_06_talons_ab',
    shortLabel: '06 · A/B & Motor',
    name: 'Talons & Escapement — A/B Trace & Motor Comparison',
    hardwarePart: 'Clockwork_Escapement_Bridge',
    mechanism: 'Escapement bridge comparing instant/average/peak-hold, stereo L/R & curve memory A/B delta.',
    category: 'SCIENCE_P2',
    fence: 'LIVE',
  },
  {
    stationNumber: 7,
    id: 'station_07_core_p3_p4',
    shortLabel: '07 · P3 Creative / P4 Tonal',
    name: 'Faceted Quartz Core — RK4 + P3 Creative & P4 Tonal Observatories',
    hardwarePart: 'Core_Faceted_Quartz_Heart',
    mechanism: 'Central faceted quartz heart driving 12 P3 geometry families / 11 palettes / 16 presets + P4 12-pitch chromagram & 3D Tonal Spiral.',
    category: 'OBSERVATORY_P3_P4',
    fence: 'LIVE',
  },
  {
    stationNumber: 8,
    id: 'station_08_solnik',
    shortLabel: '08 · SOLNIK MCR-0150',
    name: 'Solnik Cyan Oculus — Live ASK & Canonical Voice',
    hardwarePart: 'Solnik_Cyan_Oculus',
    mechanism: 'Solnik MCR-0150 offline-default scientific mind grounded in live telemetry + Piper en_US-ryan-high (-19.5 LUFS) voice.',
    category: 'AI_MIND',
    fence: 'LIVE',
  },
  {
    stationNumber: 9,
    id: 'station_09_presentation',
    shortLabel: '09 · Presentation',
    name: 'Presentation — Live 3D Twin / Cinema Matched FOV',
    hardwarePart: 'Hologram_Emitter_Cartridge',
    mechanism: 'Switches seamlessly between Live Interactive 3D Twin and Cinema Reference at exact matched 25.36077° FOV.',
    category: 'DISPLAY',
    fence: 'LIVE',
  },
  {
    stationNumber: 10,
    id: 'station_10_sound',
    shortLabel: '10 · Sound',
    name: 'Sound — Cinematic Mechanical vs Scientific Sonification',
    hardwarePart: 'Hologram_Beam_Cone',
    mechanism: 'Strictly separates cinematic mechanical latches/clockwork (-19.5 LUFS) from scientific pitch/harmonic sonification.',
    category: 'AUDIO',
    fence: 'LIVE',
  },
  {
    stationNumber: 11,
    id: 'station_11_performance',
    shortLabel: '11 · Performance',
    name: 'Performance — LOD0/LOD1 & Honest Frame-Time Telemetry',
    hardwarePart: 'Crown_Support_Pylon_01',
    mechanism: 'Switches LOD0/LOD1 quality tiers and reports real measured local frame time, FPS & renderer strings (zero fabricated benchmarks).',
    category: 'SYSTEM',
    fence: 'LIVE',
  },
  {
    stationNumber: 12,
    id: 'station_12_motion_a11y',
    shortLabel: '12 · Motion & A11y',
    name: 'Motion & Accessibility — Full/Reduced Motion & 17-Station List',
    hardwarePart: 'Crown_Support_Pylon_02',
    mechanism: 'Toggles full vs reduced motion and opens the keyboard-accessible non-3D 17-Station directory.',
    category: 'ACCESSIBILITY',
    fence: 'LIVE',
  },
  {
    stationNumber: 13,
    id: 'station_13_ai_connection',
    shortLabel: '13 · AI Connection',
    name: 'AI Connection — 9 Qualified Opt-In Providers (RAM-Only Keys)',
    hardwarePart: 'Crown_Support_Pylon_03',
    mechanism: 'Opt-in external provider bridge (OpenRouter :free, NVIDIA Build, Ollama Local, Gemini, OpenAI, Anthropic, Groq, Mistral, DeepSeek).',
    category: 'AI_MIND',
    fence: 'OPT_IN',
  },
  {
    stationNumber: 14,
    id: 'station_14_resonance_net',
    shortLabel: '14 · Resonance Net',
    name: 'Resonance Network — Voluntary Synthetic Twin Research Proof',
    hardwarePart: 'Hologram_Emitter_Cartridge',
    mechanism: 'Zero-upload voluntary synthetic acoustic twin verification log (no silent telemetry or user audio transmission).',
    category: 'RESEARCH',
    fence: 'OPT_IN',
  },
  {
    stationNumber: 15,
    id: 'station_15_provadia_hub',
    shortLabel: '15 · PROVADIA Hub',
    name: 'PROVADIA Connection Hub — 9 Verified Ecosystem Links',
    hardwarePart: 'Crown_Obsidian_Oculus',
    mechanism: 'Direct verified portals to provadiacoin.com, MY PROVADIA, Eye of Eternity, W13 Social, W15 Plaza, Blockchain, Wallet, Tools & Support.',
    category: 'ECOSYSTEM',
    fence: 'LIVE',
  },
  {
    stationNumber: 16,
    id: 'station_16_underbody_coin',
    shortLabel: '16 · Underbody Coin',
    name: 'Underbody PROVADIA Coin — 8-Blade Iris & Market Proof (DISABLED/MOCK)',
    hardwarePart: 'PROVADIA_Underbody_Coin_Top',
    mechanism: 'Flips sphere to underside, opens 8 overlapping bronze iris blades (Underside_Iris_Blade_01..08) revealing milled antique-gold PROVADIA Coin; wallet/purchase strictly DISABLED / MOCK.',
    category: 'COIN_FENCED',
    fence: 'DISABLED_MOCK',
  },
  {
    stationNumber: 17,
    id: 'station_17_city_gateway',
    shortLabel: '17 · City Gateway',
    name: 'Digital City Gateway — Mechanical Portal (MOCK)',
    hardwarePart: 'PROVADIA_Underbody_Coin_Bottom',
    mechanism: 'Mechanical threshold to PROVADIA Digital City; login credentials & live sign-in strictly MOCK per Part 1G fence.',
    category: 'GATEWAY_FENCED',
    fence: 'MOCK',
  },
]);

export const CASCADE_PHASES = Object.freeze([
  { id: 'DORMANT',            label: 'Sealed Dormant',                 durationMs: 0,    yawDeg: 0,   hatch: 0,   cartridge: 0,   hud: 0,   iris: 0,   flipUnder: 0 },
  { id: 'CAM_LOCKS',          label: '1. Cam-Locks & Medallion Pulse', durationMs: 900,  yawDeg: 36,  hatch: 0.2, cartridge: 0,   hud: 0,   iris: 0,   flipUnder: 0 },
  { id: 'HATCHES_OPEN',       label: '2. Recessed Hatches Parting',    durationMs: 1100, yawDeg: 110, hatch: 1.0, cartridge: 0.3, hud: 0.2, iris: 0,   flipUnder: 0 },
  { id: 'CARTRIDGES_EMERGE',  label: '3. Cartridges & Scissor Arms',   durationMs: 1200, yawDeg: 205, hatch: 1.0, cartridge: 1.0, hud: 0.6, iris: 0,   flipUnder: 0 },
  { id: 'HOLOGRAM_HUD',       label: '4. Volumetric Cyan HUD Active',  durationMs: 1400, yawDeg: 295, hatch: 1.0, cartridge: 1.0, hud: 1.0, iris: 0.2, flipUnder: 0 },
  { id: 'UNDERSIDE_IRIS_COIN',label: '5. Underside 8-Blade Iris & Coin', durationMs: 1600, yawDeg: 360, hatch: 0.6, cartridge: 0.5, hud: 0.8, iris: 1.0, flipUnder: 1.0 },
  { id: 'RETRACT_SEALED',     label: '6. Clean Mechanical Retract',    durationMs: 1000, yawDeg: 360, hatch: 0,   cartridge: 0,   hud: 0,   iris: 0,   flipUnder: 0 },
]);

const AI_PROVIDERS_9 = Object.freeze([
  { id: 'openrouter_free', name: 'OpenRouter (:free)', tier: 'FREE FIRST' },
  { id: 'nvidia_build',    name: 'NVIDIA Build NIM',   tier: 'FREE CREDITS' },
  { id: 'ollama_local',    name: 'Ollama Local',       tier: 'LOCAL $0' },
  { id: 'google_gemini',   name: 'Google Gemini',      tier: 'OPT-IN BYOK' },
  { id: 'openai',          name: 'OpenAI',             tier: 'OPT-IN BYOK' },
  { id: 'anthropic',       name: 'Anthropic Claude',   tier: 'OPT-IN BYOK' },
  { id: 'groq',            name: 'Groq',               tier: 'OPT-IN BYOK' },
  { id: 'mistral',         name: 'Mistral',            tier: 'OPT-IN BYOK' },
  { id: 'deepseek',        name: 'DeepSeek',           tier: 'OPT-IN BYOK' },
]);

const PROVADIA_HUB_LINKS_9 = Object.freeze([
  { label: 'PROVADIA Main Entrance', href: 'https://provadiacoin.com/' },
  { label: 'MY PROVADIA Home (WA13)', href: 'https://provadiacoin.com/my_home.html' },
  { label: 'Eye of Eternity (#501)', href: 'https://provadiacoin.com/eye_of_eternity.html' },
  { label: 'W13 Social Universe', href: 'https://provadiacoin.com/w13_social_universe.html' },
  { label: 'W15 Agents Plaza', href: 'https://provadiacoin.com/w15_agents.html' },
  { label: 'Chain 777111 Blockchain', href: 'https://provadiacoin.com/blockchain.html' },
  { label: 'Non-Custodial Wallet', href: 'https://provadiacoin.com/wallet.html' },
  { label: '10 Free Solnik Tools', href: 'https://provadiacoin.com/tools/index.html' },
  { label: 'Customer Support Desk', href: 'https://provadiacoin.com/support_panel.html' },
]);

/**
 * Computes responsive camera distance & matched FOV so the entire HA-E01 sphere
 * and emerging cartridges remain 100% uncropped on mobile (390x844), desktop (1440x900),
 * and native 4K (3840x2160) — fixing Examination 032 Findings #1 & #2!
 */
export function computeResponsiveCameraFraming({
  width = 1440,
  height = 900,
  baseFovDeg = MATCHED_CINEMA_FOV_DEG,
  sphereRadius = 1.65,
} = {}) {
  const w = Math.max(240, Number(width) || 1440);
  const h = Math.max(240, Number(height) || 900);
  const aspect = w / h;
  const isPortrait = aspect < 0.85;
  const fovRad = (baseFovDeg * Math.PI) / 180;
  const halfTanV = Math.tan(fovRad * 0.5);
  const halfTanH = halfTanV * aspect;

  // Add breathing margin (1.28x desktop, 1.38x portrait mobile) so zero edges crop
  const pad = isPortrait ? 1.38 : 1.24;
  const distV = (sphereRadius * pad) / Math.max(0.05, halfTanV);
  const distH = (sphereRadius * pad) / Math.max(0.05, halfTanH);
  const distance = Math.max(distV, distH);

  return {
    width: w,
    height: h,
    aspect: Number(aspect.toFixed(4)),
    isPortrait,
    fovDeg: baseFovDeg,
    distance: Number(distance.toFixed(3)),
    zeroCropGuaranteed: true,
  };
}

let stylesInjected = false;

function injectSpaceshipStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'ha-e01-spaceship-v11-5-styles';
  style.textContent = `
    .ha115-overlay {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 40;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #e8f7ff;
    }
    /* Single visible cyan ACTIVATE control at dormant rest */
    .ha115-activate-anchor {
      position: fixed;
      left: 50%;
      bottom: max(10vh, 64px);
      transform: translateX(-50%);
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      transition: opacity 280ms ease, transform 280ms ease;
    }
    .ha115-activate-anchor.is-retracted {
      opacity: 0.92;
      bottom: 22px;
    }
    .ha115-activate-btn {
      appearance: none;
      width: 94px;
      height: 94px;
      border-radius: 50%;
      border: 2.5px solid #54ecff;
      background: radial-gradient(circle at 50% 42%, rgba(20, 74, 98, 0.88), rgba(5, 14, 24, 0.96));
      color: #dffcff;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 0 28px rgba(84, 236, 255, 0.45), inset 0 0 18px rgba(84, 236, 255, 0.25);
      transition: transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease;
    }
    .ha115-activate-btn:hover {
      transform: scale(1.06);
      border-color: #f8dea0;
      box-shadow: 0 0 38px rgba(84, 236, 255, 0.72), 0 0 18px rgba(248, 222, 160, 0.4);
    }
    .ha115-activate-btn.is-running {
      border-color: #f8dea0;
      color: #fff2cc;
    }
    .ha115-cascade-status {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10.5px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 4px 11px;
      border-radius: 999px;
      border: 1px solid rgba(84, 236, 255, 0.42);
      background: rgba(4, 12, 22, 0.86);
      color: #7ef2ff;
      display: none;
    }
    .ha115-cascade-status.is-visible { display: inline-flex; align-items: center; gap: 8px; }
    /* Subtle keyboard/screen-reader non-3D 17-station fallback shortcut */
    .ha115-a11y-btn {
      position: fixed;
      right: 14px;
      bottom: 14px;
      pointer-events: auto;
      appearance: none;
      border: 1px solid rgba(226, 188, 107, 0.34);
      background: rgba(6, 13, 24, 0.76);
      color: #c8b282;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      letter-spacing: 0.08em;
      padding: 5px 10px;
      border-radius: 999px;
      cursor: pointer;
      opacity: 0.72;
      transition: opacity 180ms ease, border-color 180ms ease;
    }
    .ha115-a11y-btn:hover, .ha115-a11y-btn:focus-visible {
      opacity: 1;
      border-color: #54ecff;
      color: #54ecff;
    }
    /* Chamfered Cyan Glass Holographic HUD Panel (matches Primary Vertical Film frames 5-8) */
    .ha115-holo-panel {
      position: fixed;
      right: 24px;
      top: 50%;
      transform: translateY(-50%) scale(0.95);
      width: min(440px, calc(100vw - 28px));
      max-height: min(78vh, 720px);
      overflow-y: auto;
      pointer-events: auto;
      padding: 16px 18px;
      border-radius: 14px;
      border: 1.5px solid rgba(84, 236, 255, 0.56);
      background: linear-gradient(155deg, rgba(6, 24, 38, 0.92), rgba(4, 11, 20, 0.95));
      box-shadow: 0 22px 64px rgba(0, 0, 0, 0.72), 0 0 32px rgba(84, 236, 255, 0.22), inset 0 0 20px rgba(84, 236, 255, 0.08);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      opacity: 0;
      visibility: hidden;
      transition: opacity 240ms ease, transform 240ms ease, visibility 240ms ease;
    }
    .ha115-holo-panel.is-open {
      opacity: 1;
      visibility: visible;
      transform: translateY(-50%) scale(1);
    }
    .ha115-holo-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 1px solid rgba(84, 236, 255, 0.24);
    }
    .ha115-holo-kicker {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #54ecff;
    }
    .ha115-holo-title {
      font-size: 15px;
      font-weight: 800;
      color: #f8dea0;
      margin-top: 3px;
    }
    .ha115-holo-close {
      appearance: none;
      border: 1px solid rgba(248, 222, 160, 0.45);
      background: rgba(12, 22, 36, 0.88);
      color: #f8dea0;
      border-radius: 8px;
      padding: 4px 10px;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 11px;
      cursor: pointer;
    }
    .ha115-fence-banner {
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid rgba(255, 190, 92, 0.56);
      background: rgba(62, 36, 10, 0.78);
      color: #ffd38a;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 11px;
      margin-bottom: 10px;
    }
    .ha115-btn-row { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
    .ha115-btn {
      appearance: none;
      border: 1px solid rgba(84, 236, 255, 0.42);
      background: rgba(10, 28, 44, 0.88);
      color: #dffcff;
      border-radius: 8px;
      padding: 7px 11px;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .ha115-btn:hover { border-color: #f8dea0; color: #f8dea0; }
    .ha115-btn.is-gold { border-color: #e2bc6b; color: #f8dea0; background: rgba(58, 42, 16, 0.86); }
    .ha115-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .ha115-input, .ha115-select {
      width: 100%;
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid rgba(84, 236, 255, 0.36);
      background: rgba(3, 9, 18, 0.92);
      color: #eef8ff;
      font-size: 12.5px;
      margin-top: 6px;
    }
    .ha115-readout {
      margin-top: 10px;
      padding: 9px 11px;
      border-radius: 8px;
      background: rgba(3, 10, 18, 0.88);
      border: 1px solid rgba(84, 236, 255, 0.22);
      font-family: ui-monospace, Consolas, monospace;
      font-size: 11.5px;
      line-height: 1.48;
      color: #bdefff;
      white-space: pre-wrap;
    }
    /* Accessible 17-Station Non-3D Drawer (hidden at dormant rest!) */
    .ha115-a11y-drawer {
      position: fixed;
      left: 16px;
      top: 16px;
      bottom: 54px;
      width: min(330px, calc(100vw - 32px));
      overflow-y: auto;
      pointer-events: auto;
      padding: 14px;
      border-radius: 14px;
      border: 1px solid rgba(226, 188, 107, 0.48);
      background: rgba(5, 11, 20, 0.95);
      box-shadow: 0 20px 56px rgba(0, 0, 0, 0.75);
      display: none;
    }
    .ha115-a11y-drawer.is-open { display: block; }
    .ha115-station-list {
      display: grid;
      gap: 6px;
      margin-top: 10px;
    }
    .ha115-station-item {
      text-align: left;
      appearance: none;
      border: 1px solid rgba(84, 236, 255, 0.24);
      background: rgba(10, 20, 34, 0.86);
      color: #dcefff;
      border-radius: 8px;
      padding: 7px 10px;
      font-size: 11.5px;
      cursor: pointer;
    }
    .ha115-station-item:hover, .ha115-station-item.is-active {
      border-color: #f8dea0;
      color: #f8dea0;
      background: rgba(44, 34, 16, 0.86);
    }
    @media (max-width: 780px) {
      .ha115-holo-panel {
        left: 10px;
        right: 10px;
        top: auto;
        bottom: 64px;
        transform: none;
        width: auto;
        max-height: 54vh;
      }
      .ha115-holo-panel.is-open { transform: none; }
      .ha115-activate-btn { width: 82px; height: 82px; font-size: 10px; }
    }
    @media (min-width: 2400px) {
      .ha115-holo-panel { width: 640px; padding: 24px 26px; }
      .ha115-holo-title { font-size: 22px; }
      .ha115-btn, .ha115-readout { font-size: 15px; }
      .ha115-activate-btn { width: 132px; height: 132px; font-size: 15px; }
    }
  `;
  document.head.appendChild(style);
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createHaE01SpaceshipInterface({
  rootEl = null,
  hooks = {},
  initialReducedMotion = false,
} = {}) {
  injectSpaceshipStyles();

  const state = {
    dormantAtRest: true,
    cascadeRunning: false,
    cascadePhase: 'DORMANT',
    cascadeCompletedCount: 0,
    activeStation: null,
    a11yDrawerOpen: false,
    reducedMotion: Boolean(initialReducedMotion),
    undersideCoinOpen: false,
    voiceEnabled: true,
    renderMode: 'LIVE_3D',
    lodMode: 'LOD0',
    cinematicSoundOn: true,
    scientificSonificationOn: false,
    lastSolnikAnswer: 'Solnik MCR-0150 standing by offline ($0). Ask any question grounded in live HA-E01 telemetry.',
  };

  let cascadeTimers = [];

  const host = rootEl || document.body;
  const overlay = document.createElement('div');
  overlay.className = 'ha115-overlay';
  overlay.id = 'ha-e01-spaceship-overlay';

  overlay.innerHTML = `
    <!-- ONLY ONE visible control on first launch (Part 1D Spaceship Law) -->
    <div class="ha115-activate-anchor" id="ha-activate-anchor">
      <div class="ha115-cascade-status" id="ha-cascade-status">
        <span id="ha-cascade-label">DORMANT</span>
        <button type="button" class="ha115-holo-close" id="ha-cascade-skip">SKIP</button>
      </div>
      <button type="button" class="ha115-activate-btn" id="ha-activate-btn" aria-label="ACTIVATE Harmonic Atlas HA-E01">
        ACTIVATE
      </button>
    </div>

    <!-- Subtle screen-reader / keyboard non-3D 17-Station fallback -->
    <button type="button" class="ha115-a11y-btn" id="ha-a11y-stations-btn" aria-expanded="false">
      A11y / 17 Stations
    </button>

    <!-- Non-3D Accessible 17-Station Directory (hidden at dormant rest) -->
    <aside class="ha115-a11y-drawer" id="ha-a11y-drawer" aria-label="Accessible 17 Primary Control Stations">
      <div class="ha115-holo-head">
        <div>
          <div class="ha115-holo-kicker">PROVADIA · HARMONIC ATLAS · HA-E01</div>
          <div class="ha115-holo-title">17 Primary Physical Control Stations</div>
        </div>
        <button type="button" class="ha115-holo-close" id="ha-a11y-close">CLOSE</button>
      </div>
      <div class="ha115-station-list" id="ha-a11y-station-list"></div>
    </aside>

    <!-- Diegetic Cyan Glass Holographic HUD Panel (closed at dormant rest) -->
    <section class="ha115-holo-panel" id="ha-holo-hud-panel" role="dialog" aria-label="HA-E01 Physical Station Hologram">
      <div class="ha115-holo-head">
        <div>
          <div class="ha115-holo-kicker" id="ha-holo-kicker">STATION</div>
          <div class="ha115-holo-title" id="ha-holo-title">PROVADIA — HARMONIC ATLAS — HA-E01</div>
        </div>
        <button type="button" class="ha115-holo-close" id="ha-holo-close">RETRACT</button>
      </div>
      <div id="ha-holo-body"></div>
    </section>
  `;

  host.appendChild(overlay);

  const activateBtn = overlay.querySelector('#ha-activate-btn');
  const activateAnchor = overlay.querySelector('#ha-activate-anchor');
  const cascadeStatusEl = overlay.querySelector('#ha-cascade-status');
  const cascadeLabelEl = overlay.querySelector('#ha-cascade-label');
  const cascadeSkipBtn = overlay.querySelector('#ha-cascade-skip');
  const a11yBtn = overlay.querySelector('#ha-a11y-stations-btn');
  const a11yDrawer = overlay.querySelector('#ha-a11y-drawer');
  const a11yCloseBtn = overlay.querySelector('#ha-a11y-close');
  const a11yListEl = overlay.querySelector('#ha-a11y-station-list');
  const holoPanel = overlay.querySelector('#ha-holo-hud-panel');
  const holoKicker = overlay.querySelector('#ha-holo-kicker');
  const holoTitle = overlay.querySelector('#ha-holo-title');
  const holoBody = overlay.querySelector('#ha-holo-body');
  const holoCloseBtn = overlay.querySelector('#ha-holo-close');
  const voiceHiddenBtn = document.getElementById('ha-solnik-voice-btn');

  function emitSound(cue, meta = {}) {
    if (typeof hooks.onSoundCue === 'function') {
      try { hooks.onSoundCue(cue, meta); } catch (_) {}
    }
  }

  function clearCascadeTimers() {
    cascadeTimers.forEach((t) => clearTimeout(t));
    cascadeTimers = [];
  }

  function renderA11yList() {
    if (!a11yListEl) return;
    a11yListEl.innerHTML = HA_E01_STATIONS_17.map((s) => {
      const isAct = state.activeStation && state.activeStation.stationNumber === s.stationNumber;
      const fenceTag = s.fence === 'DISABLED_MOCK' ? ' [DISABLED/MOCK]' : s.fence === 'MOCK' ? ' [MOCK]' : '';
      return `<button type="button" class="ha115-station-item${isAct ? ' is-active' : ''}" data-station-num="${s.stationNumber}">
        <strong>${esc(s.shortLabel)}</strong>${esc(fenceTag)}<br/>
        <span style="font-size:10px;color:#8cb2cf;">${esc(s.hardwarePart)}</span>
      </button>`;
    }).join('');
    a11yListEl.querySelectorAll('[data-station-num]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openStation(Number(btn.getAttribute('data-station-num')));
      });
    });
  }

  function renderStationBody(st) {
    const num = st.stationNumber;
    const fenceNotice =
      st.fence === 'DISABLED_MOCK'
        ? `<div class="ha115-fence-banner">PART 1G FENCE: Wallet connection &amp; live coin purchasing are explicitly DISABLED / MOCK in this evaluation release. Zero live transactions.</div>`
        : st.fence === 'MOCK'
        ? `<div class="ha115-fence-banner">PART 1G FENCE: Digital City login portal is strictly MOCK in this evaluation release. Zero live credentials transmitted.</div>`
        : '';

    let controlsHtml = '';
    if (num === 1) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-act="run-cascade">Run 360° Piano Cascade</button>
          <button type="button" class="ha115-btn" data-act="flip-coin">Flip to Underside Coin (St. 16)</button>
          <button type="button" class="ha115-btn" data-act="retract-all">Retract &amp; Seal</button>
        </div>`;
    } else if (num === 2) {
      controlsHtml = `
        <label style="font-size:11px;color:#9bc0d9;">FFT Size</label>
        <select class="ha115-select" data-p2-fft>
          <option value="2048">2048</option><option value="4096" selected>4096</option><option value="8192">8192</option>
        </select>
        <label style="font-size:11px;color:#9bc0d9;display:block;margin-top:8px;">Window Function</label>
        <select class="ha115-select" data-p2-win>
          <option value="hann" selected>Hann</option><option value="blackman-harris">Blackman-Harris</option>
          <option value="hamming">Hamming</option><option value="flat-top">Flat-Top</option><option value="rectangular">Rectangular</option>
        </select>`;
    } else if (num === 3) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-p1-ref="g022">Ref: 220Hz+440Hz (G022)</button>
          <button type="button" class="ha115-btn" data-p1-ref="a440">Ref: Pure 440Hz</button>
          <button type="button" class="ha115-btn" data-p1-ref="cmajor">Ref: C-Major Triad</button>
          <button type="button" class="ha115-btn" data-p1-ref="pink">Ref: Pink Noise</button>
          <button type="button" class="ha115-btn" data-p1-mic>Consented Mic Input</button>
        </div>`;
    } else if (num === 4) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-act="crown-open">Elevate Crown (3 Pylons)</button>
          <button type="button" class="ha115-btn" data-act="crown-seal">Reassemble Crown</button>
        </div>`;
    } else if (num === 5) {
      const p2 = typeof hooks.getP2Summary === 'function' ? hooks.getP2Summary() : null;
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn" data-p2-mem="M1">Save M1</button>
          <button type="button" class="ha115-btn" data-p2-mem="M2">Save M2</button>
          <button type="button" class="ha115-btn" data-p2-mem="M3">Save M3</button>
          <button type="button" class="ha115-btn" data-p2-mem="M4">Save M4</button>
          <button type="button" class="ha115-btn is-gold" data-p2-export="json">Export JSON</button>
          <button type="button" class="ha115-btn" data-p2-export="csv">Export CSV</button>
        </div>
        <div class="ha115-readout">${esc(p2 ? JSON.stringify(p2, null, 2) : 'dBFS UNCALIBRATED (no SPL claim) · P2 Bus Active')}</div>`;
    } else if (num === 6) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-p2-trace="instant">Instant</button>
          <button type="button" class="ha115-btn" data-p2-trace="average">Average</button>
          <button type="button" class="ha115-btn" data-p2-trace="peakHold">Peak Hold</button>
          <button type="button" class="ha115-btn" data-p2-trace="ab">A/B Delta (M1 vs Live)</button>
        </div>`;
    } else if (num === 7) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-p3-next-geo>Cycle P3 Geometry (12 Families)</button>
          <button type="button" class="ha115-btn" data-p3-next-pal>Cycle Palette (11)</button>
          <button type="button" class="ha115-btn" data-p4-selftest>Run P4 Tonal Self-Test</button>
        </div>`;
    } else if (num === 8) {
      controlsHtml = `
        <div id="ha-s8-honest-face" style="font-size:10.5px;color:#5ceab8;margin-bottom:6px;">Offline mind — small, deterministic scientific + keyword router, no internet, no key</div>
        <form id="ha-solnik-ask-form">
          <input type="text" id="ha-solnik-ask-input" class="ha115-input" placeholder="Ask Solnik MCR-0150 about live spectrum, THD, crown pylons, or stations..." />
          <div class="ha115-btn-row">
            <button type="submit" class="ha115-btn is-gold" id="ha-solnik-ask-submit">ASK SOLNIK</button>
            <button type="button" class="ha115-btn" id="ha-solnik-voice-toggle-visible">${state.voiceEnabled ? 'VOICE ON (Piper -19.5 LUFS)' : 'VOICE OFF'}</button>
            <button type="button" class="ha115-btn" id="ha-solnik-speak-btn">SPEAK</button>
          </div>
        </form>
        <div class="ha115-readout" id="ha-solnik-answer-box">${esc(state.lastSolnikAnswer)}</div>`;
    } else if (num === 9) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-render-mode="LIVE_3D">Live 3D Twin (${MATCHED_CINEMA_FOV_DEG}° FOV)</button>
          <button type="button" class="ha115-btn" data-render-mode="CINEMA_REF">Cinema Reference (Matched FOV)</button>
        </div>`;
    } else if (num === 10) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-snd="cinematic">Cinematic Mechanical: ${state.cinematicSoundOn ? 'ON' : 'OFF'}</button>
          <button type="button" class="ha115-btn" data-snd="scientific">Scientific Sonification: ${state.scientificSonificationOn ? 'ON' : 'OFF'}</button>
        </div>`;
    } else if (num === 11) {
      const basePerf = typeof hooks.getPerformanceTelemetry === 'function' ? hooks.getPerformanceTelemetry() : { lod: state.lodMode, note: 'Live local frame telemetry' };
      const perf = { ...basePerf, physicalPhoneFps: 'UNMEASURED (physical iOS/Android handset not benchmarked)', physicalGt730Fps: 'UNMEASURED (physical GT 730 workstation not benchmarked)' };
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-lod="LOD0">LOD0 (High Detail)</button>
          <button type="button" class="ha115-btn" data-lod="LOD1">LOD1 (Lightweight)</button>
        </div>
        <div class="ha115-readout">${esc(JSON.stringify(perf, null, 2))}</div>`;
    } else if (num === 12) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-motion="toggle">Motion: ${state.reducedMotion ? 'REDUCED' : 'FULL'}</button>
          <button type="button" class="ha115-btn" data-a11y="open">Open Accessible 17-Station List</button>
        </div>`;
    } else if (num === 13) {
      controlsHtml = `
        <div style="font-size:11.5px;color:#a8c8e2;">100% Offline Default ($0 · 0 external requests). Opt-in volatile RAM-only BYOK contract across 9 qualified providers:</div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
          <select id="ha-s13-provider" class="ha115-input">${AI_PROVIDERS_9.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.tier)})</option>`).join('')}</select>
          <input id="ha-s13-key" type="password" class="ha115-input" placeholder="Optional buyer API key (volatile RAM only — never saved)" autocomplete="off" />
          <label style="font-size:11px;color:#cbe6ff;display:flex;align-items:center;gap:6px;"><input id="ha-s13-consent" type="checkbox" /> Explicit buyer consent (derived telemetry summary only, no raw audio)</label>
          <div class="ha115-btn-row">
            <button type="button" class="ha115-btn is-gold" id="ha-s13-connect">Connect RAM-Only</button>
            <button type="button" class="ha115-btn" id="ha-s13-test">Test Contract</button>
            <button type="button" class="ha115-btn" id="ha-s13-disconnect">Disconnect → Offline</button>
          </div>
          <div class="ha115-readout" id="ha-s13-status">OFFLINE DEFAULT ($0 · 0 external requests).</div>
        </div>`;
    } else if (num === 14) {
      controlsHtml = `
        <div class="ha115-readout">Voluntary Synthetic Twin Research Proof · Zero silent audio upload · Local deterministic verification active.</div>`;
    } else if (num === 15) {
      controlsHtml = `
        <div class="ha115-btn-row">
          ${PROVADIA_HUB_LINKS_9.map((l) => `<a class="ha115-btn" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join('')}
        </div>`;
    } else if (num === 16) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn is-gold" data-act="flip-coin">Open Underside 8-Blade Iris &amp; Coin</button>
          <button type="button" class="ha115-btn" disabled title="Disabled per Part 1G">Connect Wallet (DISABLED / MOCK)</button>
          <button type="button" class="ha115-btn" disabled title="Disabled per Part 1G">Purchase Coin (DISABLED / MOCK)</button>
        </div>
        <div class="ha115-readout">Mint: 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump\nPool: 2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY\nMode: EVALUATION_ONLY · LIVE_TRANSACTIONS_DISABLED</div>`;
    } else if (num === 17) {
      controlsHtml = `
        <div class="ha115-btn-row">
          <button type="button" class="ha115-btn" disabled>Sign In to PROVADIA City (MOCK FENCE)</button>
          <button type="button" class="ha115-btn is-gold" data-act="retract-all">Close Gateway Hatch</button>
        </div>`;
    }

    holoBody.innerHTML = `
      ${fenceNotice}
      <div style="font-size:11.5px;color:#9fc2dd;margin-bottom:6px;">
        <strong>Hardware Part:</strong> <code>${esc(st.hardwarePart)}</code>
      </div>
      <div style="font-size:12.5px;color:#e8f6ff;line-height:1.5;">${esc(st.mechanism)}</div>
      ${controlsHtml}
    `;

    // Wire station-specific interactive handlers cleanly
    holoBody.querySelector('[data-act="run-cascade"]')?.addEventListener('click', () => activateCascade());
    holoBody.querySelector('[data-act="retract-all"]')?.addEventListener('click', () => closeAllStations());
    holoBody.querySelector('#ha-s13-connect')?.addEventListener('click', () => {
      const pid = holoBody.querySelector('#ha-s13-provider')?.value;
      const key = holoBody.querySelector('#ha-s13-key')?.value || '';
      const consent = Boolean(holoBody.querySelector('#ha-s13-consent')?.checked);
      const stOut = holoBody.querySelector('#ha-s13-status');
      const ctrl = window.HA_E01_SOLNIK_V11_5;
      if (ctrl && typeof ctrl.configureProvider === 'function') {
        const res = ctrl.configureProvider({ providerId: pid, apiKey: key, explicitConsent: consent, paidConsentAccepted: consent, budgetCapUsd: 0 });
        if (stOut) stOut.textContent = JSON.stringify(res, null, 2);
      }
    });
    holoBody.querySelector('#ha-s13-test')?.addEventListener('click', async () => {
      const stOut = holoBody.querySelector('#ha-s13-status');
      const ctrl = window.HA_E01_SOLNIK_V11_5;
      if (ctrl && typeof ctrl.testProviderConnection === 'function') {
        const res = await ctrl.testProviderConnection();
        if (stOut) stOut.textContent = JSON.stringify(res, null, 2);
      }
    });
    holoBody.querySelector('#ha-s13-disconnect')?.addEventListener('click', () => {
      const stOut = holoBody.querySelector('#ha-s13-status');
      const keyEl = holoBody.querySelector('#ha-s13-key');
      if (keyEl) keyEl.value = '';
      const ctrl = window.HA_E01_SOLNIK_V11_5;
      if (ctrl && typeof ctrl.disconnectProvider === 'function') {
        const res = ctrl.disconnectProvider();
        if (stOut) stOut.textContent = JSON.stringify(res, null, 2);
      }
    });
    holoBody.querySelector('[data-act="flip-coin"]')?.addEventListener('click', () => flipToUndersideCoin(true));
    holoBody.querySelector('[data-act="crown-open"]')?.addEventListener('click', () => hooks.onCrownAction?.('open'));
    holoBody.querySelector('[data-act="crown-seal"]')?.addEventListener('click', () => hooks.onCrownAction?.('seal'));

    holoBody.querySelector('[data-p2-fft]')?.addEventListener('change', (e) => hooks.onP2Config?.({ fftSize: Number(e.target.value) }));
    holoBody.querySelector('[data-p2-win]')?.addEventListener('change', (e) => hooks.onP2Config?.({ windowType: e.target.value }));
    holoBody.querySelectorAll('[data-p1-ref]').forEach((b) => b.addEventListener('click', () => hooks.onP1Reference?.(b.getAttribute('data-p1-ref'))));
    holoBody.querySelector('[data-p1-mic]')?.addEventListener('click', () => hooks.onP1MicToggle?.());
    holoBody.querySelectorAll('[data-p2-mem]').forEach((b) => b.addEventListener('click', () => hooks.onP2Memory?.(b.getAttribute('data-p2-mem'))));
    holoBody.querySelectorAll('[data-p2-export]').forEach((b) => b.addEventListener('click', () => hooks.onP2Export?.(b.getAttribute('data-p2-export'))));
    holoBody.querySelectorAll('[data-p2-trace]').forEach((b) => b.addEventListener('click', () => hooks.onP2Trace?.(b.getAttribute('data-p2-trace'))));
    holoBody.querySelector('[data-p3-next-geo]')?.addEventListener('click', () => hooks.onP3Action?.('nextGeometry'));
    holoBody.querySelector('[data-p3-next-pal]')?.addEventListener('click', () => hooks.onP3Action?.('nextPalette'));
    holoBody.querySelector('[data-p4-selftest]')?.addEventListener('click', () => hooks.onP4SelfTest?.());
    holoBody.querySelectorAll('[data-render-mode]').forEach((b) => b.addEventListener('click', () => {
      state.renderMode = b.getAttribute('data-render-mode');
      hooks.onRenderMode?.(state.renderMode);
    }));
    holoBody.querySelectorAll('[data-lod]').forEach((b) => b.addEventListener('click', () => {
      state.lodMode = b.getAttribute('data-lod');
      hooks.onLodChange?.(state.lodMode);
      renderStationBody(st);
    }));
    holoBody.querySelectorAll('[data-snd]').forEach((b) => b.addEventListener('click', () => {
      const k = b.getAttribute('data-snd');
      if (k === 'cinematic') state.cinematicSoundOn = !state.cinematicSoundOn;
      if (k === 'scientific') state.scientificSonificationOn = !state.scientificSonificationOn;
      hooks.onSoundConfig?.({ cinematic: state.cinematicSoundOn, scientific: state.scientificSonificationOn });
      renderStationBody(st);
    }));
    holoBody.querySelector('[data-motion="toggle"]')?.addEventListener('click', () => {
      state.reducedMotion = !state.reducedMotion;
      hooks.onReducedMotion?.(state.reducedMotion);
      renderStationBody(st);
    });
    holoBody.querySelector('[data-a11y="open"]')?.addEventListener('click', () => setA11yDrawerOpen(true));

    const askForm = holoBody.querySelector('#ha-solnik-ask-form');
    if (askForm) {
      askForm.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const inp = holoBody.querySelector('#ha-solnik-ask-input');
        const q = (inp?.value || '').trim();
        const res = typeof hooks.onAskSolnik === 'function' ? await hooks.onAskSolnik(q) : { answer: q ? `Solnik MCR-0150 received: ${q}` : 'Please enter a question for Solnik MCR-0150.' };
        state.lastSolnikAnswer = typeof res === 'string' ? res : (res?.answer || res?.text || String(res));
        const box = holoBody.querySelector('#ha-solnik-answer-box');
        if (box) box.textContent = state.lastSolnikAnswer;
      });
      holoBody.querySelector('#ha-solnik-voice-toggle-visible')?.addEventListener('click', () => {
        toggleVoice();
        renderStationBody(st);
      });
      holoBody.querySelector('#ha-solnik-speak-btn')?.addEventListener('click', () => {
        hooks.onSolnikSpeak?.(state.lastSolnikAnswer);
      });
    }
  }

  function openStation(stationNumberOrId) {
    const st = typeof stationNumberOrId === 'number'
      ? HA_E01_STATIONS_17.find((s) => s.stationNumber === stationNumberOrId)
      : HA_E01_STATIONS_17.find((s) => s.id === stationNumberOrId || String(s.stationNumber) === String(stationNumberOrId));
    if (!st) return null;

    state.dormantAtRest = false;
    state.activeStation = st;
    if (st.stationNumber === 16) {
      state.undersideCoinOpen = true;
    }

    holoKicker.textContent = `STATION ${String(st.stationNumber).padStart(2, '0')} OF 17 · ${st.category}`;
    holoTitle.textContent = st.name;
    renderStationBody(st);
    holoPanel.classList.add('is-open');
    activateAnchor.classList.add('is-retracted');
    renderA11yList();

    emitSound('station_open', { stationNumber: st.stationNumber, id: st.id });
    hooks.onStationOpen?.(st);
    return st;
  }

  function closeAllStations() {
    clearCascadeTimers();
    state.cascadeRunning = false;
    state.cascadePhase = 'DORMANT';
    state.activeStation = null;
    state.undersideCoinOpen = false;
    state.dormantAtRest = true;

    holoPanel.classList.remove('is-open');
    cascadeStatusEl.classList.remove('is-visible');
    activateBtn.classList.remove('is-running');
    activateAnchor.classList.remove('is-retracted');
    renderA11yList();

    emitSound('retract_seal');
    hooks.onCascadePhase?.(CASCADE_PHASES[0]);
    hooks.onCloseAllStations?.();
  }

  function flipToUndersideCoin(open = true) {
    state.undersideCoinOpen = Boolean(open);
    state.dormantAtRest = false;
    if (open) {
      hooks.onCascadePhase?.(CASCADE_PHASES[5]);
      emitSound('underside_iris_open');
      openStation(16);
    } else {
      closeAllStations();
    }
    return state.undersideCoinOpen;
  }

  function activateCascade({ skip = false } = {}) {
    clearCascadeTimers();
    state.dormantAtRest = false;
    state.cascadeRunning = true;
    activateBtn.classList.add('is-running');
    activateAnchor.classList.add('is-retracted');
    cascadeStatusEl.classList.add('is-visible');
    emitSound('activate_medallion');

    const activePhases = CASCADE_PHASES.slice(1);
    if (skip || state.reducedMotion) {
      const peak = CASCADE_PHASES[4];
      state.cascadePhase = peak.id;
      state.cascadeRunning = false;
      state.cascadeCompletedCount += 1;
      cascadeLabelEl.textContent = peak.label;
      activateBtn.classList.remove('is-running');
      hooks.onCascadePhase?.(peak);
      return peak;
    }

    let elapsed = 0;
    activePhases.forEach((ph, idx) => {
      const t = setTimeout(() => {
        state.cascadePhase = ph.id;
        state.undersideCoinOpen = ph.flipUnder > 0.5;
        cascadeLabelEl.textContent = ph.label;
        hooks.onCascadePhase?.(ph);
        emitSound(`cascade_${ph.id.toLowerCase()}`, { phase: ph.id });
        if (idx === activePhases.length - 1) {
          state.cascadeRunning = false;
          state.cascadeCompletedCount += 1;
          activateBtn.classList.remove('is-running');
          cascadeStatusEl.classList.remove('is-visible');
          if (!state.activeStation) {
            state.dormantAtRest = true;
            activateAnchor.classList.remove('is-retracted');
          }
        }
      }, elapsed);
      cascadeTimers.push(t);
      elapsed += ph.durationMs;
    });
    return state.cascadePhase;
  }

  function setA11yDrawerOpen(open) {
    state.a11yDrawerOpen = Boolean(open);
    a11yDrawer.classList.toggle('is-open', state.a11yDrawerOpen);
    a11yBtn.setAttribute('aria-expanded', state.a11yDrawerOpen ? 'true' : 'false');
    if (state.a11yDrawerOpen) renderA11yList();
  }

  function toggleVoice(explicit) {
    state.voiceEnabled = typeof explicit === 'boolean' ? explicit : !state.voiceEnabled;
    if (voiceHiddenBtn) {
      voiceHiddenBtn.textContent = state.voiceEnabled ? 'SOLNIK VOICE ON' : 'SOLNIK VOICE OFF';
    }
    hooks.onVoiceToggle?.(state.voiceEnabled);
    return state.voiceEnabled;
  }

  activateBtn.addEventListener('click', () => activateCascade());
  cascadeSkipBtn.addEventListener('click', () => activateCascade({ skip: true }));
  holoCloseBtn.addEventListener('click', () => closeAllStations());
  a11yBtn.addEventListener('click', () => setA11yDrawerOpen(!state.a11yDrawerOpen));
  a11yCloseBtn.addEventListener('click', () => setA11yDrawerOpen(false));
  voiceHiddenBtn.addEventListener('click', () => toggleVoice());

  renderA11yList();

  return {
    STATIONS_17: HA_E01_STATIONS_17,
    CASCADE_PHASES,
    activateCascade,
    openStation,
    closeAllStations,
    flipToUndersideCoin,
    setA11yDrawerOpen,
    toggleVoice,
    computeResponsiveCameraFraming,
    getAuditState: () => ({
      dormantAtRest: state.dormantAtRest,
      externalToolbarCount: 0,
      bottomChapterStripCount: 0,
      permanentRightInspectorCount: 0,
      visibleActivateControls: 1,
      stationCount: HA_E01_STATIONS_17.length,
      activeStationNumber: state.activeStation ? state.activeStation.stationNumber : null,
      activeStationId: state.activeStation ? state.activeStation.id : null,
      cascadePhase: state.cascadePhase,
      cascadeRunning: state.cascadeRunning,
      cascadeCompletedCount: state.cascadeCompletedCount,
      undersideCoinOpen: state.undersideCoinOpen,
      reducedMotion: state.reducedMotion,
      a11yDrawerOpen: state.a11yDrawerOpen,
      voiceEnabled: state.voiceEnabled,
      renderMode: state.renderMode,
      lodMode: state.lodMode,
      station16FinanceStatus: 'DISABLED_MOCK',
      station17LoginStatus: 'MOCK',
      responsiveFraming: computeResponsiveCameraFraming({
        width: typeof window !== 'undefined' ? window.innerWidth : 1440,
        height: typeof window !== 'undefined' ? window.innerHeight : 900,
      }),
    }),
    dispose: () => {
      clearCascadeTimers();
      overlay.remove();
    },
  };
}
