// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-578 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: WELLS_RILEY_HEPA_DUST_LIFE_578
// Title: Software #578 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-578",
  "safeSku": "OJK-INST-578",
  "title": "Software #578 — PROVADIA OneJobKitsCleanroom ISO-14644 Calculator v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 129,
  "domainAlgorithm": "WELLS_RILEY_HEPA_DUST_LIFE_578",
  "strata4": [
    "EQUIVALENT CADR & RISK",
    "SAFE EXPOSURE & AIRLOCK",
    "DUST LOADING & FILTER LIFE",
    "OJK-578 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "roomVolM3",
      "label": "Cleanroom Volume (m3)",
      "def": 385
    },
    {
      "k": "targetAch",
      "label": "Air Changes/Hr (ACH)",
      "def": 35
    }
  ],
  "inputConstraints": [
    {
      "k": "roomVolM3",
      "type": "number",
      "min": 5,
      "max": 50000,
      "unit": "m3",
      "integer": false
    },
    {
      "k": "targetAch",
      "type": "number",
      "min": 5,
      "max": 800,
      "unit": "ACH",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "quantaGenHr",
      "label": "Emission rate per infector",
      "def": 12,
      "min": 1,
      "max": 200,
      "unit": "quanta/hr",
      "integer": false
    },
    {
      "k": "breathingM3Hr",
      "label": "Occupant breathing rate",
      "def": 0.65,
      "min": 0.3,
      "max": 2,
      "unit": "m3/hr",
      "integer": false
    },
    {
      "k": "exposureHr",
      "label": "Shift exposure duration",
      "def": 4,
      "min": 0.5,
      "max": 16,
      "unit": "hr",
      "integer": false
    },
    {
      "k": "filtrationEff",
      "label": "HEPA capture efficiency",
      "def": 0.999,
      "min": 0.8,
      "max": 0.99999,
      "unit": "eff",
      "integer": false
    },
    {
      "k": "ambientDustUgM3",
      "label": "Outdoor/makeup dust load",
      "def": 45,
      "min": 5,
      "max": 300,
      "unit": "ug/m3",
      "integer": false
    },
    {
      "k": "filterUnitUsd",
      "label": "Replacement HEPA unit cost",
      "def": 320,
      "min": 80,
      "max": 1500,
      "unit": "$/HEPA",
      "integer": false
    }
  ],
  "outputUnits": {
    "equivalentCadrM3Hr": "m3/hr",
    "airlock999PurgeSec": "s",
    "hepaDustLoadGPerMonth": "g/mo",
    "annualFilterSpendUsd": "USD/yr"
  },
  "exampleInputs": [
    {
      "roomVolM3": 385,
      "targetAch": 35
    },
    {
      "roomVolM3": 519.75,
      "targetAch": 28
    },
    {
      "roomVolM3": 269.5,
      "targetAch": 52.5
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
    const evalBio = (vol, ach) => {
      const qM3Hr = vol * ach;
      const cadrM3Hr = qM3Hr * v.filtrationEff;
      const infDose = (1 * v.quantaGenHr * v.breathingM3Hr * v.exposureHr) / Math.max(1, cadrM3Hr);
      const probPct = (1 - Math.exp(-infDose)) * 100;
      const safeHours1Pct = (-Math.log(0.99) * cadrM3Hr) / (v.quantaGenHr * v.breathingM3Hr);
      const airlockVolM3 = vol * 0.14;
      const airlockPurgeSec = (Math.log(1000) / Math.max(1, ach)) * 3600;
      const osaDustFlowM3Hr = qM3Hr * 0.08;
      const dustLoadGPerMo = (osaDustFlowM3Hr * v.ambientDustUgM3 * 1e-6) * 730;
      const bankCells = Math.max(1, Math.ceil((qM3Hr / 3600) / (0.45 * 0.372)));
      const dustCapG = bankCells * 165;
      const serviceLifeMonths = dustCapG / Math.max(0.05, dustLoadGPerMo);
      const annualFilterUsd = (bankCells * v.filterUnitUsd * 12) / Math.max(1, serviceLifeMonths);
      return { cadrM3Hr, probPct, safeHours1Pct, airlockVolM3, airlockPurgeSec, dustLoadGPerMo, dustCapG, serviceLifeMonths, annualFilterUsd, bankCells };
    };
    const b0 = evalBio(v.roomVolM3, v.targetAch);
    const bA = evalBio(v.roomVolM3, v.targetAch + 5);
    const dProbPerAch = (bA.probPct - b0.probPct) / 5;
    return {
      equivalentCadrM3Hr: r(b0.cadrM3Hr, 1),
      wellsRileyRiskPct: r(b0.probPct, 4),
      safeShiftFor1PctRiskHr: r(b0.safeHours1Pct, 2),
      airlockVolumeM3: r(b0.airlockVolM3, 2),
      airlock999PurgeSec: r(b0.airlockPurgeSec, 1),
      hepaDustLoadGPerMonth: r(b0.dustLoadGPerMo, 2),
      bankDustCapacityG: r(b0.dustCapG, 1),
      estimatedFilterLifeMo: r(b0.serviceLifeMonths, 1),
      annualFilterSpendUsd: r(b0.annualFilterUsd, 0),
      dRiskPctPerAch: r(dProbPerAch, 5),
      domainVerified: b0.probPct >= 0 && b0.probPct < 100 && b0.serviceLifeMonths > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
