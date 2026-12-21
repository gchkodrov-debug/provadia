// Lane 5 Pure Web3 Verification & Adversarial Invariant Test Suite
// Validates AMM, Q64.96 CLAMM, FIFO CLOB, Perps HLP/ADL Waterfall, SPAN-16 Margin,
// Shamir GF(2^8) 3-of-5, Merkle-Sum PoR, Dual-Realm Air-Gap, and all 1,350 Registry Modules.
// A PROVADIA Production.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  LANE_META,
  LANE5_SOFTWARE_IDS,
  STRICT_MODULE_BOUNDARY,
  Q96,
  PRICE_SCALE,
  SIZE_SCALE,
  ConstantProductAmm,
  ConcentratedLiquidityAmm,
  tickToSqrtPriceX96,
  sqrtPriceX96ToTick,
  getAmount0Delta,
  getAmount1Delta,
  ClobMatchingEngine,
  PerpsWaterfallLiquidationEngine,
  SpanPortfolioMarginSolver,
  gfAdd,
  gfMul,
  gfInv,
  splitSecret,
  reconstructSecret,
  MerkleSumPorTree,
  verifyInclusionProof,
  AirGapViolationError,
  parseProvadiaCoinAtomic,
  DualRealmAirGapGuard,
  executeLane5Suite,
  executeLaneModule,
} from './index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REGISTRY_PATH = '/root/provadia-forge/v72_organism/modules/modules_7276_registry.json';

function testConstantProductAmm() {
  const amm = new ConstantProductAmm({
    poolId: 'VERIFY-CPAMM',
    feeBps: 30n,
    minimumLiquidityLock: 1_000n,
  });

  // 1. Genesis pro-rata mint
  const m1 = amm.addLiquidity({
    providerId: 'ALICE',
    amount0Desired: 1_000_000_000_000n,
    amount1Desired: 4_000_000_000_000n,
  });
  // sqrt(1e12 * 4e12) = 2e12; minus 1000n lock
  assert.equal(m1.sharesMinted, 2_000_000_000_000n - 1_000n);
  assert.equal(amm.totalSupply, 2_000_000_000_000n);

  // 2. Secondary pro-rata mint (exact 25% expansion)
  const m2 = amm.addLiquidity({
    providerId: 'BOB',
    amount0Desired: 250_000_000_000n,
    amount1Desired: 1_000_000_000_000n,
  });
  assert.equal(m2.sharesMinted, 500_000_000_000n);

  // 3. Multi-directional swaps asserting strict x' * y' >= x * y growth from 30 bps fee
  const s1 = amm.swap({ zeroForOne: true, amountIn: 50_000_000_000n, traderId: 'CAROL' });
  assert.equal(s1.invariantSatisfied, true);
  assert.ok(s1.kAfter > s1.kBefore, 'CPAMM invariant k must strictly grow on non-zero fee swap');

  const s2 = amm.swap({ zeroForOne: false, amountIn: 120_000_000_000n, traderId: 'DAVE' });
  assert.equal(s2.invariantSatisfied, true);
  assert.ok(s2.kAfter > s2.kBefore);

  // 4. Pro-rata LP burn conservation
  const b1 = amm.removeLiquidity({ providerId: 'BOB', shares: m2.sharesMinted });
  assert.ok(b1.amount0Out > 0n && b1.amount1Out > 0n);
  assert.equal(amm.getLpBalance('BOB'), 0n);

  return {
    passed: true,
    kInitial: m1.kAfter.toString(),
    kPostSwaps: s2.kAfter.toString(),
    bobBurnOut0: b1.amount0Out.toString(),
    bobBurnOut1: b1.amount1Out.toString(),
  };
}

