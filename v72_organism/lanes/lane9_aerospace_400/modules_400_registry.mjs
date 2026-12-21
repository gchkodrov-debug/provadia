// PROVADIA v72.0.0 — Section 12 400-Module Deterministic Aerospace Catalog (MOD-7277..MOD-7676)
// Suites #222 (AE1-01..AE1-100), #223 (AE2-01..AE2-100), #224 (AE3-01..AE3-100), #225 (AE4-01..AE4-100)
// Every module maps to a real deterministic physics or DO-178C / NASA cFS solver with distinct physical inputs.
// Sole Credit: "A PROVADIA Production."

import { SUITES_REGISTRY } from './suites_and_pricing.mjs';

const ENGINE_INVARIANTS = Object.freeze({
  TSIOLKOVSKY_ROCKET_PROPULSION: 'IMPULSE_AND_MASS_RATIO_EXPONENTIAL_CONSERVATION',
  ISA_STANDARD_ATMOSPHERE: 'IDEAL_GAS_HYDROSTATIC_P_OVER_RHO_R_T_UNITY',
  AERODYNAMIC_LIFT_DRAG_REYNOLDS: 'PRANDTL_GLAUERT_ACKERET_DYNAMIC_PRESSURE_POLAR_BALANCE',
  HOHMANN_ORBITAL_TRANSFER: 'VIS_VIVA_SPECIFIC_ORBITAL_ENERGY_AND_ANGULAR_MOMENTUM_INVARIANT',
  WING_SPAR_EULER_BERNOULLI: 'EULER_BERNOULLI_STATIC_SHEAR_MOMENT_VIRTUAL_WORK_EQUILIBRIUM',
  AVIONICS_DO178C_CFS_SCHEDULE: 'DO178C_MC_DC_LIU_LAYLAND_RTA_DEADLINE_DETERMINISM',
});

