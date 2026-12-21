// PROVADIA v72.0.0 — Section 29 Public Entry Point (`lane28_ai_factory_700`)
// #321-#327: SUITE-AI-FACTORY-700 (700 Deterministic Isomorphic Browser + Node 22 ESM Modules,
// AF1-01..AF7-100 + AF-01..AF-100 alias, MOD-17177..MOD-17876)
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
  toUtf8Bytes,
  fromUtf8Bytes,
  bytesToHex,
  hexToBytes,
  sha256Bytes,
  sha256Hex,
  computeRfc6962MerkleTree,
  verifyRfc6962InclusionProof,
  popcount64BigInt,
  computeSimHash64,
  validateJsonSchemaDraft2020,
  serializeGgufV3HeaderBytes,
  parseGgufV3HeaderBytes,
  auditSourceSafetyIsomorphic,
  synthesizeNineStageSoftwareArtifacts,
  solveSelfAtlasIntrospectionGraph,
  solveSoftwareInsideSoftwareFoundry,
  solveMultiAgentDagHarness,
  solveDeterministicMcpToolCompiler,
  solveRlvrDatasetDedupAndDistillation,
  solveGgufV3InspectorAndEvalArena,
  solveConstitutionalSafetyGovernor,
  runShowroomPrimaryDemo,
  runShowroomSecondaryDemo,
} from './solvers.mjs';

const BPS_DENOMINATOR = 10_000n;
const SOLANA_COIN_ATOMIC_SCALE = 1_000_000n;
const REFERENCE_USD_CENTS_PER_COIN = 100n; // $1.00 = 100n cents rehearsal parity

const SUITE_BY_ID = new Map(SUITES_REGISTRY.map((s) => [s.softwareId, s]));
const SUITE_BY_CODE = new Map(SUITES_REGISTRY.map((s) => [s.code, s]));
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
  SELF_ATLAS_INTROSPECTION_GRAPH: solveSelfAtlasIntrospectionGraph,
  SOFTWARE_INSIDE_SOFTWARE_AST_FOUNDRY: solveSoftwareInsideSoftwareFoundry,
  MULTI_AGENT_REPO_DAG_HARNESS: solveMultiAgentDagHarness,
  MCP_TOOL_COMPILER_SCHEMA_VALIDATOR: solveDeterministicMcpToolCompiler,
  RLVR_SIMHASH_MINHASH_GRPO_DISTILLATION: solveRlvrDatasetDedupAndDistillation,
  GGUF_V3_BINARY_INSPECTOR_AND_EVAL_ARENA: solveGgufV3InspectorAndEvalArena,
  CONSTITUTIONAL_SANDBOX_MERKLE_GOVERNOR: solveConstitutionalSafetyGovernor,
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
 * Exact BigInt 4-rail Regime A checkout quoter for #321-#327 and SUITE-AI-FACTORY-700 MEGA Bundle.
 * Enforces FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false, CUSTOM_BRIDGE_FROZEN = true,
 * and throws DUAL_REALM_AIRGAP_VIOLATION on any cross-realm / cross-chain bridge request.
 */
