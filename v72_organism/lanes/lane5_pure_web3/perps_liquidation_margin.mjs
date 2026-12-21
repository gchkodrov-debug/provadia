// Lane 5 Pure Web3 Risk Engines — Perps Incremental Waterfall Liquidation (HLP/ADL) & 16-Scenario SPAN Solver
// Pure Node.js ES Module (BigInt + node:crypto, Zero Floating-Point Arithmetic)
// A PROVADIA Production.

import crypto from 'node:crypto';
import { bigintSqrt, BPS_DENOMINATOR } from './amm_clob_engines.mjs';

export const PRICE_SCALE = 1_000_000n; // 1e6 micro-USD quote precision
export const SIZE_SCALE = 1_000_000n;  // 1e6 atomic base contract precision
const FP = 1_000_000_000n;             // 1e9 internal math fixed-point scale
const FP12 = 1_000_000_000_000n;       // 1e12 high-precision logarithm scale
const LN2_FP = 693_147_181n;           // ln(2) * 1e9
const LN2_FP12 = 693_147_180_560n;     // ln(2) * 1e12
const INV_SQRT_2PI_FP = 398_942_280n;  // (1 / sqrt(2*pi)) * 1e9
const SECONDS_PER_YEAR = 31_536_000n;

function assertPositiveBigInt(v, name) {
  if (typeof v !== 'bigint' || v <= 0n) {
    throw new RangeError(`${name} must be a BigInt > 0n`);
  }
}

function assertNonNegativeBigInt(v, name) {
  if (typeof v !== 'bigint' || v < 0n) {
    throw new RangeError(`${name} must be a BigInt >= 0n`);
  }
}

// ============================================================================
// 1. PERPETUAL FUTURES INCREMENTAL WATERFALL LIQUIDATION ENGINE (HLP + ADL)
// ============================================================================

export class PerpsWaterfallLiquidationEngine {
  constructor({
    insuranceFundBalance = 500_000_000_000n, // $500,000 in 1e6 micro-USD
    maintenanceMarginBps = 500n,             // 5.00%
    initialMarginBps = 1000n,                // 10.00%
    liquidationPenaltyBps = 100n,            // 1.00% routed to Insurance Fund / HLP
    partialStepBps = 2500n,                  // 25% incremental partial liquidation slices
    recoveryBufferBps = 550n,                // Target 5.50% margin ratio after partial liquidation
    sizeScale = SIZE_SCALE,
  } = {}) {
    assertNonNegativeBigInt(insuranceFundBalance, 'insuranceFundBalance');
    assertPositiveBigInt(maintenanceMarginBps, 'maintenanceMarginBps');
    assertPositiveBigInt(initialMarginBps, 'initialMarginBps');
    assertNonNegativeBigInt(liquidationPenaltyBps, 'liquidationPenaltyBps');
    assertPositiveBigInt(partialStepBps, 'partialStepBps');
    assertPositiveBigInt(sizeScale, 'sizeScale');
    if (partialStepBps > BPS_DENOMINATOR) {
      throw new RangeError('partialStepBps must be <= 10000n');
    }

    this.insuranceFundBalance = insuranceFundBalance;
    this.maintenanceMarginBps = maintenanceMarginBps;
    this.initialMarginBps = initialMarginBps;
    this.liquidationPenaltyBps = liquidationPenaltyBps;
    this.partialStepBps = partialStepBps;
    this.recoveryBufferBps = recoveryBufferBps >= maintenanceMarginBps
      ? recoveryBufferBps
      : maintenanceMarginBps;
    this.sizeScale = sizeScale;
  }

