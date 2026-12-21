// A PROVADIA Production.
// Lane 4 Enterprise Solver 1 — ASC-606 / IFRS-15 Exact BigInt 5-Step Revenue Recognition
// & Multi-Period Double-Entry General Ledger Engine (Zero Floating-Point Currency Drift)

const ACCOUNT_CHART = Object.freeze({
  ACCOUNTS_RECEIVABLE: '1100_ACCOUNTS_RECEIVABLE',
  CASH_OPERATING: '1010_CASH_OPERATING',
  CONTRACT_ASSET_UNBILLED: '1350_CONTRACT_ASSET_UNBILLED_AR',
  DEFERRED_REVENUE: '2400_CONTRACT_LIABILITY_DEFERRED_REV',
  REVENUE_POINT_IN_TIME: '4000_REVENUE_POINT_IN_TIME',
  REVENUE_RATABLE_OVER_TIME: '4010_REVENUE_RATABLE_OVER_TIME',
  REVENUE_MILESTONE_OUTPUT: '4020_REVENUE_MILESTONE_OUTPUT',
});

export function toExactBigIntCents(value, fieldName = 'amountCents') {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number') {
    if (!Number.isSafeInteger(value)) {
      throw new TypeError(`${fieldName} must be an exact integer or BigInt (got non-integer ${value})`);
    }
    return BigInt(value);
  }
  if (typeof value === 'string' && /^-?\d+$/.test(value.trim())) {
    return BigInt(value.trim());
  }
  throw new TypeError(`${fieldName} cannot be converted to exact BigInt cents: ${String(value)}`);
}

/**
 * Step 4 of ASC-606 / IFRS-15:
 * Allocates exact BigInt transaction price across multi-element performance obligations
 * proportionally by extended Standalone Selling Price (SSP = unitSspCents * quantity)
 * with exact Largest-Remainder (Hamilton) penny reconciliation.
 *
 * Guarantees: sum(allocations[i].allocatedCents) === totalTransactionPriceCents
 */
