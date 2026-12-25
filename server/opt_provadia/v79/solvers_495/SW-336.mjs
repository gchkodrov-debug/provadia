// PROVADIA v80 — Per-SKU Deterministic Domain Solver (input-validated, zero decorative filler)
// SKU: SW-336 | Lane: LANE_19_MARITIME_HYDROSTATICS | Algorithm: NAVAL_SUBMERSIBLE_10PILLAR_OCEANIC_336
// Title: #336 (SUITE-OCEANIC-TRILLION-100) — Civilian Naval Architecture, Scientific Submersible, Yacht, Boat & Ship Engineering OS
// Scope: 100% peaceful civilian / commercial / educational / scientific marine engineering (0 weapons systems).
// 10 pillars, every number computed from the caller's validated input payload:
//   P1 parametric hull offsets (stations / waterlines / buttocks) + Cb/Cp/Cwp/Cm + binary glTF 2.0 (.glb) hull export
//   P2 Simpson's-rule hydrostatics (volume, displacement salt/fresh, LCB, KB, LCF, TPC, MCT1cm, hydrostatic table)
//   P3 BM = I_T/V, GM, numeric GZ curve 0-90 deg (heeled-section polygon clipping, constant displacement, fixed trim),
//      areas 0-30/0-40/30-40, angle of vanishing stability, IMO 2008 IS Code 2.2 general criteria, lost-buoyancy flooding
//   P4 submersible pressure hull: Lame thick-wall sphere & cylinder stresses, von Mises SF, Zoelly sphere buckling,
//      Windenburg-Trilling cylinder buckling, viewport stress field (Kirsch equibiaxial), syntactic-foam/ballast trim,
//      depth compressibility, drop-weight ascent rate (Ti-6Al-4V / HY-100 / acrylic, down to 11,000 m)
//   P5 ITTC-1957 friction line + Holtrop-Mennen (1984) wave resistance, form factor, correlation allowance, EHP sweep
//   P6 Wageningen B-series KT/KQ polynomials (Oosterveld & van Oossanen 1975), optimum P/D, Burrill & Keller cavitation
//   P7 JONSWAP / Pierson-Moskowitz spectrum, heave/pitch/roll natural periods, single-DOF RAOs, comfort check, catenary
//   P8 still-water (load-curve integration) + IACS UR S11 wave bending, section modulus, shear, Euler/Johnson buckling
//   P9 battery / fuel-cell hybrid endurance & range, Flettner rotor thrust, IMO CII attained vs required + A-E rating
//   P10 weight-CG BOM (Watson-Gilfillan steel, outfit, machinery; or caller BOM items) -> KG / LCG / trim
// Malformed/missing inputs are rejected with INPUT_VALIDATION_FAILED; the solver never throws to callers.
// A PROVADIA Production.

import crypto from 'node:crypto';
import { performance } from 'node:perf_hooks';

export const SKU_META = Object.freeze({
  skuId: 'SW-336',
  safeSku: 'SW-336',
  catalogIndex: 496,
  title: '#336 (SUITE-OCEANIC-TRILLION-100) — Civilian Naval Architecture, Scientific Submersible, Yacht, Boat & Ship Engineering 100-in-1 OS',
  lane: 'LANE_19_MARITIME_HYDROSTATICS',
  category: 'SECTOR_MEGA_SUITE',
  track: 'NON_WEB3',
  priceUsd: 0,
  citizenAccessPriceUsd: 0,
  domainAlgorithm: 'NAVAL_SUBMERSIBLE_10PILLAR_OCEANIC_336',
  strata4: [
    'PARAMETRIC HULL OFFSETS & .GLB',
    'SIMPSON HYDROSTATICS & GZ STABILITY',
    'PRESSURE HULL, RESISTANCE & PROPELLER',
    'SEAKEEPING, GIRDER, CII & WEIGHT-CG'
  ],
  pillars: [
    'P1_HULL_OFFSETS_GLB', 'P2_HYDROSTATICS', 'P3_INTACT_FLOODED_STABILITY', 'P4_PRESSURE_HULL_BALLAST',
    'P5_ITTC57_HOLTROP_RESISTANCE', 'P6_WAGENINGEN_B_PROPELLER', 'P7_SEAKEEPING_MOORING', 'P8_HULL_GIRDER',
    'P9_HYBRID_ROTOR_CII', 'P10_WEIGHT_CG_BOM'
  ],
  modes: ['full', 'hull', 'hydrostatics', 'stability', 'pressureHull', 'resistance', 'propeller', 'seakeeping', 'structure', 'decarbonization', 'weights'],
  scope: 'Peaceful civilian, commercial, educational, yacht/boat, clean-shipping, offshore-energy and scientific deep-ocean research engineering only (0 weapons systems).',
  schemaVersion: 'v80',
  inputSchema: [
    { k: 'lengthM', label: 'Waterline Length LWL (m)', def: 60 },
    { k: 'beamM', label: 'Waterline Beam B (m)', def: 11 }
  ],
  inputConstraints: [
    { k: 'lengthM', type: 'number', min: 8, max: 400, unit: 'm waterline length', integer: false },
    { k: 'beamM', type: 'number', min: 2, max: 70, unit: 'm waterline beam', integer: false }
  ],
  optionalInputs: [
    { k: 'mode', label: 'Pillar mode (full|hull|hydrostatics|stability|pressureHull|resistance|propeller|seakeeping|structure|decarbonization|weights)', def: 'full', type: 'text', enum: ['full', 'hull', 'hydrostatics', 'stability', 'pressureHull', 'resistance', 'propeller', 'seakeeping', 'structure', 'decarbonization', 'weights'] },
    { k: 'includeGlb', label: 'Return binary .glb hull as base64 (1 = yes)', def: 0, min: 0, max: 1, unit: 'flag', integer: true },
    { k: 'draftToBeam', label: 'Draft / beam ratio T/B', def: 0.3, min: 0.12, max: 0.8, unit: '-', integer: false },
    { k: 'depthToDraft', label: 'Depth / draft ratio D/T', def: 1.75, min: 1.15, max: 3.5, unit: '-', integer: false },
    { k: 'blockCoeff', label: 'Target block coefficient Cb', def: 0.48, min: 0.35, max: 0.86, unit: '-', integer: false },
    { k: 'midshipCoeff', label: 'Midship section coefficient Cm', def: 0.82, min: 0.6, max: 0.995, unit: '-', integer: false },
    { k: 'aftFullness', label: 'Aft/forward waterline exponent ratio (>1 = fuller stern)', def: 1.1, min: 0.7, max: 1.6, unit: '-', integer: false },
    { k: 'designFroude', label: 'Design Froude number Fn (used when speedKn = 0)', def: 0.3, min: 0.08, max: 0.45, unit: '-', integer: false },
    { k: 'speedKn', label: 'Design speed (0 = derive from Fn)', def: 0, min: 0, max: 45, unit: 'kn', integer: false },
    { k: 'kgM', label: 'KG override (0 = use weight-CG BOM)', def: 0, min: 0, max: 60, unit: 'm', integer: false },
    { k: 'freeSurfaceMomentTm', label: 'Tank free-surface moment', def: 0, min: 0, max: 500000, unit: 't·m', integer: false },
    { k: 'floodLengthFrac', label: 'Flooded midship compartment length / L', def: 0.12, min: 0.03, max: 0.3, unit: '-', integer: false },
    { k: 'propellerCount', label: 'Number of propellers', def: 2, min: 1, max: 4, unit: 'count', integer: true },
    { k: 'propDiameterToDraft', label: 'Propeller diameter / draft', def: 0.65, min: 0.35, max: 0.9, unit: '-', integer: false },
    { k: 'bladeCount', label: 'Blade count Z (B-series valid 2-7)', def: 5, min: 2, max: 7, unit: 'blades', integer: true },
    { k: 'bladeAreaRatio', label: 'Expanded blade area ratio AE/A0 (valid 0.30-1.05)', def: 0.75, min: 0.3, max: 1.05, unit: '-', integer: false },
    { k: 'subDepthM', label: 'Submersible operating depth', def: 11000, min: 10, max: 11000, unit: 'm', integer: false },
    { k: 'subMaterial', label: 'Pressure-sphere material (Ti-6Al-4V|HY-100|Acrylic)', def: 'Ti-6Al-4V', type: 'text', enum: ['Ti-6Al-4V', 'HY-100', 'Acrylic'] },
    { k: 'sphereInnerRadiusM', label: 'Personnel sphere inner radius', def: 1.05, min: 0.25, max: 3.5, unit: 'm', integer: false },
    { k: 'sphereWallMm', label: 'Personnel sphere wall thickness', def: 120, min: 4, max: 400, unit: 'mm', integer: false },
    { k: 'viewportRadiusM', label: 'Unreinforced viewport opening radius', def: 0.1, min: 0.02, max: 0.6, unit: 'm', integer: false },
    { k: 'cylInnerRadiusM', label: 'Battery/ballast cylinder inner radius', def: 0.45, min: 0.1, max: 3, unit: 'm', integer: false },
    { k: 'cylWallMm', label: 'Cylinder wall thickness', def: 90, min: 3, max: 300, unit: 'mm', integer: false },
    { k: 'cylLengthM', label: 'Cylinder length (between hemispherical caps)', def: 2.4, min: 0, max: 30, unit: 'm', integer: false },
    { k: 'frameSpacingM', label: 'Cylinder ring-frame spacing', def: 0.5, min: 0.1, max: 6, unit: 'm', integer: false },
    { k: 'subPayloadKg', label: 'Crew + science payload', def: 450, min: 0, max: 20000, unit: 'kg', integer: false },
    { k: 'dropWeightKg', label: 'Emergency steel drop weight', def: 260, min: 5, max: 20000, unit: 'kg', integer: false },
    { k: 'vbtLiters', label: 'Variable ballast tank volume', def: 300, min: 0, max: 50000, unit: 'L', integer: false },
    { k: 'significantWaveHeightM', label: 'Significant wave height Hs', def: 2.5, min: 0.1, max: 16, unit: 'm', integer: false },
    { k: 'peakPeriodS', label: 'Spectral peak period Tp', def: 8, min: 2.5, max: 22, unit: 's', integer: false },
    { k: 'jonswapGamma', label: 'JONSWAP peak enhancement (1 = Pierson-Moskowitz)', def: 3.3, min: 1, max: 7, unit: '-', integer: false },
    { k: 'mooringDepthM', label: 'Water depth at mooring (fairlead to seabed)', def: 60, min: 5, max: 3000, unit: 'm', integer: false },
    { k: 'mooringLineWeightNPerM', label: 'Submerged mooring line weight', def: 700, min: 5, max: 20000, unit: 'N/m', integer: false },
    { k: 'mooringHorizontalForceKN', label: 'Mean horizontal environmental load per line', def: 90, min: 0.5, max: 20000, unit: 'kN', integer: false },
    { k: 'mooringMblKN', label: 'Mooring line minimum breaking load', def: 2500, min: 10, max: 60000, unit: 'kN', integer: false },
    { k: 'deckThickMm', label: 'Strength-deck plate thickness', def: 10, min: 3, max: 60, unit: 'mm', integer: false },
    { k: 'bottomThickMm', label: 'Bottom plate thickness', def: 12, min: 3, max: 60, unit: 'mm', integer: false },
    { k: 'sideThickMm', label: 'Side shell plate thickness', def: 9, min: 3, max: 60, unit: 'mm', integer: false },
    { k: 'stiffenerSpacingMm', label: 'Longitudinal stiffener spacing', def: 550, min: 200, max: 1200, unit: 'mm', integer: false },
    { k: 'yieldMPa', label: 'Hull steel yield strength', def: 315, min: 235, max: 460, unit: 'MPa', integer: false },
    { k: 'batteryKWh', label: 'Battery pack nameplate energy', def: 2400, min: 0, max: 300000, unit: 'kWh', integer: false },
    { k: 'fuelCellKW', label: 'PEM fuel-cell net power', def: 300, min: 0, max: 50000, unit: 'kW', integer: false },
    { k: 'hydrogenKg', label: 'Stored hydrogen', def: 400, min: 0, max: 200000, unit: 'kg', integer: false },
    { k: 'hotelKW', label: 'Hotel / service electrical load', def: 120, min: 0, max: 60000, unit: 'kW', integer: false },
    { k: 'rotorCount', label: 'Flettner rotor sails', def: 1, min: 0, max: 8, unit: 'count', integer: true },
    { k: 'rotorDiameterM', label: 'Rotor diameter', def: 2.5, min: 0.5, max: 8, unit: 'm', integer: false },
    { k: 'rotorHeightM', label: 'Rotor height', def: 14, min: 2, max: 40, unit: 'm', integer: false },
    { k: 'trueWindMps', label: 'True wind speed', def: 9, min: 0, max: 30, unit: 'm/s', integer: false },
    { k: 'trueWindAngleDeg', label: 'True wind angle off the bow', def: 100, min: 0, max: 180, unit: 'deg', integer: false },
    { k: 'fuel', label: 'Main fuel (MGO|HFO|LNG|METHANOL)', def: 'MGO', type: 'text', enum: ['MGO', 'HFO', 'LNG', 'METHANOL'] },
    { k: 'shipType', label: 'IMO CII ship type (bulk_carrier|tanker|container|general_cargo|ro_pax|cruise_passenger)', def: 'cruise_passenger', type: 'text', enum: ['bulk_carrier', 'tanker', 'container', 'general_cargo', 'ro_pax', 'cruise_passenger'] },
    { k: 'ciiYear', label: 'CII reporting year (Z factor 2023-2026)', def: 2026, min: 2023, max: 2026, unit: 'year', integer: true },
    { k: 'annualSeaDays', label: 'Days at sea per year', def: 160, min: 1, max: 360, unit: 'days', integer: false },
    { k: 'bomItems', label: 'Optional full weight list [{name, massT, lcgM (+fwd of midship), vcgM (above keel)}]', def: [], type: 'array' }
  ],
  outputUnits: {
    'pillar1_hullForm.lengthM': 'm', 'pillar1_hullForm.beamM': 'm', 'pillar1_hullForm.draftM': 'm', 'pillar1_hullForm.depthM': 'm',
    'pillar1_hullForm.halfBreadthOffsetsM': 'm (rows = stations AP->FP, cols = waterlines keel->deck)', 'pillar1_hullForm.glb.byteLength': 'bytes',
    'pillar2_hydrostatics.volumeM3': 'm3', 'pillar2_hydrostatics.displacementSaltT': 't', 'pillar2_hydrostatics.displacementFreshT': 't',
    'pillar2_hydrostatics.lcbFromMidshipM': 'm (+ forward)', 'pillar2_hydrostatics.kbM': 'm', 'pillar2_hydrostatics.tpcTPerCm': 't/cm',
    'pillar2_hydrostatics.mct1cmTmPerCm': 't·m/cm', 'pillar3_stability.gmFluidM': 'm', 'pillar3_stability.gzCurve[].gzM': 'm',
    'pillar3_stability.area0to30MRad': 'm·rad', 'pillar3_stability.angleOfVanishingStabilityDeg': 'deg',
    'pillar4_pressureHull.pressureMPa': 'MPa', 'pillar4_pressureHull.sphere.vonMisesMPa': 'MPa', 'pillar4_pressureHull.sphere.bucklingDesignMPa': 'MPa',
    'pillar4_pressureHull.ascent.terminalVelocityMps': 'm/s', 'pillar5_resistance.design.totalResistanceKN': 'kN', 'pillar5_resistance.design.effectivePowerKW': 'kW',
    'pillar6_propeller.optimum.eta0': '-', 'pillar6_propeller.optimum.rpm': 'rev/min', 'pillar6_propeller.design.brakePowerKW': 'kW',
    'pillar7_seakeeping.heaveNaturalPeriodS': 's', 'pillar7_seakeeping.rmsVerticalAccelG': 'g', 'pillar7_seakeeping.mooring.topTensionKN': 'kN',
    'pillar8_hullGirder.stillWaterHogKNm': 'kN·m', 'pillar8_hullGirder.waveHogKNm': 'kN·m', 'pillar8_hullGirder.sectionModulusDeckM3': 'm3',
    'pillar9_decarbonization.battery.rangeNm': 'nmi', 'pillar9_decarbonization.rotor.netSavingKW': 'kW', 'pillar9_decarbonization.cii.attainedGPerCapNm': 'g CO2/(cap·nmi)',
    'pillar10_weightsCg.lightshipT': 't', 'pillar10_weightsCg.kgM': 'm', 'pillar10_weightsCg.lcgFromMidshipM': 'm (+ forward)'
  },
  exampleInputs: [
    { lengthM: 60, beamM: 11, draftToBeam: 0.3, depthToDraft: 1.75, blockCoeff: 0.48, midshipCoeff: 0.82, designFroude: 0.3, propellerCount: 2, subDepthM: 11000, subMaterial: 'Ti-6Al-4V', sphereWallMm: 120, shipType: 'cruise_passenger', significantWaveHeightM: 2.5, peakPeriodS: 8 },
    { lengthM: 120, beamM: 20, draftToBeam: 0.36, depthToDraft: 1.5, blockCoeff: 0.7, midshipCoeff: 0.975, aftFullness: 0.9, designFroude: 0.2, propellerCount: 1, propDiameterToDraft: 0.7, bladeCount: 4, bladeAreaRatio: 0.55, subDepthM: 900, subMaterial: 'HY-100', sphereInnerRadiusM: 1, sphereWallMm: 40, cylWallMm: 30, deckThickMm: 16, bottomThickMm: 17, sideThickMm: 14, stiffenerSpacingMm: 750, batteryKWh: 6000, fuelCellKW: 0, hydrogenKg: 0, rotorCount: 2, rotorDiameterM: 5, rotorHeightM: 30, fuel: 'HFO', shipType: 'general_cargo', annualSeaDays: 250, significantWaveHeightM: 3.5, peakPeriodS: 10, jonswapGamma: 2, mooringDepthM: 120, mooringLineWeightNPerM: 1500, mooringHorizontalForceKN: 400, mooringMblKN: 6000 },
    { lengthM: 85, beamM: 17, draftToBeam: 0.33, depthToDraft: 1.65, blockCoeff: 0.58, midshipCoeff: 0.93, aftFullness: 1.25, designFroude: 0.24, propellerCount: 2, propDiameterToDraft: 0.6, bladeCount: 4, bladeAreaRatio: 0.85, subDepthM: 300, subMaterial: 'Acrylic', sphereInnerRadiusM: 0.8, sphereWallMm: 110, viewportRadiusM: 0.05, cylInnerRadiusM: 0.35, cylWallMm: 12, cylLengthM: 1.6, deckThickMm: 12, bottomThickMm: 14, sideThickMm: 11, stiffenerSpacingMm: 600, batteryKWh: 4200, fuelCellKW: 800, hydrogenKg: 1500, rotorCount: 0, fuel: 'METHANOL', shipType: 'ro_pax', annualSeaDays: 210, significantWaveHeightM: 1.8, peakPeriodS: 6.5, jonswapGamma: 1, mooringDepthM: 35, mooringLineWeightNPerM: 450, mooringHorizontalForceKN: 60, mooringMblKN: 1800 }
  ],
  exampleInputsSource: 'override(author: 60 m twin-screw expedition superyacht + Ti 11,000 m sphere / 120 m short-sea general cargo + HY-100 900 m hull / 85 m zero-emission research ro-pax + acrylic 300 m sphere)'
});

