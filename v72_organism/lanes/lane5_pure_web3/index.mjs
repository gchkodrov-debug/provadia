// Lane 5 Pure Web3 Protocol Router & Strict Module Boundary Entrypoint
// Suites #148-#153 & Odd Pure Web3 Suites #155, #157, #159, #161, #163, #165, #167, #169, #171, #173, #175
// A PROVADIA Production.

import crypto from 'node:crypto';
import {
  BPS_DENOMINATOR,
  Q96,
  MIN_TICK,
  MAX_TICK,
  MIN_SQRT_RATIO,
  MAX_SQRT_RATIO,
  bigintSqrt,
  mulDivFloor,
  mulDivCeil,
  ConstantProductAmm,
  tickToSqrtPriceX96,
  sqrtPriceX96ToTick,
  getAmount0Delta,
  getAmount1Delta,
  ConcentratedLiquidityAmm,
  ClobMatchingEngine,
} from './amm_clob_engines.mjs';

import {
  PRICE_SCALE,
  SIZE_SCALE,
  PerpsWaterfallLiquidationEngine,
  lnFixedBigInt,
  expNegFixedBigInt,
  normalCdfFixedBigInt,
  priceOptionBlackScholesBigInt,
  buildSpan16Scenarios,
  SpanPortfolioMarginSolver,
} from './perps_liquidation_margin.mjs';

import {
  RIJNDAEL_IRREDUCIBLE_POLY,
  gfAdd,
  gfSub,
  gfMul,
  gfPow,
  gfInv,
  gfDiv,
  splitSecret,
  reconstructSecret,
  hashPorLeaf,
  hashPorInternalNode,
  MerkleSumPorTree,
  verifyInclusionProof,
  DUAL_REALM_CONSTITUTION,
  AirGapViolationError,
  parseProvadiaCoinAtomic,
  DualRealmAirGapGuard,
} from './crypto_shamir_merkle_airgap.mjs';

export {
  BPS_DENOMINATOR,
  Q96,
  MIN_TICK,
  MAX_TICK,
  MIN_SQRT_RATIO,
  MAX_SQRT_RATIO,
  bigintSqrt,
  mulDivFloor,
  mulDivCeil,
  ConstantProductAmm,
  tickToSqrtPriceX96,
  sqrtPriceX96ToTick,
  getAmount0Delta,
  getAmount1Delta,
  ConcentratedLiquidityAmm,
  ClobMatchingEngine,
  PRICE_SCALE,
  SIZE_SCALE,
  PerpsWaterfallLiquidationEngine,
  lnFixedBigInt,
  expNegFixedBigInt,
  normalCdfFixedBigInt,
  priceOptionBlackScholesBigInt,
  buildSpan16Scenarios,
  SpanPortfolioMarginSolver,
  RIJNDAEL_IRREDUCIBLE_POLY,
  gfAdd,
  gfSub,
  gfMul,
  gfPow,
  gfInv,
  gfDiv,
  splitSecret,
  reconstructSecret,
  hashPorLeaf,
  hashPorInternalNode,
  MerkleSumPorTree,
  verifyInclusionProof,
  DUAL_REALM_CONSTITUTION,
  AirGapViolationError,
  parseProvadiaCoinAtomic,
  DualRealmAirGapGuard,
};

export const LANE5_SOFTWARE_IDS = Object.freeze([
  148, 149, 150, 151, 152, 153,
  155, 157, 159, 161, 163, 165, 167, 169, 171, 173, 175,
]);

const LANE5_SOFTWARE_SET = new Set(LANE5_SOFTWARE_IDS);

