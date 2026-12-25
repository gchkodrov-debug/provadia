// PROVADIA v82.0.0 — Section 14.3 & 14.5: Two-Speed Front Door Public Tool Bar & 160px Zero-Tracker Sponsor Rail
// Speed 1: <1.0s Zero-Login Local Browser Execution ($0.00 server compute, 0 uploads, 0 trackers).
// Speed 2: Hard Section 12 GATE-00 OIDC/Passkey Verification on Cloud Save, AI Consult, 3D World Entry & Checkout.
// A PROVADIA Production.

export const TWO_SPEED_BAR_VERSION = '82.0.0';
export const PUBLIC_TOOL_HEADER_BIDDING_ENABLED = false;

export const FIRST_PARTY_SPOTLIGHT_CARDS = Object.freeze([
  {
    id: 'spotlight-sw337-studio',
    badge: 'STUDIO #337 • $0',
    title: 'Multi-Layer .PSD, .SVG & .PDF Studio',
    copy: '27 WebGL2 blend modes, Bezier Boolean paths & local RAW/PDF engine.',
    ctaLabel: 'Open Studio #337 →',
    href: '/studio/',
    requiresGate00: false,
  },
  {
    id: 'spotlight-497-workstations',
    badge: '497 ENGINES • .EDU',
    title: '31 Deterministic Engineering Lanes',
    copy: 'Naval hydrostatics, 7-DOF kinematics, BESS, BigInt AMM & 3D .GLB.',
    ctaLabel: 'Browse All Tools →',
    href: '/tools/',
    requiresGate00: false,
  },
  {
    id: 'spotlight-ad-free-pro-deed',
    badge: 'OPTIONAL PRO DEED',
    title: 'Ad-Free Studio Pro Deed',
    copy: '$5/mo or $39 Perpetual 4-Rail Deed (-20% with PROVADIA Coin). Collapses sponsor rail across all public tools.',
    ctaLabel: 'Unlock via GATE-00 →',
    href: '/gate00_supreme.html',
    requiresGate00: true,
    intent: 'ad-free-studio-pro-deed',
  },
]);

export function resolveApiBase() {
  if (typeof window === 'undefined') return '';
  const h = window.location.hostname;
  if (h === 'provadiacoin.com' || h === 'www.provadiacoin.com') {
    return 'https://api.provadiacoin.com';
  }
  return '';
}

export async function validateShieldSession() {
  let token = '';
  try {
    token = window.sessionStorage.getItem('provadia_shield_session') || '';
  } catch (_) {
    token = '';
  }
  const apiBase = resolveApiBase();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2500);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['X-Provadia-Session'] = token;
    const res = await fetch(`${apiBase}/api/security/sessions/validate`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ sessionToken: token }),
      signal: ctrl.signal,
    });
    let body = null;
    try {
      body = await res.json();
    } catch (_) {
      body = null;
    }
    if (res.status === 200 && body && body.ok === true && token) {
      return { verified: true, status: 200, passportId: body.passportId || null };
    }
    return { verified: false, status: res.status, errorCode: (body && body.errorCode) || 'SHIELD_SESSION_REQUIRED' };
  } catch (_) {
    return { verified: false, status: 0, errorCode: 'VALIDATION_UNREACHABLE_FAIL_CLOSED' };
  } finally {
    clearTimeout(timer);
  }
}

export async function triggerSpeed2Gate00Action(intent = 'save-cloud-enter-world', nextPath = null) {
  const targetNext = nextPath || (typeof window !== 'undefined' ? (window.location.pathname + window.location.search) : '/tools/');
  const check = await validateShieldSession();
  if (check.verified) {
    window.location.assign(`/v77-hypercity/?from_open=${encodeURIComponent(targetNext)}&intent=${encodeURIComponent(intent)}`);
    return { routedTo: '/v77-hypercity/', verified: true };
  }
  // Strictly fail-closed: clear any unverified or forged storage keys and NEVER mint a guest session.
  try {
    window.sessionStorage.removeItem('provadia_shield_session');
    window.sessionStorage.removeItem('provadia_citizen_passport');
  } catch (_) {}
  const gateUrl = `/gate00_supreme.html?next=${encodeURIComponent(targetNext)}&intent=${encodeURIComponent(intent)}`;
  window.location.assign(gateUrl);
  return { routedTo: gateUrl, verified: false, status: check.status, errorCode: check.errorCode };
}

