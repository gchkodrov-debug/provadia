// PROVADIA v72.0.0 — Upgrade 6: Bindwidth Sovereign Hardware/TCO Sizer Engine (`engine.mjs`)
// 100% Pure-JS (Node 22 ESM + Browser ESM), Zero-Backend, Zero-Telemetry, Zero Paid APIs ($0.00/mo).
// Clean-room engineering sizing & TCO calculator modeled on MIT `juxhinr/bindwidth` principles:
//   1. KV-cache memory (GQA/MLA, quantized KV bits, multi-slot concurrent sequences)
//   2. Active vs. Total MoE decode memory-bandwidth ceiling + batch expert-activation scaling
//   3. Prefill (compute-bound TFLOPS) vs. Decode (bandwidth-bound GB/s) duty-cycle load & TTFT
//   4. Human interactive operators vs. 24/7 autonomous-agent concurrency modeling
//   5. Required disk headroom (weights + checkpoints + merge/GGUF scratch + OS floor) with explicit
//      `save_total_limit=1` vs `save_total_limit>=2` anti-200G-overlay crash guard
//   6. Owned Sovereign Hardware vs. Burst GPU Rental vs. Metered Cloud API TCO comparison
//   7. Markdown Architecture Decision Record (ADR) + reloadable deterministic JSON scenario export
// Citizen Passport Anonymous Operator UI | Sole Credit: "A PROVADIA Production."

export const BINDWIDTH_SCHEMA_VERSION = 'PROVADIA_V72_BINDWIDTH_SCENARIO_V1';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

const GiB = 1024 ** 3;
const GB_DECIMAL = 1e9;

/**
 * Pure-JS deterministic SHA-256 implementation (FIPS 180-4) so `engine.mjs` runs identically
 * in zero-backend offline browsers (`file://` / loopback HTML) AND Node 22 without `node:crypto`.
 */
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr32(x, n) {
  return (x >>> n) | (x << (32 - n));
}

