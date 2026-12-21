// PROVADIA v72.0.0 — Section 22 Public Entry Point (`lane21_erp_crm_bi_700`)
// #284-#290: SUITE-ERP-CRM-BI-700 (700 Deterministic Isomorphic ESM Modules, MOD-13477..MOD-14176)
// Enforces STRICT_MODULE_BOUNDARY, FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false,
// CUSTOM_BRIDGE_FROZEN = true, exact BigInt integer cents pricing, Citizen Passport, and
// Sole Credit: "A PROVADIA Production."

import {
  FOUNDER_LIVE_CHECKOUT_GATE,
  SIGN_ALLOWED,
  CUSTOM_BRIDGE_FROZEN,
  STRICT_MODULE_BOUNDARY,
  SOLE_PRODUCTION_CREDIT,
  PUBLIC_IDENTITY_BADGE,
  AI_SURFER_7_STAGES,
  LANE_META,
  SUITES_REGISTRY,
  MEGA_BUNDLE,
  MODULES_REGISTRY,
} from './catalog.mjs';

import {
  solveMultiEntityGeneralLedgerClose,
  solveAsc606MultiElementRevenue,
  solveCrmMarkovPipelineForecast,
  solveBiLakehouseQueryCostOptimizer,
  solveItilSlaAndFinOpsAllocation,
  runShowroomPrimaryDemo,
  runShowroomSecondaryDemo,
} from './solvers.mjs';

const BPS_DENOMINATOR = 10_000n;
const SOLANA_COIN_ATOMIC_SCALE = 1_000_000n;
const REFERENCE_USD_CENTS_PER_COIN = 100n; // $1.00 = 100n cents rehearsal parity

const SUITE_BY_ID = new Map(SUITES_REGISTRY.map((s) => [s.softwareId, s]));
const SUITE_BY_CODE = new Map(SUITES_REGISTRY.map((s) => [s.code.toUpperCase(), s]));
const MODULE_BY_ID = new Map();
const MODULES_BY_SUITE = new Map();

for (const mod of MODULES_REGISTRY) {
  MODULE_BY_ID.set(mod.moduleId.toUpperCase(), mod);
  MODULE_BY_ID.set(mod.sequentialModuleId.toUpperCase(), mod);
  // Register canonical ER-01..ER-100 alias to primary suite #284 (ER1-01..ER1-100)
  if (mod.softwareId === 284 && mod.aliasModuleId) {
    MODULE_BY_ID.set(mod.aliasModuleId.toUpperCase(), mod);
  }
  if (!MODULES_BY_SUITE.has(mod.softwareId)) {
    MODULES_BY_SUITE.set(mod.softwareId, []);
  }
  MODULES_BY_SUITE.get(mod.softwareId).push(mod);
}

const SOLVER_DISPATCH = Object.freeze({
  MULTI_ENTITY_GENERAL_LEDGER_CLOSE: solveMultiEntityGeneralLedgerClose,
  ASC606_MULTI_ELEMENT_REVENUE: solveAsc606MultiElementRevenue,
  CRM_MARKOV_PIPELINE_FORECAST: solveCrmMarkovPipelineForecast,
  BI_LAKEHOUSE_QUERY_COST_OPTIMIZER: solveBiLakehouseQueryCostOptimizer,
  ITIL_SLA_AND_FINOPS_ALLOCATION: solveItilSlaAndFinOpsAllocation,
});

const CANONICAL_4_RAILS = Object.freeze([
  'STRIPE_PAYPAL_USD',
  'SOLANA_FILE_195_COIN',
  'CHAIN_777111',
  'ENTERPRISE_INVOICE_PO',
]);

const RAIL_ALIASES = Object.freeze({
  STRIPE_PAYPAL_USD: 'STRIPE_PAYPAL_USD',
  CARD: 'STRIPE_PAYPAL_USD',
  STRIPE: 'STRIPE_PAYPAL_USD',
  PAYPAL: 'STRIPE_PAYPAL_USD',
  SOLANA_FILE_195_COIN: 'SOLANA_FILE_195_COIN',
  PROVADIA_COIN: 'SOLANA_FILE_195_COIN',
  PRV_COIN: 'SOLANA_FILE_195_COIN',
  CHAIN_777111: 'CHAIN_777111',
  EVM_777111: 'CHAIN_777111',
  ENTERPRISE_INVOICE_PO: 'ENTERPRISE_INVOICE_PO',
  BANK: 'ENTERPRISE_INVOICE_PO',
  INVOICE_PO: 'ENTERPRISE_INVOICE_PO',
});

