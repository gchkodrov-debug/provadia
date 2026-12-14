/**
 * PROVADIA v15.0 (Amended File 218 — Embodied AI Agents Inside the 290-Quest RPG)
 * Shared Dark-Luxury Glassmorphism Agent Interaction HUD, Overnight Shift Handover Card,
 * Per-Agent Readable Chronicle + Playable Two-Agent Disputes, and Admin Telemetry Drawer.
 *
 * Mounts seamlessly in BOTH:
 *   - /w15_agents.html (6 Hub Pilot Agents in W15 + all 238 Duty-Card Agents)
 *   - /index.html (6 Field Pilot Agents across W01, W02, W08 + One Land + 29 Walk-In Houses)
 *
 * Strict Laws Honored:
 *   - ZERO <video> tags anywhere.
 *   - ZERO raw debug badges (no sha=, 0x..., road slugs) inside player-facing speech bubbles!
 *     (All model-road telemetry lives exclusively inside the dedicated Admin Telemetry Drawer.)
 *   - Hard <= 35-word diegetic speech bubble display + compact 100-character player input.
 *   - Ring-3 non-monetary Side Work Orders ONLY (Soulbound Craft Seals / Chronicle / Trust).
 *   - Unified authenticated playerId from File 194 PROVADIA_SIGNIN_GATE (zero cross-player bleed).
 *
 * Exports:
 *   - DEFAULT_12_PILOT_AGENTS
 *   - getAuthenticatedPlayerId
 *   - createAgentHudV15
 *   - openAgentHudV15
 *   - closeAgentHudV15
 *
 * Global Window API:
 *   window.PROVADIA_AGENT_HUD_V15 = {
 *     open, close, openHandover, openChronicle, openTelemetry,
 *     sendPlayerMessage, clickQuickChip, bondPartner,
 *     acceptWorkOrder, completeWorkOrder, resolveDispute, getState
 *   }
 */

export const DEFAULT_12_PILOT_AGENTS = Object.freeze([
  { agentNumber: 1, name: 'Solnik MCR-0150', cohort: 'HUB_W15', stationWorld: 'W15', role: 'Keeper of PROVADIA (MCR-0150)', filmPackId: 'quantum_ai_core' },
  { agentNumber: 2, name: 'Hermes', cohort: 'HUB_W15', stationWorld: 'W15', role: 'Chain 777111 & Market Sentinel', filmPackId: 'quantum_ai_core' },
  { agentNumber: 3, name: 'OpenClaw', cohort: 'HUB_W15', stationWorld: 'W15', role: 'Security & Audit Captain', filmPackId: 'quantum_ai_core' },
  { agentNumber: 4, name: 'Muse', cohort: 'HUB_W15', stationWorld: 'W15', role: 'Civilization Memory & Story Captain', filmPackId: 'quantum_ai_core' },
  { agentNumber: 5, name: 'OpenCode', cohort: 'HUB_W15', stationWorld: 'W15', role: 'Engineering & Builder Captain', filmPackId: 'quantum_ai_core' },
  { agentNumber: 7, name: 'Pi Agent', cohort: 'HUB_W15', stationWorld: 'W15', role: 'Telemetry & Sensor Captain', filmPackId: 'quantum_ai_core' },
  { agentNumber: 8, name: 'Lyra Thalassos', cohort: 'FIELD_ARC', stationWorld: 'W01', role: 'W01 Eternal Archive Specialist', filmPackId: 'eternal_archive_library' },
  { agentNumber: 11, name: 'Kieran Meridian', cohort: 'FIELD_ARC', stationWorld: 'W01', role: 'W01 Unending Leaf Indexer', filmPackId: 'eternal_archive_library' },
  { agentNumber: 17, name: 'Tarek Vance', cohort: 'FIELD_ARC', stationWorld: 'W02', role: 'W02 Living Mint Metallurgist', filmPackId: 'coin_31_layers' },
  { agentNumber: 25, name: 'Caelum Sovereign', cohort: 'FIELD_ARC', stationWorld: 'W02', role: 'W02 Hollow Die Calibrator', filmPackId: 'coin_31_layers' },
  { agentNumber: 66, name: 'Seraphina Nautilus', cohort: 'FIELD_ARC', stationWorld: 'W08', role: 'W08 Antikythera Chronologist', filmPackId: 'antikythera_mechanism' },
  { agentNumber: 69, name: 'Soren Sovereign', cohort: 'FIELD_ARC', stationWorld: 'W08', role: 'W08 Bridge Sentinel', filmPackId: 'antikythera_mechanism' },
]);

let stylesInjected = false;
let singletonHud = null;
let cachedPilotConfig = null;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pad3(n) {
  return String(Math.max(1, Math.min(238, Number(n) || 1))).padStart(3, '0');
}

function countWords(text) {
  const clean = String(text || '').trim();
  if (!clean) return 0;
  return clean.split(/\s+/).filter(Boolean).length;
}

function enforce35WordDiegeticUtterance(raw) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  // Strip any accidental debug artifacts from player-facing speech bubble
  s = s.replace(/\bsha256[:=][a-f0-9]+\b/gi, '').replace(/\b0x[a-f0-9]{10,}\b/gi, '').replace(/\s+/g, ' ').trim();
  const words = s.split(/\s+/).filter(Boolean);
  if (words.length <= 35) return s;
  return words.slice(0, 35).join(' ').replace(/[,;:\-]+$/, '') + '…';
}

/**
 * Resolves the unified authenticated playerId from File 194 PROVADIA_SIGNIN_GATE or URL override.
 * Never returns empty string; isolates players cleanly across /index.html and /w15_agents.html.
 */
export function getAuthenticatedPlayerId() {
  if (typeof window === 'undefined') return 'citizen_preview';
  try {
    const q = new URLSearchParams(window.location.search).get('playerId');
    if (q && q.trim()) return q.trim().slice(0, 64);
  } catch (_) {}
  try {
    const gate = window.PROVADIA_SIGNIN_GATE;
    if (gate && typeof gate.getUser === 'function') {
      const u = gate.getUser();
      const id = u && (u.accountId || u.id || u.userId || u.email || u.handle);
      if (id) return String(id).trim().slice(0, 64);
    }
    if (gate && typeof gate.getSession === 'function') {
      const s = gate.getSession();
      const id = s && (s.citizenId || s.accountId || s.user?.accountId || s.user?.id || s.email || s.user?.email);
      if (id) return String(id).trim().slice(0, 64);
    }
  } catch (_) {}
  try {
    const raw = window.localStorage.getItem('provadia.authSession.v12')
      || window.localStorage.getItem('provadia.signin.session.v12')
      || window.localStorage.getItem('provadia.residentSession');
    if (raw) {
      const parsed = JSON.parse(raw);
      const id = parsed?.citizenId || parsed?.accountId || parsed?.user?.accountId || parsed?.user?.id || parsed?.email;
      if (id) return String(id).trim().slice(0, 64);
    }
  } catch (_) {}
  try {
    let localId = window.localStorage.getItem('provadia.localPlayerId.v15');
    if (!localId) {
      localId = 'resident_' + Math.random().toString(36).slice(2, 10);
      window.localStorage.setItem('provadia.localPlayerId.v15', localId);
    }
    return localId;
  } catch (_) {
    return 'citizen_elena';
  }
}

