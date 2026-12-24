// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-586 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: ISO5167_ORIFICE_FITTING_NETWORK_586
// Title: Software #586 — PROVADIA OneJobKitsHydraulic Pipe Balance v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-586",
  "safeSku": "OJK-INST-586",
  "title": "Software #586 — PROVADIA OneJobKitsHydraulic Pipe Balance v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 129,
  "domainAlgorithm": "ISO5167_ORIFICE_FITTING_NETWORK_586",
  "strata4": [
    "EQUIVALENT FITTING LENGTHS",
    "READER-HARRIS-GALLAGHER CD",
    "ORIFICE DP & TURNDOWN",
    "OJK-586 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "flowLps",
      "label": "Flow Rate (L/s)",
      "def": 42.4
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
      "k": "betaRatio",
      "label": "Orifice beta ratio",
      "def": 0.62,
      "min": 0.2,
      "max": 0.75,
      "unit": "d/D",
      "integer": false
    },
    {
      "k": "elbows90",
      "label": "90-deg standard elbows",
      "def": 6,
      "min": 0,
      "max": 40,
      "unit": "fittings",
      "integer": true
    },
    {
      "k": "gateValves",
      "label": "Open gate valves",
      "def": 2,
      "min": 0,
      "max": 12,
      "unit": "valves",
      "integer": true
    },
    {
      "k": "straightLenM",
      "label": "Straight pipe length",
      "def": 65,
      "min": 2,
      "max": 2000,
      "unit": "m",
      "integer": false
    }
  ],
  "outputUnits": {
    "orificeDeltaPKpa": "kPa",
    "permanentLossKpa": "kPa",
    "fittingsEqLengthM": "m",
    "totalSystemDropKpa": "kPa"
  },
  "exampleInputs": [
    {
      "flowLps": 42.4,
      "pipeDiaMm": 125
    },
    {
      "flowLps": 57.24,
      "pipeDiaMm": 100
    },
    {
      "flowLps": 29.68,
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
    const G = 9.80665, RHO = 998.2, MU = 1.002e-3;
    const meterCalc = (qLps, dMm) => {
      const Q = qLps / 1000, D = dMm / 1000, beta = v.betaRatio;
      const dOrif = D * beta;
      const area = Math.PI * D * D / 4;
      const vel = Q / area;
      const ReD = (RHO * vel * D) / MU;
      // ISO 5167 Reader-Harris/Gallagher discharge coefficient (flange taps)
      const L1 = 0.0254 / D, L2 = 0.0254 / D;
      const M2 = (2 * L2) / (1 - beta);
      const Aterm = Math.pow((19000 * beta) / Math.max(ReD, 500), 0.8);
      const cd = 0.5961 + 0.0261 * beta ** 2 - 0.216 * beta ** 8 + 0.000521 * Math.pow((1e6 * beta) / Math.max(ReD, 500), 0.7)
        + (0.0188 + 0.0063 * Aterm) * Math.pow(beta, 3.5) * Math.pow(1e6 / Math.max(ReD, 500), 0.3)
        + (0.043 + 0.08 * Math.exp(-10 * L1) - 0.123 * Math.exp(-7 * L1)) * (1 - 0.11 * Aterm) * (Math.pow(beta, 4) / (1 - Math.pow(beta, 4)))
        - 0.031 * (M2 - 0.8 * Math.pow(M2, 1.1)) * Math.pow(beta, 1.3);
      const E = 1 / Math.sqrt(1 - Math.pow(beta, 4));
      const mDot = Q * RHO;
      const dPOrifPa = Math.pow(mDot / (cd * E * (Math.PI * dOrif * dOrif / 4)), 2) / (2 * RHO);
      const permLossFrac = (Math.sqrt(1 - beta ** 4 * (1 - cd * cd)) - cd * beta * beta) / (Math.sqrt(1 - beta ** 4 * (1 - cd * cd)) + cd * beta * beta);
      const permLossKpa = (dPOrifPa * permLossFrac) / 1000;
      const leOverD = v.elbows90 * 30 + v.gateValves * 8 + 20; // tee/entry equivalent
      const eqLenM = leOverD * D;
      const f = 0.25 / Math.pow(Math.log10((4.5e-5 / D) / 3.7 + 5.74 / Math.pow(Math.max(ReD, 2500), 0.9)), 2);
      const straightLossM = f * (v.straightLenM / D) * (vel * vel) / (2 * G);
      const minorLossM = f * (eqLenM / D) * (vel * vel) / (2 * G);
      const totalSysKpa = (RHO * G * (straightLossM + minorLossM)) / 1000 + permLossKpa;
      const turndownRatio = Math.sqrt(Math.max(1, dPOrifPa / 1000));
      return { ReD, cd, E, dPOrifKpa: dPOrifPa / 1000, permLossKpa, permLossPct: permLossFrac * 100, eqLenM, straightLossM, minorLossM, totalSysKpa, turndownRatio };
    };
    const m0 = meterCalc(v.flowLps, v.pipeDiaMm);
    const mQ = meterCalc(v.flowLps + 0.5, v.pipeDiaMm);
    const dDpPerLps = (mQ.dPOrifKpa - m0.dPOrifKpa) / 0.5;
    return {
      pipeReynolds: r(m0.ReD, 0),
      orificeDischargeCd: r(m0.cd, 5),
      flowCoeffCdTimesE: r(m0.cd * m0.E, 5),
      orificeDeltaPKpa: r(m0.dPOrifKpa, 3),
      permanentLossKpa: r(m0.permLossKpa, 3),
      permanentLossPct: r(m0.permLossPct, 2),
      fittingsEqLengthM: r(m0.eqLenM, 2),
      straightFrictionHeadM: r(m0.straightLossM, 4),
      fittingsMinorHeadM: r(m0.minorLossM, 4),
      totalSystemDropKpa: r(m0.totalSysKpa, 3),
      turndownAt1kPaMin: r(m0.turndownRatio, 3),
      dOrificeKpaPerLps: r(dDpPerLps, 4),
      domainVerified: m0.cd > 0.5 && m0.cd < 0.72 && m0.dPOrifKpa > m0.permLossKpa && m0.totalSysKpa > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
