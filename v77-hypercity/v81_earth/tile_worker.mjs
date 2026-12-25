// /v77-hypercity/v81_earth/tile_worker.mjs  (module Worker)
// PROVADIA v81 — off-main-thread geodata pipeline for the Animated Earth Dimension:
//   • fetches OpenFreeMap (OpenMapTiles schema, OSM data) vector tiles, Overture Maps buildings PMTiles (HTTP byte-range),
//     and Mapzen/AWS Terrarium elevation PNGs (keyless, $0),
//   • decodes MVT with the first-party decoder (./mvt.mjs), paints stylized PROVADIA globe textures (OffscreenCanvas),
//   • builds street-level geometry in a local ENU frame: extruded buildings with facade attributes, draped road ribbons
//     and bridges, terrain grid, water masks, trees, vehicle road polylines, POIs and building metadata.
// All buffers are returned as transferables. A PROVADIA Production.
import { decodeMvt, classifyRings, maybeGunzip } from './mvt.mjs';
import { PMTilesArchive } from './pmtiles.mjs';
import { LocalFrame, tileXToLon, tileYToLat, REGION_STYLES, tileSizeMeters } from './geo.mjs';
import { ShapeUtils, Vector2 } from '/three/build/three.core.js';

const CFG = {
  ofmTileJson: 'https://tiles.openfreemap.org/planet',
  ofmTiles: null,
  terrarium: 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',
  overtureBucket: 'https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com',
  overtureFallbackRelease: '2026-12-16.0',
  overtureUrl: null,
  useOverture: true,
  tier: 'high'
};
const STATS = { ofmFetched: 0, ofmBytes: 0, ofmMs: 0, ofmErrors: 0, demFetched: 0, demBytes: 0, demMs: 0, demErrors: 0, overtureTiles: 0, overtureBytes: 0, overtureMs: 0, overtureErrors: 0, globeJobs: 0, streetJobs: 0, fallbackDemTiles: 0, fallbackStreetTiles: 0, lastError: null };
let overture = null; let overtureInit = null; let ofmInit = null;

function fetchWithTimeout(url, opts = {}, ms = 5500) {
  const ctrl = new AbortController();
  const tm = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { ...opts, signal: ctrl.signal }).finally(() => clearTimeout(tm));
}

/** Deterministic analytical elevation/bathymetry synthesis used ONLY if external Terrarium DEM fetch fails/times out. */
function syntheticElevationAt(lat, lon) {
  const d2 = (la, lo, s) => { const dx = (lon - lo) * Math.cos(la * Math.PI / 180), dy = lat - la; return (dx * dx + dy * dy) / (s * s); };
  // Known v81 dive basins & trenches (exact oceanographic depths when offline)
  if (d2(11.3733, 142.5917, 1.4) < 1) return -10420 + 260 * Math.sin(lat * 40) * Math.cos(lon * 40);
  if (d2(37.29, -32.28, 1.6) < 1) return -1840 + 90 * Math.sin(lat * 35 + lon * 28);
  if (d2(43.0, 30.5, 1.5) < 1) return -2040 + 60 * Math.cos(lat * 30 - lon * 25);
  if (d2(-16.75, 146.15, 1.2) < 1) return -48 + 14 * Math.sin(lat * 80) * Math.cos(lon * 80);
  if (d2(43.15, 28.25, 0.22) < 1) return -36 + 6 * Math.sin(lat * 120 + lon * 90);
  // Known v81 harbors: smooth coastal shelf transition across the harbour coordinate
  const harbors = [[43.7347, 7.4246, 0, -1], [1.2644, 103.8222, 0, -1], [-33.8520, 151.2100, -1, 0], [43.1925, 27.9200, -1, 0], [40.6900, -74.0300, 0, -1]];
  for (const [hla, hlo, nx, ny] of harbors) {
    if (d2(hla, hlo, 0.14) < 1) {
      const along = ((lon - hlo) * nx * Math.cos(hla * Math.PI / 180) + (lat - hla) * ny) * 111320;
      return Math.max(-34, Math.min(28, -along * 0.018 + 3 * Math.sin(lon * 900 + lat * 700)));
    }
  }
  const rla = lat * Math.PI / 180, rlo = lon * Math.PI / 180;
  const cont = Math.sin(rlo * 1.3 + 0.4) * Math.cos(rla * 1.7) + 0.55 * Math.cos(rlo * 2.7 - rla * 1.4) + 0.32 * Math.sin(rlo * 4.3 + rla * 3.1);
  const ridge = 45 * Math.sin(lat * 6.5) * Math.cos(lon * 5.8) + 18 * Math.cos(lat * 19.0 + lon * 17.0);
  if (lat < -72) return 1800 + ridge * 3;
  return cont > -0.15 ? Math.max(4, 38 + cont * 220 + ridge) : Math.min(-18, cont * 2400 + ridge);
}

// ------------------------------------------------------------------ small LRU caches
class LRU { constructor(n) { this.n = n; this.m = new Map(); } get(k) { const v = this.m.get(k); if (v !== undefined) { this.m.delete(k); this.m.set(k, v); } return v; } set(k, v) { this.m.set(k, v); if (this.m.size > this.n) this.m.delete(this.m.keys().next().value); } }
const mvtCache = new LRU(96); const demCache = new LRU(128); const inflight = new Map();
function once(key, fn) { if (inflight.has(key)) return inflight.get(key); const p = fn().finally(() => inflight.delete(key)); inflight.set(key, p); return p; }

async function initOfm() {
  if (CFG.ofmTiles) return CFG.ofmTiles;
  if (!ofmInit) ofmInit = (async () => {
    const t0 = performance.now();
    const r = await fetchWithTimeout(CFG.ofmTileJson, {}, 5000); if (!r.ok) throw new Error('OpenFreeMap TileJSON HTTP ' + r.status);
    const j = await r.json(); CFG.ofmTiles = j.tiles[0]; STATS.ofmTileJsonMs = Math.round(performance.now() - t0); STATS.ofmVersion = j.version || null; STATS.ofmMaxZoom = j.maxzoom;
    return CFG.ofmTiles;
  })().catch((e) => { ofmInit = null; throw e; });
  return ofmInit;
}
async function initOverture() {
  if (!CFG.useOverture) return null;
  if (overture) return overture;
  if (!overtureInit) overtureInit = (async () => {
    let release = CFG.overtureFallbackRelease;
    try {
      const r = await fetchWithTimeout(CFG.overtureBucket + '/?list-type=2&prefix=tiles/&delimiter=/', {}, 3500);
      if (r.ok) { const txt = await r.text(); const rel = [...txt.matchAll(/<Prefix>tiles\/([0-9]{4}-[0-9]{2}-[0-9]{2}\.[0-9]+)\/<\/Prefix>/g)].map((m) => m[1]).sort(); if (rel.length) release = rel[rel.length - 1]; }
    } catch (_) { /* listing optional — fallback release */ }
    CFG.overtureUrl = `${CFG.overtureBucket}/tiles/${release}/buildings.pmtiles`;
    const a = new PMTilesArchive(CFG.overtureUrl, { fetchFn: (u, o) => fetchWithTimeout(u, o, 5500) }); await a.init(); overture = a; STATS.overtureRelease = release; STATS.overtureMaxZoom = a.header.maxZoom;
    return a;
  })().catch((e) => { STATS.overtureErrors++; STATS.lastError = 'overture init: ' + e.message; CFG.useOverture = false; return null; });
  return overtureInit;
}

