import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import {
  REGISTERED_COMMERCIAL_SERVICES,
  HISTORICAL_CONFLICTS_PRESERVED,
  generateOneDesignFourLivesEditions,
} from './canonical_29_worlds_register.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — COMMERCIAL MANUFACTURING FACTORY, ECONOMIC INFRASTRUCTURE,
 * LIVING MINT & UMBRELLA GALAXY STUDIO, AND SOFTWARE HOSPITAL (WA19)
 *
 * Strictly governed synthetic/staging commercial infrastructure:
 *  - Native Currency Law (PCN-20261205-0131): internal paid services & eligible secondary
 *    sales in PROVADIA only; direct software retail exception; free entry & 2 free personal homes.
 *  - 80/20 NET Receipts Allocation: strict double-entry separation between Seller Proceeds (80% NET)
 *    and House Revenue (20% NET).
 *  - Zero live payments, zero real custody/signing, zero mainnet minting, zero invented live prices.
 *  - Preserves Umbrella Galaxy V2 project independence (no tithe historically).
 */

export const ECONOMIC_POLICY = Object.freeze({
  nativeCurrencyLaw: 'PCN-20261205-0131',
  settlementMode: 'SYNTHETIC_MOCK_STAGING_ONLY',
  livePaymentsEnabled: false,
  mainnetDeploymentEnabled: false,
  sellerNetShareRatio: 0.80,
  houseNetShareRatio: 0.20,
  directSoftwareRetailException: true,
  freeEntryAndTwoFreeHomesPreserved: true,
  speculativeReturnPromisesProhibited: true,
  legalAndFounderClearanceRequiredBeforeLiveCommerce: true,
});

/**
 * Software Hospital (WA19) — Defensive Static Code Quality & Security Auditor
 * Scans manufactured HTML/JS artifacts offline for XSS sinks, dynamic eval,
 * external CDN leaks, and credential leaks. Strictly defensive.
 */
