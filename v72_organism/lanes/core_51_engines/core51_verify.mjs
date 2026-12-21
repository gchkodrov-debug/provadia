// A PROVADIA Production.
// Deep Verification Harness for All 51 Canonical Core PROVADIA Engines (#01..#51)
// Asserts 51/51 PASS, Bit-for-Bit Determinism, Input Sensitivity (Zero Static Mocks),
// 18/18 Canonical Core Pillars Coverage, and 0 Float Drift on All Financial Engines.

import assert from 'node:assert/strict';
import {
  SERVICES51_JSON_PATH,
  CANONICAL_18_PILLARS,
  CORE_51_ENGINES_REGISTRY,
  loadServices51Snapshot,
  getCoreEngine51Spec,
  executeCoreEngine51,
  executeAllCore51Engines,
  canonicalJson,
} from './core_51_engines_registry_and_solvers.mjs';

// Explicit Domain-Specific Primary & Mutated Test Inputs for All 51 Core Engines (1..51)
const DOMAIN_TEST_VECTORS = Object.freeze({
  1: {
    primary: {
      round: '2048',
      validators: [
        { id: 'VAL-ATLANTIS-01', stakeAtomic: '5000000000000', votedCommit: true },
        { id: 'VAL-AURELIA-02', stakeAtomic: '4200000000000', votedCommit: true },
        { id: 'VAL-SOLNITSATA-03', stakeAtomic: '3800000000000', votedCommit: true },
        { id: 'VAL-SERDICA-04', stakeAtomic: '1900000000000', votedCommit: false },
      ],
    },
    mutated: { round: '2049' },
  },
  2: {
    primary: {
      blockHeight: 77711200,
      blockGasLimit: '30000000',
      transactions: [
        { txId: 'tx_a1', gasUsed: '125000', stateDelta: 'W18:DEED:101' },
        { txId: 'tx_a2', gasUsed: '78400', stateDelta: 'W19:MERCHANT:80_20' },
        { txId: 'tx_a3', gasUsed: '91200', stateDelta: 'W01:NOTARY:SEAL' },
      ],
    },
    mutated: { blockHeight: 77711201 },
  },
  3: {
    primary: {
      accountsPre: {
        reserveVault: '600000000000000',
        citizenTreasury: '150000000000000',
        ecosystemPool: '50000000000000',
      },
      transfers: [
        { from: 'reserveVault', to: 'citizenTreasury', prvWhole: '2500', microRemainder: '750000' },
        { from: 'citizenTreasury', to: 'ecosystemPool', prvWhole: '410', microRemainder: '250000' },
      ],
    },
    mutated: {
      transfers: [
        { from: 'reserveVault', to: 'citizenTreasury', prvWhole: '3100', microRemainder: '100000' },
      ],
    },
  },
  4: {
    primary: { grossTransferAtomic: '1234567890123' },
    mutated: { grossTransferAtomic: '9876543210987' },
  },
  5: {
    primary: {
      circulatingGovStake: '100000000000',
      closeEpochSec: '1805000000',
      timelockDelaySec: '172800',
    },
    mutated: { closeEpochSec: '1806000000' },
  },
  6: {
    primary: { blueprintSlug: 'w21-block-observatory-v72', worldIndex: 21 },
    mutated: { blueprintSlug: 'w06-software-factory-v72', worldIndex: 6 },
  },
  7: {
    primary: {
      feeds1e8: ['246100000', '246150000', '246120000', '246180000', '246140000', '246130000', '888888800'],
    },
    mutated: {
      feeds1e8: ['249100000', '249150000', '249120000', '249180000', '249140000', '249130000', '999999900'],
    },
  },
  8: {
    primary: { directiveId: 'OMNIFORGE-DIRECTOR-V72-A' },
    mutated: { directiveId: 'OMNIFORGE-DIRECTOR-V72-B' },
  },
  9: {
    primary: { queryTerms: ['merkle', 'notary', 'w01'] },
    mutated: { queryTerms: ['merkle', 'w01', 'chain'] },
  },
  10: {
    primary: {
      holderBalancesAtomic: ['240000000000', '210000000000', '190000000000', '160000000000', '110000000000', '90000000000'],
    },
    mutated: {
      holderBalancesAtomic: ['230000000000', '220000000000', '190000000000', '160000000000', '110000000000', '90000000000'],
    },
  },
  11: {
    primary: { helixRadius: 18.0, pitchPerPair: 0.75 },
    mutated: { helixRadius: 21.5, pitchPerPair: 0.85 },
  },
  12: {
    primary: { artifactTitle: 'CHRONICLE_FILM_072_A', chunkSize: 16 },
    mutated: { artifactTitle: 'CHRONICLE_FILM_072_B', chunkSize: 12 },
  },
  13: {
    primary: { archiveRecord: 'SOLNIK_MCR0150_ETERNAL_ARCHIVE_BLOCK_ALPHA_072' },
    mutated: { archiveRecord: 'SOLNIK_MCR0150_ETERNAL_ARCHIVE_BLOCK_BETA_073' },
  },
  14: {
    primary: { genesisAnchor: 'a'.repeat(64) },
    mutated: { genesisAnchor: 'b'.repeat(64) },
  },
  15: {
    primary: { senderBalanceAtomic: '80000000000', transferAtomic: '9500000000', senderNonce: '12', txNonce: '12' },
    mutated: { senderBalanceAtomic: '80000000000', transferAtomic: '7250000000', senderNonce: '13', txNonce: '13' },
  },
  16: {
    primary: { fundedEscrowAtomic: '150000000000', completedMilestones: 2 },
    mutated: { fundedEscrowAtomic: '210000000000', completedMilestones: 1 },
  },
  17: {
    primary: { secretPreimage: 'PREIMAGE_SWAP_W22_ALPHA', swapValueAtomic: '55000000000' },
    mutated: { secretPreimage: 'PREIMAGE_SWAP_W22_BETA', swapValueAtomic: '68000000000' },
  },
  18: {
    primary: { listPriceCents: '49900', settledInCoin: true, affiliateDepth: 1 },
    mutated: { listPriceCents: '119900', settledInCoin: true, affiliateDepth: 0 },
  },
  19: {
    primary: { depositAtomic: '36000000000', stopSec: '1795800000' },
    mutated: { depositAtomic: '48000000000', stopSec: '1795900000' },
  },
  20: {
    primary: { tokenSymbol: 'AURELIA', nonce: 7 },
    mutated: { tokenSymbol: 'SOLNIK', nonce: 8 },
  },
  21: {
    primary: { reserveXAtomic: '1000000000000', reserveYAtomic: '2500000000000', amountInXAtomic: '25000000000', minAmountOutYAtomic: '60000000000' },
    mutated: { reserveXAtomic: '1000000000000', reserveYAtomic: '2500000000000', amountInXAtomic: '30000000000', minAmountOutYAtomic: '70000000000' },
  },
  22: {
    primary: { injectedFeePoolAtomic: '8888888888' },
    mutated: { injectedFeePoolAtomic: '9999999999' },
  },
  23: {
    primary: { callGasUsed: '112400', maxPrefundPrvAtomic: '10000000' },
    mutated: { callGasUsed: '134800', maxPrefundPrvAtomic: '12000000' },
  },
  24: {
    primary: { citizenPubKeySeed: 'PASSPORT_SEED_ALPHA_072', authProvider: 'PASSKEY_WEBAUTHN', boundDevices: 3 },
    mutated: { citizenPubKeySeed: 'PASSPORT_SEED_BETA_073', authProvider: 'ED25519_OFFLINE_DEED', boundDevices: 2 },
  },
  25: {
    primary: { handle: 'Solnik-Observatory.PROVADIA' },
    mutated: { handle: 'Atlantis-Vault.PROVADIA' },
  },
  26: {
    primary: { positiveAttestations: '64', negativeAttestations: '2' },
    mutated: { positiveAttestations: '92', negativeAttestations: '3' },
  },
  27: {
    primary: { questCompletedCount: 188, vcSeed: 'RING3_SEED_188' },
    mutated: { questCompletedCount: 245, vcSeed: 'RING3_SEED_245' },
  },
  28: {
    primary: { dispatchSeed: 72 },
    mutated: { dispatchSeed: 109 },
  },
  29: {
    primary: { worldId: 'W18', minSetbackM: 10.0 },
    mutated: { worldId: 'W18', minSetbackM: 12.5 },
  },
  30: {
    primary: { designSku: 'W22-CHRONO-DEED-01', originalMintPriceCents: '24500', resaleAskCents: '31000' },
    mutated: { designSku: 'W22-ASTROLABE-DEED-02', originalMintPriceCents: '24500', resaleAskCents: '35000' },
  },
  31: {
    primary: { monthlyRentCents: '420000', elapsedDays: '20' },
    mutated: { monthlyRentCents: '480000', elapsedDays: '15' },
  },
  32: {
    primary: {
      safeCall: { selector: '0xa9059cbb', targetVerified: true, amountAtomic: '35000000', allowanceHex: '0'.repeat(64) },
    },
    mutated: {
      safeCall: { selector: '0xa9059cbb', targetVerified: true, amountAtomic: '75000000', allowanceHex: '0'.repeat(64) },
    },
  },
  33: {
    primary: { cleanCitizenAddress: '0xdead000000000000000000000000000000000200' },
    mutated: { cleanCitizenAddress: '0xdead000000000000000000000000000000000300' },
  },
  34: {
    primary: {
      cleanOpcodes: [
        'MODIFIER_NONREENTRANT_ENTER', 'REQUIRE_AUTH_CALLER', 'SLOAD_BALANCE',
        'CHECKED_SUB_BIGINT', 'SSTORE_BALANCE', 'EXTERNAL_CALL_VALUE', 'MODIFIER_NONREENTRANT_EXIT',
      ],
    },
    mutated: {
      cleanOpcodes: [
        'MODIFIER_NONREENTRANT_ENTER', 'REQUIRE_AUTH_CALLER', 'SLOAD_BALANCE',
        'CHECKED_SUB_BIGINT', 'SSTORE_BALANCE', 'EMIT_AUDIT_LOG', 'EXTERNAL_CALL_VALUE', 'MODIFIER_NONREENTRANT_EXIT',
      ],
    },
  },
  35: {
    primary: { vaultSeed: 'W26_VAULT_SECRET_ALPHA_072', multisigApprovals: 3 },
    mutated: { vaultSeed: 'W26_VAULT_SECRET_BETA_073', multisigApprovals: 4 },
  },
  36: {
    primary: { guardianIds: [1, 3, 5], elapsedSec: 310000 },
    mutated: { guardianIds: [2, 3, 4, 5], elapsedSec: 360000 },
  },
  37: {
    primary: { lockedSolanaAtomic6Dec: '50000000000', burnedEvmWei18Dec: '15000000000000000000000' },
    mutated: { lockedSolanaAtomic6Dec: '75000000000', burnedEvmWei18Dec: '20000000000000000000000' },
  },
  38: {
    primary: { packetNonce: 19, body: 'CCIP_PAYLOAD_ALPHA' },
    mutated: { packetNonce: 27, body: 'CCIP_PAYLOAD_BETA' },
  },
  39: {
    primary: {
      proposal: { id: 'PROP-72-A', license: 'Apache-2.0', zeroFloatFinance: true, offlineCapable: true },
    },
    mutated: {
      proposal: { id: 'PROP-72-B', license: 'MIT', zeroFloatFinance: true, offlineCapable: true },
    },
  },
  40: {
    primary: { liabilitiesAtomic: '500000000000000' },
    mutated: { liabilitiesAtomic: '450000000000000' },
  },
  41: {
    primary: { depthMeters: 6.5, timeSec: 2.4, toolId: 'TOOL_HA_E01' },
    mutated: { depthMeters: 9.2, timeSec: 3.8, toolId: 'TOOL_OMNI_143' },
  },
  42: {
    primary: { epochPoolAtomic: '50000000000' },
    mutated: { epochPoolAtomic: '85000000000' },
  },
  43: {
    primary: { utterance: 'Sovereign Citizen Passport verified', action: 'simulate_escrow', world: 'W09' },
    mutated: { utterance: 'Harmonic Observatory ready', action: 'anchor_notary', world: 'W01' },
  },
  44: {
    primary: { rangeMax: '10000' },
    mutated: { rangeMax: '25000' },
  },
  45: {
    primary: { thresholdBps: 1500, epochId: 7201 },
    mutated: { thresholdBps: 1800, epochId: 7202 },
  },
  46: {
    primary: { operationalPayload: 'OP_CID_RECORD_ALPHA_72' },
    mutated: { operationalPayload: 'OP_CID_RECORD_BETA_73' },
  },
  47: {
    primary: { canonicalHead: 77711900 },
    mutated: { canonicalHead: 77711950 },
  },
  48: {
    primary: { vaultReserveAtomic: '200000000000000', observedOutflowAtomic: '28000000000000' },
    mutated: { vaultReserveAtomic: '200000000000000', observedOutflowAtomic: '34000000000000' },
  },
  49: {
    primary: { fundamentalGain: 1.25 },
    mutated: { fundamentalGain: 1.75 },
  },
  50: {
    primary: { jobPrompt: 'Route Sparse-MoE experts for BigInt treasury proof' },
    mutated: { jobPrompt: 'Route Sparse-MoE experts for Clifford Cl(3,0) rotor' },
  },
  51: {
    primary: { rotorAngleRad: 1.123456, erdosStrausN: '73', zkEligibilitySecret: 'WITNESS_ALPHA_072' },
    mutated: { rotorAngleRad: 0.785398, erdosStrausN: '97', zkEligibilitySecret: 'WITNESS_BETA_073' },
  },
});

