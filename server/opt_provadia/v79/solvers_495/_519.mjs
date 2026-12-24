// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #519 | Lane: LANE_23_GLOBAL_ERP_LEDGER | Algorithm: MULTI_CURRENCY_MICROUNIT_BIGINT_FX_DESK_519
// Title: #519 — Deterministic Fixed-Point Ledger & Multi-Currency Desk
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#519",
  "safeSku": "_519",
  "title": "#519 — Deterministic Fixed-Point Ledger & Multi-Currency Desk",
  "lane": "LANE_23_GLOBAL_ERP_LEDGER",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 189,
  "domainAlgorithm": "MULTI_CURRENCY_MICROUNIT_BIGINT_FX_DESK_519",
  "strata4": [
    "MICRO-UNIT BIGINT SCALE",
    "SPREAD & BANKER ROUND",
    "TRIANGULAR GBP CROSS",
    "90D FORWARD + VAT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "amountUsd",
      "label": "Base Amount (USD)",
      "def": 12500
    },
    {
      "k": "fxRateEur",
      "label": "USD->EUR Rate",
      "def": 0.92
    }
  ],
  "inputConstraints": [
    {
      "k": "amountUsd",
      "type": "number",
      "min": 1,
      "max": 500000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "fxRateEur",
      "type": "number",
      "min": 0.4,
      "max": 2,
      "unit": "EUR/USD",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "fxSpreadBps",
      "label": "Dealer bid-ask half-spread",
      "def": 18,
      "min": 0,
      "max": 250,
      "unit": "bps",
      "integer": false
    },
    {
      "k": "usdGbpRate",
      "label": "USD to GBP reference spot",
      "def": 0.788,
      "min": 0.4,
      "max": 1.4,
      "unit": "GBP/USD",
      "integer": false
    },
    {
      "k": "gbpEurRate",
      "label": "GBP to EUR reference spot",
      "def": 1.169,
      "min": 0.7,
      "max": 1.9,
      "unit": "EUR/GBP",
      "integer": false
    },
    {
      "k": "usdRatePct",
      "label": "USD 90d money-market yield",
      "def": 4.85,
      "min": 0,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "eurRatePct",
      "label": "EUR 90d money-market yield",
      "def": 3.15,
      "min": 0,
      "max": 15,
      "unit": "%",
      "integer": false
    },
    {
      "k": "vatPct",
      "label": "Invoice VAT reserve rate",
      "def": 20,
      "min": 0,
      "max": 30,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "eurNetConverted": "EUR",
    "fxSpreadCostEur": "EUR",
    "triangularCrossEur": "EUR",
    "roundtripReturnedUsd": "USD",
    "vatReserveEur": "EUR"
  },
  "exampleInputs": [
    {
      "amountUsd": 12500,
      "fxRateEur": 0.92
    },
    {
      "amountUsd": 16875,
      "fxRateEur": 0.736
    },
    {
      "amountUsd": 8750,
      "fxRateEur": 1.38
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
    // Exact fixed-point micro-unit ledger (1 unit = 1,000,000n micro-currency)
    const SCALE = 1000000n;
    const usdMicro = BigInt(Math.round(v.amountUsd * 1e6));
    const spotRateMicro = BigInt(Math.round(v.fxRateEur * 1e6));
    const effRateMicro = (spotRateMicro * BigInt(10000 - Math.round(v.fxSpreadBps))) / 10000n;
    const grossEurMicro = (usdMicro * spotRateMicro) / SCALE;
    const netEurMicro = (usdMicro * effRateMicro) / SCALE;
    const spreadCostEurMicro = grossEurMicro - netEurMicro;
    // Exact USD cents conversion + banker's rounding residual check (micro-EUR)
    const netEurCentsFloor = netEurMicro / 10000n;
    const remMicroEur = netEurMicro % 10000n;
    const eurCentsBanker = remMicroEur > 5000n || (remMicroEur === 5000n && (netEurCentsFloor & 1n) === 1n)
      ? netEurCentsFloor + 1n : netEurCentsFloor;
    const roundResidualMicro = netEurMicro - eurCentsBanker * 10000n;
    // Triangular cross-rate check: USD -> GBP -> EUR vs direct USD -> EUR
    const crossUsdEur = v.usdGbpRate * v.gbpEurRate;
    const crossEur = v.amountUsd * crossUsdEur;
    const triBasisBps = ((crossUsdEur - v.fxRateEur) / v.fxRateEur) * 10000;
    // Inverse roundtrip slippage (EUR -> USD at reciprocal spread)
    const backUsd = (Number(netEurMicro) / 1e6) / (v.fxRateEur * (1 + v.fxSpreadBps / 10000));
    // Covered interest parity 90-day forward USD->EUR rate
    const fwd90dRate = v.fxRateEur * ((1 + (v.eurRatePct / 100) * (90 / 360)) / (1 + (v.usdRatePct / 100) * (90 / 360)));
    const vatReserveEur = (Number(netEurMicro) / 1e6) * (v.vatPct / 100);
    const sensEurPerBps = v.amountUsd * v.fxRateEur * 0.0001;
    return {
      usdMicroLedger: usdMicro.toString(),
      eurNetConverted: r(Number(netEurMicro) / 1e6, 2),
      eurBankerRoundedCents: Number(eurCentsBanker),
      fxSpreadCostEur: r(Number(spreadCostEurMicro) / 1e6, 4),
      bankerRoundResidualMicroEur: Number(roundResidualMicro),
      triangularCrossEur: r(crossEur, 2),
      triangularBasisBps: r(triBasisBps, 2),
      roundtripReturnedUsd: r(backUsd, 2),
      roundtripSlippageUsd: r(v.amountUsd - backUsd, 2),
      forward90dRateEurUsd: r(fwd90dRate, 6),
      vatReserveEur: r(vatReserveEur, 2),
      eurSensPer1Bps: r(sensEurPerBps, 4),
      domainVerified: usdMicro > 0n && netEurMicro < grossEurMicro && backUsd < v.amountUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
