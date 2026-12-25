#!/usr/bin/env node
// PROVADIA v81.2.0 — Section 9: First-Party Multi-Modal World Travel GLB Generator.
// Builds 4 binary glTF 2.0 (.glb) civilian vehicles & transoceanic vessels using scripts/v80_glb_toolkit.mjs:
//   1. assets/vehicles_glb/provadia_road_bicycle_v81.glb      (Road Bicycle with steered fork/handlebar, 700c wheels & crank/pedals)
//   2. assets/vehicles_glb/provadia_cruiser_motorbike_v81.glb (Grand-Touring Cruiser Motorbike with steered fork, V-twin & lean chassis)
//   3. assets/vehicles_glb/provadia_offroad_suv_v81.glb       (Expedition 4x4 Off-Road SUV with Ackermann 4-wheel nodes & roof lightbar)
//   4. assets/vessels_glb/provadia_mega_cruise_liner_v81.glb  (318m 12-Deck Transoceanic Mega Cruise Liner with balcony cabins & bridge)
//
// Conventions: metres, +Z forward, +Y up, +X left/port -> right/starboard.
// Peaceful civilian mobility only (0 weapons, 0 external trademarks, 0 third-party geometry).
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  profile, samples, linspace, surface, superellipsoid, box, ellipsoid, lathe, cylinder, tube, torus,
  MeshBuilder, M, writeGLB, normalMapFromHeight, colorMap, hash2, sgnPow, smooth, polyPath, quatY
} from './v80_glb_toolkit.mjs';

const ROOT = '/root/provadia-forge';
const VEH_OUT = path.join(ROOT, 'assets/vehicles_glb');
const VES_OUT = path.join(ROOT, 'assets/vessels_glb');
fs.mkdirSync(VEH_OUT, { recursive: true });
fs.mkdirSync(VES_OUT, { recursive: true });

const TAU = Math.PI * 2;
const lerpN = (a, b, t) => a + (b - a) * t;

// ------------------------------------------------------------------ procedural textures
const TEX = {
  tread: normalMapFromHeight(256, (x, y) => {
    const lug = Math.abs(((x * 6) % 1) - 0.5) < 0.08 ? 0.15 : 1;
    const block = Math.abs((((y * 28) + (x > 0.5 ? 0.25 : 0)) % 1) - 0.5) < 0.11 ? 0.25 : 1;
    return lug * block;
  }, 2.6),
  quilt: normalMapFromHeight(128, (x, y) => {
    const n = 6;
    const fu = ((x + y) * n) % 1;
    const fv = ((x - y + 1) * n) % 1;
    const d = Math.min(fu, 1 - fu, fv, 1 - fv);
    return Math.pow(smooth(d / 0.5), 0.65);
  }, 2.0),
  carbon: colorMap(128, (x, y) => {
    const n = 16;
    const ix = Math.floor(x * n), iy = Math.floor(y * n);
    const tw = ((ix + iy) >> 1) % 2;
    const f = tw ? (x * n) % 1 : (y * n) % 1;
    const v = Math.round(18 + 24 * Math.sin(f * Math.PI));
    return [v, v, v + 3, 255];
  }),
};

// ------------------------------------------------------------------ materials (Paint_Primary & Trim_Accent named for runtime tinting)
const MAT = {
  paintPrimary: { name: 'Paint_Primary_Lacquer', color: [0.04, 0.045, 0.06, 1], metal: 0.62, rough: 0.24, clearcoat: 1, clearcoatRough: 0.03 },
  paintEmerald: { name: 'Paint_Primary_Expedition', color: [0.05, 0.22, 0.16, 1], metal: 0.58, rough: 0.26, clearcoat: 1, clearcoatRough: 0.04 },
  paintCrimson: { name: 'Paint_Primary_Cruiser', color: [0.46, 0.03, 0.05, 1], metal: 0.65, rough: 0.22, clearcoat: 1, clearcoatRough: 0.03 },
  trimGold: { name: 'Trim_Accent_Gold24k', color: [0.96, 0.76, 0.34, 1], metal: 1.0, rough: 0.22 },
  goldPolished: { name: 'Trim_Accent_PolishedGold', color: [1.0, 0.8, 0.38, 1], metal: 1.0, rough: 0.11 },
  chrome: { name: 'Chrome_Brightwork', color: [0.94, 0.95, 0.97, 1], metal: 1.0, rough: 0.08 },
  carbon: { name: 'CarbonFiber_Aero', color: [1, 1, 1, 1], baseTex: 'carbon', metal: 0.3, rough: 0.3, clearcoat: 1, clearcoatRough: 0.05 },
  gunmetal: { name: 'Alloy_Gunmetal', color: [0.18, 0.19, 0.21, 1], metal: 0.85, rough: 0.34 },
  trimBlack: { name: 'Trim_ObsidianSatin', color: [0.02, 0.02, 0.025, 1], metal: 0.28, rough: 0.32 },
  rubber: { name: 'Rubber_Tire_Tread', color: [0.03, 0.03, 0.034, 1], rough: 0.86, normalTex: 'tread', normalScale: 0.85 },
  rim: { name: 'Alloy_Rim_Forged', color: [0.34, 0.35, 0.38, 1], metal: 0.95, rough: 0.2 },
  disc: { name: 'BrakeDisc_Steel', color: [0.42, 0.43, 0.45, 1], metal: 0.85, rough: 0.36 },
  caliper: { name: 'BrakeCaliper_Gold', color: [0.92, 0.68, 0.24, 1], metal: 0.7, rough: 0.28, clearcoat: 1 },
  leatherCognac: { name: 'Leather_Cognac_Quilted', color: [0.44, 0.2, 0.08, 1], rough: 0.52, normalTex: 'quilt', normalScale: 0.85 },
  leatherObsidian: { name: 'Leather_Obsidian_Saddle', color: [0.05, 0.05, 0.06, 1], rough: 0.48, normalTex: 'quilt', normalScale: 0.7 },
  glassSmoke: { name: 'Glass_Panoramic_Smoke', color: [0.05, 0.08, 0.11, 0.52], rough: 0.03, transmission: 0.62, ior: 1.5, doubleSided: true },
  glassSapphire: { name: 'Glass_Sapphire_Dome', color: [0.14, 0.42, 0.72, 0.36], rough: 0.02, transmission: 0.84, ior: 1.54, doubleSided: true },
  ledWhite: { name: 'Emissive_Headlight_LED', color: [1, 1, 1, 1], emissive: [1, 0.96, 0.86], emissiveStrength: 6.5 },
  ledRed: { name: 'Emissive_Taillight_LED', color: [0.35, 0, 0, 1], emissive: [1, 0.05, 0.04], emissiveStrength: 5.0 },
  ledAmber: { name: 'Emissive_Signal_Amber', color: [0.35, 0.18, 0, 1], emissive: [1, 0.64, 0.12], emissiveStrength: 3.5 },
  screenCyan: { name: 'Emissive_Cockpit_Nav', color: [0.0, 0.06, 0.09, 1], emissive: [0.15, 0.82, 1.0], emissiveStrength: 2.6 },
  // Cruise liner marine materials
  hullObsidian: { name: 'Hull_ObsidianMarine_Clearcoat', color: [0.02, 0.024, 0.035, 1], metal: 0.48, rough: 0.25, clearcoat: 1, clearcoatRough: 0.04 },
  hullPearl: { name: 'Superstructure_PearlWhite', color: [0.91, 0.9, 0.87, 1], metal: 0.08, rough: 0.32, clearcoat: 0.7, clearcoatRough: 0.06 },
  antifoul: { name: 'Hull_Antifouling_Burgundy', color: [0.18, 0.04, 0.05, 1], metal: 0.12, rough: 0.72 },
  deckTeak: { name: 'Deck_Promenade_Teak', color: [0.46, 0.29, 0.14, 1], rough: 0.52 },
  poolAqua: { name: 'Pool_Turquoise_Water', color: [0.08, 0.68, 0.78, 0.85], rough: 0.05, metal: 0.1, clearcoat: 1 },
  cabinGlow: { name: 'Emissive_Balcony_Cabin_Warm', color: [0.28, 0.2, 0.09, 1], emissive: [1.0, 0.8, 0.46], emissiveStrength: 2.4 },
  bronze: { name: 'Propeller_Marine_Bronze', color: [0.78, 0.56, 0.3, 1], metal: 1.0, rough: 0.22 },
  navGreen: { name: 'Emissive_Nav_Starboard', color: [0, 0.22, 0, 1], emissive: [0.1, 1.0, 0.32], emissiveStrength: 4.0 },
  navRed: { name: 'Emissive_Nav_Port', color: [0.22, 0, 0, 1], emissive: [1.0, 0.06, 0.05], emissiveStrength: 4.0 },
};

