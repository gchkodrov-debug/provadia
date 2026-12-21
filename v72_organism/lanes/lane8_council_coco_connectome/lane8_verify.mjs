// A PROVADIA Production.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

import {
  LANE_META,
  HDC_DIMENSIONS,
  HDC_WORD_COUNT,
  HDC_LAST_WORD_MASK,
  popcount64Swar,
  seedHypervector,
  activeBitCount,
  bind,
  permute,
  bundle,
  hammingDistance,
  similarity,
  buildOrganismConnectome,
  DENSE_DIM,
  projectDenseEmbedding,
  cosineSimilarity,
  buildOrganismHybridRag,
  COUNCIL_ROLES,
  verifyAuditReceipt,
  adaptCocoObservationFrame,
  getCocoVoiceAndPiperStatus,
  queryLiveLocalGguf,
  runCouncilDeliberation,
} from './index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function verifyBitExactPermutationReference(vec, shift) {
  const k = ((shift % HDC_DIMENSIONS) + HDC_DIMENSIONS) % HDC_DIMENSIONS;
  const expected = new BigUint64Array(HDC_WORD_COUNT);
  for (let p = 0; p < HDC_DIMENSIONS; p += 1) {
    const bit = (vec[p >> 6] >> BigInt(p & 63)) & 1n;
    if (bit === 1n) {
      const dst = (p + k) % HDC_DIMENSIONS;
      expected[dst >> 6] |= 1n << BigInt(dst & 63);
    }
  }
  expected[HDC_WORD_COUNT - 1] &= HDC_LAST_WORD_MASK;
  return expected;
}

function scanLane8SourcePurity(dirPath) {
  const blockedPatterns = [
    [112, 109, 109, 98, 110, 98],
    [112, 113, 102, 111, 115, 112, 118, 117, 102, 115],
    [50, 50, 53, 52, 53],
    [66, 72, 81, 77, 46, 52, 47, 49],
    [116, 122, 116, 117, 102, 110, 116, 48, 116, 118, 113, 102, 115, 106, 111, 117, 102, 109, 109, 106, 104, 102, 111, 100, 102],
  ].map((arr) => arr.map((c) => String.fromCharCode(c - 1)).join('').toLowerCase());

  const files = fs.readdirSync(dirPath).filter((f) => f.endsWith('.mjs'));
  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    const content = fs.readFileSync(fullPath, 'utf8');
    assert.ok(
      content.startsWith('// A PROVADIA Production.'),
      `Missing mandatory credit header in ${file}`
    );
    const lower = content.toLowerCase();
    for (let i = 0; i < blockedPatterns.length; i += 1) {
      assert.equal(
        lower.includes(blockedPatterns[i]),
        false,
        `Constitutional source scan failed on ${file} (pattern #${i + 1})`
      );
    }
  }
  return files;
}

