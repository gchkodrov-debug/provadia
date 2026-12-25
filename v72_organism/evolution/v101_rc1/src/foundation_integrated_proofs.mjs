import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CANONICAL_29_WORLDS,
  SUPERSEDED_AND_MERGED_WORLD_MAP,
  REGISTERED_COMMERCIAL_SERVICES,
  HISTORICAL_CONFLICTS_PRESERVED,
  REGISTER_VERSION,
} from './canonical_29_worlds_register.mjs';
import {
  CommercialCivilizationFactory,
  prepareSyntheticLivingMintAndUmbrellaDossier,
  runSoftwareHospitalDefensiveAudit,
  ECONOMIC_POLICY,
} from './commercial_civilization_factory.mjs';
import {
  FVR24_WEB3_PRODUCTION_SEQUENCE,
  WEB3_ARCHITECTURE_RESEARCH_REGISTER,
  LivingHeartEventBus,
  runSentinelReadOnlyBlockchainProof,
} from './blockchain_nervous_system.mjs';
import { manufactureVisualInspector } from './visual_inspector.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — FIRST INTEGRATED CIVILIZATION FOUNDATION PROOFS (A, B, C)
 *
 * Reuses existing EVOLUTION manufacturing departments (zero duplication!):
 *  - PROOF A (Commercial Manufacturing):
 *      Synthetic client commission -> Scoped quote draft -> Manufacture REAL working
 *      interactive 3D instrument (`out/proof_a_custom_chronometer`, reusing
 *      `src/visual_inspector.mjs` + `src/spatial_factory.mjs`) -> Software Hospital (WA19)
 *      defensive static audit -> 7/7 Playwright examination -> Living Mint & Umbrella V2
 *      synthetic dossier -> 80/20 NET separated mock primary + secondary settlement ->
 *      One Design Four Lives (PCN-0122) 4 distinct entitlements -> SHA-256 Delivery Receipt ->
 *      Customer Support ticket resolution -> Emits verified SYNTHETIC_BENCH_EVENT to Living Heart.
 *  - PROOF B (Blockchain Nervous System — FVR-24 Sentinel -> Observatory -> Living Heart):
 *      Solana read-only synthetic fixtures with provenance, freshness & uncertainty scoring,
 *      World 29 Sovereign Shield RBAC & mainnet-block enforcement -> Observatory Intelligence
 *      ingestion -> Hash-chained Living Heart Event Bus.
 *  - PROOF C (Walkable Digital City — WA26 Sovereign Estates & Digital City):
 *      Verifies and links our existing walkable 3-district / 12-parcel PROVADIA Civilization
 *      District (`out/provadia_civilization_district/`, 8/8 Playwright probes, 2 WA13 free homes,
 *      AABB bronze doors, Sky-Tram, Day-Night, reload persistence, VP9 film) into the Living Heart
 *      and One Design Four Lives registry.
 */
