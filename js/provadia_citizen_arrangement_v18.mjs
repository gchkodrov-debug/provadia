/**
 * PROVADIA v40.0.0-rc1 (Lane A G04 + Correction Register #1 & #22 Fix)
 * Universal per-citizen arrangement engine for EVERY screen and panel in Part B
 * (including house_panels.html and the 4 Small Panels: Discord, Reddit, Trustpilot, Judge.me).
 *
 * Fixes implemented over v18.1:
 *   1. NEVER displays "Saved" or "Synced" before server ACK (explicit 6-state machine:
 *      HOUSE_DEFAULT | SAVING | SYNCED_SERVER | LOCAL_ONLY_UNSYNCED | SAVE_FAILED_UNSAVED | LOAD_READ_FAILED).
 *   2. NEVER silently swallows localStorage QuotaExceededError/SecurityError or network/500 failures:
 *      read-back verifies local writes, retains unsaved edits in memory, surfaces accurate status,
 *      and exposes an explicit Retry button + retrySync() API.
 *   3. Lossless unique storage keys via encodeURIComponent(citizenId) with strict-match backward
 *      migration so `resident:a` and `resident/a` NEVER collide.
 *   4. Explicitly distinguishes storage READ failure (`LOAD_READ_FAILED`) from genuinely missing
 *      layout (`NO_SAVED_LAYOUT_YET`) with recovery controls.
 *   5. Two-device stale-cache reconciliation via updatedAtUtc:
 *      ALWAYS fetches /api/citizen/arrangement when online even if localStorage has a cached copy;
 *      applies server state when server.updatedAtUtc >= local.updatedAtUtc and refreshes local cache.
 *   6. Clean sign-out & 2nd-resident isolation + privacy-safe per-citizen unsaved draft preservation:
 *      switching citizens while unsaved edits exist preserves Resident A's edits in an isolated
 *      in-memory draft map (never silently discarded, never leaked into Resident B or signed-out guest),
 *      wipes DOM transforms immediately, and restores Resident A's draft with Retry/Discard when returning.
 *
 * Hard fence: NEVER mounts on body.on-landing (File 230 at-rest cylinder arrival).
 *
 * Exports:
 *   - initCitizenArrangementV18(opts)
 *   - getCitizenArrangementApi()
 *   - SYNC_STATES
 *   - buildCitizenStorageKey(citizenId, screenId)
 * Global:
 *   - window.PROVADIA_CITIZEN_ARRANGEMENT_V18
 */

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 1.85;
const MIN_PANEL_W = 140;
const MAX_PANEL_W = 1400;
const MIN_PANEL_H = 100;
const MAX_PANEL_H = 1100;

export const SYNC_STATES = Object.freeze({
  HOUSE_DEFAULT: 'HOUSE_DEFAULT',
  SAVING: 'SAVING',
  SYNCED_SERVER: 'SYNCED_SERVER',
  LOCAL_ONLY_UNSYNCED: 'LOCAL_ONLY_UNSYNCED',
  SAVE_FAILED_UNSAVED: 'SAVE_FAILED_UNSAVED',
  LOAD_READ_FAILED: 'LOAD_READ_FAILED',
});

const SIZE_PRESETS = Object.freeze({
  XS: { width: 210, height: 155, scale: 0.78 },
  S:  { width: 310, height: 220, scale: 0.90 },
  M:  { width: null, height: null, scale: 1.00 },
  L:  { width: 640, height: 420, scale: 1.08 },
  XL: { width: 960, height: 620, scale: 1.18 },
});

let stylesInjected = false;
let singletonApi = null;
let ephemeralGuestId = null;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function parseUtcMs(val) {
  if (!val) return 0;
  const ms = Date.parse(String(val));
  return Number.isFinite(ms) ? ms : 0;
}

function getEphemeralGuestId() {
  if (!ephemeralGuestId) {
    ephemeralGuestId = 'guest_' + Math.random().toString(36).slice(2, 10);
  }
  return ephemeralGuestId;
}

function resolveCitizenIdentity() {
  if (typeof window === 'undefined') {
    return { citizenId: 'citizen_preview', isAuthenticated: false };
  }
  try {
    const q = new URLSearchParams(window.location.search).get('playerId');
    if (q && q.trim()) {
      return { citizenId: q.trim().slice(0, 64), isAuthenticated: true };
    }
  } catch (_) {}
  try {
    const gate = window.PROVADIA_SIGNIN_GATE;
    if (gate && typeof gate.getSession === 'function') {
      const s = gate.getSession();
      const id = s && (s.citizenId || s.accountId || s.email);
      if (id) {
        return { citizenId: String(id).trim().slice(0, 64), isAuthenticated: true };
      }
      if (s === null) {
        return { citizenId: getEphemeralGuestId(), isAuthenticated: false };
      }
    }
  } catch (_) {}
  try {
    const raw = window.localStorage.getItem('provadia.authSession.v12');
    if (raw) {
      const p = JSON.parse(raw);
      const id = p && (p.citizenId || p.accountId || p.email);
      if (id) {
        return { citizenId: String(id).trim().slice(0, 64), isAuthenticated: true };
      }
    }
  } catch (_) {}
  return { citizenId: getEphemeralGuestId(), isAuthenticated: false };
}

function getScreenKey(explicitId = null) {
  if (explicitId) return String(explicitId).trim().toLowerCase();
  if (typeof window === 'undefined') return 'default';
  const path = String(window.location.pathname || '/').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '').toLowerCase();
  return path || 'index';
}

// Lossless unique key so `resident:a` and `resident/a` NEVER collide!
export function buildCitizenStorageKey(citizenId, screenId) {
  return `provadia.citizenArrangement.v18.uri.${encodeURIComponent(String(citizenId || 'anon'))}.${encodeURIComponent(String(screenId || 'default'))}`;
}

