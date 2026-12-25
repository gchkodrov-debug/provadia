// PROVADIA v80.0 — Section 5 / 4.6 · Dual-Mode Remodel Studio · SHARED PURE CORE (browser + Node 22, no THREE).
// The SAME file is imported by the browser studio (v80_dual_mode_remodel_studio.mjs) and by the server route
// (src/remodel/v80_remodel_http_routes.mjs on :4578), so the client preview and the server-side USEE-001
// enforcement can never drift:
//   • part catalog with deterministic local AABBs + exact triangle counts (formulas mirror three r187 generators)
//   • RFC 8785 (JCS) canonical JSON + SHA-256 state / delta hashing
//   • op application (add / set / remove / light), state diff, 1 unit = 1.000 m, mm quantisation
//   • USEE-001 parcel envelope: lot, setback, maxHeightM, <= 50,000 tris, 0 overhang (rotated-AABB test)
//   • deterministic natural-language → ops parser (Mode A) with a model-assist hook for unparsed text
//   • GLB (glTF 2.0 binary) static validator: <= 8 MB, <= 50,000 tris, no external URIs / script payloads
// A PROVADIA Production.

export const REMODEL_CORE_VERSION = '80.0.0-remodel-core';
export const MAX_PARCEL_TRIANGLES = 50000;
export const MAX_GLB_BYTES = 8 * 1024 * 1024;
export const MAX_PARTS_PER_PARCEL = 400;
export const HISTORY_LIMIT = 50;
export const CHUNK_SIZE_M = 64;

/* ------------------------------------------------------------------ triangle formulas (three r187) */
// BoxGeometry(1,1,1,1,1,1) = 12 · CylinderGeometry(rt>0, rb>0, h, radial, 1, closed) = 4·radial
// Cone (rt = 0, closed) = 3·radial · Lathe(points n, segments s) = 2·(n-1)·s · Torus(rs, ts) = 2·rs·ts
// Sphere(w, h, theta 0..π/2) = 2·w·h − w (only the top pole row is degenerate-skipped)
export const TRI = Object.freeze({
  box: () => 12,
  cyl: (r) => 4 * r,
  cone: (r) => 3 * r,
  lathe: (n, s) => 2 * (n - 1) * s,
  torus: (rs, ts) => 2 * rs * ts,
  hemi: (w, h) => 2 * w * h - w,
});

// Column lathe profiles (radius, y) — Doric / Ionic / Corinthian / Futuristic. Height 4.0 m.
export const COLUMN_PROFILES = Object.freeze({
  doric: { segments: 16, pts: [[0, 0], [0.42, 0], [0.42, 0.18], [0.34, 0.24], [0.32, 1.6], [0.3, 3.5], [0.36, 3.62], [0.46, 3.78], [0.46, 4.0], [0, 4.0]] },
  ionic: { segments: 20, pts: [[0, 0], [0.44, 0], [0.44, 0.12], [0.38, 0.2], [0.36, 0.3], [0.33, 1.8], [0.31, 3.4], [0.34, 3.5], [0.48, 3.58], [0.52, 3.68], [0.48, 3.78], [0.44, 3.86], [0.46, 4.0], [0, 4.0]] },
  corinthian: { segments: 24, pts: [[0, 0], [0.46, 0], [0.46, 0.1], [0.4, 0.16], [0.42, 0.22], [0.36, 0.3], [0.34, 1.0], [0.33, 2.0], [0.32, 3.0], [0.31, 3.2], [0.34, 3.28], [0.38, 3.4], [0.44, 3.52], [0.5, 3.64], [0.55, 3.76], [0.56, 3.84], [0.52, 3.9], [0.55, 3.95], [0.55, 4.0], [0, 4.0]] },
  futuristic: { segments: 6, pts: [[0, 0], [0.5, 0], [0.5, 0.1], [0.26, 0.4], [0.22, 2.0], [0.26, 3.4], [0.36, 3.6], [0.5, 3.7], [0.56, 3.9], [0.4, 3.96], [0.4, 4.0], [0, 4.0]] },
});

const colTris = (k) => TRI.lathe(COLUMN_PROFILES[k].pts.length, COLUMN_PROFILES[k].segments);
const colR = (k) => Math.max(...COLUMN_PROFILES[k].pts.map((p) => p[0]));