export const SUITE_DOMAIN_ANCHORS = Object.freeze({
  148: { suiteCode: 'SUITE-TA-148', primaryOffset: 6, domain: 'DECACORN_POR_AIRGAP_TREASURY' },
  149: { suiteCode: 'SUITE-TA-149', primaryOffset: 0, domain: 'GENESIS_DEFI_CPAMM_TOKEN_OPS' },
  150: { suiteCode: 'SUITE-TA-150', primaryOffset: 5, domain: 'TITAN_MPC_CUSTODY_SHAMIR_PERP' },
  151: { suiteCode: 'SUITE-TA-151', primaryOffset: 6, domain: 'CENTAUR_STABLECOIN_POR_PRIME' },
  152: { suiteCode: 'SUITE-TA-152', primaryOffset: 2, domain: 'IMPERIAL_PERP_L1_CLOB_CORE' },
  153: { suiteCode: 'SUITE-TA-153', primaryOffset: 4, domain: 'SUPERMAN_1B_OPTIONS_SPAN_CLEARING' },
  155: { suiteCode: 'SUITE-TB-155', primaryOffset: 1, domain: 'AUTONOMOUS_PROTOCOL_CLAMM_Q96' },
  157: { suiteCode: 'SUITE-TB-157', primaryOffset: 5, domain: 'ROLLUP_INTENT_ZK_THRESHOLD_COPROCESSOR' },
  159: { suiteCode: 'SUITE-TB-159', primaryOffset: 6, domain: 'SOVEREIGN_L1_STABLECOIN_RWA_POR' },
  161: { suiteCode: 'SUITE-TB-161', primaryOffset: 0, domain: 'FEE_SWITCH_DEX_CPAMM_FIREWALL' },
  163: { suiteCode: 'SUITE-TB-163', primaryOffset: 3, domain: 'SOVEREIGN_PERP_CLOB_HLP_ADL' },
  165: { suiteCode: 'SUITE-TB-165', primaryOffset: 6, domain: 'MULTI_CUSTODIAN_RWA_POR_TREASURY' },
  167: { suiteCode: 'SUITE-TB-167', primaryOffset: 4, domain: 'OPTIONS_PORTFOLIO_MARGIN_SPAN16' },
  169: { suiteCode: 'SUITE-TB-169', primaryOffset: 1, domain: 'SUITE_W3L_100_CONCENTRATED_LIQUIDITY' },
  171: { suiteCode: 'SUITE-TB-171', primaryOffset: 3, domain: 'SUITE_W3R_100_RISK_WATERFALL_ADL' },
  173: { suiteCode: 'SUITE-TB-173', primaryOffset: 2, domain: 'SUITE_W3X_100_EXCHANGE_FIFO_CLOB' },
  175: { suiteCode: 'SUITE-TB-175', primaryOffset: 5, domain: 'SUITE_W3E_100_ENTERPRISE_MPC_AIRGAP' },
});

export const LANE_META = Object.freeze({
  laneId: 5,
  laneKey: 'lane5_pure_web3',
  track: 'PURE_WEB3',
  title: 'Lane 5 — Pure Web3 Cryptographic, AMM, CLOB, Perps Waterfall, SPAN-16, Shamir GF(256), Merkle-Sum PoR & Air-Gap Engines',
  credit: 'A PROVADIA Production.',
  softwareIds: LANE5_SOFTWARE_IDS,
  suiteCount: LANE5_SOFTWARE_IDS.length,
  expectedRegistryModules: 1350,
  engines: Object.freeze([
    'CONSTANT_PRODUCT_AMM',
    'CONCENTRATED_LIQUIDITY_Q64_96',
    'CLOB_FIFO_MATCHING',
    'PERPS_WATERFALL_HLP_ADL',
    'SPAN_16_PORTFOLIO_MARGIN',
    'SHAMIR_GF256_THRESHOLD',
    'MERKLE_SUM_POR_AIRGAP',
  ]),
  airGapConstitution: Object.freeze({
    solanaFile195Scale: '1000000',
    livingCoinNft: '1/1',
    chain777111Id: 777111,
    sealedContractsCount: 22,
    customBridgeFrozen: true,
    signAllowed: false,
  }),
});

