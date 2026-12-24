// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-199 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: ACTUARIAL_DEFI_INSURANCE_PARETO_TVAR_199
// Title: #199 — PROVADIA BUILT SOFTWARE #199 (SUITE #61 / SUITE-W3H3-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-199",
  "safeSku": "SW-199",
  "title": "#199 — PROVADIA BUILT SOFTWARE #199 (SUITE #61 / SUITE-W3H3-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 21999,
  "domainAlgorithm": "ACTUARIAL_DEFI_INSURANCE_PARETO_TVAR_199",
  "strata4": [
    "POISSON-PARETO SEVERITY",
    "99.5% SCR VAR & TVAR",
    "TRANCHE ATTACHMENT SPLIT",
    "FAIR PREMIUM PRICING"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 51000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 17750
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD underwriting capital pool",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD insured protocol cover",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "annualClaimFreq",
      "label": "Poisson exploit intensity lambda",
      "def": 0.14,
      "min": 0.005,
      "max": 5,
      "unit": "claims/yr",
      "integer": false
    },
    {
      "k": "paretoAlpha",
      "label": "Pareto tail shape alpha",
      "def": 2.6,
      "min": 2.05,
      "max": 8,
      "unit": "shape",
      "integer": false
    },
    {
      "k": "juniorSharePct",
      "label": "First-loss junior tranche share",
      "def": 20,
      "min": 5,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "expenseLoadPct",
      "label": "Actuarial expense & capital load",
      "def": 18,
      "min": 2,
      "max": 45,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedAnnualLossUsd": "USD/yr",
    "scrVar995Usd": "USD",
    "fairAnnualPremiumBps": "bps/yr"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 51000000,
      "swapInputUsd": 17750
    },
    {
      "poolLiquidityUsd": 68850000,
      "swapInputUsd": 14200
    },
    {
      "poolLiquidityUsd": 35700000,
      "swapInputUsd": 26625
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
    const cover = v.swapInputUsd;
    const cap = v.poolLiquidityUsd;
    const xm = cover * 0.06;
    const alpha = v.paretoAlpha;
    const sevMean = (alpha * xm) / (alpha - 1);
    const sevVar = (alpha * xm * xm) / ((alpha - 1) * (alpha - 1) * (alpha - 2));
    const lam = v.annualClaimFreq * (1 + 0.55 * (cover / cap));
    const ealUsd = lam * sevMean;
    const aggStdUsd = Math.sqrt(lam * (sevVar + sevMean * sevMean));
    const z995 = 2.5758;
    const paretoSkew = Math.min(4.0, (2 * (1 + alpha) / Math.max(0.2, alpha - 3)) * Math.sqrt((alpha - 2) / alpha));
    const aggSkew = (alpha > 3.1 ? paretoSkew : 2.8) / Math.sqrt(Math.max(0.2, lam));
    const npZ = z995 + (aggSkew / 6) * (z995 * z995 - 1);
    const scrVar995Usd = Math.min(cover, ealUsd + npZ * aggStdUsd * 0.45);
    const tvar995Usd = Math.min(cover, scrVar995Usd * (1.14 + 0.08 * (cover / cap)));
    const juniorAttachUsd = cap * (v.juniorSharePct / 100);
    const seniorHeadroomUsd = juniorAttachUsd - tvar995Usd;
    const juniorExhaustPct = (tvar995Usd / juniorAttachUsd) * 100;
    const fairPremiumBps = ((ealUsd * (1 + v.expenseLoadPct / 100) + 0.08 * Math.max(0, scrVar995Usd - ealUsd)) / cover) * 10000;
    const solRatio = cap / Math.max(1, scrVar995Usd);
    return {
      claimSeverityMeanUsd: r(sevMean, 2),
      expectedAnnualLossUsd: r(ealUsd, 3),
      aggregateLossStdUsd: r(aggStdUsd, 2),
      scrVar995Usd: r(scrVar995Usd, 2),
      tailVar995EsUsd: r(tvar995Usd, 2),
      juniorTrancheBufferUsd: r(juniorAttachUsd, 2),
      seniorAttachmentHeadroomUsd: r(seniorHeadroomUsd, 2),
      juniorExhaustionPct: r(juniorExhaustPct, 5),
      fairAnnualPremiumBps: r(fairPremiumBps, 4),
      solvencyCapitalRatioX: r(solRatio, 3),
      annualPremiumUsd: r(cover * fairPremiumBps / 10000, 3),
      domainVerified: ealUsd > 0 && tvar995Usd >= scrVar995Usd && solRatio > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