function formatUsdFromBigIntCents(centsBigInt) {
  const c = BigInt(centsBigInt);
  const negative = c < 0n;
  const abs = negative ? -c : c;
  const wholeDollars = (abs / 100n).toString();
  const remCents = (abs % 100n).toString().padStart(2, '0');
  const groupedDollars = wholeDollars.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${negative ? '-' : ''}$${groupedDollars}.${remCents}`;
}

function createCodedError(code, message) {
  const err = new Error(`${code}: ${message}`);
  err.code = code;
  return err;
}

/**
 * Exact BigInt 4-rail Regime A checkout quoter for #284-#290 and SUITE-ERP-CRM-BI-700 MEGA Bundle.
 * Enforces FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false, CUSTOM_BRIDGE_FROZEN = true,
 * and throws DUAL_REALM_AIRGAP_VIOLATION on any cross-realm / cross-chain bridge request.
 */
export function quoteSuiteCheckout({
  targetCodeOrSoftwareId = 'SUITE-ERP-CRM-BI-700',
  rail = 'STRIPE_PAYPAL_USD',
  sourceRealm = null,
  targetRealm = null,
} = {}) {
  const rawRail = String(rail ?? '').trim().toUpperCase();

  // Dual-Realm Air-Gap Firewall (Solana File 195 <-> Chain 777111 custom bridge permanently frozen)
  if (
    rawRail.includes('BRIDGE') ||
    (sourceRealm !== null &&
      sourceRealm !== undefined &&
      targetRealm !== null &&
      targetRealm !== undefined &&
      String(sourceRealm).trim() !== '' &&
      String(targetRealm).trim() !== '' &&
      String(sourceRealm).trim().toUpperCase() !== String(targetRealm).trim().toUpperCase())
  ) {
    throw createCodedError(
      'DUAL_REALM_AIRGAP_VIOLATION',
      `Cross-realm bridge (${String(sourceRealm)} -> ${String(targetRealm)}, rail=${rawRail}) is permanently frozen`
    );
  }

  const canonicalRail = RAIL_ALIASES[rawRail];
  if (!canonicalRail || !CANONICAL_4_RAILS.includes(canonicalRail)) {
    throw createCodedError(
      'UNSUPPORTED_CHECKOUT_RAIL',
      `Rail "${String(rail)}" is not an authorized REGIME_A_4RAIL settlement rail`
    );
  }

  let isBundle = false;
  let targetSuite = null;
  const rawTarget = String(targetCodeOrSoftwareId ?? '').trim();
  const numericId = Number(rawTarget);

  if (
    rawTarget.toUpperCase() === MEGA_BUNDLE.bundleCode ||
    rawTarget.toUpperCase() === 'MEGA_BUNDLE' ||
    rawTarget.toUpperCase() === 'ALL'
  ) {
    isBundle = true;
  } else if (Number.isInteger(numericId) && SUITE_BY_ID.has(numericId)) {
    targetSuite = SUITE_BY_ID.get(numericId);
  } else if (SUITE_BY_CODE.has(rawTarget.toUpperCase())) {
    targetSuite = SUITE_BY_CODE.get(rawTarget.toUpperCase());
  } else {
    throw createCodedError(
      'UNKNOWN_SUITE_OR_BUNDLE',
      `Target "${rawTarget}" does not match #284-#290 or ${MEGA_BUNDLE.bundleCode}`
    );
  }

  const sumIndividualCents = isBundle
    ? BigInt(MEGA_BUNDLE.sumIndividualRetailUsdCents)
    : BigInt(targetSuite.retailUsdCents);
  const retailCents = isBundle
    ? BigInt(MEGA_BUNDLE.bundleRetailUsdCents)
    : BigInt(targetSuite.retailUsdCents);
  const bundleSavingsCents = sumIndividualCents - retailCents;

  const isDiscountedCryptoRail =
    canonicalRail === 'SOLANA_FILE_195_COIN' || canonicalRail === 'CHAIN_777111';
  const configuredDiscountBps = isBundle
    ? BigInt(MEGA_BUNDLE.coinDiscountBps)
    : BigInt(targetSuite.coinDiscountBps);
  const discountBps = isDiscountedCryptoRail ? configuredDiscountBps : 0n;
  const discountUsdCents = (retailCents * discountBps) / BPS_DENOMINATOR;
  const netUsdCents = retailCents - discountUsdCents;

  const expectedCoinCents = isBundle
    ? BigInt(MEGA_BUNDLE.bundleCoinUsdCents)
    : BigInt(targetSuite.coinPriceUsdCents);
  if (isDiscountedCryptoRail && netUsdCents !== expectedCoinCents) {
    throw createCodedError(
      'BIGINT_PRICING_MISMATCH',
      `Computed ${netUsdCents.toString()} !== catalog ${expectedCoinCents.toString()}`
    );
  }

  const coinAtomicUnits6Dec = isDiscountedCryptoRail
    ? ((netUsdCents * SOLANA_COIN_ATOMIC_SCALE) / REFERENCE_USD_CENTS_PER_COIN).toString()
    : '0';

  return {
    ok: true,
    laneId: 21,
    isBundle,
    softwareId: isBundle ? null : targetSuite.softwareId,
    softwareIds: isBundle ? MEGA_BUNDLE.softwareIds : [targetSuite.softwareId],
    code: isBundle ? MEGA_BUNDLE.bundleCode : targetSuite.code,
    title: isBundle ? MEGA_BUNDLE.title : targetSuite.title,
    moduleCount: isBundle ? MEGA_BUNDLE.moduleCount : targetSuite.moduleCount,
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    rail: canonicalRail,
    sumIndividualRetailUsdCents: sumIndividualCents.toString(),
    bundleSavingsUsdCents: bundleSavingsCents.toString(),
    retailUsdCents: retailCents.toString(),
    discountBps: discountBps.toString(),
    discountUsdCents: discountUsdCents.toString(),
    netUsdCents: netUsdCents.toString(),
    formattedRetailUsd: formatUsdFromBigIntCents(retailCents),
    formattedBundleSavingsUsd: formatUsdFromBigIntCents(bundleSavingsCents),
    formattedDiscountUsd: formatUsdFromBigIntCents(discountUsdCents),
    formattedNetUsd: formatUsdFromBigIntCents(netUsdCents),
    coinAtomicUnits6Dec,
    recurringCloudBurnMonthlyUsdCents: '0',
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
    signAllowed: SIGN_ALLOWED,
    customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
    publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

function normalizeLookupString(raw) {
  const key = raw.trim().toUpperCase();
  if (MODULE_BY_ID.has(key)) return MODULE_BY_ID.get(key);
  const matchTiered = /^(ER[1-7])-(\d+)$/.exec(key);
  if (matchTiered) {
    const slotNum = Number(matchTiered[2]);
    if (slotNum >= 1 && slotNum <= 100) {
      return MODULE_BY_ID.get(`${matchTiered[1]}-${String(slotNum).padStart(2, '0')}`) || null;
    }
  }
  const matchAlias = /^ER-(\d+)$/.exec(key);
  if (matchAlias) {
    const slotNum = Number(matchAlias[1]);
    if (slotNum >= 1 && slotNum <= 100) {
      return MODULE_BY_ID.get(`ER-${String(slotNum).padStart(2, '0')}`) || null;
    }
  }
  return null;
}

function resolveModuleDescriptor(modOrId) {
  if (typeof modOrId === 'string') {
    return normalizeLookupString(modOrId);
  }
  if (modOrId && typeof modOrId === 'object') {
    if (typeof modOrId.moduleId === 'string') {
      const hit = normalizeLookupString(modOrId.moduleId);
      if (hit) return hit;
    }
    if (typeof modOrId.sequentialModuleId === 'string') {
      const hit = normalizeLookupString(modOrId.sequentialModuleId);
      if (hit) return hit;
    }
    if (Number.isInteger(Number(modOrId.softwareId)) && Number.isInteger(Number(modOrId.slot))) {
      const suiteMods = MODULES_BY_SUITE.get(Number(modOrId.softwareId));
      const idx = Number(modOrId.slot) - 1;
      if (suiteMods && idx >= 0 && idx < suiteMods.length) {
        return suiteMods[idx];
      }
    }
  }
  return null;
}

/**
 * Executes any of the 700 Lane 21 modules (by module object, 'ER1-01'..'ER7-100', 'ER-01'..'ER-100', or 'MOD-13477'..'MOD-14176').
 * Enforces STRICT_MODULE_BOUNDARY against cross-suite callers and verifies accounting/mathematical invariants.
 */
export function executeLaneModule(modOrId, input = {}, callerSuiteId = undefined) {
  if (
    modOrId &&
    typeof modOrId === 'object' &&
    modOrId.softwareId !== undefined &&
    (Number(modOrId.softwareId) < 284 || Number(modOrId.softwareId) > 290)
  ) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Module softwareId=${String(modOrId.softwareId)} is outside Lane 21 boundary [284..290]`
    );
  }

  const mod = resolveModuleDescriptor(modOrId);
  if (!mod) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Unknown or out-of-lane module identifier: ${String(modOrId?.moduleId ?? modOrId)}`
    );
  }

  const effectiveCallerSuite =
    callerSuiteId !== undefined && callerSuiteId !== null
      ? callerSuiteId
      : input?.callerSuiteId;

  if (
    effectiveCallerSuite !== undefined &&
    effectiveCallerSuite !== null &&
    Number(effectiveCallerSuite) !== mod.softwareId
  ) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Caller suite #${String(effectiveCallerSuite)} forbidden from invoking ${mod.moduleId} (${mod.sequentialModuleId}) owned by suite #${mod.softwareId}`
    );
  }

  if (input && typeof input === 'object') {
    if (input.signAllowed === true || input.customBridgeFrozen === false) {
      throw createCodedError(
        'STRICT_MODULE_BOUNDARY_VIOLATION',
        'Constitutional rehearsal sign lock or frozen bridge flag cannot be overridden'
      );
    }
    if (
      input.sourceRealm &&
      input.targetRealm &&
      String(input.sourceRealm).toUpperCase() !== String(input.targetRealm).toUpperCase()
    ) {
      throw createCodedError(
        'DUAL_REALM_AIRGAP_VIOLATION',
        `Cross-realm execution blocked (${String(input.sourceRealm)} -> ${String(input.targetRealm)})`
      );
    }
  }

  const solverFn = SOLVER_DISPATCH[mod.engineFamily];
  if (typeof solverFn !== 'function') {
    throw createCodedError(
      'UNROUTED_ENGINE_FAMILY',
      `No solver bound for engineFamily=${mod.engineFamily}`
    );
  }

  const mergedParams = { ...mod.defaultInput, ...(input && typeof input === 'object' ? input : {}) };
  const outputs = solverFn(mergedParams);
  const invariantVerified = Boolean(outputs && outputs.invariantVerified === true);

  if (!invariantVerified) {
    throw createCodedError(
      'INVARIANT_VERIFICATION_FAILED',
      `Accounting/optimization conservation invariant failed on ${mod.moduleId} (${mod.sequentialModuleId})`
    );
  }

  return {
    ok: true,
    status: 'PASS',
    laneId: 21,
    softwareId: mod.softwareId,
    suiteCode: mod.suiteCode,
    moduleId: mod.moduleId,
    aliasModuleId: mod.aliasModuleId,
    sequentialModuleId: mod.sequentialModuleId,
    slot: mod.slot,
    title: mod.title,
    standardRef: mod.standardRef,
    invariant: mod.invariant,
    engineFamily: mod.engineFamily,
    invariantVerified: true,
    outputs,
    governance: {
      checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
      signAllowed: SIGN_ALLOWED,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
    },
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

/**
 * Executes an entire Section 22 Suite (#284-#290) or a targeted slot/module inside that suite.
 */
export function executeSuite(softwareId, payload = {}) {
  const sid = Number(softwareId);
  const suite = SUITE_BY_ID.get(sid);
  if (!suite) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Suite #${String(softwareId)} is outside Lane 21 ERP, CRM, BI & FinOps suites [284..290]`
    );
  }

  if (
    payload &&
    payload.callerSuiteId !== undefined &&
    payload.callerSuiteId !== null &&
    Number(payload.callerSuiteId) !== sid
  ) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Caller suite #${String(payload.callerSuiteId)} cannot execute suite #${sid}`
    );
  }

  const suiteMods = MODULES_BY_SUITE.get(sid) || [];

  if (payload && (payload.moduleId || payload.slot !== undefined)) {
    const targetMod = payload.moduleId
      ? payload.moduleId
      : suiteMods[Math.max(0, Math.min(suiteMods.length - 1, Number(payload.slot) - 1))];
    const singleResult = executeLaneModule(targetMod, payload.input ?? payload, sid);
    return {
      ok: true,
      status: 'PASS',
      laneId: 21,
      softwareId: sid,
      suiteCode: suite.code,
      valuationBand: suite.valuationBand,
      title: suite.title,
      executedModuleCount: 1,
      passedCount: 1,
      invariantVerified: true,
      moduleResult: singleResult,
      quoteCoin: quoteSuiteCheckout({ targetCodeOrSoftwareId: sid, rail: 'SOLANA_FILE_195_COIN' }),
      governance: {
        checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
        signAllowed: SIGN_ALLOWED,
        customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      },
      credit: SOLE_PRODUCTION_CREDIT,
    };
  }

  const results = suiteMods.map((mod) => executeLaneModule(mod, payload.input ?? {}, sid));
  const passedCount = results.filter((r) => r.ok && r.invariantVerified).length;

  return {
    ok: passedCount === suiteMods.length,
    status: passedCount === suiteMods.length ? 'PASS' : 'FAIL',
    laneId: 21,
    softwareId: sid,
    suiteCode: suite.code,
    valuationBand: suite.valuationBand,
    title: suite.title,
    executedModuleCount: results.length,
    passedCount,
    invariantVerified: passedCount === suiteMods.length,
    sampleOutputs: results.slice(0, 6).map((r) => ({
      moduleId: r.moduleId,
      sequentialModuleId: r.sequentialModuleId,
      engineFamily: r.engineFamily,
      invariantVerified: r.invariantVerified,
    })),
    quoteUsd: quoteSuiteCheckout({ targetCodeOrSoftwareId: sid, rail: 'STRIPE_PAYPAL_USD' }),
    quoteCoin: quoteSuiteCheckout({ targetCodeOrSoftwareId: sid, rail: 'SOLANA_FILE_195_COIN' }),
    governance: {
      checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
      signAllowed: SIGN_ALLOWED,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
    },
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

const MCP_TOOLS = Object.freeze([
  Object.freeze({
    name: 'lane21_describe_catalog',
    description: 'Return Section 22 (SUITE-ERP-CRM-BI-700, #284-#290, MOD-13477..MOD-14176) metadata, suites, and BigInt pricing.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  }),
  Object.freeze({
    name: 'lane21_list_modules',
    description: 'Search and filter the 700 deterministic Global ERP, General Ledger, ASC-606, Markov CRM, BI Lakehouse & ITIL/FinOps modules.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 284, maximum: 290 },
        engineFamily: { type: 'string' },
        query: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 700 },
        offset: { type: 'integer', minimum: 0, maximum: 699 },
      },
    },
  }),
  Object.freeze({
    name: 'lane21_execute_module',
    description: 'Execute a specific Lane 21 module (ER1-01..ER7-100, ER-01..ER-100, or MOD-13477..MOD-14176) under STRICT_MODULE_BOUNDARY.',
    inputSchema: {
      type: 'object',
      properties: {
        moduleId: { type: 'string' },
        input: { type: 'object' },
        callerSuiteId: { type: 'integer' },
      },
      required: ['moduleId'],
    },
  }),
  Object.freeze({
    name: 'lane21_execute_suite',
    description: 'Execute all 100 deterministic modules (or a specified slot) of Suite #284..#290.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 284, maximum: 290 },
        payload: { type: 'object' },
      },
      required: ['softwareId'],
    },
  }),
  Object.freeze({
    name: 'lane21_quote_checkout',
    description: 'Compute an exact BigInt 4-rail REHEARSAL checkout quote for #284-#290 or SUITE-ERP-CRM-BI-700.',
    inputSchema: {
      type: 'object',
      properties: {
        targetCodeOrSoftwareId: { type: ['string', 'integer'] },
        rail: { type: 'string', enum: CANONICAL_4_RAILS },
        sourceRealm: { type: ['string', 'null'] },
        targetRealm: { type: ['string', 'null'] },
      },
    },
  }),
  Object.freeze({
    name: 'lane21_solve_general_ledger_close',
    description: 'Solve exact BigInt multi-entity double-entry General Ledger close and zero-residual intercompany elimination.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane21_solve_asc606_revenue',
    description: 'Solve exact BigInt ASC 606 / IFRS 15 standalone selling price SSP proportional allocation with zero-penny drift.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane21_solve_crm_markov_forecast',
    description: 'Solve absorbing Markov-chain fundamental matrix (I - Q)^(-1) stage conversion probabilities and weighted ARR.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane21_solve_bi_lakehouse_optimizer',
    description: 'Solve Selinger bottom-up subset DP join-order query plan proving optimal cost <= naive left-deep join order.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane21_solve_itil_finops_allocation',
    description: 'Solve Erlang-C multi-priority ITIL SLA queue and exact BigInt 100%-conserved FinOps shared-cloud invoice attribution.',
    inputSchema: { type: 'object', properties: {} },
  }),
]);

