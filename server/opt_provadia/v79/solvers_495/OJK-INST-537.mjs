// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-537 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: SOLAR_MICROGRID_LCOE_NPV_IRR_537
// Title: Software #537 — PROVADIA OneJobKitsSolar Microgrid Sizer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-537",
  "safeSku": "OJK-INST-537",
  "title": "Software #537 — PROVADIA OneJobKitsSolar Microgrid Sizer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 109,
  "domainAlgorithm": "SOLAR_MICROGRID_LCOE_NPV_IRR_537",
  "strata4": [
    "CAPEX & ANNUAL YIELD",
    "25-YR DEGRADATION CASHFLOW",
    "DISCOUNTED LCOE & IRR",
    "OJK-537 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dailyKwh",
      "label": "Daily Load (kWh)",
      "def": 33
    },
    {
      "k": "sunHours",
      "label": "Peak Sun Hours",
      "def": 4.8
    }
  ],
  "inputConstraints": [
    {
      "k": "dailyKwh",
      "type": "number",
      "min": 0.5,
      "max": 5000,
      "unit": "kWh/day",
      "integer": false
    },
    {
      "k": "sunHours",
      "type": "number",
      "min": 0.5,
      "max": 12,
      "unit": "h/day",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "capexUsdPerWp",
      "label": "PV installed CapEx",
      "def": 2.05,
      "min": 0.6,
      "max": 6,
      "unit": "$/Wp",
      "integer": false
    },
    {
      "k": "battUsdPerKwh",
      "label": "Battery installed CapEx",
      "def": 360,
      "min": 100,
      "max": 1200,
      "unit": "$/kWh",
      "integer": false
    },
    {
      "k": "tariffUsdKwh",
      "label": "Displaced grid tariff",
      "def": 0.24,
      "min": 0.04,
      "max": 0.85,
      "unit": "$/kWh",
      "integer": false
    },
    {
      "k": "escalationPct",
      "label": "Tariff escalation",
      "def": 3.5,
      "min": 0,
      "max": 12,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "degradPctYr",
      "label": "PV degradation rate",
      "def": 0.55,
      "min": 0.1,
      "max": 2,
      "unit": "%/yr",
      "integer": false
    },
    {
      "k": "discountPct",
      "label": "Discount rate",
      "def": 6.5,
      "min": 1,
      "max": 20,
      "unit": "%",
      "integer": false
    },
    {
      "k": "omPctYr",
      "label": "Annual O&M fraction",
      "def": 1.1,
      "min": 0.2,
      "max": 5,
      "unit": "%/yr",
      "integer": false
    }
  ],
  "outputUnits": {
    "totalCapexUsd": "USD",
    "lcoeUsdPerKwh": "USD/kWh",
    "npv25YrUsd": "USD",
    "irrPct": "%",
    "avoidedCo2Tonnes": "tCO2"
  },
  "exampleInputs": [
    {
      "dailyKwh": 33,
      "sunHours": 4.8
    },
    {
      "dailyKwh": 44.55,
      "sunHours": 3.84
    },
    {
      "dailyKwh": 23.1,
      "sunHours": 7.2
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
    const finance = (kwh, psh) => {
      const kwp = kwh / (psh * 0.81);
      const battKwh = kwh * 1.45;
      const pvCapex = kwp * 1000 * v.capexUsdPerWp;
      const battCapex = battKwh * v.battUsdPerKwh;
      const capex0 = pvCapex + battCapex;
      const disc = v.discountPct / 100;
      const esc = v.escalationPct / 100;
      const deg = v.degradPctYr / 100;
      const omYr = capex0 * (v.omPctYr / 100);
      const cf = [-capex0];
      let discCost = capex0, discEnergy = 0, lifetimeKwh = 0, cumUndisc = -capex0, simplePayback = 25;
      for (let yr = 1; yr <= 25; yr++) {
        const gen = kwh * 365 * Math.pow(1 - deg, yr - 1);
        const rev = gen * v.tariffUsdKwh * Math.pow(1 + esc, yr - 1);
        const repl = (yr === 12 ? pvCapex * 0.16 : 0) + (yr === 15 ? battCapex * 0.55 : 0);
        const cost = omYr + repl;
        const net = rev - cost;
        cf.push(net);
        const df = Math.pow(1 + disc, yr);
        discCost += cost / df;
        discEnergy += gen / df;
        lifetimeKwh += gen;
        const prev = cumUndisc;
        cumUndisc += net;
        if (prev < 0 && cumUndisc >= 0 && simplePayback === 25) simplePayback = (yr - 1) + (-prev / Math.max(net, 1e-3));
      }
      const npvAt = (rate) => cf.reduce((acc, c, t) => acc + c / Math.pow(1 + rate, t), 0);
      const npv = npvAt(disc);
      const lcoe = discCost / Math.max(discEnergy, 1);
      let lo = -0.15, hi = 0.65;
      for (let i = 0; i < 40; i++) {
        const mid = 0.5 * (lo + hi);
        if (npvAt(mid) > 0) lo = mid; else hi = mid;
      }
      const irrPct = (0.5 * (lo + hi)) * 100;
      const yr1Savings = cf[1];
      const co2Tonnes = (lifetimeKwh * 0.42) / 1000;
      return { kwp, battKwh, capex0, yr1Savings, lcoe, npv, irrPct, simplePayback, lifetimeMwh: lifetimeKwh / 1000, co2Tonnes };
    };
    const f = finance(v.dailyKwh, v.sunHours);
    const fPlus = finance(v.dailyKwh, v.sunHours + 0.2);
    const dNpvPerSunHr = (fPlus.npv - f.npv) / 0.2;
    return {
      arraySizeKwp: r(f.kwp, 2),
      batteryBankKwh: r(f.battKwh, 1),
      totalCapexUsd: r(f.capex0, 0),
      year1NetSavingsUsd: r(f.yr1Savings, 0),
      lcoeUsdPerKwh: r(f.lcoe, 4),
      npv25YrUsd: r(f.npv, 0),
      irrPct: r(f.irrPct, 2),
      simplePaybackYears: r(f.simplePayback, 2),
      lifetimeGenerationMwh: r(f.lifetimeMwh, 2),
      avoidedCo2Tonnes: r(f.co2Tonnes, 2),
      dNpvPerSunHrUsd: r(dNpvPerSunHr, 0),
      domainVerified: f.lcoe > 0 && f.lcoe < 2.5 && f.lifetimeMwh > 0 && f.capex0 > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
