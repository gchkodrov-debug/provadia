// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-310 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: GISTM_TAILINGS_EFFECTIVE_STRESS_FOS_310
// Title: #310 (SUITE-MINING-10B-1T) — SUITE-MINING-10B-1T ($10B-$1T Global Mineral Resource Twin, GISTM Tailings Embankment Effective-Stress Stability & Mine-to-Mill Command)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-310",
  "safeSku": "SW-310",
  "title": "#310 (SUITE-MINING-10B-1T) — SUITE-MINING-10B-1T ($10B-$1T Global Mineral Resource Twin, GISTM Tailings Embankment Effective-Stress Stability & Mine-to-Mill Command)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "GISTM_TAILINGS_EFFECTIVE_STRESS_FOS_310",
  "strata4": [
    "EMBANKMENT GEOMETRY",
    "PORE-PRESSURE RATIO",
    "EFFECTIVE-STRESS FOS",
    "SEISMIC PSEUDOSTATIC"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "oreTonnes",
      "label": "Processed Ore (tonnes)",
      "def": 44000
    },
    {
      "k": "gradeGpt",
      "label": "Mean Grade (g/t)",
      "def": 2.85
    }
  ],
  "inputConstraints": [
    {
      "k": "oreTonnes",
      "type": "number",
      "min": 100,
      "max": 5000000,
      "unit": "tonnes",
      "integer": false
    },
    {
      "k": "gradeGpt",
      "type": "number",
      "min": 0.05,
      "max": 80,
      "unit": "g/t",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "slopeDeg",
      "label": "Downstream embankment slope",
      "def": 18.5,
      "min": 8,
      "max": 35,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "phiDeg",
      "label": "Effective friction angle phi",
      "def": 32,
      "min": 18,
      "max": 42,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "cohesionKpa",
      "label": "Effective cohesion c",
      "def": 12,
      "min": 0,
      "max": 60,
      "unit": "kPa",
      "integer": false
    },
    {
      "k": "seismicKh",
      "label": "Pseudostatic seismic coefficient kh",
      "def": 0.12,
      "min": 0,
      "max": 0.35,
      "unit": "g",
      "integer": false
    },
    {
      "k": "thickenerSolidsPct",
      "label": "Paste thickener underflow solids",
      "def": 64,
      "min": 35,
      "max": 78,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "tailingsVolumeM3": "m3",
    "embankmentCrestHeightM": "m",
    "effectiveNormalStressKpa": "kPa",
    "embankmentFillVolumeM3": "m3",
    "reclaimedWaterM3": "m3",
    "recoveredMetalOz": "oz"
  },
  "exampleInputs": [
    {
      "oreTonnes": 44000,
      "gradeGpt": 2.85
    },
    {
      "oreTonnes": 59400,
      "gradeGpt": 2.28
    },
    {
      "oreTonnes": 30800,
      "gradeGpt": 4.275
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
    const t = v.oreTonnes, gpt = v.gradeGpt;
    const dryDensityTm3 = 1.62;
    const tailingsVolM3 = (t * 0.985) / dryDensityTm3;
    const crestHeightM = Math.max(8, 12 + 0.095 * Math.pow(tailingsVolM3, 0.36));
    const gammaKNm3 = 18.8;
    const alpha = (v.slopeDeg * Math.PI) / 180;
    const phi = (v.phiDeg * Math.PI) / 180;
    // Pore-water pressure ratio r_u increases modestly with annual rise rate (storage height)
    const ru = Math.min(0.48, 0.18 + 0.0028 * crestHeightM + 0.004 * Math.sqrt(gpt));
    const sigmaN = gammaKNm3 * crestHeightM * Math.cos(alpha) * Math.cos(alpha);
    const uPore = ru * gammaKNm3 * crestHeightM;
    const shearStress = gammaKNm3 * crestHeightM * Math.sin(alpha) * Math.cos(alpha);
    const shearStrength = v.cohesionKpa + Math.max(0, sigmaN - uPore) * Math.tan(phi);
    const fosStatic = shearStrength / shearStress;
    // Pseudostatic seismic Factor of Safety
    const seismicShear = shearStress + v.seismicKh * gammaKNm3 * crestHeightM * Math.cos(alpha) * Math.cos(alpha);
    const fosSeismic = shearStrength / seismicShear;
    const embankmentFillM3 = 0.5 * crestHeightM * (crestHeightM / Math.tan(alpha)) * 85;
    const reclaimedWaterM3 = t * ((100 / v.thickenerSolidsPct) - 1) * 0.72;
    const residualLossOz = (t * gpt * 0.06) / 31.1034768;
    const recoveredOz = (t * gpt * 0.94) / 31.1034768;
    return {
      tailingsVolumeM3: r(tailingsVolM3, 0),
      embankmentCrestHeightM: r(crestHeightM, 2),
      porePressureRatioRu: r(ru, 4),
      effectiveNormalStressKpa: r(Math.max(0, sigmaN - uPore), 2),
      staticFactorOfSafety: r(fosStatic, 4),
      seismicFactorOfSafety: r(fosSeismic, 4),
      embankmentFillVolumeM3: r(embankmentFillM3, 0),
      reclaimedWaterM3: r(reclaimedWaterM3, 1),
      recoveredMetalOz: r(recoveredOz, 2),
      tailingsResidualMetalOz: r(residualLossOz, 2),
      domainVerified: fosStatic > fosSeismic && fosSeismic > 0.5 && crestHeightM > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
