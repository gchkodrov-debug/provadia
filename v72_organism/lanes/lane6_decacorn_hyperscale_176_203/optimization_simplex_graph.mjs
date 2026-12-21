// A PROVADIA Production.
/**
 * Lane 6 ($1B-$100B Decacorn, Mega & Hyperscale Suites #176-#203)
 * Optimization, Graph Flow & Exact Fixed-Point Risk Solvers:
 *  1. Primal Two-Phase Tableau Simplex LP Solver with Bland's Anti-Cycling Rule
 *  2. Binary-Heap Dijkstra Shortest-Path & Dinic's Blocking-Flow Max-Flow / Min-Cut Solver
 *  3. Exact BigInt Fixed-Point Historical VaR, CVaR (95% / 99%) & HHI Concentration Engine
 */

const DEFAULT_EPS = 1e-10;
const KKT_TOL = 1e-9;

function cleanZero(val, eps = 1e-13) {
  return Math.abs(val) <= eps ? 0 : val;
}

/**
 * Perform Gauss-Jordan pivot on `tableau` at `(pivotRow, pivotCol)` and update `objRow` & `basis`.
 */
function pivotTableau(tableau, objRow, basis, pivotRow, pivotCol) {
  const numRows = tableau.length;
  const width = objRow.length;
  const prow = tableau[pivotRow];
  const pval = prow[pivotCol];

  if (Math.abs(pval - 1) > 1e-15) {
    for (let c = 0; c < width; c++) {
      prow[c] /= pval;
    }
  }
  prow[pivotCol] = 1;

  for (let r = 0; r < numRows; r++) {
    if (r === pivotRow) continue;
    const row = tableau[r];
    const factor = row[pivotCol];
    if (Math.abs(factor) <= 1e-15) {
      row[pivotCol] = 0;
      continue;
    }
    for (let c = 0; c < width; c++) {
      row[c] -= factor * prow[c];
    }
    row[pivotCol] = 0;
  }

  const objFactor = objRow[pivotCol];
  if (Math.abs(objFactor) > 1e-15) {
    for (let c = 0; c < width; c++) {
      objRow[c] -= objFactor * prow[c];
    }
  }
  objRow[pivotCol] = 0;
  basis[pivotRow] = pivotCol;
}

/**
 * Run Simplex iterations using Bland's strict anti-cycling pivot rule:
 *  - Entering column: smallest variable index `j` with `objRow[j] < -eps`
 *  - Leaving row: minimum positive ratio `RHS / T[i][j]`, ties broken by smallest `basis[i]`
 */
function runBlandSimplexPhase(tableau, objRow, basis, numVars, eps, maxIterations) {
  const m = tableau.length;
  const rhsCol = numVars;
  let iterations = 0;

  while (iterations < maxIterations) {
    let enteringCol = -1;
    for (let j = 0; j < numVars; j++) {
      if (objRow[j] < -eps) {
        enteringCol = j;
        break; // Bland's rule: first (smallest index) negative reduced-cost entry
      }
    }

    if (enteringCol === -1) {
      return { status: 'OPTIMAL', iterations };
    }

    let leavingRow = -1;
    let bestRatio = Infinity;
    let bestBasisIdx = Infinity;

    for (let i = 0; i < m; i++) {
      const aij = tableau[i][enteringCol];
      if (aij > eps) {
        const rhs = Math.max(0, tableau[i][rhsCol]);
        const ratio = rhs / aij;
        const tieTol = 1e-12 * (1 + Math.min(bestRatio, ratio));
        if (ratio < bestRatio - tieTol) {
          bestRatio = ratio;
          leavingRow = i;
          bestBasisIdx = basis[i];
        } else if (Math.abs(ratio - bestRatio) <= tieTol && basis[i] < bestBasisIdx) {
          // Bland's tie-breaker: smallest basic variable index leaves
          leavingRow = i;
          bestBasisIdx = basis[i];
        }
      }
    }

    if (leavingRow === -1) {
      return { status: 'UNBOUNDED', iterations };
    }

    pivotTableau(tableau, objRow, basis, leavingRow, enteringCol);
    iterations++;
  }

  return { status: 'ITERATION_LIMIT', iterations };
}

