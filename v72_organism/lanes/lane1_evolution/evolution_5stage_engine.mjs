// PROVADIA v72 — Lane 1: EVOLUTION 5-Stage Autonomous Software & Spatial Factory
// Stages:
//   1. STAGE_1_SPEC_AST           — Canonical Specification AST & License/Invariant Normalization
//   2. STAGE_2_DAG_ARCHITECT      — Kahn Topological Sort, Wave Stratification & Cycle Detection
//   3. STAGE_3_GOLDEN_ANGLE_VEIN  — Phyllotaxis (r, theta, x, y, z) + Crown/Keel Cubic Bezier Veins
//   4. STAGE_4_CODE_AND_UGC_EMITTER — Deterministic ES Module Emitter + UGC Engine Asset Validator
//   5. STAGE_5_SANDBOX_VERIFIER   — Isolated node:vm + Disk Transaction Verifier with Auto-Rollback
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import {
  GOLDEN_ANGLE_DEG,
  GOLDEN_ANGLE_RAD,
  ISLAND_FLOOR,
  position as phyllotaxisPosition,
  sproutVeins,
  assertRatchetGate,
} from '../../../v68/autoSproutVein.mjs';

export const EVOLUTION_STAGES = Object.freeze([
  'STAGE_1_SPEC_AST',
  'STAGE_2_DAG_ARCHITECT',
  'STAGE_3_GOLDEN_ANGLE_VEIN',
  'STAGE_4_CODE_AND_UGC_EMITTER',
  'STAGE_5_SANDBOX_VERIFIER',
]);

export const PERMITTED_LICENSES = Object.freeze([
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ISC',
  'CC0-1.0',
  'PROVADIA-SOVEREIGN',
]);

const round6 = (n) => Math.round(Number(n) * 1e6) / 1e6;

