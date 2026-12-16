/**
 * PROVADIA v47.1.0 — COIN-FIRST -20% LIVING GRID ESCROW FLOW
 * ============================================================================
 * Pure ES Module · Zero external deps · Zero custody · Zero live tx signing.
 *
 * Canonical Pricing Law:
 *   - Base USD price:          $245.00 USD (completion-only billing)
 *   - Coin-First PROVADIA:     $196.00 USD equiv (-20% PROVADIA discount)
 *   - Creator Supply / Fee Cut: 0% forever
 *   - Unsuccessful Launch Fee:  $0.00
 *   - Chain 777111 Escrow:      ProvadiaChamberEscrow (0x610178dA211FEF7D417bC0e6FeD39F05609AD788)
 *   - Solana Mainnet Mint:      9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump (6 decimals)
 *
 * Strictly separates Chain 777111 PRV from Solana Mainnet PROVADIA.
 * Estimates NEVER enable signing (`signAllowed: false`).
 */

import {
  FOUNDER_PRICE_SCHEDULE_V1,
  quoteFounderScheduleItem,
} from './provadia_founder_price_schedule_v47.mjs';

export { FOUNDER_PRICE_SCHEDULE_V1, quoteFounderScheduleItem };

export const AGENT_FEE_USD = 0;
export const PROVADIA_COIN_DISCOUNT_PCT = 20;
export const META_GATE_MIN_SCORE = 95;

export const LIVING_GRID_ESCROW_CONFIG = Object.freeze({
  version: '47.1.0',
  baseUsd: 245,
  coinFirstDiscountPct: 20,
  coinFirstUsdEquivalent: 196,
  creatorCutPct: 0,
  unsuccessfulLaunchUsd: 0,
  billingRule: 'COMPLETION_ONLY_AFTER_VERIFIED_DELIVERY',
  escrowContract777111: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788',
  chainId777111: 777111,
  solanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  solanaPool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  nonCustodial: true,
});

export function quoteLivingGridEscrow({
  baseUsd = LIVING_GRID_ESCROW_CONFIG.baseUsd,
  paymentRail = 'PROVADIA_COIN_FIRST',
  liveSpotPriceUsd = null,
  verifiedDeliveryComplete = false,
} = {}) {
  const cleanBase = Number(baseUsd);
  if (!Number.isFinite(cleanBase) || cleanBase <= 0) {
    return { ok: false, errorCode: 'INVALID_BASE_USD', signAllowed: false };
  }
  const rail = String(paymentRail || 'PROVADIA_COIN_FIRST').toUpperCase();
  const isCoinFirst = rail === 'PROVADIA_COIN_FIRST' || rail === 'PROVADIA';
  const discountPct = isCoinFirst ? LIVING_GRID_ESCROW_CONFIG.coinFirstDiscountPct : 0;
  const savingsUsd = Number(((cleanBase * discountPct) / 100).toFixed(2));
  const netUsd = Number((cleanBase - savingsUsd).toFixed(2));

  let estimatedProvadiaTokens = null;
  let tokenQuoteStatus = 'NOT_APPLICABLE_USD_RAIL';
  if (isCoinFirst) {
    const spot = Number(liveSpotPriceUsd);
    if (Number.isFinite(spot) && spot > 0) {
      const est = netUsd / spot;
      // Physical 1B total supply guard
      if (est > 0 && est < 1_000_000_000) {
        estimatedProvadiaTokens = Number(est.toFixed(2));
        tokenQuoteStatus = 'ESTIMATE_ONLY_FROM_LIVE_SPOT';
      } else {
        tokenQuoteStatus = 'UNAVAILABLE_SPOT_OUT_OF_SUPPLY_BOUNDS';
      }
    } else {
      tokenQuoteStatus = 'UNAVAILABLE_AWAITING_LIVE_SPOT';
    }
  }

  return {
    ok: true,
    paymentRail: isCoinFirst ? 'PROVADIA_COIN_FIRST' : 'USD_STANDARD',
    baseUsd: Number(cleanBase.toFixed(2)),
    discountPct,
    savingsUsd,
    netUsd,
    estimatedProvadiaTokens,
    tokenQuoteStatus,
    billingRule: LIVING_GRID_ESCROW_CONFIG.billingRule,
    releaseEligible: Boolean(verifiedDeliveryComplete),
    earlyCollectionBlocked: !verifiedDeliveryComplete,
    escrowContract777111: LIVING_GRID_ESCROW_CONFIG.escrowContract777111,
    signAllowed: false, // Estimates never enable signing; explicit wallet connect + verified delivery required
    nonCustodial: true,
  };
}

export function buildEscrowReleaseGuard({ orderId, deliverySha256, customerAccepted, metaGateScore } = {}) {
  const reasons = [];
  if (!orderId || typeof orderId !== 'string') reasons.push('MISSING_ORDER_ID');
  if (!/^[0-9a-f]{64}$/i.test(String(deliverySha256 || ''))) reasons.push('MISSING_VERIFIED_DELIVERY_SHA256');
  if (customerAccepted !== true) reasons.push('CUSTOMER_ACCEPTANCE_REQUIRED');
  if (!Number.isFinite(Number(metaGateScore)) || Number(metaGateScore) < 95) reasons.push('META_GATE_BELOW_95');

  return {
    eligibleForCompletionRelease: reasons.length === 0,
    httpStatus: reasons.length === 0 ? 200 : 409,
    errorCode: reasons.length === 0 ? null : 'ERR_EARLY_COLLECTION_FORBIDDEN_COMPLETION_ONLY',
    reasons,
    zeroFailedLaunchFeeUsd: 0,
    creatorCutPct: 0,
  };
}

