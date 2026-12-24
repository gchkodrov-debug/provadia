// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-10 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: NAKAMOTO_ROSENFELD_FINALITY_SECURITY_BUDGET
// Title: W3-10 — Non-Custodial Web3 Verification Blade #10
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-10",
  "safeSku": "W3-10",
  "title": "W3-10 — Non-Custodial Web3 Verification Blade #10",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "NAKAMOTO_ROSENFELD_FINALITY_SECURITY_BUDGET",
  "strata4": [
    "STALE RATE & HASH RATIO",
    "EXACT POISSON DOUBLE-SPEND",
    "SECURITY BITS & LOG10 RISK",
    "MIN-CONFIRMATION SEARCH"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "blockTimeSec",
      "label": "Source Block Time (s)",
      "def": 12
    },
    {
      "k": "confirmations",
      "label": "Required Confirmations",
      "def": 32
    }
  ],
  "inputConstraints": [
    {
      "k": "blockTimeSec",
      "type": "number",
      "min": 0.2,
      "max": 600,
      "unit": "s block interval",
      "integer": false
    },
    {
      "k": "confirmations",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "confirmation blocks",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "attackerHashShare",
      "label": "Adversary hash/stake share q",
      "def": 0.2,
      "min": 0.01,
      "max": 0.49,
      "unit": "fraction",
      "integer": false
    },
    {
      "k": "transferValueUsd",
      "label": "Settlement value at risk",
      "def": 25000,
      "min": 10,
      "max": 100000000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "blockRewardUsd",
      "label": "Block subsidy + fee reward",
      "def": 6000,
      "min": 1,
      "max": 10000000,
      "unit": "USD/block",
      "integer": false
    },
    {
      "k": "propDelaySec",
      "label": "Network block propagation delay",
      "def": 0.6,
      "min": 0.01,
      "max": 30,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {
    "finalityLatencySec": "s",
    "staleBlockRatePct": "%",
    "securityBits": "bits",
    "honestWorkCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "blockTimeSec": 12,
      "confirmations": 32
    },
    {
      "blockTimeSec": 16.2,
      "confirmations": 26
    },
    {
      "blockTimeSec": 8.4,
      "confirmations": 48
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
    const bt = v.blockTimeSec, z = v.confirmations;
    const staleFrac = 1 - Math.exp(-v.propDelaySec / bt);
    const q = Math.min(0.495, v.attackerHashShare / Math.max(0.5, 1 - staleFrac * 0.5));
    const p = 1 - q;
    const nakamoto = (conf) => {
      const lam = (conf * q) / p;
      let sum = 1;
      let logFact = 0;
      for (let k = 0; k <= conf; k++) {
        if (k > 0) logFact += Math.log(k);
        const poisson = Math.exp(k * Math.log(lam) - lam - logFact);
        sum -= poisson * (1 - Math.pow(q / p, conf - k));
      }
      return Math.max(1e-300, Math.min(1, sum));
    };
    const reorgProb = nakamoto(z);
    const nextProb = nakamoto(z + 1);
    const latencySec = bt * z;
    const securityBits = -Math.log2(reorgProb);
    const expLossUsd = reorgProb * v.transferValueUsd;
    const attackMiningCostUsd = z * v.blockRewardUsd * (q / p);
    const econRatio = attackMiningCostUsd / v.transferValueUsd;
    let minConf1e6 = 1;
    while (minConf1e6 < 500 && nakamoto(minConf1e6) > 1e-6) minConf1e6++;
    let minConf1e9 = minConf1e6;
    while (minConf1e9 < 500 && nakamoto(minConf1e9) > 1e-9) minConf1e9++;
    const marginalGainBits = -Math.log2(nextProb) - securityBits;
    const blocksPerHour = 3600 / bt;
    return {
      finalityLatencySec: r(latencySec, 2),
      finalityLatencyMin: r(latencySec / 60, 3),
      staleBlockRatePct: r(staleFrac * 100, 3),
      effectiveAttackerShare: r(q, 4),
      nakamotoReorgProb: sig(reorgProb, 5),
      log10ReorgRisk: r(Math.log10(reorgProb), 3),
      securityBits: r(securityBits, 2),
      expectedDoubleSpendLossUsd: sig(expLossUsd, 5),
      honestWorkCostUsd: r(attackMiningCostUsd, 2),
      economicSecurityMultiple: r(econRatio, 3),
      minConfirmationsFor1e6: minConf1e6,
      minConfirmationsFor1e9: minConf1e9,
      marginalBitsPerBlock: r(marginalGainBits, 4),
      throughputBlocksPerHour: r(blocksPerHour, 2),
      domainVerified: reorgProb >= 0 && reorgProb <= 1 && nextProb <= reorgProb && latencySec > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
