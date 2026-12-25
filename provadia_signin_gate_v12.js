/* ============================================================================
 * PROVADIA v48.0.0-LIVE — MANDATORY 9-DOOR SIGN-IN GATE (ZERO GUEST BYPASS)
 * ----------------------------------------------------------------------------
 * Standing Law:
 *  - No guest entry, no skip, no entering first and signing in later.
 *  - All 9 Mandatory Doors stand at the XENOPHANTOM Front Gate & Lock Shield:
 *      1. Personal Account (Email + Password OR 6-digit Email Verification Code)
 *      2. Phone SMS / Text Code
 *      3. Google
 *      4. Apple
 *      5. Microsoft
 *      6. TikTok
 *      7. Instagram
 *      8. YouTube
 *      9. X
 *  - Enforces URL lock across every protected world, island, /my_home.html,
 *    /the_arch/, /archipelago/, /mint/, /computer/, /ha_e01/, and /apps/.
 * ============================================================================ */
(function provadiaSignInGateInit() {
  'use strict';

  var LS_SESSION = 'provadia.authSession.v12';
  var DOORS = [
    { id: 'email', label: 'Email (Password / Code)', kind: 'email' },
    { id: 'phone_sms', label: 'Phone SMS Code', kind: 'phone_sms' },
    { id: 'google', label: 'Google', kind: 'oauth' },
    { id: 'apple', label: 'Apple', kind: 'oauth' },
    { id: 'microsoft', label: 'Microsoft', kind: 'oauth' },
    { id: 'tiktok', label: 'TikTok', kind: 'oauth' },
    { id: 'instagram', label: 'Instagram', kind: 'oauth' },
    { id: 'youtube', label: 'YouTube', kind: 'oauth' },
    { id: 'x', label: 'X', kind: 'oauth' },
  ];

  var PUBLIC_UNPROTECTED_PATHS = [
    '/',
    '/index.html',
    '/suites',
    '/suites/',
    '/suites/index.html',
    '/coin.html',
    '/wallet.html',
    '/support_panel.html',
    '/privacy.html',
    '/terms.html',
  ];

  var session = null;
  var pendingAfterSignIn = null;
  var listeners = [];

  function loadStoredSession() {
    try {
      var raw = window.localStorage.getItem(LS_SESSION);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.sessionToken && (parsed.email || parsed.phoneMasked || parsed.citizenId || parsed.playerId)) {
        return parsed;
      }
    } catch (e) { /* ignore */ }
    return null;
  }

  function saveSession(s) {
    session = s;
    try {
      if (s) window.localStorage.setItem(LS_SESSION, JSON.stringify(s));
      else {
        window.localStorage.removeItem(LS_SESSION);
        try {
          var toDel = [];
          for (var i = 0; i < window.localStorage.length; i += 1) {
            var k = window.localStorage.key(i);
            if (k && /^(provadia\.(citizenId|passport|atlantisReturnView|arrangement|infinity)|provadia_w13_hologram)/i.test(k)) toDel.push(k);
          }
          for (var j = 0; j < toDel.length; j += 1) window.localStorage.removeItem(toDel[j]);
          window.dispatchEvent(new CustomEvent('provadia:signout'));
        } catch (e2) { /* ignore */ }
      }
    } catch (e) { /* ignore */ }
    notifyListeners();
    syncGateUi();
    enforceProtectedWorldGate();
  }

  function notifyListeners() {
    for (var i = 0; i < listeners.length; i += 1) {
      try { listeners[i](session); } catch (e) { /* ignore */ }
    }
  }

  // v80: the anonymous GATE-00 Citizen Passport (sessionStorage 'provadia_citizen_passport') is the single identity;
  // a passport holder is never asked for email/phone again on legacy world pages.
  // v81.5.0: a passport counts only together with the server-issued Shield session minted after real
  // OIDC/passkey verification (the city re-validates it server-side on entry).
  function hasCitizenPassport() {
    try { return Boolean(window.sessionStorage.getItem('provadia_citizen_passport') && window.sessionStorage.getItem('provadia_shield_session')); } catch (e) { return false; }
  }

  function isSignedIn() {
    return hasCitizenPassport() || Boolean(session && session.sessionToken && (session.email || session.phoneMasked || session.citizenId || session.playerId));
  }

  function setStatus(msg, isOk, isErr) {
    var el = document.getElementById('door-signin-status');
    if (!el) return;
    el.style.color = isErr ? '#ff8b96' : (isOk ? '#5ceab8' : '#ffd27e');
    el.textContent = msg;
  }

  function stripOAuthQueryParams() {
    try {
      var u = new URL(window.location.href);
      var changed = false;
      ['oauth_session', 'oauth_provider', 'oauth_error'].forEach(function (k) {
        if (u.searchParams.has(k)) {
          u.searchParams.delete(k);
          changed = true;
        }
      });
      if (changed && window.history && typeof window.history.replaceState === 'function') {
        var nextUrl = u.pathname + (u.search ? u.search : '') + (u.hash || '');
        window.history.replaceState(null, '', nextUrl);
      }
    } catch (e) { /* ignore */ }
  }

  function findDoorLabel(providerId) {
    var pid = String(providerId || '').toLowerCase();
    for (var i = 0; i < DOORS.length; i += 1) {
      if (DOORS[i].id === pid) return DOORS[i].label;
    }
    return pid ? pid.toUpperCase() : 'OAuth';
  }

  function unlockCityThroughCoinEntrance() {
    var lockEl = document.getElementById('provadia-world-gate-lock');
    if (lockEl) lockEl.remove();

    if (window.__PROVADIA_V8_1__ && window.__PROVADIA_V8_1__.enterProvadiaFromLanding) {
      window.__PROVADIA_V8_1__.enterProvadiaFromLanding(false);
    } else {
      window.__PROVADIA_PENDING_UNLOCK__ = true;
      var retries = 0;
      var retryTimer = setInterval(function () {
        retries += 1;
        if (window.__PROVADIA_V8_1__ && window.__PROVADIA_V8_1__.enterProvadiaFromLanding) {
          clearInterval(retryTimer);
          window.__PROVADIA_PENDING_UNLOCK__ = false;
          window.__PROVADIA_V8_1__.enterProvadiaFromLanding(false);
        } else if (retries >= 60) {
          clearInterval(retryTimer);
        }
      }, 150);
    }
    if (pendingAfterSignIn) {
      var fn = pendingAfterSignIn;
      pendingAfterSignIn = null;
      setTimeout(fn, 1400);
    }
  }

  async function handleOAuthCallbackOnLoad() {
    var qs;
    try { qs = new URLSearchParams(window.location.search); } catch (e) { return { handled: false }; }
    var oauthErr = qs.get('oauth_error');
    var oauthTok = qs.get('oauth_session');
    var oauthProv = qs.get('oauth_provider') || '';

    if (oauthErr) {
      stripOAuthQueryParams();
      setStatus(
        'OAuth sign-in error (' + (oauthProv ? findDoorLabel(oauthProv) + ': ' : '') + oauthErr + ') — Door remains locked. Zero guest bypass.',
        false,
        true
      );
      return { handled: true, ok: false, error: oauthErr };
    }

    if (!oauthTok) return { handled: false };

    setStatus('Verifying ' + findDoorLabel(oauthProv) + ' OAuth session with PROVADIA back-server…', false, false);
    try {
      var res = await fetch('/api/auth/session?token=' + encodeURIComponent(oauthTok), {
        method: 'GET',
        headers: { Authorization: 'Bearer ' + oauthTok },
        cache: 'no-cache',
      });
      var data = await res.json();
      var sess = (data && data.session) || null;
      if (!data || !data.ok || !sess || !sess.sessionToken) {
        stripOAuthQueryParams();
        setStatus(
          (data && (data.error || data.message)) || 'OAuth session token could not be verified — Door remains locked.',
          false,
          true
        );
        return { handled: true, ok: false, error: 'SESSION_VERIFY_FAILED' };
      }
      if (!sess.provider && oauthProv) sess.provider = oauthProv;
      if (!sess.email && !sess.phoneMasked) sess.email = (sess.displayName || oauthProv || 'resident') + '@oauth.provadia';
      if (!sess.displayName) sess.displayName = sess.email || 'Citizen';
      saveSession(sess);
      stripOAuthQueryParams();
      setStatus('Verified ' + findDoorLabel(sess.provider) + ' OAuth session — unlocking PROVADIA!', true, false);
      unlockCityThroughCoinEntrance();
      return { handled: true, ok: true, session: sess };
    } catch (e) {
      stripOAuthQueryParams();
      setStatus('Could not verify OAuth session (' + (e.message || e) + ') — Door remains locked.', false, true);
      return { handled: true, ok: false, error: e.message || String(e) };
    }
  }

  function ensureDoorsContainerInSheet() {
    var sheet = document.getElementById('coin-door-auth-sheet');
    if (!sheet) return;
    if (!document.getElementById('door-signin-doors')) {
      var doorsWrap = document.createElement('div');
      doorsWrap.id = 'door-signin-doors';
      doorsWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:4px 0;';
      var statusEl = document.getElementById('door-signin-status');
      if (statusEl && statusEl.parentNode === sheet) {
        sheet.insertBefore(doorsWrap, statusEl.nextSibling);
      } else {
        sheet.appendChild(doorsWrap);
      }
    }
    if (!document.getElementById('door-phone-form')) {
      var phoneForm = document.createElement('form');
      phoneForm.id = 'door-phone-form';
      phoneForm.style.cssText = 'display:none;flex-direction:column;gap:7px;width:100%;';
      phoneForm.innerHTML = [
        '<input id="signin-phone-input" type="tel" required placeholder="Phone (+15551234567)" style="width:100%;background:#040c16;color:#fff;border:1px solid rgba(84,236,255,0.45);padding:8px 10px;border-radius:6px;font-size:12px;" />',
        '<div style="display:flex;gap:6px;">',
        '  <button id="btn-phone-send-code" type="button" class="btn" style="flex:1;min-height:40px;padding:7px 10px;font-size:11px;border-color:#54ecff;color:#aef6ff;">Send SMS Code</button>',
        '</div>',
        '<input id="signin-phone-code-input" type="text" inputmode="numeric" maxlength="6" placeholder="Enter 6-digit SMS code" style="width:100%;background:#040c16;color:#fff;border:1px solid rgba(84,236,255,0.45);padding:8px 10px;border-radius:6px;font-size:12px;" />',
        '<button id="btn-phone-verify-code" type="submit" class="btn gold" style="min-height:42px;padding:8px 14px;font-size:11px;border-color:#5ceab8;color:#5ceab8;font-weight:700;">Verify SMS Code &amp; Enter</button>',
      ].join('');
      sheet.appendChild(phoneForm);
    }
    var emailForm = document.getElementById('door-email-form');
    if (emailForm && !document.getElementById('btn-email-send-code')) {
      var codeRow = document.createElement('div');
      codeRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
      codeRow.innerHTML = [
        '<button id="btn-email-send-code" type="button" class="btn" style="flex:1;min-height:38px;padding:6px 9px;font-size:10px;border-color:#54ecff;color:#aef6ff;">Send Email 6-Digit Code Instead</button>',
        '<input id="signin-email-code-input" type="text" inputmode="numeric" maxlength="6" placeholder="6-digit Email Code" style="display:none;flex:1;min-width:120px;background:#040c16;color:#fff;border:1px solid #5ceab8;padding:6px 9px;border-radius:6px;font-size:11px;" />',
        '<button id="btn-email-verify-code" type="button" class="btn gold" style="display:none;min-height:38px;padding:6px 10px;font-size:10px;border-color:#5ceab8;color:#5ceab8;">Verify Code</button>',
      ].join('');
      emailForm.appendChild(codeRow);
    }
  }

  function syncGateUi() {
    var signed = isSignedIn();
    var enterBtn = document.getElementById('btn-enter-provadia');
    var xenoEnterBtn = document.getElementById('xeno-btn-enter-city');
    var doorsWrap = document.getElementById('door-signin-doors');
    var emailBox = document.getElementById('door-email-form');
    var phoneBox = document.getElementById('door-phone-form');
    var signedBar = document.getElementById('door-signed-bar');
    var topSignOut = document.getElementById('btn-topbar-signout');
    var topUser = document.getElementById('topbar-resident-badge');

    if (enterBtn) {
      enterBtn.disabled = !signed;
      enterBtn.style.opacity = signed ? '1' : '0.45';
      enterBtn.style.cursor = signed ? 'pointer' : 'not-allowed';
      enterBtn.textContent = signed
        ? ('ENTER THROUGH XENOPHANTOM (' + (session ? session.displayName : 'Citizen Passport') + ')')
        : 'LOCKED — SIGN IN (9 DOORS) TO ENTER';
    }
    if (xenoEnterBtn) {
      xenoEnterBtn.disabled = false;
      xenoEnterBtn.textContent = signed ? 'ENTER ATLANTIS' : 'LOCKED · SIGN IN FIRST';
    }
    if (doorsWrap) doorsWrap.style.display = signed ? 'none' : 'flex';
    if (signed) {
      if (emailBox) emailBox.style.display = 'none';
      if (phoneBox) phoneBox.style.display = 'none';
      if (signedBar) {
        signedBar.style.display = 'flex';
        var lbl = document.getElementById('door-signed-label');
        if (lbl) lbl.textContent = session ? ('Signed in via ' + findDoorLabel(session.provider) + ': ' + session.displayName + ' (' + (session.email || session.phoneMasked || session.citizenId || session.playerId) + ')') : 'Signed in with your Citizen Passport';
      }
      setStatus('9-DOOR GATE UNLOCKED — Entering PROVADIA Civilization.', true);
    } else if (signedBar) {
      signedBar.style.display = 'none';
    }
    if (topUser) {
      topUser.style.display = signed ? 'inline-flex' : 'none';
      topUser.textContent = signed ? ('Resident: ' + (session ? session.displayName : 'Citizen Passport')) : '';
    }
    if (topSignOut) {
      topSignOut.style.display = signed ? 'inline-block' : 'none';
    }
  }

  async function handleProviderClick(providerId) {
    ensureDoorsContainerInSheet();
    wireDom();
    var emailBox = document.getElementById('door-email-form');
    var phoneBox = document.getElementById('door-phone-form');
    if (providerId === 'email') {
      if (phoneBox) phoneBox.style.display = 'none';
      if (emailBox) {
        emailBox.style.display = 'flex';
        var inp = document.getElementById('signin-email-input');
        if (inp) inp.focus();
      }
      setStatus('Personal Account (Email): Sign in with Email + Password (8+ chars) or request a 6-digit Email Verification Code.', false);
      return;
    }
    if (providerId === 'phone_sms') {
      if (emailBox) emailBox.style.display = 'none';
      if (phoneBox) {
        phoneBox.style.display = 'flex';
        var pinp = document.getElementById('signin-phone-input');
        if (pinp) pinp.focus();
      }
      setStatus('Phone SMS Door: Enter your mobile number (+country code) and tap Send SMS Code.', false);
      return;
    }
    if (emailBox) emailBox.style.display = 'none';
    if (phoneBox) phoneBox.style.display = 'none';
    var doorLabel = findDoorLabel(providerId);
    setStatus('Checking ' + doorLabel + ' OAuth door on PROVADIA back-server…', false, false);
    try {
      var res = await fetch('/api/auth/oauth/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: providerId, returnOrigin: window.location.origin }),
      });
      var data = await res.json();
      if (data && data.ok && data.configured && data.authorizeUrl) {
        setStatus('Redirecting to official ' + (data.label || doorLabel) + ' OAuth sign-in…', true, false);
        window.location.href = data.authorizeUrl;
        return;
      }
      var missing = (data && Array.isArray(data.missingEnvVars) && data.missingEnvVars.length)
        ? (' Missing credstore registration: ' + data.missingEnvVars.join(', ') + '.')
        : '';
      var honestMsg = (data && (data.message || data.error))
        ? ((data.message || data.error) + (missing && String(data.message || data.error).indexOf(data.missingEnvVars[0]) === -1 ? missing : ''))
        : (doorLabel + ' OAuth door is awaiting Founder credstore registration.' + missing + ' Use Email or Phone SMS right beside it to sign in immediately.');
      setStatus(honestMsg, false, false);
      if (emailBox) emailBox.style.display = 'flex';
    } catch (e) {
      setStatus('Could not reach ' + doorLabel + ' OAuth door (' + (e.message || e) + '). Use Personal Account (Email) below to sign in.', false, true);
      if (emailBox) emailBox.style.display = 'flex';
    }
  }

  async function submitEmailSignIn(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var email = (document.getElementById('signin-email-input')?.value || '').trim();
    var displayName = (document.getElementById('signin-name-input')?.value || '').trim();
    var password = document.getElementById('signin-password-input')?.value || '';
    if (!email || !password) {
      setStatus('Enter both your email address and password (8+ characters).', false);
      return false;
    }
    setStatus('Verifying credentials through the PROVADIA 9-Door Gate…', false);
    try {
      var res = await fetch('/api/auth/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, displayName: displayName, password: password }),
      });
      var data = await res.json();
      if (!data || !data.ok || !data.session) {
        setStatus((data && data.error) || 'Sign-in rejected. Check your email and password.', false, true);
        return false;
      }
      saveSession(data.session);
      unlockCityThroughCoinEntrance();
      return true;
    } catch (e) {
      setStatus('Sign-in error: ' + (e.message || e), false, true);
      return false;
    }
  }

  async function sendEmailCode() {
    var email = (document.getElementById('signin-email-input')?.value || '').trim();
    var displayName = (document.getElementById('signin-name-input')?.value || '').trim();
    if (!email) {
      setStatus('Enter your email address first to receive a 6-digit verification code.', false, true);
      return false;
    }
    setStatus('Requesting 6-digit Email Verification Code…', false);
    try {
      var res = await fetch('/api/auth/email/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, displayName: displayName }),
      });
      var data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus((data && (data.message || data.error)) || 'Email code relay unavailable; enter your Password (8+ chars) above.', false, true);
        return false;
      }
      var codeInp = document.getElementById('signin-email-code-input');
      var codeBtn = document.getElementById('btn-email-verify-code');
      if (codeInp) codeInp.style.display = 'inline-block';
      if (codeBtn) codeBtn.style.display = 'inline-block';
      setStatus(data.rehearsalPreviewCode ? ('Loopback rehearsal code: ' + data.rehearsalPreviewCode) : '6-digit verification code sent to ' + email + '.', true);
      return data;
    } catch (e) {
      setStatus('Email code request error: ' + (e.message || e), false, true);
      return false;
    }
  }

  async function verifyEmailCode() {
    var email = (document.getElementById('signin-email-input')?.value || '').trim();
    var code = (document.getElementById('signin-email-code-input')?.value || '').trim();
    if (!email || !code) {
      setStatus('Enter both email and the 6-digit verification code.', false, true);
      return false;
    }
    try {
      var res = await fetch('/api/auth/email/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, code: code }),
      });
      var data = await res.json();
      if (!res.ok || !data.ok || !data.session) {
        setStatus((data && data.error) || 'Invalid verification code.', false, true);
        return false;
      }
      saveSession(data.session);
      unlockCityThroughCoinEntrance();
      return true;
    } catch (e) {
      setStatus('Code verify error: ' + (e.message || e), false, true);
      return false;
    }
  }

  async function sendPhoneSmsCode() {
    var phone = (document.getElementById('signin-phone-input')?.value || '').trim();
    if (!phone) {
      setStatus('Enter a valid phone number (+country code) first.', false, true);
      return false;
    }
    setStatus('Sending SMS verification code…', false);
    try {
      var res = await fetch('/api/auth/phone/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone }),
      });
      var data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus((data && (data.message || data.error)) || 'SMS gateway awaiting Twilio credentials in VPS credstore — use Email right beside it.', false, true);
        return false;
      }
      setStatus(data.rehearsalPreviewCode ? ('Loopback SMS code: ' + data.rehearsalPreviewCode) : ('SMS code dispatched to ' + data.maskedPhone + '.'), true);
      return data;
    } catch (e) {
      setStatus('SMS error: ' + (e.message || e), false, true);
      return false;
    }
  }

  async function verifyPhoneSmsCode(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var phone = (document.getElementById('signin-phone-input')?.value || '').trim();
    var code = (document.getElementById('signin-phone-code-input')?.value || '').trim();
    if (!phone || !code) {
      setStatus('Enter phone number and 6-digit SMS code.', false, true);
      return false;
    }
    try {
      var res = await fetch('/api/auth/phone/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phone, code: code }),
      });
      var data = await res.json();
      if (!res.ok || !data.ok || !data.session) {
        setStatus((data && data.error) || 'Incorrect SMS verification code.', false, true);
        return false;
      }
      saveSession(data.session);
      unlockCityThroughCoinEntrance();
      return true;
    } catch (e) {
      setStatus('SMS verify error: ' + (e.message || e), false, true);
      return false;
    }
  }

  async function signOut() {
    var tok = session ? session.sessionToken : null;
    try {
      await fetch('/api/auth/signout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionToken: tok }),
      });
    } catch (e) { /* ignore */ }
    saveSession(null);
    window.location.href = '/';
  }

  function isProtectedPath(pathname) {
    var p = String(pathname || '/').replace(/\/+$/, '') || '/';
    for (var i = 0; i < PUBLIC_UNPROTECTED_PATHS.length; i += 1) {
      if (p === PUBLIC_UNPROTECTED_PATHS[i]) return false;
    }
    return true;
  }

  function enforceProtectedWorldGate() {
    if (typeof document === 'undefined' || !document.body) return;
    if (!isProtectedPath(window.location.pathname)) return;
    var existingLock = document.getElementById('provadia-world-gate-lock');
    if (isSignedIn()) {
      if (existingLock) existingLock.remove();
      return;
    }
    if (existingLock) return;

    var lock = document.createElement('section');
    lock.id = 'provadia-world-gate-lock';
    lock.setAttribute('role', 'dialog');
    lock.setAttribute('aria-modal', 'true');
    lock.setAttribute('aria-label', 'PROVADIA v48.0.0 Mandatory 9-Door Sign-In Shield');
    lock.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:radial-gradient(circle at 50% 25%,rgba(14,116,144,0.22),#02060e 72%);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Segoe UI,system-ui,sans-serif;color:#f3f8ff;';
    lock.innerHTML = [
      '<div id="coin-door-auth-sheet" class="is-open" style="position:relative;left:auto;top:auto;transform:none;width:min(520px,96vw);background:rgba(5,11,22,0.96);border:1px solid rgba(84,236,255,0.55);border-radius:16px;padding:18px 20px;box-shadow:0 24px 72px rgba(0,0,0,0.9);display:flex;flex-direction:column;gap:10px;">',
      '  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">',
      '    <div style="font-size:12px;font-weight:800;letter-spacing:0.12em;color:#f0c975;">PROVADIA v48.0.0 // 9-DOOR MANDATORY SIGN-IN</div>',
      '    <a href="/" class="btn" style="padding:5px 10px;font-size:10px;border-color:#54ecff;color:#aef6ff;text-decoration:none;">Back to Coin Door</a>',
      '  </div>',
      '  <div id="door-signin-status" style="font-size:11px;line-height:1.45;color:#ffd27e;">Zero guest entry allowed past the front gate. Sign in through any of the 9 PROVADIA Doors to unlock this world.</div>',
      '  <div id="door-signin-doors" style="display:flex;flex-wrap:wrap;gap:6px;"></div>',
      '  <form id="door-email-form" style="display:flex;flex-direction:column;gap:7px;width:100%;">',
      '    <input id="signin-email-input" type="email" required placeholder="Email address" style="width:100%;background:#040c16;color:#fff;border:1px solid rgba(84,236,255,0.45);padding:8px 10px;border-radius:6px;font-size:12px;" />',
      '    <input id="signin-name-input" type="text" placeholder="Resident name (optional)" style="width:100%;background:#040c16;color:#fff;border:1px solid rgba(84,236,255,0.35);padding:8px 10px;border-radius:6px;font-size:12px;" />',
      '    <input id="signin-password-input" type="password" required minlength="8" placeholder="Password (8+ chars)" style="width:100%;background:#040c16;color:#fff;border:1px solid rgba(84,236,255,0.45);padding:8px 10px;border-radius:6px;font-size:12px;" />',
      '    <button id="btn-email-submit" type="submit" class="btn gold" style="min-height:42px;padding:9px 14px;font-size:11px;border-color:#5ceab8;color:#5ceab8;font-weight:700;">Sign In &amp; Unlock World</button>',
      '  </form>',
      '</div>',
    ].join('');
    document.body.appendChild(lock);
    wireDom();
  }

  function wireDom() {
    ensureDoorsContainerInSheet();
    var doorsWrap = document.getElementById('door-signin-doors');
    if (doorsWrap && !doorsWrap.dataset.wired) {
      doorsWrap.dataset.wired = '1';
      doorsWrap.innerHTML = DOORS.map(function (d) {
        var extra = (d.id === 'email' || d.id === 'phone_sms')
          ? 'border-color:#5ceab8;color:#5ceab8;font-weight:700;'
          : 'border-color:rgba(240,201,117,0.55);color:#f8dea0;';
        return '<button type="button" class="btn" data-signin-door="' + d.id + '" style="min-height:40px;padding:6px 10px;font-size:10px;' + extra + '">' + d.label + '</button>';
      }).join('');
      doorsWrap.querySelectorAll('[data-signin-door]').forEach(function (btn) {
        btn.onclick = function () { handleProviderClick(btn.getAttribute('data-signin-door')); };
      });
    }
    var form = document.getElementById('door-email-form');
    if (form && !form.dataset.wired) {
      form.dataset.wired = '1';
      form.onsubmit = submitEmailSignIn;
    }
    var phoneForm = document.getElementById('door-phone-form');
    if (phoneForm && !phoneForm.dataset.wired) {
      phoneForm.dataset.wired = '1';
      phoneForm.onsubmit = verifyPhoneSmsCode;
    }
    var btnPhoneSend = document.getElementById('btn-phone-send-code');
    if (btnPhoneSend && !btnPhoneSend.dataset.wired) {
      btnPhoneSend.dataset.wired = '1';
      btnPhoneSend.onclick = sendPhoneSmsCode;
    }
    var btnEmailCodeSend = document.getElementById('btn-email-send-code');
    if (btnEmailCodeSend && !btnEmailCodeSend.dataset.wired) {
      btnEmailCodeSend.dataset.wired = '1';
      btnEmailCodeSend.onclick = sendEmailCode;
    }
    var btnEmailCodeVerify = document.getElementById('btn-email-verify-code');
    if (btnEmailCodeVerify && !btnEmailCodeVerify.dataset.wired) {
      btnEmailCodeVerify.dataset.wired = '1';
      btnEmailCodeVerify.onclick = verifyEmailCode;
    }
    var btnOutDoor = document.getElementById('btn-door-signout');
    if (btnOutDoor) btnOutDoor.onclick = signOut;
    var btnOutTop = document.getElementById('btn-topbar-signout');
    if (btnOutTop) btnOutTop.onclick = signOut;
    syncGateUi();
  }

  session = loadStoredSession();
  window.addEventListener('storage', function (ev) {
    if (ev && ev.key === LS_SESSION) {
      session = loadStoredSession();
      notifyListeners();
      syncGateUi();
      enforceProtectedWorldGate();
    }
  });
  function bootGate() {
    enforceProtectedWorldGate();
    wireDom();
    handleOAuthCallbackOnLoad();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootGate);
  } else {
    bootGate();
  }

  window.PROVADIA_SIGNIN_GATE = {
    VERSION: '48.0.0',
    DOORS: DOORS,
    isSignedIn: isSignedIn,
    getSession: function () { return session; },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    queueAfterSignIn: function (fn) { pendingAfterSignIn = fn; },
    openDoor: handleProviderClick,
    submitEmailSignIn: submitEmailSignIn,
    sendEmailCode: sendEmailCode,
    verifyEmailCode: verifyEmailCode,
    sendPhoneSmsCode: sendPhoneSmsCode,
    verifyPhoneSmsCode: verifyPhoneSmsCode,
    handleOAuthCallbackOnLoad: handleOAuthCallbackOnLoad,
    enforceProtectedWorldGate: enforceProtectedWorldGate,
    signOut: signOut,
    syncGateUi: syncGateUi,
  };
})();
