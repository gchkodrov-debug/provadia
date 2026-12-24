// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-570 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: BOM_MASS_EMBODIED_CARBON_570
// Title: Software #570 — PROVADIA OneJobKitsDeterministic BOM Exploder v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-570",
  "safeSku": "OJK-INST-570",
  "title": "Software #570 — PROVADIA OneJobKitsDeterministic BOM Exploder v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 129,
  "domainAlgorithm": "BOM_MASS_EMBODIED_CARBON_570",
  "strata4": [
    "BUY-TO-FLY MASS",
    "VIRGIN VS RECYCLED",
    "FREIGHT TONNE-KM",
    "OJK-570 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "assemblies",
      "label": "Top-Level Assemblies",
      "def": 55
    },
    {
      "k": "depthLevels",
      "label": "BOM Tree Depth",
      "def": 4
    }
  ],
  "inputConstraints": [
    {
      "k": "assemblies",
      "type": "number",
      "min": 1,
      "max": 10000,
      "unit": "assemblies built",
      "integer": true
    },
    {
      "k": "depthLevels",
      "type": "number",
      "min": 1,
      "max": 8,
      "unit": "BOM levels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "unitFinishedMassKg",
      "label": "Base leaf finished mass",
      "def": 2.8,
      "min": 0.05,
      "max": 500,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "recycledContentPct",
      "label": "Recycled feedstock fraction",
      "def": 32,
      "min": 0,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "virginFactorKgCo2Kg",
      "label": "Virgin emission factor",
      "def": 6.8,
      "min": 0.5,
      "max": 40,
      "unit": "kgCO2e/kg",
      "integer": false
    },
    {
      "k": "transportKm",
      "label": "Mean inbound logistics distance",
      "def": 680,
      "min": 20,
      "max": 15000,
      "unit": "km",
      "integer": false
    },
    {
      "k": "carbonPriceUsdT",
      "label": "Shadow carbon price",
      "def": 85,
      "min": 0,
      "max": 400,
      "unit": "USD/tCO2e",
      "integer": false
    }
  ],
  "outputUnits": {
    "finishedMassKg": "kg",
    "netEmbodiedCo2eKg": "kgCO2e",
    "shadowCarbonCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "assemblies": 55,
      "depthLevels": 4
    },
    {
      "assemblies": 74,
      "depthLevels": 3
    },
    {
      "assemblies": 39,
      "depthLevels": 6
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
    const calcCarbon = (qty, depth) => {
      let finKg = 0, rawKg = 0, freightTkm = 0;
      let lvQty = qty;
      for (let lv = 1; lv <= depth; lv++) {
        lvQty *= 2.4;
        const partKg = v.unitFinishedMassKg * Math.pow(0.54, lv - 1);
        const buyToFlyLv = 1.12 + 0.08 * lv;
        const mFin = lvQty * partKg;
        const mRaw = mFin * buyToFlyLv;
        finKg += mFin;
        rawKg += mRaw;
        freightTkm += (mRaw / 1000) * (v.transportKm * (0.7 + 0.15 * lv));
      }
      const scrapKg = rawKg - finKg;
      const rFrac = v.recycledContentPct / 100;
      const virginCo2 = rawKg * (1 - rFrac) * v.virginFactorKgCo2Kg;
      const recycledCo2 = rawKg * rFrac * v.virginFactorKgCo2Kg * 0.24;
      const creditCo2 = scrapKg * v.virginFactorKgCo2Kg * 0.55;
      const freightCo2 = freightTkm * 0.096;
      const netCo2 = Math.max(0, virginCo2 + recycledCo2 + freightCo2 - creditCo2);
      return { finKg, rawKg, scrapKg, virginCo2, recycledCo2, creditCo2, freightCo2, netCo2 };
    };
    const e = calcCarbon(v.assemblies, v.depthLevels);
    const eDep = v.depthLevels < 8 ? calcCarbon(v.assemblies, v.depthLevels + 1).netCo2 - e.netCo2 : e.netCo2 - calcCarbon(v.assemblies, v.depthLevels - 1).netCo2;
    const eAsm = calcCarbon(v.assemblies + 1, v.depthLevels).netCo2 - e.netCo2;
    return {
      finishedMassKg: r(e.finKg, 2),
      rawPurchasedMassKg: r(e.rawKg, 2),
      machiningScrapMassKg: r(e.scrapKg, 2),
      buyToFlyMassRatio: r(e.rawKg / e.finKg, 4),
      virginEmbodiedCo2eKg: r(e.virginCo2, 2),
      scrapRecyclingCreditCo2eKg: r(e.creditCo2, 2),
      inboundFreightCo2eKg: r(e.freightCo2, 2),
      netEmbodiedCo2eKg: r(e.netCo2, 2),
      specificCarbonIntensityKgPerKg: r(e.netCo2 / e.finKg, 4),
      shadowCarbonCostUsd: r((e.netCo2 / 1000) * v.carbonPriceUsdT, 2),
      co2eSensKgPerDepthLevel: r(eDep, 2),
      co2eSensKgPerAssembly: r(eAsm, 3),
      domainVerified: e.rawKg >= e.finKg && e.netCo2 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
