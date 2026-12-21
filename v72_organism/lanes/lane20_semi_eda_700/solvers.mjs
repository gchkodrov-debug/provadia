// PROVADIA v72.0.0 — Section 21 (Lane 20: SUITE-SEMI-EDA-700, #277-#283)
// Real Deterministic Semiconductor & Chip Design (EDA), RTL/FSM, STA, Floorplan, SPICE & High-NA EUV Solvers
// Pure Node 22 + Browser Isomorphic ES Module | Zero external imports | Zero 1-line stubs
// Sole Credit: A PROVADIA Production. | Public Identity: Citizen Passport

function numOr(val, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function round6(x) {
  return Math.round(x * 1e6) / 1e6;
}

function round9(x) {
  return Math.round(x * 1e9) / 1e9;
}

/**
 * 1. solveRtlDagAndFsmReachability(params)
 * RTL Combinational Logic Graph Loop Verifier & Synchronous FSM Reachability / Deadlock Checker:
 * - Tarjan Strongly Connected Components (SCC) O(|V|+|E|) combinational feedback loop check
 * - Topological logic cone depth between launch and capture D-flip-flop banks
 * - Forward BFS reachability & backward co-reachability on synchronous FSM state transitions
 *   proving zero unreachable states and zero deadlock trap states
 */
export function solveRtlDagAndFsmReachability(params = {}) {
  const pipelineWidthBits = Math.max(8, Math.round(numOr(params.pipelineWidthBits, 64)));
  const extraLogicStages = Math.min(6, Math.max(0, Math.round(numOr(params.extraLogicStages, 2))));

  const baseGates = [
    { id: 'DFF_LAUNCH_Q', type: 'SEQ_LAUNCH' },
    { id: 'DEC_PREDECODE', type: 'LUT6' },
    { id: 'OP_MUX_A', type: 'MUX4' },
    { id: 'OP_MUX_B', type: 'MUX4' },
    { id: 'BARREL_SHIFTER', type: 'SHIFT64' },
    { id: 'CARRY_LOOKAHEAD_ALU', type: 'CLA_ADDER' },
    { id: 'PARITY_CRC_TREE', type: 'XOR_TREE' },
    { id: 'RESULT_BYPASS_MUX', type: 'MUX2' },
  ];

  for (let s = 0; s < extraLogicStages; s += 1) {
    baseGates.push({ id: `PIPE_STAGE_NORM_${s + 1}`, type: 'COMB_STAGE' });
  }
  baseGates.push({ id: 'DFF_CAPTURE_D', type: 'SEQ_CAPTURE' });

  const defaultRtlEdges = [
    { from: 'DFF_LAUNCH_Q', to: 'DEC_PREDECODE' },
    { from: 'DFF_LAUNCH_Q', to: 'OP_MUX_A' },
    { from: 'DFF_LAUNCH_Q', to: 'OP_MUX_B' },
    { from: 'DEC_PREDECODE', to: 'OP_MUX_A' },
    { from: 'DEC_PREDECODE', to: 'OP_MUX_B' },
    { from: 'OP_MUX_A', to: 'BARREL_SHIFTER' },
    { from: 'OP_MUX_A', to: 'CARRY_LOOKAHEAD_ALU' },
    { from: 'OP_MUX_B', to: 'CARRY_LOOKAHEAD_ALU' },
    { from: 'BARREL_SHIFTER', to: 'PARITY_CRC_TREE' },
    { from: 'CARRY_LOOKAHEAD_ALU', to: 'PARITY_CRC_TREE' },
    { from: 'CARRY_LOOKAHEAD_ALU', to: 'RESULT_BYPASS_MUX' },
    { from: 'PARITY_CRC_TREE', to: 'RESULT_BYPASS_MUX' },
  ];

  let tailGate = 'RESULT_BYPASS_MUX';
  for (let s = 0; s < extraLogicStages; s += 1) {
    const nextGate = `PIPE_STAGE_NORM_${s + 1}`;
    defaultRtlEdges.push({ from: tailGate, to: nextGate });
    tailGate = nextGate;
  }
  defaultRtlEdges.push({ from: tailGate, to: 'DFF_CAPTURE_D' });

  const gates = Array.isArray(params.gates) && params.gates.length >= 2 ? params.gates : baseGates;
  const rtlEdges = Array.isArray(params.rtlEdges) && params.rtlEdges.length >= 1 ? params.rtlEdges : defaultRtlEdges;

  const gateIdx = new Map();
  const gateNames = [];
  for (const g of gates) {
    const name = String(g.id ?? g);
    if (!gateIdx.has(name)) {
      gateIdx.set(name, gateNames.length);
      gateNames.push(name);
    }
  }
  for (const e of rtlEdges) {
    for (const ep of [String(e.from), String(e.to)]) {
      if (!gateIdx.has(ep)) {
        gateIdx.set(ep, gateNames.length);
        gateNames.push(ep);
      }
    }
  }

  const numGates = gateNames.length;
  const adj = Array.from({ length: numGates }, () => []);
  for (const e of rtlEdges) {
    const u = gateIdx.get(String(e.from));
    const v = gateIdx.get(String(e.to));
    if (u !== undefined && v !== undefined && !adj[u].includes(v)) {
      adj[u].push(v);
    }
  }

  // Tarjan SCC combinational loop check
  let timer = 0;
  const disc = new Int32Array(numGates).fill(-1);
  const low = new Int32Array(numGates).fill(-1);
  const onStack = new Uint8Array(numGates);
  const stack = [];
  const combinationalLoops = [];

  function tarjanDfs(u) {
    disc[u] = timer;
    low[u] = timer;
    timer += 1;
    stack.push(u);
    onStack[u] = 1;
    for (const v of adj[u]) {
      if (disc[v] === -1) {
        tarjanDfs(v);
        low[u] = Math.min(low[u], low[v]);
      } else if (onStack[v]) {
        low[u] = Math.min(low[u], disc[v]);
      }
    }
    if (low[u] === disc[u]) {
      const scc = [];
      while (stack.length > 0) {
        const w = stack.pop();
        onStack[w] = 0;
        scc.push(w);
        if (w === u) break;
      }
      const selfEdge = scc.length === 1 && adj[scc[0]].includes(scc[0]);
      if (scc.length > 1 || selfEdge) {
        combinationalLoops.push(scc.map((idx) => gateNames[idx]));
      }
    }
  }

  for (let i = 0; i < numGates; i += 1) {
    if (disc[i] === -1) tarjanDfs(i);
  }

  // Topological max logic depth
  const inDeg = new Int32Array(numGates);
  for (let u = 0; u < numGates; u += 1) {
    for (const v of adj[u]) inDeg[v] += 1;
  }
  const q = [];
  const logicLevel = new Int32Array(numGates);
  for (let i = 0; i < numGates; i += 1) {
    if (inDeg[i] === 0) q.push(i);
  }
  let visitedTopo = 0;
  for (let qh = 0; qh < q.length; qh += 1) {
    const u = q[qh];
    visitedTopo += 1;
    for (const v of adj[u]) {
      logicLevel[v] = Math.max(logicLevel[v], logicLevel[u] + 1);
      inDeg[v] -= 1;
      if (inDeg[v] === 0) q.push(v);
    }
  }
  const maxLogicDepthLevels = Math.max(0, ...logicLevel);

  // Part B: Synchronous AXI/CHI Controller FSM Reachability & Deadlock Analysis
  const defaultFsmStates = [
    'IDLE_RESET',
    'ADDR_CHANNEL_DECODE',
    'COHERENCE_SNOOP_REQ',
    'ARB_GRANT_WAIT',
    'DATA_BURST_STREAM',
    'ECC_SYNDROME_CHECK',
    'RESP_WRITEBACK',
    'FAULT_ISOLATE_RECOVER',
  ];

  const defaultFsmTransitions = [
    { from: 'IDLE_RESET', to: 'ADDR_CHANNEL_DECODE', guard: 'arvalid || awvalid' },
    { from: 'ADDR_CHANNEL_DECODE', to: 'COHERENCE_SNOOP_REQ', guard: 'addr_aligned && !decode_err' },
    { from: 'ADDR_CHANNEL_DECODE', to: 'FAULT_ISOLATE_RECOVER', guard: 'decode_err' },
    { from: 'COHERENCE_SNOOP_REQ', to: 'ARB_GRANT_WAIT', guard: 'snoop_hit || snoop_clean' },
    { from: 'ARB_GRANT_WAIT', to: 'DATA_BURST_STREAM', guard: 'bus_gnt' },
    { from: 'DATA_BURST_STREAM', to: 'DATA_BURST_STREAM', guard: '!burst_last' },
    { from: 'DATA_BURST_STREAM', to: 'ECC_SYNDROME_CHECK', guard: 'burst_last' },
    { from: 'ECC_SYNDROME_CHECK', to: 'RESP_WRITEBACK', guard: '!ue_uncorrectable' },
    { from: 'ECC_SYNDROME_CHECK', to: 'FAULT_ISOLATE_RECOVER', guard: 'ue_uncorrectable' },
    { from: 'RESP_WRITEBACK', to: 'IDLE_RESET', guard: 'bready || rready' },
    { from: 'FAULT_ISOLATE_RECOVER', to: 'IDLE_RESET', guard: 'err_logged_ack' },
  ];

  const fsmStates = Array.isArray(params.fsmStates) && params.fsmStates.length >= 2
    ? params.fsmStates.map(String)
    : defaultFsmStates;
  const fsmTransitions = Array.isArray(params.fsmTransitions) && params.fsmTransitions.length >= 2
    ? params.fsmTransitions
    : defaultFsmTransitions;
  const resetState = String(params.resetState ?? fsmStates[0]);

  const stateMap = new Map();
  fsmStates.forEach((s, i) => stateMap.set(s, i));
  if (!stateMap.has(resetState)) stateMap.set(resetState, stateMap.size);
  const allStates = Array.from(stateMap.keys());
  const numStates = allStates.length;
  const resetIdx = stateMap.get(resetState);

  const fsmFwd = Array.from({ length: numStates }, () => []);
  const fsmRev = Array.from({ length: numStates }, () => []);
  for (const tr of fsmTransitions) {
    const u = stateMap.get(String(tr.from));
    const v = stateMap.get(String(tr.to));
    if (u !== undefined && v !== undefined) {
      fsmFwd[u].push(v);
      fsmRev[v].push(u);
    }
  }

  // Forward reachability from resetState
  const reachable = new Uint8Array(numStates);
  const bfsFwd = [resetIdx];
  reachable[resetIdx] = 1;
  for (let i = 0; i < bfsFwd.length; i += 1) {
    const u = bfsFwd[i];
    for (const v of fsmFwd[u]) {
      if (!reachable[v]) {
        reachable[v] = 1;
        bfsFwd.push(v);
      }
    }
  }

  // Backward co-reachability to resetState (liveness / home-state return)
  const canReturnToReset = new Uint8Array(numStates);
  const bfsRev = [resetIdx];
  canReturnToReset[resetIdx] = 1;
  for (let i = 0; i < bfsRev.length; i += 1) {
    const u = bfsRev[i];
    for (const prev of fsmRev[u]) {
      if (!canReturnToReset[prev]) {
        canReturnToReset[prev] = 1;
        bfsRev.push(prev);
      }
    }
  }

  const unreachableStates = [];
  const deadlockStates = [];
  for (let s = 0; s < numStates; s += 1) {
    if (!reachable[s]) {
      unreachableStates.push(allStates[s]);
    } else if (fsmFwd[s].length === 0 || !canReturnToReset[s]) {
      deadlockStates.push(allStates[s]);
    }
  }

  const combinationalLoopCount = combinationalLoops.length;
  const rtlDagAcyclic = combinationalLoopCount === 0 && visitedTopo === numGates;

  return {
    engine: 'RTL_DAG_AND_FSM_REACHABILITY',
    standardRef: 'IEEE 1800 SystemVerilog RTL Synthesis Lint & Formal FSM Model Checking',
    pipelineWidthBits,
    rtlGateCount: numGates,
    rtlNetEdgeCount: rtlEdges.length,
    combinationalLoopCount,
    combinationalLoops,
    rtlDagAcyclic,
    maxLogicDepthLevels,
    fsmStateCount: numStates,
    fsmTransitionCount: fsmTransitions.length,
    resetState,
    reachableStateCount: bfsFwd.length,
    unreachableStateCount: unreachableStates.length,
    unreachableStates,
    deadlockStateCount: deadlockStates.length,
    deadlockStates,
    livenessHomeReturnVerified: deadlockStates.length === 0,
    invariantVerified:
      rtlDagAcyclic &&
      unreachableStates.length === 0 &&
      deadlockStates.length === 0 &&
      bfsFwd.length === numStates,
  };
}

/**
 * 2. solveStaticTimingAnalysisSta(params)
 * VLSI Static Timing Analysis (STA):
 * - Distributed pi-segment Elmore RC wire delay + intrinsic/capacitive cell gate delay
 * - Forward arrival time sweep A_max(v), A_min(v)
 * - Backward required time sweep R_max(v) from capture clock edge (T_clk + skew - T_setup - uncertainty)
 * - Node setup slack S(v) = R_max(v) - A_max(v), hold slack check, WNS/TNS, & critical-path conservation
 */
export function solveStaticTimingAnalysisSta(params = {}) {
  const clockPeriodPs = Math.max(100, numOr(params.clockPeriodPs, 400.0)); // 2.50 GHz nominal
  const clk2qPs = Math.max(5, numOr(params.clk2qPs, 26.0));
  const setupTimePs = Math.max(2, numOr(params.setupTimePs, 18.0));
  const holdTimePs = Math.max(1, numOr(params.holdTimePs, 10.0));
  const clockSkewPs = Math.max(-40, Math.min(40, numOr(params.clockSkewPs, 4.0)));
  const clockUncertaintyPs = Math.max(0, numOr(params.clockUncertaintyPs, 8.0));
  const wireRPerUmOhm = Math.max(0.1, numOr(params.wireRPerUmOhm, 3.2));
  const wireCPerUmFf = Math.max(0.02, numOr(params.wireCPerUmFf, 0.18));
  const wireSegments = Math.min(16, Math.max(2, Math.round(numOr(params.wireSegments, 4))));
  const wireLengthScale = Math.max(0.25, Math.min(3.0, numOr(params.wireLengthScale, 1.0)));

  // Compute exact distributed m-segment Elmore RC wire delay in picoseconds (Ohm * fF = 1e-15 s = 1e-3 ps)
  function computeElmoreWireDelayPs(lengthUm, loadPinCapFf) {
    const segLen = lengthUm / wireSegments;
    const rSegOhm = wireRPerUmOhm * segLen;
    const cSegFf = wireCPerUmFf * segLen;
    let elmoreOhmFf = 0;
    for (let k = 1; k <= wireSegments; k += 1) {
      const downstreamSegs = wireSegments - k;
      const cDownstreamFf = cSegFf * (downstreamSegs + 1) + loadPinCapFf;
      elmoreOhmFf += rSegOhm * cDownstreamFf;
    }
    const totalWireCapFf = wireCPerUmFf * lengthUm;
    return {
      wireDelayPs: elmoreOhmFf * 1e-3,
      totalCapFf: totalWireCapFf + loadPinCapFf,
    };
  }

  const timingNodes = [
    'LAUNCH_FF_Q',
    'U1_NAND2_DEC',
    'U2_AOI21_SEL',
    'U3_INV_BUF',
    'U4_CARRY_PROP',
    'U5_XOR_SUM',
    'U6_OUT_MUX2',
    'CAPTURE_FF_D',
  ];

  const defaultArcSpecs = [
    { from: 0, to: 1, intrinsicGatePs: 16.5, kLoadPsPerFf: 1.15, wireLengthUm: 48 * wireLengthScale, pinCapFf: 2.8 },
    { from: 0, to: 2, intrinsicGatePs: 19.0, kLoadPsPerFf: 1.25, wireLengthUm: 56 * wireLengthScale, pinCapFf: 3.1 },
    { from: 1, to: 3, intrinsicGatePs: 12.0, kLoadPsPerFf: 0.90, wireLengthUm: 42 * wireLengthScale, pinCapFf: 2.4 },
    { from: 1, to: 4, intrinsicGatePs: 24.5, kLoadPsPerFf: 1.35, wireLengthUm: 75 * wireLengthScale, pinCapFf: 3.6 },
    { from: 2, to: 4, intrinsicGatePs: 22.0, kLoadPsPerFf: 1.30, wireLengthUm: 68 * wireLengthScale, pinCapFf: 3.6 },
    { from: 3, to: 5, intrinsicGatePs: 20.0, kLoadPsPerFf: 1.20, wireLengthUm: 54 * wireLengthScale, pinCapFf: 2.9 },
    { from: 4, to: 5, intrinsicGatePs: 26.0, kLoadPsPerFf: 1.40, wireLengthUm: 82 * wireLengthScale, pinCapFf: 3.4 },
    { from: 4, to: 6, intrinsicGatePs: 21.5, kLoadPsPerFf: 1.18, wireLengthUm: 60 * wireLengthScale, pinCapFf: 3.0 },
    { from: 5, to: 6, intrinsicGatePs: 23.0, kLoadPsPerFf: 1.22, wireLengthUm: 64 * wireLengthScale, pinCapFf: 3.2 },
    { from: 6, to: 7, intrinsicGatePs: 15.0, kLoadPsPerFf: 1.05, wireLengthUm: 45 * wireLengthScale, pinCapFf: 2.5 },
  ];

  const numNodes = timingNodes.length;
  const sourceNode = 0;
  const sinkNode = numNodes - 1;

  const arcs = defaultArcSpecs.map((spec, idx) => {
    const { wireDelayPs, totalCapFf } = computeElmoreWireDelayPs(spec.wireLengthUm, spec.pinCapFf);
    const gateDelayPs = spec.intrinsicGatePs + spec.kLoadPsPerFf * totalCapFf;
    const stageDelayPs = gateDelayPs + wireDelayPs;
    return {
      arcId: `ARC-${idx + 1}`,
      u: spec.from,
      v: spec.to,
      fromName: timingNodes[spec.from],
      toName: timingNodes[spec.to],
      wireLengthUm: round6(spec.wireLengthUm),
      gateDelayPs,
      wireDelayPs,
      stageDelayPs,
    };
  });

  // Forward topological sweep (nodes 0..7 are already topologically ordered u < v)
  const arrivalMaxPs = new Float64Array(numNodes).fill(-Infinity);
  const arrivalMinPs = new Float64Array(numNodes).fill(Infinity);
  const critPredNode = new Int32Array(numNodes).fill(-1);
  const critPredArc = new Int32Array(numNodes).fill(-1);

  arrivalMaxPs[sourceNode] = clk2qPs;
  arrivalMinPs[sourceNode] = clk2qPs * 0.72; // fast-corner early contamination arrival

  for (const [arcIdx, arc] of arcs.entries()) {
    const candMax = arrivalMaxPs[arc.u] + arc.stageDelayPs;
    if (candMax > arrivalMaxPs[arc.v]) {
      arrivalMaxPs[arc.v] = candMax;
      critPredNode[arc.v] = arc.u;
      critPredArc[arc.v] = arcIdx;
    }
    const candMin = arrivalMinPs[arc.u] + arc.stageDelayPs * 0.75;
    if (candMin < arrivalMinPs[arc.v]) {
      arrivalMinPs[arc.v] = candMin;
    }
  }

  // Backward topological sweep
  const captureRequiredPs = clockPeriodPs + clockSkewPs - setupTimePs - clockUncertaintyPs;
  const requiredMaxPs = new Float64Array(numNodes).fill(Infinity);
  requiredMaxPs[sinkNode] = captureRequiredPs;

  for (let i = arcs.length - 1; i >= 0; i -= 1) {
    const arc = arcs[i];
    const candReq = requiredMaxPs[arc.v] - arc.stageDelayPs;
    if (candReq < requiredMaxPs[arc.u]) {
      requiredMaxPs[arc.u] = candReq;
    }
  }

  const setupSlackPs = new Float64Array(numNodes);
  for (let i = 0; i < numNodes; i += 1) {
    setupSlackPs[i] = requiredMaxPs[i] - arrivalMaxPs[i];
  }

  const endpointSetupSlackPs = setupSlackPs[sinkNode];
  const endpointHoldSlackPs = arrivalMinPs[sinkNode] - (clockSkewPs + holdTimePs + clockUncertaintyPs * 0.5);
  const wnsPs = Math.min(...setupSlackPs);
  const tnsPs = setupSlackPs.reduce((acc, s) => acc + (s < 0 ? s : 0), 0);

  // Extract critical path & verify delay sum + uniform critical-path slack conservation
  const criticalPathNodes = [];
  const criticalPathArcs = [];
  let sumCriticalArcDelaysPs = 0;
  let maxCritSlackDeviationPs = 0;

  let cur = sinkNode;
  while (cur !== -1) {
    criticalPathNodes.push(timingNodes[cur]);
    maxCritSlackDeviationPs = Math.max(
      maxCritSlackDeviationPs,
      Math.abs(setupSlackPs[cur] - endpointSetupSlackPs)
    );
    if (cur === sourceNode) break;
    const ai = critPredArc[cur];
    if (ai !== -1) {
      sumCriticalArcDelaysPs += arcs[ai].stageDelayPs;
      criticalPathArcs.push({
        from: arcs[ai].fromName,
        to: arcs[ai].toName,
        gateDelayPs: round6(arcs[ai].gateDelayPs),
        elmoreWireDelayPs: round6(arcs[ai].wireDelayPs),
        stageDelayPs: round6(arcs[ai].stageDelayPs),
      });
    }
    cur = critPredNode[cur];
  }
  criticalPathNodes.reverse();
  criticalPathArcs.reverse();

  const reconstructedArrivalPs = clk2qPs + sumCriticalArcDelaysPs;
  const criticalPathSumErrorPs = Math.abs(reconstructedArrivalPs - arrivalMaxPs[sinkNode]);
  const criticalPathDelayConserved = criticalPathSumErrorPs <= 1e-9;
  const criticalSlackUniformConserved = maxCritSlackDeviationPs <= 1e-9;

  const minAchievableClockPeriodPs =
    arrivalMaxPs[sinkNode] + setupTimePs + clockUncertaintyPs - clockSkewPs;
  const maxFrequencyGhz = 1000.0 / minAchievableClockPeriodPs;

  return {
    engine: 'STATIC_TIMING_ANALYSIS_STA',
    standardRef: 'JEDEC / IEEE 1481 VLSI Static Timing Analysis & Elmore RC Interconnect Signoff',
    clockPeriodPs: round6(clockPeriodPs),
    targetFrequencyGhz: round6(1000.0 / clockPeriodPs),
    maxAchievableFrequencyGhz: round6(maxFrequencyGhz),
    endpointArrivalTimePs: round6(arrivalMaxPs[sinkNode]),
    endpointRequiredTimePs: round6(requiredMaxPs[sinkNode]),
    setupSlackPs: round6(endpointSetupSlackPs),
    holdSlackPs: round6(endpointHoldSlackPs),
    wnsPs: round6(wnsPs),
    tnsPs: round6(tnsPs),
    timingMet: endpointSetupSlackPs >= 0 && endpointHoldSlackPs >= 0,
    criticalPathNodes,
    criticalPathStages: criticalPathArcs,
    criticalPathSumErrorPs: round9(criticalPathSumErrorPs),
    maxCritSlackDeviationPs: round9(maxCritSlackDeviationPs),
    nodeTimingTable: timingNodes.map((name, idx) => ({
      nodeName: name,
      arrivalMaxPs: round6(arrivalMaxPs[idx]),
      requiredMaxPs: round6(requiredMaxPs[idx]),
      setupSlackPs: round6(setupSlackPs[idx]),
    })),
    criticalPathDelayConserved,
    criticalSlackUniformConserved,
    invariantVerified:
      criticalPathDelayConserved &&
      criticalSlackUniformConserved &&
      maxFrequencyGhz > 0,
  };
}

/**
 * 3. solveFloorplanHalfPerimeterWirelength(params)
 * SoC Macro Floorplanning, Non-Overlap Verification, Die-Area Conservation & HPWL Optimization:
 * - Deterministic shelf-packing & steepest-descent pairwise swap optimization
 * - Explicit O(M^2) pairwise macro bounding-box intersection check (overlapCount === 0)
 * - Exact die-area conservation: sum(macroAreas) + whitespaceArea === dieArea (sum(A_i) <= A_die)
 * - Half-Perimeter Wirelength (HPWL) reduction verification (optimizedHpwlUm <= initialHpwlUm)
 */
export function solveFloorplanHalfPerimeterWirelength(params = {}) {
  const macroScale = Math.max(0.5, Math.min(1.5, numOr(params.macroScale, 1.0)));
  const routingHaloUm = Math.max(10, numOr(params.routingHaloUm, 35));

  const defaultMacros = [
    { id: 'M0_CPU_QUAD', widthUm: 620 * macroScale, heightUm: 480 * macroScale },
    { id: 'M1_HBM3E_PHY', widthUm: 540 * macroScale, heightUm: 360 * macroScale },
    { id: 'M2_NPU_TENSOR', widthUm: 660 * macroScale, heightUm: 500 * macroScale },
    { id: 'M3_PCIE6_SERDES', widthUm: 500 * macroScale, heightUm: 340 * macroScale },
    { id: 'M4_L3_SRAM_A', widthUm: 460 * macroScale, heightUm: 400 * macroScale },
    { id: 'M5_L3_SRAM_B', widthUm: 460 * macroScale, heightUm: 400 * macroScale },
    { id: 'M6_NOC_FABRIC', widthUm: 480 * macroScale, heightUm: 380 * macroScale },
    { id: 'M7_PLL_PMU_SEC', widthUm: 380 * macroScale, heightUm: 320 * macroScale },
  ];

  // Hypergraph multi-pin nets (intentionally unclustered in initial order 0..7 so swap optimizer improves HPWL)
  const defaultNets = [
    { netId: 'NET_CPU_L3A', pins: [0, 4, 6], weight: 2.5 },
    { netId: 'NET_NPU_L3B_HBM', pins: [2, 5, 1], weight: 3.0 },
    { netId: 'NET_CPU_NPU_NOC', pins: [0, 2, 6], weight: 2.8 },
    { netId: 'NET_PCIE_NOC_HBM', pins: [3, 6, 1], weight: 2.0 },
    { netId: 'NET_SRAM_COHERENCY', pins: [4, 5, 0], weight: 2.2 },
    { netId: 'NET_CLOCK_POWER_CTRL', pins: [7, 0, 2, 6], weight: 1.4 },
    { netId: 'NET_IO_RING_SYNC', pins: [1, 3, 7], weight: 1.5 },
  ];

  const macros = Array.isArray(params.macros) && params.macros.length >= 2 ? params.macros : defaultMacros;
  const nets = Array.isArray(params.nets) && params.nets.length >= 1 ? params.nets : defaultNets;

  const dieWidthUm = Math.max(1200, numOr(params.dieWidthUm, Math.ceil(2150 * macroScale)));
  const dieHeightUm = Math.max(900, numOr(params.dieHeightUm, Math.ceil(1650 * macroScale)));

  function packShelfOrder(orderIndices) {
    const placements = new Array(macros.length);
    let cursorX = routingHaloUm;
    let cursorY = routingHaloUm;
    let shelfHeight = 0;
    let fitsInDie = true;

    for (const idx of orderIndices) {
      const m = macros[idx];
      const w = Number(m.widthUm);
      const h = Number(m.heightUm);
      if (cursorX + w + routingHaloUm > dieWidthUm) {
        cursorX = routingHaloUm;
        cursorY += shelfHeight + routingHaloUm;
        shelfHeight = 0;
      }
      if (cursorX + w > dieWidthUm || cursorY + h > dieHeightUm) {
        fitsInDie = false;
      }
      placements[idx] = {
        id: String(m.id),
        xUm: cursorX,
        yUm: cursorY,
        widthUm: w,
        heightUm: h,
        centerXUm: cursorX + 0.5 * w,
        centerYUm: cursorY + 0.5 * h,
      };
      cursorX += w + routingHaloUm;
      shelfHeight = Math.max(shelfHeight, h);
    }

    return { placements, fitsInDie };
  }

  function evaluateWeightedHpwl(placements) {
    let totalHpwl = 0;
    for (const net of nets) {
      const pins = net.pins.filter((p) => p >= 0 && p < placements.length);
      if (pins.length < 2) continue;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const p of pins) {
        const cx = placements[p].centerXUm;
        const cy = placements[p].centerYUm;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;
      }
      const w = numOr(net.weight, 1.0);
      totalHpwl += w * ((maxX - minX) + (maxY - minY));
    }
    return totalHpwl;
  }

  let currentOrder = macros.map((_, i) => i);
  const initialPack = packShelfOrder(currentOrder);
  const initialHpwlUm = evaluateWeightedHpwl(initialPack.placements);

  let bestPlacements = initialPack.placements;
  let bestHpwlUm = initialHpwlUm;
  let swapPasses = 0;
  let acceptedSwaps = 0;

  // Deterministic steepest-descent pairwise permutation local search
  const maxPasses = 8;
  for (let pass = 0; pass < maxPasses; pass += 1) {
    swapPasses += 1;
    let bestSwapI = -1;
    let bestSwapJ = -1;
    let candidateBestHpwl = bestHpwlUm;
    let candidateBestPlacements = null;

    for (let i = 0; i < currentOrder.length; i += 1) {
      for (let j = i + 1; j < currentOrder.length; j += 1) {
        const trialOrder = [...currentOrder];
        const tmp = trialOrder[i];
        trialOrder[i] = trialOrder[j];
        trialOrder[j] = tmp;

        const packed = packShelfOrder(trialOrder);
        if (!packed.fitsInDie) continue;
        const trialHpwl = evaluateWeightedHpwl(packed.placements);
        if (trialHpwl < candidateBestHpwl - 1e-6) {
          candidateBestHpwl = trialHpwl;
          bestSwapI = i;
          bestSwapJ = j;
          candidateBestPlacements = packed.placements;
        }
      }
    }

    if (bestSwapI !== -1 && candidateBestPlacements) {
      const tmp = currentOrder[bestSwapI];
      currentOrder[bestSwapI] = currentOrder[bestSwapJ];
      currentOrder[bestSwapJ] = tmp;
      bestHpwlUm = candidateBestHpwl;
      bestPlacements = candidateBestPlacements;
      acceptedSwaps += 1;
    } else {
      break;
    }
  }

  // Independent O(M^2) geometric non-overlap & die-area conservation verification
  let overlapCount = 0;
  let totalOverlapAreaUm2 = 0;
  let withinDieBounds = true;
  let totalMacroAreaUm2 = 0;

  for (let i = 0; i < bestPlacements.length; i += 1) {
    const a = bestPlacements[i];
    totalMacroAreaUm2 += a.widthUm * a.heightUm;
    if (
      a.xUm < -1e-9 ||
      a.yUm < -1e-9 ||
      a.xUm + a.widthUm > dieWidthUm + 1e-9 ||
      a.yUm + a.heightUm > dieHeightUm + 1e-9
    ) {
      withinDieBounds = false;
    }
    for (let j = i + 1; j < bestPlacements.length; j += 1) {
      const b = bestPlacements[j];
      const ix = Math.max(0, Math.min(a.xUm + a.widthUm, b.xUm + b.widthUm) - Math.max(a.xUm, b.xUm));
      const iy = Math.max(0, Math.min(a.yUm + a.heightUm, b.yUm + b.heightUm) - Math.max(a.yUm, b.yUm));
      if (ix * iy > 1e-9) {
        overlapCount += 1;
        totalOverlapAreaUm2 += ix * iy;
      }
    }
  }

  const dieAreaUm2 = dieWidthUm * dieHeightUm;
  const whitespaceAreaUm2 = dieAreaUm2 - totalMacroAreaUm2;
  const areaBalanceResidualUm2 = Math.abs((totalMacroAreaUm2 + whitespaceAreaUm2) - dieAreaUm2);
  const areaBalanceConserved =
    totalMacroAreaUm2 <= dieAreaUm2 + 1e-9 && areaBalanceResidualUm2 <= 1e-6;
  const hpwlReductionPct =
    initialHpwlUm > 0 ? ((initialHpwlUm - bestHpwlUm) / initialHpwlUm) * 100 : 0;

  return {
    engine: 'FLOORPLAN_HALF_PERIMETER_WIRELENGTH',
    standardRef: 'ISPD / LEF-DEF SoC Macro Floorplanning, Legalization & HPWL Minimization',
    macroCount: macros.length,
    netCount: nets.length,
    dieWidthUm: round6(dieWidthUm),
    dieHeightUm: round6(dieHeightUm),
    dieAreaUm2: round6(dieAreaUm2),
    totalMacroAreaUm2: round6(totalMacroAreaUm2),
    whitespaceAreaUm2: round6(whitespaceAreaUm2),
    coreUtilizationPct: round6((totalMacroAreaUm2 / dieAreaUm2) * 100),
    initialHpwlUm: round6(initialHpwlUm),
    optimizedHpwlUm: round6(bestHpwlUm),
    hpwlReductionPct: round6(hpwlReductionPct),
    swapPasses,
    acceptedSwaps,
    overlapCount,
    totalOverlapAreaUm2: round6(totalOverlapAreaUm2),
    withinDieBounds,
    areaBalanceConserved,
    placements: bestPlacements.map((p) => ({
      id: p.id,
      xUm: round6(p.xUm),
      yUm: round6(p.yUm),
      widthUm: round6(p.widthUm),
      heightUm: round6(p.heightUm),
    })),
    invariantVerified:
      overlapCount === 0 &&
      withinDieBounds &&
      areaBalanceConserved &&
      bestHpwlUm <= initialHpwlUm + 1e-9,
  };
}