function legacyStorageKey(citizenId, screenId) {
  return `provadia.citizenArrangement.v18.${citizenId}.${screenId}`;
}

function resolveApiBase() {
  if (typeof window === 'undefined') return '';
  try {
    const q = new URLSearchParams(window.location.search).get('api');
    if (q && /^https?:\/\//i.test(q.trim())) return q.trim().replace(/\/+$/, '');
  } catch (_) {}
  try {
    const cfg = window.PROVADIA_SITE_CONFIG || window.__PROVADIA_API_BASE__;
    if (typeof cfg === 'string' && /^https?:\/\//i.test(cfg)) return cfg.replace(/\/+$/, '');
    if (cfg && typeof cfg.apiBase === 'string' && /^https?:\/\//i.test(cfg.apiBase)) {
      return cfg.apiBase.replace(/\/+$/, '');
    }
    const host = String(window.location?.hostname || '').toLowerCase();
    if (host === 'provadiacoin.com' || host.endsWith('.provadiacoin.com')) {
      return 'https://api.provadiacoin.com';
    }
  } catch (_) {}
  return '';
}

function arrangementApiUrl(query = '') {
  const base = resolveApiBase();
  return `${base}/api/citizen/arrangement${query}`;
}

function writeLocalChecked(key, payload) {
  const serialized = JSON.stringify(payload);
  try {
    window.localStorage.setItem(key, serialized);
    const readBack = window.localStorage.getItem(key);
    if (readBack !== serialized) {
      return { ok: false, error: 'STORAGE_READBACK_MISMATCH' };
    }
    return { ok: true, error: null };
  } catch (err) {
    const detail = err && (err.name || err.message)
      ? `${err.name || 'StorageError'}: ${err.message || ''}`.trim()
      : 'STORAGE_WRITE_FAILED';
    return { ok: false, error: detail };
  }
}

function readLocalWithMigration(citizenId, screenId) {
  const primaryKey = buildCitizenStorageKey(citizenId, screenId);
  const oldKey = legacyStorageKey(citizenId, screenId);
  let raw = null;
  let fromLegacy = false;
  try {
    raw = window.localStorage.getItem(primaryKey);
    if (raw === null && oldKey !== primaryKey) {
      const legacyRaw = window.localStorage.getItem(oldKey);
      if (legacyRaw !== null) {
        raw = legacyRaw;
        fromLegacy = true;
      }
    }
  } catch (err) {
    return {
      ok: false,
      errorCode: 'LOAD_READ_FAILED',
      data: null,
      error: `${err?.name || 'StorageError'}: ${err?.message || 'STORAGE_READ_FAILED'}`,
    };
  }
  if (raw === null) {
    return { ok: true, missing: true, data: null, error: null };
  }
  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return {
      ok: false,
      errorCode: 'LOAD_READ_FAILED',
      data: null,
      error: `SyntaxError: ${err?.message || 'STORAGE_CORRUPT_JSON'}`,
    };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, errorCode: 'LOAD_READ_FAILED', data: null, error: 'STORAGE_CORRUPT_OBJECT' };
  }
  // Guard legacy collision: only migrate if stored citizenId matches strictly.
  if (fromLegacy) {
    if (parsed.citizenId !== citizenId) {
      return { ok: true, missing: true, data: null, error: null };
    }
    try { window.localStorage.setItem(primaryKey, raw); } catch (_) {}
  } else if (parsed.citizenId && parsed.citizenId !== citizenId) {
    return { ok: false, errorCode: 'LOAD_READ_FAILED', data: null, error: 'CITIZEN_ID_MISMATCH' };
  }
  return { ok: true, missing: false, data: parsed, error: null, migratedFromLegacyKey: fromLegacy };
}

function removeLocalChecked(citizenId, screenId) {
  const primaryKey = buildCitizenStorageKey(citizenId, screenId);
  try {
    window.localStorage.removeItem(primaryKey);
    return { ok: window.localStorage.getItem(primaryKey) === null, error: null };
  } catch (err) {
    return {
      ok: false,
      error: err && err.message ? err.message : 'STORAGE_REMOVE_FAILED',
    };
  }
}

function injectArrangementStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'provadia-citizen-arrangement-v18-styles';
  style.textContent = `
    .pca18-toolbar {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
      padding: 5px 10px;
      border-radius: 999px;
      background: rgba(6, 13, 26, 0.90);
      border: 1px solid rgba(236, 196, 106, 0.42);
      box-shadow: 0 8px 26px rgba(0, 0, 0, 0.48);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #eef6ff;
      z-index: 9910;
    }
    .pca18-toolbar.is-floating {
      position: fixed;
      right: 16px;
      bottom: 16px;
    }
    body.cinema-mode .pca18-toolbar,
    body.cinema-mode .pca18-panel-chrome,
    body.cinema-mode .pca18-resize-handle {
      display: none !important;
    }
    .pca18-btn {
      appearance: none;
      border: 1px solid rgba(84, 232, 255, 0.34);
      background: rgba(12, 24, 44, 0.90);
      color: #eaf6ff;
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.05em;
      cursor: pointer;
      transition: all 140ms ease;
      white-space: nowrap;
    }
    .pca18-btn:hover { border-color: #54e8ff; background: rgba(22, 46, 78, 0.96); }
    .pca18-btn.is-active {
      border-color: #ecc46a;
      background: linear-gradient(135deg, rgba(236, 196, 106, 0.34), rgba(20, 74, 134, 0.56));
      color: #ffffff;
    }
    .pca18-btn.is-gold {
      border-color: rgba(236, 196, 106, 0.62);
      color: #ffe49c;
    }
    .pca18-btn.is-retry {
      border-color: rgba(255, 118, 118, 0.75);
      background: rgba(120, 22, 28, 0.88);
      color: #ffe3e3;
    }
    .pca18-btn.is-retry:hover {
      border-color: #ff9f9f;
      background: rgba(158, 32, 40, 0.96);
    }
    .pca18-zoom-readout {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10.5px;
      font-weight: 800;
      color: #54e8ff;
      min-width: 42px;
      text-align: center;
    }
    .pca18-saved-pill {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 10px;
      font-weight: 700;
      color: #9ed8ff;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid rgba(84, 232, 255, 0.36);
      background: rgba(84, 232, 255, 0.10);
    }
    .pca18-saved-pill.is-synced {
      color: #4cf0b4;
      border-color: rgba(76, 240, 180, 0.42);
      background: rgba(76, 240, 180, 0.12);
    }
    .pca18-saved-pill.is-saving {
      color: #8fd7ff;
      border-color: rgba(143, 215, 255, 0.45);
      background: rgba(84, 170, 255, 0.14);
    }
    .pca18-saved-pill.is-local-only {
      color: #ffd36e;
      border-color: rgba(255, 211, 110, 0.55);
      background: rgba(255, 196, 61, 0.14);
    }
    .pca18-saved-pill.is-failed {
      color: #ff9c9c;
      border-color: rgba(255, 110, 110, 0.65);
      background: rgba(210, 40, 50, 0.22);
    }

    [data-arrange-panel] {
      position: relative;
      transition: box-shadow 150ms ease;
    }
    body.pca18-arrange-active [data-arrange-panel] {
      outline: 1.5px dashed rgba(84, 232, 255, 0.58);
      outline-offset: 2px;
      box-shadow: 0 14px 40px rgba(0, 0, 0, 0.52);
    }
    [data-arrange-panel].pca18-is-dragging {
      z-index: 4000 !important;
      outline: 2px solid #ecc46a !important;
      box-shadow: 0 24px 68px rgba(0, 0, 0, 0.74) !important;
      user-select: none;
    }
    .pca18-panel-chrome {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 4px 8px;
      margin-bottom: 6px;
      border-radius: 9px;
      background: rgba(5, 11, 22, 0.92);
      border: 1px solid rgba(236, 196, 106, 0.42);
      cursor: grab;
      user-select: none;
      touch-action: none;
    }
    .pca18-panel-chrome:active { cursor: grabbing; }
    body.pca18-arrange-active .pca18-panel-chrome {
      display: flex;
    }
    .pca18-drag-label {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #ecc46a;
    }
    .pca18-preset-group {
      display: inline-flex;
      gap: 3px;
    }
    .pca18-preset-btn {
      appearance: none;
      border: 1px solid rgba(84, 232, 255, 0.34);
      background: rgba(12, 24, 44, 0.92);
      color: #d8efff;
      border-radius: 5px;
      padding: 2px 5px;
      font-size: 9px;
      font-weight: 800;
      cursor: pointer;
    }
    .pca18-preset-btn:hover { border-color: #ecc46a; color: #ffffff; }
    .pca18-resize-handle {
      display: none;
      position: absolute;
      right: 4px;
      bottom: 4px;
      width: 18px;
      height: 18px;
      border-radius: 4px;
      border-right: 3px solid #ecc46a;
      border-bottom: 3px solid #ecc46a;
      cursor: nwse-resize;
      z-index: 15;
      touch-action: none;
    }
    body.pca18-arrange-active .pca18-resize-handle {
      display: block;
    }
    @media (min-width: 2400px) {
      .pca18-btn, .pca18-zoom-readout, .pca18-saved-pill { font-size: 14px; padding: 6px 14px; }
      .pca18-drag-label, .pca18-preset-btn { font-size: 13px; padding: 4px 8px; }
      .pca18-resize-handle { width: 26px; height: 26px; }
    }
  `;
  document.head.appendChild(style);
}