export function quoteSuiteCheckout({
  targetCodeOrSoftwareId = 'SUITE-AI-FACTORY-700',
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
      `Target "${rawTarget}" does not match #321-#327 or ${MEGA_BUNDLE.bundleCode}`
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
    laneId: 28,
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
    if (typeof modOrId.moduleId === 'string' && MODULE_BY_ID.has(modOrId.moduleId)) {
      return MODULE_BY_ID.get(modOrId.moduleId);
    }
    if (
      typeof modOrId.sequentialModuleId === 'string' &&
      MODULE_BY_ID.has(modOrId.sequentialModuleId)
    ) {
      return MODULE_BY_ID.get(modOrId.sequentialModuleId);
    }
    if (typeof modOrId.aliasModuleId === 'string' && MODULE_BY_ID.has(modOrId.aliasModuleId)) {
      return MODULE_BY_ID.get(modOrId.aliasModuleId);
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
 * Executes any of the 700 Lane 28 modules (by module object, 'AF1-01'..'AF7-100', 'AF-01'..'AF-100',
 * or 'MOD-17177'..'MOD-17876').
 * Enforces STRICT_MODULE_BOUNDARY against cross-suite callers and verifies deterministic invariants.
 */
export function executeLaneModule(modOrId, input = {}, callerSuiteId = undefined) {
  if (
    modOrId &&
    typeof modOrId === 'object' &&
    modOrId.softwareId !== undefined &&
    (Number(modOrId.softwareId) < 321 || Number(modOrId.softwareId) > 327)
  ) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Module softwareId=${String(modOrId.softwareId)} is outside Lane 28 boundary [321..327]`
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

  const mergedParams = {
    ...mod.defaultInput,
    ...(input && typeof input === 'object' ? input : {}),
  };
  const outputs = solverFn(mergedParams);
  const invariantVerified = Boolean(outputs && outputs.invariantVerified === true);

  if (!invariantVerified) {
    throw createCodedError(
      'INVARIANT_VERIFICATION_FAILED',
      `Mathematical/cryptographic conservation invariant failed on ${mod.moduleId} (${mod.sequentialModuleId})`
    );
  }

  return {
    ok: true,
    status: 'PASS',
    laneId: 28,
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
 * Executes an entire Section 29 Suite (#321-#327) or a targeted slot/module inside that suite.
 */
export function executeSuite(softwareId, payload = {}) {
  const sid = Number(softwareId);
  const suite = SUITE_BY_ID.get(sid);
  if (!suite) {
    throw createCodedError(
      'STRICT_MODULE_BOUNDARY_VIOLATION',
      `Suite #${String(softwareId)} is outside Lane 28 AI Factory & Self-Knowing Brain suites [321..327]`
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
      laneId: 28,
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
    laneId: 28,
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
    name: 'lane28_describe_catalog',
    description: 'Return Section 29 (SUITE-AI-FACTORY-700, #321-#327, MOD-17177..MOD-17876) metadata, suites, skins, and BigInt pricing.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  }),
  Object.freeze({
    name: 'lane28_list_modules',
    description: 'Search and filter the 700 deterministic AI Factory, Self-Atlas, AST Foundry, DAG Harness, RLVR, GGUF Arena & Governor modules.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 321, maximum: 327 },
        engineFamily: { type: 'string' },
        query: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 700 },
        offset: { type: 'integer', minimum: 0, maximum: 699 },
      },
    },
  }),
  Object.freeze({
    name: 'lane28_execute_module',
    description: 'Execute a specific Lane 28 module (AF1-01..AF7-100, AF-01..AF-100, or MOD-17177..MOD-17876) under STRICT_MODULE_BOUNDARY.',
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
    name: 'lane28_execute_suite',
    description: 'Execute all 100 deterministic modules (or a specified slot) of Suite #321..#327.',
    inputSchema: {
      type: 'object',
      properties: {
        softwareId: { type: 'integer', minimum: 321, maximum: 327 },
        payload: { type: 'object' },
      },
      required: ['softwareId'],
    },
  }),
  Object.freeze({
    name: 'lane28_quote_checkout',
    description: 'Compute an exact BigInt 4-rail REHEARSAL checkout quote for #321-#327 or SUITE-AI-FACTORY-700.',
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
    name: 'lane28_solve_self_atlas',
    description: 'Solve #321 Self-Atlas whole-brain capability graph, Kahn topological acyclicity, Shannon sector entropy & snapshot diff.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane28_solve_software_foundry',
    description: 'Solve #322 9-Stage Software-Inside-Software AST codegen, Draft 2020-12 JSON Schema, unit test, 10-Part Showroom & Merkle receipt.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane28_solve_multi_agent_harness',
    description: 'Solve #323 Multi-Agent Repo DAG CPM critical path, Brent parallel work-span bounds & disjoint concurrent write-set verification.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane28_solve_mcp_tool_compiler',
    description: 'Solve #324 Deterministic MCP JSON-RPC 2.0 Tool Compiler, recursive Draft 2020-12 validation & adversarial payload blocking.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane28_solve_rlvr_dataset_factory',
    description: 'Solve #325 64-Bit SimHash + 16-Perm MinHash corpus dedup, GRPO zero-mean verifiable advantage & temperature-scaled KL distillation.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane28_solve_gguf_eval_arena',
    description: 'Solve #326 pure-JS Uint8Array GGUF v3 binary header round-trip inspection, quantization RAM footprint & Bradley-Terry zero-regression arena.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane28_solve_constitutional_governor',
    description: 'Solve #327 Constitutional Safety Sandbox, clean + adversarial canary firewall self-test, RFC-6962 Merkle audit log & Founder sign-off card.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane28_run_showroom_primary_demo',
    description: 'Run primary isomorphic showroom demo across Self-Atlas, 9-Stage Software Foundry & Multi-Agent DAG Harness.',
    inputSchema: { type: 'object', properties: {} },
  }),
  Object.freeze({
    name: 'lane28_run_showroom_secondary_demo',
    description: 'Run secondary isomorphic showroom verification demo across MCP Tool Compiler, RLVR Factory, GGUF v3 Arena & Constitutional Governor.',
    inputSchema: { type: 'object', properties: {} },
  }),
]);