  /**
   * Evaluates mark-price PnL, notional, equity, maintenance margin ratio, and bankruptcy price.
   */
  evaluatePosition(position, markPrice) {
    assertPositiveBigInt(markPrice, 'markPrice');
    assertPositiveBigInt(position.size, 'position.size');
    assertPositiveBigInt(position.entryPrice, 'position.entryPrice');
    assertNonNegativeBigInt(position.collateral, 'position.collateral');

    const side = String(position.side).toUpperCase();
    if (side !== 'LONG' && side !== 'SHORT') {
      throw new RangeError(`Invalid perp side: ${position.side}`);
    }
    const fundingAccrued = position.fundingAccrued ?? 0n;
    const mmBps = position.maintenanceMarginBps ?? this.maintenanceMarginBps;

    const markNotional = (position.size * markPrice) / this.sizeScale;
    const unrealizedPnl = side === 'LONG'
      ? (position.size * (markPrice - position.entryPrice)) / this.sizeScale
      : (position.size * (position.entryPrice - markPrice)) / this.sizeScale;

    const netCollateral = position.collateral - fundingAccrued;
    const equity = netCollateral + unrealizedPnl;
    const maintenanceMarginReq = (markNotional * mmBps) / BPS_DENOMINATOR;
    const recoveryMarginReq = (markNotional * this.recoveryBufferBps) / BPS_DENOMINATOR;
    const marginRatioBps = markNotional > 0n
      ? (equity * BPS_DENOMINATOR) / markNotional
      : BPS_DENOMINATOR;

    const collateralPerUnit = (netCollateral * this.sizeScale) / position.size;
    let bankruptcyPrice;
    if (side === 'LONG') {
      const rawBk = position.entryPrice - collateralPerUnit;
      bankruptcyPrice = rawBk > 0n ? rawBk : 0n;
    } else {
      const rawBk = position.entryPrice + collateralPerUnit;
      bankruptcyPrice = rawBk > 0n ? rawBk : 0n;
    }

    const isLiquidatable = equity < maintenanceMarginReq;
    const isBankrupt = side === 'LONG'
      ? markPrice <= bankruptcyPrice || equity <= 0n
      : markPrice >= bankruptcyPrice || equity <= 0n;

    return {
      accountId: String(position.accountId ?? 'ACCT_UNKNOWN'),
      side,
      size: position.size,
      entryPrice: position.entryPrice,
      markPrice,
      collateral: position.collateral,
      fundingAccrued,
      markNotional,
      unrealizedPnl,
      equity,
      maintenanceMarginReq,
      recoveryMarginReq,
      marginRatioBps,
      bankruptcyPrice,
      isLiquidatable,
      isBankrupt,
    };
  }

  /**
   * Computes Auto-Deleveraging (ADL) priority scores and 1..5 quantile rankings
   * for opposing profitable counterparty positions:
   *   adlScore = pnlRatio(1e6) * effectiveLeverage(1e6)
   */
  rankAdlCounterparties(liquidatedSide, opposingPositions, markPrice) {
    const requiredSide = liquidatedSide === 'LONG' ? 'SHORT' : 'LONG';
    const eligible = [];

    for (const opp of opposingPositions) {
      if (String(opp.side).toUpperCase() !== requiredSide || opp.size <= 0n) continue;
      const metrics = this.evaluatePosition(opp, markPrice);
      // Only profitable solvent opposing positions enter ADL queue
      if (metrics.unrealizedPnl <= 0n || metrics.equity <= 0n) continue;

      const baseCollateral = opp.collateral > 0n ? opp.collateral : 1n;
      const pnlRatioMicro = (metrics.unrealizedPnl * 1_000_000n) / baseCollateral;
      const effectiveLeverageMicro = (metrics.markNotional * 1_000_000n) / metrics.equity;
      const adlScore = pnlRatioMicro * effectiveLeverageMicro;

      eligible.push({
        accountId: metrics.accountId,
        side: metrics.side,
        size: opp.size,
        entryPrice: opp.entryPrice,
        collateral: opp.collateral,
        unrealizedPnl: metrics.unrealizedPnl,
        equity: metrics.equity,
        markNotional: metrics.markNotional,
        pnlRatioMicro,
        effectiveLeverageMicro,
        adlScore,
      });
    }

    // Sort descending by adlScore, deterministic accountId tie-breaker
    eligible.sort((a, b) => {
      if (a.adlScore !== b.adlScore) return a.adlScore > b.adlScore ? -1 : 1;
      return a.accountId.localeCompare(b.accountId);
    });

    const total = eligible.length;
    return eligible.map((item, idx) => {
      // Top scores get quantile 5 (highest deleverage priority), lowest get quantile 1
      const percentileBps = total === 1
        ? 10_000n
        : ((BigInt(total - idx) * 10_000n) / BigInt(total));
      const quantile = Number(((percentileBps - 1n) * 5n) / 10_000n) + 1;
      return {
        ...item,
        rank: idx + 1,
        percentileBps,
        adlQuantile: Math.min(5, Math.max(1, quantile)),
      };
    });
  }

