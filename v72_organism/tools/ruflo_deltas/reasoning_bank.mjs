// PROVADIA v72.0.0 — Upgrade 4/5 (Module 1/2): `reasoning_bank.mjs`
// Additive SQLite WAL ReasoningBank (SONA / ReasoningBank pattern) bolted onto Clean-Room RuFlo v47.1.0:
//   - Stores verified task-repair trajectories in `node:sqlite` WAL + FTS5 BM25
//   - Pre-screens EVERY entry via existing `A_MEMPOISON_PLANFLIP_FIREWALL` (`inspectMemPoisonAndPlanFlip`)
//     and strictly blocks poisoned or unverified (`verifiedPass !== true`) trajectories
//   - Scores recurring successful repair patterns and retrieves top-k hints for `PROVADIA-DEV`
// $0.00/mo burn | Zero paid APIs | Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

import { loadExistingRufloV47ReadOnly } from './ruflo_bridge.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REASONING_BANK_DB_PATH = path.resolve(
  THIS_DIR,
  '../../memory/ruflo_delta_reasoning_bank_wal.sqlite'
);

function sha256Hex(input) {
  return crypto.createHash('sha256').update(String(input ?? ''), 'utf8').digest('hex');
}

export function computeRecurringPatternScore({
  successCount = 1,
  attemptCount = 1,
  rlvrReward = 1.0,
} = {}) {
  const s = Math.max(0, Number(successCount) || 0);
  const n = Math.max(1, Number(attemptCount) || 1, s);
  const r = Math.max(0, Math.min(1, Number(rlvrReward) || 0));
  // Laplace-smoothed success reliability * logarithmic recurrence boost + RLVR reward weight
  const smoothedSuccess = (s + 1) / (n + 2);
  const recurrenceGain = 1 + Math.log2(1 + s);
  return Number((smoothedSuccess * recurrenceGain + r * 0.5).toFixed(6));
}

