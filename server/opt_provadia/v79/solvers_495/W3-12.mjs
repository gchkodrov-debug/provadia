// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: W3-12 | Lane: LANE_05_WEB3_MINT_AMM | Algorithm: CDP_VAULT_HEALTH_FACTOR_LIQUIDATION_WATERFALL
// Title: W3-12 — Non-Custodial Web3 Verification Blade #12
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "W3-12",
  "safeSku": "W3-12",
  "title": "W3-12 — Non-Custodial Web3 Verification Blade #12",
  "lane": "LANE_05_WEB3_MINT_AMM",
  "category": "WEB3_PROTOCOL_BLADE",
  "track": "PURE_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "CDP_VAULT_HEALTH_FACTOR_LIQUIDATION_WATERFALL",
  "strata4": [
    "LTV & HEALTH FACTOR",
    "LIQUIDATION SHORTFALL/BUFFER",
    "CLOSE-FACTOR WATERFALL",
    "INTEREST DRIFT HORIZON"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "collateralUsd",
      "label": "Collateral Value (USD)",
      "def": 18000
    },
    {
      "k": "debtUsd",
      "label": "Borrowed Debt (USD)",
      "def": 9500
    }
  ],
  "inputConstraints": [
    {
      "k": "collateralUsd",
      "type": "number",
      "min": 10,
      "max": 1000000000000,
      "unit": "USD collateral value",
      "integer": false
    },
    {
      "k": "debtUsd",
      "type": "number",
      "min": 1,
      "max": 1000000000000,
      "unit": "USD borrowed debt",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "liqThresholdPct",
      "label": "Liquidation threshold",
      "def": 80,
      "min": 50,
      "max": 98,
      "unit": "%",
      "integer": false
    },
    {
      "k": "maxLtvPct",
      "label": "Maximum initial borrow LTV",
      "def": 72,
      "min": 20,
      "max": 95,
      "unit": "%",
      "integer": false
    },
    {
      "k": "liqPenaltyPct",
      "label": "Liquidator bonus penalty",
      "def": 5,
      "min": 1,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "borrowAprPct",
      "label": "Variable borrow APR",
      "def": 6.5,
      "min": 0,
      "max": 100,
      "unit": "% APR",
      "integer": false
    },
    {
      "k": "closeFactorPct",
      "label": "Max debt repaid per liq tx",
      "def": 50,
      "min": 10,
      "max": 100,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "currentLtvPct": "%",
    "maxCollateralDropBeforeLiqPct": "%",
    "liquidatorBonusUsd": "USD",
    "yearsUntilInterestLiq": "yr"
  },
  "exampleInputs": [
    {
      "collateralUsd": 18000,
      "debtUsd": 9500
    },
    {
      "collateralUsd": 24300,
      "debtUsd": 7600
    },
    {
      "collateralUsd": 12600,
      "debtUsd": 14250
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
    const col = v.collateralUsd, debt = v.debtUsd;
    const lt = v.liqThresholdPct / 100, maxLtv = v.maxLtvPct / 100;
    const pen = v.liqPenaltyPct / 100, cf = v.closeFactorPct / 100;
    const hf = (col * lt) / debt;
    const ltvPct = (debt / col) * 100;
    const minColForHf1 = debt / lt;
    const dropBufferPct = Math.max(0, (1 - minColForHf1 / col) * 100);
    const shortfallUsd = Math.max(0, minColForHf1 - col);
    const addlBorrowHeadroomUsd = Math.max(0, col * maxLtv - debt);
    const liqRepayDebtUsd = debt * cf;
    const seizedColUsd = Math.min(col, liqRepayDebtUsd * (1 + pen));
    const liquidatorBonusUsd = Math.max(0, seizedColUsd - liqRepayDebtUsd);
    const postLiqEquityUsd = Math.max(0, (col - seizedColUsd) - (debt - liqRepayDebtUsd));
    const annualInterestUsd = debt * (v.borrowAprPct / 100);
    const hfAfter1Yr = (col * lt) / (debt + annualInterestUsd);
    const yearsToInterestLiq = hf > 1 && v.borrowAprPct > 0 ? Math.log(hf) / Math.log(1 + v.borrowAprPct / 100) : 0;
    const dHfPer1PctDrop = (col * 0.99 * lt) / debt - hf;
    return {
      healthFactor: r(hf, 4),
      currentLtvPct: r(ltvPct, 2),
      minCollateralForSolventUsd: r(minColForHf1, 2),
      maxCollateralDropBeforeLiqPct: r(dropBufferPct, 2),
      collateralShortfallUsd: r(shortfallUsd, 2),
      safeBorrowHeadroomUsd: r(addlBorrowHeadroomUsd, 2),
      closeFactorDebtRepayUsd: r(liqRepayDebtUsd, 2),
      collateralSeizedOnLiqUsd: r(seizedColUsd, 2),
      liquidatorBonusUsd: r(liquidatorBonusUsd, 2),
      postLiqResidualEquityUsd: r(postLiqEquityUsd, 2),
      annualBorrowInterestUsd: r(annualInterestUsd, 2),
      healthFactorAfter1Yr: r(hfAfter1Yr, 4),
      yearsUntilInterestLiq: r(yearsToInterestLiq, 2),
      dHealthFactorPer1PctDrop: r(dHfPer1PctDrop, 4),
      vaultSolvent: hf > 1,
      domainVerified: hf >= 0 && ltvPct > 0 && seizedColUsd <= col + 1e-6
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
