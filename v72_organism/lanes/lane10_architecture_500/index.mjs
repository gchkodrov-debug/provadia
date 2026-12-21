// Section 13 (#226-#230: SUITE-ARCH-500) — Lane 10 Architecture, Structural, Civil, Bridge, HSR, TBM & Smart-City OS
// 500 Deterministic Node 22 ESM Modules (AR1-01..AR5-100 / MOD-7677..MOD-8176)
// STRICT_MODULE_BOUNDARY = true · FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL' · SIGN_ALLOWED = false · CUSTOM_BRIDGE_FROZEN = true
// A PROVADIA Production.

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
  ENGINE_FAMILIES,
  MODULES_REGISTRY,
} from './registry_suites_modules.mjs';

import {
  solveContinuousBeamBendingShear,
  solveCableStayedCatenaryBridge,
  solveAsce7SeismicBaseShear,
  solveReinforcedConcreteColumnInteraction,
  solveTerzaghiAndTbmTunnelSettlement,
  solveHardyCrossPipeNetwork,
} from './solvers_structural_civil.mjs';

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
  ENGINE_FAMILIES,
  MODULES_REGISTRY,
  solveContinuousBeamBendingShear,
  solveCableStayedCatenaryBridge,
  solveAsce7SeismicBaseShear,
  solveReinforcedConcreteColumnInteraction,
  solveTerzaghiAndTbmTunnelSettlement,
  solveHardyCrossPipeNetwork,
};

export const ALLOWED_4_RAILS = Object.freeze([
  'STRIPE_PAYPAL_USD',
  'SOLANA_FILE_195_COIN',
  'CHAIN_777111',
  'ENTERPRISE_INVOICE_PO',
]);

const SUITES_BY_ID = new Map();
const SUITES_BY_CODE = new Map();
for (const suite of SUITES_REGISTRY) {
  SUITES_BY_ID.set(suite.softwareId, suite);
  SUITES_BY_CODE.set(suite.code.toUpperCase(), suite);
  SUITES_BY_CODE.set(suite.modulePrefix.toUpperCase(), suite);
}

const MODULES_BY_ID = new Map();
const MODULES_BY_SEQ_ID = new Map();
const MODULES_BY_SUITE_ID = new Map();
for (const suite of SUITES_REGISTRY) {
  MODULES_BY_SUITE_ID.set(suite.softwareId, []);
}
for (const mod of MODULES_REGISTRY) {
  MODULES_BY_ID.set(mod.moduleId.toUpperCase(), mod);
  MODULES_BY_SEQ_ID.set(mod.sequentialModuleId.toUpperCase(), mod);
  MODULES_BY_SUITE_ID.get(mod.softwareId).push(mod);
}

const SOLVER_DISPATCH = Object.freeze({
  CONTINUOUS_BEAM_BENDING_SHEAR: solveContinuousBeamBendingShear,
  CABLE_STAYED_CATENARY_BRIDGE: solveCableStayedCatenaryBridge,
  ASCE7_SEISMIC_BASE_SHEAR: solveAsce7SeismicBaseShear,
  RC_COLUMN_INTERACTION_PM: solveReinforcedConcreteColumnInteraction,
  TERZAGHI_TBM_TUNNEL_SETTLEMENT: solveTerzaghiAndTbmTunnelSettlement,
  HARDY_CROSS_PIPE_NETWORK: solveHardyCrossPipeNetwork,
});

function createCodedError(code, message) {
  const err = new Error(`${code}: ${message}`);
  err.code = code;
  return err;
}

/**
 * Pure BigInt cents formatter ($X,XXX.XX) with zero floating-point math.
 */
