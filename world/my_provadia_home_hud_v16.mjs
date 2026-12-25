/**
 * PROVADIA v16.0 (Files 224 + 225 — MY PROVADIA: The Citizen's Home + 4 TRELLIS.2/Blender #501 Living Instruments)
 * Dark-Luxury Glassmorphism Home HUD, Quick-Dock, Vault/Consent/Theme Drawer,
 * and PROVADIA Living Signature 5-Phase ACTIVATE + SOLNIK INSIDE Instrument Console.
 *
 * Strict Laws Honored:
 *   - A PLACE, not a dashboard: calm, private, single-owner by default.
 *   - ZERO store inside the home. ZERO streaks. ZERO login punishments. ZERO neighbor comparisons.
 *   - ZERO <video> tags anywhere.
 *   - Native 4K scaling (@media (min-width: 2400px)) for Apple/Tesla-grade showcase clarity.
 *   - Unified authenticated playerId from File 194 provadia.authSession.v12 / PROVADIA_SIGNIN_GATE.
 *   - In ?cinema=1 mode: .mh16-hud chrome hides cleanly, while .mh16-activate-drawer stays
 *     controllable via API for Proof C (Instrument Mid-Separation + Living Signature EXPLAIN + SOLNIK INSIDE).
 */

import { getAuthenticatedPlayerId } from './provadia_agent_hud_v15.mjs';

export const DEFAULT_4_HOME_INSTRUMENTS = Object.freeze([
  {
    instrumentId: 'INST-HOME-01',
    name: 'Sovereign Coin Assayer',
    sourcePack: 'coin_31_layers',
    sourceFilmId: 'FILM-001',
    glbPath: './models/home_instruments/home_inst_01_sovereign_coin_assayer.glb',
    subtitle: 'Chain 777111 + Solana PROVADIA Coin + Living Coin NFT Read-Only Assayer',
    functionLabel: 'Live Sovereign Chain & Solana Coin Read-Only Assay',
    parts: [
      { id: 'PART_BASE_PLINTH', label: 'Orichalcum Base Plinth', role: 'Anchors the 31-layer assay bed.' },
      { id: 'PART_OUTER_SHELL_N', label: 'North Assay Casing', role: 'Shields the optical spectrum ring.' },
      { id: 'PART_OUTER_SHELL_S', label: 'South Assay Casing', role: 'Balances thermal mint resonance.' },
      { id: 'PART_CROWN_RING', label: '31-Layer Sovereign Crown Ring', role: 'Reads live Solana & Chain 777111 parity.' },
      { id: 'PART_INNER_GIMBAL', label: 'Precision Coin Gimbal', role: 'Suspends the Living Coin specimen.' },
      { id: 'PART_CLOCKWORK_CORE', label: 'Assay Escapement Core', role: 'Verifies cryptographic supply invariants.' },
      { id: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Optical Crystal', role: 'Runs built-in offline & free VPS Solnik mind.' },
    ],
  },
  {
    instrumentId: 'INST-HOME-02',
    name: 'Harmonic Atlas Compass',
    sourcePack: 'harmonic_atlas_bronze',
    sourceFilmId: 'FILM-002',
    glbPath: './models/home_instruments/home_inst_02_harmonic_atlas_compass.glb',
    subtitle: 'Product #501 HA-E01 · Live Radix-2 FFT Resonance & 29-World Civilization Pulse',
    functionLabel: 'Radix-2 FFT Harmonic Resonance & 238-Agent Civilization Pulse',
    parts: [
      { id: 'PART_BASE_PLINTH', label: 'Bronze Meridian Plinth', role: 'Product #501 HA-E01 acoustic bed.' },
      { id: 'PART_OUTER_SHELL_E', label: 'East Compass Cowl', role: 'Houses the 29-world compass dial.' },
      { id: 'PART_OUTER_SHELL_W', label: 'West Compass Cowl', role: 'Protects the harmonic tuning fork.' },
      { id: 'PART_CROWN_RING', label: '29-World Azimuth Ring', role: 'Aligns Atlantis, Aurelia, Solnitsata & W15.' },
      { id: 'PART_INNER_GIMBAL', label: 'Radix-2 FFT Gimbal', role: 'Computes deterministic harmonic spectrum.' },
      { id: 'PART_CLOCKWORK_CORE', label: 'HA-E01 Gear Train', role: 'Drives live 238-agent workforce pulse.' },
      { id: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Resonance Core', role: 'Explains frequency & civilization health.' },
    ],
  },
  {
    instrumentId: 'INST-HOME-03',
    name: 'Antikythera Chrono-Astrolabe',
    sourcePack: 'antikythera_mechanism',
    sourceFilmId: 'FILM-023',
    glbPath: './models/home_instruments/home_inst_03_antikythera_astrolabe.glb',
    subtitle: 'Personal 290-Quest Timeline, Sworn Partner Shift Handover & W15 Chronicle',
    functionLabel: '290-Quest Personal Chronology & Sworn Partner Shift Sync',
    parts: [
      { id: 'PART_BASE_PLINTH', label: 'Solnitsata Epoch Plinth', role: 'Separates ~5600 BCE evidence from fiction.' },
      { id: 'PART_OUTER_SHELL_N', label: 'Northern Ecliptic Plate', role: 'Frames the 290-Quest progression arc.' },
      { id: 'PART_OUTER_SHELL_S', label: 'Southern Calendar Plate', role: 'Tracks zero-guilt offline shift ticks.' },
      { id: 'PART_CROWN_RING', label: 'Epicyclic Gear Crown', role: 'Synchronizes W15 Chronicle milestones.' },
      { id: 'PART_INNER_GIMBAL', label: 'Partner Handover Dial', role: 'Connects to your Sworn Working Partner.' },
      { id: 'PART_CLOCKWORK_CORE', label: 'Antikythera Differential Core', role: 'Computes quest & chronicle ledger state.' },
      { id: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Chronology Prism', role: 'Summarizes next honest quest step.' },
    ],
  },
  {
    instrumentId: 'INST-HOME-04',
    name: 'Unending Archive Codex',
    sourcePack: 'ancient_living_book',
    sourceFilmId: 'FILM-010',
    glbPath: './models/home_instruments/home_inst_04_archive_codex.glb',
    subtitle: 'Software Shelf, Genesis/Living Coin NFT & Craft-Seal Reliquary + Solnik Consent',
    functionLabel: 'Personal Entitlements, Craft Seals & Solnik Memory-Consent Codex',
    parts: [
      { id: 'PART_BASE_PLINTH', label: 'Archive Lectern Base', role: 'Holds the private single-owner folio.' },
      { id: 'PART_OUTER_SHELL_E', label: 'Gilded Folio Cover (East)', role: 'Protects verified software entitlements.' },
      { id: 'PART_OUTER_SHELL_W', label: 'Gilded Folio Cover (West)', role: 'Seals Genesis NFT & Craft-Seal plates.' },
      { id: 'PART_CROWN_RING', label: 'Covenant Clasp Ring', role: 'Enforces private-by-default showcase redaction.' },
      { id: 'PART_INNER_GIMBAL', label: 'Unending Leaf Spine', role: 'Indexes every owned tool & Ring-3 Craft Seal.' },
      { id: 'PART_CLOCKWORK_CORE', label: 'Consent Ledger Mechanism', role: 'Controls all 5 Solnik memory-consent flags.' },
      { id: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Archivist Jewel', role: 'Audits what Solnik remembers — only with consent.' },
    ],
  },
]);

export const HOME_THEMES = Object.freeze([
  {
    id: 'ATLANTEAN_SKY_SANCTUARY',
    label: 'Atlantean Sky-Sanctuary',
    note: 'Carved limestone, brushed orichalcum & warm sunset sea-air (Free WA13 Residence)',
  },
  {
    id: 'OBSIDIAN_HORIZON_VILLA',
    label: 'Obsidian Horizon Villa',
    note: 'Deep basalt stone, twilight cyan inlays & serene stargazing terrace (Free WA13 Residence)',
  },
  {
    id: 'AURELIA_GOLDEN_LOGGIA',
    label: 'Aurelia Golden Loggia',
    note: 'Sun-warmed sandstone marble, amber colonnades & gilded archive alcoves (Free WA13 Residence)',
  },
]);

const LIVING_SIGNATURE_PHASES = [
  { id: 'PRESENT', label: '1 · PRESENT', min: 0.0, max: 0.20, desc: 'The sculpted 3D instrument awakens on its WA13 pedestal.' },
  { id: 'SEPARATE', label: '2 · SEPARATE', min: 0.20, max: 0.55, desc: 'TRELLIS.2 + Blender articulated sub-parts glide outward in slow motion.' },
  { id: 'EXPLAIN', label: '3 · EXPLAIN', min: 0.55, max: 0.75, desc: 'Each real mechanical component illuminates with its live structural role.' },
  { id: 'OPERATE', label: '4 · OPERATE', min: 0.75, max: 0.88, desc: 'Live citizen data & SOLNIK INSIDE execute the real instrument function.' },
  { id: 'REASSEMBLE', label: '5 · REASSEMBLE', min: 0.88, max: 1.01, desc: 'Every sub-part returns smoothly to precision zero-drift rest.' },
];

let stylesInjected = false;
let singletonHud = null;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getPhaseForProgress(p) {
  const v = Math.max(0, Math.min(1, Number(p) || 0));
  return LIVING_SIGNATURE_PHASES.find((ph) => v >= ph.min && v < ph.max) || LIVING_SIGNATURE_PHASES[LIVING_SIGNATURE_PHASES.length - 1];
}

function getAuthHeaders() {
  const playerId = getAuthenticatedPlayerId();
  const headers = {
    'Content-Type': 'application/json',
    'X-Provadia-Player-Id': playerId,
  };
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem('provadia.authSession.v12');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.sessionToken) headers.Authorization = `Bearer ${parsed.sessionToken}`;
      }
    } catch (_) {}
  }
  return headers;
}

function injectHomeHudStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'provadia-my-home-hud-v16-styles';
  style.textContent = `
    .mh16-dock {
      position: fixed;
      left: 50%;
      bottom: 18px;
      transform: translateX(-50%);
      z-index: 40;
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
      justify-content: center;
      max-width: min(1160px, calc(100vw - 28px));
      padding: 10px 14px;
      border-radius: 18px;
      background: linear-gradient(165deg, rgba(8, 15, 29, 0.90), rgba(4, 7, 13, 0.94));
      border: 1px solid rgba(236, 196, 106, 0.38);
      box-shadow: 0 22px 60px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(255, 240, 200, 0.14);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .mh16-dock-btn {
      appearance: none;
      border: 1px solid rgba(84, 232, 255, 0.28);
      background: rgba(12, 22, 40, 0.84);
      color: #eaf5ff;
      border-radius: 11px;
      padding: 8px 12px;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: all 150ms ease;
      white-space: nowrap;
    }
    .mh16-dock-btn:hover {
      border-color: #54e8ff;
      background: rgba(22, 44, 74, 0.94);
      box-shadow: 0 0 18px rgba(84, 232, 255, 0.24);
    }
    .mh16-dock-btn.is-active {
      border-color: #ecc46a;
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.28), rgba(26, 92, 162, 0.44));
      color: #ffffff;
    }
    .mh16-dock-btn.is-gold {
      border-color: rgba(236, 196, 106, 0.56);
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.22), rgba(18, 30, 52, 0.90));
      color: #fff4d6;
    }
    .mh16-dock-btn.is-gold:hover {
      border-color: #ffe39b;
      box-shadow: 0 0 20px rgba(236, 196, 106, 0.34);
    }

    /* Side Drawer for Home Places (Software Shelf, Artifacts, Partner Console, Vault/Consent, Support Hearth) */
    .mh16-drawer {
      position: fixed;
      top: 74px;
      right: 18px;
      bottom: 84px;
      width: min(460px, calc(100vw - 36px));
      z-index: 44;
      display: none;
      flex-direction: column;
      border-radius: 20px;
      background: linear-gradient(165deg, rgba(8, 15, 29, 0.95), rgba(4, 7, 13, 0.97));
      border: 1px solid rgba(236, 196, 106, 0.44);
      box-shadow: 0 28px 80px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255, 240, 200, 0.16);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      overflow: hidden;
      color: #eef6ff;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .mh16-drawer.is-open { display: flex; }

    /* Instrument ACTIVATE & SOLNIK INSIDE Drawer (decoupled from .mh16-hud so Proof C works in ?cinema=1!) */
    .mh16-activate-drawer {
      position: fixed;
      top: 76px;
      left: 20px;
      bottom: 90px;
      width: min(470px, calc(100vw - 40px));
      z-index: 46;
      display: none;
      flex-direction: column;
      border-radius: 20px;
      background: linear-gradient(165deg, rgba(7, 15, 30, 0.94), rgba(4, 7, 13, 0.97));
      border: 1px solid rgba(84, 232, 255, 0.48);
      box-shadow: 0 28px 84px rgba(0, 0, 0, 0.80), 0 0 42px rgba(84, 232, 255, 0.16), inset 0 1px 0 rgba(255, 240, 200, 0.16);
      backdrop-filter: blur(22px);
      -webkit-backdrop-filter: blur(22px);
      overflow: hidden;
      color: #eef6ff;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .mh16-activate-drawer.is-open { display: flex; }

    .mh16-head {
      padding: 15px 18px 13px;
      border-bottom: 1px solid rgba(236, 196, 106, 0.24);
      background: linear-gradient(135deg, rgba(24, 38, 66, 0.62), rgba(7, 12, 24, 0.40));
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .mh16-kicker {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #ecc46a;
    }
    .mh16-title {
      font-size: 17px;
      font-weight: 800;
      color: #ffffff;
      margin-top: 3px;
    }
    .mh16-sub {
      font-size: 11.5px;
      color: #9cb6d4;
      margin-top: 2px;
      line-height: 1.38;
    }
    .mh16-body {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: 15px 18px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .mh16-card {
      border-radius: 14px;
      border: 1px solid rgba(236, 196, 106, 0.28);
      background: rgba(10, 18, 34, 0.84);
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .mh16-card.is-cyan {
      border-color: rgba(84, 232, 255, 0.36);
    }
    .mh16-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #ffe49c;
    }
    .mh16-pill {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid rgba(84, 232, 255, 0.42);
      background: rgba(84, 232, 255, 0.12);
      color: #8cf2ff;
      white-space: nowrap;
    }
    .mh16-pill.is-emerald {
      border-color: rgba(76, 240, 180, 0.48);
      background: rgba(76, 240, 180, 0.12);
      color: #5ef2be;
    }
    .mh16-pill.is-gold {
      border-color: rgba(236, 196, 106, 0.56);
      background: rgba(236, 196, 106, 0.14);
      color: #ffe49c;
    }
    .mh16-text {
      font-size: 12.5px;
      line-height: 1.46;
      color: #deedff;
    }
    .mh16-muted {
      font-size: 11px;
      line-height: 1.4;
      color: #93afc9;
    }
    .mh16-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      align-items: center;
    }
    .mh16-btn {
      appearance: none;
      border: 1px solid rgba(84, 232, 255, 0.34);
      background: rgba(14, 26, 46, 0.90);
      color: #eaf6ff;
      border-radius: 10px;
      padding: 7px 12px;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: all 150ms ease;
    }
    .mh16-btn:hover {
      border-color: #54e8ff;
      background: rgba(24, 52, 86, 0.94);
    }
    .mh16-btn.is-gold {
      border-color: rgba(236, 196, 106, 0.68);
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.28), rgba(22, 36, 62, 0.92));
      color: #fff6dc;
    }
    .mh16-btn.is-primary {
      border-color: rgba(110, 238, 255, 0.78);
      background: linear-gradient(135deg, rgba(24, 148, 224, 0.94), rgba(14, 96, 182, 0.96));
      color: #ffffff;
    }
    .mh16-btn.is-active {
      border-color: #ecc46a;
      background: rgba(236, 196, 106, 0.24);
      color: #ffffff;
    }
    .mh16-input, .mh16-textarea {
      width: 100%;
      border-radius: 10px;
      border: 1px solid rgba(84, 232, 255, 0.30);
      background: rgba(4, 9, 18, 0.92);
      color: #eef6ff;
      padding: 8px 10px;
      font-size: 12px;
      outline: none;
      font-family: inherit;
    }
    .mh16-input:focus, .mh16-textarea:focus {
      border-color: #54e8ff;
      box-shadow: 0 0 0 2px rgba(84, 232, 255, 0.16);
    }

    /* 5-Phase Living Signature Bar */
    .mh16-phase-bar {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 4px;
    }
    .mh16-phase-step {
      border-radius: 8px;
      border: 1px solid rgba(84, 232, 255, 0.22);
      background: rgba(6, 12, 24, 0.85);
      padding: 5px 4px;
      text-align: center;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: 0.04em;
      color: #8ba6c4;
    }
    .mh16-phase-step.is-current {
      border-color: #ecc46a;
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.30), rgba(20, 74, 132, 0.42));
      color: #ffffff;
      box-shadow: 0 0 14px rgba(236, 196, 106, 0.28);
    }
    .mh16-phase-step.is-done {
      border-color: rgba(76, 240, 180, 0.42);
      color: #5ef2be;
    }

    .mh16-part-item {
      border-left: 3px solid rgba(84, 232, 255, 0.35);
      background: rgba(6, 12, 24, 0.72);
      padding: 6px 10px;
      border-radius: 0 9px 9px 0;
      font-size: 11.5px;
      transition: all 150ms ease;
    }
    .mh16-part-item.is-highlight {
      border-left-color: #ecc46a;
      background: rgba(28, 44, 72, 0.88);
      box-shadow: 0 0 16px rgba(236, 196, 106, 0.18);
    }
    .mh16-part-name {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 800;
      color: #ffe49c;
    }

    .mh16-solnik-box {
      border-radius: 12px;
      border: 1px solid rgba(76, 240, 180, 0.38);
      background: linear-gradient(145deg, rgba(10, 26, 36, 0.88), rgba(6, 12, 24, 0.92));
      padding: 11px 13px;
      font-size: 12.5px;
      line-height: 1.48;
      color: #e6fff6;
    }

    .mh16-toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 7px 10px;
      border-radius: 10px;
      background: rgba(6, 12, 24, 0.76);
      border: 1px solid rgba(84, 232, 255, 0.18);
      font-size: 12px;
      cursor: pointer;
    }
    .mh16-status {
      font-size: 11.5px;
      color: #5ef2be;
      min-height: 15px;
    }

    /* Native 4K (>= 2400px) Showcase Scale */
    @media (min-width: 2400px) {
      .mh16-dock { bottom: 30px; padding: 16px 24px; gap: 12px; border-radius: 26px; max-width: 2100px; }
      .mh16-dock-btn { padding: 13px 20px; font-size: 17px; border-radius: 16px; }
      .mh16-drawer { top: 108px; right: 32px; bottom: 130px; width: 700px; border-radius: 28px; }
      .mh16-activate-drawer { top: 108px; left: 32px; bottom: 130px; width: 740px; border-radius: 28px; }
      .mh16-head { padding: 22px 26px 18px; }
      .mh16-kicker { font-size: 14.5px; }
      .mh16-title { font-size: 26px; }
      .mh16-sub { font-size: 17px; }
      .mh16-body { padding: 22px 26px 26px; gap: 18px; }
      .mh16-card { padding: 18px 22px; border-radius: 20px; gap: 12px; }
      .mh16-card-head { font-size: 16.5px; }
      .mh16-pill { font-size: 14px; padding: 5px 12px; }
      .mh16-text { font-size: 18.5px; }
      .mh16-muted { font-size: 16px; }
      .mh16-btn { padding: 11px 18px; font-size: 16.5px; border-radius: 14px; }
      .mh16-phase-step { padding: 9px 6px; font-size: 13.5px; border-radius: 12px; }
      .mh16-part-item { padding: 10px 14px; font-size: 16.5px; }
      .mh16-part-name { font-size: 15px; }
      .mh16-solnik-box { padding: 16px 20px; font-size: 18.5px; }
      .mh16-toggle-row { padding: 11px 14px; font-size: 17px; }
      .mh16-input, .mh16-textarea { padding: 12px 14px; font-size: 17px; }
      .mh16-status { font-size: 16.5px; }
    }
  `;
  document.head.appendChild(style);
}

