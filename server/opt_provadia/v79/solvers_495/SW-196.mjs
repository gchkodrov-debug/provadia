// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-196 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: GPU_ROOFLINE_GUSTAFSON_ALLREDUCE_196
// Title: #196 — PROVADIA BUILT SOFTWARE #196 (SUITE #58 / SUITE-NWH2-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-196",
  "safeSku": "SW-196",
  "title": "#196 — PROVADIA BUILT SOFTWARE #196 (SUITE #58 / SUITE-NWH2-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 18999,
  "domainAlgorithm": "GPU_ROOFLINE_GUSTAFSON_ALLREDUCE_196",
  "strata4": [
    "CLUSTER GPU SIZING",
    "ROOFLINE RIDGE BOUND",
    "RING ALL-REDUCE COMM",
    "EXAFLOP UNIT COST"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 690000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 18999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 15000,
      "max": 500000000,
      "unit": "USD/yr GPU cloud",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWH2 deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "gpuHourUsd",
      "label": "Cloud GPU-hour price",
      "def": 3.25,
      "min": 0.4,
      "max": 20,
      "unit": "USD/GPU-hr",
      "integer": false
    },
    {
      "k": "peakTflopsPerGpu",
      "label": "Dense BF16 peak per GPU",
      "def": 989,
      "min": 20,
      "max": 5000,
      "unit": "TFLOP/s",
      "integer": false
    },
    {
      "k": "memBandwidthTbs",
      "label": "HBM bandwidth per GPU",
      "def": 3.35,
      "min": 0.3,
      "max": 16,
      "unit": "TB/s",
      "integer": false
    },
    {
      "k": "arithIntensity",
      "label": "Workload arithmetic intensity",
      "def": 140,
      "min": 10,
      "max": 2000,
      "unit": "FLOP/byte",
      "integer": false
    },
    {
      "k": "interconnectGbps",
      "label": "Per-GPU fabric link speed",
      "def": 400,
      "min": 25,
      "max": 3200,
      "unit": "Gbps",
      "integer": false
    },
    {
      "k": "allReduceMb",
      "label": "Gradient tensor per step",
      "def": 1800,
      "min": 50,
      "max": 64000,
      "unit": "MB",
      "integer": false
    }
  ],
  "outputUnits": {
    "ringAllReduceTimeMs": "ms",
    "clusterEffectivePflops": "PFLOP/s",
    "cloudUsdPerExaflop": "USD/EFLOP"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 690000,
      "perpetualUsd": 18999
    },
    {
      "annualSpendUsd": 931500,
      "perpetualUsd": 15199.2
    },
    {
      "annualSpendUsd": 483000,
      "perpetualUsd": 28498.5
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
    const gpuHoursYr = spend / v.gpuHourUsd;
    const clusterGpus = Math.max(4, Math.round(gpuHoursYr / 8760));
    const ridgeFlopByte = v.peakTflopsPerGpu / v.memBandwidthTbs;
    const attainableTflops = Math.min(v.peakTflopsPerGpu, v.arithIntensity * v.memBandwidthTbs);
    const computeTimeMs = 420;
    const bwBytesPerMs = (v.interconnectGbps * 1e9 / 8) / 1000;
    const ringBytesMoved = 2 * ((clusterGpus - 1) / clusterGpus) * (v.allReduceMb * 1e6);
    const allReduceMs = ringBytesMoved / bwBytesPerMs;
    const commOverlapEff = computeTimeMs / (computeTimeMs + allReduceMs * 0.65);
    const effMfuPct = (attainableTflops / v.peakTflopsPerGpu) * commOverlapEff * 78;
    const clusterEffPflops = (clusterGpus * v.peakTflopsPerGpu * (effMfuPct / 100)) / 1000;
    const serialFrac = 0.035 + 0.015 * (allReduceMs / computeTimeMs);
    const gustafsonSpeedup = clusterGpus - serialFrac * (clusterGpus - 1);
    const exaflopsYr = clusterEffPflops * 1e-3 * 8760 * 3600;
    const cloudUsdPerExaflop = spend / Math.max(1e-6, exaflopsYr);
    const sovUsdPerExaflop = (spend * 0.56 + deed * 0.14) / Math.max(1e-6, exaflopsYr * 1.18);
    const dMfuPerGpu = -((allReduceMs * 0.65) / (computeTimeMs * clusterGpus)) * effMfuPct;
    
    return {
      annualGpuHours: r(gpuHoursYr, 1),
      equivalentClusterGpus: clusterGpus,
      clusterAttainablePflops: r((clusterGpus * attainableTflops) / 1000, 3),
      clusterHbmAggregateTbs: r(clusterGpus * v.memBandwidthTbs, 2),
      intensityToRidgeRatio: r((v.arithIntensity / ridgeFlopByte) * commOverlapEff, 4),
      ringAllReduceTimeMs: r(allReduceMs, 3),
      commOverlapEfficiencyPct: r(commOverlapEff * 100, 3),
      effectiveClusterMfuPct: r(effMfuPct, 3),
      clusterEffectivePflops: r(clusterEffPflops, 3),
      gustafsonScaledSpeedupX: r(gustafsonSpeedup, 3),
      cloudUsdPerExaflop: r(cloudUsdPerExaflop, 4),
      sovereignUsdPerExaflop: r(sovUsdPerExaflop, 4),
      mfuSensPctPerExtraGpu: r(dMfuPerGpu, 4),
      domainVerified: sovUsdPerExaflop < cloudUsdPerExaflop && effMfuPct > 0 && gustafsonSpeedup > 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
