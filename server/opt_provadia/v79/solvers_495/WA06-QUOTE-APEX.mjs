// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: WA06-QUOTE-APEX | Lane: LANE_28_AI_AST_FOUNDRY | Algorithm: WA06_APEX_BROOKS_ESCROW_SOW_SOLVER
// Title: WA06 Custom Software Factory — Full Dedicated 100-Module Custom Suite
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "WA06-QUOTE-APEX",
  "safeSku": "WA06-QUOTE-APEX",
  "title": "WA06 Custom Software Factory — Full Dedicated 100-Module Custom Suite",
  "lane": "LANE_28_AI_AST_FOUNDRY",
  "category": "WA06_CUSTOM_QUOTE",
  "track": "NON_WEB3",
  "priceUsd": 19999,
  "domainAlgorithm": "WA06_APEX_BROOKS_ESCROW_SOW_SOLVER",
  "strata4": [
    "TEAM & BROOKS TOPOLOGY",
    "QA INTEGRATION EFFORT",
    "BIGINT MILESTONE ESCROW",
    "APEX COST SEAL"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "modulesCount",
      "label": "Enterprise Suite Modules",
      "def": 100
    },
    {
      "k": "sprints",
      "label": "Delivery Sprints",
      "def": 13
    }
  ],
  "inputConstraints": [
    {
      "k": "modulesCount",
      "type": "number",
      "min": 10,
      "max": 1000,
      "unit": "custom modules",
      "integer": true
    },
    {
      "k": "sprints",
      "type": "number",
      "min": 2,
      "max": 104,
      "unit": "2-week sprints",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "devHrsPerModule",
      "label": "Base engineering hours per module",
      "def": 18,
      "min": 4,
      "max": 120,
      "unit": "hrs",
      "integer": false
    },
    {
      "k": "modulePriceUsd",
      "label": "Apex unit license fee",
      "def": 199.99,
      "min": 50,
      "max": 2000,
      "unit": "USD/module",
      "integer": false
    },
    {
      "k": "coinDiscountPct",
      "label": "Provadia Coin settlement discount",
      "def": 10,
      "min": 0,
      "max": 25,
      "unit": "%",
      "integer": false
    },
    {
      "k": "milestones",
      "label": "Escrow tranche count",
      "def": 4,
      "min": 2,
      "max": 12,
      "unit": "",
      "integer": true
    }
  ],
  "outputUnits": {
    "coordinationTaxPct": "%",
    "totalEffortHours": "hrs",
    "studioQuoteUsd": "USD",
    "provadiaCoinQuoteUsd": "USD",
    "escrowTrancheUsd": "USD"
  },
  "exampleInputs": [
    {
      "modulesCount": 100,
      "sprints": 13
    },
    {
      "modulesCount": 135,
      "sprints": 10
    },
    {
      "modulesCount": 70,
      "sprints": 20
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
    const mods = v.modulesCount, sp = v.sprints;
    const baseDevHrs = mods * v.devHrsPerModule;
    const qaIntegrationHrs = mods * Math.log2(1 + mods) * 1.4;
    const productiveHrsPerEng = sp * 68;
    const teamSize = Math.max(1, Math.ceil((baseDevHrs + qaIntegrationHrs) / productiveHrsPerEng));
    const brooksLinks = (teamSize * (teamSize - 1)) / 2;
    const syncTaxPct = Math.min(42, brooksLinks * 1.15 + sp * 0.45);
    const totalEffortHrs = (baseDevHrs + qaIntegrationHrs) / (1 - syncTaxPct / 100);
    const baseCents = BigInt(mods) * BigInt(Math.round(v.modulePriceUsd * 100));
    const sprintRushBps = BigInt(Math.max(0, Math.round((mods / sp - 6) * 120)));
    const rushSurchargeCents = (baseCents * sprintRushBps) / 10000n;
    const studioTotalCents = baseCents + rushSurchargeCents;
    const coinCents = (studioTotalCents * BigInt(Math.round((100 - v.coinDiscountPct) * 100))) / 10000n;
    const trancheCents = studioTotalCents / BigInt(v.milestones);
    const toUsd = (b) => +(Number(b) / 100).toFixed(2);
    const baseUsdNextSp = Number(baseCents + (baseCents * BigInt(Math.max(0, Math.round((mods / (sp + 1) - 6) * 120)))) / 10000n) / 100;
    return {
      recommendedTeamEngineers: teamSize,
      brooksCommChannels: brooksLinks,
      coordinationTaxPct: r(syncTaxPct, 2),
      totalEffortHours: r(totalEffortHrs, 1),
      modulesPerSprintVelocity: r(mods / sp, 3),
      studioQuoteUsd: toUsd(studioTotalCents),
      rushSurchargeUsd: toUsd(rushSurchargeCents),
      provadiaCoinQuoteUsd: toUsd(coinCents),
      escrowTrancheUsd: toUsd(trancheCents),
      calendarWeeks: sp * 2,
      quoteDeltaPerExtraSprintUsd: r(baseUsdNextSp - Number(studioTotalCents) / 100, 2),
      domainVerified: studioTotalCents > 0n && coinCents <= studioTotalCents && teamSize >= 1
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
