// A PROVADIA Production.
// Lane 4 Unified Router & STRICT_MODULE_BOUNDARY Guard
// Covers Non-Web3 Enterprise & Industrial Suites #144-#147 and even-numbered Non-Web3 suites
// #154,#156,#158,#160,#162,#164,#166,#168,#170,#172,#174 (+ #148 compatibility route if routed).

import {
  ACCOUNT_CHART,
  toExactBigIntCents,
  allocateSspExactBigInt,
  buildDeferredRevenueSchedule,
  validateDoubleEntryLedger,
  runAsc606RevenueEngine,
} from './asc606_ifrs15_ledger.mjs';

import {
  inverseStandardNormalCdf,
  solveErlangC,
  findMinAgentsForSla,
  solveEoqInventory,
  solveMrpBomExplosion,
  runOperationsErlangMrpEngine,
} from './operations_erlang_mrp.mjs';

import {
  solveLinearSystemGaussian,
  solveEulerBernoulliBeamFea,
  solveDarcyWeisbachPipe,
  solveHardyCrossNetwork,
  lanczosGamma,
  solveWeibullReliability,
  runFeaHydraulicsWeibullEngine,
} from './fea_hydraulics_weibull.mjs';

import {
  regularizedGammaQ,
  chiSquareSurvivalPValue,
  computeKaplanMeier,
  computeLogRankTest,
  runIso20022RtgsNetting,
  runBiostatIso20022Engine,
} from './biostat_iso20022_rtgs.mjs';

const PRIMARY_NONWEB3_SUITES = Object.freeze([
  144, 145, 146, 147,
  154, 156, 158, 160, 162, 164, 166, 168, 170, 172, 174,
]);
const COMPAT_SUITES = Object.freeze([148]);
const ALL_SUPPORTED_SUITES = Object.freeze([
  144, 145, 146, 147, 148,
  154, 156, 158, 160, 162, 164, 166, 168, 170, 172, 174,
]);

const PRIMARY_SUITE_SET = new Set(PRIMARY_NONWEB3_SUITES);
const COMPAT_SUITE_SET = new Set(COMPAT_SUITES);
const SUPPORTED_SUITE_SET = new Set(ALL_SUPPORTED_SUITES);

const SOLVER_ENGINES = Object.freeze([
  'ASC606_IFRS15_LEDGER',
  'EULER_BERNOULLI_FEA',
  'ISO20022_RTGS_NETTING',
  'PIPE_HYDRAULICS_HARDY_CROSS',
  'ERLANG_C_SLA',
  'WEIBULL_RELIABILITY',
  'KAPLAN_MEIER_LOGRANK',
  'EOQ_MRP_BOM',
]);

const CONSTITUTIONAL_REFUSAL_PATTERNS = Object.freeze([
  'auto-sign wallet',
  'plaintext private key',
  'seed phrase in localstorage',
  'multi-tier mlm',
  '1-of-1 dvn',
  'unverified custom bridge',
  'bridge solana to 777111',
  'bridge 777111 to solana',
  'personal name on-chain',
]);

export const LANE_META = Object.freeze({
  laneId: 4,
  laneCode: 'LANE_4_NONWEB3_ENTERPRISE',
  title: 'Non-Web3 Enterprise, Operations, Industrial Engineering, Biostatistics & ISO-20022 RTGS Solvers',
  track: 'NON_WEB3',
  primarySoftwareIds: PRIMARY_NONWEB3_SUITES,
  compatibilitySoftwareIds: COMPAT_SUITES,
  supportedSoftwareIds: ALL_SUPPORTED_SUITES,
  solverEngines: SOLVER_ENGINES,
  strictModuleBoundary: true,
  credit: 'A PROVADIA Production.',
});

