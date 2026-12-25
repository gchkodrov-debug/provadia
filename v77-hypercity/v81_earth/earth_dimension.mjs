// /v77-hypercity/v81_earth/earth_dimension.mjs
// PROVADIA v81 — the "Earth Dimension" orchestrator: a separate full-screen dimension (own WebGL context, own render
// loop; the city is paused untouched) with a continuous orbital → street camera on a WGS84 quadtree globe that hands
// over to a fixed local ENU tangent frame below 40 km, the street-level city layer, the living ocean + harbours + fleet,
// the deep-ocean realm (bathymetry seafloor, depth zones, marine life, station, Atlantis), embodied citizens, interiors,
// v80 integrations (kinetic / remodel / Track-2 commerce) and a measured performance / stats surface. A PROVADIA Production.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LocalFrame, sunDirectionEcef, classifyRegion, REGION_STYLES, haversineM, pressureAtDepth, depthZone, waterTempModelC, WATER_SIGMA, DEG, geodeticToEcef } from './geo.mjs';
import { createSharedUniforms, createSky, createStars, patchMaterial } from './shading.mjs';
import { Globe } from './globe.mjs';
import { StreetLayer } from './street.mjs';
import { Ocean } from './ocean.mjs';
import { MarineLife } from './life.mjs';
import { Fleet } from './fleet.mjs';
import { Characters } from './characters.mjs';
import { buildInterior, POCKET_Y } from './interiors.mjs';
import { Hud } from './hud.mjs';

export const V81_EARTH_VERSION = '81.0.0-animated-earth-deep-ocean';

export const PRESETS = {
  cities: [
    { id: 'manhattan', label: 'New York · Times Square (NA skyline)', lat: 40.7580, lon: -73.9855 },
    { id: 'paris', label: 'Paris · Concorde (European stone)', lat: 48.8656, lon: 2.3212 },
    { id: 'sofia', label: 'Sofia · Alexander Nevsky (European stone)', lat: 42.6959, lon: 23.3328 },
    { id: 'varna', label: 'Varna · Sea Garden (European stone)', lat: 43.2047, lon: 27.9105 },
    { id: 'tokyo', label: 'Tokyo · Shinjuku (Asian towers)', lat: 35.6896, lon: 139.7006 },
    { id: 'shanghai', label: 'Shanghai · Lujiazui (Asian towers)', lat: 31.2397, lon: 121.4998 },
    { id: 'dubai', label: 'Dubai · Downtown (sandstone & towers)', lat: 25.1972, lon: 55.2744 },
    { id: 'rio', label: 'Rio de Janeiro · Copacabana (LatAm)', lat: -22.9711, lon: -43.1822 },
    { id: 'sydney', label: 'Sydney · Circular Quay (Oceania)', lat: -33.8610, lon: 151.2110 },
    { id: 'capetown', label: 'Cape Town · Waterfront (Africa)', lat: -33.9036, lon: 18.4207 },
    { id: 'reykjavik', label: 'Reykjavík (polar outpost style)', lat: 64.1466, lon: -21.9426 },
    { id: 'longyearbyen', label: 'Longyearbyen · Svalbard (Arctic polar station)', lat: 78.2232, lon: 15.6267 },
    { id: 'mcmurdo', label: 'McMurdo Station · Antarctica (Antarctic polar outpost)', lat: -77.8419, lon: 166.6863 }
  ],
  harbors: [
    { id: 'monaco', label: 'Monaco · Port Hercule (superyachts)', lat: 43.7347, lon: 7.4246 },
    { id: 'singapore', label: 'Singapore Strait (shipping lanes)', lat: 1.2644, lon: 103.8222 },
    { id: 'sydneyharbour', label: 'Sydney Harbour', lat: -33.8520, lon: 151.2100 },
    { id: 'varnaport', label: 'Varna · Black Sea port', lat: 43.1925, lon: 27.9200 },
    { id: 'nyharbor', label: 'New York Harbor', lat: 40.6900, lon: -74.0300 }
  ],
  dives: [
    { id: 'atlantis', label: 'Atlantis Monument Field · Black Sea shelf off Varna (≈34 m)', lat: 43.15, lon: 28.25 },
    { id: 'reef', label: 'Great Barrier Reef · Coral Sea (≈50 m)', lat: -16.75, lon: 146.15 },
    { id: 'vents', label: 'Lucky Strike vents · Mid-Atlantic Ridge (≈1,840 m)', lat: 37.29, lon: -32.28 },
    { id: 'abyss', label: 'Black Sea abyssal plain (≈2,000 m)', lat: 43.0, lon: 30.5 },
    { id: 'trench', label: 'Challenger Deep · Mariana Trench (≈10,400 m)', lat: 11.3733, lon: 142.5917 }
  ]
};

class WorkerPool {
  constructor(n) { this.ws = []; this.cb = new Map(); this.id = 1; this.rr = 0; this.busy = []; for (let i = 0; i < n; i++) { const w = new Worker(new URL('./tile_worker.mjs', import.meta.url), { type: 'module' }); w.onmessage = (e) => { const c = this.cb.get(e.data.id); if (!c) return; this.cb.delete(e.data.id); this.busy[i]--; if (e.data.ok) c.res(e.data.result); else c.rej(new Error(e.data.error)); }; w.onerror = (e) => { this.lastError = String(e.message || 'worker error'); }; this.ws.push(w); this.busy.push(0); } this.jobs = 0; }
  job(type, payload = {}, transfer = []) { const id = this.id++; let k = 0; for (let i = 1; i < this.ws.length; i++) if (this.busy[i] < this.busy[k]) k = i; this.busy[k]++; this.jobs++; return new Promise((res, rej) => { this.cb.set(id, { res, rej }); this.ws[k].postMessage({ ...payload, type, id }, transfer); }); }
  broadcast(type, payload) { return Promise.all(this.ws.map((w, i) => new Promise((res, rej) => { const id = this.id++; this.busy[i]++; this.cb.set(id, { res, rej }); w.postMessage({ ...payload, type, id }); }))); }
  terminate() { this.ws.forEach((w) => w.terminate()); }
}

const easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const DEFAULT_API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname === 'www.provadiacoin.com' || location.hostname.endsWith('.github.io'))) ? 'https://api.provadiacoin.com' : '';

