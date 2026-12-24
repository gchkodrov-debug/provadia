// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-556 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: SUCTION_NPSHA_CAVITATION_MARGIN_556
// Title: Software #556 — PROVADIA OneJobKitsHydraulic Pipe Balance v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-556",
  "safeSku": "OJK-INST-556",
  "title": "Software #556 — PROVADIA OneJobKitsHydraulic Pipe Balance v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 169,
  "domainAlgorithm": "SUCTION_NPSHA_CAVITATION_MARGIN_556",
  "strata4": [
    "HYPSOMETRIC & VAPOR PRESS",
    "SUCTION FRICTION LOSSES",
    "NPSHA & THOMA SIGMA",
    "OJK-556 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "flowLps",
      "label": "Flow Rate (L/s)",
      "def": 30.4
    },
    {
      "k": "pipeDiaMm",
      "label": "Pipe Inner Dia (mm)",
      "def": 125
    }
  ],
  "inputConstraints": [
    {
      "k": "flowLps",
      "type": "number",
      "min": 0.2,
      "max": 1000,
      "unit": "L/s",
      "integer": false
    },
    {
      "k": "pipeDiaMm",
      "type": "number",
      "min": 15,
      "max": 2000,
      "unit": "mm",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "waterTempC",
      "label": "Liquid water temperature",
      "def": 25,
      "min": 1,
      "max": 95,
      "unit": "C",
      "integer": false
    },
    {
      "k": "suctionLenM",
      "label": "Suction pipe run length",
      "def": 8.5,
      "min": 0.5,
      "max": 120,
      "unit": "m",
      "integer": false
    },
    {
      "k": "elevationM",
      "label": "Site elevation MSL",
      "def": 120,
      "min": -50,
      "max": 4500,
      "unit": "m",
      "integer": false
    },
    {
      "k": "staticSuctionM",
      "label": "Static suction head (+flooded)",
      "def": 2.2,
      "min": -6,
      "max": 12,
      "unit": "m",
      "integer": false
    },
    {
      "k": "kFittings",
      "label": "Sum of minor-loss K values",
      "def": 2.8,
      "min": 0.2,
      "max": 20,
      "unit": "K",
      "integer": false
    },
    {
      "k": "npshReqM",
      "label": "Pump NPSH required",
      "def": 3.2,
      "min": 0.5,
      "max": 18,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "suctionHeadLossM": "m",
    "npshAvailableM": "m",
    "cavitationMarginM": "m",
    "criticalFlashVelMs": "m/s"
  },
  "exampleInputs": [
    {
      "flowLps": 30.4,
      "pipeDiaMm": 125
    },
    {
      "flowLps": 41.04,
      "pipeDiaMm": 100
    },
    {
      "flowLps": 21.28,
      "pipeDiaMm": 187.5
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
    const G = 9.80665;
    const evalNpsh = (qLps, dMm) => {
      const Q = qLps / 1000, D = dMm / 1000, T = v.waterTempC;
      const pAtmKpa = 101.325 * Math.pow(1 - 2.25577e-5 * v.elevationM, 5.25588);
      const pVapKpa = 0.61094 * Math.exp((17.625 * T) / (T + 243.04));
      const rho = 999.84 - 0.065 * T - 0.004 * T * T;
      const muPas = 0.001 * Math.exp(-3.7188 + 578.919 / (T + 137.546));
      const vel = Q / (Math.PI * D * D / 4);
      const Re = (rho * vel * D) / muPas;
      const f = Re < 2300 ? 64 / Math.max(Re, 1) : 0.25 / Math.pow(Math.log10((4.5e-5 / D) / 3.7 + 5.74 / Math.pow(Re, 0.9)), 2);
      const hfM = (f * (v.suctionLenM / D) + v.kFittings) * (vel * vel) / (2 * G);
      const atmHeadM = (pAtmKpa * 1000) / (rho * G);
      const vapHeadM = (pVapKpa * 1000) / (rho * G);
      const npshA = atmHeadM - vapHeadM + v.staticSuctionM - hfM;
      const inletAbsPressKpa = pAtmKpa + (rho * G * (v.staticSuctionM - hfM)) / 1000;
      const vaporMarginRatio = inletAbsPressKpa / Math.max(pVapKpa, 0.05);
      const marginM = npshA - v.npshReqM;
      const maxLiftM = atmHeadM - vapHeadM - v.npshReqM - hfM;
      const thomaSigma = npshA / 32.0;
      const flashVelMs = Math.sqrt(Math.max(0.01, (2 * G * Math.max(0.1, atmHeadM - vapHeadM + v.staticSuctionM)) / (1 + f * (v.suctionLenM / D) + v.kFittings)));
      return { inletAbsPressKpa, vaporMarginRatio, vel, Re, hfM, npshA, marginM, maxLiftM, thomaSigma, flashVelMs };
    };
    const n0 = evalNpsh(v.flowLps, v.pipeDiaMm);
    const nD = evalNpsh(v.flowLps, v.pipeDiaMm + 5);
    const dNpshPer5mm = nD.npshA - n0.npshA;
    return {
      inletAbsPressKpa: r(n0.inletAbsPressKpa, 3),
      vaporPressSafetyRatio: r(n0.vaporMarginRatio, 2),
      suctionVelocityMs: r(n0.vel, 3),
      suctionReynolds: r(n0.Re, 0),
      suctionHeadLossM: r(n0.hfM, 4),
      npshAvailableM: r(n0.npshA, 3),
      cavitationMarginM: r(n0.marginM, 3),
      maxSafeSuctionLiftM: r(n0.maxLiftM, 3),
      thomaSigmaCoeff: r(n0.thomaSigma, 4),
      criticalFlashVelMs: r(n0.flashVelMs, 3),
      dNpshMPer5mmDia: r(dNpshPer5mm, 4),
      domainVerified: n0.inletAbsPressKpa > 0 && n0.hfM > 0 && n0.flashVelMs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