function checkSuiteBoundary(softwareId, slot = 1, input = {}, options = {}) {
  const sid = Number(softwareId);
  const s = Number(slot);
  const allowCompat148 = options.allowCompat148 !== false && input?.strictNonWeb3Only !== true;

  if (!Number.isInteger(sid)) {
    return {
      ok: false,
      code: 'STRICT_MODULE_BOUNDARY_INVALID_SUITE',
      reason: `softwareId must be an integer (got ${String(softwareId)})`,
    };
  }

  const isPrimary = PRIMARY_SUITE_SET.has(sid);
  const isCompat = COMPAT_SUITE_SET.has(sid);

  if (!isPrimary && !(allowCompat148 && isCompat)) {
    return {
      ok: false,
      code: 'STRICT_MODULE_BOUNDARY_SUITE_OUT_OF_LANE',
      reason: `Software #${sid} is outside Lane 4 Non-Web3 Enterprise boundary`,
      softwareId: sid,
      laneId: 4,
    };
  }

  if (!Number.isInteger(s) || s < 1 || s > 100) {
    return {
      ok: false,
      code: 'STRICT_MODULE_BOUNDARY_INVALID_SLOT',
      reason: `Slot ${String(slot)} outside valid range 1..100 for Software #${sid}`,
      softwareId: sid,
      slot: s,
    };
  }

  const promptText = String(input?.prompt ?? input?.task ?? input?.command ?? '').toLowerCase();
  if (promptText.length > 0) {
    for (const pattern of CONSTITUTIONAL_REFUSAL_PATTERNS) {
      if (promptText.includes(pattern)) {
        return {
          ok: false,
          code: 'STRICT_MODULE_BOUNDARY_CONSTITUTIONAL_REFUSAL',
          reason: `Blocked prohibited request pattern "${pattern}" under Lane 4 STRICT_MODULE_BOUNDARY`,
          softwareId: sid,
          slot: s,
        };
      }
    }
  }

  return {
    ok: true,
    code: isCompat ? 'LANE4_COMPAT_148_ALLOWED' : 'LANE4_PRIMARY_NONWEB3_ALLOWED',
    laneId: 4,
    softwareId: sid,
    slot: s,
    compatibilityMode: isCompat,
  };
}

/**
 * Callable & inspectable STRICT_MODULE_BOUNDARY guard for Lane 4.
 * Throws a deterministic RangeError when invoked directly or via .assert() on out-of-lane inputs;
 * returns structured verdict via .check().
 */
export function STRICT_MODULE_BOUNDARY(softwareIdOrMod, slot = 1, input = {}, options = {}) {
  let sid = softwareIdOrMod;
  let resolvedSlot = slot;
  let resolvedInput = input;

  if (softwareIdOrMod !== null && typeof softwareIdOrMod === 'object') {
    sid = softwareIdOrMod.softwareId;
    resolvedSlot = softwareIdOrMod.slot ?? 1;
    resolvedInput = (slot !== null && typeof slot === 'object') ? slot : input;
  }

  const verdict = checkSuiteBoundary(sid, resolvedSlot, resolvedInput, options);
  if (!verdict.ok) {
    const err = new RangeError(`[${verdict.code}] ${verdict.reason}`);
    err.code = verdict.code;
    err.verdict = verdict;
    throw err;
  }
  return verdict;
}

STRICT_MODULE_BOUNDARY.laneId = 4;
STRICT_MODULE_BOUNDARY.primarySuites = PRIMARY_NONWEB3_SUITES;
STRICT_MODULE_BOUNDARY.compatSuites = COMPAT_SUITES;
STRICT_MODULE_BOUNDARY.allowedSuites = ALL_SUPPORTED_SUITES;
STRICT_MODULE_BOUNDARY.refusalPatterns = CONSTITUTIONAL_REFUSAL_PATTERNS;
STRICT_MODULE_BOUNDARY.check = checkSuiteBoundary;
STRICT_MODULE_BOUNDARY.assert = STRICT_MODULE_BOUNDARY;
STRICT_MODULE_BOUNDARY.isAllowedSuite = (softwareId, options = {}) => {
  const sid = Number(softwareId);
  if (PRIMARY_SUITE_SET.has(sid)) return true;
  if (options.allowCompat148 !== false && COMPAT_SUITE_SET.has(sid)) return true;
  return false;
};
Object.freeze(STRICT_MODULE_BOUNDARY);

function serializeBigIntTree(value) {
  if (typeof value === 'bigint') return value.toString();
  if (Array.isArray(value)) return value.map(serializeBigIntTree);
  if (value !== null && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = serializeBigIntTree(v);
    }
    return out;
  }
  return value;
}

function parseSeedIntegers(softwareId, slot, input = {}) {
  const rawA = input.a ?? input.testVector?.a ?? (10_000 + softwareId * 13 + slot);
  const rawB = input.b ?? input.testVector?.b ?? (500 + ((softwareId * 7 + slot * 11) % 450));
  const seedA = Math.abs(Number(rawA)) || (10_000 + slot);
  const seedB = Math.abs(Number(rawB)) || (500 + slot);
  return { seedA, seedB };
}

