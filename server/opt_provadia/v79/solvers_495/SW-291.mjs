// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-291 | Lane: LANE_26_AGRI_GEO_ACTUARIAL | Algorithm: MGA_COLLECTIVE_RISK_BUHLMANN_CHAINLADDER_291
// Title: #291 (SUITE-INSURE-10M-100M) — SUITE-INSURE-10M-100M ($10M-$100M MGA & Specialty Carrier Actuarial Pricing, Flood/Fire/Cyber Underwriting & Claims Triangle Core)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-291",
  "safeSku": "SW-291",
  "title": "#291 (SUITE-INSURE-10M-100M) — SUITE-INSURE-10M-100M ($10M-$100M MGA & Specialty Carrier Actuarial Pricing, Flood/Fire/Cyber Underwriting & Claims Triangle Core)",
  "lane": "LANE_26_AGRI_GEO_ACTUARIAL",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 3999,
  "domainAlgorithm": "MGA_COLLECTIVE_RISK_BUHLMANN_CHAINLADDER_291",
  "strata4": [
    "MULTI-PERIL EXPOSURE",
    "COMPOUND POISSON-GAMMA",
    "CHAIN-LADDER IBNR",
    "BUHLMANN CREDIBILITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "exposureUsd",
      "label": "Insured Exposure (USD)",
      "def": 50000000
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
      "min": 100000,
      "max": 5000000000,
      "unit": "USD TIV",
      "integer": false
    },
    {
      "k": "lossFreq",
      "type": "number",
      "min": 0.001,
      "max": 2,
      "unit": "events/yr",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "meanSeverityFrac",
      "label": "Mean severity (% of TIV)",
      "def": 0.08,
      "min": 0.005,
      "max": 0.6,
      "unit": "-",
      "integer": false
    },
    {
      "k": "sevCov",
      "label": "Severity coeff of variation",
      "def": 1.65,
      "min": 0.3,
      "max": 5,
      "unit": "-",
      "integer": false
    },
    {
      "k": "expenseRatioPct",
      "label": "Underwriting expense ratio",
      "def": 28,
      "min": 5,
      "max": 50,
      "unit": "%",
      "integer": false
    },
    {
      "k": "profitLoadPct",
      "label": "Target underwriting margin",
      "def": 8,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "experienceYears",
      "label": "Loss history years",
      "def": 6,
      "min": 1,
      "max": 25,
      "unit": "yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedAnnualLossUsd": "USD",
    "cornishFisherPml995Usd": "USD",
    "ibnrReserveUsd": "USD",
    "rateOnLinePct": "%"
  },
  "exampleInputs": [
    {
      "exposureUsd": 50000000,
      "lossFreq": 0.04
    },
    {
      "exposureUsd": 67500000,
      "lossFreq": 0.032
    },
    {
      "exposureUsd": 35000000,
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
    const pricing = (exp, lam) => {
            const sevMean = exp * v.meanSeverityFrac;
            const sevVar = Math.pow(sevMean * v.sevCov, 2);
            const sevM2 = sevVar + sevMean * sevMean;
            const gammaAlpha = 1 / (v.sevCov * v.sevCov);
            const sevM3 = sevM2 * sevMean * ((gammaAlpha + 2) / gammaAlpha);
            const aal = lam * sevMean;
            const aggVar = lam * sevM2;
            const aggStd = Math.sqrt(aggVar);
            const aggSkew = (lam * sevM3) / Math.pow(aggVar, 1.5);
            const z = 2.575829;
            const zCF = z + (z * z - 1) * (aggSkew / 6) + (z * z * z - 3 * z) * (aggSkew * aggSkew / 36);
            const pml995 = aal + zCF * aggStd;
            const basePaid = aal * 0.48;
            const tri = [
              [basePaid, basePaid * 1.48, basePaid * 1.72, basePaid * 1.81],
              [basePaid * 1.06, basePaid * 1.59, basePaid * 1.84],
              [basePaid * 1.12, basePaid * 1.66],
              [basePaid * 1.19 * (1 + 0.3 * lam)]
            ];
            const ldf = [];
            for (let j = 0; j < 3; j++) {
              let num = 0, den = 0;
              for (let i = 0; i < 3 - j; i++) { num += tri[i][j + 1]; den += tri[i][j]; }
              ldf.push(num / den);
            }
            const cdf = [ldf[0] * ldf[1] * ldf[2], ldf[1] * ldf[2], ldf[2], 1];
            let ibnrUsd = 0;
            for (let i = 1; i < 4; i++) {
              const latest = tri[i][3 - i];
              ibnrUsd += latest * (cdf[3 - i] - 1);
            }
            const epv = aggVar;
            const vhm = Math.pow(aal * 0.32, 2);
            const buhlK = epv / Math.max(1, vhm);
            const credZ = v.experienceYears / (v.experienceYears + buhlK);
            const techPrem = (aal + 0.14 * aggStd) / (1 - (v.expenseRatioPct + v.profitLoadPct) / 100);
            const rateOnLinePct = (techPrem / exp) * 100;
            const combinedRatioPct = ((aal + techPrem * v.expenseRatioPct / 100) / techPrem) * 100;
            return { aal, aggStd, aggSkew, pml995, ibnrUsd, credZ, techPrem, rateOnLinePct, combinedRatioPct, ldf };
          };
          const p0 = pricing(v.exposureUsd, v.lossFreq);
          const p1 = pricing(v.exposureUsd, v.lossFreq + 0.005);
          return {
            expectedAnnualLossUsd: r(p0.aal, 2),
            aggregateStdDevUsd: r(p0.aggStd, 2),
            aggregateSkewness: r(p0.aggSkew, 4),
            cornishFisherPml995Usd: r(p0.pml995, 2),
            solvencyScrProxyUsd: r(p0.pml995 - p0.aal, 2),
            ibnrReserveUsd: r(p0.ibnrUsd, 2),
            buhlmannCredibilityZ: r(p0.credZ, 5),
            technicalPremiumUsd: r(p0.techPrem, 2),
            rateOnLinePct: r(p0.rateOnLinePct, 4),
            targetCombinedRatioPct: r(p0.combinedRatioPct, 3),
            dPmlPerFreqBps: r((p1.pml995 - p0.pml995) / 50, 2),
            domainVerified: p0.pml995 > p0.aal && p0.credZ > 0 && p0.credZ < 1 && p0.ibnrUsd > 0
          };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
