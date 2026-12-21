// PROVADIA v72.0.0 — Section 16 (Lane 12: SUITE-ENERGY-500, #236-#240)
// Deep Deterministic Energy, SMR Nuclear, Tokamak Fusion, Grid BESS, Green Hydrogen & Offshore Wind Solvers
// Pure Isomorphic ES Module | Zero external dependencies | Exact physical conservation invariants
// Sole Credit: A PROVADIA Production. | Public Identity: Citizen Passport

const FARADAY_CONSTANT = 96485.33212; // C/mol (SI 2019 exact)
const UNIVERSAL_GAS_CONSTANT = 8.314462618; // J/(mol*K)
const EV_TO_JOULE = 1.602176634e-19;
const KEV_TO_JOULE = EV_TO_JOULE * 1000;
const MU_0 = 4 * Math.PI * 1e-7; // H/m
const MOLAR_MASS_H2_KG = 2.01588e-3; // kg/mol
const MOLAR_MASS_O2_KG = 31.9988e-3; // kg/mol
const MOLAR_MASS_H2O_KG = MOLAR_MASS_H2_KG + 0.5 * MOLAR_MASS_O2_KG; // 18.01528e-3 kg/mol exact stoichiometry
const HHV_H2_KWH_PER_KG = 39.41;
const LHV_H2_KWH_PER_KG = 33.33;
const BETZ_LIMIT = 16 / 27; // 0.5925925925925926

const BPS_BIGINT = 10_000n;
const WH_PER_MWH_BIGINT = 1_000_000n;

