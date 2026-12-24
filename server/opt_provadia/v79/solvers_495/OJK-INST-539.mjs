// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-539 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: ROOM_EIGENMODES_BONELLO_SOLVER_539
// Title: Software #539 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-539",
  "safeSku": "OJK-INST-539",
  "title": "Software #539 — PROVADIA OneJobKitsAcoustic RT60 Verifier v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "ROOM_EIGENMODES_BONELLO_SOLVER_539",
  "strata4": [
    "BOLT-RATIO GEOMETRY",
    "3D EIGENMODE ENUMERATION",
    "BONELLO BAND DENSITY",
    "OJK-539 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "volM3",
      "label": "Studio Volume (m3)",
      "def": 292
    },
    {
      "k": "alpha",
      "label": "Mean Absorption",
      "def": 0.32
    }
  ],
  "inputConstraints": [
    {
      "k": "volM3",
      "type": "number",
      "min": 10,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "alpha",
      "type": "number",
      "min": 0.02,
      "max": 0.98,
      "unit": "sabins/m2",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "ratioL",
      "label": "Length ratio",
      "def": 1.62,
      "min": 1,
      "max": 3.5,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "ratioW",
      "label": "Width ratio",
      "def": 1.24,
      "min": 0.7,
      "max": 2.5,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "speedSoundMs",
      "label": "Speed of sound",
      "def": 343,
      "min": 310,
      "max": 365,
      "unit": "m/s",
      "integer": false
    }
  ],
  "outputUnits": {
    "f100AxialHz": "Hz",
    "schroederCutoffHz": "Hz",
    "modeBandwidthHz": "Hz",
    "meanModeSpacingHz": "Hz"
  },
  "exampleInputs": [
    {
      "volM3": 292,
      "alpha": 0.32
    },
    {
      "volM3": 394.2,
      "alpha": 0.256
    },
    {
      "volM3": 204.4,
      "alpha": 0.48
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
    const analyze = (vol, a) => {
      const H = Math.cbrt(vol / (v.ratioL * v.ratioW));
      const L = H * v.ratioL, W = H * v.ratioW;
      const c = v.speedSoundMs;
      const S = 2 * (L * W + L * H + W * H);
      const rt60 = (0.161 * vol) / (-S * Math.log(Math.max(1e-4, 1 - a)));
      const fc = 2000 * Math.sqrt(rt60 / vol);
      const fCap = Math.min(280, Math.max(160, fc * 1.4));
      const modes = [];
      const nxMax = Math.ceil((2 * fCap * L) / c);
      const nyMax = Math.ceil((2 * fCap * W) / c);
      const nzMax = Math.ceil((2 * fCap * H) / c);
      let axial = 0, tangential = 0, oblique = 0;
      for (let nx = 0; nx <= nxMax; nx++) {
        for (let ny = 0; ny <= nyMax; ny++) {
          for (let nz = 0; nz <= nzMax; nz++) {
            if (nx === 0 && ny === 0 && nz === 0) continue;
            const f = 0.5 * c * Math.hypot(nx / L, ny / W, nz / H);
            if (f <= fCap) {
              modes.push(f);
              const nzCnt = (nx > 0 ? 1 : 0) + (ny > 0 ? 1 : 0) + (nz > 0 ? 1 : 0);
              if (nzCnt === 1) axial++; else if (nzCnt === 2) tangential++; else oblique++;
            }
          }
        }
      }
      modes.sort((x, y) => x - y);
      let minGap = Infinity;
      for (let i = 1; i < modes.length; i++) minGap = Math.min(minGap, modes[i] - modes[i - 1]);
      const meanGap = modes.length > 1 ? (modes[modes.length - 1] - modes[0]) / (modes.length - 1) : 0;
      const f100 = c / (2 * L);
      const f010 = c / (2 * W);
      const f001 = c / (2 * H);
      const modeBwHz = 2.2 / rt60;
      const modalOverlapAt125Hz = (4 * Math.PI * vol * 125 * 125 / (c * c * c)) * modeBwHz;
      const weylCumulative = (4 * Math.PI * vol / 3) * Math.pow(fCap / c, 3) + (Math.PI * S / 4) * Math.pow(fCap / c, 2);
      return { L, W, H, rt60, fc, fCap, total: modes.length, axial, tangential, oblique, minGap, meanGap, f100, f010, f001, modeBwHz, modalOverlapAt125Hz, weylCumulative };
    };
    const m = analyze(v.volM3, v.alpha);
    const mPlus = analyze(v.volM3 + 10, v.alpha);
    const dF100Per10m3 = mPlus.f100 - m.f100;
    return {
      roomLengthM: r(m.L, 2),
      roomWidthM: r(m.W, 2),
      roomHeightM: r(m.H, 2),
      eyringRt60Sec: r(m.rt60, 4),
      schroederCutoffHz: r(m.fc, 1),
      f100AxialHz: r(m.f100, 2),
      f010AxialHz: r(m.f010, 2),
      f001AxialHz: r(m.f001, 2),
      enumeratedModesCount: m.total,
      weylPredictedModes: r(m.weylCumulative, 1),
      axialModeCount: m.axial,
      obliqueModeCount: m.oblique,
      meanModeSpacingHz: r(m.meanGap, 3),
      modeBandwidthHz: r(m.modeBwHz, 3),
      modalOverlapAt125Hz: r(m.modalOverlapAt125Hz, 3),
      dF100HzPer10m3: r(dF100Per10m3, 4),
      domainVerified: m.total > 0 && m.f100 < m.f010 && m.f010 < m.f001 && m.modeBwHz > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
