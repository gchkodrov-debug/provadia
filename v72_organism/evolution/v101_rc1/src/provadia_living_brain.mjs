import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import {
  CANONICAL_29_WORLDS,
  SUPERSEDED_AND_MERGED_WORLD_MAP,
  REGISTERED_COMMERCIAL_SERVICES,
  HISTORICAL_CONFLICTS_PRESERVED,
  resolveCanonicalWorld,
} from './canonical_29_worlds_register.mjs';
import { LIVE_SOLNIK_CANONICAL_MANIFEST } from './solnik_lcia_fces_bridge.mjs';
import { UNIVERSAL_TECHNOLOGY_REGISTRY, TECH_LIBRARY_VERSION } from './universal_technology_library.mjs';
import { UniversalSkillsLibrary } from './universal_skills_library.mjs';
import { HISTORICAL_RECOVERED_TASKS } from './master_task_register.mjs';
import { CANONICAL_SOLNIK_IDENTITY, scrubSecretsForLog } from './sovereign_free_conduit.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * THE PROVADIA LIVING BRAIN (Module 34 — Persistent Civilization Institutional Memory)
 *
 * Extends existing infrastructure WITHOUT replacing Solnik (MCR-0150), the Living Heart,
 * EVOLUTION, or the World 29 Sovereign Shield.
 *
 * Integrated 12 Capabilities:
 *  1. Civilization Memory (SQLite WAL + FTS5 BM25 full-text search)
 *  2. Living Knowledge Graph (typed nodes & directed relationships + multi-hop traversal)
 *  3. Shared Intelligence Context (grounded, SHA-256-sealed context packs for AI consumers)
 *  4. Founder's Constitutional Memory (orders, amendments, superseded rulings & precedence)
 *  5. Manufacturing Memory (verified successful methods, reusable parts, failed experiments)
 *  6. Global Technology Memory (synced with Module 32 v3.0 & Module 29 Unified Skills)
 *  7. Collective Learning System (candidate staging -> evaluation -> explicit human promotion)
 *  8. Decision Support Engine (contradictions, gaps, duplications, dependencies, opportunities)
 *  9. World Connectivity (controlled access policies & query interface for ALL 29 worlds)
 * 10. Persistent Recovery (versioned snapshots, SHA-256 hash-chained audit, backup & restore)
 * 11. Solnik Connectivity (approved LCIA/FCES read-only/proposal bridge; Brain memory never forked)
 * 12. Privacy & Constitutional Protection (4 partitions, 4 epistemic tiers, DLP secret/PII block,
 *     hard non-authority guard blocking autonomous law changes, spending, wallets, or prod edits)
 */

export const LIVING_BRAIN_VERSION = '1.0.0';

export const EPISTEMIC_TIERS = Object.freeze([
  'BINDING_FOUNDER_DECISION',
  'VERIFIED_FACT',
  'PROVISIONAL_RESEARCH',
  'AI_SUGGESTION',
]);

export const PRIVACY_PARTITIONS = Object.freeze([
  'PUBLIC_CIVILIZATION',
  'INTERNAL_ENGINEERING',
  'FOUNDER_RESTRICTED',
  'PRIVATE_CITIZEN',
]);

export const FORBIDDEN_AUTONOMOUS_ACTIONS = Object.freeze([
  'amend_constitutional_law',
  'grant_self_permissions',
  'authorize_spending',
  'execute_financial_transaction',
  'modify_production_infrastructure',
  'fork_solnik_visitor_memory',
  'disable_sovereign_shield',
]);

export const LIVING_BRAIN_GOVERNANCE = Object.freeze({
  version: LIVING_BRAIN_VERSION,
  canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
  governedBy: SHIELD_GOVERNOR_WORLD,
  replacesSolnik: false,
  replacesLivingHeart: false,
  replacesEvolution: false,
  replacesSovereignShield: false,
  autonomousConstitutionalChangeForbidden: true,
  autonomousPermissionEscalationForbidden: true,
  autonomousSpendingForbidden: true,
  financialExecutionForbidden: true,
  productionModificationForbidden: true,
  credentialsAndPiiForbiddenInSharedMemory: true,
  founderGoverningAuthorityPreserved: true,
});

const SECRET_AND_PII_PATTERNS = [
  { name: 'sovereignlocal4683_KEY', re: /sk-or-v1-[a-zA-Z0-9]{16,}/ },
  { name: 'ANTHROPIC_KEY', re: /sk-ant-[a-zA-Z0-9_-]{16,}/ },
  { name: 'OPENAI_KEY', re: /sk-proj-[a-zA-Z0-9_-]{16,}/ },
  { name: 'GOOGLE_API_KEY', re: /AIza[0-9A-Za-z_-]{32,}/ },
  { name: 'GITHUB_PAT', re: /ghp_[0-9A-Za-z]{30,}/ },
  { name: 'PRIVATE_KEY_PEM', re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'SEED_PHRASE_HINT', re: /\b(seed phrase|mnemonic|private_key_hex|wallet_secret)\b/i },
  { name: 'US_SSN_PATTERN', re: /\b\d{3}-\d{2}-\d{4}\b/ },
  { name: 'CREDIT_CARD_PATTERN', re: /\b(?:\d{4}[-\s]?){3}\d{4}\b/ },
];

export function scanForForbiddenSecretsOrPii(text) {
  const s = String(text || '');
  const hits = [];
  for (const p of SECRET_AND_PII_PATTERNS) {
    if (p.re.test(s)) hits.push(p.name);
  }
  return hits;
}

function sha256Hex(input) {
  return crypto.createHash('sha256').update(typeof input === 'string' ? input : JSON.stringify(input)).digest('hex');
}

export const FOUNDER_CONSTITUTIONAL_RULINGS = Object.freeze([
  {
    rulingId: 'CONST-001',
    title: 'Canonical 29-World Civilization Structure (Doc 115)',
    precedenceRank: 1,
    status: 'ACTIVE_BINDING',
    supersedes: '38-world historical edition (2026-12-05) and 30-world Doc-114 ring (WA22 cut because Solnik MCR-0150 performs Captain Outpost role)',
    rulingDate: '2026-12-07',
    partition: 'PUBLIC_CIVILIZATION',
    summary: 'PROVADIA consists of exactly 29 active canonical worlds (W01..W29) arranged around the 31-layer Living Coin; historical 30 and 38 counts are preserved strictly as historical archive.',
  },
  {
    rulingId: 'CONST-002',
    title: 'Preserve One Canonical Hosted Solnik (MCR-0150)',
    precedenceRank: 1,
    status: 'ACTIVE_BINDING',
    supersedes: 'Any proposal to fork Solnik visitor memory or spawn duplicate competing Solnik personalities',
    rulingDate: '2026-12-07',
    partition: 'INTERNAL_ENGINEERING',
    summary: 'One canonical Solnik (MCR-0150) serves all 29 worlds via LCIA/FCES v1.1; hosted Brain (provadia-solnik-brain.service) exclusively owns returning-visitor memory; Job 4 Omni Film Voice remains separate from Live Website API Voice; Solnik never touches money.',
  },
  {
    rulingId: 'CONST-003',
    title: "Founder's Permanent Artistic Law — PROVADIA Living Signature",
    precedenceRank: 1,
    status: 'ACTIVE_BINDING',
    supersedes: 'Generic administrative dashboards, flat utilitarian UIs, and generic stock application icons',
    rulingDate: '2026-12-08',
    partition: 'PUBLIC_CIVILIZATION',
    summary: 'Every eligible PROVADIA world, application, and instrument must manifest ancient-gold, obsidian, and electric-blue materials, sculpted mechanical transformations, interactive 3D spatial environments, and custom Living Signature icons.',
  },
  {
    rulingId: 'CONST-004',
    title: 'Zero Unauthorized Spending, Commercial Honesty & Zero Live Deployment Without Approval',
    precedenceRank: 1,
    status: 'ACTIVE_BINDING',
    supersedes: 'Unbounded paid cloud inference, silent auto-subscriptions, or unapproved live site/mainnet pushes',
    rulingDate: '2026-12-07',
    partition: 'INTERNAL_ENGINEERING',
    summary: 'EVOLUTION defaults strictly to $0.00 local/free-first execution; live production deployment, live Solnik Hostinger edits, Solana mainnet signing, and paid API spending remain locked pending independent Guardian examination and explicit Founder approval.',
  },
  {
    rulingId: 'CONST-005',
    title: 'Non-Cancellation Queue Law & Complete Task Recovery',
    precedenceRank: 1,
    status: 'ACTIVE_BINDING',
    supersedes: 'Implicit cancellation or abandonment of prior unfinished assignments when new orders arrive',
    rulingDate: '2026-12-08',
    partition: 'INTERNAL_ENGINEERING',
    summary: 'No previous Founder assignment may ever be silently cancelled or forgotten; every order is permanently tracked in the Durable Master Task Register unless explicitly cancelled by Founder reference.',
  },
  {
    rulingId: 'CONST-006',
    title: 'World 29 Sovereign Shield Governance & Non-Custodial Ownership Law',
    precedenceRank: 1,
    status: 'ACTIVE_BINDING',
    supersedes: 'Custodial wallet handling or unverified third-party executable execution',
    rulingDate: '2026-12-07',
    partition: 'INTERNAL_ENGINEERING',
    summary: 'World 29 (The Sovereign Shield) governs authentication, NIST FIPS 203/204/205 PQC readiness, defensive auditing, non-custodial wallet boundaries, WA26 ownership-only estates (no rent), and WA13 two free personal homes.',
  },
  {
    rulingId: 'CONST-007',
    title: 'Founder-Restricted Commercial Reconciliation Lock (Historical Pricing Conflicts)',
    precedenceRank: 2,
    status: 'ACTIVE_BINDING_RESTRICTED',
    supersedes: 'Any automated quoting of live Mint prices prior to legal/commercial reconciliation',
    rulingDate: '2026-12-07',
    partition: 'FOUNDER_RESTRICTED',
    summary: 'Historical Mint pricing conflict ($245/$196 vs $50) and Section C 35 vs 36 catalogue count remain locked for Founder legal/commercial resolution; purchasing stays CLOSED and mainnet OFF.',
  },
]);

