// PROVADIA v72.0.0 — Section 18 Catalog & 500-Module Deterministic Registry
// Lane 16: SUITE-AGRI-WATER-500 (#256-#260, AW1-01..AW5-100, MOD-10677..MOD-11176)
// Exact BigInt integer cents | Zero legacy cloud dependencies | Zero personal names
// Sole Credit: A PROVADIA Production. | Public Identity: Citizen Passport

export const FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL';
export const SIGN_ALLOWED = false;
export const CUSTOM_BRIDGE_FROZEN = true;
export const STRICT_MODULE_BOUNDARY = true;
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';
export const PUBLIC_IDENTITY_BADGE = 'Citizen Passport';

export const AI_SURFER_7_STAGES = Object.freeze([
  'PRESENT',
  'AWAKEN',
  'SEPARATE',
  'REVEAL',
  'EXPLAIN',
  'DEMONSTRATE',
  'REASSEMBLE',
]);

export const LANE_META = Object.freeze({
  laneId: 16,
  name: 'lane16_agri_water_500',
  section: 18,
  megaBundleCode: 'SUITE-AGRI-WATER-500',
  suites: Object.freeze([256, 260]),
  softwareIds: Object.freeze([256, 257, 258, 259, 260]),
  sequentialModuleRange: Object.freeze(['MOD-10677', 'MOD-11176']),
  suiteCount: 5,
  modulesPerSuite: 100,
  moduleCount: 500,
  track: 'NON_WEB3',
  regime: 'REGIME_A_4RAIL',
  recurringCloudBurnMonthlyUsdCents: '0',
  strictModuleBoundary: true,
  checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
  signAllowed: SIGN_ALLOWED,
  customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
  publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
  credit: SOLE_PRODUCTION_CREDIT,
});

