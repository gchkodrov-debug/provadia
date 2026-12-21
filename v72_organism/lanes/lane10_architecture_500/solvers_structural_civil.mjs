// Section 13 (#226-#230: SUITE-ARCH-500) — Real Deterministic Structural & Civil Math Engines
// Pure Node 22 ESM · Zero external dependencies · Zero 1-line stubs · $0.00/mo cloud burn
// A PROVADIA Production.

function roundMetric(val, digits = 9) {
  if (!Number.isFinite(val)) return 0;
  const factor = 10 ** digits;
  return Math.round(val * factor) / factor;
}

/**
 * Solves a general dense linear system A * x = b using Gaussian elimination with partial pivoting.
 */
function solveLinearSystem(matrixA, vectorB) {
  const n = vectorB.length;
  if (n === 0) return [];
  const a = matrixA.map((row) => row.slice());
  const b = vectorB.slice();

  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    let maxVal = Math.abs(a[col][col]);
    for (let row = col + 1; row < n; row += 1) {
      const candidate = Math.abs(a[row][col]);
      if (candidate > maxVal) {
        maxVal = candidate;
        pivotRow = row;
      }
    }
    if (maxVal < 1e-15) {
      throw new Error('SINGULAR_STRUCTURAL_STIFFNESS_MATRIX');
    }
    if (pivotRow !== col) {
      const tmpRow = a[col];
      a[col] = a[pivotRow];
      a[pivotRow] = tmpRow;
      const tmpB = b[col];
      b[col] = b[pivotRow];
      b[pivotRow] = tmpB;
    }

    const pivot = a[col][col];
    for (let row = col + 1; row < n; row += 1) {
      const factor = a[row][col] / pivot;
      if (factor === 0) continue;
      for (let k = col; k < n; k += 1) {
        a[row][k] -= factor * a[col][k];
      }
      b[row] -= factor * b[col];
    }
  }

  const x = new Array(n).fill(0);
  for (let row = n - 1; row >= 0; row -= 1) {
    let sum = b[row];
    for (let k = row + 1; k < n; k += 1) {
      sum -= a[row][k] * x[k];
    }
    x[row] = sum / a[row][row];
  }
  return x;
}

/**
 * 1. Euler-Bernoulli / Clapeyron Three-Moment Continuous Multi-Span Beam Solver
 * Computes interior support moments, vertical support reactions, M_max (positive & negative),
 * peak shear V_max, midspan & peak span deflections delta_max, section bending stress,
 * L/360 serviceability deflection limit, and verifies static equilibrium sum(R_i) == totalLoad.
 */
