// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-176 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: LSM_STORAGE_ERASURE_ENDURANCE_176
// Title: #176 — PROVADIA BUILT SOFTWARE #176 (SUITE #38 / SUITE-NWD1-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-176",
  "safeSku": "SW-176",
  "title": "#176 — PROVADIA BUILT SOFTWARE #176 (SUITE #38 / SUITE-NWD1-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 5999,
  "domainAlgorithm": "LSM_STORAGE_ERASURE_ENDURANCE_176",
  "strata4": [
    "TIERED CAPACITY SIZING",
    "LSM-TREE WRITE AMP",
    "RS(K,M) ERASURE CODING",
    "NVME TBW REPLACEMENT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 390000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 5999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr storage+egress",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWD1 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "hotSharePct",
      "label": "Hot NVMe tier share",
      "def": 15,
      "min": 2,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "warmSharePct",
      "label": "Warm SSD tier share",
      "def": 35,
      "min": 5,
      "max": 70,
      "unit": "%",
      "integer": false
    },
    {
      "k": "erasureDataK",
      "label": "Reed-Solomon data shards k",
      "def": 8,
      "min": 2,
      "max": 16,
      "unit": "chunks",
      "integer": true
    },
    {
      "k": "erasureParityM",
      "label": "Reed-Solomon parity shards m",
      "def": 3,
      "min": 1,
      "max": 8,
      "unit": "chunks",
      "integer": true
    },
    {
      "k": "cloudGbMonthUsd",
      "label": "Cloud object $/GB-mo",
      "def": 0.023,
      "min": 0.002,
      "max": 0.5,
      "unit": "USD/GB-mo",
      "integer": false
    },
    {
      "k": "egressUsdPerGb",
      "label": "Cloud egress tariff",
      "def": 0.08,
      "min": 0.005,
      "max": 0.5,
      "unit": "USD/GB",
      "integer": false
    },
    {
      "k": "sizeRatioT",
      "label": "LSM level size ratio T",
      "def": 10,
      "min": 2,
      "max": 20,
      "unit": "ratio",
      "integer": false
    }
  ],
  "outputUnits": {
    "usableFleetCapacityTb": "TB",
    "annualNandEndurancePb": "PB/yr",
    "rawStorageTbEliminated": "TB"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 390000,
      "perpetualUsd": 5999
    },
    {
      "annualSpendUsd": 526500,
      "perpetualUsd": 4799.2
    },
    {
      "annualSpendUsd": 273000,
      "perpetualUsd": 8998.5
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
    const storageSpend = spend * 0.62, egressSpend = spend * 0.38;
    const usableTb = storageSpend / (v.cloudGbMonthUsd * 1024 * 12);
    const monthlyEgressTb = egressSpend / (v.egressUsdPerGb * 1024 * 12);
    const hotTb = usableTb * (v.hotSharePct / 100);
    const warmTb = usableTb * (v.warmSharePct / 100);
    const lsmLevels = Math.max(2, Math.log(Math.max(10, hotTb * 1024)) / Math.log(v.sizeRatioT));
    const writeAmpLegacy = 1 + lsmLevels * (v.sizeRatioT / 2);
    const writeAmpTiered = 1 + 0.55 * lsmLevels * Math.log(v.sizeRatioT);
    const readAmp = lsmLevels * 1.18;
    const ecFactor = (v.erasureDataK + v.erasureParityM) / v.erasureDataK;
    const rawTripleReplTb = usableTb * 3;
    const rawErasureTb = usableTb * ecFactor;
    const rawTbEliminated = rawTripleReplTb - rawErasureTb;
    const dailyWritesTb = (hotTb * 0.24 + warmTb * 0.06);
    const annualNandWearPb = (dailyWritesTb * 365 * writeAmpLegacy) / 1000;
    const nvmeDriveWearCostUsd = (annualNandWearPb * 1000 / 3500) * 680;
    const egressSavedUsd = egressSpend * 0.72 - deed * 0.06;
    const rawCapexSavedUsd = rawTbEliminated * 115;
    
    return {
      usableFleetCapacityTb: r(usableTb, 2),
      monthlyEgressVolumeTb: r(monthlyEgressTb, 3),
      inferredLsmDepthLevels: r(lsmLevels, 3),
      legacyWriteAmpFactor: r(writeAmpLegacy, 3),
      sovereignWriteAmpFactor: r(writeAmpTiered, 3),
      pointLookupReadAmp: r(readAmp, 3),
      rawTripleReplicationTb: r(rawTripleReplTb, 2),
      rawErasureCodedTb: r(rawErasureTb, 2),
      rawStorageTbEliminated: r(rawTbEliminated, 2),
      annualNandEndurancePb: r(annualNandWearPb, 4),
      nvmeReplacementCostUsdYr: r(nvmeDriveWearCostUsd, 2),
      egressFeesEliminatedUsdYr: r(egressSavedUsd, 2),
      rawHardwareSavedUsd: r(rawCapexSavedUsd, 2),
      domainVerified: rawErasureTb < rawTripleReplTb && writeAmpTiered < writeAmpLegacy && egressSavedUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