export function formatUsdCentsBigInt(centsInput) {
  const cents = BigInt(centsInput);
  const negative = cents < 0n;
  const absCents = negative ? -cents : cents;
  const wholeDollars = (absCents / 100n).toString();
  const remCents = (absCents % 100n).toString().padStart(2, '0');
  const withCommas = wholeDollars.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${negative ? '-' : ''}$${withCommas}.${remCents}`;
}

function resolveCheckoutTarget(targetCodeOrSoftwareId) {
  if (targetCodeOrSoftwareId === undefined || targetCodeOrSoftwareId === null) {
    throw createCodedError('UNKNOWN_CHECKOUT_TARGET', 'targetCodeOrSoftwareId is required');
  }
  const rawStr = String(targetCodeOrSoftwareId).trim().toUpperCase();
  if (
    rawStr === MEGA_BUNDLE.bundleCode
    || rawStr === 'MEGA_BUNDLE'
    || rawStr === 'ALL_5'
    || rawStr === '226-230'
  ) {
    return { isBundle: true, target: MEGA_BUNDLE };
  }

  const asNum = Number(targetCodeOrSoftwareId);
  if (Number.isInteger(asNum) && SUITES_BY_ID.has(asNum)) {
    return { isBundle: false, target: SUITES_BY_ID.get(asNum) };
  }

  if (SUITES_BY_CODE.has(rawStr)) {
    return { isBundle: false, target: SUITES_BY_CODE.get(rawStr) };
  }

  throw createCodedError(
    'STRICT_MODULE_BOUNDARY_VIOLATION',
    `Target "${String(targetCodeOrSoftwareId)}" is outside Lane 10 SUITE-ARCH-500 (#226-#230)`
  );
}

/**
 * Exact BigInt 4-Rail Perpetual Enterprise Rehearsal Quoter for #226-#230 & SUITE-ARCH-500.
 * Enforces DUAL_REALM_AIRGAP_VIOLATION on any cross-realm bridge attempt,
 * FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false, CUSTOM_BRIDGE_FROZEN = true.
 */