function injectSharedStyles() {
  if (typeof document === 'undefined' || document.getElementById('prv-two-speed-v82-styles')) return;
  const st = document.createElement('style');
  st.id = 'prv-two-speed-v82-styles';
  st.textContent = `
    .prv-ts-topbar {
      display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      padding: 10px 16px; background: rgba(8, 10, 15, 0.96);
      border-bottom: 1px solid rgba(228, 198, 91, 0.34);
    }
    .prv-ts-brand {
      display: flex; align-items: center; gap: 10px; min-width: 0; flex-wrap: wrap;
    }
    .prv-ts-coin {
      width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0;
      background: radial-gradient(circle at 32% 28%, #fff6cc 0%, #e4c65b 50%, #6d4a08 100%);
      border: 1.5px solid #f6e298; color: #120c02; font-weight: 900; font-size: 13px;
      display: inline-grid; place-items: center; text-decoration: none;
    }
    .prv-ts-title-wrap { min-width: 0; }
    .prv-ts-eyebrow {
      font-size: 10px; font-weight: 800; letter-spacing: 0.13em; color: #2ee59d; text-transform: uppercase;
    }
    .prv-ts-sub {
      font-size: 11px; color: #cbd5e1;
    }
    .prv-ts-actions {
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    }
    .prv-ts-navlink {
      padding: 7px 11px; border-radius: 8px; font-size: 11.5px; font-weight: 700;
      color: #f4f0e4; text-decoration: none; background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(228, 198, 91, 0.28); white-space: nowrap;
    }
    .prv-ts-navlink:hover { border-color: #00e5ff; color: #ffffff; }
    .prv-ts-gold-btn {
      padding: 8px 13px; border-radius: 9px; border: 1px solid #ffe7a0; cursor: pointer;
      background: linear-gradient(180deg, #fae28c 0%, #c6961e 100%);
      color: #090702; font-size: 11.5px; font-weight: 900; letter-spacing: 0.03em;
      box-shadow: 0 0 16px rgba(228, 198, 91, 0.28); white-space: nowrap;
    }
    .prv-ts-gold-btn:hover { filter: brightness(1.07); }
    .prv-ts-rail {
      width: 160px; min-width: 160px; max-width: 160px; box-sizing: border-box;
      background: #0a0c12; border: 1px solid rgba(228, 198, 91, 0.28); border-radius: 12px;
      padding: 10px; display: flex; flex-direction: column; gap: 9px; color: #f4f0e4;
    }
    .prv-ts-rail-head {
      font-size: 9.5px; font-weight: 800; letter-spacing: 0.11em; color: #e4c65b;
      text-transform: uppercase; border-bottom: 1px solid rgba(228, 198, 91, 0.2); padding-bottom: 6px;
    }
    .prv-ts-rail-card {
      background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 9px; padding: 8px; display: flex; flex-direction: column; gap: 5px;
    }
    .prv-ts-rail-badge {
      font-size: 9px; font-weight: 800; letter-spacing: 0.08em; color: #00e5ff; text-transform: uppercase;
    }
    .prv-ts-rail-card h3 {
      font-size: 11.5px; line-height: 1.28; color: #f6e298; margin: 0; font-weight: 800;
    }
    .prv-ts-rail-card p {
      font-size: 10.5px; line-height: 1.35; color: #cbd5e1; margin: 0; overflow-wrap: anywhere;
    }
    .prv-ts-rail-cta {
      display: inline-block; text-align: center; padding: 5px 7px; border-radius: 6px;
      font-size: 10px; font-weight: 800; text-decoration: none; cursor: pointer;
      background: rgba(228, 198, 91, 0.16); color: #f6e298; border: 1px solid rgba(228, 198, 91, 0.42);
    }
    .prv-ts-rail-cta:hover { background: rgba(228, 198, 91, 0.28); }
    .prv-ts-rail-foot {
      font-size: 9.5px; color: #9ca3af; line-height: 1.3; text-align: center; padding-top: 2px;
    }
    @media (max-width: 900px) {
      .prv-ts-rail {
        width: 100%; min-width: 0; max-width: 100%;
        display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); align-items: stretch;
      }
      .prv-ts-rail-head, .prv-ts-rail-foot { grid-column: 1 / -1; }
      .prv-ts-gold-btn, .prv-ts-navlink { white-space: normal; text-align: center; }
    }
  `;
  document.head.appendChild(st);
}

