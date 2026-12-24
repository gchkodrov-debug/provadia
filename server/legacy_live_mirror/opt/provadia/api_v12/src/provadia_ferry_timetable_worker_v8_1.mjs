/**
 * PROVADIA Guardian Corrections 049 (#2) & Waterfront Supplement A (§2)
 * End-to-End Isolated Ferry Timetable Background Worker (v8.1.0-rc1)
 *
 * Standalone executable OS background worker (`node src/provadia_ferry_timetable_worker_v8_1.mjs --once`)
 * AND importable ES module (`runFerryTimetableTick`, `rollbackTimetableToRevision`, `readFerryTimetableState`).
 *
 * Guarantees:
 *   - 100% portable path resolution derived from `import.meta.url` (zero hardcoded workstation paths).
 *   - One consistent canonical event identifier (`EVT-FERRY-TIMETABLE-049`) across source, both port boards,
 *     and one linked optional quest (`Q-184` + autonomous story-ledger instance).
 *   - Strict idempotency across replay AND full OS process restarts (0 duplicate updates, 0 duplicate rewards).
 *   - Honest fault handling: missing/disconnected source (`STALE_SOURCE_UNAVAILABLE`, `stale: true`),
 *     quota exhaustion (`QUOTA_EXHAUSTED_OFFLINE_HOLD`, zero paid fallback),
 *     access revocation (`ACCESS_REVOKED_EXCERPT_PURGED`, audit trail preserved),
 *     and non-destructive revision rollback (`rollbackTimetableToRevision`).
 *   - Strict boundary keeping fictional timetable/narrative data separate from real approvals & private ops.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { LivingAtlantisQuestEngine } from './provadia_autonomous_quest_engine.mjs';
import { PROVADIA_TRANSPORT_ROUTES } from './provadia_civilization_master_registry_v6.mjs';
import { createGoogleW26Adapter } from './adapters/google_w26_adapter.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_ROOT_DIR = path.resolve(__dirname, '..');
export const CANONICAL_FERRY_EVENT_ID = 'EVT-FERRY-TIMETABLE-049';
export const FERRY_SOURCE_FILENAME = 'w26_ferry_timetable_source.json';
export const WORKER_STATE_FILENAME = 'ferry_timetable_worker_state_v8_1.json';
export const PORT_BOARDS_FILENAME = 'ferry_port_boards_v8_1.json';
export const QUEST_LEDGER_FILENAME = 'ferry_quest_ledger_v8_1.json';

const WORKER_ID = 'PROVADIA-FERRY-TIMETABLE-WORKER-V8_1';
const NARRATIVE_BOUNDARY_LABEL = 'FICTIONAL_NARRATIVE_TIMETABLE_SEPARATE_FROM_REAL_APPROVALS_AND_PRIVATE_OPS';

function sha256(val) {
  return crypto.createHash('sha256').update(typeof val === 'string' ? val : JSON.stringify(val)).digest('hex');
}

function loadJsonSafe(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return fallback;
  }
}

function saveJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
}

function loadCanonicalQ184(rootDir) {
  const authoredPath = path.join(rootDir, 'out', 'provadia_v8_1', 'data', 'authored_290_quests_v4.json');
  const authoredData = loadJsonSafe(authoredPath, null);
  if (authoredData && Array.isArray(authoredData.quests)) {
    const found = authoredData.quests.find((q) => q.questId === 'Q-184');
    if (found) {
      return {
        questId: found.questId,
        worldCode: found.worldCode,
        stableId: found.stableId,
        canonicalInstitution: found.canonicalInstitution,
        canonicalPortrait: found.canonicalPortrait,
        title: found.title,
        description: found.description,
        epistemicLabel: found.epistemicLabel || 'LEGEND_FICTION',
        accessibilityAlternative: found.accessibilityAlternative,
        loadedFromAuthored290: true,
      };
    }
  }
  return {
    questId: 'Q-184',
    worldCode: 'W19',
    stableId: 'INST_W19_GLOBAL_MERCHANT_ALLIANCE',
    canonicalInstitution: 'Global Merchant Alliance',
    canonicalPortrait: 'The Covenant Hem',
    title: 'Free Door at Registration',
    description: 'Audit the Registration Chamber intake flow to verify a newcomer with $0, 0 coins, and 0 NFTs receives full ambassador onboarding without upsell walls.',
    epistemicLabel: 'LEGEND_FICTION',
    accessibilityAlternative: 'Full keyboard/text & solo deterministic resolution supported.',
    loadedFromAuthored290: false,
  };
}

function defaultWorkerState() {
  return {
    schemaVersion: '8.1.0-rc1',
    workerId: WORKER_ID,
    canonicalEventId: CANONICAL_FERRY_EVENT_ID,
    narrativeBoundary: NARRATIVE_BOUNDARY_LABEL,
    realApprovalsModified: false,
    privateOperationsExposed: false,
    ticksExecuted: 0,
    updateCount: 0,
    duplicateUpdatesPrevented: 0,
    duplicateRewardsPrevented: 0,
    activeRevision: null,
    lastProcessedIdempotencyKey: null,
    lastProcessedEventId: null,
    lastKnownGoodSourceUtc: null,
    seenIdempotencyKeys: [],
    rewardGrantsByEventId: {},
    revisionHistory: [],
    auditTrail: [],
    pidHistory: [],
  };
}

function defaultPortBoardsState() {
  return {
    schemaVersion: '8.1.0-rc1',
    eventId: CANONICAL_FERRY_EVENT_ID,
    activeRevision: null,
    status: 'UNINITIALIZED',
    stale: false,
    excerptPurged: false,
    sourceMode: 'simulated',
    narrativeBoundary: NARRATIVE_BOUNDARY_LABEL,
    realApprovalsModified: false,
    privateMaterialStripped: true,
    lastTickUtc: null,
    lastKnownGoodUtc: null,
    updateCount: 0,
    duplicateUpdatesPrevented: 0,
    duplicateRewardsPrevented: 0,
    portBoards: {
      CITY_01_ATLANTIS: {
        cityId: 'CITY_01_ATLANTIS',
        cityName: 'ATLANTIS',
        gateId: 'ATL_GATE_EAST',
        routeId: 'TR-01',
        destinationCityId: 'CITY_02_AURELIA',
        destinationGateId: 'AUR_GATE_WEST',
        eventId: CANONICAL_FERRY_EVENT_ID,
        revisionId: null,
        departureTime: null,
        vehicleName: 'Orichalcum Sovereign Galleon',
        boardStatus: 'UNINITIALIZED',
        stale: false,
        excerptPurged: false,
        timetableExcerpt: null,
        sourceMode: 'simulated',
        updatedAtUtc: null,
      },
      CITY_02_AURELIA: {
        cityId: 'CITY_02_AURELIA',
        cityName: 'AURELIA',
        gateId: 'AUR_GATE_WEST',
        routeId: 'TR-01',
        returnRouteId: 'TR-02',
        originCityId: 'CITY_01_ATLANTIS',
        originGateId: 'ATL_GATE_EAST',
        eventId: CANONICAL_FERRY_EVENT_ID,
        revisionId: null,
        departureTime: null,
        vehicleName: 'Orichalcum Sovereign Galleon',
        boardStatus: 'UNINITIALIZED',
        stale: false,
        excerptPurged: false,
        timetableExcerpt: null,
        sourceMode: 'simulated',
        updatedAtUtc: null,
      },
    },
    linkedOptionalQuest: null,
  };
}

function appendAudit(workerState, entry) {
  workerState.auditTrail.push({
    auditId: `AUD-${sha256(`${entry.action}:${entry.timestampUtc}:${workerState.auditTrail.length}`).slice(0, 10).toUpperCase()}`,
    pid: process.pid,
    ...entry,
  });
}

/**
 * Helper to build a valid fictional W26 ferry timetable source document.
 * Strictly separated from real approvals and private operations.
 */