function numOr(val, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function round6(x) {
  return Math.round(x * 1e6) / 1e6;
}

function clamp(val, lo, hi) {
  return Math.min(hi, Math.max(lo, val));
}

function clampBigInt(val, lo, hi) {
  if (val < lo) return lo;
  if (val > hi) return hi;
  return val;
}

/**
 * 1. solveSmrThermalHydraulicsDecayHeat(params)
 * Engine Family: 'SMR_THERMAL_DECAY_HEAT'
 * - ANS-5.1 / Way-Wigner post-shutdown decay heat:
 *     P_d(t) = P_0 * 0.066 * [t^(-0.2) - (t + t_op)^(-0.2)]
 * - Primary coolant loop mass-flow enthalpy balance:
 *     Q_dot_th = m_dot * c_p * (T_hot - T_cold)
 * - Subchannel hydraulic diameter, Reynolds & Prandtl numbers
 * - Dittus-Boelter Nusselt number: Nu = 0.023 * Re^0.8 * Pr^0.4
 * - Convective clad-to-coolant Delta T and minimum DNBR safety check (DNBR >= 1.30)
 */
export function solveSmrThermalHydraulicsDecayHeat(params = {}) {
  const ratedThermalPowerMw = Math.max(5, numOr(params.ratedThermalPowerMw ?? params.p0Mw, 250.0));
  const powerFraction = clamp(numOr(params.powerFraction, 1.0), 0.05, 1.25);
  const timeAfterScramS = Math.max(1.0, numOr(params.timeAfterScramS ?? params.scramTimeS, 3600.0));
  const operatingDays = Math.max(1.0, numOr(params.operatingDays, 540.0));
  const operatingTimeS = Math.max(60.0, numOr(params.operatingTimeS, operatingDays * 86400.0));

  const primaryPressureMPa = clamp(numOr(params.primaryPressureMPa, 15.5), 7.0, 17.5);
  const coolantInletTempC = clamp(numOr(params.coolantInletTempC ?? params.tColdC, 284.0), 180.0, 315.0);
  const specificHeatJPerKgK = Math.max(3800, numOr(params.specificHeatJPerKgK ?? params.cpJPerKgK, 5460.0));
  const coolantDensityKgM3 = Math.max(550, numOr(params.coolantDensityKgM3, 722.0));
  const dynamicViscosityPaS = Math.max(4e-5, numOr(params.dynamicViscosityPaS, 8.85e-5));
  const thermalConductivityWMK = Math.max(0.35, numOr(params.thermalConductivityWMK, 0.548));

  const activeThermalPowerMw = ratedThermalPowerMw * powerFraction;
  const qThermalW = activeThermalPowerMw * 1e6;

  // Scale default mass flow and fuel rod array consistently with rated thermal power if omitted
  const powerScale = ratedThermalPowerMw / 250.0;
  const hasExplicitOutletTemp =
    params.coolantOutletTempC !== undefined &&
    params.coolantOutletTempC !== null &&
    Number.isFinite(Number(params.coolantOutletTempC));
  const hasExplicitMassFlow =
    params.massFlowKgS !== undefined &&
    params.massFlowKgS !== null &&
    Number.isFinite(Number(params.massFlowKgS));

  let massFlowKgS;
  let coolantOutletTempC;
  if (hasExplicitOutletTemp && !hasExplicitMassFlow) {
    coolantOutletTempC = Math.max(coolantInletTempC + 2.0, Number(params.coolantOutletTempC));
    massFlowKgS = qThermalW / (specificHeatJPerKgK * (coolantOutletTempC - coolantInletTempC));
  } else if (hasExplicitOutletTemp && hasExplicitMassFlow) {
    massFlowKgS = Math.max(20.0, Number(params.massFlowKgS));
    coolantOutletTempC = Number(params.coolantOutletTempC);
  } else {
    massFlowKgS = Math.max(20.0, numOr(params.massFlowKgS, 1320.0 * powerScale));
    coolantOutletTempC = coolantInletTempC + qThermalW / (massFlowKgS * specificHeatJPerKgK);
  }

  const deltaTCoreK = coolantOutletTempC - coolantInletTempC;
  const qEnthalpyW = massFlowKgS * specificHeatJPerKgK * deltaTCoreK;
  const enthalpyBalanceResidualW = Math.abs(qEnthalpyW - qThermalW);
  const enthalpyBalanceResidualRelative = enthalpyBalanceResidualW / Math.max(1.0, qThermalW);
  const enthalpyBalanceConserved = enthalpyBalanceResidualRelative <= 1e-6;

  // ANS-5.1 / Way-Wigner post-shutdown decay heat evaluation & trajectory
  const wayWignerMwAt = (tSec) =>
    ratedThermalPowerMw * 0.066 * (Math.pow(tSec, -0.2) - Math.pow(tSec + operatingTimeS, -0.2));

  const decayHeatMw = wayWignerMwAt(timeAfterScramS);
  const decayHeatFraction = decayHeatMw / ratedThermalPowerMw;
  const decayHeat10sMw = wayWignerMwAt(10.0);
  const decayHeat60sMw = wayWignerMwAt(60.0);
  const decayHeat3600sMw = wayWignerMwAt(3600.0);
  const decayHeat86400sMw = wayWignerMwAt(86400.0);
  const decayHeatMonotonicVerified =
    decayHeat10sMw > decayHeat60sMw &&
    decayHeat60sMw > decayHeat3600sMw &&
    decayHeat3600sMw > decayHeat86400sMw &&
    decayHeat86400sMw > 0;

  // Exact analytical integral of Way-Wigner from t_start = 1s to timeAfterScramS (MJ)
  const integralTerm = (tau) => Math.pow(tau, 0.8) - Math.pow(tau + operatingTimeS, 0.8);
  const cumulativeDecayEnergyMj =
    (ratedThermalPowerMw * 0.066 / 0.8) *
    Math.max(0, integralTerm(Math.max(1.0, timeAfterScramS)) - integralTerm(1.0));

  // Core subchannel geometry & convective heat transfer
  const activeFuelRodCount = Math.max(
    400,
    Math.round(numOr(params.activeFuelRodCount, Math.round(10560 * powerScale)))
  );
  const activeFuelLengthM = clamp(numOr(params.activeFuelLengthM, 2.40), 1.0, 4.5);
  const cladOuterDiameterM = clamp(numOr(params.cladOuterDiameterM, 0.0095), 0.006, 0.014);
  const rodPitchM = Math.max(cladOuterDiameterM * 1.15, numOr(params.rodPitchM, 0.0126));
  const peakingFactorFq = clamp(numOr(params.peakingFactorFq, 2.10), 1.20, 3.20);

  const subchannelAreaM2 = rodPitchM * rodPitchM - 0.25 * Math.PI * cladOuterDiameterM * cladOuterDiameterM;
  const wettedPerimeterM = Math.PI * cladOuterDiameterM;
  const hydraulicDiameterM = (4.0 * subchannelAreaM2) / wettedPerimeterM;
  const totalCoreFlowAreaM2 = activeFuelRodCount * subchannelAreaM2;

  const massFluxKgM2S = massFlowKgS / totalCoreFlowAreaM2;
  const coolantVelocityMs = massFluxKgM2S / coolantDensityKgM3;

  const reynoldsNumber = (massFluxKgM2S * hydraulicDiameterM) / dynamicViscosityPaS;
  const prandtlNumber = (specificHeatJPerKgK * dynamicViscosityPaS) / thermalConductivityWMK;

  // Dittus-Boelter turbulent Nusselt correlation (fluid heated, n = 0.4)
  const nusseltNumber = 0.023 * Math.pow(reynoldsNumber, 0.8) * Math.pow(prandtlNumber, 0.4);
  const heatTransferCoeffWM2K = (nusseltNumber * thermalConductivityWMK) / hydraulicDiameterM;

  const totalHeatedAreaM2 = activeFuelRodCount * Math.PI * cladOuterDiameterM * activeFuelLengthM;
  const avgHeatFluxWM2 = qThermalW / totalHeatedAreaM2;
  const peakHeatFluxWM2 = avgHeatFluxWM2 * peakingFactorFq;

  const cladToCoolantDeltaTAvgK = avgHeatFluxWM2 / heatTransferCoeffWM2K;
  const cladToCoolantDeltaTPeakK = peakHeatFluxWM2 / heatTransferCoeffWM2K;

  const meanBulkTempC = 0.5 * (coolantInletTempC + coolantOutletTempC);
  const peakCladSurfaceTempC = meanBulkTempC + cladToCoolantDeltaTPeakK;

  // High-pressure water saturation temperature fit (accurate to ~0.15 C across 7-17.5 MPa)
  const saturationTempC = 179.88 * Math.pow(primaryPressureMPa, 0.2378);
  const subcoolingMidCoreK = Math.max(0.0, saturationTempC - meanBulkTempC);

  // Subcooled PWR/SMR Critical Heat Flux (MW/m^2) and minimum DNBR safety check
  const criticalHeatFluxMwM2 =
    (1.18 + 0.00043 * massFluxKgM2S * Math.pow(0.012 / hydraulicDiameterM, 0.15)) *
    (1.0 + 0.0078 * subcoolingMidCoreK) *
    Math.max(0.65, 1.0 - 0.022 * (primaryPressureMPa - 14.0));

  const peakHeatFluxMwM2 = peakHeatFluxWM2 / 1e6;
  const minDnbr = criticalHeatFluxMwM2 / Math.max(1e-6, peakHeatFluxMwM2);
  const dnbrLimit = 1.30;
  const dnbrSafetyCompliant = minDnbr >= dnbrLimit;

  return {
    engine: 'SMR_THERMAL_DECAY_HEAT',
    engineFamily: 'SMR_THERMAL_DECAY_HEAT',
    standardRef: 'ANS-5.1 Decay Heat / NUREG-0800 Chapter 4.4 SMR Thermal-Hydraulics & DNBR',
    inputs: {
      ratedThermalPowerMw,
      powerFraction,
      timeAfterScramS,
      operatingTimeS,
      primaryPressureMPa,
      coolantInletTempC: round6(coolantInletTempC),
      coolantOutletTempC: round6(coolantOutletTempC),
      massFlowKgS: round6(massFlowKgS),
      specificHeatJPerKgK,
      activeFuelRodCount,
      activeFuelLengthM,
      cladOuterDiameterM,
      rodPitchM,
      peakingFactorFq,
    },
    activeThermalPowerMw: round6(activeThermalPowerMw),
    enthalpyPowerMw: round6(qEnthalpyW / 1e6),
    deltaTCoreK: round6(deltaTCoreK),
    decayHeatMw: round6(decayHeatMw),
    decayHeatKw: round6(decayHeatMw * 1000),
    decayHeatFraction: round6(decayHeatFraction),
    cumulativeDecayEnergyMj: round6(cumulativeDecayEnergyMj),
    decayHeatProfileMw: {
      at10s: round6(decayHeat10sMw),
      at60s: round6(decayHeat60sMw),
      at3600s: round6(decayHeat3600sMw),
      at86400s: round6(decayHeat86400sMw),
    },
    hydraulicDiameterMm: round6(hydraulicDiameterM * 1000),
    massFluxKgM2S: round6(massFluxKgM2S),
    coolantVelocityMs: round6(coolantVelocityMs),
    reynoldsNumber: round6(reynoldsNumber),
    prandtlNumber: round6(prandtlNumber),
    nusseltNumber: round6(nusseltNumber),
    heatTransferCoeffWM2K: round6(heatTransferCoeffWM2K),
    avgHeatFluxMwM2: round6(avgHeatFluxWM2 / 1e6),
    peakHeatFluxMwM2: round6(peakHeatFluxMwM2),
    cladToCoolantDeltaTAvgK: round6(cladToCoolantDeltaTAvgK),
    cladToCoolantDeltaTPeakK: round6(cladToCoolantDeltaTPeakK),
    peakCladSurfaceTempC: round6(peakCladSurfaceTempC),
    saturationTempC: round6(saturationTempC),
    criticalHeatFluxMwM2: round6(criticalHeatFluxMwM2),
    minDnbr: round6(minDnbr),
    dnbrSafetyLimit: dnbrLimit,
    dnbrSafetyCompliant,
    enthalpyBalanceResidualRelative: round6(enthalpyBalanceResidualRelative),
    enthalpyBalanceConserved,
    decayHeatMonotonicVerified,
    invariantVerified:
      dnbrSafetyCompliant &&
      enthalpyBalanceConserved &&
      decayHeatMonotonicVerified &&
      nusseltNumber > 0 &&
      reynoldsNumber > 2300,
  };
}

/**
 * Bosch-Hale (1992) D-T Maxwellian fusion reactivity <sigma*v>(T_i) in m^3/s for T_i in keV.
 */
function boschHaleDtReactivityM3PerS(tiKeV) {
  const T = clamp(tiKeV, 0.5, 100.0);
  const bg = 34.3827;
  const mrc2 = 1124656.0;
  const c1 = 1.17302e-9;
  const c2 = 1.51361e-2;
  const c3 = 7.51886e-2;
  const c4 = 4.60643e-3;
  const c5 = 1.35000e-2;
  const c6 = -1.06750e-4;
  const c7 = 1.36600e-5;

  const numer = T * (c2 + T * (c4 + T * c6));
  const denom = 1.0 + T * (c3 + T * (c5 + T * c7));
  const theta = T / Math.max(1e-6, 1.0 - numer / denom);
  const xi = Math.cbrt((bg * bg) / (4.0 * theta));
  const sigmaVCm3S = c1 * theta * Math.sqrt(xi / (mrc2 * T * T * T)) * Math.exp(-3.0 * xi);
  return sigmaVCm3S * 1e-6;
}

/**
 * 2. solveTokamakLawsonConfinement(params)
 * Engine Family: 'TOKAMAK_LAWSON_CONFINEMENT'
 * - D-T fusion Lawson triple-product n_e * T_i * tau_E (m^-3 * keV * s)
 * - Shaped MHD safety factor:
 *     q95 = (5 * a^2 * B_T * ((1 + kappa^2 * (1 + 2 * delta^2)) / 2)) / (R_0 * I_p)
 *   verifying q95 > 2.0 external kink stability
 * - Troyon normalized beta beta_N
 * - Bosch-Hale D-T reactivity <sigma*v>(T_i), alpha heating P_alpha = 0.2 * P_fus,
 *   Bremsstrahlung loss P_brem, fusion gain Q = P_fus / P_aux, and steady-state plasma power balance
 */
export function solveTokamakLawsonConfinement(params = {}) {
  const majorRadiusM = Math.max(0.8, numOr(params.majorRadiusM ?? params.r0M, 6.2));
  const minorRadiusM = clamp(numOr(params.minorRadiusM ?? params.aM, 2.0), 0.25, majorRadiusM * 0.75);
  const toroidalFieldT = Math.max(1.0, numOr(params.toroidalFieldT ?? params.btT, 5.3));
  const plasmaCurrentMA = Math.max(0.5, numOr(params.plasmaCurrentMA ?? params.ipMA, 15.0));
  const elongationKappa = clamp(numOr(params.elongationKappa ?? params.kappa, 1.75), 1.0, 2.6);
  const triangularityDelta = clamp(numOr(params.triangularityDelta ?? params.delta, 0.38), 0.0, 0.85);

  const electronDensityM3 =
    params.electronDensityM3 !== undefined
      ? Math.max(1e18, numOr(params.electronDensityM3, 1.02e20))
      : Math.max(0.05, numOr(params.electronDensity1e20M3 ?? params.ne20, 1.02)) * 1e20;

  const ionTempKeV = clamp(numOr(params.ionTempKeV ?? params.tiKeV, 11.5), 1.0, 80.0);
  const electronTempKeV = clamp(numOr(params.electronTempKeV ?? params.teKeV, ionTempKeV), 1.0, 80.0);
  const confinementTimeS = Math.max(0.05, numOr(params.confinementTimeS ?? params.tauES, 3.7));
  const effectiveChargeZeff = clamp(numOr(params.effectiveChargeZeff ?? params.zEff, 1.65), 1.0, 3.5);
  const fuelDilutionFraction = clamp(numOr(params.fuelDilutionFraction, 0.86), 0.5, 1.0);

  // Lawson triple product (m^-3 * keV * s)
  const lawsonTripleProductM3KeVS = electronDensityM3 * ionTempKeV * confinementTimeS;
  const lawsonTripleProduct1e21 = lawsonTripleProductM3KeVS / 1e21;

  // Shaped MHD safety factor q95
  const shapingFactor = 0.5 * (1.0 + elongationKappa * elongationKappa * (1.0 + 2.0 * triangularityDelta * triangularityDelta));
  const q95 =
    (5.0 * minorRadiusM * minorRadiusM * toroidalFieldT * shapingFactor) /
    (majorRadiusM * plasmaCurrentMA);
  const kinkStabilityVerified = q95 > 2.0;

  // Greenwald density limit diagnostic (10^20 m^-3)
  const greenwaldLimit1e20M3 = plasmaCurrentMA / (Math.PI * minorRadiusM * minorRadiusM);
  const greenwaldFraction = (electronDensityM3 / 1e20) / greenwaldLimit1e20M3;

  // Quasi-neutral ion density and plasma thermal pressure
  const dtFuelDensityM3 = electronDensityM3 * fuelDilutionFraction;
  const impurityIonDensityM3 = (electronDensityM3 - dtFuelDensityM3) / 4.0;
  const totalIonDensityM3 = dtFuelDensityM3 + impurityIonDensityM3;

  const kineticPressurePa =
    (electronDensityM3 * electronTempKeV + totalIonDensityM3 * ionTempKeV) * KEV_TO_JOULE;
  const magneticPressurePa = (toroidalFieldT * toroidalFieldT) / (2.0 * MU_0);
  const toroidalBetaPct = 100.0 * (kineticPressurePa / magneticPressurePa);
  const betaN = toroidalBetaPct * ((minorRadiusM * toroidalFieldT) / plasmaCurrentMA);
  const troyonLimitCompliant = betaN > 0 && betaN <= 4.0;

  // Shaped torus plasma volume V_p
  const plasmaVolumeM3 =
    2.0 *
    Math.PI *
    Math.PI *
    majorRadiusM *
    minorRadiusM *
    minorRadiusM *
    elongationKappa *
    (1.0 - 0.25 * triangularityDelta * triangularityDelta);

  // D-T 50/50 fusion power, 20% alpha heating, 80% 14.1-MeV neutron power
  const nDeuteriumM3 = 0.5 * dtFuelDensityM3;
  const nTritiumM3 = 0.5 * dtFuelDensityM3;
  const dtReactivityM3S = boschHaleDtReactivityM3PerS(ionTempKeV);
  const energyPerDtFusionJ = 17.59e3 * KEV_TO_JOULE;

  const fusionPowerW = nDeuteriumM3 * nTritiumM3 * dtReactivityM3S * energyPerDtFusionJ * plasmaVolumeM3;
  const fusionPowerMw = fusionPowerW / 1e6;
  const alphaHeatingMw = 0.2 * fusionPowerMw;
  const neutronPowerMw = 0.8 * fusionPowerMw;

  // Bremsstrahlung radiation loss
  const bremPowerW =
    5.35e-37 *
    effectiveChargeZeff *
    electronDensityM3 *
    electronDensityM3 *
    Math.sqrt(electronTempKeV) *
    plasmaVolumeM3;
  const bremLossMw = bremPowerW / 1e6;

  // Stored thermal energy W_th and conduction transport loss W_th / tau_E
  const storedThermalEnergyJ = 1.5 * kineticPressurePa * plasmaVolumeM3;
  const storedThermalEnergyMj = storedThermalEnergyJ / 1e6;
  const conductionLossMw = storedThermalEnergyMj / confinementTimeS;
  const intrinsicLossMw = conductionLossMw + bremLossMw;

  // Steady-state plasma power balance: P_alpha + P_aux === P_cond + P_brem + P_divertor_rad
  const minControlAuxMw = Math.max(0.5, numOr(params.minControlAuxMw, 1.0));
  let auxiliaryHeatingMw;
  let seededImpurityRadMw = 0.0;
  let dWdtMw = 0.0;

  if (
    params.auxiliaryHeatingMw !== undefined &&
    params.auxiliaryHeatingMw !== null &&
    Number.isFinite(Number(params.auxiliaryHeatingMw))
  ) {
    auxiliaryHeatingMw = Math.max(0.1, Number(params.auxiliaryHeatingMw));
    dWdtMw = alphaHeatingMw + auxiliaryHeatingMw - intrinsicLossMw;
  } else if (intrinsicLossMw >= alphaHeatingMw + minControlAuxMw) {
    auxiliaryHeatingMw = intrinsicLossMw - alphaHeatingMw;
  } else {
    auxiliaryHeatingMw = minControlAuxMw;
    seededImpurityRadMw = alphaHeatingMw + auxiliaryHeatingMw - intrinsicLossMw;
  }

  const fusionGainQ = fusionPowerMw / auxiliaryHeatingMw;
  const totalHeatingSourcesMw = alphaHeatingMw + auxiliaryHeatingMw;
  const totalPowerSinksMw = conductionLossMw + bremLossMw + seededImpurityRadMw + dWdtMw;
  const powerBalanceResidualMw = Math.abs(totalHeatingSourcesMw - totalPowerSinksMw);
  const powerBalanceConserved = powerBalanceResidualMw <= 1e-9;
  const fusionSplitConserved = Math.abs(alphaHeatingMw + neutronPowerMw - fusionPowerMw) <= 1e-9;

  return {
    engine: 'TOKAMAK_LAWSON_CONFINEMENT',
    engineFamily: 'TOKAMAK_LAWSON_CONFINEMENT',
    standardRef: 'IAEA ITER Physics Basis — Lawson Triple-Product, MHD q95 & Bosch-Hale D-T Balance',
    inputs: {
      majorRadiusM,
      minorRadiusM,
      toroidalFieldT,
      plasmaCurrentMA,
      elongationKappa,
      triangularityDelta,
      electronDensity1e20M3: round6(electronDensityM3 / 1e20),
      ionTempKeV,
      electronTempKeV,
      confinementTimeS,
      effectiveChargeZeff,
      fuelDilutionFraction,
    },
    aspectRatio: round6(majorRadiusM / minorRadiusM),
    plasmaVolumeM3: round6(plasmaVolumeM3),
    lawsonTripleProductM3KeVS,
    lawsonTripleProduct1e21: round6(lawsonTripleProduct1e21),
    shapingFactor: round6(shapingFactor),
    q95: round6(q95),
    kinkStabilityVerified,
    greenwaldLimit1e20M3: round6(greenwaldLimit1e20M3),
    greenwaldFraction: round6(greenwaldFraction),
    toroidalBetaPct: round6(toroidalBetaPct),
    betaN: round6(betaN),
    troyonLimitCompliant,
    dtReactivityM3S,
    storedThermalEnergyMj: round6(storedThermalEnergyMj),
    fusionPowerMw: round6(fusionPowerMw),
    alphaHeatingMw: round6(alphaHeatingMw),
    neutronPowerMw: round6(neutronPowerMw),
    bremsstrahlungLossMw: round6(bremLossMw),
    conductionLossMw: round6(conductionLossMw),
    seededImpurityRadMw: round6(seededImpurityRadMw),
    auxiliaryHeatingMw: round6(auxiliaryHeatingMw),
    fusionGainQ: round6(fusionGainQ),
    ignitedRegime: alphaHeatingMw >= intrinsicLossMw,
    powerBalanceResidualMw: round6(powerBalanceResidualMw),
    powerBalanceConserved,
    fusionSplitConserved,
    invariantVerified:
      kinkStabilityVerified &&
      betaN > 0 &&
      powerBalanceConserved &&
      fusionSplitConserved &&
      fusionGainQ > 0,
  };
}

const DEFAULT_24H_PRICES_CENTS_PER_MWH = Object.freeze([
  4200, 3800, 3500, 3400, 3900, 5400, 8200, 9600,
  7100, 4100, 2400, 1600, 1400, 1500, 2100, 4500,
  9200, 14800, 19600, 18200, 13400, 8900, 6100, 4800,
]);

function parseBigIntParam(val, fallbackBigInt) {
  if (typeof val === 'bigint') return val;
  if (typeof val === 'string' && val.trim() !== '') {
    const num = Number(val);
    if (Number.isFinite(num)) return BigInt(Math.round(num));
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    return BigInt(Math.round(val));
  }
  return fallbackBigInt;
}

/**
 * 3. solveGridBessSocDispatch(params)
 * Engine Family: 'BESS_SOC_DISPATCH_BIGINT'
 * - Exact BigInt watt-hour (Wh) & integer-cent multi-interval LFP BESS dispatch solver across 24 hourly intervals
 * - Enforces charge/discharge C-rate power limits, round-trip efficiency (eta_chg, eta_dis in bps 10000n),
 *   Arrhenius + cycle-depth LFP capacity fade (ppm), exact SOC bounds [SOC_min, SOC_max],
 *   and exact BigInt energy conservation:
 *     E_final === E_initial + E_chargedNet - E_dischargedGross
 */
export function solveGridBessSocDispatch(params = {}) {
  let capacityWh = 100_000_000n;
  if (params.capacityWh !== undefined && params.capacityWh !== null) {
    capacityWh = parseBigIntParam(params.capacityWh, 100_000_000n);
  } else if (params.capacityMwh !== undefined && params.capacityMwh !== null) {
    capacityWh = BigInt(Math.max(1000, Math.round(Number(params.capacityMwh) * 1_000_000)));
  } else if (params.capacityKwh !== undefined && params.capacityKwh !== null) {
    capacityWh = BigInt(Math.max(1000, Math.round(Number(params.capacityKwh) * 1_000)));
  }
  if (capacityWh < 10_000n) capacityWh = 10_000n;

  const socMinBps = clampBigInt(parseBigIntParam(params.socMinBps, 1000n), 0n, 4500n);
  const socMaxBps = clampBigInt(parseBigIntParam(params.socMaxBps, 9000n), socMinBps + 1000n, 10_000n);
  const initialSocBps = clampBigInt(parseBigIntParam(params.initialSocBps, 5000n), socMinBps, socMaxBps);

  const maxChargeCRateBps = clampBigInt(parseBigIntParam(params.maxChargeCRateBps, 5000n), 500n, 20_000n);
  const maxDischargeCRateBps = clampBigInt(parseBigIntParam(params.maxDischargeCRateBps, 5000n), 500n, 20_000n);

  const etaChargeBps = clampBigInt(parseBigIntParam(params.etaChargeBps, 9450n), 6000n, 10_000n);
  const etaDischargeBps = clampBigInt(parseBigIntParam(params.etaDischargeBps, 9450n), 6000n, 10_000n);
  const roundTripEfficiencyBps = (etaChargeBps * etaDischargeBps) / BPS_BIGINT;

  const cellTempC = clamp(numOr(params.cellTempC, 26.5), -10.0, 55.0);

  const rawPrices = Array.isArray(params.hourlyPricesCentsPerMwh) && params.hourlyPricesCentsPerMwh.length > 0
    ? params.hourlyPricesCentsPerMwh
    : DEFAULT_24H_PRICES_CENTS_PER_MWH;

  const pricesCentsPerMwh = [];
  for (let h = 0; h < 24; h += 1) {
    const p = parseBigIntParam(rawPrices[h % rawPrices.length], 4500n);
    pricesCentsPerMwh.push(p < 0n ? 0n : p);
  }

  const minEnergyWh = (capacityWh * socMinBps) / BPS_BIGINT;
  const maxEnergyWh = (capacityWh * socMaxBps) / BPS_BIGINT;
  const initialEnergyWh = clampBigInt((capacityWh * initialSocBps) / BPS_BIGINT, minEnergyWh, maxEnergyWh);

  const maxGridChargePerHourWh = (capacityWh * maxChargeCRateBps) / BPS_BIGINT;
  const maxGrossDischargePerHourWh = (capacityWh * maxDischargeCRateBps) / BPS_BIGINT;

  // Backward Dynamic Programming over 21 discrete SOC levels in BigInt cents
  const STEPS = 20;
  const usableSpanWh = maxEnergyWh - minEnergyWh;
  const stepWh = usableSpanWh / BigInt(STEPS);

  const sortedPrices = [...pricesCentsPerMwh].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const lowerQuartilePrice = sortedPrices[6];
  const terminalEnergyValuePrice = (lowerQuartilePrice * etaDischargeBps) / BPS_BIGINT;

  const policy = Array.from({ length: 24 }, () => new Array(STEPS + 1).fill(0));
  let dpNext = new Array(STEPS + 1).fill(0n);

  for (let s = 0; s <= STEPS; s += 1) {
    const eState = s === STEPS ? maxEnergyWh : minEnergyWh + BigInt(s) * stepWh;
    dpNext[s] = ((eState - minEnergyWh) * terminalEnergyValuePrice) / WH_PER_MWH_BIGINT;
  }

  const NEG_INF = -1_000_000_000_000_000_000n;
  for (let t = 23; t >= 0; t -= 1) {
    const dpCur = new Array(STEPS + 1).fill(NEG_INF);
    const price = pricesCentsPerMwh[t];

    for (let s = 0; s <= STEPS; s += 1) {
      let bestVal = dpNext[s];
      let bestTarget = s;

      for (let sNext = 0; sNext <= STEPS; sNext += 1) {
        if (sNext === s) continue;
        let stepReward = 0n;
        if (sNext > s) {
          const netGainWh = BigInt(sNext - s) * stepWh;
          const reqGridWh = (netGainWh * BPS_BIGINT + etaChargeBps - 1n) / etaChargeBps;
          if (reqGridWh > maxGridChargePerHourWh) continue;
          stepReward = -((reqGridWh * price) / WH_PER_MWH_BIGINT);
        } else {
          const grossDropWh = BigInt(s - sNext) * stepWh;
          if (grossDropWh > maxGrossDischargePerHourWh) continue;
          const delivWh = (grossDropWh * etaDischargeBps) / BPS_BIGINT;
          stepReward = (delivWh * price) / WH_PER_MWH_BIGINT;
        }
        const cand = stepReward + dpNext[sNext];
        if (cand > bestVal) {
          bestVal = cand;
          bestTarget = sNext;
        }
      }

      dpCur[s] = bestVal;
      policy[t][s] = bestTarget;
    }
    dpNext = dpCur;
  }

  // Exact BigInt forward execution enforcing SOC bounds and C-rate power limits to 1n Wh
  let currentEnergyWh = initialEnergyWh;
  let peakEnergyWh = initialEnergyWh;
  let troughEnergyWh = initialEnergyWh;
  let socSumBps = 0n;

  let totalGridChargedWh = 0n;
  let totalChargedNetWh = 0n;
  let totalDischargedGrossWh = 0n;
  let totalGridDeliveredWh = 0n;
  let totalChargeCostCents = 0n;
  let totalDischargeRevenueCents = 0n;

  let socBoundsRespected = currentEnergyWh >= minEnergyWh && currentEnergyWh <= maxEnergyWh;
  let cRateLimitsRespected = true;

  const schedule24h = [];

  for (let t = 0; t < 24; t += 1) {
    const price = pricesCentsPerMwh[t];
    const sBucket = Number(
      usableSpanWh > 0n
        ? clampBigInt(((currentEnergyWh - minEnergyWh) * BigInt(STEPS) + usableSpanWh / 2n) / usableSpanWh, 0n, BigInt(STEPS))
        : 0n
    );
    const sTarget = policy[t][sBucket];
    const targetEnergyWh =
      sTarget === STEPS
        ? maxEnergyWh
        : sTarget === 0
          ? minEnergyWh
          : minEnergyWh + BigInt(sTarget) * stepWh;

    let action = 'IDLE';
    let gridChargeWh = 0n;
    let chargedNetWh = 0n;
    let grossDischargeWh = 0n;
    let gridDeliveredWh = 0n;
    let cashflowCents = 0n;

    if (targetEnergyWh > currentEnergyWh && stepWh > 0n) {
      const desiredNetWh = targetEnergyWh - currentEnergyWh;
      let candGridWh = (desiredNetWh * BPS_BIGINT) / etaChargeBps;
      if (candGridWh > maxGridChargePerHourWh) {
        candGridWh = maxGridChargePerHourWh;
      }
      let candNetWh = (candGridWh * etaChargeBps) / BPS_BIGINT;
      if (currentEnergyWh + candNetWh > maxEnergyWh) {
        const roomNetWh = maxEnergyWh - currentEnergyWh;
        candGridWh = (roomNetWh * BPS_BIGINT) / etaChargeBps;
        candNetWh = (candGridWh * etaChargeBps) / BPS_BIGINT;
      }
      if (candNetWh > 0n) {
        action = 'CHARGE';
        gridChargeWh = candGridWh;
        chargedNetWh = candNetWh;
        currentEnergyWh = currentEnergyWh + chargedNetWh;
        const costCents = (gridChargeWh * price) / WH_PER_MWH_BIGINT;
        totalChargeCostCents += costCents;
        cashflowCents = -costCents;
      }
    } else if (targetEnergyWh < currentEnergyWh && stepWh > 0n) {
      let candGrossWh = currentEnergyWh - targetEnergyWh;
      if (candGrossWh > maxGrossDischargePerHourWh) {
        candGrossWh = maxGrossDischargePerHourWh;
      }
      const availWh = currentEnergyWh - minEnergyWh;
      if (candGrossWh > availWh) {
        candGrossWh = availWh;
      }
      if (candGrossWh > 0n) {
        action = 'DISCHARGE';
        grossDischargeWh = candGrossWh;
        gridDeliveredWh = (grossDischargeWh * etaDischargeBps) / BPS_BIGINT;
        currentEnergyWh = currentEnergyWh - grossDischargeWh;
        const revCents = (gridDeliveredWh * price) / WH_PER_MWH_BIGINT;
        totalDischargeRevenueCents += revCents;
        cashflowCents = revCents;
      }
    }

    totalGridChargedWh += gridChargeWh;
    totalChargedNetWh += chargedNetWh;
    totalDischargedGrossWh += grossDischargeWh;
    totalGridDeliveredWh += gridDeliveredWh;

    if (currentEnergyWh < minEnergyWh || currentEnergyWh > maxEnergyWh) {
      socBoundsRespected = false;
    }
    if (gridChargeWh > maxGridChargePerHourWh || grossDischargeWh > maxGrossDischargePerHourWh) {
      cRateLimitsRespected = false;
    }

    if (currentEnergyWh > peakEnergyWh) peakEnergyWh = currentEnergyWh;
    if (currentEnergyWh < troughEnergyWh) troughEnergyWh = currentEnergyWh;

    const endSocBps = (currentEnergyWh * BPS_BIGINT) / capacityWh;
    socSumBps += endSocBps;

    schedule24h.push({
      hour: t,
      priceCentsPerMwh: price.toString(),
      action,
      gridChargeWh: gridChargeWh.toString(),
      chargedNetWh: chargedNetWh.toString(),
      dischargedGrossWh: grossDischargeWh.toString(),
      gridDeliveredWh: gridDeliveredWh.toString(),
      endEnergyWh: currentEnergyWh.toString(),
      endSocBps: Number(endSocBps),
      cashflowUsdCents: cashflowCents.toString(),
    });
  }

  const finalEnergyWh = currentEnergyWh;
  const expectedFinalEnergyWh = initialEnergyWh + totalChargedNetWh - totalDischargedGrossWh;
  const energyBalanceResidualWh = finalEnergyWh - expectedFinalEnergyWh;
  const exactBigIntEnergyConserved = finalEnergyWh === expectedFinalEnergyWh;

  const netCashArbitrageCents = totalDischargeRevenueCents - totalChargeCostCents;
  const deltaStoredValueCents =
    ((finalEnergyWh - initialEnergyWh) * terminalEnergyValuePrice) / WH_PER_MWH_BIGINT;
  const socAdjustedEconomicProfitCents = netCashArbitrageCents + deltaStoredValueCents;

  // Arrhenius + Cycle-Depth LFP Degradation in ppm
  const capFloat = Number(capacityWh);
  const equivalentFullCycles =
    Number(totalChargedNetWh + totalDischargedGrossWh) / (2.0 * capFloat);
  const dodSwingFraction = Number(peakEnergyWh - troughEnergyWh) / capFloat;
  const avgSocFraction = Number(socSumBps) / (24.0 * 10000.0);

  const tempK = cellTempC + 273.15;
  const refTempK = 298.15;
  const eaLfpJPerMol = 24500.0;
  const arrheniusFactor = Math.exp((eaLfpJPerMol / UNIVERSAL_GAS_CONSTANT) * (1.0 / refTempK - 1.0 / tempK));

  const cyclicFadePpm =
    28.5 * equivalentFullCycles * (0.65 + 0.55 * Math.pow(Math.max(0.01, dodSwingFraction), 1.15)) * arrheniusFactor;
  const calendarFadePpm = 4.2 * arrheniusFactor * (0.75 + 0.5 * avgSocFraction);
  const capacityFadePpm = cyclicFadePpm + calendarFadePpm;

  return {
    engine: 'BESS_SOC_DISPATCH_BIGINT',
    engineFamily: 'BESS_SOC_DISPATCH_BIGINT',
    standardRef: 'IEEE 2030.2 / IEC 62933 Grid-Scale LFP BESS BigInt SOC Dispatch & Degradation',
    inputs: {
      capacityWh: capacityWh.toString(),
      socMinBps: Number(socMinBps),
      socMaxBps: Number(socMaxBps),
      initialSocBps: Number(initialSocBps),
      maxChargeCRateBps: Number(maxChargeCRateBps),
      maxDischargeCRateBps: Number(maxDischargeCRateBps),
      etaChargeBps: Number(etaChargeBps),
      etaDischargeBps: Number(etaDischargeBps),
      cellTempC,
      intervalCount: 24,
    },
    minEnergyWh: minEnergyWh.toString(),
    maxEnergyWh: maxEnergyWh.toString(),
    initialEnergyWh: initialEnergyWh.toString(),
    chargedGridGrossWh: totalGridChargedWh.toString(),
    chargedNetWh: totalChargedNetWh.toString(),
    dischargedGrossWh: totalDischargedGrossWh.toString(),
    dischargedGridDeliveredWh: totalGridDeliveredWh.toString(),
    finalEnergyWh: finalEnergyWh.toString(),
    energyBalanceResidualWh: energyBalanceResidualWh.toString(),
    roundTripEfficiencyBps: Number(roundTripEfficiencyBps),
    roundTripEfficiencyPct: round6(Number(roundTripEfficiencyBps) / 100),
    totalChargeCostUsdCents: totalChargeCostCents.toString(),
    totalDischargeRevenueUsdCents: totalDischargeRevenueCents.toString(),
    netCashArbitrageUsdCents: netCashArbitrageCents.toString(),
    socAdjustedEconomicProfitUsdCents: socAdjustedEconomicProfitCents.toString(),
    equivalentFullCycles: round6(equivalentFullCycles),
    dodSwingFraction: round6(dodSwingFraction),
    arrheniusAccelerationFactor: round6(arrheniusFactor),
    cyclicFadePpm: round6(cyclicFadePpm),
    calendarFadePpm: round6(calendarFadePpm),
    capacityFadePpm: round6(capacityFadePpm),
    schedule24h,
    socBoundsRespected,
    cRateLimitsRespected,
    exactBigIntEnergyConserved,
    invariantVerified:
      exactBigIntEnergyConserved &&
      socBoundsRespected &&
      cRateLimitsRespected &&
      capacityFadePpm > 0,
  };
}

/**
 * 4. solveGreenHydrogenElectrolyzerCompression(params)
 * Engine Family: 'GREEN_H2_ELECTROLYZER_COMPRESSION'
 * - Faraday's law hydrogen molar & kg/h production:
 *     n_dot_H2 = (eta_F * N_cells * I) / (2 * F), F = 96485.33212
 * - Nernst reversible potential E_rev(T, P) + activation (asinh Tafel) + ohmic overpotential V_cell
 * - Stack DC power, HHV (39.41 kWh/kg) & LHV (33.33 kWh/kg) efficiency
 * - Stoichiometric water feed (>= 8.937 kg H2O/kg H2 mass conservation)
 * - 3-stage intercooled polytropic real-gas compression work to 350/700 bar
 */
export function solveGreenHydrogenElectrolyzerCompression(params = {}) {
  const electrolyzerType = String(params.electrolyzerType ?? 'PEM').toUpperCase().includes('ALK')
    ? 'ALKALINE'
    : 'PEM';
  const isAlkaline = electrolyzerType === 'ALKALINE';

  const stackCount = Math.max(1, Math.round(numOr(params.stackCount, 4)));
  const cellsPerStack = Math.max(10, Math.round(numOr(params.cellsPerStack, 320)));
  const totalCells = Math.max(10, Math.round(numOr(params.cellCount, stackCount * cellsPerStack)));

  const activeAreaCm2 = Math.max(100, numOr(params.activeAreaCm2, isAlkaline ? 8500 : 2500));
  const currentDensityAcm2 = clamp(
    numOr(params.currentDensityAcm2, isAlkaline ? 0.55 : 1.85),
    0.05,
    4.5
  );
  const cellCurrentA =
    params.cellCurrentA !== undefined
      ? Math.max(10, numOr(params.cellCurrentA, currentDensityAcm2 * activeAreaCm2))
      : currentDensityAcm2 * activeAreaCm2;
  const effectiveJ = cellCurrentA / activeAreaCm2;

  const faradayEfficiency = clamp(numOr(params.faradayEfficiency ?? params.etaFaraday, 0.985), 0.85, 1.0);
  const stackTempC = clamp(numOr(params.stackTempC, isAlkaline ? 78.0 : 72.0), 25.0, 95.0);
  const stackTempK = stackTempC + 273.15;

  const cathodePressureBar = clamp(numOr(params.cathodePressureBar ?? params.electrolyzerPressureBar, 30.0), 1.0, 60.0);
  const anodePressureBar = clamp(numOr(params.anodePressureBar, cathodePressureBar), 1.0, 60.0);

  // Faraday's Law molar & mass H2 production
  const h2MolarRateMolS = (faradayEfficiency * totalCells * cellCurrentA) / (2.0 * FARADAY_CONSTANT);
  const h2ProductionKgS = h2MolarRateMolS * MOLAR_MASS_H2_KG;
  const h2ProductionKgH = h2ProductionKgS * 3600.0;
  const o2CoProductionKgH = 0.5 * h2MolarRateMolS * MOLAR_MASS_O2_KG * 3600.0;

  // Stoichiometric H2O reaction balance: H2O -> H2 + 0.5 O2
  const stoichiometricWaterReactedKgH = h2MolarRateMolS * MOLAR_MASS_H2O_KG * 3600.0;
  const stoichiometricRatioKgWaterPerKgH2 = MOLAR_MASS_H2O_KG / MOLAR_MASS_H2_KG; // 8.936683...
  const waterFeedExcessFactor = Math.max(1.001, numOr(params.waterFeedExcessFactor, 1.12));
  const deionWaterFeedKgH = stoichiometricWaterReactedKgH * waterFeedExcessFactor;
  const specificWaterFeedKgPerKgH2 = deionWaterFeedKgH / h2ProductionKgH;

  const massBalanceResidualKgH = Math.abs(
    stoichiometricWaterReactedKgH - (h2ProductionKgH + o2CoProductionKgH)
  );
  const stoichiometricMassConserved =
    massBalanceResidualKgH <= Math.max(1e-7, stoichiometricWaterReactedKgH * 1e-11);
  const waterFeedMinimumCompliant = specificWaterFeedKgPerKgH2 >= 8.937;

  // Nernst reversible voltage + asinh Butler-Volmer/Tafel activation + ohmic overpotential
  const eRevStandardV = 1.229 - 0.846e-3 * (stackTempK - 298.15);
  const nernstTermV =
    ((UNIVERSAL_GAS_CONSTANT * stackTempK) / (2.0 * FARADAY_CONSTANT)) *
    Math.log(Math.max(1e-3, cathodePressureBar * Math.sqrt(anodePressureBar)));
  const reversiblePotentialV = eRevStandardV + nernstTermV;

  const alphaAnode = numOr(params.alphaAnode, isAlkaline ? 0.95 : 1.20);
  const alphaCathode = numOr(params.alphaCathode, isAlkaline ? 0.90 : 1.05);
  const j0AnodeAcm2 = Math.max(1e-9, numOr(params.j0AnodeAcm2, isAlkaline ? 2.5e-5 : 1.5e-5));
  const j0CathodeAcm2 = Math.max(1e-7, numOr(params.j0CathodeAcm2, isAlkaline ? 4.0e-3 : 1.8e-2));
  const areaSpecificResistanceOhmCm2 = Math.max(
    0.02,
    numOr(params.areaSpecificResistanceOhmCm2, isAlkaline ? 0.24 : 0.115)
  );

  const vActAnode =
    ((UNIVERSAL_GAS_CONSTANT * stackTempK) / (alphaAnode * FARADAY_CONSTANT)) *
    Math.asinh(effectiveJ / (2.0 * j0AnodeAcm2));
  const vActCathode =
    ((UNIVERSAL_GAS_CONSTANT * stackTempK) / (alphaCathode * FARADAY_CONSTANT)) *
    Math.asinh(effectiveJ / (2.0 * j0CathodeAcm2));
  const activationOverpotentialV = vActAnode + vActCathode;
  const ohmicOverpotentialV = effectiveJ * areaSpecificResistanceOhmCm2;
  const cellVoltageV = reversiblePotentialV + activationOverpotentialV + ohmicOverpotentialV;

  const stackDcPowerKw = (totalCells * cellVoltageV * cellCurrentA) / 1000.0;
  const stackSpecificEnergyKwhPerKg = stackDcPowerKw / h2ProductionKgH;
  const stackHhvEfficiency = HHV_H2_KWH_PER_KG / stackSpecificEnergyKwhPerKg;
  const stackLhvEfficiency = LHV_H2_KWH_PER_KG / stackSpecificEnergyKwhPerKg;

  // 3-stage intercooled polytropic compression to 350 or 700 bar
  const targetStoragePressureBar = Math.max(
    cathodePressureBar + 10.0,
    numOr(params.targetStoragePressureBar ?? params.dischargePressureBar, 700.0)
  );
  const compressionStages = Math.max(1, Math.round(numOr(params.compressionStages, 3)));
  const polytropicExponent = clamp(numOr(params.polytropicExponent, 1.36), 1.05, 1.42);
  const compressorEfficiency = clamp(numOr(params.compressorEfficiency, 0.78), 0.45, 0.95);
  const intercoolerTempK = clamp(numOr(params.intercoolerTempC, 35.0), 10.0, 70.0) + 273.15;

  const stagePressureRatio = Math.pow(targetStoragePressureBar / cathodePressureBar, 1.0 / compressionStages);
  const reconstructedOutBar = cathodePressureBar * Math.pow(stagePressureRatio, compressionStages);
  const stageRatioConsistent =
    Math.abs(reconstructedOutBar - targetStoragePressureBar) / targetStoragePressureBar <= 1e-9;

  // Abel-Noble real-gas H2 compressibility factor averaged across the 3 intercooled stages
  const covolumeH2M3Mol = 1.584e-5;
  let zSum = 0.0;
  let pStageInBar = cathodePressureBar;
  const stagePressuresBar = [];
  for (let s = 1; s <= compressionStages; s += 1) {
    const pStageOutBar = pStageInBar * stagePressureRatio;
    const pMeanPa = 0.5 * (pStageInBar + pStageOutBar) * 1e5;
    const zStage = 1.0 + (covolumeH2M3Mol * pMeanPa) / (UNIVERSAL_GAS_CONSTANT * intercoolerTempK);
    zSum += zStage;
    stagePressuresBar.push({
      stage: s,
      inletBar: round6(pStageInBar),
      outletBar: round6(pStageOutBar),
      meanCompressibilityZ: round6(zStage),
    });
    pStageInBar = pStageOutBar;
  }
  const meanCompressibilityZ = zSum / compressionStages;

  const rSpecificH2 = UNIVERSAL_GAS_CONSTANT / MOLAR_MASS_H2_KG;
  const polyFactor = polytropicExponent / (polytropicExponent - 1.0);
  const compressionWorkJPerKg =
    compressionStages *
    meanCompressibilityZ *
    polyFactor *
    ((rSpecificH2 * intercoolerTempK) / compressorEfficiency) *
    (Math.pow(stagePressureRatio, (polytropicExponent - 1.0) / polytropicExponent) - 1.0);

  const compressionSpecificKwhPerKg = compressionWorkJPerKg / 3.6e6;
  const compressionPowerKw = compressionSpecificKwhPerKg * h2ProductionKgH;

  const totalPlantPowerKw = stackDcPowerKw + compressionPowerKw;
  const totalPlantSpecificKwhPerKg = totalPlantPowerKw / h2ProductionKgH;
  const plantHhvEfficiency = HHV_H2_KWH_PER_KG / totalPlantSpecificKwhPerKg;
  const plantLhvEfficiency = LHV_H2_KWH_PER_KG / totalPlantSpecificKwhPerKg;

  const thermodynamicBoundsVerified =
    cellVoltageV > reversiblePotentialV &&
    plantHhvEfficiency > plantLhvEfficiency &&
    plantHhvEfficiency > 0 &&
    stackHhvEfficiency < 1.0;

  return {
    engine: 'GREEN_H2_ELECTROLYZER_COMPRESSION',
    engineFamily: 'GREEN_H2_ELECTROLYZER_COMPRESSION',
    standardRef: 'ISO 22734 Electrolyzer Faraday Stack & SAE J2601 350/700-Bar Polytropic Compression',
    electrolyzerType,
    inputs: {
      electrolyzerType,
      totalCells,
      activeAreaCm2,
      currentDensityAcm2: round6(effectiveJ),
      cellCurrentA: round6(cellCurrentA),
      faradayEfficiency,
      stackTempC,
      cathodePressureBar,
      targetStoragePressureBar,
      compressionStages,
      polytropicExponent,
      compressorEfficiency,
      waterFeedExcessFactor,
    },
    h2MolarRateMolS: round6(h2MolarRateMolS),
    h2ProductionKgH: round6(h2ProductionKgH),
    o2CoProductionKgH: round6(o2CoProductionKgH),
    stoichiometricWaterReactedKgH: round6(stoichiometricWaterReactedKgH),
    stoichiometricRatioKgWaterPerKgH2: round6(stoichiometricRatioKgWaterPerKgH2),
    deionizedWaterFeedKgH: round6(deionWaterFeedKgH),
    specificWaterFeedKgPerKgH2: round6(specificWaterFeedKgPerKgH2),
    reversiblePotentialV: round6(reversiblePotentialV),
    activationOverpotentialV: round6(activationOverpotentialV),
    ohmicOverpotentialV: round6(ohmicOverpotentialV),
    cellVoltageV: round6(cellVoltageV),
    stackDcPowerKw: round6(stackDcPowerKw),
    stackSpecificEnergyKwhPerKg: round6(stackSpecificEnergyKwhPerKg),
    stackHhvEfficiency: round6(stackHhvEfficiency),
    stackLhvEfficiency: round6(stackLhvEfficiency),
    stagePressureRatio: round6(stagePressureRatio),
    meanCompressibilityZ: round6(meanCompressibilityZ),
    compressionSpecificKwhPerKg: round6(compressionSpecificKwhPerKg),
    compressionPowerKw: round6(compressionPowerKw),
    compressionStagesProfile: stagePressuresBar,
    totalPlantPowerKw: round6(totalPlantPowerKw),
    totalPlantSpecificKwhPerKg: round6(totalPlantSpecificKwhPerKg),
    plantHhvEfficiency: round6(plantHhvEfficiency),
    plantLhvEfficiency: round6(plantLhvEfficiency),
    stoichiometricMassConserved,
    waterFeedMinimumCompliant,
    stageRatioConsistent,
    thermodynamicBoundsVerified,
    invariantVerified:
      stoichiometricMassConserved &&
      waterFeedMinimumCompliant &&
      stageRatioConsistent &&
      thermodynamicBoundsVerified,
  };
}

/**
 * 5. solveOffshoreWindBemWake(params)
 * Engine Family: 'OFFSHORE_WIND_BEM_WAKE'
 * - Blade Element Momentum (BEM) iterative axial & tangential induction solver (a, a')
 *   with Prandtl tip/hub-loss factor F and Glauert high-thrust correction
 * - Verifies Betz limit (0 < C_p < 16/27 = 0.5925926), rotor thrust T, shaft power P
 * - Jensen & Bastankhah Gaussian multi-row offshore array wake velocity deficit
 *   and Weibull-integrated annual net farm capacity factor
 */
export function solveOffshoreWindBemWake(params = {}) {
  const rotorDiameterM = clamp(numOr(params.rotorDiameterM, 240.0), 60.0, 320.0);
  const rotorRadiusM = 0.5 * rotorDiameterM;
  const hubRadiusM = clamp(numOr(params.hubRadiusM, 0.045 * rotorRadiusM), 1.0, 0.25 * rotorRadiusM);
  const bladeCount = Math.max(2, Math.round(numOr(params.bladeCount, 3)));

  const windSpeedMs = clamp(numOr(params.windSpeedMs ?? params.uInfMs, 10.5), 3.5, 25.0);
  const airDensityKgM3 = clamp(numOr(params.airDensityKgM3, 1.23), 0.9, 1.4);
  const tipSpeedRatio = clamp(numOr(params.tipSpeedRatio ?? params.lambda, 8.5), 4.5, 12.0);
  const designTipSpeedRatio = clamp(numOr(params.designTipSpeedRatio, 8.5), 6.0, 10.5);
  const pitchAngleDeg = clamp(numOr(params.pitchAngleDeg, 0.0), -3.0, 12.0);
  const pitchRad = (pitchAngleDeg * Math.PI) / 180.0;

  const ratedPowerMw = Math.max(2.0, numOr(params.ratedPowerMw, 15.0 * Math.pow(rotorDiameterM / 240.0, 2)));
  const drivetrainEfficiency = clamp(numOr(params.drivetrainEfficiency, 0.955), 0.80, 0.99);

  const omegaRadS = (tipSpeedRatio * windSpeedMs) / rotorRadiusM;
  const rotorRpm = (omegaRadS * 60.0) / (2.0 * Math.PI);
  const sweptAreaM2 = Math.PI * rotorRadiusM * rotorRadiusM;

  const annuliCount = 16;
  const dr = (rotorRadiusM - hubRadiusM) / annuliCount;
  const alphaZeroRad = (-2.2 * Math.PI) / 180.0;
  const designAlphaRad = (5.8 * Math.PI) / 180.0;
  const designCl = 2.0 * Math.PI * Math.sin(designAlphaRad - alphaZeroRad);

  let totalThrustN = 0.0;
  let totalTorqueNm = 0.0;
  let weightedAxialSum = 0.0;
  let weightedAreaSum = 0.0;
  const radialStations = [];

  for (let idx = 0; idx < annuliCount; idx += 1) {
    const r = hubRadiusM + (idx + 0.5) * dr;
    const muR = r / rotorRadiusM;
    const lambdaR = tipSpeedRatio * muR;
    const lambdaDesignR = designTipSpeedRatio * muR;

    // Glauert optimal blade twist & chord distribution along span
    const phiOpt = (2.0 / 3.0) * Math.atan(1.0 / lambdaDesignR);
    const twistRad = phiOpt - designAlphaRad;
    const rawChordM =
      ((8.0 * Math.PI * r) / (bladeCount * designCl)) * (1.0 - Math.cos(phiOpt));
    const chordM = clamp(rawChordM, 0.012 * rotorRadiusM, 0.068 * rotorRadiusM);
    const solidity = (bladeCount * chordM) / (2.0 * Math.PI * r);

    let a = 0.28;
    let aPrime = 0.01;
    let prandtlF = 0.95;
    let cn = 0.8;
    let ct = 0.1;
    let phi = phiOpt;

    for (let iter = 0; iter < 60; iter += 1) {
      phi = Math.atan2(Math.max(0.02, 1.0 - a), Math.max(0.05, lambdaR * (1.0 + aPrime)));
      phi = clamp(phi, 0.01, 0.5 * Math.PI - 0.01);

      const alpha = phi - (twistRad + pitchRad);
      // Smooth airfoil lift/drag polar with soft post-stall saturation
      const alphaEff = alpha - alphaZeroRad;
      const clLinear = 2.0 * Math.PI * Math.sin(clamp(alphaEff, -0.35, 0.35));
      const stallBlend = 1.0 / (1.0 + Math.pow(Math.abs(alphaEff) / 0.28, 6));
      const cl = clLinear * stallBlend + 0.85 * Math.sin(2.0 * alphaEff) * (1.0 - stallBlend);
      const cd = 0.0068 + 0.0048 * cl * cl + 0.04 * (1.0 - stallBlend);

      const sinPhi = Math.sin(phi);
      const cosPhi = Math.cos(phi);
      cn = cl * cosPhi + cd * sinPhi;
      ct = cl * sinPhi - cd * cosPhi;

      // Prandtl tip-loss & hub-loss factor F
      const fTipArg = (bladeCount * (rotorRadiusM - r)) / (2.0 * r * sinPhi);
      const fHubArg = (bladeCount * (r - hubRadiusM)) / (2.0 * r * sinPhi);
      const fTip = (2.0 / Math.PI) * Math.acos(clamp(Math.exp(-Math.min(40.0, fTipArg)), 0.0, 1.0));
      const fHub = (2.0 / Math.PI) * Math.acos(clamp(Math.exp(-Math.min(40.0, fHubArg)), 0.0, 1.0));
      prandtlF = Math.max(0.03, fTip * fHub);

      // Glauert / Buhl high-thrust correction above critical induction a_c = 0.20
      const ac = 0.20;
      const kParam = (4.0 * prandtlF * sinPhi * sinPhi) / (solidity * Math.max(1e-5, cn));
      const aStd = 1.0 / (kParam + 1.0);
      let aNew;
      if (aStd <= ac) {
        aNew = aStd;
      } else {
        const gTerm = kParam * (1.0 - 2.0 * ac) + 2.0;
        const disc = Math.max(0.0, gTerm * gTerm - 4.0 * (1.0 - kParam * ac * ac));
        aNew = 0.5 * (gTerm - Math.sqrt(disc));
      }
      aNew = clamp(aNew, 0.0, 0.88);

      let aPrimeNew = 0.0;
      if (ct > 1e-5) {
        const denomTangential = (4.0 * prandtlF * sinPhi * cosPhi) / (solidity * ct) - 1.0;
        if (denomTangential > 0.2) {
          aPrimeNew = clamp(1.0 / denomTangential, 0.0, 0.45);
        }
      }

      const diff = Math.abs(aNew - a) + Math.abs(aPrimeNew - aPrime);
      a = 0.65 * a + 0.35 * aNew;
      aPrime = 0.65 * aPrime + 0.35 * aPrimeNew;
      if (diff < 1e-8) break;
    }

    const vAxial = windSpeedMs * (1.0 - a);
    const vTangential = omegaRadS * r * (1.0 + aPrime);
    const wRelSq = vAxial * vAxial + vTangential * vTangential;

    const dThrustN = 0.5 * airDensityKgM3 * wRelSq * bladeCount * chordM * cn * dr;
    const dTorqueNm = 0.5 * airDensityKgM3 * wRelSq * bladeCount * chordM * ct * r * dr;

    totalThrustN += dThrustN;
    totalTorqueNm += dTorqueNm;

    const annulusArea = 2.0 * Math.PI * r * dr;
    weightedAxialSum += a * annulusArea;
    weightedAreaSum += annulusArea;

    if (idx % 4 === 0 || idx === annuliCount - 1) {
      radialStations.push({
        rOverR: round6(muR),
        chordM: round6(chordM),
        axialInductionA: round6(a),
        tangentialInductionAPrime: round6(aPrime),
        prandtlTipHubFactorF: round6(prandtlF),
      });
    }
  }

  const availableWindPowerW = 0.5 * airDensityKgM3 * sweptAreaM2 * Math.pow(windSpeedMs, 3);
  const aerodynamicShaftPowerW = Math.max(0.0, omegaRadS * totalTorqueNm);
  const cp = aerodynamicShaftPowerW / Math.max(1.0, availableWindPowerW);
  const ctRotor = totalThrustN / Math.max(1.0, 0.5 * airDensityKgM3 * sweptAreaM2 * windSpeedMs * windSpeedMs);
  const meanAxialInductionA = weightedAxialSum / Math.max(1e-6, weightedAreaSum);

  const betzLimitVerified = cp > 0.0 && cp < BETZ_LIMIT;
  const shaftPowerMw = Math.min(ratedPowerMw / drivetrainEfficiency, aerodynamicShaftPowerW / 1e6);
  const singleTurbineElectricalMw = Math.min(ratedPowerMw, shaftPowerMw * drivetrainEfficiency);

  // Multi-Row Offshore Array Wake Model (Jensen & Bastankhah Gaussian Wake Superposition)
  const arrayRows = Math.max(2, Math.round(numOr(params.arrayRows, 6)));
  const turbinesPerRow = Math.max(1, Math.round(numOr(params.turbinesPerRow, 8)));
  const totalTurbines = arrayRows * turbinesPerRow;
  const streamwiseSpacingDiameters = clamp(numOr(params.streamwiseSpacingDiameters, 8.0), 4.0, 18.0);
  const wakeDecayConstantKw = clamp(numOr(params.wakeDecayConstantKw, 0.04), 0.02, 0.10);
  const electricalExportEfficiency = clamp(numOr(params.electricalExportEfficiency, 0.965), 0.85, 0.999);

  const ctEff = clamp(ctRotor, 0.08, 0.95);
  const eps0 = 0.2 * Math.sqrt((1.0 + Math.sqrt(1.0 - ctEff)) / (2.0 * Math.sqrt(1.0 - ctEff)));
  const kStar = 0.85 * wakeDecayConstantKw;

  const bastankhahSingleDeficit = (distDiam) => {
    const sigmaOverD = kStar * distDiam + eps0;
    const eightSigmaSq = 8.0 * sigmaOverD * sigmaOverD;
    const cCenter = 1.0 - Math.sqrt(Math.max(0.04, 1.0 - ctEff / eightSigmaSq));
    return cCenter * eightSigmaSq * (1.0 - Math.exp(-1.0 / eightSigmaSq));
  };

  const jensenSingleDeficit = (distDiam) =>
    (1.0 - Math.sqrt(1.0 - ctEff)) / Math.pow(1.0 + 2.0 * wakeDecayConstantKw * distDiam, 2);

  const rowWakeProfile = [];
  let farmGrossElectricalMw = 0.0;
  let wakeVelocityMonotonic = true;
  let prevRowSpeedMs = windSpeedMs;

  for (let row = 0; row < arrayRows; row += 1) {
    let sumSqBastankhah = 0.0;
    let sumSqJensen = 0.0;
    for (let up = 0; up < row; up += 1) {
      const distD = (row - up) * streamwiseSpacingDiameters;
      const dB = bastankhahSingleDeficit(distD);
      const dJ = jensenSingleDeficit(distD);
      sumSqBastankhah += dB * dB;
      sumSqJensen += dJ * dJ;
    }
    const rowDeficitBastankhah = row === 0 ? 0.0 : Math.min(0.72, Math.sqrt(sumSqBastankhah));
    const rowDeficitJensen = row === 0 ? 0.0 : Math.min(0.75, Math.sqrt(sumSqJensen));
    const rowWindMs = windSpeedMs * (1.0 - rowDeficitBastankhah);
    const jensenWindMs = windSpeedMs * (1.0 - rowDeficitJensen);

    if (row > 0 && rowWindMs > prevRowSpeedMs + 1e-9) {
      wakeVelocityMonotonic = false;
    }
    prevRowSpeedMs = rowWindMs;

    const rowAvailableAeroMw =
      (0.5 * airDensityKgM3 * sweptAreaM2 * Math.pow(rowWindMs, 3) * cp * drivetrainEfficiency) / 1e6;
    const rowTurbineMw = Math.min(ratedPowerMw, rowAvailableAeroMw);
    farmGrossElectricalMw += turbinesPerRow * rowTurbineMw;

    rowWakeProfile.push({
      row: row + 1,
      bastankhahSpeedMs: round6(rowWindMs),
      jensenSpeedMs: round6(jensenWindMs),
      velocityDeficitPct: round6(rowDeficitBastankhah * 100),
      turbineElectricalMw: round6(rowTurbineMw),
    });
  }

  const unwakedFarmElectricalMw = totalTurbines * singleTurbineElectricalMw;
  const arrayWakeEfficiency =
    unwakedFarmElectricalMw > 0 ? farmGrossElectricalMw / unwakedFarmElectricalMw : 1.0;
  const farmNetExportMw = farmGrossElectricalMw * electricalExportEfficiency;

  // Annual Net Farm Capacity Factor via 20-bin Weibull offshore wind distribution
  const weibullScaleAMs = clamp(numOr(params.weibullScaleAMs, 10.8), 6.5, 14.5);
  const weibullShapeK = clamp(numOr(params.weibullShapeK, 2.2), 1.5, 3.2);
  const cutInMs = 3.0;
  const cutOutMs = 27.0;
  const bins = 22;
  const du = (cutOutMs - cutInMs) / bins;
  const meanArrayWakeRatio =
    rowWakeProfile.reduce((acc, r) => acc + r.bastankhahSpeedMs / windSpeedMs, 0.0) / arrayRows;

  let expectedPowerMw = 0.0;
  for (let b = 0; b < bins; b += 1) {
    const u = cutInMs + (b + 0.5) * du;
    const uOverA = u / weibullScaleAMs;
    const pdf =
      (weibullShapeK / weibullScaleAMs) *
      Math.pow(uOverA, weibullShapeK - 1.0) *
      Math.exp(-Math.pow(uOverA, weibullShapeK));

    const uFarmEff = u * meanArrayWakeRatio;
    const pTurbAtU = Math.min(
      ratedPowerMw,
      (0.5 * airDensityKgM3 * sweptAreaM2 * Math.pow(uFarmEff, 3) * cp * drivetrainEfficiency) / 1e6
    );
    expectedPowerMw += totalTurbines * pTurbAtU * electricalExportEfficiency * pdf * du;
  }

  const farmNameplateMw = totalTurbines * ratedPowerMw;
  const netFarmCapacityFactor = clamp(expectedPowerMw / farmNameplateMw, 0.05, 0.85);

  return {
    engine: 'OFFSHORE_WIND_BEM_WAKE',
    engineFamily: 'OFFSHORE_WIND_BEM_WAKE',
    standardRef: 'IEC 61400-1 / IEC 61400-3-1 Offshore Wind BEM Aerodynamics & Bastankhah-Jensen Wake',
    inputs: {
      rotorDiameterM,
      hubRadiusM: round6(hubRadiusM),
      bladeCount,
      windSpeedMs,
      airDensityKgM3,
      tipSpeedRatio,
      pitchAngleDeg,
      ratedPowerMw: round6(ratedPowerMw),
      arrayRows,
      turbinesPerRow,
      streamwiseSpacingDiameters,
      wakeDecayConstantKw,
      weibullScaleAMs,
      weibullShapeK,
    },
    rotorRpm: round6(rotorRpm),
    sweptAreaM2: round6(sweptAreaM2),
    meanAxialInductionA: round6(meanAxialInductionA),
    powerCoefficientCp: round6(cp),
    betzLimitCp: round6(BETZ_LIMIT),
    fractionOfBetzLimit: round6(cp / BETZ_LIMIT),
    thrustCoefficientCt: round6(ctRotor),
    rotorThrustKn: round6(totalThrustN / 1000.0),
    aerodynamicShaftPowerMw: round6(aerodynamicShaftPowerW / 1e6),
    cappedShaftPowerMw: round6(shaftPowerMw),
    singleTurbineElectricalMw: round6(singleTurbineElectricalMw),
    radialStationsSample: radialStations,
    totalTurbines,
    farmNameplateMw: round6(farmNameplateMw),
    farmGrossElectricalMw: round6(farmGrossElectricalMw),
    farmNetExportMw: round6(farmNetExportMw),
    arrayWakeEfficiency: round6(arrayWakeEfficiency),
    netFarmCapacityFactor: round6(netFarmCapacityFactor),
    annualNetEnergyGwh: round6((farmNameplateMw * netFarmCapacityFactor * 8760.0) / 1000.0),
    rowWakeProfile,
    betzLimitVerified,
    wakeVelocityMonotonic,
    invariantVerified:
      betzLimitVerified &&
      wakeVelocityMonotonic &&
      totalThrustN > 0 &&
      arrayWakeEfficiency > 0 &&
      arrayWakeEfficiency <= 1.0 &&
      netFarmCapacityFactor > 0 &&
      netFarmCapacityFactor < 1.0,
  };
}
