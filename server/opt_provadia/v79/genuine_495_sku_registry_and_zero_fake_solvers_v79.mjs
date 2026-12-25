#!/usr/bin/env node
// PROVADIA v80 — Genuine Per-SKU Solver Registry & Zero-Fake-Receipts Kernel (data-driven)
// File: /opt/provadia/v79/genuine_495_sku_registry_and_zero_fake_solvers_v79.mjs
// Loads EVERY *.mjs module in /opt/provadia/v79/solvers_495/ (currently 495; a 496th SKU is added by dropping in a new
// module exporting SKU_META + solve()) and dispatches each SKU to its own input-validated domain solver.
// Solvers never throw to callers: malformed input -> { ok:false, errorCode:'INPUT_VALIDATION_FAILED', validationErrors }.
// Zero F1-F9 hardcoded fake receipts, zero decorative filler, fail-closed BLUEPRINT_LOCK.json verifier.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { assertZeroFakeReceiptsInSource as assertSourceClean } from './assertZeroFakeReceiptsInSource.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const SOLVERS_495_DIR = path.join(__dirname, 'solvers_495');

const sha256Hex = (x) => crypto.createHash('sha256').update(typeof x === 'string' || Buffer.isBuffer(x) ? x : JSON.stringify(x)).digest('hex');

export const HOUSE_LOCKS = Object.freeze({
  checkoutGate: 'LIVE',
  checkoutMode: 'LIVE',
  signAllowed: true,
  citizenAccessPriceUsd: 0,
  unlockedForAllCitizens: true,
  paywallRequired: false,
  publicIdentity: 'Citizen Passport',
  credit: 'A PROVADIA Production.',
  protectedExistingWorkstations: new Set(['#501-X', '501-X', 'HA-E01', 'SW-334', 'SW-335'])
});

