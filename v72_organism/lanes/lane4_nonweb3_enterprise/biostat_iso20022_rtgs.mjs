// A PROVADIA Production.
// Lane 4 Clinical Biostatistics & Wholesale Financial Market Infrastructure Solvers:
// 1. Kaplan-Meier Product-Limit Survival + Greenwood 95% CI + Two-Arm Mantel-Haenszel Log-Rank Test
// 2. ISO-20022 (pacs.008 / camt.053) Wholesale RTGS Multilateral Netting & Gridlock Resolution (BigInt Cents)

import { toExactBigIntCents } from './asc606_ifrs15_ledger.mjs';
import { lanczosGamma } from './fea_hydraulics_weibull.mjs';

const Z_95_TWO_SIDED = 1.959963984540054;

/**
 * Upper regularized incomplete gamma function Q(a, x) = Gamma(a, x) / Gamma(a),
 * computed to ~15 digits via power series (x < a + 1) and Lentz continued fraction (x >= a + 1).
 * For Chi-Square with df degrees of freedom: pValue = regularizedGammaQ(df / 2, chiSq / 2).
 */
export function regularizedGammaQ(a, x) {
  if (!(a > 0) || !(x >= 0)) {
    throw new RangeError(`regularizedGammaQ requires a > 0 and x >= 0 (got a=${a}, x=${x})`);
  }
  if (x === 0) return 1.0;

  const lnGammaA = Math.log(lanczosGamma(a));

  if (x < a + 1.0) {
    // Series representation for P(a, x), then Q = 1 - P
    let ap = a;
    let sum = 1.0 / a;
    let del = sum;
    for (let iter = 0; iter < 200; iter += 1) {
      ap += 1.0;
      del *= x / ap;
      sum += del;
      if (Math.abs(del) < Math.abs(sum) * 1e-15) break;
    }
    const pLower = sum * Math.exp(-x + a * Math.log(x) - lnGammaA);
    return Math.max(0.0, Math.min(1.0, 1.0 - pLower));
  }

  // Modified Lentz continued fraction for Q(a, x)
  const tiny = 1e-30;
  let b = x + 1.0 - a;
  let c = 1.0 / tiny;
  let d = 1.0 / b;
  let h = d;

  for (let i = 1; i <= 200; i += 1) {
    const an = -i * (i - a);
    b += 2.0;
    d = an * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1.0 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1.0) < 1e-15) break;
  }

  const qUpper = Math.exp(-x + a * Math.log(x) - lnGammaA) * h;
  return Math.max(0.0, Math.min(1.0, qUpper));
}

export function chiSquareSurvivalPValue(chiSquare, degreesOfFreedom = 1) {
  if (!(chiSquare >= 0) || !Number.isFinite(chiSquare)) {
    throw new RangeError(`chiSquare must be finite and >= 0 (got ${chiSquare})`);
  }
  return regularizedGammaQ(degreesOfFreedom / 2.0, chiSquare / 2.0);
}

/**
 * Kaplan-Meier Product-Limit Survival Estimator S_hat(t) with Greenwood Variance,
 * Linear & Complementary Log-Log 95% Confidence Bounds, Median Survival, and RMST.
 *
 * Cohort observations: [{ time: number >= 0, event: 1 | 0 | boolean }]
 * Clinical tie convention: censored observations at timestamp t are censored immediately AFTER
 * observed events at timestamp t (hence included in risk set n_j at t).
 */
