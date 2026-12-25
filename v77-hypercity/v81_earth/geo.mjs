// /v77-hypercity/v81_earth/geo.mjs
// PROVADIA v81 — WGS84 geodesy, local ENU tangent frames, Web-Mercator tile math, solar ephemeris and
// regional architecture classification for the Animated Earth Dimension. Pure math (no THREE / DOM) so it runs
// in the main thread, module Workers and Node unit tests. A PROVADIA Production.

export const WGS84_A = 6378137.0;
export const WGS84_F = 1 / 298.257223563;
export const WGS84_B = WGS84_A * (1 - WGS84_F);
export const WGS84_E2 = WGS84_F * (2 - WGS84_F);
export const DEG = Math.PI / 180;
export const MERC_MAX_LAT = 85.0511287798;

export function geodeticToEcef(latDeg, lonDeg, h = 0, out = [0, 0, 0]) {
  const la = latDeg * DEG, lo = lonDeg * DEG; const sl = Math.sin(la), cl = Math.cos(la);
  const N = WGS84_A / Math.sqrt(1 - WGS84_E2 * sl * sl);
  out[0] = (N + h) * cl * Math.cos(lo); out[1] = (N + h) * cl * Math.sin(lo); out[2] = (N * (1 - WGS84_E2) + h) * sl;
  return out;
}
export function ecefToGeodetic(x, y, z) {
  const lon = Math.atan2(y, x); const p = Math.hypot(x, y);
  let lat = Math.atan2(z, p * (1 - WGS84_E2)); let h = 0;
  for (let i = 0; i < 6; i++) {
    const sl = Math.sin(lat); const N = WGS84_A / Math.sqrt(1 - WGS84_E2 * sl * sl);
    h = p / Math.max(1e-9, Math.cos(lat)) - N;
    lat = Math.atan2(z, p * (1 - WGS84_E2 * N / (N + h)));
  }
  return { lat: lat / DEG, lon: lon / DEG, h };
}
/** Geodetic surface normal (unit) at lat/lon. */
export function surfaceNormal(latDeg, lonDeg, out = [0, 0, 0]) {
  const la = latDeg * DEG, lo = lonDeg * DEG; out[0] = Math.cos(la) * Math.cos(lo); out[1] = Math.cos(la) * Math.sin(lo); out[2] = Math.sin(la); return out;
}

/** Local tangent frame. Render convention: x = East, y = Up, z = South (so -z = North), metres. */
export class LocalFrame {
  constructor(latDeg, lonDeg, h = 0) { this.set(latDeg, lonDeg, h); }
  set(latDeg, lonDeg, h = 0) {
    this.lat = latDeg; this.lon = lonDeg; this.h = h;
    this.o = geodeticToEcef(latDeg, lonDeg, h);
    const la = latDeg * DEG, lo = lonDeg * DEG; const sla = Math.sin(la), cla = Math.cos(la), slo = Math.sin(lo), clo = Math.cos(lo);
    this.e = [-slo, clo, 0]; this.n = [-sla * clo, -sla * slo, cla]; this.u = [cla * clo, cla * slo, sla];
    return this;
  }
  /** ECEF -> local render coords [x(E), y(U), z(S)]. */
  toLocal(X, Y, Z, out = [0, 0, 0]) {
    const dx = X - this.o[0], dy = Y - this.o[1], dz = Z - this.o[2];
    out[0] = dx * this.e[0] + dy * this.e[1] + dz * this.e[2];
    out[1] = dx * this.u[0] + dy * this.u[1] + dz * this.u[2];
    out[2] = -(dx * this.n[0] + dy * this.n[1] + dz * this.n[2]);
    return out;
  }
  /** Rotate an ECEF direction into local render axes. */
  dirToLocal(X, Y, Z, out = [0, 0, 0]) {
    out[0] = X * this.e[0] + Y * this.e[1] + Z * this.e[2]; out[1] = X * this.u[0] + Y * this.u[1] + Z * this.u[2]; out[2] = -(X * this.n[0] + Y * this.n[1] + Z * this.n[2]); return out;
  }
  fromLocal(x, y, z, out = [0, 0, 0]) {
    const nS = -z;
    out[0] = this.o[0] + x * this.e[0] + y * this.u[0] + nS * this.n[0];
    out[1] = this.o[1] + x * this.e[1] + y * this.u[1] + nS * this.n[1];
    out[2] = this.o[2] + x * this.e[2] + y * this.u[2] + nS * this.n[2];
    return out;
  }
  geoToLocal(latDeg, lonDeg, h = 0, out = [0, 0, 0]) { const p = geodeticToEcef(latDeg, lonDeg, h); return this.toLocal(p[0], p[1], p[2], out); }
  localToGeo(x, y, z) { const p = this.fromLocal(x, y, z); return ecefToGeodetic(p[0], p[1], p[2]); }
  /** Column-major 4x4 (THREE.Matrix4.elements order) mapping ECEF-offset vectors (relative to `centerEcef`) into this frame. */
  matrixForEcefOrigin(centerEcef, out = new Array(16)) {
    const t = this.toLocal(centerEcef[0], centerEcef[1], centerEcef[2]);
    const e = this.e, u = this.u, n = this.n;
    // rows: local.x = e·v, local.y = u·v, local.z = -n·v
    out[0] = e[0]; out[4] = e[1]; out[8] = e[2]; out[12] = t[0];
    out[1] = u[0]; out[5] = u[1]; out[9] = u[2]; out[13] = t[1];
    out[2] = -n[0]; out[6] = -n[1]; out[10] = -n[2]; out[14] = t[2];
    out[3] = 0; out[7] = 0; out[11] = 0; out[15] = 1;
    return out;
  }
  /** Column-major 4x4 mapping another LocalFrame's render coordinates into this frame. */
  matrixForFrame(other, out = new Array(16)) {
    const t = this.toLocal(other.o[0], other.o[1], other.o[2]);
    const cols = [other.e, other.u, other.n.map((v) => -v)]; // other's local axes x,y,z expressed in ECEF
    for (let c = 0; c < 3; c++) { const v = cols[c]; const l = this.dirToLocal(v[0], v[1], v[2]); out[c * 4] = l[0]; out[c * 4 + 1] = l[1]; out[c * 4 + 2] = l[2]; out[c * 4 + 3] = 0; }
    out[12] = t[0]; out[13] = t[1]; out[14] = t[2]; out[15] = 1;
    return out;
  }
}

