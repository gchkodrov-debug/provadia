// /v77-hypercity/v81_animated_earth_and_deep_ocean_engine.mjs
// PROVADIA v81.0.0 — Section 7.2–7.4: Stylized Animated 3D Earth (globe → street), Living Oceans & Harbours with a
// boardable first-party fleet linked to Software #336, and the Deep-Ocean Realm (0 → 11,000 m).
// v80 loader slot 'earth' (export mount(ctx) -> { update, dispose, stats }). The slot itself is tiny: it adds the
// 🌍 EARTH launcher (top-right pill dock), an [ENTER ANIMATED EARTH] button inside the Eye of Eternity 36-screen hall,
// honours deep links (?earth=orbit|street|harbor|dive&site=<preset>&launch=sw336) and lazy-imports the dimension
// (./v81_earth/earth_dimension.mjs) only when a citizen enters — the city stays untouched and pays nothing until then.
// Data: OpenFreeMap (OpenMapTiles/OSM) vector tiles, Overture Maps buildings PMTiles (HTTP byte-range), Mapzen/AWS
// Terrarium DEM — all keyless, $0. "© OpenStreetMap contributors, Overture Maps Foundation". A PROVADIA Production.
export const V81_ENGINE_VERSION = '81.0.0-animated-earth-deep-ocean';
export const V81_HULL_HANDOFF_KEY = 'provadia_v81_launch_hull';

const API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname === 'www.provadiacoin.com' || location.hostname.endsWith('.github.io'))) ? 'https://api.provadiacoin.com' : '';
let dimPromise = null; let dimInstance = null; let THREE_ = null; let standalone_ = false;
const pendingAddons = new Map();
const slotStats = { mountedAt: null, launcher: null, eyeHook: 0, deepLink: null, entered: 0, pendingHull: false, addonsRegistered: 0, lastError: null };

function readPendingHull() {
  try { const raw = localStorage.getItem(V81_HULL_HANDOFF_KEY); if (!raw) return null; const h = JSON.parse(raw); if (!h || Date.now() - (h.ts || 0) > 6 * 3600e3) return null; return h; } catch (_) { return null; }
}
async function getDim() {
  if (dimInstance) return dimInstance;
  if (!dimPromise) {
    if (typeof window !== 'undefined' && window.__v80RemodelApiBase === undefined) window.__v80RemodelApiBase = API_BASE;
    dimPromise = import('./v81_earth/earth_dimension.mjs').then(async (m) => {
      const d = await m.createEarthDimension({ THREE: THREE_, apis: (typeof window !== 'undefined' && window.__v80Apis) || {}, apiBase: API_BASE, standalone: standalone_ });
      dimInstance = d;
      for (const [id, addon] of pendingAddons.entries()) {
        try { d.registerSceneAddon(id, addon); } catch (err) { console.warn('[v81-earth] pending addon failed:', id, err && err.message); }
      }
      pendingAddons.clear();
      return d;
    }).catch((e) => { slotStats.lastError = String(e && e.message || e); dimPromise = null; dimInstance = null; throw e; });
  }
  return dimPromise;
}
export async function enterEarth(opts = {}) {
  const dim = await getDim(); slotStats.entered++;
  const h = opts.hull || ((opts.launch === 'sw336' || opts.mode === 'harbor') ? readPendingHull() : null);
  const r = await dim.enter({ ...opts, hull: h || undefined });
  if (h && opts.launch === 'sw336') { try { localStorage.removeItem(V81_HULL_HANDOFF_KEY); } catch (_) { } }
  return r;
}
function deepLinkOpts() {
  const q = new URLSearchParams(location.search); const earth = q.get('earth'); if (!earth) return null;
  const o = { mode: ['orbit', 'street', 'harbor', 'dive'].includes(earth) ? earth : 'orbit', site: q.get('site') || undefined, launch: q.get('launch') || undefined };
  if (q.get('lat') && q.get('lon')) { o.lat = Number(q.get('lat')); o.lon = Number(q.get('lon')); }
  if (o.launch === 'sw336' && o.mode === 'orbit') o.mode = 'harbor';
  return o;
}
function makeButton(label, title) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.title = title;
  b.style.cssText = 'background:linear-gradient(180deg,#14120c,#050505);color:#f7dc79;border:1px solid rgba(212,175,55,.65);border-radius:999px;padding:6px 11px;font:700 11px Inter,system-ui,sans-serif;letter-spacing:.05em;cursor:pointer;white-space:nowrap;box-shadow:0 2px 10px rgba(0,0,0,.45)';
  return b;
}
function addLauncher() {
  if (document.getElementById('v81-earth-launch')) return;
  const b = makeButton('🌍 EARTH', 'Enter the Animated Earth Dimension — orbit → street, harbours, deep ocean'); b.id = 'v81-earth-launch';
  b.addEventListener('click', (e) => { e.stopPropagation(); enterEarth({ mode: 'orbit' }).catch((err) => console.warn('[v81-earth]', err && err.message)); });
  const dock = document.getElementById('v79-topright-pill-dock');
  if (dock) { dock.appendChild(b); slotStats.launcher = 'v79-topright-pill-dock'; }
  else { b.style.position = 'fixed'; b.style.left = '12px'; b.style.top = '50%'; b.style.zIndex = '60'; document.body.appendChild(b); slotStats.launcher = 'floating-left-mid'; }
}
function hookEyeOfEternity() {
  const inject = (modal) => {
    if (!modal || modal.querySelector('[data-v81-eye]')) return;
    const b = makeButton('🌍 ENTER ANIMATED EARTH · 177 NATIONS · ORBIT → STREET → DEEP OCEAN', 'Opens the v81 Earth Dimension from the Eye of Eternity hall'); b.dataset.v81Eye = '1'; b.style.margin = '6px 0 8px';
    b.addEventListener('click', (e) => { e.stopPropagation(); modal.style.display = 'none'; enterEarth({ mode: 'orbit' }).catch(() => { }); });
    modal.insertBefore(b, modal.children[1] || null); slotStats.eyeHook++;
  };
  const existing = document.getElementById('v79-live-sat-modal'); if (existing) inject(existing);
  const mo = new MutationObserver(() => { const m = document.getElementById('v79-live-sat-modal'); if (m) inject(m); });
  mo.observe(document.body, { childList: true, subtree: false });
  return mo;
}

