// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-178 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: LAKEHOUSE_ENTROPY_AMDAHL_OLAP_178
// Title: #178 — PROVADIA BUILT SOFTWARE #178 (SUITE #40 / SUITE-NWD2-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-178",
  "safeSku": "SW-178",
  "title": "#178 — PROVADIA BUILT SOFTWARE #178 (SUITE #40 / SUITE-NWD2-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 7999,
  "domainAlgorithm": "LAKEHOUSE_ENTROPY_AMDAHL_OLAP_178",
  "strata4": [
    "QUERY SCAN VOLUME",
    "SHANNON ENTROPY BOUND",
    "AMDAHL OLAP SPEEDUP",
    "ENERGY + SCAN SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 420000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 7999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr query scan",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWD2 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "scanUsdPerTb",
      "label": "Cloud warehouse $/TB scanned",
      "def": 5,
      "min": 0.25,
      "max": 50,
      "unit": "USD/TB",
      "integer": false
    },
    {
      "k": "symbolSkewAlpha",
      "label": "Column dictionary skew p",
      "def": 0.68,
      "min": 0.1,
      "max": 0.99,
      "unit": "p",
      "integer": false
    },
    {
      "k": "parallelFraction",
      "label": "Amdahl parallelizable fraction",
      "def": 0.91,
      "min": 0.4,
      "max": 0.995,
      "unit": "f",
      "integer": false
    },
    {
      "k": "workerNodes",
      "label": "OLAP cluster worker count",
      "def": 16,
      "min": 2,
      "max": 512,
      "unit": "nodes",
      "integer": true
    },
    {
      "k": "columnSelectivityPct",
      "label": "Avg query column selectivity",
      "def": 14,
      "min": 1,
      "max": 80,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "annualScannedVolumeTb": "TB/yr",
    "shannonBitsPerSymbol": "bits/sym",
    "decompressEnergyKwhYr": "kWh/yr"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 420000,
      "perpetualUsd": 7999
    },
    {
      "annualSpendUsd": 567000,
      "perpetualUsd": 6399.2
    },
    {
      "annualSpendUsd": 294000,
      "perpetualUsd": 11998.5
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
    const annualScannedTb = spend / v.scanUsdPerTb;
    const dailyTb = annualScannedTb / 365;
    const cardFactor = Math.min(0.96, v.symbolSkewAlpha + 0.03 * Math.log10(Math.max(10, annualScannedTb)));
    const hBin = -(cardFactor * Math.log2(cardFactor) + (1 - cardFactor) * Math.log2(1 - cardFactor));
    const theoreticalCompRatio = 1 / Math.max(0.08, hBin);
    const practicalCompRatio = theoreticalCompRatio * 0.78;
    const prunedTb = annualScannedTb * (v.columnSelectivityPct / 100) / practicalCompRatio;
    const effectiveWorkers = v.workerNodes * (1 + 0.15 * Math.tanh(spend / (deed * 40)));
    const fPar = v.parallelFraction;
    const amdahlSpeedup = 1 / ((1 - fPar) + fPar / effectiveWorkers);
    const decompressEnergyKwhYr = (annualScannedTb * 1024 * 0.0022) / practicalCompRatio;
    const legacyScanUsdYr = annualScannedTb * v.scanUsdPerTb;
    const sovereignScanUsdYr = prunedTb * v.scanUsdPerTb * 0.35 + deed * 0.11;
    const netSavingsYrUsd = legacyScanUsdYr - sovereignScanUsdYr;
    const breakevenDailyTb = (deed * 0.11) / Math.max(0.01, 365 * v.scanUsdPerTb * (1 - (v.columnSelectivityPct / 100) / practicalCompRatio));
    const dSavingsPerComp = ((prunedTb * v.scanUsdPerTb * 0.35) / practicalCompRatio) * 0.5;
    
    return {
      annualScannedVolumeTb: r(annualScannedTb, 2),
      dailyQueryVolumeTb: r(dailyTb, 3),
      shannonBitsPerSymbol: r(hBin, 5),
      theoreticalCompressionX: r(theoreticalCompRatio, 4),
      practicalColumnarCompX: r(practicalCompRatio, 4),
      postPruningScannedTbYr: r(prunedTb, 2),
      amdahlParallelSpeedupX: r(amdahlSpeedup, 4),
      decompressEnergyKwhYr: r(decompressEnergyKwhYr, 3),
      sovereignQueryCostUsdYr: r(sovereignScanUsdYr, 2),
      netAnnualScanSavingsUsd: r(netSavingsYrUsd, 2),
      breakevenDailyQueryTb: r(breakevenDailyTb, 4),
      savingsSensPerHalfCompUsd: r(dSavingsPerComp, 2),
      domainVerified: prunedTb < annualScannedTb && amdahlSpeedup > 1 && netSavingsYrUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