/**
 * Primal Two-Phase Tableau Simplex Linear Programming Solver.
 * Solves:
 *   maximize    z = c^T x
 *   subject to  A x <= b,  x >= 0
 *
 * Uses Bland's anti-cycling rule in both Phase I (when any b_i < 0) and Phase II.
 * Returns optimal primal vector `x`, optimal objective `objective`, dual `shadowPrices`,
 * `slacks`, `iterations`, and verified `kkt` feasibility & duality diagnostics.
 */
export function solveSimplexLP(c, A, b, options = {}) {
  if (!Array.isArray(c) || c.length === 0) {
    throw new Error('solveSimplexLP: objective vector c must be a non-empty array');
  }
  if (!Array.isArray(A) || !Array.isArray(b) || A.length === 0 || A.length !== b.length) {
    throw new Error('solveSimplexLP: A and b must be non-empty arrays of matching row count');
  }

  const n = c.length;
  const m = A.length;
  const eps = options.eps ?? DEFAULT_EPS;
  const maxIterations = options.maxIterations ?? Math.max(1000, 20 * (m + n));

  const artificialRows = [];
  for (let i = 0; i < m; i++) {
    if (!Array.isArray(A[i]) || A[i].length !== n) {
      throw new Error(`solveSimplexLP: row ${i} of A must have length ${n}`);
    }
    if (!Number.isFinite(b[i])) {
      throw new Error(`solveSimplexLP: b[${i}] must be finite`);
    }
    for (let j = 0; j < n; j++) {
      if (!Number.isFinite(A[i][j])) {
        throw new Error(`solveSimplexLP: A[${i}][${j}] must be finite`);
      }
    }
    if (b[i] < -eps) {
      artificialRows.push(i);
    }
  }
  for (let j = 0; j < n; j++) {
    if (!Number.isFinite(c[j])) {
      throw new Error(`solveSimplexLP: c[${j}] must be finite`);
    }
  }

  const numArt = artificialRows.length;
  const phase1Vars = n + m + numArt;
  const phase1Width = phase1Vars + 1;
  const tableau = new Array(m);
  const basis = new Array(m);

  let artCursor = 0;
  for (let i = 0; i < m; i++) {
    const row = new Float64Array(phase1Width);
    if (b[i] < -eps) {
      for (let j = 0; j < n; j++) {
        row[j] = -A[i][j];
      }
      row[n + i] = -1; // surplus (-s_i) since A_i x + s_i = b_i multiplied by -1
      const artCol = n + m + artCursor;
      row[artCol] = 1;
      row[phase1Vars] = -b[i];
      basis[i] = artCol;
      artCursor++;
    } else {
      for (let j = 0; j < n; j++) {
        row[j] = A[i][j];
      }
      row[n + i] = 1;
      row[phase1Vars] = Math.max(0, b[i]);
      basis[i] = n + i;
    }
    tableau[i] = row;
  }

  let totalIterations = 0;

  // Phase I: minimize sum(artificial) <=> maximize w = -sum(artificial)
  if (numArt > 0) {
    const phase1Obj = new Float64Array(phase1Width);
    for (let k = 0; k < numArt; k++) {
      phase1Obj[n + m + k] = 1; // z + sum(a_k) = 0  =>  z = -sum(a_k)
    }
    for (let i = 0; i < m; i++) {
      if (basis[i] >= n + m) {
        const factor = phase1Obj[basis[i]];
        if (factor !== 0) {
          for (let col = 0; col < phase1Width; col++) {
            phase1Obj[col] -= factor * tableau[i][col];
          }
          phase1Obj[basis[i]] = 0;
        }
      }
    }

    const p1 = runBlandSimplexPhase(tableau, phase1Obj, basis, phase1Vars, eps, maxIterations);
    totalIterations += p1.iterations;

    if (p1.status !== 'OPTIMAL' || phase1Obj[phase1Vars] < -1e-7) {
      return {
        status: 'INFEASIBLE',
        x: new Array(n).fill(0),
        objective: null,
        shadowPrices: new Array(m).fill(0),
        slacks: new Array(m).fill(0),
        iterations: totalIterations,
        kkt: {
          primalFeasible: false,
          maxConstraintViolation: Math.abs(phase1Obj[phase1Vars]),
          dualFeasible: false,
          complementarySlackness: false,
          dualityGap: Infinity,
        },
      };
    }

    // Drive out any remaining zero-level artificial variables from the basis
    for (let i = 0; i < m; i++) {
      if (basis[i] >= n + m) {
        let replacementCol = -1;
        for (let col = 0; col < n + m; col++) {
          if (Math.abs(tableau[i][col]) > 1e-9) {
            replacementCol = col;
            break;
          }
        }
        if (replacementCol !== -1) {
          pivotTableau(tableau, phase1Obj, basis, i, replacementCol);
        } else {
          basis[i] = -1; // redundant zero constraint row
        }
      }
    }
  }

  // Strip artificial columns for Phase II
  const phase2Vars = n + m;
  const phase2Width = phase2Vars + 1;
  const p2Tableau = new Array(m);
  for (let i = 0; i < m; i++) {
    const row = new Float64Array(phase2Width);
    for (let col = 0; col < phase2Vars; col++) {
      row[col] = tableau[i][col];
    }
    row[phase2Vars] = Math.max(0, tableau[i][phase1Vars]);
    p2Tableau[i] = row;
  }

  // Phase II canonical objective row: z - sum(c_j x_j) = 0
  const phase2Obj = new Float64Array(phase2Width);
  for (let j = 0; j < n; j++) {
    phase2Obj[j] = -c[j];
  }
  for (let i = 0; i < m; i++) {
    const bCol = basis[i];
    if (bCol >= 0 && bCol < phase2Vars) {
      const factor = phase2Obj[bCol];
      if (Math.abs(factor) > 1e-15) {
        for (let col = 0; col < phase2Width; col++) {
          phase2Obj[col] -= factor * p2Tableau[i][col];
        }
        phase2Obj[bCol] = 0;
      }
    }
  }

  const p2 = runBlandSimplexPhase(p2Tableau, phase2Obj, basis, phase2Vars, eps, maxIterations);
  totalIterations += p2.iterations;

  if (p2.status !== 'OPTIMAL') {
    return {
      status: p2.status,
      x: new Array(n).fill(0),
      objective: p2.status === 'UNBOUNDED' ? Infinity : null,
      shadowPrices: new Array(m).fill(0),
      slacks: new Array(m).fill(0),
      iterations: totalIterations,
      kkt: {
        primalFeasible: false,
        maxConstraintViolation: Infinity,
        dualFeasible: false,
        complementarySlackness: false,
        dualityGap: Infinity,
      },
    };
  }

  const x = new Array(n).fill(0);
  for (let i = 0; i < m; i++) {
    const bCol = basis[i];
    if (bCol >= 0 && bCol < n) {
      x[bCol] = cleanZero(Math.max(0, p2Tableau[i][phase2Vars]));
    }
  }

  let primalObj = 0;
  for (let j = 0; j < n; j++) {
    primalObj += c[j] * x[j];
  }
  primalObj = cleanZero(primalObj);

  const shadowPrices = new Array(m);
  for (let i = 0; i < m; i++) {
    shadowPrices[i] = cleanZero(phase2Obj[n + i]);
  }

  // KKT primal feasibility (Ax* <= b + 1e-9, x* >= 0), dual feasibility (A^T y* >= c, y* >= 0), & strong duality
  const slacks = new Array(m);
  let maxConstraintViolation = 0;
  for (let i = 0; i < m; i++) {
    let ax = 0;
    for (let j = 0; j < n; j++) {
      ax += A[i][j] * x[j];
    }
    const violation = ax - b[i];
    if (violation > maxConstraintViolation) {
      maxConstraintViolation = violation;
    }
    slacks[i] = cleanZero(b[i] - ax);
  }
  for (let j = 0; j < n; j++) {
    if (-x[j] > maxConstraintViolation) {
      maxConstraintViolation = -x[j];
    }
  }

  const primalFeasible = maxConstraintViolation <= KKT_TOL;

  let dualFeasible = true;
  for (let i = 0; i < m; i++) {
    if (shadowPrices[i] < -1e-7) {
      dualFeasible = false;
      break;
    }
  }
  if (dualFeasible) {
    for (let j = 0; j < n; j++) {
      let aty = 0;
      for (let i = 0; i < m; i++) {
        aty += A[i][j] * shadowPrices[i];
      }
      if (aty + 1e-7 < c[j]) {
        dualFeasible = false;
        break;
      }
    }
  }

  let dualObj = 0;
  for (let i = 0; i < m; i++) {
    dualObj += b[i] * shadowPrices[i];
  }
  const dualityGap = cleanZero(Math.abs(primalObj - dualObj));
  const complementarySlackness = dualityGap <= 1e-6 * (1 + Math.abs(primalObj));

  return {
    status: 'OPTIMAL',
    x,
    objective: primalObj,
    tableauObjective: cleanZero(phase2Obj[phase2Vars]),
    shadowPrices,
    slacks,
    iterations: totalIterations,
    kkt: {
      primalFeasible,
      maxConstraintViolation: cleanZero(maxConstraintViolation),
      dualFeasible,
      complementarySlackness,
      dualityGap,
    },
  };
}

