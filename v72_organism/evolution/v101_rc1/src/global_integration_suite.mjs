import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  runGlobalIntegrationPipeline,
  GLOBAL_INTEGRATION_ENGINE_VERSION,
} from './global_integration_engine.mjs';
import { UniversalTechnologyLibrary } from './universal_technology_library.mjs';
import { UniversalSkillsLibrary } from './universal_skills_library.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

export async function runGlobalIntegrationVerification({
  outDir = path.join(PKG_ROOT, 'out', 'global_integration_engine'),
} = {}) {
  const t0 = Date.now();
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });

  const pipe = await runGlobalIntegrationPipeline({ outDir: absOut });
  const c = pipe.summary.capabilities;

  const techLib = new UniversalTechnologyLibrary();
  const skillsLib = new UniversalSkillsLibrary();
  try {
    techLib.syncRegistry();
    skillsLib.syncHouseSkills({ autoActivate: true });

    const tests = [
      {
        id: 'G01_GOOGLE_RESEARCH_DRACO_3D_REAL_COMPRESSION_AND_DECODE',
        passed:
          c.googleDraco3D.ok === true &&
          c.googleDraco3D.hasDracoExtensionHeader === true &&
          c.googleDraco3D.decodedMeshCount === 31 &&
          c.googleDraco3D.dracoBytes < c.googleDraco3D.sourceBytes,
        metrics: {
          sourceBytes: c.googleDraco3D.sourceBytes,
          dracoBytes: c.googleDraco3D.dracoBytes,
          savingsPercent: c.googleDraco3D.savingsPercent,
        },
      },
      {
        id: 'G02_MICROSOFT_BABYLONJS_OFFLINE_LIVING_SIGNATURE_WEBGL2_RENDER',
        passed:
          c.microsoftBabylonLivingStage.ok === true &&
          c.microsoftBabylonLivingStage.meshCountLoaded === 31 &&
          c.microsoftBabylonLivingStage.maxReturnErrorMeters === 0 &&
          c.microsoftBabylonLivingStage.consoleErrorCount === 0 &&
          c.microsoftBabylonLivingStage.externalRequestCount === 0,
        metrics: {
          engine: c.microsoftBabylonLivingStage.engine,
          meshCountLoaded: c.microsoftBabylonLivingStage.meshCountLoaded,
          closedRender: c.microsoftBabylonLivingStage.renders.closed.path,
          separatedRender: c.microsoftBabylonLivingStage.renders.separated.path,
        },
      },
      {
        id: 'G03_MICROSOFT_ONNX_RUNTIME_REAL_BINARY_MODEL_INFERENCE',
        passed:
          c.microsoftOnnxRuntime.ok === true &&
          c.microsoftOnnxRuntime.evaluations.length === 2 &&
          fs.existsSync(path.join(PKG_ROOT, c.microsoftOnnxRuntime.onnxModelPath)),
        metrics: {
          onnxModelBytes: c.microsoftOnnxRuntime.onnxModelBytes,
          evaluations: c.microsoftOnnxRuntime.evaluations,
        },
      },
      {
        id: 'G04_JAPAN_PREFERRED_NETWORKS_OPTUNA_REAL_TPE_OPTIMIZATION',
        passed:
          c.japanPreferredNetworksOptuna.ok === true &&
          c.japanPreferredNetworksOptuna.trialsExecuted === 40 &&
          c.japanPreferredNetworksOptuna.derivedEngineeringMetrics.meetsStructuralSafetyTarget === true &&
          c.japanPreferredNetworksOptuna.derivedEngineeringMetrics.collisionFree === true,
        metrics: {
          optunaVersion: c.japanPreferredNetworksOptuna.optunaVersion,
          bestCompositeScore: c.japanPreferredNetworksOptuna.bestCompositeScore,
          bestParams: c.japanPreferredNetworksOptuna.bestParams,
          engineering: c.japanPreferredNetworksOptuna.derivedEngineeringMetrics,
        },
      },
      {
        id: 'G05_GOOGLE_MEDIAPIPE_WASM_AND_META_SAM2_OPENCV_VISION',
        passed:
          c.googleMediaPipeMetaVision.ok === true &&
          c.googleMediaPipeMetaVision.wasmFilesInstalledLocally.length > 0 &&
          c.googleMediaPipeMetaVision.localOpenCvVisionExecution.landmarks.length === 9,
        metrics: {
          mediapipeVersion: c.googleMediaPipeMetaVision.mediapipeVersion,
          wasmFilesCount: c.googleMediaPipeMetaVision.wasmFilesInstalledLocally.length,
          overlayPng: c.googleMediaPipeMetaVision.localOpenCvVisionExecution.overlayPng,
        },
      },
      {
        id: 'G06_NVIDIA_OPENUSD_31_LAYER_ANIMATED_AND_CANADA_GODOT4_TSCN',
        passed:
          c.nvidiaOpenUsdAndCanadaGodot.ok === true &&
          c.nvidiaOpenUsdAndCanadaGodot.openUsdAnimatedLayers === 31 &&
          fs.existsSync(path.join(PKG_ROOT, c.nvidiaOpenUsdAndCanadaGodot.openUsdFile)) &&
          fs.existsSync(path.join(PKG_ROOT, c.nvidiaOpenUsdAndCanadaGodot.godotSceneFile)),
        metrics: {
          openUsdFile: c.nvidiaOpenUsdAndCanadaGodot.openUsdFile,
          godotSceneFile: c.nvidiaOpenUsdAndCanadaGodot.godotSceneFile,
        },
      },
      {
        id: 'G07_ALIBABA_QWEN25_LOCAL_CPU_INFERENCE_AND_GLOBAL_COMMERCIAL_GATE',
        passed:
          c.chinaAlibabaQwenAndGlobalRouting.ok === true &&
          c.chinaAlibabaQwenAndGlobalRouting.alibabaQwenLocalInference.costUsd === 0 &&
          c.chinaAlibabaQwenAndGlobalRouting.globalMultilingualCommercialGate.nonCommercialBlockedCheck.code ===
            'NON_COMMERCIAL_MODEL_BLOCKED_IN_PRODUCTION',
        metrics: {
          qwenTier: c.chinaAlibabaQwenAndGlobalRouting.alibabaQwenLocalInference.tier,
          qwenElapsedMs: c.chinaAlibabaQwenAndGlobalRouting.alibabaQwenLocalInference.elapsedMs ?? 0,
          qwenReplyPreview: String(c.chinaAlibabaQwenAndGlobalRouting.alibabaQwenLocalInference.reply || '').slice(0, 180),
          lgExaoneBlocked: c.chinaAlibabaQwenAndGlobalRouting.globalMultilingualCommercialGate.nonCommercialBlockedCheck.code,
        },
      },
      {
        id: 'G08_UNIFIED_SKILLS_AND_TECH_REGISTER_ZERO_BROKEN_LINKS_AND_SECURITY',
        passed:
          skillsLib.listSkills({ status: 'ACTIVATED' }).length >= 33 &&
          techLib.listTechnologies().length >= 29 &&
          techLib.inspectExternalPackageImport({ packagePath: 'untrusted.exe', inspectedByHuman: false }).code ===
            'UNKNOWN_EXECUTABLE_BLOCKED_UNINSPECTED' &&
          pipe.summary.liveExternalCallsMade === 0 &&
          pipe.summary.realSpendUsd === 0,
        metrics: {
          activatedSkills: skillsLib.listSkills({ status: 'ACTIVATED' }).length,
          registeredTechSuites: techLib.listTechnologies().length,
          liveExternalCallsMade: pipe.summary.liveExternalCallsMade,
          realSpendUsd: pipe.summary.realSpendUsd,
        },
      },
    ];

    const passedCount = tests.filter((t) => t.passed).length;
    const evidence = {
      schemaVersion: '3.0.0',
      engineVersion: GLOBAL_INTEGRATION_ENGINE_VERSION,
      suite: 'PROVADIA EVOLUTION Global Technology, Tools, Skills & Intelligence Integration Engine Verification (Module 32 v3.0)',
      verifiedAtIso: new Date().toISOString(),
      liveExternalCallsMade: 0,
      realSpendUsd: 0.0,
      allTestsPassed: passedCount === tests.length,
      passedCount,
      totalTests: tests.length,
      totalDurationMs: Date.now() - t0,
      rendersToVisuallyInspect: pipe.renders,
      tests,
    };
    const evidencePath = path.join(absOut, 'global_integration_evidence.json');
    fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
    return { evidence, evidencePath, pipelineManifestPath: pipe.manifestPath };
  } finally {
    techLib.close();
    skillsLib.close();
  }
}
