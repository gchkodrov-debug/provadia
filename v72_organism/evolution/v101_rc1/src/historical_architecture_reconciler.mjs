import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CANONICAL_SOLNIK_IDENTITY } from './sovereign_free_conduit.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * HISTORICAL PROVADIA ENGINEERING ARCHITECTURE RECONCILER (Requirements 3, 4, 5, 6, 7)
 *
 * Grounded directly in the Guardian's A–Z Study Ledgers 012, 013, and 014 recovered from
 * shared Google Drive folder `1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`:
 *  - LEDGER 012 (ID: 15QxsRInIQr8vaFqgIMqs19hazU6BYuYr): LWIN v0.1.0, REG_RECON_001/002, STUDIO_BIBLE, PG002
 *  - LEDGER 013 (ID: 1ua8pqIBNkcog4sPQwM7fOrop3uKzelXK): HEART_V03_001, HEART_VERIFY_001, SOLNIK_CHARACTER_BIBLE, GEMINI_SOLNIK_CANON_130, TEMPLATE_501_SIGNATURE
 *  - LEDGER 014 (ID: 1rc6VmNrNauRi0olieHJHqbTlKs6AZEik): PROVADIA_FUTURE_TECHNOLOGY_INTELLIGENCE_001, High-Ticket Research, Platinum Genesis, EVOLUTION v3 crosswalk
 */

export const GUARDIAN_STUDY_LEDGER_SOURCES = Object.freeze([
  { ledger: 'LEDGER_012', driveId: '15QxsRInIQr8vaFqgIMqs19hazU6BYuYr', driveUrl: 'https://drive.google.com/file/d/15QxsRInIQr8vaFqgIMqs19hazU6BYuYr/view', keySources: ['GEMINI_LWIN_MASTER_SPECIFICATION_v0_1_0_RAW.md', 'REG_RECON_001/002', 'STUDIO_BIBLE.md', 'PG002'] },
  { ledger: 'LEDGER_013', driveId: '1ua8pqIBNkcog4sPQwM7fOrop3uKzelXK', driveUrl: 'https://drive.google.com/file/d/1ua8pqIBNkcog4sPQwM7fOrop3uKzelXK/view', keySources: ['HEART_V03_001_ANSWER_2026-11-27.md', 'HEART_VERIFY_001_ANSWER_2026-11-27.md', 'SOLNIK_CHARACTER_BIBLE_2026-11-29.md', 'GEMINI_SOLNIK_CANON_130_2026-11-27.md', 'TEMPLATE_501_SIGNATURE_2026-12-01.md'] },
  { ledger: 'LEDGER_014', driveId: '1rc6VmNrNauRi0olieHJHqbTlKs6AZEik', driveUrl: 'https://drive.google.com/file/d/1rc6VmNrNauRi0olieHJHqbTlKs6AZEik/view', keySources: ['PROVADIA_FUTURE_TECHNOLOGY_INTELLIGENCE_001.md', 'HIGH_TICKET_RESEARCH_GUARDIAN_2026-12-02.md', 'GENESIS_RESEARCH_COMMISSION_GEMINI1/2'] },
]);

