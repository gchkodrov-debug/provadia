/**
 * PROVADIA v49.0.0-LIVE — UNIFIED API ROUTE MOUNT (/api/v49/*)
 * =========================================================================
 * Extends v48 routes with:
 *   - GET  /api/v49/status
 *   - GET  /api/v49/suites/catalog   (3 Super-Suites · 60 Blades · 25 Softwares · 10 PDFs · 8 Langs · 14 Currencies)
 *   - POST /api/v49/checkout/evaluate (-10% Coin/Contract Software vs 2-Rail Coin/777111 City Assets)
 *   - POST /api/v49/auth/web3-challenge & /api/v49/auth/web3-verify
 */

import crypto from 'node:crypto';
import { evaluateCheckoutPaymentLaw } from '../src/provadia_payment_law_v11.mjs';

export const V49_MOUNT_VERSION = '49.0.0-live';
export const FOUNDER_LIVE_CHECKOUT_GATE_V49 = 'REHEARSAL';
export const COIN_DISCOUNT_PCT_V49 = 10;

const SOFTWARE_OR_PDF_KINDS_V49 = new Set([
  'software',
  'super_suite_20in1',
  'dynasty_pack',
  'living_software',
  'certified_software',
  'hero_software',
  'onejobkits_pdf',
  'living_instrument_pdf',
]);

export function evaluateV49ServerCheckout(payload = {}) {
  const items = Array.isArray(payload.items) && payload.items.length
    ? payload.items
    : [{
        id: String(payload.itemId || payload.id || 'sovereign_empire_20in1'),
        kind: String(payload.itemKind || payload.kind || 'super_suite_20in1'),
        usdPrice: Number(payload.usdPrice ?? payload.usd ?? 499),
        qty: Math.max(1, Number(payload.qty || 1)),
      }];

  const rail = String(payload.rail || payload.selectedRail || 'provadia_coin').toLowerCase().trim();
  const depth = Number(payload.depth ?? payload.affiliateHierarchyDepth ?? 1);
  if (depth > 1) {
    return { ok: false, allowed: false, errorCode: 'ERR_MLM_MULTI_TIER_FORBIDDEN', message: 'Single-level direct W19 referrals only (depth === 1).' };
  }

  const hasSoftware = items.some((it) => SOFTWARE_OR_PDF_KINDS_V49.has(String(it.kind || 'software').toLowerCase()));
  const hasCityItem = items.some((it) => !SOFTWARE_OR_PDF_KINDS_V49.has(String(it.kind || 'software').toLowerCase()));

  if (hasSoftware && hasCityItem) {
    return { ok: false, allowed: false, errorCode: 'ERR_MIXED_CART_FIAT_FORBIDDEN', message: 'Software carts and Coin/Contract-only city asset carts cannot be mixed.' };
  }
  if (hasCityItem && (rail === 'stripe' || rail === 'paypal' || rail === 'card')) {
    return { ok: false, allowed: false, errorCode: 'ERR_MIXED_CART_FIAT_FORBIDDEN', message: 'Non-software city assets accept PROVADIA Coin or Chain 777111 Smart Contracts ONLY.' };
  }

  const baseUsdTotal = Number(items.reduce((sum, it) => sum + (Number(it.usdPrice ?? it.usd ?? 0) * Math.max(1, Number(it.qty || 1))), 0).toFixed(2));
  if (baseUsdTotal > 0) {
    const baseLaw = evaluateCheckoutPaymentLaw({
      itemCategory: hasCityItem ? 'property' : 'software',
      baseUsdPrice: baseUsdTotal,
      selectedMethod: rail === 'chain_777111_contracts' ? 'provadia_coin' : rail,
    });
    if (baseLaw && baseLaw.allowed === false) {
      return { ok: false, allowed: false, errorCode: baseLaw.reasonCode || 'ERR_PAYMENT_LAW_VIOLATION', message: baseLaw.reason || 'Blocked by Payment Law.' };
    }
  }

  const isDiscountedRail = rail === 'provadia_coin' || rail === 'chain_777111_contracts';
  const discountPct = isDiscountedRail ? COIN_DISCOUNT_PCT_V49 : 0;
  const finalUsdEquiv = Number((baseUsdTotal * (isDiscountedRail ? 0.90 : 1.0)).toFixed(2));

  const affId = payload.affiliateId ? String(payload.affiliateId).slice(0, 64) : null;
  const affRate = affId ? Math.min(30, Math.max(10, Number(payload.affiliateRatePct || 20))) : 0;
  const commissionUsd = affId ? Number(((finalUsdEquiv * affRate) / 100).toFixed(2)) : 0;

  return {
    ok: true,
    allowed: true,
    version: V49_MOUNT_VERSION,
    checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE_V49,
    rail,
    discountPercent: discountPct,
    baseUsdTotal,
    finalUsdEquiv,
    w19AffiliateSplit: affId ? { affiliateId: affId, depth: 1, ratePct: affRate, commissionUsd } : null,
    liveChargeExecuted: false,
    signAllowed: false,
    receiptStatus: 'FOUNDER_REHEARSAL_ORDER_TICKET',
    receiptId: `REH49-${Date.now().toString(36).toUpperCase()}`,
  };
}

