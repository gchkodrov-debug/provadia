// A PROVADIA Production.
/**
 * Lane 6 Verification Harness (`lane6_verify.mjs`)
 * Verifies:
 *  1. All 2,800 modules across Suites #176-#203 from `modules_7276_registry.json` (2800/2800 PASS)
 *  2. Primal Two-Phase Tableau Simplex LP exact optimum, shadow dual prices & KKT primal feasibility
 *  3. Dinic's Blocking-Flow Max-Flow === Min-Cut theorem on a multi-path network + Binary-Heap Dijkstra
 *  4. Exact BigInt Fixed-Point VaR / CVaR (95% & 99%) + HHI concentration index
 *  5. Policy Bytecode Compiler/VM gas metering + 3f+1 BFT Quorum Intersection & Consistent-Hash Ring
 *  6. STRICT_MODULE_BOUNDARY throws `STRICT_MODULE_BOUNDARY_VIOLATION` on cross-suite calls (#176 -> #177)
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  LANE_META,
  assertSuiteBoundary,
  executeLaneModule,
  solveSimplexLP,
  dijkstraShortestPath,
  solveDinicMaxFlowMinCut,
  computeFixedPointRiskMetrics,
  compilePolicyBytecode,
  executePolicyVM,
  ConsistentHashRing,
  verifyBftQuorumIntersection,
} from './index.mjs';

const REGISTRY_PATH = '/root/provadia-forge/v72_organism/modules/modules_7276_registry.json';

function verifySimplexStandalone() {
  // Analytical benchmark LP:
  // Maximize z = 5*x1 + 4*x2 + 3*x3
  // s.t.  2*x1 + 3*x2 + 1*x3 <= 5
  //       4*x1 + 1*x2 + 2*x3 <= 11
  //       3*x1 + 4*x2 + 2*x3 <= 8
  // Unique optimum: x* = [2, 0, 1], z* = 13, dual shadow prices y* = [1, 0, 1]
  const lp1 = solveSimplexLP(
    [5, 4, 3],
    [
      [2, 3, 1],
      [4, 1, 2],
      [3, 4, 2],
    ],
    [5, 11, 8]
  );
  assert.equal(lp1.status, 'OPTIMAL');
  assert.ok(Math.abs(lp1.objective - 13) < 1e-9, `Expected z*=13, got ${lp1.objective}`);
  assert.ok(Math.abs(lp1.x[0] - 2) < 1e-9 && Math.abs(lp1.x[1]) < 1e-9 && Math.abs(lp1.x[2] - 1) < 1e-9);
  assert.ok(
    Math.abs(lp1.shadowPrices[0] - 1) < 1e-9 &&
      Math.abs(lp1.shadowPrices[1]) < 1e-9 &&
      Math.abs(lp1.shadowPrices[2] - 1) < 1e-9
  );
  assert.equal(lp1.kkt.primalFeasible, true);
  assert.equal(lp1.kkt.dualFeasible, true);
  assert.equal(lp1.kkt.complementarySlackness, true);

  // Two-Phase LP with negative RHS (x1 + x2 >= 4 <=> -x1 - x2 <= -4; x1 + 2*x2 <= 10; max -2*x1 - 3*x2 => x*=[4,0], z*=-8)
  const lp2 = solveSimplexLP([-2, -3], [[-1, -1], [1, 2]], [-4, 10]);
  assert.equal(lp2.status, 'OPTIMAL');
  assert.ok(Math.abs(lp2.objective - -8) < 1e-9);
  assert.ok(Math.abs(lp2.x[0] - 4) < 1e-9 && Math.abs(lp2.x[1]) < 1e-9);
  assert.equal(lp2.kkt.primalFeasible, true);
  assert.equal(lp2.kkt.dualFeasible, true);

  return {
    benchmarkObjective: lp1.objective,
    benchmarkPrimal: lp1.x,
    benchmarkShadowPrices: lp1.shadowPrices,
    twoPhaseObjective: lp2.objective,
    kktPrimalFeasible: lp1.kkt.primalFeasible && lp2.kkt.primalFeasible,
  };
}

function verifyDinicAndDijkstraStandalone() {
  // Multi-path 6-node network (CLRS canonical flow network: exact max-flow = min-cut = 23)
  const edges = [
    { from: 0, to: 1, capacity: 16 },
    { from: 0, to: 2, capacity: 13 },
    { from: 1, to: 2, capacity: 10 },
    { from: 2, to: 1, capacity: 4 },
    { from: 1, to: 3, capacity: 12 },
    { from: 3, to: 2, capacity: 9 },
    { from: 2, to: 4, capacity: 14 },
    { from: 4, to: 3, capacity: 7 },
    { from: 3, to: 5, capacity: 20 },
    { from: 4, to: 5, capacity: 4 },
  ];

  const flowRes = solveDinicMaxFlowMinCut(6, edges, 0, 5);
  assert.equal(flowRes.maxFlow, 23);
  assert.equal(flowRes.minCutCapacity, 23);
  assert.equal(flowRes.maxFlow, flowRes.minCutCapacity);
  assert.equal(flowRes.theoremVerified, true);
  assert.equal(flowRes.flowConservationVerified, true);

  const sp = dijkstraShortestPath(
    6,
    edges.map((e) => ({ from: e.from, to: e.to, weight: e.capacity })),
    0,
    5
  );
  assert.equal(sp.targetDistance, 31); // 0 -> 2 (13) -> 4 (14) -> 5 (4) = 31
  assert.deepEqual(sp.path, [0, 2, 4, 5]);
  assert.equal(sp.triangleInequalityVerified, true);

  return {
    maxFlow: flowRes.maxFlow,
    minCutCapacity: flowRes.minCutCapacity,
    maxFlowEqualsMinCut: flowRes.maxFlow === flowRes.minCutCapacity && flowRes.theoremVerified,
    cutPartitionS: flowRes.sourcePartitionS,
    cutPartitionT: flowRes.sinkPartitionT,
    dijkstraShortestDistance: sp.targetDistance,
  };
}

function verifyRiskCompilerAndBftStandalone() {
  // 100 exact BigInt PnL observations: -10000n, -9900n, ..., -100n
  const pnl = Array.from({ length: 100 }, (_, idx) => -BigInt((100 - idx) * 100));
  const risk = computeFixedPointRiskMetrics(pnl, [5000n, 3000n, 2000n]);
  // Losses sorted desc: 10000, 9900, 9800, 9700, 9600 => VaR95 = 9600n, CVaR95 = 9800n, VaR99 = 10000n, CVaR99 = 10000n
  assert.equal(risk.var95, 9600n);
  assert.equal(risk.cvar95, 9800n);
  assert.equal(risk.var99, 10000n);
  assert.equal(risk.cvar99, 10000n);
  assert.equal(risk.hhiBps, 3800n); // 0.5^2 + 0.3^2 + 0.2^2 = 0.38 = 3800 bps
  assert.equal(risk.coherenceVerified, true);

  // Policy bytecode compiler + bounded VM + gas exhaustion trap
  const prog = compilePolicyBytecode(
    '(stake * 100 / supply >= 67) && (clamp(latency_ms, 0, 500) <= 50) && !(frozen == 0)'
  );
  const vmPass = executePolicyVM(prog, { stake: 700n, supply: 1000n, latency_ms: 22n, frozen: 1n });
  assert.equal(vmPass.passed, true);

  let outOfGasThrown = false;
  try {
    executePolicyVM(prog, { stake: 700n, supply: 1000n, latency_ms: 22n, frozen: 1n }, { gasLimit: 5 });
  } catch (err) {
    outOfGasThrown = err.code === 'VM_OUT_OF_GAS';
  }
  assert.equal(outOfGasThrown, true);

  // BFT 3f+1 (N=10, f=3, |Q|=7 => |Q1 ∩ Q2| >= 4)
  const validators = Array.from({ length: 10 }, (_, i) => `val-${i}`);
  const ring = new ConsistentHashRing(validators, 32);
  const q1 = ring.getReplicaNodes('shard-alpha', 7);
  const q2 = ring.getReplicaNodes('shard-omega', 7);
  const bft = verifyBftQuorumIntersection(validators, q1, q2);
  assert.equal(bft.safetyVerified, true);
  assert.ok(bft.quorumIntersectionCount >= 4);

  return {
    var95: risk.var95.toString(),
    cvar95: risk.cvar95.toString(),
    cvar99: risk.cvar99.toString(),
    hhiBps: risk.hhiBps.toString(),
    policyBytecodeHash: prog.bytecodeHash.slice(0, 16),
    outOfGasGuardVerified: outOfGasThrown,
    bftQuorumIntersection: bft.quorumIntersectionCount,
  };
}

function verifyStrictBoundaryViolations(lane6Modules) {
  const mod176 = lane6Modules.find((m) => m.softwareId === 176);
  const mod177 = lane6Modules.find((m) => m.softwareId === 177);
  const mod203 = lane6Modules.find((m) => m.softwareId === 203);
  assert.ok(mod176 && mod177 && mod203);

  let crossSuite176To177Caught = false;
  try {
    executeLaneModule(mod177, mod177.testVector, 176);
  } catch (err) {
    crossSuite176To177Caught =
      err.code === 'STRICT_MODULE_BOUNDARY_VIOLATION' &&
      err.message.includes('STRICT_MODULE_BOUNDARY_VIOLATION');
  }
  assert.equal(crossSuite176To177Caught, true, 'Caller suite #176 calling #177 must throw STRICT_MODULE_BOUNDARY_VIOLATION');

  let directGuardCrossSuiteCaught = false;
  try {
    assertSuiteBoundary(202, mod203);
  } catch (err) {
    directGuardCrossSuiteCaught = err.code === 'STRICT_MODULE_BOUNDARY_VIOLATION';
  }
  assert.equal(directGuardCrossSuiteCaught, true);

  let outOfLaneCaught = false;
  try {
    assertSuiteBoundary(175, { ...mod176, softwareId: 175 });
  } catch (err) {
    outOfLaneCaught = err.code === 'STRICT_MODULE_BOUNDARY_VIOLATION';
  }
  assert.equal(outOfLaneCaught, true);

  return {
    crossSuite176Calling177Rejected: crossSuite176To177Caught,
    crossSuite202Calling203Rejected: directGuardCrossSuiteCaught,
    outOfLane175Rejected: outOfLaneCaught,
  };
}

function main() {
  const startedAt = performance.now();
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  const allModules = Array.isArray(registry) ? registry : registry.modules;

  const lane6Modules = allModules.filter((m) => m.softwareId >= 176 && m.softwareId <= 203);
  assert.equal(lane6Modules.length, 2800, `Expected 2800 Lane 6 modules, got ${lane6Modules.length}`);

  let passed = 0;
  let nonWeb3Passed = 0;
  let pureWeb3Passed = 0;
  const perTierCounts = { C: 0, D: 0, E: 0 };
  const suitePassCounts = new Map();

  for (let i = 0; i < lane6Modules.length; i++) {
    const mod = lane6Modules[i];
    const res = executeLaneModule(mod, mod.testVector, mod.softwareId);
    assert.equal(res.status, 'PASS', `Module ${mod.moduleId} (suite #${mod.softwareId}) failed`);
    assert.equal(res.invariantVerified, true);
    passed++;
    if (res.track === 'NON_WEB3') nonWeb3Passed++;
    if (res.track === 'PURE_WEB3') pureWeb3Passed++;
    perTierCounts[res.tier]++;
    suitePassCounts.set(mod.softwareId, (suitePassCounts.get(mod.softwareId) ?? 0) + 1);
  }

  assert.equal(passed, 2800);
  assert.equal(nonWeb3Passed, 1400);
  assert.equal(pureWeb3Passed, 1400);
  assert.equal(suitePassCounts.size, 28);
  for (const [suiteId, count] of suitePassCounts.entries()) {
    assert.equal(count, 100, `Expected 100 modules in suite #${suiteId}, got ${count}`);
  }

  const simplexProof = verifySimplexStandalone();
  const flowProof = verifyDinicAndDijkstraStandalone();
  const riskPolicyBftProof = verifyRiskCompilerAndBftStandalone();
  const boundaryProof = verifyStrictBoundaryViolations(lane6Modules);

  const elapsedMs = Math.round((performance.now() - startedAt) * 100) / 100;
  const summary = {
    status: 'PASS',
    laneMeta: LANE_META,
    modulesExecuted: lane6Modules.length,
    modulesPassed: passed,
    passRate: `${passed}/${lane6Modules.length}`,
    trackBreakdown: {
      NON_WEB3: nonWeb3Passed,
      PURE_WEB3: pureWeb3Passed,
    },
    tierBreakdown: perTierCounts,
    simplexVerification: simplexProof,
    dinicMaxFlowMinCutVerification: flowProof,
    riskPolicyAndBftVerification: riskPolicyBftProof,
    strictModuleBoundaryVerification: boundaryProof,
    elapsedMs,
  };

  console.log(JSON.stringify(summary, null, 2));
  process.exit(0);
}

main();
