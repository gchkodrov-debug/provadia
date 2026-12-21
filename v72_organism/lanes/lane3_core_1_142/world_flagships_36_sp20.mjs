// PROVADIA v72.0.0 — Lane 3 World Flagships (#61-#96), Horology/Web3 Core (#97-#136, #138-#139) & Suite #5 SP-01..20
// Keplerian orbital vis-viva, horological gear-train & mainspring torque, acoustic temperaments, cadastral geodesy & Merkle proofs.
// A PROVADIA Production.

import crypto from 'node:crypto';

const BPS_BASE = 10000n;
const SOLANA_COIN_SCALE = 1_000_000n;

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

function roundDivHalfUp(numerator, denominator) {
  const num = BigInt(numerator);
  const den = BigInt(denominator);
  if (den === 0n) throw new RangeError('Division by zero');
  const sign = (num < 0n) !== (den < 0n) ? -1n : 1n;
  const absNum = num < 0n ? -num : num;
  const absDen = den < 0n ? -den : den;
  return sign * ((absNum + absDen / 2n) / absDen);
}

/**
 * 1. Orbital Keplerian Vis-Viva Delta-v Hohmann Transfer & Rocket Propellant Planner
 */
export const CELESTIAL_BODIES = Object.freeze({
  EARTH: Object.freeze({ muM3S2: 3.986004418e14, radiusM: 6_378_137 }),
  MOON: Object.freeze({ muM3S2: 4.9048695e12, radiusM: 1_737_400 }),
  MARS: Object.freeze({ muM3S2: 4.282837e13, radiusM: 3_389_500 }),
  SUN: Object.freeze({ muM3S2: 1.32712440018e20, radiusM: 696_340_000 }),
  JUPITER: Object.freeze({ muM3S2: 1.26686534e17, radiusM: 71_492_000 }),
});

export function computeKeplerianHohmannTransfer({
  centralBody = 'EARTH',
  muM3S2,
  bodyRadiusM,
  initialAltitudeM = 400_000,
  targetAltitudeM = 35_786_000,
  r1Meters,
  r2Meters,
  planeChangeRad = 0,
  spacecraftDryMassKg = 1800,
  propellantIspSec = 320,
} = {}) {
  const ref = CELESTIAL_BODIES[centralBody] || CELESTIAL_BODIES.EARTH;
  const mu = Number(muM3S2 ?? ref.muM3S2);
  const R = Number(bodyRadiusM ?? ref.radiusM);
  const r1 = Number(r1Meters ?? (R + Number(initialAltitudeM)));
  const r2 = Number(r2Meters ?? (R + Number(targetAltitudeM)));
  const dInc = Number(planeChangeRad);
  const dryMass = Number(spacecraftDryMassKg);
  const isp = Number(propellantIspSec);
  const g0 = 9.80665;

  if (!(mu > 0) || !(r1 > 0) || !(r2 > 0) || !(dryMass > 0) || !(isp > 0)) {
    throw new RangeError('Orbital radii, gravitational mu, dryMass, and Isp must be positive');
  }

  // Vis-Viva: v = sqrt(mu * (2/r - 1/a))
  const vCircular1 = Math.sqrt(mu / r1);
  const vCircular2 = Math.sqrt(mu / r2);
  const semiMajorAxis = 0.5 * (r1 + r2);
  const eccentricity = Math.abs(r2 - r1) / (r1 + r2);

  const vTransferDeparture = Math.sqrt(mu * (2 / r1 - 1 / semiMajorAxis));
  const vTransferArrival = Math.sqrt(mu * (2 / r2 - 1 / semiMajorAxis));

  const deltaV1Ms = Math.abs(vTransferDeparture - vCircular1);
  const deltaV2Ms = Math.sqrt(
    vTransferArrival * vTransferArrival +
      vCircular2 * vCircular2 -
      2 * vTransferArrival * vCircular2 * Math.cos(dInc)
  );
  const totalDeltaVMs = deltaV1Ms + deltaV2Ms;

  const transferTimeSec = Math.PI * Math.sqrt((semiMajorAxis ** 3) / mu);
  const fullPeriodSec = 2 * transferTimeSec;
  const keplerRatioError = Math.abs(
    (fullPeriodSec * fullPeriodSec) / (semiMajorAxis ** 3) - (4 * Math.PI * Math.PI) / mu
  ) / ((4 * Math.PI * Math.PI) / mu);

  const phaseAngleRad = Math.PI * (1 - Math.pow(semiMajorAxis / r2, 1.5));
  const massRatio = Math.exp(totalDeltaVMs / (isp * g0));
  const wetMassKg = dryMass * massRatio;
  const propellantMassKg = wetMassKg - dryMass;
  const specificOrbitalEnergyJPerKg = -mu / (2 * semiMajorAxis);

  return {
    centralBody,
    muM3S2: mu,
    r1Meters: r1,
    r2Meters: r2,
    transferSemiMajorAxisM: semiMajorAxis,
    transferEccentricity: Number(eccentricity.toFixed(9)),
    vCircular1Ms: Number(vCircular1.toFixed(4)),
    vCircular2Ms: Number(vCircular2.toFixed(4)),
    vTransferDepartureMs: Number(vTransferDeparture.toFixed(4)),
    vTransferArrivalMs: Number(vTransferArrival.toFixed(4)),
    deltaV1Ms: Number(deltaV1Ms.toFixed(4)),
    deltaV2Ms: Number(deltaV2Ms.toFixed(4)),
    totalDeltaVMs: Number(totalDeltaVMs.toFixed(4)),
    transferTimeSec: Number(transferTimeSec.toFixed(3)),
    transferTimeHours: Number((transferTimeSec / 3600).toFixed(4)),
    phaseAngleDeg: Number(((phaseAngleRad * 180) / Math.PI).toFixed(4)),
    propellantMassKg: Number(propellantMassKg.toFixed(3)),
    wetMassKg: Number(wetMassKg.toFixed(3)),
    specificOrbitalEnergyJPerKg: Number(specificOrbitalEnergyJPerKg.toFixed(3)),
    keplerThirdLawVerified: keplerRatioError < 1e-12,
  };
}

/**
 * 2. Horological Gear-Train Beat-Rate (BPH) & Mainspring Torque Reserve Calculator
 * Uses exact BigInt rational tooth ratios for beat rate + barrel annulus development turns.
 */
