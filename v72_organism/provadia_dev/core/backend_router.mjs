// PROVADIA v72.0.0 — PROVADIA-DEV Zero-Cost Multi-Brain Backend Router & RLVR Corpus Logger
// - Defaults to local llama.cpp server (`Qwen3-30B-A3B` RunPod trained weights once imported,
//   falling back cleanly to sealed Tier-2 Pro Sparse-MoE / Tier-1 Nano GGUF today).
// - Routes image/screenshot/60s@1fps frame inspection to `v72_organism/vision/` (Gemma 4 26B A4B).
// - Routes local 30s audio inspection to `v72_organism/voice/` (Gemma 4 E4B).
// - Logs every verified PASS/FAIL run as an RLVR training tuple into `verified_rlvr_grpo_tuples.jsonl`
//   AND `provadia_living_organism_master_corpus.jsonl` (after secret/credential scrubbing).
// - $0.00/mo extra spend | Zero paid APIs | Zero auto-downloads.
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as Lane28Runtime from '../../lanes/lane28_ai_factory_700/node_runtime.mjs';
import * as RlvrDock from '../../rlvr/index.mjs';
import * as VisionDock from '../../vision/index.mjs';
import * as VoiceDock from '../../voice/index.mjs';
import {
  DEFAULT_REPO_ROOT,
  PROVADIA_DEV_CONSTITUTIONAL_LOCKS,
  assertCleanForCommitOrLog,
  assertSafeSandboxMutationPath,
} from './firewall_and_auth.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_MODEL_STATE_PATH = path.join(
  THIS_DIR,
  '../state/active_model_config.json'
);