export function allocateSspExactBigInt(totalTransactionPriceCents, performanceObligations) {
  const totalCents = toExactBigIntCents(totalTransactionPriceCents, 'totalTransactionPriceCents');
  if (totalCents < 0n) {
    throw new RangeError('totalTransactionPriceCents must be non-negative');
  }
  if (!Array.isArray(performanceObligations) || performanceObligations.length === 0) {
    throw new RangeError('performanceObligations must be a non-empty array');
  }

  const normalized = performanceObligations.map((po, idx) => {
    const unitSspCents = toExactBigIntCents(po.sspCents ?? po.unitSspCents, `po[${idx}].sspCents`);
    const quantity = toExactBigIntCents(po.quantity ?? 1n, `po[${idx}].quantity`);
    if (unitSspCents <= 0n || quantity <= 0n) {
      throw new RangeError(`po[${idx}] must have strictly positive sspCents and quantity`);
    }
    const extendedSspCents = unitSspCents * quantity;
    return {
      index: idx,
      id: String(po.id ?? `PO-${String(idx + 1).padStart(2, '0')}`),
      description: String(po.description ?? `Performance Obligation ${idx + 1}`),
      unitSspCents,
      quantity,
      extendedSspCents,
      recognitionPattern: String(po.recognitionPattern ?? 'RATABLE_OVER_TIME'),
      deliveryPeriod: Number(po.deliveryPeriod ?? po.startPeriod ?? 1),
      startPeriod: Number(po.startPeriod ?? 1),
      durationPeriods: Number(po.durationPeriods ?? 1),
      milestoneWeightsBps: Array.isArray(po.milestoneWeightsBps)
        ? po.milestoneWeightsBps.map((w, mIdx) => ({
            period: Number(w.period ?? (Number(po.startPeriod ?? 1) + mIdx)),
            weight: toExactBigIntCents(w.weight ?? w, `po[${idx}].milestoneWeightsBps[${mIdx}]`),
          }))
        : null,
    };
  });

  const totalExtendedSspCents = normalized.reduce((acc, item) => acc + item.extendedSspCents, 0n);
  if (totalExtendedSspCents <= 0n) {
    throw new RangeError('Total extended SSP must be strictly positive');
  }

  const working = normalized.map((item) => {
    const numerator = totalCents * item.extendedSspCents;
    const floorCents = numerator / totalExtendedSspCents;
    const remainderNumerator = numerator % totalExtendedSspCents;
    return {
      ...item,
      floorCents,
      remainderNumerator,
      remainderPennyAdded: 0n,
      allocatedCents: floorCents,
    };
  });

  const floorSum = working.reduce((acc, item) => acc + item.floorCents, 0n);
  const remainderPennies = Number(totalCents - floorSum);

  if (remainderPennies < 0 || remainderPennies >= working.length) {
    throw new Error(`Unexpected remainder penny count ${remainderPennies}`);
  }

  // Deterministic tie-breaking: largest remainder numerator -> largest extended SSP -> lowest index
  const rankedOrder = [...working].sort((a, b) => {
    if (b.remainderNumerator !== a.remainderNumerator) {
      return b.remainderNumerator > a.remainderNumerator ? 1 : -1;
    }
    if (b.extendedSspCents !== a.extendedSspCents) {
      return b.extendedSspCents > a.extendedSspCents ? 1 : -1;
    }
    return a.index - b.index;
  });

  for (let r = 0; r < remainderPennies; r += 1) {
    rankedOrder[r].remainderPennyAdded = 1n;
    rankedOrder[r].allocatedCents += 1n;
  }

  const allocatedSumCents = working.reduce((acc, item) => acc + item.allocatedCents, 0n);
  const exactAllocationConserved = allocatedSumCents === totalCents;
  if (!exactAllocationConserved) {
    throw new Error(`SSP allocation invariant breach: ${allocatedSumCents} !== ${totalCents}`);
  }

  return {
    totalTransactionPriceCents: totalCents,
    totalExtendedSspCents,
    implicitDiscountOrPremiumCents: totalExtendedSspCents - totalCents,
    remainderPenniesDistributed: remainderPennies,
    exactAllocationConserved,
    obligations: working.map((w) => ({
      id: w.id,
      description: w.description,
      unitSspCents: w.unitSspCents,
      quantity: w.quantity,
      extendedSspCents: w.extendedSspCents,
      floorAllocatedCents: w.floorCents,
      remainderPennyAdded: w.remainderPennyAdded,
      allocatedCents: w.allocatedCents,
      sspShareBps: (w.extendedSspCents * 10_000n) / totalExtendedSspCents,
      recognitionPattern: w.recognitionPattern,
      deliveryPeriod: w.deliveryPeriod,
      startPeriod: w.startPeriod,
      durationPeriods: w.durationPeriods,
      milestoneWeightsBps: w.milestoneWeightsBps,
    })),
  };
}

/**
 * Step 5 of ASC-606 / IFRS-15:
 * Generates exact multi-period point-in-time, ratable over-time, and milestone-based
 * revenue recognition & deferred-revenue rollforward schedules.
 */