  /**
   * Executes the 3-stage incremental liquidation waterfall:
   *   Stage 1: Partial-liquidation step sizing (preserves healthy remainder if equity > 0)
   *   Stage 2: Insurance Fund / HLP Child-Vault bad-debt absorption
   *   Stage 3: Auto-Deleveraging (ADL) quantile execution when HLP cannot absorb deficit
   */
  executeLiquidationWaterfall({
    position,
    markPrice,
    opposingPositions = [],
    minStepSize = 1n,
  }) {
    const initialEval = this.evaluatePosition(position, markPrice);
    if (!initialEval.isLiquidatable) {
      return {
        status: 'HEALTHY_NO_ACTION',
        initialEvaluation: initialEval,
        finalPosition: { ...position },
        partialSteps: [],
        hlpAbsorbed: 0n,
        hlpPenaltyCredited: 0n,
        insuranceFundBefore: this.insuranceFundBalance,
        insuranceFundAfter: this.insuranceFundBalance,
        adlQueue: [],
        adlExecutions: [],
        systemBadDebtRemaining: 0n,
      };
    }

    const insuranceFundBefore = this.insuranceFundBalance;
    const workingPos = {
      accountId: initialEval.accountId,
      side: initialEval.side,
      size: position.size,
      entryPrice: position.entryPrice,
      collateral: position.collateral,
      fundingAccrued: position.fundingAccrued ?? 0n,
      maintenanceMarginBps: position.maintenanceMarginBps ?? this.maintenanceMarginBps,
    };

    // Pay off accrued funding into collateral tracking cleanly
    let effectiveCollateral = workingPos.collateral - workingPos.fundingAccrued;
    workingPos.fundingAccrued = 0n;

    const partialSteps = [];
    let hlpPenaltyCredited = 0n;
    let hlpAbsorbed = 0n;
    const adlExecutions = [];

    const rawStepSize = (position.size * this.partialStepBps) / BPS_DENOMINATOR;
    const stepQuantum = rawStepSize > minStepSize ? rawStepSize : minStepSize;

    // STAGE 1: Incremental Partial Liquidation while equity > 0 (not bankrupt)
    if (!initialEval.isBankrupt && initialEval.equity > 0n) {
      while (workingPos.size > 0n) {
        workingPos.collateral = effectiveCollateral > 0n ? effectiveCollateral : 0n;
        const curEval = this.evaluatePosition(workingPos, markPrice);
        if (effectiveCollateral > 0n && curEval.equity >= curEval.recoveryMarginReq) {
          break;
        }
        if (curEval.equity <= 0n) {
          break;
        }

        const sliceSize = workingPos.size <= stepQuantum ? workingPos.size : stepQuantum;
        const sliceNotional = (sliceSize * markPrice) / this.sizeScale;
        const slicePnl = workingPos.side === 'LONG'
          ? (sliceSize * (markPrice - workingPos.entryPrice)) / this.sizeScale
          : (sliceSize * (workingPos.entryPrice - markPrice)) / this.sizeScale;

        const rawPenalty = (sliceNotional * this.liquidationPenaltyBps) / BPS_DENOMINATOR;
        const postPnlCollateral = effectiveCollateral + slicePnl;
        const penaltyPaid = postPnlCollateral <= 0n
          ? 0n
          : (rawPenalty <= postPnlCollateral ? rawPenalty : postPnlCollateral);

        effectiveCollateral = postPnlCollateral - penaltyPaid;
        workingPos.size -= sliceSize;
        this.insuranceFundBalance += penaltyPaid;
        hlpPenaltyCredited += penaltyPaid;

        partialSteps.push({
          stepIndex: partialSteps.length + 1,
          liquidatedSize: sliceSize,
          remainingSize: workingPos.size,
          executionPrice: markPrice,
          slicePnl,
          penaltyToHlp: penaltyPaid,
          remainingCollateral: effectiveCollateral > 0n ? effectiveCollateral : 0n,
        });
      }
    }

    // Check if position still remains and is bankrupt / underwater
    let adlQueue = [];
    let systemBadDebtRemaining = 0n;
    let status = partialSteps.length > 0 && workingPos.size > 0n
      ? 'PARTIALLY_LIQUIDATED_RESTORED'
      : 'FULLY_LIQUIDATED_MARKET';

    if (workingPos.size > 0n) {
      const remPnl = workingPos.side === 'LONG'
        ? (workingPos.size * (markPrice - workingPos.entryPrice)) / this.sizeScale
        : (workingPos.size * (workingPos.entryPrice - markPrice)) / this.sizeScale;
      const remEquity = effectiveCollateral + remPnl;

      if (remEquity <= 0n) {
        // STAGE 2: Insurance Fund / HLP Absorption of Bad Debt
        const totalBadDebt = -remEquity;
        const bankruptcyPrice = initialEval.bankruptcyPrice;

        if (this.insuranceFundBalance >= totalBadDebt) {
          // HLP / Insurance Fund absorbs 100% of the bad debt and takes over position at markPrice
          hlpAbsorbed = totalBadDebt;
          this.insuranceFundBalance -= hlpAbsorbed;
          workingPos.size = 0n;
          effectiveCollateral = 0n;
          status = 'BANKRUPT_HLP_ABSORBED';
        } else {
          // HLP absorbs as much bad debt pro-rata as its balance covers, then STAGE 3: ADL!
          const lossPerUnit = markPrice > bankruptcyPrice
            ? markPrice - bankruptcyPrice
            : bankruptcyPrice - markPrice;

          hlpAbsorbed = this.insuranceFundBalance;
          this.insuranceFundBalance = 0n;
          const residualDeficit = totalBadDebt - hlpAbsorbed;

          // Size covered by HLP before ADL kicks in
          let sizeCoveredByHlp = 0n;
          if (lossPerUnit > 0n && totalBadDebt > 0n) {
            sizeCoveredByHlp = (workingPos.size * hlpAbsorbed) / totalBadDebt;
          }
          let sizeNeedingAdl = workingPos.size - sizeCoveredByHlp;
          if (sizeNeedingAdl <= 0n && residualDeficit > 0n) {
            sizeNeedingAdl = workingPos.size;
          }

          // STAGE 3: Auto-Deleveraging (ADL) across highest-quantile profitable opposing accounts
          adlQueue = this.rankAdlCounterparties(workingPos.side, opposingPositions, markPrice);
          let uncoveredDebt = residualDeficit;

          for (const candidate of adlQueue) {
            if (sizeNeedingAdl <= 0n) break;
            const adlSize = candidate.size <= sizeNeedingAdl ? candidate.size : sizeNeedingAdl;
            // Closing opposing position at liquidated account's bankruptcyPrice instead of markPrice
            // offsets (adlSize * |markPrice - bankruptcyPrice|) / sizeScale of bad debt!
            const debtExtinguished = adlSize === sizeNeedingAdl
              ? uncoveredDebt
              : (uncoveredDebt * adlSize) / sizeNeedingAdl;

            sizeNeedingAdl -= adlSize;
            uncoveredDebt = uncoveredDebt > debtExtinguished ? uncoveredDebt - debtExtinguished : 0n;

            adlExecutions.push({
              counterpartyAccountId: candidate.accountId,
              rank: candidate.rank,
              adlQuantile: candidate.adlQuantile,
              adlScore: candidate.adlScore,
              deleveragedSize: adlSize,
              counterpartyRemainingSize: candidate.size - adlSize,
              executionBankruptcyPrice: bankruptcyPrice,
              badDebtOffset: debtExtinguished,
            });
          }

          workingPos.size = sizeNeedingAdl;
          effectiveCollateral = 0n;
          systemBadDebtRemaining = uncoveredDebt;
          status = systemBadDebtRemaining === 0n ? 'BANKRUPT_HLP_AND_ADL_RESOLVED' : 'UNCOVERED_DEFICIT';
        }
      }
    }

    workingPos.collateral = effectiveCollateral > 0n ? effectiveCollateral : 0n;

    return {
      status,
      initialEvaluation: initialEval,
      finalPosition: workingPos,
      partialSteps,
      hlpPenaltyCredited,
      hlpAbsorbed,
      insuranceFundBefore,
      insuranceFundAfter: this.insuranceFundBalance,
      adlQueue,
      adlExecutions,
      systemBadDebtRemaining,
    };
  }
}