async function getMvt(z, x, y) {
  const key = z + '/' + x + '/' + y; const c = mvtCache.get(key); if (c) return c;
  return once('mvt' + key, async () => {
    const tpl = await initOfm(); const t0 = performance.now();
    const r = await fetchWithTimeout(tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y), {}, 5500);
    if (r.status === 204 || r.status === 404) { const empty = { layers: {}, bytes: 0 }; mvtCache.set(key, empty); return empty; }
    if (!r.ok) { STATS.ofmErrors++; throw new Error('OFM tile HTTP ' + r.status); }
    const u8 = await maybeGunzip(new Uint8Array(await r.arrayBuffer()));
    const t = decodeMvt(u8); STATS.ofmFetched++; STATS.ofmBytes += u8.length; STATS.ofmMs += performance.now() - t0;
    mvtCache.set(key, t); return t;
  });
}
async function getOvertureTile(z, x, y) {
  const a = await initOverture(); if (!a) return null;
  const mz = a.header.maxZoom; let zz = z, xx = x, yy = y; while (zz > mz) { zz--; xx >>= 1; yy >>= 1; }
  const key = 'ov' + zz + '/' + xx + '/' + yy; const c = mvtCache.get(key); if (c) return c;
  return once(key, async () => {
    const t0 = performance.now();
    try {
      const u8 = await a.getTile(zz, xx, yy); if (!u8) { const e = { layers: {}, bytes: 0, zz }; mvtCache.set(key, e); return e; }
      const t = decodeMvt(u8, { layers: new Set(['building', 'building_part']) }); t.zz = zz;
      STATS.overtureTiles++; STATS.overtureBytes += u8.length; STATS.overtureMs += performance.now() - t0; mvtCache.set(key, t); return t;
    } catch (e) { STATS.overtureErrors++; STATS.lastError = 'overture tile: ' + e.message; return null; }
  });
}
/** Terrarium DEM tile -> Float32Array(256*256) metres. colorSpaceConversion:'none' keeps encoded bytes exact. */
async function getDem(z, x, y) {
  const key = z + '/' + x + '/' + y; const c = demCache.get(key); if (c) return c;
  return once('dem' + key, async () => {
    const t0 = performance.now();
    try {
      const r = await fetchWithTimeout(CFG.terrarium.replace('{z}', z).replace('{x}', x).replace('{y}', y), {}, 5500);
      if (!r.ok) throw new Error('DEM HTTP ' + r.status);
      const blob = await r.blob(); STATS.demBytes += blob.size;
      const bmp = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
      const bw = bmp.width, bh = bmp.height;
      if (!bw || !bh) { bmp.close(); throw new Error('DEM empty bitmap'); }
      const cv = new OffscreenCanvas(bw, bh); const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(bmp, 0, 0); const d = g.getImageData(0, 0, bw, bh).data; bmp.close();
      const n = bw * bh; const h = new Float32Array(n);
      for (let i = 0; i < n; i++) h[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
      const out = { h, w: bw }; STATS.demFetched++; STATS.demMs += performance.now() - t0; demCache.set(key, out); return out;
    } catch (e) { STATS.demErrors++; STATS.fallbackDemTiles++; STATS.lastError = 'dem: ' + e.message; const out = { h: null, w: 256 }; demCache.set(key, out); return out; }
  });
}
/** Sampler over tile (z,x,y) in [0,1]^2 using DEM at zoom <= zmax (parent sub-rect when needed). */
async function demSampler(z, x, y, zmax) {
  let zz = z, xx = x, yy = y; while (zz > zmax) { zz--; xx >>= 1; yy >>= 1; }
  const dem = await getDem(zz, xx, yy); const k = Math.pow(2, z - zz);
  const ox = (x - xx * k) / k, oy = (y - yy * k) / k, s = 1 / k; const W = dem.w;
  if (!dem.h) return (u, v) => syntheticElevationAt(tileYToLat(y + v, z), tileXToLon(x + u, z));
  return (u, v) => {
    const px = Math.min(W - 1.001, Math.max(0, (ox + u * s) * W - 0.5)); const py = Math.min(W - 1.001, Math.max(0, (oy + v * s) * W - 0.5));
    const ix = px | 0, iy = py | 0, fx = px - ix, fy = py - iy; const i = iy * W + ix; const H = dem.h;
    return (H[i] * (1 - fx) + H[i + 1] * fx) * (1 - fy) + (H[i + W] * (1 - fx) + H[i + W + 1] * fx) * fy;
  };
}
/** Combined land + bathymetry sampler: Terrarium carries ETOPO1 bathymetry only up to ~z10; above that ocean reads 0. */
async function elevSampler(z, x, y, zLand) {
  const land = await demSampler(z, x, y, zLand);
  if (zLand <= 10 || z <= 10) return land;
  const bathy = await demSampler(z, x, y, 10);
  return (u, v) => { const h = land(u, v); if (h > 0.3) return h; const b = bathy(u, v); return b < 0 ? Math.min(h, b) : h; };
}

// ------------------------------------------------------------------ palette (PROVADIA animated reality, obsidian + gold)
const C = {
  land: [52, 58, 44], landDry: [118, 102, 72], landCold: [182, 188, 190], ice: [236, 242, 246], wood: [28, 64, 38], grass: [74, 98, 52], farmland: [128, 118, 74],
  sand: [196, 172, 120], rock: [110, 104, 98], wetland: [48, 92, 84], urban: [64, 60, 58], industrial: [72, 66, 62], park: [42, 96, 48],
  waterShallow: [28, 150, 160], waterMid: [12, 72, 118], waterDeep: [6, 24, 58], waterAbyss: [4, 8, 22], lake: [20, 92, 120],
  gold: [212, 175, 55], goldBright: [247, 220, 121], road: [26, 24, 22], sidewalk: [148, 140, 126], plaza: [170, 160, 140]
};
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function biomeColor(lat) {
  const a = Math.abs(lat);
  if (a > 72) return C.ice; if (a > 60) return C.landCold;
  if (a > 18 && a < 34) return C.landDry; return C.land;
}
function waterColorForDepth(h) {
  const d = Math.max(0, -h);
  const t1 = Math.min(1, d / 60), t2 = Math.min(1, Math.max(0, (d - 60) / 1400)), t3 = Math.min(1, Math.max(0, (d - 1500) / 6000));
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  return mix(mix(mix(C.waterShallow, C.waterMid, t1), C.waterDeep, t2), C.waterAbyss, t3);
}
const LANDCOVER = { wood: C.wood, forest: C.wood, grass: C.grass, farmland: C.farmland, ice: C.ice, glacier: C.ice, sand: C.sand, beach: C.sand, rock: C.rock, bare_rock: C.rock, scree: C.rock, wetland: C.wetland };
const LANDUSE = { residential: C.urban, suburb: C.urban, neighbourhood: C.urban, commercial: [78, 70, 64], retail: [84, 74, 66], industrial: C.industrial, railway: [60, 56, 54], cemetery: [60, 84, 56], military: [70, 72, 60], hospital: [86, 70, 70], school: [84, 78, 66], university: [84, 78, 66], college: [84, 78, 66], stadium: [60, 90, 60], pitch: [60, 110, 60], playground: [80, 110, 70], quarry: [120, 110, 100], garages: [70, 66, 62], dam: [90, 90, 90] };
const LIGHTS = { residential: 0.55, suburb: 0.4, neighbourhood: 0.5, commercial: 0.95, retail: 0.95, industrial: 0.7, railway: 0.4, hospital: 0.8, university: 0.6, school: 0.5, stadium: 0.9 };

function drawFeaturePath(g, geom, type, sc, ox = 0, oy = 0) {
  g.beginPath();
  for (const ring of geom) { for (let i = 0; i < ring.length; i++) { const px = ring[i][0] * sc + ox, py = ring[i][1] * sc + oy; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); } if (type === 3) g.closePath(); }
}

