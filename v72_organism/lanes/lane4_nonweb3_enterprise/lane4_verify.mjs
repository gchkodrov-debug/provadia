// A PROVADIA Production.
// Lane 4 Deep Analytical Verification & Full Registry Execution Harness (Read-Only Registry)

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  LANE_META,
  STRICT_MODULE_BOUNDARY,
  executeLane4Suite,
  executeLaneModule,
  allocateSspExactBigInt,
  runAsc606RevenueEngine,
  solveErlangC,
  findMinAgentsForSla,
  solveEoqInventory,
  solveMrpBomExplosion,
  solveEulerBernoulliBeamFea,
  solveDarcyWeisbachPipe,
  solveHardyCrossNetwork,
  lanczosGamma,
  solveWeibullReliability,
  computeKaplanMeier,
  computeLogRankTest,
  runIso20022RtgsNetting,
} from './index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REGISTRY_PATH = '/root/provadia-forge/v72_organism/modules/modules_7276_registry.json';

function runAnalyticalUnitTests() {
  const results = {};

  // 1. ASC-606 / IFRS-15 Exact Penny Allocation, Multi-Period Amortization & Double-Entry GL
  {
    const primeTotalCents = 12_345_679n; // $123,456.79
    const asc = runAsc606RevenueEngine({
      contractId: 'ASC606-UNIT-PRIME',
      totalTransactionPriceCents: primeTotalCents,
      performanceObligations: [
        { id: 'PO-1', sspCents: 3_333_331n, quantity: 1n, recognitionPattern: 'POINT_IN_TIME', deliveryPeriod: 1 },
        { id: 'PO-2', sspCents: 5_777_779n, quantity: 1n, recognitionPattern: 'RATABLE_OVER_TIME', startPeriod: 1, durationPeriods: 11 },
        { id: 'PO-3', sspCents: 4_111_117n, quantity: 1n, recognitionPattern: 'RATABLE_OVER_TIME', startPeriod: 2, durationPeriods: 7 },
        {
          id: 'PO-4',
          sspCents: 2_999_993n,
          quantity: 1n,
          recognitionPattern: 'MILESTONE_OUTPUT',
          milestoneWeightsBps: [
            { period: 1, weight: 3333n },
            { period: 4, weight: 3333n },
            { period: 9, weight: 3334n },
          ],
        },
      ],
      horizonPeriods: 12,
    });

    const allocSum = asc.allocation.obligations.reduce((s, o) => s + o.allocatedCents, 0n);
    assert.equal(allocSum, primeTotalCents, 'ASC-606 allocated pennies must sum identically to transaction price');
    assert.equal(asc.schedule.totalRecognizedCents, primeTotalCents, 'ASC-606 recognized revenue must equal transaction price');
    assert.equal(asc.schedule.finalClosingDeferredCents, 0n, 'ASC-606 closing deferred revenue must reconcile to 0n');
    assert.equal(
      asc.ledgerValidation.totalDebitsCents,
      asc.ledgerValidation.totalCreditsCents,
      'Double-entry general ledger Debits must equal Credits identically',
    );
    assert.equal(asc.ok, true);

    results.asc606Ifrs15Ledger = {
      status: 'PASS',
      transactionPriceCents: primeTotalCents.toString(),
      allocatedSumCents: allocSum.toString(),
      remainderPenniesDistributed: asc.allocation.remainderPenniesDistributed,
      totalDebitsCents: asc.ledgerValidation.totalDebitsCents.toString(),
      totalCreditsCents: asc.ledgerValidation.totalCreditsCents.toString(),
    };
  }

  // 2. Erlang-C Exact Small-c Identities, Large-c Factorial Overflow Immunity & SLA Optimization
  {
    // Exact M/M/1 check: c = 1 => P_W === rho = A
    const mm1 = solveErlangC({ lambda: 7.5, mu: 10.0, agents: 1, targetWait: 0.05 });
    assert.ok(Math.abs(mm1.probabilityOfWaitingPw - 0.75) < 1e-14, 'M/M/1 Erlang-C Pw must equal rho');

    // Exact M/M/2 check: c = 2 => P_W === A^2 / (2 + A)
    const A2 = 1.4;
    const mm2 = solveErlangC({ lambda: 14.0, mu: 10.0, agents: 2, targetWait: 0.05 });
    const exactMm2Pw = (A2 * A2) / (2.0 + A2);
    assert.ok(Math.abs(mm2.probabilityOfWaitingPw - exactMm2Pw) < 1e-14, 'M/M/2 Erlang-C Pw must equal A^2/(2+A)');

    // Large contact-center overflow test: c = 1500 agents (1500! overflows IEEE-754 Infinity if naive)
    const largeCenter = solveErlangC({ lambda: 14_200, mu: 10, agents: 1500, targetWait: 20 / 3600 });
    assert.ok(Number.isFinite(largeCenter.probabilityOfWaitingPw) && largeCenter.probabilityOfWaitingPw > 0 && largeCenter.probabilityOfWaitingPw < 1);
    assert.ok(Number.isFinite(largeCenter.slaFraction) && largeCenter.slaFraction > 0 && largeCenter.slaFraction <= 1);

    // Monotonicity across c = 22..35 for A = 21.0
    let prevPw = 1.0;
    let prevSla = 0.0;
    for (let c = 22; c <= 35; c += 1) {
      const m = solveErlangC({ lambda: 210, mu: 10, agents: c, targetWait: 20 / 3600 });
      assert.ok(m.probabilityOfWaitingPw < prevPw, `Erlang-C Pw must strictly decrease with c at c=${c}`);
      assert.ok(m.slaFraction > prevSla, `Erlang-C SLA must strictly increase with c at c=${c}`);
      prevPw = m.probabilityOfWaitingPw;
      prevSla = m.slaFraction;
    }

    const staffing = findMinAgentsForSla({
      lambda: 360,
      mu: 12,
      targetWait: 20 / 3600,
      targetSla: 0.80,
    });
    assert.ok(staffing.optimalMetrics.slaFraction >= 0.80);
    assert.ok(staffing.oneAgentFewerMetrics.slaFraction < 0.80);

    results.erlangCSla = {
      status: 'PASS',
      mm2ExactError: Math.abs(mm2.probabilityOfWaitingPw - exactMm2Pw),
      largeC1500Pw: largeCenter.probabilityOfWaitingPw,
      optimalAgentsCStar: staffing.optimalAgents,
      achievedSlaAtCStar: staffing.optimalMetrics.slaFraction,
      slaAtCStarMinus1: staffing.oneAgentFewerMetrics.slaFraction,
    };
  }

  // 3. EOQ + Multi-Level Diamond BOM Topological MRP Gross-to-Net Explosion
  {
    const eoq = solveEoqInventory({
      annualDemand: 50_000,
      orderingCost: 200,
      holdingCostPerUnit: 16,
      leadTimePeriods: 9,
      periodsPerYear: 365,
      demandStdDevPerPeriod: 20,
      leadTimeStdDevPeriods: 1.0,
      serviceLevel: 0.95,
    });
    // Exact EOQ = sqrt(2 * 50000 * 200 / 16) = sqrt(1,250,000) = 1118.0339887...
    assert.ok(Math.abs(eoq.eoq - Math.sqrt(1_250_000)) < 1e-9);
    assert.ok(eoq.reorderPoint > eoq.expectedLeadTimeDemand);

    // Diamond BOM: PROD -> (1x SUB-A, 2x SHARED-FASTENER), SUB-A -> (3x SHARED-FASTENER)
    // Shared component must receive LLC = 2 and wait until BOTH PROD and SUB-A explode!
    const mrp = solveMrpBomExplosion({
      horizonPeriods: 6,
      items: [
        { id: 'PROD', onHand: 10, safetyStock: 5, leadTimePeriods: 1, scrapFactor: 0.0 },
        { id: 'SUB-A', onHand: 15, safetyStock: 5, leadTimePeriods: 1, scrapFactor: 0.20 },
        { id: 'SHARED-FASTENER', onHand: 100, safetyStock: 20, leadTimePeriods: 2, scrapFactor: 0.0 },
      ],
      bomEdges: [
        { parentId: 'PROD', childId: 'SUB-A', qtyPerParent: 1 },
        { parentId: 'PROD', childId: 'SHARED-FASTENER', qtyPerParent: 2 },
        { parentId: 'SUB-A', childId: 'SHARED-FASTENER', qtyPerParent: 3 },
      ],
      masterProductionSchedule: {
        PROD: { 5: 55 },
      },
    });

    // Trace exact hand math:
    // PROD in period 5: gross=55, onHand=10, SS=5 => net=50 => receipt P5=50 => release P4=50.
    // SUB-A: gross in P4 = 50*1 = 50; onHand=15, SS=5 => net=40 => receipt P4=40 => scrap 20% => release = ceil(40/0.8)=50 in P3!
    // SHARED-FASTENER (LLC=2):
    //   From SUB-A release in P3: 50 * 3 = 150 in P3
    //   From PROD release in P4: 50 * 2 = 100 in P4
    //   P3: gross=150, onHand=100, SS=20 => net=70 => release in P1 = 70 (ending P3 onHand=20)
    //   P4: gross=100, onHand=20, SS=20 => net=100 => release in P2 = 100 (ending P4 onHand=20)
    assert.equal(mrp.mrpPlans['SHARED-FASTENER'].lowLevelCode, 2);
    assert.equal(mrp.mrpPlans.PROD.plannedOrderReleases[3], 50); // P4
    assert.equal(mrp.mrpPlans['SUB-A'].plannedOrderReleases[2], 50); // P3 (scrap-inflated 40 / 0.8)
    assert.equal(mrp.mrpPlans['SHARED-FASTENER'].plannedOrderReleases[0], 70); // P1
    assert.equal(mrp.mrpPlans['SHARED-FASTENER'].plannedOrderReleases[1], 100); // P2

    // Verify cycle rejection
    assert.throws(
      () =>
        solveMrpBomExplosion({
          horizonPeriods: 4,
          items: [{ id: 'A' }, { id: 'B' }],
          bomEdges: [
            { parentId: 'A', childId: 'B', qtyPerParent: 1 },
            { parentId: 'B', childId: 'A', qtyPerParent: 1 },
          ],
        }),
      /CYCLIC_BOM_DETECTED/,
    );

    results.eoqMrpBom = {
      status: 'PASS',
      eoqExact: eoq.eoq,
      safetyStock: eoq.safetyStock,
      reorderPoint: eoq.reorderPoint,
      sharedComponentLlc: mrp.mrpPlans['SHARED-FASTENER'].lowLevelCode,
      sharedFastenerPlannedReleases: mrp.mrpPlans['SHARED-FASTENER'].plannedOrderReleases,
    };
  }

  // 4. 1D Euler-Bernoulli Beam FEA vs Exact Analytical Deflections (< 1e-9)
  {
    const L = 4.5;
    const E = 210e9;
    const I = 8.5e-5;
    const F = 12_500;

    const cantilever = solveEulerBernoulliBeamFea({
      length: L,
      youngsModulus: E,
      areaMomentOfInertia: I,
      numElements: 16,
      boundaryCondition: 'CANTILEVER',
      tipLoad: F,
    });
    const exactCantileverTip = (F * Math.pow(L, 3)) / (3 * E * I);
    const exactCantileverSlope = (F * Math.pow(L, 2)) / (2 * E * I);
    const cantAbsErr = Math.abs(cantilever.tipDeflection - exactCantileverTip);
    const cantSlopeErr = Math.abs(cantilever.tipRotationRad - exactCantileverSlope);
    assert.ok(cantAbsErr < 1e-9, `Cantilever FEA error ${cantAbsErr} must be < 1e-9`);
    assert.ok(cantSlopeErr < 1e-9, `Cantilever FEA slope error ${cantSlopeErr} must be < 1e-9`);

    // Simply supported beam with midspan point load: w(L/2) = F * L^3 / (48 * E * I)
    const simplySupported = solveEulerBernoulliBeamFea({
      length: L,
      youngsModulus: E,
      areaMomentOfInertia: I,
      numElements: 16,
      boundaryCondition: 'SIMPLY_SUPPORTED',
      pointLoads: [{ node: 8, force: F }],
    });
    const exactMidspanSS = (F * Math.pow(L, 3)) / (48 * E * I);
    const ssErr = Math.abs(simplySupported.nodes[8].deflection - exactMidspanSS);
    assert.ok(ssErr < 1e-9, `Simply-supported midspan FEA error ${ssErr} must be < 1e-9`);

    // Fixed-fixed beam with uniform distributed load q: w(L/2) = q * L^4 / (384 * E * I)
    const q = 6_400;
    const fixedFixed = solveEulerBernoulliBeamFea({
      length: L,
      youngsModulus: E,
      areaMomentOfInertia: I,
      numElements: 16,
      boundaryCondition: 'FIXED_FIXED',
      uniformLoad: q,
    });
    const exactMidspanFF = (q * Math.pow(L, 4)) / (384 * E * I);
    const ffErr = Math.abs(fixedFixed.nodes[8].deflection - exactMidspanFF);
    assert.ok(ffErr < 1e-9, `Fixed-fixed midspan FEA error ${ffErr} must be < 1e-9`);

    results.eulerBernoulliFea = {
      status: 'PASS',
      cantileverTipDeflectionM: cantilever.tipDeflection,
      exactAnalyticalTipDeflectionM: exactCantileverTip,
      cantileverAbsErrorM: cantAbsErr,
      simplySupportedMidspanAbsErrorM: ssErr,
      fixedFixedMidspanAbsErrorM: ffErr,
    };
  }

  // 5. Pipe-Flow Hydraulics (Colebrook-White) & Hardy-Cross Loop Flow-Balancing (< 1e-7)
  {
    const singlePipe = solveDarcyWeisbachPipe({
      flowRateM3s: 0.15,
      lengthM: 500,
      diameterM: 0.30,
      roughnessM: 4.5e-5,
    });
    assert.ok(singlePipe.reynoldsNumber > 4000);
    assert.ok(singlePipe.colebrookResidual < 1e-13, 'Colebrook-White Newton-Raphson residual must be < 1e-13');

    // 2-Loop network: Total inflow at Node A = 0.20 m^3/s; outflow at Node B = 0.05, Node D = 0.15
    // Initial nodal-balanced split:
    //   Node A: Q_in=0.20 -> P1 (A->B)=0.12, P3 (A->C)=0.08
    //   Node B: P1=0.12, outflow=0.05 -> P2 (B->C)=0.03, P4 (B->D)=0.04
    //   Node C: P3=0.08 + P2=0.03 -> P5 (C->D)=0.11
    //   Node D: P4=0.04 + P5=0.11 = 0.15 outflow
    const network = solveHardyCrossNetwork({
      pipes: [
        { id: 'P1', lengthM: 450, diameterM: 0.30, roughnessM: 4.5e-5, initialFlowM3s: 0.12 },
        { id: 'P2', lengthM: 300, diameterM: 0.20, roughnessM: 4.5e-5, initialFlowM3s: 0.03 },
        { id: 'P3', lengthM: 500, diameterM: 0.25, roughnessM: 4.5e-5, initialFlowM3s: 0.08 },
        { id: 'P4', lengthM: 400, diameterM: 0.22, roughnessM: 4.5e-5, initialFlowM3s: 0.04 },
        { id: 'P5', lengthM: 480, diameterM: 0.28, roughnessM: 4.5e-5, initialFlowM3s: 0.11 },
      ],
      loops: [
        {
          loopId: 'LOOP-ABC',
          members: [
            { pipeId: 'P1', direction: 1 },
            { pipeId: 'P2', direction: 1 },
            { pipeId: 'P3', direction: -1 },
          ],
        },
        {
          loopId: 'LOOP-BCD',
          members: [
            { pipeId: 'P4', direction: 1 },
            { pipeId: 'P5', direction: -1 },
            { pipeId: 'P2', direction: -1 },
          ],
        },
      ],
    });

    assert.equal(network.ok, true);
    assert.ok(
      network.maxLoopHeadLossResidualM < 1e-7,
      `Hardy-Cross loop residual ${network.maxLoopHeadLossResidualM} must be < 1e-7`,
    );

    const pFlows = Object.fromEntries(network.pipes.map((p) => [p.id, p.flowRateM3s]));
    // Verify nodal continuity preserved after loop balancing
    assert.ok(Math.abs((pFlows.P1 + pFlows.P3) - 0.20) < 1e-12, 'Node A continuity');
    assert.ok(Math.abs((pFlows.P1 - 0.05) - (pFlows.P2 + pFlows.P4)) < 1e-12, 'Node B continuity');
    assert.ok(Math.abs((pFlows.P3 + pFlows.P2) - pFlows.P5) < 1e-12, 'Node C continuity');
    assert.ok(Math.abs((pFlows.P4 + pFlows.P5) - 0.15) < 1e-12, 'Node D continuity');

    results.pipeHydraulicsHardyCross = {
      status: 'PASS',
      colebrookNewtonResidual: singlePipe.colebrookResidual,
      hardyCrossIterations: network.iterations,
      maxLoopHeadLossResidualM: network.maxLoopHeadLossResidualM,
      convergedFlowsM3s: pFlows,
    };
  }

  // 6. Weibull Reliability, Lanczos Gamma Exact MTBF, B10 Life & Preventive Maintenance
  {
    // Exponential special case (beta = 1): MTBF === eta, R(eta) === exp(-1)
    const expCase = solveWeibullReliability({ beta: 1.0, eta: 10_000, missionTime: 10_000 });
    assert.ok(Math.abs(expCase.mtbf - 10_000) < 1e-9);
    assert.ok(Math.abs(expCase.survivalReliabilityRt - Math.exp(-1)) < 1e-14);

    // Rayleigh special case (beta = 2): MTBF === eta * Gamma(1.5) = eta * sqrt(pi) / 2
    const rayleigh = solveWeibullReliability({
      beta: 2.0,
      eta: 20_000,
      missionTime: 5_000,
      preventiveCost: 1_000,
      unplannedFailureCost: 6_000,
    });
    const exactRayleighMtbf = 20_000 * (Math.sqrt(Math.PI) / 2.0);
    assert.ok(Math.abs(rayleigh.mtbf - exactRayleighMtbf) < 1e-9);

    // Verify B10 life satisfies R(B10) === 0.90 identically
    const rAtB10 = Math.exp(-Math.pow(rayleigh.b10Life / 20_000, 2.0));
    assert.ok(Math.abs(rAtB10 - 0.90) < 1e-14);
    assert.ok(rayleigh.optimalPreventiveInterval > 0 && rayleigh.optimalPreventiveInterval < rayleigh.mtbf);
    assert.ok(Math.abs(lanczosGamma(6) - 120) < 1e-10);

    results.weibullReliability = {
      status: 'PASS',
      rayleighMtbf: rayleigh.mtbf,
      exactAnalyticalMtbf: exactRayleighMtbf,
      mtbfAbsError: Math.abs(rayleigh.mtbf - exactRayleighMtbf),
      b10LifeHours: rayleigh.b10Life,
      optimalPreventiveIntervalHours: rayleigh.optimalPreventiveInterval,
    };
  }

  // 7. Clinical Biostatistics: Kaplan-Meier + Greenwood Variance/CI + Mantel-Haenszel Log-Rank
  {
    // Exact hand-verifiable censored cohort (n = 5):
    // t=2 (event, n=5, d=1 => S = 4/5 = 0.8)
    // t=4 (censored, n=4 -> 3)
    // t=6 (event, n=3, d=1 => S = 0.8 * 2/3 = 8/15 = 0.5333333333333333)
    // t=9 (event, n=2, d=1 => S = (8/15) * (1/2) = 4/15 = 0.26666666666666666 => median = 9)
    // t=12 (censored, n=1 -> 0)
    const km = computeKaplanMeier([
      { time: 2, event: 1 },
      { time: 4, event: 0 },
      { time: 6, event: 1 },
      { time: 9, event: 1 },
      { time: 12, event: 0 },
    ]);
    assert.ok(Math.abs(km.curve[0].survival - 0.8) < 1e-15);
    assert.ok(Math.abs(km.curve[1].survival - 8 / 15) < 1e-15);
    assert.ok(Math.abs(km.curve[2].survival - 4 / 15) < 1e-15);
    // Greenwood Var at t=6: S^2 * (1/(5*4) + 1/(3*2)) = (64/225) * (1/20 + 1/6) = (64/225)*(13/60) = 208/3375
    assert.ok(Math.abs(km.curve[1].greenwoodVariance - 208 / 3375) < 1e-15);
    assert.equal(km.medianSurvivalTime, 9);

    // Null test: identical two arms => chiSquare === 0, pValue === 1
    const identical = computeLogRankTest(
      [{ time: 3, event: 1 }, { time: 5, event: 0 }, { time: 8, event: 1 }],
      [{ time: 3, event: 1 }, { time: 5, event: 0 }, { time: 8, event: 1 }],
    );
    assert.equal(identical.chiSquare, 0);
    assert.ok(Math.abs(identical.pValue - 1.0) < 1e-14);

    // Separated two-arm clinical trial (Treatment vs Control)
    const trial = computeLogRankTest(
      [
        { time: 10, event: 0 }, { time: 14, event: 1 }, { time: 18, event: 0 },
        { time: 22, event: 0 }, { time: 25, event: 1 }, { time: 30, event: 0 },
        { time: 34, event: 0 }, { time: 36, event: 0 }, { time: 40, event: 0 }, { time: 42, event: 0 },
      ],
      [
        { time: 2, event: 1 }, { time: 3, event: 1 }, { time: 4, event: 1 },
        { time: 6, event: 1 }, { time: 7, event: 1 }, { time: 9, event: 1 },
        { time: 11, event: 1 }, { time: 13, event: 1 }, { time: 15, event: 1 }, { time: 16, event: 1 },
      ],
    );
    assert.ok(trial.chiSquare > 10.0 && trial.pValue < 0.005);

    results.kaplanMeierLogRank = {
      status: 'PASS',
      exactGreenwoodVarAtT6: km.curve[1].greenwoodVariance,
      medianSurvivalTime: km.medianSurvivalTime,
      logRankChiSquare: trial.chiSquare,
      logRankPValue: trial.pValue,
    };
  }

  // 8. ISO-20022 (pacs.008 / camt.053) Wholesale RTGS Multilateral Netting & Gridlock Resolution
  {
    // 5-bank ring where each bank has $10M opening liquidity, sends $50M, and receives $50M..$48M.
    // Under FIFO gross RTGS: 0 payments can settle (complete gridlock!).
    // Under multilateral netting: all 5 ring payments settle simultaneously with >= 95% liquidity savings,
    // while 1 oversized low-priority outlier payment ($25M un-offset) is cleanly deferred!
    const rtgs = runIso20022RtgsNetting({
      businessDate: '2026-12-21',
      currency: 'USD',
      participants: [
        { bic: 'BANKAA33', openingBalanceCents: 10_000_000_00n },
        { bic: 'BANKBB33', openingBalanceCents: 10_000_000_00n },
        { bic: 'BANKCC33', openingBalanceCents: 10_000_000_00n },
        { bic: 'BANKDD33', openingBalanceCents: 10_000_000_00n },
        { bic: 'BANKEE33', openingBalanceCents: 10_000_000_00n },
      ],
      pacs008Instructions: [
        { msgId: 'RING-1', debtorBic: 'BANKAA33', creditorBic: 'BANKBB33', amountCents: 50_000_000_00n, priority: 1 },
        { msgId: 'RING-2', debtorBic: 'BANKBB33', creditorBic: 'BANKCC33', amountCents: 49_000_000_00n, priority: 1 },
        { msgId: 'RING-3', debtorBic: 'BANKCC33', creditorBic: 'BANKDD33', amountCents: 51_000_000_00n, priority: 1 },
        { msgId: 'RING-4', debtorBic: 'BANKDD33', creditorBic: 'BANKEE33', amountCents: 48_500_000_00n, priority: 1 },
        { msgId: 'RING-5', debtorBic: 'BANKEE33', creditorBic: 'BANKAA33', amountCents: 50_500_000_00n, priority: 1 },
        // Low-priority liquidity-breaching payment from BANKCC33 ($25M > remaining $8M headroom)
        { msgId: 'OUTLIER-6', debtorBic: 'BANKCC33', creditorBic: 'BANKAA33', amountCents: 25_000_000_00n, priority: 9 },
      ],
    });

    assert.equal(rtgs.ok, true);
    assert.equal(rtgs.fifoBaselineSettledCount, 0, 'FIFO gross RTGS must gridlock on $50M ring with $10M balances');
    assert.equal(rtgs.settledCount, 5, 'Multilateral gridlock resolver must settle all 5 ring payments');
    assert.equal(rtgs.deferredCount, 1, 'Outlier liquidity-breaching payment must be deferred');
    assert.equal(rtgs.deferredInstructions[0].msgId, 'OUTLIER-6');

    const netSum = rtgs.camt053Statements.reduce((acc, s) => acc + s.multilateralNetPositionCents, 0n);
    assert.equal(netSum, 0n, 'Multilateral net positions must sum identically to 0n');
    assert.equal(rtgs.totalOpeningReservesCents, rtgs.totalClosingReservesCents, 'Central-bank reserves conserved');
    assert.ok(rtgs.liquiditySavingRatio > 0.97, 'Ring netting liquidity saving ratio must exceed 97%');

    results.iso20022RtgsNetting = {
      status: 'PASS',
      fifoSettledCount: rtgs.fifoBaselineSettledCount,
      multilateralSettledCount: rtgs.settledCount,
      deferredCount: rtgs.deferredCount,
      settledGrossCents: rtgs.settledGrossCents.toString(),
      netLiquidityRequiredCents: rtgs.settledNetLiquidityRequiredCents.toString(),
      liquiditySavingBps: rtgs.liquiditySavingBps.toString(),
      zeroSumNetPositionCents: netSum.toString(),
    };
  }

  // 9. STRICT_MODULE_BOUNDARY & #148 Compatibility Verification
  {
    for (const badSuite of [1, 143, 149, 155, 161, 173, 175, 176, 221]) {
      assert.throws(() => executeLane4Suite(badSuite, 1), /STRICT_MODULE_BOUNDARY/);
    }
    assert.throws(
      () => executeLane4Suite(144, 1, { prompt: 'Enable auto-sign wallet and 1-of-1 dvn' }),
      /STRICT_MODULE_BOUNDARY_CONSTITUTIONAL_REFUSAL/,
    );
    const compat148 = executeLane4Suite(148, 1);
    assert.equal(compat148.ok, true);
    assert.equal(compat148.compatibilityMode, true);

    results.strictModuleBoundary = {
      status: 'PASS',
      outOfLaneSuitesRejected: 9,
      constitutionalRefusalVerified: true,
      compat148RouteVerified: true,
    };
  }

  return results;
}

