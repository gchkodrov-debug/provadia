#!/usr/bin/env node
// PROVADIA v80 — Persisted Quest Trophy Forge
// Builds the 12 unique district quest-reward trophies as real binary glTF 2.0 (.glb) files on disk.
// Each trophy is a multi-part sculpted assembly (lathe surfaces, swept tubes, extruded gears/feathers,
// tori, faceted crystals, noise-displaced rock) using three shared PBR materials:
//   gold (metallic), sapphire (dielectric, emissive glow), obsidian (dark glossy volcanic glass).
// Output is fully deterministic (no timestamps, no randomness) so rebuilding never dirties git.
// Usage: node scripts/v80_build_trophy_glbs.mjs [outDir]   (default: <repo>/assets/trophies)
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.resolve(process.argv[2] || path.join(REPO, 'assets', 'trophies'));
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- materials
const MATERIALS = {
  gold: {
    name: 'PROVADIA_24k_Gold',
    pbrMetallicRoughness: { baseColorFactor: [1.0, 0.766, 0.336, 1.0], metallicFactor: 1.0, roughnessFactor: 0.22 }
  },
  sapphire: {
    name: 'PROVADIA_Sapphire',
    pbrMetallicRoughness: { baseColorFactor: [0.06, 0.22, 0.85, 1.0], metallicFactor: 0.05, roughnessFactor: 0.06 },
    emissiveFactor: [0.02, 0.07, 0.30]
  },
  obsidian: {
    name: 'PROVADIA_Obsidian',
    pbrMetallicRoughness: { baseColorFactor: [0.025, 0.022, 0.03, 1.0], metallicFactor: 0.2, roughnessFactor: 0.12 }
  }
};
const MAT_ORDER = ['gold', 'sapphire', 'obsidian'];

// ---------------------------------------------------------------- vector helpers
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function eulerMatrix([rx, ry, rz]) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  // R = Rz * Ry * Rx (applied X first)
  return [
    [cz * cy, cz * sy * sx - sz * cx, cz * sy * cx + sz * sx],
    [sz * cy, sz * sy * sx + cz * cx, sz * sy * cx - cz * sx],
    [-sy, cy * sx, cy * cx]
  ];
}
const mv = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];

// ---------------------------------------------------------------- part container
function makePart() { return { p: [], n: [], i: [] }; }
function pushV(part, pos, nrm) { part.p.push(pos); part.n.push(nrm); return part.p.length - 1; }

