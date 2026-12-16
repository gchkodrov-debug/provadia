/**
 * PROVADIA v48.0.0-LIVE — STAGE 4 MANDATORY 4-RAIL SOFTWARE CHECKOUT & COIN-ONLY CITY ASSETS
 * =========================================================================================
 * Rules (Founder Rulings A1 + A2 + Stage 4):
 *   1. All 25 Certified Living Softwares + Ivo Cyborg Desk ($79) + 10 OneJobKits PDFs:
 *        Render ALL 4 Payment Rails (behind FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL'):
 *          - stripe                    -> Full Standard USD Price
 *          - paypal                    -> Full Standard USD Price
 *          - provadia_coin             -> AUTOMATIC -20% OFF (price * 0.80)
 *          - chain_777111_contracts    -> AUTOMATIC -20% OFF (price * 0.80, 22-Contracts atomic preview)
 *   2. Everything else inside the 29 Cities & 30 Islands (Virtual Islands, Estates, Villas,
 *      Collectible NFTs, Home Artifacts, ALL Secondary Resales, In-City Services) & Mixed Carts:
 *        - ZERO Stripe buttons, ZERO PayPal buttons.
 *        - Hard-rejects fiat or mixed software + non-software carts with ERR_MIXED_CART_FIAT_FORBIDDEN.
 *        - Settles 100% EXCLUSIVELY through provadia_coin or chain_777111_contracts.
 */

import {
  COIN_CONTRACT_DISCOUNT_PCT,
  COIN_CONTRACT_MULTIPLIER,
  FOUNDER_LIVE_CHECKOUT_GATE,
  isRetiredCommodityId,
} from './provadia_v48_living_catalog.mjs';

export const CHECKOUT_4RAIL_VERSION = '48.0.0-live';

export const CITY_ONLY_ASSET_CATEGORIES = Object.freeze([
  'island',
  'virtual_island',
  'estate',
  'villa',
  'property',
  'deed',
  'collectible_nft',
  'home_artifact',
  'secondary_resale',
  'in_city_service',
  'service',
  'agora',
  'w16_service',
  'craft',
  'hologram_ad',
]);

const CITY_ONLY_SET = new Set(CITY_ONLY_ASSET_CATEGORIES);

const CONTRACTS_SETTLEMENT_PIPELINE = Object.freeze([
  { step: 1, contract: 'ProvadiaOracleHub', role: 'Price Reference & Rail Attestation' },
  { step: 2, contract: 'ProvadiaConstantProductDEX', role: 'Liquidity & Swap Reference' },
  { step: 3, contract: 'ProvadiaChamberEscrow', role: 'Completion-Gated Escrow Lock' },
  { step: 4, contract: 'ProvadiaMerchantCommerce', role: '80/20 Split + W19 Single-Level Affiliate Split' },
  { step: 5, contract: 'ProvadiaPropertyAndProductDeeds', role: 'PDP-v1 License Passport Stamp' },
]);

const SOFTWARE_KIND_SET = new Set(['software', 'hero_software', 'certified_software', 'living_software', 'onejobkits_pdf', 'living_instrument_pdf']);
function normalizeItemCategory(item) {
  const raw = String(item?.itemCategory ?? item?.kind ?? 'software').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (raw === 'onejobkits_pdf' || raw === 'living_instrument_pdf') return 'onejobkits_pdf';
  if (SOFTWARE_KIND_SET.has(raw)) return 'software';
  return raw;
}