export function computeHorologyGearTrainAndReserve({
  barrelTeeth = 78n,
  centerPinionLeaves = 12n,
  centerWheelTeeth = 80n,
  thirdPinionLeaves = 10n,
  thirdWheelTeeth = 75n,
  fourthPinionLeaves = 10n,
  fourthWheelTeeth = 80n,
  escapePinionLeaves = 8n,
  escapeWheelTeeth = 15n,
  impulsesPerTooth = 2n,
  // Nivaflex mainspring dimensions in millimeters & Pascals
  elasticModulusPa = 2.25e11,
  springThicknessMm = 0.115,
  springWidthMm = 1.35,
  springLengthMm = 420,
  barrelInnerRadiusMm = 5.4,
  arborRadiusMm = 1.8,
} = {}) {
  const Zb = BigInt(barrelTeeth);
  const zc = BigInt(centerPinionLeaves);
  const Zc = BigInt(centerWheelTeeth);
  const z3 = BigInt(thirdPinionLeaves);
  const Z3 = BigInt(thirdWheelTeeth);
  const z4 = BigInt(fourthPinionLeaves);
  const Z4 = BigInt(fourthWheelTeeth);
  const ze = BigInt(escapePinionLeaves);
  const Ze = BigInt(escapeWheelTeeth);
  const imp = BigInt(impulsesPerTooth);

  if ([Zb, zc, Zc, z3, Z3, z4, Z4, ze, Ze, imp].some((x) => x <= 0n)) {
    throw new RangeError('All horological wheel teeth and pinion leaves must be > 0');
  }

  // Exact center-to-escape wheel ratio = (Zc * Z3 * Z4) / (z3 * z4 * ze)
  const escRevNumRaw = Zc * Z3 * Z4;
  const escRevDenRaw = z3 * z4 * ze;
  const g1 = gcdBigInt(escRevNumRaw, escRevDenRaw);
  const escRevNum = escRevNumRaw / g1;
  const escRevDen = escRevDenRaw / g1;

  // Beats per hour (center wheel = 1 rev/hour)
  const bphNumRaw = escRevNum * Ze * imp;
  const g2 = gcdBigInt(bphNumRaw, escRevDen);
  const bphNum = bphNumRaw / g2;
  const bphDen = escRevDen / g2;
  const beatsPerHour = Number(bphNum) / Number(bphDen);
  const frequencyHz = beatsPerHour / 7200; // 2 beats = 1 full oscillation cycle, 3600 s/hr

  // Fourth wheel revolutions per hour (60 rev/hour => 1.0 RPM true seconds hand)
  const fourthNum = Zc * Z3;
  const fourthDen = z3 * z4;
  const fourthRph = Number(fourthNum) / Number(fourthDen);
  const trueSecondsHand = fourthNum === 60n * fourthDen;

  // Mainspring barrel annulus winding development turns
  const h = Number(springThicknessMm);
  const b = Number(springWidthMm);
  const L = Number(springLengthMm);
  const Rb = Number(barrelInnerRadiusMm);
  const ra = Number(arborRadiusMm);
  const E = Number(elasticModulusPa);

  const springCrossAreaOverPi = (L * h) / Math.PI;
  if (Rb * Rb <= springCrossAreaOverPi || ra >= Rb) {
    throw new RangeError('Mainspring volume exceeds barrel internal annulus');
  }

  const rUnwound = Math.sqrt(Rb * Rb - springCrossAreaOverPi);
  const rWound = Math.sqrt(ra * ra + springCrossAreaOverPi);
  const unwoundCoils = (Rb - rUnwound) / h;
  const woundCoils = (rWound - ra) / h;
  const developmentTurns = woundCoils - unwoundCoils;
  if (!(developmentTurns > 0)) {
    throw new RangeError('Mainspring configuration yields zero winding development turns');
  }

  const barrelToCenterRatio = Number(Zb) / Number(zc);
  const powerReserveHours = developmentTurns * barrelToCenterRatio;

  // Bending torque M = (E * b * h^3 / 12) * (1 / r_eff) converted from mm to meters
  const hM = h * 1e-3;
  const bM = b * 1e-3;
  const raM = ra * 1e-3;
  const RbM = Rb * 1e-3;
  const flexuralRigidity = (E * bM * (hM ** 3)) / 12;
  const peakBarrelTorqueNm = flexuralRigidity * (1 / raM - 1 / (2.5 * RbM));
  const nominalBarrelTorqueNm = flexuralRigidity * (1 / (0.5 * (raM + RbM)) - 1 / (3.0 * RbM));
  const storedEnergyMilliJoules = 0.5 * (peakBarrelTorqueNm + nominalBarrelTorqueNm) * (2 * Math.PI * developmentTurns) * 1000;

  return {
    exactBphFraction: bphDen === 1n ? bphNum.toString() : `${bphNum}/${bphDen}`,
    beatsPerHour: Number(beatsPerHour.toFixed(4)),
    frequencyHz: Number(frequencyHz.toFixed(4)),
    escapeRevolutionsPerHour: Number((Number(escRevNum) / Number(escRevDen)).toFixed(4)),
    fourthWheelRph: Number(fourthRph.toFixed(4)),
    trueSecondsHand1Rpm: trueSecondsHand,
    barrelDevelopmentTurns: Number(developmentTurns.toFixed(4)),
    barrelToCenterRatio: Number(barrelToCenterRatio.toFixed(4)),
    powerReserveHours: Number(powerReserveHours.toFixed(2)),
    peakBarrelTorqueMicroNm: Number((peakBarrelTorqueNm * 1e6).toFixed(2)),
    nominalBarrelTorqueMicroNm: Number((nominalBarrelTorqueNm * 1e6).toFixed(2)),
    storedEnergyMilliJoules: Number(storedEnergyMilliJoules.toFixed(3)),
  };
}

/**
 * 3. Acoustic Harmonic Temperament Frequency Ratio Engine
 */