// ============================================================================
// 2. PORTFOLIO-MARGIN 2D SPOT-VS-IV (SPAN-STYLE 16-SCENARIO) SHOCK SOLVER
// ============================================================================

/**
 * Pure-BigInt fixed-point natural logarithm ln(xFp / 1e9) * 1e9. Zero floats.
 */
export function lnFixedBigInt(xFp) {
  assertPositiveBigInt(xFp, 'xFp');
  let m = (xFp * FP12) / FP;
  let k = 0n;
  while (m >= 2n * FP12) {
    m >>= 1n;
    k += 1n;
  }
  while (m < FP12) {
    m <<= 1n;
    k -= 1n;
  }
  // m in [FP12, 2*FP12); u = (m - 1) / (m + 1) in [0, 1/3)
  const u = ((m - FP12) * FP12) / (m + FP12);
  const u2 = (u * u) / FP12;
  let term = u;
  let sum = term;
  for (let denom = 3n; denom <= 13n; denom += 2n) {
    term = (term * u2) / FP12;
    sum += term / denom;
  }
  const lnVal12 = 2n * sum + k * LN2_FP12;
  return lnVal12 / 1000n;
}

/**
 * Pure-BigInt fixed-point negative exponential exp(-zFp / 1e9) * 1e9 for zFp >= 0n.
 * Uses range reduction z = q * ln(2) + r so Taylor series has strictly positive terms.
 */
