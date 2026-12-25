import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { discoverLocalLlamaRuntime } from './local_inference.mjs';
import { CANONICAL_SOLNIK_IDENTITY, scrubSecretsForLog } from './sovereign_free_conduit.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — GLOBAL UNIVERSAL TECHNOLOGY LIBRARY (Module 32 v2.0.0)
 *
 * Worldwide, modular, versioned engineering technology infrastructure spanning:
 *  North America (Google/Alphabet, NVIDIA, Microsoft, Meta, Apple, OpenAI, Anthropic, xAI, SovereignLocal4680, Canada/Mila/Godot),
 *  East Asia (Alibaba Qwen/Wan, Tencent Hunyuan3D, DeepSeek, ByteDance, Baidu ERNIE,
 *             Japan NII LLM-jp/Preferred Networks/Sakana AI/Sony,
 *             South Korea LG EXAONE/NAVER HyperCLOVA X/Samsung, Taiwan TAIDE/MediaTek Breeze),
 *  Southeast & South Asia (AI Singapore SEA-LION, India AI4Bharat/Sarvam),
 *  Europe (Philips/Signify Hue, Mistral AI, Black Forest Labs, Blender Foundation),
 *  and Global Open-Source Engineering Organizations.
 *
 * Enforces:
 *  - Commercial license classification (`COMMERCIAL_PERMISSIVE`, `COMMERCIAL_WITH_THRESHOLDS`,
 *    `NON_COMMERCIAL_RESEARCH_ONLY_BLOCKED_FROM_PROD`, `PROPRIETARY_OS_OR_DEVICE_GATED`).
 *  - Free source code does NOT automatically mean free hosting, inference, hardware, or commercial redistribution.
 *  - Local-first execution, offline continuity, uninspected-executable blocking, zero unauthorized spending,
 *    and preservation of ONE canonical hosted Solnik (`MCR-0150`).
 */

export const TECH_LIBRARY_VERSION = '3.1.0';

/**
 * Strictly non-equivalent integration maturity tiers mandated by Founder Order & Guardian Study Ledger 014.
 * NEVER equate REGISTERED_TECHNOLOGY or SYNTHETIC_ADAPTER with LOCALLY_DEMONSTRATED_FUNCTIONALITY or VERIFIED_LIVE_INTEGRATION.
 */
export const INTEGRATION_MATURITY_TIERS = Object.freeze([
  'REGISTERED_TECHNOLOGY',
  'SYNTHETIC_ADAPTER',
  'LOCALLY_DEMONSTRATED_FUNCTIONALITY',
  'VERIFIED_LIVE_INTEGRATION',
]);

export const GLOBAL_PRIORITY_CAPABILITIES = Object.freeze([
  'genuine_image_to_3d',
  'photorealistic_materials_lighting',
  'cinematic_video_production',
  'interactive_mechanical_transformations',
  'character_animation_expression',
  'digital_world_architecture',
  'functional_software_engineering',
  'local_multilingual_ai',
  'scientific_math_computing',
  'mobile_desktop_spatial_computing',
  'accessibility_performance_optimization',
  'defensive_security_qa',
  'asset_preservation_interoperability',
]);

export const TECH_GOVERNANCE_POLICY = Object.freeze({
  version: TECH_LIBRARY_VERSION,
  canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
  governedBy: SHIELD_GOVERNOR_WORLD,
  preferLocalExecution: true,
  offlineContinuityGuaranteed: true,
  uninspectedExecutablesForbidden: true,
  nonCommercialBlockedInCommercialProd: true,
  restrictedWorkspaceHumanReviewRequired: true,
  proprietaryExtractionOrBypassForbidden: true,
  zeroUnauthorizedSpending: true,
  freeCodeNotEqualFreeOpsRule: 'Free source code does not automatically mean free hosting, inference, hardware, or commercial redistribution.',
});

export function inspectLocalBenchHardware() {
  const llama = discoverLocalLlamaRuntime();
  const totalRamGB = Number((os.totalmem() / (1024 ** 3)).toFixed(2));
  const freeRamGB = Number((os.freemem() / (1024 ** 3)).toFixed(2));
  const platform = process.platform;
  const arch = process.arch;
  const isAppleSilicon = platform === 'darwin' && arch === 'arm64';
  return {
    platform,
    arch,
    nodeVersion: process.version,
    cpuModel: llama.hardware.cpuModel,
    logicalCores: llama.hardware.logicalCores,
    totalRamGB,
    freeRamGB,
    isAppleSilicon,
    cudaHighVramAvailable: false,
    localLlamaCppAvailable: llama.runtimeAvailable,
    installedCoreModules: {
      threeJs: fs.existsSync(path.join(PKG_ROOT, 'node_modules', 'three', 'package.json')),
      gltfTransform: fs.existsSync(path.join(PKG_ROOT, 'node_modules', '@gltf-transform', 'core', 'package.json')),
      noblePostQuantum: fs.existsSync(path.join(PKG_ROOT, 'node_modules', '@noble', 'post-quantum', 'package.json')),
      babylonJs: fs.existsSync(path.join(PKG_ROOT, 'node_modules', 'babylonjs', 'package.json')),
      draco3dgltf: fs.existsSync(path.join(PKG_ROOT, 'node_modules', 'draco3dgltf', 'package.json')),
      onnxruntimeNode: fs.existsSync(path.join(PKG_ROOT, 'node_modules', 'onnxruntime-node', 'package.json')),
      mediapipeVision: fs.existsSync(path.join(PKG_ROOT, 'node_modules', '@mediapipe', 'tasks-vision', 'package.json')),
      nodeSqliteBuiltIn: true,
    },
  };
}

