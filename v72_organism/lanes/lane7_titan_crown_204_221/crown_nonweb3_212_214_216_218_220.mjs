// A PROVADIA Production.
// Lane 7 Crown-Jewel Non-Web3 Apex Domain Engines (#212, #214, #216, #218, #220)
// Pure Node.js 22 ES Module (node:crypto + BigInt + exact analytical physics/OR/actuarial solvers).

import crypto from 'node:crypto';

const UNIVERSAL_GAS_CONSTANT_R = 8.314462618; // J / (mol * K)

/**
 * Gaussian elimination with partial pivoting for dense linear system A * x = b.
 * Throws if matrix is singular within tolerance.
 */
function solveLinearSystem(matrixA, vectorB) {
  const n = vectorB.length;
  if (n === 0) return [];
  const aug = matrixA.map((row, i) => [...row, vectorB[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxAbs = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r++) {
      const candidate = Math.abs(aug[r][col]);
      if (candidate > maxAbs) {
        maxAbs = candidate;
        pivotRow = r;
      }
    }
    if (maxAbs < 1e-14) {
      throw new Error(`SINGULAR_SUSCEPTANCE_MATRIX at pivot ${col}`);
    }
    if (pivotRow !== col) {
      const tmp = aug[col];
      aug[col] = aug[pivotRow];
      aug[pivotRow] = tmp;
    }

    const pivotVal = aug[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = aug[r][col] / pivotVal;
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) {
        aug[r][c] -= factor * aug[col][c];
      }
    }
  }

  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = aug[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= aug[i][j] * x[j];
    }
    x[i] = sum / aug[i][i];
  }
  return x;
}

/**
 * ============================================================================
 * SUITE #212 (SUITE-NWA1-100): Clean-Energy Grid, HVDC & Gigawatt AI Microgrid OS
 * - Linearized Nodal Susceptance [B]*theta = P Power-Flow with iterative AC resistive loss distribution
 * - Point-to-point / multi-terminal HVDC converter + DC resistive loss model
 * - Battery Energy Storage System (BESS) SoC-constrained microgrid dispatch
 * - Verifies Kirchhoff nodal & global active power balance |sum(P_gen) - sum(P_load) - P_loss| < 1e-9
 * ============================================================================
 */
