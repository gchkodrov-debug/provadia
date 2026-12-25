#!/usr/bin/env node
// PROVADIA v81 — first-party procedural maritime & subsea fleet GLB generator (Section 7.3 / 7.4).
// Builds 11 binary glTF 2.0 civilian vessels with the v80 toolkit (scripts/v80_glb_toolkit.mjs):
//   surface: container carrier, superyacht, passenger ferry, sailboat, oceanographic research vessel, harbor tug
//   subsea : touring submarine, glass-dome research submersible, work-class ROV, survey AUV, glass-tube transit pod
// Conventions (all files): metres, +Z forward (bow), +Y up, +X port->starboard mirror axis, design waterline at y = 0.
// Named nodes the runtime animates: Propeller_* (spin about local Z), Rudder_* (yaw), Sail_* (sway), Thruster_* (spin).
// scene extras.provadiaVessel = { kind, lengthM, beamM, draftM, maxSpeedKn, deckY, helm, board, subsea, civilian, weapons:0 }.
// Peaceful civilian craft only (0 weapons). No third-party geometry. A PROVADIA Production.
// Usage: node scripts/v81_build_vessel_glbs.mjs [outDir=assets/vessels_glb]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  linspace, samples, surface, superellipsoid, box, ellipsoid, lathe, cylinder, tube, torus,
  MeshBuilder, M, writeGLB, sgnPow, clamp, smooth, quatY, quatX, quatZ
} from './v80_glb_toolkit.mjs';

const OUT = path.resolve(process.argv[2] || 'assets/vessels_glb');
fs.mkdirSync(OUT, { recursive: true });
const TAU = Math.PI * 2;

// ------------------------------------------------------------------ materials (obsidian #050505 + 24k gold signature)
const MAT = {
  hullObsidian: { name: 'Hull_ObsidianLacquer_Clearcoat', color: [0.018, 0.018, 0.022, 1], metal: 0.45, rough: 0.28, clearcoat: 1, clearcoatRough: 0.04 },
  hullPearl: { name: 'Hull_PearlWhite_Gelcoat', color: [0.86, 0.86, 0.84, 1], metal: 0.08, rough: 0.3, clearcoat: 0.8, clearcoatRough: 0.05 },
  hullNavy: { name: 'Hull_SapphireNavy_Paint', color: [0.02, 0.05, 0.14, 1], metal: 0.3, rough: 0.4 },
  antifoul: { name: 'Hull_Antifouling_Graphite', color: [0.09, 0.05, 0.05, 1], metal: 0.1, rough: 0.75 },
  boot: { name: 'BootTop_Stripe_Gold24k', color: [1.0, 0.76, 0.34, 1], metal: 1, rough: 0.22 },
  gold: { name: 'BrushedGold_24k', color: [1.0, 0.76, 0.34, 1], metal: 1, rough: 0.27 },
  goldPolished: { name: 'PolishedGold_24k', color: [1.0, 0.78, 0.36, 1], metal: 1, rough: 0.1 },
  bronze: { name: 'Propeller_NickelAluminiumBronze', color: [0.78, 0.55, 0.3, 1], metal: 1, rough: 0.22 },
  steel: { name: 'Steel_Gunmetal', color: [0.16, 0.16, 0.17, 1], metal: 0.85, rough: 0.38 },
  chrome: { name: 'Chrome_Brightwork', color: [0.95, 0.95, 0.97, 1], metal: 1, rough: 0.07 },
  white: { name: 'Superstructure_IvoryWhite', color: [0.9, 0.89, 0.85, 1], metal: 0.05, rough: 0.45 },
  obsidianTrim: { name: 'Trim_GlossObsidian', color: [0.015, 0.015, 0.018, 1], metal: 0.3, rough: 0.2 },
  deckTeak: { name: 'Deck_Teak_Satin', color: [0.42, 0.26, 0.13, 1], rough: 0.55 },
  deckSteel: { name: 'Deck_NonSlip_Graphite', color: [0.12, 0.13, 0.13, 1], metal: 0.4, rough: 0.8 },
  deckGreen: { name: 'Deck_Helipad_Obsidian', color: [0.03, 0.035, 0.04, 1], metal: 0.2, rough: 0.7 },
  glassDark: { name: 'Glass_SmokedBridge', color: [0.03, 0.05, 0.07, 0.6], rough: 0.04, metal: 0.2, transmission: 0.4, ior: 1.5, doubleSided: true },
  acrylic: { name: 'Acrylic_PressureDome_Clear', color: [0.75, 0.88, 0.95, 0.18], rough: 0.02, transmission: 0.95, ior: 1.49, doubleSided: true },
  windowGlow: { name: 'Emissive_Cabin_Windows_Warm', color: [0.25, 0.18, 0.08, 1], emissive: [1, 0.78, 0.45], emissiveStrength: 2.2 },
  navGreen: { name: 'Emissive_NavLight_Starboard', color: [0, 0.2, 0, 1], emissive: [0.1, 1, 0.3], emissiveStrength: 4 },
  navRed: { name: 'Emissive_NavLight_Port', color: [0.2, 0, 0, 1], emissive: [1, 0.05, 0.05], emissiveStrength: 4 },
  ledWhite: { name: 'Emissive_LED_Floodlight', color: [1, 1, 1, 1], emissive: [1, 0.96, 0.88], emissiveStrength: 6 },
  ledCyan: { name: 'Emissive_Subsea_Cyan', color: [0, 0.1, 0.12, 1], emissive: [0.2, 0.9, 1.0], emissiveStrength: 3 },
  rubber: { name: 'Rubber_Fender_Black', color: [0.03, 0.03, 0.03, 1], rough: 0.9 },
  sail: { name: 'Sailcloth_Ivory_Laminate', color: [0.93, 0.91, 0.86, 1], rough: 0.7, doubleSided: true },
  foam: { name: 'SyntacticFoam_Gold_Ivory', color: [0.92, 0.78, 0.42, 1], rough: 0.5, metal: 0.3 },
  orange: { name: 'Safety_Orange_ROV', color: [0.95, 0.42, 0.05, 1], rough: 0.45 },
  contGold: { name: 'Container_Gold', color: [0.72, 0.53, 0.2, 1], metal: 0.6, rough: 0.4 },
  contObsidian: { name: 'Container_Obsidian', color: [0.04, 0.04, 0.05, 1], metal: 0.4, rough: 0.5 },
  contIvory: { name: 'Container_Ivory', color: [0.82, 0.8, 0.74, 1], rough: 0.55 },
  contSapphire: { name: 'Container_Sapphire', color: [0.04, 0.12, 0.38, 1], metal: 0.3, rough: 0.5 },
  contCrimson: { name: 'Container_Crimson', color: [0.45, 0.04, 0.05, 1], metal: 0.3, rough: 0.5 },
  seat: { name: 'Leather_Cognac_Seat', color: [0.42, 0.19, 0.08, 1], rough: 0.55 },
  screen: { name: 'Screen_Emissive_Cyan', color: [0.0, 0.04, 0.05, 1], emissive: [0.2, 0.8, 1.0], emissiveStrength: 2.4 }
};

