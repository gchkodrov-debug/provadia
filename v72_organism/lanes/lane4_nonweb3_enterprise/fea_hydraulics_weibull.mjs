// A PROVADIA Production.
// Lane 4 Industrial & Mechanical Engineering Solvers:
// 1. 1D Euler-Bernoulli Hermite Cubic Beam Finite Element Analysis (FEA)
// 2. Pipe-Flow Hydraulics (Swamee-Jain + Newton-Raphson Colebrook-White + Hardy-Cross Loop Solver)
// 3. Weibull Reliability, Lanczos Gamma Exact MTBF, B10 Life & Preventive Replacement Solver

const GRAVITY_M_S2 = 9.80665;

/**
 * Solves dense linear system A * x = b via Gaussian Elimination with Partial Pivoting.
 */
export function solveLinearSystemGaussian(matrixA, vectorB) {
  const n = matrixA.length;
  if (n === 0 || vectorB.length !== n) {
    throw new RangeError('Incompatible linear system dimensions');
  }

  const A = matrixA.map((row) => Float64Array.from(row));
  const b = Float64Array.from(vectorB);

  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxAbs = Math.abs(A[col][col]);
    for (let row = col + 1; row < n; row += 1) {
      const candidate = Math.abs(A[row][col]);
      if (candidate > maxAbs) {
        maxAbs = candidate;
        pivotRow = row;
      }
    }

    if (maxAbs < 1e-18 || !Number.isFinite(maxAbs)) {
      throw new Error(`Singular or near-singular stiffness matrix at column ${col} (pivot=${maxAbs})`);
    }

    if (pivotRow !== col) {
      const tmpRow = A[col];
      A[col] = A[pivotRow];
      A[pivotRow] = tmpRow;

      const tmpVal = b[col];
      b[col] = b[pivotRow];
      b[pivotRow] = tmpVal;
    }

    const pivot = A[col][col];
    for (let row = col + 1; row < n; row += 1) {
      const factor = A[row][col] / pivot;
      if (factor === 0) continue;
      A[row][col] = 0;
      for (let k = col + 1; k < n; k += 1) {
        A[row][k] -= factor * A[col][k];
      }
      b[row] -= factor * b[col];
    }
  }

  const x = new Float64Array(n);
  for (let row = n - 1; row >= 0; row -= 1) {
    let sum = b[row];
    for (let col = row + 1; col < n; col += 1) {
      sum -= A[row][col] * x[col];
    }
    x[row] = sum / A[row][row];
  }

  // Max-norm residual check ||A*x - b||_inf
  let maxResidual = 0;
  for (let i = 0; i < n; i += 1) {
    let ax = 0;
    for (let j = 0; j < n; j += 1) {
      ax += matrixA[i][j] * x[j];
    }
    const res = Math.abs(ax - vectorB[i]);
    if (res > maxResidual) maxResidual = res;
  }

  return { solution: Array.from(x), maxResidual };
}

/**
 * 1D Euler-Bernoulli Beam Finite Element Analysis (FEA) Solver.
 *
 * Assembles global 2(N+1) x 2(N+1) Hermite cubic beam stiffness matrix [K] with
 * exact EI / L_e^3 element matrices and consistent distributed-load nodal vectors,
 * enforces boundary conditions (CANTILEVER, SIMPLY_SUPPORTED, FIXED_FIXED, PROPPED_CANTILEVER,
 * or custom constrainedDofs), solves [K_red]{u_red} = {F_red}, and computes nodal reactions.
 */
