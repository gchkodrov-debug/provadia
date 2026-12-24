// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-587 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: LIU_JORDAN_POA_SHADING_PITCH_587
// Title: Software #587 — PROVADIA OneJobKitsSolar Microgrid Sizer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-587",
  "safeSku": "OJK-INST-587",
  "title": "Software #587 — PROVADIA OneJobKitsSolar Microgrid Sizer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "LIU_JORDAN_POA_SHADING_PITCH_587",
  "strata4": [
    "RESOURCE-ADJUSTED TILT",
    "LIU-JORDAN TRANSPOSITION",
    "SOLSTICE PITCH & LAND AREA",
    "OJK-587 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dailyKwh",
      "label": "Daily Load (kWh)",
      "def": 70.5
    },
    {
      "k": "sunHours",
      "label": "Peak Sun Hours",
      "def": 4.8
    }
  ],
  "inputConstraints": [
    {
      "k": "dailyKwh",
      "type": "number",
      "min": 0.5,
      "max": 5000,
      "unit": "kWh/day",
      "integer": false
    },
    {
      "k": "sunHours",
      "type": "number",
      "min": 0.5,
      "max": 12,
      "unit": "h/day",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "latitudeDeg",
      "label": "Site latitude",
      "def": 28,
      "min": 5,
      "max": 60,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "albedo",
      "label": "Ground albedo reflectance",
      "def": 0.22,
      "min": 0.08,
      "max": 0.75,
      "unit": "rho",
      "integer": false
    },
    {
      "k": "panelLenM",
      "label": "Portrait module length",
      "def": 1.72,
      "min": 1,
      "max": 2.5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "panelWidthM",
      "label": "Module width",
      "def": 1.13,
      "min": 0.7,
      "max": 1.5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "panelWp",
      "label": "Module STC rating",
      "def": 420,
      "min": 200,
      "max": 700,
      "unit": "Wp",
      "integer": false
    }
  ],
  "outputUnits": {
    "optimalTiltDeg": "deg",
    "minRowPitchM": "m",
    "fencedLandAreaM2": "m2",
    "effectivePoaSunHours": "h/day"
  },
  "exampleInputs": [
    {
      "dailyKwh": 70.5,
      "sunHours": 4.8
    },
    {
      "dailyKwh": 95.175,
      "sunHours": 3.84
    },
    {
      "dailyKwh": 49.35,
      "sunHours": 7.2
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
    const layout = (kwh, psh) => {
      const latRad = (v.latitudeDeg * Math.PI) / 180;
      const clearIdx = Math.min(0.82, Math.max(0.28, psh / 7.5));
      const diffFrac = Math.max(0.16, Math.min(0.75, 1.02 - 0.96 * clearIdx));
      const tiltDeg = Math.max(8, Math.min(55, v.latitudeDeg * (0.86 + 0.16 * (1 - diffFrac))));
      const beta = (tiltDeg * Math.PI) / 180;
      // Equinox solar noon beam transposition proxy + isotropic sky Liu-Jordan
      const cosThetaZ = Math.cos(latRad);
      const cosThetaI = Math.cos(latRad - beta);
      const Rb = Math.max(0.85, cosThetaI / Math.max(0.2, cosThetaZ));
      const Rd = 0.5 * (1 + Math.cos(beta));
      const Rr = 0.5 * v.albedo * (1 - Math.cos(beta));
      const transFactor = (1 - diffFrac) * Rb + diffFrac * Rd + Rr;
      const poaBoostPct = (transFactor - 1) * 100;
      const poaSunHours = psh * transFactor;
      const reqKwp = kwh / (poaSunHours * 0.82);
      const panelCount = Math.ceil((reqKwp * 1000) / v.panelWp);
      // Winter solstice 9:30 AM low sun elevation guard (declination -23.45°)
      const winterNoonElevDeg = Math.max(10, 90 - v.latitudeDeg - 23.45);
      const designElevRad = ((winterNoonElevDeg * 0.72) * Math.PI) / 180;
      const shadowLenM = (v.panelLenM * Math.sin(beta)) / Math.tan(designElevRad);
      const rowPitchM = v.panelLenM * Math.cos(beta) + shadowLenM;
      const gcr = v.panelLenM / rowPitchM;
      const grossArrayLandM2 = panelCount * v.panelWidthM * rowPitchM * 1.18;
      const rackHeightRiseM = v.panelLenM * Math.sin(beta);
      return { tiltDeg, diffFrac, transFactor, poaBoostPct, poaSunHours, reqKwp, panelCount, winterNoonElevDeg, shadowLenM, rowPitchM, gcr, grossArrayLandM2, rackHeightRiseM };
    };
    const s0 = layout(v.dailyKwh, v.sunHours);
    const sP = layout(v.dailyKwh, v.sunHours + 0.25);
    const dLandPerPsh = (sP.grossArrayLandM2 - s0.grossArrayLandM2) / 0.25;
    return {
      optimalTiltDeg: r(s0.tiltDeg, 2),
      estimatedDiffuseFrac: r(s0.diffFrac, 4),
      liuJordanTransposition: r(s0.transFactor, 4),
      poaYieldBoostPct: r(s0.poaBoostPct, 2),
      effectivePoaSunHours: r(s0.poaSunHours, 3),
      requiredArrayKwp: r(s0.reqKwp, 3),
      panelCount: s0.panelCount,
      winterShadowLengthM: r(s0.shadowLenM, 3),
      minRowPitchM: r(s0.rowPitchM, 3),
      groundCoverageRatio: r(s0.gcr, 4),
      rackRiseHeightM: r(s0.rackHeightRiseM, 3),
      fencedLandAreaM2: r(s0.grossArrayLandM2, 1),
      dLandM2PerSunHr: r(dLandPerPsh, 1),
      domainVerified: s0.rowPitchM > v.panelLenM * 0.8 && s0.gcr > 0.1 && s0.gcr < 1 && s0.panelCount > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
