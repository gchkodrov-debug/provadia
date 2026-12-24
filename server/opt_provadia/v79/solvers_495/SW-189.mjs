// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-189 | Lane: LANE_12_INSTITUTIONAL_WEB3 | Algorithm: GEOMETRIC_TWAP_MEDIANIZER_ORACLE_SEC_189
// Title: #189 — PROVADIA BUILT SOFTWARE #189 (SUITE #51 / SUITE-W3M2-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-189",
  "safeSku": "SW-189",
  "title": "#189 — PROVADIA BUILT SOFTWARE #189 (SUITE #51 / SUITE-W3M2-100)",
  "lane": "LANE_12_INSTITUTIONAL_WEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "PURE_WEB3",
  "priceUsd": 14999,
  "domainAlgorithm": "GEOMETRIC_TWAP_MEDIANIZER_ORACLE_SEC_189",
  "strata4": [
    "GEOM-MEAN TWAP INVERSION",
    "MULTI-BLOCK ARB BLEED",
    "MEDIANIZER DISPERSION",
    "EXPLOIT PROFIT RATIO"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "poolLiquidityUsd",
      "label": "Reserve Pool Depth (USD)",
      "def": 41000000
    },
    {
      "k": "swapInputUsd",
      "label": "Settlement Trade Size (USD)",
      "def": 15250
    }
  ],
  "inputConstraints": [
    {
      "k": "poolLiquidityUsd",
      "type": "number",
      "min": 10000,
      "max": 1000000000000,
      "unit": "USD TWAP anchor pool TVL",
      "integer": false
    },
    {
      "k": "swapInputUsd",
      "type": "number",
      "min": 1,
      "max": 10000000000,
      "unit": "USD target borrow exploit size",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "targetTwapShiftBps",
      "label": "Desired TWAP shift to attack",
      "def": 350,
      "min": 25,
      "max": 5000,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "windowBlocksW",
      "label": "TWAP window length W",
      "def": 30,
      "min": 4,
      "max": 300,
      "unit": "blocks",
      "integer": true
    },
    {
      "k": "manipBlocksK",
      "label": "Blocks attacker holds spot",
      "def": 3,
      "min": 1,
      "max": 30,
      "unit": "blocks",
      "integer": true
    },
    {
      "k": "oracleFeedsN",
      "label": "Medianizer price feed count",
      "def": 7,
      "min": 3,
      "max": 31,
      "unit": "feeds",
      "integer": true
    }
  ],
  "outputUnits": {
    "spotPushCapitalUsd": "USD",
    "totalManipulationCostUsd": "USD",
    "medianizerStdErrBps": "bps"
  },
  "exampleInputs": [
    {
      "poolLiquidityUsd": 41000000,
      "swapInputUsd": 15250
    },
    {
      "poolLiquidityUsd": 55350000,
      "swapInputUsd": 12200
    },
    {
      "poolLiquidityUsd": 28700000,
      "swapInputUsd": 22875
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.manipBlocksK >= v.windowBlocksW) return 'manipBlocksK must be smaller than windowBlocksW';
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
    const effTargetBps = v.targetTwapShiftBps * (1 + 2.2 * Math.sqrt(v.swapInputUsd / v.poolLiquidityUsd));
    const rTwap = 1 + effTargetBps / 10000;
    const reqSpotMult = Math.pow(rTwap, v.windowBlocksW / v.manipBlocksK);
    const halfPool = v.poolLiquidityUsd * 0.5;
    const reqSpotCapitalUsd = halfPool * (Math.sqrt(reqSpotMult) - 1);
    const blockArbBleedRate = 0.003 + 0.04 * (v.swapInputUsd / v.poolLiquidityUsd);
    const totalArbLossUsd = reqSpotCapitalUsd * (1 - Math.exp(-blockArbBleedRate * v.manipBlocksK));
    const tipBribeGuard = reqSpotCapitalUsd * 0.0012 * v.manipBlocksK;
    const totalAttackCostUsd = totalArbLossUsd + tipBribeGuard;
    const potentialExploitUsd = v.swapInputUsd * (effTargetBps / 10000) * 1.8;
    const securityMultiple = totalAttackCostUsd / Math.max(1e-6, potentialExploitUsd);
    const feedSigmaBps = 8 + 150 * Math.sqrt(v.swapInputUsd / v.poolLiquidityUsd);
    const medianStdErrBps = feedSigmaBps * Math.sqrt(Math.PI / (2 * v.oracleFeedsN));
    const stalenessDriftBps = 55 * Math.sqrt((v.windowBlocksW * 12) / (365 * 86400)) * 10000;
    return {
      effectiveTargetShiftBps: r(effTargetBps, 4),
      requiredSpotMultiplier: r(reqSpotMult, 4),
      spotPushCapitalUsd: r(reqSpotCapitalUsd, 2),
      multiBlockArbBleedUsd: r(totalArbLossUsd, 2),
      arbBleedPerBlockUsd: r(totalArbLossUsd / v.manipBlocksK, 2),
      totalManipulationCostUsd: r(totalAttackCostUsd, 2),
      potentialExploitGainUsd: r(potentialExploitUsd, 4),
      oracleSecurityMultiple: r(securityMultiple, 3),
      feedDispersionBps: r(feedSigmaBps, 4),
      medianizerStdErrBps: r(medianStdErrBps, 4),
      twapStalenessDriftBps: r(stalenessDriftBps + feedSigmaBps * 0.1, 4),
      domainVerified: reqSpotMult > 1 && totalAttackCostUsd > 0 && reqSpotCapitalUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
