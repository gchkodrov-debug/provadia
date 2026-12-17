/**
 * PROVADIA v50.1.0-LIVE — 24/7 LIVE CAPTAIN MUSE HOLOGRAM SUPPORT ORB & CONCIERGE DRAWER
 * ====================================================================================
 * Mounts on:
 *   - Front Website (`index.html`, `/suites/`)
 *   - All 29 Digital Worlds (`w01_*.html` .. `w29_*.html`)
 *   - Embedded top-bar `24/7 Support` drawer inside 60 Trilogy Blades + 25 Softwares + 5 Doors
 *
 * Guarantees:
 *   - Silent by default (`audioMuted === true`), <50ms instant mute toggle
 *   - 8-Language support: EN, ES, PT-BR, JA, KO, ZH, DE, FR
 *   - Live `/api/autonomy/support/message` connection with instant offline `Solnik MCR-0150` fallback
 *   - Sends ONLY safe diagnostic context (`door`, `suiteId`, `bladeId`, `worldCode`, `appVersion`), zero private files
 */

export const MUSE_SUPPORT_LANGS_8 = Object.freeze(['EN', 'ES', 'PT-BR', 'JA', 'KO', 'ZH', 'DE', 'FR']);

function detectBrowserLang8() {
  const nav = (typeof navigator !== 'undefined' ? navigator.language || 'en' : 'en').toLowerCase();
  if (nav.startsWith('pt')) return 'PT-BR';
  if (nav.startsWith('es')) return 'ES';
  if (nav.startsWith('ja')) return 'JA';
  if (nav.startsWith('ko')) return 'KO';
  if (nav.startsWith('zh')) return 'ZH';
  if (nav.startsWith('de')) return 'DE';
  if (nav.startsWith('fr')) return 'FR';
  return 'EN';
}

function detectPageContext() {
  const p = (typeof window !== 'undefined' ? window.location.pathname : '/') || '/';
  const m = /\/(w\d{2})_/i.exec(p);
  if (m) return { channel: 'web_city_hologram', worldCode: m[1].toUpperCase(), label: `${m[1].toUpperCase()} Alien Kiosk` };
  if (/\/suites/i.test(p)) return { channel: 'in_software_drawer', worldCode: 'TRILOGY', label: '20-in-1 Software Suites' };
  return { channel: 'web_city_hologram', worldCode: 'FRONT_GATE', label: 'PROVADIA Front Gate' };
}

function resolveApiBase() {
  if (typeof window !== 'undefined') {
    if (window.PROVADIA_API_BASE) return String(window.PROVADIA_API_BASE).replace(/\/+$/, '');
    const h = window.location.hostname;
    if (h === '127.0.0.1' || h === 'localhost') return '';
  }
  return 'https://api.provadiacoin.com';
}

const state = {
  audioMuted: true,
  open: false,
  language: detectBrowserLang8(),
  diagnosticContext: null,
  lastTicket: null,
};

let orbEl = null;
let drawerEl = null;