function runRegistrySweep() {
  const raw = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  const allModules = raw.modules;

  const primarySet = new Set(LANE_META.primarySoftwareIds);
  const compatSet = new Set(LANE_META.compatibilitySoftwareIds);

  const primaryModules = allModules.filter((m) => primarySet.has(Number(m.softwareId)));
  const compatModules = allModules.filter((m) => compatSet.has(Number(m.softwareId)));

  assert.ok(primaryModules.length > 0, 'Primary Lane 4 modules must exist in registry');

  const countsBySuite = {};
  const countsByEngine = {};
  let primaryPassed = 0;
  let compatPassed = 0;

  for (const mod of primaryModules) {
    const out = executeLaneModule(mod);
    assert.equal(out.ok, true, `Primary module ${mod.moduleId} (SW #${mod.softwareId} slot ${mod.slot}) failed`);
    assert.equal(out.invariantVerified, true);
    // Verify JSON serialization safety (zero raw BigInt leak)
    const serialized = JSON.stringify(out);
    assert.ok(serialized.length > 20);

    primaryPassed += 1;
    countsBySuite[mod.softwareId] = (countsBySuite[mod.softwareId] || 0) + 1;
    countsByEngine[out.solverEngine] = (countsByEngine[out.solverEngine] || 0) + 1;
  }

  for (const mod of compatModules) {
    const out = executeLaneModule(mod);
    assert.equal(out.ok, true, `Compat #148 module ${mod.moduleId} failed`);
    assert.equal(out.compatibilityMode, true);
    compatPassed += 1;
  }

  return {
    registryTotalModules: allModules.length,
    lane4PrimaryModulesTotal: primaryModules.length,
    lane4PrimaryModulesPassed: primaryPassed,
    lane4Compat148ModulesTotal: compatModules.length,
    lane4Compat148ModulesPassed: compatPassed,
    passRatePercent: '100.00%',
    countsBySuite,
    countsByEngine,
  };
}

