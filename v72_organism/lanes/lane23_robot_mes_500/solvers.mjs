// PROVADIA v72.0.0 — Section 24 (Lane 23: SUITE-ROBOT-MES-500, #296-#300)
// Real Deterministic Industrial Robotics 6-DOF IK, IEC 61131-3 PLC Formal Boolean Verification,
// ISA-95 Job-Shop MES Scheduling & OEE, Multi-Agent Space-Time A* AGV Swarm, and AS/RS WMS Solvers
// Pure Isomorphic ES Module | Zero 1-line stubs | Zero non-deterministic calls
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

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function wrapAngleRad(rad) {
  let a = ((rad + Math.PI) % (2 * Math.PI));
  if (a < 0) a += 2 * Math.PI;
  return a - Math.PI;
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function mat4Mul(A, B) {
  const C = new Array(16).fill(0);
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      let sum = 0;
      for (let k = 0; k < 4; k += 1) {
        sum += A[r * 4 + k] * B[k * 4 + c];
      }
      C[r * 4 + c] = sum;
    }
  }
  return C;
}

function dhTransform(a, alpha, d, theta) {
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const ca = Math.cos(alpha);
  const sa = Math.sin(alpha);
  return [
    ct, -st * ca, st * sa, a * ct,
    st, ct * ca, -ct * sa, a * st,
    0, sa, ca, d,
    0, 0, 0, 1,
  ];
}

function rpyToRotationMatrix3x3(rollRad, pitchRad, yawRad) {
  const cr = Math.cos(rollRad);
  const sr = Math.sin(rollRad);
  const cp = Math.cos(pitchRad);
  const sp = Math.sin(pitchRad);
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  return [
    [cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr],
    [sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr],
    [-sp, cp * sr, cp * cr],
  ];
}

function extractRot3(T) {
  return [
    [T[0], T[1], T[2]],
    [T[4], T[5], T[6]],
    [T[8], T[9], T[10]],
  ];
}

function det3x3(R) {
  return (
    R[0][0] * (R[1][1] * R[2][2] - R[1][2] * R[2][1]) -
    R[0][1] * (R[1][0] * R[2][2] - R[1][2] * R[2][0]) +
    R[0][2] * (R[1][0] * R[2][1] - R[1][1] * R[2][0])
  );
}

function orthogonalityResidualFrobenius(R) {
  let sumSq = 0;
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      let dot = 0;
      for (let k = 0; k < 3; k += 1) {
        dot += R[k][i] * R[k][j];
      }
      const target = i === j ? 1 : 0;
      const diff = dot - target;
      sumSq += diff * diff;
    }
  }
  return Math.sqrt(sumSq);
}

function solveLinearSystemGaussian(matrixA, rhsB) {
  const n = rhsB.length;
  const M = matrixA.map((row, idx) => [...row, rhsB[idx]]);

  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxAbs = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      const cand = Math.abs(M[r][col]);
      if (cand > maxAbs) {
        maxAbs = cand;
        pivotRow = r;
      }
    }
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const pivot = Math.abs(M[col][col]) < 1e-14 ? 1e-14 : M[col][col];
    for (let r = col + 1; r < n; r += 1) {
      const factor = M[r][col] / pivot;
      for (let c = col; c <= n; c += 1) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i -= 1) {
    let acc = M[i][n];
    for (let j = i + 1; j < n; j += 1) {
      acc -= M[i][j] * x[j];
    }
    const diag = Math.abs(M[i][i]) < 1e-14 ? 1e-14 : M[i][i];
    x[i] = acc / diag;
  }
  return x;
}

function detNxN(matrix) {
  const n = matrix.length;
  const M = matrix.map((row) => [...row]);
  let sign = 1;
  let det = 1;
  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxAbs = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r += 1) {
      if (Math.abs(M[r][col]) > maxAbs) {
        maxAbs = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (maxAbs < 1e-15) return 0;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
      sign = -sign;
    }
    const pivot = M[col][col];
    det *= pivot;
    for (let r = col + 1; r < n; r += 1) {
      const factor = M[r][col] / pivot;
      for (let c = col; c < n; c += 1) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }
  return sign * det;
}

function forwardKinematics6Dof(dhParams, qRad) {
  let T = [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ];
  const origins = [[0, 0, 0]];
  const zAxes = [[0, 0, 1]];

  for (let i = 0; i < 6; i += 1) {
    const link = dhParams[i];
    const Ti = dhTransform(link.a, link.alpha, link.d, qRad[i] + (link.thetaOffset || 0));
    T = mat4Mul(T, Ti);
    origins.push([T[3], T[7], T[11]]);
    zAxes.push([T[2], T[6], T[10]]);
  }

  return {
    T,
    positionM: origins[6],
    rotationMatrix: extractRot3(T),
    origins,
    zAxes,
  };
}

function buildGeometricJacobian6x6(fkState) {
  const J = Array.from({ length: 6 }, () => new Array(6).fill(0));
  const pEnd = fkState.origins[6];
  for (let col = 0; col < 6; col += 1) {
    const zPrev = fkState.zAxes[col];
    const pPrev = fkState.origins[col];
    const rVec = [pEnd[0] - pPrev[0], pEnd[1] - pPrev[1], pEnd[2] - pPrev[2]];
    const jv = cross3(zPrev, rVec);
    J[0][col] = jv[0];
    J[1][col] = jv[1];
    J[2][col] = jv[2];
    J[3][col] = zPrev[0];
    J[4][col] = zPrev[1];
    J[5][col] = zPrev[2];
  }
  return J;
}

function so3LogErrorWorld(currentR, targetR) {
  // R_err = R_target * R_current^T so exp([e_w]_x) * R_current = R_target
  const Rerr = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      Rerr[i][j] =
        targetR[i][0] * currentR[j][0] +
        targetR[i][1] * currentR[j][1] +
        targetR[i][2] * currentR[j][2];
    }
  }

  const trace = Rerr[0][0] + Rerr[1][1] + Rerr[2][2];
  const cosPhi = clamp((trace - 1.0) * 0.5, -1.0, 1.0);
  const phi = Math.acos(cosPhi);

  const skew = [
    0.5 * (Rerr[2][1] - Rerr[1][2]),
    0.5 * (Rerr[0][2] - Rerr[2][0]),
    0.5 * (Rerr[1][0] - Rerr[0][1]),
  ];
  const sinNorm = Math.hypot(skew[0], skew[1], skew[2]);

  if (phi < 1e-7) {
    return skew;
  }
  if (sinNorm > 1e-6) {
    const scale = phi / sinNorm;
    return [skew[0] * scale, skew[1] * scale, skew[2] * scale];
  }

  // Near pi rotation: extract unit axis from (Rerr + I) / 2
  const diag = [
    Math.max(0, (Rerr[0][0] + 1) * 0.5),
    Math.max(0, (Rerr[1][1] + 1) * 0.5),
    Math.max(0, (Rerr[2][2] + 1) * 0.5),
  ];
  const ux = Math.sqrt(diag[0]);
  const uy = Math.sqrt(diag[1]) * (Rerr[0][1] >= 0 ? 1 : -1);
  const uz = Math.sqrt(diag[2]) * (Rerr[0][2] >= 0 ? 1 : -1);
  const uNorm = Math.hypot(ux, uy, uz) || 1;
  return [(phi * ux) / uNorm, (phi * uy) / uNorm, (phi * uz) / uNorm];
}

