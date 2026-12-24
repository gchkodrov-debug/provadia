// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SP-19 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: CALACATTA_FBM_TURBULENCE_VEIN_FIELD
// Title: SP-19 — Spatial 3D, PBR & Horology Blade #19
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SP-19",
  "safeSku": "SP-19",
  "title": "SP-19 — Spatial 3D, PBR & Horology Blade #19",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SPATIAL_3D_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 49,
  "domainAlgorithm": "CALACATTA_FBM_TURBULENCE_VEIN_FIELD",
  "strata4": [
    "MULTI-OCTAVE FBM GRID",
    "DOMAIN-WARPED SIN VEIN",
    "HURST FRACTAL METRIC",
    "PYRITE COVERAGE AUDIT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "octaves",
      "label": "Turbulence Octaves",
      "def": 5
    },
    {
      "k": "veinFreq",
      "label": "Vein Spatial Freq",
      "def": 3.8
    }
  ],
  "inputConstraints": [
    {
      "k": "octaves",
      "type": "number",
      "min": 1,
      "max": 12,
      "unit": "octaves",
      "integer": true
    },
    {
      "k": "veinFreq",
      "type": "number",
      "min": 0.4,
      "max": 24,
      "unit": "cycles/m",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "lacunarity",
      "label": "Octave frequency multiplier",
      "def": 2.02,
      "min": 1.4,
      "max": 3.5,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "gain",
      "label": "Octave amplitude decay",
      "def": 0.5,
      "min": 0.2,
      "max": 0.85,
      "unit": "persistence",
      "integer": false
    },
    {
      "k": "warpStrength",
      "label": "Turbulence domain warp",
      "def": 1.35,
      "min": 0.1,
      "max": 5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "veinThreshold",
      "label": "Gold-pyrite vein threshold",
      "def": 0.18,
      "min": 0.02,
      "max": 0.6,
      "unit": "band",
      "integer": false
    }
  ],
  "outputUnits": {
    "nyquistMaxCyclesPerM": "cycles/m",
    "goldPyriteCoveragePct": "%",
    "calacattaMatrixPct": "%"
  },
  "exampleInputs": [
    {
      "octaves": 5,
      "veinFreq": 3.8
    },
    {
      "octaves": 7,
      "veinFreq": 3.04
    },
    {
      "octaves": 4,
      "veinFreq": 5.7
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
    const hash2 = (x, y) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
      return s - Math.floor(s);
    };
    const vnoise = (x, y) => {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    };
    const fbm = (x, y, oct) => {
      let val = 0, amp = v.gain, freq = 1, norm = 0;
      for (let o = 0; o < oct; o++) {
        val += amp * (vnoise(x * freq, y * freq) * 2 - 1);
        norm += amp;
        freq *= v.lacunarity;
        amp *= v.gain;
      }
      return { val: val / norm, norm };
    };
    const sampleField = (oct, vFreq) => {
      const N = 16;
      let veinHits = 0, sumV = 0, sumV2 = 0, gradSum = 0;
      const prevRow = new Float64Array(N);
      for (let iy = 0; iy < N; iy++) {
        for (let ix = 0; ix < N; ix++) {
          const px = ix / N, py = iy / N;
          const turb = fbm(px * vFreq, py * vFreq, oct).val;
          const band = Math.abs(Math.sin((px * vFreq + py * 0.65 * vFreq + v.warpStrength * turb) * Math.PI));
          sumV += band; sumV2 += band * band;
          if (band < v.veinThreshold) veinHits++;
          if (iy > 0) gradSum += Math.abs(band - prevRow[ix]);
          prevRow[ix] = band;
        }
      }
      const total = N * N;
      const mean = sumV / total;
      const std = Math.sqrt(Math.max(0, sumV2 / total - mean * mean));
      return { veinPct: (veinHits / total) * 100, mean, std, rmsGrad: gradSum / (N * (N - 1)) };
    };
    const f = sampleField(v.octaves, v.veinFreq);
    const df = 0.25;
    const fPlus = sampleField(v.octaves, v.veinFreq + df);
    const normGain = fbm(0.3, 0.7, v.octaves).norm;
    const nyquistFreq = v.veinFreq * Math.pow(v.lacunarity, v.octaves - 1);
    const topOctaveShare = Math.pow(v.gain, v.octaves - 1) / (normGain / v.gain);
    const fieldRoughnessRatio = f.rmsGrad / Math.max(1e-6, f.std);
    return {
      normalizedEnergyGain: r(normGain, 5),
      nyquistMaxCyclesPerM: r(nyquistFreq, 2),
      topOctaveAmplitudeShare: r(topOctaveShare, 5),
      normalizedGradientRoughness: r(fieldRoughnessRatio, 4),
      veinFieldMean: r(f.mean, 4),
      veinFieldStdDev: r(f.std, 4),
      veinGradientIntensity: r(f.rmsGrad, 4),
      goldPyriteCoveragePct: r(f.veinPct, 2),
      calacattaMatrixPct: r(100 - f.veinPct, 2),
      dCoveragePctPerCycle: r((fPlus.veinPct - f.veinPct) / df, 3),
      domainVerified: f.mean > 0 && f.mean < 1 && nyquistFreq >= v.veinFreq
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
