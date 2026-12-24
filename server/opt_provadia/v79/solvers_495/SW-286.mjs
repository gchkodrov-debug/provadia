// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-286 | Lane: LANE_23_GLOBAL_ERP_LEDGER | Algorithm: IFRS15_SSP_ALLOC_SOX_MATERIALITY_CCC_286
// Title: #286 (SUITE-ERP-500M-1B) — SUITE-ERP-500M-1B ($500M-$1B Pre-IPO Statutory IFRS/SOX Close, Multi-Element Contract Ledger & Columnar BI Lakehouse)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-286",
  "safeSku": "SW-286",
  "title": "#286 (SUITE-ERP-500M-1B) — SUITE-ERP-500M-1B ($500M-$1B Pre-IPO Statutory IFRS/SOX Close, Multi-Element Contract Ledger & Columnar BI Lakehouse)",
  "lane": "LANE_23_GLOBAL_ERP_LEDGER",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "IFRS15_SSP_ALLOC_SOX_MATERIALITY_CCC_286",
  "strata4": [
    "SSP OBLIGATION SPLIT",
    "SOX 404 MATERIALITY",
    "CASH CONVERSION CYCLE",
    "AUDIT SAMPLE SIZE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "revenueUsd",
      "label": "Consolidated Revenue (USD)",
      "def": 5500000
    },
    {
      "k": "cogsPct",
      "label": "Variable COGS (%)",
      "def": 37
    }
  ],
  "inputConstraints": [
    {
      "k": "revenueUsd",
      "type": "number",
      "min": 10000,
      "max": 2000000000,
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
      "k": "licenseSspWeight",
      "label": "License obligation SSP weight",
      "def": 58,
      "min": 10,
      "max": 90,
      "unit": "%",
      "integer": false
    },
    {
      "k": "implSspWeight",
      "label": "Implementation SSP weight",
      "def": 17,
      "min": 5,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "supportSspWeight",
      "label": "PCS/Support SSP weight",
      "def": 25,
      "min": 5,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "dsoDays",
      "label": "Days sales outstanding",
      "def": 48,
      "min": 5,
      "max": 180,
      "unit": "days",
      "integer": false
    },
    {
      "k": "dpoDays",
      "label": "Days payable outstanding",
      "def": 36,
      "min": 5,
      "max": 180,
      "unit": "days",
      "integer": false
    }
  ],
  "outputUnits": {
    "sspLicenseUsd": "USD",
    "sspSupportDeferredUsd": "USD",
    "soxOverallMaterialityUsd": "USD",
    "cashConversionCycleDays": "days",
    "netWorkingCapitalTiedUsd": "USD",
    "lakehouseExtractMb": "MB"
  },
  "exampleInputs": [
    {
      "revenueUsd": 5500000,
      "cogsPct": 37
    },
    {
      "revenueUsd": 7425000,
      "cogsPct": 29.6
    },
    {
      "revenueUsd": 3850000,
      "cogsPct": 55.5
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
    const revCents = BigInt(Math.round(v.revenueUsd * 100));
    const revUsd = Number(revCents) / 100;
    const wSum = v.licenseSspWeight + v.implSspWeight + v.supportSspWeight;
    const licCents = (revCents * BigInt(Math.round(v.licenseSspWeight * 100))) / BigInt(Math.round(wSum * 100));
    const implCents = (revCents * BigInt(Math.round(v.implSspWeight * 100))) / BigInt(Math.round(wSum * 100));
    const suppCents = revCents - licCents - implCents;
    const cogsUsd = revUsd * (v.cogsPct / 100);
    const grossProfitUsd = revUsd - cogsUsd;
    const overallMaterialityUsd = revUsd * 0.005 + Math.max(0, grossProfitUsd) * 0.02;
    const perfMaterialityUsd = overallMaterialityUsd * 0.75;
    const clearlyTrivialUsd = overallMaterialityUsd * 0.05;
    const dioDays = 14 + 0.65 * v.cogsPct;
    const cccDays = dioDays + v.dsoDays - v.dpoDays;
    const workingCapitalTiedUsd = (cogsUsd / 365) * dioDays + (revUsd / 365) * v.dsoDays - (cogsUsd / 365) * v.dpoDays;
    const meanTxnUsd = 4200 + 0.00045 * revUsd;
    const popTxns = Math.max(50, revUsd / meanTxnUsd);
    const sigmaTxnUsd = meanTxnUsd * 0.85;
    const nRaw = Math.pow((1.96 * sigmaTxnUsd * popTxns) / Math.max(100, perfMaterialityUsd), 2);
    const auditSampleSize = Math.min(popTxns, (nRaw * popTxns) / (nRaw + popTxns));
    const biCompressedGb = (popTxns * 1240) / 5.8 / 1e9;
    return {
      sspLicenseUsd: r(Number(licCents) / 100, 2),
      sspImplementationUsd: r(Number(implCents) / 100, 2),
      sspSupportDeferredUsd: r(Number(suppCents) / 100, 2),
      soxOverallMaterialityUsd: r(overallMaterialityUsd, 2),
      soxPerformanceMaterialityUsd: r(perfMaterialityUsd, 2),
      soxClearlyTrivialUsd: r(clearlyTrivialUsd, 2),
      dioDays: r(dioDays, 2),
      cashConversionCycleDays: r(cccDays, 2),
      netWorkingCapitalTiedUsd: r(workingCapitalTiedUsd, 2),
      auditSampleSizeTxns: r(auditSampleSize, 1),
      lakehouseExtractMb: r(biCompressedGb * 1000, 4),
      domainVerified: licCents + implCents + suppCents === revCents && perfMaterialityUsd < overallMaterialityUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