export function buildDeferredRevenueSchedule(allocatedObligations, requestedHorizonPeriods = 12) {
  if (!Array.isArray(allocatedObligations) || allocatedObligations.length === 0) {
    throw new RangeError('allocatedObligations must be non-empty');
  }

  let requiredPeriods = Math.max(1, Number(requestedHorizonPeriods) || 1);
  for (const po of allocatedObligations) {
    if (po.recognitionPattern === 'POINT_IN_TIME') {
      if (!Number.isInteger(po.deliveryPeriod) || po.deliveryPeriod < 1) {
        throw new RangeError(`Invalid deliveryPeriod for ${po.id}`);
      }
      requiredPeriods = Math.max(requiredPeriods, po.deliveryPeriod);
    } else if (po.recognitionPattern === 'MILESTONE_OUTPUT' && Array.isArray(po.milestoneWeightsBps)) {
      for (const m of po.milestoneWeightsBps) {
        if (!Number.isInteger(m.period) || m.period < 1) {
          throw new RangeError(`Invalid milestone period for ${po.id}`);
        }
        requiredPeriods = Math.max(requiredPeriods, m.period);
      }
    } else {
      if (!Number.isInteger(po.startPeriod) || po.startPeriod < 1 || !Number.isInteger(po.durationPeriods) || po.durationPeriods < 1) {
        throw new RangeError(`Invalid ratable period bounds for ${po.id}`);
      }
      requiredPeriods = Math.max(requiredPeriods, po.startPeriod + po.durationPeriods - 1);
    }
  }

  // Build per-obligation period matrix [poIndex][period 1..requiredPeriods]
  const perObligationSchedules = allocatedObligations.map((po) => {
    const periodCents = new Array(requiredPeriods).fill(0n);
    const targetCents = toExactBigIntCents(po.allocatedCents, `${po.id}.allocatedCents`);

    if (po.recognitionPattern === 'POINT_IN_TIME') {
      periodCents[po.deliveryPeriod - 1] = targetCents;
    } else if (po.recognitionPattern === 'MILESTONE_OUTPUT' && Array.isArray(po.milestoneWeightsBps) && po.milestoneWeightsBps.length > 0) {
      const totalWeight = po.milestoneWeightsBps.reduce((acc, m) => acc + m.weight, 0n);
      if (totalWeight <= 0n) throw new RangeError(`Milestone weights must sum > 0 for ${po.id}`);
      const buckets = po.milestoneWeightsBps.map((m, idx) => {
        const num = targetCents * m.weight;
        return {
          idx,
          period: m.period,
          cents: num / totalWeight,
          rem: num % totalWeight,
        };
      });
      const remCount = Number(targetCents - buckets.reduce((acc, b) => acc + b.cents, 0n));
      const sorted = [...buckets].sort((a, b) => (b.rem !== a.rem ? (b.rem > a.rem ? 1 : -1) : a.idx - b.idx));
      for (let i = 0; i < remCount; i += 1) {
        sorted[i].cents += 1n;
      }
      for (const b of buckets) {
        periodCents[b.period - 1] += b.cents;
      }
    } else {
      // RATABLE_OVER_TIME: Straight-line amortization with exact penny reconciliation across active periods
      const dur = BigInt(po.durationPeriods);
      const basePerPeriod = targetCents / dur;
      const remainder = Number(targetCents % dur);
      for (let offset = 0; offset < po.durationPeriods; offset += 1) {
        // Standard final-periods penny true-up so earlier periods remain uniform and closing period reconciles to 0n
        const extraPenny = offset >= (po.durationPeriods - remainder) ? 1n : 0n;
        periodCents[po.startPeriod - 1 + offset] += basePerPeriod + extraPenny;
      }
    }

    const recognizedTotal = periodCents.reduce((acc, c) => acc + c, 0n);
    if (recognizedTotal !== targetCents) {
      throw new Error(`Obligation ${po.id} schedule sum ${recognizedTotal} !== ${targetCents}`);
    }

    return {
      obligationId: po.id,
      recognitionPattern: po.recognitionPattern,
      allocatedCents: targetCents,
      periodRecognizedCents: periodCents,
    };
  });

  const totalContractCents = allocatedObligations.reduce((acc, po) => acc + po.allocatedCents, 0n);
  let runningDeferredCents = totalContractCents;
  let cumulativeRecognizedCents = 0n;
  const periodRollforward = [];

  for (let p = 1; p <= requiredPeriods; p += 1) {
    const openingDeferredCents = runningDeferredCents;
    let pointInTimeCents = 0n;
    let ratableOverTimeCents = 0n;
    let milestoneOutputCents = 0n;
    const byObligation = {};

    for (const sched of perObligationSchedules) {
      const amt = sched.periodRecognizedCents[p - 1];
      byObligation[sched.obligationId] = amt;
      if (sched.recognitionPattern === 'POINT_IN_TIME') {
        pointInTimeCents += amt;
      } else if (sched.recognitionPattern === 'MILESTONE_OUTPUT') {
        milestoneOutputCents += amt;
      } else {
        ratableOverTimeCents += amt;
      }
    }

    const recognizedInPeriodCents = pointInTimeCents + ratableOverTimeCents + milestoneOutputCents;
    runningDeferredCents -= recognizedInPeriodCents;
    cumulativeRecognizedCents += recognizedInPeriodCents;

    periodRollforward.push({
      period: p,
      openingDeferredCents,
      pointInTimeRecognizedCents: pointInTimeCents,
      ratableRecognizedCents: ratableOverTimeCents,
      milestoneRecognizedCents: milestoneOutputCents,
      totalRecognizedCents: recognizedInPeriodCents,
      cumulativeRecognizedCents,
      closingDeferredCents: runningDeferredCents,
      byObligation,
    });
  }

  return {
    horizonPeriods: requiredPeriods,
    totalContractCents,
    totalRecognizedCents: cumulativeRecognizedCents,
    finalClosingDeferredCents: runningDeferredCents,
    scheduleFullyAmortized: runningDeferredCents === 0n && cumulativeRecognizedCents === totalContractCents,
    perObligationSchedules,
    periodRollforward,
  };
}

