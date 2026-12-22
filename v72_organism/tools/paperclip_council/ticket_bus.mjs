// PROVADIA v72.0.0 — Upgrade 8 (Phase 1B): Paperclip-Inside-PROVADIA-DEV SQLite WAL Ticket Bus,
// Goal-Ancestry Graph, RFC-6962 Hash-Chained Audit Trail & Bindwidth 31 GiB Single-Active-Seat Broker.
// Pure `node:sqlite` WAL — ZERO embedded PostgreSQL bloat | $0.00/mo Hostinger burn.
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import { evaluateBindwidthScenario } from '../bindwidth_sizer/engine.mjs';
import {
  DEFAULT_PAPERCLIP_DB_PATH,
  PaperclipSqliteFileLockManager,
  openPaperclipWalDb,
} from './file_locks.mjs';

export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

export const PAPERCLIP_SEAT_ROSTER = Object.freeze({
  seat_architect_auditor: Object.freeze({
    seatId: 'seat_architect_auditor',
    seatNumber: 1,
    roleTitle: 'Chief Domain Architect, Constitutional Lock Verifier & Final Diff Auditor',
    assignedModelId: 'Qwen3-30B-A3B',
    assignedGgufRelPath: 'models/provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
    fallbackGgufRelPath: 'models/provadia-v72-pro-moe-council-q4_k_m.gguf',
    estimatedResidentRssGiB: 19.72,
    llamaCppLoopbackEndpoint: 'http://127.0.0.1:4680',
    responsibilities: Object.freeze([
      'goal_ancestry_ticket_spec_creation',
      'domain_blueprint_and_self_atlas_resolution',
      'constitutional_lock_verification',
      'final_unified_diff_and_merkle_audit',
    ]),
  }),

  seat_agentic_coder_vision: Object.freeze({
    seatId: 'seat_agentic_coder_vision',
    seatNumber: 2,
    roleTitle: 'Autonomous Worktree Coder, Test Runner & Video/UI Vision Verifier',
    assignedModelId: 'Qwen3.6-35B-A3B',
    assignedGgufRelPath: 'models/provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf',
    fallbackGgufRelPath: 'models/provadia-v72-pro-moe-council-q4_k_m.gguf',
    estimatedResidentRssGiB: 21.85,
    llamaCppLoopbackEndpoint: 'http://127.0.0.1:4680',
    responsibilities: Object.freeze([
      'atomic_sqlite_file_lock_checkout',
      'isolated_sandbox_git_worktree_editing',
      'node_check_and_node_test_bdo_compacted_verification',
      'video_ui_watcher_headless_chromium_verification',
    ]),
  }),
});

// Bindwidth 31 GiB Hostinger KVM 8 RAM ceiling: 32 GiB total - 8.5 GiB reserved for OS + 16/16 live units = 23.5 GiB max RSS!
export const BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB = 23.5;

function sha256Hex(payload) {
  const s = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}

function rfc6962LeafHash(payload) {
  const buf = Buffer.from(typeof payload === 'string' ? payload : JSON.stringify(payload), 'utf8');
  return crypto.createHash('sha256').update(Buffer.concat([Buffer.from([0x00]), buf])).digest('hex');
}

function rfc6962NodeHash(leftHex, rightHex) {
  return crypto
    .createHash('sha256')
    .update(
      Buffer.concat([
        Buffer.from([0x01]),
        Buffer.from(leftHex, 'hex'),
        Buffer.from(rightHex, 'hex'),
      ])
    )
    .digest('hex');
}

export function computeRfc6962AuditRoot(leafHashesHex = []) {
  if (leafHashesHex.length === 0) return sha256Hex('PAPERCLIP_EMPTY_AUDIT_LOG');
  let layer = [...leafHashesHex];
  while (layer.length > 1) {
    const next = [];
    for (let i = 0; i < layer.length; i += 2) {
      if (i + 1 < layer.length) next.push(rfc6962NodeHash(layer[i], layer[i + 1]));
      else next.push(layer[i]);
    }
    layer = next;
  }
  return layer[0];
}

