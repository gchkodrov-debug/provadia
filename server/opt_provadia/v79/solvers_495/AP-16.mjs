// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-16 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: LL_HLS_CMAF_SEGMENT_CDN_MODEL
// Title: AP-16 — Apex Studio Automation & Media Blade #16
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-16",
  "safeSku": "AP-16",
  "title": "AP-16 — Apex Studio Automation & Media Blade #16",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "LL_HLS_CMAF_SEGMENT_CDN_MODEL",
  "strata4": [
    "SEGMENT + PART CHUNKING",
    "MANIFEST + HEADER OVERHEAD",
    "GLASS-TO-GLASS LATENCY",
    "CACHE CHURN + RTT MARGIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "segmentSec",
      "label": "HLS Segment Duration (s)",
      "def": 4
    },
    {
      "k": "streamHours",
      "label": "Total Stream Hours",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "segmentSec",
      "type": "number",
      "min": 0.5,
      "max": 12,
      "unit": "s",
      "integer": false
    },
    {
      "k": "streamHours",
      "type": "number",
      "min": 0.1,
      "max": 72,
      "unit": "h",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "streamBitrateMbps",
      "label": "Encoded media stream rate",
      "def": 8,
      "min": 0.5,
      "max": 80,
      "unit": "Mbps",
      "integer": false
    },
    {
      "k": "llPartsPerSegment",
      "label": "LL-HLS CMAF partial chunks per segment",
      "def": 8,
      "min": 2,
      "max": 20,
      "unit": "parts",
      "integer": true
    },
    {
      "k": "playerBufferSegs",
      "label": "Live player target buffer depth",
      "def": 2.5,
      "min": 1,
      "max": 6,
      "unit": "segs",
      "integer": false
    },
    {
      "k": "clientRttMs",
      "label": "Client-to-edge TCP/QUIC RTT",
      "def": 45,
      "min": 5,
      "max": 400,
      "unit": "ms",
      "integer": false
    },
    {
      "k": "httpHeaderBytes",
      "label": "HTTP/TLS framing per segment",
      "def": 980,
      "min": 200,
      "max": 4096,
      "unit": "B",
      "integer": true
    }
  ],
  "outputUnits": {
    "segmentPayloadMb": "MB",
    "standardLatencySec": "s",
    "totalStreamPayloadGb": "GB"
  },
  "exampleInputs": [
    {
      "segmentSec": 4,
      "streamHours": 2
    },
    {
      "segmentSec": 5.4,
      "streamHours": 1.6
    },
    {
      "segmentSec": 2.8,
      "streamHours": 3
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
    const seg = v.segmentSec, hrs = v.streamHours;
    const totalSec = hrs * 3600;
    const segCount = Math.ceil(totalSec / seg);
    const optPartSec = Math.max(0.15, seg / v.llPartsPerSegment);
    const partCount = Math.ceil(totalSec / optPartSec);
    const segPayloadBytes = (v.streamBitrateMbps * 1e6 * seg) / 8;
    const overheadPct = (v.httpHeaderBytes / (segPayloadBytes + v.httpHeaderBytes)) * 100;
    const rawManifestBytes = segCount * 92 + 240;
    const estGzipManifestKb = (rawManifestBytes * 0.24) / 1024;
    const totalDataGb = ((segPayloadBytes + v.httpHeaderBytes) * segCount) / 1e9;
    const nominalLatencySec = seg * v.playerBufferSegs + v.clientRttMs / 1000;
    const llHlsLatencySec = optPartSec * 3 + v.clientRttMs / 1000;
    const requestsPerViewerMin = 60 / seg;
    const rttSafetyRatio = (seg * 1000) / v.clientRttMs;
    return {
      totalSegments: segCount,
      llHlsPartDurationSec: r(optPartSec, 3),
      llHlsPartialSegments: partCount,
      segmentPayloadMb: r(segPayloadBytes / 1e6, 3),
      framingOverheadPct: r(overheadPct, 4),
      rawManifestKb: r(rawManifestBytes / 1024, 2),
      gzipManifestKb: r(estGzipManifestKb, 2),
      totalStreamPayloadGb: r(totalDataGb, 3),
      standardLatencySec: r(nominalLatencySec, 3),
      llHlsLatencySec: r(llHlsLatencySec, 3),
      cdnRequestsPerViewerMin: r(requestsPerViewerMin, 2),
      segmentToRttRatio: r(rttSafetyRatio, 1),
      latencyGainFromLlSec: r(nominalLatencySec - llHlsLatencySec, 3),
      domainVerified: segCount >= 1 && rttSafetyRatio > 1 && overheadPct < 10
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