export function computeKaplanMeier(observations, zCritical = Z_95_TWO_SIDED) {
  if (!Array.isArray(observations) || observations.length === 0) {
    throw new RangeError('Kaplan-Meier cohort observations must be a non-empty array');
  }

  const cleaned = observations.map((obs, idx) => {
    const time = Number(obs.time);
    const isEvent = obs.event === true || obs.event === 1;
    if (!(time >= 0) || !Number.isFinite(time)) {
      throw new RangeError(`Invalid observation time at index ${idx}: ${obs.time}`);
    }
    return { time, isEvent };
  });

  cleaned.sort((a, b) => (a.time !== b.time ? a.time - b.time : (b.isEvent ? 1 : 0) - (a.isEvent ? 1 : 0)));

  // Group into distinct timestamps
  const timeBuckets = [];
  for (const item of cleaned) {
    const last = timeBuckets[timeBuckets.length - 1];
    if (!last || last.time !== item.time) {
      timeBuckets.push({
        time: item.time,
        events: item.isEvent ? 1 : 0,
        censored: item.isEvent ? 0 : 1,
      });
    } else if (item.isEvent) {
      last.events += 1;
    } else {
      last.censored += 1;
    }
  }

  const totalSubjects = cleaned.length;
  let totalEvents = 0;
  let totalCensored = 0;
  let atRisk = totalSubjects;
  let survival = 1.0;
  let greenwoodSum = 0.0;
  let medianSurvivalTime = null;
  let rmstArea = 0.0;
  let prevTime = 0.0;
  let prevSurvival = 1.0;

  const curve = [];

  for (const bucket of timeBuckets) {
    rmstArea += prevSurvival * (bucket.time - prevTime);
    prevTime = bucket.time;

    totalEvents += bucket.events;
    totalCensored += bucket.censored;

    if (bucket.events > 0) {
      const n = atRisk;
      const d = bucket.events;
      survival *= 1.0 - d / n;

      if (n > d) {
        greenwoodSum += d / (n * (n - d));
      } else {
        greenwoodSum = 0.0;
      }

      const greenwoodVariance = survival > 0 ? survival * survival * greenwoodSum : 0.0;
      const standardError = Math.sqrt(greenwoodVariance);

      const linearLower95 = Math.max(0.0, survival - zCritical * standardError);
      const linearUpper95 = Math.min(1.0, survival + zCritical * standardError);

      // Kalbfleisch-Prentice complementary log-log 95% CI: guaranteed inside (0, 1) when 0 < S < 1
      let logLogLower95 = survival;
      let logLogUpper95 = survival;
      if (survival > 0.0 && survival < 1.0 && greenwoodSum > 0.0) {
        const lnS = Math.log(survival);
        const seLogLog = Math.sqrt(greenwoodSum) / Math.abs(lnS);
        const thetaLow = Math.exp(zCritical * seLogLog);
        const thetaHigh = Math.exp(-zCritical * seLogLog);
        logLogLower95 = Math.pow(survival, thetaLow);
        logLogUpper95 = Math.pow(survival, thetaHigh);
      }

      if (medianSurvivalTime === null && survival <= 0.5 + 1e-15) {
        medianSurvivalTime = bucket.time;
      }

      curve.push({
        time: bucket.time,
        atRisk: n,
        events: d,
        censored: bucket.censored,
        survival,
        greenwoodVariance,
        standardError,
        ci95Linear: [linearLower95, linearUpper95],
        ci95LogLog: [logLogLower95, logLogUpper95],
      });
    }

    prevSurvival = survival;
    atRisk -= bucket.events + bucket.censored;
  }

  // Verify survival non-increasing & bounded in [0, 1] and CIs bracket survival
  let monotoneValid = true;
  let prevS = 1.0;
  for (const pt of curve) {
    if (
      pt.survival < -1e-12 ||
      pt.survival > prevS + 1e-12 ||
      pt.ci95Linear[0] > pt.survival + 1e-12 ||
      pt.ci95Linear[1] < pt.survival - 1e-12
    ) {
      monotoneValid = false;
    }
    prevS = pt.survival;
  }

  return {
    ok: monotoneValid && atRisk === 0,
    totalSubjects,
    totalEvents,
    totalCensored,
    finalSurvival: survival,
    medianSurvivalTime,
    restrictedMeanSurvivalTime: rmstArea,
    maxFollowUpTime: prevTime,
    curve,
  };
}

/**
 * Two-Arm Mantel-Haenszel Log-Rank Chi-Square Survival Comparison Test for Censored Clinical Trials.
 */