export function expNegFixedBigInt(zFp) {
  if (zFp <= 0n) return FP;
  const q = zFp / LN2_FP;
  if (q >= 64n) return 0n;
  const r = zFp % LN2_FP;

  let term = FP;
  let expPosR = FP;
  for (let i = 1n; i <= 12n; i++) {
    term = (term * r) / (i * FP);
    if (term === 0n) break;
    expPosR += term;
  }

  const expNegR = (FP * FP) / expPosR;
  return expNegR >> q;
}

/**
 * Pure-BigInt Standard Normal CDF Phi(dFp / 1e9) * 1e9 (Abramowitz & Stegun 7.1.26).
 */
export function normalCdfFixedBigInt(dFp) {
  const absD = dFp < 0n ? -dFp : dFp;
  const halfD2 = (absD * absD) / (2n * FP);
  const pdf = (INV_SQRT_2PI_FP * expNegFixedBigInt(halfD2)) / FP;
  if (pdf === 0n) {
    return dFp >= 0n ? FP : 0n;
  }

  const P_CONST = 231_641_900n;
  const B1 = 319_381_530n;
  const B2 = -356_563_782n;
  const B3 = 1_781_477_937n;
  const B4 = -1_821_255_978n;
  const B5 = 1_330_274_429n;

  const t = (FP * FP) / (FP + (P_CONST * absD) / FP);
  let poly = B5;
  poly = B4 + (poly * t) / FP;
  poly = B3 + (poly * t) / FP;
  poly = B2 + (poly * t) / FP;
  poly = B1 + (poly * t) / FP;
  poly = (poly * t) / FP;

  let tail = (pdf * poly) / FP;
  if (tail < 0n) tail = 0n;
  if (tail > FP / 2n) tail = FP / 2n;

  return dFp >= 0n ? FP - tail : tail;
}

/**
 * Pure-BigInt Black-Scholes European Option Pricer (zero floating-point operations).
 * Prices 1 unit of underlying option in the same scale as spot & strike.
 */