/**
 * Array-backed Binary Min-Heap for O((V + E) log V) Dijkstra Shortest Path.
 */
export class MinBinaryHeap {
  constructor() {
    this._keys = [];
    this._nodes = [];
  }

  get size() {
    return this._keys.length;
  }

  push(priority, node) {
    const keys = this._keys;
    const nodes = this._nodes;
    let idx = keys.length;
    keys.push(priority);
    nodes.push(node);

    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (keys[parent] < keys[idx] || (keys[parent] === keys[idx] && nodes[parent] <= nodes[idx])) {
        break;
      }
      const tk = keys[parent];
      keys[parent] = keys[idx];
      keys[idx] = tk;
      const tn = nodes[parent];
      nodes[parent] = nodes[idx];
      nodes[idx] = tn;
      idx = parent;
    }
  }

  pop() {
    const keys = this._keys;
    const nodes = this._nodes;
    const len = keys.length;
    if (len === 0) return null;

    const topPriority = keys[0];
    const topNode = nodes[0];
    const lastKey = keys.pop();
    const lastNode = nodes.pop();

    if (len > 1) {
      keys[0] = lastKey;
      nodes[0] = lastNode;
      const n = len - 1;
      let idx = 0;

      while (true) {
        const left = (idx << 1) + 1;
        const right = left + 1;
        let smallest = idx;

        if (
          left < n &&
          (keys[left] < keys[smallest] ||
            (keys[left] === keys[smallest] && nodes[left] < nodes[smallest]))
        ) {
          smallest = left;
        }
        if (
          right < n &&
          (keys[right] < keys[smallest] ||
            (keys[right] === keys[smallest] && nodes[right] < nodes[smallest]))
        ) {
          smallest = right;
        }
        if (smallest === idx) break;

        const tk = keys[idx];
        keys[idx] = keys[smallest];
        keys[smallest] = tk;
        const tn = nodes[idx];
        nodes[idx] = nodes[smallest];
        nodes[smallest] = tn;
        idx = smallest;
      }
    }

    return { priority: topPriority, node: topNode };
  }
}

