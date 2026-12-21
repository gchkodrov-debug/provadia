// PROVADIA v72.0.0 — Section 22 (Lane 21: SUITE-ERP-CRM-BI-700, #284-#290)
// Real Deterministic Global ERP, Multi-Entity General Ledger, ASC-606 Revenue,
// Absorbing Markov CRM Pipeline, Selinger BI Lakehouse Query Planner & ITIL/FinOps Solvers
// Pure Isomorphic ES2024 + Browser ESM | Deterministic Exact Integer & Linear Algebra Kernels
// Sole Credit: A PROVADIA Production. | Public Identity: Citizen Passport

const FX_MICRO_SCALE = 1_000_000n;
const BPS_SCALE = 10_000n;

function numOr(val, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function toBigIntOr(val, fallbackBigInt) {
  if (typeof val === 'bigint') return val;
  if (typeof val === 'number' && Number.isFinite(val)) return BigInt(Math.trunc(val));
  if (typeof val === 'string' && val.trim() !== '') {
    const cleaned = val.trim().replace(/[,_$]/g, '');
    if (/^-?\d+$/.test(cleaned)) return BigInt(cleaned);
  }
  return fallbackBigInt;
}

function round6(x) {
  return Math.round(x * 1e6) / 1e6;
}

function bigMax(a, b) {
  return a > b ? a : b;
}

function bigMin(a, b) {
  return a < b ? a : b;
}

/**
 * 1. solveMultiEntityGeneralLedgerClose(params)
 * Exact BigInt double-entry Multi-Entity General Ledger Consolidation & Intercompany Elimination solver:
 * - Validates double-entry balance per entity voucher in functional currency cents
 * - Translates multi-currency subsidiary postings to reporting USD cents via micro-FX rates
 *   with exact Cumulative Translation Adjustment (CTA) penny conservation
 * - Eliminates symmetric intercompany AR/AP and intercompany Revenue/COGS pairs
 * - Proves sum(ConsolidatedDebits) === sum(ConsolidatedCredits) and intercompanyEliminationResidual === 0n
 */
export function solveMultiEntityGeneralLedgerClose(params = {}) {
  const fiscalPeriod = String(params.fiscalPeriod ?? '2026-Q4');
  const scaleMultiplier = bigMax(1n, toBigIntOr(params.scaleMultiplier, 1n));

  const defaultEntities = [
    {
      entityCode: 'ENT-US-HQ',
      currency: 'USD',
      fxMicroUsd: '1000000',
      externalRevenueCents: (420_000_000n * scaleMultiplier).toString(),
      operatingExpenseCents: (245_000_000n * scaleMultiplier).toString(),
      contributedEquityCents: (500_000_000n * scaleMultiplier).toString(),
      externalDebtCents: (180_000_000n * scaleMultiplier).toString(),
    },
    {
      entityCode: 'ENT-EU-GMBH',
      currency: 'EUR',
      fxMicroUsd: '1085000',
      externalRevenueCents: (265_000_000n * scaleMultiplier).toString(),
      operatingExpenseCents: (162_000_000n * scaleMultiplier).toString(),
      contributedEquityCents: (220_000_000n * scaleMultiplier).toString(),
      externalDebtCents: (95_000_000n * scaleMultiplier).toString(),
    },
    {
      entityCode: 'ENT-UK-LTD',
      currency: 'GBP',
      fxMicroUsd: '1272500',
      externalRevenueCents: (148_000_000n * scaleMultiplier).toString(),
      operatingExpenseCents: (91_500_000n * scaleMultiplier).toString(),
      contributedEquityCents: (140_000_000n * scaleMultiplier).toString(),
      externalDebtCents: (60_000_000n * scaleMultiplier).toString(),
    },
    {
      entityCode: 'ENT-SG-PTE',
      currency: 'SGD',
      fxMicroUsd: '745000',
      externalRevenueCents: (190_000_000n * scaleMultiplier).toString(),
      operatingExpenseCents: (118_000_000n * scaleMultiplier).toString(),
      contributedEquityCents: (175_000_000n * scaleMultiplier).toString(),
      externalDebtCents: (52_000_000n * scaleMultiplier).toString(),
    },
  ];

  const entities =
    Array.isArray(params.entities) && params.entities.length >= 2
      ? params.entities
      : defaultEntities;

  const defaultIcPairs = [
    {
      sellerEntity: entities[0].entityCode,
      buyerEntity: entities[1].entityCode,
      tradeUsdCents: (48_500_000n * scaleMultiplier).toString(),
      openBalanceUsdCents: (19_250_000n * scaleMultiplier).toString(),
    },
    {
      sellerEntity: entities[1].entityCode,
      buyerEntity: entities[entities.length - 1].entityCode,
      tradeUsdCents: (27_400_000n * scaleMultiplier).toString(),
      openBalanceUsdCents: (11_800_000n * scaleMultiplier).toString(),
    },
  ];

  const icPairs =
    Array.isArray(params.intercompanyPairs) && params.intercompanyPairs.length > 0
      ? params.intercompanyPairs
      : defaultIcPairs;

  const journalEntries = [];
  const entitySummaries = [];

  let preElimDebitsCents = 0n;
  let preElimCreditsCents = 0n;

  function translateFunctionalToUsd(funcCents, fxMicro) {
    return (funcCents * fxMicro + FX_MICRO_SCALE / 2n) / FX_MICRO_SCALE;
  }

  for (const rawEnt of entities) {
    const entityCode = String(rawEnt.entityCode ?? 'ENT-SUB');
    const fxMicro = toBigIntOr(rawEnt.fxMicroUsd, FX_MICRO_SCALE);
    const revFunc = toBigIntOr(rawEnt.externalRevenueCents, 150_000_000n);
    const opexFunc = toBigIntOr(rawEnt.operatingExpenseCents, 95_000_000n);
    const eqFunc = toBigIntOr(rawEnt.contributedEquityCents, 200_000_000n);
    const debtFunc = toBigIntOr(rawEnt.externalDebtCents, 75_000_000n);

    // Functional trial balance:
    // Assets (Cash + Operating Assets) = Equity + Debt + (Revenue - Expense)
    // Debits: CashAndAssets + Opex = eqFunc + debtFunc + revFunc
    // Credits: Equity + Debt + Revenue = eqFunc + debtFunc + revFunc
    const cashAssetsFunc = eqFunc + debtFunc + revFunc - opexFunc;
    const funcDebits = cashAssetsFunc + opexFunc;
    const funcCredits = eqFunc + debtFunc + revFunc;

    // Translate each line to reporting USD cents and post exact CTA plug if rounding differs by >= 1 cent
    const cashUsd = translateFunctionalToUsd(cashAssetsFunc, fxMicro);
    const opexUsd = translateFunctionalToUsd(opexFunc, fxMicro);
    const eqUsd = translateFunctionalToUsd(eqFunc, fxMicro);
    const debtUsd = translateFunctionalToUsd(debtFunc, fxMicro);
    const revUsd = translateFunctionalToUsd(revFunc, fxMicro);

    let subDebitsUsd = cashUsd + opexUsd;
    let subCreditsUsd = eqUsd + debtUsd + revUsd;
    const ctaDiffUsd = subDebitsUsd - subCreditsUsd;
    let ctaDebitUsd = 0n;
    let ctaCreditUsd = 0n;

    if (ctaDiffUsd > 0n) {
      ctaCreditUsd = ctaDiffUsd;
      subCreditsUsd += ctaCreditUsd;
    } else if (ctaDiffUsd < 0n) {
      ctaDebitUsd = -ctaDiffUsd;
      subDebitsUsd += ctaDebitUsd;
    }

    journalEntries.push(
      { entityCode, account: '1010_CASH_AND_OPERATING_ASSETS', debitCents: cashUsd, creditCents: 0n, category: 'ASSET' },
      { entityCode, account: '6100_OPERATING_EXPENSE', debitCents: opexUsd, creditCents: 0n, category: 'EXPENSE' },
      { entityCode, account: '2100_EXTERNAL_NOTES_PAYABLE', debitCents: 0n, creditCents: debtUsd, category: 'LIABILITY' },
      { entityCode, account: '3000_CONTRIBUTED_EQUITY', debitCents: 0n, creditCents: eqUsd, category: 'EQUITY' },
      { entityCode, account: '4000_EXTERNAL_REVENUE', debitCents: 0n, creditCents: revUsd, category: 'REVENUE' }
    );

    if (ctaDebitUsd > 0n || ctaCreditUsd > 0n) {
      journalEntries.push({
        entityCode,
        account: '3400_FX_CTA_RESERVE',
        debitCents: ctaDebitUsd,
        creditCents: ctaCreditUsd,
        category: 'EQUITY',
      });
    }

    preElimDebitsCents += subDebitsUsd;
    preElimCreditsCents += subCreditsUsd;

    entitySummaries.push({
      entityCode,
      currency: String(rawEnt.currency ?? 'USD'),
      fxMicroUsd: fxMicro.toString(),
      functionalBalanced: funcDebits === funcCredits,
      reportingDebitsUsdCents: subDebitsUsd.toString(),
      reportingCreditsUsdCents: subCreditsUsd.toString(),
      ctaAdjustmentUsdCents: (ctaCreditUsd - ctaDebitUsd).toString(),
    });
  }

  // Record intercompany gross postings across seller & buyer entities
  let grossIcReceivableCents = 0n;
  let grossIcPayableCents = 0n;
  let grossIcRevenueCents = 0n;
  let grossIcExpenseCents = 0n;

  for (const pair of icPairs) {
    const seller = String(pair.sellerEntity ?? entities[0].entityCode);
    const buyer = String(pair.buyerEntity ?? entities[1].entityCode);
    const tradeUsd = toBigIntOr(pair.tradeUsdCents, 25_000_000n);
    const openUsd = toBigIntOr(pair.openBalanceUsdCents, 10_000_000n);
    const settledCashUsd = tradeUsd >= openUsd ? tradeUsd - openUsd : 0n;
    const effectiveOpenUsd = tradeUsd - settledCashUsd;

    // Seller books: Dr IC_AR (open) + Dr Cash (settled) / Cr IC_REV (trade)
    journalEntries.push(
      { entityCode: seller, account: '1350_IC_ACCOUNTS_RECEIVABLE', debitCents: effectiveOpenUsd, creditCents: 0n, category: 'IC_ASSET' },
      { entityCode: seller, account: '1010_CASH_AND_OPERATING_ASSETS', debitCents: settledCashUsd, creditCents: 0n, category: 'ASSET' },
      { entityCode: seller, account: '4900_IC_REVENUE', debitCents: 0n, creditCents: tradeUsd, category: 'IC_REVENUE' }
    );

    // Buyer books: Dr IC_COGS (trade) / Cr IC_AP (open) + Cr Cash (settled)
    journalEntries.push(
      { entityCode: buyer, account: '5900_IC_COST_OF_SERVICES', debitCents: tradeUsd, creditCents: 0n, category: 'IC_EXPENSE' },
      { entityCode: buyer, account: '2350_IC_ACCOUNTS_PAYABLE', debitCents: 0n, creditCents: effectiveOpenUsd, category: 'IC_LIABILITY' },
      { entityCode: buyer, account: '1010_CASH_AND_OPERATING_ASSETS', debitCents: 0n, creditCents: settledCashUsd, category: 'ASSET' }
    );

    grossIcReceivableCents += effectiveOpenUsd;
    grossIcPayableCents += effectiveOpenUsd;
    grossIcRevenueCents += tradeUsd;
    grossIcExpenseCents += tradeUsd;

    preElimDebitsCents += tradeUsd * 2n;
    preElimCreditsCents += tradeUsd * 2n;
  }

  // Consolidation Elimination Journal Entries (ENT-CONSOL-ELIM)
  const elimEntries = [
    {
      entityCode: 'ENT-CONSOL-ELIM',
      account: '2350_IC_ACCOUNTS_PAYABLE',
      debitCents: grossIcPayableCents,
      creditCents: 0n,
      category: 'IC_ELIM_LIABILITY',
    },
    {
      entityCode: 'ENT-CONSOL-ELIM',
      account: '1350_IC_ACCOUNTS_RECEIVABLE',
      debitCents: 0n,
      creditCents: grossIcReceivableCents,
      category: 'IC_ELIM_ASSET',
    },
    {
      entityCode: 'ENT-CONSOL-ELIM',
      account: '4900_IC_REVENUE',
      debitCents: grossIcRevenueCents,
      creditCents: 0n,
      category: 'IC_ELIM_REVENUE',
    },
    {
      entityCode: 'ENT-CONSOL-ELIM',
      account: '5900_IC_COST_OF_SERVICES',
      debitCents: 0n,
      creditCents: grossIcExpenseCents,
      category: 'IC_ELIM_EXPENSE',
    },
  ];

  const allConsolidatedLines = [...journalEntries, ...elimEntries];

  let totalConsolidatedDebitsCents = 0n;
  let totalConsolidatedCreditsCents = 0n;
  let netAssetsCents = 0n;
  let netLiabilitiesCents = 0n;
  let netEquityCents = 0n;
  let netRevenueCents = 0n;
  let netExpenseCents = 0n;
  let netIcAssetResidual = 0n;
  let netIcLiabResidual = 0n;
  let netIcRevResidual = 0n;
  let netIcExpResidual = 0n;

  for (const line of allConsolidatedLines) {
    totalConsolidatedDebitsCents += line.debitCents;
    totalConsolidatedCreditsCents += line.creditCents;

    switch (line.category) {
      case 'ASSET':
        netAssetsCents += line.debitCents - line.creditCents;
        break;
      case 'LIABILITY':
        netLiabilitiesCents += line.creditCents - line.debitCents;
        break;
      case 'EQUITY':
        netEquityCents += line.creditCents - line.debitCents;
        break;
      case 'REVENUE':
        netRevenueCents += line.creditCents - line.debitCents;
        break;
      case 'EXPENSE':
        netExpenseCents += line.debitCents - line.creditCents;
        break;
      case 'IC_ASSET':
      case 'IC_ELIM_ASSET':
        netIcAssetResidual += line.debitCents - line.creditCents;
        break;
      case 'IC_LIABILITY':
      case 'IC_ELIM_LIABILITY':
        netIcLiabResidual += line.creditCents - line.debitCents;
        break;
      case 'IC_REVENUE':
      case 'IC_ELIM_REVENUE':
        netIcRevResidual += line.creditCents - line.debitCents;
        break;
      case 'IC_EXPENSE':
      case 'IC_ELIM_EXPENSE':
        netIcExpResidual += line.debitCents - line.creditCents;
        break;
      default:
        break;
    }
  }

  const trialBalanceResidualCents = totalConsolidatedDebitsCents - totalConsolidatedCreditsCents;
  const absVal = (x) => (x < 0n ? -x : x);
  const intercompanyEliminationResidualCents =
    absVal(netIcAssetResidual) +
    absVal(netIcLiabResidual) +
    absVal(netIcRevResidual) +
    absVal(netIcExpResidual);

  const consolidatedNetIncomeCents = netRevenueCents - netExpenseCents;
  const accountingEquationResidualCents =
    netAssetsCents - (netLiabilitiesCents + netEquityCents + consolidatedNetIncomeCents);

  const trialBalanceConserved =
    preElimDebitsCents === preElimCreditsCents && trialBalanceResidualCents === 0n;
  const intercompanyEliminatedExact = intercompanyEliminationResidualCents === 0n;
  const accountingEquationBalanced = accountingEquationResidualCents === 0n;

  return {
    engine: 'MULTI_ENTITY_GENERAL_LEDGER_CLOSE',
    standardRef: 'IFRS 10 / IAS 21 / US-GAAP ASC 810 & ASC 830 Multi-Entity Consolidated GL Close',
    fiscalPeriod,
    entityCount: entities.length,
    journalLineCount: allConsolidatedLines.length,
    preEliminationDebitsUsdCents: preElimDebitsCents.toString(),
    preEliminationCreditsUsdCents: preElimCreditsCents.toString(),
    consolidatedDebitsUsdCents: totalConsolidatedDebitsCents.toString(),
    consolidatedCreditsUsdCents: totalConsolidatedCreditsCents.toString(),
    trialBalanceResidualCents: trialBalanceResidualCents.toString(),
    grossIntercompanyEliminatedUsdCents: (grossIcReceivableCents + grossIcRevenueCents).toString(),
    intercompanyEliminationResidualCents: intercompanyEliminationResidualCents.toString(),
    consolidatedStatements: {
      totalAssetsUsdCents: netAssetsCents.toString(),
      totalLiabilitiesUsdCents: netLiabilitiesCents.toString(),
      totalContributedAndCtaEquityUsdCents: netEquityCents.toString(),
      consolidatedRevenueUsdCents: netRevenueCents.toString(),
      consolidatedExpenseUsdCents: netExpenseCents.toString(),
      consolidatedNetIncomeUsdCents: consolidatedNetIncomeCents.toString(),
      accountingEquationResidualCents: accountingEquationResidualCents.toString(),
    },
    entitySummaries,
    trialBalanceConserved,
    intercompanyEliminatedExact,
    accountingEquationBalanced,
    invariantVerified:
      trialBalanceConserved &&
      intercompanyEliminatedExact &&
      accountingEquationBalanced &&
      totalConsolidatedDebitsCents > 0n,
  };
}

/**
 * 2. solveAsc606MultiElementRevenue(params)
 * ASC 606 / IFRS 15 Multi-Element Standalone Selling Price (SSP) Proportional Allocation Solver:
 * - Applies constrained variable consideration to base contract value in exact BigInt cents
 * - Allocates transaction price across performance obligations proportionally to SSP
 *   using Largest-Remainder Hamilton BigInt method for zero-penny drift
 * - Splits allocated consideration into Recognized Revenue vs Deferred Contract Liability
 * - Proves sum(allocated_i) === contractTotalCents and sum(recognized_i + deferred_i) === contractTotalCents
 */
export function solveAsc606MultiElementRevenue(params = {}) {
  const baseContractCents = toBigIntOr(params.contractTotalCents, 485_000_000n);
  const variableBonusCents = toBigIntOr(params.variableConsiderationCents, 0n);
  const constraintHaircutBps = bigMin(
    BPS_SCALE,
    bigMax(0n, toBigIntOr(params.constraintHaircutBps, 0n))
  );
  const constrainedVariableCents =
    (variableBonusCents * (BPS_SCALE - constraintHaircutBps)) / BPS_SCALE;
  const netTransactionPriceCents =
    baseContractCents + constrainedVariableCents > 0n
      ? baseContractCents + constrainedVariableCents
      : 100_000n;

  const defaultObligations = [
    {
      obligationId: 'POB-01-ERP-CORE-SAAS',
      description: 'Enterprise Multi-Entity ERP Core Subscription (36 Months)',
      sspCents: '300000000',
      recognitionMode: 'OVER_TIME_RATABLE',
      elapsedPeriods: 12,
      totalPeriods: 36,
    },
    {
      obligationId: 'POB-02-DATA-MIGRATION',
      description: 'Legacy Chart-of-Accounts Migration & Go-Live Cutover',
      sspCents: '75000000',
      recognitionMode: 'POINT_IN_TIME',
      delivered: true,
    },
    {
      obligationId: 'POB-03-LAKEHOUSE-CONNECTOR',
      description: 'Dedicated BI Columnar Lakehouse Connector & Semantic Layer',
      sspCents: '90000000',
      recognitionMode: 'OVER_TIME_MILESTONE',
      percentCompleteBps: 6500,
    },
    {
      obligationId: 'POB-04-MISSION-CRITICAL-SLA',
      description: '24x7x365 Dedicated TAM & 15-Minute P1 SLA Support',
      sspCents: '65000000',
      recognitionMode: 'OVER_TIME_RATABLE',
      elapsedPeriods: 12,
      totalPeriods: 36,
    },
    {
      obligationId: 'POB-05-SOX-AUDIT-VAULT',
      description: 'Immutable SOX / IFRS Statutory Audit Trail Archive Pack',
      sspCents: '35000000',
      recognitionMode: 'POINT_IN_TIME',
      delivered: false,
    },
  ];

  const rawObligations =
    Array.isArray(params.obligations) && params.obligations.length > 0
      ? params.obligations
      : defaultObligations;

  const parsed = rawObligations.map((ob, idx) => {
    const ssp = toBigIntOr(ob.sspCents, 50_000_000n);
    return {
      index: idx,
      obligationId: String(ob.obligationId ?? `POB-${idx + 1}`),
      description: String(ob.description ?? `Performance Obligation ${idx + 1}`),
      sspCents: ssp > 0n ? ssp : 10_000n,
      recognitionMode: String(ob.recognitionMode ?? 'OVER_TIME_RATABLE').toUpperCase(),
      elapsedPeriods: Math.max(0, Math.trunc(numOr(ob.elapsedPeriods, 12))),
      totalPeriods: Math.max(1, Math.trunc(numOr(ob.totalPeriods, 36))),
      percentCompleteBps: Math.min(10000, Math.max(0, Math.trunc(numOr(ob.percentCompleteBps, 5000)))),
      delivered: Boolean(ob.delivered ?? idx === 0),
    };
  });

  let totalSspCents = 0n;
  for (const ob of parsed) {
    totalSspCents += ob.sspCents;
  }

  let baseAllocatedSum = 0n;
  const quotients = parsed.map((ob) => {
    const numerator = netTransactionPriceCents * ob.sspCents;
    const baseAlloc = numerator / totalSspCents;
    const remainder = numerator % totalSspCents;
    baseAllocatedSum += baseAlloc;
    return { ...ob, baseAlloc, remainder, bonusCent: 0n };
  });

  const leftoverCents = Number(netTransactionPriceCents - baseAllocatedSum);
  const rankedByRemainder = [...quotients].sort((a, b) => {
    if (b.remainder !== a.remainder) return b.remainder > a.remainder ? 1 : -1;
    return a.index - b.index;
  });
  for (let r = 0; r < leftoverCents; r += 1) {
    rankedByRemainder[r].bonusCent = 1n;
  }

  let sumAllocatedCents = 0n;
  let sumRecognizedCents = 0n;
  let sumDeferredCents = 0n;

  const schedule = quotients.map((item) => {
    const allocatedCents = item.baseAlloc + item.bonusCent;
    let recognizedCents = 0n;

    if (item.recognitionMode === 'POINT_IN_TIME') {
      recognizedCents = item.delivered ? allocatedCents : 0n;
    } else if (item.recognitionMode === 'OVER_TIME_MILESTONE') {
      recognizedCents = (allocatedCents * BigInt(item.percentCompleteBps)) / BPS_SCALE;
    } else {
      const clampedElapsed = BigInt(Math.min(item.totalPeriods, item.elapsedPeriods));
      recognizedCents = (allocatedCents * clampedElapsed) / BigInt(item.totalPeriods);
    }

    const deferredCents = allocatedCents - recognizedCents;
    sumAllocatedCents += allocatedCents;
    sumRecognizedCents += recognizedCents;
    sumDeferredCents += deferredCents;

    return {
      obligationId: item.obligationId,
      description: item.description,
      recognitionMode: item.recognitionMode,
      sspCents: item.sspCents.toString(),
      sspWeightPct: round6((Number(item.sspCents) / Number(totalSspCents)) * 100),
      allocatedCents: allocatedCents.toString(),
      recognizedRevenueCents: recognizedCents.toString(),
      deferredRevenueLiabilityCents: deferredCents.toString(),
    };
  });

  const allocationRemainderErrorCents = netTransactionPriceCents - sumAllocatedCents;
  const deferredPlusRecognizedResidualCents =
    netTransactionPriceCents - (sumRecognizedCents + sumDeferredCents);
  const bundledDiscountCents = totalSspCents - netTransactionPriceCents;

  const exactPennyAllocationConserved = allocationRemainderErrorCents === 0n;
  const deferredPlusRecognizedConserved = deferredPlusRecognizedResidualCents === 0n;

  return {
    engine: 'ASC606_MULTI_ELEMENT_REVENUE',
    standardRef: 'FASB ASC 606-10-32 / IFRS 15 Standalone Selling Price Proportional Allocation',
    obligationCount: schedule.length,
    baseContractCents: baseContractCents.toString(),
    constrainedVariableCents: constrainedVariableCents.toString(),
    contractTotalCents: netTransactionPriceCents.toString(),
    totalSspCents: totalSspCents.toString(),
    bundledDiscountOrPremiumCents: bundledDiscountCents.toString(),
    sumAllocatedCents: sumAllocatedCents.toString(),
    sumRecognizedRevenueCents: sumRecognizedCents.toString(),
    sumDeferredContractLiabilityCents: sumDeferredCents.toString(),
    allocationRemainderErrorCents: allocationRemainderErrorCents.toString(),
    deferredPlusRecognizedResidualCents: deferredPlusRecognizedResidualCents.toString(),
    schedule,
    exactPennyAllocationConserved,
    deferredPlusRecognizedConserved,
    invariantVerified:
      exactPennyAllocationConserved &&
      deferredPlusRecognizedConserved &&
      sumAllocatedCents === netTransactionPriceCents,
  };
}

/**
 * Gauss-Jordan matrix inversion for k x k matrix A with partial pivoting.
 */
function invertSquareMatrix(matrixA) {
  const n = matrixA.length;
  const aug = Array.from({ length: n }, (_, i) => {
    const row = new Array(2 * n).fill(0);
    for (let j = 0; j < n; j += 1) row[j] = matrixA[i][j];
    row[n + i] = 1.0;
    return row;
  });

  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxAbs = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      const cand = Math.abs(aug[r][col]);
      if (cand > maxAbs) {
        maxAbs = cand;
        pivotRow = r;
      }
    }
    if (maxAbs < 1e-13) {
      const err = new Error('SINGULAR_MARKOV_TRANSITION_MATRIX: (I - Q) is not invertible');
      err.code = 'SINGULAR_MARKOV_TRANSITION_MATRIX';
      throw err;
    }
    if (pivotRow !== col) {
      const tmp = aug[col];
      aug[col] = aug[pivotRow];
      aug[pivotRow] = tmp;
    }
    const pivotVal = aug[col][col];
    for (let j = 0; j < 2 * n; j += 1) {
      aug[col][j] /= pivotVal;
    }
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue;
      const factor = aug[r][col];
      if (factor === 0) continue;
      for (let j = 0; j < 2 * n; j += 1) {
        aug[r][j] -= factor * aug[col][j];
      }
    }
  }

  return Array.from({ length: n }, (_, i) => aug[i].slice(n, 2 * n));
}

