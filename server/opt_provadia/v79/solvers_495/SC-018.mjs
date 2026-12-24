// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-018 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: SCHROEDER_QRD_PRIME_DIFFUSER_DFT_ACOUSTICS
// Title: SC-018 — Sovereign Craft Parametric CAD, Stonework & Horology Module #18
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

function compileRealBinaryGlb(boxes) {
  const pos = [], idx = [];
  const addBox = (cx, cy, cz, sx, sy, sz) => {
    const base = pos.length / 3, hx = sx / 2, hy = sy / 2, hz = sz / 2;
    [[cx-hx,cy-hy,cz-hz],[cx+hx,cy-hy,cz-hz],[cx+hx,cy+hy,cz-hz],[cx-hx,cy+hy,cz-hz],[cx-hx,cy-hy,cz+hz],[cx+hx,cy-hy,cz+hz],[cx+hx,cy+hy,cz+hz],[cx-hx,cy+hy,cz+hz]].forEach((p) => pos.push(...p));
    [0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,3,2,6,3,6,7,0,3,7,0,7,4,1,5,6,1,6,2].forEach((i) => idx.push(base + i));
  };
  for (const b of boxes) addBox(b[0], b[1], b[2], b[3], b[4], b[5]);
  const posBytes = Buffer.from(new Float32Array(pos).buffer);
  const idxBytes = Buffer.from(new Uint32Array(idx).buffer);
  const pad4 = (n) => (4 - (n % 4)) % 4;
  const binBuf = Buffer.concat([posBytes, idxBytes, Buffer.alloc(pad4(posBytes.length + idxBytes.length))]);
  const jsonStr = JSON.stringify({ asset: { version: '2.0', generator: 'PROVADIA-v80-CSG' }, buffers: [{ byteLength: binBuf.length }], bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: posBytes.length }, { buffer: 0, byteOffset: posBytes.length, byteLength: idxBytes.length }], accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3' }, { bufferView: 1, componentType: 5125, count: idx.length, type: 'SCALAR' }], meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }] });
  const jsonPad = Buffer.from(jsonStr.padEnd(jsonStr.length + pad4(Buffer.byteLength(jsonStr)), ' '));
  const glb = Buffer.alloc(28 + jsonPad.length + binBuf.length);
  glb.writeUInt32LE(0x46546c67, 0); glb.writeUInt32LE(2, 4); glb.writeUInt32LE(glb.length, 8);
  glb.writeUInt32LE(jsonPad.length, 12); glb.writeUInt32LE(0x4e4f534a, 16); jsonPad.copy(glb, 20);
  glb.writeUInt32LE(binBuf.length, 20 + jsonPad.length); glb.writeUInt32LE(0x004e4942, 24 + jsonPad.length); binBuf.copy(glb, 28 + jsonPad.length);
  return { measuredVertices: pos.length / 3, measuredTriangles: idx.length / 3, glbByteLength: glb.length, glbSha256: crypto.createHash('sha256').update(glb).digest('hex') };
}

export const SKU_META = Object.freeze({
  "skuId": "SC-018",
  "safeSku": "SC-018",
  "title": "SC-018 — Sovereign Craft Parametric CAD, Stonework & Horology Module #18",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 179,
  "domainAlgorithm": "SCHROEDER_QRD_PRIME_DIFFUSER_DFT_ACOUSTICS",
  "strata4": [
    "QUADRATIC RESIDUE SEQ",
    "WELL DEPTHS & BANDWIDTH",
    "DFT SCATTER FLATNESS",
    "QRD BAFFLE GLB SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "primeN",
      "label": "QRD Prime Order N",
      "def": 7
    },
    {
      "k": "designFreqHz",
      "label": "Design Freq (Hz)",
      "def": 500
    }
  ],
  "inputConstraints": [
    {
      "k": "primeN",
      "type": "number",
      "min": 3,
      "max": 97,
      "unit": "QRD prime order N",
      "integer": true
    },
    {
      "k": "designFreqHz",
      "type": "number",
      "min": 80,
      "max": 4000,
      "unit": "Hz lower design frequency",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "wellWidthCm",
      "label": "Acoustic well width",
      "def": 6.8,
      "min": 1.5,
      "max": 25,
      "unit": "cm",
      "integer": false
    },
    {
      "k": "airTempC",
      "label": "Room air temperature",
      "def": 20,
      "min": -10,
      "max": 45,
      "unit": "C",
      "integer": false
    },
    {
      "k": "panelHeightM",
      "label": "Diffuser alcove height",
      "def": 2.4,
      "min": 0.6,
      "max": 8,
      "unit": "m",
      "integer": false
    },
    {
      "k": "woodDensityKgM3",
      "label": "Timber density",
      "def": 620,
      "min": 350,
      "max": 950,
      "unit": "kg/m3",
      "integer": false
    }
  ],
  "outputUnits": {
    "maxWellDepthCm": "cm",
    "upperCutoffFreqHz": "Hz",
    "diffusionBandwidthOct": "octaves",
    "timberPanelMassKg": "kg"
  },
  "exampleInputs": [
    {
      "primeN": 7,
      "designFreqHz": 500
    },
    {
      "primeN": 11,
      "designFreqHz": 400
    },
    {
      "primeN": 5,
      "designFreqHz": 750
    }
  ],
  "exampleInputsSource": "override(defaults + 2 author vectors)"
});

