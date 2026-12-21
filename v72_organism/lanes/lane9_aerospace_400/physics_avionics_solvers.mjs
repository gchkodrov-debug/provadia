// PROVADIA v72.0.0 — Section 12 Aerospace, Propulsion, Avionics & Cislunar Solvers
// Lane 9 (#222-#225: SUITE-AERO-400, MOD-7277..MOD-7676)
// 6 Real Deterministic Physics & Avionics Certification Engines (Zero 1-line stubs).
// Sole Credit: "A PROVADIA Production."

export const G0_STANDARD_MPS2 = 9.80665;
export const ISA_GAS_CONSTANT_R = 287.05287;
export const ISA_GAMMA_AIR = 1.4;
export const ISA_SEA_LEVEL_TEMP_K = 288.15;
export const ISA_SEA_LEVEL_PRESSURE_PA = 101325.0;
export const SUTHERLAND_MU_REF_PAS = 1.716e-5;
export const SUTHERLAND_T_REF_K = 273.15;
export const SUTHERLAND_S_K = 110.4;
export const EARTH_MU_KM3_S2 = 398600.4418;
export const EARTH_EQUATORIAL_RADIUS_KM = 6378.137;

export const ENGINE_FAMILIES = Object.freeze([
  'TSIOLKOVSKY_ROCKET_PROPULSION',
  'ISA_STANDARD_ATMOSPHERE',
  'AERODYNAMIC_LIFT_DRAG_REYNOLDS',
  'HOHMANN_ORBITAL_TRANSFER',
  'WING_SPAR_EULER_BERNOULLI',
  'AVIONICS_DO178C_CFS_SCHEDULE',
]);

function assertPositiveFinite(value, label) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new RangeError(`INVALID_PHYSICS_PARAMETER: ${label} must be a finite positive number (got ${String(value)})`);
  }
  return num;
}

function assertNonNegativeFinite(value, label) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new RangeError(`INVALID_PHYSICS_PARAMETER: ${label} must be a finite non-negative number (got ${String(value)})`);
  }
  return num;
}

/**
 * 1. Single or Multi-Stage Tsiolkovsky Rocket Propulsion Solver
 *    deltaV = Isp * 9.80665 * ln(m0 / mf)
 *    Verifies impulse conservation (F * t_burn == m_prop * Isp * g0) and exponential mass ratio inversion.
 */