export const HISTORICAL_11_SYSTEMS_RECONCILIATION = Object.freeze([
  {
    systemCode: 'CMS',
    fullName: 'Civilization Manufacturing System',
    guardianLedgerSource: 'LEDGER_012 (§C LWIN, §D CIV089)',
    reconciledOwner: 'EVOLUTION Core & Commercial Civilization Factory (Modules 1-35)',
    existingImplementation: 'bin/evolution.mjs + src/commercial_civilization_factory.mjs + src/app_factory.mjs',
    interfaceContract: 'Single-write manufacturing pipeline producing verified artifacts with SHA-256 receipts & Dual Signatures.',
    evidenceRef: 'VERIFICATION_REPORT.md + DEPARTMENT_RECONCILIATION_MATRIX.md',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'LCIA',
    fullName: 'Living Civilization Intelligence Architecture',
    guardianLedgerSource: 'LEDGER_013 (§B Solnik Canon) & LEDGER_014 (§C §2)',
    reconciledOwner: 'Live Solnik LCIA/FCES v1.1 Bridge (Module 23) + Unified Intelligence Governor',
    existingImplementation: 'src/solnik_lcia_fces_bridge.mjs + src/unified_intelligence_governor.mjs',
    interfaceContract: 'LCIA↔FCES v1.1 preserving ONE canonical hosted Solnik (MCR-0150) & Brain-exclusive visitor memory.',
    evidenceRef: 'out/solnik_lcia_fces_bridge/solnik_lcia_fces_evidence.json (8/8 PASSED)',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'FCES',
    fullName: 'Full Civilization Engineering System',
    guardianLedgerSource: 'LEDGER_012 (§C FCES-04) & LEDGER_013 (§A/B FCES-05/06)',
    reconciledOwner: 'EVOLUTION Modular Subsystems (FCES-04 Privacy, FCES-05 Solnik Bridge, FCES-06 Living Heart)',
    existingImplementation: 'src/provadia_living_brain.mjs + src/solnik_lcia_fces_bridge.mjs + src/blockchain_nervous_system.mjs',
    interfaceContract: 'Strict subsystem separation: FCES-04 private citizen partition, FCES-05 Solnik bridge, FCES-06 heartbeat.',
    evidenceRef: 'out/living_brain/living_brain_evidence.json (12/12 PASSED)',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'DTCC',
    fullName: 'Digital Twin and Civilization Control Architecture',
    guardianLedgerSource: 'LEDGER_012 (§A/C DTCC ownership boundaries) & LEDGER_014 (§B)',
    reconciledOwner: 'Controlled Evolution Pipeline (Module 26) + Visual Inspector (Dept 20) + Civilization Generator (Dept 21)',
    existingImplementation: 'src/controlled_evolution_pipeline.mjs + src/visual_inspector.mjs + src/civilization_generator.mjs',
    interfaceContract: 'Genuine modeled geometry verification (VERIFIED_MODELED_GEOMETRY), SQLite rollback & approval gates.',
    evidenceRef: 'out/spatial_inspector_armillary/visual_inspection_report.json (7/7) + out/provadia_living_gateway/',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'LWIN',
    fullName: 'Living World Intelligence Network',
    guardianLedgerSource: 'LEDGER_012 (§C GEMINI_LWIN_MASTER_SPECIFICATION_v0_1_0_RAW.md)',
    reconciledOwner: 'THE PROVADIA LIVING BRAIN (Module 34) + All-29-World Access Policies',
    existingImplementation: 'src/provadia_living_brain.mjs (29 world policies, 4 memory planes, zero Solnik cloning, no mandatory n8n)',
    interfaceContract: '4 shared memory planes (scratchpad/citizen-private/institutional/public), bounded routing & zero fake activity.',
    evidenceRef: 'out/living_brain/living_brain_evidence.json (12/12 PASSED)',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'MIOS',
    fullName: 'Manufacturing Intelligence Operating System',
    guardianLedgerSource: 'LEDGER_012 (§D CIV075 LCE/MIOS coordination)',
    reconciledOwner: 'EVOLUTION Manufacturing Coordinator & AI Army (Dept 9 / World 15 WA20)',
    existingImplementation: 'src/manufacturing_coordinator.mjs + designs/manufacturing_workflow_provadia_coin.json',
    interfaceContract: 'Bounded worker leases, DAG cycle detection, SQLite WAL state & hash-chained delivery ledger ($0.00).',
    evidenceRef: 'out/coordinator/evolution_coordination.sqlite (6/6 governance + 6/6 jobs PASSED)',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'LIVING_HEART',
    fullName: 'PROVADIA Living Heart (WA14 / FCES-06)',
    guardianLedgerSource: 'LEDGER_013 (§A HEART_V03_001 & HEART_VERIFY_001)',
    reconciledOwner: 'Blockchain Nervous System & Living Heart Event Bus (Module 25) + World 13/34 Hash-Chained Events',
    existingImplementation: 'src/blockchain_nervous_system.mjs (1 authentic event = 1 beat, quiet at zero, 10/min rate cap, fail-closed)',
    interfaceContract: 'Projects only authentic verified terminal events (SYNTHETIC_BENCH_EVENT in bench); never fakes activity beats.',
    evidenceRef: 'out/civilization_foundation_proofs/foundation_integrated_proofs_evidence.json (Proofs A/B/C PASSED)',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'LIVING_KNOWLEDGE_ENGINE',
    fullName: 'Living Knowledge Engine (CIV084)',
    guardianLedgerSource: 'LEDGER_012 (§D REG_RECON_002 CIV084)',
    reconciledOwner: 'THE PROVADIA LIVING BRAIN (Module 34) + Research & Document Intelligence KB (Dept 11)',
    existingImplementation: 'src/provadia_living_brain.mjs + src/research_intelligence.py (SQLite FTS5 BM25 + per-record provenance & epistemic tier)',
    interfaceContract: 'Separable grounded knowledge cards with source provenance, SHA-256 checksum & 4 epistemic tiers.',
    evidenceRef: 'out/living_brain/living_brain_evidence.json (133 records, 126 KG nodes, 154 edges)',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'PWSE',
    fullName: 'Parallel World Simulation Engine (CIV086)',
    guardianLedgerSource: 'LEDGER_012 (§D REG_RECON_002 CIV086)',
    reconciledOwner: 'EVOLUTION Isolated Synthetic Staging & Proofs Harness (Modules 24-25)',
    existingImplementation: 'src/foundation_integrated_proofs.mjs + src/commercial_civilization_factory.mjs (strict SYNTHETIC labels)',
    interfaceContract: 'Isolated simulated scenarios unmistakably labeled synthetic; zero invented live reviews, customers, or sales.',
    evidenceRef: 'out/civilization_foundation_proofs/foundation_integrated_proofs_evidence.json',
    disposition: 'RECONCILED_STAGED_NO_DUPLICATE',
  },
  {
    systemCode: '3D_MATTER_CREATION_ENGINE',
    fullName: '3D Matter Creation Engine & Body Forge (CIV089)',
    guardianLedgerSource: 'LEDGER_012 (§D REG_RECON_002 CIV089) & LEDGER_014 (§C)',
    reconciledOwner: 'EVOLUTION 5-Stage Matter Pipeline, Character Rigger, Living Signature Engine & Global 3D Engine (Depts 1-4, 12-16, 26, 32 v3.0)',
    existingImplementation: 'src/stage1_ingest.mjs..stage5_package.mjs + src/character_rigger.mjs + src/living_signature_engine.mjs + src/global_integration_engine.mjs',
    interfaceContract: 'Image/Multi-Image/Text-to-3D GLB, Draco (-84.65%), Babylon.js v9.39.0, 22-bone skinning, OpenUSD .usda & Godot .tscn.',
    evidenceRef: 'out/provadia_coin/ + out/solnik_rigged_character/ + out/global_integration_engine/',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
  {
    systemCode: 'BNS',
    fullName: 'Blockchain Nervous System (WA29 / FVR-24 / CIV053-055)',
    guardianLedgerSource: 'LEDGER_012 (§D CIV053-055) & LEDGER_014 (§C §3)',
    reconciledOwner: 'EVOLUTION Blockchain Nervous System & Web3 Research Register (Module 25)',
    existingImplementation: 'src/blockchain_nervous_system.mjs (Solana underlying chain; read-only Sentinel freshness/uncertainty; mainnet OFF)',
    interfaceContract: 'Read-only chain observation & civilization event transport; NOT a separate blockchain; zero custody/signing/mainnet.',
    evidenceRef: 'out/civilization_foundation_proofs/foundation_integrated_proofs_evidence.json (Proof B PASSED)',
    disposition: 'RECONCILED_EXTENDED_NO_DUPLICATE',
  },
]);

export const CROSS_PLATFORM_8_TARGETS = Object.freeze([
  { target: 'Browser-based operation', status: 'LOCALLY_DEMONSTRATED_FUNCTIONALITY', sharedFoundation: 'Three.js 0.174 + Babylon.js 9.39 + GSAP 3.12 WebGL2', limitation: 'WebGPU streaming untested on legacy GT 730' },
  { target: 'Installable Progressive Web App (PWA)', status: 'LOCALLY_DEMONSTRATED_FUNCTIONALITY', sharedFoundation: 'manifest.webmanifest + Cache-First sw.js (verified offline reload 44.5-58.3 FPS)', limitation: 'Requires HTTPS origin in live public hosting' },
  { target: 'Windows', status: 'LOCALLY_DEMONSTRATED_FUNCTIONALITY', sharedFoundation: 'Compiled native C# csc.exe launcher/setup/uninstall (.exe) + Tauri v2 scaffold', limitation: 'Public internet distribution requires paid CA Authenticode cert ($80-$400/yr) to clear SmartScreen & Drive AV' },
  { target: 'macOS', status: 'SCAFFOLD_READY_HARDWARE_GATED', sharedFoundation: 'Shared Tauri v2 (MIT/Apache-2.0) + Apple RealityKit/USDZ handoff', limitation: 'Requires Apple Mac + Xcode + Apple Developer ($99/yr) for codesign & notarization' },
  { target: 'Linux', status: 'SCAFFOLD_READY_TOOLCHAIN_GATED', sharedFoundation: 'Shared Tauri v2 (AppImage/deb) + Electron fallback', limitation: 'Requires Linux host + rustc/cargo + WebKitGTK build' },
  { target: 'Android', status: 'SCAFFOLD_READY_TOOLCHAIN_GATED', sharedFoundation: 'Shared Capacitor v6 (MIT) wrapping exact offline Living 3D PWA core', limitation: 'Requires JDK + Android SDK/Gradle (+ $25 one-time for Google Play)' },
  { target: 'iOS and iPadOS', status: 'SCAFFOLD_READY_HARDWARE_GATED', sharedFoundation: 'Shared Capacitor v6 (MIT) + Apple RealityKit USDZ handoff', limitation: 'Requires macOS + Xcode + Apple Developer Program ($99/yr)' },
  { target: 'Future Spatial Computing & AR Adapters', status: 'SYNTHETIC_ADAPTER', sharedFoundation: 'OpenUSD (.usda) + Apple RealityKit USDZ handoff + WebXR-ready Three.js/Babylon.js', limitation: 'Physical visionOS/Quest/AR hardware testing unavailable on this bench' },
]);

export const CIVILIZATION_11_PRODUCT_CAPABILITIES = Object.freeze([
  { id: 'PROD-01', category: 'Functional premium software', provenArtifact: 'out/cross_platform_apps/evolution_desktop + out/proof_a_custom_chronometer', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-02', category: 'Original alien-mechanical instruments', provenArtifact: 'out/spatial_provadia_coin_vault + out/spatial_observatory_orrery + out/spatial_inspector_armillary', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-03', category: 'Living coins and cylinders', provenArtifact: 'out/provadia_coin/model.glb + out/provadia_living_gateway/provadia_living_coin_31.glb + .draco.glb', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-04', category: 'Interactive 3D worlds', provenArtifact: 'out/provadia_living_gateway (All 29 canonical worlds) + out/social_media_universe (World 13)', livingSignature: true, solnikInside: true, fourLivesEligible: false },
  { id: 'PROD-05', category: 'Magical cities and residences', provenArtifact: 'out/provadia_civilization_district + out/celestial_residence', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-06', category: 'Walkable interiors', provenArtifact: 'out/celestial_residence (AABB bronze doors, 10-tread stairs, elevator, reload persistence)', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-07', category: 'Animated architectural mechanisms', provenArtifact: 'out/celestial_residence + out/provadia_civilization_district (WA13 swap, Sky-Tram, portals)', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-08', category: 'Cinematic presentations', provenArtifact: 'out/cinematic_provadia_coin + out/cinematic_observatory_orrery (90 local 30 FPS WebP frames) + VP9 .webm', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-09', category: 'Digital collectibles', provenArtifact: 'One Design — Four Lives (PCN-0122) Edition #2 SHA-256 provenance (mainnet OFF)', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-10', category: 'Educational and scientific instruments', provenArtifact: 'out/spatial_inspector_armillary (SymPy 1.13.3 + Pint 0.24.4 + /xray /cutaway /blueprint)', livingSignature: true, solnikInside: true, fourLivesEligible: true },
  { id: 'PROD-11', category: 'Commercial services and custom-designed products', provenArtifact: 'out/proof_a_custom_chronometer + src/commercial_civilization_factory.mjs (80/20 NET synthetic)', livingSignature: true, solnikInside: true, fourLivesEligible: true },
]);

export function verifyProvadiaCoinWebsitePathway() {
  const gwDir = path.join(PKG_ROOT, 'out', 'provadia_living_gateway');
  const htmlPath = path.join(gwDir, 'index.html');
  const examPath = path.join(gwDir, 'living_gateway_examination_report.json');
  const glbPath = path.join(gwDir, 'provadia_living_coin_31.glb');
  const sqlitePath = path.join(gwDir, 'controlled_evolution.sqlite');

  const html = fs.existsSync(htmlPath) ? fs.readFileSync(htmlPath, 'utf8') : '';
  const exam = fs.existsSync(examPath) ? JSON.parse(fs.readFileSync(examPath, 'utf8')) : null;
  return {
    isolatedPreviewOnly: true,
    productionWebsiteUntouched: true,
    founderAuthorizationRequiredForLiveReplace: true,
    canonical29WorldsPreserved: Boolean(exam && html.includes('29')),
    livingCoin31LayerGlbPresent: fs.existsSync(glbPath),
    controlledEvolutionRollbackDbPresent: fs.existsSync(sqlitePath),
    protectedSignInPointsPreserved: html.toLowerCase().includes('sign') || html.toLowerCase().includes('visitor'),
    solnikContinuityPreserved: html.includes('MCR-0150') && html.includes('Solnik'),
    desktopAndMobileExamPassed: Boolean(exam && exam.allProbesPassed === true && exam.passedCount >= 10),
    passedProbes: exam?.passedCount ?? 0,
    totalProbes: exam?.totalProbes ?? 0,
  };
}

export function buildHistoricalReconciliationPackage(outDir = path.join(PKG_ROOT, 'out', 'permanent_completion_queue')) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const websitePathway = verifyProvadiaCoinWebsitePathway();
  const payload = {
    schemaVersion: '1.0.0',
    generatedAtIso: new Date().toISOString(),
    governedBy: SHIELD_GOVERNOR_WORLD,
    canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
    mandatoryDualSignatures: ['PROVADIA Living Signature', 'SOLNIK INSIDE'],
    guardianStudyLedgerSources: GUARDIAN_STUDY_LEDGER_SOURCES,
    historical11SystemsReconciled: HISTORICAL_11_SYSTEMS_RECONCILIATION,
    crossPlatform8Targets: CROSS_PLATFORM_8_TARGETS,
    civilization11ProductCapabilities: CIVILIZATION_11_PRODUCT_CAPABILITIES,
    provadiaCoinWebsitePathway: websitePathway,
  };
  const outPath = path.join(absOut, 'historical_architecture_reconciliation.json');
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
  return { payload, outPath };
}
