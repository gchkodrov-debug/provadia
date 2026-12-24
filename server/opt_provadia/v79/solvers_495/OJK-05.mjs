// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-05 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK05_OSS_LICENSE_ENTROPY_TRANSITIVE_AUDIT
// Title: OneJobKits #05 — Clean-Room Open-Source MIT/Apache-2.0 Audit Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-05",
  "safeSku": "OJK-05",
  "title": "OneJobKits #05 — Clean-Room Open-Source MIT/Apache-2.0 Audit Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "OJK05_OSS_LICENSE_ENTROPY_TRANSITIVE_AUDIT",
  "strata4": [
    "LICENSE CLASS SPLIT",
    "TRANSITIVE VIRAL RISK",
    "REMEDIATION EFFORT USD",
    "CLEAN-ROOM SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "mitDeps",
      "label": "MIT/Apache2 Packages",
      "def": 42
    },
    {
      "k": "gplDeps",
      "label": "Copyleft Conflicts",
      "def": 0
    }
  ],
  "inputConstraints": [
    {
      "k": "mitDeps",
      "type": "number",
      "min": 0,
      "max": 10000,
      "unit": "permissive packages",
      "integer": true
    },
    {
      "k": "gplDeps",
      "type": "number",
      "min": 0,
      "max": 1000,
      "unit": "copyleft packages",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "rewriteHrsPerGpl",
      "label": "Clean-room replacement effort per conflict",
      "def": 6.5,
      "min": 0.5,
      "max": 80,
      "unit": "hrs",
      "integer": false
    },
    {
      "k": "engHourlyRateUsd",
      "label": "Engineering loaded hourly rate",
      "def": 145,
      "min": 25,
      "max": 500,
      "unit": "USD/hr",
      "integer": false
    },
    {
      "k": "legalReviewUsdPerFlag",
      "label": "Counsel review cost per copyleft dep",
      "def": 420,
      "min": 50,
      "max": 5000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "transitiveDepth",
      "label": "Mean dependency graph depth",
      "def": 3.2,
      "min": 1,
      "max": 10,
      "unit": "hops",
      "integer": false
    }
  ],
  "outputUnits": {
    "cleanRoomPurityPct": "%",
    "transitiveViralRiskPct": "%",
    "estimatedAuditAndRewriteHrs": "hrs",
    "totalComplianceCostUsd": "USD",
    "sbomNoticeBundleKb": "KB"
  },
  "exampleInputs": [
    {
      "mitDeps": 42,
      "gplDeps": 0
    },
    {
      "mitDeps": 57,
      "gplDeps": 1
    },
    {
      "mitDeps": 29,
      "gplDeps": 2
    }
  ],
  "exampleInputsSource": "auto(defaults, k1*1.35/k2*0.8, k1*0.7/k2*1.5)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  if (v.mitDeps + v.gplDeps < 1) return 'must include at least 1 package in dependency graph';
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
    const mit = v.mitDeps, gpl = v.gplDeps;
    const total = mit + gpl;
    const pMit = mit / total, pGpl = gpl / total;
    const purityPct = pMit * 100;
    const entropyBits = (pMit > 0 ? -pMit * Math.log2(pMit) : 0) + (pGpl > 0 ? -pGpl * Math.log2(pGpl) : 0);
    const viralExposureProb = 1 - Math.pow(1 - pGpl, v.transitiveDepth);
    const rewriteHours = gpl * v.rewriteHrsPerGpl + (mit * 0.04);
    const legalUsd = gpl * v.legalReviewUsdPerFlag + total * 4.5;
    const totalComplianceUsd = rewriteHours * v.engHourlyRateUsd + legalUsd;
    const sbomBytesKb = (mit * 1.45 + gpl * 5.8 + 12) ;
    const purityIfOneMoreGpl = (mit / (total + 1)) * 100;
    const auditScore = purityPct * Math.exp(-0.22 * gpl) - 0.008 * Math.sqrt(total);
    return {
      totalDependencyNodes: total,
      cleanRoomPurityPct: r(purityPct, 3),
      licenseShannonEntropyBits: r(entropyBits, 4),
      transitiveViralRiskPct: r(viralExposureProb * 100, 3),
      estimatedAuditAndRewriteHrs: r(rewriteHours, 2),
      legalReviewBudgetUsd: r(legalUsd, 2),
      totalComplianceCostUsd: r(totalComplianceUsd, 2),
      sbomNoticeBundleKb: r(sbomBytesKb, 2),
      complianceHealthIndex: r(Math.max(0, auditScore), 3),
      purityDropPerAddedGplPct: r(purityIfOneMoreGpl - purityPct, 3),
      domainVerified: total >= 1 && purityPct >= 0 && purityPct <= 100 && totalComplianceUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
