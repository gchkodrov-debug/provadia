/* ============================================================================
 * PROVADIA — FILE 194: THE SIGN-IN GATE AT THE DOOR (NOBODY ENTERS WITHOUT SIGNING IN)
 * ----------------------------------------------------------------------------
 * Standing Law:
 *  - Placed strictly in front of the untouched 31-layer automatic 3D coin entrance.
 *  - No guest entry, no skip, no entering first and signing in later.
 *  - All 8 required doors stand right at the coin entrance:
 *      Google · Apple · Microsoft · X · YouTube · TikTok · Instagram · Personal Account (Email)
 *  - Personal Account (Email) authenticates live via salted PBKDF2-SHA256 (/api/auth/email).
 *  - The 7 OAuth provider doors call /api/auth/oauth/start: launching official OAuth when
 *    registered on api.provadiacoin.com, or honestly reporting pending Founder OAuth registration
 *    without ever faking an OAuth login or bypassing the gate.
 *  - Only after verified sign-in does the coin door unlock and open the city through the
 *    exact automatic 31-layer entrance already built.
 * ============================================================================ */
(function provadiaSignInGateInit() {
  'use strict';

  var LS_SESSION = 'provadia.authSession.v12';
  var DOORS = [
    { id: 'google', label: 'Google', kind: 'oauth' },
    { id: 'apple', label: 'Apple', kind: 'oauth' },
    { id: 'microsoft', label: 'Microsoft', kind: 'oauth' },
    { id: 'x', label: 'X', kind: 'oauth' },
    { id: 'youtube', label: 'YouTube', kind: 'oauth' },
    { id: 'tiktok', label: 'TikTok', kind: 'oauth' },
    { id: 'instagram', label: 'Instagram', kind: 'oauth' },
    { id: 'email', label: 'Personal Account (Email)', kind: 'email' },
  ];

  var session = null;
  var pendingAfterSignIn = null;
  var listeners = [];

  function loadStoredSession() {
    try {
      var raw = window.localStorage.getItem(LS_SESSION);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.sessionToken && parsed.email) return parsed;
    } catch (e) { /* ignore */ }
    return null;
  }

  function saveSession(s) {
    session = s;
    try {
      if (s) window.localStorage.setItem(LS_SESSION, JSON.stringify(s));
      else window.localStorage.removeItem(LS_SESSION);
    } catch (e) { /* ignore */ }
    notifyListeners();
    syncGateUi();
  }

  function notifyListeners() {
    for (var i = 0; i < listeners.length; i += 1) {
      try { listeners[i](session); } catch (e) { /* ignore */ }
    }
  }

  function isSignedIn() {
    return Boolean(session && session.sessionToken && session.email);
  }

  function setStatus(msg, isOk) {
    var el = document.getElementById('door-signin-status');
    if (!el) return;
    el.style.color = isOk ? '#5ceab8' : '#ffd27e';
    el.textContent = msg;
  }

  function syncGateUi() {
    var signed = isSignedIn();
    var enterBtn = document.getElementById('btn-enter-provadia');
    var doorsWrap = document.getElementById('door-signin-doors');
    var emailBox = document.getElementById('door-email-form');
    var signedBar = document.getElementById('door-signed-bar');
    var topSignOut = document.getElementById('btn-topbar-signout');
    var topUser = document.getElementById('topbar-resident-badge');

    if (enterBtn) {
      enterBtn.disabled = !signed;
      enterBtn.style.opacity = signed ? '1' : '0.45';
      enterBtn.style.cursor = signed ? 'pointer' : 'not-allowed';
      enterBtn.textContent = signed
        ? ('ENTER THROUGH THE SEPARATED COIN (' + session.displayName + ')')
        : 'LOCKED — SIGN IN THROUGH THE COIN DOOR TO ENTER';
    }
    if (doorsWrap) doorsWrap.style.display = signed ? 'none' : 'flex';
    if (signed) {
      if (emailBox) emailBox.style.display = 'none';
      if (signedBar) {
        signedBar.style.display = 'flex';
        var lbl = document.getElementById('door-signed-label');
        if (lbl) lbl.textContent = 'Signed in via ' + (session.provider === 'email' ? 'Personal Account' : session.provider) + ': ' + session.displayName + ' (' + session.email + ')';
      }
      setStatus('COIN DOOR UNLOCKED — Entering PROVADIA through the separated 31-layer coin.', true);
    } else if (signedBar) {
      signedBar.style.display = 'none';
    }
    if (topUser) {
      topUser.style.display = signed ? 'inline-flex' : 'none';
      topUser.textContent = signed ? ('Resident: ' + session.displayName) : '';
    }
    if (topSignOut) {
      topSignOut.style.display = signed ? 'inline-block' : 'none';
    }
  }

  async function handleProviderClick(providerId) {
    var emailBox = document.getElementById('door-email-form');
    if (providerId === 'email') {
      if (emailBox) {
        emailBox.style.display = 'flex';
        var inp = document.getElementById('signin-email-input');
        if (inp) inp.focus();
      }
      setStatus('Personal Account (Email): Enter your email and password (min 8 chars) to sign in or create your resident account.', false);
      return;
    }
    if (emailBox) emailBox.style.display = 'none';
    setStatus('Checking ' + providerId.toUpperCase() + ' OAuth door on api.provadiacoin.com…', false);
    try {
      var res = await fetch('/api/auth/oauth/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: providerId }),
      });
      var data = await res.json();
      if (data && data.ok && data.configured && data.authorizeUrl) {
        setStatus('Redirecting to official ' + data.label + ' sign-in…', true);
        window.location.href = data.authorizeUrl;
        return;
      }
      setStatus((data && data.message) || (providerId + ' OAuth pending Founder registration. Use Personal Account (Email) right beside it to sign in now.'), false);
      if (emailBox) emailBox.style.display = 'flex';
    } catch (e) {
      setStatus('Could not reach OAuth door (' + (e.message || e) + '). Use Personal Account (Email) below to sign in.', false);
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
    setStatus('Verifying credentials through the PROVADIA Coin Door…', false);
    try {
      var res = await fetch('/api/auth/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, displayName: displayName, password: password }),
      });
      var data = await res.json();
      if (!data || !data.ok || !data.session) {
        setStatus((data && data.error) || 'Sign-in rejected. Check your email and password.', false);
        return false;
      }
      saveSession(data.session);
      // Immediately open the city through the untouched 31-layer separated coin entrance!
      if (window.__PROVADIA_V8_1__ && window.__PROVADIA_V8_1__.enterProvadiaFromLanding) {
        window.__PROVADIA_V8_1__.enterProvadiaFromLanding(false);
      }
      if (pendingAfterSignIn) {
        var fn = pendingAfterSignIn;
        pendingAfterSignIn = null;
        setTimeout(fn, 1400);
      }
      return true;
    } catch (e) {
      setStatus('Sign-in error: ' + (e.message || e), false);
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
    // Lock the city immediately by returning to the Coin Door entrance
    window.location.href = window.location.pathname;
  }

  function wireDom() {
    var doorsWrap = document.getElementById('door-signin-doors');
    if (doorsWrap && !doorsWrap.dataset.wired) {
      doorsWrap.dataset.wired = '1';
      doorsWrap.innerHTML = DOORS.map(function (d) {
        var extra = d.id === 'email' ? 'border-color:#5ceab8;color:#5ceab8;font-weight:700;' : 'border-color:rgba(240,201,117,0.55);color:#f8dea0;';
        return '<button type="button" class="btn" data-signin-door="' + d.id + '" style="padding:6px 10px;font-size:10px;' + extra + '">' + d.label + '</button>';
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
    var btnOutDoor = document.getElementById('btn-door-signout');
    if (btnOutDoor) btnOutDoor.onclick = signOut;
    var btnOutTop = document.getElementById('btn-topbar-signout');
    if (btnOutTop) btnOutTop.onclick = signOut;
    syncGateUi();
  }

  session = loadStoredSession();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireDom);
  } else {
    wireDom();
  }

  window.PROVADIA_SIGNIN_GATE = {
    DOORS: DOORS,
    isSignedIn: isSignedIn,
    getSession: function () { return session; },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    queueAfterSignIn: function (fn) { pendingAfterSignIn = fn; },
    openDoor: handleProviderClick,
    submitEmailSignIn: submitEmailSignIn,
    signOut: signOut,
    syncGateUi: syncGateUi,
  };
})();