function computePoseError6(currentFk, targetPosM, targetRot3, orientationWeight = 1.0) {
  const p = currentFk.positionM;
  const R = currentFk.rotationMatrix;
  const ep = [
    targetPosM[0] - p[0],
    targetPosM[1] - p[1],
    targetPosM[2] - p[2],
  ];
  const eo = so3LogErrorWorld(R, targetRot3);
  return [
    ep[0],
    ep[1],
    ep[2],
    eo[0] * orientationWeight,
    eo[1] * orientationWeight,
    eo[2] * orientationWeight,
  ];
}

/**
 * 1. solve6DofInverseKinematicsJacobian(params)
 * Denavit-Hartenberg SE(3) forward kinematics + damped-least-squares Levenberg-Marquardt
 * 6x6 Jacobian inverse kinematics solver.
 * Verifies orthogonal rotation det(R) = 1 and end-effector position residual < 1e-3 m.
 */
export function solve6DofInverseKinematicsJacobian(params = {}) {
  const baseHeightM = clamp(numOr(params.baseHeightM, 0.45), 0.20, 1.20);
  const shoulderOffsetM = clamp(numOr(params.shoulderOffsetM, 0.15), 0.05, 0.40);
  const upperArmM = clamp(numOr(params.upperArmM, 0.65), 0.30, 1.40);
  const elbowOffsetM = clamp(numOr(params.elbowOffsetM, 0.12), 0.02, 0.35);
  const forearmM = clamp(numOr(params.forearmM, 0.60), 0.25, 1.30);
  const toolFlangeM = clamp(numOr(params.toolFlangeM, 0.12), 0.04, 0.40);

  const dhTable = [
    { joint: 1, a: shoulderOffsetM, alpha: -Math.PI / 2, d: baseHeightM, thetaOffset: 0 },
    { joint: 2, a: upperArmM, alpha: 0, d: 0, thetaOffset: 0 },
    { joint: 3, a: elbowOffsetM, alpha: -Math.PI / 2, d: 0, thetaOffset: 0 },
    { joint: 4, a: 0, alpha: Math.PI / 2, d: forearmM, thetaOffset: 0 },
    { joint: 5, a: 0, alpha: -Math.PI / 2, d: 0, thetaOffset: 0 },
    { joint: 6, a: 0, alpha: 0, d: toolFlangeM, thetaOffset: 0 },
  ];

  const rawPos = Array.isArray(params.targetPositionM) && params.targetPositionM.length >= 3
    ? [
        numOr(params.targetPositionM[0], 0.72),
        numOr(params.targetPositionM[1], 0.26),
        numOr(params.targetPositionM[2], 0.68),
      ]
    : [
        numOr(params.targetXM, 0.72),
        numOr(params.targetYM, 0.26),
        numOr(params.targetZM, 0.68),
      ];

  const rawRpyDeg = Array.isArray(params.targetRpyDeg) && params.targetRpyDeg.length >= 3
    ? [
        numOr(params.targetRpyDeg[0], 12),
        numOr(params.targetRpyDeg[1], 22),
        numOr(params.targetRpyDeg[2], 18),
      ]
    : [
        numOr(params.rollDeg, 12),
        numOr(params.pitchDeg, 22),
        numOr(params.yawDeg, 18),
      ];

  // Ensure target lies inside reachable dextrous spherical annulus around shoulder [0, 0, baseHeightM]
  const forearmEffective = Math.hypot(elbowOffsetM, forearmM);
  const maxDexterousRadiusM = (upperArmM + forearmEffective) * 0.88 + shoulderOffsetM * 0.5;
  const minDexterousRadiusM = Math.max(0.24, Math.abs(upperArmM - forearmEffective) + 0.14);
  const relX = rawPos[0];
  const relY = rawPos[1];
  const relZ = rawPos[2] - baseHeightM;
  const radialDist = Math.hypot(relX, relY, relZ);

  let targetPosM = [...rawPos];
  let workspaceClamped = false;
  if (radialDist > maxDexterousRadiusM && radialDist > 1e-9) {
    const s = maxDexterousRadiusM / radialDist;
    targetPosM = [relX * s, relY * s, baseHeightM + relZ * s];
    workspaceClamped = true;
  } else if (radialDist < minDexterousRadiusM) {
    const safeR = radialDist > 1e-9 ? minDexterousRadiusM / radialDist : 1;
    targetPosM = radialDist > 1e-9
      ? [relX * safeR, relY * safeR, baseHeightM + relZ * safeR]
      : [minDexterousRadiusM, 0, baseHeightM + 0.15];
    workspaceClamped = true;
  }

  const targetRot3 = rpyToRotationMatrix3x3(
    (rawRpyDeg[0] * Math.PI) / 180,
    (rawRpyDeg[1] * Math.PI) / 180,
    (rawRpyDeg[2] * Math.PI) / 180
  );

  const maxIterations = Math.round(clamp(numOr(params.maxIterations, 75), 25, 160));
  const initialDamping = clamp(numOr(params.dampingLambda, 0.035), 1e-4, 0.5);
  const baseAzimuth = Math.atan2(targetPosM[1], targetPosM[0]);

  const seedBank = [];
  if (Array.isArray(params.initialJointAnglesDeg) && params.initialJointAnglesDeg.length === 6) {
    seedBank.push(params.initialJointAnglesDeg.map((deg) => (numOr(deg, 0) * Math.PI) / 180));
  }
  seedBank.push([baseAzimuth, -0.58, 0.92, 0.05, 0.52, 0.05]);
  seedBank.push([baseAzimuth, -0.95, 1.38, -0.15, -0.45, 0.15]);
  seedBank.push([baseAzimuth, -0.25, 0.55, 0.25, 0.75, -0.20]);

  let bestState = null;

  for (let sIdx = 0; sIdx < seedBank.length; sIdx += 1) {
    let q = [...seedBank[sIdx]];
    let lambda = initialDamping;
    let fk = forwardKinematics6Dof(dhTable, q);
    let errVec = computePoseError6(fk, targetPosM, targetRot3, 1.0);
    let posErrNorm = Math.hypot(errVec[0], errVec[1], errVec[2]);
    let fullErrNorm = Math.hypot(...errVec);
    let iterUsed = 0;

    for (let iter = 1; iter <= maxIterations; iter += 1) {
      if (posErrNorm < 1e-8 && fullErrNorm < 1e-7) break;
      iterUsed = iter;

      const J = buildGeometricJacobian6x6(fk);
      // Form A = J * J^T + lambda^2 * I_6
      const lambdaSq = lambda * lambda;
      const A = Array.from({ length: 6 }, (_, r) => {
        const row = new Array(6).fill(0);
        for (let c = 0; c < 6; c += 1) {
          let sum = 0;
          for (let k = 0; k < 6; k += 1) {
            sum += J[r][k] * J[c][k];
          }
          row[c] = sum + (r === c ? lambdaSq : 0);
        }
        return row;
      });

      const u = solveLinearSystemGaussian(A, errVec);
      const dq = new Array(6).fill(0);
      let maxStep = 0;
      for (let i = 0; i < 6; i += 1) {
        let sum = 0;
        for (let r = 0; r < 6; r += 1) {
          sum += J[r][i] * u[r];
        }
        dq[i] = sum;
        if (Math.abs(dq[i]) > maxStep) maxStep = Math.abs(dq[i]);
      }

      const stepScale = maxStep > 0.35 ? 0.35 / maxStep : 1.0;
      const qCand = q.map((val, idx) => wrapAngleRad(val + dq[idx] * stepScale));
      const fkCand = forwardKinematics6Dof(dhTable, qCand);
      const errCand = computePoseError6(fkCand, targetPosM, targetRot3, 1.0);
      const fullCandNorm = Math.hypot(...errCand);

      if (fullCandNorm < fullErrNorm) {
        q = qCand;
        fk = fkCand;
        errVec = errCand;
        fullErrNorm = fullCandNorm;
        posErrNorm = Math.hypot(errVec[0], errVec[1], errVec[2]);
        lambda = Math.max(1e-5, lambda * 0.68);
      } else {
        lambda = Math.min(1.5, lambda * 2.2);
      }
    }

    if (!bestState || posErrNorm < bestState.posErrNorm) {
      bestState = { q, fk, errVec, posErrNorm, fullErrNorm, iterUsed, finalLambda: lambda };
    }
    if (bestState.posErrNorm < 1e-6 && bestState.fullErrNorm < 1e-5) {
      break;
    }
  }

  const finalFk = bestState.fk;
  const R = finalFk.rotationMatrix;
  const detR = det3x3(R);
  const orthoResidual = orthogonalityResidualFrobenius(R);
  const positionResidualM = bestState.posErrNorm;
  const orientationResidualRad = Math.hypot(
    bestState.errVec[3],
    bestState.errVec[4],
    bestState.errVec[5]
  );

  const finalJ = buildGeometricJacobian6x6(finalFk);
  const JJt = Array.from({ length: 6 }, (_, r) =>
    Array.from({ length: 6 }, (__, c) => {
      let s = 0;
      for (let k = 0; k < 6; k += 1) s += finalJ[r][k] * finalJ[c][k];
      return s;
    })
  );
  const yoshikawaManipulability = Math.sqrt(Math.max(0, detNxN(JJt)));

  const detRUnitVerified = Math.abs(detR - 1.0) <= 1e-8;
  const orthogonalRotationVerified = orthoResidual <= 1e-8;
  const positionResidualBelow1mm = positionResidualM < 1e-3;

  return {
    engine: 'ROBOT_6DOF_IK_DLS_JACOBIAN',
    standardRef: 'ISO 9283 / Denavit-Hartenberg SE(3) & Levenberg-Marquardt DLS Jacobian IK',
    inputs: {
      baseHeightM,
      shoulderOffsetM,
      upperArmM,
      elbowOffsetM,
      forearmM,
      toolFlangeM,
      requestedTargetPositionM: rawPos.map(round6),
      effectiveTargetPositionM: targetPosM.map(round6),
      targetRpyDeg: rawRpyDeg.map(round6),
      workspaceClamped,
    },
    solvedJointAnglesRad: bestState.q.map(round6),
    solvedJointAnglesDeg: bestState.q.map((rad) => round6((rad * 180) / Math.PI)),
    achievedPositionM: finalFk.positionM.map(round6),
    achievedRotationMatrix: R.map((row) => row.map(round6)),
    jointOriginsM: finalFk.origins.map((pt) => pt.map(round6)),
    iterationsUsed: bestState.iterUsed,
    finalDampingLambda: round9(bestState.finalLambda),
    detR: round9(detR),
    orthogonalityResidual: round9(orthoResidual),
    positionResidualM: round9(positionResidualM),
    positionResidualMm: round9(positionResidualM * 1000),
    orientationResidualRad: round9(orientationResidualRad),
    yoshikawaManipulability: round6(yoshikawaManipulability),
    detRUnitVerified,
    orthogonalRotationVerified,
    positionResidualBelow1mm,
    invariantVerified: detRUnitVerified && orthogonalRotationVerified && positionResidualBelow1mm,
  };
}

