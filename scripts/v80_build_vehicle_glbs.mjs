#!/usr/bin/env node
// PROVADIA v80 — first-party sculpted vehicle GLB generator (World B).
// Builds 6 binary glTF 2.0 civilian vehicles from smooth parametric surfaces (loft / lathe / sweep / airfoil),
// separate named wheel nodes (WheelSteer_* -> Wheel_* spin), PBR + clearcoat lacquer, embedded procedural PNG maps.
// Usage: node scripts/v80_build_vehicle_glbs.mjs [outDir=assets/vehicles_glb]
// Peaceful civilian vehicles only (0 weapons). A PROVADIA Production.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  profile, samples, linspace, surface, superellipsoid, box, ellipsoid, lathe, cylinder, tube, torus, wing,
  MeshBuilder, M, writeGLB, normalMapFromHeight, colorMap, hash2, sgnPow, clamp, smooth, polyPath, arcPts, remat, quatY, quatX, norm
} from './v80_glb_toolkit.mjs';

const OUT = path.resolve(process.argv[2] || 'assets/vehicles_glb');
fs.mkdirSync(OUT, { recursive: true });
const TAU = Math.PI * 2;

// ------------------------------------------------------------------ procedural textures (embedded PNG)
const TEX = {
  tiles: normalMapFromHeight(256, (x, y) => {
    const n = 8; const fx = (x * n) % 1, fy = (y * n) % 1; const ix = Math.floor(x * n), iy = Math.floor(y * n);
    const edge = Math.min(fx, 1 - fx, fy, 1 - fy); const bevel = smooth(edge / 0.06);
    return bevel * (0.85 + 0.15 * hash2(ix, iy));
  }, 3.0),
  quilt: normalMapFromHeight(256, (x, y) => {
    const n = 6; const u = (x + y) * n, v = (x - y + 1) * n; const fu = u % 1, fv = v % 1;
    const d = Math.min(fu, 1 - fu, fv, 1 - fv); return smooth(d / 0.5) ** 0.6;
  }, 2.2),
  tread: normalMapFromHeight(256, (x, y) => {
    const g1 = Math.abs(((x * 4) % 1) - 0.5) < 0.04 ? 0 : 1; const sipe = Math.abs((((y * 24) + x * 2) % 1) - 0.5) < 0.06 ? 0.35 : 1;
    return g1 * sipe;
  }, 2.5),
  carbon: colorMap(128, (x, y) => {
    const n = 16; const ix = Math.floor(x * n), iy = Math.floor(y * n); const tw = ((ix + iy) >> 1) % 2;
    const f = tw ? (x * n) % 1 : (y * n) % 1; const v = 18 + 26 * Math.sin(f * Math.PI);
    return [v, v, v + 3, 255];
  })
};

// ------------------------------------------------------------------ materials
const MAT = {
  lacObsidian: { name: 'Lacquer_ObsidianBlack_Clearcoat', color: [0.012, 0.013, 0.018, 1], metal: 0.55, rough: 0.3, clearcoat: 1, clearcoatRough: 0.03 },
  lacGold: { name: 'Lacquer_ChampagneGold_Clearcoat', color: [0.8, 0.6, 0.3, 1], metal: 0.85, rough: 0.24, clearcoat: 1, clearcoatRough: 0.02 },
  lacPearl: { name: 'Lacquer_PearlWhite_Clearcoat', color: [0.88, 0.87, 0.84, 1], metal: 0.12, rough: 0.26, clearcoat: 1, clearcoatRough: 0.03 },
  lacSapphire: { name: 'Lacquer_SapphireBlue_Clearcoat', color: [0.015, 0.05, 0.18, 1], metal: 0.65, rough: 0.26, clearcoat: 1, clearcoatRough: 0.02 },
  lacCrimson: { name: 'Lacquer_RacingCrimson_Clearcoat', color: [0.5, 0.015, 0.02, 1], metal: 0.4, rough: 0.28, clearcoat: 1, clearcoatRough: 0.02 },
  glassSmoke: { name: 'Glass_SmokedTint', color: [0.04, 0.05, 0.06, 0.55], rough: 0.03, transmission: 0.6, ior: 1.5, doubleSided: true },
  glassClear: { name: 'Glass_PanoramicClear', color: [0.6, 0.78, 0.85, 0.2], rough: 0.02, transmission: 0.92, ior: 1.5, doubleSided: true },
  glassSapphire: { name: 'Sapphire_Canopy_Glass', color: [0.1, 0.27, 0.6, 0.38], rough: 0.02, transmission: 0.85, ior: 1.77, doubleSided: true },
  chrome: { name: 'Chrome_Brightwork', color: [0.95, 0.95, 0.97, 1], metal: 1, rough: 0.07 },
  gold: { name: 'BrushedGold_24k', color: [1.0, 0.76, 0.34, 1], metal: 1, rough: 0.27 },
  goldPolished: { name: 'PolishedGold_24k', color: [1.0, 0.78, 0.36, 1], metal: 1, rough: 0.1 },
  rubber: { name: 'Rubber_Tire_Tread', color: [0.028, 0.028, 0.03, 1], rough: 0.86, normalTex: 'tread', normalScale: 0.8 },
  rim: { name: 'Alloy_Rim_Forged_Gunmetal', color: [0.3, 0.31, 0.33, 1], metal: 1, rough: 0.2 },
  disc: { name: 'BrakeDisc_CarbonCeramic', color: [0.13, 0.13, 0.14, 1], metal: 0.6, rough: 0.45 },
  caliper: { name: 'BrakeCaliper_GoldLacquer', color: [0.9, 0.66, 0.25, 1], metal: 0.6, rough: 0.3, clearcoat: 1 },
  ledWhite: { name: 'Emissive_LED_White', color: [1, 1, 1, 1], emissive: [1, 0.95, 0.86], emissiveStrength: 6 },
  ledRed: { name: 'Emissive_TailLight_Red', color: [0.3, 0.0, 0.0, 1], emissive: [1, 0.04, 0.03], emissiveStrength: 5 },
  ledAmber: { name: 'Emissive_Amber_Destination', color: [0.3, 0.15, 0.0, 1], emissive: [1, 0.62, 0.15], emissiveStrength: 3 },
  ledWarm: { name: 'Emissive_Warm_Cove_Light', color: [1, 0.9, 0.7, 1], emissive: [1, 0.78, 0.5], emissiveStrength: 3.5 },
  trimBlack: { name: 'Trim_GlossObsidian', color: [0.015, 0.015, 0.018, 1], metal: 0.3, rough: 0.2 },
  carbon: { name: 'CarbonFiber_Weave_Clearcoat', color: [1, 1, 1, 1], baseTex: 'carbon', metal: 0.3, rough: 0.32, clearcoat: 1, clearcoatRough: 0.05 },
  leatherCognac: { name: 'Leather_Cognac_Quilted', color: [0.42, 0.19, 0.08, 1], rough: 0.55, normalTex: 'quilt', normalScale: 0.9 },
  leatherIvory: { name: 'Leather_Ivory_Quilted', color: [0.86, 0.8, 0.7, 1], rough: 0.55, normalTex: 'quilt', normalScale: 0.9 },
  suede: { name: 'Interior_Obsidian_Suede', color: [0.03, 0.03, 0.035, 1], rough: 0.92 },
  screen: { name: 'Screen_Emissive_Cyan', color: [0.0, 0.04, 0.05, 1], emissive: [0.2, 0.8, 1.0], emissiveStrength: 2.4 },
  carpet: { name: 'Carpet_Burgundy_Wool', color: [0.24, 0.03, 0.05, 1], rough: 0.96 },
  walnut: { name: 'Wood_Walnut_Gloss', color: [0.24, 0.12, 0.05, 1], rough: 0.32, clearcoat: 0.8, clearcoatRough: 0.1 },
  travertine: { name: 'Stone_Travertine_Honed', color: [0.84, 0.77, 0.64, 1], rough: 0.6 },
  titanium: { name: 'Titanium_Thermal_Plating', color: [0.62, 0.63, 0.66, 1], metal: 0.85, rough: 0.34, normalTex: 'tiles', normalScale: 0.3 },
  obsidianTiles: { name: 'Obsidian_Thermal_Tiles', color: [0.02, 0.02, 0.024, 1], metal: 0.2, rough: 0.48, normalTex: 'tiles', normalScale: 0.7 },
  niobium: { name: 'PropulsionBell_Niobium', color: [0.2, 0.19, 0.22, 1], metal: 1, rough: 0.33 },
  throat: { name: 'PropulsionBell_Throat_Glow', color: [0.25, 0.1, 0.04, 1], emissive: [1, 0.48, 0.16], emissiveStrength: 2 },
  ivoryPanel: { name: 'Cabin_Ivory_Panel', color: [0.9, 0.87, 0.8, 1], rough: 0.55 },
  bellows: { name: 'Bellows_Rubber', color: [0.045, 0.045, 0.05, 1], rough: 0.82 },
  gunmetal: { name: 'Undercarriage_Gunmetal', color: [0.1, 0.1, 0.11, 1], metal: 0.8, rough: 0.42 },
  floorTeak: { name: 'Floor_Teak_Satin', color: [0.42, 0.25, 0.12, 1], rough: 0.45 }
};

// ------------------------------------------------------------------ helpers
const results = [];
function save(file, name, rootNodes, extras) {
  const { glb, stats } = writeGLB({ name, rootNodes, materials: MAT, textures: neededTextures(rootNodes), copyright: 'A PROVADIA Production — first-party procedural model (scripts/v80_build_vehicle_glbs.mjs), 2026', extras });
  const p = path.join(OUT, file);
  fs.writeFileSync(p, glb);
  results.push({ file: p, bytes: glb.length, sha256: crypto.createHash('sha256').update(glb).digest('hex'), ...stats });
  console.log(`[v80-glb] ${file}  ${(glb.length / 1024).toFixed(0)} KB  verts=${stats.vertices} tris=${stats.triangles} nodes=${stats.nodes}`);
}
function neededTextures(rootNodes) {
  const keys = new Set();
  const walk = (n) => { if (n.mesh) for (const k of Object.keys(n.mesh.prims)) { const m = MAT[k]; if (m?.normalTex) keys.add(m.normalTex); if (m?.baseTex) keys.add(m.baseTex); } (n.children || []).forEach(walk); };
  rootNodes.forEach(walk);
  const out = {}; for (const k of keys) out[k] = TEX[k]; return out;
}
// bisection: find v in [lo,hi] where sectionY(v) == y (monotone segment)
function vForY(secY, y, lo, hi) { let a = lo, b = hi; const ya = secY(a); for (let i = 0; i < 40; i++) { const m = (a + b) / 2; const ym = secY(m); if ((ym - y) * (ya - y) > 0) a = m; else b = m; } return (a + b) / 2; }