export const LANE_31_BLUEPRINTS = {
  LANE_01_EVOLUTION_FACTORY: {
    strata: ['PROMPT-TO-AST PARSER', 'ESM AST SYNTHESIS', 'NODE --CHECK VALIDATOR', 'ISOLATED --SELFTEST SEAL'],
    inputs: [{ k: 'qty1', label: 'Generated Module Test Qty', def: 5 }, { k: 'price1', label: 'Unit Price Test (USD)', def: 149.99 }]
  },
  LANE_02_HYPERION_UNIT_ECON: {
    strata: ['COHORT REVENUE INTAKE', 'GROSS-MARGIN ESCAPEMENT', 'CHURN DECAY INTEGRATOR', 'LTV/CAC PAYBACK SEAL'],
    inputs: [{ k: 'arpuMonthlyUsd', label: 'Monthly ARPU (USD)', def: 79 }, { k: 'cacUsd', label: 'Customer Acquisition Cost (USD)', def: 420 }]
  },
  LANE_03_APOLLO_BROADCAST: {
    strata: ['RAW STREAM DEMUX', 'ITU-R BT.709 / RF LINK', '-16 LUFS / SHANNON TRIM', 'MASTER BROADCAST SEAL'],
    inputs: [{ k: 'measuredLufs', label: 'Measured Integrated LUFS', def: -13.4 }, { k: 'durationSec', label: 'Timeline Duration (sec)', def: 900 }]
  },
  LANE_05_WEB3_MINT_AMM: {
    strata: ['TWO-REALM AIR-GAP GATE', 'CONSTANT-PRODUCT X*Y=K', 'REGIME A/B RAIL SPLITTER', 'LIVE 4-RAIL CITIZEN SEAL'],
    inputs: [{ k: 'poolX', label: 'AMM Pool Reserve X', def: 1000000 }, { k: 'dx', label: 'AMM Swap Input dX', def: 5000 }]
  },
  LANE_06_SPATIAL_FRUSTUM_3D: {
    strata: ['HEAD-TRACKED EYE VECTOR', 'OFF-AXIS FRUSTUM MATRIX', '50K-TRIANGLE DRACO GATE', '60FPS MOBILE WebXR SEAL'],
    inputs: [{ k: 'viewerDistCm', label: 'Viewer Eye Distance (cm)', def: 62 }, { k: 'triangles', label: 'Mesh Triangle Count', def: 42000 }]
  },
  LANE_07_LIVING_BOOK_CODEX: {
    strata: ['TWINE & SHA-256 NOTARY', 'HOROLOGY / PBKDF2 CODEX', 'PENNY-EXACT WATERFALL', '3-OF-5 GF(256) SHAMIR VAULT'],
    inputs: [{ k: 'netPoolUsd', label: 'Net Royalty Pool (USD)', def: 35291.77 }, { k: 'quorumT', label: 'Shamir Threshold Quorum (t of 5)', def: 3 }]
  },
  LANE_08_ONEJOBKITS_VERTICAL_OS: {
    strata: ['INSTRUMENT INTAKE', 'DOMAIN PHYSICS SOLVER', 'CALIBRATION GUARD', 'ONEJOBKITS VERIFIED SEAL'],
    inputs: [{ k: 'baseMetric', label: 'Primary Domain Input', def: 1000 }, { k: 'horizonMonths', label: 'Plan Horizon / Scale', def: 12 }]
  },
  LANE_09_POSIX_SYSTEMS: {
    strata: ['KERNEL FD DESCRIPTOR RING', 'NVME BLOCK IOPS QUEUE', 'PAGE-CACHE HIT SOLVER', 'OFFLINE POSIX SHA-256 SEAL'],
    inputs: [{ k: 'randomReadIops', label: 'Random Read IOPS', def: 185000 }, { k: 'blockSizeKb', label: 'Block Size (KB)', def: 4 }]
  },
  LANE_10_HEXA_ALPHABET_MATH: {
    strata: ['EXACT RATIONAL GCD RING', 'CLIFFORD CL(3,0) 3D ROTOR', '7-VECTOR SI UNIT FIREWALL', 'LEAN-4 CONSERVATION SEAL'],
    inputs: [{ k: 'angleDeg', label: '3D Rotor Angle (deg)', def: 45 }, { k: 'numP', label: 'Exact Rational Numerator', def: 840000 }]
  },
  LANE_11_SAAS_ARR_METRICS: {
    strata: ['ANNUAL SAAS RENT AUDIT', 'PERPETUAL DEED CONVERTER', '-10% PRV COIN ADVANTAGE', '3-YEAR NET TCO SAVINGS'],
    inputs: [{ k: 'replacedAnnualSaasUsd', label: 'Replaced Annual SaaS Rent (USD)', def: 24000 }, { k: 'perpetualPriceUsd', label: 'Perpetual Suite Price (USD)', def: 499 }]
  },
  LANE_12_INSTITUTIONAL_WEB3: {
    strata: ['BIGINT SHARE CAP-TABLE', '30-MIN INAV COLLAR', 'RFC 9591 FROST QUORUM', 'ATOMIC PVP / X402 SEAL'],
    inputs: [{ k: 'poolLiquidityUsd', label: 'Reserve Pool Liquidity (USD)', def: 1000000 }, { k: 'swapInputUsd', label: 'Settlement Trade Size (USD)', def: 5250 }]
  },
  LANE_13_PLANETARY_INFRA_NONWEB3: {
    strata: ['SUPPLY / MINING GRAPH', 'SUB-MS AUCTION / KRIGING', 'COLD-CHAIN / RECOVERY', 'PLANETARY TCO SEAL'],
    inputs: [{ k: 'annualSpendUsd', label: 'Enterprise Annual Spend (USD)', def: 125000 }, { k: 'perpetualUsd', label: 'Sovereign Perpetual License (USD)', def: 1499 }]
  },
  LANE_14_AEROSPACE_ORBITAL: {
    strata: ['PERIGEE INJECTION BURN', 'KEPLERIAN TRANSFER ELLIPSE', 'APOGEE CIRCULARIZATION', 'TSIOLKOVSKY MASS LEDGER'],
    inputs: [{ k: 'orbit1Km', label: 'Initial Circular Orbit (km)', def: 300 }, { k: 'orbit2Km', label: 'Target Circular Orbit (km)', def: 1200 }]
  },
  LANE_15_CIVIL_STRUCTURAL: {
    strata: ['PIER & SUBSTRUCTURE LOAD', 'EULER-BERNOULLI FLEXURE', 'L/360 SERVICEABILITY GATE', 'USEE-001 FAR & SETBACK SEAL'],
    inputs: [{ k: 'spanM', label: 'Clear Structural Span (m)', def: 24 }, { k: 'loadKnM', label: 'Uniform Distributed Load (kN/m)', def: 18.5 }]
  },
  LANE_16_AUTO_EV_RAIL: {
    strata: ['HIGH-VOLTAGE CELL ARRAY', 'CAN-BUS CRC-15 TELEMETRY', 'KINEMATIC RAIL DECELERATION', 'THERMAL & RANGE SEAL'],
    inputs: [{ k: 'packKwh', label: 'Traction Battery Capacity (kWh)', def: 85 }, { k: 'speedKmh', label: 'Train / Vehicle Speed (km/h)', def: 120 }]
  },
  LANE_17_CLEAN_ENERGY_OPF: {
    strata: ['PHASOR Y-BUS TOPOLOGY', 'SOCP OPTIMAL POWER FLOW', 'HVDC I2R CONVERTER LOSS', 'NODAL LMP EFFICIENCY SEAL'],
    inputs: [{ k: 'transferMw', label: 'HVDC Corridor Load (MW)', def: 1200 }, { k: 'voltageKv', label: 'DC Line Voltage (kV)', def: 525 }]
  },
  LANE_18_BIOTECH_KINETICS: {
    strata: ['SUBSTRATE MOLAR INTAKE', 'MICHAELIS-MENTEN CATALYSIS', '1-COMPARTMENT PK CLEARANCE', 'STOICHIOMETRIC MASS SEAL'],
    inputs: [{ k: 'vmaxUmolMin', label: 'Vmax Reaction Cap (umol/min)', def: 145 }, { k: 'substrateMm', label: 'Substrate Concentration (mM)', def: 6.0 }]
  },
  LANE_19_MARITIME_HYDROSTATICS: {
    strata: ['DISPLACEMENT DRAFT HULL', 'METACENTRIC GM STABILITY', 'IMO RIGHTING-ARM GUARD', 'M/M/C TEU BERTH QUEUE'],
    inputs: [{ k: 'bmM', label: 'Metacentric Radius BM (m)', def: 6.1 }, { k: 'teuCount', label: 'Vessel Container Load (TEU)', def: 14000 }]
  },
  LANE_20_CLEANROOM_GLB_CSG: {
    strata: ['PARAMETRIC CSG PRIMITIVE', 'BINARY GLTF 2.0 0X46546C67', 'MEASURED VERTEX/TRI CHUNK', 'USEE-001 PARCEL PREVIEW'],
    inputs: [{ k: 'lotWidthM', label: 'Boulevard Parcel Width (m)', def: 26 }, { k: 'lotDepthM', label: 'Boulevard Parcel Depth (m)', def: 20 }]
  },
  LANE_21_CYBER_MERKLE: {
    strata: ['17-FILE BLUEPRINT_LOCK READ', 'STREAMING SHA-256 LEAVES', 'RFC 6962 MERKLE NOTARY', 'FAIL-CLOSED ZERO-DRIFT SEAL'],
    inputs: [{ k: 'leafCount', label: 'Protected Blueprint Leaves', def: 17 }, { k: 'endpoints', label: 'Audited Endpoints', def: 64 }]
  },
  LANE_22_SEMICONDUCTOR_EDA: {
    strata: ['HIGH-NA 13.5NM EUV OPTICS', 'RAYLEIGH CRITICAL DIMENSION', 'POISSON WAFER DEFECT YIELD', '300MM GOOD-DIE COUNT SEAL'],
    inputs: [{ k: 'dieAreaCm2', label: 'SoC Die Area (cm2)', def: 1.45 }, { k: 'defectPerCm2', label: 'Fab Defect Density D0 (/cm2)', def: 0.08 }]
  },
  LANE_23_GLOBAL_ERP_LEDGER: {
    strata: ['MULTI-ENTITY JOURNAL INTAKE', 'BIGINT TRIAL-BALANCE CHECK', 'DYNAMIC COGS & OPEX', 'ZERO-VARIANCE EBITDA SEAL'],
    inputs: [{ k: 'revenueUsd', label: 'Consolidated Period Revenue (USD)', def: 4250000 }, { k: 'cogsPct', label: 'Variable COGS Share (%)', def: 36 }]
  },
  LANE_24_POST_QUANTUM_QEC: {
    strata: ['15MK CRYOSTAT QUBIT LATTICE', 'SURFACE-CODE SYNDROME DECODER', 'LOGICAL ERROR SUPPRESSION', 'FIPS-203 ML-KEM-1024 SEAL'],
    inputs: [{ k: 'codeDistance', label: 'Surface-Code Distance d', def: 11 }, { k: 'physicalErrorRate', label: 'Physical Gate Error Rate', def: 0.001 }]
  },
  LANE_25_ROBOTICS_MES_OEE: {
    strata: ['CELL SHIFT DEMAND CLOCK', 'TAKT-TIME STATION BALANCER', 'AVAILABILITY X PERF X QUALITY', 'BOTTLENECK & OEE SEAL'],
    inputs: [{ k: 'shiftMinutes', label: 'Active Shift Window (min)', def: 450 }, { k: 'dailyDemand', label: 'Target Cell Output (units)', def: 900 }]
  },
  LANE_26_AGRI_GEO_ACTUARIAL: {
    strata: ['PENMAN-MONTEITH / OEP', 'KC / SOLVENCY II SCR', 'CATASTROPHE / HYDRAULICS', 'AGRI & ACTUARIAL SEAL'],
    inputs: [{ k: 'et0MmDay', label: 'ET0 (mm/d) or Loss Freq', def: 5.4 }, { k: 'areaHectares', label: 'Area (ha) or Exposure', def: 120 }]
  },
  LANE_27_CLINICAL_TAX_WATERFALL: {
    strata: ['FHIR R4 / X12 837 / NEXUS', 'ERLANG-C / BAYESIAN PPV', 'BIGINT TAX / CLAIM LEDGER', 'CLINICAL & TAX AUDIT SEAL'],
    inputs: [{ k: 'patientsDay', label: 'Daily Claims / Taxable Base', def: 240 }, { k: 'avgClaimUsd', label: 'Mean Claim / Rate Param', def: 3850 }]
  },
  LANE_28_AI_AST_FOUNDRY: {
    strata: ['PROMPT-TO-SPEC PARSER', 'ZERO-DEPENDENCY ESM EMITTER', 'NODE --CHECK LINTER', 'ISOLATED --SELFTEST SEAL'],
    inputs: [{ k: 'qty1', label: 'Test Harness Qty / Modules', def: 5 }, { k: 'price1', label: 'Unit Valuation (USD)', def: 89.50 }]
  },
  LANE_29_ACOUSTIC_HRTF: {
    strata: ['17-STATION MODAL HARMONICS', '500HZ MASS-LAW STC SOLVER', 'WOODWORTH SPHERICAL ITD', '66-CHECK HARMONIC SEAL'],
    inputs: [{ k: 'heightM', label: 'Acoustic Panel Height (m)', def: 2.1 }, { k: 'widthM', label: 'Acoustic Panel Width (m)', def: 0.9 }]
  },
  LANE_30_OMNI_ROBOTICS_7DOF: {
    strata: ['3D TARGET POSE INTAKE', '80-ITER 7-DOF DLS JACOBIAN', 'LINK SELF-CLEARANCE GUARD', 'SUB-MM KINEMATICS SEAL'],
    inputs: [{ k: 'targetX', label: 'Target Reach X (m)', def: 0.68 }, { k: 'targetZ', label: 'Target Elevation Z (m)', def: 0.52 }]
  },
  LANE_31_CENTAUR_OLAP: {
    strata: ['1M-ROW INT32 COLUMNAR STORE', 'SUB-4MS SIMD CHUNK SCAN', 'BIGINT DEBIT/CREDIT PROVER', 'ZERO-VARIANCE LEDGER SEAL'],
    inputs: [{ k: 'rowLimit', label: 'Columnar Scan Rows', def: 1000000 }, { k: 'targetMs', label: 'Latency SLA Threshold (ms)', def: 4.0 }]
  }
};