const ALLOWED_COIN_FIRST_RAILS = new Set(['SOLANA_MAINNET_PROVADIA_SIM', 'CHAIN_777111_PRV_SIM', 'PROVADIA_COIN_FIRST', 'PROVADIA']);

export function computeCoinFirstDiscount(baseUsd = LIVING_GRID_ESCROW_CONFIG.baseUsd, paymentRail = 'SOLANA_MAINNET_PROVADIA_SIM') {
  const cleanBase = Number(baseUsd);
  const rail = String(paymentRail || '').toUpperCase();
  if (!ALLOWED_COIN_FIRST_RAILS.has(rail)) {
    return { ok: false, code: 'ERR_FORBIDDEN_PAYMENT_RAIL', rail, agentFeeUsd: 0, signAllowed: false };
  }
  if (!Number.isFinite(cleanBase) || cleanBase <= 0) {
    return { ok: false, code: 'INVALID_BASE_USD', agentFeeUsd: 0, signAllowed: false };
  }
  const discountUsd = Number(((cleanBase * PROVADIA_COIN_DISCOUNT_PCT) / 100).toFixed(2));
  const netProvadiaUsdEquiv = Number((cleanBase - discountUsd).toFixed(2));
  return {
    ok: true,
    rail,
    baseUsd: cleanBase,
    discountPct: PROVADIA_COIN_DISCOUNT_PCT,
    discountUsd,
    netProvadiaUsdEquiv,
    agentFeeUsd: AGENT_FEE_USD,
    creatorCutPct: 0,
    signAllowed: false,
  };
}

export function createLivingGridEscrowController() {
  const activeByAsset = new Map();
  let seq = 0;
  return {
    openEscrow({ assetId, buyerPlayerId, sellerPlayerId, baseUsd = 245, rail = 'SOLANA_MAINNET_PROVADIA_SIM' } = {}) {
      if (!assetId || !buyerPlayerId || !sellerPlayerId) {
        return { ok: false, code: 'ERR_MISSING_ESCROW_PARTIES', signAllowed: false };
      }
      const existing = activeByAsset.get(assetId);
      if (existing && existing.state === 'OPEN_LOCKED') {
        return { ok: false, code: 'ERR_DUPLICATE_ESCROW_LOCK', activeEscrowId: existing.escrowId, signAllowed: false };
      }
      const quote = computeCoinFirstDiscount(baseUsd, rail);
      if (!quote.ok) return quote;
      const escrow = {
        escrowId: `ESC-V47-${++seq}`,
        assetId,
        buyerPlayerId,
        sellerPlayerId,
        rail: quote.rail,
        baseUsd: quote.baseUsd,
        netProvadiaUsdEquiv: quote.netProvadiaUsdEquiv,
        discountUsd: quote.discountUsd,
        chargedUsd: 0,
        agentFeeUsd: AGENT_FEE_USD,
        state: 'OPEN_LOCKED',
        signAllowed: false,
      };
      activeByAsset.set(assetId, escrow);
      return { ok: true, escrow: { ...escrow }, signAllowed: false };
    },
    completeEscrow({ assetId, escrowId, metaGateScore, placementVerified } = {}) {
      const escrow = activeByAsset.get(assetId);
      if (!escrow || escrow.escrowId !== escrowId || escrow.state !== 'OPEN_LOCKED') {
        return { ok: false, code: 'ERR_ESCROW_NOT_OPEN', signAllowed: false };
      }
      if (!Number.isFinite(Number(metaGateScore)) || Number(metaGateScore) < META_GATE_MIN_SCORE) {
        return { ok: false, code: 'ERR_META_GATE_BELOW_95', signAllowed: false };
      }
      if (placementVerified !== true) {
        return { ok: false, code: 'ERR_PLACEMENT_NOT_VERIFIED', signAllowed: false };
      }
      escrow.state = 'COMPLETED_SIM_READY_FOR_NONCUSTODIAL_SIGN';
      escrow.metaGateScore = Number(metaGateScore);
      return { ok: true, escrow: { ...escrow }, signAllowed: false };
    },
    cancelOrFailEscrow({ assetId, escrowId } = {}) {
      const escrow = activeByAsset.get(assetId);
      if (!escrow || escrow.escrowId !== escrowId) {
        return { ok: false, code: 'ERR_ESCROW_NOT_FOUND' };
      }
      escrow.state = 'CANCELLED_ROLLED_BACK';
      escrow.chargedUsd = 0;
      activeByAsset.delete(assetId);
      return { ok: true, escrowId, chargedUsd: 0, invariantHeld: true };
    },
  };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_LIVING_GRID_ESCROW_V47 = {
    FOUNDER_PRICE_SCHEDULE_V1,
    LIVING_GRID_ESCROW_CONFIG,
    AGENT_FEE_USD,
    PROVADIA_COIN_DISCOUNT_PCT,
    META_GATE_MIN_SCORE,
    quoteLivingGridEscrow,
    quoteFounderScheduleItem,
    buildEscrowReleaseGuard,
    computeCoinFirstDiscount,
    createLivingGridEscrowController,
  };
}