/**
 * Generates and strictly validates Double-Entry General Ledger journal postings.
 * Verifies per-entry balance AND global Trial Balance: sum(Debits) === sum(Credits).
 */
export function validateDoubleEntryLedger(journalEntries) {
  if (!Array.isArray(journalEntries) || journalEntries.length === 0) {
    throw new RangeError('journalEntries must be a non-empty array');
  }

  let totalDebitsCents = 0n;
  let totalCreditsCents = 0n;
  const accountBalances = new Map();
  let allEntriesIndividuallyBalanced = true;

  for (const entry of journalEntries) {
    let entryDebits = 0n;
    let entryCredits = 0n;
    if (!Array.isArray(entry.lines) || entry.lines.length < 2) {
      throw new RangeError(`Journal entry ${entry.entryId} must contain at least 2 posting lines`);
    }
    for (const line of entry.lines) {
      const debit = toExactBigIntCents(line.debitCents ?? 0n, `${entry.entryId}.debitCents`);
      const credit = toExactBigIntCents(line.creditCents ?? 0n, `${entry.entryId}.creditCents`);
      if (debit < 0n || credit < 0n || (debit > 0n && credit > 0n)) {
        throw new RangeError(`Invalid GL line in ${entry.entryId}: debit=${debit}, credit=${credit}`);
      }
      entryDebits += debit;
      entryCredits += credit;
      totalDebitsCents += debit;
      totalCreditsCents += credit;

      const prev = accountBalances.get(line.account) ?? { debitCents: 0n, creditCents: 0n };
      prev.debitCents += debit;
      prev.creditCents += credit;
      accountBalances.set(line.account, prev);
    }
    if (entryDebits !== entryCredits) {
      allEntriesIndividuallyBalanced = false;
    }
  }

  const trialBalance = {};
  for (const [account, totals] of accountBalances.entries()) {
    trialBalance[account] = {
      debitCents: totals.debitCents,
      creditCents: totals.creditCents,
      netDebitMinusCreditCents: totals.debitCents - totals.creditCents,
    };
  }

  const doubleEntryBalanced = allEntriesIndividuallyBalanced && (totalDebitsCents === totalCreditsCents);

  return {
    journalEntryCount: journalEntries.length,
    totalDebitsCents,
    totalCreditsCents,
    imbalanceCents: totalDebitsCents - totalCreditsCents,
    allEntriesIndividuallyBalanced,
    doubleEntryBalanced,
    trialBalance,
  };
}

