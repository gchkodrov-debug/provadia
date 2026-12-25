import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { SovereignShieldKernel, SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — BLOCKCHAIN NERVOUS SYSTEM (WA29 / World 21),
 * FVR-24 / CIV-053 WEB3 SERVICES ARCHITECTURE, AND THE LIVING HEART EVENT BUS (WA04/WA14)
 *
 * Strictly governed read-only observation & synthetic verification:
 *  - Solana remains the underlying blockchain (BNS is verified chain observation & event
 *    infrastructure, NOT an independent blockchain).
 *  - Reconciles the Founder-approved FVR-24 / CIV-053 5-pillar sequence (2026-11-23).
 *  - Clearly distinguishes RESEARCH_AND_READONLY capabilities from NON_AUTHORIZED_OPERATIONAL_FINANCE.
 *  - Living Heart records hash-chained verified events, explicitly stamping `SYNTHETIC_BENCH_EVENT`
 *    during development — NEVER fabricating live customers, sales, or mainnet activity.
 *  - ZERO live financial execution, ZERO wallet custody/signing, ZERO offensive security, ZERO mainnet.
 */

export const FVR24_WEB3_PRODUCTION_SEQUENCE = Object.freeze([
  {
    pillar: 1,
    id: 'FVR24-P1',
    name: 'Sentinel Blockchain Intelligence',
    worldId: 'W21_BLOCKCHAIN_NERVOUS_SYSTEM',
    classification: 'RESEARCH_AND_READONLY_ANALYTICS',
    operationalFinanceAuthorized: false,
    capabilities: ['Verified read-only Solana slot/supply/account observation', 'Source provenance & freshness scoring', 'Uncertainty & anomaly telemetry to Observatory & Living Heart'],
  },
  {
    pillar: 2,
    id: 'FVR24-P2',
    name: 'Token Factory',
    worldId: 'W02_LIVING_MINT',
    classification: 'SYNTHETIC_SPECIFICATION_AND_REHEARSAL',
    operationalFinanceAuthorized: false,
    capabilities: ['SPL token metadata design', 'Supply & authority transparency specs', 'Founder documentation & delivery rehearsal (zero live minting)'],
  },
  {
    pillar: 3,
    id: 'FVR24-P3',
    name: 'Coin Website & Profile Studio',
    worldId: 'W03_UMBRELLA_GALAXY',
    classification: 'COMMERCIAL_DESIGN_AND_PROFILE_STAGING',
    operationalFinanceAuthorized: false,
    capabilities: ['Interactive 3D coin websites', 'Umbrella Galaxy V2 independent project profiles', 'Brand identity & launch presentation kits'],
  },
  {
    pillar: 4,
    id: 'FVR24-P4',
    name: 'Merchant Commerce Infrastructure',
    worldId: 'W19_GLOBAL_MERCHANT_ALLIANCE',
    classification: 'SYNTHETIC_COMMERCE_AND_ACCOUNTING_STAGING',
    operationalFinanceAuthorized: false,
    capabilities: ['Product & service catalogues', 'Scoped quote drafts & order tracking', '80/20 NET separated mock settlement & delivery receipts'],
  },
  {
    pillar: 5,
    id: 'FVR24-P5',
    name: 'AI dApp & Smart Contract Studio',
    worldId: 'W16_WEB3_SERVICES',
    classification: 'SPECIFICATION_EDUCATION_AND_DEFENSIVE_AUDIT',
    operationalFinanceAuthorized: false,
    capabilities: ['Anchor/Solana program architecture specs', 'Defensive invariant verification & educational simulations', 'Contract documentation (zero unexamined mainnet deploy)'],
  },
]);

export const WEB3_ARCHITECTURE_RESEARCH_REGISTER = Object.freeze({
  underlyingBlockchain: 'Solana (SPL / Anchor ecosystem; BNS is observation/event infrastructure, NOT an independent chain)',
  quantumDisclosure: 'Existing Solana Ed25519 keys are classical (NOT yet quantum-resistant) pending Solana Phase 1/2 PQC roadmap.',
  domains: Object.freeze([
    { domain: 'Solana Programs & Anchor Specs', category: 'RESEARCH_AND_SPECIFICATION', liveFinanceAuthorized: false, notes: 'PDA determinism, signer checks, rent-exemption & CPI boundary modeling' },
    { domain: 'Decentralized Identity (DID / Verifiable Credentials)', category: 'RESEARCH_AND_SPECIFICATION', liveFinanceAuthorized: false, notes: 'Privacy-preserving selective disclosure integrated with World 29 Sovereign Shield' },
    { domain: 'Decentralized Applications (dApps) & Deep Links', category: 'RESEARCH_AND_UI_STAGING', liveFinanceAuthorized: false, notes: 'Non-custodial Solana Wallet Standard unsigned transaction preview only' },
    { domain: 'Oracles & Verified External Feeds', category: 'READONLY_OBSERVATION_AND_UNCERTAINTY', liveFinanceAuthorized: false, notes: 'Multi-source freshness, staleness thresholds & explicit confidence intervals' },
    { domain: 'DAO Governance Primitives', category: 'RESEARCH_AND_SIMULATION', liveFinanceAuthorized: false, notes: 'Proposal lifecycle, quorum thresholds & timelock simulation' },
    { domain: 'DEX & DeFi Protocols', category: 'RESEARCH_AND_READONLY_ANALYTICS', liveFinanceAuthorized: false, notes: 'Read-only liquidity/pool observation; zero live swaps, custody or liquidity execution' },
    { domain: 'DePIN (Decentralized Physical Infrastructure)', category: 'RESEARCH_AND_TELEMETRY', liveFinanceAuthorized: false, notes: 'Verifiable hardware/node telemetry ingestion into Observatory Intelligence' },
    { domain: 'Cross-Chain Interoperability', category: 'RESEARCH_AND_RISK_MODELING', liveFinanceAuthorized: false, notes: 'Bridge verification risk modeling & finality latency analysis; zero live bridging' },
  ]),
});

/**
 * The Living Heart Event Bus (WA04/WA14 inside the Coin)
 * Hash-chained SQLite verified event backbone connecting PROVADIA's systems.
 * Clearly distinguishes `SYNTHETIC_BENCH_EVENT` from `LIVE_OPERATIONAL_EVENT`.
 */
export class LivingHeartEventBus {
  constructor(dbPath = path.join(PKG_ROOT, 'out', 'blockchain_nervous_system', 'living_heart_events.sqlite')) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS heart_events (
        seq INTEGER PRIMARY KEY AUTOINCREMENT,
        event_id TEXT NOT NULL UNIQUE,
        ts_iso TEXT NOT NULL,
        event_mode TEXT NOT NULL,
        source_world TEXT NOT NULL,
        target_world TEXT NOT NULL,
        event_type TEXT NOT NULL,
        provenance_source TEXT NOT NULL,
        uncertainty_score REAL NOT NULL,
        payload_json TEXT NOT NULL,
        prev_hash TEXT NOT NULL,
        event_hash TEXT NOT NULL
      );
    `);
  }

  emitEvent({
    eventMode = 'SYNTHETIC_BENCH_EVENT', // MUST be 'SYNTHETIC_BENCH_EVENT' during dev/testing!
    sourceWorld,
    targetWorld = 'W07_OBSERVATORY_INTELLIGENCE',
    eventType,
    provenanceSource,
    uncertaintyScore = 0.0,
    payload = {},
  }) {
    const allowedModes = new Set(['SYNTHETIC_BENCH_EVENT', 'LIVE_OPERATIONAL_EVENT']);
    if (!allowedModes.has(eventMode)) throw new Error(`Invalid Living Heart eventMode: ${eventMode}`);
    const last = this.db.prepare('SELECT event_hash FROM heart_events ORDER BY seq DESC LIMIT 1').get();
    const prevHash = last ? last.event_hash : '0'.repeat(64);
    const eventId = `HEART-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
    const tsIso = new Date().toISOString();
    const payloadJson = JSON.stringify(payload);
    const eventHash = crypto
      .createHash('sha256')
      .update(`${prevHash}|${eventId}|${tsIso}|${eventMode}|${sourceWorld}|${targetWorld}|${eventType}|${provenanceSource}|${uncertaintyScore}|${payloadJson}`)
      .digest('hex');

    this.db.prepare(`
      INSERT INTO heart_events (event_id, ts_iso, event_mode, source_world, target_world, event_type, provenance_source, uncertainty_score, payload_json, prev_hash, event_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(eventId, tsIso, eventMode, sourceWorld, targetWorld, eventType, provenanceSource, uncertaintyScore, payloadJson, prevHash, eventHash);

    return { eventId, tsIso, eventMode, sourceWorld, targetWorld, eventType, uncertaintyScore, prevHash, eventHash };
  }

  verifyHashChain() {
    const rows = this.db.prepare('SELECT * FROM heart_events ORDER BY seq ASC').all();
    let expectedPrev = '0'.repeat(64);
    for (const r of rows) {
      if (r.prev_hash !== expectedPrev) return { valid: false, brokenAtSeq: r.seq, count: rows.length };
      const recomputed = crypto
        .createHash('sha256')
        .update(`${r.prev_hash}|${r.event_id}|${r.ts_iso}|${r.event_mode}|${r.source_world}|${r.target_world}|${r.event_type}|${r.provenance_source}|${r.uncertainty_score}|${r.payload_json}`)
        .digest('hex');
      if (recomputed !== r.event_hash) return { valid: false, brokenAtSeq: r.seq, count: rows.length };
      expectedPrev = r.event_hash;
    }
    return {
      valid: true,
      count: rows.length,
      syntheticCount: rows.filter((r) => r.event_mode === 'SYNTHETIC_BENCH_EVENT').length,
      liveOperationalCount: rows.filter((r) => r.event_mode === 'LIVE_OPERATIONAL_EVENT').length,
      tipHash: expectedPrev,
    };
  }

  getEvents() {
    return this.db.prepare('SELECT * FROM heart_events ORDER BY seq ASC').all();
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}

/**
 * Sentinel Read-Only Blockchain Intelligence Processor (FVR-24 Pillar 1 / WA29)
 * Ingests verified-source-compatible Solana synthetic fixtures, verifies Sovereign Shield
 * read-only authorization, computes freshness & uncertainty scores, and feeds both
 * Observatory Intelligence (WA10) and The Living Heart (WA04/WA14).
 */
export function runSentinelReadOnlyBlockchainProof({
  heartBus,
  shieldDbPath = path.join(PKG_ROOT, 'out', 'blockchain_nervous_system', '_sentinel_shield.sqlite'),
}) {
  if (fs.existsSync(shieldDbPath)) fs.unlinkSync(shieldDbPath);
  const shield = new SovereignShieldKernel(shieldDbPath);
  const readPerm = shield.authorizeAction({
    actorId: 'sentinel_readonly_observer',
    role: 'auditor',
    action: 'audit.read_evidence',
    sourceWorld: 'W21_BLOCKCHAIN_NERVOUS_SYSTEM',
    targetWorld: 'W07_OBSERVATORY_INTELLIGENCE',
  });
  const mainnetSignBlocked = shield.evaluateWalletRequest({
    cluster: 'solana:mainnet-beta',
    payload: { instructions: [{ op: 'forbidden_live_transfer' }] },
    hasSignedConsent: false,
  });
  shield.close();
  for (const s of ['', '-wal', '-shm']) {
    if (fs.existsSync(`${shieldDbPath}${s}`)) fs.unlinkSync(`${shieldDbPath}${s}`);
  }

  // Verified-source-compatible Solana Read-Only Synthetic Fixtures (clearly marked synthetic!)
  const nowMs = Date.now();
  const syntheticFixtures = [
    {
      fixtureId: 'SOL-SYNTH-SLOT-01',
      kind: 'solana_slot_finality',
      cluster: 'solana:synthetic-fixture-rpc',
      slot: 342_819_400,
      commitment: 'finalized',
      observedAtMs: nowMs - 1400,
      sourceProvenance: 'SYNTHETIC_RPC_QUORUM_3_OF_3',
      quorumAgreementRatio: 1.0,
    },
    {
      fixtureId: 'SOL-SYNTH-SUPPLY-02',
      kind: 'spl_token_supply_transparency',
      cluster: 'solana:synthetic-fixture-rpc',
      mintLabel: 'AOUT_SIM (Synthetic Rehearsal)',
      uiSupply: 1_000_000_000,
      mintAuthorityRevoked: true,
      freezeAuthorityNull: true,
      observedAtMs: nowMs - 3200,
      sourceProvenance: 'SYNTHETIC_SPL_ACCOUNT_SNAPSHOT',
      quorumAgreementRatio: 1.0,
    },
    {
      fixtureId: 'SOL-SYNTH-ORACLE-03',
      kind: 'oracle_freshness_uncertainty_probe',
      cluster: 'solana:synthetic-fixture-rpc',
      feedLabel: 'SOL_NETWORK_TPS_BENCH_SYNTH',
      reportedValue: 3420,
      spreadPct: 2.8,
      observedAtMs: nowMs - 48_000, // Deliberately older to demonstrate freshness/uncertainty scoring!
      sourceProvenance: 'SYNTHETIC_DUAL_ORACLE_FIXTURE',
      quorumAgreementRatio: 0.92,
    },
  ];

  const observatoryRecords = [];
  for (const fx of syntheticFixtures) {
    const freshnessSeconds = Number(((nowMs - fx.observedAtMs) / 1000).toFixed(2));
    const stalenessPenalty = Math.min(0.45, freshnessSeconds / 180);
    const disagreementPenalty = Number((1 - fx.quorumAgreementRatio).toFixed(3));
    const uncertaintyScore = Number(Math.min(1, stalenessPenalty + disagreementPenalty).toFixed(3));
    const confidenceBand = uncertaintyScore <= 0.08 ? 'HIGH_VERIFIED' : uncertaintyScore <= 0.35 ? 'MODERATE_AGING_WATCH' : 'LOW_STALE_CAUTION';

    const heartEvent = heartBus.emitEvent({
      eventMode: 'SYNTHETIC_BENCH_EVENT',
      sourceWorld: 'W21_BLOCKCHAIN_NERVOUS_SYSTEM',
      targetWorld: 'W07_OBSERVATORY_INTELLIGENCE',
      eventType: `SENTINEL_${fx.kind.toUpperCase()}`,
      provenanceSource: fx.sourceProvenance,
      uncertaintyScore,
      payload: {
        fixtureId: fx.fixtureId,
        cluster: fx.cluster,
        freshnessSeconds,
        confidenceBand,
        syntheticFixture: true,
      },
    });

    observatoryRecords.push({
      fixtureId: fx.fixtureId,
      kind: fx.kind,
      provenanceSource: fx.sourceProvenance,
      freshnessSeconds,
      uncertaintyScore,
      confidenceBand,
      heartEventId: heartEvent.eventId,
      heartEventHash: heartEvent.eventHash,
    });
  }

  return {
    governedBy: SHIELD_GOVERNOR_WORLD,
    underlyingBlockchain: 'Solana',
    readOnlyPermissionAuthorized: readPerm.allowed === true,
    mainnetExecutionBlocked: mainnetSignBlocked.allowExecution === false && mainnetSignBlocked.code === 'MAINNET_DISABLED_STAGING_ONLY',
    observatoryIngestionCount: observatoryRecords.length,
    allEventsMarkedSynthetic: true,
    observatoryRecords,
  };
}