export function solveEulerBernoulliBeamFea({
  length = 4.0,
  youngsModulus = 210e9,
  areaMomentOfInertia = 8.0e-5,
  numElements = 12,
  boundaryCondition = 'CANTILEVER',
  constrainedDofs = null,
  tipLoad = null,
  pointLoads = [],
  nodalMoments = [],
  uniformLoad = 0.0,
}) {
  const L = Number(length);
  const E = Number(youngsModulus);
  const I = Number(areaMomentOfInertia);
  const N = Number(numElements);
  const q = Number(uniformLoad);

  if (!(L > 0) || !(E > 0) || !(I > 0) || !Number.isInteger(N) || N < 1) {
    throw new RangeError('Invalid Euler-Bernoulli beam geometry, stiffness, or element count');
  }

  const numNodes = N + 1;
  const totalDofs = 2 * numNodes;
  const Le = L / N;
  const EI = E * I;
  const coeff = EI / (Le * Le * Le);

  // 4x4 Hermite cubic Euler-Bernoulli element stiffness matrix [k_e]
  const ke = [
    [12 * coeff, 6 * Le * coeff, -12 * coeff, 6 * Le * coeff],
    [6 * Le * coeff, 4 * Le * Le * coeff, -6 * Le * coeff, 2 * Le * Le * coeff],
    [-12 * coeff, -6 * Le * coeff, 12 * coeff, -6 * Le * coeff],
    [6 * Le * coeff, 2 * Le * Le * coeff, -6 * Le * coeff, 4 * Le * Le * coeff],
  ];

  // Consistent element nodal load vector for uniform load q
  const fe = [
    (q * Le) / 2.0,
    (q * Le * Le) / 12.0,
    (q * Le) / 2.0,
    -(q * Le * Le) / 12.0,
  ];

  const K = Array.from({ length: totalDofs }, () => new Float64Array(totalDofs));
  const F = new Float64Array(totalDofs);

  for (let e = 0; e < N; e += 1) {
    const base = 2 * e;
    for (let i = 0; i < 4; i += 1) {
      F[base + i] += fe[i];
      for (let j = 0; j < 4; j += 1) {
        K[base + i][base + j] += ke[i][j];
      }
    }
  }

  // Apply tip load (convenience parameter) & arbitrary nodal point loads / moments
  const appliedTipLoad = tipLoad !== null ? Number(tipLoad) : 0.0;
  if (appliedTipLoad !== 0) {
    F[2 * N] += appliedTipLoad;
  }
  for (const pl of pointLoads) {
    const nodeIdx = Number(pl.node);
    if (!Number.isInteger(nodeIdx) || nodeIdx < 0 || nodeIdx > N) {
      throw new RangeError(`Invalid pointLoad node index ${pl.node}`);
    }
    F[2 * nodeIdx] += Number(pl.force);
  }
  for (const nm of nodalMoments) {
    const nodeIdx = Number(nm.node);
    if (!Number.isInteger(nodeIdx) || nodeIdx < 0 || nodeIdx > N) {
      throw new RangeError(`Invalid nodalMoment node index ${nm.node}`);
    }
    F[2 * nodeIdx + 1] += Number(nm.moment);
  }

  // Determine fixed (homogeneous Dirichlet) DOFs
  const bc = String(boundaryCondition).toUpperCase();
  let fixedSet;
  if (Array.isArray(constrainedDofs)) {
    fixedSet = new Set(constrainedDofs.map(Number));
  } else if (bc === 'CANTILEVER') {
    fixedSet = new Set([0, 1]);
  } else if (bc === 'SIMPLY_SUPPORTED') {
    fixedSet = new Set([0, 2 * N]);
  } else if (bc === 'FIXED_FIXED') {
    fixedSet = new Set([0, 1, 2 * N, 2 * N + 1]);
  } else if (bc === 'PROPPED_CANTILEVER') {
    fixedSet = new Set([0, 1, 2 * N]);
  } else {
    throw new Error(`Unsupported boundaryCondition: ${boundaryCondition}`);
  }

  const freeDofs = [];
  for (let d = 0; d < totalDofs; d += 1) {
    if (!fixedSet.has(d)) freeDofs.push(d);
  }
  if (freeDofs.length === 0) {
    throw new Error('All beam DOFs are constrained; no free DOFs to solve');
  }

  const Kred = freeDofs.map((rDof) => freeDofs.map((cDof) => K[rDof][cDof]));
  const Fred = freeDofs.map((rDof) => F[rDof]);

  const { solution: uRed, maxResidual } = solveLinearSystemGaussian(Kred, Fred);

  const uGlobal = new Float64Array(totalDofs);
  for (let idx = 0; idx < freeDofs.length; idx += 1) {
    uGlobal[freeDofs[idx]] = uRed[idx];
  }

  // Compute support reactions {R} = [K]{u} - {F}
  const reactions = new Float64Array(totalDofs);
  for (let i = 0; i < totalDofs; i += 1) {
    let ku = 0;
    for (let j = 0; j < totalDofs; j += 1) {
      ku += K[i][j] * uGlobal[j];
    }
    reactions[i] = ku - F[i];
  }

  const nodes = [];
  let maxAbsDeflection = 0;
  let totalForceEquilibrium = 0;
  for (let nIdx = 0; nIdx < numNodes; nIdx += 1) {
    const w = uGlobal[2 * nIdx];
    const theta = uGlobal[2 * nIdx + 1];
    if (Math.abs(w) > maxAbsDeflection) maxAbsDeflection = Math.abs(w);
    totalForceEquilibrium += F[2 * nIdx] + (fixedSet.has(2 * nIdx) ? reactions[2 * nIdx] : 0);
    nodes.push({
      node: nIdx,
      x: nIdx * Le,
      deflection: w,
      rotationRad: theta,
      reactionForce: fixedSet.has(2 * nIdx) ? reactions[2 * nIdx] : 0,
      reactionMoment: fixedSet.has(2 * nIdx + 1) ? reactions[2 * nIdx + 1] : 0,
    });
  }

  const tipDeflection = uGlobal[2 * N];
  const tipRotationRad = uGlobal[2 * N + 1];

  // Exact analytical closed-form verification when standard cantilever load case applies
  let analyticalReference = null;
  if (bc === 'CANTILEVER' && pointLoads.length === 0 && nodalMoments.length === 0) {
    const exactTipDeflection =
      (appliedTipLoad * Math.pow(L, 3)) / (3.0 * EI) +
      (q * Math.pow(L, 4)) / (8.0 * EI);
    const exactTipRotation =
      (appliedTipLoad * Math.pow(L, 2)) / (2.0 * EI) +
      (q * Math.pow(L, 3)) / (6.0 * EI);
    const absError = Math.abs(tipDeflection - exactTipDeflection);
    const relError = Math.abs(exactTipDeflection) > 0
      ? absError / Math.abs(exactTipDeflection)
      : absError;
    analyticalReference = {
      case: 'CANTILEVER_EXACT_EULER_BERNOULLI',
      exactTipDeflection,
      exactTipRotation,
      tipDeflectionAbsError: absError,
      tipDeflectionRelError: relError,
      within1e9Tolerance: absError < 1e-9,
    };
  }

  return {
    ok: maxResidual < 1e-7 && (analyticalReference ? analyticalReference.within1e9Tolerance : true),
    length: L,
    youngsModulus: E,
    areaMomentOfInertia: I,
    flexuralRigidityEI: EI,
    numElements: N,
    totalDofs,
    freeDofCount: freeDofs.length,
    boundaryCondition: bc,
    tipDeflection,
    tipRotationRad,
    maxAbsDeflection,
    linearSolverMaxResidual: maxResidual,
    forceEquilibriumResidual: totalForceEquilibrium,
    analyticalReference,
    nodes,
  };
}