// ---------------------------------------------------------------- input validation (never throws)
const REQUIRED_INPUTS = SKU_META.inputConstraints.map((c, i) => ({ ...c, label: SKU_META.inputSchema[i].label, def: SKU_META.inputSchema[i].def }));
const OPTIONAL_INPUTS = SKU_META.optionalInputs;

function validateBomItems(raw, errors) {
  if (!Array.isArray(raw)) { errors.push({ field: 'bomItems', reason: 'must be an array of {name, massT, lcgM, vcgM}' }); return []; }
  if (raw.length > 200) { errors.push({ field: 'bomItems', reason: 'at most 200 items' }); return []; }
  const out = [];
  raw.forEach((it, i) => {
    if (!it || typeof it !== 'object' || Array.isArray(it)) { errors.push({ field: `bomItems[${i}]`, reason: 'item must be an object' }); return; }
    const name = String(it.name ?? `item_${i + 1}`).slice(0, 64);
    const num = (k, lo, hi) => {
      const v = typeof it[k] === 'string' && it[k].trim() !== '' ? Number(it[k]) : it[k];
      if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) { errors.push({ field: `bomItems[${i}].${k}`, reason: `must be a finite number in [${lo}, ${hi}]` }); return NaN; }
      return v;
    };
    const massT = num('massT', 1e-6, 1e7), lcgM = num('lcgM', -1000, 1000), vcgM = num('vcgM', -10, 300);
    out.push({ name, massT, lcgM, vcgM });
  });
  return out;
}

