// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-206 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: TREASURY_BOND_LADDER_CONVEXITY_206
// Title: #206 — PROVADIA Software #206 (Suite #68 — SUITE-NWT2-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-206",
  "safeSku": "SW-206",
  "title": "#206 — PROVADIA Software #206 (Suite #68 — SUITE-NWT2-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 25999,
  "domainAlgorithm": "TREASURY_BOND_LADDER_CONVEXITY_206",
  "strata4": [
    "CASH-SWEEP PRINCIPAL",
    "5-RUNG YIELD CURVE",
    "DURATION + CONVEXITY",
    "DV01 RATE SHOCK SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 840000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 25999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 20000,
      "max": 500000000,
      "unit": "USD/yr freed cash",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWT2 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "yieldBasePct",
      "label": "1-yr Treasury base yield",
      "def": 4.35,
      "min": 0.25,
      "max": 15,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "curveSlopeBpsPerYr",
      "label": "Yield curve slope",
      "def": 18,
      "min": -100,
      "max": 120,
      "unit": "bps/yr",
      "integer": false
    },
    {
      "k": "couponRatePct",
      "label": "Ladder coupon rate",
      "def": 4,
      "min": 0.25,
      "max": 14,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "rateShockBps",
      "label": "Parallel rate shock",
      "def": 100,
      "min": 10,
      "max": 400,
      "unit": "bps",
      "integer": false
    }
  ],
  "outputUnits": {
    "ladderDv01UsdPerBp": "USD/bp",
    "macaulayDurationYears": "yr",
    "annualCouponIncomeUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 840000,
      "perpetualUsd": 25999
    },
    {
      "annualSpendUsd": 1134000,
      "perpetualUsd": 20799.2
    },
    {
      "annualSpendUsd": 588000,
      "perpetualUsd": 38998.5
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
    const spend = v.annualSpendUsd, deed = v.perpetualUsd;
    const freedPrincipalUsd = Math.max(1000, spend * 0.85 - deed);
    const rungs = 5;
    const capBufferTilt = Math.max(-0.22, Math.min(0.22, 0.08 - (deed / spend) * 2.2));
    const cRate = v.couponRatePct / 100;
    
    const priceLadder = (shockBps) => {
      let pvSum = 0, macNum = 0, convNum = 0, annualCoupon = 0;
      const weights = [1, 2, 3, 4, 5].map((m) => 1 + capBufferTilt * (m - 3));
      const wSum = weights.reduce((a, b) => a + b, 0);
      for (let m = 1; m <= rungs; m++) {
        const rungFace = freedPrincipalUsd * (weights[m - 1] / wSum);
        const y = Math.max(0.001, (v.yieldBasePct + (v.curveSlopeBpsPerYr * (m - 1)) / 100 + shockBps / 100) / 100);
        const cpn = rungFace * cRate;
        annualCoupon += cpn;
        for (let t = 1; t <= m; t++) {
          const cf = t === m ? cpn + rungFace : cpn;
          const pvCf = cf / Math.pow(1 + y, t);
          pvSum += pvCf;
          macNum += t * pvCf;
          convNum += t * (t + 1) * pvCf / Math.pow(1 + y, 2);
        }
      }
      const macDur = macNum / pvSum;
      const avgY = (v.yieldBasePct + (v.curveSlopeBpsPerYr * 2) / 100 + shockBps / 100) / 100;
      const modDur = macDur / (1 + avgY);
      const conv = convNum / pvSum;
      return { pvSum, macDur, modDur, conv, annualCoupon };
    };
    
    const base = priceLadder(0);
    const up = priceLadder(v.rateShockBps);
    const dn = priceLadder(-v.rateShockBps);
    const dv01Usd = (priceLadder(-1).pvSum - priceLadder(1).pvSum) / 2;
    const dy = v.rateShockBps / 10000;
    const taylorUpUsd = base.pvSum * (-base.modDur * dy + 0.5 * base.conv * dy * dy);
    const exactDropUsd = up.pvSum - base.pvSum;
    const convexityProtectionUsd = (up.pvSum + dn.pvSum - 2 * base.pvSum) / 2;
    const effectiveCarryYieldPct = (base.annualCoupon / base.pvSum) * 100;
    const netLiquidityUpliftUsd = base.annualCoupon - deed * 0.08;
    
    return {
      ladderPrincipalUsd: r(freedPrincipalUsd, 2),
      ladderMarketValueUsd: r(base.pvSum, 2),
      macaulayDurationYears: r(base.macDur, 4),
      modifiedDurationYears: r(base.modDur, 4),
      portfolioConvexity: r(base.conv, 4),
      ladderDv01UsdPerBp: r(dv01Usd, 3),
      exactShockUpDeltaUsd: r(exactDropUsd, 2),
      taylorApproxShockUpUsd: r(taylorUpUsd, 2),
      exactShockDownDeltaUsd: r(dn.pvSum - base.pvSum, 2),
      convexityGainOnShockUsd: r(convexityProtectionUsd, 2),
      annualCouponIncomeUsd: r(base.annualCoupon, 2),
      effectiveCarryYieldPct: r(effectiveCarryYieldPct, 4),
      netTreasuryCarryUsd: r(netLiquidityUpliftUsd, 2),
      domainVerified: base.pvSum > 0 && up.pvSum < base.pvSum && dn.pvSum > base.pvSum && convexityProtectionUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