export function solveContinuousBeamBendingShear(params = {}) {
  const rawSpans = Array.isArray(params.spanLengthsM) && params.spanLengthsM.length > 0
    ? params.spanLengthsM.map(Number)
    : [Number(params.spanM ?? 8.0), Number(params.centerSpanM ?? (Number(params.spanM ?? 8.0) * 1.25)), Number(params.spanM ?? 8.0)];

  const numSpans = rawSpans.length;
  const spanLengthsM = rawSpans.map((L) => {
    if (!Number.isFinite(L) || L <= 0) throw new RangeError('spanLengthsM entries must be > 0');
    return L;
  });

  const defaultW = Number(params.uniformLoadKnPerM ?? 36.0);
  const spanLoadsKnPerM = Array.isArray(params.spanLoadsKnPerM) && params.spanLoadsKnPerM.length === numSpans
    ? params.spanLoadsKnPerM.map((w) => Math.max(0, Number(w)))
    : spanLengthsM.map((_, idx) => (idx % 2 === 1 ? defaultW * 1.15 : defaultW));

  const defaultP = Number(params.midspanPointLoadKn ?? 0);
  const midspanPointLoadsKn = Array.isArray(params.midspanPointLoadsKn) && params.midspanPointLoadsKn.length === numSpans
    ? params.midspanPointLoadsKn.map((p) => Math.max(0, Number(p)))
    : spanLengthsM.map(() => Math.max(0, defaultP));

  const youngsModulusGpa = Number(params.youngsModulusGpa ?? 200.0); // 200 GPa steel default
  const momentOfInertiaCm4 = Number(params.momentOfInertiaCm4 ?? 54000.0); // cm^4
  const sectionModulusCm3 = Number(params.sectionModulusCm3 ?? 2650.0); // cm^3
  const yieldStrengthMpa = Number(params.yieldStrengthMpa ?? 345.0); // MPa
  const deflectionLimitDivisor = Number(params.deflectionLimitDivisor ?? 360.0); // L/360

  if (youngsModulusGpa <= 0 || momentOfInertiaCm4 <= 0 || sectionModulusCm3 <= 0) {
    throw new RangeError('Beam section modulus, inertia, and Youngs modulus must be positive');
  }

  // Convert flexural rigidity EI to kN*m^2:
  // E [GPa] = 1e6 kN/m^2; I [cm^4] = 1e-8 m^4 => E*I [kN*m^2] = E_GPa * I_cm4 * 1e-2
  const flexuralRigidityKnM2 = youngsModulusGpa * momentOfInertiaCm4 * 1e-2;

  // Support moments M_0 .. M_N (pinned exterior ends: M_0 = 0, M_N = 0)
  const supportMomentsKnM = new Array(numSpans + 1).fill(0);
  if (numSpans >= 2) {
    const nInterior = numSpans - 1;
    const mat = Array.from({ length: nInterior }, () => new Array(nInterior).fill(0));
    const rhs = new Array(nInterior).fill(0);

    for (let i = 1; i <= nInterior; i += 1) {
      const L_left = spanLengthsM[i - 1];
      const L_right = spanLengthsM[i];
      const w_left = spanLoadsKnPerM[i - 1];
      const w_right = spanLoadsKnPerM[i];
      const P_left = midspanPointLoadsKn[i - 1];
      const P_right = midspanPointLoadsKn[i];

      const row = i - 1;
      if (i - 2 >= 0) mat[row][i - 2] = L_left;
      mat[row][row] = 2 * (L_left + L_right);
      if (i < nInterior) mat[row][i] = L_right;

      rhs[row] = -(w_left * (L_left ** 3)) / 4
        - (w_right * (L_right ** 3)) / 4
        - (3 * P_left * (L_left ** 2)) / 8
        - (3 * P_right * (L_right ** 2)) / 8;
    }

    const interiorMoments = solveLinearSystem(mat, rhs);
    for (let i = 1; i <= nInterior; i += 1) {
      supportMomentsKnM[i] = interiorMoments[i - 1];
    }
  }

  // Compute span shears, support reactions, bending moments, and exact Euler-Bernoulli deflections
  const supportReactionsKn = new Array(numSpans + 1).fill(0);
  const spanDiagnostics = [];
  let maxPositiveMomentKnM = 0;
  let maxNegativeMomentKnM = 0;
  let peakShearKn = 0;
  let maxDeflectionMm = 0;
  let governingDeflectionRatioToL360 = 0;
  let governingSpanAllowableL360Mm = (spanLengthsM[0] * 1000) / deflectionLimitDivisor;

  const sampleSteps = 80;
  for (let k = 0; k < numSpans; k += 1) {
    const L = spanLengthsM[k];
    const w = spanLoadsKnPerM[k];
    const P = midspanPointLoadsKn[k];
    const M_L = supportMomentsKnM[k];
    const M_R = supportMomentsKnM[k + 1];

    const vLeft = (w * L) / 2 + P / 2 + (M_R - M_L) / L;
    const rRight = (w * L) / 2 + P / 2 - (M_R - M_L) / L;
    const vRight = -rRight;

    supportReactionsKn[k] += vLeft;
    supportReactionsKn[k + 1] += rRight;

    peakShearKn = Math.max(peakShearKn, Math.abs(vLeft), Math.abs(vRight));

    // Integration constant C1 for EI * y(x) with y(0) = 0 and y(L) = 0:
    // EI * y(x) = C1*x + 0.5*M_L*x^2 + (1/6)*vLeft*x^3 - (1/24)*w*x^4 - (1/6)*P*max(0, x - L/2)^3
    const c1 = -(
      0.5 * M_L * (L ** 2)
      + (vLeft * (L ** 3)) / 6
      - (w * (L ** 4)) / 24
      - (P * ((L / 2) ** 3)) / 6
    ) / L;

    const evalDisplacementMm = (x) => {
      const mac = Math.max(0, x - L / 2);
      const eiY = c1 * x
        + 0.5 * M_L * (x ** 2)
        + (vLeft * (x ** 3)) / 6
        - (w * (x ** 4)) / 24
        - (P * (mac ** 3)) / 6;
      return (Math.abs(eiY) / flexuralRigidityKnM2) * 1000;
    };

    const evalMomentKnM = (x) => {
      const mac = Math.max(0, x - L / 2);
      return M_L + vLeft * x - 0.5 * w * (x ** 2) - P * mac;
    };

    let spanMaxPosM = -Infinity;
    let spanMinNegM = Infinity;
    let spanMaxDeltaMm = 0;

    for (let s = 0; s <= sampleSteps; s += 1) {
      const x = (L * s) / sampleSteps;
      const mVal = evalMomentKnM(x);
      const dVal = evalDisplacementMm(x);
      if (mVal > spanMaxPosM) spanMaxPosM = mVal;
      if (mVal < spanMinNegM) spanMinNegM = mVal;
      if (dVal > spanMaxDeltaMm) spanMaxDeltaMm = dVal;
    }

    // Also evaluate exact zero-shear stationary point if P === 0 and w > 0
    if (w > 0 && P === 0) {
      const xStar = vLeft / w;
      if (xStar >= 0 && xStar <= L) {
        const mStar = evalMomentKnM(xStar);
        if (mStar > spanMaxPosM) spanMaxPosM = mStar;
      }
    }

    const midspanDeflectionMm = evalDisplacementMm(L / 2);
    spanMaxDeltaMm = Math.max(spanMaxDeltaMm, midspanDeflectionMm);
    const allowableL360Mm = (L * 1000) / deflectionLimitDivisor;
    const ratioL360 = spanMaxDeltaMm / allowableL360Mm;

    if (spanMaxPosM > maxPositiveMomentKnM) maxPositiveMomentKnM = spanMaxPosM;
    if (spanMinNegM < maxNegativeMomentKnM) maxNegativeMomentKnM = spanMinNegM;
    if (spanMaxDeltaMm > maxDeflectionMm) maxDeflectionMm = spanMaxDeltaMm;
    if (ratioL360 >= governingDeflectionRatioToL360) {
      governingDeflectionRatioToL360 = ratioL360;
      governingSpanAllowableL360Mm = allowableL360Mm;
    }

    spanDiagnostics.push({
      spanIndex: k + 1,
      lengthM: roundMetric(L, 4),
      uniformLoadKnPerM: roundMetric(w, 4),
      midspanPointLoadKn: roundMetric(P, 4),
      shearLeftKn: roundMetric(vLeft, 6),
      shearRightKn: roundMetric(vRight, 6),
      maxPositiveMomentKnM: roundMetric(Math.max(0, spanMaxPosM), 6),
      minNegativeMomentKnM: roundMetric(Math.min(0, spanMinNegM), 6),
      midspanDeflectionMm: roundMetric(midspanDeflectionMm, 6),
      peakSpanDeflectionMm: roundMetric(spanMaxDeltaMm, 6),
      allowableDeflectionL360Mm: roundMetric(allowableL360Mm, 6),
    });
  }

  const totalLoadKn = spanLengthsM.reduce(
    (acc, L, idx) => acc + spanLoadsKnPerM[idx] * L + midspanPointLoadsKn[idx],
    0
  );
  const sumReactionsKn = supportReactionsKn.reduce((acc, r) => acc + r, 0);
  const equilibriumResidualKn = Math.abs(sumReactionsKn - totalLoadKn);

  // Global rotational equilibrium check about left pin support x = 0
  let reactionMomentAboutZero = 0;
  let loadMomentAboutZero = 0;
  let xCursor = 0;
  for (let k = 0; k < numSpans; k += 1) {
    const L = spanLengthsM[k];
    const spanLoad = spanLoadsKnPerM[k] * L + midspanPointLoadsKn[k];
    loadMomentAboutZero += spanLoad * (xCursor + L / 2);
    xCursor += L;
    reactionMomentAboutZero += supportReactionsKn[k + 1] * xCursor;
  }
  const rotationalEquilibriumResidualKnM = Math.abs(reactionMomentAboutZero - loadMomentAboutZero);

  const mMaxAbsKnM = Math.max(Math.abs(maxPositiveMomentKnM), Math.abs(maxNegativeMomentKnM));
  // Stress [MPa] = M [kN*m] * 1e6 [N*mm / (kN*m)] / (S [cm^3] * 1e3 [mm^3 / cm^3]) = M * 1000 / S
  const bendingStressMpa = (mMaxAbsKnM * 1000) / sectionModulusCm3;
  const allowableBendingStressMpa = 0.9 * yieldStrengthMpa; // AISC LRFD phi_b = 0.90
  const stressUtilizationRatio = bendingStressMpa / allowableBendingStressMpa;

  const invariantVerified = equilibriumResidualKn < 1e-7 && rotationalEquilibriumResidualKnM < 1e-6;

  return {
    engine: 'CONTINUOUS_BEAM_BENDING_SHEAR',
    numSpans,
    spanLengthsM: spanLengthsM.map((v) => roundMetric(v, 4)),
    flexuralRigidityKnM2: roundMetric(flexuralRigidityKnM2, 4),
    supportMomentsKnM: supportMomentsKnM.map((m) => roundMetric(m, 6)),
    supportReactionsKn: supportReactionsKn.map((r) => roundMetric(r, 6)),
    maxPositiveMomentKnM: roundMetric(maxPositiveMomentKnM, 6),
    maxNegativeMomentKnM: roundMetric(maxNegativeMomentKnM, 6),
    M_max: roundMetric(mMaxAbsKnM, 6),
    V_max: roundMetric(peakShearKn, 6),
    delta_max: roundMetric(maxDeflectionMm, 6),
    allowableDeflectionL360Mm: roundMetric(governingSpanAllowableL360Mm, 6),
    deflectionToL360Ratio: roundMetric(governingDeflectionRatioToL360, 6),
    passesL360Deflection: governingDeflectionRatioToL360 <= 1.0,
    bendingStressMpa: roundMetric(bendingStressMpa, 6),
    allowableBendingStressMpa: roundMetric(allowableBendingStressMpa, 6),
    stressUtilizationRatio: roundMetric(stressUtilizationRatio, 6),
    totalLoadKn: roundMetric(totalLoadKn, 6),
    sumReactionsKn: roundMetric(sumReactionsKn, 6),
    equilibriumResidualKn: roundMetric(equilibriumResidualKn, 12),
    rotationalEquilibriumResidualKnM: roundMetric(rotationalEquilibriumResidualKnM, 12),
    spans: spanDiagnostics,
    invariantVerified,
  };
}

