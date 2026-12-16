/**
 * PROVADIA OPERATION IMPERIAL ARCHIPELAGO (v33.0.0-rc1)
 * §12 SUPPORT CONTEXT · §13 OWNER MANAGEMENT & RBAC · §14 RESALE SIM · §15 DUAL-NETWORK PAYMENT SIM · §17 HONEST AI ASSISTANTS
 *
 * STRICT FENCES:
 *   - SIMULATION ONLY: Zero live financial transactions, zero real signing, zero seed phrases, zero private keys
 *   - Zero hardcoded final commercial prices (Founder George retains sole final pricing authority §16)
 *   - Strict separation between Chain 777111 (PRV, 18 dec) and Solana Mainnet (PROVADIA Token-2022, 6 dec)
 *   - Strict Owner vs Platform Admin permission separation (§13)
 *   - Duplicate-sale CAS lock & bit-exact cancel/fail ownership invariance (§14, §22)
 *   - Real offline Solnik Mind v26 integration + clearly labeled deterministic scripted island concierges (§17)
 */

import {
  FOUNDER_PRICE_SCHEDULE_V1,
  getIslandPricingById,
  getResaleEscrowFeeSchedule,
} from '../../js/provadia_founder_price_schedule_v47.mjs';

const LS_OWNERSHIP_KEY = 'provadia.archipelago.v33.ownershipLedger';
const LS_RESALE_KEY = 'provadia.archipelago.v33.resaleMarket';
const LS_SUPPORT_KEY = 'provadia.archipelago.v33.supportInquiries';
const LS_AUDIT_KEY = 'provadia.archipelago.v33.auditLog';

export const DUAL_NETWORK_SETTLEMENT_SPECS = Object.freeze({
  CHAIN_777111_PRV_SIM: {
    id: 'CHAIN_777111_PRV_SIM',
    networkName: 'PROVADIA Sovereign Chain (Chain ID 777111 / 0xbdb97)',
    assetSymbol: 'PRV',
    decimals: 18,
    status: 'SIMULATION_ONLY_PENDING_FOUNDER_APPROVAL',
    warning: 'Isolated simulation ledger only. Live 22 contracts and founder balance untouched; DEX pool remains unseeded pending Founder MetaMask signature.',
  },
  SOLANA_PROVADIA_T2022_SIM: {
    id: 'SOLANA_PROVADIA_T2022_SIM',
    networkName: 'Solana Mainnet (Token-2022)',
    assetSymbol: 'PROVADIA',
    mintAddress: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    decimals: 6,
    status: 'SIMULATION_ONLY_PENDING_FOUNDER_APPROVAL',
    warning: 'Strictly separated from Chain 777111 PRV. Zero live wallet signing, zero real coin transfer during construction.',
  },
});

export const SUPPORT_ORDER_CATEGORIES_13 = Object.freeze([
  { id: 'ISLAND_ACQUISITION_INQUIRY', label: 'Private Island Acquisition Inquiry' },
  { id: 'RESIDENTIAL_PURCHASE', label: 'Residential Property Inquiry' },
  { id: 'ADDITIONAL_BUILDINGS', label: 'Additional Buildings Construction Request' },
  { id: 'ADDITIONAL_AD_DISPLAYS', label: 'Additional Holographic Advertising Displays' },
  { id: 'SMALL_AD_PANELS', label: 'Compact Walkway Holographic Panels' },
  { id: 'CUSTOM_FURNITURE', label: 'Custom Commissioned 3D Furniture' },
  { id: 'CUSTOM_APPLIANCES', label: 'Custom Commissioned Appliances' },
  { id: 'ARCHITECTURAL_ALTERATIONS', label: 'Architectural Alterations' },
  { id: 'INTERIOR_DECORATION', label: 'Interior Decoration & Bespoke Styling' },
  { id: 'BUSINESS_SETUP', label: 'In-Island Commercial Business Setup' },
  { id: 'AD_CAMPAIGN_ASSISTANCE', label: 'Advertising Campaign Setup & Review' },
  { id: 'OWNERSHIP_TRANSFER_ASSISTANCE', label: 'Authorized Ownership Transfer Assistance' },
  { id: 'TECHNICAL_ASSISTANCE', label: 'Technical Support & Accessibility Assistance' },
]);

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (_) {
    return fallback;
  }
}

function saveJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (_) {}
}