const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function crossFieldCheck(v) {
  const n = v.primeN; if (n < 3) return 'primeN must be >= 3'; for (let d = 2; d * d <= n; d++) { if (n % d === 0) return 'primeN must be a prime number for QRD flatness'; }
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
    const N = v.primeN, f0 = v.designFreqHz;
    const cMs = 331.3 + 0.606 * v.airTempC;
    const lambda0M = cMs / f0;
    const seq = Array.from({ length: N }, (_, n) => (n * n) % N);
    const activeWellDepthsCm = seq.slice(1).map((s) => r((s / N) * (lambda0M / 2) * 100, 2));
    const maxWellDepthCm = Math.max(...activeWellDepthsCm);
    const meanWellDepthCm = activeWellDepthsCm.reduce((a, b) => a + b, 0) / activeWellDepthsCm.length;
    
    const fHighHz = cMs / (2 * (v.wellWidthCm / 100));
    const bandwidthOctaves = Math.log2(Math.max(1.01, fHighHz / f0));
    const totalWidthCm = N * v.wellWidthCm;
    
    let minMag = Infinity, maxMag = 0;
    for (let k = 1; k < N; k++) {
      let re = 0, im = 0;
      for (let n = 0; n < N; n++) {
        const phi = (-2 * Math.PI * (seq[n] + k * n)) / N;
        re += Math.cos(phi);
        im += Math.sin(phi);
      }
      const mag = Math.hypot(re, im);
      minMag = Math.min(minMag, mag);
      maxMag = Math.max(maxMag, mag);
    }
    const theoreticalMag = Math.sqrt(N);
    const dftRippleDb = 20 * Math.log10(maxMag / Math.max(1e-9, minMag));
    const activePhases = seq.slice(1).map((s) => (2 * Math.PI * s) / N);
    const meanPhase = activePhases.reduce((a, b) => a + b, 0) / activePhases.length;
    const phaseVarRad2 = activePhases.reduce((a, p) => a + Math.pow(p - meanPhase, 2), 0) / activePhases.length;
    const qtrWaveResFreqHz = cMs / (4 * (maxWellDepthCm / 100));
    
    const finsVolM3 = (N + 1) * 0.012 * (maxWellDepthCm / 100) * v.panelHeightM;
    const fillVolM3 = seq.reduce((acc, s) => acc + ((N - s) / N) * (lambda0M / 2), 0) * (v.wellWidthCm / 100) * v.panelHeightM * 0.35;
    const panelMassKg = (finsVolM3 + fillVolM3) * v.woodDensityKgM3;
    
    const boxes = seq.map((s, n) => {
      const depthM = Math.max(0.01, (s / N) * (lambda0M / 2));
      return [(n - (N - 1) / 2) * (v.wellWidthCm / 100), v.panelHeightM / 2, depthM / 2, (v.wellWidthCm * 0.92) / 100, v.panelHeightM, depthM];
    });
    const glb = compileRealBinaryGlb(boxes);
    const dMaxDepthPer10Hz = ((Math.max(...seq) / N) * ((cMs / (f0 + 10)) / 2) * 100) - maxWellDepthCm;
    
    return {
      qrdPrimeOrder: N,
      designWavelengthCm: r(lambda0M * 100, 2),
      maxWellDepthCm: r(maxWellDepthCm, 2),
      meanActiveWellDepthCm: r(meanWellDepthCm, 2),
      activeWellDepthsCm,
      quarterWaveResFreqHz: r(qtrWaveResFreqHz, 2),
      diffusionBandwidthOct: r(bandwidthOctaves, 3),
      totalAlcoveWidthCm: r(totalWidthCm, 2),
      measuredDftMaxBinMag: r(maxMag, 4),
      wellAspectDepthToWidth: r(maxWellDepthCm / v.wellWidthCm, 3),
      phaseDispersionRad2: r(phaseVarRad2, 4),
      timberPanelMassKg: r(panelMassKg, 2),
      dMaxDepthCmPer10Hz: r(dMaxDepthPer10Hz, 3),
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: dftRippleDb < 0.01 && maxWellDepthCm > 0 && bandwidthOctaves > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