/**
 * Binary-Heap Dijkstra Single-Source Shortest-Path Solver.
 * Accepts edges as `{ from, to, weight }` or `[from, to, weight]` with `weight >= 0`.
 */
export function dijkstraShortestPath(numNodes, edges, source, target = null) {
  if (!Number.isInteger(numNodes) || numNodes <= 0) {
    throw new Error('dijkstraShortestPath: numNodes must be a positive integer');
  }
  if (!Number.isInteger(source) || source < 0 || source >= numNodes) {
    throw new Error('dijkstraShortestPath: source out of range');
  }
  if (target !== null && (!Number.isInteger(target) || target < 0 || target >= numNodes)) {
    throw new Error('dijkstraShortestPath: target out of range');
  }

  const adj = Array.from({ length: numNodes }, () => []);
  const normalizedEdges = [];
  for (const e of edges) {
    const from = Array.isArray(e) ? e[0] : e.from;
    const to = Array.isArray(e) ? e[1] : e.to;
    const weight = Number(Array.isArray(e) ? e[2] : e.weight);
    if (!Number.isInteger(from) || from < 0 || from >= numNodes || !Number.isInteger(to) || to < 0 || to >= numNodes) {
      throw new Error(`dijkstraShortestPath: invalid edge endpoint (${from} -> ${to})`);
    }
    if (!Number.isFinite(weight) || weight < 0) {
      throw new Error('dijkstraShortestPath: edge weights must be finite and non-negative');
    }
    adj[from].push({ to, weight });
    normalizedEdges.push({ from, to, weight });
  }

  const distances = new Array(numNodes).fill(Infinity);
  const predecessors = new Array(numNodes).fill(-1);
  distances[source] = 0;

  const heap = new MinBinaryHeap();
  heap.push(0, source);
  let settledCount = 0;

  while (heap.size > 0) {
    const item = heap.pop();
    const u = item.node;
    const d = item.priority;
    if (d > distances[u]) continue;
    settledCount++;

    const neighbors = adj[u];
    for (let i = 0; i < neighbors.length; i++) {
      const { to: v, weight: w } = neighbors[i];
      const cand = d + w;
      if (cand < distances[v]) {
        distances[v] = cand;
        predecessors[v] = u;
        heap.push(cand, v);
      }
    }
  }

  let triangleInequalityVerified = true;
  for (let i = 0; i < normalizedEdges.length; i++) {
    const { from, to, weight } = normalizedEdges[i];
    if (Number.isFinite(distances[from])) {
      if (distances[to] > distances[from] + weight + 1e-9) {
        triangleInequalityVerified = false;
        break;
      }
    }
  }

  let path = null;
  let targetDistance = null;
  if (target !== null) {
    targetDistance = distances[target];
    if (Number.isFinite(targetDistance)) {
      path = [];
      let cur = target;
      while (cur !== -1) {
        path.push(cur);
        if (cur === source) break;
        cur = predecessors[cur];
      }
      path.reverse();
    }
  }

  return {
    distances,
    predecessors,
    settledCount,
    targetDistance,
    path,
    triangleInequalityVerified,
  };
}