export class ProvadiaOwnershipAndCommercialSimV33 {
  constructor() {
    this.ledger = loadJson(LS_OWNERSHIP_KEY, {});
    this.resaleListings = loadJson(LS_RESALE_KEY, {});
    this.supportQueue = loadJson(LS_SUPPORT_KEY, []);
    this.auditLog = loadJson(LS_AUDIT_KEY, []);
    this.activeLocks = new Set(); // Prevents duplicate concurrent sales
  }

  _persistAll() {
    saveJson(LS_OWNERSHIP_KEY, this.ledger);
    saveJson(LS_RESALE_KEY, this.resaleListings);
    saveJson(LS_SUPPORT_KEY, this.supportQueue);
    saveJson(LS_AUDIT_KEY, this.auditLog);
  }

  _recordAudit(eventType, details) {
    this.auditLog.unshift({
      eventId: `AUD-${Date.now().toString(36)}-${Math.floor(Math.random() * 9999)}`,
      timestampUtc: new Date().toISOString(),
      mode: 'ISOLATED_SIMULATION',
      eventType,
      ...details,
    });
    if (this.auditLog.length > 200) this.auditLog.length = 200;
    this._persistAll();
  }

  getIslandRecord(islandId, islandMeta = null) {
    if (!this.ledger[islandId]) {
      this.ledger[islandId] = {
        islandId,
        ownerId: 'PROVADIA_TREASURY_PREVIEW',
        ownerDisplayName: 'PROVADIA Civilization (Available Preview)',
        acquiredMode: 'UNASSIGNED_PREVIEW',
        collaborators: [],
        profileTitle: islandMeta?.name || islandId,
        profileDescription: islandMeta?.summary || 'Infrastructure-connected PROVADIA private island civilization.',
        brandingTagline: 'PROVADIA IMPERIAL ARCHIPELAGO',
        visitorPermission: 'PUBLIC_EXPLORE_READ_ONLY', // PUBLIC_EXPLORE_READ_ONLY | INVITE_ONLY | COLLABORATORS_FURNISH
        businessListings: [],
        ownershipHistory: [
          { atUtc: '2026-12-14T00:00:00Z', from: 'GENESIS', to: 'PROVADIA_TREASURY_PREVIEW', mode: 'INITIAL_CONSTRUCTION_PREVIEW' },
        ],
        aggregatedVisitorStats: {
          sessionVisitsRecorded: 0,
          uniqueBuildingEntries: 0,
          disclosure: 'Aggregated local preview counters only — zero personal tracking, zero fabricated traffic.',
        },
        platformAdminAuthorityGranted: false, // §13 hard invariant: NEVER true for island owners!
      };
      this._persistAll();
    }
    return this.ledger[islandId];
  }

  recordVisit(islandId, islandMeta) {
    const rec = this.getIslandRecord(islandId, islandMeta);
    rec.aggregatedVisitorStats.sessionVisitsRecorded += 1;
    this._persistAll();
    return rec;
  }

  // §13 Owner Management (Strictly separated from Platform Administration!)
  updateOwnerProfile(islandId, actorId, patch) {
    const rec = this.getIslandRecord(islandId);
    if (actorId !== rec.ownerId) {
      return { ok: false, error: 'FORBIDDEN_NOT_ISLAND_OWNER', platformAdminUntouched: true };
    }
    // Reject any attempt to escalate to platform admin or touch other accounts
    if (patch.platformAdminAuthorityGranted === true || patch.otherCitizenAccounts) {
      return { ok: false, error: 'FORBIDDEN_PLATFORM_ADMIN_SEPARATION_VIOLATION' };
    }
    if (typeof patch.profileTitle === 'string') rec.profileTitle = patch.profileTitle.trim().slice(0, 64);
    if (typeof patch.profileDescription === 'string') rec.profileDescription = patch.profileDescription.trim().slice(0, 320);
    if (typeof patch.brandingTagline === 'string') rec.brandingTagline = patch.brandingTagline.trim().slice(0, 80);
    if (['PUBLIC_EXPLORE_READ_ONLY', 'INVITE_ONLY', 'COLLABORATORS_FURNISH'].includes(patch.visitorPermission)) {
      rec.visitorPermission = patch.visitorPermission;
    }
    if (Array.isArray(patch.collaborators)) {
      rec.collaborators = patch.collaborators.map((c) => String(c).trim()).filter(Boolean).slice(0, 20);
    }
    if (typeof patch.addBusinessName === 'string' && patch.addBusinessName.trim()) {
      rec.businessListings.push({
        id: `BIZ-${Date.now().toString(36)}`,
        name: patch.addBusinessName.trim().slice(0, 64),
        category: String(patch.addBusinessCategory || 'Commercial Showcase').slice(0, 40),
        addedAtUtc: new Date().toISOString(),
      });
    }
    rec.platformAdminAuthorityGranted = false;
    this._recordAudit('OWNER_PROFILE_UPDATED', { islandId, actorId });
    return { ok: true, record: rec };
  }

