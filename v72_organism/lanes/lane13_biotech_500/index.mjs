// PROVADIA v72.0.0 — Section 16 Public Entry Point (`lane13_biotech_500`)
// #241-#245: SUITE-BIOTECH-500 (500 Deterministic Browser + Node 22 Isomorphic ESM Modules, MOD-9177..MOD-9676)
// Pure Computational Sequence, Macromolecular Geometry, Bioprocess Reactor, Cleanroom HVAC & 21 CFR Part 11 Math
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
  solveSequenceAlignmentAndKmerIndex,
  solveProteinBackboneTorsionRmsd,
  solveBioreactorMonodOtrMassBalance,
  solveIsoCleanroomHvacCascade,
  solveFda21CfrPart11MerkleAudit,
} from './solvers.mjs';

const BPS_DENOMINATOR = 10_000n;
const SOLANA_COIN_ATOMIC_SCALE = 1_000_000n;
const REFERENCE_USD_CENTS_PER_COIN = 100n; // $1.00 = 100n cents rehearsal parity

const SUITE_BY_ID = new Map(SUITES_REGISTRY.map((s) => [s.softwareId, s]));
const SUITE_BY_CODE = new Map();
for (const suite of SUITES_REGISTRY) {
  SUITE_BY_CODE.set(suite.code.toUpperCase(), suite);
  SUITE_BY_CODE.set(suite.modulePrefix.toUpperCase(), suite);
}

const MODULE_BY_ID = new Map();
const MODULES_BY_SUITE = new Map();

for (const mod of MODULES_REGISTRY) {
  MODULE_BY_ID.set(mod.moduleId.toUpperCase(), mod);
  MODULE_BY_ID.set(mod.sequentialModuleId.toUpperCase(), mod);
  if (!MODULES_BY_SUITE.has(mod.softwareId)) {
    MODULES_BY_SUITE.set(mod.softwareId, []);
  }
  MODULES_BY_SUITE.get(mod.softwareId).push(mod);
}

const SOLVER_DISPATCH = Object.freeze({
  SEQ_ALIGNMENT_DP_KMER: solveSequenceAlignmentAndKmerIndex,
  BACKBONE_TORSION_QUATERNION_RMSD: solveProteinBackboneTorsionRmsd,
  BIOREACTOR_MONOD_OTR_KLA: solveBioreactorMonodOtrMassBalance,
  ISO14644_CLEANROOM_HVAC_CASCADE: solveIsoCleanroomHvacCascade,
  CFR11_RFC6962_MERKLE_AUDIT: solveFda21CfrPart11MerkleAudit,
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
 * Exact BigInt 4-rail Regime A checkout quoter for #241-#245 and SUITE-BIOTECH-500 MEGA Bundle.
 * Enforces FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false, CUSTOM_BRIDGE_FROZEN = true,
 * and throws DUAL_REALM_AIRGAP_VIOLATION on any cross-realm / cross-chain bridge request.
 */
export function quoteSuiteCheckout({
  targetCodeOrSoftwareId = 'SUITE-BIOTECH-500',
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
      `Target "${rawTarget}" does not match #241-#245 or ${MEGA_BUNDLE.bundleCode}`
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

  // Verify BigInt exactness against precomputed catalog coin prices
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
    laneId: 13,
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
    if (typeof modOrId.moduleId === 'string' && MODULE_BY_ID.has(modOrId.moduleId.toUpperCase())) {
      return MODULE_BY_ID.get(modOrId.moduleId.toUpperCase());
    }
    if (
      typeof modOrId.sequentialModuleId === 'string' &&
      MODULE_BY_ID.has(modOrId.sequentialModuleId.toUpperCase())
    ) {
      return MODULE_BY_ID.get(modOrId.sequentialModuleId.toUpperCase());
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
 * Executes any of the 500 Lane 13 modules (by module object, 'BT1-01'..'BT5-100', or 'MOD-9177'..'MOD-9676').
 * Enforces STRICT_MODULE_BOUNDARY against cross-suite callers and verifies computational/conservation invariants.
 */
export function executeLaneModule(modOrId, input = {}, callerSuiteId = undefined) {
  if (
    modOrId &&
    typeof modOrId === 'object' &&
    modOrId.softwareId !== undefined &&
    (Number(modOrId.softwareId) < 241 || Number(modOrId.softwareId) > 245)
  ) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Module softwareId=${String(modOrId.softwareId)} is outside Lane 13 boundary [241..245]`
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
      `Engineering conservation/cryptographic invariant failed on ${mod.moduleId} (${mod.sequentialModuleId})`
    );
  }

  return {
    ok: true,
    status: 'PASS',
    laneId: 13,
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
 * Executes an entire Section 16 Suite (#241-#245) or a targeted slot/module inside that suite.
 */
export function executeSuite(softwareId, payload = {}) {
  const sid = Number(softwareId);
  const suite = SUITE_BY_ID.get(sid);
  if (!suite) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Suite #${String(softwareId)} is outside Lane 13 Biotech & Bioprocess Engineering suites [241..245]`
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
      laneId: 13,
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
    laneId: 13,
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
    name: 'lane13_describe_catalog',
    description: 'Return Section 16 (SUITE-BIOTECH-500, #241-#245, MOD-9177..MOD-9676) metadata, suites, and BigInt pricing.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  }),
  Object.freeze({
    name: 'lane13_list_modules',
    description: 'Search and filter the 500 deterministic Sequence DP, Backbone RMSD, Bioreactor, Cleanroom HVAC & CFR11 Merkle modules.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 241, maximum: 245 },
        engineFamily: { type: 'string' },
        query: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 500 },
        offset: { type: 'integer', minimum: 0, maximum: 499 },
      },
    },
  }),
  Object.freeze({
    name: 'lane13_execute_module',
    description: 'Execute a specific Lane 13 module (BT1-01..BT5-100 or MOD-9177..MOD-9676) under STRICT_MODULE_BOUNDARY.',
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
    name: 'lane13_execute_suite',
    description: 'Execute all 100 deterministic modules (or a specified slot) of Suite #241..#245.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 241, maximum: 245 },
        payload: { type: 'object' },
      },
      required: ['softwareId'],
    },
  }),
  Object.freeze({
    name: 'lane13_quote_checkout',
    description: 'Compute an exact BigInt 4-rail REHEARSAL checkout quote for #241-#245 or SUITE-BIOTECH-500.',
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
    name: 'lane13_solve_sequence_alignment',
    description: 'Solve Needleman-Wunsch / Smith-Waterman affine-gap DP alignment, CIGAR traceback, and 2-bit k-mer Jaccard containment.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane13_solve_backbone_rmsd',
    description: 'Solve 3D polypeptide (N, CA, C) dihedral torsions (phi, psi, omega), steric clash checks, and 4x4 quaternion minimum RMSD.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane13_solve_bioreactor_monod',
    description: 'Solve RK4 Monod bioreactor growth, substrate/product/maintenance mass conservation, stoichiometry, and OTR/kLa headroom.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane13_solve_cleanroom_hvac',
    description: 'Solve ISO 14644-1 particle concentration limits, ACH HEPA steady-state balance, and 4-zone >=12.5 Pa Kirchhoff pressure cascade.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane13_solve_cfr11_merkle_audit',
    description: 'Solve pure-JS SHA-256 + RFC-6962 Merkle audit tree, dual-role timestamp controls, inclusion proofs, and 1-bit tamper rejection.',
    inputSchema: { type: 'object', properties: {} },
  }),
]);