function transformPart(part, { t = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) {
  const sc = Array.isArray(s) ? s : [s, s, s];
  const R = eulerMatrix(r);
  part.p = part.p.map((v) => add(mv(R, [v[0] * sc[0], v[1] * sc[1], v[2] * sc[2]]), t));
  part.n = part.n.map((v) => norm(mv(R, [v[0] / sc[0], v[1] / sc[1], v[2] / sc[2]])));
  // a negative-determinant scale flips winding
  if (sc[0] * sc[1] * sc[2] < 0) for (let k = 0; k < part.i.length; k += 3) { const tmp = part.i[k + 1]; part.i[k + 1] = part.i[k + 2]; part.i[k + 2] = tmp; }
  return part;
}

function recomputeSmoothNormals(part) {
  // accumulate area-weighted face normals per welded position (fixes lathe seams and degenerate poles)
  const key = (v) => v.map((c) => Math.round(c * 1e5)).join(',');
  const acc = new Map();
  for (let k = 0; k < part.i.length; k += 3) {
    const [a, b, c] = [part.i[k], part.i[k + 1], part.i[k + 2]];
    const fn = cross(sub(part.p[b], part.p[a]), sub(part.p[c], part.p[a]));
    for (const idx of [a, b, c]) { const kk = key(part.p[idx]); acc.set(kk, add(acc.get(kk) || [0, 0, 0], fn)); }
  }
  part.n = part.p.map((v, idx) => {
    const s = acc.get(key(v)) || [0, 0, 0];
    return Math.hypot(s[0], s[1], s[2]) > 1e-12 ? norm(s) : (part.n[idx] || [0, 1, 0]);
  });
  return part;
}

// ---------------------------------------------------------------- primitives
// Surface of revolution around +Y. profile: [[radius, y], ...] bottom -> top.
function lathe(profile, segs = 32, { smooth = true, capBottom = true, capTop = true, phase = 0 } = {}) {
  const part = makePart();
  const m = profile.length;
  const segN = [];
  for (let k = 0; k < m - 1; k++) {
    const dr = profile[k + 1][0] - profile[k][0], dy = profile[k + 1][1] - profile[k][1];
    const l = Math.hypot(dr, dy) || 1;
    segN.push([dy / l, -dr / l]); // outward 2D normal (radial, vertical)
  }
  const ptN = profile.map((_, k) => {
    const a = segN[Math.max(0, k - 1)], b = segN[Math.min(m - 2, k)];
    const x = a[0] + b[0], y = a[1] + b[1]; const l = Math.hypot(x, y) || 1; return [x / l, y / l];
  });
  for (let k = 0; k < m - 1; k++) {
    const ringStart = part.p.length;
    for (const kk of [k, k + 1]) {
      const [r, y] = profile[kk];
      const n2 = smooth ? ptN[kk] : segN[k];
      for (let s = 0; s <= segs; s++) {
        const a = phase + (s / segs) * TAU, ca = Math.cos(a), sa = Math.sin(a);
        pushV(part, [r * ca, y, r * sa], [n2[0] * ca, n2[1], n2[0] * sa]);
      }
    }
    const row = segs + 1;
    for (let s = 0; s < segs; s++) {
      const a = ringStart + s, b = a + 1, c = a + row, d = c + 1;
      part.i.push(a, c, b, b, c, d);
    }
  }
  const cap = (r, y, up) => {
    if (r <= 1e-5) return;
    const center = pushV(part, [0, y, 0], [0, up ? 1 : -1, 0]);
    const start = part.p.length;
    for (let s = 0; s <= segs; s++) { const a = phase + (s / segs) * TAU; pushV(part, [r * Math.cos(a), y, r * Math.sin(a)], [0, up ? 1 : -1, 0]); }
    for (let s = 0; s < segs; s++) up ? part.i.push(center, start + s + 1, start + s) : part.i.push(center, start + s, start + s + 1);
  };
  if (capBottom) cap(profile[0][0], profile[0][1], false);
  if (capTop) cap(profile[m - 1][0], profile[m - 1][1], true);
  return part;
}

function sphere(radius = 1, segs = 24, rings = 16) {
  const prof = [];
  for (let k = 0; k <= rings; k++) { const a = -Math.PI / 2 + (k / rings) * Math.PI; prof.push([Math.cos(a) * radius, Math.sin(a) * radius]); }
  prof[0][0] = 0; prof[rings][0] = 0;
  return lathe(prof, segs, { smooth: true, capBottom: false, capTop: false });
}

function torus(R, r, majSegs = 48, minSegs = 14, arc = TAU) {
  const part = makePart();
  const closed = Math.abs(arc - TAU) < 1e-9;
  for (let i = 0; i <= majSegs; i++) {
    const u = (i / majSegs) * arc;
    for (let j = 0; j <= minSegs; j++) {
      const v = (j / minSegs) * TAU;
      const c = [Math.cos(u) * R, 0, Math.sin(u) * R];
      const nrm = [Math.cos(v) * Math.cos(u), Math.sin(v), Math.cos(v) * Math.sin(u)];
      pushV(part, add(c, mul(nrm, r)), nrm);
    }
  }
  const row = minSegs + 1;
  for (let i = 0; i < majSegs; i++) for (let j = 0; j < minSegs; j++) {
    const a = i * row + j, b = a + 1, c = a + row, d = c + 1;
    part.i.push(a, b, c, b, d, c);
  }
  if (!closed) { // end caps for an open arc
    for (const [i0, dir] of [[0, -1], [majSegs, 1]]) {
      const u = (i0 / majSegs) * arc;
      const tangent = mul([-Math.sin(u), 0, Math.cos(u)], dir);
      const center = pushV(part, [Math.cos(u) * R, 0, Math.sin(u) * R], tangent);
      const start = part.p.length;
      for (let j = 0; j <= minSegs; j++) pushV(part, part.p[i0 * row + j], tangent);
      for (let j = 0; j < minSegs; j++) dir > 0 ? part.i.push(center, start + j, start + j + 1) : part.i.push(center, start + j + 1, start + j);
    }
  }
  return part;
}

// Tube swept along a polyline with parallel-transport frames. radius may be a number or fn(t in 0..1).
function tube(points, radius = 0.03, radial = 12, { capEnds = true } = {}) {
  const part = makePart();
  const N = points.length;
  const tangents = points.map((_, k) => norm(sub(points[Math.min(N - 1, k + 1)], points[Math.max(0, k - 1)])));
  let ref = Math.abs(tangents[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let nrm = norm(cross(cross(tangents[0], ref), tangents[0]));
  const frames = [];
  for (let k = 0; k < N; k++) {
    if (k > 0) { // parallel transport
      const ax = cross(tangents[k - 1], tangents[k]);
      if (Math.hypot(...ax) > 1e-8) nrm = norm(sub(nrm, mul(tangents[k], dot(nrm, tangents[k]))));
    }
    const bin = norm(cross(tangents[k], nrm));
    frames.push([nrm, bin]);
  }
  for (let k = 0; k < N; k++) {
    const rad = typeof radius === 'function' ? radius(k / (N - 1)) : radius;
    const [nn, bb] = frames[k];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * TAU;
      const dir = add(mul(nn, Math.cos(a)), mul(bb, Math.sin(a)));
      pushV(part, add(points[k], mul(dir, rad)), dir);
    }
  }
  const row = radial + 1;
  for (let k = 0; k < N - 1; k++) for (let j = 0; j < radial; j++) {
    const a = k * row + j, b = a + 1, c = a + row, d = c + 1;
    part.i.push(a, b, c, b, d, c);
  }
  if (capEnds) {
    for (const [k, dir] of [[0, -1], [N - 1, 1]]) {
      const tn = mul(tangents[k], dir);
      const center = pushV(part, points[k], tn);
      const start = part.p.length;
      for (let j = 0; j <= radial; j++) pushV(part, part.p[k * row + j], tn);
      for (let j = 0; j < radial; j++) dir > 0 ? part.i.push(center, start + j, start + j + 1) : part.i.push(center, start + j + 1, start + j);
    }
  }
  // fix winding to point outward: check first quad
  if (part.i.length >= 3) {
    const [a, b, c] = part.i;
    const fn = cross(sub(part.p[b], part.p[a]), sub(part.p[c], part.p[a]));
    if (dot(fn, part.n[a]) < 0) for (let k = 0; k < part.i.length; k += 3) { const t = part.i[k + 1]; part.i[k + 1] = part.i[k + 2]; part.i[k + 2] = t; }
  }
  return part;
}

function box(sx, sy, sz) {
  const part = makePart();
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  const faces = [
    [[1, 0, 0], [[hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], [hx, -hy, hz]]],
    [[-1, 0, 0], [[-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], [-hx, -hy, -hz]]],
    [[0, 1, 0], [[-hx, hy, -hz], [-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz]]],
    [[0, -1, 0], [[-hx, -hy, hz], [-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz]]],
    [[0, 0, 1], [[hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz], [-hx, -hy, hz]]],
    [[0, 0, -1], [[-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz], [hx, -hy, -hz]]]
  ];
  for (const [n, q] of faces) {
    const s = part.p.length; q.forEach((v) => pushV(part, v, n));
    // orient by normal
    const fn = cross(sub(q[1], q[0]), sub(q[2], q[0]));
    if (dot(fn, n) > 0) part.i.push(s, s + 1, s + 2, s, s + 2, s + 3); else part.i.push(s, s + 2, s + 1, s, s + 3, s + 2);
  }
  return part;
}

// Prism from a star-shaped 2D polygon (x, z) extruded along Y from 0..h.
function extrude(poly, h) {
  const part = makePart();
  const n = poly.length;
  let cx = 0, cz = 0; poly.forEach(([x, z]) => { cx += x; cz += z; }); cx /= n; cz /= n;
  // signed area to determine orientation (want CCW seen from +Y => area < 0 in x,z with y-up right-handed)
  let area = 0; for (let k = 0; k < n; k++) { const [x0, z0] = poly[k], [x1, z1] = poly[(k + 1) % n]; area += x0 * z1 - x1 * z0; }
  const P = area > 0 ? poly.slice().reverse() : poly; // make winding consistent
  for (const [y, up] of [[h, true], [0, false]]) {
    const c = pushV(part, [cx, y, cz], [0, up ? 1 : -1, 0]);
    const s = part.p.length;
    P.forEach(([x, z]) => pushV(part, [x, y, z], [0, up ? 1 : -1, 0]));
    for (let k = 0; k < n; k++) up ? part.i.push(c, s + k, s + (k + 1) % n) : part.i.push(c, s + (k + 1) % n, s + k);
  }
  for (let k = 0; k < n; k++) {
    const [x0, z0] = P[k], [x1, z1] = P[(k + 1) % n];
    const nn = norm([z1 - z0, 0, -(x1 - x0)]);
    const s = part.p.length;
    pushV(part, [x0, 0, z0], nn); pushV(part, [x1, 0, z1], nn); pushV(part, [x1, h, z1], nn); pushV(part, [x0, h, z0], nn);
    const fn = cross(sub(part.p[s + 1], part.p[s]), sub(part.p[s + 2], part.p[s]));
    if (dot(fn, nn) > 0) part.i.push(s, s + 1, s + 2, s, s + 2, s + 3); else part.i.push(s, s + 2, s + 1, s, s + 3, s + 2);
  }
  // fix cap winding against stored normals
  for (let k = 0; k < n * 6; k += 3) {
    const [a, b, c] = [part.i[k], part.i[k + 1], part.i[k + 2]];
    const fn = cross(sub(part.p[b], part.p[a]), sub(part.p[c], part.p[a]));
    if (dot(fn, part.n[a]) < 0) { part.i[k + 1] = c; part.i[k + 2] = b; }
  }
  return part;
}

function gearPoly(teeth, rRoot, rTip, toothFrac = 0.45) {
  const pts = [];
  for (let t = 0; t < teeth; t++) {
    const a0 = (t / teeth) * TAU, step = TAU / teeth, w = step * toothFrac;
    pts.push([Math.cos(a0) * rRoot, Math.sin(a0) * rRoot]);
    pts.push([Math.cos(a0 + (step - w) / 2) * rRoot, Math.sin(a0 + (step - w) / 2) * rRoot]);
    pts.push([Math.cos(a0 + (step - w) / 2 + w * 0.15) * rTip, Math.sin(a0 + (step - w) / 2 + w * 0.15) * rTip]);
    pts.push([Math.cos(a0 + (step + w) / 2 - w * 0.15) * rTip, Math.sin(a0 + (step + w) / 2 - w * 0.15) * rTip]);
    pts.push([Math.cos(a0 + (step + w) / 2) * rRoot, Math.sin(a0 + (step + w) / 2) * rRoot]);
  }
  return pts;
}
function starPoly(points, rIn, rOut) {
  const pts = [];
  for (let k = 0; k < points * 2; k++) { const a = (k / (points * 2)) * TAU + Math.PI / 2; const r = k % 2 ? rIn : rOut; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
  return pts;
}

// Deterministic value noise for sculpted rock.
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function rock(radius, amp, seed = 1) {
  const part = sphere(radius, 28, 18);
  // weld seam: displacement is a pure function of direction so seam vertices move identically
  part.p = part.p.map((v) => {
    const d = norm(v);
    const q = (k) => Math.round(d[k] * 1e5) / 1e5;
    const nz = hash3(q(0) * 3 + seed, q(1) * 3, q(2) * 3) * 0.6 + hash3(q(0) * 7, q(1) * 7 + seed, q(2) * 7) * 0.4;
    return mul(d, radius * (1 + (nz - 0.5) * amp));
  });
  return recomputeSmoothNormals(part);
}

const cylinder = (r, h, segs = 24, r2 = r) => lathe([[r, 0], [r2, h]], segs, { smooth: false });
const at = (part, t, r = [0, 0, 0], s = 1) => transformPart(part, { t, r, s });

// ---------------------------------------------------------------- 12 trophy designs
// Each design returns [{ name, mat, part }, ...]
const DESIGNS = {
  chronometer_spire() {
    const parts = [];
    parts.push({ name: 'obsidian_stepped_plinth', mat: 'obsidian', part: lathe([[0.5, 0], [0.5, 0.08], [0.42, 0.08], [0.42, 0.16], [0.34, 0.16], [0.34, 0.22]], 8, { smooth: false }) });
    // fluted golden spire: 8-fold star cross-section via lathe with high segs and radial modulation
    const spire = lathe([[0.16, 0.22], [0.15, 0.5], [0.12, 0.9], [0.085, 1.25], [0.05, 1.5], [0.0, 1.72]], 64, { smooth: true, capTop: false });
    spire.p = spire.p.map(([x, y, z]) => { const a = Math.atan2(z, x); const f = 1 + 0.12 * Math.cos(8 * a); return [x * f, y, z * f]; });
    parts.push({ name: 'gold_fluted_spire', mat: 'gold', part: recomputeSmoothNormals(spire) });
    parts.push({ name: 'gold_armillary_ring_a', mat: 'gold', part: at(torus(0.36, 0.022, 64, 10), [0, 0.82, 0], [0.45, 0, 0.2]) });
    parts.push({ name: 'gold_armillary_ring_b', mat: 'gold', part: at(torus(0.30, 0.02, 64, 10), [0, 0.82, 0], [-0.6, 0.8, 0]) });
    parts.push({ name: 'sapphire_dial_face', mat: 'sapphire', part: at(cylinder(0.13, 0.025, 48), [0, 0.6, 0.15], [Math.PI / 2, 0, 0]) });
    for (let k = 0; k < 7; k++) { // 7 degrees of freedom orbs on a helix
      const a = (k / 7) * TAU, y = 0.45 + k * 0.13, r = 0.24 - k * 0.018;
      parts.push({ name: `sapphire_dof_orb_${k + 1}`, mat: 'sapphire', part: at(sphere(0.035, 16, 10), [Math.cos(a) * r, y, Math.sin(a) * r]) });
    }
    return parts;
  },

  cymatic_bell() {
    const parts = [];
    parts.push({ name: 'obsidian_base_slab', mat: 'obsidian', part: at(box(0.9, 0.12, 0.5), [0, 0.06, 0]) });
    parts.push({ name: 'gold_yoke_post_l', mat: 'gold', part: at(cylinder(0.035, 1.05, 16), [-0.38, 0.12, 0]) });
    parts.push({ name: 'gold_yoke_post_r', mat: 'gold', part: at(cylinder(0.035, 1.05, 16), [0.38, 0.12, 0]) });
    parts.push({ name: 'gold_yoke_beam', mat: 'gold', part: at(tube([[-0.42, 1.17, 0], [-0.2, 1.24, 0], [0, 1.26, 0], [0.2, 1.24, 0], [0.42, 1.17, 0]], 0.04, 14), [0, 0, 0]) });
    // classic flared bell profile (outer surface + lip)
    const prof = [];
    // flared lip -> waist -> shoulder -> domed crown (classic East-Asian bronze bell silhouette)
    for (let k = 0; k <= 28; k++) {
      const t = k / 28; const y = 0.32 + t * 0.76;
      let r = 0.17 + 0.13 * Math.exp(-t * 6) - 0.02 * t;
      if (t > 0.82) r *= Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.82) / 0.18, 2)));
      prof.push([r, y]);
    }
    prof.unshift([0.24, 0.31]);
    parts.push({ name: 'gold_bronze_bell_body', mat: 'gold', part: lathe(prof, 48, { smooth: true, capBottom: true, capTop: false }) });
    for (const [k, t] of [[0, 0.04], [1, 0.2], [2, 0.45], [3, 0.7]]) { const r = 0.17 + 0.13 * Math.exp(-t * 6) - 0.02 * t; parts.push({ name: `gold_cymatic_band_${k + 1}`, mat: 'gold', part: at(torus(r + 0.004, 0.012, 48, 8), [0, 0.32 + t * 0.76, 0]) }); }
    parts.push({ name: 'gold_hanging_loop', mat: 'gold', part: at(torus(0.07, 0.018, 24, 8), [0, 1.14, 0], [Math.PI / 2, 0, 0]) });
    parts.push({ name: 'sapphire_clapper', mat: 'sapphire', part: at(sphere(0.07, 20, 14), [0, 0.3, 0]) });
    parts.push({ name: 'sapphire_108hz_node_disc', mat: 'sapphire', part: at(cylinder(0.12, 0.015, 32), [0, 0.12, 0]) });
    return parts;
  },

  varna_scepter() {
    const parts = [];
    parts.push({ name: 'obsidian_display_cushion', mat: 'obsidian', part: lathe([[0.3, 0], [0.34, 0.05], [0.33, 0.12], [0.25, 0.16], [0.0, 0.17]], 10, { smooth: true }) });
    parts.push({ name: 'gold_scepter_shaft', mat: 'gold', part: lathe([[0.03, 0.17], [0.045, 0.2], [0.04, 0.4], [0.035, 0.9], [0.032, 1.2], [0.05, 1.24]], 24, { smooth: true }) });
    for (let k = 0; k < 6; k++) parts.push({ name: `gold_shaft_band_${k + 1}`, mat: 'gold', part: at(torus(0.042 - k * 0.0015, 0.01, 24, 8), [0, 0.3 + k * 0.15, 0]) });
    // mace head: lobed sphere (Varna gold sceptre motif)
    const head = sphere(0.13, 48, 24);
    head.p = head.p.map((v) => { const d = norm(v); const a = Math.atan2(d[2], d[0]); const f = 1 + 0.18 * Math.max(0, Math.cos(6 * a)) * (1 - Math.abs(d[1])); return mul(v, f); });
    parts.push({ name: 'gold_lobed_seal_head', mat: 'gold', part: at(recomputeSmoothNormals(head), [0, 1.36, 0]) });
    parts.push({ name: 'sapphire_seal_cabochon', mat: 'sapphire', part: at(sphere(0.06, 24, 12), [0, 1.5, 0], [0, 0, 0], [1, 0.6, 1]) });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + Math.PI / 4;
      parts.push({ name: `gold_flange_${k + 1}`, mat: 'gold', part: at(extrude([[0, 0], [0.09, 0.05], [0.1, 0.16], [0, 0.12]], 0.015), [Math.cos(a) * 0.04, 1.18, Math.sin(a) * 0.04], [Math.PI / 2, -a, 0]) });
    }
    return parts;
  },

  plovdiv_pipe_lyre() {
    const parts = [];
    parts.push({ name: 'obsidian_marble_base', mat: 'obsidian', part: at(box(0.8, 0.14, 0.32), [0, 0.07, 0]) });
    const arm = (sgn) => {
      const pts = [];
      for (let k = 0; k <= 24; k++) { const t = k / 24; pts.push([sgn * (0.16 + 0.22 * Math.sin(t * Math.PI * 0.9) + 0.06 * t), 0.14 + t * 1.05, 0]); }
      return tube(pts, (t) => 0.035 - 0.012 * t, 14);
    };
    parts.push({ name: 'gold_lyre_arm_left', mat: 'gold', part: arm(-1) });
    parts.push({ name: 'gold_lyre_arm_right', mat: 'gold', part: arm(1) });
    parts.push({ name: 'gold_yoke_crossbar', mat: 'gold', part: tube([[-0.24, 1.12, 0], [0, 1.16, 0], [0.24, 1.12, 0]], 0.022, 12) });
    parts.push({ name: 'gold_volute_scroll_l', mat: 'gold', part: at(torus(0.05, 0.014, 24, 8, Math.PI * 1.5), [-0.28, 1.19, 0], [Math.PI / 2, 0, 0]) });
    parts.push({ name: 'gold_volute_scroll_r', mat: 'gold', part: at(torus(0.05, 0.014, 24, 8, Math.PI * 1.5), [0.28, 1.19, 0], [Math.PI / 2, Math.PI, 0]) });
    for (let p = -4; p <= 4; p++) {
      const h = 0.42 + (4 - Math.abs(p)) * 0.09;
      parts.push({ name: `gold_organ_pipe_${p + 5}`, mat: 'gold', part: at(lathe([[0.018, 0], [0.018, h * 0.2], [0.012, h * 0.24], [0.018, h * 0.28], [0.018, h]], 14, { smooth: false }), [p * 0.045, 0.16, 0.03]) });
    }
    parts.push({ name: 'sapphire_soundboard_gem', mat: 'sapphire', part: at(sphere(0.045, 20, 12), [0, 0.22, 0.12], [0, 0, 0], [1.4, 1, 0.6]) });
    return parts;
  },

  astrolabe_6lens() {
    const parts = [];
    parts.push({ name: 'obsidian_pedestal', mat: 'obsidian', part: lathe([[0.32, 0], [0.32, 0.05], [0.2, 0.12], [0.08, 0.2], [0.06, 0.32]], 40, { smooth: true }) });
    parts.push({ name: 'gold_stem', mat: 'gold', part: at(cylinder(0.03, 0.18, 16), [0, 0.32, 0]) });
    parts.push({ name: 'gold_meridian_ring', mat: 'gold', part: at(torus(0.42, 0.025, 72, 10), [0, 0.92, 0], [Math.PI / 2, 0, 0]) });
    parts.push({ name: 'gold_equator_ring', mat: 'gold', part: at(torus(0.38, 0.02, 72, 10), [0, 0.92, 0], [0.41, 0, 0]) });
    parts.push({ name: 'gold_ecliptic_ring', mat: 'gold', part: at(torus(0.34, 0.018, 72, 10), [0, 0.92, 0], [-0.3, 0, 1.1]) });
    parts.push({ name: 'gold_rete_star_plate', mat: 'gold', part: at(extrude(starPoly(12, 0.12, 0.2), 0.012), [0, 0.92, 0], [Math.PI / 2, 0, 0]) });
    parts.push({ name: 'sapphire_core_sphere', mat: 'sapphire', part: at(sphere(0.08, 24, 16), [0, 0.92, 0]) });
    for (let l = 0; l < 6; l++) {
      const a = (l / 6) * TAU;
      parts.push({ name: `sapphire_lens_${l + 1}`, mat: 'sapphire', part: at(sphere(0.055, 20, 12), [Math.cos(a) * 0.42, 0.92 + Math.sin(a) * 0.42, 0], [0, 0, a], [0.35, 1, 1]) });
      parts.push({ name: `gold_lens_bezel_${l + 1}`, mat: 'gold', part: at(torus(0.055, 0.01, 24, 6), [Math.cos(a) * 0.42, 0.92 + Math.sin(a) * 0.42, 0], [0, 0, a + Math.PI / 2]) });
    }
    return parts;
  },

  gp01_hypercar_cup() {
    const parts = [];
    parts.push({ name: 'obsidian_square_plinth', mat: 'obsidian', part: at(box(0.5, 0.2, 0.5), [0, 0.1, 0]) });
    parts.push({ name: 'obsidian_plinth_cap', mat: 'obsidian', part: at(box(0.42, 0.05, 0.42), [0, 0.225, 0]) });
    const cup = [[0.16, 0.25], [0.16, 0.28], [0.06, 0.34], [0.04, 0.5], [0.06, 0.56], [0.2, 0.66], [0.27, 0.82], [0.3, 1.0], [0.31, 1.08], [0.29, 1.08]];
    parts.push({ name: 'gold_cup_body', mat: 'gold', part: lathe(cup, 56, { smooth: true, capTop: true }) });
    parts.push({ name: 'sapphire_31deg_band', mat: 'sapphire', part: at(torus(0.285, 0.018, 56, 10), [0, 0.86, 0], [0.541, 0, 0]) }); // 31 degrees
    const handle = (sgn) => tube([[sgn * 0.27, 0.95, 0], [sgn * 0.42, 0.98, 0], [sgn * 0.47, 0.86, 0], [sgn * 0.42, 0.72, 0], [sgn * 0.24, 0.7, 0]], 0.022, 12);
    parts.push({ name: 'gold_handle_left', mat: 'gold', part: handle(-1) });
    parts.push({ name: 'gold_handle_right', mat: 'gold', part: handle(1) });
    // stylised hypercar wedge on the lid
    const wedge = extrude([[-0.16, 0], [0.16, 0], [0.13, 0.05], [0.02, 0.09], [-0.1, 0.07], [-0.16, 0.03]], 0.12);
    parts.push({ name: 'gold_hypercar_wedge', mat: 'gold', part: at(wedge, [0, 1.09, 0.06], [-Math.PI / 2, 0, 0]) });
    for (const [x, z] of [[-0.1, 0.07], [0.1, 0.07], [-0.1, -0.07], [0.1, -0.07]]) parts.push({ name: `obsidian_wheel_${x > 0 ? 'f' : 'r'}${z > 0 ? 'l' : 'r'}`, mat: 'obsidian', part: at(cylinder(0.03, 0.02, 20), [x, 1.11, z > 0 ? z - 0.01 : z - 0.01], [Math.PI / 2, 0, 0]) });
    return parts;
  },

  abyssia_trident() {
    const parts = [];
    parts.push({ name: 'obsidian_reef_rock', mat: 'obsidian', part: at(rock(0.26, 0.35, 7), [0, 0.14, 0], [0, 0, 0], [1.2, 0.65, 1]) });
    parts.push({ name: 'gold_shaft', mat: 'gold', part: lathe([[0.028, 0.2], [0.03, 1.1], [0.05, 1.14], [0.05, 1.18], [0.03, 1.2]], 20, { smooth: false }) });
    parts.push({ name: 'gold_crossguard', mat: 'gold', part: tube([[-0.22, 1.32, 0], [-0.18, 1.22, 0], [0, 1.19, 0], [0.18, 1.22, 0], [0.22, 1.32, 0]], 0.025, 12) });
    const prong = (x, tilt) => lathe([[0.025, 0], [0.022, 0.32], [0.045, 0.34], [0.0, 0.48]], 12, { smooth: false });
    parts.push({ name: 'gold_prong_center', mat: 'gold', part: at(prong(), [0, 1.2, 0]) });
    parts.push({ name: 'gold_prong_left', mat: 'gold', part: at(prong(), [-0.22, 1.3, 0], [0, 0, 0.12]) });
    parts.push({ name: 'gold_prong_right', mat: 'gold', part: at(prong(), [0.22, 1.3, 0], [0, 0, -0.12]) });
    for (let k = 0; k < 5; k++) parts.push({ name: `sapphire_biolume_orb_${k + 1}`, mat: 'sapphire', part: at(sphere(0.03 + 0.008 * (k % 2), 16, 10), [Math.cos(k * 1.3) * 0.2, 0.3 + (k % 3) * 0.04, Math.sin(k * 1.3) * 0.17]) });
    parts.push({ name: 'sapphire_crest_eye', mat: 'sapphire', part: at(sphere(0.045, 20, 12), [0, 1.2, 0.03]) });
    // coiled sea-serpent wrapping the shaft
    const coil = []; for (let k = 0; k <= 90; k++) { const t = k / 90; coil.push([Math.cos(t * TAU * 3) * 0.06, 0.3 + t * 0.75, Math.sin(t * TAU * 3) * 0.06]); }
    parts.push({ name: 'gold_serpent_coil', mat: 'gold', part: tube(coil, (t) => 0.012 + 0.008 * Math.sin(t * Math.PI), 10) });
    return parts;
  },

  solnitsata_crown() {
    const parts = [];
    parts.push({ name: 'obsidian_velvet_cushion', mat: 'obsidian', part: at(rock(0.32, 0.06, 3), [0, 0.12, 0], [0, 0, 0], [1, 0.38, 1]) });
    parts.push({ name: 'gold_crown_band', mat: 'gold', part: lathe([[0.3, 0.2], [0.31, 0.22], [0.3, 0.36], [0.31, 0.38], [0.29, 0.38], [0.28, 0.22], [0.29, 0.2]], 64, { smooth: false, capBottom: false, capTop: false }) });
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * TAU;
      const fleur = extrude([[-0.05, 0], [0.05, 0], [0.03, 0.08], [0.06, 0.12], [0.0, 0.2], [-0.06, 0.12], [-0.03, 0.08]], 0.02);
      parts.push({ name: `gold_fleuron_${s + 1}`, mat: 'gold', part: at(fleur, [Math.cos(a) * 0.3, 0.37, Math.sin(a) * 0.3], [-Math.PI / 2, -a + Math.PI / 2, 0]) });
      parts.push({ name: `sapphire_fleuron_tip_${s + 1}`, mat: 'sapphire', part: at(sphere(0.025, 14, 8), [Math.cos(a) * 0.3, 0.58, Math.sin(a) * 0.3]) });
      parts.push({ name: `sapphire_band_gem_${s + 1}`, mat: 'sapphire', part: at(sphere(0.022, 14, 8), [Math.cos(a + TAU / 16) * 0.31, 0.29, Math.sin(a + TAU / 16) * 0.31], [0, 0, 0], [1, 1.3, 1]) });
    }
    parts.push({ name: 'gold_arch_a', mat: 'gold', part: at(torus(0.29, 0.018, 48, 10, Math.PI), [0, 0.37, 0], [-Math.PI / 2, 0, 0], [1, 1.1, 1]) });
    parts.push({ name: 'gold_arch_b', mat: 'gold', part: at(torus(0.29, 0.018, 48, 10, Math.PI), [0, 0.37, 0], [-Math.PI / 2, Math.PI / 2, 0], [1, 1.1, 1]) });
    parts.push({ name: 'gold_monde_orb', mat: 'gold', part: at(sphere(0.05, 20, 12), [0, 0.72, 0]) });
    parts.push({ name: 'gold_cross_v', mat: 'gold', part: at(box(0.025, 0.12, 0.025), [0, 0.8, 0]) });
    parts.push({ name: 'gold_cross_h', mat: 'gold', part: at(box(0.08, 0.025, 0.025), [0, 0.82, 0]) });
    return parts;
  },

  antikythera_saros_gear() {
    const parts = [];
    parts.push({ name: 'obsidian_wedge_stand', mat: 'obsidian', part: at(extrude([[-0.4, 0], [0.4, 0], [0.3, 0.18], [-0.3, 0.18]], 0.22), [0, 0, 0.11], [-Math.PI / 2, 0, 0]) });
    parts.push({ name: 'gold_saros_gear_223', mat: 'gold', part: at(extrude(gearPoly(56, 0.4, 0.44), 0.05), [0, 0.68, -0.025], [Math.PI / 2, 0, 0]) }); // 223 rendered as 56 visible teeth
    parts.push({ name: 'gold_metonic_gear', mat: 'gold', part: at(extrude(gearPoly(24, 0.15, 0.18), 0.04), [0.5, 0.36, 0.03], [Math.PI / 2, 0, 0]) });
    parts.push({ name: 'gold_lunar_pinion', mat: 'gold', part: at(extrude(gearPoly(12, 0.07, 0.095), 0.04), [-0.46, 0.4, 0.03], [Math.PI / 2, 0, 0]) });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + Math.PI / 4;
      parts.push({ name: `obsidian_spoke_cutout_${k + 1}`, mat: 'obsidian', part: at(box(0.04, 0.27, 0.06), [Math.cos(a) * 0.19, 0.68 + Math.sin(a) * 0.19, 0.0], [0, 0, a - Math.PI / 2]) });
    }
    parts.push({ name: 'gold_inner_rim', mat: 'gold', part: at(torus(0.33, 0.02, 64, 8), [0, 0.68, 0], [Math.PI / 2, 0, 0]) });
    parts.push({ name: 'sapphire_hub', mat: 'sapphire', part: at(cylinder(0.07, 0.09, 32), [0, 0.68, -0.045], [Math.PI / 2, 0, 0]) });
    parts.push({ name: 'gold_axle', mat: 'gold', part: at(cylinder(0.02, 0.2, 12), [0, 0.68, -0.1], [Math.PI / 2, 0, 0]) });
    parts.push({ name: 'gold_pointer_hand', mat: 'gold', part: at(extrude([[-0.012, 0], [0.012, 0], [0.004, 0.3], [-0.004, 0.3]], 0.01), [0, 0.68, 0.07], [Math.PI / 2, 0, -0.7]) });
    parts.push({ name: 'gold_support_post', mat: 'gold', part: at(cylinder(0.035, 0.3, 16), [0, 0.18, 0]) });
    return parts;
  },

  embassy_crystal_obelisk() {
    const parts = [];
    parts.push({ name: 'obsidian_stepped_base', mat: 'obsidian', part: lathe([[0.42, 0], [0.42, 0.08], [0.34, 0.08], [0.34, 0.16], [0.26, 0.16], [0.26, 0.22]], 4, { smooth: false, phase: Math.PI / 4 }) });
    parts.push({ name: 'sapphire_crystal_obelisk_shaft', mat: 'sapphire', part: lathe([[0.15, 0.22], [0.11, 1.3]], 4, { smooth: false, phase: Math.PI / 4, capTop: false }) });
    parts.push({ name: 'gold_pyramidion', mat: 'gold', part: lathe([[0.115, 1.3], [0.0, 1.5]], 4, { smooth: false, phase: Math.PI / 4 }) });
    for (let k = 0; k < 3; k++) {
      const y = 0.4 + k * 0.32, r = 0.15 - (y - 0.22) * (0.04 / 1.08);
      parts.push({ name: `gold_collar_${k + 1}`, mat: 'gold', part: lathe([[r + 0.012, y - 0.015], [r + 0.012, y + 0.015]], 4, { smooth: false, phase: Math.PI / 4 }) });
    }
    for (let c = 0; c < 4; c++) { // satellite crystals
      const a = (c / 4) * TAU;
      parts.push({ name: `sapphire_satellite_crystal_${c + 1}`, mat: 'sapphire', part: at(lathe([[0.0, 0], [0.04, 0.05], [0.03, 0.2], [0.0, 0.26]], 6, { smooth: false }), [Math.cos(a) * 0.33, 0.16, Math.sin(a) * 0.33], [0.25 * Math.sin(a), 0, -0.25 * Math.cos(a)]) });
    }
    parts.push({ name: 'gold_embassy_seal', mat: 'gold', part: at(extrude(starPoly(5, 0.03, 0.07), 0.01), [0, 0.75, 0.135], [Math.PI / 2 + 0.037, 0, 0]) });
    return parts;
  },

  seven_continents_portal() {
    const parts = [];
    parts.push({ name: 'obsidian_portal_dais', mat: 'obsidian', part: lathe([[0.4, 0], [0.4, 0.06], [0.32, 0.12], [0.0, 0.12]], 7, { smooth: false }) });
    parts.push({ name: 'gold_support_fork', mat: 'gold', part: tube([[-0.2, 0.12, 0], [-0.12, 0.24, 0], [0, 0.3, 0], [0.12, 0.24, 0], [0.2, 0.12, 0]], 0.03, 12) });
    parts.push({ name: 'gold_portal_ring', mat: 'gold', part: at(torus(0.42, 0.05, 96, 16), [0, 0.76, 0], [Math.PI / 2, 0, 0]) });
    // folded (twisted, 7-lobed) ribbon inside the ring
    const pts = []; for (let k = 0; k <= 140; k++) { const t = (k / 140) * TAU; const r = 0.28 + 0.05 * Math.cos(7 * t); pts.push([Math.cos(t) * r, 0.76 + Math.sin(t) * r, 0.06 * Math.sin(3.5 * t)]); }
    parts.push({ name: 'gold_folded_continent_ribbon', mat: 'gold', part: tube(pts, 0.012, 8, { capEnds: false }) });
    for (let c = 0; c < 7; c++) {
      const a = (c / 7) * TAU + Math.PI / 2;
      parts.push({ name: `sapphire_continent_gem_${c + 1}`, mat: 'sapphire', part: at(lathe([[0, -0.04], [0.05, 0], [0.035, 0.02], [0, 0.03]], 8, { smooth: false }), [Math.cos(a) * 0.42, 0.76 + Math.sin(a) * 0.42, 0.05], [Math.PI / 2, 0, 0]) });
    }
    parts.push({ name: 'sapphire_portal_core', mat: 'sapphire', part: at(sphere(0.1, 32, 20), [0, 0.76, 0], [0, 0, 0], [1, 1, 0.3]) });
    return parts;
  },

  vasilisa_firebird_reliquary() {
    const parts = [];
    parts.push({ name: 'obsidian_hourglass_base', mat: 'obsidian', part: lathe([[0.3, 0], [0.3, 0.06], [0.24, 0.1], [0.24, 0.14]], 6, { smooth: false }) });
    parts.push({ name: 'obsidian_hourglass_cap', mat: 'obsidian', part: lathe([[0.24, 0.84], [0.24, 0.88], [0.28, 0.92], [0.28, 0.95]], 6, { smooth: false }) });
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; parts.push({ name: `gold_frame_column_${k + 1}`, mat: 'gold', part: at(lathe([[0.018, 0], [0.026, 0.05], [0.016, 0.35], [0.026, 0.65], [0.018, 0.7]], 12, { smooth: true }), [Math.cos(a) * 0.2, 0.14, Math.sin(a) * 0.2]) }); }
    const glass = []; for (let k = 0; k <= 24; k++) { const t = k / 24; glass.push([0.02 + 0.13 * Math.pow(Math.abs(Math.cos(t * Math.PI)), 0.7), 0.15 + t * 0.68]); }
    parts.push({ name: 'sapphire_chrono_glass', mat: 'sapphire', part: lathe(glass, 40, { smooth: true }) });
    parts.push({ name: 'gold_chrono_sand_pile', mat: 'gold', part: lathe([[0.1, 0.16], [0.06, 0.22], [0.0, 0.26]], 32, { smooth: true }) });
    // firebird on the lid: body, neck/head, sweeping wings and plume tail
    parts.push({ name: 'gold_firebird_body', mat: 'gold', part: at(sphere(0.07, 20, 12), [0, 1.03, 0], [0, 0, 0.3], [1.6, 0.8, 0.8]) });
    parts.push({ name: 'gold_firebird_neck', mat: 'gold', part: tube([[0.08, 1.04, 0], [0.13, 1.1, 0], [0.14, 1.17, 0], [0.18, 1.2, 0]], (t) => 0.025 - 0.012 * t, 10) });
    parts.push({ name: 'sapphire_firebird_eye', mat: 'sapphire', part: at(sphere(0.012, 10, 6), [0.17, 1.21, 0.012]) });
    const feather = (len, w) => extrude([[0, 0], [w * 0.5, len * 0.3], [w * 0.35, len * 0.8], [0, len], [-w * 0.2, len * 0.7], [-w * 0.3, len * 0.25]], 0.012);
    for (const sgn of [-1, 1]) for (let f = 0; f < 5; f++) {
      parts.push({ name: `gold_wing_${sgn > 0 ? 'r' : 'l'}_feather_${f + 1}`, mat: 'gold', part: at(feather(0.28 - f * 0.03, 0.07), [-0.02 + f * 0.02, 1.05, sgn * 0.03], [sgn * (1.2 - f * 0.18), 0, 0.5 - f * 0.12]) });
    }
    for (let f = 0; f < 3; f++) {
      const tail = []; for (let k = 0; k <= 30; k++) { const t = k / 30; tail.push([-0.08 - t * 0.34, 1.02 + Math.sin(t * Math.PI * 1.3) * 0.12 - t * 0.2, (f - 1) * 0.04 * (1 + t * 2)]); }
      parts.push({ name: `sapphire_plume_tail_${f + 1}`, mat: f === 1 ? 'sapphire' : 'gold', part: tube(tail, (t) => 0.014 * (1 - t) + 0.004, 8) });
    }
    return parts;
  }
};

