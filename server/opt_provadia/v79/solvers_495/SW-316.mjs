// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-316 | Lane: LANE_27_CLINICAL_TAX_WATERFALL | Algorithm: CROSS_BORDER_BIGINT_VAT_TREATY_FTC_316
// Title: #316 (SUITE-LEGAL-TAX-10M-100M) — SUITE-LEGAL-TAX-10M-100M ($10M-$100M Cross-Border BigInt VAT/GST Reverse-Charge, Economic Nexus & Treaty Withholding Cap Engine)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-316",
  "safeSku": "SW-316",
  "title": "#316 (SUITE-LEGAL-TAX-10M-100M) — SUITE-LEGAL-TAX-10M-100M ($10M-$100M Cross-Border BigInt VAT/GST Reverse-Charge, Economic Nexus & Treaty Withholding Cap Engine)",
  "lane": "LANE_27_CLINICAL_TAX_WATERFALL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "CROSS_BORDER_BIGINT_VAT_TREATY_FTC_316",
  "strata4": [
    "ECONOMIC NEXUS CHECK",
    "TREATY WITHHOLDING CAP",
    "FOREIGN TAX CREDIT LIMIT",
    "VAT REVERSE-CHARGE NET"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "taxableIncomeUsd",
      "label": "Cross-Border Base (USD)",
      "def": 450000
    },
    {
      "k": "taxRateBps",
      "label": "Effective Rate (bps)",
      "def": 1850
    }
  ],
  "inputConstraints": [
    {
      "k": "taxableIncomeUsd",
      "type": "number",
      "min": 1000,
      "max": 10000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "taxRateBps",
      "type": "number",
      "min": 100,
      "max": 6500,
      "unit": "bps",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "treatyCapBps",
      "label": "Treaty Art.10/11/12 WHT cap",
      "def": 1500,
      "min": 0,
      "max": 3000,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "ftcExpenseHaircutPct",
      "label": "Sec. 904 foreign basket expense haircut",
      "def": 26,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "vatRateBps",
      "label": "VAT/GST reverse-charge rate",
      "def": 2000,
      "min": 0,
      "max": 3000,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "foreignSharePct",
      "label": "Foreign-source revenue share",
      "def": 42,
      "min": 5,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "nexusThresholdUsd",
      "label": "Economic nexus threshold",
      "def": 250000,
      "min": 50000,
      "max": 2000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "inputVatCreditPct",
      "label": "Recoverable input VAT share",
      "def": 82,
      "min": 0,
      "max": 100,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalTaxCashOutUsd": "USD",
    "effectiveAllInRateBps": "bps",
    "nexusThresholdUtilPct": "%"
  },
  "exampleInputs": [
    {
      "taxableIncomeUsd": 450000,
      "taxRateBps": 1850
    },
    {
      "taxableIncomeUsd": 607500,
      "taxRateBps": 1480
    },
    {
      "taxableIncomeUsd": 315000,
      "taxRateBps": 2775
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
    const calcTax = (baseUsd, statBps) => {
            const baseC = BigInt(Math.round(baseUsd * 100));
            const statBpsBi = BigInt(Math.round(statBps));
            const domCapBps = BigInt(Math.round(v.treatyCapBps));
            const foreignBaseC = (baseC * BigInt(Math.round(v.foreignSharePct * 100))) / 10000n;
            const domBaseC = baseC - foreignBaseC;
            // Statutory withholding vs treaty cap (OECD Art. 10/11/12)
            const statWhtBps = statBpsBi > 3000n ? 3000n : statBpsBi;
            const appliedWhtBps = statWhtBps < domCapBps ? statWhtBps : domCapBps;
            const foreignWhtC = (foreignBaseC * appliedWhtBps) / 10000n;
            // Domestic tax on worldwide base and Section 904 FTC limitation
            const domTaxForeignC = (foreignBaseC * statBpsBi) / 10000n;
            const domTaxLocalC = (domBaseC * statBpsBi) / 10000n;
            const ftcLimC = (domTaxForeignC * BigInt(Math.round((100 - v.ftcExpenseHaircutPct) * 100))) / 10000n;
            const ftcAllowedC = foreignWhtC < ftcLimC ? foreignWhtC : ftcLimC;
            const residualDomTaxC = domTaxLocalC + domTaxForeignC - ftcAllowedC;
            const excessFtcC = foreignWhtC - ftcAllowedC;
            // VAT/GST reverse charge net payable
            const vatAssessedC = (foreignBaseC * BigInt(Math.round(v.vatRateBps))) / 10000n;
            const vatInputCreditC = (vatAssessedC * BigInt(Math.round(v.inputVatCreditPct * 100))) / 10000n;
            const netVatC = vatAssessedC - vatInputCreditC;
            const totalCashTaxC = foreignWhtC + residualDomTaxC + netVatC;
            const nexusUtilPct = (Number(foreignBaseC) / 100 / v.nexusThresholdUsd) * 100;
            const effRateBps = Number((totalCashTaxC * 10000n) / baseC);
            return { baseC, foreignBaseC, foreignWhtC, ftcAllowedC, excessFtcC, residualDomTaxC, netVatC, totalCashTaxC, nexusUtilPct, effRateBps };
          };
          const t0 = calcTax(v.taxableIncomeUsd, v.taxRateBps);
          const t1 = calcTax(v.taxableIncomeUsd + 1000, v.taxRateBps);
          const treatySavingsC = ((t0.foreignBaseC * (BigInt(Math.round(Math.min(3000, v.taxRateBps))) - BigInt(Math.round(Math.min(Math.min(3000, v.taxRateBps), v.treatyCapBps))))) / 10000n);
          return {
            foreignSourceBaseUsd: r(Number(t0.foreignBaseC) / 100, 2),
            nexusThresholdUtilPct: r(t0.nexusUtilPct, 2),
            treatyWithholdingUsd: r(Number(t0.foreignWhtC) / 100, 2),
            treatyReliefSavingsUsd: r(Number(treatySavingsC) / 100, 2),
            ftcAllowedUsd: r(Number(t0.ftcAllowedC) / 100, 2),
            excessFtcCarryforwardUsd: r(Number(t0.excessFtcC) / 100, 2),
            residualDomesticTaxUsd: r(Number(t0.residualDomTaxC) / 100, 2),
            netVatReverseChargeUsd: r(Number(t0.netVatC) / 100, 2),
            totalTaxCashOutUsd: r(Number(t0.totalCashTaxC) / 100, 2),
            netAfterTaxUsd: r(Number(t0.baseC - t0.totalCashTaxC) / 100, 2),
            effectiveAllInRateBps: r(t0.effRateBps, 2),
            marginalTaxPer1kUsd: r(Number(t1.totalCashTaxC - t0.totalCashTaxC) / 100, 2),
            domainVerified: t0.totalCashTaxC >= 0n && t0.totalCashTaxC <= t0.baseC && t0.ftcAllowedC <= t0.foreignWhtC
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
