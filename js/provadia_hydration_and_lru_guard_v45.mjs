/**
 * PROVADIA v45.0.0 — Citywide Hydration & Room LRU AbortController Guard
 * Owner: @services-049
 *
 * 1. Hydrates index.html, w13_social_universe.html, mint.html / mint/index.html,
 *    and all W01–W29 world pages cleanly (`data-hydrated="true"` set ONLY after
 *    verifying real interactive DOM readiness — never fabricated on empty/broken DOM).
 * 2. Provides `createRoomLruStreamer` with strict `AbortController` cancel guards
 *    across 175 rooms, 32 One Land nodes, and 48 bridges so rapid transitions cancel
 *    stale in-flight loads immediately and LRU evicts cleanly with `.dispose()`.
 *
 * Pure ES module · Zero external dependencies · Zero secrets · Zero UTF-8 BOM.
 */

export const HYDRATION_GUARD_VERSION = '45.0.0';
export const TOPOLOGY_CANON_V45 = Object.freeze({
  totalWorlds: 29,
  totalRooms: 175,
  oneLandNodes: 32,
  bridges: 48,
});

/**
 * Room/Node/Bridge LRU Streamer with strict AbortController cancellation.
 * Guarantees superseded in-flight loads are aborted immediately and never commit stale state.
 */
export function createRoomLruStreamer({
  maxCachedRooms = 16,
  totalRooms = TOPOLOGY_CANON_V45.totalRooms,
  oneLandNodes = TOPOLOGY_CANON_V45.oneLandNodes,
  bridges = TOPOLOGY_CANON_V45.bridges,
  loader = null,
  onEvict = null,
} = {}) {
  const capacity = Math.max(1, Number(maxCachedRooms) || 16);
  const cache = new Map(); // preserves insertion/recency order
  let activeController = null;
  let activeRoomId = null;
  let transitionEpoch = 0;
  let abortedCount = 0;
  let completedCount = 0;
  let cacheHits = 0;
  let evictions = 0;

  function touchCache(roomId, entry) {
    if (cache.has(roomId)) cache.delete(roomId);
    cache.set(roomId, { ...entry, lastAccessMs: Date.now() });
    while (cache.size > capacity) {
      const oldestKey = cache.keys().next().value;
      const oldestVal = cache.get(oldestKey);
      cache.delete(oldestKey);
      evictions += 1;
      if (typeof onEvict === 'function') {
        try { onEvict(oldestKey, oldestVal); } catch (_) { /* non-fatal cleanup */ }
      } else if (oldestVal && typeof oldestVal.dispose === 'function') {
        try { oldestVal.dispose(); } catch (_) { /* non-fatal cleanup */ }
      }
    }
  }

  function abortCurrent(reason = 'MANUAL_ABORT') {
    if (activeController && !activeController.signal.aborted) {
      activeController.abort(reason);
      abortedCount += 1;
      activeController = null;
      return true;
    }
    return false;
  }

  async function loadRoom(roomId, meta = {}) {
    const id = String(roomId || '').trim();
    if (!id) {
      return { ok: false, aborted: false, error: 'EMPTY_ROOM_ID', roomId: null };
    }

    // Cancel any previous in-flight room/node/bridge load immediately
    if (activeController && !activeController.signal.aborted) {
      activeController.abort(`SUPERSEDED_BY:${id}`);
      abortedCount += 1;
    }

    const myEpoch = ++transitionEpoch;
    activeRoomId = id;

    if (cache.has(id) && !meta.forceReload) {
      const cached = cache.get(id);
      touchCache(id, cached);
      cacheHits += 1;
      return { ok: true, aborted: false, fromCache: true, epoch: myEpoch, roomId: id, payload: cached.payload };
    }

    const ctrl = new AbortController();
    activeController = ctrl;

    try {
      const fn = typeof meta.loader === 'function' ? meta.loader : loader;
      const payload = typeof fn === 'function'
        ? await fn(id, { signal: ctrl.signal, epoch: myEpoch, meta })
        : { roomId: id, loadedAtUtc: new Date().toISOString() };

      if (ctrl.signal.aborted || myEpoch !== transitionEpoch) {
        return { ok: false, aborted: true, stale: true, epoch: myEpoch, roomId: id };
      }

      touchCache(id, { roomId: id, payload, dispose: payload?.dispose });
      completedCount += 1;
      if (activeController === ctrl) activeController = null;
      return { ok: true, aborted: false, fromCache: false, epoch: myEpoch, roomId: id, payload };
    } catch (err) {
      if (ctrl.signal.aborted || myEpoch !== transitionEpoch || err?.name === 'AbortError') {
        return { ok: false, aborted: true, epoch: myEpoch, roomId: id, reason: String(ctrl.signal.reason || 'ABORTED') };
      }
      return { ok: false, aborted: false, epoch: myEpoch, roomId: id, error: String(err?.message || err) };
    }
  }

  function clear() {
    abortCurrent('CLEAR_CACHE');
    for (const [k, v] of cache.entries()) {
      if (typeof onEvict === 'function') {
        try { onEvict(k, v); } catch (_) {}
      } else if (v && typeof v.dispose === 'function') {
        try { v.dispose(); } catch (_) {}
      }
    }
    cache.clear();
  }

  function getStats() {
    return {
      version: HYDRATION_GUARD_VERSION,
      topology: { totalRooms, oneLandNodes, bridges },
      capacity,
      cachedCount: cache.size,
      cachedIds: [...cache.keys()],
      activeRoomId,
      transitionEpoch,
      abortedCount,
      completedCount,
      cacheHits,
      evictions,
      hasInFlight: Boolean(activeController && !activeController.signal.aborted),
    };
  }

  return Object.freeze({
    loadRoom,
    abortCurrent,
    clear,
    getStats,
    hasCached: (id) => cache.has(String(id || '')),
  });
}