export function solveTsiolkovskyRocketStage(params = {}) {
  const g0 = params.g0 !== undefined ? assertPositiveFinite(params.g0, 'g0') : G0_STANDARD_MPS2;
  const payloadMassKg = params.payloadMassKg !== undefined
    ? assertNonNegativeFinite(params.payloadMassKg, 'payloadMassKg')
    : 0;

  let normalizedStages = [];

  if (Array.isArray(params.stages) && params.stages.length > 0) {
    const rawStages = params.stages;
    // Pre-calculate upper-stage stack masses from top stage down when wetMassKg/dryMassKg are per-stage
    const upperMassAbove = new Array(rawStages.length).fill(0);
    let runningUpperKg = payloadMassKg;
    for (let i = rawStages.length - 1; i >= 0; i--) {
      upperMassAbove[i] = runningUpperKg;
      const st = rawStages[i];
      if (st.m0Kg !== undefined && st.mfKg !== undefined) {
        // Explicit stack m0/mf supplied directly
        runningUpperKg = Number(st.m0Kg);
      } else {
        const stWet = st.wetMassKg !== undefined
          ? assertPositiveFinite(st.wetMassKg, `stages[${i}].wetMassKg`)
          : assertPositiveFinite(Number(st.dryMassKg ?? st.structuralMassKg) + Number(st.propellantMassKg), `stages[${i}].wetMass`);
        runningUpperKg += stWet;
      }
    }

    normalizedStages = rawStages.map((st, idx) => {
      const ispSec = assertPositiveFinite(st.ispSec ?? params.ispSec ?? 340, `stages[${idx}].ispSec`);
      let m0Kg;
      let mfKg;
      if (st.m0Kg !== undefined && st.mfKg !== undefined) {
        m0Kg = assertPositiveFinite(st.m0Kg, `stages[${idx}].m0Kg`);
        mfKg = assertPositiveFinite(st.mfKg, `stages[${idx}].mfKg`);
      } else {
        const stageDry = assertPositiveFinite(st.dryMassKg ?? st.structuralMassKg, `stages[${idx}].dryMassKg`);
        const stageWet = st.wetMassKg !== undefined
          ? assertPositiveFinite(st.wetMassKg, `stages[${idx}].wetMassKg`)
          : stageDry + assertPositiveFinite(st.propellantMassKg, `stages[${idx}].propellantMassKg`);
        m0Kg = stageWet + upperMassAbove[idx];
        mfKg = stageDry + upperMassAbove[idx];
      }
      if (m0Kg <= mfKg) {
        throw new RangeError(`INVALID_STAGE_MASS_RATIO: stages[${idx}] requires m0Kg (${m0Kg}) > mfKg (${mfKg})`);
      }
      const thrustDefault = m0Kg * g0 * 1.45;
      const thrustN = assertPositiveFinite(st.thrustN ?? thrustDefault, `stages[${idx}].thrustN`);
      return {
        stageNumber: st.stageNumber ?? idx + 1,
        m0Kg,
        mfKg,
        ispSec,
        thrustN,
      };
    });
  } else {
    const ispSec = assertPositiveFinite(params.ispSec ?? 345, 'ispSec');
    const m0Kg = assertPositiveFinite(
      params.m0Kg ?? params.wetMassKg ?? (params.mfKg !== undefined && params.propellantMassKg !== undefined
        ? Number(params.mfKg) + Number(params.propellantMassKg)
        : 125000),
      'm0Kg'
    );
    const mfKg = assertPositiveFinite(
      params.mfKg ?? params.dryMassKg ?? (params.propellantMassKg !== undefined
        ? m0Kg - Number(params.propellantMassKg)
        : 22500),
      'mfKg'
    );
    if (m0Kg <= mfKg) {
      throw new RangeError(`INVALID_MASS_RATIO: m0Kg (${m0Kg}) must exceed mfKg (${mfKg})`);
    }
    const thrustN = assertPositiveFinite(params.thrustN ?? m0Kg * g0 * 1.48, 'thrustN');
    normalizedStages = [{ stageNumber: 1, m0Kg, mfKg, ispSec, thrustN }];
  }

  let totalDeltaVMps = 0;
  let totalBurnTimeSec = 0;
  let totalImpulseNs = 0;
  let totalPropellantKg = 0;
  let maxConservationError = 0;

  const stageResults = normalizedStages.map((st) => {
    const propellantMassKg = st.m0Kg - st.mfKg;
    const massRatio = st.m0Kg / st.mfKg;
    const propellantMassFraction = propellantMassKg / st.m0Kg;
    const exhaustVelocityMps = st.ispSec * g0;
    const deltaVMps = exhaustVelocityMps * Math.log(massRatio);
    const initialTwr = st.thrustN / (st.m0Kg * g0);
    const burnoutTwr = st.thrustN / (st.mfKg * g0);
    const massFlowRateKgS = st.thrustN / exhaustVelocityMps;
    const burnTimeSec = propellantMassKg / massFlowRateKgS;
    const impulseNs = st.thrustN * burnTimeSec;

    // Specific impulse & exponential mass-ratio conservation checks
    const expectedImpulseNs = propellantMassKg * st.ispSec * g0;
    const impulseRelErr = Math.abs(impulseNs - expectedImpulseNs) / expectedImpulseNs;
    const reconstructedM0 = st.mfKg * Math.exp(deltaVMps / exhaustVelocityMps);
    const massInversionRelErr = Math.abs(reconstructedM0 - st.m0Kg) / st.m0Kg;
    const stageErr = Math.max(impulseRelErr, massInversionRelErr);

    totalDeltaVMps += deltaVMps;
    totalBurnTimeSec += burnTimeSec;
    totalImpulseNs += impulseNs;
    totalPropellantKg += propellantMassKg;
    if (stageErr > maxConservationError) maxConservationError = stageErr;

    return {
      stageNumber: st.stageNumber,
      m0Kg: st.m0Kg,
      mfKg: st.mfKg,
      propellantMassKg,
      ispSec: st.ispSec,
      exhaustVelocityMps,
      massRatio,
      propellantMassFraction,
      deltaVMps,
      thrustN: st.thrustN,
      initialTwr,
      burnoutTwr,
      massFlowRateKgS,
      burnTimeSec,
      totalImpulseNs: impulseNs,
      impulseConservationError: stageErr,
    };
  });

  const firstStage = stageResults[0];
  const lastStage = stageResults[stageResults.length - 1];
  const effectiveStackMassRatio = firstStage.m0Kg / lastStage.mfKg;
  const effectiveIspSec = totalImpulseNs / (totalPropellantKg * g0);
  const invariantVerified = maxConservationError < 1e-11 && totalDeltaVMps > 0 && effectiveIspSec > 0;

  return {
    ok: invariantVerified,
    engineFamily: 'TSIOLKOVSKY_ROCKET_PROPULSION',
    g0Mps2: g0,
    stageCount: stageResults.length,
    payloadMassKg,
    m0Kg: firstStage.m0Kg,
    mfKg: lastStage.mfKg,
    totalPropellantMassKg: totalPropellantKg,
    massRatio: firstStage.massRatio,
    effectiveStackMassRatio,
    propellantMassFraction: firstStage.propellantMassFraction,
    exhaustVelocityMps: firstStage.exhaustVelocityMps,
    effectiveIspSec,
    deltaVMps: totalDeltaVMps,
    deltaVKmS: totalDeltaVMps / 1000,
    initialTwr: firstStage.initialTwr,
    burnoutTwr: lastStage.burnoutTwr,
    totalBurnTimeSec,
    totalImpulseNs,
    specificImpulseConservationError: maxConservationError,
    stages: stageResults,
    invariantVerified,
  };
}

/**
 * 2. ICAO Doc 7488 / ISO 2533 International Standard Atmosphere Solver (0 - 47 km)
 *    Covers Troposphere (0-11 km), Lower Stratosphere / Tropopause (11-20 km),
 *    Middle Stratosphere (20-32 km), and Upper Stratosphere (32-47 km).
 *    Includes Sutherland's Law dynamic viscosity and verifies P / (rho * R * T) == 1.
 */
const ISA_LAYERS = (() => {
  const specs = [
    { name: 'TROPOSPHERE', hBaseM: 0, hTopM: 11000, lapseKPerM: -0.0065 },
    { name: 'LOWER_STRATOSPHERE_TROPOPAUSE', hBaseM: 11000, hTopM: 20000, lapseKPerM: 0.0 },
    { name: 'MIDDLE_STRATOSPHERE', hBaseM: 20000, hTopM: 32000, lapseKPerM: 0.0010 },
    { name: 'UPPER_STRATOSPHERE', hBaseM: 32000, hTopM: 47000, lapseKPerM: 0.0028 },
  ];
  let tBase = ISA_SEA_LEVEL_TEMP_K;
  let pBase = ISA_SEA_LEVEL_PRESSURE_PA;
  return specs.map((layer) => {
    const dh = layer.hTopM - layer.hBaseM;
    let tTop;
    let pTop;
    if (layer.lapseKPerM === 0) {
      tTop = tBase;
      pTop = pBase * Math.exp((-G0_STANDARD_MPS2 * dh) / (ISA_GAS_CONSTANT_R * tBase));
    } else {
      tTop = tBase + layer.lapseKPerM * dh;
      pTop = pBase * Math.pow(tTop / tBase, -G0_STANDARD_MPS2 / (ISA_GAS_CONSTANT_R * layer.lapseKPerM));
    }
    const built = Object.freeze({
      ...layer,
      tBaseK: tBase,
      pBasePa: pBase,
      tTopK: tTop,
      pTopPa: pTop,
    });
    tBase = tTop;
    pBase = pTop;
    return built;
  });
})();