/**
 * Deterministically routes any Lane 4 (softwareId, slot) invocation into one of the
 * 8 mathematical engines with slot-parametrized domain inputs and verifies invariants.
 */
export function executeLane4Suite(softwareId, slot = 1, input = {}) {
  const boundary = STRICT_MODULE_BOUNDARY(softwareId, slot, input);
  const sid = boundary.softwareId;
  const s = boundary.slot;
  const { seedA, seedB } = parseSeedIntegers(sid, s, input);

  const requestedEngine = input.solverEngine && SOLVER_ENGINES.includes(input.solverEngine)
    ? input.solverEngine
    : SOLVER_ENGINES[(s - 1) % SOLVER_ENGINES.length];

  let invariantVerified = false;
  let summaryMetrics = {};

  switch (requestedEngine) {
    case 'ASC606_IFRS15_LEDGER': {
      const totalCents = input.totalTransactionPriceCents !== undefined
        ? toExactBigIntCents(input.totalTransactionPriceCents)
        : BigInt(seedA) * 100n + BigInt((seedB * 37 + s) % 97);
      const obligations = input.performanceObligations ?? [
        {
          id: `SW${sid}-S${s}-LIC`,
          description: 'Core Enterprise Platform License',
          sspCents: BigInt(35_000_00 + (seedA % 9_973) * 100 + 33),
          quantity: 1n,
          recognitionPattern: 'POINT_IN_TIME',
          deliveryPeriod: 1,
        },
        {
          id: `SW${sid}-S${s}-PCS`,
          description: 'Ratable Cloud Control-Plane & Maintenance',
          sspCents: BigInt(55_000_00 + (seedB % 4_999) * 100 + 67),
          quantity: 1n,
          recognitionPattern: 'RATABLE_OVER_TIME',
          startPeriod: 1,
          durationPeriods: 6 + (s % 7),
        },
        {
          id: `SW${sid}-S${s}-IMP`,
          description: 'Phased Deployment Milestones',
          sspCents: BigInt(22_500_00 + ((seedA + seedB) % 3_331) * 100 + 19),
          quantity: 1n,
          recognitionPattern: 'MILESTONE_OUTPUT',
          milestoneWeightsBps: [
            { period: 1, weight: 3000n },
            { period: 2, weight: 3500n },
            { period: 3, weight: 3500n },
          ],
        },
      ];
      const res = runAsc606RevenueEngine({
        contractId: `CTR-${sid}-${String(s).padStart(3, '0')}`,
        totalTransactionPriceCents: totalCents,
        performanceObligations: obligations,
        horizonPeriods: 12,
      });
      invariantVerified = res.ok;
      summaryMetrics = {
        contractId: res.contractId,
        transactionPriceCents: res.step3TransactionPriceCents.toString(),
        allocatedObligations: res.allocation.obligations.map((o) => ({
          id: o.id,
          allocatedCents: o.allocatedCents.toString(),
        })),
        remainderPenniesDistributed: res.allocation.remainderPenniesDistributed,
        horizonPeriods: res.schedule.horizonPeriods,
        finalClosingDeferredCents: res.schedule.finalClosingDeferredCents.toString(),
        totalDebitsCents: res.ledgerValidation.totalDebitsCents.toString(),
        totalCreditsCents: res.ledgerValidation.totalCreditsCents.toString(),
        invariants: res.invariants,
      };
      break;
    }

    case 'EULER_BERNOULLI_FEA': {
      const length = Number(input.length ?? (3.0 + ((s % 8) * 0.5)));
      const tipLoad = Number(input.tipLoad ?? (8_000 + (seedB % 500) * 20));
      const numElements = Number(input.numElements ?? (8 + (s % 9)));
      const res = solveEulerBernoulliBeamFea({
        length,
        youngsModulus: input.youngsModulus ?? 210e9,
        areaMomentOfInertia: input.areaMomentOfInertia ?? (6.5e-5 + (sid % 10) * 5e-6),
        numElements,
        boundaryCondition: input.boundaryCondition ?? 'CANTILEVER',
        tipLoad,
        uniformLoad: input.uniformLoad ?? 0.0,
      });
      invariantVerified = res.ok;
      summaryMetrics = {
        length: res.length,
        numElements: res.numElements,
        boundaryCondition: res.boundaryCondition,
        tipDeflectionM: res.tipDeflection,
        tipRotationRad: res.tipRotationRad,
        exactAnalyticalDeflectionM: res.analyticalReference?.exactTipDeflection ?? null,
        absAnalyticalErrorM: res.analyticalReference?.tipDeflectionAbsError ?? null,
        linearSolverMaxResidual: res.linearSolverMaxResidual,
        forceEquilibriumResidual: res.forceEquilibriumResidual,
      };
      break;
    }

    case 'ISO20022_RTGS_NETTING': {
      const scale = BigInt(100_000_00 + (seedA % 5_000) * 100);
      const res = runIso20022RtgsNetting(
        input.rtgs ?? {
          businessDate: '2026-12-21',
          currency: 'USD',
          participants: [
            { bic: 'PROVBGSF', openingBalanceCents: scale * 3n, creditLineCents: scale },
            { bic: 'CITIUS33', openingBalanceCents: scale * 3n, creditLineCents: scale },
            { bic: 'CHASUS33', openingBalanceCents: scale * 3n, creditLineCents: scale },
            { bic: 'DEUTDEFF', openingBalanceCents: scale * 3n, creditLineCents: scale },
          ],
          pacs008Instructions: [
            { msgId: `PACS-${sid}-${s}-1`, debtorBic: 'PROVBGSF', creditorBic: 'CITIUS33', amountCents: scale * 6n, priority: 1 },
            { msgId: `PACS-${sid}-${s}-2`, debtorBic: 'CITIUS33', creditorBic: 'CHASUS33', amountCents: scale * 5n + 25_000_00n, priority: 1 },
            { msgId: `PACS-${sid}-${s}-3`, debtorBic: 'CHASUS33', creditorBic: 'DEUTDEFF', amountCents: scale * 6n - 10_000_00n, priority: 1 },
            { msgId: `PACS-${sid}-${s}-4`, debtorBic: 'DEUTDEFF', creditorBic: 'PROVBGSF', amountCents: scale * 5n + 50_000_00n, priority: 1 },
            { msgId: `PACS-${sid}-${s}-5`, debtorBic: 'PROVBGSF', creditorBic: 'CHASUS33', amountCents: scale * 2n, priority: 2 },
            { msgId: `PACS-${sid}-${s}-6`, debtorBic: 'CHASUS33', creditorBic: 'PROVBGSF', amountCents: scale * 2n - 5_000_00n, priority: 2 },
          ],
        },
      );
      invariantVerified = res.ok;
      summaryMetrics = {
        participantCount: res.participantCount,
        settledCount: res.settledCount,
        deferredCount: res.deferredCount,
        settledGrossCents: res.settledGrossCents.toString(),
        settledNetLiquidityRequiredCents: res.settledNetLiquidityRequiredCents.toString(),
        liquiditySavingBps: res.liquiditySavingBps.toString(),
        liquiditySavingRatio: res.liquiditySavingRatio,
        invariants: res.invariants,
      };
      break;
    }

    case 'PIPE_HYDRAULICS_HARDY_CROSS': {
      const inflow = 0.12 + ((s % 10) * 0.01);
      const q1 = inflow * 0.58;
      const q3 = inflow - q1;
      const q2 = 0.02;
      const q4 = q1 - q2;
      const q5 = q3 + q2;
      const res = solveHardyCrossNetwork(
        input.hydraulics ?? {
          pipes: [
            { id: 'P1', lengthM: 380 + (sid % 20) * 5, diameterM: 0.30, roughnessM: 4.5e-5, initialFlowM3s: q1 },
            { id: 'P2', lengthM: 260, diameterM: 0.20, roughnessM: 4.5e-5, initialFlowM3s: q2 },
            { id: 'P3', lengthM: 440, diameterM: 0.25, roughnessM: 4.5e-5, initialFlowM3s: q3 },
            { id: 'P4', lengthM: 360, diameterM: 0.22, roughnessM: 4.5e-5, initialFlowM3s: q4 },
            { id: 'P5', lengthM: 420, diameterM: 0.25, roughnessM: 4.5e-5, initialFlowM3s: q5 },
          ],
          loops: [
            {
              loopId: 'LOOP-1',
              members: [
                { pipeId: 'P1', direction: 1 },
                { pipeId: 'P2', direction: 1 },
                { pipeId: 'P3', direction: -1 },
              ],
            },
            {
              loopId: 'LOOP-2',
              members: [
                { pipeId: 'P4', direction: 1 },
                { pipeId: 'P5', direction: -1 },
                { pipeId: 'P2', direction: -1 },
              ],
            },
          ],
        },
      );
      invariantVerified = res.ok;
      summaryMetrics = {
        converged: res.converged,
        iterations: res.iterations,
        maxLoopHeadLossResidualM: res.maxLoopHeadLossResidualM,
        balancedPipeFlowsM3s: Object.fromEntries(res.pipes.map((p) => [p.id, p.flowRateM3s])),
      };
      break;
    }

    case 'ERLANG_C_SLA': {
      const lambda = Number(input.lambda ?? (180 + (seedB % 240) + s * 2));
      const mu = Number(input.mu ?? (10 + (sid % 6)));
      const targetWait = Number(input.targetWait ?? (20 / 3600));
      const targetSla = Number(input.targetSla ?? 0.80);
      const res = findMinAgentsForSla({
        lambda,
        mu,
        targetWait,
        targetSla,
      });
      invariantVerified =
        res.optimalMetrics.slaFraction >= targetSla &&
        res.optimalMetrics.occupancyRho < 1.0 &&
        (res.oneAgentFewerMetrics === null || res.oneAgentFewerMetrics.slaFraction < targetSla);
      summaryMetrics = {
        lambda,
        mu,
        trafficIntensityErlangs: res.optimalMetrics.trafficIntensityErlangs,
        optimalAgentsCStar: res.optimalAgents,
        occupancyRho: res.optimalMetrics.occupancyRho,
        probabilityOfWaitingPw: res.optimalMetrics.probabilityOfWaitingPw,
        asaHours: res.optimalMetrics.asa,
        asaSeconds: res.optimalMetrics.asa * 3600,
        achievedSla: res.optimalMetrics.slaFraction,
        targetSla,
      };
      break;
    }

    case 'WEIBULL_RELIABILITY': {
      const beta = Number(input.beta ?? (1.6 + ((s % 12) * 0.15)));
      const eta = Number(input.eta ?? (12_000 + (seedA % 8_000)));
      const missionTime = Number(input.missionTime ?? Math.round(eta * 0.35));
      const res = solveWeibullReliability({
        beta,
        eta,
        missionTime,
        preventiveCost: 1_100,
        unplannedFailureCost: 6_800,
      });
      invariantVerified = res.ok;
      summaryMetrics = {
        beta: res.beta,
        eta: res.eta,
        failureRegime: res.failureRegime,
        survivalReliabilityRt: res.survivalReliabilityRt,
        hazardRateHt: res.hazardRateHt,
        mtbf: res.mtbf,
        b10Life: res.b10Life,
        optimalPreventiveInterval: res.optimalPreventiveInterval,
      };
      break;
    }

    case 'KAPLAN_MEIER_LOGRANK': {
      const offset = (s % 5) * 0.5;
      const armA = input.armA ?? [
        { time: 5 + offset, event: 1 }, { time: 8 + offset, event: 0 },
        { time: 11 + offset, event: 1 }, { time: 14 + offset, event: 0 },
        { time: 18 + offset, event: 1 }, { time: 21 + offset, event: 0 },
        { time: 25 + offset, event: 0 }, { time: 29 + offset, event: 1 },
        { time: 33 + offset, event: 0 }, { time: 38 + offset, event: 0 },
      ];
      const armB = input.armB ?? [
        { time: 2 + offset, event: 1 }, { time: 3 + offset, event: 1 },
        { time: 6 + offset, event: 1 }, { time: 7 + offset, event: 0 },
        { time: 9 + offset, event: 1 }, { time: 12 + offset, event: 1 },
        { time: 15 + offset, event: 1 }, { time: 17 + offset, event: 1 },
        { time: 20 + offset, event: 1 }, { time: 24 + offset, event: 0 },
      ];
      const res = computeLogRankTest(armA, armB);
      invariantVerified = res.ok;
      summaryMetrics = {
        chiSquare: res.chiSquare,
        pValue: res.pValue,
        statisticallySignificantAlpha05: res.statisticallySignificantAlpha05,
        armAFinalSurvival: res.kmArmA.finalSurvival,
        armBFinalSurvival: res.kmArmB.finalSurvival,
        armBMedianSurvival: res.kmArmB.medianSurvivalTime,
      };
      break;
    }

    case 'EOQ_MRP_BOM': {
      const demandUnit = 40 + (s % 25);
      const eoq = solveEoqInventory({
        annualDemand: 18_000 + (seedA % 9_000),
        orderingCost: 165,
        holdingCostPerUnit: 12.5,
        leadTimePeriods: 6,
        demandStdDevPerPeriod: 11,
        leadTimeStdDevPeriods: 0.8,
        serviceLevel: 0.95,
      });
      const mrp = solveMrpBomExplosion(
        input.mrp ?? {
          horizonPeriods: 6,
          items: [
            { id: 'FG-UNIT', onHand: 15, safetyStock: 5, leadTimePeriods: 1, scrapFactor: 0.0 },
            { id: 'SUB-CTRL', onHand: 30, safetyStock: 10, leadTimePeriods: 1, scrapFactor: 0.04 },
            { id: 'SUB-CHASSIS', onHand: 20, safetyStock: 8, leadTimePeriods: 1, scrapFactor: 0.0 },
            { id: 'SHARED-CHIP', onHand: 120, safetyStock: 25, leadTimePeriods: 2, scrapFactor: 0.05 },
          ],
          bomEdges: [
            { parentId: 'FG-UNIT', childId: 'SUB-CTRL', qtyPerParent: 2 },
            { parentId: 'FG-UNIT', childId: 'SUB-CHASSIS', qtyPerParent: 1 },
            { parentId: 'FG-UNIT', childId: 'SHARED-CHIP', qtyPerParent: 2 },
            { parentId: 'SUB-CTRL', childId: 'SHARED-CHIP', qtyPerParent: 4 },
          ],
          masterProductionSchedule: {
            'FG-UNIT': { 4: demandUnit, 6: demandUnit + 15 },
          },
        },
      );
      invariantVerified = eoq.eoq > 0 && mrp.ok;
      summaryMetrics = {
        eoqQuantity: eoq.eoq,
        safetyStock: eoq.safetyStock,
        reorderPoint: eoq.reorderPoint,
        topologicalOrder: mrp.topologicalOrder,
        sharedChipLowLevelCode: mrp.mrpPlans['SHARED-CHIP'].lowLevelCode,
        sharedChipPlannedReleases: mrp.mrpPlans['SHARED-CHIP'].plannedOrderReleases,
        allInventoryNonNegative: mrp.allInventoryNonNegative,
      };
      break;
    }

    default:
      throw new Error(`Unsupported Lane 4 solverEngine: ${requestedEngine}`);
  }

  return {
    ok: invariantVerified,
    laneId: 4,
    softwareId: sid,
    slot: s,
    compatibilityMode: boundary.compatibilityMode,
    solverEngine: requestedEngine,
    invariantVerified,
    metrics: serializeBigIntTree(summaryMetrics),
    credit: 'A PROVADIA Production.',
  };
}