function testConcentratedLiquidityQ96() {
  assert.equal(tickToSqrtPriceX96(0), Q96);
  assert.equal(sqrtPriceX96ToTick(Q96), 0);
  assert.equal(sqrtPriceX96ToTick(tickToSqrtPriceX96(-240)), -240);
  assert.equal(sqrtPriceX96ToTick(tickToSqrtPriceX96(240)), 240);

  const clamm = new ConcentratedLiquidityAmm({
    poolId: 'VERIFY-CLAMM-Q96',
    initialTick: 0,
    feeBps: 30n,
  });

  const L1 = 50_000_000_000_000n;
  const L2 = 30_000_000_000_000n;
  // Position 1 active around tick 0: [-100, 100) -> L1
  // Position 2 active above tick 100: [100, 300) -> L2
  // Position 3 overlapping [-200, 200) -> L2
  clamm.mintPosition({ owner: 'LP1', tickLower: -100, tickUpper: 100, liquidity: L1 });
  clamm.mintPosition({ owner: 'LP2', tickLower: 100, tickUpper: 300, liquidity: L2 });
  clamm.mintPosition({ owner: 'LP3', tickLower: -200, tickUpper: 200, liquidity: L2 });

  assert.equal(clamm.activeLiquidity, L1 + L2);

  // Swap UP (!zeroForOne, token1 -> token0) far enough to cross tick 100 and tick 200 into [200, 300)
  const dyTo100 = getAmount1Delta(Q96, tickToSqrtPriceX96(100), L1 + L2, true);
  const dy100To200 = getAmount1Delta(tickToSqrtPriceX96(100), tickToSqrtPriceX96(200), L2 + L2, true);
  const dy200To250 = getAmount1Delta(tickToSqrtPriceX96(200), tickToSqrtPriceX96(250), L2, true);
  const grossInUp = ((dyTo100 + dy100To200 + dy200To250) * 10_050n) / 10_000n;

  const upSwap = clamm.swap({ zeroForOne: false, amountIn: grossInUp });
  assert.deepEqual(upSwap.crossedTicks, [100, 200]);
  assert.equal(clamm.activeLiquidity, L2); // Only LP2 covers [200, 300)
  assert.ok(upSwap.tickAfter >= 200 && upSwap.tickAfter < 300);

  // Swap DOWN (zeroForOne, token0 -> token1) crossing back across 200, 100, and -100 into [-200, -100)
  const dxBack = getAmount0Delta(tickToSqrtPriceX96(-150), clamm.sqrtPriceX96, L1 + L2, true) * 2n;
  const downSwap = clamm.swap({
    zeroForOne: true,
    amountIn: dxBack,
    sqrtPriceLimitX96: tickToSqrtPriceX96(-150),
  });
  assert.deepEqual(downSwap.crossedTicks, [200, 100, -100]);
  assert.equal(clamm.activeLiquidity, L2); // Only LP3 covers [-200, -100)

  return {
    passed: true,
    upCrossedTicks: upSwap.crossedTicks,
    downCrossedTicks: downSwap.crossedTicks,
    finalTick: clamm.currentTick,
    finalActiveLiquidity: clamm.activeLiquidity.toString(),
  };
}

function testClobFifoAndStp() {
  const clob = new ClobMatchingEngine({
    symbol: 'PRV-USDC',
    makerFeeBps: 2n,
    takerFeeBps: 5n,
  });

  // Two makers at identical price 50_000n to verify strict FIFO time priority
  clob.submitOrder({ orderId: 'ASK_FIFO_1', accountId: 'ACCT_M1', side: 'SELL', type: 'LIMIT', price: 50_000n, quantity: 100n });
  clob.submitOrder({ orderId: 'ASK_FIFO_2', accountId: 'ACCT_M2', side: 'SELL', type: 'LIMIT', price: 50_000n, quantity: 100n });
  clob.submitOrder({ orderId: 'ASK_HIGHER', accountId: 'ACCT_M3', side: 'SELL', type: 'LIMIT', price: 50_100n, quantity: 100n });

  // 1. POST_ONLY crossing order must be rejected
  const postOnlyRej = clob.submitOrder({
    orderId: 'PO_CROSS',
    accountId: 'ACCT_T1',
    side: 'BUY',
    type: 'POST_ONLY',
    price: 50_000n,
    quantity: 25n,
  });
  assert.equal(postOnlyRej.status, 'REJECTED_POST_ONLY');
  assert.equal(postOnlyRej.filledQty, 0n);

  // 2. Self-trade attempt by ACCT_M1 must be rejected atomically with zero fills
  const selfTrade = clob.submitOrder({
    orderId: 'STP_WASH',
    accountId: 'ACCT_M1',
    side: 'BUY',
    type: 'LIMIT',
    price: 50_000n,
    quantity: 40n,
  });
  assert.equal(selfTrade.status, 'REJECTED_SELF_TRADE');
  assert.equal(selfTrade.selfTradePrevented, true);
  assert.equal(selfTrade.fills.length, 0);

  // 3. Partial fill of head order ASK_FIFO_1 (60 of 100 filled; 40 remains at head!)
  const partialFill = clob.submitOrder({
    orderId: 'BUY_PARTIAL',
    accountId: 'ACCT_T1',
    side: 'BUY',
    type: 'LIMIT',
    price: 50_000n,
    quantity: 60n,
  });
  assert.equal(partialFill.status, 'FILLED');
  assert.equal(partialFill.fills.length, 1);
  assert.equal(partialFill.fills[0].makerOrderId, 'ASK_FIFO_1');
  assert.equal(partialFill.fills[0].makerRemainingQty, 40n);

  // 4. IOC order sweeping remaining 40 of ASK_FIFO_1 + 100 of ASK_FIFO_2, cancelling excess 50 (limit 50_000 < 50_100)
  const iocSweep = clob.submitOrder({
    orderId: 'BUY_IOC',
    accountId: 'ACCT_T2',
    side: 'BUY',
    type: 'IOC',
    price: 50_000n,
    quantity: 190n,
  });
  assert.equal(iocSweep.status, 'PARTIALLY_FILLED_CANCELLED');
  assert.equal(iocSweep.filledQty, 140n);
  assert.equal(iocSweep.restingQty, 0n);
  assert.equal(iocSweep.fills[0].makerOrderId, 'ASK_FIFO_1');
  assert.equal(iocSweep.fills[1].makerOrderId, 'ASK_FIFO_2');
  assert.equal(clob.getBestAsk(), 50_100n);

  return {
    passed: true,
    postOnlyRejected: postOnlyRej.status === 'REJECTED_POST_ONLY',
    selfTradeRejected: selfTrade.selfTradePrevented,
    makerFeesCollected: clob.makerFeesCollected.toString(),
    takerFeesCollected: clob.takerFeesCollected.toString(),
  };
}

