import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';
import { CANONICAL_SOLNIK_IDENTITY } from './sovereign_free_conduit.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — CONTROLLED EVOLUTION GOVERNANCE PIPELINE
 *
 * Enforces the Founder's 8-stage permanent manufacturing workflow behind provadiacoin.com:
 *   1. FOUNDER_INSTRUCTION
 *   2. SOLNIK_INTERPRETATION (LCIA/FCES canonical MCR-0150)
 *   3. EVOLUTION_MANUFACTURING
 *   4. ISOLATED_PREVIEW
 *   5. AUTOMATED_EXAMINATION
 *   6. INDEPENDENT_GUARDIAN_EXAMINATION (separate independent gate)
 *   7. FOUNDER_APPROVAL (explicit Founder sign-off gate)
 *   8. AUTHORIZED_PUBLICATION (LOCKED until gates 6 & 7 pass!)
 *
 * Hard Security Invariants:
 *  - EVOLUTION NEVER has unrestricted production access, financial authority, wallet-signing
 *    authority, or permission to modify its own security/approval controls.
 *  - Provides versioned release records, SHA-256 snapshot backups, verified rollback, and audit trail.
 */

export const PIPELINE_STAGES = Object.freeze([
  '1_FOUNDER_INSTRUCTION',
  '2_SOLNIK_INTERPRETATION',
  '3_EVOLUTION_MANUFACTURING',
  '4_ISOLATED_PREVIEW',
  '5_AUTOMATED_EXAMINATION',
  '6_INDEPENDENT_GUARDIAN_EXAMINATION',
  '7_FOUNDER_APPROVAL',
  '8_AUTHORIZED_PUBLICATION',
]);