function validateInputs(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: [{ field: '*', reason: 'input payload must be a JSON object' }], values: {}, defaultsApplied: [] };
  }
  const errors = [], values = {}, defaultsApplied = [];
  const readOne = (spec, required) => {
    let raw = input[spec.k];
    if (raw === undefined || raw === null || raw === '') {
      if (!required) { values[spec.k] = Array.isArray(spec.def) ? [] : spec.def; return; }
      if (input.useSchemaDefaults === true) { values[spec.k] = spec.def; defaultsApplied.push(spec.k); return; }
      errors.push({ field: spec.k, reason: 'missing required input', expected: ('number in [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim() });
      return;
    }
    if (spec.type === 'array') { values[spec.k] = validateBomItems(raw, errors); return; }
    if (spec.type === 'text') {
      if (typeof raw !== 'string' || raw.length > 64) { errors.push({ field: spec.k, reason: 'must be a short string' }); return; }
      const hit = spec.enum.find((e) => e.toLowerCase() === raw.trim().toLowerCase());
      if (!hit) { errors.push({ field: spec.k, reason: 'must be one of ' + spec.enum.join('|'), received: raw.slice(0, 48) }); return; }
      values[spec.k] = hit;
      return;
    }
    if (typeof raw === 'string' && raw.trim() !== '' && Number.isFinite(Number(raw))) raw = Number(raw);
    if (typeof raw !== 'number' || !Number.isFinite(raw)) { errors.push({ field: spec.k, reason: 'must be a finite number', received: String(raw).slice(0, 48) }); return; }
    const x = spec.integer ? Math.round(raw) : raw;
    if (x < spec.min || x > spec.max) { errors.push({ field: spec.k, reason: ('out of physical/domain range [' + spec.min + ', ' + spec.max + '] ' + spec.unit).trim(), received: raw }); return; }
    values[spec.k] = x;
  };
  for (const spec of REQUIRED_INPUTS) readOne(spec, true);
  for (const spec of OPTIONAL_INPUTS) readOne(spec, false);
  if (!errors.length) { const msg = crossFieldCheck(values); if (msg) errors.push({ field: '*', reason: msg }); }
  return { ok: errors.length === 0, errors, values, defaultsApplied };
}

function crossFieldCheck(v) {
  const lb = v.lengthM / v.beamM;
  if (lb < 2.2 || lb > 12) return 'L/B = ' + lb.toFixed(2) + ' outside the 2.2-12 envelope of this monohull model';
  if (v.blockCoeff > v.midshipCoeff - 0.04) return 'blockCoeff must be at least 0.04 below midshipCoeff (Cp = Cb/Cm < 1)';
  if (v.blockCoeff / v.midshipCoeff < 0.45) return 'prismatic coefficient Cb/Cm below 0.45 is outside the parametric hull family';
  const T = v.beamM * v.draftToBeam;
  if (T < 0.5) return 'draft below 0.5 m';
  if (v.cylLengthM > 0 && v.cylInnerRadiusM >= v.sphereInnerRadiusM * 2.5) return 'cylinder radius exceeds 2.5x the personnel sphere radius';
  if (v.viewportRadiusM > 0.45 * (v.sphereInnerRadiusM + v.sphereWallMm / 2000)) return 'viewport radius too large for the small-opening (Kirsch) approximation';
  return null;
}

function allFinite(o) {
  if (typeof o === 'number') return Number.isFinite(o);
  if (Array.isArray(o)) return o.every(allFinite);
  if (o && typeof o === 'object') return Object.values(o).every(allFinite);
  return true;
}
const r = (x, d = 4) => +Number(x).toFixed(d);
const sig = (x, n = 6) => +Number(x).toPrecision(n);

// ---------------------------------------------------------------- constants & numerical helpers
const G = 9.80665, RHO_SW = 1025, RHO_FW = 1000, NU_SW = 1.1883e-6, RHO_AIR = 1.225, P_ATM = 101325, P_VAP = 1704;
const K_SEAWATER_PA = 2.34e9; // bulk modulus of seawater (~0 to 20 C), used for depth density
const DEG = Math.PI / 180;
const MATERIALS = {
  'Ti-6Al-4V': { E: 113.8e9, nu: 0.342, yieldPa: 880e6, rho: 4430, note: 'Grade 5 titanium, annealed' },
  'HY-100': { E: 207e9, nu: 0.30, yieldPa: 690e6, rho: 7850, note: 'HY-100 quenched & tempered steel' },
  'Acrylic': { E: 3.1e9, nu: 0.37, yieldPa: 103e6, rho: 1190, note: 'cast PMMA, short-term compressive yield' }
};
const FUELS = { MGO: { cf: 3.206, sfoc: 190 }, HFO: { cf: 3.114, sfoc: 180 }, LNG: { cf: 2.750, sfoc: 160 }, METHANOL: { cf: 1.375, sfoc: 400 } };
// IMO CII reference lines (MEPC.353(78)) and rating boundary vectors exp(d1..d4) (MEPC.354(78)), encoded for the 6 types offered.
const CII_REF = {
  bulk_carrier: { a: 4745, c: 0.622, cap: 'DWT', capMax: 279000, dd: [0.86, 0.94, 1.06, 1.18] },
  tanker: { a: 5247, c: 0.610, cap: 'DWT', capMax: Infinity, dd: [0.82, 0.93, 1.08, 1.28] },
  container: { a: 1984, c: 0.489, cap: 'DWT', capMax: Infinity, dd: [0.83, 0.94, 1.07, 1.19] },
  general_cargo: { a: 31948, c: 0.792, aSmall: 588, cSmall: 0.3885, split: 20000, cap: 'DWT', capMax: Infinity, dd: [0.83, 0.94, 1.06, 1.19] },
  ro_pax: { a: 2023, c: 0.460, cap: 'GT', capMax: Infinity, dd: [0.72, 0.90, 1.12, 1.41] },
  cruise_passenger: { a: 930, c: 0.383, cap: 'GT', capMax: Infinity, dd: [0.87, 0.95, 1.06, 1.16] }
};
const CII_Z = { 2023: 5, 2024: 7, 2025: 9, 2026: 11 };

// Wageningen B-series open-water polynomials, Oosterveld & van Oossanen (1975), Rn = 2e6: [C, s(J), t(P/D), u(AE/A0), v(Z)]
const BSERIES_KT = [
  [0.00880496, 0, 0, 0, 0], [-0.204554, 1, 0, 0, 0], [0.166351, 0, 1, 0, 0], [0.158114, 0, 2, 0, 0], [-0.147581, 2, 0, 1, 0],
  [-0.481497, 1, 1, 1, 0], [0.415437, 0, 2, 1, 0], [0.0144043, 0, 0, 0, 1], [-0.0530054, 2, 0, 0, 1], [0.0143481, 0, 1, 0, 1],
  [0.0606826, 1, 1, 0, 1], [-0.0125894, 0, 0, 1, 1], [0.0109689, 1, 0, 1, 1], [-0.133698, 0, 3, 0, 0], [0.00638407, 0, 6, 0, 0],
  [-0.00132718, 2, 6, 0, 0], [0.168496, 3, 0, 1, 0], [-0.0507214, 0, 0, 2, 0], [0.0854559, 2, 0, 2, 0], [-0.0504475, 3, 0, 2, 0],
  [0.010465, 1, 6, 2, 0], [-0.00648272, 2, 6, 2, 0], [-0.00841728, 0, 3, 0, 1], [0.0168424, 1, 3, 0, 1], [-0.00102296, 3, 3, 0, 1],
  [-0.0317791, 0, 3, 1, 1], [0.018604, 1, 0, 2, 1], [-0.00410798, 0, 2, 2, 1], [-0.000606848, 0, 0, 0, 2], [-0.0049819, 1, 0, 0, 2],
  [0.0025983, 2, 0, 0, 2], [-0.000560528, 3, 0, 0, 2], [-0.00163652, 1, 2, 0, 2], [-0.000328787, 1, 6, 0, 2], [0.000116502, 2, 6, 0, 2],
  [0.000690904, 0, 0, 1, 2], [0.00421749, 0, 3, 1, 2], [0.0000565229, 3, 6, 1, 2], [-0.00146564, 0, 3, 2, 2]
];
const BSERIES_KQ = [
  [0.00379368, 0, 0, 0, 0], [0.00886523, 2, 0, 0, 0], [-0.032241, 1, 1, 0, 0], [0.00344778, 0, 2, 0, 0], [-0.0408811, 0, 1, 1, 0],
  [-0.108009, 1, 1, 1, 0], [-0.0885381, 2, 1, 1, 0], [0.188561, 0, 2, 1, 0], [-0.00370871, 1, 0, 0, 1], [0.00513696, 0, 1, 0, 1],
  [0.0209449, 1, 1, 0, 1], [0.00474319, 2, 1, 0, 1], [-0.00723408, 2, 0, 1, 1], [0.00438388, 1, 1, 1, 1], [-0.0269403, 0, 2, 1, 1],
  [0.0558082, 3, 0, 1, 0], [0.0161886, 0, 3, 1, 0], [0.00318086, 1, 3, 1, 0], [0.015896, 0, 0, 2, 0], [0.0471729, 1, 0, 2, 0],
  [0.0196283, 3, 0, 2, 0], [-0.0502782, 0, 1, 2, 0], [-0.030055, 3, 1, 2, 0], [0.0417122, 2, 2, 2, 0], [-0.0397722, 0, 3, 2, 0],
  [-0.00350024, 0, 6, 2, 0], [-0.0106854, 3, 0, 0, 1], [0.00110903, 3, 3, 0, 1], [-0.000313912, 0, 6, 0, 1], [0.0035985, 3, 0, 1, 1],
  [-0.00142121, 0, 6, 1, 1], [-0.00383637, 1, 0, 2, 1], [0.0126803, 0, 2, 2, 1], [-0.00318278, 2, 3, 2, 1], [0.00334268, 0, 6, 2, 1],
  [-0.00183491, 1, 1, 0, 2], [0.000112451, 3, 2, 0, 2], [-0.0000297228, 3, 6, 0, 2], [0.000269551, 1, 0, 1, 2], [0.00083265, 2, 0, 1, 2],
  [0.00155334, 0, 2, 1, 2], [0.000302683, 0, 6, 1, 2], [-0.0001843, 0, 0, 2, 2], [-0.000425399, 0, 3, 2, 2], [0.0000869243, 3, 3, 2, 2],
  [-0.0004659, 0, 6, 2, 2], [0.0000554194, 1, 6, 2, 2]
];
function bPoly(tab, J, PD, AE, Z) {
  let s = 0;
  for (const [c, a, b, u, w] of tab) s += c * J ** a * PD ** b * AE ** u * Z ** w;
  return s;
}

function simpson(ys, h) {
  const n = ys.length - 1;
  let s = ys[0] + ys[n];
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * ys[i];
  return (s * h) / 3;
}
function linspace(a, b, n) { const out = new Array(n); for (let i = 0; i < n; i++) out[i] = a + ((b - a) * i) / (n - 1); return out; }
function illinois(f, lo, hi, tolF, maxIt = 60) {
  // Illinois false-position root finder on a sign-changing bracket (falls back to the best bracket point).
  let flo = f(lo), fhi = f(hi), side = 0, x = lo, fx = flo;
  for (let i = 0; i < maxIt; i++) {
    x = (lo * fhi - hi * flo) / (fhi - flo);
    fx = f(x);
    if (Math.abs(fx) <= tolF) return x;
    if ((fx <= 0) === (fhi <= 0)) { hi = x; fhi = fx; if (side === -1) flo /= 2; side = -1; }
    else { lo = x; flo = fx; if (side === 1) fhi /= 2; side = 1; }
  }
  return x;
}
function bisect(f, lo, hi, iters = 60) {
  let flo = f(lo);
  for (let i = 0; i < iters; i++) {
    const mid = 0.5 * (lo + hi), fm = f(mid);
    if ((fm <= 0) === (flo <= 0)) { lo = mid; flo = fm; } else hi = mid;
  }
  return 0.5 * (lo + hi);
}

// ---------------------------------------------------------------- P1 parametric hull family
// Half-breadth y(xi, z): xi in [-1 (AP), +1 (FP)], z above keel.
//   waterline shape w(xi) = 1 - |xi|^m (m_aft = m * aftFullness); section shape s(zeta) = 1 - (1 - zeta)^n(xi),
//   n(xi) = 1 + (n0 - 1) * w^1.5 with n0 = Cm / (1 - Cm) so the midship section has exactly Cm; flared topsides above T.
function makeHull(L, B, T, D, m, aft, n0) {
  const halfB = B / 2, dT = D / T;
  const w = (xi) => { const a = Math.abs(xi); if (a >= 1) return 0; return 1 - Math.pow(a, xi >= 0 ? m : m * aft); };
  const hb = (xi, z) => {
    const wx = w(xi);
    if (wx <= 0) return 0;
    const zeta = z / T;
    if (zeta <= 1) {
      const n = 1 + (n0 - 1) * Math.pow(wx, 1.5);
      return halfB * wx * (1 - Math.pow(Math.max(0, 1 - zeta), n));
    }
    const flare = 0.5 * (1 - wx) * (1 - Math.pow(xi, 8)) * Math.min(zeta - 1, dT - 1);
    return Math.min(halfB, halfB * (wx + flare));
  };
  return { L, B, T, D, m, aft, n0, w, hb };
}

function hydrostaticsAt(hull, d, NSx = 41, NZ = 40) {
  const L = hull.L, xs = linspace(-L / 2, L / 2, NSx), hx = L / (NSx - 1);
  const zs = linspace(0, d, NZ + 1), hz = d / NZ;
  const A = [], Mz = [], yWL = [], girth = [];
  for (const x of xs) {
    const xi = (2 * x) / L;
    const ys = zs.map((z) => hull.hb(xi, z));
    A.push(2 * simpson(ys, hz));
    Mz.push(2 * simpson(ys.map((y, j) => y * zs[j]), hz));
    yWL.push(ys[NZ]);
    let g = 0;
    for (let j = 0; j < NZ; j++) g += Math.hypot(ys[j + 1] - ys[j], hz);
    girth.push(2 * g);
  }
  const V = simpson(A, hx);
  const lcb = simpson(A.map((a, i) => a * xs[i]), hx) / V;
  const kb = simpson(Mz, hx) / V;
  const Awp = 2 * simpson(yWL, hx);
  const lcf = (2 * simpson(yWL.map((y, i) => y * xs[i]), hx)) / Awp;
  const IT = (2 / 3) * simpson(yWL.map((y) => y ** 3), hx);
  const IL = 2 * simpson(yWL.map((y, i) => y * xs[i] ** 2), hx) - Awp * lcf ** 2;
  const S = simpson(girth, hx);
  const Amid = A[(NSx - 1) / 2];
  return { xs, A, V, lcb, kb, Awp, lcf, IT, IL, S, Amid, yWL };
}

function solveShapeExponent(L, B, T, D, aft, n0, cbTarget) {
  const cbOf = (m) => hydrostaticsAt(makeHull(L, B, T, D, m, aft, n0), T, 41, 40).V / (L * B * T);
  const lo = Math.log(0.6), hi = Math.log(80);
  const cbLo = cbOf(Math.exp(lo)), cbHi = cbOf(Math.exp(hi));
  if (cbTarget < cbLo || cbTarget > cbHi) return { feasible: false, cbLo, cbHi };
  const lm = bisect((x) => cbOf(Math.exp(x)) - cbTarget, lo, hi, 34);
  return { feasible: true, m: Math.exp(lm), cbLo, cbHi };
}

function buttockHeight(hull, xi, yb) {
  // lowest z where half-breadth reaches the buttock offset yb (null if the section never reaches it)
  if (hull.hb(xi, hull.D) < yb) return null;
  return bisect((z) => hull.hb(xi, z) - yb, 0, hull.D, 40);
}

// ---------------------------------------------------------------- binary glTF 2.0 (.glb) hull writer + validator
function buildHullGlb(hull, NS = 41, NZ = 33) {
  const L = hull.L, xs = linspace(-L / 2, L / 2, NS);
  const nBelow = 21, zs = [...linspace(0, hull.T, nBelow), ...linspace(hull.T, hull.D, NZ - nBelow + 1).slice(1)];
  const nz = zs.length;
  const pos = [], idx = [];
  for (const side of [1, -1]) {
    for (let i = 0; i < NS; i++) {
      const xi = (2 * xs[i]) / L;
      for (let j = 0; j < nz; j++) pos.push(xs[i], zs[j], side * hull.hb(xi, zs[j]));
    }
  }
  const sideCount = NS * nz;
  for (let s = 0; s < 2; s++) {
    const base = s * sideCount;
    for (let i = 0; i < NS - 1; i++) {
      for (let j = 0; j < nz - 1; j++) {
        const a = base + i * nz + j, b = base + (i + 1) * nz + j, c = base + (i + 1) * nz + j + 1, d = base + i * nz + j + 1;
        if (s === 0) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c);
      }
    }
  }
  const deckBase = pos.length / 3;
  for (let i = 0; i < NS; i++) {
    const h = hull.hb((2 * xs[i]) / L, hull.D);
    pos.push(xs[i], hull.D, -h, xs[i], hull.D, h);
  }
  for (let i = 0; i < NS - 1; i++) {
    const P0 = deckBase + 2 * i, S0 = P0 + 1, P1 = deckBase + 2 * (i + 1), S1 = P1 + 1;
    idx.push(P0, S0, S1, P0, S1, P1);
  }
  const nVert = pos.length / 3;
  const nrm = new Float64Array(nVert * 3);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]];
    const ux = pos[3 * b] - pos[3 * a], uy = pos[3 * b + 1] - pos[3 * a + 1], uz = pos[3 * b + 2] - pos[3 * a + 2];
    const vx = pos[3 * c] - pos[3 * a], vy = pos[3 * c + 1] - pos[3 * a + 1], vz = pos[3 * c + 2] - pos[3 * a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nzc = ux * vy - uy * vx;
    for (const q of [a, b, c]) { nrm[3 * q] += nx; nrm[3 * q + 1] += ny; nrm[3 * q + 2] += nzc; }
  }
  for (let q = 0; q < nVert; q++) {
    const l = Math.hypot(nrm[3 * q], nrm[3 * q + 1], nrm[3 * q + 2]);
    if (l > 1e-12) { nrm[3 * q] /= l; nrm[3 * q + 1] /= l; nrm[3 * q + 2] /= l; } else { nrm[3 * q] = 0; nrm[3 * q + 1] = -1; nrm[3 * q + 2] = 0; }
  }
  const posF = new Float32Array(pos), nrmF = new Float32Array(nrm);
  const use32 = nVert > 65535;
  const idxA = use32 ? new Uint32Array(idx) : new Uint16Array(idx);
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let q = 0; q < nVert; q++) for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], posF[3 * q + k]); max[k] = Math.max(max[k], posF[3 * q + k]); }
  const pad4 = (n) => (4 - (n % 4)) % 4;
  const posB = Buffer.from(posF.buffer), nrmB = Buffer.from(nrmF.buffer), idxB = Buffer.from(idxA.buffer);
  const idxPad = Buffer.alloc(pad4(idxB.length));
  const bin = Buffer.concat([posB, nrmB, idxB, idxPad]);
  const gltf = {
    asset: { version: '2.0', generator: 'PROVADIA SW-336 parametric hull offsets -> glTF 2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: 'SW336_Hull' }],
    materials: [{ name: 'HullPaint', pbrMetallicRoughness: { baseColorFactor: [0.86, 0.88, 0.92, 1], metallicFactor: 0.35, roughnessFactor: 0.42 } }],
    meshes: [{ name: 'Hull', primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0, mode: 4 }] }],
    buffers: [{ byteLength: bin.length }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: posB.length, target: 34962 },
      { buffer: 0, byteOffset: posB.length, byteLength: nrmB.length, target: 34962 },
      { buffer: 0, byteOffset: posB.length + nrmB.length, byteLength: idxB.length, target: 34963 }
    ],
    accessors: [
      { bufferView: 0, componentType: 5126, count: nVert, type: 'VEC3', min, max },
      { bufferView: 1, componentType: 5126, count: nVert, type: 'VEC3' },
      { bufferView: 2, componentType: use32 ? 5125 : 5123, count: idx.length, type: 'SCALAR' }
    ]
  };
  const js = JSON.stringify(gltf);
  const jsonB = Buffer.from(js + ' '.repeat(pad4(Buffer.byteLength(js))), 'utf8');
  const glb = Buffer.alloc(12 + 8 + jsonB.length + 8 + bin.length);
  glb.writeUInt32LE(0x46546c67, 0); glb.writeUInt32LE(2, 4); glb.writeUInt32LE(glb.length, 8);
  glb.writeUInt32LE(jsonB.length, 12); glb.writeUInt32LE(0x4e4f534a, 16); jsonB.copy(glb, 20);
  glb.writeUInt32LE(bin.length, 20 + jsonB.length); glb.writeUInt32LE(0x004e4942, 24 + jsonB.length); bin.copy(glb, 28 + jsonB.length);
  return { glb, nVert, nTri: idx.length / 3, use32 };
}

