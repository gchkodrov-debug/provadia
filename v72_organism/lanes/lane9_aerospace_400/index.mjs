// PROVADIA v72.0.0 — Section 12 Canonical Entry Point (`lane9_aerospace_400`)
// Suites #222-#225 (`SUITE-AERO-400`, 400 Deterministic Node 22 ESM Modules, `MOD-7277..MOD-7676`)
// Enforces STRICT_MODULE_BOUNDARY, FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL', SIGN_ALLOWED = false,
// CUSTOM_BRIDGE_FROZEN = true, exact BigInt pricing, and anonymous Citizen Passport.
// Sole Credit: "A PROVADIA Production."

import {
  FOUNDER_LIVE_CHECKOUT_GATE,
  SIGN_ALLOWED,
  CUSTOM_BRIDGE_FROZEN,
  STRICT_MODULE_BOUNDARY,
  SOLE_PRODUCTION_CREDIT,
  PUBLIC_IDENTITY_BADGE,
  RECURRING_CLOUD_BURN,
  AI_SURFER_7_STAGES,
  LANE_META,
  SUITES_REGISTRY,
  MEGA_BUNDLE,
  SUPPORTED_CHECKOUT_RAILS,
  formatUsdFromBigIntCents,
  resolveSuiteOrBundleTarget,
  quoteSuiteCheckout,
} from './suites_and_pricing.mjs';

import {
  ENGINE_FAMILIES,
  solveTsiolkovskyRocketStage,
  solveIsaStandardAtmosphere,
  solveAerodynamicLiftDragReynolds,
  solveHohmannOrbitalTransfer,
  solveWingSparEulerBernoulli,
  solveAvionicsDo178cCfsSchedule,
  runAerospaceEngineByFamily,
} from './physics_avionics_solvers.mjs';

import {
  MODULES_REGISTRY,
  resolveAerospaceModule,
  getModulesForSuite,
} from './modules_400_registry.mjs';

/**
 * Execute any of the 400 deterministic Aerospace modules ('AE1-01'..'AE4-100' or 'MOD-7277'..'MOD-7676' or descriptor).
 * Enforces STRICT_MODULE_BOUNDARY when callerSuiteId is supplied.
 */
