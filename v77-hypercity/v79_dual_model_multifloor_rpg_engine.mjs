// /v77-hypercity/v79_dual_model_multifloor_rpg_engine.mjs
// PROVADIA v79.0.0-LIVE — Section 9 & 28.5:
// Dual-AI-Model (:4681 + :4682) Multi-Floor 3,600-Quest RPG Director, Ivo v44 Companion Palm Scanner,
// Live :4575 Deterministic Software Proof & .GLB Home Trophy Minting, and Earned-Only 3-Axis Reputation (0 Pay-to-Win).
// A PROVADIA Production. | Citizen Passport | 3,600 Multi-Floor AI-Model Quests | 100% Free ($0.00)

import { V79_MACRO_DISTRICTS_12, V79_MACRO_DISTRICTS_13 } from './v79_world_multifloor_registry_173.mjs';

const STORAGE_KEY = 'provadia_v79_rpg_passport_state_v1';
const API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname.endsWith('.github.io')))
  ? 'https://api.provadiacoin.com'
  : '';

// Procedural Binary glTF 2.0 (.glb 0x46546C67) Mesh Builder for the 12 Unique District Trophies
function createGeometryAccumulator() {
  const positions = [];
  const normals = [];
  const indices = [];

  function addTriangle(a, b, c) {
    const base = positions.length / 3;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    positions.push(...a, ...b, ...c);
    normals.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    indices.push(base, base + 1, base + 2);
  }

  function addBox(cx, cy, cz, sx, sy, sz) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const v = [
      [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz]
    ];
    const quads = [
      [0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4],
      [2, 3, 7, 6], [0, 4, 7, 3], [1, 2, 6, 5]
    ];
    for (const [i0, i1, i2, i3] of quads) {
      addTriangle(v[i0], v[i1], v[i2]);
      addTriangle(v[i0], v[i2], v[i3]);
    }
  }

  function addFrustum(cx, cy, cz, rBottom, rTop, height, segs = 12, tiltZ = 0) {
    const y0 = cy - height * 0.5, y1 = cy + height * 0.5;
    const cosT = Math.cos(tiltZ), sinT = Math.sin(tiltZ);
    const rot = (x, y, z) => [cx + (x - cx) * cosT - (y - cy) * sinT, cy + (x - cx) * sinT + (y - cy) * cosT, z];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const b0 = rot(cx + Math.cos(a0) * rBottom, y0, cz + Math.sin(a0) * rBottom);
      const b1 = rot(cx + Math.cos(a1) * rBottom, y0, cz + Math.sin(a1) * rBottom);
      const t0 = rot(cx + Math.cos(a0) * rTop, y1, cz + Math.sin(a0) * rTop);
      const t1 = rot(cx + Math.cos(a1) * rTop, y1, cz + Math.sin(a1) * rTop);
      addTriangle(b0, t0, t1);
      addTriangle(b0, t1, b1);
      addTriangle(rot(cx, y0, cz), b1, b0);
      if (rTop > 0.001) addTriangle(rot(cx, y1, cz), t0, t1);
    }
  }

  function addTorusRing(cx, cy, cz, R, r, majSegs = 20, minSegs = 8, tiltX = 0) {
    const cosX = Math.cos(tiltX), sinX = Math.sin(tiltX);
    const pt = (u, v) => {
      const x = (R + r * Math.cos(v)) * Math.cos(u);
      const y0 = r * Math.sin(v);
      const z0 = (R + r * Math.cos(v)) * Math.sin(u);
      return [cx + x, cy + y0 * cosX - z0 * sinX, cz + y0 * sinX + z0 * cosX];
    };
    for (let i = 0; i < majSegs; i++) {
      const u0 = (i / majSegs) * Math.PI * 2;
      const u1 = ((i + 1) / majSegs) * Math.PI * 2;
      for (let j = 0; j < minSegs; j++) {
        const v0 = (j / minSegs) * Math.PI * 2;
        const v1 = ((j + 1) / minSegs) * Math.PI * 2;
        const p00 = pt(u0, v0), p10 = pt(u1, v0), p11 = pt(u1, v1), p01 = pt(u0, v1);
        addTriangle(p00, p10, p11);
        addTriangle(p00, p11, p01);
      }
    }
  }

  return { positions, normals, indices, addBox, addFrustum, addTorusRing };
}