function canonicalJson(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError(`Non-finite number in canonicalJson: ${value}`);
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function sha256Hex(input) {
  const payload = typeof input === 'string' || Buffer.isBuffer(input) ? input : canonicalJson(input);
  return crypto.createHash('sha256').update(payload).digest('hex');
}

export class DagCycleError extends Error {
  constructor(message, { cyclePath = [], residualNodes = [], totalNodes = 0, sortedCount = 0 } = {}) {
    super(message);
    this.name = 'DagCycleError';
    this.code = 'DAG_CYCLE_DETECTED';
    this.cyclePath = cyclePath;
    this.residualNodes = residualNodes;
    this.totalNodes = totalNodes;
    this.sortedCount = sortedCount;
  }
}

export class SpecValidationError extends Error {
  constructor(message, violations = []) {
    super(message);
    this.name = 'SpecValidationError';
    this.code = 'SPEC_AST_INVALID';
    this.violations = violations;
  }
}

function sanitizeSlug(rawId) {
  return String(rawId || 'evo_module')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'evo_module';
}

function sanitizeExportIdentifier(rawId) {
  const base = String(rawId || 'EvoModule')
    .trim()
    .replace(/[^a-zA-Z0-9_]+/g, '_');
  return /^[A-Za-z_]/.test(base) ? base : `M_${base}`;
}

function defaultArchitectureNodes() {
  return [
    { id: 'SPEC_CONTRACT', role: 'schema', weight: 1, dependsOn: [] },
    { id: 'DETERMINISTIC_MATH_CORE', role: 'compute', weight: 3, dependsOn: ['SPEC_CONTRACT'] },
    { id: 'GOLDEN_VEIN_ANCHOR', role: 'spatial', weight: 2, dependsOn: ['SPEC_CONTRACT'] },
    { id: 'UGC_ASSET_COMPILER', role: 'ugc', weight: 2, dependsOn: ['DETERMINISTIC_MATH_CORE', 'GOLDEN_VEIN_ANCHOR'] },
    { id: 'OBSIDIAN_SHOWROOM_SURFACE', role: 'presentation', weight: 2, dependsOn: ['DETERMINISTIC_MATH_CORE', 'UGC_ASSET_COMPILER'] },
    { id: 'INVARIANT_SEAL', role: 'verification', weight: 1, dependsOn: ['OBSIDIAN_SHOWROOM_SURFACE'] },
  ];
}

function defaultUgcAssets(id, index) {
  return [
    {
      assetId: `${id}-HERO-MESH`,
      type: 'MESH_3D',
      license: 'Apache-2.0',
      triangleCount: 12480,
      maxTriangles: 65536,
      uvBounds: [0, 0, 1, 1],
      aabb: { min: [-12, 0, -12], max: [12, 18, 12] },
      pbr: { albedoHex: '#050505', trimHex: '#D4AF37', metallic: 0.88, roughness: 0.22, ior: 1.52 },
      uri: `local://ugc/${sanitizeSlug(id)}/hero_mesh_${index}.bin`,
    },
    {
      assetId: `${id}-VEIN-CONDUIT`,
      type: 'PROCEDURAL_SPLINE',
      license: 'MIT',
      triangleCount: 4096,
      maxTriangles: 65536,
      uvBounds: [0, 0, 1, 1],
      aabb: { min: [-8, -180, -8], max: [8, 180, 8] },
      pbr: { albedoHex: '#D4AF37', trimHex: '#050505', metallic: 0.95, roughness: 0.16, ior: 1.48 },
      uri: `local://ugc/${sanitizeSlug(id)}/vein_conduit_${index}.bin`,
    },
  ];
}

/**
 * STAGE 1 — Parse and normalize specification input into a canonical typed AST.
 */
export function stage1SpecAst(rawInput = {}) {
  const parsed = typeof rawInput === 'string' ? JSON.parse(rawInput) : (rawInput || {});
  const violations = [];

  const id = String(parsed.id || 'EVO-LANE1-001').trim().toUpperCase();
  const title = String(parsed.title || 'Autonomous Deterministic Domain Blade').trim();
  const kind = String(parsed.kind || 'SOFTWARE_AND_3D_ISLAND').trim().toUpperCase();
  const index = parsed.index !== undefined ? Number(parsed.index) : 172;
  const regime = String(parsed.regime || 'REGIME_A_4RAIL').trim();
  const license = String(parsed.license || 'Apache-2.0').trim();

  if (!id || id.length < 2) violations.push('spec.id must contain at least 2 characters');
  if (!title) violations.push('spec.title must be non-empty');
  if (!Number.isInteger(index) || index < 0) violations.push(`spec.index must be a non-negative integer, got ${index}`);
  if (!PERMITTED_LICENSES.includes(license)) {
    violations.push(`spec.license "${license}" is not in permitted clean-room set [${PERMITTED_LICENSES.join(', ')}]`);
  }

  // Normalize DAG nodes & edges into AST nodes
  const rawNodes = Array.isArray(parsed.nodes) && parsed.nodes.length > 0
    ? parsed.nodes
    : defaultArchitectureNodes();

  const nodeMap = new Map();
  for (const item of rawNodes) {
    const nodeObj = typeof item === 'string' ? { id: item } : item;
    const nodeId = String(nodeObj?.id || '').trim();
    if (!nodeId) {
      violations.push('Every node in spec.nodes must have a non-empty string id');
      continue;
    }
    if (nodeMap.has(nodeId)) {
      violations.push(`Duplicate node id "${nodeId}" in spec.nodes`);
      continue;
    }
    const deps = Array.isArray(nodeObj.dependsOn)
      ? nodeObj.dependsOn.map((d) => String(d).trim()).filter(Boolean)
      : [];
    nodeMap.set(nodeId, {
      id: nodeId,
      role: String(nodeObj.role || 'compute'),
      weight: Number.isFinite(Number(nodeObj.weight)) && Number(nodeObj.weight) > 0 ? Number(nodeObj.weight) : 1,
      dependsOn: [...new Set(deps)],
    });
  }

  const explicitEdges = [];
  if (Array.isArray(parsed.edges)) {
    for (const edge of parsed.edges) {
      const from = String(Array.isArray(edge) ? edge[0] : edge?.from || '').trim();
      const to = String(Array.isArray(edge) ? edge[1] : edge?.to || '').trim();
      if (!from || !to) {
        violations.push(`Invalid edge descriptor: ${JSON.stringify(edge)}`);
        continue;
      }
      if (!nodeMap.has(from)) {
        nodeMap.set(from, { id: from, role: 'compute', weight: 1, dependsOn: [] });
      }
      if (!nodeMap.has(to)) {
        nodeMap.set(to, { id: to, role: 'compute', weight: 1, dependsOn: [] });
      }
      explicitEdges.push({ from, to });
    }
  }

  // Merge node.dependsOn (dep -> node) with explicitEdges (from -> to)
  const edgeKeySet = new Set();
  const canonicalEdges = [];
  for (const node of nodeMap.values()) {
    for (const dep of node.dependsOn) {
      if (!nodeMap.has(dep)) {
        nodeMap.set(dep, { id: dep, role: 'external_dep', weight: 1, dependsOn: [] });
      }
      const key = `${dep}->${node.id}`;
      if (!edgeKeySet.has(key)) {
        edgeKeySet.add(key);
        canonicalEdges.push({ from: dep, to: node.id });
      }
    }
  }
  for (const e of explicitEdges) {
    const key = `${e.from}->${e.to}`;
    if (!edgeKeySet.has(key)) {
      edgeKeySet.add(key);
      canonicalEdges.push({ from: e.from, to: e.to });
    }
  }

  // Normalize invariants
  const baseInvariants = [
    { id: 'INV_FINITE_NUMERIC', kind: 'FINITE_OUTPUT', required: true },
    { id: 'INV_DETERMINISTIC_REPLAY', kind: 'DETERMINISM', required: true },
    { id: 'INV_TOPOLOGICAL_TRACE', kind: 'DAG_ORDER_MATCH', required: true },
  ];
  const userInvariants = Array.isArray(parsed.invariants)
    ? parsed.invariants.map((inv, idx) => ({
        id: String(inv.id || `INV_CUSTOM_${idx + 1}`),
        kind: String(inv.kind || 'MIN_SCORE'),
        threshold: inv.threshold !== undefined ? Number(inv.threshold) : undefined,
        expectedValue: inv.expectedValue,
        field: inv.field ? String(inv.field) : 'metricValue',
        required: inv.required !== false,
      }))
    : [];

  if (violations.length > 0) {
    throw new SpecValidationError(`STAGE_1_SPEC_AST validation failed: ${violations.join('; ')}`, violations);
  }

  const canonicalNodes = [...nodeMap.values()].sort((a, b) => a.id.localeCompare(b.id));
  canonicalEdges.sort((a, b) => (a.from === b.from ? a.to.localeCompare(b.to) : a.from.localeCompare(b.from)));

  const ugcAssets = Array.isArray(parsed.ugcAssets) && parsed.ugcAssets.length > 0
    ? parsed.ugcAssets
    : defaultUgcAssets(id, index);

  const parameters = {
    scaleFactor: Number.isFinite(Number(parsed.parameters?.scaleFactor)) ? Number(parsed.parameters.scaleFactor) : 1.61803398875,
    baseSignal: Number.isFinite(Number(parsed.parameters?.baseSignal)) ? Number(parsed.parameters.baseSignal) : 42,
    iterations: Number.isInteger(parsed.parameters?.iterations) && parsed.parameters.iterations > 0
      ? parsed.parameters.iterations
      : 8,
  };

  const astCore = {
    astVersion: 'EVOLUTION_AST_V72',
    stage: 'STAGE_1_SPEC_AST',
    id,
    slug: sanitizeSlug(id),
    exportSymbol: sanitizeExportIdentifier(id),
    title,
    kind,
    index,
    regime,
    recurringMonthlyUsd: 0,
    license,
    strictModuleBoundary: true,
    showroomParts: 10,
    theme: { background: '#050505', gold: '#D4AF37' },
    nodes: canonicalNodes,
    edges: canonicalEdges,
    invariants: [...baseInvariants, ...userInvariants],
    ugcAssets,
    parameters,
    credit: 'A PROVADIA Production.',
  };

  return {
    ...astCore,
    specDigest: sha256Hex(astCore),
  };
}

function extractCycleWitness(residualNodeIds, adj) {
  const residualSet = new Set(residualNodeIds);
  // 0 = unvisited, 1 = visiting (on stack), 2 = visited
  const state = new Map();
  const parent = new Map();
  for (const id of residualNodeIds) state.set(id, 0);

  for (const startId of residualNodeIds) {
    if (state.get(startId) !== 0) continue;
    const stack = [{ id: startId, neighborIdx: 0 }];
    state.set(startId, 1);

    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      const neighbors = (adj.get(top.id) || []).filter((n) => residualSet.has(n));
      if (top.neighborIdx >= neighbors.length) {
        state.set(top.id, 2);
        stack.pop();
        continue;
      }
      const nextId = neighbors[top.neighborIdx++];
      if (nextId === top.id) {
        return [top.id, top.id];
      }
      const nextState = state.get(nextId);
      if (nextState === 1) {
        // Reconstruct cycle from stack
        const cycle = [nextId];
        for (let i = stack.length - 1; i >= 0; i--) {
          cycle.push(stack[i].id);
          if (stack[i].id === nextId) break;
        }
        cycle.reverse();
        return cycle;
      }
      if (nextState === 0) {
        parent.set(nextId, top.id);
        state.set(nextId, 1);
        stack.push({ id: nextId, neighborIdx: 0 });
      }
    }
  }
  return residualNodeIds.slice(0, 2);
}

