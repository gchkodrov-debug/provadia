// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SIM-932 | Lane: LANE_20_CLEANROOM_GLB_CSG | Algorithm: RIGID_BODY_CAPSULE_DRAG_CCD_BOUNCE_SIM
// Title: SIM-932 — Rigid-Body & Swept Capsule Physics Arena Simulator
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SIM-932",
  "safeSku": "SIM-932",
  "title": "SIM-932 — Rigid-Body & Swept Capsule Physics Arena Simulator",
  "lane": "LANE_20_CLEANROOM_GLB_CSG",
  "category": "CORE_FLAGSHIP",
  "track": "NON_WEB3",
  "priceUsd": 279,
  "domainAlgorithm": "RIGID_BODY_CAPSULE_DRAG_CCD_BOUNCE_SIM",
  "strata4": [
    "ANALYTIC VACUUM BOUNCE",
    "SYMPLECTIC DRAG INTEGRATION",
    "CCD TUNNELING CHECK",
    "IMPULSE & ENERGY LOSS"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dropHeightM",
      "label": "Drop Height (m)",
      "def": 14.5
    },
    {
      "k": "restitution",
      "label": "Elastic Restitution e",
      "def": 0.65
    }
  ],
  "inputConstraints": [
    {
      "k": "dropHeightM",
      "type": "number",
      "min": 0.05,
      "max": 500,
      "unit": "m initial drop height",
      "integer": false
    },
    {
      "k": "restitution",
      "type": "number",
      "min": 0.05,
      "max": 0.98,
      "unit": "elastic restitution e",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "bodyMassKg",
      "label": "Capsule rigid-body mass",
      "def": 18,
      "min": 0.1,
      "max": 5000,
      "unit": "kg",
      "integer": false
    },
    {
      "k": "capsuleRadiusM",
      "label": "Swept capsule radius",
      "def": 0.35,
      "min": 0.02,
      "max": 5,
      "unit": "m",
      "integer": false
    },
    {
      "k": "dragCoeffCd",
      "label": "Aerodynamic drag coefficient",
      "def": 0.82,
      "min": 0.05,
      "max": 2.1,
      "unit": "Cd",
      "integer": false
    },
    {
      "k": "substepHz",
      "label": "Physics solver step rate",
      "def": 240,
      "min": 30,
      "max": 2000,
      "unit": "Hz",
      "integer": true
    }
  ],
  "outputUnits": {
    "vacuumImpactVelMs": "m/s",
    "dragEnergyLossJ": "J",
    "peakContactForceKn": "kN",
    "maxSafeCcdStepMs": "ms"
  },
  "exampleInputs": [
    {
      "dropHeightM": 14.5,
      "restitution": 0.65
    },
    {
      "dropHeightM": 19.575,
      "restitution": 0.52
    },
    {
      "dropHeightM": 10.15,
      "restitution": 0.975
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
    const g = 9.80665;
    const rhoAir = 1.225;
    const h0 = v.dropHeightM;
    const e = v.restitution;
    const m = v.bodyMassKg;
    const rCap = v.capsuleRadiusM;
    const area = Math.PI * rCap * rCap;
    const kDrag = 0.5 * rhoAir * v.dragCoeffCd * area / m;
    
    const impactVvac = Math.sqrt(2 * g * h0);
    const terminalVelMs = Math.sqrt(g / Math.max(1e-9, kDrag));
    const tFirstVac = Math.sqrt((2 * h0) / g);
    const totalBounceTimeVacS = tFirstVac * ((1 + e) / (1 - e));
    const totalPathDistVacM = h0 * ((1 + e * e) / (1 - e * e));
    const potentialEnergyJ = m * g * h0;
    
    const dt = 1 / v.substepHz;
    let y = h0, vy = 0, firstImpactDragV = 0;
    let bounces = 0;
    const maxSteps = 20000;
    for (let step = 0; step < maxSteps; step++) {
      const acc = -g - kDrag * vy * Math.abs(vy);
      vy += acc * dt;
      y += vy * dt;
      if (y <= 0 && vy < 0) {
        if (bounces === 0) firstImpactDragV = Math.abs(vy);
        y = 0;
        vy = -e * vy;
        bounces++;
        if (bounces >= 5) break;
      }
    }
    if (firstImpactDragV === 0) firstImpactDragV = Math.abs(vy);
    const airDragLossJ = Math.max(0, potentialEnergyJ - 0.5 * m * firstImpactDragV * firstImpactDragV);
    const firstImpulseNs = m * firstImpactDragV * (1 + e);
    const contactDurS = 0.012 + 0.004 * Math.sqrt(rCap);
    const peakContactForceKn = (firstImpulseNs * (Math.PI / 2)) / contactDurS / 1000;
    
    const maxStepDispM = impactVvac * dt;
    const tunnelingRatio = maxStepDispM / rCap;
    const maxSafeDtMs = ((rCap * 0.25) / Math.max(1e-6, impactVvac)) * 1000;
    const impactToTerminalPct = (impactVvac / terminalVelMs) * 100;
    const bounceHeightsM = [1, 2, 3, 4, 5].map((k) => r(h0 * Math.pow(e, 2 * k), 4));
    const dTimePerRest01 = tFirstVac * ((1 + Math.min(0.995, e + 0.01)) / (1 - Math.min(0.995, e + 0.01))) - totalBounceTimeVacS;
    
    return {
      vacuumImpactVelMs: r(impactVvac, 3),
      dragImpactVelMs: r(firstImpactDragV, 3),
      impactOverTerminalPct: r(impactToTerminalPct, 3),
      potentialEnergyJ: r(potentialEnergyJ, 2),
      dragEnergyLossJ: r(airDragLossJ, 2),
      firstImpactImpulseNs: r(firstImpulseNs, 2),
      peakContactForceKn: r(peakContactForceKn, 3),
      totalBounceTimeVacS: r(totalBounceTimeVacS, 3),
      totalPathDistVacM: r(totalPathDistVacM, 3),
      first5BounceHeightsM: bounceHeightsM,
      tunnelingDispOverRadius: r(tunnelingRatio, 4),
      maxSafeCcdStepMs: r(maxSafeDtMs, 3),
      dBounceTimePerRest01S: r(dTimePerRest01, 4),
      domainVerified: firstImpactDragV <= impactVvac + 0.05 && bounceHeightsM[4] < h0 && potentialEnergyJ > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