export function priceOptionBlackScholesBigInt({
  isCall,
  spot,
  strike,
  timeToExpirySec,
  ivBps,
  riskFreeBps = 0n,
}) {
  assertPositiveBigInt(spot, 'spot');
  assertPositiveBigInt(strike, 'strike');

  const intrinsicCall = spot > strike ? spot - strike : 0n;
  const intrinsicPut = strike > spot ? strike - spot : 0n;
  if (timeToExpirySec <= 0n || ivBps <= 0n) {
    return isCall ? intrinsicCall : intrinsicPut;
  }

  const ivFp = (ivBps * FP) / BPS_DENOMINATOR;
  const tFpSq = (timeToExpirySec * FP * FP) / SECONDS_PER_YEAR;
  const sqrtTFp = bigintSqrt(tFpSq);
  const volSqrtTFp = (ivFp * sqrtTFp) / FP;
  if (volSqrtTFp <= 0n) {
    return isCall ? intrinsicCall : intrinsicPut;
  }

  const ratioFp = (spot * FP) / strike;
  const lnSK = lnFixedBigInt(ratioFp);
  const rTFp = (riskFreeBps * timeToExpirySec * FP) / (BPS_DENOMINATOR * SECONDS_PER_YEAR);
  const halfVarT = (volSqrtTFp * volSqrtTFp) / (2n * FP);

  const d1 = ((lnSK + rTFp + halfVarT) * FP) / volSqrtTFp;
  const d2 = d1 - volSqrtTFp;

  const discountFactor = rTFp >= 0n ? expNegFixedBigInt(rTFp) : FP;
  const discountedStrike = (strike * discountFactor) / FP;

  const nd1 = normalCdfFixedBigInt(d1);
  const nd2 = normalCdfFixedBigInt(d2);

  let callPrice = (spot * nd1 - discountedStrike * nd2) / FP;
  const lowerBoundCall = spot > discountedStrike ? spot - discountedStrike : 0n;
  if (callPrice < lowerBoundCall) callPrice = lowerBoundCall;

  if (isCall) {
    return callPrice;
  }
  // Exact Put-Call Parity: P = C + K*e^(-rT) - S
  let putPrice = callPrice + discountedStrike - spot;
  if (putPrice < 0n) putPrice = 0n;
  return putPrice;
}

/**
 * Canonical 16-scenario SPAN 2D Spot-vs-Implied-Volatility Risk Array Generator.
 * Scenarios 1..14 scan {0, +-1/3, +-2/3, +-3/3} of spotScanBps against +-ivScanBps at 100% weight.
 * Scenarios 15..16 scan +-extremeMultiplier * spotScanBps at extremeWeightBps (default 35% = 3500 bps).
 */
