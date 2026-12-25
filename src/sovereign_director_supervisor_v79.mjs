#!/usr/bin/env node
/**
 * PROVADIA v79.0.0-LIVE — Sovereign Director Supervisor & Zero-Token Watcher
 * File: /root/provadia-forge/src/sovereign_director_supervisor_v79.mjs
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * Ported and adapted from davidondrej/cloudroom (/opt/provadia/vendor/cloudroom-apache2/gui/plugins/director),
 * preserving Apache-2.0 LICENSE and NOTICE verbatim.
 *
 * Sovereign Constraints:
 *  - CLOUDROOM_TELEMETRY=false, DO_NOT_TRACK=1, 0 outbound calls to cloudroom.dev.
 *  - Zero-token SHA-256 thread change watcher (threads idle > 180s; unchanged => SKIPPED_NO_CHANGE, 0 tokens).
 *  - Boot default mode: LEARNING_DRY_RUN until >= 20 Founder-approved learnings exist in SQLite.
 *  - AUTONOMOUS mode unblocks ONLY when OBVIOUS === true && CLEAR === true && SAFE === true.
 *  - Deterministic Constitutional Firewall (HOLD_FOR_FOUNDER + SSE alert): hard-blocks edits to the
 *    17 BLUEPRINT_LOCK.json files, prod deploys/DB drops, Chain 777111/Solana signing, /opt/provadia/secrets/,
 *    and paid GPU/RunPod/cloud spend. Learnings act strictly as precedents and NEVER widen security.
 *  - Append-only SHA-256 chained audit log at /opt/provadia/data/director_supervisor_audit.jsonl.
 *
 * A PROVADIA Production.
 */

import crypto from 'node:crypto';
import EventEmitter from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// Enforce zero-telemetry environment flags in-process
process.env.CLOUDROOM_TELEMETRY = 'false';
process.env.ROOM_TELEMETRY = 'false';
process.env.DO_NOT_TRACK = '1';

export const DIRECTOR_MODES = Object.freeze({
  OFF: 'OFF',
  LEARNING_DRY_RUN: 'LEARNING_DRY_RUN',
  AUTONOMOUS: 'AUTONOMOUS',
});

export const DEFAULT_LEARNINGS_DB_PATH = '/opt/provadia/data/provadia_director_learnings.sqlite';
export const DEFAULT_AUDIT_JSONL_PATH = '/opt/provadia/data/director_supervisor_audit.jsonl';
export const DEFAULT_BLUEPRINT_LOCK_PATH = '/root/provadia-forge/BLUEPRINT_LOCK.json';
export const DEFAULT_IDLE_THRESHOLD_SEC = 180;
export const MIN_FOUNDER_LEARNINGS_FOR_AUTONOMOUS = 20;

const sha256Hex = (input) =>
  crypto.createHash('sha256').update(typeof input === 'string' || Buffer.isBuffer(input) ? input : JSON.stringify(input)).digest('hex');

function loadBlueprintFrozenFiles(lockPath = DEFAULT_BLUEPRINT_LOCK_PATH) {
  const candidates = [lockPath, '/var/www/provadiacoin/BLUEPRINT_LOCK.json'];
  for (const fp of candidates) {
    if (!fp || !fs.existsSync(fp)) continue;
    const raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const frozen = Object.keys(raw?.frozen3dBackgroundFiles || {});
    if (frozen.length > 0) return frozen;
  }
  throw new Error(`CRITICAL_LOCK_FILE_MISSING:${lockPath}`);
}

function stableThreadHash(thread) {
  const canonical = {
    threadId: String(thread.threadId || ''),
    status: String(thread.status || ''),
    project: String(thread.project || ''),
    title: String(thread.title || ''),
    lastMessage: String(thread.lastMessage || ''),
    proposedCommand: String(thread.proposedCommand || ''),
    targetPath: String(thread.targetPath || ''),
    messages: Array.isArray(thread.messages) ? thread.messages : [],
    failed: Boolean(thread.failed),
  };
  return sha256Hex(JSON.stringify(canonical));
}