export function renderTopBarHtml(currentTaskSlug = '') {
  const studioHref = currentTaskSlug ? `/studio/?task=${encodeURIComponent(currentTaskSlug)}` : '/studio/';
  return `
    <div class="prv-ts-brand">
      <a class="prv-ts-coin" href="/tools/" title="PROVADIA Zero-Login Public Tools">P</a>
      <div class="prv-ts-title-wrap">
        <div class="prv-ts-eyebrow">PROVADIA • ZERO-LOGIN INSTANT TOOL • 0 UPLOADS</div>
        <div class="prv-ts-sub">100% Local Browser Execution • $0.00 Free • Citizen Passport Protected</div>
      </div>
    </div>
    <nav class="prv-ts-actions" aria-label="Two-Speed Public Tool Navigation">
      <a class="prv-ts-navlink" href="/tools/">All 120+ Open Tools</a>
      <a class="prv-ts-navlink" href="${studioHref}">Studio #337 (.PSD / .SVG)</a>
      <button type="button" id="prvSaveToCloudEnterWorldBtn" class="prv-ts-gold-btn" data-two-speed-action="save-cloud-enter-world">Save to Cloud &amp; Enter 3D World →</button>
    </nav>
  `;
}

export function renderSponsorRailHtml() {
  const biddingState = PUBLIC_TOOL_HEADER_BIDDING_ENABLED ? 'ENABLED' : 'OFF • 0 TRACKERS';
  const cardsHtml = FIRST_PARTY_SPOTLIGHT_CARDS.map((c) => {
    if (c.requiresGate00) {
      return `
        <div class="prv-ts-rail-card" data-spotlight-id="${c.id}">
          <span class="prv-ts-rail-badge">${c.badge}</span>
          <h3>${c.title}</h3>
          <p>${c.copy}</p>
          <button type="button" class="prv-ts-rail-cta" data-two-speed-action="${c.intent}">${c.ctaLabel}</button>
        </div>
      `;
    }
    return `
      <div class="prv-ts-rail-card" data-spotlight-id="${c.id}">
        <span class="prv-ts-rail-badge">${c.badge}</span>
        <h3>${c.title}</h3>
        <p>${c.copy}</p>
        <a class="prv-ts-rail-cta" href="${c.href}">${c.ctaLabel}</a>
      </div>
    `;
  }).join('');
  return `
    <div class="prv-ts-rail-head">PROVADIA SPOTLIGHT<br><span style="color:#2ee59d;font-size:8.5px;">Ads/Trackers: ${biddingState}</span></div>
    ${cardsHtml}
    <div class="prv-ts-rail-foot">Zero third-party cookies • A PROVADIA Production.</div>
  `;
}

export function bindTwoSpeedEvents(root = document) {
  const btns = root.querySelectorAll('[data-two-speed-action]');
  for (const btn of btns) {
    if (btn.dataset.prvBound === '1') continue;
    btn.dataset.prvBound = '1';
    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      const intent = btn.getAttribute('data-two-speed-action') || 'save-cloud-enter-world';
      btn.disabled = true;
      triggerSpeed2Gate00Action(intent).finally(() => {
        btn.disabled = false;
      });
    });
  }
}

export function mountTwoSpeedPublicToolBar(options = {}) {
  if (typeof document === 'undefined') return;
  injectSharedStyles();
  const slug = options.taskSlug || document.body?.dataset?.taskSlug || '';
  const topEl = options.topBarEl || document.getElementById('prv-two-speed-topbar');
  if (topEl) {
    topEl.classList.add('prv-ts-topbar');
    if (!topEl.querySelector('#prvSaveToCloudEnterWorldBtn')) {
      topEl.innerHTML = renderTopBarHtml(slug);
    }
  }
  const railEl = options.sponsorRailEl || document.getElementById('prv-two-speed-sponsor-rail');
  if (railEl) {
    railEl.classList.add('prv-ts-rail');
    if (!railEl.querySelector('[data-spotlight-id]')) {
      railEl.innerHTML = renderSponsorRailHtml();
    }
  }
  bindTwoSpeedEvents(document);
  window.__PROVADIA_TWO_SPEED_CONFIG__ = Object.freeze({
    version: TWO_SPEED_BAR_VERSION,
    PUBLIC_TOOL_HEADER_BIDDING_ENABLED,
    thirdPartyTrackersLoaded: 0,
    zeroLoginSpeed1: true,
    gate00Speed2Enforced: true,
  });
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountTwoSpeedPublicToolBar());
  } else {
    mountTwoSpeedPublicToolBar();
  }
}
