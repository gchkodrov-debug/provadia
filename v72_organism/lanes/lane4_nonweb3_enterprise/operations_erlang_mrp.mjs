// A PROVADIA Production.
// Lane 4 Enterprise Solver 2 — Numerically Stable Erlang-C Contact-Center SLA Queueing
// & EOQ + Multi-Level BOM Topological MRP Gross-to-Net Explosion Engine

/**
 * Acklam's rational approximation to the inverse standard normal CDF Phi^{-1}(p),
 * accurate to ~1.15e-9 across (0, 1). Used to derive exact safety-stock Z-scores from service levels.
 */
export function inverseStandardNormalCdf(p) {
  if (!(p > 0 && p < 1)) {
    throw new RangeError(`Probability p must satisfy 0 < p < 1 (got ${p})`);
  }
  const a = [
    -3.969683028665376e+01,
     2.209460984245205e+02,
    -2.759285104469687e+02,
     1.383577518672690e+02,
    -3.066479806614716e+01,
     2.506628277459239e+00,
  ];
  const b = [
    -5.447609879822406e+01,
     1.615858368580409e+02,
    -1.556989798598866e+02,
     6.680131188771972e+01,
    -1.328068155288572e+01,
  ];
  const c = [
    -7.784894002430293e-03,
    -3.223964580411365e-01,
    -2.400758277161838e+00,
    -2.549732539343734e+00,
     4.374664141464968e+00,
     2.938163982698783e+00,
  ];
  const d = [
     7.784695709041462e-03,
     3.224671290700398e-01,
     2.445134137142996e+00,
     3.754408661907416e+00,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (p < pLow) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
           ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p <= pHigh) {
    const q = p - 0.5;
    const r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
           (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
          ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
}

/**
 * Exact Numerically Stable Erlang-C Contact-Center Queueing Solver (M/M/c).
 *
 * Uses the exact Erlang-B iterative recursion:
 *   B(0, A) = 1
 *   B(k, A) = (A * B(k - 1, A)) / (k + A * B(k - 1, A))   for k = 1..c
 * followed by the exact algebraic Erlang-C identity:
 *   P_W = C(c, A) = B(c, A) / (1 - rho * (1 - B(c, A)))
 *
 * Every intermediate term is bounded in (0, 1], preventing factorial c! or power A^c overflow
 * even for contact centers with c = 50,000+ concurrent agents.
 *
 * Time units: lambda (arrivals per unit time), mu (service completions per agent per unit time),
 * and targetWait (target answer threshold in the SAME time unit) must share consistent units.
 */
export function solveErlangC({
  lambda,
  mu,
  agents,
  targetWait = 20 / 3600,
}) {
  const arrivalRate = Number(lambda);
  const serviceRate = Number(mu);
  const c = Number(agents);
  const tTarget = Number(targetWait);

  if (!(arrivalRate > 0) || !Number.isFinite(arrivalRate)) {
    throw new RangeError(`lambda must be finite and > 0 (got ${lambda})`);
  }
  if (!(serviceRate > 0) || !Number.isFinite(serviceRate)) {
    throw new RangeError(`mu must be finite and > 0 (got ${mu})`);
  }
  if (!Number.isInteger(c) || c < 1) {
    throw new RangeError(`agents (c) must be an integer >= 1 (got ${agents})`);
  }
  if (!(tTarget >= 0) || !Number.isFinite(tTarget)) {
    throw new RangeError(`targetWait must be finite and >= 0 (got ${targetWait})`);
  }

  const trafficIntensityA = arrivalRate / serviceRate;
  const occupancyRho = trafficIntensityA / c;

  if (c * serviceRate <= arrivalRate || occupancyRho >= 1) {
    throw new RangeError(
      `Unstable M/M/c queue: c * mu (${c * serviceRate}) must strictly exceed lambda (${arrivalRate})`,
    );
  }

  // Iterative Erlang-B recursion: 0 < B <= 1 at all k = 0..c
  let erlangB = 1.0;
  for (let k = 1; k <= c; k += 1) {
    const prod = trafficIntensityA * erlangB;
    erlangB = prod / (k + prod);
  }

  const probWaiting = erlangB / (1.0 - occupancyRho * (1.0 - erlangB));
  const excessServiceCapacity = c * serviceRate - arrivalRate;
  const asa = probWaiting / excessServiceCapacity;
  const expectedWaitGivenDelayed = 1.0 / excessServiceCapacity;
  const expectedQueueLengthLq = (probWaiting * occupancyRho) / (1.0 - occupancyRho);
  const expectedSystemTimeW = asa + 1.0 / serviceRate;
  const expectedSystemCustomersL = arrivalRate * expectedSystemTimeW;
  const slaFraction = 1.0 - probWaiting * Math.exp(-excessServiceCapacity * tTarget);
  const immediateAnswerFraction = 1.0 - probWaiting;

  return {
    lambda: arrivalRate,
    mu: serviceRate,
    agents: c,
    targetWait: tTarget,
    trafficIntensityErlangs: trafficIntensityA,
    occupancyRho,
    erlangBBlockingProb: erlangB,
    probabilityOfWaitingPw: probWaiting,
    immediateAnswerProb: immediateAnswerFraction,
    asa,
    expectedWaitGivenDelayed,
    expectedQueueLengthLq,
    expectedSystemTimeW,
    expectedSystemCustomersL,
    slaFraction,
  };
}

/**
 * Finds the exact minimum integer agent count c* > lambda / mu required to meet targetSla
 * (and optional maxOccupancy / maxAsa constraints) via exponential bracketing + binary search.
 */
export function findMinAgentsForSla({
  lambda,
  mu,
  targetWait = 20 / 3600,
  targetSla = 0.80,
  maxOccupancy = 1.0,
  maxAsa = Infinity,
  maxAgentsCap = 100_000,
}) {
  const arrivalRate = Number(lambda);
  const serviceRate = Number(mu);
  const slaGoal = Number(targetSla);

  if (!(slaGoal > 0 && slaGoal < 1)) {
    throw new RangeError(`targetSla must satisfy 0 < targetSla < 1 (got ${targetSla})`);
  }
  if (!(maxOccupancy > 0 && maxOccupancy <= 1)) {
    throw new RangeError(`maxOccupancy must satisfy 0 < maxOccupancy <= 1 (got ${maxOccupancy})`);
  }

  const trafficA = arrivalRate / serviceRate;
  const minStableAgents = Math.max(
    Math.floor(trafficA) + 1,
    maxOccupancy < 1 ? Math.ceil(trafficA / maxOccupancy) : 1,
  );

  const meetsTargets = (c) => {
    const metrics = solveErlangC({ lambda: arrivalRate, mu: serviceRate, agents: c, targetWait });
    const ok =
      metrics.slaFraction >= slaGoal &&
      metrics.occupancyRho <= maxOccupancy &&
      metrics.asa <= maxAsa;
    return { ok, metrics };
  };

  const lowEval = meetsTargets(minStableAgents);
  if (lowEval.ok) {
    return {
      optimalAgents: minStableAgents,
      minStableAgents,
      targetSla: slaGoal,
      optimalMetrics: lowEval.metrics,
      oneAgentFewerMetrics: null,
    };
  }

  // Exponential bracketing
  let lo = minStableAgents;
  let hi = minStableAgents + 1;
  let hiEval = meetsTargets(hi);
  while (!hiEval.ok) {
    lo = hi;
    const step = Math.max(1, hi - minStableAgents);
    hi = Math.min(maxAgentsCap, hi + step * 2);
    if (hi >= maxAgentsCap) {
      hiEval = meetsTargets(hi);
      if (!hiEval.ok) {
        throw new RangeError(`Target SLA ${slaGoal} unreachable within maxAgentsCap=${maxAgentsCap}`);
      }
      break;
    }
    hiEval = meetsTargets(hi);
  }

  // Exact binary search in (lo, hi] where lo fails and hi passes
  let bestMetrics = hiEval.metrics;
  while (lo + 1 < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const midEval = meetsTargets(mid);
    if (midEval.ok) {
      hi = mid;
      bestMetrics = midEval.metrics;
    } else {
      lo = mid;
    }
  }

  const belowMetrics = hi > minStableAgents
    ? solveErlangC({ lambda: arrivalRate, mu: serviceRate, agents: hi - 1, targetWait })
    : null;

  return {
    optimalAgents: hi,
    minStableAgents,
    targetSla: slaGoal,
    optimalMetrics: bestMetrics,
    oneAgentFewerMetrics: belowMetrics,
  };
}

/**
 * Economic Order Quantity (EOQ) with Safety Stock & Reorder Point (ROP) Solver.
 */
export function solveEoqInventory({
  annualDemand,
  orderingCost,
  holdingCostPerUnit,
  leadTimePeriods,
  periodsPerYear = 365,
  demandStdDevPerPeriod = 0,
  leadTimeStdDevPeriods = 0,
  serviceLevel = 0.95,
  zScore = null,
}) {
  const D = Number(annualDemand);
  const S = Number(orderingCost);
  const H = Number(holdingCostPerUnit);
  const L = Number(leadTimePeriods);
  const P = Number(periodsPerYear);
  const sigmaD = Number(demandStdDevPerPeriod);
  const sigmaL = Number(leadTimeStdDevPeriods);

  if (!(D > 0) || !(S > 0) || !(H > 0) || !(L >= 0) || !(P > 0) || sigmaD < 0 || sigmaL < 0) {
    throw new RangeError('Invalid EOQ inventory parameters');
  }

  const eoq = Math.sqrt((2.0 * D * S) / H);
  const meanDemandPerPeriod = D / P;
  const expectedLeadTimeDemand = meanDemandPerPeriod * L;

  const z = zScore !== null ? Number(zScore) : inverseStandardNormalCdf(Number(serviceLevel));
  const stdDevDuringLeadTime = Math.sqrt(
    L * sigmaD * sigmaD + meanDemandPerPeriod * meanDemandPerPeriod * sigmaL * sigmaL,
  );
  const safetyStock = Math.max(0, z * stdDevDuringLeadTime);
  const reorderPoint = expectedLeadTimeDemand + safetyStock;

  const ordersPerYear = D / eoq;
  const cycleTimePeriods = (eoq / D) * P;
  const annualOrderingCost = ordersPerYear * S;
  const annualCycleHoldingCost = (eoq / 2.0) * H;
  const annualSafetyHoldingCost = safetyStock * H;
  const totalAnnualRelevantCost = annualOrderingCost + annualCycleHoldingCost + annualSafetyHoldingCost;

  return {
    annualDemand: D,
    orderingCost: S,
    holdingCostPerUnit: H,
    eoq,
    zScore: z,
    stdDevDuringLeadTime,
    safetyStock,
    expectedLeadTimeDemand,
    reorderPoint,
    ordersPerYear,
    cycleTimePeriods,
    annualOrderingCost,
    annualCycleHoldingCost,
    annualSafetyHoldingCost,
    totalAnnualRelevantCost,
  };
}

/**
 * Multi-Level Bill-of-Materials (BOM) Topological MRP Gross-to-Net Explosion Engine.
 *
 * Uses Kahn's topological sort (APICS Low-Level Coding discipline) so shared components
 * across multiple BOM depths accumulate ALL parent order releases before netting on-hand
 * inventory, applying safety stock, lot sizing, scrap-factor inflation, and lead-time offsets.
 */
export function solveMrpBomExplosion({
  horizonPeriods = 8,
  items = [],
  bomEdges = [],
  masterProductionSchedule = {},
  integerUnits = true,
}) {
  const T = Number(horizonPeriods);
  if (!Number.isInteger(T) || T < 1) {
    throw new RangeError(`horizonPeriods must be an integer >= 1 (got ${horizonPeriods})`);
  }
  if (!Array.isArray(items) || items.length === 0) {
    throw new RangeError('items must be a non-empty array');
  }

  const itemMap = new Map();
  const inDegree = new Map();
  const childrenByParent = new Map();
  const levelCode = new Map();

  for (const raw of items) {
    const id = String(raw.id);
    if (itemMap.has(id)) {
      throw new Error(`Duplicate SKU id in MRP item master: ${id}`);
    }
    const scrapFactor = Number(raw.scrapFactor ?? 0);
    if (!(scrapFactor >= 0 && scrapFactor < 1)) {
      throw new RangeError(`Invalid scrapFactor ${scrapFactor} for SKU ${id} (must be in [0, 1))`);
    }
    const leadTimePeriods = Number(raw.leadTimePeriods ?? 1);
    if (!Number.isInteger(leadTimePeriods) || leadTimePeriods < 0) {
      throw new RangeError(`Invalid leadTimePeriods ${leadTimePeriods} for SKU ${id}`);
    }
    itemMap.set(id, {
      id,
      name: String(raw.name ?? id),
      onHand: Number(raw.onHand ?? 0),
      safetyStock: Number(raw.safetyStock ?? 0),
      leadTimePeriods,
      scrapFactor,
      lotSizing: String(raw.lotSizing ?? 'L4L'),
      lotSizeQty: Number(raw.lotSizeQty ?? 1),
      scheduledReceipts: raw.scheduledReceipts ?? {},
    });
    inDegree.set(id, 0);
    childrenByParent.set(id, []);
    levelCode.set(id, 0);
  }

  // Build BOM DAG (coalescing parallel parent -> child edges if present)
  const edgeAccumulator = new Map();
  for (const edge of bomEdges) {
    const parentId = String(edge.parentId);
    const childId = String(edge.childId);
    const qtyPerParent = Number(edge.qtyPerParent);
    if (!itemMap.has(parentId)) throw new Error(`Unknown BOM parent SKU: ${parentId}`);
    if (!itemMap.has(childId)) throw new Error(`Unknown BOM child SKU: ${childId}`);
    if (!(qtyPerParent > 0)) throw new RangeError(`qtyPerParent must be > 0 (${parentId} -> ${childId})`);
    if (parentId === childId) throw new Error(`CYCLIC_BOM_DETECTED: self-loop on ${parentId}`);

    const key = `${parentId}::${childId}`;
    edgeAccumulator.set(key, (edgeAccumulator.get(key) ?? 0) + qtyPerParent);
  }

  for (const [key, qtyPerParent] of edgeAccumulator.entries()) {
    const [parentId, childId] = key.split('::');
    childrenByParent.get(parentId).push({ childId, qtyPerParent });
    inDegree.set(childId, inDegree.get(childId) + 1);
  }

  // Kahn's algorithm topological ordering + Low-Level Code computation
  const queue = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const topologicalOrder = [];
  let head = 0;
  while (head < queue.length) {
    const u = queue[head];
    head += 1;
    topologicalOrder.push(u);
    const uLevel = levelCode.get(u);
    for (const { childId } of childrenByParent.get(u)) {
      if (uLevel + 1 > levelCode.get(childId)) {
        levelCode.set(childId, uLevel + 1);
      }
      const nextDeg = inDegree.get(childId) - 1;
      inDegree.set(childId, nextDeg);
      if (nextDeg === 0) {
        queue.push(childId);
      }
    }
  }

  if (topologicalOrder.length !== itemMap.size) {
    throw new Error('CYCLIC_BOM_DETECTED: Bill of Materials contains a dependency cycle');
  }

  // Initialize Gross Requirement arrays (periods 1..T indexed 0..T-1)
  const dependentGrossByItem = new Map();
  const pastDueGrossByItem = new Map();
  for (const id of itemMap.keys()) {
    dependentGrossByItem.set(id, new Array(T).fill(0));
    pastDueGrossByItem.set(id, 0);
  }

  const roundQty = (x) => (integerUnits ? Math.ceil(x - 1e-12) : x);
  const mrpPlans = {};

  for (const itemId of topologicalOrder) {
    const item = itemMap.get(itemId);
    const mpsSchedule = masterProductionSchedule[itemId] ?? {};
    const depGross = dependentGrossByItem.get(itemId);
    const pastDueInherited = pastDueGrossByItem.get(itemId);

    const grossRequirements = new Array(T).fill(0);
    const scheduledReceipts = new Array(T).fill(0);
    const projectedOnHand = new Array(T).fill(0);
    const netRequirements = new Array(T).fill(0);
    const plannedOrderReceipts = new Array(T).fill(0);
    const scrapInflatedOrderAmounts = new Array(T).fill(0);
    const plannedOrderReleases = new Array(T).fill(0);
    const expeditedPastDueReleases = [];

    for (let p = 1; p <= T; p += 1) {
      const indep = Number(mpsSchedule[p] ?? 0);
      grossRequirements[p - 1] = indep + depGross[p - 1] + (p === 1 ? pastDueInherited : 0);
      scheduledReceipts[p - 1] = Number(item.scheduledReceipts[p] ?? 0);
    }

    let runningOnHand = item.onHand;

    for (let tIdx = 0; tIdx < T; tIdx += 1) {
      const period = tIdx + 1;
      const availableBeforeOrder = runningOnHand + scheduledReceipts[tIdx];
      const gross = grossRequirements[tIdx];

      // Net requirement triggers if demand + safetyStock exceeds available inventory
      const rawShortfall = (gross > 0 || availableBeforeOrder < item.safetyStock)
        ? Math.max(0, gross + item.safetyStock - availableBeforeOrder)
        : 0;

      netRequirements[tIdx] = rawShortfall;

      let orderReceipt = 0;
      if (rawShortfall > 0) {
        if (item.lotSizing === 'MOQ') {
          orderReceipt = roundQty(Math.max(rawShortfall, item.lotSizeQty));
        } else if (item.lotSizing === 'FOQ' || item.lotSizing === 'EOQ') {
          const lot = Math.max(1e-9, item.lotSizeQty);
          orderReceipt = Math.ceil((rawShortfall - 1e-12) / lot) * lot;
          if (integerUnits) orderReceipt = Math.ceil(orderReceipt - 1e-12);
        } else {
          // Lot-for-Lot (L4L)
          orderReceipt = roundQty(rawShortfall);
        }
      }

      plannedOrderReceipts[tIdx] = orderReceipt;
      runningOnHand = availableBeforeOrder + orderReceipt - gross;
      projectedOnHand[tIdx] = runningOnHand;

      if (orderReceipt > 0) {
        // Inflate release quantity for manufacturing scrap so net good receipt === orderReceipt
        const grossReleaseQty = roundQty(orderReceipt / (1.0 - item.scrapFactor));
        scrapInflatedOrderAmounts[tIdx] = grossReleaseQty;

        const releasePeriod = period - item.leadTimePeriods;
        if (releasePeriod >= 1) {
          plannedOrderReleases[releasePeriod - 1] += grossReleaseQty;
          for (const { childId, qtyPerParent } of childrenByParent.get(itemId)) {
            dependentGrossByItem.get(childId)[releasePeriod - 1] += grossReleaseQty * qtyPerParent;
          }
        } else {
          expeditedPastDueReleases.push({
            duePeriod: period,
            offsetReleasePeriod: releasePeriod,
            releaseQty: grossReleaseQty,
          });
          for (const { childId, qtyPerParent } of childrenByParent.get(itemId)) {
            pastDueGrossByItem.set(
              childId,
              pastDueGrossByItem.get(childId) + grossReleaseQty * qtyPerParent,
            );
          }
        }
      }
    }

    mrpPlans[itemId] = {
      id: itemId,
      name: item.name,
      lowLevelCode: levelCode.get(itemId),
      initialOnHand: item.onHand,
      safetyStock: item.safetyStock,
      leadTimePeriods: item.leadTimePeriods,
      scrapFactor: item.scrapFactor,
      lotSizing: item.lotSizing,
      grossRequirements,
      scheduledReceipts,
      netRequirements,
      plannedOrderReceipts,
      scrapInflatedOrderAmounts,
      plannedOrderReleases,
      expeditedPastDueReleases,
      projectedOnHand,
      endingOnHand: runningOnHand,
      noNegativeProjectedInventory: projectedOnHand.every((q) => q >= -1e-9),
    };
  }

  const allInventoryNonNegative = Object.values(mrpPlans).every((p) => p.noNegativeProjectedInventory);

  return {
    ok: allInventoryNonNegative,
    horizonPeriods: T,
    topologicalOrder,
    itemCount: itemMap.size,
    allInventoryNonNegative,
    mrpPlans,
  };
}

/**
 * Unified Operations Research Entry Point (Erlang-C + EOQ + Multi-Level BOM MRP).
 */
export function runOperationsErlangMrpEngine(input = {}) {
  const erlang = findMinAgentsForSla({
    lambda: input.lambda ?? 240,
    mu: input.mu ?? 12,
    targetWait: input.targetWait ?? (20 / 3600),
    targetSla: input.targetSla ?? 0.80,
    maxOccupancy: input.maxOccupancy ?? 0.92,
  });

  const eoq = solveEoqInventory({
    annualDemand: input.annualDemand ?? 24_000,
    orderingCost: input.orderingCost ?? 180,
    holdingCostPerUnit: input.holdingCostPerUnit ?? 15,
    leadTimePeriods: input.leadTimePeriods ?? 7,
    periodsPerYear: 365,
    demandStdDevPerPeriod: input.demandStdDevPerPeriod ?? 14,
    leadTimeStdDevPeriods: input.leadTimeStdDevPeriods ?? 1.2,
    serviceLevel: input.serviceLevel ?? 0.975,
  });

  const mrp = solveMrpBomExplosion(
    input.mrp ?? {
      horizonPeriods: 6,
      items: [
        { id: 'FG-SERVER-RACK', onHand: 20, safetyStock: 10, leadTimePeriods: 1, scrapFactor: 0.0 },
        { id: 'SUB-BLADE-NODE', onHand: 50, safetyStock: 20, leadTimePeriods: 1, scrapFactor: 0.02 },
        { id: 'SUB-PSU-MODULE', onHand: 35, safetyStock: 15, leadTimePeriods: 1, scrapFactor: 0.0 },
        { id: 'RAW-MOSFET-STAGE', onHand: 300, safetyStock: 50, leadTimePeriods: 2, scrapFactor: 0.05 },
      ],
      bomEdges: [
        { parentId: 'FG-SERVER-RACK', childId: 'SUB-BLADE-NODE', qtyPerParent: 4 },
        { parentId: 'FG-SERVER-RACK', childId: 'SUB-PSU-MODULE', qtyPerParent: 2 },
        { parentId: 'SUB-BLADE-NODE', childId: 'RAW-MOSFET-STAGE', qtyPerParent: 6 },
        { parentId: 'SUB-PSU-MODULE', childId: 'RAW-MOSFET-STAGE', qtyPerParent: 4 },
      ],
      masterProductionSchedule: {
        'FG-SERVER-RACK': { 4: 45, 6: 60 },
      },
    },
  );

  const ok =
    erlang.optimalMetrics.slaFraction >= erlang.targetSla &&
    erlang.optimalMetrics.occupancyRho < 1 &&
    eoq.eoq > 0 &&
    eoq.reorderPoint >= eoq.expectedLeadTimeDemand &&
    mrp.ok;

  return {
    ok,
    engine: 'OPERATIONS_ERLANG_MRP',
    erlang,
    eoq,
    mrp,
  };
}