// Part catalog: local AABB (origin = bottom-centre, so FLOOR snap is y = 0), triangle count, default material.
export const PARTS = Object.freeze({
  wall:              { label: 'Wall 4 × 3 m', cat: 'ARCH', min: [-2, 0, -0.1], max: [2, 3, 0.1], tris: TRI.box(), mat: 'travertine', wallMount: false },
  window_mullion:    { label: 'Mullioned glass window', cat: 'ARCH', min: [-1, 0, -0.075], max: [1, 2, 0.075], tris: 7 * TRI.box(), mat: 'sapphireGlass', wallMount: true },
  balcony:           { label: 'Panoramic balcony', cat: 'ARCH', min: [-2, 0, -0.8], max: [2, 1.1, 0.8], tris: 4 * TRI.box(), mat: 'calacattaMarble', wallMount: true },
  stair_spiral:      { label: 'Spiral staircase', cat: 'ARCH', min: [-1.5, 0, -1.5], max: [1.5, 3.2, 1.5], tris: 16 * TRI.box() + TRI.cyl(16), mat: 'brushedGold' },
  stair_grand:       { label: 'Grand staircase', cat: 'ARCH', min: [-1.5, 0, -2.8], max: [1.5, 2.8, 2.8], tris: 14 * TRI.box(), mat: 'calacattaMarble' },
  dome_skylight:     { label: 'Skylight dome', cat: 'ARCH', min: [-2, 0, -2], max: [2, 2, 2], tris: TRI.hemi(24, 12), mat: 'sapphireGlass' },
  arch:              { label: 'Arch', cat: 'ARCH', min: [-1.7, 0, -0.2], max: [1.7, 4.7, 0.2], tris: TRI.torus(8, 16) + 2 * TRI.box(), mat: 'carvedSandstone' },
  column_doric:      { label: 'Doric column', cat: 'ARCH', min: [-colR('doric'), 0, -colR('doric')], max: [colR('doric'), 4, colR('doric')], tris: colTris('doric'), mat: 'travertine' },
  column_ionic:      { label: 'Ionic column', cat: 'ARCH', min: [-colR('ionic'), 0, -colR('ionic')], max: [colR('ionic'), 4, colR('ionic')], tris: colTris('ionic'), mat: 'calacattaMarble' },
  column_corinthian: { label: 'Corinthian column', cat: 'ARCH', min: [-colR('corinthian'), 0, -colR('corinthian')], max: [colR('corinthian'), 4, colR('corinthian')], tris: colTris('corinthian'), mat: 'calacattaMarble' },
  column_futuristic: { label: 'Futuristic column', cat: 'ARCH', min: [-colR('futuristic'), 0, -colR('futuristic')], max: [colR('futuristic'), 4, colR('futuristic')], tris: colTris('futuristic'), mat: 'brushedTitanium' },
  door_kinetic:      { label: 'Kinetic hidden door (MECH-05)', cat: 'ARCH', min: [-1, 0, -0.15], max: [1, 2.4, 0.15], tris: 3 * TRI.box(), mat: 'brushedGold', wallMount: true },
  floor_glass_gears: { label: 'Sunken glass floor over golden gears', cat: 'ARCH', min: [-2, 0, -2], max: [2, 0.68, 2], tris: TRI.box() + 3 * TRI.cyl(24), mat: 'sapphireGlass' },
  terrace:           { label: 'Ocean-view terrace', cat: 'ARCH', min: [-3, 0, -1.5], max: [3, 1.25, 1.5], tris: 4 * TRI.box(), mat: 'travertine' },
  hull_section:      { label: 'Hull section (SW-336)', cat: 'VEHICLE', min: [-1.5, 0, -4], max: [1.5, 3, 4], tris: TRI.cyl(24), mat: 'titaniumObsidianHull' },
  wing:              { label: 'Aircraft wing', cat: 'VEHICLE', min: [-6, 0, -1], max: [6, 0.3, 1], tris: TRI.box(), mat: 'brushedTitanium' },
  fuselage:          { label: 'Fuselage', cat: 'VEHICLE', min: [-1.2, 0, -7], max: [1.2, 2.4, 7], tris: TRI.cyl(20) + 2 * TRI.cone(20), mat: 'lacquer' },
  car_panel:         { label: 'Hypercar body panel', cat: 'VEHICLE', min: [-1, 0, -2.25], max: [1, 0.6, 2.25], tris: TRI.box(), mat: 'lacquer' },
  orbital_ring:      { label: 'Orbital habitation ring', cat: 'VEHICLE', min: [-8.8, 0, -8.8], max: [8.8, 1.6, 8.8], tris: TRI.torus(12, 64), mat: 'brushedTitanium' },
  glb_import:        { label: 'Imported .glb', cat: 'IMPORT', min: [-0.5, 0, -0.5], max: [0.5, 1, 0.5], tris: 0, mat: null },
});

export const MATERIALS_12 = Object.freeze(['polishedGold', 'brushedGold', 'calacattaMarble', 'obsidianMarble', 'travertine', 'carvedSandstone', 'titaniumObsidianHull', 'sapphireGlass', 'lacquer', 'wetMosaic', 'walnut', 'brushedTitanium']);