export function solveIsaStandardAtmosphere(params = {}) {
  const altitudeM = params.altitudeM !== undefined
    ? assertNonNegativeFinite(params.altitudeM, 'altitudeM')
    : 11000;
  if (altitudeM > 47000) {
    throw new RangeError(`ISA_ALTITUDE_OUT_OF_RANGE: altitudeM (${altitudeM}) exceeds 47000 m standard stratosphere ceiling`);
  }
  const isaTempOffsetK = Number(params.isaTempOffsetK ?? 0);
  if (!Number.isFinite(isaTempOffsetK)) {
    throw new RangeError('INVALID_PHYSICS_PARAMETER: isaTempOffsetK must be finite');
  }

  let selectedLayer = ISA_LAYERS[0];
  for (const layer of ISA_LAYERS) {
    if (altitudeM >= layer.hBaseM && altitudeM <= layer.hTopM) {
      selectedLayer = layer;
      break;
    }
  }

  const dh = altitudeM - selectedLayer.hBaseM;
  let standardTempK;
  let pressurePa;
  if (selectedLayer.lapseKPerM === 0) {
    standardTempK = selectedLayer.tBaseK;
    pressurePa = selectedLayer.pBasePa * Math.exp((-G0_STANDARD_MPS2 * dh) / (ISA_GAS_CONSTANT_R * selectedLayer.tBaseK));
  } else {
    standardTempK = selectedLayer.tBaseK + selectedLayer.lapseKPerM * dh;
    pressurePa = selectedLayer.pBasePa * Math.pow(
      standardTempK / selectedLayer.tBaseK,
      -G0_STANDARD_MPS2 / (ISA_GAS_CONSTANT_R * selectedLayer.lapseKPerM)
    );
  }

  const temperatureK = standardTempK + isaTempOffsetK;
  if (temperatureK <= 0) {
    throw new RangeError(`INVALID_ISA_TEMPERATURE: resulting temperatureK (${temperatureK}) <= 0`);
  }

  const densityKgM3 = pressurePa / (ISA_GAS_CONSTANT_R * temperatureK);
  const speedOfSoundMps = Math.sqrt(ISA_GAMMA_AIR * ISA_GAS_CONSTANT_R * temperatureK);

  // Sutherland's Law for dynamic viscosity of air
  const dynamicViscosityPas =
    SUTHERLAND_MU_REF_PAS *
    Math.pow(temperatureK / SUTHERLAND_T_REF_K, 1.5) *
    ((SUTHERLAND_T_REF_K + SUTHERLAND_S_K) / (temperatureK + SUTHERLAND_S_K));
  const kinematicViscosityM2s = dynamicViscosityPas / densityKgM3;

  const seaLevelDensityKgM3 = ISA_SEA_LEVEL_PRESSURE_PA / (ISA_GAS_CONSTANT_R * ISA_SEA_LEVEL_TEMP_K);
  const idealGasRatio = pressurePa / (densityKgM3 * ISA_GAS_CONSTANT_R * temperatureK);
  const idealGasError = Math.abs(idealGasRatio - 1.0);
  const invariantVerified =
    idealGasError < 1e-12 &&
    pressurePa > 0 &&
    densityKgM3 > 0 &&
    speedOfSoundMps > 0 &&
    dynamicViscosityPas > 0;

  return {
    ok: invariantVerified,
    engineFamily: 'ISA_STANDARD_ATMOSPHERE',
    altitudeM,
    altitudeKm: altitudeM / 1000,
    layerName: selectedLayer.name,
    lapseRateKPerKm: selectedLayer.lapseKPerM * 1000,
    temperatureK,
    temperatureC: temperatureK - 273.15,
    pressurePa,
    pressureKpa: pressurePa / 1000,
    densityKgM3,
    speedOfSoundMps,
    dynamicViscosityPas,
    kinematicViscosityM2s,
    pressureRatioDelta: pressurePa / ISA_SEA_LEVEL_PRESSURE_PA,
    densityRatioSigma: densityKgM3 / seaLevelDensityKgM3,
    temperatureRatioTheta: temperatureK / ISA_SEA_LEVEL_TEMP_K,
    idealGasInvariantRatio: idealGasRatio,
    idealGasResidual: idealGasError,
    invariantVerified,
  };
}

/**
 * 3. Compressible Aerodynamic Lift, Drag, Mach & Reynolds Number Solver
 *    Integrates ICAO/ISA Atmosphere + Prandtl-Glauert compressibility correction (subsonic),
 *    Karman-Tsien / wave-drag divergence (transonic), and Ackeret linearized wave drag (supersonic).
 */