function validateGlb(glb) {
  const checks = {};
  checks.magicOk = glb.readUInt32LE(0) === 0x46546c67;
  checks.versionOk = glb.readUInt32LE(4) === 2;
  checks.lengthOk = glb.readUInt32LE(8) === glb.length;
  const jl = glb.readUInt32LE(12);
  checks.jsonChunkOk = glb.readUInt32LE(16) === 0x4e4f534a;
  let j = null;
  try { j = JSON.parse(glb.subarray(20, 20 + jl).toString('utf8')); } catch { j = null; }
  checks.jsonParses = !!j;
  const bl = glb.readUInt32LE(20 + jl);
  checks.binChunkOk = glb.readUInt32LE(24 + jl) === 0x004e4942;
  const bin = glb.subarray(28 + jl, 28 + jl + bl);
  let maxIndexOk = false, accessorBytesOk = false;
  if (j) {
    const size = { 5126: 4, 5123: 2, 5125: 4 }, comps = { VEC3: 3, SCALAR: 1 };
    accessorBytesOk = j.accessors.every((a) => a.count * size[a.componentType] * comps[a.type] <= j.bufferViews[a.bufferView].byteLength);
    const ia = j.accessors[j.meshes[0].primitives[0].indices], bv = j.bufferViews[ia.bufferView];
    const nV = j.accessors[0].count;
    let mx = 0;
    for (let k = 0; k < ia.count; k++) mx = Math.max(mx, ia.componentType === 5125 ? bin.readUInt32LE(bv.byteOffset + 4 * k) : bin.readUInt16LE(bv.byteOffset + 2 * k));
    maxIndexOk = mx < nV;
  }
  checks.accessorBytesOk = accessorBytesOk;
  checks.indicesInRange = maxIndexOk;
  return { valid: Object.values(checks).every(Boolean), checks };
}

// ---------------------------------------------------------------- P3 heeled-section GZ (polygon clipping, constant displacement)
function sectionPolys(hull, NSx = 41, NZp = 44) {
  const L = hull.L, xs = linspace(-L / 2, L / 2, NSx);
  const zs = [...linspace(0, hull.T, 31), ...linspace(hull.T, hull.D, NZp - 30).slice(1)];
  return xs.map((x) => {
    const xi = (2 * x) / L;
    const ys = [], zz = [];
    for (const z of zs) { ys.push(hull.hb(xi, z)); zz.push(z); }
    for (let k = zs.length - 1; k >= 0; k--) { ys.push(-hull.hb(xi, zs[k])); zz.push(zs[k]); }
    return { ys, zz };
  });
}
function clipMoments(ys, zz, c, s, d) {
  // area & first moments of the part of the closed polygon with z*cos - y*sin <= d (shoelace on the clipped polygon)
  const n = ys.length;
  let first = true, fy = 0, fz = 0, py = 0, pz = 0, a = 0, my = 0, mz = 0;
  const emit = (y, z) => {
    if (first) { fy = y; fz = z; first = false; } else { const cr = py * z - y * pz; a += cr; my += (py + y) * cr; mz += (pz + z) * cr; }
    py = y; pz = z;
  };
  for (let i = 0; i < n; i++) {
    const j = i + 1 === n ? 0 : i + 1;
    const fp = zz[i] * c - ys[i] * s - d, fq = zz[j] * c - ys[j] * s - d;
    if (fp <= 0) emit(ys[i], zz[i]);
    if ((fp <= 0) !== (fq <= 0)) { const t = fp / (fp - fq); emit(ys[i] + t * (ys[j] - ys[i]), zz[i] + t * (zz[j] - zz[i])); }
  }
  if (!first) { const cr = py * fz - fy * pz; a += cr; my += (py + fy) * cr; mz += (pz + fz) * cr; }
  return [a / 2, my / 6, mz / 6];
}
function gzCurve(hull, polys, kg, anglesDeg) {
  const hx = hull.L / (polys.length - 1);
  const integ = (c, s, d) => {
    const A = [], MY = [], MZ = [];
    for (const p of polys) { const [a, my, mz] = clipMoments(p.ys, p.zz, c, s, d); A.push(a); MY.push(my); MZ.push(mz); }
    return [simpson(A, hx), simpson(MY, hx), simpson(MZ, hx)];
  };
  const V0 = integ(1, 0, hull.T)[0];
  const out = [];
  for (const deg of anglesDeg) {
    const ph = deg * DEG, c = Math.cos(ph), s = Math.sin(ph);
    let lo = Infinity, hi = -Infinity;
    for (const p of polys) for (let k = 0; k < p.ys.length; k++) { const v = p.zz[k] * c - p.ys[k] * s; if (v < lo) lo = v; if (v > hi) hi = v; }
    const d = illinois((dd) => integ(c, s, dd)[0] - V0, lo, hi, V0 * 1e-9, 60);
    const [V, MY, MZ] = integ(c, s, d);
    const yB = MY / V, zB = MZ / V;
    out.push({ heelDeg: deg, gzM: yB * c + (zB - kg) * s, yB, zB, volumeM3: V });
    // beyond 90 deg only continue until the curve has crossed zero (angle of vanishing stability found)
    if (deg >= 90 && out[out.length - 1].gzM <= 0) break;
  }
  return out;
}

// ---------------------------------------------------------------- P5 Holtrop-Mennen (1984) + ITTC-1957
function holtropResistance(h, V) {
  const { L, B, T, Vol, Cp, Cm, Cwp, Cb, lcbPct, S, Sapp } = h;
  const Fn = V / Math.sqrt(G * L), Re = (V * L) / NU_SW;
  const Cf = 0.075 / (Math.log10(Re) - 2) ** 2;
  const LR = L * (1 - Cp + (0.06 * Cp * lcbPct) / (4 * Cp - 1));
  const c14 = 1;
  const onePlusK1 = 0.93 + 0.487118 * c14 * (B / L) ** 1.06806 * (T / L) ** 0.46106 * (L / LR) ** 0.121563 * (L ** 3 / Vol) ** 0.36486 * (1 - Cp) ** -0.604247;
  const BL = B / L;
  const c7 = BL < 0.11 ? 0.229577 * BL ** 0.33333 : (BL <= 0.25 ? BL : 0.5 - 0.0625 * (L / B));
  const iE = 1 + 89 * Math.exp(-((L / B) ** 0.80856) * (1 - Cwp) ** 0.30484 * Math.max(1e-6, 1 - Cp - 0.0225 * lcbPct) ** 0.6367 * (LR / B) ** 0.34574 * ((100 * Vol) / L ** 3) ** 0.16302);
  const c1 = 2223105 * c7 ** 3.78613 * (T / B) ** 1.07961 * (90 - iE) ** -1.37565;
  const c2 = 1, c5 = 1;
  const c16 = Cp < 0.8 ? 8.07981 * Cp - 13.8673 * Cp ** 2 + 6.984388 * Cp ** 3 : 1.73014 - 0.7067 * Cp;
  const m1 = (0.0140407 * L) / T - (1.75254 * Vol ** (1 / 3)) / L - 4.79323 * BL - c16;
  const L3V = L ** 3 / Vol;
  const c15 = L3V < 512 ? -1.69385 : (L3V > 1726.91 ? 0 : -1.69385 + (L / Vol ** (1 / 3) - 8) / 2.36);
  const lam = L / B < 12 ? 1.446 * Cp - 0.03 * (L / B) : 1.446 * Cp - 0.36;
  const d = -0.9;
  const c17 = 6919.3 * Cm ** -1.3346 * (Vol / L ** 3) ** 2.00977 * Math.max(1e-6, L / B - 2) ** 1.40692;
  const m3 = -7.2035 * BL ** 0.326869 * (T / B) ** 0.605375;
  const rwA = (fn) => c1 * c2 * c5 * Vol * RHO_SW * G * Math.exp(m1 * fn ** d + c15 * 0.4 * Math.exp(-0.034 * fn ** -3.29) * Math.cos(lam * fn ** -2));
  const rwB = (fn) => c17 * c2 * c5 * Vol * RHO_SW * G * Math.exp(m3 * fn ** d + c15 * 0.4 * Math.exp(-0.034 * fn ** -3.29) * Math.cos(lam * fn ** -2));
  let Rw, regime;
  if (Fn <= 0.4) { Rw = rwA(Fn); regime = 'Rw-a (Fn<=0.40)'; }
  else if (Fn >= 0.55) { Rw = rwB(Fn); regime = 'Rw-b (Fn>=0.55)'; }
  else { Rw = rwA(0.4) + ((10 * Fn - 4) * (rwB(0.55) - rwA(0.4))) / 1.5; regime = 'interpolated 0.40<Fn<0.55'; }
  const q = 0.5 * RHO_SW * V * V;
  const Rf = q * S * Cf;
  const k2 = 1.5;
  const Rapp = q * Sapp * k2 * Cf;
  const c4 = Math.min(T / L, 0.04);
  const Ca = 0.006 * (L + 100) ** -0.16 - 0.00205 + 0.003 * Math.sqrt(L / 7.5) * Cb ** 4 * c2 * (0.04 - c4);
  const Ra = q * S * Ca;
  const Rt = Rf * onePlusK1 + Rapp + Rw + Ra;
  return { Fn, Re, Cf, onePlusK1, iE, LR, Rf, Rw, Rapp, Ra, Rt, Ca, regime, PE: Rt * V };
}

// ---------------------------------------------------------------- P6 B-series operating point
function propOperatingPoint(T, Va, D, PD, AE, Z) {
  const c = T / (RHO_SW * D * D * Va * Va);
  const f = (J) => bPoly(BSERIES_KT, J, PD, AE, Z) - c * J * J;
  if (f(0.02) <= 0) return null;
  let hi = 0.05;
  while (hi < 1.8 && f(hi) > 0) hi += 0.05;
  if (f(hi) > 0) return null;
  const J = bisect(f, 0.02, hi, 50);
  const KT = bPoly(BSERIES_KT, J, PD, AE, Z), KQ = bPoly(BSERIES_KQ, J, PD, AE, Z);
  if (KT <= 0 || KQ <= 0) return null;
  const n = Va / (J * D);
  const eta0 = (J * KT) / (2 * Math.PI * KQ);
  const Q = KQ * RHO_SW * n * n * D ** 5;
  return { PD, J, KT, KQ, eta0, n, rpm: n * 60, Q, PDkW: (2 * Math.PI * n * Q) / 1000 };
}

// ---------------------------------------------------------------- P7 spectrum
function jonswap(w, Hs, Tp, gamma) {
  const wp = (2 * Math.PI) / Tp;
  const sg = w <= wp ? 0.07 : 0.09;
  const rr = Math.exp(-((w - wp) ** 2) / (2 * sg * sg * wp * wp));
  const Ag = 1 - 0.287 * Math.log(gamma);
  return (5 / 16) * Hs * Hs * wp ** 4 * w ** -5 * Math.exp(-1.25 * (wp / w) ** 4) * Ag * gamma ** rr;
}
function sdofRao(w, wn, zeta) { const q = w / wn; return 1 / Math.sqrt((1 - q * q) ** 2 + (2 * zeta * q) ** 2); }
const sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);

function iacsK(yieldMPa) {
  const tab = [[235, 1.0], [315, 0.78], [355, 0.72], [390, 0.68], [460, 0.62]];
  for (let i = 0; i < tab.length - 1; i++) {
    const [a, ka] = tab[i], [b, kb] = tab[i + 1];
    if (yieldMPa <= b) return ka + ((kb - ka) * (yieldMPa - a)) / (b - a);
  }
  return 0.62;
}

