// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-03 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: OJK03_POISSON_EXPOSURE_FAIL2BAN_MODEL
// Title: OneJobKits #03 — Sovereign Self-Hosted Linux Privacy Hardening Kit
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-03",
  "safeSku": "OJK-03",
  "title": "OneJobKits #03 — Sovereign Self-Hosted Linux Privacy Hardening Kit",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_PDF",
  "track": "NON_WEB3",
  "priceUsd": 24,
  "domainAlgorithm": "OJK03_POISSON_EXPOSURE_FAIL2BAN_MODEL",
  "strata4": [
    "PORT ATTACK SURFACE",
    "FAIL2BAN RATE LIMITING",
    "POISSON BREACH PROB",
    "HARDENING GAIN SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "openPorts",
      "label": "Exposed Listening Ports",
      "def": 2
    },
    {
      "k": "sshFailLimit",
      "label": "Fail2Ban MaxRetry",
      "def": 3
    }
  ],
  "inputConstraints": [
    {
      "k": "openPorts",
      "type": "number",
      "min": 0,
      "max": 1024,
      "unit": "listening ports",
      "integer": true
    },
    {
      "k": "sshFailLimit",
      "type": "number",
      "min": 1,
      "max": 20,
      "unit": "max retries before ban",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "banDurationSec",
      "label": "Fail2Ban jail duration",
      "def": 3600,
      "min": 60,
      "max": 604800,
      "unit": "s",
      "integer": false
    },
    {
      "k": "cveRatePerPortYr",
      "label": "Unpatched exploit arrival rate",
      "def": 0.08,
      "min": 0.001,
      "max": 2,
      "unit": "CVEs/port/yr",
      "integer": false
    },
    {
      "k": "patchWindowDays",
      "label": "Mean time to patch",
      "def": 14,
      "min": 1,
      "max": 180,
      "unit": "days",
      "integer": false
    },
    {
      "k": "dictionarySize",
      "label": "Credential wordlist entries",
      "def": 1000000,
      "min": 1000,
      "max": 1000000000,
      "unit": "",
      "integer": true
    },
    {
      "k": "attackingBotIps",
      "label": "Distributed source IPs",
      "def": 25,
      "min": 1,
      "max": 10000,
      "unit": "",
      "integer": true
    }
  ],
  "outputUnits": {
    "wordlistExhaustionDays": "days",
    "annualBreachProbPct": "%",
    "riskReductionVsDefaultPct": "%",
    "weeklyAuditMinutes": "min/wk"
  },
  "exampleInputs": [
    {
      "openPorts": 2,
      "sshFailLimit": 3
    },
    {
      "openPorts": 3,
      "sshFailLimit": 2
    },
    {
      "openPorts": 1,
      "sshFailLimit": 5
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
    const ports = v.openPorts;
    const retries = v.sshFailLimit;
    const banHrs = v.banDurationSec / 3600;
    const guessesPerIpHr = retries / Math.max(1e-6, banHrs);
    const clusterGuessesHr = guessesPerIpHr * v.attackingBotIps;
    const wordlistExhaustDays = v.dictionarySize / (clusterGuessesHr * 24);
    const exposureLambda = ports * v.cveRatePerPortYr * (v.patchWindowDays / 365);
    const annualBreachProb = 1 - Math.exp(-exposureLambda);
    const baseLambda = 16 * v.cveRatePerPortYr * (45 / 365);
    const baseBreachProb = 1 - Math.exp(-baseLambda);
    const riskReductionPct = ((baseBreachProb - annualBreachProb) / baseBreachProb) * 100;
    const iptablesRules = 6 + ports * 2;
    const auditMinsPerWk = 15 + ports * 8 + retries * 1.5;
    const surfaceScore = ports * 4.5 + Math.log2(1 + guessesPerIpHr) * 6.2;
    const dProbPerPort = (1 - Math.exp(-((ports + 1) * v.cveRatePerPortYr * (v.patchWindowDays / 365)))) - annualBreachProb;
    return {
      guessesPerBotHour: r(guessesPerIpHr, 3),
      botnetGuessesPerHour: r(clusterGuessesHr, 2),
      wordlistExhaustionDays: r(wordlistExhaustDays, 2),
      poissonExposureLambda: r(exposureLambda, 5),
      annualBreachProbPct: r(annualBreachProb * 100, 4),
      riskReductionVsDefaultPct: r(riskReductionPct, 3),
      firewallRuleCount: iptablesRules,
      weeklyAuditMinutes: r(auditMinsPerWk, 1),
      attackSurfaceIndex: r(surfaceScore, 3),
      marginalBreachProbPerPortPct: r(dProbPerPort * 100, 4),
      domainVerified: annualBreachProb >= 0 && annualBreachProb < 1 && wordlistExhaustDays > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