// ---------------------------------------------------------------- trophy registry (mirrors DISTRICT_QUEST_ALLOCATIONS)
export const TROPHY_REGISTRY_V80 = [
  { districtId: 'D01_METROPOLIS', signatureSku: 'SW-334', trophyName: 'Aurelian 7-DOF Chronometer Spire (.glb)', kind: 'chronometer_spire' },
  { districtId: 'D02_SHAOLIN_GREAT_WALL', signatureSku: 'HA-E01', trophyName: 'Songshan 108 Hz Bronze Cymatic Bell (.glb)', kind: 'cymatic_bell' },
  { districtId: 'D03_WORLD_MUSEUMS', signatureSku: 'W3-16', trophyName: 'Varna 4,600 BC Golden Scepter Seal (.glb)', kind: 'varna_scepter' },
  { districtId: 'D04_SYMPHONY_CINEMA_THEATER', signatureSku: 'HA-E01', trophyName: 'Plovdiv Marble Pipe-Organ Lyre (.glb)', kind: 'plovdiv_pipe_lyre' },
  { districtId: 'D05_PLANETARIUM_TELESCOPE_CP10', signatureSku: 'SW-222', trophyName: 'CP-10 6-Lens 1420 MHz Astrolabe (.glb)', kind: 'astrolabe_6lens' },
  { districtId: 'D06_GRAND_PRIX_3D_STADIUM', signatureSku: 'SW-231', trophyName: 'GP-01 31-Degree Golden Hypercar Cup (.glb)', kind: 'gp01_hypercar_cup' },
  { districtId: 'D07_BIODOME_SUBSEA_AQUARIUM', signatureSku: 'SW-270', trophyName: 'Abyssia Bioluminescent Trident Crest (.glb)', kind: 'abyssia_trident' },
  { districtId: 'D08_CASTLES_BULGARIA_HERITAGE', signatureSku: 'SW-267', trophyName: 'Solnitsata & Ovech Royal Crown (.glb)', kind: 'solnitsata_crown' },
  { districtId: 'D09_ARCHIPELAGO_MACHINE_ISLANDS', signatureSku: 'SW-335', trophyName: 'Antikythera 223-Tooth Saros Gear (.glb)', kind: 'antikythera_saros_gear' },
  { districtId: 'D10_ENTERPRISE_EMBASSY_ROW', signatureSku: 'EVO-BUILDER-333', trophyName: 'Sovereign Embassy Crystal Obelisk (.glb)', kind: 'embassy_crystal_obelisk' },
  { districtId: 'D11_177_COUNTRY_3D_EARTH', signatureSku: 'SP-20', trophyName: 'Seven-Continents Folded Portal Ring (.glb)', kind: 'seven_continents_portal' },
  { districtId: 'D12_MULTIVERSE_39_RPG_REALMS', signatureSku: '#501-X', trophyName: 'Vasilisa Firebird & Chrono-Sand Reliquary (.glb)', kind: 'vasilisa_firebird_reliquary' }
].map((t, idx) => ({ ...t, fileName: `trophy_${String(idx + 1).padStart(2, '0')}_${t.kind}.glb` }));