function parseExactBigIntParam(raw, fallback, paramName) {
  if (raw === undefined || raw === null) {
    return fallback;
  }
  if (typeof raw === 'bigint') {
    return raw;
  }
  if (typeof raw === 'number') {
    if (!Number.isInteger(raw)) {
      throw new RangeError(`STRICT_MODULE_BOUNDARY: float forbidden for ${paramName}`);
    }
    return BigInt(raw);
  }
  if (typeof raw === 'string' && /^-?\d+$/.test(raw.trim())) {
    return BigInt(raw.trim());
  }
  throw new TypeError(`STRICT_MODULE_BOUNDARY: invalid BigInt input for ${paramName}`);
}

/**
 * Strict Lane 5 Module Boundary Guard:
 * Callable as STRICT_MODULE_BOUNDARY(modOrSoftwareId) AND inspectable as frozen metadata object.
 */
function strictModuleBoundaryGuard(target) {
  if (typeof target === 'number') {
    if (!Number.isInteger(target) || !LANE5_SOFTWARE_SET.has(target)) {
      throw new RangeError(`STRICT_MODULE_BOUNDARY violation: softwareId ${target} is outside Lane 5`);
    }
    return true;
  }
  if (!target || typeof target !== 'object') {
    throw new TypeError('STRICT_MODULE_BOUNDARY violation: module descriptor must be an object or softwareId');
  }
  const swId = Number(target.softwareId);
  if (!Number.isInteger(swId) || !LANE5_SOFTWARE_SET.has(swId)) {
    throw new RangeError(`STRICT_MODULE_BOUNDARY violation: softwareId ${target.softwareId} is not assigned to Lane 5`);
  }
  if (target.track !== undefined && target.track !== 'PURE_WEB3') {
    throw new Error(`STRICT_MODULE_BOUNDARY violation: track ${target.track} !== PURE_WEB3`);
  }
  if (target.slot !== undefined && (!Number.isInteger(target.slot) || target.slot < 1)) {
    throw new RangeError(`STRICT_MODULE_BOUNDARY violation: invalid slot ${target.slot}`);
  }
  return true;
}

Object.assign(strictModuleBoundaryGuard, {
  enforced: true,
  laneId: 5,
  track: 'PURE_WEB3',
  zeroFloats: true,
  allowedSoftwareIds: LANE5_SOFTWARE_IDS,
  isAllowedSoftware: (softwareId) => LANE5_SOFTWARE_SET.has(Number(softwareId)),
  assertSoftwareId: (softwareId) => strictModuleBoundaryGuard(Number(softwareId)),
  assertModule: (mod) => strictModuleBoundaryGuard(mod),
});

export const STRICT_MODULE_BOUNDARY = Object.freeze(strictModuleBoundaryGuard);

const sharedAirGapGuard = new DualRealmAirGapGuard();