function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const playerId = getAuthenticatedPlayerId();
  headers['X-Provadia-Player-Id'] = playerId;
  if (typeof window !== 'undefined') {
    try {
      const gate = window.PROVADIA_SIGNIN_GATE;
      let tok = (gate && typeof gate.getToken === 'function' && gate.getToken())
        || (gate && typeof gate.getSession === 'function' && gate.getSession()?.sessionToken)
        || window.localStorage.getItem('provadia.authToken')
        || null;
      if (!tok) {
        const raw = window.localStorage.getItem('provadia.authSession.v12');
        if (raw) tok = JSON.parse(raw)?.sessionToken || null;
      }
      if (tok) headers.Authorization = `Bearer ${tok}`;
    } catch (_) {}
  }
  return headers;
}

async function loadPilotConfig() {
  if (cachedPilotConfig) return cachedPilotConfig;
  if (typeof fetch !== 'function') {
    cachedPilotConfig = { pilotAgents: DEFAULT_12_PILOT_AGENTS.slice(), disputes: [] };
    return cachedPilotConfig;
  }
  try {
    const res = await fetch(`/api/rpg/agents/pilot?playerId=${encodeURIComponent(getAuthenticatedPlayerId())}`, { cache: 'no-cache' });
    if (res && res.ok) {
      const json = await res.json();
      const list = Array.isArray(json.pilotAgents) ? json.pilotAgents : (Array.isArray(json.agents) ? json.agents : []);
      if (list.length > 0) {
        cachedPilotConfig = {
          pilotAgents: list,
          disputes: Array.isArray(json.civicDisputes) ? json.civicDisputes : (Array.isArray(json.disputes) ? json.disputes : []),
          swornPartnerNumber: json.swornPartnerNumber || null,
        };
        return cachedPilotConfig;
      }
    }
  } catch (_) {}
  try {
    const res2 = await fetch('./lib/pilot_interactive_agents.json', { cache: 'no-cache' });
    if (res2 && res2.ok) {
      const j2 = await res2.json();
      const list2 = Array.isArray(j2.pilotAgents) ? j2.pilotAgents : (Array.isArray(j2.agents) ? j2.agents : DEFAULT_12_PILOT_AGENTS.slice());
      cachedPilotConfig = {
        pilotAgents: list2,
        disputes: Array.isArray(j2.civicDisputes) ? j2.civicDisputes : (Array.isArray(j2.disputes) ? j2.disputes : []),
        swornPartnerNumber: null,
      };
      return cachedPilotConfig;
    }
  } catch (_) {}
  cachedPilotConfig = { pilotAgents: DEFAULT_12_PILOT_AGENTS.slice(), disputes: [], swornPartnerNumber: null };
  return cachedPilotConfig;
}

function injectHudStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'provadia-agent-hud-v15-styles';
  style.textContent = `
    .ah15-backdrop {
      position: fixed;
      inset: 0;
      z-index: 99960;
      background: radial-gradient(circle at 50% 62%, rgba(6, 14, 28, 0.36), rgba(4, 7, 13, 0.72) 78%);
      pointer-events: none;
      opacity: 0;
      transition: opacity 220ms ease;
    }
    .ah15-backdrop.is-open { opacity: 1; pointer-events: auto; }
    .ah15-backdrop.is-compact { background: transparent; pointer-events: none; }

    .ah15-panel {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%) translateY(20px);
      width: min(860px, calc(100vw - 32px));
      max-height: min(82vh, 760px);
      z-index: 99965;
      border-radius: 20px;
      background: rgba(5, 9, 17, 0.92);
      border: 1px solid rgba(236, 196, 106, 0.44);
      box-shadow: 0 28px 90px rgba(0, 0, 0, 0.82), 0 0 36px rgba(84, 232, 255, 0.14);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      color: #eef6ff;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: none;
      flex-direction: column;
      overflow: hidden;
      pointer-events: auto;
      opacity: 0;
      transition: opacity 200ms ease, transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .ah15-panel.is-open {
      display: flex;
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    .ah15-panel.is-centered {
      top: 50%;
      bottom: auto;
      transform: translate(-50%, -48%);
    }
    .ah15-panel.is-centered.is-open {
      transform: translate(-50%, -50%);
    }
    .ah15-panel *, .ah15-panel *::before, .ah15-panel *::after { box-sizing: border-box; }

    .ah15-head {
      padding: 14px 18px 12px;
      background: linear-gradient(135deg, rgba(22, 36, 62, 0.78), rgba(7, 13, 24, 0.65));
      border-bottom: 1px solid rgba(236, 196, 106, 0.26);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .ah15-id-block { min-width: 0; }
    .ah15-kicker {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #ecc46a;
    }
    .ah15-world-pill {
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid rgba(84, 232, 255, 0.42);
      background: rgba(84, 232, 255, 0.14);
      color: #7ef0ff;
      font-size: 10px;
      letter-spacing: 0.08em;
    }
    .ah15-partner-pill {
      padding: 2px 9px;
      border-radius: 999px;
      border: 1px solid rgba(236, 196, 106, 0.68);
      background: rgba(236, 196, 106, 0.18);
      color: #ffe7a3;
      font-size: 10px;
      letter-spacing: 0.08em;
    }
    .ah15-name {
      font-size: 18px;
      font-weight: 800;
      color: #ffffff;
      margin-top: 3px;
      letter-spacing: 0.01em;
    }
    .ah15-job {
      font-size: 12px;
      color: #9cb6d4;
      margin-top: 1px;
    }
    .ah15-head-actions {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-shrink: 0;
      flex-wrap: wrap;
      justify-content: flex-end;
    }

    .ah15-tabs {
      display: flex;
      gap: 6px;
      padding: 9px 18px;
      background: rgba(4, 8, 16, 0.90);
      border-bottom: 1px solid rgba(84, 232, 255, 0.18);
      overflow-x: auto;
    }
    .ah15-tab {
      appearance: none;
      border: 1px solid rgba(84, 232, 255, 0.22);
      background: rgba(12, 22, 40, 0.78);
      color: #aac4e0;
      border-radius: 999px;
      padding: 6px 13px;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: pointer;
      transition: all 150ms ease;
      white-space: nowrap;
    }
    .ah15-tab:hover { border-color: #54e8ff; color: #fff; }
    .ah15-tab.is-active {
      border-color: #ecc46a;
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.26), rgba(24, 102, 174, 0.42));
      color: #ffffff;
      box-shadow: 0 0 16px rgba(236, 196, 106, 0.22);
    }

    .ah15-body {
      padding: 16px 18px 18px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 13px;
    }

    /* Diegetic <=35-word Speech Bubble (Zero Raw Debug Badges!) */
    .ah15-bubble {
      position: relative;
      border-radius: 16px;
      padding: 16px 18px;
      background: linear-gradient(145deg, rgba(13, 24, 44, 0.92), rgba(7, 13, 26, 0.94));
      border: 1px solid rgba(84, 232, 255, 0.34);
      border-left: 4px solid #54e8ff;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
    }
    .ah15-bubble-tone {
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #7eeeff;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ah15-utterance {
      font-size: 16.5px;
      line-height: 1.5;
      color: #f6fbff;
      font-weight: 500;
    }
    .ah15-bubble-footer {
      margin-top: 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .ah15-tick-note {
      font-size: 11.5px;
      color: #9cb6d4;
    }

    /* Hybrid 2-Chip Quick Replies */
    .ah15-chips-row {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    @media (max-width: 640px) {
      .ah15-chips-row { grid-template-columns: 1fr; }
    }
    .ah15-chip {
      appearance: none;
      text-align: left;
      border: 1px solid rgba(84, 232, 255, 0.36);
      background: linear-gradient(135deg, rgba(16, 36, 66, 0.88), rgba(10, 20, 38, 0.92));
      color: #eaf6ff;
      border-radius: 12px;
      padding: 11px 14px;
      font-size: 13px;
      font-weight: 600;
      line-height: 1.35;
      cursor: pointer;
      transition: all 150ms ease;
    }
    .ah15-chip:hover {
      border-color: #ecc46a;
      background: linear-gradient(135deg, rgba(24, 56, 98, 0.94), rgba(18, 30, 52, 0.96));
      box-shadow: 0 0 20px rgba(84, 232, 255, 0.22);
      transform: translateY(-1px);
    }
    .ah15-chip[disabled] { opacity: 0.52; cursor: wait; }

    /* Compact 100-char Player Input */
    .ah15-input-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ah15-input-wrap {
      position: relative;
      flex: 1;
    }
    .ah15-input {
      width: 100%;
      border-radius: 11px;
      border: 1px solid rgba(84, 232, 255, 0.30);
      background: rgba(3, 7, 15, 0.92);
      color: #ffffff;
      padding: 10px 54px 10px 13px;
      font-size: 13px;
      outline: none;
    }
    .ah15-input:focus {
      border-color: #54e8ff;
      box-shadow: 0 0 0 2px rgba(84, 232, 255, 0.16);
    }
    .ah15-char-count {
      position: absolute;
      right: 11px;
      top: 50%;
      transform: translateY(-50%);
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10.5px;
      color: #88a4c2;
      pointer-events: none;
    }

    .ah15-btn {
      appearance: none;
      border: 1px solid rgba(84, 232, 255, 0.34);
      background: rgba(14, 26, 46, 0.88);
      color: #eaf6ff;
      border-radius: 10px;
      padding: 9px 14px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.05em;
      cursor: pointer;
      transition: all 150ms ease;
      white-space: nowrap;
    }
    .ah15-btn:hover {
      border-color: #54e8ff;
      background: rgba(24, 52, 86, 0.94);
    }
    .ah15-btn-gold {
      border-color: rgba(236, 196, 106, 0.68);
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.28), rgba(22, 36, 62, 0.92));
      color: #fff6dc;
    }
    .ah15-btn-gold:hover {
      border-color: #ffe39b;
      box-shadow: 0 0 20px rgba(236, 196, 106, 0.32);
    }
    .ah15-btn-primary {
      border-color: rgba(110, 238, 255, 0.78);
      background: linear-gradient(135deg, rgba(24, 148, 224, 0.94), rgba(14, 96, 182, 0.96));
      color: #ffffff;
    }
    .ah15-btn[disabled] { opacity: 0.55; cursor: wait; }

    /* Work Order / Shift Handover / Chronicle / Dispute Cards */
    .ah15-card {
      border-radius: 14px;
      border: 1px solid rgba(236, 196, 106, 0.32);
      background: rgba(9, 17, 32, 0.88);
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .ah15-card-title {
      font-size: 14px;
      font-weight: 800;
      color: #ffe49c;
      letter-spacing: 0.04em;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ah15-card-text {
      font-size: 13px;
      line-height: 1.48;
      color: #dfeeff;
    }
    .ah15-handover-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    @media (max-width: 720px) {
      .ah15-handover-grid { grid-template-columns: 1fr; }
    }
    .ah15-stat-box {
      border-radius: 12px;
      border: 1px solid rgba(84, 232, 255, 0.24);
      background: rgba(6, 12, 24, 0.85);
      padding: 10px 12px;
    }
    .ah15-stat-k {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #88a4c2;
    }
    .ah15-stat-v {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 18px;
      font-weight: 800;
      color: #54e8ff;
      margin-top: 3px;
    }
    .ah15-chron-entry {
      border-left: 3px solid rgba(84, 232, 255, 0.55);
      padding: 7px 11px;
      background: rgba(6, 12, 24, 0.72);
      border-radius: 0 9px 9px 0;
      font-size: 12.5px;
      line-height: 1.42;
      color: #e4f2ff;
    }
    .ah15-chron-meta {
      font-size: 10.5px;
      color: #ecc46a;
      font-weight: 700;
      margin-bottom: 2px;
    }
    .ah15-tele-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .ah15-status-bar {
      font-size: 11.5px;
      color: #4cf0b4;
      min-height: 16px;
    }

    /* Native 4K (>= 2400px) Apple/Tesla Showcase Scale (~1.45x) */
    @media (min-width: 2400px) {
      .ah15-panel {
        width: min(1420px, calc(100vw - 80px));
        max-height: min(82vh, 1320px);
        bottom: 42px;
        border-radius: 30px;
      }
      .ah15-head { padding: 22px 28px 18px; }
      .ah15-kicker { font-size: 16px; gap: 12px; }
      .ah15-world-pill, .ah15-partner-pill { font-size: 14.5px; padding: 4px 13px; }
      .ah15-name { font-size: 29px; margin-top: 5px; }
      .ah15-job { font-size: 18px; }
      .ah15-tabs { padding: 14px 28px; gap: 10px; }
      .ah15-tab { padding: 10px 20px; font-size: 17px; }
      .ah15-body { padding: 24px 28px 28px; gap: 20px; }
      .ah15-bubble { padding: 24px 28px; border-radius: 22px; border-left-width: 6px; }
      .ah15-bubble-tone { font-size: 15.5px; margin-bottom: 10px; }
      .ah15-utterance { font-size: 26px; line-height: 1.5; }
      .ah15-tick-note { font-size: 17px; }
      .ah15-chips-row { gap: 16px; }
      .ah15-chip { padding: 18px 22px; font-size: 20px; border-radius: 16px; }
      .ah15-input { padding: 16px 86px 16px 20px; font-size: 20px; border-radius: 16px; }
      .ah15-char-count { font-size: 16px; right: 18px; }
      .ah15-btn { padding: 14px 22px; font-size: 18px; border-radius: 14px; }
      .ah15-card { padding: 22px 26px; border-radius: 20px; gap: 14px; }
      .ah15-card-title { font-size: 22px; }
      .ah15-card-text { font-size: 19.5px; line-height: 1.52; }
      .ah15-stat-box { padding: 16px 20px; border-radius: 16px; }
      .ah15-stat-k { font-size: 14.5px; }
      .ah15-stat-v { font-size: 28px; }
      .ah15-chron-entry { padding: 12px 18px; font-size: 18.5px; }
      .ah15-chron-meta { font-size: 15.5px; }
      .ah15-status-bar { font-size: 17px; }
    }
  `;
  document.head.appendChild(style);
}

async function openSurferArtifact(worldCode) {
  const code = String(worldCode || 'W02').toUpperCase();
  if (typeof window !== 'undefined' && window.PROVADIA_W15_BODIES && typeof window.PROVADIA_W15_BODIES.setSanctuaryMuteMode === 'function') {
    window.PROVADIA_W15_BODIES.setSanctuaryMuteMode(true);
  }
  if (typeof window !== 'undefined' && window.PROVADIA_SURFER_V14 && typeof window.PROVADIA_SURFER_V14.open === 'function') {
    window.PROVADIA_SURFER_V14.open(code);
    return true;
  }
  try {
    const mod = await import('./provadia_surfer_recipe_player_v14.mjs');
    if (mod && typeof mod.openSurferLivingToolModal === 'function') {
      mod.openSurferLivingToolModal(code);
      return true;
    }
  } catch (_) {}
  if (typeof window !== 'undefined') {
    window.open(`/surfer.html?world=${encodeURIComponent(code)}`, '_blank', 'noopener');
  }
  return true;
}

/**
 * Creates (or returns) the unified File 218 Agent Interaction HUD controller.
 */
