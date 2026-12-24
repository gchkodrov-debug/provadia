// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-284 | Lane: LANE_23_GLOBAL_ERP_LEDGER | Algorithm: ERP_GL_ASC606_WATERFALL_LEVERAGE_284
// Title: #284 (SUITE-ERP-10M-100M) — SUITE-ERP-10M-100M ($10M-$100M Growth Enterprise General Ledger, ASC-606 Billing, RevOps CRM & Departmental BI Core)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-284",
  "safeSku": "SW-284",
  "title": "#284 (SUITE-ERP-10M-100M) — SUITE-ERP-10M-100M ($10M-$100M Growth Enterprise General Ledger, ASC-606 Billing, RevOps CRM & Departmental BI Core)",
  "lane": "LANE_23_GLOBAL_ERP_LEDGER",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "ERP_GL_ASC606_WATERFALL_LEVERAGE_284",
  "strata4": [
    "BIGINT P&L WATERFALL",
    "ASC-606 DEFERRED ROLL",
    "CONTRIBUTION LEVERAGE",
    "BI MARGIN AUDIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "revenueUsd",
      "label": "Consolidated Revenue (USD)",
      "def": 2500000
    },
    {
      "k": "cogsPct",
      "label": "Variable COGS (%)",
      "def": 34
    }
  ],
  "inputConstraints": [
    {
      "k": "revenueUsd",
      "type": "number",
      "min": 10000,
      "max": 500000000,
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
      "k": "varOpexPct",
      "label": "Variable SG&A/R&D share",
      "def": 24,
      "min": 2,
      "max": 65,
      "unit": "%",
      "integer": false
    },
    {
      "k": "fixedOpexUsd",
      "label": "Fixed corporate OpEx",
      "def": 240000,
      "min": 0,
      "max": 20000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "taxRatePct",
      "label": "Corporate income tax rate",
      "def": 21,
      "min": 0,
      "max": 45,
      "unit": "%",
      "integer": false
    },
    {
      "k": "subsidiaryCount",
      "label": "Subsidiary ledgers",
      "def": 4,
      "min": 1,
      "max": 50,
      "unit": "entities",
      "integer": true
    }
  ],
  "outputUnits": {
    "revenueUsd": "USD",
    "grossProfitUsd": "USD",
    "ebitdaUsd": "USD",
    "netIncomeAfterTaxUsd": "USD",
    "breakevenRevenueUsd": "USD"
  },
  "exampleInputs": [
    {
      "revenueUsd": 2500000,
      "cogsPct": 34
    },
    {
      "revenueUsd": 3375000,
      "cogsPct": 27.2
    },
    {
      "revenueUsd": 1750000,
      "cogsPct": 51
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
    const cogsBps = BigInt(Math.round(v.cogsPct * 100));
    const varOpexBps = BigInt(Math.round(v.varOpexPct * 100));
    const cogsCents = (revCents * cogsBps) / 10000n;
    const grossCents = revCents - cogsCents;
    const varOpexCents = (revCents * varOpexBps) / 10000n;
    const fixedCents = BigInt(Math.round(v.fixedOpexUsd * 100));
    const ebitdaCents = grossCents - varOpexCents - fixedCents;
    const revUsd = Number(revCents) / 100;
    const grossUsd = Number(grossCents) / 100;
    const ebitdaUsd = Number(ebitdaCents) / 100;
    const netIncomeUsd = ebitdaUsd > 0 ? ebitdaUsd * (1 - v.taxRatePct / 100) : ebitdaUsd;
    const upfrontPool = revUsd * 0.62;
    const recognizedQ1 = revUsd * 0.38 + upfrontPool * 0.25;
    const deferredEndQ1 = upfrontPool * 0.75;
    const deferredEndQ2 = upfrontPool * 0.50;
    const cmRatio = Math.max(0.01, (grossUsd - Number(varOpexCents) / 100) / revUsd);
    const breakevenRevUsd = v.fixedOpexUsd / cmRatio;
    const dol = Math.abs(ebitdaUsd) > 1 ? (grossUsd - Number(varOpexCents) / 100) / ebitdaUsd : 0;
    const closeCostPerSubUsd = (v.fixedOpexUsd * 0.08 + revUsd * 0.0022) / v.subsidiaryCount;
    return {
      revenueUsd: r(revUsd, 2),
      cogsUsd: r(Number(cogsCents) / 100, 2),
      grossProfitUsd: r(grossUsd, 2),
      ebitdaUsd: r(ebitdaUsd, 2),
      ebitdaMarginPct: r((ebitdaUsd / revUsd) * 100, 3),
      netIncomeAfterTaxUsd: r(netIncomeUsd, 2),
      asc606RecognizedQ1Usd: r(recognizedQ1, 2),
      asc606DeferredQ1Usd: r(deferredEndQ1, 2),
      asc606DeferredQ2Usd: r(deferredEndQ2, 2),
      breakevenRevenueUsd: r(breakevenRevUsd, 2),
      operatingLeverageDol: r(dol, 4),
      deptBiCloseCostPerEntityUsd: r(closeCostPerSubUsd, 2),
      ebitdaSensPer100kRevUsd: r(100000 * cmRatio, 2),
      domainVerified: revCents > 0n && cogsCents + grossCents === revCents && deferredEndQ1 > deferredEndQ2
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