export function solveSuite212CleanEnergyGrid(payload = {}) {
  const baseMva = Number(payload.baseMva ?? 100);
  const dtHours = Number(payload.dtHours ?? 1.0);
  const slackBus = Number(payload.slackBus ?? 0);

  const buses = payload.buses ?? [
    { id: 0, name: 'NUCLEAR_SLACK_GW', genMw: 0, loadMw: 180 },
    { id: 1, name: 'OFFSHORE_WIND_NORTH', genMw: 640, loadMw: 90 },
    { id: 2, name: 'SOLAR_HVDC_SEND', genMw: 520, loadMw: 110 },
    { id: 3, name: 'AI_HYPERSCALE_CLUSTER_A', genMw: 80, loadMw: 760 },
    { id: 4, name: 'AI_MICROGRID_CLUSTER_B', genMw: 140, loadMw: 490 },
  ];

  const acBranches = payload.acBranches ?? [
    { from: 0, to: 1, reactancePu: 0.04, resistancePu: 0.0025, capacityMw: 900 },
    { from: 0, to: 3, reactancePu: 0.03, resistancePu: 0.0018, capacityMw: 1100 },
    { from: 1, to: 2, reactancePu: 0.05, resistancePu: 0.0030, capacityMw: 800 },
    { from: 1, to: 3, reactancePu: 0.045, resistancePu: 0.0022, capacityMw: 850 },
    { from: 2, to: 4, reactancePu: 0.055, resistancePu: 0.0032, capacityMw: 750 },
    { from: 3, to: 4, reactancePu: 0.035, resistancePu: 0.0020, capacityMw: 950 },
  ];

  const hvdcLinks = payload.hvdcLinks ?? [
    {
      linkId: 'HVDC-CORRIDOR-1',
      fromBus: 2,
      toBus: 3,
      scheduledSendMw: 260,
      converterLossFixedMw: 1.4,
      converterLossPropRate: 0.011, // ~1.1% VSC-HVDC dual-station switching/conduction loss
      dcLineResistanceOhm: 2.8,
      dcVoltageKv: 525,
    },
  ];

  const batteries = payload.batteries ?? [
    {
      bessId: 'BESS-GIGAWATT-A',
      bus: 3,
      capacityMwh: 800,
      socInitial: 0.68,
      minSoc: 0.15,
      maxSoc: 0.95,
      maxChargeMw: 200,
      maxDischargeMw: 220,
      etaCharge: 0.95,
      etaDischarge: 0.95,
      requestedPowerMw: 150, // positive = discharge to grid, negative = charge from grid
    },
    {
      bessId: 'BESS-MICROGRID-B',
      bus: 4,
      capacityMwh: 400,
      socInitial: 0.35,
      minSoc: 0.10,
      maxSoc: 0.95,
      maxChargeMw: 120,
      maxDischargeMw: 120,
      etaCharge: 0.94,
      etaDischarge: 0.94,
      requestedPowerMw: -45, // charging surplus
    },
  ];

  const nBuses = buses.length;
  if (slackBus < 0 || slackBus >= nBuses) {
    throw new RangeError('Invalid slackBus index');
  }

  // 1. Dispatch BESS units subject to power ratings & SoC energy limits
  const bessInjectionsByBus = new Array(nBuses).fill(0);
  let totalBessDischargeMw = 0;
  let totalBessChargeMw = 0;
  let totalBessInternalLossMwh = 0;

  const bessResults = batteries.map((b) => {
    const energyInitMwh = b.socInitial * b.capacityMwh;
    const minEnergyMwh = b.minSoc * b.capacityMwh;
    const maxEnergyMwh = b.maxSoc * b.capacityMwh;
    let dispatchedMw = 0;
    let energyNextMwh = energyInitMwh;
    let internalLossMwh = 0;

    if (b.requestedPowerMw >= 0) {
      const maxByRating = Math.min(b.requestedPowerMw, b.maxDischargeMw);
      const maxDeliverableEnergyMwh = Math.max(0, (energyInitMwh - minEnergyMwh) * b.etaDischarge);
      dispatchedMw = Math.min(maxByRating, maxDeliverableEnergyMwh / dtHours);
      const reservoirDrawMwh = (dispatchedMw * dtHours) / b.etaDischarge;
      energyNextMwh = energyInitMwh - reservoirDrawMwh;
      internalLossMwh = reservoirDrawMwh - dispatchedMw * dtHours;
      totalBessDischargeMw += dispatchedMw;
    } else {
      const reqChargeMw = Math.min(Math.abs(b.requestedPowerMw), b.maxChargeMw);
      const maxStorableGridEnergyMwh = Math.max(0, (maxEnergyMwh - energyInitMwh) / b.etaCharge);
      const actualChargeMw = Math.min(reqChargeMw, maxStorableGridEnergyMwh / dtHours);
      dispatchedMw = -actualChargeMw;
      const storedMwh = actualChargeMw * dtHours * b.etaCharge;
      energyNextMwh = energyInitMwh + storedMwh;
      internalLossMwh = actualChargeMw * dtHours - storedMwh;
      totalBessChargeMw += actualChargeMw;
    }

    bessInjectionsByBus[b.bus] += dispatchedMw;
    totalBessInternalLossMwh += internalLossMwh;

    return {
      bessId: b.bessId,
      bus: b.bus,
      dispatchedMw,
      socInitial: b.socInitial,
      socNext: energyNextMwh / b.capacityMwh,
      internalLossMwh,
    };
  });

  // 2. Solve HVDC Converter + DC Line Losses & Nodal Injections
  const hvdcInjectionsByBus = new Array(nBuses).fill(0);
  let totalHvdcLossMw = 0;
  const hvdcResults = hvdcLinks.map((link) => {
    const pSend = Number(link.scheduledSendMw);
    const absSend = Math.abs(pSend);
    // Current I_kA = P_MW / V_kV; I^2 * R loss in MW: R_ohm * (P_MW / V_kV)^2
    const currentKa = absSend / Number(link.dcVoltageKv);
    const copperLossMw = Number(link.dcLineResistanceOhm) * currentKa * currentKa;
    const converterLossMw =
      absSend > 0 ? Number(link.converterLossFixedMw) + Number(link.converterLossPropRate) * absSend : 0;
    const linkLossMw = converterLossMw + copperLossMw;

    if (pSend >= 0) {
      const pRecv = Math.max(0, pSend - linkLossMw);
      const actualLoss = pSend - pRecv;
      hvdcInjectionsByBus[link.fromBus] -= pSend;
      hvdcInjectionsByBus[link.toBus] += pRecv;
      totalHvdcLossMw += actualLoss;
      return { linkId: link.linkId, fromBus: link.fromBus, toBus: link.toBus, sendMw: pSend, recvMw: pRecv, lossMw: actualLoss };
    } else {
      const pRevSend = absSend;
      const pRecv = Math.max(0, pRevSend - linkLossMw);
      const actualLoss = pRevSend - pRecv;
      hvdcInjectionsByBus[link.toBus] -= pRevSend;
      hvdcInjectionsByBus[link.fromBus] += pRecv;
      totalHvdcLossMw += actualLoss;
      return { linkId: link.linkId, fromBus: link.toBus, toBus: link.fromBus, sendMw: pRevSend, recvMw: pRecv, lossMw: actualLoss };
    }
  });

  // 3. Build Full Nodal Susceptance Matrix B (in MW/rad: b_ij = baseMva / x_pu)
  const B = Array.from({ length: nBuses }, () => new Array(nBuses).fill(0));
  for (const br of acBranches) {
    if (br.reactancePu <= 0) throw new RangeError('Branch reactancePu must be positive');
    const bMw = baseMva / br.reactancePu;
    B[br.from][br.from] += bMw;
    B[br.to][br.to] += bMw;
    B[br.from][br.to] -= bMw;
    B[br.to][br.from] -= bMw;
  }

  const nonSlackIndices = [];
  for (let i = 0; i < nBuses; i++) {
    if (i !== slackBus) nonSlackIndices.push(i);
  }
  const Bred = nonSlackIndices.map((r) => nonSlackIndices.map((c) => B[r][c]));

  // 4. Iterative Loss-Compensated DC Power Flow [B]*theta = P_net
  let branchAcLosses = new Array(acBranches.length).fill(0);
  let theta = new Array(nBuses).fill(0);
  let slackGenMw = 0;

  for (let iter = 0; iter < 12; iter++) {
    const nodalHalfAcLoss = new Array(nBuses).fill(0);
    for (let e = 0; e < acBranches.length; e++) {
      nodalHalfAcLoss[acBranches[e].from] += 0.5 * branchAcLosses[e];
      nodalHalfAcLoss[acBranches[e].to] += 0.5 * branchAcLosses[e];
    }

    const pRed = nonSlackIndices.map((i) => {
      const bus = buses[i];
      return (
        Number(bus.genMw) -
        Number(bus.loadMw) +
        bessInjectionsByBus[i] +
        hvdcInjectionsByBus[i] -
        nodalHalfAcLoss[i]
      );
    });

    const thetaRed = solveLinearSystem(Bred, pRed);
    theta = new Array(nBuses).fill(0);
    nonSlackIndices.forEach((busIdx, k) => {
      theta[busIdx] = thetaRed[k];
    });

    // Recompute AC branch flows and quadratic resistive losses
    let maxLossDelta = 0;
    const nextLosses = acBranches.map((br, idx) => {
      const bMw = baseMva / br.reactancePu;
      const flowMw = bMw * (theta[br.from] - theta[br.to]);
      const lossMw = br.resistancePu * ((flowMw * flowMw) / baseMva);
      maxLossDelta = Math.max(maxLossDelta, Math.abs(lossMw - branchAcLosses[idx]));
      return lossMw;
    });
    branchAcLosses = nextLosses;

    // Slack nodal injection P_net[slack] = sum_j B[slack][j] * theta[j]
    let pNetSlack = 0;
    for (let j = 0; j < nBuses; j++) {
      pNetSlack += B[slackBus][j] * theta[j];
    }
    const finalHalfLossSlack = acBranches.reduce((acc, br, idx) => {
      if (br.from === slackBus || br.to === slackBus) return acc + 0.5 * branchAcLosses[idx];
      return acc;
    }, 0);

    slackGenMw =
      pNetSlack +
      Number(buses[slackBus].loadMw) -
      bessInjectionsByBus[slackBus] -
      hvdcInjectionsByBus[slackBus] +
      finalHalfLossSlack;

    if (maxLossDelta < 1e-13) break;
  }

  // 5. Finalize Branch Flows, Nodal Residuals, and Global Kirchhoff Power Balance
  const nodalHalfAcLossFinal = new Array(nBuses).fill(0);
  const acFlowResults = acBranches.map((br, idx) => {
    const bMw = baseMva / br.reactancePu;
    const flowMw = bMw * (theta[br.from] - theta[br.to]);
    const lossMw = branchAcLosses[idx];
    nodalHalfAcLossFinal[br.from] += 0.5 * lossMw;
    nodalHalfAcLossFinal[br.to] += 0.5 * lossMw;
    return {
      from: br.from,
      to: br.to,
      flowMw,
      lossMw,
      loadingRatio: Math.abs(flowMw) / br.capacityMw,
      withinThermalLimit: Math.abs(flowMw) <= br.capacityMw,
    };
  });

  const totalAcLossMw = branchAcLosses.reduce((acc, v) => acc + v, 0);
  const totalLossMw = totalAcLossMw + totalHvdcLossMw;

  const nonSlackGenMw = nonSlackIndices.reduce((acc, i) => acc + Number(buses[i].genMw), 0);
  const totalGenMw = nonSlackGenMw + slackGenMw + totalBessDischargeMw;
  const totalBusLoadMw = buses.reduce((acc, b) => acc + Number(b.loadMw), 0);
  const totalLoadMw = totalBusLoadMw + totalBessChargeMw;

  const kirchhoffGlobalImbalanceMw = Math.abs(totalGenMw - totalLoadMw - totalLossMw);

  // Verify [B]*theta == P_net at every node
  let maxNodalResidualMw = 0;
  for (let i = 0; i < nBuses; i++) {
    let bThetaI = 0;
    for (let j = 0; j < nBuses; j++) bThetaI += B[i][j] * theta[j];
    const genI = i === slackBus ? slackGenMw : Number(buses[i].genMw);
    const pNetI =
      genI -
      Number(buses[i].loadMw) +
      bessInjectionsByBus[i] +
      hvdcInjectionsByBus[i] -
      nodalHalfAcLossFinal[i];
    maxNodalResidualMw = Math.max(maxNodalResidualMw, Math.abs(bThetaI - pNetI));
  }

  const kirchhoffBalanced = kirchhoffGlobalImbalanceMw < 1e-9 && maxNodalResidualMw < 1e-9;

  // Exact BigInt micro-watt energy settlement mirror
  const totalGenKwBig = BigInt(Math.round(totalGenMw * 1000));
  const totalLoadKwBig = BigInt(Math.round(totalLoadMw * 1000));
  const totalLossKwBig = totalGenKwBig - totalLoadKwBig;

  return {
    ok: kirchhoffBalanced,
    softwareId: 212,
    suiteCode: 'SUITE-NWA1-100',
    thetaRadians: theta,
    slackBus,
    slackGenMw,
    totalGenMw,
    totalLoadMw,
    totalLossMw,
    totalAcLossMw,
    totalHvdcLossMw,
    totalBessDischargeMw,
    totalBessChargeMw,
    totalBessInternalLossMwh,
    kirchhoffGlobalImbalanceMw,
    maxNodalResidualMw,
    kirchhoffBalanced,
    acBranches: acFlowResults,
    hvdcLinks: hvdcResults,
    bessDispatch: bessResults,
    settlementBigIntKw: {
      genKw: totalGenKwBig.toString(),
      loadKw: totalLoadKwBig.toString(),
      lossKw: totalLossKwBig.toString(),
    },
  };
}

