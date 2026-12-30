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
    bossUsVenueVault: null,
    krakenTruthLamps: null,
    connectingSlotId: '',
    usVaultMsg: '',
    usVaultMsgIsErr: false,
  };
  window.__V500_BOSS_CREATION_STATE = BOSS_STATE;

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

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

      renderBossUsVenueVaultDeskInsideCard(card);
    });
  }

  function buildKrakenLampBadgeHtml(lampObj) {
    const isGreen = lampObj && lampObj.lampState === 'GREEN' && lampObj.verifiedLive === true;
    const dotCol = isGreen ? '#2ee59d' : '#ff445a';
    const glow = isGreen ? '0 0 12px rgba(46,229,157,0.85)' : '0 0 12px rgba(255,68,90,0.85)';
    const borderCol = isGreen ? 'rgba(46,229,157,0.75)' : 'rgba(255,68,90,0.75)';
    const bgCol = isGreen ? 'rgba(46,229,157,0.14)' : 'rgba(255,68,90,0.14)';
    const txtCol = isGreen ? '#9ef7cf' : '#ffb3be';
    const stateWord = isGreen ? 'LAMP: GREEN (VERIFIED LIVE)' : 'LAMP: RED';
    return (
      `<span data-v504-truth-lamp="${escHtml(lampObj?.slotId || '')}" data-lamp-color="${isGreen ? 'GREEN' : 'RED'}" ` +
      `style="display:inline-flex;align-items:center;gap:7px;padding:4px 10px;border-radius:999px;border:1.5px solid ${borderCol};background:${bgCol};color:${txtCol};font-size:10.5px;font-weight:800;letter-spacing:0.04em">` +
      `<span style="width:10px;height:10px;border-radius:50%;background:${dotCol};box-shadow:${glow};display:inline-block"></span>` +
      `<span>${stateWord}</span>` +
      `</span>`
    );
  }

  function buildKrakenDedicatedPanelHtml(slotId, panelTitle, subCaption, field1Placeholder, field2Placeholder) {
    const lamps = BOSS_STATE.krakenTruthLamps || {};
    const lamp = lamps[slotId] || {
      slotId,
      panelLabel: panelTitle,
      keysPlaced: false,
      verifiedLive: false,
      lampState: 'RED',
      lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
    };
    const isGreen = lamp.lampState === 'GREEN' && lamp.verifiedLive === true;
    const isBusy = BOSS_STATE.connectingSlotId === slotId;
    const borderCol = isGreen ? 'rgba(46,229,157,0.72)' : 'rgba(255,68,90,0.58)';
    const perms = lamp.permissionsReadBack || null;
    const f1Ph = field1Placeholder || (slotId === 'COINBASE_SPOT' ? 'API Key ID' : 'API Key');
    const f2Ph = field2Placeholder || (slotId === 'COINBASE_SPOT' ? 'Secret' : 'Private Key');
    let permsHtml = '';
    if (isGreen && perms && slotId === 'KRAKEN_SPOT') {
      permsHtml =
        `<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:4px">` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">Funds Query: ON</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">Open/Closed Orders &amp; Trades: ON</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">Create &amp; Modify Orders: ON</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">Cancel &amp; Close Orders: ON</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">Query Ledger Entries: ON</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">WebSocket: ON</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.2);border:1px solid #2ee59d;color:#2ee59d;font-size:9.5px;font-weight:900">WITHDRAW: PROVEN ABSENT</span>` +
        `</div>`;
    } else if (isGreen && perms && slotId === 'COINBASE_SPOT') {
      permsHtml =
        `<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:4px">` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">Advanced Trade: TRADE (can_trade=true)</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">Signature: ${escHtml(perms.authSignatureMode || 'CDP_ED25519_JWT')}</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.12);border:1px solid rgba(46,229,157,0.5);color:#9ef7cf;font-size:9.5px;font-weight:700">Server IPv4: ${escHtml(perms.egressServerIpv4 || '179.66.156.223')}</span>` +
        `<span style="padding:2px 6px;border-radius:5px;background:rgba(46,229,157,0.2);border:1px solid #2ee59d;color:#2ee59d;font-size:9.5px;font-weight:900">TRANSFER/WITHDRAW: PROVEN ABSENT</span>` +
        `</div>`;
    }

    return (
      `<div data-v504-kraken-panel="${escHtml(slotId)}" style="padding:12px;border-radius:12px;background:#050810;border:1.5px solid ${borderCol}">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:5px">` +
      `<strong style="font-size:13.5px;letter-spacing:0.06em;color:#ffe69e">${escHtml(panelTitle)}</strong>` +
      buildKrakenLampBadgeHtml(lamp) +
      `</div>` +
      `<div style="font-size:10.5px;color:${isGreen ? '#9ef7cf' : '#ffb3be'};font-weight:700;margin-bottom:4px;word-break:break-word">${escHtml(lamp.lampSummary || '')}</div>` +
      `<div style="font-size:10px;color:#9aa7bc;margin-bottom:8px">${escHtml(subCaption)}</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:7px;align-items:stretch">` +
      `<input data-v504-kraken-key="${escHtml(slotId)}" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${escHtml(f1Ph)}" aria-label="${escHtml(panelTitle)} ${escHtml(f1Ph)}" style="flex:1 1 155px;min-height:42px;padding:8px 11px;border-radius:9px;background:#030509;color:#f5f2eb;border:1px solid rgba(245,200,91,0.45);font-size:13px">` +
      `<input data-v504-kraken-secret="${escHtml(slotId)}" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${escHtml(f2Ph)}" aria-label="${escHtml(panelTitle)} ${escHtml(f2Ph)}" style="flex:1 1 165px;min-height:42px;padding:8px 11px;border-radius:9px;background:#030509;color:#f5f2eb;border:1px solid rgba(245,200,91,0.45);font-size:13px">` +
      `<button type="button" data-v504-kraken-connect="${escHtml(slotId)}" onclick="window.connectKrakenPanelV504(this, '${escHtml(slotId)}')" ${isBusy ? 'disabled' : ''} style="min-width:116px;min-height:42px;padding:8px 15px;border-radius:9px;border:1.5px solid #f5c85b;background:linear-gradient(135deg,#ffe394,#d4a644);color:#120d02;font-weight:900;letter-spacing:0.05em;font-size:12.5px;cursor:pointer">${isBusy ? 'VERIFYING...' : 'CONNECT'}</button>` +
      `</div>` +
      permsHtml +
      `</div>`
    );
  }

  function renderBossUsVenueVaultDeskInsideCard(card) {
    if (!card) return;
    let host = card.querySelector('[data-v503-boss-us-vault-desk]');

    // ADD-ON RULE 1: Signed out, the panel does NOT exist in the DOM for anyone (BOSS UNLOCK REQUIRED HTTP 403)!
    if (!BOSS_STATE.sessionAuthenticatedAsBoss) {
      if (host) host.remove();
      return;
    }

    if (!host) {
      host = document.createElement('div');
      host.setAttribute('data-v503-boss-us-vault-desk', 'true');
      host.style.cssText =
        'margin-top:12px;padding-top:11px;border-top:1px solid rgba(245,200,91,0.28);font-size:11.5px';
      const unlockedRow = card.querySelector('[data-v500-boss-unlocked-row]');
      if (unlockedRow && unlockedRow.parentNode) {
        unlockedRow.parentNode.insertBefore(host, unlockedRow.nextSibling);
      } else {
        card.appendChild(host);
      }
    }

    const vInfo = BOSS_STATE.bossUsVenueVault || {};
    const slots = Array.isArray(vInfo.slots) ? vInfo.slots : [];
    const exchSlots = slots.filter((s) => s.slotId !== 'PHANTOM_SOLANA_PUBLIC');
    const configuredExch = exchSlots.filter((s) => s.configured).length;

    host.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:9px">` +
      `<strong style="color:#2ee59d;font-size:11.5px">BOSS DESK — US VENUE VAULT DRAWER (AES-256-GCM CHMOD 0600 &bull; 0 PLAINTEXT STORED &bull; LAMP TURNS GREEN ONLY ON LIVE NO-WITHDRAW VERIFICATION)</strong>` +
      `<span style="font-size:10px;color:#ffe69e;font-weight:700">${configuredExch}/4 Exchange Slots In Vault</span>` +
      `</div>` +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:10px;margin-bottom:10px">` +
      buildKrakenDedicatedPanelHtml(
        'KRAKEN_SPOT',
        'KRAKEN — SPOT',
        'Streams 1, 3, 4 • Paste API Key & Private Key, then press CONNECT (0 orders placed; verifies 6/6 permissions & WITHDRAW OFF).',
        'API Key',
        'Private Key'
      ) +
      buildKrakenDedicatedPanelHtml(
        'KRAKEN_US_PERP',
        'KRAKEN — FUTURES',
        'Stream 3 US Perpetuals • Ready by the same road — paste Futures API Key & Private Key and press CONNECT when ready.',
        'API Key',
        'Private Key'
      ) +
      buildKrakenDedicatedPanelHtml(
        'COINBASE_SPOT',
        'COINBASE — SPOT',
        'Streams 1, 4 • CDP Ed25519 (Server IP 179.66.156.223/32) — paste API Key ID & Secret and press CONNECT (verifies TRADE only).',
        'API Key ID',
        'Secret'
      ) +
      `</div>` +
      `<details style="padding:8px 10px;border-radius:9px;background:#05070d;border:1px solid rgba(255,255,255,0.1)">` +
      `<summary style="cursor:pointer;font-size:11px;font-weight:700;color:#c9d4e5">Additional US Venue Vault Slots (Coinbase CFM Perp &amp; Phantom Public Wallet)</summary>` +
      `<div style="display:flex;flex-wrap:wrap;gap:7px;align-items:stretch;margin-top:8px">` +
      `<select data-v503-slot-select="true" onchange="window.onBossUsSlotSelectChangeV503(this)" style="flex:1 1 200px;min-height:38px;padding:6px 9px;border-radius:8px;background:#05070d;color:#f5f2eb;border:1px solid rgba(245,200,91,0.45);font-size:12px">` +
      `<option value="COINBASE_CFM_PERP">Coinbase CFM Perp-Style Futures (Stream 3 — Separate Key if not unified)</option>` +
      `<option value="PHANTOM_SOLANA_PUBLIC">Phantom Solana Public Wallet Only (Stream 1 Jupiter — 0 Private Keys)</option>` +
      `</select>` +
      `<input data-v503-field1="true" type="password" autocomplete="off" spellcheck="false" placeholder="Coinbase CDP API Key Name" style="flex:1 1 160px;min-height:38px;padding:6px 9px;border-radius:8px;background:#05060a;color:#f5f2eb;border:1px solid rgba(245,200,91,0.4);font-size:12px">` +
      `<input data-v503-field2="true" type="password" autocomplete="off" spellcheck="false" placeholder="Coinbase CDP Private Key / Secret" style="flex:1 1 170px;min-height:38px;padding:6px 9px;border-radius:8px;background:#05060a;color:#f5f2eb;border:1px solid rgba(245,200,91,0.4);font-size:12px">` +
      `<button type="button" onclick="window.saveBossUsVenueSlotV503(this)" style="min-height:38px;padding:6px 12px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe69e;font-weight:800;font-size:11.5px;cursor:pointer">Save Slot</button>` +
      `</div>` +
      `</details>` +
      (BOSS_STATE.usVaultMsg
        ? `<div data-v504-boss-vault-feedback="true" style="margin-top:8px;font-size:11.5px;font-weight:700;color:${BOSS_STATE.usVaultMsgIsErr ? '#ff6b7a' : '#2ee59d'}">${escHtml(BOSS_STATE.usVaultMsg)}</div>`
        : '');
  }

  window.connectKrakenPanelV504 = async function (btnEl, slotId) {
    const panel = btnEl ? btnEl.closest(`[data-v504-kraken-panel="${slotId}"]`) : document.querySelector(`[data-v504-kraken-panel="${slotId}"]`);
    if (!panel || BOSS_STATE.connectingSlotId) return;
    const kEl = panel.querySelector(`[data-v504-kraken-key="${slotId}"]`);
    const sEl = panel.querySelector(`[data-v504-kraken-secret="${slotId}"]`);
    const apiKey = kEl ? String(kEl.value || '').trim() : '';
    const apiSecret = sEl ? String(sEl.value || '').trim() : '';
    const panelNames = {
      KRAKEN_SPOT: 'KRAKEN — SPOT',
      KRAKEN_US_PERP: 'KRAKEN — FUTURES',
      COINBASE_SPOT: 'COINBASE — SPOT',
    };
    const pName = panelNames[slotId] || slotId;
    if (apiKey.length < 8 || apiSecret.length < 12) {
      BOSS_STATE.usVaultMsg =
        slotId === 'COINBASE_SPOT'
          ? `Paste both API Key ID and Secret into ${pName} before pressing CONNECT.`
          : `Paste both API Key and Private Key into ${pName} before pressing CONNECT.`;
      BOSS_STATE.usVaultMsgIsErr = true;
      renderAllBossCreationCards();
      return;
    }

    BOSS_STATE.connectingSlotId = slotId;
    BOSS_STATE.usVaultMsg = `Encrypting into Boss Vault & running read-only live ${pName} permission + no-withdraw verification from server IPv4 (0 orders placed)...`;
    BOSS_STATE.usVaultMsgIsErr = false;
    if (kEl) kEl.value = '';
    if (sEl) sEl.value = '';
    renderAllBossCreationCards();

    try {
      const payload =
        slotId === 'COINBASE_SPOT'
          ? { slotId, apiKeyId: apiKey, secret: apiSecret }
          : { slotId, apiKey, apiSecret };
      const r = await fetch(V500_API + '/api/quant/v504/boss-vault/kraken-connect', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const d = await r.json().catch(() => ({}));
      BOSS_STATE.connectingSlotId = '';
      if (d.krakenTruthLamps) BOSS_STATE.krakenTruthLamps = d.krakenTruthLamps;
      if (r.ok && d.lampState === 'GREEN') {
        BOSS_STATE.usVaultMsg = `${d.lampSummary} (0 plaintext stored, 0 chars echoed).`;
        BOSS_STATE.usVaultMsgIsErr = false;
      } else {
        BOSS_STATE.usVaultMsg = d.lampSummary || d.message || d.error || `Lamp stayed RED (HTTP ${r.status})`;
        BOSS_STATE.usVaultMsgIsErr = true;
      }
      await refreshBossStatusV500();
      if (typeof window.refreshUsLiveCopyStatusV503 === 'function') window.refreshUsLiveCopyStatusV503(true);
      if (typeof window.refreshAllStreamPaperSwitchesV440 === 'function') window.refreshAllStreamPaperSwitchesV440();
      renderAllBossCreationCards();
    } catch {
      BOSS_STATE.connectingSlotId = '';
      BOSS_STATE.usVaultMsg = 'Network error during Kraken CONNECT verification; lamp remains RED.';
      BOSS_STATE.usVaultMsgIsErr = true;
      renderAllBossCreationCards();
    }
  };

  window.onBossUsSlotSelectChangeV503 = function (selEl) {
    const desk = selEl ? selEl.closest('[data-v503-boss-us-vault-desk]') : null;
    if (!desk) return;
    const f1 = desk.querySelector('[data-v503-field1]');
    const f2 = desk.querySelector('[data-v503-field2]');
    const val = selEl.value;
    if (val === 'PHANTOM_SOLANA_PUBLIC') {
      if (f1) {
        f1.type = 'text';
        f1.placeholder = 'Public Base58 Solana Address ONLY (0 Private Keys)';
      }
      if (f2) f2.style.display = 'none';
    } else if (val.startsWith('COINBASE')) {
      if (f1) {
        f1.type = 'password';
        f1.placeholder = 'Coinbase CDP API Key Name';
      }
      if (f2) {
        f2.style.display = '';
        f2.placeholder = 'Coinbase CDP Private Key / Secret';
      }
    } else {
      if (f1) {
        f1.type = 'password';
        f1.placeholder = 'Kraken API Key';
      }
      if (f2) {
        f2.style.display = '';
        f2.placeholder = 'Kraken Private Key (Base64 Secret)';
      }
    }
  };

  window.saveBossUsVenueSlotV503 = async function (btnEl) {
    const desk = btnEl ? btnEl.closest('[data-v503-boss-us-vault-desk]') : document.querySelector('[data-v503-boss-us-vault-desk]');
    if (!desk) return;
    const slotId = desk.querySelector('[data-v503-slot-select]')?.value || 'KRAKEN_SPOT';
    const f1 = desk.querySelector('[data-v503-field1]');
    const f2 = desk.querySelector('[data-v503-field2]');
    const v1 = f1 ? String(f1.value || '').trim() : '';
    const v2 = f2 ? String(f2.value || '').trim() : '';
    const credentials =
      slotId === 'PHANTOM_SOLANA_PUBLIC'
        ? { publicAddress: v1 }
        : slotId.startsWith('COINBASE')
        ? { apiKeyName: v1, apiPrivateKey: v2 }
        : { apiKey: v1, apiSecret: v2 };

    try {
      const r = await fetch(V500_API + '/api/quant/v503/boss-vault/us-venue-slot', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: JSON.stringify({ action: 'save', slotId, credentials }),
      });
      if (f1) f1.value = '';
      if (f2) f2.value = '';
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) {
        BOSS_STATE.usVaultMsg = d.message || d.error || `Refused (HTTP ${r.status}): ${d.code || 'FAILED'}`;
        BOSS_STATE.usVaultMsgIsErr = true;
      } else {
        BOSS_STATE.bossUsVenueVault = d.publicVaultStatus || BOSS_STATE.bossUsVenueVault;
        BOSS_STATE.usVaultMsg = `Saved ${slotId} into AES-256-GCM Boss Vault (0 plaintext stored, 0 chars echoed). Mode remains PAPER.`;
        BOSS_STATE.usVaultMsgIsErr = false;
        if (typeof window.refreshAllStreamPaperSwitchesV440 === 'function') window.refreshAllStreamPaperSwitchesV440();
        if (typeof window.refreshUsLiveCopyStatusV503 === 'function') window.refreshUsLiveCopyStatusV503(false);
      }
      renderAllBossCreationCards();
    } catch {
      if (f1) f1.value = '';
      if (f2) f2.value = '';
      BOSS_STATE.usVaultMsg = 'Network error reaching Boss Vault endpoint.';
      BOSS_STATE.usVaultMsgIsErr = true;
      renderAllBossCreationCards();
    }
  };

  window.verifyBossUsVenueHandshakeV503 = async function () {
    BOSS_STATE.usVaultMsg = 'Checking read-only Boss Vault handshakes & account fee tiers (0 trades)...';
    BOSS_STATE.usVaultMsgIsErr = false;
    renderAllBossCreationCards();
    try {
      const r = await fetch(V500_API + '/api/quant/v503/boss-vault/us-venue-handshake', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: '{}',
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) {
        BOSS_STATE.usVaultMsg = d.error || `Refused (HTTP ${r.status})`;
        BOSS_STATE.usVaultMsgIsErr = true;
      } else {
        const hs = d.handshakes || {};
        const summary = ['KRAKEN_SPOT', 'KRAKEN_US_PERP', 'COINBASE_SPOT', 'COINBASE_CFM_PERP']
          .map((k) => `${k}: ${hs[k]?.handshakeOk ? 'VERIFIED' : hs[k]?.keysPresentInBossVault ? 'AUTH_CHECK_KEYS' : 'NO_KEY_YET'}`)
          .join(' | ');
        BOSS_STATE.usVaultMsg = `Handshake check complete (0 trades fired): ${summary}`;
        BOSS_STATE.usVaultMsgIsErr = false;
        if (typeof window.refreshUsLiveCopyStatusV503 === 'function') window.refreshUsLiveCopyStatusV503(true);
      }
      renderAllBossCreationCards();
    } catch {
      BOSS_STATE.usVaultMsg = 'Network error during Boss Vault handshake check.';
      BOSS_STATE.usVaultMsgIsErr = true;
      renderAllBossCreationCards();
    }
  };

  window.fireFounderFirstLiveTradeV503 = async function (streamId) {
    try {
      const r = await fetch(V500_API + '/api/quant/v503/boss-vault/us-fire-live-trade', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: JSON.stringify({ streamId }),
      });
      const d = await r.json().catch(() => ({}));
      BOSS_STATE.usVaultMsg = d.ok
        ? `${streamId} live candidate verified above all re-measured US costs.`
        : `${streamId} notice (HTTP ${r.status}): ${d.message || d.code || d.error}`;
      BOSS_STATE.usVaultMsgIsErr = !d.ok;
      renderAllBossCreationCards();
    } catch {
      BOSS_STATE.usVaultMsg = 'Network error reaching live trigger.';
      BOSS_STATE.usVaultMsgIsErr = true;
      renderAllBossCreationCards();
    }
  };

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
      if (d.bossUsVenueVault) {
        BOSS_STATE.bossUsVenueVault = d.bossUsVenueVault;
      }
      if (d.krakenTruthLamps) {
        BOSS_STATE.krakenTruthLamps = d.krakenTruthLamps;
      }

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
      await refreshBossStatusV500();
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