/**
 * STAGE 2 — Kahn's Topological Sort, Wave Stratification, Critical Path & Cycle Detection.
 */
export function stage2DagArchitect(specAst) {
  const nodes = specAst?.nodes || [];
  const edges = specAst?.edges || [];

  const nodeById = new Map();
  const inDegree = new Map();
  const adj = new Map();
  const revAdj = new Map();

  for (const n of nodes) {
    nodeById.set(n.id, n);
    inDegree.set(n.id, 0);
    adj.set(n.id, []);
    revAdj.set(n.id, []);
  }

  for (const { from, to } of edges) {
    if (!nodeById.has(from) || !nodeById.has(to)) {
      throw new SpecValidationError(`Edge references unknown node: ${from} -> ${to}`, [`${from}->${to}`]);
    }
    adj.get(from).push(to);
    revAdj.get(to).push(from);
    inDegree.set(to, inDegree.get(to) + 1);
  }

  for (const list of adj.values()) list.sort();
  for (const list of revAdj.values()) list.sort();

  // Kahn's topological sort stratified into parallel execution waves
  let frontier = [...inDegree.entries()]
    .filter(([, deg]) => deg === 0)
    .map(([id]) => id)
    .sort();

  const topologicalOrder = [];
  const waves = [];
  const nodeWave = new Map();

  while (frontier.length > 0) {
    const currentWaveIndex = waves.length;
    waves.push([...frontier]);
    const nextFrontier = [];

    for (const u of frontier) {
      topologicalOrder.push(u);
      nodeWave.set(u, currentWaveIndex);
      for (const v of adj.get(u)) {
        const updated = inDegree.get(v) - 1;
        inDegree.set(v, updated);
        if (updated === 0) {
          nextFrontier.push(v);
        }
      }
    }
    frontier = nextFrontier.sort();
  }

  if (topologicalOrder.length !== nodes.length) {
    const residualNodes = [...inDegree.entries()]
      .filter(([, deg]) => deg > 0)
      .map(([id]) => id)
      .sort();
    const cyclePath = extractCycleWitness(residualNodes, adj);
    throw new DagCycleError(
      `STAGE_2_DAG_ARCHITECT detected dependency cycle: ${cyclePath.join(' -> ')}`,
      {
        cyclePath,
        residualNodes,
        totalNodes: nodes.length,
        sortedCount: topologicalOrder.length,
      }
    );
  }

  // Compute longest weighted critical path along topological order
  const dist = new Map();
  const pred = new Map();
  for (const id of topologicalOrder) {
    const w = nodeById.get(id).weight ?? 1;
    let bestPrev = null;
    let bestCost = 0;
    for (const p of revAdj.get(id)) {
      const candidate = dist.get(p) ?? 0;
      if (candidate > bestCost) {
        bestCost = candidate;
        bestPrev = p;
      }
    }
    dist.set(id, bestCost + w);
    pred.set(id, bestPrev);
  }

  let sinkNode = topologicalOrder[0] || null;
  let criticalWeight = 0;
  for (const [id, d] of dist.entries()) {
    if (d > criticalWeight) {
      criticalWeight = d;
      sinkNode = id;
    }
  }

  const criticalPath = [];
  let cursor = sinkNode;
  while (cursor) {
    criticalPath.push(cursor);
    cursor = pred.get(cursor);
  }
  criticalPath.reverse();

  const executionPlan = topologicalOrder.map((id, orderIndex) => ({
    id,
    orderIndex,
    wave: nodeWave.get(id),
    role: nodeById.get(id).role,
    weight: nodeById.get(id).weight,
    dependencies: revAdj.get(id),
    dependents: adj.get(id),
  }));

  const dagSummary = {
    stage: 'STAGE_2_DAG_ARCHITECT',
    acyclic: true,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    waveCount: waves.length,
    topologicalOrder,
    waves,
    criticalPath,
    criticalWeight,
    executionPlan,
  };

  return {
    ...dagSummary,
    dagDigest: sha256Hex(dagSummary),
  };
}

function evalCubicBezier3D(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const b0 = u * u * u;
  const b1 = 3 * u * u * t;
  const b2 = 3 * u * t * t;
  const b3 = t * t * t;
  return {
    x: round6(b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x),
    y: round6(b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y),
    z: round6(b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z),
  };
}