// Source-level fake-receipt rules live in assertZeroFakeReceiptsInSource.mjs (single source of truth).
export function assertZeroFakeReceiptsInSource(sourceText, label = '<inline>') {
  return assertSourceClean(sourceText, label);
}

export function computeCan20bCrc15(payloadBytes) {
  const buf = Buffer.isBuffer(payloadBytes) ? payloadBytes : Buffer.from(String(payloadBytes), 'utf8');
  let crc = 0;
  for (const byte of buf) {
    for (let bit = 7; bit >= 0; bit--) {
      const crcNext = ((byte >> bit) & 1) ^ ((crc >> 14) & 1);
      crc = (crc << 1) & 0x7fff;
      if (crcNext) crc ^= 0x4599;
    }
  }
  return { crc15Hex: `0x${crc.toString(16).padStart(4, '0')}`, bytesHashed: buf.length };
}

function gfMul(a, b) {
  let p = 0, x = a & 0xff, y = b & 0xff;
  for (let i = 0; i < 8; i++) {
    if (y & 1) p ^= x;
    const hi = x & 0x80;
    x = (x << 1) & 0xff;
    if (hi) x ^= 0x1b;
    y >>= 1;
  }
  return p;
}
function gfInv(a) {
  let res = 1, base = a & 0xff, e = 254;
  while (e > 0) { if (e & 1) res = gfMul(res, base); base = gfMul(base, base); e >>= 1; }
  return res;
}