/* ------------------------------------------------------------------ parcels (USEE-001 envelopes, parcel-local) */
// Lots are axis-aligned rectangles centred on the parcel origin; every part is validated in parcel-local metres.
// shared:true  → unique parcel in the shared world (published deltas stream to nearby clients by chunk)
// shared:false → instanced per owner (WA13 homes, personal vehicle/ship/orbital design bays) → visible via ?tour=
export const PLOT_GRID = Object.freeze({ rows: 3, cols: 4, lot: 24, street: 8, x0: 216, z0: -16, setbackM: 1.5, maxHeightM: 36 });

export function listStaticParcels() {
  const out = [];
  for (let r = 0; r < PLOT_GRID.rows; r++) {
    for (let c = 0; c < PLOT_GRID.cols; c++) {
      out.push({
        parcelId: `USEE-PLOT-R${r + 1}C${c + 1}`, kind: 'STUDIO_PLOT', shared: true, claim: 'TOFU_FREE_STUDIO_LEASE',
        title: `Student & Citizen Studio Plot R${r + 1}·C${c + 1}`,
        origin: [PLOT_GRID.x0 + c * (PLOT_GRID.lot + PLOT_GRID.street), 0, PLOT_GRID.z0 + r * (PLOT_GRID.lot + PLOT_GRID.street)],
        halfW: PLOT_GRID.lot / 2, halfD: PLOT_GRID.lot / 2, setbackM: PLOT_GRID.setbackM, maxHeightM: PLOT_GRID.maxHeightM,
      });
    }
  }
  out.push(
    { parcelId: 'WA13-FREE-HOME-01', kind: 'WA13_HOME', shared: false, claim: 'WA13_FREE_DEED', title: 'Free WA13 Home #1 · F4 Villa', origin: [24, 32, -240], halfW: 11, halfD: 11, setbackM: 0.5, maxHeightM: 5.5 },
    { parcelId: 'WA13-FREE-HOME-02', kind: 'WA13_HOME', shared: false, claim: 'WA13_FREE_DEED', title: 'Free WA13 Home #2 · Waterfall Suite', origin: [-818, 22, 0], halfW: 11, halfD: 11, setbackM: 0.5, maxHeightM: 5.5 },
    { parcelId: 'BAY-YACHT', kind: 'HARBOR_BAY', shared: false, claim: 'PERSONAL_DESIGN_BAY', title: 'Harbor Drydock Design Bay (SW-336)', origin: null, halfW: 7, halfD: 24, setbackM: 0, maxHeightM: 18 },
    { parcelId: 'BAY-AIRCRAFT', kind: 'HANGAR_BAY', shared: false, claim: 'PERSONAL_DESIGN_BAY', title: 'Hangar Design Bay (aircraft / eVTOL)', origin: null, halfW: 20, halfD: 20, setbackM: 0, maxHeightM: 14 },
    { parcelId: 'BAY-HYPERCAR', kind: 'GARAGE_BAY', shared: false, claim: 'PERSONAL_DESIGN_BAY', title: 'Hypercar Garage Design Bay', origin: null, halfW: 3.5, halfD: 6, setbackM: 0, maxHeightM: 2.5 },
    { parcelId: 'BAY-ORBITAL', kind: 'ORBITAL_BAY', shared: false, claim: 'PERSONAL_DESIGN_BAY', title: 'Orbital Dock Design Bay', origin: null, halfW: 30, halfD: 30, setbackM: 0, maxHeightM: 30 },
  );
  return out;
}

export function getParcelSpec(parcelId) {
  const id = String(parcelId || '');
  const s = listStaticParcels().find((p) => p.parcelId === id);
  if (s) return s;
  if (/^WA26-[A-Z0-9_]+-(SHOP-F\d|APT-F\d|PENTHOUSE-F\d)$/.test(id)) {
    return { parcelId: id, kind: 'WA26_DEED', shared: true, claim: 'WA26_ACTIVE_DEED', title: id, origin: null, halfW: 10, halfD: 10, setbackM: 1, maxHeightM: 5.5 };
  }
  return null;
}

export function chunkOf(x, z) { return [Math.floor(Number(x) / CHUNK_SIZE_M), Math.floor(Number(z) / CHUNK_SIZE_M)]; }

/* ------------------------------------------------------------------ RFC 8785 canonical JSON + hashing */
export function canonicalize(v) {
  if (v === null || typeof v === 'boolean') return JSON.stringify(v);
  if (typeof v === 'number') { if (!Number.isFinite(v)) throw new Error('JCS_NON_FINITE_NUMBER'); return JSON.stringify(Object.is(v, -0) ? 0 : v); }
  if (typeof v === 'string') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map((x) => (x === undefined ? 'null' : canonicalize(x))).join(',') + ']';
  if (typeof v === 'object') {
    // JCS: keys sorted by UTF-16 code units (default JS sort), undefined members dropped.
    const keys = Object.keys(v).filter((k) => v[k] !== undefined).sort();
    return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonicalize(v[k])).join(',') + '}';
  }
  throw new Error('JCS_UNSUPPORTED_TYPE:' + typeof v);
}