export function computeLogRankTest(armAObservations, armBObservations) {
  if (!Array.isArray(armAObservations) || armAObservations.length === 0 ||
      !Array.isArray(armBObservations) || armBObservations.length === 0) {
    throw new RangeError('Both clinical trial arms must be non-empty arrays');
  }

  const kmArmA = computeKaplanMeier(armAObservations);
  const kmArmB = computeKaplanMeier(armBObservations);

  // Build pooled timeline across both arms
  const timeMap = new Map();
  const ingest = (list, armKey) => {
    for (const obs of list) {
      const t = Number(obs.time);
      const ev = obs.event === true || obs.event === 1;
      let rec = timeMap.get(t);
      if (!rec) {
        rec = { time: t, d1: 0, c1: 0, d2: 0, c2: 0 };
        timeMap.set(t, rec);
      }
      if (armKey === 1) {
        if (ev) rec.d1 += 1;
        else rec.c1 += 1;
      } else if (ev) {
        rec.d2 += 1;
      } else {
        rec.c2 += 1;
      }
    }
  };

  ingest(armAObservations, 1);
  ingest(armBObservations, 2);

  const sortedTimes = Array.from(timeMap.values()).sort((a, b) => a.time - b.time);

  let n1 = armAObservations.length;
  let n2 = armBObservations.length;
  let observedArm1 = 0;
  let expectedArm1 = 0;
  let observedArm2 = 0;
  let expectedArm2 = 0;
  let totalHypergeomVariance = 0;

  for (const row of sortedTimes) {
    const d = row.d1 + row.d2;
    const n = n1 + n2;
    if (d > 0 && n > 0) {
      const e1 = (n1 * d) / n;
      const e2 = (n2 * d) / n;
      observedArm1 += row.d1;
      expectedArm1 += e1;
      observedArm2 += row.d2;
      expectedArm2 += e2;

      if (n > 1) {
        const v = (n1 * n2 * d * (n - d)) / (n * n * (n - 1));
        totalHypergeomVariance += v;
      }
    }
    n1 -= row.d1 + row.c1;
    n2 -= row.d2 + row.c2;
  }

  const scoreU = observedArm1 - expectedArm1;
  const chiSquare = totalHypergeomVariance > 0
    ? (scoreU * scoreU) / totalHypergeomVariance
    : 0.0;
  const zStatistic = totalHypergeomVariance > 0
    ? scoreU / Math.sqrt(totalHypergeomVariance)
    : 0.0;
  const pValue = chiSquareSurvivalPValue(chiSquare, 1);
  const petoHazardRatioArmAvsB = totalHypergeomVariance > 0
    ? Math.exp(scoreU / totalHypergeomVariance)
    : 1.0;

  return {
    ok: kmArmA.ok && kmArmB.ok && chiSquare >= 0 && pValue >= 0 && pValue <= 1,
    chiSquare,
    degreesOfFreedom: 1,
    zStatistic,
    pValue,
    statisticallySignificantAlpha05: pValue < 0.05,
    observedArmA: observedArm1,
    expectedArmA: expectedArm1,
    observedArmB: observedArm2,
    expectedArmB: expectedArm2,
    hypergeometricVariance: totalHypergeomVariance,
    petoHazardRatioArmAvsB,
    kmArmA,
    kmArmB,
  };
}

/**
 * ISO-20022 (pacs.008 / camt.053) Wholesale RTGS Multilateral Netting
 * & Intraday Liquidity-Constrained Gridlock Resolution Engine (Exact BigInt Cents).
 */