  /**
   * §14 & §15 ISOLATED PRIMARY PURCHASE SIMULATION
   * Supports outcome = 'COMPLETE' | 'CANCEL' | 'FAIL'
   * Proves cancelled/failed purchases leave ownership 100% unchanged and blocks duplicate concurrent sales.
   */
  simulatePrimaryPurchase({ islandId, buyerId, buyerDisplayName, networkId = 'CHAIN_777111_PRV_SIM', outcome = 'COMPLETE' }) {
    if (!DUAL_NETWORK_SETTLEMENT_SPECS[networkId]) {
      return { ok: false, error: 'INVALID_SETTLEMENT_NETWORK' };
    }
    if (this.activeLocks.has(islandId)) {
      return { ok: false, error: 'ERR_DUPLICATE_SALE_LOCK_ACTIVE' };
    }
    const pricing = getIslandPricingById(islandId);
    const rec = this.getIslandRecord(islandId);
    const beforeSnapshot = JSON.stringify(rec);

    if (pricing && pricing.isCrownReserve && outcome === 'COMPLETE') {
      this._recordAudit('PRIMARY_PURCHASE_BLOCKED_IA30_CROWN_RESERVE', { islandId, attemptedBuyer: buyerId, reserveUsd: pricing.reserveUsd });
      return {
        ok: false,
        error: 'FOUNDER_CROWN_RESERVE_INQUIRY_ONLY',
        mode: pricing.mode,
        reserveUsd: pricing.reserveUsd,
        ownershipUnchanged: JSON.stringify(rec) === beforeSnapshot,
        signAllowed: false,
      };
    }

    // Prevent duplicate purchase of an already privately owned island (must go through Secondary Resale!)
    if (rec.ownerId !== 'PROVADIA_TREASURY_PREVIEW') {
      this._recordAudit('PRIMARY_PURCHASE_BLOCKED_ALREADY_OWNED', { islandId, attemptedBuyer: buyerId, currentOwner: rec.ownerId });
      return {
        ok: false,
        error: 'ERR_ISLAND_ALREADY_OWNED_USE_RESALE',
        ownershipUnchanged: JSON.stringify(rec) === beforeSnapshot,
        currentOwnerId: rec.ownerId,
        signAllowed: false,
      };
    }

    this.activeLocks.add(islandId);
    try {
      if (outcome === 'CANCEL' || outcome === 'FAIL') {
        this._recordAudit(`PRIMARY_PURCHASE_SIM_${outcome}`, { islandId, buyerId, networkId, ownershipUnchanged: true, cancelOrFailFeePct: 0 });
        return {
          ok: false,
          simulatedOutcome: outcome,
          reason: outcome === 'CANCEL' ? 'USER_CANCELLED_BEFORE_CONFIRMATION' : 'SIMULATED_SETTLEMENT_REJECTED',
          ownershipUnchanged: JSON.stringify(this.ledger[islandId]) === beforeSnapshot,
          currentOwnerId: rec.ownerId,
          cancelOrFailFeePct: 0,
          liveFundsMoved: false,
          signAllowed: false,
        };
      }

      const prevOwner = rec.ownerId;
      rec.ownerId = buyerId;
      rec.ownerDisplayName = buyerDisplayName || buyerId;
      rec.acquiredMode = `SIMULATED_ACQUISITION_${networkId}`;
      rec.platformAdminAuthorityGranted = false;
      rec.ownershipHistory.push({
        atUtc: new Date().toISOString(),
        from: prevOwner,
        to: buyerId,
        mode: `SIMULATED_PRIMARY_PURCHASE (${networkId})`,
        pricingNote: pricing ? `${pricing.priceDisplay} (SIMULATION_ONLY — signAllowed: false)` : 'SIMULATION_ONLY',
      });
      this._recordAudit('PRIMARY_PURCHASE_SIM_COMPLETED', {
        islandId,
        from: prevOwner,
        to: buyerId,
        networkId,
        deedUsd: pricing?.oneTimeDeedUsd ?? null,
        provadiaCoinUsdEquiv: pricing?.provadiaCoinUsdEquiv ?? null,
      });
      return {
        ok: true,
        simulatedOutcome: 'COMPLETE',
        islandId,
        tierKey: pricing?.tierKey || null,
        deedUsd: pricing?.oneTimeDeedUsd ?? null,
        provadiaCoinUsdEquiv: pricing?.provadiaCoinUsdEquiv ?? null,
        year1UpkeepUsd: pricing?.year1UpkeepUsd ?? 0,
        cancelOrFailFeePct: 0,
        network: DUAL_NETWORK_SETTLEMENT_SPECS[networkId],
        liveFundsMoved: false,
        signAllowed: false,
        record: rec,
      };
    } finally {
      this.activeLocks.delete(islandId);
    }
  }

