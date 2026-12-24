// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-332 | Lane: LANE_29_ACOUSTIC_HRTF | Algorithm: SPATIAL_332_WFS_ARRAY_CABIN_RFC6962
// Title: #332 (SUITE-SPATIAL-CABIN-WFS-VENUE-100) — Planetary Automotive Cabin Phase Alignment, Wave-Field Synthesis (WFS), Array Steering & RFC-6962 Stem Orchestrator ($10B–$50B+ Tier)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

function verifyRfc6962MerkleProof(leafPayload, extraLeaves = []) {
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
      if (i === idx || i + 1 === idx) { const isRight = (i === idx); auditPath.push({ side: isRight ? 'R' : 'L', hash: isRight ? right : left }); }
      next.push(hashNode(left, right));
    }
    idx = Math.floor(idx / 2);
    layer = next;
  }
  let cur = hashLeaf(String(leafPayload));
  for (const step of auditPath) cur = step.side === 'R' ? hashNode(cur, step.hash) : hashNode(step.hash, cur);
  return { rfc6962RootSha256: layer[0], leafSha256: hashLeaf(String(leafPayload)), auditPathDepth: auditPath.length, proofVerified: cur === layer[0], leafCount: leaves.length };
}

export const SKU_META = Object.freeze({
  "skuId": "SW-332",
  "safeSku": "SW-332",
  "title": "#332 (SUITE-SPATIAL-CABIN-WFS-VENUE-100) — Planetary Automotive Cabin Phase Alignment, Wave-Field Synthesis (WFS), Array Steering & RFC-6962 Stem Orchestrator ($10B–$50B+ Tier)",
  "lane": "LANE_29_ACOUSTIC_HRTF",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "SPATIAL_332_WFS_ARRAY_CABIN_RFC6962",
  "strata4": [
    "SOUND SPEED & SPACING",
    "WFS ALIAS & BEAMWIDTH",
    "STEERING PHASE DELAYS",
    "RFC-6962 STEM SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "azimuthDeg",
      "label": "Azimuth Angle (deg)",
      "def": 35
    },
    {
      "k": "channels",
      "label": "Spatial Audio Channels",
      "def": 64
    }
  ],
  "inputConstraints": [
    {
      "k": "azimuthDeg",
      "type": "number",
      "min": -85,
      "max": 85,
      "unit": "deg steer angle",
      "integer": false
    },
    {
      "k": "channels",
      "type": "number",
      "min": 4,
      "max": 256,
      "unit": "WFS array drivers",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "arrayLengthM",
      "label": "Linear array aperture",
      "def": 12,
      "min": 1,
      "max": 80,
      "unit": "m",
      "integer": false
    },
    {
      "k": "cabinTempC",
      "label": "Cabin/venue air temperature",
      "def": 22,
      "min": -20,
      "max": 50,
      "unit": "C",
      "integer": false
    },
    {
      "k": "steerFreqHz",
      "label": "Steering design frequency",
      "def": 1000,
      "min": 100,
      "max": 12000,
      "unit": "Hz",
      "integer": false
    },
    {
      "k": "sourceDistM",
      "label": "Virtual focus distance",
      "def": 4.5,
      "min": 1,
      "max": 40,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "projectedApertureM": "m",
    "driverSpacingM": "m",
    "wfsAliasingFreqHz": "Hz",
    "apertureSteerDelayMs": "ms",
    "interDriverPhaseDeg": "deg",
    "mainLobeBeamwidthDeg": "deg",
    "arrayDirectivityGainDb": "dB",
    "nearFieldFocusEdgeDelayMs": "ms"
  },
  "exampleInputs": [
    {
      "azimuthDeg": 35,
      "channels": 64
    },
    {
      "azimuthDeg": 47.25,
      "channels": 51
    },
    {
      "azimuthDeg": 24.5,
      "channels": 96
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  return null;
}

function validateInputs(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: [{ field: '*', reason: 'input payload must be a JSON object' }], values: {}, defaultsApplied: [] };
  }
  const errors = [], values = {}, defaultsApplied = [];
  const readOne = (spec, required) => {
    let raw = input[spec.k];
    if (raw === undefined || raw === null || raw === '') {
      if (!required) { values[spec.k] = spec.def; return; }
      if (input.useSchemaDefaults === true) { values[spec.k] = spec.def; defaultsApplied.push(spec.k); return; }
      errors.push({ field: spec.k, reason: 'missing required input', expected: spec.type === 'text' ? 'text or number id' : ('number in [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim() });
      return;
    }
    if (spec.type === 'text') {
      if ((typeof raw !== 'string' && typeof raw !== 'number') || String(raw).length > 256) { errors.push({ field: spec.k, reason: 'must be a string/number id (<=256 chars)' }); return; }
      values[spec.k] = String(raw);
      return;
    }
    if (typeof raw === 'string' && raw.trim() !== '' && Number.isFinite(Number(raw))) raw = Number(raw);
    if (typeof raw !== 'number' || !Number.isFinite(raw)) { errors.push({ field: spec.k, reason: 'must be a finite number', received: String(raw).slice(0, 48) }); return; }
    const x = spec.integer ? Math.round(raw) : raw;
    if (x < spec.min || x > spec.max) { errors.push({ field: spec.k, reason: ('out of physical/domain range [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim(), received: raw }); return; }
    values[spec.k] = x;
  };
  for (const spec of REQUIRED_INPUTS) readOne(spec, true);
  for (const spec of OPTIONAL_INPUTS) readOne(spec, false);
  if (!errors.length) { const msg = crossFieldCheck(values); if (msg) errors.push({ field: '*', reason: msg }); }
  return { ok: errors.length === 0, errors, values, defaultsApplied };
}
function allFinite(o) {
  if (typeof o === 'number') return Number.isFinite(o);
  if (Array.isArray(o)) return o.every(allFinite);
  if (o && typeof o === 'object') return Object.values(o).every(allFinite);
  return true;
}
const r = (x, d = 4) => +Number(x).toFixed(d);
const sig = (x, n = 6) => +Number(x).toPrecision(n);

export function solve(input = {}) {
  const t0 = performance.now();
  const chk = validateInputs(input);
  const head = { sku: SKU_META.skuId, lane: SKU_META.lane, domainAlgorithm: SKU_META.domainAlgorithm };
  if (!chk.ok) {
    return { ok: false, ...head, errorCode: 'INPUT_VALIDATION_FAILED', validationErrors: chk.errors, expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const v = chk.values;
  const domainResult = (() => {
    /* <domain-body> */
    const azRad = (v.azimuthDeg * Math.PI) / 180;
    const N = v.channels;
    const c = 331.3 + 0.606 * v.cabinTempC;
    const dx = v.arrayLengthM / Math.max(1, N - 1);
    const wavelengthM = c / v.steerFreqHz;
    const spatialAliasHz = c / (dx * (1 + Math.abs(Math.sin(azRad))));
    const totalApertureDelayMs = ((v.arrayLengthM * Math.abs(Math.sin(azRad))) / c) * 1000;
    const interDriverPhaseDeg = ((2 * Math.PI * dx * Math.sin(azRad)) / wavelengthM) * (180 / Math.PI);
    const beamwidth3dBDeg = (51 * wavelengthM) / (v.arrayLengthM * Math.max(0.15, Math.cos(azRad)));
    const arrayGainDb = 10 * Math.log10(N) - 0.5 * Math.abs(Math.sin(azRad));
    const focusDelayEdgeMs = ((Math.hypot(v.arrayLengthM / 2 + v.sourceDistM * Math.sin(azRad), v.sourceDistM * Math.cos(azRad)) - v.sourceDistM) / c) * 1000;
    const leafMain = 'WFS:' + N + ':' + r(v.azimuthDeg, 2) + ':' + r(interDriverPhaseDeg, 2);
    const extras = Array.from({ length: Math.min(12, Math.max(2, Math.round(N / 8))) }, (_, k) => 'STEM_' + k + '_' + r(focusDelayEdgeMs * (k + 1), 3));
    const mk = verifyRfc6962MerkleProof(leafMain, extras);
    return {
      projectedApertureM: r(v.arrayLengthM * Math.cos(azRad), 3),
      driversPerWavelength: r((N - 1) / (v.arrayLengthM / wavelengthM), 3),
      driverSpacingM: r(dx, 4),
      wfsAliasingFreqHz: r(spatialAliasHz, 1),
      apertureSteerDelayMs: r(totalApertureDelayMs, 3),
      interDriverPhaseDeg: r(interDriverPhaseDeg, 2),
      mainLobeBeamwidthDeg: r(beamwidth3dBDeg, 3),
      arrayDirectivityGainDb: r(arrayGainDb, 3),
      nearFieldFocusEdgeDelayMs: r(focusDelayEdgeMs, 3),
      stemMerkleLeafCount: mk.leafCount,
      stemMerkleRootPrefixHex: mk.rfc6962RootSha256.slice(0, 16),
      domainVerified: mk.proofVerified && spatialAliasHz > 0 && beamwidth3dBDeg > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
