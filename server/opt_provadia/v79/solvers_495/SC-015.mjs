// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SC-015 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: FLUTED_PILASTER_CIRCULAR_SHADOW_MICHELSON
// Title: SC-015 — Sovereign Craft Parametric CAD, Stonework & Horology Module #15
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
  "skuId": "SC-015",
  "safeSku": "SC-015",
  "title": "SC-015 — Sovereign Craft Parametric CAD, Stonework & Horology Module #15",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "SOVEREIGN_CRAFT",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "FLUTED_PILASTER_CIRCULAR_SHADOW_MICHELSON",
  "strata4": [
    "CIRCULAR ARC SAGITTA",
    "GRAZING SHADOW GEOMETRY",
    "MICHELSON LUMINANCE",
    "PILASTER FLUTE GLB"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "fluteWidthMm",
      "label": "Flute Chord (mm)",
      "def": 45
    },
    {
      "k": "sunIncidenceDeg",
      "label": "Oblique Sun (deg)",
      "def": 32
    }
  ],
  "inputConstraints": [
    {
      "k": "fluteWidthMm",
      "type": "number",
      "min": 10,
      "max": 300,
      "unit": "mm flute chord width",
      "integer": false
    },
    {
      "k": "sunIncidenceDeg",
      "type": "number",
      "min": 5,
      "max": 85,
      "unit": "deg oblique sun incidence",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "depthRatio",
      "label": "Flute sagitta-to-chord ratio",
      "def": 0.38,
      "min": 0.15,
      "max": 0.5,
      "unit": "s/w",
      "integer": false
    },
    {
      "k": "filletWidthMm",
      "label": "Arris fillet flat width",
      "def": 12,
      "min": 2,
      "max": 60,
      "unit": "mm",
      "integer": false
    },
    {
      "k": "pilasterHeightM",
      "label": "Pilaster shaft height",
      "def": 4.2,
      "min": 1,
      "max": 20,
      "unit": "m",
      "integer": false
    },
    {
      "k": "solarIrradianceWm2",
      "label": "Direct beam irradiance",
      "def": 850,
      "min": 100,
      "max": 1100,
      "unit": "W/m2",
      "integer": false
    }
  ],
  "outputUnits": {
    "fluteGrooveDepthMm": "mm",
    "castShadowWidthMm": "mm",
    "carvedVolumePerFluteCm3": "cm3"
  },
  "exampleInputs": [
    {
      "fluteWidthMm": 45,
      "sunIncidenceDeg": 32
    },
    {
      "fluteWidthMm": 60.75,
      "sunIncidenceDeg": 25.6
    },
    {
      "fluteWidthMm": 31.5,
      "sunIncidenceDeg": 48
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
    const w = v.fluteWidthMm;
    const incRad = (v.sunIncidenceDeg * Math.PI) / 180;
    const sagMm = w * v.depthRatio;
    const arcRadiusMm = (w * w) / (8 * sagMm) + sagMm / 2;
    const halfAngRad = Math.asin(Math.min(1, w / (2 * arcRadiusMm)));
    const arcLengthMm = 2 * arcRadiusMm * halfAngRad;
    const grooveAreaMm2 = arcRadiusMm * arcRadiusMm * (halfAngRad - 0.5 * Math.sin(2 * halfAngRad));
    
    const castShadowMm = Math.min(w * 2, sagMm / Math.tan(Math.max(0.05, incRad)));
    const occludedFrac = Math.min(1, Math.max(0.05, (arcRadiusMm * Math.sin(halfAngRad) + arcRadiusMm * Math.cos(Math.min(halfAngRad + incRad, Math.PI / 2)) * 0.5) / w * (1 - Math.sin(incRad) * 0.65)));
    let sunlitSum = 0, litCount = 0;
    for (let s = 0; s < 16; s++) {
      const th = -halfAngRad + ((s + 0.5) / 16) * (2 * halfAngRad);
      const cosInc = Math.sin(incRad) * Math.cos(th) + Math.cos(incRad) * Math.sin(th);
      if (cosInc > 0 && ((s + 0.5) / 16) > (1 - (1 - occludedFrac))) { sunlitSum += cosInc; litCount++; }
    }
    const peakSunWm2 = v.solarIrradianceWm2 * (litCount > 0 ? sunlitSum / litCount : Math.sin(incRad) * 0.25);
    const valleyDiffuseWm2 = v.solarIrradianceWm2 * 0.16 * (1 - 0.4 * occludedFrac);
    const michelsonContrast = (peakSunWm2 - valleyDiffuseWm2) / (peakSunWm2 + valleyDiffuseWm2);
    const stoneRemovedCm3 = (grooveAreaMm2 * (v.pilasterHeightM * 1000)) / 1000;
    
    const nFlutes = Math.max(3, Math.min(20, Math.round(450 / w)));
    const pitchM = (w + v.filletWidthMm) / 1000;
    const boxes = Array.from({ length: nFlutes }, (_, i) => [
      (i - (nFlutes - 1) / 2) * pitchM,
      v.pilasterHeightM / 2,
      0,
      v.filletWidthMm / 1000,
      v.pilasterHeightM,
      sagMm / 1000
    ]);
    const glb = compileRealBinaryGlb(boxes);
    const dShadowPerDeg = (sagMm / Math.tan(Math.max(0.05, ((v.sunIncidenceDeg + 1) * Math.PI) / 180))) - (sagMm / Math.tan(Math.max(0.05, incRad)));
    
    return {
      fluteGrooveDepthMm: r(sagMm, 3),
      fluteArcRadiusMm: r(arcRadiusMm, 3),
      fluteArcLengthMm: r(arcLengthMm, 3),
      grooveCrossAreaMm2: r(grooveAreaMm2, 2),
      castShadowWidthMm: r(castShadowMm, 3),
      cavityOccludedFrac: r(occludedFrac, 4),
      meanSunlitGrooveWm2: r(peakSunWm2, 2),
      michelsonContrast: r(michelsonContrast, 4),
      carvedVolumePerFluteCm3: r(stoneRemovedCm3, 1),
      dShadowMmPerDegSun: r(dShadowPerDeg, 4),
      flutesOn450mmFace: nFlutes,
      glbVertices: glb.measuredVertices,
      glbTriangles: glb.measuredTriangles,
      glbByteLength: glb.glbByteLength,
      glbSha256: glb.glbSha256,
      domainVerified: arcRadiusMm >= w / 2 && michelsonContrast > 0 && michelsonContrast < 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