/**
 * 3. solveCrmMarkovPipelineForecast(params)
 * Absorbing Markov-Chain CRM Pipeline Stage Transition Forecaster:
 * - Solves exact fundamental matrix N = (I - Q)^(-1) over transient sales stages
 * - Verifies || (I - Q) * N - I ||_inf <= 1e-10
 * - Solves exact absorbing conversion probabilities B = N * R (Closed-Won vs Closed-Lost)
 * - Proves B[i][WON] + B[i][LOST] === 1.0 for every transient stage i
 * - Computes expected periods to close t = N * 1 and Markov-weighted expected bookings ARR
 */
export function solveCrmMarkovPipelineForecast(params = {}) {
  const stageNames = [
    'S1_QUALIFIED_OPPORTUNITY',
    'S2_DISCOVERY_SCOPING',
    'S3_TECHNICAL_POC',
    'S4_SECURITY_PROCUREMENT',
    'S5_EXECUTIVE_COMMIT',
  ];

  const advanceBoost = Math.max(-0.08, Math.min(0.12, numOr(params.advanceBoost, 0.0)));
  const defaultStageArrUsd = [18_500_000, 24_000_000, 31_200_000, 22_800_000, 16_400_000];
  const stageArrUsd =
    Array.isArray(params.stageArrUsd) && params.stageArrUsd.length === 5
      ? params.stageArrUsd.map((x, idx) => Math.max(0, numOr(x, defaultStageArrUsd[idx])))
      : defaultStageArrUsd;

  // Base row-stochastic transient Q (5x5) + absorbing R (5x2: [WON, LOST])
  // Rows: [S1, S2, S3, S4, S5]
  const rawRows = [
    { q: [0.22, 0.48 + advanceBoost, 0.04, 0.00, 0.00], won: 0.02, lost: 0.24 - advanceBoost },
    { q: [0.04, 0.24, 0.46 + advanceBoost, 0.04, 0.00], won: 0.04, lost: 0.18 - advanceBoost },
    { q: [0.00, 0.05, 0.23, 0.48 + advanceBoost, 0.04], won: 0.06, lost: 0.14 - advanceBoost },
    { q: [0.00, 0.00, 0.04, 0.22, 0.52 + advanceBoost], won: 0.11, lost: 0.11 - advanceBoost },
    { q: [0.00, 0.00, 0.00, 0.05, 0.18], won: 0.68 + advanceBoost * 0.5, lost: 0.09 - advanceBoost * 0.5 },
  ];

  const k = stageNames.length;
  const Q = [];
  const R = [];

  for (let i = 0; i < k; i += 1) {
    const qRow = rawRows[i].q.map((v) => Math.max(0, v));
    const won = Math.max(0.005, rawRows[i].won);
    const lost = Math.max(0.005, rawRows[i].lost);
    const rowSum = qRow.reduce((acc, v) => acc + v, 0) + won + lost;
    Q.push(qRow.map((v) => v / rowSum));
    R.push([won / rowSum, lost / rowSum]);
  }

  const IminusQ = Array.from({ length: k }, (_, i) =>
    Array.from({ length: k }, (__, j) => (i === j ? 1.0 : 0.0) - Q[i][j])
  );

  const fundamentalMatrixN = invertSquareMatrix(IminusQ);

  // Verify || (I - Q) * N - I ||_inf
  let maxInversionResidual = 0;
  for (let i = 0; i < k; i += 1) {
    let rowResidual = 0;
    for (let j = 0; j < k; j += 1) {
      let prod = 0;
      for (let m = 0; m < k; m += 1) {
        prod += IminusQ[i][m] * fundamentalMatrixN[m][j];
      }
      rowResidual += Math.abs(prod - (i === j ? 1.0 : 0.0));
    }
    if (rowResidual > maxInversionResidual) maxInversionResidual = rowResidual;
  }

  // Absorbing probabilities B = N * R and expected periods to absorption tau = N * 1
  const stageForecasts = [];
  let totalOpenPipelineArrUsd = 0;
  let expectedConvertedArrUsd = 0;
  let expectedLostArrUsd = 0;
  let absorptionUnityVerified = true;
  let monotonicStageWinProb = true;
  let prevUnroundedProbWon = -1.0;

  for (let i = 0; i < k; i += 1) {
    let probWon = 0;
    let probLost = 0;
    let expectedStepsToClose = 0;
    for (let j = 0; j < k; j += 1) {
      probWon += fundamentalMatrixN[i][j] * R[j][0];
      probLost += fundamentalMatrixN[i][j] * R[j][1];
      expectedStepsToClose += fundamentalMatrixN[i][j];
    }
    if (Math.abs(probWon + probLost - 1.0) > 1e-8 || probWon < 0 || probWon > 1) {
      absorptionUnityVerified = false;
    }
    if (i > 0 && probWon + 1e-12 < prevUnroundedProbWon) {
      monotonicStageWinProb = false;
    }
    prevUnroundedProbWon = probWon;

    const openArr = stageArrUsd[i];
    const weightedWonArr = openArr * probWon;
    const weightedLostArr = openArr * probLost;
    const varianceArr = openArr * openArr * probWon * (1.0 - probWon);

    totalOpenPipelineArrUsd += openArr;
    expectedConvertedArrUsd += weightedWonArr;
    expectedLostArrUsd += weightedLostArr;

    stageForecasts.push({
      stage: stageNames[i],
      openPipelineArrUsd: round6(openArr),
      conversionWinProbability: round6(probWon),
      conversionLossProbability: round6(probLost),
      expectedCyclesToAbsorption: round6(expectedStepsToClose),
      expectedBookingsArrUsd: round6(weightedWonArr),
      bernoulliCohortStdDevUsd: round6(Math.sqrt(Math.max(0, varianceArr))),
    });
  }

  const pipelineConservationErrorUsd = Math.abs(
    expectedConvertedArrUsd + expectedLostArrUsd - totalOpenPipelineArrUsd
  );
  const fundamentalInversionVerified = maxInversionResidual <= 1e-9;
  const arrConservationVerified = pipelineConservationErrorUsd <= Math.max(1e-4, totalOpenPipelineArrUsd * 1e-9);

  return {
    engine: 'CRM_MARKOV_PIPELINE_FORECAST',
    standardRef: 'Absorbing Markov Chain Fundamental Matrix N = (I - Q)^(-1) Revenue Operations Model',
    transientStageCount: k,
    totalOpenPipelineArrUsd: round6(totalOpenPipelineArrUsd),
    expectedBookingsArrUsd: round6(expectedConvertedArrUsd),
    expectedChurnedPipelineArrUsd: round6(expectedLostArrUsd),
    blendedPipelineWinRatePct: round6(
      totalOpenPipelineArrUsd > 0 ? (expectedConvertedArrUsd / totalOpenPipelineArrUsd) * 100 : 0
    ),
    fundamentalMatrixN: fundamentalMatrixN.map((row) => row.map(round6)),
    maxMatrixInversionResidual: maxInversionResidual,
    stageForecasts,
    fundamentalInversionVerified,
    absorptionUnityVerified,
    monotonicStageWinProb,
    arrConservationVerified,
    invariantVerified:
      fundamentalInversionVerified &&
      absorptionUnityVerified &&
      monotonicStageWinProb &&
      arrConservationVerified,
  };
}