  /**
   * §14 SECONDARY MARKETPLACE & RESALE SIMULATION
   */
  createResaleListing({ islandId, ownerId, requestedUnitsLabel, settlementNetwork = 'CHAIN_777111_PRV_SIM', includedImprovements = '', feeBpsPreview = null, customCreatorAsset = false }) {
    const rec = this.getIslandRecord(islandId);
    if (rec.ownerId !== ownerId) {
      return { ok: false, error: 'FORBIDDEN_ONLY_CURRENT_OWNER_MAY_LIST' };
    }
    if (this.resaleListings[islandId]?.status === 'ACTIVE_LISTING_SIM') {
      return { ok: false, error: 'ERR_DUPLICATE_RESALE_LISTING' };
    }
    const feeSchedule = getResaleEscrowFeeSchedule(islandId, { customCreatorAsset });
    const resolvedFeeBps = Number.isFinite(Number(feeBpsPreview)) && feeBpsPreview !== null
      ? Number(feeBpsPreview)
      : feeSchedule.platformFeeBps;
    const listing = {
      listingId: `RSL-${islandId}-${Date.now().toString(36)}`,
      islandId,
      sellerId: ownerId,
      requestedPriceNotice: String(requestedUnitsLabel || 'Owner-Requested Terms (Founder Schedule v1.0.0 Escrow Rules)').slice(0, 80),
      settlementNetwork,
      includedImprovements: String(includedImprovements || 'Includes current saved furnishings & owner ad placements').slice(0, 240),
      platformFeeBpsPreview: resolvedFeeBps,
      platformFeePct: resolvedFeeBps / 100,
      isCollectionCCapped: feeSchedule.isCollectionCCapped,
      customCreatorRoyaltyPct: FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule.secondaryResaleEscrowFees.customCreatorRoyaltyPct,
      cancelOrFailFeePct: FOUNDER_PRICE_SCHEDULE_V1.categories2To9Schedule.secondaryResaleEscrowFees.cancelOrFailFeePct,
      nonGuaranteeDisclosure: 'Requested resale price is set by the seller and never guaranteed. PROVADIA makes no promise of returns, appreciation, liquidity, or profit. Platform infrastructure remains PROVADIA-owned; only eligible digital island rights transfer upon authorized completion.',
      status: 'ACTIVE_LISTING_SIM',
      offers: [],
      createdAtUtc: new Date().toISOString(),
    };
    this.resaleListings[islandId] = listing;
    this._recordAudit('RESALE_LISTING_CREATED_SIM', { islandId, sellerId: ownerId, listingId: listing.listingId, platformFeeBpsPreview: resolvedFeeBps });
    return { ok: true, listing };
  }

  withdrawResaleListing({ islandId, ownerId }) {
    const l = this.resaleListings[islandId];
    if (!l || l.status !== 'ACTIVE_LISTING_SIM') return { ok: false, error: 'NO_ACTIVE_LISTING' };
    if (l.sellerId !== ownerId) return { ok: false, error: 'FORBIDDEN_NOT_SELLER' };
    l.status = 'WITHDRAWN_SIM';
    l.withdrawnAtUtc = new Date().toISOString();
    this._recordAudit('RESALE_LISTING_WITHDRAWN_SIM', { islandId, sellerId: ownerId });
    return { ok: true, listing: l };
  }

