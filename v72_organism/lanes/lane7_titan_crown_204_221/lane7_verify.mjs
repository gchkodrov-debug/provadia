// A PROVADIA Production.
// Lane 7 Deep Analytical & 1,800-Module End-to-End Deterministic Verifier
// Loads modules_7276_registry.json (read-only), verifies all 10 Crown-Jewel Apex engines (#212-#221),
// STRICT_MODULE_BOUNDARY firewall refusal, and executes all 1,800 modules (204 <= softwareId <= 221).

import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  LANE_META,
  ED25519_L,
  ED25519_BASEPOINT,
  ED25519_IDENTITY,
  ed25519ScalarMult,
  ed25519Equal,
  createPayWordHashChain,
  verifyHttp402HashStep,
  runRfc9591FrostThresholdCeremony,
  executeCrownSuite,
  executeLaneModule,
} from './index.mjs';

const REGISTRY_PATH = '/root/provadia-forge/v72_organism/modules/modules_7276_registry.json';

function runCrownJewelDeepAnalyticalTests() {
  const results = {};

  // 1. Suite #212: Kirchhoff Nodal DC Power Flow + HVDC Converter Loss + BESS SoC Microgrid Dispatch
  const r212 = executeCrownSuite(212, {});
  assert.equal(r212.ok, true, 'Suite #212 failed');
  assert.equal(r212.kirchhoffBalanced, true, 'Suite #212 Kirchhoff balance flag false');
  assert.ok(r212.kirchhoffGlobalImbalanceMw < 1e-9, `Suite #212 imbalance ${r212.kirchhoffGlobalImbalanceMw} >= 1e-9`);
  assert.ok(r212.maxNodalResidualMw < 1e-9, `Suite #212 nodal residual ${r212.maxNodalResidualMw} >= 1e-9`);
  assert.ok(r212.totalHvdcLossMw > 0 && r212.totalAcLossMw > 0, 'Suite #212 losses must be strictly positive');
  for (const b of r212.bessDispatch) {
    assert.ok(b.socNext >= 0.1 && b.socNext <= 0.95, `Suite #212 BESS SoC out of bounds: ${b.socNext}`);
  }
  results.suite212_hvdcKirchhoff = {
    pass: true,
    kirchhoffGlobalImbalanceMw: r212.kirchhoffGlobalImbalanceMw,
    maxNodalResidualMw: r212.maxNodalResidualMw,
    totalGenMw: Number(r212.totalGenMw.toFixed(6)),
    totalLoadMw: Number(r212.totalLoadMw.toFixed(6)),
    totalLossMw: Number(r212.totalLossMw.toFixed(6)),
  };

  // 2. Suite #213: Tokenized Fund NAV Accrual, Basel Collateral Haircuts & Tri-Party Repo Margin Cure
  const r213 = executeCrownSuite(213, {});
  assert.equal(r213.ok, true, 'Suite #213 failed');
  assert.equal(r213.tokenizedFund.noShareDilution, true, 'Suite #213 share dilution detected');
  assert.equal(r213.triPartyRepo.postCureFullyCovered, true, 'Suite #213 repo post-cure coverage failed');
  assert.ok(BigInt(r213.triPartyRepo.marginCallDeficitAtomic) > 0n, 'Suite #213 expected positive margin deficit');
  assert.ok(
    BigInt(r213.triPartyRepo.postCureAdjustedCollateralAtomic) >= BigInt(r213.triPartyRepo.totalRepoExposureAtomic),
    'Suite #213 post-cure adjusted collateral below exposure'
  );
  results.suite213_tokenizedRepo = {
    pass: true,
    navPerShareAtomic: r213.tokenizedFund.navPerShareAtomic,
    marginCallDeficitAtomic: r213.triPartyRepo.marginCallDeficitAtomic,
    grossCureCollateralRequiredAtomic: r213.triPartyRepo.grossCureCollateralRequiredAtomic,
  };

  // 3. Suite #214: Arrhenius Cold-Chain FEFO Lot Allocator + Clarke-Wright CVRP Savings
  const r214 = executeCrownSuite(214, {});
  assert.equal(r214.ok, true, 'Suite #214 failed');
  assert.equal(r214.fefo.fefoOrderVerified, true, 'Suite #214 FEFO ordering violated');
  assert.ok(r214.fefo.quarantinedLots.includes('LOT-BIO-EXPIRED'), 'Suite #214 failed to quarantine expired lot');
  // Severe excursion LOT-BIO-103 must be picked first before mild LOT-BIO-101 and cold LOT-BIO-102
  assert.equal(r214.fefo.allocations[0].lotId, 'LOT-BIO-103', 'Suite #214 Arrhenius excursion lot must expire earliest');
  assert.ok(r214.cvrp.distanceSavings > 0, 'Suite #214 Clarke-Wright CVRP savings must be > 0');
  assert.equal(r214.cvrp.allCapacitiesRespected, true, 'Suite #214 CVRP capacity exceeded');
  assert.equal(r214.cvrp.exactSavingsMatch, true, 'Suite #214 CVRP pair-savings sum mismatch');
  results.suite214_fefoCvrp = {
    pass: true,
    firstPickedLot: r214.fefo.allocations[0].lotId,
    vehicleCount: r214.cvrp.vehicleCount,
    distanceSavings: Number(r214.cvrp.distanceSavings.toFixed(4)),
    savingsPct: Number(r214.cvrp.savingsPct.toFixed(2)),
  };

  // 4. Suite #215: Zero-Sum Variation-Margin Clearing, Default-Fund Mutualization Waterfall & ZK Commitment
  const r215 = executeCrownSuite(215, {});
  assert.equal(r215.ok, true, 'Suite #215 failed');
  assert.equal(r215.vmZeroSumConserved, true, 'Suite #215 VM zero-sum violated');
  assert.equal(BigInt(r215.sumVariationMarginAtomic), 0n, 'Suite #215 sum(VM) !== 0n');
  assert.equal(r215.waterfall.waterfallConserved, true, 'Suite #215 waterfall conservation violated');
  assert.ok(BigInt(r215.waterfall.layer4MutualizedDfUsed) > 0n, 'Suite #215 expected active Layer-4 mutualization');
  assert.equal(r215.zkStateCommitment.zkCommitmentVerified, true, 'Suite #215 ZK batch commitment failed');
  results.suite215_clearingZk = {
    pass: true,
    sumVariationMarginAtomic: r215.sumVariationMarginAtomic,
    layer4MutualizedDfUsed: r215.waterfall.layer4MutualizedDfUsed,
    postStateRoot: r215.zkStateCommitment.postStateRoot,
  };

  // 5. Suite #216: Exact BigInt VCG Truthfulness & GSP Ad-Auction + Min-Cost Multi-Warehouse Fulfillment
  const r216 = executeCrownSuite(216, {});
  assert.equal(r216.ok, true, 'Suite #216 failed');
  assert.equal(r216.adAuction.vcgTruthfulnessVerified, true, 'Suite #216 VCG DSIC truthfulness failed');
  assert.ok(BigInt(r216.adAuction.totalVcgRevenueMicroUsd) > 0n, 'Suite #216 VCG revenue must be positive');
  assert.ok(BigInt(r216.fulfillment.fulfillmentSavingsCents) > 0n, 'Suite #216 fulfillment optimizer must beat naive');
  assert.equal(r216.fulfillment.stockConstraintsMet, true, 'Suite #216 warehouse stock exceeded');
  results.suite216_vcgFulfillment = {
    pass: true,
    vcgTruthfulnessVerified: r216.adAuction.vcgTruthfulnessVerified,
    totalVcgRevenueMicroUsd: r216.adAuction.totalVcgRevenueMicroUsd,
    fulfillmentSavingsCents: r216.fulfillment.fulfillmentSavingsCents,
  };

  // 6. Suite #217: BIS Agora-Class Atomic PvP/DvP FX Escrow (Zero Herstatt Risk) & Multilateral Cycle Netting
  const r217 = executeCrownSuite(217, {});
  assert.equal(r217.ok, true, 'Suite #217 failed');
  assert.equal(r217.atomicPvpDvp.assetSupplyConserved, true, 'Suite #217 multi-currency supply not conserved');
  assert.equal(r217.atomicPvpDvp.herstattPrincipalExposureAtomic, '0', 'Suite #217 non-zero Herstatt exposure');
  const guardReceipt = r217.atomicPvpDvp.receipts.find((x) => x.tradeId === 'PVP-HERSTATT-GUARD-03');
  assert.equal(guardReceipt.status, 'ROLLED_BACK_ZERO_EXPOSURE', 'Suite #217 underfunded PvP leg did not roll back');
  assert.equal(r217.multilateralNetting.netEquivalenceVerified, true, 'Suite #217 multilateral netting drift');
  assert.ok(BigInt(r217.multilateralNetting.liquiditySavedAtomic) > 0n, 'Suite #217 cycle netting must save liquidity');
  results.suite217_pvpNetting = {
    pass: true,
    herstattExposureAtomic: r217.atomicPvpDvp.herstattPrincipalExposureAtomic,
    compressionRatioBps: r217.multilateralNetting.compressionRatioBps,
    liquiditySavedAtomic: r217.multilateralNetting.liquiditySavedAtomic,
  };

  // 7. Suite #218: Mack Chain-Ladder Loss-Development Triangle IBNR & ISO-20022 RTGS Settlement
  const r218 = executeCrownSuite(218, {});
  assert.equal(r218.ok, true, 'Suite #218 failed');
  assert.ok(r218.actuarial.linkRatios.every((f) => f > 1.0), 'Suite #218 cumulative link ratios should exceed 1.0');
  assert.ok(Math.abs(r218.actuarial.accidentYears[0].ibnrReserve) < 1e-9, 'Suite #218 mature year 0 IBNR must be 0');
  assert.ok(r218.actuarial.totalIbnrReserve > 0, 'Suite #218 total IBNR reserve must be positive');
  assert.equal(r218.rtgs.rtgsConserved, true, 'Suite #218 RTGS monetary conservation violated');
  assert.equal(r218.rtgs.settledCount, r218.rtgs.totalInstructions, 'Suite #218 LSM failed to clear RTGS cycle');
  results.suite218_mackIbnrRtgs = {
    pass: true,
    linkRatios: r218.actuarial.linkRatios.map((f) => Number(f.toFixed(6))),
    totalIbnrReserveCents: r218.actuarial.totalIbnrReserveCentsBigInt,
    rtgsSettledAll: `${r218.rtgs.settledCount}/${r218.rtgs.totalInstructions}`,
  };

  // 8. Suite #219: HTTP-402 (x402) SHA-256 PayWord Hash-Chain Verifier & DePIN Uptime/Slashing Conservation
  const r219 = executeCrownSuite(219, {});
  assert.equal(r219.ok, true, 'Suite #219 failed');
  assert.equal(r219.http402Channel.allTicksValid, true, 'Suite #219 valid PayWord ticks rejected');
  assert.equal(r219.http402Channel.channelConserved, true, 'Suite #219 channel deposit conservation failed');
  assert.equal(r219.depinEconomy.depinConserved, true, 'Suite #219 DePIN reward/slashing conservation failed');
  // Negative tamper check: forged preimage must fail O(1) hash verification
  const testChain = createPayWordHashChain('TAMPER-CHECK-219', 4);
  assert.equal(verifyHttp402HashStep(testChain[1], 1, testChain[0]).valid, true, 'Valid w_1 -> w_0 failed');
  assert.equal(verifyHttp402HashStep('00'.repeat(32), 1, testChain[0]).valid, false, 'Forged token accepted');
  results.suite219_x402Depin = {
    pass: true,
    rootAnchorW0: r219.http402Channel.rootAnchorW0,
    cumulativeSettledAtomic: r219.http402Channel.cumulativeSettledAtomic,
    totalSlashedAtomic: r219.depinEconomy.totalSlashedAtomic,
  };

  // 9. Suite #220: Semiconductor Wafer GDPW + Poisson/Murphy/NegBin Yield + HEFT Exascale DAG Scheduler
  const r220 = executeCrownSuite(220, {});
  assert.equal(r220.ok, true, 'Suite #220 failed');
  assert.ok(r220.semiconductor.gdpwExact > 50, 'Suite #220 unexpected 300mm GDPW');
  assert.ok(
    r220.semiconductor.yieldMurphy > r220.semiconductor.yieldPoisson &&
      r220.semiconductor.yieldNegBinomial > r220.semiconductor.yieldPoisson,
    'Suite #220 clustering yield physics inequality violated'
  );
  assert.equal(r220.heftScheduler.dagPrecedenceValid, true, 'Suite #220 HEFT DAG precedence violated');
  assert.equal(r220.heftScheduler.noProcessorOverlap, true, 'Suite #220 HEFT processor overlap detected');
  assert.ok(
    r220.heftScheduler.makespan < r220.heftScheduler.bestSerialSingleProcTime,
    'Suite #220 HEFT failed to achieve parallel speedup'
  );
  results.suite220_waferHeft = {
    pass: true,
    gdpwExact: r220.semiconductor.gdpwExact,
    yieldMurphy: Number(r220.semiconductor.yieldMurphy.toFixed(6)),
    netGoodDiesMurphy: r220.semiconductor.netGoodDiesMurphy,
    heftMakespan: r220.heftScheduler.makespan,
    parallelSpeedup: Number(r220.heftScheduler.parallelSpeedup.toFixed(3)),
  };

  // 10. Suite #221: Ed25519 Subgroup Order, RFC-9591 FROST 3-of-5 Threshold Aggregation, Air-Gap & 7,276 Dynasty Seal
  // Verify [ell]B === Identity (0, 1) on Ed25519
  const lTimesB = ed25519ScalarMult(ED25519_L, ED25519_BASEPOINT);
  assert.equal(ed25519Equal(lTimesB, ED25519_IDENTITY), true, 'Ed25519 prime-order [ell]B !== Identity');

  const r221 = executeCrownSuite(221, { quorumIds: [1, 3, 5] });
  assert.equal(r221.ok, true, 'Suite #221 failed');
  assert.equal(r221.frost.frostVerified, true, 'Suite #221 RFC-9591 FROST verification failed');
  assert.equal(r221.airGap.customBridgeFrozen, true, 'Suite #221 customBridgeFrozen must be true');
  assert.equal(r221.airGap.signAllowed, false, 'Suite #221 signAllowed must be false');
  assert.equal(r221.dynastySeal.totalModules, 7276, 'Suite #221 Dynasty Seal must span 7,276 modules');
  assert.equal(r221.dynastySeal.merkleProofVerified, true, 'Suite #221 Merkle inclusion proof failed');
  assert.equal(r221.dynastySeal.allLean4TheoremsVerified, true, 'Suite #221 Lean 4 theorems failed');

  // Cross-quorum invariance: distinct 3-of-5 quorum [2, 4, 5] reconstructs exact same group public key Y!
  const altQuorum = runRfc9591FrostThresholdCeremony({
    threshold: 3,
    totalSigners: 5,
    quorumIds: [2, 4, 5],
    masterSeed: 'PROVADIA-221-DYNASTY-RESERVE-ROOT',
    message: `DYNASTY_MERKLE_ROOT:${r221.dynastySeal.merkleRoot}`,
  });
  assert.equal(altQuorum.frostVerified, true, 'Suite #221 alternate 3-of-5 quorum failed');
  assert.equal(
    altQuorum.groupPublicKeyHex,
    r221.frost.groupPublicKeyHex,
    'Suite #221 distinct 3-of-5 quorums produced different group public keys'
  );

  // Dual-Realm Air-Gap & Rehearsal Sign Lock negative enforcement tests
  assert.throws(
    () => executeCrownSuite(221, { bypassAirGap: true }),
    (err) => err.code === 'ERR_AIR_GAP_BRIDGE_FROZEN',
    'Suite #221 failed to block air-gap bridge bypass'
  );
  assert.throws(
    () => executeCrownSuite(221, { signAllowed: true }),
    (err) => err.code === 'ERR_SIGN_NOT_ALLOWED',
    'Suite #221 failed to block live signing override'
  );

  results.suite221_frostDynastySeal = {
    pass: true,
    frostThreshold: r221.frost.threshold,
    ed25519SubgroupOrderVerified: true,
    crossQuorumPublicKeyInvariant: true,
    groupPublicKeyHex: r221.frost.groupPublicKeyHex,
    dynastyMerkleRoot7276: r221.dynastySeal.merkleRoot,
    customBridgeFrozen: r221.airGap.customBridgeFrozen,
    signAllowed: r221.airGap.signAllowed,
  };

  return results;
}

