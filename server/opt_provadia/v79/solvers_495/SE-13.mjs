// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-13 | Lane: LANE_21_CYBER_MERKLE | Algorithm: FINOPS_CLOUD_UNIT_ECONOMICS_RI_NPV
// Title: SE-13 — Sovereign Enterprise Operations Blade #13
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-13",
  "safeSku": "SE-13",
  "title": "SE-13 — Sovereign Enterprise Operations Blade #13",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "FINOPS_CLOUD_UNIT_ECONOMICS_RI_NPV",
  "strata4": [
    "COMPUTE/EGRESS SPLIT",
    "UNIT COST PER 1M REQ",
    "RI/SPOT BLEND SAVINGS",
    "36-MO DCF NPV"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "monthlyInfraUsd",
      "label": "Monthly Compute Cost (USD)",
      "def": 3200
    },
    {
      "k": "requestsMillions",
      "label": "Requests (Millions)",
      "def": 480
    }
  ],
  "inputConstraints": [
    {
      "k": "monthlyInfraUsd",
      "type": "number",
      "min": 1,
      "max": 1000000000,
      "unit": "USD/mo",
      "integer": false
    },
    {
      "k": "requestsMillions",
      "type": "number",
      "min": 0.01,
      "max": 10000000,
      "unit": "M req/mo",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "egressSharePct",
      "label": "Network egress cost share",
      "def": 18,
      "min": 0,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "storageSharePct",
      "label": "Storage cost share",
      "def": 14,
      "min": 0,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "ri1YrDiscountPct",
      "label": "1-yr reserved discount",
      "def": 28,
      "min": 5,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "ri3YrDiscountPct",
      "label": "3-yr reserved discount",
      "def": 46,
      "min": 10,
      "max": 75,
      "unit": "%",
      "integer": false
    },
    {
      "k": "spotCoveragePct",
      "label": "Stateless compute spot share",
      "def": 22,
      "min": 0,
      "max": 90,
      "unit": "%",
      "integer": false
    },
    {
      "k": "spotDiscountPct",
      "label": "Spot instance discount",
      "def": 62,
      "min": 10,
      "max": 85,
      "unit": "%",
      "integer": false
    },
    {
      "k": "avgResponseKb",
      "label": "Mean egress payload per request",
      "def": 12,
      "min": 0.1,
      "max": 5000,
      "unit": "KB",
      "integer": false
    },
    {
      "k": "discountRatePct",
      "label": "Treasury DCF discount rate",
      "def": 8.5,
      "min": 1,
      "max": 25,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "costPer1MReqUsd": "USD/1M",
    "hybridSpotRiAnnualSavingsUsd": "USD/yr",
    "npv36MoHybridSavingsUsd": "USD"
  },
  "exampleInputs": [
    {
      "monthlyInfraUsd": 3200,
      "requestsMillions": 480
    },
    {
      "monthlyInfraUsd": 4320,
      "requestsMillions": 384
    },
    {
      "monthlyInfraUsd": 2240,
      "requestsMillions": 720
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
    const infra = v.monthlyInfraUsd, reqM = v.requestsMillions;
    const egressUsd = infra * (v.egressSharePct / 100);
    const storageUsd = infra * (v.storageSharePct / 100);
    const computeUsd = Math.max(0, infra - egressUsd - storageUsd);
    
    const costPer1MReqUsd = infra / reqM;
    const computePer1MReqUsd = computeUsd / reqM;
    const avgRps = (reqM * 1e6) / (30 * 86400);
    const egressGbMo = (reqM * 1e6 * v.avgResponseKb) / (1024 * 1024);
    const effectiveEgressUsdPerGb = egressUsd / Math.max(1e-4, egressGbMo);
    
    const annualOnDemandUsd = infra * 12;
    const ri1YrSaveAnnualUsd = computeUsd * 12 * (v.ri1YrDiscountPct / 100);
    const ri3YrSaveAnnualUsd = computeUsd * 12 * (v.ri3YrDiscountPct / 100);
    const spotFrac = v.spotCoveragePct / 100;
    const hybridMonthlySaveUsd = computeUsd * (spotFrac * (v.spotDiscountPct / 100) + (1 - spotFrac) * (v.ri3YrDiscountPct / 100));
    const hybridAnnualSaveUsd = hybridMonthlySaveUsd * 12;
    const hybridUnitCostPer1MUsd = (infra - hybridMonthlySaveUsd) / reqM;
    
    const rMon = v.discountRatePct / 100 / 12;
    const pvFactor36 = (1 - Math.pow(1 + rMon, -36)) / rMon;
    const npv3YrHybridUsd = hybridMonthlySaveUsd * pvFactor36;
    const dUnitCostPer10PctTraffic = (infra / (reqM * 1.1)) - costPer1MReqUsd;
    
    return {
      monthlyComputeUsd: r(computeUsd, 2),
      monthlyEgressUsd: r(egressUsd, 2),
      monthlyStorageUsd: r(storageUsd, 2),
      averageRps: r(avgRps, 2),
      costPer1MReqUsd: r(costPer1MReqUsd, 4),
      computeCostPer1MReqUsd: r(computePer1MReqUsd, 4),
      monthlyEgressGb: r(egressGbMo, 1),
      egressUsdPerGb: r(effectiveEgressUsdPerGb, 4),
      annualOnDemandUsd: r(annualOnDemandUsd, 2),
      ri1YrAnnualSavingsUsd: r(ri1YrSaveAnnualUsd, 2),
      ri3YrAnnualSavingsUsd: r(ri3YrSaveAnnualUsd, 2),
      hybridSpotRiAnnualSavingsUsd: r(hybridAnnualSaveUsd, 2),
      hybridCostPer1MReqUsd: r(hybridUnitCostPer1MUsd, 4),
      npv36MoHybridSavingsUsd: r(npv3YrHybridUsd, 2),
      dUnitCostPer10PctTrafficUsd: r(dUnitCostPer10PctTraffic, 5),
      domainVerified: costPer1MReqUsd > 0 && hybridAnnualSaveUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