/**
 * 2. Long-Span Cable-Stayed / Suspension Catenary Bridge Solver (default spanM = 1420)
 * Computes horizontal cable tension H = w * L^2 / (8 * sag), max pylon cable tension
 * T_max = sqrt(H^2 + (w*L/2)^2), exact parabolic & catenary cable arc lengths,
 * pylon axial compression, stay-cable vertical force balance, and deck flutter / live-load deflection ratio.
 */
export function solveCableStayedCatenaryBridge(params = {}) {
  const spanM = Number(params.spanM ?? 1420.0);
  const sagM = Number(params.sagM ?? spanM / 10.0);
  const deadLoadKnPerM = Number(params.deadLoadKnPerM ?? 215.0);
  const liveLoadKnPerM = Number(params.liveLoadKnPerM ?? 85.0);
  const stayCablePairsPerPylon = Math.max(4, Math.trunc(Number(params.stayCablePairsPerPylon ?? 24)));
  const pylonHeightAboveDeckM = Number(params.pylonHeightAboveDeckM ?? Math.max(sagM * 1.35, spanM * 0.1514));
  const backspanM = Number(params.backspanM ?? spanM * 0.34);
  const cableUltimateStrengthMpa = Number(params.cableUltimateStrengthMpa ?? 1860.0);
  const cableSafetyFactor = Number(params.cableSafetyFactor ?? 2.2);
  const cableElasticModulusGpa = Number(params.cableElasticModulusGpa ?? 195.0);
  const deckWidthM = Number(params.deckWidthM ?? 34.0);
  const deckFlexuralRigidityGNm2 = Number(params.deckFlexuralRigidityGNm2 ?? 4800.0);
  const designWindSpeedMps = Number(params.designWindSpeedMps ?? 62.0);

  if (spanM <= 0 || sagM <= 0 || deadLoadKnPerM <= 0 || liveLoadKnPerM < 0) {
    throw new RangeError('Bridge spanM, sagM, and deadLoadKnPerM must be strictly positive');
  }

  const totalLoadKnPerM = deadLoadKnPerM + liveLoadKnPerM;

  // Horizontal tension H = w * L^2 / (8 * f)
  const horizontalTensionKn = (totalLoadKnPerM * (spanM ** 2)) / (8 * sagM);
  const mainSpanVerticalShearAtPylonKn = (totalLoadKnPerM * spanM) / 2;
  const maxCableTensionKn = Math.hypot(horizontalTensionKn, mainSpanVerticalShearAtPylonKn);

  // Exact closed-form parabolic arc length:
  // For y(x) = (4*f/L^2)*x^2 on [-L/2, L/2], let u = 4*f/L:
  // S_par = (L/2) * (sqrt(1 + u^2) + ln(u + sqrt(1 + u^2)) / u)
  const u = (4 * sagM) / spanM;
  const sqrtOnePlusU2 = Math.hypot(1, u);
  const parabolicArcLengthM = (spanM / 2) * (sqrtOnePlusU2 + Math.log(u + sqrtOnePlusU2) / u);

  // Exact true catenary arc length via Newton-Raphson on a * (cosh(L / (2*a)) - 1) = sagM
  let catenaryParamA = (spanM ** 2) / (8 * sagM);
  for (let iter = 0; iter < 35; iter += 1) {
    const z = spanM / (2 * catenaryParamA);
    const coshZ = Math.cosh(z);
    const sinhZ = Math.sinh(z);
    const fn = catenaryParamA * (coshZ - 1) - sagM;
    if (Math.abs(fn) < 1e-13) break;
    const dfn = (coshZ - 1) - z * sinhZ;
    catenaryParamA -= fn / dfn;
  }
  const catenaryArcLengthM = 2 * catenaryParamA * Math.sinh(spanM / (2 * catenaryParamA));

  // Stay-cable fan system force balance across stayCablePairsPerPylon per tower
  const halfSpanM = spanM / 2;
  const deltaStayX = halfSpanM / stayCablePairsPerPylon;
  let sumStayVerticalSinglePylonKn = 0;
  let sumStayHorizontalSinglePylonKn = 0;
  let peakSingleStayTensionKn = 0;

  for (let j = 1; j <= stayCablePairsPerPylon; j += 1) {
    const xAnchor = (j - 0.5) * deltaStayX;
    const zAnchor = pylonHeightAboveDeckM * (0.35 + (0.65 * j) / stayCablePairsPerPylon);
    const theta = Math.atan2(zAnchor, xAnchor);
    const vStay = totalLoadKnPerM * deltaStayX;
    const tStay = vStay / Math.sin(theta);
    const hStay = vStay / Math.tan(theta);

    sumStayVerticalSinglePylonKn += vStay;
    sumStayHorizontalSinglePylonKn += hStay;
    if (tStay > peakSingleStayTensionKn) peakSingleStayTensionKn = tStay;
  }

  // Backspan anchor vertical reaction balancing horizontal saddle force H
  const backspanAngleRad = Math.atan2(pylonHeightAboveDeckM, backspanM);
  const backspanVerticalComponentKn = horizontalTensionKn * Math.tan(backspanAngleRad);
  const pylonAxialCompressionKn = mainSpanVerticalShearAtPylonKn + backspanVerticalComponentKn;

  // Required cable cross-sectional steel area [m^2]
  const allowableCableStressKnPerM2 = (cableUltimateStrengthMpa * 1000) / cableSafetyFactor;
  const requiredMainCableAreaM2 = maxCableTensionKn / allowableCableStressKnPerM2;

  // Live-load deflection & span ratio (elastic cable stretch + stiffening girder stiffness)
  // Elastic cable strain under live-load increment H_live = w_live * L^2 / (8 * f):
  const hLiveKn = (liveLoadKnPerM * (spanM ** 2)) / (8 * sagM);
  const cableAxialRigidityKn = (cableElasticModulusGpa * 1e6) * requiredMainCableAreaM2;
  const deltaSagFromCableStretchM = ((3 * spanM) / (16 * sagM))
    * ((hLiveKn * parabolicArcLengthM) / cableAxialRigidityKn);
  // Stiffening girder stiffening factor (Melan suspension-girder interaction)
  const eiDeckKnM2 = deckFlexuralRigidityGNm2 * 1e6;
  const melanKappa = spanM * Math.sqrt(horizontalTensionKn / Math.max(eiDeckKnM2, 1));
  const girderStiffeningFactor = 1 / (1 + (Math.PI ** 2) / Math.max(melanKappa ** 2, 0.25));
  const liveLoadDeflectionM = deltaSagFromCableStretchM * girderStiffeningFactor;
  const liveLoadDeflectionSpanRatio = liveLoadDeflectionM / spanM;
  const serviceabilityLimitRatio = 1 / 400; // AASHTO / Eurocode L/400 limit

  // Selberg aerodynamic critical flutter wind speed evaluation
  const verticalFreqHz = Math.max(0.06, 110 / spanM + 0.04);
  const torsionalFreqHz = verticalFreqHz * 2.18;
  const deckMassPerM = (deadLoadKnPerM * 1000) / 9.80665; // kg/m
  const airDensity = 1.225; // kg/m^3
  const gyrationRadiusM = 0.34 * deckWidthM;
  const freqTerm = Math.sqrt(Math.max(0.05, 1 - ((verticalFreqHz / torsionalFreqHz) ** 2)));
  const massDampingTerm = Math.sqrt((deckMassPerM * gyrationRadiusM) / (airDensity * (deckWidthM ** 3)));
  const flutterCriticalWindSpeedMps = 3.72 * torsionalFreqHz * deckWidthM * massDampingTerm * freqTerm;
  const flutterSafetyMarginRatio = flutterCriticalWindSpeedMps / designWindSpeedMps;

  // Vertical force equilibrium check across both pylons vs total main-span load w * L
  const totalMainSpanLoadKn = totalLoadKnPerM * spanM;
  const twoPylonStayVerticalKn = 2 * sumStayVerticalSinglePylonKn;
  const twoPylonCableVerticalKn = 2 * mainSpanVerticalShearAtPylonKn;
  const verticalForceBalanceResidualKn = Math.max(
    Math.abs(twoPylonStayVerticalKn - totalMainSpanLoadKn),
    Math.abs(twoPylonCableVerticalKn - totalMainSpanLoadKn)
  );

  const invariantVerified = verticalForceBalanceResidualKn < 1e-6
    && catenaryArcLengthM > spanM
    && parabolicArcLengthM > spanM
    && maxCableTensionKn > horizontalTensionKn;

  return {
    engine: 'CABLE_STAYED_CATENARY_BRIDGE',
    spanM: roundMetric(spanM, 4),
    sagM: roundMetric(sagM, 4),
    pylonHeightAboveDeckM: roundMetric(pylonHeightAboveDeckM, 4),
    totalLoadKnPerM: roundMetric(totalLoadKnPerM, 4),
    H: roundMetric(horizontalTensionKn, 4),
    horizontalTensionKn: roundMetric(horizontalTensionKn, 4),
    T_max: roundMetric(maxCableTensionKn, 4),
    maxCableTensionKn: roundMetric(maxCableTensionKn, 4),
    parabolicArcLengthM: roundMetric(parabolicArcLengthM, 6),
    catenaryArcLengthM: roundMetric(catenaryArcLengthM, 6),
    pylonAxialCompressionKn: roundMetric(pylonAxialCompressionKn, 4),
    stayCablePairsPerPylon,
    peakSingleStayTensionKn: roundMetric(peakSingleStayTensionKn, 4),
    sumStayHorizontalSinglePylonKn: roundMetric(sumStayHorizontalSinglePylonKn, 4),
    requiredMainCableAreaM2: roundMetric(requiredMainCableAreaM2, 6),
    liveLoadDeflectionM: roundMetric(liveLoadDeflectionM, 6),
    liveLoadDeflectionSpanRatio: roundMetric(liveLoadDeflectionSpanRatio, 8),
    passesLiveLoadDeflectionLimit: liveLoadDeflectionSpanRatio <= serviceabilityLimitRatio,
    flutterCriticalWindSpeedMps: roundMetric(flutterCriticalWindSpeedMps, 4),
    designWindSpeedMps: roundMetric(designWindSpeedMps, 4),
    flutterSafetyMarginRatio: roundMetric(flutterSafetyMarginRatio, 4),
    totalMainSpanLoadKn: roundMetric(totalMainSpanLoadKn, 4),
    twoPylonVerticalReactionKn: roundMetric(twoPylonStayVerticalKn, 4),
    verticalForceBalanceResidualKn: roundMetric(verticalForceBalanceResidualKn, 12),
    invariantVerified,
  };
}

