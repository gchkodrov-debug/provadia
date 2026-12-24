// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-147 | Lane: LANE_11_SAAS_ARR_METRICS | Algorithm: SAAS_LOGNORMAL_CVAR_CRR_OPTION_147
// Title: #147 — PROVADIA Software #147 (Suite #9) — Sovereign Imperial-500M 50-in-1 IPO-Unicorn & Global Infrastructure Command OS (v1.0.0)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-147",
  "safeSku": "SW-147",
  "title": "#147 — PROVADIA Software #147 (Suite #9) — Sovereign Imperial-500M 50-in-1 IPO-Unicorn & Global Infrastructure Command OS (v1.0.0)",
  "lane": "LANE_11_SAAS_ARR_METRICS",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 2399,
  "domainAlgorithm": "SAAS_LOGNORMAL_CVAR_CRR_OPTION_147",
  "strata4": [
    "LOG-NORMAL ESCALATION",
    "P90/VAR95/CVAR95 TAIL",
    "CRR BINOMIAL OPTION",
    "CERTAINTY-EQUIV NPV"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "replacedAnnualSaasUsd",
      "label": "Replaced Annual SaaS (USD)",
      "def": 96000
    },
    {
      "k": "perpetualPriceUsd",
      "label": "Perpetual Deed (USD)",
      "def": 2399
    }
  ],
  "inputConstraints": [
    {
      "k": "replacedAnnualSaasUsd",
      "type": "number",
      "min": 1000,
      "max": 200000000,
      "unit": "USD/yr",
      "integer": false
    },
    {
      "k": "perpetualPriceUsd",
      "type": "number",
      "min": 100,
      "max": 20000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "meanUpliftPct",
      "label": "Mean annual renewal hike",
      "def": 8.5,
      "min": 0,
      "max": 35,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "upliftSigmaPct",
      "label": "Renewal shock volatility",
      "def": 6,
      "min": 0.5,
      "max": 30,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "horizonYears",
      "label": "Risk horizon",
      "def": 4,
      "min": 2,
      "max": 10,
      "unit": "years",
      "integer": true
    },
    {
      "k": "riskFreePct",
      "label": "Risk-free discount rate",
      "def": 4.5,
      "min": 0.5,
      "max": 15,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "switchPenaltyPct",
      "label": "Deed cutover friction pct",
      "def": 12,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "prvCoinDiscountPct",
      "label": "PRV coin discount",
      "def": 10,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "renewalCvar95TailUsd": "USD",
    "crrBuyoutOptionValueUsd": "USD",
    "expectedNetSavingsUsd": "USD"
  },
  "exampleInputs": [
    {
      "replacedAnnualSaasUsd": 96000,
      "perpetualPriceUsd": 2399
    },
    {
      "replacedAnnualSaasUsd": 129600,
      "perpetualPriceUsd": 1919.2
    },
    {
      "replacedAnnualSaasUsd": 67200,
      "perpetualPriceUsd": 3598.5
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
    const erf = (x) => {
      const s = x < 0 ? -1 : 1, a = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * a);
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
      return s * y;
    };
    const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
    const strike = v.perpetualPriceUsd * (1 - v.prvCoinDiscountPct / 100) * (1 + v.switchPenaltyPct / 100);
    const rFree = v.riskFreePct / 100;
    const gMean = v.meanUpliftPct / 100;
    const H = v.horizonYears;
    const calcTail = (sigPct) => {
      const sig = sigPct / 100;
      // Geometric Brownian cumulative SaaS factor approximation
      const baseSum = Array.from({ length: H }, (_, i) => Math.pow(1 + gMean, i)).reduce((a, b) => a + b, 0);
      const s0 = v.replacedAnnualSaasUsd * baseSum;
      const sigTot = sig * Math.sqrt(H / 1.8);
      const muLn = Math.log(s0) - 0.5 * sigTot * sigTot;
      const z95 = 1.6448536;
      const p50 = Math.exp(muLn);
      const var95 = Math.exp(muLn + z95 * sigTot);
      const cvar95 = s0 * ((1 - Phi(z95 - sigTot)) / 0.05);
      return { s0, p50, var95, cvar95, sigTot };
    };
    const tail = calcTail(v.upliftSigmaPct);
    const tailPlus = calcTail(v.upliftSigmaPct + 1);
    // CRR binomial lattice (N=5 steps) for American buyout call option on SaaS rent liability
    const N = 5, dt = H / N;
    const sigAnnual = v.upliftSigmaPct / 100;
    const u = Math.exp(sigAnnual * Math.sqrt(dt));
    const d = 1 / u;
    const pRN = Math.min(0.99, Math.max(0.01, (Math.exp(rFree * dt) - d) / (u - d)));
    const discStep = Math.exp(-rFree * dt);
    let vals = Array.from({ length: N + 1 }, (_, j) => Math.max(0, tail.s0 * Math.pow(u, j) * Math.pow(d, N - j) - strike));
    for (let step = N - 1; step >= 0; step--) {
      const next = [];
      for (let j = 0; j <= step; j++) {
        const hold = discStep * (pRN * vals[j + 1] + (1 - pRN) * vals[j]);
        const exercise = Math.max(0, tail.s0 * Math.pow(u, j) * Math.pow(d, step - j) - strike);
        next.push(Math.max(hold, exercise));
      }
      vals = next;
    }
    const optionValue = vals[0];
    const expectedSavings = tail.s0 - strike;
    const certEquivNpv = expectedSavings / Math.pow(1 + rFree, H * 0.5);
    const sharpeProxy = (expectedSavings - strike * rFree) / Math.max(1, tail.cvar95 - tail.s0);
    return {
      effectiveSwitchStrikeUsd: r(strike, 2),
      expectedCumulativeSaasUsd: r(tail.s0, 2),
      medianCumulativeSaasP50Usd: r(tail.p50, 2),
      renewalVar95ExposureUsd: r(tail.var95, 2),
      renewalCvar95TailUsd: r(tail.cvar95, 2),
      crrBuyoutOptionValueUsd: r(optionValue, 2),
      expectedNetSavingsUsd: r(expectedSavings, 2),
      certaintyEquivNpvUsd: r(certEquivNpv, 2),
      riskAdjustedSavingsRatio: r(sharpeProxy, 3),
      tailRiskAvoidedAboveMeanUsd: r(tail.cvar95 - tail.s0, 2),
      var95SensPerPctSigmaUsd: r(tailPlus.var95 - tail.var95, 2),
      domainVerified: tail.cvar95 >= tail.var95 && optionValue >= Math.max(0, tail.s0 - strike * Math.exp(-rFree * H)) - 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