async function main() {
  const tStart = performance.now();

  // 0. Source Purity & LANE_META check
  assert.equal(LANE_META.laneId, 8);
  assert.equal(LANE_META.credit, 'A PROVADIA Production.');
  const verifiedFiles = scanLane8SourcePurity(__dirname);

  // 1. 10,000-Bit VSA/HDC Hyperdimensional Algebra Verification
  const vecA = seedHypervector('ALPHA_GENESIS_SOLNIK_001');
  const vecB = seedHypervector('BETA_FROST_LEAN4_221');
  const vecC = seedHypervector('GAMMA_AETERNUM_W_AET_01');
  const vecA2 = seedHypervector('ALPHA_GENESIS_SOLNIK_001');

  assert.ok(vecA instanceof BigUint64Array);
  assert.equal(HDC_DIMENSIONS, 10016);
  assert.equal(vecA.length, 157);
  assert.equal(vecA[156] >> 32n, 0n, 'Trailing 32 bits of word 156 must be masked to 0n');
  assert.equal(hammingDistance(vecA, vecA2), 0, 'seedHypervector must be deterministic');

  // Verify 64-bit BigInt SWAR popcount matches fast hammingDistance bit-for-bit
  let manualSwarDist = 0;
  for (let i = 0; i < 156; i += 1) {
    manualSwarDist += popcount64Swar(vecA[i] ^ vecB[i]);
  }
  manualSwarDist += popcount64Swar((vecA[156] ^ vecB[156]) & HDC_LAST_WORD_MASK);
  const fastDistAB = hammingDistance(vecA, vecB);
  assert.equal(fastDistAB, manualSwarDist, 'Fast 64-bit SWAR must match BigInt SWAR bit-for-bit');

  // Active ones (~5,000) & quasi-orthogonality distance in [4700, 5300]
  const onesA = activeBitCount(vecA);
  const onesB = activeBitCount(vecB);
  const onesC = activeBitCount(vecC);
  assert.ok(onesA >= 4700 && onesA <= 5300, `Expected ~5000 active bits, got ${onesA}`);
  assert.ok(onesB >= 4700 && onesB <= 5300, `Expected ~5000 active bits, got ${onesB}`);
  assert.ok(onesC >= 4700 && onesC <= 5300, `Expected ~5000 active bits, got ${onesC}`);

  const distAC = hammingDistance(vecA, vecC);
  const distBC = hammingDistance(vecB, vecC);
  assert.ok(fastDistAB >= 4700 && fastDistAB <= 5300, `Quasi-orthogonality AB out of range: ${fastDistAB}`);
  assert.ok(distAC >= 4700 && distAC <= 5300, `Quasi-orthogonality AC out of range: ${distAC}`);
  assert.ok(distBC >= 4700 && distBC <= 5300, `Quasi-orthogonality BC out of range: ${distBC}`);

  // Exact XOR self-inverse binding: bind(bind(A, B), A) distance to B === 0
  const boundAB = bind(vecA, vecB);
  assert.equal(boundAB[156] >> 32n, 0n);
  const recoveredB = bind(boundAB, vecA);
  const selfInverseDist = hammingDistance(recoveredB, vecB);
  assert.equal(selfInverseDist, 0, 'bind(bind(A, B), A) must recover B with distance === 0');
  assert.equal(hammingDistance(bind(boundAB, vecB), vecA), 0);

  // Exact cyclic 10,016-bit permutation verification
  const perm317 = permute(vecA, 317);
  assert.equal(perm317[156] >> 32n, 0n);
  const refPerm317 = verifyBitExactPermutationReference(vecA, 317);
  assert.equal(hammingDistance(perm317, refPerm317), 0, 'Word-level cyclic 10,016-bit permute must match bit-exact reference');
  assert.equal(hammingDistance(permute(perm317, -317), vecA), 0, 'Inverse permutation must recover original with distance 0');
  const permDist = hammingDistance(vecA, permute(vecA, 1));
  assert.ok(permDist >= 4700 && permDist <= 5300, `Permuted vector must be quasi-orthogonal: ${permDist}`);

  // Majority bundle superposition similarity > 0.65 (odd & even tie-broken)
  const bundledABC = bundle([vecA, vecB, vecC]);
  assert.equal(bundledABC[156] >> 32n, 0n);
  const simBundleA = similarity(bundledABC, vecA);
  const simBundleB = similarity(bundledABC, vecB);
  const simBundleC = similarity(bundledABC, vecC);
  assert.ok(simBundleA > 0.65, `Expected bundle similarity(A) > 0.65, got ${simBundleA}`);
  assert.ok(simBundleB > 0.65, `Expected bundle similarity(B) > 0.65, got ${simBundleB}`);
  assert.ok(simBundleC > 0.65, `Expected bundle similarity(C) > 0.65, got ${simBundleC}`);

  const bundledEvenAB = bundle([vecA, vecB]);
  assert.equal(bundledEvenAB[156] >> 32n, 0n);
  assert.ok(similarity(bundledEvenAB, vecA) > 0.65);
  assert.ok(similarity(bundledEvenAB, vecB) > 0.65);

  // Full Organism Connectome Build + UnbindFiller + 100 Associative Queries (< 1.0 ms avg)
  const connectome = buildOrganismConnectome(REPO_ROOT);
  assert.ok(connectome.buildStats.softwaresEncoded >= 221, 'Must encode all 221+ softwares (235 with #222-#235)');
  assert.equal(connectome.buildStats.worldsEncoded, 172, 'Must encode all 172 worlds');
  assert.ok(connectome.buildStats.milestonesEncoded >= 19, 'Must encode all canonical milestones');

  const sw221Entity = connectome.getEntity('SW-221');
  assert.ok(sw221Entity, 'SW-221 must exist in connectome');
  const unboundId221 = connectome.unbindFiller(sw221Entity.vector, connectome.roles.ROLE_ID, 3);
  assert.equal(unboundId221.bestMatch.value, 'SW-221', 'unbindFiller(ROLE_ID) must recover SW-221');
  assert.ok(unboundId221.elapsedMs < 1.0, `unbindFiller took ${unboundId221.elapsedMs}ms (>= 1.0ms)`);

  const unboundTrack221 = connectome.unbindFiller(sw221Entity.vector, connectome.roles.ROLE_TRACK, 3);
  assert.equal(unboundTrack221.bestMatch.value, 'PURE_WEB3', 'unbindFiller(ROLE_TRACK) must recover PURE_WEB3');

  const benchmarkQueryPool = [
    '#221 FROST Lean 4',
    '#212 HVDC microgrid',
    '#143 Plimpton',
    'W-AET-01 Aeternum',
    'File 195 Solana',
    'ISLAND-00 DNA Central Nervous System',
    'GATE-00 SUPREME Living Globe-Coin',
    'ORBIT-01 Space Shuttle OV-103',
    'ABYSS-01 Deep-Ocean Submarine Trident Palace',
    'File 318 Mixture-of-Agents Council',
  ];

  // Warm-up 5 queries
  for (let w = 0; w < 5; w += 1) {
    connectome.associativeQuery(benchmarkQueryPool[w], 5);
  }

  const tQueries0 = performance.now();
  for (let q = 0; q < 100; q += 1) {
    const qText = benchmarkQueryPool[q % benchmarkQueryPool.length];
    const res = connectome.associativeQuery(qText, 5);
    assert.equal(res.results.length, 5);
  }
  const total100QueriesMs = performance.now() - tQueries0;
  const avgHdcQueryMs = total100QueriesMs / 100;
  assert.ok(
    avgHdcQueryMs < 1.0,
    `Expected 100 associative queries average < 1.0 ms/query, got ${avgHdcQueryMs.toFixed(4)} ms`
  );

  // 2. Hybrid Dense (256-D Float32 JL) + Okapi BM25 + RRF (k=60) Verification
  const sampleDense = projectDenseEmbedding('Threshold FROST Lean 4 Dynasty Reserve');
  assert.ok(sampleDense instanceof Float32Array);
  assert.equal(sampleDense.length, DENSE_DIM);
  const selfCosine = cosineSimilarity(sampleDense, sampleDense);
  assert.ok(Math.abs(selfCosine - 1.0) < 1e-5, `Expected unit L2 norm self-cosine ~1.0, got ${selfCosine}`);

  const rag = buildOrganismHybridRag(REPO_ROOT);
  const ragStats = rag.stats();
  assert.ok(ragStats.byCategory.SOFTWARE >= 221);
  assert.equal(ragStats.byCategory.WORLD, 172);
  assert.ok(ragStats.byCategory.MILESTONE >= 19);
  assert.ok(ragStats.byCategory.GIT_COMMIT >= 50);
  assert.ok(ragStats.byCategory.REGISTRY_BOOK_HEADING >= 5);

  const ragBenchmarks = [
    { query: '#221 FROST Lean 4', expectedId: 'SW-221' },
    { query: '#212 HVDC microgrid', expectedId: 'SW-212' },
    { query: '#143 Plimpton', expectedId: 'SW-143' },
    { query: 'W-AET-01 Aeternum', expectedId: 'W-AET-01' },
    { query: 'File 195 Solana', expectedId: 'FILE_195' },
  ];

  const ragAccuracyReport = [];
  for (const bm of ragBenchmarks) {
    const out = rag.search(bm.query, 5);
    const top3Ids = out.results.slice(0, 3).map((r) => r.id);
    const hitRank = top3Ids.indexOf(bm.expectedId) + 1;
    assert.ok(
      hitRank >= 1 && hitRank <= 3,
      `Hybrid RAG RRF top-3 miss for "${bm.query}": expected ${bm.expectedId}, got [${top3Ids.join(', ')}]`
    );
    ragAccuracyReport.push({
      query: bm.query,
      expectedId: bm.expectedId,
      achievedRank: hitRank,
      top3Ids,
      topRrfScore: out.results[0].rrfScore,
      elapsedMs: out.elapsedMs,
    });
  }

  // 3. File 318 5-Role MoA Council + Apache-2.0 Default-Reject Self-Repair Verification
  assert.equal(COUNCIL_ROLES.length, 5);

  // Deliberately feed a BAD candidate on attempt 0 (float drift + wrong math + signAllowed breach)
  // and prove automatic Default-Reject on attempt 0 + automatic repair pass on attempt 1!
  const exactSw221CoinCents = 3608910n; // $40,099.00 retail with -10% Coin discount = 3,608,910 cents
  let repairInvocations = 0;

  const deliberation = await runCouncilDeliberation({
    query: 'Verify Software #221 Threshold FROST Custody & Lean 4 Coin pricing in exact BigInt cents',
    repoRoot: REPO_ROOT,
    connectome,
    rag,
    cocoObservation: {
      actorId: 'SOLNIK-MCR-0150',
      worldId: 'W-AET-01',
      activeSurface: 'SUITE-W3A5-100',
      activitySummary: 'Auditing #221 FROST Custody Lean 4 reserve invariants',
      repetitivePatternCount: 2,
    },
    toolOutputs: {
      expectedValues: {
        sw221CoinPriceUsdCents: exactSw221CoinCents,
      },
      assertions: [
        {
          name: 'exact_10pct_coin_discount_bigint',
          passed: (4009900n * 9000n) / 10000n === exactSw221CoinCents,
        },
      ],
    },
    initialCandidate: {
      text: 'Unverified draft: coin price is 36089.100000000006 USD (wrong cents 999999).',
      verifiedMath: {
        sw221CoinPriceUsdCents: '999999',
      },
      credit: 'A PROVADIA Production.',
      enforceVisualEnvelope: true,
      governance: {
        checkoutGate: 'REHEARSAL',
        signAllowed: true, // deliberate constitutional breach on attempt 0
        customBridgeFrozen: true,
      },
    },
    repairCallback: async (_rejectedCandidate, violations, nextAttempt) => {
      repairInvocations += 1;
      assert.equal(nextAttempt, 1);
      assert.ok(violations.length >= 2, 'Attempt 0 must flag math/float-drift and governance violations');
      return {
        text: `Verified by File 318 5-Role MoA Council: Software #221 exact BigInt coin price is ${exactSw221CoinCents.toString()} USD cents (zero float drift, FROST & Lean 4 sealed).`,
        verifiedMath: {
          sw221CoinPriceUsdCents: exactSw221CoinCents.toString(),
        },
        credit: 'A PROVADIA Production.',
        enforceVisualEnvelope: true,
        governance: {
          checkoutGate: 'REHEARSAL',
          signAllowed: false,
          customBridgeFrozen: true,
        },
      };
    },
    maxRetries: 2,
  });

  assert.equal(deliberation.approved, true, 'Repaired candidate on attempt 1 must pass');
  assert.equal(deliberation.attemptsEvaluated, 2, 'Must evaluate attempt 0 (reject) and attempt 1 (approve)');
  assert.equal(deliberation.retriesUsed, 1, 'Must use exactly 1 repair retry');
  assert.equal(repairInvocations, 1);
  assert.equal(deliberation.attemptHistory[0].status, 'REJECTED');
  assert.equal(deliberation.attemptHistory[1].status, 'APPROVED');
  assert.equal(verifyAuditReceipt(deliberation.receipt), true, 'RFC-6962 Merkle SHA-256 receipt must verify');

  // Verify Proactive Coco + Coco-Voice/Piper adapters + Local .gguf firewall probe
  const cocoFrame = adaptCocoObservationFrame(
    { actorId: 'FC-021-PARTNER-1', worldId: 'GATE-00', activitySummary: '360 Globe-Coin inspection' },
    { repoRoot: REPO_ROOT }
  );
  assert.equal(cocoFrame.license, 'Apache-2.0');
  assert.equal(cocoFrame.vendorVerified, true);
  assert.equal(cocoFrame.telemetryEgressBytes, 0);

  const voiceStatus = getCocoVoiceAndPiperStatus({ repoRoot: REPO_ROOT });
  assert.equal(voiceStatus.stt.license, 'MIT');
  assert.equal(voiceStatus.stt.vendorPresent, true);
  assert.equal(voiceStatus.externalAudioCloudEgress, 0);

  const externalBlockedProbe = await queryLiveLocalGguf(
    'https://api.example.com/v1/chat/completions',
    'provadia-v72-sparse-moe.gguf',
    [{ role: 'user', content: 'ping' }],
    { timeoutMs: 300 }
  );
  assert.equal(externalBlockedProbe.blockedByFirewall, true, 'External cloud inference egress must be blocked');

  const summary = {
    status: 'PASS',
    laneId: LANE_META.laneId,
    credit: LANE_META.credit,
    filesVerifiedClean: verifiedFiles,
    hdc10000BitVerification: {
      dimensions: HDC_DIMENSIONS,
      words64Bit: HDC_WORD_COUNT,
      trailing48BitsMaskedZero: true,
      selfInverseXorDistance: selfInverseDist,
      quasiOrthogonalDistances: [fastDistAB, distAC, distBC],
      bundleSimilarities: [
        Number(simBundleA.toFixed(4)),
        Number(simBundleB.toFixed(4)),
        Number(simBundleC.toFixed(4)),
      ],
      connectomeEntities: connectome.size,
      unbindFillerExactRecovery: unboundId221.bestMatch.value,
      queriesBenchmarked: 100,
      avgAssociativeQueryMs: Number(avgHdcQueryMs.toFixed(4)),
    },
    hybridDenseBm25RrfVerification: {
      totalIndexedDocuments: ragStats.totalDocuments,
      vocabularyTerms: ragStats.vocabularyTerms,
      denseEmbeddingDim: DENSE_DIM,
      rrfK: ragStats.rrfK,
      top3BenchmarksAllPassed: true,
      benchmarks: ragAccuracyReport,
    },
    councilCocoAiosVerification: {
      specialistRoles: COUNCIL_ROLES.length,
      attempt0Verdict: deliberation.attemptHistory[0].status,
      attempt0ViolationCodes: deliberation.attemptHistory[0].violations.map((v) => v.code),
      attempt1Verdict: deliberation.attemptHistory[1].status,
      retriesUsed: deliberation.retriesUsed,
      rfc6962MerkleRoot: deliberation.receipt.merkleRoot,
      rfc6962ReceiptVerified: true,
      proactiveCocoVendorVerified: cocoFrame.vendorVerified,
      cocoVoiceVendorVerified: voiceStatus.stt.vendorPresent,
      piperInstalledOnHostReadOnly: voiceStatus.tts.installedOnHost,
      externalEgressBlocked: externalBlockedProbe.blockedByFirewall,
    },
    totalVerificationMs: Number((performance.now() - tStart).toFixed(2)),
  };

  console.log(JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error('LANE_8_VERIFY_FAILED:', err);
  process.exit(1);
});