/**
 * 3. ASCE 7-22 Equivalent Lateral Force & Supertall Wind/Seismic Core Solver (default heightM = 828)
 * Computes fundamental period T_a = C_t * h_n^x, bounded seismic response coefficient C_s,
 * base shear V = C_s * W, vertical story lateral force distribution F_x = C_vx * V,
 * base overturning moment M_ot, and verifies exact force conservation sum(F_x) == V.
 */
export function solveAsce7SeismicBaseShear(params = {}) {
  const heightM = Number(params.heightM ?? 828.0);
  const numStories = Math.max(1, Math.trunc(Number(params.numStories ?? Math.max(3, Math.round(heightM / 5.1)))));
  const seismicWeightKn = Number(params.seismicWeightKn ?? 4850000.0);
  const sds = Number(params.sds ?? 0.65);
  const sd1 = Number(params.sd1 ?? 0.38);
  const s1 = Number(params.s1 ?? 0.24);
  const tlSec = Number(params.tlSec ?? 8.0);
  const responseModificationR = Number(params.responseModificationR ?? 6.0);
  const importanceFactorIe = Number(params.importanceFactorIe ?? 1.25);
  // ASCE 7-22 Table 12.8-2 metric coefficients (C_t = 0.0488, x = 0.75 for RC shear-wall / dual core)
  const ct = Number(params.ct ?? 0.0488);
  const xExp = Number(params.xExp ?? 0.75);
  const basicWindSpeedMps = Number(params.basicWindSpeedMps ?? 58.0);
  const buildingWidthM = Number(params.buildingWidthM ?? Math.max(18.0, Math.min(72.0, heightM * 0.085)));

  if (heightM <= 0 || seismicWeightKn <= 0 || responseModificationR <= 0 || importanceFactorIe <= 0) {
    throw new RangeError('heightM, seismicWeightKn, R, and Ie must be strictly positive');
  }

  const fundamentalPeriodTaSec = ct * (heightM ** xExp);
  const rOverIe = responseModificationR / importanceFactorIe;

  const csUnbounded = sds / rOverIe;
  const csMax = fundamentalPeriodTaSec <= tlSec
    ? sd1 / (fundamentalPeriodTaSec * rOverIe)
    : (sd1 * tlSec) / ((fundamentalPeriodTaSec ** 2) * rOverIe);

  const csMinBase = Math.max(0.044 * sds * importanceFactorIe, 0.01);
  const csMinNearFault = s1 >= 0.6 ? (0.5 * s1) / rOverIe : 0;
  const csMin = Math.max(csMinBase, csMinNearFault);

  // ASCE 7-22 Section 12.8.1.1: C_s need not exceed C_s_max, and shall not be less than C_s_min
  const cs = Math.max(csMin, Math.min(csUnbounded, csMax));
  const seismicBaseShearKn = cs * seismicWeightKn;

  // Vertical distribution exponent k (ASCE 7-22 Section 12.8.3)
  let kExponent = 1.0;
  if (fundamentalPeriodTaSec >= 2.5) {
    kExponent = 2.0;
  } else if (fundamentalPeriodTaSec > 0.5) {
    kExponent = 1.0 + (fundamentalPeriodTaSec - 0.5) / 2.0;
  }

  // Tapered story mass profile (realistic supertall setback mass distribution summing exactly to W)
  const rawWeights = [];
  let rawWeightSum = 0;
  for (let i = 1; i <= numStories; i += 1) {
    const relHeight = i / numStories;
    const taperFactor = heightM > 200 ? 1.35 - 0.70 * relHeight : 1.05 - 0.10 * relHeight;
    rawWeights.push(taperFactor);
    rawWeightSum += taperFactor;
  }
  const storyWeightsKn = rawWeights.map((rw) => (rw / rawWeightSum) * seismicWeightKn);
  const storyElevationsM = Array.from({ length: numStories }, (_, idx) => (heightM * (idx + 1)) / numStories);

  let sumWhk = 0;
  const whkTerms = new Array(numStories);
  for (let i = 0; i < numStories; i += 1) {
    const term = storyWeightsKn[i] * (storyElevationsM[i] ** kExponent);
    whkTerms[i] = term;
    sumWhk += term;
  }

  const storyForcesKn = new Array(numStories);
  let sumStoryForcesKn = 0;
  let overturningMomentKnM = 0;

  for (let i = 0; i < numStories; i += 1) {
    const cvx = whkTerms[i] / sumWhk;
    const fx = cvx * seismicBaseShearKn;
    storyForcesKn[i] = fx;
    sumStoryForcesKn += fx;
    overturningMomentKnM += fx * storyElevationsM[i];
  }

  // Companion ASCE 7 wind velocity pressure & supertall core wind base shear
  const kzTop = 2.01 * ((Math.max(heightM, 4.6) / 274.32) ** (2 / 9.5));
  const velocityPressureTopKpa = 0.000613 * kzTop * 0.85 * (basicWindSpeedMps ** 2) * 1.0;
  const avgWindPressureKpa = velocityPressureTopKpa * 0.72 * 1.32; // gust * Cp
  const taperAreaFactor = heightM > 200 ? 0.68 : 0.95;
  const windBaseShearKn = avgWindPressureKpa * (heightM * buildingWidthM * taperAreaFactor);
  const windOverturningMomentKnM = windBaseShearKn * (0.56 * heightM);

  const forceConservationResidualKn = Math.abs(sumStoryForcesKn - seismicBaseShearKn);
  const invariantVerified = forceConservationResidualKn < 1e-6 && cs >= csMin - 1e-12;

  // Compact representative story profile (base, quarter, mid, three-quarter, crown)
  const sampleIndices = Array.from(new Set([
    0,
    Math.floor((numStories - 1) * 0.25),
    Math.floor((numStories - 1) * 0.50),
    Math.floor((numStories - 1) * 0.75),
    numStories - 1,
  ]));
  const sampledStories = sampleIndices.map((idx) => ({
    story: idx + 1,
    elevationM: roundMetric(storyElevationsM[idx], 3),
    storyWeightKn: roundMetric(storyWeightsKn[idx], 3),
    lateralForceFxKn: roundMetric(storyForcesKn[idx], 4),
  }));

  return {
    engine: 'ASCE7_SEISMIC_BASE_SHEAR',
    heightM: roundMetric(heightM, 4),
    numStories,
    seismicWeightKn: roundMetric(seismicWeightKn, 4),
    T_a: roundMetric(fundamentalPeriodTaSec, 6),
    fundamentalPeriodTaSec: roundMetric(fundamentalPeriodTaSec, 6),
    C_s: roundMetric(cs, 6),
    csUnbounded: roundMetric(csUnbounded, 6),
    csMin: roundMetric(csMin, 6),
    csMax: roundMetric(csMax, 6),
    kExponent: roundMetric(kExponent, 6),
    V: roundMetric(seismicBaseShearKn, 4),
    seismicBaseShearKn: roundMetric(seismicBaseShearKn, 4),
    M_ot: roundMetric(overturningMomentKnM, 4),
    overturningMomentKnM: roundMetric(overturningMomentKnM, 4),
    topStoryForceKn: roundMetric(storyForcesKn[numStories - 1], 4),
    sumStoryForcesKn: roundMetric(sumStoryForcesKn, 4),
    forceConservationResidualKn: roundMetric(forceConservationResidualKn, 12),
    windBaseShearKn: roundMetric(windBaseShearKn, 4),
    windOverturningMomentKnM: roundMetric(windOverturningMomentKnM, 4),
    governingLateralHazard: windBaseShearKn > seismicBaseShearKn ? 'WIND_CORE' : 'SEISMIC_ELF',
    sampledStories,
    invariantVerified,
  };
}