// Superellipse car-style body: x exponent nX, top/bottom exponents; v=0 bottom centre, .25 = +X, .5 = top, .75 = -X.
function makeBody(spec) {
  const W = profile(spec.W), B = profile(spec.B), T = profile(spec.T);
  const nX = spec.nX ?? 2.4, nTop = spec.nTop ?? 2.2, nBot = spec.nBot ?? 4.5, tumble = spec.tumble ?? 0.1, mid = spec.midFrac ?? 0.42, tuck = spec.tuck ?? 0.1;
  const arches = spec.arches || [];
  const bottomAt = (z) => { let b = B(z); for (const a of arches) { const dz = z - a.z; if (Math.abs(dz) < a.r) b = Math.max(b, a.y + Math.sqrt(a.r * a.r - dz * dz)); } return b; };
  const params = (z) => { const t = T(z); const b = Math.min(bottomAt(z), t - 0.02); return { w: W(z), t, b, ym: b + (t - b) * mid }; };
  const section = (z, v, sx = 1) => {
    const a = -Math.PI / 2 + TAU * v; const c = Math.cos(a), s = Math.sin(a);
    const { w, t, b, ym } = params(z);
    let x = w * sgnPow(c, 2 / nX); if (s > 0) x *= 1 - tumble * s * s; else x *= 1 - tuck * s * s;
    const y = s >= 0 ? ym + (t - ym) * Math.pow(s, 2 / nTop) : ym - (ym - b) * Math.pow(-s, 2 / nBot);
    return [x * sx, y, z];
  };
  // body surface height at |x| = xq on the top half
  const topYAt = (z, xq) => {
    const { w, t, ym } = params(z);
    let lo = 0, hi = 1; // s
    for (let i = 0; i < 36; i++) { const s = (lo + hi) / 2; const c = Math.sqrt(1 - s * s); const x = w * Math.pow(c, 2 / nX) * (1 - tumble * s * s); if (x > xq) lo = s; else hi = s; }
    const s = (lo + hi) / 2; return ym + (t - ym) * Math.pow(s, 2 / nTop);
  };
  return { W, B, T, section, bottomAt, params, topYAt, nX, nTop, nBot, tumble };
}
function makeGreenhouse(body, spec) {
  const R = profile(spec.R), Wb = profile(spec.Wb); const ng = spec.ng ?? 2.3, ngy = spec.ngy ?? 2.0, taper = spec.taper ?? 0.2;
  const fn = (z, v, sx = 1, dy = 0) => {
    const a = Math.PI * v; const c = Math.cos(a), s = Math.sin(a);
    const wb = Wb(z); const yb = body.topYAt(z, wb) - 0.012; const r = Math.max(R(z), yb + 0.0005);
    const x = wb * sgnPow(c, 2 / ng) * (1 - taper * s * s);
    const y = yb + (r - yb) * Math.pow(Math.max(s, 0), 2 / ngy);
    return [x * sx, y + dy, z];
  };
  return { fn, R, Wb };
}

// ------------------------------------------------------------------ wheels
function tireProfile(R, rimR, w) {
  const hw = w / 2, rr = Math.min(0.045, (R - rimR) * 0.35);
  const P = [[rimR + 0.004, -hw * 0.84], [rimR + (R - rimR) * 0.5, -hw]];
  for (let i = 0; i <= 6; i++) { const th = (i / 6) * Math.PI / 2; P.push([R - rr + rr * Math.sin(th), -hw + rr - rr * Math.cos(th)]); }
  P.push([R, 0]);
  for (let i = 6; i >= 0; i--) { const th = (i / 6) * Math.PI / 2; P.push([R - rr + rr * Math.sin(th), hw - rr + rr * Math.cos(th)]); }
  P.push([rimR + (R - rimR) * 0.5, hw], [rimR + 0.004, hw * 0.84]);
  return polyPath(P);
}
function buildWheel(name, { R, w, rimR, spokes = 5, rimMat = 'rim', capMat = 'goldPolished', discR = null, racing = false }) {
  const mb = new MeshBuilder(name);
  const toX = M.Rz(-Math.PI / 2); // lathe axis Y -> X
  const tp = tireProfile(R, rimR, w);
  const tire = lathe((t) => { const [r, x] = tp.fn(t); return [r, x]; }, tp.ts, 64, 'rubber', { uvFn: (t, v) => [t, v * 10] });
  mb.add(tire, toX);
  // rim barrel + lip
  mb.add(lathe((t) => [rimR - 0.006, lerpN(-w * 0.42, w * 0.42, t)], [0, 1], 48, rimMat, { orient: 'in' }), toX);
  mb.add(torus(rimR - 0.004, 0.012, 'chrome', 48, 8), M.chain(M.T(w * 0.43, 0, 0), M.Ry(Math.PI / 2)));
  // spokes (twin), hub, gold centre cap
  const nSp = spokes;
  for (let i = 0; i < nSp; i++) {
    for (const off of racing ? [0] : [-0.09, 0.09]) {
      const a = (i / nSp) * TAU + off;
      const sp = superellipsoid(0.018, (rimR - 0.075) / 2, racing ? 0.03 : 0.02, 0.35, 0.35, 8, rimMat);
      mb.add(sp, M.chain(M.Rx(a), M.T(w * 0.34, 0.075 + (rimR - 0.075) / 2, 0), M.Rz(0.12)));
    }
  }
  mb.add(lathe((t) => [0.085 * Math.sin(t * Math.PI / 2 + 0.0001), w * 0.3 + 0.05 * Math.cos(t * Math.PI / 2)], linspace(0, 1, 6), 24, rimMat), toX);
  mb.add(ellipsoid(0.03, 0.045, 0.045, capMat, 12), M.T(w * 0.36, 0, 0));
  // inner hub-carrier dish (closes the inboard view)
  mb.add(lathe((t) => [rimR * 0.985 * t, -w * 0.3], linspace(0, 1, 4), 40, 'gunmetal', { orient: [0, -1, 0] }), toX);
  // brake disc (spins with wheel)
  const dr = discR ?? rimR * 0.8;
  mb.add(cylinder(dr, 0.028, 'disc', 40), M.chain(M.T(w * 0.06, 0, 0), toX));
  return mb;
}
function lerpN(a, b, t) { return a + (b - a) * t; }
function buildCaliper(name, rimR, w) {
  const mb = new MeshBuilder(name);
  mb.add(superellipsoid(0.03, 0.11, 0.06, 0.3, 0.3, 10, 'caliper'), M.chain(M.Rx(-0.7), M.T(w * 0.1, rimR * 0.7, 0)));
  return mb;
}
function wheelNodes(wheelMB, caliperMB, list) {
  // list: [{id:'FL', x, y, z, steer:true}]
  return list.map((wd) => {
    const right = wd.x < 0;
    return {
      name: `WheelSteer_${wd.id}`,
      translation: [wd.x, wd.y, wd.z],
      rotation: right ? quatY(Math.PI) : undefined,
      extras: { steer: !!wd.steer, baseYaw: right ? Math.PI : 0, side: right ? 'R' : 'L' },
      children: [
        { name: `Wheel_${wd.id}`, mesh: wheelMB, extras: { spin: true, spinSign: right ? -1 : 1, radius: wd.r } },
        ...(caliperMB ? [{ name: `Caliper_${wd.id}`, mesh: caliperMB }] : [])
      ]
    };
  });
}

// seats ------------------------------------------------------------
function seat(mb, x, y, z, yaw, { w = 0.5, mat = 'leatherCognac', back = 0.62, bucket = false, frameMat = 'chrome', recline = 0.22 } = {}) {
  const base = M.chain(M.T(x, y, z), M.Ry(yaw));
  mb.add(superellipsoid(w / 2, 0.065, 0.25, 0.25, 0.25, 7, mat), M.chain(base, M.T(0, 0.065, 0)));
  mb.add(superellipsoid(w / 2 * 0.98, back / 2, 0.06, 0.25, 0.25, 7, mat), M.chain(base, M.T(0, 0.1, -0.25), M.Rx(-recline), M.T(0, back / 2, 0)));
  if (bucket) {
    for (const sx of [-1, 1]) mb.add(superellipsoid(0.05, 0.12, 0.24, 0.3, 0.3, 6, mat), M.chain(base, M.T(sx * (w / 2), 0.12, -0.02)));
  } else {
    for (const sx of [-1, 1]) mb.add(superellipsoid(0.035, 0.05, 0.22, 0.3, 0.3, 5, mat), M.chain(base, M.T(sx * (w / 2 + 0.03), 0.22, 0)));
    mb.add(superellipsoid(w / 2 * 0.4, 0.07, 0.05, 0.4, 0.4, 6, mat), M.chain(base, M.T(0, 0.12, -0.28), M.Rx(-recline), M.T(0, back + 0.05, 0)));
  }
  if (frameMat) mb.add(superellipsoid(0.04, Math.max(0.02, y > 0.05 ? 0.1 : 0.02), 0.04, 0.5, 0.5, 4, frameMat), M.chain(base, M.T(0, -0.06, 0)));
}
function steeringWheel(mb, x, y, z, tilt, r = 0.18) {
  const base = M.chain(M.T(x, y, z), M.Rx(tilt));
  mb.add(torus(r, 0.017, 'leatherCognac', 40, 10), base);
  mb.add(cylinder(0.05, 0.05, 'goldPolished', 16), M.chain(base, M.Rx(Math.PI / 2), M.T(0, -0.04, 0)));
  for (const a of [Math.PI / 2 * 0 + 0, Math.PI, -Math.PI / 2]) mb.add(superellipsoid(r / 2, 0.012, 0.018, 0.4, 0.4, 6, 'trimBlack'), M.chain(base, M.Rz(a), M.T(r / 2, 0, 0)));
}