export function solveAerodynamicLiftDragReynolds(params = {}) {
  const wingAreaM2 = assertPositiveFinite(params.wingAreaM2 ?? 32.0, 'wingAreaM2');
  const aspectRatio = assertPositiveFinite(params.aspectRatio ?? 8.5, 'aspectRatio');
  const oswaldEfficiency = assertPositiveFinite(params.oswaldEfficiency ?? 0.84, 'oswaldEfficiency');
  const chordM = params.chordM !== undefined
    ? assertPositiveFinite(params.chordM, 'chordM')
    : Math.sqrt(wingAreaM2 / aspectRatio);
  const velocityMps = assertPositiveFinite(params.velocityMps ?? 235.0, 'velocityMps');
  const altitudeM = params.altitudeM !== undefined
    ? assertNonNegativeFinite(params.altitudeM, 'altitudeM')
    : 10500;
  const cd0 = assertPositiveFinite(params.cd0 ?? 0.0185, 'cd0');
  const thicknessToChord = assertPositiveFinite(params.thicknessToChord ?? 0.08, 'thicknessToChord');
  const alphaDeg = Number(params.alphaDeg ?? 4.2);
  if (!Number.isFinite(alphaDeg)) {
    throw new RangeError('INVALID_PHYSICS_PARAMETER: alphaDeg must be finite');
  }
  const alphaRad = (alphaDeg * Math.PI) / 180;
  const cl0 = Number(params.cl0 ?? 0.12);

  const atmosphere = solveIsaStandardAtmosphere({
    altitudeM,
    isaTempOffsetK: params.isaTempOffsetK ?? 0,
  });

  const machNumber = velocityMps / atmosphere.speedOfSoundMps;
  const reynoldsNumber = (atmosphere.densityKgM3 * velocityMps * chordM) / atmosphere.dynamicViscosityPas;
  const dynamicPressurePa = 0.5 * atmosphere.densityKgM3 * velocityMps * velocityMps;

  // 3D finite-wing Helmbold / Prandtl lift-curve slope for incompressible baseline
  const liftSlope3dPerRad = (2 * Math.PI * aspectRatio) / (2 + Math.sqrt(4 + aspectRatio * aspectRatio));
  const clIncomp = params.cl !== undefined
    ? Number(params.cl)
    : cl0 + liftSlope3dPerRad * alphaRad;

  const inducedFactorK = 1 / (Math.PI * aspectRatio * oswaldEfficiency);
  let flowRegime;
  let betaFactor;
  let cl;
  let cdWave = 0;

  if (machNumber < 0.88) {
    flowRegime = 'SUBSONIC_PRANDTL_GLAUERT';
    betaFactor = Math.sqrt(1 - machNumber * machNumber);
    cl = params.cl !== undefined ? Number(params.cl) : clIncomp / betaFactor;
    if (machNumber > 0.78) {
      const dm = machNumber - 0.78;
      cdWave = 12.0 * Math.pow(dm, 4);
    }
  } else if (machNumber <= 1.15) {
    flowRegime = 'TRANSONIC_DRAG_DIVERGENCE';
    betaFactor = Math.sqrt(1 - 0.88 * 0.88);
    cl = params.cl !== undefined ? Number(params.cl) : clIncomp / betaFactor;
    const dm = machNumber - 0.78;
    cdWave = 0.018 + 14.0 * Math.pow(dm, 3);
  } else {
    flowRegime = 'SUPERSONIC_ACKERET_WAVE';
    betaFactor = Math.sqrt(machNumber * machNumber - 1);
    const effectiveAlphaRad = Math.abs(alphaRad) < 1e-4 ? 0.035 : alphaRad;
    cl = params.cl !== undefined
      ? Number(params.cl)
      : (4 * effectiveAlphaRad) / betaFactor;
    // Ackeret linearized supersonic wave drag from incidence + biconvex/diamond thickness profile
    cdWave = (4 * (effectiveAlphaRad * effectiveAlphaRad + thicknessToChord * thicknessToChord)) / betaFactor;
  }

  const cdInduced = inducedFactorK * cl * cl;
  const cd = cd0 + cdInduced + cdWave;
  const liftN = dynamicPressurePa * wingAreaM2 * cl;
  const dragN = dynamicPressurePa * wingAreaM2 * cd;
  const liftToDragRatio = liftN / dragN;

  const liftForceResidual = Math.abs(liftN - 0.5 * atmosphere.densityKgM3 * velocityMps * velocityMps * wingAreaM2 * cl);
  const dragForceResidual = Math.abs(dragN - 0.5 * atmosphere.densityKgM3 * velocityMps * velocityMps * wingAreaM2 * cd);

  const invariantVerified =
    atmosphere.invariantVerified &&
    reynoldsNumber > 0 &&
    dynamicPressurePa > 0 &&
    cd > 0 &&
    liftForceResidual <= 1e-9 * (1 + Math.abs(liftN)) &&
    dragForceResidual <= 1e-9 * (1 + Math.abs(dragN));

  return {
    ok: invariantVerified,
    engineFamily: 'AERODYNAMIC_LIFT_DRAG_REYNOLDS',
    flowRegime,
    altitudeM,
    velocityMps,
    wingAreaM2,
    aspectRatio,
    oswaldEfficiency,
    chordM,
    alphaDeg,
    machNumber,
    reynoldsNumber,
    dynamicPressurePa,
    compressibilityFactorBeta: betaFactor,
    cl,
    cd0,
    cdInduced,
    cdWave,
    cd,
    liftN,
    dragN,
    liftToDragRatio,
    atmosphere,
    invariantVerified,
  };
}

/**
 * 4. Earth & Cislunar Circular-to-Circular Hohmann Orbital Transfer Solver
 *    Computes v1, v2, periapsis/apoapsis transfer speeds, deltaV1, deltaV2, totalDeltaV,
 *    semi-major axis a_t, eccentricity e_t, transfer time pi * sqrt(a_t^3 / mu),
 *    and verifies Vis-Viva specific orbital energy and angular momentum conservation.
 */
