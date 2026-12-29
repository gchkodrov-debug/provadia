/* PROVADIA v5.0.0 — Phone-Ready First-Time Boss Password Creation & One-Field Boss Unlock
 * File: /root/provadia-forge/assets/provadia_v500_boss_password_creation.js
 *
 * Enforces Founder Order (2026-12-29):
 *   1. Front-of-website Boss password creation — phone-ready, ONE field, ONE button, NO detours.
 *   2. Genuine first-time creation (never invents or resets any password; displays exact server provisioned state: NOT CREATED vs CREATED).
 *   3. Typed exclusively by Founder on the site (`type="password"`, never echoed, never logged in plaintext; salted 210,000-round PBKDF2-SHA256 in /etc/provadia/sovereign_auth_vault.json).
 *   4. Immediately unlocks all Boss-reserved controls upon creation and on every subsequent sign-in.
 *
 * Zero Math.random(), zero personal names, zero secrets exposed. A PROVADIA Production.
 */
(function () {
  'use strict';

  const V500_API =
    typeof API_BASE === 'string' && API_BASE
      ? API_BASE
      : /(^|\.)provadiacoin\.com$/.test(window.location.hostname) ||
        window.location.hostname.endsWith('.github.io')
      ? 'https://api.provadiacoin.com'
      : '';

  const BOSS_STATE = {
    loaded: false,
    bossProvisioned: false,
    provisionedState: 'NOT_CREATED',
    provisionedStateLine: 'PROVISIONED STATE: CHECKING SERVER VAULT...',
    sessionAuthenticatedAsBoss: false,
    submitting: false,
  };
  window.__V500_BOSS_CREATION_STATE = BOSS_STATE;

  function getSavedToken() {
    try {
      return sessionStorage.getItem('prv_sovereign_session_tok') || '';
    } catch {
      return '';
    }
  }

  function buildAuthHeaders() {
    const h = { 'Content-Type': 'application/json', Accept: 'application/json' };
    const tok = (window.STATE && window.STATE.serverSessionToken) || getSavedToken();
    if (tok) h.Authorization = 'Bearer ' + tok;
    return h;
  }

  function applyTerminalBossUnlockIfPresent(token) {
    if (token) {
      try {
        sessionStorage.setItem('prv_sovereign_session_tok', token);
      } catch {}
    }
    if (window.STATE && typeof window.STATE === 'object') {
      if (token) window.STATE.serverSessionToken = token;
      window.STATE.bossVerified = true;
      window.STATE.authRole = 'BOSS';
      window.STATE.bossDisplayName = 'BOSS';
      const crown = document.getElementById('bossCrownBadge');
      if (crown) {
        crown.textContent = 'BOSS UNLOCKED (OVERRIDE ACTIVE)';
        crown.className = 'badge green';
      }
      if (typeof window.unlockFounderPreview === 'function') {
        window.unlockFounderPreview();
      }
    }
  }

  function renderAllBossCreationCards(feedbackText, feedbackIsError) {
    const cards = document.querySelectorAll('[data-v500-boss-card]');
    cards.forEach((card) => {
      const stateBadge = card.querySelector('[data-v500-boss-state-line]');
      const titleEl = card.querySelector('[data-v500-boss-title]');
      const subEl = card.querySelector('[data-v500-boss-sub]');
      const formEl = card.querySelector('[data-v500-boss-form]');
      const inpEl = card.querySelector('[data-v500-boss-input]');
      const btnEl = card.querySelector('[data-v500-boss-btn]');
      const unlockedRow = card.querySelector('[data-v500-boss-unlocked-row]');
      const msgEl = card.querySelector('[data-v500-boss-msg]');

      if (stateBadge) {
        stateBadge.textContent = BOSS_STATE.provisionedStateLine;
        stateBadge.style.borderColor = BOSS_STATE.bossProvisioned
          ? 'rgba(46,229,157,0.65)'
          : 'rgba(245,200,91,0.75)';
        stateBadge.style.color = BOSS_STATE.bossProvisioned ? '#2ee59d' : '#ffe28a';
      }

      if (BOSS_STATE.sessionAuthenticatedAsBoss) {
        if (titleEl) titleEl.textContent = 'Boss Session Active — Controls Unlocked';
        if (subEl) {
          subEl.textContent =
            'Your Boss secret password is created and verified (210,000-round salted PBKDF2-SHA256, 0 plaintext stored). All Boss-reserved controls are unlocked.';
        }
        if (formEl) formEl.style.display = 'none';
        if (unlockedRow) unlockedRow.style.display = 'flex';
      } else if (!BOSS_STATE.bossProvisioned) {
        if (titleEl) titleEl.textContent = 'Create Boss Secret Password (First-Time Setup)';
        if (subEl) {
          subEl.textContent =
            'No Boss password exists on the server yet. Type your secret password once below — never shown, never logged in plain text — to lock first creation and unlock Boss controls.';
        }
        if (formEl) formEl.style.display = 'flex';
        if (unlockedRow) unlockedRow.style.display = 'none';
        if (inpEl) {
          inpEl.setAttribute('autocomplete', 'new-password');
          inpEl.setAttribute('placeholder', 'Create your secret Boss password (8+ characters)');
        }
        if (btnEl) {
          btnEl.textContent = BOSS_STATE.submitting ? 'Creating...' : 'Create Boss Password';
          btnEl.disabled = BOSS_STATE.submitting;
        }
      } else {
        if (titleEl) titleEl.textContent = 'Unlock Boss Controls';
        if (subEl) {
          subEl.textContent =
            'Boss password is provisioned on the server. Enter your secret password below to unlock Boss-reserved controls.';
        }
        if (formEl) formEl.style.display = 'flex';
        if (unlockedRow) unlockedRow.style.display = 'none';
        if (inpEl) {
          inpEl.setAttribute('autocomplete', 'current-password');
          inpEl.setAttribute('placeholder', 'Enter your Boss secret password');
        }
        if (btnEl) {
          btnEl.textContent = BOSS_STATE.submitting ? 'Unlocking...' : 'Unlock Boss Controls';
          btnEl.disabled = BOSS_STATE.submitting;
        }
      }

      if (msgEl && feedbackText !== undefined) {
        msgEl.textContent = feedbackText;
        msgEl.style.display = feedbackText ? 'block' : 'none';
        msgEl.style.color = feedbackIsError ? '#ff6b7a' : '#2ee59d';
      }
    });
  }

  async function refreshBossStatusV500() {
    try {
      const r = await fetch(V500_API + '/api/quant/v50/auth/boss-status', {
        method: 'GET',
        credentials: 'include',
        headers: buildAuthHeaders(),
      });
      if (!r.ok) return null;
      const d = await r.json();
      if (!d || !d.ok) return null;
      BOSS_STATE.loaded = true;
      BOSS_STATE.bossProvisioned = d.bossProvisioned === true;
      BOSS_STATE.provisionedState = d.provisionedState || (d.bossProvisioned ? 'CREATED' : 'NOT_CREATED');
      BOSS_STATE.provisionedStateLine =
        d.provisionedStateLine ||
        (d.bossProvisioned
          ? 'PROVISIONED STATE: CREATED'
          : 'PROVISIONED STATE: NOT CREATED (READY FOR FIRST CREATION)');
      BOSS_STATE.sessionAuthenticatedAsBoss = d.sessionAuthenticatedAsBoss === true;

      if (BOSS_STATE.sessionAuthenticatedAsBoss) {
        applyTerminalBossUnlockIfPresent(getSavedToken());
      }
      renderAllBossCreationCards();
      return d;
    } catch {
      return null;
    }
  }

  async function submitBossSingleFieldFormV500(formEl) {
    if (BOSS_STATE.submitting) return false;
    const card = formEl ? formEl.closest('[data-v500-boss-card]') : document.querySelector('[data-v500-boss-card]');
    const inp = card ? card.querySelector('[data-v500-boss-input]') : document.getElementById('bossSinglePasswordField');
    const secret = inp ? String(inp.value || '') : '';
    if (secret.trim().length < 8) {
      renderAllBossCreationCards('Enter at least 8 characters for your Boss secret password.', true);
      return false;
    }

    BOSS_STATE.submitting = true;
    renderAllBossCreationCards('', false);

    const isFirstCreate = !BOSS_STATE.bossProvisioned;
    const endpoint = isFirstCreate
      ? V500_API + '/api/quant/v50/auth/boss-first-create'
      : V500_API + '/api/quant/v50/auth/boss-verify';

    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(isFirstCreate ? { secret } : { alias: '', secret }),
      });
      if (inp) inp.value = '';
      const d = await r.json().catch(() => ({}));
      BOSS_STATE.submitting = false;

      if (!r.ok || !d.ok) {
        if (r.status === 409 && d.code === 'ERR_BOSS_ALREADY_CREATED_FIRST_TIME_ONLY') {
          BOSS_STATE.bossProvisioned = true;
          BOSS_STATE.provisionedState = 'CREATED';
          BOSS_STATE.provisionedStateLine = 'PROVISIONED STATE: CREATED (SIGN IN WITH YOUR BOSS PASSWORD)';
          renderAllBossCreationCards('Boss password was already created. Enter it now to unlock Boss controls.', true);
          return false;
        }
        const errMsg =
          r.status === 429
            ? 'Too many failed attempts — 15-minute IP cooldown active.'
            : isFirstCreate
            ? d.message || 'Could not create Boss password (' + (d.code || r.status) + ').'
            : 'BOSS UNLOCK REQUIRED (HTTP 403) — Invalid Boss secret password.';
        renderAllBossCreationCards(errMsg, true);
        if (!isFirstCreate && typeof window.__v450ShowBossUnlockRequired403 === 'function') {
          window.__v450ShowBossUnlockRequired403('Unlock Boss Controls');
        }
        return false;
      }

      BOSS_STATE.bossProvisioned = true;
      BOSS_STATE.provisionedState = 'CREATED';
      BOSS_STATE.sessionAuthenticatedAsBoss = true;
      BOSS_STATE.provisionedStateLine = 'PROVISIONED STATE: CREATED — BOSS CONTROLS UNLOCKED';
      applyTerminalBossUnlockIfPresent(d.token || '');
      renderAllBossCreationCards(
        isFirstCreate
          ? 'Boss secret password created (210,000-round salted PBKDF2-SHA256, 0 plaintext stored). Boss controls are now unlocked.'
          : 'Boss verified. All Boss-reserved controls are now unlocked.',
        false
      );
      return true;
    } catch {
      if (inp) inp.value = '';
      BOSS_STATE.submitting = false;
      renderAllBossCreationCards('Network error reaching API server. Please try again.', true);
      return false;
    }
  }

  async function signOutBossV500() {
    try {
      await fetch(V500_API + '/api/quant/v50/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: '{}',
      });
    } catch {}
    try {
      sessionStorage.removeItem('prv_sovereign_session_tok');
    } catch {}
    BOSS_STATE.sessionAuthenticatedAsBoss = false;
    if (BOSS_STATE.bossProvisioned) {
      BOSS_STATE.provisionedStateLine = 'PROVISIONED STATE: CREATED (SIGN IN WITH YOUR BOSS PASSWORD)';
    }
    if (typeof window.signOutAndLockGlass === 'function') {
      await window.signOutAndLockGlass();
    }
    renderAllBossCreationCards('Signed out. Boss controls locked to spectator mode.', false);
  }

  window.refreshBossStatusV500 = refreshBossStatusV500;
  window.submitBossSingleFieldFormV500 = submitBossSingleFieldFormV500;
  window.signOutBossV500 = signOutBossV500;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', refreshBossStatusV500);
  } else {
    refreshBossStatusV500();
  }
})();