export async function createEarthDimension({ THREE, apis = {}, apiBase = DEFAULT_API_BASE, standalone = false, scale = null } = {}) {
  // ------------------------------------------------------------------ DOM + renderer + tier
  const root = document.createElement('div'); root.id = 'v81e-root'; root.style.display = 'none'; document.body.appendChild(root);
  const canvas = document.createElement('canvas'); canvas.className = 'v81e-gl'; root.appendChild(canvas);
  const mobile = Math.min(window.innerWidth, window.innerHeight) < 640 || /Mobi|Android|iPhone/i.test(navigator.userAgent);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance', alpha: false, preserveDrawingBuffer: true });
  const gl = renderer.getContext(); let gpu = 'unknown'; try { const ext = gl.getExtension('WEBGL_debug_renderer_info'); gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (_) { }
  const cheap = /SwiftShader|llvmpipe|Software|Basic Render/i.test(gpu) || mobile; const tier = cheap ? 'cheap' : 'high';
  const qs = new URLSearchParams(location.search); const renderScale = scale || Number(qs.get('earthScale')) || (cheap ? 0.75 : Math.min(1.5, window.devicePixelRatio || 1));
  renderer.setPixelRatio(renderScale); renderer.setSize(window.innerWidth, window.innerHeight, false); renderer.outputColorSpace = THREE.SRGBColorSpace;
  const glErrors = []; renderer.debug.onShaderError = (g, p, vs, fs) => { glErrors.push('shader: ' + (g.getProgramInfoLog(p) || '').slice(0, 300)); };
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x000000); scene.name = 'V81_EARTH_DIMENSION';
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 1, 1e8);
  const U = createSharedUniforms(THREE);
  const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x3a3020, 0.9); const sun = new THREE.DirectionalLight(0xfff2dc, 2.2); scene.add(hemi, sun, sun.target);
  const sky = createSky(THREE, U); const stars = createStars(THREE, cheap ? 1500 : 2600); scene.add(stars, sky);
  const pool = new WorkerPool(cheap ? 2 : 3); await pool.broadcast('init', { cfg: { tier } });
  const loader = new GLTFLoader();
  const hud = new Hud(root, { mobile });

  const globe = new Globe({ THREE, U, pool, tier }); scene.add(globe.group);
  const localGroup = new THREE.Group(); localGroup.name = 'V81_LOCAL_FRAME_CONTENT'; scene.add(localGroup);
  const ocean = new Ocean({ THREE, U, tier }); localGroup.add(ocean.group);
  const fleet = new Fleet({ THREE, U, loader, ocean, apiBase }); localGroup.add(fleet.group); fleet.floorAt = (x, z) => ocean.floorAt(x, z);
  const life = new MarineLife({ THREE, U, tier }); localGroup.add(life.group);
  const chars = new Characters({ THREE, U, loader, apiBase, tier }); localGroup.add(chars.group);

  const addons = new Map();
  // ------------------------------------------------------------------ state
  const S = {
    active: false, mode: 'orbit', regime: 'GLOBAL', lat: 30, lon: 10, range: 1.8e7, heading: 0, tiltUser: 0, frame: new LocalFrame(30, 10, 0), localFrame: null, street: null,
    flight: null, keys: {}, player: { x: 0, y: 0, z: 0, yaw: 0, pitch: -0.08, fp: false }, dive: { x: 0, y: -8, z: 0, yaw: 0, pitch: -0.1 }, interior: null, interiorReturn: null,
    timeOffsetMs: 0, region: 'EU_STONE', site: null, siteKind: null, outsideWater: 0, underwater: false, depth: 0, lastHud: 0, fps: 0, fpsFrames: 0, fpsT: performance.now(), fpsSamples: [], frames: 0,
    pendingHull: null, events: [], lastSpawnCheck: 0, startedAt: performance.now(), harborReady: false, diveReady: false, streetReady: false, spaces: null,
    marketplaceTowerSpawned: false, regionalTower: null, lastMorphStage: null
  };
  const log = (e, d = {}) => { S.events.push({ t: Math.round(performance.now() - S.startedAt), e, ...d }); if (S.events.length > 200) S.events.shift(); };

  // ------------------------------------------------------------------ frames
  function setLocalFrame(lat, lon) {
    if (S.regionalTower && typeof S.regionalTower.dispose === 'function') { try { S.regionalTower.dispose(); } catch (_) { } }
    if (S.street) { localGroup.remove(S.street.group); S.street.dispose(); }
    S.localFrame = new LocalFrame(lat, lon, 0); S.region = classifyRegion(lat, lon);
    S.street = new StreetLayer({ THREE, U, pool, tier, frame: S.localFrame, apis, onBuilt: (t) => onStreetTile(t) }); localGroup.add(S.street.group);
    S.harborReady = false; S.diveReady = false; S.streetReady = false; S.civicBuilt = false; S.vehiclesSpawned = false; S.agentsSpawned = false; S.kineticBuilt = false; S.marketplaceTowerSpawned = false; S.regionalTower = null;
    fleet.vessels.forEach((v) => fleet.group.remove(v.obj)); fleet.vessels = []; fleet.player = null; fleet.custom = null; fleet.ropes.forEach((r) => fleet.group.remove(r.line)); fleet.ropes = [];
    const g = globe.heightAt(lat, lon); S.outsideWater = g.h < -1 ? 1 : 0; ocean.setSea({ outsideWater: S.outsideWater, depth: g.h < 0 ? Math.min(400, -g.h) : 30 });
    pool.job('probe', { points: [{ lat, lon }] }).then((r) => { const h = r.heights[0]; S.originElev = h; if (S.localFrame && S.localFrame.lat === lat) { S.outsideWater = h < -0.5 ? 1 : 0; ocean.setSea({ outsideWater: S.outsideWater, depth: h < 0 ? Math.min(400, -h) : 30, amp: h < -50 ? 0.75 : 0.45, scale: h < -50 ? 5 : 3 }); } }).catch(() => { });
    for (const ad of addons.values()) { if (typeof ad.onLocalFrame === 'function') { try { ad.onLocalFrame({ frame: S.localFrame, region: S.region, lat, lon }); } catch (_) { } } }
    log('local-frame', { lat: +lat.toFixed(5), lon: +lon.toFixed(5), region: S.region });
  }
  function onStreetTile(t) {
    ocean.setMask(S.street.maskTex, S.street.maskRect, S.street.maskCanvas.width);
    log('street-tile', { key: t.key, ms: t.ms, buildings: t.counts.buildings, source: t.source });
  }
  function toLocal(lat, lon, h = 0) { return (S.regime === 'LOCAL' ? S.localFrame : S.frame).geoToLocal(lat, lon, h); }

  // ------------------------------------------------------------------ camera
  function autoTilt(range) { const t = Math.min(1, Math.max(0, (Math.log(3e6) - Math.log(Math.max(1, range))) / (Math.log(3e6) - Math.log(300)))); return t * 1.22; }
  function groundAtTarget() {
    if (S.regime === 'LOCAL' && S.street) { const p = S.localFrame.geoToLocal(S.lat, S.lon, 0); const g = S.street.groundAt(p[0], p[2]); if (g !== null && Number.isFinite(g)) return { y: g, local: p }; const gh = globe.heightAt(S.lat, S.lon).h; return { y: S.localFrame.geoToLocal(S.lat, S.lon, Math.max(0, Number.isFinite(gh) ? gh : 0))[1], local: p }; }
    const gh = globe.heightAt(S.lat, S.lon).h;
    return { y: Math.max(0, Number.isFinite(gh) ? gh : 0), local: [0, 0, 0] };
  }
  function updateOrbitCamera() {
    const tilt = Math.max(0, Math.min(1.45, autoTilt(S.range) + S.tiltUser)); const g = groundAtTarget();
    const tx = g.local[0], ty = g.y, tz = g.local[2]; const sh = Math.sin(S.heading), ch = Math.cos(S.heading);
    camera.position.set(tx - sh * Math.sin(tilt) * S.range, ty + Math.cos(tilt) * S.range, tz + ch * Math.sin(tilt) * S.range);
    if (S.regime === 'LOCAL' && S.street) { const gg = S.street.groundAt(camera.position.x, camera.position.z); if (gg !== null && camera.position.y < gg + 1.7) camera.position.y = gg + 1.7; }
    camera.up.set(tilt < 0.03 ? sh : 0, tilt < 0.03 ? 0 : 1, tilt < 0.03 ? -ch : 0); camera.lookAt(tx, ty, tz);
  }
  function setRegimeForRange() {
    const want = S.range < 40000 || S.mode !== 'orbit' ? 'LOCAL' : 'GLOBAL';
    if (want === 'LOCAL') {
      if (!S.localFrame || (!S.flight && haversineM(S.localFrame.lat, S.localFrame.lon, S.lat, S.lon) > 14000)) setLocalFrame(S.lat, S.lon);
      S.frame = S.localFrame;
    } else S.frame = new LocalFrame(S.lat, S.lon, 0);
    if (want !== S.regime) log('regime', { from: S.regime, to: want, range: Math.round(S.range) });
    S.regime = want; localGroup.visible = want === 'LOCAL';
  }
  function flyTo(t, dur = 3.2) {
    return new Promise((res) => {
      const from = { lat: S.lat, lon: S.lon, range: S.range, heading: S.heading }; let to = { lat: t.lat ?? S.lat, lon: t.lon ?? S.lon, range: t.range ?? S.range, heading: t.heading ?? S.heading };
      let dlon = to.lon - from.lon; if (dlon > 180) dlon -= 360; if (dlon < -180) dlon += 360;
      const dist = haversineM(from.lat, from.lon, to.lat, to.lon); const peak = Math.max(from.range, to.range, Math.min(1.6e7, dist * 0.9));
      if (dur <= 0) { S.lat = to.lat; S.lon = to.lon; S.range = to.range; S.heading = to.heading; S.tiltUser = t.tiltUser ?? 0; S.flight = null; res(); return; }
      S.flight = { t: 0, dur, step(dt) { this.t += dt / dur; const k = easeInOut(Math.min(1, this.t)); S.lat = from.lat + (to.lat - from.lat) * k; S.lon = from.lon + dlon * k; const lr0 = Math.log(from.range), lr1 = Math.log(to.range), lp = Math.log(peak); const kk = Math.min(1, this.t); S.range = Math.exp(kk < 0.5 ? lr0 + (lp - lr0) * easeInOut(kk * 2) : lp + (lr1 - lp) * easeInOut((kk - 0.5) * 2)); S.heading = from.heading + (to.heading - from.heading) * k; if (this.t >= 1) { S.flight = null; if (t.tiltUser !== undefined) S.tiltUser = t.tiltUser; res(); } } };
    });
  }

  // ------------------------------------------------------------------ modes
  function setMode(m) { S.mode = m; hud.setMode(m === 'pilot' ? (fleet.player && fleet.player.subsea ? 'dive' : 'harbor') : m); log('mode', { mode: m });
    const H = { orbit: 'Drag: spin/pan · Right-drag or Shift+drag: tilt/rotate · Wheel/pinch: zoom to 1.7 m street level · [O] orbit · [T] time', street: 'WASD walk · Shift run · drag look · [V] 1st/3rd person (1.70 m) · [E] interior · [K] kinetic · [M] AI morph · [R] remodel · [B] board · click billboards', pilot: 'W/S throttle · A/D rudder · R/F rise/dive (subs) · [B]/Esc leave helm · telemetry bottom-left', dive: 'WASD swim · R/F up/down · Shift fast · PgDn/PgUp ×100 depth · [B] board nearest submersible · Esc surface' };
    hud.setHelp(H[m] || H.orbit);
    for (const ad of addons.values()) { if (typeof ad.onModeChange === 'function') { try { ad.onModeChange(m, getActiveState()); } catch (_) { } } }
  }
  async function enterStreet(site) {
    if (site) {
      S.site = site; S.siteKind = 'city';
      if (!S.localFrame || haversineM(S.localFrame.lat, S.localFrame.lon, site.lat, site.lon) > 14000) setLocalFrame(site.lat, site.lon);
      S.street.ensureAround(site.lat, site.lon, S.region);
      await flyTo({ lat: site.lat, lon: site.lon, range: 1200, heading: S.heading }, cheap ? 1.0 : 2.6);
    }
    await flyTo({ range: 4, tiltUser: 0 }, cheap ? 0.6 : 1.4);
    setRegimeForRange(); const p = S.localFrame.geoToLocal(S.lat, S.lon, 0); S.player.x = p[0]; S.player.z = p[2]; S.player.yaw = S.heading;
    S.street.ensureAround(S.lat, S.lon, S.region);
    await waitFor(() => S.street.tiles.size >= 1, 20000);
    const g = S.street.groundAt(S.player.x, S.player.z); S.player.y = g ?? 0;
    // nudge spawn off buildings / water
    for (let k = 0; k < 40; k++) { const inB = S.street.buildingsNear(S.player.x, S.player.z, 1).some((b) => b.d < b.radius * 0.9); const w = S.street.isWater(S.player.x, S.player.z); if (!inB && !w) break; S.player.x += Math.cos(k) * 6; S.player.z += Math.sin(k) * 6; }
    S.player.y = S.street.groundAt(S.player.x, S.player.z) ?? S.player.y;
    if (!chars.avatar) await chars.loadAvatar();
    setMode('street'); S.streetReady = true;
    await populateStreet();
    return true;
  }
  async function populateStreet() {
    await waitFor(() => S.street.tiles.size >= Math.min(cheap ? 3 : 5, (2 * S.street.radius + 1) ** 2), 20000);
    const near = { x: S.player.x, z: S.player.z };
    if (!S.vehiclesSpawned) { S.vehiclesSpawned = true; const n = S.street.spawnVehicles(cheap ? 70 : 160); log('vehicles', { n }); }
    if (!S.agentsSpawned) { S.agentsSpawned = true; await chars.spawnAgents(cheap ? 6 : 10, S.street.allVehLines(), near).then((n) => log('agents', { n })).catch((e) => log('agents-error', { e: e.message })); }
    if (!S.kineticBuilt) { S.kineticBuilt = true; S.street.buildKineticRooftops(cheap ? 3 : 6, near).then((n) => { log('kinetic', { n }); const rm = apis.kinetic && apis.kinetic.stats && apis.kinetic.stats().reducedMotion; if (rm) S.street.mechs.forEach((m) => m.mech.setReducedMotion(true)); }); }
    if (!S.civicBuilt) { S.civicBuilt = true; const spaces = await loadSpaces(); S.street.buildCivic(near, { spaces }).then((r) => log('civic', r)); }
    if (!S.marketplaceTowerSpawned) {
      S.marketplaceTowerSpawned = true;
      const spawnFn = (typeof window !== 'undefined' && window.__v80Apis && window.__v80Apis.marketplaceTower && window.__v80Apis.marketplaceTower.spawnRegionalTower)
        || (apis && apis.marketplaceTower && apis.marketplaceTower.spawnRegionalTower);
      if (typeof spawnFn === 'function') {
        try {
          S.regionalTower = await spawnFn({
            THREE, scene, camera, group: localGroup, streetGroup: S.street.group,
            region: S.region, site: S.site, lat: S.lat, lon: S.lon,
            frame: S.localFrame, player: { ...S.player },
            groundAt: (x, z) => S.street ? S.street.groundAt(x, z) : 0,
            isWater: (x, z) => S.street ? S.street.isWater(x, z) : false,
            patchMaterial: (mat, opts) => patchMaterial(mat, U, opts)
          });
          log('regional-marketplace-tower', { ok: true, region: S.region, site: S.site && S.site.id });
        } catch (err) {
          log('regional-marketplace-tower-error', { error: String(err && err.message || err).slice(0, 160) });
        }
      }
    }
  }
  async function loadSpaces() { if (S.spaces) return S.spaces; try { const r = await fetch(apiBase + '/api/v80/commerce/spaces?limit=600'); const j = await r.json(); S.spaces = (j.spaces || []).filter((s) => s.track === 2); } catch (e) { S.spaces = []; log('spaces-error', { e: e.message }); } return S.spaces; }
  async function enterHarbor(site, { launch = null } = {}) {
    site = site || PRESETS.harbors[0]; S.site = site; S.siteKind = 'harbor';
    if (fleet.player) fleet.unboard();
    if (!S.localFrame || haversineM(S.localFrame.lat, S.localFrame.lon, site.lat, site.lon) > 14000) setLocalFrame(site.lat, site.lon);
    S.street.ensureAround(site.lat, site.lon, S.region);
    await flyTo({ lat: site.lat, lon: site.lon, range: 1400, heading: S.heading, tiltUser: 0.08 }, cheap ? 1.1 : 2.8);
    setMode('orbit'); setRegimeForRange();
    S.street.ensureAround(site.lat, site.lon, S.region);
    await waitFor(() => S.street.tiles.size >= Math.min(cheap ? 5 : 9, (2 * S.street.radius + 1) ** 2) && (S.street.loading.size === 0 || S.street.tiles.size >= 5), 24000);
    const c = S.localFrame.geoToLocal(site.lat, site.lon, 0); const center = { x: c[0], z: c[2] };
    const isWater = (x, z) => { const w = S.street.isWater(x, z); return w === null ? !!S.outsideWater : w; };
    let plan = await fleet.populateHarbor(isWater, center, { heavy: !cheap });
    if (fleet.vessels.length === 0) { await fleet.populateOpenSea(center); plan = { ...plan, openSeaFallback: true }; }
    log('harbor', plan);
    if (!S.vehiclesSpawned) { S.vehiclesSpawned = true; S.street.spawnVehicles(cheap ? 50 : 120); }
    const hull = launch || S.pendingHull; if (hull) await launchHull(hull, center, isWater);
    S.harborReady = true; return plan;
  }
  async function launchHull(h, center, isWater) {
    // nearest open water to the harbour centre facing the camera
    let at = null; for (let r = 60; r < 2400 && !at; r += 40) for (let k = 0; k < 24 && !at; k++) { const a = k / 24 * Math.PI * 2; const x = center.x + Math.cos(a) * r, z = center.z + Math.sin(a) * r; let ok = isWater(x, z); for (let q = 0; q < 8 && ok; q++) ok = isWater(x + Math.cos(q) * 45, z + Math.sin(q) * 45); if (ok) at = { x, z, yaw: a + Math.PI / 2 }; }
    if (!at) at = { x: center.x, z: center.z, yaw: 0 };
    const c = await fleet.launchCustomHull(h, at); S.pendingHull = null; log('sw336-launch', { source: c.source, glbBytes: c.glbBytes, at: [Math.round(at.x), Math.round(at.z)] });
    fleet.board(c.v); setMode('pilot'); hud.toast('SW-336 custom hull launched — you have the helm (W/S throttle, A/D rudder)');
    return c;
  }
  async function enterDive(site, { depth = 22 } = {}) {
    site = site || PRESETS.dives[0]; S.site = site; S.siteKind = 'dive'; if (fleet.player) fleet.unboard();
    await flyTo({ lat: site.lat, lon: site.lon, range: 600, heading: S.heading, tiltUser: 0.2 }, cheap ? 1.0 : 2.6);
    setMode('orbit'); setRegimeForRange();
    hud.loading('Sounding bathymetry (Terrarium / ETOPO1)…');
    const patch = await pool.job('bathyPatch', { frame: { lat: site.lat, lon: site.lon }, halfSize: 4000, n: cheap ? 72 : 110 });
    ocean.buildSeafloor(patch); S.outsideWater = 1; ocean.setSea({ outsideWater: 1, depth: Math.min(400, -patch.min) });
    const floorAt = (x, z) => ocean.floorAt(x, z); const f0 = floorAt(0, 0) ?? -40;
    const stationC = { x: 48, z: 32 }; const atlC = { x: -42, z: 28 };
    life.buildFlora(floorAt, { x: 0, z: 0 });
    if (f0 < -1200) life.buildVents(floorAt, { x: 40, z: 60 });
    const st = life.buildStation(floorAt, stationC);
    life.buildAtlantisField(floorAt, atlC, loader, cheap ? 12 : 49);
    await fleet.populateSubsea(st, floorAt, atlC);
    await fleet.populateOpenSea({ x: 0, z: 0 });
    const targetY = Math.min(-3, Math.max(f0 + 8, -depth));
    S.dive = { x: -12, y: targetY, z: 118, yaw: Math.PI, pitch: -0.10 };
    await Promise.all([
      life.preloadNearestAtlantis({ x: S.dive.x, y: S.dive.y, z: S.dive.z }, cheap ? 4 : 6),
      fleet.ensurePressureHullAtDepth(Math.abs(targetY))
    ]);
    hud.loading(null);
    setMode('dive'); S.diveReady = true; life.respawn({ x: S.dive.x, y: S.dive.y, z: S.dive.z }, -S.dive.y, f0);
    log('dive', { site: site.id, floor0: Math.round(f0), patchMin: Math.round(patch.min), patchMax: Math.round(patch.max), ms: patch.ms, atlantisLoaded: life.atlantis ? life.atlantis.loaded : 0 });
    return { floor0: f0, patch: { min: patch.min, max: patch.max } };
  }
  function enterInterior(b) {
    if (S.interior) return; const it = buildInterior(THREE, U, b, S.region); localGroup.add(it.group); S.interior = it; S.interiorReturn = { ...S.player };
    S.player.x = it.spawn.x; S.player.z = it.spawn.z; S.player.y = POCKET_Y; S.player.yaw = Math.PI; setMode('street'); hud.toast(`Entered ${it.type} — [E] at the gold door to exit`); log('interior', { type: it.type });
  }
  function exitInterior() { if (!S.interior) return; localGroup.remove(S.interior.group); S.interior.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); S.interior = null; Object.assign(S.player, S.interiorReturn); }

  // ------------------------------------------------------------------ v80 integrations
  function lowerFor(check) { root.style.zIndex = '5'; window.__v81EarthYield = true; const iv = setInterval(() => { let open = false; try { open = check(); } catch (_) { } if (!open) { clearInterval(iv); root.style.zIndex = ''; window.__v81EarthYield = false; } }, 600); }
  async function openRemodel(parcel) {
    log('remodel-open', { parcelId: parcel.parcelId });
    try {
      if (apis.remodel && apis.remodel.open) { await apis.remodel.open({ parcelId: parcel.parcelId, host: 'EARTH_DIMENSION' }); }
      else { const m = await import('../v80_dual_mode_remodel_studio.mjs'); await m.openRemodelStudio({ parcelId: parcel.parcelId, host: 'EARTH_DIMENSION' }); }
      lowerFor(() => { const s = document.getElementById('v80r-studio'); return s && s.style.display !== 'none'; });
    } catch (e) { hud.toast('Remodel studio unavailable: ' + e.message); }
  }
  async function commerceApi() { if (apis.commerce && apis.commerce.openAdCreator) return apis.commerce; if (window.__v80Commerce) return window.__v80Commerce; const m = await import('../v80_unified_commerce_ui.mjs'); return m.mount({}); }
  async function openCommerce(c) {
    log('commerce-open', c);
    try { const api = await commerceApi(); if (c.kind === 'billboard') await api.openAdCreator(c.spaceId); else api.openHub('B'); lowerFor(() => { const st = api.stats(); return st.adCreatorOpen || st.hubOpen; }); }
    catch (e) { hud.toast('Commerce UI unavailable: ' + e.message); }
  }
  function kinetic() {
    if (!S.street) return null; const p = S.mode === 'street' ? S.player : { x: camera.position.x, z: camera.position.z };
    const r = S.street.toggleNearestMech(p); if (r) hud.toast(`[K] ${r.label}: ${r.state.closing ? 'REASSEMBLE' : 'AWAKEN'} · G-A1-06 240 Hz`); else hud.toast('No kinetic rooftop within 1.5 km'); log('kinetic', r || {}); return r;
  }
  async function morph() {
    const r = await chars.toggleMorph();
    if (r) { S.lastMorphStage = r.stage; hud.toast(`[M] Sovereign Kinetic Morph: ${r.closing ? 'REASSEMBLE' : 'AWAKEN'} · 240 Hz`); }
    else hud.toast('Enter street mode to awaken Sovereign Kinetic Morph [M]');
    log('morph', r || {});
    return r;
  }

  // ------------------------------------------------------------------ input
  const ptrs = new Map(); let drag = null; let pinch0 = 0;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { x: e.clientX, y: e.clientY, moved: 0, btn: e.button, shift: e.shiftKey || e.ctrlKey }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); } });
  canvas.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId); const dx = e.clientX - prev.x, dy = e.clientY - prev.y; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (drag) drag.moved += Math.abs(dx) + Math.abs(dy);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 > 0) { zoom((pinch0 - d) * 4); } pinch0 = d; return; }
    if (S.mode === 'orbit') {
      if (drag && (drag.btn === 2 || drag.shift)) { S.heading += dx * 0.005; S.tiltUser = Math.max(-1.2, Math.min(0.35, S.tiltUser - dy * 0.004)); }
      else { const mPerPx = S.range * 1.1 / window.innerHeight; const sh = Math.sin(S.heading), ch = Math.cos(S.heading); const de = (-dx * ch - dy * sh) * mPerPx, dn = (dy * ch - dx * sh) * mPerPx; S.lat = Math.max(-89, Math.min(89, S.lat + dn / 111320)); S.lon += de / (111320 * Math.max(0.05, Math.cos(S.lat * DEG))); if (S.lon > 180) S.lon -= 360; if (S.lon < -180) S.lon += 360; }
    } else if (S.mode === 'street') { S.player.yaw -= dx * 0.005; S.player.pitch = Math.max(-1.2, Math.min(0.9, S.player.pitch - dy * 0.004)); }
    else if (S.mode === 'dive') { S.dive.yaw -= dx * 0.005; S.dive.pitch = Math.max(-1.4, Math.min(1.4, S.dive.pitch - dy * 0.004)); }
    else if (S.mode === 'pilot') { S.pilotOrbit = (S.pilotOrbit || 0) - dx * 0.005; }
  });
  canvas.addEventListener('pointerup', (e) => { ptrs.delete(e.pointerId); if (drag && drag.moved < 6 && ptrs.size === 0) click(e); if (ptrs.size === 0) drag = null; pinch0 = 0; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom(e.deltaY); }, { passive: false });
  function zoom(d) { if (S.mode === 'orbit') { S.range = Math.max(3, Math.min(2.6e7, S.range * Math.exp(d * 0.0012))); if (S.range <= 3.5 && S.regime === 'LOCAL' && !S.flight) enterStreet(null); } else if (S.mode === 'street' && d > 0) { S.player.fp = false; } }
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  function click(e) {
    if (S.regime !== 'LOCAL' || !S.street) return; ndc.set(e.clientX / window.innerWidth * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    const objs = [...S.street.clickables(), ...fleet.vessels.map((v) => v.obj)]; const hit = ray.intersectObjects(objs, true)[0]; if (!hit) return;
    let o = hit.object; while (o && !o.userData.v81Click && !o.name.startsWith('V81_VESSEL') && !o.name.startsWith('V81_REMODEL_PARCEL') && !o.name.startsWith('V81_SW336')) o = o.parent; if (!o) return;
    if (o.userData.v81Click) openCommerce(o.userData.v81Click);
    else if (o.name.startsWith('V81_REMODEL_PARCEL')) { const p = S.street.parcels.find((q) => q.grp === o); if (p) openRemodel(p); }
    else { const v = fleet.vessels.find((q) => q.obj === o); if (v) { fleet.board(v); setMode('pilot'); hud.toast(`Boarded ${v.name} — you have the helm`); } }
  }
  const keyMap = { KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd', ShiftLeft: 'shift', ShiftRight: 'shift', Space: 'space', KeyR: 'r', KeyF: 'f', KeyC: 'c', PageDown: 'pgdn', PageUp: 'pgup' };
  function onKey(e, down) {
    if (!S.active) return; const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    const k = keyMap[e.code]; if (k) S.keys[k] = down;
    if (!down) return;
    if (e.code === 'KeyK') kinetic();
    else if (e.code === 'KeyM') morph();
    else if (e.code === 'KeyV' && S.mode === 'street') S.player.fp = !S.player.fp;
    else if (e.code === 'KeyT') { S.timeOffsetMs += 3 * 3600e3; hud.toast('Time +3 h · ' + new Date(Date.now() + S.timeOffsetMs).toUTCString().slice(17, 22) + ' UTC'); }
    else if (e.code === 'KeyO') goOrbit();
    else if (e.code === 'KeyE') interact();
    else if (e.code === 'KeyB') boardToggle();
    else if (e.code === 'KeyR' && S.mode === 'street' && S.street) { const p = S.street.parcels.find((q) => Math.hypot(q.x - S.player.x, q.z - S.player.z) < 25); if (p) openRemodel(p); }
    else if (e.code === 'Escape') { hud.closeMenu(); if (S.interior) exitInterior(); else if (fleet.player) { boardToggle(); } else if (S.mode === 'dive') goOrbit(); }
  }
  const kd = (e) => onKey(e, true), ku = (e) => onKey(e, false); window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  window.__v81EarthKeyHandler = (e, down) => onKey(e, down); // used by the v81 input gate slot inside the hyper-city
  function interact() {
    if (S.interior) { if (Math.hypot(S.player.x - S.interior.door.x, S.player.z - S.interior.door.z) < 3.5) exitInterior(); else hud.toast('Walk to the gold door to exit'); return; }
    if (S.mode === 'street' && S.street) { const b = S.street.buildingsNear(S.player.x, S.player.z, 4).find((q) => q.d < q.radius + 4); if (b) enterInterior(b); else hud.toast('Walk up to a building entrance and press [E]'); }
  }
  function boardToggle() {
    if (fleet.player) { const v = fleet.player; fleet.unboard(); if (v.subsea) { S.dive = { x: v.x, y: v.y + 3, z: v.z - 8, yaw: v.yaw, pitch: -0.1 }; setMode('dive'); } else { setMode('orbit'); S.range = 300; } return; }
    const p = S.mode === 'dive' ? { x: S.dive.x, y: S.dive.y, z: S.dive.z } : S.mode === 'street' ? { x: S.player.x, y: S.player.y, z: S.player.z } : { x: camera.position.x, y: 0, z: camera.position.z };
    const v = fleet.nearest(p, S.mode === 'orbit' ? 900 : 140, S.mode === 'dive' ? (q) => q.subsea && q.mode !== 'tube' : null); if (!v) { hud.toast('No vessel in range'); return; }
    fleet.board(v); setMode('pilot'); hud.toast(`Boarded ${v.name} — you have the helm`);
  }
  function goOrbit() { if (fleet.player) fleet.unboard(); if (S.interior) exitInterior(); setMode('orbit'); flyTo({ range: 2.2e7, tiltUser: 0 }, 3.5); }

  // HUD wiring
  hud.on('btn', (k) => {
    if (k === 'orbit') goOrbit();
    else if (k === 'street') hud.openMenu('street', menuList('CITIES · WALK THE STREETS', PRESETS.cities, 'street'));
    else if (k === 'harbor') hud.openMenu('harbor', menuList('HARBOURS & SHIPPING LANES', PRESETS.harbors, 'harbor'));
    else if (k === 'dive') hud.openMenu('dive', menuList('DIVE SITES · 0 → 11,000 m', PRESETS.dives, 'dive'));
    else if (k === 'fleet') hud.openMenu('fleet', `<h4>FLEET · BOARD & PILOT</h4>${fleet.vessels.length ? fleet.vessels.map((v, i) => `<button class="v81e-item" data-fleet="${i}">${v.name} · ${v.kind} · ${v.mode}</button>`).join('') : '<div style="font-size:11px;opacity:.8">Open a harbour or dive site to spawn the fleet.</div>'}`);
    else if (k === 'places') openPlaces();
    else if (k === 'time') { S.timeOffsetMs += 3 * 3600e3; hud.toast('Time +3 h'); }
    else if (k === 'exit') api.exit();
  });
  hud.menu.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; hud.closeMenu();
    if (b.dataset.go) { const [kind, id] = b.dataset.go.split(':'); const list = kind === 'street' ? PRESETS.cities : kind === 'harbor' ? PRESETS.harbors : PRESETS.dives; const site = list.find((s) => s.id === id); if (kind === 'street') enterStreet(site); else if (kind === 'harbor') enterHarbor(site); else enterDive(site); }
    if (b.dataset.fleet) { const v = fleet.vessels[+b.dataset.fleet]; if (v) { fleet.board(v); setMode('pilot'); } }
    if (b.dataset.place) { const [lat, lon] = b.dataset.place.split(',').map(Number); setMode('orbit'); flyTo({ lat, lon, range: 350000, tiltUser: 0 }, 3.5); }
  });
  function menuList(title, list, kind) { return `<h4>${title}</h4>` + list.map((s) => `<button class="v81e-item" data-go="${kind}:${s.id}">${s.label}</button>`).join(''); }
  let placesIdx = null;
  async function openPlaces() {
    hud.openMenu('places', '<h4>177-NATION EYE OF ETERNITY INDEX</h4><div style="font-size:11px">Loading live OpenMapTiles place index…</div>');
    if (!placesIdx) { try { placesIdx = await pool.job('placesIndex', {}); log('places', { countries: placesIdx.countries.length, capitals: placesIdx.capitals.length, ms: placesIdx.ms }); } catch (e) { placesIdx = { countries: [], capitals: [] }; } }
    const render = (q = '') => `<h4>EYE OF ETERNITY · ${placesIdx.countries.length} NATIONS (LIVE OSM)</h4><input id="v81e-q" placeholder="Search nation or capital…" value="${q.replace(/"/g, '')}">` + [...placesIdx.countries.map((c) => ({ ...c, t: 'nation' })), ...placesIdx.capitals.map((c) => ({ ...c, t: 'capital' }))].filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase())).slice(0, 140).map((c) => `<button class="v81e-item" data-place="${c.lat.toFixed(4)},${c.lon.toFixed(4)}">${c.t === 'nation' ? '◆' : '★'} ${c.name}</button>`).join('');
    if (hud.menuOpen !== 'places') return; hud.menu.innerHTML = render(); hud.menu.addEventListener('input', (e) => { if (e.target.id === 'v81e-q') { const v = e.target.value; hud.menu.innerHTML = render(v); const i = hud.menu.querySelector('#v81e-q'); i.focus(); i.setSelectionRange(v.length, v.length); } });
  }

  // ------------------------------------------------------------------ per-frame
  const tmpV = new THREE.Vector3(); let last = performance.now(); let raf = 0; const cam4 = [0, 0, 0];
  function step(dt) {
    U.uV81Time.value += dt; S.frames++;
    if (S.flight) S.flight.step(dt);
    setRegimeForRange();
    const keys = { ...S.keys, ...hud.padKeys };
    // --- camera by mode
    if (S.mode === 'orbit') updateOrbitCamera();
    else if (S.mode === 'street') {
      const P = S.player; const sp = (keys.shift ? 5.2 : 1.6) * dt; let mx = 0, mz = 0; if (keys.w) mz += 1; if (keys.s) mz -= 1; if (keys.a) mx += 1; if (keys.d) mx -= 1;
      if (mx || mz) { const l = Math.hypot(mx, mz); const fx = Math.sin(P.yaw), fz = Math.cos(P.yaw); const nx = P.x + (fx * mz + fz * mx) / l * sp, nz = P.z + (fz * mz - fx * mx) / l * sp;
        if (S.interior) { const it = S.interior; P.x = Math.max(-it.W / 2 + 0.6, Math.min(it.W / 2 - 0.6, nx)); P.z = Math.max(-it.D / 2 + 0.6, Math.min(it.D / 2 - 0.4, nz)); }
        else { const blocked = S.street.buildingsNear(nx, nz, 0.5).some((b) => b.d < b.radius * 0.82) || S.street.isWater(nx, nz) === true; if (!blocked) { P.x = nx; P.z = nz; } }
        if (chars.avatar) chars.setAnim(chars.avatar, true, keys.shift ? 2.2 : 1); } else if (chars.avatar) chars.setAnim(chars.avatar, false);
      if (!S.interior) { const g = S.street.groundAt(P.x, P.z); if (g !== null) P.y += (g - P.y) * Math.min(1, dt * 10); } else P.y = POCKET_Y;
      if (chars.avatar) { chars.avatar.holder.position.set(P.x, P.y, P.z); chars.avatar.holder.rotation.y = P.yaw; chars.avatar.holder.visible = !P.fp; }
      const lookY = P.y + 1.7;
      if (P.fp) { camera.position.set(P.x, lookY, P.z); tmpV.set(P.x + Math.sin(P.yaw) * Math.cos(P.pitch), lookY + Math.sin(P.pitch), P.z + Math.cos(P.yaw) * Math.cos(P.pitch)); }
      else { const d = S.interior ? 3.0 : 4.4; camera.position.set(P.x - Math.sin(P.yaw) * d * Math.cos(P.pitch * 0.6), lookY + 0.6 - Math.sin(P.pitch) * d * 0.6, P.z - Math.cos(P.yaw) * d * Math.cos(P.pitch * 0.6)); tmpV.set(P.x, lookY - 0.1, P.z); }
      camera.up.set(0, 1, 0); camera.lookAt(tmpV);
      const g2 = S.localFrame.localToGeo(P.x, 0, P.z); if (!S.interior) { S.lat = g2.lat; S.lon = g2.lon; } S.range = 2;
      if (!S.interior && S.street && (S.frames % 60) === 0) S.street.ensureAround(S.lat, S.lon, S.region);
    } else if (S.mode === 'pilot' && fleet.player) {
      fleet.control(keys, dt); const v = fleet.player; const L = v.spec.lengthM || 20; const o = v.obj.position; const yaw = v.yaw + (S.pilotOrbit || 0);
      const back = v.subsea ? Math.max(8, L * 1.6) : Math.max(18, L * 1.05), up = v.subsea ? Math.max(3, L * 0.35) : Math.max(8, L * 0.38);
      camera.position.set(o.x - Math.sin(yaw) * back, o.y + up, o.z - Math.cos(yaw) * back); camera.up.set(0, 1, 0); camera.lookAt(o.x + Math.sin(v.yaw) * L * 0.25, o.y + (v.subsea ? 0 : L * 0.05), o.z + Math.cos(v.yaw) * L * 0.25);
      const g2 = S.localFrame.localToGeo(o.x, 0, o.z); S.lat = g2.lat; S.lon = g2.lon; S.range = Math.max(30, back);
    } else if (S.mode === 'dive') {
      const D = S.dive; const sp = (keys.shift ? 22 : 4.5) * dt; const fx = Math.sin(D.yaw) * Math.cos(D.pitch), fy = Math.sin(D.pitch), fz = Math.cos(D.yaw) * Math.cos(D.pitch);
      if (keys.w) { D.x += fx * sp; D.y += fy * sp; D.z += fz * sp; } if (keys.s) { D.x -= fx * sp; D.y -= fy * sp; D.z -= fz * sp; }
      if (keys.a) { D.x += Math.cos(D.yaw) * sp; D.z -= Math.sin(D.yaw) * sp; } if (keys.d) { D.x -= Math.cos(D.yaw) * sp; D.z += Math.sin(D.yaw) * sp; }
      if (keys.r || keys.space) D.y += sp; if (keys.f || keys.c) D.y -= sp; if (keys.pgdn) D.y -= 140 * dt; if (keys.pgup) D.y += 140 * dt;
      const fl = ocean.floorAt(D.x, D.z); if (fl !== null) D.y = Math.max(fl + 1.6, D.y); D.y = Math.min(D.y, 6);
      camera.position.set(D.x, D.y, D.z); camera.up.set(0, 1, 0); camera.lookAt(D.x + fx, D.y + fy, D.z + fz); S.range = 30;
    }
    // --- underwater state
    const wavesY = ocean.heightAt(camera.position.x, camera.position.z, U.uV81Time.value);
    const overWater = S.regime === 'LOCAL' && (S.mode === 'dive' || (fleet.player && fleet.player.subsea) || ((S.street && S.street.isWater(camera.position.x, camera.position.z)) ?? !!S.outsideWater));
    S.underwater = S.regime === 'LOCAL' && !S.interior && overWater && camera.position.y < wavesY - 0.05; S.depth = S.underwater ? -camera.position.y : 0;
    // --- clip planes for orbit -> street (dynamic near/far keeps 24-bit depth precise from 26,000 km to 1.7 m)
    const groundY = S.regime === 'LOCAL' && S.street ? S.street.groundAt(camera.position.x, camera.position.z) : null;
    const altCam = S.regime === 'LOCAL' ? Math.max(0.5, camera.position.y - (groundY ?? Math.min(0, wavesY))) : S.range;
    const absAlt = S.regime === 'LOCAL' ? Math.max(altCam, 1) : S.range;
    if (S.regime === 'GLOBAL') { camera.near = Math.min(5e5, Math.max(10, S.range * 0.1)); camera.far = S.range + 2.6e7; }
    else if (S.underwater) { camera.near = 0.1; camera.far = Math.max(3000, S.depth + 3000); }
    else if (S.interior) { camera.near = 0.05; camera.far = 400; }
    else { camera.near = Math.min(1e4, Math.max(0.12, altCam * 0.08)); camera.far = Math.max(4e4, Math.sqrt(2 * 6.371e6 * Math.max(altCam, 2) + altCam * altCam) + 2.5e5); }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    // --- sun + optics
    const sEcef = sunDirectionEcef(new Date(Date.now() + S.timeOffsetMs)); const sl = S.frame.dirToLocal(sEcef[0], sEcef[1], sEcef[2], cam4); U.uV81SunDir.value.set(sl[0], sl[1], sl[2]).normalize();
    const day = Math.min(1, Math.max(0, (U.uV81SunDir.value.y + 0.08) / 0.25)); U.uV81Day.value = S.regime === 'LOCAL' ? day : 1;
    sun.position.copy(U.uV81SunDir.value).multiplyScalar(1000).add(camera.position); sun.target.position.copy(camera.position); sun.intensity = 0.25 + 2.2 * day; hemi.intensity = 0.25 + 0.75 * day;
    U.uV81Under.value = S.underwater ? 1 : 0; U.uV81CamDepth.value = S.depth;
    if (S.underwater) { const d = S.depth; const k1 = Math.min(1, d / 250), k2 = Math.min(1, Math.max(0, (d - 250) / 900)); const c = new THREE.Color(0.03, 0.34, 0.40).lerp(new THREE.Color(0.0, 0.07, 0.16), k1).lerp(new THREE.Color(0.0, 0.006, 0.016), k2); c.multiplyScalar(0.35 + 0.65 * Math.max(0.12, day)); U.uV81WaterColor.value.copy(c); scene.background = c; }
    else { scene.background = new THREE.Color(0, 0, 0); U.uV81WaterColor.value.setRGB(0.03, 0.34, 0.40); }
    U.uV81Haze.value = S.regime === 'LOCAL' ? (S.mode === 'street' ? 0.00022 : 0.00008) * (absAlt > 3000 ? 0.3 : 1) : 0; U.uV81HazeColor.value.setRGB(0.55 + 0.25 * day, 0.6 + 0.2 * day, 0.68 + 0.14 * day).multiplyScalar(0.25 + 0.75 * day);
    // --- globe
    S.frame.fromLocal(camera.position.x, camera.position.y, camera.position.z, cam4); globe.setAltitude(S.regime === 'LOCAL' ? absAlt : S.range); globe.uniforms.uStreetBias.value = S.regime === 'LOCAL' && S.street && S.street.tiles.size ? 6 : 0;
    globe.group.visible = !S.underwater && !S.interior; globe.update(S.frame, cam4, camera, window.innerHeight * renderScale);
    // --- sky + stars
    sky.position.copy(camera.position); stars.position.copy(camera.position); sky.material.uniforms.uAlt.value = S.regime === 'LOCAL' ? absAlt : S.range; stars.material.uniforms.uOpacity.value = Math.max(1 - day, Math.min(1, (S.regime === 'LOCAL' ? absAlt : S.range) / 80000)) * (S.underwater ? 0 : 1);
    // --- local content
    if (S.regime === 'LOCAL') {
      if (S.street && S.mode === 'orbit' && S.range < 9000 && (S.frames % 30) === 0) S.street.ensureAround(S.lat, S.lon, S.region);
      ocean.group.visible = !S.interior && (S.range < 30000 || S.mode !== 'orbit'); ocean.mesh.visible = ocean.group.visible;
      ocean.update(dt, camera.position, { underwater: S.underwater, depth: S.depth, day });
      fleet.update(dt, U.uV81Time.value);
      life.setVisible(S.underwater || S.mode === 'dive'); if (life.group.visible) { const ls = life.lastSpawn; if (!ls || Math.hypot(ls.x - camera.position.x, ls.y - camera.position.y, ls.z - camera.position.z) > 140 || (ls.zone !== (S.depth < 200 ? 0 : S.depth < 1000 ? 1 : S.depth < 4000 ? 2 : 3))) life.respawn(camera.position, S.depth, ocean.floorAt(camera.position.x, camera.position.z)); life.updateAtlantis(camera.position, S.underwater); life.update(dt); }
      if (S.street) S.street.update(dt);
      chars.update(dt, S.mode === 'street' ? { ...S.player, groundAt: (x, z) => S.interior ? POCKET_Y : S.street.groundAt(x, z) } : null);
      chars.group.visible = S.mode === 'street';
    }
    if (addons.size) {
      const stSnap = getActiveState();
      for (const ad of addons.values()) { if (typeof ad.update === 'function') { try { ad.update(dt, stSnap); } catch (_) { } } }
    }
    // --- HUD (5 Hz)
    const now = performance.now(); S.fpsFrames++; if (now - S.fpsT >= 1000) { S.fps = S.fpsFrames * 1000 / (now - S.fpsT); S.fpsFrames = 0; S.fpsT = now; S.fpsSamples.push(+S.fps.toFixed(1)); if (S.fpsSamples.length > 120) S.fpsSamples.shift(); }
    if (now - S.lastHud > 200) { S.lastHud = now; updateHud(altCam); }
  }
  function updateHud(altCam) {
    const alt = S.mode === 'orbit' ? S.range : altCam; const altTxt = alt > 10000 ? (alt / 1000).toFixed(alt > 1e6 ? 0 : 1) + ' km' : alt.toFixed(alt < 20 ? 2 : 0) + ' m';
    const gs = globe.statsSnapshot(); const ss = S.street ? S.street.snapshot() : null;
    hud.setSub(`${S.mode.toUpperCase()} · ${S.regime} · ${S.lat.toFixed(4)}°, ${S.lon.toFixed(4)}° · ${S.underwater ? 'DEPTH ' + Math.round(S.depth) + ' m' : (S.mode === 'street' ? (S.player.fp ? 'EYE 1.70 m' : '3RD-PERSON · EYE 1.70 m') : 'ALT ' + altTxt)}<br>${REGION_STYLES[S.region].label} · tiles ${gs.visible}/${gs.live} z≤${gs.maxVisibleZ}${ss ? ` · street ${ss.built} (${ss.buildings.toLocaleString('en-US')} bldg)` : ''} · ${S.fps.toFixed(0)} FPS ${tier === 'cheap' ? '(cheap tier)' : ''}`);
    const t = fleet.telemetry; const m = S.street && S.street.lastKineticStage; const ph = fleet.subTelemetry;
    if (t) { hud.telemetry(`<b>${t.vessel}</b> · ${t.kind}<br>Speed ${t.speedKn} kn · Hdg ${t.headingDeg}° · Heel ${t.heelDeg}° · Pitch ${t.pitchDeg}°${t.depthM !== undefined ? `<br>Depth ${t.depthM} m · ${t.pressureBar} bar` : ''}${t.sw336 ? `<br><b>SW-336 LIVE</b> · GZ@heel ${t.gzAtHeelM ?? '—'} m · GM ${t.gmM} m · Δ ${t.displacementT} t<br>Design ${t.designSpeedKn} kn · GZmax ${t.gzMaxM} m · IMO ${t.imoIntactPass ? 'PASS' : 'FAIL'} · CII ${t.ciiRating || 'A'}${t.pressureHullFeaMpa ? `<br><b>#336 PRESSURE-HULL FEA</b> · σvm ${t.pressureHullFeaMpa} MPa · SF ${t.safetyFactor ?? '—'}×` : ''}${t.live ? (t.live.error ? `<br>re-solve: ${t.live.error}` : `<br>R<sub>T</sub> ${t.live.totalResistanceKN} kN · P<sub>B</sub> ${t.live.brakePowerKW} kW @ ${t.live.atSpeedKn} kn`) : '<br>re-solving at current speed…'}` : ''}${t.pressureHull ? (t.pressureHull.error ? `<br>pillar-4: ${t.pressureHull.error}` : `<br><b>Ti-6Al-4V SPHERE (SW-336 live)</b><br>σvm ${t.pressureHull.sphereVonMisesMPa} MPa · SF ${t.pressureHull.sphereYieldSF} · buckling SF ${t.pressureHull.sphereBucklingSF}<br>collapse ≈ ${Math.round(t.pressureHull.collapseDepthM).toLocaleString('en-US')} m`) : ''}`); }
    else if (S.underwater && ph && !ph.error) hud.telemetry(`<b>#336 Ti-6Al-4V SUBMERSIBLE FEA (LIVE)</b><br>Depth ${ph.depthM} m · ${ph.pressureMPa} MPa<br>σvm ${ph.sphereVonMisesMPa} MPa · yield SF ${ph.sphereYieldSF} · buckling SF ${ph.sphereBucklingSF}<br>collapse ≈ ${Math.round(ph.collapseDepthM).toLocaleString('en-US')} m · [B] board submersible`);
    else if (S.interior) hud.telemetry(`<b>${S.interior.type}</b> · procedural interior · [E] at the gold door`);
    else if (chars.stats.morphToggles > 0 && chars.morphMech && chars.morphMech.t > 0) hud.telemetry(`<b>[M] SOVEREIGN KINETIC MORPH</b> · stage ${chars.stats.morphStage} · 240 Hz`);
    else if (m) hud.telemetry(`<b>G-A1-06 KINETIC ROOFTOP</b> · stage ${m}`);
    else hud.telemetry(null);
    if (S.underwater) {
      const d = S.depth; const p = pressureAtDepth(d); const fl = ocean.floorAt(camera.position.x, camera.position.z); const contacts = [];
      const yaw = S.mode === 'dive' ? S.dive.yaw : (fleet.player ? fleet.player.yaw : 0); const range = d > 1000 ? 600 : 400;
      for (const v of fleet.vessels) { const dx = v.obj.position.x - camera.position.x, dz = v.obj.position.z - camera.position.z; const dd = Math.hypot(dx, dz); if (dd < range) contacts.push({ kind: 'vessel', d: dd, bearing: Math.atan2(dx, dz) - yaw }); }
      if (life.station) for (const s of life.station.domes) { const dx = s.x - camera.position.x, dz = s.z - camera.position.z; const dd = Math.hypot(dx, dz); if (dd < range) contacts.push({ kind: 'habitat', d: dd, bearing: Math.atan2(dx, dz) - yaw }); }
      if (life.atlantis) for (const s of life.atlantis.slots) { const dx = s.x - camera.position.x, dz = s.z - camera.position.z; const dd = Math.hypot(dx, dz); if (dd < range) contacts.push({ kind: 'monument', d: dd, bearing: Math.atan2(dx, dz) - yaw }); }
      hud.depthHud({ depth: d, zone: depthZone(d).label + ' · ' + depthZone(d).range, bar: p.bar, mpa: p.mpa, light: Math.exp(-WATER_SIGMA[2] * d), temp: waterTempModelC(d), floor: fl === null ? null : -fl, alt: fl === null ? null : camera.position.y - fl, contacts, range });
    } else hud.depthHud(null);
  }
  function loop() { if (!S.active) return; raf = requestAnimationFrame(loop); const now = performance.now(); const dt = Math.min(0.1, (now - last) / 1000); last = now; try { step(dt); renderer.render(scene, camera); } catch (e) { S.loopErrors = (S.loopErrors || 0) + 1; if (S.loopErrors < 4) console.warn('[v81-earth] frame error:', e && e.message); } }
  function onResize() { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight, false); }
  window.addEventListener('resize', onResize);
  async function waitFor(fn, ms = 15000) { const t0 = performance.now(); while (performance.now() - t0 < ms) { try { if (fn()) return true; } catch (_) { } await new Promise((r) => setTimeout(r, 120)); } return false; }

  function getActiveState() {
    return {
      active: S.active,
      mode: S.mode,
      regime: S.regime,
      lat: S.lat,
      lon: S.lon,
      range: S.range,
      heading: S.heading,
      region: S.region,
      site: S.site,
      siteKind: S.siteKind,
      underwater: S.underwater,
      depth: S.depth,
      depthZone: S.underwater ? depthZone(S.depth) : null,
      player: { ...S.player },
      dive: { ...S.dive },
      boardedVessel: fleet.player ? { id: fleet.player.id, kind: fleet.player.kind, name: fleet.player.name, subsea: fleet.player.subsea, speedKn: +(fleet.player.speed / 0.514444).toFixed(2) } : null,
      vessels: fleet.vessels.map((v) => ({ id: v.id, kind: v.kind, name: v.name, subsea: v.subsea, mode: v.mode, x: v.x, y: v.obj.position.y, z: v.z })),
      interior: S.interior ? S.interior.type : null,
      ready: { street: S.streetReady, harbor: S.harborReady, dive: S.diveReady },
      addons: [...addons.keys()]
    };
  }
  function boardVessel(idOrKindOrIndex) {
    if (idOrKindOrIndex === null || idOrKindOrIndex === false) {
      fleet.unboard();
      setMode(S.underwater ? 'dive' : 'orbit');
      return { ok: true, unboarded: true };
    }
    let v = null;
    if (typeof idOrKindOrIndex === 'number') v = fleet.vessels[idOrKindOrIndex] || null;
    else if (typeof idOrKindOrIndex === 'string') {
      v = fleet.vessels.find((q) => q.id === idOrKindOrIndex) || fleet.vessels.find((q) => q.kind === idOrKindOrIndex) || fleet.vessels.find((q) => q.name.toLowerCase().includes(idOrKindOrIndex.toLowerCase())) || null;
    } else if (idOrKindOrIndex && idOrKindOrIndex.obj) v = idOrKindOrIndex;
    if (!v) return { ok: false, reason: 'VESSEL_NOT_FOUND', available: fleet.vessels.map((q) => q.id) };
    fleet.board(v);
    setMode('pilot');
    if (v.subsea) fleet.ensurePressureHullAtDepth(Math.max(10, -v.y));
    hud.toast(`Boarded ${v.name} — you have the helm`);
    log('board-vessel', { id: v.id, kind: v.kind, subsea: v.subsea });
    return { ok: true, vesselId: v.id, kind: v.kind, name: v.name, subsea: v.subsea };
  }
  async function diveToDepth(depthM = 34, opts = {}) {
    const targetDepth = Math.max(2, Math.min(11000, Number(depthM) || 34));
    if (!S.active) await api.enter({ mode: 'orbit' });
    let wantSite = opts.site ? PRESETS.dives.find((d) => d.id === opts.site) : null;
    if (!wantSite && opts.lat !== undefined && opts.lon !== undefined) wantSite = { id: 'custom-dive', lat: Number(opts.lat), lon: Number(opts.lon) };
    const curFloor = ocean.floorAt(0, 0);
    if (!S.diveReady || wantSite || (opts.autoSite !== false && curFloor !== null && -curFloor < targetDepth * 0.85)) {
      if (!wantSite) {
        wantSite = targetDepth > 3500 ? PRESETS.dives.find((d) => d.id === 'trench')
          : targetDepth > 1200 ? PRESETS.dives.find((d) => d.id === 'abyss')
          : PRESETS.dives[0];
      }
      await enterDive(wantSite, { depth: targetDepth });
    }
    const fl = ocean.floorAt(S.dive.x, S.dive.z) ?? -11000;
    const clampedY = Math.min(-1.5, Math.max(fl + 2.5, -targetDepth));
    if (fleet.player && fleet.player.subsea) {
      fleet.player.y = clampedY;
      fleet.player.obj.position.y = clampedY;
    } else {
      S.dive.y = clampedY;
      if (S.mode !== 'dive') setMode('dive');
    }
    await fleet.ensurePressureHullAtDepth(Math.abs(clampedY));
    step(1 / 60); renderer.render(scene, camera);
    log('dive-to-depth', { requestedM: targetDepth, actualM: Math.round(-clampedY), zone: depthZone(-clampedY).id });
    return { ok: true, depthM: +(-clampedY).toFixed(1), zone: depthZone(-clampedY), pressureHull: fleet.subTelemetry };
  }
  function registerSceneAddon(id, addon = {}) {
    if (!id) throw new Error('registerSceneAddon requires id');
    if (addons.has(id)) unregisterSceneAddon(id);
    addons.set(id, addon);
    if (typeof addon.mount === 'function') {
      try {
        addon.mount({ THREE, scene, camera, renderer, localGroup, globeGroup: globe.group, U, patchMaterial: (m, o) => patchMaterial(m, U, o), dim: api, getState: getActiveState });
      } catch (err) { log('addon-mount-error', { id, error: String(err && err.message || err).slice(0, 140) }); }
    }
    log('addon-registered', { id });
    return () => unregisterSceneAddon(id);
  }
  function unregisterSceneAddon(id) {
    const ad = addons.get(id);
    if (!ad) return false;
    if (typeof ad.dispose === 'function') { try { ad.dispose(); } catch (_) { } }
    addons.delete(id);
    return true;
  }

  // ------------------------------------------------------------------ public API
  let prevPause = null;
  const api = {
    version: V81_EARTH_VERSION, presets: PRESETS, tier, gpu,
    async enter(opts = {}) {
      if (!S.active) { S.active = true; root.style.display = 'block'; prevPause = window.__v79PauseRaf; if (!standalone) window.__v79PauseRaf = true; window.__v81EarthActive = true; last = performance.now(); loop(); log('enter', opts); }
      if (opts.hull) S.pendingHull = opts.hull;
      if (opts.mode === 'street') return enterStreet(PRESETS.cities.find((c) => c.id === opts.site) || (opts.lat !== undefined ? { id: 'custom', lat: opts.lat, lon: opts.lon } : PRESETS.cities[0]));
      if (opts.mode === 'harbor') return enterHarbor(PRESETS.harbors.find((c) => c.id === opts.site) || (opts.lat !== undefined ? { id: 'custom', lat: opts.lat, lon: opts.lon } : PRESETS.harbors[0]));
      if (opts.mode === 'dive') return enterDive(PRESETS.dives.find((c) => c.id === opts.site) || (opts.lat !== undefined ? { id: 'custom', lat: opts.lat, lon: opts.lon } : PRESETS.dives[0]), { depth: opts.depth || 22 });
      setMode('orbit'); if (opts.lat !== undefined) await flyTo({ lat: opts.lat, lon: opts.lon, range: opts.range || 1.8e7 }, 0);
      return true;
    },
    exit() { if (!S.active) return; S.active = false; cancelAnimationFrame(raf); root.style.display = 'none'; window.__v81EarthActive = false; if (!standalone) { window.__v79PauseRaf = prevPause; if (window.__v79ResumeRaf && !prevPause) window.__v79ResumeRaf(); } else location.href = '/v77-hypercity/'; log('exit'); },
    flyTo: async (t = {}, dur = 3.2) => {
      if (t.mode === 'street') return enterStreet(t.site ? PRESETS.cities.find((c) => c.id === t.site) : (t.lat !== undefined ? { id: 'custom', lat: t.lat, lon: t.lon } : null));
      if (t.mode === 'harbor') return enterHarbor(t.site ? PRESETS.harbors.find((c) => c.id === t.site) : (t.lat !== undefined ? { id: 'custom', lat: t.lat, lon: t.lon } : null));
      if (t.mode === 'dive') return diveToDepth(t.depth ?? 22, t);
      if (S.mode !== 'orbit') setMode('orbit');
      return flyTo(t, dur);
    },
    getActiveState, boardVessel, diveToDepth, registerSceneAddon, unregisterSceneAddon,
    enterStreet, enterHarbor, enterDive, launchHull: (h) => { const c = S.localFrame.geoToLocal(S.lat, S.lon, 0); return launchHull(h, { x: c[0], z: c[2] }, (x, z) => { const w = S.street && S.street.isWater(x, z); return w === null || w === undefined ? !!S.outsideWater : w; }); },
    kinetic, morph, openRemodel, openCommerce, board: (i) => { const v = fleet.vessels[i]; if (v) { fleet.board(v); setMode('pilot'); } return !!v; }, boardKind: (k) => { const v = fleet.vessels.find((q) => q.kind === k); if (v) { fleet.board(v); setMode('pilot'); } return v ? v.id : null; },
    setMode, setTimeOffsetHours: (h) => { S.timeOffsetMs = h * 3600e3; }, setTimeUtc: (iso) => { S.timeOffsetMs = new Date(iso).getTime() - Date.now(); },
    setView: (o) => { Object.assign(S, o); }, state: () => S, waitFor,
    setDive: (o) => { Object.assign(S.dive, o); }, setPlayer: (o) => { Object.assign(S.player, o); },
    async waitIdle(ms = 20000) { return waitFor(() => globe.inflight === 0 && (globe.stats.queue || 0) === 0 && (!S.street || S.street.loading.size === 0), ms); },
    renderNow() { step(1 / 30); renderer.render(scene, camera); },
    stats() {
      return { version: V81_EARTH_VERSION, tier, gpu, renderScale, mode: S.mode, regime: S.regime, lat: S.lat, lon: S.lon, range: S.range, region: S.region, underwater: S.underwater, depth: S.depth, fps: +S.fps.toFixed(1), fpsSamples: S.fpsSamples.slice(-30), frames: S.frames,
        globe: globe.statsSnapshot(), street: S.street ? S.street.snapshot() : null, ocean: ocean.snapshot(), fleet: fleet.snapshot(), life: life.snapshot(), characters: chars.snapshot(),
        renderer: { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs ? renderer.info.programs.length : null },
        glErrors: glErrors.slice(-10), loopErrors: S.loopErrors || 0, workerJobs: pool.jobs, addons: [...addons.keys()], regionalTower: !!S.regionalTower, events: S.events.slice(-60), interior: S.interior ? S.interior.type : null, ready: { street: S.streetReady, harbor: S.harborReady, dive: S.diveReady } };
    },
    async workerStats() { return pool.job('stats', {}); },
    glError() { return gl.getError(); },
    dispose() { for (const id of [...addons.keys()]) unregisterSceneAddon(id); api.exit(); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('resize', onResize); pool.terminate(); globe.dispose(); renderer.dispose(); root.remove(); }
  };
  setMode('orbit');
  return api;
}
export default createEarthDimension;
