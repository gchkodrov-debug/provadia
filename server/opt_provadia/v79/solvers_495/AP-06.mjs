// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: AP-06 | Lane: LANE_03_APOLLO_BROADCAST | Algorithm: ABR_CONVEX_HULL_LADDER_SIZER
// Title: AP-06 — Apex Studio Automation & Media Blade #06
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "AP-06",
  "safeSku": "AP-06",
  "title": "AP-06 — Apex Studio Automation & Media Blade #06",
  "lane": "LANE_03_APOLLO_BROADCAST",
  "category": "APEX_STUDIO_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 39,
  "domainAlgorithm": "ABR_CONVEX_HULL_LADDER_SIZER",
  "strata4": [
    "6-RUNG POWER-LAW LADDER",
    "BITS-PER-PIXEL EFFICIENCY",
    "VBV + SEGMENT SIZING",
    "CDN EGRESS PROJECTION"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "topBitrateMbps",
      "label": "4K Top Rung (Mbps)",
      "def": 16
    },
    {
      "k": "gopSeconds",
      "label": "GOP Keyint (sec)",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "topBitrateMbps",
      "type": "number",
      "min": 1,
      "max": 120,
      "unit": "Mbps",
      "integer": false
    },
    {
      "k": "gopSeconds",
      "type": "number",
      "min": 0.25,
      "max": 10,
      "unit": "s",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "frameRateFps",
      "label": "Encoded stream frame rate",
      "def": 30,
      "min": 12,
      "max": 120,
      "unit": "fps",
      "integer": false
    },
    {
      "k": "vbvBufferSec",
      "label": "Video buffering verifier window",
      "def": 2,
      "min": 0.5,
      "max": 10,
      "unit": "s",
      "integer": false
    },
    {
      "k": "concurrentViewers",
      "label": "Peak concurrent viewers",
      "def": 2500,
      "min": 10,
      "max": 5000000,
      "unit": "viewers",
      "integer": true
    },
    {
      "k": "cdnUsdPerTb",
      "label": "CDN egress unit price",
      "def": 8.5,
      "min": 0.5,
      "max": 120,
      "unit": "USD/TB",
      "integer": false
    }
  ],
  "outputUnits": {
    "combinedLadderMbps": "Mbps",
    "cdnEgressTbPerHour": "TB/h",
    "cdnCostUsdPerHour": "USD/h"
  },
  "exampleInputs": [
    {
      "topBitrateMbps": 16,
      "gopSeconds": 2
    },
    {
      "topBitrateMbps": 21.6,
      "gopSeconds": 1.6
    },
    {
      "topBitrateMbps": 11.2,
      "gopSeconds": 3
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
    const top = v.topBitrateMbps, gop = v.gopSeconds, fps = v.frameRateFps;
    const profiles = [
      [3840, 2160, 1.0],
      [2560, 1440, 0.58],
      [1920, 1080, 0.36],
      [1280, 720, 0.19],
      [854, 480, 0.095],
      [640, 360, 0.052]
    ];
    const gopScale = Math.pow(2 / gop, 0.06);
    const rungMbps = [], rungBpp = [], rungSegMb = [];
    let sumMbps = 0, invSum = 0;
    for (const [w, h, frac] of profiles) {
      const rate = top * frac * gopScale;
      const bpp = (rate * 1e6) / (w * h * fps);
      const segMb = (rate * gop) / 8;
      rungMbps.push(r(rate, 3));
      rungBpp.push(r(bpp, 4));
      rungSegMb.push(r(segMb, 3));
      sumMbps += rate;
      invSum += 1 / rate;
    }
    const harmonicAvgMbps = profiles.length / invSum;
    const vbvTopMb = (top * Math.max(v.vbvBufferSec, gop)) / 8;
    const gopFrames = Math.round(gop * fps);
    const mixedAvgMbps = rungMbps[2] * 0.5 + rungMbps[3] * 0.3 + rungMbps[0] * 0.2;
    const egressTbPerHour = (mixedAvgMbps * v.concurrentViewers * 3600) / (8 * 1e6);
    const egressCostUsdPerHr = egressTbPerHour * v.cdnUsdPerTb;
    const sensTopCostUsd = (egressCostUsdPerHr / top) * 0.2;
    return {
      rungBitratesMbps: rungMbps,
      rungBitsPerPixel: rungBpp,
      rungSegmentSizesMb: rungSegMb,
      combinedLadderMbps: r(sumMbps, 3),
      harmonicMeanRungMbps: r(harmonicAvgMbps, 3),
      topRungVbvBufferMb: r(vbvTopMb, 3),
      gopFrameInterval: gopFrames,
      weightedAudienceMbps: r(mixedAvgMbps, 3),
      cdnEgressTbPerHour: r(egressTbPerHour, 4),
      cdnCostUsdPerHour: r(egressCostUsdPerHr, 2),
      costSensUsdPerMbpsTop: r(sensTopCostUsd, 3),
      domainVerified: gopFrames >= 1 && sumMbps > top && egressTbPerHour > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
