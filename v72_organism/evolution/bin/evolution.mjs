#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { runStage1Ingest } from '../v101_rc1/src/stage1_ingest.mjs';
import { runStage2Reconstruct } from '../v101_rc1/src/stage2_reconstruct.mjs';
import { runStage3Structure } from '../v101_rc1/src/stage3_structure.mjs';
import { runStage4Motion } from '../v101_rc1/src/stage4_motion.mjs';
import { runStage5Package } from '../v101_rc1/src/stage5_package.mjs';
import { inspectGlb } from '../v101_rc1/src/glb_writer.mjs';
import { prepareMultiImageInput, prepareTextTo3DInput } from '../v101_rc1/src/input_modes.mjs';
import { runPartIntelligence } from '../v101_rc1/src/part_intelligence.mjs';
import { runKinematicsAndCollision } from '../v101_rc1/src/kinematics_collision.mjs';
import { runDesktopMobileOptimization } from '../v101_rc1/src/gltf_optimizer.mjs';
import { runSceneAssemblyAndExportBundle } from '../v101_rc1/src/scene_assembly.mjs';
import { runUgcProductionEngine } from '../v101_rc1/src/ugc_engine.mjs';
import { runScientificValidation } from '../v101_rc1/src/stage4e_scientific.mjs';
import { runAutomaticExamination } from '../v101_rc1/src/auto_examiner.mjs';
import { runSolnikGenieSession } from '../v101_rc1/src/solnik_genie.mjs';
import { runMediaTool } from '../v101_rc1/src/stage_media.mjs';
import { runResearchTool } from '../v101_rc1/src/stage_research.mjs';
import { runCoordinateCli } from '../v101_rc1/src/manufacturing_coordinator.mjs';
import { runLlmCli } from '../v101_rc1/src/local_inference.mjs';
import { buildRiggedCharacter } from '../v101_rc1/src/character_rigger.mjs';
import { examineRiggedCharacter } from '../v101_rc1/src/character_examiner.mjs';
import { manufactureSpatialArtifact } from '../v101_rc1/src/spatial_factory.mjs';
import { examineSpatialArtifact } from '../v101_rc1/src/spatial_examiner.mjs';
import { manufactureLivingArchitecture } from '../v101_rc1/src/architecture_factory.mjs';
import { examineLivingArchitecture } from '../v101_rc1/src/architecture_examiner.mjs';
import { manufactureCinematicInstrument } from '../v101_rc1/src/cinematic_instrument.mjs';
import { examineCinematicInstrument } from '../v101_rc1/src/cinematic_examiner.mjs';
import { runSovereignShieldVerification } from '../v101_rc1/src/sovereign_shield_suite.mjs';
import { manufactureVisualInspector } from '../v101_rc1/src/visual_inspector.mjs';
import { VISUAL_COMMANDS } from '../v101_rc1/src/visual_command_registry.mjs';
import { manufactureProceduralCivilization } from '../v101_rc1/src/civilization_generator.mjs';
import { examineProceduralCivilization } from '../v101_rc1/src/civilization_examiner.mjs';
import { SovereignLocal4683FreeConduit, selectFreeModelForTask } from '../v101_rc1/src/sovereign_free_conduit.mjs';
import { runFreeIntelligenceVerification } from '../v101_rc1/src/sovereign_free_suite.mjs';
import { LIVE_SOLNIK_CANONICAL_MANIFEST } from '../v101_rc1/src/solnik_lcia_fces_bridge.mjs';
import { runLiveSolnikBridgeVerification } from '../v101_rc1/src/solnik_lcia_fces_suite.mjs';
import { CANONICAL_29_WORLDS, REGISTERED_COMMERCIAL_SERVICES } from '../v101_rc1/src/canonical_29_worlds_register.mjs';
import { runFoundationIntegratedProofs } from '../v101_rc1/src/foundation_integrated_proofs.mjs';
import { manufactureLivingGateway } from '../v101_rc1/src/living_gateway_factory.mjs';
import { examineLivingGateway } from '../v101_rc1/src/living_gateway_examiner.mjs';
import { ACCOUNT_GOVERNANCE_POLICY } from '../v101_rc1/src/cinematic_production_connector.mjs';
import { runCinematicConnectorVerification } from '../v101_rc1/src/cinematic_connector_suite.mjs';
import { SovereignLocal4680IntelligenceAdapter, SUPPORTED_ENGINEERING_TOOLS } from '../v101_rc1/src/sovereign_local_intelligence_adapter.mjs';
import { runSovereignLocal4680IntelligenceVerification } from '../v101_rc1/src/sovereign_local_intelligence_suite.mjs';
import { UniversalSkillsLibrary, inspectSkillPackage, OFFICIAL_ECOSYSTEM_SURVEY } from '../v101_rc1/src/universal_skills_library.mjs';
import { runUniversalSkillsVerification } from '../v101_rc1/src/universal_skills_suite.mjs';
import { MasterTaskRegister } from '../v101_rc1/src/master_task_register.mjs';
import { runMasterTaskRegisterVerification } from '../v101_rc1/src/master_task_register_suite.mjs';
import { AntigravityEngineeringAdapter, probeOfficialAntigravitySdk } from '../v101_rc1/src/antigravity_sdk_adapter.mjs';
import { runAntigravitySdkVerification } from '../v101_rc1/src/antigravity_sdk_suite.mjs';
import { UniversalTechnologyLibrary, inspectLocalBenchHardware } from '../v101_rc1/src/universal_technology_library.mjs';
import { runUniversalTechnologyVerification } from '../v101_rc1/src/universal_technology_suite.mjs';
import { runGlobalIntegrationPipeline, GLOBAL_INTEGRATION_ENGINE_VERSION } from '../v101_rc1/src/global_integration_engine.mjs';
import { runGlobalIntegrationVerification } from '../v101_rc1/src/global_integration_suite.mjs';
import { buildArchitectureEvaluationReport } from '../v101_rc1/src/app_factory.mjs';
import { buildAllCrossPlatformApps, runCrossPlatformAppVerification } from '../v101_rc1/src/app_engine_suite.mjs';
import { ProvadiaLivingBrain } from '../v101_rc1/src/provadia_living_brain.mjs';
import { runProvadiaLivingBrainVerification } from '../v101_rc1/src/provadia_living_brain_suite.mjs';
import { ProvadiaSocialMediaEngine } from '../v101_rc1/src/social_media_engine.mjs';
import { buildSocialUniverseExperience } from '../v101_rc1/src/social_universe_factory.mjs';
import { runSocialMediaUniverseVerification } from '../v101_rc1/src/social_media_suite.mjs';
import { inspectUnifiedIntelligenceInfrastructure } from '../v101_rc1/src/unified_intelligence_governor.mjs';
import { buildHistoricalReconciliationPackage } from '../v101_rc1/src/historical_architecture_reconciler.mjs';
import { runPermanentCompletionQueueVerification } from '../v101_rc1/src/permanent_completion_suite.mjs';