// ------------------------------------------------------------------ Web Mercator tiles (XYZ, y down)
export function lonLatToTileF(lon, lat, z) {
  const n = Math.pow(2, z); const la = Math.max(-MERC_MAX_LAT, Math.min(MERC_MAX_LAT, lat)) * DEG;
  return { x: (lon + 180) / 360 * n, y: (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n };
}
export function tileXToLon(x, z) { return x / Math.pow(2, z) * 360 - 180; }
export function tileYToLat(y, z) { const n = Math.PI - 2 * Math.PI * y / Math.pow(2, z); return Math.atan(Math.sinh(n)) / DEG; }
export function tileBounds(z, x, y) { return { west: tileXToLon(x, z), east: tileXToLon(x + 1, z), north: tileYToLat(y, z), south: tileYToLat(y + 1, z) }; }
export function tileKey(z, x, y) { return z + '/' + x + '/' + y; }
/** Ground size (m) of a tile edge at its centre latitude. */
export function tileSizeMeters(z, y) { const lat = tileYToLat(y + 0.5, z); return 2 * Math.PI * WGS84_A * Math.cos(lat * DEG) / Math.pow(2, z); }

// ------------------------------------------------------------------ distances
export function haversineM(lat1, lon1, lat2, lon2) {
  const dla = (lat2 - lat1) * DEG, dlo = (lon2 - lon1) * DEG;
  const a = Math.sin(dla / 2) ** 2 + Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dlo / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(a)));
}

// ------------------------------------------------------------------ solar ephemeris (NOAA low-precision, ~0.01 deg)
/** Unit vector toward the Sun in ECEF for a JS Date (UTC). */
export function sunDirectionEcef(date = new Date()) {
  const jd = date.getTime() / 86400000 + 2440587.5; const n = jd - 2451545.0;
  const L = (280.460 + 0.9856474 * n) % 360; const g = ((357.528 + 0.9856003 * n) % 360) * DEG;
  const lambda = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * DEG; const eps = (23.439 - 0.0000004 * n) * DEG;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)); const dec = Math.asin(Math.sin(eps) * Math.sin(lambda));
  const gmst = ((280.46061837 + 360.98564736629 * n) % 360) * DEG; const ha = ra - gmst; // sun longitude in ECEF = ra - gmst
  return [Math.cos(dec) * Math.cos(ha), Math.cos(dec) * Math.sin(ha), Math.sin(dec)];
}