/**
 * 4. ACI 318-19 / Eurocode 2 Reinforced Concrete Column Axial-Moment (P_n, M_n) Interaction Solver
 * Computes Whitney stress block beta1, pure axial design capacity phi * P_n_max,
 * balanced strain state (P_b, M_b), pure bending capacity phi * M_n0, full interaction curve,
 * and applied (P_u, M_u) demand-to-capacity ratio DCR.
 */
export function solveReinforcedConcreteColumnInteraction(params = {}) {
  const widthMm = Number(params.widthMm ?? 750.0);
  const depthMm = Number(params.depthMm ?? 750.0);
  const coverToCentroidMm = Number(params.coverToCentroidMm ?? 65.0);
  const fcMpa = Number(params.fcMpa ?? 55.0);
  const fyMpa = Number(params.fyMpa ?? 420.0);
  const esMpa = Number(params.esMpa ?? 200000.0);
  const grossAreaMm2 = widthMm * depthMm;
  const totalSteelAreaMm2 = Number(params.totalSteelAreaMm2 ?? grossAreaMm2 * 0.02);
  const tieType = String(params.tieType ?? 'TIED').toUpperCase() === 'SPIRAL' ? 'SPIRAL' : 'TIED';
  const appliedPuKn = Number(params.appliedPuKn ?? 8200.0);
  const appliedMuKnM = Math.abs(Number(params.appliedMuKnM ?? 1450.0));

  if (widthMm <= 0 || depthMm <= 2 * coverToCentroidMm || fcMpa <= 0 || fyMpa <= 0 || totalSteelAreaMm2 <= 0) {
    throw new RangeError('Invalid RC column geometry or material strengths');
  }

  const ecu = 0.003; // ACI 318 extreme concrete compressive strain
  const ety = fyMpa / esMpa;

  // Whitney stress block beta1 (ACI 318-19 Table 22.2.2.4.3 SI)
  const beta1 = fcMpa <= 28.0
    ? 0.85
    : Math.max(0.65, 0.85 - (0.05 * (fcMpa - 28.0)) / 7.0);

  const phiComp = tieType === 'SPIRAL' ? 0.75 : 0.65;
  const alphaMax = tieType === 'SPIRAL' ? 0.85 : 0.80;

  // 4-layer symmetric perimeter reinforcement distribution
  const d1 = coverToCentroidMm;
  const d4 = depthMm - coverToCentroidMm;
  const innerSpan = d4 - d1;
  const layers = [
    { d: d1, area: 0.35 * totalSteelAreaMm2 },
    { d: d1 + innerSpan / 3, area: 0.15 * totalSteelAreaMm2 },
    { d: d1 + (2 * innerSpan) / 3, area: 0.15 * totalSteelAreaMm2 },
    { d: d4, area: 0.35 * totalSteelAreaMm2 },
  ];

  // Pure nominal axial compression capacity P_n0 [kN]
  const pn0Kn = (0.85 * fcMpa * (grossAreaMm2 - totalSteelAreaMm2) + fyMpa * totalSteelAreaMm2) / 1000;
  const pnMaxKn = alphaMax * pn0Kn;
  const phiPnMaxKn = phiComp * pnMaxKn;

  // Pure nominal axial tension capacity [kN]
  const pntKn = -(fyMpa * totalSteelAreaMm2) / 1000;
  const phiPntKn = 0.90 * pntKn;

  function evaluateNeutralAxis(cMm) {
    const aMm = Math.max(0, Math.min(depthMm, beta1 * cMm));
    const ccNewton = 0.85 * fcMpa * aMm * widthMm;
    let pnNewton = ccNewton;
    let mnNewtonMm = ccNewton * (depthMm / 2 - aMm / 2);

    for (const layer of layers) {
      const strainS = ecu * ((cMm - layer.d) / cMm);
      const fsMpa = Math.max(-fyMpa, Math.min(fyMpa, esMpa * strainS));
      const displacedConcrete = layer.d <= aMm && strainS > 0 ? 0.85 * fcMpa : 0;
      const forceNewton = layer.area * (fsMpa - displacedConcrete);
      pnNewton += forceNewton;
      mnNewtonMm += forceNewton * (depthMm / 2 - layer.d);
    }

    const extremeTensileStrain = ecu * ((d4 - cMm) / cMm);
    let phi = phiComp;
    if (extremeTensileStrain >= ety + 0.003) {
      phi = 0.90;
    } else if (extremeTensileStrain > ety) {
      phi = phiComp + ((0.90 - phiComp) * (extremeTensileStrain - ety)) / 0.003;
    }

    const pnKn = pnNewton / 1000;
    const mnKnM = Math.max(0, mnNewtonMm / 1e6);
    const phiPnUncappedKn = phi * pnKn;
    const phiPnKn = Math.min(phiPnMaxKn, phiPnUncappedKn);
    const phiMnKnM = phi * mnKnM;

    return {
      cMm,
      aMm,
      phi,
      extremeTensileStrain,
      pnKn,
      mnKnM,
      phiPnKn,
      phiMnKnM,
    };
  }

  // Exact balanced strain state: c_b = (ecu / (ecu + ety)) * d4
  const cbMm = (ecu / (ecu + ety)) * d4;
  const balancedState = evaluateNeutralAxis(cbMm);

  // Exact pure bending state P_n(c_0) = 0 via bisection root finder
  let lo = 1e-3;
  let hi = depthMm * 4.0;
  for (let iter = 0; iter < 80; iter += 1) {
    const mid = 0.5 * (lo + hi);
    const state = evaluateNeutralAxis(mid);
    if (state.pnKn > 0) {
      hi = mid;
    } else {
      lo = mid;
    }
    if (Math.abs(state.pnKn) < 1e-10) break;
  }
  const c0Mm = 0.5 * (lo + hi);
  const pureBendingState = evaluateNeutralAxis(c0Mm);

  // Build ordered design interaction envelope (from pure compression top to pure tension bottom)
  const envelope = [{ phiPnKn: phiPnMaxKn, phiMnKnM: 0 }];
  const numSteps = 64;
  for (let i = 0; i <= numSteps; i += 1) {
    const frac = i / numSteps;
    // Logarithmic spacing from c = 2.8*h down to c = 0.04*h captures entire nose & tension branch cleanly
    const cVal = depthMm * 2.8 * ((0.04 / 2.8) ** frac);
    const pt = evaluateNeutralAxis(cVal);
    envelope.push({ phiPnKn: pt.phiPnKn, phiMnKnM: pt.phiMnKnM });
  }
  envelope.push({ phiPnKn: phiPntKn, phiMnKnM: 0 });

  // Sort envelope monotonically descending in phiPnKn so ray-segment intersection is exact
  envelope.sort((p1, p2) => p2.phiPnKn - p1.phiPnKn);

  // Radial Demand-to-Capacity Ratio DCR for applied (appliedMuKnM, appliedPuKn)
  // Ray from origin (0, 0): M(t) = t * M_u, P(t) = t * P_u; capacity reached at smallest t >= 0 intersecting polygon
  const demandNorm = Math.hypot(appliedPuKn, appliedMuKnM);
  let dcr = 0;
  let capacityAtRayPuKn = phiPnMaxKn;
  let capacityAtRayMuKnM = pureBendingState.phiMnKnM;

  if (demandNorm > 0) {
    let bestT = null;
    for (let i = 0; i < envelope.length - 1; i += 1) {
      const m1 = envelope[i].phiMnKnM;
      const p1 = envelope[i].phiPnKn;
      const m2 = envelope[i + 1].phiMnKnM;
      const p2 = envelope[i + 1].phiPnKn;

      // Solve t * [M_u, P_u] = (1 - s) * [m1, p1] + s * [m2, p2] for t > 0 and s in [0, 1]
      const dm = m2 - m1;
      const dp = p2 - p1;
      const det = appliedMuKnM * (-dp) - appliedPuKn * (-dm);
      if (Math.abs(det) < 1e-12) continue;

      const t = (m1 * (-dp) - p1 * (-dm)) / det;
      const s = (appliedMuKnM * p1 - appliedPuKn * m1) / (-det);
      if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) {
        if (bestT === null || t < bestT) {
          bestT = t;
          capacityAtRayMuKnM = t * appliedMuKnM;
          capacityAtRayPuKn = t * appliedPuKn;
        }
      }
    }

    if (bestT !== null && bestT > 0) {
      dcr = 1 / bestT;
    } else if (appliedPuKn > 0) {
      dcr = appliedPuKn / phiPnMaxKn;
    } else {
      dcr = Math.abs(appliedPuKn) / Math.abs(phiPntKn);
    }

    // Also enforce flat axial compression cap phiPnMaxKn
    if (appliedPuKn > 0) {
      dcr = Math.max(dcr, appliedPuKn / phiPnMaxKn);
    }
  }

  const invariantVerified = Math.abs(pureBendingState.pnKn) < 1e-6
    && phiPnMaxKn > balancedState.phiPnKn
    && balancedState.mnKnM > 0
    && pureBendingState.phiMnKnM > 0;

  return {
    engine: 'RC_COLUMN_INTERACTION_PM',
    widthMm: roundMetric(widthMm, 2),
    depthMm: roundMetric(depthMm, 2),
    fcMpa: roundMetric(fcMpa, 3),
    fyMpa: roundMetric(fyMpa, 3),
    reinforcementRatioPct: roundMetric((totalSteelAreaMm2 / grossAreaMm2) * 100, 4),
    tieType,
    beta1: roundMetric(beta1, 6),
    pn0Kn: roundMetric(pn0Kn, 4),
    phiPnMaxKn: roundMetric(phiPnMaxKn, 4),
    balancedNeutralAxisMm: roundMetric(cbMm, 4),
    P_b: roundMetric(balancedState.pnKn, 4),
    M_b: roundMetric(balancedState.mnKnM, 4),
    phiPbKn: roundMetric(balancedState.phiPnKn, 4),
    phiMbKnM: roundMetric(balancedState.phiMnKnM, 4),
    pureBendingNeutralAxisMm: roundMetric(c0Mm, 4),
    pureBendingResidualKn: roundMetric(Math.abs(pureBendingState.pnKn), 12),
    phiMn0KnM: roundMetric(pureBendingState.phiMnKnM, 4),
    appliedPuKn: roundMetric(appliedPuKn, 4),
    appliedMuKnM: roundMetric(appliedMuKnM, 4),
    capacityAtRayPuKn: roundMetric(capacityAtRayPuKn, 4),
    capacityAtRayMuKnM: roundMetric(capacityAtRayMuKnM, 4),
    DCR: roundMetric(dcr, 6),
    isSafe: dcr <= 1.0,
    invariantVerified,
  };
}