  submitResaleOffer({ islandId, buyerId, buyerDisplayName, offerTerms }) {
    const l = this.resaleListings[islandId];
    if (!l || l.status !== 'ACTIVE_LISTING_SIM') return { ok: false, error: 'LISTING_NOT_ACTIVE' };
    if (l.sellerId === buyerId) return { ok: false, error: 'CANNOT_OFFER_ON_OWN_LISTING' };
    const offer = {
      offerId: `OFR-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`,
      buyerId,
      buyerDisplayName: buyerDisplayName || buyerId,
      offerTerms: String(offerTerms || 'Simulated Offer — Subject to Authorized Transfer').slice(0, 120),
      status: 'PENDING_OWNER_REVIEW',
      createdAtUtc: new Date().toISOString(),
    };
    l.offers.push(offer);
    this._recordAudit('RESALE_OFFER_SUBMITTED_SIM', { islandId, buyerId, offerId: offer.offerId });
    return { ok: true, offer, listing: l };
  }

  resolveResaleOffer({ islandId, sellerId, offerId, decision = 'ACCEPT', failSimulation = false }) {
    const l = this.resaleListings[islandId];
    const rec = this.getIslandRecord(islandId);
    if (!l || l.status !== 'ACTIVE_LISTING_SIM') return { ok: false, error: 'LISTING_NOT_ACTIVE' };
    if (l.sellerId !== sellerId || rec.ownerId !== sellerId) return { ok: false, error: 'FORBIDDEN_NOT_OWNER' };
    const offer = l.offers.find((o) => o.offerId === offerId);
    if (!offer || offer.status !== 'PENDING_OWNER_REVIEW') return { ok: false, error: 'OFFER_NOT_PENDING' };

    const beforeSnapshot = JSON.stringify(rec);
    if (decision === 'DECLINE') {
      offer.status = 'DECLINED_SIM';
      this._recordAudit('RESALE_OFFER_DECLINED_SIM', { islandId, offerId });
      return { ok: true, decision: 'DECLINED', ownershipUnchanged: JSON.stringify(rec) === beforeSnapshot, listing: l };
    }
    if (failSimulation) {
      offer.status = 'FAILED_SETTLEMENT_SIM';
      this._recordAudit('RESALE_TRANSFER_FAILED_SIM', { islandId, offerId, ownershipUnchanged: true });
      return { ok: false, error: 'SIMULATED_TRANSFER_FAILED', ownershipUnchanged: JSON.stringify(rec) === beforeSnapshot };
    }

    // Atomic simulated rights transfer + collaborator revocation
    offer.status = 'ACCEPTED_TRANSFERRED_SIM';
    l.status = 'COMPLETED_TRANSFER_SIM';
    l.completedAtUtc = new Date().toISOString();
    rec.ownerId = offer.buyerId;
    rec.ownerDisplayName = offer.buyerDisplayName;
    rec.collaborators = []; // Revoke prior collaborators atomically on transfer!
    rec.acquiredMode = `SIMULATED_SECONDARY_RESALE (${l.settlementNetwork})`;
    rec.platformAdminAuthorityGranted = false;
    rec.ownershipHistory.push({
      atUtc: new Date().toISOString(),
      from: sellerId,
      to: offer.buyerId,
      mode: `SIMULATED_SECONDARY_RESALE (${l.listingId})`,
      platformFeeBpsPreview: l.platformFeeBpsPreview,
    });
    this._recordAudit('RESALE_TRANSFER_COMPLETED_SIM', { islandId, from: sellerId, to: offer.buyerId, listingId: l.listingId });
    return { ok: true, decision: 'ACCEPTED', newOwnerId: offer.buyerId, liveFundsMoved: false, record: rec, listing: l };
  }

  /**
   * §12 CUSTOMER SUPPORT & CUSTOM ORDER PREPARATION (Mandatory Citizen Approval!)
   */
  prepareSupportDraft({ islandId, propertyId, serviceType, citizenId, citizenName, notes = '' }) {
    const cat = SUPPORT_ORDER_CATEGORIES_13.find((c) => c.id === serviceType) || SUPPORT_ORDER_CATEGORIES_13[0];
    return {
      draftId: `SUP-DRAFT-${Date.now().toString(36)}`,
      islandId,
      propertyId: propertyId || `${islandId}_RESIDENCE`,
      serviceType: cat.id,
      serviceLabel: cat.label,
      citizenId,
      citizenName,
      notes: String(notes || '').slice(0, 600),
      requiresCitizenApproval: true,
      publicRoutingPolicy: 'Customer Support Desk (zero private credentials or internal mailbox addresses exposed)',
    };
  }