export function createFictionalW26FerrySourceFixture(overrides = {}) {
  const tr01 = PROVADIA_TRANSPORT_ROUTES.find((r) => r.routeId === 'TR-01') || {
    routeId: 'TR-01',
    vehicleName: 'Orichalcum Sovereign Galleon',
    fromCityId: 'CITY_01_ATLANTIS',
    toCityId: 'CITY_02_AURELIA',
    departureGate: 'ATL_GATE_EAST',
    arrivalGate: 'AUR_GATE_WEST',
  };
  return {
    schemaVersion: '8.1.0-rc1',
    eventId: CANONICAL_FERRY_EVENT_ID,
    revisionId: 'REV-01',
    routeId: tr01.routeId,
    returnRouteId: 'TR-02',
    vehicleName: tr01.vehicleName,
    fromCityId: tr01.fromCityId,
    toCityId: tr01.toCityId,
    departureGate: tr01.departureGate,
    arrivalGate: tr01.arrivalGate,
    departureTime: '18:30 ATLANTIS-TIME',
    arrivalEstimate: '18:54 AURELIA-TIME',
    sourceMode: 'simulated',
    permissionState: 'APPROVED_COLLECTION_READONLY',
    clearanceStatus: 'CLEARED_FICTIONAL_TIMETABLE_CHANGE',
    w26Chamber: 'W26-CH1-ETERNAL-MEMORY',
    w26DriveFileId: 'SIM-W26-FERRY-TIMETABLE-049',
    narrativeBoundary: NARRATIVE_BOUNDARY_LABEL,
    realApprovalRecord: false,
    privateOperatorNote: 'INTERNAL_FICTIONAL_TEST_NOTE_MUST_BE_STRIPPED_FROM_PUBLIC_BOARDS',
    clearedSummary: 'Atlantis East Gate (ATL_GATE_EAST) <-> Aurelia West Gate (AUR_GATE_WEST) TR-01 departure scheduled at 18:30 ATLANTIS-TIME (simulated W26 timetable).',
    questId: 'Q-184',
    updatedAtUtc: new Date().toISOString(),
    ...overrides,
  };
}

/**
 * Writes a versioned fictional W26 ferry timetable source file into `stateDir`.
 */
export function writeFictionalW26FerrySource(stateDir, overrides = {}) {
  fs.mkdirSync(stateDir, { recursive: true });
  const sourcePath = path.join(stateDir, FERRY_SOURCE_FILENAME);
  const fixture = createFictionalW26FerrySourceFixture(overrides);
  saveJsonAtomic(sourcePath, fixture);
  return { sourcePath, fixture };
}

/**
 * Reads current persisted worker state and port boards without mutating disk.
 */
export function readFerryTimetableState(stateDir = path.join(DEFAULT_ROOT_DIR, 'state')) {
  const workerStatePath = path.join(stateDir, WORKER_STATE_FILENAME);
  const portBoardsPath = path.join(stateDir, PORT_BOARDS_FILENAME);
  const sourcePath = path.join(stateDir, FERRY_SOURCE_FILENAME);
  const questLedgerPath = path.join(stateDir, QUEST_LEDGER_FILENAME);
  return {
    stateDir,
    sourceExists: fs.existsSync(sourcePath),
    workerStateExists: fs.existsSync(workerStatePath),
    portBoardsExists: fs.existsSync(portBoardsPath),
    questLedgerExists: fs.existsSync(questLedgerPath),
    workerState: loadJsonSafe(workerStatePath, null),
    portBoardsState: loadJsonSafe(portBoardsPath, null),
  };
}

/**
 * Executes ONE deterministic, idempotent ferry timetable worker tick.
 * Safe to invoke programmatically OR from a standalone OS process (`node ... --once`).
 */