export async function sha256Hex(text) {
  const bytes = typeof text === 'string' ? new TextEncoder().encode(text) : text;
  const d = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

/* ------------------------------------------------------------------ state + ops */
const q3 = (v) => Math.round(Number(v) * 1000) / 1000;   // 1 unit = 1.000 m → mm precision
const q4 = (v) => Math.round(Number(v) * 10000) / 10000; // radians
const vec = (a, f, d) => (Array.isArray(a) && a.length === 3 && a.every((x) => Number.isFinite(Number(x))) ? a.map((x) => f(x) + 0) : d.slice());

export function emptyState(parcelId) {
  return { schema: 'PROVADIA_V80_REMODEL_STATE', parcelId: String(parcelId), parts: [], kelvin: 4000, nextId: 1 };
}

export function normalizePart(p) {
  const out = { id: String(p.id), part: String(p.part), pos: vec(p.pos, q3, [0, 0, 0]), rot: vec(p.rot, q4, [0, 0, 0]), scl: vec(p.scl, q3, [1, 1, 1]), mat: p.mat == null ? null : String(p.mat) };
  if (p.part === 'glb_import') { out.asset = p.asset ? { sha256: String(p.asset.sha256 || ''), tris: Math.max(0, Math.floor(Number(p.asset.tris) || 0)), min: vec(p.asset.min, q3, [-0.5, 0, -0.5]), max: vec(p.asset.max, q3, [0.5, 1, 0.5]), name: String(p.asset.name || 'import.glb').slice(0, 80) } : null; }
  return out;
}

export function applyOps(state, ops) {
  const s = JSON.parse(JSON.stringify(state));
  const errors = [];
  for (const [i, o] of (Array.isArray(ops) ? ops : []).entries()) {
    if (!o || typeof o !== 'object') { errors.push({ i, code: 'OP_INVALID' }); continue; }
    if (o.op === 'add') {
      if (!PARTS[o.part]) { errors.push({ i, code: 'UNKNOWN_PART', part: o.part }); continue; }
      const id = o.id ? String(o.id) : `p${s.nextId}`;
      if (s.parts.some((p) => p.id === id)) { errors.push({ i, code: 'DUPLICATE_ID', id }); continue; }
      if (o.mat != null && !MATERIALS_12.includes(o.mat)) { errors.push({ i, code: 'UNKNOWN_MATERIAL', mat: o.mat }); continue; }
      s.parts.push(normalizePart({ ...o, id, mat: o.mat === undefined ? PARTS[o.part].mat : o.mat }));
      const n = Number(String(id).replace(/^p/, ''));
      if (Number.isInteger(n) && n >= s.nextId) s.nextId = n + 1;
    } else if (o.op === 'set') {
      const p = s.parts.find((x) => x.id === String(o.id));
      if (!p) { errors.push({ i, code: 'NO_SUCH_PART', id: o.id }); continue; }
      if (o.mat !== undefined && o.mat != null && !MATERIALS_12.includes(o.mat)) { errors.push({ i, code: 'UNKNOWN_MATERIAL', mat: o.mat }); continue; }
      Object.assign(p, normalizePart({ ...p, ...['pos', 'rot', 'scl', 'mat'].reduce((a, k) => (o[k] !== undefined ? { ...a, [k]: o[k] } : a), {}) }));
    } else if (o.op === 'remove') {
      const k = s.parts.findIndex((x) => x.id === String(o.id));
      if (k < 0) { errors.push({ i, code: 'NO_SUCH_PART', id: o.id }); continue; }
      s.parts.splice(k, 1);
    } else if (o.op === 'light') {
      const kv = Math.round(Number(o.kelvin));
      if (!(kv >= 1800 && kv <= 12000)) { errors.push({ i, code: 'KELVIN_OUT_OF_RANGE' }); continue; }
      s.kelvin = kv;
    } else errors.push({ i, code: 'UNKNOWN_OP', op: o.op });
  }
  if (s.parts.length > MAX_PARTS_PER_PARCEL) errors.push({ code: 'TOO_MANY_PARTS', count: s.parts.length });
  return { state: s, errors };
}

// Minimal diff that transforms a → b (used for the server delta and the AI "undoable diff" preview).
export function diffStates(a, b) {
  const ops = [];
  const A = new Map(a.parts.map((p) => [p.id, p]));
  const B = new Map(b.parts.map((p) => [p.id, p]));
  for (const p of a.parts) if (!B.has(p.id)) ops.push({ op: 'remove', id: p.id });
  for (const p of b.parts) {
    const o = A.get(p.id);
    if (!o) ops.push({ op: 'add', ...p });
    else if (canonicalize(o) !== canonicalize(p)) ops.push({ op: 'set', id: p.id, pos: p.pos, rot: p.rot, scl: p.scl, mat: p.mat });
  }
  if (a.kelvin !== b.kelvin) ops.push({ op: 'light', kelvin: b.kelvin });
  return ops;
}

export function partTriangles(p) { return p.part === 'glb_import' ? (p.asset ? p.asset.tris : 0) : (PARTS[p.part] ? PARTS[p.part].tris : 0); }

// World-axis AABB of a part in parcel-local metres (Euler XYZ like THREE.Object3D, scale applied first).
export function partAabb(p) {
  const def = PARTS[p.part];
  const mn = p.part === 'glb_import' && p.asset ? p.asset.min : def.min;
  const mx = p.part === 'glb_import' && p.asset ? p.asset.max : def.max;
  const [sx, sy, sz] = p.scl;
  const [ax, ay, az] = p.rot;
  const c1 = Math.cos(ax), s1 = Math.sin(ax), c2 = Math.cos(ay), s2 = Math.sin(ay), c3 = Math.cos(az), s3 = Math.sin(az);
  // THREE Matrix4.makeRotationFromEuler, order 'XYZ'
  const m = [
    [c2 * c3, -c2 * s3, s2],
    [c1 * s3 + s1 * s2 * c3, c1 * c3 - s1 * s2 * s3, -s1 * c2],
    [s1 * s3 - c1 * s2 * c3, s1 * c3 + c1 * s2 * s3, c1 * c2],
  ];
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < 8; i++) {
    const v = [(i & 1 ? mx[0] : mn[0]) * sx, (i & 2 ? mx[1] : mn[1]) * sy, (i & 4 ? mx[2] : mn[2]) * sz];
    for (let r = 0; r < 3; r++) {
      const w = m[r][0] * v[0] + m[r][1] * v[1] + m[r][2] * v[2] + p.pos[r];
      if (w < lo[r]) lo[r] = w; if (w > hi[r]) hi[r] = w;
    }
  }
  return { min: lo, max: hi };
}

