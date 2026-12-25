// PROVADIA v80 — dependency-free procedural mesh + binary glTF 2.0 (GLB) toolkit.
// Parametric surfaces (loft / lathe / sweep / superellipsoid / airfoil) with analytic-by-finite-difference
// smooth normals, per-triangle material classification, mesh instancing, embedded PNG textures,
// KHR_materials_clearcoat / transmission / ior / emissive_strength.  A PROVADIA Production.
import zlib from 'node:zlib';

// ------------------------------------------------------------------ vector helpers
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const sgnPow = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);

// Monotone cubic Hermite (Fritsch–Carlson) profile through [t, value] keys — no overshoot, smooth bodies.
export function profile(keys) {
  const k = keys.slice().sort((a, b) => a[0] - b[0]);
  const n = k.length;
  const xs = k.map((p) => p[0]); const ys = k.map((p) => p[1]);
  const d = []; const m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i]; const b = m[i + 1] / d[i]; const s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i]; const t = (x - xs[i]) / h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

export function linspace(a, b, n) { const out = []; for (let i = 0; i < n; i++) out.push(a + (b - a) * (n === 1 ? 0 : i / (n - 1))); return out; }
export function samples(a, b, n, breaks = []) {
  const s = new Set(linspace(a, b, n).map((x) => +x.toFixed(6)));
  for (const x of breaks) if (x > Math.min(a, b) && x < Math.max(a, b)) s.add(+x.toFixed(6));
  return [...s].sort((x, y) => x - y);
}

// ------------------------------------------------------------------ 3x4 affine matrices
export const M = {
  I: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
  T: (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z],
  S: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0],
  Rx: (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; },
  Ry: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; },
  Rz: (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; },
  mul(a, b) { // a*b
    const r = new Array(12);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) {
        r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0);
      }
    }
    return r;
  },
  chain(...ms) { return ms.reduce((acc, m) => M.mul(acc, m), M.I()); },
  apply(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]]; },
  normalMat(m) { // inverse-transpose of upper 3x3 (cofactor matrix)
    const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
    return [e * i - f * h, -(d * i - f * g), d * h - e * g, 0, -(b * i - c * h), a * i - c * g, -(a * h - b * g), 0, b * f - c * e, -(a * f - c * d), a * e - b * d, 0];
  },
  applyN(nm, n) { return norm([nm[0] * n[0] + nm[1] * n[1] + nm[2] * n[2], nm[4] * n[0] + nm[5] * n[1] + nm[6] * n[2], nm[8] * n[0] + nm[9] * n[1] + nm[10] * n[2]]); },
  det(m) { return m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]); }
};

// ------------------------------------------------------------------ parametric surface
// fn(u,v)->[x,y,z]; us/vs = sorted parameter samples. classify(uMid,vMid,centroid)->materialKey|null.
export function surface(fn, us, vs, opt = {}) {
  const nu = us.length, nv = vs.length;
  const pos = [], nrm = [], uv = [];
  const uMin = us[0], uMax = us[nu - 1], vMin = vs[0], vMax = vs[nv - 1];
  const eu = (uMax - uMin) * 1e-4, ev = (vMax - vMin) * 1e-4;
  const P = (u, v) => fn(u, v);
  const vWrap = (v) => (opt.closedV ? (v < vMin ? v + (vMax - vMin) : v > vMax ? v - (vMax - vMin) : v) : clamp(v, vMin, vMax));
  const normalAt = (u, v) => {
    for (let attempt = 0; attempt < 6; attempt++) {
      const uu = clamp(u, uMin, uMax), vv = v;
      const u0 = Math.max(uMin, uu - eu), u1 = Math.min(uMax, uu + eu);
      const pu = sub(P(u1, vv), P(u0, vv));
      const pv = sub(P(uu, vWrap(vv + ev)), P(uu, vWrap(vv - ev)));
      const n = cross(pu, pv);
      if (len(n) > 1e-14) return norm(n);
      // degenerate (pole / tip): nudge toward the interior
      u = u + (u <= (uMin + uMax) / 2 ? 1 : -1) * (uMax - uMin) * 0.002 * (attempt + 1);
      if (!opt.closedV) v = v + (v <= (vMin + vMax) / 2 ? 1 : -1) * (vMax - vMin) * 0.002 * (attempt + 1);
    }
    return [0, 1, 0];
  };
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const u = us[i], v = vs[j];
      const p = P(u, v);
      pos.push(p); nrm.push(normalAt(u, v));
      uv.push(opt.uvFn ? opt.uvFn(u, v, p) : [(u - uMin) / (uMax - uMin || 1), (v - vMin) / (vMax - vMin || 1)]);
    }
  }
  const prims = {};
  const id = (i, j) => i * nv + j;
  for (let i = 0; i < nu - 1; i++) {
    for (let j = 0; j < nv - 1; j++) {
      const a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1);
      const cen = mul(add(add(pos[a], pos[b]), add(pos[c], pos[d])), 0.25);
      const key = opt.classify ? opt.classify((us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2, cen) : (opt.mat || 'default');
      if (!key) continue;
      (prims[key] ||= []).push(a, b, c, a, c, d);
    }
  }
  const s = { pos, nrm, uv, prims };
  orientSurface(s, opt.orient || 'none', opt.flip);
  return dropDegenerate(s);
}