export function runFerryTimetableTick({
  rootDir = DEFAULT_ROOT_DIR,
  stateDir = null,
  simulateQuotaExhausted = false,
  simulateRevoked = false,
  mode = 'IMPORTED_MODULE_TICK',
} = {}) {
  const resolvedRoot = path.resolve(rootDir || DEFAULT_ROOT_DIR);
  const resolvedStateDir = path.resolve(stateDir || path.join(resolvedRoot, 'state'));
  fs.mkdirSync(resolvedStateDir, { recursive: true });

  const sourcePath = path.join(resolvedStateDir, FERRY_SOURCE_FILENAME);
  const workerStatePath = path.join(resolvedStateDir, WORKER_STATE_FILENAME);
  const portBoardsPath = path.join(resolvedStateDir, PORT_BOARDS_FILENAME);
  const questLedgerPath = path.join(resolvedStateDir, QUEST_LEDGER_FILENAME);

  const now = new Date().toISOString();
  const workerState = loadJsonSafe(workerStatePath, defaultWorkerState());
  const boardsState = loadJsonSafe(portBoardsPath, defaultPortBoardsState());

  workerState.ticksExecuted += 1;
  workerState.pidHistory.push({ pid: process.pid, tick: workerState.ticksExecuted, mode, timestampUtc: now });
  if (workerState.pidHistory.length > 40) workerState.pidHistory = workerState.pidHistory.slice(-40);
  boardsState.lastTickUtc = now;

  // FAULT MODE 1: Quota exhausted -> offline hold with ZERO paid fallback!
  if (simulateQuotaExhausted) {
    boardsState.status = 'QUOTA_EXHAUSTED_OFFLINE_HOLD';
    boardsState.stale = true;
    boardsState.portBoards.CITY_01_ATLANTIS.stale = true;
    boardsState.portBoards.CITY_01_ATLANTIS.boardStatus = 'QUOTA_EXHAUSTED_OFFLINE_HOLD';
    boardsState.portBoards.CITY_02_AURELIA.stale = true;
    boardsState.portBoards.CITY_02_AURELIA.boardStatus = 'QUOTA_EXHAUSTED_OFFLINE_HOLD';
    appendAudit(workerState, {
      action: 'QUOTA_EXHAUSTED_OFFLINE_HOLD',
      eventId: boardsState.eventId,
      revisionId: workerState.activeRevision,
      paidFallbackTriggered: false,
      estimatedCostUsd: 0,
      timestampUtc: now,
      note: 'Free quota exhausted (simulated); held offline with zero paid fallback and preserved last-known port boards.',
    });
    saveJsonAtomic(workerStatePath, workerState);
    saveJsonAtomic(portBoardsPath, boardsState);
    return {
      ok: true,
      status: 'QUOTA_EXHAUSTED_OFFLINE_HOLD',
      eventId: boardsState.eventId,
      activeRevision: workerState.activeRevision,
      stale: true,
      paidFallbackTriggered: false,
      estimatedCostUsd: 0,
      liveExternalCallsMade: 0,
      updateCount: workerState.updateCount,
      duplicateUpdates: 0,
      duplicateRewards: 0,
      portBoards: boardsState.portBoards,
      linkedOptionalQuest: boardsState.linkedOptionalQuest,
      auditTrailCount: workerState.auditTrail.length,
      workerPid: process.pid,
    };
  }

  // FAULT MODE 2: Access revoked -> purge timetable excerpt from both boards while preserving audit trail & revision history!
  const rawSourcePeek = loadJsonSafe(sourcePath, null);
  const sourceMarksRevoked = Boolean(rawSourcePeek && String(rawSourcePeek.permissionState || '').toUpperCase() === 'REVOKED');
  if (simulateRevoked || sourceMarksRevoked) {
    const w26 = createGoogleW26Adapter();
    const w26Revoke = w26.ingestSyntheticDriveEvent({
      sourceMode: 'simulated',
      eventId: `${CANONICAL_FERRY_EVENT_ID}-REVOKE-${workerState.ticksExecuted}`,
      fileId: rawSourcePeek?.w26DriveFileId || 'SIM-W26-FERRY-TIMETABLE-049',
      title: 'W26 Fictional Ferry Timetable',
      revisionId: `${workerState.activeRevision || 'REV-00'}-REVOKED`,
      permissionState: 'REVOKED',
      updatedAtIso: now,
    });

    boardsState.status = 'ACCESS_REVOKED_EXCERPT_PURGED';
    boardsState.stale = true;
    boardsState.excerptPurged = true;
    for (const cityKey of ['CITY_01_ATLANTIS', 'CITY_02_AURELIA']) {
      boardsState.portBoards[cityKey].departureTime = null;
      boardsState.portBoards[cityKey].timetableExcerpt = null;
      boardsState.portBoards[cityKey].excerptPurged = true;
      boardsState.portBoards[cityKey].stale = true;
      boardsState.portBoards[cityKey].boardStatus = 'ACCESS_REVOKED_EXCERPT_PURGED';
      boardsState.portBoards[cityKey].updatedAtUtc = now;
    }
    if (boardsState.linkedOptionalQuest) {
      boardsState.linkedOptionalQuest = {
        ...boardsState.linkedOptionalQuest,
        departureTime: null,
        timetableExcerptPurged: true,
        questBoardStatus: 'ACCESS_REVOKED_EXCERPT_PURGED',
      };
    }

    appendAudit(workerState, {
      action: 'ACCESS_REVOKED_EXCERPT_PURGED',
      eventId: boardsState.eventId,
      previousRevision: workerState.activeRevision,
      excerptPurged: true,
      auditTrailPreserved: true,
      revisionHistoryPreserved: true,
      w26RevocationVerified: Boolean(w26Revoke.revoked),
      timestampUtc: now,
      note: 'Custodian access revoked; timetable excerpts purged from both port boards while preserving immutable audit trail and revision history.',
    });
    saveJsonAtomic(workerStatePath, workerState);
    saveJsonAtomic(portBoardsPath, boardsState);
    return {
      ok: true,
      status: 'ACCESS_REVOKED_EXCERPT_PURGED',
      eventId: boardsState.eventId,
      activeRevision: workerState.activeRevision,
      stale: true,
      revoked: true,
      excerptPurged: true,
      auditTrailPreserved: true,
      revisionHistoryPreserved: true,
      auditTrailCount: workerState.auditTrail.length,
      revisionHistoryCount: workerState.revisionHistory.length,
      liveExternalCallsMade: 0,
      updateCount: workerState.updateCount,
      duplicateUpdates: 0,
      duplicateRewards: 0,
      portBoards: boardsState.portBoards,
      linkedOptionalQuest: boardsState.linkedOptionalQuest,
      workerPid: process.pid,
    };
  }

  // FAULT MODE 3: Missing / disconnected source file -> preserve last-known boards & mark stale: true!
  if (!fs.existsSync(sourcePath) || !rawSourcePeek) {
    boardsState.status = 'STALE_SOURCE_UNAVAILABLE';
    boardsState.stale = true;
    boardsState.portBoards.CITY_01_ATLANTIS.stale = true;
    boardsState.portBoards.CITY_01_ATLANTIS.boardStatus = 'STALE_SOURCE_UNAVAILABLE';
    boardsState.portBoards.CITY_02_AURELIA.stale = true;
    boardsState.portBoards.CITY_02_AURELIA.boardStatus = 'STALE_SOURCE_UNAVAILABLE';
    appendAudit(workerState, {
      action: 'STALE_SOURCE_UNAVAILABLE',
      eventId: boardsState.eventId,
      activeRevision: workerState.activeRevision,
      lastKnownGoodSourceUtc: workerState.lastKnownGoodSourceUtc,
      timestampUtc: now,
      note: `Source file ${FERRY_SOURCE_FILENAME} is unavailable or unreadable; preserving last-known port boards honestly with stale=true.`,
    });
    saveJsonAtomic(workerStatePath, workerState);
    saveJsonAtomic(portBoardsPath, boardsState);
    return {
      ok: true,
      status: 'STALE_SOURCE_UNAVAILABLE',
      eventId: boardsState.eventId,
      activeRevision: workerState.activeRevision,
      stale: true,
      lastKnownGoodSourceUtc: workerState.lastKnownGoodSourceUtc,
      liveExternalCallsMade: 0,
      updateCount: workerState.updateCount,
      duplicateUpdates: 0,
      duplicateRewards: 0,
      portBoards: boardsState.portBoards,
      linkedOptionalQuest: boardsState.linkedOptionalQuest,
      auditTrailCount: workerState.auditTrail.length,
      workerPid: process.pid,
    };
  }

  const src = rawSourcePeek;
  // Enforce simulated/cleared narrative boundary (block live unapproved external feeds)
  if (src.sourceMode !== 'simulated') {
    appendAudit(workerState, {
      action: 'REJECTED_NON_SIMULATED_EXTERNAL_SOURCE',
      eventId: src.eventId || CANONICAL_FERRY_EVENT_ID,
      timestampUtc: now,
      note: 'Only cleared simulated W26 timetable fixtures are permitted under Order 049 zero-external-call rules.',
    });
    saveJsonAtomic(workerStatePath, workerState);
    return {
      ok: false,
      status: 'REJECTED_EXTERNAL_SOURCE_DISABLED',
      reason: 'Live external W26 sources are disabled by default; sourceMode must be "simulated".',
      liveExternalCallsMade: 0,
    };
  }

  const eventId = src.eventId || CANONICAL_FERRY_EVENT_ID;
  const revisionId = String(src.revisionId || 'REV-01');
  const routeId = src.routeId || 'TR-01';
  const returnRouteId = src.returnRouteId || 'TR-02';
  const departureGate = src.departureGate || 'ATL_GATE_EAST';
  const arrivalGate = src.arrivalGate || 'AUR_GATE_WEST';
  const departureTime = src.departureTime || '18:30 ATLANTIS-TIME';
  const arrivalEstimate = src.arrivalEstimate || '18:54 AURELIA-TIME';
  const vehicleName = src.vehicleName || 'Orichalcum Sovereign Galleon';
  const clearedSummary = src.clearedSummary || `${routeId}: ${departureGate} <-> ${arrivalGate} departs ${departureTime} (simulated).`;

  // Verify route consistency against master registry (TR-01: ATL_GATE_EAST -> AUR_GATE_WEST)
  const registeredRoute = PROVADIA_TRANSPORT_ROUTES.find((r) => r.routeId === routeId);
  const routeRegistryMatch = Boolean(
    registeredRoute &&
    registeredRoute.departureGate === departureGate &&
    registeredRoute.arrivalGate === arrivalGate &&
    registeredRoute.fromCityId === 'CITY_01_ATLANTIS' &&
    registeredRoute.toCityId === 'CITY_02_AURELIA'
  );

  // Sanitize via Google W26 adapter so privateOperatorNote is provably stripped
  const w26 = createGoogleW26Adapter();
  const w26Ingest = w26.ingestSyntheticDriveEvent({
    sourceMode: 'simulated',
    eventId,
    fileId: src.w26DriveFileId || 'SIM-W26-FERRY-TIMETABLE-049',
    title: `W26 Fictional Ferry Timetable (${routeId})`,
    revisionId,
    permissionState: src.permissionState || 'APPROVED_COLLECTION_READONLY',
    privateExcerpt: src.privateOperatorNote || '[REDACTED_PRIVATE_OP_NOTE]',
    clearedPublicSummary: clearedSummary,
    updatedAtIso: src.updatedAtUtc || now,
  });

  // Compute deterministic content-addressed idempotency key (independent of updatedAtUtc clock jitter)
  const idempotencyKey = `${eventId}::${revisionId}::${sha256({
    eventId,
    revisionId,
    routeId,
    departureGate,
    arrivalGate,
    departureTime,
    arrivalEstimate,
    vehicleName,
    sourceMode: src.sourceMode,
    clearedSummary,
  }).slice(0, 16)}`;

  const alreadySeen = workerState.seenIdempotencyKeys.includes(idempotencyKey);
  const needsRecoveryFromFault = Boolean(
    boardsState.stale ||
    boardsState.excerptPurged ||
    boardsState.status === 'STALE_SOURCE_UNAVAILABLE' ||
    boardsState.status === 'QUOTA_EXHAUSTED_OFFLINE_HOLD' ||
    boardsState.status === 'ACCESS_REVOKED_EXCERPT_PURGED'
  );

  // Build synchronized twin port boards (exact same departureTime & eventId on BOTH shores!)
  const buildSyncedBoards = (appliedAtUtc) => ({
    CITY_01_ATLANTIS: {
      cityId: 'CITY_01_ATLANTIS',
      cityName: 'ATLANTIS',
      gateId: departureGate,
      routeId,
      destinationCityId: 'CITY_02_AURELIA',
      destinationGateId: arrivalGate,
      eventId,
      revisionId,
      departureTime,
      arrivalEstimate,
      vehicleName,
      boardStatus: 'CLEARED_TIMETABLE_ACTIVE',
      stale: false,
      excerptPurged: false,
      timetableExcerpt: clearedSummary,
      sourceMode: 'simulated',
      w26DigestSha256: w26Ingest.publicView?.digestSha256 || sha256(clearedSummary),
      privateMaterialStripped: true,
      routeRegistryVerified: routeRegistryMatch,
      updatedAtUtc: appliedAtUtc,
    },
    CITY_02_AURELIA: {
      cityId: 'CITY_02_AURELIA',
      cityName: 'AURELIA',
      gateId: arrivalGate,
      routeId,
      returnRouteId,
      originCityId: 'CITY_01_ATLANTIS',
      originGateId: departureGate,
      eventId,
      revisionId,
      departureTime,
      arrivalEstimate,
      vehicleName,
      boardStatus: 'CLEARED_TIMETABLE_ACTIVE',
      stale: false,
      excerptPurged: false,
      timetableExcerpt: clearedSummary,
      sourceMode: 'simulated',
      w26DigestSha256: w26Ingest.publicView?.digestSha256 || sha256(clearedSummary),
      privateMaterialStripped: true,
      routeRegistryVerified: routeRegistryMatch,
      updatedAtUtc: appliedAtUtc,
    },
  });

  // CASE A: Exact idempotent replay (already active, healthy, same idempotencyKey) -> 0 duplicate updates, 0 duplicate rewards!
  if (alreadySeen && workerState.activeRevision === revisionId && !needsRecoveryFromFault) {
    workerState.duplicateUpdatesPrevented += 1;
    workerState.duplicateRewardsPrevented += 1;
    boardsState.duplicateUpdatesPrevented = workerState.duplicateUpdatesPrevented;
    boardsState.duplicateRewardsPrevented = workerState.duplicateRewardsPrevented;
    appendAudit(workerState, {
      action: 'IDEMPOTENT_REPLAY_NOOP',
      eventId,
      revisionId,
      idempotencyKey,
      duplicateUpdates: 0,
      duplicateRewards: 0,
      timestampUtc: now,
      note: 'Replay/restart detected identical cleared timetable revision; 0 duplicate board updates and 0 duplicate rewards emitted.',
    });
    saveJsonAtomic(workerStatePath, workerState);
    saveJsonAtomic(portBoardsPath, boardsState);
    const existingReward = workerState.rewardGrantsByEventId[eventId] || { rewardCount: 0 };
    return {
      ok: true,
      status: 'IDEMPOTENT_REPLAY_NOOP',
      eventId,
      revisionId,
      idempotencyKey,
      deduplicated: true,
      stale: false,
      duplicateUpdates: 0,
      duplicateRewards: 0,
      updateCount: workerState.updateCount,
      rewardCount: existingReward.rewardCount,
      liveExternalCallsMade: 0,
      bothShoresSynchronized:
        boardsState.portBoards.CITY_01_ATLANTIS.departureTime === boardsState.portBoards.CITY_02_AURELIA.departureTime &&
        boardsState.portBoards.CITY_01_ATLANTIS.eventId === boardsState.portBoards.CITY_02_AURELIA.eventId,
      portBoards: boardsState.portBoards,
      linkedOptionalQuest: boardsState.linkedOptionalQuest,
      workerPid: process.pid,
    };
  }

  // CASE B: Recovery from stale / quota-hold / revoked with already-seen revision (restore without duplicate update or reward!)
  if (alreadySeen && needsRecoveryFromFault) {
    const recoveredBoards = buildSyncedBoards(now);
    boardsState.eventId = eventId;
    boardsState.activeRevision = revisionId;
    boardsState.status = 'RECOVERED_CLEARED_ACTIVE';
    boardsState.stale = false;
    boardsState.excerptPurged = false;
    boardsState.lastKnownGoodUtc = now;
    boardsState.portBoards = recoveredBoards;
    if (boardsState.linkedOptionalQuest) {
      boardsState.linkedOptionalQuest = {
        ...boardsState.linkedOptionalQuest,
        departureTime,
        revisionId,
        timetableExcerptPurged: false,
        questBoardStatus: 'ACTIVE_OPTIONAL',
      };
    }
    workerState.activeRevision = revisionId;
    workerState.lastKnownGoodSourceUtc = src.updatedAtUtc || now;
    appendAudit(workerState, {
      action: 'RECOVERED_FROM_FAULT_IDEMPOTENT',
      eventId,
      revisionId,
      idempotencyKey,
      duplicateUpdates: 0,
      duplicateRewards: 0,
      timestampUtc: now,
      note: 'Cleared source restored after fault; both port boards recovered cleanly without duplicate updates or duplicate rewards.',
    });
    saveJsonAtomic(workerStatePath, workerState);
    saveJsonAtomic(portBoardsPath, boardsState);
    const existingReward = workerState.rewardGrantsByEventId[eventId] || { rewardCount: 0 };
    return {
      ok: true,
      status: 'RECOVERED_CLEARED_ACTIVE',
      eventId,
      revisionId,
      idempotencyKey,
      recovered: true,
      deduplicated: true,
      stale: false,
      duplicateUpdates: 0,
      duplicateRewards: 0,
      updateCount: workerState.updateCount,
      rewardCount: existingReward.rewardCount,
      liveExternalCallsMade: 0,
      bothShoresSynchronized: true,
      portBoards: boardsState.portBoards,
      linkedOptionalQuest: boardsState.linkedOptionalQuest,
      workerPid: process.pid,
    };
  }

  // CASE C: New cleared timetable revision -> update BOTH port boards + ONE real optional quest (max 1 reward per eventId!)
  const syncedBoards = buildSyncedBoards(now);
  const q184 = loadCanonicalQ184(resolvedRoot);

  // Exercise real LivingAtlantisQuestEngine in isolated story ledger (strictly separate from operational truth!)
  const questEngine = new LivingAtlantisQuestEngine(questLedgerPath);
  const harborCitizenId = 'citizen_ferry_watcher_049';
  questEngine.ensureCitizen(harborCitizenId, {
    displayName: 'Harbor Wayfarer (Fictional Test Citizen)',
    professionId: 'PROF-03',
    affinityTags: ['civic_chronicle'],
  });
  questEngine.recordWorldEvent({
    eventId,
    source: 'W26_SIMULATED_FERRY_TIMETABLE_WORKER',
    title: `Ferry Timetable ${revisionId}: ${departureGate} <-> ${arrivalGate} at ${departureTime}`,
    isVerifiedRealMilestone: false,
    timestampUtc: now,
  });

  // Reuse existing linked generated quest for this eventId if already created (enforce ONE optional quest per event!)
  const existingRewardRecord = workerState.rewardGrantsByEventId[eventId] || null;
  let generatedInstanceId = existingRewardRecord?.generatedQuestInstanceId || null;
  let generatedTemplateId = existingRewardRecord?.generatedTemplateId || null;
  if (!generatedInstanceId) {
    const proposed = questEngine.proposeAutonomousQuest(harborCitizenId, {
      eventId,
      providerStatus: 'OFFLINE_ZERO_KEY',
    });
    generatedInstanceId = proposed.quest?.instanceId || `GEN-FERRY-${sha256(eventId).slice(0, 10).toUpperCase()}`;
    generatedTemplateId = proposed.quest?.templateId || 'TPL_CIVIC_ARCHIVE_DISPUTE';
  }

  // Enforce strictly AT MOST ONE reward per eventId across all revisions, replays, and restarts!
  let duplicateRewards = 0;
  if (!existingRewardRecord) {
    workerState.rewardGrantsByEventId[eventId] = {
      eventId,
      rewardId: `RWD-${sha256(eventId).slice(0, 10).toUpperCase()}`,
      rewardTitle: 'Soulbound Harbor Crossing Chronicle Stamp (Non-Monetary, Max 1)',
      rewardCount: 1,
      maxRewardsPerEvent: 1,
      grantedAtUtc: now,
      grantedOnRevision: revisionId,
      authoredQuestId: q184.questId,
      generatedQuestInstanceId: generatedInstanceId,
      generatedTemplateId,
      monetaryValueUsd: 0,
    };
  } else {
    workerState.duplicateRewardsPrevented += 1;
    duplicateRewards = 0; // 0 duplicate rewards emitted!
  }

  const rewardInfo = workerState.rewardGrantsByEventId[eventId];

  const linkedOptionalQuest = {
    eventId,
    revisionId,
    authoredQuestId: q184.questId,
    worldCode: q184.worldCode,
    canonicalInstitution: q184.canonicalInstitution,
    canonicalPortrait: q184.canonicalPortrait,
    title: q184.title,
    description: q184.description,
    generatedQuestInstanceId: generatedInstanceId,
    generatedTemplateId,
    routeId,
    departureGate,
    arrivalGate,
    departureTime,
    optionalOnly: true,
    requiredForServiceAccess: false,
    gatesCoreService: false,
    writesOperationalTruth: false,
    sourceMode: 'simulated',
    epistemicLabel: 'LEGEND_FICTION',
    rewardId: rewardInfo.rewardId,
    rewardTitle: rewardInfo.rewardTitle,
    rewardCount: rewardInfo.rewardCount,
    maxRewardsPerEvent: 1,
    questBoardStatus: 'ACTIVE_OPTIONAL',
    timetableExcerptPurged: false,
    updatedAtUtc: now,
  };

  workerState.seenIdempotencyKeys.push(idempotencyKey);
  workerState.activeRevision = revisionId;
  workerState.lastProcessedIdempotencyKey = idempotencyKey;
  workerState.lastProcessedEventId = eventId;
  workerState.lastKnownGoodSourceUtc = src.updatedAtUtc || now;
  workerState.updateCount += 1;

  // Record immutable revision snapshot so rollbackTimetableToRevision can restore cleanly without deleting history!
  workerState.revisionHistory.push({
    revisionId,
    eventId,
    idempotencyKey,
    routeId,
    departureGate,
    arrivalGate,
    departureTime,
    arrivalEstimate,
    vehicleName,
    clearedSummary,
    appliedAtUtc: now,
    portBoardsSnapshot: JSON.parse(JSON.stringify(syncedBoards)),
    linkedOptionalQuestSnapshot: JSON.parse(JSON.stringify(linkedOptionalQuest)),
  });

  boardsState.eventId = eventId;
  boardsState.activeRevision = revisionId;
  boardsState.status = 'PROCESSED_TIMETABLE_REVISION';
  boardsState.stale = false;
  boardsState.excerptPurged = false;
  boardsState.sourceMode = 'simulated';
  boardsState.lastKnownGoodUtc = now;
  boardsState.updateCount = workerState.updateCount;
  boardsState.duplicateUpdatesPrevented = workerState.duplicateUpdatesPrevented;
  boardsState.duplicateRewardsPrevented = workerState.duplicateRewardsPrevented;
  boardsState.portBoards = syncedBoards;
  boardsState.linkedOptionalQuest = linkedOptionalQuest;

  // Verify zero leakage of privateOperatorNote into public port boards
  const publicBlob = JSON.stringify(boardsState);
  const privateNoteLeaked = Boolean(src.privateOperatorNote && publicBlob.includes(src.privateOperatorNote));
  boardsState.privateMaterialStripped = !privateNoteLeaked;

  appendAudit(workerState, {
    action: 'PROCESSED_TIMETABLE_REVISION',
    eventId,
    revisionId,
    idempotencyKey,
    departureTime,
    updateCount: workerState.updateCount,
    rewardCount: rewardInfo.rewardCount,
    privateNoteLeaked,
    timestampUtc: now,
    note: `Updated both CITY_01_ATLANTIS and CITY_02_AURELIA port boards and optional quest ${q184.questId} to ${departureTime} (${eventId}).`,
  });

  saveJsonAtomic(workerStatePath, workerState);
  saveJsonAtomic(portBoardsPath, boardsState);

  return {
    ok: true,
    status: 'PROCESSED_TIMETABLE_REVISION',
    eventId,
    revisionId,
    idempotencyKey,
    deduplicated: false,
    stale: false,
    sourceMode: 'simulated',
    narrativeBoundary: NARRATIVE_BOUNDARY_LABEL,
    realApprovalsModified: false,
    privateNoteLeaked,
    routeRegistryVerified: routeRegistryMatch,
    bothShoresSynchronized:
      syncedBoards.CITY_01_ATLANTIS.departureTime === syncedBoards.CITY_02_AURELIA.departureTime &&
      syncedBoards.CITY_01_ATLANTIS.eventId === syncedBoards.CITY_02_AURELIA.eventId &&
      linkedOptionalQuest.departureTime === syncedBoards.CITY_01_ATLANTIS.departureTime &&
      linkedOptionalQuest.eventId === eventId,
    updateCount: workerState.updateCount,
    duplicateUpdates: 0,
    duplicateRewards,
    rewardCount: rewardInfo.rewardCount,
    liveExternalCallsMade: 0,
    portBoards: syncedBoards,
    linkedOptionalQuest,
    revisionHistoryCount: workerState.revisionHistory.length,
    auditTrailCount: workerState.auditTrail.length,
    workerPid: process.pid,
  };
}

