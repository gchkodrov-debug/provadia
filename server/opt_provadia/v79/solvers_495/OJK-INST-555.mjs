// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-555 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEODESIC_SNOW_AISC_BUCKLING_555
// Title: Software #555 — PROVADIA OneJobKits Geodesic Dome Solver v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-555",
  "safeSku": "OJK-INST-555",
  "title": "Software #555 — PROVADIA OneJobKits Geodesic Dome Solver v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "GEODESIC_SNOW_AISC_BUCKLING_555",
  "strata4": [
    "SLOPED SNOW BAND INTEGRATION",
    "MEMBRANE MERIDIONAL THRUST",
    "AISC EULER/JOHNSON BUCKLING",
    "OJK-555 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "radiusM",
      "label": "Dome Radius (m)",
      "def": 10.5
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
      "k": "groundSnowKpa",
      "label": "Ground snow load pg",
      "def": 1.4,
      "min": 0.1,
      "max": 8,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "eModulusGpa",
      "label": "Strut Young modulus",
      "def": 205,
      "min": 65,
      "max": 250,
      "unit": "GPa",
      "integer": false
    },
    {
      "k": "yieldMpa",
      "label": "Strut yield strength Fy",
      "def": 250,
      "min": 120,
      "max": 600,
      "unit": "MPa",
      "integer": false
    },
    {
      "k": "strutOdMm",
      "label": "Strut OD",
      "def": 60.3,
      "min": 20,
      "max": 220,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "strutWallMm",
      "label": "Strut wall thickness",
      "def": 3.6,
      "min": 1.2,
      "max": 18,
      "unit": "mm",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalRoofSnowLoadKn": "kN",
    "axialStrutDemandKn": "kN",
    "aiscCriticalStressMpa": "MPa",
    "bucklingUtilizationPct": "%"
  },
  "exampleInputs": [
    {
      "radiusM": 10.5,
      "freqV": 2
    },
    {
      "radiusM": 14.18,
      "freqV": 3
    },
    {
      "radiusM": 7.35,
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
    const calcBuckle = (R, freq) => {
      const pfKpa = 0.7 * v.groundSnowKpa * (1 + 0.015 * Math.sqrt(R));
      let totalSnowKn = 0;
      for (let b = 0; b < 18; b++) {
        const phiMid = ((b + 0.5) / 18) * (Math.PI / 2);
        const slopeDeg = 90 - (phiMid * 180) / Math.PI;
        const cs = slopeDeg <= 30 ? 1.0 : slopeDeg >= 70 ? 0.0 : (70 - slopeDeg) / 40;
        const horizRingArea = 2 * Math.PI * R * R * Math.cos(phiMid) * Math.sin(phiMid) * ((Math.PI / 2) / 18);
        totalSnowKn += pfKpa * cs * horizRingArea;
      }
      const effectivePlanSnowKpa = totalSnowKn / (Math.PI * R * R);
      const deadKpa = 0.42;
      const designApexLoadKpa = 1.2 * deadKpa + 1.6 * pfKpa;
      const meridForceKnM = (designApexLoadKpa * R) / 2;
      const maxStrutLenM = (1.12 * R) / freq;
      const tribWidthM = maxStrutLenM * 0.866;
      const axialDemandKn = meridForceKnM * tribWidthM * 1.18;
      const od = v.strutOdMm / 1000, id = Math.max(0.004, od - 2 * (v.strutWallMm / 1000));
      const areaM2 = (Math.PI / 4) * (od * od - id * id);
      const inertM4 = (Math.PI / 64) * (Math.pow(od, 4) - Math.pow(id, 4));
      const rGyrM = Math.sqrt(inertM4 / areaM2);
      const klM = 0.85 * maxStrutLenM;
      const slenderness = klM / rGyrM;
      const E = v.eModulusGpa * 1e3;
      const fy = v.yieldMpa;
      const feMpa = (Math.PI * Math.PI * E) / (slenderness * slenderness);
      const limitSlender = 4.71 * Math.sqrt(E / fy);
      const fcrMpa = slenderness <= limitSlender ? Math.pow(0.658, fy / feMpa) * fy : 0.877 * feMpa;
      const capKn = 0.9 * fcrMpa * areaM2 * 1000;
      const utilPct = (axialDemandKn / capKn) * 100;
      return { effectivePlanSnowKpa, totalSnowKn, meridForceKnM, maxStrutLenM, axialDemandKn, slenderness, feMpa, fcrMpa, capKn, utilPct, safetyFactor: capKn / axialDemandKn };
    };
    const b0 = calcBuckle(v.radiusM, v.freqV);
    const bR = calcBuckle(v.radiusM + 0.5, v.freqV);
    const dUtilPerM = (bR.utilPct - b0.utilPct) / 0.5;
    return {
      effectivePlanSnowKpa: r(b0.effectivePlanSnowKpa, 3),
      totalRoofSnowLoadKn: r(b0.totalSnowKn, 2),
      apexMembraneThrustKnM: r(b0.meridForceKnM, 3),
      governingStrutLenM: r(b0.maxStrutLenM, 4),
      axialStrutDemandKn: r(b0.axialDemandKn, 2),
      slendernessKlOverR: r(b0.slenderness, 2),
      eulerElasticStressMpa: r(b0.feMpa, 2),
      aiscCriticalStressMpa: r(b0.fcrMpa, 2),
      designCompressionCapKn: r(b0.capKn, 2),
      bucklingUtilizationPct: r(b0.utilPct, 2),
      bucklingSafetyFactor: r(b0.safetyFactor, 3),
      dUtilPctPerRadiusM: r(dUtilPerM, 3),
      domainVerified: b0.capKn > 0 && b0.fcrMpa <= v.yieldMpa && b0.slenderness > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
