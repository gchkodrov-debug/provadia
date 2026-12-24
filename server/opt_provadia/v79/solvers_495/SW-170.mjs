// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-170 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: LP_VERTEX_SHADOW_PRICE_ALLOCATOR_170
// Title: #170 — PROVADIA BUILT SOFTWARE #170 (SUITE #32 / SUITE-NWA-100)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-170",
  "safeSku": "SW-170",
  "title": "#170 — PROVADIA BUILT SOFTWARE #170 (SUITE #32 / SUITE-NWA-100)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 4999,
  "domainAlgorithm": "LP_VERTEX_SHADOW_PRICE_ALLOCATOR_170",
  "strata4": [
    "CONSTRAINT POLYTOPE",
    "VERTEX ENUMERATION",
    "DUAL SHADOW PRICES",
    "SLACK MARGIN AUDIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 300000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 4999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr ops budget",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD NWA deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "cloudOpsPerUsd",
      "label": "Cloud burst throughput yield",
      "def": 18,
      "min": 1,
      "max": 500,
      "unit": "kOps/USD",
      "integer": false
    },
    {
      "k": "sovOpsPerUsd",
      "label": "Sovereign cluster yield",
      "def": 46,
      "min": 2,
      "max": 1000,
      "unit": "kOps/USD",
      "integer": false
    },
    {
      "k": "edgeOpsPerUsd",
      "label": "Edge appliance yield",
      "def": 29,
      "min": 1,
      "max": 600,
      "unit": "kOps/USD",
      "integer": false
    },
    {
      "k": "minCloudElasticPct",
      "label": "Min elastic burst budget share",
      "def": 18,
      "min": 1,
      "max": 60,
      "unit": "%",
      "integer": false
    },
    {
      "k": "sovCapMultDeed",
      "label": "Sovereign infra budget ceiling",
      "def": 22,
      "min": 2,
      "max": 120,
      "unit": "x deed",
      "integer": false
    },
    {
      "k": "latencyBudgetMs",
      "label": "Weighted latency ceiling",
      "def": 45,
      "min": 5,
      "max": 300,
      "unit": "ms",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalThroughputKops": "kOps/yr",
    "blendedYieldKopsPerUsd": "kOps/USD",
    "dualShadowBudgetKopsPerUsd": "kOps/USD"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 300000,
      "perpetualUsd": 4999
    },
    {
      "annualSpendUsd": 405000,
      "perpetualUsd": 3999.2
    },
    {
      "annualSpendUsd": 210000,
      "perpetualUsd": 7498.5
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
    const budget = v.annualSpendUsd, deed = v.perpetualUsd;
    const cSov = v.sovOpsPerUsd, cCloud = v.cloudOpsPerUsd, cEdge = v.edgeOpsPerUsd;
    
    const solveLp = (B, P) => {
      // Decision vars: x = sovereign cluster spend (USD), y = elastic cloud spend (USD), z = max(0, B - x - y) edge spend
      // Maximize cSov*x + cCloud*y + cEdge*(B - x - y) => (cSov - cEdge)*x + (cCloud - cEdge)*y + cEdge*B
      // Constraints (half-planes ax + by <= rhs):
      const lines = [
        [1, 1, B],                                       // total spend <= B
        [1, 0, Math.min(B * 0.78, P * v.sovCapMultDeed)], // sovereign scaling ceiling tied to deed
        [-1, 0, 0],                                       // x >= 0
        [0, -1, -B * (v.minCloudElasticPct / 100)],       // elastic burst floor y >= minShare*B
        [0.08, 0.24, B * (v.latencyBudgetMs / 320)]       // latency-weighted resource envelope
      ];
      const obj = (x, y) => cSov * x + cCloud * y + cEdge * Math.max(0, B - x - y);
      let best = { x: 0, y: B * (v.minCloudElasticPct / 100), z: 0, val: -1 };
      for (let i = 0; i < lines.length; i++) {
        for (let j = i + 1; j < lines.length; j++) {
          const [a1, b1, r1] = lines[i], [a2, b2, r2] = lines[j];
          const det = a1 * b2 - a2 * b1;
          if (Math.abs(det) < 1e-12) continue;
          const x = (r1 * b2 - r2 * b1) / det;
          const y = (a1 * r2 - a2 * r1) / det;
          if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
          const ok = lines.every(([a, b, rhs]) => a * x + b * y <= rhs + 1e-4 * Math.max(1, B));
          if (!ok) continue;
          const z = Math.max(0, B - x - y);
          const val = obj(x, y);
          if (val > best.val) best = { x, y, z, val };
        }
      }
      const latUsed = 0.08 * best.x + 0.24 * best.y;
      const latSlack = B * (v.latencyBudgetMs / 320) - latUsed;
      const sovCapSlack = Math.min(B * 0.78, P * v.sovCapMultDeed) - best.x;
      return { ...best, latSlack, sovCapSlack, effOpsPerUsd: best.val / B };
    };
    
    const opt = solveLp(budget, deed);
    if (opt.val < 0) return { __invalid: 'LP polytope infeasible under latency/elastic constraints' };
    const shadowBudget = (solveLp(budget + 1000, deed).val - opt.val) / 1000;
    const shadowDeed = (solveLp(budget, deed + 100).val - opt.val) / 100;
    const pureCloudOps = budget * cCloud;
    const upliftFactor = opt.val / pureCloudOps;
    
    return {
      optimalSovereignSpendUsd: r(opt.x, 2),
      optimalElasticCloudUsd: r(opt.y, 2),
      optimalEdgeApplianceUsd: r(opt.z, 2),
      sovereignBudgetSharePct: r((opt.x / budget) * 100, 3),
      totalThroughputKops: r(opt.val, 2),
      blendedYieldKopsPerUsd: r(opt.effOpsPerUsd, 4),
      throughputUpliftVsCloudX: r(upliftFactor, 4),
      latencyConstraintSlackUsd: r(opt.latSlack, 2),
      latencyBudgetUtilPct: r(((0.08 * opt.x + 0.24 * opt.y) / (budget * (v.latencyBudgetMs / 320))) * 100, 3),
      sovereignToCloudSpendRatio: r(opt.x / Math.max(1, opt.y), 4),
      dualShadowBudgetKopsPerUsd: r(shadowBudget, 4),
      dualShadowDeedKopsPerUsd: r(shadowDeed, 4),
      domainVerified: opt.val > pureCloudOps && opt.x > 0 && opt.y > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