/**
 * Non-destructive rollback to a prior revision recorded in `revisionHistory`.
 * Restores both port boards and linked optional quest cleanly WITHOUT deleting any revision history or audit trail!
 */
export function rollbackTimetableToRevision(stateDir, targetRev) {
  const resolvedStateDir = path.resolve(stateDir || path.join(DEFAULT_ROOT_DIR, 'state'));
  const workerStatePath = path.join(resolvedStateDir, WORKER_STATE_FILENAME);
  const portBoardsPath = path.join(resolvedStateDir, PORT_BOARDS_FILENAME);

  const workerState = loadJsonSafe(workerStatePath, null);
  const boardsState = loadJsonSafe(portBoardsPath, null);
  if (!workerState || !boardsState) {
    return {
      ok: false,
      status: 'WORKER_STATE_NOT_FOUND',
      targetRevision: targetRev,
      revisionHistoryPreserved: true,
    };
  }

  const targetSnapshot = [...workerState.revisionHistory]
    .reverse()
    .find((entry) => entry.revisionId === targetRev);

  if (!targetSnapshot) {
    return {
      ok: false,
      status: 'REVISION_NOT_FOUND',
      targetRevision: targetRev,
      availableRevisions: workerState.revisionHistory.map((r) => r.revisionId),
      revisionHistoryPreserved: true,
    };
  }

  const now = new Date().toISOString();
  const previousRevision = workerState.activeRevision;
  const restoredBoards = JSON.parse(JSON.stringify(targetSnapshot.portBoardsSnapshot));
  const restoredQuest = JSON.parse(JSON.stringify(targetSnapshot.linkedOptionalQuestSnapshot));

  for (const cityKey of ['CITY_01_ATLANTIS', 'CITY_02_AURELIA']) {
    restoredBoards[cityKey].stale = false;
    restoredBoards[cityKey].excerptPurged = false;
    restoredBoards[cityKey].boardStatus = 'ROLLED_BACK_ACTIVE';
    restoredBoards[cityKey].restoredAtUtc = now;
  }
  restoredQuest.timetableExcerptPurged = false;
  restoredQuest.questBoardStatus = 'ACTIVE_OPTIONAL';

  workerState.activeRevision = targetSnapshot.revisionId;
  workerState.lastProcessedIdempotencyKey = targetSnapshot.idempotencyKey;

  boardsState.eventId = targetSnapshot.eventId;
  boardsState.activeRevision = targetSnapshot.revisionId;
  boardsState.status = 'ROLLED_BACK_TO_REVISION';
  boardsState.stale = false;
  boardsState.excerptPurged = false;
  boardsState.lastTickUtc = now;
  boardsState.portBoards = restoredBoards;
  boardsState.linkedOptionalQuest = restoredQuest;

  appendAudit(workerState, {
    action: 'ROLLBACK_TO_REVISION',
    eventId: targetSnapshot.eventId,
    fromRevision: previousRevision,
    restoredRevision: targetSnapshot.revisionId,
    restoredDepartureTime: targetSnapshot.departureTime,
    revisionHistoryDeleted: false,
    revisionHistoryCount: workerState.revisionHistory.length,
    timestampUtc: now,
    note: `Non-destructive rollback from ${previousRevision} to ${targetSnapshot.revisionId}; full revision history preserved intact.`,
  });

  saveJsonAtomic(workerStatePath, workerState);
  saveJsonAtomic(portBoardsPath, boardsState);

  return {
    ok: true,
    status: 'ROLLED_BACK_TO_REVISION',
    eventId: targetSnapshot.eventId,
    previousRevision,
    restoredRevision: targetSnapshot.revisionId,
    restoredDepartureTime: targetSnapshot.departureTime,
    revisionHistoryPreserved: true,
    revisionHistoryCount: workerState.revisionHistory.length,
    auditTrailPreserved: true,
    auditTrailCount: workerState.auditTrail.length,
    duplicateRewards: 0,
    rewardCount: (workerState.rewardGrantsByEventId[targetSnapshot.eventId] || { rewardCount: 0 }).rewardCount,
    bothShoresSynchronized:
      restoredBoards.CITY_01_ATLANTIS.departureTime === restoredBoards.CITY_02_AURELIA.departureTime &&
      restoredBoards.CITY_01_ATLANTIS.eventId === restoredBoards.CITY_02_AURELIA.eventId,
    portBoards: restoredBoards,
    linkedOptionalQuest: restoredQuest,
  };
}