function runEngineProfile(profileIndex, softwareId, slot, a, b, moduleId) {
  const absA = a > 0n ? a : 10_000n;
  const absB = b > 0n ? b : 500n;
  const slotBig = BigInt(slot);

  switch (profileIndex) {
    case 0: {
      // 1. Constant-Product AMM (BigInt reserves, bps fee, pro-rata LP mint/burn, k' >= k)
      const feeBps = 25n + (slotBig % 25n); // 25..49 bps
      const amm = new ConstantProductAmm({
        poolId: `CPAMM-${softwareId}-${slot}`,
        feeBps,
        minimumLiquidityLock: 1_000n,
      });
      const r0 = absA * 1_000_000n;
      const r1 = absB * 2_000_000n;
      const mint1 = amm.addLiquidity({ providerId: 'LP_GENESIS', amount0Desired: r0, amount1Desired: r1 });
      const mint2 = amm.addLiquidity({ providerId: 'LP_SECONDARY', amount0Desired: r0 / 4n, amount1Desired: r1 / 4n });
      const swapIn = (r0 / 20n) + slotBig * 1_000n;
      const swapRes = amm.swap({ zeroForOne: (slot & 1) === 1, amountIn: swapIn, traderId: `TRADER_${moduleId}` });
      const burnRes = amm.removeLiquidity({ providerId: 'LP_SECONDARY', shares: mint2.sharesMinted / 2n });

      const ok = swapRes.invariantSatisfied &&
        swapRes.kAfter >= swapRes.kBefore &&
        mint1.sharesMinted > 0n &&
        burnRes.amount0Out > 0n &&
        burnRes.amount1Out > 0n;

      return {
        ok,
        subEngine: 'CONSTANT_PRODUCT_AMM',
        metrics: {
          feeBps: feeBps.toString(),
          amountIn: swapRes.amountIn.toString(),
          amountOut: swapRes.amountOut.toString(),
          kBefore: swapRes.kBefore.toString(),
          kAfter: swapRes.kAfter.toString(),
          invariantSatisfied: swapRes.invariantSatisfied,
        },
      };
    }

    case 1: {
      // 2. Concentrated-Liquidity Q64.96 Multi-Tick Crossing AMM
      const clamm = new ConcentratedLiquidityAmm({
        poolId: `CLAMM-${softwareId}-${slot}`,
        initialTick: 0,
        feeBps: 30n,
      });
      const baseLiq = (absA + absB) * 1_000_000_000n;
      clamm.mintPosition({ owner: 'LP_CORE', tickLower: -120, tickUpper: 120, liquidity: baseLiq });
      clamm.mintPosition({ owner: 'LP_OUTER_DOWN', tickLower: -360, tickUpper: -120, liquidity: baseLiq / 2n });
      clamm.mintPosition({ owner: 'LP_OUTER_UP', tickLower: 120, tickUpper: 360, liquidity: baseLiq / 2n });

      const zeroForOne = (slot & 1) === 0;
      // Size input large enough to cross the +-120 tick boundary into the outer liquidity band
      const crossThreshold = zeroForOne
        ? getAmount0Delta(tickToSqrtPriceX96(-140), Q96, baseLiq, true)
        : getAmount1Delta(Q96, tickToSqrtPriceX96(140), baseLiq, true);
      const swapRes = clamm.swap({
        zeroForOne,
        amountIn: crossThreshold,
      });

      const ok = swapRes.amountOut > 0n &&
        swapRes.crossedTicks.length >= 1 &&
        (zeroForOne
          ? swapRes.sqrtPriceAfterX96 < swapRes.sqrtPriceBeforeX96
          : swapRes.sqrtPriceAfterX96 > swapRes.sqrtPriceBeforeX96);

      return {
        ok,
        subEngine: 'CONCENTRATED_LIQUIDITY_Q64_96',
        metrics: {
          zeroForOne,
          amountInConsumed: swapRes.amountInConsumed.toString(),
          amountOut: swapRes.amountOut.toString(),
          crossedTicks: swapRes.crossedTicks,
          sqrtPriceAfterX96: swapRes.sqrtPriceAfterX96.toString(),
        },
      };
    }

    case 2: {
      // 3. Price-Time Priority (FIFO) CLOB Matching Engine with Self-Trade Rejection
      const clob = new ClobMatchingEngine({
        symbol: `PRV-${softwareId}`,
        makerFeeBps: 2n,
        takerFeeBps: 5n,
      });
      const basePrice = 10_000n + (absB % 1_000n);
      const lotQty = 100n + (absA % 200n);

      clob.submitOrder({ orderId: 'M1', accountId: 'MAKER_ALPHA', side: 'SELL', type: 'LIMIT', price: basePrice, quantity: lotQty });
      clob.submitOrder({ orderId: 'M2', accountId: 'MAKER_BETA', side: 'SELL', type: 'LIMIT', price: basePrice, quantity: lotQty });

      // Self-trade attempt by MAKER_ALPHA must be rejected atomically
      const stpRes = clob.submitOrder({
        orderId: 'STP_TEST',
        accountId: 'MAKER_ALPHA',
        side: 'BUY',
        type: 'LIMIT',
        price: basePrice,
        quantity: 10n,
      });

      // Valid taker partial sweep across M1 (full) and M2 (partial)
      const takerQty = lotQty + (lotQty / 2n);
      const matchRes = clob.submitOrder({
        orderId: 'T1',
        accountId: 'TAKER_GAMMA',
        side: 'BUY',
        type: 'LIMIT',
        price: basePrice,
        quantity: takerQty,
      });
      const snap = clob.getOrderBookSnapshot(5);

      const ok = stpRes.status === 'REJECTED_SELF_TRADE' &&
        stpRes.selfTradePrevented === true &&
        matchRes.status === 'FILLED' &&
        matchRes.fills.length === 2 &&
        matchRes.fills[0].makerOrderId === 'M1' &&
        matchRes.fills[1].makerOrderId === 'M2' &&
        snap.asks[0]?.headOrderId === 'M2';

      return {
        ok,
        subEngine: 'CLOB_FIFO_MATCHING',
        metrics: {
          filledQty: matchRes.filledQty.toString(),
          makerFees: snap.makerFeesCollected.toString(),
          takerFees: snap.takerFeesCollected.toString(),
          selfTradeRejected: stpRes.selfTradePrevented,
          bookCommitmentSha256: snap.bookCommitmentSha256,
        },
      };
    }

    case 3: {
      // 4. Perps Incremental Waterfall Liquidation Engine (Partial + HLP + ADL)
      const engine = new PerpsWaterfallLiquidationEngine({
        insuranceFundBalance: 10_000_000n, // $10 HLP buffer so gap crash triggers HLP + ADL
        maintenanceMarginBps: 500n,
        liquidationPenaltyBps: 100n,
        partialStepBps: 2500n,
      });

      const entryPrice = (100n + (absB % 50n)) * PRICE_SCALE;
      const posSize = (10n + (absA % 20n)) * SIZE_SCALE;
      // 10x leverage initial collateral (10% of entry notional)
      const entryNotional = (posSize * entryPrice) / SIZE_SCALE;
      const collateral = entryNotional / 10n;

      // Severe 14% drop pushes long below bankruptcy price (-10%), triggering HLP + ADL
      const crashMarkPrice = (entryPrice * 8600n) / 10_000n;
      const opposing = [
        {
          accountId: 'SHORT_WHALE_HIGH_LEV',
          side: 'SHORT',
          size: posSize,
          entryPrice: (entryPrice * 10200n) / 10_000n,
          collateral: entryNotional / 12n,
        },
        {
          accountId: 'SHORT_CONSERVATIVE',
          side: 'SHORT',
          size: posSize,
          entryPrice,
          collateral: entryNotional / 2n,
        },
      ];

      const res = engine.executeLiquidationWaterfall({
        position: { accountId: `LONG_${moduleId}`, side: 'LONG', size: posSize, entryPrice, collateral },
        markPrice: crashMarkPrice,
        opposingPositions: opposing,
      });

      const ok = res.systemBadDebtRemaining === 0n &&
        res.hlpAbsorbed === 10_000_000n &&
        res.adlExecutions.length >= 1 &&
        res.adlExecutions[0].counterpartyAccountId === 'SHORT_WHALE_HIGH_LEV';

      return {
        ok,
        subEngine: 'PERPS_WATERFALL_HLP_ADL',
        metrics: {
          status: res.status,
          bankruptcyPrice: res.initialEvaluation.bankruptcyPrice.toString(),
          hlpAbsorbed: res.hlpAbsorbed.toString(),
          adlTopAccount: res.adlExecutions[0]?.counterpartyAccountId ?? 'NONE',
          systemBadDebtRemaining: res.systemBadDebtRemaining.toString(),
        },
      };
    }

    case 4: {
      // 5. Portfolio-Margin 2D Spot-vs-Implied-Volatility (SPAN 16-Scenario) Shock Solver
      const solver = new SpanPortfolioMarginSolver({
        spotScanBps: 1500n,
        ivScanBps: 2500n,
        shortOptionMinBps: 250n,
      });
      const spot = (1000n + (absA % 500n)) * PRICE_SCALE;
      const result = solver.solvePortfolioMargin({
        underlyingSpot: spot,
        legs: [
          { legId: 'DELTA_HEDGE_PERP', instrumentType: 'PERP', quantity: (SIZE_SCALE * 2n) / 10n },
          { legId: 'SHORT_CALL', instrumentType: 'CALL', quantity: -SIZE_SCALE, strike: (spot * 105n) / 100n, timeToExpirySec: 2_592_000n, baseIvBps: 6500n },
          { legId: 'SHORT_PUT', instrumentType: 'PUT', quantity: -SIZE_SCALE, strike: (spot * 95n) / 100n, timeToExpirySec: 2_592_000n, baseIvBps: 6500n },
        ],
      });

      const ok = result.scenarioCount === 16 &&
        result.marginRequired > 0n &&
        result.marginRequired >= result.shortOptionMinimum &&
        result.marginRequired >= result.scanRisk;

      return {
        ok,
        subEngine: 'SPAN_16_PORTFOLIO_MARGIN',
        metrics: {
          scenarioCount: result.scenarioCount,
          scanRisk: result.scanRisk.toString(),
          shortOptionMinimum: result.shortOptionMinimum.toString(),
          marginRequired: result.marginRequired.toString(),
          worstScenarioId: result.worstScenarioId,
          riskAttestationSha256: result.riskAttestationSha256,
        },
      };
    }

    case 5: {
      // 6. Shamir Secret Sharing over GF(2^8) (0x11b) — 3-of-5 Deterministic Split & Lagrange Reconstruct
      const secretBytes = new Uint8Array(
        crypto.createHash('sha256').update(`SSS_SECRET|${moduleId}|${softwareId}|${slot}|${absA}|${absB}`).digest(),
      );
      const shares = splitSecret(secretBytes, 3, 5, {
        deterministicSeed: `SEED|${softwareId}|${slot}|${absA}`,
      });
      // Pick distinct 3-of-5 subset rotated by slot
      const i0 = slot % 5;
      const i1 = (slot + 2) % 5;
      const i2 = (slot + 4) % 5;
      const recovered = reconstructSecret([shares[i0], shares[i1], shares[i2]]);
      const exactMatch = Buffer.compare(Buffer.from(secretBytes), Buffer.from(recovered)) === 0;

      return {
        ok: exactMatch && shares.length === 5,
        subEngine: 'SHAMIR_GF256_THRESHOLD',
        metrics: {
          scheme: '3-of-5_GF256_0x11b',
          subsetIndices: [shares[i0].x, shares[i1].x, shares[i2].x],
          secretCommitment: shares[0].secretCommitment,
          exactMatch,
        },
      };
    }

    default: {
      // 7. Merkle-Sum Proof-of-Reserves (PoR) Tree + Dual-Realm Air-Gap Attestation
      const b0 = absA * 1_000_000n;
      const b1 = absB * 1_000_000n;
      const b2 = (absA + absB) * 500_000n;
      const b3 = slotBig * 1_000_000n;
      const tree = new MerkleSumPorTree([
        { accountId: `CITIZEN_${softwareId}_A`, balance: b0, salt: `${moduleId}_0` },
        { accountId: `CITIZEN_${softwareId}_B`, balance: b1, salt: `${moduleId}_1` },
        { accountId: `CITIZEN_${softwareId}_C`, balance: b2, salt: `${moduleId}_2` },
        { accountId: `CITIZEN_${softwareId}_D`, balance: b3, salt: `${moduleId}_3` },
      ]);
      const targetIdx = slot % 4;
      const proof = tree.generateInclusionProof(targetIdx);
      const porVerified = verifyInclusionProof(proof, tree.rootHash, tree.totalLiabilities);
      const expectedTotal = b0 + b1 + b2 + b3;

      return {
        ok: porVerified && tree.totalLiabilities === expectedTotal,
        subEngine: 'MERKLE_SUM_POR_AIRGAP',
        metrics: {
          rootHash: tree.rootHash,
          totalLiabilities: tree.totalLiabilities.toString(),
          verifiedAccountIndex: targetIdx,
          porVerified,
        },
      };
    }
  }
}

