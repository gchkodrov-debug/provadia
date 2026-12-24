// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-569 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: DELANY_BAZLEY_OCTAVE_RT60_569
// Title: Software #569 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-569",
  "safeSku": "OJK-INST-569",
  "title": "Software #569 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "DELANY_BAZLEY_OCTAVE_RT60_569",
  "strata4": [
    "DELANY-BAZLEY IMPEDANCE",
    "6-BAND AIR ABSORPTION",
    "OCTAVE RT60 & TILT SLOPE",
    "OJK-569 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "volM3",
      "label": "Studio Volume (m3)",
      "def": 532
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
      "k": "porousThickMm",
      "label": "Porous liner thickness",
      "def": 75,
      "min": 15,
      "max": 250,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "flowResistPaSM2",
      "label": "Flow resistivity",
      "def": 12000,
      "min": 3000,
      "max": 60000,
      "unit": "Pa*s/m2",
      "integer": false
    },
    {
      "k": "airRhPct",
      "label": "Relative humidity",
      "def": 50,
      "min": 20,
      "max": 90,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "meanOctaveRt60Sec": "s",
    "decayTiltSecPerOct": "s/oct"
  },
  "exampleInputs": [
    {
      "volM3": 532,
      "alpha": 0.32
    },
    {
      "volM3": 718.2,
      "alpha": 0.256
    },
    {
      "volM3": 372.4,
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
    const bands = [125, 250, 500, 1000, 2000, 4000];
    const cAir = 343, rhoAir = 1.205;
    const evalBands = (V, aMid) => {
      const S = 6 * Math.pow(V, 2 / 3);
      const d = v.porousThickMm / 1000;
      const rawAlphas = bands.map((f) => {
        const X = (rhoAir * f) / v.flowResistPaSM2;
        const zRe = 1 + 9.08 * Math.pow(1000 * X, -0.75);
        const zIm = -11.9 * Math.pow(1000 * X, -0.73);
        const w = 2 * Math.PI * f;
        const kRe = (w / cAir) * (1 + 10.8 * Math.pow(1000 * X, -0.7));
        const kIm = -(w / cAir) * (10.3 * Math.pow(1000 * X, -0.59));
        // Simplified backed-impedance magnitude proxy for Delany-Bazley normal absorption
        const atten = Math.exp(-2 * Math.abs(kIm) * d);
        const phase = 2 * kRe * d;
        const rBase = Math.hypot(zRe - 1, zIm) / Math.hypot(zRe + 1, zIm);
        const rEff = Math.min(0.97, Math.sqrt(rBase * rBase + atten * atten * (1 - rBase * rBase) * (0.65 + 0.35 * Math.cos(phase))));
        return Math.max(0.05, Math.min(0.96, 1 - rEff * rEff));
      });
      const midRef = 0.5 * (rawAlphas[2] + rawAlphas[3]);
      const scale = aMid / Math.max(0.05, midRef);
      const bandRt = bands.map((f, idx) => {
        const aF = Math.max(0.02, Math.min(0.97, rawAlphas[idx] * scale));
        const airM = (1.6e-9 * f * f) * (50 / v.airRhPct);
        const den = -S * Math.log(1 - aF) + 4 * airM * V;
        return (0.161 * V) / Math.max(1e-4, den);
      });
      const bassRatio = (bandRt[0] + bandRt[1]) / (bandRt[2] + bandRt[3]);
      const trebleRatio = bandRt[5] / bandRt[3];
      const meanRt = bandRt.reduce((a, b) => a + b, 0) / bandRt.length;
      const tiltPerOct = (bandRt[5] - bandRt[0]) / 5;
      return { bandRt: bandRt.map((x) => r(x, 4)), bassRatio, trebleRatio, meanRt, tiltPerOct };
    };
    const b0 = evalBands(v.volM3, v.alpha);
    const bA = evalBands(v.volM3, Math.min(0.95, v.alpha + 0.02));
    const dBrPerAlpha = (bA.bassRatio - b0.bassRatio) / 0.02;
    return {
      rt60Octave125To4kSec: b0.bandRt,
      meanOctaveRt60Sec: r(b0.meanRt, 4),
      bassRatio: r(b0.bassRatio, 4),
      trebleRolloffRatio: r(b0.trebleRatio, 4),
      decayTiltSecPerOct: r(b0.tiltPerOct, 4),
      rt125MinusRt4kSec: r(b0.bandRt[0] - b0.bandRt[5], 4),
      dBassRatioPerAlpha: r(dBrPerAlpha, 4),
      domainVerified: b0.bandRt.every((t) => t > 0 && t < 30) && b0.meanRt > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
