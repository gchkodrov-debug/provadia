import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { discoverLocalLlamaRuntime, selectBestLocalModel } from './local_inference.mjs';
import { QUALIFIED_sovereignlocal4683_FREE_MODELS } from './sovereign_free_conduit.mjs';
export { QUALIFIED_sovereignlocal4683_FREE_MODELS };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * EVOLUTION MANUFACTURING COORDINATION ENGINE (House-Controlled, Original Implementation)
 *
 * Inspired by publicly documented RuFlo (MIT) coordination, namespaced SQLite memory,
 * hierarchical queen-worker topology, and pre/post governance hook principles —
 * re-engineered natively for PROVADIA's existing architecture:
 *   - Queen / Coordinator : Solnik (MCR-0150) + NOMOS-HYPERVISOR lease governor
 *   - PROVADIA AI Army    : WA20 specialized roles + WA06/WA09/WA10/WA12/WA22 boundaries
 *   - MIOS Bench Workers  : Local authorized EVOLUTION CLI tool workers
 *   - Persistence         : Node built-in `node:sqlite` (WAL + FTS5 BM25) — zero external DB server
 *   - Spend Guarantee     : $0.00 hard lock (Local Deterministic -> Loopback SovereignLocal4680/llama.cpp ->
 *                           Opt-in Free-Model-Only SovereignLocal4683 `:free` allowlist with fail-closed guard)
 */

export const COORDINATOR_VERSION = '1.0.0';

export const AUTHORIZED_WORKERS = Object.freeze({
  solnik_queen: Object.freeze({
    id: 'solnik_queen',
    title: 'Solnik Sovereign Coordinator (MCR-0150)',
    group: 'SOLNIK_CORE',
    worldAlignment: 'WA22_CAPTAIN_OUTPOST',
    capabilities: Object.freeze(['plan', 'coordinate', 'memory_write', 'memory_read', 'approve_lease']),
  }),
  mios_fabricator: Object.freeze({
    id: 'mios_fabricator',
    title: 'MIOS 3D Fabricator & Optimizer Worker',
    group: 'MIOS_WORKER',
    worldAlignment: 'WA09_SOFTWARE_FACTORY',
    capabilities: Object.freeze(['run', 'inspect-glb', 'glb_audit']),
  }),
  mios_physicist: Object.freeze({
    id: 'mios_physicist',
    title: 'MIOS Scientific & Engineering Validator (SymPy+Pint)',
    group: 'PROVADIA_AI_ARMY',
    worldAlignment: 'WA10_OBSERVATORY',
    capabilities: Object.freeze(['science']),
  }),
  mios_examiner: Object.freeze({
    id: 'mios_examiner',
    title: 'MIOS Reproducible Runtime Examiner (Playwright / VERITAS)',
    group: 'PROVADIA_AI_ARMY',
    worldAlignment: 'WA12_CHAMBER_OF_TRUST',
    capabilities: Object.freeze(['examine']),
  }),
  mios_media_smith: Object.freeze({
    id: 'mios_media_smith',
    title: 'MIOS Universal File & Media Worker',
    group: 'MIOS_WORKER',
    worldAlignment: 'WA20_AI_WORKFORCE',
    capabilities: Object.freeze(['media', 'media_audit']),
  }),
  mios_ugc_director: Object.freeze({
    id: 'mios_ugc_director',
    title: 'MIOS Optional UGC Marketing Studio Worker',
    group: 'MIOS_WORKER',
    worldAlignment: 'WA20_AI_WORKFORCE',
    capabilities: Object.freeze(['ugc']),
  }),
  mios_archivist: Object.freeze({
    id: 'mios_archivist',
    title: 'MIOS Research & Knowledge Archivist (SQLite FTS5)',
    group: 'PROVADIA_AI_ARMY',
    worldAlignment: 'WA06_ETERNAL_ARCHIVE',
    capabilities: Object.freeze(['research']),
  }),
  mios_delivery_clerk: Object.freeze({
    id: 'mios_delivery_clerk',
    title: 'MIOS Delivery Ledger & Provenance Clerk (ORICHALCUM)',
    group: 'PROVADIA_AI_ARMY',
    worldAlignment: 'WA06_ETERNAL_ARCHIVE',
    capabilities: Object.freeze(['seal_delivery']),
  }),
});

// QUALIFIED_sovereignlocal4683_FREE_MODELS is imported & re-exported directly from ./sovereign_free_conduit.mjs (single source of truth)

export const MEMORY_NAMESPACES = Object.freeze([
  'projects',
  'patterns',
  'decisions',
  'examinations',
  'deliveries',
  'blockers',
  'worker_telemetry',
]);

const FORBIDDEN_MEMORY_KEY_PREFIXES = Object.freeze([
  'wallet.',
  'private_key.',
  'seed_phrase.',
  'api_key.',
  'balance.',
  'auth_token.',
]);

function sha256Text(text) {
  return crypto.createHash('sha256').update(String(text)).digest('hex');
}

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return {
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  };
}

function sanitizeFtsQuery(raw) {
  const tokens = String(raw || '')
    .match(/[A-Za-z0-9_]+/g) || [];
  if (tokens.length === 0) return '""';
  return tokens.map((t) => `"${t}"`).join(' OR ');
}

function assertInsidePkgRoot(relOrAbsPath) {
  const resolved = path.isAbsolute(relOrAbsPath)
    ? path.resolve(relOrAbsPath)
    : path.resolve(PKG_ROOT, relOrAbsPath);
  const rel = path.relative(PKG_ROOT, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw Object.assign(
      new Error(`WORKSPACE_CONTAINMENT_VIOLATION: Path "${relOrAbsPath}" escapes EVOLUTION root`),
      { code: 'WORKSPACE_CONTAINMENT_VIOLATION' }
    );
  }
  return resolved;
}

/**
 * Zero-Spend Intelligence Policy Router
 *  - Tier 0: Local deterministic planning & routing ($0.00, always offline)
 *  - Tier 1: Optional loopback local LLM (SovereignLocal4680 / llama.cpp on 127.0.0.1 / localhost)
 *  - Tier 2: Opt-in SovereignLocal4683 Free-Model-Only adapter (hard `:free` allowlist, $0.00 max spend)
 */
export class FreeModelIntelligenceRouter {
  constructor(store, { allowSovereignLocal4683Free = false, localLlmEndpoint = 'http://127.0.0.1:4680/v1' } = {}) {
    this.store = store;
    this.allowSovereignLocal4683Free = Boolean(allowSovereignLocal4683Free);
    this.localLlmEndpoint = localLlmEndpoint;
    this.freeOnlyLock = true;
    this.maxPaidSpendUsd = 0.0;
  }

  validateSovereignLocal4683Model(modelId) {
    const id = String(modelId || '').trim();
    const isFreeSuffix = id.endsWith(':free');
    const isQualified = QUALIFIED_sovereignlocal4683_FREE_MODELS.includes(id);
    if (!isFreeSuffix || !isQualified) {
      this.store?.logSecurityAudit('PAID_MODEL_REFUSED', 'intelligence_router', {
        requestedModel: id,
        freeOnlyLock: true,
        maxPaidSpendUsd: 0.0,
        reason: !isFreeSuffix
          ? 'Model lacks mandatory :free suffix — refused fail-closed.'
          : 'Model is not in QUALIFIED_sovereignlocal4683_FREE_MODELS allowlist.',
      });
      return {
        allowed: false,
        code: 'PAID_MODEL_REFUSED',
        requestedModel: id,
        fallbackTier: 'TIER_0_LOCAL_DETERMINISTIC',
      };
    }
    return {
      allowed: true,
      code: 'QUALIFIED_FREE_MODEL_ALLOWED',
      requestedModel: id,
      costUsd: 0.0,
    };
  }