function neededTextures(rootNodes) {
  const keys = new Set();
  const walk = (n) => {
    if (n.mesh) {
      for (const k of Object.keys(n.mesh.prims)) {
        const m = MAT[k];
        if (m?.normalTex) keys.add(m.normalTex);
        if (m?.baseTex) keys.add(m.baseTex);
      }
    }
    (n.children || []).forEach(walk);
  };
  rootNodes.forEach(walk);
  const out = {};
  for (const k of keys) out[k] = TEX[k];
  return out;
}

const builtManifest = [];

function writeAsset(outDir, fileName, sceneName, rootNodes, extras) {
  const { glb, stats } = writeGLB({
    name: sceneName,
    rootNodes,
    materials: MAT,
    textures: neededTextures(rootNodes),
    copyright: 'A PROVADIA Production — first-party procedural asset (scripts/v81_build_travel_glbs.mjs), 2026',
    extras,
  });
  const fullPath = path.join(outDir, fileName);
  fs.writeFileSync(fullPath, glb);
  const magic = '0x' + glb.readUInt32LE(0).toString(16);
  const row = {
    file: path.relative(ROOT, fullPath),
    bytes: glb.length,
    sha256: crypto.createHash('sha256').update(glb).digest('hex'),
    glbMagicHex: magic,
    ...stats,
  };
  builtManifest.push(row);
  console.log(`[v81-travel-glb] ${row.file}  ${(glb.length / 1024).toFixed(1)} KB  verts=${stats.vertices} tris=${stats.triangles} nodes=${stats.nodes}`);
}

function addSegmentTube(mb, p0, p1, r, mat = 'paintPrimary', seg = 12) {
  mb.add(tube((t) => [lerpN(p0[0], p1[0], t), lerpN(p0[1], p1[1], t), lerpN(p0[2], p1[2], t)], r, linspace(0, 1, 8), seg, mat));
}

// ============================================================================
// 1. ROAD BICYCLE — assets/vehicles_glb/provadia_road_bicycle_v81.glb
// ============================================================================
function buildSpokedBicycleWheel(name, R = 0.34, tireR = 0.018, spokes = 20) {
  const mb = new MeshBuilder(name);
  // Tire torus in YZ plane (axis along X)
  mb.add(torus(R - tireR, tireR, 'rubber', 56, 12), M.Ry(Math.PI / 2));
  // Aero carbon deep-section rim
  mb.add(torus(R - tireR * 2.1, tireR * 0.85, 'carbon', 56, 10), M.Ry(Math.PI / 2));
  // Gold rim brake track accent
  mb.add(torus(R - tireR * 1.55, 0.0035, 'trimGold', 56, 6), M.Ry(Math.PI / 2));
  // Hub + disc rotor
  mb.add(cylinder(0.022, 0.075, 'trimGold', 20), M.chain(M.T(-0.0375, 0, 0), M.Rz(-Math.PI / 2)));
  mb.add(cylinder(0.072, 0.004, 'disc', 28), M.chain(M.T(0.028, 0, 0), M.Rz(-Math.PI / 2)));
  // Stainless steel radial/crossed spokes
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU;
    const xHub = (i % 2 === 0 ? 1 : -1) * 0.024;
    const yRim = Math.cos(a) * (R - tireR * 2.5);
    const zRim = Math.sin(a) * (R - tireR * 2.5);
    addSegmentTube(mb, [xHub, 0, 0], [0, yRim, zRim], 0.0022, 'chrome', 6);
  }
  return mb;
}