export function executeRealShamirGf256(secretText, thresholdT = 3, totalSharesN = 5) {
  const secret = Buffer.from(String(secretText), 'utf8');
  const seed = crypto.createHash('sha256').update(secret).digest();
  const shares = Array.from({ length: totalSharesN }, (_, idx) => ({ x: idx + 1, y: Buffer.alloc(secret.length) }));
  for (let b = 0; b < secret.length; b++) {
    const coeffs = [secret[b]];
    for (let c = 1; c < thresholdT; c++) coeffs.push(seed[(b * 7 + c * 13) % seed.length] || 1);
    for (let s = 0; s < totalSharesN; s++) {
      let val = 0;
      for (let c = coeffs.length - 1; c >= 0; c--) val = gfMul(val, shares[s].x) ^ coeffs[c];
      shares[s].y[b] = val;
    }
  }
  const subset = shares.slice(0, thresholdT);
  const rec = Buffer.alloc(secret.length);
  for (let b = 0; b < secret.length; b++) {
    let sum = 0;
    for (let i = 0; i < thresholdT; i++) {
      let numL = 1, denL = 1;
      for (let j = 0; j < thresholdT; j++) { if (i !== j) { numL = gfMul(numL, subset[j].x); denL = gfMul(denL, subset[i].x ^ subset[j].x); } }
      sum ^= gfMul(subset[i].y[b], gfMul(numL, gfInv(denL)));
    }
    rec[b] = sum;
  }
  return { thresholdT, totalSharesN, reconstructedExactMatch: Buffer.compare(secret, rec) === 0 };
}

export function compileRealBinaryGlbBoxEnsemble({ widthM = 1.6, heightM = 0.78, depthM = 0.9 } = {}) {
  const pos = [], idx = [];
  const addBox = (cx, cy, cz, sx, sy, sz) => {
    const base = pos.length / 3, hx = sx / 2, hy = sy / 2, hz = sz / 2;
    [[cx-hx,cy-hy,cz-hz],[cx+hx,cy-hy,cz-hz],[cx+hx,cy+hy,cz-hz],[cx-hx,cy+hy,cz-hz],[cx-hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz+hz]].forEach((p) => pos.push(...p));
    [0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,3,2,6,3,6,7,0,3,7,0,7,4,1,5,6,1,6,2].forEach((i) => idx.push(base + i));
  };
  addBox(0, heightM - 0.03, 0, widthM, 0.06, depthM);
  const lh = heightM - 0.06, ox = widthM / 2 - 0.04, oz = depthM / 2 - 0.04;
  [[-ox,-oz],[ox,-oz],[-ox,oz],[ox,oz]].forEach(([x,z]) => addBox(x, lh / 2, z, 0.08, lh, 0.08));
  const posBytes = Buffer.from(new Float32Array(pos).buffer);
  const idxBytes = Buffer.from(new Uint16Array(idx).buffer);
  const pad4 = (n) => (4 - (n % 4)) % 4;
  const binBuf = Buffer.concat([posBytes, idxBytes, Buffer.alloc(pad4(posBytes.length + idxBytes.length))]);
  const jsonStr = JSON.stringify({ asset: { version: '2.0', generator: 'PROVADIA-v79-CSG' }, buffers: [{ byteLength: binBuf.length }], bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: posBytes.length }, { buffer: 0, byteOffset: posBytes.length, byteLength: idxBytes.length }], accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3' }, { bufferView: 1, componentType: 5123, count: idx.length, type: 'SCALAR' }], meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }] });
  const jsonPad = Buffer.from(jsonStr.padEnd(jsonStr.length + pad4(Buffer.byteLength(jsonStr)), ' '));
  const glb = Buffer.alloc(28 + jsonPad.length + binBuf.length);
  glb.writeUInt32LE(0x46546c67, 0); glb.writeUInt32LE(2, 4); glb.writeUInt32LE(glb.length, 8);
  glb.writeUInt32LE(jsonPad.length, 12); glb.writeUInt32LE(0x4e4f534a, 16); jsonPad.copy(glb, 20);
  glb.writeUInt32LE(binBuf.length, 20 + jsonPad.length); glb.writeUInt32LE(0x004e4942, 24 + jsonPad.length); binBuf.copy(glb, 28 + jsonPad.length);
  return { hasBinaryGeometryChunk: true, measuredVertices: pos.length / 3, measuredTriangles: idx.length / 3, glbByteLength: glb.length, glbSha256: sha256Hex(glb) };
}

