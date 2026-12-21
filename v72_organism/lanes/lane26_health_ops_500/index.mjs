// PROVADIA v72.0.0 — Section 27 Public Entry Point (`lane26_health_ops_500`)
// #311-#315: SUITE-HEALTH-OPS-500 (500 Deterministic Isomorphic ESM Modules, MOD-16177..MOD-16676)
// STRICT ADMINISTRATIVE OPERATIONS, FHIR R4 SCHEMA, PERMUTED-BLOCK COMBINATORICS, ERLANG QUEUING & X12 837/835 CENT ACCOUNTING ONLY.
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
  solveOperatingRoomStaffRosterOpt,
  solveFhirR4ResourceGraphValidator,
  solveTrialPermutedBlockRandomizer,
  solveErlangHospitalBedFlowQueue,
  solveRevenueCycleEdi837ClaimLedger,
} from './solvers.mjs';

const BPS_DENOMINATOR = 10_000n;
const SOLANA_COIN_ATOMIC_SCALE = 1_000_000n;
const REFERENCE_USD_CENTS_PER_COIN = 100n; // $1.00 = 100n cents rehearsal parity

const SUITE_BY_ID = new Map(SUITES_REGISTRY.map((s) => [s.softwareId, s]));
const SUITE_BY_CODE = new Map(SUITES_REGISTRY.map((s) => [s.code, s]));
SUITE_BY_CODE.set('SUITE-HEALTH-OPS-1M-10M', SUITE_BY_ID.get(311));
SUITE_BY_CODE.set('SUITE-HEALTH-OPS-100M-1B', SUITE_BY_ID.get(313));
SUITE_BY_CODE.set('SUITE-HEALTH-OPS-10B-100B', SUITE_BY_ID.get(314));
SUITE_BY_CODE.set('SUITE-HEALTH-OPS-100B-1T', SUITE_BY_ID.get(315));

const MODULE_BY_ID = new Map();
const MODULES_BY_SUITE = new Map();

for (const mod of MODULES_REGISTRY) {
  MODULE_BY_ID.set(mod.moduleId, mod);
  MODULE_BY_ID.set(mod.sequentialModuleId, mod);
  if (mod.aliasModuleId) {
    MODULE_BY_ID.set(mod.aliasModuleId, mod);
  }
  if (!MODULES_BY_SUITE.has(mod.softwareId)) {
    MODULES_BY_SUITE.set(mod.softwareId, []);
  }
  MODULES_BY_SUITE.get(mod.softwareId).push(mod);
}

