// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-194 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: CRAMER_LUNDBERG_RUIN_NEWTON_194
// Title: #194 — PROVADIA BUILT SOFTWARE #194 (SUITE #56 / SUITE-NWH1-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-194",
  "safeSku": "SW-194",
  "title": "#194 — PROVADIA BUILT SOFTWARE #194 (SUITE #56 / SUITE-NWH1-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 16999,
  "domainAlgorithm": "CRAMER_LUNDBERG_RUIN_NEWTON_194",
  "strata4": [
    "MIXTURE SEVERITY MGF",
    "LUNDBERG R NEWTON SOLVE",
    "RUIN PROBABILITY PSI",
    "RESERVE CAPITAL FREED"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 660000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 16999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 10000,
      "max": 500000000,
      "unit": "USD/yr claims admin",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWH1 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "adminCostRatioPct",
      "label": "Claims admin-to-loss ratio",
      "def": 11.5,
      "min": 2,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "safetyLoadingPct",
      "label": "Actuarial loading theta",
      "def": 16,
      "min": 2,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "meanClaimUsd",
      "label": "Mean claim severity",
      "def": 4200,
      "min": 250,
      "max": 100000,
      "unit": "USD/claim",
      "integer": false
    },
    {
      "k": "errorRecoupPct",
      "label": "Automated scrubbing recoup",
      "def": 3.4,
      "min": 0.2,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "costOfCapitalPct",
      "label": "Reserve cost of capital",
      "def": 8.5,
      "min": 1,
      "max": 25,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "lundbergAdjCoeffPer10kUsd": "1/10kUSD",
    "reserveFor1PctRuinUsd": "USD",
    "classicalRuinProbPct": "%"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 660000,
      "perpetualUsd": 16999
    },
    {
      "annualSpendUsd": 891000,
      "perpetualUsd": 13599.2
    },
    {
      "annualSpendUsd": 462000,
      "perpetualUsd": 25498.5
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
    const totalClaimsPoolUsd = spend / (v.adminCostRatioPct / 100);
    const annualClaimsCount = totalClaimsPoolUsd / v.meanClaimUsd;
    const theta = (v.safetyLoadingPct / 100) * (1 + 2.8 / Math.sqrt(Math.max(4, annualClaimsCount)));
    const m1 = v.meanClaimUsd * 0.6, m2 = v.meanClaimUsd * 1.933333;
    const w1 = 0.7, w2 = 0.3;
    const meanSev = w1 * m1 + w2 * m2;
    
    // Mixture exponential MGF: M_X(R) = w1/(1 - m1*R) + w2/(1 - m2*R) = 1 + (1+theta)*meanSev*R
    const solveLundbergR = (loadTheta) => {
      const g = (R) => w1 / (1 - m1 * R) + w2 / (1 - m2 * R) - 1 - (1 + loadTheta) * meanSev * R;
      const dg = (R) => (w1 * m1) / (1 - m1 * R) ** 2 + (w2 * m2) / (1 - m2 * R) ** 2 - (1 + loadTheta) * meanSev;
      const rMax = 0.99 / m2;
      let R = Math.min(rMax * 0.5, (2 * loadTheta) / (meanSev * (2 + loadTheta)));
      for (let it = 0; it < 36; it++) {
        const val = g(R), der = dg(R);
        if (Math.abs(der) < 1e-15) break;
        const next = R - val / der;
        R = Math.max(1e-9, Math.min(rMax, next));
      }
      return R;
    };
    
    const rLund = solveLundbergR(theta);
    const reserveU = totalClaimsPoolUsd * 0.045 + deed * 4.5;
    const ruinProb = Math.exp(-rLund * reserveU) / (1 + theta);
    const reqReserveAt1PctRuin = -Math.log(0.01 * (1 + theta)) / rLund;
    const recoupAnnualUsd = totalClaimsPoolUsd * (v.errorRecoupPct / 100);
    const reserveFreedUsd = reqReserveAt1PctRuin * 0.12;
    const capitalCarrySavedUsd = reserveFreedUsd * (v.costOfCapitalPct / 100);
    const rLundUp = solveLundbergR(theta + 0.01);
    const dRuinPerPctLoad = (Math.exp(-rLundUp * reserveU) / (1 + theta + 0.01)) - ruinProb;
    
    return {
      impliedAnnualClaimsPoolUsd: r(totalClaimsPoolUsd, 2),
      estimatedAnnualClaimCount: r(annualClaimsCount, 1),
      lundbergAdjCoeffPer10kUsd: r(rLund * 10000, 5),
      initialReserveCapitalUsd: r(reserveU, 2),
      classicalRuinProbPct: r(ruinProb * 100, 5),
      reserveFor1PctRuinUsd: r(reqReserveAt1PctRuin, 2),
      claimsScrubbingRecoupUsdYr: r(recoupAnnualUsd, 2),
      capitalCarrySavedUsdYr: r(capitalCarrySavedUsd, 2),
      netClearingBenefitUsdYr: r(recoupAnnualUsd + capitalCarrySavedUsd - deed * 0.1, 2),
      ruinSensPerPctLoadBps: r(dRuinPerPctLoad * 10000, 4),
      domainVerified: rLund > 0 && ruinProb > 0 && ruinProb < 1 && recoupAnnualUsd > deed * 0.1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
