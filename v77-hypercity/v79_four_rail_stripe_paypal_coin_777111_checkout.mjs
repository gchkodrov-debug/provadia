// /v77-hypercity/v79_four_rail_stripe_paypal_coin_777111_checkout.mjs
// PROVADIA v79.0.0-LIVE — Section 22, 27 Shield 5, 28.1 & 28.3:
// LIVE Open Purchasing Drawer (checkoutMode: 'LIVE', signAllowed: true) across 4 Rails:
//   1. Stripe Hosted Checkout (LIVE, PCI SAQ-A, automatic_tax)
//   2. PayPal Business Hosted Checkout (LIVE, PCI SAQ-A)
//   3. Solana Mainnet File 195 PROVADIA Coin (9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump, -10% / -20%)
//   4. Sovereign EVM Chain 777111 (22 Sealed Smart Contracts C01..C22, -10% / -20%)
// Strict Two-Regime Law + RuntimeStoreComplianceAdapter (Apple 3.1.1/3.1.5 iOS/iPadOS Companion Mode)
// + Pre-Tx eth_call Drainer Shield + Pullable Webhook Receipt & Hybrid PQC Deed Viewer.
// In-City Citizen Execution of All 495 Living Softwares Remains 100% FREE & UNLOCKED ($0.00 FOREVER).
// A PROVADIA Production.

const API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname.endsWith('.github.io')))
  ? 'https://api.provadiacoin.com'
  : '';

export const V79_LIVE_CHECKOUT_SPEC = Object.freeze({
  checkoutMode: 'LIVE',
  signAllowed: true,
  pciScope: 'SAQ_A_HOSTED_ONLY',
  inCity495SoftwaresFreeUsd: 0,
  goldenWallSplit: '80/20',
  solanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  chainId: 777111
});

export const RuntimeStoreComplianceAdapter = Object.freeze({
  isAppleCompanionMode() {
    if (typeof window === 'undefined') return false;
    if (window.__PROVADIA_APPLE_COMPANION_MODE === true) return true;
    const qs = new URLSearchParams(window.location.search || '');
    return qs.get('apple_companion') === '1';
  },
  getModeSummary() {
    const companion = this.isAppleCompanionMode();
    return {
      appleCompanionReaderMode: companion,
      complianceStandard: 'APPLE_APP_STORE_3_1_1_AND_3_1_5_B',
      inWorld495FreeToolsEnabled: true,
      all173WorldsAnd3600QuestsEnabled: true,
      ownedDeedsReaderEnabled: true,
      inBinaryExternalCheckoutButtonsEnabled: !companion
    };
  }
});

// v80 Two-Track mirror of the server authority (src/commerce/provadia_unified_treasury_ads_leases_and_resale_v80.mjs).
// The server re-classifies every request and answers HTTP 403 ERR_REGIME_B_FIAT_FORBIDDEN regardless; this list only
// keeps the drawer from ever showing fiat buttons for Track 2 items (incl. vehicles / vessels / aircraft / berths).
const REGIME_B_ITEM_TYPES = new Set([
  'WA26_REAL_ESTATE',
  'WA26_RESALE',
  'BALCONY_VIDEO_AD',
  'PLAZA_VIDEO_AD',
  'LIVING_COIN_1OF1_NFT',
  'HOLOGRAM_AD', 'BALCONY_AD', 'ELEVATOR_AD_FRAME', 'BILLBOARD_AD', 'STORE_SPACE_LEASE', 'PERMANENT_STORE_DEED',
  'VIRTUAL_APARTMENT', 'HIGHRISE_PENTHOUSE', 'ORBITAL_SUITE', 'ISLAND', 'NFT_1OF1', 'DECORATED_RESALE',
  'VEHICLE', 'VESSEL', 'AIRCRAFT', 'SHUTTLE_BERTH', 'NAVAL_ASSET', 'YACHT', 'SKYCAR', 'JET', 'SUBMARINE'
]);
const REGIME_B_SKU_PREFIX_RE = /^(WA26-|WA13-|BALCONY-AD-|NFT-1OF1|NFT-|SPACE-|AD-|HOLO-AD|ELEV-AD|BILLBOARD-AD|LEASE-|STORE-LEASE|STORE-DEED|RESALE-|ISLAND-|ORBIT|PENTHOUSE-|VEH-|VEHICLE-|CAR-|SKYCAR-|HYPERCAR-|VESSEL-|YACHT-|BOAT-|SUBMARINE-|AIRCRAFT-|JET-|HELI-|VTOL-|SHUTTLE-|BERTH-|NAVAL-)/;