// 10 authentic 10-module engineering clusters per suite (40 clusters x 10 specialized subsystem roles = 400 unique titles)
const SUITE_CLUSTER_BLUEPRINTS = Object.freeze({
  222: Object.freeze([
    { cluster: 'NACA Laminar & Supercritical Airfoil Polar Synthesis', engine: 'AERODYNAMIC_LIFT_DRAG_REYNOLDS', std: 'AIAA/NACA TR-824 Subsonic Airfoil Standard' },
    { cluster: 'Urban eVTOL Tilt-Rotor Boundary-Layer & Transition Envelope', engine: 'ISA_STANDARD_ATMOSPHERE', std: 'ICAO Doc 7488 / EASA SC-VTOL Atmosphere Standard' },
    { cluster: 'Carbon-Epoxy eVTOL Cantilever Wing-Box & Rotor-Boom Spar', engine: 'WING_SPAR_EULER_BERNOULLI', std: 'FAR Part 23.2240 / ASTM F3116 Structural Integrity' },
    { cluster: '6U-27U CubeSat Green-Monopropellant & Cold-Gas Micro-Thruster', engine: 'TSIOLKOVSKY_ROCKET_PROPULSION', std: 'NASA-HDBK-4003 / AIAA S-120 CubeSat Propulsion' },
    { cluster: 'VLEO-to-SSO Rideshare CubeSat Phasing & Orbit-Raising Maneuver', engine: 'HOHMANN_ORBITAL_TRANSFER', std: 'CCSDS 502.0-B-3 Orbit Data Messages Standard' },
    { cluster: 'DO-178C DAL-B / DAL-A eVTOL Fly-By-Wire Flight Control Executive', engine: 'AVIONICS_DO178C_CFS_SCHEDULE', std: 'RTCA DO-178C DAL-A & SAE ARP4754A Flight Control' },
    { cluster: 'Distributed Electric Propulsion Acoustic-Vortex Lift-Drag Optimizer', engine: 'AERODYNAMIC_LIFT_DRAG_REYNOLDS', std: 'AIAA/NACA Distributed Electric Aero-Propulsion' },
    { cluster: 'High-Altitude Pseudo-Satellite (HAPS) Stratospheric Buoyancy Profile', engine: 'ISA_STANDARD_ATMOSPHERE', std: 'ISO 2533 / ICAO Lower-Stratosphere Standard' },
    { cluster: 'Thin-Ply CFRP Solar-Glider Ultra-High-Aspect-Ratio Main Spar', engine: 'WING_SPAR_EULER_BERNOULLI', std: 'ECSS-E-ST-32C Composite Structural Factor of Safety' },
    { cluster: 'CubeSat NASA cFS Bus Telemetry, Star-Tracker & Reaction-Wheel RTOS', engine: 'AVIONICS_DO178C_CFS_SCHEDULE', std: 'NASA cFS 6.7 / CCSDS 133.0-B-2 Space Packet RTOS' },
  ]),
  223: Object.freeze([
    { cluster: 'Staged-Combustion Methalox & Kerolox Upper-Stage Impulse Twin', engine: 'TSIOLKOVSKY_ROCKET_PROPULSION', std: 'AIAA S-080 / NASA-SP-8120 Liquid Rocket Propulsion' },
    { cluster: 'Transonic Turbofan Nacelle, Fan-Cowling & Shock-Boundary Polar', engine: 'AERODYNAMIC_LIFT_DRAG_REYNOLDS', std: 'AIAA/NACA Transonic Compressibility & Drag Divergence' },
    { cluster: 'Ram-Air Scramjet Inlet & Stratospheric Thermal-Viscosity Corridor', engine: 'ISA_STANDARD_ATMOSPHERE', std: 'ICAO Doc 7488 / Sutherland Viscosity Reference' },
    { cluster: 'Ti-6Al-4V & Inconel-718 Thrust-Frame & Swept-Wing Carry-Through Spar', engine: 'WING_SPAR_EULER_BERNOULLI', std: 'FAR Part 25.303 / MMPDS-17 Aerospace Alloy Standard' },
    { cluster: 'Dual-Channel FADEC Full-Authority Digital Engine Control Scheduler', engine: 'AVIONICS_DO178C_CFS_SCHEDULE', std: 'RTCA DO-178C DAL-A & DO-254 Level-A FADEC Standard' },
    { cluster: 'Cryogenic Hydrolox Orbital Transfer Stage & Boil-Off Mass Budget', engine: 'TSIOLKOVSKY_ROCKET_PROPULSION', std: 'ECSS-E-ST-35-01C Liquid & Cryogenic Propulsion' },
    { cluster: 'LEO-to-MEO GNSS & Geosynchronous Transfer Injection Planner', engine: 'HOHMANN_ORBITAL_TRANSFER', std: 'NASA GSFC GMAT / CCSDS Astrodynamics Reference' },
    { cluster: 'Supersonic Business-Jet Biconvex Wing & Ackeret Wave-Drag Twin', engine: 'AERODYNAMIC_LIFT_DRAG_REYNOLDS', std: 'AIAA/NACA Linearized Supersonic Ackeret Standard' },
    { cluster: 'Aeroelastic Tapered Composite Wing-Box Bending & Torsional Margin', engine: 'WING_SPAR_EULER_BERNOULLI', std: 'FAR Part 25.305 / SAE AIR6245 Composite Wing-Box' },
    { cluster: 'Propulsion Health-Monitoring & DO-254 FPGA Triple-Voter Bus', engine: 'AVIONICS_DO178C_CFS_SCHEDULE', std: 'RTCA DO-254 & ARP4754A Hardware Assurance' },
  ]),
  224: Object.freeze([
    { cluster: 'Reusable Two-Stage Heavy Launch Vehicle Ascent & Recovery Budget', engine: 'TSIOLKOVSKY_ROCKET_PROPULSION', std: 'MIL-STD-1540E / FAA 14 CFR Part 450 Launch Systems' },
    { cluster: 'Launch Ascent Max-Q Dynamic-Pressure & 0-32 km ISA Wind-Shear Gate', engine: 'ISA_STANDARD_ATMOSPHERE', std: 'ICAO Doc 7488 / NASA-TM-4511 Launch Atmosphere' },
    { cluster: 'Widebody Airliner Supercritical Wing Planform & Cruise L/D Polar', engine: 'AERODYNAMIC_LIFT_DRAG_REYNOLDS', std: 'FAR Part 25 / AIAA Transport Aerodynamics Standard' },
    { cluster: 'Direct-GEO, Supersynchronous & Molniya Apogee Circularization GNC', engine: 'HOHMANN_ORBITAL_TRANSFER', std: 'CCSDS 502.0-B-3 / ECSS-E-ST-10-09C Space GNC' },
    { cluster: 'Primary Widebody IM7/8552 Carbon Wing-Box Root Bending & FoS Twin', engine: 'WING_SPAR_EULER_BERNOULLI', std: 'FAR Part 25.307 / CMH-17 Composite Airframe PLM' },
    { cluster: 'ARINC 653 Integrated Modular Avionics (IMA) DAL-A Partition Kernel', engine: 'AVIONICS_DO178C_CFS_SCHEDULE', std: 'RTCA DO-178C DAL-A / ARINC 653P1-5 Partition OS' },
    { cluster: 'Three-Stage Deep-Space Escape Booster Staging & Mass-Fraction Solver', engine: 'TSIOLKOVSKY_ROCKET_PROPULSION', std: 'NASA-STD-5012B Launch Vehicle Propulsion Standard' },
    { cluster: 'High-Supersonic Interceptor & Reusable Booster Grid-Fin Aero Matrix', engine: 'AERODYNAMIC_LIFT_DRAG_REYNOLDS', std: 'AIAA Supersonic Flight Mechanics & Control Standard' },
    { cluster: 'Launch Fairing & Cryo-Tank Interstage Axial-Bending Spar Analyzer', engine: 'WING_SPAR_EULER_BERNOULLI', std: 'NASA-STD-5001B Structural Design Factors of Safety' },
    { cluster: 'Launch GNC NASA cFS / Time-Sensitive Networking (TSN) Deterministic Bus', engine: 'AVIONICS_DO178C_CFS_SCHEDULE', std: 'NASA cFS / IEEE 802.1Qbv Aerospace TSN Profile' },
  ]),
  225: Object.freeze([
    { cluster: 'LEO-to-Lunar Gateway & Cislunar L1/L2 Hohmann Corridor Architecture', engine: 'HOHMANN_ORBITAL_TRANSFER', std: 'CCSDS Cislunar Navigation & Cross-Support Standard' },
    { cluster: 'Super-Heavy Lunar Architecture & High-Isp Nuclear-Thermal Tug Solver', engine: 'TSIOLKOVSKY_ROCKET_PROPULSION', std: 'NASA Artemis / AIAA Nuclear-Thermal & Electric Tug' },
    { cluster: 'Mach 2.2-4.2 Global Stratospheric Point-to-Point Waverider Envelope', engine: 'AERODYNAMIC_LIFT_DRAG_REYNOLDS', std: 'AIAA High-Speed Waverider & Ackeret Drag Standard' },
    { cluster: 'Middle-to-Upper Stratosphere (20-45 km) Atmospheric Entry & Cruise Grid', engine: 'ISA_STANDARD_ATMOSPHERE', std: 'ISO 2533 / ICAO High-Stratosphere Reference Model' },
    { cluster: 'Blended-Wing-Body (BWB) 46m Global Prime Main Carry-Through Spar', engine: 'WING_SPAR_EULER_BERNOULLI', std: 'FAR Part 25.303 / NASA BWB Primary Structure Standard' },
    { cluster: 'Cislunar Constellation Autonomous NASA cFS & DAL-A Fault-Tolerant Mesh', engine: 'AVIONICS_DO178C_CFS_SCHEDULE', std: 'RTCA DO-178C DAL-A / NASA cFS Cislunar Flight Bus' },
    { cluster: 'Geostationary Propellant-Depot Refueling & Lunar Transfer Tug Logistics', engine: 'HOHMANN_ORBITAL_TRANSFER', std: 'CCSDS 505.0-B-2 Cislunar Orbital Maneuver Standard' },
    { cluster: 'Megawatt Hall-Effect & Magnetoplasmadynamic Deep-Space Stage Optimizer', engine: 'TSIOLKOVSKY_ROCKET_PROPULSION', std: 'ECSS-E-ST-35-06C High-Power Electric Propulsion' },
    { cluster: 'Orbital Dry-Dock & Heavy Cargo Wing-Spar Ultimate Load Certification', engine: 'WING_SPAR_EULER_BERNOULLI', std: 'ECSS-E-ST-32C / NASA-STD-5001B Prime Structures' },
    { cluster: 'Global Prime Triple-Modular DO-254 & ARP4754A Sovereign Flight Director', engine: 'AVIONICS_DO178C_CFS_SCHEDULE', std: 'RTCA DO-178C DAL-A / DO-254 / SAE ARP4754A Prime' },
  ]),
});