/**
 * Computes Reynolds number, Swamee-Jain explicit friction seed, Newton-Raphson refined
 * implicit Colebrook-White Darcy friction factor f, and Darcy-Weisbach head loss h_f.
 */
export function solveDarcyWeisbachPipe({
  flowRateM3s,
  lengthM,
  diameterM,
  roughnessM,
  kinematicViscosityM2s = 1.004e-6,
  gravity = GRAVITY_M_S2,
}) {
  const Q = Number(flowRateM3s);
  const L = Number(lengthM);
  const D = Number(diameterM);
  const eps = Number(roughnessM);
  const nu = Number(kinematicViscosityM2s);
  const g = Number(gravity);

  if (!(L > 0) || !(D > 0) || !(eps >= 0) || !(nu > 0) || !(g > 0) || !Number.isFinite(Q)) {
    throw new RangeError('Invalid pipe hydraulic parameters');
  }

  const area = (Math.PI * D * D) / 4.0;
  const absQ = Math.abs(Q);
  const signQ = Q >= 0 ? 1 : -1;
  const velocity = absQ / area;
  const reynolds = (velocity * D) / nu;
  const relRoughness = eps / D;

  if (absQ === 0 || reynolds === 0) {
    return {
      flowRateM3s: 0,
      velocityMs: 0,
      reynoldsNumber: 0,
      regime: 'STATIC',
      swameeJainSeedF: 0,
      darcyFrictionFactorF: 0,
      colebrookResidual: 0,
      signedHeadLossM: 0,
      absHeadLossM: 0,
      derivativeDhDq: (128.0 * nu * L) / (Math.PI * g * Math.pow(D, 4)),
    };
  }

  let regime;
  let fSeed;
  let f;
  let colebrookResidual = 0;
  let dhDq;

  if (reynolds < 2300.0) {
    regime = 'LAMINAR';
    fSeed = 64.0 / reynolds;
    f = fSeed;
    // In laminar flow, h_f = (128 * nu * L / (pi * g * D^4)) * Q
    const rLam = (128.0 * nu * L) / (Math.PI * g * Math.pow(D, 4));
    const absHf = rLam * absQ;
    dhDq = rLam;
    return {
      flowRateM3s: Q,
      velocityMs: signQ * velocity,
      reynoldsNumber: reynolds,
      regime,
      swameeJainSeedF: fSeed,
      darcyFrictionFactorF: f,
      colebrookResidual: 0,
      signedHeadLossM: signQ * absHf,
      absHeadLossM: absHf,
      derivativeDhDq: dhDq,
    };
  }

  regime = reynolds < 4000.0 ? 'TRANSITIONAL_TURBULENT' : 'TURBULENT';
  const sjTerm = relRoughness / 3.7 + 5.74 / Math.pow(reynolds, 0.9);
  const log10Sj = Math.log10(sjTerm);
  fSeed = 0.25 / (log10Sj * log10Sj);

  // Newton-Raphson on x = 1 / sqrt(f):
  // g(x) = x + 2 * log10(eps/(3.7*D) + 2.51*x/Re) = 0
  let x = 1.0 / Math.sqrt(fSeed);
  const aTerm = relRoughness / 3.7;
  const bTerm = 2.51 / reynolds;
  const twoOverLn10 = 2.0 / Math.LN10;

  for (let iter = 0; iter < 25; iter += 1) {
    const inner = aTerm + bTerm * x;
    const gx = x + 2.0 * Math.log10(inner);
    colebrookResidual = Math.abs(gx);
    if (colebrookResidual < 1e-14) break;
    const dgx = 1.0 + (twoOverLn10 * bTerm) / inner;
    x -= gx / dgx;
  }

  f = 1.0 / (x * x);
  const absHeadLoss = f * (L / D) * ((velocity * velocity) / (2.0 * g));
  const resistanceK = (8.0 * f * L) / (Math.PI * Math.PI * g * Math.pow(D, 5));
  const rLamFloor = (128.0 * nu * L) / (Math.PI * g * Math.pow(D, 4));
  dhDq = Math.max(2.0 * resistanceK * absQ, rLamFloor);

  return {
    flowRateM3s: Q,
    velocityMs: signQ * velocity,
    reynoldsNumber: reynolds,
    regime,
    swameeJainSeedF: fSeed,
    darcyFrictionFactorF: f,
    colebrookResidual,
    signedHeadLossM: signQ * absHeadLoss,
    absHeadLossM: absHeadLoss,
    derivativeDhDq: dhDq,
  };
}