function evalCubicBezierDerivative3D(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const d0 = 3 * u * u;
  const d1 = 6 * u * t;
  const d2 = 3 * t * t;
  return {
    x: d0 * (p1.x - p0.x) + d1 * (p2.x - p1.x) + d2 * (p3.x - p2.x),
    y: d0 * (p1.y - p0.y) + d1 * (p2.y - p1.y) + d2 * (p3.y - p2.y),
    z: d0 * (p1.z - p0.z) + d1 * (p2.z - p1.z) + d2 * (p3.z - p2.z),
  };
}

function evalCubicBezierSecondDerivative3D(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return {
    x: 6 * u * (p2.x - 2 * p1.x + p0.x) + 6 * t * (p3.x - 2 * p2.x + p1.x),
    y: 6 * u * (p2.y - 2 * p1.y + p0.y) + 6 * t * (p3.y - 2 * p2.y + p1.y),
    z: 6 * u * (p2.z - 2 * p1.z + p0.z) + 6 * t * (p3.z - 2 * p2.z + p1.z),
  };
}

function computeBezierArcLengthAndCurvature(p0, p1, p2, p3, sampleSegments = 16) {
  // 5-point Gauss-Legendre quadrature on [0, 1] for high-precision arc length
  const glNodes = [
    0.046910077030668,
    0.230765344947158,
    0.5,
    0.769234655052842,
    0.953089922969332,
  ];
  const glWeights = [
    0.118463442528095,
    0.239314335249683,
    0.284444444444444,
    0.239314335249683,
    0.118463442528095,
  ];

  let arcLength = 0;
  for (let i = 0; i < glNodes.length; i++) {
    const d1 = evalCubicBezierDerivative3D(p0, p1, p2, p3, glNodes[i]);
    const speed = Math.hypot(d1.x, d1.y, d1.z);
    arcLength += glWeights[i] * speed;
  }

  const samples = [];
  let maxCurvature = 0;
  for (let s = 0; s <= sampleSegments; s++) {
    const t = s / sampleSegments;
    const pt = evalCubicBezier3D(p0, p1, p2, p3, t);
    const d1 = evalCubicBezierDerivative3D(p0, p1, p2, p3, t);
    const d2 = evalCubicBezierSecondDerivative3D(p0, p1, p2, p3, t);
    const cx = d1.y * d2.z - d1.z * d2.y;
    const cy = d1.z * d2.x - d1.x * d2.z;
    const cz = d1.x * d2.y - d1.y * d2.x;
    const speed = Math.hypot(d1.x, d1.y, d1.z);
    const curvature = speed > 1e-9 ? Math.hypot(cx, cy, cz) / (speed * speed * speed) : 0;
    if (curvature > maxCurvature) maxCurvature = curvature;
    samples.push({ t: round6(t), point: pt, curvature: round6(curvature) });
  }

  return {
    arcLength: round6(arcLength),
    maxCurvature: round6(maxCurvature),
    samples,
  };
}

/**
 * STAGE 3 — Deterministic Golden-Angle Phyllotaxis (r, theta, x, y, z) + Crown/Keel Bezier Veins.
 */
export function stage3GoldenAngleVein(specAst, dagPlan, opts = {}) {
  const crownY = Number.isFinite(opts.crownY) ? opts.crownY : 180;
  const keelY = Number.isFinite(opts.keelY) ? opts.keelY : -180;
  const sprouted = sproutVeins(specAst.id, specAst.index, { crownY, keelY });
  const pos = sprouted.position;

  const crownDesc = sprouted.veins[0];
  const keelDesc = sprouted.veins[1];

  const crownControlPoints = {
    p0: crownDesc.from,
    p1: { x: round6(pos.x * 0.25), y: round6(crownY + 24), z: round6(pos.z * 0.25) },
    p2: { x: round6(pos.x * 0.75), y: round6(pos.y + 48), z: round6(pos.z * 0.75) },
    p3: crownDesc.to,
    quadraticMidControl: crownDesc.control,
  };

  const keelControlPoints = {
    p0: keelDesc.from,
    p1: { x: round6(pos.x * 0.25), y: round6(keelY - 24), z: round6(pos.z * 0.25) },
    p2: { x: round6(pos.x * 0.75), y: round6(keelDesc.to.y - 48), z: round6(pos.z * 0.75) },
    p3: keelDesc.to,
    quadraticMidControl: keelDesc.control,
  };

  const crownGeometry = computeBezierArcLengthAndCurvature(
    crownControlPoints.p0,
    crownControlPoints.p1,
    crownControlPoints.p2,
    crownControlPoints.p3
  );
  const keelGeometry = computeBezierArcLengthAndCurvature(
    keelControlPoints.p0,
    keelControlPoints.p1,
    keelControlPoints.p2,
    keelControlPoints.p3
  );

  // Local satellite phyllotaxis positions around the island center for each DAG node
  const nodeSpatialAnchors = dagPlan.topologicalOrder.map((nodeId, k) => {
    const local = phyllotaxisPosition(k + 1, { spacing: 4.5, r0: 6, yBase: pos.y, yAmplitude: 2.0 });
    return {
      nodeId,
      localIndex: k + 1,
      r: local.r,
      theta: local.theta,
      thetaDeg: local.thetaDeg,
      x: round6(pos.x + local.x),
      y: round6(local.y),
      z: round6(pos.z + local.z),
    };
  });

  const ratchetCheck = assertRatchetGate({
    islands: Math.max(ISLAND_FLOOR, specAst.index),
    signAllowed: false,
    enterBypass: false,
    background: specAst.theme.background,
    gold: specAst.theme.gold,
    credit: 'A PROVADIA Production.',
    blueprintLockChanged: 0,
    costUSD: 0,
    vpsTouched: false,
  });

  return {
    stage: 'STAGE_3_GOLDEN_ANGLE_VEIN',
    goldenAngleDeg: GOLDEN_ANGLE_DEG,
    goldenAngleRad: round6(GOLDEN_ANGLE_RAD),
    islandId: sprouted.id,
    index: specAst.index,
    phyllotaxis: pos,
    crownBezier: {
      id: crownDesc.id,
      hemisphere: 'crown',
      carries: crownDesc.carries,
      controlPoints: crownControlPoints,
      ...crownGeometry,
    },
    keelBezier: {
      id: keelDesc.id,
      hemisphere: 'keel',
      carries: keelDesc.carries,
      controlPoints: keelControlPoints,
      ...keelGeometry,
    },
    nodeSpatialAnchors,
    ratchetGate: ratchetCheck,
  };
}