export function runIso20022RtgsNetting({
  businessDate = '2026-12-21',
  currency = 'USD',
  participants = [],
  pacs008Instructions = [],
}) {
  if (!Array.isArray(participants) || participants.length < 2) {
    throw new RangeError('RTGS network requires at least 2 participant banks');
  }
  if (!Array.isArray(pacs008Instructions) || pacs008Instructions.length === 0) {
    throw new RangeError('pacs008Instructions must be a non-empty array');
  }

  const bankMap = new Map();
  let totalOpeningReservesCents = 0n;

  for (const p of participants) {
    const bic = String(p.bic).trim().toUpperCase();
    if (!bic || bankMap.has(bic)) {
      throw new Error(`Invalid or duplicate participant BIC: ${p.bic}`);
    }
    const openingBalanceCents = toExactBigIntCents(p.openingBalanceCents ?? 0n, `${bic}.openingBalanceCents`);
    const creditLineCents = toExactBigIntCents(p.creditLineCents ?? 0n, `${bic}.creditLineCents`);
    if (openingBalanceCents < 0n || creditLineCents < 0n) {
      throw new RangeError(`Participant ${bic} cannot start with negative reserve or credit line`);
    }
    totalOpeningReservesCents += openingBalanceCents;
    bankMap.set(bic, {
      bic,
      name: String(p.name ?? bic),
      openingBalanceCents,
      creditLineCents,
      intradayLiquidityCapCents: openingBalanceCents + creditLineCents,
    });
  }

  const instructions = pacs008Instructions.map((tx, idx) => {
    const debtorBic = String(tx.debtorBic).trim().toUpperCase();
    const creditorBic = String(tx.creditorBic).trim().toUpperCase();
    const amountCents = toExactBigIntCents(tx.amountCents, `pacs008[${idx}].amountCents`);
    if (!bankMap.has(debtorBic)) throw new Error(`Unknown debtorBic ${debtorBic}`);
    if (!bankMap.has(creditorBic)) throw new Error(`Unknown creditorBic ${creditorBic}`);
    if (debtorBic === creditorBic) throw new Error(`Self-payment rejected in RTGS (${debtorBic})`);
    if (amountCents <= 0n) throw new RangeError(`pacs.008 amountCents must be > 0 (${tx.msgId})`);
    return {
      seq: idx,
      msgId: String(tx.msgId ?? `PACS008-${String(idx + 1).padStart(4, '0')}`),
      endToEndId: String(tx.endToEndId ?? `E2E-${String(idx + 1).padStart(4, '0')}`),
      priority: Number(tx.priority ?? 5),
      debtorBic,
      creditorBic,
      amountCents,
    };
  });

  const bics = Array.from(bankMap.keys());
  const computePositions = (txSet) => {
    const netByBic = new Map(bics.map((b) => [b, 0n]));
    const sentByBic = new Map(bics.map((b) => [b, 0n]));
    const recvByBic = new Map(bics.map((b) => [b, 0n]));
    let grossCents = 0n;

    for (const tx of txSet) {
      grossCents += tx.amountCents;
      sentByBic.set(tx.debtorBic, sentByBic.get(tx.debtorBic) + tx.amountCents);
      recvByBic.set(tx.creditorBic, recvByBic.get(tx.creditorBic) + tx.amountCents);
      netByBic.set(tx.debtorBic, netByBic.get(tx.debtorBic) - tx.amountCents);
      netByBic.set(tx.creditorBic, netByBic.get(tx.creditorBic) + tx.amountCents);
    }

    let netZeroSumCheck = 0n;
    let netLiquidityRequiredCents = 0n;
    for (const net of netByBic.values()) {
      netZeroSumCheck += net;
      if (net < 0n) netLiquidityRequiredCents += -net;
    }

    return {
      grossCents,
      netByBic,
      sentByBic,
      recvByBic,
      netZeroSumCheck,
      netLiquidityRequiredCents,
    };
  };

  // 1. Unconstrained Full-Queue Multilateral Netting Matrix & Bilateral Net Matrix
  const fullQueueStats = computePositions(instructions);
  const bilateralNetMatrix = {};
  for (const rowBic of bics) {
    bilateralNetMatrix[rowBic] = {};
    for (const colBic of bics) {
      bilateralNetMatrix[rowBic][colBic] = 0n;
    }
  }
  for (const tx of instructions) {
    bilateralNetMatrix[tx.creditorBic][tx.debtorBic] += tx.amountCents;
    bilateralNetMatrix[tx.debtorBic][tx.creditorBic] -= tx.amountCents;
  }

  // 2. Baseline FIFO Gross RTGS Simulation (demonstrates gridlock without multilateral netting)
  const fifoBalances = new Map(bics.map((b) => [b, bankMap.get(b).intradayLiquidityCapCents]));
  let fifoGrossSettledCents = 0n;
  let fifoGrossSettledCount = 0;
  const sortedByPriority = [...instructions].sort((a, b) =>
    a.priority !== b.priority ? a.priority - b.priority : a.seq - b.seq,
  );
  for (const tx of sortedByPriority) {
    const avail = fifoBalances.get(tx.debtorBic);
    if (avail >= tx.amountCents) {
      fifoBalances.set(tx.debtorBic, avail - tx.amountCents);
      fifoBalances.set(tx.creditorBic, fifoBalances.get(tx.creditorBic) + tx.amountCents);
      fifoGrossSettledCents += tx.amountCents;
      fifoGrossSettledCount += 1;
    }
  }

  // 3. Intraday Liquidity-Constrained Multilateral Gridlock Resolution Algorithm
  let activeSet = [...instructions];
  const removedDeferred = [];

  while (activeSet.length > 0) {
    const stats = computePositions(activeSet);
    let worstBreachBic = null;
    let worstDeficitCents = 0n;

    for (const bic of bics) {
      const bank = bankMap.get(bic);
      const net = stats.netByBic.get(bic);
      const postLiquidity = bank.intradayLiquidityCapCents + net;
      if (postLiquidity < 0n) {
        const deficit = -postLiquidity;
        if (deficit > worstDeficitCents) {
          worstDeficitCents = deficit;
          worstBreachBic = bic;
        }
      }
    }

    if (worstBreachBic === null) {
      break;
    }

    // Remove lowest-priority (highest priority number), largest outgoing payment from worstBreachBic
    let dropIdx = -1;
    for (let i = 0; i < activeSet.length; i += 1) {
      const candidate = activeSet[i];
      if (candidate.debtorBic !== worstBreachBic) continue;
      if (dropIdx === -1) {
        dropIdx = i;
      } else {
        const cur = activeSet[dropIdx];
        if (
          candidate.priority > cur.priority ||
          (candidate.priority === cur.priority && candidate.amountCents > cur.amountCents) ||
          (candidate.priority === cur.priority &&
            candidate.amountCents === cur.amountCents &&
            candidate.seq > cur.seq)
        ) {
          dropIdx = i;
        }
      }
    }

    if (dropIdx === -1) {
      throw new Error(`Internal RTGS gridlock error: ${worstBreachBic} deficient with 0 outgoing payments`);
    }

    const [dropped] = activeSet.splice(dropIdx, 1);
    removedDeferred.push(dropped);
  }

  // Greedy re-admission pass for smaller deferred payments that fit remaining intraday capacity
  removedDeferred.sort((a, b) => (a.priority !== b.priority ? a.priority - b.priority : a.seq - b.seq));
  const finalDeferred = [];
  for (const candidate of removedDeferred) {
    const trialSet = [...activeSet, candidate];
    const trialStats = computePositions(trialSet);
    const allFeasible = bics.every(
      (bic) => bankMap.get(bic).intradayLiquidityCapCents + trialStats.netByBic.get(bic) >= 0n,
    );
    if (allFeasible) {
      activeSet = trialSet;
    } else {
      finalDeferred.push(candidate);
    }
  }

  activeSet.sort((a, b) => a.seq - b.seq);
  finalDeferred.sort((a, b) => a.seq - b.seq);

  const settledStats = computePositions(activeSet);

  // Build ISO-20022 camt.053.001.10 Bank-to-Customer End-of-Cycle Statements & verify conservation
  let totalClosingReservesCents = 0n;
  let allLiquidityBoundsRespected = true;
  const camt053Statements = [];

  for (const bic of bics) {
    const bank = bankMap.get(bic);
    const settledNetCents = settledStats.netByBic.get(bic);
    const closingBalanceCents = bank.openingBalanceCents + settledNetCents;
    const creditLineUsedCents = closingBalanceCents < 0n ? -closingBalanceCents : 0n;

    if (closingBalanceCents + bank.creditLineCents < 0n) {
      allLiquidityBoundsRespected = false;
    }
    totalClosingReservesCents += closingBalanceCents;

    camt053Statements.push({
      msgDefIdr: 'camt.053.001.10',
      stmtId: `CAMT053-${businessDate}-${bic}`,
      accountOwnerBic: bic,
      accountOwnerName: bank.name,
      currency,
      openingBalanceOPBDCents: bank.openingBalanceCents,
      intradayCreditLineCents: bank.creditLineCents,
      grossCreditsCRDTCents: settledStats.recvByBic.get(bic),
      grossDebitsDBITCents: settledStats.sentByBic.get(bic),
      multilateralNetPositionCents: settledNetCents,
      netCreditDebitIndicator: settledNetCents >= 0n ? 'CRDT' : 'DBIT',
      closingBalanceCLBDCents: closingBalanceCents,
      intradayCreditLineUtilizedCents: creditLineUsedCents,
    });
  }

  const settledGrossCents = settledStats.grossCents;
  const settledNetRequiredCents = settledStats.netLiquidityRequiredCents;
  const liquiditySavedCents = settledGrossCents - settledNetRequiredCents;
  const liquiditySavingBps = settledGrossCents > 0n
    ? (liquiditySavedCents * 10_000n) / settledGrossCents
    : 0n;
  const liquiditySavingRatio = settledGrossCents > 0n
    ? Number(liquiditySavedCents) / Number(settledGrossCents)
    : 0.0;

  const fullZeroSumConserved = fullQueueStats.netZeroSumCheck === 0n;
  const settledZeroSumConserved = settledStats.netZeroSumCheck === 0n;
  const centralBankReservesConserved = totalClosingReservesCents === totalOpeningReservesCents;

  return {
    ok:
      fullZeroSumConserved &&
      settledZeroSumConserved &&
      centralBankReservesConserved &&
      allLiquidityBoundsRespected,
    engine: 'ISO20022_RTGS_NETTING',
    businessDate,
    currency,
    participantCount: bics.length,
    totalQueuedCount: instructions.length,
    settledCount: activeSet.length,
    deferredCount: finalDeferred.length,
    fifoBaselineSettledCount: fifoGrossSettledCount,
    fifoBaselineSettledGrossCents: fifoGrossSettledCents,
    gridlockPaymentsUnlockedOverFifo: activeSet.length - fifoGrossSettledCount,
    totalQueuedGrossCents: fullQueueStats.grossCents,
    settledGrossCents,
    settledNetLiquidityRequiredCents: settledNetRequiredCents,
    liquiditySavedCents,
    liquiditySavingBps,
    liquiditySavingRatio,
    totalOpeningReservesCents,
    totalClosingReservesCents,
    bilateralNetMatrix,
    settledInstructions: activeSet,
    deferredInstructions: finalDeferred,
    camt053Statements,
    invariants: {
      fullQueueZeroSumConserved: fullZeroSumConserved,
      settledZeroSumConserved,
      centralBankReservesConserved,
      allIntradayLiquidityBoundsRespected: allLiquidityBoundsRespected,
      zeroFloatCurrency: true,
    },
  };
}