// ------------------------------------------------------------------ GLOBE TILE: stylized painted texture + aux + height grid
async function globeTile(msg) {
  const { z, x, y, texSize = 256, grid = 33 } = msg; STATS.globeJobs++;
  const t0 = performance.now();
  const zVec = Math.min(z, 14);
  const [mvt, elev] = await Promise.all([
    getMvt(zVec, x >> (z - zVec), y >> (z - zVec)).catch((e) => { STATS.lastError = 'globe mvt: ' + e.message; return null; }),
    elevSampler(z, x, y, Math.min(12, z))
  ]);
  const S = texSize; const latC = tileYToLat(y + 0.5, z);
  // water mask from vectors
  const mask = new OffscreenCanvas(S, S); const mg = mask.getContext('2d', { willReadFrequently: true });
  let haveVectorWater = false; let featureCount = 0;
  const lay = (n) => (mvt && mvt.layers[n]) ? mvt.layers[n] : null;
  if (mvt) {
    const W = lay('water'); if (W) { const sc = S / W.extent; mg.fillStyle = '#fff'; for (const f of W.features) { if (f.type !== 3) continue; drawFeaturePath(mg, f.geometry, 3, sc); mg.fill('evenodd'); haveVectorWater = true; featureCount++; } }
  }
  const md = mg.getImageData(0, 0, S, S).data;
  // land paint layer
  const land = new OffscreenCanvas(S, S); const lg = land.getContext('2d', { willReadFrequently: true });
  lg.fillStyle = rgb(biomeColor(latC)); lg.fillRect(0, 0, S, S);
  const lights = new OffscreenCanvas(S, S); const lgt = lights.getContext('2d', { willReadFrequently: true });
  lgt.fillStyle = '#000'; lgt.fillRect(0, 0, S, S);
  if (mvt) {
    const LC = lay('landcover'); if (LC) { const sc = S / LC.extent; for (const f of LC.features) { if (f.type !== 3) continue; const col = LANDCOVER[f.props.subclass] || LANDCOVER[f.props.class]; if (!col) continue; lg.fillStyle = rgb(col, 0.9); drawFeaturePath(lg, f.geometry, 3, sc); lg.fill('evenodd'); featureCount++; } }
    const LU = lay('landuse'); if (LU) { const sc = S / LU.extent; for (const f of LU.features) { if (f.type !== 3) continue; const col = LANDUSE[f.props.class]; if (col) { lg.fillStyle = rgb(col, 0.92); drawFeaturePath(lg, f.geometry, 3, sc); lg.fill('evenodd'); } const li = LIGHTS[f.props.class]; if (li) { lgt.fillStyle = `rgba(255,255,255,${li})`; drawFeaturePath(lgt, f.geometry, 3, sc); lgt.fill('evenodd'); } featureCount++; } }
    const PK = lay('park'); if (PK) { const sc = S / PK.extent; lg.fillStyle = rgb(C.park, 0.85); for (const f of PK.features) { if (f.type !== 3) continue; drawFeaturePath(lg, f.geometry, 3, sc); lg.fill('evenodd'); featureCount++; } }
  }
  const ld = lg.getImageData(0, 0, S, S).data; const lid = lgt.getImageData(0, 0, S, S).data;
  // composite with hillshade + bathymetry colours
  const out = new OffscreenCanvas(S, S); const og = out.getContext('2d'); const img = og.createImageData(S, S); const od = img.data;
  const aux = new OffscreenCanvas(S, S); const ag = aux.getContext('2d'); const aimg = ag.createImageData(S, S); const ad = aimg.data;
  const mpp = tileSizeMeters(z, y) / S; const exag = z < 6 ? 30 : z < 9 ? 8 : z < 12 ? 2.5 : 1.2;
  const hrow = new Float32Array((S + 2) * (S + 2));
  for (let j = -1; j <= S; j++) for (let i = -1; i <= S; i++) hrow[(j + 1) * (S + 2) + (i + 1)] = elev((i + 0.5) / S, (j + 0.5) / S);
  for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) {
      const p = j * S + i; const k = (j + 1) * (S + 2) + (i + 1);
      const h = hrow[k];
      const dzdx = (hrow[k + 1] - hrow[k - 1]) / (2 * mpp) * exag, dzdy = (hrow[k + S + 2] - hrow[k - S - 2]) / (2 * mpp) * exag;
      const nl = 1 / Math.hypot(dzdx, dzdy, 1); const shade = Math.max(0.2, (dzdx * 0.5 + dzdy * 0.5 + 0.7) * nl);
      const isWater = haveVectorWater ? md[p * 4] > 127 : h < 0;
      let r, g, b;
      if (isWater) { const wc = waterColorForDepth(Math.min(h, -2)); r = wc[0]; g = wc[1]; b = wc[2]; }
      else { const sh = Math.min(1.35, 0.45 + shade * 0.75); r = ld[p * 4] * sh; g = ld[p * 4 + 1] * sh; b = ld[p * 4 + 2] * sh; if (h > 2600) { const s = Math.min(1, (h - 2600) / 1600); r += (235 - r) * s; g += (240 - g) * s; b += (245 - b) * s; } }
      od[p * 4] = Math.min(255, r); od[p * 4 + 1] = Math.min(255, g); od[p * 4 + 2] = Math.min(255, b); od[p * 4 + 3] = 255;
      ad[p * 4] = isWater ? 255 : 0; ad[p * 4 + 1] = isWater ? Math.min(255, Math.sqrt(Math.max(0, -h) / 11000) * 255) : 0; ad[p * 4 + 2] = isWater ? 0 : lid[p * 4]; ad[p * 4 + 3] = 255;
    }
  }
  og.putImageData(img, 0, 0); ag.putImageData(aimg, 0, 0);
  // vector overlays: rivers, boundaries, roads (gold), labels
  if (mvt) {
    const WW = lay('waterway'); if (WW && z >= 6) { const sc = S / WW.extent; og.strokeStyle = rgb(C.lake); og.lineCap = 'round'; for (const f of WW.features) { if (f.type !== 2) continue; og.lineWidth = f.props.class === 'river' ? Math.max(1, (z - 5) * 0.35) : 0.6; drawFeaturePath(og, f.geometry, 2, sc); og.stroke(); } }
    const B = lay('boundary'); if (B) { const sc = S / B.extent; og.setLineDash([4, 3]); for (const f of B.features) { if (f.type !== 2 || f.props.maritime === 1) continue; const lvl = f.props.admin_level; if (lvl > 4) continue; og.strokeStyle = lvl <= 2 ? 'rgba(247,220,121,0.85)' : 'rgba(212,175,55,0.35)'; og.lineWidth = lvl <= 2 ? (z < 4 ? 1.0 : 1.6) : 0.8; drawFeaturePath(og, f.geometry, 2, sc); og.stroke(); } og.setLineDash([]); }
    const T = lay('transportation'); if (T && z >= 5) {
      const sc = S / T.extent; og.lineCap = 'round'; og.lineJoin = 'round';
      const rank = { motorway: 6, trunk: 5, primary: 4, secondary: 3, tertiary: 2, minor: 1, service: 0.5, rail: 1.5 };
      for (const f of T.features) {
        if (f.type !== 2) continue; const rk = rank[f.props.class]; if (rk === undefined) continue;
        if (z < 8 && rk < 5) continue; if (z < 11 && rk < 3) continue; if (z < 13 && rk < 1) continue;
        og.strokeStyle = f.props.class === 'rail' ? 'rgba(160,150,140,0.7)' : (rk >= 5 ? 'rgba(247,220,121,0.95)' : rk >= 3 ? 'rgba(212,175,55,0.85)' : 'rgba(190,160,90,0.6)');
        og.lineWidth = Math.max(0.6, rk * (z - 4) * 0.09); drawFeaturePath(og, f.geometry, 2, sc); og.stroke();
        ag.strokeStyle = 'rgba(0,0,255,0.6)'; ag.globalCompositeOperation = 'lighter'; ag.lineWidth = og.lineWidth; drawFeaturePath(ag, f.geometry, 2, sc); ag.stroke(); ag.globalCompositeOperation = 'source-over';
      }
    }
    const P = lay('place'); if (P && z <= 11) {
      const sc = S / P.extent; og.textAlign = 'center'; og.textBaseline = 'middle';
      for (const f of P.features) {
        const cls = f.props.class; const name = f.props['name:en'] || f.props.name_en || f.props.name; if (!name || f.type !== 1) continue;
        let size = 0; if (cls === 'country' && z >= 2 && z <= 6) size = z <= 3 ? 11 : 13; else if (cls === 'city' && z >= 5) size = (f.props.capital === 2 ? 12 : 10); else if (cls === 'town' && z >= 9) size = 9; if (!size) continue;
        const px = f.geometry[0][0][0] * sc, py = f.geometry[0][0][1] * sc; if (px < 0 || py < 0 || px > S || py > S) continue;
        og.font = `${cls === 'country' ? '700 ' : '600 '}${size * S / 256}px sans-serif`; og.lineWidth = 3 * S / 256; og.strokeStyle = 'rgba(5,5,5,0.85)';
        const label = cls === 'country' ? name.toUpperCase() : name; og.strokeText(label, px, py); og.fillStyle = cls === 'country' ? 'rgba(247,220,121,0.98)' : 'rgba(255,240,200,0.95)'; og.fillText(label, px, py);
        if (cls === 'city') { og.beginPath(); og.arc(px, py + size * 0.9 * S / 256, 1.8 * S / 256, 0, Math.PI * 2); og.fillStyle = '#d4af37'; og.fill(); }
      }
    }
  }
  // height grid
  const heights = new Float32Array(grid * grid);
  for (let j = 0; j < grid; j++) for (let i = 0; i < grid; i++) heights[j * grid + i] = elev(i / (grid - 1), j / (grid - 1));
  const color = out.transferToImageBitmap(); const auxB = aux.transferToImageBitmap();
  return { result: { color, aux: auxB, heights, grid, ms: Math.round(performance.now() - t0), features: featureCount, vectorWater: haveVectorWater }, transfer: [color, auxB, heights.buffer] };
}