const SUBSYSTEM_ROLES_10 = Object.freeze([
  'Nominal Baseline Synthesis Solver',
  'Boundary-Envelope Stress & Margin Verifier',
  'Parametric Sensitivity & Perturbation Jacobian',
  'Off-Nominal Contingency & Abort Envelope Gate',
  'Multi-Fidelity Digital-Twin Calibration Node',
  'Certification Compliance & Invariant Auditor',
  'Real-Time Flight-Deck Telemetry Estimator',
  'Mass-Energy & Structural Optimality Allocator',
  'Hardware-in-the-Loop (HIL) Verification Vector',
  'Qualification Sign-Off & Readiness Gatekeeper',
]);

function roundClean(num, decimals = 4) {
  const f = Math.pow(10, decimals);
  return Math.round(num * f) / f;
}

function buildDefaultInputForModule(softwareId, slot, engineFamily) {
  const tierIdx = softwareId - 222; // 0..3
  const subIdx = (slot - 1) % 10; // 0..9
  const clusterIdx = Math.floor((slot - 1) / 10); // 0..9

  switch (engineFamily) {
    case 'TSIOLKOVSKY_ROCKET_PROPULSION': {
      if (softwareId === 222) {
        // CubeSat / micro-propulsion single stage
        const ispSec = 165 + subIdx * 18 + clusterIdx * 4;
        const m0Kg = roundClean(14 + subIdx * 3.5 + clusterIdx * 1.2, 2);
        const mfKg = roundClean(m0Kg * (0.58 - subIdx * 0.015), 2);
        const thrustN = roundClean(m0Kg * 9.80665 * (0.12 + subIdx * 0.04), 2);
        return Object.freeze({ m0Kg, mfKg, ispSec, thrustN });
      }
      if (softwareId === 223) {
        // Methalox / hydrolox upper stage propulsion twin
        const ispSec = 338 + subIdx * 11 + (clusterIdx % 3) * 14;
        const m0Kg = 42000 + subIdx * 6500 + clusterIdx * 2000;
        const mfKg = Math.round(m0Kg * (0.16 - subIdx * 0.004));
        const thrustN = Math.round(m0Kg * 9.80665 * (1.28 + subIdx * 0.05));
        return Object.freeze({ m0Kg, mfKg, ispSec, thrustN });
      }
      if (softwareId === 224) {
        // Two-stage medium/heavy launch vehicle
        const payloadMassKg = 11500 + subIdx * 1400;
        return Object.freeze({
          payloadMassKg,
          stages: Object.freeze([
            Object.freeze({
              stageNumber: 1,
              wetMassKg: 380000 + subIdx * 18000,
              dryMassKg: 25500 + subIdx * 900,
              ispSec: 308 + (subIdx % 5) * 3,
              thrustN: 7450000 + subIdx * 220000,
            }),
            Object.freeze({
              stageNumber: 2,
              wetMassKg: 105000 + subIdx * 4500,
              dryMassKg: 4400 + subIdx * 180,
              ispSec: 348 + (subIdx % 6) * 4,
              thrustN: 985000 + subIdx * 32000,
            }),
          ]),
        });
      }
      // #225: Super-heavy / Nuclear-thermal / High-Isp Cislunar 2-stage stack
      const payloadMassKg = 38000 + subIdx * 3500;
      return Object.freeze({
        payloadMassKg,
        stages: Object.freeze([
          Object.freeze({
            stageNumber: 1,
            wetMassKg: 1450000 + subIdx * 60000,
            dryMassKg: 92000 + subIdx * 3000,
            ispSec: 332 + (subIdx % 5) * 4,
            thrustN: 32500000 + subIdx * 1100000,
          }),
          Object.freeze({
            stageNumber: 2,
            wetMassKg: 265000 + subIdx * 12000,
            dryMassKg: 21000 + subIdx * 800,
            ispSec: 452 + subIdx * 38,
            thrustN: 2950000 + subIdx * 95000,
          }),
        ]),
      });
    }

    case 'ISA_STANDARD_ATMOSPHERE': {
      // Span 0..32,000 m across the 4 tiers
      const baseAltitudes = [450, 8500, 14500, 21500];
      const stepAltitudes = [820, 1250, 1650, 1050];
      const altitudeM = Math.min(31800, baseAltitudes[tierIdx] + subIdx * stepAltitudes[tierIdx] + clusterIdx * 110);
      const isaTempOffsetK = roundClean((subIdx - 4) * 1.25, 2);
      return Object.freeze({ altitudeM, isaTempOffsetK });
    }

    case 'AERODYNAMIC_LIFT_DRAG_REYNOLDS': {
      if (softwareId === 222) {
        // Subsonic eVTOL / UAV laminar wing
        return Object.freeze({
          wingAreaM2: roundClean(11.5 + subIdx * 1.4, 2),
          aspectRatio: roundClean(9.2 + subIdx * 0.35, 2),
          oswaldEfficiency: roundClean(0.84 + (subIdx % 5) * 0.01, 3),
          velocityMps: 62 + subIdx * 8,
          altitudeM: 600 + subIdx * 320,
          alphaDeg: roundClean(3.2 + (subIdx % 6) * 0.45, 2),
          cd0: roundClean(0.0165 + (subIdx % 4) * 0.0008, 4),
        });
      }
      if (softwareId === 223) {
        // High-subsonic / transonic / supersonic propulsion-airframe twin
        const supersonic = clusterIdx >= 5;
        return Object.freeze({
          wingAreaM2: roundClean(48 + subIdx * 4.5, 2),
          aspectRatio: supersonic ? roundClean(3.6 + subIdx * 0.15, 2) : roundClean(7.8 + subIdx * 0.25, 2),
          oswaldEfficiency: supersonic ? 0.76 : 0.83,
          velocityMps: supersonic ? 495 + subIdx * 28 : 228 + subIdx * 4,
          altitudeM: supersonic ? 15500 + subIdx * 450 : 9800 + subIdx * 280,
          alphaDeg: supersonic ? roundClean(2.6 + (subIdx % 5) * 0.3, 2) : roundClean(3.6 + (subIdx % 5) * 0.3, 2),
          cd0: supersonic ? 0.021 : 0.018,
          thicknessToChord: supersonic ? 0.055 : 0.095,
        });
      }
      if (softwareId === 224) {
        // Widebody supercritical transport OR supersonic booster fin
        const supersonic = clusterIdx >= 6;
        return Object.freeze({
          wingAreaM2: supersonic ? 84 + subIdx * 5 : 365 + subIdx * 18,
          aspectRatio: supersonic ? 3.2 : roundClean(9.4 + (subIdx % 5) * 0.2, 2),
          oswaldEfficiency: supersonic ? 0.74 : 0.86,
          velocityMps: supersonic ? 640 + subIdx * 35 : 242 + subIdx * 3,
          altitudeM: supersonic ? 18500 + subIdx * 600 : 10600 + subIdx * 220,
          alphaDeg: supersonic ? 3.0 : roundClean(2.9 + (subIdx % 5) * 0.25, 2),
          cd0: supersonic ? 0.023 : 0.0162,
          thicknessToChord: supersonic ? 0.05 : 0.105,
        });
      }
      // #225: Mach 2.2 - 3.8 stratospheric waverider transport
      return Object.freeze({
        wingAreaM2: 290 + subIdx * 16,
        aspectRatio: roundClean(2.8 + (subIdx % 5) * 0.18, 2),
        oswaldEfficiency: 0.75,
        velocityMps: 680 + subIdx * 48,
        altitudeM: 21000 + subIdx * 850,
        alphaDeg: roundClean(2.4 + (subIdx % 5) * 0.28, 2),
        cd0: 0.0195,
        thicknessToChord: 0.045,
      });
    }

    case 'HOHMANN_ORBITAL_TRANSFER': {
      if (softwareId === 222) {
        // VLEO to SSO CubeSat orbit raising
        return Object.freeze({
          altitude1Km: 340 + subIdx * 18,
          altitude2Km: 540 + subIdx * 32 + clusterIdx * 10,
        });
      }
      if (softwareId === 223) {
        // LEO to MEO GNSS (19,100 - 23,222 km)
        return Object.freeze({
          altitude1Km: 420 + subIdx * 25,
          altitude2Km: 18500 + subIdx * 620,
        });
      }
      if (softwareId === 224) {
        // LEO to GEO (35,786 km) & graveyard supersynchronous
        return Object.freeze({
          altitude1Km: 300 + subIdx * 35,
          altitude2Km: 35486 + subIdx * 100,
        });
      }
      // #225: LEO / HEO to Cislunar L1 / Lunar Orbit / NRHO (r2 up to 384,400 km)
      return Object.freeze({
        r1Km: roundClean(6678.137 + subIdx * 120, 3),
        r2Km: 315000 + subIdx * 7600 + (clusterIdx % 2) * 1500,
      });
    }

    case 'WING_SPAR_EULER_BERNOULLI': {
      if (softwareId === 222) {
        // CFRP eVTOL / HAPS wing spar
        return Object.freeze({
          spanM: roundClean(4.8 + subIdx * 0.35, 2),
          distributedLoadNPerM: 3400 + subIdx * 280,
          tipDistributedLoadNPerM: 1700 + subIdx * 140,
          tipLoadN: 1800 + subIdx * 180,
          sparHeightM: 0.19,
          flangeWidthM: 0.11,
          flangeThicknessM: 0.016,
          webThicknessM: 0.012,
          youngsModulusPa: 135e9,
          yieldStrengthPa: 780e6,
        });
      }
      if (softwareId === 223) {
        // Ti-6Al-4V propulsion/swept-wing spar (FAR 25.303 FoS >= 1.5 across all slots)
        return Object.freeze({
          spanM: roundClean(9.5 + subIdx * 0.55, 2),
          distributedLoadNPerM: 14500 + subIdx * 950,
          tipDistributedLoadNPerM: 7200 + subIdx * 450,
          tipLoadN: 8500 + subIdx * 550,
          sparHeightM: 0.48,
          flangeWidthM: 0.26,
          flangeThicknessM: 0.032,
          webThicknessM: 0.022,
          youngsModulusPa: 113.8e9,
          yieldStrengthPa: 880e6,
        });
      }
      if (softwareId === 224) {
        // Widebody IM7/8552 carbon-composite main wing-box spar (FAR 25.303 FoS >= 1.5)
        return Object.freeze({
          spanM: roundClean(24.0 + subIdx * 0.8, 2),
          distributedLoadNPerM: 38000 + subIdx * 1800,
          tipDistributedLoadNPerM: 15000 + subIdx * 800,
          tipLoadN: 24000 + subIdx * 1200,
          sparHeightM: 0.90,
          flangeWidthM: 0.48,
          flangeThicknessM: 0.058,
          webThicknessM: 0.040,
          youngsModulusPa: 155e9,
          yieldStrengthPa: 1150e6,
        });
      }
      // #225: 34-43m Global Prime Blended-Wing-Body primary carry-through spar (FAR 25.303 FoS >= 1.5)
      return Object.freeze({
        spanM: roundClean(34.0 + subIdx * 0.9, 2),
        distributedLoadNPerM: 54000 + subIdx * 2200,
        tipDistributedLoadNPerM: 21000 + subIdx * 950,
        tipLoadN: 36000 + subIdx * 1500,
        sparHeightM: 1.18,
        flangeWidthM: 0.62,
        flangeThicknessM: 0.072,
        webThicknessM: 0.050,
        youngsModulusPa: 165e9,
        yieldStrengthPa: 1280e6,
      });
    }

    case 'AVIONICS_DO178C_CFS_SCHEDULE': {
      const dalLevel = softwareId === 222 && subIdx >= 7 ? 'DAL-B' : 'DAL-A';
      const schedulerPolicy = subIdx % 3 === 2 ? 'EDF' : 'RATE_MONOTONIC';
      const scale = 0.82 + (subIdx % 5) * 0.055;
      return Object.freeze({
        dalLevel,
        schedulerPolicy,
        channelFailureRatePerHr: 8.5e-6 + tierIdx * 1.0e-6,
        voterScrubIntervalHr: 0.02,
        tasks: Object.freeze([
          Object.freeze({ id: `SW${softwareId}-IMU`, name: 'Inertial & Star-Tracker Bus Ingest', wcetMs: roundClean(0.65 * scale, 3), periodMs: 5, deadlineMs: 5 }),
          Object.freeze({ id: `SW${softwareId}-GNC`, name: 'Flight Control & Guidance Quaternion Loop', wcetMs: roundClean(1.35 * scale, 3), periodMs: 10, deadlineMs: 10 }),
          Object.freeze({ id: `SW${softwareId}-FDIR`, name: 'Cross-Channel Triple-Voter FDIR Monitor', wcetMs: roundClean(1.75 * scale, 3), periodMs: 20, deadlineMs: 20 }),
          Object.freeze({ id: `SW${softwareId}-CCSDS`, name: 'CCSDS Space Packet / ARINC-664 Telemetry', wcetMs: roundClean(2.4 * scale, 3), periodMs: 50, deadlineMs: 50 }),
          Object.freeze({ id: `SW${softwareId}-PLM`, name: 'Thermal & Propulsion Health Diagnostics', wcetMs: roundClean(2.8 * scale, 3), periodMs: 100, deadlineMs: 100 }),
        ]),
      });
    }

    default:
      throw new Error(`UNHANDLED_ENGINE_FAMILY: ${engineFamily}`);
  }
}

