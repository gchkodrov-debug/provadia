// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-253 | Lane: LANE_24_POST_QUANTUM_QEC | Algorithm: ROTATED_SURFACE_CODE_QEC_MAGIC_STATE_253
// Title: #253 (SUITE-QUANTUM-SURFACE-CODE-100) — SUITE-QUANTUM-SURFACE-CODE-100 ($100M-$1B Rotated Planar Surface-Code QEC Threshold, Logical Failure & Magic-State Volume)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-253",
  "safeSku": "SW-253",
  "title": "#253 (SUITE-QUANTUM-SURFACE-CODE-100) — SUITE-QUANTUM-SURFACE-CODE-100 ($100M-$1B Rotated Planar Surface-Code QEC Threshold, Logical Failure & Magic-State Volume)",
  "lane": "LANE_24_POST_QUANTUM_QEC",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "ROTATED_SURFACE_CODE_QEC_MAGIC_STATE_253",
  "strata4": [
    "ROTATED PATCH GEOMETRY",
    "THRESHOLD SUPPRESSION",
    "SYNDROME BANDWIDTH",
    "15-TO-1 MAGIC-STATE FACTORY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "codeDistance",
      "label": "Surface-Code Distance d",
      "def": 11
    },
    {
      "k": "physicalErrorRate",
      "label": "Physical Error Rate p",
      "def": 0.001
    }
  ],
  "inputConstraints": [
    {
      "k": "codeDistance",
      "type": "number",
      "min": 3,
      "max": 101,
      "unit": "odd distance d",
      "integer": true
    },
    {
      "k": "physicalErrorRate",
      "type": "number",
      "min": 0.000001,
      "max": 0.0099,
      "unit": "prob p",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "pThreshold",
      "label": "Circuit-level threshold p_th",
      "def": 0.01,
      "min": 0.005,
      "max": 0.015,
      "unit": "prob",
      "integer": false
    },
    {
      "k": "cycleTimeNs",
      "label": "Surface-code syndrome cycle",
      "def": 1000,
      "min": 100,
      "max": 100000,
      "unit": "ns",
      "integer": false
    },
    {
      "k": "targetTGates",
      "label": "Algorithm T-gate count",
      "def": 100000000,
      "min": 10000,
      "max": 1000000000000,
      "unit": "T-gates",
      "integer": false
    },
    {
      "k": "logicalQubits",
      "label": "Algorithm logical qubits",
      "def": 100,
      "min": 1,
      "max": 10000,
      "unit": "logical",
      "integer": true
    }
  ],
  "outputUnits": {
    "syndromeBandwidthMbps": "Mbps",
    "estimatedAlgoRuntimeSec": "s",
    "spacetimeQubitSec": "qubit·s"
  },
  "exampleInputs": [
    {
      "codeDistance": 11,
      "physicalErrorRate": 0.001
    },
    {
      "codeDistance": 15,
      "physicalErrorRate": 0.0008
    },
    {
      "codeDistance": 7,
      "physicalErrorRate": 0.0015
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const d = v.codeDistance, p = v.physicalErrorRate, pTh = v.pThreshold;
    const dataQubits = d * d;
    const ancillaQubits = d * d - 1;
    const physPerLogical = dataQubits + ancillaQubits;
    const suppressionLam = pTh / p;
    const pLogCycle = 0.1 * Math.pow(p / pTh, (d + 1) / 2);
    const pLogBlock = 1 - Math.pow(1 - Math.min(0.5, pLogCycle), d);
    // Syndrome readout bandwidth (bits/sec per logical patch)
    const cycleSec = v.cycleTimeNs * 1e-9;
    const syndromeRateMbps = (ancillaQubits / cycleSec) / 1e6;
    // Bravyi-Kitaev 15-to-1 magic state distillation (2-stage cascaded)
    const pMagic1 = Math.min(0.5, 35 * Math.pow(p, 3));
    const pMagic2 = 35 * Math.pow(pMagic1, 3);
    const pAccept15 = Math.pow(1 - p, 15);
    const factoryPhysQubits = Math.round(15 * physPerLogical * 1.35);
    const factoryCyclesPerT = Math.ceil((11 * d) / pAccept15);
    const dataPhysQubits = v.logicalQubits * physPerLogical;
    const totalSystemQubits = dataPhysQubits + factoryPhysQubits;
    const totalRuntimeSec = v.targetTGates * factoryCyclesPerT * cycleSec;
    const spaceTimeQubitSec = totalSystemQubits * totalRuntimeSec;
    const maxSafeLogicalCycles = 0.01 / Math.max(1e-30, pLogCycle);
    const dLog10PLdp = (Math.log10(0.1 * Math.pow((p * 1.01) / pTh, (d + 1) / 2)) - Math.log10(pLogCycle)) / (p * 0.01);
    return {
      dataQubitsPerLogical: dataQubits,
      physicalQubitsPerLogical: physPerLogical,
      errorSuppressionLambda: r(suppressionLam, 3),
      logicalErrorPerCycle: sig(pLogCycle, 4),
      logicalErrorPerDRounds: sig(pLogBlock, 4),
      syndromeBandwidthMbps: r(syndromeRateMbps, 2),
      magicStateErrorStage1: sig(pMagic1, 4),
      magicStateErrorStage2: sig(pMagic2, 4),
      factoryAcceptProb15To1: r(pAccept15, 5),
      factoryPhysicalQubits: factoryPhysQubits,
      totalSystemPhysicalQubits: totalSystemQubits,
      estimatedAlgoRuntimeSec: r(totalRuntimeSec, 2),
      spacetimeQubitSec: sig(spaceTimeQubitSec, 5),
      log10SafeLogicalCycles: r(Math.log10(maxSafeLogicalCycles), 3),
      sensitivityLog10ErrPerP: r(dLog10PLdp, 2),
      domainVerified: suppressionLam > 1 && pLogCycle < p && totalSystemQubits > dataPhysQubits
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
