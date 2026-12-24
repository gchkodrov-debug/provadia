// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-09 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: MYERSON_SECOND_PRICE_LOGNORMAL_RESERVE
// Title: HY-09 — Hyper-Creator Deterministic Blade #09
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-09",
  "safeSku": "HY-09",
  "title": "HY-09 — Hyper-Creator Deterministic Blade #09",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "MYERSON_SECOND_PRICE_LOGNORMAL_RESERVE",
  "strata4": [
    "LOG-NORMAL BIDDERS",
    "EXACT ORDER-STAT INTEGRAL",
    "GOLDEN-SECTION OPTIMUM",
    "YIELD & ELASTICITY"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "adRequests",
      "label": "Daily Ad Pod Requests",
      "def": 45000
    },
    {
      "k": "floorCpmUsd",
      "label": "Reserve Floor CPM (USD)",
      "def": 14.5
    }
  ],
  "inputConstraints": [
    {
      "k": "adRequests",
      "type": "number",
      "min": 100,
      "max": 100000000,
      "unit": "requests/day",
      "integer": true
    },
    {
      "k": "floorCpmUsd",
      "type": "number",
      "min": 0.5,
      "max": 120,
      "unit": "USD CPM",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "bidMedianUsd",
      "label": "Median bidder CPM",
      "def": 12.5,
      "min": 1,
      "max": 100,
      "unit": "USD CPM",
      "integer": false
    },
    {
      "k": "bidSigmaLog",
      "label": "Log-bid volatility",
      "def": 0.58,
      "min": 0.15,
      "max": 1.4,
      "unit": "sigma",
      "integer": false
    },
    {
      "k": "biddersPerAuction",
      "label": "Concurrent DSP bidders",
      "def": 4,
      "min": 1,
      "max": 20,
      "unit": "bidders",
      "integer": true
    },
    {
      "k": "adServeCostCpmUsd",
      "label": "Ad-server fee CPM",
      "def": 0.18,
      "min": 0,
      "max": 5,
      "unit": "USD CPM",
      "integer": false
    },
    {
      "k": "timeoutRatePct",
      "label": "Header-bidder timeout rate",
      "def": 3.5,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "dailyNetYieldUsd": "USD/day",
    "floorGapFromOptUsd": "USD CPM",
    "expectedEcpmAllReqsUsd": "USD CPM"
  },
  "exampleInputs": [
    {
      "adRequests": 45000,
      "floorCpmUsd": 14.5
    },
    {
      "adRequests": 60750,
      "floorCpmUsd": 11.6
    },
    {
      "adRequests": 31500,
      "floorCpmUsd": 21.75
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
    const erf = (x) => {
      const s = x < 0 ? -1 : 1, a = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * a);
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
      return s * y;
    };
    const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
    const mu = Math.log(v.bidMedianUsd), sig = v.bidSigmaLog, n = v.biddersPerAuction;
    const F = (x) => x <= 0 ? 0 : Phi((Math.log(x) - mu) / sig);
    const auctionRev = (rFloor) => {
      const Fr = F(rFloor);
      const fill = 1 - Math.pow(Fr, n);
      const hi = Math.exp(mu + 4.2 * sig);
      const pTwoOrMore = 1 - Math.pow(Fr, n) - n * (1 - Fr) * Math.pow(Fr, n - 1);
      let tail = 0;
      const steps = 48;
      const dx = Math.max(0, hi - rFloor) / steps;
      if (dx > 0) {
        for (let i = 0; i < steps; i++) {
          const x = rFloor + (i + 0.5) * dx;
          const Fx = F(x);
          const pSecondGtX = 1 - Math.pow(Fx, n) - n * (1 - Fx) * Math.pow(Fx, n - 1);
          tail += pSecondGtX * dx;
        }
      }
      const eRevCpm = rFloor * fill + tail;
      return { fill, eRevCpm, pTwoOrMore, clearIfFilled: fill > 1e-9 ? eRevCpm / fill : rFloor };
    };
    const liveReqs = v.adRequests * (1 - v.timeoutRatePct / 100);
    const cur = auctionRev(v.floorCpmUsd);
    const curPlus = auctionRev(v.floorCpmUsd + 0.5);
    let lo = 0.5, hiR = Math.min(180, Math.exp(mu + 2.5 * sig));
    const gr = (Math.sqrt(5) - 1) / 2;
    let c = hiR - gr * (hiR - lo), d = lo + gr * (hiR - lo);
    for (let i = 0; i < 28; i++) {
      if (auctionRev(c).eRevCpm < auctionRev(d).eRevCpm) { lo = c; c = d; d = lo + gr * (hiR - lo); }
      else { hiR = d; d = c; c = hiR - gr * (hiR - lo); }
    }
    const optFloor = (lo + hiR) / 2;
    const opt = auctionRev(optFloor);
    const filledImps = liveReqs * cur.fill;
    const netDailyUsd = (liveReqs / 1000) * cur.eRevCpm - (filledImps / 1000) * v.adServeCostCpmUsd;
    const optDailyUsd = (liveReqs / 1000) * opt.eRevCpm - (liveReqs * opt.fill / 1000) * v.adServeCostCpmUsd;
    return {
      liveAuctionRequests: Math.round(liveReqs),
      filledImpressions: Math.round(filledImps),
      fillRatePct: r(cur.fill * 100, 2),
      clearingCpmIfFilledUsd: r(cur.clearIfFilled, 3),
      expectedEcpmAllReqsUsd: r(cur.eRevCpm, 3),
      competitiveBidDepthPct: r(cur.pTwoOrMore * 100, 2),
      dailyNetYieldUsd: r(netDailyUsd, 2),
      monthlyNetYieldUsd: r(netDailyUsd * 30, 2),
      floorGapFromOptUsd: r(v.floorCpmUsd - optFloor, 2),
      optimalDailyYieldUsd: r(optDailyUsd, 2),
      floorOptimizationUpliftPct: r(((optDailyUsd - netDailyUsd) / Math.max(0.01, Math.abs(netDailyUsd))) * 100, 2),
      fillElasticityPctPer50c: r((curPlus.fill - cur.fill) * 100, 3),
      domainVerified: cur.fill >= 0 && cur.fill <= 1 && opt.eRevCpm + 1e-6 >= cur.eRevCpm
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