function testPerpsWaterfallHlpAdl() {
  // Case A: Moderate mark drop where incremental partial liquidation restores health without full wipeout
  const enginePartial = new PerpsWaterfallLiquidationEngine({
    insuranceFundBalance: 100_000_000_000n,
    maintenanceMarginBps: 500n,   // 5.0%
    liquidationPenaltyBps: 100n,  // 1.0%
    partialStepBps: 2500n,        // 25% step slices
    recoveryBufferBps: 550n,      // Restore to >= 5.5%
  });

  // Long 10 contracts @ $100 ($1,000 notional), collateral $90.
  // At mark = $95.30 ($953 notional): uPnL = -$47, equity = $43 -> margin ratio = 4.51% (< 5.0% MM, > $0 bankruptcy)
  const partialRes = enginePartial.executeLiquidationWaterfall({
    position: {
      accountId: 'TRADER_PARTIAL',
      side: 'LONG',
      size: 10n * SIZE_SCALE,
      entryPrice: 100n * PRICE_SCALE,
      collateral: 90n * PRICE_SCALE,
    },
    markPrice: 95_300_000n,
  });
  assert.equal(partialRes.status, 'PARTIALLY_LIQUIDATED_RESTORED');
  assert.ok(partialRes.finalPosition.size > 0n && partialRes.finalPosition.size < 10n * SIZE_SCALE);
  assert.ok(partialRes.hlpPenaltyCredited > 0n);

  // Case B: Severe flash gap below bankruptcy price -> depletes HLP vault -> triggers ADL quantile ranking
  const engineAdl = new PerpsWaterfallLiquidationEngine({
    insuranceFundBalance: 15n * PRICE_SCALE, // $15 HLP buffer
    maintenanceMarginBps: 500n,
    liquidationPenaltyBps: 100n,
    partialStepBps: 2500n,
  });

  // Long 10 contracts @ $100, collateral $100 -> bankruptcyPrice = $90.
  // Flash crash to $85 -> uPnL = -$150, equity = -$50 ($50 bad debt).
  // HLP absorbs $15; remaining $35 bad debt extinguished via ADL on highest-ranked opposing SHORT!
  const adlRes = engineAdl.executeLiquidationWaterfall({
    position: {
      accountId: 'TRADER_BANKRUPT',
      side: 'LONG',
      size: 10n * SIZE_SCALE,
      entryPrice: 100n * PRICE_SCALE,
      collateral: 100n * PRICE_SCALE,
    },
    markPrice: 85n * PRICE_SCALE,
    opposingPositions: [
      {
        accountId: 'SHORT_LOW_LEV',
        side: 'SHORT',
        size: 10n * SIZE_SCALE,
        entryPrice: 95n * PRICE_SCALE,
        collateral: 500n * PRICE_SCALE,
      },
      {
        accountId: 'SHORT_MAX_QUANTILE',
        side: 'SHORT',
        size: 10n * SIZE_SCALE,
        entryPrice: 105n * PRICE_SCALE,
        collateral: 50n * PRICE_SCALE,
      },
    ],
  });

  assert.equal(adlRes.status, 'BANKRUPT_HLP_AND_ADL_RESOLVED');
  assert.equal(adlRes.hlpAbsorbed, 15n * PRICE_SCALE);
  assert.equal(adlRes.insuranceFundAfter, 0n);
  assert.equal(adlRes.adlQueue[0].accountId, 'SHORT_MAX_QUANTILE');
  assert.equal(adlRes.adlQueue[0].adlQuantile, 5);
  assert.equal(adlRes.adlExecutions[0].counterpartyAccountId, 'SHORT_MAX_QUANTILE');
  assert.equal(adlRes.systemBadDebtRemaining, 0n);

  return {
    passed: true,
    partialRestoredRemainingSize: partialRes.finalPosition.size.toString(),
    hlpAbsorbed: adlRes.hlpAbsorbed.toString(),
    topAdlCounterparty: adlRes.adlExecutions[0].counterpartyAccountId,
    systemBadDebtRemaining: adlRes.systemBadDebtRemaining.toString(),
  };
}