// USEE-001 envelope firewall. Returns every violation (empty list ⇒ valid).
export function validateEnvelope(state, parcel) {
  const v = [];
  const EPS = 1e-6;
  let triangles = 0, maxY = 0;
  if (!parcel) return { ok: false, violations: [{ code: 'UNKNOWN_PARCEL' }], triangles: 0, maxY: 0 };
  const inX = parcel.halfW - parcel.setbackM, inZ = parcel.halfD - parcel.setbackM;
  for (const p of state.parts) {
    if (!PARTS[p.part]) { v.push({ code: 'UNKNOWN_PART', id: p.id }); continue; }
    if (p.scl.some((s) => !(s > 0.01 && s <= 20))) v.push({ code: 'SCALE_OUT_OF_RANGE', id: p.id });
    if (p.part === 'glb_import' && (!p.asset || !/^[0-9a-f]{64}$/.test(p.asset.sha256))) v.push({ code: 'GLB_ASSET_MISSING', id: p.id });
    triangles += partTriangles(p);
    const bb = partAabb(p);
    maxY = Math.max(maxY, bb.max[1]);
    if (bb.min[0] < -parcel.halfW - EPS || bb.max[0] > parcel.halfW + EPS || bb.min[2] < -parcel.halfD - EPS || bb.max[2] > parcel.halfD + EPS) {
      v.push({ code: 'OVERHANG_BEYOND_LOT', id: p.id, aabb: bb });
    } else if (bb.min[0] < -inX - EPS || bb.max[0] > inX + EPS || bb.min[2] < -inZ - EPS || bb.max[2] > inZ + EPS) {
      v.push({ code: 'SETBACK_VIOLATION', id: p.id, setbackM: parcel.setbackM });
    }
    if (bb.min[1] < -EPS) v.push({ code: 'BELOW_GRADE', id: p.id });
    if (bb.max[1] > parcel.maxHeightM + EPS) v.push({ code: 'MAX_HEIGHT_EXCEEDED', id: p.id, topM: Number(bb.max[1].toFixed(3)), maxHeightM: parcel.maxHeightM });
  }
  if (triangles > MAX_PARCEL_TRIANGLES) v.push({ code: 'TRIANGLE_BUDGET_EXCEEDED', triangles, max: MAX_PARCEL_TRIANGLES });
  if (state.parts.length > MAX_PARTS_PER_PARCEL) v.push({ code: 'TOO_MANY_PARTS' });
  return { ok: v.length === 0, violations: v, triangles, maxY: Number(maxY.toFixed(3)) };
}

