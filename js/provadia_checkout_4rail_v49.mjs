/**
 * PROVADIA v49.0.0 — TWO-TIER PAYMENT LAW & 4-RAIL SOFTWARE CHECKOUT (-10% COIN/CONTRACTS)
 * ==========================================================================================
 * Enforces Founder George's Exact Payment Law across provadiacoin.com, 29 Worlds & 5 Apps:
 *   1. ALL SOFTWARE PRODUCTS (3x 20-in-1 Super-Suites, Dynasty Pack $749, Team 10-Seat $1499,
 *      25 Standalone Living Softwares, Ivo Cyborg Desk & 10 OneJobKits Living Instrument PDFs):
 *        Offer ALL 4 CHECKOUT RAILS side-by-side behind FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL' (FVR-19):
 *          - stripe                    -> Full Standard Price (100%)
 *          - paypal                    -> Full Standard Price (100%)
 *          - provadia_coin             -> Automatic -10% Sovereign Discount (price * 0.90)
 *          - chain_777111_contracts    -> Automatic -10% Sovereign Discount (price * 0.90) + Deed Stamp
 *   2. ALL NON-SOFTWARE DIGITAL CITY ASSETS (3D land parcels, building deeds, avatar artifacts,
 *      district charters, NFTs, islands & in-city services) & Mixed Carts:
 *        - ZERO Stripe buttons, ZERO PayPal buttons.
 *        - STRICTLY PROVADIA Coin or 22 Chain 777111 Smart Contracts ONLY.
 *        - Hard-rejects fiat or mixed carts with ERR_MIXED_CART_FIAT_FORBIDDEN.
 *   3. W19 Affiliate Attribution (?ref=...) auto-capture + single-level 10%-30% commission
 *      (depth > 1 triggers ERR_MLM_MULTI_TIER_FORBIDDEN).
 */

import { i18nFx } from '../src/suites/engine/i18n_fx_engine.mjs';
import { FOUNDER_LIVE_CHECKOUT_GATE, isRetiredCommodityId } from './provadia_v48_living_catalog.mjs';

export const CHECKOUT_4RAIL_V49_VERSION = '49.0.0-live';
export const COIN_DISCOUNT_PCT_V49 = 10;
export const COIN_MULTIPLIER_V49 = 0.90;

const LS_AFFILIATE_REF = 'provadia.v49.affiliateRef';

const SOFTWARE_KIND_SET = new Set([
  'software',
  'super_suite_20in1',
  'dynasty_pack',
  'hero_software',
  'certified_software',
  'living_software',
  'onejobkits_pdf',
  'living_instrument_pdf',
]);

const CONTRACTS_PIPELINE_22 = Object.freeze([
  { step: 1, contract: 'ProvadiaOracleHub', role: 'Price Attestation' },
  { step: 2, contract: 'ProvadiaConstantProductDEX', role: 'Coin Swap Quote' },
  { step: 3, contract: 'ProvadiaChamberEscrow', role: 'Completion Escrow' },
  { step: 4, contract: 'ProvadiaMerchantCommerce', role: 'W19 Single-Level Split' },
  { step: 5, contract: 'ProvadiaPropertyAndProductDeeds', role: 'Perpetual Deed Hash' },
  { step: 6, contract: 'ProvadiaProvenanceAndNotary', role: 'SHA-256 Ownership Stamp' },
]);

export function captureAffiliateRefFromUrl() {
  if (typeof window === 'undefined') return null;
  try {
    const ref = new URLSearchParams(window.location.search || '').get('ref');
    if (ref && ref.trim()) {
      const clean = ref.trim().slice(0, 64);
      window.localStorage?.setItem(LS_AFFILIATE_REF, clean);
      window.sessionStorage?.setItem(LS_AFFILIATE_REF, clean);
      return clean;
    }
    return window.localStorage?.getItem(LS_AFFILIATE_REF) || window.sessionStorage?.getItem(LS_AFFILIATE_REF) || null;
  } catch {
    return null;
  }
}

export function normalizeV49Category(item) {
  const raw = String(item?.itemCategory ?? item?.kind ?? 'software').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (raw === 'onejobkits_pdf' || raw === 'living_instrument_pdf') return 'onejobkits_pdf';
  if (SOFTWARE_KIND_SET.has(raw)) return 'software';
  return raw;
}

