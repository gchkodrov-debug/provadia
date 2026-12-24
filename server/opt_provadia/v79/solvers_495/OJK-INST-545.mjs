// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-545 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: GEODESIC_ASCE7_WIND_QUADRATURE_545
// Title: Software #545 — PROVADIA OneJobKits Geodesic Dome Solver v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-545",
  "safeSku": "OJK-INST-545",
  "title": "Software #545 — PROVADIA OneJobKits Geodesic Dome Solver v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "GEODESIC_ASCE7_WIND_QUADRATURE_545",
  "strata4": [
    "VELOCITY PRESSURE QH(Z)",
    "MERIDIONAL CP QUADRATURE",
    "SHEAR, LIFT & TOE MOMENT",
    "OJK-545 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "radiusM",
      "label": "Dome Radius (m)",
      "def": 9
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
      "k": "windSpeedMs",
      "label": "3-sec gust wind speed",
      "def": 42,
      "min": 10,
      "max": 95,
      "unit": "m/s",
      "integer": false
    },
    {
      "k": "plinthHeightM",
      "label": "Perimeter knee-wall height",
      "def": 1.2,
      "min": 0,
      "max": 15,
      "unit": "m",
      "integer": false
    },
    {
      "k": "topoKzt",
      "label": "Topographic factor Kzt",
      "def": 1,
      "min": 0.8,
      "max": 2.2,
      "unit": "factor",
      "integer": false
    },
    {
      "k": "airRhoKgM3",
      "label": "Air density",
      "def": 1.225,
      "min": 0.8,
      "max": 1.45,
      "unit": "kg/m3",
      "integer": false
    }
  ],
  "outputUnits": {
    "velocityPressureKpa": "kPa",
    "horizontalBaseShearKn": "kN",
    "netVerticalUpliftKn": "kN",
    "leewardToeMomentKnM": "kN-m"
  },
  "exampleInputs": [
    {
      "radiusM": 9,
      "freqV": 2
    },
    {
      "radiusM": 12.15,
      "freqV": 3
    },
    {
      "radiusM": 6.3,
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
    const integrateWind = (R, freq) => {
      const apexZ = Math.max(4.6, R + v.plinthHeightM);
      const kz = 2.01 * Math.pow(apexZ / 274.3, 2 / 9.5);
      const qhPa = 0.5 * v.airRhoKgM3 * v.windSpeedMs * v.windSpeedMs * kz * v.topoKzt * 0.85;
      const facetRoughness = 1 + 0.085 / freq;
      const nPhi = 24, nTheta = 36;
      const dPhi = (Math.PI / 2) / nPhi, dTheta = (2 * Math.PI) / nTheta;
      let fxN = 0, fzUpN = 0, toeMomentNm = 0, peakSuctionPa = 0;
      for (let i = 0; i < nPhi; i++) {
        const phi = (i + 0.5) * dPhi;
        const ringR = R * Math.cos(phi);
        const z = R * Math.sin(phi) + v.plinthHeightM;
        const dA = R * R * Math.cos(phi) * dPhi * dTheta;
        for (let j = 0; j < nTheta; j++) {
          const th = (j + 0.5) * dTheta;
          const nx = Math.cos(phi) * Math.cos(th);
          const nz = Math.sin(phi);
          const windCos = -nx; // wind travels in +x; windward face has nx < 0
          const cp = -1.2 * Math.sin(phi) + 0.9 * Math.max(0, windCos) - 0.52 * Math.max(0, -windCos);
          const pPa = qhPa * cp * facetRoughness;
          if (pPa < peakSuctionPa) peakSuctionPa = pPa;
          const dfx = -pPa * nx * dA; // positive downwind (+x)
          const dfz = -pPa * nz * dA; // positive upward (+z)
          const x = ringR * Math.cos(th);
          fxN += dfx;
          fzUpN += dfz;
          // Overturning moment about leeward footing toe (x = +R, z = 0)
          toeMomentNm += dfx * z + dfz * (R - x);
        }
      }
      const baseShearKn = fxN / 1000;
      const netUpliftKn = fzUpN / 1000;
      const ovtMomentKnM = toeMomentNm / 1000;
      const anchors = 5 * freq;
      const upliftPerAnchorKn = Math.max(0, netUpliftKn / anchors) + Math.abs(ovtMomentKnM) / (Math.max(1, anchors) * 0.5 * R);
      const shearPerAnchorKn = Math.abs(baseShearKn) / anchors;
      const cdEff = fxN / Math.max(1, qhPa * 0.5 * Math.PI * R * R);
      return { kz, qhKpa: qhPa / 1000, peakSuctionKpa: peakSuctionPa / 1000, baseShearKn, netUpliftKn, ovtMomentKnM, anchors, upliftPerAnchorKn, shearPerAnchorKn, cdEff };
    };
    const w0 = integrateWind(v.radiusM, v.freqV);
    const wR = integrateWind(v.radiusM + 0.5, v.freqV);
    const dShearPerM = (wR.baseShearKn - w0.baseShearKn) / 0.5;
    return {
      asce7KzApex: r(w0.kz, 4),
      velocityPressureKpa: r(w0.qhKpa, 3),
      peakApexSuctionKpa: r(w0.peakSuctionKpa, 3),
      effectiveDragCoeff: r(w0.cdEff, 4),
      horizontalBaseShearKn: r(w0.baseShearKn, 2),
      netVerticalUpliftKn: r(w0.netUpliftKn, 2),
      leewardToeMomentKnM: r(w0.ovtMomentKnM, 2),
      baseAnchorCount: w0.anchors,
      maxAnchorTensionKn: r(w0.upliftPerAnchorKn, 2),
      meanAnchorShearKn: r(w0.shearPerAnchorKn, 2),
      dBaseShearKnPerM: r(dShearPerM, 3),
      domainVerified: w0.qhKpa > 0 && w0.baseShearKn > 0 && w0.netUpliftKn > 0 && w0.ovtMomentKnM > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