const results = [];
function save(file, name, rootNodes, extras) {
  const { glb, stats } = writeGLB({ name, rootNodes, materials: MAT, textures: {}, copyright: 'A PROVADIA Production — first-party procedural vessel (scripts/v81_build_vessel_glbs.mjs), 2026', extras });
  const p = path.join(OUT, file);
  fs.writeFileSync(p, glb);
  results.push({ file: p, bytes: glb.length, sha256: crypto.createHash('sha256').update(glb).digest('hex'), kind: extras?.provadiaVessel?.kind, ...stats });
  console.log(`[v81-glb] ${file}  ${(glb.length / 1024).toFixed(0)} KB  verts=${stats.vertices} tris=${stats.triangles} nodes=${stats.nodes}`);
}

// ------------------------------------------------------------------ parametric ship hull
// s in [0,1] stern->bow, t in [0,1] port deck edge -> keel -> starboard deck edge.
function hullModel({ L, B, D, T, bowP = 2.0, sternP = 5, transom = 0.72, bowRake = 0.35, sectionE = 0.4, sheerFwd = 0.08, sheerAft = 0.03, keelRiseBow = 0.85, keelRiseAft = 0.55 }) {
  const z0 = -L / 2;
  const zeta = (s) => 2 * s - 1;
  const half = (s) => {
    const k = zeta(s);
    if (k >= 0) return (B / 2) * Math.max(0, 1 - Math.pow(k, bowP)) ** 0.75;
    return (B / 2) * (1 - (1 - transom) * Math.pow(-k, sternP));
  };
  const keel = (s) => { const k = zeta(s); return k >= 0 ? -T * (1 - keelRiseBow * Math.pow(k, 7)) : -T * (1 - keelRiseAft * Math.pow(-k, 6)); };
  const top = (s) => { const k = zeta(s); return (D - T) + (k >= 0 ? k * k * sheerFwd * D : k * k * sheerAft * D); };
  const zAt = (s, y) => { const k = zeta(s); const base = z0 + s * L; const r = k > 0.8 ? smooth((k - 0.8) / 0.2) : 0; return base + r * (y - keel(s)) * bowRake; };
  const sec = (s, t) => {
    const th = (t - 0.5) * Math.PI; const b = half(s); const yt = top(s), yk = keel(s);
    const x = b * sgnPow(Math.sin(th), sectionE);
    const y = yt - (yt - yk) * Math.pow(Math.abs(Math.cos(th)), sectionE * 1.4);
    return [x, y, zAt(s, y)];
  };
  return { L, B, D, T, half, keel, top, zAt, sec };
}
function hullMesh(name, hm, { topMat = 'hullObsidian', deckMat = 'deckSteel', nu = 56, nv = 30, bootH = 0.35 } = {}) {
  const mb = new MeshBuilder(name);
  const us = samples(0, 1, nu, [0.02, 0.5, 0.9, 0.97]);
  const vs = linspace(0, 1, nv);
  mb.add(surface((s, t) => hm.sec(s, t), us, vs, {
    orient: 'out', classify: (u, v, c) => (c[1] < -0.12 ? 'antifoul' : c[1] < bootH ? 'boot' : topMat)
  }));
  // deck
  mb.add(surface((s, w) => { const b = hm.half(s) * 0.998; const y = hm.top(s); return [(2 * w - 1) * b, y, hm.zAt(s, y)]; }, us, linspace(0, 1, 7), { orient: [0, 1, 0], mat: deckMat }));
  // transom
  mb.add(surface((t, r) => { const p = hm.sec(0, t); const c = [0, hm.top(0), hm.zAt(0, hm.top(0))]; return [c[0] + (p[0] - c[0]) * r, c[1] + (p[1] - c[1]) * r, p[2]]; }, vs, linspace(0, 1, 4), { orient: [0, 0, -1], classify: (u, v, c) => (c[1] < -0.12 ? 'antifoul' : c[1] < bootH ? 'boot' : topMat) }));
  // bulwark gold rail
  const rail = []; for (let i = 0; i <= 40; i++) { const s = 0.02 + 0.96 * (i / 40); rail.push(s); }
  for (const side of [-1, 1]) {
    mb.add(tube((tt) => { const s = 0.02 + 0.96 * tt; const y = hm.top(s) + 0.9; return [side * hm.half(s) * 0.97, y, hm.zAt(s, y)]; }, 0.05, linspace(0, 1, 41), 6, 'gold'));
  }
  return mb;
}
function propeller(name, R, blades = 5) {
  const mb = new MeshBuilder(name);
  mb.add(lathe((t) => [R * 0.22 * Math.sin(Math.PI * Math.min(1, t * 1.05) / 2 + 0.3), (t - 0.5) * R * 0.5], linspace(0, 1, 8), 20, 'bronze'));
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * TAU;
    mb.add(superellipsoid(R * 0.38, R * 0.05, R * 0.2, 0.6, 0.6, 8, 'bronze'), M.chain(M.Rz(a), M.T(0, R * 0.58, 0), M.Ry(0.5)));
  }
  return mb;
}
function rudder(name, h, c) { const mb = new MeshBuilder(name); mb.add(superellipsoid(0.12 * c, h / 2, c / 2, 0.5, 0.5, 10, 'steel'), M.T(0, -h / 2, -c / 2)); return mb; }
function windowBand(mb, x, y, z, w, h, d, mat = 'windowGlow') { mb.add(box(w, h, d, mat, 0.08, 4), M.T(x, y, z)); }
function navLights(mb, beamHalf, y, z) { mb.add(ellipsoid(0.18, 0.18, 0.18, 'navRed', 8), M.T(-beamHalf, y, z)); mb.add(ellipsoid(0.18, 0.18, 0.18, 'navGreen', 8), M.T(beamHalf, y, z)); }

