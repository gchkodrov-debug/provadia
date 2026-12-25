import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';
import { resolveCanonicalWorld } from './canonical_29_worlds_register.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — PROVIDER-INDEPENDENT CINEMATIC PRODUCTION CONNECTOR
 *
 * Permanent, reusable cinematic studio bridge & preservation archive inside EVOLUTION:
 *  - Provider-Independent: Google Flow is an OPTIONAL external cinematic studio adapter,
 *    NEVER a mandatory runtime dependency of PROVADIA or EVOLUTION.
 *  - Account Policy (Zero Embedded Credentials):
 *      * Designated future production studio : `support@provadiacoin.com` (Founder-authorized only)
 *      * Legacy preservation source          : `support@provadiacoin.com` (read-only archival export)
 *  - Hard Verification Discipline:
 *      * Verifies every imported file by actual byte size, binary magic-byte header
 *        (JPEG/PNG/WEBP/MP4/WEBM), and SHA-256 digest — never merely recording filenames!
 *  - Start-Frame / End-Frame Pair Management, Production Request Staging (zero auto-spend),
 *    Versioned Provenance Ledger, and Direct Feed into EVOLUTION's 3D Departments.
 */

export const CONNECTOR_VERSION = '1.0.0';

export const ACCOUNT_GOVERNANCE_POLICY = Object.freeze({
  designatedFutureProductionAccount: 'support@provadiacoin.com',
  legacyExpiringPreservationAccount: 'support@provadiacoin.com',
  legacyAccountMode: 'READ_ONLY_PRESERVATION_EXPORT_ONLY',
  googleFlowMandatoryDependency: false,
  offlineIndependenceGuaranteed: true,
  automaticCreditConsumptionForbidden: true,
  zeroEmbeddedCredentials: true,
  officialTransferBypassForbidden: true,
  governedBy: SHIELD_GOVERNOR_WORLD,
});

const AUTHORIZED_3D_DEPARTMENTS = new Set([
  'living_signature_engine',
  'living_gateway_factory',
  'spatial_factory',
  'visual_inspector',
  'cinematic_instrument',
  'architecture_factory',
  'civilization_generator',
  'character_rigger',
]);

/**
 * Inspects real file magic bytes to verify genuine media integrity (never trusts extension alone!).
 */
export function verifyMediaBinaryHeader(filePath) {
  const abs = path.resolve(filePath);
  if (!fs.existsSync(abs)) return { valid: false, reason: 'FILE_NOT_FOUND', bytes: 0, detectedFormat: 'NONE' };
  const stat = fs.statSync(abs);
  if (stat.size < 16) return { valid: false, reason: 'FILE_TOO_SMALL_CORRUPT', bytes: stat.size, detectedFormat: 'CORRUPT' };

  const fd = fs.openSync(abs, 'r');
  const head = Buffer.alloc(16);
  fs.readSync(fd, head, 0, 16, 0);
  fs.closeSync(fd);

  let detectedFormat = 'UNKNOWN_BINARY';
  let valid = false;
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
    detectedFormat = 'JPEG_IMAGE'; valid = true;
  } else if (head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    detectedFormat = 'PNG_IMAGE'; valid = true;
  } else if (head.subarray(0, 4).toString('ascii') === 'RIFF' && head.subarray(8, 12).toString('ascii') === 'WEBP') {
    detectedFormat = 'WEBP_IMAGE'; valid = true;
  } else if (head.subarray(4, 8).toString('ascii') === 'ftyp') {
    detectedFormat = 'MP4_VIDEO'; valid = true;
  } else if (head.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) {
    detectedFormat = 'WEBM_MATROSKA_VIDEO'; valid = true;
  }

  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');
  return {
    valid,
    detectedFormat,
    bytes: stat.size,
    sha256,
    reason: valid ? 'VERIFIED_BINARY_MAGIC_HEADER' : 'UNRECOGNIZED_MEDIA_HEADER',
  };
}