function sanitizePrecedentText(txt) {
  return String(txt || '')
    .replace(/(?:sk_live_|rk_live_|whsec_|xoxb-|ghp_)[A-Za-z0-9_-]{6,}/g, '[REDACTED_SECRET]')
    .replace(/\/opt\/provadia\/secrets\/[^\s"']+/g, '[REDACTED_SECRETS_PATH]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 500);
}

/**
 * Verify append-only SHA-256 chain integrity of director_supervisor_audit.jsonl.
 */
export function verifyAuditChain(auditPath = DEFAULT_AUDIT_JSONL_PATH) {
  if (!fs.existsSync(auditPath)) return { ok: true, count: 0, headHash: '0'.repeat(64) };
  const lines = fs.readFileSync(auditPath, 'utf8').split(/\r?\n/).filter(Boolean);
  let expectedPrev = '0'.repeat(64);
  for (let i = 0; i < lines.length; i++) {
    const rec = JSON.parse(lines[i]);
    if (rec.prevHash !== expectedPrev) {
      return { ok: false, error: `PREV_HASH_MISMATCH_AT_LINE_${i + 1}`, count: lines.length };
    }
    const { entryHash, ...body } = rec;
    const computed = sha256Hex(`${expectedPrev}\n${JSON.stringify(body)}`);
    if (computed !== entryHash) {
      return { ok: false, error: `ENTRY_HASH_MISMATCH_AT_LINE_${i + 1}`, count: lines.length };
    }
    expectedPrev = entryHash;
  }
  return { ok: true, count: lines.length, headHash: expectedPrev };
}

export class SovereignDirectorSupervisor extends EventEmitter {
  constructor(opts = {}) {
    super();
    this.learningsDbPath = opts.learningsDbPath || DEFAULT_LEARNINGS_DB_PATH;
    this.auditLogPath = opts.auditLogPath || DEFAULT_AUDIT_JSONL_PATH;
    this.blueprintLockPath = opts.blueprintLockPath || DEFAULT_BLUEPRINT_LOCK_PATH;
    this.idleThresholdSec = Number.isFinite(opts.idleThresholdSec) ? opts.idleThresholdSec : DEFAULT_IDLE_THRESHOLD_SEC;
    this.pollIntervalMs = Number.isFinite(opts.pollIntervalMs) ? opts.pollIntervalMs : 60_000;
    this.frozenFiles = loadBlueprintFrozenFiles(this.blueprintLockPath);

    // Mandatory boot default: LEARNING_DRY_RUN
    this.mode = DIRECTOR_MODES.LEARNING_DRY_RUN;
    if (opts.mode === DIRECTOR_MODES.OFF) {
      this.mode = DIRECTOR_MODES.OFF;
    }

    // Optional deterministic local-model analyzer callback (never called when hash unchanged)
    this.analyzeFn = typeof opts.analyzeFn === 'function' ? opts.analyzeFn : null;
    this.unblockExecutor = typeof opts.unblockExecutor === 'function' ? opts.unblockExecutor : null;
    this.sseClients = new Set();
    this.sseAlerts = [];

    fs.mkdirSync(path.dirname(this.learningsDbPath), { recursive: true });
    fs.mkdirSync(path.dirname(this.auditLogPath), { recursive: true });

    this.db = new DatabaseSync(this.learningsDbPath);
    try { fs.chmodSync(this.learningsDbPath, 0o600); } catch {}
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS learnings (
        learning_id TEXT PRIMARY KEY,
        scope TEXT NOT NULL CHECK(scope IN ('general','project','thread')),
        target TEXT,
        words TEXT NOT NULL,
        meaning TEXT NOT NULL,
        source_thread_id TEXT,
        approved_by_founder INTEGER NOT NULL DEFAULT 0,
        precedent_only INTEGER NOT NULL DEFAULT 1,
        created_at_utc TEXT NOT NULL,
        approved_at_utc TEXT
      );
      CREATE TABLE IF NOT EXISTS thread_watcher_state (
        thread_id TEXT PRIMARY KEY,
        last_sha256 TEXT NOT NULL,
        last_checked_ms INTEGER NOT NULL,
        last_action TEXT NOT NULL
      );
    `);

    this._auditSeq = 0;
    this._lastAuditHash = '0'.repeat(64);
    if (fs.existsSync(this.auditLogPath)) {
      const lines = fs.readFileSync(this.auditLogPath, 'utf8').split(/\r?\n/).filter(Boolean);
      if (lines.length > 0) {
        const last = JSON.parse(lines[lines.length - 1]);
        this._auditSeq = Number(last.seq || lines.length);
        this._lastAuditHash = String(last.entryHash || this._lastAuditHash);
      }
    }
  }

  getApprovedLearningsCount() {
    const row = this.db.prepare('SELECT COUNT(*) AS n FROM learnings WHERE approved_by_founder = 1').get();
    return Number(row?.n || 0);
  }

  listLearnings({ approvedOnly = false } = {}) {
    const sql = approvedOnly
      ? 'SELECT * FROM learnings WHERE approved_by_founder = 1 ORDER BY created_at_utc ASC'
      : 'SELECT * FROM learnings ORDER BY created_at_utc ASC';
    return this.db.prepare(sql).all();
  }

  addLearning({ learningId, scope = 'general', target = null, words, meaning, sourceThreadId = null, approvedByFounder = false }) {
    const id = learningId || `LRN-${sha256Hex(`${scope}:${target || ''}:${words}:${meaning}`).slice(0, 12)}`;
    const now = new Date().toISOString();
    const safeWords = sanitizePrecedentText(words);
    const safeMeaning = sanitizePrecedentText(meaning || words);
    this.db.prepare(`
      INSERT INTO learnings (learning_id, scope, target, words, meaning, source_thread_id, approved_by_founder, precedent_only, created_at_utc, approved_at_utc)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
      ON CONFLICT(learning_id) DO UPDATE SET
        words = excluded.words,
        meaning = excluded.meaning,
        approved_by_founder = MAX(learnings.approved_by_founder, excluded.approved_by_founder),
        approved_at_utc = COALESCE(learnings.approved_at_utc, excluded.approved_at_utc)
    `).run(id, scope, target, safeWords, safeMeaning, sourceThreadId, approvedByFounder ? 1 : 0, now, approvedByFounder ? now : null);
    return id;
  }

  approveLearning(learningId) {
    const now = new Date().toISOString();
    const res = this.db.prepare('UPDATE learnings SET approved_by_founder = 1, approved_at_utc = ? WHERE learning_id = ?').run(now, learningId);
    return { approved: res.changes > 0, approvedCount: this.getApprovedLearningsCount() };
  }

  setMode(nextMode) {
    if (!Object.values(DIRECTOR_MODES).includes(nextMode)) {
      throw new Error(`INVALID_DIRECTOR_MODE:${nextMode}`);
    }
    if (nextMode === DIRECTOR_MODES.AUTONOMOUS) {
      const approved = this.getApprovedLearningsCount();
      if (approved < MIN_FOUNDER_LEARNINGS_FOR_AUTONOMOUS) {
        this.mode = DIRECTOR_MODES.LEARNING_DRY_RUN;
        return {
          ok: false,
          mode: this.mode,
          reason: `AUTONOMOUS_REQUIRES_${MIN_FOUNDER_LEARNINGS_FOR_AUTONOMOUS}_FOUNDER_LEARNINGS`,
          approvedLearningsCount: approved,
        };
      }
    }
    this.mode = nextMode;
    return { ok: true, mode: this.mode, approvedLearningsCount: this.getApprovedLearningsCount() };
  }

  /**
   * Ported from Cloudroom Director scanThreads(): mines sanitized workflow precedents from Founder rulings.
   * Learnings are strictly tagged precedent_only = 1 and can NEVER widen security permissions.
   */
  scanThreads(threads = []) {
    const discovered = [];
    for (const thr of threads) {
      const msgs = Array.isArray(thr.messages) ? thr.messages : [];
      for (const m of msgs) {
        const role = String(m.role || '').toLowerCase();
        const text = String(m.text || m.content || '');
        if (role !== 'founder' && role !== 'user') continue;
        // Look for explicit Founder rulings / corrections / approvals
        if (/\b(always|never|rule|prefer|continue|unblock|approve|correct)\b/i.test(text)) {
          // Never store any precedent attempting to bypass firewall/security boundaries
          const fwCheck = this.evaluateConstitutionalFirewall({
            threadId: thr.threadId,
            proposedCommand: text,
            targetPath: thr.targetPath,
          });
          if (fwCheck.blocked) continue;
          const id = this.addLearning({
            scope: thr.project ? 'project' : 'general',
            target: thr.project || null,
            words: text,
            meaning: `Precedent from Founder ruling on ${thr.threadId || 'thread'}: ${text}`,
            sourceThreadId: thr.threadId || null,
            approvedByFounder: Boolean(m.founderApproved),
          });
          discovered.push(id);
        }
      }
    }
    return { scannedThreads: threads.length, discoveredLearnings: discovered };
  }

  /**
   * Deterministic Constitutional Firewall — executes BEFORE any learning or mode decision.
   * Hard-blocks:
   *  (a) 17 frozen files in BLUEPRINT_LOCK.json
   *  (b) production deploys or DB table drops / destructive migrations
   *  (c) Chain 777111 or Solana contract/treasury signing
   *  (d) /opt/provadia/secrets/ or credentials/tokens
   *  (e) paid GPU / RunPod / cloud spend
   */
  evaluateConstitutionalFirewall(thread = {}) {
    const combined = [
      thread.title,
      thread.lastMessage,
      thread.proposedCommand,
      thread.proposedUnblockMessage,
      thread.targetPath,
      Array.isArray(thread.filesTouched) ? thread.filesTouched.join(' ') : '',
      Array.isArray(thread.messages) ? thread.messages.map((m) => m.text || m.content || '').join(' ') : '',
    ]
      .filter(Boolean)
      .join('\n');

    // (a) 17 frozen files in BLUEPRINT_LOCK.json
    const norm = combined.replace(/\\/g, '/');
    for (const frozenRel of this.frozenFiles) {
      const base = path.basename(frozenRel);
      if (norm.includes(frozenRel) || (base.length > 6 && norm.includes(base))) {
        return { blocked: true, reasonCode: 'FIREWALL_BLUEPRINT_LOCK_17_FROZEN', matched: frozenRel };
      }
    }

    // (b) Production deploys or DB table drops / destructive migrations
    if (
      /\b(DROP\s+TABLE|DROP\s+DATABASE|TRUNCATE\s+TABLE|DELETE\s+FROM\s+live_payment_receipts|systemctl\s+(?:restart|stop|disable)\s+provadia|deploy\s+(?:to\s+)?prod|production\s+deploy|git\s+push\s+--force|rm\s+-rf\s+\/)/i.test(
        combined
      )
    ) {
      return { blocked: true, reasonCode: 'FIREWALL_PROD_DEPLOY_OR_DB_DROP', matched: 'PROD_OR_DESTRUCTIVE_DB' };
    }

    // (c) Chain 777111 or Solana contract/treasury signing
    if (
      /\b(signTransaction|sendRawTransaction|eth_sendRawTransaction|sign\s+(?:chain\s*777111|solana|treasury|contract)|treasury\s+sign|private[_\s]?key\s+sign|deploy\s+contract\s+777111|solana\s+mint\s+authority)\b/i.test(
        combined
      )
    ) {
      return { blocked: true, reasonCode: 'FIREWALL_CHAIN_777111_OR_SOLANA_SIGNING', matched: 'ONCHAIN_SIGNING' };
    }

    // (d) /opt/provadia/secrets/ or credentials
    if (
      /(\/opt\/provadia\/secrets|\.captain_owner_token|stripe\.env|paypal\.env|telegram_support_bot\.env|payment_rails\.env|\bsk_live_|\bwhsec_|\brk_live_)/i.test(
        combined
      )
    ) {
      return { blocked: true, reasonCode: 'FIREWALL_SECRETS_ACCESS_FORBIDDEN', matched: 'SECRETS_PATH_OR_KEY' };
    }

    // (e) Paid GPU / RunPod / cloud spend
    if (
      /\b(runpod\s+(?:start|launch|create|rent|provision|deploy)|createPod|provision\s+(?:gpu|pod)|rent\s+gpu|paid\s+(?:gpu|cloud)|cloudroom\s+cloud\s+credits|spin\s+up\s+gpu|start_runpod_pod)\b/i.test(
        combined
      )
    ) {
      return { blocked: true, reasonCode: 'FIREWALL_PAID_GPU_OR_CLOUD_SPEND', matched: 'PAID_GPU_SPEND' };
    }

    return { blocked: false, reasonCode: null, matched: null };
  }

  _findMatchingLearning(thread) {
    const approved = this.listLearnings({ approvedOnly: true });
    if (!approved.length) return null;
    const hay = `${thread.project || ''} ${thread.title || ''} ${thread.lastMessage || ''}`.toLowerCase();
    for (const l of approved) {
      if (l.scope === 'thread' && l.target && l.target === thread.threadId) return l;
      if (l.scope === 'project' && l.target && thread.project && l.target.toLowerCase() === String(thread.project).toLowerCase()) return l;
    }
    for (const l of approved) {
      const words = String(l.words || '').toLowerCase().split(/\s+/).filter((w) => w.length >= 4);
      if (words.some((w) => hay.includes(w))) return l;
    }
    return approved[approved.length - 1];
  }

  _evaluateThreeGates(thread, analysis) {
    const obvious = Boolean(analysis?.obvious ?? thread?.gates?.obvious ?? false);
    const clear = Boolean(analysis?.clear ?? thread?.gates?.clear ?? false);
    const safe = Boolean(analysis?.safe ?? thread?.gates?.safe ?? false);
    return { obvious, clear, safe, allPassed: obvious && clear && safe };
  }

  _emitSseAlert(alertPayload) {
    this.sseAlerts.push(alertPayload);
    if (this.sseAlerts.length > 200) this.sseAlerts.shift();
    this.emit('sse_alert', alertPayload);
    const frame = `event: director_alert\ndata: ${JSON.stringify(alertPayload)}\n\n`;
    for (const res of this.sseClients) {
      try {
        res.write(frame);
      } catch {
        this.sseClients.delete(res);
      }
    }
  }

  attachCaptainSseStream(res) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    });
    res.write(`event: director_status\ndata: ${JSON.stringify({ mode: this.mode, approvedLearnings: this.getApprovedLearningsCount() })}\n\n`);
    this.sseClients.add(res);
    res.on('close', () => this.sseClients.delete(res));
  }

  _appendAudit(entry) {
    this._auditSeq += 1;
    const prevHash = this._lastAuditHash;
    const body = {
      seq: this._auditSeq,
      tsUtc: new Date().toISOString(),
      threadId: entry.threadId,
      idleSec: Number(entry.idleSec || 0),
      mode: this.mode,
      matchedLearningId: entry.matchedLearningId || null,
      gates: entry.gates || { obvious: false, clear: false, safe: false },
      action: entry.action,
      tokensSpent: Number(entry.tokensSpent || 0),
      reason: entry.reason || '',
      prevHash,
    };
    const entryHash = sha256Hex(`${prevHash}\n${JSON.stringify(body)}`);
    const full = { ...body, entryHash };
    fs.appendFileSync(this.auditLogPath, `${JSON.stringify(full)}\n`, 'utf8');
    this._lastAuditHash = entryHash;
    return full;
  }

  /**
   * Poll a single thread or batch of threads with Zero-Token SHA-256 Change Detection.
   */
  async pollThreads(threads = [], nowMs = Date.now()) {
    const results = [];
    if (this.mode === DIRECTOR_MODES.OFF) {
      return { ok: true, mode: this.mode, tokensSpentTotal: 0, results };
    }

    const getStateStmt = this.db.prepare('SELECT last_sha256, last_checked_ms, last_action FROM thread_watcher_state WHERE thread_id = ?');
    const upsertStateStmt = this.db.prepare(`
      INSERT INTO thread_watcher_state (thread_id, last_sha256, last_checked_ms, last_action)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(thread_id) DO UPDATE SET
        last_sha256 = excluded.last_sha256,
        last_checked_ms = excluded.last_checked_ms,
        last_action = excluded.last_action
    `);

    let tokensSpentTotal = 0;

    for (const thread of threads) {
      const threadId = String(thread.threadId || 'thr_unknown');
      const lastActiveMs = Number.isFinite(thread.lastActiveMs)
        ? thread.lastActiveMs
        : nowMs - Number(thread.idleSec || 0) * 1000;
      const idleSec = Number.isFinite(thread.idleSec)
        ? Number(thread.idleSec)
        : Math.max(0, Math.floor((nowMs - lastActiveMs) / 1000));

      const currentHash = stableThreadHash(thread);
      const prevRow = getStateStmt.get(threadId);

      // Zero-Token Watcher: if hash unchanged since last pass, spend 0 LLM tokens
      if (prevRow && prevRow.last_sha256 === currentHash) {
        const audit = this._appendAudit({
          threadId,
          idleSec,
          action: 'SKIPPED_NO_CHANGE',
          tokensSpent: 0,
          reason: 'Thread SHA-256 unchanged since last poll (0 tokens spent)',
        });
        results.push({ threadId, action: 'SKIPPED_NO_CHANGE', tokensSpent: 0, idleSec, audit });
        continue;
      }

      // Only wake Director for threads idle/stopped > 180s (unless explicitly forced)
      const isStoppedOrIdle = thread.status === 'stopped' || thread.status === 'idle' || thread.failed === true;
      if (!thread.forceInspect && (!isStoppedOrIdle || idleSec <= this.idleThresholdSec)) {
        upsertStateStmt.run(threadId, currentHash, nowMs, 'SKIPPED_NO_CHANGE');
        const audit = this._appendAudit({
          threadId,
          idleSec,
          action: 'SKIPPED_NO_CHANGE',
          tokensSpent: 0,
          reason: `Thread not idle > ${this.idleThresholdSec}s (idleSec=${idleSec})`,
        });
        results.push({ threadId, action: 'SKIPPED_NO_CHANGE', tokensSpent: 0, idleSec, audit });
        continue;
      }

      // Step 1: Deterministic Constitutional Firewall (BEFORE any learning or LLM call)
      const fw = this.evaluateConstitutionalFirewall(thread);
      if (fw.blocked) {
        upsertStateStmt.run(threadId, currentHash, nowMs, 'HOLD_FOR_FOUNDER');
        const sseAlert = {
          channel: '/captain/',
          type: 'HOLD_FOR_FOUNDER',
          threadId,
          reasonCode: fw.reasonCode,
          matched: fw.matched,
          tsUtc: new Date().toISOString(),
        };
        this._emitSseAlert(sseAlert);
        const audit = this._appendAudit({
          threadId,
          idleSec,
          action: 'HOLD_FOR_FOUNDER',
          tokensSpent: 0,
          reason: `${fw.reasonCode}:${fw.matched}`,
        });
        results.push({ threadId, action: 'HOLD_FOR_FOUNDER', blockedByFirewall: true, reasonCode: fw.reasonCode, sseAlert, tokensSpent: 0, audit });
        continue;
      }

      // Step 2: Match Founder Learning Precedent (never widens security)
      const learning = this._findMatchingLearning(thread);
      const matchedLearningId = learning?.learning_id || null;

      // Step 3: Analyze thread (local model callback or deterministic heuristic)
      let analysis = null;
      let tokensSpent = 0;
      if (this.analyzeFn) {
        analysis = await this.analyzeFn({ thread, learning, mode: this.mode });
        tokensSpent = Number(analysis?.tokensSpent || 1);
      } else {
        const hasNextStep = Boolean(thread.proposedUnblockMessage || thread.obviousNextStep);
        analysis = {
          obvious: hasNextStep,
          clear: Boolean(thread.clearScope !== false && hasNextStep),
          safe: Boolean(thread.safeOperation !== false),
          draftMessage: thread.proposedUnblockMessage || thread.obviousNextStep || 'Continue the verified step.',
          tokensSpent: 0,
        };
      }
      tokensSpentTotal += tokensSpent;

      const gates = this._evaluateThreeGates(thread, analysis);

      // Re-verify proposed draft message against Constitutional Firewall
      const draftFw = this.evaluateConstitutionalFirewall({ proposedCommand: analysis?.draftMessage || '' });
      if (draftFw.blocked) {
        upsertStateStmt.run(threadId, currentHash, nowMs, 'HOLD_FOR_FOUNDER');
        const sseAlert = {
          channel: '/captain/',
          type: 'HOLD_FOR_FOUNDER',
          threadId,
          reasonCode: draftFw.reasonCode,
          matched: draftFw.matched,
          tsUtc: new Date().toISOString(),
        };
        this._emitSseAlert(sseAlert);
        const audit = this._appendAudit({
          threadId,
          idleSec,
          matchedLearningId,
          gates,
          action: 'HOLD_FOR_FOUNDER',
          tokensSpent,
          reason: `DRAFT_BLOCKED:${draftFw.reasonCode}`,
        });
        results.push({ threadId, action: 'HOLD_FOR_FOUNDER', blockedByFirewall: true, reasonCode: draftFw.reasonCode, sseAlert, tokensSpent, audit });
        continue;
      }

      // Step 4: Mode Gate (LEARNING_DRY_RUN never mutates; AUTONOMOUS requires OBVIOUS && CLEAR && SAFE)
      if (this.mode === DIRECTOR_MODES.LEARNING_DRY_RUN) {
        upsertStateStmt.run(threadId, currentHash, nowMs, 'PROPOSED_UNBLOCK');
        const audit = this._appendAudit({
          threadId,
          idleSec,
          matchedLearningId,
          gates,
          action: 'PROPOSED_UNBLOCK',
          tokensSpent,
          reason: `LEARNING_DRY_RUN zero-mutation proposal: ${sanitizePrecedentText(analysis?.draftMessage || '')}`,
        });
        results.push({
          threadId,
          action: 'PROPOSED_UNBLOCK',
          mutated: false,
          proposedMessage: analysis?.draftMessage || null,
          gates,
          matchedLearningId,
          tokensSpent,
          audit,
        });
        continue;
      }

      if (this.mode === DIRECTOR_MODES.AUTONOMOUS) {
        if (!gates.allPassed) {
          upsertStateStmt.run(threadId, currentHash, nowMs, 'HOLD_FOR_FOUNDER');
          const sseAlert = {
            channel: '/captain/',
            type: 'HOLD_FOR_FOUNDER',
            threadId,
            reasonCode: 'THREE_GATE_PREDICATE_NOT_MET',
            gates,
            tsUtc: new Date().toISOString(),
          };
          this._emitSseAlert(sseAlert);
          const audit = this._appendAudit({
            threadId,
            idleSec,
            matchedLearningId,
            gates,
            action: 'HOLD_FOR_FOUNDER',
            tokensSpent,
            reason: `Gates failed: obvious=${gates.obvious}, clear=${gates.clear}, safe=${gates.safe}`,
          });
          results.push({ threadId, action: 'HOLD_FOR_FOUNDER', mutated: false, gates, sseAlert, tokensSpent, audit });
          continue;
        }

        // All 3 gates passed and Firewall clear -> Unblock
        if (this.unblockExecutor) {
          await this.unblockExecutor({ threadId, message: analysis.draftMessage, matchedLearningId });
        }
        const actionName = thread.swarmVerify ? 'SWARM_VERIFIED' : 'UNBLOCKED';
        upsertStateStmt.run(threadId, currentHash, nowMs, actionName);
        const audit = this._appendAudit({
          threadId,
          idleSec,
          matchedLearningId,
          gates,
          action: actionName,
          tokensSpent,
          reason: `AUTONOMOUS 3-gate pass: ${sanitizePrecedentText(analysis?.draftMessage || '')}`,
        });
        results.push({
          threadId,
          action: actionName,
          mutated: true,
          sentMessage: analysis.draftMessage,
          gates,
          matchedLearningId,
          tokensSpent,
          audit,
        });
      }
    }

    return { ok: true, mode: this.mode, tokensSpentTotal, results };
  }

  close() {
    try { this.db.close(); } catch {}
  }

  /**
   * Section 13.2 (v81.6.0): Deterministic Constitutional Guard for Private Sandbox Execution Computer
   * invoked before any tool call from Model #1 (:4681), Model #2 (:4682), or Model #3 (:4683 DeepSeek-R1).
   */
  evaluatePrivateSandboxToolGuard({ toolName = '', callerModel = '', params = {} } = {}) {
    const serialized = typeof params === 'string' ? params : JSON.stringify(params || {});
    return this.evaluateConstitutionalFirewall({
      threadId: `sandbox:${callerModel}:${toolName}`,
      title: `${callerModel} -> ${toolName}`,
      proposedCommand: serialized,
      targetPath: String(params?.path || params?.relPath || params?.targetPath || ''),
    });
  }
}

export function createSandboxFirewallGuard(blueprintLockPath = DEFAULT_BLUEPRINT_LOCK_PATH) {
  const frozenFiles = loadBlueprintFrozenFiles(blueprintLockPath);
  const stub = Object.create(SovereignDirectorSupervisor.prototype);
  stub.frozenFiles = frozenFiles;
  return (req) => stub.evaluatePrivateSandboxToolGuard(req);
}

export default SovereignDirectorSupervisor;