/**
 * Dinic's Blocking-Flow (BFS Level Graph + DFS Current-Arc Pointer Advance)
 * Maximum-Flow / Minimum-Cut Network Solver.
 *
 * Uses exact BigInt capacity arithmetic internally to eliminate float drift and
 * formally verifies the Max-Flow === Min-Cut theorem + internal node flow conservation.
 */
export function solveDinicMaxFlowMinCut(numNodes, edges, source, sink) {
  if (!Number.isInteger(numNodes) || numNodes < 2) {
    throw new Error('solveDinicMaxFlowMinCut: numNodes must be an integer >= 2');
  }
  if (
    !Number.isInteger(source) ||
    !Number.isInteger(sink) ||
    source < 0 ||
    source >= numNodes ||
    sink < 0 ||
    sink >= numNodes ||
    source === sink
  ) {
    throw new Error('solveDinicMaxFlowMinCut: source and sink must be distinct valid node indices');
  }

  let usesBigIntInput = false;
  for (const e of edges) {
    const rawCap = Array.isArray(e) ? e[2] : (e.capacity ?? e.cap);
    if (typeof rawCap === 'bigint') {
      usesBigIntInput = true;
    }
  }

  const adj = Array.from({ length: numNodes }, () => []);
  const residualEdges = [];
  const originalEdgeIndices = [];

  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    const from = Array.isArray(e) ? e[0] : e.from;
    const to = Array.isArray(e) ? e[1] : e.to;
    const rawCap = Array.isArray(e) ? e[2] : (e.capacity ?? e.cap);

    if (!Number.isInteger(from) || from < 0 || from >= numNodes || !Number.isInteger(to) || to < 0 || to >= numNodes) {
      throw new Error(`solveDinicMaxFlowMinCut: invalid edge endpoints (${from} -> ${to})`);
    }
    const capBig = typeof rawCap === 'bigint' ? rawCap : BigInt(Math.round(Number(rawCap)));
    if (capBig < 0n) {
      throw new Error('solveDinicMaxFlowMinCut: capacities must be non-negative');
    }

    const fwdIdx = residualEdges.length;
    const revIdx = fwdIdx + 1;
    residualEdges.push({ from, to, cap: capBig, flow: 0n, rev: revIdx, edgeId: i });
    residualEdges.push({ from: to, to: from, cap: 0n, flow: 0n, rev: fwdIdx, edgeId: -1 });
    adj[from].push(fwdIdx);
    adj[to].push(revIdx);
    originalEdgeIndices.push(fwdIdx);
  }

  const level = new Int32Array(numNodes);
  const ptr = new Int32Array(numNodes);
  const queue = new Int32Array(numNodes);

  function bfsLevelGraph() {
    level.fill(-1);
    level[source] = 0;
    let qHead = 0;
    let qTail = 0;
    queue[qTail++] = source;

    while (qHead < qTail) {
      const u = queue[qHead++];
      const list = adj[u];
      for (let i = 0; i < list.length; i++) {
        const edge = residualEdges[list[i]];
        if (edge.cap - edge.flow > 0n && level[edge.to] === -1) {
          level[edge.to] = level[u] + 1;
          queue[qTail++] = edge.to;
        }
      }
    }
    return level[sink] !== -1;
  }

  function dfsBlockingFlow(u, pushed) {
    if (pushed === 0n || u === sink) return pushed;
    const list = adj[u];
    for (; ptr[u] < list.length; ptr[u]++) {
      const edgeIdx = list[ptr[u]];
      const edge = residualEdges[edgeIdx];
      const rem = edge.cap - edge.flow;
      if (level[edge.to] !== level[u] + 1 || rem <= 0n) continue;

      const candidate = pushed < rem ? pushed : rem;
      const tr = dfsBlockingFlow(edge.to, candidate);
      if (tr === 0n) continue;

      edge.flow += tr;
      residualEdges[edge.rev].flow -= tr;
      return tr;
    }
    return 0n;
  }

  const INF_FLOW = 1n << 120n;
  let maxFlowBig = 0n;
  let phases = 0;

  while (bfsLevelGraph()) {
    phases++;
    ptr.fill(0);
    while (true) {
      const pushed = dfsBlockingFlow(source, INF_FLOW);
      if (pushed === 0n) break;
      maxFlowBig += pushed;
    }
  }

  // After final BFS returns false, level[v] >= 0 iff v is reachable from source in the residual graph!
  const sourcePartitionS = [];
  const sinkPartitionT = [];
  const inS = new Uint8Array(numNodes);
  for (let v = 0; v < numNodes; v++) {
    if (level[v] >= 0) {
      sourcePartitionS.push(v);
      inS[v] = 1;
    } else {
      sinkPartitionT.push(v);
    }
  }

  let minCutCapacityBig = 0n;
  const cutEdges = [];
  const netBalance = new Array(numNodes).fill(0n);
  const edgeFlows = [];

  for (let i = 0; i < originalEdgeIndices.length; i++) {
    const e = residualEdges[originalEdgeIndices[i]];
    netBalance[e.from] -= e.flow;
    netBalance[e.to] += e.flow;

    const outCap = usesBigIntInput ? e.cap : Number(e.cap);
    const outFlow = usesBigIntInput ? e.flow : Number(e.flow);
    edgeFlows.push({ from: e.from, to: e.to, capacity: outCap, flow: outFlow });

    if (inS[e.from] === 1 && inS[e.to] === 0) {
      minCutCapacityBig += e.cap;
      cutEdges.push({ edgeId: e.edgeId, from: e.from, to: e.to, capacity: outCap, flow: outFlow });
    }
  }

  let flowConservationVerified = -netBalance[source] === maxFlowBig && netBalance[sink] === maxFlowBig;
  if (flowConservationVerified) {
    for (let v = 0; v < numNodes; v++) {
      if (v !== source && v !== sink && netBalance[v] !== 0n) {
        flowConservationVerified = false;
        break;
      }
    }
  }

  const theoremVerified = maxFlowBig === minCutCapacityBig && flowConservationVerified;
  const maxFlow = usesBigIntInput ? maxFlowBig : Number(maxFlowBig);
  const minCutCapacity = usesBigIntInput ? minCutCapacityBig : Number(minCutCapacityBig);

  return {
    maxFlow,
    minCutCapacity,
    maxFlowBigInt: maxFlowBig,
    minCutCapacityBigInt: minCutCapacityBig,
    theoremVerified,
    flowConservationVerified,
    phases,
    sourcePartitionS,
    sinkPartitionT,
    cutEdges,
    edgeFlows,
  };
}