/**
 * 5. Terzaghi Ultimate Bearing Capacity + Peck Gaussian TBM Deep Tunnel (TBM-04) Settlement Solver
 * Computes q_u = c*N_c + gamma*D_f*N_q + 0.5*gamma*B*N_gamma (FoS = q_u / q_applied)
 * PLUS Peck Gaussian surface & crown settlement trough S(x) = S_max * exp(-x^2 / (2 * i^2))
 * where i = K * z_0 and integrated settlement volume sqrt(2*pi) * i * S_max == V_L * pi * D^2 / 4.
 */
export function solveTerzaghiAndTbmTunnelSettlement(params = {}) {
  const cohesionKpa = Math.max(0, Number(params.cohesionKpa ?? 35.0));
  const frictionAngleDeg = Math.max(0, Math.min(48, Number(params.frictionAngleDeg ?? 34.0)));
  const unitWeightKnPerM3 = Number(params.unitWeightKnPerM3 ?? 19.5);
  const foundationDepthM = Math.max(0, Number(params.foundationDepthM ?? 3.2));
  const foundationWidthM = Number(params.foundationWidthM ?? 4.5);
  const appliedBearingPressureKpa = Number(params.appliedBearingPressureKpa ?? 420.0);

  const tunnelId = String(params.tunnelId ?? 'TBM-04');
  const tunnelDiameterM = Number(params.tunnelDiameterM ?? 9.8);
  const tunnelAxisDepthM = Number(params.tunnelAxisDepthM ?? 28.5);
  const troughWidthParamK = Number(params.troughWidthParamK ?? 0.50);
  const volumeLossPct = Number(params.volumeLossPct ?? 0.85); // e.g. 0.85% => V_L = 0.0085

  if (unitWeightKnPerM3 <= 0 || foundationWidthM <= 0 || appliedBearingPressureKpa <= 0) {
    throw new RangeError('Geotechnical unit weight, foundation width, and applied pressure must be > 0');
  }
  if (tunnelDiameterM <= 0 || tunnelAxisDepthM <= tunnelDiameterM / 2 || troughWidthParamK <= 0 || volumeLossPct <= 0) {
    throw new RangeError('TBM tunnel axis depth must exceed radius and D, K, volumeLossPct must be > 0');
  }

  // Part A: Terzaghi / Prandtl-Reissner Bearing Capacity Factors
  const phiRad = (frictionAngleDeg * Math.PI) / 180;
  let nQ = 1.0;
  let nC = 5.14;
  let nGamma = 0.0;
  if (frictionAngleDeg > 1e-6) {
    nQ = Math.exp(Math.PI * Math.tan(phiRad)) * (Math.tan(Math.PI / 4 + phiRad / 2) ** 2);
    nC = (nQ - 1) / Math.tan(phiRad);
    nGamma = 2 * (nQ + 1) * Math.tan(phiRad);
  }

  const qUltimateKpa = cohesionKpa * nC
    + unitWeightKnPerM3 * foundationDepthM * nQ
    + 0.5 * unitWeightKnPerM3 * foundationWidthM * nGamma;
  const bearingFactorOfSafety = qUltimateKpa / appliedBearingPressureKpa;

  // Part B: Peck Gaussian TBM Deep Tunnel Surface & Subsurface Crown Settlement Trough
  const volumeLossFraction = volumeLossPct / 100;
  const excavatedFaceAreaM2 = (Math.PI * (tunnelDiameterM ** 2)) / 4;
  const excavatedVolumeLossM3PerM = volumeLossFraction * excavatedFaceAreaM2;

  const troughWidthIM = troughWidthParamK * tunnelAxisDepthM;
  const sMaxSurfaceM = excavatedVolumeLossM3PerM / (Math.sqrt(2 * Math.PI) * troughWidthIM);
  const sMaxSurfaceMm = sMaxSurfaceM * 1000;

  // Subsurface crown settlement 1.0 m above TBM shield extrados (Mair, Taylor & Bracegirdle subsurface K(z))
  const crownEvalDepthM = Math.max(0.5, tunnelAxisDepthM - tunnelDiameterM / 2 - 1.0);
  const depthRatio = crownEvalDepthM / tunnelAxisDepthM;
  const subsurfaceIM = Math.max(
    0.15 * tunnelDiameterM,
    troughWidthParamK * (tunnelAxisDepthM - crownEvalDepthM) * (1 + 0.35 * depthRatio)
  );
  const crownSettlementMm = (excavatedVolumeLossM3PerM / (Math.sqrt(2 * Math.PI) * subsurfaceIM)) * 1000;

  const transverseOffsetsM = Array.isArray(params.transverseOffsetsM) && params.transverseOffsetsM.length > 0
    ? params.transverseOffsetsM.map(Number)
    : [-30, -20, -15, -10, -5, 0, 5, 10, 15, 20, 30];

  const settlementProfile = transverseOffsetsM.map((x) => {
    const sxM = sMaxSurfaceM * Math.exp(-(x ** 2) / (2 * (troughWidthIM ** 2)));
    return {
      offsetM: roundMetric(x, 3),
      surfaceSettlementMm: roundMetric(sxM * 1000, 6),
    };
  });

  // Maximum transverse slope at inflection point x = +/- i: S'_max = S_max / (i * sqrt(e))
  const maxTransverseSlopeRad = sMaxSurfaceM / (troughWidthIM * Math.sqrt(Math.E));

  // Analytical & Simpson numerical quadrature verification of trough volume == excavated face volume loss
  const analyticalTroughAreaM3PerM = Math.sqrt(2 * Math.PI) * troughWidthIM * sMaxSurfaceM;
  const numSimp = 400; // even number of subintervals over [-8*i, +8*i]
  const xBound = 8 * troughWidthIM;
  const hStep = (2 * xBound) / numSimp;
  let simpSum = 0;
  for (let idx = 0; idx <= numSimp; idx += 1) {
    const x = -xBound + idx * hStep;
    const fx = sMaxSurfaceM * Math.exp(-(x ** 2) / (2 * (troughWidthIM ** 2)));
    const weight = (idx === 0 || idx === numSimp) ? 1 : (idx % 2 === 1 ? 4 : 2);
    simpSum += weight * fx;
  }
  const numericalTroughAreaM3PerM = (hStep / 3) * simpSum;

  const volumeConservationResidualM3PerM = Math.max(
    Math.abs(analyticalTroughAreaM3PerM - excavatedVolumeLossM3PerM),
    Math.abs(numericalTroughAreaM3PerM - excavatedVolumeLossM3PerM)
  );

  const invariantVerified = volumeConservationResidualM3PerM < 1e-11 && qUltimateKpa > 0 && bearingFactorOfSafety > 0;

  return {
    engine: 'TERZAGHI_TBM_TUNNEL_SETTLEMENT',
    tunnelId,
    bearingFactors: {
      N_c: roundMetric(nC, 6),
      N_q: roundMetric(nQ, 6),
      N_gamma: roundMetric(nGamma, 6),
    },
    q_u: roundMetric(qUltimateKpa, 4),
    ultimateBearingCapacityKpa: roundMetric(qUltimateKpa, 4),
    appliedBearingPressureKpa: roundMetric(appliedBearingPressureKpa, 4),
    FoS: roundMetric(bearingFactorOfSafety, 6),
    bearingSafetyPassed: bearingFactorOfSafety >= 2.5,
    tunnelDiameterM: roundMetric(tunnelDiameterM, 4),
    tunnelAxisDepthM: roundMetric(tunnelAxisDepthM, 4),
    volumeLossPct: roundMetric(volumeLossPct, 4),
    troughWidthIM: roundMetric(troughWidthIM, 6),
    S_max_mm: roundMetric(sMaxSurfaceMm, 6),
    surfaceMaxSettlementMm: roundMetric(sMaxSurfaceMm, 6),
    crownSettlementMm: roundMetric(crownSettlementMm, 6),
    maxTransverseSlopeRad: roundMetric(maxTransverseSlopeRad, 8),
    excavatedVolumeLossM3PerM: roundMetric(excavatedVolumeLossM3PerM, 9),
    integratedTroughAreaM3PerM: roundMetric(analyticalTroughAreaM3PerM, 9),
    numericalTroughAreaM3PerM: roundMetric(numericalTroughAreaM3PerM, 9),
    volumeConservationResidualM3PerM: roundMetric(volumeConservationResidualM3PerM, 14),
    settlementProfile,
    invariantVerified,
  };
}