function main() {
  const startedAt = Date.now();
  const crownAnalyticalTests = runCrownJewelDeepAnalyticalTests();

  const rawRegistry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  const allModules = Array.isArray(rawRegistry) ? rawRegistry : rawRegistry.modules;
  assert.equal(allModules.length, 7276, `Expected 7276 total registry modules, got ${allModules.length}`);

  const lane7Modules = allModules.filter((m) => m.softwareId >= 204 && m.softwareId <= 221);
  assert.equal(lane7Modules.length, 1800, `Expected 1800 Lane 7 modules, got ${lane7Modules.length}`);

  // Verify STRICT_MODULE_BOUNDARY refusal on cross-suite invocation across every suite 204..221
  let boundaryRefusalsVerified = 0;
  for (let swId = 204; swId <= 221; swId++) {
    const sampleMod = lane7Modules.find((m) => m.softwareId === swId);
    const wrongCallerSuite = swId === 221 ? 204 : swId + 1;
    assert.throws(
      () => executeLaneModule(sampleMod, sampleMod.testVector, wrongCallerSuite),
      (err) => err.code === 'ERR_STEERING_WHEEL_DOMAIN_BOUNDARY',
      `STRICT_MODULE_BOUNDARY failed to block callerSuiteId=${wrongCallerSuite} on softwareId=${swId}`
    );
    boundaryRefusalsVerified++;
  }

  // Execute all 1,800 deterministic modules (800 Planetary Titan #204-#211 + 1,000 Crown-Jewel #212-#221)
  let passedCount = 0;
  const perSuitePass = {};
  for (const mod of lane7Modules) {
    const res = executeLaneModule(mod, mod.testVector, mod.softwareId);
    assert.equal(res.ok, true, `Module ${mod.moduleId} (suite ${mod.softwareId}) returned ok !== true`);
    assert.equal(res.strictModuleBoundary, true, `Module ${mod.moduleId} missing strictModuleBoundary`);
    passedCount++;
    perSuitePass[mod.softwareId] = (perSuitePass[mod.softwareId] || 0) + 1;
  }

  assert.equal(passedCount, 1800, `Expected 1800/1800 PASS, got ${passedCount}`);
  for (let swId = 204; swId <= 221; swId++) {
    assert.equal(perSuitePass[swId], 100, `Suite ${swId} expected 100 passed modules, got ${perSuitePass[swId]}`);
  }

  const elapsedMs = Date.now() - startedAt;
  const summary = {
    status: 'PASS',
    lane: LANE_META,
    modulesVerified: `${passedCount}/${lane7Modules.length}`,
    titanModulesPassed: 800,
    crownModulesPassed: 1000,
    boundaryFirewallRefusalsVerified: `${boundaryRefusalsVerified}/18`,
    perSuitePass,
    crownAnalyticalTests,
    elapsedMs,
  };

  console.log(JSON.stringify(summary, null, 2));
}

main();