/**
 * Executes a specific Lane 5 Pure Web3 Suite & Slot with live cryptographic/protocol engines.
 */
export function executeLane5Suite(softwareId, slot = 1, input = {}) {
  const swId = Number(softwareId);
  const slotNum = Number(slot);
  STRICT_MODULE_BOUNDARY({ softwareId: swId, slot: slotNum, track: 'PURE_WEB3' });

  const a = parseExactBigIntParam(input.a, 10_000n + BigInt(swId) * 10n + BigInt(slotNum), 'input.a');
  const b = parseExactBigIntParam(input.b, 500n + BigInt(slotNum), 'input.b');
  const moduleId = String(input.moduleId ?? `SW${swId}-SLOT${slotNum}`);

  const anchor = SUITE_DOMAIN_ANCHORS[swId];
  const profileIndex = (anchor.primaryOffset + (slotNum - 1)) % 7;

  const engineOutcome = runEngineProfile(profileIndex, swId, slotNum, a, b, moduleId);

  // Enforce Dual-Realm Air-Gap Check on every Pure Web3 execution
  const realm = (slotNum & 1) === 1 ? 'SOLANA_FILE_195' : 'SOVEREIGN_EVM_777111';
  const airGapReceipt = sharedAirGapGuard.enforceOperation({
    actionType: 'REHEARSAL_ATTEST',
    sourceRealm: realm,
    amountAtomic: (a > 0n ? a : 1n) * 1_000_000n,
  });

  const proofSha256 = crypto
    .createHash('sha256')
    .update(
      `LANE5|${moduleId}|${swId}|${slotNum}|${engineOutcome.subEngine}|${airGapReceipt.attestationSha256}`,
    )
    .digest('hex');

  return {
    ok: Boolean(engineOutcome.ok && airGapReceipt.ok && airGapReceipt.airGapIntact),
    laneId: 5,
    track: 'PURE_WEB3',
    engine: 'WEB3_ZK_FROST',
    subEngine: engineOutcome.subEngine,
    domain: anchor.domain,
    suiteCode: anchor.suiteCode,
    softwareId: swId,
    slot: slotNum,
    moduleId,
    invariant: 'ZERO_FLOATS_EXACT_CONSERVATION',
    airGapIntact: airGapReceipt.airGapIntact,
    customBridgeFrozen: airGapReceipt.customBridgeFrozen,
    signAllowed: airGapReceipt.signAllowed,
    chain777111Contracts: airGapReceipt.sealedContractsCount,
    solanaFile195Scale: '1000000',
    livingCoinNft: airGapReceipt.livingCoinNft,
    metrics: engineOutcome.metrics,
    proofSha256,
  };
}

/**
 * Executes a registry module record from modules_7276_registry.json belonging to Lane 5.
 */
export function executeLaneModule(mod, input = {}) {
  STRICT_MODULE_BOUNDARY(mod);
  const mergedInput = {
    a: input.a ?? mod?.testVector?.a ?? '10000',
    b: input.b ?? mod?.testVector?.b ?? '500',
    moduleId: mod.moduleId,
  };
  return executeLane5Suite(mod.softwareId, mod.slot, mergedInput);
}
