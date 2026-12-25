// PROVADIA v72.0.0 — Upgrade 8 (Phase 1A): Paperclip-Inside-PROVADIA-DEV Crash-Safe SQLite WAL File Locks
// Pure Node 22 built-in `node:sqlite` (`DatabaseSync` WAL mode) — ZERO embedded PostgreSQL bloat!
// Enforces atomic all-or-nothing file-lock checkouts across Seat 1 (`Qwen3-30B-A3B`) and
// Seat 2 (`Qwen3.6-35B-A3B`) inside isolated `sandbox/dev_<timestamp>` worktrees.
// Sole Credit: "A PROVADIA Production."

import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const DEFAULT_PAPERCLIP_DB_PATH = path.join(
  DEFAULT_REPO_ROOT,
  'v72_organism/memory/paperclip_council_wal.sqlite'
);

export function openPaperclipWalDb(dbPath = DEFAULT_PAPERCLIP_DB_PATH) {
  const resolved = path.resolve(dbPath);
  if (
    (resolved.startsWith('/opt/provadia') && !resolved.startsWith('/opt/provadia/runtime_state/')) ||
    resolved.startsWith('/srv/provadia') ||
    resolved.startsWith('/var/www')
  ) {
    throw new Error(`PAPERCLIP_DB_PRODUCTION_PATH_FORBIDDEN: "${resolved}"`);
  }
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const db = new DatabaseSync(resolved);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 3000;

    CREATE TABLE IF NOT EXISTS paperclip_file_locks (
      target_rel_path TEXT PRIMARY KEY,
      ticket_id TEXT NOT NULL,
      seat_id TEXT NOT NULL,
      worktree_branch TEXT NOT NULL,
      acquired_at_ms INTEGER NOT NULL,
      expires_at_ms INTEGER NOT NULL
    );
  `);
  return db;
}

export class PaperclipSqliteFileLockManager {
  constructor(dbOrPath = DEFAULT_PAPERCLIP_DB_PATH) {
    if (typeof dbOrPath === 'string') {
      this.dbPath = path.resolve(dbOrPath);
      this.db = openPaperclipWalDb(this.dbPath);
      this._ownsDb = true;
    } else {
      this.db = dbOrPath;
      this.dbPath = null;
      this._ownsDb = false;
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS paperclip_file_locks (
          target_rel_path TEXT PRIMARY KEY,
          ticket_id TEXT NOT NULL,
          seat_id TEXT NOT NULL,
          worktree_branch TEXT NOT NULL,
          acquired_at_ms INTEGER NOT NULL,
          expires_at_ms INTEGER NOT NULL
        );
      `);
    }
  }

  close() {
    if (this._ownsDb && this.db) {
      this.db.close();
      this.db = null;
    }
  }

  /**
   * Atomically checks out `targetFiles` for `(ticketId, seatId)` inside `BEGIN IMMEDIATE`.
   * If ANY target file is already locked by a different ticket or seat, ZERO locks are acquired
   * and `PAPERCLIP_SQLITE_FILE_LOCK_CONTENTION` is returned/thrown deterministically.
   */
  checkoutFilesAtomically({
    ticketId,
    seatId,
    targetFiles = [],
    worktreeBranch = 'sandbox/dev_isolated',
    leaseDurationMs = 15 * 60 * 1000,
    nowMs = Date.now(),
    throwOnContention = false,
  } = {}) {
    const cleanTicket = String(ticketId || '').trim();
    const cleanSeat = String(seatId || '').trim();
    if (!cleanTicket || !cleanSeat) {
      throw new Error('PAPERCLIP_LOCK_INVALID_ARGS: ticketId and seatId are required');
    }
    const normalizedPaths = Array.from(
      new Set(
        (Array.isArray(targetFiles) ? targetFiles : [targetFiles])
          .map((f) => String(f || '').trim().replace(/^\/+/, ''))
          .filter(Boolean)
      )
    ).sort();

    if (normalizedPaths.length === 0) {
      throw new Error('PAPERCLIP_LOCK_EMPTY_TARGETS: Provide at least 1 target relative path');
    }

    const expiresAtMs = nowMs + Math.max(1000, Number(leaseDurationMs));

    this.db.exec('BEGIN IMMEDIATE;');
    try {
      // Sweep expired leases first
      this.db
        .prepare('DELETE FROM paperclip_file_locks WHERE expires_at_ms <= ?')
        .run(nowMs);

      const checkStmt = this.db.prepare(
        'SELECT target_rel_path, ticket_id, seat_id, worktree_branch, expires_at_ms FROM paperclip_file_locks WHERE target_rel_path = ?'
      );

      const conflicts = [];
      for (const relPath of normalizedPaths) {
        const existing = checkStmt.get(relPath);
        if (existing && (existing.ticket_id !== cleanTicket || existing.seat_id !== cleanSeat)) {
          conflicts.push({
            targetRelPath: existing.target_rel_path,
            heldByTicketId: existing.ticket_id,
            heldBySeatId: existing.seat_id,
            worktreeBranch: existing.worktree_branch,
            expiresAtMs: existing.expires_at_ms,
          });
        }
      }

      if (conflicts.length > 0) {
        this.db.exec('ROLLBACK;');
        if (throwOnContention) {
          const err = new Error(
            `PAPERCLIP_SQLITE_FILE_LOCK_CONTENTION: ${conflicts.map((c) => `${c.targetRelPath} locked by ${c.heldByTicketId}/${c.heldBySeatId}`).join('; ')}`
          );
          err.code = 'PAPERCLIP_SQLITE_FILE_LOCK_CONTENTION';
          err.conflicts = conflicts;
          throw err;
        }
        return {
          ok: false,
          code: 'PAPERCLIP_SQLITE_FILE_LOCK_CONTENTION',
          ticketId: cleanTicket,
          seatId: cleanSeat,
          lockedFiles: [],
          conflicts,
        };
      }

      const upsertStmt = this.db.prepare(`
        INSERT INTO paperclip_file_locks (
          target_rel_path, ticket_id, seat_id, worktree_branch, acquired_at_ms, expires_at_ms
        ) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(target_rel_path) DO UPDATE SET
          worktree_branch = excluded.worktree_branch,
          expires_at_ms = excluded.expires_at_ms
      `);

      for (const relPath of normalizedPaths) {
        upsertStmt.run(relPath, cleanTicket, cleanSeat, String(worktreeBranch), nowMs, expiresAtMs);
      }

      this.db.exec('COMMIT;');
      return {
        ok: true,
        code: 'LOCKS_ACQUIRED_ATOMICALLY',
        ticketId: cleanTicket,
        seatId: cleanSeat,
        worktreeBranch: String(worktreeBranch),
        lockedFiles: normalizedPaths,
        expiresAtMs,
        conflicts: [],
      };
    } catch (err) {
      try {
        this.db.exec('ROLLBACK;');
      } catch {
        // already rolled back
      }
      throw err;
    }
  }

  releaseTicketFileLocks({ ticketId, seatId = null } = {}) {
    const cleanTicket = String(ticketId || '').trim();
    if (!cleanTicket) return { ok: true, releasedCount: 0 };

    const res = seatId
      ? this.db
          .prepare('DELETE FROM paperclip_file_locks WHERE ticket_id = ? AND seat_id = ?')
          .run(cleanTicket, String(seatId))
      : this.db
          .prepare('DELETE FROM paperclip_file_locks WHERE ticket_id = ?')
          .run(cleanTicket);

    return {
      ok: true,
      ticketId: cleanTicket,
      releasedCount: Number(res.changes || 0),
    };
  }

  listActiveFileLocks(nowMs = Date.now()) {
    this.db.prepare('DELETE FROM paperclip_file_locks WHERE expires_at_ms <= ?').run(nowMs);
    return this.db
      .prepare(
        'SELECT target_rel_path, ticket_id, seat_id, worktree_branch, acquired_at_ms, expires_at_ms FROM paperclip_file_locks ORDER BY target_rel_path ASC'
      )
      .all();
  }
}