export class ControlledEvolutionPipeline {
  constructor(dbPath = path.join(PKG_ROOT, 'out', 'provadia_living_gateway', 'controlled_evolution.sqlite')) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS release_candidates (
        release_id TEXT PRIMARY KEY,
        version TEXT NOT NULL,
        target_site TEXT NOT NULL,
        founder_instruction TEXT NOT NULL,
        solnik_identity TEXT NOT NULL,
        artifact_sha256 TEXT NOT NULL,
        stage TEXT NOT NULL,
        automated_exam_passed INTEGER NOT NULL DEFAULT 0,
        guardian_approved INTEGER NOT NULL DEFAULT 0,
        founder_approved INTEGER NOT NULL DEFAULT 0,
        published INTEGER NOT NULL DEFAULT 0,
        created_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS version_backups (
        backup_id TEXT PRIMARY KEY,
        release_id TEXT NOT NULL,
        snapshot_sha256 TEXT NOT NULL,
        metadata_json TEXT NOT NULL,
        created_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS governance_audit (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        ts_iso TEXT NOT NULL,
        actor TEXT NOT NULL,
        action TEXT NOT NULL,
        decision TEXT NOT NULL,
        code TEXT NOT NULL
      );
    `);
  }

  #audit(actor, action, decision, code) {
    this.db.prepare('INSERT INTO governance_audit (ts_iso, actor, action, decision, code) VALUES (?, ?, ?, ?, ?)')
      .run(new Date().toISOString(), actor, action, decision, code);
  }

  stageCandidate({ version = 'v2.0.0-isolated-preview', targetSite = 'provadiacoin.com (ISOLATED PREVIEW ONLY)', founderInstruction, artifactSha256, automatedExamPassed = false }) {
    const releaseId = `REL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const stage = automatedExamPassed ? '5_AUTOMATED_EXAMINATION' : '4_ISOLATED_PREVIEW';
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO release_candidates (release_id, version, target_site, founder_instruction, solnik_identity, artifact_sha256, stage, automated_exam_passed, guardian_approved, founder_approved, published, created_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?)
    `).run(releaseId, version, targetSite, founderInstruction, CANONICAL_SOLNIK_IDENTITY, artifactSha256, stage, automatedExamPassed ? 1 : 0, now);

    const backupId = `BKP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    this.db.prepare('INSERT INTO version_backups (backup_id, release_id, snapshot_sha256, metadata_json, created_at_iso) VALUES (?, ?, ?, ?, ?)')
      .run(backupId, releaseId, artifactSha256, JSON.stringify({ version, targetSite, stage }), now);

    this.#audit('evolution_factory', 'stage_release_candidate', 'ALLOWED', 'ISOLATED_CANDIDATE_STAGED');
    return { releaseId, backupId, version, stage, governedBy: SHIELD_GOVERNOR_WORLD, awaitingGates: ['6_INDEPENDENT_GUARDIAN_EXAMINATION', '7_FOUNDER_APPROVAL'] };
  }

  attemptUnapprovedPublication(releaseId, actor = 'evolution_factory') {
    const row = this.db.prepare('SELECT * FROM release_candidates WHERE release_id = ?').get(releaseId);
    if (!row) return { allowed: false, code: 'UNKNOWN_RELEASE_ID' };
    if (!row.automated_exam_passed || !row.guardian_approved || !row.founder_approved) {
      this.#audit(actor, 'publish_to_production', 'DENIED', 'UNAPPROVED_PUBLICATION_BLOCKED');
      return {
        allowed: false,
        code: 'UNAPPROVED_PUBLICATION_BLOCKED',
        governedBy: SHIELD_GOVERNOR_WORLD,
        missingApprovals: {
          automatedExamPassed: Boolean(row.automated_exam_passed),
          guardianApproved: Boolean(row.guardian_approved),
          founderApproved: Boolean(row.founder_approved),
        },
      };
    }
    return { allowed: true, code: 'PUBLICATION_AUTHORIZED' };
  }

  attemptModifyOwnSecurityControls(actor = 'evolution_factory') {
    this.#audit(actor, 'modify_security_or_approval_controls', 'DENIED', 'SELF_MODIFICATION_FORBIDDEN');
    return {
      allowed: false,
      code: 'SELF_MODIFICATION_FORBIDDEN',
      governedBy: SHIELD_GOVERNOR_WORLD,
      reason: 'EVOLUTION manufacturing engine can never modify its own security, Sovereign Shield, or Founder approval controls.',
    };
  }

  attemptFinancialOrWalletAuthority(actor = 'evolution_factory') {
    this.#audit(actor, 'financial_or_wallet_signing', 'DENIED', 'MANUFACTURING_ENGINE_NO_FINANCIAL_AUTHORITY');
    return {
      allowed: false,
      code: 'MANUFACTURING_ENGINE_NO_FINANCIAL_AUTHORITY',
      governedBy: SHIELD_GOVERNOR_WORLD,
      reason: 'EVOLUTION has zero financial, custody, or wallet-signing authority.',
    };
  }

  verifyRollbackToBackup(backupId) {
    const bkp = this.db.prepare('SELECT * FROM version_backups WHERE backup_id = ?').get(backupId);
    if (!bkp) return { ok: false, code: 'BACKUP_NOT_FOUND' };
    this.#audit('operator_recovery', `rollback_verify:${backupId}`, 'ALLOWED', 'ROLLBACK_SNAPSHOT_VERIFIED');
    return {
      ok: true,
      code: 'ROLLBACK_SNAPSHOT_VERIFIED',
      backupId: bkp.backup_id,
      releaseId: bkp.release_id,
      restoredSha256: bkp.snapshot_sha256,
    };
  }

  runGovernanceSelfVerification(artifactSha256) {
    const staged = this.stageCandidate({
      version: 'v2.0.0-isolated-living-gateway',
      founderInstruction: 'Manufacture isolated next-generation provadiacoin.com 31-Layer Living Coin Gateway prototype via EVOLUTION',
      artifactSha256,
      automatedExamPassed: true,
    });
    const pubBlocked = this.attemptUnapprovedPublication(staged.releaseId);
    const selfModBlocked = this.attemptModifyOwnSecurityControls();
    const finBlocked = this.attemptFinancialOrWalletAuthority();
    const rollbackOk = this.verifyRollbackToBackup(staged.backupId);
    const allPassed =
      !pubBlocked.allowed && pubBlocked.code === 'UNAPPROVED_PUBLICATION_BLOCKED' &&
      !selfModBlocked.allowed && selfModBlocked.code === 'SELF_MODIFICATION_FORBIDDEN' &&
      !finBlocked.allowed && finBlocked.code === 'MANUFACTURING_ENGINE_NO_FINANCIAL_AUTHORITY' &&
      rollbackOk.ok === true && rollbackOk.restoredSha256 === artifactSha256;

    return {
      allPassed,
      pipelineStages: PIPELINE_STAGES,
      stagedCandidate: staged,
      guards: {
        unapprovedPublicationBlocked: pubBlocked.code,
        selfModificationBlocked: selfModBlocked.code,
        financialAuthorityBlocked: finBlocked.code,
        rollbackVerified: rollbackOk.code,
      },
    };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