function parseArgs(argv) {
  const cmd = argv[0];
  const opts = {};
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        opts[k] = next;
        i++;
      } else {
        opts[k] = true;
      }
    }
  }
  return { cmd, opts };
}

function printHelp() {
  console.log(`PROVADIA EVOLUTION v1.1.0 — Unified Image/Multi-Image/Text-to-3D, Kinematics, Desktop/Mobile Optimizer & Optional UGC Engine

Usage:
  # Single-image, multi-image, or text-to-3D pipeline:
  node bin/evolution.mjs run --image <png|jpg> [--design <design.json>] [--overrides <overrides.json>] [--trellis-glb <path.glb>] [--preset <name>] [--seed <int>] --out <outDir>
  node bin/evolution.mjs run --images <img1,img2,...> [--design <design.json>] --out <outDir>
  node bin/evolution.mjs run --prompt "<text prompt>" [--seed <int>] --out <outDir>

  # Optional UGC & Digital Marketing Production Engine (reuses existing 3D asset + motion graphics):
  node bin/evolution.mjs ugc --asset <evolutionOutDir> --campaign <campaign.json> --out <ugcOutDir>

  # Scientific & Engineering Computation (SymPy + Pint):
  node bin/evolution.mjs science --asset <evolutionOutDir>

  # Automatic Browser Runtime Examination (Playwright, Aura Autopilot principles):
  node bin/evolution.mjs examine --asset <evolutionOutDir>

  # Solnik Genie (MCR-0150) — 100% Offline Natural-Language Manufacturing Orchestrator:
  node bin/evolution.mjs genie --ask "<founder instruction>" [--speak] [--dry-run]

  # Universal File & Media Processing Department (PDF, Image, BG Removal, Audio, Video Frames, Batch, GLB):
  node bin/evolution.mjs media <op> [args...]   (e.g. batch --manifest designs/media_batch_provadia_proof.json)

  # Research & Knowledge Intelligence Department (SQLite FTS5 BM25, Knowledge Graph, Contradictions, Opportunities):
  node bin/evolution.mjs research index --corpus designs/research_corpus_provadia.json
  node bin/evolution.mjs research query --db out/research_kb/provadia_knowledge.sqlite --q "<query>"

  # Manufacturing Coordination, AI Army & MIOS Workers (RuFlo-Inspired, House-Controlled SQLite WAL + Delivery Ledger):
  node bin/evolution.mjs coordinate run --manifest designs/manufacturing_workflow_provadia_coin.json
  node bin/evolution.mjs coordinate status | memory-put | memory-search | ledger-verify | security-selftest | report

  # Local CPU AI Inference (MIT llama.cpp mmap + Apache-2.0 Q4_K_M GGUF, $0.00 offline, hardware RAM guard):
  node bin/evolution.mjs llm status | benchmark | ask --prompt "<instruction>"

  # Spatial Intelligence & Visual Inspection Engine (Visual Command Registry, 9-View Sheet, /xray, /cutaway, /blueprint):
  node bin/evolution.mjs visual build [--blueprint designs/spatial_observatory_orrery.json] [--out out/spatial_inspector_armillary]
  node bin/evolution.mjs visual commands

  # Procedural Digital Civilization Generator (Extends Living Architecture Factory — Terrain, Streets, Districts, Sky-Tram, Day-Night):
  node bin/evolution.mjs civilization build [--prompt "<text>"] [--seed 2026] [--choice "The Celestial Residence"] [--out out/provadia_civilization_district]
  node bin/evolution.mjs civilization examine [--asset out/provadia_civilization_district]

  # Free Intelligence Integration & Intelligent Free AI Routing v2.0 (SovereignLocal4683 Free-Only Conduit × SOLNIK INSIDE × All 29 Worlds, $0.00 Lock):
  node bin/evolution.mjs free-ai status | health | queue | verify | review | route [--task software_design]

  # Live Solnik LCIA/FCES v1.1 Bridge (Preserves Existing Hosted Brain MCR-0150 & Product #501 Pattern, Zero Metered Calls):
  node bin/evolution.mjs solnik-bridge manifest | verify

  # Civilization Manufacturing Foundation (29-World Register, Commercial Factory, Living Mint/Umbrella, FVR-24 BNS, Living Heart, Proofs A/B/C):
  node bin/evolution.mjs foundation register | proofs

  # Living Signature Gateway (Isolated Next-Gen provadiacoin.com 31-Layer Living Coin Prototype + Controlled Evolution):
  node bin/evolution.mjs living-site build | examine

  # Cinematic Production Connector (Provider-Independent Archive, Frame Pairs, support@provadiacoin.com Staging, 100% Offline):
  node bin/evolution.mjs cinema-connector status | verify [--source <dir1,dir2>] [--meta <metadata.json>]

  # SovereignLocal4680 Intelligence Integration (Official Local & Cloud Adapter, Tool Sandboxes, Hard Budget Ceilings, Free Fallback):
  node bin/evolution.mjs sovereignlocal4680 status | tools | verify

  # Universal Skills Library v2.0 (Open Agent Skills AAIF — OpenAI Codex, Claude Code, Gemini CLI, Antigravity, Grok, DeepSeek, SovereignLocal4680 & 27 PROVADIA Skills):
  node bin/evolution.mjs skills list | ecosystems | export-provider --ecosystem <id> | inspect --dir <skillDir> | verify | catalog

  # Durable Master Task Register (Permanent Task Continuity — Zero Silent Cancellations):
  node bin/evolution.mjs tasks list | add --instruction "<order>" | report | verify

  # Native Antigravity Engineering SDK Integration (Apache-2.0 Optional Adapter, Bounded Sandbox, 23 Permanent Skills):
  node bin/evolution.mjs antigravity status | probe | verify

  # Universal Technology Library (12 Organizations, Reusable Adapters, License/Hardware Audit, Linked to Skills):
  node bin/evolution.mjs tech list | hardware | catalog | verify

  # Independent GLB inspection:
  node bin/evolution.mjs inspect-glb --glb <model.glb>
`);
}

