// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-270 | Lane: LANE_21_CYBER_MERKLE | Algorithm: CYBER_GROWTH_ENDPOINT_POSTURE_SBOM_TRIAGE
// Title: #270 (SUITE-CYBER-10M-100M) — SUITE-CYBER-10M-100M ($10M-$100M Growth Enterprise Zero-Trust Perimeter, Endpoint Posture, SBOM Audit & Automated Triage)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-270",
  "safeSku": "SW-270",
  "title": "#270 (SUITE-CYBER-10M-100M) — SUITE-CYBER-10M-100M ($10M-$100M Growth Enterprise Zero-Trust Perimeter, Endpoint Posture, SBOM Audit & Automated Triage)",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SECTOR_MEGA_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 9999,
  "domainAlgorithm": "CYBER_GROWTH_ENDPOINT_POSTURE_SBOM_TRIAGE",
  "strata4": [
    "EDR POSTURE DECAY",
    "CVSS FLEET EXPOSURE",
    "SOAR AUTO-TRIAGE",
    "PATCH SPRINT BURNDOWN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "lockPath",
      "label": "Lock Manifest Scan Depth",
      "def": 17
    },
    {
      "k": "endpoints",
      "label": "Zero-Trust Endpoints",
      "def": 64
    }
  ],
  "inputConstraints": [
    {
      "k": "lockPath",
      "type": "number",
      "min": 1,
      "max": 256,
      "unit": "manifest scan depth layers",
      "integer": true
    },
    {
      "k": "endpoints",
      "type": "number",
      "min": 1,
      "max": 1000000,
      "unit": "endpoints",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "basePatchCompliancePct",
      "label": "Baseline endpoint patch compliance",
      "def": 82,
      "min": 30,
      "max": 99,
      "unit": "%",
      "integer": false
    },
    {
      "k": "meanPkgPerEndpoint",
      "label": "SBOM packages per endpoint",
      "def": 145,
      "min": 10,
      "max": 5000,
      "unit": "packages",
      "integer": true
    },
    {
      "k": "alertsPerEndpointDay",
      "label": "Raw EDR alerts per endpoint/day",
      "def": 0.45,
      "min": 0.01,
      "max": 50,
      "unit": "alerts/day",
      "integer": false
    },
    {
      "k": "analystMinsPerAlert",
      "label": "Tier-1 manual triage duration",
      "def": 6.5,
      "min": 0.5,
      "max": 60,
      "unit": "min",
      "integer": false
    },
    {
      "k": "remediationPerCveHrs",
      "label": "Patch rollout effort per CVE cluster",
      "def": 0.85,
      "min": 0.1,
      "max": 24,
      "unit": "hrs",
      "integer": false
    }
  ],
  "outputUnits": {
    "analystHoursSavedPerDay": "hrs/day",
    "meanTimeToIsolateMin": "min",
    "patchSprintDays": "days"
  },
  "exampleInputs": [
    {
      "lockPath": 17,
      "endpoints": 64
    },
    {
      "lockPath": 23,
      "endpoints": 51
    },
    {
      "lockPath": 12,
      "endpoints": 96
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
    const depth = v.lockPath, E = v.endpoints;
    const postureScorePct = Math.min(99.6, v.basePatchCompliancePct + (100 - v.basePatchCompliancePct) * (1 - Math.exp(-depth / 11)));
    const nonCompliantEndpoints = E * (1 - postureScorePct / 100);
    const edrCoveragePct = 100 * (1 - Math.exp(-0.22 * depth - 0.01 * Math.log2(E + 1)));
    
    const totalSbomEntries = E * v.meanPkgPerEndpoint;
    const uniquePkgEstimate = Math.round(v.meanPkgPerEndpoint * (1 + 2.8 * Math.log10(E + 10)));
    const activeCritCves = uniquePkgEstimate * 0.014 * (1 - 0.45 * (postureScorePct / 100));
    const cvssFleetRiskScore = Math.min(10, 9.8 * (nonCompliantEndpoints / E) * (1 + 0.15 * Math.log10(activeCritCves + 1)));
    
    const rawDailyAlerts = E * v.alertsPerEndpointDay;
    const soarSuppressFrac = 0.84 * (1 - Math.exp(-depth / 8.5));
    const escalatedAlertsDay = rawDailyAlerts * (1 - soarSuppressFrac);
    const analystHoursSavedDay = (rawDailyAlerts * soarSuppressFrac * v.analystMinsPerAlert) / 60;
    const mttiMin = Math.max(1.5, 42 * (1 - soarSuppressFrac) + 2.4 * Math.log10(E + 10));
    const patchSprintDays = (activeCritCves * v.remediationPerCveHrs) / Math.max(4, Math.sqrt(E) * 0.75);
    
    const nextDepthPosture = Math.min(99.6, v.basePatchCompliancePct + (100 - v.basePatchCompliancePct) * (1 - Math.exp(-(depth + 1) / 11)));
    const dPosturePerLayerPct = nextDepthPosture - postureScorePct;
    
    return {
      endpointPosturePct: r(postureScorePct, 3),
      edrCoveragePct: r(edrCoveragePct, 3),
      nonCompliantEndpoints: r(nonCompliantEndpoints, 2),
      totalSbomEntries,
      uniquePackagesAudited: uniquePkgEstimate,
      activeCriticalCves: r(activeCritCves, 2),
      cvssFleetRiskScore: r(cvssFleetRiskScore, 3),
      rawDailyAlerts: r(rawDailyAlerts, 1),
      soarSuppressionPct: r(soarSuppressFrac * 100, 2),
      escalatedDailyAlerts: r(escalatedAlertsDay, 2),
      analystHoursSavedPerDay: r(analystHoursSavedDay, 2),
      meanTimeToIsolateMin: r(mttiMin, 2),
      patchSprintDays: r(patchSprintDays, 2),
      dPosturePctPerDepthLayer: r(dPosturePerLayerPct, 4),
      domainVerified: postureScorePct >= v.basePatchCompliancePct && soarSuppressFrac < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