export function createAgentHudV15() {
  if (typeof document === 'undefined') return null;
  if (singletonHud) return singletonHud;
  injectHudStyles();

  const state = {
    open: false,
    mode: 'TALK', // 'TALK' | 'HANDOVER' | 'CHRONICLE' | 'TELEMETRY'
    agentNumber: 25,
    agentName: 'Caelum Sovereign',
    worldCode: 'W02',
    role: 'W02 Hollow Die Calibrator',
    anchorLabel: 'Active Shift',
    utterance: 'Mid-shift calibration on the Hollow Die — what brings you over?',
    tone: 'focused',
    referencedTickId: null,
    toolId: null,
    filmId: null,
    filmPackId: 'coin_31_layers',
    workOrder: null,
    quickChips: [
      { label: 'Ask about current W02 tick work', prompt: 'What changed on your latest work tick?' },
      { label: 'Request quest clue or Work Order', prompt: 'Got a side work order or quest clue I can help with?' },
    ],
    rateLimited: false,
    remainingLiveCalls: 6,
    swornPartnerNumber: null,
    dutyCard: null,
    handoverData: null,
    chronicleData: null,
    civicChronicle: [],
    disputes: [],
    telemetry: null,
    busy: false,
    statusNote: '',
  };

  const backdrop = document.createElement('div');
  backdrop.className = 'ah15-backdrop';
  backdrop.setAttribute('data-agent-hud-v15', 'backdrop');

  const panel = document.createElement('section');
  panel.className = 'ah15-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-label', 'PROVADIA Embodied Agent Interaction HUD');
  panel.setAttribute('data-agent-hud-v15', 'panel');

  panel.innerHTML = `
    <header class="ah15-head">
      <div class="ah15-id-block">
        <div class="ah15-kicker">
          <span data-el="agentTag">#025</span>
          <span class="ah15-world-pill" data-el="worldPill">W02</span>
          <span class="ah15-partner-pill" data-el="partnerPill" style="display:none;">★ SWORN WORKING PARTNER</span>
        </div>
        <div class="ah15-name" data-el="agentName">Mint Specialist #025</div>
        <div class="ah15-job" data-el="agentJob">Hollow Die Calibrator · Active Shift</div>
      </div>
      <div class="ah15-head-actions">
        <button type="button" class="ah15-btn ah15-btn-gold" data-el="bondBtn">Bond Partner</button>
        <button type="button" class="ah15-btn" data-el="closeBtn">Close [ESC]</button>
      </div>
    </header>

    <nav class="ah15-tabs" aria-label="Agent Interaction Views">
      <button type="button" class="ah15-tab is-active" data-tab="TALK">Talk &amp; Work Orders</button>
      <button type="button" class="ah15-tab" data-tab="HANDOVER">Shift Handover</button>
      <button type="button" class="ah15-tab" data-tab="CHRONICLE">Agent Chronicle &amp; Disputes</button>
      <button type="button" class="ah15-tab" data-tab="TELEMETRY">Admin Telemetry</button>
    </nav>

    <div class="ah15-body" data-el="body"></div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(panel);

  const q = (el) => panel.querySelector(`[data-el="${el}"]`);
  const agentTagEl = q('agentTag');
  const worldPillEl = q('worldPill');
  const partnerPillEl = q('partnerPill');
  const agentNameEl = q('agentName');
  const agentJobEl = q('agentJob');
  const bondBtn = q('bondBtn');
  const closeBtn = q('closeBtn');
  const bodyEl = q('body');
  const tabButtons = Array.from(panel.querySelectorAll('[data-tab]'));

  function syncHeader() {
    agentTagEl.textContent = `#${pad3(state.agentNumber)}`;
    worldPillEl.textContent = `${state.worldCode} · ${state.anchorLabel}`;
    agentNameEl.textContent = state.agentName;
    agentJobEl.textContent = `${state.role} · ${state.worldCode} Living Workforce`;
    const isPartner = Number(state.swornPartnerNumber) === Number(state.agentNumber);
    partnerPillEl.style.display = isPartner ? 'inline-flex' : 'none';
    bondBtn.textContent = isPartner ? '★ Sworn Partner' : 'Bond Partner';
    tabButtons.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-tab') === state.mode));
    panel.classList.toggle('is-centered', state.mode === 'HANDOVER' || state.mode === 'TELEMETRY');
    backdrop.classList.toggle('is-compact', state.mode === 'TALK');
  }

  function buildQuickChipsForAgent(dutyCard) {
    const world = state.worldCode || 'W02';
    const workTitle = dutyCard?.latestWorkSummary || `current ${world} shift work`;
    const firstOrder = Array.isArray(dutyCard?.sideWorkOrders) && dutyCard.sideWorkOrders[0]
      ? dutyCard.sideWorkOrders[0]
      : null;
    return [
      {
        label: `Ask about ${world} shift work`,
        prompt: `What happened on your latest ${world} work tick?`,
      },
      {
        label: firstOrder ? `Work Order: ${firstOrder.title}` : `Request ${world} quest clue`,
        prompt: firstOrder
          ? `Brief me on work order ${firstOrder.workOrderId || firstOrder.id || ''}: ${firstOrder.title}.`
          : `Any field clues for my current ${world} quest?`,
        workOrderId: firstOrder ? (firstOrder.workOrderId || firstOrder.id || null) : null,
      },
    ];
  }

  function renderBody() {
    syncHeader();

    if (state.mode === 'TALK') {
      const cleanUtterance = enforce35WordDiegeticUtterance(state.utterance);
      const hasArtifact = Boolean(state.filmId || state.filmPackId || state.worldCode);
      const allWorkOrders = Array.isArray(state.workOrders) && state.workOrders.length
        ? state.workOrders
        : (Array.isArray(state.dutyCard?.sideWorkOrders) && state.dutyCard.sideWorkOrders.length
          ? state.dutyCard.sideWorkOrders
          : (state.workOrder ? [state.workOrder] : []));

      bodyEl.innerHTML = `
        <div class="ah15-bubble" data-el="speechBubble">
          <div class="ah15-bubble-tone">
            <span>${esc(state.agentName)} · ${esc(String(state.tone || 'focused').toUpperCase())}</span>
            <span>${countWords(cleanUtterance)} / 35 WORDS</span>
          </div>
          <div class="ah15-utterance" data-el="utteranceText">${esc(cleanUtterance)}</div>
          <div class="ah15-bubble-footer">
            <span class="ah15-tick-note">${state.referencedTickId ? `Grounded in Shift Tick #${esc(state.referencedTickId)}` : `${esc(state.worldCode)} Live Workstation Shift`}</span>
            ${hasArtifact ? `<button type="button" class="ah15-btn ah15-btn-gold" data-action="inspect-artifact">✦ Inspect Artifact (${esc(state.worldCode)})</button>` : ''}
          </div>
        </div>

        <div class="ah15-chips-row">
          ${state.quickChips.slice(0, 2).map((chip, idx) => `
            <button type="button" class="ah15-chip" data-chip-idx="${idx}" ${state.busy ? 'disabled' : ''}>
              ${idx === 0 ? '◈ ' : '✦ '}${esc(chip.label)}
            </button>
          `).join('')}
        </div>

        <form class="ah15-input-row" data-el="talkForm">
          <div class="ah15-input-wrap">
            <input type="text" class="ah15-input" data-el="talkInput" maxlength="100"
              placeholder="${state.rateLimited ? 'Chip mode active (live rate limit cooling down)...' : 'Ask this specialist directly (max 100 chars)...'}"
              ${state.rateLimited || state.busy ? 'disabled' : ''} />
            <span class="ah15-char-count" data-el="charCount">0/100</span>
          </div>
          <button type="submit" class="ah15-btn ah15-btn-primary" ${state.rateLimited || state.busy ? 'disabled' : ''}>Send</button>
        </form>

        ${allWorkOrders.map((wo, woIdx) => {
          const woId = wo ? (wo.workOrderId || wo.id || '') : '';
          return `
            <div class="ah15-card">
              <div class="ah15-card-title">
                <span>SIDE WORK ORDER #${woIdx + 1} · ${esc(wo.title || woId)}</span>
                <span class="ah15-world-pill">RING-3 CRAFT SEAL</span>
              </div>
              <div class="ah15-card-text">${esc(wo.description || wo.objective || 'Verify this specialist\'s active workstation calibration to earn a non-monetary Soulbound Craft Seal.')}</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                <button type="button" class="ah15-btn ah15-btn-gold" data-wo-accept="${esc(woId)}">Accept Work Order</button>
                <button type="button" class="ah15-btn ah15-btn-primary" data-wo-complete="${esc(woId)}">Verify &amp; Seal Craft</button>
                <span class="ah15-tick-note">Reward: ${esc(wo.craftSeal || wo.reward || 'Soulbound Craft Seal (Non-Monetary)')}</span>
              </div>
            </div>
          `;
        }).join('')}

        <div class="ah15-status-bar" data-el="statusBar">${esc(state.statusNote)}</div>
      `;

      const inspectBtn = bodyEl.querySelector('[data-action="inspect-artifact"]');
      if (inspectBtn) {
        inspectBtn.addEventListener('click', () => openSurferArtifact(state.worldCode));
      }
      bodyEl.querySelectorAll('[data-chip-idx]').forEach((btn) => {
        btn.addEventListener('click', () => clickQuickChip(Number(btn.getAttribute('data-chip-idx'))));
      });
      const talkInput = bodyEl.querySelector('[data-el="talkInput"]');
      const charCount = bodyEl.querySelector('[data-el="charCount"]');
      if (talkInput && charCount) {
        talkInput.addEventListener('input', () => {
          charCount.textContent = `${talkInput.value.length}/100`;
        });
      }
      const talkForm = bodyEl.querySelector('[data-el="talkForm"]');
      if (talkForm && talkInput) {
        talkForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = talkInput.value.trim();
          if (val) sendPlayerMessage(val);
        });
      }
      bodyEl.querySelectorAll('[data-wo-accept]').forEach((accBtn) => {
        accBtn.addEventListener('click', () => acceptWorkOrder(accBtn.getAttribute('data-wo-accept')));
      });
      bodyEl.querySelectorAll('[data-wo-complete]').forEach((compBtn) => {
        compBtn.addEventListener('click', () => completeWorkOrder(compBtn.getAttribute('data-wo-complete')));
      });
      return;
    }

    if (state.mode === 'HANDOVER') {
      const h = state.handoverData || {};
      const elapsedTicks = Number(h.elapsedTicks ?? h.ticksElapsed ?? 14);
      const workList = Array.isArray(h.workCompletedWhileAway) ? h.workCompletedWhileAway : [];
      const completedTasks = Number(h.completedShiftTasks ?? h.workCompletedCount ?? (workList.length || Math.max(3, Math.floor(elapsedTicks / 3))));
      const rawPartnerName = h.partner?.name || h.partnerName || state.agentName;
      const partnerName = /^Agent #\d+$/i.test(String(rawPartnerName || '')) ? state.agentName : rawPartnerName;
      const partnerNum = h.partner?.agentNumber || h.partnerNumber || state.agentNumber;
      const partnerWorld = h.partner?.stationWorld || h.partnerWorld || state.worldCode;
      const summary = h.shiftSummary
        || (h.greeting && workList.length ? `${h.greeting} ${workList[0]}` : (h.greeting || `${partnerName} ran ${elapsedTicks} autonomous shifts on ${partnerWorld} while you were away — zero penalties, ready to pick up right where you left off.`));
      const rawRivalry = h.rivalryHook || h.discoveryHook;
      const rivalryHook = (rawRivalry && typeof rawRivalry === 'object')
        ? String(rawRivalry.text || rawRivalry.summary || rawRivalry.message || `${rawRivalry.rivalName || 'Tarek Vance'} kept the ${partnerWorld} forge cadence tight while you were out—help me answer back cleanly.`)
        : String(rawRivalry || `Tarek Vance (#017) beat my ${partnerWorld} calibration queue by two ticks while you were gone — want to run a verification check together?`);
      const linkedWo = h.linkedWorkOrder || (Array.isArray(state.dutyCard?.sideWorkOrders) ? state.dutyCard.sideWorkOrders[0] : null);
      const linkedWoId = linkedWo ? (linkedWo.workOrderId || linkedWo.id || 'WO-W02-DIE-CAL') : 'WO-W02-DIE-CAL';

      bodyEl.innerHTML = `
        <div class="ah15-card">
          <div class="ah15-card-title">
            <span>OVERNIGHT SHIFT HANDOVER · #${pad3(partnerNum)} ${esc(partnerName)}</span>
            <span class="ah15-world-pill">ZERO-GUILT ABSENCE</span>
          </div>
          <div class="ah15-handover-grid">
            <div class="ah15-stat-box">
              <div class="ah15-stat-k">Offline Server Ticks</div>
              <div class="ah15-stat-v">${elapsedTicks} TICKS</div>
            </div>
            <div class="ah15-stat-box">
              <div class="ah15-stat-k">Partner Shift Runs</div>
              <div class="ah15-stat-v">${completedTasks} COMPLETED</div>
            </div>
            <div class="ah15-stat-box">
              <div class="ah15-stat-k">Active Station</div>
              <div class="ah15-stat-v">${esc(partnerWorld)}</div>
            </div>
          </div>
          <div class="ah15-card-text"><strong>What happened while you were away:</strong> ${esc(summary)}</div>
        </div>

        <div class="ah15-card" style="border-color:rgba(84,232,255,0.42);">
          <div class="ah15-card-title">
            <span>CONCRETE RIVALRY &amp; DISCOVERY HOOK</span>
            <span class="ah15-partner-pill">LIVE CIVILIZATION</span>
          </div>
          <div class="ah15-utterance" style="font-size:15.5px;">“${esc(rivalryHook)}”</div>
        </div>

        <div class="ah15-card">
          <div class="ah15-card-title">
            <span>TODAY'S LINKED SIDE WORK ORDER</span>
            <span class="ah15-world-pill">${esc(linkedWoId)}</span>
          </div>
          <div class="ah15-card-text">${esc(linkedWo?.description || linkedWo?.title || 'Accept this Ring-3 non-monetary side contract alongside your next authored 290-quest chapter.')}</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="ah15-btn ah15-btn-primary" data-handover-accept="${esc(linkedWoId)}">Accept &amp; Begin Today's Work Order</button>
            <button type="button" class="ah15-btn ah15-btn-gold" data-handover-complete="${esc(linkedWoId)}">Verify &amp; Record in W15 Chronicle</button>
            <button type="button" class="ah15-btn" data-action="inspect-handover-artifact">✦ Inspect ${esc(partnerWorld)} Artifact</button>
          </div>
        </div>

        <div class="ah15-status-bar">${esc(state.statusNote)}</div>
      `;

      const haBtn = bodyEl.querySelector('[data-handover-accept]');
      if (haBtn) haBtn.addEventListener('click', () => acceptWorkOrder(haBtn.getAttribute('data-handover-accept')));
      const hcBtn = bodyEl.querySelector('[data-handover-complete]');
      if (hcBtn) hcBtn.addEventListener('click', () => completeWorkOrder(hcBtn.getAttribute('data-handover-complete')));
      const hiBtn = bodyEl.querySelector('[data-action="inspect-handover-artifact"]');
      if (hiBtn) hiBtn.addEventListener('click', () => openSurferArtifact(partnerWorld));
      return;
    }

    if (state.mode === 'CHRONICLE') {
      const entries = Array.isArray(state.chronicleData?.entries) ? state.chronicleData.entries : [];
      const civic = Array.isArray(state.civicChronicle) ? state.civicChronicle : [];
      const activeDisputes = state.disputes.filter((d) =>
        Number(d.agentANumber) === Number(state.agentNumber)
        || Number(d.agentBNumber) === Number(state.agentNumber)
        || !state.disputes.some((x) => Number(x.agentANumber) === Number(state.agentNumber) || Number(x.agentBNumber) === Number(state.agentNumber))
      ).slice(0, 2);

      bodyEl.innerHTML = `
        <div class="ah15-card">
          <div class="ah15-card-title">
            <span>AGENT CHRONICLE · #${pad3(state.agentNumber)} ${esc(state.agentName)}</span>
            <span class="ah15-world-pill">${entries.length} ENTRIES</span>
          </div>
          ${entries.length ? entries.slice(0, 6).map((e) => `
            <div class="ah15-chron-entry">
              <div class="ah15-chron-meta">${esc(e.kind || e.type || 'MILESTONE')} · ${esc(e.worldCode || state.worldCode)} ${e.timestampUtc ? '· ' + esc(String(e.timestampUtc).slice(0, 19).replace('T', ' ')) : ''}</div>
              <div>${esc(e.summary || e.text || e.note || '')}</div>
            </div>
          `).join('') : '<div class="ah15-card-text">No personal milestones written yet — complete a Work Order or weigh in on a Civic Dispute below to see yourself written into this agent\'s Chronicle!</div>'}
        </div>

        ${activeDisputes.map((d) => `
          <div class="ah15-card" style="border-color:rgba(84,232,255,0.44);">
            <div class="ah15-card-title">
              <span>CIVIC DISPUTE · ${esc(d.title || d.disputeId)}</span>
              <span class="ah15-partner-pill">${esc(d.worldCode || state.worldCode)}</span>
            </div>
            <div class="ah15-card-text">${esc(d.summary || d.question || 'Two specialists disagree on a real civic priority — your decision is recorded in both Chronicles and the W15 Chronicle Stele.')}</div>
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">
              <button type="button" class="ah15-chip" data-dispute-id="${esc(d.disputeId)}" data-side-num="${esc(d.agentANumber)}">
                <strong>Side with #${pad3(d.agentANumber)} ${esc(d.agentAName || 'Agent A')}</strong><br/>
                <span style="font-size:11.5px;color:#9cb6d4;">${esc(d.stanceA || d.positionA || 'Prioritize precision calibration')}</span>
              </button>
              <button type="button" class="ah15-chip" data-dispute-id="${esc(d.disputeId)}" data-side-num="${esc(d.agentBNumber)}">
                <strong>Side with #${pad3(d.agentBNumber)} ${esc(d.agentBName || 'Agent B')}</strong><br/>
                <span style="font-size:11.5px;color:#9cb6d4;">${esc(d.stanceB || d.positionB || 'Prioritize throughput & open archive')}</span>
              </button>
            </div>
          </div>
        `).join('')}

        <div class="ah15-card">
          <div class="ah15-card-title">
            <span>W15 CHRONICLE OF THE 29 WORLDS (VERIFIED LEDGER)</span>
            <span class="ah15-world-pill">${civic.length} VERIFIED</span>
          </div>
          ${civic.length ? civic.slice(0, 5).map((c) => `
            <div class="ah15-chron-entry">
              <div class="ah15-chron-meta">${esc(c.worldCode || 'W15')} · ${esc(c.kind || 'VERIFIED_MILESTONE')}</div>
              <div>${esc(c.summary || c.text || '')}</div>
            </div>
          `).join('') : '<div class="ah15-card-text">Awaiting verified civic milestones from live VPS ledger.</div>'}
        </div>

        <div class="ah15-status-bar">${esc(state.statusNote)}</div>
      `;

      bodyEl.querySelectorAll('[data-dispute-id]').forEach((btn) => {
        btn.addEventListener('click', () => resolveDispute(btn.getAttribute('data-dispute-id'), Number(btn.getAttribute('data-side-num'))));
      });
      return;
    }

    // TELEMETRY (Admin Diagnostics Drawer — strictly separated from player dialogue! Reads real nested VPS schema!)
    const tel = state.telemetry || {};
    const turnStats = tel.turnStats || {};
    const roads = (tel.modelPlantSync && tel.modelPlantSync.perRoad) || tel.roads || {};
    const roadKeys = Object.keys(roads).length ? Object.keys(roads) : ['ollama', 'nvidia', 'huggingface', 'openrouter'];
    const fallbackPct = turnStats.fallbackPct ?? tel.cacheFallbackPct ?? tel.fallbackRatePct ?? 0;
    const blockedInj = turnStats.blockedInjectionAttempts ?? tel.blockedInjections ?? tel.blockedJailbreaks ?? 0;
    const avgTok = turnStats.estimatedTokensPerPlayerHour ?? tel.avgTokensPerPlayerHour ?? 0;
    const orSync = tel.openrouterSyncCalls ?? turnStats.openrouterSyncCalls ?? 0;
    bodyEl.innerHTML = `
      <div class="ah15-handover-grid">
        <div class="ah15-stat-box">
          <div class="ah15-stat-k">OpenRouter Sync Calls</div>
          <div class="ah15-stat-v" style="color:#4cf0b4;">${Number(orSync)} (QUARANTINED)</div>
        </div>
        <div class="ah15-stat-box">
          <div class="ah15-stat-k">Shift Bark / Fallback %</div>
          <div class="ah15-stat-v">${esc(fallbackPct)}%</div>
        </div>
        <div class="ah15-stat-box">
          <div class="ah15-stat-k">Blocked Injections</div>
          <div class="ah15-stat-v" style="color:#ecc46a;">${Number(blockedInj)}</div>
        </div>
      </div>

      <div class="ah15-card">
        <div class="ah15-card-title">
          <span>4-ROAD MODEL LATENCY &amp; HEALTH TELEMETRY</span>
          <span class="ah15-world-pill">AVG ${esc(avgTok)} TOK / PLAYER-HR</span>
        </div>
        <div class="ah15-tele-grid">
          ${roadKeys.map((rk) => {
            const r = roads[rk] || {};
            const totalCalls = r.calls ?? ((Number(r.callsOk ?? 0)) + (Number(r.callsFailed ?? 0)));
            const okPct = r.successPct ?? (totalCalls > 0 ? Math.round((Number(r.callsOk ?? 0) / totalCalls) * 100) : 0);
            const p50 = r.p50LatencyMs ?? r.p50Ms ?? 0;
            const p95 = r.p95LatencyMs ?? r.p95Ms ?? 0;
            return `
              <div class="ah15-stat-box">
                <div class="ah15-stat-k">${esc(rk.toUpperCase())} ${rk === 'openrouter' ? '(ASYNC ONLY)' : '(SYNC / BG)'}</div>
                <div class="ah15-card-text" style="font-family:ui-monospace,Consolas,monospace;font-size:12px;margin-top:4px;">
                  calls: ${Number(totalCalls)} · ok: ${esc(okPct)}%<br/>
                  p50: ${Number(p50)}ms · p95: ${Number(p95)}ms
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div style="display:flex;justify-content:flex-end;">
        <button type="button" class="ah15-btn" data-action="refresh-telemetry">Refresh Live Telemetry</button>
      </div>
    `;
    const refBtn = bodyEl.querySelector('[data-action="refresh-telemetry"]');
    if (refBtn) refBtn.addEventListener('click', () => openTelemetry());
  }

  async function hydrateAgent(agentNumber) {
    const num = Math.max(1, Math.min(238, Number(agentNumber) || 25));
    state.agentNumber = num;
    const pilotCfg = await loadPilotConfig();
    state.disputes = pilotCfg.disputes || [];
    if (pilotCfg.swornPartnerNumber) state.swornPartnerNumber = pilotCfg.swornPartnerNumber;

    const pMatch = (pilotCfg.pilotAgents || []).find((a) => Number(a.agentNumber) === num);
    if (pMatch) {
      state.agentName = pMatch.name || state.agentName;
      state.worldCode = pMatch.stationWorld || pMatch.worldCode || state.worldCode;
      state.role = pMatch.role || pMatch.specialty || state.role;
      state.filmPackId = pMatch.filmPackId || state.filmPackId;
      state.filmId = pMatch.filmId || null;
      if (Array.isArray(pMatch.fallbackBarks) && pMatch.fallbackBarks[0]) {
        state.utterance = pMatch.fallbackBarks[0];
      }
      state.workOrders = Array.isArray(pMatch.sideWorkOrders) ? pMatch.sideWorkOrders : [];
      state.workOrder = state.workOrders[0] || null;
    } else {
      state.workOrders = [];
      state.workOrder = null;
    }

    // Fetch authoritative Duty-Card from VPS (or HTTP 200 offline Duty-Card fallback)
    try {
      const res = await fetch(`/api/rpg/agents/${num}/duty-card?playerId=${encodeURIComponent(getAuthenticatedPlayerId())}`, {
        cache: 'no-cache',
      });
      if (res && res.ok) {
        const dc = await res.json();
        const card = dc.dutyCard || dc;
        state.dutyCard = card;
        if (card.name && !/^Agent #\d+$/i.test(String(card.name))) state.agentName = card.name;
        if (card.island_id || card.worldCode || card.stationWorld) {
          const cardWorld = card.island_id || card.worldCode || card.stationWorld;
          if (card.live !== false || !pMatch) state.worldCode = cardWorld;
        }
        if (card.specialty || card.role) state.role = card.specialty || card.role;
        if (card.filmPackId) state.filmPackId = card.filmPackId;
        if (card.filmId) state.filmId = card.filmId;
        if (card.latestTickId || card.referenced_tick_id) state.referencedTickId = card.latestTickId || card.referenced_tick_id;
        if (card.swornPartnerNumber) state.swornPartnerNumber = card.swornPartnerNumber;
        if (Array.isArray(card.fallback_barks) && card.fallback_barks[0]) {
          state.utterance = card.fallback_barks[0];
        } else if (Array.isArray(card.fallbackBarks) && card.fallbackBarks[0]) {
          state.utterance = card.fallbackBarks[0];
        }
        if (Array.isArray(card.sideWorkOrders) && card.sideWorkOrders[0]) {
          state.workOrder = card.sideWorkOrders[0];
        }
      }
    } catch (_) {}

    // Read spatial anchor state from W15 if live
    if (typeof window !== 'undefined' && window.PROVADIA_W15_BODIES && typeof window.PROVADIA_W15_BODIES.getAgentSpatialState === 'function') {
      const sp = window.PROVADIA_W15_BODIES.getAgentSpatialState(num);
      if (sp && sp.activityState) state.anchorLabel = sp.activityState;
    }
    state.quickChips = buildQuickChipsForAgent(state.dutyCard);
  }

  async function open(agentNumber = 25, opts = {}) {
    state.open = true;
    state.mode = String(opts.mode || 'TALK').toUpperCase();
    state.statusNote = '';
    backdrop.classList.add('is-open');
    panel.classList.add('is-open');
    renderBody();
    await hydrateAgent(agentNumber);
    renderBody();
    return getState();
  }

  function close() {
    state.open = false;
    backdrop.classList.remove('is-open');
    panel.classList.remove('is-open');
    return getState();
  }

  async function sendPlayerMessage(text, extra = {}) {
    const clean = String(text || '').trim().slice(0, 100);
    if (!clean) return getState();
    state.busy = true;
    state.statusNote = 'Speaking with specialist...';
    renderBody();

    const spatial = (typeof window !== 'undefined' && window.PROVADIA_W15_BODIES && typeof window.PROVADIA_W15_BODIES.getAgentSpatialState === 'function')
      ? window.PROVADIA_W15_BODIES.getAgentSpatialState(state.agentNumber)
      : null;

    try {
      const res = await fetch(`/api/rpg/agents/${state.agentNumber}/talk`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          playerId: getAuthenticatedPlayerId(),
          message: clean,
          worldCode: state.worldCode,
          spatialState: spatial,
          ...extra,
        }),
      });
      const json = await res.json();
      const env = json.envelope || json.reply || json;
      if (env && env.utterance) {
        state.utterance = enforce35WordDiegeticUtterance(env.utterance);
      }
      if (env && env.tone) state.tone = env.tone;
      if (env && env.referenced_tick_id !== undefined) state.referencedTickId = env.referenced_tick_id;
      if (env && env.tool_id) state.toolId = env.tool_id;
      if (env && env.film_id) state.filmId = env.film_id;
      if (json.rateLimited || json.rateLimitedToChipMode) {
        state.rateLimited = true;
        state.statusNote = 'Live text cooling down (6/min) — deterministic quick-reply chips remain instant!';
      } else if (json.action === 'RETURN_TO_STATION' || env?.intent === 'REFUSE_BUSY') {
        state.statusNote = `${state.agentName} is heading back to their workstation to finish the batch.`;
        if (typeof window !== 'undefined' && window.PROVADIA_W15_BODIES && typeof window.PROVADIA_W15_BODIES.triggerAgentReturnToStation === 'function') {
          window.PROVADIA_W15_BODIES.triggerAgentReturnToStation(state.agentNumber);
        }
      } else {
        state.statusNote = '';
      }
      if (json.workOrder) state.workOrder = json.workOrder;
      return json;
    } catch (_) {
      state.statusNote = 'Offline Duty-Card response ready.';
      return { ok: true, mode: 'DUTY_CARD_OFFLINE', utterance: state.utterance };
    } finally {
      state.busy = false;
      renderBody();
    }
  }

  async function clickQuickChip(idx = 0) {
    const chip = state.quickChips[idx] || state.quickChips[0];
    if (!chip) return getState();
    return sendPlayerMessage(chip.prompt || chip.label, { chipIndex: idx, workOrderId: chip.workOrderId || null });
  }

  async function bondPartner(agentNumber = state.agentNumber) {
    const num = Number(agentNumber) || state.agentNumber;
    try {
      const res = await fetch('/api/rpg/agents/partner/bond', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ playerId: getAuthenticatedPlayerId(), agentNumber: num }),
      });
      const json = await res.json();
      if (json && json.ok !== false) {
        state.swornPartnerNumber = num;
        state.statusNote = `Bonded with #${pad3(num)} ${state.agentName} as your Sworn Working Partner!`;
      }
      renderBody();
      return json;
    } catch (err) {
      state.statusNote = `Bond deferred: ${err?.message || String(err)}`;
      renderBody();
      return { ok: false };
    }
  }

  async function openHandover(agentNumber = state.agentNumber, opts = {}) {
    state.open = true;
    state.mode = 'HANDOVER';
    backdrop.classList.add('is-open');
    panel.classList.add('is-open');
    if (agentNumber) await hydrateAgent(agentNumber);
    renderBody();
    try {
      const sim = opts.simulateOfflineTicks ? `&simulateOfflineTicks=${encodeURIComponent(opts.simulateOfflineTicks)}` : '';
      const res = await fetch(`/api/rpg/agents/partner/handover?playerId=${encodeURIComponent(getAuthenticatedPlayerId())}&agentNumber=${state.agentNumber}${sim}`, {
        cache: 'no-cache',
      });
      if (res && res.ok) {
        const json = await res.json();
        state.handoverData = json.handover || json;
        if (state.handoverData.partner?.agentNumber || state.handoverData.partnerNumber) {
          state.swornPartnerNumber = state.handoverData.partner?.agentNumber || state.handoverData.partnerNumber;
        }
      }
    } catch (_) {}
    renderBody();
    return getState();
  }

  async function openChronicle(agentNumber = state.agentNumber) {
    state.open = true;
    state.mode = 'CHRONICLE';
    backdrop.classList.add('is-open');
    panel.classList.add('is-open');
    if (agentNumber) await hydrateAgent(agentNumber);
    renderBody();
    try {
      const [acRes, civRes] = await Promise.all([
        fetch(`/api/rpg/agents/${state.agentNumber}/chronicle?playerId=${encodeURIComponent(getAuthenticatedPlayerId())}`, {
          cache: 'no-cache',
        }).catch(() => null),
        fetch('/api/rpg/chronicle', { cache: 'no-cache' }).catch(() => null),
      ]);
      if (acRes && acRes.ok) {
        const aj = await acRes.json();
        state.chronicleData = aj.chronicle || aj;
        const dList = Array.isArray(aj.civicDisputes)
          ? aj.civicDisputes
          : (Array.isArray(aj.relatedDisputes) ? aj.relatedDisputes : (Array.isArray(aj.disputes) ? aj.disputes : []));
        if (dList.length) state.disputes = dList;
      }
      if (civRes && civRes.ok) {
        const cj = await civRes.json();
        state.civicChronicle = Array.isArray(cj.entries) ? cj.entries : (Array.isArray(cj.chronicle) ? cj.chronicle : []);
      }
    } catch (_) {}
    renderBody();
    return getState();
  }

  async function openTelemetry() {
    state.open = true;
    state.mode = 'TELEMETRY';
    backdrop.classList.add('is-open');
    panel.classList.add('is-open');
    renderBody();
    try {
      const res = await fetch('/api/rpg/agents/telemetry', { cache: 'no-cache' });
      if (res && res.ok) {
        state.telemetry = await res.json();
      }
    } catch (_) {}
    renderBody();
    return getState();
  }

  async function acceptWorkOrder(workOrderId) {
    if (!workOrderId) return { ok: false };
    try {
      const res = await fetch('/api/rpg/agents/work-order/accept', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ playerId: getAuthenticatedPlayerId(), agentNumber: state.agentNumber, workOrderId }),
      });
      const json = await res.json();
      state.statusNote = `Accepted Side Work Order ${workOrderId} — verify at this station to earn your Soulbound Craft Seal!`;
      renderBody();
      return json;
    } catch (_) {
      return { ok: false };
    }
  }

  async function completeWorkOrder(workOrderId) {
    if (!workOrderId) return { ok: false };
    try {
      const res = await fetch('/api/rpg/agents/work-order/complete', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          playerId: getAuthenticatedPlayerId(),
          agentNumber: state.agentNumber,
          workOrderId,
          worldCode: state.worldCode,
        }),
      });
      const json = await res.json();
      if (json && json.ok === false) {
        state.statusNote = json.message || json.error || 'Work order verification not accepted yet (check daily cap or prerequisites).';
      } else {
        const seal = json.seal?.sealId || json.craftSeal || json.reward || 'Soulbound Craft Seal';
        state.statusNote = `Verified & Sealed! Earned "${seal}" — recorded in ${state.agentName}'s Chronicle & W15 Chronicle Stele.`;
      }
      if (typeof window !== 'undefined' && window.PROVADIA_W15_BODIES && typeof window.PROVADIA_W15_BODIES.syncFromServer === 'function') {
        window.PROVADIA_W15_BODIES.syncFromServer();
      }
      renderBody();
      return json;
    } catch (_) {
      return { ok: false };
    }
  }

  async function resolveDispute(disputeId, sideAgentNumber) {
    if (!disputeId) return { ok: false };
    try {
      const res = await fetch('/api/rpg/agents/dispute/resolve', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          playerId: getAuthenticatedPlayerId(),
          disputeId,
          chosenAgentNumber: Number(sideAgentNumber),
        }),
      });
      const json = await res.json();
      state.statusNote = `Your civic judgment on ${disputeId} (backing #${pad3(sideAgentNumber)}) is sealed in both Agents' Chronicles!`;
      await openChronicle(state.agentNumber);
      if (typeof window !== 'undefined' && window.PROVADIA_W15_BODIES && typeof window.PROVADIA_W15_BODIES.syncFromServer === 'function') {
        window.PROVADIA_W15_BODIES.syncFromServer();
      }
      return json;
    } catch (_) {
      return { ok: false };
    }
  }

  function getState() {
    const cleanU = enforce35WordDiegeticUtterance(state.utterance);
    return {
      open: state.open,
      mode: state.mode,
      playerId: getAuthenticatedPlayerId(),
      agentNumber: state.agentNumber,
      agentName: state.agentName,
      worldCode: state.worldCode,
      utterance: cleanU,
      wordCount: countWords(cleanU),
      tone: state.tone,
      quickChips: state.quickChips.slice(),
      hasInspectArtifact: Boolean(state.filmId || state.filmPackId || state.worldCode),
      swornPartnerNumber: state.swornPartnerNumber,
      handoverData: state.handoverData,
      chronicleEntriesCount: Array.isArray(state.chronicleData?.entries) ? state.chronicleData.entries.length : 0,
      civicChronicleCount: state.civicChronicle.length,
      telemetry: state.telemetry,
      videoTagCount: typeof document !== 'undefined' ? document.querySelectorAll('video').length : 0,
    };
  }

  // Event bindings
  closeBtn.addEventListener('click', close);
  bondBtn.addEventListener('click', () => bondPartner(state.agentNumber));
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.getAttribute('data-tab');
      if (m === 'HANDOVER') openHandover(state.agentNumber);
      else if (m === 'CHRONICLE') openChronicle(state.agentNumber);
      else if (m === 'TELEMETRY') openTelemetry();
      else { state.mode = 'TALK'; renderBody(); }
    });
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.open) close();
  });

  singletonHud = {
    open,
    close,
    openHandover,
    openChronicle,
    openTelemetry,
    sendPlayerMessage,
    clickQuickChip,
    bondPartner,
    acceptWorkOrder,
    completeWorkOrder,
    resolveDispute,
    getState,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_AGENT_HUD_V15 = singletonHud;
  }
  return singletonHud;
}

export function openAgentHudV15(agentNumber = 25, opts = {}) {
  const hud = createAgentHudV15();
  return hud ? hud.open(agentNumber, opts) : null;
}

export function closeAgentHudV15() {
  return singletonHud ? singletonHud.close() : null;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => createAgentHudV15(), { once: true });
  } else {
    createAgentHudV15();
  }
}