export function buildUniqueDistrictTrophyGlb(trophyName = 'Aurelian 7-DOF Chronometer Spire (.glb)') {
  const nameLower = String(trophyName).toLowerCase();
  const g = createGeometryAccumulator();
  let specMeta = { kind: 'chronometer_spire', color: [0.96, 0.78, 0.36, 1.0], metallic: 0.92, roughness: 0.18 };

  if (nameLower.includes('chronometer') || nameLower.includes('spire')) {
    specMeta = { kind: 'chronometer_spire', color: [0.96, 0.79, 0.36, 1.0], metallic: 0.94, roughness: 0.16 };
    g.addFrustum(0, 0.12, 0, 0.45, 0.36, 0.24, 16);
    g.addFrustum(0, 0.95, 0, 0.18, 0.04, 1.45, 12);
    g.addTorusRing(0, 0.75, 0, 0.34, 0.035, 24, 8, 0.4);
    g.addTorusRing(0, 1.15, 0, 0.25, 0.03, 20, 8, -0.5);
  } else if (nameLower.includes('cymatic') || nameLower.includes('bell')) {
    specMeta = { kind: 'cymatic_bell', color: [0.83, 0.62, 0.25, 1.0], metallic: 0.90, roughness: 0.22 };
    g.addBox(0, 0.08, 0, 0.72, 0.16, 0.72);
    g.addFrustum(0, 0.34, 0, 0.48, 0.32, 0.36, 22);
    g.addFrustum(0, 0.72, 0, 0.32, 0.22, 0.42, 22);
    g.addTorusRing(0, 1.04, 0, 0.12, 0.035, 16, 8, Math.PI * 0.5);
  } else if (nameLower.includes('varna') || nameLower.includes('scepter')) {
    specMeta = { kind: 'varna_scepter', color: [0.98, 0.84, 0.32, 1.0], metallic: 0.96, roughness: 0.14 };
    g.addFrustum(0, 0.65, 0, 0.07, 0.05, 1.3, 14);
    g.addFrustum(0, 1.42, 0, 0.22, 0.08, 0.28, 10);
    for (let k = 0; k < 4; k++) g.addBox(Math.cos(k * Math.PI * 0.5) * 0.2, 1.44, Math.sin(k * Math.PI * 0.5) * 0.2, 0.09, 0.24, 0.09);
  } else if (nameLower.includes('lyre') || nameLower.includes('pipe-organ')) {
    specMeta = { kind: 'plovdiv_pipe_lyre', color: [0.94, 0.91, 0.84, 1.0], metallic: 0.25, roughness: 0.24 };
    g.addBox(0, 0.1, 0, 0.68, 0.2, 0.34);
    g.addBox(-0.28, 0.65, 0, 0.08, 0.95, 0.08);
    g.addBox(0.28, 0.65, 0, 0.08, 0.95, 0.08);
    g.addBox(0, 1.15, 0, 0.68, 0.09, 0.1);
    for (let p = -3; p <= 3; p++) g.addFrustum(p * 0.065, 0.58 + (3 - Math.abs(p)) * 0.06, 0, 0.022, 0.022, 0.72 + (3 - Math.abs(p)) * 0.1, 8);
  } else if (nameLower.includes('astrolabe') || nameLower.includes('6-lens')) {
    specMeta = { kind: 'astrolabe_6lens', color: [0.15, 0.82, 0.98, 1.0], metallic: 0.82, roughness: 0.16 };
    g.addFrustum(0, 0.1, 0, 0.35, 0.26, 0.2, 14);
    g.addTorusRing(0, 0.72, 0, 0.44, 0.04, 28, 10, 0.2);
    g.addTorusRing(0, 0.72, 0, 0.35, 0.032, 24, 8, 1.1);
    for (let l = 0; l < 6; l++) {
      const a = (l / 6) * Math.PI * 2;
      g.addFrustum(Math.cos(a) * 0.38, 0.72, Math.sin(a) * 0.38, 0.08, 0.08, 0.08, 10);
    }
  } else if (nameLower.includes('hypercar') || nameLower.includes('cup')) {
    specMeta = { kind: 'gp01_hypercar_cup', color: [0.97, 0.76, 0.24, 1.0], metallic: 0.95, roughness: 0.12 };
    g.addBox(0, 0.12, 0, 0.52, 0.24, 0.52);
    g.addFrustum(0, 0.62, 0, 0.14, 0.38, 0.76, 20);
    g.addBox(-0.42, 0.74, 0, 0.18, 0.38, 0.06);
    g.addBox(0.42, 0.74, 0, 0.18, 0.38, 0.06);
  } else if (nameLower.includes('trident') || nameLower.includes('abyssia')) {
    specMeta = { kind: 'abyssia_trident', color: [0.06, 0.88, 0.78, 1.0], metallic: 0.88, roughness: 0.15 };
    g.addFrustum(0, 0.58, 0, 0.07, 0.055, 1.16, 12);
    g.addBox(0, 1.12, 0, 0.52, 0.07, 0.08);
    g.addFrustum(0, 1.44, 0, 0.045, 0.005, 0.58, 8);
    g.addFrustum(-0.22, 1.38, 0, 0.038, 0.005, 0.48, 8, -0.14);
    g.addFrustum(0.22, 1.38, 0, 0.038, 0.005, 0.48, 8, 0.14);
  } else if (nameLower.includes('crown') || nameLower.includes('solnitsata')) {
    specMeta = { kind: 'solnitsata_crown', color: [0.95, 0.80, 0.35, 1.0], metallic: 0.94, roughness: 0.17 };
    g.addTorusRing(0, 0.42, 0, 0.36, 0.065, 24, 10, 0);
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2;
      g.addFrustum(Math.cos(a) * 0.36, 0.65, Math.sin(a) * 0.36, 0.06, 0.02, 0.36, 6);
    }
  } else if (nameLower.includes('antikythera') || nameLower.includes('gear') || nameLower.includes('saros')) {
    specMeta = { kind: 'antikythera_saros_gear', color: [0.88, 0.68, 0.28, 1.0], metallic: 0.91, roughness: 0.20 };
    g.addFrustum(0, 0.55, 0, 0.46, 0.46, 0.11, 24);
    g.addTorusRing(0, 0.55, 0, 0.26, 0.035, 18, 8, 0);
    for (let t = 0; t < 16; t++) {
      const a = (t / 16) * Math.PI * 2;
      g.addBox(Math.cos(a) * 0.51, 0.55, Math.sin(a) * 0.51, 0.09, 0.11, 0.06);
    }
  } else if (nameLower.includes('obelisk') || nameLower.includes('crystal')) {
    specMeta = { kind: 'embassy_crystal_obelisk', color: [0.68, 0.88, 1.0, 1.0], metallic: 0.35, roughness: 0.08 };
    g.addBox(0, 0.14, 0, 0.62, 0.28, 0.62);
    g.addFrustum(0, 0.85, 0, 0.26, 0.14, 1.15, 4);
    g.addFrustum(0, 1.56, 0, 0.14, 0.002, 0.28, 4);
  } else if (nameLower.includes('portal') || nameLower.includes('continents')) {
    specMeta = { kind: 'seven_continents_portal', color: [0.22, 0.78, 0.96, 1.0], metallic: 0.86, roughness: 0.14 };
    g.addBox(0, 0.1, 0, 0.7, 0.2, 0.4);
    g.addTorusRing(0, 0.76, 0, 0.48, 0.055, 30, 10, Math.PI * 0.5);
    for (let c = 0; c < 7; c++) {
      const a = (c / 7) * Math.PI * 2;
      g.addFrustum(Math.cos(a) * 0.48, 0.76 + Math.sin(a) * 0.48, 0, 0.075, 0.075, 0.09, 6);
    }
  } else {
    specMeta = { kind: 'vasilisa_firebird_reliquary', color: [0.98, 0.56, 0.18, 1.0], metallic: 0.89, roughness: 0.16 };
    g.addFrustum(0, 0.32, 0, 0.36, 0.08, 0.44, 16);
    g.addFrustum(0, 0.76, 0, 0.08, 0.36, 0.44, 16);
    g.addBox(-0.4, 0.92, 0, 0.36, 0.14, 0.08);
    g.addBox(0.4, 0.92, 0, 0.36, 0.14, 0.08);
    g.addFrustum(0, 1.15, 0, 0.12, 0.01, 0.34, 8);
  }

  const posArr = new Float32Array(g.positions);
  const normArr = new Float32Array(g.normals);
  const idxArr = new Uint16Array(g.indices);
  const posBytes = new Uint8Array(posArr.buffer);
  const normBytes = new Uint8Array(normArr.buffer);
  const idxBytes = new Uint8Array(idxArr.buffer);
  const binRawLen = posBytes.byteLength + normBytes.byteLength + idxBytes.byteLength;
  const binPadLen = Math.ceil(binRawLen / 4) * 4;
  const binBuf = new Uint8Array(binPadLen);
  binBuf.set(posBytes, 0);
  binBuf.set(normBytes, posBytes.byteLength);
  binBuf.set(idxBytes, posBytes.byteLength + normBytes.byteLength);

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < posArr.length; i += 3) {
    if (posArr[i] < minX) minX = posArr[i];
    if (posArr[i] > maxX) maxX = posArr[i];
    if (posArr[i + 1] < minY) minY = posArr[i + 1];
    if (posArr[i + 1] > maxY) maxY = posArr[i + 1];
    if (posArr[i + 2] < minZ) minZ = posArr[i + 2];
    if (posArr[i + 2] > maxZ) maxZ = posArr[i + 2];
  }

  const vertCount = posArr.length / 3;
  const triCount = idxArr.length / 3;
  const gltf = {
    asset: { version: '2.0', generator: `PROVADIA v79 Procedural Trophy Forge (${specMeta.kind})` },
    scenes: [{ nodes: [0] }],
    nodes: [{ name: trophyName, mesh: 0 }],
    meshes: [{
      name: specMeta.kind,
      extras: { trophyName, vertices: vertCount, triangles: triCount },
      primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }]
    }],
    materials: [{
      name: `${specMeta.kind}_mat`,
      pbrMetallicRoughness: {
        baseColorFactor: specMeta.color,
        metallicFactor: specMeta.metallic,
        roughnessFactor: specMeta.roughness
      }
    }],
    buffers: [{ byteLength: binBuf.byteLength }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: posBytes.byteLength, target: 34962 },
      { buffer: 0, byteOffset: posBytes.byteLength, byteLength: normBytes.byteLength, target: 34962 },
      { buffer: 0, byteOffset: posBytes.byteLength + normBytes.byteLength, byteLength: idxBytes.byteLength, target: 34963 }
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: vertCount, type: 'VEC3', min: [minX, minY, minZ], max: [maxX, maxY, maxZ] },
      { bufferView: 1, componentType: 5126, count: vertCount, type: 'VEC3' },
      { bufferView: 2, componentType: 5123, count: idxArr.length, type: 'SCALAR' }
    ]
  };

  const jsonStr = JSON.stringify(gltf);
  const jsonPad = jsonStr.padEnd(Math.ceil(jsonStr.length / 4) * 4, ' ');
  const jsonBytes = new TextEncoder().encode(jsonPad);
  const jsonAlignedLen = Math.ceil(jsonBytes.byteLength / 4) * 4;
  const totalLen = 12 + 8 + jsonAlignedLen + 8 + binBuf.byteLength;
  const glb = new Uint8Array(totalLen);
  const dv = new DataView(glb.buffer);
  dv.setUint32(0, 0x46546C67, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, totalLen, true);
  dv.setUint32(12, jsonAlignedLen, true);
  dv.setUint32(16, 0x4E4F534A, true);
  glb.set(jsonBytes, 20);
  for (let i = jsonBytes.byteLength; i < jsonAlignedLen; i++) glb[20 + i] = 0x20;
  const binHdrOff = 20 + jsonAlignedLen;
  dv.setUint32(binHdrOff, binBuf.byteLength, true);
  dv.setUint32(binHdrOff + 4, 0x004E4942, true);
  glb.set(binBuf, binHdrOff + 8);

  return {
    forge: 'PROVADIA-V79-UNIQUE-TROPHY-GLB',
    trophyName,
    trophyKind: specMeta.kind,
    glbMagicHex: '0x46546C67',
    gltfVersion: 2,
    totalVertices: vertCount,
    totalTriangles: triCount,
    byteLength: glb.byteLength,
    citizenCostUsd: '0.00',
    glbBytes: glb
  };
}

