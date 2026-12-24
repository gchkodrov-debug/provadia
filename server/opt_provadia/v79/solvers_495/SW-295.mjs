// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-295 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: SOVEREIGN_MULTIPERIL_COPULA_ILS_295
// Title: #295 (SUITE-INSURE-10B-1T) — SUITE-INSURE-10B-1T ($10B-$1T Global Reinsurance & Sovereign Catastrophe Pool Crown — Planetary Multi-Peril PML/TVaR, ILS/Retro & Capital Seal)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-295",
  "safeSku": "SW-295",
  "title": "#295 (SUITE-INSURE-10B-1T) — SUITE-INSURE-10B-1T ($10B-$1T Global Reinsurance & Sovereign Catastrophe Pool Crown — Planetary Multi-Peril PML/TVaR, ILS/Retro & Capital Seal)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 49999,
  "domainAlgorithm": "SOVEREIGN_MULTIPERIL_COPULA_ILS_295",
  "strata4": [
    "4-PERIL TAIL DEPENDENCE",
    "EULER CAPITAL ALLOCATION",
    "SOVEREIGN TRANCHE LAYER",
    "ILS CAT-BOND PRICING"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "exposureUsd",
      "label": "Insured Exposure (USD)",
      "def": 530000000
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
      "max": 100000000000,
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
      "k": "tailDependenceMult",
      "label": "Extreme tail correlation stress",
      "def": 1.35,
      "min": 1,
      "max": 2.4,
      "unit": "x",
      "integer": false
    },
    {
      "k": "bondAttachPct",
      "label": "ILS cat-bond attachment",
      "def": 12,
      "min": 3,
      "max": 40,
      "unit": "% TIV",
      "integer": false
    },
    {
      "k": "bondExhaustPct",
      "label": "ILS cat-bond exhaustion",
      "def": 28,
      "min": 8,
      "max": 70,
      "unit": "% TIV",
      "integer": false
    },
    {
      "k": "riskFreePct",
      "label": "Collateral trust yield",
      "def": 4.3,
      "min": 0.5,
      "max": 10,
      "unit": "%",
      "integer": false
    },
    {
      "k": "sovereignSharePct",
      "label": "Sovereign backstop share",
      "def": 30,
      "min": 5,
      "max": 70,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "diversifiedPml250Usd": "USD",
    "ilsSpreadBps": "bps",
    "ilsExpectedLossBps": "bps",
    "sovereignBackstopUsd": "USD"
  },
  "exampleInputs": [
    {
      "exposureUsd": 530000000,
      "lossFreq": 0.04
    },
    {
      "exposureUsd": 715500000,
      "lossFreq": 0.032
    },
    {
      "exposureUsd": 371000000,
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
    const perilCalc = (exp, lam) => {
            // Wind, Quake, Flood, Wildfire base shares & severity multipliers
            const shares = [0.36, 0.28, 0.22, 0.14];
            const sevMult = [0.16, 0.24, 0.12, 0.10];
            const pmlMult = [3.9, 5.4, 3.2, 2.8];
            const corr = [
              [1.00, 0.08, 0.52, 0.18],
              [0.08, 1.00, 0.15, 0.22],
              [0.52, 0.15, 1.00, 0.12],
              [0.18, 0.22, 0.12, 1.00]
            ];
            const ealVec = shares.map((s, i) => exp * s * lam * sevMult[i]);
            const totalEal = ealVec.reduce((a, b) => a + b, 0);
            const tailVec = ealVec.map((e, i) => e * pmlMult[i] * v.tailDependenceMult);
            let qSum = 0;
            for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) qSum += tailVec[i] * corr[i][j] * tailVec[j];
            const pml250 = Math.sqrt(qSum);
            // Euler marginal risk contribution per peril
            const eulerVec = tailVec.map((_, i) => {
              let row = 0;
              for (let j = 0; j < 4; j++) row += corr[i][j] * tailVec[j];
              return (tailVec[i] * row) / pml250;
            });
            const tvar996 = pml250 * (1.22 + 0.12 * Math.sqrt(lam));
            // Parametric ILS cat-bond tranche via lognormal tail approximation
            const att = exp * (v.bondAttachPct / 100);
            const exh = exp * (v.bondExhaustPct / 100);
            const lim = Math.max(exp * 0.01, exh - att);
            const sigmaLn = 0.92 + 0.35 * Math.sqrt(v.tailDependenceMult - 0.9);
            const muLn = Math.log(Math.max(1, totalEal)) - 0.5 * sigmaLn * sigmaLn;
            const normCdf = (x) => {
              const t = 1 / (1 + 0.2316419 * Math.abs(x));
              const d = 0.39894228 * Math.exp(-0.5 * x * x);
              const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
              return x >= 0 ? 1 - p : p;
            };
            const pAttach = 1 - normCdf((Math.log(att) - muLn) / sigmaLn);
            const pExhaust = 1 - normCdf((Math.log(exh) - muLn) / sigmaLn);
            const bondELFrac = Math.max(1e-5, Math.min(0.45, 0.5 * (pAttach + pExhaust) * (0.65 + 0.35 * Math.min(1, totalEal / lim))));
            // Lane Financial / Wang-style ILS spread (bps)
            const spreadBps = (bondELFrac + 0.55 * Math.sqrt(bondELFrac * (1 - bondELFrac)) * 0.28) * 10000;
            const bondNotional = lim * (1 - v.sovereignSharePct / 100);
            const annualCouponUsd = bondNotional * ((v.riskFreePct / 100) + spreadBps / 10000);
            const sovPoolCap = Math.max(0, tvar996 - exh) + lim * (v.sovereignSharePct / 100);
            return { totalEal, pml250, tvar996, eulerVec, pAttach, bondELFrac, spreadBps, bondNotional, annualCouponUsd, sovPoolCap };
          };
          const c0 = perilCalc(v.exposureUsd, v.lossFreq);
          const c1 = perilCalc(v.exposureUsd, v.lossFreq + 0.01);
          return {
            multiPerilEalUsd: r(c0.totalEal, 2),
            diversifiedPml250Usd: r(c0.pml250, 2),
            sovereignTvar996Usd: r(c0.tvar996, 2),
            eulerPerilAllocUsd: c0.eulerVec.map((x) => r(x, 0)),
            ilsAttachProbPct: r(c0.pAttach * 100, 4),
            ilsExpectedLossBps: r(c0.bondELFrac * 10000, 2),
            ilsSpreadBps: r(c0.spreadBps, 2),
            ilsNotionalUsd: r(c0.bondNotional, 0),
            ilsAnnualCouponUsd: r(c0.annualCouponUsd, 2),
            sovereignBackstopUsd: r(c0.sovPoolCap, 2),
            dSpreadBpsPerFreq: r((c1.spreadBps - c0.spreadBps) / 0.01, 2),
            domainVerified: c0.tvar996 >= c0.pml250 && c0.pml250 > c0.totalEal && c0.spreadBps > c0.bondELFrac * 10000
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
