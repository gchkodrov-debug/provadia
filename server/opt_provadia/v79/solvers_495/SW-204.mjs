// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-204 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: TELECOM_5G_LINK_BUDGET_SHANNON_204
// Title: #204 — PROVADIA Software #204 (Suite #66 — SUITE-NWT1-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-204",
  "safeSku": "SW-204",
  "title": "#204 — PROVADIA Software #204 (Suite #66 — SUITE-NWT1-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 23999,
  "domainAlgorithm": "TELECOM_5G_LINK_BUDGET_SHANNON_204",
  "strata4": [
    "SITE FOOTPRINT PROXY",
    "FSPL + NOISE FLOOR",
    "SHANNON-HARTLEY CAP",
    "CELL RADIUS + $/MBPS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 810000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 23999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 15000,
      "max": 500000000,
      "unit": "USD/yr RAN/backhaul",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWT1 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "annualSiteOpexUsd",
      "label": "Legacy macro site opex",
      "def": 27000,
      "min": 2000,
      "max": 250000,
      "unit": "USD/site-yr",
      "integer": false
    },
    {
      "k": "carrierFreqGhz",
      "label": "5G carrier frequency",
      "def": 3.5,
      "min": 0.4,
      "max": 39,
      "unit": "GHz",
      "integer": false
    },
    {
      "k": "bandwidthMhz",
      "label": "Channel bandwidth",
      "def": 100,
      "min": 5,
      "max": 800,
      "unit": "MHz",
      "integer": false
    },
    {
      "k": "txPowerDbm",
      "label": "gNodeB Tx power",
      "def": 43,
      "min": 10,
      "max": 60,
      "unit": "dBm",
      "integer": false
    },
    {
      "k": "antennaGainDbi",
      "label": "Combined Tx+Rx gain",
      "def": 18,
      "min": 0,
      "max": 38,
      "unit": "dBi",
      "integer": false
    },
    {
      "k": "noiseFigureDb",
      "label": "Receiver noise figure",
      "def": 5.5,
      "min": 1,
      "max": 15,
      "unit": "dB",
      "integer": false
    },
    {
      "k": "pathLossExp",
      "label": "Urban path-loss exponent",
      "def": 3.2,
      "min": 2,
      "max": 4.5,
      "unit": "exp",
      "integer": false
    },
    {
      "k": "targetEdgeSnrDb",
      "label": "Cell-edge target SNR",
      "def": 6,
      "min": -5,
      "max": 25,
      "unit": "dB",
      "integer": false
    }
  ],
  "outputUnits": {
    "maxCellRadiusKm": "km",
    "meanSectorCapacityMbps": "Mbps",
    "aggregateCapacityGbps": "Gbps"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 810000,
      "perpetualUsd": 23999
    },
    {
      "annualSpendUsd": 1093500,
      "perpetualUsd": 19199.2
    },
    {
      "annualSpendUsd": 567000,
      "perpetualUsd": 35998.5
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
    const activeSites = Math.max(2, spend / v.annualSiteOpexUsd);
    const interferenceLoadDb = 1.6 * Math.log10(activeSites);
    const thermalNoiseDbm = -174 + 10 * Math.log10(v.bandwidthMhz * 1e6) + v.noiseFigureDb + interferenceLoadDb;
    const maxAllowedPathLossDb = v.txPowerDbm + v.antennaGainDbi - thermalNoiseDbm - v.targetEdgeSnrDb;
    const fsplAt1KmDb = 20 * Math.log10(1) + 20 * Math.log10(v.carrierFreqGhz * 1000) + 32.45;
    const maxCellRadiusKm = Math.pow(10, (maxAllowedPathLossDb - fsplAt1KmDb) / (10 * v.pathLossExp));
    const cellAreaKm2 = Math.PI * maxCellRadiusKm * maxCellRadiusKm;
    const networkAreaKm2 = cellAreaKm2 * activeSites * 0.85;
    const snrMidDb = v.targetEdgeSnrDb + 9.5 + 1.8 * (1 - Math.exp(-spend / Math.max(1000, deed * 20)));
    const snrMidLin = Math.pow(10, snrMidDb / 10);
    const cellCapMbps = v.bandwidthMhz * Math.log2(1 + snrMidLin);
    const totalAggGbps = (cellCapMbps * activeSites) / 1000;
    const legacyUsdPerMbpsYr = spend / Math.max(1, totalAggGbps * 1000);
    const sovUsdPerMbpsYr = (spend * 0.72 + deed * 0.14) / Math.max(1, totalAggGbps * 1000 * 1.12);
    const dRadiusPerDb = maxCellRadiusKm * (Math.LN10 / (10 * v.pathLossExp));
    
    return {
      equivalentRanSites: r(activeSites, 2),
      effectiveNoiseFloorDbm: r(thermalNoiseDbm, 3),
      maxAllowablePathLossDb: r(maxAllowedPathLossDb, 3),
      maxCellRadiusKm: r(maxCellRadiusKm, 4),
      networkCoverageAreaKm2: r(networkAreaKm2, 2),
      meanSectorCapacityMbps: r(cellCapMbps, 2),
      aggregateCapacityGbps: r(totalAggGbps, 3),
      legacyUsdPerMbpsYr: r(legacyUsdPerMbpsYr, 4),
      sovereignUsdPerMbpsYr: r(sovUsdPerMbpsYr, 4),
      radiusSensKmPerDbGain: r(dRadiusPerDb, 5),
      domainVerified: maxCellRadiusKm > 0 && cellCapMbps > 0 && sovUsdPerMbpsYr < legacyUsdPerMbpsYr
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