function orientSurface(s, mode, flip) {
  let doFlip = !!flip;
  if (Array.isArray(mode)) {
    let acc = 0; for (const n of s.nrm) acc += dot(n, mode);
    doFlip = acc < 0; if (flip) doFlip = !doFlip;
  } else if (mode === 'out' || mode === 'in') {
    const c = [0, 0, 0];
    for (const p of s.pos) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }
    const k = 1 / s.pos.length; const cc = mul(c, k);
    let acc = 0; for (let i = 0; i < s.pos.length; i++) acc += dot(s.nrm[i], sub(s.pos[i], cc));
    doFlip = mode === 'out' ? acc < 0 : acc > 0;
    if (flip) doFlip = !doFlip;
  }
  // Also make sure winding agrees with normals (it does by construction: tri (a,b,c) ~ cross(Pu,Pv)).
  if (doFlip) {
    s.nrm = s.nrm.map((n) => [-n[0], -n[1], -n[2]]);
    for (const k of Object.keys(s.prims)) {
      const ix = s.prims[k];
      for (let t = 0; t < ix.length; t += 3) { const tmp = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = tmp; }
    }
  }
}

function dropDegenerate(s) {
  for (const k of Object.keys(s.prims)) {
    const ix = s.prims[k]; const out = [];
    for (let t = 0; t < ix.length; t += 3) {
      const a = s.pos[ix[t]], b = s.pos[ix[t + 1]], c = s.pos[ix[t + 2]];
      if (len(cross(sub(b, a), sub(c, a))) > 1e-10) out.push(ix[t], ix[t + 1], ix[t + 2]);
    }
    if (out.length) s.prims[k] = out; else delete s.prims[k];
  }
  return s;
}

export function transformSurface(s, m) {
  const nm = M.normalMat(m);
  const out = { pos: s.pos.map((p) => M.apply(m, p)), nrm: s.nrm.map((n) => M.applyN(nm, n)), uv: s.uv, prims: {} };
  const mirror = M.det(m) < 0;
  for (const k of Object.keys(s.prims)) {
    const ix = s.prims[k].slice();
    if (mirror) for (let t = 0; t < ix.length; t += 3) { const tmp = ix[t + 1]; ix[t + 1] = ix[t + 2]; ix[t + 2] = tmp; }
    out.prims[k] = ix;
  }
  return out;
}