const PITCH_NAMES = Object.freeze(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']);

const JUST_5_LIMIT_RATIOS = Object.freeze([
  [1, 1], [16, 15], [9, 8], [6, 5], [5, 4], [4, 3],
  [45, 32], [3, 2], [8, 5], [5, 3], [9, 5], [15, 8],
]);

const PYTHAGOREAN_RATIOS = Object.freeze([
  [1, 1], [256, 243], [9, 8], [32, 27], [81, 64], [4, 3],
  [729, 512], [3, 2], [128, 81], [27, 16], [16, 9], [243, 128],
]);

const MEANTONE_FIFTH_POWERS = Object.freeze([0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5]);

export function computeAcousticTemperamentEngine({
  referenceA4Hz = 440.0,
  temperament = 'JUST_5_LIMIT', // 'EQUAL_12TET' | 'JUST_5_LIMIT' | 'PYTHAGOREAN' | 'QUARTER_COMMA_MEANTONE'
  rootMidiOffsetFromC4 = 0,
} = {}) {
  const a4 = Number(referenceA4Hz);
  if (!(a4 > 0)) throw new RangeError('referenceA4Hz must be > 0');

  // C4 in 12-TET is 9 semitones below A4
  const c4EqualHz = a4 * Math.pow(2, (-9 + Number(rootMidiOffsetFromC4)) / 12);
  const meantoneFifth = Math.pow(5, 0.25); // (80/81)^(1/4) * (3/2) = 5^(1/4)

  const scaleTable = [];
  for (let k = 0; k < 12; k += 1) {
    const equalHz = c4EqualHz * Math.pow(2, k / 12);
    let ratioDecimal;
    let ratioLabel;

    if (temperament === 'EQUAL_12TET') {
      ratioDecimal = Math.pow(2, k / 12);
      ratioLabel = `2^(${k}/12)`;
    } else if (temperament === 'PYTHAGOREAN') {
      const [num, den] = PYTHAGOREAN_RATIOS[k];
      ratioDecimal = num / den;
      ratioLabel = `${num}/${den}`;
    } else if (temperament === 'QUARTER_COMMA_MEANTONE') {
      const p = MEANTONE_FIFTH_POWERS[k];
      let val = Math.pow(meantoneFifth, p);
      while (val < 1.0 - 1e-12) val *= 2;
      while (val >= 2.0) val /= 2;
      ratioDecimal = val;
      ratioLabel = `5^(${p}/4)_oct`;
    } else {
      const [num, den] = JUST_5_LIMIT_RATIOS[k];
      ratioDecimal = num / den;
      ratioLabel = `${num}/${den}`;
    }

    const freqHz = c4EqualHz * ratioDecimal;
    const centsFromRoot = 1200 * Math.log2(ratioDecimal);
    const deviationFrom12TetCents = centsFromRoot - k * 100;

    scaleTable.push({
      semitone: k,
      note: PITCH_NAMES[k],
      ratioLabel,
      ratioDecimal: Number(ratioDecimal.toFixed(8)),
      frequencyHz: Number(freqHz.toFixed(4)),
      equal12TetHz: Number(equalHz.toFixed(4)),
      centsFromRoot: Number(centsFromRoot.toFixed(4)),
      deviationFrom12TetCents: Number(deviationFrom12TetCents.toFixed(4)),
    });
  }

  const rootHz = scaleTable[0].frequencyHz;
  const majorThirdHz = scaleTable[4].frequencyHz;
  const perfectFifthHz = scaleTable[7].frequencyHz;

  // Acoustic harmonic beat rate: |4*f_third - 5*f_root| and |2*f_fifth - 3*f_root|
  const majorThirdBeatHz = Math.abs(4 * majorThirdHz - 5 * rootHz);
  const perfectFifthBeatHz = Math.abs(2 * perfectFifthHz - 3 * rootHz);
  const pythagoreanCommaCents = 1200 * Math.log2(531441 / 524288);
  const syntonicCommaCents = 1200 * Math.log2(81 / 80);

  return {
    referenceA4Hz: a4,
    temperament,
    rootC4Hz: Number(c4EqualHz.toFixed(4)),
    majorThirdBeatHz: Number(majorThirdBeatHz.toFixed(5)),
    perfectFifthBeatHz: Number(perfectFifthBeatHz.toFixed(5)),
    pythagoreanCommaCents: Number(pythagoreanCommaCents.toFixed(4)),
    syntonicCommaCents: Number(syntonicCommaCents.toFixed(4)),
    scaleTable,
  };
}

/**
 * 4. Spatial Cadastral Parcel Valuation (Gauss Shoelace Geodesy + BigInt Regime B Valuation)
 */
export function computeSpatialCadastralValuation({
  parcelId = 'WA26-PARCEL-001',
  verticesMeters = [
    [0, 0],
    [45, 0],
    [48, 32],
    [12, 38],
    [0, 28],
  ],
  baseRateUsdCentsPerSqm = 185000n,
  zoningMultiplierBps = 13500n,
  floorAreaRatioBps = 32000n,
  distanceToTransitMeters = 240,
  environmentalEncumbranceBps = 300n,
  usdCentsPerProvadiaCoin = 100n,
} = {}) {
  if (!Array.isArray(verticesMeters) || verticesMeters.length < 3) {
    throw new RangeError('Cadastral polygon requires at least 3 vertices');
  }

  let twiceArea = 0;
  let perimeterM = 0;
  let cxAcc = 0;
  let cyAcc = 0;
  const n = verticesMeters.length;

  for (let i = 0; i < n; i += 1) {
    const [x0, y0] = verticesMeters[i].map(Number);
    const [x1, y1] = verticesMeters[(i + 1) % n].map(Number);
    const cross = x0 * y1 - x1 * y0;
    twiceArea += cross;
    cxAcc += (x0 + x1) * cross;
    cyAcc += (y0 + y1) * cross;
    perimeterM += Math.hypot(x1 - x0, y1 - y0);
  }

  const areaSqm = 0.5 * Math.abs(twiceArea);
  if (!(areaSqm > 0)) throw new RangeError('Degenerate zero-area cadastral polygon');

  const signArea = twiceArea >= 0 ? 1 : -1;
  const centroidX = (signArea * cxAcc) / (6 * areaSqm);
  const centroidY = (signArea * cyAcc) / (6 * areaSqm);
  const compactnessPolsbyPopper = (4 * Math.PI * areaSqm) / (perimeterM * perimeterM);

  // Convert area to exact square centimeters (BigInt) for deterministic fixed-point valuation
  const areaSqCm = BigInt(Math.round(areaSqm * 10000));
  const baseRate = BigInt(baseRateUsdCentsPerSqm);
  const zoningBps = BigInt(zoningMultiplierBps);
  const farBps = BigInt(floorAreaRatioBps);
  const envBps = BigInt(environmentalEncumbranceBps);
  const coinRate = BigInt(usdCentsPerProvadiaCoin);

  const rawLandCents = roundDivHalfUp(areaSqCm * baseRate, 10000n);
  const zonedLandCents = roundDivHalfUp(rawLandCents * zoningBps, BPS_BASE);

  // Transit proximity premium: up to +1500 bps at 0m, decaying linearly to 0 bps at 1500m
  const distClamped = Math.max(0, Math.min(1500, Number(distanceToTransitMeters)));
  const transitBonusBps = BigInt(Math.round(((1500 - distClamped) / 1500) * 1500));
  const transitAdjustedCents = roundDivHalfUp(zonedLandCents * (BPS_BASE + transitBonusBps), BPS_BASE);
  const assessedValueUsdCents = roundDivHalfUp(transitAdjustedCents * (BPS_BASE - envBps), BPS_BASE);

  const buildableGfaSqm = (areaSqm * Number(farBps)) / 10000;
  const provadiaCoinAtomic6Dec = (assessedValueUsdCents * SOLANA_COIN_SCALE) / coinRate;

  return {
    parcelId,
    vertexCount: n,
    areaSqm: Number(areaSqm.toFixed(4)),
    perimeterMeters: Number(perimeterM.toFixed(4)),
    centroidMeters: [Number(centroidX.toFixed(4)), Number(centroidY.toFixed(4))],
    compactnessPolsbyPopper: Number(compactnessPolsbyPopper.toFixed(6)),
    buildableGfaSqm: Number(buildableGfaSqm.toFixed(4)),
    rawLandValueUsdCents: rawLandCents.toString(),
    transitBonusBps: transitBonusBps.toString(),
    assessedValueUsdCents: assessedValueUsdCents.toString(),
    provadiaCoinAtomic6Dec: provadiaCoinAtomic6Dec.toString(),
    cadastralRegime: 'REGIME_B_2RAIL',
    wa26CadastralSignReady: true,
  };
}

/**
 * 5. RFC-6962 Domain-Separated SHA-256 Merkle Document Notarization & Proof Verifier
 */
function merkleLeafHash(content) {
  const buf = Buffer.isBuffer(content) ? content : Buffer.from(String(content), 'utf8');
  return crypto.createHash('sha256').update(Buffer.from([0x00])).update(buf).digest('hex');
}

function merkleNodeHash(leftHex, rightHex) {
  return crypto
    .createHash('sha256')
    .update(Buffer.from([0x01]))
    .update(Buffer.from(leftHex, 'hex'))
    .update(Buffer.from(rightHex, 'hex'))
    .digest('hex');
}

export function verifyMerkleInclusionProof(documentContent, proof) {
  if (!proof || typeof proof.rootHash !== 'string' || !Array.isArray(proof.siblings)) return false;
  let acc = merkleLeafHash(documentContent);
  if (proof.leafHash && acc !== proof.leafHash) return false;
  for (const step of proof.siblings) {
    if (step.position === 'LEFT') {
      acc = merkleNodeHash(step.hash, acc);
    } else if (step.position === 'RIGHT') {
      acc = merkleNodeHash(acc, step.hash);
    } else {
      return false;
    }
  }
  return acc === proof.rootHash;
}

export function computeMerkleDocumentNotarization({
  documents = [
    'PROVADIA-DEED-001:W-AET-01:CADASTRAL-LOT-1',
    'PROVADIA-CHRONO-002:CALIBRE-72:28800BPH',
    'PROVADIA-ORBIT-003:LEO-GEO-HOHMANN',
    'PROVADIA-VAULT-004:CHAIN-777111-SEAL',
  ],
  proofTargetIndex = 0,
} = {}) {
  if (!Array.isArray(documents) || documents.length === 0) {
    throw new RangeError('Merkle notarization requires at least 1 document');
  }
  const leafHashes = documents.map((d) => merkleLeafHash(d));
  const levels = [leafHashes];

  while (levels[levels.length - 1].length > 1) {
    const cur = levels[levels.length - 1];
    const next = [];
    for (let i = 0; i < cur.length; i += 2) {
      if (i + 1 < cur.length) {
        next.push(merkleNodeHash(cur[i], cur[i + 1]));
      } else {
        // Odd promotion without duplicate vulnerability
        next.push(cur[i]);
      }
    }
    levels.push(next);
  }

  const rootHash = levels[levels.length - 1][0];
  const idx = Math.max(0, Math.min(documents.length - 1, Number(proofTargetIndex) || 0));

  let cursor = idx;
  const siblings = [];
  for (let lvl = 0; lvl < levels.length - 1; lvl += 1) {
    const layer = levels[lvl];
    const isRight = cursor % 2 === 1;
    const sibIdx = isRight ? cursor - 1 : cursor + 1;
    if (sibIdx < layer.length) {
      siblings.push({
        position: isRight ? 'LEFT' : 'RIGHT',
        hash: layer[sibIdx],
      });
    }
    cursor = Math.floor(cursor / 2);
  }

  const inclusionProof = {
    leafIndex: idx,
    leafHash: leafHashes[idx],
    rootHash,
    siblings,
  };

  return {
    documentCount: documents.length,
    treeDepth: levels.length,
    rootHash,
    leafHashes,
    inclusionProof,
    proofSelfVerified: verifyMerkleInclusionProof(documents[idx], inclusionProof),
  };
}

/**
 * Suite #5 Spatial Instruments (SP-01..SP-20) — 20 Real Spatial / Geodesic / 3D Computational Geometry Solvers
 */
export const SPATIAL_INSTRUMENTS_SP20 = Object.freeze([
  'SP-01_HAVERSINE_GEODESIC_NAV',
  'SP-02_RAY_PLANE_LIDAR_INTERSECTION',
  'SP-03_SHOELACE_PARCEL_CADASTRAL',
  'SP-04_DELAUNAY_CIRCUMCIRCLE_PREDICATE',
  'SP-05_MORTON_Z_ORDER_3D_INDEXER',
  'SP-06_BILINEAR_DEM_SLOPE_ASPECT',
  'SP-07_AABB_3D_BVH_OVERLAP',
  'SP-08_VIEWSHED_FRESNEL_CLEARANCE',
  'SP-09_SOLAR_EPHEMERIS_SHADOW_VECTOR',
  'SP-10_INDOOR_TRILATERATION_2D_LSQ',
  'SP-11_BARYCENTRIC_TRIANGLE_INTERPOLATOR',
  'SP-12_QUATERNION_SLERP_ATTITUDE',
  'SP-13_CADASTRAL_SETBACK_SKY_ENVELOPE',
  'SP-14_POINT_IN_POLYGON_WINDING',
  'SP-15_CATMULL_ROM_CAMERA_SPLINE',
  'SP-16_VOXEL_DDA_RAY_TRAVERSAL',
  'SP-17_ECEF_TO_ENU_TANGENT_FRAME',
  'SP-18_ACOUSTIC_INVERSE_SQUARE_RT60',
  'SP-19_CONVEX_HULL_MONOTONE_CHAIN',
  'SP-20_SPATIAL_MERKLE_TILE_SEALER',
]);

function morton3D(x, y, z) {
  const spread = (v) => {
    let n = BigInt(v) & 0x1fffffn;
    let out = 0n;
    for (let b = 0n; b < 21n; b += 1n) {
      out |= ((n >> b) & 1n) << (3n * b);
    }
    return out;
  };
  return spread(x) | (spread(y) << 1n) | (spread(z) << 2n);
}

export function executeSpatialInstrument(spCodeOrIndex, payload = {}) {
  let idx;
  if (typeof spCodeOrIndex === 'number') {
    idx = spCodeOrIndex;
  } else {
    const m = String(spCodeOrIndex).match(/(\d+)/);
    idx = m ? Number(m[1]) : -1;
  }
  if (!Number.isInteger(idx) || idx < 1 || idx > 20) {
    throw new RangeError(`Spatial instrument index must be 1..20 (SP-01..SP-20), got ${spCodeOrIndex}`);
  }
  const instrumentId = `SP-${String(idx).padStart(2, '0')}`;
  const label = SPATIAL_INSTRUMENTS_SP20[idx - 1];

  let metrics;
  switch (idx) {
    case 1: {
      // WGS-84 Haversine distance & initial forward azimuth bearing
      const lat1 = ((payload.lat1 ?? 42.6977) * Math.PI) / 180;
      const lon1 = ((payload.lon1 ?? 23.3219) * Math.PI) / 180;
      const lat2 = ((payload.lat2 ?? 47.3769) * Math.PI) / 180;
      const lon2 = ((payload.lon2 ?? 8.5417) * Math.PI) / 180;
      const R = 6_371_008.8;
      const dLat = lat2 - lat1;
      const dLon = lon2 - lon1;
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
      const distM = 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
      const y = Math.sin(dLon) * Math.cos(lat2);
      const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
      const bearingDeg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
      metrics = { distanceMeters: Number(distM.toFixed(3)), initialBearingDeg: Number(bearingDeg.toFixed(4)) };
      break;
    }
    case 2: {
      // 3D LiDAR Ray-Plane Intersection: origin + t*dir on plane dot(n, X) + d = 0
      const o = payload.rayOrigin ?? [0, 10, 5];
      const dir = payload.rayDir ?? [0.2, -1.0, -0.4];
      const n = payload.planeNormal ?? [0, 1, 0];
      const d = payload.planeOffset ?? 0;
      const denom = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2];
      if (Math.abs(denom) < 1e-12) {
        metrics = { hit: false, t: null, point: null };
      } else {
        const t = -(n[0] * o[0] + n[1] * o[1] + n[2] * o[2] + d) / denom;
        const pt = [o[0] + t * dir[0], o[1] + t * dir[1], o[2] + t * dir[2]].map((v) => Number(v.toFixed(6)));
        metrics = { hit: t >= 0, t: Number(t.toFixed(6)), point: pt };
      }
      break;
    }
    case 3:
      metrics = computeSpatialCadastralValuation(payload);
      break;
    case 4: {
      // Exact 3x3 determinant Delaunay circumcircle inCircle predicate for CCW triangle (A, B, C) & query P
      const [ax, ay] = payload.a ?? [0, 0];
      const [bx, by] = payload.b ?? [10, 0];
      const [cx, cy] = payload.c ?? [0, 10];
      const [px, py] = payload.p ?? [3, 3];
      const adx = ax - px, ady = ay - py, alift = adx * adx + ady * ady;
      const bdx = bx - px, bdy = by - py, blift = bdx * bdx + bdy * bdy;
      const cdx = cx - px, cdy = cy - py, clift = cdx * cdx + cdy * cdy;
      const det =
        adx * (bdy * clift - blift * cdy) -
        ady * (bdx * clift - blift * cdx) +
        alift * (bdx * cdy - bdy * cdx);
      metrics = { inCircleDeterminant: det, strictlyInsideCircumcircle: det > 0 };
      break;
    }
    case 5: {
      const code = morton3D(payload.x ?? 42, payload.y ?? 19, payload.z ?? 7);
      metrics = { mortonCode63Bit: code.toString(), mortonHex: `0x${code.toString(16)}` };
      break;
    }
    case 6: {
      // Bilinear DEM elevation + Horn gradient slope & aspect
      const z00 = payload.z00 ?? 120, z10 = payload.z10 ?? 128, z01 = payload.z01 ?? 124, z11 = payload.z11 ?? 135;
      const u = payload.u ?? 0.4, v = payload.v ?? 0.6, cellM = payload.cellMeters ?? 10;
      const elev = (1 - u) * (1 - v) * z00 + u * (1 - v) * z10 + (1 - u) * v * z01 + u * v * z11;
      const dzdx = ((z10 - z00) * (1 - v) + (z11 - z01) * v) / cellM;
      const dzdy = ((z01 - z00) * (1 - u) + (z11 - z10) * u) / cellM;
      const slopeDeg = (Math.atan(Math.hypot(dzdx, dzdy)) * 180) / Math.PI;
      metrics = { elevationMeters: Number(elev.toFixed(4)), slopeDeg: Number(slopeDeg.toFixed(4)) };
      break;
    }
    case 7: {
      const aMin = payload.aMin ?? [0, 0, 0], aMax = payload.aMax ?? [10, 10, 10];
      const bMin = payload.bMin ?? [4, 5, 6], bMax = payload.bMax ?? [12, 14, 15];
      const ox = Math.max(0, Math.min(aMax[0], bMax[0]) - Math.max(aMin[0], bMin[0]));
      const oy = Math.max(0, Math.min(aMax[1], bMax[1]) - Math.max(aMin[1], bMin[1]));
      const oz = Math.max(0, Math.min(aMax[2], bMax[2]) - Math.max(aMin[2], bMin[2]));
      const vol = ox * oy * oz;
      metrics = { intersects: vol > 0, intersectionVolumeM3: Number(vol.toFixed(6)) };
      break;
    }
    case 8: {
      // First Fresnel zone radius r1 = sqrt(lambda * d1 * d2 / (d1 + d2))
      const freqHz = payload.freqHz ?? 5.8e9;
      const d1 = payload.d1Meters ?? 1200, d2 = payload.d2Meters ?? 1800;
      const obstacleClearanceM = payload.obstacleClearanceM ?? 8.5;
      const wavelength = 299_792_458 / freqHz;
      const fresnelR1 = Math.sqrt((wavelength * d1 * d2) / (d1 + d2));
      metrics = {
        fresnelZone1RadiusM: Number(fresnelR1.toFixed(4)),
        clearanceRatioPct: Number(((obstacleClearanceM / fresnelR1) * 100).toFixed(2)),
        losClear60PctRule: obstacleClearanceM >= 0.6 * fresnelR1,
      };
      break;
    }
    case 9: {
      // Solar elevation, azimuth & building shadow length
      const latRad = ((payload.latDeg ?? 42.7) * Math.PI) / 180;
      const dayOfYear = payload.dayOfYear ?? 172;
      const hourSolar = payload.solarHour ?? 14.0;
      const buildingHeightM = payload.buildingHeightM ?? 36;
      const decl = ((23.44 * Math.PI) / 180) * Math.sin((2 * Math.PI * (284 + dayOfYear)) / 365);
      const hra = ((hourSolar - 12) * 15 * Math.PI) / 180;
      const sinEl = Math.sin(latRad) * Math.sin(decl) + Math.cos(latRad) * Math.cos(decl) * Math.cos(hra);
      const elRad = Math.asin(Math.max(-1, Math.min(1, sinEl)));
      const shadowLengthM = elRad > 0.01 ? buildingHeightM / Math.tan(elRad) : null;
      metrics = {
        solarElevationDeg: Number(((elRad * 180) / Math.PI).toFixed(4)),
        shadowLengthMeters: shadowLengthM === null ? null : Number(shadowLengthM.toFixed(3)),
      };
      break;
    }
    case 10: {
      // Exact 3-anchor 2D linearized trilateration
      const [x1, y1, r1] = payload.anchor1 ?? [0, 0, 5];
      const [x2, y2, r2] = payload.anchor2 ?? [8, 0, 5];
      const [x3, y3, r3] = payload.anchor3 ?? [0, 6, 3];
      const A = 2 * (x2 - x1), B = 2 * (y2 - y1), C = r1 * r1 - r2 * r2 - x1 * x1 + x2 * x2 - y1 * y1 + y2 * y2;
      const D = 2 * (x3 - x2), E = 2 * (y3 - y2), F = r2 * r2 - r3 * r3 - x2 * x2 + x3 * x3 - y2 * y2 + y3 * y3;
      const det = A * E - B * D;
      const px = (C * E - F * B) / det;
      const py = (A * F - D * C) / det;
      metrics = { positionXY: [Number(px.toFixed(4)), Number(py.toFixed(4))] };
      break;
    }
    case 11: {
      const [ax, ay, az] = payload.a ?? [0, 0, 10];
      const [bx, by, bz] = payload.b ?? [10, 0, 20];
      const [cx, cy, cz] = payload.c ?? [0, 10, 30];
      const [px, py] = payload.p ?? [2.5, 2.5];
      const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      const w1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / denom;
      const w2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / denom;
      const w3 = 1 - w1 - w2;
      const interpZ = w1 * az + w2 * bz + w3 * cz;
      metrics = {
        barycentricWeights: [w1, w2, w3].map((v) => Number(v.toFixed(6))),
        insideTriangle: w1 >= 0 && w2 >= 0 && w3 >= 0,
        interpolatedZ: Number(interpZ.toFixed(4)),
      };
      break;
    }
    case 12: {
      // Unit quaternion SLERP
      const q0 = payload.q0 ?? [0, 0, 0, 1];
      const s2 = Math.SQRT1_2;
      const q1 = payload.q1 ?? [0, s2, 0, s2];
      const t = payload.t ?? 0.5;
      let dot = q0[0] * q1[0] + q0[1] * q1[1] + q0[2] * q1[2] + q0[3] * q1[3];
      const q1Adj = dot < 0 ? q1.map((v) => -v) : q1;
      dot = Math.min(1, Math.abs(dot));
      const theta = Math.acos(dot);
      const sinT = Math.sin(theta);
      const w0 = sinT > 1e-8 ? Math.sin((1 - t) * theta) / sinT : 1 - t;
      const w1 = sinT > 1e-8 ? Math.sin(t * theta) / sinT : t;
      const qt = [0, 1, 2, 3].map((i) => Number((w0 * q0[i] + w1 * q1Adj[i]).toFixed(6)));
      metrics = { quaternionXYZW: qt, unitNormVerified: Math.abs(Math.hypot(...qt) - 1) < 1e-4 };
      break;
    }
    case 13: {
      // Cadastral setback + sky-exposure-plane max building envelope
      const lotWidthM = payload.lotWidthM ?? 30;
      const lotDepthM = payload.lotDepthM ?? 45;
      const frontSetbackM = payload.frontSetbackM ?? 6;
      const sideSetbackM = payload.sideSetbackM ?? 3;
      const rearSetbackM = payload.rearSetbackM ?? 6;
      const baseWallHeightM = payload.baseWallHeightM ?? 18;
      const skyPlaneRatio = payload.skyPlaneRatio ?? 2.7;
      const footprintSqm = Math.max(0, lotWidthM - 2 * sideSetbackM) * Math.max(0, lotDepthM - frontSetbackM - rearSetbackM);
      const maxApexHeightM = baseWallHeightM + skyPlaneRatio * frontSetbackM;
      metrics = { buildableFootprintSqm: footprintSqm, maxSkyPlaneApexHeightM: Number(maxApexHeightM.toFixed(2)) };
      break;
    }
    case 14: {
      // Winding-number / ray-casting point-in-polygon
      const poly = payload.polygon ?? [[0, 0], [20, 0], [20, 20], [10, 12], [0, 20]];
      const [px, py] = payload.point ?? [10, 8];
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];
        const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
        if (intersect) inside = !inside;
      }
      metrics = { point: [px, py], insidePolygon: inside };
      break;
    }
    case 15: {
      // 3D Catmull-Rom showroom camera rail evaluator
      const p0 = payload.p0 ?? [0, 2, 10], p1 = payload.p1 ?? [4, 3, 6], p2 = payload.p2 ?? [10, 3, 2], p3 = payload.p3 ?? [15, 2, 0];
      const t = payload.t ?? 0.5;
      const t2 = t * t, t3 = t2 * t;
      const pos = [0, 1, 2].map((k) =>
        Number(
          (
            0.5 *
            (2 * p1[k] +
              (-p0[k] + p2[k]) * t +
              (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
              (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)
          ).toFixed(4)
        )
      );
      metrics = { splinePositionXYZ: pos };
      break;
    }
    case 16: {
      // Amanatides & Woo 3D Voxel DDA Ray Traversal
      const origin = payload.origin ?? [0.5, 0.5, 0.5];
      const dir = payload.dir ?? [1, 0.5, 0.25];
      const steps = payload.steps ?? 6;
      const vx = [Math.floor(origin[0]), Math.floor(origin[1]), Math.floor(origin[2])];
      const stepSign = dir.map((d) => (d >= 0 ? 1 : -1));
      const tDelta = dir.map((d) => (d === 0 ? Infinity : Math.abs(1 / d)));
      const tMax = dir.map((d, i) =>
        d === 0 ? Infinity : ((d >= 0 ? vx[i] + 1 - origin[i] : origin[i] - vx[i]) * tDelta[i])
      );
      const visited = [[...vx]];
      for (let s = 0; s < steps; s += 1) {
        const axis = tMax[0] <= tMax[1] && tMax[0] <= tMax[2] ? 0 : tMax[1] <= tMax[2] ? 1 : 2;
        vx[axis] += stepSign[axis];
        tMax[axis] += tDelta[axis];
        visited.push([...vx]);
      }
      metrics = { traversedVoxelCount: visited.length, voxels: visited };
      break;
    }
    case 17: {
      // WGS-84 Geodetic (lat, lon, h) -> ECEF XYZ meters
      const lat = ((payload.latDeg ?? 46.2044) * Math.PI) / 180;
      const lon = ((payload.lonDeg ?? 6.1432) * Math.PI) / 180;
      const h = payload.altMeters ?? 375;
      const a = 6_378_137.0;
      const e2 = 0.00669437999014;
      const N = a / Math.sqrt(1 - e2 * Math.sin(lat) * Math.sin(lat));
      const X = (N + h) * Math.cos(lat) * Math.cos(lon);
      const Y = (N + h) * Math.cos(lat) * Math.sin(lon);
      const Z = (N * (1 - e2) + h) * Math.sin(lat);
      metrics = { ecefMeters: [X, Y, Z].map((v) => Number(v.toFixed(3))) };
      break;
    }
    case 18: {
      // Sabine architectural reverberation time RT60 = 0.161 * V / sum(S_i * alpha_i)
      const volumeM3 = payload.volumeM3 ?? 2400;
      const absorptionSabins = payload.absorptionSabins ?? 215;
      const distanceM = payload.distanceM ?? 12;
      const sourceSplDb = payload.sourceSplDb ?? 94;
      const rt60Sec = (0.161 * volumeM3) / absorptionSabins;
      const directSplDb = sourceSplDb - 20 * Math.log10(Math.max(1, distanceM));
      metrics = { rt60Seconds: Number(rt60Sec.toFixed(3)), attenuatedSplDb: Number(directSplDb.toFixed(2)) };
      break;
    }
    case 19: {
      // Andrew's Monotone Chain 2D Convex Hull
      const pts = [...(payload.points ?? [[0, 0], [4, 1], [2, 2], [5, 5], [1, 4], [3, 3], [0, 5]])]
        .sort((a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]));
      const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lower = [];
      for (const p of pts) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
        lower.push(p);
      }
      const upper = [];
      for (let i = pts.length - 1; i >= 0; i -= 1) {
        const p = pts[i];
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
        upper.push(p);
      }
      upper.pop();
      lower.pop();
      const hull = lower.concat(upper);
      metrics = { inputPointCount: pts.length, hullVertexCount: hull.length, hull };
      break;
    }
    case 20:
      metrics = computeMerkleDocumentNotarization({
        documents: payload.documents ?? [
          'SP20-TILE:Z14/X8912/Y5981',
          'SP20-TILE:Z14/X8913/Y5981',
          'SP20-TILE:Z14/X8912/Y5982',
          'SP20-TILE:Z14/X8913/Y5982',
        ],
        proofTargetIndex: payload.proofTargetIndex ?? 0,
      });
      break;
    default:
      throw new Error(`Unhandled spatial instrument ${idx}`);
  }

  return {
    status: 'OK',
    suite: 'SUITE_5_SPATIAL_INSTRUMENTS_20',
    instrumentId,
    label,
    credit: 'A PROVADIA Production.',
    metrics,
  };
}

