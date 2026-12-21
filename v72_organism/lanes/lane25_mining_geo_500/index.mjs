// PROVADIA v72.0.0 — Section 26 Public Entry Point (`lane25_mining_geo_500`)
// #306-#310: SUITE-MINING-GEO-500 (500 Deterministic Isomorphic ESM Modules, MOD-15677..MOD-16176)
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
  solve3dOrdinaryKrigingBlockModel,
  solveLerchsGrossmannOpenPitShell,
  solveMineHaulTruckDispatchMatch,
  solveHydrometRefiningMassBalance,
  solveTailingsDamBishopSlopeStability,
} from './solvers.mjs';

const BPS_DENOMINATOR = 10_000n;
const SOLANA_COIN_ATOMIC_SCALE = 1_000_000n;
const REFERENCE_USD_CENTS_PER_COIN = 100n; // $1.00 = 100n cents rehearsal parity

const SUITE_BY_ID = new Map(SUITES_REGISTRY.map((s) => [s.softwareId, s]));
const SUITE_BY_CODE = new Map(SUITES_REGISTRY.map((s) => [s.code, s]));
SUITE_BY_CODE.set('SUITE-MINING-1M-10M', SUITE_BY_ID.get(306));
SUITE_BY_CODE.set('SUITE-MINING-100M-1B', SUITE_BY_ID.get(308));
SUITE_BY_CODE.set('SUITE-MINING-10B-100B', SUITE_BY_ID.get(309));
SUITE_BY_CODE.set('SUITE-MINING-100B-1T', SUITE_BY_ID.get(310));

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
  ORDINARY_KRIGING_3D_BLOCK_MODEL: solve3dOrdinaryKrigingBlockModel,
  LERCHS_GROSSMANN_OPEN_PIT_SHELL: solveLerchsGrossmannOpenPitShell,
  MINE_HAUL_TRUCK_DISPATCH_MATCH: solveMineHaulTruckDispatchMatch,
  HYDROMET_REFINING_MASS_BALANCE: solveHydrometRefiningMassBalance,
  TAILINGS_DAM_BISHOP_SLOPE_STABILITY: solveTailingsDamBishopSlopeStability,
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
 * Exact BigInt 4-rail Regime A checkout quoter for #306-#310 and SUITE-MINING-GEO-500 MEGA Bundle.
 * Enforces FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false, CUSTOM_BRIDGE_FROZEN = true,
 * and throws DUAL_REALM_AIRGAP_VIOLATION on any cross-realm / cross-chain bridge request.
 */