// Arc-length parametrised polyline path in 2D/3D. Returns { fn(t), ts } where ts are the vertex params.
export function polyPath(pts) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(...pts[i].map((c, k) => c - pts[i - 1][k])));
  const tot = L[L.length - 1] || 1; const ts = L.map((l) => l / tot);
  const fn = (t) => {
    t = clamp(t, 0, 1); let i = 0; while (i < ts.length - 2 && t > ts[i + 1]) i++;
    const f = (t - ts[i]) / ((ts[i + 1] - ts[i]) || 1); return pts[i].map((c, k) => c + (pts[i + 1][k] - c) * f);
  };
  return { fn, ts, length: tot };
}
// 2D arc points helper (center cx,cy radius r from a0 to a1, n segments)
export function arcPts(cx, cy, r, a0, a1, n) { const out = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return out; }

export function remat(s, mat) { const all = []; for (const k of Object.keys(s.prims)) all.push(...s.prims[k]); return { ...s, prims: { [mat]: all } }; }

// ------------------------------------------------------------------ primitive shapes
const TAU = Math.PI * 2;
// Superellipsoid (rounded box / ellipsoid). e1 latitude, e2 longitude squareness (0.1 boxy ... 1 ellipsoid)
export function superellipsoid(rx, ry, rz, e1 = 0.3, e2 = 0.3, seg = 18, mat = 'default', opt = {}) {
  const us = linspace(-Math.PI / 2, Math.PI / 2, seg + 1);
  const vs = linspace(-Math.PI, Math.PI, seg * 2 + 1);
  return surface((u, v) => {
    const cu = sgnPow(Math.cos(u), e1), su = sgnPow(Math.sin(u), e1);
    const cv = sgnPow(Math.cos(v), e2), sv = sgnPow(Math.sin(v), e2);
    return [rx * cu * cv, ry * su, rz * cu * sv];
  }, us, vs, { closedV: true, orient: 'out', mat, uvFn: opt.uvFn || ((u, v, p) => [p[0] + p[2], p[1] + p[2]]), classify: opt.classify });
}
export const box = (w, h, d, mat, round = 0.18, seg = 10) => superellipsoid(w / 2, h / 2, d / 2, round, round, seg, mat);
export const ellipsoid = (rx, ry, rz, mat, seg = 20) => superellipsoid(rx, ry, rz, 1, 1, seg, mat);

// Lathe around +Y. prof(t)->[r,y] for t in ts.
export function lathe(prof, ts, seg = 48, mat = 'default', opt = {}) {
  const vs = linspace(0, 1, seg + 1);
  return surface((t, v) => { const [r, y] = prof(t); return [r * Math.cos(TAU * v), y, -r * Math.sin(TAU * v)]; }, ts, vs, { closedV: true, orient: opt.orient || 'out', mat, classify: opt.classify, uvFn: opt.uvFn || ((t, v) => [v * 4, t]) });
}
export function cylinder(r, h, mat, seg = 24, capped = true) {
  const ts = capped ? [0, 0.04, 0.96, 1] : [0, 1];
  return lathe((t) => {
    if (!capped) return [r, t * h];
    if (t <= 0.04) return [r * (t / 0.04), 0];
    if (t >= 0.96) return [r * ((1 - t) / 0.04), h];
    return [r, ((t - 0.04) / 0.92) * h];
  }, capped ? samples(0, 1, 6, ts) : ts, seg, mat);
}