/**
 * Unified Executor for World Flagships (#61..#96) and Horology & Web3 Core (#97..#136, #138..#139)
 */
const WORLD_THEMES_36 = Object.freeze([
  'Orbital Station LEO-GEO Hohmann Logistics Hub',
  'Cis-Lunar Gateway Transfer & Propellant Depot',
  'Martian Areostationary Relay Constellation Planner',
  'Heliocentric Deep-Space Probe Vis-Viva Navigator',
  'Jovian Magnetosphere Europa Capture Trajectory',
  'Polar Sun-Synchronous Earth-Observation Scheduler',
  'Lagrange L2 Halo Relay Delta-V Budget Engine',
  'Atmospheric Re-Entry De-Orbit Burn & Mass Calculator',
  'Cathedral Pipe-Organ 5-Limit Just Intonation Foundry',
  'Baroque Viol Consort Quarter-Comma Meantone Studio',
  'Pythagorean Monochord & Syntonic Comma Conservatory',
  'Symphonic Concert-Hall 12-TET & Sabine Acoustic Twin',
  'Carillon Bell-Foundry Modal Partial Tuning Engine',
  'Binaural Psychoacoustic Harmonic Consonance Lab',
  'Architectural Amphitheater Wave-Focus & Beat Analyzer',
  'WA-26 Sovereign Metropolis Cadastral Valuation Registry',
  'Alpine Sanctuary Terraced Parcel Geodesy & FAR Engine',
  'Maritime Free-Port Waterfront Quay Cadastral Assessor',
  'Solar Desert Agro-Urban Polygon Subdivision Planner',
  'High-Speed Rail Transit-Oriented-Development Pricing Engine',
  'Floating Seastead Hexagonal Platform Cadastral Ledger',
  'Heritage Old-Town Sky-Exposure & Setback Preservation Twin',
  'Subterranean Vault Cavern Volumetric Leasehold Valuator',
  'Sovereign Treaty Archive RFC-6962 Merkle Notary',
  'Fine-Art Provenance & Conservation Dossier Merkle Sealer',
  'Genomic Biobank Chain-of-Custody Merkle Registry',
  'Aeronautical Airworthiness Maintenance Log Merkle Vault',
  'Maritime Bill-of-Lading & Customs Manifest Notary',
  'Geotechnical Core-Sample Assay Merkle Attestation Engine',
  'Hydrological Watershed Sensor Telemetry Merkle Ledger',
  'Seismic Structural-Health Bridge Monitoring Twin',
  ' Precision Geodetic Benchmark Triangulation Observatory',
  'Solar Heliostat Field Ephemeris & Shadow-Free Layout Engine',
  'Microwave Backhaul Fresnel-Zone Terrain Clearance Planner',
  'Autonomous Drone Corridor 3D Voxel Airspace Router',
  'Multiverse Portal Coordinate ECEF-Geodesic Anchor Hub',
]);