export function quoteSuiteCheckout({
  targetCodeOrSoftwareId = 'SUITE-MINING-GEO-500',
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
      `Target "${rawTarget}" does not match #306-#310 or ${MEGA_BUNDLE.bundleCode}`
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
    laneId: 25,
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
 * Executes any of the 500 Lane 25 modules (by object, 'MN1-01'..'MN5-100', alias 'MN-01'..'MN-100',
 * or 'MOD-15677'..'MOD-16176') under STRICT_MODULE_BOUNDARY.
 */
export function executeLaneModule(modOrId, input = {}, callerSuiteId = undefined) {
  if (
    modOrId &&
    typeof modOrId === 'object' &&
    modOrId.softwareId !== undefined &&
    (Number(modOrId.softwareId) < 306 || Number(modOrId.softwareId) > 310)
  ) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Module softwareId=${String(modOrId.softwareId)} is outside Lane 25 boundary [306..310]`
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
      `Geostatistical/mining/geotechnical conservation invariant failed on ${mod.moduleId} (${mod.sequentialModuleId})`
    );
  }

  return {
    ok: true,
    status: 'PASS',
    laneId: 25,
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
    },
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

/**
 * Executes an entire Section 26 Suite (#306-#310) or a targeted slot/module inside that suite.
 */
export function executeSuite(softwareId, payload = {}) {
  const sid = Number(softwareId);
  const suite = SUITE_BY_ID.get(sid);
  if (!suite) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Suite #${String(softwareId)} is outside Lane 25 Mining & Geostatistics suites [306..310]`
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
      laneId: 25,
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
    laneId: 25,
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
 * Primary Showroom Interactive Demo for SUITE-MINING-GEO-500:
 * Combines 3D Ordinary Kriging block estimation with 45-degree Open-Pit Max-Closure optimization.
 */
export function runShowroomPrimaryDemo(params = {}) {
  const kriging = solve3dOrdinaryKrigingBlockModel(params);
  const pitShell = solveLerchsGrossmannOpenPitShell({
    coreGradePct: params.coreGradePct ?? kriging.estimatedGradePct,
    ...params,
  });
  const invariantVerified = Boolean(kriging.invariantVerified && pitShell.invariantVerified);
  if (!invariantVerified) {
    throw createCodedError('SHOWROOM_DEMO_INVARIANT_FAILED', 'Primary mining demo invariant failed');
  }
  return {
    ok: true,
    laneId: 25,
    suiteBundle: MEGA_BUNDLE.bundleCode,
    engine: kriging.engine,
    secondaryEngine: pitShell.engine,
    headline: `3D Ordinary Kriging ${kriging.estimatedGradePct}% (${kriging.resourceCategory}, sum(lambda)=${kriging.weightSum}) -> 45-deg Max-Closure Pit $${pitShell.pitNetValueUsd.toLocaleString('en-US')} (${pitShell.minedBlockCount} blocks, 0 precedence violations)`,
    ...kriging,
    openPitClosure: pitShell,
    invariantVerified: true,
    publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

/**
 * Secondary Showroom Interactive Demo for SUITE-MINING-GEO-500:
 * Combines GISTM Tailings Dam Slope Stability (FoS >= 1.50), Haulage Fleet Match, & Hydromet Mass Balance.
 */
export function runShowroomSecondaryDemo(params = {}) {
  const slope = solveTailingsDamBishopSlopeStability(params);
  const massBalance = solveHydrometRefiningMassBalance(params);
  const haul = solveMineHaulTruckDispatchMatch(params);
  const invariantVerified = Boolean(
    slope.invariantVerified && massBalance.invariantVerified && haul.invariantVerified
  );
  if (!invariantVerified) {
    throw createCodedError('SHOWROOM_DEMO_INVARIANT_FAILED', 'Secondary mining demo invariant failed');
  }
  return {
    ok: true,
    laneId: 25,
    suiteBundle: MEGA_BUNDLE.bundleCode,
    engine: slope.engine,
    headline: `GISTM Tailings Slope FoS=${slope.fos} (>=1.50) | Bond ${massBalance.comminution.bondSpecificEnergyKwhPerT} kWh/t (${massBalance.feedMetalKg} kg exact mass balance) | Fleet MF=${haul.matchFactor} (${haul.effectiveFleetThroughputTph} t/h)`,
    ...slope,
    hydrometMassBalance: massBalance,
    haulDispatch: haul,
    invariantVerified: true,
    publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

const MCP_TOOLS = Object.freeze([
  Object.freeze({
    name: 'lane25_describe_catalog',
    description: 'Return Section 26 (SUITE-MINING-GEO-500, #306-#310, MOD-15677..MOD-16176) metadata, suites, and BigInt pricing.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  }),
  Object.freeze({
    name: 'lane25_list_modules',
    description: 'Search and filter the 500 deterministic 3D Kriging, Open-Pit Shell, Haulage Match, Hydromet & Tailings Dam modules.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 306, maximum: 310 },
        engineFamily: { type: 'string' },
        query: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 500 },
        offset: { type: 'integer', minimum: 0, maximum: 499 },
      },
    },
  }),
  Object.freeze({
    name: 'lane25_execute_module',
    description: 'Execute a specific Lane 25 module (MN1-01..MN5-100, MN-01..MN-100, or MOD-15677..MOD-16176) under STRICT_MODULE_BOUNDARY.',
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
    name: 'lane25_execute_suite',
    description: 'Execute all 100 deterministic modules (or a specified slot) of Suite #306..#310.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 306, maximum: 310 },
        payload: { type: 'object' },
      },
      required: ['softwareId'],
    },
  }),
  Object.freeze({
    name: 'lane25_quote_checkout',
    description: 'Compute an exact BigInt 4-rail REHEARSAL checkout quote for #306-#310 or SUITE-MINING-GEO-500.',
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
    name: 'lane25_solve_3d_ordinary_kriging',
    description: 'Solve 3D spherical-variogram augmented Ordinary Kriging block grade, Lagrange unbiasedness, and kriging variance.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane25_solve_open_pit_shell',
    description: 'Solve 45-degree overburden precedence max-flow/min-cut open-pit ultimate shell closure and stripping ratio.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane25_solve_mine_haul_dispatch',
    description: 'Solve grade-resistance rimpull haul cycle time, shovel-truck match factor, and fleet t/h throughput.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane25_solve_hydromet_mass_balance',
    description: 'Solve Bond Ball-Mill Work Index kWh/t and two-product/three-stream closed metal mass conservation.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane25_solve_tailings_slope_stability',
    description: 'Solve effective-stress simplified slice iteration proving geotechnical Factor of Safety fos >= 1.50.',
    inputSchema: { type: 'object', properties: {} },
  }),
]);

export function listMcpTools() {
  return MCP_TOOLS;
}

export function callMcpTool(toolName, args = {}) {
  const normalized = String(toolName ?? '').trim();
  switch (normalized) {
    case 'lane25_describe_catalog':
    case 'lane25.describe_catalog':
      return {
        ok: true,
        toolName: normalized,
        laneMeta: LANE_META,
        suites: SUITES_REGISTRY,
        megaBundle: MEGA_BUNDLE,
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane25_list_modules':
    case 'lane25.list_modules': {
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

    case 'lane25_execute_module':
    case 'lane25.execute_module':
      return executeLaneModule(args.moduleId, args.input ?? {}, args.callerSuiteId);

    case 'lane25_execute_suite':
    case 'lane25.execute_suite':
      return executeSuite(args.softwareId, args.payload ?? {});

    case 'lane25_quote_checkout':
    case 'lane25.quote_checkout':
      return quoteSuiteCheckout(args);

    case 'lane25_solve_3d_ordinary_kriging':
    case 'lane25.solve_3d_ordinary_kriging':
      return { ok: true, toolName: normalized, outputs: solve3dOrdinaryKrigingBlockModel(args), credit: SOLE_PRODUCTION_CREDIT };

    case 'lane25_solve_open_pit_shell':
    case 'lane25.solve_open_pit_shell':
      return { ok: true, toolName: normalized, outputs: solveLerchsGrossmannOpenPitShell(args), credit: SOLE_PRODUCTION_CREDIT };

    case 'lane25_solve_mine_haul_dispatch':
    case 'lane25.solve_mine_haul_dispatch':
      return { ok: true, toolName: normalized, outputs: solveMineHaulTruckDispatchMatch(args), credit: SOLE_PRODUCTION_CREDIT };

    case 'lane25_solve_hydromet_mass_balance':
    case 'lane25.solve_hydromet_mass_balance':
      return { ok: true, toolName: normalized, outputs: solveHydrometRefiningMassBalance(args), credit: SOLE_PRODUCTION_CREDIT };

    case 'lane25_solve_tailings_slope_stability':
    case 'lane25.solve_tailings_slope_stability':
      return { ok: true, toolName: normalized, outputs: solveTailingsDamBishopSlopeStability(args), credit: SOLE_PRODUCTION_CREDIT };

    default:
      throw createCodedError('UNKNOWN_MCP_TOOL', `Unsupported Lane 25 MCP tool "${normalized}"`);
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
  solve3dOrdinaryKrigingBlockModel,
  solveLerchsGrossmannOpenPitShell,
  solveMineHaulTruckDispatchMatch,
  solveHydrometRefiningMassBalance,
  solveTailingsDamBishopSlopeStability,
};