/**
 * Idempotent optional reward claim verifier for a citizen completing the ferry-linked optional quest.
 * Guarantees at most 1 non-monetary reward per (citizenId, eventId) across replays & restarts!
 */
export function claimOptionalFerryQuestReward(stateDir, citizenId = 'citizen_a', eventId = CANONICAL_FERRY_EVENT_ID) {
  const resolvedStateDir = path.resolve(stateDir || path.join(DEFAULT_ROOT_DIR, 'state'));
  const workerStatePath = path.join(resolvedStateDir, WORKER_STATE_FILENAME);
  const workerState = loadJsonSafe(workerStatePath, defaultWorkerState());
  if (!workerState.citizenRewardClaims) workerState.citizenRewardClaims = {};
  const claimKey = `${citizenId}::${eventId}`;
  const now = new Date().toISOString();

  if (workerState.citizenRewardClaims[claimKey]) {
    workerState.duplicateRewardsPrevented += 1;
    saveJsonAtomic(workerStatePath, workerState);
    return {
      ok: true,
      eventId,
      citizenId,
      rewardGrantedNow: false,
      duplicateRewardPrevented: true,
      totalRewardsForCitizenEvent: 1,
      claim: workerState.citizenRewardClaims[claimKey],
    };
  }

  const claim = {
    claimKey,
    citizenId,
    eventId,
    rewardTitle: 'Soulbound Harbor Crossing Chronicle Stamp (Non-Monetary)',
    monetaryValueUsd: 0,
    claimedAtUtc: now,
  };
  workerState.citizenRewardClaims[claimKey] = claim;
  appendAudit(workerState, {
    action: 'OPTIONAL_QUEST_REWARD_CLAIMED_ONCE',
    citizenId,
    eventId,
    timestampUtc: now,
  });
  saveJsonAtomic(workerStatePath, workerState);
  return {
    ok: true,
    eventId,
    citizenId,
    rewardGrantedNow: true,
    duplicateRewardPrevented: false,
    totalRewardsForCitizenEvent: 1,
    claim,
  };
}