function testSpan16PortfolioMargin() {
  const solver = new SpanPortfolioMarginSolver({
    spotScanBps: 1500n,
    ivScanBps: 2500n,
    shortOptionMinBps: 250n,
  });

  const spot = 2000n * PRICE_SCALE;
  // 1. Short ATM straddle: captures severe gamma + vega shock loss across 16 scenarios
  const straddle = solver.solvePortfolioMargin({
    underlyingSpot: spot,
    legs: [
      { instrumentType: 'CALL', quantity: -2n * SIZE_SCALE, strike: spot, timeToExpirySec: 2_592_000n, baseIvBps: 7000n },
      { instrumentType: 'PUT', quantity: -2n * SIZE_SCALE, strike: spot, timeToExpirySec: 2_592_000n, baseIvBps: 7000n },
    ],
  });
  assert.equal(straddle.scenarioCount, 16);
  assert.ok(straddle.scanRisk > straddle.shortOptionMinimum);
  assert.equal(straddle.shortOptionFloorApplied, false);
  assert.equal(straddle.marginRequired, straddle.scanRisk);

  // 2. Deep out-of-the-money short call near expiry: scanRisk is tiny so short-option minimum floor binds!
  const deepOtm = solver.solvePortfolioMargin({
    underlyingSpot: spot,
    legs: [
      { instrumentType: 'CALL', quantity: -1n * SIZE_SCALE, strike: spot * 4n, timeToExpirySec: 86_400n, baseIvBps: 3000n },
    ],
  });
  assert.equal(deepOtm.scenarioCount, 16);
  assert.equal(deepOtm.shortOptionFloorApplied, true);
  assert.equal(deepOtm.marginRequired, deepOtm.shortOptionMinimum);
  assert.ok(deepOtm.shortOptionMinimum > 0n);

  return {
    passed: true,
    scenarioCount: straddle.scenarioCount,
    straddleMarginRequired: straddle.marginRequired.toString(),
    straddleWorstScenarioId: straddle.worstScenarioId,
    deepOtmShortFloorApplied: deepOtm.shortOptionFloorApplied,
  };
}

function testShamirGf256Threshold() {
  // Verify GF(2^8) multiplicative inverse across every non-zero element 1..255
  for (let a = 1; a < 256; a++) {
    const inv = gfInv(a);
    assert.equal(gfMul(a, inv), 1);
    assert.equal(gfAdd(a, a), 0);
  }

  const secret = new Uint8Array(64);
  for (let i = 0; i < secret.length; i++) {
    secret[i] = (i * 37 + 0xa5) & 0xff;
  }

  const shares = splitSecret(secret, 3, 5);
  assert.equal(shares.length, 5);

  // Exhaustively test ALL C(5, 3) = 10 three-share combinations!
  let subsetsVerified = 0;
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      for (let k = j + 1; k < 5; k++) {
        const rec = reconstructSecret([shares[i], shares[j], shares[k]]);
        assert.equal(Buffer.compare(Buffer.from(secret), Buffer.from(rec)), 0);
        subsetsVerified++;
      }
    }
  }
  assert.equal(subsetsVerified, 10);

  // Also verify 4-of-5 and 5-of-5 over-threshold subsets reconstruct identically
  const rec4 = reconstructSecret([shares[0], shares[1], shares[3], shares[4]]);
  const rec5 = reconstructSecret(shares);
  assert.equal(Buffer.compare(Buffer.from(secret), Buffer.from(rec4)), 0);
  assert.equal(Buffer.compare(Buffer.from(secret), Buffer.from(rec5)), 0);

  // Verify 2-of-5 under-threshold interpolation does NOT recover secret
  const underThreshold = reconstructSecret([shares[0], shares[4]]);
  assert.notEqual(Buffer.compare(Buffer.from(secret), Buffer.from(underThreshold)), 0);

  return {
    passed: true,
    fieldOrder: 256,
    irreduciblePolyHex: '0x11b',
    threshold: '3-of-5',
    threeShareSubsetsVerified: subsetsVerified,
  };
}