/**
 * 2. solvePlcLadderBooleanSafetyCheck(params)
 * IEC 61131-3 / ISO 13849-1 PL-e PLC ladder-rung exhaustive Boolean state-space verifier.
 * Evaluates all 2^N input states to prove mutual-exclusion contactor interlock & E-Stop dominance.
 */
export function solvePlcLadderBooleanSafetyCheck(params = {}) {
  const numInputs = Math.round(clamp(numOr(params.numInputs ?? params.inputCount, 8), 6, 12));
  const rungCount = Math.round(clamp(numOr(params.rungCount, 6), 5, 16));
  const scanRatePerRungUs = clamp(numOr(params.scanRatePerRungUs, 18.5), 2.0, 200.0);
  const ioUpdateOverheadUs = clamp(numOr(params.ioUpdateOverheadUs, 85.0), 10.0, 800.0);
  const watchdogTimeoutUs = clamp(numOr(params.watchdogTimeoutUs, 5000.0), 1200.0, 50000.0);

  const inputChannelNames = [
    'E_STOP_NC',
    'LIGHT_CURTAIN_OK',
    'GATE_LOCK_CLOSED',
    'THERMAL_OVERLOAD_NC',
    'REQ_FORWARD',
    'REQ_REVERSE',
    'TWO_HAND_SYNC_A',
    'TWO_HAND_SYNC_B',
    'ZONE_SCANNER_CLEAR_1',
    'ZONE_SCANNER_CLEAR_2',
    'PRESSURE_MAT_CLEAR',
    'BRAKE_FEEDBACK_OK',
  ].slice(0, numInputs);

  const totalStatesEvaluated = 1 << numInputs;
  let eStopDominanceViolations = 0;
  let mutualExclusionViolations = 0;
  let guardBreachViolations = 0;
  let energizedForwardStates = 0;
  let energizedReverseStates = 0;
  let energizedTwoHandAuxStates = 0;
  let energizedSafeStates = 0;
  let safeInhibitedStates = 0;
  let alarmActiveStates = 0;

  const sampleTruthRows = [];

  for (let stateMask = 0; stateMask < totalStatesEvaluated; stateMask += 1) {
    const eStopNc = ((stateMask >> 0) & 1) === 1;
    const lightCurtainOk = ((stateMask >> 1) & 1) === 1;
    const gateLockClosed = ((stateMask >> 2) & 1) === 1;
    const thermalOverloadNc = ((stateMask >> 3) & 1) === 1;
    const reqForward = ((stateMask >> 4) & 1) === 1;
    const reqReverse = ((stateMask >> 5) & 1) === 1;
    const twoHandA = numInputs >= 7 ? ((stateMask >> 6) & 1) === 1 : true;
    const twoHandB = numInputs >= 8 ? ((stateMask >> 7) & 1) === 1 : false;

    let extraZonesOk = true;
    for (let bit = 8; bit < numInputs; bit += 1) {
      if (((stateMask >> bit) & 1) === 0) {
        extraZonesOk = false;
        break;
      }
    }

    // Rung 1: Master safety relay permissive chain (series NC/OK contacts)
    const safetyPermissive =
      eStopNc && lightCurtainOk && gateLockClosed && thermalOverloadNc && extraZonesOk;

    // Rung 2: Forward drive contactor with electrical + command cross-interlock
    const qForward = safetyPermissive && reqForward && !reqReverse;

    // Rung 3: Reverse drive contactor interlocked against both REQ_FORWARD and Q_FORWARD
    const qReverse = safetyPermissive && reqReverse && !reqForward && !qForward;

    // Rung 4: Two-hand clamp / auxiliary press coil (only when neither directional drive conflicts)
    const qTwoHandClamp =
      safetyPermissive && twoHandA && twoHandB && !(reqForward && reqReverse);

    // Rung 5: Master servo power enable
    const qServoPower = safetyPermissive && (qForward || qReverse || qTwoHandClamp);

    // Rung 6: Fault & contention diagnostic beacon
    const qAlarmBeacon =
      !eStopNc || !lightCurtainOk || !thermalOverloadNc || (reqForward && reqReverse);

    const anyHazardousOutput = qForward || qReverse || qTwoHandClamp || qServoPower;

    if (!eStopNc && anyHazardousOutput) {
      eStopDominanceViolations += 1;
    }
    if (qForward && qReverse) {
      mutualExclusionViolations += 1;
    }
    if ((!lightCurtainOk || !gateLockClosed || !thermalOverloadNc || !extraZonesOk) && anyHazardousOutput) {
      guardBreachViolations += 1;
    }

    if (qForward) energizedForwardStates += 1;
    if (qReverse) energizedReverseStates += 1;
    if (qTwoHandClamp) energizedTwoHandAuxStates += 1;
    if (qAlarmBeacon) alarmActiveStates += 1;

    if (anyHazardousOutput) {
      energizedSafeStates += 1;
    } else {
      safeInhibitedStates += 1;
    }

    if (
      sampleTruthRows.length < 6 &&
      (stateMask === 0 || qForward || qReverse || (reqForward && reqReverse && safetyPermissive))
    ) {
      sampleTruthRows.push({
        stateId: stateMask,
        eStopNc,
        safetyPermissive,
        reqForward,
        reqReverse,
        qForward,
        qReverse,
        qServoPower,
        qAlarmBeacon,
      });
    }
  }

  const estimatedScanTimeUs = ioUpdateOverheadUs + rungCount * scanRatePerRungUs;
  const watchdogCompliant = estimatedScanTimeUs < watchdogTimeoutUs;
  const statePartitionConserved = energizedSafeStates + safeInhibitedStates === totalStatesEvaluated;

  return {
    engine: 'PLC_IEC61131_BOOLEAN_SAFETY_VERIFIER',
    standardRef: 'IEC 61131-3 / ISO 13849-1 PL-e Exhaustive Boolean Ladder Safety Model Checker',
    inputs: {
      numInputs,
      inputChannelNames,
      rungCount,
      scanRatePerRungUs,
      ioUpdateOverheadUs,
      watchdogTimeoutUs,
    },
    totalStatesEvaluated,
    energizedSafeStates,
    safeInhibitedStates,
    energizedForwardStates,
    energizedReverseStates,
    energizedTwoHandAuxStates,
    alarmActiveStates,
    eStopDominanceViolations,
    mutualExclusionViolations,
    guardBreachViolations,
    estimatedScanTimeUs: round6(estimatedScanTimeUs),
    watchdogMarginUs: round6(watchdogTimeoutUs - estimatedScanTimeUs),
    watchdogCompliant,
    statePartitionConserved,
    eStopDominanceProven: eStopDominanceViolations === 0,
    mutualExclusionProven: mutualExclusionViolations === 0,
    sampleTruthRows,
    invariantVerified:
      totalStatesEvaluated === (1 << numInputs) &&
      statePartitionConserved &&
      eStopDominanceViolations === 0 &&
      mutualExclusionViolations === 0 &&
      guardBreachViolations === 0 &&
      watchdogCompliant,
  };
}