export const SUITES_REGISTRY = Object.freeze([
  Object.freeze({
    softwareId: 256,
    code: 'SUITE-AGRI-IRRIGATION-100',
    suiteCode: 'SUITE-AGRI-IRRIGATION-100',
    modulePrefix: 'AW1',
    moduleRange: 'AW1-01..AW1-100',
    sequentialRange: 'MOD-10677..MOD-10776',
    firstSequentialNumber: 10677,
    lastSequentialNumber: 10776,
    moduleCount: 100,
    valuationBand: '$1M-$10M',
    title: 'SUITE-AGRI-IRRIGATION-100 ($1M-$10M FAO-56 Penman-Monteith Evapotranspiration, Drip Manifold Hydraulics & Christiansen Uniformity)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '399900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '359910',
    driveVideoSkin: Object.freeze({
      fileName: '111_LANDING_CONCEPT_VIDEO_2026-12-07.mp4',
      driveFileId: '1eif5dzkJ2wgeXwRAzutptIiuw5UsLjoi',
      driveUrl: 'https://drive.google.com/file/d/1eif5dzkJ2wgeXwRAzutptIiuw5UsLjoi/view',
      sizeLabel: '27.4 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 257,
    code: 'SUITE-AGRI-DESAL-RO-100',
    suiteCode: 'SUITE-AGRI-DESAL-RO-100',
    modulePrefix: 'AW2',
    moduleRange: 'AW2-01..AW2-100',
    sequentialRange: 'MOD-10777..MOD-10876',
    firstSequentialNumber: 10777,
    lastSequentialNumber: 10876,
    moduleCount: 100,
    valuationBand: '$10M-$100M',
    title: 'SUITE-AGRI-DESAL-RO-100 ($10M-$100M Seawater Reverse Osmosis Flux, Osmotic Pressure & Isobaric PX-ERD Specific Energy Solver)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '899910',
    driveVideoSkin: Object.freeze({
      fileName: 'WORLD03_LIVING_MINT_ENTRANCE_2026-11-30.mp4',
      driveFileId: '1Puq_KL6shpLFkcKK46S6G2VcoLVViXBS',
      driveUrl: 'https://drive.google.com/file/d/1Puq_KL6shpLFkcKK46S6G2VcoLVViXBS/view',
      sizeLabel: '13.8 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 258,
    code: 'SUITE-AGRI-SOIL-NPK-100',
    suiteCode: 'SUITE-AGRI-SOIL-NPK-100',
    modulePrefix: 'AW3',
    moduleRange: 'AW3-01..AW3-100',
    sequentialRange: 'MOD-10877..MOD-10976',
    firstSequentialNumber: 10877,
    lastSequentialNumber: 10976,
    moduleCount: 100,
    valuationBand: '$100M-$1B',
    title: 'SUITE-AGRI-SOIL-NPK-100 ($100M-$1B Exact BigInt Root-Zone NPK Elemental Mass-Balance & Mitscherlich-Baule Agronomy Yield)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '1999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '1799910',
    driveVideoSkin: Object.freeze({
      fileName: 'GUARDIAN_FILM_SHOWCASE_001_Living_Ancient_Book.mp4',
      driveFileId: '12xb70H22sexs-ApPxiU4VhCsmfifXNUc',
      driveUrl: 'https://drive.google.com/file/d/12xb70H22sexs-ApPxiU4VhCsmfifXNUc/view',
      sizeLabel: '5.1 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 259,
    code: 'SUITE-AGRI-SILO-JANSSEN-100',
    suiteCode: 'SUITE-AGRI-SILO-JANSSEN-100',
    modulePrefix: 'AW4',
    moduleRange: 'AW4-01..AW4-100',
    sequentialRange: 'MOD-10977..MOD-11076',
    firstSequentialNumber: 10977,
    lastSequentialNumber: 11076,
    moduleCount: 100,
    valuationBand: '$1B-$10B',
    title: 'SUITE-AGRI-SILO-JANSSEN-100 ($1B-$10B EN 1991-4 Grain-Silo Janssen Exponential Wall Pressure, Friction & Hoop Buckling FoS)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '3499900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '3149910',
    driveVideoSkin: Object.freeze({
      fileName: 'WORLD03_MINT_SCENE3_PRESS_STRIKES_2026-11-30.mp4',
      driveFileId: '1-BqiRiunjs7iC7k_WuCkcrJvqsUraR2u',
      driveUrl: 'https://drive.google.com/file/d/1-BqiRiunjs7iC7k_WuCkcrJvqsUraR2u/view',
      sizeLabel: '14.6 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 260,
    code: 'SUITE-AGRI-COLDCHAIN-100',
    suiteCode: 'SUITE-AGRI-COLDCHAIN-100',
    modulePrefix: 'AW5',
    moduleRange: 'AW5-01..AW5-100',
    sequentialRange: 'MOD-11077..MOD-11176',
    firstSequentialNumber: 11077,
    lastSequentialNumber: 11176,
    moduleCount: 100,
    valuationBand: '$10B-$100B',
    title: 'SUITE-AGRI-COLDCHAIN-100 ($10B-$100B ASHRAE Cold-Chain Moist-Air Psychrometrics, Produce Respiration & Vapor-Compression COP)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '4999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '4499910',
    driveVideoSkin: Object.freeze({
      fileName: 'WORLD03_MINT_SCENE2_MINT_HALL_2026-11-30.mp4',
      driveFileId: '1k-iIB-16PnecHmKW3qqh7tIq-ktTo_Jl',
      driveUrl: 'https://drive.google.com/file/d/1k-iIB-16PnecHmKW3qqh7tIq-ktTo_Jl/view',
      sizeLabel: '13.9 MB',
      resolution: '1080p MP4',
    }),
  }),
]);

export const MEGA_BUNDLE = Object.freeze({
  bundleCode: 'SUITE-AGRI-WATER-500',
  code: 'SUITE-AGRI-WATER-500',
  title: 'SUITE-AGRI-WATER-500 (All-5 FAO-56 Precision Irrigation, SWRO Desalination PX-ERD, BigInt Soil NPK, EN 1991-4 Grain Silo & ASHRAE Cold-Chain 500-Module MEGA Bundle)',
  softwareIds: Object.freeze([256, 257, 258, 259, 260]),
  suiteCount: 5,
  moduleCount: 500,
  track: 'NON_WEB3',
  regime: 'REGIME_A_4RAIL',
  sumIndividualRetailUsdCents: '11899500',
  bundleRetailUsdCents: '9999900',
  bundleSavingsUsdCents: '1899600',
  coinDiscountBps: '1000',
  bundleCoinUsdCents: '8999910',
  checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
  signAllowed: SIGN_ALLOWED,
  customBridgeFrozen: CUSTOM_BRIDGE_FROZEN,
  publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
  credit: SOLE_PRODUCTION_CREDIT,
});

// 10 distinct engineering clusters per suite x 5 suites = 50 domain clusters x 10 specialized roles = 500 unique modules
const SUITE_CLUSTER_BLUEPRINTS = Object.freeze({
  256: Object.freeze([
    { domain: 'FAO-56 Penman-Monteith Arid Row-Crop Evapotranspiration Demand', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'FAO-56 Penman-Monteith / ISO 9261' },
    { domain: 'Subsurface Drip Lateral Darcy-Weisbach Friction & Head Profile', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'ASABE EP405.1 / ISO 9261 Drip Lateral' },
    { domain: 'Pressure-Compensating Orchard Emitter Christiansen Uniformity', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'ASAE S436.1 / Christiansen CU Gate' },
    { domain: 'Sloped Vineyard Micro-Drip Manifold Elevation & Barb Loss Twin', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'FAO-56 / ASABE EP458 Micro-Irrigation' },
    { domain: 'Protected Greenhouse Hydroponic Drip-Line Volumetric Balancer', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'ISO 9261 Greenhouse Micro-Drip' },
    { domain: 'Citrus Grove Dual-Lateral Submain Split & Low-Quarter DU Solver', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'ASABE EP405.1 Low-Quarter Uniformity' },
    { domain: 'High-VPD Desert Alfalfa Deficit-Irrigation Runtime Scheduler', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'FAO-56 Dual Crop Coefficient ETc' },
    { domain: 'Turbulent Labyrinth Tape Emitter Exponent & Reynolds Flow Audit', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'ISO 9261 Emitter Exponent Discharge' },
    { domain: 'Broadacre Cotton Subsurface Drip Tape Energy & Flow Conservation', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'ASABE EP405.1 / FAO-56 Cotton Block' },
    { domain: 'Regional Irrigation District Submain Pressure-Regulated Seal', engineFamily: 'PRECISION_IRRIGATION_HYDRAULICS', standardRef: 'FAO-56 / ISO 9261 District Audit' },
  ]),
  257: Object.freeze([
    { domain: 'Atlantic 35 g/L SWRO Spiral-Wound Permeate Flux & Osmotic Solver', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'ASTM D4194 SWRO Solution-Diffusion' },
    { domain: 'Mediterranean 38.5 g/L High-Rejection Two-Pass Potable RO Train', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'WHO Potable Water / ASTM D4516 RO' },
    { domain: 'Red Sea 41 g/L High-Pressure SWRO Concentration Polarization Twin', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'SWRO van \'t Hoff Osmotic Equilibrium' },
    { domain: 'Arabian Gulf 43 g/L Warm-Feed SWRO Brine Mass-Balance Verifier', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'ASTM D4194 High-Salinity SWRO' },
    { domain: 'Isobaric Rotary Ceramic PX-ERD Brine Pressure Recovery Loop', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'Isobaric PX-ERD Exergy & SEC Standard' },
    { domain: 'Agricultural Brackish-to-Seawater Blending Permeate Flux Optimizer', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'FAO-29 Irrigation Water Salinity RO' },
    { domain: 'Coastal Mega-Desalination 8-Inch Vessel Array Net Driving Pressure', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'ASTM D4516 8-Inch SWRO Vessel Array' },
    { domain: 'Split-Feed High-Pressure Pump & Booster VFD Specific Energy Audit', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'IEC 60034 VFD / Isobaric PX-ERD SEC' },
    { domain: 'Gibbs Minimum Separation Energy & Second-Law Exergetic Benchmark', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'Thermodynamic Gibbs Desalination Limit' },
    { domain: 'Sovereign Coastal Water-Grid Desalination Salt Conservation Seal', engineFamily: 'SWRO_DESALINATION_FLUX_ERD', standardRef: 'WHO Drinking-Water / SWRO Mass Balance' },
  ]),
  258: Object.freeze([
    { domain: 'Winter Wheat Root-Zone BigInt NPK Milligram Ledger & Yield Twin', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'EU 91/676/EEC / Mitscherlich-Baule NPK' },
    { domain: 'Irrigated Grain Maize Split-Nitrogen Fertigation & Leaching Gate', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'FAO Fertilizer NPK Balance & WHO NO3' },
    { domain: 'High-Yield Potato Tuber Potassium-Phosphorus Baule Response Curve', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'Mitscherlich-Baule Multi-Nutrient Law' },
    { domain: 'Legume-Soybean Biological N-Mineralization & Root-Zone Balance', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'ISO 11261 Soil Nitrogen Mass Balance' },
    { domain: 'Paddy & Aerobic Rice Ammonia Volatilization & NPK Conservation', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'IPCC Tier-2 Volatilization / NPK Ledger' },
    { domain: 'Nitrate Vulnerable Zone Aquifer Percolation & 50 mg/L NO3 Audit', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'EU Nitrates Directive 91/676/EEC Gate' },
    { domain: 'Sugar Beet & Oilseed Canola Deep-Root Nutrient Uptake Verifier', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'Mitscherlich-Baule Agronomy Sufficiency' },
    { domain: 'Perennial Orchard Drip-Fertigation Elemental mg/ha Audit Trail', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'FAO Fertigation Elemental NPK Ledger' },
    { domain: 'Precision Variable-Rate Prescription NPK Pool Closure Engine', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'ISO 19156 Precision Agronomy Mass Gate' },
    { domain: 'Watershed Catchment Agronomy NPK Conservation & Compliance Seal', engineFamily: 'SOIL_NPK_BIGINT_MASS_BALANCE', standardRef: 'WHO / US EPA Nitrate & BigInt NPK Seal' },
  ]),
  259: Object.freeze([
    { domain: 'EN 1991-4 Slender Hard-Wheat Cylindrical Silo Janssen Pressure', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1991-4 Annex E Wheat Silo Actions' },
    { domain: 'Export Terminal Dent-Maize Steel Bin Discharge Overpressure Twin', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1991-4 Clause 5.2 Discharge Factor Ch' },
    { domain: 'Malting Barley Brewery Silo Wall-Friction Vertical Load Partition', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1991-4 Analytical Vertical Equilibrium' },
    { domain: 'Soybean Meal & Oilseed Storage Bin Hoop Tension & Joint Audit', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1993-1-6 / EN 1993-4-1 Silo Hoop Stress' },
    { domain: 'EN 1993-1-6 Corrugated & Smooth Steel Shell Meridional Buckling', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1993-1-6 Shell Buckling Limit State' },
    { domain: 'Paddy Rice & Sorghum Intermediate-Slenderness Bin Pressure Solver', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1991-4 Intermediate Aspect Ratio Silo' },
    { domain: 'Port Grain Elevator Battery Base-Ring & Floor Slab Load Splits', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1991-4 Floor vs Wall Friction Split' },
    { domain: 'Sunflower & Canola Low-Density Particulate Wall Traction Analyzer', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1991-4 Annex E Particulate Properties' },
    { domain: 'Strategic National Grain Reserve S355/S420 Shell Thickness Gate', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1991-4 Class 3 Silo Structural Gate' },
    { domain: 'Continental Grain Terminal Janssen Equilibrium & Buckling Seal', engineFamily: 'GRAIN_SILO_JANSSEN_EN1991', standardRef: 'EN 1991-4 & EN 1993-1-6 Formal Seal' },
  ]),
  260: Object.freeze([
    { domain: 'ASHRAE Controlled-Atmosphere Apple Vault Moist-Air Psychrometrics', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ASHRAE Fundamentals Ch. 1 Magnus-Tetens' },
    { domain: 'Soft-Berry & Cherry Pre-Cooler High-RH Dew-Point & Vital Heat', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ASHRAE Refrigeration Ch. 19 Produce Heat' },
    { domain: 'Tropical Banana & Mango Ripening Room Respiration & Latent Load', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ASHRAE Respiration Q10 & Enthalpy Balance' },
    { domain: 'Deep-Freeze -24C Protein & Seed Vault Sub-Zero Frost-Point Twin', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ASHRAE Sub-Zero Ice-Vapor Magnus-Tetens' },
    { domain: 'Cold-Storage Loading-Dock Door Infiltration & Condensate Solver', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ASHRAE Refrigeration Air-Exchange Load' },
    { domain: 'PIR-Insulated Agro-Logistics Hub Envelope Conduction & COP Twin', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ISO 23953 / ASHRAE Envelope Thermal Load' },
    { domain: 'Leafy-Greens Vacuum & Forced-Air Hydrocooler Enthalpy Extractor', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ASHRAE Ch. 28 Pre-Cooling Psychrometrics' },
    { domain: 'Potato & Onion Curing Cellar Evaporative Moisture & Heat Ledger', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ASHRAE Root-Crop Storage Psychrometrics' },
    { domain: 'Ammonia NH3 Two-Stage Vapor-Compression Carnot Second-Law Audit', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'IIAR-2 / ASHRAE Carnot-Bounded Cycle COP' },
    { domain: 'Global Reefer Port Cold-Chain Psychrometric & First-Law Seal', engineFamily: 'COLDCHAIN_PSYCHROMETRICS_ASHRAE', standardRef: 'ISO 1496-2 Reefer & ASHRAE Thermal Seal' },
  ]),
});

const MODULE_OPERATION_ROLES = Object.freeze([
  'Nominal Design Point Synthesis',
  'Boundary Envelope & Sensitivity Audit',
  'Peak Seasonal Climate Stress Case',
  'Mass & Energy Conservation Verifier',
  'SCADA Sensor Calibration Vector',
  'Real-Time Telemetry Plausibility Filter',
  'Degraded-Mode Partial-Load Margin Check',
  'Regulatory Compliance & Safety Gate',
  'Multi-Zone Parametric Digital-Twin Sweep',
  'Formal Invariant Seal & Audit Report',
]);

const ENGINE_INVARIANTS = Object.freeze({
  PRECISION_IRRIGATION_HYDRAULICS: 'EXACT_EMITTER_FLOW_SUM_EQUALS_INLET_AND_CU_GE_85_PCT',
  SWRO_DESALINATION_FLUX_ERD: 'EXACT_SALT_MASS_CONSERVATION_AND_SEC_ABOVE_GIBBS_MINIMUM',
  SOIL_NPK_BIGINT_MASS_BALANCE: 'EXACT_BIGINT_MG_HA_NPK_LEDGER_IDENTITY_AND_NITRATE_COMPLIANCE',
  GRAIN_SILO_JANSSEN_EN1991: 'EXACT_JANSSEN_ANALYTICAL_VERTICAL_WEIGHT_EQUILIBRIUM_AND_SHELL_FOS',
  COLDCHAIN_PSYCHROMETRICS_ASHRAE: 'EXACT_PSYCHROMETRIC_DEWPOINT_FIRST_LAW_LOAD_AND_CARNOT_COP_BOUND',
});

function buildDefaultInputForModule(softwareId, slot, engineFamily) {
  const roleIdx = (slot - 1) % 10; // 0..9
  const clusterIdx = Math.floor((slot - 1) / 10); // 0..9

  switch (engineFamily) {
    case 'PRECISION_IRRIGATION_HYDRAULICS':
      return Object.freeze({
        tempMeanC: Number((21.0 + clusterIdx * 1.3 + (roleIdx % 4) * 0.8).toFixed(2)),
        relativeHumidityPct: 36 + ((clusterIdx * 3 + roleIdx * 2) % 34),
        windSpeed2mMs: Number((1.5 + (roleIdx % 5) * 0.35 + (clusterIdx % 3) * 0.2).toFixed(2)),
        netRadiationMjM2Day: Number((15.2 + clusterIdx * 0.75 + (roleIdx % 4) * 0.55).toFixed(2)),
        elevationM: 50 + clusterIdx * 65 + roleIdx * 15,
        cropKc: Number((0.88 + (clusterIdx % 5) * 0.07 + (roleIdx % 3) * 0.03).toFixed(3)),
        fieldAreaHa: 10 + clusterIdx * 6 + roleIdx * 2,
        lateralsPerHa: 125 + (clusterIdx % 4) * 15,
        inletHeadM: Number((15.0 + (clusterIdx % 4) * 1.8 + (roleIdx % 3) * 0.9).toFixed(2)),
        emitterCount: 40 + (clusterIdx % 4) * 5 + (roleIdx % 3) * 2,
        emitterSpacingM: Number((0.40 + (roleIdx % 4) * 0.05).toFixed(2)),
        lateralInnerDiameterMm: 16 + (clusterIdx % 3) * 2,
        pipeRoughnessMm: 0.0015,
        barbLocalLossK: Number((0.10 + (roleIdx % 3) * 0.02).toFixed(3)),
        lateralSlopeMPerM: Number((((roleIdx % 5) - 2) * 0.001).toFixed(4)),
        emitterKdLph: Number((0.95 + (clusterIdx % 4) * 0.08).toFixed(3)),
        emitterExponentX: Number((0.18 + (clusterIdx % 5) * 0.07).toFixed(3)),
      });

    case 'SWRO_DESALINATION_FLUX_ERD': {
      const feedSalinityGL = Number((33.5 + clusterIdx * 0.95 + (roleIdx % 3) * 0.25).toFixed(3));
      const recoveryRatio = Number((0.40 + (roleIdx % 5) * 0.015).toFixed(4));
      const feedPressureBar = Number((63.0 + clusterIdx * 1.4 + (roleIdx % 4) * 1.1).toFixed(2));
      return Object.freeze({
        feedFlowM3H: 320 + clusterIdx * 55 + roleIdx * 18,
        feedSalinityGL,
        recoveryRatio,
        feedTempC: Number((20.0 + (clusterIdx % 5) * 2.0 + (roleIdx % 3) * 0.8).toFixed(2)),
        feedPressureBar,
        saltRejection: Number((0.9970 + (roleIdx % 4) * 0.0004).toFixed(5)),
        concentrationPolarizationFactor: Number((1.04 + (roleIdx % 3) * 0.01).toFixed(3)),
        waterPermeabilityLmhBar: Number((0.58 + (clusterIdx % 4) * 0.03).toFixed(3)),
        vesselPressureDropBar: Number((1.05 + (roleIdx % 3) * 0.12).toFixed(2)),
        permeateBackpressureBar: 1.0,
        intakeBoostPressureBar: 2.5,
        pxEfficiency: Number((0.955 + (roleIdx % 4) * 0.005).toFixed(4)),
        hppPumpEfficiency: Number((0.85 + (clusterIdx % 3) * 0.01).toFixed(3)),
        boosterPumpEfficiency: 0.82,
        motorVfdEfficiency: 0.96,
      });
    }

    case 'SOIL_NPK_BIGINT_MASS_BALANCE': {
      const nInitMg = BigInt(58_000_000 + clusterIdx * 3_500_000 + roleIdx * 1_200_000);
      const nFertMg = BigInt(130_000_000 + clusterIdx * 5_000_000 + roleIdx * 2_000_000);
      const nMinMg = BigInt(24_000_000 + (clusterIdx % 5) * 3_000_000);
      const nUptakeMg = BigInt(152_000_000 + clusterIdx * 4_500_000 + roleIdx * 1_500_000);
      const nLeachMg = BigInt(9_500_000 + (roleIdx % 5) * 900_000);
      const nVolMg = BigInt(8_000_000 + (clusterIdx % 4) * 850_000);

      const pInitMg = BigInt(28_000_000 + clusterIdx * 1_800_000 + roleIdx * 600_000);
      const pFertMg = BigInt(36_000_000 + clusterIdx * 1_500_000 + roleIdx * 700_000);
      const pMinMg = BigInt(6_500_000 + (roleIdx % 4) * 500_000);
      const pUptakeMg = BigInt(31_000_000 + clusterIdx * 1_200_000 + roleIdx * 500_000);
      const pLeachMg = BigInt(550_000 + (roleIdx % 4) * 80_000);

      const kInitMg = BigInt(98_000_000 + clusterIdx * 4_200_000 + roleIdx * 1_500_000);
      const kFertMg = BigInt(84_000_000 + clusterIdx * 3_000_000 + roleIdx * 1_200_000);
      const kMinMg = BigInt(13_000_000 + (clusterIdx % 4) * 1_100_000);
      const kUptakeMg = BigInt(122_000_000 + clusterIdx * 3_500_000 + roleIdx * 1_300_000);
      const kLeachMg = BigInt(5_200_000 + (roleIdx % 4) * 400_000);

      return Object.freeze({
        nInitialMgHa: nInitMg.toString(),
        nFertilizerMgHa: nFertMg.toString(),
        nMineralizedMgHa: nMinMg.toString(),
        nCropUptakeMgHa: nUptakeMg.toString(),
        nLeachedMgHa: nLeachMg.toString(),
        nVolatilizedMgHa: nVolMg.toString(),
        pInitialMgHa: pInitMg.toString(),
        pFertilizerMgHa: pFertMg.toString(),
        pMineralizedMgHa: pMinMg.toString(),
        pCropUptakeMgHa: pUptakeMg.toString(),
        pLeachedMgHa: pLeachMg.toString(),
        pVolatilizedMgHa: '0',
        kInitialMgHa: kInitMg.toString(),
        kFertilizerMgHa: kFertMg.toString(),
        kMineralizedMgHa: kMinMg.toString(),
        kCropUptakeMgHa: kUptakeMg.toString(),
        kLeachedMgHa: kLeachMg.toString(),
        kVolatilizedMgHa: '0',
        nBauleKgHa: 44 + (clusterIdx % 4),
        pBauleKgHa: 17 + (clusterIdx % 3),
        kBauleKgHa: 37 + (clusterIdx % 4),
        potentialMaxYieldTonnesHa: Number((10.5 + clusterIdx * 0.45 + (roleIdx % 4) * 0.25).toFixed(2)),
        drainageDepthMm: 175 + (clusterIdx % 5) * 12 + (roleIdx % 3) * 8,
      });
    }

    case 'GRAIN_SILO_JANSSEN_EN1991': {
      const diameterM = Number((8.5 + clusterIdx * 1.1 + (roleIdx % 3) * 0.5).toFixed(2));
      const grainHeightM = Number((20.0 + clusterIdx * 1.9 + (roleIdx % 4) * 1.2).toFixed(2));
      // Scale wall thickness cleanly with diameter and height to guarantee EN 1993-1-6 hoop & buckling FoS > 1.5
      const wallThicknessMm = Number((9.5 + clusterIdx * 1.15 + (roleIdx % 4) * 0.45).toFixed(2));
      return Object.freeze({
        diameterM,
        grainHeightM,
        unitWeightKnM3: Number((7.2 + (clusterIdx % 5) * 0.32 + (roleIdx % 3) * 0.12).toFixed(3)),
        wallFrictionMu: Number((0.34 + (clusterIdx % 4) * 0.025 + (roleIdx % 3) * 0.01).toFixed(3)),
        lateralPressureRatioK: Number((0.50 + (clusterIdx % 4) * 0.02).toFixed(3)),
        dischargeFactorCh: 1.15,
        dischargeFactorCw: 1.10,
        wallThicknessMm,
        steelYieldMpa: clusterIdx >= 7 ? 420 : 355,
        jointEfficiency: 0.90,
      });
    }

    case 'COLDCHAIN_PSYCHROMETRICS_ASHRAE':
    default: {
      const isDeepFreeze = clusterIdx === 3;
      const roomTempC = isDeepFreeze
        ? Number((-24.0 + (roleIdx % 5) * 1.0).toFixed(2))
        : Number((0.5 + (clusterIdx % 6) * 1.8 + (roleIdx % 4) * 0.4).toFixed(2));
      return Object.freeze({
        roomTempC,
        roomRelativeHumidityPct: isDeepFreeze ? 82 + (roleIdx % 5) * 2 : 88 + (roleIdx % 5) * 2,
        ambientTempC: Number((27.0 + (clusterIdx % 5) * 2.2 + (roleIdx % 4) * 1.1).toFixed(2)),
        ambientRelativeHumidityPct: 54 + ((clusterIdx * 4 + roleIdx * 3) % 30),
        atmosphericPressureKpa: 101.325,
        roomVolumeM3: 4800 + clusterIdx * 650 + roleIdx * 220,
        envelopeAreaM2: 1750 + clusterIdx * 180 + roleIdx * 65,
        envelopeUValueWm2K: isDeepFreeze ? 0.13 : Number((0.16 + (roleIdx % 4) * 0.015).toFixed(3)),
        airChangesPerDay: Number((2.6 + (roleIdx % 5) * 0.35).toFixed(2)),
        storedProduceTonnes: 520 + clusterIdx * 75 + roleIdx * 25,
        baseRespirationWPerTonneAt0C: isDeepFreeze ? 0.0 : Number((14.0 + (clusterIdx % 5) * 4.5).toFixed(2)),
        respirationQ10: Number((2.3 + (roleIdx % 4) * 0.15).toFixed(2)),
        internalAuxLoadKw: Number((3.5 + (clusterIdx % 4) * 0.6).toFixed(2)),
        evapApproachK: 6.0,
        condApproachK: 8.0,
        secondLawEfficiency: Number((0.54 + (roleIdx % 5) * 0.015).toFixed(3)),
      });
    }
  }
}

function buildModulesRegistry() {
  const modules = [];
  let seqNum = 10677;

  for (const suite of SUITES_REGISTRY) {
    const clusters = SUITE_CLUSTER_BLUEPRINTS[suite.softwareId];
    for (let slot = 1; slot <= 100; slot += 1) {
      const slotStr = String(slot).padStart(2, '0');
      const moduleId = `${suite.modulePrefix}-${slotStr}`;
      const sequentialModuleId = `MOD-${seqNum}`;
      const clusterIdx = Math.floor((slot - 1) / 10);
      const roleIdx = (slot - 1) % 10;
      const cluster = clusters[clusterIdx];
      const roleLabel = MODULE_OPERATION_ROLES[roleIdx];

      modules.push(
        Object.freeze({
          moduleId,
          sequentialModuleId,
          softwareId: suite.softwareId,
          suiteCode: suite.code,
          valuationBand: suite.valuationBand,
          slot,
          track: 'NON_WEB3',
          engineFamily: cluster.engineFamily,
          title: `${moduleId} · ${cluster.domain} — ${roleLabel}`,
          standardRef: cluster.standardRef,
          invariant: ENGINE_INVARIANTS[cluster.engineFamily],
          defaultInput: buildDefaultInputForModule(suite.softwareId, slot, cluster.engineFamily),
        })
      );
      seqNum += 1;
    }
  }

  return Object.freeze(modules);
}

export const MODULES_REGISTRY = buildModulesRegistry();