/**
 * Validate UGC Engine 3D/Spatial/Material Asset Pack deterministically.
 */
export function validateUgcAssetPack(assets = []) {
  if (!Array.isArray(assets) || assets.length === 0) {
    return { valid: false, assetCount: 0, totalTriangles: 0, errors: ['ugcAssets pack must contain >= 1 asset'], validatedAssets: [] };
  }

  const errors = [];
  const validatedAssets = [];
  let totalTriangles = 0;

  for (let i = 0; i < assets.length; i++) {
    const a = assets[i] || {};
    const assetId = String(a.assetId || `UGC_ASSET_${i}`);
    const assetErrors = [];

    const license = String(a.license || '');
    if (!PERMITTED_LICENSES.includes(license)) {
      assetErrors.push(`${assetId}: non-compliant license "${license}"`);
    }

    const tris = Number(a.triangleCount ?? 0);
    const maxTris = Number(a.maxTriangles ?? 65536);
    if (!Number.isInteger(tris) || tris < 0 || tris > maxTris) {
      assetErrors.push(`${assetId}: triangleCount ${tris} exceeds budget [0, ${maxTris}]`);
    } else {
      totalTriangles += tris;
    }

    const uv = Array.isArray(a.uvBounds) ? a.uvBounds : [0, 0, 1, 1];
    if (uv.length !== 4 || uv[0] < 0 || uv[1] < 0 || uv[2] > 1 || uv[3] > 1 || uv[0] > uv[2] || uv[1] > uv[3]) {
      assetErrors.push(`${assetId}: uvBounds ${JSON.stringify(uv)} outside normalized [0, 1] atlas domain`);
    }

    const min = a.aabb?.min;
    const max = a.aabb?.max;
    if (
      !Array.isArray(min) || !Array.isArray(max) || min.length !== 3 || max.length !== 3 ||
      min.some((v) => !Number.isFinite(v)) || max.some((v) => !Number.isFinite(v)) ||
      min[0] > max[0] || min[1] > max[1] || min[2] > max[2]
    ) {
      assetErrors.push(`${assetId}: malformed or inverted 3D AABB bounds`);
    }

    const metallic = Number(a.pbr?.metallic ?? 0.5);
    const roughness = Number(a.pbr?.roughness ?? 0.5);
    const ior = Number(a.pbr?.ior ?? 1.5);
    if (!Number.isFinite(metallic) || metallic < 0 || metallic > 1) {
      assetErrors.push(`${assetId}: PBR metallic ${metallic} outside [0, 1]`);
    }
    if (!Number.isFinite(roughness) || roughness < 0.02 || roughness > 1) {
      assetErrors.push(`${assetId}: PBR roughness ${roughness} outside [0.02, 1]`);
    }
    if (!Number.isFinite(ior) || ior < 1.0 || ior > 3.5) {
      assetErrors.push(`${assetId}: PBR IOR ${ior} outside physical dielectric range [1.0, 3.5]`);
    }

    const uri = String(a.uri || '');
    if (/^https?:\/\//i.test(uri)) {
      assetErrors.push(`${assetId}: external network URI "${uri}" forbidden in sovereign offline UGC pack`);
    }

    errors.push(...assetErrors);
    const canonicalAsset = {
      assetId,
      type: String(a.type || 'MESH_3D'),
      license,
      triangleCount: tris,
      maxTriangles: maxTris,
      uvBounds: uv,
      aabb: { min, max },
      pbr: {
        albedoHex: String(a.pbr?.albedoHex || '#050505'),
        trimHex: String(a.pbr?.trimHex || '#D4AF37'),
        metallic,
        roughness,
        ior,
      },
      uri,
      valid: assetErrors.length === 0,
    };
    validatedAssets.push({
      ...canonicalAsset,
      digest: sha256Hex(canonicalAsset),
    });
  }

  if (totalTriangles > 262144) {
    errors.push(`Total pack triangle count ${totalTriangles} exceeds island frame budget 262144`);
  }

  return {
    engine: 'ugc_engine',
    valid: errors.length === 0,
    assetCount: validatedAssets.length,
    totalTriangles,
    errors,
    validatedAssets,
    packDigest: sha256Hex(validatedAssets),
  };
}