/**
 * ============================================================================
 * SUITE #214 (SUITE-NWA2-100): Omnichannel Supply-Chain, Cold-Chain FEFO & Robotics OS
 * - Arrhenius temperature-history remaining-shelf-life (RSL) FEFO lot allocator
 * - Clarke-Wright Parallel Savings Algorithm for Capacitated Vehicle Routing Problem (CVRP)
 *   verifying vehicle capacity limits & strict distance savings > 0.
 * ============================================================================
 */
export function solveSuite214ColdChainCvrp(payload = {}) {
  const activationEnergyJPerMol = Number(payload.activationEnergyJPerMol ?? 78_000);
  const refTempCelsius = Number(payload.refTempCelsius ?? 4.0);
  const minRequiredRslHours = Number(payload.minRequiredRslHours ?? 24.0);
  const demandUnits = Number(payload.demandUnits ?? 420);
  const refTempKelvin = refTempCelsius + 273.15;

  const lots = payload.lots ?? [
    {
      lotId: 'LOT-BIO-101',
      units: 180,
      nominalShelfLifeHours: 240,
      tempHistory: [
        { tempCelsius: 4.0, durationHours: 48 },
        { tempCelsius: 9.5, durationHours: 18 }, // thermal excursion accelerates aging!
        { tempCelsius: 4.2, durationHours: 24 },
      ],
    },
    {
      lotId: 'LOT-BIO-102',
      units: 220,
      nominalShelfLifeHours: 240,
      tempHistory: [
        { tempCelsius: 3.8, durationHours: 60 },
        { tempCelsius: 4.1, durationHours: 30 },
      ],
    },
    {
      lotId: 'LOT-BIO-103',
      units: 160,
      nominalShelfLifeHours: 240,
      tempHistory: [
        { tempCelsius: 14.0, durationHours: 42 }, // severe excursion -> lowest RSL
        { tempCelsius: 4.5, durationHours: 20 },
      ],
    },
    {
      lotId: 'LOT-BIO-EXPIRED',
      units: 95,
      nominalShelfLifeHours: 120,
      tempHistory: [{ tempCelsius: 18.0, durationHours: 36 }],
    },
  ];

  // 1. Compute Arrhenius equivalent aging & Remaining Shelf Life (RSL) at T_ref
  const evaluatedLots = lots.map((lot) => {
    let equivalentElapsedHours = 0;
    for (const seg of lot.tempHistory) {
      const segKelvin = Number(seg.tempCelsius) + 273.15;
      const accelFactor = Math.exp(
        (activationEnergyJPerMol / UNIVERSAL_GAS_CONSTANT_R) * (1 / refTempKelvin - 1 / segKelvin)
      );
      equivalentElapsedHours += Number(seg.durationHours) * accelFactor;
    }
    const rslHours = Math.max(0, Number(lot.nominalShelfLifeHours) - equivalentElapsedHours);
    const eligible = rslHours >= minRequiredRslHours && Number(lot.units) > 0;
    return {
      lotId: lot.lotId,
      availableUnits: Number(lot.units),
      nominalShelfLifeHours: Number(lot.nominalShelfLifeHours),
      equivalentElapsedHours,
      rslHours,
      eligible,
    };
  });

  // Sort eligible lots in strict FEFO order (ascending RSL, deterministic tie-break by lotId)
  const eligibleLots = evaluatedLots
    .filter((l) => l.eligible)
    .sort((a, b) => (a.rslHours !== b.rslHours ? a.rslHours - b.rslHours : a.lotId.localeCompare(b.lotId)));
  const quarantinedLots = evaluatedLots.filter((l) => !l.eligible).map((l) => l.lotId);

  let remainingDemand = demandUnits;
  const fefoAllocations = [];
  for (const lot of eligibleLots) {
    if (remainingDemand <= 0) break;
    const picked = Math.min(lot.availableUnits, remainingDemand);
    if (picked > 0) {
      fefoAllocations.push({
        lotId: lot.lotId,
        allocatedUnits: picked,
        rslHours: lot.rslHours,
      });
      remainingDemand -= picked;
    }
  }

  let fefoOrderVerified = true;
  for (let i = 1; i < fefoAllocations.length; i++) {
    if (fefoAllocations[i].rslHours + 1e-12 < fefoAllocations[i - 1].rslHours) {
      fefoOrderVerified = false;
    }
  }

  // 2. Clarke-Wright Parallel Savings Algorithm for Capacitated Vehicle Routing (CVRP)
  const depot = payload.depot ?? { id: 0, x: 0, y: 0 };
  const vehicleCapacity = Number(payload.vehicleCapacity ?? 250);
  const customers = payload.customers ?? [
    { id: 1, x: 12, y: 16, demand: 70 },
    { id: 2, x: 15, y: 19, demand: 65 },
    { id: 3, x: 8, y: 22, demand: 80 },
    { id: 4, x: -14, y: 10, demand: 90 },
    { id: 5, x: -18, y: 13, demand: 85 },
    { id: 6, x: -11, y: -15, demand: 75 },
    { id: 7, x: -15, y: -18, demand: 95 },
  ];

  const allNodes = new Map([[0, depot]]);
  for (const c of customers) {
    if (c.demand <= 0 || c.demand > vehicleCapacity) {
      throw new RangeError(`Customer ${c.id} demand ${c.demand} exceeds vehicleCapacity ${vehicleCapacity}`);
    }
    allNodes.set(c.id, c);
  }

  const dist = (idA, idB) => {
    const a = allNodes.get(idA);
    const b = allNodes.get(idB);
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  let naiveTotalDistance = 0;
  const routes = new Map(); // routeId -> { nodes: [custId...], load }
  const customerRoute = new Map(); // custId -> routeId

  for (const c of customers) {
    naiveTotalDistance += 2 * dist(0, c.id);
    routes.set(c.id, { nodes: [c.id], load: c.demand });
    customerRoute.set(c.id, c.id);
  }

  // Compute savings s_ij = d(0,i) + d(0,j) - d(i,j)
  const savingsList = [];
  for (let a = 0; a < customers.length; a++) {
    for (let b = a + 1; b < customers.length; b++) {
      const i = customers[a].id;
      const j = customers[b].id;
      const saving = dist(0, i) + dist(0, j) - dist(i, j);
      if (saving > 0) {
        savingsList.push({ i, j, saving });
      }
    }
  }
  savingsList.sort((x, y) => (y.saving !== x.saving ? y.saving - x.saving : x.i - y.i || x.j - y.j));

  let realizedPairSavings = 0;
  for (const pair of savingsList) {
    const rIdA = customerRoute.get(pair.i);
    const rIdB = customerRoute.get(pair.j);
    if (rIdA === rIdB) continue;

    const rA = routes.get(rIdA);
    const rB = routes.get(rIdB);
    if (rA.load + rB.load > vehicleCapacity) continue;

    const iIsStartA = rA.nodes[0] === pair.i;
    const iIsEndA = rA.nodes[rA.nodes.length - 1] === pair.i;
    const jIsStartB = rB.nodes[0] === pair.j;
    const jIsEndB = rB.nodes[rB.nodes.length - 1] === pair.j;

    // Both i and j must be exterior (adjacent to depot 0) in their respective routes
    if (!(iIsStartA || iIsEndA) || !(jIsStartB || jIsEndB)) continue;

    if (!iIsEndA) rA.nodes.reverse();
    if (!jIsStartB) rB.nodes.reverse();

    const mergedNodes = [...rA.nodes, ...rB.nodes];
    const mergedLoad = rA.load + rB.load;
    routes.set(rIdA, { nodes: mergedNodes, load: mergedLoad });
    routes.delete(rIdB);
    for (const cid of rB.nodes) {
      customerRoute.set(cid, rIdA);
    }
    realizedPairSavings += pair.saving;
  }

  let optimizedTotalDistance = 0;
  let allCapacitiesRespected = true;
  const visitedCustomers = new Set();
  const finalRoutes = [];

  for (const [, route] of routes.entries()) {
    if (route.load > vehicleCapacity) allCapacitiesRespected = false;
    let routeDist = dist(0, route.nodes[0]);
    visitedCustomers.add(route.nodes[0]);
    for (let k = 1; k < route.nodes.length; k++) {
      routeDist += dist(route.nodes[k - 1], route.nodes[k]);
      visitedCustomers.add(route.nodes[k]);
    }
    routeDist += dist(route.nodes[route.nodes.length - 1], 0);
    optimizedTotalDistance += routeDist;
    finalRoutes.push({
      sequence: [0, ...route.nodes, 0],
      load: route.load,
      capacityLimit: vehicleCapacity,
      distance: routeDist,
    });
  }

  const distanceSavings = naiveTotalDistance - optimizedTotalDistance;
  const exactSavingsMatch = Math.abs(distanceSavings - realizedPairSavings) < 1e-9;
  const allCustomersVisitedOnce = visitedCustomers.size === customers.length;
  const cvrpValid =
    allCapacitiesRespected && allCustomersVisitedOnce && distanceSavings > 0 && exactSavingsMatch;

  return {
    ok: fefoOrderVerified && remainingDemand === 0 && cvrpValid,
    softwareId: 214,
    suiteCode: 'SUITE-NWA2-100',
    fefo: {
      demandUnits,
      allocatedTotalUnits: demandUnits - remainingDemand,
      unfilledUnits: remainingDemand,
      fefoOrderVerified,
      allocations: fefoAllocations,
      quarantinedLots,
      evaluatedLots,
    },
    cvrp: {
      vehicleCapacity,
      vehicleCount: finalRoutes.length,
      naiveTotalDistance,
      optimizedTotalDistance,
      distanceSavings,
      savingsPct: (distanceSavings / naiveTotalDistance) * 100,
      allCapacitiesRespected,
      allCustomersVisitedOnce,
      exactSavingsMatch,
      routes: finalRoutes,
    },
  };
}

/**
 * Exact BigInt Minimum-Cost Bipartite Transportation Solver (Successive Shortest Augmenting Path).
 * Minimizes sum_{w, o} flow[w][o] * unitCost[w][o] subject to warehouse supplies and order demands.
 */
function solveMinCostFulfillmentBigInt(warehouses, orders) {
  const W = warehouses.length;
  const O = orders.length;
  const SOURCE = 0;
  const WH_OFFSET = 1;
  const ORD_OFFSET = 1 + W;
  const SINK = 1 + W + O;
  const N = SINK + 1;

  const adj = Array.from({ length: N }, () => []);
  const addEdge = (u, v, cap, cost, meta = null) => {
    const fwd = { to: v, rev: adj[v].length, cap: BigInt(cap), flow: 0n, cost: BigInt(cost), meta };
    const bwd = { to: u, rev: adj[u].length, cap: 0n, flow: 0n, cost: -BigInt(cost), meta: null };
    adj[u].push(fwd);
    adj[v].push(bwd);
  };

  for (let w = 0; w < W; w++) {
    addEdge(SOURCE, WH_OFFSET + w, warehouses[w].stockUnits, 0n);
  }
  for (let o = 0; o < O; o++) {
    addEdge(ORD_OFFSET + o, SINK, orders[o].qtyUnits, 0n);
  }
  for (let w = 0; w < W; w++) {
    for (let o = 0; o < O; o++) {
      const wh = warehouses[w];
      const ord = orders[o];
      const shipCost = BigInt(wh.shippingCentsByZone[ord.zone] ?? wh.defaultShippingCents ?? 900n);
      const unitCost = BigInt(wh.pickPackCents) + shipCost;
      addEdge(WH_OFFSET + w, ORD_OFFSET + o, ord.qtyUnits, unitCost, {
        warehouseId: wh.warehouseId,
        orderId: ord.orderId,
        unitCostCents: unitCost,
      });
    }
  }

  const INF = 10n ** 30n;
  let totalFlow = 0n;
  let totalCostCents = 0n;

  while (true) {
    const dist = new Array(N).fill(INF);
    const parentNode = new Array(N).fill(-1);
    const parentEdge = new Array(N).fill(-1);
    const inQueue = new Array(N).fill(false);

    dist[SOURCE] = 0n;
    const queue = [SOURCE];
    inQueue[SOURCE] = true;

    for (let head = 0; head < queue.length; head++) {
      const u = queue[head];
      inQueue[u] = false;
      for (let ei = 0; ei < adj[u].length; ei++) {
        const e = adj[u][ei];
        if (e.cap - e.flow > 0n && dist[u] + e.cost < dist[e.to]) {
          dist[e.to] = dist[u] + e.cost;
          parentNode[e.to] = u;
          parentEdge[e.to] = ei;
          if (!inQueue[e.to]) {
            queue.push(e.to);
            inQueue[e.to] = true;
          }
        }
      }
    }

    if (dist[SINK] === INF) break;

    let push = INF;
    for (let v = SINK; v !== SOURCE; v = parentNode[v]) {
      const u = parentNode[v];
      const e = adj[u][parentEdge[v]];
      const rem = e.cap - e.flow;
      if (rem < push) push = rem;
    }

    for (let v = SINK; v !== SOURCE; v = parentNode[v]) {
      const u = parentNode[v];
      const e = adj[u][parentEdge[v]];
      e.flow += push;
      adj[v][e.rev].flow -= push;
      totalCostCents += push * e.cost;
    }
    totalFlow += push;
  }

  const shipments = [];
  const usedByWarehouse = new Map();
  for (let w = 0; w < W; w++) {
    let used = 0n;
    for (const e of adj[WH_OFFSET + w]) {
      if (e.meta && e.flow > 0n) {
        used += e.flow;
        shipments.push({
          warehouseId: e.meta.warehouseId,
          orderId: e.meta.orderId,
          units: e.flow.toString(),
          unitCostCents: e.meta.unitCostCents.toString(),
          lineCostCents: (e.flow * e.meta.unitCostCents).toString(),
        });
      }
    }
    usedByWarehouse.set(warehouses[w].warehouseId, used);
  }

  return { totalFlow, totalCostCents, shipments, usedByWarehouse };
}

/**
 * ============================================================================
 * SUITE #216 (SUITE-NWA3-100): Planetary E-Commerce, Fulfillment Mesh & Ad-Auction OS
 * - Exact BigInt Vickrey-Clarke-Groves (VCG truthful externality pricing) &
 *   Generalized Second-Price (GSP quality-score weighted) ad-auction clearing engine
 * - Explicitly verifies VCG Dominant-Strategy Incentive Compatibility (DSIC truthfulness)
 * - Exact BigInt min-cost multi-warehouse fulfillment optimizer
 * ============================================================================
 */
export function solveSuite216EcommerceAdAuction(payload = {}) {
  // Clicks per 1,000,000 impressions (strictly decreasing across slots)
  const slotClicksPerMillion = (payload.slotClicksPerMillion ?? [90_000n, 55_000n, 28_000n]).map((v) => BigInt(v));
  const rawBidders = payload.bidders ?? [
    { bidderId: 'ADV-ALPHA', bidMicroUsd: 4_800_000n, qualityBps: 10_000n },
    { bidderId: 'ADV-BETA', bidMicroUsd: 4_200_000n, qualityBps: 10_500n },
    { bidderId: 'ADV-GAMMA', bidMicroUsd: 3_500_000n, qualityBps: 9_600n },
    { bidderId: 'ADV-DELTA', bidMicroUsd: 2_600_000n, qualityBps: 10_000n },
    { bidderId: 'ADV-EPSILON', bidMicroUsd: 1_900_000n, qualityBps: 9_200n },
  ];

  const bidders = rawBidders.map((b) => ({
    bidderId: String(b.bidderId),
    bidMicroUsd: BigInt(b.bidMicroUsd),
    trueValueMicroUsd: BigInt(b.trueValueMicroUsd ?? b.bidMicroUsd),
    qualityBps: BigInt(b.qualityBps),
  }));

  const runVcgAndGsp = (bidList) => {
    const ranked = bidList
      .map((b) => ({ ...b, rankScore: b.bidMicroUsd * b.qualityBps }))
      .sort((a, b) => {
        if (b.rankScore !== a.rankScore) return b.rankScore > a.rankScore ? 1 : -1;
        return a.bidderId.localeCompare(b.bidderId);
      });

    const K = Math.min(slotClicksPerMillion.length, ranked.length);
    const getSlotClicks = (idx) => (idx < slotClicksPerMillion.length ? slotClicksPerMillion[idx] : 0n);

    const winners = [];
    let totalVcgRevenueMicroUsd = 0n;
    let totalGspRevenueMicroUsd = 0n;

    for (let s = 0; s < K; s++) {
      const winner = ranked[s];
      const clicks = getSlotClicks(s);

      // VCG quality-weighted externality imposed on bidders ranked s+1 .. K
      let externalityWeighted = 0n;
      const lastDisplaced = Math.min(K, ranked.length - 1);
      for (let m = s + 1; m <= lastDisplaced; m++) {
        const marginalClicksGainIfAbsent = getSlotClicks(m - 1) - getSlotClicks(m);
        externalityWeighted += marginalClicksGainIfAbsent * ranked[m].rankScore;
      }

      // Exact VCG total payment across 1M-impression block (in microUsd)
      const vcgPaymentBlockMicroUsd = externalityWeighted / winner.qualityBps;
      const vcgEffectiveCpcMicroUsd = clicks > 0n ? vcgPaymentBlockMicroUsd / clicks : 0n;

      // GSP quality-weighted next-price CPC
      const nextRankScore = s + 1 < ranked.length ? ranked[s + 1].rankScore : 0n;
      const gspRawCpc = nextRankScore > 0n ? nextRankScore / winner.qualityBps + 1n : 0n;
      const gspCpcMicroUsd = gspRawCpc < winner.bidMicroUsd ? gspRawCpc : winner.bidMicroUsd;
      const gspPaymentBlockMicroUsd = gspCpcMicroUsd * clicks;

      totalVcgRevenueMicroUsd += vcgPaymentBlockMicroUsd;
      totalGspRevenueMicroUsd += gspPaymentBlockMicroUsd;

      winners.push({
        slot: s + 1,
        bidderId: winner.bidderId,
        bidMicroUsd: winner.bidMicroUsd,
        qualityBps: winner.qualityBps,
        rankScore: winner.rankScore,
        clicksPerMillion: clicks,
        externalityWeighted,
        vcgPaymentBlockMicroUsd,
        vcgEffectiveCpcMicroUsd,
        gspCpcMicroUsd,
        gspPaymentBlockMicroUsd,
      });
    }

    return { ranked, winners, totalVcgRevenueMicroUsd, totalGspRevenueMicroUsd };
  };

  const clearing = runVcgAndGsp(bidders);

  // Verify VCG Dominant-Strategy Incentive Compatibility (DSIC Truthfulness) across unilateral deviations
  const deviationMultipliersBps = [2_500n, 5_000n, 7_500n, 9_000n, 11_000n, 13_500n, 18_000n, 25_000n];
  let vcgTruthfulnessVerified = true;

  const computeQualityScaledUtility = (clearingRes, bidderObj) => {
    const win = clearingRes.winners.find((w) => w.bidderId === bidderObj.bidderId);
    if (!win) return 0n;
    // Exact quality-scaled quasi-linear utility (zero division rounding ambiguity):
    // q_i * (trueValue_i * clicks - VCG_payment) === trueValue_i * q_i * clicks - externalityWeighted
    return bidderObj.trueValueMicroUsd * bidderObj.qualityBps * win.clicksPerMillion - win.externalityWeighted;
  };

  for (let i = 0; i < bidders.length; i++) {
    const target = bidders[i];
    // Evaluate baseline where target bids trueValueMicroUsd
    const truthfulList = bidders.map((b, idx) =>
      idx === i ? { ...b, bidMicroUsd: b.trueValueMicroUsd } : b
    );
    const truthfulClearing = runVcgAndGsp(truthfulList);
    const truthfulUtilityScaled = computeQualityScaledUtility(truthfulClearing, target);

    for (const multBps of deviationMultipliersBps) {
      const deviatedBid = (target.trueValueMicroUsd * multBps) / 10_000n;
      const deviatedList = bidders.map((b, idx) =>
        idx === i ? { ...b, bidMicroUsd: deviatedBid } : b
      );
      const deviatedClearing = runVcgAndGsp(deviatedList);
      const deviatedUtilityScaled = computeQualityScaledUtility(deviatedClearing, target);
      if (deviatedUtilityScaled > truthfulUtilityScaled) {
        vcgTruthfulnessVerified = false;
      }
    }
  }

  // Multi-Warehouse Fulfillment Cost Minimizer (exact BigInt cents)
  const warehouses = (
    payload.warehouses ?? [
      {
        warehouseId: 'WH-US-EAST',
        stockUnits: 300n,
        pickPackCents: 185n,
        shippingCentsByZone: { EAST: 310n, CENTRAL: 540n, WEST: 890n },
      },
      {
        warehouseId: 'WH-US-CENTRAL',
        stockUnits: 260n,
        pickPackCents: 175n,
        shippingCentsByZone: { EAST: 510n, CENTRAL: 295n, WEST: 520n },
      },
      {
        warehouseId: 'WH-US-WEST',
        stockUnits: 280n,
        pickPackCents: 195n,
        shippingCentsByZone: { EAST: 910n, CENTRAL: 530n, WEST: 280n },
      },
    ]
  ).map((w) => ({
    ...w,
    stockUnits: BigInt(w.stockUnits),
    pickPackCents: BigInt(w.pickPackCents),
  }));

  const orders = (
    payload.orders ?? [
      { orderId: 'ORD-NY-01', zone: 'EAST', qtyUnits: 210n },
      { orderId: 'ORD-BOS-02', zone: 'EAST', qtyUnits: 140n }, // exceeds WH-US-EAST alone -> triggers optimal overflow to CENTRAL
      { orderId: 'ORD-CHI-03', zone: 'CENTRAL', qtyUnits: 170n },
      { orderId: 'ORD-LAX-04', zone: 'WEST', qtyUnits: 220n },
    ]
  ).map((o) => ({ ...o, qtyUnits: BigInt(o.qtyUnits) }));

  const totalOrderDemand = orders.reduce((acc, o) => acc + o.qtyUnits, 0n);
  const fulfillment = solveMinCostFulfillmentBigInt(warehouses, orders);

  // Naive baseline cost (routing greedily from warehouses in declaration order regardless of zone distance)
  let naiveRemainingOrders = orders.map((o) => ({ ...o }));
  let naiveRemainingStock = warehouses.map((w) => ({ ...w }));
  let naiveTotalCostCents = 0n;
  for (const ord of naiveRemainingOrders) {
    let rem = ord.qtyUnits;
    for (const wh of naiveRemainingStock) {
      if (rem === 0n) break;
      const take = wh.stockUnits < rem ? wh.stockUnits : rem;
      if (take > 0n) {
        const unitCost = wh.pickPackCents + BigInt(wh.shippingCentsByZone[ord.zone] ?? 900n);
        naiveTotalCostCents += take * unitCost;
        wh.stockUnits -= take;
        rem -= take;
      }
    }
  }

  let stockConstraintsMet = true;
  for (const wh of warehouses) {
    if ((fulfillment.usedByWarehouse.get(wh.warehouseId) ?? 0n) > wh.stockUnits) {
      stockConstraintsMet = false;
    }
  }

  const demandFullyFulfilled = fulfillment.totalFlow === totalOrderDemand;
  const costMinimized = fulfillment.totalCostCents <= naiveTotalCostCents;

  return {
    ok: vcgTruthfulnessVerified && demandFullyFulfilled && stockConstraintsMet && costMinimized,
    softwareId: 216,
    suiteCode: 'SUITE-NWA3-100',
    adAuction: {
      vcgTruthfulnessVerified,
      totalVcgRevenueMicroUsd: clearing.totalVcgRevenueMicroUsd.toString(),
      totalGspRevenueMicroUsd: clearing.totalGspRevenueMicroUsd.toString(),
      winners: clearing.winners.map((w) => ({
        slot: w.slot,
        bidderId: w.bidderId,
        bidMicroUsd: w.bidMicroUsd.toString(),
        qualityBps: w.qualityBps.toString(),
        clicksPerMillion: w.clicksPerMillion.toString(),
        vcgPaymentBlockMicroUsd: w.vcgPaymentBlockMicroUsd.toString(),
        vcgEffectiveCpcMicroUsd: w.vcgEffectiveCpcMicroUsd.toString(),
        gspCpcMicroUsd: w.gspCpcMicroUsd.toString(),
        gspPaymentBlockMicroUsd: w.gspPaymentBlockMicroUsd.toString(),
      })),
    },
    fulfillment: {
      totalOrderDemandUnits: totalOrderDemand.toString(),
      fulfilledUnits: fulfillment.totalFlow.toString(),
      optimalTotalCostCents: fulfillment.totalCostCents.toString(),
      naiveTotalCostCents: naiveTotalCostCents.toString(),
      fulfillmentSavingsCents: (naiveTotalCostCents - fulfillment.totalCostCents).toString(),
      stockConstraintsMet,
      demandFullyFulfilled,
      shipments: fulfillment.shipments,
    },
  };
}

/**
 * ============================================================================
 * SUITE #218 (SUITE-NWA4-100): Healthcare Actuarial Clearing, Fiscal ERP & ISO-20022 RTGS OS
 * - Mack (1993) Chain-Ladder Actuarial Loss-Development Triangle solver computing
 *   volume-weighted age-to-age link ratios f_k, Mack variance sigma_k^2,
 *   cumulative Ultimate Claims, and exact IBNR reserves
 * - ISO-20022 Treasury RTGS Liquidity-Saving Mechanism (cycle offsetting + gross settlement)
 *   with exact BigInt monetary conservation
 * ============================================================================
 */
export function solveSuite218ActuarialRtgs(payload = {}) {
  // Cumulative Paid/Reported Claims Triangle (rows = accident years 0..M-1, cols = dev periods 0..M-1-row)
  const triangle = payload.triangle ?? [
    [112_400_000, 169_800_000, 201_500_000, 214_900_000, 221_330_000],
    [124_600_000, 189_392_000, 223_900_000, 239_100_000],
    [135_200_000, 204_152_000, 243_100_000],
    [148_900_000, 226_328_000],
    [162_500_000],
  ];

  const M = triangle.length;
  for (let i = 0; i < M; i++) {
    if (!Array.isArray(triangle[i]) || triangle[i].length !== M - i) {
      throw new RangeError(`Invalid upper-left runoff triangle row ${i}: expected length ${M - i}`);
    }
  }

  // 1. Age-to-age volume-weighted link ratios f_k (k = 0 .. M-2)
  const linkRatios = new Array(M - 1).fill(1.0);
  const colSumsAtLag = new Array(M - 1).fill(0);
  for (let k = 0; k < M - 1; k++) {
    let sumCurr = 0;
    let sumNext = 0;
    for (let i = 0; i <= M - 2 - k; i++) {
      sumCurr += Number(triangle[i][k]);
      sumNext += Number(triangle[i][k + 1]);
    }
    if (sumCurr <= 0) throw new RangeError(`Non-positive cumulative claims column sum at lag ${k}`);
    colSumsAtLag[k] = sumCurr;
    linkRatios[k] = sumNext / sumCurr;
  }

  // 2. Mack (1993) unbiased variance estimators sigma_k^2
  const sigmaSq = new Array(M - 1).fill(0);
  for (let k = 0; k <= M - 3; k++) {
    const dof = M - 2 - k;
    let weightedSqDiff = 0;
    for (let i = 0; i <= M - 2 - k; i++) {
      const cIk = Number(triangle[i][k]);
      const cNext = Number(triangle[i][k + 1]);
      const diff = cNext / cIk - linkRatios[k];
      weightedSqDiff += cIk * diff * diff;
    }
    sigmaSq[k] = weightedSqDiff / dof;
  }
  if (M >= 4) {
    const sPrev1 = sigmaSq[M - 3];
    const sPrev2 = sigmaSq[M - 4];
    const extrapolated = sPrev2 > 0 ? (sPrev1 * sPrev1) / sPrev2 : 0;
    sigmaSq[M - 2] = Math.min(extrapolated, Math.min(sPrev2, sPrev1));
  }

  // 3. Cumulative Development Factors (CDF) to Ultimate, Completed Triangle, IBNR & Mack Standard Error
  const cdfToUltimate = new Array(M).fill(1.0);
  for (let k = M - 2; k >= 0; k--) {
    cdfToUltimate[k] = cdfToUltimate[k + 1] * linkRatios[k];
  }

  const completedTriangle = triangle.map((row) => [...row]);
  const accidentYears = [];
  let totalLatestReported = 0;
  let totalUltimateClaims = 0;
  let totalIbnrReserve = 0;

  for (let i = 0; i < M; i++) {
    const latestLag = M - 1 - i;
    const latestReported = Number(triangle[i][latestLag]);

    for (let k = latestLag; k < M - 1; k++) {
      completedTriangle[i][k + 1] = completedTriangle[i][k] * linkRatios[k];
    }

    const ultimate = completedTriangle[i][M - 1];
    const ibnr = ultimate - latestReported;

    // Mack MSE(IBNR_i) = Ultimate_i^2 * sum_{k=latestLag}^{M-2} (sigma_k^2 / f_k^2) * (1 / C_{i,k} + 1 / S_k)
    let relMseSum = 0;
    for (let k = latestLag; k < M - 1; k++) {
      const cHatIk = completedTriangle[i][k];
      relMseSum += (sigmaSq[k] / (linkRatios[k] * linkRatios[k])) * (1 / cHatIk + 1 / colSumsAtLag[k]);
    }
    const mackStdError = ultimate * Math.sqrt(Math.max(0, relMseSum));

    totalLatestReported += latestReported;
    totalUltimateClaims += ultimate;
    totalIbnrReserve += ibnr;

    accidentYears.push({
      accidentYearIndex: i,
      latestLag,
      latestReported,
      cdfToUltimate: cdfToUltimate[latestLag],
      ultimateClaims: ultimate,
      ibnrReserve: ibnr,
      ibnrReserveCentsBigInt: BigInt(Math.round(ibnr * 100)).toString(),
      mackStdError,
    });
  }

  // 4. ISO-20022 Treasury RTGS Liquidity-Saving & Gross Settlement Engine (BigInt cents)
  const rawAccounts = payload.rtgsAccounts ?? {
    TREASURY_CENTRAL: 950_000_000_00n,
    PAYER_BANK_A: 120_000_000_00n,
    PAYER_BANK_B: 85_000_000_00n,
    HOSPITAL_TRUST_C: 60_000_000_00n,
  };

  const balances = new Map();
  let openingTotalCents = 0n;
  for (const [acct, bal] of Object.entries(rawAccounts)) {
    const b = BigInt(bal);
    if (b < 0n) throw new RangeError(`Negative RTGS opening balance for ${acct}`);
    balances.set(acct, b);
    openingTotalCents += b;
  }

  const instructions = (
    payload.rtgsInstructions ?? [
      // Gridlocked cycle exceeding individual liquid balances if settled strictly grossly without LSM!
      { msgId: 'ISO20022-PACS009-001', debtor: 'PAYER_BANK_A', creditor: 'PAYER_BANK_B', amountCents: 150_000_000_00n, priority: 1 },
      { msgId: 'ISO20022-PACS009-002', debtor: 'PAYER_BANK_B', creditor: 'HOSPITAL_TRUST_C', amountCents: 140_000_000_00n, priority: 1 },
      { msgId: 'ISO20022-PACS008-003', debtor: 'HOSPITAL_TRUST_C', creditor: 'PAYER_BANK_A', amountCents: 95_000_000_00n, priority: 1 },
      { msgId: 'ISO20022-PACS008-004', debtor: 'TREASURY_CENTRAL', creditor: 'HOSPITAL_TRUST_C', amountCents: 310_000_000_00n, priority: 0 },
    ]
  ).map((tx) => ({
    msgId: String(tx.msgId),
    debtor: String(tx.debtor),
    creditor: String(tx.creditor),
    amountCents: BigInt(tx.amountCents),
    priority: Number(tx.priority ?? 1),
  }));

  // Step A: Priority-ordered gross settlement pass
  const pending = [...instructions].sort((a, b) => a.priority - b.priority || a.msgId.localeCompare(b.msgId));
  const settledMsgIds = new Set();

  let progress = true;
  while (progress) {
    progress = false;
    for (const tx of pending) {
      if (settledMsgIds.has(tx.msgId)) continue;
      const dBal = balances.get(tx.debtor) ?? 0n;
      if (dBal >= tx.amountCents) {
        balances.set(tx.debtor, dBal - tx.amountCents);
        balances.set(tx.creditor, (balances.get(tx.creditor) ?? 0n) + tx.amountCents);
        settledMsgIds.add(tx.msgId);
        progress = true;
      }
    }
  }

  // Step B: Multilateral Liquidity-Saving Mechanism (LSM) atomic batch check on remaining queued items
  const remainingQueue = pending.filter((tx) => !settledMsgIds.has(tx.msgId));
  let lsmBatchSettledCount = 0;
  if (remainingQueue.length > 0) {
    const netDelta = new Map();
    for (const [acct] of balances) netDelta.set(acct, 0n);
    for (const tx of remainingQueue) {
      netDelta.set(tx.debtor, (netDelta.get(tx.debtor) ?? 0n) - tx.amountCents);
      netDelta.set(tx.creditor, (netDelta.get(tx.creditor) ?? 0n) + tx.amountCents);
    }
    let batchFeasible = true;
    for (const [acct, delta] of netDelta) {
      if ((balances.get(acct) ?? 0n) + delta < 0n) {
        batchFeasible = false;
        break;
      }
    }
    if (batchFeasible) {
      for (const [acct, delta] of netDelta) {
        balances.set(acct, (balances.get(acct) ?? 0n) + delta);
      }
      for (const tx of remainingQueue) {
        settledMsgIds.add(tx.msgId);
        lsmBatchSettledCount++;
      }
    }
  }

  let closingTotalCents = 0n;
  let allBalancesNonNegative = true;
  const closingAccounts = {};
  for (const [acct, bal] of balances) {
    if (bal < 0n) allBalancesNonNegative = false;
    closingTotalCents += bal;
    closingAccounts[acct] = bal.toString();
  }

  const rtgsConserved = openingTotalCents === closingTotalCents && allBalancesNonNegative;
  const ibnrValid =
    totalIbnrReserve > 0 &&
    Math.abs(accidentYears[0].ibnrReserve) < 1e-9 &&
    Math.abs(totalLatestReported + totalIbnrReserve - totalUltimateClaims) < 1e-6;

  return {
    ok: ibnrValid && rtgsConserved,
    softwareId: 218,
    suiteCode: 'SUITE-NWA4-100',
    actuarial: {
      linkRatios,
      mackSigmaSq: sigmaSq,
      cdfToUltimate,
      totalLatestReported,
      totalUltimateClaims,
      totalIbnrReserve,
      totalIbnrReserveCentsBigInt: BigInt(Math.round(totalIbnrReserve * 100)).toString(),
      accidentYears,
    },
    rtgs: {
      openingTotalCents: openingTotalCents.toString(),
      closingTotalCents: closingTotalCents.toString(),
      settledCount: settledMsgIds.size,
      totalInstructions: instructions.length,
      lsmBatchSettledCount,
      rtgsConserved,
      closingAccounts,
    },
  };
}

/**
 * ============================================================================
 * SUITE #220 (SUITE-NWA5-100): Global Semiconductor, Exascale Cloud & 3,626-Engine Synthesis Crown OS
 * - 300mm Wafer Gross-Die-Per-Wafer (exact 2D wafer-lattice enumeration + analytical De Vries)
 * - Poisson, Murphy ((1 - e^{-AD})/(AD))^2, and Negative-Binomial (1 + AD/alpha)^{-alpha} fab yield models
 * - Heterogeneous Earliest-Finish-Time (HEFT upward-rank + insertion-slot) Exascale GPU/CPU DAG scheduler
 * ============================================================================
 */
export function solveSuite220SemiconductorHeft(payload = {}) {
  const waferDiameterMm = Number(payload.waferDiameterMm ?? 300);
  const edgeExclusionMm = Number(payload.edgeExclusionMm ?? 3.0);
  const dieWidthMm = Number(payload.dieWidthMm ?? 26.0);
  const dieHeightMm = Number(payload.dieHeightMm ?? 31.5); // reticle-class AI accelerator die (~819 mm^2)
  const scribeLaneMm = Number(payload.scribeLaneMm ?? 0.08);
  const defectDensityPerCm2 = Number(payload.defectDensityPerCm2 ?? 0.065);
  const clusteringAlpha = Number(payload.clusteringAlpha ?? 2.2);
  const waferProcessedCostUsd = Number(payload.waferProcessedCostUsd ?? 24_500);

  const effRadiusMm = waferDiameterMm / 2 - edgeExclusionMm;
  const effRadiusSq = effRadiusMm * effRadiusMm;
  const pitchX = dieWidthMm + scribeLaneMm;
  const pitchY = dieHeightMm + scribeLaneMm;
  const dieAreaCm2 = (pitchX * pitchY) / 100.0;

  // Analytical De Vries GDPW formula
  const waferAreaMm2 = Math.PI * effRadiusSq;
  const diePitchAreaMm2 = pitchX * pitchY;
  const gdpwAnalytical = Math.max(
    0,
    Math.floor(waferAreaMm2 / diePitchAreaMm2 - (Math.PI * 2 * effRadiusMm) / Math.sqrt(2 * diePitchAreaMm2))
  );

  // Exact Cartesian wafer-centered grid enumeration (all 4 die corners within R_eff)
  const maxCols = Math.ceil(effRadiusMm / pitchX) + 1;
  const maxRows = Math.ceil(effRadiusMm / pitchY) + 1;
  let gdpwExact = 0;
  for (let ix = -maxCols; ix < maxCols; ix++) {
    const x0 = ix * pitchX;
    const x1 = x0 + dieWidthMm;
    const maxXSq = Math.max(x0 * x0, x1 * x1);
    if (maxXSq >= effRadiusSq) continue;
    for (let iy = -maxRows; iy < maxRows; iy++) {
      const y0 = iy * pitchY;
      const y1 = y0 + dieHeightMm;
      const maxYSq = Math.max(y0 * y0, y1 * y1);
      if (maxXSq + maxYSq <= effRadiusSq) {
        gdpwExact++;
      }
    }
  }

  // Three canonical semiconductor yield models on lambda = A * D0
  const ad = dieAreaCm2 * defectDensityPerCm2;
  const yieldPoisson = Math.exp(-ad);
  const yieldMurphy = ad < 1e-12 ? 1.0 : Math.pow((1 - Math.exp(-ad)) / ad, 2);
  const yieldNegBinomial = Math.pow(1 + ad / clusteringAlpha, -clusteringAlpha);

  const netGoodDiesPoisson = Math.floor(gdpwExact * yieldPoisson);
  const netGoodDiesMurphy = Math.floor(gdpwExact * yieldMurphy);
  const netGoodDiesNegBin = Math.floor(gdpwExact * yieldNegBinomial);
  const costPerGoodDieMurphyUsd = netGoodDiesMurphy > 0 ? waferProcessedCostUsd / netGoodDiesMurphy : Infinity;

  // Verify fundamental clustering inequality for AD > 0: Poisson < Murphy and Poisson < NegBinomial
  const yieldPhysicsValid =
    gdpwExact > 0 &&
    yieldMurphy > yieldPoisson &&
    yieldNegBinomial > yieldPoisson &&
    yieldMurphy <= 1.0 &&
    yieldNegBinomial <= 1.0;

  // 2. HEFT (Heterogeneous Earliest-Finish-Time) Exascale GPU/CPU DAG Cluster Scheduler
  // Default 8-task Exascale AI training / lithography OPC synthesis DAG across 3 heterogeneous processors
  const processors = payload.processors ?? ['GPU_B200_0', 'GPU_B200_1', 'CPU_GRACE_2'];
  const tasks = payload.tasks ?? [
    { id: 0, name: 'INGEST_GDSII_TENSOR', costs: [14, 16, 9] },
    { id: 1, name: 'EUV_AERIAL_FFT_A', costs: [12, 13, 38] },
    { id: 2, name: 'EUV_AERIAL_FFT_B', costs: [11, 12, 36] },
    { id: 3, name: 'ILT_GRADIENT_SOLVE_A', costs: [18, 17, 52] },
    { id: 4, name: 'ILT_GRADIENT_SOLVE_B', costs: [19, 20, 54] },
    { id: 5, name: 'DRC_GRAPH_VERIFY', costs: [22, 24, 19] },
    { id: 6, name: 'MASK_FRACTURE_SYNTH', costs: [15, 14, 28] },
    { id: 7, name: 'CROWN_SEAL_REDUCE', costs: [10, 11, 13] },
  ];
  const edges = payload.edges ?? [
    { from: 0, to: 1, comm: 6 },
    { from: 0, to: 2, comm: 6 },
    { from: 0, to: 5, comm: 4 },
    { from: 1, to: 3, comm: 9 },
    { from: 2, to: 4, comm: 9 },
    { from: 3, to: 6, comm: 8 },
    { from: 4, to: 6, comm: 8 },
    { from: 5, to: 7, comm: 5 },
    { from: 6, to: 7, comm: 7 },
  ];

  const P = processors.length;
  const T = tasks.length;
  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const succ = new Map(tasks.map((t) => [t.id, []]));
  const pred = new Map(tasks.map((t) => [t.id, []]));

  for (const e of edges) {
    succ.get(e.from).push({ to: e.to, comm: Number(e.comm) });
    pred.get(e.to).push({ from: e.from, comm: Number(e.comm) });
  }

  // Upward rank rank_u(i) = meanCost(i) + max_{j in succ(i)} (comm(i,j) + rank_u(j))
  const rankMemo = new Map();
  const visiting = new Set();
  const computeUpwardRank = (tid) => {
    if (rankMemo.has(tid)) return rankMemo.get(tid);
    if (visiting.has(tid)) throw new Error(`DAG_CYCLE_DETECTED at task ${tid}`);
    visiting.add(tid);
    const t = taskMap.get(tid);
    const meanCost = t.costs.reduce((acc, c) => acc + Number(c), 0) / P;
    let maxSucc = 0;
    for (const s of succ.get(tid)) {
      maxSucc = Math.max(maxSucc, s.comm + computeUpwardRank(s.to));
    }
    visiting.delete(tid);
    const rank = meanCost + maxSucc;
    rankMemo.set(tid, rank);
    return rank;
  };

  for (const t of tasks) computeUpwardRank(t.id);

  // Sort tasks strictly descending by upward rank (deterministic tie-break by task id)
  const priorityOrder = [...tasks].sort((a, b) => {
    const diff = rankMemo.get(b.id) - rankMemo.get(a.id);
    return Math.abs(diff) > 1e-12 ? diff : a.id - b.id;
  });

  // Per-processor sorted intervals [{ taskId, start, end }]
  const procSchedules = Array.from({ length: P }, () => []);
  const scheduledTasks = new Map(); // tid -> { taskId, name, processorIndex, processor, ast, aft, upwardRank }

  for (const t of priorityOrder) {
    let bestProc = 0;
    let bestEst = Infinity;
    let bestEft = Infinity;

    for (let p = 0; p < P; p++) {
      const execTime = Number(t.costs[p]);
      let readyTime = 0;
      for (const pr of pred.get(t.id)) {
        const predSched = scheduledTasks.get(pr.from);
        const transfer = predSched.processorIndex === p ? 0 : pr.comm;
        readyTime = Math.max(readyTime, predSched.aft + transfer);
      }

      // Insertion-based earliest idle gap on processor p
      const slots = procSchedules[p];
      let candidateEst = readyTime;
      for (const slot of slots) {
        if (candidateEst + execTime <= slot.start) {
          break; // fits in idle gap before this scheduled task!
        }
        if (slot.end > candidateEst) {
          candidateEst = slot.end;
        }
      }
      const candidateEft = candidateEst + execTime;
      if (candidateEft < bestEft) {
        bestEft = candidateEft;
        bestEst = candidateEst;
        bestProc = p;
      }
    }

    procSchedules[bestProc].push({ taskId: t.id, start: bestEst, end: bestEft });
    procSchedules[bestProc].sort((a, b) => a.start - b.start);

    scheduledTasks.set(t.id, {
      taskId: t.id,
      name: t.name,
      processorIndex: bestProc,
      processor: processors[bestProc],
      ast: bestEst,
      aft: bestEft,
      upwardRank: rankMemo.get(t.id),
    });
  }

  let makespan = 0;
  for (const s of scheduledTasks.values()) {
    makespan = Math.max(makespan, s.aft);
  }

  // Single-processor best serial baseline (zero inter-processor comm)
  let bestSerialSingleProcTime = Infinity;
  for (let p = 0; p < P; p++) {
    const sumP = tasks.reduce((acc, t) => acc + Number(t.costs[p]), 0);
    bestSerialSingleProcTime = Math.min(bestSerialSingleProcTime, sumP);
  }

  // Verify DAG precedence constraints & non-overlapping processor execution
  let dagPrecedenceValid = true;
  for (const e of edges) {
    const u = scheduledTasks.get(e.from);
    const v = scheduledTasks.get(e.to);
    const comm = u.processorIndex === v.processorIndex ? 0 : Number(e.comm);
    if (v.ast + 1e-12 < u.aft + comm) dagPrecedenceValid = false;
  }
  let noProcessorOverlap = true;
  for (let p = 0; p < P; p++) {
    const slots = procSchedules[p];
    for (let i = 1; i < slots.length; i++) {
      if (slots[i].start + 1e-12 < slots[i - 1].end) noProcessorOverlap = false;
    }
  }

  const synthesisDigest = crypto
    .createHash('sha256')
    .update(`SUITE-NWA5-100:3626_NONWEB3_SYNTHESIS:${gdpwExact}:${netGoodDiesMurphy}:${makespan}`)
    .digest('hex');

  return {
    ok: yieldPhysicsValid && dagPrecedenceValid && noProcessorOverlap && makespan <= bestSerialSingleProcTime,
    softwareId: 220,
    suiteCode: 'SUITE-NWA5-100',
    nonWeb3SynthesisModules: 3626,
    synthesisDigest,
    semiconductor: {
      waferDiameterMm,
      dieAreaCm2,
      defectDensityPerCm2,
      gdpwAnalytical,
      gdpwExact,
      yieldPoisson,
      yieldMurphy,
      yieldNegBinomial,
      netGoodDiesPoisson,
      netGoodDiesMurphy,
      netGoodDiesNegBin,
      costPerGoodDieMurphyUsd,
      yieldPhysicsValid,
    },
    heftScheduler: {
      taskCount: T,
      processorCount: P,
      makespan,
      bestSerialSingleProcTime,
      parallelSpeedup: bestSerialSingleProcTime / makespan,
      dagPrecedenceValid,
      noProcessorOverlap,
      schedule: priorityOrder.map((t) => scheduledTasks.get(t.id)),
    },
  };
}

export function executeCrownNonWeb3Suite(softwareId, payload = {}) {
  switch (Number(softwareId)) {
    case 212:
      return solveSuite212CleanEnergyGrid(payload);
    case 214:
      return solveSuite214ColdChainCvrp(payload);
    case 216:
      return solveSuite216EcommerceAdAuction(payload);
    case 218:
      return solveSuite218ActuarialRtgs(payload);
    case 220:
      return solveSuite220SemiconductorHeft(payload);
    default:
      throw new Error(`ERR_UNKNOWN_NONWEB3_CROWN_SUITE: ${softwareId}`);
  }
}