// ── Standalone OS Background Worker CLI Entrypoint ──
function parseCliArg(flagName) {
  const eqPrefix = `--${flagName}=`;
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg.startsWith(eqPrefix)) return arg.slice(eqPrefix.length);
    if (arg === `--${flagName}` && process.argv[i + 1]) return process.argv[i + 1];
  }
  return null;
}

const isDirectExecution = Boolean(
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)
);

if (isDirectExecution) {
  const cliRootDir = parseCliArg('root-dir') || process.env.PROVADIA_ROOT_DIR || DEFAULT_ROOT_DIR;
  const cliStateDir = parseCliArg('state-dir') || process.env.PROVADIA_STATE_DIR || path.join(cliRootDir, 'state');
  const rollbackTarget = parseCliArg('rollback');
  const simulateQuotaExhausted = process.argv.includes('--quota-exhausted');
  const simulateRevoked = process.argv.includes('--revoked');

  if (process.argv.includes('--seed-default-source')) {
    const seeded = writeFictionalW26FerrySource(cliStateDir);
    if (!process.argv.includes('--once') && !process.argv.includes('--daemon')) {
      console.log(JSON.stringify({ ok: true, seeded: true, ...seeded }, null, 2));
    }
  }

  if (rollbackTarget) {
    const res = rollbackTimetableToRevision(cliStateDir, rollbackTarget);
    console.log(JSON.stringify(res, null, 2));
  } else if (process.argv.includes('--once')) {
    const res = runFerryTimetableTick({
      rootDir: cliRootDir,
      stateDir: cliStateDir,
      simulateQuotaExhausted,
      simulateRevoked,
      mode: 'STANDALONE_OS_WORKER_ONCE',
    });
    console.log(JSON.stringify(res, null, 2));
  } else if (process.argv.includes('--daemon')) {
    const intervalMs = Math.max(1000, Number(process.env.WORKER_INTERVAL_MS || 15000));
    const bootRes = runFerryTimetableTick({
      rootDir: cliRootDir,
      stateDir: cliStateDir,
      simulateQuotaExhausted,
      simulateRevoked,
      mode: 'STANDALONE_OS_WORKER_DAEMON_BOOT',
    });
    console.log(JSON.stringify({ daemonStarted: true, pid: process.pid, intervalMs, bootStatus: bootRes.status }));
    setInterval(() => {
      runFerryTimetableTick({
        rootDir: cliRootDir,
        stateDir: cliStateDir,
        simulateQuotaExhausted,
        simulateRevoked,
        mode: 'STANDALONE_OS_WORKER_DAEMON_TICK',
      });
    }, intervalMs);
  }
}