function buildRoadBicycle() {
  const R = 0.34;
  const zRear = -0.52, zFront = 0.54;
  const pBB = [0, 0.285, -0.08];
  const pSeatCluster = [0, 0.75, -0.25];
  const pHeadTop = [0, 0.77, 0.39];
  const pHeadBot = [0, 0.61, 0.44];

  const frame = new MeshBuilder('bicycle_diamond_frame');
  // Main aero diamond tubes (paintPrimary so citizen paint color customizes frame!)
  addSegmentTube(frame, pBB, pSeatCluster, 0.021, 'paintPrimary', 14); // seat tube
  addSegmentTube(frame, pBB, pHeadBot, 0.026, 'paintPrimary', 14);     // aero down tube
  addSegmentTube(frame, pSeatCluster, pHeadTop, 0.020, 'paintPrimary', 14); // top tube
  addSegmentTube(frame, pHeadBot, pHeadTop, 0.023, 'trimGold', 14);    // 24k gold head tube lug

  // Rear triangle (chainstays & seatstays)
  for (const sx of [-1, 1]) {
    const pDrop = [sx * 0.052, R, zRear];
    addSegmentTube(frame, [sx * 0.032, pBB[1], pBB[2]], pDrop, 0.013, 'paintPrimary', 10);
    addSegmentTube(frame, [sx * 0.018, 0.70, -0.235], pDrop, 0.010, 'carbon', 10);
    frame.add(box(0.014, 0.045, 0.05, 'trimGold', 0.2, 6), M.T(pDrop[0], pDrop[1], pDrop[2]));
  }

  // Carbon aero seatpost + sculpted racing saddle + rear LED beacon
  addSegmentTube(frame, pSeatCluster, [0, 0.90, -0.29], 0.015, 'carbon', 12);
  frame.add(superellipsoid(0.068, 0.024, 0.145, 0.45, 0.55, 14, 'leatherObsidian'), M.T(0, 0.925, -0.28));
  frame.add(box(0.036, 0.02, 0.018, 'ledRed', 0.25, 6), M.T(0, 0.85, -0.305));
  // Water bottle cage & gold flask on down tube
  frame.add(cylinder(0.034, 0.15, 'trimGold', 16), M.chain(M.T(0, 0.44, 0.15), M.Rx(0.86)));

  // Steered front fork + stem + aero drop handlebars + LED trail headlight
  const fork = new MeshBuilder('bicycle_fork_and_dropbars');
  // Pivot of WheelSteer_F is at [0, R, zFront] so steering rotates cleanly around front wheel contact/hub axis
  const forkCrown = [0, 0.60 - R, 0.445 - zFront];
  const stemTop = [0, 0.83 - R, 0.37 - zFront];
  const barCenter = [0, 0.84 - R, 0.455 - zFront];
  addSegmentTube(fork, forkCrown, stemTop, 0.016, 'carbon', 12);
  addSegmentTube(fork, stemTop, barCenter, 0.016, 'trimGold', 12);
  for (const sx of [-1, 1]) {
    addSegmentTube(fork, forkCrown, [sx * 0.048, 0, 0], 0.014, 'paintPrimary', 12);
    // Drop bar curve
    fork.add(tube((t) => [
      sx * (0.02 + 0.19 * Math.min(1, t * 2.2)),
      barCenter[1] - (t > 0.45 ? (1 - Math.cos((t - 0.45) / 0.55 * Math.PI)) * 0.068 : 0),
      barCenter[2] + (t > 0.45 ? Math.sin((t - 0.45) / 0.55 * Math.PI) * 0.085 : 0),
    ], 0.013, linspace(0, 1, 18), 10, 'leatherObsidian'));
  }
  // Cycling GPS computer & front LED beam
  fork.add(box(0.052, 0.012, 0.075, 'screenCyan', 0.2, 6), M.chain(M.T(0, barCenter[1] + 0.018, barCenter[2] + 0.045), M.Rx(-0.25)));
  fork.add(cylinder(0.02, 0.055, 'trimBlack', 16), M.chain(M.T(0, barCenter[1] - 0.03, barCenter[2] + 0.02), M.Rx(Math.PI / 2)));
  fork.add(ellipsoid(0.018, 0.018, 0.01, 'ledWhite', 10), M.T(0, barCenter[1] - 0.03, barCenter[2] + 0.078));

  // Rotating crankset & pedals (pivoted at bottom bracket pBB)
  const crank = new MeshBuilder('bicycle_crank_and_pedals');
  crank.add(cylinder(0.095, 0.008, 'trimGold', 32), M.chain(M.T(0.042, 0, 0), M.Rz(-Math.PI / 2)));
  crank.add(cylinder(0.068, 0.007, 'gunmetal', 28), M.chain(M.T(0.034, 0, 0), M.Rz(-Math.PI / 2)));
  // Left & right 172.5mm crank arms + platform pedals
  addSegmentTube(crank, [0.048, 0, 0], [0.058, 0, 0.172], 0.012, 'carbon', 10);
  crank.add(box(0.085, 0.016, 0.065, 'trimGold', 0.2, 6), M.T(0.105, 0, 0.172));
  addSegmentTube(crank, [-0.048, 0, 0], [-0.058, 0, -0.172], 0.012, 'carbon', 10);
  crank.add(box(0.085, 0.016, 0.065, 'trimGold', 0.2, 6), M.T(-0.105, 0, -0.172));

  const wheelMB = buildSpokedBicycleWheel('bicycle_700c_wheel', R, 0.018, 20);

  const root = {
    name: 'PROVADIA_Aurelian_Road_Bicycle_v81',
    extras: {
      provadiaVehicle: {
        kind: 'BICYCLE',
        wheelbaseM: zFront - zRear,
        wheelRadiusM: R,
        maxSpeedKmh: 52,
        priceUsd: 0,
        civilian: true,
        weapons: 0,
      },
    },
    children: [
      { name: 'Frame_Body', mesh: frame },
      { name: 'Crank_Pedals', mesh: crank, translation: pBB, extras: { crank: true } },
      { name: 'Wheel_R', mesh: wheelMB, translation: [0, R, zRear], extras: { spin: true, spinSign: 1, radius: R } },
      {
        name: 'WheelSteer_F',
        translation: [0, R, zFront],
        extras: { steer: true, baseYaw: 0 },
        children: [
          { name: 'Fork_Handlebar', mesh: fork },
          { name: 'Wheel_F', mesh: wheelMB, extras: { spin: true, spinSign: 1, radius: R } },
        ],
      },
    ],
  };

  writeAsset(VEH_OUT, 'provadia_road_bicycle_v81.glb', root.name, [root], root.extras);
}