export function listMcpTools() {
  return MCP_TOOLS;
}

export function callMcpTool(toolName, args = {}) {
  const normalized = String(toolName ?? '').trim();
  switch (normalized) {
    case 'lane13_describe_catalog':
    case 'lane13.describe_catalog':
      return {
        ok: true,
        toolName: normalized,
        laneMeta: LANE_META,
        suites: SUITES_REGISTRY,
        megaBundle: MEGA_BUNDLE,
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane13_list_modules':
    case 'lane13.list_modules': {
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

    case 'lane13_execute_module':
    case 'lane13.execute_module':
      return executeLaneModule(args.moduleId, args.input ?? {}, args.callerSuiteId);

    case 'lane13_execute_suite':
    case 'lane13.execute_suite':
      return executeSuite(args.softwareId, args.payload ?? {});

    case 'lane13_quote_checkout':
    case 'lane13.quote_checkout':
      return quoteSuiteCheckout(args);

    case 'lane13_solve_sequence_alignment':
    case 'lane13.solve_sequence_alignment':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveSequenceAlignmentAndKmerIndex(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane13_solve_backbone_rmsd':
    case 'lane13.solve_backbone_rmsd':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveProteinBackboneTorsionRmsd(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane13_solve_bioreactor_monod':
    case 'lane13.solve_bioreactor_monod':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveBioreactorMonodOtrMassBalance(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane13_solve_cleanroom_hvac':
    case 'lane13.solve_cleanroom_hvac':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveIsoCleanroomHvacCascade(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane13_solve_cfr11_merkle_audit':
    case 'lane13.solve_cfr11_merkle_audit':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveFda21CfrPart11MerkleAudit(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    default:
      throw createCodedError('UNKNOWN_MCP_TOOL', `Unsupported Lane 13 MCP tool "${normalized}"`);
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
  solveSequenceAlignmentAndKmerIndex,
  solveProteinBackboneTorsionRmsd,
  solveBioreactorMonodOtrMassBalance,
  solveIsoCleanroomHvacCascade,
  solveFda21CfrPart11MerkleAudit,
};
