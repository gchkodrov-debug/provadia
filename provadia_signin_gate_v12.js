/* ============================================================================
 * PROVADIA v4.4.1 — ACCESS LAW SECRET-PASSWORD GATE (ZERO STRANGER ENTRY)
 * ----------------------------------------------------------------------------
 * Access Law:
 *  - Nobody enters or signs in unless given the secret password / permission key.
 *  - Zero email sign-ups, zero SMS codes, zero guest/OAuth stranger accounts.
 *  - No visitor flips PAPER/LIVE or invests in any contract without permission.
 *  - The ONLY public transaction open to an unauthenticated visitor is buying
 *    Official PROVADIA Coin (9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump) directly.
 *  - A PROVADIA Production.
 * ============================================================================ */
(function provadiaAccessLawGateInit() {
  'use strict';

  var API_ORIGIN =
    window.location.hostname === 'provadiacoin.com' ||
    window.location.hostname === 'www.provadiacoin.com' ||
    window.location.hostname.endsWith('.github.io')
      ? 'https://api.provadiacoin.com'
      : '';

  var SS_TOKEN_KEY = 'prv_sovereign_session_tok';
  var PUBLIC_READ_AND_DIRECT_COIN_PATHS = [
    '/',
    '/index.html',
    '/terminal',
    '/terminal/index.html',
    '/coin.html',
    '/technology.html',
    '/innovation.html',
    '/performance.html',
    '/heritage.html',
    '/journal.html',
    '/privacy.html',
    '/terms.html',
  ];

  var session = null;
  var listeners = [];

  try {
    window.localStorage.removeItem('provadia.authSession.v12');
    if (window.sessionStorage.getItem('provadia_citizen_passport') === 'CITIZEN-PASSPORT-PUBLIC-V410') {
      window.sessionStorage.removeItem('provadia_citizen_passport');
    }
  } catch (_) {}

  function isPublicPath(pathname) {
    var p = String(pathname || '/').replace(/\/+$/, '') || '/';
    for (var i = 0; i < PUBLIC_READ_AND_DIRECT_COIN_PATHS.length; i += 1) {
      if (p === PUBLIC_READ_AND_DIRECT_COIN_PATHS[i]) return true;
    }
    return false;
  }

  function notifyListeners() {
    for (var i = 0; i < listeners.length; i += 1) {
      try { listeners[i](session); } catch (_) {}
    }
  }

  async function verifyVaultSessionWithServer() {
    try {
      var storedTok = '';
      try { storedTok = window.sessionStorage.getItem(SS_TOKEN_KEY) || ''; } catch (_) {}
      var headers = {};
      if (storedTok) headers['Authorization'] = 'Bearer ' + storedTok;
      var res = await fetch(API_ORIGIN + '/api/quant/v29/auth/session', {
        method: 'GET',
        credentials: 'include',
        headers: headers,
        cache: 'no-store',
      });
      if (!res.ok) return false;
      var doc = await res.json();
      if (doc && doc.authenticated && (doc.role === 'BOSS' || doc.role === 'FAMILY_MEMBER')) {
        session = {
          authenticated: true,
          role: doc.role,
          displayName: doc.label || (doc.role === 'BOSS' ? 'Boss' : 'Permitted Seat'),
          sessionToken: storedTok || 'COOKIE_ACTIVE',
        };
        notifyListeners();
        var lockEl = document.getElementById('provadia-world-gate-lock');
        if (lockEl) lockEl.remove();
        return true;
      }
    } catch (_) {}
    session = null;
    return false;
  }

  async function submitSecretPassword(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var aliasVal = (document.getElementById('prv-access-alias')?.value || '').trim();
    var secretVal = (document.getElementById('prv-access-secret')?.value || '').trim();
    var statusEl = document.getElementById('door-signin-status');
    if (secretVal.length < 6) {
      if (statusEl) {
        statusEl.style.color = '#ff8b96';
        statusEl.textContent = 'Access denied: Secret password is required.';
      }
      return false;
    }
    if (statusEl) {
      statusEl.style.color = '#ffd27e';
      statusEl.textContent = 'Verifying secret password against PBKDF2-210k server vault...';
    }
    try {
      var res = await fetch(API_ORIGIN + '/api/quant/v29/auth/unlock', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: secretVal, alias: aliasVal }),
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok || !data.ok) {
        if (statusEl) {
          statusEl.style.color = '#ff8b96';
          statusEl.textContent =
            res.status === 429
              ? 'Rate limited (5 failed attempts — 15 minute cooldown).'
              : 'Access denied (' + (data.code || 'HTTP ' + res.status) + '). Nobody enters without the secret password.';
        }
        return false;
      }
      try {
        if (data.token) window.sessionStorage.setItem(SS_TOKEN_KEY, data.token);
      } catch (_) {}
      session = {
        authenticated: true,
        role: data.role,
        displayName: data.alias || data.label || 'Authorized',
        sessionToken: data.token || 'COOKIE_ACTIVE',
      };
      notifyListeners();
      var lockEl = document.getElementById('provadia-world-gate-lock');
      if (lockEl) lockEl.remove();
      return true;
    } catch (e) {
      if (statusEl) {
        statusEl.style.color = '#ff8b96';
        statusEl.textContent = 'Vault verification unreachable — door remains locked.';
      }
      return false;
    }
  }

  async function signOut() {
    try {
      var storedTok = window.sessionStorage.getItem(SS_TOKEN_KEY) || '';
      window.sessionStorage.removeItem(SS_TOKEN_KEY);
      await fetch(API_ORIGIN + '/api/quant/v29/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: storedTok ? { Authorization: 'Bearer ' + storedTok } : {},
      });
    } catch (_) {}
    session = null;
    notifyListeners();
    window.location.href = '/';
  }

  function renderAccessLawCurtain() {
    if (typeof document === 'undefined' || !document.body) return;
    if (isPublicPath(window.location.pathname)) return;
    if (session && session.authenticated) return;
    if (document.getElementById('provadia-world-gate-lock')) return;

    var lock = document.createElement('section');
    lock.id = 'provadia-world-gate-lock';
    lock.setAttribute('role', 'dialog');
    lock.setAttribute('aria-modal', 'true');
    lock.setAttribute('aria-label', 'PROVADIA Access Law Secret-Password Gate');
    lock.style.cssText =
      'position:fixed;inset:0;z-index:2147483000;background:radial-gradient(circle at 50% 25%,rgba(212,175,55,0.14),#03050a 72%);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,Segoe UI,system-ui,sans-serif;color:#f5f2e9;';
    lock.innerHTML = [
      '<div id="coin-door-auth-sheet" style="width:min(520px,96vw);background:rgba(7,10,16,0.98);border:1.5px solid rgba(245,200,91,0.58);border-radius:16px;padding:22px 24px;box-shadow:0 28px 80px rgba(0,0,0,0.92);display:flex;flex-direction:column;gap:12px;">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">',
      '    <div style="font-size:11.5px;font-weight:800;letter-spacing:0.12em;color:#f5c85b;">PROVADIA // PRIVATE SECRET-PASSWORD ACCESS LAW</div>',
      '    <a href="/" style="padding:5px 10px;font-size:10.5px;border:1px solid rgba(245,200,91,0.45);border-radius:8px;color:#ffe7a0;text-decoration:none;font-weight:700;">Front Cover</a>',
      '  </div>',
      '  <div id="door-signin-status" style="font-size:12px;line-height:1.5;color:#d6deeb;">Nobody enters or signs in without the secret password. No public visitor can flip PAPER/LIVE or invest in any contract. The <strong>only</strong> public action open without a password is buying Official PROVADIA Coin directly on Solana Mainnet (<code>9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump</code>).</div>',
      '  <form id="prv-secret-password-form" style="display:flex;flex-direction:column;gap:8px;width:100%;">',
      '    <input id="prv-access-alias" type="text" autocomplete="off" placeholder="Operator Alias (optional for permitted key)" style="width:100%;background:#040811;color:#fff;border:1px solid rgba(245,200,91,0.38);padding:9px 11px;border-radius:8px;font-size:12.5px;" />',
      '    <input id="prv-access-secret" type="password" required minlength="6" placeholder="Enter Secret Password" style="width:100%;background:#040811;color:#fff;border:1px solid rgba(245,200,91,0.55);padding:9px 11px;border-radius:8px;font-size:12.5px;" />',
      '    <button type="submit" style="min-height:42px;padding:10px 14px;font-size:12px;border-radius:8px;border:1px solid #f5c85b;background:linear-gradient(135deg,#d4af37,#f5c85b);color:#050505;font-weight:800;cursor:pointer;">Verify Secret Password &amp; Enter</button>',
      '  </form>',
      '  <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:10px;display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">',
      '    <a href="/terminal/?tab=7" style="flex:1;text-align:center;padding:9px 12px;border-radius:8px;border:1px solid rgba(46,229,157,0.6);background:rgba(46,229,157,0.13);color:#2ee59d;text-decoration:none;font-size:11.5px;font-weight:800;">Buy Official PROVADIA Coin Directly &rarr;</a>',
      '    <a href="https://jup.ag/swap/SOL-9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump" target="_blank" rel="noopener" style="padding:9px 12px;border-radius:8px;border:1px solid rgba(84,236,255,0.45);color:#7dd3fc;text-decoration:none;font-size:11.5px;font-weight:700;">Jupiter Direct Swap &#8599;</a>',
      '  </div>',
      '  <div style="font-size:10.5px;color:#8fa3bf;text-align:center;">A PROVADIA Production.</div>',
      '</div>',
    ].join('');
    document.body.appendChild(lock);
    var form = document.getElementById('prv-secret-password-form');
    if (form) form.onsubmit = submitSecretPassword;
  }

  async function bootAccessGate() {
    if (isPublicPath(window.location.pathname)) return;
    renderAccessLawCurtain();
    await verifyVaultSessionWithServer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootAccessGate);
  } else {
    bootAccessGate();
  }

  window.PROVADIA_SIGNIN_GATE = {
    VERSION: '4.4.1-ACCESS-LAW',
    DOORS: [],
    isSignedIn: function () { return Boolean(session && session.authenticated); },
    getSession: function () { return session; },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    queueAfterSignIn: function () {},
    enforceProtectedWorldGate: renderAccessLawCurtain,
    signOut: signOut,
  };
})();
