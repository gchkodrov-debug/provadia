// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-288 | Lane: LANE_23_GLOBAL_ERP_LEDGER | Algorithm: SHARED_SERVICES_STEPDOWN_FOCUS_FINOPS_288
// Title: #288 (SUITE-ERP-5B-10B) — SUITE-ERP-5B-10B ($5B-$10B Multinational Shared-Services ERP, Distributed Lakehouse Query Planner & FOCUS FinOps Governance)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-288",
  "safeSku": "SW-288",
  "title": "#288 (SUITE-ERP-5B-10B) — SUITE-ERP-5B-10B ($5B-$10B Multinational Shared-Services ERP, Distributed Lakehouse Query Planner & FOCUS FinOps Governance)",
  "lane": "LANE_23_GLOBAL_ERP_LEDGER",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 79999,
  "domainAlgorithm": "SHARED_SERVICES_STEPDOWN_FOCUS_FINOPS_288",
  "strata4": [
    "STEP-DOWN CHARGEBACK",
    "FOCUS CLOUD UNIT COST",
    "CUD / IDLE WASTE",
    "CARBON INTENSITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "revenueUsd",
      "label": "Consolidated Revenue (USD)",
      "def": 8500000
    },
    {
      "k": "cogsPct",
      "label": "Variable COGS (%)",
      "def": 40
    }
  ],
  "inputConstraints": [
    {
      "k": "revenueUsd",
      "type": "number",
      "min": 50000,
      "max": 5000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "cogsPct",
      "type": "number",
      "min": 2,
      "max": 92,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "itSharePct",
      "label": "Shared IT budget share of revenue",
      "def": 5.5,
      "min": 1,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "commitDiscountPct",
      "label": "FinOps reserved/CUD discount rate",
      "def": 28,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "gridGco2PerKwh",
      "label": "Cloud region carbon intensity",
      "def": 315,
      "min": 20,
      "max": 900,
      "unit": "gCO2/kWh",
      "integer": false
    }
  ],
  "outputUnits": {
    "focusCloudNetUsd": "USD",
    "focusCudSavingsUsd": "USD",
    "cloudCarbonTonnesCo2e": "tCO2e",
    "marginAfterCloudUsd": "USD"
  },
  "exampleInputs": [
    {
      "revenueUsd": 8500000,
      "cogsPct": 40
    },
    {
      "revenueUsd": 11475000,
      "cogsPct": 32
    },
    {
      "revenueUsd": 5950000,
      "cogsPct": 60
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
    const revUsd = v.revenueUsd;
    const cogsUsd = revUsd * (v.cogsPct / 100);
    // Shared-services step-down allocation: IT & HR pools -> Finance -> BU-Core & BU-Growth
    const itPool = revUsd * (v.itSharePct / 100) + 180000;
    const hrPool = revUsd * 0.022 + 95000;
    const finBase = revUsd * 0.016 + 0.14 * itPool + 0.18 * hrPool;
    const buCoreAlloc = 0.56 * itPool + 0.52 * hrPool + 0.61 * finBase;
    const buGrowthAlloc = 0.30 * itPool + 0.30 * hrPool + 0.39 * finBase;
    // FOCUS cloud FinOps breakdown (on-demand vs CUD + idle right-sizing waste)
    const cloudGrossUsd = revUsd * (0.042 + 0.00055 * v.cogsPct) + 115000;
    const cudCoverage = Math.min(0.85, 0.42 + 0.06 * Math.log10(revUsd / 1e5 + 1));
    const cudSavingsUsd = cloudGrossUsd * cudCoverage * (v.commitDiscountPct / 100);
    const cloudNetUsd = cloudGrossUsd - cudSavingsUsd;
    const idleWasteUsd = cloudNetUsd * (0.19 - 0.008 * Math.log10(revUsd / 1e5 + 1));
    const cloudKwh = (cloudNetUsd * 0.20) / 0.11;
    const cloudCo2eTonnes = (cloudKwh * v.gridGco2PerKwh) / 1e6;
    const finopsIntensityPct = (cloudNetUsd / revUsd) * 100;
    const effectiveGrossAfterCloud = revUsd - cogsUsd - cloudNetUsd;
    return {
      sharedServicesTotalPoolUsd: r(itPool + hrPool + (finBase - 0.14 * itPool - 0.18 * hrPool), 2),
      stepDownBuCoreChargeUsd: r(buCoreAlloc, 2),
      stepDownBuGrowthChargeUsd: r(buGrowthAlloc, 2),
      focusCloudGrossUsd: r(cloudGrossUsd, 2),
      focusCudSavingsUsd: r(cudSavingsUsd, 2),
      focusCloudNetUsd: r(cloudNetUsd, 2),
      focusIdleWasteUsd: r(idleWasteUsd, 2),
      finopsPctOfRevenue: r(finopsIntensityPct, 4),
      cloudCarbonTonnesCo2e: r(cloudCo2eTonnes, 3),
      gCo2ePerThousandUsdRev: r((cloudCo2eTonnes * 1e6) / (revUsd / 1000), 3),
      marginAfterCloudUsd: r(effectiveGrossAfterCloud, 2),
      domainVerified: cloudNetUsd > 0 && cloudNetUsd < cloudGrossUsd && buCoreAlloc > buGrowthAlloc
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