// ------------------------------------------------------------------ regional PROVADIA architecture palettes
export const REGION_STYLES = Object.freeze({
  EU_STONE: { id: 'EU_STONE', label: 'Western European stone boulevards & plazas', wall: [0.80, 0.72, 0.58], wall2: [0.62, 0.55, 0.45], roof: [0.08, 0.08, 0.09], floorH: 3.6, winW: 1.3, winSpacing: 3.4, arch: 1, glass: 0.15, trim: 1, defaultH: 16 },
  EU_EAST: { id: 'EU_EAST', label: 'Eastern European obsidian-stone boulevards & gold heritage plazas', wall: [0.76, 0.68, 0.54], wall2: [0.10, 0.10, 0.12], roof: [0.05, 0.05, 0.06], floorH: 3.7, winW: 1.35, winSpacing: 3.3, arch: 1, glass: 0.22, trim: 2, defaultH: 18 },
  ASIA_TOWERS: { id: 'ASIA_TOWERS', label: 'Asian towers & harbor districts', wall: [0.05, 0.06, 0.08], wall2: [0.10, 0.12, 0.16], roof: [0.04, 0.04, 0.05], floorH: 3.3, winW: 2.4, winSpacing: 2.8, arch: 0, glass: 0.85, trim: 2, defaultH: 30 },
  NA_SKYLINE: { id: 'NA_SKYLINE', label: 'North American skyline', wall: [0.20, 0.26, 0.33], wall2: [0.06, 0.07, 0.09], roof: [0.05, 0.05, 0.06], floorH: 3.8, winW: 2.0, winSpacing: 2.6, arch: 0, glass: 0.7, trim: 1, defaultH: 22 },
  POLAR: { id: 'POLAR', label: 'Polar ice research outposts', wall: [0.88, 0.90, 0.92], wall2: [0.70, 0.74, 0.78], roof: [0.85, 0.42, 0.10], floorH: 3.2, winW: 0.9, winSpacing: 4.0, arch: 2, glass: 0.1, trim: 1, defaultH: 7 },
  LATAM: { id: 'LATAM', label: 'South & Latin American boulevards & skylines', wall: [0.86, 0.66, 0.48], wall2: [0.72, 0.36, 0.28], roof: [0.42, 0.16, 0.10], floorH: 3.4, winW: 1.2, winSpacing: 3.2, arch: 1, glass: 0.2, trim: 1, defaultH: 14 },
  AFRICA_MIDEAST: { id: 'AFRICA_MIDEAST', label: 'African & Middle-Eastern sandstone & obsidian towers', wall: [0.86, 0.74, 0.55], wall2: [0.74, 0.60, 0.42], roof: [0.70, 0.60, 0.45], floorH: 3.4, winW: 1.0, winSpacing: 3.0, arch: 1, glass: 0.25, trim: 1, defaultH: 14 },
  OCEANIA: { id: 'OCEANIA', label: 'Oceanian harbour modern', wall: [0.78, 0.80, 0.80], wall2: [0.30, 0.38, 0.44], roof: [0.12, 0.13, 0.14], floorH: 3.5, winW: 1.8, winSpacing: 2.9, arch: 0, glass: 0.55, trim: 1, defaultH: 15 }
});
export const REGION_IDS = Object.keys(REGION_STYLES);
export function classifyRegion(lat, lon) {
  if (Math.abs(lat) >= 62) return 'POLAR';
  if (lon >= -170 && lon <= -50 && lat >= 15) return 'NA_SKYLINE';
  if (lon >= -120 && lon <= -30 && lat < 15) return 'LATAM';
  if (lon >= 14 && lon <= 60 && lat >= 35) return 'EU_EAST';
  if (lon >= -25 && lon < 14 && lat >= 35) return 'EU_STONE';
  if (lon >= 60 && lon <= 180 && lat >= -12) return 'ASIA_TOWERS';
  if (lon >= 110 && lat < -12) return 'OCEANIA';
  if (lon >= -20 && lon <= 63 && lat < 42) return 'AFRICA_MIDEAST';
  return 'OCEANIA';
}

// ------------------------------------------------------------------ ocean physics helpers
export const SEAWATER_RHO = 1025; export const G0 = 9.80665; export const ATM_PA = 101325;
export function pressureAtDepth(depthM) { const pa = ATM_PA + SEAWATER_RHO * G0 * Math.max(0, depthM); return { pa, bar: pa / 1e5, mpa: pa / 1e6, atm: pa / ATM_PA }; }
/** Pelagic depth zones used by the dive HUD (oceanographic convention). */
export function depthZone(d) {
  if (d < 200) return { id: 'EPIPELAGIC', label: 'SUNLIT ZONE · REEF & KELP', range: '0–200 m' };
  if (d < 1000) return { id: 'MESOPELAGIC', label: 'TWILIGHT ZONE', range: '200–1,000 m' };
  if (d < 4000) return { id: 'BATHYPELAGIC', label: 'MIDNIGHT ZONE · BIOLUMINESCENCE', range: '1,000–4,000 m' };
  if (d < 6000) return { id: 'ABYSSOPELAGIC', label: 'ABYSSAL ZONE', range: '4,000–6,000 m' };
  return { id: 'HADOPELAGIC', label: 'HADAL TRENCH', range: '6,000–11,000 m' };
}
/** Approximate open-ocean temperature profile (°C) — typical mid-latitude thermocline, labelled as a model in the HUD. */
export function waterTempModelC(d, surfaceC = 18) { if (d <= 50) return surfaceC; if (d < 1000) return 4 + (surfaceC - 4) * Math.exp(-(d - 50) / 260); return Math.max(1.2, 4 - (d - 1000) * 0.00035); }
/** Beer–Lambert transmitted fraction of surface light at depth for pure-water-ish absorption (per channel R,G,B, 1/m). */
export const WATER_SIGMA = Object.freeze([0.45, 0.065, 0.028]);
export function lightFraction(d, sigma = WATER_SIGMA) { return sigma.map((s) => Math.exp(-s * Math.max(0, d))); }

export default { geodeticToEcef, ecefToGeodetic, LocalFrame, lonLatToTileF, tileBounds, tileSizeMeters, sunDirectionEcef, classifyRegion, REGION_STYLES, pressureAtDepth, depthZone };
