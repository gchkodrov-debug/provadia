#!/usr/bin/env node
// PROVADIA v72.0.0 — Progressive Staged 10-Part Showroom & Catalog Builder + Headless Chromium Verifier
// Supports Phases 1, 2, 3, and 4 across Suites #222–#265 (Lanes 9–17, up to 265 Softwares / 11,676 Modules / 123 Showrooms).
// Usage:
//   node scripts/build_and_verify_expansion_phase.mjs --max-suite 245   (Phase 1: #236-#245)
//   node scripts/build_and_verify_expansion_phase.mjs --max-suite 255   (Phase 2: #246-#255)
//   node scripts/build_and_verify_expansion_phase.mjs --max-suite 265   (Phase 3 & 4: #256-#265)
// Zero pseudo-random calls | Zero boxed media tags | Zero dead buttons | Citizen Passport | A PROVADIA Production.

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = '/root/provadia-forge';
const SHOWROOMS_DIR = path.join(ROOT, 'v72_organism/showrooms');
const CATALOG_DIR = path.join(ROOT, 'v72_organism/catalog');
const MODULES_DIR = path.join(ROOT, 'v72_organism/modules');
const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';

function parseArgInt(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && process.argv[idx + 1]) return Number(process.argv[idx + 1]);
  return fallback;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmtUsd(centsStr) {
  const c = BigInt(centsStr);
  const whole = (c / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const rem = (c % 100n).toString().padStart(2, '0');
  return `$${whole}.${rem}`;
}

const FAMILY_SPECS = {
  AERO: {
    laneImportPath: '../lanes/lane9_aerospace_400/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane9_aerospace_400/index.mjs',
    navHref: '../../provadia_222_225_aerospace_mega_os.html',
    navLabel: 'SUITE-AERO-400 MEGA OS Cockpit',
    defaultFrame: 120,
    sectionLabel: 'Section 12 · Aerospace Engineering MEGA OS',
    solverTitle: 'Live Aerospace Physics & Avionics ESM Solvers (Tsiolkovsky · Hohmann · ISA/Mach · Wing Spar · DO-178C)',
    primaryBtnLabel: 'Run Tsiolkovsky + Hohmann + Mach Solver',
    secondaryBtnLabel: 'Run Wing Spar FoS + DO-178C / NASA cFS',
    params: [
      ['param-a', 'Specific Impulse Isp (s)', '380'],
      ['param-b', 'Stage Wet Mass m0 (kg)', '120000'],
      ['param-c', 'Stage Dry Mass mf (kg)', '18000'],
      ['param-d', 'Target Orbit Radius r2 (km)', '42164'],
    ],
    defaults: { a: 380, b: 120000, c: 18000, d: 42164 },
  },
  ARCH: {
    laneImportPath: '../lanes/lane10_architecture_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane10_architecture_500/index.mjs',
    navHref: '../../provadia_226_230_architecture_mega_os.html',
    navLabel: 'SUITE-ARCH-500 MEGA OS Cockpit',
    defaultFrame: 96,
    sectionLabel: 'Section 13 · Architecture, Structural, Bridge & TBM Tunnel MEGA OS',
    solverTitle: 'Live Structural, Bridge, Seismic & TBM ESM Solvers (Catenary Bridge · ASCE-7 · TBM-04 · ACI-318 · Hardy-Cross)',
    primaryBtnLabel: 'Run Bridge Tension + ASCE-7 Seismic + TBM',
    secondaryBtnLabel: 'Run Continuous Beam + RC Column + Hardy-Cross',
    params: [
      ['param-a', 'Bridge Main Span L (m)', '1420'],
      ['param-b', 'Main Cable Sag f (m)', '142'],
      ['param-c', 'Deck Uniform Load w (kN/m)', '135'],
      ['param-d', 'Supertall Tower Height H (m)', '828'],
    ],
    defaults: { a: 1420, b: 142, c: 135, d: 828 },
  },
  AUTO_RAIL: {
    laneImportPath: '../lanes/lane11_auto_rail_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane11_auto_rail_500/index.mjs',
    navHref: '../../provadia_231_235_auto_rail_mega_os.html',
    navLabel: 'SUITE-AUTO-RAIL-500 MEGA OS Cockpit',
    defaultFrame: 144,
    sectionLabel: 'Section 14 · Automotive, 800V EV, Train, Track & Signalling MEGA OS',
    solverTitle: 'Live 800V EV, UIC 60 Hertzian Contact & ETCS ESM Solvers (EV Wh/km · 842 MPa Hertz · ETCS SUBSET-026 · ASIL-D)',
    primaryBtnLabel: 'Run 800V EV Range + UIC 60 Hertz + ETCS',
    secondaryBtnLabel: 'Run EN 13803 Cant + ISO 26262 ASIL-D FMEDA',
    params: [
      ['param-a', 'Cruise / Train Speed (km/h)', '240'],
      ['param-b', '800V EV Battery Pack (kWh)', '105'],
      ['param-c', 'Aerodynamic Drag Cd', '0.18'],
      ['param-d', 'UIC 60 Wheel Normal Load (kN)', '85'],
    ],
    defaults: { a: 240, b: 105, c: 0.18, d: 85 },
  },
  ENERGY: {
    laneImportPath: '../lanes/lane12_energy_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane12_energy_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-ENERGY-500 Catalog',
    defaultFrame: 108,
    sectionLabel: 'Section 16 · Lane 12 Energy, SMR, Fusion, BESS, Green H2 & Offshore Wind MEGA OS',
    solverTitle: 'Live SMR Decay Heat, Tokamak Lawson/q95, BigInt BESS Dispatch, Faraday Green H2 & Offshore Wind BEM Solvers',
    primaryBtnLabel: 'Run SMR Decay Heat + Tokamak q95 + Offshore Wind BEM',
    secondaryBtnLabel: 'Run BigInt LFP BESS Dispatch + Faraday Green H2',
    params: [
      ['param-a', 'SMR Rated Thermal Power (MWth)', '300'],
      ['param-b', 'Time After Scram (s)', '3600'],
      ['param-c', 'Tokamak Toroidal Field B_T (T)', '5.3'],
      ['param-d', 'Offshore Hub Wind Speed (m/s)', '11.5'],
    ],
    defaults: { a: 300, b: 3600, c: 5.3, d: 11.5 },
  },
  BIOTECH: {
    laneImportPath: '../lanes/lane13_biotech_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane13_biotech_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-BIOTECH-500 Catalog',
    defaultFrame: 114,
    sectionLabel: 'Section 16 · Lane 13 Bio-Process, Sequence DP, Torsion/RMSD, Cleanroom & 21 CFR 11 MEGA OS',
    solverTitle: 'Live Deterministic Bio-Engineering Math Solvers (Sequence DP/k-mer · Quaternion RMSD · Monod OTR/kLa · ISO 14644 · 21 CFR 11 Merkle)',
    primaryBtnLabel: 'Run Sequence DP + Bioreactor Monod OTR + ISO Cleanroom ACH',
    secondaryBtnLabel: 'Run Quaternion Backbone RMSD + 21 CFR Part 11 Merkle Audit',
    params: [
      ['param-a', 'Canonical k-mer Window Size k', '4'],
      ['param-b', 'Feed Substrate Concentration S0 (g/L)', '40'],
      ['param-c', 'Volumetric Mass-Transfer kLa (1/hr)', '180'],
      ['param-d', 'Cleanroom HEPA Supply Airflow (m3/h)', '12000'],
    ],
    defaults: { a: 4, b: 40, c: 180, d: 12000 },
  },
  MARITIME: {
    laneImportPath: '../lanes/lane14_maritime_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane14_maritime_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-MARITIME-500 Catalog',
    defaultFrame: 126,
    sectionLabel: 'Section 17 · Lane 14 Naval Architecture, Hydrostatics, Propulsion & Port Gantry MEGA OS',
    solverTitle: 'Live Naval Hydrostatics GM, ITTC-1957 Hull Propulsion, TEU Container Stowage, STS Gantry & IMO CII Trim Solvers',
    primaryBtnLabel: 'Run Metacentric Height GM + ITTC-1957 Hull Propulsion',
    secondaryBtnLabel: 'Run TEU Container Stowage + STS Gantry + Ballast Trim/CII',
    params: [
      ['param-a', 'Vessel Molded Beam B (m)', '48'],
      ['param-b', 'Design Draft T (m)', '14.5'],
      ['param-c', 'Service Speed V (knots)', '21'],
      ['param-d', 'Waterline Length L_WL (m)', '366'],
    ],
    defaults: { a: 48, b: 14.5, c: 21, d: 366 },
  },
  QUANTUM: {
    laneImportPath: '../lanes/lane15_quantum_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane15_quantum_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-QUANTUM-500 Catalog',
    defaultFrame: 132,
    sectionLabel: 'Section 17 · Lane 15 Post-Quantum Lattice, Tensor Networks, Surface-Code QEC & Cryo MEGA OS',
    solverTitle: 'Live NIST ML-KEM/ML-DSA Lattice NTT, Tensor Contraction DP, Surface-Code Threshold, Dilution Cryo & QUBO/Ising Solvers',
    primaryBtnLabel: 'Run ML-KEM/ML-DSA NTT + Surface-Code Threshold + Dilution Cryo',
    secondaryBtnLabel: 'Run Tensor-Network Contraction Optimizer + QUBO/Ising Solver',
    params: [
      ['param-a', 'Rotated Surface-Code Distance d', '19'],
      ['param-b', 'Physical Gate Error Rate p', '0.001'],
      ['param-c', 'Cryostat Active Qubit Count', '256'],
      ['param-d', 'ML-KEM Ring Modulus q', '3329'],
    ],
    defaults: { a: 19, b: 0.001, c: 256, d: 3329 },
  },
  AGRI_WATER: {
    laneImportPath: '../lanes/lane16_agri_water_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane16_agri_water_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-AGRI-WATER-500 Catalog',
    defaultFrame: 102,
    sectionLabel: 'Section 18 · Lane 16 Precision Irrigation, SWRO Desalination, Soil NPK, Janssen Silos & Cold-Chain MEGA OS',
    solverTitle: 'Live Drip Irrigation Hydraulics, SWRO Desalination PX-ERD, BigInt Soil NPK, EN 1991-4 Janssen Silo & Psychrometric Solvers',
    primaryBtnLabel: 'Run Irrigation Uniformity + SWRO Desalination + Janssen Silo',
    secondaryBtnLabel: 'Run BigInt Soil NPK Mass-Balance + Cold-Chain Psychrometrics',
    params: [
      ['param-a', 'Lateral Manifold Flow Rate (L/h)', '4800'],
      ['param-b', 'Drip Lateral Length (m)', '180'],
      ['param-c', 'SWRO Feed Pressure (bar)', '62'],
      ['param-d', 'Grain Silo Diameter D (m)', '18'],
    ],
    defaults: { a: 4800, b: 180, c: 62, d: 18 },
  },
  TELECOM_SAT: {
    laneImportPath: '../lanes/lane17_telecom_sat_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane17_telecom_sat_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-TELECOM-SAT-500 Catalog',
    defaultFrame: 138,
    sectionLabel: 'Section 18 · Lane 17 RF Link Budget, Phased-Array, LEO Constellation, DWDM Fiber & LDPC/Polar MEGA OS',
    solverTitle: 'Live ITU-R RF Rain-Fade Link Budget, URA Phased-Array Beamforming, LEO Doppler, DWDM OSNR & 5G LDPC/Polar Solvers',
    primaryBtnLabel: 'Run Ka-Band RF Rain-Fade Link Budget + LEO Doppler',
    secondaryBtnLabel: 'Run URA Phased-Array + Fiber DWDM OSNR + LDPC/Polar BER',
    params: [
      ['param-a', 'Carrier Frequency (GHz)', '28.5'],
      ['param-b', 'ITU-R Rain Rate R_0.01 (mm/h)', '25'],
      ['param-c', 'LEO Orbital Shell Altitude (km)', '550'],
      ['param-d', 'Ground Elevation Angle (deg)', '35'],
    ],
    defaults: { a: 28.5, b: 25, c: 550, d: 35 },
  },
  HYPER_3D4D: {
    laneImportPath: '../lanes/lane18_hyper_3d4d_400/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane18_hyper_3d4d_400/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-HYPER-3D4D-400 Catalog',
    defaultFrame: 96,
    sectionLabel: 'Section 19 · Lane 18 Native Editable Hyper-3D/4D Geometry, CAD/CSG, glTF 2.0 & OpenUSD (.usda) MEGA OS',
    solverTitle: 'Live Watertight Quad-Mesh + BANG Part-Splitting + SO(4) 4D Spatiotemporal + B-Rep/CSG + 3D Tiles + glTF 2.0 / OpenUSD Solvers',
    primaryBtnLabel: 'Run Watertight Quad-Mesh + BANG PBR Rig + 4D SO(4) Octree',
    secondaryBtnLabel: 'Run B-Rep/CSG + GD&T + City 3DTiles + glTF/OpenUSD Parity',
    params: [],
    defaults: { a: 1, b: 1, c: 1, d: 1 },
  },
  CYBER: {
    laneImportPath: '../lanes/lane19_cyber_soc_700/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane19_cyber_soc_700/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-CYBER-SOC-700 Catalog',
    defaultFrame: 104,
    sectionLabel: 'Lane 19 · Sovereign Cybersecurity, Zero-Trust SOC, Attack-Graph, SIEM & SBOM MEGA OS',
    solverTitle: 'Live Zero-Trust Policy Lattice, Attack-Graph Min-Cut, Deterministic SIEM Correlation, SBOM DAG & Incident-Response Solvers',
    primaryBtnLabel: 'Run Zero-Trust SOC + Attack-Graph Min-Cut + SIEM Correlation',
    secondaryBtnLabel: 'Run SBOM Dependency Graph + Cryptographic Policy Proofs + Playbook',
    params: [
      ['param-a', 'Attack-Graph Node Count', '64'],
      ['param-b', 'SIEM Telemetry Window (min)', '15'],
      ['param-c', 'SBOM Transitive Depth', '8'],
      ['param-d', 'Zero-Trust Quorum Threshold', '3'],
    ],
    defaults: { a: 64, b: 15, c: 8, d: 3 },
  },
  SEMI_EDA: {
    laneImportPath: '../lanes/lane20_semi_eda_700/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane20_semi_eda_700/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-SEMI-EDA-700 Catalog',
    defaultFrame: 112,
    sectionLabel: 'Lane 20 · Semiconductor & Chip Design (EDA), RTL, STA, Placement, SPICE, DRC & EUV MEGA OS',
    solverTitle: 'Live RTL Graph Check, Static Timing Analysis (STA), Floorplan/HPWL Placement, SPICE MNA, DRC & 13.5nm EUV Lithography Solvers',
    primaryBtnLabel: 'Run RTL Graph + Static Timing Analysis (STA) + HPWL Placement',
    secondaryBtnLabel: 'Run SPICE Nodal MNA + DRC Geometry + 13.5nm EUV Rayleigh Mask',
    params: [
      ['param-a', 'Clock Frequency Target (MHz)', '3200'],
      ['param-b', 'EUV Wavelength lambda (nm)', '13.5'],
      ['param-c', 'High-NA Numerical Aperture', '0.55'],
      ['param-d', 'Macro Cell Count', '16'],
    ],
    defaults: { a: 3200, b: 13.5, c: 0.55, d: 16 },
  },
  ERP_BI: {
    laneImportPath: '../lanes/lane21_erp_crm_bi_700/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane21_erp_crm_bi_700/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-ERP-CRM-BI-700 Catalog',
    defaultFrame: 118,
    sectionLabel: 'Lane 21 · Global Multi-Entity ERP, General Ledger, ASC-606/IFRS, CRM, BI Lakehouse, ITIL & FinOps MEGA OS',
    solverTitle: 'Live BigInt Double-Entry General Ledger, ASC-606/IFRS Close, CRM Markov Pipeline, BI Query Cost, ITIL & FinOps Chargeback Solvers',
    primaryBtnLabel: 'Run Multi-Entity BigInt GL Trial Balance + ASC-606/IFRS Close',
    secondaryBtnLabel: 'Run CRM Pipeline + BI Lakehouse Optimizer + ITIL + FinOps Chargeback',
    params: [
      ['param-a', 'Contract Value (USD)', '1250000'],
      ['param-b', 'Consolidation Entities', '6'],
      ['param-c', 'Lakehouse Join Relations', '8'],
      ['param-d', 'Monthly Cloud Spend (USD)', '420000'],
    ],
    defaults: { a: 1250000, b: 6, c: 8, d: 420000 },
  },
  INSURE_CAT: {
    laneImportPath: '../lanes/lane22_insure_cat_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane22_insure_cat_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-INSURE-CAT-500 Catalog',
    defaultFrame: 124,
    sectionLabel: 'Lane 22 · Actuarial Insurance, Quasi-Monte-Carlo Catastrophe EP Curves, Reinsurance & Reserving MEGA OS',
    solverTitle: 'Live Deterministic Halton/Sobol Catastrophe Loss EP/TVaR, Reinsurance XoL Treaty Layering, Chain-Ladder/BF IBNR & Peril Solvers',
    primaryBtnLabel: 'Run Quasi-MC Catastrophe EP/PML/TVaR + Reinsurance Treaty Layering',
    secondaryBtnLabel: 'Run Chain-Ladder/BF Claims Reserving + Flood/Fire/Cyber Risk Score',
    params: [
      ['param-a', 'Quasi-MC Halton Scenarios', '256'],
      ['param-b', 'Treaty Attachment Point (USD)', '10000000'],
      ['param-c', 'Treaty Layer Limit (USD)', '50000000'],
      ['param-d', 'Return Period Target (Years)', '250'],
    ],
    defaults: { a: 256, b: 10000000, c: 50000000, d: 250 },
  },
  ROBOT_MES: {
    laneImportPath: '../lanes/lane23_robot_mes_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane23_robot_mes_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-ROBOT-MES-500 Catalog',
    defaultFrame: 130,
    sectionLabel: 'Lane 23 · 6-DOF Robotics Inverse Kinematics, PLC IEC 61131-3 Ladder, Factory MES, AGV & WMS MEGA OS',
    solverTitle: 'Live Denavit-Hartenberg 6-DOF IK/FK, PLC Ladder Safety Interlock Verifier, Job-Shop MES OEE, Conflict-Free AGV & WMS Solvers',
    primaryBtnLabel: 'Run 6-DOF Robotics IK/FK + PLC Ladder Safety Interlock Check',
    secondaryBtnLabel: 'Run Factory MES Job-Shop Schedule + AGV Swarm MAPF + WMS Slotting',
    params: [
      ['param-a', 'Target End-Effector X (mm)', '420'],
      ['param-b', 'Target End-Effector Y (mm)', '180'],
      ['param-c', 'Target End-Effector Z (mm)', '310'],
      ['param-d', 'Active AGV Fleet Count', '8'],
    ],
    defaults: { a: 420, b: 180, c: 310, d: 8 },
  },
  SUPPLY_COLD: {
    laneImportPath: '../lanes/lane24_supply_cold_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane24_supply_cold_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-SUPPLY-COLD-500 Catalog',
    defaultFrame: 136,
    sectionLabel: 'Lane 24 · Global Multimodal Supply Chain, CVRPTW Routing, HS-Code Customs Tariff, Cold-Chain & Safety-Stock MEGA OS',
    solverTitle: 'Live Multimodal Route Optimizer, Time-Window VRP, BigInt HS-Code Customs Duty, Arrhenius/Newton Cold-Chain & (s,Q) Safety-Stock Solvers',
    primaryBtnLabel: 'Run Multimodal Supply Chain + Last-Mile CVRPTW + BigInt Customs Tariff',
    secondaryBtnLabel: 'Run Cold-Chain Thermal Decay MKT + Multi-Echelon Safety-Stock',
    params: [
      ['param-a', 'Delivery Stops Count', '16'],
      ['param-b', 'Reefer Core Temp T0 (°C)', '4.0'],
      ['param-c', 'Ambient Excursion Temp (°C)', '28.0'],
      ['param-d', 'Lead Time (Days)', '14'],
    ],
    defaults: { a: 16, b: 4.0, c: 28.0, d: 14 },
  },
  MINING_GEO: {
    laneImportPath: '../lanes/lane25_mining_geo_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane25_mining_geo_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-MINING-GEO-500 Catalog',
    defaultFrame: 142,
    sectionLabel: 'Lane 25 · 3D Ordinary Kriging Block Models, Lerchs-Grossmann Open-Pit, Fleet Dispatch & Refining Mass-Balance MEGA OS',
    solverTitle: 'Live 3D Variogram & Ordinary Kriging, Lerchs-Grossmann Max-Closure Open-Pit Shell, Haulage Dispatch & Hydromet Mass-Balance Solvers',
    primaryBtnLabel: 'Run 3D Kriging Ore-Grade Block Model + Lerchs-Grossmann Open-Pit',
    secondaryBtnLabel: 'Run Haul-Truck Fleet Dispatch + Critical-Mineral Refining Mass Balance',
    params: [
      ['param-a', 'Cutoff Ore Grade (g/t)', '1.45'],
      ['param-b', 'Variogram Range a (m)', '85'],
      ['param-c', 'Active Haul Trucks', '24'],
      ['param-d', 'Leach Recovery Target (%)', '92'],
    ],
    defaults: { a: 1.45, b: 85, c: 24, d: 92 },
  },
  HEALTH_OPS: {
    laneImportPath: '../lanes/lane26_health_ops_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane26_health_ops_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-HEALTH-OPS-500 Catalog',
    defaultFrame: 116,
    sectionLabel: 'Lane 26 · Hospital Operations Scheduling, FHIR R4 Interoperability, EDC Randomization & Revenue-Cycle Billing (Operations Math Only)',
    solverTitle: 'Live Hospital OR/Roster Scheduling, HL7 FHIR R4 Schema Validator, Deterministic Block Randomization & BigInt EDI 837/835 Billing Solvers',
    primaryBtnLabel: 'Run Hospital OR/Shift Roster + HL7 FHIR R4 Bundle Validator',
    secondaryBtnLabel: 'Run Deterministic Stratum Balance + BigInt Revenue-Cycle Reconciliation',
    params: [
      ['param-a', 'Operating Rooms Scheduled', '12'],
      ['param-b', 'Staff Roster Count', '40'],
      ['param-c', 'Enrollment Block Capacity', '120'],
      ['param-d', 'Claim Batch Lines', '96'],
    ],
    defaults: { a: 12, b: 40, c: 120, d: 96 },
  },
  LEGAL_TAX: {
    laneImportPath: '../lanes/lane27_legal_tax_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane27_legal_tax_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-LEGAL-TAX-500 Catalog',
    defaultFrame: 122,
    sectionLabel: 'Lane 27 · Cross-Border VAT/GST Rule Engine, E-Discovery Citation Graph, Contract Obligation Ledger & AI-Governance Audit MEGA OS',
    solverTitle: 'Live BigInt Cross-Border VAT/Withholding Engine, E-Discovery SimHash/Citation PageRank, Obligation State-Machine & RFC-6962 Governance Solvers',
    primaryBtnLabel: 'Run BigInt Cross-Border VAT/Sales-Tax + E-Discovery Citation Graph',
    secondaryBtnLabel: 'Run Contract Obligation Deadline Ledger + Regulatory Merkle Proof Trail',
    params: [
      ['param-a', 'VAT/GST Rate (bps)', '2000'],
      ['param-b', 'Invoice Net Amount (USD)', '125000'],
      ['param-c', 'Corpus Document Nodes', '24'],
      ['param-d', 'Contract Milestones', '16'],
    ],
    defaults: { a: 2000, b: 125000, c: 24, d: 16 },
  },
  AI_FACTORY: {
    laneImportPath: '../lanes/lane28_ai_factory_700/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane28_ai_factory_700/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-AI-FACTORY-700 Catalog',
    defaultFrame: 120,
    sectionLabel: 'Lane 28 · Sovereign Self-Knowing Meta-Factory: Self-Atlas, 9-Stage AST Foundry, Multi-Agent Harness, MCP Compiler, RLVR & Governor',
    solverTitle: 'Live Self-Atlas Introspection, 9-Stage Software-Inside-Software Foundry, DAG Harness, MCP Schema Compiler, RLVR/GRPO, GGUF Arena & Governor',
    primaryBtnLabel: 'Run Self-Atlas Introspection + 9-Stage AST Foundry + MCP Compiler',
    secondaryBtnLabel: 'Run Multi-Agent DAG + RLVR/SimHash Factory + GGUF Zero-Regression + Governor',
    params: [
      ['param-a', 'Organism Lanes Indexed', '28'],
      ['param-b', 'Total Built Softwares', '327'],
      ['param-c', 'Total Deterministic Modules', '17876'],
      ['param-d', 'Max Repair Retry Budget', '5'],
    ],
    defaults: { a: 28, b: 327, c: 17876, d: 5 },
  },
  SPATIAL_AUDIO: {
    laneImportPath: '../lanes/lane29_spatial_audio_8d_500/index.mjs',
    laneFsPath: 'v72_organism/lanes/lane29_spatial_audio_8d_500/index.mjs',
    navHref: './index.html',
    navLabel: 'SUITE-SPATIAL-AUDIO-8D-500 Catalog',
    defaultFrame: 108,
    sectionLabel: 'Lane 29 · Spatial Audio, 8D Tempo-Locked Orbit, Woodworth HRTF Binaural, 7th-Order 64-Ch Ambisonics, Object Cinema & Cabin WFS MEGA OS',
    solverTitle: 'Live 8D Auto-Pan (<190Hz Mono Sub + Stereo WAV), Woodworth HRTF ITD/ILD, 7th-Order 64-Ch ACN/SN3D Ambisonics, BS.1770 LUFS & Cabin WFS Solvers',
    primaryBtnLabel: 'Run 8D Orbit (<190Hz Sub) + Woodworth HRTF + 64-Ch ACN/SN3D HOA',
    secondaryBtnLabel: 'Run 128-Track Object Room/BS.1770 LUFS + Cabin ToF/WFS + Stem Merkle',
    params: [],
    defaults: { a: 6.0, b: 42.0, c: 16.0, d: 7 },
  },
};

function getFamilyForSid(sid) {
  if (sid >= 222 && sid <= 225) return 'AERO';
  if (sid >= 226 && sid <= 230) return 'ARCH';
  if (sid >= 231 && sid <= 235) return 'AUTO_RAIL';
  if (sid >= 236 && sid <= 240) return 'ENERGY';
  if (sid >= 241 && sid <= 245) return 'BIOTECH';
  if (sid >= 246 && sid <= 250) return 'MARITIME';
  if (sid >= 251 && sid <= 255) return 'QUANTUM';
  if (sid >= 256 && sid <= 260) return 'AGRI_WATER';
  if (sid >= 261 && sid <= 265) return 'TELECOM_SAT';
  if (sid >= 266 && sid <= 269) return 'HYPER_3D4D';
  if (sid >= 270 && sid <= 276) return 'CYBER';
  if (sid >= 277 && sid <= 283) return 'SEMI_EDA';
  if (sid >= 284 && sid <= 290) return 'ERP_BI';
  if (sid >= 291 && sid <= 295) return 'INSURE_CAT';
  if (sid >= 296 && sid <= 300) return 'ROBOT_MES';
  if (sid >= 301 && sid <= 305) return 'SUPPLY_COLD';
  if (sid >= 306 && sid <= 310) return 'MINING_GEO';
  if (sid >= 311 && sid <= 315) return 'HEALTH_OPS';
  if (sid >= 316 && sid <= 320) return 'LEGAL_TAX';
  if (sid >= 321 && sid <= 327) return 'AI_FACTORY';
  return 'SPATIAL_AUDIO';
}

function buildShowroomHtml(sw, bundle, totalShowrooms) {
  const sid = sw.softwareId;
  const code = sw.code;
  const title = sw.title;
  const fam = getFamilyForSid(sid);
  const fspec = FAMILY_SPECS[fam];
  const skin = sw.driveVideoSkin;

  const retailStr = fmtUsd(sw.retailUsdCents);
  const coinStr = fmtUsd(sw.coinPriceUsdCents);
  const bundleRetailStr = fmtUsd(bundle.bundleRetailUsdCents);
  const bundleCoinStr = fmtUsd(bundle.bundleCoinUsdCents);
  const bundleSaveStr = fmtUsd(bundle.bundleSavingsUsdCents);

  const stages = ['PRESENT', 'AWAKEN', 'SEPARATE', 'REVEAL', 'EXPLAIN', 'DEMONSTRATE', 'REASSEMBLE'];
  const stageBtns = stages
    .map((st, i) => `<button class="btn stage-chip" data-surfer-stage="${i}">${i + 1}. ${st}</button>`)
    .join('\n        ');

  const paramInputs = fspec.params
    .map(
      ([pid, plbl, pval]) =>
        `<label class="field-lbl" for="${pid}">${escapeHtml(plbl)}<input id="${pid}" type="number" step="any" value="${pval}" /></label>`
    )
    .join('\n          ');

  const cfgJson = JSON.stringify({
    softwareId: sid,
    suiteCode: code,
    title,
    family: fam,
    familySuiteCount: bundle.softwareIds.length,
    megaBundleCode: bundle.bundleCode,
    retailUsdCents: String(sw.retailUsdCents),
    coinPriceUsdCents: String(sw.coinPriceUsdCents),
    bundleRetailUsdCents: String(bundle.bundleRetailUsdCents),
    bundleCoinUsdCents: String(bundle.bundleCoinUsdCents),
    skinId: sw.skinId,
    defaultFrame: fspec.defaultFrame,
    driveVideoSkin: skin,
    solverDefaults: fspec.defaults,
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PROVADIA #${sid} · ${escapeHtml(code)} — 10-Part Living Product Showroom</title>
  <style>
    :root {
      --obsidian: #050505;
      --panel: rgba(9, 11, 16, 0.92);
      --gold: #d4af37;
      --gold-bright: #f6dc84;
      --cyan: #38bdf8;
      --emerald: #00e5a0;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: radial-gradient(circle at 50% 0%, #141108 0%, var(--obsidian) 56%);
      color: #f4f7ff;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      min-height: 100vh;
    }
    header {
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;
      padding: 18px 28px; border-bottom: 1px solid rgba(212, 175, 55, 0.45);
      background: linear-gradient(180deg, rgba(18, 14, 7, 0.95), rgba(5, 5, 7, 0.96));
    }
    .brand { font-family: Georgia, serif; font-size: 19px; color: var(--gold-bright); letter-spacing: 0.08em; }
    .sub { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; color: #a5d8ff; margin-top: 5px; }
    .btn {
      cursor: pointer; text-decoration: none; display: inline-block; padding: 8px 13px; font-size: 12px; font-weight: 600;
      color: var(--gold-bright); background: rgba(15, 17, 24, 0.94); border: 1px solid rgba(212, 175, 55, 0.48);
      border-radius: 8px; transition: background 0.15s, border-color 0.15s;
    }
    .btn:hover, .btn.active-stage { background: rgba(212, 175, 55, 0.22); border-color: var(--gold-bright); }
    .btn.emerald { border-color: rgba(0, 229, 160, 0.5); color: var(--emerald); }
    .btn.cyan { border-color: rgba(56, 189, 248, 0.5); color: var(--cyan); }
    main { max-width: 1480px; margin: 0 auto; padding: 22px 26px 56px; display: grid; grid-template-columns: 1.38fr 1fr; gap: 22px; }
    @media (max-width: 1080px) { main { grid-template-columns: 1fr; } }
    .panel { background: var(--panel); border: 1px solid rgba(212, 175, 55, 0.38); border-radius: 14px; padding: 18px; box-shadow: 0 0 28px rgba(212, 175, 55, 0.07); }
    .full-span { grid-column: 1 / -1; }
    h2 { font-family: Georgia, serif; font-size: 16px; color: var(--gold-bright); margin-bottom: 10px; letter-spacing: 0.03em; }
    #surfer-canvas { width: 100%; height: auto; aspect-ratio: 16 / 9; background: #050505; border-radius: 10px; border: 1px solid rgba(212, 175, 55, 0.28); display: block; }
    .hud-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-top: 10px; font-family: ui-monospace, monospace; font-size: 11px; color: var(--emerald); }
    #frame-scrubber { width: 100%; margin-top: 9px; accent-color: var(--gold); }
    .btn-row { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
    .price-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
    .price-card { padding: 11px 13px; border-radius: 10px; border: 1px solid rgba(212, 175, 55, 0.36); background: rgba(212, 175, 55, 0.06); font-family: ui-monospace, monospace; font-size: 12px; line-height: 1.45; }
    .price-card.bundle { border-color: rgba(0, 229, 160, 0.42); background: rgba(0, 229, 160, 0.06); }
    .readout-box { margin-top: 10px; padding: 10px 12px; border-radius: 8px; background: rgba(56, 189, 248, 0.08); border: 1px solid rgba(56, 189, 248, 0.32); font-family: ui-monospace, monospace; font-size: 11px; color: #c5e8ff; white-space: pre-wrap; word-break: break-word; max-height: 220px; overflow-y: auto; }
    .param-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; margin: 10px 0; }
    .field-lbl { display: flex; flex-direction: column; gap: 4px; font-family: ui-monospace, monospace; font-size: 11px; color: var(--gold-bright); }
    .field-lbl input, .explorer-bar input, .explorer-bar select { padding: 8px 10px; border-radius: 7px; border: 1px solid rgba(212, 175, 55, 0.4); background: #07090e; color: #f8fafc; font-family: ui-monospace, monospace; font-size: 12px; }
    .explorer-bar { display: grid; grid-template-columns: 240px 1fr auto auto; gap: 8px; align-items: center; margin-bottom: 12px; }
    @media (max-width: 900px) { .explorer-bar { grid-template-columns: 1fr; } }
    .parts-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 11px; }
    @media (max-width: 960px) { .parts-grid { grid-template-columns: repeat(2, 1fr); } }
    .part-card { background: rgba(11, 13, 19, 0.94); border: 1px solid rgba(212, 175, 55, 0.30); border-radius: 10px; padding: 12px; font-size: 11px; line-height: 1.45; color: #dbe4f3; }
    .part-card strong { display: block; color: var(--gold-bright); margin-bottom: 4px; font-family: ui-monospace, monospace; }
    table { width: 100%; border-collapse: collapse; font-family: ui-monospace, monospace; font-size: 11px; }
    th, td { text-align: left; padding: 8px 9px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
    th { color: var(--gold-bright); }
    footer { text-align: center; padding: 18px; font-size: 11px; color: var(--muted); border-top: 1px solid rgba(212, 175, 55, 0.26); font-family: ui-monospace, monospace; }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="brand">#${sid} · ${escapeHtml(code)} — ${escapeHtml(title)}</div>
      <div class="sub">
        ${escapeHtml(fspec.sectionLabel)} · 100 DETERMINISTIC MODULES (${escapeHtml(sw.modulePrefix)}-01..100) ·
        STRICT_MODULE_BOUNDARY · Citizen Passport ·
        <span id="active-skin-label">SKIN #${sw.skinId} · ${escapeHtml(skin.fileName)} (${escapeHtml(skin.sizeLabel)})</span>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn cyan" href="${fspec.navHref}">${escapeHtml(fspec.navLabel)}</a>
      <a class="btn" href="./index.html">All ${totalShowrooms} Showrooms</a>
      <a class="btn" href="../../gate00_supreme.html">GATE-00 SUPREME</a>
    </div>
  </header>

  <main>
    <section class="panel">
      <h2>Part 1–2 · 240-Frame 30fps Horological Blueprint &lt;canvas&gt; &amp; 7-Stage AI Surfer Choreography (0 Boxed Media Tags)</h2>
      <canvas id="surfer-canvas" width="1280" height="720"></canvas>
      <div class="hud-row">
        <span id="frame-label">FRAME ${String(fspec.defaultFrame).padStart(3, '0')} / 240 · 30 FPS HOROLOGICAL CANVAS</span>
        <span id="stage-label">STAGE 4/7 · REVEAL</span>
      </div>
      <input id="frame-scrubber" type="range" min="1" max="240" value="${fspec.defaultFrame}" />
      <div class="btn-row">
        <button class="btn emerald" id="btn-play">Play 30fps Awaken</button>
        <button class="btn" id="btn-awaken-stage">Jump to REVEAL Stage</button>
        <button class="btn" id="btn-reset">Reset Frame 001</button>
        <button class="btn cyan" data-skin-idx="0">Vault Skin #${sw.skinId} (${escapeHtml(skin.resolution)})</button>
        <a class="btn" href="${escapeHtml(skin.driveUrl)}" target="_blank" rel="noopener noreferrer">Verify Drive Vault MP4 (${escapeHtml(skin.driveFileId.slice(0, 10))}…)</a>
      </div>
      <div class="btn-row">
        ${stageBtns}
      </div>
      ${
        fam === 'HYPER_3D4D'
          ? `
      <div class="param-grid" style="margin-top:12px;">
        <label class="field-lbl" for="rot-yaw-slider">3D Yaw Orbit (° — or drag canvas)<input id="rot-yaw-slider" type="range" min="0" max="360" step="1" value="34" /></label>
        <label class="field-lbl" for="rot-pitch-slider">3D Pitch Elevation (°)<input id="rot-pitch-slider" type="range" min="-85" max="85" step="1" value="22" /></label>
        <label class="field-lbl" for="explode-slider">BANG Part-Splitting Explode (0..1.4)<input id="explode-slider" type="range" min="0" max="1.4" step="0.02" value="0.36" /></label>
        <label class="field-lbl" for="time4d-slider">4th-Dimension Time Scrub t (0..1)<input id="time4d-slider" type="range" min="0" max="1" step="0.005" value="0.25" /></label>
      </div>
      <div class="btn-row">
        <button class="btn" id="btn-mode-wireframe">Wireframe Topology</button>
        <button class="btn cyan" id="btn-mode-solid">Solid Manifold</button>
        <button class="btn emerald active-stage" id="btn-mode-pbr">4-Channel PBR (GGX)</button>
        <button class="btn" id="btn-toggle-4d">Toggle 4D Polychoron</button>
      </div>`
          : fam === 'SPATIAL_AUDIO'
            ? `
      <div class="param-grid" style="margin-top:12px;">
        <label class="field-lbl" for="orbit-speed-slider">8D Orbit Period (2s..20s)<input id="orbit-speed-slider" type="range" min="2" max="20" step="0.5" value="6" /></label>
        <label class="field-lbl" for="azimuth-slider">3D Source Azimuth (° — or drag sphere)<input id="azimuth-slider" type="range" min="-180" max="180" step="1" value="42" /></label>
        <label class="field-lbl" for="elevation-slider">3D Source Elevation (-60°..+60°)<input id="elevation-slider" type="range" min="-60" max="60" step="1" value="16" /></label>
        <label class="field-lbl" for="distance-slider">Source Radial Distance (0.45m..3.0m)<input id="distance-slider" type="range" min="0.45" max="3.0" step="0.05" value="1.65" /></label>
      </div>
      <div class="btn-row">
        <button class="btn emerald" id="btn-toggle-live-audio">Start Live Headphone 8D / HRTF / HOA Pad</button>
        <button class="btn active-stage" id="btn-audio-mode-8d">8D Auto-Pan Orbit</button>
        <button class="btn cyan" id="btn-audio-mode-hrtf">True Binaural HRTF</button>
        <button class="btn" id="btn-audio-mode-foa">1st-Order Ambisonics (4-Ch)</button>
        <button class="btn" id="btn-audio-mode-hoa3">3rd-Order Ambisonics (16-Ch)</button>
      </div>`
            : ''
      }
    </section>

    <section class="panel">
      <h2>Part 3–5 · True Perpetual Retail &amp; ${escapeHtml(bundle.bundleCode)} Bundle Pricing (Exact BigInt 4-Rail REHEARSAL)</h2>
      <div class="price-grid">
        <div class="price-card">
          <div>Suite #${sid} Perpetual Deed</div>
          <strong style="color:#f6dc84;font-size:17px;">${retailStr}</strong><br/>
          <span style="color:#00e5a0;">-10% PRV Coin / 777111: <strong>${coinStr}</strong></span>
        </div>
        <div class="price-card bundle">
          <div>${escapeHtml(bundle.bundleCode)} (${bundle.moduleCount} Mods)</div>
          <strong style="color:#f6dc84;font-size:17px;">${bundleRetailStr}</strong> <span style="color:#94a3b8;">(Saves ${bundleSaveStr})</span><br/>
          <span style="color:#00e5a0;">-10% PRV Coin / 777111: <strong>${bundleCoinStr}</strong></span>
        </div>
      </div>

      <div class="btn-row">
        <button class="btn" id="btn-scope-suite">Select Single Suite #${sid}</button>
        <button class="btn emerald" id="btn-scope-bundle">Select ${escapeHtml(bundle.bundleCode)} Bundle</button>
        <span id="checkout-scope-badge" style="align-self:center;font-family:ui-monospace,monospace;font-size:11px;color:#f6dc84;">ACTIVE DEED: #${sid} ${escapeHtml(code)}</span>
      </div>

      <div class="btn-row">
        <button class="btn" id="btn-quote-card">Quote Stripe/PayPal USD</button>
        <button class="btn" id="btn-quote-bank">Quote Enterprise PO</button>
        <button class="btn emerald" id="btn-quote-coin">Quote PRV Coin (-10%)</button>
        <button class="btn cyan" id="btn-quote-777111">Quote Chain 777111 (-10%)</button>
        <button class="btn" id="btn-verify-airgap">Verify Air-Gap Lock</button>
      </div>
      <div class="readout-box" id="quote-output">FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL · signAllowed: false · customBridgeFrozen: true</div>

      <div class="btn-row" style="margin-top:12px;">
        <button class="btn cyan" id="btn-test-boundary">Verify Car Steering-Wheel STRICT_MODULE_BOUNDARY Shield</button>
      </div>
      <div class="readout-box" id="boundary-output">Car Steering-Wheel single-suite isolation active (STRICT_MODULE_BOUNDARY: true). Click above to test live cross-suite refusal.</div>
    </section>

    <section class="panel full-span">
      <h2>Part 6 · ${escapeHtml(fspec.solverTitle)}</h2>
      <p style="font-size:12px;color:#cbd5e1;margin-bottom:8px;">
        Wired directly to <code>${escapeHtml(fspec.laneImportPath)}</code> (pure Node 22 / Browser ES module — zero stubs, zero pseudo-random calls, exact physical &amp; mathematical conservation invariants).
      </p>
      <div class="param-grid">
        ${paramInputs}
      </div>
      <div class="btn-row">
        <button class="btn emerald" id="btn-run-primary-solver">${escapeHtml(fspec.primaryBtnLabel)}</button>
        <button class="btn cyan" id="btn-run-secondary-solver">${escapeHtml(fspec.secondaryBtnLabel)}</button>
        ${
          fam === 'HYPER_3D4D'
            ? `<button class="btn" id="btn-export-gltf">Preview Khronos glTF 2.0 JSON</button>
        <button class="btn cyan" id="btn-export-usda">Preview Pixar OpenUSD (.usda 1.0)</button>
        <button class="btn emerald" id="btn-download-export">Download Active .gltf / .usda</button>`
            : fam === 'SPATIAL_AUDIO'
              ? `<button class="btn cyan" id="btn-export-wav">Synthesize Clean 16-Bit Stereo WAV</button>
        <button class="btn emerald" id="btn-download-wav">Download Clean Stereo .wav</button>`
              : ''
        }
      </div>
      <div class="readout-box" id="solver-live-output">Initializing live Node 22 ESM domain solver...</div>
      ${
        fam === 'HYPER_3D4D'
          ? `<div class="readout-box" id="export-preview-output" style="margin-top:10px;">Generating live Khronos glTF 2.0 &amp; Pixar OpenUSD (.usda) scene export preview...</div>`
          : fam === 'SPATIAL_AUDIO'
            ? `<div class="readout-box" id="export-preview-output" style="margin-top:10px;">Synthesizing clean 16-bit stereo RIFF/WAVE preview (0 copyrighted audio, 0 external downloads)...</div>`
            : ''
      }
    </section>

    <section class="panel full-span" aria-label="10-Part Living Product Showroom Architecture">
      <h2>10-Part PROVADIA Living Product Showroom Guarantee</h2>
      <div class="parts-grid">
        <div class="part-card"><strong>01. Horological Canvas</strong>240-frame 30fps #050505 Obsidian &amp; 24k-Gold blueprint canvas (0 boxed media tags).</div>
        <div class="part-card"><strong>02. 7-Stage Choreography</strong>PRESENT → AWAKEN → SEPARATE → REVEAL → EXPLAIN → DEMONSTRATE → REASSEMBLE.</div>
        <div class="part-card"><strong>03. Boundary Shield</strong>Car Steering-Wheel single-suite customer UI (<code>STRICT_MODULE_BOUNDARY: true</code>).</div>
        <div class="part-card"><strong>04. True Perpetual Deeds</strong>Exact <code>BigInt</code> integer cents (${retailStr} suite / ${bundleRetailStr} MEGA Bundle, $0.00/mo).</div>
        <div class="part-card"><strong>05. 4-Rail Rehearsal</strong>Card, PO, Solana File 195 (-10%), Chain 777111 (-10%) under <code>REHEARSAL</code> lock.</div>
        <div class="part-card"><strong>06. Live ESM Solvers</strong>All 100 deterministic modules (${escapeHtml(sw.modulePrefix)}-01..100) callable live in browser &amp; MCP bus.</div>
        <div class="part-card"><strong>07. 10,016-Bit HDC Brain</strong>Magnitude Apache-2.0 + sub-ms 10,016-bit continual HDC cortex + RFC-6962 replay journal.</div>
        <div class="part-card"><strong>08. Multimodal Voice</strong>Proactive Coco (Apache-2.0) + Coco-Voice (MIT) + local Piper TTS ($0.00/mo egress).</div>
        <div class="part-card"><strong>09. Citizen Passport</strong>Anonymous Citizen Passport public UI (zero personal names exposed).</div>
        <div class="part-card"><strong>10. Dynasty Seal</strong>A PROVADIA Production. · Zero-overlap Vault Skin #${sw.skinId} (${escapeHtml(skin.driveFileId.slice(0, 12))}…).</div>
      </div>
    </section>

    <section class="panel full-span">
      <h2>All 100 Verified Deterministic Modules in Suite #${sid} (${escapeHtml(sw.modulePrefix)}-01..100 · ${escapeHtml(sw.globalModuleRange)})</h2>
      <div class="explorer-bar">
        <input id="module-search-input" type="search" placeholder="Filter 100 modules by ID, title, standard..." />
        <select id="module-select" aria-label="Select deterministic module"></select>
        <button class="btn cyan" id="btn-run-selected-module">Execute Selected Module</button>
        <button class="btn emerald" id="btn-run-all-100-modules">Run All 100 Suite Modules Self-Test</button>
      </div>
      <div class="readout-box" id="module-live-output" style="margin-bottom:12px;">Select any module above or run all 100 suite modules live against the ESM solver.</div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr><th>Module ID</th><th>Global Seq ID</th><th>Engineering Module Title</th><th>Solver Engine</th><th>Standard</th><th>Conservation Invariant</th></tr>
          </thead>
          <tbody id="module-table-body"></tbody>
        </table>
      </div>
    </section>
  </main>

  <footer>
    A PROVADIA Production. · Citizen Passport Anonymous Public UI · FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL · signAllowed: false · customBridgeFrozen: true
  </footer>

  <script type="module">
    import * as LaneModule from '${fspec.laneImportPath}';
    ${
      fam === 'HYPER_3D4D'
        ? `import { initHyper3d4dShowroom } from './hyper_3d4d_showroom_266_269_engine.mjs';
    initHyper3d4dShowroom(${cfgJson}, LaneModule);`
        : fam === 'SPATIAL_AUDIO'
          ? `import { initSpatialAudio8dShowroom } from './spatial_audio_8d_showroom_328_332_engine.mjs';
    initSpatialAudio8dShowroom(${cfgJson}, LaneModule);`
          : `import { initMegaShowroom } from './mega_showroom_222_235_engine.mjs';
    initMegaShowroom(${cfgJson}, LaneModule);`
    }
  </script>
</body>
</html>
`;
}

function buildUnifiedIndexHtml(allSoftwares, megaBundles) {
  const showrooms = allSoftwares.filter((s) => s.softwareId >= 143);
  const totalCount = showrooms.length;
  const maxSid = showrooms[showrooms.length - 1].softwareId;
  const megaCount = showrooms.filter((s) => s.softwareId >= 222).length;
  const totalSoftwares = allSoftwares.length;
  const totalModules = 7276 + megaCount * 100;
  const totalSkins = 247 + megaCount;

  const bundleCards = megaBundles
    .map(
      (b) =>
        `<div class="bundle-card">` +
        `<div class="b-head"><strong>${escapeHtml(b.bundleCode)} · ${b.moduleCount} Deterministic Modules</strong>` +
        `<span>Suites #${b.softwareIds[0]}–#${b.softwareIds[b.softwareIds.length - 1]}</span></div>` +
        `<div class="b-title">${escapeHtml(b.title)}</div>` +
        `<div class="b-price">Perpetual Bundle: <strong>${fmtUsd(b.bundleRetailUsdCents)}</strong> ` +
        `(Saves ${fmtUsd(b.bundleSavingsUsdCents)}) · -10% PRV Coin / 777111: <strong>${fmtUsd(b.bundleCoinUsdCents)}</strong></div>` +
        `<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">` +
        `<a class="btn" href="./suite_${b.softwareIds[0]}.html">Open Showroom (#${b.softwareIds[0]})</a>` +
        `<a class="btn cyan" href="./suite_${b.softwareIds[b.softwareIds.length - 1]}.html">Apex Tier (#${b.softwareIds[b.softwareIds.length - 1]})</a>` +
        `</div></div>`
    )
    .join('');

  const cards = showrooms
    .map((s) => {
      const sid = s.softwareId;
      const cleanTitle = String(s.title || '').replace(/\\#/g, '#').replace(/`/g, '');
      const grp = sid >= 222 ? 'MEGA_EXPANSION' : sid >= 212 ? 'CROWN_212_221' : 'SOVEREIGN_143_211';
      const cls = sid >= 222 ? 'card mega-card' : 'card';
      return (
        `<a class="${cls}" data-group="${grp}" href="./suite_${sid}.html">` +
        `<strong>#${sid} · ${escapeHtml(s.code)}</strong>` +
        `<span>${escapeHtml(cleanTitle.slice(0, 74))}</span>` +
        `<em>${s.track} · ${s.moduleCount || 100} mods · ${fmtUsd(s.retailUsdCents)} (Coin ${fmtUsd(s.coinPriceUsdCents)})</em></a>`
      );
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PROVADIA — All ${totalCount} Staged 10-Part Living Product Showrooms (#143–#${maxSid}) &amp; Unified ${totalSoftwares}-Software Catalog</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #050505; color: #f4f7ff; font-family: system-ui, -apple-system, sans-serif; padding: 26px; }
    header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; margin-bottom: 20px; border-bottom: 1px solid rgba(212, 175, 55, 0.45); padding-bottom: 14px; }
    h1 { font-family: Georgia, serif; font-size: 22px; color: #f6dc84; }
    h2 { font-family: Georgia, serif; font-size: 17px; color: #f6dc84; margin: 18px 0 12px; }
    .btn { cursor: pointer; text-decoration: none; display: inline-block; padding: 8px 13px; border: 1px solid rgba(212, 175, 55, 0.55); background: rgba(14, 16, 22, 0.94); color: #f6dc84; border-radius: 8px; font-size: 12px; font-weight: 600; }
    .btn.cyan { border-color: rgba(56, 189, 248, 0.55); color: #38bdf8; }
    .btn.active { background: rgba(212, 175, 55, 0.24); }
    .bundle-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 14px; margin-bottom: 20px; }
    .bundle-card { padding: 16px; border-radius: 12px; background: linear-gradient(145deg, rgba(16, 14, 8, 0.96), rgba(8, 11, 16, 0.96)); border: 1px solid rgba(212, 175, 55, 0.52); }
    .b-head { display: flex; justify-content: space-between; font-family: ui-monospace, monospace; font-size: 12px; color: #f6dc84; margin-bottom: 6px; }
    .b-title { font-size: 13px; color: #e2e8f0; margin-bottom: 8px; }
    .b-price { font-family: ui-monospace, monospace; font-size: 12px; color: #00e5a0; }
    .filter-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 14px; }
    .filter-row input { padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(212, 175, 55, 0.45); background: #090b10; color: #f8fafc; font-family: ui-monospace, monospace; font-size: 12px; min-width: 260px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 13px; }
    .card { display: flex; flex-direction: column; gap: 6px; text-decoration: none; color: #f4f7ff; padding: 14px; background: rgba(10, 12, 18, 0.92); border: 1px solid rgba(212, 175, 55, 0.32); border-radius: 10px; }
    .card.mega-card { border-color: rgba(56, 189, 248, 0.52); background: rgba(10, 15, 24, 0.95); }
    .card:hover { border-color: #f6dc84; background: rgba(212, 175, 55, 0.09); }
    .card strong { color: #f6dc84; font-family: ui-monospace, monospace; font-size: 12px; }
    .card span { font-size: 12px; color: #cbd5e1; }
    .card em { font-style: normal; font-family: ui-monospace, monospace; font-size: 11px; color: #00e5a0; }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>All ${totalCount} Staged 10-Part Living Product Showrooms (#143–#${maxSid}) · Unified ${totalSoftwares}-Software Catalog</h1>
      <p style="font-family:ui-monospace,monospace;font-size:11px;color:#9fc5ff;margin-top:5px;">
        ${totalSoftwares} Softwares · ${totalModules.toLocaleString('en-US')} Deterministic Modules · ${totalSkins} Zero-Overlap Vault Skins · Citizen Passport · REHEARSAL Lock · A PROVADIA Production.
      </p>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn cyan" href="../catalog/unified_softwares_${totalSoftwares}_catalog.json">Unified Catalog JSON</a>
      <a class="btn" href="../../gate00_supreme.html">GATE-00 SUPREME</a>
    </div>
  </header>

  <h2>Flagship Engineering MEGA Bundles (#222–#${maxSid} · ${(megaCount * 100).toLocaleString('en-US')} Deterministic Modules)</h2>
  <div class="bundle-grid">${bundleCards}</div>

  <div class="filter-row">
    <button class="btn active" id="btn-filter-all">All ${totalCount} Showrooms (#143–#${maxSid})</button>
    <button class="btn cyan" id="btn-filter-mega">Flagship Engineering (#222–#${maxSid} · ${megaCount})</button>
    <button class="btn" id="btn-filter-crown">Crown-Jewel Apex (#212–#221 · 10)</button>
    <button class="btn" id="btn-filter-sov">Sovereign Suites (#143–#211 · 69)</button>
    <input id="catalog-search" type="search" placeholder="Search #143–#${maxSid} by ID, code, or domain..." />
    <span id="visible-count" style="font-family:ui-monospace,monospace;font-size:12px;color:#00e5a0;">Showing ${totalCount} / ${totalCount}</span>
  </div>

  <div class="grid" id="showroom-grid">${cards}</div>

  <script>
    (function () {
      var activeGroup = 'ALL';
      var searchInput = document.getElementById('catalog-search');
      var countLabel = document.getElementById('visible-count');
      var cards = Array.prototype.slice.call(document.querySelectorAll('#showroom-grid .card'));
      var filterBtns = [
        ['btn-filter-all', 'ALL'],
        ['btn-filter-mega', 'MEGA_EXPANSION'],
        ['btn-filter-crown', 'CROWN_212_221'],
        ['btn-filter-sov', 'SOVEREIGN_143_211']
      ];
      function applyFilter() {
        var q = (searchInput.value || '').trim().toLowerCase();
        var shown = 0;
        cards.forEach(function (c) {
          var grpOk = activeGroup === 'ALL' || c.getAttribute('data-group') === activeGroup;
          var txtOk = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
          var vis = grpOk && txtOk;
          c.style.display = vis ? 'flex' : 'none';
          if (vis) shown += 1;
        });
        countLabel.textContent = 'Showing ' + shown + ' / ' + cards.length;
      }
      filterBtns.forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (!el) return;
        el.addEventListener('click', function () {
          activeGroup = pair[1];
          filterBtns.forEach(function (p) {
            var b = document.getElementById(p[0]);
            if (b) b.classList.toggle('active', p[0] === pair[0]);
          });
          applyFilter();
        });
      });
      if (searchInput) searchInput.addEventListener('input', applyFilter);
    })();
  </script>
</body>
</html>
`;
}

// Headless Chromium CDP helper
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (cleanPath === '/favicon.ico') {
        res.statusCode = 204;
        res.end();
        return;
      }
      const filePath = path.join(ROOT, cleanPath === '/' ? 'gate00_supreme.html' : cleanPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.statusCode = 404;
        res.end(`Not found: ${cleanPath}`);
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.httpErrors = [];
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.pageErrors.push(msg.params.exceptionDetails?.text || 'Exception');
      } else if (msg.method === 'Network.loadingFailed') {
        this.failedRequests.push(msg.params.errorText || 'loadingFailed');
      } else if (msg.method === 'Network.responseReceived' && msg.params.response?.status >= 400) {
        this.httpErrors.push(`${msg.params.response.status} ${msg.params.response.url}`);
      }
    });
  }
  ready() {
    return new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
  }
  resetLogs() {
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.httpErrors = [];
  }
  send(method, params = {}) {
    const id = this.nextId++;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          reject(new Error(`CDP timeout on ${method}`));
        }
      }, 60000);
    });
  }
  async evalJson(expr) {
    const r = await this.send('Runtime.evaluate', { expression: `JSON.stringify(${expr})`, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return JSON.parse(r.result.value);
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

async function main() {
  const minVerifySid = parseArgInt('--min-verify', 236);
  const maxSuite = parseArgInt('--max-suite', 245);

  const laneOrder = [
    ['AERO', 225],
    ['ARCH', 230],
    ['AUTO_RAIL', 235],
    ['ENERGY', 240],
    ['BIOTECH', 245],
    ['MARITIME', 250],
    ['QUANTUM', 255],
    ['AGRI_WATER', 260],
    ['TELECOM_SAT', 265],
    ['HYPER_3D4D', 269],
    ['CYBER', 276],
    ['SEMI_EDA', 283],
    ['ERP_BI', 290],
    ['INSURE_CAT', 295],
    ['ROBOT_MES', 300],
    ['SUPPLY_COLD', 305],
    ['MINING_GEO', 310],
    ['HEALTH_OPS', 315],
    ['LEGAL_TAX', 320],
    ['AI_FACTORY', 327],
    ['SPATIAL_AUDIO', 332],
  ];

  const sw221 = JSON.parse(fs.readFileSync(path.join(CATALOG_DIR, 'softwares_221_registry.json'), 'utf8'));
  const mod7276 = JSON.parse(fs.readFileSync(path.join(MODULES_DIR, 'modules_7276_registry.json'), 'utf8'));
  const skins247 = JSON.parse(fs.readFileSync(path.join(ROOT, 'v72_organism/surfer_packs_247/manifest_247_skins.json'), 'utf8'));

  const used247SkinIds = new Set();
  for (const sk of skins247.skins || []) {
    if (sk.driveId) used247SkinIds.add(sk.driveId);
    if (sk.driveFileId) used247SkinIds.add(sk.driveFileId);
  }
  const expansionSkinIds = new Set();

  const expansionSoftwares = [];
  const expansionBundles = [];
  const expansionModules = [];

  for (const [fam, maxFamSid] of laneOrder) {
    if (maxFamSid > maxSuite) continue;
    const lanePath = path.join(ROOT, FAMILY_SPECS[fam].laneFsPath);
    assert.ok(fs.existsSync(lanePath), `Missing lane module: ${lanePath}`);
    execFileSync(process.execPath, ['--check', lanePath]);
    const laneMod = await import(`file://${lanePath}`);
    expansionBundles.push(laneMod.MEGA_BUNDLE);

    for (const sw of laneMod.SUITES_REGISTRY) {
      const idxFrom222 = sw.softwareId - 222;
      const skinId = 248 + idxFrom222;
      const seqStart = 7277 + idxFrom222 * 100;
      const seqEnd = seqStart + 99;
      const dfid = sw.driveVideoSkin.driveFileId;
      assert.ok(dfid && !expansionSkinIds.has(dfid), `Duplicate or missing Drive video skin ID ${dfid} on Suite #${sw.softwareId}`);
      if (sw.softwareId >= 236) {
        assert.ok(!used247SkinIds.has(dfid), `Drive video skin ID ${dfid} on Suite #${sw.softwareId} overlaps with 247 baseline skins`);
      }
      expansionSkinIds.add(dfid);

      expansionSoftwares.push({
        ...sw,
        tier: `TIER_H_MEGA_${fam}`,
        track: 'NON_WEB3',
        regime: 'REGIME_A_4RAIL',
        strictModuleBoundary: true,
        showroomParts: 10,
        skinId,
        commercialId: 81 + idxFrom222,
        globalModuleStart: `MOD-${seqStart}`,
        globalModuleEnd: `MOD-${seqEnd}`,
        globalModuleRange: `MOD-${seqStart}..MOD-${seqEnd}`,
        megaBundleCode: laneMod.MEGA_BUNDLE.bundleCode,
        megaBundleRetailUsdCents: String(laneMod.MEGA_BUNDLE.bundleRetailUsdCents),
        megaBundleCoinUsdCents: String(laneMod.MEGA_BUNDLE.bundleCoinUsdCents),
        megaBundleSavingsUsdCents: String(laneMod.MEGA_BUNDLE.bundleSavingsUsdCents),
        showroomPath: `v72_organism/showrooms/suite_${sw.softwareId}.html`,
        checkoutGate: 'REHEARSAL',
        signAllowed: false,
        customBridgeFrozen: true,
        publicIdentity: 'Citizen Passport',
        credit: 'A PROVADIA Production.',
      });
    }
    for (const m of laneMod.MODULES_REGISTRY) {
      expansionModules.push(m);
    }
  }

  const totalShowrooms = 79 + expansionSoftwares.length;
  const bundleBySid = new Map();
  for (const b of expansionBundles) {
    for (const sid of b.softwareIds) bundleBySid.set(sid, b);
  }

  // Write showrooms suite_222..suite_<maxSuite>.html
  for (const sw of expansionSoftwares) {
    const html = buildShowroomHtml(sw, bundleBySid.get(sw.softwareId), totalShowrooms);
    fs.writeFileSync(path.join(SHOWROOMS_DIR, `suite_${sw.softwareId}.html`), html, 'utf8');
  }

  // Write unified catalogs (keeping softwares_221_registry.json & modules_7276_registry.json 100% untouched!)
  const allSoftwares = [
    ...sw221.softwares.map((s) => ({
      ...s,
      ...(s.softwareId >= 143 ? { showroomPath: `v72_organism/showrooms/suite_${s.softwareId}.html` } : {}),
      publicIdentity: 'Citizen Passport',
      checkoutGate: 'REHEARSAL',
      signAllowed: false,
      customBridgeFrozen: true,
    })),
    ...expansionSoftwares,
  ];

  const unifiedCatalogObj = {
    schema: 'PROVADIA_V72_UNIFIED_SOFTWARES_CATALOG_V2',
    version: '72.0.0',
    generatedAtUtc: new Date().toISOString(),
    credit: 'A PROVADIA Production.',
    publicIdentity: 'Citizen Passport',
    governanceLocks: {
      checkoutGate: 'REHEARSAL',
      publishingGate: 'REHEARSAL',
      signAllowed: false,
      customBridgeFrozen: true,
      strictModuleBoundary: true,
      monthlyBurnUsd: '0.00',
    },
    counts: {
      totalSoftwares: allSoftwares.length,
      coreSoftwares1to142: 142,
      sovereignSuites143to221: 79,
      megaEngineeringSuitesExpansion: expansionSoftwares.length,
      staged10PartShowroomsTotal: totalShowrooms,
      megaBundlesCount: expansionBundles.length,
      totalDeterministicModules: 7276 + expansionModules.length,
      baselineModules143to221: 7276,
      megaEngineeringModulesExpansion: expansionModules.length,
      vaultVideoSkinsTotal: 247 + expansionSoftwares.length,
      zeroVideoSkinOverlap: true,
    },
    megaBundles: expansionBundles,
    softwares: allSoftwares,
  };

  const unifiedCatalogJson = JSON.stringify(unifiedCatalogObj, null, 2);
  fs.writeFileSync(path.join(CATALOG_DIR, `unified_softwares_${allSoftwares.length}_catalog.json`), unifiedCatalogJson);
  fs.writeFileSync(path.join(CATALOG_DIR, 'unified_softwares_332_catalog.json'), unifiedCatalogJson);
  fs.writeFileSync(path.join(CATALOG_DIR, 'unified_softwares_327_catalog.json'), unifiedCatalogJson);
  fs.writeFileSync(path.join(CATALOG_DIR, 'unified_softwares_269_catalog.json'), unifiedCatalogJson);
  fs.writeFileSync(path.join(CATALOG_DIR, 'unified_softwares_265_catalog.json'), unifiedCatalogJson);
  fs.writeFileSync(path.join(CATALOG_DIR, 'unified_softwares_235_catalog.json'), unifiedCatalogJson);

  const unifiedModulesObj = {
    schema: 'PROVADIA_V72_UNIFIED_MODULES_CATALOG_V2',
    version: '72.0.0',
    generatedAtUtc: new Date().toISOString(),
    credit: 'A PROVADIA Production.',
    counts: {
      totalModules: 7276 + expansionModules.length,
      baselineModules7276: 7276,
      megaEngineeringModulesExpansion: expansionModules.length,
      nonWeb3Total: mod7276.counts.nonWeb3 + expansionModules.length,
      pureWeb3Total: mod7276.counts.pureWeb3,
    },
    modules: [...mod7276.modules, ...expansionModules],
  };
  const unifiedModulesJson = JSON.stringify(unifiedModulesObj, null, 2);
  fs.writeFileSync(path.join(MODULES_DIR, `unified_modules_${7276 + expansionModules.length}_catalog.json`), unifiedModulesJson);
  fs.writeFileSync(path.join(MODULES_DIR, 'unified_modules_18376_catalog.json'), unifiedModulesJson);
  fs.writeFileSync(path.join(MODULES_DIR, 'unified_modules_17876_catalog.json'), unifiedModulesJson);
  fs.writeFileSync(path.join(MODULES_DIR, 'unified_modules_12076_catalog.json'), unifiedModulesJson);
  fs.writeFileSync(path.join(MODULES_DIR, 'unified_modules_11676_catalog.json'), unifiedModulesJson);
  fs.writeFileSync(path.join(MODULES_DIR, 'unified_modules_8676_catalog.json'), unifiedModulesJson);

  // Update showrooms/index.html
  fs.writeFileSync(path.join(SHOWROOMS_DIR, 'index.html'), buildUnifiedIndexHtml(allSoftwares, expansionBundles), 'utf8');

  // Static code hygiene check across newly generated showrooms
  const mediaTagRx = new RegExp('<' + 'vid' + 'eo\\b', 'i');
  const mathRandRx = new RegExp('Math\\.' + 'random\\s*\\(');
  const bannedTokens = ['oll' + 'ama', '114' + '34', 'open' + 'router'];
  for (let sid = minVerifySid; sid <= maxSuite; sid += 1) {
    const html = fs.readFileSync(path.join(SHOWROOMS_DIR, `suite_${sid}.html`), 'utf8');
    assert.ok(!mediaTagRx.test(html), `Boxed media tag found in suite_${sid}.html`);
    assert.ok(!mathRandRx.test(html), `Pseudo-random call found in suite_${sid}.html`);
    for (const tok of bannedTokens) assert.ok(!html.toLowerCase().includes(tok), `Banned token in suite_${sid}.html`);
  }

  // Headless Chromium live verification across index.html + suite_<minVerifySid>..suite_<maxSuite>.html
  const { server, port } = await startStaticServer();
  const cdpPort = 9400 + (Date.now() % 450);
  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1440,900',
      `--remote-debugging-port=${cdpPort}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let cdp;
  const verifiedPages = [];
  let totalBrowserModules = 0;

  try {
    const targets = await waitForJson(`http://127.0.0.1:${cdpPort}/json/list`);
    cdp = new CdpClient(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await cdp.ready();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    cdp.resetLogs();
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/v72_organism/showrooms/index.html` });
    await new Promise((r) => setTimeout(r, 400));
    const idxCount = await cdp.evalJson('document.querySelectorAll("#showroom-grid .card").length');
    assert.equal(idxCount, totalShowrooms);
    assert.equal(cdp.consoleErrors.length, 0, `index.html console errors: ${cdp.consoleErrors.join('; ')}`);
    assert.equal(cdp.pageErrors.length, 0, `index.html page errors: ${cdp.pageErrors.join('; ')}`);

    for (let sid = minVerifySid; sid <= maxSuite; sid += 1) {
      cdp.resetLogs();
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/v72_organism/showrooms/suite_${sid}.html` });
      let ready = false;
      for (let i = 0; i < 50; i += 1) {
        const r = await cdp.send('Runtime.evaluate', {
          expression: 'Boolean(window.__MEGA_SHOWROOM && typeof window.__MEGA_SHOWROOM.getState === "function")',
          returnByValue: true,
        });
        if (r.result?.value === true) { ready = true; break; }
        await new Promise((r2) => setTimeout(r2, 120));
      }
      assert.ok(ready, `Showroom #${sid} failed to initialize`);

      const check = await cdp.evalJson(`(() => {
        const st = window.__MEGA_SHOWROOM.getState();
        const prim = window.__MEGA_SHOWROOM.runLiveDemo();
        const sec = window.__MEGA_SHOWROOM.runSecondaryDemo();
        const all100 = window.__MEGA_SHOWROOM.runAll100Modules();
        const coin = window.__MEGA_SHOWROOM.quoteRail('SOLANA_FILE_195_COIN');
        const bnd = window.__MEGA_SHOWROOM.testBoundaryRefusal();
        const air = window.__MEGA_SHOWROOM.testAirGapRefusal();
        let hyper3d4d = null;
        if (window.__HYPER_3D4D_SHOWROOM) {
          const rot = window.__HYPER_3D4D_SHOWROOM.setRotation(128, -18);
          const exp = window.__HYPER_3D4D_SHOWROOM.setExplode(0.82);
          const t4 = window.__HYPER_3D4D_SHOWROOM.setTime4d(0.64);
          const m1 = window.__HYPER_3D4D_SHOWROOM.setRenderMode('WIREFRAME');
          const m2 = window.__HYPER_3D4D_SHOWROOM.setRenderMode('SOLID');
          const m3 = window.__HYPER_3D4D_SHOWROOM.setRenderMode('PBR');
          const gltf = window.__HYPER_3D4D_SHOWROOM.previewGltf2();
          const usda = window.__HYPER_3D4D_SHOWROOM.previewOpenUsda();
          hyper3d4d = { rot, exp, t4, modes: [m1, m2, m3], gltf, usda };
        }
        let spatialAudio = null;
        if (window.__SPATIAL_AUDIO_SHOWROOM) {
          const orb = window.__SPATIAL_AUDIO_SHOWROOM.setOrbitPeriod(4.5);
          const m8d = window.__SPATIAL_AUDIO_SHOWROOM.setSpatialMode('8D_ORBIT');
          const mHrtf = window.__SPATIAL_AUDIO_SHOWROOM.setSpatialMode('HRTF_BINAURAL');
          const mFoa = window.__SPATIAL_AUDIO_SHOWROOM.setSpatialMode('FOA_1ST_4CH');
          const mHoa3 = window.__SPATIAL_AUDIO_SHOWROOM.setSpatialMode('HOA_3RD_16CH');
          const drag = window.__SPATIAL_AUDIO_SHOWROOM.dragSourceSphere(78, 24, 1.35);
          const wav = window.__SPATIAL_AUDIO_SHOWROOM.exportStereoWavPreview(0.6);
          spatialAudio = { orb, modes: [m8d, mHrtf, mFoa, mHoa3], drag, wav };
        }
        return { st, prim, sec, all100, coin, bnd, air, hyper3d4d, spatialAudio };
      })()`);

      assert.equal(cdp.consoleErrors.length, 0, `suite_${sid} console errors: ${cdp.consoleErrors.join('; ')}`);
      assert.equal(cdp.pageErrors.length, 0, `suite_${sid} page errors: ${cdp.pageErrors.join('; ')}`);
      assert.equal(cdp.httpErrors.length, 0, `suite_${sid} http errors: ${cdp.httpErrors.join('; ')}`);
      assert.equal(check.st.boxedMediaTagCount, 0);
      assert.equal(check.prim.invariantVerified, true, `suite_${sid} primary solver failed`);
      assert.equal(check.sec.invariantVerified, true, `suite_${sid} secondary solver failed`);
      assert.equal(check.all100.passed, 100, `suite_${sid} passed ${check.all100.passed}/100`);
      assert.equal(check.coin.checkoutGate, 'REHEARSAL');
      assert.equal(check.coin.signAllowed, false);
      assert.equal(check.bnd.ok, true);
      assert.equal(check.air.ok, true);
      if (sid >= 266 && sid <= 269) {
        assert.ok(check.hyper3d4d, `Expected __HYPER_3D4D_SHOWROOM controls on suite_${sid}`);
        assert.equal(check.hyper3d4d.t4.norm4dConserved, true);
        assert.equal(check.hyper3d4d.gltf.assetVersion, '2.0');
        assert.equal(check.hyper3d4d.gltf.boundsParityVerified, true);
        assert.equal(check.hyper3d4d.usda.startsWithUsda1, true);
        assert.equal(check.hyper3d4d.usda.hasUsdPreviewSurface, true);
        assert.equal(check.hyper3d4d.usda.boundsParityVerified, true);
      }
      if (sid >= 328 && sid <= 332) {
        assert.ok(check.spatialAudio, `Expected __SPATIAL_AUDIO_SHOWROOM controls on suite_${sid}`);
        assert.equal(check.spatialAudio.orb.orbitPeriodSec, 4.5);
        assert.equal(check.spatialAudio.modes[2].ambisonicChannels, 4);
        assert.equal(check.spatialAudio.modes[3].ambisonicChannels, 16);
        assert.ok(check.spatialAudio.drag.woodworthItdMs > 0);
        assert.equal(check.spatialAudio.wav.riffMagicVerified, true);
        assert.ok(check.spatialAudio.wav.wavByteLength > 44000);
      }

      totalBrowserModules += check.all100.passed;
      verifiedPages.push({
        softwareId: sid,
        suiteCode: check.st.suiteCode,
        skinId: check.st.skinId,
        driveFileId: check.st.driveFileId,
        modulesPassed: check.all100.passed,
      });
    }
  } finally {
    if (cdp) cdp.close();
    chrome.kill('SIGKILL');
    server.close();
  }

  console.log(
    JSON.stringify(
      {
        status: 'PASS',
        verifiedRange: `#${minVerifySid}..#${maxSuite}`,
        pagesVerifiedInChromium: verifiedPages.length,
        browserModulesExecutedAndPassed: totalBrowserModules,
        totalSoftwaresNow: allSoftwares.length,
        totalModulesNow: 7276 + expansionModules.length,
        totalShowroomsNow: totalShowrooms,
        zeroVideoSkinOverlap: true,
        zeroConsoleOrPageErrors: true,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('PHASE_SHOWROOM_BUILD_FAILED:', err);
  process.exit(1);
});