function generateDeterministicModuleSource(specAst, dagPlan, veinPlan, ugcValidation) {
  const metaPayload = {
    id: specAst.id,
    title: specAst.title,
    kind: specAst.kind,
    index: specAst.index,
    regime: specAst.regime,
    license: specAst.license,
    specDigest: specAst.specDigest,
    dagDigest: dagPlan.dagDigest,
    topologicalOrder: dagPlan.topologicalOrder,
    waves: dagPlan.waves,
    phyllotaxis: veinPlan.phyllotaxis,
    crownArcLength: veinPlan.crownBezier.arcLength,
    keelArcLength: veinPlan.keelBezier.arcLength,
    ugcPackDigest: ugcValidation.packDigest,
    parameters: specAst.parameters,
    invariants: specAst.invariants,
    credit: 'A PROVADIA Production.',
  };

  const executionStepsJson = JSON.stringify(dagPlan.executionPlan, null, 2);
  const anchorsMap = Object.fromEntries(veinPlan.nodeSpatialAnchors.map((a) => [a.nodeId, a]));

  return `// Generated by PROVADIA EVOLUTION 5-Stage Factory — Deterministic ES Module
// Module ID: ${specAst.id} | Title: ${specAst.title}
// A PROVADIA Production.

export const MODULE_META = Object.freeze(${JSON.stringify(metaPayload, null, 2)});

const EXECUTION_PLAN = Object.freeze(${executionStepsJson});
const NODE_ANCHORS = Object.freeze(${JSON.stringify(anchorsMap, null, 2)});

export function executeModulePipeline(input = {}) {
  const seedSignal = input.signal !== undefined ? Number(input.signal) : MODULE_META.parameters.baseSignal;
  const scale = MODULE_META.parameters.scaleFactor;
  const iterations = MODULE_META.parameters.iterations;

  const nodeOutputs = {};
  const executionTrace = [];
  let accumulator = seedSignal;

  for (let i = 0; i < EXECUTION_PLAN.length; i++) {
    const step = EXECUTION_PLAN[i];
    let depContribution = 0;
    for (let d = 0; d < step.dependencies.length; d++) {
      const depId = step.dependencies[d];
      depContribution += nodeOutputs[depId] ? nodeOutputs[depId].energy : 0;
    }
    const anchor = NODE_ANCHORS[step.id] || { r: 1, x: 0, y: 0, z: 0 };
    const radialNorm = Math.hypot(anchor.x, anchor.y, anchor.z) * 1e-3 + 1;
    let localEnergy = (accumulator * 0.5 + depContribution * 0.25 + step.weight * scale) / radialNorm;
    for (let k = 1; k <= iterations; k++) {
      localEnergy = (localEnergy * 1.125 + Math.cos(k * 0.5 + step.orderIndex) * 0.5 + step.weight) * 0.8;
    }
    localEnergy = Math.round(localEnergy * 1e6) / 1e6;
    accumulator = Math.round((accumulator + localEnergy) * 1e6) / 1e6;
    nodeOutputs[step.id] = {
      nodeId: step.id,
      wave: step.wave,
      weight: step.weight,
      energy: localEnergy,
      anchor,
    };
    executionTrace.push(step.id);
  }

  const metricValue = Math.round(
    (accumulator + MODULE_META.crownArcLength * 0.01 + MODULE_META.keelArcLength * 0.01) * 1e6
  ) / 1e6;

  return {
    moduleId: MODULE_META.id,
    executionTrace,
    waveCount: MODULE_META.waves.length,
    nodeOutputs,
    metricValue,
    islandPosition: MODULE_META.phyllotaxis,
    credit: MODULE_META.credit,
  };
}

export function verifyModuleInvariants(sampleInput = {}) {
  const runA = executeModulePipeline(sampleInput);
  const runB = executeModulePipeline(sampleInput);
  const checks = [];

  for (let i = 0; i < MODULE_META.invariants.length; i++) {
    const inv = MODULE_META.invariants[i];
    if (inv.kind === 'FINITE_OUTPUT') {
      const finite = Number.isFinite(runA.metricValue) &&
        Object.values(runA.nodeOutputs).every((n) => Number.isFinite(n.energy));
      checks.push({ id: inv.id, kind: inv.kind, passed: finite, actual: runA.metricValue });
    } else if (inv.kind === 'DETERMINISM') {
      const same = JSON.stringify(runA) === JSON.stringify(runB);
      checks.push({ id: inv.id, kind: inv.kind, passed: same, actual: runA.metricValue });
    } else if (inv.kind === 'DAG_ORDER_MATCH') {
      const match = JSON.stringify(runA.executionTrace) === JSON.stringify(MODULE_META.topologicalOrder);
      checks.push({ id: inv.id, kind: inv.kind, passed: match, actual: runA.executionTrace.length });
    } else if (inv.kind === 'MIN_SCORE') {
      const val = Number(runA[inv.field || 'metricValue']);
      const passed = Number.isFinite(val) && val >= Number(inv.threshold ?? 0);
      checks.push({ id: inv.id, kind: inv.kind, passed, actual: val, threshold: inv.threshold });
    } else if (inv.kind === 'MAX_SCORE') {
      const val = Number(runA[inv.field || 'metricValue']);
      const passed = Number.isFinite(val) && val <= Number(inv.threshold ?? Infinity);
      checks.push({ id: inv.id, kind: inv.kind, passed, actual: val, threshold: inv.threshold });
    } else if (inv.kind === 'EXACT_EQUAL') {
      const val = runA[inv.field || 'metricValue'];
      const passed = val === inv.expectedValue;
      checks.push({ id: inv.id, kind: inv.kind, passed, actual: val, expected: inv.expectedValue });
    } else {
      checks.push({ id: inv.id, kind: inv.kind, passed: false, reason: 'UNKNOWN_INVARIANT_KIND' });
    }
  }

  return {
    ok: checks.every((c) => c.passed),
    checks,
    sampleResult: runA,
  };
}
`;
}

/**
 * STAGE 4 — Deterministic ES Module Source Emitter & UGC Engine Asset Pack Compiler.
 */
export function stage4CodeAndUgcEmitter(specAst, dagPlan, veinPlan) {
  const ugcValidation = validateUgcAssetPack(specAst.ugcAssets);
  const moduleRelPath = `${specAst.slug}.mjs`;
  const ugcRelPath = `${specAst.slug}.ugc.json`;
  const manifestRelPath = `${specAst.slug}.manifest.json`;

  const moduleSource = generateDeterministicModuleSource(specAst, dagPlan, veinPlan, ugcValidation);
  const ugcJson = JSON.stringify(
    {
      schema: 'PROVADIA_UGC_PACK_V72',
      moduleId: specAst.id,
      valid: ugcValidation.valid,
      totalTriangles: ugcValidation.totalTriangles,
      assets: ugcValidation.validatedAssets,
      packDigest: ugcValidation.packDigest,
      credit: 'A PROVADIA Production.',
    },
    null,
    2
  );

  const manifestObj = {
    schema: 'PROVADIA_EVOLUTION_MANIFEST_V72',
    id: specAst.id,
    title: specAst.title,
    kind: specAst.kind,
    index: specAst.index,
    regime: specAst.regime,
    recurringMonthlyUsd: 0,
    license: specAst.license,
    entryModule: moduleRelPath,
    ugcBundle: ugcRelPath,
    specDigest: specAst.specDigest,
    dagDigest: dagPlan.dagDigest,
    ugcPackDigest: ugcValidation.packDigest,
    phyllotaxis: veinPlan.phyllotaxis,
    credit: 'A PROVADIA Production.',
  };
  const manifestJson = JSON.stringify(manifestObj, null, 2);

  const files = [
    {
      relPath: moduleRelPath,
      kind: 'ESM_SOURCE',
      content: moduleSource,
      bytes: Buffer.byteLength(moduleSource, 'utf8'),
      sha256: sha256Hex(moduleSource),
    },
    {
      relPath: ugcRelPath,
      kind: 'UGC_ASSET_BUNDLE',
      content: ugcJson,
      bytes: Buffer.byteLength(ugcJson, 'utf8'),
      sha256: sha256Hex(ugcJson),
    },
    {
      relPath: manifestRelPath,
      kind: 'PRODUCT_MANIFEST',
      content: manifestJson,
      bytes: Buffer.byteLength(manifestJson, 'utf8'),
      sha256: sha256Hex(manifestJson),
    },
  ];

  return {
    stage: 'STAGE_4_CODE_AND_UGC_EMITTER',
    ugcValidation,
    files,
    emissionDigest: sha256Hex(files.map((f) => ({ relPath: f.relPath, sha256: f.sha256 }))),
  };
}

