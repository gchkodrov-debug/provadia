/**
 * PROVADIA v18.1 (File 237 Addendum — THE CITIZEN ARRANGEMENT LAW)
 * Universal per-citizen arrangement engine for EVERY screen and panel in Part B
 * (including the 4 Small Panels: Discord, Reddit, Trustpilot, Judge.me):
 *   - Drag any [data-arrange-panel] left/right/up/down (mouse + touch pointer events)
 *   - Zoom screen in/out (0.45x .. 1.85x)
 *   - Resize any panel from super big down to super small (drag corner + XS/S/M/L/XL presets)
 *   - Persisted per citizen (localStorage + async sync to /api/citizen/arrangement)
 *   - Restored automatically on page reload
 *   - 1-click Reset Default returning cleanly to the house default layout
 *
 * Hard fence: NEVER mounts on body.on-landing (File 230 at-rest cylinder arrival).
 *
 * Exports:
 *   - initCitizenArrangementV18(opts)
 *   - getCitizenArrangementApi()
 * Global:
 *   - window.PROVADIA_CITIZEN_ARRANGEMENT_V18
 */

const MIN_ZOOM = 0.45;
const MAX_ZOOM = 1.85;
const MIN_PANEL_W = 140;
const MAX_PANEL_W = 1400;
const MIN_PANEL_H = 100;
const MAX_PANEL_H = 1100;

const SIZE_PRESETS = Object.freeze({
  XS: { width: 210, height: 155, scale: 0.78 },
  S:  { width: 310, height: 220, scale: 0.90 },
  M:  { width: null, height: null, scale: 1.00 },
  L:  { width: 640, height: 420, scale: 1.08 },
  XL: { width: 960, height: 620, scale: 1.18 },
});

let stylesInjected = false;
let singletonApi = null;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function getCitizenId() {
  if (typeof window === 'undefined') return 'citizen_preview';
  try {
    const q = new URLSearchParams(window.location.search).get('playerId');
    if (q && q.trim()) return q.trim().slice(0, 64);
  } catch (_) {}
  try {
    const gate = window.PROVADIA_SIGNIN_GATE;
    if (gate && typeof gate.getSession === 'function') {
      const s = gate.getSession();
      const id = s && (s.citizenId || s.accountId || s.email);
      if (id) return String(id).trim().slice(0, 64);
    }
  } catch (_) {}
  try {
    const raw = window.localStorage.getItem('provadia.authSession.v12');
    if (raw) {
      const p = JSON.parse(raw);
      const id = p && (p.citizenId || p.accountId || p.email);
      if (id) return String(id).trim().slice(0, 64);
    }
  } catch (_) {}
  try {
    let lid = window.localStorage.getItem('provadia.localPlayerId.v15');
    if (!lid) {
      lid = 'resident_' + Math.random().toString(36).slice(2, 10);
      window.localStorage.setItem('provadia.localPlayerId.v15', lid);
    }
    return lid;
  } catch (_) {
    return 'citizen_default';
  }
}

function getScreenKey(explicitId = null) {
  if (explicitId) return String(explicitId).trim().toLowerCase();
  if (typeof window === 'undefined') return 'default';
  const path = String(window.location.pathname || '/').replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '').toLowerCase();
  return path || 'index';
}