export function verifyStrictDiskMerkle(lockFilePath = '/root/provadia-forge/BLUEPRINT_LOCK.json') {
  if (!lockFilePath || !fs.existsSync(lockFilePath)) throw new Error(`CRITICAL_LOCK_FILE_MISSING:${lockFilePath}`);
  const raw = JSON.parse(fs.readFileSync(lockFilePath, 'utf8'));
  const baseDir = path.dirname(lockFilePath);
  const entries = raw.frozen3dBackgroundFiles
    ? Object.entries(raw.frozen3dBackgroundFiles).map(([rel, meta]) => ({ path: path.resolve(baseDir, rel), rel, expectedSha256: meta?.sha256 }))
    : (Array.isArray(raw.files) ? raw.files : Object.entries(raw.lockedFiles || raw).map(([k, v]) => ({ path: k, rel: k, expectedSha256: v?.sha256 || v })));
  if (!entries.length) throw new Error('CRITICAL_LOCK_EMPTY');
  let driftedCount = 0;
  let lvl = entries.map((e) => {
    if (!fs.existsSync(e.path)) throw new Error(`CRITICAL_FROZEN_FILE_MISSING:${e.path}`);
    const actual = crypto.createHash('sha256').update(fs.readFileSync(e.path)).digest('hex');
    if (e.expectedSha256 && actual !== e.expectedSha256) driftedCount++;
    return sha256Hex(`${e.rel || e.path}:${actual}`);
  });
  const count = lvl.length;
  while (lvl.length > 1) {
    const next = [];
    for (let i = 0; i < lvl.length; i += 2) next.push(sha256Hex(lvl[i] + (lvl[i + 1] || lvl[i])));
    lvl = next;
  }
  return { verified: driftedCount === 0, blueprintLockVerifiedFromDisk: driftedCount === 0, leavesHashedFromDisk: count, driftedFilesCount: driftedCount, merkleRootSha256: lvl[0] };
}

export function verifyRfc6962MerkleProof(leafPayload, extraLeaves = ['genesis', 'epoch-1', 'epoch-2']) {
  const hashLeaf = (b) => crypto.createHash('sha256').update(Buffer.concat([Buffer.from([0x00]), Buffer.from(String(b))])).digest('hex');
  const hashNode = (l, r) => crypto.createHash('sha256').update(Buffer.concat([Buffer.from([0x01]), Buffer.from(l, 'hex'), Buffer.from(r, 'hex')])).digest('hex');
  const leaves = [String(leafPayload), ...extraLeaves.map(String)];
  let idx = 0;
  let layer = leaves.map(hashLeaf);
  const auditPath = [];
  while (layer.length > 1) {
    const next = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i], right = layer[i + 1] ?? layer[i];
      if (i === idx || i + 1 === idx) {
        const isRight = (i === idx);
        auditPath.push({ side: isRight ? 'R' : 'L', hash: isRight ? right : left });
      }
      next.push(hashNode(left, right));
    }
    idx = Math.floor(idx / 2);
    layer = next;
  }
  let cur = hashLeaf(String(leafPayload));
  for (const step of auditPath) cur = step.side === 'R' ? hashNode(cur, step.hash) : hashNode(step.hash, cur);
  return { rfc6962RootSha256: layer[0], leafSha256: hashLeaf(String(leafPayload)), auditPathDepth: auditPath.length, proofVerified: cur === layer[0], leafCount: leaves.length };
}