function transpileEsmToSandboxScript(esmSource) {
  const exportedNames = [];
  const transformed = esmSource
    .replace(/^export\s+const\s+([A-Za-z0-9_]+)\s*=/gm, (_, name) => {
      exportedNames.push(name);
      return `const ${name} =`;
    })
    .replace(/^export\s+function\s+([A-Za-z0-9_]+)\s*\(/gm, (_, name) => {
      exportedNames.push(name);
      return `function ${name}(`;
    });

  return `'use strict';\n(() => {\n${transformed}\nreturn Object.freeze({ ${exportedNames.join(', ')} });\n})();`;
}

/**
 * STAGE 5 — Execute generated code in isolated node:vm + transactional disk staging with automatic rollback.
 */
export function stage5SandboxVerifier(specAst, dagPlan, veinPlan, emission, opts = {}) {
  const userOutDir = opts.outDir ? path.resolve(opts.outDir) : null;
  const createdTempDir = !userOutDir;
  const targetDirExistsBefore = userOutDir ? fs.existsSync(userOutDir) : false;
  const targetDir = userOutDir || fs.mkdtempSync(path.join(os.tmpdir(), 'provadia-evo-s5-'));

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Record transactional backup snapshot before writing files
  const backups = new Map();
  const newlyCreatedFiles = [];
  const writtenPaths = [];

  const performRollback = (reason) => {
    const deletedFiles = [];
    const restoredFiles = [];

    for (const filePath of newlyCreatedFiles) {
      if (fs.existsSync(filePath)) {
        fs.rmSync(filePath, { force: true });
        deletedFiles.push(filePath);
      }
    }
    for (const [filePath, prevBuffer] of backups.entries()) {
      fs.writeFileSync(filePath, prevBuffer);
      restoredFiles.push(filePath);
    }

    let removedDirectory = false;
    if (createdTempDir || !targetDirExistsBefore) {
      if (fs.existsSync(targetDir)) {
        const remaining = fs.readdirSync(targetDir);
        if (remaining.length === 0) {
          fs.rmSync(targetDir, { recursive: true, force: true });
          removedDirectory = true;
        }
      }
    }

    return {
      rolledBack: true,
      reason,
      deletedFiles,
      restoredFiles,
      removedDirectory,
    };
  };

  try {
    // Write staged files to disk
    for (const file of emission.files) {
      const fullPath = path.join(targetDir, file.relPath);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      if (fs.existsSync(fullPath)) {
        backups.set(fullPath, fs.readFileSync(fullPath));
      } else {
        newlyCreatedFiles.push(fullPath);
      }
      fs.writeFileSync(fullPath, file.content, 'utf8');
      writtenPaths.push(fullPath);
    }

    const failureReasons = [];

    // Check 1: Stage 3 Ratchet Gate
    if (!veinPlan.ratchetGate.ok) {
      failureReasons.push(`RatchetGate violations: ${veinPlan.ratchetGate.violations.join(', ')}`);
    }

    // Check 2: Stage 4 UGC validation
    if (!emission.ugcValidation.valid) {
      failureReasons.push(`UGC validation errors: ${emission.ugcValidation.errors.join('; ')}`);
    }

    // Check 3: On-disk SHA-256 verification of staged files
    let diskIntegrityOk = true;
    for (const file of emission.files) {
      const fullPath = path.join(targetDir, file.relPath);
      const diskBytes = fs.readFileSync(fullPath, 'utf8');
      const actualHash = sha256Hex(diskBytes);
      if (actualHash !== file.sha256) {
        diskIntegrityOk = false;
        failureReasons.push(`Disk SHA-256 mismatch for ${file.relPath}`);
      }
    }

    // Check 4: Isolated node:vm sandbox execution
    const esmFile = emission.files.find((f) => f.kind === 'ESM_SOURCE');
    const esmDiskContent = fs.readFileSync(path.join(targetDir, esmFile.relPath), 'utf8');
    const sandboxCode = transpileEsmToSandboxScript(esmDiskContent);

    const sandboxGlobals = Object.freeze({
      Math,
      Number,
      String,
      Boolean,
      Array,
      Object,
      JSON,
      BigInt,
      Float64Array,
      Uint32Array,
    });
    const vmContext = vm.createContext({ ...sandboxGlobals });
    const script = new vm.Script(sandboxCode, { filename: esmFile.relPath });
    const exportedModule = script.runInContext(vmContext, { timeout: 1500 });

    const sampleInput = opts.testInput || { signal: specAst.parameters.baseSignal };
    const invariantReport = exportedModule.verifyModuleInvariants(sampleInput);

    if (!invariantReport.ok) {
      const failedIds = invariantReport.checks.filter((c) => !c.passed).map((c) => c.id);
      failureReasons.push(`Sandbox invariants failed: [${failedIds.join(', ')}]`);
    }

    if (typeof opts.customInvariant === 'function') {
      const customOk = Boolean(opts.customInvariant(invariantReport.sampleResult, exportedModule.MODULE_META));
      if (!customOk) {
        failureReasons.push('Caller customInvariant predicate returned false');
      }
    }

    if (failureReasons.length > 0) {
      const rollbackReport = performRollback(failureReasons.join(' | '));
      return {
        stage: 'STAGE_5_SANDBOX_VERIFIER',
        passed: false,
        rolledBack: true,
        rollbackReport,
        diskIntegrityOk,
        invariantReport,
        failureReasons,
        credit: 'A PROVADIA Production.',
      };
    }

    // Clean up ephemeral os.tmpdir() only when caller did not request keeping temp files or explicit outDir
    let ephemeralCleaned = false;
    if (createdTempDir && opts.keepTempDir !== true) {
      fs.rmSync(targetDir, { recursive: true, force: true });
      ephemeralCleaned = true;
    }

    return {
      stage: 'STAGE_5_SANDBOX_VERIFIER',
      passed: true,
      rolledBack: false,
      diskIntegrityOk,
      sandboxEngine: 'node:vm',
      targetDir: ephemeralCleaned ? null : targetDir,
      stagedFileCount: writtenPaths.length,
      ephemeralCleaned,
      invariantReport,
      credit: 'A PROVADIA Production.',
    };
  } catch (err) {
    const rollbackReport = performRollback(err?.message || String(err));
    return {
      stage: 'STAGE_5_SANDBOX_VERIFIER',
      passed: false,
      rolledBack: true,
      rollbackReport,
      failureReasons: [err?.message || String(err)],
      credit: 'A PROVADIA Production.',
    };
  }
}

/**
 * Execute the complete 5-Stage EVOLUTION Autonomous Software Factory pipeline.
 */
export function runEvolution5Stage(specInput = {}, opts = {}) {
  const stage1 = stage1SpecAst(specInput);
  let stage2;
  try {
    stage2 = stage2DagArchitect(stage1);
  } catch (err) {
    if (err instanceof DagCycleError && opts.throwOnCycle === false) {
      return {
        ok: false,
        factory: 'EVOLUTION_5STAGE',
        abortedAtStage: 'STAGE_2_DAG_ARCHITECT',
        cycleDetected: true,
        cyclePath: err.cyclePath,
        residualNodes: err.residualNodes,
        error: err.message,
        stages: { STAGE_1_SPEC_AST: stage1 },
        credit: 'A PROVADIA Production.',
      };
    }
    throw err;
  }

  const stage3 = stage3GoldenAngleVein(stage1, stage2, opts);
  const stage4 = stage4CodeAndUgcEmitter(stage1, stage2, stage3);
  const stage5 = stage5SandboxVerifier(stage1, stage2, stage3, stage4, opts);

  return {
    ok: stage5.passed,
    factory: 'EVOLUTION_5STAGE',
    stages: {
      STAGE_1_SPEC_AST: stage1,
      STAGE_2_DAG_ARCHITECT: stage2,
      STAGE_3_GOLDEN_ANGLE_VEIN: stage3,
      STAGE_4_CODE_AND_UGC_EMITTER: stage4,
      STAGE_5_SANDBOX_VERIFIER: stage5,
    },
    credit: 'A PROVADIA Production.',
  };
}

function parseCliArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--id' && argv[i + 1]) opts.id = argv[++i];
    else if (arg === '--title' && argv[i + 1]) opts.title = argv[++i];
    else if (arg === '--kind' && argv[i + 1]) opts.kind = argv[++i];
    else if (arg === '--index' && argv[i + 1]) opts.index = Number(argv[++i]);
    else if (arg === '--out-dir' && argv[i + 1]) opts.outDir = argv[++i];
    else if (arg === '--spec' && argv[i + 1]) Object.assign(opts, JSON.parse(argv[++i]));
  }
  return opts;
}

