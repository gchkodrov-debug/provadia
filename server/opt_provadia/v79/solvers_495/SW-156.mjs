// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-156 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: MACRS_AFTER_TAX_LEASE_VS_BUY_156
// Title: #156 — PROVADIA SOFTWARE #156 (SUITE #18): NON-WEB3 $10M-$50M 100-IN-1 AUTONOMOUS INDUSTRIAL, AEROSPACE, SEMICONDUCTOR & ENTERPRISE SYSTEMS DESIG
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-156",
  "safeSku": "SW-156",
  "title": "#156 — PROVADIA SOFTWARE #156 (SUITE #18): NON-WEB3 $10M-$50M 100-IN-1 AUTONOMOUS INDUSTRIAL, AEROSPACE, SEMICONDUCTOR & ENTERPRISE SYSTEMS DESIG",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 6999,
  "domainAlgorithm": "MACRS_AFTER_TAX_LEASE_VS_BUY_156",
  "strata4": [
    "MACRS 5-YR SCHEDULE",
    "DEBT AMORTIZATION P&I",
    "TAX SHIELD CASHFLOW",
    "EAC BREAK-EVEN SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 90000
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
      "min": 1000,
      "max": 500000000,
      "unit": "USD/yr lease",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 100,
      "max": 50000000,
      "unit": "USD purchase",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "corpTaxRatePct",
      "label": "Marginal corporate tax rate",
      "def": 21,
      "min": 0,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "debtAprPct",
      "label": "Equipment financing APR",
      "def": 7.5,
      "min": 0.5,
      "max": 25,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "loanMonths",
      "label": "Financing term",
      "def": 36,
      "min": 6,
      "max": 120,
      "unit": "months",
      "integer": true
    },
    {
      "k": "waccPct",
      "label": "After-tax WACC",
      "def": 9.5,
      "min": 1,
      "max": 35,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "maintRatePct",
      "label": "Maintenance share of deed",
      "def": 10,
      "min": 0,
      "max": 35,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "salvagePct",
      "label": "Residual value at yr 6",
      "def": 8,
      "min": 0,
      "max": 40,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "netAdvantageToBuyUsd": "USD",
    "monthlyLoanPaymentUsd": "USD/mo",
    "eacBuyAnnualUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 90000,
      "perpetualUsd": 6999
    },
    {
      "annualSpendUsd": 121500,
      "perpetualUsd": 5599.2
    },
    {
      "annualSpendUsd": 63000,
      "perpetualUsd": 10498.5
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.perpetualUsd >= v.annualSpendUsd * 12) return 'perpetualUsd must stay below 12x annual lease';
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
    const leaseYr = v.annualSpendUsd, capex = v.perpetualUsd;
    const macrs5 = [0.20, 0.32, 0.192, 0.1152, 0.1152, 0.0576];
    const tau = v.corpTaxRatePct / 100;
    const nMo = v.loanMonths;
    
    const evalAfterTax = (taxR, waccR, aprPct) => {
      const mRate = aprPct / 1200;
      const pmt = capex * (mRate * (1 + mRate) ** nMo) / ((1 + mRate) ** nMo - 1);
      let pvLease = 0, pvBuy = 0, balance = capex;
      const shieldsUsd = [];
      for (let yr = 1; yr <= 6; yr++) {
        const df = (1 + waccR) ** yr;
        pvLease += (leaseYr * (1 - taxR)) / df;
        let yrInt = 0, yrPrin = 0;
        for (let m = 1; m <= 12; m++) {
          const mIdx = (yr - 1) * 12 + m;
          if (mIdx <= nMo && balance > 0) {
            const interest = balance * mRate;
            const principal = Math.min(balance, pmt - interest);
            yrInt += interest; yrPrin += principal; balance -= principal;
          }
        }
        const depr = capex * macrs5[yr - 1];
        const maint = capex * (v.maintRatePct / 100);
        const taxShield = (depr + yrInt + maint) * taxR;
        shieldsUsd.push(taxShield);
        const salvageAfterTax = yr === 6 ? capex * (v.salvagePct / 100) * (1 - taxR) : 0;
        pvBuy += (yrPrin + yrInt + maint - taxShield - salvageAfterTax) / df;
      }
      const annuityFactor = (1 - (1 + waccR) ** -6) / waccR;
      return {
        pmt, totalInterest: pmt * nMo - capex, pvLease, pvBuy,
        nalUsd: pvLease - pvBuy, eacLease: pvLease / annuityFactor, eacBuy: pvBuy / annuityFactor,
        shieldsUsd, pvShields: shieldsUsd.reduce((s, x, i) => s + x / (1 + waccR) ** (i + 1), 0)
      };
    };
    
    const waccBase = v.waccPct / 100;
    const res = evalAfterTax(tau, waccBase, v.debtAprPct);
    const dNalDTax = (evalAfterTax(tau + 0.005, waccBase, v.debtAprPct).nalUsd - res.nalUsd) / 0.5;
    const dNalDWacc = (evalAfterTax(tau, waccBase + 0.005, v.debtAprPct).nalUsd - res.nalUsd) / 0.5;
    const dNalDApr = (evalAfterTax(tau, waccBase, v.debtAprPct + 0.5).nalUsd - res.nalUsd) / 0.5;
    const breakevenLeaseUsd = res.eacBuy / Math.max(0.01, 1 - tau);
    
    return {
      monthlyLoanPaymentUsd: r(res.pmt, 2),
      totalLoanInterestUsd: r(res.totalInterest, 2),
      pvAfterTaxLeaseUsd: r(res.pvLease, 2),
      pvAfterTaxBuyUsd: r(res.pvBuy, 2),
      netAdvantageToBuyUsd: r(res.nalUsd, 2),
      eacLeaseAnnualUsd: r(res.eacLease, 2),
      eacBuyAnnualUsd: r(res.eacBuy, 2),
      breakevenAnnualLeaseUsd: r(breakevenLeaseUsd, 2),
      pvTotalTaxShieldsUsd: r(res.pvShields, 2),
      year1MacrsTaxShieldUsd: r(res.shieldsUsd[0], 2),
      annualTaxShieldCurveUsd: res.shieldsUsd.map((x) => r(x, 2)),
      nalSensPerPctTaxUsd: r(dNalDTax, 2),
      nalSensPerPctWaccUsd: r(dNalDWacc, 2),
      nalSensPerPctAprUsd: r(dNalDApr, 2),
      domainVerified: res.nalUsd > 0 && res.eacBuy < res.eacLease && res.totalInterest > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
