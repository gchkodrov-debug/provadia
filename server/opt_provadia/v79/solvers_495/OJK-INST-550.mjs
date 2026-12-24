// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-550 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: BOM_COST_ROLLUP_VARIANCE_550
// Title: Software #550 — PROVADIA OneJobKitsDeterministic BOM Exploder v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-550",
  "safeSku": "OJK-INST-550",
  "title": "Software #550 — PROVADIA OneJobKitsDeterministic BOM Exploder v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "BOM_COST_ROLLUP_VARIANCE_550",
  "strata4": [
    "VOLUME TIER INTAKE",
    "BOTTOM-UP COST ROLLUP",
    "DISCOUNT & OVERHEAD",
    "OJK-550 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "assemblies",
      "label": "Top-Level Assemblies",
      "def": 35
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
      "unit": "batch build quantity",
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
      "k": "baseMaterialUsd",
      "label": "Tier-1 raw material unit cost",
      "def": 6.2,
      "min": 0.2,
      "max": 2000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "laborRateUsdH",
      "label": "Loaded shop labor rate",
      "def": 48,
      "min": 10,
      "max": 250,
      "unit": "USD/h",
      "integer": false
    },
    {
      "k": "overheadPct",
      "label": "Factory overhead absorption",
      "def": 32,
      "min": 0,
      "max": 150,
      "unit": "%",
      "integer": false
    },
    {
      "k": "branching",
      "label": "BOM fan-out factor",
      "def": 3,
      "min": 2,
      "max": 5,
      "unit": "parts/parent",
      "integer": false
    }
  ],
  "outputUnits": {
    "unitRolledCostUsd": "USD",
    "extendedBuildCostUsd": "USD",
    "totalLaborHours": "h",
    "effectiveDiscountPct": "%"
  },
  "exampleInputs": [
    {
      "assemblies": 35,
      "depthLevels": 4
    },
    {
      "assemblies": 47,
      "depthLevels": 3
    },
    {
      "assemblies": 25,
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
    const rollup = (batchQty, depth) => {
      let matTotal = 0, labTotal = 0, labHrs = 0, undiscountedMat = 0;
      const tierCosts = [];
      let levelQty = batchQty;
      for (let lv = 1; lv <= depth; lv++) {
        levelQty *= v.branching;
        const rawPerPart = v.baseMaterialUsd * Math.pow(0.68, lv - 1);
        const discountFactor = 1 / (1 + 0.018 * Math.sqrt(levelQty));
        const matLv = levelQty * rawPerPart * discountFactor;
        const hrsPerUnit = 0.035 * Math.pow(0.76, lv - 1);
        const hrsLv = levelQty * hrsPerUnit;
        const labLv = hrsLv * v.laborRateUsdH;
        undiscountedMat += levelQty * rawPerPart;
        matTotal += matLv;
        labTotal += labLv;
        labHrs += hrsLv;
        tierCosts.push(r(matLv + labLv, 2));
      }
      const ovhTotal = (matTotal + labTotal) * (v.overheadPct / 100);
      const grand = matTotal + labTotal + ovhTotal;
      return { matTotal, labTotal, ovhTotal, grand, labHrs, undiscountedMat, tierCosts };
    };
    const c = rollup(v.assemblies, v.depthLevels);
    const cAsm = rollup(v.assemblies + 1, v.depthLevels);
    const cDep = v.depthLevels < 8 ? rollup(v.assemblies, v.depthLevels + 1).grand - c.grand : c.grand - rollup(v.assemblies, v.depthLevels - 1).grand;
    const discSaved = c.undiscountedMat - c.matTotal;
    return {
      unitRolledCostUsd: r(c.grand / v.assemblies, 2),
      extendedBuildCostUsd: r(c.grand, 2),
      materialSpendUsd: r(c.matTotal, 2),
      laborSpendUsd: r(c.labTotal, 2),
      overheadAbsorbedUsd: r(c.ovhTotal, 2),
      totalLaborHours: r(c.labHrs, 2),
      volumeDiscountSavingsUsd: r(discSaved, 2),
      effectiveDiscountPct: r((discSaved / c.undiscountedMat) * 100, 3),
      materialSharePct: r((c.matTotal / c.grand) * 100, 2),
      costByLevelUsd: c.tierCosts,
      marginalUnitCostUsd: r(cAsm.grand - c.grand, 2),
      depthCostDeltaUsd: r(cDep, 2),
      domainVerified: c.grand > c.matTotal && discSaved >= 0 && c.labHrs > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