function divFloorBigInt(numerator, denominator) {
  if (denominator <= 0n) {
    throw new Error('divFloorBigInt: denominator must be positive');
  }
  const q = numerator / denominator;
  const r = numerator % denominator;
  return r < 0n ? q - 1n : q;
}

function toExactBigInt(val, label) {
  if (typeof val === 'bigint') return val;
  if (typeof val === 'string' && /^-?\d+$/.test(val.trim())) return BigInt(val.trim());
  if (typeof val === 'number' && Number.isSafeInteger(val)) return BigInt(val);
  throw new Error(`${label}: expected exact BigInt or integer string, received ${String(val)}`);
}

/**
 * Compute Herfindahl-Hirschman Concentration Index (HHI) in exact integer basis points [0n..10000n].
 * Pure BigInt arithmetic (ZERO floats).
 */
export function computeHhiBps(exposures) {
  if (!Array.isArray(exposures) || exposures.length === 0) {
    throw new Error('computeHhiBps: exposures must be a non-empty array');
  }

  let total = 0n;
  let sumSquares = 0n;
  for (let i = 0; i < exposures.length; i++) {
    const raw = toExactBigInt(exposures[i], `exposures[${i}]`);
    const w = raw < 0n ? -raw : raw;
    total += w;
    sumSquares += w * w;
  }

  if (total === 0n) {
    return {
      hhiBps: 0n,
      totalExposure: 0n,
      assetCount: exposures.length,
      band: 'UNCONCENTRATED',
    };
  }

  const denom = total * total;
  const hhiBps = (10000n * sumSquares + denom / 2n) / denom;
  const band =
    hhiBps > 2500n
      ? 'HIGHLY_CONCENTRATED'
      : hhiBps >= 1500n
        ? 'MODERATELY_CONCENTRATED'
        : 'UNCONCENTRATED';

  return {
    hhiBps,
    totalExposure: total,
    assetCount: exposures.length,
    band,
  };
}