/**
 * Hardy-Cross Iterative Closed-Loop Pipe Network Flow-Balancing Solver.
 *
 * Balances flow rates Q_p across coupled closed loops such that nodal continuity is preserved
 * identically at every step and closed-loop head loss sum(h_f) -> 0 around every loop.
 */
export function solveHardyCrossNetwork({
  pipes,
  loops,
  kinematicViscosityM2s = 1.004e-6,
  toleranceM = 1e-10,
  maxIterations = 200,
  relaxation = 1.0,
}) {
  if (!Array.isArray(pipes) || pipes.length === 0 || !Array.isArray(loops) || loops.length === 0) {
    throw new RangeError('pipes and loops must be non-empty arrays');
  }

  const pipeMap = new Map();
  for (const p of pipes) {
    const id = String(p.id);
    pipeMap.set(id, {
      id,
      lengthM: Number(p.lengthM ?? p.length),
      diameterM: Number(p.diameterM ?? p.diameter),
      roughnessM: Number(p.roughnessM ?? p.roughness ?? 4.5e-5),
      flowRateM3s: Number(p.initialFlowM3s ?? p.initialFlow),
    });
  }

  for (const loop of loops) {
    if (!Array.isArray(loop.members) || loop.members.length < 2) {
      throw new RangeError(`Loop ${loop.loopId} must contain at least 2 pipes`);
    }
    for (const m of loop.members) {
      if (!pipeMap.has(String(m.pipeId))) {
        throw new Error(`Loop ${loop.loopId} references unknown pipe ${m.pipeId}`);
      }
      if (m.direction !== 1 && m.direction !== -1) {
        throw new RangeError(`Pipe direction in loop ${loop.loopId} must be +1 or -1`);
      }
    }
  }

  let converged = false;
  let iterations = 0;
  let maxLoopHeadLossResidualM = Infinity;

  for (let iter = 1; iter <= maxIterations; iter += 1) {
    iterations = iter;
    maxLoopHeadLossResidualM = 0;

    // Pre-check loop residuals before applying corrections
    const loopResiduals = [];
    const loopDenominators = [];

    for (const loop of loops) {
      let sumHf = 0;
      let sumDhDq = 0;
      for (const member of loop.members) {
        const p = pipeMap.get(String(member.pipeId));
        const hyd = solveDarcyWeisbachPipe({
          flowRateM3s: p.flowRateM3s,
          lengthM: p.lengthM,
          diameterM: p.diameterM,
          roughnessM: p.roughnessM,
          kinematicViscosityM2s,
        });
        sumHf += member.direction * hyd.signedHeadLossM;
        sumDhDq += hyd.derivativeDhDq;
      }
      loopResiduals.push(sumHf);
      loopDenominators.push(sumDhDq);
      if (Math.abs(sumHf) > maxLoopHeadLossResidualM) {
        maxLoopHeadLossResidualM = Math.abs(sumHf);
      }
    }

    if (maxLoopHeadLossResidualM <= toleranceM) {
      converged = true;
      break;
    }

    // Apply cyclic flow corrections deltaQ_l (preserves nodal mass conservation identically)
    for (let lIdx = 0; lIdx < loops.length; lIdx += 1) {
      const loop = loops[lIdx];
      // Re-evaluate on latest pipe flows (Gauss-Seidel acceleration for shared center pipes)
      let sumHf = 0;
      let sumDhDq = 0;
      for (const member of loop.members) {
        const p = pipeMap.get(String(member.pipeId));
        const hyd = solveDarcyWeisbachPipe({
          flowRateM3s: p.flowRateM3s,
          lengthM: p.lengthM,
          diameterM: p.diameterM,
          roughnessM: p.roughnessM,
          kinematicViscosityM2s,
        });
        sumHf += member.direction * hyd.signedHeadLossM;
        sumDhDq += hyd.derivativeDhDq;
      }
      const deltaQ = -relaxation * (sumHf / sumDhDq);
      for (const member of loop.members) {
        const p = pipeMap.get(String(member.pipeId));
        p.flowRateM3s += member.direction * deltaQ;
      }
    }
  }

  // Final converged hydraulic state
  const finalPipes = [];
  for (const p of pipeMap.values()) {
    const hyd = solveDarcyWeisbachPipe({
      flowRateM3s: p.flowRateM3s,
      lengthM: p.lengthM,
      diameterM: p.diameterM,
      roughnessM: p.roughnessM,
      kinematicViscosityM2s,
    });
    finalPipes.push({
      id: p.id,
      lengthM: p.lengthM,
      diameterM: p.diameterM,
      roughnessM: p.roughnessM,
      ...hyd,
    });
  }

  const finalPipeMap = new Map(finalPipes.map((fp) => [fp.id, fp]));
  const finalLoops = loops.map((loop, idx) => {
    let loopHeadLossSumM = 0;
    for (const member of loop.members) {
      const fp = finalPipeMap.get(String(member.pipeId));
      loopHeadLossSumM += member.direction * fp.signedHeadLossM;
    }
    return {
      loopId: String(loop.loopId ?? `LOOP-${idx + 1}`),
      headLossResidualM: loopHeadLossSumM,
      absHeadLossResidualM: Math.abs(loopHeadLossSumM),
    };
  });

  maxLoopHeadLossResidualM = finalLoops.reduce(
    (mx, l) => Math.max(mx, l.absHeadLossResidualM),
    0,
  );
  converged = maxLoopHeadLossResidualM <= Math.max(toleranceM, 1e-7);

  return {
    ok: converged && maxLoopHeadLossResidualM < 1e-7,
    converged,
    iterations,
    maxLoopHeadLossResidualM,
    pipes: finalPipes,
    loops: finalLoops,
  };
}

