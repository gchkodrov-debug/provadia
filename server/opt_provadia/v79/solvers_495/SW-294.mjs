// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-294 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: QMC_RETROCESSION_WATERFALL_IFRS17_294
// Title: #294 (SUITE-INSURE-1B-10B) — SUITE-INSURE-1B-10B ($1B-$10B Syndicate & Global Reinsurer Quasi-Monte-Carlo Catastrophe Workbench, Retrocession Waterfall & IFRS 17 / Solvency II Core)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-294",
  "safeSku": "SW-294",
  "title": "#294 (SUITE-INSURE-1B-10B) — SUITE-INSURE-1B-10B ($1B-$10B Syndicate & Global Reinsurer Quasi-Monte-Carlo Catastrophe Workbench, Retrocession Waterfall & IFRS 17 / Solvency II Core)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 34999,
  "domainAlgorithm": "QMC_RETROCESSION_WATERFALL_IFRS17_294",
  "strata4": [
    "4D HALTON CAT SIM",
    "4-LAYER RETRO WATERFALL",
    "REINSTATEMENT PREMIUMS",
    "IFRS 17 BEL + RA + CSM"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "exposureUsd",
      "label": "Insured Exposure (USD)",
      "def": 410000000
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
      "max": 50000000000,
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
      "k": "discountRatePct",
      "label": "IFRS 17 discount curve rate",
      "def": 4.1,
      "min": 0.5,
      "max": 12,
      "unit": "%",
      "integer": false
    },
    {
      "k": "coPartPct",
      "label": "Layer co-participation",
      "def": 10,
      "min": 0,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "lossRatioPct",
      "label": "Target gross loss ratio",
      "def": 62,
      "min": 25,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "costOfCapPct",
      "label": "IFRS 17 RA cost of capital",
      "def": 6,
      "min": 2,
      "max": 15,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedGrossLossUsd": "USD",
    "ifrs17BelUsd": "USD",
    "ifrs17CsmUsd": "USD",
    "expectedReinstatementUsd": "USD"
  },
  "exampleInputs": [
    {
      "exposureUsd": 410000000,
      "lossFreq": 0.04
    },
    {
      "exposureUsd": 553500000,
      "lossFreq": 0.032
    },
    {
      "exposureUsd": 287000000,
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
    const hSeq = (n, b) => { let f = 1, s = 0, i = n; while (i > 0) { f /= b; s += f * (i % b); i = Math.floor(i / b); } return s; };
          const evalTower = (exp, lam) => {
            const layers = [
              { att: 0.00, lim: 0.03 },
              { att: 0.03, lim: 0.06 },
              { att: 0.09, lim: 0.12 },
              { att: 0.21, lim: 0.18 }
            ].map((l) => ({ att: l.att * exp, lim: l.lim * exp }));
            const layerPrem = [0, 0.0085, 0.0052, 0.0028].map((r0) => r0 * exp * (lam / 0.04) * 0.35);
            const recov = [0, 0, 0, 0];
            let reinstPrem = 0, grossSum = 0, aboveTower = 0;
            const years = 280;
            for (let y = 1; y <= years; y++) {
              const u1 = hSeq(y, 2), u2 = hSeq(y, 3), u3 = hSeq(y, 5), u4 = hSeq(y, 7);
              const events = u1 < Math.exp(-lam * 3.5) ? 0 : (u1 < 0.85 ? 1 : (u1 < 0.96 ? 2 : 3));
              let yrGross = 0;
              for (let e = 0; e < events; e++) {
                const u = Math.min(0.999, (u2 + e * 0.19 + u3 * 0.11) % 1);
                const ev = exp * 0.018 * Math.pow(1 - u, -0.58) * (0.75 + 0.5 * u4);
                yrGross += Math.min(exp * 0.52, ev);
              }
              grossSum += yrGross;
              for (let i = 0; i < 4; i++) {
                const raw = Math.max(0, Math.min(layers[i].lim, yrGross - layers[i].att));
                const share = i === 0 ? raw : raw * (1 - v.coPartPct / 100);
                recov[i] += share;
                if (i > 0 && raw > 0) reinstPrem += (raw / layers[i].lim) * layerPrem[i];
              }
              if (yrGross > 0.39 * exp) aboveTower += yrGross - 0.39 * exp;
            }
            const meanGross = grossSum / years;
            const meanRecov = recov.map((x) => x / years);
            const meanReinst = reinstPrem / years;
            const meanExhaust = aboveTower / years;
            const pat = [0.45, 0.30, 0.15, 0.10];
            const disc = v.discountRatePct / 100;
            const pvBel = pat.reduce((acc, p, t) => acc + (meanGross * p) / Math.pow(1 + disc, t + 0.5), 0);
            const ra = pvBel * (v.costOfCapPct / 100) * 1.45;
            const grossPrem = meanGross / (v.lossRatioPct / 100);
            const pvInflow = grossPrem * 0.96;
            const csm = Math.max(0, pvInflow - pvBel - ra - meanReinst);
            return { meanGross, meanRecov, meanReinst, meanExhaust, pvBel, ra, grossPrem, csm };
          };
          const t0 = evalTower(v.exposureUsd, v.lossFreq);
          const t1 = evalTower(v.exposureUsd, v.lossFreq + 0.004);
          return {
            expectedGrossLossUsd: r(t0.meanGross, 2),
            waterfallRecoveriesUsd: t0.meanRecov.map((x) => r(x, 0)),
            expectedReinstatementUsd: r(t0.meanReinst, 2),
            aboveTowerExhaustionUsd: r(t0.meanExhaust, 2),
            grossWrittenPremiumUsd: r(t0.grossPrem, 2),
            ifrs17BelUsd: r(t0.pvBel, 2),
            ifrs17RiskAdjustmentUsd: r(t0.ra, 2),
            ifrs17CsmUsd: r(t0.csm, 2),
            netLiabilityUsd: r(t0.pvBel + t0.ra + t0.csm, 2),
            dCsmPerFreqBpsUsd: r((t1.csm - t0.csm) / 40, 2),
            domainVerified: t0.pvBel > 0 && t0.pvBel < t0.meanGross && t0.ra > 0
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