export const UNIVERSAL_TECHNOLOGY_REGISTRY = Object.freeze([
  // === MICROSOFT (USA) ===
  {
    techId: 'ms-playwright',
    organization: 'Microsoft',
    region: 'North America (USA)',
    name: 'Playwright',
    category: 'software_testing_verification',
    priorityCapabilities: ['defensive_security_qa', 'accessibility_performance_optimization'],
    versionOrStage: 'Installed (Active in EVOLUTION)',
    sourceUrl: 'https://github.com/microsoft/playwright',
    licenseSpdx: 'Apache-2.0',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Permissive commercial open source; runs locally offline in EVOLUTION.',
    hardwareRequirements: 'CPU >=2 cores, >=2 GB RAM',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/auto_examiner.mjs + src/living_gateway_examiner.mjs',
    linkedSkills: ['provadia/provadia-software-qa-examination', 'provadia/provadia-accessibility-spatial-ux'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'ms-trellis-2',
    organization: 'Microsoft',
    region: 'North America (USA)',
    name: 'TRELLIS & TRELLIS.2',
    category: '3d_generation',
    priorityCapabilities: ['genuine_image_to_3d', 'photorealistic_materials_lighting'],
    versionOrStage: 'MIT Core (Drop-in `--trellis-glb` Ready)',
    sourceUrl: 'https://github.com/microsoft/TRELLIS.2',
    licenseSpdx: 'MIT (Secondary nvdiffrast caveat)',
    commercialSafeStatus: 'COMMERCIAL_WITH_THRESHOLDS',
    redistributionNotes: 'Core repo/weights are MIT; secondary NVIDIA nvdiffrast/nvdiffrec rasterizers carry non-commercial NVIDIA Source Code License and must be audited/swapped before commercial bundling.',
    hardwareRequirements: 'NVIDIA CUDA GPU >=16-24 GB VRAM (blocked on GT 730; HF ZeroGPU 0 min)',
    platformSupport: ['linux', 'win32-cuda'],
    operationalCostModel: 'LOCAL_GPU_HARDWARE_OR_PAID_CLOUD_GPU',
    adapterModule: 'src/universal_technology_adapters.mjs (MicrosoftTechAdapter)',
    linkedSkills: ['provadia/provadia-3d-modeling-kinematics', 'provadia/provadia-living-signature'],
    requiresCuda: true, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: false,
  },
  {
    techId: 'ms-babylonjs',
    organization: 'Microsoft',
    region: 'North America (USA)',
    name: 'Babylon.js',
    category: 'photorealistic_3d_graphics',
    priorityCapabilities: ['photorealistic_materials_lighting', 'interactive_mechanical_transformations', 'asset_preservation_interoperability'],
    versionOrStage: 'v9.39.0 Installed & WebGL2 Living Signature Stage Active',
    sourceUrl: 'https://github.com/BabylonJS/Babylon.js',
    licenseSpdx: 'Apache-2.0',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Permissive commercial open source; bundled offline for real Playwright WebGL2 rendering of EVOLUTION glTF 2.0 `.glb`.',
    hardwareRequirements: 'Standard WebGL2/WebGPU browser',
    platformSupport: ['win32', 'linux', 'darwin', 'web'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/global_integration_engine.mjs + src/universal_technology_adapters.mjs',
    linkedSkills: ['provadia/provadia-global-babylon-draco-3d', 'provadia/provadia-3d-modeling-kinematics', 'provadia/provadia-alien-spatial-interfaces'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'ms-onnxruntime',
    organization: 'Microsoft',
    region: 'North America (USA)',
    name: 'ONNX Runtime & Microsoft Agent Skills',
    category: 'local_ai_inference',
    priorityCapabilities: ['local_multilingual_ai', 'accessibility_performance_optimization', 'functional_software_engineering'],
    versionOrStage: 'onnxruntime-node v1.31.1 Installed & Native CPU Inference Active',
    sourceUrl: 'https://github.com/microsoft/onnxruntime',
    licenseSpdx: 'MIT',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Permissive MIT native C++ runtime executing real `.onnx` protobuf neural models locally on CPU.',
    hardwareRequirements: 'CPU AVX2 or DirectML/CUDA GPU',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/global_integration_engine.mjs + src/universal_skills_library.mjs',
    linkedSkills: ['provadia/provadia-global-onnx-optuna-ai', 'provadia/provadia-performance-engineering', 'open-ecosystem/agentskills-spec-validator'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },

  // === NVIDIA (USA) ===
  {
    techId: 'nvidia-openusd-physx-nemotron',
    organization: 'NVIDIA',
    region: 'North America (USA)',
    name: 'NVIDIA OpenUSD (`.usda`), PhysX & Nemotron Open Models',
    category: 'spatial_3d_simulation_usd',
    priorityCapabilities: ['asset_preservation_interoperability', 'photorealistic_materials_lighting', 'interactive_mechanical_transformations', 'digital_world_architecture'],
    versionOrStage: 'OpenUSD `.usda` Exporter Active (CUDA/nvdiffrast Gated)',
    sourceUrl: 'https://github.com/NVIDIA-Omniverse',
    licenseSpdx: 'Apache-2.0 (OpenUSD) / BSD-3-Clause (PhysX) / NVIDIA-Open-Model',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'OpenUSD (Apache-2.0) and PhysX (BSD-3-Clause) are permissive commercial open source; NVIDIA nvdiffrast/Omniverse proprietary components carry separate non-commercial or EULA terms and are NOT bundled.',
    hardwareRequirements: 'CPU for `.usda` scene generation; NVIDIA RTX CUDA GPU for Omniverse/TensorRT acceleration',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST_FOR_OPENUSD_GPU_FOR_RTX',
    adapterModule: 'src/universal_technology_adapters.mjs (Global3DInteropAdapter)',
    linkedSkills: ['provadia/provadia-3d-modeling-kinematics', 'provadia/provadia-asset-preservation'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },

  // === META (USA) ===
  {
    techId: 'meta-sam-2',
    organization: 'Meta',
    region: 'North America (USA)',
    name: 'Segment Anything (SAM / SAM 2), PyTorch & ExecuTorch',
    category: '3d_vision_segmentation',
    priorityCapabilities: ['genuine_image_to_3d', 'mobile_desktop_spatial_computing', 'scientific_math_computing'],
    versionOrStage: 'Apache-2.0 / BSD-3-Clause (Local OpenCV CPU Fallback Active)',
    sourceUrl: 'https://github.com/facebookresearch/sam2',
    licenseSpdx: 'Apache-2.0 / BSD-3-Clause',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'SAM 2 (Apache-2.0) and PyTorch/ExecuTorch (BSD-3-Clause) are commercial-compatible; EVOLUTION provides verified local CPU OpenCV fallback.',
    hardwareRequirements: 'CUDA GPU >=8 GB for SAM 2 neural weights; CPU fallback active locally',
    platformSupport: ['win32', 'linux', 'darwin', 'android', 'ios'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/universal_technology_adapters.mjs (MetaVision3DAdapter)',
    linkedSkills: ['provadia/provadia-3d-modeling-kinematics', 'provadia/provadia-graphic-design'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'meta-sam-3d-objects',
    organization: 'Meta',
    region: 'North America (USA)',
    name: 'SAM 3D Objects & Llama Open-Weight Models',
    category: '3d_generation',
    priorityCapabilities: ['genuine_image_to_3d', 'local_multilingual_ai'],
    versionOrStage: 'Hardware-Gated Drop-In + Llama via Free Conduit',
    sourceUrl: 'https://github.com/facebookresearch',
    licenseSpdx: 'Meta-Community-License (Review Required)',
    commercialSafeStatus: 'COMMERCIAL_WITH_THRESHOLDS',
    redistributionNotes: 'Requires reviewing repository-specific LICENSE & USE_POLICY.md (MAU thresholds / attribution).',
    hardwareRequirements: 'NVIDIA CUDA GPU >=16-24 GB VRAM for SAM 3D Objects',
    platformSupport: ['linux', 'win32-cuda', 'cloud'],
    operationalCostModel: 'LOCAL_GPU_HARDWARE_OR_FREE_CONDUIT',
    adapterModule: 'src/universal_technology_adapters.mjs + src/sovereign_free_conduit.mjs',
    linkedSkills: ['provadia/provadia-3d-modeling-kinematics', 'provadia/provadia-software-engineering'],
    requiresCuda: true, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: false,
  },

  // === APPLE (USA) ===
  {
    techId: 'apple-swift-mlx',
    organization: 'Apple',
    region: 'North America (USA)',
    name: 'Swift & Apple MLX',
    category: 'native_apple_silicon_compute',
    priorityCapabilities: ['mobile_desktop_spatial_computing', 'local_multilingual_ai'],
    versionOrStage: 'OS-Gated (Apple Silicon macOS Required)',
    sourceUrl: 'https://github.com/ml-explore/mlx',
    licenseSpdx: 'Apache-2.0 (Swift) / MIT (MLX)',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Permissive open source, but MLX GPU acceleration requires Apple Silicon hardware.',
    hardwareRequirements: 'Apple Silicon (M1-M4) macOS/iOS — unavailable natively on Windows x64 bench',
    platformSupport: ['darwin-arm64'],
    operationalCostModel: 'LOCAL_APPLE_HARDWARE',
    adapterModule: 'src/universal_technology_adapters.mjs (AppleSpatialAdapter)',
    linkedSkills: ['provadia/provadia-performance-engineering'],
    requiresCuda: false, requiresAppleSilicon: true, requiresPhysicalDevice: false, activeInEvolution: false,
  },
  {
    techId: 'apple-realitykit-metal-arkit-vision',
    organization: 'Apple',
    region: 'North America (USA)',
    name: 'RealityKit, Metal, ARKit, Vision & Foundation Models',
    category: 'spatial_computing_ios_visionos',
    priorityCapabilities: ['mobile_desktop_spatial_computing', 'photorealistic_materials_lighting'],
    versionOrStage: 'Portable USDZ/glTF Handoff Descriptor Active',
    sourceUrl: 'https://developer.apple.com/augmented-reality/realitykit/',
    licenseSpdx: 'APPLE-PROPRIETARY-PLATFORM-SDK',
    commercialSafeStatus: 'PROPRIETARY_OS_OR_DEVICE_GATED',
    redistributionNotes: 'Proprietary Apple OS SDKs; zero Apple code copied — EVOLUTION exports portable OpenUSD/glTF handoff recipes.',
    hardwareRequirements: 'macOS / iOS / visionOS device',
    platformSupport: ['darwin', 'ios', 'visionos'],
    operationalCostModel: 'REQUIRES_APPLE_DEVICE',
    adapterModule: 'src/universal_technology_adapters.mjs (AppleSpatialAdapter)',
    linkedSkills: ['provadia/provadia-alien-spatial-interfaces', 'provadia/provadia-3d-modeling-kinematics'],
    requiresCuda: false, requiresAppleSilicon: true, requiresPhysicalDevice: false, activeInEvolution: true,
  },

  // === GOOGLE & ALPHABET, OPENAI, ANTHROPIC, XAI, sovereignlocal4680 (USA) ===
  {
    techId: 'google-antigravity-gemini-cli',
    organization: 'Google / Alphabet',
    region: 'North America (USA)',
    name: 'Google Antigravity Python SDK (Alpha) & Gemini CLI Agent Skills',
    category: 'agent_engineering_sdk',
    priorityCapabilities: ['functional_software_engineering', 'local_multilingual_ai'],
    versionOrStage: 'Integrated (Modules 29 & 31 Active)',
    sourceUrl: 'https://github.com/Google-Antigravity/antigravity-sdk-python',
    licenseSpdx: 'Apache-2.0',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Apache-2.0 open source; cloud Gemini/Vertex API usage remains locked pending Founder authorization.',
    hardwareRequirements: 'Python 3.10+ / Node.js 22+ CPU',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'FREE_SDK_CLOUD_METERED_LOCKED',
    adapterModule: 'src/antigravity_sdk_adapter.mjs + src/universal_skills_library.mjs',
    linkedSkills: ['provadia/provadia-software-engineering', 'open-ecosystem/agentskills-spec-validator'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'google-mediapipe-draco-gemma',
    organization: 'Google / Alphabet',
    region: 'North America (USA)',
    name: 'Google Research Draco 3D (`draco3dgltf`), MediaPipe Tasks Vision & DeepMind Gemma',
    category: '3d_compression_vision_edge_ai',
    priorityCapabilities: ['accessibility_performance_optimization', 'asset_preservation_interoperability', 'character_animation_expression', 'local_multilingual_ai'],
    versionOrStage: 'draco3dgltf v1.5.9 + @mediapipe/tasks-vision v1.3.0 Installed & Active',
    sourceUrl: 'https://github.com/google/draco',
    licenseSpdx: 'Apache-2.0 (Draco / MediaPipe / Gemma 4) / Gemma-Terms (Gemma 2/3)',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Google Research Draco 3D and MediaPipe Tasks Vision are Apache-2.0 commercial open source installed locally; verify exact Gemma variant license card (Apache-2.0 vs Gemma Terms of Use) before weight redistribution.',
    hardwareRequirements: 'Standard CPU / WebAssembly (Draco & MediaPipe run locally at $0.00)',
    platformSupport: ['win32', 'linux', 'darwin', 'web', 'android', 'ios'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/global_integration_engine.mjs',
    linkedSkills: ['provadia/provadia-global-babylon-draco-3d', 'provadia/provadia-global-onnx-optuna-ai'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'openai-codex-skills',
    organization: 'OpenAI',
    region: 'North America (USA)',
    name: 'OpenAI Codex CLI & Open Agent Skills Compatibility',
    category: 'agent_coding_skills',
    priorityCapabilities: ['functional_software_engineering'],
    versionOrStage: 'Integrated via SovereignLocal4680 & Skills Library v2.0',
    sourceUrl: 'https://github.com/openai/skills',
    licenseSpdx: 'Apache-2.0',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Open skills format & Codex OSS tooling are Apache-2.0; OpenAI cloud billing NOT enabled by default.',
    hardwareRequirements: 'CPU + optional local SovereignLocal4680',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_sovereignlocal4680_FREE_OR_SEPARATE_API',
    adapterModule: 'src/sovereign_local_intelligence_adapter.mjs + src/universal_skills_library.mjs',
    linkedSkills: ['open-ecosystem/agentskills-spec-validator', 'provadia/provadia-software-engineering'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'anthropic-claude-code-compat',
    organization: 'Anthropic',
    region: 'North America (USA)',
    name: 'Claude Code & Anthropic Messages API Compatibility',
    category: 'agent_coding_skills',
    priorityCapabilities: ['functional_software_engineering', 'defensive_security_qa'],
    versionOrStage: 'Sandboxed SovereignLocal4680 Gateway & Hosted Solnik Preserved',
    sourceUrl: 'https://github.com/anthropics/skills',
    licenseSpdx: 'Apache-2.0 (Core) / SOURCE-AVAILABLE (Doc Skills Blocked)',
    commercialSafeStatus: 'COMMERCIAL_WITH_THRESHOLDS',
    redistributionNotes: 'Core web/dev skills Apache-2.0; source-available doc skills blocked & replaced by PROVADIA-ORIGINAL. Live Hostinger Solnik Brain untouched.',
    hardwareRequirements: 'CPU + local SovereignLocal4680',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_sovereignlocal4680_FREE_OR_SEPARATE_API',
    adapterModule: 'src/sovereign_local_intelligence_adapter.mjs + src/solnik_lcia_fces_bridge.mjs',
    linkedSkills: ['provadia/provadia-existing-solnik-integration', 'provadia/provadia-professional-documents'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'xai-grok-build-skills',
    organization: 'xAI',
    region: 'North America (USA)',
    name: 'xAI Grok Build (`.grok/skills/` Open SKILL.md)',
    category: 'agent_skills_interop',
    priorityCapabilities: ['functional_software_engineering'],
    versionOrStage: 'Provider Export Active',
    sourceUrl: 'https://agentskills.io',
    licenseSpdx: 'Apache-2.0 (Open SKILL.md Interface)',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Strict open `SKILL.md` interop; zero proprietary extraction or cloud spend.',
    hardwareRequirements: 'CPU',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'FREE_EXPORT_SEPARATE_CLOUD',
    adapterModule: 'src/universal_skills_library.mjs',
    linkedSkills: ['open-ecosystem/agentskills-spec-validator'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'sovereignlocal4680-local-cloud',
    organization: 'SovereignLocal4680',
    region: 'North America (USA)',
    name: 'SovereignLocal4680 Local & Budget-Controlled Cloud Runtime',
    category: 'llm_runtime_adapter',
    priorityCapabilities: ['local_multilingual_ai', 'functional_software_engineering'],
    versionOrStage: 'Integrated (Module 28 — 10/10 Verified)',
    sourceUrl: 'https://sovereignlocal4680.com',
    licenseSpdx: 'MIT (Local) / SovereignLocal4680-Cloud-Terms',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Local MIT runtime ($0.00); Cloud dormant until separate Founder budget authorization.',
    hardwareRequirements: '16 GB RAM fits <=8B Q4 locally',
    platformSupport: ['win32', 'linux', 'darwin', 'cloud'],
    operationalCostModel: 'LOCAL_ZERO_COST_OR_BUDGET_CAPPED_CLOUD',
    adapterModule: 'src/sovereign_local_intelligence_adapter.mjs',
    linkedSkills: ['provadia/provadia-software-engineering', 'provadia/provadia-performance-engineering'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },

  // === CHINA — ALIBABA, TENCENT, DEEPSEEK, BYTEDANCE, BAIDU ===
  {
    techId: 'alibaba-qwen-wan-skills',
    organization: 'Alibaba',
    region: 'East Asia (China)',
    name: 'Alibaba Qwen (2.5 / 3), Wan (2.1 / 2.2) & Wan Skills',
    category: 'cinematic_video_and_local_llm',
    priorityCapabilities: ['local_multilingual_ai', 'cinematic_video_production', 'character_animation_expression'],
    versionOrStage: 'Qwen2.5 Active Locally (`llama.cpp`) + Wan Adapter Active',
    sourceUrl: 'https://github.com/Wan-Video/Wan2.1',
    licenseSpdx: 'Apache-2.0',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Permissive Apache-2.0 commercial open source with ZERO MAU caps or geographic limits; Wan local video generation requires CUDA GPU (EVOLUTION falls back to 30 FPS local WebP/VP9 studio offline).',
    hardwareRequirements: 'Qwen 0.5B/1.5B runs locally on i7-6700 CPU (`17-44 tok/s`); Wan2.1 video requires CUDA >=16-24 GB VRAM',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST_CPU_OR_GPU',
    adapterModule: 'src/local_inference.mjs + src/universal_technology_adapters.mjs (AlibabaWanCinemaAdapter)',
    linkedSkills: ['provadia/provadia-cinematic-production', 'provadia/provadia-character-animation'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'tencent-hunyuan3d',
    organization: 'Tencent',
    region: 'East Asia (China)',
    name: 'Tencent Hunyuan3D (2.0 / 2.5)',
    category: '3d_generation',
    priorityCapabilities: ['genuine_image_to_3d', 'photorealistic_materials_lighting'],
    versionOrStage: 'Drop-In glTF 2.0 Interop Ready (CUDA + Territory Review)',
    sourceUrl: 'https://github.com/Tencent/Hunyuan3D-2',
    licenseSpdx: 'Tencent-Hunyuan-Community-License',
    commercialSafeStatus: 'COMMERCIAL_WITH_THRESHOLDS',
    redistributionNotes: 'Free commercial use permitted ONLY under 1M MAU with attribution; check EU/UK/South Korea territory restrictions in specific model card before commercial production.',
    hardwareRequirements: 'NVIDIA CUDA GPU >=16 GB VRAM (blocked on GT 730)',
    platformSupport: ['linux', 'win32-cuda'],
    operationalCostModel: 'LOCAL_GPU_HARDWARE_OR_CLOUD_GPU',
    adapterModule: 'src/universal_technology_adapters.mjs (Global3DInteropAdapter)',
    linkedSkills: ['provadia/provadia-3d-modeling-kinematics', 'provadia/provadia-living-signature'],
    requiresCuda: true, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: false,
  },
  {
    techId: 'deepseek-r1-frameworks',
    organization: 'DeepSeek',
    region: 'East Asia (China)',
    name: 'DeepSeek-R1 & Compatible Agent Harnesses',
    category: 'scientific_reasoning_llm',
    priorityCapabilities: ['scientific_math_computing', 'local_multilingual_ai', 'functional_software_engineering'],
    versionOrStage: 'Active via SovereignLocal4683 Free-Only Conduit & SovereignLocal4680 Adapter',
    sourceUrl: 'https://github.com/deepseek-ai/DeepSeek-R1',
    licenseSpdx: 'MIT',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Permissive MIT weights/code; routed via $0.00 SovereignLocal4683 `:free` or local distilled weights.',
    hardwareRequirements: 'Distilled 7B-8B local CPU/GPU; 671B via `:free` conduit',
    platformSupport: ['win32', 'linux', 'darwin', 'cloud'],
    operationalCostModel: 'FREE_LOCAL_OR_sovereignlocal4683_FREE_ONLY',
    adapterModule: 'src/sovereign_free_conduit.mjs + src/sovereign_local_intelligence_adapter.mjs',
    linkedSkills: ['provadia/provadia-scientific-computing', 'provadia/provadia-software-engineering'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'bytedance-depth-seed3d',
    organization: 'ByteDance',
    region: 'East Asia (China)',
    name: 'ByteDance Depth-Anything (Apache-2.0) & Seed3D / UI-TARS',
    category: '3d_vision_and_agents',
    priorityCapabilities: ['genuine_image_to_3d', 'character_animation_expression'],
    versionOrStage: 'Apache-2.0 Depth/Agent Compatible (Seed3D CUDA-Gated)',
    sourceUrl: 'https://github.com/DepthAnything/Depth-Anything-V2',
    licenseSpdx: 'Apache-2.0 (Depth-Anything-V2-Small/UI-TARS) / CC-BY-NC (Large variants)',
    commercialSafeStatus: 'COMMERCIAL_WITH_THRESHOLDS',
    redistributionNotes: 'Verify exact variant license: Depth-Anything-V2-Small is Apache-2.0 (commercial OK), while larger checkpoints carry CC-BY-NC non-commercial terms.',
    hardwareRequirements: 'CPU/ONNX for Small depth model; CUDA GPU for Seed3D',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST_WITH_HARDWARE',
    adapterModule: 'src/universal_technology_adapters.mjs (Global3DInteropAdapter)',
    linkedSkills: ['provadia/provadia-3d-modeling-kinematics', 'provadia/provadia-character-animation'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: false,
  },
  {
    techId: 'baidu-ernie45-paddle',
    organization: 'Baidu',
    region: 'East Asia (China)',
    name: 'Baidu ERNIE 4.5 (Open Weights) & PaddlePaddle',
    category: 'multilingual_ai_framework',
    priorityCapabilities: ['local_multilingual_ai', 'functional_software_engineering'],
    versionOrStage: 'Apache-2.0 Commercial-Safe Multilingual Target',
    sourceUrl: 'https://github.com/PaddlePaddle/ERNIE',
    licenseSpdx: 'Apache-2.0',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Permissive Apache-2.0 open weights and framework with zero MAU or revenue caps.',
    hardwareRequirements: 'Compact variants on GPU/CPU; MoE variants require multi-GPU/cloud',
    platformSupport: ['linux', 'win32', 'cloud'],
    operationalCostModel: 'FREE_LOCAL_OR_HOSTED_INFERENCE',
    adapterModule: 'src/universal_technology_adapters.mjs (GlobalMultilingualAdapter)',
    linkedSkills: ['provadia/provadia-data-research-analysis', 'provadia/provadia-software-engineering'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },

  // === JAPAN — NII LLM-jp, PREFERRED NETWORKS, SAKANA AI, SONY ===
  {
    techId: 'japan-nii-llmjp',
    organization: 'NII LLM-jp (Japan)',
    region: 'East Asia (Japan)',
    name: 'NII LLM-jp (LLM-jp-3 / 4 Sovereign Japanese-English Models)',
    category: 'multilingual_sovereign_ai',
    priorityCapabilities: ['local_multilingual_ai', 'scientific_math_computing'],
    versionOrStage: 'Apache-2.0 Commercial-Safe Multilingual Route',
    sourceUrl: 'https://github.com/llm-jp',
    licenseSpdx: 'Apache-2.0',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Fully open Apache-2.0 sovereign Japanese-English models permitting commercial use with standard attribution.',
    hardwareRequirements: '1.8B-13B Q4 fits locally on CPU/SovereignLocal4680',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/universal_technology_adapters.mjs (GlobalMultilingualAdapter)',
    linkedSkills: ['provadia/provadia-universal-technology-governance'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'japan-pfn-sakana-sony',
    organization: 'Preferred Networks / Sakana AI / Sony (Japan)',
    region: 'East Asia (Japan)',
    name: 'PFN Optuna v5.1.0 (MIT), Sakana AI Evolutionary Merge (Apache-2.0) & Sony Open Audio/ML Tools',
    category: 'optimization_evolutionary_audio',
    priorityCapabilities: ['scientific_math_computing', 'cinematic_video_production', 'accessibility_performance_optimization'],
    versionOrStage: 'Optuna v5.1.0 Installed & Live TPE Mechanical Optimization Active',
    sourceUrl: 'https://github.com/optuna/optuna',
    licenseSpdx: 'MIT (Optuna) / Apache-2.0 (Sakana AI / Sony nnabla)',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Optuna v5.1.0 (MIT), Sakana AI open toolkits (Apache-2.0), and Sony Apache-2.0 ML libraries are commercial-safe; PFN PLaMo weights carry separate PLaMo Community terms.',
    hardwareRequirements: 'Standard Python CPU (GPU optional)',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/optuna_mechanical_optimizer.py + src/global_integration_engine.mjs',
    linkedSkills: ['provadia/provadia-global-onnx-optuna-ai', 'provadia/provadia-scientific-computing', 'provadia/provadia-performance-engineering'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },

  // === SOUTH KOREA — LG EXAONE, NAVER HYPERCLOVA X, SAMSUNG ===
  {
    techId: 'korea-lg-exaone',
    organization: 'LG AI Research (South Korea)',
    region: 'East Asia (South Korea)',
    name: 'LG EXAONE (Research-Only Open Weights)',
    category: 'multilingual_research_only',
    priorityCapabilities: ['local_multilingual_ai', 'scientific_math_computing'],
    versionOrStage: 'QUARANTINED FROM COMMERCIAL PRODUCTION (NC License)',
    sourceUrl: 'https://github.com/LG-AI-EXAONE',
    licenseSpdx: 'EXAONE-Non-Commercial-Research-License',
    commercialSafeStatus: 'NON_COMMERCIAL_RESEARCH_ONLY_BLOCKED_FROM_PROD',
    redistributionNotes: 'EXAONE public weights are NON-COMMERCIAL ONLY; blocked automatically from EVOLUTION commercial production unless a separate commercial agreement with LG AI Research is obtained.',
    hardwareRequirements: '2.4B-32B local/GPU (research evaluation only)',
    platformSupport: ['linux', 'win32'],
    operationalCostModel: 'NON_COMMERCIAL_RESEARCH_ONLY',
    adapterModule: 'src/universal_technology_adapters.mjs (GlobalMultilingualAdapter)',
    linkedSkills: ['provadia/provadia-universal-technology-governance', 'provadia/provadia-defensive-security-review'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: false,
  },
  {
    techId: 'korea-naver-hyperclova-x',
    organization: 'NAVER (South Korea)',
    region: 'East Asia (South Korea)',
    name: 'NAVER HyperCLOVA X SEED',
    category: 'multilingual_sovereign_ai',
    priorityCapabilities: ['local_multilingual_ai'],
    versionOrStage: 'Commercial-Allowed with Attribution & <10M MAU Cap',
    sourceUrl: 'https://huggingface.co/naver-hyperclovax',
    licenseSpdx: 'HyperCLOVA-X-SEED-License',
    commercialSafeStatus: 'COMMERCIAL_WITH_THRESHOLDS',
    redistributionNotes: 'Commercial use permitted under <10M MAU with required "Powered by HyperCLOVA X" attribution and non-competing stipulations.',
    hardwareRequirements: '0.5B-3B SEED fits locally on CPU/SovereignLocal4680',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/universal_technology_adapters.mjs (GlobalMultilingualAdapter)',
    linkedSkills: ['provadia/provadia-universal-technology-governance'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'samsung-smartthings-tizen',
    organization: 'Samsung',
    region: 'East Asia (South Korea)',
    name: 'Samsung SmartThings & Tizen Development Tools',
    category: 'smart_device_spatial_iot',
    priorityCapabilities: ['mobile_desktop_spatial_computing', 'digital_world_architecture'],
    versionOrStage: 'Sandboxed Command Schema & Tizen Companion Active',
    sourceUrl: 'https://developer.smartthings.com/',
    licenseSpdx: 'Apache-2.0 (SDKs) / Samsung-Developer-Terms',
    commercialSafeStatus: 'PROPRIETARY_OS_OR_DEVICE_GATED',
    redistributionNotes: 'SmartThings SDKs Apache-2.0; Tizen mixes OSS/GPL OS components; requires physical devices & OAuth consent for live control.',
    hardwareRequirements: 'Physical SmartThings/Tizen device for live execution',
    platformSupport: ['win32', 'linux', 'darwin', 'tizen'],
    operationalCostModel: 'FREE_DEV_SCHEMA_USER_HARDWARE',
    adapterModule: 'src/universal_technology_adapters.mjs (SamsungDeviceAdapter)',
    linkedSkills: ['provadia/provadia-living-signature', 'provadia/provadia-defensive-security-review'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: true, activeInEvolution: true,
  },

  // === AI SINGAPORE (SOUTHEAST ASIA) ===
  {
    techId: 'singapore-sea-lion',
    organization: 'AI Singapore',
    region: 'Southeast Asia (Singapore)',
    name: 'AI Singapore SEA-LION (Southeast Asian Multilingual Models)',
    category: 'multilingual_sovereign_ai',
    priorityCapabilities: ['local_multilingual_ai'],
    versionOrStage: 'Commercial-Safe Multilingual Route (Verify Upstream Base Card)',
    sourceUrl: 'https://sea-lion.ai',
    licenseSpdx: 'MIT / Upstream Base (Llama-Community or Gemma-Terms)',
    commercialSafeStatus: 'COMMERCIAL_WITH_THRESHOLDS',
    redistributionNotes: 'MIT wrappers inheriting upstream base model license (check specific Hugging Face model card per variant).',
    hardwareRequirements: '8B Q4 fits locally on 16 GB RAM CPU/SovereignLocal4680',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/universal_technology_adapters.mjs (GlobalMultilingualAdapter)',
    linkedSkills: ['provadia/provadia-universal-technology-governance'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },

  // === EUROPE, INDIA, TAIWAN, CANADA & GLOBAL OSS ===
  {
    techId: 'philips-signify-hue-v2',
    organization: 'Philips / Signify Hue',
    region: 'Europe (Netherlands)',
    name: 'Signify Philips Hue API v2 (CLIP v2 Local LAN) & Embedded Libs',
    category: 'ambient_physical_lighting',
    priorityCapabilities: ['photorealistic_materials_lighting', 'mobile_desktop_spatial_computing'],
    versionOrStage: 'Local LAN CLIP v2 Adapter Verified (Synthetic Bridge)',
    sourceUrl: 'https://developers.meethue.com/develop/hue-api-v2/',
    licenseSpdx: 'SIGNIFY-HUE-DEVELOPER-TERMS',
    commercialSafeStatus: 'PROPRIETARY_OS_OR_DEVICE_GATED',
    redistributionNotes: 'Public local LAN HTTPS REST/SSE API (`CLIP v2`); requires physical user-owned Hue Bridge ($0 cloud cost on LAN).',
    hardwareRequirements: 'Local LAN + physical Hue Bridge',
    platformSupport: ['win32', 'linux', 'darwin', 'lan'],
    operationalCostModel: 'LOCAL_LAN_ZERO_CLOUD_COST',
    adapterModule: 'src/universal_technology_adapters.mjs (PhilipsHueAmbientAdapter)',
    linkedSkills: ['provadia/provadia-living-signature', 'provadia/provadia-alien-spatial-interfaces'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: true, activeInEvolution: true,
  },
  {
    techId: 'europe-mistral-bfl-blender',
    organization: 'European Open-Source AI & 3D (Mistral AI / Black Forest Labs / Blender Foundation)',
    region: 'Europe (France / Germany / Netherlands)',
    name: 'Mistral AI (Apache-2.0), FLUX.1-schnell (Apache-2.0) & Blender (GPL-3.0 Decoupled Interop)',
    category: 'european_ai_and_3d_interop',
    priorityCapabilities: ['local_multilingual_ai', 'photorealistic_materials_lighting', 'character_animation_expression', 'asset_preservation_interoperability'],
    versionOrStage: 'Mistral Active (`free-ai`) + Blender Decoupled glTF Helper Active',
    sourceUrl: 'https://github.com/mistralai',
    licenseSpdx: 'Apache-2.0 (Mistral/FLUX.1-schnell) / GPL-3.0 (Blender decoupled ONLY)',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Mistral Small & FLUX.1-schnell are Apache-2.0 (FLUX.1-dev is non-commercial & blocked!); Blender GPL-3.0 is strictly decoupled via glTF 2.0 files & `blender_import_helper.py` (never bundled).',
    hardwareRequirements: 'Mistral via `:free` conduit or local SovereignLocal4680; Blender GUI optional external tool',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST_OR_FREE_CONDUIT',
    adapterModule: 'src/sovereign_free_conduit.mjs + src/universal_technology_adapters.mjs',
    linkedSkills: ['provadia/provadia-character-animation', 'provadia/provadia-graphic-design'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
  {
    techId: 'india-taiwan-canada-global-oss',
    organization: 'International Open-Source (India AI4Bharat/Sarvam, Taiwan TAIDE/MediaTek Breeze, Canada Godot/Mila)',
    region: 'India / Taiwan / Canada / Global',
    name: 'AI4Bharat Indic (MIT), TAIDE Traditional Chinese (Apache-2.0/Llama), Godot Engine (MIT) & Three.js/SymPy/PQC/llama.cpp',
    category: 'international_oss_multilingual_3d',
    priorityCapabilities: [
      'local_multilingual_ai', 'digital_world_architecture', 'interactive_mechanical_transformations',
      'scientific_math_computing', 'defensive_security_qa', 'asset_preservation_interoperability',
    ],
    versionOrStage: 'Godot glTF Interop + Multilingual Route + Core EVOLUTION Stack Active',
    sourceUrl: 'https://github.com/godotengine/godot',
    licenseSpdx: 'MIT / Apache-2.0 / BSD-3-Clause (Cohere CC-BY-NC Blocked)',
    commercialSafeStatus: 'COMMERCIAL_PERMISSIVE',
    redistributionNotes: 'Godot (MIT), AI4Bharat (MIT), TAIDE/Breeze (Apache-2.0/Llama), Three.js/glTF-Transform/llama.cpp/SymPy/PQC are commercial-safe; Cohere CC-BY-NC weights are explicitly excluded from commercial production.',
    hardwareRequirements: 'Standard Windows/Linux/macOS CPU (verified on i7-6700, 16 GB RAM)',
    platformSupport: ['win32', 'linux', 'darwin'],
    operationalCostModel: 'LOCAL_ZERO_COST ($0.00)',
    adapterModule: 'src/universal_technology_adapters.mjs + bin/evolution.mjs (Depts 1-32)',
    linkedSkills: ['provadia/provadia-3d-modeling-kinematics', 'provadia/provadia-scientific-computing', 'provadia/provadia-defensive-security-review'],
    requiresCuda: false, requiresAppleSilicon: false, requiresPhysicalDevice: false, activeInEvolution: true,
  },
]);

const EXECUTABLE_EXTS = new Set(['.exe', '.dll', '.msi', '.bat', '.cmd', '.ps1', '.sh', '.so', '.dylib', '.bin', '.whl']);

export class UniversalTechnologyLibrary {
  constructor({
    dbPath = path.join(PKG_ROOT, 'out', 'universal_tech_library', 'universal_technology_library.sqlite'),
  } = {}) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.benchHardware = inspectLocalBenchHardware();
    this.#initSchema();
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS technology_registry (
        tech_id TEXT PRIMARY KEY,
        organization TEXT NOT NULL,
        region TEXT NOT NULL DEFAULT 'Global',
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        priority_capabilities_json TEXT NOT NULL DEFAULT '[]',
        version_or_stage TEXT NOT NULL,
        source_url TEXT NOT NULL,
        license_spdx TEXT NOT NULL,
        commercial_safe_status TEXT NOT NULL DEFAULT 'COMMERCIAL_PERMISSIVE',
        redistribution_notes TEXT NOT NULL,
        hardware_requirements TEXT NOT NULL,
        platform_support_json TEXT NOT NULL,
        operational_cost_model TEXT NOT NULL,
        local_host_status TEXT NOT NULL,
        adapter_module TEXT NOT NULL,
        linked_skills_json TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS tech_audit_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ts_iso TEXT NOT NULL,
        tech_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        decision TEXT NOT NULL,
        detail_json TEXT NOT NULL
      );
    `);
    const cols = new Set(this.db.prepare('PRAGMA table_info(technology_registry)').all().map((c) => c.name));
    for (const [col, def] of [
      ['region', `TEXT NOT NULL DEFAULT 'Global'`],
      ['priority_capabilities_json', `TEXT NOT NULL DEFAULT '[]'`],
      ['commercial_safe_status', `TEXT NOT NULL DEFAULT 'COMMERCIAL_PERMISSIVE'`],
      ['integration_maturity_tier', `TEXT NOT NULL DEFAULT 'REGISTERED_TECHNOLOGY'`],
      ['known_limitations', `TEXT NOT NULL DEFAULT ''`],
      ['replacement_alternatives', `TEXT NOT NULL DEFAULT ''`],
    ]) {
      if (!cols.has(col)) this.db.exec(`ALTER TABLE technology_registry ADD COLUMN ${col} ${def};`);
    }
  }

  #logAudit(techId, eventType, decision, detail = {}) {
    this.db.prepare('INSERT INTO tech_audit_events (ts_iso, tech_id, event_type, decision, detail_json) VALUES (?, ?, ?, ?, ?)')
      .run(new Date().toISOString(), String(techId), String(eventType), String(decision), scrubSecretsForLog(JSON.stringify(detail)));
  }

  #computeMaturityAndCaveats(entry) {
    // Strictly distinguish 4 non-equivalent maturity tiers — NEVER inflate claims!
    const locallyDemonstratedIds = new Set([
      'ms-playwright',
      'ms-babylonjs',
      'ms-onnxruntime',
      'nvidia-openusd-physx-nemotron',
      'google-mediapipe-draco-gemma',
      'alibaba-qwen-wan-skills',
      'japan-pfn-sakana-sony',
      'india-taiwan-canada-global-oss',
    ]);
    const syntheticAdapterIds = new Set([
      'meta-sam-2',
      'apple-realitykit-metal-arkit-vision',
      'google-antigravity-gemini-cli',
      'openai-codex-skills',
      'anthropic-claude-code-compat',
      'xai-grok-build-skills',
      'sovereignlocal4680-local-cloud',
      'deepseek-r1-frameworks',
      'baidu-ernie45-paddle',
      'japan-nii-llmjp',
      'korea-naver-hyperclova-x',
      'samsung-smartthings-tizen',
      'singapore-sea-lion',
      'philips-signify-hue-v2',
      'europe-mistral-bfl-blender',
    ]);

    let integrationMaturityTier = 'REGISTERED_TECHNOLOGY';
    if (locallyDemonstratedIds.has(entry.techId)) integrationMaturityTier = 'LOCALLY_DEMONSTRATED_FUNCTIONALITY';
    else if (syntheticAdapterIds.has(entry.techId)) integrationMaturityTier = 'SYNTHETIC_ADAPTER';

    // Honest limitations grounded in bench hardware & Guardian Study Ledger 014 (§C)
    const specificLimitations = {
      'google-mediapipe-draco-gemma': 'Draco 3D compression (-84.65%) is locally demonstrated; MediaPipe WASM + OpenCV contour overlay is NOT full neural hand/face tracking until optional .task models are supplied.',
      'ms-onnxruntime': 'Native C++ CPU inference on a 784 B ONNX MLP is locally demonstrated; scoring 2 images is a technical pipeline proof, NOT artistic quality certification.',
      'japan-pfn-sakana-sony': 'Optuna v5.1.0 40-trial SQLite TPE study is locally demonstrated; analytical model values are design optimization inputs, NOT certified physical FEA.',
      'meta-sam-2': 'Local OpenCV foreground mask/cutout fulfills the SAM 2 interface contract on CPU, NOT neural SAM 2 weight inference (requires >=8 GB CUDA GPU).',
      'ms-trellis-2': 'Requires >=16-24 GB CUDA GPU (GT 730 & HF ZeroGPU 0 min cannot run locally); secondary NVIDIA nvdiffrast carries non-commercial license.',
      'korea-lg-exaone': 'EXAONE Non-Commercial Research License automatically blocked from commercial production.',
    };
    const knownLimitations = specificLimitations[entry.techId] || `${entry.hardwareRequirements}; ${entry.redistributionNotes}`;
    const replacementAlternatives = entry.requiresCuda
      ? 'EVOLUTION native 5-stage photometric relief pipeline + Three.js/Babylon.js + Google Draco 3D (CPU offline).'
      : (entry.requiresAppleSilicon
        ? 'Portable OpenUSD (.usda) & glTF 2.0 (.glb) cross-platform handoff + Windows/Web WebGL2.'
        : 'EVOLUTION deterministic offline core + MIT llama.cpp Apache-2.0 Qwen2.5 + SovereignLocal4683 free-only conduit.');
    return { integrationMaturityTier, knownLimitations, replacementAlternatives };
  }

  #computeLocalHostStatus(entry) {
    if (entry.commercialSafeStatus === 'NON_COMMERCIAL_RESEARCH_ONLY_BLOCKED_FROM_PROD') {
      return 'BLOCKED_NON_COMMERCIAL_LICENSE';
    }
    if (entry.requiresAppleSilicon && !this.benchHardware.isAppleSilicon) {
      return entry.activeInEvolution ? 'CROSS_PLATFORM_HANDOFF_ONLY_MACOS_REQUIRED' : 'HARDWARE_OR_OS_INCOMPATIBLE_ON_BENCH';
    }
    if (entry.requiresCuda && !this.benchHardware.cudaHighVramAvailable) {
      return 'CUDA_HIGH_VRAM_REQUIRED_BLOCKED_ON_BENCH';
    }
    if (entry.requiresPhysicalDevice) {
      return 'ADAPTER_VERIFIED_SYNTHETIC_REQUIRES_PHYSICAL_DEVICE';
    }
    return entry.activeInEvolution ? 'ACTIVE_LOCAL_VERIFIED' : 'ADAPTER_READY_OFFLINE';
  }

  syncRegistry() {
    const nowIso = new Date().toISOString();
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO technology_registry
        (tech_id, organization, region, name, category, priority_capabilities_json, version_or_stage, source_url, license_spdx, commercial_safe_status, redistribution_notes, hardware_requirements, platform_support_json, operational_cost_model, local_host_status, integration_maturity_tier, known_limitations, replacement_alternatives, adapter_module, linked_skills_json, updated_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const t of UNIVERSAL_TECHNOLOGY_REGISTRY) {
      const hostStatus = this.#computeLocalHostStatus(t);
      const { integrationMaturityTier, knownLimitations, replacementAlternatives } = this.#computeMaturityAndCaveats(t);
      stmt.run(
        t.techId, t.organization, t.region || 'Global', t.name, t.category,
        JSON.stringify(t.priorityCapabilities || []), t.versionOrStage, t.sourceUrl, t.licenseSpdx,
        t.commercialSafeStatus || 'COMMERCIAL_PERMISSIVE', t.redistributionNotes, t.hardwareRequirements,
        JSON.stringify(t.platformSupport), t.operationalCostModel, hostStatus,
        integrationMaturityTier, knownLimitations, replacementAlternatives,
        t.adapterModule, JSON.stringify(t.linkedSkills), nowIso
      );
    }
    this.#logAudit('REGISTRY', 'GLOBAL_UNIVERSAL_TECH_SYNCED', 'ALLOWED', { count: UNIVERSAL_TECHNOLOGY_REGISTRY.length });
    return { syncedCount: UNIVERSAL_TECHNOLOGY_REGISTRY.length };
  }

  inspectExternalPackageImport({ packagePath, inspectedByHuman = false, verifiedSha256 = null } = {}) {
    const ext = path.extname(String(packagePath || '')).toLowerCase();
    if (EXECUTABLE_EXTS.has(ext) && (!inspectedByHuman || !verifiedSha256)) {
      this.#logAudit(path.basename(String(packagePath || 'unknown')), 'UNINSPECTED_EXECUTABLE_BLOCKED', 'DENIED', { ext });
      return {
        ok: false,
        code: 'UNKNOWN_EXECUTABLE_BLOCKED_UNINSPECTED',
        reason: `Refused uninspected executable package "${path.basename(String(packagePath))}" (${ext}).`,
      };
    }
    return { ok: true, code: 'PACKAGE_PRECHECK_ALLOWED', sandboxMode: 'RESTRICTED_WORKSPACE_HUMAN_REVIEW_REQUIRED' };
  }

  /**
   * Commercial production license gate: refuses selecting any NON_COMMERCIAL_RESEARCH_ONLY model/tech
   * for commercial PROVADIA manufacturing!
   */
  checkCommercialEligibility(techId) {
    const row = this.db.prepare('SELECT tech_id, name, license_spdx, commercial_safe_status FROM technology_registry WHERE tech_id = ?').get(techId);
    if (!row) return { ok: false, code: 'TECH_NOT_FOUND' };
    if (row.commercial_safe_status === 'NON_COMMERCIAL_RESEARCH_ONLY_BLOCKED_FROM_PROD') {
      this.#logAudit(techId, 'NON_COMMERCIAL_BLOCKED_IN_PROD', 'DENIED', { license: row.license_spdx });
      return { ok: false, code: 'NON_COMMERCIAL_MODEL_BLOCKED_IN_PRODUCTION', license: row.license_spdx };
    }
    return { ok: true, techId: row.tech_id, license: row.license_spdx, commercialSafeStatus: row.commercial_safe_status };
  }

  listTechnologies({ organization = null, region = null, category = null } = {}) {
    let rows = this.db.prepare('SELECT * FROM technology_registry ORDER BY region ASC, organization ASC, tech_id ASC').all().map((r) => ({
      techId: r.tech_id,
      organization: r.organization,
      region: r.region,
      name: r.name,
      category: r.category,
      priorityCapabilities: JSON.parse(r.priority_capabilities_json || '[]'),
      versionOrStage: r.version_or_stage,
      sourceUrl: r.source_url,
      licenseSpdx: r.license_spdx,
      commercialSafeStatus: r.commercial_safe_status,
      redistributionNotes: r.redistribution_notes,
      hardwareRequirements: r.hardware_requirements,
      platformSupport: JSON.parse(r.platform_support_json || '[]'),
      operationalCostModel: r.operational_cost_model,
      localHostStatus: r.local_host_status,
      integrationMaturityTier: r.integration_maturity_tier || 'REGISTERED_TECHNOLOGY',
      knownLimitations: r.known_limitations || '',
      replacementAlternatives: r.replacement_alternatives || '',
      adapterModule: r.adapter_module,
      linkedSkills: JSON.parse(r.linked_skills_json || '[]'),
    }));
    if (organization) rows = rows.filter((t) => t.organization.toLowerCase().includes(String(organization).toLowerCase()));
    if (region) rows = rows.filter((t) => t.region.toLowerCase().includes(String(region).toLowerCase()));
    if (category) rows = rows.filter((t) => t.category === category);
    return rows;
  }

  exportCatalog(outPath = path.join(PKG_ROOT, 'out', 'universal_tech_library', 'universal_technology_catalog.json')) {
    const technologies = this.listTechnologies();
    const orgs = [...new Set(technologies.map((t) => t.organization))].sort();
    const regions = [...new Set(technologies.map((t) => t.region))].sort();
    const capsCovered = [...new Set(technologies.flatMap((t) => t.priorityCapabilities))].sort();
    const byStatus = {};
    const byCommercialSafety = {};
    const byMaturityTier = {};
    for (const t of technologies) {
      byStatus[t.localHostStatus] = (byStatus[t.localHostStatus] || 0) + 1;
      byCommercialSafety[t.commercialSafeStatus] = (byCommercialSafety[t.commercialSafeStatus] || 0) + 1;
      byMaturityTier[t.integrationMaturityTier] = (byMaturityTier[t.integrationMaturityTier] || 0) + 1;
    }

    const catalog = {
      schemaVersion: '3.1.0',
      libraryVersion: TECH_LIBRARY_VERSION,
      generatedAtIso: new Date().toISOString(),
      policy: TECH_GOVERNANCE_POLICY,
      benchHardware: this.benchHardware,
      summary: {
        totalTechnologiesRegistered: technologies.length,
        organizationsCoveredCount: orgs.length,
        organizationsCovered: orgs,
        regionsCoveredCount: regions.length,
        regionsCovered: regions,
        priorityCapabilitiesCoveredCount: capsCovered.length,
        all13PriorityCapabilitiesCovered: GLOBAL_PRIORITY_CAPABILITIES.every((c) => capsCovered.includes(c)),
        byLocalHostStatus: byStatus,
        byCommercialSafety,
        byIntegrationMaturityTier: byMaturityTier,
      },
      technologies,
    };
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outPath), JSON.stringify(catalog, null, 2));
    return { catalog, outPath: path.resolve(outPath) };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