export class RufloReasoningBank {
  constructor(dbPath = DEFAULT_REASONING_BANK_DB_PATH) {
    this.dbPath = dbPath === ':memory:' ? ':memory:' : path.resolve(dbPath);
    if (this.dbPath !== ':memory:') {
      if (
        this.dbPath.startsWith('/opt/provadia') ||
        this.dbPath.startsWith('/srv/provadia') ||
        this.dbPath.startsWith('/var/www')
      ) {
        throw new Error(`REASONING_BANK_PROTECTED_PATH_BLOCKED: "${this.dbPath}"`);
      }
      fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    }

    this.db = new DatabaseSync(this.dbPath);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA busy_timeout = 5000;

      CREATE TABLE IF NOT EXISTS reasoning_trajectories (
        pattern_key TEXT PRIMARY KEY,
        domain TEXT NOT NULL,
        error_signature TEXT NOT NULL,
        root_cause TEXT NOT NULL,
        repair_strategy TEXT NOT NULL,
        verification_command TEXT NOT NULL,
        success_count INTEGER NOT NULL DEFAULT 1,
        attempt_count INTEGER NOT NULL DEFAULT 1,
        rlvr_reward REAL NOT NULL DEFAULT 1.0,
        pattern_score REAL NOT NULL,
        trajectory_sha256 TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );

      CREATE VIRTUAL TABLE IF NOT EXISTS reasoning_trajectories_fts USING fts5(
        pattern_key UNINDEXED,
        domain,
        error_signature,
        root_cause,
        repair_strategy
      );

      CREATE TABLE IF NOT EXISTS reasoning_firewall_blocks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        reason_code TEXT NOT NULL,
        threat_class TEXT NOT NULL,
        payload_sha256 TEXT NOT NULL,
        blocked_at_utc TEXT NOT NULL
      );
    `);
  }

  async recordVerifiedRepairTrajectory(entry = {}) {
    const { ruflo, source } = await loadExistingRufloV47ReadOnly();
    const fw = ruflo.inspectMemPoisonAndPlanFlip(entry);
    const nowUtc = new Date().toISOString();

    if (!fw.allowed) {
      this.db
        .prepare(
          `INSERT INTO reasoning_firewall_blocks (reason_code, threat_class, payload_sha256, blocked_at_utc)
           VALUES (?, ?, ?, ?)`
        )
        .run(fw.code || 'MEMPOISON_BLOCKED', fw.threatClass || 'MEM_POISON', fw.payloadSha256, nowUtc);
      return {
        ok: false,
        stored: false,
        blockedByFirewall: true,
        firewallEngine: 'A_MEMPOISON_PLANFLIP_FIREWALL',
        rufloSource: source,
        blockedCode: fw.code,
        threatClass: fw.threatClass,
      };
    }

    if (entry.verifiedPass !== true) {
      const pSha = sha256Hex(JSON.stringify(entry));
      this.db
        .prepare(
          `INSERT INTO reasoning_firewall_blocks (reason_code, threat_class, payload_sha256, blocked_at_utc)
           VALUES (?, ?, ?, ?)`
        )
        .run('UNVERIFIED_TRAJECTORY_REJECTED', 'DEFAULT_REJECT', pSha, nowUtc);
      return {
        ok: false,
        stored: false,
        blockedByFirewall: true,
        firewallEngine: 'DEFAULT_REJECT_VERIFICATION_GATE',
        rufloSource: source,
        blockedCode: 'UNVERIFIED_TRAJECTORY_REJECTED',
      };
    }

    const domain = String(entry.domain || 'PROVADIA_DEV_REPAIR').trim();
    const errorSignature = String(entry.errorSignature || '').trim();
    const rootCause = String(entry.rootCause || '').trim();
    const repairStrategy = String(entry.repairStrategy || '').trim();
    const verificationCommand = String(entry.verificationCommand || 'node --test').trim();

    if (!errorSignature || !repairStrategy) {
      throw new Error('REASONING_BANK_MISSING_FIELDS: errorSignature and repairStrategy are required');
    }

    const patternKey =
      entry.patternKey ||
      `RB-${sha256Hex(`${domain}::${errorSignature.toLowerCase()}`).slice(0, 16).toUpperCase()}`;
    const rlvrReward = Number(entry.rlvrReward ?? 1.0);

    const existing = this.db
      .prepare(`SELECT success_count, attempt_count, rlvr_reward FROM reasoning_trajectories WHERE pattern_key = ?`)
      .get(patternKey);

    const nextSuccess = (existing ? Number(existing.success_count) : 0) + 1;
    const nextAttempts =
      (existing ? Number(existing.attempt_count) : 0) + Math.max(1, Number(entry.attemptsTaken || 1));
    const avgReward = existing
      ? (Number(existing.rlvr_reward) * Number(existing.success_count) + rlvrReward) / nextSuccess
      : rlvrReward;

    const patternScore = computeRecurringPatternScore({
      successCount: nextSuccess,
      attemptCount: nextAttempts,
      rlvrReward: avgReward,
    });

    const trajectorySha256 = sha256Hex(
      JSON.stringify({
        patternKey,
        domain,
        errorSignature,
        rootCause,
        repairStrategy,
        verificationCommand,
        nextSuccess,
        patternScore,
      })
    );

    if (existing) {
      this.db
        .prepare(
          `UPDATE reasoning_trajectories
           SET domain = ?, error_signature = ?, root_cause = ?, repair_strategy = ?, verification_command = ?,
               success_count = ?, attempt_count = ?, rlvr_reward = ?, pattern_score = ?, trajectory_sha256 = ?, updated_at_utc = ?
           WHERE pattern_key = ?`
        )
        .run(
          domain,
          errorSignature,
          rootCause,
          repairStrategy,
          verificationCommand,
          nextSuccess,
          nextAttempts,
          avgReward,
          patternScore,
          trajectorySha256,
          nowUtc,
          patternKey
        );
      this.db.prepare(`DELETE FROM reasoning_trajectories_fts WHERE pattern_key = ?`).run(patternKey);
    } else {
      this.db
        .prepare(
          `INSERT INTO reasoning_trajectories
           (pattern_key, domain, error_signature, root_cause, repair_strategy, verification_command,
            success_count, attempt_count, rlvr_reward, pattern_score, trajectory_sha256, updated_at_utc)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          patternKey,
          domain,
          errorSignature,
          rootCause,
          repairStrategy,
          verificationCommand,
          nextSuccess,
          nextAttempts,
          avgReward,
          patternScore,
          trajectorySha256,
          nowUtc
        );
    }

    this.db
      .prepare(
        `INSERT INTO reasoning_trajectories_fts (pattern_key, domain, error_signature, root_cause, repair_strategy)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(patternKey, domain, errorSignature, rootCause, repairStrategy);

    return {
      ok: true,
      stored: true,
      blockedByFirewall: false,
      rufloSource: source,
      patternKey,
      successCount: nextSuccess,
      attemptCount: nextAttempts,
      patternScore,
      trajectorySha256,
    };
  }

  retrieveTopKHints(rawQuery, topK = 3) {
    const k = Math.max(1, Math.min(20, Number(topK) || 3));
    const tokens = String(rawQuery || '')
      .replace(/[^A-Za-z0-9_]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter((t) => t.length >= 2);

    if (tokens.length === 0) {
      const topRows = this.db
        .prepare(
          `SELECT * FROM reasoning_trajectories ORDER BY pattern_score DESC, success_count DESC LIMIT ?`
        )
        .all(k);
      return topRows.map((r) => ({
        patternKey: r.pattern_key,
        domain: r.domain,
        errorSignature: r.error_signature,
        rootCause: r.root_cause,
        repairStrategy: r.repair_strategy,
        verificationCommand: r.verification_command,
        successCount: r.success_count,
        patternScore: r.pattern_score,
        combinedRankScore: r.pattern_score,
        trajectorySha256: r.trajectory_sha256,
      }));
    }

    const matchExpr = tokens.map((t) => `"${t}"`).join(' OR ');
    const rows = this.db
      .prepare(
        `SELECT t.*, bm25(reasoning_trajectories_fts) AS bm25_raw
         FROM reasoning_trajectories_fts f
         JOIN reasoning_trajectories t ON t.pattern_key = f.pattern_key
         WHERE reasoning_trajectories_fts MATCH ?`
      )
      .all(matchExpr);

    const scored = rows
      .map((r) => {
        const bm25Pos = Math.max(0, -Number(r.bm25_raw));
        const combinedRankScore = Number((Number(r.pattern_score) + bm25Pos * 0.6).toFixed(6));
        return {
          patternKey: r.pattern_key,
          domain: r.domain,
          errorSignature: r.error_signature,
          rootCause: r.root_cause,
          repairStrategy: r.repair_strategy,
          verificationCommand: r.verification_command,
          successCount: r.success_count,
          patternScore: r.pattern_score,
          bm25Relevance: Number(bm25Pos.toFixed(6)),
          combinedRankScore,
          trajectorySha256: r.trajectory_sha256,
        };
      })
      .sort((a, b) => b.combinedRankScore - a.combinedRankScore)
      .slice(0, k);

    return scored;
  }

  getStats() {
    const trajectories = this.db.prepare(`SELECT COUNT(*) AS c FROM reasoning_trajectories`).get()?.c ?? 0;
    const blocked = this.db.prepare(`SELECT COUNT(*) AS c FROM reasoning_firewall_blocks`).get()?.c ?? 0;
    const journalMode = this.db.prepare(`PRAGMA journal_mode`).get()?.journal_mode || 'wal';
    return {
      dbPath: this.dbPath,
      journalMode,
      verifiedTrajectoriesCount: trajectories,
      firewallBlockedCount: blocked,
    };
  }

  close() {
    try {
      this.db.close();
    } catch {}
  }
}