const SOLVER_DISPATCH = Object.freeze({
  OR_BLOCK_STAFF_ROSTER_OPT: solveOperatingRoomStaffRosterOpt,
  FHIR_R4_RESOURCE_GRAPH_VALIDATOR: solveFhirR4ResourceGraphValidator,
  PERMUTED_BLOCK_STRATIFIED_RANDOMIZER: solveTrialPermutedBlockRandomizer,
  ERLANG_C_WARD_BED_FLOW_QUEUE: solveErlangHospitalBedFlowQueue,
  EDI_837_835_REVENUE_CYCLE_LEDGER: solveRevenueCycleEdi837ClaimLedger,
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
 * Exact BigInt 4-rail Regime A checkout quoter for #311-#315 and SUITE-HEALTH-OPS-500 MEGA Bundle.
 * Enforces FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false, CUSTOM_BRIDGE_FROZEN = true,
 * and throws DUAL_REALM_AIRGAP_VIOLATION on any cross-realm / cross-chain bridge request.
 */
export function quoteSuiteCheckout({
  targetCodeOrSoftwareId = 'SUITE-HEALTH-OPS-500',
  rail = 'STRIPE_PAYPAL_USD',
  sourceRealm = null,
  targetRealm = null,
} = {}) {
  const rawRail = String(rail ?? '').trim().toUpperCase();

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
      `Target "${rawTarget}" does not match #311-#315 or ${MEGA_BUNDLE.bundleCode}`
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
    laneId: 26,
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

function resolveModuleDescriptor(modOrId) {
  if (typeof modOrId === 'string') {
    const key = modOrId.trim().toUpperCase();
    return MODULE_BY_ID.get(key) || null;
  }
  if (modOrId && typeof modOrId === 'object') {
    if (typeof modOrId.moduleId === 'string') {
      const key = modOrId.moduleId.trim().toUpperCase();
      if (MODULE_BY_ID.has(key)) return MODULE_BY_ID.get(key);
    }
    if (typeof modOrId.sequentialModuleId === 'string') {
      const seqKey = modOrId.sequentialModuleId.trim().toUpperCase();
      if (MODULE_BY_ID.has(seqKey)) return MODULE_BY_ID.get(seqKey);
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
 * Executes any of the 500 Lane 26 modules (by object, 'HO1-01'..'HO5-100', alias 'HO-01'..'HO-100',
 * or 'MOD-16177'..'MOD-16676') under STRICT_MODULE_BOUNDARY.
 */
export function executeLaneModule(modOrId, input = {}, callerSuiteId = undefined) {
  if (
    modOrId &&
    typeof modOrId === 'object' &&
    modOrId.softwareId !== undefined &&
    (Number(modOrId.softwareId) < 311 || Number(modOrId.softwareId) > 315)
  ) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Module softwareId=${String(modOrId.softwareId)} is outside Lane 26 boundary [311..315]`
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
      `Operations/schema/queuing/accounting conservation invariant failed on ${mod.moduleId} (${mod.sequentialModuleId})`
    );
  }

  return {
    ok: true,
    status: 'PASS',
    laneId: 26,
    softwareId: mod.softwareId,
    suiteCode: mod.suiteCode,
    moduleId: mod.moduleId,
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
      operationsScope: LANE_META.operationsScope,
    },
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

/**
 * Executes an entire Section 27 Suite (#311-#315) or a targeted slot/module inside that suite.
 */
export function executeSuite(softwareId, payload = {}) {
  const sid = Number(softwareId);
  const suite = SUITE_BY_ID.get(sid);
  if (!suite) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Suite #${String(softwareId)} is outside Lane 26 Health Operations suites [311..315]`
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
      laneId: 26,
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
    laneId: 26,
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

/**
 * Primary Showroom Interactive Demo for SUITE-HEALTH-OPS-500:
 * Facility Room-Block Bin-Packing + Erlang-C Ward Bed-Flow Queuing (strictly administrative logistics).
 */
export function runShowroomPrimaryDemo(params = {}) {
  const roster = solveOperatingRoomStaffRosterOpt(params);
  const bedQueue = solveErlangHospitalBedFlowQueue(params);
  const invariantVerified = Boolean(roster.invariantVerified && bedQueue.invariantVerified);
  if (!invariantVerified) {
    throw createCodedError('SHOWROOM_DEMO_INVARIANT_FAILED', 'Primary health-ops demo invariant failed');
  }
  return {
    ok: true,
    laneId: 26,
    suiteBundle: MEGA_BUNDLE.bundleCode,
    engine: roster.engine,
    secondaryEngine: bedQueue.engine,
    headline: `Facility Block FFD ${roster.assignedBookingCount}/${roster.totalInputBookings} slots (${roster.overallBlockUtilizationPct}% util, 0 overlaps) | Erlang-C Bed Flow rho=${bedQueue.utilizationRho} (<1), P(wait)=${bedQueue.waitProbabilityErlangC}`,
    ...roster,
    erlangBedFlow: bedQueue,
    invariantVerified: true,
    publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

/**
 * Secondary Showroom Interactive Demo for SUITE-HEALTH-OPS-500:
 * ASC X12 837/835 Exact BigInt Cent Revenue-Cycle Ledger + FHIR R4 Graph/UCUM + Permuted-Block SHA-256.
 */
export function runShowroomSecondaryDemo(params = {}) {
  const ediLedger = solveRevenueCycleEdi837ClaimLedger(params);
  const fhirGraph = solveFhirR4ResourceGraphValidator(params);
  const blockRand = solveTrialPermutedBlockRandomizer(params);
  const invariantVerified = Boolean(
    ediLedger.invariantVerified && fhirGraph.invariantVerified && blockRand.invariantVerified
  );
  if (!invariantVerified) {
    throw createCodedError('SHOWROOM_DEMO_INVARIANT_FAILED', 'Secondary health-ops demo invariant failed');
  }
  return {
    ok: true,
    laneId: 26,
    suiteBundle: MEGA_BUNDLE.bundleCode,
    engine: ediLedger.engine,
    headline: `X12 837/835 BigInt Cents ${ediLedger.totalChargeCents} = ${ediLedger.totalContractualAdjustmentCents} + ${ediLedger.totalPayerPaidCents} + ${ediLedger.totalPatientResponsibilityCents} | FHIR R4 ${fhirGraph.totalResourcesValidated} resources (0 dangling refs) | SplitMix64 1:1 (${blockRand.totalArmA}:${blockRand.totalArmB})`,
    ...ediLedger,
    fhirValidation: fhirGraph,
    permutedBlockAudit: blockRand,
    invariantVerified: true,
    publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

const MCP_TOOLS = Object.freeze([
  Object.freeze({
    name: 'lane26_describe_catalog',
    description: 'Return Section 27 (SUITE-HEALTH-OPS-500, #311-#315, MOD-16177..MOD-16676) metadata, suites, and BigInt pricing.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  }),
  Object.freeze({
    name: 'lane26_list_modules',
    description: 'Search and filter the 500 deterministic facility scheduling, FHIR R4 schema, permuted-block, Erlang-C & X12 837/835 modules.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 311, maximum: 315 },
        engineFamily: { type: 'string' },
        query: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 500 },
        offset: { type: 'integer', minimum: 0, maximum: 499 },
      },
    },
  }),
  Object.freeze({
    name: 'lane26_execute_module',
    description: 'Execute a specific Lane 26 module (HO1-01..HO5-100, HO-01..HO-100, or MOD-16177..MOD-16676) under STRICT_MODULE_BOUNDARY.',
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
    name: 'lane26_execute_suite',
    description: 'Execute all 100 deterministic modules (or a specified slot) of Suite #311..#315.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 311, maximum: 315 },
        payload: { type: 'object' },
      },
      required: ['softwareId'],
    },
  }),
  Object.freeze({
    name: 'lane26_quote_checkout',
    description: 'Compute an exact BigInt 4-rail REHEARSAL checkout quote for #311-#315 or SUITE-HEALTH-OPS-500.',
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
    name: 'lane26_solve_or_staff_roster',
    description: 'Solve facility room-block bin-packing, turnover buffer conservation, and multi-shift staff coverage.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane26_solve_fhir_r4_validator',
    description: 'Validate HL7 FHIR R4 JSON structural cardinality, Bundle reference integrity, and UCUM unit syntax.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane26_solve_permuted_block_randomizer',
    description: 'Verify deterministic SplitMix64 stratified permuted-block 1:1 arm balance and pure-JS SHA-256 audit digest.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane26_solve_erlang_bed_flow',
    description: 'Solve M/M/c Erlang-C ward bed utilization rho < 1, queue wait probability, and Little-Law conservation.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane26_solve_edi_837_claim_ledger',
    description: 'Reconcile exact BigInt cents X12 837/835 charge = contractualAdjustment + payerPaid + patientResponsibility.',
    inputSchema: { type: 'object', properties: {} },
  }),
]);

export function listMcpTools() {
  return MCP_TOOLS;
}

export function callMcpTool(toolName, args = {}) {
  const normalized = String(toolName ?? '').trim();
  switch (normalized) {
    case 'lane26_describe_catalog':
    case 'lane26.describe_catalog':
      return {
        ok: true,
        toolName: normalized,
        laneMeta: LANE_META,
        suites: SUITES_REGISTRY,
        megaBundle: MEGA_BUNDLE,
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane26_list_modules':
    case 'lane26.list_modules': {
      const sid = args.softwareId !== undefined ? Number(args.softwareId) : null;
      const fam = args.engineFamily ? String(args.engineFamily).toUpperCase() : null;
      const q = args.query ? String(args.query).toLowerCase() : null;
      const offset = Math.max(0, Number(args.offset ?? 0) || 0);
      const limit = Math.min(500, Math.max(1, Number(args.limit ?? 50) || 50));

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

    case 'lane26_execute_module':
    case 'lane26.execute_module':
      return executeLaneModule(args.moduleId, args.input ?? {}, args.callerSuiteId);

    case 'lane26_execute_suite':
    case 'lane26.execute_suite':
      return executeSuite(args.softwareId, args.payload ?? {});

    case 'lane26_quote_checkout':
    case 'lane26.quote_checkout':
      return quoteSuiteCheckout(args);

    case 'lane26_solve_or_staff_roster':
    case 'lane26.solve_or_staff_roster':
      return { ok: true, toolName: normalized, outputs: solveOperatingRoomStaffRosterOpt(args), credit: SOLE_PRODUCTION_CREDIT };

    case 'lane26_solve_fhir_r4_validator':
    case 'lane26.solve_fhir_r4_validator':
      return { ok: true, toolName: normalized, outputs: solveFhirR4ResourceGraphValidator(args), credit: SOLE_PRODUCTION_CREDIT };

    case 'lane26_solve_permuted_block_randomizer':
    case 'lane26.solve_permuted_block_randomizer':
      return { ok: true, toolName: normalized, outputs: solveTrialPermutedBlockRandomizer(args), credit: SOLE_PRODUCTION_CREDIT };

    case 'lane26_solve_erlang_bed_flow':
    case 'lane26.solve_erlang_bed_flow':
      return { ok: true, toolName: normalized, outputs: solveErlangHospitalBedFlowQueue(args), credit: SOLE_PRODUCTION_CREDIT };

    case 'lane26_solve_edi_837_claim_ledger':
    case 'lane26.solve_edi_837_claim_ledger':
      return { ok: true, toolName: normalized, outputs: solveRevenueCycleEdi837ClaimLedger(args), credit: SOLE_PRODUCTION_CREDIT };

    default:
      throw createCodedError('UNKNOWN_MCP_TOOL', `Unsupported Lane 26 MCP tool "${normalized}"`);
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
  solveOperatingRoomStaffRosterOpt,
  solveFhirR4ResourceGraphValidator,
  solveTrialPermutedBlockRandomizer,
  solveErlangHospitalBedFlowQueue,
  solveRevenueCycleEdi837ClaimLedger,
};
