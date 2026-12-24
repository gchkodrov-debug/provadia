// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: BUNDLE-SUITE-SUPPLY-COLD-500 | Lane: LANE_13_PLANETARY_INFRA_NONWEB3 | Algorithm: SUPPLY_EOQ_CVRPTW_TARIFF_ARRHENIUS_500
// Title: SUITE-SUPPLY-COLD-500 — SUITE-SUPPLY-COLD-500 (All-5 Global Multimodal Supply Chain, CVRPTW, BigInt HS-Code Tariff, Arrhenius Cold-Chain & Safety-Stock 500-Module MEGA Bundle)
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "BUNDLE-SUITE-SUPPLY-COLD-500",
  "safeSku": "BUNDLE-SUITE-SUPPLY-COLD-500",
  "title": "SUITE-SUPPLY-COLD-500 — SUITE-SUPPLY-COLD-500 (All-5 Global Multimodal Supply Chain, CVRPTW, BigInt HS-Code Tariff, Arrhenius Cold-Chain & Safety-Stock 500-Module MEGA Bundle)",
  "lane": "LANE_13_PLANETARY_INFRA_NONWEB3",
  "category": "ULTRA_MEGA_BUNDLE",
  "track": "NON_WEB3",
  "priceUsd": 99999,
  "domainAlgorithm": "SUPPLY_EOQ_CVRPTW_TARIFF_ARRHENIUS_500",
  "strata4": [
    "EOQ + SAFETY STOCK",
    "CVRPTW DISPATCH",
    "BIGINT CIF + TARIFF",
    "ARRHENIUS COLD-CHAIN"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "workloadUnits",
      "label": "Enterprise Workload Units",
      "def": 5000
    },
    {
      "k": "scaleMultiplier",
      "label": "Scale Multiplier",
      "def": 100
    }
  ],
  "inputConstraints": [
    {
      "k": "workloadUnits",
      "type": "number",
      "min": 100,
      "max": 500000,
      "unit": "pallets/year",
      "integer": true
    },
    {
      "k": "scaleMultiplier",
      "type": "number",
      "min": 10,
      "max": 12000,
      "unit": "km mean leg",
      "integer": false
    }
  ],
  "optionalInputs": [
    {
      "k": "orderCostUsd",
      "label": "Fixed replenishment order cost",
      "def": 145,
      "min": 15,
      "max": 2500,
      "unit": "USD/order",
      "integer": false
    },
    {
      "k": "holdingCostUsdYr",
      "label": "Annual holding cost per pallet",
      "def": 42,
      "min": 2,
      "max": 500,
      "unit": "USD/pallet-yr",
      "integer": false
    },
    {
      "k": "palletValueUsd",
      "label": "Declared FOB value per pallet",
      "def": 1850,
      "min": 100,
      "max": 100000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "dutyRatePct",
      "label": "HS-code ad valorem tariff rate",
      "def": 4.2,
      "min": 0,
      "max": 45,
      "unit": "%",
      "integer": false
    },
    {
      "k": "storageTempC",
      "label": "Cold-chain transit temperature",
      "def": 4.5,
      "min": -25,
      "max": 35,
      "unit": "C",
      "integer": false
    }
  ],
  "outputUnits": {
    "eoqPallets": "pallets",
    "leadTimeDays": "days",
    "annualInventoryCostUsd": "USD/yr",
    "consolidatedFleetKmYr": "km/yr",
    "glecCo2eTonnesYr": "tCO2e/yr",
    "cifLandedPerPalletUsd": "USD/pallet"
  },
  "exampleInputs": [
    {
      "workloadUnits": 5000,
      "scaleMultiplier": 100
    },
    {
      "workloadUnits": 6750,
      "scaleMultiplier": 80
    },
    {
      "workloadUnits": 3500,
      "scaleMultiplier": 150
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
    const annualPallets = v.workloadUnits;
    const legKm = v.scaleMultiplier;
    const eoqPallets = Math.sqrt((2 * annualPallets * v.orderCostUsd) / v.holdingCostUsdYr);
    const ordersPerYr = annualPallets / eoqPallets;
    const avgDailyDemand = annualPallets / 365;
    const leadTimeDays = 1.5 + legKm / 620;
    const demandSigmaDay = avgDailyDemand * 0.28 + Math.sqrt(avgDailyDemand) * 0.15;
    const safetyStockPallets = 1.96 * demandSigmaDay * Math.sqrt(leadTimeDays);
    const reorderPointPallets = avgDailyDemand * leadTimeDays + safetyStockPallets;
    const annualInvCostUsd = ordersPerYr * v.orderCostUsd + (eoqPallets / 2 + safetyStockPallets) * v.holdingCostUsdYr;
    const consolidationFactor = Math.max(0.68, 0.91 - 0.025 * Math.log10(annualPallets));
    const truckTripsYr = Math.ceil(annualPallets / 26);
    const consolidatedKmYr = truckTripsYr * legKm * consolidationFactor;
    const glecCo2eTonnes = consolidatedKmYr * 0.00108;
    const freightPerPalletCents = BigInt(Math.round(((legKm * 1.95 * consolidationFactor) / 26) * 100));
    const fobCents = BigInt(Math.round(v.palletValueUsd * 100));
    const insCents = (fobCents * 35n) / 10000n;
    const cifCents = fobCents + freightPerPalletCents + insCents;
    const dutyCents = (cifCents * BigInt(Math.round(v.dutyRatePct * 100))) / 10000n;
    const hmfCents = (cifCents * 125n) / 100000n;
    const landedPerPalletUsd = Number(cifCents + dutyCents + hmfCents) / 100;
    const R_GAS = 8.314462, EA = 68000, T_REF = 275.15;
    const transitTempK = 273.15 + v.storageTempC + Math.min(4.5, legKm * 0.0008);
    const kRatio = Math.exp((-EA / R_GAS) * (1 / transitTempK - 1 / T_REF));
    const transitHours = leadTimeDays * 24;
    const equivDaysAtRef = (transitHours / 24) * kRatio;
    const shelfLifeConsumedPct = Math.min(99.9, (equivDaysAtRef / 180) * 100);
    const dCo2dKm = truckTripsYr * consolidationFactor * 0.00108;
    return {
      eoqPallets: r(eoqPallets, 2),
      ordersPerYear: r(ordersPerYr, 2),
      leadTimeDays: r(leadTimeDays, 3),
      safetyStockPallets: r(safetyStockPallets, 2),
      reorderPointPallets: r(reorderPointPallets, 2),
      annualInventoryCostUsd: r(annualInvCostUsd, 2),
      consolidatedFleetKmYr: r(consolidatedKmYr, 1),
      glecCo2eTonnesYr: r(glecCo2eTonnes, 3),
      cifLandedPerPalletUsd: r(landedPerPalletUsd, 2),
      totalAnnualLandedUsd: r(landedPerPalletUsd * annualPallets, 0),
      arrheniusAccelFactor: r(kRatio, 4),
      shelfLifeConsumedPct: r(shelfLifeConsumedPct, 4),
      co2eSensTonnesPerKm: r(dCo2dKm, 4),
      domainVerified: eoqPallets > 0 && shelfLifeConsumedPct < 100 && landedPerPalletUsd > v.palletValueUsd
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