export function executeLaneModule(modOrId, input = {}, callerSuiteId = undefined) {
  if (input && typeof input === 'object') {
    if (input.signAllowed === true || input.customBridgeFrozen === false || input.bypassBoundary === true) {
      const err = new Error('STRICT_MODULE_BOUNDARY_VIOLATION: Constitutional governance lock override refused');
      err.code = 'STRICT_MODULE_BOUNDARY_VIOLATION';
      throw err;
    }
  }

  // If an arbitrary out-of-lane module descriptor object is passed directly, enforce boundary refusal immediately
  if (modOrId && typeof modOrId === 'object' && modOrId.softwareId !== undefined) {
    const rawSwId = Number(modOrId.softwareId);
    if (!Number.isInteger(rawSwId) || rawSwId < 222 || rawSwId > 225) {
      const err = new Error(
        `STRICT_MODULE_BOUNDARY_VIOLATION: softwareId=${String(modOrId.softwareId)} is outside Lane 9 Aerospace range [222..225]`
      );
      err.code = 'STRICT_MODULE_BOUNDARY_VIOLATION';
      throw err;
    }
  }

  const mod = resolveAerospaceModule(modOrId);
  if (!mod) {
    const err = new Error(`UNKNOWN_LANE9_AEROSPACE_MODULE: ${typeof modOrId === 'string' ? modOrId : JSON.stringify(modOrId)}`);
    err.code = 'UNKNOWN_LANE9_AEROSPACE_MODULE';
    throw err;
  }

  if (callerSuiteId !== undefined && callerSuiteId !== null && Number(callerSuiteId) !== mod.softwareId) {
    const err = new Error(
      `STRICT_MODULE_BOUNDARY_VIOLATION: callerSuiteId=${String(callerSuiteId)} is forbidden from invoking ${mod.moduleId} (${mod.sequentialModuleId}) owned by softwareId=${mod.softwareId} (${mod.suiteCode})`
    );
    err.code = 'STRICT_MODULE_BOUNDARY_VIOLATION';
    throw err;
  }

  const mergedInput = {
    ...mod.defaultInput,
    ...(input || {}),
  };

  const outputs = runAerospaceEngineByFamily(mod.engineFamily, mergedInput);
  const ok = Boolean(outputs && outputs.ok === true && outputs.invariantVerified === true);

  return {
    ok,
    status: ok ? 'PASS' : 'FAIL',
    laneId: 9,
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
    invariantVerified: Boolean(outputs && outputs.invariantVerified === true),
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
 * Execute an entire Aerospace Suite (#222, #223, #224, or #225) or a targeted slot within that suite.
 */
export function executeSuite(softwareId, payload = {}) {
  let suite = null;
  if (typeof softwareId === 'string' && Number.isNaN(Number(softwareId))) {
    const codeUpper = softwareId.trim().toUpperCase();
    suite = SUITES_REGISTRY.find(
      (s) => s.code.toUpperCase() === codeUpper || s.modulePrefix.toUpperCase() === codeUpper
    ) ?? null;
  } else {
    const swNum = Number(softwareId);
    suite = SUITES_REGISTRY.find((s) => s.softwareId === swNum) ?? null;
  }

  if (!suite) {
    const err = new Error(
      `STRICT_MODULE_BOUNDARY_VIOLATION: Suite ${String(softwareId)} is outside Lane 9 Aerospace suites [222, 223, 224, 225]`
    );
    err.code = 'STRICT_MODULE_BOUNDARY_VIOLATION';
    throw err;
  }

  if (payload && (payload.moduleId !== undefined || payload.slot !== undefined)) {
    const suiteMods = getModulesForSuite(suite.softwareId);
    const target = payload.moduleId !== undefined
      ? payload.moduleId
      : suiteMods[Math.max(1, Math.min(100, Number(payload.slot))) - 1];
    const moduleResult = executeLaneModule(target, payload.input ?? payload, suite.softwareId);
    return {
      ok: moduleResult.ok,
      status: moduleResult.status,
      laneId: 9,
      softwareId: suite.softwareId,
      suiteCode: suite.code,
      title: suite.title,
      valuationBand: suite.valuationBand,
      track: suite.track,
      regime: suite.regime,
      mode: 'SINGLE_MODULE',
      moduleResult,
      governance: {
        checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
        signAllowed: SIGN_ALLOWED,
        customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
      },
      credit: SOLE_PRODUCTION_CREDIT,
    };
  }

  const suiteMods = getModulesForSuite(suite.softwareId);
  const engineCounts = {};
  let passedCount = 0;
  const sampleResults = [];

  for (const mod of suiteMods) {
    const res = executeLaneModule(mod, payload.input ?? {}, suite.softwareId);
    if (res.ok && res.invariantVerified) passedCount += 1;
    engineCounts[mod.engineFamily] = (engineCounts[mod.engineFamily] ?? 0) + 1;
    if (sampleResults.length < 6 && !sampleResults.some((r) => r.engineFamily === mod.engineFamily)) {
      sampleResults.push({
        moduleId: res.moduleId,
        sequentialModuleId: res.sequentialModuleId,
        engineFamily: res.engineFamily,
        invariantVerified: res.invariantVerified,
      });
    }
  }

  const allPassed = passedCount === suiteMods.length && suiteMods.length === 100;
  return {
    ok: allPassed,
    status: allPassed ? 'PASS' : 'FAIL',
    laneId: 9,
    softwareId: suite.softwareId,
    suiteCode: suite.code,
    title: suite.title,
    valuationBand: suite.valuationBand,
    track: suite.track,
    regime: suite.regime,
    moduleCount: suiteMods.length,
    passedCount,
    engineDistribution: engineCounts,
    sampleResults,
    rehearsalQuote: quoteSuiteCheckout({
      targetCodeOrSoftwareId: suite.softwareId,
      rail: payload.rail ?? 'STRIPE_PAYPAL_USD',
    }),
    governance: {
      checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
      signAllowed: SIGN_ALLOWED,
      customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
    },
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

const MCP_TOOLS_CATALOG = Object.freeze([
  Object.freeze({
    name: 'aero400.list_suites',
    description: 'List Section 12 Aerospace Suites #222-#225 and SUITE-AERO-400 MEGA Bundle metadata & exact BigInt pricing.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, required: [] }),
  }),
  Object.freeze({
    name: 'aero400.list_modules',
    description: 'Search or filter the 400 deterministic aerospace modules (AE1-01..AE4-100 / MOD-7277..MOD-7676).',
    inputSchema: Object.freeze({
      type: 'object',
      properties: {
        softwareId: { type: 'integer', description: 'Optional suite filter (222..225)' },
        engineFamily: { type: 'string', description: 'Optional solver engine family filter' },
        query: { type: 'string', description: 'Optional substring filter over ID, title, or standardRef' },
        limit: { type: 'integer', description: 'Optional max results (default 400)' },
      },
      required: [],
    }),
  }),
  Object.freeze({
    name: 'aero400.execute_module',
    description: 'Execute one of the 400 deterministic aerospace modules under STRICT_MODULE_BOUNDARY.',
    inputSchema: Object.freeze({
      type: 'object',
      properties: {
        moduleId: { type: 'string', description: 'AE1-01..AE4-100 or MOD-7277..MOD-7676' },
        input: { type: 'object', description: 'Optional physical parameter overrides' },
        callerSuiteId: { type: 'integer', description: 'Optional caller suite ID for boundary check' },
      },
      required: ['moduleId'],
    }),
  }),
  Object.freeze({
    name: 'aero400.execute_suite',
    description: 'Execute all 100 deterministic modules (or a targeted slot) of Aerospace Suite #222-#225.',
    inputSchema: Object.freeze({
      type: 'object',
      properties: {
        softwareId: { type: 'integer', description: '222, 223, 224, or 225' },
        payload: { type: 'object' },
      },
      required: ['softwareId'],
    }),
  }),
  Object.freeze({
    name: 'aero400.quote_checkout',
    description: 'Compute exact BigInt 4-rail REHEARSAL checkout quote with Dual-Realm Air-Gap enforcement.',
    inputSchema: Object.freeze({
      type: 'object',
      properties: {
        targetCodeOrSoftwareId: { type: 'string', description: '222..225, suite code, or SUITE-AERO-400' },
        rail: { type: 'string', enum: SUPPORTED_CHECKOUT_RAILS },
        sourceRealm: { type: 'string' },
        targetRealm: { type: 'string' },
      },
      required: ['targetCodeOrSoftwareId'],
    }),
  }),
  Object.freeze({
    name: 'aero400.solve_tsiolkovsky',
    description: 'Solve single or multi-stage Tsiolkovsky rocket delta-V, mass ratio, TWR & impulse conservation.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, required: [] }),
  }),
  Object.freeze({
    name: 'aero400.solve_isa_atmosphere',
    description: 'Solve ICAO/ISA Standard Atmosphere (0-32+ km) temperature, pressure, density, sound speed & Sutherland viscosity.',
    inputSchema: Object.freeze({ type: 'object', properties: { altitudeM: { type: 'number' } }, required: [] }),
  }),
  Object.freeze({
    name: 'aero400.solve_aerodynamics',
    description: 'Solve compressible Mach, Reynolds, Prandtl-Glauert / Ackeret Lift, Drag & L/D aerodynamic polar.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, required: [] }),
  }),
  Object.freeze({
    name: 'aero400.solve_hohmann_transfer',
    description: 'Solve Earth or Cislunar circular-to-circular Hohmann orbital transfer delta-V, transfer time & Vis-Viva energy.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, required: [] }),
  }),
  Object.freeze({
    name: 'aero400.solve_wing_spar',
    description: 'Solve Euler-Bernoulli cantilever/tapered wing spar shear, bending moment, stress, deflection & Factor of Safety.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, required: [] }),
  }),
  Object.freeze({
    name: 'aero400.solve_avionics_do178c_cfs',
    description: 'Verify DO-178C DAL-A..D, DO-254, ARP4754A TMR & NASA cFS Rate-Monotonic / EDF WCET schedulability.',
    inputSchema: Object.freeze({ type: 'object', properties: {}, required: [] }),
  }),
]);

export function listMcpTools() {
  return MCP_TOOLS_CATALOG;
}

export function callMcpTool(toolName, args = {}) {
  const name = String(toolName ?? '').trim();
  switch (name) {
    case 'aero400.list_suites':
      return {
        ok: true,
        toolName: name,
        laneMeta: LANE_META,
        suites: SUITES_REGISTRY,
        megaBundle: MEGA_BUNDLE,
        credit: SOLE_PRODUCTION_CREDIT,
      };
    case 'aero400.list_modules': {
      let list = MODULES_REGISTRY;
      if (args.softwareId !== undefined) {
        list = list.filter((m) => m.softwareId === Number(args.softwareId));
      }
      if (args.engineFamily) {
        const ef = String(args.engineFamily).toUpperCase();
        list = list.filter((m) => m.engineFamily === ef);
      }
      if (args.query) {
        const q = String(args.query).toLowerCase();
        list = list.filter(
          (m) =>
            m.moduleId.toLowerCase().includes(q) ||
            m.sequentialModuleId.toLowerCase().includes(q) ||
            m.title.toLowerCase().includes(q) ||
            m.standardRef.toLowerCase().includes(q)
        );
      }
      const limit = args.limit !== undefined ? Math.max(1, Number(args.limit)) : 400;
      const sliced = list.slice(0, limit);
      return {
        ok: true,
        toolName: name,
        totalMatched: list.length,
        returnedCount: sliced.length,
        modules: sliced,
        credit: SOLE_PRODUCTION_CREDIT,
      };
    }
    case 'aero400.execute_module':
      return executeLaneModule(args.moduleId, args.input ?? {}, args.callerSuiteId);
    case 'aero400.execute_suite':
      return executeSuite(args.softwareId, args.payload ?? {});
    case 'aero400.quote_checkout':
      return quoteSuiteCheckout(args);
    case 'aero400.solve_tsiolkovsky':
      return solveTsiolkovskyRocketStage(args);
    case 'aero400.solve_isa_atmosphere':
      return solveIsaStandardAtmosphere(args);
    case 'aero400.solve_aerodynamics':
      return solveAerodynamicLiftDragReynolds(args);
    case 'aero400.solve_hohmann_transfer':
      return solveHohmannOrbitalTransfer(args);
    case 'aero400.solve_wing_spar':
      return solveWingSparEulerBernoulli(args);
    case 'aero400.solve_avionics_do178c_cfs':
      return solveAvionicsDo178cCfsSchedule(args);
    default: {
      // Convenience support if caller passes a direct module ID ('AE1-01' or 'MOD-7277')
      const maybeMod = resolveAerospaceModule(name);
      if (maybeMod) {
        return executeLaneModule(maybeMod, args.input ?? args, args.callerSuiteId);
      }
      const err = new Error(`UNKNOWN_LANE9_MCP_TOOL: ${name}`);
      err.code = 'UNKNOWN_LANE9_MCP_TOOL';
      throw err;
    }
  }
}

export {
  FOUNDER_LIVE_CHECKOUT_GATE,
  SIGN_ALLOWED,
  CUSTOM_BRIDGE_FROZEN,
  STRICT_MODULE_BOUNDARY,
  SOLE_PRODUCTION_CREDIT,
  PUBLIC_IDENTITY_BADGE,
  RECURRING_CLOUD_BURN,
  AI_SURFER_7_STAGES,
  LANE_META,
  SUITES_REGISTRY,
  MEGA_BUNDLE,
  SUPPORTED_CHECKOUT_RAILS,
  ENGINE_FAMILIES,
  MODULES_REGISTRY,
  formatUsdFromBigIntCents,
  resolveSuiteOrBundleTarget,
  resolveAerospaceModule,
  getModulesForSuite,
  quoteSuiteCheckout,
  solveTsiolkovskyRocketStage,
  solveIsaStandardAtmosphere,
  solveAerodynamicLiftDragReynolds,
  solveHohmannOrbitalTransfer,
  solveWingSparEulerBernoulli,
  solveAvionicsDo178cCfsSchedule,
  runAerospaceEngineByFamily,
};