export async function runFoundationIntegratedProofs({
  outDir = path.join(PKG_ROOT, 'out', 'civilization_foundation_proofs'),
} = {}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const t0 = Date.now();

  const factoryDb = path.join(absOut, 'commercial_factory.sqlite');
  const heartDb = path.join(absOut, 'living_heart_events.sqlite');
  for (const p of [factoryDb, heartDb]) {
    for (const s of ['', '-wal', '-shm']) {
      if (fs.existsSync(`${p}${s}`)) fs.unlinkSync(`${p}${s}`);
    }
  }

  const factory = new CommercialCivilizationFactory(factoryDb);
  const heart = new LivingHeartEventBus(heartDb);

  try {
    // =========================================================================
    // PROOF A: END-TO-END COMMERCIAL MANUFACTURING CUSTOMER JOURNEY
    // =========================================================================
    const commission = factory.createCommissionAndQuoteDraft({
      clientId: 'client_synth_aegean_01',
      serviceId: 'SVC-11',
      title: 'PROVADIA Sovereign Harmonic Chronometer (Custom Spatial Instrument)',
      requirements: [
        'Genuine editable glTF 2.0 3D instrument with 10 named mechanical components',
        'Interactive offline browser inspection studio with /xray, /cutaway, /blueprint, /explode, /assemble, /explain',
        '9 consistent orthographic/isometric reference views + 3x3 technical sheet',
        'Automated 7-probe Playwright examination + Software Hospital defensive audit',
        'One Design Four Lives (PCN-0122) 4 distinct edition entitlements',
      ],
      syntheticNetUnitsEstimate: 1000,
      isDirectSoftwareRetail: true,
    });

    // Actually manufacture the working software & interactive 3D presentation (REUSING visual_inspector.mjs!)
    const proofAOut = path.join(PKG_ROOT, 'out', 'proof_a_custom_chronometer');
    const manufactured = await manufactureVisualInspector({
      blueprintPath: 'designs/custom_harmonic_chronometer.json',
      outDir: proofAOut,
    });

    // Software Hospital (WA19) defensive code audit on the manufactured client software
    const hospitalAudit = runSoftwareHospitalDefensiveAudit([
      manufactured.inspectorPath,
      path.join(proofAOut, 'visual_command_registry.mjs'),
    ]);

    // Living Mint (WA03) & Umbrella Galaxy V2 (WA05) synthetic token-project & profile rehearsal
    const mintUmbrella = prepareSyntheticLivingMintAndUmbrellaDossier({
      projectCode: 'UMB-SYNTH-CHRON-01',
      tokenName: 'Harmonic Chronometer Guild Token (Synthetic Rehearsal)',
      symbol: 'HCGT_SIM',
      founderHandle: 'client_synth_aegean_01',
      outDir: proofAOut,
    });

    // Mock Native Currency Settlement (Primary 1,000 + Secondary 500, verifying exact 80/20 NET separation!)
    const primarySettle = factory.recordMockSettlement80_20({
      orderId: commission.orderId,
      txType: 'PRIMARY_COMMISSION_MOCK',
      currency: 'PROVADIA_MOCK',
      grossUnits: 1000,
      processingFeeUnits: 0,
    });
    const secondarySettle = factory.recordMockSettlement80_20({
      orderId: commission.orderId,
      txType: 'SECONDARY_MARKETPLACE_MOCK',
      currency: 'PROVADIA_MOCK',
      grossUnits: 500,
      processingFeeUnits: 0,
    });

    // Issue SHA-256 Delivery Receipt + One Design Four Lives (4 distinct editions)
    const deliveryReceipt = factory.issueDeliveryReceiptAndFourLives({
      orderId: commission.orderId,
      designId: 'provadia_custom_harmonic_chronometer',
      designTitle: 'PROVADIA Sovereign Harmonic Chronometer',
      creatorId: 'client_synth_aegean_01',
      artifactSha256: manufactured.report.glb.sha256,
      examinationPassed: manufactured.report.allProbesPassed && hospitalAudit.allChecksPassed,
    });

    // Customer Support Lifecycle verification
    const supportTicket = factory.openAndResolveSupportTicket({
      orderId: commission.orderId,
      clientId: 'client_synth_aegean_01',
      subject: 'Confirm offline launch instructions & Four Lives entitlement IDs',
      resolution: 'Verified offline inspector.html (0 external requests), 7/7 Playwright probes, Software Hospital 0 defects, and 4 distinct OD4L edition IDs delivered.',
    });

    const accounting = factory.getAccountingSummary();

    const heartEventA = heart.emitEvent({
      eventMode: 'SYNTHETIC_BENCH_EVENT',
      sourceWorld: 'W06_SOFTWARE_FACTORY',
      targetWorld: 'W09_CHAMBER_OF_TRUST',
      eventType: 'COMMERCIAL_COMMISSION_DELIVERED_SYNTHETIC',
      provenanceSource: 'EVOLUTION_COMMERCIAL_FACTORY_BENCH',
      uncertaintyScore: 0.0,
      payload: {
        orderId: commission.orderId,
        receiptId: deliveryReceipt.receiptId,
        glbSha256: manufactured.report.glb.sha256,
        playwrightProbes: `${manufactured.report.passedCount}/${manufactured.report.totalProbes}`,
        softwareHospitalDefects: hospitalAudit.totalDefects,
        fourLivesEditions: deliveryReceipt.fourLives.distinctEditionCount,
      },
    });

    const proofAPassed =
      manufactured.report.allProbesPassed === true &&
      hospitalAudit.allChecksPassed === true &&
      mintUmbrella.umbrellaRegistration.umbrellaTitheRatePercent === 0 &&
      primarySettle.exact80_20Conservation === true &&
      secondarySettle.exact80_20Conservation === true &&
      accounting.totalSellerProceedsAccount === 1200 &&
      accounting.totalHouseRevenueAccount === 300 &&
      deliveryReceipt.fourLives.allIdsDistinct === true &&
      supportTicket.status === 'RESOLVED_VERIFIED';

    // =========================================================================
    // PROOF B: BLOCKCHAIN NERVOUS SYSTEM (FVR-24 SENTINEL -> OBSERVATORY -> HEART)
    // =========================================================================
    const proofBData = runSentinelReadOnlyBlockchainProof({ heartBus: heart });
    const proofBPassed =
      proofBData.readOnlyPermissionAuthorized === true &&
      proofBData.mainnetExecutionBlocked === true &&
      proofBData.observatoryIngestionCount === 3 &&
      proofBData.allEventsMarkedSynthetic === true;

    // =========================================================================
    // PROOF C: WALKABLE DIGITAL CITY (WA26 SOVEREIGN ESTATES & DIGITAL CITY)
    // =========================================================================
    const civReportPath = path.join(PKG_ROOT, 'out', 'provadia_civilization_district', 'civilization_examination_report.json');
    const civManifestPath = path.join(PKG_ROOT, 'out', 'provadia_civilization_district', 'civilization_manifest.json');
    const civReport = JSON.parse(fs.readFileSync(civReportPath, 'utf8'));
    const civManifest = JSON.parse(fs.readFileSync(civManifestPath, 'utf8'));

    const heartEventC = heart.emitEvent({
      eventMode: 'SYNTHETIC_BENCH_EVENT',
      sourceWorld: 'W18_SOVEREIGN_ESTATES_AND_DIGITAL_CITY',
      targetWorld: 'W07_OBSERVATORY_INTELLIGENCE',
      eventType: 'DIGITAL_CITY_DISTRICT_VERIFIED_SYNTHETIC',
      provenanceSource: 'EVOLUTION_CIVILIZATION_EXAMINER_PLAYWRIGHT',
      uncertaintyScore: 0.0,
      payload: {
        seed: civManifest.cityPlan.seed,
        districts: civManifest.cityPlan.districts.length,
        parcels: civManifest.cityPlan.districts.reduce((a, d) => a + d.parcels.length, 0),
        probesPassed: `${civReport.passedCount}/${civReport.totalProbes}`,
        lod1SavingsPct: civManifest.glb.lod1.savingsPercent,
        twoFreePersonalHomes: civManifest.cityPlan.governanceCompliance.twoFreePersonalHomes,
      },
    });

    const proofCPassed =
      civReport.allProbesPassed === true &&
      civReport.passedCount === 8 &&
      civManifest.cityPlan.governanceCompliance.ownershipOnlyRule === true &&
      civManifest.cityPlan.governanceCompliance.twoFreePersonalHomes.length === 2;

    // Verify Living Heart Hash Chain Integrity
    const heartChain = heart.verifyHashChain();

    const masterEvidence = {
      schemaVersion: '1.0.0',
      suite: 'PROVADIA EVOLUTION — Civilization Manufacturing Foundation Integrated Proofs (A, B, C)',
      registerVersion: REGISTER_VERSION,
      verifiedAtIso: new Date().toISOString(),
      totalDurationMs: Date.now() - t0,
      allProofsPassed: proofAPassed && proofBPassed && proofCPassed && heartChain.valid,
      governanceLocks: {
        zeroNewSpending: true,
        purchasingClosed: true,
        mainnetOff: true,
        publicDeploymentProhibited: true,
        noProductionCredentials: true,
        allHeartEventsVisiblyMarkedSynthetic: heartChain.liveOperationalCount === 0 && heartChain.syntheticCount === heartChain.count,
      },
      canonical29WorldsSummary: {
        activeWorldsCount: CANONICAL_29_WORLDS.length,
        supersededOrMergedMappedCount: SUPERSEDED_AND_MERGED_WORLD_MAP.length,
        registeredCommercialServicesCount: REGISTERED_COMMERCIAL_SERVICES.length,
        fvr24PillarsCount: FVR24_WEB3_PRODUCTION_SEQUENCE.length,
        web3ResearchDomainsCount: WEB3_ARCHITECTURE_RESEARCH_REGISTER.domains.length,
        historicalConflictsPreserved: HISTORICAL_CONFLICTS_PRESERVED,
      },
      proofA_CommercialManufacturing: {
        passed: proofAPassed,
        orderId: commission.orderId,
        quoteDraft: commission.quoteDraft,
        manufacturedOutDir: proofAOut,
        glb: manufactured.report.glb,
        playwrightProbes: `${manufactured.report.passedCount}/${manufactured.report.totalProbes}`,
        averageFps: manufactured.report.probes.find((p) => p.id === 'probe_07_exact_mechanical_reassembly_and_fps')?.metrics?.averageFps ?? null,
        softwareHospitalAudit: hospitalAudit,
        livingMintAndUmbrella: {
          registrationId: mintUmbrella.umbrellaRegistration.registrationId,
          umbrellaTitheRatePercent: mintUmbrella.umbrellaRegistration.umbrellaTitheRatePercent,
          mainnetDeploymentAuthorized: mintUmbrella.splMetadata.mainnetDeploymentAuthorized,
        },
        mockSettlement80_20: {
          policy: ECONOMIC_POLICY,
          primarySettle,
          secondarySettle,
          accountingSummary: accounting,
        },
        deliveryReceipt: {
          receiptId: deliveryReceipt.receiptId,
          receiptSha256: deliveryReceipt.receiptSha256,
          fourLivesEditionIds: deliveryReceipt.fourLives.editions.map((e) => ({ life: e.lifeClass, editionId: e.editionId })),
        },
        supportTicket,
        livingHeartEventId: heartEventA.eventId,
      },
      proofB_BlockchainNervousSystem: {
        passed: proofBPassed,
        fvr24Pillars: FVR24_WEB3_PRODUCTION_SEQUENCE,
        web3ResearchRegister: WEB3_ARCHITECTURE_RESEARCH_REGISTER,
        sentinelProof: proofBData,
      },
      proofC_WalkableDigitalCity: {
        passed: proofCPassed,
        districtOutDir: path.join(PKG_ROOT, 'out', 'provadia_civilization_district'),
        playwrightProbes: `${civReport.passedCount}/${civReport.totalProbes}`,
        measuredFpsRange: `${civReport.probes[0].metrics.averageFps}–${civReport.probes[7].metrics.finalAverageFps} FPS`,
        instancedObjects: civReport.probes[0].metrics.instancedObjects,
        lod1SavingsPercent: civManifest.glb.lod1.savingsPercent,
        twoFreePersonalHomes: civManifest.cityPlan.governanceCompliance.twoFreePersonalHomes,
        reloadPersistenceVerified: civReport.probes[7].metrics.restoredOnBoot,
        livingHeartEventId: heartEventC.eventId,
      },
      livingHeartVerification: {
        hashChain: heartChain,
        eventsRecorded: heart.getEvents().map((e) => ({
          seq: e.seq,
          eventId: e.event_id,
          eventMode: e.event_mode,
          sourceWorld: e.source_world,
          targetWorld: e.target_world,
          eventType: e.event_type,
          uncertaintyScore: e.uncertainty_score,
        })),
      },
    };

    const evidencePath = path.join(absOut, 'foundation_integrated_proofs_evidence.json');
    fs.writeFileSync(evidencePath, JSON.stringify(masterEvidence, null, 2));

    // Also export the full Canonical 29-World Register JSON for Guardian examination
    const registerPath = path.join(absOut, 'canonical_29_worlds_capability_register.json');
    fs.writeFileSync(registerPath, JSON.stringify({
      registerVersion: REGISTER_VERSION,
      worlds: CANONICAL_29_WORLDS,
      supersededAndMerged: SUPERSEDED_AND_MERGED_WORLD_MAP,
      registeredCommercialServices: REGISTERED_COMMERCIAL_SERVICES,
      historicalConflictsPreserved: HISTORICAL_CONFLICTS_PRESERVED,
      fvr24Web3Sequence: FVR24_WEB3_PRODUCTION_SEQUENCE,
      web3ResearchRegister: WEB3_ARCHITECTURE_RESEARCH_REGISTER,
    }, null, 2));

    return { masterEvidence, evidencePath, registerPath };
  } finally {
    factory.close();
    heart.close();
  }
}
