// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SE-19 | Lane: LANE_21_CYBER_MERKLE | Algorithm: RBAC_SOD_TOXIC_PAIR_PRIVILEGE_ENTROPY
// Title: SE-19 — Sovereign Enterprise Operations Blade #19
// Every output below is computed from the caller's validated input payload; malformed/missing inputs are rejected.
// A PROVADIA Production.

import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  "skuId": "SE-19",
  "safeSku": "SE-19",
  "title": "SE-19 — Sovereign Enterprise Operations Blade #19",
  "lane": "LANE_21_CYBER_MERKLE",
  "category": "SOVEREIGN_EMPIRE_BLADE",
  "track": "NON_WEB3",
  "priceUsd": 59,
  "domainAlgorithm": "RBAC_SOD_TOXIC_PAIR_PRIVILEGE_ENTROPY",
  "strata4": [
    "ROLE-PERM DENSITY",
    "TOXIC SOD COMBINATIONS",
    "BLAST RADIUS & RISK",
    "QUARTERLY SOX EFFORT"
  ],
  "schemaVersion": "v80",
  "inputSchema": [
    {
      "k": "rolesCount",
      "label": "Defined IAM Roles",
      "def": 12
    },
    {
      "k": "permissionsCount",
      "label": "Sensitive Permissions",
      "def": 48
    }
  ],
  "inputConstraints": [
    {
      "k": "rolesCount",
      "type": "number",
      "min": 1,
      "max": 5000,
      "unit": "roles",
      "integer": true
    },
    {
      "k": "permissionsCount",
      "type": "number",
      "min": 1,
      "max": 50000,
      "unit": "permissions",
      "integer": true
    }
  ],
  "optionalInputs": [
    {
      "k": "usersCount",
      "label": "Human + service identities",
      "def": 250,
      "min": 1,
      "max": 1000000,
      "unit": "identities",
      "integer": true
    },
    {
      "k": "toxicPairFracPct",
      "label": "Share of permission pairs that are toxic",
      "def": 4.5,
      "min": 0.1,
      "max": 40,
      "unit": "%",
      "integer": false
    },
    {
      "k": "avgRolesPerUser",
      "label": "Average roles assigned per identity",
      "def": 2.3,
      "min": 1,
      "max": 20,
      "unit": "roles/user",
      "integer": false
    },
    {
      "k": "avgPrivilegeAbuseUsd",
      "label": "Expected loss per exploited toxic pair",
      "def": 85000,
      "min": 1000,
      "max": 50000000,
      "unit": "USD",
      "integer": false
    },
    {
      "k": "auditSecPerGrant",
      "label": "Access certification review time per grant",
      "def": 42,
      "min": 5,
      "max": 600,
      "unit": "s",
      "integer": false
    }
  ],
  "outputUnits": {
    "annualIamSodRiskUsd": "USD/yr",
    "quarterlySoxAuditHours": "hrs/qtr",
    "privilegeEntropyBits": "bits"
  },
  "exampleInputs": [
    {
      "rolesCount": 12,
      "permissionsCount": 48
    },
    {
      "rolesCount": 16,
      "permissionsCount": 38
    },
    {
      "rolesCount": 8,
      "permissionsCount": 72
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
    const R = v.rolesCount, P = v.permissionsCount;
    const permsPerRole = P / R;
    const totalPermissionPairs = (P * (P - 1)) / 2;
    const catalogToxicPairs = totalPermissionPairs * (v.toxicPairFracPct / 100);
    
    const roleInternalPairs = (permsPerRole * Math.max(0, permsPerRole - 1)) / 2;
    const expectedToxicPerRole = roleInternalPairs * (v.toxicPairFracPct / 100);
    const roleSodViolationProbPct = (1 - Math.exp(-expectedToxicPerRole)) * 100;
    
    const effPermsPerUser = Math.min(P, permsPerRole * v.avgRolesPerUser);
    const userPairs = (effPermsPerUser * Math.max(0, effPermsPerUser - 1)) / 2;
    const userToxicProbPct = (1 - Math.exp(-userPairs * (v.toxicPairFracPct / 100))) * 100;
    const exposedUsersCount = v.usersCount * (userToxicProbPct / 100);
    
    const annualExcessRiskUsd = exposedUsersCount * 0.015 * v.avgPrivilegeAbuseUsd;
    const totalMatrixCells = R * P;
    const roleEntropyBits = permsPerRole > 0 && P > 1 ? permsPerRole * Math.log2(P / Math.max(1, permsPerRole) + 1) : 0;
    const quarterlyCertHours = (v.usersCount * v.avgRolesPerUser * permsPerRole * v.auditSecPerGrant) / 3600;
    const leastPrivilegeScore = 100 * Math.exp(-0.18 * expectedToxicPerRole - 0.04 * permsPerRole);
    const recommendedMinRoles = Math.max(R, Math.ceil(P / 4));
    const dRiskPerExtraPermUsd = ((v.usersCount * (1 - Math.exp(-((effPermsPerUser + 1) * effPermsPerUser / 2) * (v.toxicPairFracPct / 100))) * 0.015 * v.avgPrivilegeAbuseUsd) - annualExcessRiskUsd);
    
    return {
      permissionsPerRole: r(permsPerRole, 3),
      totalMatrixCells,
      catalogToxicPairs: r(catalogToxicPairs, 1),
      expectedToxicPairsPerRole: r(expectedToxicPerRole, 3),
      roleSodViolationProbPct: r(roleSodViolationProbPct, 2),
      effectivePermsPerUser: r(effPermsPerUser, 2),
      userToxicConflictProbPct: r(userToxicProbPct, 2),
      expectedExposedIdentities: r(exposedUsersCount, 2),
      annualIamSodRiskUsd: r(annualExcessRiskUsd, 2),
      privilegeEntropyBits: r(roleEntropyBits, 3),
      quarterlySoxAuditHours: r(quarterlyCertHours, 2),
      leastPrivilegeScorePct: r(leastPrivilegeScore, 2),
      recommendedMinRolesCount: recommendedMinRoles,
      dRiskPerAddedUserPermUsd: r(dRiskPerExtraPermUsd, 2),
      domainVerified: leastPrivilegeScore >= 0 && leastPrivilegeScore <= 100 && roleSodViolationProbPct >= 0
    };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
