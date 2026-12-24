// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-589 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: SOUND_TRANSMISSION_LOSS_NC_LIMIT_589
// Title: Software #589 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-589",
  "safeSku": "OJK-INST-589",
  "title": "Software #589 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "SOUND_TRANSMISSION_LOSS_NC_LIMIT_589",
  "strata4": [
    "MASS-LAW PARTITION TL",
    "INDOOR & TRANSMITTED SPL",
    "NC HEADROOM & EXTRA MASS",
    "OJK-589 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "volM3",
      "label": "Studio Volume (m3)",
      "def": 692
    },
    {
      "k": "alpha",
      "label": "Mean Absorption",
      "def": 0.32
    }
  ],
  "inputConstraints": [
    {
      "k": "volM3",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "alpha",
      "type": "number",
      "min": 0.02,
      "max": 0.98,
      "unit": "sabins/m2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "sourceLwDb",
      "label": "Internal source sound power Lw",
      "def": 96,
      "min": 50,
      "max": 135,
      "unit": "dB",
      "integer": false
    },
    {
      "k": "wallMassKgM2",
      "label": "Partition surface mass",
      "def": 82,
      "min": 10,
      "max": 600,
      "unit": "kg/m2",
      "integer": false
    },
    {
      "k": "exteriorSplDb",
      "label": "Adjacent room SPL",
      "def": 74,
      "min": 35,
      "max": 110,
      "unit": "dB",
      "integer": false
    },
    {
      "k": "targetNcDb",
      "label": "Target background NC limit",
      "def": 32,
      "min": 15,
      "max": 55,
      "unit": "dB",
      "integer": false
    }
  ],
  "outputUnits": {
    "noiseReductionNrDb": "dB",
    "indoorSourceSplDb": "dB",
    "transmittedNoiseSplDb": "dB",
    "requiredMassForNcKgM2": "kg/m2"
  },
  "exampleInputs": [
    {
      "volM3": 692,
      "alpha": 0.32
    },
    {
      "volM3": 934.2,
      "alpha": 0.256
    },
    {
      "volM3": 484.4,
      "alpha": 0.48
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
    const evalIsol = (V, a) => {
      const S = 6 * Math.pow(V, 2 / 3);
      const sPart = 0.22 * S;
      const aSabins = -S * Math.log(Math.max(1e-4, 1 - a));
      const roomConstR = (S * a) / Math.max(0.01, 1 - a);
      const tl500Db = 20 * Math.log10(v.wallMassKgM2 * 500) - 47.3;
      const noiseReductDb = tl500Db + 10 * Math.log10(aSabins / sPart);
      const indoorSrcSplDb = v.sourceLwDb + 10 * Math.log10(4 / roomConstR);
      const transmittedSplDb = v.exteriorSplDb - noiseReductDb;
      const combinedSplDb = 10 * Math.log10(Math.pow(10, indoorSrcSplDb / 10) + Math.pow(10, transmittedSplDb / 10));
      const ncMarginDb = transmittedSplDb - v.targetNcDb;
      const transFracPct = 100 * Math.pow(10, -noiseReductDb / 10);
      const reqMassMult = Math.pow(10, ncMarginDb / 20);
      const reqMassKgM2 = v.wallMassKgM2 * reqMassMult;
      const absorbedPowerMw = Math.pow(10, (v.sourceLwDb - 120) / 10) * 1000 * (a / (a + 0.05));
      const reverbRadiusM = 0.057 * Math.sqrt(roomConstR / Math.PI);
      return { S, sPart, aSabins, roomConstR, transFracPct, noiseReductDb, indoorSrcSplDb, transmittedSplDb, combinedSplDb, ncMarginDb, reqMassKgM2, absorbedPowerMw, reverbRadiusM };
    };
    const i0 = evalIsol(v.volM3, v.alpha);
    const iA = evalIsol(v.volM3, Math.min(0.95, v.alpha + 0.02));
    const dSplPerAlpha = (iA.indoorSrcSplDb - i0.indoorSrcSplDb) / 0.02;
    return {
      eyringSabinsM2: r(i0.aSabins, 2),
      roomConstantM2: r(i0.roomConstR, 2),
      partitionAreaM2: r(i0.sPart, 2),
      transmittedPowerPct: r(i0.transFracPct, 6),
      noiseReductionNrDb: r(i0.noiseReductDb, 2),
      indoorSourceSplDb: r(i0.indoorSrcSplDb, 2),
      transmittedNoiseSplDb: r(i0.transmittedSplDb, 2),
      combinedRoomSplDb: r(i0.combinedSplDb, 2),
      ncExceedanceDb: r(i0.ncMarginDb, 2),
      requiredMassForNcKgM2: r(i0.reqMassKgM2, 1),
      absorbedAcousticPowerMw: r(i0.absorbedPowerMw, 4),
      diffuseFieldRadiusM: r(i0.reverbRadiusM, 3),
      dIndoorSplDbPerAlpha: r(dSplPerAlpha, 3),
      domainVerified: i0.noiseReductDb > 10 && i0.combinedSplDb >= i0.indoorSrcSplDb && i0.roomConstR > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