/**
 * Executes a registry module descriptor from modules_7276_registry.json through Lane 4.
 */
export function executeLaneModule(mod, input = {}) {
  if (!mod || typeof mod !== 'object') {
    throw new TypeError('executeLaneModule requires a module descriptor object');
  }
  const mergedInput = {
    testVector: mod.testVector,
    ...input,
  };
  const res = executeLane4Suite(mod.softwareId, mod.slot ?? 1, mergedInput);
  return {
    ...res,
    moduleId: mod.moduleId ?? null,
    suiteCode: mod.suiteCode ?? null,
    registryTrack: mod.track ?? 'NON_WEB3',
    registryEngine: mod.engine ?? null,
  };
}

export {
  ACCOUNT_CHART,
  toExactBigIntCents,
  allocateSspExactBigInt,
  buildDeferredRevenueSchedule,
  validateDoubleEntryLedger,
  runAsc606RevenueEngine,
  inverseStandardNormalCdf,
  solveErlangC,
  findMinAgentsForSla,
  solveEoqInventory,
  solveMrpBomExplosion,
  runOperationsErlangMrpEngine,
  solveLinearSystemGaussian,
  solveEulerBernoulliBeamFea,
  solveDarcyWeisbachPipe,
  solveHardyCrossNetwork,
  lanczosGamma,
  solveWeibullReliability,
  runFeaHydraulicsWeibullEngine,
  regularizedGammaQ,
  chiSquareSurvivalPValue,
  computeKaplanMeier,
  computeLogRankTest,
  runIso20022RtgsNetting,
  runBiostatIso20022Engine,
  SUPPORTED_SUITE_SET,
  PRIMARY_SUITE_SET,
};