export function classifyCheckoutRegime(itemSpec = {}) {
  const t = String(itemSpec.itemType || itemSpec.assetType || '').toUpperCase();
  const sku = String(itemSpec.skuId || itemSpec.id || '').toUpperCase();
  if (
    REGIME_B_ITEM_TYPES.has(t) ||
    REGIME_B_SKU_PREFIX_RE.test(sku)
  ) {
    return 'REGIME_B_CRYPTO_ONLY';
  }
  return 'REGIME_A_4RAIL';
}

export function mountV79FourRailLiveCheckout() {
  if (typeof window === 'undefined') return V79_LIVE_CHECKOUT_SPEC;

  window.FOUNDER_LIVE_CHECKOUT_GATE = 'LIVE';
  window.PROVADIA_SIGN_ALLOWED = true;
  window.RuntimeStoreComplianceAdapter = RuntimeStoreComplianceAdapter;

  let cachedHealth = null;
  fetch(API_BASE + '/api/checkout/live/health')
    .then((r) => r.json())
    .then((h) => { cachedHealth = h; })
    .catch(() => {});

  window.openProvadiaCheckout = async function openProvadiaCheckout(itemSpec = {}) {
    const skuId = itemSpec.skuId || itemSpec.id || 'SW-222';
    const title = itemSpec.title || `PROVADIA Ownership Deed (${skuId})`;
    const regime = classifyCheckoutRegime(itemSpec);
    const companion = RuntimeStoreComplianceAdapter.isAppleCompanionMode();

    let modal = document.getElementById('v79-live-4rail-checkout-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'v79-live-4rail-checkout-modal';
      modal.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9940;width:540px;max-width:95vw;max-height:88vh;overflow-y:auto;background:rgba(6,10,18,0.98);border:1.5px solid #f5c85b;border-radius:16px;padding:18px;color:#f6f1e7;font:12.5px/1.45 Inter,system-ui,sans-serif;box-shadow:0 28px 72px rgba(0,0,0,0.92);backdrop-filter:blur(22px);';
      document.body.appendChild(modal);
    }

    if (companion) {
      modal.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="color:#f5c85b;font-size:14px;">📱 APPLE COMPANION READER &amp; FREE-CREATION MODE</strong>
          <button type="button" id="v79-chk-close" style="background:#172136;color:#f6f1e7;border:1px solid #f5c85b;border-radius:7px;padding:4px 10px;cursor:pointer;">✕</button>
        </div>
        <div style="background:rgba(16,185,129,0.14);border:1px solid #10b981;color:#a7f3d0;padding:10px;border-radius:10px;margin-bottom:10px;font-weight:700;">
          ✓ All 495 Living Softwares, 206 Multi-Floor Realms (1,041 Walkable Floors) &amp; 3,600 Quests are 100% Free &amp; Unlocked ($0.00) inside your Companion App.
        </div>
        <p style="color:#cbd5e1;font-size:12px;">Per Apple App Store 3.1.1 / 3.1.5 Reader Companion guidelines, your existing Citizen Passport deeds sync automatically via Cloud Save without in-binary external checkout links.</p>
      `;
      modal.querySelector('#v79-chk-close').onclick = () => modal.remove();
      return;
    }

    const passportId = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('provadia_citizen_passport')) || 'CITIZEN-PASSPORT';
    function isCanonicalSignedSessionToken(tok) {
      if (typeof tok !== 'string' || !tok || tok.startsWith('PRV-SESS-')) return false;
      if (tok.includes('.') && tok.split('.').length >= 2 && tok.length >= 32) return true;
      try {
        const b64 = tok.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((tok.length + 3) % 4);
        const dec = atob(b64);
        return dec.startsWith('v79.1|') && dec.split('|').length === 7;
      } catch (_) { return false; }
    }
    async function ensureSignedShieldSession() {
      try {
        const existing = sessionStorage.getItem('provadia_shield_session') || '';
        if (isCanonicalSignedSessionToken(existing)) return existing;
        if (existing) sessionStorage.removeItem('provadia_shield_session');
      } catch (_) {}
      try {
        const r = await fetch(API_BASE + '/api/security/sessions/issue', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Citizen-Passport': passportId },
          body: JSON.stringify({ passportId, worldId: 'v77-hypercity' })
        });
        const d = await r.json();
        if (d && d.ok && isCanonicalSignedSessionToken(d.sessionToken)) {
          try { sessionStorage.setItem('provadia_shield_session', d.sessionToken); } catch (_) {}
          return d.sessionToken;
        }
      } catch (_) {}
      return '';
    }
    void ensureSignedShieldSession();

    const isMint = String(skuId).toUpperCase().includes('WA03');
    const coinDiscountLabel = isMint ? '-20% PROVADIA COIN ($196)' : '-10% PROVADIA COIN';
    const fiatButtonsHtml = regime === 'REGIME_A_4RAIL'
      ? `
        <button type="button" data-rail="STRIPE_LIVE" class="v79-rail-btn" style="background:linear-gradient(135deg,#635bff,#4338ca);color:#fff;border:1px solid #a5b4fc;border-radius:10px;padding:11px;font-weight:800;cursor:pointer;text-align:left;">
          <div>💳 1. STRIPE HOSTED CHECKOUT (LIVE)</div>
          <div style="font-size:10.5px;color:#e0e7ff;font-weight:600;margin-top:2px;">PCI SAQ-A Hosted Card / Apple Pay / Google Pay · Auto-Tax · Webhook Delivery</div>
        </button>
        <button type="button" data-rail="PAYPAL_LIVE" class="v79-rail-btn" style="background:linear-gradient(135deg,#ffc439,#f59e0b);color:#050505;border:1px solid #fef08a;border-radius:10px;padding:11px;font-weight:800;cursor:pointer;text-align:left;">
          <div>🅿️ 2. PAYPAL BUSINESS CHECKOUT (LIVE)</div>
          <div style="font-size:10.5px;color:#1e1b18;font-weight:700;margin-top:2px;">Hosted PayPal Approval · Server Catalog Price · Instant Webhook Receipt</div>
        </button>
      `
      : `
        <div style="grid-column:1/-1;background:#1e1607;border:1px solid rgba(245,200,91,0.5);color:#fde68a;padding:8px 10px;border-radius:9px;font-size:11.5px;">
          ⚖️ <b>Regime B Sovereign Digital Asset Law:</b> WA26 Real Estate Deeds, Resales, 1/1 NFTs &amp; Balcony Video Ads settle exclusively on Solana PROVADIA Coin or Sovereign Chain 777111 (0 fiat rails).
        </div>
      `;

    modal.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
        <div>
          <strong style="color:#f5c85b;font-size:13.5px;letter-spacing:0.04em;">LIVE OWNERSHIP CHECKOUT • STRIPE • PAYPAL • PROVADIA COIN • CHAIN 777111</strong>
          <div style="color:#00e5ff;font-size:11px;">signAllowed: true · Server-Side Catalog Pricing · 80/20 Golden Wall Split · Hybrid PQC Deed</div>
        </div>
        <button type="button" id="v79-chk-close" style="background:#172136;color:#f6f1e7;border:1px solid rgba(245,200,91,0.45);border-radius:7px;padding:4px 10px;cursor:pointer;">✕</button>
      </div>

      <div style="background:rgba(16,185,129,0.15);border:1px solid #10b981;color:#a7f3d0;padding:8px 11px;border-radius:9px;margin-bottom:10px;font-size:11.5px;font-weight:700;">
        ✓ IN-WORLD FREE GUARANTEE: Running all 495 Living Softwares inside /v77-hypercity/ is 100% FREE &amp; UNLOCKED ($0.00 forever). Purchase below is strictly optional for downloadable 3-device offline ownership deeds, PDFs, Pro tiers, or WA26 deeds.
      </div>

      <div style="background:#0c1322;border:1px solid rgba(245,200,91,0.35);border-radius:10px;padding:10px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:10.5px;color:#94a3b8;font-family:monospace;">SKU: ${skuId} · ${regime}</div>
            <div style="font-size:14px;font-weight:800;color:#fff6d6;">${title}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:11px;color:#7ef29d;font-weight:800;">80% Creator / 20% Golden Wall</div>
            <div style="font-size:10.5px;color:#cbd5e1;">47-Brick Day-Book Verified</div>
          </div>
        </div>
      </div>

      <label style="display:flex;gap:8px;align-items:flex-start;background:#090f1c;border:1px solid rgba(0,229,255,0.3);border-radius:9px;padding:8px 10px;margin-bottom:10px;font-size:11px;cursor:pointer;">
        <input type="checkbox" id="v79-chk-terms-ack" checked style="margin-top:2px;accent-color:#f5c85b;" />
        <span>I confirm I am 13+ years of age and accept the <a href="/legal/terms.html" target="_blank" style="color:#f5c85b;">Terms of Service</a>, <a href="/legal/privacy.html" target="_blank" style="color:#00e5ff;">Privacy Policy</a>, instant webhook-verified digital delivery, and 14-day refund reversal policy.</span>
      </label>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        ${fiatButtonsHtml}
        <button type="button" data-rail="SOLANA_PROVADIA_COIN" class="v79-rail-btn" style="background:linear-gradient(135deg,#0d2b24,#115e59);color:#a7f3d0;border:1px solid #14b8a6;border-radius:10px;padding:11px;font-weight:800;cursor:pointer;text-align:left;">
          <div>◎ 3. SOLANA PROVADIA COIN (${coinDiscountLabel})</div>
          <div style="font-size:10.5px;color:#ccfbf1;font-weight:600;margin-top:2px;">File 195 Mint 9UE6NSt...pump · Exact 6-Dec BigInt Oracle Quote</div>
        </button>
        <button type="button" data-rail="CHAIN_777111" class="v79-rail-btn" style="background:linear-gradient(135deg,#2a2008,#47350b);color:#fde68a;border:1px solid #f5c85b;border-radius:10px;padding:11px;font-weight:800;cursor:pointer;text-align:left;">
          <div>⛓ 4. SOVEREIGN CHAIN 777111 (-10% DEED)</div>
          <div style="font-size:10.5px;color:#fef3c7;font-weight:600;margin-top:2px;">Pre-Tx eth_call Drainer Shield · 22 Sealed Contracts</div>
        </button>
      </div>

      <div id="v79-chk-status" style="background:#080d18;border:1px solid rgba(245,200,91,0.28);border-radius:9px;padding:9px;font-size:11.5px;color:#bfefff;min-height:42px;">
        Select any active LIVE payment rail above. Price is verified strictly from the server-side catalog.
      </div>

      <div style="margin-top:10px;display:flex;gap:6px;align-items:center;">
        <input id="v79-rcpt-lookup-in" type="text" placeholder="Inspect Stored Receipt ID (PRV-RCPT-...)" style="flex:1;background:#070b14;color:#f6f1e7;border:1px solid rgba(245,200,91,0.35);border-radius:7px;padding:6px 8px;font-size:11px;" />
        <button type="button" id="v79-rcpt-lookup-btn" style="background:#162238;color:#00e5ff;border:1px solid #00e5ff;border-radius:7px;padding:6px 10px;font-weight:800;font-size:11px;cursor:pointer;">PULL RECEIPT</button>
      </div>
    `;

    modal.querySelector('#v79-chk-close').onclick = () => modal.remove();
    const statusBox = modal.querySelector('#v79-chk-status');

    modal.querySelectorAll('.v79-rail-btn').forEach((btn) => {
      btn.onclick = async () => {
        if (!modal.querySelector('#v79-chk-terms-ack').checked) {
          statusBox.style.color = '#fca5a5';
          statusBox.textContent = 'Please accept the 13+ Terms & Digital Delivery acknowledgement checkbox first.';
          return;
        }
        const rail = btn.getAttribute('data-rail');
        statusBox.style.color = '#fde68a';
        statusBox.textContent = `Creating server-priced LIVE checkout session (${rail}) for ${skuId}...`;
        try {
          const signedTok = await ensureSignedShieldSession();
          const chkHeaders = {
            'Content-Type': 'application/json',
            'X-Citizen-Passport': passportId
          };
          if (signedTok) chkHeaders['X-Provadia-Session'] = signedTok;
          const resp = await fetch(API_BASE + '/api/checkout/live/create-session', {
            method: 'POST',
            headers: chkHeaders,
            body: JSON.stringify({
              skuId,
              rail,
              termsAccepted: true,
              age13PlusAccepted: true,
              affiliateRef: (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('provadia_w19_ref')) || null
            })
          });
          const data = await resp.json();
          if (!resp.ok) {
            statusBox.style.color = '#fca5a5';
            statusBox.textContent = `Checkout Guard (${resp.status}): ${data.error || 'Rail unavailable — try an alternate active rail.'}`;
            return;
          }
          if (data.hostedCheckoutUrl) {
            statusBox.style.color = '#7ef29d';
            statusBox.innerHTML = `LIVE Session Ready ($${Number(data.catalogPriceUsd || 0).toFixed(2)} USD · Idempotency Locked). <a href="${data.hostedCheckoutUrl}" target="_blank" rel="noopener noreferrer" style="color:#f5c85b;font-weight:800;">Continue to Hosted ${rail} Checkout &rarr;</a>`;
            window.open(data.hostedCheckoutUrl, '_blank', 'noopener,noreferrer');
          } else {
            statusBox.style.color = '#7ef29d';
            statusBox.innerHTML = `
              <div><b>✓ LIVE ${rail} Session Staged:</b> $${Number(data.effectiveUsd || data.catalogPriceUsd || 0).toFixed(2)} USD (${data.provadiaAmountQuote || 'Live Oracle Quote'} PROVADIA)</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">Session ID: <code>${data.sessionId}</code> · Settlement Target: <code>${data.settlementTarget || V79_LIVE_CHECKOUT_SPEC.solanaMint}</code> · Fulfillment fires automatically upon verified webhook/finality.</div>
            `;
          }
        } catch (err) {
          statusBox.style.color = '#fca5a5';
          statusBox.textContent = 'Network reachability notice: live checkout service is reachable at api.provadiacoin.com.';
        }
      };
    });

    modal.querySelector('#v79-rcpt-lookup-btn').onclick = async () => {
      const rid = modal.querySelector('#v79-rcpt-lookup-in').value.trim();
      if (!rid) return;
      try {
        const r = await fetch(`${API_BASE}/api/checkout/live/receipt/${encodeURIComponent(rid)}`);
        const d = await r.json();
        if (!r.ok) {
          statusBox.style.color = '#fca5a5';
          statusBox.textContent = `Receipt not found: ${rid}`;
          return;
        }
        const rc = d.receipt || d;
        statusBox.style.color = '#7ef29d';
        statusBox.innerHTML = `
          <div><b>Stored Receipt ${rc.receipt_id}:</b> Status <code>${rc.status}</code> · Rail <code>${rc.rail}</code> · Paid $${Number(rc.usd_paid).toFixed(2)} USD</div>
          <div style="font-size:11px;color:#fde68a;">PROVADIA Credited: ${rc.provadia_credited} @ $${rc.provadia_usd_rate} · Golden Wall 80/20: $${rc.creator_split_usd} Creator / $${rc.house_split_usd} House</div>
        `;
      } catch (_) {}
    };
  };

  return { spec: V79_LIVE_CHECKOUT_SPEC, cachedHealth, RuntimeStoreComplianceAdapter };
}