  submitApprovedSupportInquiry(draft, { citizenExplicitlyApproved = false } = {}) {
    if (!citizenExplicitlyApproved) {
      return { ok: false, error: 'CITIZEN_EXPLICIT_APPROVAL_REQUIRED' };
    }
    const ticket = {
      ticketId: `PRV-SUP-${Date.now().toString(36).toUpperCase()}`,
      ...draft,
      approvedByCitizen: true,
      status: 'RECORDED_IN_STAGING_QUEUE',
      quotationStage: 'PENDING_REVIEW',
      submittedAtUtc: new Date().toISOString(),
      liveDeliveryNote: 'Isolated v33 staging record (connects to /api/panel/support/message upon post-Guardian production promotion).',
    };
    this.supportQueue.unshift(ticket);
    this._recordAudit('SUPPORT_INQUIRY_CITIZEN_APPROVED', { ticketId: ticket.ticketId, islandId: ticket.islandId, serviceType: ticket.serviceType });
    return { ok: true, ticket };
  }

  /**
   * §17 HONEST AI RESIDENT & BUSINESS ASSISTANT RESPONDER
   * Distinguishes real offline Solnik Mind v26 from deterministic scripted island concierges.
   */
  async askIslandAssistant({ island, role = 'SOLNIK', question, solnikOfflineFn = null }) {
    const q = String(question || '').trim();
    if (!q) return { ok: false, error: 'EMPTY_QUESTION' };

    if (role === 'SOLNIK' && typeof solnikOfflineFn === 'function') {
      const res = await solnikOfflineFn(q);
      return {
        ok: true,
        assistantName: 'SOLNIK INSIDE',
        capabilityClass: 'LIVE_OFFLINE_ENGINE',
        engineLabel: 'Solnik Offline Mind v26 ($0.00 deterministic + BM25, zero network required)',
        answer: res?.answer || res?.text || String(res || ''),
      };
    }

    // Honest deterministic scripted concierge (NEVER represented as live LLM reasoning!)
    const ql = q.toLowerCase();
    const pricing = getIslandPricingById(island.id);
    let reply = `Welcome to ${island.name} (${island.id}). I am a deterministic scripted island concierge — not a live online LLM. `;
    if (/price|cost|buy|purchase|acquire|fee|agent|coin/.test(ql)) {
      reply += `Founder Schedule v${FOUNDER_PRICE_SCHEDULE_V1.founderScheduleVersion}: ${pricing ? pricing.priceDisplay : island.priceDisplay}. Touring all 30 islands, WA13 Home, 29 RPG Worlds, and your FC-021 3D Personal AI Agent are $0.00 FREE forever. Secondary resale escrow is ${pricing?.resaleFeePct ?? 3.5}% (Collection C capped at 2.5%, 0% on cancel/fail). Live wallet signing remains simulation-fenced until explicit owner confirmation.`;
    } else if (/furnish|home|room|interior/.test(ql)) {
      reply += `Walk into ${island.residenceName} to open the Furnishing Studio with 38 sculpted 3D furniture & appliance pieces across 6 categories, collision & doorway validation, undo/redo, and named saved layouts.`;
    } else if (/ad|billboard|hologram/.test(ql)) {
      reply += `All 7 holographic display formats (A–G) are physically mounted here, including the Monumental Acquisition Billboard above the harbor and the muted 3.5-second video loop totem.`;
    } else if (/travel|atlantis|home|transport|return/.test(ql)) {
      reply += `Arrival uses ${island.transportMode}. You can return to Atlantis Waterfront, visit your free WA13 Home, or jump to any of the 30 islands at any time while keeping your Passport identity.`;
    } else {
      reply += `${island.summary} Key buildings: ${island.landmarkName} (Civic), ${island.residenceName} (Furnishable Residence), and ${island.commercialName} (Commercial Hall).`;
    }
    return {
      ok: true,
      assistantName: `${island.name.split(' ')[0]} Concierge`,
      capabilityClass: 'DETERMINISTIC_SCRIPTED_CONCIERGE',
      engineLabel: 'Scripted Island Dossier Responder (honestly non-LLM; $0.00)',
      answer: reply,
    };
  }

  getFullState(islandId, islandMeta = null) {
    return {
      record: this.getIslandRecord(islandId, islandMeta),
      resaleListing: this.resaleListings[islandId] || null,
      supportTickets: this.supportQueue.filter((t) => !islandId || t.islandId === islandId),
      recentAudit: this.auditLog.slice(0, 15),
      settlementNetworks: Object.values(DUAL_NETWORK_SETTLEMENT_SPECS),
      supportCategories: SUPPORT_ORDER_CATEGORIES_13,
    };
  }
}