// =====================================================================================
// 1. LUXURY GT COUPE — "PROVADIA Aurelian GT"
// =====================================================================================
function buildCar(kind) {
  const isSedan = kind === 'sedan';
  const R = isSedan ? 0.37 : 0.36, rimR = isSedan ? 0.27 : 0.272, tw = isSedan ? 0.255 : 0.285;
  const zf = isSedan ? 1.72 : 1.4, zr = isSedan ? -1.45 : -1.36, tx = isSedan ? 0.83 : 0.845;
  const zMin = isSedan ? -2.58 : -2.3, zMax = isSedan ? 2.72 : 2.32;
  const lac = isSedan ? 'lacSapphire' : 'lacObsidian';
  const arches = [{ z: zf, r: R + 0.055, y: R - 0.06 }, { z: zr, r: R + 0.055, y: R - 0.06 }];
  const body = isSedan
    ? makeBody({
      W: [[zMin, 0.05], [zMin + 0.03, 0.7], [zMin + 0.14, 0.93], [-2.1, 0.98], [-1.45, 0.995], [0, 0.985], [1.72, 0.99], [2.3, 0.965], [2.58, 0.9], [2.69, 0.74], [zMax, 0.05]],
      B: [[zMin, 0.48], [zMin + 0.12, 0.3], [-2.1, 0.18], [0, 0.16], [2.2, 0.17], [2.55, 0.22], [zMax, 0.36]],
      T: [[zMin, 0.7], [zMin + 0.05, 0.94], [zMin + 0.25, 1.02], [-1.6, 1.03], [1.15, 1.0], [1.8, 0.97], [2.35, 0.93], [2.6, 0.86], [zMax, 0.6]],
      nX: 3.4, nTop: 2.9, nBot: 5, tumble: 0.1, tuck: 0.1, midFrac: 0.48, arches
    })
    : makeBody({
      W: [[zMin, 0.05], [zMin + 0.03, 0.66], [zMin + 0.12, 0.88], [-1.9, 0.975], [-1.36, 1.0], [-0.6, 0.955], [0.3, 0.95], [1.0, 0.975], [1.4, 0.99], [1.9, 0.95], [2.2, 0.87], [2.29, 0.7], [zMax, 0.05]],
      B: [[zMin, 0.42], [zMin + 0.1, 0.3], [-1.9, 0.15], [0, 0.12], [1.9, 0.13], [2.18, 0.16], [2.3, 0.22], [zMax, 0.3]],
      T: [[zMin, 0.66], [zMin + 0.05, 0.86], [-2.05, 0.94], [-1.5, 0.93], [-0.9, 0.92], [0.75, 0.9], [1.4, 0.82], [1.9, 0.73], [2.15, 0.65], [2.27, 0.56], [zMax, 0.44]],
      nX: 2.9, nTop: 2.35, nBot: 4.8, tumble: 0.15, tuck: 0.13, midFrac: 0.42, arches
    });
  const gh = isSedan
    ? makeGreenhouse(body, { R: [[1.15, 0], [0.85, 1.25], [0.5, 1.44], [0, 1.49], [-0.7, 1.48], [-1.15, 1.42], [-1.45, 1.26], [-1.62, 0]], Wb: [[1.15, 0.64], [0.6, 0.8], [-0.6, 0.8], [-1.3, 0.74], [-1.62, 0.66]], ng: 2.9, ngy: 2.6, taper: 0.15 })
    : makeGreenhouse(body, { R: [[0.82, 0], [0.55, 1.04], [0.25, 1.19], [-0.1, 1.265], [-0.5, 1.245], [-0.9, 1.15], [-1.3, 1.02], [-1.7, 0.94], [-1.9, 0]], Wb: [[0.82, 0.58], [0.5, 0.74], [0, 0.76], [-0.8, 0.72], [-1.4, 0.58], [-1.9, 0.42]], ng: 2.4, ngy: 2.1, taper: 0.2 });
  const ghZ0 = isSedan ? -1.62 : -1.9, ghZ1 = isSedan ? 1.15 : 0.82;
  const roofZ = isSedan ? [-1.05, 0.55] : [-0.95, 0.32];

  const bodyMB = new MeshBuilder(`${kind}_body`);
  const us = samples(zMin, zMax, 190, [zMin + 0.055, zMin + 0.095, zf - R - 0.055, zf + R + 0.055, zr - R - 0.055, zr + R + 0.055, zMax - 0.3, zMax - 0.08, zMin + 0.16, zMin + 0.06, -1.8, 1.9]);
  const lightV = [0.335, 0.39, 0.61, 0.665, 0.262, 0.27, 0.73, 0.738, 0.18, 0.82, 0.12, 0.88];
  const vs = samples(0, 1, 72, lightV);
  const headZ0 = zMax - (isSedan ? 0.34 : 0.3), headZ1 = zMax - (isSedan ? 0.1 : 0.08);
  bodyMB.add(surface((z, v) => body.section(z, v), us, vs, {
    closedV: true, orient: 'out',
    uvFn: (z, v) => [z, v * 4],
    classify: (z, v) => {
      const sideV = Math.abs(v - 0.5); // 0 top .. 0.5 bottom
      if (z > headZ0 && z < headZ1 && ((v > 0.335 && v < 0.39) || (v > 0.61 && v < 0.665))) return 'ledWhite';
      if (z < zMin + 0.095 && z > zMin + 0.055 && v > 0.3 && v < 0.7) return 'ledRed';
      if (z > zMax - 0.12 && (v < 0.12 || v > 0.88)) return isSedan ? 'chrome' : 'trimBlack';
      if (z > -1.8 && z < 1.9 && ((v > 0.262 && v < 0.27) || (v > 0.73 && v < 0.738))) return 'gold';
      if (sideV > 0.32) return 'carbon';
      return lac;
    }
  }));
  // chassis tub (inner arch walls / underbody)
  const tubW = (z) => Math.min(body.W(z) - 0.3, tx - tw / 2 - 0.03);
  bodyMB.add(surface((z, v) => {
    const a = -Math.PI / 2 + TAU * v; const c = Math.cos(a), s = Math.sin(a);
    const w = Math.max(0.05, tubW(z)); const t = Math.min(body.T(z) - 0.1, R + 0.32); const b = 0.15;
    return [w * sgnPow(c, 0.5), (b + t) / 2 + ((t - b) / 2) * sgnPow(s, 0.5), z];
  }, samples(zMin + 0.25, zMax - 0.3, 40), samples(0, 1, 24), { closedV: true, orient: 'out', mat: 'trimBlack' }));
  // greenhouse (glass + body-colour roof)
  const ghUs = samples(ghZ0, ghZ1, 90, roofZ);
  const ghVs = samples(0, 1, 48, [0.32, 0.68]);
  bodyMB.add(surface((z, v) => gh.fn(z, v), ghUs, ghVs, {
    orient: [0, 1, 0],
    classify: (z, v) => (z > roofZ[0] && z < roofZ[1] && v > 0.32 && v < 0.68 ? lac : 'glassSmoke')
  }));
  // beltline chrome trims
  for (const side of [1, -1]) {
    const path = (t) => { const z = ghZ0 + (ghZ1 - ghZ0) * t; const p = gh.fn(z, side > 0 ? 0 : 1); return [p[0] + side * 0.004, p[1] + 0.004, z]; };
    bodyMB.add(tube(path, 0.009, linspace(0.02, 0.98, 60), 6, 'chrome'));
  }
  // interior shells: door cards + headliner + floor
  const cab0 = ghZ0 + 0.35, cab1 = ghZ1 - 0.05;
  for (const [v0, v1, dir] of [[0.19, 0.3, [-1, 0, 0]], [0.7, 0.81, [1, 0, 0]]]) {
    bodyMB.add(surface((z, v) => body.section(z, v, 0.93), samples(cab0, cab1, 30), samples(v0, v1, 10), { orient: dir, mat: isSedan ? 'leatherIvory' : 'leatherCognac' }));
  }
  bodyMB.add(surface((z, v) => gh.fn(z, v, 0.95, -0.025), samples(roofZ[0], roofZ[1], 20), samples(0.3, 0.7, 12), { orient: [0, -1, 0], mat: 'suede' }));
  bodyMB.add(box(1.6, 0.06, cab1 - cab0, 'carpet', 0.15), M.T(0, 0.24, (cab0 + cab1) / 2));
  // mirrors, exhausts, lights detail, emblem
  for (const s of [1, -1]) {
    const mz = ghZ1 - 0.2, wbm = gh.Wb(mz), my = body.topYAt(mz, wbm) + 0.1;
    bodyMB.add(ellipsoid(0.1, 0.055, 0.075, lac, 14), M.T(s * (wbm + 0.2), my, mz - 0.03));
    bodyMB.add(superellipsoid(0.1, 0.012, 0.025, 0.5, 0.5, 6, lac), M.T(s * (wbm + 0.08), my - 0.03, mz));
    bodyMB.add(lathe((t) => [0.045 - 0.006 * t, -t * 0.12], [0, 1], 20, 'chrome', { orient: 'out' }), M.chain(M.T(s * 0.48, 0.27, zMin + 0.1), M.Rx(Math.PI / 2)));
  }
  bodyMB.add(ellipsoid(0.07, 0.04, 0.01, 'goldPolished', 12), M.T(0, body.params(zMax - 0.06).ym + 0.05, zMax - 0.035));
  // interior: seats, dash, steering wheel, console, screen
  const seatY = 0.27;
  const frontSeatZ = isSedan ? 0.05 : -0.18;
  seat(bodyMB, 0.38, seatY, frontSeatZ, 0, { w: 0.5, mat: isSedan ? 'leatherIvory' : 'leatherCognac', bucket: !isSedan, back: 0.66, frameMat: null });
  seat(bodyMB, -0.38, seatY, frontSeatZ, 0, { w: 0.5, mat: isSedan ? 'leatherIvory' : 'leatherCognac', bucket: !isSedan, back: 0.66, frameMat: null });
  if (isSedan) { seat(bodyMB, 0.4, seatY + 0.02, -0.95, 0, { w: 0.55, mat: 'leatherIvory', back: 0.7, frameMat: null, recline: 0.3 }); seat(bodyMB, -0.4, seatY + 0.02, -0.95, 0, { w: 0.55, mat: 'leatherIvory', back: 0.7, frameMat: null, recline: 0.3 }); bodyMB.add(box(0.22, 0.32, 0.6, 'walnut', 0.2), M.T(0, 0.45, -0.95)); }
  const dashZ = Math.min(frontSeatZ + 0.78, ghZ1 - 0.22);
  bodyMB.add(superellipsoid(0.6, 0.09, 0.17, 0.25, 0.3, 14, 'suede'), M.T(0, 0.8, dashZ));
  bodyMB.add(superellipsoid(0.58, 0.012, 0.03, 0.3, 0.3, 8, 'gold'), M.T(0, 0.84, dashZ - 0.17));
  bodyMB.add(box(0.36, 0.13, 0.012, 'screen', 0.15), M.chain(M.T(0, 0.93, dashZ - 0.12), M.Rx(-0.35)));
  bodyMB.add(box(0.2, 0.22, 0.85, 'walnut', 0.25), M.T(0, 0.42, frontSeatZ + 0.25));
  steeringWheel(bodyMB, 0.38, 0.8, dashZ - 0.26, -0.45, 0.18);

  const wheelMB = buildWheel(`${kind}_wheel`, { R, w: tw, rimR, spokes: isSedan ? 7 : 5 });
  const calMB = buildCaliper(`${kind}_caliper`, rimR, tw);
  const wy = R;
  const root = {
    name: isSedan ? 'PROVADIA_Sovereign_Limousine_Sedan' : 'PROVADIA_Aurelian_GT_Coupe',
    extras: {
      provadiaVehicle: {
        kind: isSedan ? 'LUXURY_SEDAN' : 'LUXURY_GT_COUPE', regime: 'REGIME_B_VEHICLE', civilian: true, weapons: 0,
        lengthM: +(zMax - zMin).toFixed(3), wheelRadiusM: R, wheelbaseM: +(zf - zr).toFixed(3), trackM: tx * 2,
        driverEye: [0.38, 1.08, frontSeatZ - 0.02], seats: [[0.38, seatY, frontSeatZ, 0], [-0.38, seatY, frontSeatZ, 0]]
      }
    },
    children: [
      { name: 'Body', mesh: bodyMB },
      ...wheelNodes(wheelMB, calMB, [
        { id: 'FL', x: tx, y: wy, z: zf, steer: true, r: R }, { id: 'FR', x: -tx, y: wy, z: zf, steer: true, r: R },
        { id: 'RL', x: tx, y: wy, z: zr, r: R }, { id: 'RR', x: -tx, y: wy, z: zr, r: R }
      ])
    ]
  };
  save(isSedan ? 'provadia_sovereign_luxury_sedan_v80.glb' : 'provadia_aurelian_gt_coupe_v80.glb', root.name, [root]);
}