function ensureDom() {
  if (typeof document === 'undefined') return null;
  if (orbEl) return { orbEl, drawerEl };

  const ctx = detectPageContext();
  state.diagnosticContext = { door: 'web', worldCode: ctx.worldCode, appVersion: '50.1.0' };

  orbEl = document.createElement('div');
  orbEl.id = 'provadia-muse-support-orb';
  orbEl.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:99950;display:flex;align-items:center;gap:6px;font-family:Segoe UI,system-ui,sans-serif;';
  orbEl.innerHTML = `
    <button type="button" id="muse-orb-mute-btn" title="Instant Mute/Unmute (<50ms)" style="min-height:38px;min-width:38px;padding:0 10px;border-radius:999px;border:1px solid #00e5ff;background:rgba(7,12,24,0.94);color:#aef7ff;font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,0.55);">🔇</button>
    <button type="button" id="muse-orb-open-btn" style="min-height:42px;padding:8px 16px;border-radius:999px;border:1.5px solid #f5c85b;background:linear-gradient(135deg,#071327,#17253e);color:#ffe7a3;font-size:12px;font-weight:900;letter-spacing:0.04em;cursor:pointer;box-shadow:0 10px 30px rgba(0,229,255,0.28);">✦ 24/7 LIVE MUSE SUPPORT</button>
  `;

  drawerEl = document.createElement('aside');
  drawerEl.id = 'provadia-muse-support-drawer';
  drawerEl.setAttribute('aria-label', 'Captain Muse 24/7 Hologram Support Concierge');
  drawerEl.style.cssText = 'position:fixed;right:16px;bottom:68px;z-index:99955;width:min(410px,calc(100vw - 32px));max-height:76vh;display:none;flex-direction:column;gap:10px;padding:14px;border-radius:16px;background:linear-gradient(160deg,rgba(6,10,20,0.98),rgba(11,26,46,0.97));border:1.5px solid #f5c85b;color:#eef6ff;box-shadow:0 24px 70px rgba(0,0,0,0.85);font-family:Segoe UI,system-ui,sans-serif;';
  drawerEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid rgba(245,200,91,0.28);padding-bottom:8px;">
      <div>
        <div style="font-size:10px;font-weight:900;letter-spacing:0.12em;color:#00e5ff;">CAPTAIN MUSE 24/7 · 7 CHANNELS · 8 LANGUAGES</div>
        <div style="font-size:14px;font-weight:900;color:#f5c85b;" id="muse-drawer-ctx-label">${ctx.label}</div>
      </div>
      <div style="display:flex;gap:6px;align-items:center;">
        <select id="muse-lang-select" aria-label="Support Language" style="padding:4px 6px;border-radius:7px;border:1px solid #00e5ff;background:#091426;color:#eef6ff;font-size:11px;font-weight:700;">
          ${MUSE_SUPPORT_LANGS_8.map((l) => `<option value="${l}" ${l === state.language ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        <button type="button" id="muse-drawer-close" style="min-height:30px;padding:3px 9px;border-radius:7px;border:1px solid rgba(255,255,255,0.3);background:#091426;color:#fff;cursor:pointer;font-weight:800;">✕</button>
      </div>
    </div>
    <div id="muse-chat-log" style="display:flex;flex-direction:column;gap:8px;overflow-y:auto;max-height:240px;padding:6px;border-radius:10px;background:#040812;border:1px solid rgba(0,229,255,0.22);font-size:12px;">
      <div style="padding:8px;border-radius:8px;background:rgba(0,229,255,0.1);border:1px solid rgba(0,229,255,0.28);color:#cfe7ff;">
        Captain Muse Online ($0.00 AI Burn · Iron-Salt Firewall Active). Ask in any of 8 languages about the 60 Blades, 5 Device Doors, -10% Coin Checkout, YouTube #1 Cinema, or request Tier-3 Founder Review.
      </div>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      <button type="button" data-muse-q="Where can I download all 5 Windows/Mac/iPad/iPhone/Android installers?" style="font-size:10px;padding:4px 8px;border-radius:6px;border:1px solid #5ceab8;background:rgba(92,234,184,0.12);color:#b8ffe5;cursor:pointer;">5 Doors Help</button>
      <button type="button" data-muse-q="How does the -10% PROVADIA Coin & 22-Contracts checkout discount work?" style="font-size:10px;padding:4px 8px;border-radius:6px;border:1px solid #f5c85b;background:rgba(245,200,91,0.12);color:#ffe7a3;cursor:pointer;">-10% Coin Checkout</button>
      <button type="button" data-muse-q="I need a billing exception or refund review from Founder George." style="font-size:10px;padding:4px 8px;border-radius:6px;border:1px solid #ff8b96;background:rgba(255,139,150,0.12);color:#ffd6da;cursor:pointer;">Request Refund Review</button>
    </div>
    <form id="muse-chat-form" style="display:flex;gap:6px;">
      <input id="muse-chat-input" type="text" placeholder="Ask Captain Muse or Solnik MCR-0150..." style="flex:1;padding:8px 10px;border-radius:8px;border:1px solid rgba(0,229,255,0.45);background:#071222;color:#fff;font-size:12px;" />
      <button type="submit" id="muse-chat-send" style="padding:8px 14px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.2);color:#ffe7a3;font-size:12px;font-weight:900;cursor:pointer;">Send</button>
    </form>
    <div style="display:flex;justify-content:space-between;font-size:10px;color:#8ad8ff;">
      <span>Channels: Web · Software · YT · TG · Discord · Email · X</span>
      <span>Contact: onejobkits@onejobkits.com</span>
    </div>
  `;

  document.body.append(orbEl, drawerEl);

  const toggleMute = () => {
    state.audioMuted = !state.audioMuted;
    const btn = orbEl.querySelector('#muse-orb-mute-btn');
    if (btn) btn.textContent = state.audioMuted ? '🔇' : '🔊';
    return state.audioMuted;
  };
  orbEl.querySelector('#muse-orb-mute-btn').onclick = toggleMute;
  orbEl.querySelector('#muse-orb-open-btn').onclick = () => {
    state.open = !state.open;
    drawerEl.style.display = state.open ? 'flex' : 'none';
  };
  drawerEl.querySelector('#muse-drawer-close').onclick = () => {
    state.open = false;
    drawerEl.style.display = 'none';
  };
  drawerEl.querySelector('#muse-lang-select').onchange = (e) => {
    state.language = e.target.value;
  };
  drawerEl.querySelectorAll('[data-muse-q]').forEach((btn) => {
    btn.onclick = () => sendSupportMessage(btn.getAttribute('data-muse-q'));
  });
  drawerEl.querySelector('#muse-chat-form').onsubmit = (e) => {
    e.preventDefault();
    const inp = drawerEl.querySelector('#muse-chat-input');
    const txt = (inp?.value || '').trim();
    if (!txt) return;
    inp.value = '';
    sendSupportMessage(txt);
  };

  return { orbEl, drawerEl };
}

function appendChatBubble(role, text, meta = '') {
  const log = drawerEl?.querySelector('#muse-chat-log');
  if (!log) return;
  const div = document.createElement('div');
  const isUser = role === 'user';
  div.style.cssText = isUser
    ? 'align-self:flex-end;max-width:86%;padding:7px 10px;border-radius:10px;background:rgba(245,200,91,0.16);border:1px solid rgba(245,200,91,0.45);color:#ffe7a3;'
    : 'align-self:flex-start;max-width:92%;padding:8px 10px;border-radius:10px;background:rgba(0,229,255,0.1);border:1px solid rgba(0,229,255,0.34);color:#eef6ff;';
  div.innerHTML = `<div>${text.replace(/</g, '&lt;')}</div>${meta ? `<div style="margin-top:4px;font-size:10px;color:#5ceab8;font-weight:800;">${meta}</div>` : ''}`;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

export async function sendSupportMessage(text, overrideCtx = null) {
  ensureDom();
  appendChatBubble('user', text);
  const ctx = overrideCtx || state.diagnosticContext || {};
  const payload = {
    channel: ctx.bladeId || ctx.suiteId ? 'in_software_drawer' : 'web_city_hologram',
    language: state.language,
    message: text,
    diagnosticContext: ctx,
  };
  try {
    const base = resolveApiBase();
    const r = await fetch(`${base}/api/autonomy/support/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const j = await r.json();
    if (j?.ticket) {
      state.lastTicket = j.ticket;
      appendChatBubble('muse', j.ticket.reply, `${j.ticket.ticketId} · ${j.ticket.state} (${j.ticket.language})`);
      return j;
    }
  } catch {}
  const offlineTicket = {
    ticketId: `SOLNIK-OFFLINE-${Date.now().toString(36).toUpperCase()}`,
    state: 'OFFLINE_SOLNIK_MCR0150_RESOLVED',
    language: state.language,
    reply: 'Offline Solnik MCR-0150 Fallback: Your local SQLite-WASM/OPFS vault, 60 Blades & exporters run 100% offline. Reconnect when ready for 7-channel Captain Muse Escalation.',
  };
  state.lastTicket = offlineTicket;
  appendChatBubble('muse', offlineTicket.reply, `${offlineTicket.ticketId} · ${offlineTicket.state}`);
  return { ok: true, offline: true, ticket: offlineTicket };
}

export function openMuseSupportDrawer(diagContext = null) {
  ensureDom();
  if (diagContext && typeof diagContext === 'object') {
    state.diagnosticContext = { ...state.diagnosticContext, ...diagContext };
    const lbl = drawerEl?.querySelector('#muse-drawer-ctx-label');
    if (lbl) lbl.textContent = diagContext.bladeId ? `In-Software Drawer (${diagContext.bladeId})` : (diagContext.worldCode || 'PROVADIA Concierge');
  }
  state.open = true;
  if (drawerEl) drawerEl.style.display = 'flex';
  return drawerEl;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_MUSE_SUPPORT_V50 = {
    get audioMuted() { return state.audioMuted; },
    toggleMute: () => {
      ensureDom();
      orbEl?.querySelector('#muse-orb-mute-btn')?.click();
      return state.audioMuted;
    },
    openDrawer: openMuseSupportDrawer,
    sendMessage: sendSupportMessage,
    getLastTicket: () => state.lastTicket,
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureDom);
  else ensureDom();
}