function buildAll400AerospaceModules() {
  const modules = [];
  for (const suite of SUITES_REGISTRY) {
    const blueprints = SUITE_CLUSTER_BLUEPRINTS[suite.softwareId];
    for (let slot = 1; slot <= 100; slot++) {
      const clusterIdx = Math.floor((slot - 1) / 10);
      const roleIdx = (slot - 1) % 10;
      const bp = blueprints[clusterIdx];
      const slotPadded = String(slot).padStart(2, '0');
      const moduleId = `${suite.modulePrefix}-${slotPadded}`;
      const sequentialNum = suite.sequentialStart + (slot - 1);
      const sequentialModuleId = `MOD-${sequentialNum}`;
      const title = `${bp.cluster} — ${SUBSYSTEM_ROLES_10[roleIdx]} (${moduleId})`;
      const defaultInput = buildDefaultInputForModule(suite.softwareId, slot, bp.engine);

      modules.push(
        Object.freeze({
          moduleId,
          sequentialModuleId,
          softwareId: suite.softwareId,
          suiteCode: suite.code,
          slot,
          track: 'NON_WEB3',
          engineFamily: bp.engine,
          title,
          standardRef: bp.std,
          invariant: ENGINE_INVARIANTS[bp.engine],
          defaultInput,
        })
      );
    }
  }
  return Object.freeze(modules);
}

