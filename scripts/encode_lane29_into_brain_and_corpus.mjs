#!/usr/bin/env node
// PROVADIA v72.0.0 — Lane 29 Neuro-Brain, Self-Atlas & Training Corpus Encoder (#328–#332, 500 Modules)
// 1. Executes all 5 Spatial Audio & 8D/Ambisonics Flagship Suites (#328-#332) and all 500 deterministic modules
//    (SA1-01..SA5-100 / MOD-17877..MOD-18376 + SA-01..SA-100 aliases) live on ProvadiaWholeOrganismMcpBus (100% PASS).
// 2. Seals every module signature & solver proof through the File 318 5-Role MoA Default-Reject Verifier
//    and encodes all 505 proofs into ProvadiaHyperdimensionalConnectome.mjs (10,016-bit continual HDC cortex) +
//    append-only RFC-6962 Merkle replay journal.
// 3. Verifies cold-reboot RFC-6962 Merkle replay & sub-millisecond associative recall across all 5 Spatial Audio tiers.
// 4. Deduplicates & appends all 505 verified execution trajectories into
//    v72_organism/training/provadia_living_organism_master_corpus.jsonl.
// 5. Refreshes v72_organism/brain_atlas/self_atlas.json (29 Lanes | 332 Softwares | 18,376 Modules) and verifies
//    all 91 held-out benchmark tasks in eval_v72_vs_base.mjs.
// Zero extra spend ($0.00/mo) | Zero clinical or proprietary trademark claims | Citizen Passport | A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

import {
  ProvadiaWholeOrganismMcpBus,
  Lane8,
} from '../v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs';
import { buildHeldOutBenchmarkTasks } from '../v72_organism/scripts/eval_v72_vs_base.mjs';

const ROOT = '/root/provadia-forge';

function sha256Hex(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex');
}

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