// =====================================================================================
// 3. OPEN-WHEEL GP-01 RACE CAR
// =====================================================================================
function buildGP01() {
  const mb = new MeshBuilder('gp01_chassis');
  const R = 0.36, zf = 1.75, zr = -1.85, txF = 0.82, txR = 0.8;
  // monocoque / nose / engine cover loft
  const W = profile([[-2.15, 0.05], [-2.1, 0.22], [-1.6, 0.3], [-0.8, 0.42], [-0.1, 0.45], [0.6, 0.38], [1.3, 0.22], [2.1, 0.14], [2.55, 0.1], [2.62, 0.02]]);
  const T = profile([[-2.15, 0.45], [-2.1, 0.55], [-1.5, 0.62], [-0.9, 0.9], [-0.55, 1.02], [-0.35, 0.98], [-0.2, 0.68], [0.45, 0.66], [0.7, 0.7], [1.4, 0.52], [2.2, 0.34], [2.62, 0.25]]);
  const B = profile([[-2.15, 0.2], [-2.0, 0.08], [1.0, 0.08], [1.6, 0.14], [2.4, 0.15], [2.62, 0.2]]);
  const sec = (z, v) => {
    const a = -Math.PI / 2 + TAU * v; const c = Math.cos(a), s = Math.sin(a);
    const w = W(z), t = T(z), b = B(z), ym = b + (t - b) * 0.45;
    const x = w * sgnPow(c, 2 / 2.6) * (s > 0 ? 1 - 0.25 * s * s : 1);
    const y = s >= 0 ? ym + (t - ym) * Math.pow(s, 2 / 2.4) : ym - (ym - b) * Math.pow(-s, 2 / 5);
    return [x, y, z];
  };
  mb.add(surface(sec, samples(-2.15, 2.62, 150, [-0.2, 0.5, 2.25]), samples(0, 1, 56, [0.35, 0.65, 0.23, 0.27, 0.73, 0.77]), {
    closedV: true, orient: 'out', uvFn: (z, v) => [z, v * 3],
    classify: (z, v) => {
      if (z > -0.2 && z < 0.5 && v > 0.35 && v < 0.65) return 'suede'; // open cockpit tub
      if ((v > 0.23 && v < 0.27) || (v > 0.73 && v < 0.77)) return 'gold';
      if (z > 2.25) return 'goldPolished';
      if (v < 0.18 || v > 0.82) return 'carbon';
      return 'lacObsidian';
    }
  }));
  // sidepods
  for (const s of [1, -1]) {
    const pw = profile([[-1.55, 0.04], [-1.4, 0.18], [-0.6, 0.26], [0.1, 0.27], [0.45, 0.22], [0.55, 0.05]]);
    const pt = profile([[-1.55, 0.3], [-1.0, 0.45], [0.0, 0.62], [0.45, 0.6], [0.55, 0.42]]);
    mb.add(surface((z, v) => {
      const a = -Math.PI / 2 + TAU * v; const c = Math.cos(a), si = Math.sin(a);
      const w = pw(z), t = pt(z), b = 0.12, ym = (t + b) / 2;
      return [s * (0.5 + w * 0.1) + w * sgnPow(c, 2 / 3), si >= 0 ? ym + (t - ym) * Math.pow(si, 2 / 2.5) : ym - (ym - b) * Math.pow(-si, 0.5), z];
    }, samples(-1.55, 0.55, 50), samples(0, 1, 32, [0.2, 0.3, 0.7, 0.8]), { closedV: true, orient: 'out', classify: (z, v) => (v > 0.45 && v < 0.55 && z > 0.3 ? 'trimBlack' : (v < 0.2 || v > 0.8 ? 'carbon' : 'lacGold')) }));
  }
  // floor plank
  mb.add(superellipsoid(0.72, 0.022, 1.45, 0.15, 0.3, 14, 'carbon'), M.T(0, 0.07, -0.45));
  // front wing (2 elements) + endplates
  const fwing = (yOff, zOff, chord) => wing((s) => ({ le: [-0.95 + 1.9 * s, 0.13 + yOff, 2.62 + zOff], chord, thick: 0.1, chordDir: norm([0, -0.12, -1]), thickDir: [0, 1, 0] }), linspace(0, 1, 30), 28, (s, v, c, xc) => (xc < 0.08 ? 'gold' : 'carbon'));
  mb.add(fwing(0, 0, 0.32)); mb.add(fwing(0.07, -0.25, 0.18));
  for (const s of [1, -1]) mb.add(superellipsoid(0.012, 0.11, 0.3, 0.2, 0.2, 8, 'lacGold'), M.T(s * 0.96, 0.18, 2.42));
  // rear wing + endplates + pylon
  const rwing = (y, z, chord) => wing((s) => ({ le: [-0.52 + 1.04 * s, y, z], chord, thick: 0.12, chordDir: norm([0, 0.18, -1]), thickDir: [0, 1, 0] }), linspace(0, 1, 24), 28, (s, v, c, xc) => (xc < 0.08 ? 'gold' : 'carbon'));
  mb.add(rwing(0.86, -1.95, 0.36)); mb.add(rwing(0.99, -2.22, 0.2));
  for (const s of [1, -1]) mb.add(superellipsoid(0.012, 0.22, 0.36, 0.2, 0.2, 8, 'lacObsidian'), M.T(s * 0.53, 0.85, -2.15));
  mb.add(superellipsoid(0.02, 0.18, 0.12, 0.3, 0.3, 8, 'carbon'), M.T(0, 0.72, -2.05));
  // halo (titanium safety arc, civilian racing)
  const halo = (t) => {
    if (t < 0.5) { const a = (t / 0.5) * Math.PI; return [0.33 * Math.cos(a), 0.92 + 0.04 * Math.sin(a), -0.28 + 0.6 * Math.sin(a) * 0.95]; }
    const k = (t - 0.5) / 0.5; return [0, 0.96 - 0.22 * k, 0.29 + 0.3 * k];
  };
  mb.add(tube((t) => { const a = t * Math.PI; return [0.33 * Math.cos(a), 0.93 + 0.03 * Math.sin(a), -0.25 + 0.55 * Math.sin(a)]; }, 0.022, linspace(0, 1, 30), 10, 'chrome'));
  mb.add(tube((t) => [0, 0.955 - 0.25 * t, 0.3 + 0.32 * t], 0.022, linspace(0, 1, 8), 10, 'chrome'));
  void halo;
  for (const s of [1, -1]) mb.add(tube((t) => [s * (0.33 - 0.05 * t), 0.93 - 0.25 * t, -0.25 - 0.03 * t], 0.02, linspace(0, 1, 6), 8, 'chrome'));
  // suspension wishbones (to wheel hubs)
  for (const [z, tx] of [[zf, txF], [zr, txR]]) for (const s of [1, -1]) for (const [y0, y1, dz] of [[0.3, 0.3, 0.12], [0.3, 0.3, -0.12], [0.48, 0.45, 0.1], [0.48, 0.45, -0.1]]) {
    mb.add(tube((t) => [s * (0.3 + (tx - 0.42) * t), y0 + (y1 - y0) * t, z + dz * (1 - t)], 0.014, [0, 1], 6, 'carbon'));
  }
  // cockpit: seat, wheel, screen
  seat(mb, 0, 0.12, -0.12, 0, { w: 0.42, mat: 'suede', bucket: true, back: 0.55, frameMat: null, recline: 0.6 });
  steeringWheel(mb, 0, 0.6, 0.38, -0.25, 0.13);
  mb.add(box(0.14, 0.06, 0.01, 'screen', 0.2), M.chain(M.T(0, 0.64, 0.4), M.Rx(-0.25)));
  // airbox intake + rain light
  mb.add(ellipsoid(0.1, 0.08, 0.04, 'trimBlack', 12), M.T(0, 1.0, -0.47));
  mb.add(box(0.12, 0.05, 0.02, 'ledRed', 0.2), M.T(0, 0.3, -2.17));

  const wheelF = buildWheel('gp01_wheel_front', { R, w: 0.3, rimR: 0.23, spokes: 10, racing: true, rimMat: 'trimBlack', capMat: 'gold' });
  const wheelR = buildWheel('gp01_wheel_rear', { R: R + 0.01, w: 0.4, rimR: 0.23, spokes: 10, racing: true, rimMat: 'trimBlack', capMat: 'gold' });
  const root = {
    name: 'PROVADIA_GP01_OpenWheel_RaceCar',
    extras: { provadiaVehicle: { kind: 'GP01_OPEN_WHEEL_RACE_CAR', regime: 'REGIME_B_VEHICLE', civilian: true, weapons: 0, lengthM: 4.77, wheelRadiusM: R, wheelbaseM: zf - zr, trackM: 1.64, driverEye: [0, 0.98, -0.1], seats: [[0, 0.12, -0.12, 0]] } },
    children: [
      { name: 'Body', mesh: mb },
      ...wheelNodes(wheelF, null, [{ id: 'FL', x: txF, y: R, z: zf, steer: true, r: R }, { id: 'FR', x: -txF, y: R, z: zf, steer: true, r: R }]),
      ...wheelNodes(wheelR, null, [{ id: 'RL', x: txR, y: R + 0.01, z: zr, r: R + 0.01 }, { id: 'RR', x: -txR, y: R + 0.01, z: zr, r: R + 0.01 }])
    ]
  };
  save('provadia_gp01_open_wheel_race_car_v80.glb', root.name, [root]);
}