// ------------------------------------------------------------------ STREET TILE (z14): full 3-D city geometry in ENU
const ROAD = { motorway: [22, 1], trunk: [17, 2], primary: [13, 3], secondary: [11, 4], tertiary: [9, 5], minor: [7, 6], service: [4.5, 7], track: [3, 8], path: [2.2, 9], rail: [4, 10], transit: [4, 10], busway: [8, 6], raceway: [12, 3], pier: [6, 11] };
const VEH_CLASSES = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'minor']);
const OV_CLASS = { residential: 1, house: 1, apartments: 1, detached: 1, semidetached_house: 1, terrace: 1, commercial: 2, retail: 2, office: 3, hotel: 4, industrial: 5, warehouse: 5, civic: 6, government: 6, school: 7, university: 7, hospital: 8, religious: 9, church: 9, cathedral: 9, mosque: 9, temple: 9, transportation: 10, train_station: 10 };
function hash32(s) { let h = 2166136261 >>> 0; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function parseColor(c) {
  if (!c || typeof c !== 'string') return null; const s = c.trim().toLowerCase();
  const named = { white: [0.9, 0.9, 0.88], black: [0.06, 0.06, 0.07], grey: [0.5, 0.5, 0.5], gray: [0.5, 0.5, 0.5], red: [0.55, 0.18, 0.14], brown: [0.45, 0.3, 0.2], beige: [0.84, 0.76, 0.6], yellow: [0.85, 0.75, 0.35], blue: [0.2, 0.3, 0.55], green: [0.25, 0.45, 0.3], tan: [0.78, 0.66, 0.5] };
  if (named[s]) return named[s];
  const m = /^#?([0-9a-f]{6})$/.exec(s); if (m) { const n = parseInt(m[1], 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
  return null;
}
class Buf { constructor(n = 4096) { this.a = new Float32Array(n); this.n = 0; } push(...v) { if (this.n + v.length > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.n + v.length + 1024)); b.set(this.a); this.a = b; } for (let i = 0; i < v.length; i++) this.a[this.n++] = v[i]; } out() { return this.a.slice(0, this.n); } }
class IBuf { constructor(n = 4096) { this.a = new Uint32Array(n); this.n = 0; } push(a, b, c) { if (this.n + 3 > this.a.length) { const x = new Uint32Array(this.a.length * 2); x.set(this.a); this.a = x; } this.a[this.n++] = a; this.a[this.n++] = b; this.a[this.n++] = c; } out() { return this.a.slice(0, this.n); } }

function pointInRing(px, py, r) { let ins = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const xi = r[i][0], yi = r[i][1], xj = r[j][0], yj = r[j][1]; if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / ((yj - yi) || 1e-12) + xi)) ins = !ins; } return ins; }
function pointInPoly(px, py, poly) { if (!pointInRing(px, py, poly[0])) return false; for (let k = 1; k < poly.length; k++) if (pointInRing(px, py, poly[k])) return false; return true; }
function clipSegment(x0, y0, x1, y1, min, max) { // Liang–Barsky to square [min,max]^2
  let t0 = 0, t1 = 1; const dx = x1 - x0, dy = y1 - y0;
  const p = [-dx, dx, -dy, dy], q = [x0 - min, max - x0, y0 - min, max - y0];
  for (let i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) return null; } else { const t = q[i] / p[i]; if (p[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; } } }
  return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy];
}