// ---------------------------------------------------------------- GLB writer
function buildGlb(entry) {
  const parts = DESIGNS[entry.kind]();
  const usedMats = MAT_ORDER.filter((m) => parts.some((p) => p.mat === m));
  const matIndex = Object.fromEntries(usedMats.map((m, i) => [m, i]));
  const chunks = []; let binLen = 0;
  const bufferViews = [], accessors = [], meshes = [], nodes = [];
  const pushView = (typed, target) => {
    const bytes = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
    const pad = (4 - (binLen % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); binLen += pad; }
    bufferViews.push({ buffer: 0, byteOffset: binLen, byteLength: bytes.length, target });
    chunks.push(bytes); binLen += bytes.length; return bufferViews.length - 1;
  };
  let totalV = 0, totalT = 0;
  const gmin = [Infinity, Infinity, Infinity], gmax = [-Infinity, -Infinity, -Infinity];
  for (const { name, mat, part } of parts) {
    const pos = new Float32Array(part.p.length * 3), nrm = new Float32Array(part.n.length * 3);
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    part.p.forEach((v, k) => { for (let c = 0; c < 3; c++) { pos[k * 3 + c] = v[c]; } });
    part.n.forEach((v, k) => { for (let c = 0; c < 3; c++) { nrm[k * 3 + c] = v[c]; } });
    // bounds from the float32-rounded values (glTF validator compares exactly)
    for (let k = 0; k < pos.length; k += 3) for (let c = 0; c < 3; c++) { mn[c] = Math.min(mn[c], pos[k + c]); mx[c] = Math.max(mx[c], pos[k + c]); }
    for (let c = 0; c < 3; c++) { gmin[c] = Math.min(gmin[c], mn[c]); gmax[c] = Math.max(gmax[c], mx[c]); }
    const idx = new Uint32Array(part.i);
    const pv = pushView(pos, 34962), nv = pushView(nrm, 34962), iv = pushView(idx, 34963);
    accessors.push({ bufferView: pv, componentType: 5126, count: part.p.length, type: 'VEC3', min: mn, max: mx });
    accessors.push({ bufferView: nv, componentType: 5126, count: part.n.length, type: 'VEC3' });
    accessors.push({ bufferView: iv, componentType: 5125, count: idx.length, type: 'SCALAR' });
    const a0 = accessors.length - 3;
    meshes.push({ name, primitives: [{ attributes: { POSITION: a0, NORMAL: a0 + 1 }, indices: a0 + 2, material: matIndex[mat], mode: 4 }] });
    nodes.push({ name, mesh: meshes.length - 1 });
    totalV += part.p.length; totalT += idx.length / 3;
  }
  const root = { name: entry.trophyName.replace(' (.glb)', ''), children: nodes.map((_, i) => i + 1) };
  const allNodes = [root, ...nodes];
  const gltf = {
    asset: { version: '2.0', generator: 'PROVADIA v80 Persisted Trophy Forge (scripts/v80_build_trophy_glbs.mjs)', copyright: 'A PROVADIA Production.' },
    scene: 0,
    scenes: [{ name: entry.kind, nodes: [0] }],
    nodes: allNodes,
    meshes,
    materials: usedMats.map((m) => MATERIALS[m]),
    buffers: [{ byteLength: binLen }],
    bufferViews,
    accessors,
    extras: { districtId: entry.districtId, signatureSku: entry.signatureSku, trophyName: entry.trophyName, trophyKind: entry.kind, parts: parts.length, vertices: totalV, triangles: totalT }
  };
  let json = Buffer.from(JSON.stringify(gltf), 'utf8');
  const jpad = (4 - (json.length % 4)) % 4; json = Buffer.concat([json, Buffer.alloc(jpad, 0x20)]);
  let bin = Buffer.concat(chunks); const bpad = (4 - (bin.length % 4)) % 4; bin = Buffer.concat([bin, Buffer.alloc(bpad)]);
  const header = Buffer.alloc(12); header.writeUInt32LE(0x46546C67, 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(12 + 8 + json.length + 8 + bin.length, 8);
  const jh = Buffer.alloc(8); jh.writeUInt32LE(json.length, 0); jh.writeUInt32LE(0x4E4F534A, 4);
  const bh = Buffer.alloc(8); bh.writeUInt32LE(bin.length, 0); bh.writeUInt32LE(0x004E4942, 4);
  return {
    glb: Buffer.concat([header, jh, json, bh, bin]),
    stats: { parts: parts.length, vertices: totalV, triangles: totalT, materials: usedMats, bboxMin: gmin.map((v) => +v.toFixed(4)), bboxMax: gmax.map((v) => +v.toFixed(4)) }
  };
}

// ---------------------------------------------------------------- main
function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const manifest = {
    schema: 'provadia.trophies.v80',
    generator: 'scripts/v80_build_trophy_glbs.mjs',
    deterministic: true,
    contentType: 'model/gltf-binary',
    publicBasePath: '/assets/trophies/',
    credit: 'A PROVADIA Production.',
    trophies: []
  };
  for (const entry of TROPHY_REGISTRY_V80) {
    const { glb, stats } = buildGlb(entry);
    const file = path.join(OUT_DIR, entry.fileName);
    const prev = fs.existsSync(file) ? fs.readFileSync(file) : null;
    if (!prev || !prev.equals(glb)) fs.writeFileSync(file, glb);
    manifest.trophies.push({
      districtId: entry.districtId, signatureSku: entry.signatureSku, trophyName: entry.trophyName, trophyKind: entry.kind,
      url: `/assets/trophies/${entry.fileName}`, bytes: glb.length, sha256: crypto.createHash('sha256').update(glb).digest('hex'), ...stats
    });
  }
  const mpath = path.join(OUT_DIR, 'trophies_manifest_v80.json');
  const mjson = JSON.stringify(manifest, null, 2) + '\n';
  if (!fs.existsSync(mpath) || fs.readFileSync(mpath, 'utf8') !== mjson) fs.writeFileSync(mpath, mjson);
  for (const t of manifest.trophies) console.log(`${t.url}  ${t.bytes} B  parts=${t.parts} verts=${t.vertices} tris=${t.triangles}  ${t.sha256.slice(0, 16)}`);
  console.log(`manifest -> ${mpath}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