/**
 * Compute exact BigInt Historical VaR and Acerbi-Tasche CVaR (Expected Shortfall)
 * at arbitrary integer confidence basis points (e.g. 9500n = 95%, 9900n = 99%).
 */
function computeTailVarCvarAtBps(sortedLossesDesc, confidenceBps) {
  const BPS = 10000n;
  if (confidenceBps <= 0n || confidenceBps >= BPS) {
    throw new Error('confidenceBps must be strictly between 0n and 10000n');
  }
  const nBig = BigInt(sortedLossesDesc.length);
  const tailBps = BPS - confidenceBps;
  const totalTailMass = nBig * tailBps; // Each sample has mass BPS = 10000n

  const fullCount = totalTailMass / BPS;
  const remMass = totalTailMass % BPS;
  const fullNum = Number(fullCount);

  const varIndex = remMass > 0n ? fullNum : Math.max(0, fullNum - 1);
  const varValue = sortedLossesDesc[varIndex];

  let weightedLossSum = 0n;
  for (let i = 0; i < fullNum; i++) {
    weightedLossSum += BPS * sortedLossesDesc[i];
  }
  if (remMass > 0n && fullNum < sortedLossesDesc.length) {
    weightedLossSum += remMass * sortedLossesDesc[fullNum];
  }

  const cvarValue = divFloorBigInt(weightedLossSum, totalTailMass);
  return { varValue, cvarValue, tailSampleSpan: remMass > 0n ? fullNum + 1 : fullNum };
}

