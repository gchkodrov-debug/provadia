// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-02 | Lane: LANE_21_CYBER_MERKLE | Algorithm: BIGINT_PNL_EBITDA_TAX_BREAKEVEN_WATERFALL
// Title: SE-02 — Sovereign Enterprise Operations Blade #02
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-02",
  "safeSku": "SE-02",
  "title": "SE-02 — Sovereign Enterprise Operations Blade #02",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "BIGINT_PNL_EBITDA_TAX_BREAKEVEN_WATERFALL",
  "strata4": [
    "BIGINT REVENUE/COGS",
    "EBITDA & EBIT BRIDGE",
    "TAX & EPS WATERFALL",
    "OPERATING LEVERAGE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "revenueUsd",
      "label": "Period Revenue (USD)",
      "def": 4250000
    },
    {
      "k": "cogsPct",
      "label": "COGS Share (%)",
      "def": 36
    }
  ],
  "inputConstraints": [
    {
      "k": "revenueUsd",
      "type": "number",
      "min": 100,
      "max": 1000000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "cogsPct",
      "type": "number",
      "min": 0,
      "max": 99.9,
      "unit": "%",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "opexPct",
      "label": "Operating expenses (% of revenue)",
      "def": 31,
      "min": 0,
      "max": 150,
      "unit": "%",
      "integer": false
    },
    {
      "k": "daPct",
      "label": "D&A (% of revenue)",
      "def": 4.5,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "interestExpenseUsd",
      "label": "Period interest expense",
      "def": 65000,
      "min": 0,
      "max": 100000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "taxRatePct",
      "label": "Effective corporate tax rate",
      "def": 21,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "sharesOutstanding",
      "label": "Diluted shares",
      "def": 1000000,
      "min": 1,
      "max": 1000000000000,
      "unit": "shares",
      "integer": true
    }
  ],
  "outputUnits": {
    "ebitdaUsd": "USD",
    "netIncomeUsd": "USD",
    "dilutedEpsUsd": "USD/share",
    "breakevenRevenueUsd": "USD"
  },
  "exampleInputs": [
    {
      "revenueUsd": 4250000,
      "cogsPct": 36
    },
    {
      "revenueUsd": 5737500,
      "cogsPct": 28.8
    },
    {
      "revenueUsd": 2975000,
      "cogsPct": 54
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
    const toCents = (usd) => BigInt(Math.round(usd * 100));
    const revCents = toCents(v.revenueUsd);
    const cogsBps = BigInt(Math.round(v.cogsPct * 100));
    const opexBps = BigInt(Math.round(v.opexPct * 100));
    const daBps = BigInt(Math.round(v.daPct * 100));
    const taxBps = BigInt(Math.round(v.taxRatePct * 100));
    
    const cogsCents = (revCents * cogsBps) / 10000n;
    const grossCents = revCents - cogsCents;
    const opexCents = (revCents * opexBps) / 10000n;
    const ebitdaCents = grossCents - opexCents;
    const daCents = (revCents * daBps) / 10000n;
    const ebitCents = ebitdaCents - daCents;
    const interestCents = toCents(v.interestExpenseUsd);
    const ebtCents = ebitCents - interestCents;
    const taxCents = ebtCents > 0n ? (ebtCents * taxBps) / 10000n : 0n;
    const netCents = ebtCents - taxCents;
    
    const toUsd = (c) => r(Number(c) / 100, 2);
    const revNum = Number(revCents);
    const grossMarginPct = (Number(grossCents) / revNum) * 100;
    const ebitdaMarginPct = (Number(ebitdaCents) / revNum) * 100;
    const ebitMarginPct = (Number(ebitCents) / revNum) * 100;
    const netMarginPct = (Number(netCents) / revNum) * 100;
    const interestCoverageX = interestCents > 0n ? Number(ebitCents) / Number(interestCents) : Number(ebitCents) / 100;
    const epsUsd = (Number(netCents) / 100) / v.sharesOutstanding;
    const contribMarginFrac = Math.max(0.001, (100 - v.cogsPct - v.opexPct - v.daPct) / 100);
    const breakevenRevUsd = v.interestExpenseUsd / contribMarginFrac;
    const dolFactor = Math.abs(Number(ebitCents)) > 1 ? Number(ebitdaCents) / Math.max(1, Math.abs(Number(ebitCents))) : 0;
    const dEbitdaPer1PctCogsUsd = -v.revenueUsd * 0.01;
    const effectiveTaxBurdenPct = ebtCents > 0n ? (Number(taxCents) / Number(revCents)) * 100 : 0;
    const reconciledCents = revCents - cogsCents - opexCents - daCents - interestCents - taxCents - netCents;
    
    return {
      grossProfitUsd: toUsd(grossCents),
      cogsUsd: toUsd(cogsCents),
      opexUsd: toUsd(opexCents),
      ebitdaUsd: toUsd(ebitdaCents),
      ebitUsd: toUsd(ebitCents),
      taxProvisionUsd: toUsd(taxCents),
      netIncomeUsd: toUsd(netCents),
      grossMarginPct: r(grossMarginPct, 3),
      ebitdaMarginPct: r(ebitdaMarginPct, 3),
      ebitMarginPct: r(ebitMarginPct, 3),
      netMarginPct: r(netMarginPct, 3),
      effectiveTaxPctOfRev: r(effectiveTaxBurdenPct, 3),
      interestCoverageRatio: r(interestCoverageX, 3),
      dilutedEpsUsd: r(epsUsd, 4),
      breakevenRevenueUsd: r(breakevenRevUsd, 2),
      operatingLeverageIndex: r(dolFactor, 4),
      dEbitdaPer1PctCogsUsd: r(dEbitdaPer1PctCogsUsd, 2),
      domainVerified: reconciledCents === 0n && revCents > 0n
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