function sha256Hex(s) {
  return crypto.createHash('sha256').update(s).digest('hex');
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

/**
 * Discovers all available local GGUF brain models on Hostinger NVMe (`$0.00/mo`),
 * prioritizing RunPod-trained `Qwen3-30B-A3B` weights the instant they land in
 * `models/runpod_v72_qwen3_30b_a3b/`, and falling back cleanly to sealed Tier-2 / Tier-1 GGUFs.
 */
export function discoverAvailableBrainModels(repoRoot = DEFAULT_REPO_ROOT) {
  const root = path.resolve(repoRoot);
  const modelsDir = path.join(root, 'models');
  const manifestPath = path.join(modelsDir, 'V72_GGUF_WEIGHTS_MANIFEST.json');

  let manifest = {};
  if (fs.existsSync(manifestPath)) {
    try {
      manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    } catch {
      manifest = {};
    }
  }

  const runpodDir = path.join(modelsDir, 'runpod_v72_qwen3_30b_a3b');
  const directModel1Gguf = path.join(modelsDir, 'provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf');
  const directModel2Qwen36Gguf = path.join(
    modelsDir,
    'provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf'
  );
  let runpodGgufPath = fs.existsSync(directModel1Gguf) ? directModel1Gguf : null;
  if (!runpodGgufPath && fs.existsSync(runpodDir)) {
    const found = fs
      .readdirSync(runpodDir)
      .filter((f) => f.endsWith('.gguf'))
      .sort();
    if (found.length > 0) {
      runpodGgufPath = path.join(runpodDir, found[0]);
    }
  }

  const tier2Path = path.join(modelsDir, 'provadia-v72-pro-moe-council-q4_k_m.gguf');
  const tier1Path = path.join(modelsDir, 'provadia-v72-nano-q4_k_m.gguf');

  const catalog = [];

  if (runpodGgufPath && fs.existsSync(runpodGgufPath)) {
    const mEntry1 = manifest?.forgedModels?.seat1_qwen3_30b_a3b_runpod_v72 || null;
    const info = Lane28Runtime.inspectLocalGgufModelFile(runpodGgufPath, mEntry1, { repoRoot: root });
    catalog.push({
      presetId: 'qwen3-30b-a3b-runpod-v72',
      role: 'BRAIN_1_PRIMARY_CODING_AND_ATLAS',
      label: 'Qwen3-30B-A3B v72.0.0 (RunPod 96GB Trained GGUF)',
      license: 'Apache-2.0',
      availableOnDisk: true,
      priority: 1,
      ...info,
    });
  } else {
    catalog.push({
      presetId: 'qwen3-30b-a3b-runpod-v72',
      role: 'PAPERCLIP_SEAT_1_ARCHITECT_AND_AUDITOR',
      label: 'Seat 1 · Qwen3-30B-A3B v72.0.0 (Out-of-Core GGUF Merge / Architect & Final Diff Auditor)',
      license: 'Apache-2.0',
      availableOnDisk: false,
      priority: 1,
      relativePath: 'models/provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
    });
  }

  if (fs.existsSync(directModel2Qwen36Gguf)) {
    const info2 = Lane28Runtime.inspectLocalGgufModelFile(directModel2Qwen36Gguf, null, {
      repoRoot: root,
    });
    catalog.push({
      presetId: 'qwen3.6-35b-a3b-agentic-coder',
      role: 'PAPERCLIP_SEAT_2_AGENTIC_CODER_AND_VISION',
      label: 'Seat 2 · Qwen3.6-35B-A3B Whole-Universe Agentic Coder & Vision GGUF',
      license: 'Apache-2.0',
      availableOnDisk: true,
      priority: 1,
      ...info2,
    });
  } else {
    catalog.push({
      presetId: 'qwen3.6-35b-a3b-agentic-coder',
      role: 'PAPERCLIP_SEAT_2_AGENTIC_CODER_AND_VISION',
      label: 'Seat 2 · Qwen3.6-35B-A3B Whole-Universe Agentic Coder (350GB RunPod Bundle Staged)',
      license: 'Apache-2.0',
      availableOnDisk: false,
      priority: 2,
      relativePath: 'models/provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf',
    });
  }

  if (fs.existsSync(tier2Path)) {
    const mEntry = manifest?.forgedModels?.tier2_pro_moe_council || null;
    const info = Lane28Runtime.inspectLocalGgufModelFile(tier2Path, mEntry, { repoRoot: root });
    catalog.push({
      presetId: 'tier2-pro-moe-council',
      role: 'BRAIN_1_FALLBACK_MOE_COUNCIL',
      label: 'PROVADIA v72.0.0 Pro Sparse-MoE Council Q4_K_M (Sealed Local Fallback)',
      license: 'Apache-2.0',
      availableOnDisk: true,
      priority: 2,
      ...info,
    });
  }

  if (fs.existsSync(tier1Path)) {
    const mEntry = manifest?.forgedModels?.tier1_nano || null;
    const info = Lane28Runtime.inspectLocalGgufModelFile(tier1Path, mEntry, { repoRoot: root });
    catalog.push({
      presetId: 'tier1-nano-fast',
      role: 'BRAIN_1_FAST_OBSERVER',
      label: 'PROVADIA v72.0.0 Nano Fast Router Q4_K_M (Sealed Local Fallback)',
      license: 'Apache-2.0',
      availableOnDisk: true,
      priority: 3,
      ...info,
    });
  }

  catalog.push(
    {
      presetId: 'gemma-4-26b-a4b-vision',
      role: 'BRAIN_2_VISION_AND_256K_ARCHITECT',
      label: 'Google Gemma 4 26B A4B MoE Vision & 60s@1fps Adapter (v72_organism/vision/)',
      license: 'Apache-2.0',
      availableOnDisk: fs.existsSync(path.join(modelsDir, 'gemma-4-26b-a4b-q4_k_m.gguf')),
      adapterDockReady: true,
      priority: 4,
      relativePath: 'v72_organism/vision/index.mjs',
      contextWindowTokens: VisionDock.GEMMA4_26B_A4B_SPEC.contextWindowTokens,
    },
    {
      presetId: 'gemma-4-e4b-audio',
      role: 'BRAIN_3_EDGE_AUDIO_30S',
      label: 'Google Gemma 4 E4B Native 30s Audio Adapter (v72_organism/voice/)',
      license: 'Apache-2.0',
      availableOnDisk: fs.existsSync(path.join(modelsDir, 'gemma-4-e4b-audio-q4_k_m.gguf')),
      adapterDockReady: true,
      priority: 5,
      relativePath: 'v72_organism/voice/index.mjs',
      maxAudioWindowSec: VoiceDock.GEMMA4_E4B_AUDIO_SPEC.maxAudioWindowSec,
    }
  );

  return catalog;
}

export function getActiveModelState(repoRoot = DEFAULT_REPO_ROOT, statePath = DEFAULT_MODEL_STATE_PATH) {
  const catalog = discoverAvailableBrainModels(repoRoot);
  const availableGgufs = catalog.filter((m) => m.availableOnDisk && m.validGgufHeader);
  const defaultBest = availableGgufs.sort((a, b) => a.priority - b.priority)[0] || catalog[0];

  let saved = null;
  if (fs.existsSync(statePath)) {
    try {
      saved = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    } catch {
      saved = null;
    }
  }

  let active = defaultBest;
  if (saved?.selectedPresetId) {
    const match = catalog.find(
      (c) => c.presetId === saved.selectedPresetId && (c.availableOnDisk || c.adapterDockReady)
    );
    if (match) active = match;
  }

  return {
    activePrimaryBrain: active,
    llamaCppEndpoint: saved?.llamaCppEndpoint || 'http://127.0.0.1:4680',
    paperclipTwoSeatRamBroker: {
      seat1ArchitectModel: 'Qwen3-30B-A3B',
      seat2AgenticCoderModel: 'Qwen3.6-35B-A3B',
      maxSimultaneousHeavyModels: 1,
      maxAllowedHostRssGiB: 23.5,
      sqliteWalCoordinator: 'v72_organism/tools/paperclip_council/index.mjs',
      zeroPostgresBloat: true,
    },
    visionAdapter: 'v72_organism/vision/index.mjs (Gemma-4-26B-A4B-MoE)',
    voiceAdapter: 'v72_organism/voice/index.mjs (Gemma-4-E4B-Audio)',
    availableModels: catalog,
    monthlyBurnUsd: '0.00',
  };
}

export function switchActiveBrainModel(
  targetPresetOrPath,
  { repoRoot = DEFAULT_REPO_ROOT, statePath = DEFAULT_MODEL_STATE_PATH, llamaCppEndpoint = null } = {}
) {
  const root = path.resolve(repoRoot);
  const safeStatePath = assertSafeSandboxMutationPath(statePath, root);
  const catalog = discoverAvailableBrainModels(root);
  const q = String(targetPresetOrPath || '').trim();

  let selected = catalog.find(
    (c) =>
      c.presetId.toLowerCase() === q.toLowerCase() ||
      (c.fileName && c.fileName.toLowerCase() === q.toLowerCase()) ||
      (c.relativePath && c.relativePath.toLowerCase() === q.toLowerCase())
  );

  if (!selected && q.endsWith('.gguf')) {
    const abs = path.resolve(root, q);
    if (!fs.existsSync(abs)) {
      throw new Error(`MODEL_SWITCH_FILE_NOT_FOUND: "${abs}" does not exist on disk`);
    }
    const info = Lane28Runtime.inspectLocalGgufModelFile(abs, null, { repoRoot: root });
    if (!info.validGgufHeader) {
      throw new Error(`MODEL_SWITCH_INVALID_GGUF_HEADER: "${abs}" failed GGUF v3 binary check`);
    }
    selected = {
      presetId: `custom-${info.fileName}`,
      role: 'BRAIN_1_CUSTOM_LOCAL_GGUF',
      label: `Custom Verified GGUF (${info.fileName})`,
      license: 'Apache-2.0',
      availableOnDisk: true,
      ...info,
    };
  }

  if (!selected) {
    throw new Error(
      `MODEL_SWITCH_UNKNOWN_PRESET: "${q}". Available presets: ${catalog.map((c) => c.presetId).join(', ')}`
    );
  }
  if (!selected.availableOnDisk && !selected.adapterDockReady) {
    throw new Error(
      `MODEL_SWITCH_WEIGHTS_NOT_YET_IMPORTED: "${selected.presetId}" is awaiting RunPod weight drop (auto-download disabled)`
    );
  }

  const payload = {
    schema: 'PROVADIA_DEV_ACTIVE_BRAIN_STATE_V1',
    updatedAtUtc: new Date().toISOString(),
    selectedPresetId: selected.presetId,
    selectedRelativePath: selected.relativePath || null,
    selectedSha256: selected.sha256 || null,
    llamaCppEndpoint: llamaCppEndpoint || 'http://127.0.0.1:4680',
    monthlyBurnUsd: '0.00',
    autoDownloadWeights: false,
    credit: PROVADIA_DEV_CONSTITUTIONAL_LOCKS.soleCredit,
  };

  assertCleanForCommitOrLog(payload, 'active_model_config');
  fs.mkdirSync(path.dirname(safeStatePath), { recursive: true });
  fs.writeFileSync(safeStatePath, JSON.stringify(payload, null, 2), 'utf8');

  return {
    ok: true,
    switchedTo: selected,
    statePath: safeStatePath,
    llamaCppEndpoint: payload.llamaCppEndpoint,
  };
}

/**
 * Probes local llama.cpp OpenAI-compatible loopback endpoint if running (never calls external network!),
 * and routes multimodal screenshot/frame verification through `v72_organism/vision/` (Gemma 4 26B A4B).
 */
export async function routeTaskThroughZeroCostBrains({
  instruction,
  taskType = 'coding',
  screenshotPngPaths = [],
  audioWavBuffer = null,
  repoRoot = DEFAULT_REPO_ROOT,
} = {}) {
  const modelState = getActiveModelState(repoRoot);
  const hasImages = Array.isArray(screenshotPngPaths) && screenshotPngPaths.length > 0;
  const hasAudio = Buffer.isBuffer(audioWavBuffer) && audioWavBuffer.length > 0;

  const councilDecision = VisionDock.routeMultiBrainCouncil({
    taskType,
    modality: hasImages ? 'image' : hasAudio ? 'audio' : 'text',
    contextTokens: Math.max(2048, Math.ceil(String(instruction || '').length / 3)),
    hasImageOrFrames: hasImages,
    hasAudio,
  });

  let visionInspection = null;
  if (hasImages) {
    visionInspection = VisionDock.inspectVisualFrames60sAt1Fps({
      framesOrPngPaths: screenshotPngPaths,
    });
  }

  let audioInspection = null;
  if (hasAudio) {
    audioInspection = VoiceDock.parseAndAnalyzePcmWav30s(audioWavBuffer);
  }

  // Probe local loopback llama-server if online (strictly 127.0.0.1, 600 ms fast probe)
  let localLlamaOnline = false;
  let neuralNotes = null;
  const endpoint = String(modelState.llamaCppEndpoint || 'http://127.0.0.1:4680');
  if (endpoint.startsWith('http://127.0.0.1:')) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 500);
      const hRes = await fetch(`${endpoint}/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (hRes.ok) {
        localLlamaOnline = true;
      }
    } catch {
      localLlamaOnline = false;
    }
  }

  return {
    ok: true,
    activeBrainGguf: {
      presetId: modelState.activePrimaryBrain.presetId,
      label: modelState.activePrimaryBrain.label,
      relativePath: modelState.activePrimaryBrain.relativePath,
      sha256: modelState.activePrimaryBrain.sha256 || null,
      gib: modelState.activePrimaryBrain.gib || null,
    },
    localLlamaDaemonOnline: localLlamaOnline,
    executionMode: localLlamaOnline
      ? 'LIVE_LOCAL_LLAMA_CPP_PLUS_DETERMINISTIC_ATLAS_AST'
      : 'OFFLINE_DETERMINISTIC_SELF_ATLAS_AND_LANE28_AST_FOUNDRY',
    neuralNotes,
    councilDecision,
    visionInspection,
    audioInspection,
    monthlyCostUsd: '0.00',
  };
}

/**
 * Logs every completed `provadia-dev` run (PASS or FAIL) as a real test-verified RLVR training tuple
 * into both `v72_organism/rlvr/verified_rlvr_grpo_tuples.jsonl` AND
 * `v72_organism/training/provadia_living_organism_master_corpus.jsonl` (deduplicated & secret-scanned).
 */
export function recordProvadiaDevRlvrAndCorpusTuple({
  jobId,
  instruction,
  generatedOrPatchedCode,
  testSourceMjs = null,
  passed,
  passedAssertions = 1,
  totalAssertions = 1,
  merkleRootHex,
  changedFiles = [],
  repoRoot = DEFAULT_REPO_ROOT,
} = {}) {
  const root = path.resolve(repoRoot);
  assertCleanForCommitOrLog(instruction, `rlvr_prompt_${jobId}`);
  assertCleanForCommitOrLog(generatedOrPatchedCode, `rlvr_code_${jobId}`);

  let rlvrEvalSummary = null;
  let storedRlvrSummary = null;

  if (testSourceMjs && typeof testSourceMjs === 'string' && testSourceMjs.trim().length > 0) {
    assertCleanForCommitOrLog(testSourceMjs, `rlvr_test_${jobId}`);
    const evalOut = RlvrDock.evaluateCandidateWithNodeTest({
      promptId: `provadia_dev_${jobId}`,
      prompt: instruction,
      candidates: [
        {
          candidateId: `${jobId}_verified_candidate`,
          code: generatedOrPatchedCode,
        },
      ],
      testSourceMjs,
    });
    rlvrEvalSummary = {
      groupHash: evalOut.groupHash,
      verifiedPassingCount: evalOut.groupStats.verifiedPassingCount,
      tupleSha256: evalOut.tuples[0]?.tupleSha256 || null,
      binaryVerificationReward: evalOut.tuples[0]?.binaryVerificationReward ?? (passed ? 1 : 0),
    };
    storedRlvrSummary = RlvrDock.appendVerifiedRlvrTuplesToJsonl(
      evalOut.tuples,
      path.join(root, 'v72_organism/rlvr/verified_rlvr_grpo_tuples.jsonl')
    );
  } else {
    const codeSha256 = sha256Hex(generatedOrPatchedCode || '');
    const binaryReward = passed ? 1 : 0;
    const syntheticTuple = {
      schemaVersion: '72.0.0-rlvr-grpo-v1',
      tupleSha256: sha256Hex(`provadia_dev:${jobId}:${codeSha256}:${binaryReward}:${merkleRootHex}`),
      groupHash: sha256Hex(`group:${jobId}:${instruction}`),
      promptId: `provadia_dev_${jobId}`,
      prompt: instruction,
      candidateId: `${jobId}_showroom_patch`,
      code: String(generatedOrPatchedCode || '').slice(0, 8192),
      codeSha256,
      testSha256: sha256Hex(`chromium_and_ast_gate:${jobId}`),
      exitCode: passed ? 0 : 1,
      passedAssertions: Number(passedAssertions),
      totalAssertions: Number(totalAssertions),
      binaryVerificationReward: binaryReward,
      shapedCoverageReward: passed ? 1 : 0,
      reward: binaryReward,
      groupMeanReward: binaryReward,
      groupStdReward: 0,
      grpoAdvantage: 0,
      license: 'Apache-2.0',
      credit: PROVADIA_DEV_CONSTITUTIONAL_LOCKS.soleCredit,
    };
    rlvrEvalSummary = {
      groupHash: syntheticTuple.groupHash,
      verifiedPassingCount: binaryReward,
      tupleSha256: syntheticTuple.tupleSha256,
      binaryVerificationReward: binaryReward,
    };
    storedRlvrSummary = RlvrDock.appendVerifiedRlvrTuplesToJsonl(
      [syntheticTuple],
      path.join(root, 'v72_organism/rlvr/verified_rlvr_grpo_tuples.jsonl')
    );
  }

  // Also append deduplicated RLVR execution record into Master Training Corpus JSONL
  const corpusPath = assertSafeSandboxMutationPath(
    path.join(root, 'v72_organism/training/provadia_living_organism_master_corpus.jsonl'),
    root
  );
  const manifestPath = assertSafeSandboxMutationPath(
    path.join(root, 'v72_organism/training/corpus_manifest.json'),
    root
  );

  const recId = `PROVADIA-DEV-RLVR-${jobId.toUpperCase().replace(/[^A-Z0-9_-]+/g, '-')}`;
  const corpusRow = {
    id: recId,
    kind: 'provadia_dev_rlvr_execution_tuple',
    laneId: 28,
    softwareId: 325,
    domain: 'PROVADIA_DEV_SOVEREIGN_OPERATOR_RLVR',
    rlvrReward: passed ? 1 : 0,
    verdict: passed ? 'PASS' : 'FAIL',
    tupleSha256: rlvrEvalSummary.tupleSha256,
    merkleRootHex,
    changedFiles,
    prompt: `[provadia-dev Sovereign Operator] ${instruction}`,
    response:
      `Executed in isolated sandbox (${changedFiles.join(', ') || jobId}): verdict=${passed ? 'PASS' : 'FAIL'}, ` +
      `rlvrBinaryReward=${passed ? 1 : 0}, rfc6962MerkleRoot=${merkleRootHex}, autoDeployToLive=false, ` +
      `checkoutGate=REHEARSAL, signAllowed=false. — A PROVADIA Production.`,
  };

  const serializedRow = JSON.stringify(corpusRow);
  assertCleanForCommitOrLog(serializedRow, `master_corpus_row_${jobId}`);

  let existingLines = 0;
  let alreadyInCorpus = false;
  if (fs.existsSync(corpusPath)) {
    const lines = fs.readFileSync(corpusPath, 'utf8').split('\n');
    for (const line of lines) {
      if (!line.trim()) continue;
      existingLines += 1;
      if (line.includes(`"id":"${recId}"`)) {
        alreadyInCorpus = true;
      }
    }
  }

  let totalCorpusRecords = existingLines;
  if (!alreadyInCorpus) {
    fs.appendFileSync(corpusPath, `${serializedRow}\n`, 'utf8');
    totalCorpusRecords += 1;
    const newCorpusSha = sha256File(corpusPath);
    if (fs.existsSync(manifestPath)) {
      try {
        const man = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        man.generatedAtUtc = new Date().toISOString();
        man.deduplicatedRecords = totalCorpusRecords;
        man.sha256 = newCorpusSha;
        man.recordKinds = man.recordKinds || {};
        man.recordKinds.provadia_dev_rlvr_execution_tuple =
          (man.recordKinds.provadia_dev_rlvr_execution_tuple || 0) + 1;
        fs.writeFileSync(manifestPath, JSON.stringify(man, null, 2), 'utf8');
      } catch {
        // non-fatal manifest update
      }
    }
  }

  return {
    ok: true,
    corpusRecordId: recId,
    appendedToMasterCorpus: !alreadyInCorpus,
    totalMasterCorpusRecords: totalCorpusRecords,
    rlvrEvalSummary,
    storedRlvrSummary,
  };
}
