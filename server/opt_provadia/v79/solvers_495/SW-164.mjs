// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-164 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: BLACK_SCHOLES_REAL_OPTION_MIGRATION_164
// Title: #164 — PROVADIA Software #164 / Suite #26 (SUITE-NWF-100 / SW-164)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-164",
  "safeSku": "SW-164",
  "title": "#164 — PROVADIA Software #164 / Suite #26 (SUITE-NWF-100 / SW-164)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 6999,
  "domainAlgorithm": "BLACK_SCHOLES_REAL_OPTION_MIGRATION_164",
  "strata4": [
    "PV RECURRING STREAM",
    "SWITCHING STRIKE PRICE",
    "BSM CALL + 5 GREEKS",
    "DEFER-VS-EXECUTE SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 210000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 6999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr cloud",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWF deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "optionYears",
      "label": "Deferral window T",
      "def": 3,
      "min": 0.5,
      "max": 10,
      "unit": "yr",
      "integer": false
    },
    {
      "k": "riskFreePct",
      "label": "Risk-free Treasury rate",
      "def": 4.25,
      "min": 0.25,
      "max": 15,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "cloudPriceVolPct",
      "label": "Cloud price volatility",
      "def": 28,
      "min": 5,
      "max": 90,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "replatformSharePct",
      "label": "Cutover cost (% of 1yr spend)",
      "def": 140,
      "min": 10,
      "max": 400,
      "unit": "%",
      "integer": false
    },
    {
      "k": "deedIntegrationMult",
      "label": "Integration multiple on deed",
      "def": 14,
      "min": 1,
      "max": 40,
      "unit": "x deed",
      "integer": false
    }
  ],
  "outputUnits": {
    "realOptionValueUsd": "USD",
    "optionValueOfWaitingUsd": "USD",
    "vegaPerPctVolUsd": "USD/%vol"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 210000,
      "perpetualUsd": 6999
    },
    {
      "annualSpendUsd": 283500,
      "perpetualUsd": 5599.2
    },
    {
      "annualSpendUsd": 147000,
      "perpetualUsd": 10498.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const T = v.optionYears, rf = v.riskFreePct / 100, sigV = v.cloudPriceVolPct / 100;
    const S0 = spend * ((1 - (1 + rf) ** -T) / rf);
    const K = deed * v.deedIntegrationMult + spend * (v.replatformSharePct / 100);
    
    const erf = (x) => {
      const sgn = x < 0 ? -1 : 1, ax = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * ax);
      const poly = (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
      return sgn * (1 - poly * Math.exp(-ax * ax));
    };
    const cdf = (x) => 0.5 * (1 + erf(x / Math.SQRT2));
    const pdf = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
    
    const sqrtT = Math.sqrt(T);
    const d1 = (Math.log(S0 / K) + (rf + 0.5 * sigV * sigV) * T) / (sigV * sqrtT);
    const d2 = d1 - sigV * sqrtT;
    const nd1 = cdf(d1), nd2 = cdf(d2), pd1 = pdf(d1);
    const discK = K * Math.exp(-rf * T);
    const callUsd = S0 * nd1 - discK * nd2;
    const intrinsicNpv = Math.max(0, S0 - K);
    const timeValueWaitUsd = callUsd - intrinsicNpv;
    const gamma = pd1 / (S0 * sigV * sqrtT);
    const vegaPerPct = (S0 * pd1 * sqrtT) / 100;
    const thetaPerDay = (-(S0 * pd1 * sigV) / (2 * sqrtT) - rf * discK * nd2) / 365;
    const rhoPerPct = (K * T * Math.exp(-rf * T) * nd2) / 100;
    
    return {
      underlyingPvSpendUsd: r(S0, 2),
      effectiveStrikeCutoverUsd: r(K, 2),
      moneynessRatio: r(S0 / K, 4),
      bsmD1: r(d1, 4),
      bsmD2: r(d2, 4),
      realOptionValueUsd: r(callUsd, 2),
      intrinsicImmediateNpvUsd: r(intrinsicNpv, 2),
      optionValueOfWaitingUsd: r(timeValueWaitUsd, 2),
      delta: r(nd1, 5),
      gammaPerMillionUsd: r(gamma * 1e6, 5),
      vegaPerPctVolUsd: r(vegaPerPct, 2),
      thetaPerDayUsd: r(thetaPerDay, 2),
      rhoPerPctRateUsd: r(rhoPerPct, 2),
      domainVerified: callUsd >= intrinsicNpv && nd1 > 0 && nd1 < 1 && vegaPerPct > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