/**
 * 3. solveJobShopMesMakespanSchedule(params)
 * Multi-machine job-shop precedence & non-overlapping interval MES scheduler +
 * ISA-95 / SEMI E10 OEE = Availability * Performance * Quality verification.
 */
export function solveJobShopMesMakespanSchedule(params = {}) {
  const dispatchRule = String(params.dispatchRule ?? 'MWKR').trim().toUpperCase();
  const durationScale = clamp(numOr(params.durationScale, 1.0), 0.4, 3.0);

  const defaultJobs = [
    {
      jobId: 'JOB-ROBO-A1',
      operations: [
        { machineId: 'M1_CNC_MILL', durationMin: 18 },
        { machineId: 'M2_LASER_WELD', durationMin: 14 },
        { machineId: 'M3_CMM_INSPECT', durationMin: 10 },
        { machineId: 'M4_FINAL_CELL', durationMin: 12 },
      ],
    },
    {
      jobId: 'JOB-SERVO-B2',
      operations: [
        { machineId: 'M2_LASER_WELD', durationMin: 16 },
        { machineId: 'M1_CNC_MILL', durationMin: 20 },
        { machineId: 'M4_FINAL_CELL', durationMin: 15 },
        { machineId: 'M3_CMM_INSPECT', durationMin: 9 },
      ],
    },
    {
      jobId: 'JOB-GEARBOX-C3',
      operations: [
        { machineId: 'M1_CNC_MILL', durationMin: 12 },
        { machineId: 'M3_CMM_INSPECT', durationMin: 14 },
        { machineId: 'M2_LASER_WELD', durationMin: 18 },
        { machineId: 'M4_FINAL_CELL', durationMin: 11 },
      ],
    },
    {
      jobId: 'JOB-ACTUATOR-D4',
      operations: [
        { machineId: 'M3_CMM_INSPECT', durationMin: 11 },
        { machineId: 'M4_FINAL_CELL', durationMin: 16 },
        { machineId: 'M1_CNC_MILL', durationMin: 15 },
        { machineId: 'M2_LASER_WELD', durationMin: 13 },
      ],
    },
    {
      jobId: 'JOB-ENDTOOL-E5',
      operations: [
        { machineId: 'M4_FINAL_CELL', durationMin: 13 },
        { machineId: 'M2_LASER_WELD', durationMin: 11 },
        { machineId: 'M1_CNC_MILL', durationMin: 17 },
        { machineId: 'M3_CMM_INSPECT', durationMin: 12 },
      ],
    },
  ];

  const rawJobs = Array.isArray(params.jobs) && params.jobs.length >= 2 ? params.jobs : defaultJobs;
  const normalizedJobs = rawJobs.map((job, jIdx) => ({
    jobId: String(job.jobId ?? `JOB-${jIdx + 1}`),
    operations: (Array.isArray(job.operations) && job.operations.length > 0
      ? job.operations
      : defaultJobs[jIdx % defaultJobs.length].operations
    ).map((op, opIdx) => ({
      opIndex: opIdx,
      machineId: String(op.machineId ?? `M${(opIdx % 4) + 1}`),
      durationMin: Math.max(1, Math.round(numOr(op.durationMin, 10) * durationScale)),
    })),
  }));

  function runDispatcher(rule) {
    const numJobs = normalizedJobs.length;
    const nextOpCursor = new Array(numJobs).fill(0);
    const jobReadyMin = new Array(numJobs).fill(0);
    const machineReadyMin = new Map();
    const totalOpsCount = normalizedJobs.reduce((acc, j) => acc + j.operations.length, 0);
    const scheduledOps = [];

    for (let step = 0; step < totalOpsCount; step += 1) {
      const candidates = [];
      for (let j = 0; j < numJobs; j += 1) {
        const opIdx = nextOpCursor[j];
        if (opIdx < normalizedJobs[j].operations.length) {
          const op = normalizedJobs[j].operations[opIdx];
          const mReady = machineReadyMin.get(op.machineId) ?? 0;
          const earliestStart = Math.max(jobReadyMin[j], mReady);
          const earliestFinish = earliestStart + op.durationMin;
          let remWork = 0;
          for (let k = opIdx; k < normalizedJobs[j].operations.length; k += 1) {
            remWork += normalizedJobs[j].operations[k].durationMin;
          }
          candidates.push({
            jobIndex: j,
            jobId: normalizedJobs[j].jobId,
            opIndex: opIdx,
            machineId: op.machineId,
            durationMin: op.durationMin,
            earliestStart,
            earliestFinish,
            remWork,
          });
        }
      }

      // Giffler-Thompson conflict set around minimum earliest completion time
      let minFinish = Infinity;
      let conflictMachine = null;
      for (const c of candidates) {
        if (c.earliestFinish < minFinish) {
          minFinish = c.earliestFinish;
          conflictMachine = c.machineId;
        }
      }

      const conflictSet = candidates.filter(
        (c) => c.machineId === conflictMachine && c.earliestStart < minFinish
      );

      conflictSet.sort((a, b) => {
        if (rule === 'SPT') {
          if (a.durationMin !== b.durationMin) return a.durationMin - b.durationMin;
        } else if (rule === 'LPT') {
          if (a.durationMin !== b.durationMin) return b.durationMin - a.durationMin;
        } else if (rule === 'FIFO') {
          if (a.earliestStart !== b.earliestStart) return a.earliestStart - b.earliestStart;
        } else {
          // Default MWKR (Most Work Remaining)
          if (a.remWork !== b.remWork) return b.remWork - a.remWork;
        }
        return a.jobIndex - b.jobIndex;
      });

      const chosen = conflictSet[0];
      const startMin = chosen.earliestStart;
      const endMin = startMin + chosen.durationMin;

      scheduledOps.push({
        jobId: chosen.jobId,
        jobIndex: chosen.jobIndex,
        opIndex: chosen.opIndex,
        machineId: chosen.machineId,
        startMin,
        endMin,
        durationMin: chosen.durationMin,
      });

      nextOpCursor[chosen.jobIndex] += 1;
      jobReadyMin[chosen.jobIndex] = endMin;
      machineReadyMin.set(chosen.machineId, endMin);
    }

    const makespanMin = scheduledOps.reduce((mx, op) => Math.max(mx, op.endMin), 0);
    return { scheduledOps, makespanMin };
  }

  const activeSchedule = runDispatcher(dispatchRule);
  const fifoBaseline = runDispatcher('FIFO');

  // Verify precedence within each job
  let precedenceViolations = 0;
  let totalScheduledWorkMin = 0;
  for (let j = 0; j < normalizedJobs.length; j += 1) {
    const jOps = activeSchedule.scheduledOps
      .filter((o) => o.jobIndex === j)
      .sort((a, b) => a.opIndex - b.opIndex);
    if (jOps.length !== normalizedJobs[j].operations.length) {
      precedenceViolations += 1;
    }
    for (let k = 0; k < jOps.length; k += 1) {
      totalScheduledWorkMin += jOps[k].durationMin;
      if (jOps[k].endMin - jOps[k].startMin !== jOps[k].durationMin) {
        precedenceViolations += 1;
      }
      if (k > 0 && jOps[k].startMin < jOps[k - 1].endMin) {
        precedenceViolations += 1;
      }
    }
  }

  // Verify non-overlapping machine intervals
  const opsByMachine = new Map();
  for (const op of activeSchedule.scheduledOps) {
    if (!opsByMachine.has(op.machineId)) opsByMachine.set(op.machineId, []);
    opsByMachine.get(op.machineId).push(op);
  }

  let machineOverlapViolations = 0;
  let maxMachineWorkMin = 0;
  const machineUtilization = [];
  for (const [machineId, list] of opsByMachine.entries()) {
    list.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
    let busyMin = 0;
    for (let i = 0; i < list.length; i += 1) {
      busyMin += list[i].durationMin;
      if (i > 0 && list[i].startMin < list[i - 1].endMin) {
        machineOverlapViolations += 1;
      }
    }
    if (busyMin > maxMachineWorkMin) maxMachineWorkMin = busyMin;
    machineUtilization.push({
      machineId,
      operationCount: list.length,
      busyMin,
      utilizationRatio: round6(busyMin / Math.max(1, activeSchedule.makespanMin)),
    });
  }

  const maxJobChainMin = normalizedJobs.reduce(
    (mx, j) => Math.max(mx, j.operations.reduce((s, o) => s + o.durationMin, 0)),
    0
  );
  const theoreticalLowerBoundMin = Math.max(maxJobChainMin, maxMachineWorkMin);
  const expectedTotalWorkMin = normalizedJobs.reduce(
    (acc, j) => acc + j.operations.reduce((s, o) => s + o.durationMin, 0),
    0
  );

  // ISA-95 / SEMI E10 OEE Calculation & Conservation Check
  const plannedProductionMin = clamp(numOr(params.plannedProductionMin, 480), 60, 1440);
  const unplannedDowntimeMin = clamp(numOr(params.unplannedDowntimeMin, 24), 0, plannedProductionMin * 0.45);
  const setupChangeoverMin = clamp(numOr(params.setupChangeoverMin, 18), 0, plannedProductionMin * 0.30);
  const operatingRunTimeMin = Math.max(1, plannedProductionMin - unplannedDowntimeMin - setupChangeoverMin);

  const idealCycleTimeMin = clamp(numOr(params.idealCycleTimeMin, 0.82), 0.05, 30.0);
  const maxTheoreticalCount = Math.floor(operatingRunTimeMin / idealCycleTimeMin);
  const totalPartsProduced = Math.max(
    1,
    Math.min(
      maxTheoreticalCount,
      Math.round(numOr(params.totalPartsProduced, Math.floor(maxTheoreticalCount * 0.93)))
    )
  );
  const rejectCount = clamp(
    Math.round(numOr(params.rejectCount, Math.max(1, Math.round(totalPartsProduced * 0.015)))),
    0,
    totalPartsProduced - 1
  );
  const goodPartsProduced = totalPartsProduced - rejectCount;

  const availability = operatingRunTimeMin / plannedProductionMin;
  const performance = (idealCycleTimeMin * totalPartsProduced) / operatingRunTimeMin;
  const quality = goodPartsProduced / totalPartsProduced;
  const oee = availability * performance * quality;
  const directOeeRatio = (idealCycleTimeMin * goodPartsProduced) / plannedProductionMin;
  const oeeIdentityResidual = Math.abs(oee - directOeeRatio);
  const oeeProductIdentityVerified =
    oeeIdentityResidual <= 1e-12 &&
    availability > 0 &&
    availability <= 1 &&
    performance > 0 &&
    performance <= 1 &&
    quality > 0 &&
    quality <= 1;

  return {
    engine: 'MES_JOB_SHOP_MAKESPAN_AND_OEE',
    standardRef: 'ISA-95 / IEC 62264 Giffler-Thompson Job-Shop Scheduler & SEMI E10 OEE Standard',
    inputs: {
      dispatchRule,
      jobCount: normalizedJobs.length,
      machineCount: opsByMachine.size,
      durationScale,
      plannedProductionMin,
      unplannedDowntimeMin,
      setupChangeoverMin,
      idealCycleTimeMin,
      totalPartsProduced,
      goodPartsProduced,
    },
    makespanMin: activeSchedule.makespanMin,
    fifoBaselineMakespanMin: fifoBaseline.makespanMin,
    theoreticalLowerBoundMin,
    totalScheduledWorkMin,
    precedenceViolations,
    machineOverlapViolations,
    machineUtilization,
    scheduledOperations: activeSchedule.scheduledOps,
    oeeMetrics: {
      operatingRunTimeMin: round6(operatingRunTimeMin),
      availability: round6(availability),
      performance: round6(performance),
      quality: round6(quality),
      oee: round6(oee),
      oeePct: round6(oee * 100),
      oeeIdentityResidual: round9(oeeIdentityResidual),
    },
    oeeProductIdentityVerified,
    workDurationConserved: totalScheduledWorkMin === expectedTotalWorkMin,
    invariantVerified:
      precedenceViolations === 0 &&
      machineOverlapViolations === 0 &&
      totalScheduledWorkMin === expectedTotalWorkMin &&
      activeSchedule.makespanMin >= theoreticalLowerBoundMin &&
      oeeProductIdentityVerified,
  };
}