const web3Challenges = new Map();

export async function handleV49TotalRoutes(req, res, url, method, ctx) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const { readJsonBody, sendJson, ironSalt, roomAndRpgCommsV21 } = ctx;

  if (method === 'GET' && p === '/api/v49/status') {
    const coturn = typeof roomAndRpgCommsV21?.getStatus === 'function' ? roomAndRpgCommsV21.getStatus().coturn : null;
    return sendJson(res, {
      ok: true,
      releaseId: 'PROVADIA_V49_0_0_LIVE',
      version: V49_MOUNT_VERSION,
      checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE_V49,
      coinDiscountPct: COIN_DISCOUNT_PCT_V49,
      superSuitesCount: 3,
      totalBladesCount: 60,
      standaloneSoftwaresCount: 25,
      oneJobKitsPdfsCount: 10,
      languagesCount: 8,
      currenciesCount: 14,
      authDoorsCount: 9,
      guestEntryAllowed: false,
      houseCloudAiSpendUsd: 0,
      ironSalt: ironSalt.getStatus(),
      coturn,
    });
  }

  if (method === 'GET' && p === '/api/v49/suites/catalog') {
    return sendJson(res, {
      ok: true,
      version: V49_MOUNT_VERSION,
      coinDiscountPct: COIN_DISCOUNT_PCT_V49,
      languages: ['EN', 'ES', 'PT-BR', 'JA', 'KO', 'ZH', 'DE', 'FR'],
      currencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'KRW', 'CNY', 'BRL', 'MXN', 'NGN', 'KES', 'ZAR', 'INR'],
      suites: [
        { id: 'hypernova_youth_20in1', ageBracket: '13-18', bladesCount: 20, usdPrice: 99.00, coinUsdPrice: 89.10 },
        { id: 'apex_creator_20in1', ageBracket: '18-25', bladesCount: 20, usdPrice: 249.00, coinUsdPrice: 224.10 },
        { id: 'sovereign_empire_20in1', ageBracket: '25-60', bladesCount: 20, usdPrice: 499.00, coinUsdPrice: 449.10, team10UsdPrice: 1499.00, team10CoinUsdPrice: 1349.10 },
        { id: 'all3_dynasty_pack', ageBracket: 'ALL-3', bladesCount: 60, usdPrice: 749.00, coinUsdPrice: 674.10 },
      ],
    });
  }

  if (method === 'POST' && p === '/api/v49/checkout/evaluate') {
    const body = await readJsonBody(req);
    const check = ironSalt.validateAiOrUserPayload(body);
    if (!check.ok) return sendJson(res, check, 400);
    const out = evaluateV49ServerCheckout(body);
    return sendJson(res, out, out.ok ? 200 : 400);
  }

  if (method === 'POST' && p === '/api/v49/auth/web3-challenge') {
    const body = await readJsonBody(req);
    const wallet = String(body.walletAddress || body.connector || 'guest').slice(0, 128);
    const nonce = crypto.randomBytes(16).toString('hex');
    web3Challenges.set(nonce, { wallet, createdAt: Date.now() });
    return sendJson(res, {
      ok: true,
      nonce,
      connector: String(body.connector || 'metamask'),
      message: `PROVADIA v49.0.0 Sovereign Sign-In Nonce: ${nonce}`,
      expiresInSec: 300,
    });
  }

  if (method === 'POST' && p === '/api/v49/auth/web3-verify') {
    const body = await readJsonBody(req);
    const nonce = String(body.nonce || '');
    const ch = web3Challenges.get(nonce);
    if (!ch || !body.signaturePreview) {
      return sendJson(res, { ok: false, errorCode: 'INVALID_WEB3_CHALLENGE', message: 'Valid nonce and wallet attestation required.' }, 400);
    }
    web3Challenges.delete(nonce);
    return sendJson(res, {
      ok: true,
      connector: body.connector || 'metamask',
      wallet: ch.wallet,
      verified: true,
      sessionToken: `w3_${crypto.randomBytes(16).toString('hex')}`,
    });
  }

  return false;
}
