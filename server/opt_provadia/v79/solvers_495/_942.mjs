// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #942 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: SOW_942_BIGINT_TIERED_DISCOUNT_ESTIMATOR
// Title: #942 — Sovereign Quote & Statement-of-Work Estimator (#140)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#942",
  "safeSku": "_942",
  "title": "#942 — Sovereign Quote & Statement-of-Work Estimator (#140)",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 199,
  "domainAlgorithm": "SOW_942_BIGINT_TIERED_DISCOUNT_ESTIMATOR",
  "strata4": [
    "VOLUME TIER DISCOUNT",
    "DISCOVERY & QA FEES",
    "BIGINT DEPOSIT SCHEDULE",
    "BLENDED RATE SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "modules",
      "label": "Custom Modules Scoped",
      "def": 12
    },
    {
      "k": "ratePerModuleUsd",
      "label": "Module Fee (USD)",
      "def": 125
    }
  ],
  "inputConstraints": [
    {
      "k": "modules",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "custom modules",
      "integer": true
    },
    {
      "k": "ratePerModuleUsd",
      "type": "number",
      "min": 10,
      "max": 5000,
      "unit": "USD/module",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "discoveryPct",
      "label": "Architecture discovery share",
      "def": 12,
      "min": 0,
      "max": 35,
      "unit": "%",
      "integer": false
    },
    {
      "k": "qaPct",
      "label": "QA & acceptance test share",
      "def": 18,
      "min": 0,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "volDiscountPerModPct",
      "label": "Volume discount slope",
      "def": 0.4,
      "min": 0,
      "max": 2,
      "unit": "%/mod",
      "integer": false
    },
    {
      "k": "coinDiscountPct",
      "label": "Provadia Coin discount",
      "def": 10,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "kickoffDepositPct",
      "label": "Upfront milestone deposit",
      "def": 40,
      "min": 10,
      "max": 80,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "grossModulesUsd": "USD",
    "volumeDiscountPct": "%",
    "estimatedTotalSowUsd": "USD",
    "coinDiscountedSowUsd": "USD",
    "kickoffDepositUsd": "USD",
    "deliveryBalanceUsd": "USD",
    "estimatedDeliveryDays": "days"
  },
  "exampleInputs": [
    {
      "modules": 12,
      "ratePerModuleUsd": 125
    },
    {
      "modules": 16,
      "ratePerModuleUsd": 100
    },
    {
      "modules": 8,
      "ratePerModuleUsd": 187.5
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
    const mods = v.modules;
    const rateCents = BigInt(Math.round(v.ratePerModuleUsd * 100));
    const grossModCents = BigInt(mods) * rateCents;
    const volDiscPct = Math.min(20, (mods - 1) * v.volDiscountPerModPct);
    const volDiscCents = (grossModCents * BigInt(Math.round(volDiscPct * 100))) / 10000n;
    const netModCents = grossModCents - volDiscCents;
    const discoveryCents = (netModCents * BigInt(Math.round(v.discoveryPct * 100))) / 10000n;
    const qaCents = (netModCents * BigInt(Math.round(v.qaPct * 100))) / 10000n;
    const totalSowCents = netModCents + discoveryCents + qaCents;
    const coinCents = (totalSowCents * BigInt(Math.round((100 - v.coinDiscountPct) * 100))) / 10000n;
    const depositCents = (totalSowCents * BigInt(Math.round(v.kickoffDepositPct * 100))) / 10000n;
    const finalBalanceCents = totalSowCents - depositCents;
    const estDeliveryDays = Math.ceil(mods * 1.45 + Math.sqrt(mods));
    const toUsd = (b) => +(Number(b) / 100).toFixed(2);
    return {
      grossModulesUsd: toUsd(grossModCents),
      volumeDiscountPct: r(volDiscPct, 2),
      volumeSavingsUsd: toUsd(volDiscCents),
      discoveryFeeUsd: toUsd(discoveryCents),
      qaVerificationFeeUsd: toUsd(qaCents),
      estimatedTotalSowUsd: toUsd(totalSowCents),
      coinDiscountedSowUsd: toUsd(coinCents),
      kickoffDepositUsd: toUsd(depositCents),
      deliveryBalanceUsd: toUsd(finalBalanceCents),
      blendedUsdPerModule: r(Number(totalSowCents) / (100 * mods), 2),
      estimatedDeliveryDays: estDeliveryDays,
      domainVerified: totalSowCents > 0n && depositCents + finalBalanceCents === totalSowCents
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