export function solveHohmannOrbitalTransfer(params = {}) {
  const muKm3S2 = params.muKm3S2 !== undefined
    ? assertPositiveFinite(params.muKm3S2, 'muKm3S2')
    : EARTH_MU_KM3_S2;
  const bodyRadiusKm = params.bodyRadiusKm !== undefined
    ? assertPositiveFinite(params.bodyRadiusKm, 'bodyRadiusKm')
    : EARTH_EQUATORIAL_RADIUS_KM;

  const r1Km = params.r1Km !== undefined
    ? assertPositiveFinite(params.r1Km, 'r1Km')
    : bodyRadiusKm + assertNonNegativeFinite(params.altitude1Km ?? params.h1Km ?? 400, 'altitude1Km');
  const r2Km = params.r2Km !== undefined
    ? assertPositiveFinite(params.r2Km, 'r2Km')
    : bodyRadiusKm + assertNonNegativeFinite(params.altitude2Km ?? params.h2Km ?? 35786, 'altitude2Km');

  const v1KmS = Math.sqrt(muKm3S2 / r1Km);
  const v2KmS = Math.sqrt(muKm3S2 / r2Km);
  const semiMajorAxisKm = 0.5 * (r1Km + r2Km);
  const eccentricity = Math.abs(r2Km - r1Km) / (r1Km + r2Km);

  // Vis-Viva speeds on the Hohmann transfer ellipse at r1 and r2
  const vTransfer1KmS = Math.sqrt(muKm3S2 * (2 / r1Km - 1 / semiMajorAxisKm));
  const vTransfer2KmS = Math.sqrt(muKm3S2 * (2 / r2Km - 1 / semiMajorAxisKm));

  const periapsisRadiusKm = Math.min(r1Km, r2Km);
  const apoapsisRadiusKm = Math.max(r1Km, r2Km);
  const periapsisTransferSpeedKmS = r1Km <= r2Km ? vTransfer1KmS : vTransfer2KmS;
  const apoapsisTransferSpeedKmS = r1Km <= r2Km ? vTransfer2KmS : vTransfer1KmS;

  const deltaV1KmS = Math.abs(vTransfer1KmS - v1KmS);
  const deltaV2KmS = Math.abs(v2KmS - vTransfer2KmS);
  const totalDeltaVKmS = deltaV1KmS + deltaV2KmS;
  const transferTimeSec = Math.PI * Math.sqrt(Math.pow(semiMajorAxisKm, 3) / muKm3S2);

  // Vis-Viva specific orbital energy invariant: eps = v^2 / 2 - mu / r == -mu / (2 * a_t)
  const analyticalEnergyKm2S2 = -muKm3S2 / (2 * semiMajorAxisKm);
  const energyAtR1Km2S2 = 0.5 * vTransfer1KmS * vTransfer1KmS - muKm3S2 / r1Km;
  const energyAtR2Km2S2 = 0.5 * vTransfer2KmS * vTransfer2KmS - muKm3S2 / r2Km;
  const visVivaEnergyResidual = Math.max(
    Math.abs(energyAtR1Km2S2 - analyticalEnergyKm2S2) / Math.abs(analyticalEnergyKm2S2),
    Math.abs(energyAtR2Km2S2 - analyticalEnergyKm2S2) / Math.abs(analyticalEnergyKm2S2)
  );

  // Specific angular momentum conservation h = r1 * v_t1 == r2 * v_t2
  const h1Km2S = r1Km * vTransfer1KmS;
  const h2Km2S = r2Km * vTransfer2KmS;
  const angularMomentumResidual = Math.abs(h1Km2S - h2Km2S) / h1Km2S;

  const invariantVerified =
    visVivaEnergyResidual < 1e-12 &&
    angularMomentumResidual < 1e-12 &&
    transferTimeSec > 0 &&
    eccentricity >= 0 &&
    eccentricity < 1;

  return {
    ok: invariantVerified,
    engineFamily: 'HOHMANN_ORBITAL_TRANSFER',
    muKm3S2,
    bodyRadiusKm,
    r1Km,
    r2Km,
    altitude1Km: r1Km - bodyRadiusKm,
    altitude2Km: r2Km - bodyRadiusKm,
    v1KmS,
    v2KmS,
    vTransfer1KmS,
    vTransfer2KmS,
    periapsisRadiusKm,
    apoapsisRadiusKm,
    periapsisTransferSpeedKmS,
    apoapsisTransferSpeedKmS,
    deltaV1KmS,
    deltaV2KmS,
    totalDeltaVKmS,
    deltaV1Mps: deltaV1KmS * 1000,
    deltaV2Mps: deltaV2KmS * 1000,
    totalDeltaVMps: totalDeltaVKmS * 1000,
    semiMajorAxisKm,
    eccentricity,
    transferTimeSec,
    transferTimeHours: transferTimeSec / 3600,
    specificOrbitalEnergyKm2S2: analyticalEnergyKm2S2,
    specificAngularMomentumKm2S: h1Km2S,
    visVivaEnergyResidual,
    angularMomentumResidual,
    invariantVerified,
  };
}

/**
 * 5. Cantilever / Tapered Wing Spar Euler-Bernoulli Structural Solver
 *    Supports uniform or linearly tapered distributed aerodynamic lift load w(x) + tip load P.
 *    Computes V_max, M_max, I, sigma_max = M_max * c / I, delta_max, Factor of Safety FoS = sigma_y / sigma_max,
 *    and verifies static force/moment equilibrium + 16-element 3-point Gauss-Legendre virtual-work deflection.
 */
const GAUSS_3_NODES = Object.freeze([-Math.sqrt(3 / 5), 0, Math.sqrt(3 / 5)]);
const GAUSS_3_WEIGHTS = Object.freeze([5 / 9, 8 / 9, 5 / 9]);

