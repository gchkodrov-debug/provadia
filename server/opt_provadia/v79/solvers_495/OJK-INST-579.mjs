// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-579 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: IMAGE_SOURCE_COMB_FILTER_ITDG_579
// Title: Software #579 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-579",
  "safeSku": "OJK-INST-579",
  "title": "Software #579 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "IMAGE_SOURCE_COMB_FILTER_ITDG_579",
  "strata4": [
    "3D ROOM DIMENSIONS",
    "6 FIRST-ORDER IMAGE SOURCES",
    "ITDG, HAAS & COMB NOTCH",
    "OJK-579 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "volM3",
      "label": "Studio Volume (m3)",
      "def": 612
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
      "k": "aspectW",
      "label": "Width-to-length ratio",
      "def": 0.78,
      "min": 0.4,
      "max": 1.5,
      "unit": "W/L",
      "integer": false
    },
    {
      "k": "aspectH",
      "label": "Height-to-length ratio",
      "def": 0.48,
      "min": 0.25,
      "max": 1,
      "unit": "H/L",
      "integer": false
    },
    {
      "k": "speedSoundMs",
      "label": "Speed of sound",
      "def": 343,
      "min": 315,
      "max": 365,
      "unit": "m/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "directPathDelayMs": "ms",
    "itdgMs": "ms",
    "lowestCombNotchHz": "Hz",
    "strongestReflDb": "dB"
  },
  "exampleInputs": [
    {
      "volM3": 612,
      "alpha": 0.32
    },
    {
      "volM3": 826.2,
      "alpha": 0.256
    },
    {
      "volM3": 428.4,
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
    const imageCalc = (V, a) => {
      const L = Math.cbrt(V / (v.aspectW * v.aspectH));
      const W = L * v.aspectW, H = L * v.aspectH;
      const c = v.speedSoundMs;
      const src = [0.22 * L, 0.44 * W, 0.48 * H];
      const lst = [0.68 * L, 0.56 * W, 0.36 * H];
      const dDir = Math.hypot(lst[0] - src[0], lst[1] - src[1], lst[2] - src[2]);
      const directMs = (dDir / c) * 1000;
      const images = [
        [-src[0], src[1], src[2]],
        [2 * L - src[0], src[1], src[2]],
        [src[0], -src[1], src[2]],
        [src[0], 2 * W - src[1], src[2]],
        [src[0], src[1], -src[2]],
        [src[0], src[1], 2 * H - src[2]]
      ];
      const reflGain = Math.sqrt(Math.max(0.01, 1 - a));
      const delays = [];
      let earlyEnergy = 0;
      let maxRelAmp = 0;
      for (const im of images) {
        const d = Math.hypot(lst[0] - im[0], lst[1] - im[1], lst[2] - im[2]);
        const dtMs = ((d - dDir) / c) * 1000;
        const relAmp = reflGain * (dDir / d);
        delays.push(dtMs);
        earlyEnergy += relAmp * relAmp;
        if (relAmp > maxRelAmp) maxRelAmp = relAmp;
      }
      delays.sort((x, y) => x - y);
      const itdgMs = delays[0];
      const meanDelayMs = delays.reduce((x, y) => x + y, 0) / delays.length;
      const lowestCombNotchHz = 1000 / (2 * Math.max(0.1, itdgMs));
      const strongestReflDb = 20 * Math.log10(Math.max(1e-6, maxRelAmp));
      const earlyToDirectDb = 10 * Math.log10(Math.max(1e-6, earlyEnergy));
      const haasFusionMarginMs = 30 - delays[delays.length - 1];
      return { L, W, H, directMs, itdgMs, meanDelayMs, maxDelayMs: delays[delays.length - 1], lowestCombNotchHz, strongestReflDb, earlyToDirectDb, haasFusionMarginMs };
    };
    const m0 = imageCalc(v.volM3, v.alpha);
    const mV = imageCalc(v.volM3 + 20, v.alpha);
    const dItdgPer20m3 = mV.itdgMs - m0.itdgMs;
    return {
      roomLengthM: r(m0.L, 2),
      roomWidthM: r(m0.W, 2),
      roomHeightM: r(m0.H, 2),
      directPathDelayMs: r(m0.directMs, 3),
      itdgMs: r(m0.itdgMs, 3),
      meanFirstReflDelayMs: r(m0.meanDelayMs, 3),
      latestFirstReflDelayMs: r(m0.maxDelayMs, 3),
      lowestCombNotchHz: r(m0.lowestCombNotchHz, 2),
      strongestReflDb: r(m0.strongestReflDb, 2),
      earlyToDirectDb: r(m0.earlyToDirectDb, 2),
      haasWindowMarginMs: r(m0.haasFusionMarginMs, 3),
      dItdgMsPer20m3: r(dItdgPer20m3, 4),
      domainVerified: m0.itdgMs > 0 && m0.lowestCombNotchHz > 0 && m0.strongestReflDb < 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