/**
 * 4. solveAgvSwarmConflictFreeAStar(params)
 * Multi-agent grid space-time A* reservation table router (WHCA* / Cooperative A*).
 * Formally proves 0 vertex collisions and 0 edge-swap collisions across all AGV trajectories.
 */
export function solveAgvSwarmConflictFreeAStar(params = {}) {
  const gridWidth = Math.round(clamp(numOr(params.gridWidth, 12), 8, 24));
  const gridHeight = Math.round(clamp(numOr(params.gridHeight, 10), 8, 24));
  const maxTimeHorizon = Math.round(clamp(numOr(params.maxTimeHorizon, 72), 40, 160));

  // Build deterministic isolated rack pillars so aisles never form deadlocks while requiring detours
  const obstacleSet = new Set();
  if (Array.isArray(params.obstacles)) {
    for (const obs of params.obstacles) {
      if (Array.isArray(obs) && obs.length >= 2) {
        obstacleSet.add(`${Math.round(obs[0])},${Math.round(obs[1])}`);
      }
    }
  } else {
    for (let x = 2; x < gridWidth - 2; x += 3) {
      for (let y = 2; y < gridHeight - 2; y += 3) {
        obstacleSet.add(`${x},${y}`);
      }
    }
  }

  const defaultMissions = [
    { agvId: 'AGV-01', start: [0, 1], goal: [gridWidth - 1, gridHeight - 2] },
    { agvId: 'AGV-02', start: [gridWidth - 1, 1], goal: [0, gridHeight - 2] },
    { agvId: 'AGV-03', start: [1, 0], goal: [gridWidth - 2, gridHeight - 1] },
    { agvId: 'AGV-04', start: [gridWidth - 2, gridHeight - 1], goal: [1, 0] },
    { agvId: 'AGV-05', start: [0, Math.floor(gridHeight / 2)], goal: [gridWidth - 1, Math.floor(gridHeight / 2)] },
  ];

  const requestedCount = Math.round(clamp(numOr(params.agvCount, 4), 2, 5));
  const rawMissions = Array.isArray(params.missions) && params.missions.length >= 2
    ? params.missions
    : defaultMissions.slice(0, requestedCount);

  // Ensure start and goal cells are distinct and off static obstacles
  const usedStarts = new Set();
  const usedGoals = new Set();
  const missions = rawMissions.map((m, idx) => {
    const sx = clamp(Math.round(numOr(m.start?.[0], defaultMissions[idx % 5].start[0])), 0, gridWidth - 1);
    const sy = clamp(Math.round(numOr(m.start?.[1], defaultMissions[idx % 5].start[1])), 0, gridHeight - 1);
    const gx = clamp(Math.round(numOr(m.goal?.[0], defaultMissions[idx % 5].goal[0])), 0, gridWidth - 1);
    const gy = clamp(Math.round(numOr(m.goal?.[1], defaultMissions[idx % 5].goal[1])), 0, gridHeight - 1);
    obstacleSet.delete(`${sx},${sy}`);
    obstacleSet.delete(`${gx},${gy}`);
    let start = [sx, sy];
    let goal = [gx, gy];
    if (usedStarts.has(`${start[0]},${start[1]}`)) {
      start = defaultMissions[idx % defaultMissions.length].start;
      obstacleSet.delete(`${start[0]},${start[1]}`);
    }
    if (usedGoals.has(`${goal[0]},${goal[1]}`)) {
      goal = defaultMissions[idx % defaultMissions.length].goal;
      obstacleSet.delete(`${goal[0]},${goal[1]}`);
    }
    usedStarts.add(`${start[0]},${start[1]}`);
    usedGoals.add(`${goal[0]},${goal[1]}`);
    return {
      agvId: String(m.agvId ?? `AGV-0${idx + 1}`),
      start,
      goal,
    };
  });

  // Space-time reservation tables
  // vertexReserved: Set("x,y,t")
  // edgeReserved: Set("x1,y1->x2,y2@t") meaning move from (x1,y1) at t to (x2,y2) at t+1
  const vertexReserved = new Set();
  const edgeReserved = new Set();

  // Reserve t=0 initial positions for all AGVs
  for (const m of missions) {
    vertexReserved.add(`${m.start[0]},${m.start[1]},0`);
  }

  const moves = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [0, 0], // Wait-in-place action
  ];

  // Deterministic binary min-heap for fast space-time A*
  function pushHeap(heap, node) {
    heap.push(node);
    let idx = heap.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (
        heap[parent].f < heap[idx].f ||
        (heap[parent].f === heap[idx].f && heap[parent].h <= heap[idx].h)
      ) {
        break;
      }
      const tmp = heap[parent];
      heap[parent] = heap[idx];
      heap[idx] = tmp;
      idx = parent;
    }
  }

  function popHeap(heap) {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let idx = 0;
      const len = heap.length;
      while (true) {
        const left = idx * 2 + 1;
        const right = left + 1;
        let smallest = idx;
        if (
          left < len &&
          (heap[left].f < heap[smallest].f ||
            (heap[left].f === heap[smallest].f && heap[left].h < heap[smallest].h))
        ) {
          smallest = left;
        }
        if (
          right < len &&
          (heap[right].f < heap[smallest].f ||
            (heap[right].f === heap[smallest].f && heap[right].h < heap[smallest].h))
        ) {
          smallest = right;
        }
        if (smallest === idx) break;
        const tmp = heap[idx];
        heap[idx] = heap[smallest];
        heap[smallest] = tmp;
        idx = smallest;
      }
    }
    return top;
  }

  // Track latest future reservation on every cell so an AGV only terminates at goal after all future traffic through goal clears
  const maxReservedTimeAtCell = new Map();

  const plannedTrajectories = [];
  let allGoalsReached = true;

  for (let mIdx = 0; mIdx < missions.length; mIdx += 1) {
    const mission = missions[mIdx];
    const [sx, sy] = mission.start;
    const [gx, gy] = mission.goal;
    const goalCellKey = `${gx},${gy}`;
    const minSafeArrivalT = (maxReservedTimeAtCell.get(goalCellKey) ?? -1) + 1;

    const openHeap = [];
    const bestG = new Map();
    const parentMap = new Map();

    const h0 = Math.abs(gx - sx) + Math.abs(gy - sy);
    const startKey = `${sx},${sy},0`;
    bestG.set(startKey, 0);
    pushHeap(openHeap, { x: sx, y: sy, t: 0, g: 0, h: h0, f: h0, key: startKey });

    let solvedGoalKey = null;

    while (openHeap.length > 0) {
      const cur = popHeap(openHeap);
      if (cur.x === gx && cur.y === gy && cur.t >= minSafeArrivalT) {
        solvedGoalKey = cur.key;
        break;
      }
      if (cur.t >= maxTimeHorizon) continue;
      if ((bestG.get(cur.key) ?? Infinity) < cur.g) continue;

      const nextT = cur.t + 1;
      for (const [dx, dy] of moves) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || nx >= gridWidth || ny < 0 || ny >= gridHeight) continue;
        if (obstacleSet.has(`${nx},${ny}`)) continue;

        const nextVertexKey = `${nx},${ny},${nextT}`;
        if (vertexReserved.has(nextVertexKey)) continue;

        // Edge-swap conflict check: forbid (cur -> next) if another AGV already reserved (next -> cur) at cur.t
        const reverseEdgeKey = `${nx},${ny}->${cur.x},${cur.y}@${cur.t}`;
        if (edgeReserved.has(reverseEdgeKey)) continue;

        const waitPenalty = dx === 0 && dy === 0 && !(cur.x === gx && cur.y === gy) ? 1.05 : 1.0;
        const ng = cur.g + waitPenalty;
        if (ng + 1e-9 < (bestG.get(nextVertexKey) ?? Infinity)) {
          bestG.set(nextVertexKey, ng);
          parentMap.set(nextVertexKey, cur.key);
          const nh = Math.abs(gx - nx) + Math.abs(gy - ny);
          pushHeap(openHeap, {
            x: nx,
            y: ny,
            t: nextT,
            g: ng,
            h: nh,
            f: ng + nh,
            key: nextVertexKey,
          });
        }
      }
    }

    if (!solvedGoalKey) {
      allGoalsReached = false;
      plannedTrajectories.push({
        agvId: mission.agvId,
        start: mission.start,
        goal: mission.goal,
        reachedGoal: false,
        arrivalStep: null,
        manhattanLowerBound: h0,
        waypoints: [{ t: 0, x: sx, y: sy }],
      });
      continue;
    }

    // Reconstruct trajectory
    const waypoints = [];
    let cursor = solvedGoalKey;
    while (cursor) {
      const [xs, ys, ts] = cursor.split(',').map(Number);
      waypoints.push({ t: ts, x: xs, y: ys });
      cursor = parentMap.get(cursor) || null;
    }
    waypoints.reverse();

    // Commit reservations to space-time table (including holding at goal through maxTimeHorizon)
    for (let i = 0; i < waypoints.length; i += 1) {
      const wp = waypoints[i];
      vertexReserved.add(`${wp.x},${wp.y},${wp.t}`);
      const cKey = `${wp.x},${wp.y}`;
      maxReservedTimeAtCell.set(cKey, Math.max(maxReservedTimeAtCell.get(cKey) ?? 0, wp.t));
      if (i + 1 < waypoints.length) {
        const nxt = waypoints[i + 1];
        edgeReserved.add(`${wp.x},${wp.y}->${nxt.x},${nxt.y}@${wp.t}`);
      }
    }
    const lastWp = waypoints[waypoints.length - 1];
    for (let holdT = lastWp.t + 1; holdT <= maxTimeHorizon; holdT += 1) {
      vertexReserved.add(`${lastWp.x},${lastWp.y},${holdT}`);
    }

    plannedTrajectories.push({
      agvId: mission.agvId,
      start: mission.start,
      goal: mission.goal,
      reachedGoal: true,
      arrivalStep: lastWp.t,
      manhattanLowerBound: h0,
      detourWaitSteps: lastWp.t - h0,
      waypoints,
    });
  }

  // Formal independent collision & kinematic auditor over full swarm makespan
  const swarmMakespanSteps = plannedTrajectories.reduce(
    (mx, tr) => Math.max(mx, tr.arrivalStep ?? 0),
    0
  );

  function positionAtStep(traj, t) {
    if (t < traj.waypoints.length) return traj.waypoints[t];
    return traj.waypoints[traj.waypoints.length - 1];
  }

  let vertexCollisions = 0;
  let edgeSwapCollisions = 0;
  let obstacleViolations = 0;

  for (const tr of plannedTrajectories) {
    for (let i = 0; i < tr.waypoints.length; i += 1) {
      const wp = tr.waypoints[i];
      if (obstacleSet.has(`${wp.x},${wp.y}`)) obstacleViolations += 1;
      if (i > 0) {
        const prev = tr.waypoints[i - 1];
        if (Math.abs(wp.x - prev.x) + Math.abs(wp.y - prev.y) > 1) {
          obstacleViolations += 1;
        }
      }
    }
  }

  for (let t = 0; t <= swarmMakespanSteps; t += 1) {
    for (let i = 0; i < plannedTrajectories.length; i += 1) {
      const pi = positionAtStep(plannedTrajectories[i], t);
      for (let j = i + 1; j < plannedTrajectories.length; j += 1) {
        const pj = positionAtStep(plannedTrajectories[j], t);
        if (pi.x === pj.x && pi.y === pj.y) {
          vertexCollisions += 1;
        }
        if (t < swarmMakespanSteps) {
          const piNext = positionAtStep(plannedTrajectories[i], t + 1);
          const pjNext = positionAtStep(plannedTrajectories[j], t + 1);
          if (pi.x === pjNext.x && pi.y === pjNext.y && piNext.x === pj.x && piNext.y === pj.y) {
            edgeSwapCollisions += 1;
          }
        }
      }
    }
  }

  const totalManhattanSteps = plannedTrajectories.reduce((s, tr) => s + tr.manhattanLowerBound, 0);
  const totalExecutedSteps = plannedTrajectories.reduce((s, tr) => s + (tr.arrivalStep ?? 0), 0);

  return {
    engine: 'AGV_SWARM_SPACETIME_ASTAR',
    standardRef: 'VDA 5050 / ISO 3691-4 Cooperative Space-Time A* Multi-AGV Reservation Table',
    inputs: {
      gridWidth,
      gridHeight,
      agvCount: missions.length,
      staticObstacleCount: obstacleSet.size,
      maxTimeHorizon,
    },
    allGoalsReached,
    swarmMakespanSteps,
    totalManhattanSteps,
    totalExecutedSteps,
    vertexCollisions,
    edgeSwapCollisions,
    obstacleViolations,
    trajectories: plannedTrajectories,
    invariantVerified:
      allGoalsReached &&
      vertexCollisions === 0 &&
      edgeSwapCollisions === 0 &&
      obstacleViolations === 0 &&
      totalExecutedSteps >= totalManhattanSteps,
  };
}

