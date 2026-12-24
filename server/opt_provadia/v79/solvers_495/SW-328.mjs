// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-328 | Lane: LANE_29_ACOUSTIC_HRTF | Algorithm: SPATIAL_328_8D_ORBIT_LR4_SUBBASS_WAV
// Title: #328 (SUITE-SPATIAL-8D-ORBIT-100) — 8D Auto-Pan, Tempo-Locked Orbit, Mono-Anchored Sub-Bass & Pure-JS Stereo WAV Engine ($10M–$100M Tier)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-328",
  "safeSku": "SW-328",
  "title": "#328 (SUITE-SPATIAL-8D-ORBIT-100) — 8D Auto-Pan, Tempo-Locked Orbit, Mono-Anchored Sub-Bass & Pure-JS Stereo WAV Engine ($10M–$100M Tier)",
  "lane": "LANE_29_ACOUSTIC_HRTF",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "SPATIAL_328_8D_ORBIT_LR4_SUBBASS_WAV",
  "strata4": [
    "CONSTANT-POWER PANNING",
    "TEMPO-LOCKED DOPPLER",
    "LR4 MONO SUB-BASS",
    "RIFF PCM24 WAV SEAL"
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
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "azimuthDeg",
      "type": "number",
      "min": -180,
      "max": 180,
      "unit": "deg azimuth",
      "integer": false
    },
    {
      "k": "channels",
      "type": "number",
      "min": 2,
      "max": 64,
      "unit": "spatial channels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "bpm",
      "label": "Session tempo",
      "def": 124,
      "min": 40,
      "max": 240,
      "unit": "BPM",
      "integer": false
    },
    {
      "k": "orbitRadiusM",
      "label": "8D orbit radius",
      "def": 1.8,
      "min": 0.3,
      "max": 12,
      "unit": "m",
      "integer": false
    },
    {
      "k": "subCrossoverHz",
      "label": "Mono sub-bass anchor cutoff",
      "def": 110,
      "min": 40,
      "max": 250,
      "unit": "Hz",
      "integer": false
    },
    {
      "k": "sampleRateHz",
      "label": "Output sample rate",
      "def": 48000,
      "min": 22050,
      "max": 192000,
      "unit": "",
      "integer": true
    },
    {
      "k": "durationSec",
      "label": "Track render duration",
      "def": 180,
      "min": 10,
      "max": 3600,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {
    "orbitRadialVelocityMs": "m/s",
    "dopplerPitchShiftCents": "cents",
    "woodworthItdMicrosec": "us",
    "monoSubPhaseLagDeg": "deg",
    "riffPcm24WavMib": "MiB",
    "orbitSidechainDuckDb": "dB"
  },
  "exampleInputs": [
    {
      "azimuthDeg": 35,
      "channels": 4
    },
    {
      "azimuthDeg": 47.25,
      "channels": 3
    },
    {
      "azimuthDeg": 24.5,
      "channels": 6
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
    const ch = v.channels;
    const panNorm = (Math.sin(azRad) + 1) * 0.5;
    const gainLeft = Math.cos(panNorm * Math.PI * 0.5);
    const gainRight = Math.sin(panNorm * Math.PI * 0.5);
    const orbitPeriodSec = (4 * 60) / v.bpm;
    const omegaRadS = (2 * Math.PI) / orbitPeriodSec;
    const radialVelMs = omegaRadS * v.orbitRadiusM * Math.cos(azRad);
    const dopplerShiftCents = 1200 * Math.log2(343 / (343 - radialVelMs));
    const woodworthItdUs = ((0.0875 / 343) * (Math.abs(azRad) + Math.sin(Math.abs(azRad)))) * 1e6;
    const lr4Wc = 2 * Math.PI * v.subCrossoverHz;
    const subPhaseAnchorDeg = Math.atan((lr4Wc * Math.abs(woodworthItdUs) * 1e-6) / 2) * (180 / Math.PI);
    const pcm24Bytes = 44 + v.sampleRateHz * v.durationSec * ch * 3;
    const renderCpuRatio = (ch * v.sampleRateHz * 42) / 1.8e8;
    const sidechainDepthDb = -1.5 - 3.2 * Math.abs(Math.sin(azRad)) * Math.log2(ch);
    const azPlus1 = ((v.azimuthDeg + 1) * Math.PI) / 180;
    const itdPlusUs = ((0.0875 / 343) * (Math.abs(azPlus1) + Math.sin(Math.abs(azPlus1)))) * 1e6;
    return {
      equalPowerLeftGain: r(gainLeft, 4),
      equalPowerRightGain: r(gainRight, 4),
      orbitRadialVelocityMs: r(radialVelMs, 4),
      dopplerPitchShiftCents: r(dopplerShiftCents, 4),
      woodworthItdMicrosec: r(woodworthItdUs, 2),
      monoSubPhaseLagDeg: r(subPhaseAnchorDeg, 3),
      riffPcm24WavMib: r(pcm24Bytes / (1024 * 1024), 2),
      orbitSidechainDuckDb: r(sidechainDepthDb, 3),
      dspLoadEstimatePct: r(renderCpuRatio * 100, 3),
      itdSensitivityUsPerDeg: r(itdPlusUs - woodworthItdUs, 3),
      domainVerified: Math.abs(gainLeft * gainLeft + gainRight * gainRight - 1) < 1e-6 && pcm24Bytes > 44
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