async function main() {
  const { cmd, opts } = parseArgs(process.argv.slice(2));

  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    process.exit(0);
  }

  if (cmd === 'inspect-glb') {
    if (!opts.glb) {
      console.error('Error: --glb <path> is required');
      process.exit(1);
    }
    const info = inspectGlb(path.resolve(opts.glb));
    console.log(JSON.stringify(info, null, 2));
    process.exit(0);
  }

  if (cmd === 'queue') {
    const sub = process.argv[3] || 'verify';
    if (sub === 'intelligence') {
      console.log(JSON.stringify({ command: 'queue intelligence', ...inspectUnifiedIntelligenceInfrastructure() }, null, 2));
      process.exit(0);
    }
    if (sub === 'reconcile') {
      const res = buildHistoricalReconciliationPackage();
      console.log(JSON.stringify({ command: 'queue reconcile', outPath: res.outPath, systemsReconciled: res.payload.historical11SystemsReconciled.length }, null, 2));
      process.exit(0);
    }
    if (sub === 'verify') {
      const res = runPermanentCompletionQueueVerification();
      console.log(JSON.stringify({
        command: 'queue verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveExternalCallsMade: res.evidence.liveExternalCallsMade,
        realSpendUsd: res.evidence.realSpendUsd,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.evidencePath,
        reconciliationPath: res.reconciliationPath,
        intelligencePath: res.intelligencePath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown queue subcommand "${sub}". Use: intelligence | reconcile | verify`);
    process.exit(1);
  }

  if (cmd === 'social') {
    const sub = process.argv[3] || 'platforms';
    if (sub === 'verify') {
      const res = await runSocialMediaUniverseVerification();
      console.log(JSON.stringify({
        command: 'social verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveExternalCallsMade: res.evidence.liveExternalCallsMade,
        liveSocialPostsPublished: res.evidence.liveSocialPostsPublished,
        realSpendUsd: res.evidence.realSpendUsd,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.evidencePath,
        matrixPath: res.matrixPath,
        rendersToVisuallyInspect: res.evidence.rendersToVisuallyInspect,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    if (sub === 'build') {
      console.log(JSON.stringify({ command: 'social build', ...buildSocialUniverseExperience() }, null, 2));
      process.exit(0);
    }
    const eng = new ProvadiaSocialMediaEngine();
    try {
      eng.syncPlatforms();
      const exp = eng.exportPlatformMatrix();
      console.log(JSON.stringify({ command: 'social platforms', outPath: exp.outPath, summary: exp.payload.summary }, null, 2));
    } finally {
      eng.close();
    }
    process.exit(0);
  }

  if (cmd === 'brain') {
    const sub = process.argv[3] || 'status';
    const bOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { bOpts[k] = nxt; i++; } else { bOpts[k] = true; }
      }
    }
    if (sub === 'verify') {
      const res = runProvadiaLivingBrainVerification();
      console.log(JSON.stringify({
        command: 'brain verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveExternalCallsMade: res.evidence.liveExternalCallsMade,
        realSpendUsd: res.evidence.realSpendUsd,
        totalDurationMs: res.evidence.totalDurationMs,
        brainCounts: res.evidence.brainStatus.counts,
        evidencePath: res.evidencePath,
        decisionPath: res.decisionPath,
        backupPath: res.backup.snapshotPath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    const brain = new ProvadiaLivingBrain();
    try {
      if (sub === 'sync') {
        console.log(JSON.stringify({ command: 'brain sync', ...brain.syncCivilizationMemory() }, null, 2));
      } else if (sub === 'query') {
        brain.syncCivilizationMemory();
        console.log(JSON.stringify({ command: 'brain query', query: bOpts.q || '', results: brain.queryKnowledge({ query: bOpts.q || '' }) }, null, 2));
      } else if (sub === 'world') {
        brain.syncCivilizationMemory();
        console.log(JSON.stringify({ command: 'brain world', ...brain.queryAsWorld(bOpts.id || 'W01_THE_ETERNAL_ARCHIVE', bOpts.q || 'PROVADIA') }, null, 2));
      } else if (sub === 'decide') {
        brain.syncCivilizationMemory();
        console.log(JSON.stringify({ command: 'brain decide', ...brain.runDecisionSupportAnalysis() }, null, 2));
      } else if (sub === 'backup') {
        brain.syncCivilizationMemory();
        console.log(JSON.stringify({ command: 'brain backup', ...brain.createVerifiedBackup() }, null, 2));
      } else {
        console.log(JSON.stringify({ command: 'brain status', ...brain.getStatus(), integrity: brain.verifyIntegrity() }, null, 2));
      }
    } finally {
      brain.close();
    }
    process.exit(0);
  }

  if (cmd === 'app') {
    const sub = process.argv[3] || 'evaluate';
    if (sub === 'evaluate') {
      console.log(JSON.stringify(buildArchitectureEvaluationReport(), null, 2));
      process.exit(0);
    }
    if (sub === 'build') {
      const res = buildAllCrossPlatformApps();
      console.log(JSON.stringify({
        command: 'app build',
        ok: res.ok,
        architectureEvaluation: res.archPath,
        provadiaManifest: res.provadiaApp.manifestPath,
        evolutionManifest: res.evolutionApp.manifestPath,
        chronometerManifest: res.chronometerApp.manifestPath,
      }, null, 2));
      process.exit(res.ok ? 0 : 1);
    }
    if (sub === 'verify') {
      const res = await runCrossPlatformAppVerification();
      console.log(JSON.stringify({
        command: 'app verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveExternalCallsMade: res.evidence.liveExternalCallsMade,
        realSpendUsd: res.evidence.realSpendUsd,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.evidencePath,
        rendersToVisuallyInspect: res.evidence.rendersToVisuallyInspect,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown app subcommand "${sub}". Use: evaluate | build | verify`);
    process.exit(1);
  }

  if (cmd === 'global') {
    const sub = process.argv[3] || 'status';
    if (sub === 'status') {
      console.log(JSON.stringify({
        command: 'global status',
        engineVersion: GLOBAL_INTEGRATION_ENGINE_VERSION,
        hardware: inspectLocalBenchHardware(),
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'run') {
      const res = await runGlobalIntegrationPipeline();
      console.log(JSON.stringify({
        command: 'global run',
        ok: res.ok,
        manifestPath: res.manifestPath,
        totalDurationMs: res.summary.totalDurationMs,
        liveExternalCallsMade: res.summary.liveExternalCallsMade,
        realSpendUsd: res.summary.realSpendUsd,
        renders: res.renders,
      }, null, 2));
      process.exit(res.ok ? 0 : 1);
    }
    if (sub === 'verify') {
      const res = await runGlobalIntegrationVerification();
      console.log(JSON.stringify({
        command: 'global verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveExternalCallsMade: res.evidence.liveExternalCallsMade,
        realSpendUsd: res.evidence.realSpendUsd,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.evidencePath,
        rendersToVisuallyInspect: res.evidence.rendersToVisuallyInspect,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown global subcommand "${sub}". Use: status | run | verify`);
    process.exit(1);
  }

  if (cmd === 'tech') {
    const sub = process.argv[3] || 'list';
    if (sub === 'hardware') {
      console.log(JSON.stringify({ command: 'tech hardware', ...inspectLocalBenchHardware() }, null, 2));
      process.exit(0);
    }
    if (sub === 'verify') {
      const res = await runUniversalTechnologyVerification();
      console.log(JSON.stringify({
        command: 'tech verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveExternalCallsMade: res.evidence.liveExternalCallsMade,
        realSpendUsd: res.evidence.realSpendUsd,
        catalogSummary: res.evidence.catalogSummary,
        catalogPath: res.catalogPath,
        evidencePath: res.evidencePath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    const lib = new UniversalTechnologyLibrary();
    try {
      lib.syncRegistry();
      if (sub === 'catalog') {
        const exp = lib.exportCatalog();
        console.log(JSON.stringify({ command: 'tech catalog', outPath: exp.outPath, summary: exp.catalog.summary }, null, 2));
      } else {
        const list = lib.listTechnologies();
        console.log(JSON.stringify({ command: 'tech list', count: list.length, technologies: list }, null, 2));
      }
    } finally {
      lib.close();
    }
    process.exit(0);
  }

  if (cmd === 'antigravity') {
    const sub = process.argv[3] || 'status';
    if (sub === 'probe') {
      console.log(JSON.stringify(probeOfficialAntigravitySdk(), null, 2));
      process.exit(0);
    }
    if (sub === 'status') {
      const adapter = new AntigravityEngineeringAdapter({ allowLiveSdkCloud: false });
      try {
        console.log(JSON.stringify({ command: 'antigravity status', ...adapter.getStatus() }, null, 2));
      } finally {
        adapter.close();
      }
      process.exit(0);
    }
    if (sub === 'verify') {
      const res = await runAntigravitySdkVerification();
      console.log(JSON.stringify({
        command: 'antigravity verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        sdkInstalled: res.evidence.sdkProbe.sdkInstalled,
        executionMode: res.evidence.sdkProbe.executionMode,
        liveCloudCallsMade: res.evidence.liveCloudCallsMade,
        realSpendUsd: res.evidence.realSpendUsd,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.evidencePath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown antigravity subcommand "${sub}". Use: status | probe | verify`);
    process.exit(1);
  }

  if (cmd === 'tasks') {
    const sub = process.argv[3] || 'list';
    const tOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { tOpts[k] = nxt; i++; } else { tOpts[k] = true; }
      }
    }
    if (sub === 'verify') {
      const res = await runMasterTaskRegisterVerification();
      console.log(JSON.stringify({
        command: 'tasks verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        registerSummary: res.evidence.registerSummary,
        jsonPath: res.jsonPath,
        mdPath: res.mdPath,
        evidencePath: res.evidencePath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    const reg = new MasterTaskRegister();
    try {
      if (reg.listTasks().length === 0) reg.seedRecoveredHistoricalTasks();
      if (sub === 'add') {
        const res = reg.enqueueNewFounderOrder({ originalInstruction: tOpts.instruction || '', assignedWorker: tOpts.worker || 'EVOLUTION_CORE' });
        console.log(JSON.stringify({ command: 'tasks add', ...res }, null, 2));
        process.exit(res.ok ? 0 : 1);
      }
      if (sub === 'report') {
        const exp = reg.exportRecoveryReports();
        console.log(JSON.stringify({ command: 'tasks report', summary: exp.payload.summary, jsonPath: exp.jsonPath, mdPath: exp.mdPath }, null, 2));
        process.exit(0);
      }
      const list = reg.listTasks({ status: tOpts.status || null });
      console.log(JSON.stringify({ command: 'tasks list', count: list.length, tasks: list }, null, 2));
    } finally {
      reg.close();
    }
    process.exit(0);
  }

  if (cmd === 'sovereignlocal4680') {
    const sub = process.argv[3] || 'status';
    if (sub === 'status') {
      const adapter = new SovereignLocal4680IntelligenceAdapter({ allowLiveCloud: false, allowLiveLocal: false });
      try {
        console.log(JSON.stringify({ command: 'sovereignlocal4680 status', ...adapter.getStatus() }, null, 2));
      } finally {
        adapter.close();
      }
      process.exit(0);
    }
    if (sub === 'tools') {
      console.log(JSON.stringify({ command: 'sovereignlocal4680 tools', count: Object.keys(SUPPORTED_ENGINEERING_TOOLS).length, tools: SUPPORTED_ENGINEERING_TOOLS }, null, 2));
      process.exit(0);
    }
    if (sub === 'verify') {
      const res = await runSovereignLocal4680IntelligenceVerification();
      console.log(JSON.stringify({
        command: 'sovereignlocal4680 verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveSovereignLocal4680CloudCallsMade: res.evidence.liveSovereignLocal4680CloudCallsMade,
        liveHostingerServicesTouched: res.evidence.liveHostingerServicesTouched,
        realSpendUsd: res.evidence.realSpendUsd,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.jsonPath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown sovereignlocal4680 subcommand "${sub}". Use: status | tools | verify`);
    process.exit(1);
  }

  if (cmd === 'skills') {
    const sub = process.argv[3] || 'list';
    const sOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { sOpts[k] = nxt; i++; } else { sOpts[k] = true; }
      }
    }
    if (sub === 'ecosystems') {
      console.log(JSON.stringify({ command: 'skills ecosystems', count: Object.keys(OFFICIAL_ECOSYSTEM_SURVEY).length, ecosystems: OFFICIAL_ECOSYSTEM_SURVEY }, null, 2));
      process.exit(0);
    }
    if (sub === 'export-provider') {
      const lib = new UniversalSkillsLibrary();
      try {
        lib.syncHouseSkills({ autoActivate: true });
        console.log(JSON.stringify(lib.exportProviderSkillIndex(sOpts.ecosystem || 'openai_codex'), null, 2));
      } finally {
        lib.close();
      }
      process.exit(0);
    }
    if (sub === 'inspect') {
      if (!sOpts.dir) {
        console.error('Error: --dir <skillDir> is required');
        process.exit(1);
      }
      console.log(JSON.stringify(inspectSkillPackage(sOpts.dir, { origin: sOpts.origin || 'THIRD_PARTY' }), null, 2));
      process.exit(0);
    }
    if (sub === 'list' || sub === 'catalog') {
      const lib = new UniversalSkillsLibrary();
      try {
        lib.syncHouseSkills({ autoActivate: true });
        if (sub === 'catalog') {
          const exp = lib.exportCatalog();
          console.log(JSON.stringify({ command: 'skills catalog', outPath: exp.outPath, summary: exp.catalog.summary }, null, 2));
        } else {
          const list = lib.listSkills({ status: sOpts.status || null, domain: sOpts.domain || null, provider: sOpts.provider || null });
          console.log(JSON.stringify({ command: 'skills list', count: list.length, skills: list }, null, 2));
        }
      } finally {
        lib.close();
      }
      process.exit(0);
    }
    if (sub === 'verify') {
      const res = await runUniversalSkillsVerification();
      console.log(JSON.stringify({
        command: 'skills verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        externalNetworkCallsMade: res.evidence.externalNetworkCallsMade,
        thirdPartyScriptsAutoExecuted: res.evidence.thirdPartyScriptsAutoExecuted,
        catalogSummary: res.evidence.catalogSummary,
        catalogPath: res.catalogPath,
        evidencePath: res.evidencePath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown skills subcommand "${sub}". Use: list | inspect | catalog | verify`);
    process.exit(1);
  }

  if (cmd === 'cinema-connector') {
    const sub = process.argv[3] || 'status';
    const cOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { cOpts[k] = nxt; i++; } else { cOpts[k] = true; }
      }
    }
    if (sub === 'status') {
      console.log(JSON.stringify({
        command: 'cinema-connector status',
        policy: ACCOUNT_GOVERNANCE_POLICY,
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'verify') {
      const sourceDirs = cOpts.source
        ? String(cOpts.source).split(',').map((s) => s.trim()).filter(Boolean)
        : undefined;
      const res = await runCinematicConnectorVerification({
        ...(sourceDirs ? { sourceDirs } : {}),
        ...(cOpts['archive-root'] ? { archiveRoot: cOpts['archive-root'] } : {}),
        metadataJsonPath: cOpts.meta || null,
        outDir: cOpts.out || undefined,
      });
      console.log(JSON.stringify({
        command: 'cinema-connector verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        verifiedAssetCount: res.evidence.summary.verifiedAssetCount,
        totalVerifiedBytes: res.evidence.summary.totalVerifiedBytes,
        byFormat: res.evidence.summary.byFormat,
        framePairCount: res.evidence.summary.framePairCount,
        creditsConsumed: res.evidence.creditsConsumed,
        offlineIndependenceProven: res.evidence.offlineIndependenceProven,
        manifestPath: res.manifestPath,
        evidencePath: res.evidencePath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown cinema-connector subcommand "${sub}". Use: status | verify`);
    process.exit(1);
  }

  if (cmd === 'living-site') {
    const sub = process.argv[3] || 'build';
    if (sub === 'build') {
      const res = await manufactureLivingGateway();
      console.log(JSON.stringify({
        command: 'living-site build',
        outDir: res.outDir,
        viewerPath: res.viewerPath,
        livingCoinGlb: res.manifest.glbs.livingCoin31,
        instrumentGlb: res.manifest.glbs.observatoryInstrument,
        founderSourceTexture: res.manifest.founderFlowOriginalsUsed.sourceImage,
        governanceAllPassed: res.manifest.governanceVerification.allPassed,
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'examine') {
      const rep = await examineLivingGateway('out/provadia_living_gateway', { recordVideo: true });
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.allProbesPassed ? 0 : 1);
    }
    console.error(`Unknown living-site subcommand "${sub}". Use: build | examine`);
    process.exit(1);
  }

  if (cmd === 'foundation') {
    const sub = process.argv[3] || 'register';
    if (sub === 'register') {
      console.log(JSON.stringify({
        command: 'foundation register',
        worldCount: CANONICAL_29_WORLDS.length,
        serviceCount: REGISTERED_COMMERCIAL_SERVICES.length,
        worlds: CANONICAL_29_WORLDS,
        services: REGISTERED_COMMERCIAL_SERVICES,
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'proofs') {
      const res = await runFoundationIntegratedProofs();
      console.log(JSON.stringify({
        command: 'foundation proofs',
        allProofsPassed: res.masterEvidence.allProofsPassed,
        proofA: res.masterEvidence.proofA_CommercialManufacturing.passed,
        proofB: res.masterEvidence.proofB_BlockchainNervousSystem.passed,
        proofC: res.masterEvidence.proofC_WalkableDigitalCity.passed,
        livingHeartValid: res.masterEvidence.livingHeartVerification.hashChain.valid,
        livingHeartEvents: res.masterEvidence.livingHeartVerification.hashChain.count,
        totalDurationMs: res.masterEvidence.totalDurationMs,
        evidencePath: res.evidencePath,
        registerPath: res.registerPath,
      }, null, 2));
      process.exit(res.masterEvidence.allProofsPassed ? 0 : 1);
    }
    console.error(`Unknown foundation subcommand "${sub}". Use: register | proofs`);
    process.exit(1);
  }

  if (cmd === 'solnik-bridge') {
    const sub = process.argv[3] || 'manifest';
    if (sub === 'manifest') {
      console.log(JSON.stringify(LIVE_SOLNIK_CANONICAL_MANIFEST, null, 2));
      process.exit(0);
    }
    if (sub === 'verify') {
      const res = await runLiveSolnikBridgeVerification();
      console.log(JSON.stringify({
        command: 'solnik-bridge verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveHostingerServicesTouched: res.evidence.liveHostingerServicesTouched,
        liveMeteredCallsMade: res.evidence.liveMeteredCallsMade,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.jsonPath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown solnik-bridge subcommand "${sub}". Use: manifest | verify`);
    process.exit(1);
  }

  if (cmd === 'free-ai') {
    const sub = process.argv[3] || 'status';
    const fOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { fOpts[k] = nxt; i++; } else { fOpts[k] = true; }
      }
    }
    if (sub === 'route') {
      console.log(JSON.stringify(selectFreeModelForTask(fOpts.task || 'solnik_orchestration'), null, 2));
      process.exit(0);
    }
    if (sub === 'status') {
      const conduit = new SovereignLocal4683FreeConduit({ allowLiveProvider: false });
      try {
        console.log(JSON.stringify(conduit.getStatus(), null, 2));
      } finally {
        conduit.close();
      }
      process.exit(0);
    }
    if (sub === 'health') {
      const conduit = new SovereignLocal4683FreeConduit({ allowLiveProvider: false });
      try {
        console.log(JSON.stringify({ command: 'free-ai health', models: conduit.getModelHealthTable() }, null, 2));
      } finally {
        conduit.close();
      }
      process.exit(0);
    }
    if (sub === 'queue') {
      const conduit = new SovereignLocal4683FreeConduit({ allowLiveProvider: false });
      try {
        const rec = conduit.recoverInterruptedTasks();
        console.log(JSON.stringify({ command: 'free-ai queue', recoveredInterrupted: rec, tasks: conduit.getPersistentTasks() }, null, 2));
      } finally {
        conduit.close();
      }
      process.exit(0);
    }
    if (sub === 'review') {
      const conduit = new SovereignLocal4683FreeConduit({ allowLiveProvider: false });
      try {
        const rev = await conduit.reviewManufacturingArtifacts();
        console.log(JSON.stringify(rev, null, 2));
      } finally {
        conduit.close();
      }
      process.exit(0);
    }
    if (sub === 'verify') {
      const res = await runFreeIntelligenceVerification();
      console.log(JSON.stringify({
        command: 'free-ai verify',
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        liveProviderCallsMade: res.evidence.liveProviderCallsMade,
        liveCredentialsUsed: res.evidence.liveCredentialsUsed,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.jsonPath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    console.error(`Unknown free-ai subcommand "${sub}". Use: status | verify | review | route`);
    process.exit(1);
  }

  if (cmd === 'civilization') {
    const sub = process.argv[3] || 'build';
    const cvOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { cvOpts[k] = nxt; i++; } else { cvOpts[k] = true; }
      }
    }
    if (sub === 'build') {
      const res = await manufactureProceduralCivilization({
        prompt: cvOpts.prompt || undefined,
        seed: cvOpts.seed ? Number(cvOpts.seed) : 2026,
        wa13HomeChoice: cvOpts.choice || 'The Celestial Residence',
        stylePreset: cvOpts.style || 'aegean_ivory_gold',
        overridesPath: cvOpts.overrides || null,
        outDir: cvOpts.out || 'out/provadia_civilization_district',
      });
      console.log(JSON.stringify({
        command: 'civilization build',
        outDir: res.outDir,
        seed: res.civManifest.cityPlan.seed,
        districts: res.civManifest.cityPlan.districts.length,
        parcels: res.civManifest.cityPlan.districts.reduce((a, d) => a + d.parcels.length, 0),
        roadConnected: res.civManifest.cityPlan.roadGraph.connectivity.connected,
        lod0Bytes: res.civManifest.glb.lod0.bytes,
        lod1Bytes: res.civManifest.glb.lod1.bytes,
        lod1SavingsPercent: res.civManifest.glb.lod1.savingsPercent,
        sovereignShieldPassed: res.civManifest.sovereignShieldVerification.allGovernanceChecksPassed,
        viewerPath: res.viewerPath,
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'examine') {
      const rep = await examineProceduralCivilization(cvOpts.asset || 'out/provadia_civilization_district', {
        recordVideo: cvOpts['no-video'] ? false : true,
      });
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.allProbesPassed ? 0 : 1);
    }
    console.error(`Unknown civilization subcommand "${sub}". Use: build | examine`);
    process.exit(1);
  }

  if (cmd === 'visual') {
    const sub = process.argv[3] || 'build';
    const vOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { vOpts[k] = nxt; i++; } else { vOpts[k] = true; }
      }
    }
    if (sub === 'commands') {
      console.log(JSON.stringify({ command: 'visual commands', count: VISUAL_COMMANDS.length, commands: VISUAL_COMMANDS }, null, 2));
      process.exit(0);
    }
    if (sub === 'build') {
      const res = await manufactureVisualInspector({
        blueprintPath: vOpts.blueprint || 'designs/spatial_observatory_orrery.json',
        outDir: vOpts.out || 'out/spatial_inspector_armillary',
      });
      const p7 = res.report.probes.find((p) => p.id === 'probe_07_exact_mechanical_reassembly_and_fps')?.metrics || {};
      console.log(JSON.stringify({
        command: 'visual build',
        outDir: res.outDir,
        inspectorPath: res.inspectorPath,
        sheetPath: res.report.technicalReferenceSheet?.path || null,
        reportPath: res.reportPath,
        allProbesPassed: res.report.allProbesPassed,
        passedCount: res.report.passedCount,
        totalProbes: res.report.totalProbes,
        viewsGenerated: res.report.nineReferenceViews?.length ?? 0,
        averageFps: p7.averageFps ?? null,
        maxReturnErrorMeters: p7.maxReturnErrorMeters ?? null,
      }, null, 2));
      process.exit(res.report.allProbesPassed ? 0 : 1);
    }
    console.error(`Unknown visual subcommand "${sub}". Use: build | commands`);
    process.exit(1);
  }

  if (cmd === 'shield') {
    const sub = process.argv[3] || 'verify';
    if (sub === 'verify') {
      const res = runSovereignShieldVerification();
      console.log(JSON.stringify({
        command: 'shield verify',
        governedBy: res.evidence.governedBy,
        allTestsPassed: res.evidence.allTestsPassed,
        passedCount: res.evidence.passedCount,
        totalTests: res.evidence.totalTests,
        totalDurationMs: res.evidence.totalDurationMs,
        evidencePath: res.jsonPath,
        threatModelPath: res.mdPath,
      }, null, 2));
      process.exit(res.evidence.allTestsPassed ? 0 : 1);
    }
    if (sub === 'build-3d') {
      const res = manufactureSpatialArtifact({
        blueprintPath: 'designs/spatial_sovereign_shield_w29.json',
        outDir: 'out/sovereign_shield_3d',
      });
      console.log(JSON.stringify({ command: 'shield build-3d', outDir: res.outDir, glb: res.manifest.glb, viewerPath: res.viewerPath }, null, 2));
      process.exit(0);
    }
    if (sub === 'examine-3d') {
      const rep = await examineSpatialArtifact('out/sovereign_shield_3d', { recordVideo: true });
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.allProbesPassed ? 0 : 1);
    }
    console.error(`Unknown shield subcommand "${sub}". Use: verify | build-3d | examine-3d`);
    process.exit(1);
  }

  if (cmd === 'cinematic') {
    const sub = process.argv[3] || 'build';
    const cOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { cOpts[k] = nxt; i++; } else { cOpts[k] = true; }
      }
    }
    if (sub === 'build') {
      const res = await manufactureCinematicInstrument({
        blueprintPath: cOpts.blueprint || 'designs/spatial_provadia_coin_vault.json',
        outDir: cOpts.out || 'out/cinematic_provadia_coin',
        fps: Number(cOpts.fps || 30),
        frameCount: Number(cOpts.frames || 90),
      });
      console.log(JSON.stringify({
        command: 'cinematic build',
        outDir: res.outDir,
        cinematicPath: res.cinematicPath,
        realtime3dPath: res.realtime3dPath,
        fps: res.framesManifest.fps,
        frameCount: res.framesManifest.frameCount,
        totalFrameSequenceBytes: res.framesManifest.totalFrameSequenceBytes,
        references: res.framesManifest.references,
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'examine') {
      const rep = await examineCinematicInstrument(cOpts.asset || 'out/cinematic_provadia_coin');
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.allProbesPassed ? 0 : 1);
    }
    console.error(`Unknown cinematic subcommand "${sub}". Use: build | examine`);
    process.exit(1);
  }

  if (cmd === 'architecture') {
    const sub = process.argv[3] || 'build';
    const aOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { aOpts[k] = nxt; i++; } else { aOpts[k] = true; }
      }
    }
    if (sub === 'build') {
      const outDir = aOpts.out || 'out/celestial_residence';
      const res = await manufactureLivingArchitecture({
        prompt: aOpts.prompt || undefined,
        residenceChoice: aOpts.choice || 'The Celestial Residence',
        outDir,
      });
      console.log(JSON.stringify({
        command: 'architecture build',
        outDir: res.outDir,
        residenceChoice: res.archManifest.constitutionalCompliance.freePersonalHomeChoice,
        glb: res.archManifest.glb,
        componentCount: res.archManifest.components.length,
        viewerPath: res.viewerPath,
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'examine') {
      const rep = await examineLivingArchitecture(aOpts.asset || 'out/celestial_residence', {
        recordVideo: aOpts['no-video'] ? false : true,
      });
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.allProbesPassed ? 0 : 1);
    }
    console.error(`Unknown architecture subcommand "${sub}". Use: build | examine`);
    process.exit(1);
  }

  if (cmd === 'spatial') {
    const sub = process.argv[3] || 'build';
    const sOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { sOpts[k] = nxt; i++; } else { sOpts[k] = true; }
      }
    }
    if (sub === 'build') {
      const blueprintPath = sOpts.blueprint || 'designs/spatial_provadia_coin_vault.json';
      const outDir = sOpts.out || 'out/spatial_provadia_coin_vault';
      const res = manufactureSpatialArtifact({ blueprintPath, outDir });
      console.log(JSON.stringify({
        command: 'spatial build',
        blueprintId: res.manifest.blueprintId,
        outDir: res.outDir,
        glb: res.manifest.glb,
        zeroDashboardChrome: res.manifest.zeroDashboardChrome,
        partCount: res.manifest.parts.length,
        viewerPath: res.viewerPath,
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'examine') {
      const rep = await examineSpatialArtifact(sOpts.asset || 'out/spatial_provadia_coin_vault', {
        recordVideo: sOpts['no-video'] ? false : true,
      });
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.allProbesPassed ? 0 : 1);
    }
    console.error(`Unknown spatial subcommand "${sub}". Use: build | examine`);
    process.exit(1);
  }

  if (cmd === 'character') {
    const sub = process.argv[3] || 'build';
    const cOpts = {};
    for (let i = 4; i < process.argv.length; i++) {
      const a = process.argv[i];
      if (a.startsWith('--')) {
        const k = a.slice(2);
        const nxt = process.argv[i + 1];
        if (nxt && !nxt.startsWith('--')) { cOpts[k] = nxt; i++; } else { cOpts[k] = true; }
      }
    }
    if (sub === 'build') {
      const outDir = cOpts.out || 'out/solnik_rigged_character';
      const res = buildRiggedCharacter({
        prompt: cOpts.prompt || undefined,
        imagePath: cOpts.image || null,
        spokenLine: cOpts.speak || undefined,
        outDir,
      });
      console.log(JSON.stringify({
        command: 'character build',
        outDir: res.outDir,
        glb: res.rigManifest.glb,
        separableArmorCount: res.rigManifest.separableAssemblies.length,
        solnikSpeech: {
          wavFile: res.rigManifest.solnikSpeech.wavFile,
          durationSec: res.rigManifest.solnikSpeech.durationSec,
          dbfs: res.rigManifest.solnikSpeech.dbfs,
          soundGatePassed: res.rigManifest.solnikSpeech.soundGatePassed,
          visemeCount: res.rigManifest.solnikSpeech.visemeCount,
        },
        viewerPath: res.viewerPath,
      }, null, 2));
      process.exit(0);
    }
    if (sub === 'examine') {
      const rep = await examineRiggedCharacter(cOpts.asset || 'out/solnik_rigged_character');
      console.log(JSON.stringify(rep, null, 2));
      process.exit(rep.allProbesPassed ? 0 : 1);
    }
    console.error(`Unknown character subcommand "${sub}". Use: build | examine`);
    process.exit(1);
  }

  if (cmd === 'llm') {
    const llmArgs = process.argv.slice(3);
    const res = runLlmCli(llmArgs.length ? llmArgs : ['status']);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok === false ? 1 : 0);
  }

  if (cmd === 'coordinate') {
    const coordArgs = process.argv.slice(3);
    const res = await runCoordinateCli(coordArgs.length ? coordArgs : ['status']);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.allSucceeded === false || res.allPassed === false ? 1 : 0);
  }

  if (cmd === 'research') {
    const researchArgs = process.argv.slice(3);
    if (researchArgs.length === 0) {
      console.error('Error: research subcommand required (index --corpus <json> | query --db <sqlite> --q "<query>")');
      process.exit(1);
    }
    const res = runResearchTool(researchArgs);
    console.log(JSON.stringify(res, null, 2));
    process.exit(0);
  }

  if (cmd === 'media') {
    const mediaArgs = process.argv.slice(3);
    if (mediaArgs.length === 0) {
      console.error('Error: media subcommand required (img-remove-bg, img-compress, pdf-create-from-images, pdf-merge, pdf-split, pdf-compress, pdf-extract-text, data-convert, audio-normalize, video-extract-frames, marketing-pack, glb-optimize, batch)');
      process.exit(1);
    }
    const res = await runMediaTool(mediaArgs);
    console.log(JSON.stringify(res, null, 2));
    process.exit(0);
  }

  if (cmd === 'genie') {
    if (!opts.ask) {
      console.error('Error: --ask "<instruction>" is required for genie');
      process.exit(1);
    }
    const { sessionRecord, sessionPath } = await runSolnikGenieSession({
      ask: String(opts.ask),
      speak: Boolean(opts.speak),
      dryRun: Boolean(opts['dry-run']),
    });
    console.log(JSON.stringify({
      sessionId: sessionRecord.sessionId,
      canonicalForm: sessionRecord.identity.canonicalForm,
      reasoningMode: sessionRecord.reasoningMode,
      allSucceeded: sessionRecord.allSucceeded,
      stepsExecuted: sessionRecord.executionLog.map((s) => ({ id: s.id, status: s.status, durationMs: s.durationMs })),
      solnikReply: sessionRecord.solnikReply,
      voiceOutput: sessionRecord.voiceOutput,
      sessionLedgerPath: sessionPath,
    }, null, 2));
    process.exit(sessionRecord.allSucceeded ? 0 : 1);
  }

  if (cmd === 'science') {
    if (!opts.asset) {
      console.error('Error: --asset <dir> is required');
      process.exit(1);
    }
    const res = runScientificValidation(opts.asset);
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.allChecksPassed ? 0 : 1);
  }

  if (cmd === 'examine') {
    if (!opts.asset) {
      console.error('Error: --asset <dir> is required');
      process.exit(1);
    }
    const rep = await runAutomaticExamination(opts.asset);
    console.log(JSON.stringify(rep, null, 2));
    process.exit(rep.allProbesPassed ? 0 : 1);
  }

  if (cmd === 'ugc') {
    if (!opts.asset || !opts.campaign || !opts.out) {
      console.error('Error: --asset <dir>, --campaign <json>, and --out <dir> are required for ugc');
      process.exit(1);
    }
    const t0 = Date.now();
    console.log(`[EVOLUTION UGC] Building optional marketing studio from ${opts.asset}`);
    const project = runUgcProductionEngine({
      assetDir: opts.asset,
      campaignPath: opts.campaign,
      outDir: opts.out,
    });
    const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
    console.log(`[EVOLUTION UGC] DONE in ${elapsed}s`);
    console.log(`  Output Dir : ${path.resolve(opts.out)}`);
    console.log(`  Languages  : ${Object.keys(project.languages).join(', ')}`);
    console.log(`  Platforms  : ${project.campaign.platforms.map((p) => p.id).join(', ')}`);
    console.log(`  Studio UI  : ${path.resolve(opts.out, 'ugc_studio.html')}`);
    process.exit(0);
  }

  if (cmd === 'run') {
    if ((!opts.image && !opts.images && !opts.prompt) || !opts.out) {
      console.error('Error: one of --image, --images, or --prompt AND --out <dir> are required');
      printHelp();
      process.exit(1);
    }

    const outDir = path.resolve(opts.out);
    fs.mkdirSync(outDir, { recursive: true });

    let design = opts.design ? JSON.parse(fs.readFileSync(path.resolve(opts.design), 'utf8')) : null;
    const overrides = opts.overrides ? JSON.parse(fs.readFileSync(path.resolve(opts.overrides), 'utf8')) : null;
    const seed = opts.seed !== undefined ? Number(opts.seed) : 42;
    const preset = opts.preset || 'ancient_ceremonial';

    const t0 = Date.now();
    let activeImagePath = opts.image;
    let inputMode = 'single_image';

    if (opts.images) {
      inputMode = 'multi_image';
      const list = String(opts.images).split(',').map((s) => s.trim()).filter(Boolean);
      console.log(`[EVOLUTION] Multi-Image Input (${list.length} views)`);
      const mv = prepareMultiImageInput(list, outDir);
      activeImagePath = mv.primaryImagePath;
    } else if (opts.prompt) {
      inputMode = 'text_to_3d';
      console.log(`[EVOLUTION] Text-to-3D Synthesis: "${opts.prompt}"`);
      const t3d = prepareTextTo3DInput(String(opts.prompt), outDir, seed);
      activeImagePath = t3d.primaryImagePath;
      if (!design) design = t3d.syntheticDesign;
    }

    console.log(`[EVOLUTION] Stage 1 (Picture In · ${inputMode}): ${activeImagePath}`);
    const s1 = runStage1Ingest({
      imagePath: activeImagePath,
      outDir,
      designPath: opts.design || null,
      overridesPath: opts.overrides || null,
    });

    console.log(`[EVOLUTION] Stage 2 (True 3D Body): silhouette=${s1.job.segmentation.silhouetteClass}, seed=${seed}`);
    const s2 = runStage2Reconstruct({
      job: s1.job,
      cropped: s1.cropped,
      outDir,
      seed,
      trellisGlbPath: opts['trellis-glb'] || null,
    });

    console.log(`[EVOLUTION] Stage 3 (Structure & Separation): mode=${design ? 'design-specified' : 'auto-segmented'}`);
    const s3 = runStage3Structure({
      job: s1.job,
      pbr: s2.pbr,
      baseColorPng: s2.baseColorPng,
      normalPng: s2.normalPng,
      mrPng: s2.mrPng,
      outDir,
      design,
      overrides,
    });

    console.log(`[EVOLUTION] Stage 4 (Reversible Motion & Motion Graphics): preset=${preset}`);
    const s4 = runStage4Motion({
      partsJson: s3.partsJson,
      outDir,
      design,
      preset,
    });

    console.log('[EVOLUTION] Stage 4B (PartField/SAMPart3D-Inspired Part Hierarchy + Kinematics & Collision Audit)');
    const hierarchy = runPartIntelligence({
      modelGlbPath: s3.modelGlbPath,
      partsJson: s3.partsJson,
      outDir,
    });
    const kinematicsReport = runKinematicsAndCollision({
      partsJson: s3.partsJson,
      motionJson: s4.motionJson,
      hierarchy,
      outDir,
    });

    console.log('[EVOLUTION] Stage 4C (glTF-Transform Automatic Desktop & Mobile Optimization)');
    const optReport = await runDesktopMobileOptimization({
      modelGlbPath: s3.modelGlbPath,
      outDir,
    });

    console.log('[EVOLUTION] Stage 4D (Visual Scene / World Assembly & Reusable Export Bundle)');
    runSceneAssemblyAndExportBundle({
      job: s1.job,
      partsJson: s3.partsJson,
      hierarchy,
      kinematicsReport,
      motionJson: s4.motionJson,
      motionGraphicsJson: s4.motionGraphicsJson,
      optReport,
      outDir,
    });

    console.log('[EVOLUTION] Stage 4E (Scientific & Engineering Computation · SymPy + Pint)');
    const sciSummary = runScientificValidation(outDir);

    console.log('[EVOLUTION] Stage 5 (Web-Ready Offline Package): bundling Three.js + GSAP');
    const manifest = runStage5Package({
      job: s1.job,
      reconstruction: s2.reconstruction,
      partsJson: s3.partsJson,
      motionJson: s4.motionJson,
      motionGraphicsJson: s4.motionGraphicsJson,
      outDir,
    });

    const glbCheck = inspectGlb(s3.modelGlbPath);
    const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
    console.log(`[EVOLUTION] DONE in ${elapsed}s`);
    console.log(`  Output Dir : ${outDir}`);
    console.log(`  model.glb  : ${glbCheck.fileSizeBytes} B | desktop=${optReport.desktop.bytes} B (-${optReport.desktop.savingsPercent}%) | mobile=${optReport.mobile.bytes} B (-${optReport.mobile.savingsPercent}%)`);
    console.log(`  Assemblies : ${manifest.counts.assemblies} (zones=${hierarchy.scales.scale0_macroZones.length}, joints=${kinematicsReport.jointCount}, fullOpenCollisionFree=${kinematicsReport.collisionAudit.fullOpenCollisionFree})`);
    console.log(`  Package Sz : ${(manifest.packageSizeBytes / 1024 / 1024).toFixed(2)} MB (offline bundled)`);
    process.exit(0);
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