const isDirectCli = (() => {
  try {
    return Boolean(process.argv[1]) &&
      path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);
  } catch {
    return false;
  }
})();

if (isDirectCli) {
  const cliOpts = parseCliArgs(process.argv.slice(2));
  const result = runEvolution5Stage(
    {
      id: cliOpts.id || 'EVO-CLI-172',
      title: cliOpts.title || 'EVOLUTION 5-Stage CLI Synthesis',
      kind: cliOpts.kind || 'SOFTWARE_AND_3D_ISLAND',
      index: Number.isInteger(cliOpts.index) ? cliOpts.index : 172,
      nodes: cliOpts.nodes,
      edges: cliOpts.edges,
      invariants: cliOpts.invariants,
      ugcAssets: cliOpts.ugcAssets,
    },
    { outDir: cliOpts.outDir || null, throwOnCycle: false }
  );
  console.log(
    JSON.stringify({
      ok: result.ok,
      factory: result.factory,
      id: result.stages?.STAGE_1_SPEC_AST?.id,
      dagOrder: result.stages?.STAGE_2_DAG_ARCHITECT?.topologicalOrder,
      phyllotaxis: result.stages?.STAGE_3_GOLDEN_ANGLE_VEIN?.phyllotaxis,
      emittedFiles: result.stages?.STAGE_4_CODE_AND_UGC_EMITTER?.files?.length ?? 0,
      sandboxPassed: result.stages?.STAGE_5_SANDBOX_VERIFIER?.passed ?? false,
      rolledBack: result.stages?.STAGE_5_SANDBOX_VERIFIER?.rolledBack ?? false,
      cycleDetected: result.cycleDetected ?? false,
      credit: result.credit,
    })
  );
  process.exit(result.ok ? 0 : 1);
}

export default {
  EVOLUTION_STAGES,
  PERMITTED_LICENSES,
  DagCycleError,
  SpecValidationError,
  stage1SpecAst,
  stage2DagArchitect,
  stage3GoldenAngleVein,
  validateUgcAssetPack,
  stage4CodeAndUgcEmitter,
  stage5SandboxVerifier,
  runEvolution5Stage,
};