/**
 * Combined Clinical Biostatistics + ISO-20022 Wholesale RTGS Entry Point.
 */
export function runBiostatIso20022Engine(input = {}) {
  const biostat = computeLogRankTest(
    input.armA ?? [
      { time: 4, event: 1 }, { time: 7, event: 0 }, { time: 9, event: 1 },
      { time: 12, event: 0 }, { time: 15, event: 1 }, { time: 18, event: 0 },
      { time: 21, event: 0 }, { time: 24, event: 1 }, { time: 28, event: 0 },
      { time: 32, event: 0 }, { time: 36, event: 0 }, { time: 40, event: 0 },
    ],
    input.armB ?? [
      { time: 2, event: 1 }, { time: 3, event: 1 }, { time: 5, event: 1 },
      { time: 6, event: 0 }, { time: 8, event: 1 }, { time: 10, event: 1 },
      { time: 11, event: 1 }, { time: 14, event: 1 }, { time: 16, event: 0 },
      { time: 19, event: 1 }, { time: 22, event: 1 }, { time: 25, event: 0 },
    ],
  );

  const rtgs = runIso20022RtgsNetting(
    input.rtgs ?? {
      participants: [
        { bic: 'PROVBGSF', name: 'Provadia Sovereign Settlement Bank', openingBalanceCents: 1_500_000_00n },
        { bic: 'CITIUS33', name: 'Citibank Wholesale Clearing', openingBalanceCents: 1_500_000_00n },
        { bic: 'CHASUS33', name: 'JPMorgan Treasury Services', openingBalanceCents: 1_500_000_00n },
        { bic: 'DEUTDEFF', name: 'Deutsche Euro-RTGS Desk', openingBalanceCents: 1_500_000_00n },
      ],
      pacs008Instructions: [
        { msgId: 'PACS-001', debtorBic: 'PROVBGSF', creditorBic: 'CITIUS33', amountCents: 5_000_000_00n, priority: 1 },
        { msgId: 'PACS-002', debtorBic: 'CITIUS33', creditorBic: 'CHASUS33', amountCents: 4_800_000_00n, priority: 1 },
        { msgId: 'PACS-003', debtorBic: 'CHASUS33', creditorBic: 'DEUTDEFF', amountCents: 5_100_000_00n, priority: 1 },
        { msgId: 'PACS-004', debtorBic: 'DEUTDEFF', creditorBic: 'PROVBGSF', amountCents: 4_900_000_00n, priority: 1 },
      ],
    },
  );

  return {
    ok: biostat.ok && rtgs.ok,
    engine: 'BIOSTAT_ISO20022_RTGS',
    biostat,
    rtgs,
  };
}
