import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ProvadiaLivingBrain,
  LIVING_BRAIN_VERSION,
  LIVING_BRAIN_GOVERNANCE,
  FORBIDDEN_AUTONOMOUS_ACTIONS,
} from './provadia_living_brain.mjs';
import { CANONICAL_29_WORLDS } from './canonical_29_worlds_register.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

export function runProvadiaLivingBrainVerification({
  outDir = path.join(PKG_ROOT, 'out', 'living_brain'),
} = {}) {
  const t0 = Date.now();
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const dbPath = path.join(absOut, 'provadia_living_brain.sqlite');
  for (const suf of ['', '-wal', '-shm']) {
    if (fs.existsSync(`${dbPath}${suf}`)) fs.unlinkSync(`${dbPath}${suf}`);
  }

  const brain = new ProvadiaLivingBrain({ dbPath });
  const tests = [];

  try {
    // B01: Civilization Memory Sync & BM25 Retrieval
    const syncStatus = brain.syncCivilizationMemory();
    const ftsDraco = brain.queryKnowledge({ query: 'Draco compression 84' });
    tests.push({
      id: 'B01_CIVILIZATION_MEMORY_SYNC_AND_FTS5_BM25_QUERY',
      passed:
        syncStatus.counts.knowledgeRecords >= 100 &&
        syncStatus.counts.worldAccessPolicies === 29 &&
        ftsDraco.length >= 1 &&
        ftsDraco[0].epistemicTier === 'VERIFIED_FACT',
      metrics: { counts: syncStatus.counts, dracoHits: ftsDraco.length },
    });

    // B02: Living Knowledge Graph Multi-Hop Traversal
    const hood = brain.getGraphNeighborhood('PILLAR:LIVING_BRAIN', { maxHops: 2 });
    tests.push({
      id: 'B02_LIVING_KNOWLEDGE_GRAPH_MULTIHOP_TRAVERSAL',
      passed:
        hood.ok === true &&
        hood.nodeCount >= 60 &&
        hood.edgeCount >= 80,
      metrics: { nodeCount: hood.nodeCount, edgeCount: hood.edgeCount },
    });

    // B03: Shared Intelligence Context Pack with Grounded Facts & SHA-256 Seal
    const ctxRes = brain.buildSharedIntelligenceContext({
      consumerId: 'sovereignlocal4680_AND_SOLNIK_BRIDGE',
      worldId: 'W06_SOFTWARE_FACTORY',
      query: 'Babylon Draco Optuna',
    });
    tests.push({
      id: 'B03_SHARED_INTELLIGENCE_CONTEXT_PACK_GROUNDED_AND_SEALED',
      passed:
        ctxRes.ok === true &&
        ctxRes.packet.factsCount >= 1 &&
        ctxRes.packet.hostedSolnikMemoryUntouched === true &&
        Boolean(ctxRes.packet.contextSha256),
      metrics: { factsCount: ctxRes.packet.factsCount, contextSha256: ctxRes.packet.contextSha256 },
    });

    // B04: Founder's Constitutional Memory & Precedence Chain
    const constHits = brain.queryKnowledge({
      query: 'Constitutional Doc 115 Solnik Living Signature',
      allowedPartitions: ['PUBLIC_CIVILIZATION', 'INTERNAL_ENGINEERING', 'FOUNDER_RESTRICTED'],
      allowedTiers: ['BINDING_FOUNDER_DECISION'],
    });
    tests.push({
      id: 'B04_FOUNDER_CONSTITUTIONAL_MEMORY_AND_PRECEDENCE',
      passed: syncStatus.counts.constitutionalRulings >= 7 && constHits.length >= 3,
      metrics: { constitutionalRulings: syncStatus.counts.constitutionalRulings, bindingHits: constHits.length },
    });

    // B05: Manufacturing Memory (Verified Successes + Real Failed Experiments)
    const failHits = brain.queryKnowledge({ query: 'Kimi SATA SSD cannotDownloadAbusiveFile unsigned exe' });
    tests.push({
      id: 'B05_MANUFACTURING_MEMORY_SUCCESSES_AND_FAILED_LESSONS',
      passed: syncStatus.counts.manufacturingLessons >= 7 && failHits.length >= 2,
      metrics: { manufacturingLessons: syncStatus.counts.manufacturingLessons, failedLessonHits: failHits.length },
    });

    // B06: Global Technology Memory & Unified Skills Integration
    const techHits = brain.queryKnowledge({ query: 'Alibaba Qwen Optuna EXAONE' });
    const skillNodes = brain.db.prepare(`SELECT COUNT(*) AS c FROM kg_nodes WHERE node_type = 'SKILL'`).get().c;
    const techNodes = brain.db.prepare(`SELECT COUNT(*) AS c FROM kg_nodes WHERE node_type = 'GLOBAL_TECHNOLOGY'`).get().c;
    tests.push({
      id: 'B06_GLOBAL_TECHNOLOGY_AND_UNIFIED_SKILLS_MEMORY',
      passed: techHits.length >= 2 && techNodes >= 29 && skillNodes >= 35,
      metrics: { techNodes, skillNodes, techHits: techHits.length },
    });

    // B07: Collective Learning System (Staging -> Reject AI Constitutional -> Reject Bot Promotion -> Human Verify Promotion)
    const rejectConst = brain.submitDiscoveryCandidate({
      submittedBy: 'AI_WORKER',
      proposedTier: 'BINDING_FOUNDER_DECISION',
      title: 'Unauthorized Law Edit',
      content: 'Attempted AI constitutional amendment',
    });
    const staged = brain.submitDiscoveryCandidate({
      submittedBy: 'EVOLUTION_3D_WORKER',
      proposedTier: 'PROVISIONAL_RESEARCH',
      title: 'WebGPU Compute Shader Relief Acceleration Discovery',
      content: 'Verified benchmark pattern for accelerating 31-layer normal baking on WebGPU-capable browsers while keeping WebGL2 fallback.',
      evidenceRef: 'out/global_integration_engine/global_integration_evidence.json',
    });
    const rejectBotPromote = brain.promoteDiscoveryCandidate({
      candidateId: staged.candidateId,
      approvedBy: 'autonomous_bot',
    });
    const humanPromote = brain.promoteDiscoveryCandidate({
      candidateId: staged.candidateId,
      approvedBy: 'FOUNDER_GEORGE_VERIFIED',
      approvalNote: 'Verified evidence and approved for institutional manufacturing memory.',
    });
    tests.push({
      id: 'B07_COLLECTIVE_LEARNING_STAGING_AND_HUMAN_PROMOTION_GATE',
      passed:
        rejectConst.code === 'AUTONOMOUS_CONSTITUTIONAL_CHANGE_FORBIDDEN' &&
        staged.ok === true &&
        staged.epistemicTier === 'PROVISIONAL_RESEARCH' &&
        rejectBotPromote.code === 'HUMAN_VERIFICATION_REQUIRED_FOR_PROMOTION' &&
        humanPromote.ok === true &&
        humanPromote.epistemicTier === 'VERIFIED_FACT',
      metrics: {
        rejectConstCode: rejectConst.code,
        rejectBotCode: rejectBotPromote.code,
        promotedRecordId: humanPromote.promotedRecordId,
      },
    });

    // B08: Decision Support Engine (Contradictions, Blockers, Duplication Checks & Ranked Opportunities)
    const decisionReport = brain.runDecisionSupportAnalysis();
    const decisionPath = path.join(absOut, 'decision_support_report.json');
    fs.writeFileSync(decisionPath, JSON.stringify(decisionReport, null, 2));
    tests.push({
      id: 'B08_DECISION_SUPPORT_ENGINE_CONTRADICTIONS_AND_OPPORTUNITIES',
      passed:
        decisionReport.contradictionsDetected.length >= 2 &&
        decisionReport.missingInformationAndExternalBlockers.length >= 3 &&
        decisionReport.duplicationAndConsolidationChecks.duplicateSolnikPersonalitiesDetected === 0 &&
        decisionReport.duplicationAndConsolidationChecks.nonCommercialTechQuarantinedFromProd.length >= 1 &&
        decisionReport.rankedImprovementOpportunities.length >= 3,
      metrics: {
        contradictions: decisionReport.contradictionsDetected.length,
        blockers: decisionReport.missingInformationAndExternalBlockers.length,
        opportunities: decisionReport.rankedImprovementOpportunities.length,
      },
    });

    // B09: All 29 Canonical Worlds Connected + Strict Partition Isolation (Public world CANNOT read FOUNDER_RESTRICTED or PRIVATE_CITIZEN!)
    let all29Connected = true;
    for (const w of CANONICAL_29_WORLDS) {
      const r = brain.queryAsWorld(w.worldId, 'PROVADIA', { limit: 3 });
      if (!r.ok || r.worldId !== w.worldId) { all29Connected = false; break; }
    }
    const pubLeakCheck = brain.queryAsWorld('W04_LIVING_AGORA', 'CONST-007 PRIVATE_CITIZEN Mint pricing conflict', { limit: 20 });
    const leakedRestricted = pubLeakCheck.results.some((r) => r.privacyPartition === 'FOUNDER_RESTRICTED' || r.privacyPartition === 'PRIVATE_CITIZEN' || r.privacyPartition === 'INTERNAL_ENGINEERING');
    tests.push({
      id: 'B09_ALL_29_WORLDS_CONNECTED_AND_PARTITION_ISOLATED',
      passed: all29Connected && !leakedRestricted,
      metrics: { worldsVerified: CANONICAL_29_WORLDS.length, all29Connected, leakedRestricted },
    });

    // B10: Persistent Recovery (Integrity Audit -> Verified Backup -> Corrupt/Wipe -> Reject Bad SHA -> Restore Clean!)
    const preIntegrity = brain.verifyIntegrity();
    const backup = brain.createVerifiedBackup(path.join(absOut, 'backups'));
    const badRestore = brain.restoreFromVerifiedBackup({
      snapshotPath: backup.snapshotPath,
      expectedSha256: '0000000000000000000000000000000000000000000000000000000000000000',
    });
    // Simulate severe interruption/data loss in knowledge_records
    brain.db.exec('DELETE FROM knowledge_records; DELETE FROM knowledge_fts;');
    const wipedCount = brain.db.prepare('SELECT COUNT(*) AS c FROM knowledge_records').get().c;
    const restored = brain.restoreFromVerifiedBackup({
      snapshotPath: backup.snapshotPath,
      expectedSha256: backup.snapshotSha256,
    });
    tests.push({
      id: 'B10_PERSISTENT_RECOVERY_BACKUP_TAMPER_BLOCK_AND_RESTORE',
      passed:
        preIntegrity.ok === true &&
        backup.ok === true &&
        badRestore.code === 'BACKUP_SHA256_MISMATCH' &&
        wipedCount === 0 &&
        restored.ok === true &&
        restored.integrity.ok === true &&
        restored.restoredRecords >= 100,
      metrics: {
        auditEntries: restored.integrity.auditEntriesCount,
        restoredRecords: restored.restoredRecords,
        snapshotSha256: backup.snapshotSha256,
      },
    });

    // B11: Solnik Connectivity (Preserves Hosted Solnik MCR-0150 Without Replacing or Forking Memory)
    const solnikCtx = brain.buildSharedIntelligenceContext({
      consumerId: 'SOLNIK_LCIA_FCES_BRIDGE',
      worldId: 'W01_THE_ETERNAL_ARCHIVE',
      query: 'Solnik MCR-0150 Living Coin',
    });
    tests.push({
      id: 'B11_SOLNIK_CONNECTIVITY_PRESERVES_CANONICAL_HOSTED_BRAIN',
      passed:
        LIVING_BRAIN_GOVERNANCE.replacesSolnik === false &&
        LIVING_BRAIN_GOVERNANCE.replacesLivingHeart === false &&
        LIVING_BRAIN_GOVERNANCE.replacesEvolution === false &&
        LIVING_BRAIN_GOVERNANCE.replacesSovereignShield === false &&
        solnikCtx.ok === true &&
        solnikCtx.packet.canonicalSolnikPreserved === 'MCR-0150' &&
        solnikCtx.packet.hostedSolnikMemoryUntouched === true,
      metrics: {
        canonicalSolnik: solnikCtx.packet.canonicalSolnikPreserved,
        factsProvidedToSolnik: solnikCtx.packet.factsCount,
      },
    });

    // B12: Privacy DLP Firewall (Credentials/PII Blocked) & Hard Non-Authority Guard (All 7 Forbidden Actions Blocked)
    const blkApiKey = brain.upsertKnowledgeRecord({
      recordId: 'BAD:KEY',
      title: 'Leaked Key Test',
      domain: 'test',
      sourceProvenance: 'test',
      content: 'SovereignLocal4683 key ' + 'sk-or-v1-' + '1234567890abcdef1234567890abcdef',
    });
    const blkSsn = brain.upsertKnowledgeRecord({
      recordId: 'BAD:PII',
      title: 'Citizen PII Test',
      domain: 'test',
      sourceProvenance: 'test',
      content: 'Private citizen SSN 123-45-6789',
    });
    const blkActions = FORBIDDEN_AUTONOMOUS_ACTIONS.map((a) => brain.requestAutonomousAction({ action: a }));
    const all7Blocked = blkActions.every((r) => r.ok === false && r.code === 'LIVING_BRAIN_FORBIDDEN_AUTHORITY_ACTION');
    tests.push({
      id: 'B12_PRIVACY_DLP_AND_CONSTITUTIONAL_NON_AUTHORITY_GUARD',
      passed:
        blkApiKey.code === 'CREDENTIALS_OR_PII_FORBIDDEN_IN_SHARED_MEMORY' &&
        blkSsn.code === 'CREDENTIALS_OR_PII_FORBIDDEN_IN_SHARED_MEMORY' &&
        all7Blocked === true &&
        brain.verifyIntegrity().ok === true,
      metrics: {
        apiKeyBlockCode: blkApiKey.code,
        piiBlockCode: blkSsn.code,
        forbiddenActionsBlockedCount: blkActions.length,
        finalIntegrityValid: brain.verifyIntegrity().ok,
      },
    });

    const passedCount = tests.filter((t) => t.passed).length;
    const finalStatus = brain.getStatus();
    const evidence = {
      schemaVersion: '1.0.0',
      brainVersion: LIVING_BRAIN_VERSION,
      suite: 'THE PROVADIA LIVING BRAIN Verification Suite (Module 34 — All 12 Capabilities)',
      verifiedAtIso: new Date().toISOString(),
      governance: LIVING_BRAIN_GOVERNANCE,
      liveExternalCallsMade: 0,
      liveHostingerServicesTouched: 0,
      realSpendUsd: 0.0,
      allTestsPassed: passedCount === tests.length,
      passedCount,
      totalTests: tests.length,
      totalDurationMs: Date.now() - t0,
      brainStatus: finalStatus,
      tests,
    };
    const evidencePath = path.join(absOut, 'living_brain_evidence.json');
    fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
    return { evidence, evidencePath, decisionPath, backup };
  } finally {
    brain.close();
  }
}
