#!/usr/bin/env node
// ==============================================================================
// PROVADIA v72.0.0 — End-to-End Deterministic Verification Suite for Upgrade 6:
// Bindwidth Sovereign Hardware/TCO Sizer + Juxhin Zero-Download Audit Bookmarks
//
// Verifies:
//   1. Pure-JS `bindwidth_sizer/engine.mjs` SHA-256 parity with Node `node:crypto`
//      + all 4 pre-loaded real hardware profiles (`hostinger_kvm8_cpu`,
//      `rtx_pro_6000_blackwell_96gb`, `local_citizen_laptop_edge`,
//      `bobcat_g290_resonance_node_001` metadata-only guard).
//   2. `RTX PRO 6000 Blackwell 96GB` 200G overlay disk-crash alert rule:
//      `save_total_limit=2` vs `save_total_limit=1` explicitly flagged (`CRITICAL`
//      crash block on 200G overlay, exact delta GiB saved, >=320G persistent volume pass).
//   3. Markdown Decision Record (ADR) export + reloadable deterministic JSON scenario
//      round-trip replay (`deterministicReplayVerified === true`).
//   4. Zero-Download (`0 B`) Post-RunPod Apache-2.0 candidate cards in
//      `v72_organism/catalog/sovereign_model_candidates.json` (`IBM Granite 4.2` 3B/8B/30B
//      512K <think>, `Thinking Machines Lab Inkling` vs. Gemma 4 26B A4B dock,
//      SKIP/WATCH gates for `Ornith-1.0` 397B, `Tencent Hy3` 295B, `LongCat-2.0` 1.6T,
//      and lazy `Meetily` 0 B manifest alongside EVOLUTION #8).
//   5. Whole-Organism MCP Bus, Self-Atlas (`self_atlas.json`), File 298 `/computer/`
//      metadata, and Loopback Cockpit (`/bindwidth-sizer` + sidebar widget) in
//      Headless Chromium (`0` console errors, `0` external network requests).
// Sole Credit: "A PROVADIA Production."
// ==============================================================================

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { ProvadiaWholeOrganismMcpBus } from '../v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs';
import { startFounderCockpitServer } from '../v72_organism/provadia_dev/cockpit/server.mjs';
import { CHROME_BIN } from '../v72_organism/provadia_dev/core/engine.mjs';
import {
  evaluateAllFourVerifiedProfiles,
  evaluateBindwidthScenario,
  exportBindwidthMarkdownDecisionRecord,
  exportReloadableScenarioJson,
  loadSovereignModelCandidatesCatalog,
  pureJsSha256Hex,
  reloadBindwidthScenarioJson,
} from '../v72_organism/tools/bindwidth_sizer/index.mjs';
import { inspectFile298CitizenComputerHealth } from '../v72_organism/tools/file298_computer_bridge/index.mjs';
import { loadOptionalMitMediaBridgesLazy } from '../v72_organism/evolution/src/ugc_engine.mjs';

const ROOT = '/root/provadia-forge';

function nodeSha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