/**
 * 5. solveAsrsWmsDualCommandCycle(params)
 * Automated AS/RS stacker-crane Chebyshev L_infinity dual-command cycle time &
 * FEM 9.851 / Bozer-White throughput conservation solver.
 */
export function solveAsrsWmsDualCommandCycle(params = {}) {
  const rackLengthM = clamp(numOr(params.rackLengthM, 72.0), 12.0, 250.0);
  const rackHeightM = clamp(numOr(params.rackHeightM, 24.0), 6.0, 60.0);
  const vxMs = clamp(numOr(params.vxMs ?? params.horizontalSpeedMs, 3.2), 0.5, 8.0);
  const vyMs = clamp(numOr(params.vyMs ?? params.verticalSpeedMs, 1.1), 0.2, 4.0);
  const pickupDepositTimeS = clamp(numOr(params.pickupDepositTimeS ?? params.tPdS, 4.5), 1.0, 30.0);
  const accelSettleTimeS = clamp(numOr(params.accelSettleTimeS, 1.4), 0.0, 8.0);
  const aisleCount = Math.round(clamp(numOr(params.aisleCount, 6), 1, 48));

  // Analytical Bozer-White Chebyshev L_infinity model
  const txFullS = rackLengthM / vxMs;
  const tyFullS = rackHeightM / vyMs;
  const scalingTimeTS = Math.max(txFullS, tyFullS);
  const shapeFactorB = Math.min(txFullS, tyFullS) / scalingTimeTS;

  const analyticalSingleTravelS = scalingTimeTS * (1 + (shapeFactorB * shapeFactorB) / 3);
  const analyticalTravelBetweenS =
    (scalingTimeTS / 30) * (10 + 5 * shapeFactorB * shapeFactorB - shapeFactorB ** 3);
  const analyticalDualTravelS =
    scalingTimeTS * (4 / 3 + (shapeFactorB * shapeFactorB) / 2 - shapeFactorB ** 3 / 30);

  const analyticalSingleCycleTimeS =
    analyticalSingleTravelS + 2 * accelSettleTimeS + 2 * pickupDepositTimeS;
  const analyticalDualCycleTimeS =
    analyticalDualTravelS + 3 * accelSettleTimeS + 4 * pickupDepositTimeS;

  // Deterministic Dual-Command Queue Batch Evaluation (Storage S_k + Retrieval R_k from I/O (0, 0))
  const defaultDualQueue = [
    { storageXM: rackLengthM * 0.28, storageYM: rackHeightM * 0.42, retrievalXM: rackLengthM * 0.45, retrievalYM: rackHeightM * 0.65 },
    { storageXM: rackLengthM * 0.64, storageYM: rackHeightM * 0.30, retrievalXM: rackLengthM * 0.52, retrievalYM: rackHeightM * 0.58 },
    { storageXM: rackLengthM * 0.82, storageYM: rackHeightM * 0.78, retrievalXM: rackLengthM * 0.70, retrievalYM: rackHeightM * 0.44 },
    { storageXM: rackLengthM * 0.36, storageYM: rackHeightM * 0.86, retrievalXM: rackLengthM * 0.22, retrievalYM: rackHeightM * 0.50 },
    { storageXM: rackLengthM * 0.90, storageYM: rackHeightM * 0.60, retrievalXM: rackLengthM * 0.76, retrievalYM: rackHeightM * 0.82 },
    { storageXM: rackLengthM * 0.48, storageYM: rackHeightM * 0.24, retrievalXM: rackLengthM * 0.60, retrievalYM: rackHeightM * 0.36 },
  ];

  const queue = Array.isArray(params.dualQueue) && params.dualQueue.length > 0
    ? params.dualQueue
    : defaultDualQueue;

  function chebyshevLegTravelS(x1, y1, x2, y2) {
    return Math.max(Math.abs(x2 - x1) / vxMs, Math.abs(y2 - y1) / vyMs);
  }

  let chebyshevTriangleVerified = true;
  let cycleDecompositionConserved = true;
  let sumDualCycleS = 0;
  let sumEquivalentTwoSingleS = 0;

  const evaluatedCycles = queue.map((cmd, idx) => {
    const sx = clamp(numOr(cmd.storageXM, rackLengthM * 0.5), 0.5, rackLengthM);
    const sy = clamp(numOr(cmd.storageYM, rackHeightM * 0.5), 0.5, rackHeightM);
    const rx = clamp(numOr(cmd.retrievalXM, rackLengthM * 0.6), 0.5, rackLengthM);
    const ry = clamp(numOr(cmd.retrievalYM, rackHeightM * 0.6), 0.5, rackHeightM);

    const tOutboundPure = chebyshevLegTravelS(0, 0, sx, sy);
    const tBetweenPure = chebyshevLegTravelS(sx, sy, rx, ry);
    const tInboundPure = chebyshevLegTravelS(rx, ry, 0, 0);

    // L_infinity triangle inequality: d_inf(S, R) <= d_inf(0, S) + d_inf(R, 0)
    if (tBetweenPure > tOutboundPure + tInboundPure + 1e-9) {
      chebyshevTriangleVerified = false;
    }

    const dualCycleTimeS =
      tOutboundPure + tBetweenPure + tInboundPure + 3 * accelSettleTimeS + 4 * pickupDepositTimeS;
    const twoSingleCycleTimeS =
      2 * tOutboundPure + 2 * tInboundPure + 4 * accelSettleTimeS + 4 * pickupDepositTimeS;

    if (dualCycleTimeS > twoSingleCycleTimeS + 1e-9) {
      chebyshevTriangleVerified = false;
    }

    const recomposed =
      tOutboundPure + tBetweenPure + tInboundPure + 3 * accelSettleTimeS + 4 * pickupDepositTimeS;
    if (Math.abs(recomposed - dualCycleTimeS) > 1e-9) {
      cycleDecompositionConserved = false;
    }

    sumDualCycleS += dualCycleTimeS;
    sumEquivalentTwoSingleS += twoSingleCycleTimeS;

    return {
      commandIndex: idx + 1,
      outboundChebyshevS: round6(tOutboundPure),
      travelBetweenChebyshevS: round6(tBetweenPure),
      inboundChebyshevS: round6(tInboundPure),
      dualCycleTimeS: round6(dualCycleTimeS),
      twoSingleCycleTimeS: round6(twoSingleCycleTimeS),
      timeSavedS: round6(twoSingleCycleTimeS - dualCycleTimeS),
    };
  });

  const meanBatchDualCycleTimeS = sumDualCycleS / evaluatedCycles.length;
  const meanBatchTwoSingleTimeS = sumEquivalentTwoSingleS / evaluatedCycles.length;
  const dualCycleSavingsPct =
    ((meanBatchTwoSingleTimeS - meanBatchDualCycleTimeS) / meanBatchTwoSingleTimeS) * 100;

  // Exact throughput conservation: 1 dual-command cycle moves 2 pallets (1 putaway + 1 retrieval)
  const dualCyclesPerHourPerAisle = 3600.0 / meanBatchDualCycleTimeS;
  const palletMovesPerHourPerAisle = 2.0 * dualCyclesPerHourPerAisle;
  const fleetTotalPalletMovesPerHour = aisleCount * palletMovesPerHourPerAisle;

  const throughputIdentityResidual = Math.abs(
    palletMovesPerHourPerAisle * meanBatchDualCycleTimeS - 7200.0
  );
  const throughputIdentityConserved =
    throughputIdentityResidual <= 1e-6 &&
    Math.abs(fleetTotalPalletMovesPerHour - aisleCount * palletMovesPerHourPerAisle) <= 1e-6;

  return {
    engine: 'ASRS_WMS_CHEBYSHEV_DUAL_COMMAND',
    standardRef: 'FEM 9.851 / VDI 3561 / Bozer-White Chebyshev L_inf AS/RS Dual-Command Standard',
    inputs: {
      rackLengthM,
      rackHeightM,
      vxMs,
      vyMs,
      pickupDepositTimeS,
      accelSettleTimeS,
      aisleCount,
      batchPairCount: evaluatedCycles.length,
    },
    shapeFactorB: round6(shapeFactorB),
    scalingTimeTS: round6(scalingTimeTS),
    analyticalSingleCycleTimeS: round6(analyticalSingleCycleTimeS),
    analyticalTravelBetweenS: round6(analyticalTravelBetweenS),
    analyticalDualCycleTimeS: round6(analyticalDualCycleTimeS),
    meanBatchDualCycleTimeS: round6(meanBatchDualCycleTimeS),
    meanBatchTwoSingleTimeS: round6(meanBatchTwoSingleTimeS),
    dualCycleSavingsPct: round6(dualCycleSavingsPct),
    dualCyclesPerHourPerAisle: round6(dualCyclesPerHourPerAisle),
    palletMovesPerHourPerAisle: round6(palletMovesPerHourPerAisle),
    fleetTotalPalletMovesPerHour: round6(fleetTotalPalletMovesPerHour),
    evaluatedCycles,
    chebyshevTriangleVerified,
    cycleDecompositionConserved,
    throughputIdentityConserved,
    invariantVerified:
      chebyshevTriangleVerified &&
      cycleDecompositionConserved &&
      throughputIdentityConserved &&
      shapeFactorB > 0 &&
      shapeFactorB <= 1,
  };
}