/**
 * Lanczos approximation (g = 7, n = 9) for the Euler Gamma Function Gamma(z) on z > 0,
 * accurate to ~15 significant digits.
 */
export function lanczosGamma(z) {
  const val = Number(z);
  if (!(val > 0) || !Number.isFinite(val)) {
    throw new RangeError(`lanczosGamma requires finite z > 0 (got ${z})`);
  }

  const p = [
     0.99999999999980993,
   676.5203681218851,
 -1259.1392167224028,
   771.32342877765313,
  -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
     9.9843695780195716e-6,
     1.5056327351493116e-7,
  ];

  if (val < 0.5) {
    return Math.PI / (Math.sin(Math.PI * val) * lanczosGamma(1.0 - val));
  }

  const zm1 = val - 1.0;
  let x = p[0];
  for (let i = 1; i < p.length; i += 1) {
    x += p[i] / (zm1 + i);
  }
  const t = zm1 + 7.5;
  return Math.sqrt(2.0 * Math.PI) * Math.pow(t, zm1 + 0.5) * Math.exp(-t) * x;
}

/**
 * 2-Parameter Weibull Reliability, Hazard Rate, Exact Gamma MTBF, B10 Life
 * & Age-Based Preventive Maintenance Optimization Engine.
 */
export function solveWeibullReliability({
  beta,
  eta,
  missionTime,
  preventiveCost = 1000,
  unplannedFailureCost = 5500,
}) {
  const shapeBeta = Number(beta);
  const scaleEta = Number(eta);
  const t = Number(missionTime ?? eta * 0.5);

  if (!(shapeBeta > 0) || !(scaleEta > 0) || !(t >= 0)) {
    throw new RangeError('Invalid Weibull parameters: beta > 0, eta > 0, missionTime >= 0 required');
  }

  const survivalAtT = Math.exp(-Math.pow(t / scaleEta, shapeBeta));
  const cumulativeFailureAtT = 1.0 - survivalAtT;
  const hazardRateAtT = t === 0
    ? (shapeBeta < 1 ? Infinity : (shapeBeta === 1 ? 1.0 / scaleEta : 0.0))
    : (shapeBeta / scaleEta) * Math.pow(t / scaleEta, shapeBeta - 1.0);
  const pdfAtT = hazardRateAtT === Infinity ? Infinity : hazardRateAtT * survivalAtT;

  const g1 = lanczosGamma(1.0 + 1.0 / shapeBeta);
  const g2 = lanczosGamma(1.0 + 2.0 / shapeBeta);
  const mtbf = scaleEta * g1;
  const variance = scaleEta * scaleEta * Math.max(0, g2 - g1 * g1);
  const stdDev = Math.sqrt(variance);

  const bLife = (failurePercent) => {
    const q = failurePercent / 100.0;
    return scaleEta * Math.pow(-Math.log(1.0 - q), 1.0 / shapeBeta);
  };

  const b01Life = bLife(1);
  const b10Life = bLife(10);
  const b50MedianLife = bLife(50);

  const failureRegime = shapeBeta < 0.999999
    ? 'INFANT_MORTALITY_DECREASING_HAZARD'
    : (shapeBeta > 1.000001 ? 'WEAR_OUT_INCREASING_HAZARD' : 'RANDOM_CONSTANT_HAZARD');

  // Optimal age-based preventive replacement interval T_pm* when beta > 1 and C_f > C_p
  let optimalPreventiveInterval = null;
  let optimalExpectedCostRate = null;
  const Cp = Number(preventiveCost);
  const Cf = Number(unplannedFailureCost);

  if (shapeBeta > 1.05 && Cf > Cp && Cp > 0) {
    // 8-point Gauss-Legendre quadrature nodes & weights on [-1, 1] for expected cycle length integral_0^T R(u) du
    const glNodes = [
      -0.9602898564975363, -0.7966664774136267, -0.5255324099163290, -0.1834346424956498,
       0.1834346424956498,  0.5255324099163290,  0.7966664774136267,  0.9602898564975363,
    ];
    const glWeights = [
      0.1012285362903763, 0.2223810344533745, 0.3137066458778873, 0.3626837833783620,
      0.3626837833783620, 0.3137066458778873, 0.2223810344533745, 0.1012285362903763,
    ];

    const integrateSurvival = (T) => {
      const subIntervals = 16;
      const h = T / subIntervals;
      let total = 0;
      for (let s = 0; s < subIntervals; s += 1) {
        const a = s * h;
        const mid = a + 0.5 * h;
        const half = 0.5 * h;
        let sub = 0;
        for (let k = 0; k < 8; k += 1) {
          const u = mid + half * glNodes[k];
          sub += glWeights[k] * Math.exp(-Math.pow(u / scaleEta, shapeBeta));
        }
        total += half * sub;
      }
      return total;
    };

    const costRate = (T) => {
      const rT = Math.exp(-Math.pow(T / scaleEta, shapeBeta));
      const expectedCost = Cp * rT + Cf * (1.0 - rT);
      const expectedCycle = integrateSurvival(T);
      return expectedCost / expectedCycle;
    };

    // Golden-section search on [0.02 * eta, 3.0 * eta]
    let a = 0.02 * scaleEta;
    let b = 3.0 * scaleEta;
    const invPhi = (Math.sqrt(5) - 1) / 2;
    let c = b - invPhi * (b - a);
    let d = a + invPhi * (b - a);
    let fc = costRate(c);
    let fd = costRate(d);

    for (let iter = 0; iter < 60; iter += 1) {
      if (fc < fd) {
        b = d;
        d = c;
        fd = fc;
        c = b - invPhi * (b - a);
        fc = costRate(c);
      } else {
        a = c;
        c = d;
        fc = fd;
        d = a + invPhi * (b - a);
        fd = costRate(d);
      }
    }

    const candidateT = 0.5 * (a + b);
    const candidateRate = costRate(candidateT);
    const runToFailureRate = Cf / mtbf;
    if (candidateRate < runToFailureRate) {
      optimalPreventiveInterval = candidateT;
      optimalExpectedCostRate = candidateRate;
    }
  }

  const b10SurvivalCheck = Math.exp(-Math.pow(b10Life / scaleEta, shapeBeta));

  return {
    ok: mtbf > 0 && Math.abs(b10SurvivalCheck - 0.90) < 1e-12,
    beta: shapeBeta,
    eta: scaleEta,
    missionTime: t,
    failureRegime,
    survivalReliabilityRt: survivalAtT,
    cumulativeFailureFt: cumulativeFailureAtT,
    hazardRateHt: hazardRateAtT,
    pdfFt: pdfAtT,
    mtbf,
    stdDev,
    variance,
    b01Life,
    b10Life,
    b50MedianLife,
    optimalPreventiveInterval,
    optimalExpectedCostRate,
  };
}

