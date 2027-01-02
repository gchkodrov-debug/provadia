/* PROVADIA v5.0.5 — Boss Password Creation, One-Field Unlock, 9 US Platform Connection Panels & Unified Boss API KEY LOG
 * File: /root/provadia-forge/assets/provadia_v500_boss_password_creation.js
 *
 * Enforces Founder Orders (2026-12-29 .. 2027-01-01):
 *   1. Front-of-website Boss password creation — phone-ready, ONE field, ONE button, NO detours.
 *   2. Typed exclusively by Founder on the site (`type="password"`, never echoed, never logged in plaintext; salted 210,000-round PBKDF2-SHA256 in /etc/provadia/sovereign_auth_vault.json).
 *   3. Signed out: neither any US platform key-placement panel nor the API KEY LOG exists in the DOM; every Boss vault endpoint refuses with BOSS UNLOCK REQUIRED (HTTP 403).
 *   4. Signed in as Boss:
 *        - Unified Boss `API KEY LOG` (`data-v505-boss-api-key-log="true"`): every US platform in one list —
 *          Platform, Key Placed or Not, Date Placed (UTC), Permissions Read Back, Withdraw-Proof Status, Lamp State.
 *        - Dedicated Boss key-placement panels + RED/GREEN truth lamps + fail-closed server-side no-withdraw verification
 *          for all 9 US platforms: KRAKEN — SPOT, KRAKEN — FUTURES, COINBASE — SPOT, BINANCE.US — SPOT, OKX US — SPOT,
 *          GEMINI — SPOT, CRYPTO.COM — SPOT, BITSTAMP — SPOT, GATE.US — SPOT.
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

  const US_PLATFORM_PANELS_V505 = [
    {
      slotId: 'KRAKEN_SPOT',
      panelTitle: 'KRAKEN — SPOT',
      subCaption: 'Streams 1, 3, 4 • Paste API Key & Private Key, then press CONNECT (0 orders placed; verifies 6/6 permissions & Two-Probe WITHDRAW OFF).',
      field1Placeholder: 'API Key',
      field2Placeholder: 'Private Key',
      hasPassphrase: false,
    },
    {
      slotId: 'KRAKEN_US_PERP',
      panelTitle: 'KRAKEN — FUTURES',
      subCaption: 'Stream 3 US Perpetuals • Paste Kraken Derivatives US API Key & Private Key, then press CONNECT (verifies Accounts/Orders & WITHDRAW OFF).',
      field1Placeholder: 'API Key',
      field2Placeholder: 'Private Key',
      hasPassphrase: false,
    },
    {
      slotId: 'COINBASE_SPOT',
      panelTitle: 'COINBASE — SPOT',
      subCaption: 'Streams 1, 4 • CDP Ed25519 (Server IP 179.66.156.223/32) — paste API Key ID & Secret, then press CONNECT (verifies TRADE only, transfer=false).',
      field1Placeholder: 'API Key ID',
      field2Placeholder: 'Secret',
      hasPassphrase: false,
    },
    {
      slotId: 'BINANCE_US_SPOT',
      panelTitle: 'BINANCE.US — SPOT',
      subCaption: 'Streams 1, 4 • Paste Binance.US API Key & Secret Key, then press CONNECT (verifies apiRestrictions & enableWithdrawals=false; fails closed).',
      field1Placeholder: 'API Key',
      field2Placeholder: 'Secret Key',
      hasPassphrase: false,
    },
    {
      slotId: 'OKX_US_SPOT',
      panelTitle: 'OKX US — SPOT',
      subCaption: 'Streams 1, 4 • Paste OKX US API Key, Secret Key & Passphrase, then press CONNECT (verifies v5 scopes & withdraw absent; fails closed).',
      field1Placeholder: 'API Key',
      field2Placeholder: 'Secret Key',
      field3Placeholder: 'Passphrase',
      hasPassphrase: true,
    },
    {
      slotId: 'GEMINI_SPOT',
      panelTitle: 'GEMINI — SPOT',
      subCaption: 'Streams 1, 4 • Paste Gemini API Key & API Secret, then press CONNECT (verifies /v1/roles Trader/Auditor & Fund Manager/Withdraw=OFF; fails closed).',
      field1Placeholder: 'API Key',
      field2Placeholder: 'API Secret',
      hasPassphrase: false,
    },
    {
      slotId: 'CRYPTOCOM_US_SPOT',
      panelTitle: 'CRYPTO.COM — SPOT',
      subCaption: 'Streams 1, 4 • Paste Crypto.com API Key & Secret Key, then press CONNECT (verifies Balance/Orders & withdraw gate denied; fails closed).',
      field1Placeholder: 'API Key',
      field2Placeholder: 'Secret Key',
      hasPassphrase: false,
    },
    {
      slotId: 'BITSTAMP_US_SPOT',
      panelTitle: 'BITSTAMP — SPOT',
      subCaption: 'Streams 1, 4 • Paste Bitstamp API Key & API Secret, then press CONNECT (verifies v2 Balances & API0003 withdraw permission OFF; fails closed).',
      field1Placeholder: 'API Key',
      field2Placeholder: 'API Secret',
      hasPassphrase: false,
    },
    {
      slotId: 'GATE_US_SPOT',
      panelTitle: 'GATE.US — SPOT',
      subCaption: 'Streams 1, 4 • Paste Gate.US API Key & API Secret, then press CONNECT (verifies v4 account/detail perms & withdraw absent; fails closed).',
      field1Placeholder: 'API Key',
      field2Placeholder: 'API Secret',
      hasPassphrase: false,
    },
  ];

  const BOSS_STATE = {
    loaded: false,
    bossProvisioned: false,
    provisionedState: 'NOT_CREATED',
    provisionedStateLine: 'PROVISIONED STATE: CHECKING SERVER VAULT...',
    sessionAuthenticatedAsBoss: false,
    submitting: false,
    bossUsVenueVault: null,
    krakenTruthLamps: null,
    bossApiKeyLog: null,
    connectingSlotId: '',
    reverifyingSlotId: '',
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

      if (BOSS_STATE.sessionAuthenticatedAsBoss) {
        card.classList.add('is-unlocked');
      } else {
        card.classList.remove('is-unlocked');
      }

      if (stateBadge) {
        stateBadge.textContent = BOSS_STATE.provisionedStateLine;
        stateBadge.style.borderColor = BOSS_STATE.bossProvisioned
          ? 'rgba(46,229,157,0.65)'
          : 'rgba(245,200,91,0.75)';
        stateBadge.style.color = BOSS_STATE.bossProvisioned ? '#2ee59d' : '#ffe28a';
      }

      if (BOSS_STATE.sessionAuthenticatedAsBoss) {
        if (titleEl) titleEl.textContent = 'Boss Session Active — US Connection Desk & API KEY LOG Unlocked';
        if (subEl) {
          subEl.textContent =
            'Your Boss secret password is created and verified (210,000-round salted PBKDF2-SHA256, 0 plaintext stored). All 9 US venue connection panels and the unified API KEY LOG are unlocked below.';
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

  function buildKrakenLampBadgeHtml(lampObj, compact) {
    const isGreen = lampObj && lampObj.lampState === 'GREEN' && lampObj.verifiedLive !== false;
    const dotCol = isGreen ? '#2ee59d' : '#ff445a';
    const glow = isGreen ? '0 0 12px rgba(46,229,157,0.85)' : '0 0 12px rgba(255,68,90,0.85)';
    const borderCol = isGreen ? 'rgba(46,229,157,0.75)' : 'rgba(255,68,90,0.75)';
    const bgCol = isGreen ? 'rgba(46,229,157,0.14)' : 'rgba(255,68,90,0.14)';
    const txtCol = isGreen ? '#9ef7cf' : '#ffb3be';
    const stateWord = compact ? (isGreen ? 'GREEN' : 'RED') : isGreen ? 'LAMP: GREEN (VERIFIED LIVE)' : 'LAMP: RED';
    return (
      `<span data-v504-truth-lamp="${escHtml(lampObj?.slotId || '')}" data-lamp-color="${isGreen ? 'GREEN' : 'RED'}" ` +
      `style="display:inline-flex;align-items:center;gap:6px;padding:${compact ? '3px 9px' : '4px 10px'};border-radius:999px;border:1.5px solid ${borderCol};background:${bgCol};color:${txtCol};font-size:${compact ? '10px' : '10.5px'};font-weight:800;letter-spacing:0.04em;white-space:nowrap">` +
      `<span style="width:9px;height:9px;border-radius:50%;background:${dotCol};box-shadow:${glow};display:inline-block"></span>` +
      `<span>${stateWord}</span>` +
      `</span>`
    );
  }

  function buildVerifiedPermsStripV505(slotId, isGreen, perms) {
    if (!isGreen || !perms) return '';
    const chip = (txt, strong) =>
      `<span style="padding:2px 6px;border-radius:5px;background:${strong ? 'rgba(46,229,157,0.2)' : 'rgba(46,229,157,0.12)'};border:1px solid ${strong ? '#2ee59d' : 'rgba(46,229,157,0.5)'};color:${strong ? '#2ee59d' : '#9ef7cf'};font-size:9.3px;font-weight:${strong ? '900' : '700'}">${escHtml(txt)}</span>`;
    let items = [];
    if (slotId === 'KRAKEN_SPOT') {
      items = [
        chip('Funds Query: ON'),
        chip('Orders & Trades: ON'),
        chip('Create/Modify: ON'),
        chip('Cancel/Close: ON'),
        chip('Ledgers: ON'),
        chip('WebSocket: ON'),
        chip('WITHDRAW: PROVEN ABSENT', true),
      ];
    } else if (slotId === 'KRAKEN_US_PERP') {
      items = [chip('Accounts: ON'), chip('Open Orders: ON'), chip('WITHDRAW: PROVEN ABSENT', true)];
    } else if (slotId === 'COINBASE_SPOT') {
      items = [
        chip('Advanced Trade: TRADE'),
        chip('Sig: ' + (perms.authSignatureMode || 'CDP_ED25519_JWT')),
        chip('TRANSFER/WITHDRAW: PROVEN ABSENT', true),
      ];
    } else if (slotId === 'BINANCE_US_SPOT') {
      items = [
        chip('Reading: ' + (perms.enableReading ? 'ON' : 'OFF')),
        chip('Spot Trade: ' + (perms.enableSpotAndMarginTrading ? 'ON' : 'OFF')),
        chip('WITHDRAWALS: OFF (PROVEN ABSENT)', true),
      ];
    } else if (slotId === 'OKX_US_SPOT') {
      items = [
        chip('Scopes: ' + ((perms.scopes || []).join(', ') || perms.permRaw || 'read_only')),
        chip('WITHDRAW: PROVEN ABSENT', true),
      ];
    } else if (slotId === 'GEMINI_SPOT') {
      items = [
        chip('Trader: ' + (perms.isTrader ? 'ON' : 'OFF')),
        chip('Auditor: ' + (perms.isAuditor ? 'ON' : 'OFF')),
        chip('FUND MANAGER (WITHDRAW): OFF', true),
      ];
    } else if (slotId === 'CRYPTOCOM_US_SPOT') {
      items = [
        chip('Balance Read: ON'),
        chip('Open Orders: ON'),
        chip('WITHDRAW GATE: DENIED (PROVEN ABSENT)', true),
      ];
    } else if (slotId === 'BITSTAMP_US_SPOT') {
      items = [
        chip('Balances: ON'),
        chip('Open Orders: ' + (perms.openOrdersReadOk ? 'ON' : 'OFF')),
        chip('WITHDRAW (API0003): PROVEN OFF', true),
      ];
    } else if (slotId === 'GATE_US_SPOT') {
      items = [
        chip('Perms: ' + (perms.permsFormatted || 'spot')),
        chip('WITHDRAW: PROVEN ABSENT', true),
      ];
    }
    return items.length ? `<div style="margin-top:7px;display:flex;flex-wrap:wrap;gap:4px">${items.join('')}</div>` : '';
  }

  function buildUsPlatformPanelHtmlV505(spec) {
    const slotId = spec.slotId;
    const panelTitle = spec.panelTitle;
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
    const isBusy = BOSS_STATE.connectingSlotId === slotId || BOSS_STATE.reverifyingSlotId === slotId;
    const borderCol = isGreen ? 'rgba(46,229,157,0.72)' : 'rgba(255,68,90,0.58)';
    const perms = lamp.permissionsReadBack || null;
    const passphraseInputHtml = spec.hasPassphrase
      ? `<input data-v505-okx-passphrase="${escHtml(slotId)}" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${escHtml(spec.field3Placeholder || 'Passphrase')}" aria-label="${escHtml(panelTitle)} Passphrase" style="flex:1 1 130px;min-height:40px;padding:7px 10px;border-radius:9px;background:#030509;color:#f5f2eb;border:1px solid rgba(245,200,91,0.45);font-size:12.5px">`
      : '';

    return (
      `<div data-v504-kraken-panel="${escHtml(slotId)}" style="padding:11px 12px;border-radius:12px;background:#050810;border:1.5px solid ${borderCol};display:flex;flex-direction:column;justify-content:space-between">` +
      `<div>` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:5px">` +
      `<strong style="font-size:13px;letter-spacing:0.06em;color:#ffe69e">${escHtml(panelTitle)}</strong>` +
      buildKrakenLampBadgeHtml(lamp, false) +
      `</div>` +
      `<div style="font-size:10.3px;color:${isGreen ? '#9ef7cf' : '#ffb3be'};font-weight:700;margin-bottom:4px;word-break:break-word">${escHtml(lamp.lampSummary || '')}</div>` +
      `<div style="font-size:9.8px;color:#9aa7bc;margin-bottom:8px;line-height:1.38">${escHtml(spec.subCaption)}</div>` +
      `</div>` +
      `<div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:stretch">` +
      `<input data-v504-kraken-key="${escHtml(slotId)}" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${escHtml(spec.field1Placeholder)}" aria-label="${escHtml(panelTitle)} ${escHtml(spec.field1Placeholder)}" style="flex:1 1 135px;min-height:40px;padding:7px 10px;border-radius:9px;background:#030509;color:#f5f2eb;border:1px solid rgba(245,200,91,0.45);font-size:12.5px">` +
      `<input data-v504-kraken-secret="${escHtml(slotId)}" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${escHtml(spec.field2Placeholder)}" aria-label="${escHtml(panelTitle)} ${escHtml(spec.field2Placeholder)}" style="flex:1 1 145px;min-height:40px;padding:7px 10px;border-radius:9px;background:#030509;color:#f5f2eb;border:1px solid rgba(245,200,91,0.45);font-size:12.5px">` +
      passphraseInputHtml +
      `<button type="button" data-v504-kraken-connect="${escHtml(slotId)}" onclick="window.connectKrakenPanelV504(this, '${escHtml(slotId)}')" ${isBusy ? 'disabled' : ''} style="min-width:108px;min-height:40px;padding:7px 13px;border-radius:9px;border:1.5px solid #f5c85b;background:linear-gradient(135deg,#ffe394,#d4a644);color:#120d02;font-weight:900;letter-spacing:0.05em;font-size:12px;cursor:pointer">${isBusy ? 'VERIFYING...' : 'CONNECT'}</button>` +
      `</div>` +
      buildVerifiedPermsStripV505(slotId, isGreen, perms) +
      `</div>` +
      `</div>`
    );
  }

  function buildUnifiedBossApiKeyLogHtmlV505() {
    const log = BOSS_STATE.bossApiKeyLog;
    const rows = Array.isArray(log?.rows) ? log.rows : [];
    const keyRows = rows.filter((r) => r.isKeySlot !== false && r.rowKind !== 'NON_KEY_CONNECTION');
    const totalKeySlots = Number(log?.totalKeySlotsCount || log?.totalPlatformsCount || keyRows.length || 10);
    const placedCount = Number(
      log?.placedKeysCount != null ? log.placedKeysCount : keyRows.filter((r) => r.keyPlaced).length
    );
    const greenCount = Number(
      log?.greenVerifiedLampsCount != null
        ? log.greenVerifiedLampsCount
        : keyRows.filter((r) => r.lampState === 'GREEN').length
    );
    const redCount = Number(
      log?.redFailClosedLampsCount != null ? log.redFailClosedLampsCount : totalKeySlots - greenCount
    );
    const dedicatedPanelIds = new Set(US_PLATFORM_PANELS_V505.map((p) => p.slotId));

    const bodyRowsHtml =
      rows.length === 0
        ? `<tr><td colspan="6" style="padding:10px;text-align:center;color:#9aa7bc">Loading Boss API KEY LOG...</td></tr>`
        : rows
            .map((r) => {
              const isNonKeyConn = r.isKeySlot === false || r.rowKind === 'NON_KEY_CONNECTION';
              if (isNonKeyConn) {
                const connStateTxt = String(r.lampState || 'CONNECTED (LIVE QUOTE • PHANTOM SIGN)');
                return (
                  `<tr data-v505-api-key-log-row="${escHtml(r.slotId)}" data-v505-row-kind="NON_KEY_CONNECTION" style="border-bottom:1px solid rgba(255,255,255,0.07);background:rgba(46,229,157,0.04)">` +
                  `<td style="padding:7px 8px;white-space:nowrap"><strong style="color:#ffe69e;font-size:11px">${escHtml(r.platformLabel)}</strong><br><span style="font-size:9.2px;color:#8e9cb2">Streams: ${escHtml((r.streamsServed || []).join(', '))}</span></td>` +
                  `<td style="padding:7px 8px;white-space:nowrap"><span style="display:inline-block;padding:2px 8px;border-radius:6px;background:rgba(46,229,157,0.10);border:1px solid rgba(46,229,157,0.45);color:#9ef7cf;font-size:9.8px;font-weight:800">${escHtml(r.keyPlacedLabel || 'NO KEY SLOT (PHANTOM SIGN)')}</span></td>` +
                  `<td style="padding:7px 8px;font-family:monospace;font-size:10.2px;color:#d6e0f0;white-space:nowrap">&mdash;</td>` +
                  `<td style="padding:7px 8px;font-size:10.2px;color:#c8fbe5;max-width:340px;word-break:break-word">${escHtml(r.permissionsReadBackSummary || '—')}</td>` +
                  `<td style="padding:7px 8px;white-space:nowrap"><span style="display:inline-block;padding:2px 8px;border-radius:6px;border:1px solid rgba(46,229,157,0.72);background:rgba(46,229,157,0.16);color:#2ee59d;font-size:9.6px;font-weight:800">${escHtml(r.withdrawProofStatus || 'NON-CUSTODIAL (0 SERVER KEYS)')}</span></td>` +
                  `<td style="padding:7px 8px;white-space:nowrap"><span data-v505-nonkey-conn-badge="${escHtml(r.slotId)}" style="display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:999px;border:1.5px solid rgba(46,229,157,0.78);background:rgba(46,229,157,0.16);color:#9ef7cf;font-size:9.8px;font-weight:900;letter-spacing:0.03em"><span style="width:8px;height:8px;border-radius:50%;background:#2ee59d;box-shadow:0 0 10px rgba(46,229,157,0.92);display:inline-block"></span><span>${escHtml(connStateTxt)}</span></span></td>` +
                  `</tr>`
                );
              }

              const placed = r.keyPlaced === true;
              const isGreen = r.lampState === 'GREEN';
              const placedBadge = placed
                ? `<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:rgba(46,229,157,0.14);border:1px solid rgba(46,229,157,0.55);color:#9ef7cf;font-size:9.8px;font-weight:800">PLACED</span>`
                : `<span style="display:inline-block;padding:2px 8px;border-radius:6px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.16);color:#9aa7bc;font-size:9.8px;font-weight:700">NOT PLACED</span>`;
              const dateTxt = r.datePlacedUtc
                ? escHtml(String(r.datePlacedUtc).replace(/\.\d{3}Z$/, 'Z'))
                : '—';
              const wdTxt = String(r.withdrawProofStatus || 'NOT VERIFIED');
              const wdOk = wdTxt === 'PROVEN OFF / ABSENT';
              const wdRejected = wdTxt.includes('ENABLED') || wdTxt.includes('UNPROVEN') || wdTxt.includes('FAILED');
              const wdBorder = wdOk
                ? 'rgba(46,229,157,0.72)'
                : wdRejected
                ? 'rgba(255,68,90,0.72)'
                : 'rgba(245,200,91,0.38)';
              const wdBg = wdOk
                ? 'rgba(46,229,157,0.16)'
                : wdRejected
                ? 'rgba(255,68,90,0.14)'
                : 'rgba(245,200,91,0.08)';
              const wdFg = wdOk ? '#2ee59d' : wdRejected ? '#ff8e9b' : '#ffe28a';
              const canReverify = placed && dedicatedPanelIds.has(r.slotId);
              const isReverifying = BOSS_STATE.reverifyingSlotId === r.slotId;
              const reverifyBtn = canReverify
                ? ` <button type="button" onclick="window.reverifyPlacedBossSlotV505('${escHtml(r.slotId)}')" ${isReverifying ? 'disabled' : ''} style="margin-left:6px;padding:2px 7px;border-radius:6px;border:1px solid rgba(245,200,91,0.55);background:rgba(245,200,91,0.12);color:#ffe69e;font-size:9.5px;font-weight:800;cursor:pointer">${isReverifying ? '...' : 'Re-Verify'}</button>`
                : '';

              return (
                `<tr data-v505-api-key-log-row="${escHtml(r.slotId)}" style="border-bottom:1px solid rgba(255,255,255,0.07)">` +
                `<td style="padding:7px 8px;white-space:nowrap"><strong style="color:#ffe69e;font-size:11px">${escHtml(r.platformLabel)}</strong><br><span style="font-size:9.2px;color:#8e9cb2">Streams: ${escHtml((r.streamsServed || []).join(', '))}</span></td>` +
                `<td style="padding:7px 8px;white-space:nowrap">${placedBadge}</td>` +
                `<td style="padding:7px 8px;font-family:monospace;font-size:10.2px;color:#d6e0f0;white-space:nowrap">${dateTxt}</td>` +
                `<td style="padding:7px 8px;font-size:10.2px;color:${isGreen ? '#c8fbe5' : placed ? '#ffd5db' : '#8e9cb2'};max-width:340px;word-break:break-word">${escHtml(r.permissionsReadBackSummary || '—')}</td>` +
                `<td style="padding:7px 8px;white-space:nowrap"><span style="display:inline-block;padding:2px 8px;border-radius:6px;border:1px solid ${wdBorder};background:${wdBg};color:${wdFg};font-size:9.6px;font-weight:800">${escHtml(wdTxt)}</span></td>` +
                `<td style="padding:7px 8px;white-space:nowrap">${buildKrakenLampBadgeHtml({ slotId: r.slotId, lampState: isGreen ? 'GREEN' : 'RED', verifiedLive: isGreen }, true)}${reverifyBtn}</td>` +
                `</tr>`
              );
            })
            .join('');

    return (
      `<div id="bossUnifiedApiKeyLogV505" data-v505-boss-api-key-log="true" style="margin-bottom:12px;padding:11px 12px;border-radius:12px;background:#04070e;border:1.5px solid rgba(245,200,91,0.58)">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">` +
      `<div>` +
      `<strong style="color:#ffe69e;font-size:12.5px;letter-spacing:0.05em">API KEY LOG — ALL US PLATFORMS (BOSS VAULT AUDIT &bull; 0 SECRETS SHOWN &bull; FAIL-CLOSED ON WITHDRAW)</strong>` +
      `<div style="font-size:10px;color:#9aa7bc;margin-top:2px">Every US platform in one list: key placed or not, date placed, live permissions read back, withdraw-proof status, and truth lamp state.</div>` +
      `</div>` +
      `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">` +
      `<span style="padding:3px 9px;border-radius:999px;background:rgba(245,200,91,0.12);border:1px solid rgba(245,200,91,0.5);color:#ffe69e;font-size:10px;font-weight:800">PLACED: ${placedCount}/${totalKeySlots}</span>` +
      `<span style="padding:3px 9px;border-radius:999px;background:rgba(46,229,157,0.14);border:1px solid rgba(46,229,157,0.6);color:#9ef7cf;font-size:10px;font-weight:800">GREEN: ${greenCount}</span>` +
      `<span style="padding:3px 9px;border-radius:999px;background:rgba(255,68,90,0.14);border:1px solid rgba(255,68,90,0.6);color:#ffb3be;font-size:10px;font-weight:800">RED: ${redCount}</span>` +
      `</div>` +
      `</div>` +
      `<div style="overflow-x:auto">` +
      `<table style="width:100%;border-collapse:collapse;text-align:left;font-size:10.5px">` +
      `<thead>` +
      `<tr style="border-bottom:1.5px solid rgba(245,200,91,0.35);color:#ffe69e;font-size:10px;letter-spacing:0.04em;text-transform:uppercase">` +
      `<th style="padding:6px 8px">Platform</th>` +
      `<th style="padding:6px 8px">Key Placed</th>` +
      `<th style="padding:6px 8px">Date Placed (UTC)</th>` +
      `<th style="padding:6px 8px">Permissions Read Back</th>` +
      `<th style="padding:6px 8px">Withdraw-Proof Status</th>` +
      `<th style="padding:6px 8px">Lamp State</th>` +
      `</tr>` +
      `</thead>` +
      `<tbody>${bodyRowsHtml}</tbody>` +
      `</table>` +
      `</div>` +
      `</div>`
    );
  }

  function renderBossUsVenueVaultDeskInsideCard(card) {
    if (!card) return;
    let host = card.querySelector('[data-v503-boss-us-vault-desk]');

    // HARD ACCESS LAW: Signed out, neither the connection panels nor the API KEY LOG exist in the DOM!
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
    const configuredExch = exchSlots.filter((s) => s.configuredDirectly).length;

    const allNinePanelsHtml = US_PLATFORM_PANELS_V505.map((spec) => buildUsPlatformPanelHtmlV505(spec)).join('');

    host.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:9px">` +
      `<strong style="color:#2ee59d;font-size:11.5px">BOSS DESK — US VENUE CONNECTION PANELS &amp; API KEY LOG (AES-256-GCM CHMOD 0600 &bull; 0 PLAINTEXT STORED &bull; FAIL-CLOSED IF WITHDRAW NOT OFF)</strong>` +
      `<span style="font-size:10px;color:#ffe69e;font-weight:700">${configuredExch}/${exchSlots.length || 10} Direct Exchange Keys Placed</span>` +
      `</div>` +
      buildUnifiedBossApiKeyLogHtmlV505() +
      (BOSS_STATE.usVaultMsg
        ? `<div data-v504-boss-vault-feedback="true" style="margin-bottom:10px;padding:8px 11px;border-radius:9px;background:#070b14;border:1px solid ${BOSS_STATE.usVaultMsgIsErr ? 'rgba(255,107,122,0.55)' : 'rgba(46,229,157,0.55)'};font-size:11.2px;font-weight:700;color:${BOSS_STATE.usVaultMsgIsErr ? '#ff8e9b' : '#2ee59d'}">${escHtml(BOSS_STATE.usVaultMsg)}</div>`
        : '') +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(285px,1fr));gap:10px;margin-bottom:10px">` +
      allNinePanelsHtml +
      `</div>` +
      `<details style="padding:8px 10px;border-radius:9px;background:#05070d;border:1px solid rgba(255,255,255,0.1)">` +
      `<summary style="cursor:pointer;font-size:11px;font-weight:700;color:#c9d4e5">Additional US Venue Vault Slots (Coinbase CFM Perp Separate Key &amp; Phantom Public Solana Wallet)</summary>` +
      `<div style="display:flex;flex-wrap:wrap;gap:7px;align-items:stretch;margin-top:8px">` +
      `<select data-v503-slot-select="true" onchange="window.onBossUsSlotSelectChangeV503(this)" style="flex:1 1 200px;min-height:38px;padding:6px 9px;border-radius:8px;background:#05070d;color:#f5f2eb;border:1px solid rgba(245,200,91,0.45);font-size:12px">` +
      `<option value="COINBASE_CFM_PERP">Coinbase CFM Perp-Style Futures (Stream 3 — Separate Key if not unified)</option>` +
      `<option value="PHANTOM_SOLANA_PUBLIC">Phantom Solana Public Wallet Only (Stream 1 Jupiter — 0 Private Keys)</option>` +
      `</select>` +
      `<input data-v503-field1="true" type="password" autocomplete="off" spellcheck="false" placeholder="Coinbase CDP API Key Name" style="flex:1 1 160px;min-height:38px;padding:6px 9px;border-radius:8px;background:#05060a;color:#f5f2eb;border:1px solid rgba(245,200,91,0.4);font-size:12px">` +
      `<input data-v503-field2="true" type="password" autocomplete="off" spellcheck="false" placeholder="Coinbase CDP Private Key / Secret" style="flex:1 1 170px;min-height:38px;padding:6px 9px;border-radius:8px;background:#05060a;color:#f5f2eb;border:1px solid rgba(245,200,91,0.4);font-size:12px">` +
      `<button type="button" onclick="window.saveBossUsVenueSlotV503(this)" style="min-height:38px;padding:6px 12px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe69e;font-weight:800;font-size:11.5px;cursor:pointer">Save Slot</button>` +
      `</div>` +
      `</details>`;

    if (typeof window.__renderBossUnlockedMirrorsV505 === 'function') {
      window.__renderBossUnlockedMirrorsV505();
    }
  }

  window.connectKrakenPanelV504 = async function (btnEl, slotId) {
    const panel = btnEl
      ? btnEl.closest(`[data-v504-kraken-panel="${slotId}"]`)
      : document.querySelector(`[data-v504-kraken-panel="${slotId}"]`);
    if (!panel || BOSS_STATE.connectingSlotId) return;
    const spec = US_PLATFORM_PANELS_V505.find((s) => s.slotId === slotId);
    const pName = spec ? spec.panelTitle : slotId;
    const kEl = panel.querySelector(`[data-v504-kraken-key="${slotId}"]`);
    const sEl = panel.querySelector(`[data-v504-kraken-secret="${slotId}"]`);
    const pEl = panel.querySelector(`[data-v505-okx-passphrase="${slotId}"]`);
    const apiKey = kEl ? String(kEl.value || '').trim() : '';
    const apiSecret = sEl ? String(sEl.value || '').trim() : '';
    const passphrase = pEl ? String(pEl.value || '').trim() : '';

    if (apiKey.length < 8 || apiSecret.length < 10 || (spec?.hasPassphrase && passphrase.length < 4)) {
      BOSS_STATE.usVaultMsg = spec?.hasPassphrase
        ? `Paste API Key, Secret Key, and Passphrase into ${pName} before pressing CONNECT.`
        : `Paste both ${spec?.field1Placeholder || 'API Key'} and ${spec?.field2Placeholder || 'Secret'} into ${pName} before pressing CONNECT.`;
      BOSS_STATE.usVaultMsgIsErr = true;
      renderAllBossCreationCards();
      return;
    }

    BOSS_STATE.connectingSlotId = slotId;
    BOSS_STATE.usVaultMsg = `Encrypting into Boss Vault & running read-only live ${pName} permission + fail-closed no-withdraw check from server IPv4 (0 orders placed)...`;
    BOSS_STATE.usVaultMsgIsErr = false;
    if (kEl) kEl.value = '';
    if (sEl) sEl.value = '';
    if (pEl) pEl.value = '';
    renderAllBossCreationCards();

    try {
      const payload =
        slotId === 'COINBASE_SPOT'
          ? { slotId, apiKeyId: apiKey, secret: apiSecret }
          : slotId === 'OKX_US_SPOT'
          ? { slotId, apiKey, apiSecret, passphrase }
          : { slotId, apiKey, apiSecret };
      const r = await fetch(V500_API + '/api/quant/v505/boss-vault/venue-connect', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const d = await r.json().catch(() => ({}));
      BOSS_STATE.connectingSlotId = '';
      if (d.krakenTruthLamps) BOSS_STATE.krakenTruthLamps = d.krakenTruthLamps;
      if (d.bossApiKeyLog) BOSS_STATE.bossApiKeyLog = d.bossApiKeyLog;
      if (r.ok && d.lampState === 'GREEN') {
        BOSS_STATE.usVaultMsg = `${d.lampSummary} (0 plaintext stored, 0 chars echoed).`;
        BOSS_STATE.usVaultMsgIsErr = false;
      } else {
        BOSS_STATE.usVaultMsg = d.lampSummary || d.message || d.error || `Lamp stayed RED (HTTP ${r.status})`;
        BOSS_STATE.usVaultMsgIsErr = true;
      }
      await refreshBossStatusV500();
      if (typeof window.refreshUsLiveCopyStatusV503 === 'function') window.refreshUsLiveCopyStatusV503(false);
      if (typeof window.refreshAllStreamPaperSwitchesV440 === 'function') window.refreshAllStreamPaperSwitchesV440();
      renderAllBossCreationCards();
    } catch {
      BOSS_STATE.connectingSlotId = '';
      BOSS_STATE.usVaultMsg = `Network error during ${pName} CONNECT verification; lamp remains RED (fail-closed).`;
      BOSS_STATE.usVaultMsgIsErr = true;
      renderAllBossCreationCards();
    }
  };

  window.reverifyPlacedBossSlotV505 = async function (slotId) {
    if (!slotId || BOSS_STATE.reverifyingSlotId) return;
    BOSS_STATE.reverifyingSlotId = slotId;
    BOSS_STATE.usVaultMsg = `Running live read-only server verification for ${slotId} (0 orders placed)...`;
    BOSS_STATE.usVaultMsgIsErr = false;
    renderAllBossCreationCards();
    try {
      const r = await fetch(V500_API + '/api/quant/v505/boss-vault/reverify-venue', {
        method: 'POST',
        credentials: 'include',
        headers: buildAuthHeaders(),
        body: JSON.stringify({ slotId }),
      });
      const d = await r.json().catch(() => ({}));
      BOSS_STATE.reverifyingSlotId = '';
      if (d.krakenTruthLamps) BOSS_STATE.krakenTruthLamps = d.krakenTruthLamps;
      if (d.bossApiKeyLog) BOSS_STATE.bossApiKeyLog = d.bossApiKeyLog;
      BOSS_STATE.usVaultMsg = d.lampSummary || d.error || `Re-verify finished (HTTP ${r.status})`;
      BOSS_STATE.usVaultMsgIsErr = !(r.ok && d.lampState === 'GREEN');
      if (typeof window.refreshUsLiveCopyStatusV503 === 'function') window.refreshUsLiveCopyStatusV503(false);
      renderAllBossCreationCards();
    } catch {
      BOSS_STATE.reverifyingSlotId = '';
      BOSS_STATE.usVaultMsg = `Network error re-verifying ${slotId}; lamp remains fail-closed.`;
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
    } else {
      if (f1) {
        f1.type = 'password';
        f1.placeholder = 'Coinbase CDP API Key Name';
      }
      if (f2) {
        f2.style.display = '';
        f2.placeholder = 'Coinbase CDP Private Key / Secret';
      }
    }
  };

  window.saveBossUsVenueSlotV503 = async function (btnEl) {
    const desk = btnEl
      ? btnEl.closest('[data-v503-boss-us-vault-desk]')
      : document.querySelector('[data-v503-boss-us-vault-desk]');
    if (!desk) return;
    const slotId = desk.querySelector('[data-v503-slot-select]')?.value || 'COINBASE_CFM_PERP';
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
      const r = await fetch(V500_API + '/api/quant/v505/boss-vault/us-venue-slot', {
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
        if (d.bossApiKeyLog) BOSS_STATE.bossApiKeyLog = d.bossApiKeyLog;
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
      const r = await fetch(V500_API + '/api/quant/v505/boss-vault/us-venue-handshake', {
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
        if (typeof window.refreshUsLiveCopyStatusV503 === 'function') window.refreshUsLiveCopyStatusV503(false);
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
      const r = await fetch(V500_API + '/api/quant/v505/boss-vault/us-fire-live-trade', {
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
      const r = await fetch(V500_API + '/api/quant/v505/auth/boss-status', {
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
      BOSS_STATE.bossApiKeyLog = d.sessionAuthenticatedAsBoss ? d.bossApiKeyLog || null : null;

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
      ? V500_API + '/api/quant/v505/auth/boss-first-create'
      : V500_API + '/api/quant/v505/auth/boss-verify';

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
          ? 'Boss secret password created (210,000-round salted PBKDF2-SHA256, 0 plaintext stored). Boss connection desk & API KEY LOG unlocked.'
          : 'Boss verified. All 9 US platform panels and the API KEY LOG are now unlocked.',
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
      await fetch(V500_API + '/api/quant/v505/auth/logout', {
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
    BOSS_STATE.bossApiKeyLog = null;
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