// ============================================================================
// 2. CRUISER MOTORBIKE — assets/vehicles_glb/provadia_cruiser_motorbike_v81.glb
// ============================================================================
function buildMotorbikeWheel(name, R, width, spokes = 7) {
  const mb = new MeshBuilder(name);
  const toX = M.Rz(-Math.PI / 2);
  const hw = width / 2;
  const rimR = R * 0.66;
  const P = [
    [rimR, -hw * 0.78],
    [rimR + (R - rimR) * 0.45, -hw],
    [R * 0.97, -hw * 0.65],
    [R, 0],
    [R * 0.97, hw * 0.65],
    [rimR + (R - rimR) * 0.45, hw],
    [rimR, hw * 0.78],
  ];
  const tp = polyPath(P);
  mb.add(lathe((t) => tp.fn(t), linspace(0, 1, 18), 48, 'rubber'), toX);
  mb.add(torus(rimR, 0.018, 'trimGold', 44, 10), M.Ry(Math.PI / 2));
  mb.add(cylinder(0.055, width * 0.85, 'gunmetal', 20), M.chain(M.T(-width * 0.425, 0, 0), toX));
  mb.add(cylinder(rimR * 0.74, 0.012, 'disc', 32), M.chain(M.T(hw * 0.68, 0, 0), toX));
  mb.add(cylinder(rimR * 0.74, 0.012, 'disc', 32), M.chain(M.T(-hw * 0.68, 0, 0), toX));
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU;
    addSegmentTube(mb, [0, 0, 0], [0, Math.cos(a) * (rimR - 0.01), Math.sin(a) * (rimR - 0.01)], 0.015, 'rim', 8);
  }
  return mb;
}