// ------------------------------------------------------------------ 1. container carrier
function buildContainerShip() {
  const L = 140, B = 22, D = 13, T = 8;
  const hm = hullModel({ L, B, D, T, bowP: 2.4, sternP: 6, transom: 0.8, sectionE: 0.28 });
  const hull = hullMesh('container_hull', hm, { topMat: 'hullObsidian', deckMat: 'deckSteel' });
  const sup = new MeshBuilder('container_superstructure');
  const zB = -L / 2 + 16, deck = D - T;
  sup.add(box(18, 14, 9, 'white', 0.12, 6), M.T(0, deck + 7, zB));
  sup.add(box(24, 2.4, 6, 'white', 0.1, 6), M.T(0, deck + 15, zB + 0.5)); // bridge wings
  for (let k = 0; k < 4; k++) windowBand(sup, 0, deck + 3 + k * 3, zB + 4.55, 16, 0.9, 0.12);
  sup.add(box(23.5, 1.4, 0.2, 'glassDark', 0.05, 4), M.T(0, deck + 15.2, zB + 3.55));
  sup.add(box(23.6, 0.25, 6.1, 'gold', 0.05, 4), M.T(0, deck + 16.3, zB + 0.5));
  // funnel
  sup.add(superellipsoid(2.6, 5, 3.2, 0.3, 0.6, 12, 'obsidianTrim'), M.T(0, deck + 19, zB - 6));
  sup.add(superellipsoid(2.65, 0.6, 3.25, 0.3, 0.6, 12, 'gold'), M.T(0, deck + 21.5, zB - 6));
  sup.add(cylinder(0.25, 4, 'gold', 10), M.T(0, deck + 16, zB + 2)); // mast
  navLights(sup, 12, deck + 15.5, zB + 1);
  // containers: 6 across x 4 tiers x bays
  const cont = new MeshBuilder('container_stacks');
  const mats = ['contGold', 'contObsidian', 'contIvory', 'contSapphire', 'contCrimson', 'contObsidian', 'contGold'];
  let n = 0;
  for (let bay = 0; bay < 13; bay++) {
    const z = zB + 12 + bay * 6.6; if (z > L / 2 - 16) break;
    const s = (z + L / 2) / L; const halfB = hm.half(s) - 1.2; const across = Math.max(2, Math.min(8, Math.floor((halfB * 2) / 2.5)));
    const tiers = 2 + ((bay * 7) % 3);
    for (let r = 0; r < across; r++) for (let t = 0; t < tiers; t++) {
      const x = (r - (across - 1) / 2) * 2.5; const m = mats[(bay * 3 + r * 5 + t * 2) % mats.length];
      cont.add(box(2.4, 2.55, 6.0, m, 0.04, 2), M.T(x, hm.top(s) + 1.3 + t * 2.6, z)); n++;
    }
  }
  const root = {
    name: 'PROVADIA_Aurelian_Container_Carrier',
    extras: { provadiaVessel: { kind: 'CONTAINER_SHIP', lengthM: L, beamM: B, draftM: T, depthM: D, maxSpeedKn: 21, deckY: deck, helm: [0, deck + 15, zB + 2], board: [6, deck + 0.2, 0], containers: n, civilian: true, weapons: 0, forSale: false } },
    children: [
      { name: 'Hull', mesh: hull }, { name: 'Superstructure', mesh: sup }, { name: 'Containers', mesh: cont },
      { name: 'Propeller_Main', mesh: propeller('container_prop', 3.2, 5), translation: [0, -T + 3.4, -L / 2 + 3.5], extras: { spin: true } },
      { name: 'Rudder_Main', mesh: rudder('container_rudder', 6, 4.5), translation: [0, -T + 6.5, -L / 2 + 1.2] }
    ]
  };
  save('provadia_container_carrier_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 2. superyacht
function buildSuperyacht() {
  const L = 62, B = 11, D = 6.2, T = 3.2;
  const hm = hullModel({ L, B, D, T, bowP: 1.7, sternP: 7, transom: 0.86, sectionE: 0.6, bowRake: 0.9, sheerFwd: 0.12 });
  const hull = hullMesh('yacht_hull', hm, { topMat: 'hullObsidian', deckMat: 'deckTeak' });
  const sup = new MeshBuilder('yacht_decks');
  const deck = D - T;
  const tier = (w, h, l, y, z, mat = 'hullPearl') => sup.add(superellipsoid(w / 2, h / 2, l / 2, 0.25, 0.35, 14, mat), M.T(0, y, z));
  tier(9.2, 2.8, 36, deck + 1.4, -2);
  tier(8.2, 2.6, 26, deck + 4.1, -4);
  tier(6.6, 2.2, 15, deck + 6.5, -6);
  for (const [y, l, z] of [[deck + 1.5, 34, -2], [deck + 4.2, 24, -4], [deck + 6.6, 13.5, -6]]) {
    sup.add(box(0.16, 1.3, l, 'glassDark', 0.04, 4), M.T(-((y > deck + 5) ? 3.3 : (y > deck + 3) ? 4.1 : 4.6), y, z));
    sup.add(box(0.16, 1.3, l, 'glassDark', 0.04, 4), M.T(((y > deck + 5) ? 3.3 : (y > deck + 3) ? 4.1 : 4.6), y, z));
    sup.add(box(0.14, 0.32, l, 'windowGlow', 0.04, 4), M.T(0, y - 0.95, z));
  }
  sup.add(box(9.4, 0.12, 36.4, 'gold', 0.03, 4), M.T(0, deck + 2.85, -2));
  sup.add(box(8.4, 0.12, 26.4, 'gold', 0.03, 4), M.T(0, deck + 5.45, -4));
  // windscreen + radar arch
  sup.add(superellipsoid(4.2, 1.2, 2.2, 0.4, 0.5, 12, 'glassDark'), M.chain(M.T(0, deck + 4.3, 9.2), M.Rx(-0.35)));
  sup.add(tube((t) => [Math.cos(Math.PI * t) * 3.2, deck + 7.6 + Math.sin(Math.PI * t) * 2.2, -6], 0.22, linspace(0, 1, 18), 10, 'goldPolished'));
  sup.add(ellipsoid(0.55, 0.55, 0.55, 'hullPearl', 12), M.T(0, deck + 9.9, -6));
  // helipad + swim platform
  sup.add(cylinder(4.6, 0.12, 'deckGreen', 36), M.T(0, deck + 0.05, 17));
  sup.add(torus(3.6, 0.06, 'gold', 40, 6), M.chain(M.T(0, deck + 0.2, 17), M.Rx(Math.PI / 2)));
  sup.add(box(9.6, 0.25, 3.2, 'deckTeak', 0.05, 4), M.T(0, 0.35, -L / 2 - 1.2));
  navLights(sup, 4.8, deck + 3.2, 10);
  const root = {
    name: 'PROVADIA_Obsidian_Superyacht',
    extras: { provadiaVessel: { kind: 'SUPERYACHT', lengthM: L, beamM: B, draftM: T, depthM: D, maxSpeedKn: 18, deckY: deck, helm: [0, deck + 4.6, 6.5], board: [0, 0.5, -L / 2 - 1.2], civilian: true, weapons: 0, forSale: false } },
    children: [
      { name: 'Hull', mesh: hull }, { name: 'Decks', mesh: sup },
      { name: 'Propeller_Port', mesh: propeller('yacht_prop', 0.9, 5), translation: [-1.8, -T + 1.1, -L / 2 + 6], extras: { spin: true } },
      { name: 'Propeller_Starboard', mesh: propeller('yacht_prop_s', 0.9, 5), translation: [1.8, -T + 1.1, -L / 2 + 6], extras: { spin: true } },
      { name: 'Rudder_Main', mesh: rudder('yacht_rudder', 1.8, 1.4), translation: [0, -T + 2.2, -L / 2 + 3.5] }
    ]
  };
  save('provadia_obsidian_superyacht_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 3. passenger ferry
function buildFerry() {
  const L = 90, B = 18, D = 7.5, T = 4.2;
  const hm = hullModel({ L, B, D, T, bowP: 2.2, sternP: 8, transom: 0.9, sectionE: 0.3 });
  const hull = hullMesh('ferry_hull', hm, { topMat: 'hullNavy', deckMat: 'deckSteel' });
  const sup = new MeshBuilder('ferry_superstructure');
  const deck = D - T;
  sup.add(superellipsoid(8.4, 4.2, 34, 0.15, 0.35, 14, 'white'), M.T(0, deck + 4.2, -4));
  sup.add(superellipsoid(7.2, 2.4, 24, 0.15, 0.35, 14, 'white'), M.T(0, deck + 10.2, -6));
  for (let k = 0; k < 3; k++) for (const side of [-1, 1]) windowBand(sup, side * (8.35 - k * 0.05), deck + 2 + k * 2.4, -4, 0.14, 1.0, 58 - k * 4);
  for (const side of [-1, 1]) windowBand(sup, side * 7.15, deck + 10.3, -6, 0.14, 1.0, 40);
  sup.add(box(14.6, 1.6, 0.2, 'glassDark', 0.05, 4), M.T(0, deck + 10.6, 17.9));
  sup.add(box(17, 0.2, 69, 'gold', 0.05, 4), M.T(0, deck + 8.45, -4));
  for (const x of [-3.2, 3.2]) { sup.add(superellipsoid(1.4, 3.2, 2.4, 0.3, 0.5, 10, 'obsidianTrim'), M.T(x, deck + 15, -18)); sup.add(superellipsoid(1.45, 0.5, 2.45, 0.3, 0.5, 10, 'gold'), M.T(x, deck + 17, -18)); }
  navLights(sup, 8.6, deck + 11, 16);
  const root = {
    name: 'PROVADIA_Harbor_Passenger_Ferry',
    extras: { provadiaVessel: { kind: 'PASSENGER_FERRY', lengthM: L, beamM: B, draftM: T, depthM: D, maxSpeedKn: 24, deckY: deck, helm: [0, deck + 10.6, 17], board: [0, deck + 0.2, -L / 2 + 6], civilian: true, weapons: 0, forSale: false } },
    children: [
      { name: 'Hull', mesh: hull }, { name: 'Superstructure', mesh: sup },
      { name: 'Propeller_Port', mesh: propeller('ferry_prop', 1.6, 4), translation: [-3.2, -T + 1.8, -L / 2 + 5], extras: { spin: true } },
      { name: 'Propeller_Starboard', mesh: propeller('ferry_prop_s', 1.6, 4), translation: [3.2, -T + 1.8, -L / 2 + 5], extras: { spin: true } }
    ]
  };
  save('provadia_harbor_passenger_ferry_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 4. sailboat
function buildSailboat() {
  const L = 14, B = 4.3, D = 1.9, T = 0.8;
  const hm = hullModel({ L, B, D, T, bowP: 1.6, sternP: 4, transom: 0.7, sectionE: 0.75, bowRake: 0.6, sheerFwd: 0.1 });
  const hull = hullMesh('sail_hull', hm, { topMat: 'hullPearl', deckMat: 'deckTeak', bootH: 0.18 });
  const rig = new MeshBuilder('sail_rig');
  const deck = D - T;
  rig.add(superellipsoid(1.4, 0.45, 2.6, 0.3, 0.4, 10, 'hullPearl'), M.T(0, deck + 0.35, -0.5)); // coachroof
  rig.add(box(2.6, 0.18, 0.1, 'glassDark', 0.03, 3), M.T(0, deck + 0.55, 2.1));
  rig.add(superellipsoid(0.12, 1.1, 0.9, 0.5, 0.5, 10, 'steel'), M.T(0, -T - 1.0, 0.4)); // fin keel
  rig.add(ellipsoid(0.32, 0.28, 1.0, 'steel', 12), M.T(0, -T - 2.0, 0.2)); // bulb
  rig.add(cylinder(0.09, 18, 'goldPolished', 10), M.T(0, deck, 1.2)); // mast
  rig.add(tube((t) => [0, deck + 2.2, 1.2 - t * 5.6], 0.06, linspace(0, 1, 6), 8, 'gold')); // boom
  rig.add(rudder('sb_rudder_inner', 1.3, 0.6), M.T(0, -0.2, -L / 2 + 1.2));
  const mainsail = new MeshBuilder('mainsail');
  mainsail.add(surface((u, v) => { const y = deck + 2.3 + v * 15.2; const ch = 5.4 * (1 - v) + 0.2; const bulge = Math.sin(Math.PI * u) * 0.35 * (1 - v * 0.6); return [bulge, y, 1.15 - u * ch]; }, linspace(0, 1, 9), linspace(0, 1, 12), { mat: 'sail' }));
  const jib = new MeshBuilder('jib');
  jib.add(surface((u, v) => { const y = deck + 0.5 + v * 15.5; const zLuff = 6.4 - v * 5.1; const ch = 4.6 * (1 - v) + 0.05; const bulge = Math.sin(Math.PI * u) * 0.3 * (1 - v); return [bulge, y, zLuff - u * ch]; }, linspace(0, 1, 8), linspace(0, 1, 12), { mat: 'sail' }));
  rig.add(tube((t) => [0, deck + 0.4 + t * 17.4, 6.5 - t * 5.2], 0.015, [0, 1], 4, 'chrome'));
  navLights(rig, 1.9, deck + 0.3, 5.5);
  const root = {
    name: 'PROVADIA_Gold_Line_Sailboat',
    extras: { provadiaVessel: { kind: 'SAILBOAT', lengthM: L, beamM: B, draftM: T + 2.3, depthM: D, maxSpeedKn: 9, deckY: deck, helm: [0, deck + 0.4, -5.2], board: [0, deck + 0.1, -L / 2 + 0.6], civilian: true, weapons: 0, forSale: false } },
    children: [{ name: 'Hull', mesh: hull }, { name: 'Rig', mesh: rig }, { name: 'Sail_Main', mesh: mainsail, extras: { sway: true } }, { name: 'Sail_Jib', mesh: jib, extras: { sway: true } }]
  };
  save('provadia_gold_line_sailboat_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 5. oceanographic research vessel
function buildResearchVessel() {
  const L = 72, B = 15, D = 8, T = 5;
  const hm = hullModel({ L, B, D, T, bowP: 2.0, sternP: 6, transom: 0.85, sectionE: 0.35, sheerFwd: 0.14 });
  const hull = hullMesh('rv_hull', hm, { topMat: 'hullObsidian', deckMat: 'deckSteel' });
  const sup = new MeshBuilder('rv_superstructure');
  const deck = D - T;
  sup.add(superellipsoid(6.8, 5.5, 13, 0.2, 0.4, 12, 'white'), M.T(0, deck + 5.5, 16));
  sup.add(superellipsoid(5.6, 1.8, 7, 0.2, 0.4, 12, 'white'), M.T(0, deck + 12, 18));
  sup.add(box(11, 1.3, 0.18, 'glassDark', 0.04, 4), M.T(0, deck + 12.2, 21.6));
  for (let k = 0; k < 3; k++) for (const side of [-1, 1]) windowBand(sup, side * 6.8, deck + 2.5 + k * 2.6, 16, 0.12, 0.8, 20);
  sup.add(box(13.8, 0.2, 26.2, 'gold', 0.05, 4), M.T(0, deck + 11.05, 16));
  sup.add(cylinder(0.3, 9, 'gold', 10), M.T(0, deck + 13.5, 15)); // mast
  sup.add(ellipsoid(1.1, 1.1, 1.1, 'white', 14), M.T(0, deck + 23, 15)); // radome
  // ROV hangar + A-frame
  sup.add(superellipsoid(5, 3.2, 7, 0.15, 0.3, 10, 'white'), M.T(0, deck + 3.2, -14));
  sup.add(box(6.5, 4.5, 0.2, 'obsidianTrim', 0.05, 4), M.T(0, deck + 2.6, -21.05));
  for (const x of [-5.2, 5.2]) sup.add(tube((t) => [x, deck + t * 11, -31.5 - t * 3.2], 0.42, linspace(0, 1, 6), 10, 'goldPolished'));
  sup.add(tube((t) => [-5.2 + 10.4 * t, deck + 11, -34.7], 0.42, linspace(0, 1, 6), 10, 'goldPolished'));
  sup.add(tube((t) => [0, deck + 11 - t * 6, -34.7], 0.05, [0, 1], 6, 'steel'));
  sup.add(box(2.6, 1.7, 3, 'orange', 0.1, 4), M.T(0, deck + 4.2, -34.7)); // ROV on A-frame
  // side crane + winch drums
  sup.add(cylinder(1.2, 2.6, 'gold', 20), M.chain(M.T(-1.3, deck + 1.3, -24), M.Rz(Math.PI / 2)));
  sup.add(tube((t) => [5.5, deck + t * 7, -6 + t * 5], 0.3, linspace(0, 1, 4), 8, 'steel'));
  navLights(sup, 7, deck + 12, 20);
  const root = {
    name: 'PROVADIA_Oceanographic_Research_Vessel',
    extras: { provadiaVessel: { kind: 'RESEARCH_VESSEL', lengthM: L, beamM: B, draftM: T, depthM: D, maxSpeedKn: 14, deckY: deck, helm: [0, deck + 12.2, 20.8], board: [4, deck + 0.2, -26], rovLaunch: [0, deck + 4.2, -34.7], civilian: true, weapons: 0, forSale: false } },
    children: [
      { name: 'Hull', mesh: hull }, { name: 'Superstructure', mesh: sup },
      { name: 'Propeller_Port', mesh: propeller('rv_prop', 1.5, 5), translation: [-2.6, -T + 1.8, -L / 2 + 4], extras: { spin: true } },
      { name: 'Propeller_Starboard', mesh: propeller('rv_prop_s', 1.5, 5), translation: [2.6, -T + 1.8, -L / 2 + 4], extras: { spin: true } }
    ]
  };
  save('provadia_oceanographic_research_vessel_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 6. harbor tug
function buildTug() {
  const L = 28, B = 10.5, D = 5.2, T = 4.0;
  const hm = hullModel({ L, B, D, T, bowP: 1.5, sternP: 3, transom: 0.75, sectionE: 0.5, sheerFwd: 0.25, keelRiseBow: 0.6 });
  const hull = hullMesh('tug_hull', hm, { topMat: 'hullObsidian', deckMat: 'deckSteel' });
  const sup = new MeshBuilder('tug_house');
  const deck = D - T;
  sup.add(superellipsoid(3.2, 1.8, 5, 0.2, 0.4, 10, 'white'), M.T(0, deck + 1.8, 2));
  sup.add(superellipsoid(3.4, 1.4, 3.2, 0.2, 0.4, 10, 'white'), M.T(0, deck + 4.6, 3));
  for (const [x, z, w, d] of [[0, 6.15, 6, 0.14], [0, -0.15, 6, 0.14]]) sup.add(box(w, 1.2, d, 'glassDark', 0.04, 3), M.T(x, deck + 4.8, z));
  for (const side of [-1, 1]) sup.add(box(0.14, 1.2, 5, 'glassDark', 0.04, 3), M.T(side * 3.38, deck + 4.8, 3));
  sup.add(box(7, 0.16, 6.6, 'gold', 0.04, 3), M.T(0, deck + 6.05, 3));
  sup.add(superellipsoid(0.7, 2.2, 1.0, 0.3, 0.5, 8, 'obsidianTrim'), M.T(-1.4, deck + 5.5, -1.2));
  sup.add(superellipsoid(0.7, 2.2, 1.0, 0.3, 0.5, 8, 'obsidianTrim'), M.T(1.4, deck + 5.5, -1.2));
  sup.add(superellipsoid(0.72, 0.35, 1.02, 0.3, 0.5, 8, 'gold'), M.T(-1.4, deck + 7.0, -1.2));
  sup.add(superellipsoid(0.72, 0.35, 1.02, 0.3, 0.5, 8, 'gold'), M.T(1.4, deck + 7.0, -1.2));
  // fenders: tire ring
  for (let i = 0; i <= 14; i++) { const s = 0.06 + 0.88 * (i / 14); for (const side of [-1, 1]) { const y = hm.top(s) - 0.6; sup.add(torus(0.45, 0.2, 'rubber', 12, 6), M.chain(M.T(side * (hm.half(s) + 0.15), y, hm.zAt(s, y)), M.Ry(Math.PI / 2))); } }
  sup.add(superellipsoid(B * 0.42, 0.55, 0.6, 0.3, 0.4, 10, 'rubber'), M.T(0, deck - 0.3, L / 2 + 0.4)); // push knee
  sup.add(cylinder(0.6, 1.0, 'gold', 16), M.T(0, deck, -8)); // tow winch bitt
  navLights(sup, 3.5, deck + 5.2, 4.5);
  const root = {
    name: 'PROVADIA_Harbor_Tug',
    extras: { provadiaVessel: { kind: 'HARBOR_TUG', lengthM: L, beamM: B, draftM: T, depthM: D, maxSpeedKn: 13, deckY: deck, helm: [0, deck + 4.8, 4.5], board: [0, deck + 0.2, -10], civilian: true, weapons: 0, forSale: false } },
    children: [
      { name: 'Hull', mesh: hull }, { name: 'House', mesh: sup },
      { name: 'Thruster_Port', mesh: propeller('tug_azi', 1.1, 4), translation: [-2.4, -T + 1.0, -L / 2 + 5], extras: { spin: true } },
      { name: 'Thruster_Starboard', mesh: propeller('tug_azi_s', 1.1, 4), translation: [2.4, -T + 1.0, -L / 2 + 5], extras: { spin: true } }
    ]
  };
  save('provadia_harbor_tug_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 7. touring submarine
function buildTouringSub() {
  const L = 24, R = 2.1;
  const mb = new MeshBuilder('sub_hull');
  // body: lathe along Y then rotate to Z
  const prof = (t) => { const z = -L / 2 + t * L; const k = 2 * t - 1; const r = R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(k), 6))); return [r, z]; };
  mb.add(lathe(prof, samples(0, 1, 40, [0.05, 0.95]), 36, 'hullObsidian', { classify: (u, v, c) => (Math.abs(c[0]) > R * 0.9 && Math.abs(c[2]) < 0.4 ? 'gold' : 'hullObsidian') }), M.Rx(Math.PI / 2));
  // viewport row (both sides)
  for (let i = 0; i < 9; i++) for (const side of [-1, 1]) {
    const z = -8 + i * 2.0; mb.add(ellipsoid(0.12, 0.62, 0.62, 'acrylic', 14), M.T(side * (R - 0.02), 0.1, z));
    mb.add(torus(0.62, 0.06, 'goldPolished', 24, 6), M.chain(M.T(side * (R + 0.02), 0.1, z), M.Ry(Math.PI / 2)));
    mb.add(ellipsoid(0.05, 0.5, 0.5, 'windowGlow', 10), M.T(side * (R - 0.25), 0.1, z));
  }
  // sail / conning tower
  mb.add(superellipsoid(0.9, 1.4, 2.6, 0.35, 0.6, 12, 'hullObsidian'), M.T(0, R + 0.9, 3));
  mb.add(ellipsoid(0.85, 0.55, 1.1, 'acrylic', 14), M.T(0, R + 2.1, 3.6));
  mb.add(torus(0.92, 0.05, 'gold', 24, 6), M.chain(M.T(0, R + 2.1, 3.6), M.Rx(Math.PI / 2)));
  // X-tail planes
  for (const a of [0.785, 2.356, 3.927, 5.498]) mb.add(superellipsoid(0.08, 1.4, 1.1, 0.5, 0.5, 8, 'gold'), M.chain(M.T(0, 0, -L / 2 + 1.6), M.Rz(a), M.T(0, R * 0.55 + 0.8, 0)));
  // bow nose acrylic + floodlights
  mb.add(ellipsoid(1.2, 1.2, 0.8, 'acrylic', 18), M.T(0, 0, L / 2 - 0.9));
  for (const [x, y] of [[-1.3, -1.2], [1.3, -1.2], [0, -1.8]]) mb.add(ellipsoid(0.2, 0.2, 0.12, 'ledWhite', 10), M.T(x, y, L / 2 - 2.6));
  mb.add(torus(R * 0.72, 0.12, 'goldPolished', 32, 8), M.T(0, 0, -L / 2 + 0.4));
  const root = {
    name: 'PROVADIA_Touring_Submarine',
    extras: { provadiaVessel: { kind: 'TOURING_SUBMARINE', lengthM: L, beamM: 2 * R, draftM: 2 * R, maxSpeedKn: 4, testDepthM: 450, subsea: true, passengers: 48, helm: [0, R + 2.1, 3.6], board: [0, R + 2.5, 3], civilian: true, weapons: 0, forSale: false } },
    children: [{ name: 'Hull', mesh: mb }, { name: 'Propeller_Main', mesh: propeller('sub_prop', 1.2, 7), translation: [0, 0, -L / 2 - 0.3], extras: { spin: true } }]
  };
  save('provadia_touring_submarine_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 8. glass-dome research submersible
function buildGlassDomeSub() {
  const mb = new MeshBuilder('dome_frame');
  const Rs = 1.15; // acrylic sphere outer radius
  mb.add(box(3.6, 0.9, 4.6, 'foam', 0.25, 8), M.T(0, 1.85, -0.3)); // syntactic foam
  mb.add(box(3.62, 0.12, 4.62, 'gold', 0.1, 6), M.T(0, 1.4, -0.3));
  for (const x of [-1.5, 1.5]) mb.add(tube((t) => [x, -1.25, -2.4 + 4.8 * t], 0.09, [0, 1], 8, 'goldPolished')); // skids
  for (const x of [-1.5, 1.5]) for (const z of [-1.8, 1.6]) mb.add(tube((t) => [x, -1.25 + t * 2.7, z], 0.07, [0, 1], 6, 'steel'));
  mb.add(torus(Rs + 0.06, 0.08, 'goldPolished', 40, 8), M.T(0, 0, 0)); // equator ring (XY plane) -> rotate later
  mb.add(torus(Rs + 0.06, 0.06, 'gold', 40, 8), M.Rx(Math.PI / 2));
  mb.add(cylinder(0.8, 0.12, 'steel', 24), M.T(0, -Rs - 0.05, 0)); // hatch base
  // interior: two seats + console
  mb.add(box(0.5, 0.12, 0.5, 'seat', 0.05, 4), M.T(-0.35, -0.55, -0.1));
  mb.add(box(0.5, 0.12, 0.5, 'seat', 0.05, 4), M.T(0.35, -0.55, -0.1));
  mb.add(box(0.9, 0.35, 0.15, 'screen', 0.04, 4), M.chain(M.T(0, -0.2, 0.55), M.Rx(-0.5)));
  // manipulator arm
  mb.add(tube((t) => [0.9 + t * 0.4, -0.9 - Math.sin(t * 2.4) * 0.3, 1.2 + t * 0.9], 0.07, linspace(0, 1, 8), 6, 'steel'));
  mb.add(ellipsoid(0.12, 0.12, 0.2, 'gold', 8), M.T(1.3, -1.0, 2.15));
  // floodlights
  for (const x of [-1.2, 1.2]) mb.add(ellipsoid(0.16, 0.16, 0.12, 'ledWhite', 10), M.T(x, 1.2, 1.9));
  const dome = new MeshBuilder('acrylic_sphere');
  dome.add(ellipsoid(Rs, Rs, Rs, 'acrylic', 28));
  const thr = (name) => { const t = new MeshBuilder(name); t.add(torus(0.28, 0.05, 'gold', 20, 6)); t.add(cylinder(0.06, 0.2, 'steel', 8), M.Rx(Math.PI / 2)); for (let i = 0; i < 4; i++) t.add(superellipsoid(0.1, 0.02, 0.05, 0.6, 0.6, 6, 'bronze'), M.chain(M.Rz((i / 4) * TAU), M.T(0, 0.13, 0))); return t; };
  const root = {
    name: 'PROVADIA_GlassDome_Research_Submersible',
    extras: { provadiaVessel: { kind: 'GLASS_DOME_SUBMERSIBLE', lengthM: 4.6, beamM: 3.6, draftM: 3.3, maxSpeedKn: 3, testDepthM: 11000, pressureHull: 'SW-336 pillar4 Ti-6Al-4V sphere (live)', subsea: true, crew: 2, helm: [0, -0.2, 0], board: [0, 2.4, 0], civilian: true, weapons: 0, forSale: false } },
    children: [
      { name: 'Frame', mesh: mb }, { name: 'PressureSphere_Acrylic', mesh: dome },
      { name: 'Thruster_Aft_Port', mesh: thr('dome_thr_ap'), translation: [-1.4, 0.4, -2.5], extras: { spin: true } },
      { name: 'Thruster_Aft_Starboard', mesh: thr('dome_thr_as'), translation: [1.4, 0.4, -2.5], extras: { spin: true } },
      { name: 'Thruster_Vertical', mesh: thr('dome_thr_v'), translation: [0, 2.35, -1.6], rotation: quatX(Math.PI / 2), extras: { spin: true } }
    ]
  };
  save('provadia_glass_dome_research_submersible_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 9. work-class ROV
function buildROV() {
  const mb = new MeshBuilder('rov_frame');
  const W = 1.7, H = 1.5, Lr = 2.5;
  for (const x of [-W / 2, W / 2]) for (const y of [-H / 2, H / 2]) mb.add(tube((t) => [x, y, -Lr / 2 + Lr * t], 0.05, [0, 1], 6, 'steel'));
  for (const z of [-Lr / 2, Lr / 2]) for (const x of [-W / 2, W / 2]) mb.add(tube((t) => [x, -H / 2 + H * t, z], 0.05, [0, 1], 6, 'steel'));
  for (const z of [-Lr / 2, 0, Lr / 2]) mb.add(tube((t) => [-W / 2 + W * t, -H / 2, z], 0.045, [0, 1], 6, 'steel'));
  mb.add(box(W + 0.1, 0.45, Lr + 0.1, 'orange', 0.12, 6), M.T(0, H / 2 + 0.22, 0)); // buoyancy
  mb.add(box(W + 0.12, 0.06, Lr + 0.12, 'gold', 0.05, 4), M.T(0, H / 2 - 0.02, 0));
  mb.add(ellipsoid(0.2, 0.2, 0.25, 'glassDark', 12), M.T(0, 0.1, Lr / 2 + 0.05)); // camera
  for (const x of [-0.6, 0.6]) mb.add(ellipsoid(0.12, 0.12, 0.08, 'ledWhite', 8), M.T(x, 0.45, Lr / 2 + 0.02));
  mb.add(tube((t) => [0.5, -0.5 - t * 0.2, Lr / 2 + t * 0.6], 0.05, linspace(0, 1, 4), 6, 'goldPolished'));
  mb.add(cylinder(0.08, 0.4, 'gold', 8), M.T(0, H / 2 + 0.45, -0.6)); // tether termination
  const thr = (n) => { const t = new MeshBuilder(n); t.add(torus(0.18, 0.04, 'goldPolished', 16, 6)); t.add(cylinder(0.05, 0.14, 'steel', 8), M.chain(M.T(0, 0, -0.07), M.Rx(Math.PI / 2))); return t; };
  const root = {
    name: 'PROVADIA_WorkClass_ROV',
    extras: { provadiaVessel: { kind: 'WORK_CLASS_ROV', lengthM: Lr, beamM: W, draftM: H, maxSpeedKn: 3, testDepthM: 6000, tethered: true, subsea: true, helm: [0, 0.2, Lr / 2], board: [0, H, 0], civilian: true, weapons: 0, forSale: false } },
    children: [
      { name: 'Frame', mesh: mb },
      ...[[-0.7, 0, -1.3], [0.7, 0, -1.3]].map((p, i) => ({ name: `Thruster_Fwd_${i}`, mesh: thr('rov_thr_' + i), translation: p, extras: { spin: true } })),
      ...[[-0.5, 0.2, 0], [0.5, 0.2, 0]].map((p, i) => ({ name: `Thruster_Vert_${i}`, mesh: thr('rov_thv_' + i), translation: p, rotation: quatX(Math.PI / 2), extras: { spin: true } }))
    ]
  };
  save('provadia_work_class_rov_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 10. survey AUV
function buildAUV() {
  const L = 5.2, R = 0.36;
  const mb = new MeshBuilder('auv_body');
  const prof = (t) => { const k = 2 * t - 1; const r = R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(k), k > 0 ? 8 : 3))); return [r, -L / 2 + t * L]; };
  mb.add(lathe(prof, samples(0, 1, 30, [0.1, 0.9]), 24, 'hullPearl', { classify: (u, v, c) => (c[2] > L / 2 - 0.9 && c[2] < L / 2 - 0.7 ? 'gold' : (c[2] > L / 2 - 0.6 ? 'gold' : 'hullPearl')) }), M.Rx(Math.PI / 2));
  for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) mb.add(superellipsoid(0.03, 0.32, 0.28, 0.5, 0.5, 6, 'obsidianTrim'), M.chain(M.T(0, 0, -L / 2 + 0.7), M.Rz(a), M.T(0, R + 0.18, 0)));
  mb.add(ellipsoid(0.06, 0.06, 0.06, 'ledCyan', 6), M.T(0, R + 0.02, 0.6));
  const root = {
    name: 'PROVADIA_Survey_AUV',
    extras: { provadiaVessel: { kind: 'SURVEY_AUV', lengthM: L, beamM: 2 * R, draftM: 2 * R, maxSpeedKn: 5, testDepthM: 6000, autonomous: true, subsea: true, helm: [0, 0, 1], board: [0, R + 0.2, 0], civilian: true, weapons: 0, forSale: false } },
    children: [{ name: 'Body', mesh: mb }, { name: 'Propeller_Main', mesh: propeller('auv_prop', 0.26, 3), translation: [0, 0, -L / 2 - 0.05], extras: { spin: true } }]
  };
  save('provadia_survey_auv_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

// ------------------------------------------------------------------ 11. glass-tube transit pod
function buildTransitPod() {
  const L = 7, R = 1.25;
  const mb = new MeshBuilder('pod_frame');
  for (const z of [-L / 2 + 0.5, 0, L / 2 - 0.5]) mb.add(torus(R + 0.02, 0.08, 'goldPolished', 32, 6), M.T(0, 0, z));
  mb.add(box(1.9, 0.12, L - 1.2, 'deckTeak', 0.04, 4), M.T(0, -0.75, 0));
  for (let i = 0; i < 4; i++) for (const x of [-0.45, 0.45]) mb.add(box(0.5, 0.45, 0.5, 'seat', 0.08, 4), M.T(x, -0.45, -2 + i * 1.3));
  for (const z of [-L / 2 + 0.2, L / 2 - 0.2]) mb.add(ellipsoid(0.2, 0.12, 0.05, 'ledWhite', 8), M.T(0, -0.85, z));
  mb.add(box(0.12, 0.08, L - 1, 'ledCyan', 0.03, 3), M.T(0, R - 0.12, 0));
  const shell = new MeshBuilder('pod_glass');
  const prof = (t) => { const k = 2 * t - 1; const r = R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(k), 10))); return [r, -L / 2 + t * L]; };
  shell.add(lathe(prof, samples(0, 1, 24, [0.05, 0.95]), 28, 'acrylic'), M.Rx(Math.PI / 2));
  const root = {
    name: 'PROVADIA_GlassTube_Transit_Pod',
    extras: { provadiaVessel: { kind: 'GLASS_TUBE_TRANSIT_POD', lengthM: L, beamM: 2 * R, draftM: 2 * R, maxSpeedKn: 12, subsea: true, passengers: 8, helm: [0, -0.3, 2.5], board: [0, -0.4, 0], civilian: true, weapons: 0, forSale: false } },
    children: [{ name: 'Frame', mesh: mb }, { name: 'GlassShell', mesh: shell }]
  };
  save('provadia_glass_tube_transit_pod_v81.glb', root.name, [root], { provadiaVessel: root.extras.provadiaVessel });
}

buildContainerShip();
buildSuperyacht();
buildFerry();
buildSailboat();
buildResearchVessel();
buildTug();
buildTouringSub();
buildGlassDomeSub();
buildROV();
buildAUV();
buildTransitPod();
fs.writeFileSync(path.join(OUT, 'BUILD_MANIFEST_v81.json'), JSON.stringify({
  generator: 'scripts/v81_build_vessel_glbs.mjs', toolkit: 'scripts/v80_glb_toolkit.mjs',
  conventions: '+Z forward (bow), +Y up, metres, design waterline y=0',
  license: 'First-party PROVADIA procedural assets (no third-party geometry). A PROVADIA Production.',
  builtUtc: new Date().toISOString(),
  files: results.map((r) => ({ ...r, file: path.relative(process.cwd(), r.file) }))
}, null, 2));
console.log('[v81-glb] wrote', results.length, 'files to', OUT);