function testMerkleSumPorTree() {
  // 1. Strictly reject negative account balance
  assert.throws(
    () => new MerkleSumPorTree([
      { accountId: 'VALID_1', balance: 100_000_000n },
      { accountId: 'INSOLVENT_ATTACKER', balance: -1n },
    ]),
    RangeError,
  );

  const accounts = [
    { accountId: 'VAULT_ACCT_01', balance: 125_000_000n, salt: 'S1' },
    { accountId: 'VAULT_ACCT_02', balance: 375_500_000n, salt: 'S2' },
    { accountId: 'VAULT_ACCT_03', balance: 999_500_000n, salt: 'S3' },
    { accountId: 'VAULT_ACCT_04', balance: 0n, salt: 'S4' },
    { accountId: 'VAULT_ACCT_05', balance: 500_000_000n, salt: 'S5' },
  ];
  const expectedLiabilities = 2_000_000_000n;

  const tree = new MerkleSumPorTree(accounts);
  assert.equal(tree.totalLiabilities, expectedLiabilities);

  // 2. Verify valid inclusion proof for every single account
  for (let i = 0; i < accounts.length; i++) {
    const proof = tree.generateInclusionProof(i);
    assert.equal(verifyInclusionProof(proof, tree.rootHash, expectedLiabilities), true);

    // Tampered total liabilities must fail
    assert.equal(verifyInclusionProof(proof, tree.rootHash, expectedLiabilities + 1n), false);

    // Tampered negative sibling sum injection must fail
    const forgedProof = {
      ...proof,
      siblings: proof.siblings.map((s, idx) => (idx === 0 ? { ...s, sum: -10n } : s)),
    };
    assert.equal(verifyInclusionProof(forgedProof, tree.rootHash, expectedLiabilities), false);
  }

  return {
    passed: true,
    accountCount: accounts.length,
    rootHash: tree.rootHash,
    totalLiabilities: tree.totalLiabilities.toString(),
    negativeBalanceRejected: true,
  };
}

function testDualRealmAirGapAndBoundary() {
  const guard = new DualRealmAirGapGuard();

  // 1. Exact 6-decimal BigInt parser & float rejection
  assert.equal(parseProvadiaCoinAtomic('42.125'), 42_125_000n);
  assert.throws(() => parseProvadiaCoinAtomic(42.125), AirGapViolationError);

  // 2. Valid isolated rehearsal operations in both constitutional realms
  const solOk = guard.enforceOperation({
    sourceRealm: 'SOLANA_FILE_195',
    actionType: 'REHEARSAL_ATTEST',
    amountAtomic: 100_000_000n,
  });
  assert.equal(solOk.ok, true);
  assert.equal(solOk.livingCoinNft, '1/1');

  const evmOk = guard.enforceOperation({
    sourceRealm: 'SOVEREIGN_EVM_777111',
    actionType: 'REHEARSAL_ATTEST',
    amountAtomic: 250_000_000n,
  });
  assert.equal(evmOk.ok, true);
  assert.equal(evmOk.sealedContractsCount, 22);
  assert.equal(evmOk.customBridgeFrozen, true);
  assert.equal(evmOk.signAllowed, false);

  // 3. Cross-chain bridge transfer MUST hard-reject
  assert.throws(
    () => guard.attemptBridgeTransfer({
      fromRealm: 'SOLANA_FILE_195',
      toRealm: 'SOVEREIGN_EVM_777111',
      amountAtomic: 1_000_000n,
    }),
    (err) => err instanceof AirGapViolationError && err.code === 'ERR_AIRGAP_BRIDGE_FROZEN',
  );

  // 4. Live signature attempt MUST hard-reject
  assert.throws(
    () => guard.attemptLiveSignature({ realm: 'SOVEREIGN_EVM_777111' }),
    (err) => err instanceof AirGapViolationError && err.code === 'ERR_AIRGAP_LIVE_SIGNATURE_FORBIDDEN',
  );

  // 5. Out-of-lane module execution MUST hard-reject via STRICT_MODULE_BOUNDARY
  assert.throws(() => executeLane5Suite(143, 1), RangeError);
  assert.throws(() => executeLane5Suite(154, 1), RangeError);
  assert.throws(() => executeLane5Suite(177, 1), RangeError);
  assert.throws(
    () => executeLaneModule({ moduleId: 'BAD', softwareId: 148, slot: 1, track: 'NON_WEB3' }),
    Error,
  );

  return {
    passed: true,
    bridgeTransferRejected: true,
    liveSignatureRejected: true,
    floatRejected: true,
    outOfLaneBoundaryRejected: true,
  };
}