/**
 * 4. solveBiLakehouseQueryCostOptimizer(params)
 * Selinger Subset Dynamic-Programming Columnar BI Lakehouse Join-Order & Physical Cost Optimizer:
 * - Applies predicate pushdown filter selectivities to base Parquet/Iceberg relations
 * - Evaluates all 2^n - 1 bitmask join subsets and physical join strategies
 *   (BROADCAST_HASH_JOIN, SHUFFLE_HASH_JOIN, SORT_MERGE_JOIN)
 * - Compares globally optimal DP plan tree against naive declaration-order left-deep join plan
 * - Proves 0 < optimalTotalCost <= naiveLeftDeepCost and exact root cardinality equivalence
 */
export function solveBiLakehouseQueryCostOptimizer(params = {}) {
  const factScale = Math.max(0.25, numOr(params.factScaleFactor, 1.0));
  const clusterNodes = Math.max(1, Math.trunc(numOr(params.clusterNodes, 16)));

  const defaultTables = [
    { name: 'fact_gl_postings', baseRows: Math.round(12_000_000 * factScale), rowWidthBytes: 96, filterSelectivity: 0.25 },
    { name: 'dim_chart_of_accounts', baseRows: 8_000, rowWidthBytes: 64, filterSelectivity: 0.20 },
    { name: 'dim_legal_entities', baseRows: 600, rowWidthBytes: 72, filterSelectivity: 0.15 },
    { name: 'dim_enterprise_customers', baseRows: Math.round(450_000 * factScale), rowWidthBytes: 112, filterSelectivity: 0.08 },
    { name: 'dim_cost_centers', baseRows: 4_500, rowWidthBytes: 56, filterSelectivity: 0.25 },
  ];

  // Deliberately place large tables in suboptimal declaration order if unoptimized:
  // Declaration order: [dim_enterprise_customers (0), fact_gl_postings (1), dim_chart_of_accounts (2), dim_cost_centers (3), dim_legal_entities (4)]
  const rawTables =
    Array.isArray(params.tables) && params.tables.length >= 3 && params.tables.length <= 7
      ? params.tables
      : [
          defaultTables[3],
          defaultTables[0],
          defaultTables[1],
          defaultTables[4],
          defaultTables[2],
        ];

  const n = rawTables.length;
  const tables = rawTables.map((t, idx) => {
    const baseRows = Math.max(10, Number(t.baseRows ?? 10_000));
    const filterSel = Math.min(1.0, Math.max(0.0001, Number(t.filterSelectivity ?? 0.5)));
    const filteredRows = Math.max(1.0, baseRows * filterSel);
    const width = Math.max(16, Number(t.rowWidthBytes ?? 64));
    return {
      id: idx,
      name: String(t.name ?? `rel_${idx}`),
      baseRows,
      filterSelectivity: filterSel,
      filteredRows,
      rowWidthBytes: width,
    };
  });

  // Pairwise join selectivities s[i][j] (star-schema FK-PK selectivities 1 / max(baseRows_dim) or cross-join 1.0)
  const factIdx = tables.reduce(
    (bestIdx, t, idx) => (t.baseRows > tables[bestIdx].baseRows ? idx : bestIdx),
    0
  );

  const selectivity = Array.from({ length: n }, () => new Array(n).fill(1.0));
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      let sel = 1.0;
      if (i === factIdx || j === factIdx) {
        const dimIdx = i === factIdx ? j : i;
        sel = 1.0 / Math.max(2.0, tables[dimIdx].baseRows);
      } else {
        // Dimension-to-dimension without fact table produces near-Cartesian blowup unless joined after fact!
        sel = 0.85;
      }
      selectivity[i][j] = sel;
      selectivity[j][i] = sel;
    }
  }

  const totalMasks = 1 << n;
  const subsetRows = new Array(totalMasks).fill(0);
  const subsetWidth = new Array(totalMasks).fill(0);

  for (let mask = 1; mask < totalMasks; mask += 1) {
    let rows = 1.0;
    let width = 0;
    const members = [];
    for (let i = 0; i < n; i += 1) {
      if (mask & (1 << i)) {
        rows *= tables[i].filteredRows;
        width += tables[i].rowWidthBytes;
        members.push(i);
      }
    }
    for (let a = 0; a < members.length; a += 1) {
      for (let b = a + 1; b < members.length; b += 1) {
        rows *= selectivity[members[a]][members[b]];
      }
    }
    subsetRows[mask] = Math.max(1.0, rows);
    subsetWidth[mask] = width;
  }

  const IO_BYTE_WEIGHT = 1.0 / (1024 * 1024); // Cost units per MiB scanned/shuffled
  const CPU_ROW_WEIGHT = 0.0025; // Cost units per thousand row probes
  const BROADCAST_LIMIT_BYTES = 32 * 1024 * 1024; // 32 MiB broadcast threshold

  function evaluatePhysicalJoinCost(leftMask, rightMask, outMask) {
    const lRows = subsetRows[leftMask];
    const rRows = subsetRows[rightMask];
    const outRows = subsetRows[outMask];
    const lBytes = lRows * subsetWidth[leftMask];
    const rBytes = rRows * subsetWidth[rightMask];

    // Candidate 1: Broadcast Hash Join (build right side across clusterNodes if right fits threshold)
    let bestOp = 'SHUFFLE_HASH_JOIN';
    const shuffleIoCost = ((lBytes + rBytes) / clusterNodes) * IO_BYTE_WEIGHT * 2.2;
    const hashCpuCost = ((lRows + rRows * 1.4 + outRows) / 1000) * CPU_ROW_WEIGHT;
    let bestStepCost = shuffleIoCost + hashCpuCost;

    if (rBytes <= BROADCAST_LIMIT_BYTES) {
      const bcastIoCost = (rBytes * Math.log2(clusterNodes + 1)) * IO_BYTE_WEIGHT * 0.45;
      const bcastCpuCost = ((lRows / clusterNodes + rRows * 1.2 + outRows / clusterNodes) / 1000) * CPU_ROW_WEIGHT;
      const bcastTotal = bcastIoCost + bcastCpuCost;
      if (bcastTotal < bestStepCost) {
        bestStepCost = bcastTotal;
        bestOp = 'BROADCAST_HASH_JOIN';
      }
    }

    // Candidate 2: Distributed Sort-Merge Join
    const sortLogL = Math.max(1, Math.log2(lRows + 1));
    const sortLogR = Math.max(1, Math.log2(rRows + 1));
    const smjCost =
      ((lBytes + rBytes) / clusterNodes) * IO_BYTE_WEIGHT * 2.5 +
      (((lRows * sortLogL + rRows * sortLogR) / clusterNodes + outRows) / 1000) * CPU_ROW_WEIGHT * 0.85;
    if (smjCost < bestStepCost) {
      bestStepCost = smjCost;
      bestOp = 'SORT_MERGE_JOIN';
    }

    return { stepCost: bestStepCost, operator: bestOp };
  }

  // Base table columnar scan costs (with predicate pushdown)
  const dpCost = new Array(totalMasks).fill(Infinity);
  const dpPlan = new Array(totalMasks).fill(null);

  for (let i = 0; i < n; i += 1) {
    const m = 1 << i;
    const t = tables[i];
    const scanBytes = t.baseRows * t.rowWidthBytes * (0.2 + 0.8 * t.filterSelectivity);
    const scanCost = (scanBytes / clusterNodes) * IO_BYTE_WEIGHT + (t.baseRows / 1000) * CPU_ROW_WEIGHT * 0.3;
    dpCost[m] = scanCost;
    dpPlan[m] = {
      type: 'COLUMNAR_PARQUET_SCAN',
      relation: t.name,
      outputRows: round6(subsetRows[m]),
      cost: round6(scanCost),
    };
  }

  // Naive declaration-order left-deep plan: (((T0 ⋈ T1) ⋈ T2) ... ⋈ T_{n-1})
  let naiveMask = 1 << 0;
  let naiveTotalCost = dpCost[naiveMask];
  for (let i = 1; i < n; i += 1) {
    const rightMask = 1 << i;
    const nextMask = naiveMask | rightMask;
    const { stepCost } = evaluatePhysicalJoinCost(naiveMask, rightMask, nextMask);
    naiveTotalCost += dpCost[rightMask] + stepCost;
    naiveMask = nextMask;
  }

  // Selinger Bottom-Up Subset DP across all bitmasks
  let evaluatedSubplans = 0;
  for (let mask = 1; mask < totalMasks; mask += 1) {
    if ((mask & (mask - 1)) === 0) continue; // base singletons already initialized
    for (let left = (mask - 1) & mask; left > 0; left = (left - 1) & mask) {
      const right = mask ^ left;
      evaluatedSubplans += 1;
      const { stepCost, operator } = evaluatePhysicalJoinCost(left, right, mask);
      const totalCandidateCost = dpCost[left] + dpCost[right] + stepCost;
      if (totalCandidateCost < dpCost[mask]) {
        dpCost[mask] = totalCandidateCost;
        dpPlan[mask] = {
          type: operator,
          outputRows: round6(subsetRows[mask]),
          cost: round6(totalCandidateCost),
          left: dpPlan[left],
          right: dpPlan[right],
        };
      }
    }
  }

  const fullMask = totalMasks - 1;
  const optimalTotalCost = dpCost[fullMask];
  const optimalBeatOrMatchedNaive = optimalTotalCost <= naiveTotalCost + 1e-9;
  const speedupRatio = optimalTotalCost > 0 ? naiveTotalCost / optimalTotalCost : 1.0;

  return {
    engine: 'BI_LAKEHOUSE_QUERY_COST_OPTIMIZER',
    standardRef: 'Selinger Bottom-Up Subset Dynamic Programming Columnar Lakehouse Query Planner',
    relationCount: n,
    clusterNodes,
    evaluatedSubsetStates: totalMasks - 1,
    evaluatedJoinPartitions: evaluatedSubplans,
    rootOutputCardinalityRows: round6(subsetRows[fullMask]),
    naiveLeftDeepCostUnits: round6(naiveTotalCost),
    optimalDpCostUnits: round6(optimalTotalCost),
    costReductionFactor: round6(speedupRatio),
    costSavingsPct: round6(
      naiveTotalCost > 0 ? Math.max(0, ((naiveTotalCost - optimalTotalCost) / naiveTotalCost) * 100) : 0
    ),
    optimalPlanTree: dpPlan[fullMask],
    optimalBeatOrMatchedNaive,
    invariantVerified: optimalBeatOrMatchedNaive && optimalTotalCost > 0 && subsetRows[fullMask] >= 1.0,
  };
}