function buildCruiserMotorbike() {
  const Rf = 0.345, Rr = 0.335;
  const zRear = -0.82, zFront = 0.84;

  const body = new MeshBuilder('cruiser_motorbike_chassis');

  // Tubular cradle frame & swingarm
  for (const sx of [-1, 1]) {
    addSegmentTube(body, [sx * 0.11, 0.28, -0.32], [sx * 0.08, 0.84, 0.46], 0.022, 'trimBlack', 10);
    addSegmentTube(body, [sx * 0.11, 0.28, -0.32], [sx * 0.11, 0.28, 0.26], 0.022, 'trimBlack', 10);
    addSegmentTube(body, [sx * 0.08, 0.84, 0.46], [sx * 0.11, 0.28, 0.26], 0.022, 'trimBlack', 10);
    // Rear swingarm + gold coil-over twin shocks
    addSegmentTube(body, [sx * 0.12, 0.34, -0.34], [sx * 0.135, Rr, zRear], 0.024, 'gunmetal', 10);
    addSegmentTube(body, [sx * 0.125, 0.64, -0.44], [sx * 0.135, Rr + 0.05, zRear + 0.08], 0.026, 'trimGold', 12);
    // Rider footpegs
    body.add(cylinder(0.018, 0.13, 'rubber', 12), M.chain(M.T(sx * 0.14, 0.30, 0.24), M.Rz(sx * -Math.PI / 2)));
  }

  // Sculpted V-Twin Powertrain + 24k Gold Valve Covers + Chrome Dual Exhaust Pipes
  body.add(box(0.26, 0.24, 0.34, 'gunmetal', 0.22, 10), M.T(0, 0.36, 0.02));
  for (const tilt of [-0.42, 0.42]) {
    body.add(cylinder(0.095, 0.24, 'gunmetal', 20), M.chain(M.T(0, 0.44, 0.02), M.Rx(tilt)));
    for (let f = 0; f < 5; f++) {
      body.add(cylinder(0.115, 0.012, 'chrome', 20), M.chain(M.T(0, 0.44, 0.02), M.Rx(tilt), M.T(0, 0.04 + f * 0.036, 0)));
    }
    body.add(superellipsoid(0.105, 0.04, 0.105, 0.35, 0.35, 10, 'trimGold'), M.chain(M.T(0, 0.44, 0.02), M.Rx(tilt), M.T(0, 0.25, 0)));
  }
  // Swept chrome dual exhaust mufflers along starboard & port lower flank
  for (const sx of [-1, 1]) {
    body.add(tube((t) => [
      sx * (0.14 + 0.04 * smooth(t)),
      0.46 - 0.22 * smooth(Math.min(1, t * 2.0)),
      0.16 - t * 1.08,
    ], 0.032, linspace(0, 1, 20), 12, 'chrome'));
    body.add(cylinder(0.046, 0.46, 'chrome', 18), M.chain(M.T(sx * 0.18, 0.24, -0.58), M.Rx(-Math.PI / 2)));
  }

  // Sculpted teardrop fuel tank (Paint_Primary so citizen customizes color!) + 24k gold tank emblem strip
  body.add(superellipsoid(0.21, 0.155, 0.36, 0.55, 0.65, 18, 'paintPrimary'), M.chain(M.T(0, 0.78, 0.14), M.Rx(0.18)));
  body.add(superellipsoid(0.045, 0.162, 0.34, 0.4, 0.5, 12, 'trimGold'), M.chain(M.T(0, 0.79, 0.14), M.Rx(0.18)));

  // Quilted cognac leather two-up touring saddle + rear enveloping fender + LED taillight bar
  body.add(superellipsoid(0.185, 0.075, 0.32, 0.45, 0.55, 14, 'leatherCognac'), M.T(0, 0.66, -0.34));
  body.add(superellipsoid(0.15, 0.065, 0.20, 0.45, 0.55, 12, 'leatherCognac'), M.T(0, 0.73, -0.66));
  // Rear fender wrapping rear tire
  body.add(surface((u, v) => {
    const a = -0.35 + u * 1.45;
    const r = Rr + 0.045;
    const x = (v - 0.5) * 0.24;
    const drop = Math.cos((v - 0.5) * Math.PI) * 0.028;
    return [x, Rr + Math.cos(a) * (r + drop), zRear - Math.sin(a) * (r + drop)];
  }, linspace(0, 1, 18), linspace(0, 1, 10), { orient: 'out', mat: 'paintPrimary' }));
  body.add(box(0.18, 0.036, 0.03, 'ledRed', 0.25, 6), M.T(0, 0.58, -1.16));

  // Steered telescopic front fork, cruiser handlebars, smoked windscreen & LED projector headlight
  // Pivot at [0, Rf, zFront]
  const fork = new MeshBuilder('cruiser_front_fork_and_bars');
  const rakeDx = -0.34;
  const crownY = 0.86 - Rf;
  for (const sx of [-1, 1]) {
    addSegmentTube(fork, [sx * 0.105, 0, 0], [sx * 0.105, crownY, rakeDx], 0.026, 'trimGold', 12);
    // Swept pullback cruiser handlebars + mirrors
    fork.add(tube((t) => [
      sx * (0.06 + t * 0.34),
      crownY + 0.16 + Math.sin(t * Math.PI) * 0.04,
      rakeDx - t * 0.16,
    ], 0.016, linspace(0, 1, 14), 10, 'chrome'));
    fork.add(cylinder(0.019, 0.12, 'leatherObsidian', 12), M.chain(M.T(sx * 0.36, crownY + 0.16, rakeDx - 0.14), M.Rz(sx * -Math.PI / 2)));
    addSegmentTube(fork, [sx * 0.30, crownY + 0.17, rakeDx - 0.10], [sx * 0.38, crownY + 0.29, rakeDx - 0.08], 0.006, 'chrome', 8);
    fork.add(ellipsoid(0.055, 0.036, 0.016, 'chrome', 10), M.T(sx * 0.39, crownY + 0.30, rakeDx - 0.08));
  }
  // Triple-tree yokes, digital gauge cluster, front fender & round LED halo headlamp
  fork.add(box(0.26, 0.035, 0.09, 'trimGold', 0.2, 6), M.T(0, crownY, rakeDx));
  fork.add(box(0.14, 0.05, 0.08, 'screenCyan', 0.2, 6), M.chain(M.T(0, crownY + 0.09, rakeDx - 0.04), M.Rx(-0.45)));
  fork.add(cylinder(0.105, 0.14, 'trimBlack', 24), M.chain(M.T(0, crownY - 0.11, rakeDx + 0.06), M.Rx(Math.PI / 2)));
  fork.add(torus(0.102, 0.012, 'trimGold', 28, 8), M.T(0, crownY - 0.11, rakeDx + 0.20));
  fork.add(ellipsoid(0.092, 0.092, 0.025, 'ledWhite', 16), M.T(0, crownY - 0.11, rakeDx + 0.20));
  // Smoked touring flyscreen
  fork.add(superellipsoid(0.18, 0.19, 0.018, 0.4, 0.5, 12, 'glassSmoke'), M.chain(M.T(0, crownY + 0.16, rakeDx + 0.13), M.Rx(-0.38)));
  // Front fender
  fork.add(surface((u, v) => {
    const a = -0.55 + u * 1.15;
    const r = Rf + 0.035;
    return [(v - 0.5) * 0.16, Math.cos(a) * r, Math.sin(a) * r];
  }, linspace(0, 1, 16), linspace(0, 1, 8), { orient: 'out', mat: 'paintPrimary' }));

  const frontWheel = buildMotorbikeWheel('moto_wheel_front', Rf, 0.13, 7);
  const rearWheel = buildMotorbikeWheel('moto_wheel_rear', Rr, 0.19, 7);

  const root = {
    name: 'PROVADIA_Sovereign_Cruiser_Motorbike_v81',
    extras: {
      provadiaVehicle: {
        kind: 'MOTORBIKE',
        wheelbaseM: zFront - zRear,
        wheelRadiusM: Rf,
        maxSpeedKmh: 210,
        priceUsd: 0,
        civilian: true,
        weapons: 0,
      },
    },
    children: [
      { name: 'Body_Chassis', mesh: body },
      { name: 'Wheel_R', mesh: rearWheel, translation: [0, Rr, zRear], extras: { spin: true, spinSign: 1, radius: Rr } },
      {
        name: 'WheelSteer_F',
        translation: [0, Rf, zFront],
        extras: { steer: true, baseYaw: 0 },
        children: [
          { name: 'Fork_Handlebar', mesh: fork },
          { name: 'Wheel_F', mesh: frontWheel, extras: { spin: true, spinSign: 1, radius: Rf } },
        ],
      },
    ],
  };

  writeAsset(VEH_OUT, 'provadia_cruiser_motorbike_v81.glb', root.name, [root], root.extras);
}

// ============================================================================
// 3. OFF-ROAD 4x4 EXPEDITION SUV — assets/vehicles_glb/provadia_offroad_suv_v81.glb
// ============================================================================
function buildSuvWheel(name, R = 0.41, w = 0.285) {
  const mb = new MeshBuilder(name);
  const toX = M.Rz(-Math.PI / 2);
  const hw = w / 2;
  const rimR = 0.255;
  const P = [
    [rimR, -hw * 0.85],
    [rimR + (R - rimR) * 0.45, -hw],
    [R * 0.98, -hw * 0.78],
    [R, 0],
    [R * 0.98, hw * 0.78],
    [rimR + (R - rimR) * 0.45, hw],
    [rimR, hw * 0.85],
  ];
  const tp = polyPath(P);
  mb.add(lathe((t) => tp.fn(t), linspace(0, 1, 18), 52, 'rubber'), toX);
  mb.add(lathe((t) => [rimR - 0.005, lerpN(-w * 0.42, w * 0.42, t)], [0, 1], 36, 'rim', { orient: 'in' }), toX);
  mb.add(torus(rimR - 0.004, 0.014, 'trimGold', 40, 8), M.chain(M.T(w * 0.43, 0, 0), M.Ry(Math.PI / 2)));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    mb.add(superellipsoid(0.02, (rimR - 0.06) / 2, 0.028, 0.3, 0.3, 8, 'rim'), M.chain(M.Rx(a), M.T(w * 0.34, 0.06 + (rimR - 0.06) / 2, 0)));
  }
  mb.add(ellipsoid(0.032, 0.052, 0.052, 'goldPolished', 12), M.T(w * 0.37, 0, 0));
  mb.add(cylinder(rimR * 0.78, 0.028, 'disc', 32), M.chain(M.T(w * 0.06, 0, 0), toX));
  return mb;
}