// Sweep a circle (or superellipse) along a path with parallel-transport frames.
export function tube(path, radius, ts, seg = 12, mat = 'default', opt = {}) {
  const pts = ts.map((t) => path(t));
  const tans = ts.map((t, i) => norm(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])));
  let n0 = Math.abs(tans[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  n0 = norm(sub(n0, mul(tans[0], dot(n0, tans[0]))));
  const frames = [n0];
  for (let i = 1; i < tans.length; i++) {
    let n = frames[i - 1];
    n = norm(sub(n, mul(tans[i], dot(n, tans[i]))));
    frames.push(n);
  }
  const idxOf = (t) => { let i = 0; while (i < ts.length - 1 && ts[i] < t - 1e-9) i++; return i; };
  const vs = linspace(0, 1, seg + 1);
  const r = typeof radius === 'function' ? radius : () => radius;
  return surface((t, v) => {
    const i = idxOf(t); const p = pts[i]; const T = tans[i]; const N = frames[i]; const B = cross(T, N);
    const a = TAU * v; const rr = r(t);
    const sx = opt.squash ? opt.squash[0] : 1, sy = opt.squash ? opt.squash[1] : 1;
    return add(p, add(mul(N, Math.cos(a) * rr * sy), mul(B, Math.sin(a) * rr * sx)));
  }, ts, vs, { closedV: true, orient: 'out', mat, classify: opt.classify, uvFn: (t, v) => [t * 4, v] });
}
export function torus(R, r, mat, segR = 48, segr = 12) {
  return tube((t) => [R * Math.cos(TAU * t), R * Math.sin(TAU * t), 0], r, linspace(0, 1, segR + 1), segr, mat);
}

// NACA 00xx closed airfoil; theta in [0, 2pi): 0=TE, pi=LE; returns [xc(0..1 from LE), yc]
export function naca(theta, tRatio) {
  const xc = (1 + Math.cos(theta)) / 2;
  const yt = 5 * tRatio * (0.2969 * Math.sqrt(Math.max(xc, 0)) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc ** 3 - 0.1036 * xc ** 4);
  return [xc, Math.sign(Math.sin(theta)) * yt];
}
// Wing loft: station(s)->{le:[x,y,z], chord, thick, chordDir:[..], thickDir:[..]}, s in [0,1] along span.
export function wing(station, ss, seg = 40, classify, mat = 'default') {
  const vs = samples(0, 1, seg + 1, opt_breaks_for_airfoil());
  return surface((s, v) => {
    const st = station(s);
    const [xc, yc] = naca(TAU * v, st.thick);
    return add(st.le, add(mul(st.chordDir, xc * st.chord), mul(st.thickDir, yc * st.chord)));
  }, ss, vs, { closedV: true, orient: 'out', mat, classify: classify ? (s, v, c) => classify(s, v, c, (1 + Math.cos(TAU * v)) / 2) : null, uvFn: (s, v, p) => [p[0] * 0.8, p[2] * 0.8] });
}
function opt_breaks_for_airfoil() { return [0.03, 0.06, 0.94, 0.97, 0.44, 0.47, 0.5, 0.53, 0.56]; }

// ------------------------------------------------------------------ mesh assembly
export class MeshBuilder {
  constructor(name) { this.name = name; this.pos = []; this.nrm = []; this.uv = []; this.prims = {}; }
  add(s, m) {
    const ss = m ? transformSurface(s, m) : s;
    const off = this.pos.length;
    this.pos.push(...ss.pos); this.nrm.push(...ss.nrm); this.uv.push(...ss.uv);
    for (const k of Object.keys(ss.prims)) { const arr = (this.prims[k] ||= []); for (const i of ss.prims[k]) arr.push(i + off); }
    return this;
  }
  get vertexCount() { return this.pos.length; }
}

// ------------------------------------------------------------------ PNG encoder (RGBA8)
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
export function encodePNG(w, h, rgba) {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; rgba.copy ? rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4) : raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1); }
  const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
// height(x,y in 0..1)->h ; returns tangent-space normal map PNG
export function normalMapFromHeight(size, heightFn, strength = 2.0) {
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = heightFn(x / size, y / size);
  const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength; const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const n = norm([-dx, dy, 1]);
      const o = (y * size + x) * 4; out[o] = Math.round((n[0] * 0.5 + 0.5) * 255); out[o + 1] = Math.round((n[1] * 0.5 + 0.5) * 255); out[o + 2] = Math.round((n[2] * 0.5 + 0.5) * 255); out[o + 3] = 255;
    }
  }
  return encodePNG(size, size, out);
}
export function colorMap(size, colorFn) {
  const out = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const c = colorFn(x / size, y / size); const o = (y * size + x) * 4; out[o] = c[0]; out[o + 1] = c[1]; out[o + 2] = c[2]; out[o + 3] = c[3] ?? 255; }
  return encodePNG(size, size, out);
}
// deterministic hash noise (procedural texture detail only — not telemetry)
export function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }

// ------------------------------------------------------------------ GLB writer
// scene = { name, nodes:[{name, mesh?:MeshBuilder|meshRef, translation, rotation(quat), scale, children:[...], extras}], materials:{key:{...}}, textures:{key:pngBuffer} }
export function quatY(a) { return [0, Math.sin(a / 2), 0, Math.cos(a / 2)]; }
export function quatX(a) { return [Math.sin(a / 2), 0, 0, Math.cos(a / 2)]; }
export function quatZ(a) { return [0, 0, Math.sin(a / 2), Math.cos(a / 2)]; }

export function writeGLB({ name, rootNodes, materials, textures = {}, copyright, extras }) {
  const json = { asset: { version: '2.0', generator: 'PROVADIA v80 procedural GLB toolkit (scripts/v80_glb_toolkit.mjs)', copyright: copyright || 'A PROVADIA Production' }, scene: 0, scenes: [{ name, nodes: [] }], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [] };
  const bin = []; let binLen = 0;
  const pushView = (buf, target) => {
    const pad = (4 - (binLen % 4)) % 4; if (pad) { bin.push(Buffer.alloc(pad)); binLen += pad; }
    const view = { buffer: 0, byteOffset: binLen, byteLength: buf.length }; if (target) view.target = target;
    json.bufferViews.push(view); bin.push(buf); binLen += buf.length; return json.bufferViews.length - 1;
  };
  const extUsed = new Set();
  // textures
  const texIndex = {};
  const texKeys = Object.keys(textures);
  if (texKeys.length) { json.images = []; json.textures = []; json.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }]; }
  for (const k of texKeys) {
    const bv = pushView(textures[k]);
    json.images.push({ name: k, mimeType: 'image/png', bufferView: bv });
    json.textures.push({ sampler: 0, source: json.images.length - 1, name: k });
    texIndex[k] = json.textures.length - 1;
  }
  // materials
  const matIndex = {};
  const usedMatKeys = new Set();
  const collect = (n) => { if (n.mesh) for (const k of Object.keys(n.mesh.prims)) usedMatKeys.add(k); (n.children || []).forEach(collect); };
  rootNodes.forEach(collect);
  for (const k of usedMatKeys) {
    const d = materials[k]; if (!d) throw new Error(`material '${k}' undefined`);
    const m = { name: d.name || k, pbrMetallicRoughness: { baseColorFactor: d.color || [1, 1, 1, 1], metallicFactor: d.metal ?? 0, roughnessFactor: d.rough ?? 0.5 } };
    if (d.baseTex) m.pbrMetallicRoughness.baseColorTexture = { index: texIndex[d.baseTex] };
    if (d.normalTex) m.normalTexture = { index: texIndex[d.normalTex], scale: d.normalScale ?? 1 };
    if (d.emissive) { m.emissiveFactor = d.emissive; if (d.emissiveStrength && d.emissiveStrength !== 1) { (m.extensions ||= {}).KHR_materials_emissive_strength = { emissiveStrength: d.emissiveStrength }; extUsed.add('KHR_materials_emissive_strength'); } }
    if ((d.color || [1, 1, 1, 1])[3] < 1 || d.blend) m.alphaMode = 'BLEND';
    if (d.doubleSided) m.doubleSided = true;
    if (d.clearcoat) { (m.extensions ||= {}).KHR_materials_clearcoat = { clearcoatFactor: d.clearcoat, clearcoatRoughnessFactor: d.clearcoatRough ?? 0.04 }; extUsed.add('KHR_materials_clearcoat'); }
    if (d.transmission) { (m.extensions ||= {}).KHR_materials_transmission = { transmissionFactor: d.transmission }; extUsed.add('KHR_materials_transmission'); }
    if (d.ior) { (m.extensions ||= {}).KHR_materials_ior = { ior: d.ior }; extUsed.add('KHR_materials_ior'); }
    json.materials.push(m); matIndex[k] = json.materials.length - 1;
  }
  // meshes (dedupe shared MeshBuilder instances)
  const meshIndex = new Map();
  let totalVerts = 0, totalTris = 0;
  const addMesh = (mb) => {
    if (meshIndex.has(mb)) return meshIndex.get(mb);
    const n = mb.pos.length;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 2);
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) {
      const p = mb.pos[i]; const q = mb.nrm[i]; const t = mb.uv[i];
      for (let c = 0; c < 3; c++) { P[i * 3 + c] = p[c]; mn[c] = Math.min(mn[c], Math.fround(p[c])); mx[c] = Math.max(mx[c], Math.fround(p[c])); }
      const ql = Math.hypot(q[0], q[1], q[2]) || 1; N[i * 3] = q[0] / ql; N[i * 3 + 1] = q[1] / ql; N[i * 3 + 2] = q[2] / ql;
      T[i * 2] = t[0]; T[i * 2 + 1] = t[1];
    }
    const pv = pushView(Buffer.from(P.buffer), 34962); json.accessors.push({ bufferView: pv, componentType: 5126, count: n, type: 'VEC3', min: mn, max: mx }); const pa = json.accessors.length - 1;
    // KHR_mesh_quantization: normals as normalized int8 (stride 4)
    const NQ = Buffer.alloc(n * 4); for (let i = 0; i < n * 3; i++) NQ.writeInt8(Math.max(-127, Math.min(127, Math.round(N[i] * 127))), Math.floor(i / 3) * 4 + (i % 3));
    const nv = pushView(NQ, 34962); json.bufferViews[nv].byteStride = 4; json.accessors.push({ bufferView: nv, componentType: 5120, normalized: true, count: n, type: 'VEC3' }); const na = json.accessors.length - 1; extUsed.add('KHR_mesh_quantization');
    const tv = pushView(Buffer.from(T.buffer), 34962); json.accessors.push({ bufferView: tv, componentType: 5126, count: n, type: 'VEC2' }); const ta = json.accessors.length - 1;
    // tangents (for normal-mapped materials): per-triangle UV-derivative accumulation, Gram-Schmidt per vertex
    let tga = null;
    if (Object.keys(mb.prims).some((k) => materials[k]?.normalTex)) {
      const tan = new Float64Array(n * 3), bit = new Float64Array(n * 3);
      for (const k of Object.keys(mb.prims)) {
        const ix = mb.prims[k];
        for (let q = 0; q < ix.length; q += 3) {
          const i0 = ix[q], i1 = ix[q + 1], i2 = ix[q + 2];
          const p0 = mb.pos[i0], p1 = mb.pos[i1], p2 = mb.pos[i2]; const w0 = mb.uv[i0], w1 = mb.uv[i1], w2 = mb.uv[i2];
          const e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], e2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
          const du1 = w1[0] - w0[0], dv1 = w1[1] - w0[1], du2 = w2[0] - w0[0], dv2 = w2[1] - w0[1];
          const det = du1 * dv2 - du2 * dv1; if (Math.abs(det) < 1e-14) continue; const r = 1 / det;
          const tx = (e1[0] * dv2 - e2[0] * dv1) * r, ty = (e1[1] * dv2 - e2[1] * dv1) * r, tz = (e1[2] * dv2 - e2[2] * dv1) * r;
          const bx = (e2[0] * du1 - e1[0] * du2) * r, by = (e2[1] * du1 - e1[1] * du2) * r, bz = (e2[2] * du1 - e1[2] * du2) * r;
          for (const vi of [i0, i1, i2]) { tan[vi * 3] += tx; tan[vi * 3 + 1] += ty; tan[vi * 3 + 2] += tz; bit[vi * 3] += bx; bit[vi * 3 + 1] += by; bit[vi * 3 + 2] += bz; }
        }
      }
      const TG = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) {
        const nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2];
        let tx = tan[i * 3], ty = tan[i * 3 + 1], tz = tan[i * 3 + 2];
        const d = tx * nx + ty * ny + tz * nz; tx -= nx * d; ty -= ny * d; tz -= nz * d;
        let l = Math.hypot(tx, ty, tz);
        if (l < 1e-12) { const a = Math.abs(nx) < 0.9 ? [1, 0, 0] : [0, 1, 0]; const dd = a[0] * nx + a[1] * ny + a[2] * nz; tx = a[0] - nx * dd; ty = a[1] - ny * dd; tz = a[2] - nz * dd; l = Math.hypot(tx, ty, tz); }
        tx /= l; ty /= l; tz /= l;
        const cx = ny * tz - nz * ty, cy = nz * tx - nx * tz, cz = nx * ty - ny * tx;
        const w = (cx * bit[i * 3] + cy * bit[i * 3 + 1] + cz * bit[i * 3 + 2]) < 0 ? -1 : 1;
        TG[i * 4] = tx; TG[i * 4 + 1] = ty; TG[i * 4 + 2] = tz; TG[i * 4 + 3] = w;
      }
      const TQ = Buffer.alloc(n * 4); for (let i = 0; i < n * 4; i++) TQ.writeInt8(Math.max(-127, Math.min(127, Math.round(TG[i] * 127))), i);
      const gv = pushView(TQ, 34962); json.accessors.push({ bufferView: gv, componentType: 5120, normalized: true, count: n, type: 'VEC4' }); tga = json.accessors.length - 1;
    }
    const primitives = [];
    for (const k of Object.keys(mb.prims)) {
      const ix = mb.prims[k]; if (!ix.length) continue;
      const big = n > 65535;
      const arr = big ? new Uint32Array(ix) : new Uint16Array(ix);
      let buf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
      const iv = pushView(buf, 34963);
      json.accessors.push({ bufferView: iv, componentType: big ? 5125 : 5123, count: ix.length, type: 'SCALAR' });
      primitives.push({ attributes: tga !== null ? { POSITION: pa, NORMAL: na, TANGENT: tga, TEXCOORD_0: ta } : { POSITION: pa, NORMAL: na, TEXCOORD_0: ta }, indices: json.accessors.length - 1, material: matIndex[k], mode: 4 });
      totalTris += ix.length / 3;
    }
    totalVerts += n;
    json.meshes.push({ name: mb.name, primitives });
    meshIndex.set(mb, json.meshes.length - 1);
    return json.meshes.length - 1;
  };
  const addNode = (nd) => {
    const node = { name: nd.name };
    if (nd.translation) node.translation = nd.translation;
    if (nd.rotation) node.rotation = nd.rotation;
    if (nd.scale) node.scale = nd.scale;
    if (nd.extras) node.extras = nd.extras;
    if (nd.mesh) node.mesh = addMesh(nd.mesh);
    json.nodes.push(node); const idx = json.nodes.length - 1;
    if (nd.children && nd.children.length) node.children = nd.children.map(addNode);
    return idx;
  };
  json.scenes[0].nodes = rootNodes.map(addNode);
  if (extras) json.scenes[0].extras = extras;
  if (extUsed.size) json.extensionsUsed = [...extUsed];
  if (extUsed.has('KHR_mesh_quantization')) json.extensionsRequired = ['KHR_mesh_quantization'];
  if (!json.images) { delete json.images; }
  const binBuf = Buffer.concat(bin);
  const binPad = Buffer.concat([binBuf, Buffer.alloc((4 - (binBuf.length % 4)) % 4)]);
  json.buffers.push({ byteLength: binPad.length });
  let jsonBuf = Buffer.from(JSON.stringify(json), 'utf8');
  jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc((4 - (jsonBuf.length % 4)) % 4, 0x20)]);
  const header = Buffer.alloc(12); header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(12 + 8 + jsonBuf.length + 8 + binPad.length, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(jsonBuf.length, 0); jh.writeUInt32LE(0x4e4f534a, 4);
  const bh = Buffer.alloc(8); bh.writeUInt32LE(binPad.length, 0); bh.writeUInt32LE(0x004e4942, 4);
  return { glb: Buffer.concat([header, jh, jsonBuf, bh, binPad]), stats: { nodes: json.nodes.length, meshes: json.meshes.length, materials: json.materials.length, vertices: totalVerts, triangles: totalTris, textures: texKeys.length } };
}