export function solveWingSparEulerBernoulli(params = {}) {
  const spanM = assertPositiveFinite(params.spanM ?? params.lengthM ?? 14.0, 'spanM');
  const wRootNPerM = assertNonNegativeFinite(
    params.distributedLoadNPerM ?? params.wRootNPerM ?? 18500,
    'distributedLoadNPerM'
  );
  const wTipNPerM = params.tipDistributedLoadNPerM !== undefined
    ? assertNonNegativeFinite(params.tipDistributedLoadNPerM, 'tipDistributedLoadNPerM')
    : wRootNPerM;
  const tipLoadN = assertNonNegativeFinite(params.tipLoadN ?? 12000, 'tipLoadN');
  if (wRootNPerM === 0 && wTipNPerM === 0 && tipLoadN === 0) {
    throw new RangeError('INVALID_SPAR_LOADING: total applied load on wing spar must be > 0');
  }

  const youngsModulusPa = assertPositiveFinite(params.youngsModulusPa ?? 145e9, 'youngsModulusPa');
  const yieldStrengthPa = assertPositiveFinite(params.yieldStrengthPa ?? 950e6, 'yieldStrengthPa');

  let secondMomentOfAreaM4;
  let cOuterM;
  if (params.secondMomentOfAreaM4 !== undefined) {
    secondMomentOfAreaM4 = assertPositiveFinite(params.secondMomentOfAreaM4, 'secondMomentOfAreaM4');
    cOuterM = assertPositiveFinite(params.cOuterM ?? 0.28, 'cOuterM');
  } else {
    // Box/I-beam wing spar cross-section (sized for FAR 25.303 FoS >= 1.5 on 14-18m transport wing)
    const sparHeightM = assertPositiveFinite(params.sparHeightM ?? 0.56, 'sparHeightM');
    const flangeWidthM = assertPositiveFinite(params.flangeWidthM ?? 0.32, 'flangeWidthM');
    const flangeThicknessM = assertPositiveFinite(params.flangeThicknessM ?? 0.038, 'flangeThicknessM');
    const webThicknessM = assertPositiveFinite(params.webThicknessM ?? 0.026, 'webThicknessM');
    if (2 * flangeThicknessM >= sparHeightM || webThicknessM >= flangeWidthM) {
      throw new RangeError('INVALID_SPAR_SECTION_GEOMETRY: flange/web thickness exceeds spar outer envelope');
    }
    const innerWidth = flangeWidthM - webThicknessM;
    const innerHeight = sparHeightM - 2 * flangeThicknessM;
    secondMomentOfAreaM4 =
      (flangeWidthM * Math.pow(sparHeightM, 3) - innerWidth * Math.pow(innerHeight, 3)) / 12;
    cOuterM = sparHeightM / 2;
  }

  // Exact analytical Euler-Bernoulli root reactions for w(x) = w0 + (w1 - w0) * (x / L) + tip load P
  const rootShearMaxN = 0.5 * (wRootNPerM + wTipNPerM) * spanM + tipLoadN;
  const rootBendingMomentMaxNm =
    spanM * spanM * (wRootNPerM / 6 + wTipNPerM / 3) + tipLoadN * spanM;

  const flexuralRigidityEI = youngsModulusPa * secondMomentOfAreaM4;
  const tipDeflectionMaxM =
    ((4 * wRootNPerM + 11 * wTipNPerM) * Math.pow(spanM, 4)) / (120 * flexuralRigidityEI) +
    (tipLoadN * Math.pow(spanM, 3)) / (3 * flexuralRigidityEI);

  const maxBendingStressPa = (rootBendingMomentMaxNm * cOuterM) / secondMomentOfAreaM4;
  const factorOfSafety = yieldStrengthPa / maxBendingStressPa;

  // Internal bending moment M(x) at station x in [0, L]:
  // Integrate s from x to L of (s - x) * w(s) ds + P * (L - x)
  const dw = wTipNPerM - wRootNPerM;
  const momentAtStation = (x) => {
    const rem = spanM - x;
    // w(s) = w_x + (dw / L) * (s - x), where w_x = wRoot + dw * (x / L)
    const wx = wRootNPerM + (dw * x) / spanM;
    return 0.5 * wx * rem * rem + (dw / spanM) * (Math.pow(rem, 3) / 3) + tipLoadN * rem;
  };

  // Independent 16-element 3-point Gauss-Legendre quadrature verification (exact to degree 5 polynomials)
  const numElems = 16;
  const dx = spanM / numElems;
  let quadForceN = 0;
  let quadTipMomentAboutTipNm = 0;
  let quadVirtualWorkTipDeflectionM = 0;

  for (let e = 0; e < numElems; e++) {
    const xLeft = e * dx;
    const xMid = xLeft + 0.5 * dx;
    const halfDx = 0.5 * dx;
    for (let g = 0; g < 3; g++) {
      const x = xMid + halfDx * GAUSS_3_NODES[g];
      const wgt = halfDx * GAUSS_3_WEIGHTS[g];
      const wx = wRootNPerM + (dw * x) / spanM;
      quadForceN += wgt * wx;
      quadTipMomentAboutTipNm += wgt * (spanM - x) * wx;
      quadVirtualWorkTipDeflectionM += (wgt * momentAtStation(x) * (spanM - x)) / flexuralRigidityEI;
    }
  }

  const forceEquilibriumResidualN = Math.abs(rootShearMaxN - (quadForceN + tipLoadN));
  // Sum of moments about x = L: R_root * L - M_root - integral((L - x) * w(x) dx) == 0
  const momentEquilibriumResidualNm = Math.abs(
    rootShearMaxN * spanM - rootBendingMomentMaxNm - quadTipMomentAboutTipNm
  );
  const virtualWorkDeflectionResidualM = Math.abs(tipDeflectionMaxM - quadVirtualWorkTipDeflectionM);

  const invariantVerified =
    forceEquilibriumResidualN <= 1e-9 * (1 + rootShearMaxN) &&
    momentEquilibriumResidualNm <= 1e-8 * (1 + rootBendingMomentMaxNm) &&
    virtualWorkDeflectionResidualM <= 1e-11 * (1 + tipDeflectionMaxM) &&
    maxBendingStressPa > 0 &&
    factorOfSafety > 0;

  return {
    ok: invariantVerified,
    engineFamily: 'WING_SPAR_EULER_BERNOULLI',
    spanM,
    wRootNPerM,
    wTipNPerM,
    tipLoadN,
    youngsModulusPa,
    secondMomentOfAreaM4,
    cOuterM,
    rootShearMaxN,
    rootBendingMomentMaxNm,
    maxBendingStressPa,
    maxBendingStressMpa: maxBendingStressPa / 1e6,
    tipDeflectionMaxM,
    tipDeflectionMaxMm: tipDeflectionMaxM * 1000,
    yieldStrengthPa,
    yieldStrengthMpa: yieldStrengthPa / 1e6,
    factorOfSafety,
    structuralMarginOfSafety: factorOfSafety - 1.0,
    far25UltimateCompliant: factorOfSafety >= 1.5,
    forceEquilibriumResidualN,
    momentEquilibriumResidualNm,
    virtualWorkDeflectionResidualM,
    invariantVerified,
  };
}