export function runCore51DeepVerification() {
  // 1. Verify services51.json read-only snapshot & exact 51 canonical core engines registry
  const snapshot = loadServices51Snapshot(SERVICES51_JSON_PATH);
  assert.equal(snapshot.servicesById.size, 51, 'services51.json must contain all 51 service IDs 1..51');
  assert.equal(CORE_51_ENGINES_REGISTRY.length, 51, 'CORE_51_ENGINES_REGISTRY must contain exact 51 entries');

  for (let i = 1; i <= 51; i += 1) {
    const spec = getCoreEngine51Spec(i);
    assert.equal(spec.engineNumber, i);
    assert.equal(spec.engineTag, '#' + String(i).padStart(2, '0'));
  }

  // Verify boundary rejection outside 1..51
  assert.throws(() => executeCoreEngine51(0, {}), RangeError);
  assert.throws(() => executeCoreEngine51(52, {}), RangeError);

  // 2. Verify all 18/18 named canonical pillars exist in the registry
  const pillarNamesSet = new Set(CORE_51_ENGINES_REGISTRY.map((e) => e.canonicalPillar));
  const verifiedPillars18 = [];
  for (const pillar of CANONICAL_18_PILLARS) {
    assert.ok(pillarNamesSet.has(pillar.name), `Missing canonical pillar: ${pillar.name}`);
    const spec = getCoreEngine51Spec(pillar.engineNumber);
    assert.equal(spec.canonicalPillar, pillar.name);
    verifiedPillars18.push({ engineNumber: pillar.engineNumber, engineTag: spec.engineTag, pillar: pillar.name });
  }
  assert.equal(verifiedPillars18.length, 18);

  // 3. Execute all 51 engines with primary inputs, replay for bit-for-bit determinism,
  //    and execute mutated inputs to prove genuine dynamic computation (zero mock pass-throughs)
  const primaryInputMap = {};
  for (let id = 1; id <= 51; id += 1) {
    assert.ok(DOMAIN_TEST_VECTORS[id], `Missing domain test vector for engine #${id}`);
    primaryInputMap[id] = DOMAIN_TEST_VECTORS[id].primary;
  }

  const batchRunA = executeAllCore51Engines(primaryInputMap);
  const batchRunB = executeAllCore51Engines(primaryInputMap);

  assert.equal(batchRunA.totalEngines, 51);
  assert.equal(batchRunA.passedEngines, 51);
  assert.equal(batchRunA.masterMerkleRoot51, batchRunB.masterMerkleRoot51, 'Master 51-engine Merkle root must be deterministic');

  let determinismCount = 0;
  let sensitivityCount = 0;
  let financialEnginesCount = 0;
  let financialFloatDriftFailures = 0;
  const uniqueOutputDigests = new Set();
  const engineSummaries = [];

  for (let id = 1; id <= 51; id += 1) {
    const resA = batchRunA.results[id - 1];
    const resB = batchRunB.results[id - 1];
    assert.equal(resA.ok, true, `Engine #${id} failed`);
    assert.equal(resA.invariantCheck.passed, true, `Engine #${id} invariant check did not pass`);

    // Determinism check
    assert.equal(canonicalJson(resA), canonicalJson(resB), `Engine #${id} failed bit-for-bit determinism`);
    determinismCount += 1;

    // Input sensitivity check (mutated input must pass AND yield a distinct output digest)
    const resMutated = executeCoreEngine51(id, DOMAIN_TEST_VECTORS[id].mutated);
    assert.equal(resMutated.ok, true, `Engine #${id} failed on valid mutated input`);
    assert.notEqual(
      resMutated.outputDigestSha256,
      resA.outputDigestSha256,
      `Engine #${id} output digest unchanged under mutated input`
    );
    sensitivityCount += 1;
    uniqueOutputDigests.add(resA.outputDigestSha256);

    // Zero float drift check on all financial engines
    if (resA.isFinancialEngine) {
      financialEnginesCount += 1;
      if (!resA.financialIntegrity.zeroFloatDrift || resA.financialIntegrity.floatDriftValue !== '0') {
        financialFloatDriftFailures += 1;
      }
      assert.equal(resA.financialIntegrity.zeroFloatDrift, true, `Float drift detected on financial engine #${id}`);
      assert.equal(resA.financialIntegrity.floatDriftValue, '0');
      assert.ok(resA.financialLedger && Object.keys(resA.financialLedger).length > 0);
      for (const [field, val] of Object.entries(resA.financialLedger)) {
        assert.match(val, /^-?(?:0|[1-9]\d*)$/, `Non-BigInt string in financial engine #${id}.${field}: ${val}`);
      }
    }

    engineSummaries.push({
      engineNumber: resA.engineNumber,
      engineTag: resA.engineTag,
      engineCode: resA.engineCode,
      canonicalPillar: resA.canonicalPillar,
      serviceName: resA.serviceName,
      group: resA.group,
      domainCategory: resA.domainCategory,
      isFinancialEngine: resA.isFinancialEngine,
      zeroFloatDrift: resA.financialIntegrity.zeroFloatDrift,
      invariantPassed: resA.invariantCheck.passed,
      stateTransitionRoot: resA.stateTransitionRoot.slice(0, 16),
    });
  }

  assert.equal(uniqueOutputDigests.size, 51, 'All 51 engines must produce distinct deterministic output digests');
  assert.equal(financialFloatDriftFailures, 0, 'Financial engines must exhibit 0 float drift');

  return {
    credit: 'A PROVADIA Production.',
    suite: 'PROVADIA_CORE_51_ENGINES_DEEP_VERIFICATION',
    status: '51/51 PASS',
    sourceSnapshotPath: SERVICES51_JSON_PATH,
    sourceBundleId: snapshot.bundleId,
    totalEngines: 51,
    passedEngines: 51,
    failedEngines: 0,
    determinismVerified: `${determinismCount}/51`,
    inputSensitivityVerified: `${sensitivityCount}/51`,
    distinctEngineOutputs: `${uniqueOutputDigests.size}/51`,
    canonical18PillarsVerified: `${verifiedPillars18.length}/18`,
    financialEnginesCount,
    financialFloatDriftDetected: financialFloatDriftFailures,
    masterMerkleRoot51: batchRunA.masterMerkleRoot51,
    hexaAlphabetKernel51: batchRunA.results[50].metrics,
    engines: engineSummaries,
  };
}

const summary = runCore51DeepVerification();
console.log(JSON.stringify(summary, null, 2));