export function buildSpan16Scenarios({
  spotScanBps = 1500n,      // +-15.00% underlying price scan range
  ivScanBps = 3000n,        // +-30.00% relative or absolute IV shock in bps (e.g. +-30 vol pts = 3000 bps)
  extremeMultiplier = 3n,   // 3x spot scan = +-45.00% extreme move
  extremeWeightBps = 3500n, // 35.00% SPAN tail loss weight
} = {}) {
  const s1 = spotScanBps / 3n;
  const s2 = (spotScanBps * 2n) / 3n;
  const s3 = spotScanBps;
  const sExt = spotScanBps * extremeMultiplier;

  return [
    { scenarioId: 1, label: 'SPOT_0_IV_UP', spotShockBps: 0n, ivShockBps: ivScanBps, weightBps: 10_000n },
    { scenarioId: 2, label: 'SPOT_0_IV_DOWN', spotShockBps: 0n, ivShockBps: -ivScanBps, weightBps: 10_000n },
    { scenarioId: 3, label: 'SPOT_UP_1_3_IV_UP', spotShockBps: s1, ivShockBps: ivScanBps, weightBps: 10_000n },
    { scenarioId: 4, label: 'SPOT_UP_1_3_IV_DOWN', spotShockBps: s1, ivShockBps: -ivScanBps, weightBps: 10_000n },
    { scenarioId: 5, label: 'SPOT_DOWN_1_3_IV_UP', spotShockBps: -s1, ivShockBps: ivScanBps, weightBps: 10_000n },
    { scenarioId: 6, label: 'SPOT_DOWN_1_3_IV_DOWN', spotShockBps: -s1, ivShockBps: -ivScanBps, weightBps: 10_000n },
    { scenarioId: 7, label: 'SPOT_UP_2_3_IV_UP', spotShockBps: s2, ivShockBps: ivScanBps, weightBps: 10_000n },
    { scenarioId: 8, label: 'SPOT_UP_2_3_IV_DOWN', spotShockBps: s2, ivShockBps: -ivScanBps, weightBps: 10_000n },
    { scenarioId: 9, label: 'SPOT_DOWN_2_3_IV_UP', spotShockBps: -s2, ivShockBps: ivScanBps, weightBps: 10_000n },
    { scenarioId: 10, label: 'SPOT_DOWN_2_3_IV_DOWN', spotShockBps: -s2, ivShockBps: -ivScanBps, weightBps: 10_000n },
    { scenarioId: 11, label: 'SPOT_UP_3_3_IV_UP', spotShockBps: s3, ivShockBps: ivScanBps, weightBps: 10_000n },
    { scenarioId: 12, label: 'SPOT_UP_3_3_IV_DOWN', spotShockBps: s3, ivShockBps: -ivScanBps, weightBps: 10_000n },
    { scenarioId: 13, label: 'SPOT_DOWN_3_3_IV_UP', spotShockBps: -s3, ivShockBps: ivScanBps, weightBps: 10_000n },
    { scenarioId: 14, label: 'SPOT_DOWN_3_3_IV_DOWN', spotShockBps: -s3, ivShockBps: -ivScanBps, weightBps: 10_000n },
    { scenarioId: 15, label: 'EXTREME_UP_3X_IV_0', spotShockBps: sExt, ivShockBps: 0n, weightBps: extremeWeightBps },
    { scenarioId: 16, label: 'EXTREME_DOWN_3X_IV_0', spotShockBps: -sExt, ivShockBps: 0n, weightBps: extremeWeightBps },
  ];
}

export class SpanPortfolioMarginSolver {
  constructor({
    spotScanBps = 1500n,
    ivScanBps = 2500n,         // +-25.00% IV shock in bps
    extremeMultiplier = 3n,
    extremeWeightBps = 3500n,
    shortOptionMinBps = 250n,  // 2.50% of underlying spot notional per short option unit
    minIvFloorBps = 500n,      // 5.00% minimum shocked IV floor
    sizeScale = SIZE_SCALE,
    riskFreeBps = 0n,
  } = {}) {
    this.spotScanBps = spotScanBps;
    this.ivScanBps = ivScanBps;
    this.extremeMultiplier = extremeMultiplier;
    this.extremeWeightBps = extremeWeightBps;
    this.shortOptionMinBps = shortOptionMinBps;
    this.minIvFloorBps = minIvFloorBps;
    this.sizeScale = sizeScale;
    this.riskFreeBps = riskFreeBps;
    this.scenarios = buildSpan16Scenarios({
      spotScanBps,
      ivScanBps,
      extremeMultiplier,
      extremeWeightBps,
    });
  }

  _priceLeg(leg, spotPrice, ivShockBps) {
    const type = String(leg.instrumentType).toUpperCase();
    if (type === 'SPOT' || type === 'PERP') {
      return spotPrice;
    }
    if (type !== 'CALL' && type !== 'PUT') {
      throw new RangeError(`Unsupported leg instrumentType: ${leg.instrumentType}`);
    }
    const baseIv = leg.baseIvBps ?? 6000n;
    let shockedIv = baseIv + ivShockBps;
    if (shockedIv < this.minIvFloorBps) {
      shockedIv = this.minIvFloorBps;
    }
    return priceOptionBlackScholesBigInt({
      isCall: type === 'CALL',
      spot: spotPrice,
      strike: leg.strike,
      timeToExpirySec: leg.timeToExpirySec ?? 2_592_000n, // default 30 days
      ivBps: shockedIv,
      riskFreeBps: this.riskFreeBps,
    });
  }