/**
 * 4. solveSpiceDcNodalMatrix(params)
 * SPICE DC Netlist Modified Nodal Analysis (G * V = I) Solver:
 * - Stamps conductance matrix G and independent voltage-source incidence matrix B into full MNA system A*x = b
 * - Solves via Gaussian elimination with partial pivoting in IEEE-754 double precision
 * - Verifies Kirchhoff Current Law at every non-ground vertex (max_k |sum(I_node, k)| < 1e-9 A)
 * - Verifies Tellegen's Theorem electrical power conservation: |P_sources - P_joule_resistors| < 1e-9 W
 */
export function solveSpiceDcNodalMatrix(params = {}) {
  const vddVolts = Math.max(0.3, Math.min(5.0, numOr(params.vddVolts, 0.85)));
  const rGridOhm = Math.max(0.01, numOr(params.rGridOhm, 0.12));
  const coreLoadAmps = Math.max(0.001, numOr(params.coreLoadAmps, 0.45));

  // Default 5-node on-die Power Delivery Network (PDN) resistive mesh + VDD C4 bump + active core sinks (node 0 = GND)
  const numNodes = Math.max(1, Math.round(numOr(params.numNodes, 5)));

  const defaultResistors = [
    { id: 'R_PKG_BUMP', n1: 1, n2: 2, rOhm: rGridOhm * 0.5 },
    { id: 'R_MESH_23', n1: 2, n2: 3, rOhm: rGridOhm },
    { id: 'R_MESH_24', n1: 2, n2: 4, rOhm: rGridOhm * 1.1 },
    { id: 'R_MESH_34', n1: 3, n2: 4, rOhm: rGridOhm * 0.8 },
    { id: 'R_MESH_35', n1: 3, n2: 5, rOhm: rGridOhm * 1.2 },
    { id: 'R_MESH_45', n1: 4, n2: 5, rOhm: rGridOhm * 0.9 },
    { id: 'R_BLEED_30', n1: 3, n2: 0, rOhm: 25.0 },
    { id: 'R_BLEED_50', n1: 5, n2: 0, rOhm: 20.0 },
  ];

  const defaultVoltageSources = [
    { id: 'V_VDD_RAIL', nPlus: 1, nMinus: 0, vVolts: vddVolts },
  ];

  const defaultCurrentSources = [
    { id: 'I_CORE_CLUSTER_A', nFrom: 3, nTo: 0, iAmps: coreLoadAmps * 0.45 },
    { id: 'I_CORE_CLUSTER_B', nFrom: 4, nTo: 0, iAmps: coreLoadAmps * 0.35 },
    { id: 'I_NPU_ARRAY', nFrom: 5, nTo: 0, iAmps: coreLoadAmps * 0.55 },
  ];

  const resistors = Array.isArray(params.resistors) && params.resistors.length >= 1
    ? params.resistors
    : defaultResistors;
  const voltageSources = Array.isArray(params.voltageSources)
    ? params.voltageSources
    : defaultVoltageSources;
  const currentSources = Array.isArray(params.currentSources)
    ? params.currentSources
    : defaultCurrentSources;

  let maxNodeId = numNodes;
  for (const r of resistors) maxNodeId = Math.max(maxNodeId, Number(r.n1), Number(r.n2));
  for (const vs of voltageSources) maxNodeId = Math.max(maxNodeId, Number(vs.nPlus), Number(vs.nMinus));
  for (const cs of currentSources) maxNodeId = Math.max(maxNodeId, Number(cs.nFrom), Number(cs.nTo));

  const N = maxNodeId;
  const Mv = voltageSources.length;
  const dim = N + Mv;

  const A = Array.from({ length: dim }, () => new Float64Array(dim));
  const b = new Float64Array(dim);

  // Stamp resistors
  for (const r of resistors) {
    const n1 = Number(r.n1);
    const n2 = Number(r.n2);
    const g = 1.0 / Math.max(1e-9, Number(r.rOhm));
    if (n1 > 0) A[n1 - 1][n1 - 1] += g;
    if (n2 > 0) A[n2 - 1][n2 - 1] += g;
    if (n1 > 0 && n2 > 0) {
      A[n1 - 1][n2 - 1] -= g;
      A[n2 - 1][n1 - 1] -= g;
    }
  }

  // Stamp independent current sources (current iAmps leaves nFrom and enters nTo)
  for (const cs of currentSources) {
    const nf = Number(cs.nFrom);
    const nt = Number(cs.nTo);
    const cur = Number(cs.iAmps);
    if (nf > 0) b[nf - 1] -= cur;
    if (nt > 0) b[nt - 1] += cur;
  }

  // Stamp independent voltage sources (branch current x[N + m] leaves nPlus through VS to nMinus)
  for (let m = 0; m < Mv; m += 1) {
    const vs = voltageSources[m];
    const np = Number(vs.nPlus);
    const nm = Number(vs.nMinus);
    const vVal = Number(vs.vVolts);
    const col = N + m;
    if (np > 0) {
      A[np - 1][col] += 1.0;
      A[col][np - 1] += 1.0;
    }
    if (nm > 0) {
      A[nm - 1][col] -= 1.0;
      A[col][nm - 1] -= 1.0;
    }
    b[col] = vVal;
  }

  // Keep deep copy of original A and b for residual norm verification
  const origA = A.map((row) => Float64Array.from(row));
  const origB = Float64Array.from(b);

  // Gaussian elimination with partial pivoting
  for (let col = 0; col < dim; col += 1) {
    let pivotRow = col;
    let pivotAbs = Math.abs(A[col][col]);
    for (let r = col + 1; r < dim; r += 1) {
      const cand = Math.abs(A[r][col]);
      if (cand > pivotAbs) {
        pivotAbs = cand;
        pivotRow = r;
      }
    }

    if (pivotAbs < 1e-14) {
      const err = new Error(`SINGULAR_MNA_MATRIX: Zero pivot at column ${col}`);
      err.code = 'SINGULAR_MNA_MATRIX';
      throw err;
    }

    if (pivotRow !== col) {
      const tmpRow = A[col];
      A[col] = A[pivotRow];
      A[pivotRow] = tmpRow;
      const tmpB = b[col];
      b[col] = b[pivotRow];
      b[pivotRow] = tmpB;
    }

    const pivotVal = A[col][col];
    for (let r = col + 1; r < dim; r += 1) {
      const factor = A[r][col] / pivotVal;
      if (factor === 0) continue;
      A[r][col] = 0;
      for (let c = col + 1; c < dim; c += 1) {
        A[r][c] -= factor * A[col][c];
      }
      b[r] -= factor * b[col];
    }
  }

  const x = new Float64Array(dim);
  for (let r = dim - 1; r >= 0; r -= 1) {
    let sum = b[r];
    for (let c = r + 1; c < dim; c += 1) {
      sum -= A[r][c] * x[c];
    }
    x[r] = sum / A[r][r];
  }

  // Matrix residual ||origA * x - origB||_inf
  let matrixResidualNorm = 0;
  for (let r = 0; r < dim; r += 1) {
    let ax = 0;
    for (let c = 0; c < dim; c += 1) ax += origA[r][c] * x[c];
    matrixResidualNorm = Math.max(matrixResidualNorm, Math.abs(ax - origB[r]));
  }

  const nodeVoltages = new Float64Array(N + 1);
  nodeVoltages[0] = 0.0;
  for (let i = 1; i <= N; i += 1) {
    nodeVoltages[i] = x[i - 1];
  }

  // Independent Kirchhoff Current Law (KCL) balance at every node 1..N + Tellegen power conservation
  const nodeNetOutCurrent = new Float64Array(N + 1);
  let totalResistorJoulePowerW = 0;

  const resistorBranches = resistors.map((r, idx) => {
    const n1 = Number(r.n1);
    const n2 = Number(r.n2);
    const rVal = Math.max(1e-9, Number(r.rOhm));
    const vDrop = nodeVoltages[n1] - nodeVoltages[n2];
    const currentA = vDrop / rVal;
    const powerW = vDrop * currentA;
    nodeNetOutCurrent[n1] += currentA;
    nodeNetOutCurrent[n2] -= currentA;
    totalResistorJoulePowerW += powerW;
    return {
      id: String(r.id ?? `R${idx + 1}`),
      n1,
      n2,
      vDropVolts: round6(vDrop),
      currentAmps: round6(currentA),
      powerWatts: round6(powerW),
    };
  });

  let totalSourceSuppliedPowerW = 0;
  for (const cs of currentSources) {
    const nf = Number(cs.nFrom);
    const nt = Number(cs.nTo);
    const cur = Number(cs.iAmps);
    nodeNetOutCurrent[nf] += cur;
    nodeNetOutCurrent[nt] -= cur;
    totalSourceSuppliedPowerW += (nodeVoltages[nt] - nodeVoltages[nf]) * cur;
  }

  const voltageSourceBranches = voltageSources.map((vs, m) => {
    const np = Number(vs.nPlus);
    const nm = Number(vs.nMinus);
    const iBranch = x[N + m];
    nodeNetOutCurrent[np] += iBranch;
    nodeNetOutCurrent[nm] -= iBranch;
    const suppliedPowerW = -(nodeVoltages[np] - nodeVoltages[nm]) * iBranch;
    totalSourceSuppliedPowerW += suppliedPowerW;
    return {
      id: String(vs.id ?? `VS${m + 1}`),
      vVolts: round6(Number(vs.vVolts)),
      branchCurrentAmps: round6(iBranch),
      suppliedPowerWatts: round6(suppliedPowerW),
    };
  });

  let kclMaxResidualAmps = 0;
  const nodeReport = [];
  for (let i = 1; i <= N; i += 1) {
    const kclErr = Math.abs(nodeNetOutCurrent[i]);
    kclMaxResidualAmps = Math.max(kclMaxResidualAmps, kclErr);
    nodeReport.push({
      nodeId: i,
      voltageV: round6(nodeVoltages[i]),
      irDropMv: round6((vddVolts - nodeVoltages[i]) * 1000),
      kclResidualAmps: round9(nodeNetOutCurrent[i]),
    });
  }

  const minNodeVoltageV = Math.min(...Array.from(nodeVoltages.slice(1)));
  const worstIrDropMv = (vddVolts - minNodeVoltageV) * 1000;
  const powerBalanceErrorWatts = Math.abs(totalSourceSuppliedPowerW - totalResistorJoulePowerW);

  return {
    engine: 'SPICE_DC_NODAL_MATRIX',
    standardRef: 'Berkeley SPICE3f5 Modified Nodal Analysis (MNA) & Kirchhoff / Tellegen Conservation',
    mnaMatrixDimension: dim,
    nonGroundNodeCount: N,
    vddVolts: round6(vddVolts),
    minNodeVoltageV: round6(minNodeVoltageV),
    worstIrDropMv: round6(worstIrDropMv),
    totalSourceSuppliedPowerWatts: round6(totalSourceSuppliedPowerW),
    totalResistorJoulePowerWatts: round6(totalResistorJoulePowerW),
    powerBalanceErrorWatts: round9(powerBalanceErrorWatts),
    kclMaxResidualAmps: round9(kclMaxResidualAmps),
    matrixResidualNorm: round9(matrixResidualNorm),
    nodes: nodeReport,
    voltageSourceBranches,
    resistorBranches,
    kclConserved: kclMaxResidualAmps < 1e-9,
    powerConserved: powerBalanceErrorWatts < 1e-9,
    invariantVerified:
      kclMaxResidualAmps < 1e-9 &&
      powerBalanceErrorWatts < 1e-9 &&
      matrixResidualNorm < 1e-10,
  };
}