// =====================================================================================
// Boxy-rounded section (bus / tram) with ring-cap ends
// =====================================================================================
function roundedRect(W, y0, y1, rb, rt) {
  const P = [[0, y0], [W - rb, y0], ...arcPts(W - rb, y0 + rb, rb, -Math.PI / 2, 0, 8).slice(1), [W, y1 - rt], ...arcPts(W - rt, y1 - rt, rt, 0, Math.PI / 2, 12).slice(1), [-(W - rt), y1], ...arcPts(-(W - rt), y1 - rt, rt, Math.PI / 2, Math.PI, 12).slice(1), [-W, y0 + rb], ...arcPts(-(W - rb), y0 + rb, rb, Math.PI, Math.PI * 1.5, 8).slice(1), [0, y0]];
  return polyPath(P);
}
// Loft along z between z0..z1 with rounded bevel+ring caps at both ends. sec(v)->[x,y]; returns surface
function cappedLoft(sec, z0, z1, { bevel = 0.25, capScale = 0.84, cy, classify, vBreaks = [], uBreaks = [], nv = 120, nu = 80, bulge = 0.06, capFront = true, capRear = true }) {
  // u param: [0,1] rear cap centre -> rear ring -> body -> front ring -> front cap centre
  const capU = 0.06, bevU = 0.03;
  const zAt = [];
  const map = (u) => {
    if (capRear && u < capU) { const k = u / capU; return { z: z0 - bulge * (1 - k * k), s: capScale * k }; }
    if (capRear && u < capU + bevU) { const k = (u - capU) / bevU; return { z: z0 + bevel * (1 - Math.cos(k * Math.PI / 2)), s: capScale + (1 - capScale) * Math.sin(k * Math.PI / 2) }; }
    const ua = capRear ? capU + bevU : 0, ub = capFront ? 1 - capU - bevU : 1;
    if (u <= ub) { const k = (u - ua) / (ub - ua); return { z: (z0 + (capRear ? bevel : 0)) + ((z1 - (capFront ? bevel : 0)) - (z0 + (capRear ? bevel : 0))) * k, s: 1 }; }
    if (u < 1 - capU) { const k = (u - ub) / bevU; return { z: z1 - bevel * (1 - Math.sin(k * Math.PI / 2)), s: 1 - (1 - capScale) * (1 - Math.cos(k * Math.PI / 2)) }; }
    const k = (1 - u) / capU; return { z: z1 + bulge * (1 - k * k), s: capScale * k };
  };
  void zAt;
  const ua = capRear ? capU + bevU : 0, ub = capFront ? 1 - capU - bevU : 1;
  const zToU = (z) => ua + ((z - (z0 + (capRear ? bevel : 0))) / ((z1 - (capFront ? bevel : 0)) - (z0 + (capRear ? bevel : 0)))) * (ub - ua);
  const us = [];
  if (capRear) { us.push(...linspace(0, capU, 22), ...linspace(capU, capU + bevU, 8)); }
  us.push(...linspace(ua, ub, nu)); us.push(...uBreaks.map(zToU));
  if (capFront) { us.push(...linspace(ub, 1 - capU, 8), ...linspace(1 - capU, 1, 22)); }
  const uSorted = [...new Set(us.map((x) => +x.toFixed(7)))].filter((x) => x >= 0 && x <= 1).sort((a, b) => a - b);
  return surface((u, v) => { const { z, s } = map(u); const [x, y] = sec(v); return [x * s, cy + (y - cy) * s, z]; }, uSorted, samples(0, 1, nv, vBreaks), {
    closedV: true, orient: 'out', uvFn: (u, v, p) => [p[2] * 0.5, v * 8],
    classify: (u, v, c) => classify(c, map(u), v)
  });
}

