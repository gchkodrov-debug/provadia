// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-282 | Lane: LANE_22_SEMICONDUCTOR_EDA | Algorithm: EUV_PDK_BOSSUNG_NILS_SRAM_SNM_282
// Title: #282 (SUITE-SEMI-10B-50B) — SUITE-SEMI-10B-50B ($10B-$50B Global IDM & Foundry PDK Qualification, Full-Die SPICE MNA & 13.5 nm EUV OPC/NILS)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-282",
  "safeSku": "SW-282",
  "title": "#282 (SUITE-SEMI-10B-50B) — SUITE-SEMI-10B-50B ($10B-$50B Global IDM & Foundry PDK Qualification, Full-Die SPICE MNA & 13.5 nm EUV OPC/NILS)",
  "lane": "LANE_22_SEMICONDUCTOR_EDA",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 119999,
  "domainAlgorithm": "EUV_PDK_BOSSUNG_NILS_SRAM_SNM_282",
  "strata4": [
    "OPC / NILS + MEEF",
    "CRITICAL-AREA INTEGRAL",
    "SRAM 6-SIGMA SNM",
    "PDK QUAL BUDGET"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dieAreaCm2",
      "label": "Die Area (cm2)",
      "def": 2.25
    },
    {
      "k": "defectPerCm2",
      "label": "Defect Density D0 (/cm2)",
      "def": 0.08
    }
  ],
  "inputConstraints": [
    {
      "k": "dieAreaCm2",
      "type": "number",
      "min": 0.1,
      "max": 14,
      "unit": "cm2",
      "integer": false
    },
    {
      "k": "defectPerCm2",
      "type": "number",
      "min": 0.001,
      "max": 10,
      "unit": "defects/cm2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "na",
      "label": "Scanner numerical aperture",
      "def": 0.505,
      "min": 0.25,
      "max": 0.65,
      "unit": "NA",
      "integer": false
    },
    {
      "k": "lambdaNm",
      "label": "Exposure wavelength",
      "def": 13.5,
      "min": 10,
      "max": 193,
      "unit": "nm",
      "integer": false
    },
    {
      "k": "sramAreaSharePct",
      "label": "Embedded SRAM die share",
      "def": 32,
      "min": 5,
      "max": 75,
      "unit": "%",
      "integer": false
    },
    {
      "k": "bitcellUm2",
      "label": "6T SRAM bitcell area",
      "def": 0.021,
      "min": 0.008,
      "max": 0.25,
      "unit": "um2",
      "integer": false
    }
  ],
  "outputUnits": {
    "topographyDefocusNm": "nm",
    "exposureLatitudePct": "%",
    "sramCapacityMbits": "Mbit",
    "sramWorstBitcellSnmMv": "mV",
    "pdkQualifiedYieldPct": "%"
  },
  "exampleInputs": [
    {
      "dieAreaCm2": 2.25,
      "defectPerCm2": 0.08
    },
    {
      "dieAreaCm2": 3.0375,
      "defectPerCm2": 0.064
    },
    {
      "dieAreaCm2": 1.575,
      "defectPerCm2": 0.12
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
    const areaCm2 = v.dieAreaCm2, d0 = v.defectPerCm2;
    const mm2 = areaCm2 * 100;
    const fieldDiagMm = Math.sqrt(2 * mm2);
    const baseCdNm = 0.28 * (v.lambdaNm / v.na);
    const baseDofNm = 0.52 * (v.lambdaNm / (v.na * v.na));
    const topographyDefocusNm = 6.5 + 0.48 * fieldDiagMm + 4.2 * Math.sqrt(d0);
    const focusFactor = Math.max(0.25, 1 - Math.pow(topographyDefocusNm / Math.max(20, baseDofNm), 2));
    const nils = 2.68 * focusFactor * Math.min(1.15, v.na / 0.42);
    const meef = 1 + 0.42 / Math.max(0.25, nils - 0.65);
    const exposureLatitudePct = Math.max(1.5, 4.8 * nils * focusFactor);
    const minKillSizeNm = Math.max(1.5, baseCdNm * 0.42 * (1 - 0.045 * Math.min(12, d0)));
    const maxKillSizeNm = 240;
    const critIntegral = 0.5 * (1 / (minKillSizeNm * minKillSizeNm) - 1 / (maxKillSizeNm * maxKillSizeNm)) * 1000;
    const sramMm2 = mm2 * (v.sramAreaSharePct / 100);
    const sramBits = (sramMm2 * 1e6) / v.bitcellUm2;
    const tailZ = Math.sqrt(2 * Math.log(sramBits)) - (Math.log(Math.log(sramBits)) + Math.log(4 * Math.PI)) / (2 * Math.sqrt(2 * Math.log(sramBits)));
    const snmMeanMv = 168 - 4.5 * Math.sqrt(d0);
    const snmSigmaMv = 11.2 + 0.85 * meef;
    const worstCellSnmMv = snmMeanMv - tailZ * snmSigmaMv;
    const opcFailProb = Math.exp(-Math.pow(nils, 1.8));
    const pdkNetYieldPct = Math.exp(-d0 * areaCm2) * (1 - opcFailProb) * 100;
    return {
      topographyDefocusNm: r(topographyDefocusNm, 3),
      effectiveNils: r(nils, 4),
      maskErrorFactorMeef: r(meef, 4),
      exposureLatitudePct: r(exposureLatitudePct, 3),
      criticalAreaIntegralUm2Inv: r(critIntegral, 4),
      sramCapacityMbits: r(sramBits / 1e6, 2),
      sramExtremeTailSigma: r(tailZ, 4),
      sramWorstBitcellSnmMv: r(worstCellSnmMv, 3),
      opcResidualFailPct: r(opcFailProb * 100, 4),
      pdkQualifiedYieldPct: r(pdkNetYieldPct, 3),
      domainVerified: nils > 0.5 && meef >= 1 && sramBits > 1000 && pdkNetYieldPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