export class CinematicProductionConnector {
  constructor({
    dbPath = path.join(PKG_ROOT, 'out', 'cinematic_connector', 'cinematic_connector.sqlite'),
    archiveRoot = path.join(PKG_ROOT, 'inputs', 'flow_preservation_archive'),
    googleFlowAvailable = false, // Defaults offline — proves zero mandatory cloud dependency!
  } = {}) {
    this.dbPath = path.resolve(dbPath);
    this.archiveRoot = path.resolve(archiveRoot);
    this.googleFlowAvailable = Boolean(googleFlowAvailable);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    fs.mkdirSync(this.archiveRoot, { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.#initSchema();
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS cinematic_assets (
        asset_id TEXT PRIMARY KEY,
        version INTEGER NOT NULL DEFAULT 1,
        filename TEXT NOT NULL,
        archive_rel_path TEXT NOT NULL,
        detected_format TEXT NOT NULL,
        bytes INTEGER NOT NULL,
        sha256 TEXT NOT NULL,
        source_provider TEXT NOT NULL,
        source_account TEXT NOT NULL,
        source_project_name TEXT NOT NULL,
        source_project_id TEXT NOT NULL,
        original_title TEXT NOT NULL,
        prompt_text TEXT,
        approved_for_3d INTEGER NOT NULL DEFAULT 1,
        imported_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS frame_pairs (
        pair_id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        start_asset_id TEXT NOT NULL,
        end_asset_id TEXT NOT NULL,
        world_id TEXT NOT NULL,
        target_department TEXT NOT NULL,
        created_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS production_requests (
        request_id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        designated_account TEXT NOT NULL,
        provider_mode TEXT NOT NULL,
        world_id TEXT NOT NULL,
        prompt_text TEXT NOT NULL,
        start_asset_id TEXT,
        end_asset_id TEXT,
        auto_credit_spend_blocked INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL,
        created_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS department_feeds (
        feed_id TEXT PRIMARY KEY,
        asset_id TEXT NOT NULL,
        target_department TEXT NOT NULL,
        world_id TEXT NOT NULL,
        offline_verified INTEGER NOT NULL DEFAULT 1,
        created_at_iso TEXT NOT NULL
      );
    `);
  }

  /**
   * Imports and cryptographically verifies an existing media asset (image or video) into
   * EVOLUTION's independent local archive with full provenance and version history.
   */
  importVerifiedAsset({
    sourceFilePath,
    sourceProvider = 'google_flow_authorized_export',
    sourceAccount = 'support@provadiacoin.com',
    sourceProjectName = 'Dec 07 - 13:50',
    sourceProjectId = '7b8cb650-0318-4da1-9986-26dd4f1a88c7',
    originalTitle = null,
    promptText = '',
    subFolder = 'originals',
  }) {
    const check = verifyMediaBinaryHeader(sourceFilePath);
    if (!check.valid) {
      return { ok: false, code: 'BINARY_VERIFICATION_FAILED', file: sourceFilePath, check };
    }
    const baseName = path.basename(sourceFilePath);
    const dstSub = path.join(this.archiveRoot, subFolder);
    fs.mkdirSync(dstSub, { recursive: true });
    const dstPath = path.join(dstSub, baseName);
    if (path.resolve(sourceFilePath) !== path.resolve(dstPath)) {
      fs.copyFileSync(sourceFilePath, dstPath);
    }
    // Re-verify destination copy SHA-256 to guarantee zero copy corruption!
    const dstCheck = verifyMediaBinaryHeader(dstPath);
    if (dstCheck.sha256 !== check.sha256) {
      return { ok: false, code: 'COPY_SHA256_MISMATCH', file: dstPath };
    }

    const assetId = `CIN-${check.sha256.slice(0, 12).toUpperCase()}`;
    const existing = this.db.prepare('SELECT version FROM cinematic_assets WHERE asset_id = ?').get(assetId);
    const version = existing ? existing.version + 1 : 1;
    const relPath = path.relative(PKG_ROOT, dstPath).replace(/\\/g, '/');
    const now = new Date().toISOString();

    this.db.prepare(`
      INSERT OR REPLACE INTO cinematic_assets
        (asset_id, version, filename, archive_rel_path, detected_format, bytes, sha256, source_provider, source_account, source_project_name, source_project_id, original_title, prompt_text, approved_for_3d, imported_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `).run(
      assetId, version, baseName, relPath, check.detectedFormat, check.bytes, check.sha256,
      sourceProvider, sourceAccount, sourceProjectName, sourceProjectId,
      originalTitle || baseName, promptText || '', now
    );

    return {
      ok: true,
      assetId,
      version,
      filename: baseName,
      archiveRelPath: relPath,
      detectedFormat: check.detectedFormat,
      bytes: check.bytes,
      sha256: check.sha256,
      sourceAccount,
      sourceProjectName,
    };
  }

  /**
   * Registers a verified Start-Frame / End-Frame reference relationship for 3D transformation manufacturing.
   */
  registerStartEndFramePair({ title, startAssetId, endAssetId, worldId = 'W01_THE_ETERNAL_ARCHIVE', targetDepartment = 'living_gateway_factory' }) {
    const w = resolveCanonicalWorld(worldId);
    if (!w) return { ok: false, code: 'UNAUTHORIZED_WORLD' };
    if (!AUTHORIZED_3D_DEPARTMENTS.has(targetDepartment)) return { ok: false, code: 'UNAUTHORIZED_3D_DEPARTMENT' };
    const s = this.db.prepare('SELECT asset_id FROM cinematic_assets WHERE asset_id = ?').get(startAssetId);
    const e = this.db.prepare('SELECT asset_id FROM cinematic_assets WHERE asset_id = ?').get(endAssetId);
    if (!s || !e) return { ok: false, code: 'MISSING_FRAME_ASSET' };

    const pairId = `PAIR-${crypto.createHash('sha256').update(`${startAssetId}|${endAssetId}`).digest('hex').slice(0, 10).toUpperCase()}`;
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT OR REPLACE INTO frame_pairs (pair_id, title, start_asset_id, end_asset_id, world_id, target_department, created_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(pairId, title, startAssetId, endAssetId, w.worldId, targetDepartment, now);
    return { ok: true, pairId, title, startAssetId, endAssetId, worldId: w.worldId, targetDepartment };
  }

  /**
   * Prepares a staged cinematic production request for the designated continuing account
   * (`support@provadiacoin.com`) or local offline EVOLUTION 30 FPS renderer.
   * NEVER triggers automatic credit spending or allows new production on the expiring account!
   */
  prepareProductionRequest({
    title,
    designatedAccount = ACCOUNT_GOVERNANCE_POLICY.designatedFutureProductionAccount,
    providerMode = 'LOCAL_OFFLINE_EVOLUTION_30FPS_OR_AUTHORIZED_FLOW',
    worldId = 'W07_OBSERVATORY_INTELLIGENCE',
    promptText = '',
    startAssetId = null,
    endAssetId = null,
    autoSpendCredits = false,
  }) {
    if (autoSpendCredits) {
      return { ok: false, code: 'AUTOMATIC_CREDIT_SPEND_FORBIDDEN', governedBy: SHIELD_GOVERNOR_WORLD };
    }
    if (designatedAccount === ACCOUNT_GOVERNANCE_POLICY.legacyExpiringPreservationAccount) {
      return {
        ok: false,
        code: 'EXPIRING_ACCOUNT_READ_ONLY_PRESERVATION',
        reason: 'support@provadiacoin.com is scheduled to expire end of December 2026 and is restricted to read-only preservation; designate support@provadiacoin.com for future production.',
      };
    }
    const w = resolveCanonicalWorld(worldId);
    if (!w) return { ok: false, code: 'UNAUTHORIZED_WORLD' };

    const requestId = `CREQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const resolvedMode = this.googleFlowAvailable ? providerMode : 'OFFLINE_LOCAL_EVOLUTION_RENDERER_READY';
    this.db.prepare(`
      INSERT INTO production_requests (request_id, title, designated_account, provider_mode, world_id, prompt_text, start_asset_id, end_asset_id, auto_credit_spend_blocked, status, created_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(requestId, title, designatedAccount, resolvedMode, w.worldId, promptText, startAssetId, endAssetId, 'STAGED_PENDING_FOUNDER_AUTHORIZATION', now);

    return {
      ok: true,
      requestId,
      title,
      designatedAccount,
      providerMode: resolvedMode,
      worldId: w.worldId,
      autoCreditSpendBlocked: true,
      status: 'STAGED_PENDING_FOUNDER_AUTHORIZATION',
    };
  }

  /**
   * Feeds a verified local archive reference directly into an EVOLUTION 3D manufacturing department,
   * working 100% offline even when Google Flow is unavailable.
   */
  feedReferenceTo3DDepartment({ assetId, targetDepartment = 'living_signature_engine', worldId = 'W01_THE_ETERNAL_ARCHIVE' }) {
    if (!AUTHORIZED_3D_DEPARTMENTS.has(targetDepartment)) {
      return { ok: false, code: 'UNAUTHORIZED_3D_DEPARTMENT' };
    }
    const w = resolveCanonicalWorld(worldId);
    if (!w) return { ok: false, code: 'UNAUTHORIZED_WORLD' };
    const asset = this.db.prepare('SELECT * FROM cinematic_assets WHERE asset_id = ?').get(assetId);
    if (!asset) return { ok: false, code: 'ASSET_NOT_FOUND' };
    const fullPath = path.resolve(PKG_ROOT, asset.archive_rel_path);
    const liveCheck = verifyMediaBinaryHeader(fullPath);
    if (!liveCheck.valid || liveCheck.sha256 !== asset.sha256) {
      return { ok: false, code: 'ARCHIVE_INTEGRITY_MISMATCH' };
    }

    const feedId = `FEED-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    this.db.prepare('INSERT INTO department_feeds (feed_id, asset_id, target_department, world_id, offline_verified, created_at_iso) VALUES (?, ?, ?, ?, 1, ?)')
      .run(feedId, assetId, targetDepartment, w.worldId, new Date().toISOString());

    return {
      ok: true,
      feedId,
      assetId,
      archiveRelPath: asset.archive_rel_path,
      sha256: asset.sha256,
      targetDepartment,
      worldId: w.worldId,
      googleFlowRequiredAtRuntime: false,
      offlineContinuityVerified: true,
    };
  }

  exportManifest(outPath = path.join(PKG_ROOT, 'out', 'cinematic_connector', 'flow_preservation_sha256_manifest.json')) {
    const assets = this.db.prepare('SELECT * FROM cinematic_assets ORDER BY source_project_name, filename').all();
    const pairs = this.db.prepare('SELECT * FROM frame_pairs ORDER BY pair_id').all();
    const requests = this.db.prepare('SELECT * FROM production_requests ORDER BY created_at_iso').all();
    const feeds = this.db.prepare('SELECT * FROM department_feeds ORDER BY created_at_iso').all();
    const totalBytes = assets.reduce((acc, a) => acc + a.bytes, 0);
    const byFormat = {};
    for (const a of assets) byFormat[a.detected_format] = (byFormat[a.detected_format] || 0) + 1;

    const manifest = {
      schemaVersion: '1.0.0',
      connectorVersion: CONNECTOR_VERSION,
      generatedAtIso: new Date().toISOString(),
      policy: ACCOUNT_GOVERNANCE_POLICY,
      googleFlowAvailableDuringRun: this.googleFlowAvailable,
      summary: {
        verifiedAssetCount: assets.length,
        totalVerifiedBytes: totalBytes,
        byFormat,
        framePairCount: pairs.length,
        stagedRequestCount: requests.length,
        departmentFeedCount: feeds.length,
      },
      assets,
      framePairs: pairs,
      productionRequests: requests,
      departmentFeeds: feeds,
    };
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(path.resolve(outPath), JSON.stringify(manifest, null, 2));
    return { manifest, outPath: path.resolve(outPath) };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