export function quoteSuiteCheckout(optionsOrTarget = {}, maybeRail = undefined) {
  const opts = (typeof optionsOrTarget === 'object' && optionsOrTarget !== null)
    ? optionsOrTarget
    : { targetCodeOrSoftwareId: optionsOrTarget, rail: maybeRail };

  const targetKey = opts.targetCodeOrSoftwareId
    ?? opts.softwareId
    ?? opts.targetCode
    ?? opts.code
    ?? opts.bundleCode;
  const rail = String(opts.rail ?? 'STRIPE_PAYPAL_USD').trim().toUpperCase();
  const sourceRealm = opts.sourceRealm ?? null;
  const targetRealm = opts.targetRealm ?? null;

  // Enforce Dual-Realm Air-Gap (Solana File 195 <-> Chain 777111 custom bridge permanently frozen)
  if (sourceRealm !== null && targetRealm !== null) {
    const srcNorm = String(sourceRealm).trim().toUpperCase();
    const dstNorm = String(targetRealm).trim().toUpperCase();
    if (srcNorm.length > 0 && dstNorm.length > 0 && srcNorm !== dstNorm) {
      throw createCodedError(
        'DUAL_REALM_AIRGAP_VIOLATION',
        `Cross-realm bridge "${srcNorm} -> ${dstNorm}" is permanently frozen (CUSTOM_BRIDGE_FROZEN = true)`
      );
    }
  }

  if (rail.includes('BRIDGE')) {
    throw createCodedError(
      'DUAL_REALM_AIRGAP_VIOLATION',
      `Bridge rail "${rail}" is forbidden under Dual-Realm Air-Gap`
    );
  }

  if (sourceRealm !== null) {
    const srcNorm = String(sourceRealm).trim().toUpperCase();
    if (
      (srcNorm.includes('SOLANA') && rail === 'CHAIN_777111')
      || (srcNorm.includes('777111') && rail === 'SOLANA_FILE_195_COIN')
    ) {
      throw createCodedError(
        'DUAL_REALM_AIRGAP_VIOLATION',
        `Source realm "${srcNorm}" cannot settle across air-gapped rail "${rail}"`
      );
    }
  }

  if (!ALLOWED_4_RAILS.includes(rail)) {
    throw createCodedError(
      'UNSUPPORTED_CHECKOUT_RAIL',
      `Rail "${rail}" is not one of ${ALLOWED_4_RAILS.join(', ')}`
    );
  }

  const { isBundle, target } = resolveCheckoutTarget(targetKey);
  const retailCents = BigInt(isBundle ? target.bundleRetailUsdCents : target.retailUsdCents);
  const isCoinDiscountRail = rail === 'SOLANA_FILE_195_COIN' || rail === 'CHAIN_777111';
  const discountBps = isCoinDiscountRail ? 1000n : 0n;
  const discountUsdCents = (retailCents * discountBps) / 10000n;
  const netUsdCents = retailCents - discountUsdCents;

  // 6-decimal PRV Coin atomic units at $1.00 = 100 cents rehearsal parity (pure BigInt)
  const prvCoinAtomicUnits6Dec = (netUsdCents * 1_000_000n) / 100n;

  return {
    ok: true,
    laneId: 10,
    targetCode: isBundle ? target.bundleCode : target.code,
    softwareId: isBundle ? null : target.softwareId,
    softwareIds: isBundle ? target.softwareIds : Object.freeze([target.softwareId]),
    isMegaBundle: isBundle,
    title: target.title,
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    rail,
    currencyMath: 'BigInt',
    retailUsdCents: retailCents.toString(),
    discountBps: discountBps.toString(),
    discountUsdCents: discountUsdCents.toString(),
    coinPriceUsdCents: (isBundle ? BigInt(target.bundleCoinUsdCents) : BigInt(target.coinPriceUsdCents)).toString(),
    netUsdCents: netUsdCents.toString(),
    finalUsdCents: netUsdCents.toString(),
    bundleSavingsUsdCents: isBundle ? BigInt(target.bundleSavingsUsdCents).toString() : '0',
    formattedRetailUsd: formatUsdCentsBigInt(retailCents),
    formattedDiscountUsd: formatUsdCentsBigInt(discountUsdCents),
    formattedNetUsd: formatUsdCentsBigInt(netUsdCents),
    prvCoinAtomicUnits6Dec: prvCoinAtomicUnits6Dec.toString(),
    recurringCloudBurnUsdCentsPerMonth: '0',
    recurringCloudBurnLabel: '$0.00/mo',
    publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
    signAllowed: SIGN_ALLOWED,
    customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
    strictModuleBoundary: STRICT_MODULE_BOUNDARY,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

function resolveModule(modOrId) {
  if (modOrId !== null && typeof modOrId === 'object') {
    if (typeof modOrId.moduleId === 'string' && MODULES_BY_ID.has(modOrId.moduleId.toUpperCase())) {
      const registered = MODULES_BY_ID.get(modOrId.moduleId.toUpperCase());
      if (modOrId.softwareId !== undefined && Number(modOrId.softwareId) !== registered.softwareId) {
        throw createCodedError(
          'STRICT_MODULE_BOUNDARY_VIOLATION',
          `Module ${registered.moduleId} belongs to Suite #${registered.softwareId}, not #${String(modOrId.softwareId)}`
        );
      }
      return registered;
    }
    if (typeof modOrId.sequentialModuleId === 'string' && MODULES_BY_SEQ_ID.has(modOrId.sequentialModuleId.toUpperCase())) {
      return MODULES_BY_SEQ_ID.get(modOrId.sequentialModuleId.toUpperCase());
    }
  }

  const key = String(modOrId ?? '').trim().toUpperCase();
  if (MODULES_BY_ID.has(key)) return MODULES_BY_ID.get(key);
  if (MODULES_BY_SEQ_ID.has(key)) return MODULES_BY_SEQ_ID.get(key);

  throw createCodedError(
    'STRICT_MODULE_BOUNDARY_VIOLATION',
    `Module "${String(modOrId)}" is outside Lane 10 SUITE-ARCH-500 (AR1-01..AR5-100 / MOD-7677..MOD-8176)`
  );
}

function assertCallerSuiteBoundary(mod, callerSuiteId) {
  if (callerSuiteId === undefined || callerSuiteId === null) return;
  const asNum = Number(callerSuiteId);
  if (Number.isInteger(asNum) && asNum === mod.softwareId) return;

  const norm = String(callerSuiteId).trim().toUpperCase();
  const ownerSuite = SUITES_BY_ID.get(mod.softwareId);
  if (norm === mod.suiteCode.toUpperCase() || norm === ownerSuite.modulePrefix.toUpperCase()) {
    return;
  }

  throw createCodedError(
    'STRICT_MODULE_BOUNDARY_VIOLATION',
    `Cross-suite invocation denied: caller "${String(callerSuiteId)}" cannot execute ${mod.moduleId} (${mod.sequentialModuleId}) owned by Suite #${mod.softwareId} (${mod.suiteCode})`
  );
}

/**
 * Executes a single registered Lane 10 module (by module object, 'AR1-01'..'AR5-100', or 'MOD-7677'..'MOD-8176').
 * Enforces STRICT_MODULE_BOUNDARY on cross-suite or out-of-lane calls.
 */
export function executeLaneModule(modOrId, input = {}, callerSuiteId = undefined) {
  const mod = resolveModule(modOrId);
  const safeInput = (input !== null && typeof input === 'object') ? input : {};
  const effectiveCaller = callerSuiteId !== undefined ? callerSuiteId : safeInput.callerSuiteId;
  assertCallerSuiteBoundary(mod, effectiveCaller);

  const solverFn = SOLVER_DISPATCH[mod.engineFamily];
  if (typeof solverFn !== 'function') {
    throw createCodedError('UNKNOWN_SOLVER_ENGINE', `No solver bound for engineFamily "${mod.engineFamily}"`);
  }

  const mergedParams = { ...mod.defaultInput, ...safeInput };
  const outputs = solverFn(mergedParams);

  if (!outputs || outputs.invariantVerified !== true) {
    throw createCodedError(
      'ENGINEERING_INVARIANT_FAILURE',
      `Module ${mod.moduleId} (${mod.sequentialModuleId}) failed physical invariant verification`
    );
  }

  return {
    ok: true,
    status: 'PASS',
    laneId: 10,
    softwareId: mod.softwareId,
    suiteCode: mod.suiteCode,
    moduleId: mod.moduleId,
    sequentialModuleId: mod.sequentialModuleId,
    slot: mod.slot,
    track: mod.track,
    title: mod.title,
    standardRef: mod.standardRef,
    engineFamily: mod.engineFamily,
    invariant: mod.invariant,
    invariantVerified: true,
    outputs,
    governance: {
      checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
      signAllowed: SIGN_ALLOWED,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      strictModuleBoundary: STRICT_MODULE_BOUNDARY,
      publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
      recurringCloudBurn: '$0.00/mo',
    },
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

/**
 * Executes an entire Lane 10 Architecture Suite (#226..#230) or targeted slot/module subset within that suite.
 */
export function executeSuite(softwareId, payload = {}) {
  const safePayload = (payload !== null && typeof payload === 'object') ? payload : {};
  let suite = null;
  const asNum = Number(softwareId);
  if (Number.isInteger(asNum) && SUITES_BY_ID.has(asNum)) {
    suite = SUITES_BY_ID.get(asNum);
  } else {
    const codeKey = String(softwareId ?? '').trim().toUpperCase();
    if (SUITES_BY_CODE.has(codeKey)) {
      suite = SUITES_BY_CODE.get(codeKey);
    }
  }

  if (!suite) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Suite "${String(softwareId)}" is outside Lane 10 (#226-#230)`
    );
  }

  const suiteModules = MODULES_BY_SUITE_ID.get(suite.softwareId);
  let selectedModules = suiteModules;

  if (safePayload.moduleId !== undefined) {
    const targetMod = resolveModule(safePayload.moduleId);
    assertCallerSuiteBoundary(targetMod, suite.softwareId);
    selectedModules = [targetMod];
  } else if (safePayload.slot !== undefined) {
    const slotNum = Number(safePayload.slot);
    if (!Number.isInteger(slotNum) || slotNum < 1 || slotNum > 100) {
      throw createCodedError(
        'STRICT_MODULE_BOUNDARY_VIOLATION',
        `Slot ${String(safePayload.slot)} must be an integer in 1..100 for Suite #${suite.softwareId}`
      );
    }
    selectedModules = [suiteModules[slotNum - 1]];
  } else if (Array.isArray(safePayload.slots) && safePayload.slots.length > 0) {
    selectedModules = safePayload.slots.map((s) => {
      const slotNum = Number(s);
      if (!Number.isInteger(slotNum) || slotNum < 1 || slotNum > 100) {
        throw createCodedError('STRICT_MODULE_BOUNDARY_VIOLATION', `Invalid slot ${String(s)}`);
      }
      return suiteModules[slotNum - 1];
    });
  }

  const moduleInput = (safePayload.input !== null && typeof safePayload.input === 'object')
    ? safePayload.input
    : {};

  const results = selectedModules.map((mod) =>
    executeLaneModule(mod, moduleInput, suite.softwareId)
  );

  const checkoutQuote = quoteSuiteCheckout({
    targetCodeOrSoftwareId: suite.softwareId,
    rail: safePayload.rail ?? 'STRIPE_PAYPAL_USD',
  });

  return {
    ok: true,
    status: 'PASS',
    laneId: 10,
    softwareId: suite.softwareId,
    suiteCode: suite.code,
    valuationBand: suite.valuationBand,
    title: suite.title,
    track: suite.track,
    regime: suite.regime,
    moduleCount: suite.moduleCount,
    executedCount: results.length,
    allInvariantsVerified: results.every((r) => r.invariantVerified === true),
    driveVideoSkin: suite.driveVideoSkin,
    checkoutQuote,
    results,
    governance: {
      checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
      signAllowed: SIGN_ALLOWED,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      strictModuleBoundary: STRICT_MODULE_BOUNDARY,
      publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
      recurringCloudBurn: '$0.00/mo',
    },
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

const MCP_TOOLS = Object.freeze([
  Object.freeze({
    name: 'arch500_list_suites',
    description: 'List Section 13 SUITE-ARCH-500 metadata, all 5 Architecture & Mega-Infrastructure Suites (#226-#230), MEGA_BUNDLE pricing, and 7 AI Surfer stages.',
    inputSchema: Object.freeze({
      type: 'object',
      properties: {},
      additionalProperties: false,
    }),
  }),
  Object.freeze({
    name: 'arch500_list_modules',
    description: 'Query the 500 deterministic AEC/Structural/Bridge/TBM/Smart-City modules (AR1-01..AR5-100 / MOD-7677..MOD-8176).',
    inputSchema: Object.freeze({
      type: 'object',
      properties: {
        softwareId: { type: 'integer', description: 'Optional suite softwareId (226..230).' },
        engineFamily: { type: 'string', description: 'Optional solver engine family filter.' },
        query: { type: 'string', description: 'Optional case-insensitive search substring.' },
        limit: { type: 'integer', description: 'Optional result limit (1..500).' },
      },
      additionalProperties: false,
    }),
  }),
  Object.freeze({
    name: 'arch500_execute_module',
    description: 'Execute any of the 500 deterministic structural/civil modules by ARx-yy or MOD-zzzz ID under STRICT_MODULE_BOUNDARY.',
    inputSchema: Object.freeze({
      type: 'object',
      required: ['moduleId'],
      properties: {
        moduleId: { type: 'string', description: 'Module ID (AR1-01..AR5-100 or MOD-7677..MOD-8176).' },
        input: { type: 'object', description: 'Optional engineering parameter overrides.' },
        callerSuiteId: { type: ['integer', 'string'], description: 'Optional caller suite ID for STRICT_MODULE_BOUNDARY verification.' },
      },
      additionalProperties: false,
    }),
  }),
  Object.freeze({
    name: 'arch500_execute_suite',
    description: 'Execute an entire Architecture & Civil Engineering Suite (#226..#230) or selected slots.',
    inputSchema: Object.freeze({
      type: 'object',
      required: ['softwareId'],
      properties: {
        softwareId: { type: ['integer', 'string'], description: 'Suite ID 226..230 or suite code.' },
        payload: { type: 'object', description: 'Optional slot, slots, rail, or input overrides.' },
      },
      additionalProperties: false,
    }),
  }),
  Object.freeze({
    name: 'arch500_quote_checkout',
    description: 'Generate an exact BigInt 4-rail REHEARSAL checkout quote for #226-#230 or SUITE-ARCH-500 MEGA Bundle.',
    inputSchema: Object.freeze({
      type: 'object',
      required: ['targetCodeOrSoftwareId'],
      properties: {
        targetCodeOrSoftwareId: { type: ['string', 'integer'], description: '226..230, suite code, or SUITE-ARCH-500.' },
        rail: { type: 'string', enum: ALLOWED_4_RAILS },
        sourceRealm: { type: ['string', 'null'] },
        targetRealm: { type: ['string', 'null'] },
      },
      additionalProperties: false,
    }),
  }),
  Object.freeze({
    name: 'arch500_solve_continuous_beam',
    description: 'Run Euler-Bernoulli / Clapeyron three-moment continuous multi-span beam bending, shear & L/360 deflection solver.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, additionalProperties: true }),
  }),
  Object.freeze({
    name: 'arch500_solve_cable_stayed_bridge',
    description: 'Run long-span cable-stayed / suspension catenary bridge solver (default spanM = 1420).',
    inputSchema: Object.freeze({ type: 'object', properties: {}, additionalProperties: true }),
  }),
  Object.freeze({
    name: 'arch500_solve_asce7_seismic',
    description: 'Run ASCE 7-22 equivalent lateral force & supertall wind/seismic core solver (default heightM = 828).',
    inputSchema: Object.freeze({ type: 'object', properties: {}, additionalProperties: true }),
  }),
  Object.freeze({
    name: 'arch500_solve_rc_column_interaction',
    description: 'Run ACI 318-19 / Eurocode 2 reinforced concrete column (P_n, M_n) axial-moment interaction solver.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, additionalProperties: true }),
  }),
  Object.freeze({
    name: 'arch500_solve_terzaghi_tbm_settlement',
    description: 'Run Terzaghi foundation bearing capacity + Peck Gaussian TBM-04 deep tunnel settlement trough solver.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, additionalProperties: true }),
  }),
  Object.freeze({
    name: 'arch500_solve_hardy_cross_network',
    description: 'Run iterative Hardy-Cross closed-loop urban water/drainage pipe network solver (< 1e-9 m loop residual).',
    inputSchema: Object.freeze({ type: 'object', properties: {}, additionalProperties: true }),
  }),
]);

export function listMcpTools() {
  return MCP_TOOLS;
}

export function callMcpTool(toolName, args = {}) {
  const safeArgs = (args !== null && typeof args === 'object') ? args : {};
  switch (toolName) {
    case 'arch500_list_suites':
      return {
        ok: true,
        laneMeta: LANE_META,
        suites: SUITES_REGISTRY,
        megaBundle: MEGA_BUNDLE,
        aiSurferStages: AI_SURFER_7_STAGES,
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'arch500_list_modules': {
      let list = MODULES_REGISTRY;
      if (safeArgs.softwareId !== undefined) {
        const sid = Number(safeArgs.softwareId);
        list = list.filter((m) => m.softwareId === sid);
      }
      if (safeArgs.engineFamily) {
        const ef = String(safeArgs.engineFamily).trim().toUpperCase();
        list = list.filter((m) => m.engineFamily === ef);
      }
      if (safeArgs.query) {
        const q = String(safeArgs.query).trim().toLowerCase();
        list = list.filter(
          (m) =>
            m.moduleId.toLowerCase().includes(q)
            || m.sequentialModuleId.toLowerCase().includes(q)
            || m.title.toLowerCase().includes(q)
            || m.standardRef.toLowerCase().includes(q)
        );
      }
      const limit = safeArgs.limit !== undefined
        ? Math.max(1, Math.min(500, Number(safeArgs.limit)))
        : list.length;
      const sliced = list.slice(0, limit);
      return {
        ok: true,
        totalMatched: list.length,
        returnedCount: sliced.length,
        modules: sliced,
        credit: SOLE_PRODUCTION_CREDIT,
      };
    }

    case 'arch500_execute_module':
      return executeLaneModule(safeArgs.moduleId, safeArgs.input ?? {}, safeArgs.callerSuiteId);

    case 'arch500_execute_suite':
      return executeSuite(safeArgs.softwareId, safeArgs.payload ?? {});

    case 'arch500_quote_checkout':
      return quoteSuiteCheckout(safeArgs);

    case 'arch500_solve_continuous_beam':
      return solveContinuousBeamBendingShear(safeArgs);

    case 'arch500_solve_cable_stayed_bridge':
      return solveCableStayedCatenaryBridge(safeArgs);

    case 'arch500_solve_asce7_seismic':
      return solveAsce7SeismicBaseShear(safeArgs);

    case 'arch500_solve_rc_column_interaction':
      return solveReinforcedConcreteColumnInteraction(safeArgs);

    case 'arch500_solve_terzaghi_tbm_settlement':
      return solveTerzaghiAndTbmTunnelSettlement(safeArgs);

    case 'arch500_solve_hardy_cross_network':
      return solveHardyCrossPipeNetwork(safeArgs);

    default:
      throw createCodedError('UNKNOWN_MCP_TOOL', `Unknown Lane 10 MCP tool "${String(toolName)}"`);
  }
}