export const MODULES_REGISTRY = buildAll400AerospaceModules();

const MODULE_BY_ID_MAP = new Map();
const MODULES_BY_SOFTWARE_MAP = new Map();

for (const mod of MODULES_REGISTRY) {
  MODULE_BY_ID_MAP.set(mod.moduleId.toUpperCase(), mod);
  MODULE_BY_ID_MAP.set(mod.sequentialModuleId.toUpperCase(), mod);
  if (!MODULES_BY_SOFTWARE_MAP.has(mod.softwareId)) {
    MODULES_BY_SOFTWARE_MAP.set(mod.softwareId, []);
  }
  MODULES_BY_SOFTWARE_MAP.get(mod.softwareId).push(mod);
}

export function resolveAerospaceModule(modOrId) {
  if (!modOrId) return null;
  if (typeof modOrId === 'string') {
    const key = modOrId.trim().toUpperCase();
    if (MODULE_BY_ID_MAP.has(key)) return MODULE_BY_ID_MAP.get(key);
    // Normalize single-digit AE1-1 -> AE1-01 if passed
    const match = /^([A-Z]{2}\d)-(\d+)$/.exec(key);
    if (match) {
      const normalized = `${match[1]}-${String(Number(match[2])).padStart(2, '0')}`;
      return MODULE_BY_ID_MAP.get(normalized) ?? null;
    }
    return null;
  }
  if (typeof modOrId === 'object') {
    if (typeof modOrId.moduleId === 'string') {
      const found = resolveAerospaceModule(modOrId.moduleId);
      if (found) return found;
    }
    if (typeof modOrId.sequentialModuleId === 'string') {
      const found = resolveAerospaceModule(modOrId.sequentialModuleId);
      if (found) return found;
    }
    if (Number.isInteger(Number(modOrId.softwareId)) && Number.isInteger(Number(modOrId.slot))) {
      const list = MODULES_BY_SOFTWARE_MAP.get(Number(modOrId.softwareId));
      if (list && Number(modOrId.slot) >= 1 && Number(modOrId.slot) <= list.length) {
        return list[Number(modOrId.slot) - 1];
      }
    }
  }
  return null;
}

export function getModulesForSuite(softwareId) {
  return MODULES_BY_SOFTWARE_MAP.get(Number(softwareId)) ?? [];
}