function verifyRegistryLane5Modules() {
  const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
  const registry = JSON.parse(raw);
  const lane5Set = new Set(LANE5_SOFTWARE_IDS);

  const lane5Modules = registry.modules.filter((m) => lane5Set.has(Number(m.softwareId)));
  assert.ok(lane5Modules.length > 0, 'Expected matching Lane 5 modules in registry');

  let passedCount = 0;
  const bySoftwareId = {};
  const bySubEngine = {};

  for (const mod of lane5Modules) {
    assert.equal(mod.track, 'PURE_WEB3', `Module ${mod.moduleId} must be PURE_WEB3`);
    const res = executeLaneModule(mod);
    assert.equal(res.ok, true, `Execution failed for ${mod.moduleId}`);
    assert.equal(res.laneId, 5);
    assert.equal(res.airGapIntact, true);
    assert.equal(res.customBridgeFrozen, true);
    assert.equal(res.signAllowed, false);
    assert.equal(res.chain777111Contracts, 22);
    assert.equal(typeof res.proofSha256, 'string');
    assert.equal(res.proofSha256.length, 64);

    passedCount++;
    bySoftwareId[mod.softwareId] = (bySoftwareId[mod.softwareId] ?? 0) + 1;
    bySubEngine[res.subEngine] = (bySubEngine[res.subEngine] ?? 0) + 1;
  }

  assert.equal(passedCount, lane5Modules.length);

  return {
    registryVersion: registry.version,
    totalLane5SuitesVerified: Object.keys(bySoftwareId).length,
    totalLane5ModulesExecuted: lane5Modules.length,
    passedModules: passedCount,
    failedModules: lane5Modules.length - passedCount,
    passRate: '100.00%',
    bySoftwareId,
    bySubEngine,
  };
}

function verifyCreditHeaders() {
  const files = fs.readdirSync(__dirname).filter((f) => f.endsWith('.mjs')).sort();
  for (const file of files) {
    const content = fs.readFileSync(path.join(__dirname, file), 'utf8');
    assert.ok(
      content.includes('// A PROVADIA Production.'),
      `Missing required credit header in ${file}`,
    );
  }
  return { filesChecked: files.length, files };
}

function main() {
  const startedAt = Date.now();

  const unitTests = {
    constantProductAmm: testConstantProductAmm(),
    concentratedLiquidityQ64_96: testConcentratedLiquidityQ96(),
    clobFifoAndSelfTradeRejection: testClobFifoAndStp(),
    perpsWaterfallHlpAdl: testPerpsWaterfallHlpAdl(),
    span16PortfolioMargin: testSpan16PortfolioMargin(),
    shamirGf256Threshold3of5: testShamirGf256Threshold(),
    merkleSumPorTree: testMerkleSumPorTree(),
    dualRealmAirGapAndBoundary: testDualRealmAirGapAndBoundary(),
  };

  const registrySweep = verifyRegistryLane5Modules();
  const headerAudit = verifyCreditHeaders();
  const elapsedMs = Date.now() - startedAt;

  const summary = {
    status: 'PASS',
    laneId: LANE_META.laneId,
    laneKey: LANE_META.laneKey,
    track: LANE_META.track,
    credit: LANE_META.credit,
    strictModuleBoundary: STRICT_MODULE_BOUNDARY.enforced,
    elapsedMs,
    filesAudited: headerAudit.files,
    unitTests,
    registryVerification: registrySweep,
  };

  console.log(JSON.stringify(summary, null, 2));
}

main();