export function listMcpTools() {
  return MCP_TOOLS;
}

export function callMcpTool(toolName, args = {}) {
  const normalized = String(toolName ?? '').trim();
  switch (normalized) {
    case 'lane21_describe_catalog':
    case 'lane21.describe_catalog':
      return {
        ok: true,
        toolName: normalized,
        laneMeta: LANE_META,
        suites: SUITES_REGISTRY,
        megaBundle: MEGA_BUNDLE,
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane21_list_modules':
    case 'lane21.list_modules': {
      const sid = args.softwareId !== undefined ? Number(args.softwareId) : null;
      const fam = args.engineFamily ? String(args.engineFamily).toUpperCase() : null;
      const q = args.query ? String(args.query).toLowerCase() : null;
      const offset = Math.max(0, Number(args.offset ?? 0) || 0);
      const limit = Math.min(700, Math.max(1, Number(args.limit ?? 50) || 50));

      const filtered = MODULES_REGISTRY.filter((m) => {
        if (sid !== null && m.softwareId !== sid) return false;
        if (fam && m.engineFamily !== fam) return false;
        if (
          q &&
          !m.moduleId.toLowerCase().includes(q) &&
          !(m.aliasModuleId && m.aliasModuleId.toLowerCase().includes(q)) &&
          !m.sequentialModuleId.toLowerCase().includes(q) &&
          !m.title.toLowerCase().includes(q) &&
          !m.standardRef.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });

      return {
        ok: true,
        toolName: normalized,
        totalMatched: filtered.length,
        offset,
        limit,
        modules: filtered.slice(offset, offset + limit),
        credit: SOLE_PRODUCTION_CREDIT,
      };
    }

    case 'lane21_execute_module':
    case 'lane21.execute_module':
      return executeLaneModule(args.moduleId, args.input ?? {}, args.callerSuiteId);

    case 'lane21_execute_suite':
    case 'lane21.execute_suite':
      return executeSuite(args.softwareId, args.payload ?? {});

    case 'lane21_quote_checkout':
    case 'lane21.quote_checkout':
      return quoteSuiteCheckout(args);

    case 'lane21_solve_general_ledger_close':
    case 'lane21.solve_general_ledger_close':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveMultiEntityGeneralLedgerClose(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane21_solve_asc606_revenue':
    case 'lane21.solve_asc606_revenue':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveAsc606MultiElementRevenue(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane21_solve_crm_markov_forecast':
    case 'lane21.solve_crm_markov_forecast':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveCrmMarkovPipelineForecast(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane21_solve_bi_lakehouse_optimizer':
    case 'lane21.solve_bi_lakehouse_optimizer':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveBiLakehouseQueryCostOptimizer(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane21_solve_itil_finops_allocation':
    case 'lane21.solve_itil_finops_allocation':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveItilSlaAndFinOpsAllocation(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    default:
      throw createCodedError('UNKNOWN_MCP_TOOL', `Unsupported Lane 21 MCP tool "${normalized}"`);
  }
}

export {
  FOUNDER_LIVE_CHECKOUT_GATE,
  SIGN_ALLOWED,
  CUSTOM_BRIDGE_FROZEN,
  STRICT_MODULE_BOUNDARY,
  SOLE_PRODUCTION_CREDIT,
  PUBLIC_IDENTITY_BADGE,
  AI_SURFER_7_STAGES,
  LANE_META,
  SUITES_REGISTRY,
  MEGA_BUNDLE,
  MODULES_REGISTRY,
  solveMultiEntityGeneralLedgerClose,
  solveAsc606MultiElementRevenue,
  solveCrmMarkovPipelineForecast,
  solveBiLakehouseQueryCostOptimizer,
  solveItilSlaAndFinOpsAllocation,
  runShowroomPrimaryDemo,
  runShowroomSecondaryDemo,
};