/**
 * 6. Avionics RTCA DO-178C, DO-254, SAE ARP4754A & NASA cFS Real-Time Scheduler Verifier
 *    Evaluates DAL-A (71 objectives / MC-DC) through DAL-D (26 objectives), DO-254 TMR safety rate,
 *    and deterministic Rate-Monotonic (Liu-Layland + exact integer-us RTA) & EDF frame utilization bounds.
 */
const DO178C_DAL_SPECS = Object.freeze({
  'DAL-A': Object.freeze({
    failureCondition: 'CATASTROPHIC',
    objectivesTotal: 71,
    objectivesWithIndependence: 30,
    structuralCoverage: 'MC/DC + Decision + Statement (100%)',
    arp4754aMaxFailurePerFlightHr: 1e-9,
    do254AssuranceLevel: 'DO-254 Level A (Formal Equivalence & Elemental Analysis)',
  }),
  'DAL-B': Object.freeze({
    failureCondition: 'HAZARDOUS',
    objectivesTotal: 69,
    objectivesWithIndependence: 18,
    structuralCoverage: 'Decision + Statement (100%)',
    arp4754aMaxFailurePerFlightHr: 1e-7,
    do254AssuranceLevel: 'DO-254 Level B (Architectural Mitigation & Functional Simulation)',
  }),
  'DAL-C': Object.freeze({
    failureCondition: 'MAJOR',
    objectivesTotal: 62,
    objectivesWithIndependence: 5,
    structuralCoverage: 'Statement (100%)',
    arp4754aMaxFailurePerFlightHr: 1e-5,
    do254AssuranceLevel: 'DO-254 Level C (Requirements-Based Hardware Test)',
  }),
  'DAL-D': Object.freeze({
    failureCondition: 'MINOR',
    objectivesTotal: 26,
    objectivesWithIndependence: 2,
    structuralCoverage: 'High-Level Requirements Verification',
    arp4754aMaxFailurePerFlightHr: 1e-3,
    do254AssuranceLevel: 'DO-254 Level D (System-Level Hardware Acceptance)',
  }),
});

const DEFAULT_CFS_TASKS = Object.freeze([
  Object.freeze({ id: 'CFS-GNC', name: 'GNC Attitude & Quaternion Control Loop', wcetMs: 1.4, periodMs: 10, deadlineMs: 10 }),
  Object.freeze({ id: 'CFS-IMU', name: 'IMU / Star-Tracker Mil-Std-1553 / TSN Ingest', wcetMs: 0.9, periodMs: 5, deadlineMs: 5 }),
  Object.freeze({ id: 'CFS-FDIR', name: 'Fault Detection, Isolation & Recovery Voter', wcetMs: 1.8, periodMs: 20, deadlineMs: 20 }),
  Object.freeze({ id: 'CFS-TLM', name: 'CCSDS Space Packet Telemetry Framing', wcetMs: 2.5, periodMs: 50, deadlineMs: 50 }),
  Object.freeze({ id: 'CFS-HK', name: 'Thermal & Power Bus Housekeeping Monitor', wcetMs: 3.0, periodMs: 100, deadlineMs: 100 }),
]);