/**
 * Full 5-Step ASC-606 / IFRS-15 Contract Revenue Recognition & Ledger Posting Engine.
 */
export function runAsc606RevenueEngine(contractInput = {}) {
  const contractId = String(contractInput.contractId ?? 'ASC606-CTR-001');
  const customerId = String(contractInput.customerId ?? 'CUST-ENT-001');
  const collectabilityProbBps = toExactBigIntCents(contractInput.collectabilityProbBps ?? 9500n, 'collectabilityProbBps');
  if (collectabilityProbBps < 5000n || collectabilityProbBps > 10_000n) {
    throw new RangeError(`Step 1 Collectability threshold failed: ${collectabilityProbBps} bps`);
  }

  // Step 3: Transaction Price Determination (Fixed + Constrained Variable Consideration - Upfront Discount)
  const baseConsiderationCents = toExactBigIntCents(
    contractInput.totalTransactionPriceCents ?? contractInput.baseConsiderationCents ?? 120_000_00n,
    'baseConsiderationCents',
  );
  const variableConsiderationCents = toExactBigIntCents(
    contractInput.variableConsiderationCents ?? 0n,
    'variableConsiderationCents',
  );
  const variableConstraintKeepBps = toExactBigIntCents(
    contractInput.variableConstraintKeepBps ?? 10_000n,
    'variableConstraintKeepBps',
  );
  const discountCents = toExactBigIntCents(contractInput.upfrontDiscountCents ?? 0n, 'upfrontDiscountCents');

  const constrainedVariableCents = (variableConsiderationCents * variableConstraintKeepBps) / 10_000n;
  const totalTransactionPriceCents = baseConsiderationCents + constrainedVariableCents - discountCents;
  if (totalTransactionPriceCents < 0n) {
    throw new RangeError('Net transaction price cannot be negative');
  }

  // Step 2 & Step 4: Performance Obligations & Relative SSP Exact Allocation
  const defaultObligations = [
    {
      id: 'PO-LICENSE-ONPREM',
      description: 'Perpetual Core Sovereign Software License',
      sspCents: 45_000_00n,
      quantity: 1n,
      recognitionPattern: 'POINT_IN_TIME',
      deliveryPeriod: 1,
    },
    {
      id: 'PO-SAAS-MAINT-12M',
      description: '12-Month Enterprise Cloud Control-Plane & PCS Support',
      sspCents: 60_000_00n,
      quantity: 1n,
      recognitionPattern: 'RATABLE_OVER_TIME',
      startPeriod: 1,
      durationPeriods: 12,
    },
    {
      id: 'PO-IMPL-SERVICES',
      description: '3-Phase Systems Integration & Cutover Milestones',
      sspCents: 30_000_00n,
      quantity: 1n,
      recognitionPattern: 'MILESTONE_OUTPUT',
      milestoneWeightsBps: [
        { period: 1, weight: 2500n },
        { period: 2, weight: 3500n },
        { period: 3, weight: 4000n },
      ],
    },
  ];

  const obligations = contractInput.performanceObligations ?? defaultObligations;
  const allocation = allocateSspExactBigInt(totalTransactionPriceCents, obligations);

  // Step 5: Amortization Schedule & Double-Entry General Ledger Generation
  const schedule = buildDeferredRevenueSchedule(
    allocation.obligations,
    contractInput.horizonPeriods ?? 12,
  );

  const journalEntries = [];
  const cashCollectedUpfront = Boolean(contractInput.cashCollectedUpfront ?? false);
  const receivableAccount = cashCollectedUpfront
    ? ACCOUNT_CHART.CASH_OPERATING
    : ACCOUNT_CHART.ACCOUNTS_RECEIVABLE;

  if (totalTransactionPriceCents > 0n) {
    journalEntries.push({
      entryId: `${contractId}-JE-000-INCEPTION`,
      period: 0,
      memo: `Contract ${contractId} inception billing (${customerId})`,
      lines: [
        { account: receivableAccount, debitCents: totalTransactionPriceCents, creditCents: 0n },
        { account: ACCOUNT_CHART.DEFERRED_REVENUE, debitCents: 0n, creditCents: totalTransactionPriceCents },
      ],
    });
  }

  for (const row of schedule.periodRollforward) {
    if (row.totalRecognizedCents === 0n) continue;
    const lines = [
      {
        account: ACCOUNT_CHART.DEFERRED_REVENUE,
        debitCents: row.totalRecognizedCents,
        creditCents: 0n,
      },
    ];
    if (row.pointInTimeRecognizedCents > 0n) {
      lines.push({
        account: ACCOUNT_CHART.REVENUE_POINT_IN_TIME,
        debitCents: 0n,
        creditCents: row.pointInTimeRecognizedCents,
      });
    }
    if (row.ratableRecognizedCents > 0n) {
      lines.push({
        account: ACCOUNT_CHART.REVENUE_RATABLE_OVER_TIME,
        debitCents: 0n,
        creditCents: row.ratableRecognizedCents,
      });
    }
    if (row.milestoneRecognizedCents > 0n) {
      lines.push({
        account: ACCOUNT_CHART.REVENUE_MILESTONE_OUTPUT,
        debitCents: 0n,
        creditCents: row.milestoneRecognizedCents,
      });
    }
    journalEntries.push({
      entryId: `${contractId}-JE-P${String(row.period).padStart(2, '0')}`,
      period: row.period,
      memo: `ASC-606 Period ${row.period} revenue recognition for ${contractId}`,
      lines,
    });
  }

  const ledgerValidation = validateDoubleEntryLedger(journalEntries);
  const deferredRevTrial = ledgerValidation.trialBalance[ACCOUNT_CHART.DEFERRED_REVENUE] ?? {
    netDebitMinusCreditCents: 0n,
  };
  const totalCreditedRevenueCents =
    (ledgerValidation.trialBalance[ACCOUNT_CHART.REVENUE_POINT_IN_TIME]?.creditCents ?? 0n) +
    (ledgerValidation.trialBalance[ACCOUNT_CHART.REVENUE_RATABLE_OVER_TIME]?.creditCents ?? 0n) +
    (ledgerValidation.trialBalance[ACCOUNT_CHART.REVENUE_MILESTONE_OUTPUT]?.creditCents ?? 0n);

  const allInvariantsHold =
    allocation.exactAllocationConserved &&
    schedule.scheduleFullyAmortized &&
    ledgerValidation.doubleEntryBalanced &&
    deferredRevTrial.netDebitMinusCreditCents === 0n &&
    totalCreditedRevenueCents === totalTransactionPriceCents;

  return {
    ok: allInvariantsHold,
    engine: 'ASC606_IFRS15_LEDGER',
    contractId,
    customerId,
    step1ContractValid: true,
    step3TransactionPriceCents: totalTransactionPriceCents,
    allocation,
    schedule,
    journalEntries,
    ledgerValidation,
    invariants: {
      exactPennyAllocationSum: allocation.exactAllocationConserved,
      deferredRevenueClosesZero: deferredRevTrial.netDebitMinusCreditCents === 0n,
      scheduleEqualsTransactionPrice: schedule.scheduleFullyAmortized,
      doubleEntryDebitsEqualCredits: ledgerValidation.doubleEntryBalanced,
      revenueLedgerEqualsContractPrice: totalCreditedRevenueCents === totalTransactionPriceCents,
      zeroFloatCurrency: true,
    },
  };
}

export { ACCOUNT_CHART };
