// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: OJK-INST-547 | Lane: LANE_08_ONEJOBKITS_VERTICAL_OS | Algorithm: MICROGRID_24H_SOC_DISPATCH_SIM_547
// Title: Software #547 — PROVADIA OneJobKitsSolar Microgrid Sizer v72
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "OJK-INST-547",
  "safeSku": "OJK-INST-547",
  "title": "Software #547 — PROVADIA OneJobKitsSolar Microgrid Sizer v72",
  "lane": "LANE_08_ONEJOBKITS_VERTICAL_OS",
  "category": "ONEJOBKITS_INSTRUMENT",
  "track": "NON_WEB3",
  "priceUsd": 149,
  "domainAlgorithm": "MICROGRID_24H_SOC_DISPATCH_SIM_547",
  "strata4": [
    "DIURNAL SOLAR & LOAD CURVES",
    "72-HR HOURLY SOC SIM",
    "CURTAILMENT & EFC METRICS",
    "OJK-547 SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "dailyKwh",
      "label": "Daily Load (kWh)",
      "def": 40.5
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
      "k": "battFactorDays",
      "label": "Nominal battery-to-load ratio",
      "def": 0.92,
      "min": 0.3,
      "max": 4,
      "unit": "days",
      "integer": false
    },
    {
      "k": "arraySizingRatio",
      "label": "Array sizing ratio vs nominal",
      "def": 1.28,
      "min": 0.5,
      "max": 2.5,
      "unit": "ratio",
      "integer": false
    },
    {
      "k": "rtePct",
      "label": "Battery round-trip efficiency",
      "def": 90,
      "min": 70,
      "max": 98,
      "unit": "%",
      "integer": false
    },
    {
      "k": "minSocPct",
      "label": "Minimum allowed SoC",
      "def": 15,
      "min": 5,
      "max": 40,
      "unit": "%",
      "integer": false
    }
  ],
  "outputUnits": {
    "pvArrayKwp": "kWp",
    "batteryNominalKwh": "kWh",
    "curtailedKwh": "kWh/day",
    "roundTripLossKwh": "kWh/day"
  },
  "exampleInputs": [
    {
      "dailyKwh": 40.5,
      "sunHours": 4.8
    },
    {
      "dailyKwh": 54.675,
      "sunHours": 3.84
    },
    {
      "dailyKwh": 28.35,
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
    const loadWeights = [0.55,0.48,0.45,0.44,0.48,0.62,0.88,1.08,0.95,0.82,0.78,0.85,0.92,0.88,0.84,0.90,1.15,1.42,1.65,1.72,1.54,1.25,0.92,0.68];
    const wSum = loadWeights.reduce((a, b) => a + b, 0);
    const sim = (kwh, psh) => {
      const battCap = kwh * v.battFactorDays;
      const pvKwp = (kwh / (4.8 * 0.85)) * v.arraySizingRatio;
      const halfLen = Math.min(8.5, Math.max(3.5, 4.2 + psh * 0.35));
      const rawSun = Array.from({ length: 24 }, (_, h) => {
        const dt = Math.abs(h + 0.5 - 12);
        return dt < halfLen ? Math.cos((Math.PI / 2) * (dt / halfLen)) ** 1.35 : 0;
      });
      const sSum = rawSun.reduce((a, b) => a + b, 0);
      const etaC = Math.sqrt(v.rtePct / 100);
      const etaD = Math.sqrt(v.rtePct / 100);
      const eMin = battCap * (v.minSocPct / 100);
      let eSoc = battCap * 0.52;
      let minE = battCap, maxE = 0, unserved = 0, curtailed = 0, thruDis = 0, losses = 0, peakChg = 0, peakDis = 0, socSum = 0;
      const snap = {};
      for (let hr = 0; hr < 72; hr++) {
        const h = hr % 24;
        const gen = pvKwp * psh * 0.85 * (rawSun[h] / sSum);
        const load = kwh * (loadWeights[h] / wSum);
        const net = gen - load;
        const isDay3 = hr >= 48;
        if (net >= 0) {
          const storeIn = net * etaC;
          const room = battCap - eSoc;
          const accepted = Math.min(storeIn, room);
          eSoc += accepted;
          if (isDay3) {
            curtailed += Math.max(0, net - accepted / etaC);
            losses += Math.max(0, accepted / etaC - accepted);
            peakChg = Math.max(peakChg, accepted / etaC);
          }
        } else {
          const pull = -net / etaD;
          const avail = Math.max(0, eSoc - eMin);
          const drawn = Math.min(pull, avail);
          eSoc -= drawn;
          if (isDay3) {
            thruDis += drawn;
            unserved += Math.max(0, -net - drawn * etaD);
            losses += Math.max(0, drawn - drawn * etaD);
            peakDis = Math.max(peakDis, drawn * etaD);
          }
        }
        if (isDay3) {
          minE = Math.min(minE, eSoc);
          maxE = Math.max(maxE, eSoc);
          socSum += (eSoc / battCap) * 100;
          if (h === 10 || h === 12 || h === 18 || h === 22) snap[h] = (eSoc / battCap) * 100;
        }
      }
      const efc = thruDis / Math.max(battCap, 0.1);
      const selfConsPct = (1 - curtailed / Math.max(pvKwp * psh * 0.85, 0.1)) * 100;
      return { pvKwp, battCap, minSocPct: (minE / battCap) * 100, maxSocPct: (maxE / battCap) * 100, meanSocPct: socSum / 24, unserved, curtailed, losses, efc, selfConsPct, peakChg, peakDis, snap };
    };
    const r0 = sim(v.dailyKwh, v.sunHours);
    const r1 = sim(v.dailyKwh, v.sunHours + 0.3);
    const dSocMinPerPsh = (r1.minSocPct - r0.minSocPct) / 0.3;
    return {
      pvArrayKwp: r(r0.pvKwp, 3),
      batteryNominalKwh: r(r0.battCap, 2),
      day3MinSocPct: r(r0.minSocPct, 2),
      day3MeanSocPct: r(r0.meanSocPct, 2),
      soc10hPct: r(r0.snap[10], 2),
      soc12hPct: r(r0.snap[12], 2),
      soc18hPct: r(r0.snap[18], 2),
      soc22hPct: r(r0.snap[22], 2),
      curtailedKwh: r(r0.curtailed, 3),
      reserveAboveMinAt22hKwh: r(Math.max(0, r0.battCap * (r0.snap[22] - v.minSocPct) / 100), 3),
      roundTripLossKwh: r(r0.losses, 3),
      dailyEquivalentCycles: r(r0.efc, 4),
      selfConsumptionPct: r(r0.selfConsPct, 2),
      peakChargeKw: r(r0.peakChg, 3),
      peakDischargeKw: r(r0.peakDis, 3),
      dMinSocPctPerSunHr: r(dSocMinPerPsh, 3),
      domainVerified: r0.maxSocPct <= 100.01 && r0.minSocPct >= v.minSocPct - 0.01 && r0.efc > 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