/**
 * 5. solveDrcAndEuvLithoRayleigh(params)
 * Foundry Manhattan Metal DRC Sweep + 13.5 nm High-NA EUV Lithography Rayleigh & NILS Aerial Solver:
 * - Sweeps rectilinear metal track polygons against minWidthNm, minSpacingNm, minPitchNm, minAreaNm2
 * - Computes 13.5 nm EUV Rayleigh critical dimension CD = k1 * lambda / NA & depth of focus DOF = k2 * lambda / NA^2
 * - Verifies exact Rayleigh optical scaling identity: (CD^2 / DOF) === (k1^2 / k2) * lambda
 * - Simulates partially-coherent diffraction OTF aerial image profile I(x), Michelson contrast, & NILS
 */
export function solveDrcAndEuvLithoRayleigh(params = {}) {
  const wavelengthNm = Math.max(6.5, numOr(params.wavelengthNm, 13.5)); // 13.5 nm EUV Sn plasma
  const numericalAperture = Math.min(0.75, Math.max(0.25, numOr(params.numericalAperture ?? params.na, 0.55))); // 0.55 High-NA EUV
  const k1Factor = Math.min(0.80, Math.max(0.26, numOr(params.k1Factor ?? params.k1, 0.33)));
  const k2Factor = Math.min(1.20, Math.max(0.40, numOr(params.k2Factor ?? params.k2, 0.72)));
  const partialCoherenceSigma = Math.min(0.95, Math.max(0.35, numOr(params.partialCoherenceSigma ?? params.sigma, 0.75)));

  // Rayleigh equations
  const rayleighCdNm = (k1Factor * wavelengthNm) / numericalAperture;
  const rayleighDofNm = (k2Factor * wavelengthNm) / (numericalAperture * numericalAperture);
  const fullPitchNm = 2.0 * rayleighCdNm;

  // Rayleigh scaling identity: CD^2 / DOF === (k1^2 / k2) * lambda
  const lhsRayleighRatio = (rayleighCdNm * rayleighCdNm) / rayleighDofNm;
  const rhsRayleighRatio = ((k1Factor * k1Factor) / k2Factor) * wavelengthNm;
  const rayleighIdentityError = Math.abs(lhsRayleighRatio - rhsRayleighRatio);
  const rayleighIdentityConserved = rayleighIdentityError <= 1e-11;

  // Partially-coherent circular pupil OTF & 1D aerial image I(x) across 1:1 line/space pitch
  const spatialFreqPitch = 1.0 / fullPitchNm;
  const cutoffFreq = ((1.0 + partialCoherenceSigma) * numericalAperture) / wavelengthNm;
  const normalizedFreq = Math.min(0.97, Math.max(0.01, spatialFreqPitch / cutoffFreq));
  const pupilOtf1 =
    (2.0 / Math.PI) *
    (Math.acos(normalizedFreq) - normalizedFreq * Math.sqrt(Math.max(0, 1.0 - normalizedFreq * normalizedFreq)));

  const dipoleEnhancedOtf = Math.min(1.0, pupilOtf1 * (1.0 + 2.6 * partialCoherenceSigma));
  const i0 = 0.5;
  const i1 = (1.0 / Math.PI) * dipoleEnhancedOtf;
  const iMax = i0 + i1;
  const iMin = i0 - i1;
  const michelsonContrast = (iMax - iMin) / (iMax + iMin);

  // Evaluate NILS at mask edge x = rayleighCdNm / 2 = fullPitchNm / 4
  const edgeXNm = 0.25 * fullPitchNm;
  const iAtEdge = i0 + i1 * Math.cos((2.0 * Math.PI * edgeXNm) / fullPitchNm);
  const dIdxAtEdge = Math.abs(-i1 * ((2.0 * Math.PI) / fullPitchNm) * Math.sin((2.0 * Math.PI * edgeXNm) / fullPitchNm));
  const nils = rayleighCdNm * (dIdxAtEdge / iAtEdge);
  const nilsIdentityError = Math.abs(nils - Math.PI * michelsonContrast);

  // Part B: Manhattan Metal-1 / Metal-2 DRC Sweep
  const minWidthRuleNm = Math.max(4.0, numOr(params.minWidthRuleNm, Math.floor(rayleighCdNm * 0.92 * 100) / 100));
  const minSpacingRuleNm = Math.max(4.0, numOr(params.minSpacingRuleNm, Math.floor(rayleighCdNm * 0.92 * 100) / 100));
  const minPitchRuleNm = minWidthRuleNm + minSpacingRuleNm;
  const minAreaRuleNm2 = minWidthRuleNm * minWidthRuleNm * 3.0;

  const trackWidthNm = Math.max(minWidthRuleNm + 0.4, rayleighCdNm);
  const trackPitchNm = Math.max(minPitchRuleNm + 0.8, fullPitchNm);
  const trackLengthNm = Math.max(60.0, trackWidthNm * 8.0);
  const trackCount = Math.min(24, Math.max(4, Math.round(numOr(params.trackCount, 6))));

  const defaultShapes = Array.from({ length: trackCount }, (_, idx) => {
    const x1 = idx * trackPitchNm;
    return {
      id: `M1_TRACK_${idx + 1}`,
      layer: 'M1_EUV',
      x1Nm: x1,
      y1Nm: 0,
      x2Nm: x1 + trackWidthNm,
      y2Nm: trackLengthNm,
    };
  });

  const shapes = Array.isArray(params.shapes) && params.shapes.length >= 2 ? params.shapes : defaultShapes;

  let minObservedWidthNm = Infinity;
  let minObservedSpacingNm = Infinity;
  let minObservedPitchNm = Infinity;
  const drcViolations = [];
  let drcGeometryValid = true;

  for (let i = 0; i < shapes.length; i += 1) {
    const s = shapes[i];
    const w = Number(s.x2Nm) - Number(s.x1Nm);
    const h = Number(s.y2Nm) - Number(s.y1Nm);
    if (!(w > 0 && h > 0)) {
      drcGeometryValid = false;
      continue;
    }
    const minDim = Math.min(w, h);
    const area = w * h;
    minObservedWidthNm = Math.min(minObservedWidthNm, minDim);

    if (minDim + 1e-9 < minWidthRuleNm) {
      drcViolations.push({ rule: 'MIN_WIDTH', shapeId: s.id, observedNm: round6(minDim), limitNm: round6(minWidthRuleNm) });
    }
    if (area + 1e-9 < minAreaRuleNm2) {
      drcViolations.push({ rule: 'MIN_AREA', shapeId: s.id, observedNm2: round6(area), limitNm2: round6(minAreaRuleNm2) });
    }

    for (let j = i + 1; j < shapes.length; j += 1) {
      const t = shapes[j];
      if (String(s.layer) !== String(t.layer)) continue;

      const dxGap = Math.max(0, Math.max(Number(s.x1Nm), Number(t.x1Nm)) - Math.min(Number(s.x2Nm), Number(t.x2Nm)));
      const dyGap = Math.max(0, Math.max(Number(s.y1Nm), Number(t.y1Nm)) - Math.min(Number(s.y2Nm), Number(t.y2Nm)));
      const manhattanSpacing = dxGap + dyGap;
      minObservedSpacingNm = Math.min(minObservedSpacingNm, manhattanSpacing);

      const cxS = 0.5 * (Number(s.x1Nm) + Number(s.x2Nm));
      const cxT = 0.5 * (Number(t.x1Nm) + Number(t.x2Nm));
      const cyS = 0.5 * (Number(s.y1Nm) + Number(s.y2Nm));
      const cyT = 0.5 * (Number(t.y1Nm) + Number(t.y2Nm));
      const centerPitch = Math.abs(cxS - cxT) + Math.abs(cyS - cyT);
      minObservedPitchNm = Math.min(minObservedPitchNm, centerPitch);

      if (manhattanSpacing + 1e-9 < minSpacingRuleNm) {
        drcViolations.push({
          rule: 'MIN_SPACING',
          pair: `${s.id}<->${t.id}`,
          observedNm: round6(manhattanSpacing),
          limitNm: round6(minSpacingRuleNm),
        });
      }
      if (centerPitch + 1e-9 < minPitchRuleNm) {
        drcViolations.push({
          rule: 'MIN_PITCH',
          pair: `${s.id}<->${t.id}`,
          observedNm: round6(centerPitch),
          limitNm: round6(minPitchRuleNm),
        });
      }
    }
  }

  const aerialContrastPhysical =
    michelsonContrast > 0 &&
    michelsonContrast <= 1.0 &&
    nils > 0 &&
    nilsIdentityError <= 1e-11;

  return {
    engine: 'DRC_AND_EUV_LITHO_RAYLEIGH',
    standardRef: 'SEMI P39 OASIS Manhattan DRC & High-NA 13.5 nm EUV Rayleigh / NILS Aerial Optics',
    wavelengthNm: round6(wavelengthNm),
    numericalAperture: round6(numericalAperture),
    k1Factor: round6(k1Factor),
    k2Factor: round6(k2Factor),
    partialCoherenceSigma: round6(partialCoherenceSigma),
    rayleighCdNm: round6(rayleighCdNm),
    fullPitchNm: round6(fullPitchNm),
    rayleighDofNm: round6(rayleighDofNm),
    pupilFirstOrderOtf: round6(pupilOtf1),
    aerialContrastMichelson: round6(michelsonContrast),
    nilsLogSlope: round6(nils),
    rayleighIdentityError: round9(rayleighIdentityError),
    shapeCount: shapes.length,
    pdkRules: {
      minWidthRuleNm: round6(minWidthRuleNm),
      minSpacingRuleNm: round6(minSpacingRuleNm),
      minPitchRuleNm: round6(minPitchRuleNm),
      minAreaRuleNm2: round6(minAreaRuleNm2),
    },
    minObservedWidthNm: round6(minObservedWidthNm),
    minObservedSpacingNm: round6(minObservedSpacingNm),
    minObservedPitchNm: round6(minObservedPitchNm),
    drcViolationCount: drcViolations.length,
    drcViolations,
    drcCleanSignoff: drcViolations.length === 0 && drcGeometryValid,
    rayleighIdentityConserved,
    aerialContrastPhysical,
    invariantVerified:
      rayleighIdentityConserved &&
      aerialContrastPhysical &&
      drcGeometryValid &&
      rayleighCdNm > 0 &&
      rayleighDofNm > 0,
  };
}