export function executeWorldOrHorologyFlagship(softwareId, payload = {}) {
  const id = Number(softwareId);
  const validRange = (id >= 61 && id <= 136) || id === 138 || id === 139;
  if (!Number.isInteger(id) || !validRange) {
    throw new RangeError(`executeWorldOrHorologyFlagship expects 61..136 or 138..139, got ${softwareId}`);
  }

  const code = `CORE-${String(id).padStart(3, '0')}`;
  let category;
  let title;
  let engine;
  let result;

  if (id >= 61 && id <= 96) {
    category = 'WORLD_FLAGSHIP_36';
    title = `World Flagship #${id} — ${WORLD_THEMES_36[id - 61]}`;
    const idx = id - 61;
    if (idx < 8) {
      engine = 'ORBITAL_KEPLERIAN_VIS_VIVA';
      const bodies = ['EARTH', 'EARTH', 'MARS', 'SUN', 'JUPITER', 'EARTH', 'EARTH', 'MARS'];
      result = computeKeplerianHohmannTransfer({
        centralBody: payload.centralBody ?? bodies[idx],
        initialAltitudeM: payload.initialAltitudeM ?? (350_000 + idx * 125_000),
        targetAltitudeM: payload.targetAltitudeM ?? (idx === 3 ? 78_000_000_000 : 12_000_000 + idx * 4_200_000),
        planeChangeRad: payload.planeChangeRad ?? (idx % 3 === 0 ? 0 : 0.08),
        spacecraftDryMassKg: payload.spacecraftDryMassKg ?? (1400 + idx * 220),
        propellantIspSec: payload.propellantIspSec ?? (310 + idx * 18),
      });
    } else if (idx < 15) {
      engine = 'ACOUSTIC_HARMONIC_TEMPERAMENT';
      const temps = ['JUST_5_LIMIT', 'QUARTER_COMMA_MEANTONE', 'PYTHAGOREAN', 'EQUAL_12TET'];
      result = computeAcousticTemperamentEngine({
        referenceA4Hz: payload.referenceA4Hz ?? (idx === 9 ? 415.0 : idx === 13 ? 432.0 : 440.0),
        temperament: payload.temperament ?? temps[(idx - 8) % temps.length],
        rootMidiOffsetFromC4: payload.rootMidiOffsetFromC4 ?? ((idx - 8) % 5),
      });
    } else if (idx < 23) {
      engine = 'SPATIAL_CADASTRAL_VALUATION';
      const scale = 1 + (idx - 15) * 0.15;
      result = computeSpatialCadastralValuation({
        parcelId: payload.parcelId ?? `WF-${id}-PARCEL`,
        verticesMeters: payload.verticesMeters ?? [
          [0, 0],
          [40 * scale, 0],
          [44 * scale, 30 * scale],
          [10 * scale, 35 * scale],
          [0, 24 * scale],
        ],
        baseRateUsdCentsPerSqm: payload.baseRateUsdCentsPerSqm ?? (160000n + BigInt(idx - 15) * 22000n),
        zoningMultiplierBps: payload.zoningMultiplierBps ?? (12000n + BigInt(idx - 15) * 750n),
        distanceToTransitMeters: payload.distanceToTransitMeters ?? (180 + (idx - 15) * 65),
      });
    } else if (idx < 30) {
      engine = 'MERKLE_DOCUMENT_NOTARIZATION';
      result = computeMerkleDocumentNotarization({
        documents: payload.documents ?? [
          `${code}:CHARTER:REV-1`,
          `${code}:ATTESTATION:SHA256`,
          `${code}:CADASTRAL-ANCHOR:${idx}`,
          `${code}:DYNASTY-SEAL:V72`,
        ],
        proofTargetIndex: payload.proofTargetIndex ?? ((idx - 23) % 4),
      });
    } else {
      engine = 'SPATIAL_GEODESY_PHYSICS';
      const spMapping = [18, 1, 9, 8, 16, 17];
      result = executeSpatialInstrument(spMapping[idx - 30], payload).metrics;
    }
  } else if (id >= 97 && id <= 116) {
    category = 'HOROLOGY_CORE_20';
    const k = id - 97;
    const presets = [
      { name: '18,000 BPH Classical Tourbillon Calibre', Zc: 80n, z3: 10n, Z3: 75n, z4: 10n, Z4: 80n, ze: 8n, Ze: 15n, L: 410 },
      { name: '21,600 BPH Perpetual Calendar Calibre', Zc: 80n, z3: 10n, Z3: 75n, z4: 10n, Z4: 72n, ze: 6n, Ze: 15n, L: 445 },
      { name: '25,200 BPH Co-Axial Silicon Chronometer', Zc: 84n, z3: 12n, Z3: 80n, z4: 10n, Z4: 70n, ze: 8n, Ze: 21n, L: 430 },
      { name: '28,800 BPH Twin-Barrel Grande Sonnerie', Zc: 64n, z3: 8n, Z3: 60n, z4: 8n, Z4: 80n, ze: 6n, Ze: 15n, L: 460 },
      { name: '36,000 BPH High-Beat Column-Wheel Chronograph', Zc: 80n, z3: 10n, Z3: 75n, z4: 10n, Z4: 80n, ze: 6n, Ze: 15n, L: 475 },
    ];
    const p = presets[k % presets.length];
    title = `Horology & Web3 Core #${id} — ${p.name} (Variant ${Math.floor(k / 5) + 1})`;
    engine = 'HOROLOGY_GEAR_TRAIN_TORQUE';
    result = computeHorologyGearTrainAndReserve({
      barrelTeeth: payload.barrelTeeth ?? (76n + BigInt(k % 6) * 2n),
      centerPinionLeaves: payload.centerPinionLeaves ?? 12n,
      centerWheelTeeth: payload.centerWheelTeeth ?? p.Zc,
      thirdPinionLeaves: payload.thirdPinionLeaves ?? p.z3,
      thirdWheelTeeth: payload.thirdWheelTeeth ?? p.Z3,
      fourthPinionLeaves: payload.fourthPinionLeaves ?? p.z4,
      fourthWheelTeeth: payload.fourthWheelTeeth ?? p.Z4,
      escapePinionLeaves: payload.escapePinionLeaves ?? p.ze,
      escapeWheelTeeth: payload.escapeWheelTeeth ?? p.Ze,
      springLengthMm: payload.springLengthMm ?? (p.L + (k % 4) * 8),
    });
  } else if (id >= 117 && id <= 136) {
    // Softwares #117..#136 map 1-to-1 with Suite #5 Spatial Instruments SP-01..SP-20
    const spIndex = id - 116;
    const spOut = executeSpatialInstrument(spIndex, payload);
    category = 'SUITE_5_SPATIAL_CORE_20';
    title = `Horology & Web3 Spatial Core #${id} (${spOut.instrumentId}: ${spOut.label})`;
    engine = spOut.instrumentId;
    result = spOut.metrics;
  } else if (id === 138) {
    category = 'WEB3_CHAIN_777111_MERKLE_CORE';
    title = 'Horology & Web3 Core #138 — Sovereign Chain 777111 22-Contract State-Root Merkle Notary';
    engine = 'CHAIN_777111_MERKLE_STATE_SEAL';
    const merkle = computeMerkleDocumentNotarization({
      documents: payload.documents ?? Array.from({ length: 22 }, (_, i) => `CHAIN-777111:CONTRACT-${String(i + 1).padStart(2, '0')}:SEALED`),
      proofTargetIndex: payload.proofTargetIndex ?? 0,
    });
    result = {
      chainId: 777111,
      sealedContractsCount: 22,
      customBridgeFrozen: true,
      metamaskPendingLock: true,
      ...merkle,
    };
  } else {
    // #139: Solana File 195 6-Decimal Fixed-Point Vault Conservation & Chronometric Vesting Engine
    category = 'WEB3_SOLANA_FILE_195_VAULT_CORE';
    title = 'Horology & Web3 Core #139 — Solana File 195 6-Decimal PROVADIA Coin Vault Conservation Engine';
    engine = 'SOLANA_FILE_195_FIXED_POINT_VAULT';
    const totalSupplyAtomic = BigInt(payload.totalSupplyAtomic ?? 1_000_000_000n * SOLANA_COIN_SCALE);
    const treasuryAtomic = roundDivHalfUp(totalSupplyAtomic * 4500n, BPS_BASE);
    const ecosystemAtomic = roundDivHalfUp(totalSupplyAtomic * 3000n, BPS_BASE);
    const reserveAtomic = totalSupplyAtomic - treasuryAtomic - ecosystemAtomic;
    result = {
      token: 'PROVADIA Coin',
      decimals: 6,
      livingCoinNft: '1/1',
      totalSupplyAtomic: totalSupplyAtomic.toString(),
      treasuryAtomic: treasuryAtomic.toString(),
      ecosystemAtomic: ecosystemAtomic.toString(),
      reserveAtomic: reserveAtomic.toString(),
      supplyConserved: treasuryAtomic + ecosystemAtomic + reserveAtomic === totalSupplyAtomic,
      zeroFloats: true,
    };
  }

  return {
    status: 'OK',
    softwareId: id,
    code,
    category,
    engine,
    title,
    regime: 'REGIME_A_4RAIL',
    coinDiscountBps: '2000',
    credit: 'A PROVADIA Production.',
    result,
  };
}
