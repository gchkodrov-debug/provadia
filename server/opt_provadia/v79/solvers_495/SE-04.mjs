// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-04 | Lane: LANE_21_CYBER_MERKLE | Algorithm: CORE_WEB_VITALS_LIGHTHOUSE_LOGNORMAL_BUDGET
// Title: SE-04 — Sovereign Enterprise Operations Blade #04
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-04",
  "safeSku": "SE-04",
  "title": "SE-04 — Sovereign Enterprise Operations Blade #04",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "CORE_WEB_VITALS_LIGHTHOUSE_LOGNORMAL_BUDGET",
  "strata4": [
    "NETWORK RTT TRANSFER",
    "V8 PARSE & LONG TASKS",
    "ERFC LOG-NORMAL SCORE",
    "BUNDLE BUDGET DELTA"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "jsBundleKb",
      "label": "JS Payload (KB)",
      "def": 185
    },
    {
      "k": "lcpMs",
      "label": "Measured LCP (ms)",
      "def": 1120
    }
  ],
  "inputConstraints": [
    {
      "k": "jsBundleKb",
      "type": "number",
      "min": 1,
      "max": 25000,
      "unit": "KB transferred",
      "integer": false
    },
    {
      "k": "lcpMs",
      "type": "number",
      "min": 50,
      "max": 30000,
      "unit": "ms",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "compressionRatio",
      "label": "Brotli expansion factor",
      "def": 3.4,
      "min": 1.2,
      "max": 8,
      "unit": "x",
      "integer": false
    },
    {
      "k": "cpuThrottleFactor",
      "label": "Mobile CPU slowdown factor",
      "def": 4,
      "min": 1,
      "max": 12,
      "unit": "x",
      "integer": false
    },
    {
      "k": "downlinkMbps",
      "label": "Effective downlink bandwidth (Slow-4G)",
      "def": 1.6,
      "min": 0.4,
      "max": 1000,
      "unit": "Mbps",
      "integer": false
    },
    {
      "k": "rttMs",
      "label": "Round-trip latency (Slow-4G)",
      "def": 150,
      "min": 1,
      "max": 1000,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "heroImageKb",
      "label": "Hero image transfer size",
      "def": 320,
      "min": 0,
      "max": 20000,
      "unit": "KB",
      "integer": false
    },
    {
      "k": "chunkCount",
      "label": "JS bundle split chunks",
      "def": 6,
      "min": 1,
      "max": 60,
      "unit": "chunks",
      "integer": true
    }
  ],
  "outputUnits": {
    "estimatedTbtMs": "ms",
    "estimatedFcpMs": "ms",
    "lcpHeadroomMs": "ms",
    "expandedJsKb": "KB"
  },
  "exampleInputs": [
    {
      "jsBundleKb": 185,
      "lcpMs": 1120
    },
    {
      "jsBundleKb": 249.75,
      "lcpMs": 896
    },
    {
      "jsBundleKb": 129.5,
      "lcpMs": 1680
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
    const erfc = (x) => {
      const z = Math.abs(x);
      const t = 1 / (1 + 0.5 * z);
      const ans = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
      return x >= 0 ? ans : 2 - ans;
    };
    const logNormalScore = (val, p10, median) => {
      const m = Math.max(1e-3, median), x = Math.max(1e-3, val);
      const sigma = Math.abs(Math.log(p10 / m)) / 1.28155;
      const z = (Math.log(x) - Math.log(m)) / (sigma * Math.SQRT2);
      return Math.max(0, Math.min(100, 50 * erfc(z)));
    };
    const scoreFromInputs = (kb, lcp) => {
      const rawKb = kb * v.compressionRatio;
      const parseMs = rawKb * 0.14 * v.cpuThrottleFactor;
      const execMs = rawKb * 0.22 * v.cpuThrottleFactor;
      const perChunkMs = (parseMs + execMs) / v.chunkCount;
      const tbtMs = v.chunkCount * Math.max(0, perChunkMs - 50) + (parseMs > 50 ? 0.12 * parseMs : 0);
      const jsNetMs = (kb * 8) / (v.downlinkMbps * 1000) * 1000 + v.rttMs * Math.ceil(Math.log2(kb / 14 + 2));
      const fcpMs = Math.max(v.rttMs * 2, Math.min(lcp * 0.92, jsNetMs * 0.85 + parseMs * 0.55 + v.rttMs * 2.2));
      const imgNetMs = (v.heroImageKb * 8) / (v.downlinkMbps * 1000) * 1000;
      const speedIdxMs = 0.55 * fcpMs + 0.45 * Math.max(lcp, fcpMs + imgNetMs * 0.6);
      const lcpScore = logNormalScore(lcp, 2500, 4000);
      const tbtScore = logNormalScore(tbtMs, 200, 600);
      const fcpScore = logNormalScore(fcpMs, 1800, 3000);
      const siScore = logNormalScore(speedIdxMs, 3400, 5800);
      const overall = 0.35 * lcpScore + 0.35 * tbtScore + 0.15 * fcpScore + 0.15 * siScore;
      return { rawKb, parseMs, execMs, tbtMs, jsNetMs, fcpMs, speedIdxMs, lcpScore, tbtScore, fcpScore, siScore, overall };
    };
    const cur = scoreFromInputs(v.jsBundleKb, v.lcpMs);
    const plus50 = scoreFromInputs(v.jsBundleKb + 50, v.lcpMs);
    const lcpHeadroomMs = 2500 - v.lcpMs;
    const tbtHeadroomMs = 200 - cur.tbtMs;
    const mainThreadBusyMs = cur.parseMs + cur.execMs;
    const maxJsKbFor200Tbt = (() => {
      const factor = (v.compressionRatio * 0.36 * v.cpuThrottleFactor) / v.chunkCount;
      const allowedChunkMs = 50 + 200 / v.chunkCount;
      return Math.max(1, (allowedChunkMs / Math.max(0.01, factor)) * 0.9);
    })();
    
    return {
      expandedJsKb: r(cur.rawKb, 1),
      jsNetworkTransferMs: r(cur.jsNetMs, 1),
      mainThreadParseExecMs: r(mainThreadBusyMs, 1),
      estimatedFcpMs: r(cur.fcpMs, 1),
      estimatedTbtMs: r(cur.tbtMs, 1),
      estimatedSpeedIndexMs: r(cur.speedIdxMs, 1),
      lcpSubScore: r(cur.lcpScore, 2),
      tbtSubScore: r(cur.tbtScore, 2),
      fcpSubScore: r(cur.fcpScore, 2),
      compositePerfScore: r(cur.overall, 2),
      lcpHeadroomMs: r(lcpHeadroomMs, 1),
      tbtHeadroomMs: r(tbtHeadroomMs, 1),
      dPerfScorePer50KbJs: r(plus50.overall - cur.overall, 4),
      jsBudgetUtilizationPct: r((v.jsBundleKb / maxJsKbFor200Tbt) * 100, 2),
      domainVerified: cur.overall >= 0 && cur.overall <= 100 && cur.tbtMs >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