function buildOffroadSuv() {
  const Rw = 0.41, trackX = 0.88, zF = 1.48, zR = -1.46;
  const W = profile([[-2.42, 0.78], [-2.25, 0.96], [-1.5, 1.01], [0, 1.02], [1.5, 1.0], [2.22, 0.93], [2.46, 0.74]]);
  const B = profile([[-2.46, 0.44], [-2.1, 0.36], [-1.46, 0.35], [0, 0.34], [1.48, 0.35], [2.15, 0.38], [2.46, 0.48]]);
  const T = profile([[-2.46, 1.12], [-2.32, 1.82], [-1.85, 1.88], [0.42, 1.89], [0.95, 1.32], [2.2, 1.24], [2.46, 1.06]]);
  const arches = [{ z: zF, y: 0.36, r: 0.52 }, { z: zR, y: 0.36, r: 0.52 }];

  const bottomAt = (z) => {
    let b = B(z);
    for (const a of arches) {
      const dz = z - a.z;
      if (Math.abs(dz) < a.r) b = Math.max(b, a.y + Math.sqrt(a.r * a.r - dz * dz));
    }
    return b;
  };

  const body = new MeshBuilder('offroad_suv_body');
  const zs = samples(-2.46, 2.46, 54, [-2.32, -1.85, -1.46, 0.42, 0.95, 1.48, 2.2]);
  const vs = linspace(0, 1, 41);

  // Smooth sculpted SUV unibody shell with classified panoramic glass, lower rock-sliders & body lacquer
  body.add(surface((z, v) => {
    const a = -Math.PI / 2 + TAU * v;
    const c = Math.cos(a), s = Math.sin(a);
    const w = W(z), t = T(z), b = Math.min(bottomAt(z), t - 0.04);
    const ym = b + (t - b) * 0.46;
    let x = w * sgnPow(c, 2 / 3.1);
    if (s > 0) x *= 1 - 0.11 * s * s;
    else x *= 1 - 0.06 * s * s;
    const y = s >= 0 ? ym + (t - ym) * Math.pow(s, 2 / 2.6) : ym - (ym - b) * Math.pow(-s, 2 / 4.2);
    return [x, y, z];
  }, zs, vs, {
    closedV: true,
    orient: 'out',
    classify: (z, v, cen) => {
      if (cen[1] < 0.52) return 'trimBlack';
      // Panoramic windshield, side windows & rear tailgate glass
      if (cen[1] > 1.31 && cen[1] < 1.80) {
        if (z > 0.44 && z < 0.94 && Math.abs(cen[0]) < 0.82) return 'glassSmoke'; // windshield
        if (z > -2.12 && z < 0.40 && Math.abs(cen[0]) > 0.83) return 'glassSmoke'; // side greenhouse
        if (z < -2.26 && Math.abs(cen[0]) < 0.72) return 'glassSmoke'; // rear glass
      }
      return 'paintPrimary';
    },
  }));

  // Front & rear end-caps
  for (const [zEnd, dirZ] of [[2.46, 1], [-2.46, -1]]) {
    body.add(surface((r, v) => {
      const a = -Math.PI / 2 + TAU * v;
      const c = Math.cos(a), s = Math.sin(a);
      const w = W(zEnd) * r, t = T(zEnd), b = bottomAt(zEnd);
      const ym = b + (t - b) * 0.46;
      const y = ym + ((s >= 0 ? (t - ym) * Math.pow(s, 0.78) : -(ym - b) * Math.pow(-s, 0.5)) * r);
      return [w * sgnPow(c, 0.65), y, zEnd + dirZ * (1 - r) * 0.03];
    }, linspace(0, 1, 6), vs, { closedV: true, orient: [0, 0, dirZ], mat: 'trimBlack' }));
  }

  // Signature 24k Gold slatted front grille, skid-plates, flared off-road wheel arches & roof expedition rack
  body.add(box(1.18, 0.34, 0.08, 'trimBlack', 0.16, 8), M.T(0, 0.96, 2.45));
  for (let i = -3; i <= 3; i++) {
    body.add(box(0.035, 0.30, 0.10, 'trimGold', 0.2, 6), M.T(i * 0.155, 0.96, 2.46));
  }
  // Skid plates & rock rails
  body.add(box(1.24, 0.14, 0.24, 'gunmetal', 0.2, 8), M.chain(M.T(0, 0.47, 2.38), M.Rx(-0.35)));
  body.add(box(1.24, 0.14, 0.24, 'gunmetal', 0.2, 8), M.chain(M.T(0, 0.46, -2.38), M.Rx(0.35)));
  for (const sx of [-1, 1]) {
    body.add(box(0.14, 0.06, 1.95, 'trimGold', 0.2, 6), M.T(sx * 1.03, 0.39, 0.0));
    // Dual LED matrix headlights + amber turn bars + vertical rear LED tail lamps
    body.add(box(0.28, 0.13, 0.09, 'ledWhite', 0.22, 6), M.T(sx * 0.74, 1.02, 2.43));
    body.add(box(0.24, 0.035, 0.09, 'ledAmber', 0.2, 6), M.T(sx * 0.74, 0.89, 2.43));
    body.add(box(0.15, 0.42, 0.08, 'ledRed', 0.22, 6), M.T(sx * 0.84, 1.12, -2.43));
    // Side wing mirrors
    body.add(box(0.18, 0.12, 0.11, 'paintPrimary', 0.25, 8), M.T(sx * 1.08, 1.34, 0.56));
    // Roof rack longitudinal gold rails
    addSegmentTube(body, [sx * 0.72, 1.93, -1.92], [sx * 0.72, 1.93, 0.38], 0.022, 'trimGold', 10);
  }
  for (let rz = -1.75; rz <= 0.25; rz += 0.5) {
    addSegmentTube(body, [-0.72, 1.94, rz], [0.72, 1.94, rz], 0.016, 'trimBlack', 8);
  }
  // Expedition rooftop LED lightbar
  body.add(box(1.16, 0.075, 0.11, 'trimBlack', 0.2, 6), M.T(0, 1.96, 0.38));
  body.add(box(1.08, 0.052, 0.04, 'ledWhite', 0.2, 6), M.T(0, 1.96, 0.43));

  // Interior quilted cognac seats & cockpit dashboard visible through smoked glass
  for (const sx of [-0.42, 0.42]) {
    body.add(box(0.48, 0.56, 0.46, 'leatherCognac', 0.25, 6), M.T(sx, 0.96, 0.05));
    body.add(box(0.48, 0.56, 0.46, 'leatherCognac', 0.25, 6), M.T(sx, 0.98, -0.88));
  }
  body.add(box(1.52, 0.28, 0.38, 'trimBlack', 0.2, 6), M.T(0, 1.16, 0.62));
  body.add(box(0.56, 0.14, 0.03, 'screenCyan', 0.15, 6), M.T(0.18, 1.26, 0.43));

  const wheelMB = buildSuvWheel('offroad_suv_wheel', Rw, 0.285);
  // Rear tailgate mounted full-size spare wheel
  body.add(cylinder(0.40, 0.24, 'trimBlack', 28), M.chain(M.T(0.18, 1.08, -2.54), M.Rx(Math.PI / 2)));
  body.add(torus(0.39, 0.018, 'trimGold', 32, 8), M.T(0.18, 1.08, -2.55));

  const wheelSpec = [
    { id: 'FL', x: trackX, y: Rw, z: zF, steer: true },
    { id: 'FR', x: -trackX, y: Rw, z: zF, steer: true },
    { id: 'RL', x: trackX, y: Rw, z: zR, steer: false },
    { id: 'RR', x: -trackX, y: Rw, z: zR, steer: false },
  ];

  const root = {
    name: 'PROVADIA_Expedition_Offroad_SUV_v81',
    extras: {
      provadiaVehicle: {
        kind: 'OFFROAD_SUV',
        wheelbaseM: zF - zR,
        trackWidthM: trackX * 2,
        wheelRadiusM: Rw,
        maxSpeedKmh: 215,
        priceUsd: 0,
        civilian: true,
        weapons: 0,
      },
    },
    children: [
      { name: 'Body_Chassis', mesh: body },
      ...wheelSpec.map((wd) => {
        const right = wd.x < 0;
        return {
          name: `WheelSteer_${wd.id}`,
          translation: [wd.x, wd.y, wd.z],
          rotation: right ? quatY(Math.PI) : undefined,
          extras: { steer: wd.steer, baseYaw: right ? Math.PI : 0, side: right ? 'R' : 'L' },
          children: [
            { name: `Wheel_${wd.id}`, mesh: wheelMB, extras: { spin: true, spinSign: right ? -1 : 1, radius: Rw } },
          ],
        };
      }),
    ],
  };

  writeAsset(VEH_OUT, 'provadia_offroad_suv_v81.glb', root.name, [root], root.extras);
}