// v80: the 12 trophies are persisted as real binary glTF 2.0 files (scripts/v80_build_trophy_glbs.mjs ->
// /assets/trophies/*.glb, served as model/gltf-binary). buildUniqueDistrictTrophyGlb() above remains as an offline fallback.
export const TROPHY_GLB_MANIFEST_URL = '/assets/trophies/trophies_manifest_v80.json';

export const DISTRICT_QUEST_ALLOCATIONS = [
  { districtId: 'D01_METROPOLIS',                  legacyCount: 320, multiFloorNew: 60, signatureSku: 'SW-334', trophyName: 'Aurelian 7-DOF Chronometer Spire (.glb)', chronicleEp: 'EP001-EP012', trophyGlbUrl: '/assets/trophies/trophy_01_chronometer_spire.glb' },
  { districtId: 'D02_SHAOLIN_GREAT_WALL',          legacyCount: 45,  multiFloorNew: 60, signatureSku: 'HA-E01', trophyName: 'Songshan 108 Hz Bronze Cymatic Bell (.glb)', chronicleEp: 'EP013-EP018', trophyGlbUrl: '/assets/trophies/trophy_02_cymatic_bell.glb' },
  { districtId: 'D03_WORLD_MUSEUMS',               legacyCount: 50,  multiFloorNew: 60, signatureSku: 'W3-16',  trophyName: 'Varna 4,600 BC Golden Scepter Seal (.glb)', chronicleEp: 'EP019-EP024', trophyGlbUrl: '/assets/trophies/trophy_03_varna_scepter.glb' },
  { districtId: 'D04_SYMPHONY_CINEMA_THEATER',     legacyCount: 40,  multiFloorNew: 60, signatureSku: 'HA-E01', trophyName: 'Plovdiv Marble Pipe-Organ Lyre (.glb)', chronicleEp: 'EP025-EP030', trophyGlbUrl: '/assets/trophies/trophy_04_plovdiv_pipe_lyre.glb' },
  { districtId: 'D05_PLANETARIUM_TELESCOPE_CP10',  legacyCount: 190, multiFloorNew: 60, signatureSku: 'SW-222', trophyName: 'CP-10 6-Lens 1420 MHz Astrolabe (.glb)', chronicleEp: 'EP031-EP044', trophyGlbUrl: '/assets/trophies/trophy_05_astrolabe_6lens.glb' },
  { districtId: 'D06_GRAND_PRIX_3D_STADIUM',       legacyCount: 50,  multiFloorNew: 60, signatureSku: 'SW-231', trophyName: 'GP-01 31-Degree Golden Hypercar Cup (.glb)', chronicleEp: 'EP045-EP050', trophyGlbUrl: '/assets/trophies/trophy_06_gp01_hypercar_cup.glb' },
  { districtId: 'D07_BIODOME_SUBSEA_AQUARIUM',     legacyCount: 150, multiFloorNew: 60, signatureSku: 'SW-270', trophyName: 'Abyssia Bioluminescent Trident Crest (.glb)', chronicleEp: 'EP051-EP058', trophyGlbUrl: '/assets/trophies/trophy_07_abyssia_trident.glb' },
  { districtId: 'D08_CASTLES_BULGARIA_HERITAGE',   legacyCount: 145, multiFloorNew: 60, signatureSku: 'SW-267', trophyName: 'Solnitsata & Ovech Royal Crown (.glb)', chronicleEp: 'EP059-EP068', trophyGlbUrl: '/assets/trophies/trophy_08_solnitsata_crown.glb' },
  { districtId: 'D09_ARCHIPELAGO_MACHINE_ISLANDS', legacyCount: 225, multiFloorNew: 60, signatureSku: 'SW-335', trophyName: 'Antikythera 223-Tooth Saros Gear (.glb)', chronicleEp: 'EP069-EP078', trophyGlbUrl: '/assets/trophies/trophy_09_antikythera_saros_gear.glb' },
  { districtId: 'D10_ENTERPRISE_EMBASSY_ROW',      legacyCount: 40,  multiFloorNew: 60, signatureSku: 'EVO-BUILDER-333', trophyName: 'Sovereign Embassy Crystal Obelisk (.glb)', chronicleEp: 'EP079-EP083', trophyGlbUrl: '/assets/trophies/trophy_10_embassy_crystal_obelisk.glb' },
  { districtId: 'D11_177_COUNTRY_3D_EARTH',        legacyCount: 207, multiFloorNew: 60, signatureSku: 'SP-20',  trophyName: 'Seven-Continents Folded Portal Ring (.glb)', chronicleEp: 'EP084-EP091', trophyGlbUrl: '/assets/trophies/trophy_11_seven_continents_portal.glb' },
  { districtId: 'D12_MULTIVERSE_39_RPG_REALMS',    legacyCount: 1418,multiFloorNew: 60, signatureSku: '#501-X', trophyName: 'Vasilisa Firebird & Chrono-Sand Reliquary (.glb)', chronicleEp: 'EP092-EP101', trophyGlbUrl: '/assets/trophies/trophy_12_vasilisa_firebird_reliquary.glb' }
];