export function solve(input = {}) {
  const t0 = performance.now();
  const chk = validateInputs(input);
  const head = { sku: SKU_META.skuId, lane: SKU_META.lane, domainAlgorithm: SKU_META.domainAlgorithm };
  if (!chk.ok) {
    return { ok: false, ...head, errorCode: 'INPUT_VALIDATION_FAILED', validationErrors: chk.errors, expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const v = chk.values;
  const domainResult = (() => {
    /* <domain-body> */
    // ============ P1 hull form
    const L = v.lengthM, B = v.beamM, T = B * v.draftToBeam, Dp = T * v.depthToDraft;
    const n0 = v.midshipCoeff / (1 - v.midshipCoeff);
    const shape = solveShapeExponent(L, B, T, Dp, v.aftFullness, n0, v.blockCoeff);
    if (!shape.feasible) return { __invalid: 'target Cb=' + v.blockCoeff + ' not reachable by this hull family for Cm=' + v.midshipCoeff + ' (reachable ' + r(shape.cbLo, 3) + '..' + r(shape.cbHi, 3) + ')' };
    const hull = makeHull(L, B, T, Dp, shape.m, v.aftFullness, n0);
    const hs = hydrostaticsAt(hull, T, 41, 40);
    const Cb = hs.V / (L * B * T), Cm = hs.Amid / (B * T), Cp = hs.V / (hs.Amid * L), Cwp = hs.Awp / (L * B);
    const stXi = linspace(-1, 1, 21);
    const wlZ = [...linspace(0, T, 11), ...linspace(T, Dp, 4).slice(1)];
    const offsets = stXi.map((xi) => wlZ.map((z) => r(hull.hb(xi, z), 3)));
    const buttocks = [B / 8, B / 4].map((yb) => ({ offsetM: r(yb, 3), heightsAboveKeelM: stXi.map((xi) => { const z = buttockHeight(hull, xi, yb); return z === null ? null : r(z, 3); }) }));
    let entranceHalfAngleDeg = 0;
    { const dx = L / 400; entranceHalfAngleDeg = Math.atan((hull.hb(1 - (2 * dx) / L, T) - hull.hb(1, T)) / dx) / DEG; }
    const glbBuilt = buildHullGlb(hull);
    const glbCheck = validateGlb(glbBuilt.glb);
    const glbInfo = {
      format: 'binary glTF 2.0 (.glb)', magicHex: '0x' + glbBuilt.glb.readUInt32LE(0).toString(16), byteLength: glbBuilt.glb.length,
      sha256: crypto.createHash('sha256').update(glbBuilt.glb).digest('hex'), vertexCount: glbBuilt.nVert, triangleCount: glbBuilt.nTri,
      positionComponentType: 'FLOAT32 (5126)', normalComponentType: 'FLOAT32 (5126)', indexComponentType: glbBuilt.use32 ? 'UINT32 (5125)' : 'UINT16 (5123)',
      axes: '+X forward (FP), +Y up from keel, +Z starboard; metres', validation: glbCheck,
      ...(v.includeGlb === 1 || v.mode === 'hull' ? { base64: glbBuilt.glb.toString('base64'), mime: 'model/gltf-binary', fileName: 'SW336_hull_L' + L + '_B' + B + '.glb' } : {})
    };
    const pillar1 = {
      lengthM: r(L, 3), beamM: r(B, 3), draftM: r(T, 3), depthM: r(Dp, 3), freeboardM: r(Dp - T, 3),
      lengthBeamRatio: r(L / B, 3), beamDraftRatio: r(B / T, 3),
      blockCoeffCb: r(Cb, 4), blockCoeffTarget: v.blockCoeff, prismaticCoeffCp: r(Cp, 4), waterplaneCoeffCwp: r(Cwp, 4), midshipCoeffCm: r(Cm, 4),
      waterlineExponentFwd: r(shape.m, 4), waterlineExponentAft: r(shape.m * v.aftFullness, 4), midshipSectionExponent: r(n0, 4),
      entranceHalfAngleDegGeometric: r(entranceHalfAngleDeg, 2),
      stationsXiApToFp: stXi.map((x) => r(x, 3)), stationsXFromMidshipM: stXi.map((x) => r((x * L) / 2, 3)),
      waterlinesZAboveKeelM: wlZ.map((z) => r(z, 3)), halfBreadthOffsetsM: offsets, buttocks,
      glb: glbInfo,
      method: 'Analytic parametric hull family; Cb hit by bisection on the waterline exponent with Simpson-integrated volume (41 stations x 41 waterlines).',
      assumptions: ['Monohull, symmetric about centreplane, no bulb, no transom immersion, flat sheerless deck at depth D.', 'Topsides flare towards the ends above the design waterline; midship topsides wall-sided.', 'Not a NURBS fairing kernel: the surface is an analytic B-rep sampled on a structured grid, exported as triangles.']
    };

    // ============ P2 hydrostatics
    const dispSalt = (hs.V * RHO_SW) / 1000, dispFresh = (hs.V * RHO_FW) / 1000;
    const BMt = hs.IT / hs.V, BMl = hs.IL / hs.V;
    const tpc = (hs.Awp * RHO_SW) / 1000 / 100;
    const hydroTable = [0.5, 0.75, 1.0, 1.15].filter((f) => f * T <= Dp).map((f) => {
      const h2 = hydrostaticsAt(hull, f * T, 41, 40);
      return { draftM: r(f * T, 3), volumeM3: r(h2.V, 2), displacementSaltT: r((h2.V * RHO_SW) / 1000, 2), lcbM: r(h2.lcb, 3), kbM: r(h2.kb, 3), tpcTPerCm: r((h2.Awp * RHO_SW) / 1e5, 3), kmtM: r(h2.kb + h2.IT / h2.V, 3) };
    });

    // ============ P5 resistance (geometry-only; independent of weights)
    const Vdes = v.speedKn > 0 ? v.speedKn * 0.514444 : v.designFroude * Math.sqrt(G * L);
    const lcbPct = (100 * hs.lcb) / L;
    const Sapp = 0.015 * L * T * Math.min(v.propellerCount, 2);
    const hm = { L, B, T, Vol: hs.V, Cp, Cm, Cwp, Cb, lcbPct, S: hs.S, Sapp };
    const Sholtrop = L * (2 * T + B) * Math.sqrt(Cm) * (0.453 + 0.4425 * Cb - 0.2862 * Cm - 0.003467 * (B / T) + 0.3696 * Cwp);
    const resDes = holtropResistance(hm, Vdes);
    const w = Math.max(0.04, 0.5 * Cb - 0.05) * (v.propellerCount >= 2 ? 0.6 : 1);
    const tded = 0.6 * w * (v.propellerCount >= 2 ? 1.0 : 1.1);
    const speedFracs = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2];

    // ============ P6 propeller
    const Dprop = v.propDiameterToDraft * T, Z = v.bladeCount, AE = v.bladeAreaRatio;
    const thrustPer = resDes.Rt / (1 - tded) / v.propellerCount;
    const VaDes = Vdes * (1 - w);
    const pdGrid = linspace(0.5, 1.4, 19);
    const candidates = pdGrid.map((pd) => propOperatingPoint(thrustPer, VaDes, Dprop, pd, AE, Z)).filter(Boolean);
    if (!candidates.length) return { __invalid: 'propeller cannot deliver the required thrust for any P/D in 0.5-1.4 (increase diameter, blade area or count)' };
    const opt = candidates.reduce((a, b) => (b.eta0 > a.eta0 ? b : a));
    const etaH = (1 - tded) / (1 - w), etaR = 1.0, etaS = 0.98;
    const brakePerProp = opt.PDkW / etaS;
    const brakeTotal = brakePerProp * v.propellerCount;
    const etaD = opt.eta0 * etaH * etaR;
    const hShaft = Math.max(0.3, T - 0.55 * Dprop);
    const VR2 = VaDes ** 2 + (0.7 * Math.PI * opt.n * Dprop) ** 2;
    const sigma07 = (P_ATM + RHO_SW * G * hShaft - P_VAP) / (0.5 * RHO_SW * VR2);
    const Ad = AE * (Math.PI * Dprop * Dprop) / 4;
    const Aproj = Ad * (1.067 - 0.229 * opt.PD);
    const tauC = thrustPer / (0.5 * RHO_SW * VR2 * Aproj);
    const tauLim = 0.28 * Math.max(0, sigma07 - 0.03) ** 0.57;
    const kellerAeA0 = ((1.3 + 0.3 * Z) * thrustPer) / ((P_ATM + RHO_SW * G * hShaft - P_VAP) * Dprop * Dprop) + (v.propellerCount >= 2 ? 0.1 : 0.2);
    const owCurve = [];
    for (let J = 0; J <= 1.6001; J += 0.05) {
      const KT = bPoly(BSERIES_KT, J, opt.PD, AE, Z), KQ = bPoly(BSERIES_KQ, J, opt.PD, AE, Z);
      if (KT <= 0) break;
      owCurve.push({ J: r(J, 2), KT: r(KT, 5), tenKQ: r(10 * KQ, 5), eta0: r(J > 0 ? (J * KT) / (2 * Math.PI * KQ) : 0, 4) });
    }
    const sweep = speedFracs.map((f) => {
      const Vs = f * Vdes, rs = holtropResistance(hm, Vs);
      const op = propOperatingPoint(rs.Rt / (1 - tded) / v.propellerCount, Vs * (1 - w), Dprop, opt.PD, AE, Z);
      return { speedKn: r(Vs / 0.514444, 2), froude: r(rs.Fn, 4), reynolds: sig(rs.Re, 5), cf: sig(rs.Cf, 5), frictionKN: r(rs.Rf / 1000, 2), waveKN: r(rs.Rw / 1000, 2), totalResistanceKN: r(rs.Rt / 1000, 2), effectivePowerKW: r(rs.PE / 1000, 1), effectivePowerHP: r(rs.PE / 745.7, 1), propJ: op ? r(op.J, 4) : null, propEta0: op ? r(op.eta0, 4) : null, rpm: op ? r(op.rpm, 1) : null, brakePowerKW: op ? r((op.PDkW / etaS) * v.propellerCount, 1) : null };
    });

    // ============ P10 weight-CG BOM
    const mcrKW = (brakeTotal * 1.15) / 0.9;
    let items, bomSource;
    if (v.bomItems.length) { items = v.bomItems; bomSource = 'caller-supplied BOM items'; }
    else {
      const E = L * (B + T) + 0.85 * L * (Dp - T);
      const cbD = Cb + ((1 - Cb) * (0.8 * Dp - T)) / (3 * T);
      // ship-size formulas blended into light-craft (aluminium/FRP) estimates between 30 m and 50 m LWL
      const fShip = Math.min(1, Math.max(0, (L - 30) / 20));
      const steelShip = 0.032 * E ** 1.36 * (1 + 0.5 * (cbD - 0.7));
      const steelT = steelShip * (fShip + (1 - fShip) * 0.45);
      const outfitT = (0.28 * fShip + 0.12 * (1 - fShip)) * L * B;
      const machT = fShip * 0.72 * mcrKW ** 0.78 + (1 - fShip) * 0.006 * mcrKW;
      const kgSteel = 0.01 * Dp * (46.6 + 0.135 * (0.81 - Cb) * (L / Dp) ** 2) + 0.008 * Dp * (L / B - 6.5);
      const light = steelT + outfitT + machT;
      const dwt = dispSalt - light;
      if (dwt < 0.02 * dispSalt) return { __invalid: 'parametric lightship (' + r(light, 1) + ' t) exceeds 98% of displacement (' + r(dispSalt, 1) + ' t): hull too small/fine for this machinery' };
      items = [
        { name: 'hull steel structure (Watson-Gilfillan)', massT: steelT, lcgM: hs.lcb - 0.01 * L, vcgM: kgSteel },
        { name: 'outfit & accommodation', massT: outfitT, lcgM: -0.05 * L, vcgM: Dp + 1.0 * fShip + 0.15 * Dp * (1 - fShip) },
        { name: 'machinery & shafting', massT: machT, lcgM: -0.3 * L, vcgM: 0.17 * T + 0.36 * Dp },
        { name: 'deadweight: fuel, stores, cargo, crew (lumped)', massT: dwt, lcgM: 0, vcgM: 0.5 * Dp }
      ];
      // designer's tank/cargo arrangement: place the lumped deadweight so that LCG = LCB (even keel), within +-0.35 L
      const otherMoment = items.slice(0, 3).reduce((s2, it) => s2 + it.massT * it.lcgM, 0);
      items[3].lcgM = Math.max(-0.35 * L, Math.min(0.35 * L, (dispSalt * hs.lcb - otherMoment) / dwt));
      bomSource = 'parametric estimate';
    }
    const Wsum = items.reduce((s, it) => s + it.massT, 0);
    const lcgBom = items.reduce((s, it) => s + it.massT * it.lcgM, 0) / Wsum;
    const kgBom = items.reduce((s, it) => s + it.massT * it.vcgM, 0) / Wsum;
    const lightT = items.filter((it) => !/deadweight/i.test(it.name)).reduce((s, it) => s + it.massT, 0);
    const KG = v.kgM > 0 ? v.kgM : kgBom;
    const fsc = v.freeSurfaceMomentTm / dispSalt;
    const KGf = KG + fsc;
    const GMt = hs.kb + BMt - KG, GMf = GMt - fsc, GMl = hs.kb + BMl - KG;
    const mct = (dispSalt * GMl) / (100 * L);
    const trimCm = (Wsum * (lcgBom - hs.lcb)) / mct;

    // ============ P3 stability
    const polys = sectionPolys(hull, 41, 44);
    const angAll = []; for (let a = 0; a <= 180; a += 5) angAll.push(a);
    const gzAll = gzCurve(hull, polys, KGf, angAll);
    const gzAt = (deg) => gzAll.find((g) => g.heelDeg === deg).gzM;
    const gz90 = gzAll.filter((g) => g.heelDeg <= 90);
    const area = (a0, a1) => simpson(gz90.filter((g) => g.heelDeg >= a0 && g.heelDeg <= a1).map((g) => g.gzM), 5 * DEG);
    const a30 = area(0, 30), a40 = area(0, 40), a3040 = area(30, 40);
    const gmaxRec = gz90.reduce((a, b) => (b.gzM > a.gzM ? b : a));
    let avs = null;
    for (let k = 1; k < gzAll.length; k++) {
      if (gzAll[k - 1].heelDeg >= gmaxRec.heelDeg && gzAll[k - 1].gzM > 0 && gzAll[k].gzM <= 0) {
        avs = gzAll[k - 1].heelDeg + (5 * gzAll[k - 1].gzM) / (gzAll[k - 1].gzM - gzAll[k].gzM); break;
      }
    }
    const gzMax30 = Math.max(...gz90.filter((g) => g.heelDeg >= 30).map((g) => g.gzM));
    const imo = [
      { criterion: 'Area under GZ 0-30 deg >= 0.055 m·rad', value: r(a30, 4), pass: a30 >= 0.055 },
      { criterion: 'Area under GZ 0-40 deg >= 0.090 m·rad', value: r(a40, 4), pass: a40 >= 0.09 },
      { criterion: 'Area under GZ 30-40 deg >= 0.030 m·rad', value: r(a3040, 4), pass: a3040 >= 0.03 },
      { criterion: 'GZ >= 0.20 m at an angle >= 30 deg', value: r(gzMax30, 4), pass: gzMax30 >= 0.2 },
      { criterion: 'Angle of maximum GZ >= 25 deg', value: gmaxRec.heelDeg, pass: gmaxRec.heelDeg >= 25 },
      { criterion: 'Initial GM0 (fluid) >= 0.15 m', value: r(GMf, 4), pass: GMf >= 0.15 }
    ];
    const gmFromSlope = gzAt(5) / Math.sin(5 * DEG);
    const wallSided = (deg) => Math.sin(deg * DEG) * (GMf + 0.5 * BMt * Math.tan(deg * DEG) ** 2);
    // lost-buoyancy flooding of a midship compartment (permeability 0.95), constant displacement
    const mu = 0.95, lc = v.floodLengthFrac * L;
    const cx = linspace(-lc / 2, lc / 2, 21), chx = lc / 20, czs = linspace(0, T, 41), chz = T / 40;
    const cA = [], cMz = [], cY = [];
    for (const x of cx) { const xi = (2 * x) / L; const ys = czs.map((z) => hull.hb(xi, z)); cA.push(2 * simpson(ys, chz)); cMz.push(2 * simpson(ys.map((y, j) => y * czs[j]), chz)); cY.push(ys[40]); }
    const vC = mu * simpson(cA, chx), kbC = simpson(cMz, chx) / simpson(cA, chx);
    const aC = mu * 2 * simpson(cY, chx), iC = mu * (2 / 3) * simpson(cY.map((y) => y ** 3), chx);
    const sink = vC / (hs.Awp - aC);
    const kbF = (hs.V * hs.kb - vC * kbC + (hs.Awp - aC) * sink * (T + sink / 2)) / hs.V;
    const bmF = (hs.IT - iC) / hs.V;
    const gmFlooded = kbF + bmF - KGf;
    const pillar3 = {
      kmtM: r(hs.kb + BMt, 4), bmTransverseM: r(BMt, 4), kgUsedM: r(KG, 4), kgSource: v.kgM > 0 ? 'caller override' : 'weight-CG BOM (pillar 10)',
      freeSurfaceCorrectionM: r(fsc, 4), gmSolidM: r(GMt, 4), gmFluidM: r(GMf, 4), gmFromGzSlopeM: r(gmFromSlope, 4),
      gzCurve: gz90.map((g) => ({ heelDeg: g.heelDeg, gzM: r(g.gzM, 4), wallSidedGzM: g.heelDeg <= 30 ? r(wallSided(g.heelDeg), 4) : null })),
      gzMaxM: r(gmaxRec.gzM, 4), angleOfGzMaxDeg: gmaxRec.heelDeg,
      area0to30MRad: r(a30, 5), area0to40MRad: r(a40, 5), area30to40MRad: r(a3040, 5),
      angleOfVanishingStabilityDeg: avs === null ? null : r(avs, 2), deckEdgeImmersionAngleDeg: r(Math.atan((Dp - T) / (B / 2)) / DEG, 2),
      imo2008IsCodeCriteria: imo, imoGeneralCriteriaAllPass: imo.every((c) => c.pass),
      flooding: { compartment: 'midship, length ' + r(lc, 2) + ' m, permeability ' + mu, floodedVolumeM3: r(vC, 3), parallelSinkageM: r(sink, 4), floodedDraftM: r(T + sink, 4), floodedFreeboardM: r(Dp - T - sink, 4), kbFloodedM: r(kbF, 4), bmFloodedM: r(bmF, 4), gmFloodedM: r(gmFlooded, 4), survivesPositiveGm: gmFlooded > 0 && Dp - T - sink > 0 },
      method: 'GZ by clipping 41 closed station polygons (keel to deck) with the heeled waterplane, waterline offset found by bisection so displaced volume stays equal to the upright volume; B from Simpson-integrated area moments; GZ = yB cos(phi) + (zB - KG) sin(phi).',
      assumptions: ['Fixed (zero) trim while heeling; no superstructure or deckhouse buoyancy; watertight deck, downflooding openings not modelled.', 'IMO 2008 IS Code Part A 2.2 general criteria only; the severe wind & rolling (weather) criterion 2.3 is not evaluated.', 'Flooding by the lost-buoyancy method, parallel sinkage, intact waterplane reduced by the flooded compartment.']
    };

    // ============ P2 object (needs MCT from GMl)
    const pillar2 = {
      volumeM3: r(hs.V, 3), displacementSaltT: r(dispSalt, 3), displacementFreshT: r(dispFresh, 3),
      lcbFromMidshipM: r(hs.lcb, 4), lcbPercentL: r(lcbPct, 3), kbM: r(hs.kb, 4), waterplaneAreaM2: r(hs.Awp, 3), lcfFromMidshipM: r(hs.lcf, 4),
      iTransverseM4: r(hs.IT, 2), iLongitudinalM4: r(hs.IL, 1), bmLongitudinalM: r(BMl, 3), tpcTPerCm: r(tpc, 4), mct1cmTmPerCm: r(mct, 3),
      midshipAreaM2: r(hs.Amid, 4), wettedSurfaceNumericM2: r(hs.S, 2), wettedSurfaceHoltropM2: r(Sholtrop, 2),
      sectionalAreaCurveM2: hs.A.filter((_, i) => i % 2 === 0).map((a) => r(a, 3)),
      hydrostaticTable: hydroTable,
      method: "Composite Simpson's rule: 40 vertical intervals per station, 40 longitudinal intervals; seawater 1025 kg/m3, fresh water 1000 kg/m3."
    };

    // ============ P5 object
    const pillar5 = {
      designSpeedKn: r(Vdes / 0.514444, 3), design: { froude: r(resDes.Fn, 4), reynolds: sig(resDes.Re, 6), cfIttc57: sig(resDes.Cf, 6), formFactor1k1: r(resDes.onePlusK1, 4), correlationCa: sig(resDes.Ca, 5), halfEntranceAngleIeDeg: r(resDes.iE, 2), runLengthLrM: r(resDes.LR, 3), frictionKN: r(resDes.Rf / 1000, 3), formFrictionKN: r((resDes.Rf * resDes.onePlusK1) / 1000, 3), waveMakingKN: r(resDes.Rw / 1000, 3), appendageKN: r(resDes.Rapp / 1000, 3), correlationKN: r(resDes.Ra / 1000, 3), totalResistanceKN: r(resDes.Rt / 1000, 3), effectivePowerKW: r(resDes.PE / 1000, 2), effectivePowerHP: r(resDes.PE / 745.7, 1), waveRegime: resDes.regime },
      speedSweep: sweep,
      holtropRangeWarnings: [Cp < 0.55 || Cp > 0.85 ? 'Cp ' + r(Cp, 3) + ' outside the 0.55-0.85 regression range' : null, L / B < 3.9 || L / B > 15 ? 'L/B ' + r(L / B, 2) + ' outside 3.9-15' : null, B / T < 2.1 || B / T > 4 ? 'B/T ' + r(B / T, 2) + ' outside 2.1-4.0' : null, resDes.Fn > 0.45 ? 'Fn above 0.45' : null].filter(Boolean),
      method: 'RT = RF(1+k1) + RAPP + RW + RA; CF = 0.075/(log10 Re - 2)^2 (ITTC-1957); 1+k1, RW (Rw-a / Rw-b with interpolation) and CA per Holtrop (1984).',
      assumptions: ['Simplified Holtrop-Mennen: no bulbous bow (c2=1, RB=0), dry transom (c5=1, RTR=0), Cstern=0 (normal section stern).', 'Appendages = rudder(s) of area 1.5% L·T each with 1+k2 = 1.5; numeric wetted surface used for RF/RA.', 'Seawater 15 C: rho 1025 kg/m3, nu 1.1883e-6 m2/s; calm deep water, no wind/added wave resistance.']
    };

    // ============ P6 object
    const pillar6 = {
      propellerCount: v.propellerCount, diameterM: r(Dprop, 3), bladeCount: Z, bladeAreaRatio: AE,
      wakeFraction: r(w, 4), thrustDeduction: r(tded, 4), hullEfficiency: r(etaH, 4), requiredThrustPerPropKN: r(thrustPer / 1000, 3), advanceSpeedMps: r(VaDes, 4),
      optimum: { pitchDiameterRatio: r(opt.PD, 3), J: r(opt.J, 4), KT: r(opt.KT, 5), KQ: r(opt.KQ, 6), eta0: r(opt.eta0, 4), rpm: r(opt.rpm, 2), torqueKNm: r(opt.Q / 1000, 3) },
      pdSearch: candidates.map((c) => ({ pd: r(c.PD, 3), J: r(c.J, 4), eta0: r(c.eta0, 4), rpm: r(c.rpm, 1) })),
      design: { deliveredPowerPerPropKW: r(opt.PDkW, 2), brakePowerKW: r(brakeTotal, 2), quasiPropulsiveEtaD: r(etaD, 4), mcrWithMarginsKW: r(mcrKW, 1) },
      openWaterCurve: owCurve,
      cavitation: { shaftImmersionM: r(hShaft, 3), sigma07R: r(sigma07, 4), thrustLoadingTauC: r(tauC, 4), burrill5pctBackCavLimit: r(tauLim, 4), burrillMargin: r(tauLim / tauC, 3), burrillPass: tauC <= tauLim, kellerMinAeA0: r(kellerAeA0, 4), kellerPass: AE >= kellerAeA0 },
      method: 'KT/KQ from the 39/47-term Wageningen B-series polynomials; operating J solved from KT(J) = T J^2/(rho D^2 Va^2); optimum P/D maximises eta0 over 0.5-1.4 at fixed D.',
      assumptions: ['Polynomials at Rn = 2e6 (no Reynolds correction); taylor wake w = 0.5Cb - 0.05 (x0.6 for twin screw), t = 0.6w; relative-rotative efficiency 1.0, shaft efficiency 0.98.', "Burrill limit tauC = 0.28 (sigma0.7R - 0.03)^0.57 is a curve fit to Burrill's 5% back-cavitation line; Keller K = 0.2 single / 0.1 twin screw.", 'MCR = brake power x 1.15 sea margin / 0.90 engine margin.']
    };

    // ============ P4 pressure hull
    const mat = MATERIALS[v.subMaterial];
    const cylMatName = v.subMaterial === 'Acrylic' ? 'Ti-6Al-4V' : v.subMaterial;
    const cmat = MATERIALS[cylMatName];
    const rhoW = RHO_SW, pPa = rhoW * G * v.subDepthM;
    const Ri = v.sphereInnerRadiusM, ts = v.sphereWallMm / 1000, Ro = Ri + ts, Rm = Ri + ts / 2;
    const sMemb = (pPa * Rm) / (2 * ts);
    const sLameInner = (pPa * 3 * Ro ** 3) / (2 * (Ro ** 3 - Ri ** 3));
    const vmS = sLameInner;
    const pcrZoelly = ((2 * mat.E) / Math.sqrt(3 * (1 - mat.nu ** 2))) * (ts / Rm) ** 2;
    const kdS = 0.3;
    const pcrSdesign = kdS * pcrZoelly;
    const pYieldS = (mat.yieldPa * 2 * (Ro ** 3 - Ri ** 3)) / (3 * Ro ** 3);
    const Ric = v.cylInnerRadiusM, tc = v.cylWallMm / 1000, Roc = Ric + tc, Rmc = Ric + tc / 2, Lc = v.cylLengthM;
    const hoopC = (pPa * 2 * Roc ** 2) / (Roc ** 2 - Ric ** 2), axC = (pPa * Roc ** 2) / (Roc ** 2 - Ric ** 2);
    const vmC = Math.sqrt(hoopC ** 2 - hoopC * axC + axC ** 2);
    const tD = tc / (2 * Rmc), LD = v.frameSpacingM / (2 * Rmc);
    const wtDen = Math.max(0.05, LD - 0.45 * Math.sqrt(tD));
    const pcrWT = (2.42 * cmat.E * tD ** 2.5) / ((1 - cmat.nu ** 2) ** 0.75 * wtDen);
    const kdC = 0.75, pcrCdesign = kdC * pcrWT;
    const pYieldC = (cmat.yieldPa * (Roc ** 2 - Ric ** 2)) / (Math.sqrt(3) * Roc ** 2);
    const pCollapse = Math.min(pYieldS, pcrSdesign, Lc > 0 ? Math.min(pYieldC, pcrCdesign) : Infinity);
    const aV = v.viewportRadiusM;
    const field = [1, 1.25, 1.5, 2, 3, 5, 8].map((ra) => ({ rOverA: ra, geodesicAngleDeg: r(((ra * aV) / Rm) / DEG, 3), vonMisesMPa: r((sMemb * Math.sqrt(1 + 3 / ra ** 4)) / 1e6, 2), utilization: r((sMemb * Math.sqrt(1 + 3 / ra ** 4)) / mat.yieldPa, 4) }));
    const Vsph = (4 / 3) * Math.PI * Ro ** 3, Vcyl = Lc > 0 ? Math.PI * Roc ** 2 * Lc + (4 / 3) * Math.PI * Roc ** 3 : 0;
    const mSph = (4 / 3) * Math.PI * (Ro ** 3 - Ri ** 3) * mat.rho;
    const mCyl = Lc > 0 ? (Math.PI * (Roc ** 2 - Ric ** 2) * Lc + (4 / 3) * Math.PI * (Roc ** 3 - Ric ** 3)) * cmat.rho : 0;
    const mEquip = 0.35 * (mSph + mCyl);
    const rhoSteel = 7850, rhoFoam = 610;
    const Wsub = mSph + mCyl + mEquip + v.subPayloadKg + v.dropWeightKg;
    const Vhard = Vsph + Vcyl + v.dropWeightKg / rhoSteel;
    const foamV = (Wsub - rhoW * Vhard) / (rhoW - rhoFoam);
    const fixedBallastKg = foamV < 0 ? -foamV * (rhoW - rhoFoam) : 0;
    const Vtot = Vhard + Math.max(0, foamV);
    const rhoDepth = rhoW * (1 + pPa / K_SEAWATER_PA);
    const dVs = 3 * ((sMemb * (1 - mat.nu)) / mat.E) * Vsph;
    const sHm = (pPa * Rmc) / tc, sXm = (pPa * Rmc) / (2 * tc);
    const dVc = Lc > 0 ? (2 * (sHm - cmat.nu * sXm) + (sXm - cmat.nu * sHm)) / cmat.E * Vcyl : 0;
    const buoyGainKg = Vhard * (rhoDepth - rhoW) - rhoDepth * (dVs + dVc);
    const Fasc = v.dropWeightKg * G * (1 - rhoW / rhoSteel);
    const Aplan = Math.PI * Ro ** 2 + 2 * Roc * Lc + Math.PI * Roc ** 2;
    const Cd = 0.8;
    const vAsc = Math.sqrt((2 * Fasc) / (rhoW * Cd * Aplan));
    const pillar4 = {
      depthM: v.subDepthM, pressureMPa: r(pPa / 1e6, 4), pressureBar: r(pPa / 1e5, 2),
      sphere: { material: v.subMaterial, materialNote: mat.note, innerRadiusM: Ri, wallMm: v.sphereWallMm, rOverT: r(Rm / ts, 3), membraneStressMPa: r(sMemb / 1e6, 3), lameInnerHoopMPa: r(sLameInner / 1e6, 3), vonMisesMPa: r(vmS / 1e6, 3), yieldSafetyFactor: r(mat.yieldPa / vmS, 4), bucklingZoellyClassicalMPa: r(pcrZoelly / 1e6, 3), bucklingKnockdown: kdS, bucklingDesignMPa: r(pcrSdesign / 1e6, 3), bucklingSafetyFactor: r(pcrSdesign / pPa, 4), yieldCollapsePressureMPa: r(pYieldS / 1e6, 3), shellMassKg: r(mSph, 1) },
      cylinder: Lc > 0 ? { material: cylMatName, innerRadiusM: Ric, wallMm: v.cylWallMm, lengthM: Lc, frameSpacingM: v.frameSpacingM, lameHoopInnerMPa: r(hoopC / 1e6, 3), axialMPa: r(axC / 1e6, 3), vonMisesMPa: r(vmC / 1e6, 3), yieldSafetyFactor: r(cmat.yieldPa / vmC, 4), windenburgTrillingMPa: r(pcrWT / 1e6, 3), bucklingKnockdown: kdC, bucklingDesignMPa: r(pcrCdesign / 1e6, 3), bucklingSafetyFactor: r(pcrCdesign / pPa, 4), shellMassKg: r(mCyl, 1) } : null,
      governingCollapsePressureMPa: r(pCollapse / 1e6, 3), estimatedCollapseDepthM: r(pCollapse / (rhoW * G), 1), depthSafetyFactor: r(pCollapse / pPa, 4),
      viewportStressField: { openingRadiusM: aV, method: 'Kirsch small-hole solution in an equibiaxial membrane field: von Mises = sigma_m sqrt(1 + 3 (a/r)^4)', samples: field, edgeUtilization: field[0].utilization, edgeYieldSafetyFactor: r(1 / field[0].utilization, 4) },
      ballastTrim: { vehicleMassKg: r(Wsub, 1), hardDisplacedVolumeM3: r(Vhard, 4), syntacticFoamVolumeM3: r(Math.max(0, foamV), 4), syntacticFoamMassKg: r(Math.max(0, foamV) * rhoFoam, 1), fixedLeadBallastKg: r(fixedBallastKg, 1), vbtTrimAuthorityKg: r((rhoW * v.vbtLiters) / 1000 / 2, 1), seawaterDensityAtDepth: r(rhoDepth, 3), netBuoyancyChangeAtDepthKg: r(buoyGainKg, 2), vbtCanCompensate: Math.abs(buoyGainKg) <= (rhoW * v.vbtLiters) / 1000 / 2 },
      ascent: { dropWeightKg: v.dropWeightKg, netUpwardForceN: r(Fasc, 2), dragCoefficient: Cd, planAreaM2: r(Aplan, 4), terminalVelocityMps: r(vAsc, 4), terminalVelocityMpm: r(vAsc * 60, 2), timeToSurfaceMin: r(v.subDepthM / vAsc / 60, 2) },
      method: 'p = rho g h; Lame thick-wall stresses at the inner fibre; Zoelly p_cr = 2E/sqrt(3(1-nu^2)) (t/R)^2; Windenburg-Trilling p_cr = 2.42E(t/D)^2.5 / ((1-nu^2)^0.75 (L/D - 0.45 sqrt(t/D))).',
      assumptions: ['Sphere buckling knockdown 0.30 (imperfection-sensitive shells), cylinder 0.75; real hulls require class rules (e.g. ABS/DNV underwater vehicle rules) and testing.', v.subMaterial === 'Acrylic' ? 'Acrylic uses short-term compressive yield; ASME PVHO-1 window design uses far lower allowable stresses and specific geometries — this is NOT a PVHO certification. Battery cylinder modelled in Ti-6Al-4V.' : 'Battery/ballast cylinder uses the same alloy as the personnel sphere.', 'Equipment/frame mass = 35% of shell mass; syntactic foam 610 kg/m3 assumed to compress like seawater (no net buoyancy change); seawater bulk modulus 2.34 GPa; ascent drag Cd 0.8 on plan area.']
    };

    // ============ P7 seakeeping
    const m = dispSalt * 1000;
    const A33 = (RHO_SW * Math.PI * B * B * L * Cwp) / 8;
    const C33 = RHO_SW * G * hs.Awp;
    const wnH = Math.sqrt(C33 / (m + A33));
    const kyy = 0.25 * L;
    const I55 = m * kyy * kyy, A55 = A33 * kyy * kyy;
    const C55 = RHO_SW * G * hs.V * Math.max(GMl, 0.01);
    const wnP = Math.sqrt(C55 / (I55 + A55));
    const Croll = 0.373 + 0.023 * (B / T) - 0.043 * (L / 100);
    const Troll = GMf > 0 ? (2 * Croll * B) / Math.sqrt(GMf) : null;
    const wnR = Troll ? (2 * Math.PI) / Troll : null;
    const zH = 0.2, zP = 0.15, zR = 0.05;
    const ws = linspace(0.15, 3.15, 151), hw = 3 / 150;
    let m0w = 0, mH0 = 0, mH4 = 0, mP0 = 0, mR0 = 0;
    const Sw = [], Sh = [], Sp = [], Sr = [];
    for (const om of ws) {
      const k = (om * om) / G, Sv = jonswap(om, v.significantWaveHeightM, v.peakPeriodS, v.jonswapGamma);
      const smith = Math.exp(-k * T * Cm);
      const rH = sdofRao(om, wnH, zH) * smith * Math.abs(sinc((k * L) / 2));
      const rP = sdofRao(om, wnP, zP) * smith * Math.abs(sinc((k * L) / 2));
      const rR = wnR ? sdofRao(om, wnR, zR) * smith * Math.abs(sinc((k * B) / 2)) : 0;
      Sw.push(Sv); Sh.push(rH * rH * Sv); Sp.push(rP * rP * k * k * Sv); Sr.push(rR * rR * k * k * Sv);
    }
    m0w = simpson(Sw, hw); mH0 = simpson(Sh, hw); mH4 = simpson(Sh.map((s, i) => s * ws[i] ** 4), hw); mP0 = simpson(Sp, hw); mR0 = simpson(Sr, hw);
    const accRms = Math.sqrt(mH4);
    const rollRmsDeg = Math.sqrt(mR0) / DEG;
    const Hm = v.mooringHorizontalForceKN * 1000, wl = v.mooringLineWeightNPerM, hM = v.mooringDepthM;
    const sSusp = Math.sqrt(hM * hM + (2 * hM * Hm) / wl);
    const Xspan = (Hm / wl) * Math.asinh((wl * sSusp) / Hm);
    const Ttop = Hm + wl * hM;
    const pillar7 = {
      spectrum: v.jonswapGamma === 1 ? 'Pierson-Moskowitz (JONSWAP gamma = 1)' : 'JONSWAP gamma ' + v.jonswapGamma,
      hsInputM: v.significantWaveHeightM, hsFromSpectrumM: r(4 * Math.sqrt(m0w), 4), peakPeriodS: v.peakPeriodS,
      heaveNaturalPeriodS: r((2 * Math.PI) / wnH, 4), pitchNaturalPeriodS: r((2 * Math.PI) / wnP, 4), rollNaturalPeriodS: Troll ? r(Troll, 4) : null,
      heaveSignificantAmplitudeM: r(2 * Math.sqrt(mH0), 4), pitchSignificantAmplitudeDeg: r((2 * Math.sqrt(mP0)) / DEG, 4), rollSignificantAmplitudeDeg: r(2 * rollRmsDeg, 4),
      rmsVerticalAccelMps2: r(accRms, 5), rmsVerticalAccelG: r(accRms / G, 5), rmsRollDeg: r(rollRmsDeg, 4),
      comfort: { nordforskFerryPassengers: { limitG: 0.05, pass: accRms / G <= 0.05 }, nordforskCruiseLiner: { limitG: 0.02, pass: accRms / G <= 0.02 }, rollFerryLimitDeg: 4, rollPass: rollRmsDeg <= 4 },
      raoSamples: [0.3, 0.5, 0.7, 0.9, 1.1, 1.4, 1.8].map((om) => { const k = (om * om) / G, sm = Math.exp(-k * T * Cm); return { omegaRadS: om, heaveRao: r(sdofRao(om, wnH, zH) * sm * Math.abs(sinc((k * L) / 2)), 4), pitchRaoPerSlope: r(sdofRao(om, wnP, zP) * sm * Math.abs(sinc((k * L) / 2)), 4), rollRaoPerSlope: wnR ? r(sdofRao(om, wnR, zR) * sm * Math.abs(sinc((k * B) / 2)), 4) : null }; }),
      mooring: { model: 'inextensible catenary, line resting on seabed beyond touchdown', horizontalTensionKN: v.mooringHorizontalForceKN, suspendedLengthM: r(sSusp, 3), horizontalSpanM: r(Xspan, 3), topTensionKN: r(Ttop / 1000, 3), fairleadAngleFromHorizontalDeg: r(Math.atan((wl * sSusp) / Hm) / DEG, 3), safetyFactorVsMbl: r((v.mooringMblKN * 1000) / Ttop, 3), passSf18: (v.mooringMblKN * 1000) / Ttop >= 1.8 },
      method: 'Response spectra S_r = |RAO|^2 S_wave integrated by Simpson (0.15-3.15 rad/s); heave & pitch head seas, roll beam seas; single-DOF damped oscillator RAOs with Smith-effect exp(-kT Cm) and length/beam sinc attenuation.',
      assumptions: ['Heave added mass rho pi B^2 L Cwp / 8; pitch radius of gyration 0.25L with proportional added inertia; roll period per IMO IS Code C-coefficient.', 'Damping ratios heave 0.20, pitch 0.15, roll 0.05 (assumed); zero forward speed (no encounter-frequency shift); accelerations at the CG only.', 'NORDFORSK (1987) RMS vertical-acceleration criteria.']
    };

    // ============ P8 hull girder
    const NSg = 81, xg = linspace(-L / 2, L / 2, NSg), hg = L / (NSg - 1);
    const zg = linspace(0, T, 41);
    const Ag = xg.map((x) => 2 * simpson(zg.map((z) => hull.hb((2 * x) / L, z)), T / 40));
    const buoyKNm = Ag.map((a) => (RHO_SW * G * a) / 1000);
    const Wtot = buoyKNm.reduce((s, b, i) => s + b * (i === 0 || i === NSg - 1 ? 0.5 : 1), 0) * hg;
    const xCB = buoyKNm.reduce((s, b, i) => s + b * xg[i] * (i === 0 || i === NSg - 1 ? 0.5 : 1), 0) * hg / Wtot;
    const kLin = (6 * xCB) / L;
    const wKNm = xg.map((x) => { const xi = (2 * x) / L; return (Wtot / L) * ((1 - 0.45 * xi * xi) / 0.85 + kLin * xi); });
    const Q = [0], M = [0];
    for (let i = 1; i < NSg; i++) {
      const q0 = buoyKNm[i - 1] - wKNm[i - 1], q1 = buoyKNm[i] - wKNm[i];
      Q.push(Q[i - 1] + 0.5 * (q0 + q1) * hg);
      M.push(M[i - 1] + 0.5 * (Q[i - 1] + Q[i]) * hg);
    }
    const Mhog = M.map((x) => -x);
    const mswHog = Math.max(0, ...Mhog), mswSag = Math.max(0, ...Mhog.map((x) => -x));
    const Qmax = Math.max(...Q.map(Math.abs));
    const Cw = L < 90 ? 0.0792 * L : (L <= 300 ? 10.75 - ((300 - L) / 100) ** 1.5 : (L <= 350 ? 10.75 : 10.75 - ((L - 350) / 150) ** 1.5));
    const mwHog = 0.19 * Cw * L * L * B * Cb, mwSag = 0.11 * Cw * L * L * B * (Cb + 0.7);
    const qWave = 0.3 * Cw * L * B * (Cb + 0.7);
    const td = v.deckThickMm / 1000, tb = v.bottomThickMm / 1000, tsd = v.sideThickMm / 1000, smear = 1.25;
    const Adk = td * B * smear, Abt = tb * B * smear, Asd = 2 * tsd * Dp;
    const zNA = (Adk * Dp + Asd * Dp / 2) / (Adk + Abt + Asd);
    const Isec = Abt * zNA ** 2 + Adk * (Dp - zNA) ** 2 + (2 * tsd * Dp ** 3) / 12 + Asd * (Dp / 2 - zNA) ** 2;
    const Zdeck = Isec / (Dp - zNA), Zkeel = Isec / zNA;
    const kMat = iacsK(v.yieldMPa);
    const sigPerm = 175 / kMat;
    const Mhog_t = mswHog + mwHog, Msag_t = mswSag + mwSag;
    const Zreq = Math.max(Mhog_t, Msag_t) / (sigPerm * 1000);
    const Zmin = Cw * L * L * B * (Math.max(Cb, 0.6) + 0.7) * kMat * 1e-6;
    const sDeckSag = Msag_t / Zdeck / 1000, sKeelHog = Mhog_t / Zkeel / 1000, sDeckHog = Mhog_t / Zdeck / 1000, sKeelSag = Msag_t / Zkeel / 1000;
    const Es = 206000;
    const euler = (t) => 3.6 * Es * (t / (v.stiffenerSpacingMm / 1000)) ** 2;
    const jo = (sE) => (sE <= v.yieldMPa / 2 ? sE : v.yieldMPa * (1 - v.yieldMPa / (4 * sE)));
    const sEd = euler(td), sEb = euler(tb), sCd = jo(sEd), sCb = jo(sEb);
    const Sna = Adk * (Dp - zNA) + 2 * tsd * (Dp - zNA) ** 2 / 2;
    const tauMax = ((Qmax + qWave) * Sna) / (Isec * 2 * tsd) / 1000;
    const pillar8 = {
      stillWaterHogKNm: r(mswHog, 1), stillWaterSagKNm: r(mswSag, 1), stillWaterShearMaxKN: r(Qmax, 1),
      waveCoefficientC: r(Cw, 4), waveHogKNm: r(mwHog, 1), waveSagKNm: r(mwSag, 1), waveShearKN: r(qWave, 1),
      designHogKNm: r(Mhog_t, 1), designSagKNm: r(Msag_t, 1),
      neutralAxisAboveKeelM: r(zNA, 4), inertiaM4: r(Isec, 5), sectionModulusDeckM3: r(Zdeck, 5), sectionModulusKeelM3: r(Zkeel, 5),
      materialFactorK: r(kMat, 4), permissibleBendingMPa: r(sigPerm, 2), requiredSectionModulusM3: r(Zreq, 5), iacsMinimumSectionModulusM3: r(Zmin, 5),
      sectionModulusPass: Math.min(Zdeck, Zkeel) >= Math.max(Zreq, Zmin),
      stresses: { deckSaggingCompressionMPa: r(sDeckSag, 2), keelHoggingCompressionMPa: r(sKeelHog, 2), deckHoggingTensionMPa: r(sDeckHog, 2), keelSaggingTensionMPa: r(sKeelSag, 2), shearAtNeutralAxisMPa: r(tauMax, 2), permissibleShearMPa: r(110 / kMat, 2) },
      plateBuckling: { deckEulerMPa: r(sEd, 2), deckCriticalMPa: r(sCd, 2), deckUtilization: r(sDeckSag / sCd, 4), bottomEulerMPa: r(sEb, 2), bottomCriticalMPa: r(sCb, 2), bottomUtilization: r(sKeelHog / sCb, 4), pass: sDeckSag <= sCd && sKeelHog <= sCb },
      bendingMomentDiagramKNm: Mhog.filter((_, i) => i % 8 === 0).map((x, i) => ({ xFromMidshipM: r(xg[i * 8], 2), hogPositiveKNm: r(x, 1) })),
      method: 'Still-water shear/moment by double trapezoidal integration of (buoyancy - weight) over 81 stations; wave moments IACS UR S11 (C = 0.0792L below 90 m per common class practice); Euler sigma_E = 3.6E(t/s)^2 with Johnson-Ostenfeld correction.',
      assumptions: ['Weight curve: smooth parabolic distribution with a linear shift so total weight = displacement and LCG = LCB (even keel); real lightship/deadweight distribution not modelled.', 'Midship section idealised as a box girder (deck, bottom, two sides) with longitudinal stiffeners smeared as +25% on deck & bottom plating; no inner bottom/longitudinal bulkheads.', 'Hull girder permissible stress 175/k MPa and shear 110/k MPa (IACS); E = 206 GPa.']
    };

    // ============ P9 decarbonisation
    const Pprop = brakeTotal / 1000 > 0 ? brakeTotal : 1;
    const Pload = Pprop + v.hotelKW;
    const batUse = v.batteryKWh * 0.8 * 0.95;
    const Pfc = Math.min(v.fuelCellKW, Pload), Efc = v.hydrogenKg * 33.33 * 0.5;
    let enduranceH;
    if (Pfc <= 0 || Efc <= 0) enduranceH = batUse / Pload;
    else {
      const tFc = Efc / Pfc;
      const batDrawBoth = Pload - Pfc;
      if (batDrawBoth <= 0) enduranceH = tFc + batUse / Pload;
      else { const tBoth = Math.min(tFc, batUse / batDrawBoth); enduranceH = tBoth + Math.max(0, batUse - batDrawBoth * tBoth) / Pload; }
    }
    const Vkn = Vdes / 0.514444;
    const twa = v.trueWindAngleDeg * DEG;
    const awx = v.trueWindMps * Math.cos(twa) + Vdes, awy = v.trueWindMps * Math.sin(twa);
    const Vapp = Math.hypot(awx, awy), beta = Math.atan2(awy, awx);
    const alpha = 3.0;
    const CL = 2.3 * alpha, CD = 0.6 + 0.1 * alpha * alpha;
    const Arot = v.rotorDiameterM * v.rotorHeightM;
    const qA = 0.5 * RHO_AIR * Vapp * Vapp * Arot;
    const Fx1 = qA * (CL * Math.sin(beta) - CD * Math.cos(beta));
    const Fx = v.rotorCount * Fx1;
    const Pspin = v.rotorCount * 0.012 * alpha ** 3 * 0.5 * RHO_AIR * Arot * Vapp ** 3;
    const rotorSaveKW = (Fx * Vdes) / etaD / 1000 - Pspin / 1000;
    const hoursYr = v.annualSeaDays * 24;
    const engineKWh = Math.max(0, Pload - Math.max(0, rotorSaveKW)) * hoursYr;
    const shoreKWh = batUse * v.annualSeaDays;
    const fcKWh = Math.min(Efc, Pfc * hoursYr);
    const fuelKWh = Math.max(0, engineKWh - shoreKWh - fcKWh);
    const fuelDef = FUELS[v.fuel];
    const fuelT = (fuelKWh * fuelDef.sfoc) / 1e6;
    const co2T = fuelT * fuelDef.cf;
    const distNm = Vkn * hoursYr;
    const ref = CII_REF[v.shipType];
    const gtApprox = (0.2 + 0.02 * Math.log10(L * B * Dp * 0.8)) * L * B * Dp * 0.8;
    const dwtCap = Math.max(1, dispSalt - lightT);
    const capacity = ref.cap === 'GT' ? gtApprox : Math.min(dwtCap, ref.capMax);
    const aRef = ref.split && capacity < ref.split ? ref.aSmall : ref.a, cRef = ref.split && capacity < ref.split ? ref.cSmall : ref.c;
    const ciiRef = aRef * capacity ** -cRef;
    const ciiReq = (1 - CII_Z[v.ciiYear] / 100) * ciiRef;
    const ciiAtt = (co2T * 1e6) / (capacity * distNm);
    const ratio = ciiAtt / ciiReq;
    const rating = ratio <= ref.dd[0] ? 'A' : ratio <= ref.dd[1] ? 'B' : ratio <= ref.dd[2] ? 'C' : ratio <= ref.dd[3] ? 'D' : 'E';
    const pillar9 = {
      propulsionBrakeKW: r(Pprop, 2), totalElectricLoadKW: r(Pload, 2),
      battery: { nameplateKWh: v.batteryKWh, usableKWh: r(batUse, 2), fuelCellKW: v.fuelCellKW, hydrogenKg: v.hydrogenKg, hydrogenElectricKWh: r(Efc, 1), zeroEmissionEnduranceH: r(enduranceH, 4), rangeNm: r(enduranceH * Vkn, 3), speedKn: r(Vkn, 3) },
      rotor: { count: v.rotorCount, apparentWindMps: r(Vapp, 4), apparentWindAngleDeg: r(beta / DEG, 3), spinRatio: alpha, liftCoeff: r(CL, 3), dragCoeff: r(CD, 3), thrustKN: r(Fx / 1000, 4), spinPowerKW: r(Pspin / 1000, 3), netSavingKW: r(rotorSaveKW, 3), savingPctOfPropulsion: r((100 * rotorSaveKW) / Pprop, 3) },
      cii: { shipType: v.shipType, capacityBasis: ref.cap, capacity: r(capacity, 1), fuel: v.fuel, annualFuelT: r(fuelT, 2), annualCo2T: r(co2T, 2), annualDistanceNm: r(distNm, 1), attainedGPerCapNm: r(ciiAtt, 4), referenceGPerCapNm: r(ciiRef, 4), reductionFactorZPct: CII_Z[v.ciiYear], requiredGPerCapNm: r(ciiReq, 4), attainedToRequired: r(ratio, 4), rating, ratingBoundaries: ref.dd },
      method: 'Endurance from usable battery energy plus fuel-cell energy at design speed; Flettner thrust = q A (CL sin(beta) - CD cos(beta)); CII = annual CO2 / (capacity x distance), required = (1 - Z/100) a Capacity^-c.',
      assumptions: ['Battery DoD 80%, round-trip 95%; PEM fuel cell 50% on H2 LHV 33.33 kWh/kg; one full shore charge per sea day credited in CII energy.', 'Rotor at spin ratio 3 with assumed CL = 2.3 alpha, CD = 0.6 + 0.1 alpha^2, spin power coefficient 0.012 alpha^3 (indicative +-30%).', 'CII parameters encoded from MEPC.353(78)/354(78) for the six offered types; GT approximated from moulded volume; SFOC MGO 190 / HFO 180 / LNG 160 / methanol 400 g/kWh; CII legally applies to ships >= 5000 GT — indicative for smaller craft.']
    };

    const pillar10 = {
      bomSource, items: items.map((it) => ({ name: it.name, massT: r(it.massT, 3), lcgM: r(it.lcgM, 4), vcgM: r(it.vcgM, 4), momentLongTm: r(it.massT * it.lcgM, 2), momentVertTm: r(it.massT * it.vcgM, 2) })),
      totalMassT: r(Wsum, 3), lightshipT: r(lightT, 3), deadweightT: r(Wsum - lightT, 3), kgM: r(kgBom, 4), lcgFromMidshipM: r(lcgBom, 4),
      displacementBalanceT: r(Wsum - dispSalt, 3), trimByStemCm: r(trimCm, 3), mcrKW: r(mcrKW, 1),
      method: 'Mass-moment summation: KG = sum(m*vcg)/sum(m), LCG = sum(m*lcg)/sum(m); trim = W (LCG - LCB) / MCT1cm.',
      assumptions: v.bomItems.length ? ['Caller BOM items are used as the complete loading condition.'] : ['Steel: Watson-Gilfillan W = 0.032 E^1.36 (1 + 0.5(Cb_0.8D - 0.7)), KG by Kupras; outfit 0.28 t/m2 of L*B at D + 1 m; machinery 0.72 MCR^0.78 at 0.17T + 0.36D (ships >= 50 m).', 'Below 50 m LWL the estimates blend linearly (to 30 m) into light-craft values: structure 45% of the steel formula (aluminium/FRP), outfit 0.12 t/m2, machinery 6 kg/kW.', 'Deadweight lumped at 0.5 D above keel and placed longitudinally for even keel (LCG = LCB, limited to +-0.35 L; residual trim reported) — parametric estimate, replace with bomItems for a real loading condition.']
    };

    const glbOk = glbCheck.valid;
    const cbErr = Math.abs(Cb - v.blockCoeff);
    const gmSlopeOk = Math.abs(gmFromSlope - GMf) <= Math.max(0.06, 0.12 * Math.abs(GMf));
    const hsOk = Math.abs(4 * Math.sqrt(m0w) - v.significantWaveHeightM) / v.significantWaveHeightM < 0.12;
    // key order = narration priority (chat context windows may truncate the receipt after a few hundred characters)
    const summary = {
      displacementSaltT: r(dispSalt, 2), gmFluidM: r(GMf, 4), gzMaxM: r(gmaxRec.gzM, 4), imoIntactPass: imo.every((c) => c.pass),
      totalResistanceKN: r(resDes.Rt / 1000, 2), brakePowerKW: r(brakeTotal, 1), propEta0: r(opt.eta0, 4), designSpeedKn: r(Vdes / 0.514444, 2),
      cb: r(Cb, 4), cp: r(Cp, 4), cwp: r(Cwp, 4), kgM: r(KG, 3), subDepthM: v.subDepthM, sphereYieldSf: r(mat.yieldPa / vmS, 3), collapseDepthM: r(pCollapse / (rhoW * G), 0),
      heavePeriodS: r((2 * Math.PI) / wnH, 3), designHogKNm: r(Mhog_t, 0), ciiRating: rating, zeroEmissionRangeNm: r(enduranceH * Vkn, 2), glbBytes: glbBuilt.glb.length, mode: v.mode
    };
    const domainVerified = glbOk && cbErr < 0.005 && gmSlopeOk && hsOk && hs.V > 0 && GMf > 0 && resDes.Rt > 0 && opt.eta0 > 0 && opt.eta0 < 1;
    const all = { summary, pillar1_hullForm: pillar1, pillar2_hydrostatics: pillar2, pillar3_stability: pillar3, pillar4_pressureHull: pillar4, pillar5_resistance: pillar5, pillar6_propeller: pillar6, pillar7_seakeeping: pillar7, pillar8_hullGirder: pillar8, pillar9_decarbonization: pillar9, pillar10_weightsCg: pillar10 };
    const pick = { hull: ['pillar1_hullForm'], hydrostatics: ['pillar2_hydrostatics'], stability: ['pillar3_stability'], pressureHull: ['pillar4_pressureHull'], resistance: ['pillar5_resistance'], propeller: ['pillar6_propeller'], seakeeping: ['pillar7_seakeeping'], structure: ['pillar8_hullGirder'], decarbonization: ['pillar9_decarbonization'], weights: ['pillar10_weightsCg'] }[v.mode];
    const selected = pick ? Object.fromEntries([['summary', summary], ...pick.map((k) => [k, all[k]])]) : all;
    return { ...selected, domainVerified };
    /* </domain-body> */
  })();
  if (!domainResult || typeof domainResult !== 'object' || domainResult.__invalid || !allFinite(domainResult)) {
    return { ok: false, ...head, errorCode: 'DOMAIN_INFEASIBLE_INPUT', validationErrors: [{ field: '*', reason: (domainResult && domainResult.__invalid) || 'non-finite result for these inputs' }], expectedInputs: SKU_META.inputConstraints, domainVerified: false };
  }
  const measuredLatencyMs = +(performance.now() - t0).toFixed(4);
  return { ok: true, ...head, summary: domainResult.summary, measuredLatencyMs, inputsUsed: v, ...(chk.defaultsApplied.length ? { defaultsApplied: chk.defaultsApplied } : {}), ...domainResult };
}