  /**
   * Evaluates a multi-leg portfolio across all 16 Spot-vs-IV SPAN shock scenarios
   * and enforces the short-option minimum charge floor.
   *
   * Each leg: {
   *   legId?: string,
   *   instrumentType: 'SPOT' | 'PERP' | 'CALL' | 'PUT',
   *   quantity: BigInt (signed, scaled by sizeScale; negative = short),
   *   strike?: BigInt (required for CALL/PUT),
   *   timeToExpirySec?: BigInt,
   *   baseIvBps?: BigInt,
   * }
   */
  solvePortfolioMargin({ underlyingSpot, legs }) {
    assertPositiveBigInt(underlyingSpot, 'underlyingSpot');
    if (!Array.isArray(legs) || legs.length === 0) {
      throw new RangeError('legs must be a non-empty Array');
    }

    // Baseline mark valuation of each leg at (underlyingSpot, ivShock = 0)
    const baselineUnitPrices = legs.map((leg) => this._priceLeg(leg, underlyingSpot, 0n));

    // Short-option minimum charge across net short CALL / PUT legs
    let shortOptionMinimum = 0n;
    for (const leg of legs) {
      const type = String(leg.instrumentType).toUpperCase();
      if ((type === 'CALL' || type === 'PUT') && leg.quantity < 0n) {
        const absShortQty = -leg.quantity;
        const shortUnderlyingNotional = (absShortQty * underlyingSpot) / this.sizeScale;
        const legFloor = (shortUnderlyingNotional * this.shortOptionMinBps) / BPS_DENOMINATOR;
        shortOptionMinimum += legFloor;
      }
    }

    let worstScenarioId = 1;
    let maxWeightedLoss = 0n;
    const scenarioEvaluations = [];

    for (const sc of this.scenarios) {
      const rawShockedSpot = (underlyingSpot * (BPS_DENOMINATOR + sc.spotShockBps)) / BPS_DENOMINATOR;
      const shockedSpot = rawShockedSpot > 1n ? rawShockedSpot : 1n;

      let portfolioPnl = 0n;
      for (let i = 0; i < legs.length; i++) {
        const leg = legs[i];
        const shockedUnitPrice = this._priceLeg(leg, shockedSpot, sc.ivShockBps);
        const unitPriceDelta = shockedUnitPrice - baselineUnitPrices[i];
        const legPnl = (leg.quantity * unitPriceDelta) / this.sizeScale;
        portfolioPnl += legPnl;
      }

      const rawLoss = portfolioPnl < 0n ? -portfolioPnl : 0n;
      const weightedLoss = (rawLoss * sc.weightBps) / BPS_DENOMINATOR;
      if (weightedLoss > maxWeightedLoss) {
        maxWeightedLoss = weightedLoss;
        worstScenarioId = sc.scenarioId;
      }

      scenarioEvaluations.push({
        scenarioId: sc.scenarioId,
        label: sc.label,
        spotShockBps: sc.spotShockBps,
        ivShockBps: sc.ivShockBps,
        weightBps: sc.weightBps,
        shockedSpot,
        portfolioPnl,
        rawLoss,
        weightedLoss,
      });
    }

    const scanRisk = maxWeightedLoss;
    const shortOptionFloorApplied = shortOptionMinimum > scanRisk;
    const marginRequired = shortOptionFloorApplied ? shortOptionMinimum : scanRisk;

    const riskHash = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          underlyingSpot: underlyingSpot.toString(),
          scanRisk: scanRisk.toString(),
          shortOptionMinimum: shortOptionMinimum.toString(),
          marginRequired: marginRequired.toString(),
          worstScenarioId,
        }),
      )
      .digest('hex');

    return {
      scenarioCount: scenarioEvaluations.length,
      underlyingSpot,
      scanRisk,
      shortOptionMinimum,
      shortOptionFloorApplied,
      marginRequired,
      worstScenarioId,
      scenarios: scenarioEvaluations,
      riskAttestationSha256: riskHash,
    };
  }
}
