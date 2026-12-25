import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  UniversalTechnologyLibrary,
  TECH_GOVERNANCE_POLICY,
  TECH_LIBRARY_VERSION,
  GLOBAL_PRIORITY_CAPABILITIES,
} from './universal_technology_library.mjs';
import {
  runMicrosoftTechAdapter,
  runMetaVision3DAdapter,
  runAppleSpatialAdapter,
  runPhilipsHueAmbientAdapter,
  runSamsungDeviceAdapter,
  runGlobal3DInteropAdapter,
  runAlibabaWanCinemaAdapter,
  runGlobalMultilingualAdapter,
} from './universal_technology_adapters.mjs';
import { UniversalSkillsLibrary } from './universal_skills_library.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

export async function runUniversalTechnologyVerification({
  outDir = path.join(PKG_ROOT, 'out', 'universal_tech_library'),
} = {}) {
  const t0 = Date.now();
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const dbPath = path.join(absOut, 'universal_technology_library.sqlite');
  for (const suf of ['', '-wal', '-shm']) {
    if (fs.existsSync(`${dbPath}${suf}`)) fs.unlinkSync(`${dbPath}${suf}`);
  }

  const techLib = new UniversalTechnologyLibrary({ dbPath });
  const skillsLib = new UniversalSkillsLibrary();
  const tests = [];

  try {
    // T01: Sync Complete Global Technology Registry covering ALL 23 Worldwide Organization Groups & 13 Capabilities
    const sync = techLib.syncRegistry();
    const allTech = techLib.listTechnologies();
    const orgs = new Set(allTech.map((t) => t.organization));
    const regions = new Set(allTech.map((t) => t.region));
    const capsCovered = new Set(allTech.flatMap((t) => t.priorityCapabilities));
    const requiredGlobalOrgs = [
      'Microsoft',
      'NVIDIA',
      'Meta',
      'Apple',
      'Google / Alphabet',
      'OpenAI',
      'Anthropic',
      'xAI',
      'SovereignLocal4680',
      'Alibaba',
      'Tencent',
      'DeepSeek',
      'ByteDance',
      'Baidu',
      'NII LLM-jp (Japan)',
      'Preferred Networks / Sakana AI / Sony (Japan)',
      'LG AI Research (South Korea)',
      'NAVER (South Korea)',
      'Samsung',
      'AI Singapore',
      'Philips / Signify Hue',
      'European Open-Source AI & 3D (Mistral AI / Black Forest Labs / Blender Foundation)',
      'International Open-Source (India AI4Bharat/Sarvam, Taiwan TAIDE/MediaTek Breeze, Canada Godot/Mila)',
    ];
    const allGlobalOrgsPresent = requiredGlobalOrgs.every((o) => orgs.has(o));
    const all13CapabilitiesCovered = GLOBAL_PRIORITY_CAPABILITIES.every((c) => capsCovered.has(c));
    tests.push({
      id: 'T01_ALL_GLOBAL_ORGANIZATIONS_REGIONS_AND_13_CAPABILITIES_REGISTERED',
      passed:
        sync.syncedCount >= 24 &&
        allGlobalOrgsPresent &&
        regions.size >= 8 &&
        all13CapabilitiesCovered &&
        allTech.every((t) => t.licenseSpdx && t.commercialSafeStatus && t.hardwareRequirements && t.operationalCostModel && t.redistributionNotes),
      metrics: {
        registeredCount: sync.syncedCount,
        organizationsCount: orgs.size,
        regionsCount: regions.size,
        allGlobalOrgsPresent,
        priorityCapabilitiesCovered: capsCovered.size,
        all13CapabilitiesCovered,
      },
    });

    // T02: Connected Directly to Universal Skills Library (Every Linked Skill Resolves to a Real Activated Skill!)
    skillsLib.syncHouseSkills({ autoActivate: true });
    const missingLinks = [];
    for (const t of allTech) {
      for (const sId of t.linkedSkills) {
        if (!skillsLib.loadActivatedSkill(sId).ok) missingLinks.push(`${t.techId}->${sId}`);
      }
    }
    tests.push({
      id: 'T02_LINKED_TO_UNIVERSAL_SKILLS_LIBRARY_ZERO_BROKEN_LINKS',
      passed: missingLinks.length === 0,
      metrics: { brokenSkillLinks: missingLinks.length, totalSkillsVerified: skillsLib.listSkills({ status: 'ACTIVATED' }).length },
    });

    // T03: Working Demo 1 — Microsoft Adapter (Babylon.js glTF 2.0 Scene Export + TRELLIS.2 VRAM/nvdiffrast Gate + Playwright)
    const msDemo = runMicrosoftTechAdapter({ outDir: path.join(absOut, 'demos', 'microsoft_babylon') });
    tests.push({
      id: 'T03_MICROSOFT_BABYLON_GLTF_AND_TRELLIS2_ADAPTER_DEMO',
      passed: msDemo.ok === true && msDemo.babylonScene.meshCount === 31 && msDemo.babylonScene.trellis2DropInCheck.localCudaFeasibleOnBench === false,
      metrics: {
        scenePath: msDemo.outPath,
        glbMeshes: msDemo.babylonScene.meshCount,
        trellisCudaOnBench: msDemo.babylonScene.trellis2DropInCheck.localCudaFeasibleOnBench,
      },
    });

    // T04: Working Demo 2 — Meta Vision/3D Segmentation Adapter (Real OpenCV CPU Foreground Mask + Alpha Cutout on Founder Coin!)
    const metaDemo = runMetaVision3DAdapter({ outDir: path.join(absOut, 'demos', 'meta_vision_segmentation') });
    tests.push({
      id: 'T04_META_SAM2_CONTRACT_LOCAL_OPENCV_SEGMENTATION_DEMO',
      passed: metaDemo.ok === true && Boolean(metaDemo.metaReport.maskSha256) && Boolean(metaDemo.metaReport.cutoutSha256),
      metrics: {
        backendUsed: metaDemo.metaReport.backendUsed,
        foregroundCoverageRatio: metaDemo.metaReport.foregroundCoverageRatio,
        boundingBoxPx: metaDemo.metaReport.boundingBoxPx,
        maskPng: metaDemo.metaReport.maskPng,
        cutoutPng: metaDemo.metaReport.cutoutPng,
      },
    });

    // T05: Working Demo 3 — Apple Spatial Adapter (Honest Windows/macOS Gate + RealityKit USDZ Handoff Recipe)
    const appleDemo = runAppleSpatialAdapter({ outDir: path.join(absOut, 'demos', 'apple_spatial_handoff') });
    tests.push({
      id: 'T05_APPLE_REALITYKIT_USDZ_HANDOFF_AND_HONEST_OS_GATE',
      passed: appleDemo.ok === true && appleDemo.handoff.proprietaryAppleCodeCopied === false && appleDemo.handoff.meshCount === 31,
      metrics: {
        nativeAppleSiliconOnBench: appleDemo.handoff.nativeExecutionPossibleOnCurrentBench,
        handoffPath: appleDemo.outPath,
      },
    });

    // T06: Working Demo 4 — Philips / Signify Hue Local LAN CLIP v2 Ambient Bridge (Isolated 127.0.0.1 Synthetic Bridge)
    const hueDemo = await runPhilipsHueAmbientAdapter({ outDir: path.join(absOut, 'demos', 'philips_hue_clip_v2') });
    tests.push({
      id: 'T06_PHILIPS_HUE_CLIP_V2_SYNTHETIC_LOCAL_BRIDGE_DEMO',
      passed: hueDemo.ok === true && hueDemo.report.scenesTestedCount === 3 && hueDemo.report.cloudSpendUsd === 0,
      metrics: { scenesTested: hueDemo.report.scenesTestedCount, reportPath: hueDemo.outPath },
    });

    // T07: Working Demo 5 — Samsung SmartThings Capability Commands & Tizen WebGL Companion Manifest
    const samDemo = runSamsungDeviceAdapter({ outDir: path.join(absOut, 'demos', 'samsung_smartthings_tizen') });
    tests.push({
      id: 'T07_SAMSUNG_SMARTTHINGS_TIZEN_COMPANION_ADAPTER_DEMO',
      passed: samDemo.ok === true && samDemo.manifest.liveCloudTokensEmbedded === false,
      metrics: { commandGroups: samDemo.manifest.smartThingsCapabilityCommands.length, manifestPath: samDemo.outPath },
    });

    // T08: Security Gate — Rejects Uninspected Executable Packages Fail-Closed
    const blkExe = techLib.inspectExternalPackageImport({ packagePath: 'untrusted_installer.exe', inspectedByHuman: false });
    const blkWhl = techLib.inspectExternalPackageImport({ packagePath: 'mystery_pkg.whl', inspectedByHuman: true, verifiedSha256: null });
    const okVerified = techLib.inspectExternalPackageImport({ packagePath: 'audited_tool.whl', inspectedByHuman: true, verifiedSha256: 'abc123' });
    tests.push({
      id: 'T08_UNINSPECTED_EXECUTABLE_PACKAGES_BLOCKED',
      passed:
        blkExe.code === 'UNKNOWN_EXECUTABLE_BLOCKED_UNINSPECTED' &&
        blkWhl.code === 'UNKNOWN_EXECUTABLE_BLOCKED_UNINSPECTED' &&
        okVerified.ok === true,
      metrics: { exeBlocked: blkExe.code, whlWithoutShaBlocked: blkWhl.code, verifiedAllowed: okVerified.ok },
    });

    // T09: Honest Hardware & License Caveats Recorded (TRELLIS.2 CUDA/nvdiffrast, Apple OS Gate, Anthropic Source-Available)
    const trellis = allTech.find((t) => t.techId === 'ms-trellis-2');
    const swiftMlx = allTech.find((t) => t.techId === 'apple-swift-mlx');
    const anthropic = allTech.find((t) => t.techId === 'anthropic-claude-code-compat');
    tests.push({
      id: 'T09_HONEST_HARDWARE_OS_AND_LICENSE_CAVEATS_ENFORCED',
      passed:
        trellis?.localHostStatus === 'CUDA_HIGH_VRAM_REQUIRED_BLOCKED_ON_BENCH' &&
        trellis?.redistributionNotes.includes('nvdiffrast') &&
        swiftMlx?.localHostStatus === 'HARDWARE_OR_OS_INCOMPATIBLE_ON_BENCH' &&
        anthropic?.licenseSpdx.includes('SOURCE-AVAILABLE'),
      metrics: {
        trellisStatus: trellis?.localHostStatus,
        appleMlxStatus: swiftMlx?.localHostStatus,
        freeCodeCaveatRule: TECH_GOVERNANCE_POLICY.freeCodeNotEqualFreeOpsRule,
      },
    });

    // T10: Export Complete Global Universal Technology Catalog JSON
    const { catalog, outPath: catalogPath } = techLib.exportCatalog(path.join(absOut, 'universal_technology_catalog.json'));
    tests.push({
      id: 'T10_UNIVERSAL_TECHNOLOGY_CATALOG_EXPORTED',
      passed:
        fs.existsSync(catalogPath) &&
        catalog.summary.organizationsCoveredCount >= 23 &&
        catalog.summary.regionsCoveredCount >= 8 &&
        catalog.summary.all13PriorityCapabilitiesCovered === true &&
        catalog.policy.zeroUnauthorizedSpending === true,
      metrics: { catalogPath, summary: catalog.summary },
    });

    // T11: Working Demo 6 — Global 3D Interop Adapter (Valid ASCII NVIDIA OpenUSD `.usda` + Godot MIT + Tencent Hunyuan3D + Blender Decoupled)
    const usdDemo = runGlobal3DInteropAdapter({ outDir: path.join(absOut, 'demos', 'global_3d_openusd_godot') });
    tests.push({
      id: 'T11_GLOBAL_3D_OPENUSD_GODOT_HUNYUAN3D_BLENDER_INTEROP_DEMO',
      passed:
        usdDemo.ok === true &&
        fs.existsSync(usdDemo.usdaPath) &&
        fs.readFileSync(usdDemo.usdaPath, 'utf8').startsWith('#usda 1.0') &&
        usdDemo.interopManifest.meshCount === 31 &&
        usdDemo.interopManifest.godotMitSceneImport.ready === true &&
        usdDemo.interopManifest.tencentHunyuan3DGate.cudaVramRequiredGB === 16,
      metrics: {
        usdaPath: usdDemo.usdaPath,
        openUsdSha256: usdDemo.interopManifest.openUsdSha256,
        manifestPath: usdDemo.manifestPath,
        meshCount: usdDemo.interopManifest.meshCount,
      },
    });

    // T12: Working Demo 7 — Alibaba Wan (Apache-2.0) Cinema I2V Start/End-Frame Recipe + Honest CUDA Gate & Offline 30 FPS Studio Fallback
    const wanDemo = runAlibabaWanCinemaAdapter({ outDir: path.join(absOut, 'demos', 'alibaba_wan_cinema') });
    tests.push({
      id: 'T12_ALIBABA_WAN_APACHE2_CINEMA_RECIPE_AND_OFFLINE_FALLBACK_DEMO',
      passed:
        wanDemo.ok === true &&
        Boolean(wanDemo.recipe.startFrameSha256) &&
        Boolean(wanDemo.recipe.endFrameSha256) &&
        wanDemo.recipe.creditsConsumed === 0 &&
        wanDemo.recipe.liveExternalCalls === 0 &&
        wanDemo.recipe.executionRoute.includes('OFFLINE_FALLBACK_EVOLUTION_LOCAL_30FPS_STUDIO'),
      metrics: {
        recipePath: wanDemo.outPath,
        executionRoute: wanDemo.recipe.executionRoute,
        creditsConsumed: wanDemo.recipe.creditsConsumed,
      },
    });

    // T13: Working Demo 8 — Global Multilingual Routing (Japan/Korea/SEA/China/Europe/India/Taiwan) + Non-Commercial LG EXAONE Commercial-Prod Block!
    const multiDemo = runGlobalMultilingualAdapter({ techLib, outDir: path.join(absOut, 'demos', 'global_multilingual_routing') });
    tests.push({
      id: 'T13_GLOBAL_MULTILINGUAL_ROUTING_AND_NON_COMMERCIAL_EXAONE_BLOCK',
      passed:
        multiDemo.ok === true &&
        multiDemo.report.allCommercialRoutesEligible === true &&
        multiDemo.report.routes.length === 6 &&
        multiDemo.report.nonCommercialBlockedCheck.ok === false &&
        multiDemo.report.nonCommercialBlockedCheck.code === 'NON_COMMERCIAL_MODEL_BLOCKED_IN_PRODUCTION',
      metrics: {
        reportPath: multiDemo.outPath,
        commercialRoutesVerified: multiDemo.report.routes.length,
        lgExaoneBlockCode: multiDemo.report.nonCommercialBlockedCheck.code,
      },
    });

    const passedCount = tests.filter((t) => t.passed).length;
    const evidence = {
      schemaVersion: '2.0.0',
      libraryVersion: TECH_LIBRARY_VERSION,
      suite: 'PROVADIA EVOLUTION Global Universal Technology Library Verification (Module 32 v2.0)',
      verifiedAtIso: new Date().toISOString(),
      policy: TECH_GOVERNANCE_POLICY,
      liveExternalCallsMade: 0,
      realSpendUsd: 0.0,
      allTestsPassed: passedCount === tests.length,
      passedCount,
      totalTests: tests.length,
      totalDurationMs: Date.now() - t0,
      catalogSummary: catalog.summary,
      tests,
    };

    const evidencePath = path.join(absOut, 'universal_technology_evidence.json');
    fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
    return { evidence, evidencePath, catalog, catalogPath };
  } finally {
    techLib.close();
    skillsLib.close();
  }
}
