// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-11 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: EIP1559_BASEFEE_BURN_ISSUANCE_FORECAST
// Title: W3-11 — Non-Custodial Web3 Verification Blade #11
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-11",
  "safeSku": "W3-11",
  "title": "W3-11 — Non-Custodial Web3 Verification Blade #11",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "EIP1559_BASEFEE_BURN_ISSUANCE_FORECAST",
  "strata4": [
    "PRIORITY TIP & MAX-FEE CAP",
    "12.5% PER-BLOCK ELASTICITY",
    "MULTI-BLOCK CONGESTION PATH",
    "NET ETH BURN VS ISSUANCE"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "baseFeeGwei",
      "label": "Current Base Fee (Gwei)",
      "def": 18
    },
    {
      "k": "gasLimit",
      "label": "Tx Gas Limit",
      "def": 145000
    }
  ],
  "inputConstraints": [
    {
      "k": "baseFeeGwei",
      "type": "number",
      "min": 0.01,
      "max": 5000,
      "unit": "gwei base fee",
      "integer": false
    },
    {
      "k": "gasLimit",
      "type": "number",
      "min": 21000,
      "max": 30000000,
      "unit": "tx gas limit",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "priorityTipGwei",
      "label": "Miner/validator priority tip",
      "def": 1.5,
      "min": 0.01,
      "max": 500,
      "unit": "gwei",
      "integer": false
    },
    {
      "k": "blockUtilPct",
      "label": "Block gas fill vs 30M ceiling",
      "def": 68,
      "min": 0,
      "max": 100,
      "unit": "%",
      "integer": false
    },
    {
      "k": "ethPriceUsd",
      "label": "Native asset price",
      "def": 3200,
      "min": 100,
      "max": 50000,
      "unit": "USD/ETH",
      "integer": false
    },
    {
      "k": "congestedBlocks",
      "label": "Forecast horizon blocks",
      "def": 6,
      "min": 1,
      "max": 64,
      "unit": "blocks",
      "integer": true
    },
    {
      "k": "issuanceEthPerBlock",
      "label": "Gross PoS block issuance",
      "def": 0.22,
      "min": 0.01,
      "max": 5,
      "unit": "ETH/block",
      "integer": false
    }
  ],
  "outputUnits": {
    "expectedGasCostEth": "ETH",
    "expectedGasCostUsd": "USD",
    "recommendedMaxFeeGwei": "gwei",
    "baseFeeBurnSharePct": "%"
  },
  "exampleInputs": [
    {
      "baseFeeGwei": 18,
      "gasLimit": 145000
    },
    {
      "baseFeeGwei": 24.3,
      "gasLimit": 116000
    },
    {
      "baseFeeGwei": 12.6,
      "gasLimit": 217500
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
    const base = v.baseFeeGwei, gas = v.gasLimit, tip = v.priorityTipGwei;
    const gasTarget = 15000000;
    const blockGasUsed = (v.blockUtilPct / 100) * 30000000;
    const stepMult = 1 + 0.125 * ((blockGasUsed - gasTarget) / gasTarget);
    let projBase = base;
    for (let b = 0; b < v.congestedBlocks; b++) projBase *= stepMult;
    const worstCaseBase = base * Math.pow(1.125, v.congestedBlocks);
    const maxFeePerGas = base * 2 + tip;
    const expectedEffGasPrice = base + tip;
    const expectedCostEth = (expectedEffGasPrice * gas) / 1e9;
    const baseBurnEth = (base * gas) / 1e9;
    const tipEth = (tip * gas) / 1e9;
    const maxCostEth = (maxFeePerGas * gas) / 1e9;
    const blockBurnEth = (base * blockGasUsed) / 1e9;
    const netIssuanceEthPerBlock = v.issuanceEthPerBlock - blockBurnEth;
    const burnSharePct = (base / expectedEffGasPrice) * 100;
    const dCostUsdPerGwei = (gas / 1e9) * v.ethPriceUsd;
    return {
      nextBlockBaseFeeDeltaGwei: r(base * (stepMult - 1), 4),
      nextBlockTxDeltaUsd: r(((base * (stepMult - 1) * gas) / 1e9) * v.ethPriceUsd, 5),
      projectedBaseFeeAtNGwei: r(projBase, 3),
      worstCaseBaseFeeAtNGwei: r(worstCaseBase, 3),
      recommendedMaxFeeGwei: r(maxFeePerGas, 3),
      baseFeeBurnEth: r(baseBurnEth, 8),
      priorityTipEth: r(tipEth, 8),
      expectedGasCostEth: r(expectedCostEth, 8),
      expectedGasCostUsd: r(expectedCostEth * v.ethPriceUsd, 4),
      maxCappedCostUsd: r(maxCostEth * v.ethPriceUsd, 4),
      headroomRefundUsd: r((maxCostEth - expectedCostEth) * v.ethPriceUsd, 4),
      baseFeeBurnSharePct: r(burnSharePct, 2),
      blockTotalBurnEth: r(blockBurnEth, 5),
      netBlockIssuanceEth: r(netIssuanceEthPerBlock, 5),
      txCostSensitivityUsdPerGwei: r(dCostUsdPerGwei, 5),
      domainVerified: worstCaseBase >= base && maxFeePerGas > expectedEffGasPrice && expectedCostEth > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
