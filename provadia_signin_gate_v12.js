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
      if (parsed && parsed.sessionToken && (parsed.email || parsed.citizenId || parsed.playerId)) return parsed;
    } catch (e) { /* ignore */ }
    return null;
  }

  function saveSession(s) {
    session = s;
    try {
      if (s) window.localStorage.setItem(LS_SESSION, JSON.stringify(s));
      else {
        window.localStorage.removeItem(LS_SESSION);
        // v39_purge_resident_keys: purge resident-scoped & legacy keys on sign-out so zero data leaks to next resident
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
  }

  function notifyListeners() {
    for (var i = 0; i < listeners.length; i += 1) {
      try { listeners[i](session); } catch (e) { /* ignore */ }
    }
  }

  function isSignedIn() {
    return Boolean(session && session.sessionToken && (session.email || session.citizenId || session.playerId));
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
        'OAuth sign-in error (' + (oauthProv ? findDoorLabel(oauthProv) + ': ' : '') + oauthErr + ') — Coin Door remains locked. Zero guest bypass.',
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
          (data && (data.error || data.message)) || 'OAuth session token could not be verified — Coin Door remains locked.',
          false,
          true
        );
        return { handled: true, ok: false, error: 'SESSION_VERIFY_FAILED' };
      }
      if (!sess.provider && oauthProv) sess.provider = oauthProv;
      if (!sess.email) sess.email = (sess.displayName || oauthProv || 'resident') + '@oauth.provadia';
      if (!sess.displayName) sess.displayName = sess.email;
      saveSession(sess);
      stripOAuthQueryParams();
      setStatus('Verified ' + findDoorLabel(sess.provider) + ' OAuth session — unlocking the 31-layer Coin Door!', true, false);
      unlockCityThroughCoinEntrance();
      return { handled: true, ok: true, session: sess };
    } catch (e) {
      stripOAuthQueryParams();
      setStatus('Could not verify OAuth session (' + (e.message || e) + ') — Coin Door remains locked.', false, true);
      return { handled: true, ok: false, error: e.message || String(e) };
    }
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
        if (lbl) lbl.textContent = 'Signed in via ' + (session.provider === 'email' ? 'Personal Account' : session.provider) + ': ' + session.displayName + ' (' + (session.email || session.citizenId || session.playerId) + ')';
      }
      setStatus('COIN DOOR UNLOCKED — Click ENTER on the Coin Door to enter Atlantis Waterfront.', true);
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
        : (doorLabel + ' OAuth door is awaiting Founder credstore registration.' + missing + ' Zero fake login — use Personal Account (Email) right beside it to sign in now.');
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
  window.addEventListener('storage', function (ev) {
    if (ev && ev.key === LS_SESSION) {
      session = loadStoredSession();
      notifyListeners();
      syncGateUi();
    }
  });
  function bootGate() {
    wireDom();
    handleOAuthCallbackOnLoad();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootGate);
  } else {
    bootGate();
  }

  window.PROVADIA_SIGNIN_GATE = {
    DOORS: DOORS,
    isSignedIn: isSignedIn,
    getSession: function () { return session; },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    queueAfterSignIn: function (fn) { pendingAfterSignIn = fn; },
    openDoor: handleProviderClick,
    submitEmailSignIn: submitEmailSignIn,
    handleOAuthCallbackOnLoad: handleOAuthCallbackOnLoad,
    signOut: signOut,
    syncGateUi: syncGateUi,
  };
})();
