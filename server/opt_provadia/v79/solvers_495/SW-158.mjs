// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-158 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: ERLANG_C_CLOUD_MESH_CAPACITY_TCO_158
// Title: #158 — PROVADIA SOFTWARE #158 (SUITE #20): NON-WEB3 $100M-$200M 100-IN-1 AUTONOMOUS UNICORN ENTERPRISE, CLOUD-MESH, ZERO-TRUST CYBER, DIGITAL-TWI
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SW-158",
  "safeSku": "SW-158",
  "title": "#158 — PROVADIA SOFTWARE #158 (SUITE #20): NON-WEB3 $100M-$200M 100-IN-1 AUTONOMOUS UNICORN ENTERPRISE, CLOUD-MESH, ZERO-TRUST CYBER, DIGITAL-TWI",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "SOVEREIGN_ENTERPRISE_SUITE",
  "track": "NON_WEB3",
  "priceUsd": 8999,
  "domainAlgorithm": "ERLANG_C_CLOUD_MESH_CAPACITY_TCO_158",
  "strata4": [
    "COMPUTE BUDGET DECOMP",
    "ERLANG-C QUEUE SOLVE",
    "SLA TAIL LATENCY",
    "FINOPS UNIT COST SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "annualSpendUsd",
      "label": "Annual Cloud/ERP Spend (USD)",
      "def": 120000
    },
    {
      "k": "perpetualUsd",
      "label": "Sovereign Suite Deed (USD)",
      "def": 8999
    }
  ],
  "inputConstraints": [
    {
      "k": "annualSpendUsd",
      "type": "number",
      "min": 5000,
      "max": 500000000,
      "unit": "USD/yr cloud",
      "integer": false
    },
    {
      "k": "perpetualUsd",
      "type": "number",
      "min": 500,
      "max": 50000000,
      "unit": "USD mesh deed",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "costPerVcpuHrUsd",
      "label": "Cloud vCPU unit price",
      "def": 0.048,
      "min": 0.005,
      "max": 2,
      "unit": "USD/vCPU-hr",
      "integer": false
    },
    {
      "k": "rpsPerVcpu",
      "label": "Throughput per vCPU",
      "def": 42,
      "min": 1,
      "max": 500,
      "unit": "req/s/vCPU",
      "integer": false
    },
    {
      "k": "serviceTimeMs",
      "label": "Mean RPC service time",
      "def": 18,
      "min": 0.5,
      "max": 500,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "targetP95Ms",
      "label": "Target P95 latency SLA",
      "def": 60,
      "min": 2,
      "max": 2000,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "peakToMeanRatio",
      "label": "Peak-to-mean traffic ratio",
      "def": 2.4,
      "min": 1,
      "max": 10,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "meshOverheadPct",
      "label": "Legacy sidecar/SaaS overhead",
      "def": 18,
      "min": 1,
      "max": 60,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "meanQueueDelayMs": "ms",
    "predictedP95LatencyMs": "ms",
    "legacyUsdPerMillionReq": "USD/Mreq"
  },
  "exampleInputs": [
    {
      "annualSpendUsd": 120000,
      "perpetualUsd": 8999
    },
    {
      "annualSpendUsd": 162000,
      "perpetualUsd": 7199.2
    },
    {
      "annualSpendUsd": 84000,
      "perpetualUsd": 13498.5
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
    const hrsYr = 8760;
    const hourlySpend = spend / hrsYr;
    const legacyVcpus = hourlySpend / v.costPerVcpuHrUsd;
    const effMeanVcpus = legacyVcpus * (1 - v.meshOverheadPct / 100);
    const meshCoordEfficiency = 1 / (1 + 0.00055 * effMeanVcpus);
    const svcSec = v.serviceTimeMs / 1000;
    const offeredRps = effMeanVcpus * v.rpsPerVcpu * 0.62 * meshCoordEfficiency;
    const peakRps = offeredRps * v.peakToMeanRatio;
    const offeredErlangs = Math.max(0.2, peakRps * svcSec);
    
    const erlangC = (c, a) => {
      if (c <= a) return null;
      let b = 1;
      for (let k = 1; k <= c; k++) b = (a * b) / (k + a * b);
      const rho = a / c;
      const pc = (c * b) / (c - a * (1 - b));
      const wqSec = (pc * svcSec) / (c - a);
      const tailWaitMs = pc > 0.05 ? (wqSec * Math.log(pc / 0.05)) * 1000 : 0;
      return { pb: b, pc, rho, wqMs: wqSec * 1000, p95Ms: v.serviceTimeMs + Math.max(0, tailWaitMs) };
    };
    
    let cOpt = Math.max(1, Math.floor(offeredErlangs) + 1);
    let qStat = erlangC(cOpt, offeredErlangs);
    while (cOpt < Math.ceil(offeredErlangs) + 500 && (!qStat || qStat.p95Ms > v.targetP95Ms)) {
      cOpt++;
      qStat = erlangC(cOpt, offeredErlangs);
    }
    if (!qStat) return { __invalid: 'SLA targetP95Ms unreachable within server cap' };
    const cBase = Math.max(cOpt + 1, Math.ceil(legacyVcpus));
    const legacyUtil = offeredErlangs / cBase;
    const idleWasteVcpus = Math.max(0, cBase - cOpt);
    const annualIdleSavingsUsd = idleWasteVcpus * v.costPerVcpuHrUsd * hrsYr;
    const meshAmortPerHr = deed / (3 * hrsYr);
    const annualReqsMillion = (offeredRps * hrsYr * 3600) / 1e6;
    const legacyUsdPerMReq = spend / Math.max(1e-6, annualReqsMillion);
    const sovUsdPerMReq = ((cOpt * v.costPerVcpuHrUsd * 0.58 + meshAmortPerHr) * hrsYr) / Math.max(1e-6, annualReqsMillion);
    const dQ = erlangC(cOpt, (peakRps * 0.995) * svcSec);
    const dWaitUsPerRps = dQ ? ((qStat.wqMs - dQ.wqMs) * 1000) / (peakRps * 0.005) : 0;
    const p95HeadroomMs = v.targetP95Ms - qStat.p95Ms;
    
    return {
      hourlyCloudBurnUsd: r(hourlySpend, 3),
      legacyProvisionedVcpus: r(legacyVcpus, 2),
      meshCoordinationEffPct: r(meshCoordEfficiency * 100, 3),
      offeredPeakErlangs: r(offeredErlangs, 3),
      optimalSovereignServers: cOpt,
      optimalUtilizationPct: r(qStat.rho * 100, 3),
      legacyUtilizationPct: r(legacyUtil * 100, 3),
      erlangCWaitProbabilityPct: r(qStat.pc * 100, 4),
      meanQueueDelayMs: r(qStat.wqMs, 4),
      predictedP95LatencyMs: r(qStat.p95Ms, 3),
      annualOverprovisionSavingsUsd: r(annualIdleSavingsUsd, 2),
      legacyUsdPerMillionReq: r(legacyUsdPerMReq, 4),
      sovereignUsdPerMillionReq: r(sovUsdPerMReq, 4),
      savingsToDeedRatio: r(annualIdleSavingsUsd / deed, 3),
      p95SlaHeadroomMs: r(p95HeadroomMs, 3),
      queueSensUsPerRps: r(dWaitUsPerRps, 4),
      domainVerified: qStat.p95Ms <= v.targetP95Ms && qStat.rho < 1 && sovUsdPerMReq < legacyUsdPerMReq
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