/**
 * Verifies real interactive DOM readiness and marks `data-hydrated="true"`
 * across index.html, w13_social_universe.html, mint.html, and W01–W29 pages.
 * Never claims hydrated on empty/broken DOM.
 */
export function hydrateProvadiaPage(doc = (typeof document !== 'undefined' ? document : null), win = (typeof window !== 'undefined' ? window : null)) {
  if (!doc || !doc.documentElement || !doc.body) {
    return { ok: false, hydrated: false, reason: 'NO_DOCUMENT_BODY' };
  }

  const interactiveCount = doc.querySelectorAll
    ? doc.querySelectorAll('button, a[href], canvas, input, select, textarea').length
    : 0;

  if (interactiveCount === 0) {
    doc.documentElement.setAttribute('data-hydrated', 'false');
    doc.body.setAttribute('data-hydrated', 'false');
    return { ok: false, hydrated: false, interactiveCount: 0, reason: 'ZERO_INTERACTIVE_ELEMENTS' };
  }

  // Ensure accessible room buttons on W01–W29 have aria-pressed sync when clicked
  let wiredRoomButtons = 0;
  if (doc.querySelectorAll) {
    const roomBtns = doc.querySelectorAll('#worldRoomList button, .lw-station-btn, button[data-stage], #modeSocialBtn, #modeEarthBtn, #modeWorldsBtn');
    roomBtns.forEach((btn) => {
      if (btn.dataset && btn.dataset.v45Wired === '1') return;
      if (btn.dataset) btn.dataset.v45Wired = '1';
      wiredRoomButtons += 1;
      if (typeof btn.addEventListener === 'function') {
        btn.addEventListener('click', () => {
          doc.documentElement.setAttribute('data-last-interaction-ms', String(Date.now()));
        });
      }
    });
  }

  // Ensure W13 or world pages without an explicit Atlantis return link still expose a safe fallback anchor
  const pathname = String(win?.location?.pathname || '');
  const isAtlantisHome = pathname === '/' || pathname === '/index.html' || pathname === '';
  let hasAtlantisReturn = true;
  if (!isAtlantisHome && doc.querySelectorAll) {
    const links = [...doc.querySelectorAll('a[href]')];
    hasAtlantisReturn = links.some((a) => /\/(\?stay=city|index\.html)/.test(a.getAttribute('href') || ''));
    if (!hasAtlantisReturn && doc.createElement && doc.body.appendChild) {
      const a = doc.createElement('a');
      a.href = '/?stay=city&enter=1';
      a.id = 'v45-safe-atlantis-return';
      a.textContent = '← Atlantis';
      a.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:9999;min-width:44px;min-height:44px;display:inline-flex;align-items:center;padding:8px 14px;border-radius:8px;background:rgba(16,12,8,0.92);border:1px solid #f4cc70;color:#f4cc70;font:700 12px/1 system-ui,sans-serif;text-decoration:none;';
      doc.body.appendChild(a);
      hasAtlantisReturn = true;
    }
  }

  doc.documentElement.setAttribute('data-hydrated', 'true');
  doc.documentElement.setAttribute('data-hydration-version', HYDRATION_GUARD_VERSION);
  doc.body.setAttribute('data-hydrated', 'true');

  const status = {
    ok: true,
    hydrated: true,
    version: HYDRATION_GUARD_VERSION,
    pathname,
    interactiveCount,
    wiredRoomButtons,
    hasAtlantisReturn,
    topology: TOPOLOGY_CANON_V45,
    hydratedAtUtc: new Date().toISOString(),
  };

  if (win) {
    if (!win.createRoomLruStreamer) win.createRoomLruStreamer = createRoomLruStreamer;
    const streamer = win.__PROVADIA_ROOM_LRU_V45 || createRoomLruStreamer();
    win.__PROVADIA_ROOM_LRU_V45 = streamer;
    win.PROVADIA_HYDRATION_V45 = Object.freeze({
      version: HYDRATION_GUARD_VERSION,
      getStatus: () => ({ ...status, lru: streamer.getStats() }),
      hydratePage: () => hydrateProvadiaPage(doc, win),
      createRoomLruStreamer,
      streamer,
    });
  }

  return status;
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => hydrateProvadiaPage(document, window), { once: true });
  } else {
    hydrateProvadiaPage(document, window);
  }
}