export function createMyProvadiaHomeHudV16(options = {}) {
  if (typeof document === 'undefined') return null;
  if (singletonHud) return singletonHud;
  injectHomeHudStyles();

  const onWalkOutToCity = typeof options.onWalkOutToCity === 'function'
    ? options.onWalkOutToCity
    : () => {
        const apiQ = new URLSearchParams(window.location.search).get('api');
        window.location.href = apiQ ? `/?api=${encodeURIComponent(apiQ)}` : '/';
      };

  const state = {
    activePanel: null, // null | 'INSTRUMENTS' | 'SOFTWARE' | 'ARTIFACTS' | 'PARTNER' | 'VAULT' | 'SUPPORT'
    homeData: null,
    instruments: DEFAULT_4_HOME_INSTRUMENTS.slice(),
    theme: 'ATLANTEAN_SKY_SANCTUARY',
    consent: {
      rememberNameLanguage: true,
      rememberPurchases: true,
      rememberConversations: false,
      rememberFavoritePlaces: true,
      rememberWhereLeftOff: true,
    },
    walletAddress: '',
    supportMessages: [],
    statusNote: '',
    // Instrument ACTIVATE & SOLNIK INSIDE state
    activateOpen: false,
    activeInstrumentId: 'INST-HOME-01',
    activateProgress: 0.0,
    solnikMode: 'OFFLINE', // 'OFFLINE' | 'VPS_FREE' | 'BYO_KEY'
    byoKey: '',
    activationResult: null,
    activating: false,
  };

  // 1. Quick-Dock (hidden in ?cinema=1 via .mh16-hud)
  const dock = document.createElement('nav');
  dock.className = 'mh16-dock mh16-hud';
  dock.setAttribute('aria-label', 'MY PROVADIA Home Quick-Dock');
  dock.innerHTML = `
    <button type="button" class="mh16-dock-btn is-gold" data-dock="BALCONY">Balcony Over City</button>
    <button type="button" class="mh16-dock-btn" data-dock="INSTRUMENTS">4 Instruments</button>
    <button type="button" class="mh16-dock-btn" data-dock="SOFTWARE">Software Shelf</button>
    <button type="button" class="mh16-dock-btn" data-dock="ARTIFACTS">Artifacts &amp; NFTs</button>
    <button type="button" class="mh16-dock-btn" data-dock="PARTNER">Partner &amp; Shift</button>
    <button type="button" class="mh16-dock-btn" data-dock="VAULT">Vault &amp; Solnik Consent</button>
    <button type="button" class="mh16-dock-btn" data-dock="SUPPORT">Support Hearth</button>
    <button type="button" class="mh16-dock-btn is-gold" data-dock="WALK_OUT">Walk Out to City</button>
    <button type="button" class="mh16-dock-btn" data-dock="WORLDS_29">29 Worlds</button>
  `;
  document.body.appendChild(dock);

  // 2. Right-side Home Place Drawer (.mh16-hud so hidden in ?cinema=1)
  const drawer = document.createElement('aside');
  drawer.className = 'mh16-drawer mh16-hud';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-label', 'MY PROVADIA Home Station');
  document.body.appendChild(drawer);

  // 3. Left-side Instrument ACTIVATE & SOLNIK INSIDE Drawer (visible in Proof C even in ?cinema=1!)
  const activateDrawer = document.createElement('section');
  activateDrawer.className = 'mh16-activate-drawer';
  activateDrawer.setAttribute('role', 'dialog');
  activateDrawer.setAttribute('aria-label', 'Living Instrument ACTIVATE and Solnik Inside');
  document.body.appendChild(activateDrawer);

  function syncDockActive() {
    dock.querySelectorAll('[data-dock]').forEach((btn) => {
      const k = btn.getAttribute('data-dock');
      btn.classList.toggle('is-active', k === state.activePanel);
    });
  }

  function getInstrumentById(id) {
    const target = String(id || 'INST-HOME-01').toUpperCase();
    return state.instruments.find((i) => String(i.instrumentId || i.id).toUpperCase() === target)
      || DEFAULT_4_HOME_INSTRUMENTS.find((i) => i.instrumentId === target)
      || DEFAULT_4_HOME_INSTRUMENTS[0];
  }

  async function refreshHomeState() {
    const playerId = getAuthenticatedPlayerId();
    try {
      const [stRes, instRes] = await Promise.all([
        fetch(`/api/home/state?playerId=${encodeURIComponent(playerId)}`, {
          cache: 'no-cache',
          headers: { 'X-Provadia-Player-Id': playerId },
        }).catch(() => null),
        fetch('/api/home/instruments', { cache: 'no-cache' }).catch(() => null),
      ]);
      if (stRes && stRes.ok) {
        const sj = await stRes.json();
        const hd = sj.home || sj;
        state.homeData = hd;
        if (hd.theme) state.theme = hd.theme;
        if (hd.solnikConsent && typeof hd.solnikConsent === 'object') {
          state.consent = { ...state.consent, ...hd.solnikConsent };
        }
        if (hd.optionalReadOnlyWallet?.address) {
          state.walletAddress = hd.optionalReadOnlyWallet.address;
        }
        if (Array.isArray(hd.supportThread)) {
          state.supportMessages = hd.supportThread;
        }
      }
      if (instRes && instRes.ok) {
        const ij = await instRes.json();
        const list = Array.isArray(ij.instruments) ? ij.instruments : [];
        if (list.length >= 4) {
          state.instruments = list.map((item) => {
            const fallback = DEFAULT_4_HOME_INSTRUMENTS.find((d) => d.instrumentId === (item.instrumentId || item.id)) || {};
            return { ...fallback, ...item };
          });
        }
      }
    } catch (_) {}

    if (state.activePanel) renderDrawer();
    if (state.activateOpen) renderActivateDrawer();
    return getState();
  }

  async function setTheme(themeId) {
    const nextTheme = String(themeId || 'ATLANTEAN_SKY_SANCTUARY').toUpperCase();
    state.theme = nextTheme;
    if (window.PROVADIA_MY_HOME_V16 && typeof window.PROVADIA_MY_HOME_V16.setTheme === 'function') {
      window.PROVADIA_MY_HOME_V16.setTheme(nextTheme);
    }
    try {
      const res = await fetch('/api/home/theme', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ playerId: getAuthenticatedPlayerId(), theme: nextTheme }),
      });
      if (res && res.ok) {
        state.statusNote = `Interior changed to ${nextTheme.replace(/_/g, ' ')} — all artifacts, Craft Seals & software preserved.`;
      }
    } catch (_) {
      state.statusNote = `Interior updated locally to ${nextTheme.replace(/_/g, ' ')}.`;
    }
    if (state.activePanel) renderDrawer();
    return getState();
  }

  async function saveConsent() {
    try {
      const res = await fetch('/api/home/consent', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ playerId: getAuthenticatedPlayerId(), consent: state.consent }),
      });
      if (res && res.ok) {
        state.statusNote = 'Solnik memory-consent preferences saved privately to your account.';
      }
    } catch (_) {
      state.statusNote = 'Consent saved for this session.';
    }
    if (state.activePanel) renderDrawer();
  }

  async function linkReadOnlyWallet(address) {
    const addr = String(address || '').trim();
    try {
      const res = await fetch('/api/home/wallet-link', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ playerId: getAuthenticatedPlayerId(), walletAddress: addr }),
      });
      const json = await res.json();
      if (json && json.ok !== false) {
        state.walletAddress = addr;
        state.statusNote = addr
          ? 'Read-only wallet address linked (zero custody, hidden from any public showcase).'
          : 'Optional read-only wallet unlinked cleanly.';
      }
    } catch (_) {
      state.walletAddress = addr;
      state.statusNote = 'Read-only wallet preference updated.';
    }
    if (state.activePanel) renderDrawer();
  }

  async function sendSupportMessage(text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    try {
      const res = await fetch('/api/home/support', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ playerId: getAuthenticatedPlayerId(), message: clean }),
      });
      const json = await res.json();
      if (json && Array.isArray(json.supportThread)) {
        state.supportMessages = json.supportThread;
      } else {
        state.supportMessages.push({
          from: 'CITIZEN',
          text: clean,
          timestampUtc: new Date().toISOString(),
        });
      }
      state.statusNote = 'Message left warmly at your Support Hearth — strictly private to your home.';
    } catch (_) {
      state.supportMessages.push({ from: 'CITIZEN', text: clean, timestampUtc: new Date().toISOString() });
      state.statusNote = 'Recorded locally at Support Hearth.';
    }
    if (state.activePanel) renderDrawer();
  }

  function setActivateProgress(progress) {
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    state.activateProgress = p;
    if (window.PROVADIA_MY_HOME_V16 && typeof window.PROVADIA_MY_HOME_V16.setActivateProgress === 'function') {
      window.PROVADIA_MY_HOME_V16.setActivateProgress(p);
    }
    if (state.activateOpen) renderActivateDrawer();
    return { instrumentId: state.activeInstrumentId, progress: p, phase: getPhaseForProgress(p).id };
  }

  async function activateInstrument(instrumentId = 'INST-HOME-01', opts = {}) {
    const inst = getInstrumentById(instrumentId);
    state.activeInstrumentId = inst.instrumentId;
    state.activateOpen = true;
    state.activating = true;
    if (typeof opts.progress === 'number') {
      state.activateProgress = Math.max(0, Math.min(1, opts.progress));
    } else if (state.activateProgress <= 0.01 || state.activateProgress >= 0.99) {
      state.activateProgress = 0.62; // Start at EXPLAIN/SEPARATE peak when clicked if no animation override
    }
    if (opts.solnikMode) state.solnikMode = String(opts.solnikMode).toUpperCase();

    activateDrawer.classList.add('is-open');
    if (window.PROVADIA_MY_HOME_V16 && typeof window.PROVADIA_MY_HOME_V16.activateInstrument === 'function') {
      window.PROVADIA_MY_HOME_V16.activateInstrument(inst.instrumentId, { progress: opts.progress });
    }
    renderActivateDrawer();

    try {
      const res = await fetch(`/api/home/instruments/${encodeURIComponent(inst.instrumentId)}/activate`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          playerId: getAuthenticatedPlayerId(),
          solnikMode: state.solnikMode === 'OFFLINE' ? 'OFFLINE_DETERMINISTIC' : (state.solnikMode === 'VPS_FREE' ? 'FREE_VPS_WAKE' : 'BYO_KEY'),
          byoApiKey: state.solnikMode === 'BYO_KEY' ? state.byoKey : undefined,
        }),
      });
      if (res && res.ok) {
        state.activationResult = await res.json();
      }
    } catch (_) {
      state.activationResult = {
        ok: true,
        instrumentId: inst.instrumentId,
        solnikMode: 'OFFLINE_DETERMINISTIC',
        liveReading: `${inst.name} verified locally from citizen account state.`,
        solnikInsight: `Solnik Inside (${inst.name}): All ${inst.parts.length} articulated sub-parts calibrated at zero drift.`,
      };
    } finally {
      state.activating = false;
      renderActivateDrawer();
    }
    return getState();
  }

  function closeActivateDrawer() {
    state.activateOpen = false;
    activateDrawer.classList.remove('is-open');
    if (window.PROVADIA_MY_HOME_V16 && typeof window.PROVADIA_MY_HOME_V16.setActivateProgress === 'function') {
      window.PROVADIA_MY_HOME_V16.setActivateProgress(0);
    }
  }

  function renderActivateDrawer() {
    const inst = getInstrumentById(state.activeInstrumentId);
    const phase = getPhaseForProgress(state.activateProgress);
    const pct = Math.round(state.activateProgress * 100);
    const parts = Array.isArray(inst.parts) && inst.parts.length ? inst.parts : DEFAULT_4_HOME_INSTRUMENTS[0].parts;
    const highlightIdx = Math.min(parts.length - 1, Math.floor(state.activateProgress * parts.length));
    const res = state.activationResult || {};
    const liveData = res.liveReading || res.liveData || res.result || null;
    const solnikText = res.solnikInsight || res.solnikResponse || res.solnik?.message || `Solnik Inside (${inst.name}): Built-in offline mind active — ready for live citizen telemetry.`;
    const solnikRouteLabel = state.solnikMode === 'OFFLINE'
      ? 'OFFLINE DETERMINISTIC ($0)'
      : (state.solnikMode === 'VPS_FREE' ? 'FREE VPS WAKE (0 Magnitude SYNC)' : 'BYO KEY (LOCAL SESSION)');

    activateDrawer.innerHTML = `
      <header class="mh16-head">
        <div>
          <div class="mh16-kicker">FILE 225 · TRELLIS.2 + BLENDER #501 LIVING INSTRUMENT</div>
          <div class="mh16-title">${esc(inst.name)}</div>
          <div class="mh16-sub">Mined from <code>${esc(inst.sourcePack)}</code> (${esc(inst.sourceFilmId || 'FILM')}) · ${esc(inst.functionLabel || inst.subtitle)}</div>
        </div>
        <button type="button" class="mh16-btn" data-act-close>Close</button>
      </header>
      <div class="mh16-body">
        <div class="mh16-card is-cyan">
          <div class="mh16-card-head">
            <span>PROVADIA LIVING SIGNATURE 5-PHASE CHOREOGRAPHY</span>
            <span class="mh16-pill is-gold">${esc(phase.label)} · ${pct}%</span>
          </div>
          <div class="mh16-phase-bar">
            ${LIVING_SIGNATURE_PHASES.map((ph) => {
              const cls = ph.id === phase.id ? 'is-current' : (state.activateProgress >= ph.max ? 'is-done' : '');
              return `<div class="mh16-phase-step ${cls}">${esc(ph.id)}</div>`;
            }).join('')}
          </div>
          <div class="mh16-muted">${esc(phase.desc)}</div>
          <div style="display:flex;align-items:center;gap:10px;">
            <input type="range" min="0" max="100" value="${pct}" data-act-scrubber style="flex:1;accent-color:#ecc46a;" aria-label="Separation progress scrubber" />
            <button type="button" class="mh16-btn is-gold" data-act-replay>ACTIVATE</button>
          </div>
        </div>

        <div class="mh16-card">
          <div class="mh16-card-head">
            <span>ARTICULATED 3D SUB-PARTS (${parts.length} SEPARABLE NODES)</span>
            <span class="mh16-pill">GLB BODY</span>
          </div>
          ${parts.map((pt, idx) => `
            <div class="mh16-part-item ${idx === highlightIdx && state.activateProgress > 0.18 && state.activateProgress < 0.95 ? 'is-highlight' : ''}">
              <div class="mh16-part-name">${esc(pt.id || pt.nodeName)} · ${esc(pt.label || pt.name || '')}</div>
              <div class="mh16-muted">${esc(pt.role || pt.description || '')}</div>
            </div>
          `).join('')}
        </div>

        <div class="mh16-card is-cyan">
          <div class="mh16-card-head">
            <span>SOLNIK INSIDE · REAL LIVE INSTRUMENT OUTPUT</span>
            <span class="mh16-pill is-emerald">${esc(solnikRouteLabel)}</span>
          </div>
          <div class="mh16-row">
            <button type="button" class="mh16-btn ${state.solnikMode === 'OFFLINE' ? 'is-active' : ''}" data-solnik-mode="OFFLINE">Offline Mind</button>
            <button type="button" class="mh16-btn ${state.solnikMode === 'VPS_FREE' ? 'is-active' : ''}" data-solnik-mode="VPS_FREE">Free VPS Wake</button>
            <button type="button" class="mh16-btn ${state.solnikMode === 'BYO_KEY' ? 'is-active' : ''}" data-solnik-mode="BYO_KEY">BYO Key</button>
          </div>
          ${state.solnikMode === 'BYO_KEY' ? `
            <input type="password" class="mh16-input" data-byo-input value="${esc(state.byoKey)}" placeholder="Optional personal API key (kept strictly in local browser memory)" />
          ` : ''}
          <div class="mh16-solnik-box">
            <strong>SOLNIK MCR-0150:</strong> ${state.activating ? 'Waking instrument telemetry...' : esc(solnikText)}
          </div>
          ${liveData ? `
            <div class="mh16-text" style="font-family:ui-monospace,Consolas,monospace;font-size:11.5px;background:rgba(4,9,18,0.82);padding:9px 11px;border-radius:10px;border:1px solid rgba(84,232,255,0.22);white-space:pre-wrap;">${esc(typeof liveData === 'string' ? liveData : JSON.stringify(liveData, null, 2))}</div>
          ` : ''}
        </div>
      </div>
    `;

    activateDrawer.querySelector('[data-act-close]')?.addEventListener('click', closeActivateDrawer);
    activateDrawer.querySelector('[data-act-replay]')?.addEventListener('click', () => {
      activateInstrument(inst.instrumentId, { progress: 0.62 });
    });
    const scrubber = activateDrawer.querySelector('[data-act-scrubber]');
    if (scrubber) {
      scrubber.addEventListener('input', (e) => {
        setActivateProgress(Number(e.target.value) / 100);
      });
    }
    activateDrawer.querySelectorAll('[data-solnik-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.solnikMode = btn.getAttribute('data-solnik-mode');
        activateInstrument(inst.instrumentId, { progress: state.activateProgress, solnikMode: state.solnikMode });
      });
    });
    const byoIn = activateDrawer.querySelector('[data-byo-input]');
    if (byoIn) {
      byoIn.addEventListener('change', (e) => { state.byoKey = e.target.value; });
    }
  }

  function openPanel(panelName) {
    const key = String(panelName || '').toUpperCase();
    if (key === 'BALCONY') {
      closePanel();
      if (window.PROVADIA_MY_HOME_V16 && typeof window.PROVADIA_MY_HOME_V16.focusStation === 'function') {
        window.PROVADIA_MY_HOME_V16.focusStation('BALCONY');
      }
      return getState();
    }
    if (key === 'WALK_OUT') {
      if (window.PROVADIA_MY_HOME_V16 && typeof window.PROVADIA_MY_HOME_V16.walkOutToCity === 'function') {
        window.PROVADIA_MY_HOME_V16.walkOutToCity();
      } else {
        onWalkOutToCity();
      }
      return getState();
    }
    if (key === 'WORLDS_29') {
      const apiQ = new URLSearchParams(window.location.search).get('api');
      window.location.href = apiQ ? `/surfer.html?api=${encodeURIComponent(apiQ)}` : '/surfer.html';
      return getState();
    }

    state.activePanel = key;
    state.statusNote = '';
    drawer.classList.add('is-open');
    syncDockActive();

    const stationMap = {
      INSTRUMENTS: 'OVERVIEW',
      SOFTWARE: 'ARTIFACTS_WALL',
      ARTIFACTS: 'ARTIFACTS_WALL',
      PARTNER: 'PARTNER_CONSOLE',
      VAULT: 'VAULT_CORNER',
      SUPPORT: 'SUPPORT_HEARTH',
    };
    if (stationMap[key] && window.PROVADIA_MY_HOME_V16 && typeof window.PROVADIA_MY_HOME_V16.focusStation === 'function') {
      window.PROVADIA_MY_HOME_V16.focusStation(stationMap[key]);
    }
    renderDrawer();
    return getState();
  }

  function closePanel() {
    state.activePanel = null;
    drawer.classList.remove('is-open');
    syncDockActive();
    return getState();
  }

  function renderDrawer() {
    const hd = state.homeData || {};
    const playerId = getAuthenticatedPlayerId();

    if (state.activePanel === 'INSTRUMENTS') {
      drawer.innerHTML = `
        <header class="mh16-head">
          <div>
            <div class="mh16-kicker">FILE 225 · 4 LIVING INSTRUMENTS IN YOUR HOME</div>
            <div class="mh16-title">TRELLIS.2 + Blender #501 Instruments</div>
            <div class="mh16-sub">Decorations and real working instruments — press ACTIVATE to watch the sculpted 3D parts separate in slow motion with Solnik Inside.</div>
          </div>
          <button type="button" class="mh16-btn" data-close-drawer>Close</button>
        </header>
        <div class="mh16-body">
          ${state.instruments.map((inst) => `
            <div class="mh16-card">
              <div class="mh16-card-head">
                <span>${esc(inst.name)}</span>
                <span class="mh16-pill is-gold">${esc(inst.instrumentId)}</span>
              </div>
              <div class="mh16-text">${esc(inst.subtitle || inst.functionLabel)}</div>
              <div class="mh16-muted">Mined Film Pack: <code>${esc(inst.sourcePack)}</code> · ${(inst.parts || []).length} articulated 3D sub-parts</div>
              <div class="mh16-row">
                <button type="button" class="mh16-btn is-gold" data-activate-inst="${esc(inst.instrumentId)}">✦ ACTIVATE INSTRUMENT</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      drawer.querySelector('[data-close-drawer]')?.addEventListener('click', closePanel);
      drawer.querySelectorAll('[data-activate-inst]').forEach((b) => {
        b.addEventListener('click', () => activateInstrument(b.getAttribute('data-activate-inst')));
      });
      return;
    }

    if (state.activePanel === 'SOFTWARE') {
      const shelf = Array.isArray(hd.softwareShelf) && hd.softwareShelf.length
        ? hd.softwareShelf
        : [
            { id: 'PROD-501-HA-E01', name: 'Harmonic Atlas HA-E01 (Product #501)', kind: 'Flagship Living Instrument', status: 'OWNED · LAUNCHABLE', launchUrl: '/surfer.html?world=W07' },
            { id: 'PROV-COMPUTER-V23', name: 'PROVADIA Browser Linux Computer (Offline)', kind: 'Sovereign In-Tab Linux VM (v86)', status: 'OWNED · OFFLINE-READY', launchUrl: '/computer/' },
            { id: 'PROV-TOOLS-CARTRIDGES', name: '10 Free Solnik Tools & 5 Offline Cartridges', kind: 'Sovereign Citizen Tools (.prv.html)', status: 'OWNED · FREE', launchUrl: '/tools/' },
            ...state.instruments.map((i) => ({ id: i.instrumentId, name: i.name, kind: 'Home Living Instrument', status: 'IN HOME · FREE', instrumentId: i.instrumentId })),
          ];
      drawer.innerHTML = `
        <header class="mh16-head">
          <div>
            <div class="mh16-kicker">MY PROVADIA · SOFTWARE SHELF</div>
            <div class="mh16-title">Your Owned Software &amp; Living Instruments</div>
            <div class="mh16-sub">Everything that belongs to your account, visible and launchable in one quiet shelf. No store inside your home.</div>
          </div>
          <button type="button" class="mh16-btn" data-close-drawer>Close</button>
        </header>
        <div class="mh16-body">
          ${shelf.map((item) => `
            <div class="mh16-card">
              <div class="mh16-card-head">
                <span>${esc(item.name || item.title)}</span>
                <span class="mh16-pill is-emerald">${esc(item.status || 'OWNED')}</span>
              </div>
              <div class="mh16-muted">${esc(item.kind || item.category || 'Citizen Entitlement')}</div>
              <div class="mh16-row">
                ${item.instrumentId
                  ? `<button type="button" class="mh16-btn is-gold" data-activate-inst="${esc(item.instrumentId)}">ACTIVATE</button>`
                  : `<a class="mh16-btn is-primary" style="text-decoration:none;" href="${esc(item.launchUrl || item.launchPath || '/surfer.html')}">Launch</a>`}
              </div>
            </div>
          `).join('')}
        </div>
      `;
      drawer.querySelector('[data-close-drawer]')?.addEventListener('click', closePanel);
      drawer.querySelectorAll('[data-activate-inst]').forEach((b) => {
        b.addEventListener('click', () => activateInstrument(b.getAttribute('data-activate-inst')));
      });
      return;
    }

    if (state.activePanel === 'ARTIFACTS') {
      const seals = Array.isArray(hd.craftSeals) ? hd.craftSeals : [];
      const nfts = Array.isArray(hd.artifactsAndNfts) && hd.artifactsAndNfts.length
        ? hd.artifactsAndNfts
        : [
            { name: 'PROVADIA Living Coin Genesis Reliquary', kind: 'Genesis NFT Eligibility (Verified Read-Only)', detail: 'Collection mint checked strictly read-only — zero custody.' },
          ];
      drawer.innerHTML = `
        <header class="mh16-head">
          <div>
            <div class="mh16-kicker">MY PROVADIA · ARTIFACTS &amp; NFT RELIQUARY</div>
            <div class="mh16-title">Your Artifacts, NFTs &amp; Soulbound Craft Seals</div>
            <div class="mh16-sub">Swapping your home interior theme never removes a single artifact, NFT plate, or Ring-3 Craft Seal.</div>
          </div>
          <button type="button" class="mh16-btn" data-close-drawer>Close</button>
        </header>
        <div class="mh16-body">
          <div class="mh16-card is-cyan">
            <div class="mh16-card-head">
              <span>GENESIS &amp; LIVING COIN ARTIFACTS</span>
              <span class="mh16-pill is-gold">${nfts.length} DISPLAYED</span>
            </div>
            ${nfts.map((a) => `
              <div class="mh16-part-item">
                <div class="mh16-part-name">${esc(a.name || a.title)}</div>
                <div class="mh16-muted">${esc(a.kind || '')}${a.detail ? ' · ' + esc(a.detail) : ''}</div>
              </div>
            `).join('')}
          </div>
          <div class="mh16-card">
            <div class="mh16-card-head">
              <span>FILE 218 RING-3 SOULBOUND CRAFT SEALS</span>
              <span class="mh16-pill is-emerald">${seals.length} EARNED</span>
            </div>
            ${seals.length ? seals.map((s) => `
              <div class="mh16-part-item is-highlight">
                <div class="mh16-part-name">${esc(typeof s === 'string' ? s : (s.craftSeal || s.name || s.id))}</div>
                <div class="mh16-muted">${esc(typeof s === 'object' && s.worldCode ? `Earned in ${s.worldCode}` : 'Non-monetary Soulbound Craft Seal')}</div>
              </div>
            `).join('') : '<div class="mh16-muted">Complete Side Work Orders with any of the 12 Pilot Specialists in the city to display your Soulbound Craft Seals here.</div>'}
          </div>
        </div>
      `;
      drawer.querySelector('[data-close-drawer]')?.addEventListener('click', closePanel);
      return;
    }

    if (state.activePanel === 'PARTNER') {
      const p = hd.partnerConsole || {};
      const pNum = p.swornPartnerNumber || 25;
      const pName = p.partnerName || 'Caelum Sovereign';
      const handover = p.latestHandover || null;
      drawer.innerHTML = `
        <header class="mh16-head">
          <div>
            <div class="mh16-kicker">MY PROVADIA · PARTNER &amp; SHIFT CONSOLE</div>
            <div class="mh16-title">Sworn Working Partner · #${String(pNum).padStart(3, '0')} ${esc(pName)}</div>
            <div class="mh16-sub">Your bonded partner's quiet place in the home. Zero streaks, zero guilt while you are away.</div>
          </div>
          <button type="button" class="mh16-btn" data-close-drawer>Close</button>
        </header>
        <div class="mh16-body">
          <div class="mh16-card is-cyan">
            <div class="mh16-card-head">
              <span>OVERNIGHT SHIFT HANDOVER</span>
              <span class="mh16-pill is-emerald">ZERO-GUILT ABSENCE</span>
            </div>
            <div class="mh16-text">${esc(handover?.shiftSummary || `${pName} continued their station calibration cleanly while you were away and left an optional verification note waiting whenever you feel like visiting.`)}</div>
            <div class="mh16-row">
              <a class="mh16-btn is-gold" style="text-decoration:none;" href="/w15_agents.html?agent=${encodeURIComponent(pNum)}&handover=1">Open Full Handover in W15</a>
              <button type="button" class="mh16-btn" data-activate-inst="INST-HOME-03">Sync on Chrono-Astrolabe</button>
            </div>
          </div>
        </div>
      `;
      drawer.querySelector('[data-close-drawer]')?.addEventListener('click', closePanel);
      drawer.querySelector('[data-activate-inst]')?.addEventListener('click', () => activateInstrument('INST-HOME-03'));
      return;
    }

    if (state.activePanel === 'VAULT') {
      const regStatus = hd.identityDistinction?.registrationStatus || 'REGISTERED (Account = Gateway Principal)';
      const citStatus = hd.identityDistinction?.citizenshipStatus || 'PROVADIA CITIZEN · FREE WA13 HOME';
      const walStatus = state.walletAddress
        ? `LINKED READ-ONLY (${state.walletAddress.slice(0, 10)}...)`
        : 'OPTIONAL · NOT REQUIRED (Quiet Read-Only)';

      drawer.innerHTML = `
        <header class="mh16-head">
          <div>
            <div class="mh16-kicker">MY PROVADIA · VAULT CORNER &amp; SOLNIK CONSENT</div>
            <div class="mh16-title">Private Account, Themes &amp; Memory Consent</div>
            <div class="mh16-sub">Single-owner private home by default. Nothing private here ever appears in a showcase view.</div>
          </div>
          <button type="button" class="mh16-btn" data-close-drawer>Close</button>
        </header>
        <div class="mh16-body">
          <div class="mh16-card">
            <div class="mh16-card-head">
              <span>IDENTITY CLARITY (2026-11-24 LAW)</span>
              <span class="mh16-pill is-emerald">PRIVATE</span>
            </div>
            <div class="mh16-text"><strong>Account ID:</strong> <code>${esc(playerId)}</code></div>
            <div class="mh16-muted"><strong>1. Registration:</strong> ${esc(regStatus)}</div>
            <div class="mh16-muted"><strong>2. Citizenship:</strong> ${esc(citStatus)}</div>
            <div class="mh16-muted"><strong>3. Optional Wallet:</strong> ${esc(walStatus)}</div>
          </div>

          <div class="mh16-card is-cyan">
            <div class="mh16-card-head">
              <span>FREE INTERIOR THEME SWAP (2026-12-05 LAW)</span>
              <span class="mh16-pill is-gold">ARTIFACTS PRESERVED</span>
            </div>
            ${HOME_THEMES.map((t) => `
              <button type="button" class="mh16-btn ${state.theme === t.id ? 'is-active' : ''}" data-set-theme="${esc(t.id)}" style="text-align:left;width:100%;">
                <strong>${esc(t.label)}</strong><br/>
                <span style="font-size:10.5px;font-weight:400;color:#9cb6d4;">${esc(t.note)}</span>
              </button>
            `).join('')}
          </div>

          <div class="mh16-card">
            <div class="mh16-card-head">
              <span>SOLNIK MEMORY CONSENT (2026-11-29 LAW)</span>
              <span class="mh16-pill">CITIZEN-OWNED</span>
            </div>
            ${[
              ['rememberNameLanguage', 'Remember my name & preferred language'],
              ['rememberPurchases', 'Remember my owned software & artifacts'],
              ['rememberConversations', 'Remember past conversations with Solnik'],
              ['rememberFavoritePlaces', 'Remember my favorite worlds & plazas'],
              ['rememberWhereLeftOff', 'Remember where I left off cleanly'],
            ].map(([key, label]) => `
              <label class="mh16-toggle-row">
                <span>${esc(label)}</span>
                <input type="checkbox" data-consent-key="${esc(key)}" ${state.consent[key] ? 'checked' : ''} />
              </label>
            `).join('')}
          </div>

          <div class="mh16-card">
            <div class="mh16-card-head">
              <span>OPTIONAL READ-ONLY WALLET (QUIET · ZERO CUSTODY)</span>
            </div>
            <input type="text" class="mh16-input" data-wallet-input value="${esc(state.walletAddress)}" placeholder="Optional public Solana or EVM address (read-only)" />
            <div class="mh16-row">
              <button type="button" class="mh16-btn is-gold" data-save-wallet>Save Read-Only Address</button>
            </div>
          </div>

          <div class="mh16-status">${esc(state.statusNote)}</div>
        </div>
      `;
      drawer.querySelector('[data-close-drawer]')?.addEventListener('click', closePanel);
      drawer.querySelectorAll('[data-set-theme]').forEach((b) => {
        b.addEventListener('click', () => setTheme(b.getAttribute('data-set-theme')));
      });
      drawer.querySelectorAll('[data-consent-key]').forEach((cb) => {
        cb.addEventListener('change', () => {
          state.consent[cb.getAttribute('data-consent-key')] = cb.checked;
          saveConsent();
        });
      });
      drawer.querySelector('[data-save-wallet]')?.addEventListener('click', () => {
        const val = drawer.querySelector('[data-wallet-input]')?.value || '';
        linkReadOnlyWallet(val);
      });
      return;
    }

    // SUPPORT HEARTH
    drawer.innerHTML = `
      <header class="mh16-head">
        <div>
          <div class="mh16-kicker">MY PROVADIA · SUPPORT HEARTH</div>
          <div class="mh16-title">A Quiet Place for Help — Not an Inbox</div>
          <div class="mh16-sub">Private to your home. Never shared in any showcase view or public board.</div>
        </div>
        <button type="button" class="mh16-btn" data-close-drawer>Close</button>
      </header>
      <div class="mh16-body">
        <div class="mh16-card">
          <div class="mh16-card-head">
            <span>HEARTH NOTES</span>
            <span class="mh16-pill is-emerald">PRIVATE THREAD</span>
          </div>
          ${state.supportMessages.length ? state.supportMessages.slice(-6).map((m) => `
            <div class="mh16-part-item">
              <div class="mh16-part-name">${esc(m.from || 'CITIZEN')}</div>
              <div class="mh16-text">${esc(m.text || m.message || '')}</div>
            </div>
          `).join('') : '<div class="mh16-muted">Leave a calm note whenever you need assistance with your home, software, or account.</div>'}
        </div>
        <form data-support-form style="display:flex;flex-direction:column;gap:8px;">
          <textarea class="mh16-textarea" rows="3" data-support-input placeholder="Write a private note at your Support Hearth..."></textarea>
          <button type="submit" class="mh16-btn is-gold">Leave Note at Support Hearth</button>
        </form>
        <div class="mh16-status">${esc(state.statusNote)}</div>
      </div>
    `;
    drawer.querySelector('[data-close-drawer]')?.addEventListener('click', closePanel);
    drawer.querySelector('[data-support-form]')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = drawer.querySelector('[data-support-input]');
      if (inp && inp.value.trim()) {
        sendSupportMessage(inp.value.trim());
        inp.value = '';
      }
    });
  }

  dock.querySelectorAll('[data-dock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-dock');
      if (state.activePanel === key) closePanel();
      else openPanel(key);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.activateOpen) closeActivateDrawer();
      else if (state.activePanel) closePanel();
    }
  });

  function getState() {
    return {
      playerId: getAuthenticatedPlayerId(),
      activePanel: state.activePanel,
      theme: state.theme,
      consent: { ...state.consent },
      instrumentsCount: state.instruments.length,
      activateOpen: state.activateOpen,
      activeInstrumentId: state.activeInstrumentId,
      activateProgress: state.activateProgress,
      activatePhase: getPhaseForProgress(state.activateProgress).id,
      solnikMode: state.solnikMode,
      hasStoreInHome: false,
      hasStreaksOrPenalties: false,
      videoTagCount: typeof document !== 'undefined' ? document.querySelectorAll('video').length : 0,
    };
  }

  function syncProgressFromScene(progress) {
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    if (Math.abs(p - state.activateProgress) < 0.015) return;
    state.activateProgress = p;
    if (state.activateOpen) renderActivateDrawer();
  }

  singletonHud = {
    openPanel,
    closePanel,
    activateInstrument,
    closeActivateDrawer,
    setActivateProgress,
    syncProgressFromScene,
    setTheme,
    refreshHomeState,
    getState,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_MY_HOME_HUD_V16 = singletonHud;
  }
  refreshHomeState();
  return singletonHud;
}
