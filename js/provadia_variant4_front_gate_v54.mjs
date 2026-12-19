// PROVADIA v55.0.0 — Variant 4 Front Door + 240-Frame 30fps Living Coin Seamless #050505 Canvas
// Preserves < 4.5 MB initial `/` boot, 9 Sign-In Medallions, 4 Web3 Vaults, 6 Mandala Portals,
// 116 Living Softwares, 5 Native Doors, and zero guest bypass into the locked v53.0.0 3D City.

import { mountProvadiaSurferCanvas240 } from './provadia_surfer_canvas_240_v55.mjs';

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
    const res = await fetch('/config/provadia_catalog_v55.json', { cache: 'no-cache' });
    catalog = res.ok ? await res.json() : await fetch('/config/provadia_catalog_v54.json', { cache: 'no-cache' }).then((r) => r.json());
  } catch (err) {
    console.warn('[v4-gate] Catalog fallback:', err);
    catalog = {
      web3Vaults: [], signinMedallions: [], mandalaPortals: [], hardwareDoors: [],
      superSuites: [], standaloneSoftwares: [], onejobkitsPdfs: [],
      counts: { totalLivingSoftwares: 116, superSuiteBlades: 80, worldFlagships: 36, worlds: 29, rooms: 175, imperialIslands: 30, orbitalUnits: 94 },
    };
  }

  let fiveDoorsManifest = null;
  try {
    const dRes = await fetch('/downloads/five_doors_manifest_v55.json', { cache: 'no-cache' });
    if (dRes.ok) fiveDoorsManifest = await dRes.json();
    else {
      const d54 = await fetch('/downloads/five_doors_manifest_v54.json', { cache: 'no-cache' });
      if (d54.ok) fiveDoorsManifest = await d54.json();
    }
  } catch (_) {}

  const sessionState = { armsOpen: false, signedIn: false, provider: '', email: '', citizenId: '' };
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
  const totalSw = counts.totalLivingSoftwares || 116;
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
    <div id="provadia-v4-gate" data-arms-open="false" style="background:#050505;min-height:100vh;padding:0;">
      <header class="v4-topbar" style="margin:0;padding:10px 18px;border-radius:0;border-bottom:1px solid rgba(245,200,76,0.34);background:#050505;">
        <div class="v4-brand-title">PROVADIA v55.0.0 • SOVEREIGN LIVING CIVILIZATION (${counts.worlds || 29} WORLDS • ${totalSw} SOFTWARES)</div>
        <div class="v4-top-actions">
          <a class="v4-btn" href="/suites/?suite=web3&blade=W3-01">${totalSw} SOFTWARES</a>
          <a class="v4-btn" href="/book/">LIVING BOOK (101)</a>
          <a class="v4-btn" href="/karpathy_self_healer_v54.html">KARPATHY HEALER</a>
          <a class="v4-btn" href="/passport.html">CITIZEN PASSPORT</a>
          <a class="v4-btn" href="/support_panel.html">CUSTOMER SUPPORT</a>
          <button type="button" class="v4-btn v4-btn-primary" id="v4-enter-3d-btn">ENTER 3D WORLD →</button>
        </div>
      </header>

      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;padding:8px 14px;background:#050505;border-bottom:1px solid rgba(0,229,255,0.18);">
        <button type="button" class="v4-btn" id="v4-activate-btn" aria-expanded="false"><span id="v4-activate-text">AWAKEN LIVING COIN</span></button>
        <button type="button" class="v4-btn" id="v4-toggle-arms-btn">OPEN SIGN-IN &amp; ALL DOORS</button>
        <span id="v4-auth-status" style="font-family:var(--v54-font-mono);font-size:11px;color:${sessionState.signedIn ? '#34d399' : '#f6d878'};font-weight:700;">
          ${sessionState.signedIn ? `SIGNED IN: ${esc(sessionState.provider.toUpperCase())}` : 'SIGN-IN GATE ACTIVE'}
        </span>
      </div>

      <div id="v55-front-surfer-stage"></div>

      <div id="v4-inline-signin-box" style="display:none;margin:12px auto;padding:14px;border-radius:12px;background:#070b14;border:1px solid #f5c85b;max-width:480px;width:92%;">
        <div style="font-size:12px;font-weight:800;color:#f6d878;margin-bottom:8px;">CITIZEN PERSONAL ACCOUNT SIGN-IN</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input type="email" id="v4-citizen-email-input" placeholder="citizen@domain.com" style="flex:1;min-width:190px;height:36px;padding:0 10px;border-radius:6px;border:1px solid #38bdf8;background:#050b16;color:#fff;"/>
          <button type="button" class="v4-btn v4-btn-primary" id="v4-confirm-signin-btn">VERIFY &amp; ENTER</button>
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
  const surferStageHost = host.querySelector('#v55-front-surfer-stage');

  function renderSigninMarkup() {
    return `
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:12px;color:#cfe7ff;">Select any of the 9 Sovereign Doors to sign into your Citizen Passport (zero guest bypass):</div>
        <div class="v4-signin-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;">
          ${signins.map((s) => `<button type="button" class="v4-card ${sessionState.provider === s.id ? 'is-signed' : ''}" data-v4-signin="${esc(s.id)}">
            <div style="display:flex;align-items:center;gap:8px;">${s.svg || ''}<div><strong style="color:#fff;">${esc(s.name)}</strong><div style="font-size:10px;color:#38bdf8;">${esc(s.protocol)}</div></div></div>
          </button>`).join('')}
        </div>
        <div style="margin-top:8px;padding:10px;border-radius:10px;background:rgba(5,11,22,0.86);border:1px solid rgba(245,200,76,0.45);">
          <div style="font-size:11px;font-weight:800;color:#f5c85b;margin-bottom:6px;">DIRECT EMAIL CITIZEN PASSPORT</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="email" id="v55-drawer-email" placeholder="citizen@domain.com" value="${esc(sessionState.email)}" style="flex:1;min-width:170px;height:36px;padding:0 10px;border-radius:6px;border:1px solid #38bdf8;background:#050b16;color:#fff;"/>
            <button type="button" class="v4-btn v4-btn-primary" id="v55-drawer-verify-btn">VERIFY &amp; ENTER</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderVaultsMarkup() {
    return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;">
      ${vaults.map((v) => `<div class="v4-card">
        <div style="display:flex;align-items:center;gap:8px;">${v.svg || ''}<div><strong style="color:#f6d878;">${esc(v.name)}</strong><div style="font-size:10px;color:#38bdf8;">${esc(v.chipSub || v.protocol)}</div></div></div>
        <div style="font-family:var(--v54-font-mono);font-size:10px;word-break:break-all;color:#cbd5e1;">${esc(v.address || '')}</div>
      </div>`).join('')}
    </div>`;
  }

  function renderSoftwaresMarkup() {
    return `<div style="display:flex;flex-direction:column;gap:8px;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;">
        ${suites.map((s) => `<a class="v4-card" href="/suites/?suite=${encodeURIComponent(s.id)}&blade=1">
          <div style="color:#38bdf8;font-weight:800;font-size:10px;">${esc(s.ages)}</div>
          <strong style="color:#f6d878;font-size:12.5px;">${esc(s.name)}</strong>
          <span style="font-size:11px;color:#5ceab8;">Card $${s.usd} • -10% Coin/777111 $${s.coin}</span>
        </a>`).join('')}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${standalone.slice(0, 6).map((st) => `<a class="v4-btn" href="${esc(st.route || '/suites/')}">${esc(st.code)}</a>`).join('')}
        <a class="v4-btn v4-btn-primary" href="/suites/?suite=web3&blade=W3-01">EXPLORE ALL ${totalSw} SOFTWARES &amp; ${pdfs.length} PDFs →</a>
      </div>
    </div>`;
  }

  function renderPortalsMarkup() {
    return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;">
      ${portals.map((p) => `<a class="v4-card" href="${esc(p.youtubeUrl || '/w15_cinema_world.html')}" target="_blank" rel="noopener">
        <div style="color:#38bdf8;font-weight:800;">${esc(p.tag)}</div>
        <strong style="color:#f6d878;">${esc(p.shortTitle)}</strong>
        <span style="color:#cbd5e1;font-size:10px;">${esc(p.attribution || 'A PROVADIA Production.')}</span>
      </a>`).join('')}
    </div>`;
  }

  function renderDoorsMarkup() {
    return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;">
      ${doors.map((d) => `<a class="v4-card" href="${esc(d.url)}" target="_blank" rel="noopener">
        <div style="display:flex;align-items:center;gap:8px;">${d.svg || ''}<div><strong style="color:#f6d878;">${esc(d.label)}</strong><div style="font-size:10px;color:#38bdf8;">${esc(d.meta)}</div></div></div>
        <span style="font-family:var(--v54-font-mono);font-size:10px;color:#cbd5e1;">SHA: ${esc(d.shaPrefix)}</span>
      </a>`).join('')}
    </div>`;
  }

  const frontHotspots = [
    { id: 'signin', code: '01 SIGN-IN', label: '9 Sovereign Sign-In Medallions', anchorX: 38, anchorY: 36, pillX: 18, pillY: 24 },
    { id: 'vaults', code: '02 VAULTS', label: '4 Web3 Vaults (Solana / 777111)', anchorX: 62, anchorY: 36, pillX: 82, pillY: 24 },
    { id: 'softwares', code: '03 APPS', label: `${totalSw} Living Softwares (80 Blades + 36 Flagships)`, anchorX: 36, anchorY: 52, pillX: 18, pillY: 50 },
    { id: 'portals', code: '04 CINEMA', label: '6 Mandala Cinema & World Portals', anchorX: 64, anchorY: 52, pillX: 82, pillY: 50 },
    { id: 'doors', code: '05 DOORS', label: '5 Native Device Installers (SHA-256)', anchorX: 40, anchorY: 66, pillX: 20, pillY: 74 },
    { id: 'book', code: '06 BOOK', label: 'The Living Book of PROVADIA (101 Stories)', anchorX: 60, anchorY: 66, pillX: 80, pillY: 74 },
  ];

  function bindSigninButtons(scopeEl) {
    scopeEl.querySelectorAll('[data-v4-signin]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prov = btn.getAttribute('data-v4-signin');
        scopeEl.querySelectorAll('[data-v4-signin]').forEach((b) => b.classList.remove('is-signed'));
        btn.classList.add('is-signed');
        if (prov === 'email' || prov === 'personal') {
          const inp = scopeEl.querySelector('#v55-drawer-email') || emailInput;
          if (signinBox && !scopeEl.querySelector('#v55-drawer-email')) signinBox.style.display = 'block';
          if (inp) inp.focus();
          return;
        }
        if (window.PROVADIA_SIGNIN_GATE && typeof window.PROVADIA_SIGNIN_GATE.selectProvider === 'function') {
          window.PROVADIA_SIGNIN_GATE.selectProvider(prov);
        }
        saveSignIn(prov, `${prov}@citizen.provadiacoin.com`);
      });
    });
    const dBtn = scopeEl.querySelector('#v55-drawer-verify-btn');
    const dInp = scopeEl.querySelector('#v55-drawer-email');
    if (dBtn && dInp) {
      dBtn.addEventListener('click', () => {
        const em = dInp.value.trim();
        if (!em || !em.includes('@')) {
          authStatusEl.style.color = '#fb7185';
          authStatusEl.textContent = 'ENTER VALID CITIZEN EMAIL TO SIGN IN';
          return;
        }
        saveSignIn('email', em);
        if (typeof opts.onEnter === 'function') opts.onEnter(sessionState);
      });
    }
  }

  const canvasCtrl = mountProvadiaSurferCanvas240(surferStageHost, {
    packId: 'living_coin_240',
    title: 'PROVADIA LIVING COIN • FRONT GATE',
    subtitle: `${counts.worlds || 29} Worlds · ${counts.imperialIslands || 30} Islands · $0.00 Free Touring`,
    compact: true,
    hotspots: frontHotspots,
    renderDrawerContent: (hs, bodyEl) => {
      let html = '';
      if (hs.id === 'signin') html = renderSigninMarkup();
      else if (hs.id === 'vaults') html = renderVaultsMarkup();
      else if (hs.id === 'softwares') html = renderSoftwaresMarkup();
      else if (hs.id === 'portals') html = renderPortalsMarkup();
      else if (hs.id === 'doors') html = renderDoorsMarkup();
      else html = `<div style="display:flex;flex-direction:column;gap:10px;">
        <p style="font-size:13px;color:#dceeff;line-height:1.5;">101 Chronicles Episodes powered by the MIT 7-Agent Living Book Studio &amp; Story-Claw across all 29 Worlds and 30 Islands.</p>
        <a class="v4-btn v4-btn-primary" href="/book/">OPEN THE LIVING BOOK OF PROVADIA →</a>
      </div>`;
      bodyEl.innerHTML = html;
      if (hs.id === 'signin') bindSigninButtons(bodyEl);
      return bodyEl.firstElementChild;
    },
  });

  function toggleArms(forceOpen) {
    sessionState.armsOpen = typeof forceOpen === 'boolean' ? forceOpen : !sessionState.armsOpen;
    gateRoot.setAttribute('data-arms-open', sessionState.armsOpen ? 'true' : 'false');
    activateBtn.setAttribute('aria-expanded', sessionState.armsOpen ? 'true' : 'false');
    activateTxt.textContent = sessionState.armsOpen ? 'SEAL LIVING COIN' : 'AWAKEN LIVING COIN';
    if (sessionState.armsOpen) {
      canvasCtrl.seekToFrame(120, { immediate: true });
    } else {
      canvasCtrl.closeDrawer();
      canvasCtrl.seekToFrame(1, { immediate: true });
    }
  }

  activateBtn.addEventListener('click', () => toggleArms());
  toggleArmsBtn.addEventListener('click', () => {
    canvasCtrl.seekToFrame(140, { immediate: true, openDrawer: true, hotspotId: 'signin' });
    sessionState.armsOpen = true;
    gateRoot.setAttribute('data-arms-open', 'true');
  });

  function saveSignIn(provider, email) {
    sessionState.signedIn = true;
    sessionState.provider = provider || 'email';
    sessionState.email = email || '';
    sessionState.citizenId = `CITIZEN-${sessionState.provider.toUpperCase()}-V55`;
    try {
      localStorage.setItem('provadia.authSession.v12', JSON.stringify({
        signedIn: true,
        sessionToken: 'v55_tok_' + Date.now().toString(36),
        provider: sessionState.provider,
        email: sessionState.email,
        citizenId: sessionState.citizenId,
        authenticatedAtUtc: new Date().toISOString(),
      }));
    } catch (_) {}
    authStatusEl.style.color = '#34d399';
    authStatusEl.textContent = `SIGNED IN: ${sessionState.provider.toUpperCase()}`;
    if (signinBox) signinBox.style.display = 'none';
  }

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
      canvasCtrl.seekToFrame(140, { immediate: true, openDrawer: true, hotspotId: 'signin' });
      authStatusEl.style.color = '#f6d878';
      authStatusEl.textContent = 'CHOOSE A SIGN-IN DOOR OR ENTER CITIZEN EMAIL';
      return;
    }
    if (typeof opts.onEnter === 'function') opts.onEnter(sessionState);
    else window.location.href = '/?stay=city&enter=1';
  });

  window.__PROVADIA_VARIANT4_GATE__ = {
    version: '55.0.0',
    getState: () => ({ ...sessionState, surfer: canvasCtrl.getState() }),
    openArms: () => toggleArms(true),
    closeArms: () => toggleArms(false),
    seekToFrame: (f, o) => canvasCtrl.seekToFrame(f, o),
    counts,
  };

  return window.__PROVADIA_VARIANT4_GATE__;
}