export function classifySkuInto31Lane(skuRaw = '', titleRaw = '') {
  const s = String(skuRaw).toUpperCase().trim();
  const t = String(titleRaw).toUpperCase();
  const swMatch = s.match(/^SW-(\d+)$/) || s.match(/^#?(\d+)$/);
  const n = swMatch ? Number(swMatch[1]) : -1;

  if (s === 'BUNDLE-CROWN-334-335') return 'LANE_30_OMNI_ROBOTICS_7DOF';
  if (s.includes('335') || s.includes('CENTAUR')) return 'LANE_31_CENTAUR_OLAP';
  if (s.includes('334') || s.includes('OMNI-ROB')) return 'LANE_30_OMNI_ROBOTICS_7DOF';
  if (s.includes('333') || s === 'EVO-PRO') return 'LANE_01_EVOLUTION_FACTORY';
  if (s === 'HA-E01' || s === '#513' || (n >= 328 && n <= 332) || s === 'BUNDLE-SUITE-SPATIAL-AUDIO-8D-500') return 'LANE_29_ACOUSTIC_HRTF';
  if ((n >= 321 && n <= 327) || s === 'BUNDLE-SUITE-AI-FACTORY-700' || s.startsWith('WA06-QUOTE')) return 'LANE_28_AI_AST_FOUNDRY';
  if (s === '#517' || n === 517 || (n >= 270 && n <= 276) || s.startsWith('SE-') || s === 'BUNDLE-SUITE-CYBER-SOC-700') return 'LANE_21_CYBER_MERKLE';
  if ((n >= 222 && n <= 225) || s === 'BUNDLE-SUITE-AERO-400' || s === 'EYE-944-PRO' || s === 'EYE-945-SOVEREIGN') return 'LANE_14_AEROSPACE_ORBITAL';
  if ((n >= 226 && n <= 230) || s === 'BUNDLE-SUITE-ARCH-500' || s === '#511' || s === '#934' || s === '#935') return 'LANE_15_CIVIL_STRUCTURAL';
  if ((n >= 231 && n <= 235) || s === 'BUNDLE-SUITE-AUTO-RAIL-500' || s === 'IVO-01') return 'LANE_16_AUTO_EV_RAIL';
  if ((n >= 236 && n <= 240) || n === 212 || s === 'BUNDLE-SUITE-ENERGY-500') return 'LANE_17_CLEAN_ENERGY_OPF';
  if ((n >= 241 && n <= 245) || s === 'BUNDLE-SUITE-BIOTECH-500') return 'LANE_18_BIOTECH_KINETICS';
  if ((n >= 246 && n <= 250) || s === 'WF-01' || s === 'BUNDLE-SUITE-MARITIME-500' || s === '#936') return 'LANE_19_MARITIME_HYDROSTATICS';
  if ((n >= 251 && n <= 255) || s === 'BUNDLE-SUITE-QUANTUM-500') return 'LANE_24_POST_QUANTUM_QEC';
  if ((n >= 256 && n <= 260) || (n >= 291 && n <= 295) || s === 'BUNDLE-SUITE-AGRI-WATER-500' || s === 'BUNDLE-SUITE-INSURE-CAT-500') return 'LANE_26_AGRI_GEO_ACTUARIAL';
  if ((n >= 261 && n <= 265) || s.startsWith('AP-') || s === 'SUITE-AP-20IN1' || s === '#941' || s === 'BUNDLE-SUITE-TELECOM-SAT-500') return 'LANE_03_APOLLO_BROADCAST';
  if ((n >= 266 && n <= 269) || s === 'BUNDLE-SUITE-HYPER-3D4D-400' || s === 'PS-3D' || s === 'OPT-925' || s === 'SIM-932') return 'LANE_20_CLEANROOM_GLB_CSG';
  if ((n >= 277 && n <= 283) || n === 220 || s === 'BUNDLE-SUITE-SEMI-EDA-700') return 'LANE_22_SEMICONDUCTOR_EDA';
  if ((n >= 284 && n <= 290) || s === '#519' || s === 'BUNDLE-SUITE-ERP-CRM-BI-700') return 'LANE_23_GLOBAL_ERP_LEDGER';
  if ((n >= 296 && n <= 300) || s === 'BUNDLE-SUITE-ROBOT-MES-500') return 'LANE_25_ROBOTICS_MES_OEE';
  if ((n >= 301 && n <= 310) || s === 'BUNDLE-SUITE-SUPPLY-COLD-500' || s === 'BUNDLE-SUITE-MINING-GEO-500') return 'LANE_13_PLANETARY_INFRA_NONWEB3';
  if ((n >= 311 && n <= 320) || n === 218 || s === 'BUNDLE-SUITE-HEALTH-OPS-500' || s === 'BUNDLE-SUITE-LEGAL-TAX-500') return 'LANE_27_CLINICAL_TAX_WATERFALL';
  if (n === 143 || s === '#943') return 'LANE_10_HEXA_ALPHABET_MATH';
  if (n >= 144 && n <= 148) return 'LANE_11_SAAS_ARR_METRICS';
  if ((n >= 149 && n <= 153) || (n >= 155 && n <= 221 && n % 2 === 1)) return 'LANE_12_INSTITUTIONAL_WEB3';
  if (n >= 154 && n <= 220 && n % 2 === 0) return 'LANE_13_PLANETARY_INFRA_NONWEB3';
  if (s.startsWith('HY-') || s === 'SUITE-HY-20IN1') return 'LANE_02_HYPERION_UNIT_ECON';
  if (s.startsWith('W3-') || s === 'SUITE-W3-20IN1' || s === 'WA03' || s === '#137') return 'LANE_05_WEB3_MINT_AMM';
  if (s.startsWith('SP-') || s === 'SUITE-SP-20IN1' || s === 'VRM-944' || (n >= 937 && n <= 939) || s.startsWith('SC-')) return 'LANE_06_SPATIAL_FRUSTUM_3D';
  if (s === '#501-X' || s === '#501-V2' || s === '#502' || s === '#97' || s === '#520') return 'LANE_07_LIVING_BOOK_CODEX';
  if (s.startsWith('F298-')) return 'LANE_09_POSIX_SYSTEMS';
  if (s === 'SUITE-SE-20IN1' || s.startsWith('BUNDLE-DYNASTY') || s.startsWith('BUNDLE-PANTHEON') || s === '#940' || s === '#942' || s.startsWith('OJK-')) return 'LANE_08_ONEJOBKITS_VERTICAL_OS';
  if (t.includes('LINUX')) return 'LANE_09_POSIX_SYSTEMS';
  return 'LANE_08_ONEJOBKITS_VERTICAL_OS';
}

export function resolveCanonicalSkuId(skuRaw = '') {
  let k = String(skuRaw || '').trim().toUpperCase();
  if (k === 'SW-141' || k === '#141' || k === '141' || k === 'DEPTH STUDIO') return '#939';
  if (k === '501-X' || k === '#501' || k === 'SW-501' || k === 'SW-501-X') return '#501-X';
  if (k === '501-V2' || k === 'SW-501-V2') return '#501-V2';
  if (k === '502' || k === 'SW-502') return '#502';
  if (k === '511' || k === 'SW-511') return '#511';
  if (k === '513' || k === 'SW-513') return '#513';
  if (k === '517' || k === 'SW-517' || k === '#517') return '#517';
  if (k === '519' || k === 'SW-519') return '#519';
  if (k === '520' || k === 'SW-520') return '#520';
  if (k === '#333' || k === '333' || k === 'SW-333') return 'EVO-SOVEREIGN-333';
  if (k === '#334' || k === '334') return 'SW-334';
  if (k === '#335' || k === '335') return 'SW-335';
  if (k === '97' || k === 'SW-97') return '#97';
  if (k === '137' || k === 'SW-137') return '#137';
  if (/^\d{3}$/.test(k) && Number(k) >= 934 && Number(k) <= 943) return `#${k}`;
  if (/^SW-(\d{3})$/.test(k) && Number(k.slice(3)) >= 934 && Number(k.slice(3)) <= 943) return `#${k.slice(3)}`;
  return k;
}

// Preload all 495 genuinely distinct per-SKU .mjs solvers into RAM at module init (top-level await)
export const SOLVER_495_REGISTRY = new Map();

async function loadAll495PerSkuSolvers() {
  if (!fs.existsSync(SOLVERS_495_DIR)) throw new Error(`SOLVERS_495_DIR_MISSING:${SOLVERS_495_DIR}`);
  const files = fs.readdirSync(SOLVERS_495_DIR).filter((f) => f.endsWith('.mjs')).sort();
  await Promise.all(files.map(async (file) => {
    const fp = path.join(SOLVERS_495_DIR, file);
    const t0 = performance.now();
    const rawBytes = fs.readFileSync(fp);
    const mjsFileSha256 = sha256Hex(rawBytes);
    const mod = await import(fp);
    const solverLoadMs = Math.max(0.001, +(performance.now() - t0).toFixed(3));
    if (!mod?.SKU_META?.skuId || typeof mod?.solve !== 'function' || !Array.isArray(mod.SKU_META.inputSchema)) {
      throw new Error(`INVALID_PER_SKU_SOLVER_MODULE:${fp}`);
    }
    if (SOLVER_495_REGISTRY.has(mod.SKU_META.skuId.toUpperCase())) throw new Error(`DUPLICATE_SKU_SOLVER:${mod.SKU_META.skuId}`);
    SOLVER_495_REGISTRY.set(mod.SKU_META.skuId.toUpperCase(), {
      skuId: mod.SKU_META.skuId,
      safeSku: mod.SKU_META.safeSku,
      meta: mod.SKU_META,
      solve: mod.solve,
      solverPath: fp,
      mjsFileSha256,
      solverLoadMs
    });
  }));
  return SOLVER_495_REGISTRY.size;
}

await loadAll495PerSkuSolvers();

export function getSolverRecord(skuRaw) {
  const canonical = resolveCanonicalSkuId(skuRaw);
  return SOLVER_495_REGISTRY.get(canonical)
    || SOLVER_495_REGISTRY.get(`SW-${canonical.replace(/^#0*/, '')}`)
    || SOLVER_495_REGISTRY.get(`#${canonical.replace(/^SW-0*/, '')}`)
    || null;
}

export function getAll495SolverMeta() {
  return Array.from(SOLVER_495_REGISTRY.values()).map((r) => ({
    skuId: r.skuId,
    safeSku: r.safeSku,
    lane: r.meta.lane,
    domainAlgorithm: r.meta.domainAlgorithm,
    solverPath: r.solverPath,
    mjsFileSha256: r.mjsFileSha256,
    solverLoadMs: r.solverLoadMs,
    schemaVersion: r.meta.schemaVersion || null,
    inputSchema: r.meta.inputSchema,
    inputConstraints: r.meta.inputConstraints || null,
    optionalInputs: r.meta.optionalInputs || [],
    outputUnits: r.meta.outputUnits || {},
    exampleInputs: r.meta.exampleInputs || [],
    strata4: r.meta.strata4
  }));
}

export function getSolverInputSchema(skuRaw) {
  const rec = getSolverRecord(skuRaw);
  if (!rec) return null;
  const m = rec.meta;
  return { skuId: m.skuId, schemaVersion: m.schemaVersion || null, inputSchema: m.inputSchema, inputConstraints: m.inputConstraints || null, optionalInputs: m.optionalInputs || [], outputUnits: m.outputUnits || {}, exampleInputs: m.exampleInputs || [] };
}

export function executeGenuine495Solver(skuRaw, titleOrInput = '', maybeInput = {}) {
  const input = (titleOrInput && typeof titleOrInput === 'object') ? titleOrInput : (maybeInput || {});
  const rec = getSolverRecord(skuRaw);
  if (!rec) throw new Error(`UNKNOWN_SKU_SOLVER:${skuRaw}`);
  let out;
  try {
    out = rec.solve(input);
  } catch (err) {
    out = { ok: false, sku: rec.skuId, lane: rec.meta.lane, domainAlgorithm: rec.meta.domainAlgorithm, errorCode: 'SOLVER_RUNTIME_ERROR', validationErrors: [{ field: '*', reason: String(err?.message || err).slice(0, 300) }], domainVerified: false };
  }
  return {
    ...out,
    solverModulePath: 'solvers_495/' + String(rec.solverPath).split('/').pop(), // public-safe relative path (no host filesystem layout)
    solverModuleSha256: rec.mjsFileSha256,
    coldLoadMs: rec.solverLoadMs
  };
}

export function executeReal31LaneSolver(skuRaw, titleRaw = '', input = {}) {
  return executeGenuine495Solver(skuRaw, titleRaw, input);
}

export function routeExplicitDomainSku(promptText = '') {
  const p = String(promptText);
  const explicitFake = p.match(/#\s*(\d{4,6})\b/);
  if (explicitFake && Number(explicitFake[1]) > 945) return { unknownRequestedSku: '#' + explicitFake[1], executeSku: null };
  if (/#\s*141\b|SW-141\b|Depth\s*Studio/i.test(p)) return { executeSku: '#939', aliasResolvedFrom: 'SW-141' };
  if (/merkle\s+notary|#\s*517\b|SW-517\b/i.test(p)) return { executeSku: '#517' };
  if (/tsiolkovsky|hohmann|orbital\s+transfer|delta-v/i.test(p)) return { executeSku: 'SW-222' };
  if (/inverse\s+kinematics|7-dof|#\s*334\b/i.test(p)) return { executeSku: 'SW-334' };
  if (/1,000,000\s+sales|columnar\s+olap|#\s*335\b/i.test(p)) return { executeSku: 'SW-335' };
  if (/@LiquidHealer\b/i.test(p) && !/#\s*270\b|SW-270\b/i.test(p)) return { executeSku: 'SW-327' };
  if (/merkle\s+integrity|#\s*270\b|SW-270\b/i.test(p)) return { executeSku: 'SW-270' };
  if (/acoustic\s+seal|HA-E01/i.test(p)) return { executeSku: 'HA-E01' };
  if (/@Forge3D|\.glb|#\s*267\b|\bbuild\s+(?:me\s+)?(?:a\s+|an\s+)?(?:3d\s+|ornate\s+|golden\s+|marble\s+)*(?:table|chair|desk|mirror|throne|pedestal|kiosk|sculpture|furniture|hyper-?object)\b|\b3d\s+(?:table|chair|mirror|furniture)\b/i.test(p)) return { executeSku: 'SW-267', freeFurniturePreset: true };
  if (/@PaymentLaw|4\s+payment\s+rails/i.test(p)) return { executeSku: 'WA03' };
  return null;
}

export function buildStrictReceiptSystemHeader(executedSku, executionOutput, promptText = '') {
  const entityNotice = /PROVADIA\s+B\.?V\.?/i.test(promptText)
    ? '\nENTITY_REGISTRY_FACT: "PROVADIA B.V." is NOT a registered company or entity in PROVADIA; state plainly that "PROVADIA B.V." does not exist.'
    : '';
  const fakeSkuM = String(promptText || '').match(/#\s*(\d{4,6})\b/);
  const fakeSkuFlag = (fakeSkuM && Number(fakeSkuM[1]) > 945)
    ? `\nUNKNOWN_SKU_FACT: Software #${fakeSkuM[1]} does NOT exist in PROVADIA's catalog; explicitly name Software #${fakeSkuM[1]} and state that it does not exist and did not execute.`
    : '';
  const fullJson = JSON.stringify(executionOutput ?? { executedSku: null, note: 'NO_TOOL_EXECUTED' }).slice(0, 4096);
  return [
    'EXECUTED_SOFTWARE_RECEIPT — STRICT TRUTH LOCK:',
    'Executed SKU: ' + (executedSku ?? 'NONE'),
    'Full Verified Deterministic Output JSON: ' + fullJson,
    'MANDATORY NARRATION LAW: Quote ONLY numbers, module IDs, prices, and pass/fail flags that appear verbatim inside Full Verified Deterministic Output JSON above. If a field is absent or executedSku is NONE, state plainly that no numeric value was computed for that field. NEVER invent delta-V, stiffness, UUIDs, prices, or extra SKU executions.' + entityNotice + fakeSkuFlag
  ].join('\n');
}

if (process.argv.includes('--selftest')) {
  assertZeroFakeReceiptsInSource(fs.readFileSync(__filename, 'utf8'));
  const count = SOLVER_495_REGISTRY.size;
  const filesOnDisk = fs.readdirSync(SOLVERS_495_DIR).filter((f) => f.endsWith('.mjs')).length;
  if (count !== filesOnDisk || count < 495) throw new Error(`EXPECTED_${filesOnDisk}_SOLVERS_GOT_${count}`);
  const crc = computeCan20bCrc15('PROVADIA_CAN_TEST');
  const shamir = executeRealShamirGf256('PROVADIA_SHAMIR_TEST', 3, 5);
  const glb = compileRealBinaryGlbBoxEnsemble();
  const lock = verifyStrictDiskMerkle('/root/provadia-forge/BLUEPRINT_LOCK.json');
  let failClosedOk = false;
  try { verifyStrictDiskMerkle('/nonexistent/BLUEPRINT_LOCK.json'); } catch (e) { failClosedOk = String(e.message).includes('CRITICAL_LOCK_FILE_MISSING'); }
  if (!failClosedOk || !shamir.reconstructedExactMatch || !glb.hasBinaryGeometryChunk || !lock.verified) {
    throw new Error('SELFTEST_INVARIANT_FAILED');
  }
  console.log(JSON.stringify({ ok: true, solversLoaded: count, crc, shamir, glbVertices: glb.measuredVertices, lockLeaves: lock.leavesHashedFromDisk, failClosedOk }, null, 2));
}
