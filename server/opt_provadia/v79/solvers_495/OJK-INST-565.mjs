// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-565 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEODESIC_CLADDING_HERON_THERMAL_UA_565
// Title: Software #565 — PROVADIA OneJobKits Geodesic Dome Solver v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-565",
  "safeSku": "OJK-INST-565",
  "title": "Software #565 — PROVADIA OneJobKits Geodesic Dome Solver v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 29,
  "domainAlgorithm": "GEODESIC_CLADDING_HERON_THERMAL_UA_565",
  "strata4": [
    "LATITUDE RING TRIANGULATION",
    "HERON PLANAR PANE AREAS",
    "COMPOSITE U-VALUE & UA LOSS",
    "OJK-565 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "radiusM",
      "label": "Dome Radius (m)",
      "def": 12
    },
    {
      "k": "freqV",
      "label": "Geodesic Frequency v",
      "def": 2
    }
  ],
  "inputConstraints": [
    {
      "k": "radiusM",
      "type": "number",
      "min": 1,
      "max": 150,
      "unit": "m",
      "integer": false
    },
    {
      "k": "freqV",
      "type": "number",
      "min": 1,
      "max": 12,
      "unit": "subdivision freq",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "deltaTK",
      "label": "Design indoor-outdoor delta-T",
      "def": 22,
      "min": 2,
      "max": 60,
      "unit": "K",
      "integer": false
    },
    {
      "k": "glassUValue",
      "label": "Insulated glazing U-value",
      "def": 1.75,
      "min": 0.5,
      "max": 6,
      "unit": "W/m2K",
      "integer": false
    },
    {
      "k": "frameUValue",
      "label": "Mullion frame U-value",
      "def": 3.4,
      "min": 1,
      "max": 8,
      "unit": "W/m2K",
      "integer": false
    },
    {
      "k": "mullionWidthM",
      "label": "Frame mullion face width",
      "def": 0.055,
      "min": 0.02,
      "max": 0.16,
      "unit": "m",
      "integer": false
    },
    {
      "k": "glassCostUsdM2",
      "label": "Glazing unit cost",
      "def": 165,
      "min": 45,
      "max": 600,
      "unit": "$/m2",
      "integer": false
    }
  ],
  "outputUnits": {
    "netGlazingAreaM2": "m2",
    "epdmGasketLengthM": "m",
    "compositeUValueWm2K": "W/m2K",
    "designHeatLossW": "W",
    "claddingMaterialUsd": "USD"
  },
  "exampleInputs": [
    {
      "radiusM": 12,
      "freqV": 2
    },
    {
      "radiusM": 16.2,
      "freqV": 3
    },
    {
      "radiusM": 8.4,
      "freqV": 4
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
    const cladding = (R, freq) => {
      const heron = (a, b, c) => {
        const s = 0.5 * (a + b + c);
        return Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
      };
      let planarArea = 0, gasketM = 0, frameArea = 0, paneCount = 0;
      for (let band = 0; band < freq; band++) {
        const phi0 = (band / freq) * (Math.PI / 2);
        const phi1 = ((band + 1) / freq) * (Math.PI / 2);
        const segs = Math.max(5, Math.round(5 * freq * Math.cos(0.5 * (phi0 + phi1)) * 1.4));
        const dTh = (2 * Math.PI) / segs;
        const pA = [R * Math.cos(phi0), 0, R * Math.sin(phi0)];
        const pB = [R * Math.cos(phi0) * Math.cos(dTh), R * Math.cos(phi0) * Math.sin(dTh), R * Math.sin(phi0)];
        const pC = [R * Math.cos(phi1), 0, R * Math.sin(phi1)];
        const pD = [R * Math.cos(phi1) * Math.cos(dTh), R * Math.cos(phi1) * Math.sin(dTh), R * Math.sin(phi1)];
        const d3 = (u, w) => Math.hypot(u[0] - w[0], u[1] - w[1], u[2] - w[2]);
        const ab = d3(pA, pB), bc = d3(pB, pC), ac = d3(pA, pC), cd = d3(pC, pD), bd = d3(pB, pD);
        const a1 = heron(ab, bc, ac);
        const a2 = band < freq - 1 ? heron(bc, cd, bd) : 0;
        const per1 = ab + bc + ac;
        const per2 = band < freq - 1 ? bc + cd + bd : 0;
        planarArea += segs * (a1 + a2);
        gasketM += segs * (per1 + per2);
        frameArea += segs * 0.5 * v.mullionWidthM * (per1 + per2);
        paneCount += segs * (band < freq - 1 ? 2 : 1);
      }
      const trueSphereArea = 2 * Math.PI * R * R;
      const facetingDeficitPct = ((trueSphereArea - planarArea) / trueSphereArea) * 100;
      const effFrameM2 = Math.min(planarArea * 0.45, frameArea);
      const netGlassM2 = planarArea - effFrameM2;
      const compositeU = (netGlassM2 * v.glassUValue + effFrameM2 * v.frameUValue) / planarArea;
      const uaWk = compositeU * planarArea;
      const heatLossW = uaWk * v.deltaTK;
      const glassMassKg = netGlassM2 * 24.5;
      const claddingUsd = netGlassM2 * v.glassCostUsdM2 + gasketM * 4.8 + effFrameM2 * 95;
      return { paneCount, planarArea, trueSphereArea, facetingDeficitPct, gasketM, effFrameM2, netGlassM2, compositeU, uaWk, heatLossW, glassMassKg, claddingUsd };
    };
    const c0 = cladding(v.radiusM, v.freqV);
    const cR = cladding(v.radiusM + 0.5, v.freqV);
    const dHeatWPerM = (cR.heatLossW - c0.heatLossW) / 0.5;
    return {
      claddingPaneCount: c0.paneCount,
      planarShellAreaM2: r(c0.planarArea, 2),
      facetingAreaDeficitPct: r(c0.facetingDeficitPct, 3),
      epdmGasketLengthM: r(c0.gasketM, 2),
      netGlazingAreaM2: r(c0.netGlassM2, 2),
      mullionFrameAreaM2: r(c0.effFrameM2, 2),
      compositeUValueWm2K: r(c0.compositeU, 4),
      envelopeConductanceWK: r(c0.uaWk, 2),
      designHeatLossW: r(c0.heatLossW, 1),
      glazingDeadMassKg: r(c0.glassMassKg, 1),
      claddingMaterialUsd: r(c0.claddingUsd, 0),
      dHeatLossWPerRadiusM: r(dHeatWPerM, 2),
      domainVerified: c0.netGlassM2 > 0 && c0.planarArea <= c0.trueSphereArea * 1.005 && c0.compositeU >= v.glassUValue
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
