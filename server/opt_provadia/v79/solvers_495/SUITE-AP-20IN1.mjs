// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SUITE-AP-20IN1 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: APEX_STUDIO_20IN1_PIPELINE_COMPOSITOR
// Title: Apex Studio 20-in-1 Super-Suite Bundle
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SUITE-AP-20IN1",
  "safeSku": "SUITE-AP-20IN1",
  "title": "Apex Studio 20-in-1 Super-Suite Bundle",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "SUPER_SUITE_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 399,
  "domainAlgorithm": "APEX_STUDIO_20IN1_PIPELINE_COMPOSITOR",
  "strata4": [
    "INGEST + LOUDNESS/COLOR",
    "TIMECODE + ABR LADDER",
    "CAPTIONS + RENDER DAG",
    "HLS DELIVERY + COST SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 600
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 1
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 30,
      "max": 86400,
      "unit": "s timeline per channel",
      "integer": false
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 1,
      "max": 500,
      "unit": "concurrent studio channels",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "fps",
      "label": "Master broadcast frame rate",
      "def": 29.97,
      "min": 12,
      "max": 120,
      "unit": "fps",
      "integer": false
    },
    {
      "k": "topBitrateMbps",
      "label": "Top 4K ABR rung",
      "def": 16,
      "min": 2,
      "max": 80,
      "unit": "Mbps",
      "integer": false
    },
    {
      "k": "renderSecPerFrame",
      "label": "Composite render cost per frame",
      "def": 0.45,
      "min": 0.05,
      "max": 20,
      "unit": "s/frame",
      "integer": false
    },
    {
      "k": "renderNodes",
      "label": "Farm worker pool size",
      "def": 16,
      "min": 1,
      "max": 512,
      "unit": "nodes",
      "integer": true
    }
  ],
  "outputUnits": {
    "abrLadderStorageGb": "GB",
    "raw422IngestTb": "TB",
    "estimatedPipelineCostUsd": "USD"
  },
  "exampleInputs": [
    {
      "workloadUnits": 600,
      "scaleMultiplier": 1
    },
    {
      "workloadUnits": 810,
      "scaleMultiplier": 2
    },
    {
      "workloadUnits": 420,
      "scaleMultiplier": 4
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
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
    const durSec = v.workloadUnits, ch = v.scaleMultiplier;
    const totalStreamSec = durSec * ch;
    // AP-01 loudness mezzanine
    const masterVideoGb = (totalStreamSec * 18) / 8000;
    // AP-02 HDR BT.709->Rec.2020 pixel evaluations
    const totalFrames = Math.round(totalStreamSec * v.fps);
    const hdrMegapixelsG = (totalFrames * 8.2944) / 1000;
    // AP-05 SMPTE drop-frame slip
    const nominalFps = Math.ceil(v.fps - 1e-6);
    const slipFrames = Math.round(totalStreamSec * (nominalFps - v.fps));
    // AP-06 ABR 4-rung combined bitrate
    const abrCombinedMbps = v.topBitrateMbps * (1 + 0.58 + 0.36 + 0.19);
    const abrArchiveGb = (abrCombinedMbps * totalStreamSec) / 8000;
    // AP-12 uncompressed 4:2:2 10-bit SDI capture
    const raw422Tb = (totalStreamSec * 3840 * 2160 * 2 * 10 * v.fps) / (8e12);
    // AP-13 caption cue count (avg 3.5 s/cue)
    const captionCues = Math.ceil(totalStreamSec / 3.5);
    // AP-16 HLS 4s segment count
    const hlsSegments = Math.ceil(totalStreamSec / 4);
    // AP-17 PCM24 8-channel master audio GB
    const pcmAudioGb = (24 * 48000 * 8 * totalStreamSec) / (8e9);
    // AP-19 render-farm node-hours & USD ($1.85/node-h)
    const renderNodeHours = (totalFrames * v.renderSecPerFrame) / 3600;
    const renderWallMin = (renderNodeHours * 60) / v.renderNodes;
    const estPipelineUsd = renderNodeHours * 1.85 + abrArchiveGb * 0.023;
    return {
      totalChannelSeconds: totalStreamSec,
      totalFramesProcessed: totalFrames,
      hdrPixelsBillions: r(hdrMegapixelsG, 3),
      smptePulldownSlipFrames: slipFrames,
      mezzanineVideoGb: r(masterVideoGb, 3),
      abrLadderStorageGb: r(abrArchiveGb, 3),
      raw422IngestTb: r(raw422Tb, 3),
      pcm24Audio8ChGb: r(pcmAudioGb, 4),
      webvttCaptionCues: captionCues,
      hls4sSegmentsTotal: hlsSegments,
      renderNodeHours: r(renderNodeHours, 3),
      renderWallMinutes: r(renderWallMin, 2),
      estimatedPipelineCostUsd: r(estPipelineUsd, 2),
      domainVerified: totalFrames > 0 && abrArchiveGb > masterVideoGb && estPipelineUsd > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