export function pureJsSha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text ?? ''));
  const bitLenHi = Math.floor((bytes.length * 8) / 0x100000000);
  const bitLenLo = (bytes.length * 8) >>> 0;
  const paddedLen = (((bytes.length + 9 + 63) >> 6) << 6);
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(paddedLen - 8, bitLenHi, false);
  view.setUint32(paddedLen - 4, bitLenLo, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr32(w[i - 15], 7) ^ rotr32(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr32(w[i - 2], 17) ^ rotr32(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => v.toString(16).padStart(8, '0'))
    .join('');
}

function round(n, digits = 3) {
  const f = 10 ** digits;
  return Math.round(Number(n) * f) / f;
}

/**
 * 4 Pre-Loaded Verified Real Hardware Profiles:
 *   (a) `hostinger_kvm8_cpu` — Hostinger KVM 8 CPU (`srv2183584.hstgr.cloud`, 8 vCPU, 32 GiB RAM, 366 GiB free NVMe)
 *   (b) `rtx_pro_6000_blackwell_96gb` — RTX PRO 6000 Blackwell 96GB (200G overlay disk warning baked in!)
 *   (c) `local_citizen_laptop_edge` — Local Citizen Laptop / Edge (16 GiB Unified RAM, 128 GiB free SSD, $0.00/mo)
 *   (d) `bobcat_g290_resonance_node_001` — Bobcat G290 Resonance Node #001 (metadata-only 2 GiB witness node)
 */
export const VERIFIED_HARDWARE_PROFILES = Object.freeze({
  hostinger_kvm8_cpu: Object.freeze({
    profileId: 'hostinger_kvm8_cpu',
    label: 'Hostinger KVM 8 CPU (8 vCPU · 32 GiB RAM · 366 GiB Free NVMe)',
    tierClass: 'SOVEREIGN_VPS_CPU_ALWAYS_ON',
    metadataOnly: false,
    inferenceEligible: true,
    trainingBurstRole: false,
    computeUnitsLabel: '8x AMD EPYC / Xeon vCPU (AVX2/AVX-512)',
    vramOrUnifiedRamGiB: 32.0,
    osAndLiveServicesReservedRamGiB: 8.5,
    memBandwidthGBps: 41.6,
    bandwidthEfficiency: 0.76,
    effectiveComputeTflops: 3.8,
    availableDiskGiB: 366.0,
    totalDiskGiB: 387.0,
    containerOverlayLimitGiB: null,
    defaultModelPresetId: 'qwen3_30b_a3b_moe_q4_k_m',
    defaultWorkloadMode: 'INFERENCE_24X7',
    defaultHumanOperators: 1,
    defaultHumanReqPerHour: 6,
    defaultAgents24x7: 1,
    defaultAgentTasksPerHour: 6,
    defaultAvgPromptTokens: 1024,
    defaultAvgOutputTokens: 384,
    upfrontCapexUsd: 0,
    amortizationMonths: 36,
    existingSunkMonthlyUsd: 0,
    incrementalMonthlyFixedUsd: 0,
    hourlyBurstRentalUsd: 0,
    avgPowerWatts: 0,
    electricityUsdPerKwh: 0,
    notes:
      'Always-on sovereign production/forge host (`srv2183584.hstgr.cloud`).Incremental AI burn is $0.00/mo; keep >=100 GiB NVMe free and MemoryMax caps so 16/16 live systemd units are never starved.',
  }),

  rtx_pro_6000_blackwell_96gb: Object.freeze({
    profileId: 'rtx_pro_6000_blackwell_96gb',
    label: 'RTX PRO 6000 Blackwell 96GB (200G Container Overlay Disk Warning Baked In)',
    tierClass: 'DISCRETE_WORKSTATION_GPU_BURST',
    metadataOnly: false,
    inferenceEligible: true,
    trainingBurstRole: true,
    computeUnitsLabel: 'NVIDIA RTX PRO 6000 Blackwell Server/Workstation (96 GiB GDDR7 ECC)',
    vramOrUnifiedRamGiB: 96.0,
    osAndLiveServicesReservedRamGiB: 4.5,
    memBandwidthGBps: 1792.0,
    bandwidthEfficiency: 0.78,
    effectiveComputeTflops: 520.0,
    availableDiskGiB: 200.0,
    totalDiskGiB: 200.0,
    containerOverlayLimitGiB: 200.0,
    bakedInDiskWarning:
      'WARNING_200G_OVERLAY_CEILING: Default 200 GiB container overlay CANNOT safely hold BF16 base cache (~61 GiB) + save_total_limit>=2 checkpoints + load_best_model_at_end staging + BF16 merged export (~61 GiB) + GGUF imatrix scratch (~42 GiB). Enforce save_total_limit=1 + pre-merge cache cleanup OR attach >=320 GiB volume.',
    defaultModelPresetId: 'qwen3_30b_a3b_moe_qlora_forge',
    defaultWorkloadMode: 'QLORA_TRAINING_AND_GGUF_EXPORT',
    defaultHumanOperators: 2,
    defaultHumanReqPerHour: 15,
    defaultAgents24x7: 4,
    defaultAgentTasksPerHour: 30,
    defaultAvgPromptTokens: 2048,
    defaultAvgOutputTokens: 768,
    upfrontCapexUsd: 8499,
    amortizationMonths: 36,
    existingSunkMonthlyUsd: 0,
    incrementalMonthlyFixedUsd: 0,
    hourlyBurstRentalUsd: 1.89,
    avgPowerWatts: 420,
    electricityUsdPerKwh: 0.14,
    notes:
      'Heavyweight 96 GiB GDDR7 burst node for 24-hour Qwen3-30B-A3B 3-stage QLoRA + 240-cycle autoresearch. Bakes in strict 200 GiB container-overlay disk headroom check (`save_total_limit=1` vs `2`).',
  }),

  local_citizen_laptop_edge: Object.freeze({
    profileId: 'local_citizen_laptop_edge',
    label: 'Local Citizen Laptop / Edge (16 GiB Unified RAM · 128 GiB Free SSD · $0.00/mo)',
    tierClass: 'CITIZEN_EDGE_OFFLINE_DEVICE',
    metadataOnly: false,
    inferenceEligible: true,
    trainingBurstRole: false,
    computeUnitsLabel: 'Citizen Apple Silicon / x86-64 Laptop Unified SoC + File 298 /computer/',
    vramOrUnifiedRamGiB: 16.0,
    osAndLiveServicesReservedRamGiB: 5.5,
    memBandwidthGBps: 110.0,
    bandwidthEfficiency: 0.75,
    effectiveComputeTflops: 9.5,
    availableDiskGiB: 128.0,
    totalDiskGiB: 512.0,
    containerOverlayLimitGiB: null,
    defaultModelPresetId: 'granite_4_2_3b_q4_k_m',
    defaultWorkloadMode: 'INFERENCE_INTERACTIVE_EDGE',
    defaultHumanOperators: 1,
    defaultHumanReqPerHour: 10,
    defaultAgents24x7: 1,
    defaultAgentTasksPerHour: 4,
    defaultAvgPromptTokens: 1024,
    defaultAvgOutputTokens: 384,
    upfrontCapexUsd: 0,
    amortizationMonths: 36,
    existingSunkMonthlyUsd: 0,
    incrementalMonthlyFixedUsd: 0,
    hourlyBurstRentalUsd: 0,
    avgPowerWatts: 22,
    electricityUsdPerKwh: 0.15,
    notes:
      '5-Door Citizen offline edge device & File 298 `/computer/` host (`0 B` FEATHER boot). Ideal for 3B–8B Q4_K_M dense or Gemma 4 E4B audio/edge models at $0.00/mo cloud burn.',
  }),

  bobcat_g290_resonance_node_001: Object.freeze({
    profileId: 'bobcat_g290_resonance_node_001',
    label: 'Bobcat G290 Resonance Node #001 (Metadata-Only Witness Profile · 2 GiB RAM · 64 GiB eMMC)',
    tierClass: 'METADATA_ONLY_WITNESS_DEPIN_EDGE',
    metadataOnly: true,
    inferenceEligible: false,
    trainingBurstRole: false,
    computeUnitsLabel: 'Quad-Core ARM64 Cortex-A35 (Rockchip PX30 / Low-Power Telemetry Witness)',
    vramOrUnifiedRamGiB: 2.0,
    osAndLiveServicesReservedRamGiB: 1.25,
    memBandwidthGBps: 6.4,
    bandwidthEfficiency: 0.55,
    effectiveComputeTflops: 0.02,
    availableDiskGiB: 48.0,
    totalDiskGiB: 64.0,
    containerOverlayLimitGiB: null,
    defaultModelPresetId: 'qwen3_30b_a3b_moe_q4_k_m',
    defaultWorkloadMode: 'METADATA_WITNESS_ONLY',
    upfrontCapexUsd: 0,
    amortizationMonths: 36,
    existingSunkMonthlyUsd: 0,
    incrementalMonthlyFixedUsd: 0,
    hourlyBurstRentalUsd: 0,
    avgPowerWatts: 5.0,
    electricityUsdPerKwh: 0.14,
    notes:
      'METADATA-ONLY HARDWARE BOOKMARK: Physical low-power Resonance / DePIN witness hardware (#001). Hard-blocked against local multi-GB LLM weight downloads; routes heavy reasoning to Hostinger KVM 8 / sovereign brain bus.',
  }),
});

/**
 * Built-In Model Architecture Presets (Active vs. Total MoE + Dense + Hardware-Gated Giants)
 * ZERO weight downloads (`0 B`) — pure architectural parameter & KV-cache geometry specs.
 */
export const SOVEREIGN_MODEL_PRESETS = Object.freeze({
  qwen3_30b_a3b_moe_q4_k_m: Object.freeze({
    modelPresetId: 'qwen3_30b_a3b_moe_q4_k_m',
    label: 'Qwen3-30B-A3B Sparse-MoE (30.5B Total / 3.3B Active · Q4_K_M · Apache-2.0)',
    license: 'Apache-2.0',
    architectureType: 'SPARSE_MOE',
    totalParamsB: 30.5,
    activeParamsB: 3.3,
    numExperts: 128,
    activeExpertsPerToken: 8,
    numLayers: 48,
    numKvHeads: 4,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 131072,
    baseBf16SafetensorsGiB: 61.0,
    checkpointPerSlotGiB: 26.0,
    ggufExportScratchGiB: 44.0,
  }),

  qwen3_30b_a3b_moe_qlora_forge: Object.freeze({
    modelPresetId: 'qwen3_30b_a3b_moe_qlora_forge',
    label: 'Qwen3-30B-A3B 24h 3-Stage QLoRA + Merge + GGUF Export (NF4/BF16 · Apache-2.0)',
    license: 'Apache-2.0',
    architectureType: 'SPARSE_MOE',
    totalParamsB: 30.5,
    activeParamsB: 3.3,
    numExperts: 128,
    activeExpertsPerToken: 8,
    numLayers: 48,
    numKvHeads: 4,
    headDim: 128,
    weightBitsPerParam: 5.4,
    kvCacheBits: 16,
    maxSupportedContextTokens: 131072,
    baseBf16SafetensorsGiB: 61.0,
    checkpointPerSlotGiB: 28.5,
    ggufExportScratchGiB: 64.0,
  }),

  gemma_4_26b_a4b_moe_q4_k_m: Object.freeze({
    modelPresetId: 'gemma_4_26b_a4b_moe_q4_k_m',
    label: 'Google Gemma 4 26B A4B Vision-MoE (26.0B Total / 3.8B Active · Q4_K_M · Apache-2.0)',
    license: 'Apache-2.0',
    architectureType: 'SPARSE_MOE',
    totalParamsB: 26.0,
    activeParamsB: 3.8,
    numExperts: 64,
    activeExpertsPerToken: 8,
    numLayers: 42,
    numKvHeads: 4,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 262144,
    baseBf16SafetensorsGiB: 52.0,
    checkpointPerSlotGiB: 22.0,
    ggufExportScratchGiB: 38.0,
  }),

  granite_4_2_3b_q4_k_m: Object.freeze({
    modelPresetId: 'granite_4_2_3b_q4_k_m',
    label: 'IBM Granite 4.2 3B Dense (3.2B · 512K Context · <think> · Q4_K_M · Apache-2.0)',
    license: 'Apache-2.0',
    architectureType: 'DENSE',
    totalParamsB: 3.2,
    activeParamsB: 3.2,
    numExperts: 1,
    activeExpertsPerToken: 1,
    numLayers: 32,
    numKvHeads: 4,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 524288,
    baseBf16SafetensorsGiB: 6.4,
    checkpointPerSlotGiB: 4.5,
    ggufExportScratchGiB: 6.0,
  }),

  granite_4_2_8b_q4_k_m: Object.freeze({
    modelPresetId: 'granite_4_2_8b_q4_k_m',
    label: 'IBM Granite 4.2 8B Dense (8.1B · 512K Context · <think> · Q4_K_M · Apache-2.0)',
    license: 'Apache-2.0',
    architectureType: 'DENSE',
    totalParamsB: 8.1,
    activeParamsB: 8.1,
    numExperts: 1,
    activeExpertsPerToken: 1,
    numLayers: 36,
    numKvHeads: 8,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 524288,
    baseBf16SafetensorsGiB: 16.2,
    checkpointPerSlotGiB: 9.5,
    ggufExportScratchGiB: 14.0,
  }),

  granite_4_2_30b_dense_q4_k_m: Object.freeze({
    modelPresetId: 'granite_4_2_30b_dense_q4_k_m',
    label: 'IBM Granite 4.2 30B Dense (30.0B · 512K Context · <think> · Q4_K_M · Apache-2.0)',
    license: 'Apache-2.0',
    architectureType: 'DENSE',
    totalParamsB: 30.0,
    activeParamsB: 30.0,
    numExperts: 1,
    activeExpertsPerToken: 1,
    numLayers: 56,
    numKvHeads: 8,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 524288,
    baseBf16SafetensorsGiB: 60.0,
    checkpointPerSlotGiB: 28.0,
    ggufExportScratchGiB: 45.0,
  }),

  thinking_machines_inkling_q4_k_m: Object.freeze({
    modelPresetId: 'thinking_machines_inkling_q4_k_m',
    label: 'Thinking Machines Lab Inkling Multimodal (24.0B Total / 4.0B Active · Apache-2.0)',
    license: 'Apache-2.0',
    architectureType: 'SPARSE_MOE',
    totalParamsB: 24.0,
    activeParamsB: 4.0,
    numExperts: 64,
    activeExpertsPerToken: 8,
    numLayers: 40,
    numKvHeads: 4,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 262144,
    baseBf16SafetensorsGiB: 48.0,
    checkpointPerSlotGiB: 21.0,
    ggufExportScratchGiB: 35.0,
  }),

  ornith_1_0_397b_moe_q4_k_m: Object.freeze({
    modelPresetId: 'ornith_1_0_397b_moe_q4_k_m',
    label: 'Ornith-1.0 397B Giant MoE [SKIP/WATCH Hardware-Gated Audit Card]',
    license: 'VERIFY_BEFORE_MULTI_GPU',
    architectureType: 'SPARSE_MOE',
    totalParamsB: 397.0,
    activeParamsB: 37.0,
    numExperts: 256,
    activeExpertsPerToken: 8,
    numLayers: 64,
    numKvHeads: 8,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 131072,
    baseBf16SafetensorsGiB: 794.0,
    checkpointPerSlotGiB: 165.0,
    ggufExportScratchGiB: 480.0,
  }),

  tencent_hy3_295b_moe_q4_k_m: Object.freeze({
    modelPresetId: 'tencent_hy3_295b_moe_q4_k_m',
    label: 'Tencent Hy3 295B Giant MoE [SKIP/WATCH Hardware & License Gate]',
    license: 'CUSTOM_THRESHOLD_CHECK_REQUIRED',
    architectureType: 'SPARSE_MOE',
    totalParamsB: 295.0,
    activeParamsB: 32.0,
    numExperts: 160,
    activeExpertsPerToken: 8,
    numLayers: 60,
    numKvHeads: 8,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 131072,
    baseBf16SafetensorsGiB: 590.0,
    checkpointPerSlotGiB: 128.0,
    ggufExportScratchGiB: 360.0,
  }),

  longcat_2_0_1600b_moe_q4_k_m: Object.freeze({
    modelPresetId: 'longcat_2_0_1600b_moe_q4_k_m',
    label: 'LongCat-2.0 1.6T Ultra-Giant MoE [HARD-SKIP Multi-Node Cluster Required]',
    license: 'VERIFY_BEFORE_CLUSTER',
    architectureType: 'SPARSE_MOE',
    totalParamsB: 1600.0,
    activeParamsB: 68.0,
    numExperts: 512,
    activeExpertsPerToken: 16,
    numLayers: 88,
    numKvHeads: 8,
    headDim: 128,
    weightBitsPerParam: 4.85,
    kvCacheBits: 8,
    maxSupportedContextTokens: 131072,
    baseBf16SafetensorsGiB: 3200.0,
    checkpointPerSlotGiB: 520.0,
    ggufExportScratchGiB: 1850.0,
  }),
});

/**
 * Normalizes a Bindwidth sizing scenario input, resolving pre-loaded hardware & model presets
 * while permitting arbitrary custom parameter overrides.
 */
export function normalizeBindwidthScenario(raw = {}) {
  const hwBase =
    VERIFIED_HARDWARE_PROFILES[raw.profileId] ||
    VERIFIED_HARDWARE_PROFILES.hostinger_kvm8_cpu;
  const modelKey = raw.modelPresetId || hwBase.defaultModelPresetId || 'qwen3_30b_a3b_moe_q4_k_m';
  const modelBase =
    SOVEREIGN_MODEL_PRESETS[modelKey] ||
    SOVEREIGN_MODEL_PRESETS.qwen3_30b_a3b_moe_q4_k_m;

  const workloadMode = String(
    raw.workloadMode || hwBase.defaultWorkloadMode || 'INFERENCE_24X7'
  ).toUpperCase();
  const isTrainingOrForge =
    workloadMode.includes('TRAIN') ||
    workloadMode.includes('QLORA') ||
    workloadMode.includes('FORGE');

  return {
    scenarioId: String(raw.scenarioId || `${hwBase.profileId}__${modelBase.modelPresetId}`),
    profileId: hwBase.profileId,
    hardwareLabel: String(raw.hardwareLabel || hwBase.label),
    tierClass: hwBase.tierClass,
    metadataOnly: raw.metadataOnly !== undefined ? Boolean(raw.metadataOnly) : hwBase.metadataOnly,
    inferenceEligible:
      raw.inferenceEligible !== undefined ? Boolean(raw.inferenceEligible) : hwBase.inferenceEligible,
    vramOrUnifiedRamGiB: Math.max(0.5, Number(raw.vramOrUnifiedRamGiB ?? hwBase.vramOrUnifiedRamGiB)),
    osAndLiveServicesReservedRamGiB: Math.max(
      0,
      Number(raw.osAndLiveServicesReservedRamGiB ?? hwBase.osAndLiveServicesReservedRamGiB)
    ),
    memBandwidthGBps: Math.max(1, Number(raw.memBandwidthGBps ?? hwBase.memBandwidthGBps)),
    bandwidthEfficiency: Math.min(
      0.98,
      Math.max(0.2, Number(raw.bandwidthEfficiency ?? hwBase.bandwidthEfficiency ?? 0.76))
    ),
    effectiveComputeTflops: Math.max(
      0.01,
      Number(raw.effectiveComputeTflops ?? hwBase.effectiveComputeTflops)
    ),
    availableDiskGiB: Math.max(1, Number(raw.availableDiskGiB ?? hwBase.availableDiskGiB)),
    totalDiskGiB: Math.max(1, Number(raw.totalDiskGiB ?? hwBase.totalDiskGiB)),
    containerOverlayLimitGiB:
      raw.containerOverlayLimitGiB !== undefined
        ? raw.containerOverlayLimitGiB
        : hwBase.containerOverlayLimitGiB,
    bakedInDiskWarning: hwBase.bakedInDiskWarning || null,

    // Model geometry
    modelPresetId: modelBase.modelPresetId,
    modelLabel: String(raw.modelLabel || modelBase.label),
    license: String(raw.license || modelBase.license),
    architectureType: String(raw.architectureType || modelBase.architectureType),
    totalParamsB: Math.max(0.1, Number(raw.totalParamsB ?? modelBase.totalParamsB)),
    activeParamsB: Math.max(0.1, Number(raw.activeParamsB ?? modelBase.activeParamsB)),
    numLayers: Math.max(1, Math.trunc(Number(raw.numLayers ?? modelBase.numLayers))),
    numKvHeads: Math.max(1, Math.trunc(Number(raw.numKvHeads ?? modelBase.numKvHeads))),
    headDim: Math.max(16, Math.trunc(Number(raw.headDim ?? modelBase.headDim))),
    weightBitsPerParam: Math.max(1.5, Number(raw.weightBitsPerParam ?? modelBase.weightBitsPerParam)),
    kvCacheBits: Math.max(4, Number(raw.kvCacheBits ?? modelBase.kvCacheBits)),

    // Context & Human vs. 24/7 Autonomous-Agent Concurrency
    workloadMode,
    isTrainingOrForge,
    contextTokens: Math.max(512, Math.trunc(Number(raw.contextTokens ?? 16384))),
    avgPromptTokens: Math.max(64, Math.trunc(Number(raw.avgPromptTokens ?? hwBase.defaultAvgPromptTokens ?? 1536))),
    avgOutputTokens: Math.max(32, Math.trunc(Number(raw.avgOutputTokens ?? hwBase.defaultAvgOutputTokens ?? 512))),
    humanOperatorsCount: Math.max(0, Math.trunc(Number(raw.humanOperatorsCount ?? hwBase.defaultHumanOperators ?? 1))),
    humanRequestsPerHourEach: Math.max(0, Number(raw.humanRequestsPerHourEach ?? hwBase.defaultHumanReqPerHour ?? 8)),
    autonomousAgents24x7Count: Math.max(0, Math.trunc(Number(raw.autonomousAgents24x7Count ?? hwBase.defaultAgents24x7 ?? 1))),
    agentTasksPerHourEach: Math.max(0, Number(raw.agentTasksPerHourEach ?? hwBase.defaultAgentTasksPerHour ?? 8)),

    // Disk & Checkpoint Parameters (`save_total_limit=1` vs `2` guard)
    saveTotalLimit: Math.max(
      0,
      Math.trunc(Number(raw.saveTotalLimit ?? (isTrainingOrForge ? 1 : 0)))
    ),
    loadBestModelAtEnd:
      raw.loadBestModelAtEnd !== undefined ? Boolean(raw.loadBestModelAtEnd) : isTrainingOrForge,
    includeBf16BaseCacheOnDisk:
      raw.includeBf16BaseCacheOnDisk !== undefined
        ? Boolean(raw.includeBf16BaseCacheOnDisk)
        : isTrainingOrForge,
    includeGgufExportScratchOnDisk:
      raw.includeGgufExportScratchOnDisk !== undefined
        ? Boolean(raw.includeGgufExportScratchOnDisk)
        : isTrainingOrForge,
    baseBf16SafetensorsGiB: Math.max(
      0,
      Number(raw.baseBf16SafetensorsGiB ?? modelBase.baseBf16SafetensorsGiB)
    ),
    checkpointPerSlotGiB: Math.max(
      0,
      Number(raw.checkpointPerSlotGiB ?? modelBase.checkpointPerSlotGiB)
    ),
    ggufExportScratchGiB: Math.max(
      0,
      Number(raw.ggufExportScratchGiB ?? modelBase.ggufExportScratchGiB)
    ),
    osAndRuntimeFloorDiskGiB: Math.max(
      4,
      Number(raw.osAndRuntimeFloorDiskGiB ?? (isTrainingOrForge ? 22.0 : 15.0))
    ),

    // TCO Parameters (Owned vs. Rental vs. Commercial API)
    upfrontCapexUsd: Math.max(0, Number(raw.upfrontCapexUsd ?? hwBase.upfrontCapexUsd)),
    amortizationMonths: Math.max(1, Math.trunc(Number(raw.amortizationMonths ?? hwBase.amortizationMonths))),
    incrementalMonthlyFixedUsd: Math.max(
      0,
      Number(raw.incrementalMonthlyFixedUsd ?? hwBase.incrementalMonthlyFixedUsd)
    ),
    hourlyBurstRentalUsd: Math.max(0, Number(raw.hourlyBurstRentalUsd ?? hwBase.hourlyBurstRentalUsd)),
    burstRentalHoursPerMonth: Math.max(
      0,
      Number(raw.burstRentalHoursPerMonth ?? (hwBase.trainingBurstRole ? 24 : 0))
    ),
    avgPowerWatts: Math.max(0, Number(raw.avgPowerWatts ?? hwBase.avgPowerWatts)),
    electricityUsdPerKwh: Math.max(0, Number(raw.electricityUsdPerKwh ?? hwBase.electricityUsdPerKwh)),
    commercialApiInputUsdPer1M: Math.max(0, Number(raw.commercialApiInputUsdPer1M ?? 2.5)),
    commercialApiOutputUsdPer1M: Math.max(0, Number(raw.commercialApiOutputUsdPer1M ?? 10.0)),
  };
}

/**
 * Computes exact Disk Headroom for a given `save_total_limit` so we can evaluate both the
 * active setting AND side-by-side `save_total_limit=1` vs `save_total_limit=2` crash risk.
 */
function computeDiskBreakdownForSaveLimit(sc, saveLimitOverride) {
  const quantizedWeightsGiB =
    (sc.totalParamsB * 1e9 * (sc.weightBitsPerParam / 8)) / GiB;
  const baseCacheGiB = sc.includeBf16BaseCacheOnDisk ? sc.baseBf16SafetensorsGiB : 0;
  const weightsTotalGiB = quantizedWeightsGiB + baseCacheGiB;

  const bestModelStagingSlots = sc.isTrainingOrForge && sc.loadBestModelAtEnd && saveLimitOverride > 0 ? 1 : 0;
  const checkpointsGiB = (saveLimitOverride + bestModelStagingSlots) * sc.checkpointPerSlotGiB;
  const scratchAndGgufExportGiB = sc.includeGgufExportScratchOnDisk
    ? sc.ggufExportScratchGiB
    : Math.max(2.0, quantizedWeightsGiB * 0.25);

  const requiredDiskGiB =
    weightsTotalGiB +
    checkpointsGiB +
    scratchAndGgufExportGiB +
    sc.osAndRuntimeFloorDiskGiB;

  const headroomRemainingGiB = sc.availableDiskGiB - requiredDiskGiB;
  return {
    saveTotalLimit: saveLimitOverride,
    bestModelStagingSlots,
    quantizedWeightsGiB: round(quantizedWeightsGiB, 2),
    baseBf16CacheGiB: round(baseCacheGiB, 2),
    weightsTotalGiB: round(weightsTotalGiB, 2),
    checkpointsGiB: round(checkpointsGiB, 2),
    scratchAndGgufExportGiB: round(scratchAndGgufExportGiB, 2),
    osAndRuntimeFloorDiskGiB: round(sc.osAndRuntimeFloorDiskGiB, 2),
    requiredDiskGiB: round(requiredDiskGiB, 2),
    availableDiskGiB: round(sc.availableDiskGiB, 2),
    headroomRemainingGiB: round(headroomRemainingGiB, 2),
    fitsWithoutOverlayCrash: headroomRemainingGiB >= 0,
  };
}

/**
 * Core Bindwidth Deterministic Sizing & TCO Evaluator
 */
export function evaluateBindwidthScenario(rawInput = {}) {
  const sc = normalizeBindwidthScenario(rawInput);

  // 1. Weights & KV-Cache Memory Physics
  const totalWeightBytes = sc.totalParamsB * 1e9 * (sc.weightBitsPerParam / 8);
  const activeWeightBytes = sc.activeParamsB * 1e9 * (sc.weightBitsPerParam / 8);
  const totalWeightGiB = totalWeightBytes / GiB;
  const activeDecodeSliceGiB = activeWeightBytes / GiB;

  // KV-Cache bytes per token = 2 (K + V) * numLayers * numKvHeads * headDim * (kvCacheBits / 8)
  const kvBytesPerToken =
    2 * sc.numLayers * sc.numKvHeads * sc.headDim * (sc.kvCacheBits / 8);
  const kvPerSlotAtFullContextGiB = (kvBytesPerToken * sc.contextTokens) / GiB;

  // Estimate concurrent KV slots needed from Human + 24/7 Autonomous Agent arrival rates
  const effectiveBwBytesPerSec = sc.memBandwidthGBps * GB_DECIMAL * sc.bandwidthEfficiency;
  const avgActiveContextTokens = Math.min(
    sc.contextTokens,
    sc.avgPromptTokens + Math.floor(sc.avgOutputTokens * 0.5)
  );

  // Single-stream Active MoE decode ceiling vs Total-parameter dense-equivalent decode ceiling
  const bytesReadPerDecodeTokenActive =
    activeWeightBytes + kvBytesPerToken * avgActiveContextTokens;
  const bytesReadPerDecodeTokenTotal =
    totalWeightBytes + kvBytesPerToken * avgActiveContextTokens;

  const activeMoeDecodeCeilingTokPerSec =
    effectiveBwBytesPerSec / bytesReadPerDecodeTokenActive;
  const totalDenseEquivalentDecodeCeilingTokPerSec =
    effectiveBwBytesPerSec / bytesReadPerDecodeTokenTotal;
  const moeBandwidthSpeedupRatio =
    activeMoeDecodeCeilingTokPerSec / Math.max(0.001, totalDenseEquivalentDecodeCeilingTokPerSec);

  // Prefill throughput (compute-bound roofline: ~2 * P_active FLOPs per prompt token)
  const prefillCeilingTokPerSec =
    (sc.effectiveComputeTflops * 1e12) / (2 * sc.activeParamsB * 1e9);
  const singleReqPrefillSec = sc.avgPromptTokens / Math.max(1, prefillCeilingTokPerSec);
  const singleReqDecodeSec = sc.avgOutputTokens / Math.max(0.2, activeMoeDecodeCeilingTokPerSec);
  const singleReqTotalSec = singleReqPrefillSec + singleReqDecodeSec;
  const ttftMs = singleReqPrefillSec * 1000;

  // 2. Human Interactive Operators vs. 24/7 Autonomous-Agent Concurrency
  // Humans operate in peak interactive windows (2.2x peak-to-average burst factor);
  // 24/7 autonomous agents run steady continuous duty cycles.
  const humanAvgReqPerSec = (sc.humanOperatorsCount * sc.humanRequestsPerHourEach) / 3600;
  const humanPeakReqPerSec = humanAvgReqPerSec * 2.2;
  const agentSteadyReqPerSec = (sc.autonomousAgents24x7Count * sc.agentTasksPerHourEach) / 3600;
  const combinedPeakReqPerSec = humanPeakReqPerSec + agentSteadyReqPerSec;

  const littleLawMeanConcurrent = combinedPeakReqPerSec * singleReqTotalSec;
  // Provision integer KV slots covering burst concurrency (minimum 1 slot; +1 burst buffer when agents + humans share)
  const recommendedConcurrentSlots = sc.metadataOnly
    ? 0
    : Math.max(
        1,
        Math.ceil(littleLawMeanConcurrent + (sc.humanOperatorsCount > 0 && sc.autonomousAgents24x7Count > 0 ? 1 : 0.35))
      );

  // At batch B = recommendedConcurrentSlots, compute effective expert union fraction in MoE
  const singleTokenActiveRatio = Math.min(1, sc.activeParamsB / sc.totalParamsB);
  const batchExpertUnionFraction =
    sc.architectureType === 'SPARSE_MOE' && recommendedConcurrentSlots > 1
      ? 1 - ((1 - singleTokenActiveRatio) ** recommendedConcurrentSlots)
      : singleTokenActiveRatio;
  const perStreamBatchedDecodeTokPerSec =
    recommendedConcurrentSlots === 0
      ? 0
      : effectiveBwBytesPerSec /
        (totalWeightBytes * batchExpertUnionFraction +
          kvBytesPerToken * avgActiveContextTokens * recommendedConcurrentSlots);

  const prefillDutyPct = Math.min(999, combinedPeakReqPerSec * singleReqPrefillSec * 100);
  const decodeDutyPct = Math.min(999, combinedPeakReqPerSec * singleReqDecodeSec * 100);
  const totalUtilizationPct = prefillDutyPct + decodeDutyPct;

  const kvCacheTotalGiB = kvPerSlotAtFullContextGiB * Math.max(1, recommendedConcurrentSlots);
  const activationAndTrainingWorkspaceGiB = sc.isTrainingOrForge
    ? Math.max(8.0, sc.activeParamsB * 1.45 + 6.5)
    : Math.max(0.75, 0.45 + sc.activeParamsB * 0.08 * Math.max(1, recommendedConcurrentSlots));

  const usableAcceleratorOrRamGiB = Math.max(
    0,
    sc.vramOrUnifiedRamGiB - sc.osAndLiveServicesReservedRamGiB
  );
  const totalMemoryRequiredGiB =
    totalWeightGiB + kvCacheTotalGiB + activationAndTrainingWorkspaceGiB;
  const memoryHeadroomGiB = usableAcceleratorOrRamGiB - totalMemoryRequiredGiB;

  let memoryFitVerdict = 'FITS_IN_FAST_MEMORY';
  if (sc.metadataOnly || !sc.inferenceEligible) {
    memoryFitVerdict = 'BLOCKED_METADATA_ONLY_WITNESS_NODE';
  } else if (memoryHeadroomGiB < 0) {
    if (!sc.isTrainingOrForge && sc.architectureType === 'SPARSE_MOE' && activeDecodeSliceGiB + kvCacheTotalGiB <= usableAcceleratorOrRamGiB && sc.availableDiskGiB >= totalWeightGiB * 1.5) {
      memoryFitVerdict = 'TIERED_RAM_PLUS_NVME_EXPERT_STREAMING';
    } else {
      memoryFitVerdict = 'OOM_EXCEEDS_MEMORY_CEILING';
    }
  }

  // 3. Disk Headroom & Anti-200G Overlay Crash Audit (`save_total_limit=1` vs `save_total_limit=2`)
  const activeDisk = computeDiskBreakdownForSaveLimit(sc, sc.saveTotalLimit);
  const diskAtSaveLimit1 = computeDiskBreakdownForSaveLimit(sc, 1);
  const diskAtSaveLimit2 = computeDiskBreakdownForSaveLimit(sc, 2);

  const saveLimit2TriggersOverlayCrash =
    !diskAtSaveLimit2.fitsWithoutOverlayCrash ||
    (sc.containerOverlayLimitGiB !== null &&
      diskAtSaveLimit2.requiredDiskGiB > sc.containerOverlayLimitGiB - 10);

  let checkpointDiskAlertLevel = 'OK';
  let checkpointDiskAlertCode = 'DISK_HEADROOM_SAFE';
  let checkpointDiskRecommendation =
    'Disk headroom comfortably covers resident weights, KV/scratch, and OS safety floor.';

  if (!activeDisk.fitsWithoutOverlayCrash) {
    checkpointDiskAlertLevel = 'CRITICAL';
    checkpointDiskAlertCode =
      sc.saveTotalLimit >= 2
        ? 'CRITICAL_SAVE_TOTAL_LIMIT_2_OVERLAY_CRASH_BLOCKED'
        : 'CRITICAL_INSUFFICIENT_DISK_FOR_MERGE_AND_GGUF_EXPORT';
    checkpointDiskRecommendation =
      sc.saveTotalLimit >= 2
        ? `HARD ALERT: save_total_limit=${sc.saveTotalLimit} requires ${activeDisk.requiredDiskGiB} GiB vs ${sc.availableDiskGiB} GiB available (${activeDisk.headroomRemainingGiB} GiB deficit -> guaranteed 200G overlay disk-full crash!). Set save_total_limit=1 (saves ${round(diskAtSaveLimit2.requiredDiskGiB - diskAtSaveLimit1.requiredDiskGiB, 2)} GiB) AND purge HF base cache before BF16->GGUF export or attach >= ${Math.ceil(activeDisk.requiredDiskGiB + 40)} GiB persistent volume.`
        : `ALERT: Full BF16 cache + checkpoint + GGUF scratch requires ${activeDisk.requiredDiskGiB} GiB vs ${sc.availableDiskGiB} GiB overlay. Stream-delete intermediate BF16 merge shards before llama-quantize or mount >= ${Math.ceil(activeDisk.requiredDiskGiB + 35)} GiB volume.`;
  } else if (sc.isTrainingOrForge && saveLimit2TriggersOverlayCrash) {
    checkpointDiskAlertLevel = 'WARNING';
    checkpointDiskAlertCode = 'GUARD_ACTIVE_SAVE_TOTAL_LIMIT_2_WOULD_OVERFLOW_200G';
    checkpointDiskRecommendation =
      `200G OVERLAY GUARD ACTIVE: save_total_limit=2 would require ${diskAtSaveLimit2.requiredDiskGiB} GiB on a ${sc.availableDiskGiB} GiB disk (${diskAtSaveLimit2.headroomRemainingGiB} GiB deficit). Keep save_total_limit=1 and clean BF16 staging shards immediately after Q4_K_M export.`;
  }

  // 4. Monthly Token Volume & Owned vs. Rental vs. Paid-API TCO
  // Human active hours ~ 176 hrs/mo (8h * 22d); Autonomous 24/7 agents = 730.5 hrs/mo!
  const humanRequestsPerMonth = sc.humanOperatorsCount * sc.humanRequestsPerHourEach * 176;
  const agentRequestsPerMonth = sc.autonomousAgents24x7Count * sc.agentTasksPerHourEach * 730.5;
  const totalRequestsPerMonth = humanRequestsPerMonth + agentRequestsPerMonth;

  const inputTokensPerMonth = totalRequestsPerMonth * sc.avgPromptTokens;
  const outputTokensPerMonth = totalRequestsPerMonth * sc.avgOutputTokens;

  const ownedAmortizedCapexMonthlyUsd = sc.upfrontCapexUsd / sc.amortizationMonths;
  const ownedElectricityMonthlyUsd =
    ((sc.avgPowerWatts * 24 * 30.4375) / 1000) * sc.electricityUsdPerKwh;
  const ownedTotalMonthlyUsd =
    ownedAmortizedCapexMonthlyUsd + ownedElectricityMonthlyUsd + sc.incrementalMonthlyFixedUsd;

  const burstRentalMonthlyUsd = sc.hourlyBurstRentalUsd * sc.burstRentalHoursPerMonth;
  const dedicated24x7RentalMonthlyUsd = sc.hourlyBurstRentalUsd * 730.5;

  const commercialApiMonthlyUsd =
    (inputTokensPerMonth / 1e6) * sc.commercialApiInputUsdPer1M +
    (outputTokensPerMonth / 1e6) * sc.commercialApiOutputUsdPer1M;

  const breakEvenMonthsOwnedVsApi =
    commercialApiMonthlyUsd > ownedElectricityMonthlyUsd + sc.incrementalMonthlyFixedUsd
      ? sc.upfrontCapexUsd /
        (commercialApiMonthlyUsd - (ownedElectricityMonthlyUsd + sc.incrementalMonthlyFixedUsd))
      : 0;

  // Overall operational verdict
  let deploymentVerdict = 'APPROVED_SOVEREIGN_READY';
  if (sc.metadataOnly || !sc.inferenceEligible) {
    deploymentVerdict = 'METADATA_ONLY_WITNESS_DO_NOT_DEPLOY_WEIGHTS';
  } else if (memoryFitVerdict === 'OOM_EXCEEDS_MEMORY_CEILING') {
    deploymentVerdict = 'SKIP_HARDWARE_MEMORY_GATED';
  } else if (!activeDisk.fitsWithoutOverlayCrash) {
    deploymentVerdict = 'DISK_GUARD_ACTION_REQUIRED_BEFORE_LAUNCH';
  } else if (totalUtilizationPct > 92) {
    deploymentVerdict = 'CONCURRENCY_SATURATED_SCALE_OR_QUANTIZE';
  }

  const result = {
    schema: BINDWIDTH_SCHEMA_VERSION,
    scenarioId: sc.scenarioId,
    profileId: sc.profileId,
    hardwareLabel: sc.hardwareLabel,
    modelPresetId: sc.modelPresetId,
    modelLabel: sc.modelLabel,
    license: sc.license,
    deploymentVerdict,
    memoryAndKvCache: {
      vramOrUnifiedRamGiB: round(sc.vramOrUnifiedRamGiB, 2),
      osReservedGiB: round(sc.osAndLiveServicesReservedRamGiB, 2),
      usableMemoryGiB: round(usableAcceleratorOrRamGiB, 2),
      totalWeightsGiB: round(totalWeightGiB, 2),
      activeMoeSliceGiB: round(activeDecodeSliceGiB, 2),
      kvBytesPerToken: Math.round(kvBytesPerToken),
      kvPerSlotAtFullContextGiB: round(kvPerSlotAtFullContextGiB, 3),
      concurrentSlotsProvisioned: recommendedConcurrentSlots,
      kvCacheTotalGiB: round(kvCacheTotalGiB, 3),
      activationWorkspaceGiB: round(activationAndTrainingWorkspaceGiB, 2),
      totalMemoryRequiredGiB: round(totalMemoryRequiredGiB, 2),
      memoryHeadroomGiB: round(memoryHeadroomGiB, 2),
      memoryFitVerdict,
    },
    bandwidthAndRoofline: {
      architectureType: sc.architectureType,
      rawMemBandwidthGBps: round(sc.memBandwidthGBps, 1),
      effectiveMemBandwidthGBps: round(sc.memBandwidthGBps * sc.bandwidthEfficiency, 1),
      activeMoeDecodeCeilingTokPerSec: sc.metadataOnly ? 0 : round(activeMoeDecodeCeilingTokPerSec, 2),
      totalDenseEquivalentDecodeCeilingTokPerSec: sc.metadataOnly
        ? 0
        : round(totalDenseEquivalentDecodeCeilingTokPerSec, 2),
      moeBandwidthSpeedupRatio: round(moeBandwidthSpeedupRatio, 2),
      batchedExpertUnionFraction: round(batchExpertUnionFraction, 4),
      perStreamBatchedDecodeTokPerSec: round(perStreamBatchedDecodeTokPerSec, 2),
      prefillCeilingTokPerSec: sc.metadataOnly ? 0 : round(prefillCeilingTokPerSec, 1),
      estimatedTtftMs: sc.metadataOnly ? null : round(ttftMs, 1),
    },
    concurrencyLoad: {
      humanOperatorsCount: sc.humanOperatorsCount,
      humanPeakReqPerHour: round(humanPeakReqPerSec * 3600, 1),
      autonomousAgents24x7Count: sc.autonomousAgents24x7Count,
      agentSteadyReqPerHour: round(agentSteadyReqPerSec * 3600, 1),
      recommendedConcurrentSlots,
      prefillDutyPct: round(prefillDutyPct, 2),
      decodeDutyPct: round(decodeDutyPct, 2),
      totalUtilizationPct: round(totalUtilizationPct, 2),
      concurrencyHeadroomPct: round(Math.max(0, 100 - totalUtilizationPct), 2),
    },
    diskHeadroomGuard: {
      bakedInDiskWarning: sc.bakedInDiskWarning,
      activeConfig: activeDisk,
      comparisonSaveTotalLimit1: diskAtSaveLimit1,
      comparisonSaveTotalLimit2: diskAtSaveLimit2,
      saveLimit2DeltaGiB: round(
        diskAtSaveLimit2.requiredDiskGiB - diskAtSaveLimit1.requiredDiskGiB,
        2
      ),
      saveLimit2TriggersOverlayCrash,
      alertLevel: checkpointDiskAlertLevel,
      alertCode: checkpointDiskAlertCode,
      recommendation: checkpointDiskRecommendation,
    },
    tcoComparisonMonthlyUsd: {
      monthlyRequestsTotal: Math.round(totalRequestsPerMonth),
      monthlyInputTokensM: round(inputTokensPerMonth / 1e6, 2),
      monthlyOutputTokensM: round(outputTokensPerMonth / 1e6, 2),
      ownedSovereignMonthlyUsd: round(ownedTotalMonthlyUsd, 2),
      ownedBreakdown: {
        amortizedCapexMonthlyUsd: round(ownedAmortizedCapexMonthlyUsd, 2),
        electricityMonthlyUsd: round(ownedElectricityMonthlyUsd, 2),
        incrementalFixedMonthlyUsd: round(sc.incrementalMonthlyFixedUsd, 2),
      },
      burstGpuRentalMonthlyUsd: round(burstRentalMonthlyUsd, 2),
      dedicated24x7RentalMonthlyUsd: round(dedicated24x7RentalMonthlyUsd, 2),
      commercialMeteredApiMonthlyUsd: round(commercialApiMonthlyUsd, 2),
      monthlySavingsOwnedVsApiUsd: round(commercialApiMonthlyUsd - ownedTotalMonthlyUsd, 2),
      breakEvenMonthsOwnedVsApi: round(breakEvenMonthsOwnedVsApi, 2),
      recurringCloudApiBurnUsd: 0,
    },
    normalizedScenario: sc,
    credit: SOLE_PRODUCTION_CREDIT,
  };

  result.scenarioSha256 = pureJsSha256Hex(JSON.stringify(result.normalizedScenario));
  result.resultSha256 = pureJsSha256Hex(
    JSON.stringify({
      scenarioSha256: result.scenarioSha256,
      deploymentVerdict: result.deploymentVerdict,
      memoryAndKvCache: result.memoryAndKvCache,
      bandwidthAndRoofline: result.bandwidthAndRoofline,
      diskHeadroomGuard: result.diskHeadroomGuard,
      tcoComparisonMonthlyUsd: result.tcoComparisonMonthlyUsd,
    })
  );

  return result;
}

/**
 * Exports a clean Markdown Architecture Decision Record (ADR) for any evaluated scenario.
 */
export function exportBindwidthMarkdownDecisionRecord(evalResultOrInput = {}) {
  const r =
    evalResultOrInput && evalResultOrInput.memoryAndKvCache
      ? evalResultOrInput
      : evaluateBindwidthScenario(evalResultOrInput);
  const m = r.memoryAndKvCache;
  const b = r.bandwidthAndRoofline;
  const c = r.concurrencyLoad;
  const d = r.diskHeadroomGuard;
  const t = r.tcoComparisonMonthlyUsd;

  return [
    `# BINDWIDTH SOVEREIGN HARDWARE & TCO DECISION RECORD (${r.scenarioId})`,
    '',
    `**Production Credit:** ${SOLE_PRODUCTION_CREDIT}  `,
    `**Hardware Profile:** \`${r.profileId}\` — ${r.hardwareLabel}  `,
    `**Model Target:** \`${r.modelPresetId}\` — ${r.modelLabel} (\`${r.license}\`)  `,
    `**Deployment Verdict:** **\`${r.deploymentVerdict}\`**  `,
    `**Scenario SHA-256:** \`${r.scenarioSha256}\` | **Result SHA-256:** \`${r.resultSha256}\``,
    '',
    '## 1. Memory, KV-Cache & MoE Decode Bandwidth Roofline',
    '| Metric | Computed Value | Engineering Verdict |',
    '| :--- | :--- | :--- |',
    `| Usable Fast Memory (RAM/VRAM after OS reserve) | **${m.usableMemoryGiB} GiB** (of ${m.vramOrUnifiedRamGiB} GiB) | \`${m.memoryFitVerdict}\` (Headroom: **${m.memoryHeadroomGiB} GiB**) |`,
    `| Total Resident Weights vs. Active MoE Slice | **${m.totalWeightsGiB} GiB** total / **${m.activeMoeSliceGiB} GiB** active | ${b.architectureType} (${b.moeBandwidthSpeedupRatio}x MoE decode bandwidth gain) |`,
    `| KV-Cache (${m.concurrentSlotsProvisioned} slots @ ${r.normalizedScenario.contextTokens} ctx) | **${m.kvCacheTotalGiB} GiB** (${m.kvBytesPerToken} B/tok) | Activation/Workspace: **${m.activationWorkspaceGiB} GiB** |`,
    `| Active MoE Decode Ceiling vs. Total Dense Ceiling | **${b.activeMoeDecodeCeilingTokPerSec} tok/s** vs. **${b.totalDenseEquivalentDecodeCeilingTokPerSec} tok/s** | Batched per-stream: **${b.perStreamBatchedDecodeTokPerSec} tok/s** |`,
    `| Prefill Roofline & Estimated TTFT | **${b.prefillCeilingTokPerSec} tok/s** | TTFT (${r.normalizedScenario.avgPromptTokens} prompt tok): **${b.estimatedTtftMs ?? 'N/A'} ms** |`,
    '',
    '## 2. Human Operators vs. 24/7 Autonomous-Agent Concurrency',
    `- **Interactive Humans:** ${c.humanOperatorsCount} operator(s) (${c.humanPeakReqPerHour} peak req/hr) + **24/7 Autonomous Agents:** ${c.autonomousAgents24x7Count} daemon(s) (${c.agentSteadyReqPerHour} steady req/hr)`,
    `- **Duty Cycle Load:** Prefill **${c.prefillDutyPct}%** + Decode **${c.decodeDutyPct}%** = **${c.totalUtilizationPct}%** total utilization (**${c.concurrencyHeadroomPct}%** spare headroom across **${c.recommendedConcurrentSlots}** KV slots)`,
    '',
    '## 3. Required Disk Headroom & Anti-200G Overlay Crash Guard',
    `- **Alert Status:** **\`${d.alertLevel}\`** (\`${d.alertCode}\`)`,
    `- **Active Disk Requirement (\`save_total_limit=${d.activeConfig.saveTotalLimit}\`):** **${d.activeConfig.requiredDiskGiB} GiB** required (Weights/Cache: ${d.activeConfig.weightsTotalGiB} GiB + Checkpoints: ${d.activeConfig.checkpointsGiB} GiB + Merge/GGUF Scratch: ${d.activeConfig.scratchAndGgufExportGiB} GiB + OS Floor: ${d.activeConfig.osAndRuntimeFloorDiskGiB} GiB) vs. **${d.activeConfig.availableDiskGiB} GiB** available (**${d.activeConfig.headroomRemainingGiB} GiB** margin)`,
    `- **\`save_total_limit=1\` vs \`save_total_limit=2\` Comparison:** \`limit=1\` -> **${d.comparisonSaveTotalLimit1.requiredDiskGiB} GiB** | \`limit=2\` -> **${d.comparisonSaveTotalLimit2.requiredDiskGiB} GiB** (Delta: **+${d.saveLimit2DeltaGiB} GiB**; 200G Overlay Crash Triggered by \`limit=2\`: **${d.saveLimit2TriggersOverlayCrash}**)`,
    `- **Guidance:** ${d.recommendation}`,
    '',
    '## 4. Owned vs. Burst Rental vs. Commercial API Monthly TCO',
    '| TCO Path | Monthly Cost (USD) | Notes |',
    '| :--- | :---: | :--- |',
    `| **Owned / Existing Sovereign Host** | **$${t.ownedSovereignMonthlyUsd.toFixed(2)}/mo** | CapEx amort: $${t.ownedBreakdown.amortizedCapexMonthlyUsd.toFixed(2)} + Power: $${t.ownedBreakdown.electricityMonthlyUsd.toFixed(2)} ($0.00/mo recurring API burn) |`,
    `| **One-Shot Burst GPU Rental (${r.normalizedScenario.burstRentalHoursPerMonth}h/mo)** | **$${t.burstGpuRentalMonthlyUsd.toFixed(2)}/mo** | 24/7 continuous rental equivalent: $${t.dedicated24x7RentalMonthlyUsd.toFixed(2)}/mo |`,
    `| **Commercial Metered API (${t.monthlyInputTokensM}M in / ${t.monthlyOutputTokensM}M out)** | **$${t.commercialMeteredApiMonthlyUsd.toFixed(2)}/mo** | Sovereign monthly savings vs. API: **$${t.monthlySavingsOwnedVsApiUsd.toFixed(2)}/mo** |`,
    '',
  ].join('\n');
}

/**
 * Serializes a scenario + verified result checksum into a reloadable JSON envelope.
 */
export function exportReloadableScenarioJson(evalResultOrInput = {}) {
  const r =
    evalResultOrInput && evalResultOrInput.normalizedScenario
      ? evalResultOrInput
      : evaluateBindwidthScenario(evalResultOrInput);
  return {
    schema: BINDWIDTH_SCHEMA_VERSION,
    credit: SOLE_PRODUCTION_CREDIT,
    scenarioSha256: r.scenarioSha256,
    expectedResultSha256: r.resultSha256,
    scenario: r.normalizedScenario,
  };
}

/**
 * Reloads a saved JSON scenario string or object and verifies 100% deterministic hash reproduction.
 */
export function reloadBindwidthScenarioJson(jsonOrObject) {
  const parsed =
    typeof jsonOrObject === 'string' ? JSON.parse(jsonOrObject) : jsonOrObject;
  if (!parsed || typeof parsed !== 'object' || !parsed.scenario) {
    throw new Error('BINDWIDTH_INVALID_SCENARIO_JSON: Expected { schema, scenario } payload');
  }
  const evaluated = evaluateBindwidthScenario(parsed.scenario);
  const hashVerified =
    !parsed.expectedResultSha256 || parsed.expectedResultSha256 === evaluated.resultSha256;
  return {
    ok: hashVerified,
    deterministicReplayVerified: hashVerified,
    scenarioSha256: evaluated.scenarioSha256,
    resultSha256: evaluated.resultSha256,
    evaluation: evaluated,
  };
}

/**
 * Evaluates all 4 pre-loaded real hardware profiles in one deterministic sweep.
 */
export function evaluateAllFourVerifiedProfiles() {
  return Object.keys(VERIFIED_HARDWARE_PROFILES).map((profileId) =>
    evaluateBindwidthScenario({ profileId })
  );
}
