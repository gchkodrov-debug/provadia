#!/usr/bin/env node
// ==============================================================================
// PROVADIA v72.0.0 — Unified Smoke & Integration Verifier for Additive Upgrades 1/5 .. 5/5
//
// Tests & Proves:
//   1. Upgrade 1/5 (`rea_software_mcp`): Static AST/Electron IPC + read-only ELF/PE/.NET BSJB/WASM
//      headers + live sandboxed Chromium DOM/API trace -> SHA-256 & RFC-6962 `AgentEnv` JSON bundle,
//      plus MCP Bus & Self-Atlas registration (`rea.*`).
//   2. Upgrade 2/5 (`video_ui_watcher`): 3-frame local showroom recording (`suite_328.html`) via
//      EVOLUTION #7 `stage_media.mjs` + `v72_organism/vision/index.mjs` -> 0 console errors, valid
//      JSON + Markdown defect report, and `triggerProvadiaDevRepairFromVideoReport` isolated repair hook.
//   3. Upgrade 3/5 (`sovereign_scrapegraph`): Local HTML -> boilerplate/password strip -> sovereign
//      local model router -> strict JSON Schema auto-repair + SSRF/robots.txt blocks -> EVOLUTION #11
//      `stage_research.mjs` SQLite WAL + FTS5 BM25 provenance insert & ranked retrieval.
//   4. Upgrade 4/5 (`ruflo_deltas`): Bolted onto read-only `ruflo_v47_cleanroom.mjs` (v47.1.0) ->
//      SQLite WAL `reasoning_bank.mjs` (`A_MEMPOISON_PLANFLIP_FIREWALL` + recurrence scoring + top-k
//      `provadia-dev` hints) + `quorum_crdt_resolver.mjs` (3-agent permutation-invariant SHA-256
//      Quorum + LWW-Element-Set CRDT merge, `MetaGate >= 95`, Founder Ed25519 approval gate).
//   5. Upgrade 5/5 (File 298 `/computer/` + Lazy MIT Media Bridges):
//      - `PROVADIA_FILE_298_COMPUTER_IN_WEBSITE_v23_0_0_rc1_STANDALONE.zip` (`18dV6BOSCUWAMpfhsXjrWDuHU4wMPQnff`)
//        & `/computer/` registered in `self_atlas.json` and `provadia-whole-organism-mcp-bus.mjs`,
//        `35/35` required offline paths, `0 B` FEATHER/LIGHT boot check verified in Headless Chromium,
//        and `$0.00/mo` sovereign local-model advisory hook verified outside VM Sandbox Wall.
//      - Lazy-loaded optional MIT media bridges (`HyperFrames`, `MoneyPrinterTurbo`, `OpenCut`) via
//        `v72_organism/evolution/src/ugc_engine.mjs` (`0` forced downloads, `$0.00/mo` burn).
// Sole Credit: "A PROVADIA Production."
// ==============================================================================

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

import {
  loadOptionalMitMediaBridgesLazy,
  stage4ValidateUgcPack,
} from '../v72_organism/evolution/src/ugc_engine.mjs';
import {
  ProvadiaWholeOrganismMcpBus,
  ReaSoftwareMcp,
  VideoUiWatcher,
  SovereignScrapeGraph,
  RufloDeltas,
  File298ComputerBridge,
} from '../v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs';
import {
  planProvadiaDevTask,
  triggerProvadiaDevRepairFromVideoReport,
} from '../v72_organism/provadia_dev/core/engine.mjs';

const ROOT = '/root/provadia-forge';

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

