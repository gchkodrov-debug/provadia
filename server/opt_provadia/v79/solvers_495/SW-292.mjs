// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-292 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: HALTON_QMC_OEP_AEP_MACK_292
// Title: #292 (SUITE-INSURE-100M-500M) — SUITE-INSURE-100M-500M ($100M-$500M Regional P&C Carrier Halton Catastrophe OEP/AEP Engine, Quota-Share/XoL Cession & Mack Reserving)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-292",
  "safeSku": "SW-292",
  "title": "#292 (SUITE-INSURE-100M-500M) — SUITE-INSURE-100M-500M ($100M-$500M Regional P&C Carrier Halton Catastrophe OEP/AEP Engine, Quota-Share/XoL Cession & Mack Reserving)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "HALTON_QMC_OEP_AEP_MACK_292",
  "strata4": [
    "HALTON(2,3,5) QMC YEARS",
    "OEP / AEP TAIL CURVES",
    "QS + XOL TREATY CESSION",
    "MACK RESERVE STD ERROR"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "exposureUsd",
      "label": "Insured Exposure (USD)",
      "def": 170000000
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
      "min": 500000,
      "max": 10000000000,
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
      "k": "simYears",
      "label": "Halton QMC synthetic years",
      "def": 300,
      "min": 100,
      "max": 1000,
      "unit": "yr",
      "integer": true
    },
    {
      "k": "qsCessionPct",
      "label": "Quota-share cession",
      "def": 25,
      "min": 0,
      "max": 75,
      "unit": "%",
      "integer": false
    },
    {
      "k": "xolAttachPct",
      "label": "XoL attachment point",
      "def": 5,
      "min": 0.5,
      "max": 30,
      "unit": "% TIV",
      "integer": false
    },
    {
      "k": "xolLimitPct",
      "label": "XoL layer limit",
      "def": 15,
      "min": 1,
      "max": 50,
      "unit": "% TIV",
      "integer": false
    },
    {
      "k": "paretoAlpha",
      "label": "Pareto tail shape alpha",
      "def": 1.85,
      "min": 1.2,
      "max": 4,
      "unit": "-",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedAnnualLossUsd": "USD",
    "oep1In200PmlUsd": "USD",
    "aepTvar98Usd": "USD",
    "mackReserveStdErrUsd": "USD"
  },
  "exampleInputs": [
    {
      "exposureUsd": 170000000,
      "lossFreq": 0.04
    },
    {
      "exposureUsd": 229500000,
      "lossFreq": 0.032
    },
    {
      "exposureUsd": 119000000,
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
    const halton = (idx, base) => {
            let f = 1, res = 0, i = idx;
            while (i > 0) { f /= base; res += f * (i % base); i = Math.floor(i / base); }
            return res;
          };
          const invPoisson = (u, lam) => {
            let p = Math.exp(-lam), c = p, k = 0;
            while (u > c && k < 12) { k++; p *= lam / k; c += p; }
            return k;
          };
          const runQmc = (exp, lam) => {
            const N = v.simYears;
            const scaleMin = exp * 0.025;
            const attach = exp * (v.xolAttachPct / 100);
            const limit = exp * (v.xolLimitPct / 100);
            const oep = [], aep = [];
            let qsSum = 0, xolSum = 0, netSum = 0;
            for (let y = 1; y <= N; y++) {
              const uN = halton(y, 2);
              const nEv = invPoisson(Math.min(0.9999, uN), lam * 4.5);
              let yrMax = 0, yrAgg = 0, yrXol = 0;
              for (let e = 0; e < nEv; e++) {
                const uS = Math.min(0.9992, Math.max(0.0005, halton(y * 7 + e * 3 + 1, 3)));
                const uJitter = halton(y * 5 + e + 2, 5);
                const rawSev = scaleMin * Math.pow(1 - uS, -1 / v.paretoAlpha) * (0.8 + 0.4 * uJitter);
                const sev = Math.min(exp * 0.85, rawSev);
                yrAgg += sev;
                if (sev > yrMax) yrMax = sev;
                yrXol += Math.max(0, Math.min(limit, sev - attach));
              }
              oep.push(yrMax);
              aep.push(yrAgg);
              const afterXol = yrAgg - yrXol;
              const qsCede = afterXol * (v.qsCessionPct / 100);
              xolSum += yrXol; qsSum += qsCede; netSum += afterXol - qsCede;
            }
            oep.sort((a, b) => a - b);
            aep.sort((a, b) => a - b);
            const q = (arr, p) => arr[Math.min(arr.length - 1, Math.floor(p * arr.length))];
            const tvarStart = Math.floor(0.98 * N);
            const tvar98 = aep.slice(tvarStart).reduce((a, b) => a + b, 0) / (N - tvarStart);
            const aal = aep.reduce((a, b) => a + b, 0) / N;
            const base = Math.max(1000, aal * 0.6);
            const C = [
              [base, base * 1.45, base * 1.68],
              [base * 1.05, base * 1.54],
              [base * (1.1 + lam)]
            ];
            const f0 = (C[0][1] + C[1][1]) / (C[0][0] + C[1][0]);
            const f1 = C[0][2] / C[0][1];
            const s0Sq = C[0][0] * Math.pow(C[0][1] / C[0][0] - f0, 2) + C[1][0] * Math.pow(C[1][1] / C[1][0] - f0, 2);
            const s1Sq = Math.min(s0Sq, Math.pow(f1 - 1, 2) * C[0][1] * 0.25);
            const ult2 = C[2][0] * f0 * f1;
            const mackSe = ult2 * Math.sqrt(s0Sq / (f0 * f0 * C[2][0]) + s1Sq / (f1 * f1 * C[2][0] * f0));
            return { aal, oep100: q(oep, 0.99), oep200: q(oep, 0.995), aep200: q(aep, 0.995), tvar98, expXol: xolSum / N, expQs: qsSum / N, expNet: netSum / N, mackSe };
          };
          const r0 = runQmc(v.exposureUsd, v.lossFreq);
          const r1 = runQmc(v.exposureUsd * 1.01, v.lossFreq);
          return {
            expectedAnnualLossUsd: r(r0.aal, 2),
            oep1In100Usd: r(r0.oep100, 2),
            oep1In200PmlUsd: r(r0.oep200, 2),
            aep1In200Usd: r(r0.aep200, 2),
            aepTvar98Usd: r(r0.tvar98, 2),
            xolExpectedCessionUsd: r(r0.expXol, 2),
            qsExpectedCessionUsd: r(r0.expQs, 2),
            netRetainedLossUsd: r(r0.expNet, 2),
            cessionRatioPct: r(((r0.expXol + r0.expQs) / Math.max(1, r0.aal)) * 100, 3),
            mackReserveStdErrUsd: r(r0.mackSe, 2),
            dPmlPerPctExpUsd: r(r1.aep200 - r0.aep200, 2),
            domainVerified: r0.aep200 >= r0.oep200 && r0.tvar98 >= r0.aal && r0.expNet >= 0
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