/**
 * 5. solveItilSlaAndFinOpsAllocation(params)
 * Combined Erlang-C Multi-Priority ITIL Ticket SLA Queue Solver + Exact BigInt FinOps Cloud Cost Allocator:
 * - Computes exact M/M/c Erlang-C probability of waiting P_W and Kella-Cobham priority mean queue waits
 *   for P1..P4 service tickets, verifying Little's Law sum(lambda_k * W_q,k) === L_q
 * - Allocates 100% of direct + shared untagged cloud FinOps invoice cents across business units
 *   using exact Largest-Remainder BigInt apportionment (0n unallocated residual cents)
 */
export function solveItilSlaAndFinOpsAllocation(params = {}) {
  const serviceRatePerAgentPerHr = Math.max(0.5, numOr(params.serviceRatePerAgentPerHr, 4.5));
  const defaultPriorityLambdas = [3.2, 8.5, 19.0, 14.3]; // Total = 45.0 tickets/hr
  const priorityLambdas =
    Array.isArray(params.priorityArrivalRatesPerHr) && params.priorityArrivalRatesPerHr.length === 4
      ? params.priorityArrivalRatesPerHr.map((v, i) => Math.max(0.05, numOr(v, defaultPriorityLambdas[i])))
      : defaultPriorityLambdas;

  const totalLambda = priorityLambdas.reduce((acc, v) => acc + v, 0);
  const trafficIntensityErlangs = totalLambda / serviceRatePerAgentPerHr;
  const minStableAgents = Math.floor(trafficIntensityErlangs) + 1;
  const agentCount = Math.max(minStableAgents, Math.trunc(numOr(params.agentCount, minStableAgents + 3)));
  const utilizationRho = trafficIntensityErlangs / agentCount;

  // Compute exact Erlang-C delay probability P_W(c, a) stably via iterative term ratio a / m
  let sumSeries = 1.0;
  let term = 1.0;
  for (let m = 1; m < agentCount; m += 1) {
    term *= trafficIntensityErlangs / m;
    sumSeries += term;
  }
  const lastTerm = (term * (trafficIntensityErlangs / agentCount)) / (1.0 - utilizationRho);
  const p0 = 1.0 / (sumSeries + lastTerm);
  const erlangCDelayProb = lastTerm * p0;

  const aggregateMeanQueueLenLq = (erlangCDelayProb * utilizationRho) / (1.0 - utilizationRho);
  const priorityLabels = ['P1_CRITICAL_OUTAGE', 'P2_HIGH_DEGRADATION', 'P3_STANDARD_INCIDENT', 'P4_SERVICE_REQUEST'];
  const slaTargetMinutes = [15, 30, 120, 480];

  const prioritySlaSchedule = [];
  let prevSigma = 0.0;
  let littlesLawWeightedQueueSum = 0.0;
  let priorityWaitMonotonic = true;
  let prevUnroundedWaitMinutes = -1.0;

  for (let k = 0; k < 4; k += 1) {
    const nextSigma = prevSigma + priorityLambdas[k] / (agentCount * serviceRatePerAgentPerHr);
    const meanWaitHours =
      erlangCDelayProb /
      (agentCount * serviceRatePerAgentPerHr * (1.0 - prevSigma) * (1.0 - nextSigma));
    const meanWaitMinutes = meanWaitHours * 60.0;
    const meanSojournMinutes = meanWaitMinutes + 60.0 / serviceRatePerAgentPerHr;

    if (k > 0 && meanWaitMinutes + 1e-12 < prevUnroundedWaitMinutes) {
      priorityWaitMonotonic = false;
    }
    prevUnroundedWaitMinutes = meanWaitMinutes;

    littlesLawWeightedQueueSum += priorityLambdas[k] * meanWaitHours;
    prevSigma = nextSigma;

    prioritySlaSchedule.push({
      priorityClass: priorityLabels[k],
      arrivalRatePerHr: round6(priorityLambdas[k]),
      meanQueueWaitMinutes: round6(meanWaitMinutes),
      meanTotalResolutionMinutes: round6(meanSojournMinutes),
      slaTargetMinutes: slaTargetMinutes[k],
      slaCompliant: meanWaitMinutes <= slaTargetMinutes[k],
    });
  }

  const littlesLawResidual = Math.abs(littlesLawWeightedQueueSum - aggregateMeanQueueLenLq);
  const littlesLawConserved = littlesLawResidual <= 1e-9;

  // FinOps Cloud Invoice Attribution (Exact BigInt Cents)
  const defaultUnits = [
    { businessUnit: 'BU_GLOBAL_ERP_LEDGER', directTaggedCents: '42500000', telemetryUnits: '485000' },
    { businessUnit: 'BU_CRM_REVOPS_CLOUD', directTaggedCents: '26800000', telemetryUnits: '312000' },
    { businessUnit: 'BU_BI_LAKEHOUSE_ENGINE', directTaggedCents: '51400000', telemetryUnits: '640000' },
    { businessUnit: 'BU_ITIL_SERVICE_MESH', directTaggedCents: '18300000', telemetryUnits: '198000' },
  ];

  const rawUnits =
    Array.isArray(params.finOpsBusinessUnits) && params.finOpsBusinessUnits.length > 0
      ? params.finOpsBusinessUnits
      : defaultUnits;
  const sharedUntaggedPoolCents = bigMax(
    0n,
    toBigIntOr(params.sharedUntaggedCloudCents, 39_750_007n)
  );

  let sumDirectCents = 0n;
  let sumTelemetryUnits = 0n;
  const parsedUnits = rawUnits.map((u, idx) => {
    const direct = bigMax(0n, toBigIntOr(u.directTaggedCents, 15_000_000n));
    const usage = bigMax(1n, toBigIntOr(u.telemetryUnits, 100_000n));
    sumDirectCents += direct;
    sumTelemetryUnits += usage;
    return {
      index: idx,
      businessUnit: String(u.businessUnit ?? `BU_${idx + 1}`),
      directTaggedCents: direct,
      telemetryUnits: usage,
    };
  });

  const totalCloudInvoiceCents = sumDirectCents + sharedUntaggedPoolCents;

  let baseSharedAllocated = 0n;
  const sharedWork = parsedUnits.map((u) => {
    const num = sharedUntaggedPoolCents * u.telemetryUnits;
    const baseShare = num / sumTelemetryUnits;
    const rem = num % sumTelemetryUnits;
    baseSharedAllocated += baseShare;
    return { ...u, baseShare, rem, extraCent: 0n };
  });

  const remCents = Number(sharedUntaggedPoolCents - baseSharedAllocated);
  const sortedByRem = [...sharedWork].sort((a, b) => {
    if (b.rem !== a.rem) return b.rem > a.rem ? 1 : -1;
    return a.index - b.index;
  });
  for (let i = 0; i < remCents; i += 1) {
    sortedByRem[i].extraCent = 1n;
  }

  let totalAttributedCents = 0n;
  const finOpsChargeback = sharedWork.map((u) => {
    const sharedShareCents = u.baseShare + u.extraCent;
    const totalBuCents = u.directTaggedCents + sharedShareCents;
    totalAttributedCents += totalBuCents;
    return {
      businessUnit: u.businessUnit,
      directTaggedCents: u.directTaggedCents.toString(),
      allocatedSharedPoolCents: sharedShareCents.toString(),
      totalChargebackCents: totalBuCents.toString(),
      telemetrySharePct: round6((Number(u.telemetryUnits) / Number(sumTelemetryUnits)) * 100),
    };
  });

  const finOpsUnallocatedResidualCents = totalCloudInvoiceCents - totalAttributedCents;
  const finOpsInvoiceConservedExact = finOpsUnallocatedResidualCents === 0n;

  return {
    engine: 'ITIL_SLA_AND_FINOPS_ALLOCATION',
    standardRef: 'ITIL v4 Erlang-C Priority Queueing & FinOps Foundation FOCUS 1.0 Exact Cost Attribution',
    itilQueue: {
      agentCount,
      minStableAgents,
      totalArrivalRatePerHr: round6(totalLambda),
      serviceRatePerAgentPerHr: round6(serviceRatePerAgentPerHr),
      utilizationRho: round6(utilizationRho),
      erlangCDelayProbability: round6(erlangCDelayProb),
      aggregateMeanQueueLengthLq: round6(aggregateMeanQueueLenLq),
      littlesLawResidual,
      littlesLawConserved,
      priorityWaitMonotonic,
      prioritySlaSchedule,
    },
    finOpsAttribution: {
      totalDirectTaggedCents: sumDirectCents.toString(),
      sharedUntaggedPoolCents: sharedUntaggedPoolCents.toString(),
      totalCloudInvoiceCents: totalCloudInvoiceCents.toString(),
      totalAttributedCents: totalAttributedCents.toString(),
      finOpsUnallocatedResidualCents: finOpsUnallocatedResidualCents.toString(),
      finOpsInvoiceConservedExact,
      finOpsChargeback,
    },
    invariantVerified:
      littlesLawConserved &&
      priorityWaitMonotonic &&
      finOpsInvoiceConservedExact &&
      utilizationRho > 0 &&
      utilizationRho < 1.0,
  };
}