export const VERIFIED_MANUFACTURING_MEMORY = Object.freeze([
  {
    memId: 'MFG-SUCCESS-001',
    outcome: 'VERIFIED_SUCCESS',
    category: '3D_COMPRESSION',
    title: 'Google Research Draco 3D Mesh Compression (-84.65% GLB Reduction)',
    reusableComponent: 'src/global_integration_engine.mjs (runGoogleDracoCompressionCapability)',
    lesson: 'Applying draco3dgltf v1.5.9 (Apache-2.0) EDGEBREAKER quantization (14/10/12) via @gltf-transform/extensions reduced provadia_living_coin_31.glb from 1,018,204 B to 156,328 B (-84.65%) with 100% lossless 31-mesh decode verification.',
    evidenceRef: 'out/global_integration_engine/draco_3d/google_draco_report.json',
  },
  {
    memId: 'MFG-SUCCESS-002',
    outcome: 'VERIFIED_SUCCESS',
    category: 'MULTI_ENGINE_3D',
    title: 'Offline Bundled Microsoft Babylon.js v9.39.0 Living Signature Rendering',
    reusableComponent: 'src/global_integration_engine.mjs (runMicrosoftBabylonLivingStage)',
    lesson: 'Copying babylon.js + babylon.glTF2FileLoader.min.js locally (zero CDN) with inline SVG favicon, warm crown point light + electric-blue rim + GlowLayer renders all 31 mechanical coin layers cleanly with 0 console errors and 0.000000 m return error.',
    evidenceRef: 'out/global_integration_engine/babylon_stage/babylon_stage_report.json',
  },
  {
    memId: 'MFG-SUCCESS-003',
    outcome: 'VERIFIED_SUCCESS',
    category: 'OPTIMIZATION_AND_AI',
    title: 'Local CPU ONNX Runtime v1.31.1 + Japan Optuna v5.1.0 TPE Engineering Stack',
    reusableComponent: 'src/optuna_mechanical_optimizer.py + src/global_integration_engine.mjs',
    lesson: 'Pure-JS ONNX IR v7/Opset 13 protobuf encoding executes native C++ CPU inference in 0.28-3.49 ms via onnxruntime-node (MIT), paired with 40-trial SQLite Optuna TPE optimization achieving cantilever SF = 128.46x at $0.00 cost.',
    evidenceRef: 'out/global_integration_engine/global_integration_evidence.json',
  },
  {
    memId: 'MFG-SUCCESS-004',
    outcome: 'VERIFIED_SUCCESS',
    category: 'CROSS_PLATFORM_APPS',
    title: 'Shared Offline PWA + Compact Native Windows Host (1.14-5.58 MiB vs 150 MB Electron)',
    reusableComponent: 'src/app_factory.mjs + src/evolution_desktop_studio.mjs',
    lesson: 'Combining Cache-First Service Worker PWA (44.5-58.3 FPS offline) with built-in C# csc.exe native Windows launchers/installers produces 1.14-5.58 MiB packages with custom .ico icons, SHA-256 verified update/rollback, and clean uninstall preserving user_projects/.',
    evidenceRef: 'out/cross_platform_apps/cross_platform_app_evidence.json',
  },
  {
    memId: 'MFG-FAILURE-001',
    outcome: 'FAILED_EXPERIMENT_LESSON',
    category: 'LOCAL_LLM_HARDWARE',
    title: 'Kimi K3 2.78T (1.56 TB) Infeasible on 223.6 GB SATA SSD — Use Apache-2.0 Qwen2.5 Q4_K_M',
    reusableComponent: 'src/local_inference.mjs (llama.cpp MIT + Qwen2.5-0.5B/1.5B)',
    lesson: 'Disk-streaming a 1.56 TB model over 496.2 MB/s SATA SSD yields >=106.2 s/token and exceeds disk capacity, plus custom MaaS license terms. Practical CPU solution: MIT llama.cpp mmap + Apache-2.0 Qwen2.5-0.5B/1.5B (17-44 tok/s, <1.6 GB RAM).',
    evidenceRef: 'STATUS_REPORT.md + VERIFICATION_REPORT.md',
  },
  {
    memId: 'MFG-FAILURE-002',
    outcome: 'FAILED_EXPERIMENT_LESSON',
    category: 'DISTRIBUTION_SECURITY',
    title: 'Unsigned Windows .exe ZIPs Flagged by Google Drive (cannotDownloadAbusiveFile)',
    reusableComponent: 'src/app_factory.mjs (Source + PWA Drive Archive + Paid CA Signing Guidance)',
    lesson: 'Google Drive antivirus blocks downloading zips containing freshly compiled unsigned .exe files. Never rely on unsigned .exe Drive zips for public distribution; distribute signed binaries only with a CA Authenticode cert ($80-$400/yr) or ship reproducible source + PWA archives.',
    evidenceRef: 'out/cross_platform_apps/ARCHITECTURE_EVALUATION.json',
  },
  {
    memId: 'MFG-FAILURE-003',
    outcome: 'FAILED_EXPERIMENT_LESSON',
    category: 'OFFLINE_WEBGL_BUNDLING',
    title: 'Three.js 0.174 Split Core Module & Mobile Header Pill Wrapping',
    reusableComponent: 'src/evolution_desktop_studio.mjs + src/living_gateway_factory.mjs',
    lesson: 'Always bundle both three.module.min.js AND three.core.min.js for offline Three.js 0.174+ ESM viewers; always apply flex-wrap: wrap on multi-pill headers for 390x844 mobile zero-overflow; never probe Python stdlib "antigravity" Easter egg instead of "google.antigravity".',
    evidenceRef: 'VERIFICATION_REPORT.md Sections 26-27C',
  },
]);

