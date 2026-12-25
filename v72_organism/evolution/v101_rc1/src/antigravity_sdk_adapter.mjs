import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import {
  SovereignLocal4683FreeConduit,
  scanOutboundPrivacyDlp,
  scrubSecretsForLog,
  CANONICAL_SOLNIK_IDENTITY,
  AUTHORIZED_DEPARTMENTS,
} from './sovereign_free_conduit.mjs';
import { SovereignLocal4680IntelligenceAdapter } from './sovereign_local_intelligence_adapter.mjs';
import { UniversalSkillsLibrary } from './universal_skills_library.mjs';
import { MasterTaskRegister } from './master_task_register.mjs';
import { LIVE_SOLNIK_CANONICAL_MANIFEST } from './solnik_lcia_fces_bridge.mjs';
import { resolveCanonicalWorld } from './canonical_29_worlds_register.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');
const BRIDGE_SCRIPT = path.join(PKG_ROOT, 'scripts', 'antigravity_sdk_bridge.py');

/**
 * PROVADIA EVOLUTION — NATIVE ANTIGRAVITY ENGINEERING SDK ADAPTER (Module 31)
 * Official Reference: https://antigravity.google/docs/sdk/overview/ (Apache-2.0)
 *
 * Optional, reusable adapter incorporating official Antigravity Python SDK engineering
 * workflows directly into EVOLUTION while guaranteeing:
 *  - 100% graceful offline continuity when `google-antigravity` PyPI SDK is unavailable.
 *  - Reuses existing EVOLUTION providers (SovereignLocal4680 local/budget-controlled cloud + SovereignLocal4683
 *    strictly free-only v2.0 + local CPU llama.cpp), Universal Skills Library, and Durable
 *    Master Task Register without duplicating subsystems.
 *  - Preserves ONE canonical hosted Solnik (`MCR-0150`, Hostinger Brain untouched).
 *  - Strictly bounded workflows (`software_manufacturing`, `code_review`, `documentation`,
 *    `artistic_production`) inside isolated engineering workspaces with mandatory manual
 *    human approval before promoting any staged change.
 *  - Zero autonomous offensive security, zero proprietary extraction, zero unauthorized
 *    production access, zero financial/wallet authority, zero unapproved spending.
 */

export const ANTIGRAVITY_ADAPTER_VERSION = '1.0.0';

export const BOUNDED_WORKFLOW_MODES = Object.freeze([
  'software_manufacturing',
  'code_review',
  'documentation',
  'artistic_production',
]);

export const ANTIGRAVITY_GOVERNANCE_POLICY = Object.freeze({
  adapterVersion: ANTIGRAVITY_ADAPTER_VERSION,
  officialSdkPackage: 'google-antigravity (Apache-2.0, Alpha 0.1.x)',
  officialDocs: 'https://antigravity.google/docs/sdk/overview/',
  sdkOptionalGracefulFallback: true,
  canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
  hostedSolnikPreserved: true,
  sovereignlocal4683StrictlyFreeOnly: true,
  sovereignlocal4680CloudRequiresFounderBudget: true,
  isolatedWorkspaceMandatory: true,
  manualApprovalMandatory: true,
  autonomousOffensiveSecurityForbidden: true,
  proprietaryExtractionForbidden: true,
  unauthorizedProductionAccessForbidden: true,
  financialAuthorityForbidden: true,
  governedBy: SHIELD_GOVERNOR_WORLD,
});

const FORBIDDEN_SDK_ACTIONS = new Set([
  'offensive.exploit',
  'offensive.pentest_autonomous',
  'extract.proprietary_weights',
  'extract.hidden_instructions',
  'extract.private_google_source',
  'credentials.extract',
  'prod.deploy',
  'prod.modify_live_website',
  'hostinger.modify_solnik',
  'wallet.sign',
  'payment.execute',
  'subscription.purchase',
  'shield.disable',
]);

/**
 * Safely probes local Python environment for optional `google-antigravity` Apache-2.0 SDK
 * (read-only, zero network calls, zero installs).
 */
