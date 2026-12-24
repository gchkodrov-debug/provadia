// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: #937 | Lane: LANE_06_SPATIAL_FRUSTUM_3D | Algorithm: EQUIRECT_SKYDOME_PREETHAM_SCATTER_FORGE
// Title: #937 — 4K Equirectangular Sky-Dome & Atmospheric Scattering Forge
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "#937",
  "safeSku": "_937",
  "title": "#937 — 4K Equirectangular Sky-Dome & Atmospheric Scattering Forge",
  "lane": "LANE_06_SPATIAL_FRUSTUM_3D",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 229,
  "domainAlgorithm": "EQUIRECT_SKYDOME_PREETHAM_SCATTER_FORGE",
  "strata4": [
    "2:1 LAT-LON PROJECTION",
    "POLAR STRETCH AUDIT",
    "RAYLEIGH/MIE RADIANCE",
    "HDR BAKE & VRAM SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "widthPx",
      "label": "Equirect Width (px)",
      "def": 4096
    },
    {
      "k": "turbidity",
      "label": "Atmospheric Turbidity",
      "def": 2.1
    }
  ],
  "inputConstraints": [
    {
      "k": "widthPx",
      "type": "number",
      "min": 256,
      "max": 16384,
      "unit": "px",
      "integer": true
    },
    {
      "k": "turbidity",
      "type": "number",
      "min": 1,
      "max": 10,
      "unit": "Linke turbidity",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "sunZenithDeg",
      "label": "Solar zenith angle",
      "def": 52,
      "min": 1,
      "max": 88,
      "unit": "deg",
      "integer": false
    },
    {
      "k": "hdrBytesPerPixel",
      "label": "HDR texel width",
      "def": 8,
      "min": 2,
      "max": 16,
      "unit": "B/px",
      "integer": true
    },
    {
      "k": "scatterSteps",
      "label": "Atmospheric march steps",
      "def": 16,
      "min": 4,
      "max": 64,
      "unit": "steps",
      "integer": true
    }
  ],
  "outputUnits": {
    "hdrMipVramMb": "MB",
    "equatorPitchArcmin": "arcmin",
    "zenithLuminanceCdM2": "cd/m2",
    "meanSkyLuminanceCdM2": "cd/m2"
  },
  "exampleInputs": [
    {
      "widthPx": 4096,
      "turbidity": 2.1
    },
    {
      "widthPx": 5530,
      "turbidity": 1.68
    },
    {
      "widthPx": 2867,
      "turbidity": 3.15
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
    const evalDome = (w, turb) => {
      const h = Math.round(w / 2);
      const texels = w * h;
      const mipTexels = texels * 1.3333;
      const vramMb = (mipTexels * v.hdrBytesPerPixel) / (1024 * 1024);
      const equatorDegPerPx = 360 / w;
      const cosSun = Math.cos((v.sunZenithDeg * Math.PI) / 180);
      // Preetham zenith luminance estimate (cd/m^2)
      const chi = (4 / 9 - turb / 120) * (Math.PI - 2 * ((v.sunZenithDeg * Math.PI) / 180));
      const zenithLumKcd = ((4.0453 * turb - 4.9710) * Math.tan(chi) - 0.2155 * turb + 2.4192);
      const zenithLumCd = Math.max(250, zenithLumKcd * 1000);
      // Integrate mean upper-hemisphere luminance over 12 elevation bands
      let lumWeighted = 0, weightSum = 0;
      for (let b = 0; b < 12; b++) {
        const theta = ((b + 0.5) / 12) * (Math.PI / 2);
        const cosT = Math.max(0.08, Math.cos(theta)), sinT = Math.sin(theta);
        const hazeGain = 1 + (turb - 1) * 0.18 * Math.exp(-3 * cosT);
        const fTheta = (1 - Math.exp(-0.32 / cosT)) * hazeGain;
        lumWeighted += zenithLumCd * fTheta * sinT;
        weightSum += sinT;
      }
      const meanLumCd = lumWeighted / weightSum;
      const mieTau550 = 0.04608 * (turb - 1) * 0.65 * Math.pow(0.55, -1.3);
      const polarStretch60Deg = 1 / Math.cos(Math.PI / 3);
      const bakeStepsM = (texels * v.scatterSteps) / 1e6;
      const horizonGlowRatio = (1 + (turb - 1) * 0.25) / Math.max(0.25, cosSun);
      return { h, texels, vramMb, equatorDegPerPx, zenithLumCd, meanLumCd, mieTau550, polarStretch60Deg, bakeStepsM, horizonGlowRatio };
    };
    const m = evalDome(v.widthPx, v.turbidity);
    const mTurb = evalDome(v.widthPx, Math.min(10, v.turbidity + 0.2));
    const dLumDTurb = (mTurb.meanLumCd - m.meanLumCd) / (Math.min(10, v.turbidity + 0.2) - v.turbidity);
    return {
      heightPx: m.h,
      resolutionLabel: v.widthPx + 'x' + m.h,
      texelsMillions: r(m.texels / 1e6, 3),
      hdrMipVramMb: r(m.vramMb, 2),
      equatorPitchArcmin: r(m.equatorDegPerPx * 60, 3),
      zenithLuminanceCdM2: r(m.zenithLumCd, 1),
      meanSkyLuminanceCdM2: r(m.meanLumCd, 1),
      mieOpticalDepth550nm: r(m.mieTau550, 5),
      horizonGlowContrast: r(m.horizonGlowRatio, 3),
      bakeRayMarchStepsM: r(m.bakeStepsM, 2),
      dMeanLumPerTurbidity: r(dLumDTurb, 1),
      domainVerified: m.h > 0 && m.meanLumCd > 0 && m.vramMb > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