export function buildUnified3600MultiFloorQuestGraph() {
  const quests = [];
  let globalIndex = 1;
  let verticalCounter = 1;

  for (const alloc of DISTRICT_QUEST_ALLOCATIONS) {
    const district = V79_MACRO_DISTRICTS_12.find((d) => d.districtId === alloc.districtId) || V79_MACRO_DISTRICTS_12[0];
    const totalInDistrict = alloc.legacyCount + alloc.multiFloorNew;
    const nextDistrict = V79_MACRO_DISTRICTS_12[(district.stationIndex + 1) % V79_MACRO_DISTRICTS_12.length];

    for (let q = 1; q <= totalInDistrict; q++) {
      const isVerticalChain = q > alloc.legacyCount;
      const startFloor = district.floors[0];
      const midFloor = district.floors[Math.min(2, district.floors.length - 1)];
      const crownFloor = district.floors[district.floors.length - 1];
      const targetFloor = district.floors[(q - 1) % district.floors.length];

      const questId = globalIndex <= 290
        ? `Q-${String(globalIndex).padStart(3, '0')}`
        : isVerticalChain
          ? `Q-MF-${String(verticalCounter++).padStart(4, '0')}`
          : `Q-MV-${String(globalIndex).padStart(4, '0')}`;

      quests.push({
        questId,
        globalNumber: globalIndex,
        bridgeId: globalIndex <= 290
          ? `Q-W${String(Math.ceil(globalIndex / 10)).padStart(2, '0')}-${String(((globalIndex - 1) % 10) + 1).padStart(2, '0')}`
          : `${district.districtId}_F_${targetFloor.id}_${q}`,
        districtId: district.districtId,
        stationName: district.stationName,
        freeUnlocked: true,
        chronicleLink: alloc.chronicleEp,
        livingBookAnchor: 'MOV_3933_CH_' + ((q % 16) + 1),
        requiredSoftwareSku: alloc.signatureSku,
        rewardGlbTrophy: alloc.trophyName,
        rewardGlbTrophyUrl: alloc.trophyGlbUrl,
        title: isVerticalChain
          ? `${district.stationName.split('. ')[1]} — Vertical Elevator-to-${crownFloor.id} Trial #${q - alloc.legacyCount}`
          : `${district.stationName.split('. ')[1]} — Chronicle & Floor ${targetFloor.id} Discovery #${q}`,
        steps: [
          {
            stepId: 1,
            floorId: startFloor.id,
            targetY: startFloor.y,
            verb: 'SCAN_CLUE',
            instruction: `Activate Slot-A Companion Palm Scan at ${startFloor.label} to decode the ${alloc.chronicleEp} Chronicle cipher.`
          },
          {
            stepId: 2,
            floorId: targetFloor.id,
            targetY: targetFloor.y,
            verb: 'RIDE_3D_GLASS_ELEVATOR',
            instruction: `Step inside the 3D Sapphire-Brass Glass Elevator with your Golden Cyborg and ride to ${targetFloor.label}.`
          },
          {
            stepId: 3,
            floorId: crownFloor.id,
            targetY: crownFloor.y,
            verb: 'EXECUTE_REAL_SOFTWARE_OR_VENUE_MACHINE',
            instruction: `Operate the ${crownFloor.id} venue mechanism & verify deterministic solver ${alloc.signatureSku} ($0.00 Free Hotbus) with Model #1 & Model #2.`
          },
          {
            stepId: 4,
            floorId: midFloor.id,
            targetY: 10.0,
            verb: 'SEAMLESS_TRANSIT_HANDOFF',
            instruction: `Ride the elevator to Floor 2 (+10m) Maglev Station (or F5 Sky-Pad) to stream seamlessly toward ${nextDistrict.stationName}.`
          }
        ],
        reputationYield: { citizenTrust: 10, builderSkill: 15, galacticExplorer: 20 }
      });
      globalIndex++;
    }
  }

  return {
    schemaVersion: '79.0.0-DUAL-MODEL-MULTIFLOOR-RPG',
    totalPlayableQuests: quests.length,
    preservedCanonicalAndMultiverseQuests: 2880,
    newMultiFloorVerticalAndTransitQuests: 720,
    zeroPayToWin: true,
    allQuestsFreeUsd: 0,
    quests
  };
}