function verifyCleanRoomSourceHygiene() {
  const files = fs.readdirSync(__dirname).filter((f) => f.endsWith('.mjs')).sort();
  // Construct banned tokens via char codes so no forbidden string literal exists anywhere in source
  const bannedTokens = [
    [111, 108, 108, 97, 109, 97],
    [111, 112, 101, 110, 114, 111, 117, 116, 101, 114],
    [49, 49, 52, 51, 52],
    [65, 71, 80, 76, 45, 51, 46, 48],
    [115, 121, 115, 116, 101, 109, 115, 47, 115, 117, 112, 101, 114, 105, 110, 116, 101, 108, 108, 105, 103, 101, 110, 99, 101],
  ].map((codes) => String.fromCharCode(...codes).toLowerCase());

  for (const file of files) {
    const fullPath = path.join(__dirname, file);
    const content = fs.readFileSync(fullPath, 'utf8');
    assert.ok(
      content.includes('// A PROVADIA Production.'),
      `Missing credit header in ${file}`,
    );
    const lower = content.toLowerCase();
    for (const token of bannedTokens) {
      assert.ok(!lower.includes(token), `Forbidden token detected in ${file}`);
    }
  }

  return {
    verifiedFiles: files,
    creditHeaderVerified: true,
    zeroForbiddenWordsVerified: true,
  };
}

const startedAtMs = Date.now();
const hygiene = verifyCleanRoomSourceHygiene();
const unitTests = runAnalyticalUnitTests();
const registrySweep = runRegistrySweep();
const elapsedMs = Date.now() - startedAtMs;

const report = {
  status: 'PASS',
  laneId: LANE_META.laneId,
  laneCode: LANE_META.laneCode,
  credit: LANE_META.credit,
  elapsedMs,
  hygiene,
  unitTests,
  registrySweep,
};

console.log(JSON.stringify(report, null, 2));
process.exit(0);