function storageKey(citizenId, screenId) {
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
      color: #4cf0b4;
      padding: 2px 7px;
      border-radius: 999px;
      border: 1px solid rgba(76, 240, 180, 0.36);
      background: rgba(76, 240, 180, 0.10);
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
    singletonApi.refreshPanels();
    return singletonApi;
  }
  injectArrangementStyles();

  const screenId = getScreenKey(opts.screenId);
  let zTop = 100;

  const state = {
    screenId,
    citizenId: getCitizenId(),
    arrangeMode: false,
    zoom: 1.0,
    panels: {}, // { [panelId]: { dx, dy, width, height, scale, preset, zIndex } }
    savedAtUtc: null,
  };

  // Build toolbar (mounts inside #provadia-screens-nav-v18 .pnav18-next-wrap if present, else floating bottom-right)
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
    <span class="pca18-saved-pill" data-arr-saved>House Default</span>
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
      el.style.width = '';
      el.style.height = '';
      el.style.maxWidth = '';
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
    if (cfg.zIndex) {
      el.style.zIndex = String(cfg.zIndex);
    }
    if (cfg.preset) {
      el.dataset.arrangePreset = cfg.preset;
    }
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

    // Preset size buttons
    chrome.querySelectorAll('[data-size-preset]').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => e.stopPropagation());
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setPanelSizePreset(panelId, btn.getAttribute('data-size-preset'));
      });
    });

    // Pointer drag-to-move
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

    // Pointer corner drag-to-resize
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
    state.citizenId = getCitizenId();
    state.savedAtUtc = new Date().toISOString();
    const payload = {
      citizenId: state.citizenId,
      screenId: state.screenId,
      zoom: state.zoom,
      panels: state.panels,
      savedAtUtc: state.savedAtUtc,
    };
    try {
      window.localStorage.setItem(storageKey(state.citizenId, state.screenId), JSON.stringify(payload));
    } catch (_) {}
    savedEl.textContent = 'Citizen Saved';
    try {
      fetch(arrangementApiUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Provadia-Player-Id': state.citizenId },
        body: JSON.stringify({ ...payload, screen: state.screenId }),
      }).catch(() => null);
    } catch (_) {}
    return payload;
  }

  async function restore() {
    state.citizenId = getCitizenId();
    let loaded = null;
    try {
      const raw = window.localStorage.getItem(storageKey(state.citizenId, state.screenId));
      if (raw) loaded = JSON.parse(raw);
    } catch (_) {}

    if (!loaded && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      try {
        const res = await fetch(arrangementApiUrl(`?citizenId=${encodeURIComponent(state.citizenId)}&screen=${encodeURIComponent(state.screenId)}`), {
          cache: 'no-cache',
          headers: { 'X-Provadia-Player-Id': state.citizenId },
        });
        if (res && res.ok) {
          const j = await res.json();
          if (j && j.arrangement) loaded = j.arrangement;
        }
      } catch (_) {}
    }

    if (loaded && typeof loaded === 'object') {
      if (typeof loaded.zoom === 'number') state.zoom = clamp(loaded.zoom, MIN_ZOOM, MAX_ZOOM);
      if (loaded.panels && typeof loaded.panels === 'object') state.panels = loaded.panels;
      state.savedAtUtc = loaded.savedAtUtc || null;
      savedEl.textContent = 'Citizen Saved';
    }
    applyZoomToDom();
    refreshPanels();
    Object.keys(state.panels).forEach((pid) => {
      const el = document.querySelector(`[data-arrange-panel="${CSS.escape(pid)}"]`);
      if (el) applyPanelLayoutToEl(el, pid);
    });
    return getSnapshot();
  }

  async function resetDefault() {
    state.citizenId = getCitizenId();
    state.zoom = 1.0;
    state.panels = {};
    state.savedAtUtc = null;
    try {
      window.localStorage.removeItem(storageKey(state.citizenId, state.screenId));
    } catch (_) {}
    applyZoomToDom();
    document.querySelectorAll('[data-arrange-panel]').forEach((el) => {
      applyPanelLayoutToEl(el, el.getAttribute('data-arrange-panel'));
    });
    savedEl.textContent = 'House Default';
    try {
      fetch(arrangementApiUrl(`?citizenId=${encodeURIComponent(state.citizenId)}&screen=${encodeURIComponent(state.screenId)}`), {
        method: 'DELETE',
        headers: { 'X-Provadia-Player-Id': state.citizenId },
      }).catch(() => null);
    } catch (_) {}
    return getSnapshot();
  }

  function getSnapshot() {
    return {
      citizenId: state.citizenId,
      screenId: state.screenId,
      arrangeMode: state.arrangeMode,
      zoom: state.zoom,
      panels: JSON.parse(JSON.stringify(state.panels)),
      registeredPanels: Array.from(document.querySelectorAll('[data-arrange-panel]')).map((el) => el.getAttribute('data-arrange-panel')),
      savedAtUtc: state.savedAtUtc,
    };
  }

  toggleBtn.addEventListener('click', () => setArrangeMode(!state.arrangeMode));
  zoomOutBtn.addEventListener('click', () => setZoom(state.zoom - 0.12));
  zoomInBtn.addEventListener('click', () => setZoom(state.zoom + 0.12));
  resetBtn.addEventListener('click', () => resetDefault());

  singletonApi = {
    init: initCitizenArrangementV18,
    refreshPanels,
    setArrangeMode,
    setZoom,
    movePanel,
    resizePanel,
    setPanelSizePreset,
    save,
    restore,
    resetDefault,
    getSnapshot,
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