export function evaluateV48Checkout({
  items = [],
  selectedRail = 'provadia_coin',
  affiliateId = null,
  affiliateRatePct = 0,
  affiliateHierarchyDepth = 1,
} = {}) {
  const list = Array.isArray(items) && items.length > 0 ? items : [];
  if (list.length === 0) {
    return {
      ok: false,
      statusCode: 400,
      code: 'EMPTY_CART',
      message: 'At least one cart item is required.',
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  for (const it of list) {
    if (isRetiredCommodityId(it?.id || it?.code)) {
      return {
        ok: false,
        statusCode: 400,
        code: 'RETIRED_COMMODITY_TEMPLATE',
        message: `Template ${it.id || it.code} was retired in v48.0.0 in favor of the 25 Certified Living Softwares.`,
        liveCaptureExecuted: false,
        signAllowed: false,
      };
    }
  }

  const normalizedCategories = list.map((it) => normalizeItemCategory(it));
  const hasSoftware = normalizedCategories.some((c) => c === 'software' || c === 'onejobkits_pdf');
  const hasCityAsset = normalizedCategories.some((c) => c !== 'software' && c !== 'onejobkits_pdf');

  if (hasSoftware && hasCityAsset) {
    return {
      ok: false,
      statusCode: 400,
      code: 'ERR_MIXED_CART_FIAT_FORBIDDEN',
      message: 'ERR_MIXED_CART_FIAT_FORBIDDEN: Standalone software and Coin/Contract-only city assets cannot be mixed in one cart.',
      renderStripeButton: false,
      renderPayPalButton: false,
      allowedRails: [],
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  const cleanRail = String(selectedRail || 'provadia_coin').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (cleanRail === 'ebay') {
    return {
      ok: false,
      statusCode: 400,
      code: 'ERR_EBAY_RAIL_BLOCKED',
      message: 'eBay is hard-blocked everywhere.',
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  if (Number(affiliateHierarchyDepth) > 1) {
    return {
      ok: false,
      statusCode: 400,
      code: 'ERR_MLM_MULTI_TIER_FORBIDDEN',
      message: 'W19 Global Merchant Alliance strictly enforces single-level commissions (10%-30%): MLM tiers are forbidden.',
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  const totalBaseUsd = Number(
    list.reduce((acc, it) => acc + Math.max(0, Number(it?.usd ?? it?.usdPrice ?? it?.baseUsdPrice ?? 0)), 0).toFixed(2)
  );
  if (totalBaseUsd <= 0) {
    return {
      ok: false,
      statusCode: 400,
      code: 'INVALID_TOTAL_USD',
      message: 'Cart total must be positive.',
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  const isPureSoftware = hasSoftware && !hasCityAsset;
  const allowedRails = isPureSoftware
    ? ['stripe', 'paypal', 'provadia_coin', 'chain_777111_contracts']
    : ['provadia_coin', 'chain_777111_contracts'];

  const isFiatRail = cleanRail === 'stripe' || cleanRail === 'paypal' || cleanRail === 'card';
  if (!isPureSoftware && isFiatRail) {
    return {
      ok: false,
      statusCode: 400,
      code: 'ERR_MIXED_CART_FIAT_FORBIDDEN',
      message: 'ERR_MIXED_CART_FIAT_FORBIDDEN: City & Island assets settle exclusively in PROVADIA Coin or Chain 777111 22 Smart Contracts (zero Stripe/PayPal).',
      renderStripeButton: false,
      renderPayPalButton: false,
      allowedRails,
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  if (!allowedRails.includes(cleanRail)) {
    return {
      ok: false,
      statusCode: 400,
      code: 'UNSUPPORTED_RAIL',
      message: `Rail "${cleanRail}" is not allowed for this cart.`,
      allowedRails,
      liveCaptureExecuted: false,
      signAllowed: false,
    };
  }

  const isDiscountRail = cleanRail === 'provadia_coin' || cleanRail === 'chain_777111_contracts';
  const discountPct = isDiscountRail ? COIN_CONTRACT_DISCOUNT_PCT : 0;
  const netUsd = isDiscountRail ? Number((totalBaseUsd * COIN_CONTRACT_MULTIPLIER).toFixed(2)) : totalBaseUsd;
  const savingsUsd = Number((totalBaseUsd - netUsd).toFixed(2));

  const affRate = affiliateId ? Math.min(30, Math.max(10, Number(affiliateRatePct || 15))) : 0;
  const affiliateShareUsd = affiliateId ? Number(((netUsd * affRate) / 100).toFixed(2)) : 0;

  return {
    ok: true,
    statusCode: 200,
    version: CHECKOUT_4RAIL_VERSION,
    gateMode: FOUNDER_LIVE_CHECKOUT_GATE,
    isSoftwareCart: isPureSoftware,
    renderStripeButton: isPureSoftware,
    renderPayPalButton: isPureSoftware,
    allowedRails,
    selectedRail: cleanRail,
    baseUsd: totalBaseUsd,
    discountPct,
    netUsd,
    savingsUsd,
    coinDiscountDisplay: `-$${savingsUsd.toFixed(2)} (-${COIN_CONTRACT_DISCOUNT_PCT}%)`,
    settlementPipeline: cleanRail === 'chain_777111_contracts' ? CONTRACTS_SETTLEMENT_PIPELINE : null,
    pdpLicensePassportStamp: cleanRail === 'chain_777111_contracts' ? `PDP-v1-PREVIEW-${list[0]?.id || 'ASSET'}` : null,
    w19AffiliateSplit: affiliateId
      ? {
          singleLevelOnly: true,
          affiliateId: String(affiliateId).slice(0, 64),
          commissionPct: affRate,
          commissionUsd: affiliateShareUsd,
          merchantContract: '0xA51c1fc2f0D1a1b2494Ed1FE31517f5cf0691C0',
        }
      : null,
    liveCaptureExecuted: false,
    signAllowed: false,
  };
}

let modalRoot = null;
function ensureCheckoutModalStyles() {
  if (typeof document === 'undefined' || document.getElementById('provadia-4rail-style-v48')) return;
  const st = document.createElement('style');
  st.id = 'provadia-4rail-style-v48';
  st.textContent = `
    #provadia-4rail-modal {
      position: fixed; inset: 0; z-index: 99950; display: none;
      align-items: center; justify-content: center; padding: 16px;
      background: rgba(2, 7, 15, 0.86); backdrop-filter: blur(14px);
      font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #eef6ff;
    }
    #provadia-4rail-modal.is-open { display: flex; }
    .p4r-card {
      width: min(560px, 100%); max-height: 90vh; overflow-y: auto;
      background: rgba(8, 18, 34, 0.96); border: 1px solid #f0c975;
      border-radius: 14px; padding: 16px; box-shadow: 0 24px 64px rgba(0,0,0,0.85);
    }
    .p4r-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 10px; }
    .p4r-title { font-size: 15px; font-weight: 800; color: #f0c975; }
    .p4r-close {
      min-width: 36px; min-height: 36px; border-radius: 8px; cursor: pointer;
      border: 1px solid rgba(84,236,255,0.45); background: #0c1c30; color: #fff; font-weight: 700;
    }
    .p4r-rails { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 12px 0; }
    @media (max-width: 560px) { .p4r-rails { grid-template-columns: 1fr; } }
    .p4r-rail-btn {
      text-align: left; padding: 10px 12px; border-radius: 10px; cursor: pointer;
      border: 1px solid rgba(84,236,255,0.38); background: rgba(15, 29, 52, 0.88); color: #eef6ff;
    }
    .p4r-rail-btn.is-coin { border-color: rgba(240,201,117,0.75); background: rgba(34, 28, 12, 0.72); }
    .p4r-rail-btn.is-contract { border-color: rgba(92,234,184,0.75); background: rgba(10, 34, 28, 0.72); }
    .p4r-out {
      padding: 10px; border-radius: 10px; background: rgba(4, 10, 20, 0.9);
      border: 1px solid rgba(84,236,255,0.28); font-size: 11.5px; line-height: 1.48;
    }
  `;
  document.head.appendChild(st);
}

export function openCheckout4RailModal(item, opts = {}) {
  if (typeof document === 'undefined') return null;
  ensureCheckoutModalStyles();
  if (!modalRoot) {
    modalRoot = document.createElement('div');
    modalRoot.id = 'provadia-4rail-modal';
    modalRoot.setAttribute('role', 'dialog');
    modalRoot.setAttribute('aria-label', 'PROVADIA v48.0.0 Checkout');
    document.body.appendChild(modalRoot);
  }

  const normalizedCat = normalizeItemCategory(item);
  const isPureSw = normalizedCat === 'software' || normalizedCat === 'onejobkits_pdf';
  const baseUsd = Number(item?.usd ?? item?.usdPrice ?? item?.baseUsdPrice ?? 39);
  const discUsd = Number((baseUsd * COIN_CONTRACT_MULTIPLIER).toFixed(2));

  modalRoot.innerHTML = `
    <div class="p4r-card">
      <div class="p4r-head">
        <div class="p4r-title">${String(item?.name ?? item?.title ?? 'PROVADIA Asset')}</div>
        <button type="button" class="p4r-close" id="p4r-close-btn">✕</button>
      </div>
      <div style="font-size:11.5px;color:#9eb9d4;margin-bottom:8px;">
        Gate: <strong style="color:#5ceab8;">FOUNDER_LIVE_CHECKOUT_GATE = ${FOUNDER_LIVE_CHECKOUT_GATE}</strong> (Zero live fund capture · signAllowed: false)
      </div>
      <div class="p4r-rails">
        ${isPureSw ? `
          <button type="button" class="p4r-rail-btn" data-rail="stripe">
            <div style="font-size:11px;font-weight:800;color:#93c5fd;">1. Stripe (USD Standard)</div>
            <div style="font-size:13px;font-weight:800;margin-top:3px;">$${baseUsd.toFixed(2)} USD</div>
          </button>
          <button type="button" class="p4r-rail-btn" data-rail="paypal">
            <div style="font-size:11px;font-weight:800;color:#bae6fd;">2. PayPal (USD Standard)</div>
            <div style="font-size:13px;font-weight:800;margin-top:3px;">$${baseUsd.toFixed(2)} USD</div>
          </button>
        ` : ''}
        <button type="button" class="p4r-rail-btn is-coin" data-rail="provadia_coin">
          <div style="font-size:11px;font-weight:800;color:#f0c975;">${isPureSw ? '3.' : '1.'} PROVADIA Coin (-${COIN_CONTRACT_DISCOUNT_PCT}% OFF)</div>
          <div style="font-size:13px;font-weight:800;color:#5ceab8;margin-top:3px;">$${discUsd.toFixed(2)} USD Equiv</div>
        </button>
        <button type="button" class="p4r-rail-btn is-contract" data-rail="chain_777111_contracts">
          <div style="font-size:11px;font-weight:800;color:#5ceab8;">${isPureSw ? '4.' : '2.'} Chain 777111 22-Contracts (-${COIN_CONTRACT_DISCOUNT_PCT}% OFF)</div>
          <div style="font-size:13px;font-weight:800;color:#54ecff;margin-top:3px;">$${discUsd.toFixed(2)} USD Equiv</div>
        </button>
      </div>
      <div class="p4r-out" id="p4r-eval-out">
        Select a checkout rail above to run a non-custodial v48.0.0 settlement rehearsal.
      </div>
    </div>
  `;

  modalRoot.classList.add('is-open');
  modalRoot.querySelector('#p4r-close-btn').onclick = () => modalRoot.classList.remove('is-open');
  modalRoot.querySelectorAll('[data-rail]').forEach((btn) => {
    btn.onclick = () => {
      const rail = btn.getAttribute('data-rail');
      const res = evaluateV48Checkout({
        items: [{ ...item, usd: baseUsd, itemCategory: normalizedCat }],
        selectedRail: rail,
        affiliateId: opts.affiliateId || null,
        affiliateRatePct: opts.affiliateRatePct || 15,
      });
      const outEl = modalRoot.querySelector('#p4r-eval-out');
      outEl.innerHTML = res.ok
        ? `<strong style="color:#5ceab8;">✓ REHEARSAL READY (${res.selectedRail})</strong><br/>Base: $${res.baseUsd.toFixed(2)} · Discount: ${res.discountPct}% · Net Due: <strong>$${res.netUsd.toFixed(2)} USD</strong>${res.pdpLicensePassportStamp ? `<br/>Deed Passport Stamp: <code>${res.pdpLicensePassportStamp}</code> (OracleHub → DEX → Escrow → MerchantCommerce → Deeds)` : ''}`
        : `<strong style="color:#ff8b96;">BLOCKED (${res.code})</strong><br/>${res.message}`;
    };
  });
  return modalRoot;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_CHECKOUT_4RAIL_V48 = {
    version: CHECKOUT_4RAIL_VERSION,
    evaluateV48Checkout,
    openCheckout4RailModal,
    FOUNDER_LIVE_CHECKOUT_GATE,
    COIN_CONTRACT_DISCOUNT_PCT,
  };
}
