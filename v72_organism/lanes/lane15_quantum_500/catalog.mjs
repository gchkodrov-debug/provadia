// PROVADIA v72.0.0 — Section 17 Catalog & 500-Module Deterministic Registry
// Lane 15: SUITE-QUANTUM-500 (#251-#255, QT1-01..QT5-100, MOD-10177..MOD-10676)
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
  laneId: 15,
  name: 'lane15_quantum_500',
  section: 17,
  megaBundleCode: 'SUITE-QUANTUM-500',
  suites: Object.freeze([251, 255]),
  softwareIds: Object.freeze([251, 252, 253, 254, 255]),
  sequentialModuleRange: Object.freeze(['MOD-10177', 'MOD-10676']),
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
    softwareId: 251,
    code: 'SUITE-QUANTUM-PQC-100',
    suiteCode: 'SUITE-QUANTUM-PQC-100',
    modulePrefix: 'QT1',
    moduleRange: 'QT1-01..QT1-100',
    sequentialRange: 'MOD-10177..MOD-10276',
    firstSequentialNumber: 10177,
    lastSequentialNumber: 10276,
    moduleCount: 100,
    valuationBand: '$1M-$10M',
    title: 'SUITE-QUANTUM-PQC-100 ($1M-$10M NIST FIPS 203 ML-KEM & FIPS 204 ML-DSA Lattice NTT Ring & Core-SVP Security Engine)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '399900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '359910',
    driveVideoSkin: Object.freeze({
      fileName: 'GUARDIAN_FILM_SHOWCASE_001_Shamir_Green_Artifact.mp4',
      driveFileId: '1q39sfxBSK6-LaX57myQD2tbme1b10t8G',
      driveUrl: 'https://drive.google.com/file/d/1q39sfxBSK6-LaX57myQD2tbme1b10t8G/view',
      sizeLabel: '4.8 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 252,
    code: 'SUITE-QUANTUM-TENSOR-100',
    suiteCode: 'SUITE-QUANTUM-TENSOR-100',
    modulePrefix: 'QT2',
    moduleRange: 'QT2-01..QT2-100',
    sequentialRange: 'MOD-10277..MOD-10376',
    firstSequentialNumber: 10277,
    lastSequentialNumber: 10376,
    moduleCount: 100,
    valuationBand: '$10M-$100M',
    title: 'SUITE-QUANTUM-TENSOR-100 ($10M-$100M Tensor-Network Exact Bitmask DP Contraction Path, FLOPs & Memory Peak Optimizer)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '899910',
    driveVideoSkin: Object.freeze({
      fileName: 'GUARDIAN_FILM_SHOWCASE_001_Antikythera.mp4',
      driveFileId: '1JUSU9aJOexBdAgzHjnX4W4A3jtZ3ZAen',
      driveUrl: 'https://drive.google.com/file/d/1JUSU9aJOexBdAgzHjnX4W4A3jtZ3ZAen/view',
      sizeLabel: '5.1 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 253,
    code: 'SUITE-QUANTUM-SURFACE-CODE-100',
    suiteCode: 'SUITE-QUANTUM-SURFACE-CODE-100',
    modulePrefix: 'QT3',
    moduleRange: 'QT3-01..QT3-100',
    sequentialRange: 'MOD-10377..MOD-10476',
    firstSequentialNumber: 10377,
    lastSequentialNumber: 10476,
    moduleCount: 100,
    valuationBand: '$100M-$1B',
    title: 'SUITE-QUANTUM-SURFACE-CODE-100 ($100M-$1B Rotated Planar Surface-Code QEC Threshold, Logical Failure & Magic-State Volume)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '1999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '1799910',
    driveVideoSkin: Object.freeze({
      fileName: 'GUARDIAN_FILM_SHOWCASE_001_Clockwork_Observatory.mp4',
      driveFileId: '1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk',
      driveUrl: 'https://drive.google.com/file/d/1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk/view',
      sizeLabel: '2.8 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 254,
    code: 'SUITE-QUANTUM-CRYO-100',
    suiteCode: 'SUITE-QUANTUM-CRYO-100',
    modulePrefix: 'QT4',
    moduleRange: 'QT4-01..QT4-100',
    sequentialRange: 'MOD-10477..MOD-10576',
    firstSequentialNumber: 10477,
    lastSequentialNumber: 10576,
    moduleCount: 100,
    valuationBand: '$1B-$10B',
    title: 'SUITE-QUANTUM-CRYO-100 ($1B-$10B Multi-Stage 15mK Dilution Refrigerator Coax Fourier Heat-Load & Carnot COP Thermal Budget)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '3499900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '3149910',
    driveVideoSkin: Object.freeze({
      fileName: 'PROVADIA_Living_Coin_Phantom_1024.mp4',
      driveFileId: '1AkrAAZeplD-Yhdhr4gVtBgIfnkW7X4cB',
      driveUrl: 'https://drive.google.com/file/d/1AkrAAZeplD-Yhdhr4gVtBgIfnkW7X4cB/view',
      sizeLabel: '8.8 MB',
      resolution: '1080p MP4',
    }),
  }),
  Object.freeze({
    softwareId: 255,
    code: 'SUITE-QUANTUM-QUBO-100',
    suiteCode: 'SUITE-QUANTUM-QUBO-100',
    modulePrefix: 'QT5',
    moduleRange: 'QT5-01..QT5-100',
    sequentialRange: 'MOD-10577..MOD-10676',
    firstSequentialNumber: 10577,
    lastSequentialNumber: 10676,
    moduleCount: 100,
    valuationBand: '$10B-$100B',
    title: 'SUITE-QUANTUM-QUBO-100 ($10B-$100B Exact BigInt QUBO-Ising Hamiltonian Bijection & Deterministic Annealing Ground-State Solver)',
    track: 'NON_WEB3',
    regime: 'REGIME_A_4RAIL',
    retailUsdCents: '4999900',
    coinDiscountBps: '1000',
    coinPriceUsdCents: '4499910',
    driveVideoSkin: Object.freeze({
      fileName: 'GUARDIAN_FILM_SHOWCASE_001_Bronze_Coin_Separation.mp4',
      driveFileId: '1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg',
      driveUrl: 'https://drive.google.com/file/d/1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg/view',
      sizeLabel: '3.1 MB',
      resolution: '1080p MP4',
    }),
  }),
]);

export const MEGA_BUNDLE = Object.freeze({
  bundleCode: 'SUITE-QUANTUM-500',
  code: 'SUITE-QUANTUM-500',
  title: 'SUITE-QUANTUM-500 (All-5 Post-Quantum Lattice FIPS 203/204, Tensor-Network DP, Surface-Code QEC, 15mK Cryostat & Exact BigInt QUBO-Ising 500-Module MEGA Bundle)',
  softwareIds: Object.freeze([251, 252, 253, 254, 255]),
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

// 10 distinct quantum engineering clusters per suite x 5 suites = 50 clusters x 10 roles = 500 unique deterministic modules
const SUITE_CLUSTER_BLUEPRINTS = Object.freeze({
  251: Object.freeze([
    { domain: 'ML-KEM-512 Category-1 Key Encapsulation & 7-Layer NTT Ring Engine', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 203 ML-KEM-512' },
    { domain: 'ML-KEM-768 Category-3 Hybrid TLS 1.3 Lattice Key Exchange', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 203 ML-KEM-768' },
    { domain: 'ML-KEM-1024 Category-5 Sovereign High-Security KEM Seal', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 203 ML-KEM-1024' },
    { domain: 'ML-DSA-44 Category-2 Negacyclic 8-Layer NTT Digital Signature', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 204 ML-DSA-44' },
    { domain: 'ML-DSA-65 Category-3 Enterprise PKI & Firmware Code-Signing', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 204 ML-DSA-65' },
    { domain: 'ML-DSA-87 Category-5 Root CA & Sovereign Ledger Attestation', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 204 ML-DSA-87' },
    { domain: 'Module-LWE Core-SVP BKZ Lattice Sieve Bit-Security Estimator', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 203 / Core-SVP BKZ' },
    { domain: 'Module-SIS Rejection-Sampling & Zero-Error NTT Homomorphism Audit', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 204 / Module-SIS' },
    { domain: 'HSM Hardware Accelerator Radix-2 Butterfly & BaseCase Verifier', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'NIST FIPS 203 & FIPS 204 NTT' },
    { domain: 'Post-Quantum X.509 Artifact Byte-Budget & Wire-Format Inspector', engineFamily: 'PQC_MLKEM_MLDSA_LATTICE', standardRef: 'IETF LAMPS / FIPS 203 & 204' },
  ]),
  252: Object.freeze([
    { domain: '2D Planar PEPS Patch Exact Bitmask-DP Contraction Optimizer', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'PEPS Tensor Hypergraph Exact DP' },
    { domain: '1D Matrix Product State (MPS) Canonical Bond-Dimension Sweep', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'MPS / TTN Exact Contraction' },
    { domain: 'MERA Multi-Scale Entanglement Renormalization Tree Contraction', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'MERA Hierarchical Tensor Network' },
    { domain: 'Random-Circuit Sampling Amplitude Slice FLOPs Minimizer', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'Quantum Circuit Tensor Slicing' },
    { domain: 'Peak Intermediate Tensor Memory Footprint & VRAM Cap Planner', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'Memory-Aware Subset-DP Planner' },
    { domain: 'Einstein-Summation Hypergraph Free-Leg Rank Conservation Gate', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'Einsum Hypergraph Algebra' },
    { domain: 'QAOA Depth-p Expectation Tensor Graph Pairwise Elimination', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'Variational Tensor Contraction' },
    { domain: 'Stabilizer-Decomposed Non-Clifford Tensor Patch Evaluator', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'Clifford+T Tensor Network' },
    { domain: 'Multi-GPU Distributed Contraction Tree Cut & Speedup Analyzer', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'Exascale Tensor Contraction DP' },
    { domain: 'Isometric Tensor Network Operator Expectation Exact Planner', engineFamily: 'TENSOR_NETWORK_CONTRACTION_DP', standardRef: 'IsoTNS Exact Bitmask DP' },
  ]),
  253: Object.freeze([
    { domain: 'Rotated Planar Surface-Code Patch Qubit Geometry (2d^2 - 1)', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'Rotated Planar Surface Code QEC' },
    { domain: 'Sub-Threshold Logical Failure Rate Suppression Curve Verifier', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'Fowler-Devitt Sub-Threshold QEC' },
    { domain: '15-to-1 Reed-Muller Magic-State Distillation Factory Planner', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'Litinski 15-to-1 Magic-State Factory' },
    { domain: 'Lattice-Surgery Routing Bus & Ancilla Tile Footprint Estimator', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'Surface-Code Lattice Surgery' },
    { domain: 'Fault-Tolerant Space-Time Patch-Cycle Volume & Error Budget', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'FTQC Space-Time Volume Standard' },
    { domain: 'Syndrome Extraction Cycle Latency & Decoder Throughput Budget', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'MWPM / Union-Find QEC Cycle' },
    { domain: 'Deep Quantum Chemistry Circuit Minimum Odd Distance Selector', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'FTQC Logical Error Budget' },
    { domain: 'Two-Level Distilled T-Gate Infidelity & Factory Ratio Audit', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'Bravyi-Kitaev Magic Distillation' },
    { domain: 'Superconducting 1e-3 Gate-Error Utility-Scale Qubit Footprint', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'Utility-Scale Planar QEC' },
    { domain: 'Ultra-Low-Noise 3e-4 High-Threshold Logical Memory Lifetime', engineFamily: 'SURFACE_CODE_QEC_THRESHOLD', standardRef: 'High-Threshold Surface Code' },
  ]),
  254: Object.freeze([
    { domain: '5-Stage He-3/He-4 Dilution Cryostat Complete Thermal Balance', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: 'Krinner 2019 5-Stage Cryostat' },
    { domain: 'UT-034 Stainless/CuNi Coaxial Wiring Fourier Conduction Solver', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: 'Cryogenic Fourier Heat Conduction' },
    { domain: 'Cascaded Cryogenic RF Attenuator Joule & Johnson Noise Chain', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: 'Johnson-Nyquist Cryo Microwave' },
    { domain: '15mK Mixing Chamber Micro-Watt Headroom & Base-Temp Stability', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: '15mK Mixing Chamber Thermal Gate' },
    { domain: '100mK Cold Plate & 800mK Still Intermediate Heat-Exchanger Audit', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: 'Still & Cold-Plate Thermal Anchor' },
    { domain: '4K Pulse-Tube Stage & Cryogenic HEMT LNA Readout Power Budget', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: '4K PT2 & Cryo-HEMT Readout' },
    { domain: '50K Radiation Shield & Multi-Layer Insulation Heat-Intercept', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: '50K PT1 Radiation Intercept' },
    { domain: 'Reversible Carnot COP & Multi-Stage Wall-Plug Power Estimator', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: 'Cryogenic Carnot Second-Law COP' },
    { domain: 'NbTi Superconducting Readout Line Thermal Isolation Verifier', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: 'Superconducting Coax Isolation' },
    { domain: 'High-Density Multiplexed QPU Wiring Scaling & Headroom Seal', engineFamily: 'CRYO_DILUTION_THERMAL_BUDGET', standardRef: 'Multi-Hundred-Qubit Cryo Plant' },
  ]),
  255: Object.freeze([
    { domain: 'Exact BigInt QUBO-to-Ising 4E(x)==4H(s) Algebraic Bijection', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'Exact Scaled-4 QUBO-Ising Bijection' },
    { domain: 'Deterministic Multi-Sweep Tabu & Simulated Annealing Optimizer', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'Deterministic Tabu-Annealing Core' },
    { domain: 'Weighted Max-Cut Graph Partitioning Ising Ground-State Engine', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'Combinatorial Ising Max-Cut' },
    { domain: 'Discrete Mean-Variance Portfolio Selection Exact BigInt QUBO', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'Quantitative Finance QUBO' },
    { domain: 'Frustrated Spin-Glass Couplings & Local-Field Landscape Audit', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'Dense Ising Spin-Glass Model' },
    { domain: 'Constrained Logistics & Routing Penalty-Embedded QUBO Solver', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'Penalty-Lagrange QUBO Standard' },
    { domain: 'VLSI Floorplanning & Placement Quadratic Binary Ground-State', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'Quadratic Assignment QUBO' },
    { domain: 'Telecom Spectrum & Graph-Coloring Conflict-Penalty Hamiltonian', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'K-Coloring Ising Hamiltonian' },
    { domain: '1-Opt & 2-Opt Zero-Temperature Spin-Flip Stability Verifier', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'Zero-Temp Spin-Flip Local Optimality' },
    { domain: 'Sovereign Combinatorial Digital-Annealer Audit & Invariant Seal', engineFamily: 'QUBO_ISING_ANNEALING_BIGINT', standardRef: 'PROVADIA Quantum QUBO Prime Seal' },
  ]),
});

const MODULE_OPERATION_ROLES = Object.freeze([
  'Nominal Operating Point Synthesis',
  'Boundary Envelope & Sensitivity Audit',
  'Adverse Noise & Stress-Regime Case',
  'Exact Conservation & Homomorphism Verifier',
  'Hardware Control Calibration Vector',
  'Real-Time Telemetry Plausibility Filter',
  'Degraded-Margin Fault-Tolerance Check',
  'Standards Compliance & Certification Gate',
  'Digital-Twin Parametric Scaling Sweep',
  'Formal Invariant Seal & Audit Report',
]);

const ENGINE_INVARIANTS = Object.freeze({
  PQC_MLKEM_MLDSA_LATTICE: 'EXACT_NEGACYCLIC_NTT_RING_HOMOMORPHISM_ZERO_MODULAR_ERROR',
  TENSOR_NETWORK_CONTRACTION_DP: 'EXACT_SUBSET_DP_FLOPS_LEQ_NAIVE_AND_FREE_LEG_CONSERVATION',
  SURFACE_CODE_QEC_THRESHOLD: 'PATCH_2D2_MINUS_1_SUBTHRESHOLD_SUPPRESSION_AND_BUDGET_GATE',
  CRYO_DILUTION_THERMAL_BUDGET: 'FIVE_STAGE_POSITIVE_HEADROOM_AND_FOURIER_CARNOT_CONSERVATION',
  QUBO_ISING_ANNEALING_BIGINT: 'EXACT_BIGINT_4E_EQUALS_4H_BIJECTION_AND_1OPT_GROUND_STABILITY',
});

const PQC_SETS_ORDER = Object.freeze([
  'ML-KEM-512',
  'ML-KEM-768',
  'ML-KEM-1024',
  'ML-DSA-44',
  'ML-DSA-65',
  'ML-DSA-87',
]);

const TENSOR_TOPOLOGIES = Object.freeze(['GRID_2X3', 'CHAIN_MPS_6', 'MERA_TREE_7']);

function buildDefaultInputForModule(softwareId, slot, engineFamily) {
  const roleIdx = (slot - 1) % 10;
  const clusterIdx = Math.floor((slot - 1) / 10);

  switch (engineFamily) {
    case 'PQC_MLKEM_MLDSA_LATTICE': {
      const paramSet =
        clusterIdx < 6 ? PQC_SETS_ORDER[clusterIdx] : PQC_SETS_ORDER[(clusterIdx + roleIdx) % 6];
      return Object.freeze({
        parameterSet: paramSet,
        slot,
        seed: 251000 + slot * 37,
      });
    }

    case 'TENSOR_NETWORK_CONTRACTION_DP': {
      const topology = TENSOR_TOPOLOGIES[(clusterIdx + roleIdx) % TENSOR_TOPOLOGIES.length];
      const defaultBondDim = 3 + ((clusterIdx + roleIdx) % 5);
      return Object.freeze({
        topology,
        defaultBondDim,
      });
    }

    case 'SURFACE_CODE_QEC_THRESHOLD': {
      const codeDistance = 17 + (roleIdx % 5) * 2 + (clusterIdx >= 6 ? 2 : 0); // Odd distances 17..27
      const physicalErrorRate = Number((0.0005 + (roleIdx % 4) * 0.0002).toFixed(5)); // 0.0005..0.0011 << 0.01
      return Object.freeze({
        codeDistance,
        physicalErrorRate,
        thresholdErrorRate: 0.01,
        logicalQubits: 64 + clusterIdx * 16,
        routingOverheadRatio: 0.5,
        magicStateFactories: 2 + (clusterIdx % 4),
        logicalDepthCycles: 10000 + roleIdx * 2500,
        syndromeCycleUs: 1.0,
        targetAlgorithmErrorBudget: 0.01,
      });
    }

    case 'CRYO_DILUTION_THERMAL_BUDGET': {
      const driveCoaxLines = 64 + clusterIdx * 8 + roleIdx * 4; // 64..172 lines (all well within 30-45 uW MXC capacity)
      const readoutLines = 8 + (clusterIdx % 4) * 4;
      return Object.freeze({
        ambientTempK: 300.0,
        driveCoaxLines,
        readoutLines,
        rfInputPowerDbm: -26 + (roleIdx % 4),
        rfDutyCycle: Number((0.08 + (roleIdx % 4) * 0.02).toFixed(3)),
        coolingMixingChamberUw: 32.0 + clusterIdx * 1.5,
        atten4kDb: 20,
        attenStillDb: 10,
        attenColdPlateDb: 10,
        attenMixingChamberDb: 20,
      });
    }

    case 'QUBO_ISING_ANNEALING_BIGINT':
    default:
      return Object.freeze({
        numVariables: 12 + (clusterIdx % 5) * 2,
        seed: 255000 + slot * 53,
        couplingScale: 20 + roleIdx * 3,
        diagBias: -8 - (clusterIdx % 5) * 2,
        restarts: 4,
        sweeps: 36 + (roleIdx % 3) * 8,
      });
  }
}

function buildModulesRegistry() {
  const modules = [];
  let seqNum = 10177;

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