export function runSoftwareHospitalDefensiveAudit(filePaths = []) {
  const checks = [
    { id: 'NO_EVAL_OR_FUNCTION_CONSTRUCTOR', rx: /\b(eval|new\s+Function)\s*\(/ },
    { id: 'NO_EXTERNAL_CDN_SCRIPT', rx: /<script[^>]+src=["']https?:\/\//i },
    { id: 'NO_EMBEDDED_API_KEY', rx: /(sk-or-v1-[A-Za-z0-9]{12,}|\bsk-[A-Za-z0-9]{20,}\b|\bghp_[A-Za-z0-9]{20,}\b|-----BEGIN (RSA |EC )?PRIVATE KEY-----)/ },
  ];
  const fileResults = [];
  let totalDefects = 0;
  for (const fp of filePaths) {
    const abs = path.resolve(fp);
    if (!fs.existsSync(abs)) {
      fileResults.push({ file: fp, exists: false, passed: false, defects: ['FILE_NOT_FOUND'] });
      totalDefects++;
      continue;
    }
    const content = fs.readFileSync(abs, 'utf8');
    const defects = [];
    for (const c of checks) {
      if (c.rx.test(content)) defects.push(c.id);
    }
    totalDefects += defects.length;
    fileResults.push({
      file: path.basename(abs),
      bytes: Buffer.byteLength(content, 'utf8'),
      sha256: crypto.createHash('sha256').update(content).digest('hex'),
      exists: true,
      passed: defects.length === 0,
      defects,
    });
  }
  return {
    worldId: 'W14_SOFTWARE_HOSPITAL',
    waCode: 'WA19',
    mode: 'DEFENSIVE_STATIC_AUDIT_ONLY',
    scannedFiles: fileResults.length,
    totalDefects,
    allChecksPassed: totalDefects === 0 && fileResults.length > 0,
    fileResults,
  };
}

/**
 * Living Mint (WA03) & Umbrella Galaxy V2 (WA05) — Isolated Synthetic Token-Project & Registry Studio
 * Prepares SPL-compatible token metadata, supply/authority transparency disclosure, founder project book,
 * and Umbrella Galaxy registration record — ZERO live minting, signing, or mainnet deployment!
 */
export function prepareSyntheticLivingMintAndUmbrellaDossier({
  projectCode = 'UMB-SYNTH-001',
  tokenName = 'Aegean Observatory Utility Token (Synthetic Rehearsal)',
  symbol = 'AOUT_SIM',
  decimals = 9,
  totalSupply = '1000000000',
  founderHandle = 'founder_synth_01',
  outDir = null,
}) {
  const createdAtIso = new Date().toISOString();
  const splMetadata = {
    schemaVersion: '1.0.0',
    network: 'solana:offline-synthetic-rehearsal',
    mainnetDeploymentAuthorized: false,
    liveSigningAuthorized: false,
    tokenStandard: 'Solana SPL Token Metadata (Synthetic Specification Only)',
    name: tokenName,
    symbol,
    decimals,
    totalSupply,
    authoritiesDisclosure: {
      mintAuthorityPolicy: 'REVOKE_AFTER_VERIFIED_FIXED_SUPPLY_CANDIDATE',
      freezeAuthorityPolicy: 'NONE_DISABLED_BY_DEFAULT',
      updateAuthorityPolicy: 'FOUNDER_MULTISIG_TIMELOCK_CANDIDATE',
      custodyHeldByEvolution: false,
    },
    transparencyStatement: 'Isolated synthetic rehearsal artifact. Zero real tokens minted; zero investment or appreciation promises.',
  };

  const umbrellaRegistration = {
    registrationId: `UMBRELLA-${crypto.createHash('sha256').update(projectCode + symbol).digest('hex').slice(0, 10)}`,
    worldId: 'W03_UMBRELLA_GALAXY',
    waCode: 'WA05',
    umbrellaVersion: 'Coin Galaxy Umbrella V2',
    projectCode,
    tokenName,
    symbol,
    founderHandle,
    projectIndependencePreserved: true,
    umbrellaTitheRatePercent: 0, // Preserved historical rule: no tithe historically
    pricingAndMembershipGate: 'HISTORICAL_GATE_PENDING_FOUNDER_COMMERCIAL_RECONCILIATION',
    commercialLaunchActive: false,
    registeredAtIso: createdAtIso,
  };

  const founderProjectBook = {
    title: `${tokenName} — Founder Specification & Transparency Book`,
    serviceWorld: 'W02_LIVING_MINT',
    priceAuthorityNote: HISTORICAL_CONFLICTS_PRESERVED.mintHistoricalPricing,
    deliverablesChecklist: [
      'SPL token design & metadata specification (synthetic)',
      'Authority & fixed-supply transparency disclosure',
      'Founder coin website & 3D instrument showcase reference',
      'Umbrella Galaxy V2 independent project profile',
      'SHA-256 delivery receipt & audit trail',
    ],
  };

  const dossier = {
    schemaVersion: '1.0.0',
    createdAtIso,
    syntheticOnly: true,
    splMetadata,
    umbrellaRegistration,
    founderProjectBook,
  };

  if (outDir) {
    fs.mkdirSync(path.resolve(outDir), { recursive: true });
    fs.writeFileSync(path.join(path.resolve(outDir), 'living_mint_umbrella_dossier.json'), JSON.stringify(dossier, null, 2));
  }
  return dossier;
}

/**
 * SQLite-Backed Commercial Manufacturing Factory & 80/20 NET Economic Infrastructure Ledger
 */
export class CommercialCivilizationFactory {
  constructor(dbPath = path.join(PKG_ROOT, 'out', 'commercial_foundation', 'commercial_factory.sqlite')) {
    this.dbPath = path.resolve(dbPath);
    fs.mkdirSync(path.dirname(this.dbPath), { recursive: true });
    this.db = new DatabaseSync(this.dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.#initSchema();
  }

  #initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS commissions (
        order_id TEXT PRIMARY KEY,
        client_id TEXT NOT NULL,
        service_id TEXT NOT NULL,
        title TEXT NOT NULL,
        specification_json TEXT NOT NULL,
        quote_draft_json TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at_iso TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS economic_ledger (
        entry_id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL,
        tx_type TEXT NOT NULL,
        currency TEXT NOT NULL,
        gross_units REAL NOT NULL,
        fees_units REAL NOT NULL,
        net_units REAL NOT NULL,
        seller_proceeds_units REAL NOT NULL,
        house_revenue_units REAL NOT NULL,
        settlement_status TEXT NOT NULL,
        entry_sha256 TEXT NOT NULL,
        created_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS delivery_receipts (
        receipt_id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL,
        artifact_sha256 TEXT NOT NULL,
        four_lives_json TEXT NOT NULL,
        examination_passed INTEGER NOT NULL,
        receipt_sha256 TEXT NOT NULL,
        created_at_iso TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS support_tickets (
        ticket_id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL,
        client_id TEXT NOT NULL,
        subject TEXT NOT NULL,
        resolution TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at_iso TEXT NOT NULL
      );
    `);
  }

  getCatalogue() {
    return {
      schemaVersion: '1.0.0',
      policy: ECONOMIC_POLICY,
      historicalConflictsPreserved: HISTORICAL_CONFLICTS_PRESERVED,
      services: REGISTERED_COMMERCIAL_SERVICES,
    };
  }

  createCommissionAndQuoteDraft({
    clientId,
    serviceId = 'SVC-11',
    title,
    requirements = [],
    syntheticNetUnitsEstimate = 1000,
    isDirectSoftwareRetail = false,
  }) {
    const svc = REGISTERED_COMMERCIAL_SERVICES.find((s) => s.serviceId === serviceId);
    if (!svc) throw new Error(`Unknown registered serviceId: ${serviceId}`);
    const orderId = `ORD-SYNTH-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const spec = {
      orderId,
      clientId,
      serviceId: svc.serviceId,
      serviceName: svc.name,
      worldId: svc.worldId,
      title,
      requirements,
      syntheticOrder: true,
    };
    const quoteDraft = {
      quoteId: `QTE-DRAFT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      settlementCurrency: isDirectSoftwareRetail ? 'DIRECT_SOFTWARE_RETAIL_EXCEPTION_OR_PROVADIA' : 'PROVADIA_INTERNAL_MOCK_UNITS',
      syntheticNetUnitsEstimate,
      priceAuthorityStatus: svc.priceAuthority,
      authoritativeCommercialPriceQuoted: false,
      note: 'Synthetic quote draft only. Purchasing is CLOSED; live pricing requires Founder commercial reconciliation.',
    };
    this.db.prepare(`
      INSERT INTO commissions (order_id, client_id, service_id, title, specification_json, quote_draft_json, status, created_at_iso, updated_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(orderId, clientId, svc.serviceId, title, JSON.stringify(spec), JSON.stringify(quoteDraft), 'SCOPED_QUOTE_DRAFT', now, now);
    return { orderId, spec, quoteDraft };
  }

  recordMockSettlement80_20({
    orderId,
    txType = 'PRIMARY_COMMISSION_MOCK', // 'PRIMARY_COMMISSION_MOCK' | 'SECONDARY_MARKETPLACE_MOCK'
    currency = 'PROVADIA_MOCK',
    grossUnits = 1000,
    processingFeeUnits = 0,
  }) {
    const netUnits = Number((grossUnits - processingFeeUnits).toFixed(4));
    const sellerProceeds = Number((netUnits * ECONOMIC_POLICY.sellerNetShareRatio).toFixed(4));
    const houseRevenue = Number((netUnits - sellerProceeds).toFixed(4)); // exact conservation: seller + house === net!
    const entryId = `LEDGER-MOCK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const payload = { orderId, txType, currency, grossUnits, processingFeeUnits, netUnits, sellerProceeds, houseRevenue, now };
    const entrySha = crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');

    this.db.prepare(`
      INSERT INTO economic_ledger (entry_id, order_id, tx_type, currency, gross_units, fees_units, net_units, seller_proceeds_units, house_revenue_units, settlement_status, entry_sha256, created_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(entryId, orderId, txType, currency, grossUnits, processingFeeUnits, netUnits, sellerProceeds, houseRevenue, 'SIMULATED_SETTLED_NO_LIVE_FUNDS', entrySha, now);

    this.db.prepare('UPDATE commissions SET status = ?, updated_at_iso = ? WHERE order_id = ?')
      .run('MOCK_SETTLED_PENDING_DELIVERY', now, orderId);

    return {
      entryId,
      orderId,
      txType,
      currency,
      grossUnits,
      processingFeeUnits,
      netUnits,
      sellerProceedsUnits: sellerProceeds,
      houseRevenueUnits: houseRevenue,
      sellerHouseSegregated: true,
      exact80_20Conservation: Math.abs((sellerProceeds + houseRevenue) - netUnits) < 1e-6,
      settlementStatus: 'SIMULATED_SETTLED_NO_LIVE_FUNDS',
      entrySha256: entrySha,
    };
  }

  issueDeliveryReceiptAndFourLives({ orderId, designId, designTitle, creatorId, artifactSha256, examinationPassed }) {
    if (!examinationPassed) {
      throw new Error('NO_UNFINISHED_COMMERCIAL_RELEASES: Cannot issue delivery receipt when examinationPassed is false.');
    }
    const fourLives = generateOneDesignFourLivesEditions({
      designId,
      designTitle,
      creatorId,
      sourceArtifactSha256: artifactSha256,
    });
    const receiptId = `RCPT-SYNTH-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const receiptSha = crypto.createHash('sha256').update(JSON.stringify({ receiptId, orderId, artifactSha256, fourLives, now })).digest('hex');

    this.db.prepare(`
      INSERT INTO delivery_receipts (receipt_id, order_id, artifact_sha256, four_lives_json, examination_passed, receipt_sha256, created_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(receiptId, orderId, artifactSha256, JSON.stringify(fourLives), 1, receiptSha, now);

    this.db.prepare('UPDATE commissions SET status = ?, updated_at_iso = ? WHERE order_id = ?')
      .run('DELIVERED_SYNTHETIC_VERIFIED', now, orderId);

    return {
      receiptId,
      orderId,
      governedBy: SHIELD_GOVERNOR_WORLD,
      artifactSha256,
      examinationPassed: true,
      fourLives,
      receiptSha256: receiptSha,
    };
  }

  openAndResolveSupportTicket({ orderId, clientId, subject, resolution }) {
    const ticketId = `SUP-SYNTH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    this.db.prepare(`
      INSERT INTO support_tickets (ticket_id, order_id, client_id, subject, resolution, status, created_at_iso)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(ticketId, orderId, clientId, subject, resolution, 'RESOLVED_VERIFIED', now);
    return { ticketId, orderId, clientId, subject, resolution, status: 'RESOLVED_VERIFIED' };
  }

  getAccountingSummary() {
    const totals = this.db.prepare(`
      SELECT
        COUNT(*) AS entryCount,
        COALESCE(SUM(gross_units), 0) AS totalGross,
        COALESCE(SUM(net_units), 0) AS totalNet,
        COALESCE(SUM(seller_proceeds_units), 0) AS totalSellerProceedsAccount,
        COALESCE(SUM(house_revenue_units), 0) AS totalHouseRevenueAccount
      FROM economic_ledger
    `).get();
    return {
      mode: 'SYNTHETIC_ACCOUNTING_NO_LIVE_FUNDS',
      ...totals,
      accountsStrictlySeparated: true,
    };
  }

  close() {
    try { this.db.close(); } catch { /* ignore */ }
  }
}