function synthesizeFallbackMvt(z, x, y, elev, style, ext = 4096) {
  const N = 8, cell = ext / N;
  const waterFeats = [], roadFeats = [], bldgFeats = [], parkFeats = [];
  const isW = Array.from({ length: N }, (_, j) => Array.from({ length: N }, (__, i) => elev((i + 0.5) / N, (j + 0.5) / N) < 0));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x0 = i * cell, y0 = j * cell, x1 = x0 + cell, y1 = y0 + cell;
    if (isW[j][i]) {
      waterFeats.push({ id: j * N + i + 1, type: 3, props: { class: 'ocean' }, geometry: [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]] });
      continue;
    }
    const seed = hash32(`${z}:${x}:${y}:${i}:${j}`);
    roadFeats.push({ id: 100 + j * N + i, type: 2, props: { class: i % 2 === 0 ? 'primary' : 'secondary' }, geometry: [[[x0 + 24, y0], [x0 + 24, y1]]] });
    roadFeats.push({ id: 200 + j * N + i, type: 2, props: { class: j % 2 === 0 ? 'primary' : 'tertiary' }, geometry: [[[x0, y0 + 24], [x1, y0 + 24]]] });
    if ((seed % 7) === 0) {
      parkFeats.push({ id: 300 + j * N + i, type: 3, props: { class: 'park' }, geometry: [[[x0 + 70, y0 + 70], [x1 - 40, y0 + 70], [x1 - 40, y1 - 40], [x0 + 70, y1 - 40], [x0 + 70, y0 + 70]]] });
      continue;
    }
    for (let by = 0; by < 2; by++) for (let bx = 0; bx < 2; bx++) {
      const bSeed = hash32(`${seed}:${bx}:${by}`);
      const bx0 = x0 + 68 + bx * 210, by0 = y0 + 68 + by * 210;
      const bw = 130 + (bSeed % 48), bh = 126 + ((bSeed >>> 6) % 48);
      const tall = (bSeed % 5) === 0 ? style.defaultH * 2.1 : style.defaultH * (0.7 + ((bSeed >>> 10) % 100) / 100);
      bldgFeats.push({ id: 1000 + (j * N + i) * 4 + by * 2 + bx, type: 3, props: { render_height: Math.max(8, Math.round(tall)), render_min_height: 0 }, geometry: [[[bx0, by0], [bx0 + bw, by0], [bx0 + bw, by0 + bh], [bx0, by0 + bh], [bx0, by0]]] });
    }
  }
  return {
    fallback: true,
    layers: {
      water: { extent: ext, features: waterFeats },
      transportation: { extent: ext, features: roadFeats },
      building: { extent: ext, features: bldgFeats },
      park: { extent: ext, features: parkFeats }
    }
  };
}