/**
 * Exact BigInt Fixed-Point Historical Value-at-Risk (VaR), Expected Shortfall (CVaR at 95% & 99%),
 * and Herfindahl-Hirschman Concentration Index (HHI in integer bps).
 *
 * `pnlSeries`: signed BigInt PnL observations (negative PnL = positive loss `L = -pnl`).
 * `exposures`: optional non-negative BigInt position exposures for HHI computation.
 */
export function computeFixedPointRiskMetrics(pnlSeries, exposures = null) {
  if (!Array.isArray(pnlSeries) || pnlSeries.length === 0) {
    throw new Error('computeFixedPointRiskMetrics: pnlSeries must be a non-empty array');
  }

  const losses = new Array(pnlSeries.length);
  let netPnlSum = 0n;
  for (let i = 0; i < pnlSeries.length; i++) {
    const pnl = toExactBigInt(pnlSeries[i], `pnlSeries[${i}]`);
    netPnlSum += pnl;
    losses[i] = -pnl;
  }

  // Sort losses descending (worst losses first: L_(0) >= L_(1) >= ... >= L_(N-1))
  losses.sort((a, b) => (a > b ? -1 : a < b ? 1 : 0));

  const risk95 = computeTailVarCvarAtBps(losses, 9500n);
  const risk99 = computeTailVarCvarAtBps(losses, 9900n);

  const effectiveExposures =
    Array.isArray(exposures) && exposures.length > 0
      ? exposures
      : losses.map((l) => (l < 0n ? -l : l === 0n ? 1n : l));
  const hhi = computeHhiBps(effectiveExposures);

  const coherenceVerified =
    risk99.cvarValue >= risk99.varValue &&
    risk95.cvarValue >= risk95.varValue &&
    risk99.cvarValue >= risk95.cvarValue &&
    risk99.varValue >= risk95.varValue &&
    hhi.hhiBps >= 0n &&
    hhi.hhiBps <= 10000n;

  return {
    sampleSize: pnlSeries.length,
    netPnlSum,
    worstLoss: losses[0],
    var95: risk95.varValue,
    cvar95: risk95.cvarValue,
    var99: risk99.varValue,
    cvar99: risk99.cvarValue,
    hhiBps: hhi.hhiBps,
    hhiBand: hhi.band,
    totalExposure: hhi.totalExposure,
    coherenceVerified,
  };
}