export async function mount(ctx = {}) {
  THREE_ = ctx.THREE || THREE_ || (await import('three')); standalone_ = !!ctx.standalone; slotStats.mountedAt = Math.round(performance.now());
  addLauncher(); const mo = hookEyeOfEternity();
  const late = setTimeout(addLauncher, 2500);
  const dl = deepLinkOpts(); slotStats.pendingHull = !!readPendingHull();
  if (dl) { slotStats.deepLink = dl; setTimeout(() => enterEarth(dl).catch((e) => { slotStats.lastError = String(e && e.message || e); }), 400); }
  const api = {
    version: V81_ENGINE_VERSION,
    apiBase: API_BASE,
    enter: enterEarth,
    exit: async () => { if (dimInstance) dimInstance.exit(); else if (dimPromise) (await dimPromise).exit(); },
    dim: () => dimPromise,
    flyTo: async (target = {}, dur = 3.2) => {
      const d = await getDim();
      if (!d.getActiveState().active) await d.enter({ mode: 'orbit' });
      return d.flyTo(target, dur);
    },
    getActiveState: () => dimInstance ? dimInstance.getActiveState() : {
      active: false, mode: 'inactive', regime: 'INACTIVE', loaded: false,
      pendingHull: !!readPendingHull(), addons: [...pendingAddons.keys()]
    },
    boardVessel: async (idOrKindOrIndex) => {
      const d = await getDim();
      if (!d.getActiveState().active) await d.enter({ mode: 'harbor' });
      return d.boardVessel(idOrKindOrIndex);
    },
    diveToDepth: async (depthM = 34, opts = {}) => {
      const d = await getDim();
      return d.diveToDepth(depthM, opts);
    },
    registerSceneAddon: (id, addon = {}) => {
      if (!id) throw new Error('v81Earth.registerSceneAddon requires id');
      slotStats.addonsRegistered++;
      if (dimInstance) return dimInstance.registerSceneAddon(id, addon);
      pendingAddons.set(id, addon);
      return () => { pendingAddons.delete(id); if (dimInstance) dimInstance.unregisterSceneAddon(id); };
    },
    async stats() { const d = dimInstance || (dimPromise ? await dimPromise : null); return { slot: { ...slotStats }, dimension: d ? d.stats() : null }; },
    update() { },
    dispose() { clearTimeout(late); mo.disconnect(); const b = document.getElementById('v81-earth-launch'); if (b) b.remove(); pendingAddons.clear(); if (dimPromise) dimPromise.then((d) => d.dispose()).catch(() => { }); dimPromise = null; dimInstance = null; }
  };
  window.__v81Earth = api;
  return { update: api.update, dispose: api.dispose, stats: () => ({ version: V81_ENGINE_VERSION, ...slotStats }), enter: enterEarth, flyTo: api.flyTo, getActiveState: api.getActiveState, boardVessel: api.boardVessel, diveToDepth: api.diveToDepth, registerSceneAddon: api.registerSceneAddon, api };
}
export default mount;
