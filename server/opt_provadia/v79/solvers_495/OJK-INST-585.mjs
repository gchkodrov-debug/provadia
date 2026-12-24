// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-585 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEODESIC_POLYVOL_STACK_VENTILATION_585
// Title: Software #585 — PROVADIA OneJobKits Geodesic Dome Solver v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-585",
  "safeSku": "OJK-INST-585",
  "title": "Software #585 — PROVADIA OneJobKits Geodesic Dome Solver v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "GEODESIC_POLYVOL_STACK_VENTILATION_585",
  "strata4": [
    "SIGNED TETRAHEDRA VOLUME",
    "THERMAL STRATIFICATION DT",
    "BUOYANCY STACK & FANS",
    "OJK-585 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "radiusM",
      "label": "Dome Radius (m)",
      "def": 15
    },
    {
      "k": "freqV",
      "label": "Geodesic Frequency v",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "radiusM",
      "type": "number",
      "min": 1,
      "max": 150,
      "unit": "m",
      "integer": false
    },
    {
      "k": "freqV",
      "type": "number",
      "min": 1,
      "max": 12,
      "unit": "subdivision freq",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "indoorApexDeltaTK",
      "label": "Apex-to-floor temperature delta",
      "def": 6.5,
      "min": 1,
      "max": 25,
      "unit": "K",
      "integer": false
    },
    {
      "k": "ambientTempC",
      "label": "Mean indoor temperature",
      "def": 24,
      "min": 0,
      "max": 45,
      "unit": "C",
      "integer": false
    },
    {
      "k": "ventOpenFrac",
      "label": "Apex vent area fraction of floor",
      "def": 0.015,
      "min": 0.002,
      "max": 0.08,
      "unit": "frac",
      "integer": false
    },
    {
      "k": "dischargeCd",
      "label": "Opening discharge coefficient",
      "def": 0.62,
      "min": 0.4,
      "max": 0.85,
      "unit": "Cd",
      "integer": false
    }
  ],
  "outputUnits": {
    "facetedVolumeM3": "m3",
    "stackAirflowM3s": "m3/s",
    "stackHeatRejectionKw": "kW",
    "destratificationFanW": "W"
  },
  "exampleInputs": [
    {
      "radiusM": 15,
      "freqV": 2
    },
    {
      "radiusM": 20.25,
      "freqV": 3
    },
    {
      "radiusM": 10.5,
      "freqV": 4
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
    const calcHvac = (R, freq) => {
      const nRings = freq;
      let polyVol = 0;
      for (let i = 0; i < nRings; i++) {
        const phi0 = (i / nRings) * (Math.PI / 2);
        const phi1 = ((i + 1) / nRings) * (Math.PI / 2);
        const segs = Math.max(5, 5 * freq);
        const dTh = (2 * Math.PI) / segs;
        const p00 = [R * Math.cos(phi0), 0, R * Math.sin(phi0)];
        const p01 = [R * Math.cos(phi0) * Math.cos(dTh), R * Math.cos(phi0) * Math.sin(dTh), R * Math.sin(phi0)];
        const p10 = [R * Math.cos(phi1), 0, R * Math.sin(phi1)];
        const p11 = [R * Math.cos(phi1) * Math.cos(dTh), R * Math.cos(phi1) * Math.sin(dTh), R * Math.sin(phi1)];
        const tetVol = (a, b, c) => Math.abs(
          a[0] * (b[1] * c[2] - b[2] * c[1]) -
          a[1] * (b[0] * c[2] - b[2] * c[0]) +
          a[2] * (b[0] * c[1] - b[1] * c[0])
        ) / 6;
        polyVol += segs * (tetVol(p00, p01, p10) + (i < nRings - 1 ? tetVol(p01, p11, p10) : 0));
      }
      const exactHemiVol = (2 / 3) * Math.PI * R * R * R;
      const volDeficitPct = ((exactHemiVol - polyVol) / exactHemiVol) * 100;
      const airMassKg = polyVol * 1.184;
      const floorM2 = Math.PI * R * R;
      const ventAreaM2 = floorM2 * v.ventOpenFrac;
      const nplHeightM = R * 0.56;
      const tAbsK = v.ambientTempC + 273.15;
      const stackQ = v.dischargeCd * ventAreaM2 * Math.sqrt((2 * 9.80665 * (R - nplHeightM) * v.indoorApexDeltaTK) / tAbsK);
      const naturalAch = (stackQ * 3600) / polyVol;
      const stackHeatRejectKw = stackQ * 1.184 * 1.006 * v.indoorApexDeltaTK;
      const destratFanW = (polyVol / 3600) * 1.45 * 85;
      const coolingTonsEst = stackHeatRejectKw / 3.51685;
      return { polyVol, exactHemiVol, volDeficitPct, airMassKg, ventAreaM2, nplHeightM, stackQ, naturalAch, stackHeatRejectKw, destratFanW, coolingTonsEst };
    };
    const h0 = calcHvac(v.radiusM, v.freqV);
    const hR = calcHvac(v.radiusM + 0.5, v.freqV);
    const dVolPerM = (hR.polyVol - h0.polyVol) / 0.5;
    return {
      facetedVolumeM3: r(h0.polyVol, 1),
      exactHemisphereM3: r(h0.exactHemiVol, 1),
      polyhedralVolDeficitPct: r(h0.volDeficitPct, 3),
      enclosedAirMassKg: r(h0.airMassKg, 1),
      apexVentAreaM2: r(h0.ventAreaM2, 2),
      neutralPressureHeightM: r(h0.nplHeightM, 2),
      stackAirflowM3s: r(h0.stackQ, 3),
      naturalVentilationAch: r(h0.naturalAch, 2),
      stackHeatRejectionKw: r(h0.stackHeatRejectKw, 2),
      coolingTonsEquivalent: r(h0.coolingTonsEst, 2),
      destratificationFanW: r(h0.destratFanW, 1),
      dVolumeM3PerRadiusM: r(dVolPerM, 1),
      domainVerified: h0.polyVol > 0 && h0.polyVol <= h0.exactHemiVol * 1.005 && h0.stackQ > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