async function streetTile(msg) {
  const { z, x, y, frame, region = 'EU_STONE', texSize = 1024, detail = 1, skipSmall = 0 } = msg; STATS.streetJobs++;
  const t0 = performance.now();
  const F = new LocalFrame(frame.lat, frame.lon, frame.h || 0);
  const style = REGION_STYLES[region] || REGION_STYLES.EU_STONE;
  let mvtFailed = false;
  const [rawMvt, ov, elev] = await Promise.all([
    getMvt(z, x, y).catch((e) => { mvtFailed = true; STATS.lastError = 'street mvt: ' + e.message; return null; }),
    CFG.useOverture ? getOvertureTile(z, x, y) : Promise.resolve(null),
    elevSampler(z, x, y, 14)
  ]);
  const mvt = rawMvt || (STATS.fallbackStreetTiles++, synthesizeFallbackMvt(z, x, y, elev, style, 4096));
  const lay = (n) => (mvt && mvt.layers[n]) ? mvt.layers[n] : null;
  const ext = 4096;
  // projection tile units -> local
  const lonAt = (tx) => tileXToLon(x + tx / ext, z); const latAt = (ty) => tileYToLat(y + ty / ext, z);
  const tmp = [0, 0, 0];
  const P = (tx, ty, hAbove = 0, hAbs = null) => { const u = tx / ext, v = ty / ext; const g = hAbs !== null ? hAbs : groundH(u, v); F.geoToLocal(latAt(ty), lonAt(tx), g + hAbove, tmp); return [tmp[0], tmp[1], tmp[2]]; };
  // water mask (sea-level waters) + inland water polygons
  const WM = 256; const wcv = new OffscreenCanvas(WM, WM); const wg = wcv.getContext('2d', { willReadFrequently: true }); wg.fillStyle = '#fff';
  const waterPolys = []; const inland = [];
  const WL = lay('water');
  if (WL) for (const f of WL.features) {
    if (f.type !== 3) continue; const polys = classifyRings(f.geometry);
    for (const poly of polys) {
      let sx = 0, sy = 0; for (const p of poly[0]) { sx += p[0]; sy += p[1]; } sx /= poly[0].length; sy /= poly[0].length;
      const hC = elev(Math.min(1, Math.max(0, sx / ext)), Math.min(1, Math.max(0, sy / ext)));
      const seaLevel = f.props.class === 'ocean' || hC < 4;
      if (seaLevel) { drawFeaturePath(wg, poly, 3, WM / ext); wg.fill('evenodd'); waterPolys.push(poly); } else inland.push({ poly, h: hC });
    }
  }
  const wmd = wg.getImageData(0, 0, WM, WM).data;
  const isWaterUV = (u, v) => { const i = Math.min(WM - 1, Math.max(0, (v * WM) | 0)) * WM + Math.min(WM - 1, Math.max(0, (u * WM) | 0)); return wmd[i * 4] > 127; };
  function groundH(u, v) { const h = elev(Math.min(1, Math.max(0, u)), Math.min(1, Math.max(0, v))); if (isWaterUV(u, v)) return Math.min(h, -1.5); return Math.max(h, 0.2); }

  // ---------------- terrain grid
  const G = detail >= 1 ? 48 : 32; const tPos = new Float32Array((G + 1) * (G + 1) * 3); const tUv = new Float32Array((G + 1) * (G + 1) * 2); const tIdx = new IBuf(G * G * 6);
  for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const p = P(i / G * ext, j / G * ext, 0); const k = j * (G + 1) + i; tPos.set(p, k * 3); tUv[k * 2] = i / G; tUv[k * 2 + 1] = j / G; }
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a = j * (G + 1) + i, b = a + 1, c = a + G + 1, d = c + 1; tIdx.push(a, c, b); tIdx.push(b, c, d); }
  // ground texture
  const T = texSize; const gcv = new OffscreenCanvas(T, T); const gg = gcv.getContext('2d'); const sc = T / ext;
  gg.fillStyle = rgb(style.id === 'POLAR' ? C.ice : [62, 64, 52]); gg.fillRect(0, 0, T, T);
  const LC = lay('landcover'); if (LC) for (const f of LC.features) { if (f.type !== 3) continue; const col = LANDCOVER[f.props.subclass] || LANDCOVER[f.props.class]; if (!col) continue; gg.fillStyle = rgb(col); drawFeaturePath(gg, f.geometry, 3, sc); gg.fill('evenodd'); }
  const LU = lay('landuse'); if (LU) for (const f of LU.features) { if (f.type !== 3) continue; const col = LANDUSE[f.props.class]; if (!col) continue; gg.fillStyle = rgb(col); drawFeaturePath(gg, f.geometry, 3, sc); gg.fill('evenodd'); }
  const PK = lay('park'); const parkPolys = [];
  if (PK) for (const f of PK.features) { if (f.type !== 3) continue; gg.fillStyle = rgb(C.park); drawFeaturePath(gg, f.geometry, 3, sc); gg.fill('evenodd'); for (const p of classifyRings(f.geometry)) parkPolys.push(p); }
  if (LC) for (const f of LC.features) if (f.type === 3 && (f.props.class === 'wood' || f.props.class === 'grass')) for (const p of classifyRings(f.geometry)) parkPolys.push(p);
  gg.fillStyle = rgb([10, 40, 60]); for (const poly of waterPolys) { drawFeaturePath(gg, poly, 3, sc); gg.fill('evenodd'); }
  // sidewalks / plazas beneath roads
  const TR = lay('transportation');
  if (TR) { gg.lineCap = 'round'; gg.lineJoin = 'round'; for (const f of TR.features) { const cls = f.props.class; const rw = ROAD[cls]; if (!rw || f.props.brunnel === 'tunnel') continue; if (f.type === 3) { gg.fillStyle = rgb(C.plaza); drawFeaturePath(gg, f.geometry, 3, sc); gg.fill('evenodd'); continue; } if (cls === 'path') continue; gg.strokeStyle = rgb(C.sidewalk); gg.lineWidth = (rw[0] + 6) * T / tileSizeMeters(z, y); drawFeaturePath(gg, f.geometry, 2, sc); gg.stroke(); } }

  // ---------------- roads, bridges, vehicle polylines
  const rPos = new Buf(); const rUv = new Buf(); const rCls = new Buf(); const rIdx = new IBuf(); let rv = 0;
  const piers = new Buf(); const vehLines = []; let roadCount = 0, bridgeCount = 0;
  const mpu = tileSizeMeters(z, y) / ext;
  if (TR) for (const f of TR.features) {
    if (f.type !== 2) continue; const cls = f.props.class; const rw = ROAD[cls]; if (!rw) continue; if (f.props.brunnel === 'tunnel') continue;
    if (detail < 1 && (cls === 'path' || cls === 'track' || cls === 'service')) continue;
    const isBridge = f.props.brunnel === 'bridge'; const width = (f.props.ramp ? 0.7 : 1) * rw[0];
    for (const line of f.geometry) {
      // clip to tile & resample (<= 18 m)
      const pts = [];
      for (let i = 0; i + 1 < line.length; i++) {
        const c = clipSegment(line[i][0], line[i][1], line[i + 1][0], line[i + 1][1], 0, ext); if (!c) continue;
        const segLen = Math.hypot(c[2] - c[0], c[3] - c[1]) * mpu; const n = Math.max(1, Math.ceil(segLen / 18));
        if (!pts.length || Math.hypot(pts[pts.length - 1][0] - c[0], pts[pts.length - 1][1] - c[1]) > 0.5) { if (pts.length >= 2) { emitRoad(pts, cls, rw, width, isBridge); } pts.length = 0; pts.push([c[0], c[1]]); }
        for (let k = 1; k <= n; k++) pts.push([c[0] + (c[2] - c[0]) * k / n, c[1] + (c[3] - c[1]) * k / n]);
      }
      if (pts.length >= 2) emitRoad(pts, cls, rw, width, isBridge);
    }
  }
  function emitRoad(pts, cls, rw, width, isBridge) {
    roadCount++; if (isBridge) bridgeCount++;
    const local = pts.map((p) => { const u = p[0] / ext, v = p[1] / ext; return { u, v, g: groundH(u, v), lp: null }; });
    const n = local.length;
    const hA = Math.max(0.2, local[0].g), hB = Math.max(0.2, local[n - 1].g);
    let acc = 0; const cum = [0];
    for (let i = 0; i < n; i++) {
      const L = local[i]; let h;
      if (isBridge) { const t = i / (n - 1); h = hA + (hB - hA) * t + (cls === 'motorway' || cls === 'trunk' || cls === 'primary' ? 9 : 5) * Math.sin(Math.PI * t) + 0.3; }
      else h = Math.max(L.g, L.g) + (cls === 'rail' ? 0.25 : 0.12) + (rw[1] <= 3 ? 0.05 : 0);
      L.h = h; L.lp = P(pts[i][0], pts[i][1], 0, h);
      if (i > 0) { acc += Math.hypot(L.lp[0] - local[i - 1].lp[0], L.lp[2] - local[i - 1].lp[2]); cum.push(acc); }
    }
    const base = rv;
    for (let i = 0; i < n; i++) {
      const a = local[Math.max(0, i - 1)].lp, b = local[Math.min(n - 1, i + 1)].lp;
      let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const nx = -dz, nz = dx; const p = local[i].lp; const hw = width / 2;
      rPos.push(p[0] + nx * hw, p[1], p[2] + nz * hw, p[0] - nx * hw, p[1], p[2] - nz * hw);
      rUv.push(cum[i], 1, cum[i], -1); rCls.push(rw[1], width, rw[1], width); rv += 2;
      if (isBridge && i % 3 === 0 && local[i].g < local[i].h - 3) piers.push(p[0], local[i].g, p[2], local[i].h - 0.6 - local[i].g, width * 0.5);
    }
    for (let i = 0; i < n - 1; i++) { const a = base + i * 2; rIdx.push(a, a + 2, a + 1); rIdx.push(a + 1, a + 2, a + 3); }
    if (VEH_CLASSES.has(cls) && n >= 2 && acc > 40) { const arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) arr.set(local[i].lp, i * 3); vehLines.push({ cls: rw[1], width, pts: arr }); }
  }

  // ---------------- buildings (Overture preferred; OpenMapTiles fallback)
  const bPos = new Buf(); const bNrm = new Buf(); const bFac = new Buf(); const bCol = new Buf(); const bIdx = new IBuf(); let bv = 0;
  const meta = new Buf(); let bCount = 0; let partsCount = 0; let source = 'none';
  const items = [];
  if (ov && ov.layers && (ov.layers.building || ov.layers.building_part)) {
    source = 'overture';
    const k = Math.pow(2, z - ov.zz); const ox = (x - (x >> (z - ov.zz)) * k), oy = (y - (y >> (z - ov.zz)) * k); // sub-rect when overture maxzoom < z
    const remap = (geom) => k === 1 ? geom : geom.map((r) => r.map((p) => [p[0] * k - ox * ext, p[1] * k - oy * ext]));
    for (const lname of ['building', 'building_part']) {
      const L = ov.layers[lname]; if (!L) continue;
      for (const f of L.features) {
        if (f.type !== 3) continue; const pr = f.props; if (pr.is_underground) continue; if (lname === 'building' && pr.has_parts) continue;
        items.push({ geom: remap(f.geometry), h: pr.height, minH: pr.min_height || 0, floors: pr.num_floors, minFloor: pr.min_floor, cls: pr.class || pr.subtype, color: parseColor(pr.facade_color), roof: parseColor(pr.roof_color), id: pr.id || (lname + f.id), part: lname === 'building_part', roofShape: pr.roof_shape });
        if (lname === 'building_part') partsCount++;
      }
    }
  }
  if (!items.length) {
    const BL = lay('building'); if (BL) { source = mvt.fallback ? 'procedural-fallback' : 'openmaptiles'; for (const f of BL.features) { if (f.type !== 3) continue; items.push({ geom: f.geometry, h: f.props.render_height, minH: f.props.render_min_height || 0, cls: null, color: parseColor(f.props.colour), id: 'omt' + f.id + '_' + items.length }); } }
  }
  const wallBase = style.wall, wall2 = style.wall2, roofC = style.roof;
  for (const it of items) {
    const polys = classifyRings(it.geom);
    for (const poly of polys) {
      const outer = poly[0];
      // centroid rule to avoid duplicates across tile buffers
      let cx = 0, cy = 0; for (const p of outer) { cx += p[0]; cy += p[1]; } cx /= outer.length; cy /= outer.length;
      if (cx < 0 || cy < 0 || cx >= ext || cy >= ext) continue;
      // local rings (simplified)
      const rings = poly.map((r) => { const o = []; for (const p of r) { const q = P(p[0], p[1], 0, 0); if (!o.length || Math.hypot(q[0] - o[o.length - 1][0], q[2] - o[o.length - 1][1]) > 0.4) o.push([q[0], q[2]]); } if (o.length > 2 && Math.hypot(o[0][0] - o[o.length - 1][0], o[0][1] - o[o.length - 1][1]) < 0.4) o.pop(); return o; }).filter((r) => r.length >= 3);
      if (!rings.length) continue;
      let area = 0; { const r = rings[0]; for (let i = 0, j = r.length - 1; i < r.length; j = i++) area += r[j][0] * r[i][1] - r[i][0] * r[j][1]; area = Math.abs(area) / 2; }
      if (area < 12 || (skipSmall && area < skipSmall)) continue;
      const u = cx / ext, v = cy / ext; const g0 = groundH(u, v); if (isWaterUV(u, v) && !it.part) continue;
      const seed = hash32(it.id);
      let H = it.h || (it.floors ? it.floors * style.floorH : 0);
      if (!H) H = Math.min(style.defaultH * 1.6, Math.max(4, style.defaultH * (0.55 + 0.9 * ((seed % 1000) / 1000)) * Math.min(1.4, Math.sqrt(area) / 22)));
      const minH = it.minH || (it.minFloor ? it.minFloor * style.floorH : 0);
      if (H <= minH + 0.5) continue;
      const centerLocal = P(cx, cy, 0, g0);
      const base = centerLocal[1] - g0; // ENU drop correction already in P; base y of ground at centroid in local frame
      const yGround = centerLocal[1];
      const y0 = yGround + minH - (minH === 0 ? 3 : 0), y1 = yGround + H;
      const variant = (seed >>> 8) % 4; const tint = it.color || (variant === 3 ? wall2 : wallBase); const vr = 0.9 + 0.2 * ((seed >>> 4) % 100) / 100;
      const wc = [tint[0] * vr, tint[1] * vr, tint[2] * vr];
      const rc = it.roof || roofC;
      // walls
      for (let ri = 0; ri < rings.length; ri++) {
        const r = rings[ri]; let S2 = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) S2 += r[j][0] * r[i][1] - r[i][0] * r[j][1];
        const ccw = S2 > 0; const isHole = ri > 0; let uAcc = 0;
        for (let i = 0; i < r.length; i++) {
          const a = r[i], b = r[(i + 1) % r.length]; const dx = b[0] - a[0], dz = b[1] - a[1]; const len = Math.hypot(dx, dz); if (len < 0.05) continue;
          let nx = dz / len, nz = -dx / len; if (ccw !== isHole) { /* ccw outer: outward=(dz,-dx) */ } else { nx = -nx; nz = -nz; }
          const vb = bv;
          bPos.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]);
          for (let q = 0; q < 4; q++) bNrm.push(nx, 0, nz);
          bFac.push(uAcc, y0 - yGround, H, seed % 65536, uAcc + len, y0 - yGround, H, seed % 65536, uAcc + len, H, H, seed % 65536, uAcc, H, H, seed % 65536);
          for (let q = 0; q < 4; q++) bCol.push(wc[0], wc[1], wc[2]);
          // winding so that the front face matches the outward normal
          if (nx * dz - nz * dx < 0) { bIdx.push(vb, vb + 1, vb + 2); bIdx.push(vb, vb + 2, vb + 3); } else { bIdx.push(vb, vb + 2, vb + 1); bIdx.push(vb, vb + 3, vb + 2); }
          bv += 4; uAcc += len;
        }
      }
      // roof (earcut via THREE.ShapeUtils)
      try {
        const contour = rings[0].map((p) => new Vector2(p[0], p[1])); const holes = rings.slice(1).map((r) => r.map((p) => new Vector2(p[0], p[1])));
        const faces = ShapeUtils.triangulateShape(contour, holes); const all = contour.concat(...holes); const vb = bv;
        for (const p of all) { bPos.push(p.x, y1, p.y); bNrm.push(0, 1, 0); bFac.push(p.x, -1, H, seed % 65536); bCol.push(rc[0], rc[1], rc[2]); }
        for (const fc of faces) { const A = all[fc[0]], B = all[fc[1]], Cc = all[fc[2]]; const cr = (B.x - A.x) * (Cc.y - A.y) - (B.y - A.y) * (Cc.x - A.x); if (cr < 0) bIdx.push(vb + fc[0], vb + fc[1], vb + fc[2]); else bIdx.push(vb + fc[0], vb + fc[2], vb + fc[1]); }
        bv += all.length;
      } catch (_) { /* degenerate footprint */ }
      if (!it.part) { const cc = OV_CLASS[it.cls] || 0; meta.push(centerLocal[0], yGround, centerLocal[2], H, Math.sqrt(area / Math.PI), area, cc, seed % 65536); bCount++; }
      gg.fillStyle = 'rgba(0,0,0,0.35)'; drawFeaturePath(gg, [poly[0]], 3, sc); gg.fill();
    }
  }

  // ---------------- inland water polygons (lakes/rivers above sea level)
  const lwPos = new Buf(); const lwIdx = new IBuf(); let lwv = 0;
  for (const { poly, h } of inland) {
    try {
      const rings = poly.map((r) => r.map((p) => { const q = P(Math.min(ext, Math.max(0, p[0])), Math.min(ext, Math.max(0, p[1])), 0, h + 0.15); return q; }));
      const contour = rings[0].map((q) => new Vector2(q[0], q[2])); const holes = rings.slice(1).map((r) => r.map((q) => new Vector2(q[0], q[2])));
      const faces = ShapeUtils.triangulateShape(contour, holes); const all = rings[0].concat(...rings.slice(1)); const vb = lwv;
      for (const q of all) lwPos.push(q[0], q[1], q[2]);
      for (const fc of faces) { const A = all[fc[0]], B = all[fc[1]], Cc = all[fc[2]]; const cr = (B[0] - A[0]) * (Cc[2] - A[2]) - (B[2] - A[2]) * (Cc[0] - A[0]); if (cr < 0) lwIdx.push(vb + fc[0], vb + fc[1], vb + fc[2]); else lwIdx.push(vb + fc[0], vb + fc[2], vb + fc[1]); }
      lwv += all.length;
    } catch (_) { }
  }

  // ---------------- trees in parks / woods (jittered grid, point-in-polygon)
  const trees = new Buf(); const spacing = detail >= 1 ? 11 : 16; const stepU = spacing / mpu; const maxTrees = detail >= 1 ? 1400 : 500; let nt = 0;
  for (const poly of parkPolys) {
    let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9; for (const p of poly[0]) { minx = Math.min(minx, p[0]); miny = Math.min(miny, p[1]); maxx = Math.max(maxx, p[0]); maxy = Math.max(maxy, p[1]); }
    minx = Math.max(0, minx); miny = Math.max(0, miny); maxx = Math.min(ext, maxx); maxy = Math.min(ext, maxy);
    for (let ty = miny; ty < maxy && nt < maxTrees; ty += stepU) for (let tx = minx; tx < maxx && nt < maxTrees; tx += stepU) {
      const hh = hash32(Math.round(tx) * 7919 + Math.round(ty)); const jx = tx + ((hh % 1000) / 1000 - 0.5) * stepU * 0.8, jy = ty + (((hh >>> 10) % 1000) / 1000 - 0.5) * stepU * 0.8;
      if (!pointInPoly(jx, jy, poly)) continue; if (isWaterUV(jx / ext, jy / ext)) continue;
      const q = P(jx, jy, 0); trees.push(q[0], q[1], q[2], 0.7 + ((hh >>> 20) % 100) / 100 * 0.8, (hh >>> 3) % 3); nt++;
    }
  }

  // ---------------- POIs (storefront / interior candidates)
  const pois = []; const PO = lay('poi');
  if (PO) for (const f of PO.features) { if (f.type !== 1) continue; const p = f.geometry[0][0]; if (p[0] < 0 || p[1] < 0 || p[0] >= ext || p[1] >= ext) continue; const q = P(p[0], p[1], 0); pois.push({ x: q[0], y: q[1], z: q[2], cls: f.props.class || '', sub: f.props.subclass || '', name: f.props['name:en'] || f.props.name_en || f.props.name || '' }); if (pois.length > 120) break; }

  // ---------------- water mask (ocean shader) & ground texture outputs
  const groundBmp = gcv.transferToImageBitmap(); const maskBmp = wcv.transferToImageBitmap();
  const corners = [P(0, 0, 0, 0), P(ext, 0, 0, 0), P(ext, ext, 0, 0), P(0, ext, 0, 0)];
  const out = {
    z, x, y, ms: 0, source, region: style.id,
    terrain: { pos: tPos, uv: tUv, idx: tIdx.out(), grid: G },
    ground: groundBmp, waterMask: maskBmp, corners,
    roads: { pos: rPos.out(), uv: rUv.out(), cls: rCls.out(), idx: rIdx.out(), count: roadCount, bridges: bridgeCount, piers: piers.out() },
    buildings: { pos: bPos.out(), nrm: bNrm.out(), fac: bFac.out(), col: bCol.out(), idx: bIdx.out(), count: bCount, parts: partsCount, meta: meta.out() },
    inlandWater: { pos: lwPos.out(), idx: lwIdx.out() },
    trees: trees.out(), vehLines, pois,
    seaWaterPolys: waterPolys.length, inlandWaterPolys: inland.length
  };
  out.ms = Math.round(performance.now() - t0);
  const tr = [groundBmp, maskBmp, out.terrain.pos.buffer, out.terrain.uv.buffer, out.terrain.idx.buffer, out.roads.pos.buffer, out.roads.uv.buffer, out.roads.cls.buffer, out.roads.idx.buffer, out.roads.piers.buffer,
    out.buildings.pos.buffer, out.buildings.nrm.buffer, out.buildings.fac.buffer, out.buildings.col.buffer, out.buildings.idx.buffer, out.buildings.meta.buffer, out.inlandWater.pos.buffer, out.inlandWater.idx.buffer, out.trees.buffer, ...vehLines.map((l) => l.pts.buffer)];
  return { result: out, transfer: tr };
}