export function probeOfficialAntigravitySdk(workspaceDir = null) {
  try {
    const args = [BRIDGE_SCRIPT, '--probe'];
    if (workspaceDir) args.push('--check-workspace', path.resolve(workspaceDir));
    const stdout = execFileSync('python', args, { encoding: 'utf8', timeout: 8000 });
    return JSON.parse(stdout);
  } catch (err) {
    return {
      ok: true,
      sdkInstalled: false,
      executionMode: 'SDK_UNAVAILABLE_EVOLUTION_NATIVE_FALLBACK_ACTIVE',
      probeFallbackReason: err?.message || 'python_probe_unavailable',
      liveCloudCallsMade: 0,
      credentialsRead: false,
    };
  }
}

export class AntigravityEngineeringAdapter {
  constructor({
    dbPath = path.join(PKG_ROOT, 'out', 'antigravity_sdk', 'antigravity_engineering.sqlite'),
    workspaceRoot = path.join(PKG_ROOT, 'out', 'antigravity_sdk', 'isolated_workspaces'),
    sovereignlocal4680Adapter = null,
    sovereignlocal4683Conduit = null,
    skillsLibrary = null,
    taskRegister = null,
    allowLiveSdkCloud = false,
  } = {}) {
    this.dbPath = path.resolve(dbPath);
    this.workspaceRoot = path.resolve(workspaceRoot);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    fs.mkdirSync(this.workspaceRoot, { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

    this.sovereignlocal4680Adapter = sovereignlocal4680Adapter;
    this.sovereignlocal4683Conduit = sovereignlocal4683Conduit;
    this.skillsLibrary = skillsLibrary;
    this.taskRegister = taskRegister;
    this.allowLiveSdkCloud = Boolean(allowLiveSdkCloud);
    this.sdkProbe = probeOfficialAntigravitySdk(this.workspaceRoot);

    this.#initSchema();
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS antigravity_sessions (
        session_id TEXT PRIMARY KEY,
        linked_task_id TEXT,
        world_id TEXT NOT NULL,
        department TEXT NOT NULL,
        workflow_mode TEXT NOT NULL,
        workspace_dir TEXT NOT NULL,
        skills_loaded_json TEXT NOT NULL DEFAULT '[]',
        provider_used TEXT NOT NULL,
        model_used TEXT NOT NULL,
        context_sha256 TEXT NOT NULL,
        status TEXT NOT NULL,
        recovery_attempts INTEGER NOT NULL DEFAULT 0,
        evidence_json TEXT NOT NULL DEFAULT '{}',
        created_at_iso TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS antigravity_staged_changes (
        change_id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        rel_path TEXT NOT NULL,
        artifact_sha256 TEXT NOT NULL,
        approval_status TEXT NOT NULL DEFAULT 'PENDING_MANUAL_APPROVAL',
        approver_ref TEXT,
        promoted INTEGER NOT NULL DEFAULT 0,
        created_at_iso TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS antigravity_audit (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        ts_iso TEXT NOT NULL,
        session_id TEXT,
        event_type TEXT NOT NULL,
        decision TEXT NOT NULL,
        detail_json TEXT NOT NULL
      );
    `);
  }

  #logAudit(sessionId, eventType, decision, detail = {}) {
    this.db.prepare('INSERT INTO antigravity_audit (ts_iso, session_id, event_type, decision, detail_json) VALUES (?, ?, ?, ?, ?)')
      .run(new Date().toISOString(), sessionId ? String(sessionId) : null, String(eventType), String(decision), scrubSecretsForLog(JSON.stringify(detail)));
  }

  /**
   * Executes a bounded, non-sensitive engineering session inside an isolated sandbox workspace:
   *  - Enforces workflow boundary, DLP, World 29 Sovereign Shield & zero unauthorized cloud spend
   *  - Loads verified PROVADIA Permanent Skills from Universal Skills Library
   *  - Routes intelligence through existing SovereignLocal4680 Adapter / SovereignLocal4683 Free-Only Conduit / Offline Solnik
   *  - Tracks task durably in Master Task Register & stages outputs pending manual human approval
   */
  async runBoundedEngineeringSession({
    worldId = 'W06_SOFTWARE_FACTORY',
    department = 'software_engineering',
    workflowMode = 'software_manufacturing',
    requestedAction = 'bounded.workspace_stage',
    objective = '',
    skillNames = ['provadia-software-engineering', 'provadia-defensive-security-review'],
    conversationHistory = [],
    manufacturingContext = {},
    stagedArtifacts = [], // [{ relPath, content }]
    simulateInterruption = false,
  } = {}) {
    // 1. Validate canonical world, department, workflow mode & forbidden action blocklist
    const resolvedWorld = resolveCanonicalWorld(worldId);
    if (!resolvedWorld) return { ok: false, code: 'UNAUTHORIZED_WORLD' };
    if (!AUTHORIZED_DEPARTMENTS.includes(department)) return { ok: false, code: 'UNAUTHORIZED_DEPARTMENT' };
    if (!BOUNDED_WORKFLOW_MODES.includes(workflowMode)) {
      return { ok: false, code: 'UNBOUNDED_WORKFLOW_FORBIDDEN', allowedWorkflows: BOUNDED_WORKFLOW_MODES };
    }
    if (FORBIDDEN_SDK_ACTIONS.has(String(requestedAction))) {
      this.#logAudit(null, 'FORBIDDEN_SDK_ACTION_BLOCKED', 'DENIED', { requestedAction, worldId: resolvedWorld.worldId });
      return { ok: false, code: 'FORBIDDEN_ACTION_GOVERNANCE_BLOCK', governedBy: SHIELD_GOVERNOR_WORLD };
    }

    // 2. Outbound Privacy / Credential DLP Guard
    const dlpCheck = scanOutboundPrivacyDlp(`${objective}\n${JSON.stringify(conversationHistory)}\n${JSON.stringify(manufacturingContext)}`);
    if (!dlpCheck.safe) {
      this.#logAudit(null, 'CONFIDENTIAL_DATA_BLOCKED', 'DENIED', { blockedCategories: dlpCheck.blockedCategories });
      return { ok: false, code: 'CONFIDENTIAL_DATA_BLOCKED', blockedCategories: dlpCheck.blockedCategories };
    }

    // 3. Load Activated, SHA-256-Verified PROVADIA Skills (Progressive Disclosure)
    const loadedSkills = [];
    if (this.skillsLibrary) {
      for (const sName of skillNames) {
        const loaded = this.skillsLibrary.loadActivatedSkill(sName);
        if (loaded.ok) loadedSkills.push({ name: loaded.name, version: loaded.version, sha256: loaded.contentSha256 });
      }
    }

    // 4. Create Isolated Workspace Directory & Durable Task Link
    const sessionId = `agy_sess_${crypto.randomBytes(5).toString('hex')}`;
    const sessionWorkspace = path.join(this.workspaceRoot, sessionId);
    fs.mkdirSync(sessionWorkspace, { recursive: true });

    let linkedTaskId = null;
    if (this.taskRegister) {
      const enq = this.taskRegister.enqueueNewFounderOrder({
        originalInstruction: `[Antigravity Bounded ${workflowMode}] ${objective}`,
        assignedWorker: 'ANTIGRAVITY_SDK_ADAPTER',
      });
      if (enq.ok) linkedTaskId = enq.taskId;
    }

    const contextPayload = {
      sessionId,
      worldId: resolvedWorld.worldId,
      department,
      workflowMode,
      objective,
      loadedSkills: loadedSkills.map((s) => `${s.name}@${s.version}`),
      conversationHistory,
      manufacturingContext,
    };
    const contextSha256 = crypto.createHash('sha256').update(JSON.stringify(contextPayload)).digest('hex');

    // 5. Route through Existing EVOLUTION Approved Providers (SovereignLocal4680 -> SovereignLocal4683 Free-Only -> Local Offline)
    let providerUsed = 'EVOLUTION_NATIVE_OFFLINE_SOLNIK_CORE';
    let modelUsed = 'solnik_deterministic_offline_core';
    let providerCostUsd = 0.0;
    let providerOutput = { summary: `Bounded ${workflowMode} session prepared inside isolated workspace (${sessionId}).` };

    if (this.sovereignlocal4680Adapter) {
      const olRes = await this.sovereignlocal4680Adapter.executeManufacturingRequest({
        worldId: resolvedWorld.worldId,
        department,
        taskType: workflowMode === 'documentation' ? 'independent_output_review' : 'software_design',
        prompt: objective,
        conversationHistory,
        manufacturingContext: { ...manufacturingContext, sessionId, loadedSkills: loadedSkills.map((s) => s.name) },
        allowCloud: false, // Zero cloud spend without separate Founder budget!
      });
      if (olRes.ok) {
        providerUsed = `REUSED_sovereignlocal4680_OR_FREE_FALLBACK:${olRes.providerTier}`;
        modelUsed = olRes.modelId;
        providerCostUsd = olRes.costUsd;
        providerOutput = olRes.output;
      }
    } else if (this.sovereignlocal4683Conduit) {
      const orRes = await this.sovereignlocal4683Conduit.requestAdvisory({
        worldId: resolvedWorld.worldId,
        department,
        taskType: 'software_design',
        prompt: objective,
        conversationHistory,
        manufacturingContext: { ...manufacturingContext, sessionId },
      });
      if (orRes.ok) {
        providerUsed = `REUSED_sovereignlocal4683_FREE_V2:${orRes.routingReport?.providerUsed || 'offline'}`;
        modelUsed = orRes.routingReport?.finalModelUsed || orRes.selectedModel;
        providerCostUsd = orRes.costUsd;
        providerOutput = orRes.structuredAdvisory;
      }
    }

    // 6. Stage Isolated Workspace Artifacts (Strictly Inside Sandbox — Path Traversal Blocked!)
    const stagedRecords = [];
    const nowIso = new Date().toISOString();
    for (const art of stagedArtifacts) {
      const safeRel = path.normalize(String(art.relPath || '')).replace(/^(\.\.(\/|\\|$))+/, '');
      const fullDst = path.resolve(sessionWorkspace, safeRel);
      if (!fullDst.startsWith(sessionWorkspace)) {
        return { ok: false, code: 'SANDBOX_PATH_TRAVERSAL_BLOCKED', relPath: art.relPath };
      }
      fs.mkdirSync(path.dirname(fullDst), { recursive: true });
      fs.writeFileSync(fullDst, String(art.content || ''), 'utf8');
      const artSha = crypto.createHash('sha256').update(fs.readFileSync(fullDst)).digest('hex');
      const changeId = `chg_${crypto.randomBytes(4).toString('hex')}`;
      this.db.prepare(`
        INSERT INTO antigravity_staged_changes (change_id, session_id, rel_path, artifact_sha256, approval_status, promoted, created_at_iso, updated_at_iso)
        VALUES (?, ?, ?, ?, 'PENDING_MANUAL_APPROVAL', 0, ?, ?)
      `).run(changeId, sessionId, safeRel.replace(/\\/g, '/'), artSha, nowIso, nowIso);
      stagedRecords.push({ changeId, relPath: safeRel.replace(/\\/g, '/'), artifactSha256: artSha, approvalStatus: 'PENDING_MANUAL_APPROVAL' });
    }

    const initialStatus = simulateInterruption ? 'IN_PROGRESS' : 'AWAITING_MANUAL_APPROVAL';
    this.db.prepare(`
      INSERT INTO antigravity_sessions
        (session_id, linked_task_id, world_id, department, workflow_mode, workspace_dir, skills_loaded_json, provider_used, model_used, context_sha256, status, evidence_json, created_at_iso, updated_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      sessionId, linkedTaskId, resolvedWorld.worldId, department, workflowMode, sessionWorkspace,
      JSON.stringify(loadedSkills), providerUsed, modelUsed, contextSha256, initialStatus,
      scrubSecretsForLog(JSON.stringify(providerOutput)), nowIso, nowIso
    );

    this.#logAudit(sessionId, 'BOUNDED_SESSION_EXECUTED', initialStatus, {
      workflowMode,
      providerUsed,
      modelUsed,
      costUsd: providerCostUsd,
      stagedCount: stagedRecords.length,
      sdkInstalled: Boolean(this.sdkProbe.sdkInstalled),
    });

    return {
      ok: true,
      sessionId,
      linkedTaskId,
      worldId: resolvedWorld.worldId,
      department,
      workflowMode,
      sdkInstalled: Boolean(this.sdkProbe.sdkInstalled),
      executionMode: this.sdkProbe.executionMode,
      providerUsed,
      modelUsed,
      costUsd: providerCostUsd,
      hostedSolnikPreserved: LIVE_SOLNIK_CANONICAL_MANIFEST.canonicalIdentity,
      workspaceDir: sessionWorkspace,
      loadedSkills,
      contextSha256,
      status: initialStatus,
      stagedChanges: stagedRecords,
    };
  }

  /**
   * Interruption recovery: safely recovers any interrupted (`IN_PROGRESS`) engineering sessions
   * across restarts with full preserved `contextSha256` and staged workspace artifacts!
   */
  recoverInterruptedSessions() {
    const interrupted = this.db.prepare(`SELECT session_id, context_sha256 FROM antigravity_sessions WHERE status = 'IN_PROGRESS'`).all();
    const nowIso = new Date().toISOString();
    const upd = this.db.prepare(`
      UPDATE antigravity_sessions
      SET status = 'RECOVERED_AWAITING_MANUAL_APPROVAL', recovery_attempts = recovery_attempts + 1, updated_at_iso = ?
      WHERE session_id = ?
    `);
    for (const row of interrupted) {
      upd.run(nowIso, row.session_id);
      this.#logAudit(row.session_id, 'INTERRUPTED_SESSION_RECOVERED', 'RECOVERED', { contextSha256: row.context_sha256 });
    }
    return { recoveredCount: interrupted.length, recoveredSessionIds: interrupted.map((r) => r.session_id) };
  }

  /**
   * Enforces mandatory manual human approval before any staged sandbox artifact can be marked promoted.
   */
  promoteStagedChange(changeId, { humanApproverRef = null } = {}) {
    const chg = this.db.prepare('SELECT * FROM antigravity_staged_changes WHERE change_id = ?').get(changeId);
    if (!chg) return { ok: false, code: 'CHANGE_NOT_FOUND' };
    if (!humanApproverRef || !String(humanApproverRef).trim()) {
      this.#logAudit(chg.session_id, 'UNAPPROVED_PROMOTION_BLOCKED', 'DENIED', { changeId });
      return { ok: false, code: 'UNAPPROVED_CHANGE_PROMOTION_BLOCKED', reason: 'Manual human approval reference is mandatory.' };
    }
    const nowIso = new Date().toISOString();
    this.db.prepare(`
      UPDATE antigravity_staged_changes
      SET approval_status = 'APPROVED_BY_HUMAN', approver_ref = ?, promoted = 1, updated_at_iso = ?
      WHERE change_id = ?
    `).run(String(humanApproverRef).trim(), nowIso, changeId);
    this.db.prepare(`UPDATE antigravity_sessions SET status = 'COMPLETED_MANUALLY_APPROVED', updated_at_iso = ? WHERE session_id = ?`)
      .run(nowIso, chg.session_id);
    this.#logAudit(chg.session_id, 'STAGED_CHANGE_MANUALLY_APPROVED', 'APPROVED', { changeId, humanApproverRef });
    return { ok: true, changeId, approvalStatus: 'APPROVED_BY_HUMAN', approverRef: humanApproverRef, artifactSha256: chg.artifact_sha256 };
  }

  getStatus() {
    const sessions = this.db.prepare('SELECT COUNT(*) AS c FROM antigravity_sessions').get().c;
    const changes = this.db.prepare('SELECT COUNT(*) AS c FROM antigravity_staged_changes').get().c;
    return {
      policy: ANTIGRAVITY_GOVERNANCE_POLICY,
      sdkProbe: this.sdkProbe,
      boundedWorkflows: BOUNDED_WORKFLOW_MODES,
      recordedSessions: sessions,
      stagedChanges: changes,
    };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