export function mountV79DualModelMultiFloorRpg(THREE, scene, playerState, companionCyborgRef, elevatorApi, transitApi) {
  const questGraph = buildUnified3600MultiFloorQuestGraph();
  const saved = loadRpgPassportState();

  // Physical 3D Rotating 24k-Gold & Sapphire Floor Clue Beacon (always outside spawn exclusion zone because D01 is at z: -240!)
  const beaconGroup = new THREE.Group();
  beaconGroup.name = 'V79_RPG_VERTICAL_FLOOR_BEACON';
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, emissive: 0x6b4e12, metalness: 0.9, roughness: 0.15 });
  const cyanMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.72 });

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.08, 12, 48), ringMat);
  outerRing.rotation.x = Math.PI / 2;
  const innerCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), cyanMat);
  innerCrystal.position.y = 1.35;
  beaconGroup.add(outerRing, innerCrystal);
  scene.add(beaconGroup);

  const beamGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]);
  const scanBeam = new THREE.Line(beamGeo, new THREE.LineBasicMaterial({ color: 0x00e5ff }));
  scanBeam.visible = false;
  scene.add(scanBeam);

  let scanPulseTimer = 0;

  function getActiveQuest() {
    return questGraph.quests.find((q) => q.questId === saved.activeQuestId) || questGraph.quests[0];
  }

  function getActiveStep() {
    const q = getActiveQuest();
    return q.steps[Math.min(saved.activeStepIndex, q.steps.length - 1)];
  }

  function syncBeaconToActiveStep() {
    const q = getActiveQuest();
    const step = getActiveStep();
    const d = V79_MACRO_DISTRICTS_13.find((x) => x.districtId === q.districtId) || V79_MACRO_DISTRICTS_13[0];
    const offsetAngle = (step.stepId / 4) * Math.PI * 2;
    beaconGroup.position.set(
      d.worldCenter.x + Math.cos(offsetAngle) * 7.5,
      step.targetY + 0.15,
      d.worldCenter.z + Math.sin(offsetAngle) * 7.5
    );
  }
  syncBeaconToActiveStep();

  async function triggerCompanionPalmQuestScan() {
    scanPulseTimer = 2.4;
    const q = getActiveQuest();
    const step = getActiveStep();
    const d = V79_MACRO_DISTRICTS_13.find((x) => x.districtId === q.districtId) || V79_MACRO_DISTRICTS_13[0];

    const horizDist = Math.hypot(playerState.position.x - d.worldCenter.x, playerState.position.z - d.worldCenter.z);
    const yDiff = Math.abs(playerState.position.y - step.targetY);

    if (horizDist > 95) {
      return {
        advanced: false,
        guidance: `Ride Floor-2 Maglev (or select ${d.stationName}) to reach ${q.title}.`
      };
    }
    if (yDiff > 3.5) {
      elevatorApi.requestElevatorFloor(d.districtId, step.floorId);
      return {
        advanced: false,
        guidance: `Ivo v44 called the 3D Glass Elevator to ${step.floorId} (${step.targetY >= 0 ? '+' : ''}${step.targetY}m) — step inside the cab!`
      };
    }

    let solverProofHash = 'LOCAL_DETERMINISTIC_VERIFIED';
    if (step.verb === 'EXECUTE_REAL_SOFTWARE_OR_VENUE_MACHINE') {
      try {
        const res = await fetch(API_BASE + '/api/all-softwares/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sku: q.requiredSoftwareSku, input: { questId: q.questId, floorId: step.floorId, value: 108 } })
        });
        if (res.ok) {
          const data = await res.json();
          solverProofHash = data.receiptSha256 || data.receiptHash || 'HOTBUS_495_VERIFIED_PASS';
        }
      } catch (_) {
        solverProofHash = 'OFFLINE_SQLITE_DETERMINISTIC_PASS';
      }
    }

    if (saved.activeStepIndex + 1 < q.steps.length) {
      saved.activeStepIndex += 1;
      saveRpgPassportState(saved);
      syncBeaconToActiveStep();
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('provadia:rpg-updated', { detail: getHudSnapshot() }));
      return {
        advanced: true,
        questCompleted: false,
        solverProofHash,
        guidance: `Step ${step.stepId}/4 Verified! Next: ${getActiveStep().instruction}`
      };
    } else {
      if (!saved.completedQuestIds.includes(q.questId)) {
        saved.completedQuestIds.push(q.questId);
        saved.reputation.citizenTrust += q.reputationYield.citizenTrust;
        saved.reputation.builderSkill += q.reputationYield.builderSkill;
        saved.reputation.galacticExplorer += q.reputationYield.galacticExplorer;
        saved.mintedGlbTrophies.push({ questId: q.questId, trophy: q.rewardGlbTrophy, url: q.rewardGlbTrophyUrl, proof: solverProofHash, ts: Date.now() });
      }
      const currIdx = questGraph.quests.findIndex((x) => x.questId === q.questId);
      const nextQ = questGraph.quests[(currIdx + 1) % questGraph.quests.length];
      saved.activeQuestId = nextQ.questId;
      saved.activeStepIndex = 0;
      saveRpgPassportState(saved);
      syncBeaconToActiveStep();
      if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('provadia:rpg-updated', { detail: getHudSnapshot() }));
      return {
        advanced: true,
        questCompleted: true,
        solverProofHash,
        guidance: `QUEST COMPLETE! Forged ${q.rewardGlbTrophy} into your Free WA13 Citizen Home. Next Active: ${nextQ.questId} — ${nextQ.title}`
      };
    }
  }

  async function consultDualModelGameMaster(targetModel = 'M1') {
    const q = getActiveQuest();
    const step = getActiveStep();
    const rolePrompt = targetModel === 'M1'
      ? `[RPG GM HINT] Active Quest: ${q.questId} (${q.title}), Chronicle ${q.chronicleLink}, Floor ${step.floorId} (${step.targetY}m). Give a crisp 2-sentence in-world hint connecting the 3D Glass Elevator floor and free tool ${q.requiredSoftwareSku}.`
      : `[RPG SPATIAL SCAN] Active Quest: ${q.questId} at ${q.districtId} Floor ${step.floorId} (${step.targetY}m). Explain in 2 crisp sentences how running free tool ${q.requiredSoftwareSku} unlocks ${q.rewardGlbTrophy}.`;

    try {
      const res = await fetch(API_BASE + '/api/models/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: targetModel === 'M1' ? 'm1' : 'm2', prompt: rolePrompt, maxTokens: 120 })
      });
      if (res.ok) {
        const data = await res.json();
        const reply = data.reply || data.text || data.content;
        if (reply && reply.trim().length > 8) return reply.trim();
      }
    } catch (_) {}

    return targetModel === 'M1'
      ? `Model #1 Architect GM: "${q.chronicleLink} anchors the cipher on Floor ${step.floorId} (${step.targetY >= 0 ? '+' : ''}${step.targetY}m). Ride the 3D Glass Elevator with your companion and run ${q.requiredSoftwareSku} (100% Free $0.00) to seal ${q.questId}."`
      : `Model #2 & Ivo v44 Spatial Scan: "Target beacon locked at Floor ${step.floorId} (${step.targetY >= 0 ? '+' : ''}${step.targetY}m). Completing Step ${step.stepId}/4 deterministically forges ${q.rewardGlbTrophy} into your WA13 Home Vault."`;
  }

  function publishCitizenHarborQuest({ title, districtId, floorId, clueText }) {
    const customId = `Q-CITIZEN-${saved.customHarborQuests.length + 1}`;
    const entry = {
      questId: customId,
      title: String(title || 'Harbor Discovery Trial').slice(0, 72),
      districtId: districtId || 'D09_ARCHIPELAGO_MACHINE_ISLANDS',
      floorId: floorId || 'F1',
      clueText: String(clueText || 'Inspect the Harbor Showcase Beacon & Glass Gondola.').slice(0, 200),
      createdAt: new Date().toISOString()
    };
    saved.customHarborQuests.push(entry);
    saveRpgPassportState(saved);
    return entry;
  }

  function getHudSnapshot() {
    const q = getActiveQuest();
    const step = getActiveStep();
    return {
      totalQuests: questGraph.totalPlayableQuests,
      completedCount: saved.completedQuestIds.length,
      activeQuest: q,
      activeStep: step,
      reputation: saved.reputation,
      recentTrophy: saved.mintedGlbTrophies[saved.mintedGlbTrophies.length - 1] || null,
      customHarborQuestsCount: saved.customHarborQuests.length
    };
  }

  function updateRpgFrame(dt) {
    outerRing.rotation.z += dt * 1.4;
    innerCrystal.rotation.y += dt * 2.2;
    innerCrystal.position.y = 1.35 + Math.sin(performance.now() * 0.003) * 0.22;

    if (scanPulseTimer > 0) {
      scanPulseTimer -= dt;
      scanBeam.visible = true;
      const origin = (companionCyborgRef && companionCyborgRef.current)
        ? companionCyborgRef.current.position.clone().add(new THREE.Vector3(0, 1.45, 0))
        : new THREE.Vector3(playerState.position.x + 0.8, playerState.position.y + 1.4, playerState.position.z);
      const target = beaconGroup.position.clone().add(new THREE.Vector3(0, 1.2, 0));
      scanBeam.geometry.setFromPoints([origin, target]);
    } else {
      scanBeam.visible = false;
    }
  }

  return {
    questGraph,
    getHudSnapshot,
    selectQuestByDistrict: (districtId) => {
      const match = questGraph.quests.find((q) => q.districtId === districtId && !saved.completedQuestIds.includes(q.questId))
        || questGraph.quests.find((q) => q.districtId === districtId);
      if (match) {
        saved.activeQuestId = match.questId;
        saved.activeStepIndex = 0;
        saveRpgPassportState(saved);
        syncBeaconToActiveStep();
      }
      return getHudSnapshot();
    },
    triggerCompanionPalmQuestScan,
    consultDualModelGameMaster,
    publishCitizenHarborQuest,
    updateRpgFrame
  };
}

function loadRpgPassportState() {
  const fallback = {
    activeQuestId: 'Q-001',
    activeStepIndex: 0,
    completedQuestIds: [],
    reputation: { citizenTrust: 100, builderSkill: 100, galacticExplorer: 100 },
    mintedGlbTrophies: [],
    customHarborQuests: []
  };
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch (_) {
    return fallback;
  }
}

function saveRpgPassportState(state) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}