async function verifyLoopbackBindwidthUiInChromium(baseUrl) {
  const cdpPort = 9840 + (process.pid % 110);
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

  let ws = null;
  const consoleErrors = [];
  const pageErrors = [];
  const externalRequests = [];

  try {
    let targets = null;
    for (let i = 0; i < 40; i += 1) {
      try {
        const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        if (r.ok) {
          targets = await r.json();
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 140));
    }
    assert.ok(targets && targets.length > 0, 'Chromium CDP failed to boot');
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.params.exceptionDetails?.text || 'UncaughtException');
      } else if (msg.method === 'Network.requestWillBeSent') {
        const u = msg.params?.request?.url || '';
        if (u && !u.startsWith('data:') && !u.startsWith('blob:') && !u.startsWith(baseUrl)) {
          externalRequests.push(u);
        }
      }
    });

    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve);
      ws.addEventListener('error', reject);
    });

    const sendCdp = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await sendCdp('Page.enable');
    await sendCdp('Network.enable');
    await sendCdp('Runtime.enable');

    // 1. Verify standalone `/bindwidth-sizer` UI
    await sendCdp('Page.navigate', { url: `${baseUrl}/bindwidth-sizer` });
    await new Promise((r) => setTimeout(r, 450));
    const standaloneEval = await sendCdp('Runtime.evaluate', {
      expression: `(() => {
        const sel = document.getElementById('sel-profile');
        sel.value = 'rtx_pro_6000_blackwell_96gb';
        sel.dispatchEvent(new Event('change'));
        const lim = document.getElementById('inp-save-limit');
        lim.value = '2';
        document.getElementById('btn-evaluate').click();
        return JSON.stringify({
          alertText: document.getElementById('disk-alert-banner').textContent,
          adrLen: document.getElementById('adr-markdown-out').textContent.length,
          jsonLen: document.getElementById('scenario-json-out').textContent.length,
        });
      })()`,
      returnByValue: true,
    });
    const st = JSON.parse(standaloneEval.result.value);
    assert.ok(st.alertText.includes('SAVE_TOTAL_LIMIT_2'), `Expected save_total_limit=2 alert in UI, got: ${st.alertText}`);
    assert.ok(st.adrLen > 400);
    assert.ok(st.jsonLen > 200);

    // 2. Verify compact Bindwidth widget + link inside Cockpit `/`
    await sendCdp('Page.navigate', { url: `${baseUrl}/` });
    await new Promise((r) => setTimeout(r, 450));
    const cockpitEval = await sendCdp('Runtime.evaluate', {
      expression: `(async () => {
        const lnk = document.getElementById('lnk-bindwidth-studio');
        const out = document.getElementById('cockpit-bw-output');
        return JSON.stringify({
          href: lnk ? lnk.getAttribute('href') : null,
          widgetText: out ? out.textContent : '',
        });
      })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    const ck = JSON.parse(cockpitEval.result.value);
    assert.equal(ck.href, '/bindwidth-sizer');
    assert.ok(ck.widgetText.includes('Verdict : APPROVED_SOVEREIGN_READY'), `Unexpected cockpit widget output: ${ck.widgetText}`);

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(externalRequests.length, 0, `External telemetry/egress blocked: ${externalRequests.join('; ')}`);

    return {
      ok: true,
      standaloneAlertVerified: true,
      cockpitWidgetVerified: true,
      consoleErrorsCount: 0,
      externalEgressRequests: 0,
    };
  } finally {
    try {
      if (ws) ws.close();
    } catch {}
    chrome.kill('SIGKILL');
  }
}

async function main() {
  // 1. Verify pure-JS SHA-256 matches Node `crypto` bit-for-bit
  const probeStr = 'PROVADIA-v72-Bindwidth-PureJS-SHA256-Test-Vector';
  assert.equal(pureJsSha256Hex(probeStr), nodeSha256(probeStr));

  // 2. Evaluate all 4 pre-loaded verified hardware profiles
  const fourProfiles = evaluateAllFourVerifiedProfiles();
  assert.equal(fourProfiles.length, 4);
  const byId = Object.fromEntries(fourProfiles.map((r) => [r.profileId, r]));

  // (a) Hostinger KVM 8 CPU (real sovereign duty cycle + overload saturation guard)
  const hostinger = byId.hostinger_kvm8_cpu;
  assert.equal(hostinger.deploymentVerdict, 'APPROVED_SOVEREIGN_READY');
  assert.ok(hostinger.bandwidthAndRoofline.moeBandwidthSpeedupRatio > 5.0);
  assert.equal(hostinger.tcoComparisonMonthlyUsd.ownedSovereignMonthlyUsd, 0);
  assert.ok(hostinger.tcoComparisonMonthlyUsd.commercialMeteredApiMonthlyUsd > 10);
  const hostingerOverloaded = evaluateBindwidthScenario({
    profileId: 'hostinger_kvm8_cpu',
    humanOperatorsCount: 12,
    autonomousAgents24x7Count: 12,
    agentTasksPerHourEach: 25,
  });
  assert.equal(hostingerOverloaded.deploymentVerdict, 'CONCURRENCY_SATURATED_SCALE_OR_QUANTIZE');

  // (b) RTX PRO 6000 Blackwell 96GB — explicit `save_total_limit=1` vs `save_total_limit=2` 200G overlay crash alert!
  const rtxLimit1On200G = evaluateBindwidthScenario({
    profileId: 'rtx_pro_6000_blackwell_96gb',
    saveTotalLimit: 1,
    availableDiskGiB: 200,
  });
  const rtxLimit2On200G = evaluateBindwidthScenario({
    profileId: 'rtx_pro_6000_blackwell_96gb',
    saveTotalLimit: 2,
    availableDiskGiB: 200,
  });
  const rtxLimit1On320G = evaluateBindwidthScenario({
    profileId: 'rtx_pro_6000_blackwell_96gb',
    saveTotalLimit: 1,
    availableDiskGiB: 320,
  });

  assert.ok(
    rtxLimit2On200G.diskHeadroomGuard.bakedInDiskWarning.includes('WARNING_200G_OVERLAY_CEILING')
  );
  assert.equal(rtxLimit2On200G.diskHeadroomGuard.saveLimit2TriggersOverlayCrash, true);
  assert.equal(rtxLimit2On200G.diskHeadroomGuard.alertLevel, 'CRITICAL');
  assert.equal(
    rtxLimit2On200G.diskHeadroomGuard.alertCode,
    'CRITICAL_SAVE_TOTAL_LIMIT_2_OVERLAY_CRASH_BLOCKED'
  );
  assert.ok(
    rtxLimit2On200G.diskHeadroomGuard.activeConfig.requiredDiskGiB >
      rtxLimit1On200G.diskHeadroomGuard.activeConfig.requiredDiskGiB
  );
  assert.equal(rtxLimit1On320G.deploymentVerdict, 'APPROVED_SOVEREIGN_READY');

  // (c) Local Citizen Laptop / Edge (`Granite 4.2 3B` Q4_K_M)
  const citizenLaptop = byId.local_citizen_laptop_edge;
  assert.equal(citizenLaptop.deploymentVerdict, 'APPROVED_SOVEREIGN_READY');
  assert.equal(citizenLaptop.memoryAndKvCache.memoryFitVerdict, 'FITS_IN_FAST_MEMORY');

  // (d) Bobcat G290 Resonance Node #001 (metadata-only witness guard)
  const bobcat = byId.bobcat_g290_resonance_node_001;
  assert.equal(bobcat.deploymentVerdict, 'METADATA_ONLY_WITNESS_DO_NOT_DEPLOY_WEIGHTS');
  assert.equal(bobcat.memoryAndKvCache.memoryFitVerdict, 'BLOCKED_METADATA_ONLY_WITNESS_NODE');
  assert.equal(bobcat.bandwidthAndRoofline.activeMoeDecodeCeilingTokPerSec, 0);

  // 3. Verify hardware-gated giants (`Ornith-1.0` 397B, `Tencent Hy3` 295B, `LongCat-2.0` 1.6T) trigger SKIP memory gate on single 96GB GPU
  for (const giantPreset of [
    'ornith_1_0_397b_moe_q4_k_m',
    'tencent_hy3_295b_moe_q4_k_m',
    'longcat_2_0_1600b_moe_q4_k_m',
  ]) {
    const giantEval = evaluateBindwidthScenario({
      profileId: 'rtx_pro_6000_blackwell_96gb',
      modelPresetId: giantPreset,
      workloadMode: 'INFERENCE_24X7',
      saveTotalLimit: 0,
      includeBf16BaseCacheOnDisk: false,
      includeGgufExportScratchOnDisk: false,
    });
    assert.equal(giantEval.deploymentVerdict, 'SKIP_HARDWARE_MEMORY_GATED');
  }

  // 4. Verify Markdown ADR export & Reloadable JSON round-trip
  const adrMd = exportBindwidthMarkdownDecisionRecord(rtxLimit2On200G);
  assert.ok(adrMd.includes('BINDWIDTH SOVEREIGN HARDWARE & TCO DECISION RECORD'));
  assert.ok(adrMd.includes('CRITICAL_SAVE_TOTAL_LIMIT_2_OVERLAY_CRASH_BLOCKED'));
  const jsonScenarioStr = JSON.stringify(exportReloadableScenarioJson(hostinger));
  const reloaded = reloadBindwidthScenarioJson(jsonScenarioStr);
  assert.equal(reloaded.ok, true);
  assert.equal(reloaded.deterministicReplayVerified, true);
  assert.equal(reloaded.resultSha256, hostinger.resultSha256);

  // 5. Verify `sovereign_model_candidates.json` (`0 B` downloads) & Lazy `Meetily` bridge
  const candBundle = loadSovereignModelCandidatesCatalog(ROOT);
  assert.equal(candBundle.totalDownloadedBytes, 0);
  const cand = candBundle.catalog;
  assert.equal(cand.zeroDownloadPolicy.downloadedBytesInThisStep, 0);
  assert.equal(cand.postRunPodApache2BenchmarkCandidates.length, 2);
  assert.equal(cand.postRunPodApache2BenchmarkCandidates[0].variants.length, 3); // Granite 4.2 3B, 8B, 30B
  assert.equal(cand.hardwareGatedSkipAndWatchAudit.length, 3); // Ornith-1.0, Tencent Hy3, LongCat-2.0

  const lazyBridges = await loadOptionalMitMediaBridgesLazy();
  const meetilyOut = lazyBridges.compileMeetilyLocalMeetingManifest();
  assert.equal(meetilyOut.ok, true);
  assert.equal(meetilyOut.manifest.forcedDownloadBytes, 0);
  assert.equal(meetilyOut.manifest.cloudAudioEgressBytes, 0);
  assert.throws(
    () => lazyBridges.compileMeetilyLocalMeetingManifest({ sttBackend: 'paid_cloud_api' }),
    /LAZY_MEDIA_PAID_MEETING_API_FORBIDDEN/
  );

  // 6. Verify File 298 `/computer/` metadata, Whole-Organism MCP Bus & Self-Atlas registration
  const comp298 = inspectFile298CitizenComputerHealth(ROOT);
  assert.equal(comp298.ok, true);
  assert.equal(comp298.bindwidthHardwareAndTcoSizer.edgeCitizenProfileVerdict, 'APPROVED_SOVEREIGN_READY');
  assert.equal(comp298.bindwidthHardwareAndTcoSizer.zeroWeightDownloadsBytes, 0);

  const bus = new ProvadiaWholeOrganismMcpBus(ROOT);
  const atlas = bus.refreshSelfAtlas();
  const expectedNewTools = [
    'bindwidth.list_profiles_and_candidates',
    'bindwidth.evaluate_scenario',
    'bindwidth.export_decision_record',
    'bindwidth.reload_scenario_json',
    'lazy_media.compile_meetily_local_manifest',
  ];
  for (const tName of expectedNewTools) {
    const check = atlas.verifyToolExists(tName);
    assert.equal(check.exists, true, `Self-Atlas missing tool ${tName}`);
  }
  const mcpEval = bus.callMcpTool('bindwidth.evaluate_scenario', {
    profileId: 'rtx_pro_6000_blackwell_96gb',
    saveTotalLimit: 2,
    availableDiskGiB: 200,
  });
  assert.equal(mcpEval.diskHeadroomGuard.alertCode, 'CRITICAL_SAVE_TOTAL_LIMIT_2_OVERLAY_CRASH_BLOCKED');

  // 7. Headless Chromium UI smoke test on loopback Cockpit & `/bindwidth-sizer`
  const srv = await startFounderCockpitServer({ host: '127.0.0.1', port: 0, repoRoot: ROOT, quiet: true });
  let uiProof = null;
  try {
    uiProof = await verifyLoopbackBindwidthUiInChromium(srv.url);
  } finally {
    await new Promise((resolve) => srv.server.close(resolve));
  }

  console.log(
    JSON.stringify(
      {
        gate: 'verify_upgrade6_bindwidth_and_candidates',
        status: 'PASS',
        zeroWeightDownloadsBytes: 0,
        totalCallableMcpSurface: atlas.counts.totalCallableMcpSurface,
        candidatesCatalogSha256: candBundle.catalogSha256,
        meetilyManifestSha256: meetilyOut.manifestSha256,
        profilesSummary: {
          hostingerKvm8: {
            verdict: hostinger.deploymentVerdict,
            activeMoeTokPerSec: hostinger.bandwidthAndRoofline.activeMoeDecodeCeilingTokPerSec,
            denseTokPerSec: hostinger.bandwidthAndRoofline.totalDenseEquivalentDecodeCeilingTokPerSec,
            moeSpeedup: hostinger.bandwidthAndRoofline.moeBandwidthSpeedupRatio,
            ownedMonthlyUsd: hostinger.tcoComparisonMonthlyUsd.ownedSovereignMonthlyUsd,
            meteredApiMonthlyUsd: hostinger.tcoComparisonMonthlyUsd.commercialMeteredApiMonthlyUsd,
          },
          rtxPro6000Blackwell96Gb: {
            limit1RequiredDiskGiB: rtxLimit1On200G.diskHeadroomGuard.activeConfig.requiredDiskGiB,
            limit2RequiredDiskGiB: rtxLimit2On200G.diskHeadroomGuard.activeConfig.requiredDiskGiB,
            limit2On200GAlertCode: rtxLimit2On200G.diskHeadroomGuard.alertCode,
            limit1On320GVerdict: rtxLimit1On320G.deploymentVerdict,
            activeMoeTokPerSec: rtxLimit1On320G.bandwidthAndRoofline.activeMoeDecodeCeilingTokPerSec,
          },
          citizenLaptopEdge: {
            verdict: citizenLaptop.deploymentVerdict,
            granite3bTokPerSec: citizenLaptop.bandwidthAndRoofline.activeMoeDecodeCeilingTokPerSec,
            memoryRequiredGiB: citizenLaptop.memoryAndKvCache.totalMemoryRequiredGiB,
          },
          bobcatG290Node001: {
            verdict: bobcat.deploymentVerdict,
            memoryFitVerdict: bobcat.memoryAndKvCache.memoryFitVerdict,
          },
        },
        chromiumLoopbackUiProof: uiProof,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('UPGRADE6_VERIFY_FAILED:', err);
  process.exit(1);
});
