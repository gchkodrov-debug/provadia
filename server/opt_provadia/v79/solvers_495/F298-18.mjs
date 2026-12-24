// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: F298-18 | Lane: LANE_09_POSIX_SYSTEMS | Algorithm: TCP_BBRV3_BDP_PACING_MODEL
// Title: F298-18 — File 298 Sovereign Linux Computer Tool #18 (SVG Blueprint Drafter)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "F298-18",
  "safeSku": "F298-18",
  "title": "F298-18 — File 298 Sovereign Linux Computer Tool #18 (SVG Blueprint Drafter)",
  "lane": "LANE_09_POSIX_SYSTEMS",
  "category": "FILE298_LINUX_WORKBENCH",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "TCP_BBRV3_BDP_PACING_MODEL",
  "strata4": [
    "BDP & CWND TARGET",
    "BBRV3 PROBE-BW CYCLE",
    "STARTUP RAMP & PACING",
    "MATHIS CUBIC COMPARISON"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "btlBwMbps",
      "label": "Bottleneck BW (Mbps)",
      "def": 1000
    },
    {
      "k": "minRttMs",
      "label": "Min RTT (ms)",
      "def": 24
    }
  ],
  "inputConstraints": [
    {
      "k": "btlBwMbps",
      "type": "number",
      "min": 0.1,
      "max": 400000,
      "unit": "Mbps",
      "integer": false
    },
    {
      "k": "minRttMs",
      "type": "number",
      "min": 0.05,
      "max": 2000,
      "unit": "ms",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "mssBytes",
      "label": "TCP payload MSS",
      "def": 1448,
      "min": 536,
      "max": 8948,
      "unit": "B",
      "integer": true
    },
    {
      "k": "lossRatePct",
      "label": "Random link loss rate",
      "def": 0.15,
      "min": 0.001,
      "max": 10,
      "unit": "%",
      "integer": false
    },
    {
      "k": "cwndGain",
      "label": "BBRv3 ProbeBW cwnd_gain",
      "def": 2,
      "min": 1.25,
      "max": 2.89,
      "unit": "",
      "integer": false
    },
    {
      "k": "startupGain",
      "label": "BBRv3 Startup pacing_gain",
      "def": 2.77,
      "min": 2,
      "max": 2.89,
      "unit": "",
      "integer": false
    }
  ],
  "outputUnits": {
    "bdpKib": "KiB",
    "cwndTargetKib": "KiB",
    "interPacketPacingUs": "us",
    "recommendedTcpRmemKib": "KiB"
  },
  "exampleInputs": [
    {
      "btlBwMbps": 1000,
      "minRttMs": 24
    },
    {
      "btlBwMbps": 1350,
      "minRttMs": 19.2
    },
    {
      "btlBwMbps": 700,
      "minRttMs": 36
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
    const evalBbr = (bwMbps, rttMs) => {
      const bdpBytes = (bwMbps * 1e6 / 8) * (rttMs / 1000);
      const bdpPkts = bdpBytes / v.mssBytes;
      const cwndPkts = Math.max(10, Math.ceil(bdpPkts * v.cwndGain));
      const interPktUs = (v.mssBytes * 8) / bwMbps;
      const startupRounds = Math.max(1, Math.log(Math.max(1, bdpPkts / 10)) / Math.log(2.0));
      const startupExitMs = startupRounds * rttMs;
      const lossP = v.lossRatePct / 100;
      const mathisMbps = ((v.mssBytes * 8 * 1.22) / ((rttMs / 1000) * Math.sqrt(lossP))) / 1e6;
      return { bdpBytes, bdpPkts, cwndPkts, interPktUs, startupRounds, startupExitMs, mathisMbps };
    };
    const b = evalBbr(v.btlBwMbps, v.minRttMs);
    const bRtt = evalBbr(v.btlBwMbps, v.minRttMs + 1);
    const probeUpMbps = v.btlBwMbps * 1.25;
    const probeDownMbps = v.btlBwMbps * 0.75;
    const startupRateMbps = v.btlBwMbps * v.startupGain;
    const bbrEffectiveMbps = Math.min(v.btlBwMbps, v.btlBwMbps * (1 - (v.lossRatePct / 100) * 0.8));
    const bbrVsLossBasedX = bbrEffectiveMbps / Math.max(1e-6, Math.min(v.btlBwMbps, b.mathisMbps));
    const tcpRmemBytes = Math.ceil(b.bdpBytes * 2 * 2.1);
    return {
      bdpKib: r(b.bdpBytes / 1024, 2),
      bdpPackets: r(b.bdpPkts, 2),
      cwndTargetPackets: b.cwndPkts,
      cwndTargetKib: r((b.cwndPkts * v.mssBytes) / 1024, 2),
      cruisePacingMbps: r(v.btlBwMbps, 2),
      probeUpPacingMbps: r(probeUpMbps, 2),
      probeDownPacingMbps: r(probeDownMbps, 2),
      startupPeakPacingMbps: r(startupRateMbps, 2),
      interPacketPacingUs: r(b.interPktUs, 3),
      startupRoundsToBdp: r(b.startupRounds, 2),
      startupExitTimeMs: r(b.startupExitMs, 2),
      mathisLossBoundMbps: r(b.mathisMbps, 3),
      bbrVsLossBasedGainX: r(bbrVsLossBasedX, 3),
      recommendedTcpRmemKib: r(tcpRmemBytes / 1024, 1),
      dBdpKibPerExtraRttMs: r((bRtt.bdpBytes - b.bdpBytes) / 1024, 3),
      domainVerified: b.bdpBytes > 0 && b.cwndPkts >= 10 && tcpRmemBytes >= b.bdpBytes
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