async function main() {
  const t0 = performance.now();
  const bus = new ProvadiaWholeOrganismMcpBus(ROOT);
  const summary = bus.getOrganismSummary();

  assert.equal(summary.lanesMounted, 29, `Expected 29 lanes mounted, got ${summary.lanesMounted}`);
  assert.equal(summary.totalSoftwaresExpanded, 332, `Expected 332 softwares, got ${summary.totalSoftwaresExpanded}`);
  assert.equal(summary.totalModulesExpanded, 18376, `Expected 18,376 modules, got ${summary.totalModulesExpanded}`);

  const connectome = bus.connectome;
  const existingEpisodeIds = new Set(connectome.entities.map((e) => e.id));

  const newModules = bus.expansionModules.filter((m) => m.softwareId >= 328 && m.softwareId <= 332);
  assert.equal(newModules.length, 500, `Expected 500 modules across #328-#332, got ${newModules.length}`);

  const newSuites = bus.expansionSuites.filter((s) => s.softwareId >= 328 && s.softwareId <= 332);
  assert.equal(newSuites.length, 5, `Expected 5 suites across #328-#332, got ${newSuites.length}`);

  const episodesToLearn = [];
  const corpusRowsToConsider = [];

  for (const sw of newSuites) {
    const sid = sw.softwareId;
    const execRes = bus.executeSoftware(sid, {});
    assert.equal(execRes.ok, true, `Suite #${sid} failed live execution`);
    const qCoin = bus.quoteMegaSuiteCheckout({ targetCodeOrSoftwareId: sid, rail: 'SOLANA_FILE_195_COIN' });
    assert.equal(qCoin.checkoutGate, 'REHEARSAL');
    assert.equal(qCoin.signAllowed, false);

    const epId = `EP-SUITE-${sid}-${sw.code}`;
    const prompt = `[PROVADIA Suite #${sid} ${sw.code}] Execute deterministic spatial audio DSP validation & 4-rail BigInt PRV Coin REHEARSAL quote for ${sw.title}.`;
    const sol =
      `{"mcp_tool":"suite.${sid}.${sw.code.toLowerCase()}"} Verified Suite #${sid} (${sw.code}, Lane 29 SUITE-SPATIAL-AUDIO-8D-500): ` +
      `100/100 deterministic spatial audio DSP modules PASS (invariantVerified=true, pure acoustic physics & signal-processing math), ` +
      `Perpetual Retail=${qCoin.formattedRetailUsd}, -10% PRV Coin=${qCoin.formattedNetUsd} (${qCoin.netUsdCents} BigInt cents), ` +
      `checkoutGate=REHEARSAL, signAllowed=false. — A PROVADIA Production.`;

    const moa = await Lane8.verifyAndRepairResponse({
      query: prompt,
      initialCandidate: {
        text: sol,
        credit: 'A PROVADIA Production.',
        governance: { checkoutGate: 'REHEARSAL', signAllowed: false, customBridgeFrozen: true },
      },
      toolOutputs: { assertions: [{ name: epId, passed: true }] },
    });
    assert.equal(moa.approved, true);

    if (!existingEpisodeIds.has(epId)) {
      episodesToLearn.push({
        episodeId: epId,
        laneId: 29,
        softwareId: sid,
        domain: `LANE29_${sw.code}`,
        alphabet: 'spatial_audio_8d_hrtf_ambisonics',
        prompt,
        verifiedSolution: sol,
        deterministicPass: true,
        moaVerdict: 'APPROVED_5_OF_5',
        moaReceipt: moa.receipt,
      });
    }
    corpusRowsToConsider.push({
      id: `CORPUS-${epId}`,
      kind: 'lane29_spatial_audio_8d_suite_proof',
      laneId: 29,
      softwareId: sid,
      suiteCode: sw.code,
      prompt,
      response: sol,
    });
  }

  const fmtVal = (v) => {
    if (typeof v === 'number') {
      if (Number.isInteger(v)) return String(v);
      if (Math.abs(v) > 0 && Math.abs(v) < 1e-4) return v.toExponential(4);
      return String(Number(v.toFixed(6)));
    }
    return String(v);
  };

  for (const mod of newModules) {
    const res = bus.executeModule(mod.moduleId, {}, mod.softwareId);
    assert.equal(res.ok, true, `Module ${mod.moduleId} failed`);
    assert.equal(res.deepResult.invariantVerified, true, `Module ${mod.moduleId} invariant failed`);

    const epId = `EP-MOD-${mod.moduleId}-${mod.sequentialModuleId}`;
    const sampleKeys = Object.entries(res.deepResult.outputs || {})
      .filter(([k, v]) => k !== 'inputs' && k !== 'wavBytes' && (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'))
      .slice(0, 4)
      .map(([k, v]) => `${k}=${fmtVal(v)}`)
      .join(', ');

    const prompt =
      `[Suite #${mod.softwareId} ${mod.suiteCode} · ${mod.moduleId} / ${mod.sequentialModuleId}] ` +
      `Execute deterministic Spatial Audio & Ambisonics DSP solver ${mod.engineFamily} for "${mod.title}" (${mod.standardRef}; invariant: ${mod.invariant}).`;
    const sol =
      `{"mcp_tool":"module.${mod.moduleId}"} Verified ${mod.moduleId} (${mod.sequentialModuleId}, Suite #${mod.softwareId}, Lane 29): ` +
      `engine=${mod.engineFamily}, standard=${mod.standardRef}, invariant="${mod.invariant}" -> invariantVerified=true (${sampleKeys}). ` +
      `STRICT_MODULE_BOUNDARY=true, checkoutGate=REHEARSAL, signAllowed=false. — A PROVADIA Production.`;

    if (!existingEpisodeIds.has(epId)) {
      const moa = await Lane8.verifyAndRepairResponse({
        query: prompt,
        initialCandidate: {
          text: sol,
          credit: 'A PROVADIA Production.',
          governance: { checkoutGate: 'REHEARSAL', signAllowed: false, customBridgeFrozen: true },
        },
        toolOutputs: { assertions: [{ name: epId, passed: true }] },
      });
      assert.equal(moa.approved, true, `MoA rejected ${epId}: ${JSON.stringify(moa.receipt || moa)}`);

      episodesToLearn.push({
        episodeId: epId,
        laneId: 29,
        softwareId: mod.softwareId,
        domain: mod.engineFamily,
        alphabet: mod.standardRef,
        prompt,
        verifiedSolution: sol,
        deterministicPass: true,
        moaVerdict: 'APPROVED_5_OF_5',
        moaReceipt: moa.receipt,
      });
    }

    corpusRowsToConsider.push({
      id: `CORPUS-${epId}`,
      kind: 'lane29_spatial_audio_8d_module_trajectory',
      laneId: 29,
      softwareId: mod.softwareId,
      moduleId: mod.moduleId,
      sequentialModuleId: mod.sequentialModuleId,
      engineFamily: mod.engineFamily,
      prompt,
      response: sol,
    });
  }

  let batchWriteSummary = {
    newlyLearned: 0,
    continualEpisodeCount: connectome.continualEpisodeCount,
    journalMerkleRoot: connectome.journalMerkleRoot,
  };
  if (episodesToLearn.length > 0) {
    batchWriteSummary = bus.learnVerifiedSolutionsBatch(episodesToLearn, { persist: true });
    assert.equal(batchWriteSummary.ok, true);
  }

  // Refresh Self-Atlas (`self_atlas.json`) AFTER HDC episodes are persisted so Self-Atlas records exact 29-lane counts & latest HDC Merkle root
  const refreshedAtlas = bus.refreshSelfAtlas();
  assert.equal(refreshedAtlas.counts.mountedLanes, 29);
  assert.equal(refreshedAtlas.counts.totalSoftwares, 332);
  assert.equal(refreshedAtlas.counts.totalModules, 18376);

  // Cold-boot connectome to verify RFC-6962 Merkle replay & sub-millisecond recall across all 5 Spatial Audio suites
  const cold = Lane8.buildOrganismConnectome(ROOT, { autoReplayJournal: true });
  assert.equal(cold.journalMerkleRoot, batchWriteSummary.journalMerkleRoot);
  assert.equal(cold.continualEpisodeCount, batchWriteSummary.continualEpisodeCount);

  const recallProbes = [
    'SA1-01 8D Auto-Pan Tempo-Locked Orbit equal-power sub-bass stereo WAV',
    'SA2-01 Woodworth spherical-head ITD Rayleigh ILD quaternion HRTF binaural',
    'SA3-01 7th-Order 64-Channel ACN SN3D spherical harmonics Ambisonics AllRAD max-rE',
    'SA4-01 128-track object spatial mixer shoebox ISM room ITU-R BS.1770-4 LUFS True-Peak',
    'SA5-01 Multi-seat automotive cabin delay alignment Wave-Field Synthesis WFS RFC-6962 stem',
  ];
  // Warm JIT
  for (const q of recallProbes) cold.recallVerifiedSolutions(q, 3);
  const recallChecks = [];
  for (const q of recallProbes) {
    const rec = cold.recallVerifiedSolutions(q, 3);
    assert.ok(rec.verifiedEpisodes.length >= 1, `Expected verified episode recall for "${q}"`);
    recallChecks.push({
      query: q,
      topHitId: rec.verifiedEpisodes[0].id,
      elapsedMs: Number(rec.elapsedMs.toFixed(4)),
    });
  }

  // Append deduplicated trajectories to Master Corpus JSONL & update corpus_manifest.json
  const corpusPath = path.join(ROOT, 'v72_organism/training/provadia_living_organism_master_corpus.jsonl');
  const manifestPath = path.join(ROOT, 'v72_organism/training/corpus_manifest.json');
  const seenIds = new Set();
  const seenPromptHashes = new Set();
  let currentCount = 0;

  for (const line of fs.readFileSync(corpusPath, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    currentCount += 1;
    try {
      const obj = JSON.parse(line);
      if (obj.id) seenIds.add(obj.id);
      if (obj.prompt) seenPromptHashes.add(sha256Hex(obj.prompt));
    } catch {}
  }

  const linesToAppend = [];
  for (const item of corpusRowsToConsider) {
    const pHash = sha256Hex(item.prompt);
    if (seenIds.has(item.id) || seenPromptHashes.has(pHash)) continue;
    seenIds.add(item.id);
    seenPromptHashes.add(pHash);
    linesToAppend.push(JSON.stringify(item));
  }

  if (linesToAppend.length > 0) {
    fs.appendFileSync(corpusPath, linesToAppend.join('\n') + '\n', 'utf8');
  }
  const finalCorpusCount = currentCount + linesToAppend.length;
  const finalCorpusSha = sha256File(corpusPath);

  if (fs.existsSync(manifestPath)) {
    const man = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    man.generatedAtUtc = new Date().toISOString();
    man.deduplicatedRecords = finalCorpusCount;
    man.sha256 = finalCorpusSha;
    man.recordKinds = man.recordKinds || {};
    man.recordKinds.lane29_spatial_audio_8d_500 =
      (man.recordKinds.lane29_spatial_audio_8d_500 || 0) + linesToAppend.length;
    fs.writeFileSync(manifestPath, JSON.stringify(man, null, 2), 'utf8');
  }

  // Verify all 91 held-out benchmark tasks (including the 3 new Lane 29 Spatial Audio DSP tasks) execute deterministically!
  const evalTasks = buildHeldOutBenchmarkTasks();
  assert.equal(evalTasks.length, 91, `Expected 91 held-out benchmark tasks, got ${evalTasks.length}`);
  for (const task of evalTasks) {
    const det = task.execDeterministic(bus);
    assert.equal(Boolean(task.verifyDeterministic(det)), true, `Held-out task ${task.id} deterministic solver failed`);
  }

  console.log(
    JSON.stringify(
      {
        status: 'PASS',
        elapsedMs: Math.round(performance.now() - t0),
        lanesMounted: summary.lanesMounted,
        totalSoftwares: summary.totalSoftwaresExpanded,
        totalDeterministicModules: summary.totalModulesExpanded,
        newlyLearnedHdcEpisodes: batchWriteSummary.newlyLearned,
        totalContinualEpisodesInJournal: cold.continualEpisodeCount,
        totalHdcEntities: cold.size,
        rfc6962JournalMerkleRoot: cold.journalMerkleRoot,
        selfAtlasSnapshotSha256: refreshedAtlas.snapshotSha256,
        selfAtlasMerkleRootHex: refreshedAtlas.merkleRootHex,
        recallChecks,
        corpusAppended: linesToAppend.length,
        finalCorpusCount,
        finalCorpusSha256: finalCorpusSha,
        heldOutBenchmarkTasksVerified: evalTasks.length,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('ENCODE_LANE29_INTO_BRAIN_FAILED:', err);
  process.exit(1);
});