// Delta = canonical {base hash, ops, result hash}; the server signs sha256(canonical(delta)).
export async function buildDelta(baseState, newState) {
  const baseStateHash = await sha256Hex(canonicalize(baseState));
  const resultStateHash = await sha256Hex(canonicalize(newState));
  const delta = { schema: 'PROVADIA_V80_REMODEL_DELTA', parcelId: newState.parcelId, baseStateHash, ops: diffStates(baseState, newState), resultStateHash };
  return { delta, canonical: canonicalize(delta), deltaHash: await sha256Hex(canonicalize(delta)) };
}

/* ------------------------------------------------------------------ Mode A: deterministic NL → ops */
const NUM = { one: 1, a: 1, an: 1, single: 1, two: 2, pair: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
const MAT_WORDS = [
  [/obsidian\s+marble|black\s+marble|smoked\s+obsidian|obsidian/, 'obsidianMarble'], [/calacatta|marble/, 'calacattaMarble'],
  [/polished\s+gold|24k|gold(en)?/, 'polishedGold'], [/brushed\s+gold|varna/, 'brushedGold'], [/sapphire|glass/, 'sapphireGlass'],
  [/walnut|wood(en)?/, 'walnut'], [/titanium\s+hull|hull\s+steel/, 'titaniumObsidianHull'], [/titanium|steel|metal/, 'brushedTitanium'],
  [/travertine|limestone/, 'travertine'], [/sandstone/, 'carvedSandstone'], [/lacquer|paint(ed)?|glossy/, 'lacquer'], [/mosaic|tile/, 'wetMosaic'],
];
const PART_RULES = [
  [/corinthian.*\b(columns?|pillars?)/, 'column_corinthian'], [/ionic.*\b(columns?|pillars?)/, 'column_ionic'], [/doric.*\b(columns?|pillars?)/, 'column_doric'],
  [/(futuristic|hex(agonal)?|sci-?fi).*\b(columns?|pillars?)/, 'column_futuristic'], [/columns?|pillars?/, 'column_doric'],
  [/(sunken\s+)?glass\s+floor|floor\s+over\s+(golden\s+)?gears|gear\s+floor/, 'floor_glass_gears'],
  [/terrace/, 'terrace'], [/spiral\s+stair(case)?s?/, 'stair_spiral'], [/(grand\s+)?stair(case)?s?/, 'stair_grand'],
  [/(skylight\s+)?domes?|skylights?/, 'dome_skylight'], [/arch(es|way)?\b/, 'arch'], [/balcon(y|ies)/, 'balcony'],
  [/(mullion(ed)?\s+)?windows?/, 'window_mullion'], [/(secret|hidden|kinetic)\s+(door|chamber)s?|mech-?0?5/, 'door_kinetic'],
  [/walls?/, 'wall'], [/hull(\s+sections?)?/, 'hull_section'], [/wings?/, 'wing'], [/fuselages?/, 'fuselage'],
  [/(hypercar|car|body)\s+panels?/, 'car_panel'], [/(orbital|habitation)\s+rings?|space\s*station\s+ring/, 'orbital_ring'],
];

function placeFor(part, k, n, parcel, existing) {
  const inX = parcel.halfW - parcel.setbackM, inZ = parcel.halfD - parcel.setbackM;
  const d = PARTS[part];
  const hw = Math.max(-d.min[0], d.max[0]), hd = Math.max(-d.min[2], d.max[2]);
  const same = existing.filter((p) => p.part === part).length;
  const clampX = (x) => Math.max(-inX + hw, Math.min(inX - hw, x));
  const clampZ = (z) => Math.max(-inZ + hd, Math.min(inZ - hd, z));
  if (part.startsWith('column_')) { // colonnade along the front (+z), evenly spaced, rows step back if repeated
    const span = Math.min(2 * (inX - hw), 2.5 * Math.max(1, n - 1));
    const x = n === 1 ? 0 : -span / 2 + (span * k) / (n - 1);
    return [clampX(x), 0, clampZ(inZ - hd - 0.2 - 2.2 * Math.floor(same / Math.max(1, n)))];
  }
  if (part === 'terrace') return [0, 0, clampZ(inZ - hd)];
  if (part === 'balcony') return [clampX(-inX / 2 + k * 4.5), Math.min(3, Math.max(0, parcel.maxHeightM - 1.2)), clampZ(inZ - hd)];
  if (part === 'floor_glass_gears') return [clampX(k * 4.2 - (n - 1) * 2.1), 0, 0];
  if (part === 'dome_skylight') return [clampX(k * 4.5 - (n - 1) * 2.25), Math.max(0, Math.min(parcel.maxHeightM - 2, 3.2)), 0];
  if (part === 'wall') { const z = -inZ + hd + 0.01; return [clampX(-inX + hw + (same + k) * 4.0), 0, clampZ(z)]; }
  if (part === 'window_mullion' || part === 'door_kinetic') return [clampX(-inX + hw + 0.5 + (same + k) * 2.4), part === 'door_kinetic' ? 0 : 0.9, clampZ(-inZ + 0.35)];
  if (part === 'arch') return [clampX(k * 4 - (n - 1) * 2), 0, clampZ(inZ / 2)];
  if (part === 'stair_spiral' || part === 'stair_grand') return [clampX(inX - hw - 0.2), 0, clampZ(-inZ / 2)];
  return [clampX(k * (2 * hw + 0.5) - ((n - 1) * (2 * hw + 0.5)) / 2), 0, clampZ(same * 0.5)];
}

// Returns { ops, clauses:[{text, rule, ops}], unparsed:[text] } — pure & deterministic.
export function parseRemodelCommand(text, state, parcel) {
  const src = String(text || '').toLowerCase().replace(/[“”"]/g, '').slice(0, 600);
  const clauses = src.split(/\s*(?:,|;|\.|\band then\b|\bthen\b|\bplus\b|\band\b|\bwith\b)\s*/).map((s) => s.trim()).filter(Boolean);
  let work = JSON.parse(JSON.stringify(state));
  const all = [], out = [], unparsed = [];
  for (const c of clauses) {
    let ops = [], rule = null;
    const km = c.match(/(\d{4,5})\s*k\b|(\d{4,5})\s*kelvin|\b(warm(er)?|cozy|candle)\b|\b(cool(er)?|daylight|cold)\b/);
    const matHit = MAT_WORDS.find(([re]) => re.test(c));
    const partHit = PART_RULES.find(([re]) => re.test(c));
    if (/^(clear|reset|remove)\s+(all|everything)$/.test(c)) {
      rule = 'CLEAR_ALL'; ops = work.parts.map((p) => ({ op: 'remove', id: p.id }));
    } else if (/^(undo\s+)?(remove|delete)\s+(the\s+)?last/.test(c)) {
      rule = 'REMOVE_LAST'; if (work.parts.length) ops = [{ op: 'remove', id: work.parts[work.parts.length - 1].id }];
    } else if (/^(remove|delete)\b/.test(c) && partHit) {
      rule = 'REMOVE_TYPE'; ops = work.parts.filter((p) => p.part === partHit[1]).map((p) => ({ op: 'remove', id: p.id }));
    } else if (/^(make|paint|set|turn|change|finish|clad)\b/.test(c) && matHit && partHit && !/\b(add|build|place|put)\b/.test(c)) {
      rule = 'SET_MATERIAL'; ops = work.parts.filter((p) => p.part === partHit[1] || (partHit[1] === 'column_doric' && p.part.startsWith('column_'))).map((p) => ({ op: 'set', id: p.id, mat: matHit[1] }));
    } else if (km && !partHit) {
      rule = 'LIGHT_KELVIN';
      const kv = km[1] || km[2] ? Number(km[1] || km[2]) : (km[3] ? 2700 : 6500);
      ops = [{ op: 'light', kelvin: Math.max(1800, Math.min(12000, kv)) }];
    } else if (partHit) {
      rule = 'ADD_PART:' + partHit[1];
      const nm = c.match(/\b(\d{1,2})\b/) || c.match(new RegExp('\\b(' + Object.keys(NUM).join('|') + ')\\b'));
      let n = nm ? (NUM[nm[1]] || Number(nm[1])) : (/s\b/.test(c.match(partHit[0])?.[0] || '') ? 2 : 1);
      n = Math.max(1, Math.min(12, n));
      const mat = matHit ? matHit[1] : PARTS[partHit[1]].mat;
      for (let k = 0; k < n; k++) {
        const id = `p${work.nextId + k}`;
        ops.push({ op: 'add', id, part: partHit[1], pos: placeFor(partHit[1], k, n, parcel, work.parts), rot: [0, 0, 0], scl: [1, 1, 1], mat });
      }
    }
    if (rule && ops.length) {
      const r = applyOps(work, ops);
      work = r.state;
      all.push(...ops);
      out.push({ text: c, rule, ops: ops.length, errors: r.errors });
    } else if (!rule && /^(please\s+)?(re(model|build|design|do)|renovate|customi[sz]e|upgrade)\s+(my|the|our)\b[\w\s-]*$/.test(c)) out.push({ text: c, rule: 'CONTEXT_ONLY', ops: 0 });
    else if (!rule) unparsed.push(c);
    else out.push({ text: c, rule, ops: 0 });
  }
  return { ops: all, clauses: out, unparsed, resultState: work };
}

/* ------------------------------------------------------------------ GLB validator (Layer-B gatekeeper) */
const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
export function validateGlb(input) {
  const u8 = input instanceof Uint8Array ? input : new Uint8Array(input);
  const errors = [];
  const res = { ok: false, bytes: u8.byteLength, triangles: 0, meshes: 0, primitives: 0, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity], errors };
  if (u8.byteLength > MAX_GLB_BYTES) errors.push('GLB_TOO_LARGE');
  if (u8.byteLength < 20) { errors.push('GLB_TRUNCATED'); return res; }
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  if (dv.getUint32(0, true) !== 0x46546c67) { errors.push('GLB_BAD_MAGIC'); return res; }
  if (dv.getUint32(4, true) !== 2) errors.push('GLB_NOT_VERSION_2');
  if (dv.getUint32(8, true) !== u8.byteLength) errors.push('GLB_LENGTH_MISMATCH');
  const jsonLen = dv.getUint32(12, true);
  if (dv.getUint32(16, true) !== 0x4e4f534a || 20 + jsonLen > u8.byteLength) { errors.push('GLB_NO_JSON_CHUNK'); return res; }
  const jsonText = new TextDecoder().decode(u8.subarray(20, 20 + jsonLen));
  if (/<\s*script|javascript:|\beval\s*\(|data:text\/html|\.(js|mjs|html?|wasm)["']/i.test(jsonText)) errors.push('GLB_SCRIPT_PAYLOAD_FORBIDDEN');
  let g;
  try { g = JSON.parse(jsonText); } catch { errors.push('GLB_JSON_INVALID'); return res; }
  for (const b of g.buffers || []) if (b.uri !== undefined) errors.push('GLB_EXTERNAL_BUFFER_URI_FORBIDDEN');
  for (const im of g.images || []) if (im.uri !== undefined && !/^data:image\/(png|jpeg|webp);base64,/.test(im.uri)) errors.push('GLB_EXTERNAL_IMAGE_URI_FORBIDDEN');
  const acc = g.accessors || [];
  for (const m of g.meshes || []) {
    res.meshes++;
    for (const p of m.primitives || []) {
      res.primitives++;
      const mode = p.mode === undefined ? 4 : p.mode;
      const pos = acc[p.attributes && p.attributes.POSITION];
      const count = p.indices !== undefined ? (acc[p.indices] || {}).count || 0 : (pos || {}).count || 0;
      if (mode === 4) res.triangles += Math.floor(count / 3);
      else if (mode === 5 || mode === 6) res.triangles += Math.max(0, count - 2);
      if (pos && Array.isArray(pos.min) && Array.isArray(pos.max) && COMPONENTS[pos.type] === 3) {
        for (let k = 0; k < 3; k++) { res.min[k] = Math.min(res.min[k], pos.min[k]); res.max[k] = Math.max(res.max[k], pos.max[k]); }
      }
    }
  }
  if (!res.primitives) errors.push('GLB_NO_GEOMETRY');
  if (res.triangles > MAX_PARCEL_TRIANGLES) errors.push('GLB_TRIANGLE_BUDGET_EXCEEDED');
  if (!Number.isFinite(res.min[0])) { res.min = [-0.5, 0, -0.5]; res.max = [0.5, 1, 0.5]; }
  res.ok = errors.length === 0;
  return res;
}

/* ------------------------------------------------------------------ shared 50-step undo/redo (manual + AI handoff) */
// One history for both modes: every entry stores before/after snapshots + its source ('MANUAL' | 'AI') and the
// minimal diff, so an AI edit is always shown and undoable exactly like a manual gizmo drag.
export class RemodelHistory {
  constructor(limit = HISTORY_LIMIT) { this.limit = limit; this.undoStack = []; this.redoStack = []; }
  push(label, source, before, after) {
    const entry = { label: String(label), source: source === 'AI' ? 'AI' : 'MANUAL', before: JSON.parse(JSON.stringify(before)), after: JSON.parse(JSON.stringify(after)), diff: diffStates(before, after) };
    this.undoStack.push(entry);
    if (this.undoStack.length > this.limit) this.undoStack.shift();
    this.redoStack.length = 0;
    return entry;
  }
  undo() { const e = this.undoStack.pop(); if (!e) return null; this.redoStack.push(e); return JSON.parse(JSON.stringify(e.before)); }
  redo() { const e = this.redoStack.pop(); if (!e) return null; this.undoStack.push(e); return JSON.parse(JSON.stringify(e.after)); }
  get canUndo() { return this.undoStack.length > 0; }
  get canRedo() { return this.redoStack.length > 0; }
  list() { return this.undoStack.map((e) => ({ label: e.label, source: e.source, ops: e.diff.length })); }
}

export default { REMODEL_CORE_VERSION, RemodelHistory, PARTS, MATERIALS_12, listStaticParcels, getParcelSpec, canonicalize, sha256Hex, applyOps, diffStates, validateEnvelope, buildDelta, parseRemodelCommand, validateGlb };
