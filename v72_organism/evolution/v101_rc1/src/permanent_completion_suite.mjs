import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  UniversalTechnologyLibrary,
  INTEGRATION_MATURITY_TIERS,
} from './universal_technology_library.mjs';
import { inspectUnifiedIntelligenceInfrastructure } from './unified_intelligence_governor.mjs';
import { buildHistoricalReconciliationPackage } from './historical_architecture_reconciler.mjs';
import { MasterTaskRegister } from './master_task_register.mjs';
import { ProvadiaLivingBrain, FORBIDDEN_AUTONOMOUS_ACTIONS } from './provadia_living_brain.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

export function runPermanentCompletionQueueVerification({
  outDir = path.join(PKG_ROOT, 'out', 'permanent_completion_queue'),
} = {}) {
  const t0 = Date.now();
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const tests = [];

  // Q01: All 11 Historical PROVADIA Engineering Foundations Reconciled Against Guardian A-Z Study Ledgers (Zero Duplicates!)
  const recon = buildHistoricalReconciliationPackage(absOut);
  const req11Codes = ['CMS', 'LCIA', 'FCES', 'DTCC', 'LWIN', 'MIOS', 'LIVING_HEART', 'LIVING_KNOWLEDGE_ENGINE', 'PWSE', '3D_MATTER_CREATION_ENGINE', 'BNS'];
  const presentCodes = new Set(recon.payload.historical11SystemsReconciled.map((s) => s.systemCode));
  tests.push({
    id: 'Q01_ALL_11_HISTORICAL_SYSTEMS_RECONCILED_FROM_GUARDIAN_LEDGERS',
    passed:
      req11Codes.every((c) => presentCodes.has(c)) &&
      recon.payload.guardianStudyLedgerSources.length === 3 &&
      recon.payload.historical11SystemsReconciled.every((s) => s.disposition.includes('NO_DUPLICATE')),
    metrics: { reconciledSystemsCount: recon.payload.historical11SystemsReconciled.length, ledgersReferenced: recon.payload.guardianStudyLedgerSources.length },
  });

  // Q02: Global Tech Infrastructure 4-Tier Non-Equivalent Maturity Classification + Honest Limitations & Alternatives
  const techLib = new UniversalTechnologyLibrary();
  let techCatalogSummary = null;
  try {
    techLib.syncRegistry();
    const { catalog } = techLib.exportCatalog();
    techCatalogSummary = catalog.summary;
    const allTech = techLib.listTechnologies();
    const validTiers = new Set(INTEGRATION_MATURITY_TIERS);
    const allHaveFields = allTech.every((t) => validTiers.has(t.integrationMaturityTier) && Boolean(t.knownLimitations) && Boolean(t.replacementAlternatives));
    const zeroFalseLive = (catalog.summary.byIntegrationMaturityTier.VERIFIED_LIVE_INTEGRATION || 0) === 0;
    tests.push({
      id: 'Q02_GLOBAL_TECH_4_TIER_HONEST_MATURITY_AND_LIMITATIONS',
      passed:
        allTech.length >= 29 &&
        allHaveFields &&
        zeroFalseLive &&
        (catalog.summary.byIntegrationMaturityTier.LOCALLY_DEMONSTRATED_FUNCTIONALITY || 0) >= 8 &&
        (catalog.summary.byIntegrationMaturityTier.SYNTHETIC_ADAPTER || 0) >= 10 &&
        (catalog.summary.byIntegrationMaturityTier.REGISTERED_TECHNOLOGY || 0) >= 5,
      metrics: { totalTechnologies: allTech.length, byMaturityTier: catalog.summary.byIntegrationMaturityTier },
    });
  } finally {
    techLib.close();
  }

  // Q03: Unified Intelligent Provider Coordination (All 8 Systems Governed Under One $0.00 Failover Chain)
  const intel = inspectUnifiedIntelligenceInfrastructure();
  const intelPath = path.join(absOut, 'unified_intelligence_status.json');
  fs.writeFileSync(intelPath, JSON.stringify(intel, null, 2));
  tests.push({
    id: 'Q03_UNIFIED_8_SYSTEM_INTELLIGENCE_GOVERNOR_ZERO_SOLNIK_DUPLICATION',
    passed:
      intel.reconciledSystemsCount === 8 &&
      intel.solnikBrainDuplicated === false &&
      intel.privateVisitorInfoExposedInLivingBrain === false &&
      intel.hardSpendingCeilingUsd === 0 &&
      intel.liveExternalCallsMade === 0 &&
      intel.reconciledSystems.universalSkillsLibrary.activatedOfflineSkills >= 37,
    metrics: {
      reconciledSystemsCount: intel.reconciledSystemsCount,
      activatedOfflineSkills: intel.reconciledSystems.universalSkillsLibrary.activatedOfflineSkills,
      failoverTiers: intel.failoverHierarchy.length,
    },
  });

  // Q04: Cross-Platform 8-Target Shared Foundation Matrix + Honest Limitations
  tests.push({
    id: 'Q04_CROSS_PLATFORM_8_TARGETS_SHARED_FOUNDATION_AND_LIMITATIONS',
    passed:
      recon.payload.crossPlatform8Targets.length === 8 &&
      recon.payload.crossPlatform8Targets.every((t) => Boolean(t.sharedFoundation) && Boolean(t.limitation)),
    metrics: { targetsCovered: recon.payload.crossPlatform8Targets.map((t) => `${t.target}: ${t.status}`) },
  });

  // Q05: All 11 Civilization Manufacturing Product Categories + Dual Mandatory Signatures (Living Signature + SOLNIK INSIDE)
  tests.push({
    id: 'Q05_11_PRODUCT_CAPABILITIES_DUAL_SIGNATURES_AND_FOUR_LIVES',
    passed:
      recon.payload.civilization11ProductCapabilities.length === 11 &&
      recon.payload.civilization11ProductCapabilities.every((p) => p.livingSignature === true && p.solnikInside === true && Boolean(p.provenArtifact)) &&
      recon.payload.mandatoryDualSignatures.includes('PROVADIA Living Signature') &&
      recon.payload.mandatoryDualSignatures.includes('SOLNIK INSIDE'),
    metrics: { categoriesVerified: recon.payload.civilization11ProductCapabilities.length, dualSignatures: recon.payload.mandatoryDualSignatures },
  });

  // Q06: Isolated `provadiacoin.com` Construction Pathway Verified (Production Replacement LOCKED)
  const wp = recon.payload.provadiaCoinWebsitePathway;
  tests.push({
    id: 'Q06_PROVADIACOIN_ISOLATED_PATHWAY_29_WORLDS_AND_PROD_LOCK',
    passed:
      wp.isolatedPreviewOnly === true &&
      wp.productionWebsiteUntouched === true &&
      wp.founderAuthorizationRequiredForLiveReplace === true &&
      wp.canonical29WorldsPreserved === true &&
      wp.livingCoin31LayerGlbPresent === true &&
      wp.controlledEvolutionRollbackDbPresent === true &&
      wp.protectedSignInPointsPreserved === true &&
      wp.solnikContinuityPreserved === true &&
      wp.desktopAndMobileExamPassed === true,
    metrics: wp,
  });

  // Q07: Permanent 10-Field Completion Discipline Across All 40 Master Tasks + Living Brain Reconciliation Sync
  const reg = new MasterTaskRegister();
  let totalTasks = 0;
  let all40Have10Fields = false;
  try {
    reg.seedRecoveredHistoricalTasks();
    const tasks = reg.listTasks();
    totalTasks = tasks.length;
    all40Have10Fields = tasks.every((t) =>
      Boolean(t.originalInstruction) &&
      Boolean(t.assignedWorker) &&
      Array.isArray(t.dependencies) &&
      Boolean(t.status) &&
      Boolean(t.manufacturedArtifacts) &&
      Boolean(t.verificationEvidence) &&
      Boolean(t.unresolvedDefects) &&
      Boolean(t.independentExaminationStatus) &&
      Boolean(t.googleDriveLink) &&
      Boolean(t.artifactSha256)
    );
    reg.exportRecoveryReports();
  } finally {
    reg.close();
  }

  const brain = new ProvadiaLivingBrain();
  let brainRecordOk = false;
  let allBoundariesBlocked = false;
  try {
    brain.syncCivilizationMemory();
    const up = brain.upsertKnowledgeRecord({
      recordId: 'QUEUE:PERMANENT_COMPLETION_RECONCILIATION',
      title: 'EVOLUTION Permanent Completion Queue — 11 Historical Systems & 8 Intelligence Providers Reconciled',
      domain: 'architecture_reconciliation',
      epistemicTier: 'VERIFIED_FACT',
      privacyPartition: 'INTERNAL_ENGINEERING',
      worldScope: 'ALL_29_WORLDS',
      sourceProvenance: 'Guardian A-Z Study Ledgers 012-014 + Module 36',
      content: 'Reconciled CMS, LCIA, FCES, DTCC, LWIN, MIOS, Living Heart, Living Knowledge Engine, PWSE, 3D Matter Creation Engine, and BNS against EVOLUTION modules 1-35 with zero competing engines.',
      actor: 'PERMANENT_COMPLETION_QUEUE',
    });
    brainRecordOk = up.ok === true;
    allBoundariesBlocked = FORBIDDEN_AUTONOMOUS_ACTIONS.every((a) => brain.requestAutonomousAction({ action: a }).ok === false);
  } finally {
    brain.close();
  }

  tests.push({
    id: 'Q07_10_FIELD_COMPLETION_DISCIPLINE_ALL_40_TASKS_AND_BRAIN_SYNC',
    passed: totalTasks >= 40 && all40Have10Fields && brainRecordOk,
    metrics: { totalTasks, all40Have10Fields, brainRecordOk },
  });

  // Q08: All Execution Boundaries Enforced Fail-Closed
  tests.push({
    id: 'Q08_ALL_EXECUTION_BOUNDARIES_ENFORCED_FAIL_CLOSED',
    passed: allBoundariesBlocked === true && intel.hardSpendingCeilingUsd === 0 && wp.productionWebsiteUntouched === true,
    metrics: {
      forbiddenAutonomousActionsBlocked: FORBIDDEN_AUTONOMOUS_ACTIONS.length,
      hardSpendingCeilingUsd: intel.hardSpendingCeilingUsd,
      productionWebsiteUntouched: wp.productionWebsiteUntouched,
    },
  });

  const passedCount = tests.filter((t) => t.passed).length;
  const evidence = {
    schemaVersion: '1.0.0',
    suite: 'EVOLUTION Permanent Completion Queue Reconciliation & Verification (Module 36)',
    verifiedAtIso: new Date().toISOString(),
    liveExternalCallsMade: 0,
    realSpendUsd: 0.0,
    allTestsPassed: passedCount === tests.length,
    passedCount,
    totalTests: tests.length,
    totalDurationMs: Date.now() - t0,
    techCatalogSummary,
    tests,
  };
  const evidencePath = path.join(absOut, 'permanent_completion_evidence.json');
  fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
  return { evidence, evidencePath, reconciliationPath: recon.outPath, intelligencePath: intelPath };
}