// ------------------------------------------------------------------ bathymetry patch (dive seafloor), z<=10 grid
async function bathyPatch(msg) {
  const { frame, halfSize = 4000, n = 96 } = msg; const t0 = performance.now();
  const F = new LocalFrame(frame.lat, frame.lon, 0);
  const z = 10; const samplers = new Map();
  const heights = new Float32Array((n + 1) * (n + 1)); const pos = new Float32Array((n + 1) * (n + 1) * 3);
  let min = 1e9, max = -1e9;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const lx = -halfSize + 2 * halfSize * i / n, lz = -halfSize + 2 * halfSize * j / n; const g = F.localToGeo(lx, 0, lz);
    const nT = Math.pow(2, z); const fx = (g.lon + 180) / 360 * nT; const la = g.lat * Math.PI / 180; const fy = (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * nT;
    const tx = Math.floor(fx), ty = Math.floor(fy); const key = tx + '/' + ty;
    let s = samplers.get(key); if (!s) { s = await demSampler(z, tx, ty, z); samplers.set(key, s); }
    const h = s(fx - tx, fy - ty); const k = j * (n + 1) + i; heights[k] = h; min = Math.min(min, h); max = Math.max(max, h);
    const q = F.geoToLocal(g.lat, g.lon, h); pos[k * 3] = lx; pos[k * 3 + 1] = q[1]; pos[k * 3 + 2] = lz;
  }
  return { result: { heights, pos, n, halfSize, min, max, ms: Math.round(performance.now() - t0) }, transfer: [heights.buffer, pos.buffer] };
}