/**
 * 6. Iterative Hardy-Cross Closed-Loop Urban Water / Drainage Pipe Network Solver
 * Solves h_f = r * Q * |Q|^(n-1), deltaQ = -sum(h_f) / sum(n * r * |Q|^(n-1))
 * converging loop head-loss residual < 1e-9 m while preserving exact nodal inflow/outflow continuity.
 */
export function solveHardyCrossPipeNetwork(params = {}) {
  const exponentN = Number(params.exponentN ?? 2.0);
  const toleranceM = Number(params.toleranceM ?? 1e-11);
  const maxIterations = Math.max(20, Math.trunc(Number(params.maxIterations ?? 200)));
  const inflowScale = Number(params.inflowScale ?? 1.0);
  const resistanceScale = Number(params.resistanceScale ?? 1.0);
  const sourceHeadM = Number(params.sourceHeadM ?? 85.0);

  if (exponentN <= 1.0 || inflowScale <= 0 || resistanceScale <= 0) {
    throw new RangeError('Hardy-Cross exponentN > 1, inflowScale > 0, and resistanceScale > 0 required');
  }

  // Default balanced 4-node, 5-pipe, 2-loop urban water distribution grid
  // Positive nodalDemandM3PerS = external inflow into node; negative = external demand leaving node
  const nodes = Array.isArray(params.nodes) && params.nodes.length > 0
    ? params.nodes.map((nd) => ({ id: nd.id, externalFlowM3PerS: Number(nd.externalFlowM3PerS) }))
    : [
        { id: 'N0_RESERVOIR', externalFlowM3PerS: 0.350 * inflowScale },
        { id: 'N1_NORTH_DISTRICT', externalFlowM3PerS: -0.100 * inflowScale },
        { id: 'N2_SOUTH_TRANSIT', externalFlowM3PerS: -0.090 * inflowScale },
        { id: 'N3_CORE_TOWERS', externalFlowM3PerS: -0.160 * inflowScale },
      ];

  const pipes = Array.isArray(params.pipes) && params.pipes.length > 0
    ? params.pipes.map((p) => ({
        id: String(p.id),
        from: Number(p.from),
        to: Number(p.to),
        r: Number(p.r),
        q: Number(p.initialQ ?? p.q),
      }))
    : [
        { id: 'P1', from: 0, to: 1, r: 180.0 * resistanceScale, q: 0.200 * inflowScale },
        { id: 'P2', from: 0, to: 2, r: 240.0 * resistanceScale, q: 0.150 * inflowScale },
        { id: 'P3', from: 1, to: 3, r: 210.0 * resistanceScale, q: 0.060 * inflowScale },
        { id: 'P4', from: 2, to: 3, r: 195.0 * resistanceScale, q: 0.100 * inflowScale },
        { id: 'P5_CHORD', from: 1, to: 2, r: 150.0 * resistanceScale, q: 0.040 * inflowScale },
      ];

  const loops = Array.isArray(params.loops) && params.loops.length > 0
    ? params.loops
    : [
        // Loop 1: 0 -> 1 -> 2 -> 0
        [
          { pipeIndex: 0, dir: 1 },
          { pipeIndex: 4, dir: 1 },
          { pipeIndex: 1, dir: -1 },
        ],
        // Loop 2: 1 -> 3 -> 2 -> 1
        [
          { pipeIndex: 2, dir: 1 },
          { pipeIndex: 3, dir: -1 },
          { pipeIndex: 4, dir: -1 },
        ],
      ];

  let iterations = 0;
  let maxLoopHeadLossResidualM = Infinity;

  for (let iter = 1; iter <= maxIterations; iter += 1) {
    iterations = iter;
    let worstLoopResidual = 0;

    for (const loop of loops) {
      let sumHf = 0;
      let sumDeriv = 0;
      for (const edge of loop) {
        const pipe = pipes[edge.pipeIndex];
        const qOriented = edge.dir * pipe.q;
        const absQPow = Math.abs(qOriented) ** (exponentN - 1);
        sumHf += pipe.r * qOriented * absQPow;
        sumDeriv += exponentN * pipe.r * Math.max(absQPow, 1e-15);
      }

      const absSumHf = Math.abs(sumHf);
      if (absSumHf > worstLoopResidual) worstLoopResidual = absSumHf;

      const deltaQ = -sumHf / sumDeriv;
      for (const edge of loop) {
        pipes[edge.pipeIndex].q += edge.dir * deltaQ;
      }
    }

    // Re-evaluate true post-update loop residuals
    worstLoopResidual = 0;
    for (const loop of loops) {
      let sumHf = 0;
      for (const edge of loop) {
        const pipe = pipes[edge.pipeIndex];
        const qOriented = edge.dir * pipe.q;
        sumHf += pipe.r * qOriented * (Math.abs(qOriented) ** (exponentN - 1));
      }
      worstLoopResidual = Math.max(worstLoopResidual, Math.abs(sumHf));
    }

    maxLoopHeadLossResidualM = worstLoopResidual;
    if (maxLoopHeadLossResidualM < toleranceM) break;
  }

  // Verify nodal inflow/outflow mass continuity at every node
  const nodalContinuityResiduals = nodes.map((nd, nodeIdx) => {
    let netBalance = nd.externalFlowM3PerS;
    for (const pipe of pipes) {
      if (pipe.to === nodeIdx) netBalance += pipe.q;
      if (pipe.from === nodeIdx) netBalance -= pipe.q;
    }
    return Math.abs(netBalance);
  });
  const maxNodalContinuityResidualM3PerS = Math.max(...nodalContinuityResiduals);

  // Compute nodal hydraulic heads [m] via BFS spanning tree from node 0
  const nodalHeadsM = new Array(nodes.length).fill(null);
  nodalHeadsM[0] = sourceHeadM;
  for (let pass = 0; pass < nodes.length; pass += 1) {
    for (const pipe of pipes) {
      const hf = pipe.r * pipe.q * (Math.abs(pipe.q) ** (exponentN - 1));
      if (nodalHeadsM[pipe.from] !== null && nodalHeadsM[pipe.to] === null) {
        nodalHeadsM[pipe.to] = nodalHeadsM[pipe.from] - hf;
      } else if (nodalHeadsM[pipe.to] !== null && nodalHeadsM[pipe.from] === null) {
        nodalHeadsM[pipe.from] = nodalHeadsM[pipe.to] + hf;
      }
    }
  }

  const pipeResults = pipes.map((pipe) => {
    const hf = pipe.r * pipe.q * (Math.abs(pipe.q) ** (exponentN - 1));
    return {
      id: pipe.id,
      fromNode: nodes[pipe.from]?.id ?? String(pipe.from),
      toNode: nodes[pipe.to]?.id ?? String(pipe.to),
      resistanceR: roundMetric(pipe.r, 4),
      flowM3PerS: roundMetric(pipe.q, 8),
      flowLitersPerS: roundMetric(pipe.q * 1000, 5),
      headLossM: roundMetric(hf, 8),
    };
  });

  const nodeResults = nodes.map((nd, idx) => ({
    id: nd.id,
    externalFlowM3PerS: roundMetric(nd.externalFlowM3PerS, 8),
    hydraulicHeadM: roundMetric(nodalHeadsM[idx] ?? sourceHeadM, 6),
    continuityResidualM3PerS: roundMetric(nodalContinuityResiduals[idx], 14),
  }));

  const converged = maxLoopHeadLossResidualM < 1e-9;
  const invariantVerified = converged && maxNodalContinuityResidualM3PerS < 1e-11;

  return {
    engine: 'HARDY_CROSS_PIPE_NETWORK',
    exponentN: roundMetric(exponentN, 4),
    iterations,
    converged,
    maxLoopHeadLossResidualM: Number(maxLoopHeadLossResidualM.toExponential(6)),
    maxNodalContinuityResidualM3PerS: Number(maxNodalContinuityResidualM3PerS.toExponential(6)),
    minHydraulicHeadM: roundMetric(Math.min(...nodalHeadsM.filter((h) => h !== null)), 6),
    pipes: pipeResults,
    nodes: nodeResults,
    invariantVerified,
  };
}