/**
 * Combined Engineering Suite Entry Point (FEA + Hardy-Cross Hydraulics + Weibull Reliability).
 */
export function runFeaHydraulicsWeibullEngine(input = {}) {
  const fea = solveEulerBernoulliBeamFea(
    input.fea ?? {
      length: 4.5,
      youngsModulus: 210e9,
      areaMomentOfInertia: 8.5e-5,
      numElements: 16,
      boundaryCondition: 'CANTILEVER',
      tipLoad: 12_500,
    },
  );

  const hydraulics = solveHardyCrossNetwork(
    input.hydraulics ?? {
      pipes: [
        { id: 'P1', lengthM: 400, diameterM: 0.30, roughnessM: 4.5e-5, initialFlowM3s: 0.11 },
        { id: 'P2', lengthM: 300, diameterM: 0.20, roughnessM: 4.5e-5, initialFlowM3s: 0.04 },
        { id: 'P3', lengthM: 500, diameterM: 0.25, roughnessM: 4.5e-5, initialFlowM3s: 0.09 },
        { id: 'P4', lengthM: 400, diameterM: 0.20, roughnessM: 4.5e-5, initialFlowM3s: 0.07 },
        { id: 'P5', lengthM: 500, diameterM: 0.25, roughnessM: 4.5e-5, initialFlowM3s: 0.05 },
      ],
      loops: [
        {
          loopId: 'LOOP-WEST',
          members: [
            { pipeId: 'P1', direction: 1 },
            { pipeId: 'P2', direction: 1 },
            { pipeId: 'P3', direction: -1 },
          ],
        },
        {
          loopId: 'LOOP-EAST',
          members: [
            { pipeId: 'P4', direction: 1 },
            { pipeId: 'P5', direction: -1 },
            { pipeId: 'P2', direction: -1 },
          ],
        },
      ],
    },
  );

  const weibull = solveWeibullReliability(
    input.weibull ?? {
      beta: 2.4,
      eta: 18_000,
      missionTime: 8_000,
      preventiveCost: 1_200,
      unplannedFailureCost: 7_500,
    },
  );

  return {
    ok: fea.ok && hydraulics.ok && weibull.ok,
    engine: 'FEA_HYDRAULICS_WEIBULL',
    fea,
    hydraulics,
    weibull,
  };
}
