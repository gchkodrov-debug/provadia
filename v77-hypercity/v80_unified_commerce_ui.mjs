// /v77-hypercity/v80_unified_commerce_ui.mjs
// PROVADIA v80.0 — Section 4.3: Unified Two-Track Commerce UI (mounted by v80_overhaul_loader.mjs, slot "commerce").
// export mount(ctx) → { update(dt), dispose(), stats() }
//
// • 3D: clickable hologram pedestals, plaza billboards, glass-elevator & balcony ad frames, 24k-gold status plaques
//   (FOR SALE / STORE LEASE $19/MO PRV / ADVERTISE HERE $15/MO PRV / DECORATED RESALE / OPEN SHOP) and a glass-elevator
//   floor-directory board with live counts from /api/v80/commerce/directory.
// • DOM: ONE gold launcher → dashboard hub with exactly 2 non-mixed tabs:
//     Tab A  "GLOBAL & LOCAL MARKETPLACE (GOODS · GIGS · NEAR ME · .EDU FORGE)"  — 4 rails, masonry pin grid, Near-Me
//            radius, teleport to 3D shop (re-uses the v78 storefront drawer + v79 4-rail checkout; no duplicate modals).
//     Tab B  "VIRTUAL REAL ESTATE, STORE LEASES & HOLOGRAM ADS" — 2 rails only (PROVADIA Coin · Chain 777111).
//   #050505 + gold Hologram Ad Creator (video/image/sticker, headline, description, CTA, live preview, term plans,
//   auto-renew) that runs the local moderation gate BEFORE any payment intent; Share & Showcase drawer (copy link,
//   X / TikTok / Instagram / Telegram, ?tour=, 1080p snapshot) and "LIST DECORATED SPACE FOR RESALE".
// • ?tour=<spaceId> opens a read-only visitor tour (no purchase actions).
// Honesty: prices always come from the server; no payment is ever simulated in the browser; AI never signs.
// A PROVADIA Production.

const API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname === 'www.provadiacoin.com' || location.hostname.endsWith('.github.io')))
  ? 'https://api.provadiacoin.com'
  : '';

export const V80_COMMERCE_UI_VERSION = '80.0.0-unified-commerce-ui';
const TAB_A_LABEL = 'GLOBAL & LOCAL MARKETPLACE (GOODS · GIGS · NEAR ME · .EDU FORGE)';
const TAB_B_LABEL = 'VIRTUAL REAL ESTATE, STORE LEASES & HOLOGRAM ADS';
const PLAQUE_COLORS = {
  'FOR SALE': '#f5c85b', 'STORE LEASE $19/MO PRV': '#7df9c6', 'ADVERTISE HERE $15/MO PRV': '#7eeeff', 'DECORATED RESALE': '#ffb86b', 'OPEN SHOP': '#f5c85b',
};

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function usd(cents) { return `$${(Number(cents || 0) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
function hash32(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

function getPassportId() {
  try {
    const raw = sessionStorage.getItem('provadia_citizen_passport');
    if (raw) { try { const j = JSON.parse(raw); if (j && j.id) return `CITIZEN-${String(j.id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40)}`; } catch { return `CITIZEN-${raw.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40)}`; } }
    let id = sessionStorage.getItem('provadia_v80_passport_id');
    if (!id) { id = 'CITIZEN-' + Math.random().toString(36).slice(2, 12).toUpperCase(); sessionStorage.setItem('provadia_v80_passport_id', id); }
    return id;
  } catch { return 'CITIZEN-ANON'; }
}

async function api(path, { method = 'GET', body = null, raw = false } = {}) {
  const t0 = performance.now();
  try {
    const r = await fetch(API_BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-Citizen-Passport': getPassportId() },
      body: body == null ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)),
    });
    const j = raw ? null : await r.json().catch(() => ({ ok: false, errorCode: 'NON_JSON_RESPONSE' }));
    return { status: r.status, ok: r.ok, body: j, ms: Math.round(performance.now() - t0) };
  } catch (e) {
    return { status: 0, ok: false, body: { ok: false, errorCode: 'API_UNREACHABLE', message: String(e.message || e) }, ms: Math.round(performance.now() - t0) };
  }
}

const CSS = `
[data-v80c]{font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;box-sizing:border-box}
[data-v80c] *{box-sizing:border-box}
#v80c-launcher{position:fixed;top:256px;right:14px;z-index:46;display:flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;border:1.5px solid #f5c85b;
  background:linear-gradient(135deg,rgba(5,5,5,.94),rgba(24,18,6,.94));color:#f5c85b;font:800 11px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;cursor:pointer;
  box-shadow:0 8px 24px rgba(0,0,0,.6),0 0 14px rgba(245,200,91,.18);backdrop-filter:blur(12px);max-width:260px;white-space:nowrap}
#v80c-launcher:hover{box-shadow:0 8px 24px rgba(0,0,0,.6),0 0 22px rgba(245,200,91,.45)}
#v80c-launcher .v80c-dot{width:8px;height:8px;border-radius:50%;background:#7df9c6;box-shadow:0 0 8px #7df9c6}
@media (max-width:600px){#v80c-launcher{top:196px;right:8px;padding:6px 10px;font-size:10px;max-width:180px;white-space:normal;line-height:1.2;text-align:left;border-radius:14px}}
.v80c-overlay{position:fixed;inset:0;z-index:9960;background:rgba(0,0,0,.62);display:none;align-items:center;justify-content:center;padding:18px}
.v80c-overlay.open{display:flex}
.v80c-panel{background:#050505;color:#f6f1e7;border:1.5px solid #f5c85b;border-radius:16px;box-shadow:0 28px 80px rgba(0,0,0,.9),0 0 30px rgba(245,200,91,.12);
  width:min(1180px,100%);max-height:calc(100vh - 36px);display:flex;flex-direction:column;overflow:hidden}
.v80c-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 16px;border-bottom:1px solid rgba(245,200,91,.28);
  background:linear-gradient(90deg,rgba(245,200,91,.10),rgba(5,5,5,0))}
