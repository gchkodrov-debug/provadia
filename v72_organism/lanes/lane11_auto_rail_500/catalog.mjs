// PROVADIA v72.0.0 — Section 14 Catalog & 500-Module Deterministic Registry
// Lane 11: SUITE-AUTO-RAIL-500 (#231-#235, AU1-01..AU5-100, MOD-8177..MOD-8676)
// Exact BigInt integer cents | Zero legacy cloud dependencies | Zero human names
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
  laneId: 11,
  name: 'lane11_auto_rail_500',
  section: 14,
  megaBundleCode: 'SUITE-AUTO-RAIL-500',
  suites: Object.freeze([231, 235]),
  softwareIds: Object.freeze([231, 232, 233, 234, 235]),
  sequentialModuleRange: Object.freeze(['MOD-8177', 'MOD-8676']),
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
    softwareId: 231,
    code: 'SUITE-AUTO-1M-10M',
    suiteCode: 'SUITE-AUTO-1M-10M',
    modulePrefix: 'AU1',
    moduleRange: 'AU1-01..AU1-100',
    sequentialRange: 'MOD-8177..MOD-8276',
    firstSequentialNumber: 8177,
    lastSequentialNumber: 8276,
    moduleCount: 100,
    valuationBand: '$1M-$10M',
    title: 'SUITE-AUTO-1M-10M ($1M-$10M Automotive Diagnostics, CAN/OBD-II, EV Battery Pack & Short-Line Rail Yard Tools)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '399900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '359910',
    driveVideoSkin: Object.freeze({
      fileName: 'Bio-energy_scientific_instrument_e8eeacf7_4K.mp4',
      driveFileId: '11sWMviHEJjpo1rJ1Pr-MGGnLvuoZXJgD',
      driveUrl: 'https://drive.google.com/file/d/11sWMviHEJjpo1rJ1Pr-MGGnLvuoZXJgD/view',
      sizeLabel: '70.4 MB',
      resolution: '4K MP4',
    }),
  }),
  Object.freeze({
    softwareId: 232,
    code: 'SUITE-AUTO-10M-100M',
    suiteCode: 'SUITE-AUTO-10M-100M',
    modulePrefix: 'AU2',
    moduleRange: 'AU2-01..AU2-100',
    sequentialRange: 'MOD-8277..MOD-8376',
    firstSequentialNumber: 8277,
    lastSequentialNumber: 8376,
    moduleCount: 100,
    valuationBand: '$10M-$100M',
    title: 'SUITE-AUTO-10M-100M ($10M-$100M Tier-2 Chassis, Suspension, Brake Dynamics, Powertrain & Regional Track Maintenance)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '899910',
    driveVideoSkin: Object.freeze({
      fileName: 'Bio-energy_scientific_instrument_4598fb3f_4K (1).mp4',
      driveFileId: '1OmiY1f6im-wscCoQQMWF6amCn-8NgmNu',
      driveUrl: 'https://drive.google.com/file/d/1OmiY1f6im-wscCoQQMWF6amCn-8NgmNu/view',
      sizeLabel: '52.9 MB',
      resolution: '4K MP4',
    }),
  }),
  Object.freeze({
    softwareId: 233,
    code: 'SUITE-AUTO-100M-1B',
    suiteCode: 'SUITE-AUTO-100M-1B',
    modulePrefix: 'AU3',
    moduleRange: 'AU3-01..AU3-100',
    sequentialRange: 'MOD-8377..MOD-8476',
    firstSequentialNumber: 8377,
    lastSequentialNumber: 8476,
    moduleCount: 100,
    valuationBand: '$100M-$1B',
    title: 'SUITE-AUTO-100M-1B ($100M-$1B Tier-1 EV/ADAS, AUTOSAR, ISO 26262 ASIL-D, Crash/NVH & Freight/Commuter Rail)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '1999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '1799910',
    driveVideoSkin: Object.freeze({
      fileName: 'Harmonic_Atlas_morphing_into_quantum_98527ce9_1080p(1).mp4',
      driveFileId: '1O4uicGIVZO6RVe9Q6mTmMfd3Pcf-5zYu',
      driveUrl: 'https://drive.google.com/file/d/1O4uicGIVZO6RVe9Q6mTmMfd3Pcf-5zYu/view',
      sizeLabel: '19.1 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 234,
    code: 'SUITE-AUTO-1B-10B',
    suiteCode: 'SUITE-AUTO-1B-10B',
    modulePrefix: 'AU4',
    moduleRange: 'AU4-01..AU4-100',
    sequentialRange: 'MOD-8477..MOD-8576',
    firstSequentialNumber: 8477,
    lastSequentialNumber: 8576,
    moduleCount: 100,
    valuationBand: '$1B-$10B',
    title: 'SUITE-AUTO-1B-10B ($1B-$10B Full-Vehicle OEM Digital Factory, SDV OS, ETCS Level 2/3 & High-Speed Rail Signalling)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '3499900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '3149910',
    driveVideoSkin: Object.freeze({
      fileName: 'Alien_bio-energy_scientific_instrument_bb85f00e_1080p.mp4',
      driveFileId: '1VYSLCl2pq7UYq1eE1XiumSFm8FTd7cdz',
      driveUrl: 'https://drive.google.com/file/d/1VYSLCl2pq7UYq1eE1XiumSFm8FTd7cdz/view',
      sizeLabel: '18.7 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 235,
    code: 'SUITE-AUTO-10B-100B',
    suiteCode: 'SUITE-AUTO-10B-100B',
    modulePrefix: 'AU5',
    moduleRange: 'AU5-01..AU5-100',
    sequentialRange: 'MOD-8577..MOD-8676',
    firstSequentialNumber: 8577,
    lastSequentialNumber: 8676,
    moduleCount: 100,
    valuationBand: '$10B-$100B',
    title: 'SUITE-AUTO-10B-100B ($10B-$100B Global Automotive & Rail Prime Ecosystem, National Track Grid & Formal Safety Assurance)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '4999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '4499910',
    driveVideoSkin: Object.freeze({
      fileName: 'DEMO_V65_5_PLANETS_TELESCOPE_MACHINE_ISLANDS_12S_1080P.mp4',
      driveFileId: '1GjJosfE__WdVqsKNGtdoG0e064lYdh7Y',
      driveUrl: 'https://drive.google.com/file/d/1GjJosfE__WdVqsKNGtdoG0e064lYdh7Y/view',
      sizeLabel: '4.6 MB',
      resolution: '1080p MP4',
    }),
  }),
]);

export const MEGA_BUNDLE = Object.freeze({
  bundleCode: 'SUITE-AUTO-RAIL-500',
  code: 'SUITE-AUTO-RAIL-500',
  title: 'SUITE-AUTO-RAIL-500 (All-5 Automotive, 800V EV, AUTOSAR, ISO 26262 ASIL-D & 420 km/h High-Speed Rail 500-Module MEGA Bundle)',
  softwareIds: Object.freeze([231, 232, 233, 234, 235]),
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
  231: Object.freeze([
    { domain: 'CAN-FD & SAE J1979-2 OBDonUDS Powertrain Telemetry', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'ISO 11898 CAN-FD / SAE J1979-2' },
    { domain: '800V EV Cell-Group Impedance & BMS Joule Thermal Balance', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'ISO 6469-1 / IEC 62660-1 EV Pack' },
    { domain: 'Service-Bay ABS Slip Threshold & Wet-Surface Stopping Audit', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'ECE R13-H / ISO 21994 Stopping' },
    { domain: 'Light Commercial EV Fleet Grade & Payload Wh/km Estimator', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'SAE J1634 EV Energy Consumption' },
    { domain: 'Short-Line Rail Yard Turnout Curve Cant & Lateral Stability', engineFamily: 'RAIL_CANT_DEFICIENCY_EN13803', standardRef: 'EN 13803 / FRA Class 2 Yard Track' },
    { domain: 'Industrial Shunter Wheel-Tread & Yard Rail Hertzian Stress', engineFamily: 'HERTZIAN_WHEEL_RAIL_UIC60', standardRef: 'UIC 60 / EN 13674-1 Contact' },
    { domain: 'Depot Shunting Movement Authority & Sighting Braking Curve', engineFamily: 'ETCS_SUBSET026_MOVING_BLOCK', standardRef: 'UNISIG ETCS SUBSET-026 Shunting' },
    { domain: 'OBD-II Torque-Request Plausibility & Sensor ASIL-D FMEDA', engineFamily: 'ISO26262_ASILD_FMEDA', standardRef: 'ISO 26262 ASIL-D / ISO 14229 UDS' },
    { domain: 'Brake Pad Friction Fade & Emergency Kinetic Work Verifier', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'SAE J2522 / ECE R90 Brake Dynamics' },
    { domain: 'Short-Line Rolling-Stock Bogie Axle Load & Shakedown Audit', engineFamily: 'HERTZIAN_WHEEL_RAIL_UIC60', standardRef: 'EN 13715 Wheel Tread Profile' },
  ]),
  232: Object.freeze([
    { domain: 'Tier-2 Multi-Link Chassis Aero-Rolling Drag & Tractive Power', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'ISO 10521-1 Road Load & Chassis' },
    { domain: 'Electro-Hydraulic Brake-by-Wire Blending & Stopping Envelope', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'ECE R13-H Brake-by-Wire Dynamics' },
    { domain: '800V SiC Traction Inverter Efficiency & E-Axle Thermal Solver', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'IEC 61851 / ISO 21498-2 800V Bus' },
    { domain: 'Active Air-Suspension Pitch-Dive Adhesion Deceleration Model', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'ISO 8855 Vehicle Dynamics' },
    { domain: 'Regional Commuter Corridor Curve Superelevation & Cant Audit', engineFamily: 'RAIL_CANT_DEFICIENCY_EN13803', standardRef: 'EN 13803-1 Track Alignment' },
    { domain: 'UIC 60 Rail Grinding Profile & Subsurface Shear Shakedown', engineFamily: 'HERTZIAN_WHEEL_RAIL_UIC60', standardRef: 'UIC 60 / EN 13231-3 Rail Grinding' },
    { domain: 'Battery-EMU Regional Consist Regenerative Braking Energy Loop', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'IEC 62864-1 Railway Onboard Storage' },
    { domain: 'Regional Line ETCS Level 1/2 Eurobalise SBI/EBI Braking Curve', engineFamily: 'ETCS_SUBSET026_MOVING_BLOCK', standardRef: 'UNISIG ETCS SUBSET-026 Level 2' },
    { domain: 'Tier-2 EPS & Brake Actuator Dual-MCU Fault Metric Analyzer', engineFamily: 'ISO26262_ASILD_FMEDA', standardRef: 'ISO 26262 ASIL-D Clause 8 FMEDA' },
    { domain: 'Regional Track Transition Spiral Jerk & Overturning Margin', engineFamily: 'RAIL_CANT_DEFICIENCY_EN13803', standardRef: 'EN 14363 Running Characteristics' },
  ]),
  233: Object.freeze([
    { domain: 'Tier-1 800V Dual-Motor Torque-Vectoring & Pack Range Twin', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'ISO 8714 / WLTP 800V Dual-Motor' },
    { domain: 'ADAS LiDAR/Radar Sensor-Fusion AEB Emergency Stopping Solver', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'UN R152 AEBS / Euro NCAP AEB' },
    { domain: 'AUTOSAR Adaptive R23-11 E2E CAN-FD Safety Channel FMEDA', engineFamily: 'ISO26262_ASILD_FMEDA', standardRef: 'AUTOSAR R23-11 / ISO 11898 CAN-FD' },
    { domain: 'ISO 26262-5 ASIL-D Lockstep Domain Controller SPFM/LFM/PMHF', engineFamily: 'ISO26262_ASILD_FMEDA', standardRef: 'ISO 26262 ASIL-D Hardware Metrics' },
    { domain: 'High-Energy Crash Avoidance & Brake Rotor Thermal Work Audit', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'ISO 26262 / ECE R13-H Deceleration' },
    { domain: 'Heavy-Haul Freight & Commuter Bogie Wheel-Rail Hertz Stress', engineFamily: 'HERTZIAN_WHEEL_RAIL_UIC60', standardRef: 'UIC 60 / EN 13674-1 R350HT Steel' },
    { domain: 'Mixed-Traffic Mainline Cant Excess & EN 13803 Deficiency', engineFamily: 'RAIL_CANT_DEFICIENCY_EN13803', standardRef: 'EN 13803 Mixed Freight/Passenger' },
    { domain: 'Dense Metro/Commuter CBTC & ETCS Hybrid Level 2 Headway', engineFamily: 'ETCS_SUBSET026_MOVING_BLOCK', standardRef: 'IEEE 1474.1 CBTC / SUBSET-026' },
    { domain: 'Aero-Acoustic 0.18 Cd Drag & NVH Driveline Parasitic Loss', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'SAE J1263 Coastdown Aerodynamics' },
    { domain: 'Fail-Operational Steer-by-Wire Latent-Fault Metric Verifier', engineFamily: 'ISO26262_ASILD_FMEDA', standardRef: 'ISO 26262 ASIL-D Annex C & D' },
  ]),
  234: Object.freeze([
    { domain: 'OEM Hyper-EV 0.18 Cd Wind-Tunnel & 800V 105 kWh Range Engine', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'WLTP / SAE J1634 800V Hyper-EV' },
    { domain: 'SDV Zonal Gateway & High-Voltage Bus Current/Thermal Budget', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'AUTOSAR R23-11 SDV Zonal Power' },
    { domain: 'UNISIG ETCS Level 2/3 420 km/h Moving-Block Safe Braking Curve', engineFamily: 'ETCS_SUBSET026_MOVING_BLOCK', standardRef: 'UNISIG ETCS SUBSET-026 v3.6.0' },
    { domain: '420 km/h Ballastless Slab-Track Curve Cant & Comfort Envelope', engineFamily: 'RAIL_CANT_DEFICIENCY_EN13803', standardRef: 'EN 13803 / TSI INF High-Speed' },
    { domain: 'High-Speed EMU S1002 / UIC 60 842 MPa Hertzian Contact Twin', engineFamily: 'HERTZIAN_WHEEL_RAIL_UIC60', standardRef: 'UIC 60 / EN 13674 & EN 13715' },
    { domain: 'SDV Highway Pilot Minimum-Risk-Maneuver Stopping Kinematics', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'UN R157 ALKS / ISO 21448 SOTIF' },
    { domain: 'Central SDV Compute Blade & Dual-Ring Backbone ASIL-D FMEDA', engineFamily: 'ISO26262_ASILD_FMEDA', standardRef: 'ISO 26262 ASIL-D / AUTOSAR R23-11' },
    { domain: 'EURORADIO RBC Handover Latency & High-Speed Trains/Hour Solver', engineFamily: 'ETCS_SUBSET026_MOVING_BLOCK', standardRef: 'UNISIG SUBSET-026 / SUBSET-093' },
    { domain: 'High-Speed Eddy-Current & Regenerative Brake Work Conservation', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'UIC 544-1 / EN 14531-2 HSR Brake' },
    { domain: '420 km/h Wheelset Conicity & Subsurface Tresca Shear Monitor', engineFamily: 'HERTZIAN_WHEEL_RAIL_UIC60', standardRef: 'EN 15302 / UIC 60 Contact Stress' },
  ]),
  235: Object.freeze([
    { domain: 'Global Multi-OEM 800V/1000V Fleet Energy & Megawatt Grid Twin', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'CharIN MCS / ISO 15118-20 800V+' },
    { domain: 'National 420 km/h High-Speed Rail ETCS Level 3 Moving-Block Core', engineFamily: 'ETCS_SUBSET026_MOVING_BLOCK', standardRef: 'UNISIG ETCS SUBSET-026 Level 3' },
    { domain: 'Continental Cross-Border UIC 60 Wheel-Rail Shakedown Standard', engineFamily: 'HERTZIAN_WHEEL_RAIL_UIC60', standardRef: 'UIC 60 / EN 13674-1 Prime Seal' },
    { domain: 'National High-Speed Corridor EN 13803 Cant & Overturning Seal', engineFamily: 'RAIL_CANT_DEFICIENCY_EN13803', standardRef: 'EN 13803 / TSI HS INF National' },
    { domain: 'Formal Safety Case ISO 26262 ASIL-D & EN 50129 SIL-4 FMEDA', engineFamily: 'ISO26262_ASILD_FMEDA', standardRef: 'ISO 26262 ASIL-D / EN 50129 SIL-4' },
    { domain: 'Transcontinental High-Speed & Heavy Rail Emergency Stopping Grid', engineFamily: 'STOPPING_DISTANCE_DYNAMICS', standardRef: 'UIC 544-1 / EN 14531 Prime Matrix' },
    { domain: 'Sovereign SDV Real-Time Hypervisor Partition ASIL-D Verifier', engineFamily: 'ISO26262_ASILD_FMEDA', standardRef: 'ISO 26262 ASIL-D / AUTOSAR R23-11' },
    { domain: 'Ultra-High-Speed Aerodynamic Drag & Substation Tractive Solver', engineFamily: 'EV_RANGE_800V_ENERGY', standardRef: 'EN 14067-4 Railway & EV Aero' },
    { domain: 'Autonomous Platooning & Virtual-Coupling Safe Braking Headway', engineFamily: 'ETCS_SUBSET026_MOVING_BLOCK', standardRef: 'UNISIG SUBSET-026 Virtual Coupling' },
    { domain: 'Global Mobility Homologation Wheel-Rail Contact & Fatigue Ledger', engineFamily: 'HERTZIAN_WHEEL_RAIL_UIC60', standardRef: 'UIC 60 / EN 13674-1 & ISO 26262' },
  ]),
});

const MODULE_OPERATION_ROLES = Object.freeze([
  'Nominal Operating Point Synthesis',
  'Boundary Envelope & Sensitivity Audit',
  'Adverse Grade & Wet-Weather Stress Case',
  'Thermal & Dissipation Conservation Verifier',
  'Hardware-in-the-Loop (HIL) Calibration Vector',
  'Real-Time Telemetry Plausibility Filter',
  'Degraded-Mode Fail-Operational Margin Check',
  'Homologation Compliance & Certification Gate',
  'Digital-Twin Fleet Parametric Sweep',
  'Formal Invariant Seal & Audit Report',
]);

const ENGINE_INVARIANTS = Object.freeze({
  EV_RANGE_800V_ENERGY: 'PACK_CHEMICAL_POWER_EQUALS_BUS_PLUS_JOULE_I2R_LOSS',
  STOPPING_DISTANCE_DYNAMICS: 'BRAKE_FORCE_TIMES_DISTANCE_EQUALS_KINETIC_ENERGY',
  RAIL_CANT_DEFICIENCY_EN13803: 'UNCOMPENSATED_LATERAL_ACCEL_EQUALS_G_TIMES_DEFICIENCY_OVER_GAUGE',
  HERTZIAN_WHEEL_RAIL_UIC60: 'INTEGRATED_ELLIPSOIDAL_PRESSURE_EQUALS_WHEEL_NORMAL_LOAD',
  ETCS_SUBSET026_MOVING_BLOCK: 'MONOTONIC_SAFETY_ENVELOPE_EBD_GE_EBI_GE_SBI_GE_PERMITTED',
  ISO26262_ASILD_FMEDA: 'EXACT_FAULT_BUCKET_SUM_CONSERVATION_AND_ASILD_THRESHOLDS',
});

function buildDefaultInputForModule(softwareId, slot, engineFamily) {
  const tierIdx = softwareId - 231; // 0..4
  const roleIdx = (slot - 1) % 10; // 0..9
  const clusterIdx = Math.floor((slot - 1) / 10); // 0..9

  switch (engineFamily) {
    case 'EV_RANGE_800V_ENERGY':
      return Object.freeze({
        cd: Number((0.175 + (roleIdx % 5) * 0.005).toFixed(4)),
        frontalAreaM2: Number((2.18 + tierIdx * 0.03 + (clusterIdx % 3) * 0.02).toFixed(3)),
        massKg: 1980 + tierIdx * 65 + roleIdx * 22,
        crr: Number((0.007 + (roleIdx % 4) * 0.0004).toFixed(5)),
        speedKmh: 95 + tierIdx * 10 + roleIdx * 4,
        gradePct: Number((((roleIdx % 5) - 1) * 0.4).toFixed(2)),
        packKwh: 85 + tierIdx * 8 + (clusterIdx % 3) * 4,
        voltageV: 800,
        packInternalResistanceOhm: Number((0.028 + (roleIdx % 4) * 0.002).toFixed(4)),
        drivetrainEfficiency: Number((0.938 + tierIdx * 0.003).toFixed(4)),
        regenEfficiency: Number((0.76 + (roleIdx % 4) * 0.01).toFixed(3)),
        auxLoadKw: Number((0.9 + (roleIdx % 3) * 0.15).toFixed(2)),
        brakingStopsPer100Km: 3 + (roleIdx % 5),
      });

    case 'STOPPING_DISTANCE_DYNAMICS': {
      const isRail = softwareId >= 234 && clusterIdx >= 8;
      return Object.freeze(
        isRail
          ? {
              vehicleMode: 'HIGH_SPEED_RAIL',
              initialSpeedKmh: 300 + tierIdx * 20 + roleIdx * 4,
              reactionTimeS: Number((1.4 + (roleIdx % 4) * 0.15).toFixed(2)),
              frictionMu: Number((0.13 + (roleIdx % 4) * 0.01).toFixed(3)),
              gradePct: Number((((roleIdx % 3) - 1) * 0.3).toFixed(2)),
              massKg: 380000 + roleIdx * 8000,
            }
          : {
              vehicleMode: 'AUTOMOTIVE',
              initialSpeedKmh: 100 + tierIdx * 10 + roleIdx * 4,
              reactionTimeS: Number((0.85 + (roleIdx % 5) * 0.1).toFixed(2)),
              frictionMu: Number((0.76 + (roleIdx % 5) * 0.025).toFixed(3)),
              gradePct: Number((((roleIdx % 5) - 2) * 0.5).toFixed(2)),
              massKg: 1950 + tierIdx * 70 + roleIdx * 25,
            }
      );
    }

    case 'RAIL_CANT_DEFICIENCY_EN13803': {
      const speedKmh = softwareId === 231 ? 90 + roleIdx * 6 : 200 + tierIdx * 55;
      const curveRadiusM =
        softwareId === 231 ? 550 + roleIdx * 45 : Math.round((speedKmh * speedKmh) / 23.2 + roleIdx * 90);
      return Object.freeze({
        gaugeMm: 1435,
        speedKmh: Math.min(420, speedKmh),
        curveRadiusM,
        appliedCantMm: softwareId === 231 ? 70 + roleIdx * 4 : 145 + (roleIdx % 5) * 5,
        maxAllowedCantDeficiencyMm: 130,
        maxComfortLateralAccelMs2: 1.0,
      });
    }

    case 'HERTZIAN_WHEEL_RAIL_UIC60':
      return Object.freeze({
        wheelLoadN: 78000 + tierIdx * 2500 + roleIdx * 900,
        wheelRadiusMm: 450 + (roleIdx % 4) * 5,
        wheelProfileLateralRadiusMm: Number((-473.15 + (roleIdx - 4) * 3.5).toFixed(2)),
        railCrownRadiusMm: 300,
        wheelYoungsModulusMPa: 210000,
        railYoungsModulusMPa: 210000,
        wheelPoisson: 0.30,
        railPoisson: 0.30,
        railShearYieldLimitMPa: 380 + tierIdx * 10,
      });

    case 'ETCS_SUBSET026_MOVING_BLOCK': {
      const baseSpeed = softwareId === 231 ? 80 : 180 + tierIdx * 60;
      return Object.freeze({
        speedKmh: Math.min(420, baseSpeed + (roleIdx % 3) * 10),
        targetSpeedKmh: 0,
        emergencyBrakeDecelMs2: Number((1.10 + (roleIdx % 4) * 0.03).toFixed(3)),
        serviceBrakeDecelMs2: Number((0.80 + (roleIdx % 4) * 0.025).toFixed(3)),
        ebConfidenceFactor: 0.92,
        gradePct: Number((((roleIdx % 3) - 1) * 0.25).toFixed(2)),
        tTractionCutOffS: 1.2,
        tEbBuildUpS: Number((2.4 + (roleIdx % 3) * 0.15).toFixed(2)),
        tSbBuildUpS: 3.5,
        tDriverWarningS: 4.0,
        safetyMarginM: 60 + tierIdx * 5,
        trainLengthM: softwareId === 231 ? 140 : 240 + tierIdx * 40,
        rbcRadioLatencyS: Number((1.5 - tierIdx * 0.05).toFixed(2)),
      });
    }

    case 'ISO26262_ASILD_FMEDA':
    default:
      return Object.freeze({
        lambdaTotalFit: 85 + tierIdx * 12 + roleIdx * 4,
        nonSafetyFraction: 0.0,
        safeFaultFraction: Number((0.48 + (roleIdx % 4) * 0.02).toFixed(3)),
        unprotectedSpfFraction: Number((0.0025 + (roleIdx % 3) * 0.0005).toFixed(5)),
        primaryDiagnosticCoverage: Number((0.991 + (roleIdx % 4) * 0.001).toFixed(4)),
        latentDiagnosticCoverage: Number((0.955 + (roleIdx % 4) * 0.005).toFixed(4)),
        safetyMechanismFit: 10 + (roleIdx % 5),
        vehicleLifetimeHours: 10000 + tierIdx * 1000,
        diagnosticTestIntervalHours: 1.0,
      });
  }
}

function buildModulesRegistry() {
  const modules = [];
  let seqNum = 8177;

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
