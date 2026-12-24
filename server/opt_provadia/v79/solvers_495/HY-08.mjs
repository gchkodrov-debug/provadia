// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: HY-08 | Lane: LANE_02_HYPERION_UNIT_ECON | Algorithm: SEO_CRAWL_BUDGET_QUEUE_GRAPH
// Title: HY-08 — Hyper-Creator Deterministic Blade #08
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "HY-08",
  "safeSku": "HY-08",
  "title": "HY-08 — Hyper-Creator Deterministic Blade #08",
  "lane": "LANE_02_HYPERION_UNIT_ECON",
  "category": "HYPER_CREATOR_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 19,
  "domainAlgorithm": "SEO_CRAWL_BUDGET_QUEUE_GRAPH",
  "strata4": [
    "FETCH LATENCY MODEL",
    "HOST-LOAD BOT CAP",
    "INDEX BLOAT & DEPTH",
    "RECRAWL & SAVINGS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "totalUrls",
      "label": "Site Indexable URLs",
      "def": 520
    },
    {
      "k": "avgTtfbMs",
      "label": "Median TTFB (ms)",
      "def": 68
    }
  ],
  "inputConstraints": [
    {
      "k": "totalUrls",
      "type": "number",
      "min": 10,
      "max": 50000000,
      "unit": "URLs",
      "integer": true
    },
    {
      "k": "avgTtfbMs",
      "type": "number",
      "min": 5,
      "max": 5000,
      "unit": "ms",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "crawlConcurrency",
      "label": "Max bot concurrency",
      "def": 4,
      "min": 1,
      "max": 32,
      "unit": "workers",
      "integer": true
    },
    {
      "k": "pageSizeKb",
      "label": "Avg HTML+asset response",
      "def": 480,
      "min": 10,
      "max": 8000,
      "unit": "KB",
      "integer": false
    },
    {
      "k": "bandwidthMbps",
      "label": "Origin egress bandwidth",
      "def": 50,
      "min": 1,
      "max": 10000,
      "unit": "Mbps",
      "integer": false
    },
    {
      "k": "duplicatePct",
      "label": "Duplicate/canonical waste",
      "def": 12,
      "min": 0,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "serverErrorPct",
      "label": "5xx/timeout error rate",
      "def": 0.8,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalFetchLatencyMs": "ms",
    "fullRecrawlDays": "days",
    "botBandwidthGbPerDay": "GB/day"
  },
  "exampleInputs": [
    {
      "totalUrls": 520,
      "avgTtfbMs": 68
    },
    {
      "totalUrls": 702,
      "avgTtfbMs": 54.4
    },
    {
      "totalUrls": 364,
      "avgTtfbMs": 102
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
    const transferMs = (v.pageSizeKb * 8) / (v.bandwidthMbps * 1000) * 1000;
    const rttOverheadMs = 28;
    const calcCap = (ttfb) => {
      const fetchMs = ttfb + transferMs + rttOverheadMs;
      const hostThrottle = 1 / (1 + Math.pow(ttfb / 380, 1.4));
      const rawDaily = (86400 * 1000 * v.crawlConcurrency) / (fetchMs * 24) * hostThrottle;
      return Math.max(1, rawDaily);
    };
    const dailyBudget = calcCap(v.avgTtfbMs);
    const dailyBudgetFaster = calcCap(Math.max(5, v.avgTtfbMs - 20));
    const cleanUrls = v.totalUrls * (1 - v.duplicatePct / 100) * (1 - v.serverErrorPct / 100);
    const wastedUrls = v.totalUrls - cleanUrls;
    const fullRecrawlDays = v.totalUrls / dailyBudget;
    const cleanRecrawlDays = cleanUrls / dailyBudget;
    const botBandwidthGbDay = (Math.min(dailyBudget, v.totalUrls) * v.pageSizeKb) / (1024 * 1024);
    const latencyScore = 100 / (1 + Math.exp((v.avgTtfbMs - 450) / 160));
    const errorPenalty = Math.max(0.5, 1 - (v.serverErrorPct / 100) * 1.8);
    const effectiveHealthScore = latencyScore * errorPenalty;
    const dailyCapacityToSiteRatio = dailyBudget / Math.max(1, v.totalUrls);
    const sensCapPer20ms = dailyBudgetFaster - dailyBudget;
    return {
      totalFetchLatencyMs: r(v.avgTtfbMs + transferMs + rttOverheadMs, 2),
      cleanIndexableUrls: Math.round(cleanUrls),
      wastedCrawlUrls: Math.round(wastedUrls),
      dailyCrawlCapacityUrls: Math.round(dailyBudget),
      fullRecrawlDays: r(fullRecrawlDays, 4),
      cleanRecrawlDays: r(cleanRecrawlDays, 4),
      dailyCapacityToSiteRatioX: r(dailyCapacityToSiteRatio, 2),
      botBandwidthGbPerDay: r(botBandwidthGbDay, 4),
      ttfbHealthScorePct: r(effectiveHealthScore, 2),
      capacityGainPer20msSaved: Math.round(sensCapPer20ms),
      recrawlSavingDaysIfDeduped: r(fullRecrawlDays - cleanRecrawlDays, 4),
      domainVerified: dailyBudget > 0 && cleanUrls <= v.totalUrls
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
