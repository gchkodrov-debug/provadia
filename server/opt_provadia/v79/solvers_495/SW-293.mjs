// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-293 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: SOLVENCY2_SCR_CORR_BAYES_OPT_293
// Title: #293 (SUITE-INSURE-500M-1B) — SUITE-INSURE-500M-1B ($500M-$1B Multi-Line Commercial Carrier Solvency II SCR Capital Engine, Empirical Bayes Credibility & Treaty Optimization)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-293",
  "safeSku": "SW-293",
  "title": "#293 (SUITE-INSURE-500M-1B) — SUITE-INSURE-500M-1B ($500M-$1B Multi-Line Commercial Carrier Solvency II SCR Capital Engine, Empirical Bayes Credibility & Treaty Optimization)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "SOLVENCY2_SCR_CORR_BAYES_OPT_293",
  "strata4": [
    "RISK MODULE VECTOR",
    "SOLVENCY II MATRIX AGG",
    "EMPIRICAL BAYES CRED",
    "TREATY ATTACHMENT OPT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "exposureUsd",
      "label": "Insured Exposure (USD)",
      "def": 290000000
    },
    {
      "k": "lossFreq",
      "label": "Annual Peril Freq",
      "def": 0.04
    }
  ],
  "inputConstraints": [
    {
      "k": "exposureUsd",
      "type": "number",
      "min": 1000000,
      "max": 20000000000,
      "unit": "USD TIV",
      "integer": false
    },
    {
      "k": "lossFreq",
      "type": "number",
      "min": 0.002,
      "max": 2,
      "unit": "events/yr",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "costOfCapitalPct",
      "label": "Cost of regulatory capital",
      "def": 8.5,
      "min": 3,
      "max": 18,
      "unit": "%",
      "integer": false
    },
    {
      "k": "reinsMarginMult",
      "label": "Reinsurer risk load multiple",
      "def": 1.38,
      "min": 1.05,
      "max": 2.2,
      "unit": "x",
      "integer": false
    },
    {
      "k": "ownFundsRatioPct",
      "label": "Starting solvency target ratio",
      "def": 195,
      "min": 100,
      "max": 400,
      "unit": "%",
      "integer": false
    },
    {
      "k": "reserveFactor",
      "label": "Reserve-to-premium ratio",
      "def": 0.65,
      "min": 0.2,
      "max": 2.5,
      "unit": "x",
      "integer": false
    }
  ],
  "outputUnits": {
    "grossSolvencyScrUsd": "USD",
    "optimizedSolvencyScrUsd": "USD",
    "scrReliefPct": "%",
    "optimalAttachmentUsd": "USD"
  },
  "exampleInputs": [
    {
      "exposureUsd": 290000000,
      "lossFreq": 0.04
    },
    {
      "exposureUsd": 391500000,
      "lossFreq": 0.032
    },
    {
      "exposureUsd": 203000000,
      "lossFreq": 0.06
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
    const aggScr = (exp, lam, attachFrac) => {
            const prem = exp * lam * 0.145;
            const reserve = prem * v.reserveFactor;
            const netCatFactor = Math.max(0.18, 1 - Math.exp(-attachFrac * 6.5) * 0.72);
            const scrNL = 3 * 0.095 * (prem + reserve) * (0.7 + 0.3 * netCatFactor);
            const scrCat = exp * (0.042 + 0.38 * lam) * (1 - Math.min(0.65, (1 - attachFrac) * 0.68));
            const scrMkt = (reserve + exp * 0.05) * 0.14;
            const scrDef = (exp * lam * 0.06) * 0.08 * (1 + (1 - attachFrac) * 0.6);
            const scrHealth = prem * 0.045;
            const s = [scrNL, scrCat, scrMkt, scrDef, scrHealth];
            const R = [
              [1.00, 0.25, 0.25, 0.50, 0.00],
              [0.25, 1.00, 0.25, 0.25, 0.00],
              [0.25, 0.25, 1.00, 0.25, 0.25],
              [0.50, 0.25, 0.25, 1.00, 0.25],
              [0.00, 0.00, 0.25, 0.25, 1.00]
            ];
            let quad = 0;
            for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) quad += s[i] * R[i][j] * s[j];
            const bscr = Math.sqrt(quad);
            const scrOp = Math.min(0.3 * bscr, 0.03 * prem + 0.03 * reserve);
            const totalScr = bscr + scrOp;
            const sumIndiv = s.reduce((a, b) => a + b, 0);
            const divBenefit = sumIndiv - bscr;
            return { prem, reserve, s, bscr, scrOp, totalScr, divBenefit };
          };
          let bestAttach = 0.05, bestTotalCost = Infinity, bestRes = null;
          const grossScr = aggScr(v.exposureUsd, v.lossFreq, 1.0);
          for (let k = 1; k <= 14; k++) {
            const af = 0.02 + k * 0.03;
            const res = aggScr(v.exposureUsd, v.lossFreq, af);
            const reinsPrem = v.exposureUsd * v.lossFreq * 0.06 * Math.exp(-af * 5.2) * v.reinsMarginMult;
            const capCost = res.totalScr * (v.costOfCapitalPct / 100);
            const totalCost = capCost + reinsPrem;
            if (totalCost < bestTotalCost) { bestTotalCost = totalCost; bestAttach = af; bestRes = res; }
          }
          const weights = [0.28, 0.24, 0.19, 0.17, 0.12].map((w) => w * v.exposureUsd / 1e6);
          const lobRates = [0.011, 0.014, 0.009, 0.018, 0.012].map((x) => x * (v.lossFreq / 0.04));
          const wSum = weights.reduce((a, b) => a + b, 0);
          const muHat = weights.reduce((a, w, i) => a + w * lobRates[i], 0) / wSum;
          const epvHat = 0.00045 * (1 + v.lossFreq * 10);
          const vhmHat = Math.max(1e-8, weights.reduce((a, w, i) => a + w * Math.pow(lobRates[i] - muHat, 2), 0) / (4 * wSum));
          const credZ = wSum / (wSum + epvHat / vhmHat);
          const scrReliefPct = ((grossScr.totalScr - bestRes.totalScr) / grossScr.totalScr) * 100;
          const scrBump = aggScr(v.exposureUsd, v.lossFreq + 0.005, bestAttach);
          return {
            grossSolvencyScrUsd: r(grossScr.totalScr, 2),
            optimizedSolvencyScrUsd: r(bestRes.totalScr, 2),
            diversificationBenefitUsd: r(bestRes.divBenefit, 2),
            operationalRiskScrUsd: r(bestRes.scrOp, 2),
            moduleScrBreakdownUsd: bestRes.s.map((x) => r(x, 0)),
            optimalAttachmentUsd: r(bestAttach * v.exposureUsd, 0),
            minTotalCapitalCostUsd: r(bestTotalCost, 2),
            scrReliefPct: r(scrReliefPct, 3),
            empiricalBayesCredibilityZ: r(credZ, 5),
            requiredOwnFundsUsd: r(bestRes.totalScr * (v.ownFundsRatioPct / 100), 2),
            dScrPerFreqBps: r((scrBump.totalScr - bestRes.totalScr) / 50, 2),
            domainVerified: bestRes.bscr > 0 && bestRes.divBenefit > 0 && credZ > 0 && credZ <= 1
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