.v80c-title{color:#f5c85b;font-weight:900;letter-spacing:.12em;font-size:12.5px}
.v80c-sub{color:#cbb98a;font-size:10.5px;letter-spacing:.05em;margin-top:2px}
.v80c-x{background:#12100a;color:#f5c85b;border:1px solid #f5c85b;border-radius:8px;padding:5px 11px;cursor:pointer;font-weight:800}
.v80c-tabs{display:grid;grid-template-columns:1fr 1fr;gap:0;border-bottom:1px solid rgba(245,200,91,.28)}
.v80c-tab{padding:11px 12px;background:#0b0a07;color:#bfae80;border:0;border-right:1px solid rgba(245,200,91,.2);cursor:pointer;font:800 11px/1.3 Inter,system-ui,sans-serif;letter-spacing:.06em;text-align:left}
.v80c-tab.active{background:linear-gradient(180deg,rgba(245,200,91,.22),rgba(245,200,91,.04));color:#ffe6a3;box-shadow:inset 0 -3px 0 #f5c85b}
.v80c-tab small{display:block;color:#8fe9c6;font-weight:700;font-size:9.5px;margin-top:4px;letter-spacing:.04em}
.v80c-tab.active small{color:#7df9c6}
.v80c-body{padding:14px 16px;overflow:auto;flex:1}
.v80c-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
.v80c-in,.v80c-sel,.v80c-ta{background:#0d0b07;color:#f6f1e7;border:1px solid rgba(245,200,91,.42);border-radius:8px;padding:7px 10px;font-size:12px}
.v80c-in:focus,.v80c-sel:focus,.v80c-ta:focus{outline:1px solid #f5c85b}
.v80c-btn{background:#14110a;color:#f5c85b;border:1px solid #f5c85b;border-radius:8px;padding:7px 11px;cursor:pointer;font:800 10.5px/1.2 Inter,system-ui,sans-serif;letter-spacing:.05em}
.v80c-btn.gold{background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border-color:#f5c85b}
.v80c-btn.emerald{color:#7df9c6;border-color:#10b981}
.v80c-btn.sapphire{color:#7eeeff;border-color:#00b8d4}
.v80c-btn[disabled]{opacity:.4;cursor:not-allowed}
.v80c-rails{font-size:10.5px;font-weight:800;letter-spacing:.06em;padding:6px 10px;border-radius:8px;display:inline-block}
.v80c-rails.a{color:#7df9c6;background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.5)}
.v80c-rails.b{color:#ffe6a3;background:rgba(245,200,91,.1);border:1px solid rgba(245,200,91,.5)}
.v80c-masonry{columns:4 230px;column-gap:12px}
.v80c-pin{break-inside:avoid;margin:0 0 12px;background:#0b0a07;border:1px solid rgba(245,200,91,.25);border-radius:14px;overflow:hidden}
.v80c-pin:hover{border-color:#f5c85b}
.v80c-pin-img{display:flex;align-items:flex-end;padding:10px;color:#050505;font-weight:900;font-size:22px;letter-spacing:.04em}
.v80c-pin-b{padding:9px 10px 10px}
.v80c-pin-t{font-weight:800;font-size:12.5px;color:#f6f1e7;margin-bottom:3px}
.v80c-pin-m{font-size:10.5px;color:#cbb98a;margin-bottom:7px}
.v80c-chip{display:inline-block;font-size:9px;font-weight:800;letter-spacing:.05em;padding:2px 6px;border-radius:999px;border:1px solid rgba(125,249,198,.5);color:#7df9c6;margin:0 4px 4px 0}
.v80c-grid2{display:grid;grid-template-columns:minmax(260px,330px) 1fr;gap:14px}
.v80c-card{background:#0b0a07;border:1px solid rgba(245,200,91,.25);border-radius:12px;padding:10px}
.v80c-card h4{margin:0 0 8px;color:#f5c85b;font-size:11px;letter-spacing:.1em}
.v80c-floor{display:grid;grid-template-columns:42px 1fr;gap:6px;align-items:center;padding:6px 7px;border-radius:8px;border:1px solid rgba(245,200,91,.15);margin-bottom:5px;cursor:pointer;background:#090806}
.v80c-floor.active{border-color:#f5c85b;background:rgba(245,200,91,.08)}
.v80c-floor b{color:#ffe6a3;font-size:13px;text-align:center}
.v80c-cnt{font-size:9.5px;color:#cbb98a;line-height:1.5}
.v80c-cnt span{color:#7df9c6;font-weight:800}
.v80c-space{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:8px;border-radius:10px;border:1px solid rgba(245,200,91,.18);margin-bottom:6px;background:#090806}
.v80c-plaque{font-size:9.5px;font-weight:900;letter-spacing:.07em;padding:3px 7px;border-radius:5px;color:#050505;background:linear-gradient(135deg,#ffe08a,#c9972b);white-space:nowrap}
.v80c-result{margin-top:10px;font-size:11.5px;border-radius:10px;padding:10px;border:1px solid rgba(245,200,91,.35);background:#0a0906;white-space:pre-wrap;word-break:break-word;display:none}
.v80c-result.show{display:block}
.v80c-result.bad{border-color:#f87171;color:#fecaca;background:rgba(127,29,29,.22)}
.v80c-result.good{border-color:#10b981;color:#bbf7d0;background:rgba(6,78,59,.22)}
.v80c-result.warn{border-color:#f5c85b;color:#ffe6a3;background:rgba(120,90,10,.18)}
.v80c-ad{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.v80c-preview{position:relative;border-radius:14px;border:1.5px solid #f5c85b;background:radial-gradient(ellipse at 50% 110%,rgba(0,229,255,.25),rgba(5,5,5,1) 60%);min-height:300px;overflow:hidden;
  display:flex;flex-direction:column;justify-content:flex-end;padding:14px;box-shadow:inset 0 0 40px rgba(0,229,255,.15)}
.v80c-preview .v80c-media{position:absolute;inset:12px 12px 120px;display:flex;align-items:center;justify-content:center;border-radius:10px;overflow:hidden;border:1px dashed rgba(126,238,255,.35)}
.v80c-preview .v80c-media img,.v80c-preview .v80c-media video{max-width:100%;max-height:100%;object-fit:contain}
.v80c-preview .v80c-ph{color:#7eeeff;font-size:11px;letter-spacing:.08em;opacity:.8}
.v80c-preview .v80c-hl{color:#ffe6a3;font-size:18px;font-weight:900;text-shadow:0 0 12px rgba(245,200,91,.6)}
.v80c-preview .v80c-ds{color:#d5f7ff;font-size:12px;margin:4px 0 8px}
.v80c-preview .v80c-cta{align-self:flex-start;background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;font-weight:900;font-size:11px;border-radius:999px;padding:6px 12px}
.v80c-plans{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.v80c-plan{padding:8px 6px;border-radius:9px;border:1px solid rgba(245,200,91,.3);background:#0b0a07;color:#f6f1e7;cursor:pointer;text-align:center;font-size:10.5px}
.v80c-plan.active{border-color:#f5c85b;background:rgba(245,200,91,.12)}
.v80c-plan b{display:block;color:#ffe6a3;font-size:13px;margin-top:3px}
.v80c-lbl{display:block;font-size:10px;font-weight:800;color:#cbb98a;letter-spacing:.08em;margin:8px 0 4px}
.v80c-small{font-size:10px;color:#a8977a}
#v80c-tour-banner{position:fixed;top:300px;right:14px;z-index:46;max-width:300px;background:#050505;border:1.5px solid #f5c85b;border-radius:12px;padding:10px 12px;color:#f6f1e7;font-size:11px;box-shadow:0 10px 30px rgba(0,0,0,.7)}
@media (max-width:600px){#v80c-tour-banner{top:236px;right:8px;max-width:220px}}
@media (max-width:760px){.v80c-grid2,.v80c-ad{grid-template-columns:1fr}.v80c-plans{grid-template-columns:repeat(2,1fr)}.v80c-overlay{padding:0}.v80c-panel{max-height:100vh;height:100vh;border-radius:0}.v80c-tab{font-size:9.5px;padding:9px 8px}.v80c-masonry{columns:2 150px}}
`;

export async function mount(ctx = {}) {
  const { THREE, scene, camera, renderer } = ctx;
  const state = {
    mountedAt: Math.round(performance.now()), hubOpen: false, adOpen: false, shareOpen: false, activeTab: 'A', district: 'D01_METROPOLIS', floor: 'F1',
    spaces: [], directory: null, vehicles: [], lastModeration: null, lastCheckout: null, tourMode: null, pinsRendered: 0,
    adSlot: null, adPlan: 'AD_1MO', adMedia: null, adMediaKind: 'IMAGE', pedestals: 0, plaques: 0, raycastHits: 0, apiErrors: 0, catalog: null,
  };
  const disposers = [];
  const on = (el, ev, fn, opts) => { el.addEventListener(ev, fn, opts); disposers.push(() => el.removeEventListener(ev, fn, opts)); };

  // ---------------------------------------------------------------- DOM scaffold
  const style = document.createElement('style');
  style.id = 'v80c-style';
  style.textContent = CSS;
  document.head.appendChild(style);
  disposers.push(() => style.remove());

  const root = document.createElement('div');
  root.id = 'v80c-root';
  root.setAttribute('data-v80c', '1');
  document.body.appendChild(root);
  disposers.push(() => root.remove());

  root.innerHTML = `
    <button type="button" id="v80c-launcher" data-v80c="1" aria-haspopup="dialog" aria-label="Open Market, Real Estate and Hologram Ads hub"><span class="v80c-dot"></span>◆ MARKET · REAL ESTATE · ADS</button>
    <div class="v80c-overlay" id="v80c-hub" role="dialog" aria-modal="true" aria-label="PROVADIA Commerce Hub">
      <div class="v80c-panel">
        <div class="v80c-head"><div><div class="v80c-title">PROVADIA COMMERCE HUB · TWO TRACKS, NEVER MIXED</div><div class="v80c-sub">PROVADIA TREASURY &amp; PROPERTY AUTHORITY · prices are always set by the server · A PROVADIA Production.</div></div><button type="button" class="v80c-x" id="v80c-hub-x">✕ CLOSE</button></div>
        <div class="v80c-tabs" role="tablist">
          <button type="button" class="v80c-tab active" id="v80c-tab-a" role="tab" aria-selected="true">${esc(TAB_A_LABEL)}<small>4 RAILS · CARD (STRIPE) · PAYPAL · PROVADIA COIN · CHAIN 777111</small></button>
          <button type="button" class="v80c-tab" id="v80c-tab-b" role="tab" aria-selected="false">${esc(TAB_B_LABEL)}<small>2 RAILS ONLY · PROVADIA COIN · CHAIN 777111</small></button>
        </div>
        <div class="v80c-body" id="v80c-body-a"></div>
        <div class="v80c-body" id="v80c-body-b" style="display:none"></div>
      </div>
    </div>
    <div class="v80c-overlay" id="v80c-ad" role="dialog" aria-modal="true" aria-label="Hologram Ad Creator"><div class="v80c-panel" style="width:min(1020px,100%)" id="v80c-ad-panel"></div></div>
    <div class="v80c-overlay" id="v80c-share" role="dialog" aria-modal="true" aria-label="Share and Showcase"><div class="v80c-panel" style="width:min(820px,100%)" id="v80c-share-panel"></div></div>
  `;
  const $ = (sel) => root.querySelector(sel);
  const hub = $('#v80c-hub'), adOv = $('#v80c-ad'), shareOv = $('#v80c-share');
  const bodyA = $('#v80c-body-a'), bodyB = $('#v80c-body-b');

  function openHub(tab = state.activeTab) { hub.classList.add('open'); state.hubOpen = true; setTab(tab); }
  function closeHub() { hub.classList.remove('open'); state.hubOpen = false; }
  function setTab(tab) {
    state.activeTab = tab === 'B' ? 'B' : 'A';
    $('#v80c-tab-a').classList.toggle('active', state.activeTab === 'A');
    $('#v80c-tab-b').classList.toggle('active', state.activeTab === 'B');
    $('#v80c-tab-a').setAttribute('aria-selected', String(state.activeTab === 'A'));
    $('#v80c-tab-b').setAttribute('aria-selected', String(state.activeTab === 'B'));
    bodyA.style.display = state.activeTab === 'A' ? 'block' : 'none';
    bodyB.style.display = state.activeTab === 'B' ? 'block' : 'none';
    if (state.activeTab === 'A' && !bodyA.dataset.ready) renderTabA();
    if (state.activeTab === 'B') renderTabB();
  }
  on($('#v80c-launcher'), 'click', () => openHub());
  on($('#v80c-hub-x'), 'click', closeHub);
  on($('#v80c-tab-a'), 'click', () => setTab('A'));
  on($('#v80c-tab-b'), 'click', () => setTab('B'));
  for (const ov of [hub, adOv, shareOv]) on(ov, 'mousedown', (e) => { if (e.target === ov) { ov.classList.remove('open'); if (ov === hub) state.hubOpen = false; if (ov === adOv) state.adOpen = false; if (ov === shareOv) state.shareOpen = false; } });
  on(window, 'keydown', (e) => { if (e.key === 'Escape') { if (state.adOpen) closeAd(); else if (state.shareOpen) closeShare(); else if (state.hubOpen) closeHub(); } });

  function showResult(el, kind, html) { el.className = `v80c-result show ${kind}`; el.innerHTML = html; }

  // ---------------------------------------------------------------- teleport helpers
  function teleportTo(pos) {
    if (!pos) return false;
    try {
      if (ctx.playerState && ctx.playerState.position && typeof ctx.playerState.position.set === 'function') ctx.playerState.position.set(pos.x, pos.y || 0, pos.z);
      if (ctx.playerActor && ctx.playerActor.root) ctx.playerActor.root.position.set(pos.x, pos.y || 0, pos.z);
      if (typeof window.__v79SnapCameraBehindPlayer === 'function') window.__v79SnapCameraBehindPlayer();
      else if (camera) { camera.position.set(pos.x + 3, (pos.y || 0) + 2.4, pos.z + 5); camera.lookAt(pos.x, (pos.y || 0) + 1.4, pos.z); }
      return true;
    } catch { return false; }
  }

  // ---------------------------------------------------------------- TAB A — Track 1 marketplace (4 rails)
  const HOUSE_PINS = [
    { skuId: 'WA03-LIVING-MINT', title: 'WA03 Living Mint', meta: '$245 USD · $196 with PROVADIA Coin (−20%)', glyph: 'WA03' },
    { skuId: 'QUOTE-STUDIO-149', title: 'Quote Studio — Starter Blade', meta: '$149 · 1,086-video custom software', glyph: 'Q1' },
    { skuId: 'QUOTE-STUDIO-399', title: 'Quote Studio — 5-Blade Pack', meta: '$399', glyph: 'Q5' },
    { skuId: 'QUOTE-STUDIO-1250', title: 'Quote Studio — Enterprise Suite', meta: '$1,250', glyph: 'QE' },
    { skuId: 'CITIZEN-PRO-MONTHLY', title: 'Citizen Pro', meta: '$9 / month', glyph: 'PRO' },
    { skuId: 'MERCHANT-STOREFRONT-PRO-MONTHLY', title: 'Merchant Pro', meta: '$29 / month', glyph: 'M+' },
  ];
  function renderTabA() {
    bodyA.dataset.ready = '1';
    bodyA.innerHTML = `
      <div class="v80c-row"><span class="v80c-rails a">TRACK 1 · 4 RAILS: CARD (STRIPE HOSTED) · PAYPAL HOSTED · PROVADIA COIN · CHAIN 777111</span>
        <span class="v80c-small">Fees: 6% USD (processor floor) · 80/20 digital · 3% Coin · 2.5% Chain 777111 · .edu 85/15 · 14-day fiat refund reserve</span></div>
      <div class="v80c-row">
        <input class="v80c-in" id="v80c-q" type="search" placeholder="Search goods, gigs, kits, .edu tools…" style="flex:1;min-width:180px" aria-label="Search marketplace">
        <select class="v80c-sel" id="v80c-radius" aria-label="Near me radius"><option value="0">Anywhere</option><option value="5">Near me · 5 mi</option><option value="15">Near me · 15 mi</option><option value="50">Near me · 50 mi</option></select>
        <select class="v80c-sel" id="v80c-cat" aria-label="Category"><option value="">All</option><option value="local_pickup">Local pickup</option><option value="instant_digital">Digital</option><option value="freelance">Gigs</option><option value="student_forge">.EDU Forge</option></select>
        <button type="button" class="v80c-btn" id="v80c-geo">USE MY LOCATION</button>
        <button type="button" class="v80c-btn gold" id="v80c-search">SEARCH</button>
      </div>
      <div class="v80c-small" id="v80c-search-meta" style="margin-bottom:8px"></div>
      <div class="v80c-masonry" id="v80c-pins"></div>
      <div class="v80c-result" id="v80c-a-result"></div>`;
    const geo = { lat: 41.8781, lng: -87.6298 };
    on(bodyA.querySelector('#v80c-geo'), 'click', () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition((p) => { geo.lat = p.coords.latitude; geo.lng = p.coords.longitude; runSearch(); }, () => {}, { timeout: 5000 });
    });
    on(bodyA.querySelector('#v80c-search'), 'click', () => runSearch());
    on(bodyA.querySelector('#v80c-q'), 'keydown', (e) => { if (e.key === 'Enter') runSearch(); });
    on(bodyA.querySelector('#v80c-radius'), 'change', () => runSearch());
    on(bodyA.querySelector('#v80c-cat'), 'change', () => runSearch());
    async function runSearch() {
      const q = bodyA.querySelector('#v80c-q').value.trim();
      const miles = bodyA.querySelector('#v80c-radius').value;
      const cat = bodyA.querySelector('#v80c-cat').value;
      const r = await api(`/api/v78/marketplace/search?q=${encodeURIComponent(q)}&maxMiles=${miles}&lat=${geo.lat}&lng=${geo.lng}&category=${encodeURIComponent(cat)}&limit=40`);
      const listings = r.body?.listings || [];
      bodyA.querySelector('#v80c-search-meta').textContent = r.ok ? `${listings.length} listings · FTS5 ${r.body.elapsedMs} ms · radius ${r.body.radiusMiles}` : `Marketplace search unavailable (${r.body?.errorCode || r.status})`;
      if (!r.ok) state.apiErrors++;
      const pins = [];
      for (const l of listings) {
        const h = hash32(l.listing_id);
        const height = 110 + (h % 110);
        const hue = h % 40;
        const chips = [l.fulfillment_mode === 'local_pickup' ? 'LOCAL PICKUP · 2-TAP QR/PIN' : (l.fulfillment_mode || 'DIGITAL').toUpperCase(), l.sellerPlaque3Axis?.eduVerified ? '.EDU VERIFIED' : null, l.distanceMiles != null ? `${l.distanceMiles} mi` : null].filter(Boolean);
        pins.push(`<div class="v80c-pin" data-lid="${esc(l.listing_id)}">
          <div class="v80c-pin-img" style="height:${height}px;background:linear-gradient(${135 + hue}deg,hsl(${40 + hue},85%,62%),hsl(${30 + hue},70%,28%) 70%,#050505)">${esc((l.title || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase())}</div>
          <div class="v80c-pin-b"><div class="v80c-pin-t">${esc(l.title)}</div>
            <div class="v80c-pin-m">${esc(l.storefront_title || '')}<br>${esc(l.priceFormattedUsd || '')} card/PayPal · ${esc(l.prvCoinFormattedUsd || '')} Coin/777111</div>
            <div>${chips.map((c) => `<span class="v80c-chip">${esc(c)}</span>`).join('')}</div>
            <div class="v80c-row" style="margin:6px 0 0"><button type="button" class="v80c-btn gold v80c-teleport" data-sf="${esc(l.storefront_id)}" data-xyz="${esc(JSON.stringify(l.prefetchBundle?.teleportSpawnXyz || [12, 1.7, 12]))}" data-title="${esc(l.storefront_title || '')}">TELEPORT TO 3D SHOP</button></div>
          </div></div>`);
      }
      for (const hp of HOUSE_PINS) {
        const h = hash32(hp.skuId);
        pins.push(`<div class="v80c-pin"><div class="v80c-pin-img" style="height:${100 + (h % 70)}px;background:linear-gradient(160deg,#ffe08a,#c9972b 55%,#050505)">${esc(hp.glyph)}</div>
          <div class="v80c-pin-b"><div class="v80c-pin-t">${esc(hp.title)}</div><div class="v80c-pin-m">PROVADIA house catalog · ${esc(hp.meta)}</div><span class="v80c-chip">REGIME A · 4 RAILS</span>
          <div class="v80c-row" style="margin:6px 0 0"><button type="button" class="v80c-btn emerald v80c-house" data-sku="${esc(hp.skuId)}" data-title="${esc(hp.title)}">BUY · 4 RAILS</button></div></div></div>`);
      }
      const grid = bodyA.querySelector('#v80c-pins');
      grid.innerHTML = pins.join('');
      state.pinsRendered = pins.length;
      grid.querySelectorAll('.v80c-teleport').forEach((b) => b.addEventListener('click', () => {
        const xyz = JSON.parse(b.dataset.xyz || '[12,1.7,12]');
        closeHub();
        if (window.PROVADIA_V78_MARKETPLACE && typeof window.PROVADIA_V78_MARKETPLACE.teleportToStorefront === 'function') window.PROVADIA_V78_MARKETPLACE.teleportToStorefront(b.dataset.sf, xyz, b.dataset.title);
        else teleportTo({ x: xyz[0], y: 0, z: xyz[2] });
      }));
      grid.querySelectorAll('.v80c-house').forEach((b) => b.addEventListener('click', () => {
        if (typeof window.openProvadiaCheckout === 'function') { closeHub(); window.openProvadiaCheckout({ skuId: b.dataset.sku, title: b.dataset.title, itemType: 'SOFTWARE_DEED' }); }
        else showResult(bodyA.querySelector('#v80c-a-result'), 'warn', 'The v79 4-rail checkout drawer is not mounted on this page.');
      }));
    }
    runSearch();
  }

  // ---------------------------------------------------------------- TAB B — Track 2 (2 rails only)
  const DISTRICTS = [];
  async function loadSpaces() {
    const [s, d, c] = await Promise.all([api('/api/v80/commerce/spaces?limit=600'), api('/api/v80/commerce/directory'), api('/api/v80/commerce/catalog?track=2')]);
    if (s.ok) state.spaces = s.body.spaces || []; else state.apiErrors++;
    if (d.ok) state.directory = d.body; else state.apiErrors++;
    if (c.ok) { state.catalog = c.body; state.vehicles = c.body.track2?.vehicles || []; }
    DISTRICTS.length = 0;
    for (const sp of state.spaces) if (!DISTRICTS.includes(sp.districtId)) DISTRICTS.push(sp.districtId);
    return s.ok;
  }

  function floorsFor(district) { return (state.directory?.floors || []).filter((f) => f.districtId === district); }

  function renderTabB() {
    const floors = floorsFor(state.district);
    const spaces = state.spaces.filter((s) => s.districtId === state.district && (s.floorId === state.floor));
    bodyB.innerHTML = `
      <div class="v80c-row"><span class="v80c-rails b">TRACK 2 · 2 RAILS ONLY: PROVADIA COIN · CHAIN 777111 — card &amp; PayPal are refused (HTTP 403)</span>
        <button type="button" class="v80c-btn" id="v80c-open-share">SHARE &amp; SHOWCASE</button>
        <button type="button" class="v80c-btn gold" id="v80c-open-resale">LIST DECORATED SPACE FOR RESALE</button>
        <button type="button" class="v80c-btn emerald" id="v80c-claim-wa13">CLAIM MY 2 FREE WA13 HOMES ($0)</button></div>
      <div class="v80c-grid2">
        <div class="v80c-card"><h4>🛗 GLASS-ELEVATOR FLOOR DIRECTORY</h4>
          <select class="v80c-sel" id="v80c-district" style="width:100%;margin-bottom:8px" aria-label="District">${DISTRICTS.map((d) => `<option value="${esc(d)}" ${d === state.district ? 'selected' : ''}>${esc(d.replace(/_/g, ' '))}</option>`).join('')}</select>
          <div id="v80c-floors">${floors.map((f) => `<div class="v80c-floor ${f.floorId === state.floor ? 'active' : ''}" data-floor="${esc(f.floorId)}"><b>${esc(f.floorId)}</b>
            <div class="v80c-cnt">OPEN SHOPS <span>${f.openShops}</span> · LEASE <span>${f.storeSpacesForLease}</span> · DEEDS <span>${f.storeDeedsForSale}</span><br>AD FRAMES <span>${f.adFramesAvailable}</span> free / <span>${f.adFramesActive}</span> live · HOMES <span>${f.residencesForSale}</span> · RESALE <span>${f.decoratedResales}</span></div></div>`).join('') || '<div class="v80c-small">Directory loading…</div>'}</div>
          <div class="v80c-small" style="margin-top:6px">Ads: 24h $5 · 1 mo $15 local / $49 prime · 6 mo −15% · 1 yr −25% · auto-renew · auto-expiry → AVAILABLE. Leases: $19/mo · $99/6 mo · $179/yr · 7-day renewal notice.</div>
        </div>
        <div>
          <div class="v80c-card" style="margin-bottom:10px"><h4>${esc(state.district.replace(/_/g, ' '))} · FLOOR ${esc(state.floor)}</h4><div id="v80c-spaces">${spaces.map(spaceRow).join('') || '<div class="v80c-small">No commercial spaces on this floor.</div>'}</div></div>
          <div class="v80c-card"><h4>VEHICLES · VESSELS · AIRCRAFT · SHUTTLE BERTHS (TRACK 2)</h4>${state.vehicles.map((v) => `<div class="v80c-space"><div><div style="font-weight:800;font-size:12px">${esc(v.title)}</div><div class="v80c-small">${esc(v.asset_type.toUpperCase())} · ${usd(v.price_cents)} USD-eq · ${esc(v.status)}</div></div>
            <div class="v80c-row" style="margin:0">${railButtons(v.asset_type, v.vehicle_id, null, v.status !== 'AVAILABLE_PRIMARY')}</div></div>`).join('')}</div>
          <div class="v80c-result" id="v80c-b-result"></div>
        </div>
      </div>`;
    bodyB.querySelector('#v80c-district').addEventListener('change', (e) => { state.district = e.target.value; state.floor = (floorsFor(state.district).find((f) => f.floorId === 'F1') || floorsFor(state.district)[0] || {}).floorId || 'F1'; renderTabB(); });
    bodyB.querySelectorAll('.v80c-floor').forEach((el) => el.addEventListener('click', () => { state.floor = el.dataset.floor; renderTabB(); }));
    bodyB.querySelector('#v80c-open-share').addEventListener('click', () => openShare(spaces[0]?.spaceId));
    bodyB.querySelector('#v80c-open-resale').addEventListener('click', () => openShare(spaces[0]?.spaceId, true));
    bodyB.querySelector('#v80c-claim-wa13').addEventListener('click', async () => {
      const r = await api('/api/v80/commerce/wa13/claim', { method: 'POST', body: {} });
      showResult(bodyB.querySelector('#v80c-b-result'), r.ok ? 'good' : 'bad', r.ok ? `✓ Your 2 WA13 homes are yours at $0 forever:\n${r.body.homes.map((h) => `• ${h.title} — deed ${h.deedId}`).join('\n')}` : `✕ ${esc(r.body?.errorCode)}`);
    });
    bodyB.querySelectorAll('[data-pay]').forEach((b) => b.addEventListener('click', () => payTrack2(b)));
    bodyB.querySelectorAll('[data-ad]').forEach((b) => b.addEventListener('click', () => openAdCreator(b.dataset.ad)));
    bodyB.querySelectorAll('[data-tour]').forEach((b) => b.addEventListener('click', () => { const sp = state.spaces.find((s) => s.spaceId === b.dataset.tour); closeHub(); teleportTo(sp?.position); }));
  }

  function railButtons(assetType, assetRef, planSelId = null, disabled = false) {
    const d = disabled ? 'disabled' : '';
    return `<button type="button" class="v80c-btn gold" ${d} data-pay="solana_prv" data-type="${esc(assetType)}" data-ref="${esc(assetRef)}" ${planSelId ? `data-plansel="${esc(planSelId)}"` : ''}>PROVADIA COIN</button>
      <button type="button" class="v80c-btn sapphire" ${d} data-pay="chain_777111" data-type="${esc(assetType)}" data-ref="${esc(assetRef)}" ${planSelId ? `data-plansel="${esc(planSelId)}"` : ''}>CHAIN 777111</button>`;
  }

  function spaceRow(s) {
    const color = PLAQUE_COLORS[s.plaque] || '#f5c85b';
    let action = '';
    if (s.status === 'AD_AVAILABLE') action = `<button type="button" class="v80c-btn gold" data-ad="${esc(s.spaceId)}">CREATE HOLOGRAM AD</button>`;
    else if (s.status === 'AVAILABLE_FOR_LEASE') {
      const sel = `v80c-lease-${hash32(s.spaceId)}`;
      action = `<select class="v80c-sel" id="${sel}" aria-label="Lease plan"><option value="LEASE_1MO">$19 / mo</option><option value="LEASE_6MO">$99 / 6 mo</option><option value="LEASE_1YR">$179 / yr</option></select>${railButtons('store_space_lease', s.spaceId, sel)}`;
    } else if (s.status === 'AVAILABLE_FOR_SALE') action = railButtons(s.assetType, s.spaceId);
    else if (s.status === 'FOR_RESALE' && s.resale) action = railButtons('decorated_resale', s.resale.listingId);
    const price = s.status === 'AVAILABLE_FOR_SALE' ? ` · ${usd(s.primaryPriceCents)} USD-eq` : (s.resale ? ` · ask ${usd(s.resale.askCents)}` : '');
    return `<div class="v80c-space"><div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${s.plaque ? `<span class="v80c-plaque" style="background:linear-gradient(135deg,${color},#c9972b)">${esc(s.plaque)}</span>` : ''}<b style="font-size:12px">${esc(s.title)}</b></div>
      <div class="v80c-small">${esc(s.assetType)} · ${esc(s.placement)}${price}${s.ownerAnon ? ` · owner ${esc(s.ownerAnon)}` : ''}</div></div>
      <div class="v80c-row" style="margin:0;justify-content:flex-end">${action}<button type="button" class="v80c-btn" data-tour="${esc(s.spaceId)}">GO</button></div></div>`;
  }

  function renderCheckoutResult(el, r) {
    state.lastCheckout = { status: r.status, errorCode: r.body?.errorCode || null, intentStatus: r.body?.status || null };
    const b = r.body || {};
    if (r.status === 403) return showResult(el, 'bad', `✕ HTTP 403 ${esc(b.errorCode)} — ${esc(b.message || '')}`);
    if (r.status === 422 || b.errorCode === 'REJECTED_POLICY_VIOLATION') return showResult(el, 'bad', `✕ ${esc(b.errorCode)} · rule ${esc(b.rule)} — nothing was charged and no payment request was created.`);
    if (b.errorCode === 'QUARANTINE_REVIEW') return showResult(el, 'warn', `⏸ QUARANTINE_REVIEW · ${esc(b.rule)} — a human reviewer must approve before any payment.`);
    if (r.status === 202 && b.status === 'AWAITING_ONCHAIN_CONFIRMATION') {
      return showResult(el, 'warn', `◆ Payment request ${esc(b.intentId)} created on ${esc(b.rail === 'chain_777111' ? 'Chain 777111' : 'PROVADIA Coin')}.
Server price: ${usd(b.serverAuthoritativePriceCents)} USD-eq ≈ ${esc(b.amountPrv)} PRV (${esc(b.usdPerPrvSource)}).
Pay from YOUR OWN wallet with memo ${esc(b.intentId)} — nothing is delivered until the on-chain confirmation is verified by the server. AI never signs (FVR-19).
Hold expires ${esc(b.holdExpiresAtUtc)}.${b.payTo && b.payTo.treasuryReceiveAddressConfigured === false ? '\nHonest status: the treasury receive address is not yet configured by the Founder, so confirmations cannot be verified yet.' : ''}`);
    }
    return showResult(el, r.ok ? 'good' : 'bad', `${r.ok ? '✓' : '✕'} HTTP ${r.status} ${esc(b.errorCode || b.status || '')} ${esc(b.message || '')}`);
  }

  async function payTrack2(btn) {
    const planSel = btn.dataset.plansel ? bodyB.querySelector('#' + btn.dataset.plansel) : null;
    const r = await api('/api/v80/commerce/checkout', { method: 'POST', body: { assetType: btn.dataset.type, assetRef: btn.dataset.ref, planId: planSel ? planSel.value : undefined, rail: btn.dataset.pay, autoRenew: true } });
    renderCheckoutResult(bodyB.querySelector('#v80c-b-result'), r);
  }

  // ---------------------------------------------------------------- Hologram Ad Creator
  const adPanel = $('#v80c-ad-panel');
  function closeAd() { adOv.classList.remove('open'); state.adOpen = false; }
  async function openAdCreator(slotId) {
    if (!state.spaces.length) await loadSpaces();
    const slot = state.spaces.find((s) => s.spaceId === slotId) || state.spaces.find((s) => s.kind === 'ad_slot' && s.status === 'AD_AVAILABLE');
    state.adSlot = slot || null;
    state.adMedia = null;
    adOv.classList.add('open');
    state.adOpen = true;
    const placement = slot?.placement || 'local';
    const plans = (state.catalog?.track2?.adPlans || []).filter((p) => p.placement === placement);
    adPanel.innerHTML = `
      <div class="v80c-head"><div><div class="v80c-title">◆ HOLOGRAM AD CREATOR</div><div class="v80c-sub">${esc(slot ? `${slot.title} · ${slot.assetType} · ${placement.toUpperCase()} placement` : 'No free ad frame selected')} · PROVADIA COIN · CHAIN 777111 only</div></div><button type="button" class="v80c-x" id="v80c-ad-x">✕ CLOSE</button></div>
      <div class="v80c-body"><div class="v80c-ad">
        <div>
          <span class="v80c-lbl">CREATIVE TYPE</span>
          <div class="v80c-row" style="margin:0">${['VIDEO', 'IMAGE', 'STICKER'].map((k) => `<button type="button" class="v80c-btn ${k === state.adMediaKind ? 'gold' : ''}" data-kind="${k}">${k}</button>`).join('')}</div>
          <span class="v80c-lbl">MEDIA FILE (PNG · JPEG · WEBP · GIF sticker · MP4 · WEBM)</span>
          <input class="v80c-in" type="file" id="v80c-ad-file" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" style="width:100%">
          <span class="v80c-lbl">HEADLINE (max 80)</span><input class="v80c-in" id="v80c-ad-hl" maxlength="80" style="width:100%" placeholder="Fresh roasted coffee — River North pickup">
          <span class="v80c-lbl">DESCRIPTION (max 280)</span><textarea class="v80c-ta" id="v80c-ad-ds" maxlength="280" rows="3" style="width:100%" placeholder="Single-origin beans, 2-tap QR pickup."></textarea>
          <div class="v80c-row" style="margin:0"><div style="flex:1"><span class="v80c-lbl">CTA LABEL</span><input class="v80c-in" id="v80c-ad-cta" maxlength="32" style="width:100%" placeholder="Visit shop"></div>
            <div style="flex:2"><span class="v80c-lbl">CTA LINK (https)</span><input class="v80c-in" id="v80c-ad-url" style="width:100%" placeholder="https://provadiacoin.com/v77-hypercity/?tour=…"></div></div>
          <span class="v80c-lbl">TERM PLAN (server-priced · ${esc(placement)})</span>
          <div class="v80c-plans">${plans.map((p) => `<div class="v80c-plan ${p.planId === state.adPlan ? 'active' : ''}" data-plan="${esc(p.planId)}">${esc(p.label)}<b>${usd(p.cents)}</b></div>`).join('') || '<div class="v80c-small">Plans loading…</div>'}</div>
          <label class="v80c-row" style="margin:10px 0 0;font-size:11px;color:#cbb98a"><input type="checkbox" id="v80c-ad-renew" checked> AUTO-RENEW (a renewal payment request is issued before expiry; unpaid ads expire and the frame returns to AVAILABLE)</label>
          <div class="v80c-row" style="margin-top:10px">
            <button type="button" class="v80c-btn" id="v80c-ad-check">RUN SAFETY CHECK</button>
            <button type="button" class="v80c-btn gold" id="v80c-ad-pay-coin" ${slot ? '' : 'disabled'}>PAY WITH PROVADIA COIN</button>
            <button type="button" class="v80c-btn sapphire" id="v80c-ad-pay-chain" ${slot ? '' : 'disabled'}>PAY WITH CHAIN 777111</button>
          </div>
          <div class="v80c-small">Card and PayPal are not offered for ads (Track 2). The local $0 moderation gate runs before any payment request: adult/NSFW, cannabis &amp; drugs, weapons/explosives, hate, harassment and phishing/drainers are hard-blocked.</div>
          <div class="v80c-result" id="v80c-ad-result"></div>
        </div>
        <div>
          <span class="v80c-lbl">LIVE HOLOGRAM PREVIEW</span>
          <div class="v80c-preview" id="v80c-ad-preview"><div class="v80c-media" id="v80c-ad-media"><span class="v80c-ph">DROP A VIDEO, IMAGE OR STICKER</span></div>
            <div class="v80c-hl" id="v80c-pv-hl">Your headline</div><div class="v80c-ds" id="v80c-pv-ds">Your description appears here.</div><div class="v80c-cta" id="v80c-pv-cta">CALL TO ACTION</div></div>
          <div class="v80c-small" style="margin-top:6px">Silent loop by default · citizens can report/hide any ad · 0 cookies.</div>
        </div>
      </div></div>`;
    const q = (s) => adPanel.querySelector(s);
    q('#v80c-ad-x').addEventListener('click', closeAd);
    adPanel.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => { state.adMediaKind = b.dataset.kind; adPanel.querySelectorAll('[data-kind]').forEach((x) => x.classList.toggle('gold', x === b)); }));
    adPanel.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', () => { state.adPlan = b.dataset.plan; adPanel.querySelectorAll('[data-plan]').forEach((x) => x.classList.toggle('active', x === b)); }));
    const sync = () => { q('#v80c-pv-hl').textContent = q('#v80c-ad-hl').value || 'Your headline'; q('#v80c-pv-ds').textContent = q('#v80c-ad-ds').value || 'Your description appears here.'; q('#v80c-pv-cta').textContent = q('#v80c-ad-cta').value || 'CALL TO ACTION'; };
    ['#v80c-ad-hl', '#v80c-ad-ds', '#v80c-ad-cta'].forEach((s) => q(s).addEventListener('input', sync));
    q('#v80c-ad-file').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.size > 8 * 1024 * 1024 && !/^video\//.test(f.type)) { showResult(q('#v80c-ad-result'), 'bad', 'File too large (images/stickers ≤ 8 MB).'); return; }
      const rd = new FileReader();
      rd.onload = () => { setAdMedia({ mime: f.type, dataUrl: String(rd.result), name: f.name }); };
      rd.readAsDataURL(f);
    });
    q('#v80c-ad-check').addEventListener('click', () => runModeration());
    q('#v80c-ad-pay-coin').addEventListener('click', () => payAd('solana_prv'));
    q('#v80c-ad-pay-chain').addEventListener('click', () => payAd('chain_777111'));
  }
  function setAdMedia(m) {
    state.adMedia = m;
    const box = adPanel.querySelector('#v80c-ad-media');
    if (!box) return;
    box.innerHTML = /^video\//.test(m.mime) ? `<video src="${m.dataUrl}" autoplay muted loop playsinline></video>` : `<img alt="ad media preview" src="${m.dataUrl}">`;
  }
  function adCreative() {
    const q = (s) => adPanel.querySelector(s);
    return {
      headline: q('#v80c-ad-hl').value, description: q('#v80c-ad-ds').value, cta: q('#v80c-ad-cta').value, ctaUrl: q('#v80c-ad-url').value || undefined,
      media: state.adMedia ? [{ mime: state.adMedia.mime, base64: state.adMedia.dataUrl, name: state.adMedia.name || 'creative' }] : [],
    };
  }
  function moderationHtml(m) {
    if (!m) return '';
    const sig = m.signature ? `\nSigned receipt ${esc(m.receiptId)} · Ed25519 key ${esc(m.signature.keyId)}` : '';
    if (m.verdict === 'APPROVED') return `✓ APPROVED — creative is clear to publish after payment.${sig}`;
    if (m.verdict === 'REJECTED_POLICY_VIOLATION') return `✕ REJECTED_POLICY_VIOLATION\nRule: ${esc(m.rule)} (${esc(m.category)})${(m.rejectRules || []).slice(1, 4).map((r) => `\n also: ${esc(r.ruleId)}`).join('')}\nPayment is blocked — no payment request was created.${sig}`;
    return `⏸ QUARANTINE_REVIEW — ${esc(m.rule)}. A human reviewer must approve before payment.${sig}`;
  }
  async function runModeration() {
    const el = adPanel.querySelector('#v80c-ad-result');
    const r = await api('/api/v80/moderation/check', { method: 'POST', body: { context: (state.adSlot?.assetType || 'hologram_ad').toUpperCase(), ...adCreative() } });
    state.lastModeration = r.body ? { verdict: r.body.verdict, rule: r.body.rule } : null;
    if (!r.ok) { showResult(el, 'bad', `Moderation gate unreachable (${esc(r.body?.errorCode || r.status)}) — failing closed, payment disabled.`); return r; }
    showResult(el, r.body.verdict === 'APPROVED' ? 'good' : (r.body.verdict === 'REJECTED_POLICY_VIOLATION' ? 'bad' : 'warn'), moderationHtml(r.body));
    return r;
  }
  async function payAd(rail) {
    if (!state.adSlot) return;
    const el = adPanel.querySelector('#v80c-ad-result');
    const r = await api('/api/v80/commerce/checkout', { method: 'POST', body: { assetType: state.adSlot.assetType, assetRef: state.adSlot.spaceId, planId: state.adPlan, rail, autoRenew: adPanel.querySelector('#v80c-ad-renew').checked, creative: adCreative() } });
    if (r.body?.moderationReceipt) state.lastModeration = { verdict: r.body.moderationReceipt.verdict, rule: r.body.moderationReceipt.rule };
    if (r.body?.moderationReceipt && r.body.errorCode) { showResult(el, r.body.errorCode === 'QUARANTINE_REVIEW' ? 'warn' : 'bad', moderationHtml(r.body.moderationReceipt)); return r; }
    renderCheckoutResult(el, r);
    return r;
  }

  // ---------------------------------------------------------------- Share & Showcase + resale
  const sharePanel = $('#v80c-share-panel');
  function closeShare() { shareOv.classList.remove('open'); state.shareOpen = false; }
  async function openShare(spaceId, focusResale = false) {
    if (!state.spaces.length) await loadSpaces();
    const sp = state.spaces.find((s) => s.spaceId === spaceId) || state.spaces[0];
    shareOv.classList.add('open');
    state.shareOpen = true;
    const link = sp ? sp.tourUrl : 'https://provadiacoin.com/v77-hypercity/';
    const text = sp ? `Tour ${sp.title} in PROVADIA 3D — read-only visitor link` : 'PROVADIA 3D';
    sharePanel.innerHTML = `
      <div class="v80c-head"><div><div class="v80c-title">SHARE &amp; SHOWCASE</div><div class="v80c-sub">Read-only ?tour= link with OpenGraph preview · decorated resale listing</div></div><button type="button" class="v80c-x" id="v80c-share-x">✕ CLOSE</button></div>
      <div class="v80c-body">
        <span class="v80c-lbl">SPACE</span>
        <select class="v80c-sel" id="v80c-share-space" style="width:100%">${state.spaces.filter((s) => s.kind !== 'ad_slot').slice(0, 300).map((s) => `<option value="${esc(s.spaceId)}" ${sp && s.spaceId === sp.spaceId ? 'selected' : ''}>${esc(s.spaceId)} — ${esc(s.title)}</option>`).join('')}</select>
        <span class="v80c-lbl">VISITOR TOUR LINK</span>
        <div class="v80c-row"><input class="v80c-in" id="v80c-share-link" readonly value="${esc(link)}" style="flex:1;min-width:200px"><button type="button" class="v80c-btn gold" id="v80c-copy">COPY LINK</button></div>
        <div class="v80c-row">
          <a class="v80c-btn" id="v80c-sh-x" target="_blank" rel="noopener noreferrer" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}">X / TWITTER</a>
          <a class="v80c-btn" id="v80c-sh-tg" target="_blank" rel="noopener noreferrer" href="https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}">TELEGRAM</a>
          <button type="button" class="v80c-btn" id="v80c-sh-tt" title="TikTok has no web share intent: copies the link and opens TikTok">TIKTOK (COPY + OPEN)</button>
          <button type="button" class="v80c-btn" id="v80c-sh-ig" title="Instagram has no web share intent: copies the link and opens Instagram">INSTAGRAM (COPY + OPEN)</button>
          <button type="button" class="v80c-btn sapphire" id="v80c-snap">CAPTURE 1080p SNAPSHOT</button>
        </div>
        <div class="v80c-card" id="v80c-resale-card" style="margin-top:8px"><h4>LIST DECORATED SPACE FOR RESALE (TRACK 2 · 2 RAILS)</h4>
          <div class="v80c-small" style="margin-bottom:6px">80% seller / 20% treasury — or 80 / 15 / 5 when a verified single-level W19 referrer exists (depth 1 only). The ask can never go below the No-Loss floor. Deed + furniture transfer atomically.</div>
          <div class="v80c-row"><input class="v80c-in" id="v80c-ask" type="number" min="1" step="0.01" placeholder="Ask (USD-eq)" style="width:150px"><input class="v80c-in" id="v80c-ref" placeholder="W19 referrer passport (optional)" style="flex:1;min-width:160px"><button type="button" class="v80c-btn" id="v80c-quote">PREVIEW SPLIT</button></div>
          <textarea class="v80c-ta" id="v80c-blurb" rows="2" style="width:100%" placeholder="Describe your decorated space (moderated)"></textarea>
          <div class="v80c-row" style="margin-top:6px"><button type="button" class="v80c-btn gold" id="v80c-list">LIST DECORATED SPACE FOR RESALE</button></div>
        </div>
        <div class="v80c-result" id="v80c-share-result"></div>
      </div>`;
    const q = (s) => sharePanel.querySelector(s);
    const res = q('#v80c-share-result');
    const curSpace = () => state.spaces.find((s) => s.spaceId === q('#v80c-share-space').value);
    q('#v80c-share-x').addEventListener('click', closeShare);
    q('#v80c-share-space').addEventListener('change', () => openShare(q('#v80c-share-space').value, focusResale));
    const copy = async () => { try { await navigator.clipboard.writeText(q('#v80c-share-link').value); showResult(res, 'good', '✓ Tour link copied.'); } catch { q('#v80c-share-link').select(); showResult(res, 'warn', 'Select + copy the link manually (clipboard blocked).'); } };
    q('#v80c-copy').addEventListener('click', copy);
    q('#v80c-sh-tt').addEventListener('click', async () => { await copy(); window.open('https://www.tiktok.com/upload', '_blank', 'noopener'); });
    q('#v80c-sh-ig').addEventListener('click', async () => { await copy(); window.open('https://www.instagram.com/', '_blank', 'noopener'); });
    q('#v80c-snap').addEventListener('click', async () => {
      const s = curSpace();
      const png = capture1080p();
      if (!png) { showResult(res, 'bad', 'Snapshot failed (WebGL canvas not readable).'); return; }
      const r = await api(`/api/v80/commerce/tour/${encodeURIComponent(s.spaceId)}/snapshot`, { method: 'POST', body: { pngBase64: png } });
      showResult(res, r.ok ? 'good' : 'warn', r.ok ? `✓ 1920×1080 snapshot stored for OpenGraph (${esc(r.body.sha256.slice(0, 16))}…)` : `Snapshot not stored: ${esc(r.body?.errorCode)} (only the space owner can publish a tour snapshot).`);
    });
    q('#v80c-quote').addEventListener('click', async () => {
      const s = curSpace();
      const ask = Math.round(Number(q('#v80c-ask').value || 0) * 100);
      const floor = s?.resale?.noLossFloorCents || s?.primaryPriceCents || 0;
      const ref = q('#v80c-ref').value.trim();
      const r = await api(`/api/v80/commerce/resale/quote?askCents=${ask}&floorCents=${floor}${ref ? `&referrer=${encodeURIComponent(ref)}&verified=0` : ''}`);
      const b = r.body || {};
      showResult(res, b.valid ? 'good' : 'bad', b.valid ? `Split ${b.ratio}: seller ${usd(b.sellerCents)} · treasury ${usd(b.treasuryCents)}${b.referrerCents ? ` · referrer ${usd(b.referrerCents)}` : ''} · No-Loss floor ${usd(b.noLossFloorCents)}${b.referrerRejectedReason ? `\nReferrer not applied: ${esc(b.referrerRejectedReason)} (referrers are verified server-side only)` : ''}` : `✕ ${esc(b.errorCode)} ${esc(b.message || '')}`);
    });
    q('#v80c-list').addEventListener('click', async () => {
      const s = curSpace();
      const r = await api('/api/v80/commerce/resale/list', { method: 'POST', body: { spaceId: s?.spaceId, askCents: Math.round(Number(q('#v80c-ask').value || 0) * 100), referrerPassportId: q('#v80c-ref').value.trim() || null, blurb: q('#v80c-blurb').value } });
      const b = r.body || {};
      showResult(res, r.ok ? 'good' : 'bad', r.ok ? `✓ Listed ${esc(b.listingId)} · plaque DECORATED RESALE · ${esc(b.tourUrl)}` : `✕ ${esc(b.errorCode)}${b.rule ? ` · rule ${esc(b.rule)}` : ''}${b.errorCode === 'NOT_DEED_OWNER' ? ' — only the deed owner can list this space.' : ''}`);
      if (r.ok) { await loadSpaces(); build3d(); }
    });
    if (focusResale) setTimeout(() => q('#v80c-ask').focus(), 30);
  }
  function capture1080p() {
    try {
      const src = renderer && renderer.domElement;
      if (!src) return null;
      if (renderer && scene && camera) renderer.render(scene, camera);
      const c = document.createElement('canvas'); c.width = 1920; c.height = 1080;
      const g = c.getContext('2d'); g.fillStyle = '#050505'; g.fillRect(0, 0, 1920, 1080);
      const ar = src.width / src.height, tw = ar > 16 / 9 ? 1920 : 1080 * ar, th = ar > 16 / 9 ? 1920 / ar : 1080;
      g.drawImage(src, (1920 - tw) / 2, (1080 - th) / 2, tw, th);
      return c.toDataURL('image/png');
    } catch { return null; }
  }

  // ---------------------------------------------------------------- 3D: pedestals, frames, plaques, elevator directory
  const group = THREE ? new THREE.Group() : null;
  const interactive = [];
  const textures = [];
  const plaqueMats = new Map();
  let dirBoard = null; let dirBoardDistrict = null;
  if (group) { group.name = 'V80_UNIFIED_COMMERCE_3D'; scene && scene.add(group); }
  const shared = THREE ? {
    gold: new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.92, roughness: 0.22, emissive: 0x3a2a05 }),
    obsidian: new THREE.MeshStandardMaterial({ color: 0x050505, metalness: 0.8, roughness: 0.25 }),
    holo: new THREE.MeshBasicMaterial({ color: 0x7eeeff, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }),
    screen: new THREE.MeshBasicMaterial({ color: 0x0a2a33, side: THREE.DoubleSide }),
    pedestal: new THREE.CylinderGeometry(0.55, 0.7, 1.0, 20),
    holoPlane: new THREE.PlaneGeometry(1.6, 2.2),
    frame: new THREE.BoxGeometry(3.4, 2.0, 0.12),
    frameScreen: new THREE.PlaneGeometry(3.1, 1.75),
    smallFrame: new THREE.BoxGeometry(1.4, 2.0, 0.08),
    smallScreen: new THREE.PlaneGeometry(1.24, 1.82),
    hitBox: new THREE.BoxGeometry(2.6, 2.6, 2.6),
    hitMat: new THREE.MeshBasicMaterial({ visible: false }),
    post: new THREE.CylinderGeometry(0.07, 0.09, 1, 8),
  } : null;

  function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    textures.push(t);
    return t;
  }
  function plaqueMaterial(label) {
    if (plaqueMats.has(label)) return plaqueMats.get(label);
    const tex = canvasTexture(512, 128, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#fff0b3'); grd.addColorStop(0.45, '#f5c85b'); grd.addColorStop(1, '#9c6f14');
      g.fillStyle = '#050505'; g.fillRect(0, 0, w, h);
      g.fillStyle = grd; g.fillRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#050505'; g.fillRect(14, 14, w - 28, h - 28);
      g.fillStyle = grd; g.font = '900 38px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(label, w / 2, h / 2 + 2, w - 40);
    });
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
    plaqueMats.set(label, m);
    return m;
  }
  function addPlaque(label, x, y, z, parent = group) {
    const s = new THREE.Sprite(plaqueMaterial(label));
    s.position.set(x, y, z); s.scale.set(3.2, 0.8, 1);
    s.name = 'V80_PLAQUE';
    parent.add(s);
    state.plaques++;
    return s;
  }
  function clearGroup() {
    while (group.children.length) group.remove(group.children[0]);
    interactive.length = 0; state.pedestals = 0; state.plaques = 0; dirBoard = null; dirBoardDistrict = null;
  }
  function build3d() {
    if (!group) return;
    clearGroup();
    for (const s of state.spaces) {
      const { x, y, z } = s.position;
      const node = new THREE.Group();
      node.position.set(x, y, z);
      node.userData.v80Space = s.spaceId;
      node.name = `V80_SPACE_${s.spaceId}`;
      if (s.assetType === 'hologram_ad') {
        const ped = new THREE.Mesh(shared.pedestal, shared.gold); ped.position.y = 0.5;
        const holo = new THREE.Mesh(shared.holoPlane, s.status === 'AD_ACTIVE' ? shared.screen : shared.holo); holo.position.y = 2.2; holo.userData.spin = true;
        node.add(ped, holo); interactive.push(ped, holo); state.pedestals++;
      } else if (s.assetType === 'billboard_ad' || s.assetType === 'balcony_ad') {
        const fr = new THREE.Mesh(shared.frame, shared.obsidian); fr.position.y = s.assetType === 'billboard_ad' ? 3.2 : 1.4;
        const sc = new THREE.Mesh(shared.frameScreen, s.status === 'AD_ACTIVE' ? shared.screen : shared.holo); sc.position.set(0, fr.position.y, 0.07);
        const post = new THREE.Mesh(shared.post, shared.gold); post.scale.y = Math.max(0.2, fr.position.y - 1); post.position.y = (fr.position.y - 1) / 2;
        node.add(fr, sc, post); interactive.push(fr, sc); state.pedestals++;
      } else if (s.assetType === 'elevator_ad_frame') {
        const fr = new THREE.Mesh(shared.smallFrame, shared.gold); fr.position.y = 1.4;
        const sc = new THREE.Mesh(shared.smallScreen, s.status === 'AD_ACTIVE' ? shared.screen : shared.holo); sc.position.set(0, 1.4, 0.05);
        node.add(fr, sc); interactive.push(fr, sc); state.pedestals++;
      }
      if (s.plaque) addPlaque(s.plaque, 0, s.kind === 'ad_slot' ? (s.assetType === 'billboard_ad' ? 4.7 : 3.7) : 3.0, 0, node);
      if (s.kind !== 'ad_slot') { const hit = new THREE.Mesh(shared.hitBox, shared.hitMat); hit.position.y = 1.3; node.add(hit); interactive.push(hit); }
      group.add(node);
    }
  }
  function drawDirectoryBoard(districtId) {
    if (!group || !state.directory) return;
    const floors = floorsFor(districtId);
    if (!floors.length) return;
    const tex = canvasTexture(512, 512, (g, w, h) => {
      g.fillStyle = 'rgba(5,5,5,0.92)'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f5c85b'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#f5c85b'; g.font = '900 26px Inter, system-ui, sans-serif'; g.textAlign = 'center';
      g.fillText('FLOOR DIRECTORY', w / 2, 46);
      g.font = '700 16px Inter, system-ui, sans-serif'; g.fillStyle = '#cbb98a'; g.fillText(districtId.replace(/_/g, ' ').slice(0, 34), w / 2, 72);
      g.textAlign = 'left';
      const rows = floors.slice().reverse();
      const rowH = Math.min(70, (h - 100) / rows.length);
      rows.forEach((f, i) => {
        const y0 = 96 + i * rowH;
        g.fillStyle = '#ffe6a3'; g.font = '900 28px Inter, system-ui, sans-serif'; g.fillText(f.floorId, 26, y0 + 30);
        g.font = '700 15px Inter, system-ui, sans-serif'; g.fillStyle = '#7df9c6';
        g.fillText(`SHOPS ${f.openShops} · LEASE ${f.storeSpacesForLease} · DEEDS ${f.storeDeedsForSale}`, 92, y0 + 20);
        g.fillStyle = '#7eeeff'; g.fillText(`ADS ${f.adFramesAvailable} free / ${f.adFramesActive} live · HOMES ${f.residencesForSale} · RESALE ${f.decoratedResales}`, 92, y0 + 42);
      });
    });
    if (dirBoard) { group.remove(dirBoard); }
    dirBoard = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    const el = (ctx.apis && ctx.apis.elevators && ctx.apis.elevators.elevators || []).find((e) => e.districtId === districtId);
    const c = el ? el.worldCenter : (state.spaces.find((s) => s.districtId === districtId)?.position || { x: 0, z: 0 });
    dirBoard.position.set(c.x - 3.4, 3.2 + (el ? el.currentY || 0 : 0), c.z + 1.5);
    dirBoard.scale.set(3.2, 3.2, 1);
    dirBoard.name = 'V80_ELEVATOR_FLOOR_DIRECTORY';
    group.add(dirBoard);
    dirBoardDistrict = districtId;
  }

  // click → raycast
  const raycaster = THREE ? new THREE.Raycaster() : null;
  const ndc = THREE ? new THREE.Vector2() : null;
  let downXY = null;
  function onPointerDown(e) { downXY = [e.clientX, e.clientY]; }
  function onPointerUp(e) {
    if (!downXY || !raycaster || !camera || !renderer) return;
    const moved = Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]);
    downXY = null;
    if (moved > 6 || state.hubOpen || state.adOpen || state.shareOpen) return;
    const rect = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(interactive, false);
    if (!hits.length || hits[0].distance > 80) return;
    let o = hits[0].object; while (o && !o.userData.v80Space) o = o.parent;
    if (!o) return;
    state.raycastHits++;
    const sp = state.spaces.find((s) => s.spaceId === o.userData.v80Space);
    if (!sp) return;
    if (sp.kind === 'ad_slot') openAdCreator(sp.spaceId);
    else { state.district = sp.districtId; state.floor = sp.floorId; openHub('B'); }
  }
  if (renderer && renderer.domElement) { on(renderer.domElement, 'pointerdown', onPointerDown); on(renderer.domElement, 'pointerup', onPointerUp); }

  // ---------------------------------------------------------------- tour mode (?tour=)
  async function enterTour(spaceId) {
    const r = await api(`/api/v80/commerce/tour/${encodeURIComponent(spaceId)}`);
    if (!r.ok) { state.tourMode = { spaceId, ok: false, errorCode: r.body?.errorCode }; return; }
    const t = r.body;
    state.tourMode = { spaceId, ok: true, readOnly: t.readOnly };
    teleportTo(t.camera.teleport);
    const ban = document.createElement('div');
    ban.id = 'v80c-tour-banner'; ban.setAttribute('data-v80c', '1');
    ban.innerHTML = `<div style="color:#f5c85b;font-weight:900;letter-spacing:.1em;font-size:10.5px">READ-ONLY VISITOR TOUR</div><div style="font-weight:800;margin:4px 0">${esc(t.space.title)}</div>
      <div class="v80c-small">${esc(t.space.plaque || t.space.status)} · ${esc(t.space.districtId.replace(/_/g, ' '))} · ${esc(t.space.floorId)} · ${t.decorationItemCount} decor items</div>
      <button type="button" class="v80c-btn" style="margin-top:6px" id="v80c-tour-exit">EXIT TOUR</button>`;
    root.appendChild(ban);
    relayout();
    ban.querySelector('#v80c-tour-exit').addEventListener('click', () => { ban.remove(); state.tourMode.exited = true; });
  }

  // ---------------------------------------------------------------- 0-px-overlap auto layout
  // The right-hand HUD column grows as other lanes add pills, so the launcher (and the tour banner) re-flow below
  // whatever fixed HUD element they would touch. Checks top-level fixed elements + known HUD ids every 3 s and on resize.
  const KNOWN_HUD_IDS = ['topbar', 'status-card', 'v78MarketStrip', 'v79-topright-pill-dock', 'v79-above-arrows-comms-pod', 'matrix-chat-dock', 'joy-pad', 'bottom-bar', 'v79-twin-hologram-launcher'];
  function hudRects() {
    const els = new Set([...document.body.children]);
    for (const id of KNOWN_HUD_IDS) { const el = document.getElementById(id); if (el) els.add(el); }
    const vw = innerWidth, vh = innerHeight, out = [];
    for (const el of els) {
      if (el === root || el.closest('[data-v80c]')) continue;
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || (r.width >= vw * 0.95 && r.height >= vh * 0.95)) continue;
      out.push(r);
    }
    return out;
  }
  function placeFree(el, startTop, gap = 8) {
    if (!el || !el.isConnected) return null;
    const rects = hudRects();
    el.style.top = startTop + 'px';
    let top = startTop;
    for (let guard = 0; guard < 24; guard++) {
      el.style.top = top + 'px';
      const me = el.getBoundingClientRect();
      const hit = rects.find((r) => me.left < r.right && me.right > r.left && me.top < r.bottom && me.bottom > r.top);
      if (!hit) return top;
      top = Math.ceil(hit.bottom + gap);
      if (top + me.height > innerHeight - 8) break;
    }
    el.style.top = startTop + 'px';
    return null;
  }
  let layoutInfo = { launcherTop: null, bannerTop: null };
  function relayout() {
    const mobile = innerWidth <= 600;
    const launcher = root.querySelector('#v80c-launcher');
    layoutInfo.launcherTop = placeFree(launcher, mobile ? 196 : 256);
    const ban = root.querySelector('#v80c-tour-banner');
    if (ban && launcher) layoutInfo.bannerTop = placeFree(ban, Math.ceil(launcher.getBoundingClientRect().bottom + 8));
  }
  on(window, 'resize', relayout);
  const layoutTimer = setInterval(relayout, 3000);
  disposers.push(() => clearInterval(layoutTimer));
  setTimeout(relayout, 50);

  // ---------------------------------------------------------------- boot
  await loadSpaces();
  build3d();
  try { const qs = new URLSearchParams(location.search); if (qs.get('tour')) enterTour(qs.get('tour')); } catch {}

  let acc = 0; let spin = 0;
  function update(dt = 0.016) {
    if (!group) return;
    acc += dt; spin += dt;
    for (const n of group.children) { const h = n.children && n.children[1]; if (h && h.userData && h.userData.spin) h.rotation.y = spin * 0.6; }
    if (acc < 0.5) return;
    acc = 0;
    const p = (ctx.playerState && ctx.playerState.position) || (camera && camera.position);
    if (!p) return;
    for (const n of group.children) { if (n.name === 'V80_ELEVATOR_FLOOR_DIRECTORY') continue; n.visible = Math.hypot(n.position.x - p.x, n.position.z - p.z) < 260; }
    let best = null, bd = Infinity;
    for (const s of state.spaces) { if (s.kind !== 'ad_slot' || s.assetType !== 'elevator_ad_frame') continue; const d = Math.hypot(s.position.x - p.x, s.position.z - p.z); if (d < bd) { bd = d; best = s.districtId; } }
    if (best && best !== dirBoardDistrict && bd < 200) drawDirectoryBoard(best);
  }

  function dispose() {
    for (const d of disposers.splice(0)) { try { d(); } catch {} }
    if (group && scene) scene.remove(group);
    for (const t of textures) { try { t.dispose(); } catch {} }
    for (const m of plaqueMats.values()) { try { m.dispose(); } catch {} }
    delete window.__v80Commerce;
  }

  function stats() {
    return {
      version: V80_COMMERCE_UI_VERSION, apiBase: API_BASE || '(same-origin)', spaces: state.spaces.length, vehicles: state.vehicles.length, pedestalsAndFrames: state.pedestals, plaques: state.plaques,
      directoryDistrict: dirBoardDistrict, layout: layoutInfo, hubOpen: state.hubOpen, activeTab: state.activeTab, adCreatorOpen: state.adOpen, shareOpen: state.shareOpen, pinsRendered: state.pinsRendered,
      lastModeration: state.lastModeration, lastCheckout: state.lastCheckout, tourMode: state.tourMode, raycastHits: state.raycastHits, apiErrors: state.apiErrors,
      tabs: [TAB_A_LABEL, TAB_B_LABEL],
    };
  }

  const apiObj = {
    update, dispose, stats,
    openHub, closeHub, setTab, openAdCreator, closeAd, openShare, closeShare, enterTour, teleportTo,
    setAdMediaForTest: setAdMedia, runModeration, payAd, reload: async () => { await loadSpaces(); build3d(); },
    drawDirectoryBoard, relayout,
  };
  window.__v80Commerce = apiObj;
  return apiObj;
}

export default mount;