// =====================================================================================
// 4. ARTICULATED PANORAMIC CITY SHUTTLE BUS
// =====================================================================================
function buildBus() {
  const Wh = 1.275, y0 = 0.32, y1 = 3.18, R = 0.5;
  const sec = roundedRect(Wh, y0, y1, 0.1, 0.34);
  const secXY = (v) => sec.fn(v);
  const winLo = 1.05, winHi = 2.88;
  const vRightLo = vForY((v) => secXY(v)[1], winLo, 0.05, 0.3), vRightHi = vForY((v) => secXY(v)[1], winHi, 0.05, 0.3);
  const vLeftHi = vForY((v) => secXY(v)[1], winHi, 0.7, 0.95), vLeftLo = vForY((v) => secXY(v)[1], winLo, 0.7, 0.95);
  const vDoorLo = vForY((v) => secXY(v)[1], 0.42, 0.7, 0.95);
  const vBreaks = [vRightLo, vRightHi, vLeftHi, vLeftLo, vDoorLo];
  const cy = (y0 + y1) / 2;
  const buildSection = (name, z0, z1, { frontCap, rearCap, doors, pillarsZ }) => {
    const mb = new MeshBuilder(name);
    const uBreaks = [...pillarsZ.flatMap((z) => [z - 0.05, z + 0.05]), ...doors.flat()];
    mb.add(cappedLoft(secXY, z0, z1, {
      bevel: 0.3, capScale: 0.86, bulge: 0.16, cy, vBreaks, uBreaks, nu: 90, nv: 96, capFront: frontCap, capRear: rearCap,
      classify: (c, m, v) => {
        const [x, y, z] = c;
        const onCap = m.s < 0.999;
        if (onCap) {
          const front = z > (z0 + z1) / 2;
          if (front) {
            if (y > 2.78 && y < 3.0 && Math.abs(x) < 0.85) return 'ledAmber';
            if (y > 0.95 && y < 2.76 && Math.abs(x) < 1.12) return 'glassClear';
            if (y < 0.5) return 'trimBlack';
          } else {
            if (y > 1.2 && y < 2.7 && Math.abs(x) < 1.0) return 'glassClear';
            if (y < 0.5) return 'trimBlack';
          }
          return 'lacPearl';
        }
        const inDoor = doors.some(([a, b]) => z > a && z < b) && x < 0;
        if (inDoor && y > 0.42 && y < winHi) return 'glassSmoke';
        if (y > winLo && y < winHi && Math.abs(x) > 1.0) { return pillarsZ.some((pz) => Math.abs(z - pz) < 0.05) ? 'trimBlack' : 'glassClear'; }
        if (y > winHi && Math.abs(x) < 0.86) return 'glassClear'; // panoramic glass roof
        if (y > 0.95 && y < 1.05) return 'gold';
        if (y < 0.55) return 'trimBlack';
        return 'lacPearl';
      }
    }));
    // inner ivory skin where opaque (so interior reads correctly), floor, ceiling LED, poles, seats
    mb.add(surface((z, v) => { const [x, y] = secXY(v); return [x * 0.975, cy + (y - cy) * 0.975, z]; }, samples(z0 + 0.3, z1 - 0.3, 60), samples(0, 1, 90, vBreaks), {
      closedV: true, orient: 'in',
      classify: (u, v, c) => {
        const [x, y, z] = c;
        if (y > winLo - 0.03 && y < winHi + 0.03 && Math.abs(x) > 0.95) return null;
        if (y > winHi && Math.abs(x) < 0.86) return null;
        if (doors.some(([a, b]) => z > a && z < b) && x < 0 && y > 0.4) return null;
        if (y < 0.45) return null;
        return 'ivoryPanel';
      }
    }));
    mb.add(box(Wh * 2 - 0.12, 0.06, z1 - z0 - 0.5, 'floorTeak', 0.08), M.T(0, 0.33, (z0 + z1) / 2));
    mb.add(box(0.08, 0.004, z1 - z0 - 0.7, 'gold', 0.3), M.T(0, 0.365, (z0 + z1) / 2));
    for (const s of [1, -1]) mb.add(box(0.05, 0.03, z1 - z0 - 0.8, 'ledWarm', 0.3), M.T(s * 0.92, 2.9, (z0 + z1) / 2));
    for (const s of [1, -1]) mb.add(tube((t) => [s * 0.5, 2.62, z0 + 0.5 + (z1 - z0 - 1.0) * t], 0.018, [0, 1], 8, 'goldPolished'));
    return mb;
  };
  // FRONT section (origin at articulation joint, extends +Z)
  const fz0 = 0.55, fz1 = 12.5;
  const frontDoors = [[10.55, 11.75], [5.0, 6.2]];
  const pillarsF = [1.9, 3.4, 4.9, 6.3, 7.7, 9.1, 10.5, 11.85].filter((z) => z < 12.1);
  const front = buildSection('bus_front', fz0, fz1, { frontCap: true, rearCap: true, doors: frontDoors, pillarsZ: pillarsF });
  for (const sx of [1, -1]) { front.add(superellipsoid(0.17, 0.06, 0.03, 0.3, 0.3, 8, 'ledWhite'), M.T(sx * 0.9, 0.66, fz1 + 0.13)); front.add(superellipsoid(0.04, 0.9, 0.03, 0.4, 0.4, 6, 'trimBlack'), M.T(sx * 1.13, 1.85, fz1 + 0.12)); }
  front.add(superellipsoid(1.15, 0.03, 0.03, 0.4, 0.4, 6, 'goldPolished'), M.T(0, 0.93, fz1 + 0.13));
  const seatsF = [];
  for (let z = 1.25; z < 10.2; z += 0.92) {
    for (const x of [0.58, 0.98, -0.58, -0.98]) {
      if (x < 0 && frontDoors.some(([a, b]) => z > a - 0.5 && z < b + 0.3)) continue;
      seat(front, x, 0.42, z, 0, { w: 0.4, mat: 'leatherCognac', back: 0.62, frameMat: 'chrome' }); seatsF.push([x, 0.42, z, 0]);
    }
  }
  for (let z = 1.8; z < 11; z += 1.84) for (const s of [1, -1]) front.add(cylinder(0.02, 2.62 - 0.36, 'goldPolished', 10, false), M.T(s * 0.4, 0.36, z));
  // driver cab
  seat(front, 0.66, 0.5, 11.55, 0, { w: 0.5, mat: 'leatherIvory', back: 0.7, frameMat: 'chrome' });
  front.add(superellipsoid(1.1, 0.14, 0.25, 0.3, 0.3, 14, 'suede'), M.T(0.1, 1.05, 12.15));
  front.add(box(0.5, 0.16, 0.012, 'screen', 0.15), M.chain(M.T(0.66, 1.25, 12.05), M.Rx(-0.4)));
  steeringWheel(front, 0.66, 1.15, 11.88, -0.9, 0.22);
  front.add(box(0.1, 1.1, 0.04, 'goldPolished', 0.3), M.T(0.1, 0.95, 11.2)); // cab partition post
  // REAR section (origin at joint, extends -Z)
  const rz0 = -7.0, rz1 = -0.55;
  const rearDoors = [[-4.4, -3.2]];
  const rear = buildSection('bus_rear', rz0, rz1, { frontCap: true, rearCap: true, doors: rearDoors, pillarsZ: [-6.0, -4.5, -3.1, -1.6] });
  for (const sx of [1, -1]) rear.add(superellipsoid(0.17, 0.2, 0.03, 0.3, 0.3, 8, 'ledRed'), M.T(sx * 0.9, 0.8, rz0 - 0.13));
  const seatsR = [];
  for (let z = -1.35; z > -6.3; z -= 0.92) {
    for (const x of [0.58, 0.98, -0.58, -0.98]) {
      if (x < 0 && rearDoors.some(([a, b]) => z > a - 0.5 && z < b + 0.3)) continue;
      seat(rear, x, 0.42, z, 0, { w: 0.4, mat: 'leatherCognac', back: 0.62, frameMat: 'chrome' }); seatsR.push([x, 0.42, z, 0]);
    }
  }
  for (const x of [0.75, 0.25, -0.25, -0.75]) { seat(rear, x, 0.45, -6.55, 0, { w: 0.46, mat: 'leatherCognac', back: 0.62, frameMat: 'chrome' }); seatsR.push([x, 0.45, -6.55, 0]); }
  // bellows
  const bel = new MeshBuilder('bus_bellows');
  bel.add(surface((z, v) => { const [x, y] = secXY(v); const k = 0.94 - 0.03 * (0.5 + 0.5 * Math.cos(z * 2 * Math.PI / 0.12)); return [x * k, cy + (y - cy) * k, z]; }, linspace(-0.6, 0.6, 61), samples(0, 1, 80), { closedV: true, orient: 'out', mat: 'bellows' }));
  bel.add(box(1.9, 0.04, 1.3, 'gunmetal', 0.2), M.T(0, 0.36, 0)); // turntable floor
  bel.add(cylinder(0.85, 0.02, 'gold', 40), M.T(0, 0.38, 0));
  const wheel = buildWheel('bus_wheel', { R, w: 0.32, rimR: 0.29, spokes: 8, rimMat: 'chrome', capMat: 'goldPolished' });
  const tx = 1.02;
  const root = {
    name: 'PROVADIA_Articulated_Panoramic_City_Shuttle_Bus',
    extras: { provadiaVehicle: { kind: 'ARTICULATED_PANORAMIC_CITY_SHUTTLE_BUS', regime: 'REGIME_B_VEHICLE', civilian: true, weapons: 0, lengthM: 19.55, wheelRadiusM: R, floorY: 0.36, aisleHalfWidth: 0.34, frontDoorZ: 11.15, midDoorZ: 5.6, rearDoorZ: -3.8, seatsFront: seatsF, seatsRear: seatsR, driverEye: [0.66, 1.75, 11.5] } },
    children: [
      { name: 'BusFront', mesh: front, children: wheelNodes(wheel, null, [{ id: 'FL', x: tx, y: R, z: 9.9, steer: true, r: R }, { id: 'FR', x: -tx, y: R, z: 9.9, steer: true, r: R }, { id: 'ML', x: tx, y: R, z: 2.2, r: R }, { id: 'MR', x: -tx, y: R, z: 2.2, r: R }]) },
      { name: 'BusBellows', mesh: bel },
      { name: 'BusRear', mesh: rear, children: wheelNodes(wheel, null, [{ id: 'RL', x: tx, y: R, z: -5.2, r: R }, { id: 'RR', x: -tx, y: R, z: -5.2, r: R }]) }
    ]
  };
  save('provadia_articulated_panoramic_city_bus_v80.glb', root.name, [root]);
}