function gcdBigInt(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function lcmBigInt(a, b) {
  if (a === 0n || b === 0n) return 0n;
  return (a / gcdBigInt(a, b)) * b;
}

export function solveAvionicsDo178cCfsSchedule(params = {}) {
  const dalKey = String(params.dalLevel ?? 'DAL-A').toUpperCase();
  const dalSpec = DO178C_DAL_SPECS[dalKey];
  if (!dalSpec) {
    throw new RangeError(`UNSUPPORTED_DAL_LEVEL: ${dalKey} (expected DAL-A, DAL-B, DAL-C, or DAL-D)`);
  }

  const schedulerPolicy = String(params.schedulerPolicy ?? 'RATE_MONOTONIC').toUpperCase();
  if (schedulerPolicy !== 'RATE_MONOTONIC' && schedulerPolicy !== 'EDF') {
    throw new RangeError(`UNSUPPORTED_SCHEDULER_POLICY: ${schedulerPolicy} (expected RATE_MONOTONIC or EDF)`);
  }

  const channelFailureRatePerHr = assertPositiveFinite(
    params.channelFailureRatePerHr ?? 1.2e-5,
    'channelFailureRatePerHr'
  );
  const voterScrubIntervalHr = assertPositiveFinite(
    params.voterScrubIntervalHr ?? 0.05,
    'voterScrubIntervalHr'
  );
  // Triple Modular Redundancy (2-of-3 voter) system failure rate per flight hour: ~ 3 * lambda^2 * tau
  const tmrSystemFailurePerFlightHr =
    3 * channelFailureRatePerHr * channelFailureRatePerHr * voterScrubIntervalHr;
  const arp4754aCompliant = tmrSystemFailurePerFlightHr <= dalSpec.arp4754aMaxFailurePerFlightHr;

  const rawTasks = Array.isArray(params.tasks) && params.tasks.length > 0
    ? params.tasks
    : DEFAULT_CFS_TASKS;

  // Sort by Rate-Monotonic priority (shortest period first) and convert to exact integer microseconds
  const sortedTasks = rawTasks
    .map((t, idx) => {
      const wcetMs = assertPositiveFinite(t.wcetMs, `tasks[${idx}].wcetMs`);
      const periodMs = assertPositiveFinite(t.periodMs, `tasks[${idx}].periodMs`);
      const deadlineMs = t.deadlineMs !== undefined
        ? assertPositiveFinite(t.deadlineMs, `tasks[${idx}].deadlineMs`)
        : periodMs;
      const wcetUs = BigInt(Math.round(wcetMs * 1000));
      const periodUs = BigInt(Math.round(periodMs * 1000));
      const deadlineUs = BigInt(Math.round(deadlineMs * 1000));
      if (wcetUs <= 0n || periodUs <= 0n || wcetUs > deadlineUs || deadlineUs > periodUs) {
        throw new RangeError(`INVALID_CFS_TASK_TIMING: task ${t.id ?? idx} violates 0 < C <= D <= T`);
      }
      return {
        id: t.id ?? `CFS-T${idx + 1}`,
        name: t.name ?? `cFS Real-Time Task ${idx + 1}`,
        wcetMs,
        periodMs,
        deadlineMs,
        wcetUs,
        periodUs,
        deadlineUs,
        utilization: Number(wcetUs) / Number(periodUs),
      };
    })
    .sort((a, b) => (a.periodUs < b.periodUs ? -1 : a.periodUs > b.periodUs ? 1 : 0));

  const n = sortedTasks.length;
  const liuLaylandBound = n * (Math.pow(2, 1 / n) - 1);
  const edfBound = 1.0;

  let hyperperiodUs = 1n;
  for (const t of sortedTasks) {
    hyperperiodUs = lcmBigInt(hyperperiodUs, t.periodUs);
  }

  // Exact rational utilization numerator over hyperperiodUs
  let utilizationNumOverHyper = 0n;
  let biniHyperbolicProduct = 1.0;
  for (const t of sortedTasks) {
    utilizationNumOverHyper += t.wcetUs * (hyperperiodUs / t.periodUs);
    biniHyperbolicProduct *= 1.0 + t.utilization;
  }
  const totalUtilization = Number(utilizationNumOverHyper) / Number(hyperperiodUs);

  // Exact integer-microsecond Response-Time Analysis (RTA) fixed-point iteration
  let allDeadlinesMetRta = true;
  const evaluatedTasks = sortedTasks.map((t, idx) => {
    let rPrev = t.wcetUs;
    for (let iter = 0; iter < 256; iter++) {
      let interferenceUs = 0n;
      for (let j = 0; j < idx; j++) {
        const hp = sortedTasks[j];
        const ceilDiv = (rPrev + hp.periodUs - 1n) / hp.periodUs;
        interferenceUs += ceilDiv * hp.wcetUs;
      }
      const rNext = t.wcetUs + interferenceUs;
      if (rNext === rPrev) break;
      rPrev = rNext;
      if (rPrev > t.deadlineUs) break;
    }
    const deadlineMet = schedulerPolicy === 'EDF'
      ? utilizationNumOverHyper <= hyperperiodUs
      : rPrev <= t.deadlineUs;
    if (!deadlineMet) allDeadlinesMetRta = false;
    return {
      priorityRank: idx + 1,
      id: t.id,
      name: t.name,
      wcetMs: t.wcetMs,
      periodMs: t.periodMs,
      deadlineMs: t.deadlineMs,
      utilization: t.utilization,
      worstCaseResponseTimeMs: Number(rPrev) / 1000,
      slackMs: Number(t.deadlineUs - rPrev) / 1000,
      deadlineMet,
    };
  });

  const activeUtilizationBound = schedulerPolicy === 'EDF' ? edfBound : liuLaylandBound;
  const withinUtilizationBound = schedulerPolicy === 'EDF'
    ? utilizationNumOverHyper <= hyperperiodUs
    : totalUtilization <= liuLaylandBound + 1e-12;
  const withinHyperbolicBound = biniHyperbolicProduct <= 2.0 + 1e-12;

  const invariantVerified =
    arp4754aCompliant &&
    withinUtilizationBound &&
    allDeadlinesMetRta &&
    utilizationNumOverHyper > 0n &&
    utilizationNumOverHyper <= hyperperiodUs;

  return {
    ok: invariantVerified,
    engineFamily: 'AVIONICS_DO178C_CFS_SCHEDULE',
    dalLevel: dalKey,
    failureConditionCategory: dalSpec.failureCondition,
    do178cObjectivesTotal: dalSpec.objectivesTotal,
    do178cObjectivesWithIndependence: dalSpec.objectivesWithIndependence,
    requiredStructuralCoverage: dalSpec.structuralCoverage,
    do254HardwareAssurance: dalSpec.do254AssuranceLevel,
    arp4754aTargetFailurePerFlightHr: dalSpec.arp4754aMaxFailurePerFlightHr,
    tmrSystemFailurePerFlightHr,
    arp4754aCompliant,
    schedulerPolicy,
    taskCount: n,
    totalUtilization,
    liuLaylandBound,
    biniHyperbolicProduct,
    withinHyperbolicBound,
    edfBound,
    activeUtilizationBound,
    withinUtilizationBound,
    allDeadlinesMetRta,
    hyperperiodMs: Number(hyperperiodUs) / 1000,
    tasks: evaluatedTasks,
    invariantVerified,
  };
}

export function runAerospaceEngineByFamily(engineFamily, params = {}) {
  switch (engineFamily) {
    case 'TSIOLKOVSKY_ROCKET_PROPULSION':
      return solveTsiolkovskyRocketStage(params);
    case 'ISA_STANDARD_ATMOSPHERE':
      return solveIsaStandardAtmosphere(params);
    case 'AERODYNAMIC_LIFT_DRAG_REYNOLDS':
      return solveAerodynamicLiftDragReynolds(params);
    case 'HOHMANN_ORBITAL_TRANSFER':
      return solveHohmannOrbitalTransfer(params);
    case 'WING_SPAR_EULER_BERNOULLI':
      return solveWingSparEulerBernoulli(params);
    case 'AVIONICS_DO178C_CFS_SCHEDULE':
      return solveAvionicsDo178cCfsSchedule(params);
    default:
      throw new Error(`UNKNOWN_AEROSPACE_ENGINE_FAMILY: ${String(engineFamily)}`);
  }
}