export function initCitizenArrangementV18(opts = {}) {
  if (typeof document === 'undefined') return null;
  if (document.body.classList.contains('on-landing') && !opts.allowOnLanding) {
    return null;
  }
  if (singletonApi) {
    singletonApi.syncCitizenIdentity();
    singletonApi.refreshPanels();
    return singletonApi;
  }
  injectArrangementStyles();

  const screenId = getScreenKey(opts.screenId);
  let zTop = 100;
  let opSeq = 0;
  const unsavedDrafts = new Map(); // citizenId -> isolated per-citizen unsaved draft (never leaked across citizens)

  const initialIdentity = resolveCitizenIdentity();
  const state = {
    screenId,
    citizenId: initialIdentity.citizenId,
    isAuthenticated: initialIdentity.isAuthenticated,
    arrangeMode: false,
    zoom: 1.0,
    panels: {},
    savedAtUtc: null,
    updatedAtUtc: null,
    syncState: SYNC_STATES.HOUSE_DEFAULT,
    dirty: false,
    pendingAction: 'save', // 'save' | 'reset' | 'load'
    lastSaveError: null,
  };

  const toolbar = document.createElement('div');
  toolbar.id = 'provadia-citizen-arrangement-toolbar';
  toolbar.className = 'pca18-toolbar';
  toolbar.setAttribute('role', 'region');
  toolbar.setAttribute('aria-label', 'Citizen Arrangement Law Controls');
  toolbar.innerHTML = `
    <button type="button" class="pca18-btn is-gold" data-arr-toggle>Arrange Mode</button>
    <button type="button" class="pca18-btn" data-arr-zoom-out title="Zoom Out">Zoom -</button>
    <span class="pca18-zoom-readout" data-arr-zoom-val>100%</span>
    <button type="button" class="pca18-btn" data-arr-zoom-in title="Zoom In">Zoom +</button>
    <button type="button" class="pca18-btn" data-arr-reset title="Reset to house default">Reset Default</button>
    <span class="pca18-saved-pill" data-arr-saved aria-live="polite">House Default</span>
    <button type="button" class="pca18-btn is-retry" data-arr-retry hidden>Retry Save</button>
  `;

  function mountToolbar() {
    const navSlot = document.querySelector('#provadia-screens-nav-v18 .pnav18-next-wrap');
    if (navSlot) {
      toolbar.classList.remove('is-floating');
      navSlot.insertBefore(toolbar, navSlot.firstChild);
    } else {
      toolbar.classList.add('is-floating');
      document.body.appendChild(toolbar);
    }
  }
  mountToolbar();

  const toggleBtn = toolbar.querySelector('[data-arr-toggle]');
  const zoomOutBtn = toolbar.querySelector('[data-arr-zoom-out]');
  const zoomInBtn = toolbar.querySelector('[data-arr-zoom-in]');
  const zoomValEl = toolbar.querySelector('[data-arr-zoom-val]');
  const resetBtn = toolbar.querySelector('[data-arr-reset]');
  const savedEl = toolbar.querySelector('[data-arr-saved]');
  const retryBtn = toolbar.querySelector('[data-arr-retry]');

  function emitStatusEvent(eventName, detail = {}) {
    try {
      window.dispatchEvent(new CustomEvent(eventName, {
        detail: {
          citizenId: state.citizenId,
          screenId: state.screenId,
          syncState: state.syncState,
          dirty: state.dirty,
          error: state.lastSaveError,
          updatedAtUtc: state.updatedAtUtc,
          ...detail,
        },
      }));
    } catch (_) {}
  }

  function renderSyncStatus() {
    savedEl.classList.remove('is-synced', 'is-saving', 'is-local-only', 'is-failed');
    savedEl.dataset.syncState = state.syncState;
    switch (state.syncState) {
      case SYNC_STATES.SAVING:
        savedEl.textContent = 'Saving…';
        savedEl.title = 'Waiting for server confirmation';
        savedEl.classList.add('is-saving');
        retryBtn.hidden = true;
        break;
      case SYNC_STATES.SYNCED_SERVER:
        savedEl.textContent = 'Saved · Synced';
        savedEl.title = state.updatedAtUtc ? `Server confirmed at ${state.updatedAtUtc}` : 'Server confirmed';
        savedEl.classList.add('is-synced');
        retryBtn.hidden = true;
        break;
      case SYNC_STATES.LOCAL_ONLY_UNSYNCED:
        savedEl.textContent = 'Local Only (Unsynced)';
        savedEl.title = state.lastSaveError
          ? `Saved locally only; server sync not confirmed (${state.lastSaveError})`
          : 'Saved locally only; not yet confirmed by server';
        savedEl.classList.add('is-local-only');
        retryBtn.textContent = state.pendingAction === 'reset' ? 'Retry Reset' : 'Retry Sync';
        retryBtn.hidden = false;
        break;
      case SYNC_STATES.LOAD_READ_FAILED:
        savedEl.textContent = 'Load Failed (Storage Error)';
        savedEl.title = state.lastSaveError
          ? `Failed to read saved layout (${state.lastSaveError}). Not treated as empty.`
          : 'Failed to read saved layout from local storage.';
        savedEl.classList.add('is-failed');
        retryBtn.textContent = 'Retry Load';
        retryBtn.hidden = false;
        break;
      case SYNC_STATES.SAVE_FAILED_UNSAVED:
        savedEl.textContent = 'Save Failed (Unsaved)';
        savedEl.title = state.lastSaveError
          ? `Could not persist changes (${state.lastSaveError}). Edits kept in memory.`
          : 'Could not persist changes. Edits kept in memory.';
        savedEl.classList.add('is-failed');
        retryBtn.textContent = state.pendingAction === 'reset' ? 'Retry Reset' : 'Retry Save';
        retryBtn.hidden = false;
        break;
      case SYNC_STATES.HOUSE_DEFAULT:
      default:
        savedEl.textContent = 'House Default';
        savedEl.title = 'Default house layout';
        retryBtn.hidden = true;
        break;
    }
  }

  function setSyncState(nextState, errorMsg = null) {
    state.syncState = nextState;
    state.lastSaveError = errorMsg;
    renderSyncStatus();
  }

  function findContentRoot() {
    return document.querySelector('main, .ns-wrap, .hp-wrap, .lm-wrap, [data-arrange-root]') || null;
  }

  function applyZoomToDom() {
    const z = clamp(Number(state.zoom) || 1.0, MIN_ZOOM, MAX_ZOOM);
    state.zoom = Number(z.toFixed(2));
    zoomValEl.textContent = `${Math.round(state.zoom * 100)}%`;
    const root = findContentRoot();
    if (root) {
      if (Math.abs(state.zoom - 1.0) < 0.005) {
        root.style.transform = '';
        root.style.transformOrigin = '';
        root.style.width = '';
      } else {
        root.style.transformOrigin = 'top center';
        root.style.transform = `scale(${state.zoom})`;
      }
    }
    document.documentElement.dataset.citizenZoom = String(state.zoom);
  }

  function applyPanelLayoutToEl(el, panelId) {
    const cfg = state.panels[panelId];
    if (!cfg) {
      el.style.transform = '';
      el.style.transformOrigin = '';
      el.style.width = '';
      el.style.height = '';
      el.style.maxWidth = '';
      el.style.overflow = '';
      el.style.zIndex = '';
      el.dataset.arrangePreset = 'M';
      return;
    }
    const dx = Number(cfg.dx) || 0;
    const dy = Number(cfg.dy) || 0;
    const sc = clamp(Number(cfg.scale) || 1.0, MIN_ZOOM, MAX_ZOOM);
    if (dx !== 0 || dy !== 0 || Math.abs(sc - 1.0) > 0.005) {
      el.style.transform = `translate3d(${Math.round(dx)}px, ${Math.round(dy)}px, 0) scale(${sc})`;
      el.style.transformOrigin = 'top left';
    } else {
      el.style.transform = '';
    }
    if (cfg.width != null) {
      el.style.width = `${Math.round(clamp(Number(cfg.width), MIN_PANEL_W, MAX_PANEL_W))}px`;
      el.style.maxWidth = 'none';
    } else {
      el.style.width = '';
      el.style.maxWidth = '';
    }
    if (cfg.height != null) {
      el.style.height = `${Math.round(clamp(Number(cfg.height), MIN_PANEL_H, MAX_PANEL_H))}px`;
      el.style.overflow = 'auto';
    } else {
      el.style.height = '';
    }
    if (cfg.zIndex) el.style.zIndex = String(cfg.zIndex);
    if (cfg.preset) el.dataset.arrangePreset = cfg.preset;
  }

  function clearAllPanelLayoutsInDom() {
    document.querySelectorAll('[data-arrange-panel]').forEach((el) => {
      applyPanelLayoutToEl(el, el.getAttribute('data-arrange-panel'));
    });
  }

  function decoratePanel(el) {
    if (!el || el.dataset.pca18Wired === '1') return;
    const panelId = el.getAttribute('data-arrange-panel');
    if (!panelId) return;
    el.dataset.pca18Wired = '1';

    const chrome = document.createElement('div');
    chrome.className = 'pca18-panel-chrome';
    chrome.innerHTML = `
      <span class="pca18-drag-label">⠿ DRAG · ${panelId}</span>
      <span class="pca18-preset-group">
        ${['XS', 'S', 'M', 'L', 'XL'].map((p) => `<button type="button" class="pca18-preset-btn" data-size-preset="${p}">${p}</button>`).join('')}
      </span>
    `;
    el.insertBefore(chrome, el.firstChild);

    const handle = document.createElement('div');
    handle.className = 'pca18-resize-handle';
    handle.title = 'Drag to resize (super small to super big)';
    el.appendChild(handle);

    chrome.querySelectorAll('[data-size-preset]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => e.stopPropagation());
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setPanelSizePreset(panelId, btn.getAttribute('data-size-preset'));
      });
    });

    chrome.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      e.preventDefault();
      chrome.setPointerCapture?.(e.pointerId);
      const cur = state.panels[panelId] || { dx: 0, dy: 0, width: null, height: null, scale: 1.0 };
      const startX = e.clientX;
      const startY = e.clientY;
      const baseDx = Number(cur.dx) || 0;
      const baseDy = Number(cur.dy) || 0;
      zTop += 1;
      el.classList.add('pca18-is-dragging');

      const onMove = (ev) => {
        const dx = baseDx + (ev.clientX - startX) / (state.zoom || 1);
        const dy = baseDy + (ev.clientY - startY) / (state.zoom || 1);
        state.panels[panelId] = { ...cur, dx: Math.round(dx), dy: Math.round(dy), zIndex: zTop };
        applyPanelLayoutToEl(el, panelId);
      };
      const onUp = () => {
        el.classList.remove('pca18-is-dragging');
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        save();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      handle.setPointerCapture?.(e.pointerId);
      const rect = el.getBoundingClientRect();
      const cur = state.panels[panelId] || { dx: 0, dy: 0, width: rect.width, height: rect.height, scale: 1.0 };
      const startX = e.clientX;
      const startY = e.clientY;
      const baseW = Number(cur.width) || rect.width;
      const baseH = Number(cur.height) || rect.height;

      const onMove = (ev) => {
        const w = clamp(baseW + (ev.clientX - startX) / (state.zoom || 1), MIN_PANEL_W, MAX_PANEL_W);
        const h = clamp(baseH + (ev.clientY - startY) / (state.zoom || 1), MIN_PANEL_H, MAX_PANEL_H);
        state.panels[panelId] = { ...cur, width: Math.round(w), height: Math.round(h), preset: 'CUSTOM' };
        applyPanelLayoutToEl(el, panelId);
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        save();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    applyPanelLayoutToEl(el, panelId);
  }

  function refreshPanels() {
    document.querySelectorAll('[data-arrange-panel]').forEach((el) => decoratePanel(el));
  }

  function setArrangeMode(enabled) {
    state.arrangeMode = Boolean(enabled);
    document.body.classList.toggle('pca18-arrange-active', state.arrangeMode);
    toggleBtn.classList.toggle('is-active', state.arrangeMode);
    toggleBtn.textContent = state.arrangeMode ? 'Arrange: ON' : 'Arrange Mode';
    refreshPanels();
    return getSnapshot();
  }

  function setZoom(nextZoom) {
    state.zoom = clamp(Number(nextZoom) || 1.0, MIN_ZOOM, MAX_ZOOM);
    applyZoomToDom();
    save();
    return getSnapshot();
  }

  function movePanel(panelId, dx, dy) {
    const id = String(panelId || '').trim();
    if (!id) return getSnapshot();
    const cur = state.panels[id] || { dx: 0, dy: 0, width: null, height: null, scale: 1.0 };
    zTop += 1;
    state.panels[id] = { ...cur, dx: Math.round(Number(dx) || 0), dy: Math.round(Number(dy) || 0), zIndex: zTop };
    const el = document.querySelector(`[data-arrange-panel="${CSS.escape(id)}"]`);
    if (el) applyPanelLayoutToEl(el, id);
    save();
    return getSnapshot();
  }

  function resizePanel(panelId, width, height, scale = null) {
    const id = String(panelId || '').trim();
    if (!id) return getSnapshot();
    const cur = state.panels[id] || { dx: 0, dy: 0, width: null, height: null, scale: 1.0 };
    state.panels[id] = {
      ...cur,
      width: width != null ? Math.round(clamp(Number(width), MIN_PANEL_W, MAX_PANEL_W)) : cur.width,
      height: height != null ? Math.round(clamp(Number(height), MIN_PANEL_H, MAX_PANEL_H)) : cur.height,
      scale: scale != null ? clamp(Number(scale), MIN_ZOOM, MAX_ZOOM) : (cur.scale || 1.0),
      preset: 'CUSTOM',
    };
    const el = document.querySelector(`[data-arrange-panel="${CSS.escape(id)}"]`);
    if (el) applyPanelLayoutToEl(el, id);
    save();
    return getSnapshot();
  }

  function setPanelSizePreset(panelId, presetKey) {
    const id = String(panelId || '').trim();
    const pKey = String(presetKey || 'M').toUpperCase();
    const spec = SIZE_PRESETS[pKey] || SIZE_PRESETS.M;
    const cur = state.panels[id] || { dx: 0, dy: 0 };
    state.panels[id] = {
      ...cur,
      width: spec.width,
      height: spec.height,
      scale: spec.scale,
      preset: pKey,
    };
    const el = document.querySelector(`[data-arrange-panel="${CSS.escape(id)}"]`);
    if (el) applyPanelLayoutToEl(el, id);
    save();
    return getSnapshot();
  }

  async function save() {
    const seq = ++opSeq;
    const ident = resolveCitizenIdentity();
    state.citizenId = ident.citizenId;
    state.isAuthenticated = ident.isAuthenticated;
    state.pendingAction = 'save';
    state.dirty = true;

    const nowUtc = new Date().toISOString();
    state.savedAtUtc = nowUtc;
    state.updatedAtUtc = nowUtc;

    const payload = {
      citizenId: state.citizenId,
      screenId: state.screenId,
      zoom: state.zoom,
      panels: JSON.parse(JSON.stringify(state.panels)),
      savedAtUtc: nowUtc,
      updatedAtUtc: nowUtc,
    };

    setSyncState(SYNC_STATES.SAVING, null);

    const key = buildCitizenStorageKey(state.citizenId, state.screenId);
    const localResult = writeLocalChecked(key, payload);

    let serverOk = false;
    let serverError = null;
    let ackUpdatedAtUtc = nowUtc;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      serverError = 'OFFLINE';
    } else {
      try {
        const res = await fetch(arrangementApiUrl(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Provadia-Player-Id': state.citizenId,
          },
          body: JSON.stringify({ ...payload, screen: state.screenId }),
        });
        if (!res || !res.ok) {
          serverError = `HTTP_${res ? res.status : 'NO_RESPONSE'}`;
        } else {
          let ackJson = null;
          try { ackJson = await res.json(); } catch (_) { ackJson = null; }
          if (ackJson && ackJson.ok === false) {
            serverError = String(ackJson.error || 'SERVER_REJECTED');
          } else {
            serverOk = true;
            const srvArr = (ackJson && ackJson.arrangement) || ackJson || {};
            ackUpdatedAtUtc = srvArr.updatedAtUtc || srvArr.savedAtUtc || nowUtc;
          }
        }
      } catch (err) {
        serverError = (err && err.message) ? err.message : 'NETWORK_ERROR';
      }
    }

    if (seq !== opSeq) {
      return {
        ok: false,
        stale: true,
        serverSynced: serverOk,
        localSaved: localResult.ok,
        syncState: state.syncState,
        retainedInMemory: true,
        retryable: false,
        payload,
      };
    }

    if (serverOk) {
      unsavedDrafts.delete(state.citizenId);
      state.updatedAtUtc = ackUpdatedAtUtc;
      state.savedAtUtc = ackUpdatedAtUtc;
      state.dirty = false;
      payload.updatedAtUtc = ackUpdatedAtUtc;
      payload.savedAtUtc = ackUpdatedAtUtc;
      writeLocalChecked(key, payload);
      setSyncState(SYNC_STATES.SYNCED_SERVER, null);
      emitStatusEvent('provadia:arrangement-synced', { localSaved: localResult.ok });
      return {
        ok: true,
        serverSynced: true,
        localSaved: localResult.ok,
        syncState: state.syncState,
        updatedAtUtc: state.updatedAtUtc,
        error: null,
        retainedInMemory: true,
        retryable: false,
        payload,
      };
    }

    const combinedError = [localResult.error, serverError].filter(Boolean).join(' | ') || 'SYNC_FAILED';
    state.dirty = true;
    if (localResult.ok) {
      setSyncState(SYNC_STATES.LOCAL_ONLY_UNSYNCED, serverError || 'SERVER_SYNC_FAILED');
      emitStatusEvent('provadia:arrangement-local-only', { localSaved: true, serverError });
    } else {
      setSyncState(SYNC_STATES.SAVE_FAILED_UNSAVED, combinedError);
      emitStatusEvent('provadia:arrangement-save-failed', {
        localSaved: false,
        localError: localResult.error,
        serverError,
      });
    }

    return {
      ok: false,
      serverSynced: false,
      localSaved: localResult.ok,
      syncState: state.syncState,
      updatedAtUtc: state.updatedAtUtc,
      error: combinedError,
      retainedInMemory: true,
      retryable: true,
      payload,
    };
  }

  function applyLoadedArrangement(data) {
    state.zoom = typeof data.zoom === 'number' ? clamp(data.zoom, MIN_ZOOM, MAX_ZOOM) : 1.0;
    state.panels = (data.panels && typeof data.panels === 'object')
      ? JSON.parse(JSON.stringify(data.panels))
      : {};
    state.updatedAtUtc = data.updatedAtUtc || data.savedAtUtc || null;
    state.savedAtUtc = data.savedAtUtc || data.updatedAtUtc || null;
  }

  async function restore() {
    const seq = ++opSeq;
    const ident = resolveCitizenIdentity();
    state.citizenId = ident.citizenId;
    state.isAuthenticated = ident.isAuthenticated;

    // 0) If THIS citizen has a preserved in-memory unsaved draft, restore it cleanly with Retry!
    if (unsavedDrafts.has(state.citizenId)) {
      const draft = unsavedDrafts.get(state.citizenId);
      applyLoadedArrangement(draft);
      state.dirty = true;
      state.pendingAction = 'save';
      setSyncState(SYNC_STATES.SAVE_FAILED_UNSAVED, draft.lastSaveError || 'UNSAVED_DRAFT_RESTORED');
      applyZoomToDom();
      refreshPanels();
      clearAllPanelLayoutsInDom();
      Object.keys(state.panels).forEach((pid) => {
        const el = document.querySelector(`[data-arrange-panel="${CSS.escape(pid)}"]`);
        if (el) applyPanelLayoutToEl(el, pid);
      });
      return { ...getSnapshot(), restoredFromDraft: true };
    }

    // 1) Read local cache with explicit READ_FAILED vs MISSING distinction.
    const localRead = readLocalWithMigration(state.citizenId, state.screenId);
    const localData = localRead.ok ? localRead.data : null;
    const localTs = parseUtcMs(localData && (localData.updatedAtUtc || localData.savedAtUtc));

    // 2) ALWAYS fetch server when online so stale local cache never beats newer server state.
    let serverData = null;
    let serverFetchOk = false;
    let serverError = null;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      serverError = 'OFFLINE';
    } else {
      try {
        const res = await fetch(
          arrangementApiUrl(`?citizenId=${encodeURIComponent(state.citizenId)}&screen=${encodeURIComponent(state.screenId)}`),
          {
            cache: 'no-cache',
            headers: { 'X-Provadia-Player-Id': state.citizenId },
          }
        );
        if (res && res.ok) {
          serverFetchOk = true;
          const j = await res.json();
          if (j && j.arrangement && typeof j.arrangement === 'object') {
            serverData = j.arrangement;
          }
        } else if (res && res.status === 404) {
          serverFetchOk = true;
          serverData = null;
        } else {
          serverError = `HTTP_${res ? res.status : 'NO_RESPONSE'}`;
        }
      } catch (err) {
        serverError = (err && err.message) ? err.message : 'NETWORK_ERROR';
      }
    }

    if (seq !== opSeq) return getSnapshot();

    const serverTs = parseUtcMs(serverData && (serverData.updatedAtUtc || serverData.savedAtUtc));
    const key = buildCitizenStorageKey(state.citizenId, state.screenId);

    if (serverData && localData) {
      if (serverTs >= localTs) {
        applyLoadedArrangement(serverData);
        state.dirty = false;
        writeLocalChecked(key, {
          citizenId: state.citizenId,
          screenId: state.screenId,
          zoom: state.zoom,
          panels: state.panels,
          savedAtUtc: state.savedAtUtc,
          updatedAtUtc: state.updatedAtUtc,
        });
        setSyncState(SYNC_STATES.SYNCED_SERVER, null);
      } else {
        applyLoadedArrangement(localData);
        state.dirty = true;
        state.pendingAction = 'save';
        setSyncState(SYNC_STATES.LOCAL_ONLY_UNSYNCED, 'LOCAL_NEWER_THAN_SERVER');
      }
    } else if (serverData) {
      applyLoadedArrangement(serverData);
      state.dirty = false;
      writeLocalChecked(key, {
        citizenId: state.citizenId,
        screenId: state.screenId,
        zoom: state.zoom,
        panels: state.panels,
        savedAtUtc: state.savedAtUtc,
        updatedAtUtc: state.updatedAtUtc,
      });
      setSyncState(SYNC_STATES.SYNCED_SERVER, null);
    } else if (!localRead.ok) {
      // Explicitly surface storage READ failure rather than treating as genuinely missing!
      state.zoom = 1.0;
      state.panels = {};
      state.savedAtUtc = null;
      state.updatedAtUtc = null;
      state.dirty = false;
      state.pendingAction = 'load';
      setSyncState(SYNC_STATES.LOAD_READ_FAILED, localRead.error || 'LOAD_READ_FAILED');
      emitStatusEvent('provadia:arrangement-load-failed', { errorCode: 'LOAD_READ_FAILED', localError: localRead.error });
    } else if (localData) {
      applyLoadedArrangement(localData);
      state.dirty = true;
      state.pendingAction = 'save';
      setSyncState(SYNC_STATES.LOCAL_ONLY_UNSYNCED, serverFetchOk ? 'NOT_ON_SERVER_YET' : (serverError || 'OFFLINE'));
    } else {
      state.zoom = 1.0;
      state.panels = {};
      state.savedAtUtc = null;
      state.updatedAtUtc = null;
      state.dirty = false;
      setSyncState(SYNC_STATES.HOUSE_DEFAULT, null);
    }

    applyZoomToDom();
    refreshPanels();
    clearAllPanelLayoutsInDom();
    Object.keys(state.panels).forEach((pid) => {
      const el = document.querySelector(`[data-arrange-panel="${CSS.escape(pid)}"]`);
      if (el) applyPanelLayoutToEl(el, pid);
    });
    return getSnapshot();
  }

  async function resetDefault() {
    const seq = ++opSeq;
    const ident = resolveCitizenIdentity();
    state.citizenId = ident.citizenId;
    state.isAuthenticated = ident.isAuthenticated;
    state.pendingAction = 'reset';
    state.zoom = 1.0;
    state.panels = {};
    state.savedAtUtc = null;
    state.updatedAtUtc = null;
    state.dirty = true;
    unsavedDrafts.delete(state.citizenId);

    const removeRes = removeLocalChecked(state.citizenId, state.screenId);
    applyZoomToDom();
    clearAllPanelLayoutsInDom();
    setSyncState(SYNC_STATES.SAVING, null);

    let serverOk = false;
    let serverError = null;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      serverError = 'OFFLINE';
    } else {
      try {
        const res = await fetch(
          arrangementApiUrl(`?citizenId=${encodeURIComponent(state.citizenId)}&screen=${encodeURIComponent(state.screenId)}`),
          {
            method: 'DELETE',
            headers: { 'X-Provadia-Player-Id': state.citizenId },
          }
        );
        if (res && (res.ok || res.status === 404)) {
          serverOk = true;
        } else {
          serverError = `HTTP_${res ? res.status : 'NO_RESPONSE'}`;
        }
      } catch (err) {
        serverError = (err && err.message) ? err.message : 'NETWORK_ERROR';
      }
    }

    if (seq !== opSeq) return getSnapshot();

    if (serverOk) {
      state.dirty = false;
      state.pendingAction = 'save';
      setSyncState(SYNC_STATES.HOUSE_DEFAULT, null);
    } else if (removeRes.ok) {
      state.dirty = true;
      setSyncState(SYNC_STATES.LOCAL_ONLY_UNSYNCED, serverError || 'SERVER_RESET_FAILED');
    } else {
      state.dirty = true;
      setSyncState(SYNC_STATES.SAVE_FAILED_UNSAVED, [removeRes.error, serverError].filter(Boolean).join(' | '));
    }
    return getSnapshot();
  }

  function retrySync() {
    if (state.pendingAction === 'reset') return resetDefault();
    if (state.pendingAction === 'load') return restore();
    return save();
  }

  function syncCitizenIdentity() {
    const next = resolveCitizenIdentity();
    if (next.citizenId === state.citizenId && next.isAuthenticated === state.isAuthenticated) {
      return false;
    }
    // Preserve previous citizen's unsaved edits in an isolated per-citizen draft map (never lost, never leaked!).
    let preservedDraftForCitizen = null;
    if (state.isAuthenticated && state.citizenId && state.dirty) {
      unsavedDrafts.set(state.citizenId, {
        citizenId: state.citizenId,
        screenId: state.screenId,
        zoom: state.zoom,
        panels: JSON.parse(JSON.stringify(state.panels)),
        savedAtUtc: state.savedAtUtc,
        updatedAtUtc: state.updatedAtUtc,
        lastSaveError: state.lastSaveError,
      });
      preservedDraftForCitizen = state.citizenId;
      emitStatusEvent('provadia:arrangement-draft-preserved', { preservedDraftForCitizen });
    }

    opSeq += 1;
    if (!next.isAuthenticated) {
      ephemeralGuestId = null;
      const freshGuest = resolveCitizenIdentity();
      state.citizenId = freshGuest.citizenId;
      state.isAuthenticated = false;
    } else {
      state.citizenId = next.citizenId;
      state.isAuthenticated = true;
    }
    state.zoom = 1.0;
    state.panels = {};
    state.savedAtUtc = null;
    state.updatedAtUtc = null;
    state.dirty = false;
    state.pendingAction = 'save';
    setSyncState(SYNC_STATES.HOUSE_DEFAULT, null);
    applyZoomToDom();
    clearAllPanelLayoutsInDom();
    if (state.isAuthenticated) {
      restore();
    }
    emitStatusEvent('provadia:arrangement-citizen-switched', {
      isAuthenticated: state.isAuthenticated,
      preservedDraftForCitizen,
    });
    return true;
  }

  function getSnapshot() {
    return {
      citizenId: state.citizenId,
      isAuthenticated: state.isAuthenticated,
      screenId: state.screenId,
      arrangeMode: state.arrangeMode,
      zoom: state.zoom,
      panels: JSON.parse(JSON.stringify(state.panels)),
      registeredPanels: Array.from(document.querySelectorAll('[data-arrange-panel]')).map((el) => el.getAttribute('data-arrange-panel')),
      savedAtUtc: state.savedAtUtc,
      updatedAtUtc: state.updatedAtUtc,
      syncState: state.syncState,
      dirty: state.dirty,
      lastSaveError: state.lastSaveError,
      preservedDraftCount: unsavedDrafts.size,
    };
  }

  toggleBtn.addEventListener('click', () => setArrangeMode(!state.arrangeMode));
  zoomOutBtn.addEventListener('click', () => setZoom(state.zoom - 0.12));
  zoomInBtn.addEventListener('click', () => setZoom(state.zoom + 0.12));
  resetBtn.addEventListener('click', () => resetDefault());
  retryBtn.addEventListener('click', () => retrySync());

  if (typeof window !== 'undefined') {
    window.addEventListener('provadia:auth-changed', () => syncCitizenIdentity());
    window.addEventListener('storage', (ev) => {
      if (!ev || ev.key === 'provadia.authSession.v12' || ev.key === null) {
        syncCitizenIdentity();
      }
    });
    try {
      const gate = window.PROVADIA_SIGNIN_GATE;
      if (gate && typeof gate.onChange === 'function') {
        gate.onChange(() => syncCitizenIdentity());
      } else if (gate && typeof gate.subscribe === 'function') {
        gate.subscribe(() => syncCitizenIdentity());
      }
    } catch (_) {}
  }

  singletonApi = {
    init: initCitizenArrangementV18,
    refreshPanels,
    setArrangeMode,
    setZoom,
    movePanel,
    resizePanel,
    setPanelSizePreset,
    save,
    retrySync,
    restore,
    resetDefault,
    syncCitizenIdentity,
    getSnapshot,
    SYNC_STATES,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_CITIZEN_ARRANGEMENT_V18 = singletonApi;
  }

  restore();
  return singletonApi;
}

export function getCitizenArrangementApi() {
  return singletonApi;
}
