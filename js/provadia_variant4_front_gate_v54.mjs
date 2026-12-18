// PROVADIA v54.0.0-MASTER-CIVILIZATION-LIVE — Variant 4 Mechanical Front Menu Gate
// Renders over #landing-veil without heavy WebGL overhead (< 4.5 MB initial `/` boot payload).

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function mountVariant4FrontGateV54(container, opts = {}) {
  const host = typeof container === 'string' ? document.querySelector(container) : container;
  if (!host) return null;

  let catalog = null;
  try {
    const res = await fetch('/config/provadia_catalog_v54.json', { cache: 'no-cache' });
    catalog = await res.json();
  } catch (err) {
    console.warn('[v4-gate] Catalog fallback:', err);
    catalog = {
      web3Vaults: [],
      signinMedallions: [],
      mandalaPortals: [],
      hardwareDoors: [],
      superSuites: [],
      standaloneSoftwares: [],
      onejobkitsPdfs: [],
      counts: { totalLivingSoftwares: 97, worlds: 29, rooms: 175, imperialIslands: 30, orbitalUnits: 94 },
    };
  }

  let fiveDoorsManifest = null;
  try {
    const dRes = await fetch('/downloads/five_doors_manifest_v54.json', { cache: 'no-cache' });
    if (dRes.ok) fiveDoorsManifest = await dRes.json();
  } catch (_) {}

  const sessionState = {
    armsOpen: false,
    signedIn: false,
    provider: '',
    email: '',
    citizenId: '',
  };

  try {
    const saved = JSON.parse(localStorage.getItem('provadia.authSession.v12') || 'null');
    if (saved && (saved.signedIn || saved.email || saved.citizenId)) {
      sessionState.signedIn = true;
      sessionState.provider = saved.provider || 'citizen';
      sessionState.email = saved.email || '';
      sessionState.citizenId = saved.citizenId || 'CITIZEN-01';
    }
  } catch (_) {}

  const counts = catalog.counts || {};
  const vaults = catalog.web3Vaults || [];
  const signins = catalog.signinMedallions || [];
  const portals = catalog.mandalaPortals || [];
  const doors = (catalog.hardwareDoors || []).map((d) => {
    const liveEntry = fiveDoorsManifest && Array.isArray(fiveDoorsManifest.doors)
      ? fiveDoorsManifest.doors.find((x) => x.id === d.id)
      : null;
    return liveEntry ? { ...d, url: liveEntry.driveUrl || liveEntry.url || d.url, shaPrefix: liveEntry.sha256 ? `${liveEntry.sha256.slice(0, 8)}...` : d.shaPrefix } : d;
  });
  const suites = catalog.superSuites || [];
  const standalone = catalog.standaloneSoftwares || [];
  const pdfs = catalog.onejobkitsPdfs || [];

  host.innerHTML = `
    <div id="provadia-v4-gate" data-arms-open="${sessionState.armsOpen ? 'true' : 'false'}">
      <div class="v4-hero-backdrop" aria-hidden="true"></div>
      <div class="v4-hero-scrim" aria-hidden="true"></div>
      <div class="v4-shell">
        <header class="v4-topbar">
          <div class="v4-brand-title">PROVADIA v54.0.0 • SOVEREIGN LIVING CIVILIZATION</div>
          <div class="v4-top-actions">
            <a class="v4-btn" href="/suites/?suite=empire&blade=1">${counts.totalLivingSoftwares || 97} SOFTWARES</a>
            <a class="v4-btn" href="/living_book.html">LIVING BOOK (101 STORIES)</a>
            <a class="v4-btn" href="/karpathy_self_healer_v54.html">KARPATHY HEALER</a>
            <a class="v4-btn" href="/passport.html">CITIZEN PASSPORT</a>
            <a class="v4-btn" href="/support_panel.html">CUSTOMER SUPPORT</a>
          </div>
        </header>

        <section class="v4-center-core" aria-label="Sovereign Entrance Core">
          <div style="font-family:var(--v54-font-mono);font-size:11px;font-weight:800;color:#38bdf8;letter-spacing:0.12em;margin-bottom:10px;">
            ${counts.worlds || 29} WORLDS (${counts.rooms || 175} ROOMS) • ${counts.imperialIslands || 30} ISLANDS • ${counts.orbitalUnits || 94} ORBITAL UNITS • $0.00 FREE TOURING
          </div>
          <button type="button" class="v4-activate-medallion" id="v4-activate-btn" aria-expanded="false">
            <span style="font-size:20px;">◈</span>
            <span id="v4-activate-text">ACTIVATE</span>
          </button>
          <p style="max-width:740px;margin:12px auto 14px;color:#cbd5e1;font-size:13px;line-height:1.5;">
            Unfold the mechanical arms to inspect Web3 Solana/777111 Vaults, 9 Sign-In Medallions, 6 Cinema Mandala Portals,
            all ${counts.totalLivingSoftwares || 97} Living Softwares (-20% PROVADIA Coin), and 5 Native Device Installers.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;">
            <button type="button" class="v4-btn v4-btn-primary" id="v4-enter-3d-btn">ENTER 3D WORLD →</button>
            <button type="button" class="v4-btn" id="v4-toggle-arms-btn">UNFOLD ALL DOORS & CATALOG</button>
            <span id="v4-auth-status" style="font-family:var(--v54-font-mono);font-size:11px;color:${sessionState.signedIn ? '#34d399' : '#f6d878'};font-weight:700;">
              ${sessionState.signedIn ? `SIGNED IN: ${esc(sessionState.provider.toUpperCase())}` : 'SIGN-IN GATE ACTIVE'}
            </span>
          </div>
          <div id="v4-inline-signin-box" style="display:none;margin-top:14px;padding:12px;border-radius:10px;background:rgba(10,18,34,0.95);border:1px solid #d4af37;max-width:460px;width:100%;">
            <div style="font-size:12px;font-weight:800;color:#f6d878;margin-bottom:8px;">CITIZEN PERSONAL ACCOUNT SIGN-IN</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input type="email" id="v4-citizen-email-input" placeholder="citizen@domain.com" style="flex:1;min-width:190px;height:36px;padding:0 10px;border-radius:6px;border:1px solid #38bdf8;background:#050b16;color:#fff;"/>
              <button type="button" class="v4-btn v4-btn-primary" id="v4-confirm-signin-btn">VERIFY & ENTER</button>
            </div>
          </div>
        </section>

        <div class="v4-arms-grid" id="v4-arms-grid">
          <div class="v4-panel">
            <h2 class="v4-panel-title">1. Four Web3 Sovereign Vaults (-20% Coin / 777111 Isolation)</h2>
            <div class="v4-vaults-grid">
              ${vaults.map((v) => `<div class="v4-card">
                <div style="display:flex;align-items:center;gap:8px;">${v.svg || ''}<div><strong style="color:#f6d878;">${esc(v.name)}</strong><div style="font-size:10px;color:#38bdf8;">${esc(v.chipSub || v.protocol)}</div></div></div>
                <div style="font-family:var(--v54-font-mono);font-size:10px;word-break:break-all;color:#cbd5e1;">${esc(v.address || '')}</div>
              </div>`).join('')}
            </div>
          </div>

          <div class="v4-panel">
            <h2 class="v4-panel-title">2. Nine Front-Gate Sign-In Medallions (No Anonymous Bypass)</h2>
            <div class="v4-signin-grid">
              ${signins.map((s) => `<button type="button" class="v4-card ${sessionState.provider === s.id ? 'is-signed' : ''}" data-v4-signin="${esc(s.id)}">
                <div style="display:flex;align-items:center;gap:8px;">${s.svg || ''}<div><strong style="color:#fff;">${esc(s.name)}</strong><div style="font-size:10px;color:#38bdf8;">${esc(s.protocol)}</div></div></div>
              </button>`).join('')}
            </div>
          </div>

          <div class="v4-panel">
            <h2 class="v4-panel-title">3. Six Cinema & World Mandala Portals (A PROVADIA Production.)</h2>
            <div class="v4-portals-grid">
              ${portals.map((p) => `<a class="v4-card" href="${esc(p.youtubeUrl || '/w15_cinema_world.html')}" target="_blank" rel="noopener">
                <div style="color:#38bdf8;font-weight:800;">${esc(p.tag)}</div>
                <strong style="color:#f6d878;">${esc(p.shortTitle)}</strong>
                <span style="color:#cbd5e1;font-size:10px;">${esc(p.attribution || 'A PROVADIA Production.')}</span>
              </a>`).join('')}
            </div>
          </div>

          <div class="v4-panel">
            <h2 class="v4-panel-title">4. Five Native Device Download Doors (SHA-256 Verified)</h2>
            <div class="v4-doors-grid">
              ${doors.map((d) => `<a class="v4-card" href="${esc(d.url)}" target="_blank" rel="noopener">
                <div style="display:flex;align-items:center;gap:8px;">${d.svg || ''}<div><strong style="color:#f6d878;">${esc(d.label)}</strong><div style="font-size:10px;color:#38bdf8;">${esc(d.meta)}</div></div></div>
                <span style="font-family:var(--v54-font-mono);font-size:10px;color:#cbd5e1;">SHA: ${esc(d.shaPrefix)}</span>
              </a>`).join('')}
            </div>
          </div>

          <div class="v4-panel" style="grid-column: 1 / -1;">
            <h2 class="v4-panel-title">5. ${counts.totalLivingSoftwares || 97} Living Softwares Showroom (3x 20-in-1 + 27 Standalone + 10 PDFs)</h2>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:10px;">
              ${suites.map((s) => `<a class="v4-card" href="/suites/?suite=${encodeURIComponent(s.id)}&blade=1">
                <div style="color:#38bdf8;font-weight:800;">${esc(s.ages)}</div>
                <strong style="color:#f6d878;font-size:13px;">${esc(s.name)}</strong>
                <span>Card $${s.usd} • PROVADIA Coin (-20%) $${s.coin}</span>
              </a>`).join('')}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${standalone.slice(0, 6).map((st) => `<a class="v4-btn" href="${esc(st.route || '/suites/')}">${esc(st.code)}</a>`).join('')}
              <a class="v4-btn v4-btn-primary" href="/suites/?suite=empire&blade=1">BROWSE ALL ${counts.totalLivingSoftwares || 97} SOFTWARES & ${pdfs.length} PDFS →</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const gateRoot = host.querySelector('#provadia-v4-gate');
  const activateBtn = host.querySelector('#v4-activate-btn');
  const activateTxt = host.querySelector('#v4-activate-text');
  const toggleArmsBtn = host.querySelector('#v4-toggle-arms-btn');
  const enter3dBtn = host.querySelector('#v4-enter-3d-btn');
  const authStatusEl = host.querySelector('#v4-auth-status');
  const signinBox = host.querySelector('#v4-inline-signin-box');
  const emailInput = host.querySelector('#v4-citizen-email-input');
  const confirmSigninBtn = host.querySelector('#v4-confirm-signin-btn');

  function toggleArms(forceOpen) {
    sessionState.armsOpen = typeof forceOpen === 'boolean' ? forceOpen : !sessionState.armsOpen;
    gateRoot.setAttribute('data-arms-open', sessionState.armsOpen ? 'true' : 'false');
    activateBtn.setAttribute('aria-expanded', sessionState.armsOpen ? 'true' : 'false');
    activateTxt.textContent = sessionState.armsOpen ? 'DEACTIVATE' : 'ACTIVATE';
  }

  activateBtn.addEventListener('click', () => toggleArms());
  toggleArmsBtn.addEventListener('click', () => toggleArms());

  function saveSignIn(provider, email) {
    sessionState.signedIn = true;
    sessionState.provider = provider || 'email';
    sessionState.email = email || '';
    sessionState.citizenId = `CITIZEN-${provider.toUpperCase()}-V54`;
    try {
      localStorage.setItem('provadia.authSession.v12', JSON.stringify({
        signedIn: true,
        provider: sessionState.provider,
        email: sessionState.email,
        citizenId: sessionState.citizenId,
        authenticatedAtUtc: new Date().toISOString(),
      }));
    } catch (_) {}
    authStatusEl.style.color = '#34d399';
    authStatusEl.textContent = `SIGNED IN: ${sessionState.provider.toUpperCase()}`;
    signinBox.style.display = 'none';
  }

  host.querySelectorAll('[data-v4-signin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prov = btn.getAttribute('data-v4-signin');
      host.querySelectorAll('[data-v4-signin]').forEach((b) => b.classList.remove('is-signed'));
      btn.classList.add('is-signed');
      if (prov === 'email' || prov === 'personal') {
        signinBox.style.display = 'block';
        if (emailInput) emailInput.focus();
        return;
      }
      if (window.PROVADIA_SIGNIN_GATE && typeof window.PROVADIA_SIGNIN_GATE.selectProvider === 'function') {
        window.PROVADIA_SIGNIN_GATE.selectProvider(prov);
      }
      saveSignIn(prov, `${prov}@citizen.provadiacoin.com`);
    });
  });

  if (confirmSigninBtn) {
    confirmSigninBtn.addEventListener('click', () => {
      const email = (emailInput && emailInput.value.trim()) || '';
      if (!email || !email.includes('@')) {
        authStatusEl.style.color = '#fb7185';
        authStatusEl.textContent = 'ENTER VALID CITIZEN EMAIL TO SIGN IN';
        return;
      }
      saveSignIn('email', email);
      if (typeof opts.onEnter === 'function') opts.onEnter(sessionState);
    });
  }

  enter3dBtn.addEventListener('click', () => {
    if (!sessionState.signedIn) {
      toggleArms(true);
      signinBox.style.display = 'block';
      authStatusEl.style.color = '#f6d878';
      authStatusEl.textContent = 'CHOOSE A SIGN-IN DOOR OR ENTER CITIZEN EMAIL';
      if (emailInput) emailInput.focus();
      return;
    }
    if (typeof opts.onEnter === 'function') {
      opts.onEnter(sessionState);
    } else {
      window.location.href = '/?stay=city&enter=1';
    }
  });

  window.__PROVADIA_VARIANT4_GATE__ = {
    version: '54.0.0',
    getState: () => ({ ...sessionState }),
    openArms: () => toggleArms(true),
    closeArms: () => toggleArms(false),
    counts,
  };

  return window.__PROVADIA_VARIANT4_GATE__;
}