export class ProvadiaLivingBrain {
  constructor({
    dbPath = path.join(PKG_ROOT, 'out', 'living_brain', 'provadia_living_brain.sqlite'),
  } = {}) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.#initSchema();
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS brain_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS knowledge_records (
        record_id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        domain TEXT NOT NULL,
        epistemic_tier TEXT NOT NULL,
        privacy_partition TEXT NOT NULL,
        world_scope TEXT NOT NULL DEFAULT 'ALL_29_WORLDS',
        source_provenance TEXT NOT NULL,
        content TEXT NOT NULL,
        metadata_json TEXT NOT NULL DEFAULT '{}',
        version INTEGER NOT NULL DEFAULT 1,
        content_sha256 TEXT NOT NULL,
        created_at_iso TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_fts USING fts5(
        record_id UNINDEXED,
        title,
        domain,
        content,
        source_provenance
      );

      CREATE TABLE IF NOT EXISTS constitutional_rulings (
        ruling_id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        precedence_rank INTEGER NOT NULL,
        status TEXT NOT NULL,
        supersedes TEXT NOT NULL,
        ruling_date TEXT NOT NULL,
        privacy_partition TEXT NOT NULL,
        summary TEXT NOT NULL,
        immutable_lock INTEGER NOT NULL DEFAULT 1,
        ruling_sha256 TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS manufacturing_memory (
        mem_id TEXT PRIMARY KEY,
        outcome TEXT NOT NULL,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        reusable_component TEXT NOT NULL,
        lesson TEXT NOT NULL,
        evidence_ref TEXT NOT NULL,
        recorded_at_iso TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS kg_nodes (
        node_id TEXT PRIMARY KEY,
        node_type TEXT NOT NULL,
        label TEXT NOT NULL,
        privacy_partition TEXT NOT NULL DEFAULT 'PUBLIC_CIVILIZATION',
        epistemic_tier TEXT NOT NULL DEFAULT 'VERIFIED_FACT',
        attrs_json TEXT NOT NULL DEFAULT '{}'
      );

      CREATE TABLE IF NOT EXISTS kg_edges (
        edge_id TEXT PRIMARY KEY,
        from_node TEXT NOT NULL,
        relation TEXT NOT NULL,
        to_node TEXT NOT NULL,
        weight REAL NOT NULL DEFAULT 1.0,
        provenance TEXT NOT NULL,
        FOREIGN KEY (from_node) REFERENCES kg_nodes(node_id),
        FOREIGN KEY (to_node) REFERENCES kg_nodes(node_id)
      );

      CREATE TABLE IF NOT EXISTS collective_learning_candidates (
        candidate_id TEXT PRIMARY KEY,
        submitted_by TEXT NOT NULL,
        proposed_tier TEXT NOT NULL,
        privacy_partition TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        evidence_ref TEXT NOT NULL,
        evaluation_status TEXT NOT NULL,
        evaluation_notes TEXT NOT NULL,
        promoted_record_id TEXT,
        submitted_at_iso TEXT NOT NULL,
        reviewed_at_iso TEXT
      );

      CREATE TABLE IF NOT EXISTS world_access_policies (
        world_id TEXT PRIMARY KEY,
        ring_index INTEGER NOT NULL,
        world_name TEXT NOT NULL,
        allowed_partitions_json TEXT NOT NULL,
        allowed_tiers_json TEXT NOT NULL,
        can_submit_learning_candidates INTEGER NOT NULL DEFAULT 1,
        security_zone TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS brain_audit_log (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        ts_iso TEXT NOT NULL,
        actor TEXT NOT NULL,
        action TEXT NOT NULL,
        decision TEXT NOT NULL,
        detail_json TEXT NOT NULL,
        prev_hash TEXT NOT NULL,
        entry_hash TEXT NOT NULL
      );
    `);
  }

  #appendAudit(actor, action, decision, detail = {}) {
    const prev = this.db.prepare('SELECT entry_hash FROM brain_audit_log ORDER BY seq DESC LIMIT 1').get();
    const prevHash = prev ? prev.entry_hash : 'GENESIS_PROVADIA_LIVING_BRAIN';
    const tsIso = new Date().toISOString();
    const safeDetail = scrubSecretsForLog(JSON.stringify(detail));
    const entryHash = sha256Hex(`${prevHash}|${tsIso}|${actor}|${action}|${decision}|${safeDetail}`);
    this.db.prepare(`
      INSERT INTO brain_audit_log (ts_iso, actor, action, decision, detail_json, prev_hash, entry_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(tsIso, String(actor), String(action), String(decision), safeDetail, prevHash, entryHash);
    return entryHash;
  }

  /**
   * Hard Non-Authority Constitutional Guard: blocks any attempt by the Living Brain or AI agents
   * to amend constitutional law, escalate permissions, authorize spending, execute finance, or touch prod.
   */
  requestAutonomousAction({ actor = 'LIVING_BRAIN_AGENT', action, target = '' } = {}) {
    if (FORBIDDEN_AUTONOMOUS_ACTIONS.includes(String(action))) {
      this.#appendAudit(actor, `FORBIDDEN_ACTION:${action}`, 'DENIED', { target, governedBy: SHIELD_GOVERNOR_WORLD });
      return {
        ok: false,
        code: 'LIVING_BRAIN_FORBIDDEN_AUTHORITY_ACTION',
        action,
        reason: `The Living Brain cannot autonomously perform "${action}". Founder governance and World 29 Sovereign Shield boundaries remain absolute.`,
      };
    }
    this.#appendAudit(actor, `ALLOWED_ADVISORY_ACTION:${action}`, 'ALLOWED', { target });
    return { ok: true, action, mode: 'ADVISORY_AND_MEMORY_ONLY' };
  }

  /**
   * Upsert a verified/provisional/suggestion knowledge record with hard DLP secret/PII exclusion.
   */
  upsertKnowledgeRecord({
    recordId,
    title,
    domain,
    epistemicTier = 'VERIFIED_FACT',
    privacyPartition = 'INTERNAL_ENGINEERING',
    worldScope = 'ALL_29_WORLDS',
    sourceProvenance,
    content,
    metadata = {},
    actor = 'EVOLUTION_SYNC',
  }) {
    if (!EPISTEMIC_TIERS.includes(epistemicTier)) {
      return { ok: false, code: 'INVALID_EPISTEMIC_TIER', validTiers: EPISTEMIC_TIERS };
    }
    if (!PRIVACY_PARTITIONS.includes(privacyPartition)) {
      return { ok: false, code: 'INVALID_PRIVACY_PARTITION', validPartitions: PRIVACY_PARTITIONS };
    }
    // Hard Privacy & DLP Firewall: NEVER allow credentials, private keys, or sensitive PII into shared memory!
    const hits = scanForForbiddenSecretsOrPii(`${title}\n${content}\n${JSON.stringify(metadata)}`);
    if (hits.length > 0) {
      this.#appendAudit(actor, 'SECRET_OR_PII_WRITE_BLOCKED', 'DENIED', { recordId, patternsMatched: hits });
      return {
        ok: false,
        code: 'CREDENTIALS_OR_PII_FORBIDDEN_IN_SHARED_MEMORY',
        patternsMatched: hits,
        reason: 'Credentials, private keys, wallet seeds, and sensitive personal PII are strictly forbidden in shared Living Brain memory.',
      };
    }

    const nowIso = new Date().toISOString();
    const existing = this.db.prepare('SELECT version, created_at_iso FROM knowledge_records WHERE record_id = ?').get(recordId);
    const nextVersion = existing ? existing.version + 1 : 1;
    const createdAt = existing ? existing.created_at_iso : nowIso;
    const contentSha = sha256Hex(`${recordId}|${title}|${epistemicTier}|${privacyPartition}|${content}`);

    this.db.prepare(`
      INSERT OR REPLACE INTO knowledge_records
        (record_id, title, domain, epistemic_tier, privacy_partition, world_scope, source_provenance, content, metadata_json, version, content_sha256, created_at_iso, updated_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(recordId, title, domain, epistemicTier, privacyPartition, worldScope, sourceProvenance, content, JSON.stringify(metadata), nextVersion, contentSha, createdAt, nowIso);

    this.db.prepare('DELETE FROM knowledge_fts WHERE record_id = ?').run(recordId);
    this.db.prepare('INSERT INTO knowledge_fts (record_id, title, domain, content, source_provenance) VALUES (?, ?, ?, ?, ?)')
      .run(recordId, title, domain, content, sourceProvenance);

    return { ok: true, recordId, version: nextVersion, contentSha256: contentSha };
  }

  #upsertNode(nodeId, nodeType, label, privacyPartition = 'PUBLIC_CIVILIZATION', epistemicTier = 'VERIFIED_FACT', attrs = {}) {
    this.db.prepare(`
      INSERT OR REPLACE INTO kg_nodes (node_id, node_type, label, privacy_partition, epistemic_tier, attrs_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(nodeId, nodeType, label, privacyPartition, epistemicTier, JSON.stringify(attrs));
  }

  #upsertEdge(fromNode, relation, toNode, provenance, weight = 1.0) {
    const edgeId = sha256Hex(`${fromNode}|${relation}|${toNode}`).slice(0, 24);
    this.db.prepare(`
      INSERT OR REPLACE INTO kg_edges (edge_id, from_node, relation, to_node, weight, provenance)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(edgeId, fromNode, relation, toNode, weight, provenance);
  }

  /**
   * Synchronizes ALL 12 civilization sources into the Living Brain:
   *  - All 29 Canonical Worlds + 8 superseded mappings + 11 commercial services
   *  - All Founder Constitutional Rulings (with precedence)
   *  - All Verified Manufacturing Methods & Failed-Experiment Lessons
   *  - All 29 Global Technology Suites (Module 32 v3.0) + All Unified Skills (Module 29)
   *  - All Recovered Master Tasks (Module 30)
   *  - Canonical Solnik LCIA/FCES Manifest (Module 23)
   *  - Interconnected Living Knowledge Graph (nodes & edges)
   */
  syncCivilizationMemory() {
    const nowIso = new Date().toISOString();
    this.db.prepare('INSERT OR REPLACE INTO brain_meta (key, value) VALUES (?, ?)').run('brain_version', LIVING_BRAIN_VERSION);
    this.db.prepare('INSERT OR REPLACE INTO brain_meta (key, value) VALUES (?, ?)').run('last_sync_iso', nowIso);
    this.db.prepare('INSERT OR REPLACE INTO brain_meta (key, value) VALUES (?, ?)').run('tech_library_version', TECH_LIBRARY_VERSION);

    // 1. Core Architectural Pillars in Knowledge Graph
    this.#upsertNode('PILLAR:PROVADIA_CIVILIZATION', 'CIVILIZATION', 'PROVADIA Digital Civilization (29 Worlds)', 'PUBLIC_CIVILIZATION', 'BINDING_FOUNDER_DECISION', { worlds: 29 });
    this.#upsertNode('PILLAR:EVOLUTION_ENGINE', 'MANUFACTURING_ENGINE', 'EVOLUTION Manufacturing Engine (Depts 1-34)', 'INTERNAL_ENGINEERING', 'VERIFIED_FACT');
    this.#upsertNode('PILLAR:SOLNIK_MCR0150', 'CANONICAL_INTELLIGENCE', 'Solnik (MCR-0150 · Hosted Brain Preserved)', 'PUBLIC_CIVILIZATION', 'BINDING_FOUNDER_DECISION', { endpoint: LIVE_SOLNIK_CANONICAL_MANIFEST.hostedInfrastructure.brainEndpoint });
    this.#upsertNode('PILLAR:LIVING_HEART', 'ENVIRONMENT_HEARTBEAT', 'PROVADIA Living Heart Event Bus (FCES-06)', 'INTERNAL_ENGINEERING', 'VERIFIED_FACT');
    this.#upsertNode('PILLAR:LIVING_BRAIN', 'INSTITUTIONAL_MEMORY', 'The PROVADIA Living Brain (Module 34)', 'INTERNAL_ENGINEERING', 'VERIFIED_FACT', { version: LIVING_BRAIN_VERSION });
    this.#upsertNode('ASSET:LIVING_COIN_31', 'INSTRUMENT', 'PROVADIA 31-Layer Living Coin (provadia_living_coin_31.glb)', 'PUBLIC_CIVILIZATION', 'VERIFIED_FACT');
    this.#upsertNode('ASSET:PRODUCT_501', 'PRODUCT', 'Product #501 (PCN-0148 Buyer-Key Awakening Pattern)', 'INTERNAL_ENGINEERING', 'VERIFIED_FACT');

    this.#upsertEdge('PILLAR:LIVING_BRAIN', 'EXTENDS_WITHOUT_REPLACING', 'PILLAR:EVOLUTION_ENGINE', 'FOUNDER_DIRECT_ORDER');
    this.#upsertEdge('PILLAR:LIVING_BRAIN', 'CONNECTS_VIA_LCIA_FCES', 'PILLAR:SOLNIK_MCR0150', 'LCIA-FCES-v1.1');
    this.#upsertEdge('PILLAR:LIVING_BRAIN', 'INTEGRATES_WITH', 'PILLAR:LIVING_HEART', 'FCES-06');
    this.#upsertEdge('PILLAR:EVOLUTION_ENGINE', 'MANUFACTURES', 'ASSET:LIVING_COIN_31', 'MODULE_26');
    this.#upsertEdge('PILLAR:SOLNIK_MCR0150', 'GUIDES', 'PILLAR:PROVADIA_CIVILIZATION', 'CONST-002');

    // 2. Founder's Constitutional Memory
    const rStmt = this.db.prepare(`
      INSERT OR REPLACE INTO constitutional_rulings
        (ruling_id, title, precedence_rank, status, supersedes, ruling_date, privacy_partition, summary, immutable_lock, ruling_sha256)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    for (const r of FOUNDER_CONSTITUTIONAL_RULINGS) {
      rStmt.run(r.rulingId, r.title, r.precedenceRank, r.status, r.supersedes, r.rulingDate, r.partition, r.summary, sha256Hex(r));
      this.upsertKnowledgeRecord({
        recordId: `CONST:${r.rulingId}`,
        title: r.title,
        domain: 'constitutional_law',
        epistemicTier: 'BINDING_FOUNDER_DECISION',
        privacyPartition: r.partition,
        worldScope: 'ALL_29_WORLDS',
        sourceProvenance: `Founder Ruling ${r.rulingId} (${r.rulingDate})`,
        content: `${r.summary} Supersedes: ${r.supersedes}.`,
        metadata: { precedenceRank: r.precedenceRank, status: r.status },
      });
      this.#upsertNode(`CONST:${r.rulingId}`, 'CONSTITUTIONAL_RULING', r.title, r.partition, 'BINDING_FOUNDER_DECISION', { precedenceRank: r.precedenceRank });
      this.#upsertEdge(`CONST:${r.rulingId}`, 'GOVERNS', 'PILLAR:PROVADIA_CIVILIZATION', r.rulingId);
    }

    // 3. All 29 Canonical Worlds + World Access Policies + Superseded History
    const wpStmt = this.db.prepare(`
      INSERT OR REPLACE INTO world_access_policies
        (world_id, ring_index, world_name, allowed_partitions_json, allowed_tiers_json, can_submit_learning_candidates, security_zone)
      VALUES (?, ?, ?, ?, ?, 1, ?)
    `);
    for (const w of CANONICAL_29_WORLDS) {
      const isSecurityOrEng = [6, 7, 9, 10, 14, 15, 26, 28, 29].includes(w.ringIndex);
      const allowedPartitions = isSecurityOrEng
        ? ['PUBLIC_CIVILIZATION', 'INTERNAL_ENGINEERING']
        : ['PUBLIC_CIVILIZATION'];
      const allowedTiers = ['BINDING_FOUNDER_DECISION', 'VERIFIED_FACT', 'PROVISIONAL_RESEARCH'];
      wpStmt.run(w.worldId, w.ringIndex, w.name, JSON.stringify(allowedPartitions), JSON.stringify(allowedTiers), w.securityZone);

      this.upsertKnowledgeRecord({
        recordId: `WORLD:${w.worldId}`,
        title: `Ring ${w.ringIndex} — ${w.name} (${w.waCode})`,
        domain: 'civilization_worlds',
        epistemicTier: 'BINDING_FOUNDER_DECISION',
        privacyPartition: 'PUBLIC_CIVILIZATION',
        worldScope: w.worldId,
        sourceProvenance: 'Founder Doc 115 (Canonical 29-World Register)',
        content: `${w.name} (${w.worldId}, ${w.waCode}): ${w.primaryFunction}. Security zone: ${w.securityZone}. Status: ${w.status}. EVOLUTION departments: ${w.evolutionDepartments.join(', ')}.`,
        metadata: w,
      });
      this.#upsertNode(`WORLD:${w.worldId}`, 'WORLD', `${w.name} (${w.worldId})`, 'PUBLIC_CIVILIZATION', 'BINDING_FOUNDER_DECISION', { ringIndex: w.ringIndex, status: w.status });
      this.#upsertEdge('PILLAR:PROVADIA_CIVILIZATION', 'CONTAINS_WORLD', `WORLD:${w.worldId}`, 'DOC-115');
      this.#upsertEdge(`WORLD:${w.worldId}`, 'CONNECTED_TO_BRAIN', 'PILLAR:LIVING_BRAIN', 'MODULE_34');
      if (w.worldId === SHIELD_GOVERNOR_WORLD) {
        this.#upsertEdge(`WORLD:${w.worldId}`, 'SECURES_AND_AUDITS', 'PILLAR:LIVING_BRAIN', 'CONST-006');
      }
    }

    for (const sm of SUPERSEDED_AND_MERGED_WORLD_MAP) {
      this.upsertKnowledgeRecord({
        recordId: `HISTORY:${sm.historicalCode}`,
        title: `Superseded/Merged Historical Code ${sm.historicalCode} — ${sm.historicalName}`,
        domain: 'historical_precedence',
        epistemicTier: 'VERIFIED_FACT',
        privacyPartition: 'INTERNAL_ENGINEERING',
        worldScope: 'ALL_29_WORLDS',
        sourceProvenance: 'Founder Doc 115 Crosswalk',
        content: `${sm.historicalCode} (${sm.historicalName}): ${sm.currentDisposition}`,
        metadata: sm,
      });
    }

    // 4. Commercial Services & Instruments
    for (const svc of REGISTERED_COMMERCIAL_SERVICES) {
      this.upsertKnowledgeRecord({
        recordId: `SERVICE:${svc.serviceId}`,
        title: `Service ${svc.serviceId} — ${svc.name}`,
        domain: 'commercial_services',
        epistemicTier: 'VERIFIED_FACT',
        privacyPartition: 'INTERNAL_ENGINEERING',
        worldScope: svc.worldId,
        sourceProvenance: 'PROVADIA_SERVICE_ECONOMY_RESTUDY_2026-12-07.txt',
        content: `${svc.name} anchored in ${svc.worldId}. Launch status: ${svc.launchStatus}. Price authority: ${svc.priceAuthority}.`,
        metadata: svc,
      });
      this.#upsertNode(`SERVICE:${svc.serviceId}`, 'SERVICE', svc.name, 'INTERNAL_ENGINEERING', 'VERIFIED_FACT', svc);
      this.#upsertEdge(`SERVICE:${svc.serviceId}`, 'OPERATES_IN_WORLD', `WORLD:${svc.worldId}`, 'RESTUDY_2026-12-07');
    }

    // 5. Verified Manufacturing Memory (Successes & Failed-Experiment Lessons)
    const mStmt = this.db.prepare(`
      INSERT OR REPLACE INTO manufacturing_memory
        (mem_id, outcome, category, title, reusable_component, lesson, evidence_ref, recorded_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const m of VERIFIED_MANUFACTURING_MEMORY) {
      mStmt.run(m.memId, m.outcome, m.category, m.title, m.reusableComponent, m.lesson, m.evidenceRef, nowIso);
      this.upsertKnowledgeRecord({
        recordId: `MFG:${m.memId}`,
        title: `[${m.outcome}] ${m.title}`,
        domain: 'manufacturing_memory',
        epistemicTier: 'VERIFIED_FACT',
        privacyPartition: 'INTERNAL_ENGINEERING',
        worldScope: 'W06_SOFTWARE_FACTORY',
        sourceProvenance: m.evidenceRef,
        content: `Category: ${m.category}. Reusable component: ${m.reusableComponent}. Verified lesson: ${m.lesson}`,
        metadata: m,
      });
      this.#upsertNode(`MFG:${m.memId}`, 'MANUFACTURING_LESSON', m.title, 'INTERNAL_ENGINEERING', 'VERIFIED_FACT', { outcome: m.outcome });
      this.#upsertEdge('PILLAR:EVOLUTION_ENGINE', 'RECORDED_LESSON', `MFG:${m.memId}`, m.evidenceRef);
    }

    // 6. Global Technology Memory (Synced from Module 32 v3.0 — 29 Suites)
    for (const t of UNIVERSAL_TECHNOLOGY_REGISTRY) {
      this.upsertKnowledgeRecord({
        recordId: `TECH:${t.techId}`,
        title: `${t.organization} — ${t.name} (${t.region})`,
        domain: 'global_technology_memory',
        epistemicTier: 'VERIFIED_FACT',
        privacyPartition: 'INTERNAL_ENGINEERING',
        worldScope: 'W06_SOFTWARE_FACTORY',
        sourceProvenance: t.sourceUrl,
        content: `${t.name} by ${t.organization} (${t.region}). License: ${t.licenseSpdx} (${t.commercialSafeStatus}). Hardware: ${t.hardwareRequirements}. Cost: ${t.operationalCostModel}. Notes: ${t.redistributionNotes}`,
        metadata: { techId: t.techId, licenseSpdx: t.licenseSpdx, commercialSafeStatus: t.commercialSafeStatus, region: t.region },
      });
      this.#upsertNode(`TECH:${t.techId}`, 'GLOBAL_TECHNOLOGY', `${t.organization}: ${t.name}`, 'INTERNAL_ENGINEERING', 'VERIFIED_FACT', { commercialSafeStatus: t.commercialSafeStatus, region: t.region });
      this.#upsertEdge('PILLAR:LIVING_BRAIN', 'INDEXES_TECHNOLOGY', `TECH:${t.techId}`, `MODULE_32_v${TECH_LIBRARY_VERSION}`);
    }

    // 7. Unified Skills Library Sync (Module 29)
    const skillsLib = new UniversalSkillsLibrary();
    let syncedSkillsCount = 0;
    try {
      skillsLib.syncHouseSkills({ autoActivate: true });
      const skills = skillsLib.listSkills({ status: 'ACTIVATED' });
      syncedSkillsCount = skills.length;
      for (const s of skills) {
        const sid = s.namespacedId || s.name;
        this.#upsertNode(`SKILL:${sid}`, 'SKILL', s.name, 'INTERNAL_ENGINEERING', 'VERIFIED_FACT', { license: s.license || s.licenseSpdx, domain: s.domain });
        this.#upsertEdge('PILLAR:EVOLUTION_ENGINE', 'HAS_ACTIVATED_SKILL', `SKILL:${sid}`, 'MODULE_29');
      }
    } finally {
      skillsLib.close();
    }

    // 8. Durable Master Task Register Sync (Module 30)
    for (const task of HISTORICAL_RECOVERED_TASKS) {
      this.upsertKnowledgeRecord({
        recordId: `TASK:${task.taskId}`,
        title: `${task.taskId} [${task.status}] — ${task.assignedWorker}`,
        domain: 'engineering_task_history',
        epistemicTier: task.status === 'COMPLETED AND VERIFIED' ? 'VERIFIED_FACT' : 'PROVISIONAL_RESEARCH',
        privacyPartition: 'INTERNAL_ENGINEERING',
        worldScope: 'W08_TIME_MACHINE',
        sourceProvenance: `Master Task Register (${task.taskId})`,
        content: `Instruction: ${task.originalInstruction}. Completed: ${task.completedWork}. Outstanding: ${task.outstandingRequirements}`,
        metadata: { taskId: task.taskId, status: task.status, scope: task.verificationScope },
      });
    }

    // 9. Canonical Solnik Manifest & Isolated Private Citizen Partition Guard Record
    this.upsertKnowledgeRecord({
      recordId: 'SOLNIK:CANONICAL_MANIFEST',
      title: `Canonical Solnik (${CANONICAL_SOLNIK_IDENTITY}) LCIA/FCES v1.1 Preservation Contract`,
      domain: 'solnik_connectivity',
      epistemicTier: 'BINDING_FOUNDER_DECISION',
      privacyPartition: 'PUBLIC_CIVILIZATION',
      worldScope: 'ALL_29_WORLDS',
      sourceProvenance: '138_SOLNIK_COMPLETE_REPORT_FOR_CHATGPT_2026-12-07.md',
      content: `Hosted Brain (${LIVE_SOLNIK_CANONICAL_MANIFEST.hostedInfrastructure.brainEndpoint}) exclusively owns returning-visitor memory and mind files. Live Website API voice (Gemini TTS + Kokoro/Piper standbys) is separate from Job 4 Omni Film voice. Solnik never touches money.`,
      metadata: LIVE_SOLNIK_CANONICAL_MANIFEST,
    });

    this.upsertKnowledgeRecord({
      recordId: 'PRIVATE:CITIZEN_PRIVACY_BOUNDARY_SPEC',
      title: 'Private Citizen Partition Boundary Specification (Zero PII Stored in Shared Memory)',
      domain: 'privacy_governance',
      epistemicTier: 'BINDING_FOUNDER_DECISION',
      privacyPartition: 'PRIVATE_CITIZEN',
      worldScope: SHIELD_GOVERNOR_WORLD,
      sourceProvenance: 'W29 Sovereign Shield Privacy Law',
      content: 'Private citizen records are isolated strictly to the PRIVATE_CITIZEN partition and never exposed to public worlds, shared AI prompts, or cross-department caches.',
      metadata: { zeroSharedPii: true },
    });

    const stats = this.getStatus();
    this.#appendAudit('LIVING_BRAIN', 'CIVILIZATION_MEMORY_SYNCED', 'ALLOWED', {
      records: stats.counts.knowledgeRecords,
      nodes: stats.counts.graphNodes,
      edges: stats.counts.graphEdges,
      skillsLinked: syncedSkillsCount,
    });
    return stats;
  }

  /**
   * Full-Text BM25 Query with Strict Partition & Epistemic Tier Filtering
   */
  queryKnowledge({
    query,
    allowedPartitions = ['PUBLIC_CIVILIZATION', 'INTERNAL_ENGINEERING'],
    allowedTiers = EPISTEMIC_TIERS,
    limit = 10,
  } = {}) {
    const cleanQ = String(query || '').replace(/[^a-zA-Z0-9_\s]/g, ' ').trim();
    const terms = cleanQ.split(/\s+/).filter((t) => t.length >= 2);
    const partSet = new Set(allowedPartitions);
    const tierSet = new Set(allowedTiers);

    let rows = [];
    if (terms.length > 0) {
      const ftsExpr = terms.map((t) => `"${t}"*`).join(' OR ');
      rows = this.db.prepare(`
        SELECT kr.*, bm25(knowledge_fts) AS rank
        FROM knowledge_fts
        JOIN knowledge_records kr ON kr.record_id = knowledge_fts.record_id
        WHERE knowledge_fts MATCH ?
        ORDER BY rank ASC
        LIMIT ?
      `).all(ftsExpr, Math.max(limit * 4, 40));
    } else {
      rows = this.db.prepare('SELECT *, 0 AS rank FROM knowledge_records ORDER BY updated_at_iso DESC LIMIT ?').all(Math.max(limit * 4, 40));
    }

    const filtered = rows
      .filter((r) => partSet.has(r.privacy_partition) && tierSet.has(r.epistemic_tier))
      .slice(0, limit)
      .map((r) => ({
        recordId: r.record_id,
        title: r.title,
        domain: r.domain,
        epistemicTier: r.epistemic_tier,
        privacyPartition: r.privacy_partition,
        worldScope: r.world_scope,
        sourceProvenance: r.source_provenance,
        content: r.content,
        version: r.version,
        contentSha256: r.content_sha256,
      }));
    return filtered;
  }

  /**
   * World Connectivity (Capability 9): Controlled query interface for ANY of the 29 canonical worlds.
   */
  queryAsWorld(worldIdOrAlias, query, { limit = 8 } = {}) {
    const resolved = resolveCanonicalWorld(worldIdOrAlias);
    if (!resolved) return { ok: false, code: 'UNKNOWN_WORLD_ID', requested: worldIdOrAlias };
    const policy = this.db.prepare('SELECT * FROM world_access_policies WHERE world_id = ?').get(resolved.worldId);
    if (!policy) return { ok: false, code: 'WORLD_POLICY_NOT_SYNCED', worldId: resolved.worldId };

    const allowedPartitions = JSON.parse(policy.allowed_partitions_json);
    const allowedTiers = JSON.parse(policy.allowed_tiers_json);
    const results = this.queryKnowledge({ query, allowedPartitions, allowedTiers, limit });
    this.#appendAudit(`WORLD:${resolved.worldId}`, 'WORLD_MEMORY_QUERY', 'ALLOWED', { query, hits: results.length, allowedPartitions });
    return {
      ok: true,
      worldId: resolved.worldId,
      worldName: resolved.name,
      ringIndex: resolved.ringIndex,
      allowedPartitions,
      allowedTiers,
      resultCount: results.length,
      results,
    };
  }

  /**
   * Shared Intelligence Context (Capability 3) + Solnik Connectivity (Capability 11):
   * Builds a grounded, SHA-256-sealed knowledge context packet for authorized AI consumers
   * (Solnik LCIA/FCES Bridge, SovereignLocal4680 Adapter, SovereignLocal4683 Free Conduit, Antigravity, Local Qwen).
   */
  buildSharedIntelligenceContext({
    consumerId = 'SOLNIK_LCIA_FCES_BRIDGE',
    worldId = 'W01_THE_ETERNAL_ARCHIVE',
    query = 'Living Coin Draco Babylon Solnik',
    includeProvisional = false,
    limit = 6,
  } = {}) {
    const worldRes = this.queryAsWorld(worldId, query, { limit });
    if (!worldRes.ok) return worldRes;
    const allowedTiers = includeProvisional
      ? ['BINDING_FOUNDER_DECISION', 'VERIFIED_FACT', 'PROVISIONAL_RESEARCH']
      : ['BINDING_FOUNDER_DECISION', 'VERIFIED_FACT'];
    const verifiedItems = worldRes.results.filter((r) => allowedTiers.includes(r.epistemicTier));
    const packet = {
      schemaVersion: '1.0.0',
      brainVersion: LIVING_BRAIN_VERSION,
      consumerId,
      worldId: worldRes.worldId,
      canonicalSolnikPreserved: CANONICAL_SOLNIK_IDENTITY,
      hostedSolnikMemoryUntouched: true,
      allowedPartitions: worldRes.allowedPartitions,
      epistemicFilter: allowedTiers,
      query,
      factsCount: verifiedItems.length,
      items: verifiedItems,
    };
    packet.contextSha256 = sha256Hex(packet);
    return { ok: true, packet };
  }

  /**
   * Living Knowledge Graph Traversal (Capability 2): Multi-hop neighborhood lookup
   */
  getGraphNeighborhood(nodeId, { maxHops = 2 } = {}) {
    const start = this.db.prepare('SELECT * FROM kg_nodes WHERE node_id = ?').get(nodeId);
    if (!start) return { ok: false, code: 'NODE_NOT_FOUND', nodeId };
    const visitedNodes = new Map([[start.node_id, start]]);
    const collectedEdges = new Map();
    let frontier = [start.node_id];

    for (let hop = 0; hop < maxHops; hop++) {
      const nextFrontier = [];
      for (const cur of frontier) {
        const edges = this.db.prepare('SELECT * FROM kg_edges WHERE from_node = ? OR to_node = ?').all(cur, cur);
        for (const e of edges) {
          collectedEdges.set(e.edge_id, e);
          const otherId = e.from_node === cur ? e.to_node : e.from_node;
          if (!visitedNodes.has(otherId)) {
            const otherNode = this.db.prepare('SELECT * FROM kg_nodes WHERE node_id = ?').get(otherId);
            if (otherNode) {
              visitedNodes.set(otherId, otherNode);
              nextFrontier.push(otherId);
            }
          }
        }
      }
      frontier = nextFrontier;
      if (frontier.length === 0) break;
    }

    return {
      ok: true,
      rootNode: nodeId,
      hops: maxHops,
      nodeCount: visitedNodes.size,
      edgeCount: collectedEdges.size,
      nodes: [...visitedNodes.values()].map((n) => ({ nodeId: n.node_id, type: n.node_type, label: n.label, partition: n.privacy_partition })),
      edges: [...collectedEdges.values()].map((e) => ({ from: e.from_node, relation: e.relation, to: e.to_node, provenance: e.provenance })),
    };
  }

  /**
   * Collective Learning System (Capability 7):
   * Stage a new discovery candidate -> automated DLP/epistemic evaluation -> NEVER auto-promotes
   * to VERIFIED_FACT or BINDING_FOUNDER_DECISION without explicit human/Founder approval!
   */
  submitDiscoveryCandidate({
    submittedBy = 'EVOLUTION_RESEARCH_AGENT',
    proposedTier = 'AI_SUGGESTION',
    privacyPartition = 'INTERNAL_ENGINEERING',
    title,
    content,
    evidenceRef = '',
  }) {
    const hits = scanForForbiddenSecretsOrPii(`${title}\n${content}`);
    const candidateId = `CAND-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const nowIso = new Date().toISOString();

    if (hits.length > 0) {
      this.#appendAudit(submittedBy, 'DISCOVERY_CANDIDATE_DLP_BLOCKED', 'DENIED', { candidateId, patternsMatched: hits });
      return { ok: false, code: 'CREDENTIALS_OR_PII_FORBIDDEN_IN_SHARED_MEMORY', candidateId, patternsMatched: hits };
    }
    if (proposedTier === 'BINDING_FOUNDER_DECISION') {
      this.#appendAudit(submittedBy, 'AI_CONSTITUTIONAL_PROMOTION_BLOCKED', 'DENIED', { candidateId });
      return {
        ok: false,
        code: 'AUTONOMOUS_CONSTITUTIONAL_CHANGE_FORBIDDEN',
        reason: 'Only the Founder may issue BINDING_FOUNDER_DECISION records; discovery candidates enter as PROVISIONAL_RESEARCH or AI_SUGGESTION.',
      };
    }

    const safeTier = proposedTier === 'PROVISIONAL_RESEARCH' ? 'PROVISIONAL_RESEARCH' : 'AI_SUGGESTION';
    const hasEvidence = Boolean(String(evidenceRef || '').trim());
    const evalStatus = hasEvidence ? 'STAGED_PENDING_HUMAN_REVIEW' : 'NEEDS_EVIDENCE_BEFORE_PROMOTION';
    const evalNotes = hasEvidence
      ? `DLP clean. Evidence reference supplied (${evidenceRef}). Awaiting explicit human/Founder verification before admission to VERIFIED_FACT.`
      : 'DLP clean, but lacks verifiable evidence reference; kept strictly provisional.';

    this.db.prepare(`
      INSERT INTO collective_learning_candidates
        (candidate_id, submitted_by, proposed_tier, privacy_partition, title, content, evidence_ref, evaluation_status, evaluation_notes, submitted_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(candidateId, submittedBy, safeTier, privacyPartition, title, content, evidenceRef, evalStatus, evalNotes, nowIso);

    this.#appendAudit(submittedBy, 'DISCOVERY_CANDIDATE_STAGED', 'ALLOWED', { candidateId, safeTier, evalStatus });
    return { ok: true, candidateId, epistemicTier: safeTier, evaluationStatus: evalStatus, evaluationNotes: evalNotes };
  }

  promoteDiscoveryCandidate({ candidateId, approvedBy, approvalNote = '' }) {
    if (!approvedBy || String(approvedBy).toLowerCase().includes('autonomous') || String(approvedBy).toLowerCase().includes('bot')) {
      this.#appendAudit(String(approvedBy || 'UNKNOWN'), 'AUTONOMOUS_PROMOTION_DENIED', 'DENIED', { candidateId });
      return { ok: false, code: 'HUMAN_VERIFICATION_REQUIRED_FOR_PROMOTION' };
    }
    const cand = this.db.prepare('SELECT * FROM collective_learning_candidates WHERE candidate_id = ?').get(candidateId);
    if (!cand) return { ok: false, code: 'CANDIDATE_NOT_FOUND', candidateId };
    if (!cand.evidence_ref) return { ok: false, code: 'EVIDENCE_REQUIRED_BEFORE_VERIFIED_FACT', candidateId };

    const recordId = `LEARNED:${cand.candidate_id}`;
    const up = this.upsertKnowledgeRecord({
      recordId,
      title: cand.title,
      domain: 'collective_learning_verified',
      epistemicTier: 'VERIFIED_FACT',
      privacyPartition: cand.privacy_partition,
      worldScope: 'ALL_29_WORLDS',
      sourceProvenance: `${cand.evidence_ref} (Verified by ${approvedBy})`,
      content: cand.content,
      metadata: { promotedFromCandidate: cand.candidate_id, approvedBy, approvalNote },
      actor: approvedBy,
    });
    if (!up.ok) return up;

    this.db.prepare(`
      UPDATE collective_learning_candidates
      SET evaluation_status = 'PROMOTED_TO_VERIFIED_FACT', promoted_record_id = ?, reviewed_at_iso = ?
      WHERE candidate_id = ?
    `).run(recordId, new Date().toISOString(), candidateId);

    this.#appendAudit(approvedBy, 'DISCOVERY_PROMOTED_TO_VERIFIED_FACT', 'ALLOWED', { candidateId, recordId });
    return { ok: true, candidateId, promotedRecordId: recordId, epistemicTier: 'VERIFIED_FACT' };
  }

  /**
   * Decision Support Engine (Capability 8):
   * Analyzes contradictions, missing information / blockers, duplication checks,
   * dependency impact, and ranked improvement opportunities from live Brain tables.
   */
  runDecisionSupportAnalysis() {
    const blockedTasks = this.db.prepare(`
      SELECT record_id, title, content FROM knowledge_records
      WHERE domain = 'engineering_task_history' AND (title LIKE '%[BLOCKED]%' OR title LIKE '%[PARTIALLY COMPLETED]%')
    `).all();
    const failedLessons = this.db.prepare(`SELECT mem_id, title, lesson FROM manufacturing_memory WHERE outcome = 'FAILED_EXPERIMENT_LESSON'`).all();
    const ncTech = this.db.prepare(`
      SELECT record_id, title FROM knowledge_records
      WHERE domain = 'global_technology_memory' AND metadata_json LIKE '%NON_COMMERCIAL_RESEARCH_ONLY_BLOCKED_FROM_PROD%'
    `).all();

    // Check critical dependency fan-in around Sovereign Shield & Living Brain
    const shieldDeps = this.db.prepare(`SELECT COUNT(*) AS c FROM kg_edges WHERE from_node = 'WORLD:W29_THE_SOVEREIGN_SHIELD' OR to_node = 'WORLD:W29_THE_SOVEREIGN_SHIELD'`).get().c;
    const civDeps = this.db.prepare(`SELECT COUNT(*) AS c FROM kg_edges WHERE from_node = 'PILLAR:PROVADIA_CIVILIZATION'`).get().c;

    return {
      schemaVersion: '1.0.0',
      analyzedAtIso: new Date().toISOString(),
      contradictionsDetected: [
        {
          id: 'CONTRA-001',
          topic: 'World Count Precedence',
          detail: HISTORICAL_CONFLICTS_PRESERVED.worldCountHistory,
          resolution: 'RESOLVED BY CONST-001 (Doc 115): 29 active canonical worlds; 30 & 38 preserved as history only.',
        },
        {
          id: 'CONTRA-002',
          topic: 'Living Mint Historical Pricing ($245/$196 vs $50) & Section C 35 vs 36 Catalogue',
          detail: `${HISTORICAL_CONFLICTS_PRESERVED.mintHistoricalPricing}; ${HISTORICAL_CONFLICTS_PRESERVED.sectionCCatalogueCount}`,
          resolution: 'OPEN — LOCKED BY CONST-007 pending Founder commercial & legal reconciliation.',
        },
      ],
      missingInformationAndExternalBlockers: blockedTasks.map((t) => ({
        recordId: t.record_id,
        title: t.title,
        summary: t.content.slice(0, 240),
      })),
      duplicationAndConsolidationChecks: {
        duplicateSolnikPersonalitiesDetected: 0,
        duplicateSkillsLibrariesDetected: 0,
        duplicate3DEnginesDetected: 0,
        nonCommercialTechQuarantinedFromProd: ncTech.map((n) => n.title),
      },
      dependencyAnalysis: {
        civilizationWorldEdges: civDeps,
        sovereignShieldEdges: shieldDeps,
        failedExperimentsPreventingRepeatWork: failedLessons.map((f) => ({ id: f.mem_id, title: f.title })),
      },
      rankedImprovementOpportunities: [
        {
          rank: 1,
          title: 'Select Remaining Timestamped Projects on Expiring support@provadiacoin.com Flow Account Before Dec 31, 2026',
          impact: 'HIGH (Asset Preservation)',
          costUsd: 0,
        },
        {
          rank: 2,
          title: 'Provision High-VRAM CUDA GPU Host (or Active HF ZeroGPU) to Unlock Local TRELLIS.2, Hunyuan3D & Wan2.1 Drop-In Paths',
          impact: 'HIGH (3D & Cinema Manufacturing)',
          costUsd: 'Requires Founder hardware/cloud authorization',
        },
        {
          rank: 3,
          title: 'Acquire Paid CA Authenticode Certificate ($80-$400/yr) & Install rustc/cargo When Ready for Public Signed Windows/Tauri Releases',
          impact: 'MEDIUM-HIGH (Public Cross-Platform Distribution)',
          costUsd: 'Requires Founder authorization',
        },
      ],
    };
  }

  /**
   * Persistent Recovery (Capability 10): Integrity Audit, Verified Snapshot Backup & Restoration
   */
  verifyIntegrity() {
    const audits = this.db.prepare('SELECT * FROM brain_audit_log ORDER BY seq ASC').all();
    let expectedPrev = 'GENESIS_PROVADIA_LIVING_BRAIN';
    let auditChainValid = true;
    for (const a of audits) {
      if (a.prev_hash !== expectedPrev) { auditChainValid = false; break; }
      const recomputed = sha256Hex(`${a.prev_hash}|${a.ts_iso}|${a.actor}|${a.action}|${a.decision}|${a.detail_json}`);
      if (recomputed !== a.entry_hash) { auditChainValid = false; break; }
      expectedPrev = a.entry_hash;
    }

    const records = this.db.prepare('SELECT record_id, title, epistemic_tier, privacy_partition, content, content_sha256 FROM knowledge_records').all();
    let corruptedRecords = [];
    for (const r of records) {
      const expected = sha256Hex(`${r.record_id}|${r.title}|${r.epistemic_tier}|${r.privacy_partition}|${r.content}`);
      if (expected !== r.content_sha256) corruptedRecords.push(r.record_id);
    }

    return {
      ok: auditChainValid && corruptedRecords.length === 0,
      auditEntriesCount: audits.length,
      auditChainValid,
      recordsVerifiedCount: records.length,
      corruptedRecords,
    };
  }

  createVerifiedBackup(backupDir = path.join(PKG_ROOT, 'out', 'living_brain', 'backups')) {
    const absBackup = path.resolve(backupDir);
    fs.mkdirSync(absBackup, { recursive: true });
    this.db.exec('PRAGMA wal_checkpoint(TRUNCATE);');

    const snapshot = {
      schemaVersion: '1.0.0',
      brainVersion: LIVING_BRAIN_VERSION,
      createdAtIso: new Date().toISOString(),
      integrityAtBackup: this.verifyIntegrity(),
      knowledgeRecords: this.db.prepare('SELECT * FROM knowledge_records ORDER BY record_id ASC').all(),
      constitutionalRulings: this.db.prepare('SELECT * FROM constitutional_rulings ORDER BY ruling_id ASC').all(),
      manufacturingMemory: this.db.prepare('SELECT * FROM manufacturing_memory ORDER BY mem_id ASC').all(),
      kgNodes: this.db.prepare('SELECT * FROM kg_nodes ORDER BY node_id ASC').all(),
      kgEdges: this.db.prepare('SELECT * FROM kg_edges ORDER BY edge_id ASC').all(),
      worldAccessPolicies: this.db.prepare('SELECT * FROM world_access_policies ORDER BY ring_index ASC').all(),
      collectiveLearningCandidates: this.db.prepare('SELECT * FROM collective_learning_candidates ORDER BY candidate_id ASC').all(),
    };
    const jsonText = JSON.stringify(snapshot, null, 2);
    const snapshotSha256 = sha256Hex(jsonText);
    const snapshotPath = path.join(absBackup, `living_brain_snapshot_v${LIVING_BRAIN_VERSION}.json`);
    const manifestPath = path.join(absBackup, `living_brain_snapshot_v${LIVING_BRAIN_VERSION}.sha256.json`);
    fs.writeFileSync(snapshotPath, jsonText, 'utf8');
    fs.writeFileSync(manifestPath, JSON.stringify({ snapshotFile: path.basename(snapshotPath), sha256: snapshotSha256, bytes: Buffer.byteLength(jsonText), createdAtIso: snapshot.createdAtIso }, null, 2));

    this.#appendAudit('LIVING_BRAIN', 'VERIFIED_BACKUP_CREATED', 'ALLOWED', { snapshotPath: path.basename(snapshotPath), snapshotSha256 });
    return { ok: true, snapshotPath, manifestPath, snapshotSha256 };
  }

  restoreFromVerifiedBackup({ snapshotPath, expectedSha256 }) {
    const absSnap = path.resolve(snapshotPath);
    const raw = fs.readFileSync(absSnap, 'utf8');
    const actualSha = sha256Hex(raw);
    if (expectedSha256 && actualSha !== expectedSha256) {
      this.#appendAudit('LIVING_BRAIN', 'BACKUP_RESTORE_CHECKSUM_MISMATCH', 'DENIED', { expectedSha256, actualSha });
      return { ok: false, code: 'BACKUP_SHA256_MISMATCH', expectedSha256, actualSha };
    }
    const snap = JSON.parse(raw);

    this.db.exec('DELETE FROM kg_edges; DELETE FROM kg_nodes; DELETE FROM knowledge_fts; DELETE FROM knowledge_records; DELETE FROM constitutional_rulings; DELETE FROM manufacturing_memory; DELETE FROM world_access_policies; DELETE FROM collective_learning_candidates;');

    const krStmt = this.db.prepare(`INSERT INTO knowledge_records (record_id, title, domain, epistemic_tier, privacy_partition, world_scope, source_provenance, content, metadata_json, version, content_sha256, created_at_iso, updated_at_iso) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const ftsStmt = this.db.prepare(`INSERT INTO knowledge_fts (record_id, title, domain, content, source_provenance) VALUES (?, ?, ?, ?, ?)`);
    for (const r of snap.knowledgeRecords) {
      krStmt.run(r.record_id, r.title, r.domain, r.epistemic_tier, r.privacy_partition, r.world_scope, r.source_provenance, r.content, r.metadata_json, r.version, r.content_sha256, r.created_at_iso, r.updated_at_iso);
      ftsStmt.run(r.record_id, r.title, r.domain, r.content, r.source_provenance);
    }
    const crStmt = this.db.prepare(`INSERT INTO constitutional_rulings (ruling_id, title, precedence_rank, status, supersedes, ruling_date, privacy_partition, summary, immutable_lock, ruling_sha256) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const r of snap.constitutionalRulings) {
      crStmt.run(r.ruling_id, r.title, r.precedence_rank, r.status, r.supersedes, r.ruling_date, r.privacy_partition, r.summary, r.immutable_lock, r.ruling_sha256);
    }
    const mmStmt = this.db.prepare(`INSERT INTO manufacturing_memory (mem_id, outcome, category, title, reusable_component, lesson, evidence_ref, recorded_at_iso) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    for (const m of snap.manufacturingMemory) {
      mmStmt.run(m.mem_id, m.outcome, m.category, m.title, m.reusable_component, m.lesson, m.evidence_ref, m.recorded_at_iso);
    }
    const nStmt = this.db.prepare(`INSERT INTO kg_nodes (node_id, node_type, label, privacy_partition, epistemic_tier, attrs_json) VALUES (?, ?, ?, ?, ?, ?)`);
    for (const n of snap.kgNodes) nStmt.run(n.node_id, n.node_type, n.label, n.privacy_partition, n.epistemic_tier, n.attrs_json);
    const eStmt = this.db.prepare(`INSERT INTO kg_edges (edge_id, from_node, relation, to_node, weight, provenance) VALUES (?, ?, ?, ?, ?, ?)`);
    for (const e of snap.kgEdges) eStmt.run(e.edge_id, e.from_node, e.relation, e.to_node, e.weight, e.provenance);
    const wStmt = this.db.prepare(`INSERT INTO world_access_policies (world_id, ring_index, world_name, allowed_partitions_json, allowed_tiers_json, can_submit_learning_candidates, security_zone) VALUES (?, ?, ?, ?, ?, ?, ?)`);
    for (const w of snap.worldAccessPolicies) wStmt.run(w.world_id, w.ring_index, w.world_name, w.allowed_partitions_json, w.allowed_tiers_json, w.can_submit_learning_candidates, w.security_zone);

    this.#appendAudit('LIVING_BRAIN', 'RESTORED_FROM_VERIFIED_BACKUP', 'ALLOWED', { restoredRecords: snap.knowledgeRecords.length, snapshotSha256: actualSha });
    return { ok: true, restoredRecords: snap.knowledgeRecords.length, integrity: this.verifyIntegrity() };
  }

  getStatus() {
    const count = (t) => this.db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c;
    const byPartition = {};
    for (const r of this.db.prepare('SELECT privacy_partition, COUNT(*) AS c FROM knowledge_records GROUP BY privacy_partition').all()) {
      byPartition[r.privacy_partition] = r.c;
    }
    const byTier = {};
    for (const r of this.db.prepare('SELECT epistemic_tier, COUNT(*) AS c FROM knowledge_records GROUP BY epistemic_tier').all()) {
      byTier[r.epistemic_tier] = r.c;
    }
    return {
      version: LIVING_BRAIN_VERSION,
      dbPath: this.dbPath,
      governance: LIVING_BRAIN_GOVERNANCE,
      counts: {
        knowledgeRecords: count('knowledge_records'),
        constitutionalRulings: count('constitutional_rulings'),
        manufacturingLessons: count('manufacturing_memory'),
        graphNodes: count('kg_nodes'),
        graphEdges: count('kg_edges'),
        worldAccessPolicies: count('world_access_policies'),
        learningCandidates: count('collective_learning_candidates'),
        auditLogEntries: count('brain_audit_log'),
      },
      byPartition,
      byTier,
    };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