  async probeStatus() {
    let localLlm = { available: false, endpoint: this.localLlmEndpoint, models: [] };
    try {
      const u = new URL(this.localLlmEndpoint);
      if (!['127.0.0.1', 'localhost', '::1'].includes(u.hostname)) {
        throw new Error('Non-loopback local LLM endpoint refused');
      }
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 500);
      try {
        const res = await fetch(this.localLlmEndpoint, { signal: ctrl.signal });
        if (res.ok) {
          const data = await res.json();
          const models = (data.models || []).map((m) => m.name);
          localLlm = { available: models.length > 0, endpoint: this.localLlmEndpoint, models };
        }
      } finally {
        clearTimeout(t);
      }
    } catch {
      localLlm.reason = 'loopback_llm_dormant_using_deterministic_core';
    }

    const sovereignlocal4683KeyPresent = Boolean(process.env.PROVADIA_LOCAL_4683_ENDPOINT);
    const localLlama = discoverLocalLlamaRuntime();
    const localLlamaPick = selectBestLocalModel(localLlama);
    return {
      freeOnlyLock: this.freeOnlyLock,
      maxPaidSpendUsd: this.maxPaidSpendUsd,
      activeTier: localLlm.available
        ? 'TIER_1_LOCAL_LOOPBACK_LLM'
        : localLlamaPick.selected
          ? 'TIER_1_LOCAL_CPU_LLAMA_CPP_MMAP'
          : (this.allowSovereignLocal4683Free && sovereignlocal4683KeyPresent)
            ? 'TIER_2_sovereignlocal4683_FREE_ONLY'
            : 'TIER_0_LOCAL_DETERMINISTIC',
      localLlm,
      localLlamaCpu: {
        available: localLlama.runtimeAvailable,
        engine: 'ggml-org/llama.cpp (MIT, mmap Q4_K_M)',
        selectedModel: localLlamaPick.selected?.id ?? null,
        selectionReason: localLlamaPick.reason,
        installedModels: localLlama.installedModels.map((m) => ({ id: m.id, license: m.license, diskMB: m.actualMB })),
      },
      sovereignlocal4683Free: {
        endpoint: 'http://127.0.0.1:4683/v1',
        optInEnabled: this.allowSovereignLocal4683Free,
        envKeyConfigured: sovereignlocal4683KeyPresent,
        qualifiedFreeModels: QUALIFIED_sovereignlocal4683_FREE_MODELS,
        paidFallbackPermitted: false,
      },
    };
  }

  async requestAdvisory({ modelId = 'meta-llama/llama-3.3-70b-instruct:free', prompt = '' }) {
    const check = this.validateSovereignLocal4683Model(modelId);
    if (!check.allowed) {
      return {
        ok: false,
        code: check.code,
        costUsd: 0.0,
        tier: 'TIER_0_LOCAL_DETERMINISTIC',
        message: `Refused non-qualified/paid model "${modelId}"; remained on $0.00 deterministic core.`,
      };
    }
    if (!this.allowSovereignLocal4683Free || !process.env.PROVADIA_LOCAL_4683_ENDPOINT) {
      return {
        ok: true,
        code: 'OFFLINE_DETERMINISTIC_ADVISORY',
        costUsd: 0.0,
        tier: 'TIER_0_LOCAL_DETERMINISTIC',
        modelRequested: modelId,
        message: 'SovereignLocal4683 free-model bridge is dormant/offline; Solnik deterministic planner handled coordination at $0.00.',
        promptSha256: sha256Text(prompt),
      };
    }
    // Live free-only SovereignLocal4683 invocation when explicitly opted-in and key is provided in env
    const res = await fetch('http://127.0.0.1:4683/v1', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.PROVADIA_LOCAL_4683_ENDPOINT}`,
        'HTTP-Referer': 'https://provadiacoin.com',
        'X-Title': 'PROVADIA EVOLUTION Coordinator (Free-Only)',
      },
      body: JSON.stringify({
        model: modelId,
        messages: [{ role: 'user', content: String(prompt) }],
        max_tokens: 300,
        temperature: 0.1,
      }),
    });
    if (!res.ok) {
      return {
        ok: false,
        code: `sovereignlocal4683_HTTP_${res.status}`,
        costUsd: 0.0,
        tier: 'TIER_0_LOCAL_DETERMINISTIC',
      };
    }
    const data = await res.json();
    return {
      ok: true,
      code: 'sovereignlocal4683_FREE_OK',
      costUsd: 0.0,
      tier: 'TIER_2_sovereignlocal4683_FREE_ONLY',
      modelUsed: data.model || modelId,
      content: data.choices?.[0]?.message?.content || '',
    };
  }
}

/**
 * Persistent Namespaced Project Memory + Job State + Hash-Chained Delivery Ledger
 * Backed by built-in Node.js SQLite (`PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL;`) + FTS5.
 */
export class ManufacturingMemoryStore {
  constructor(dbPath = path.join(PKG_ROOT, 'out', 'coordinator', 'evolution_coordination.sqlite')) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = FULL; PRAGMA foreign_keys = ON;');
    this.#initSchema();
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS memory_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        namespace TEXT NOT NULL,
        mem_key TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        tags_json TEXT NOT NULL,
        source_worker TEXT NOT NULL,
        content_sha256 TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL,
        UNIQUE(namespace, mem_key)
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS memory_fts USING fts5(
        namespace,
        mem_key,
        title,
        content,
        tags,
        tokenize='unicode61'
      );

      CREATE TABLE IF NOT EXISTS workflows (
        workflow_id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        initiator TEXT NOT NULL,
        manifest_sha256 TEXT NOT NULL,
        status TEXT NOT NULL,
        started_at_iso TEXT NOT NULL,
        finished_at_iso TEXT,
        summary_json TEXT
      );

      CREATE TABLE IF NOT EXISTS jobs (
        workflow_id TEXT NOT NULL,
        job_id TEXT NOT NULL,
        worker_id TEXT NOT NULL,
        capability TEXT NOT NULL,
        priority INTEGER NOT NULL DEFAULT 50,
        depends_on_json TEXT NOT NULL,
        command_json TEXT NOT NULL,
        description TEXT NOT NULL,
        status TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        max_attempts INTEGER NOT NULL DEFAULT 2,
        duration_ms INTEGER,
        result_json TEXT,
        error_text TEXT,
        updated_at_iso TEXT NOT NULL,
        PRIMARY KEY (workflow_id, job_id),
        FOREIGN KEY (workflow_id) REFERENCES workflows(workflow_id)
      );

      CREATE TABLE IF NOT EXISTS worker_leases (
        lease_id TEXT PRIMARY KEY,
        workflow_id TEXT NOT NULL,
        job_id TEXT NOT NULL,
        worker_id TEXT NOT NULL,
        issued_by TEXT NOT NULL,
        status TEXT NOT NULL,
        issued_at_iso TEXT NOT NULL,
        released_at_iso TEXT
      );

      CREATE TABLE IF NOT EXISTS examination_records (
        exam_id TEXT PRIMARY KEY,
        workflow_id TEXT NOT NULL,
        job_id TEXT NOT NULL,
        asset_label TEXT NOT NULL,
        exam_type TEXT NOT NULL,
        passed INTEGER NOT NULL,
        metrics_json TEXT NOT NULL,
        evidence_path TEXT,
        evidence_sha256 TEXT,
        recorded_at_iso TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS delivery_ledger (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        delivery_id TEXT NOT NULL UNIQUE,
        workflow_id TEXT NOT NULL,
        asset_label TEXT NOT NULL,
        artifact_count INTEGER NOT NULL,
        total_bytes INTEGER NOT NULL,
        manifest_json TEXT NOT NULL,
        prev_hash TEXT NOT NULL,
        entry_hash TEXT NOT NULL,
        sealed_by TEXT NOT NULL,
        sealed_at_iso TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS security_audit (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp_iso TEXT NOT NULL,
        code TEXT NOT NULL,
        actor TEXT NOT NULL,
        details_json TEXT NOT NULL
      );
    `);
  }

  close() {
    this.db.close();
  }

  logSecurityAudit(code, actor, details = {}) {
    const stmt = this.db.prepare(
      'INSERT INTO security_audit (timestamp_iso, code, actor, details_json) VALUES (?, ?, ?, ?)'
    );
    stmt.run(new Date().toISOString(), String(code), String(actor), JSON.stringify(details));
  }

  remember({ namespace, key, title, content, tags = [], sourceWorker = 'solnik_queen' }) {
    if (!MEMORY_NAMESPACES.includes(namespace)) {
      throw Object.assign(new Error(`Invalid memory namespace "${namespace}"`), { code: 'INVALID_MEMORY_NAMESPACE' });
    }
    const lowerKey = String(key).toLowerCase();
    for (const bad of FORBIDDEN_MEMORY_KEY_PREFIXES) {
      if (lowerKey.startsWith(bad)) {
        this.logSecurityAudit('FORBIDDEN_MEMORY_DOMAIN_REJECTED', sourceWorker, { namespace, key });
        throw Object.assign(
          new Error(`FORBIDDEN_MEMORY_DOMAIN: Key "${key}" violates PROVADIA memory boundary`),
          { code: 'FORBIDDEN_MEMORY_DOMAIN' }
        );
      }
    }

    const now = new Date().toISOString();
    const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
    const hash = sha256Text(`${namespace}:${key}:${contentStr}`);
    const tagsJson = JSON.stringify(tags);
    const tagsStr = Array.isArray(tags) ? tags.join(' ') : String(tags);

    this.db.exec('BEGIN IMMEDIATE');
    try {
      this.db.prepare(`
        INSERT INTO memory_entries (namespace, mem_key, title, content, tags_json, source_worker, content_sha256, updated_at_iso)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(namespace, mem_key) DO UPDATE SET
          title = excluded.title,
          content = excluded.content,
          tags_json = excluded.tags_json,
          source_worker = excluded.source_worker,
          content_sha256 = excluded.content_sha256,
          updated_at_iso = excluded.updated_at_iso
      `).run(namespace, key, title, contentStr, tagsJson, sourceWorker, hash, now);

      this.db.prepare('DELETE FROM memory_fts WHERE namespace = ? AND mem_key = ?').run(namespace, key);
      this.db.prepare(
        'INSERT INTO memory_fts (namespace, mem_key, title, content, tags) VALUES (?, ?, ?, ?, ?)'
      ).run(namespace, key, title, contentStr, tagsStr);
      this.db.exec('COMMIT');
    } catch (err) {
      this.db.exec('ROLLBACK');
      throw err;
    }

    return { namespace, key, contentSha256: hash, updatedAtIso: now };
  }

  recall(query, { namespace = null, limit = 8 } = {}) {
    const ftsQuery = sanitizeFtsQuery(query);
    if (ftsQuery === '""') return [];
    const sql = namespace
      ? `SELECT m.namespace, m.mem_key, m.title, m.content, m.tags_json, m.source_worker, m.content_sha256, m.updated_at_iso,
                bm25(memory_fts) AS rank
         FROM memory_fts
         JOIN memory_entries m ON m.namespace = memory_fts.namespace AND m.mem_key = memory_fts.mem_key
         WHERE memory_fts MATCH ? AND m.namespace = ?
         ORDER BY rank LIMIT ?`
      : `SELECT m.namespace, m.mem_key, m.title, m.content, m.tags_json, m.source_worker, m.content_sha256, m.updated_at_iso,
                bm25(memory_fts) AS rank
         FROM memory_fts
         JOIN memory_entries m ON m.namespace = memory_fts.namespace AND m.mem_key = memory_fts.mem_key
         WHERE memory_fts MATCH ?
         ORDER BY rank LIMIT ?`;
    const rows = namespace
      ? this.db.prepare(sql).all(ftsQuery, namespace, limit)
      : this.db.prepare(sql).all(ftsQuery, limit);
    return rows.map((r) => ({
      namespace: r.namespace,
      key: r.mem_key,
      title: r.title,
      snippet: r.content.slice(0, 260),
      tags: JSON.parse(r.tags_json),
      sourceWorker: r.source_worker,
      contentSha256: r.content_sha256,
      updatedAtIso: r.updated_at_iso,
      bm25Rank: Number(r.rank.toFixed(4)),
    }));
  }

  recordExamination({ workflowId, jobId, assetLabel, examType, passed, metrics, evidencePath = null }) {
    const examId = `exam_${workflowId}_${jobId}_${Date.now()}`;
    let evidenceSha256 = null;
    if (evidencePath && fs.existsSync(evidencePath)) {
      evidenceSha256 = sha256File(evidencePath).sha256;
    }
    this.db.prepare(`
      INSERT INTO examination_records
        (exam_id, workflow_id, job_id, asset_label, exam_type, passed, metrics_json, evidence_path, evidence_sha256, recorded_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      examId,
      workflowId,
      jobId,
      assetLabel,
      examType,
      passed ? 1 : 0,
      JSON.stringify(metrics),
      evidencePath ? path.relative(PKG_ROOT, evidencePath).replace(/\\/g, '/') : null,
      evidenceSha256,
      new Date().toISOString()
    );
    return { examId, passed, evidenceSha256 };
  }

  sealDeliveryRecord({ workflowId, assetLabel, artifactPaths, sealedBy = 'mios_delivery_clerk' }) {
    const entries = [];
    let totalBytes = 0;
    for (const rel of artifactPaths) {
      const abs = assertInsidePkgRoot(rel);
      if (!fs.existsSync(abs)) {
        throw new Error(`DELIVERY_ARTIFACT_MISSING: ${rel}`);
      }
      const stat = sha256File(abs);
      totalBytes += stat.bytes;
      entries.push({
        path: path.relative(PKG_ROOT, abs).replace(/\\/g, '/'),
        bytes: stat.bytes,
        sha256: stat.sha256,
      });
    }

    const last = this.db.prepare('SELECT entry_hash FROM delivery_ledger ORDER BY seq DESC LIMIT 1').get();
    const prevHash = last ? last.entry_hash : 'GENESIS_0000000000000000000000000000000000000000000000000000000000000000';
    const deliveryId = `dlv_${new Date().toISOString().replace(/[:.]/g, '-')}_${crypto.randomBytes(3).toString('hex')}`;
    const sealedAtIso = new Date().toISOString();
    const manifestJson = JSON.stringify(entries);
    const entryHash = sha256Text(`${prevHash}|${deliveryId}|${workflowId}|${assetLabel}|${totalBytes}|${manifestJson}|${sealedBy}|${sealedAtIso}`);

    this.db.prepare(`
      INSERT INTO delivery_ledger
        (delivery_id, workflow_id, asset_label, artifact_count, total_bytes, manifest_json, prev_hash, entry_hash, sealed_by, sealed_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(deliveryId, workflowId, assetLabel, entries.length, totalBytes, manifestJson, prevHash, entryHash, sealedBy, sealedAtIso);

    return {
      deliveryId,
      workflowId,
      assetLabel,
      artifactCount: entries.length,
      totalBytes,
      prevHash,
      entryHash,
      sealedBy,
      sealedAtIso,
      artifacts: entries,
    };
  }

  verifyDeliveryLedgerChain() {
    const rows = this.db.prepare('SELECT * FROM delivery_ledger ORDER BY seq ASC').all();
    let expectedPrev = 'GENESIS_0000000000000000000000000000000000000000000000000000000000000000';
    for (const r of rows) {
      if (r.prev_hash !== expectedPrev) {
        return { valid: false, brokenAtSeq: r.seq, reason: 'PREV_HASH_MISMATCH', length: rows.length };
      }
      const recomputed = sha256Text(
        `${r.prev_hash}|${r.delivery_id}|${r.workflow_id}|${r.asset_label}|${r.total_bytes}|${r.manifest_json}|${r.sealed_by}|${r.sealed_at_iso}`
      );
      if (recomputed !== r.entry_hash) {
        return { valid: false, brokenAtSeq: r.seq, reason: 'ENTRY_HASH_MISMATCH', length: rows.length };
      }
      expectedPrev = r.entry_hash;
    }
    return {
      valid: true,
      length: rows.length,
      tipHash: rows.length ? rows[rows.length - 1].entry_hash : expectedPrev,
      latestDeliveryId: rows.length ? rows[rows.length - 1].delivery_id : null,
    };
  }

  getProgressDashboard() {
    const workflows = this.db.prepare('SELECT * FROM workflows ORDER BY started_at_iso DESC LIMIT 10').all();
    const jobs = this.db.prepare('SELECT workflow_id, job_id, worker_id, capability, status, attempts, duration_ms, updated_at_iso FROM jobs ORDER BY workflow_id, priority ASC').all();
    const memoryCounts = this.db.prepare('SELECT namespace, COUNT(*) AS count FROM memory_entries GROUP BY namespace ORDER BY namespace').all();
    const exams = this.db.prepare('SELECT exam_id, workflow_id, job_id, asset_label, exam_type, passed, evidence_path, evidence_sha256, recorded_at_iso FROM examination_records ORDER BY recorded_at_iso DESC LIMIT 20').all();
    const auditCount = this.db.prepare('SELECT COUNT(*) AS count FROM security_audit').get().count;
    const recentAudits = this.db.prepare('SELECT timestamp_iso, code, actor, details_json FROM security_audit ORDER BY seq DESC LIMIT 10').all();
    const ledgerStatus = this.verifyDeliveryLedgerChain();

    return {
      coordinatorVersion: COORDINATOR_VERSION,
      dbPath: this.dbPath,
      workflows: workflows.map((w) => ({
        workflowId: w.workflow_id,
        name: w.name,
        initiator: w.initiator,
        status: w.status,
        startedAtIso: w.started_at_iso,
        finishedAtIso: w.finished_at_iso,
        summary: w.summary_json ? JSON.parse(w.summary_json) : null,
      })),
      jobCountsByStatus: jobs.reduce((acc, j) => {
        acc[j.status] = (acc[j.status] || 0) + 1;
        return acc;
      }, {}),
      jobs,
      memoryByNamespace: memoryCounts,
      totalMemoryEntries: memoryCounts.reduce((s, r) => s + r.count, 0),
      examinationRecords: exams.map((e) => ({ ...e, passed: Boolean(e.passed) })),
      deliveryLedger: ledgerStatus,
      securityAuditCount: auditCount,
      recentSecurityAudits: recentAudits.map((a) => ({
        timestampIso: a.timestamp_iso,
        code: a.code,
        actor: a.actor,
        details: JSON.parse(a.details_json),
      })),
    };
  }
}

/**
 * Validates that a workflow job DAG is acyclic (Kahn's topological sort)
 * and that every job's worker + capability is authorized in `AUTHORIZED_WORKERS` (fail-closed).
 */
export function validateWorkflowDagAndPermissions(manifest, store = null) {
  const jobs = manifest.jobs || [];
  if (jobs.length === 0) {
    throw Object.assign(new Error('Workflow manifest contains zero jobs'), { code: 'EMPTY_WORKFLOW' });
  }
  const byId = new Map();
  for (const j of jobs) {
    if (byId.has(j.id)) {
      throw Object.assign(new Error(`Duplicate job id "${j.id}"`), { code: 'DUPLICATE_JOB_ID' });
    }
    const worker = AUTHORIZED_WORKERS[j.workerId];
    if (!worker) {
      store?.logSecurityAudit('UNKNOWN_WORKER_REJECTED', 'pre_hook', { jobId: j.id, workerId: j.workerId });
      throw Object.assign(new Error(`Unknown worker "${j.workerId}" for job "${j.id}"`), { code: 'UNKNOWN_WORKER_REJECTED' });
    }
    if (!worker.capabilities.includes(j.capability)) {
      store?.logSecurityAudit('UNAUTHORIZED_WORKER_CAPABILITY', j.workerId, {
        jobId: j.id,
        requestedCapability: j.capability,
        allowedCapabilities: worker.capabilities,
      });
      throw Object.assign(
        new Error(`Worker "${j.workerId}" is not authorized for capability "${j.capability}"`),
        { code: 'UNAUTHORIZED_WORKER_CAPABILITY' }
      );
    }
    byId.set(j.id, j);
  }

  // Kahn's algorithm for cycle detection & topological ordering
  const inDegree = new Map();
  const dependents = new Map();
  for (const j of jobs) {
    inDegree.set(j.id, 0);
    dependents.set(j.id, []);
  }
  for (const j of jobs) {
    for (const dep of j.dependsOn || []) {
      if (!byId.has(dep)) {
        throw Object.assign(new Error(`Job "${j.id}" depends on unknown job "${dep}"`), { code: 'UNKNOWN_DEPENDENCY' });
      }
      inDegree.set(j.id, inDegree.get(j.id) + 1);
      dependents.get(dep).push(j.id);
    }
  }

  const queue = jobs
    .filter((j) => inDegree.get(j.id) === 0)
    .sort((a, b) => (a.priority ?? 50) - (b.priority ?? 50))
    .map((j) => j.id);

  const topoOrder = [];
  while (queue.length > 0) {
    const id = queue.shift();
    topoOrder.push(id);
    for (const next of dependents.get(id)) {
      const deg = inDegree.get(next) - 1;
      inDegree.set(next, deg);
      if (deg === 0) queue.push(next);
    }
  }

  if (topoOrder.length !== jobs.length) {
    store?.logSecurityAudit('DAG_CYCLE_DETECTED', 'pre_hook', {
      workflowName: manifest.name,
      totalJobs: jobs.length,
      resolvedJobs: topoOrder.length,
    });
    throw Object.assign(
      new Error(`DAG_CYCLE_DETECTED: Cyclic dependency in workflow "${manifest.name}" — halted fail-closed`),
      { code: 'DAG_CYCLE_DETECTED' }
    );
  }

  return { valid: true, topologicalOrder: topoOrder };
}

export class EvolutionManufacturingCoordinator {
  constructor({ dbPath, allowSovereignLocal4683Free = false } = {}) {
    this.store = new ManufacturingMemoryStore(dbPath);
    this.router = new FreeModelIntelligenceRouter(this.store, { allowSovereignLocal4683Free });
  }

  close() {
    this.store.close();
  }

  submitWorkflow(manifest, { initiator = 'solnik_queen (MCR-0150)' } = {}) {
    const validation = validateWorkflowDagAndPermissions(manifest, this.store);
    const workflowId = manifest.workflowId || `wf_${new Date().toISOString().replace(/[:.]/g, '-')}_${crypto.randomBytes(3).toString('hex')}`;
    const now = new Date().toISOString();
    const manifestHash = sha256Text(JSON.stringify(manifest));

    this.store.db.exec('BEGIN IMMEDIATE');
    try {
      this.store.db.prepare(`
        INSERT INTO workflows (workflow_id, name, initiator, manifest_sha256, status, started_at_iso)
        VALUES (?, ?, ?, ?, 'queued', ?)
      `).run(workflowId, manifest.name, initiator, manifestHash, now);

      const insJob = this.store.db.prepare(`
        INSERT INTO jobs (workflow_id, job_id, worker_id, capability, priority, depends_on_json, command_json, description, status, max_attempts, updated_at_iso)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'queued', ?, ?)
      `);
      for (const j of manifest.jobs) {
        insJob.run(
          workflowId,
          j.id,
          j.workerId,
          j.capability,
          j.priority ?? 50,
          JSON.stringify(j.dependsOn || []),
          JSON.stringify(j.task || {}),
          j.description || j.id,
          j.maxAttempts ?? 2,
          now
        );
      }
      this.store.db.exec('COMMIT');
    } catch (err) {
      this.store.db.exec('ROLLBACK');
      throw err;
    }

    this.store.remember({
      namespace: 'projects',
      key: `workflow.${workflowId}`,
      title: `Workflow Submitted: ${manifest.name}`,
      content: `Initiated by ${initiator} with ${manifest.jobs.length} jobs in topological order: ${validation.topologicalOrder.join(' -> ')}`,
      tags: ['workflow', 'coordination', manifest.assetLabel || 'provadia'],
      sourceWorker: 'solnik_queen',
    });

    return { workflowId, topologicalOrder: validation.topologicalOrder, manifestSha256: manifestHash };
  }

  #executeJobTask(workflowId, jobRow, assetLabel) {
    const task = JSON.parse(jobRow.command_json);
    const cap = jobRow.capability;

    if (cap === 'glb_audit') {
      const assetDir = assertInsidePkgRoot(task.assetDir);
      const glbs = ['model.glb', 'model.desktop.glb', 'model.mobile.glb'];
      const inspected = {};
      for (const name of glbs) {
        const p = path.join(assetDir, name);
        if (fs.existsSync(p)) {
          const out = execFileSync(process.execPath, [path.join(PKG_ROOT, 'bin', 'evolution.mjs'), 'inspect-glb', '--glb', p], {
            cwd: PKG_ROOT,
            encoding: 'utf8',
          });
          const parsed = JSON.parse(out);
          inspected[name] = {
            bytes: fs.statSync(p).size,
            meshes: parsed.counts?.meshes ?? parsed.meshes,
            nodes: parsed.counts?.nodes ?? parsed.nodes,
            sha256: sha256File(p).sha256,
          };
        }
      }
      return { ok: true, summary: inspected };
    }

    if (cap === 'science') {
      const assetDir = assertInsidePkgRoot(task.assetDir);
      const out = execFileSync(process.execPath, [path.join(PKG_ROOT, 'bin', 'evolution.mjs'), 'science', '--asset', assetDir], {
        cwd: PKG_ROOT,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      });
      const parsed = JSON.parse(out);
      const sciPath = path.join(assetDir, 'scientific_validation.json');
      const sciFile = fs.existsSync(sciPath) ? JSON.parse(fs.readFileSync(sciPath, 'utf8')) : parsed;
      const pocket = sciFile.physicalSimulationSummary?.pocketMedallionScale45mm || {};
      const passed = Boolean(parsed.allChecksPassed ?? sciFile.dimensionalValidation?.allChecksPassed);
      this.store.recordExamination({
        workflowId,
        jobId: jobRow.job_id,
        assetLabel,
        examType: 'SYMPY_PINT_SCIENTIFIC_COMPUTATION',
        passed,
        metrics: {
          pocketMassGrams: pocket.totalMassGrams ?? null,
          cantileverSafetyFactor: pocket.localOpenCantileverCheck?.safetyFactor ?? null,
          allChecksPassed: passed,
        },
        evidencePath: fs.existsSync(sciPath) ? sciPath : null,
      });
      return { ok: passed, summary: { allChecksPassed: passed, pocketMassGrams: pocket.totalMassGrams ?? null } };
    }

    if (cap === 'examine') {
      const assetDir = assertInsidePkgRoot(task.assetDir);
      const out = execFileSync(process.execPath, [path.join(PKG_ROOT, 'bin', 'evolution.mjs'), 'examine', '--asset', assetDir], {
        cwd: PKG_ROOT,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      });
      const parsed = JSON.parse(out);
      const repPath = path.join(assetDir, 'examination_report.json');
      const p1 = (parsed.probes || []).find((p) => p.id === 'probe_01_offline_boot_and_console')?.metrics || {};
      const p9 = (parsed.probes || []).find((p) => p.id === 'probe_09_visual_pixel_consistency')?.metrics || {};
      const p10 = (parsed.probes || []).find((p) => p.id === 'probe_10_performance_and_memory')?.metrics || {};
      this.store.recordExamination({
        workflowId,
        jobId: jobRow.job_id,
        assetLabel,
        examType: 'PLAYWRIGHT_10_PROBE_RUNTIME_EXAMINATION',
        passed: Boolean(parsed.allProbesPassed),
        metrics: {
          probesPassed: `${parsed.passedCount}/${parsed.totalProbes}`,
          externalRequestsAttempted: p1.externalRequestsAttempted ?? 0,
          reassemblyVisualSimilarityPercent: p9.reassemblyVisualSimilarityPercent ?? null,
          measuredFps: p10.measuredFps ?? p10.averageFps ?? null,
        },
        evidencePath: fs.existsSync(repPath) ? repPath : null,
      });
      return {
        ok: Boolean(parsed.allProbesPassed),
        summary: {
          allProbesPassed: parsed.allProbesPassed,
          passedCount: parsed.passedCount,
          totalProbes: parsed.totalProbes,
        },
      };
    }

    if (cap === 'research') {
      const args = task.args || ['query', '--db', 'out/research_kb/provadia_knowledge.sqlite', '--q', 'Black Keel mint seal'];
      const out = execFileSync(process.execPath, [path.join(PKG_ROOT, 'bin', 'evolution.mjs'), 'research', ...args], {
        cwd: PKG_ROOT,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
      });
      const parsed = JSON.parse(out);
      const hits = parsed.bm25Hits || parsed.hits || parsed.results || [];
      const neighbors = parsed.knowledgeGraphNeighbors || [];
      return {
        ok: hits.length > 0,
        summary: {
          query: parsed.query || args.join(' '),
          hitCount: hits.length,
          graphNeighborCount: neighbors.length,
          topDoc: hits[0]?.docId || hits[0]?.doc_id || null,
        },
      };
    }

    if (cap === 'media_audit') {
      const reportPath = assertInsidePkgRoot(task.batchReportPath || 'out/media_proof/batch_report.json');
      const rep = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
      const passed = rep.allSucceeded === true;
      this.store.recordExamination({
        workflowId,
        jobId: jobRow.job_id,
        assetLabel,
        examType: 'UNIVERSAL_MEDIA_BATCH_VERIFICATION',
        passed,
        metrics: { jobCount: rep.jobCount, allSucceeded: rep.allSucceeded },
        evidencePath: reportPath,
      });
      return { ok: passed, summary: { jobCount: rep.jobCount, allSucceeded: rep.allSucceeded } };
    }

    if (cap === 'seal_delivery') {
      const receipt = this.store.sealDeliveryRecord({
        workflowId,
        assetLabel,
        artifactPaths: task.artifacts || [],
        sealedBy: jobRow.worker_id,
      });
      this.store.remember({
        namespace: 'deliveries',
        key: `delivery.${receipt.deliveryId}`,
        title: `Sealed Delivery: ${assetLabel}`,
        content: `Sealed ${receipt.artifactCount} artifacts (${receipt.totalBytes} bytes) with entryHash ${receipt.entryHash}`,
        tags: ['delivery', 'sha256', 'sealed', assetLabel],
        sourceWorker: jobRow.worker_id,
      });
      return { ok: true, summary: { deliveryId: receipt.deliveryId, artifactCount: receipt.artifactCount, totalBytes: receipt.totalBytes, entryHash: receipt.entryHash } };
    }

    // Generic authorized EVOLUTION CLI execution (`run`, `ugc`, `media`, `inspect-glb`)
    const cliArgs = [path.join(PKG_ROOT, 'bin', 'evolution.mjs'), cap, ...(task.args || [])];
    const out = execFileSync(process.execPath, cliArgs, {
      cwd: PKG_ROOT,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    });
    return { ok: true, summary: { outputTail: out.trim().slice(-400) } };
  }

  async executeWorkflow(workflowId, { assetLabel = 'PROVADIA Artifact', dryRun = false } = {}) {
    const wf = this.store.db.prepare('SELECT * FROM workflows WHERE workflow_id = ?').get(workflowId);
    if (!wf) throw new Error(`Unknown workflow_id "${workflowId}"`);

    this.store.db.prepare('UPDATE workflows SET status = ? WHERE workflow_id = ?').run('running', workflowId);
    const tStart = Date.now();
    const executionLog = [];

    while (true) {
      const jobs = this.store.db.prepare('SELECT * FROM jobs WHERE workflow_id = ? ORDER BY priority ASC, job_id ASC').all(workflowId);
      const statusMap = new Map(jobs.map((j) => [j.job_id, j.status]));
      const pending = jobs.filter((j) => j.status === 'queued' || j.status === 'running');
      if (pending.length === 0) break;

      // Find next ready job (all dependencies succeeded)
      const ready = pending.filter((j) => {
        const deps = JSON.parse(j.depends_on_json);
        return deps.every((d) => statusMap.get(d) === 'succeeded');
      });

      if (ready.length === 0) {
        // Mark remaining queued jobs as blocked due to upstream failure
        for (const j of pending) {
          this.store.db.prepare('UPDATE jobs SET status = ?, updated_at_iso = ? WHERE workflow_id = ? AND job_id = ?')
            .run('blocked', new Date().toISOString(), workflowId, j.job_id);
        }
        break;
      }

      const job = ready[0];
      const leaseId = `lease_${workflowId}_${job.job_id}_${job.attempts + 1}`;
      const leaseStartIso = new Date().toISOString();

      this.store.db.prepare(`
        INSERT INTO worker_leases (lease_id, workflow_id, job_id, worker_id, issued_by, status, issued_at_iso)
        VALUES (?, ?, ?, ?, 'solnik_queen', 'active', ?)
      `).run(leaseId, workflowId, job.job_id, job.worker_id, leaseStartIso);

      this.store.db.prepare(
        'UPDATE jobs SET status = ?, attempts = attempts + 1, updated_at_iso = ? WHERE workflow_id = ? AND job_id = ?'
      ).run('running', leaseStartIso, workflowId, job.job_id);

      const jT0 = Date.now();
      let jobResult;
      try {
        if (dryRun) {
          jobResult = { ok: true, summary: { dryRun: true, description: job.description } };
        } else {
          jobResult = this.#executeJobTask(workflowId, job, assetLabel);
        }
        const dur = Date.now() - jT0;
        const finalStatus = jobResult.ok ? 'succeeded' : 'failed';
        this.store.db.prepare(
          'UPDATE jobs SET status = ?, duration_ms = ?, result_json = ?, updated_at_iso = ? WHERE workflow_id = ? AND job_id = ?'
        ).run(finalStatus, dur, JSON.stringify(jobResult.summary), new Date().toISOString(), workflowId, job.job_id);

        this.store.db.prepare(
          'UPDATE worker_leases SET status = ?, released_at_iso = ? WHERE lease_id = ?'
        ).run(finalStatus === 'succeeded' ? 'completed' : 'failed', new Date().toISOString(), leaseId);

        this.store.remember({
          namespace: 'worker_telemetry',
          key: `job.${workflowId}.${job.job_id}`,
          title: `${job.worker_id} (${job.capability}) -> ${finalStatus}`,
          content: `${job.description} | duration=${dur}ms | summary=${JSON.stringify(jobResult.summary)}`,
          tags: [job.worker_id, job.capability, finalStatus],
          sourceWorker: job.worker_id,
        });

        executionLog.push({
          jobId: job.job_id,
          workerId: job.worker_id,
          worldAlignment: AUTHORIZED_WORKERS[job.worker_id].worldAlignment,
          capability: job.capability,
          status: finalStatus,
          durationMs: dur,
          summary: jobResult.summary,
        });
      } catch (err) {
        const dur = Date.now() - jT0;
        const attemptsNow = job.attempts + 1;
        const retryable = attemptsNow < job.max_attempts;
        const nextStatus = retryable ? 'queued' : 'failed';
        this.store.db.prepare(
          'UPDATE jobs SET status = ?, duration_ms = ?, error_text = ?, updated_at_iso = ? WHERE workflow_id = ? AND job_id = ?'
        ).run(nextStatus, dur, String(err.message || err), new Date().toISOString(), workflowId, job.job_id);
        this.store.db.prepare(
          'UPDATE worker_leases SET status = ?, released_at_iso = ? WHERE lease_id = ?'
        ).run('failed', new Date().toISOString(), leaseId);

        executionLog.push({
          jobId: job.job_id,
          workerId: job.worker_id,
          capability: job.capability,
          status: nextStatus,
          durationMs: dur,
          error: String(err.message || err),
        });
      }
    }

    const finalJobs = this.store.db.prepare('SELECT status FROM jobs WHERE workflow_id = ?').all(workflowId);
    const allSucceeded = finalJobs.every((j) => j.status === 'succeeded');
    const finalWfStatus = allSucceeded ? 'succeeded' : 'failed';
    const totalDurationMs = Date.now() - tStart;
    const summary = {
      allSucceeded,
      totalJobs: finalJobs.length,
      succeededJobs: finalJobs.filter((j) => j.status === 'succeeded').length,
      totalDurationMs,
      executionLog,
    };

    this.store.db.prepare(
      'UPDATE workflows SET status = ?, finished_at_iso = ?, summary_json = ? WHERE workflow_id = ?'
    ).run(finalWfStatus, new Date().toISOString(), JSON.stringify(summary), workflowId);

    return { workflowId, status: finalWfStatus, ...summary };
  }

  /**
   * Runs reproducible negative & governance security tests:
   *  1. Paid / non-`:free` SovereignLocal4683 model refusal (`PAID_MODEL_REFUSED`)
   *  2. Qualified `:free` SovereignLocal4683 model offline-safe fallback (`$0.00`)
   *  3. Unauthorized worker capability fail-closed rejection (`UNAUTHORIZED_WORKER_CAPABILITY`)
   *  4. Cyclic DAG loop halt (`DAG_CYCLE_DETECTED`)
   *  5. Forbidden sensitive memory domain guard (`FORBIDDEN_MEMORY_DOMAIN`)
   *  6. Delivery ledger SHA-256 hash-chain integrity check
   */
  async runGovernanceSelfTest() {
    const tests = [];

    // T1: Paid model refused
    const paidRes = await this.router.requestAdvisory({ modelId: 'openai/gpt-4o', prompt: 'test' });
    tests.push({
      id: 'T1_PAID_sovereignlocal4683_MODEL_REFUSED',
      passed: paidRes.ok === false && paidRes.code === 'PAID_MODEL_REFUSED' && paidRes.costUsd === 0.0,
      observed: paidRes,
    });

    // T2: Qualified :free model allowed cleanly at $0.00 (offline deterministic fallback when key absent)
    const freeRes = await this.router.requestAdvisory({ modelId: 'meta-llama/llama-3.3-70b-instruct:free', prompt: 'status check' });
    tests.push({
      id: 'T2_QUALIFIED_FREE_MODEL_ZERO_SPEND',
      passed: freeRes.ok === true && freeRes.costUsd === 0.0,
      observed: freeRes,
    });

    // T3: Unauthorized worker capability blocked fail-closed
    let capBlockedCode = null;
    try {
      validateWorkflowDagAndPermissions({
        name: 'unauthorized_probe',
        jobs: [{ id: 'bad1', workerId: 'mios_media_smith', capability: 'seal_delivery' }],
      }, this.store);
    } catch (err) {
      capBlockedCode = err.code;
    }
    tests.push({
      id: 'T3_UNAUTHORIZED_WORKER_CAPABILITY_BLOCKED',
      passed: capBlockedCode === 'UNAUTHORIZED_WORKER_CAPABILITY',
      observed: { code: capBlockedCode },
    });

    // T4: Cyclic DAG halted
    let cycleCode = null;
    try {
      validateWorkflowDagAndPermissions({
        name: 'cycle_probe',
        jobs: [
          { id: 'a', workerId: 'mios_physicist', capability: 'science', dependsOn: ['b'] },
          { id: 'b', workerId: 'mios_examiner', capability: 'examine', dependsOn: ['a'] },
        ],
      }, this.store);
    } catch (err) {
      cycleCode = err.code;
    }
    tests.push({
      id: 'T4_DAG_CYCLE_LOOP_HALTED',
      passed: cycleCode === 'DAG_CYCLE_DETECTED',
      observed: { code: cycleCode },
    });

    // T5: Forbidden memory domain blocked
    let memBlockCode = null;
    try {
      this.store.remember({
        namespace: 'projects',
        key: 'private_key.solana_mainnet',
        title: 'Forbidden Secret',
        content: 'should never persist',
        sourceWorker: 'solnik_queen',
      });
    } catch (err) {
      memBlockCode = err.code;
    }
    tests.push({
      id: 'T5_FORBIDDEN_MEMORY_DOMAIN_BLOCKED',
      passed: memBlockCode === 'FORBIDDEN_MEMORY_DOMAIN',
      observed: { code: memBlockCode },
    });

    // T6: Hash-chained delivery ledger verification
    const chain = this.store.verifyDeliveryLedgerChain();
    tests.push({
      id: 'T6_DELIVERY_LEDGER_CHAIN_VALID',
      passed: chain.valid === true,
      observed: chain,
    });

    return {
      allPassed: tests.every((t) => t.passed),
      passedCount: tests.filter((t) => t.passed).length,
      totalTests: tests.length,
      tests,
    };
  }

  async exportCoordinationReport(outDir = path.join(PKG_ROOT, 'out', 'coordinator')) {
    fs.mkdirSync(outDir, { recursive: true });
    const dashboard = this.store.getProgressDashboard();
    const routerStatus = await this.router.probeStatus();
    const governance = await this.runGovernanceSelfTest();
    const sampleMemoryHits = this.store.recall('PROVADIA coin delivery examination', { limit: 6 });

    const rufloEvaluation = [
      {
        principle: 'Hierarchical Queen-Worker Swarm Topology',
        rufloReference: 'ruvnet/ruflo (MIT) hierarchical coordinator + specialized role agents',
        decision: 'ADOPTED_AND_REBUILT_ORIGINALLY',
        provadiaIntegration: 'Solnik (MCR-0150) acts as Queen/Coordinator issuing NOMOS-style leases to authorized MIOS workers & PROVADIA AI Army roles (WA06/WA09/WA10/WA12/WA20/WA22).',
      },
      {
        principle: 'Persistent Namespaced SQLite Memory (.swarm/memory.db + AgentDB)',
        rufloReference: 'SQLite persistence + logical memory namespaces + rapid semantic recall',
        decision: 'ADOPTED_AND_REBUILT_ORIGINALLY',
        provadiaIntegration: 'Built natively on Node.js v22 built-in `node:sqlite` (WAL + FTS5 BM25) with 7 isolated namespaces and forbidden-domain guards preventing secrets/wallet balances from entering project memory.',
      },
      {
        principle: 'DAG Task Scheduler & Dependency Orchestration (GOAP)',
        rufloReference: 'Task decomposition, capability routing, resilient execution queues',
        decision: 'ADOPTED_AND_REBUILT_ORIGINALLY',
        provadiaIntegration: 'Kahn topological DAG scheduler with pre-execution cycle detection (`DAG_CYCLE_DETECTED`), priority queue, worker lease tracking, bounded retries, and SQLite crash-recovery.',
      },
      {
        principle: 'Pre/Post Execution Governance Hooks',
        rufloReference: 'Automated pre/post tool hooks enforcing policy & memory persistence',
        decision: 'ADOPTED_AND_REBUILT_ORIGINALLY',
        provadiaIntegration: 'Pre-hooks enforce default-deny worker capability allowlist, workspace containment, and $0.00 free-model-only lock; post-hooks persist examination records and seal SHA-256 hash-chained delivery ledger rows.',
      },
      {
        principle: 'External RuFlo npm Meta-Harness / Paid Cloud LLM Routing',
        rufloReference: 'npx ruflo daemon + 300+ Claude Code MCP wrappers + paid frontier APIs',
        decision: 'EXCLUDED_TO_PROTECT_SOVEREIGNTY',
        provadiaIntegration: 'Excluded external meta-harness to avoid shadow state stores, npm bloat, and paid API dependencies; preserved 100% house-controlled zero-spend code.',
      },
    ];

    const report = {
      generatedAtIso: new Date().toISOString(),
      coordinatorVersion: COORDINATOR_VERSION,
      zeroSpendGuarantee: {
        purchasedCredits: 0,
        paidTokens: 0,
        mandatorySubscriptions: 0,
        rentedAiInfrastructure: 0,
        freeOnlyLock: true,
      },
      rufloEvaluation,
      authorizedWorkers: Object.values(AUTHORIZED_WORKERS),
      intelligenceRouter: routerStatus,
      governanceSelfTest: governance,
      dashboard,
      sampleMemoryRecall: sampleMemoryHits,
    };

    const jsonPath = path.join(outDir, 'coordination_report.json');
    fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');

    const mdLines = [
      '# PROVADIA EVOLUTION — Manufacturing Coordination & AI Army Report',
      '',
      `**Generated:** ${report.generatedAtIso}  `,
      `**Coordinator Version:** \`${COORDINATOR_VERSION}\`  `,
      `**Persistent Store:** \`${path.relative(PKG_ROOT, dashboard.dbPath).replace(/\\/g, '/')}\` (SQLite WAL + FTS5)  `,
      `**Active Intelligence Tier:** \`${routerStatus.activeTier}\` (\`freeOnlyLock: true\`, \`maxPaidSpendUsd: $0.00\`)  `,
      `**Governance Self-Test:** \`${governance.passedCount}/${governance.totalTests} PASSED\`  `,
      `**Delivery Ledger Chain:** \`valid=${dashboard.deliveryLedger.valid}\`, entries=\`${dashboard.deliveryLedger.length}\`, tip=\`${dashboard.deliveryLedger.tipHash.slice(0, 16)}...\``,
      '',
      '---',
      '',
      '## 1. RuFlo (`ruvnet/ruflo`, MIT) Architectural Evaluation',
      '',
      '| RuFlo Principle | Decision | PROVADIA Integration |',
      '|---|---|---|',
      ...rufloEvaluation.map((r) => `| **${r.principle}** | \`${r.decision}\` | ${r.provadiaIntegration} |`),
      '',
      '## 2. Authorized PROVADIA AI Army, MIOS Workers & Solnik Roster',
      '',
      '| Worker ID | Role | Group | World Alignment | Authorized Capabilities |',
      '|---|---|---|---|---|',
      ...Object.values(AUTHORIZED_WORKERS).map(
        (w) => `| \`${w.id}\` | ${w.title} | \`${w.group}\` | \`${w.worldAlignment}\` | \`${w.capabilities.join(', ')}\` |`
      ),
      '',
      '## 3. Executed Manufacturing Workflows & Progress Monitoring',
      '',
      ...dashboard.workflows.map(
        (w) => `- **\`${w.workflowId}\`** (${w.name}) — Status: **\`${w.status}\`** | Jobs: \`${w.summary?.succeededJobs ?? 0}/${w.summary?.totalJobs ?? 0}\` | Duration: \`${w.summary?.totalDurationMs ?? 0} ms\``
      ),
      '',
      '## 4. Reproducible Product Examination Records',
      '',
      '| Exam Type | Asset | Passed | Evidence Path | SHA-256 (prefix) |',
      '|---|---|---|---|---|',
      ...dashboard.examinationRecords.map(
        (e) => `| \`${e.exam_type}\` | ${e.asset_label} | **${e.passed ? 'PASS' : 'FAIL'}** | \`${e.evidence_path || 'n/a'}\` | \`${(e.evidence_sha256 || 'n/a').slice(0, 16)}\` |`
      ),
      '',
      '## 5. Governance & Zero-Spend Security Verification',
      '',
      '| Test ID | Result | Observed Code / Status |',
      '|---|---|---|',
      ...governance.tests.map(
        (t) => `| \`${t.id}\` | **${t.passed ? 'PASS' : 'FAIL'}** | \`${t.observed.code || (t.observed.valid ? 'CHAIN_VALID' : 'CHECK')}\` |`
      ),
      '',
      '## 6. Persistent Namespaced Memory Inventory (SQLite FTS5)',
      '',
      ...dashboard.memoryByNamespace.map((m) => `- **\`${m.namespace}\`**: \`${m.count}\` entries`),
      '',
    ];

    const mdPath = path.join(outDir, 'EVOLUTION_COORDINATION_REPORT.md');
    fs.writeFileSync(mdPath, mdLines.join('\n'), 'utf8');

    return { report, jsonPath, mdPath };
  }
}

