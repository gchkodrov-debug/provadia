// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: WA06-QUOTE-GROWTH | Lane: LANE_28_AI_AST_FOUNDRY | Algorithm: WA06_GROWTH_PERT_INTEGRATION_SOW
// Title: WA06 Custom Software Factory — Multi-Module Enterprise Department Build
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "WA06-QUOTE-GROWTH",
  "safeSku": "WA06-QUOTE-GROWTH",
  "title": "WA06 Custom Software Factory — Multi-Module Enterprise Department Build",
  "lane": "LANE_28_AI_AST_FOUNDRY",
  "category": "WA06_CUSTOM_QUOTE",
  "track": "NON_WEB3",
  "priceUsd": 4999,
  "domainAlgorithm": "WA06_GROWTH_PERT_INTEGRATION_SOW",
  "strata4": [
    "API INTEGRATION GRAPH",
    "PERT 3-POINT SCHEDULE",
    "BIGINT SOW + RESERVE",
    "GROWTH QUOTE SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "modulesCount",
      "label": "Department Modules",
      "def": 35
    },
    {
      "k": "sprints",
      "label": "Delivery Sprints",
      "def": 5
    }
  ],
  "inputConstraints": [
    {
      "k": "modulesCount",
      "type": "number",
      "min": 5,
      "max": 300,
      "unit": "department modules",
      "integer": true
    },
    {
      "k": "sprints",
      "type": "number",
      "min": 1,
      "max": 52,
      "unit": "2-week sprints",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "externalConnectors",
      "label": "Third-party API bridges",
      "def": 6,
      "min": 1,
      "max": 40,
      "unit": "",
      "integer": true
    },
    {
      "k": "basePricePerModUsd",
      "label": "Base module price",
      "def": 142.83,
      "min": 40,
      "max": 1000,
      "unit": "USD/module",
      "integer": false
    },
    {
      "k": "coinDiscountPct",
      "label": "Coin discount %",
      "def": 10,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "pertExpectedHours": "hrs",
    "p95BufferedHours": "hrs",
    "studioQuoteUsd": "USD",
    "provadiaCoinQuoteUsd": "USD",
    "burnRatePerSprintUsd": "USD/sprint"
  },
  "exampleInputs": [
    {
      "modulesCount": 35,
      "sprints": 5
    },
    {
      "modulesCount": 47,
      "sprints": 4
    },
    {
      "modulesCount": 25,
      "sprints": 8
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
    const mods = v.modulesCount, sp = v.sprints;
    const integrationFactor = Math.log2(1 + mods) * (1 + v.externalConnectors * 0.08);
    const optHrs = mods * 10;
    const likelyHrs = mods * 14 + v.externalConnectors * 12;
    const pessHrs = mods * 22 + v.externalConnectors * 24 + sp * 4;
    const pertMeanHrs = (optHrs + 4 * likelyHrs + pessHrs) / 6;
    const pertSigmaHrs = (pessHrs - optHrs) / 6;
    const p95Hrs = pertMeanHrs + 1.645 * pertSigmaHrs;
    const baseCents = BigInt(mods) * BigInt(Math.round(v.basePricePerModUsd * 100));
    const integCents = BigInt(Math.round(integrationFactor * 12500));
    const reserveBps = BigInt(Math.min(3500, Math.round((pertSigmaHrs / pertMeanHrs) * 10000)));
    const reserveCents = (baseCents * reserveBps) / 10000n;
    const studioTotalCents = baseCents + integCents + reserveCents;
    const coinTotalCents = (studioTotalCents * BigInt(Math.round((100 - v.coinDiscountPct) * 100))) / 10000n;
    const toUsd = (b) => +(Number(b) / 100).toFixed(2);
    return {
      integrationComplexityScore: r(integrationFactor, 3),
      pertExpectedHours: r(pertMeanHrs, 2),
      pertSigmaHours: r(pertSigmaHrs, 2),
      p95BufferedHours: r(p95Hrs, 2),
      qaTestCaseCount: Math.round(mods * 14 + v.externalConnectors * 18),
      baseModulesUsd: toUsd(baseCents),
      integrationFeeUsd: toUsd(integCents),
      contingencyReserveUsd: toUsd(reserveCents),
      studioQuoteUsd: toUsd(studioTotalCents),
      provadiaCoinQuoteUsd: toUsd(coinTotalCents),
      burnRatePerSprintUsd: toUsd(studioTotalCents / BigInt(sp)),
      domainVerified: p95Hrs > pertMeanHrs && studioTotalCents >= baseCents
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