// =====================================================================================
// 5. STREAMLINED MAGLEV CARRIAGE (first-class lounge)
// =====================================================================================
function buildMaglev() {
  const mb = new MeshBuilder('maglev_carriage');
  const L = 15.0; // half length; noses 7 m each
  const W = profile([[-L, 0.04], [-L + 0.25, 0.55], [-L + 2.0, 1.18], [-L + 4.5, 1.58], [-8, 1.7], [8, 1.7], [L - 4.5, 1.58], [L - 2.0, 1.18], [L - 0.25, 0.55], [L, 0.04]]);
  const T = profile([[-L, 0.85], [-L + 0.4, 1.05], [-L + 2.2, 1.6], [-L + 4.8, 2.9], [-8.2, 3.85], [8.2, 3.85], [L - 4.8, 2.9], [L - 2.2, 1.6], [L - 0.4, 1.05], [L, 0.85]]);
  const B = profile([[-L, 0.7], [-L + 1.2, 0.35], [-L + 3, 0.22], [L - 3, 0.22], [L - 1.2, 0.35], [L, 0.7]]);
  const sec = (z, v) => {
    const a = -Math.PI / 2 + TAU * v; const c = Math.cos(a), s = Math.sin(a);
    const w = W(z), t = T(z), b = B(z), ym = b + (t - b) * 0.38;
    const x = w * sgnPow(c, 2 / 2.7) * (s > 0 ? 1 - 0.14 * s * s : 1);
    const y = s >= 0 ? ym + (t - ym) * Math.pow(s, 2 / 2.3) : ym - (ym - b) * Math.pow(-s, 2 / 4.5);
    return [x, y, z];
  };
  const winLo = 1.55, winHi = 2.95;
  const vR = [vForY((v) => sec(0, v)[1], winLo, 0.0, 0.4), vForY((v) => sec(0, v)[1], winHi, 0.0, 0.45)];
  const vL = [vForY((v) => sec(0, v)[1], winHi, 0.55, 1.0), vForY((v) => sec(0, v)[1], winLo, 0.55, 1.0)];
  mb.add(surface(sec, samples(-L, L, 220, [-8, 8, -9.2, 9.2, -11.6, 11.6, -7.2, 7.2]), samples(0, 1, 96, [...vR, ...vL, 0.42, 0.58, 0.1, 0.14, 0.86, 0.9]), {
    closedV: true, orient: 'out', uvFn: (z, v) => [z * 0.5, v * 6],
    classify: (z, v, c) => {
      const [x, y] = c; const az = Math.abs(z);
      if (az > 9.2 && az < 11.6 && y > 1.3 && v > 0.36 && v < 0.64) return 'glassSapphire'; // driver canopy
      if (az < 8 && y > winLo && y < winHi) return 'glassClear';
      if (az < 8.6 && y > winLo - 0.12 && y < winLo) return 'gold';
      if (v < 0.1 || v > 0.9) return 'trimBlack';
      if (v < 0.14 || v > 0.86) return 'gold';
      return 'lacPearl';
    }
  }));
  // inner skin with window cut-outs
  mb.add(surface((z, v) => { const p = sec(z, v); return [p[0] * 0.96, 0.22 + (p[1] - 0.22) * 0.97, z]; }, samples(-8.4, 8.4, 70), samples(0, 1, 90, [...vR, ...vL]), {
    closedV: true, orient: 'in',
    classify: (u, v, c) => { const y = c[1]; if (y > winLo - 0.02 && y < winHi + 0.02) return null; if (y < 1.0) return null; return 'ivoryPanel'; }
  }));
  // bulkheads (with doorway) at both cabin ends
  for (const s of [1, -1]) {
    for (const sx of [1, -1]) mb.add(box(1.05, 2.5, 0.08, 'walnut', 0.12), M.T(sx * 1.05, 2.25, s * 8.3));
    mb.add(box(1.0, 0.6, 0.08, 'walnut', 0.12), M.T(0, 3.25, s * 8.3));
  }
  // telemetry screen panel on forward bulkhead (runtime swaps in live solver canvas)
  // floor / carpet / gold border
  mb.add(box(3.0, 0.08, 16.6, 'walnut', 0.08), M.T(0, 0.96, 0));
  mb.add(box(2.4, 0.02, 16.2, 'carpet', 0.1), M.T(0, 1.01, 0));
  for (const s of [1, -1]) mb.add(box(0.04, 0.012, 16.2, 'gold', 0.3), M.T(s * 1.22, 1.025, 0));
  // ceiling + warm cove
  mb.add(box(2.2, 0.05, 16.4, 'ivoryPanel', 0.15), M.T(0, 3.47, 0));
  for (const s of [1, -1]) mb.add(box(0.06, 0.03, 16.0, 'ledWarm', 0.3), M.T(s * 1.12, 3.42, 0));
  for (let z = -7; z <= 7; z += 2) mb.add(cylinder(0.12, 0.03, 'goldPolished', 20), M.T(0, 3.42, z));
  // first-class armchairs: facing pairs with walnut tables, 1+1 across a wide aisle
  const seats = [];
  for (const zc of [-6.0, -2.4, 1.2, 4.8]) {
    for (const x of [1.02, -1.02]) {
      seat(mb, x, 1.04, zc - 0.85, 0, { w: 0.62, mat: 'leatherIvory', back: 0.78, frameMat: 'goldPolished', recline: 0.18 });
      seat(mb, x, 1.04, zc + 0.85, Math.PI, { w: 0.62, mat: 'leatherIvory', back: 0.78, frameMat: 'goldPolished', recline: 0.18 });
      seats.push([x, 1.04, zc - 0.85, 0], [x, 1.04, zc + 0.85, Math.PI]);
      mb.add(superellipsoid(0.36, 0.025, 0.42, 0.25, 0.25, 12, 'walnut'), M.T(x, 1.78, zc));
      mb.add(superellipsoid(0.36, 0.006, 0.42, 0.25, 0.25, 8, 'gold'), M.T(x, 1.755, zc));
      mb.add(cylinder(0.04, 0.72, 'goldPolished', 12), M.T(x, 1.04, zc));
      mb.add(cylinder(0.05, 0.12, 'goldPolished', 12), M.T(x + (x > 0 ? 0.2 : -0.2), 1.805, zc + 0.12));
      mb.add(ellipsoid(0.08, 0.06, 0.08, 'ledWarm', 10), M.T(x + (x > 0 ? 0.2 : -0.2), 1.98, zc + 0.12));
    }
  }
  // bar counter (rear)
  mb.add(superellipsoid(0.9, 0.5, 0.32, 0.2, 0.3, 14, 'walnut'), M.T(-0.55, 1.5, -7.6));
  mb.add(superellipsoid(0.95, 0.03, 0.36, 0.2, 0.3, 12, 'travertine'), M.T(-0.55, 2.03, -7.6));
  mb.add(box(1.7, 0.03, 0.03, 'ledWarm', 0.3), M.T(-0.55, 1.02, -7.27));
  // levitation skirts / guideway wrap / magnets
  for (const s of [1, -1]) mb.add(superellipsoid(0.12, 0.42, 13.5, 0.2, 0.25, 12, 'gunmetal'), M.T(s * 0.98, -0.25, 0));
  mb.add(superellipsoid(1.0, 0.1, 13.5, 0.2, 0.25, 12, 'gunmetal'), M.T(0, 0.15, 0));
  for (const s of [1, -1]) mb.add(box(0.03, 0.04, 26, 'ledAmber', 0.3), M.T(s * 1.12, -0.05, 0));
  for (const zs of [1, -1]) for (const vv of [0.3, 0.7]) { const p = sec(zs * 13.7, vv); mb.add(ellipsoid(0.22, 0.07, 0.3, zs > 0 ? 'ledWhite' : 'ledRed', 12), M.chain(M.T(p[0] * 0.97, p[1], p[2]), M.Ry(p[0] > 0 ? -0.5 * zs : 0.5 * zs))); }
  // telemetry screen node (separate so runtime can swap material)
  const scr = new MeshBuilder('maglev_telemetry_screen');
  scr.add(box(1.1, 0.5, 0.02, 'screen', 0.08), M.T(0, 3.02, 0));
  const root = {
    name: 'PROVADIA_420_GlassViaduct_Maglev_FirstClass',
    extras: { provadiaVehicle: { kind: 'MAGLEV_FIRST_CLASS_CARRIAGE', regime: 'REGIME_B_VEHICLE', civilian: true, weapons: 0, lengthM: 30, floorY: 1.02, aisleHalfWidth: 0.42, cabinZ: [-8.0, 8.0], seats } },
    children: [{ name: 'Carriage', mesh: mb }, { name: 'TelemetryScreen', mesh: scr, translation: [0, 0, 8.24], rotation: quatY(Math.PI) }]
  };
  save('provadia_maglev_firstclass_carriage_v80.glb', root.name, [root]);
}