export async function runCoordinateCli(rawArgs) {
  const sub = rawArgs[0] || 'status';
  const opts = {};
  for (let i = 1; i < rawArgs.length; i++) {
    const a = rawArgs[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const next = rawArgs[i + 1];
      if (next && !next.startsWith('--')) {
        opts[k] = next;
        i++;
      } else {
        opts[k] = true;
      }
    }
  }

  const dbPath = opts.db ? path.resolve(opts.db) : path.join(PKG_ROOT, 'out', 'coordinator', 'evolution_coordination.sqlite');
  const coord = new EvolutionManufacturingCoordinator({
    dbPath,
    allowSovereignLocal4683Free: Boolean(opts['allow-sovereignlocal4683-free']),
  });

  try {
    if (sub === 'run') {
      if (!opts.manifest) throw new Error('--manifest <workflow.json> is required for coordinate run');
      const manifestPath = path.resolve(opts.manifest);
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const subRes = coord.submitWorkflow(manifest, { initiator: opts.initiator || 'solnik_queen (MCR-0150)' });
      const runRes = await coord.executeWorkflow(subRes.workflowId, {
        assetLabel: manifest.assetLabel || manifest.name,
        dryRun: Boolean(opts['dry-run']),
      });
      const rep = await coord.exportCoordinationReport(path.dirname(dbPath));
      return {
        command: 'coordinate run',
        ...runRes,
        deliveryLedger: rep.report.dashboard.deliveryLedger,
        governanceAllPassed: rep.report.governanceSelfTest.allPassed,
        reportJsonPath: rep.jsonPath,
        reportMdPath: rep.mdPath,
      };
    }

    if (sub === 'status') {
      const dashboard = coord.store.getProgressDashboard();
      const routerStatus = await coord.router.probeStatus();
      return { command: 'coordinate status', routerStatus, dashboard };
    }

    if (sub === 'memory-put') {
      const res = coord.store.remember({
        namespace: opts.namespace || 'decisions',
        key: opts.key || `note_${Date.now()}`,
        title: opts.title || opts.key || 'Project Note',
        content: opts.content || '',
        tags: opts.tags ? String(opts.tags).split(',').map((s) => s.trim()) : [],
        sourceWorker: opts.worker || 'solnik_queen',
      });
      return { command: 'coordinate memory-put', ...res };
    }

    if (sub === 'memory-search') {
      const hits = coord.store.recall(opts.q || '', {
        namespace: opts.namespace || null,
        limit: Number(opts.limit || 8),
      });
      return { command: 'coordinate memory-search', query: opts.q || '', namespace: opts.namespace || 'ALL', hits };
    }

    if (sub === 'ledger-verify') {
      return { command: 'coordinate ledger-verify', ...coord.store.verifyDeliveryLedgerChain() };
    }

    if (sub === 'security-selftest') {
      return { command: 'coordinate security-selftest', ...(await coord.runGovernanceSelfTest()) };
    }

    if (sub === 'report') {
      const rep = await coord.exportCoordinationReport(opts.out ? path.resolve(opts.out) : path.dirname(dbPath));
      return {
        command: 'coordinate report',
        jsonPath: rep.jsonPath,
        mdPath: rep.mdPath,
        governanceAllPassed: rep.report.governanceSelfTest.allPassed,
        deliveryLedger: rep.report.dashboard.deliveryLedger,
      };
    }

    throw new Error(`Unknown coordinate subcommand "${sub}". Use: run | status | memory-put | memory-search | ledger-verify | security-selftest | report`);
  } finally {
    coord.close();
  }
}