/** Elevation probe (land+bathymetry) for a list of lat/lon points. */
async function probe(msg) {
  const out = [];
  for (const p of msg.points) {
    const zL = 12; const nT = Math.pow(2, zL); const fx = (p.lon + 180) / 360 * nT; const la = Math.max(-85, Math.min(85, p.lat)) * Math.PI / 180; const fy = (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * nT;
    const tx = Math.floor(fx), ty = Math.floor(fy); const s = await elevSampler(zL, tx, ty, zL); out.push(s(fx - tx, fy - ty));
  }
  return { result: { heights: out }, transfer: [] };
}

/** 177-country index from live OpenMapTiles place features (z3 world tiles). */
async function placesIndex() {
  const t0 = performance.now(); const countries = new Map(); const capitals = new Map(); let tiles = 0;
  const jobs = []; for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) jobs.push([3, x, y]);
  await Promise.all(jobs.map(async ([z, x, y]) => {
    try {
      const t = await getMvt(z, x, y); tiles++; const P = t.layers.place; if (!P) return;
      for (const f of P.features) {
        if (f.type !== 1) continue; const px = f.geometry[0][0][0] / P.extent, py = f.geometry[0][0][1] / P.extent; if (px < 0 || py < 0 || px >= 1 || py >= 1) continue;
        const lon = tileXToLon(x + px, z), lat = tileYToLat(y + py, z); const name = f.props['name:en'] || f.props.name_en || f.props.name;
        if (f.props.class === 'country' && name) countries.set(name, { name, lat, lon, iso: f.props.iso_a2 || null, rank: f.props.rank || 0 });
        if (f.props.class === 'city' && f.props.capital === 2 && name) capitals.set(name, { name, lat, lon });
      }
    } catch (_) { }
  }));
  return { result: { countries: [...countries.values()].sort((a, b) => a.name.localeCompare(b.name)), capitals: [...capitals.values()].sort((a, b) => a.name.localeCompare(b.name)), tiles, ms: Math.round(performance.now() - t0) }, transfer: [] };
}

self.onmessage = async (e) => {
  const m = e.data; const id = m.id;
  try {
    if (m.type === 'init') { Object.assign(CFG, m.cfg || {}); self.postMessage({ id, ok: true, result: { cfg: { useOverture: CFG.useOverture } } }); return; }
    if (m.type === 'stats') { self.postMessage({ id, ok: true, result: { ...STATS, overtureUrl: CFG.overtureUrl, ofmTiles: CFG.ofmTiles } }); return; }
    let r;
    if (m.type === 'globeTile') r = await globeTile(m);
    else if (m.type === 'streetTile') r = await streetTile(m);
    else if (m.type === 'bathyPatch') r = await bathyPatch(m);
    else if (m.type === 'probe') r = await probe(m);
    else if (m.type === 'placesIndex') r = await placesIndex(m);
    else throw new Error('unknown job ' + m.type);
    self.postMessage({ id, ok: true, result: r.result }, r.transfer);
  } catch (err) {
    STATS.lastError = String(err && err.message || err);
    self.postMessage({ id, ok: false, error: STATS.lastError });
  }
};
