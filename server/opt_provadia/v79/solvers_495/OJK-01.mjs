// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-01 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK01_AMORTIZING_DEBT_PAYOFF_PROJECTOR
// Title: OneJobKits #01 — Deterministic Personal Finance & Zero-Debt Blueprint Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-01",
  "safeSku": "OJK-01",
  "title": "OneJobKits #01 — Deterministic Personal Finance & Zero-Debt Blueprint Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "OJK01_AMORTIZING_DEBT_PAYOFF_PROJECTOR",
  "strata4": [
    "BUDGET ALLOCATION",
    "MONTHLY AMORTIZATION LOOP",
    "INTEREST SAVED VS MIN",
    "POST-PAYOFF COMPOUND"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "monthlyIncomeUsd",
      "label": "Monthly Net Income (USD)",
      "def": 6200
    },
    {
      "k": "debtBalanceUsd",
      "label": "Remaining Debt (USD)",
      "def": 18000
    }
  ],
  "inputConstraints": [
    {
      "k": "monthlyIncomeUsd",
      "type": "number",
      "min": 500,
      "max": 250000,
      "unit": "USD/mo",
      "integer": false
    },
    {
      "k": "debtBalanceUsd",
      "type": "number",
      "min": 100,
      "max": 5000000,
      "unit": "USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "aprPct",
      "label": "Annual percentage rate",
      "def": 19.99,
      "min": 0,
      "max": 45,
      "unit": "%",
      "integer": false
    },
    {
      "k": "paydownSharePct",
      "label": "Income share to debt payoff",
      "def": 35,
      "min": 5,
      "max": 80,
      "unit": "%",
      "integer": false
    },
    {
      "k": "essentialSharePct",
      "label": "Essential living share",
      "def": 50,
      "min": 10,
      "max": 85,
      "unit": "%",
      "integer": false
    },
    {
      "k": "postPayoffReturnPct",
      "label": "Post-debt investment return",
      "def": 7,
      "min": 1,
      "max": 15,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "monthlyPaydownUsd": "USD/mo",
    "totalInterestPaidUsd": "USD",
    "totalRepaidUsd": "USD",
    "interestSavedVsMinPlanUsd": "USD",
    "postPayoff5YrWealthUsd": "USD"
  },
  "exampleInputs": [
    {
      "monthlyIncomeUsd": 6200,
      "debtBalanceUsd": 18000
    },
    {
      "monthlyIncomeUsd": 8370,
      "debtBalanceUsd": 14400
    },
    {
      "monthlyIncomeUsd": 4340,
      "debtBalanceUsd": 27000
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
    const inc = v.monthlyIncomeUsd;
    const debt0 = v.debtBalanceUsd;
    const monthlyRate = (v.aprPct / 100) / 12;
    const monthlyPay = inc * (v.paydownSharePct / 100);
    const firstInterest = debt0 * monthlyRate;
    if (monthlyPay <= firstInterest + 0.01) {
      return { __invalid: 'monthly debt payment (' + r(monthlyPay, 2) + ') does not exceed monthly interest (' + r(firstInterest, 2) + ')' };
    }
    const simulate = (pmt) => {
      let bal = debt0, months = 0, totalInt = 0;
      while (bal > 0.01 && months < 600) {
        const interest = bal * monthlyRate;
        const princ = Math.min(bal, Math.max(0, pmt - interest));
        if (princ <= 0) break;
        totalInt += interest;
        bal -= princ;
        months++;
      }
      return { months, totalInt, remaining: bal };
    };
    const fast = simulate(monthlyPay);
    const slowPmt = Math.max(firstInterest + 25, debt0 * 0.025);
    const baseline = simulate(slowPmt);
    const fastPlus100 = simulate(monthlyPay + 100);
    const rm = (v.postPayoffReturnPct / 100) / 12;
    const invest5Yr = monthlyPay * ((Math.pow(1 + rm, 60) - 1) / rm);
    const dtiAnnualRatio = debt0 / (inc * 12);
    return {
      monthlyPaydownUsd: r(monthlyPay, 2),
      firstMonthInterestUsd: r(firstInterest, 2),
      firstMonthPrincipalUsd: r(monthlyPay - firstInterest, 2),
      monthsToZeroDebt: fast.months,
      totalInterestPaidUsd: r(fast.totalInt, 2),
      totalRepaidUsd: r(debt0 + fast.totalInt, 2),
      interestSavedVsMinPlanUsd: r(Math.max(0, baseline.totalInt - fast.totalInt), 2),
      debtToAnnualIncomeRatio: r(dtiAnnualRatio, 4),
      postPayoff5YrWealthUsd: r(invest5Yr, 2),
      interestDeltaPerExtra100Usd: r(fastPlus100.totalInt - fast.totalInt, 2),
      domainVerified: fast.remaining < 0.02 && fast.months > 0 && monthlyPay > firstInterest
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