// =====================================================================================
// 6. PROVADIA SOVEREIGN PASSENGER SPACE SHUTTLE
// =====================================================================================
function buildShuttle() {
  const mb = new MeshBuilder('shuttle_hull');
  const W = profile([[-17.1, 0.05], [-17.0, 2.3], [-16.6, 2.6], [-14, 2.95], [10, 2.95], [12.5, 2.85], [14.5, 2.45], [16.5, 1.7], [18.2, 0.9], [18.9, 0.35], [19.1, 0.03]]);
  const T = profile([[-17.1, 4.8], [-17.0, 6.6], [-16.6, 7.2], [-14, 7.6], [11.5, 7.6], [13.2, 7.35], [14.8, 6.6], [16.6, 5.4], [18.3, 4.3], [19.1, 3.75]]);
  const B = profile([[-17.1, 4.0], [-17.0, 2.2], [-16.6, 1.8], [-14, 1.6], [12, 1.6], [15.5, 2.0], [17.6, 2.7], [19.1, 3.55]]);
  const sec = (z, v) => {
    const a = -Math.PI / 2 + TAU * v; const c = Math.cos(a), s = Math.sin(a);
    const w = W(z), t = T(z), b = B(z), ym = b + (t - b) * 0.5;
    const x = w * sgnPow(c, 2 / 2.4) * (s > 0 ? 1 - 0.08 * s * s : 1);
    const y = s >= 0 ? ym + (t - ym) * Math.pow(s, 2 / 2.2) : ym - (ym - b) * Math.pow(-s, 2 / 3.2);
    return [x, y, z];
  };
  // passenger window band (y 5.0..5.75) — periodic windows on both sides
  const winY0 = 5.0, winY1 = 5.75;
  const vW = [vForY((v) => sec(0, v)[1], winY0, 0.0, 0.5), vForY((v) => sec(0, v)[1], winY1, 0.0, 0.5), vForY((v) => sec(0, v)[1], winY1, 0.5, 1.0), vForY((v) => sec(0, v)[1], winY0, 0.5, 1.0)];
  const windowsZ = []; for (let z = -10.2; z <= 8.6; z += 1.4) windowsZ.push([z - 0.38, z + 0.38]);
  const doorZ = [8.65, 10.1];
  const vDoor = [vForY((v) => sec(0, v)[1], 3.25, 0.0, 0.5), vForY((v) => sec(0, v)[1], 5.85, 0.0, 0.5)];
  const inWin = (z, y, x) => Math.abs(x) > 2.2 && y > winY0 && y < winY1 && windowsZ.some(([a, b]) => z > a && z < b) && !(x > 0 && z > doorZ[0] - 0.3 && z < doorZ[1] + 0.3);
  const canopy = (z, y, v) => z > 13.1 && z < 16.4 && y > 5.6 && v > 0.3 && v < 0.7 && !(v > 0.48 && v < 0.52);
  mb.add(surface(sec, samples(-17.1, 19.1, 260, [...windowsZ.flat(), ...doorZ, 13.1, 16.4]), samples(0, 1, 120, [...vW, ...vDoor, 0.3, 0.7, 0.48, 0.52]), {
    closedV: true, orient: 'out', uvFn: (z, v) => [z * 0.8, v * 22 * 0.8],
    classify: (z, v, c) => {
      const [x, y] = c;
      if (canopy(z, y, v)) return 'glassSapphire';
      if (inWin(z, y, x)) return 'glassSapphire';
      if (x > 2.0 && z > doorZ[0] && z < doorZ[1] && y > 3.25 && y < 5.85) return (z < doorZ[0] + 0.08 || z > doorZ[1] - 0.08 || y > 5.77 || y < 3.33) ? 'goldPolished' : 'titanium';
      if (y < 3.0 || (z > 17.2)) return 'obsidianTiles';
      if (y > 3.0 && y < 3.12) return 'gold';
      return 'titanium';
    }
  }));
  // inner cabin shell (ivory) with window holes, interior floor, bulkhead
  mb.add(surface((z, v) => { const p = sec(z, v); return [p[0] * 0.955, 4.6 + (p[1] - 4.6) * 0.955, z]; }, samples(-11.4, 13.8, 120, [...windowsZ.flat(), ...doorZ]), samples(0, 1, 100, [...vW, ...vDoor]), {
    closedV: true, orient: 'in',
    classify: (z, v, c) => {
      const [x, y] = c; if (y < 3.15) return null;
      if (Math.abs(x) > 2.0 && y > winY0 - 0.02 && y < winY1 + 0.02 && windowsZ.some(([a, b]) => z > a - 0.02 && z < b + 0.02)) return null;
      if (z > 13.0 && y > 5.5) return null; // canopy view
      if (x > 1.8 && z > doorZ[0] && z < doorZ[1] && y < 5.85) return null;
      return 'ivoryPanel';
    }
  }));
  mb.add(box(5.4, 0.1, 25.0, 'travertine', 0.06), M.T(0, 3.17, 1.3));
  mb.add(box(1.0, 0.012, 21.0, 'carpet', 0.1), M.T(0, 3.225, -0.5));
  for (const s of [1, -1]) mb.add(box(0.04, 0.012, 21.0, 'gold', 0.3), M.T(s * 0.52, 3.23, -0.5));
  for (const s of [1, -1]) mb.add(box(0.06, 0.03, 22.0, 'ledWarm', 0.3), M.T(s * 1.55, 6.9, 0.5));
  mb.add(box(2.4, 0.04, 22.0, 'ivoryPanel', 0.2), M.T(0, 7.02, 0.5));
  // bulkhead between flight deck and cabin (doorway in the middle)
  for (const s of [1, -1]) mb.add(box(1.9, 3.8, 0.1, 'walnut', 0.08), M.T(s * 1.6, 5.1, 10.45));
  mb.add(box(1.4, 0.9, 0.1, 'walnut', 0.08), M.T(0, 6.65, 10.45));
  mb.add(box(1.25, 0.05, 0.12, 'goldPolished', 0.3), M.T(0, 6.2, 10.45));
  // first-class passenger seats 2+2
  const seats = [];
  for (let z = 8.4; z > -10.6; z -= 1.4) for (const x of [1.75, 1.0, -1.0, -1.75]) {
    if (x > 0 && z > doorZ[0] - 1.0) continue;
    seat(mb, x, 3.32, z, 0, { w: 0.62, mat: 'leatherIvory', back: 0.82, frameMat: 'goldPolished', recline: 0.22 }); seats.push([x, 3.32, z, 0]);
  }
  // flight deck: 2 pilot seats, main console, overhead panel
  for (const x of [0.78, -0.78]) seat(mb, x, 3.32, 12.1, 0, { w: 0.62, mat: 'leatherCognac', back: 0.9, frameMat: 'goldPolished', bucket: true, recline: 0.15 });
  mb.add(superellipsoid(1.95, 0.42, 0.5, 0.25, 0.3, 16, 'suede'), M.T(0, 4.05, 13.7));
  mb.add(superellipsoid(1.9, 0.02, 0.06, 0.3, 0.3, 8, 'gold'), M.T(0, 4.47, 13.25));
  mb.add(superellipsoid(0.32, 0.36, 0.5, 0.25, 0.3, 12, 'suede'), M.T(0, 3.75, 12.8));
  for (const x of [0.78, -0.78]) { mb.add(cylinder(0.025, 0.3, 'goldPolished', 10), M.chain(M.T(x, 3.75, 12.75), M.Rx(0.3))); mb.add(ellipsoid(0.05, 0.03, 0.05, 'trimBlack', 10), M.T(x, 4.05, 12.84)); }
  mb.add(superellipsoid(1.0, 0.07, 0.6, 0.25, 0.3, 12, 'suede'), M.T(0, 7.15, 12.4));
  // landing gear legs (static) + nose/main wheels as separate spin nodes
  for (const [x, z] of [[0, 14.2], [2.3, -5.5], [-2.3, -5.5]]) { mb.add(cylinder(0.12, 1.15, 'chrome', 14), M.T(x, 0.6, z)); mb.add(superellipsoid(0.45, 0.06, 0.8, 0.3, 0.3, 10, 'obsidianTiles'), M.T(x, 1.62, z)); }
  // OMS pods
  for (const s of [1, -1]) {
    const pw = profile([[-17.6, 0.3], [-17.2, 0.62], [-14, 0.72], [-11, 0.62], [-9.2, 0.05]]);
    mb.add(surface((z, v) => { const a = TAU * v; const r = pw(z); return [s * 1.85 + r * Math.cos(a), 7.15 + r * 0.8 * Math.sin(a), z]; }, samples(-17.6, -9.2, 40), samples(0, 1, 28), { closedV: true, orient: 'out', mat: 'titanium' }));
  }
  // body flap
  mb.add(superellipsoid(2.6, 0.18, 1.1, 0.2, 0.3, 12, 'obsidianTiles'), M.T(0, 1.9, -17.4));
  // wings (double delta) with gold leading-edge strakes
  for (const s of [1, -1]) {
    const LE = (x) => (x < 5.0 ? 9.0 - (x - 2.4) * (10 / 2.6) : -1.0 - (x - 5.0) * (9.5 / 8.2));
    mb.add(wing((u) => {
      const x = 2.4 + u * (13.2 - 2.4); const le = LE(x); const te = -15.6 + u * 1.1; const chord = Math.max(0.35, le - te);
      const tip = u > 0.985 ? (1 - u) / 0.015 : 1;
      return { le: [s * x, 2.25 + (x - 2.4) * Math.tan(0.06), le], chord, thick: (0.085 - 0.03 * u) * Math.max(0.05, tip), chordDir: [0, 0, -1], thickDir: [0, 1, 0] };
    }, samples(0, 1, 70, [0.24, 0.25, 0.985]), 44, (u, v, c, xc) => {
      if (xc < 0.11) return 'goldPolished';
      if (u < 0.25 && c[1] > 2.2) return 'gold';
      return v > 0.5 ? 'obsidianTiles' : 'titanium';
    }));
  }
  // vertical stabiliser
  mb.add(wing((u) => { const y = 7.0 + u * 7.6; const le = -6.4 - u * 6.9; const te = -16.7 - u * 0.4; const tip = u > 0.985 ? (1 - u) / 0.015 : 1; return { le: [0, y, le], chord: le - te, thick: 0.1 * Math.max(0.05, tip), chordDir: [0, 0, -1], thickDir: [1, 0, 0] }; }, samples(0, 1, 40, [0.985]), 40, (u, v, c, xc) => (xc < 0.1 ? 'goldPolished' : 'titanium')));
  // flight deck screens (separate so runtime can attach live telemetry canvases)
  const screens = [];
  for (const [i, x] of [[0, -1.15], [1, 0], [2, 1.15]]) {
    const sm = new MeshBuilder(`flight_deck_screen_${i}`);
    sm.add(box(1.0, 0.56, 0.02, 'screen', 0.08));
    screens.push({ name: `FlightDeckScreen_${['L', 'C', 'R'][i]}`, mesh: sm, translation: [x, 4.72, 13.42], rotation: quatX(0.42) });
  }
  // propulsion bells (3 main + 2 OMS) — niobium outer, glowing throat inner
  const bell = (name, rT, rE, Lb) => {
    const b = new MeshBuilder(name);
    b.add(lathe((t) => [rT + (rE - rT) * Math.pow(t, 0.6), -t * Lb], linspace(0, 1, 18), 40, 'niobium', { orient: 'out' }));
    b.add(lathe((t) => [(rT + (rE - rT) * Math.pow(t, 0.6)) * 0.965, -t * Lb + 0.01], linspace(0, 1, 18), 40, 'throat', { orient: 'in' }));
    b.add(torus(rE, 0.03, 'goldPolished', 40, 8), M.chain(M.T(0, -Lb, 0), M.Rx(Math.PI / 2)));
    b.add(cylinder(rT * 1.35, 0.4, 'gunmetal', 24), M.T(0, -0.05, 0));
    return b;
  };
  const mainBell = bell('main_bell', 0.28, 1.05, 2.3), omsBell = bell('oms_bell', 0.1, 0.32, 0.7);
  const toBack = quatX(Math.PI / 2); // bell axis -Y -> -Z
  const bells = [
    { name: 'PropulsionBell_1', mesh: mainBell, translation: [0, 6.0, -16.95], rotation: toBack },
    { name: 'PropulsionBell_2', mesh: mainBell, translation: [1.35, 3.75, -16.95], rotation: toBack },
    { name: 'PropulsionBell_3', mesh: mainBell, translation: [-1.35, 3.75, -16.95], rotation: toBack },
    { name: 'PropulsionBell_OMS_L', mesh: omsBell, translation: [1.85, 7.15, -17.55], rotation: toBack },
    { name: 'PropulsionBell_OMS_R', mesh: omsBell, translation: [-1.85, 7.15, -17.55], rotation: toBack }
  ];
  const gearWheel = buildWheel('shuttle_gear_wheel', { R: 0.55, w: 0.34, rimR: 0.33, spokes: 6, rimMat: 'chrome', capMat: 'goldPolished' });
  const root = {
    name: 'PROVADIA_Sovereign_Passenger_Space_Shuttle',
    extras: { provadiaVehicle: { kind: 'SOVEREIGN_PASSENGER_SPACE_SHUTTLE', regime: 'REGIME_B_VEHICLE', civilian: true, weapons: 0, lengthM: 36.2, wingspanM: 26.4, floorY: 3.22, aisleHalfWidth: 0.45, cabinZ: [-10.8, 10.3], flightDeckZ: [10.6, 13.0], doorZ: (doorZ[0] + doorZ[1]) / 2, doorSide: '+X', seats } },
    children: [
      { name: 'Hull', mesh: mb }, ...screens, ...bells,
      ...wheelNodes(gearWheel, null, [{ id: 'Nose', x: 0.0001, y: 0.55, z: 14.2, steer: true, r: 0.55 }, { id: 'MainL', x: 2.3, y: 0.55, z: -5.5, r: 0.55 }, { id: 'MainR', x: -2.3, y: 0.55, z: -5.5, r: 0.55 }])
    ]
  };
  save('provadia_sovereign_passenger_space_shuttle_v80.glb', root.name, [root]);
}

// ------------------------------------------------------------------ run
buildCar('gt');
buildCar('sedan');
buildGP01();
buildBus();
buildMaglev();
buildShuttle();
fs.writeFileSync(path.join(OUT, 'BUILD_MANIFEST_v80.json'), JSON.stringify({ generator: 'scripts/v80_build_vehicle_glbs.mjs', toolkit: 'scripts/v80_glb_toolkit.mjs', license: 'First-party PROVADIA procedural assets (no third-party geometry). A PROVADIA Production.', builtUtc: new Date().toISOString(), files: results.map((r) => ({ ...r, file: path.relative(process.cwd(), r.file) })) }, null, 2));
console.log('[v80-glb] wrote', results.length, 'files to', OUT);