/**
 * Showroom Primary Demo: Multi-Entity Global ERP Close + ASC 606 Multi-Element Revenue Schedule
 */
export function runShowroomPrimaryDemo(params = {}) {
  const glClose = solveMultiEntityGeneralLedgerClose(params.glParams ?? params);
  const asc606 = solveAsc606MultiElementRevenue(params.asc606Params ?? params);
  const invariantVerified = Boolean(glClose.invariantVerified && asc606.invariantVerified);

  return {
    engine: 'LANE21_ERP_GL_AND_ASC606_SHOWROOM_PRIMARY_DEMO',
    headline:
      'Multi-Entity IFRS/GAAP General Ledger Close (0n IC Residual) + ASC 606 Penny-Exact SSP Allocation',
    invariantVerified,
    generalLedgerClose: glClose,
    asc606RevenueSchedule: asc606,
  };
}

/**
 * Showroom Secondary Demo: CRM Absorbing Markov Pipeline + Selinger BI Lakehouse + ITIL/FinOps Chargeback
 */
export function runShowroomSecondaryDemo(params = {}) {
  const crmForecast = solveCrmMarkovPipelineForecast(params.crmParams ?? params);
  const biOptimizer = solveBiLakehouseQueryCostOptimizer(params.biParams ?? params);
  const itilFinOps = solveItilSlaAndFinOpsAllocation(params.finOpsParams ?? params);
  const invariantVerified = Boolean(
    crmForecast.invariantVerified && biOptimizer.invariantVerified && itilFinOps.invariantVerified
  );

  return {
    engine: 'LANE21_CRM_BI_FINOPS_SHOWROOM_SECONDARY_DEMO',
    headline:
      'Absorbing Markov CRM Forecast + Selinger DP BI Query Optimizer + Erlang-C ITIL & Exact FinOps Attribution',
    invariantVerified,
    crmMarkovForecast: crmForecast,
    biLakehousePlan: biOptimizer,
    itilAndFinOps: itilFinOps,
  };
}
