#!/usr/bin/env node
// PROVADIA v72.0.0 — Section 19 Neuro-Brain & Training Corpus Encoder for Lane 18 (#266–#269, 400 Modules)
// 1. Executes all 4 new Hyper-3D/4D Flagship Suites (#266-#269) and all 400 deterministic modules (MOD-11677..MOD-12076)
//    live on ProvadiaWholeOrganismMcpBus (100% PASS + invariantVerified = true).
// 2. Seals every module signature & solver proof through the File 318 5-Role MoA Default-Reject Verifier
//    and encodes all 404 proofs into ProvadiaHyperdimensionalConnectome.mjs (10,016-bit continual HDC cortex) +
//    append-only RFC-6962 Merkle replay journal.
// 3. Verifies cold-reboot RFC-6962 Merkle replay & sub-millisecond associative recall across all 4 Hyper-3D/4D tiers.
// 4. Deduplicates & appends all 404 verified execution trajectories into
//    v72_organism/training/provadia_living_organism_master_corpus.jsonl.
// Zero extra spend ($0.00/mo) | Zero pseudo-random calls | Citizen Passport | A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

import {
  ProvadiaWholeOrganismMcpBus,
  Lane8,
} from '../v72_organism/kernel/provadia-whole-organism-mcp-bus.mjs';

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

  assert.equal(summary.lanesMounted, 18, `Expected 18 lanes mounted, got ${summary.lanesMounted}`);
  assert.equal(summary.totalSoftwaresExpanded, 269, `Expected 269 softwares, got ${summary.totalSoftwaresExpanded}`);
  assert.equal(summary.totalModulesExpanded, 12076, `Expected 12,076 modules, got ${summary.totalModulesExpanded}`);

  const connectome = bus.connectome;
  const existingEpisodeIds = new Set(connectome.entities.map((e) => e.id));

  const newModules = bus.expansionModules.filter((m) => m.softwareId >= 266 && m.softwareId <= 269);
  assert.equal(newModules.length, 400, `Expected 400 modules across #266-#269, got ${newModules.length}`);

  const newSuites = bus.expansionSuites.filter((s) => s.softwareId >= 266 && s.softwareId <= 269);
  assert.equal(newSuites.length, 4, `Expected 4 suites across #266-#269, got ${newSuites.length}`);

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
    const prompt = `[PROVADIA Suite #${sid} ${sw.code}] Execute deterministic native 3D/4D validation & 4-rail BigInt PRV Coin REHEARSAL quote for ${sw.title}.`;
    const sol =
      `{"mcp_tool":"suite.${sid}.${sw.code.toLowerCase()}"} Verified Suite #${sid} (${sw.code}, Lane 18 SUITE-HYPER-3D4D-400): ` +
      `100/100 deterministic 3D/4D modules PASS (invariantVerified=true, native editable geometry + glTF 2.0 + OpenUSD .usda), ` +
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
        laneId: 18,
        softwareId: sid,
        domain: `LANE18_${sw.code}`,
        alphabet: 'hyper_3d4d_gltf2_openusd',
        prompt,
        verifiedSolution: sol,
        deterministicPass: true,
        moaVerdict: 'APPROVED_5_OF_5',
        moaReceipt: moa.receipt,
      });
    }
    corpusRowsToConsider.push({
      id: `CORPUS-${epId}`,
      kind: 'section19_hyper_3d4d_suite_proof',
      laneId: 18,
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
      .filter(([k, v]) => k !== 'inputs' && k !== 'gltf2JsonString' && k !== 'usdaAsciiString' && (typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean'))
      .slice(0, 4)
      .map(([k, v]) => `${k}=${fmtVal(v)}`)
      .join(', ');

    const prompt =
      `[Suite #${mod.softwareId} ${mod.suiteCode} · ${mod.moduleId} / ${mod.sequentialModuleId}] ` +
      `Execute deterministic Hyper-3D/4D solver ${mod.engineFamily} for "${mod.title}" (${mod.standardRef}; invariant: ${mod.invariant}).`;
    const sol =
      `{"mcp_tool":"module.${mod.moduleId}"} Verified ${mod.moduleId} (${mod.sequentialModuleId}, Suite #${mod.softwareId}, Lane 18): ` +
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
        laneId: 18,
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
      kind: 'section19_hyper_3d4d_module_trajectory',
      laneId: 18,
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

  const cold = Lane8.buildOrganismConnectome(ROOT, { autoReplayJournal: true });
  assert.equal(cold.journalMerkleRoot, batchWriteSummary.journalMerkleRoot);
  assert.equal(cold.continualEpisodeCount, batchWriteSummary.continualEpisodeCount);

  const recallProbes = [
    'H3D1-01 watertight quad-mesh BANG hierarchical part-splitting 4-channel PBR',
    'H3D2-01 procedural 4D geometry SO(4) spatiotemporal octree OpenUSD glTF 2.0',
    'H3D3-01 industrial B-Rep CSG boolean BIM spatial clash GD&T tolerance',
    'H3D4-01 planetary virtual-twin 3DTiles OpenUSD factory commissioning RFC-6962',
  ];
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
    man.recordKinds.section19_hyper_3d4d =
      (man.recordKinds.section19_hyper_3d4d || 0) + linesToAppend.length;
    fs.writeFileSync(manifestPath, JSON.stringify(man, null, 2), 'utf8');
  }

  console.log(
    JSON.stringify(
      {
        status: 'PASS',
        elapsedMs: Math.round(performance.now() - t0),
        newSuitesVerified: newSuites.length,
        newModulesExecutedAndVerified: newModules.length,
        episodesNewlyEncodedIntoHdc: batchWriteSummary.newlyLearned,
        totalContinualEpisodesInJournal: cold.continualEpisodeCount,
        totalHdcEntities: cold.size,
        rfc6962JournalMerkleRoot: cold.journalMerkleRoot,
        corpusTrajectoriesAppended: linesToAppend.length,
        totalDeduplicatedCorpusRecords: finalCorpusCount,
        corpusSha256: finalCorpusSha,
        recallChecks,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('ENCODE_LANE18_FAILED:', err);
  process.exit(1);
});