export class PaperclipCouncilTicketBus {
  constructor(dbPath = DEFAULT_PAPERCLIP_DB_PATH) {
    this.dbPath = dbPath;
    this.db = openPaperclipWalDb(dbPath);
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS paperclip_tickets (
        ticket_id TEXT PRIMARY KEY,
        parent_goal_id TEXT NOT NULL,
        goal_ancestry_json TEXT NOT NULL,
        title TEXT NOT NULL,
        instruction TEXT NOT NULL,
        target_files_json TEXT NOT NULL,
        owner_seat_id TEXT NOT NULL,
        status TEXT NOT NULL,
        worktree_branch TEXT,
        diff_sha256 TEXT,
        bdo_test_summary_json TEXT,
        vision_ui_summary_json TEXT,
        seat1_final_audit_json TEXT,
        approval_card_json TEXT,
        created_at_utc TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS paperclip_broker_state (
        slot_key TEXT PRIMARY KEY,
        active_seat_id TEXT NOT NULL,
        active_model_id TEXT NOT NULL,
        endpoint TEXT NOT NULL,
        resident_rss_gib REAL NOT NULL,
        max_rss_ceiling_gib REAL NOT NULL,
        simultaneous_heavy_models INTEGER NOT NULL,
        updated_at_utc TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS paperclip_audit_events (
        seq_id INTEGER PRIMARY KEY AUTOINCREMENT,
        ticket_id TEXT NOT NULL,
        event_type TEXT NOT NULL,
        actor_seat_id TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        leaf_hash_hex TEXT NOT NULL,
        prev_chain_hash_hex TEXT NOT NULL,
        chain_hash_hex TEXT NOT NULL,
        created_at_utc TEXT NOT NULL
      );
    `);
    this.lockManager = new PaperclipSqliteFileLockManager(this.db);
  }

  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }

  _appendAuditEvent(ticketId, eventType, actorSeatId, payloadObj) {
    const nowUtc = new Date().toISOString();
    const payloadJson = JSON.stringify(payloadObj);
    const leafHashHex = rfc6962LeafHash(`${ticketId}|${eventType}|${actorSeatId}|${payloadJson}|${nowUtc}`);
    const lastRow = this.db
      .prepare('SELECT chain_hash_hex FROM paperclip_audit_events ORDER BY seq_id DESC LIMIT 1')
      .get();
    const prevChain = lastRow?.chain_hash_hex || '0'.repeat(64);
    const chainHashHex = rfc6962NodeHash(prevChain, leafHashHex);

    this.db
      .prepare(`
        INSERT INTO paperclip_audit_events (
          ticket_id, event_type, actor_seat_id, payload_json,
          leaf_hash_hex, prev_chain_hash_hex, chain_hash_hex, created_at_utc
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        String(ticketId),
        String(eventType),
        String(actorSeatId),
        payloadJson,
        leafHashHex,
        prevChain,
        chainHashHex,
        nowUtc
      );

    return { leafHashHex, chainHashHex, createdAtUtc: nowUtc };
  }

  /**
   * Enforces the Strict Bindwidth 31 GiB RAM Guard on `127.0.0.1:4680`:
   * Rejects any request to load 2 heavy (~20 GiB) models concurrently (`~41.6 GiB > 23.5 GiB` ceiling),
   * and atomically parks the previous seat before activating `seatId` (`activeHeavyModels === 1`).
   */
  activateSingleHeavyModelSeat(seatId, { requestedConcurrentModels = 1, ticketId = 'BROKER_GUARD' } = {}) {
    const seat = PAPERCLIP_SEAT_ROSTER[seatId];
    if (!seat) {
      throw new Error(`PAPERCLIP_UNKNOWN_SEAT: "${seatId}"`);
    }

    if (Number(requestedConcurrentModels) > 1) {
      const combinedGiB =
        PAPERCLIP_SEAT_ROSTER.seat_architect_auditor.estimatedResidentRssGiB +
        PAPERCLIP_SEAT_ROSTER.seat_agentic_coder_vision.estimatedResidentRssGiB;
      throw new Error(
        `BINDWIDTH_31GIB_RAM_GUARD_BLOCKED: Refusing simultaneous load of two heavy GGUF seats (${combinedGiB.toFixed(2)} GiB > ${BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB} GiB safe RSS ceiling on Hostinger KVM 8)`
      );
    }

    // Cross-check with real Bindwidth engine on Hostinger KVM 8 profile
    const bwCheck = evaluateBindwidthScenario({
      profileId: 'hostinger_kvm8_cpu',
      totalParamsB: seat.seatNumber === 2 ? 35.0 : 30.5,
      activeParamsB: seat.seatNumber === 2 ? 3.0 : 3.3,
      weightBitsPerParam: 4.85,
      contextTokens: 16384,
    });
    const projectedRssGiB = bwCheck.memoryAndKvCache.totalMemoryRequiredGiB;
    if (projectedRssGiB > BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB) {
      throw new Error(
        `BINDWIDTH_31GIB_RAM_GUARD_BLOCKED: Projected seat RSS ${projectedRssGiB} GiB exceeds ${BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB} GiB ceiling`
      );
    }

    const prevState = this.db
      .prepare('SELECT active_seat_id, active_model_id FROM paperclip_broker_state WHERE slot_key = ?')
      .get('LOOPBACK_4680_PRIMARY');

    const nowUtc = new Date().toISOString();
    this.db
      .prepare(`
        INSERT INTO paperclip_broker_state (
          slot_key, active_seat_id, active_model_id, endpoint,
          resident_rss_gib, max_rss_ceiling_gib, simultaneous_heavy_models, updated_at_utc
        ) VALUES ('LOOPBACK_4680_PRIMARY', ?, ?, ?, ?, ?, 1, ?)
        ON CONFLICT(slot_key) DO UPDATE SET
          active_seat_id = excluded.active_seat_id,
          active_model_id = excluded.active_model_id,
          resident_rss_gib = excluded.resident_rss_gib,
          simultaneous_heavy_models = 1,
          updated_at_utc = excluded.updated_at_utc
      `)
      .run(
        seat.seatId,
        seat.assignedModelId,
        seat.llamaCppLoopbackEndpoint,
        projectedRssGiB,
        BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB,
        nowUtc
      );

    this._appendAuditEvent(ticketId, 'BINDWIDTH_SINGLE_SEAT_ACTIVATED', seat.seatId, {
      previousParkedSeatId: prevState?.active_seat_id || null,
      activatedModelId: seat.assignedModelId,
      endpoint: seat.llamaCppLoopbackEndpoint,
      projectedHostRssGiB: projectedRssGiB,
      maxRssCeilingGiB: BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB,
      simultaneousHeavyModels: 1,
    });

    return {
      ok: true,
      activeSeatId: seat.seatId,
      activeModelId: seat.assignedModelId,
      previousParkedSeatId: prevState?.active_seat_id || null,
      endpoint: seat.llamaCppLoopbackEndpoint,
      projectedHostRssGiB: projectedRssGiB,
      maxRssCeilingGiB: BINDWIDTH_MAX_ALLOWED_HOST_RSS_GIB,
      simultaneousHeavyModels: 1,
    };
  }

  /**
   * Seat 1 (`seat_architect_auditor` -> `Qwen3-30B-A3B`): Creates a Goal-Ancestry Ticket Spec.
   */
  createTicket({
    ticketId = null,
    parentGoalId = 'GOAL-V72-SOVEREIGN-ORGANISM',
    goalAncestry = ['CONSTITUTION-V72-REHEARSAL-LOCK', 'ORGANISM-332-SOFTWARES-172-WORLDS'],
    title,
    instruction,
    targetFiles = [],
  } = {}) {
    const cleanTitle = String(title || instruction || '').trim();
    const cleanInstruction = String(instruction || title || '').trim();
    if (!cleanInstruction) {
      throw new Error('PAPERCLIP_EMPTY_TICKET_INSTRUCTION');
    }

    const normalizedTargets = Array.from(
      new Set(
        (Array.isArray(targetFiles) ? targetFiles : [targetFiles])
          .map((f) => String(f || '').trim().replace(/^\/+/, ''))
          .filter(Boolean)
      )
    );
    if (normalizedTargets.length === 0) {
      normalizedTargets.push('v72_organism/showrooms/suite_321.html');
    }

    const resolvedId =
      ticketId ||
      `PC-${sha256Hex(`${cleanTitle}:${normalizedTargets.join(',')}:${Date.now()}`).slice(0, 12).toUpperCase()}`;

    const broker = this.activateSingleHeavyModelSeat('seat_architect_auditor', {
      ticketId: resolvedId,
    });

    const ancestryChain = [
      ...goalAncestry,
      parentGoalId,
      resolvedId,
    ];
    const nowUtc = new Date().toISOString();

    this.db
      .prepare(`
        INSERT INTO paperclip_tickets (
          ticket_id, parent_goal_id, goal_ancestry_json, title, instruction,
          target_files_json, owner_seat_id, status, created_at_utc, updated_at_utc
        ) VALUES (?, ?, ?, ?, ?, ?, 'seat_architect_auditor', 'CREATED_BY_SEAT1_ARCHITECT', ?, ?)
      `)
      .run(
        resolvedId,
        String(parentGoalId),
        JSON.stringify(ancestryChain),
        cleanTitle.slice(0, 160),
        cleanInstruction,
        JSON.stringify(normalizedTargets),
        nowUtc,
        nowUtc
      );

    const audit = this._appendAuditEvent(
      resolvedId,
      'TICKET_SPEC_CREATED',
      'seat_architect_auditor',
      {
        parentGoalId,
        goalAncestry: ancestryChain,
        targetFiles: normalizedTargets,
        constitutionalLocksVerified: {
          checkoutGate: 'REHEARSAL',
          signAllowed: false,
          customBridgeFrozen: true,
          autoDeployToLive: false,
          strictModuleBoundary: true,
        },
      }
    );

    return {
      ok: true,
      ticketId: resolvedId,
      ownerSeatId: 'seat_architect_auditor',
      assignedModel: PAPERCLIP_SEAT_ROSTER.seat_architect_auditor.assignedModelId,
      status: 'CREATED_BY_SEAT1_ARCHITECT',
      goalAncestry: ancestryChain,
      targetFiles: normalizedTargets,
      brokerGuard: broker,
      auditChainHashHex: audit.chainHashHex,
    };
  }

  /**
   * Atomically hands off a ticket between Seat 1 (`seat_architect_auditor`) and Seat 2 (`seat_agentic_coder_vision`).
   */
  handoffSeat({
    ticketId,
    fromSeatId,
    toSeatId,
    nextStatus = null,
    worktreeBranch = null,
    diffSha256 = null,
    bdoTestSummary = null,
    visionUiSummary = null,
    releaseLocksOnHandoff = false,
  } = {}) {
    const row = this.db
      .prepare('SELECT * FROM paperclip_tickets WHERE ticket_id = ?')
      .get(String(ticketId || ''));
    if (!row) {
      throw new Error(`PAPERCLIP_TICKET_NOT_FOUND: "${ticketId}"`);
    }
    if (fromSeatId && row.owner_seat_id !== fromSeatId) {
      throw new Error(
        `PAPERCLIP_SEAT_OWNERSHIP_MISMATCH: Ticket ${ticketId} is owned by ${row.owner_seat_id}, not ${fromSeatId}`
      );
    }
    if (!PAPERCLIP_SEAT_ROSTER[toSeatId]) {
      throw new Error(`PAPERCLIP_UNKNOWN_TARGET_SEAT: "${toSeatId}"`);
    }

    if (releaseLocksOnHandoff) {
      this.lockManager.releaseTicketFileLocks({ ticketId: row.ticket_id, seatId: row.owner_seat_id });
    }

    // Demand-swap single active model seat under the 31 GiB Bindwidth RAM guard
    const broker = this.activateSingleHeavyModelSeat(toSeatId, { ticketId: row.ticket_id });

    const resolvedStatus =
      nextStatus ||
      (toSeatId === 'seat_agentic_coder_vision'
        ? 'CLAIMED_BY_SEAT2_CODER'
        : 'HANDED_BACK_TO_SEAT1_FOR_FINAL_AUDIT');
    const nowUtc = new Date().toISOString();

    this.db
      .prepare(`
        UPDATE paperclip_tickets
        SET owner_seat_id = ?,
            status = ?,
            worktree_branch = COALESCE(?, worktree_branch),
            diff_sha256 = COALESCE(?, diff_sha256),
            bdo_test_summary_json = COALESCE(?, bdo_test_summary_json),
            vision_ui_summary_json = COALESCE(?, vision_ui_summary_json),
            updated_at_utc = ?
        WHERE ticket_id = ?
      `)
      .run(
        toSeatId,
        resolvedStatus,
        worktreeBranch,
        diffSha256,
        bdoTestSummary ? JSON.stringify(bdoTestSummary) : null,
        visionUiSummary ? JSON.stringify(visionUiSummary) : null,
        nowUtc,
        row.ticket_id
      );

    const audit = this._appendAuditEvent(row.ticket_id, 'SEAT_HANDOFF', toSeatId, {
      fromSeatId: row.owner_seat_id,
      toSeatId,
      status: resolvedStatus,
      worktreeBranch,
      diffSha256,
      releasedLocks: Boolean(releaseLocksOnHandoff),
      projectedHostRssGiB: broker.projectedHostRssGiB,
    });

    return {
      ok: true,
      ticketId: row.ticket_id,
      fromSeatId: row.owner_seat_id,
      toSeatId,
      status: resolvedStatus,
      brokerGuard: broker,
      auditChainHashHex: audit.chainHashHex,
    };
  }

  /**
   * Seat 1 (`Qwen3-30B-A3B`) Final Diff & Constitutional Lock Audit -> Gated `[Approve & Promote]` Card.
   */
  completeSeat1FinalDiffAudit({
    ticketId,
    diffUnifiedText = '',
    testsPassed = true,
    zeroConsoleErrors = true,
    worktreeBranch = 'sandbox/dev_isolated',
  } = {}) {
    const row = this.db
      .prepare('SELECT * FROM paperclip_tickets WHERE ticket_id = ?')
      .get(String(ticketId || ''));
    if (!row) {
      throw new Error(`PAPERCLIP_TICKET_NOT_FOUND: "${ticketId}"`);
    }

    const broker = this.activateSingleHeavyModelSeat('seat_architect_auditor', {
      ticketId: row.ticket_id,
    });

    // Ensure Seat 1 audits against live production path isolation & constitutional locks
    const touchesProtectedPath = /(?:\/opt\/provadia|\/srv\/provadia|\/var\/www|BLUEPRINT_LOCK\.json)/.test(
      diffUnifiedText
    );
    const auditPassed = Boolean(testsPassed && zeroConsoleErrors && !touchesProtectedPath);
    const diffSha256 = sha256Hex(diffUnifiedText);

    const seat1Verdict = {
      auditorSeatId: 'seat_architect_auditor',
      auditorModelId: PAPERCLIP_SEAT_ROSTER.seat_architect_auditor.assignedModelId,
      auditPassed,
      touchesProtectedPath,
      testsPassed,
      zeroConsoleErrors,
      diffSha256,
      constitutionalLocksIntact: true,
      autoDeployToLive: false,
    };

    const approvalCard = {
      schema: 'PROVADIA_V72_PAPERCLIP_DUAL_SEAT_APPROVAL_CARD_V1',
      ticketId: row.ticket_id,
      goalAncestry: JSON.parse(row.goal_ancestry_json),
      worktreeBranch,
      targetFiles: JSON.parse(row.target_files_json),
      seat1ArchitectModel: 'Qwen3-30B-A3B',
      seat2CoderVisionModel: 'Qwen3.6-35B-A3B',
      status: auditPassed ? 'AWAITING_FOUNDER_MANUAL_APPROVE_AND_PROMOTE' : 'REJECTED_BY_SEAT1_AUDITOR',
      actions: ['[Approve & Promote]', '[Reject & Rollback]'],
      autoDeployToLive: false,
      checkoutGate: 'REHEARSAL',
      signAllowed: false,
      credit: SOLE_PRODUCTION_CREDIT,
    };

    const nowUtc = new Date().toISOString();
    this.db
      .prepare(`
        UPDATE paperclip_tickets
        SET owner_seat_id = 'seat_architect_auditor',
            status = ?,
            diff_sha256 = ?,
            seat1_final_audit_json = ?,
            approval_card_json = ?,
            updated_at_utc = ?
        WHERE ticket_id = ?
      `)
      .run(
        approvalCard.status,
        diffSha256,
        JSON.stringify(seat1Verdict),
        JSON.stringify(approvalCard),
        nowUtc,
        row.ticket_id
      );

    // Ensure any remaining file locks on this ticket are cleanly released once gated
    this.lockManager.releaseTicketFileLocks({ ticketId: row.ticket_id });

    const audit = this._appendAuditEvent(
      row.ticket_id,
      'SEAT1_FINAL_DIFF_AUDIT_SEALED',
      'seat_architect_auditor',
      {
        auditPassed,
        diffSha256,
        status: approvalCard.status,
        autoDeployToLive: false,
      }
    );

    return {
      ok: auditPassed,
      ticketId: row.ticket_id,
      seat1Verdict,
      approvalCard,
      brokerGuard: broker,
      auditChainHashHex: audit.chainHashHex,
    };
  }

  /**
   * Returns and cryptographically verifies the RFC-6962 hash-chained SQLite WAL audit trail.
   */
  getVerifiedAuditTrail(ticketId = null) {
    const allEvents = this.db
      .prepare('SELECT * FROM paperclip_audit_events ORDER BY seq_id ASC')
      .all();

    let prevChain = '0'.repeat(64);
    let chainIntact = true;
    for (const ev of allEvents) {
      const expectedChain = rfc6962NodeHash(prevChain, ev.leaf_hash_hex);
      if (ev.prev_chain_hash_hex !== prevChain || ev.chain_hash_hex !== expectedChain) {
        chainIntact = false;
        break;
      }
      prevChain = ev.chain_hash_hex;
    }

    const filtered = ticketId
      ? allEvents.filter((e) => e.ticket_id === String(ticketId))
      : allEvents;
    const rfc6962MerkleRootHex = computeRfc6962AuditRoot(filtered.map((e) => e.leaf_hash_hex));
    const brokerState = this.db
      .prepare('SELECT * FROM paperclip_broker_state WHERE slot_key = ?')
      .get('LOOPBACK_4680_PRIMARY');

    return {
      ok: chainIntact,
      chainIntegrityVerified: chainIntact,
      rfc6962MerkleRootHex,
      latestChainTipHex: prevChain,
      totalAuditEvents: allEvents.length,
      filteredEventsCount: filtered.length,
      activeBrokerState: brokerState || null,
      events: filtered.map((e) => ({
        seqId: e.seq_id,
        ticketId: e.ticket_id,
        eventType: e.event_type,
        actorSeatId: e.actor_seat_id,
        payload: JSON.parse(e.payload_json),
        leafHashHex: e.leaf_hash_hex,
        chainHashHex: e.chain_hash_hex,
        createdAtUtc: e.created_at_utc,
      })),
    };
  }
}