export function evaluateV49Checkout({
  items = [],
  selectedRail = 'provadia_coin',
  affiliateId = null,
  affiliateRatePct = 20,
  affiliateHierarchyDepth = 1,
} = {}) {
  const list = Array.isArray(items) && items.length > 0 ? items : [];
  if (list.length === 0) {
    return { ok: false, statusCode: 400, code: 'EMPTY_CART', message: 'Cart cannot be empty.', liveCaptureExecuted: false, signAllowed: false };
  }

  for (const it of list) {
    if (isRetiredCommodityId(it?.id || it?.code)) {
      return { ok: false, statusCode: 400, code: 'RETIRED_COMMODITY_TEMPLATE', message: 'Retired #503-#650 template rejected.', liveCaptureExecuted: false, signAllowed: false };
    }
  }

  const cats = list.map((it) => normalizeV49Category(it));
  const hasSoftware = cats.some((c) => c === 'software' || c === 'onejobkits_pdf');
  const hasCityAsset = cats.some((c) => c !== 'software' && c !== 'onejobkits_pdf');

  if (hasSoftware && hasCityAsset) {
    return {
      ok: false,
      statusCode: 400,
      code: 'ERR_MIXED_CART_FIAT_FORBIDDEN',
      message: 'ERR_MIXED_CART_FIAT_FORBIDDEN: Software products and Coin/Contract-only city assets cannot be mixed.',
      renderStripeButton: false,
      renderPayPalButton: false,
      allowedRails: [],
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  const cleanRail = String(selectedRail || 'provadia_coin').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (cleanRail === 'ebay') {
    return { ok: false, statusCode: 400, code: 'ERR_EBAY_RAIL_BLOCKED', message: 'eBay is hard-blocked.', liveCaptureExecuted: false, signAllowed: false };
  }
  if (Number(affiliateHierarchyDepth) > 1) {
    return { ok: false, statusCode: 400, code: 'ERR_MLM_MULTI_TIER_FORBIDDEN', message: 'W19 strictly enforces single-level commissions (depth === 1). MLM is forbidden.', liveCaptureExecuted: false, signAllowed: false };
  }

  const baseUsd = Number(list.reduce((s, it) => s + Math.max(0, Number(it?.usd ?? it?.usdPrice ?? it?.baseUsdPrice ?? 0)), 0).toFixed(2));
  if (baseUsd <= 0) {
    return { ok: false, statusCode: 400, code: 'INVALID_TOTAL_USD', message: 'Cart total must be positive.', liveCaptureExecuted: false, signAllowed: false };
  }

  const isPureSoftware = hasSoftware && !hasCityAsset;
  const allowedRails = isPureSoftware
    ? ['stripe', 'paypal', 'provadia_coin', 'chain_777111_contracts']
    : ['provadia_coin', 'chain_777111_contracts'];

  if (!isPureSoftware && (cleanRail === 'stripe' || cleanRail === 'paypal' || cleanRail === 'card')) {
    return {
      ok: false,
      statusCode: 400,
      code: 'ERR_MIXED_CART_FIAT_FORBIDDEN',
      message: 'ERR_MIXED_CART_FIAT_FORBIDDEN: Digital city land, buildings, avatars, island deeds & in-city services settle STRICTLY in PROVADIA Coin or Chain 777111 Contracts only.',
      renderStripeButton: false,
      renderPayPalButton: false,
      allowedRails,
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  if (!allowedRails.includes(cleanRail)) {
    return { ok: false, statusCode: 400, code: 'UNSUPPORTED_RAIL', message: `Unsupported rail: ${cleanRail}`, allowedRails, liveCaptureExecuted: false, signAllowed: false };
  }

  const isDiscountRail = cleanRail === 'provadia_coin' || cleanRail === 'chain_777111_contracts';
  const hasWa03MintOnly = list.length === 1 && /living_mint|wa03/i.test(String(list[0]?.id || list[0]?.code || ''));
  const discPct = !isPureSoftware ? 0 : (hasWa03MintOnly ? 20 : COIN_DISCOUNT_PCT_V49);
  const mult = !isPureSoftware ? 1.0 : (hasWa03MintOnly ? 0.80 : COIN_MULTIPLIER_V49);
  const discountPct = isDiscountRail ? discPct : 0;
  const netUsd = isDiscountRail ? Number((baseUsd * mult).toFixed(2)) : baseUsd;
  const savingsUsd = Number((baseUsd - netUsd).toFixed(2));

  const resolvedAffId = affiliateId || captureAffiliateRefFromUrl();
  const affRate = resolvedAffId ? Math.min(30, Math.max(10, Number(affiliateRatePct || 20))) : 0;
  const commissionUsd = resolvedAffId ? Number(((netUsd * affRate) / 100).toFixed(2)) : 0;

  return {
    ok: true,
    statusCode: 200,
    version: CHECKOUT_4RAIL_V49_VERSION,
    gateMode: FOUNDER_LIVE_CHECKOUT_GATE,
    isSoftwareCart: isPureSoftware,
    renderStripeButton: isPureSoftware,
    renderPayPalButton: isPureSoftware,
    allowedRails,
    selectedRail: cleanRail,
    baseUsd,
    discountPct,
    netUsd,
    savingsUsd,
    localizedBaseDisplay: i18nFx.formatCurrency(baseUsd),
    localizedNetDisplay: i18nFx.formatCurrency(netUsd),
    deedReceiptId: `DEED-V49-${(list[0]?.id || 'ASSET').toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
    contractsPipeline: cleanRail === 'chain_777111_contracts' ? CONTRACTS_PIPELINE_22 : null,
    w19AffiliateSplit: resolvedAffId
      ? {
          singleLevelOnly: true,
          depth: 1,
          affiliateId: String(resolvedAffId).slice(0, 64),
          commissionPct: affRate,
          commissionUsd,
        }
      : null,
    liveCaptureExecuted: false,
    signAllowed: false,
  };
}

let modalRootV49 = null;

export function openCheckout4RailV49Modal(item, opts = {}) {
  if (typeof document === 'undefined') return null;
  if (!document.getElementById('provadia-4rail-style-v49')) {
    const st = document.createElement('style');
    st.id = 'provadia-4rail-style-v49';
    st.textContent = `
      #provadia-4rail-modal-v49{position:fixed;inset:0;z-index:99960;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(3,7,16,0.88);backdrop-filter:blur(14px);font-family:Segoe UI,system-ui,sans-serif;color:#eef6ff;}
      #provadia-4rail-modal-v49.is-open{display:flex;}
      .p49-card{width:min(580px,100%);max-height:92vh;overflow-y:auto;background:#070d1a;border:1px solid #f5c85b;border-radius:16px;padding:18px;box-shadow:0 24px 72px rgba(0,0,0,0.9);}
      .p49-rails{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0;}
      @media(max-width:560px){.p49-rails{grid-template-columns:1fr;}}
      .p49-rail{text-align:left;padding:10px 12px;border-radius:10px;border:1px solid rgba(0,229,255,0.4);background:#0c172b;color:#eef6ff;cursor:pointer;}
      .p49-rail.coin{border-color:#f5c85b;background:rgba(245,200,91,0.1);}
      .p49-rail.contract{border-color:#5ceab8;background:rgba(92,234,184,0.1);}
    `;
    document.head.appendChild(st);
  }
  if (!modalRootV49) {
    modalRootV49 = document.createElement('div');
    modalRootV49.id = 'provadia-4rail-modal-v49';
    modalRootV49.setAttribute('role', 'dialog');
    modalRootV49.setAttribute('aria-label', 'PROVADIA v49.0.0 Two-Tier Checkout');
    document.body.appendChild(modalRootV49);
  }

  const cat = normalizeV49Category(item);
  const isPureSw = cat === 'software' || cat === 'onejobkits_pdf';
  const baseUsd = Number(item?.usd ?? item?.usdPrice ?? item?.baseUsdPrice ?? 99);
  const isWa03 = isPureSw && /living_mint|wa03/i.test(String(item?.id || item?.code || ''));
  const discPct = !isPureSw ? 0 : (isWa03 ? 20 : COIN_DISCOUNT_PCT_V49);
  const mult = !isPureSw ? 1.0 : (isWa03 ? 0.80 : COIN_MULTIPLIER_V49);
  const coinUsd = Number((baseUsd * mult).toFixed(2));
  const activeRef = opts.affiliateId || captureAffiliateRefFromUrl();

  modalRootV49.innerHTML = `
    <div class="p49-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div style="font-size:10px;color:#00e5ff;font-weight:800;letter-spacing:0.12em;">${isPureSw ? '4-RAIL SOFTWARE CHECKOUT' : '2-RAIL COIN / 777111 CITY ASSET ONLY'}</div>
          <div style="font-size:16px;font-weight:900;color:#f5c85b;">${String(item?.title || item?.name || 'PROVADIA Product')}</div>
        </div>
        <button type="button" id="p49-close" style="min-width:36px;min-height:36px;border-radius:8px;border:1px solid #00e5ff;background:#0a1528;color:#fff;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:11px;color:#9ed4ff;margin-top:6px;">
        Gate: <b style="color:#5ceab8;">${FOUNDER_LIVE_CHECKOUT_GATE} (FVR-19)</b> · Currency: <b>${i18nFx.currency}</b>${activeRef ? ` · W19 Ref: <b style="color:#f5c85b;">${activeRef}</b>` : ''}
      </div>
      <div class="p49-rails">
        ${isPureSw ? `
          <button type="button" class="p49-rail" data-rail-v49="stripe">
            <div style="font-size:11px;font-weight:800;color:#93c5fd;">Rail 1 · Stripe (Standard)</div>
            <div style="font-size:13px;font-weight:900;">${i18nFx.formatCurrency(baseUsd)} ($${baseUsd.toFixed(2)} USD)</div>
          </button>
          <button type="button" class="p49-rail" data-rail-v49="paypal">
            <div style="font-size:11px;font-weight:800;color:#bae6fd;">Rail 2 · PayPal (Standard)</div>
            <div style="font-size:13px;font-weight:900;">${i18nFx.formatCurrency(baseUsd)} ($${baseUsd.toFixed(2)} USD)</div>
          </button>
        ` : ''}
        <button type="button" class="p49-rail coin" data-rail-v49="provadia_coin">
          <div style="font-size:11px;font-weight:800;color:#f5c85b;">${isPureSw ? 'Rail 3' : 'Rail 1'} · PROVADIA Coin ${discPct > 0 ? `(-${discPct}% OFF)` : '(Equiv Reference)'}</div>
          <div style="font-size:13px;font-weight:900;color:#5ceab8;">${i18nFx.formatCurrency(coinUsd)} ($${coinUsd.toFixed(2)} USD)</div>
        </button>
        <button type="button" class="p49-rail contract" data-rail-v49="chain_777111_contracts">
          <div style="font-size:11px;font-weight:800;color:#5ceab8;">${isPureSw ? 'Rail 4' : 'Rail 2'} · Chain 777111 22-Contracts ${discPct > 0 ? `(-${discPct}% OFF)` : '(Equiv Reference)'}</div>
          <div style="font-size:13px;font-weight:900;color:#00e5ff;">${i18nFx.formatCurrency(coinUsd)} ($${coinUsd.toFixed(2)} USD)</div>
        </button>
      </div>
      <div id="p49-checkout-out" style="padding:10px;border-radius:10px;background:#040812;border:1px solid rgba(0,229,255,0.3);font-size:11.5px;line-height:1.45;">
        Choose a checkout rail above to generate a cryptographic perpetual license / deed rehearsal receipt.
      </div>
    </div>
  `;

  modalRootV49.classList.add('is-open');
  modalRootV49.querySelector('#p49-close').onclick = () => modalRootV49.classList.remove('is-open');
  modalRootV49.querySelectorAll('[data-rail-v49]').forEach((b) => {
    b.onclick = () => {
      const res = evaluateV49Checkout({
        items: [{ ...item, usd: baseUsd, itemCategory: cat }],
        selectedRail: b.getAttribute('data-rail-v49'),
        affiliateId: activeRef,
        affiliateRatePct: opts.affiliateRatePct || 20,
      });
      const out = modalRootV49.querySelector('#p49-checkout-out');
      out.innerHTML = res.ok
        ? `<b style="color:#5ceab8;">✓ CHECKOUT REHEARSAL READY (${res.selectedRail})</b><br/>Deed Receipt: <code>${res.deedReceiptId}</code><br/>Standard: $${res.baseUsd.toFixed(2)} · Discount: -${res.discountPct}% · Net: <b>$${res.netUsd.toFixed(2)} USD (${res.localizedNetDisplay})</b>${res.w19AffiliateSplit ? `<br/>W19 Direct Affiliate (${res.w19AffiliateSplit.affiliateId}, Depth=1): ${res.w19AffiliateSplit.commissionPct}% = $${res.w19AffiliateSplit.commissionUsd.toFixed(2)}` : ''}`
        : `<b style="color:#ff8b96;">BLOCKED (${res.code})</b><br/>${res.message}`;
    };
  });
  return modalRootV49;
}

if (typeof window !== 'undefined') {
  captureAffiliateRefFromUrl();
  window.PROVADIA_CHECKOUT_4RAIL_V49 = {
    version: CHECKOUT_4RAIL_V49_VERSION,
    evaluateV49Checkout,
    openCheckout4RailV49Modal,
    captureAffiliateRefFromUrl,
    COIN_DISCOUNT_PCT_V49,
  };
}
