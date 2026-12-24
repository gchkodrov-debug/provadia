// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-302 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: HS_CUSTOMS_BIGINT_CIF_TARIFF_RVC_302
// Title: #302 (SUITE-SUPPLY-100M-500M) — SUITE-SUPPLY-100M-500M ($100M-$500M WCO HS-Code Customs & Tariff Engine, Exact BigInt CIF, MPF/HMF Caps & FTA RVC% Landed Cost)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-302",
  "safeSku": "SW-302",
  "title": "#302 (SUITE-SUPPLY-100M-500M) — SUITE-SUPPLY-100M-500M ($100M-$500M WCO HS-Code Customs & Tariff Engine, Exact BigInt CIF, MPF/HMF Caps & FTA RVC% Landed Cost)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "HS_CUSTOMS_BIGINT_CIF_TARIFF_RVC_302",
  "strata4": [
    "BIGINT CIF VALUATION",
    "DUTY + HMF + MPF",
    "FTA RVC% BUILD-DOWN",
    "LANDED UNIT COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "shipments",
      "label": "Active Shipments",
      "def": 300
    },
    {
      "k": "avgMiles",
      "label": "Mean Leg Distance (mi)",
      "def": 320
    }
  ],
  "inputConstraints": [
    {
      "k": "shipments",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "entries",
      "integer": true
    },
    {
      "k": "avgMiles",
      "type": "number",
      "min": 20,
      "max": 14000,
      "unit": "mi transit",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "fobPerEntryUsd",
      "label": "Declared FOB value per customs entry",
      "def": 32500,
      "min": 10000,
      "max": 160000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "adValoremDutyPct",
      "label": "MFN HS-code duty rate",
      "def": 6.4,
      "min": 0,
      "max": 45,
      "unit": "%",
      "integer": false
    },
    {
      "k": "nonOrigMaterialPct",
      "label": "Non-originating BOM share of FOB",
      "def": 38,
      "min": 5,
      "max": 85,
      "unit": "%",
      "integer": false
    },
    {
      "k": "freightUsdPerMi",
      "label": "Container freight rate per mile",
      "def": 2.15,
      "min": 0.4,
      "max": 12,
      "unit": "USD/mi",
      "integer": false
    }
  ],
  "outputUnits": {
    "cifPerEntryUsd": "USD",
    "totalCifUsd": "USD",
    "landedCostPerEntryUsd": "USD",
    "totalLandedCostUsd": "USD",
    "ftaRvcBuildDownPct": "%"
  },
  "exampleInputs": [
    {
      "shipments": 300,
      "avgMiles": 320
    },
    {
      "shipments": 405,
      "avgMiles": 256
    },
    {
      "shipments": 210,
      "avgMiles": 480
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
    const entries = BigInt(v.shipments);
    const fobEntryCents = BigInt(Math.round(v.fobPerEntryUsd * 100));
    const freightEntryCents = BigInt(Math.round(v.avgMiles * v.freightUsdPerMi * 100));
    const insEntryCents = (fobEntryCents * 42n) / 10000n;
    const cifEntryCents = fobEntryCents + freightEntryCents + insEntryCents;
    const totalCifCents = cifEntryCents * entries;
    const dutyEntryCents = (cifEntryCents * BigInt(Math.round(v.adValoremDutyPct * 100))) / 10000n;
    const hmfEntryCents = (cifEntryCents * 125n) / 100000n;
    // MPF 0.3464% clamped inside statutory [$31.67, $614.35] range
    const rawMpfCents = (cifEntryCents * 3464n) / 1000000n;
    const mpfEntryCents = rawMpfCents < 3167n ? 3167n : (rawMpfCents > 61435n ? 61435n : rawMpfCents);
    const landedEntryCents = cifEntryCents + dutyEntryCents + hmfEntryCents + mpfEntryCents;
    const totalLandedUsd = Number(landedEntryCents * entries) / 100;
    const cifUsd = Number(cifEntryCents) / 100;
    const vnmUsd = Number(fobEntryCents) / 100 * (v.nonOrigMaterialPct / 100);
    // FTA Regional Value Content build-down uses adjusted customs value (CIF) vs VNM
    const rvcBuildDownPct = ((cifUsd - vnmUsd) / cifUsd) * 100;
    const tariffSharePct = (Number(dutyEntryCents + hmfEntryCents + mpfEntryCents) / Number(landedEntryCents)) * 100;
    const landedPerMileUsd = (Number(landedEntryCents) / 100) / v.avgMiles;
    return {
      cifPerEntryUsd: r(cifUsd, 2),
      totalCifUsd: r(Number(totalCifCents) / 100, 2),
      dutyPerEntryUsd: r(Number(dutyEntryCents) / 100, 2),
      hmfPerEntryUsd: r(Number(hmfEntryCents) / 100, 2),
      mpfPerEntryUsd: r(Number(mpfEntryCents) / 100, 2),
      landedCostPerEntryUsd: r(Number(landedEntryCents) / 100, 2),
      totalLandedCostUsd: r(totalLandedUsd, 2),
      dutyAndFeeSharePct: r(tariffSharePct, 4),
      ftaRvcBuildDownPct: r(rvcBuildDownPct, 3),
      landedUsdPerMile: r(landedPerMileUsd, 3),
      totalDutyBillUsd: r(Number(dutyEntryCents * entries) / 100, 2),
      domainVerified: landedEntryCents > cifEntryCents && rvcBuildDownPct > 0 && rvcBuildDownPct < 100
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