async function main() {
  const t0 = performance.now();
  const liveLockShaBefore = sha256File('/var/www/provadiacoin/BLUEPRINT_LOCK.json');
  const liveRufloShaBefore = sha256File('/opt/provadia/api_v12/src/ruflo_v47_cleanroom.mjs');

  const bus = new ProvadiaWholeOrganismMcpBus(ROOT);
  const atlas = bus.refreshSelfAtlas();

  // Verify Self-Atlas registers all 5 upgrade tool families & File 298 /computer/ metadata
  const requiredMcpTools = [
    'rea.inspect_bundle',
    'rea.inspect_binary_headers',
    'rea.trace_chromium_sandbox',
    'rea.build_agent_env',
    'video_watcher.watch',
    'video_watcher.capture_and_watch_showroom',
    'scrapegraph.extract_and_index_fts5',
    'scrapegraph.search_research_fts5',
    'ruflo_delta.store_reasoning_trajectory',
    'ruflo_delta.retrieve_topk_hints',
    'ruflo_delta.resolve_quorum_crdt_merge',
    'computer298.health_and_feather_audit',
    'computer298.advisory_local_model_hook',
    'lazy_media.list_optional_mit_bridges',
    'lazy_media.compile_hyperframes_manifest',
    'lazy_media.compile_moneyprinter_local_manifest',
    'lazy_media.compile_opencut_edl',
  ];
  for (const toolName of requiredMcpTools) {
    const check = bus.callMcpTool('atlas.query', { action: 'verifyToolExists', toolName });
    assert.equal(check.exists, true, `Self-Atlas missing MCP tool: ${toolName}`);
  }
  assert.equal(atlas.data.citizenComputerFile298?.ok, true, 'Self-Atlas citizenComputerFile298 not ok');
  assert.equal(
    atlas.data.citizenComputerFile298?.standaloneArchive?.driveFileId,
    '18dV6BOSCUWAMpfhsXjrWDuHU4wMPQnff'
  );

  // 1. Upgrade 1/5: rea_software_mcp
  const u1 = await ReaSoftwareMcp.runReaSoftwareMcpSmokeTest();
  assert.equal(u1.ok, true, 'Upgrade 1/5 rea_software_mcp smoke failed');
  const busReaCheck = bus.callMcpTool('rea.inspect_bundle', {
    sourceText: `import { ipcRenderer } from 'electron'; export const ping = () => ipcRenderer.invoke('sys:ping');`,
  });
  assert.equal(busReaCheck.ok, true);
  assert.ok(busReaCheck.electronSurface.ipcRendererChannels.includes('sys:ping'));

  // 2. Upgrade 2/5: video_ui_watcher + provadia-dev isolated repair hook
  const u2 = await VideoUiWatcher.runVideoUiWatcherSmokeTest(ROOT);
  assert.equal(u2.ok, true, 'Upgrade 2/5 video_ui_watcher smoke failed');
  const repairHook = await triggerProvadiaDevRepairFromVideoReport(
    {
      cleanUiPass: false,
      totalDefectsCount: 1,
      targetRelPath: 'v72_organism/showrooms/suite_328.html',
      defects: [{ category: 'HORIZONTAL_OVERFLOW', timestampSec: 0, description: '+32px overflow' }],
    },
    { dryRunPlanOnly: true, repoRoot: ROOT }
  );
  assert.equal(repairHook.ok, true);
  assert.equal(repairHook.plan.mode, 'SANDBOX_SHOWROOM_UI_EDIT');
  assert.equal(repairHook.autoDeployToLive, false);

  // 3. Upgrade 3/5: sovereign_scrapegraph + stage_research.mjs FTS5
  const u3 = await SovereignScrapeGraph.runSovereignScrapeGraphSmokeTest();
  assert.equal(u3.ok, true, 'Upgrade 3/5 sovereign_scrapegraph smoke failed');

  // 4. Upgrade 4/5: ruflo_deltas (ReasoningBank + Quorum/LWW CRDT + provadia-dev planner hints)
  const u4 = await RufloDeltas.runRufloDeltasSmokeTest();
  assert.equal(u4.ok, true, 'Upgrade 4/5 ruflo_deltas smoke failed');
  const devPlanWithHints = planProvadiaDevTask('Fix ffmpeg keyframe PNG seek on short video', {
    repoRoot: ROOT,
  });
  assert.ok(
    Array.isArray(devPlanWithHints.reasoningBankHints) && devPlanWithHints.reasoningBankHints.length >= 1,
    'Expected RuFlo ReasoningBank hints inside provadia-dev task plan'
  );

  // 5. Upgrade 5/5: File 298 (/computer/) health + 0 B FEATHER Chromium boot + sovereign local-model hook + Lazy MIT Media Bridges
  const compHealth = bus.callMcpTool('computer298.health_and_feather_audit', {});
  assert.equal(compHealth.ok, true);
  assert.equal(compHealth.routeHealth.requiredOfflinePathsCount, 35);
  assert.equal(compHealth.featherAndLightBootCheck.featherHeavyModelDownloadBytes, 0);
  assert.equal(compHealth.featherAndLightBootCheck.featherZeroBytesVerified, true);

  const compChromium = await File298ComputerBridge.verifyFile298FeatherZeroBytesInChromium(ROOT);
  assert.equal(compChromium.ok, true, 'File 298 /computer/ Chromium 0 B FEATHER boot check failed');
  assert.equal(compChromium.externalEgressBytes, 0);
  assert.equal(compChromium.featherBootHeavyDownloadBytes, 0);

  const compAdvisory = await bus.callMcpTool('computer298.advisory_local_model_hook', {
    question: 'How does Airplane Mode IndexedDB persistence work in /home/citizen?',
  });
  assert.equal(compAdvisory.ok, true);
  assert.equal(compAdvisory.advisoryOnlyOutsideVmWall, true);
  assert.equal(compAdvisory.vmNetworkNicEnabled, false);
  assert.equal(compAdvisory.costUsd, 0);

  // Lazy-loaded MIT media bridges alongside EVOLUTION #8 ugc_engine.mjs
  const ugcCheck = stage4ValidateUgcPack([
    {
      assetId: 'UPGRADE5-TEST-MESH',
      type: 'MESH_3D',
      license: 'MIT',
      triangleCount: 2048,
      maxTriangles: 65536,
      uvBounds: [0, 0, 1, 1],
      aabb: { min: [-2, 0, -2], max: [2, 4, 2] },
      pbr: { albedoHex: '#050505', trimHex: '#D4AF37', metallic: 0.9, roughness: 0.2, ior: 1.5 },
      uri: 'local://ugc/upgrade5_mesh.bin',
    },
  ]);
  assert.equal(ugcCheck.valid, true);

  const lazyBridges = await loadOptionalMitMediaBridgesLazy();
  const reg = bus.callMcpTool('lazy_media.list_optional_mit_bridges', {});
  assert.equal(reg.totalForcedDownloadBytes, 0);
  const hfOut = bus.callMcpTool('lazy_media.compile_hyperframes_manifest', { totalFrames: 240, fps: 30 });
  const mptOut = bus.callMcpTool('lazy_media.compile_moneyprinter_local_manifest', { aspectRatio: '9:16' });
  const ocOut = bus.callMcpTool('lazy_media.compile_opencut_edl', { fps: 30 });
  assert.equal(hfOut.ok, true);
  assert.equal(mptOut.ok, true);
  assert.equal(ocOut.ok, true);
  assert.throws(
    () => lazyBridges.compileMoneyPrinterLocalPipelineManifest({ ttsBackend: 'ElevenLabs_Paid_Cloud' }),
    /LAZY_MEDIA_PAID_TTS_FORBIDDEN/
  );

  // Verify live production files remained 100% untouched byte-for-byte
  assert.equal(sha256File('/var/www/provadiacoin/BLUEPRINT_LOCK.json'), liveLockShaBefore);
  assert.equal(sha256File('/opt/provadia/api_v12/src/ruflo_v47_cleanroom.mjs'), liveRufloShaBefore);

  const moduleSha256Manifest = {
    'v72_organism/tools/rea_software_mcp/binary_headers.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/rea_software_mcp/binary_headers.mjs')),
    'v72_organism/tools/rea_software_mcp/index.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/rea_software_mcp/index.mjs')),
    'v72_organism/evolution/src/stage_media.mjs': sha256File(path.join(ROOT, 'v72_organism/evolution/src/stage_media.mjs')),
    'v72_organism/tools/video_ui_watcher/index.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/video_ui_watcher/index.mjs')),
    'v72_organism/evolution/src/stage_research.mjs': sha256File(path.join(ROOT, 'v72_organism/evolution/src/stage_research.mjs')),
    'v72_organism/tools/sovereign_scrapegraph/index.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/sovereign_scrapegraph/index.mjs')),
    'v72_organism/tools/ruflo_deltas/ruflo_bridge.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/ruflo_deltas/ruflo_bridge.mjs')),
    'v72_organism/tools/ruflo_deltas/reasoning_bank.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/ruflo_deltas/reasoning_bank.mjs')),
    'v72_organism/tools/ruflo_deltas/quorum_crdt_resolver.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/ruflo_deltas/quorum_crdt_resolver.mjs')),
    'v72_organism/tools/ruflo_deltas/index.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/ruflo_deltas/index.mjs')),
    'v72_organism/tools/file298_computer_bridge/index.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/file298_computer_bridge/index.mjs')),
    'v72_organism/tools/lazy_media_bridges/index.mjs': sha256File(path.join(ROOT, 'v72_organism/tools/lazy_media_bridges/index.mjs')),
    'v72_organism/evolution/src/ugc_engine.mjs': sha256File(path.join(ROOT, 'v72_organism/evolution/src/ugc_engine.mjs')),
    'computer/index.html': compHealth.routeHealth.indexHtmlSha256,
    'v72_organism/brain_atlas/self_atlas.json': atlas.snapshotSha256,
  };

  console.log(
    JSON.stringify(
      {
        gate: 'verify_additive_5_upgrades',
        status: 'PASS',
        elapsedMs: Math.round(performance.now() - t0),
        selfAtlasToolsVerified: requiredMcpTools.length,
        totalCallableMcpSurface: atlas.counts.totalCallableMcpSurface,
        upgrade1_rea_software_mcp: u1,
        upgrade2_video_ui_watcher: { ...u2, provadiaDevRepairHookMode: repairHook.plan.mode },
        upgrade3_sovereign_scrapegraph: u3,
        upgrade4_ruflo_deltas: { ...u4, provadiaDevReasoningHintsInjected: devPlanWithHints.reasoningBankHints.length },
        upgrade5_file298_and_lazy_bridges: {
          status: 'PASS',
          standaloneZipDriveId: compHealth.standaloneArchive.driveFileId,
          requiredOfflinePaths: compHealth.routeHealth.requiredOfflinePathsCount,
          chromiumFeatherZeroBytesCheck: compChromium,
          advisoryHookMode: compAdvisory.mode,
          lazyBridgesForcedDownloadBytes: reg.totalForcedDownloadBytes,
          hyperFramesManifestSha256: hfOut.manifestSha256,
          moneyPrinterManifestSha256: mptOut.manifestSha256,
          openCutEdlSha256: ocOut.manifestSha256,
        },
        moduleSha256Manifest,
        liveProductionUntouched: true,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('VERIFY_ADDITIVE_5_UPGRADES_FAILED:', err);
  process.exit(1);
});