// ============================================================================
// 4. MEGA CRUISE LINER — assets/vessels_glb/provadia_mega_cruise_liner_v81.glb
// ============================================================================
function buildMarinePropeller(name, R = 2.9, blades = 5) {
  const mb = new MeshBuilder(name);
  mb.add(lathe((t) => [R * 0.22 * Math.sin(Math.PI * Math.min(1, t * 1.05) / 2 + 0.3), (t - 0.5) * R * 0.5], linspace(0, 1, 8), 20, 'bronze'));
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * TAU;
    mb.add(superellipsoid(R * 0.38, R * 0.05, R * 0.2, 0.6, 0.6, 8, 'bronze'), M.chain(M.Rz(a), M.T(0, R * 0.58, 0), M.Ry(0.5)));
  }
  return mb;
}

function buildMegaCruiseLiner() {
  // 318m LOA, 38m Beam, 8.8m Draft, 12 passenger balcony & observation decks!
  const L = 318, B = 38, D = 18.8, T = 8.8;
  const deck0 = D - T; // +10.0m freeboard main promenade deck
  const z0 = -L / 2;

  const zeta = (s) => 2 * s - 1;
  const half = (s) => {
    const k = zeta(s);
    if (k >= 0) return (B / 2) * Math.pow(Math.max(0, 1 - Math.pow(k, 2.2)), 0.72);
    return (B / 2) * (1 - 0.18 * Math.pow(-k, 5.5));
  };
  const keel = (s) => {
    const k = zeta(s);
    return k >= 0 ? -T * (1 - 0.78 * Math.pow(k, 7)) : -T * (1 - 0.52 * Math.pow(-k, 6));
  };
  const top = (s) => {
    const k = zeta(s);
    return deck0 + (k >= 0 ? k * k * 2.4 : k * k * 0.8);
  };
  const zAt = (s, y) => {
    const k = zeta(s);
    const base = z0 + s * L;
    const rake = k > 0.78 ? smooth((k - 0.78) / 0.22) : 0;
    return base + rake * (y - keel(s)) * 0.55;
  };

  const hull = new MeshBuilder('mega_cruise_hull');
  const us = samples(0, 1, 60, [0.02, 0.5, 0.88, 0.96]);
  const vs = linspace(0, 1, 32);

  hull.add(surface((s, t) => {
    const th = (t - 0.5) * Math.PI;
    const b = half(s), yt = top(s), yk = keel(s);
    const x = b * sgnPow(Math.sin(th), 0.34);
    const y = yt - (yt - yk) * Math.pow(Math.abs(Math.cos(th)), 0.48);
    return [x, y, zAt(s, y)];
  }, us, vs, {
    orient: 'out',
    classify: (u, v, c) => (c[1] < -0.2 ? 'antifoul' : c[1] < 0.85 ? 'trimGold' : 'hullObsidian'),
  }));

  // Bulbous hydrodynamic bow
  hull.add(ellipsoid(3.1, 3.3, 9.5, 'antifoul', 18), M.T(0, -T + 3.4, L / 2 + 2.5));
  // Main teak promenade deck & stern transom
  hull.add(surface((s, w) => {
    const b = half(s) * 0.996;
    const y = top(s);
    return [(2 * w - 1) * b, y, zAt(s, y)];
  }, us, linspace(0, 1, 8), { orient: [0, 1, 0], mat: 'deckTeak' }));

  // 10 Terraced Balcony Stateroom Decks + Panoramic Bridge Wings + Sapphire Sky-Dome + Twin Gold-Crowned Funnels
  const sup = new MeshBuilder('mega_cruise_balcony_superstructure');
  const numDecks = 10;
  const deckH = 3.15;
  for (let d = 0; d < numDecks; d++) {
    const y = deck0 + d * deckH + deckH * 0.5;
    const tierFrac = d / numDecks;
    const lenD = 228 - tierFrac * 54;
    const widD = 33.5 - tierFrac * 4.8;
    const zCenter = -12 - tierFrac * 6;
    sup.add(box(widD, deckH * 0.88, lenD, 'hullPearl', 0.08, 8), M.T(0, y, zCenter));
    // Gold balcony slab trim & warm illuminated ocean-view balcony windows along port & starboard
    sup.add(box(widD + 1.1, 0.22, lenD + 0.8, 'trimGold', 0.06, 6), M.T(0, y - deckH * 0.44, zCenter));
    for (const sx of [-1, 1]) {
      sup.add(box(0.24, deckH * 0.52, lenD * 0.93, 'cabinGlow', 0.05, 4), M.T(sx * (widD * 0.5 + 0.05), y, zCenter));
      sup.add(box(0.18, 0.95, lenD * 0.95, 'glassSmoke', 0.05, 4), M.T(sx * (widD * 0.5 + 0.48), y - deckH * 0.14, zCenter));
    }
  }

  // Forward panoramic Navigation Bridge Observation Deck (extending 4.5m port & starboard beyond hull!)
  const bridgeY = deck0 + 8.5 * deckH;
  const bridgeZ = 82;
  sup.add(box(43.0, 3.6, 11.5, 'hullPearl', 0.12, 8), M.T(0, bridgeY, bridgeZ));
  sup.add(box(43.4, 1.85, 11.8, 'glassSmoke', 0.1, 6), M.T(0, bridgeY + 0.2, bridgeZ + 0.3));
  sup.add(box(43.6, 0.35, 12.0, 'trimGold', 0.08, 6), M.T(0, bridgeY + 1.9, bridgeZ));
  sup.add(ellipsoid(0.45, 0.45, 0.45, 'navRed', 10), M.T(-21.8, bridgeY + 0.4, bridgeZ));
  sup.add(ellipsoid(0.45, 0.45, 0.45, 'navGreen', 10), M.T(21.8, bridgeY + 0.4, bridgeZ));

  // Top Lido Sun Deck: Sapphire Glass Solarium Dome, Turquoise Sky-Pool & Twin Sovereign Funnels
  const topY = deck0 + numDecks * deckH;
  sup.add(box(28.5, 0.5, 168, 'deckTeak', 0.08, 6), M.T(0, topY + 0.25, -18));
  sup.add(box(11.5, 0.4, 34, 'poolAqua', 0.15, 6), M.T(0, topY + 0.55, 16));
  sup.add(superellipsoid(12.2, 6.8, 22.0, 0.75, 0.75, 18, 'glassSapphire'), M.T(0, topY + 3.4, 52));
  // Gold geodesic arches over Sapphire Solarium
  for (let k = -2; k <= 2; k++) {
    sup.add(torus(12.3, 0.22, 'trimGold', 32, 8), M.chain(M.T(0, topY + 0.4, 52 + k * 7.5), M.Ry(0)));
  }
  // Sculpted Twin Swept Funnels in Obsidian & 24k Gold Wing Crown
  for (const fz of [-34, -68]) {
    sup.add(superellipsoid(4.6, 8.5, 9.2, 0.42, 0.55, 14, 'hullObsidian'), M.chain(M.T(0, topY + 8.2, fz), M.Rx(-0.18)));
    sup.add(superellipsoid(6.8, 1.1, 11.4, 0.35, 0.5, 14, 'trimGold'), M.chain(M.T(0, topY + 15.8, fz - 1.6), M.Rx(-0.12)));
  }
  // Radar Mast & Bow Helipad Ring
  sup.add(cylinder(0.55, 14, 'trimGold', 14), M.T(0, topY + 0.5, 68));
  sup.add(torus(7.2, 0.28, 'trimGold', 36, 8), M.chain(M.T(0, deck0 + 1.9, 126), M.Rx(Math.PI / 2)));

  const propMB = buildMarinePropeller('cruise_azipod_prop', 3.1, 5);
  const rudderMB = new MeshBuilder('cruise_rudder');
  rudderMB.add(superellipsoid(0.45, 3.4, 2.6, 0.45, 0.5, 10, 'gunmetal'));

  const vesselExtras = {
    provadiaVessel: {
      kind: 'MEGA_CRUISE_LINER',
      lengthM: L,
      beamM: B,
      draftM: T,
      depthM: D,
      maxSpeedKn: 24,
      deckY: deck0,
      decksCount: 12,
      sleepingCabinsCount: 1420,
      helm: [0, bridgeY, bridgeZ + 3],
      board: [14, deck0 + 0.3, 0],
      subsea: false,
      civilian: true,
      weapons: 0,
    },
  };

  const root = {
    name: 'PROVADIA_Sovereign_Mega_Cruise_Liner_v81',
    extras: vesselExtras,
    children: [
      { name: 'Hull', mesh: hull },
      { name: 'Promenade_Decks', mesh: sup },
      { name: 'Propeller_Port', mesh: propMB, translation: [-6.8, -T + 3.4, -L / 2 + 8], extras: { spin: true } },
      { name: 'Propeller_Starboard', mesh: propMB, translation: [6.8, -T + 3.4, -L / 2 + 8], extras: { spin: true } },
      { name: 'Rudder_Main', mesh: rudderMB, translation: [0, -T + 4.2, -L / 2 + 3.2] },
    ],
  };

  writeAsset(VES_OUT, 'provadia_mega_cruise_liner_v81.glb', root.name, [root], vesselExtras);
}

buildRoadBicycle();
buildCruiserMotorbike();
buildOffroadSuv();
buildMegaCruiseLiner();

console.log(JSON.stringify({ ok: true, builtCount: builtManifest.length, assets: builtManifest }, null, 2));