export function listMcpTools() {
  return MCP_TOOLS;
}

export function callMcpTool(toolName, args = {}) {
  const normalized = String(toolName ?? '').trim();
  switch (normalized) {
    case 'lane28_describe_catalog':
    case 'lane28.describe_catalog':
      return {
        ok: true,
        toolName: normalized,
        laneMeta: LANE_META,
        suites: SUITES_REGISTRY,
        megaBundle: MEGA_BUNDLE,
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane28_list_modules':
    case 'lane28.list_modules': {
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
          !m.sequentialModuleId.toLowerCase().includes(q) &&
          !String(m.aliasModuleId || '').toLowerCase().includes(q) &&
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

    case 'lane28_execute_module':
    case 'lane28.execute_module':
      return executeLaneModule(args.moduleId, args.input ?? {}, args.callerSuiteId);

    case 'lane28_execute_suite':
    case 'lane28.execute_suite':
      return executeSuite(args.softwareId, args.payload ?? {});

    case 'lane28_quote_checkout':
    case 'lane28.quote_checkout':
      return quoteSuiteCheckout(args);

    case 'lane28_solve_self_atlas':
    case 'lane28.solve_self_atlas':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveSelfAtlasIntrospectionGraph(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane28_solve_software_foundry':
    case 'lane28.solve_software_foundry':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveSoftwareInsideSoftwareFoundry(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane28_solve_multi_agent_harness':
    case 'lane28.solve_multi_agent_harness':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveMultiAgentDagHarness(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane28_solve_mcp_tool_compiler':
    case 'lane28.solve_mcp_tool_compiler':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveDeterministicMcpToolCompiler(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane28_solve_rlvr_dataset_factory':
    case 'lane28.solve_rlvr_dataset_factory':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveRlvrDatasetDedupAndDistillation(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane28_solve_gguf_eval_arena':
    case 'lane28.solve_gguf_eval_arena':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveGgufV3InspectorAndEvalArena(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane28_solve_constitutional_governor':
    case 'lane28.solve_constitutional_governor':
      return {
        ok: true,
        toolName: normalized,
        outputs: solveConstitutionalSafetyGovernor(args),
        credit: SOLE_PRODUCTION_CREDIT,
      };

    case 'lane28_run_showroom_primary_demo':
    case 'lane28.run_showroom_primary_demo':
      return runShowroomPrimaryDemo(args);

    case 'lane28_run_showroom_secondary_demo':
    case 'lane28.run_showroom_secondary_demo':
      return runShowroomSecondaryDemo(args);

    default:
      throw createCodedError('UNKNOWN_MCP_TOOL', `Unsupported Lane 28 MCP tool "${normalized}"`);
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
  toUtf8Bytes,
  fromUtf8Bytes,
  bytesToHex,
  hexToBytes,
  sha256Bytes,
  sha256Hex,
  computeRfc6962MerkleTree,
  verifyRfc6962InclusionProof,
  popcount64BigInt,
  computeSimHash64,
  validateJsonSchemaDraft2020,
  serializeGgufV3HeaderBytes,
  parseGgufV3HeaderBytes,
  auditSourceSafetyIsomorphic,
  synthesizeNineStageSoftwareArtifacts,
  solveSelfAtlasIntrospectionGraph,
  solveSoftwareInsideSoftwareFoundry,
  solveMultiAgentDagHarness,
  solveDeterministicMcpToolCompiler,
  solveRlvrDatasetDedupAndDistillation,
  solveGgufV3InspectorAndEvalArena,
  solveConstitutionalSafetyGovernor,
  runShowroomPrimaryDemo,
  runShowroomSecondaryDemo,
};
