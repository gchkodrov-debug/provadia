// A PROVADIA Production.
/**
 * Lane 6 ($1B-$100B Decacorn, Mega & Hyperscale Suites #176-#203 — 2,800 Deterministic Modules)
 * Public Barrel Exports
 */

import {
  solveSimplexLP,
  MinBinaryHeap,
  dijkstraShortestPath,
  solveDinicMaxFlowMinCut,
  computeFixedPointRiskMetrics,
  computeHhiBps,
} from './optimization_simplex_graph.mjs';

import {
  tokenizePolicyDSL,
  parsePolicyAST,
  compilePolicyBytecode,
  executePolicyVM,
  evaluatePolicyRuleset,
  ConsistentHashRing,
  verifyBftQuorumIntersection,
  incrementVectorClock,
  mergeVectorClocks,
  compareVectorClocks,
  sortCausalEvents,
  evaluateTokenBucketAndSlashing,
} from './policy_compiler_and_web3_consensus.mjs';

import {
  LANE6_MIN_SUITE,
  LANE6_MAX_SUITE,
  SUITE_CATALOG_176_203,
  StrictModuleBoundaryError,
  assertSuiteBoundary,
  executeLaneModule,
} from './suites_176_203_dispatcher.mjs';

export const LANE_META = Object.freeze({
  laneId: 6,
  laneCode: 'LANE_6_DECACORN_MEGA_HYPERSCALE',
  valuationBand: '$1B-$100B',
  tiers: Object.freeze(['C', 'D', 'E']),
  suites: Object.freeze([176, 203]),
  suiteCount: 28,
  nonWeb3SuiteCount: 14,
  pureWeb3SuiteCount: 14,
  modulesPerSuite: 100,
  moduleCount: 2800,
  strictModuleBoundary: true,
});

export {
  LANE6_MIN_SUITE,
  LANE6_MAX_SUITE,
  SUITE_CATALOG_176_203,
  StrictModuleBoundaryError,
  assertSuiteBoundary,
  executeLaneModule,
  solveSimplexLP,
  MinBinaryHeap,
  dijkstraShortestPath,
  solveDinicMaxFlowMinCut,
  computeFixedPointRiskMetrics,
  computeHhiBps,
  tokenizePolicyDSL,
  parsePolicyAST,
  compilePolicyBytecode,
  executePolicyVM,
  evaluatePolicyRuleset,
  ConsistentHashRing,
  verifyBftQuorumIntersection,
  incrementVectorClock,
  mergeVectorClocks,
  compareVectorClocks,
  sortCausalEvents,
  evaluateTokenBucketAndSlashing,
};
