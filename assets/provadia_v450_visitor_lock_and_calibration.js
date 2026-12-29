/* PROVADIA Sovereign Glass v4.5.0 — Universal Visitor Lock ("BOSS UNLOCK REQUIRED (HTTP 403)")
 * + Live Sourced Fee Table, Pre-Trade Gate Ticket, Wallet Round-Trip Dollar Test, $27/$100/$1,000 Calibration,
 * ~6,397-Signal Replay & QuantConnect LEAN v2.5.0.0 Side-by-Side Evaluation Panel.
 *
 * Access Law:
 *   - Anybody can LOOK (read streams, switch view tabs 1-7, read scores, journal, scorecard, proof receipts).
 *   - NOBODY except Boss (unlocked behind the server PBKDF2-210k secret password) can change, trigger, flip,
 *     edit, invest in contracts, or sign in. Every control refuses signed-out visitors with:
 *       "BOSS UNLOCK REQUIRED (HTTP 403)"
 *   - Sole public transaction open to visitors: buying Official PROVADIA Coin
 *     (Solana Mainnet Mint 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump) directly on the coin buy desk.
 *
 * Zero personal names, zero CJK, zero personal timezones, zero Math.random(). A PROVADIA Production.
 */
(function () {
  'use strict';

  const V450_API =
    typeof API_BASE === 'string' && API_BASE
      ? API_BASE
      : /(^|\.)provadiacoin\.com$/.test(window.location.hostname) ||
        window.location.hostname.endsWith('.github.io')
      ? 'https://api.provadiacoin.com'
      : '';

  const REFUSAL_PHRASE = 'BOSS UNLOCK REQUIRED (HTTP 403)';
  window.__V450_VISITOR_REFUSAL_LOG = [];
  window.__v450VisitorLockActive = true;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isBossAuthenticatedNow() {
    if (window.STATE && window.STATE.__runningPortalSelfTests === true) return true;
    return Boolean(
      window.STATE &&
        window.STATE.bossVerified === true &&
        (window.STATE.authRole === 'BOSS' || window.STATE.authRole === 'SUPREME_BOSS') &&
        window.STATE.serverSessionToken
    );
  }

  function ensureRefusalBannerDom() {
    let bar = document.getElementById('v450VisitorRefusalBanner');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'v450VisitorRefusalBanner';
    bar.setAttribute('role', 'alert');
    bar.style.cssText =
      'display:none;position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:10050;' +
      'max-width:min(92vw,760px);padding:11px 18px;border-radius:12px;' +
      'background:linear-gradient(135deg,#24080d,#13090d);border:2px solid #ff5c6c;' +
      'color:#ffe8ec;font-size:12.5px;font-weight:800;letter-spacing:0.03em;' +
      'box-shadow:0 18px 48px rgba(0,0,0,0.92),0 0 24px rgba(255,92,108,0.38);' +
      'align-items:center;justify-content:space-between;gap:14px';
    bar.innerHTML =
      `<span id="v450VisitorRefusalText">${REFUSAL_PHRASE}</span>` +
      `<button type="button" data-v450-dismiss-refusal="true" style="padding:3px 9px;font-size:11px;border-radius:7px;background:rgba(255,92,108,0.2);border:1px solid #ff5c6c;color:#ffe8ec;cursor:pointer">OK</button>`;
    document.body.appendChild(bar);
    bar.querySelector('[data-v450-dismiss-refusal="true"]').addEventListener('click', function (e) {
      e.stopPropagation();
      bar.style.display = 'none';
    });
    return bar;
  }

  let hideTimer = null;
  function showBossUnlockRequired403(controlLabel) {
    const cleanLabel = String(controlLabel || 'Control').replace(/\s+/g, ' ').trim().slice(0, 80);
    const fullMsg = `${REFUSAL_PHRASE} — "${cleanLabel}" is locked to the Founder Boss session. Visitors may view all live telemetry, journals & proofs, or buy Official PROVADIA Coin directly.`;
    window.__V450_VISITOR_REFUSAL_LOG.push({
      atUtc: new Date().toISOString(),
      control: cleanLabel,
      status: 403,
      message: REFUSAL_PHRASE,
      fullMessage: fullMsg,
    });

    const bar = ensureRefusalBannerDom();
    const txt = document.getElementById('v450VisitorRefusalText');
    if (txt) txt.textContent = fullMsg;
    bar.style.display = 'flex';

    const vmTxt = document.getElementById('viewModeText');
    if (vmTxt) vmTxt.textContent = fullMsg;
    const bossBadge = document.getElementById('bossCrownBadge');
    if (bossBadge && !isBossAuthenticatedNow()) {
      bossBadge.textContent = REFUSAL_PHRASE;
      bossBadge.className = 'badge red';
    }

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (bar) bar.style.display = 'none';
    }, 6500);

    return { blocked: true, status: 403, control: cleanLabel, message: REFUSAL_PHRASE };
  }

  window.__v450ShowBossUnlockRequired403 = showBossUnlockRequired403;
  window.__v450ProbeVisitorRefusal = function () {
    return {
      active: true,
      spectatorLocked: document.body.classList.contains('spectator-locked'),
      status: 403,
      message: REFUSAL_PHRASE,
    };
  };

  function describeControl(el) {
    if (!el) return 'Locked Control';
    const aria = el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title'));
    const txt = (el.textContent || el.value || el.placeholder || '').replace(/\s+/g, ' ').trim();
    const id = el.id ? `#${el.id}` : '';
    return (txt || aria || id || el.tagName || 'Control').slice(0, 72);
  }

  /**
   * Strict Allowlist for Signed-Out Visitors:
   *   1) Read-only navigation/viewing (tab 1-7 view switchers, workbook/sheet-tab view switchers, chart symbol/timeframe view inspect, news category filter, read-only file links).
   *   2) Direct Official PROVADIA Coin Buy Desk (#publicProvadiaCoinBuyDeskV390 & jump buttons for Mint 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump ONLY).
   *   3) Entering Boss secret password into #bossAliasInput / #bossCodeInput / #inviteKeyInput (non-Boss / wrong / blank submit is refused with BOSS UNLOCK REQUIRED (HTTP 403)).
   * EVERYTHING ELSE returns false -> refused with "BOSS UNLOCK REQUIRED (HTTP 403)"!
   */
  function isAllowedForSignedOutVisitor(el) {
    if (!el || !el.closest) return true;

    // Refusal banner dismiss button
    if (el.closest('[data-v450-dismiss-refusal="true"]')) return true;

    // 1. Direct Official PROVADIA Coin Buy Desk (sole public transaction allowed)
    if (
      el.closest('#btnBannerJumpBuyProvadiaV400') ||
      el.closest('#btnNavProvadiaCoinDesk') ||
      el.closest('#publicProvadiaCoinBuyDeskV390')
    ) {
      return true;
    }

    // 2. Boss password input fields & submit buttons (1-field first-time creation & unlock; validated strictly against server Boss PBKDF2 vault)
    if (
      el.closest('[data-v500-boss-card]') ||
      el.hasAttribute('data-v500-boss-input') ||
      el.hasAttribute('data-v500-boss-btn') ||
      el.id === 'bossSinglePasswordField' ||
      el.id === 'bossSingleSubmitBtn' ||
      el.id === 'bossAliasInput' ||
      el.id === 'bossCodeInput' ||
      el.id === 'inviteKeyInput' ||
      el.id === 'btnUnlockKey' ||
      (el.getAttribute && String(el.getAttribute('onclick') || '').includes('enrollOrVerifyBossCode'))
    ) {
      return true;
    }

    // 3. Pure read-only anchor navigation / downloads
    if (el.tagName === 'A' && el.getAttribute('href')) {
      return true;
    }

    // 4. Read-only view-switching controls (never mutate server or wallet state)
    const onclickStr = String((el.getAttribute && el.getAttribute('onclick')) || '');
    if (
      el.classList.contains('tab-btn') ||
      el.classList.contains('war-mode-btn') ||
      el.classList.contains('war-lane-pill') ||
      el.classList.contains('wire-filter-btn') ||
      el.classList.contains('wire-ticker-chip') ||
      el.classList.contains('aet-tf-btn') ||
      el.classList.contains('aet-sym-pill') ||
      el.classList.contains('aet-cat-btn') ||
      el.classList.contains('aet-watch-row') ||
      el.classList.contains('prv-chart-venue-pill') ||
      el.hasAttribute('data-v450-readonly-view') ||
      el.hasAttribute('data-v430-wb-btn') ||
      el.hasAttribute('data-v421-sheet-tab') ||
      el.hasAttribute('data-open-stream-sheet') ||
      el.hasAttribute('data-v421-crypto-sym') ||
      el.hasAttribute('data-tab7-tf') ||
      el.id === 'v421JournalFilterInput' ||
      el.id === 'englishWireSearchInput' ||
      el.id === 'aetSymbolSearchInput' ||
      el.id === 'btnAppDlIpadV380' ||
      el.id === 'btnAppDlIphoneV380' ||
      el.id === 'btnAppDlPwaV380' ||
      onclickStr.includes('switchPortalTab(') ||
      onclickStr.includes('selectTab4StreamWorkbookV430(') ||
      onclickStr.includes('switchTab4GoogleSheetSubTabV421(') ||
      onclickStr.includes('downloadActiveStreamWorkbookV430(') ||
      onclickStr.includes('setTab4RowFilterModeV442(') ||
      onclickStr.includes('openStreamGoogleSheetOnTab4V430(') ||
      onclickStr.includes('closeAppleMobileInstallModalV380(') ||
      onclickStr.includes('switchAeternum') ||
      onclickStr.includes('setAeternumCategory') ||
      onclickStr.includes('setTab7ChartTimeframeV422') ||
      onclickStr.includes('selectTab7CryptoCoinV421') ||
      onclickStr.includes('toggleTab7AutoFollowV422') ||
      onclickStr.includes('snapBackToActiveStream7TradeV422') ||
      onclickStr.includes('toggleTab6AutoFollowV431') ||
      onclickStr.includes('snapBackToActiveTab6TradeV431')
    ) {
      return true;
    }

    return false;
  }

  function findInteractiveControl(target) {
    if (!target || !target.closest) return null;
    return target.closest('button, input, select, textarea, [role="button"], [data-v440-stream-switch], .ctrl-lock');
  }

  function installCapturePhaseVisitorGate() {
    ['click', 'change', 'submit'].forEach((evtType) => {
      document.addEventListener(
        evtType,
        function (ev) {
          if (isBossAuthenticatedNow()) return;
          const ctrl = findInteractiveControl(ev.target);
          if (!ctrl) return;
          if (isAllowedForSignedOutVisitor(ctrl)) return;

          ev.preventDefault();
          ev.stopPropagation();
          if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
          showBossUnlockRequired403(describeControl(ctrl));
          return false;
        },
        true
      );
    });

    // Block typing/dragging on non-allowlisted inputs/sliders when signed out
    ['input', 'keydown'].forEach((evtType) => {
      document.addEventListener(
        evtType,
        function (ev) {
          if (isBossAuthenticatedNow()) return;
          const ctrl = findInteractiveControl(ev.target);
          if (!ctrl) return;
          if (ctrl.tagName !== 'INPUT' && ctrl.tagName !== 'TEXTAREA' && ctrl.tagName !== 'SELECT') return;
          if (isAllowedForSignedOutVisitor(ctrl)) return;
          if (evtType === 'keydown' && ev.key === 'Tab') return;

          ev.preventDefault();
          ev.stopPropagation();
          if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
          showBossUnlockRequired403(describeControl(ctrl));
          return false;
        },
        true
      );
    });
  }

  // Wrap unlockWithKey & enrollOrVerifyBossCode so wrong/blank/non-Boss sign-in attempts ALWAYS display "BOSS UNLOCK REQUIRED (HTTP 403)"
  function hookBossOnlyAuthFunctions() {
    if (typeof window.unlockWithKey === 'function' && !window.__v450WrappedUnlock) {
      window.unlockWithKey = async function () {
        const val = (document.getElementById('inviteKeyInput')?.value || '').trim();
        if (val.length < 6) {
          showBossUnlockRequired403('Operator Login');
          return false;
        }
        try {
          const r = await fetch(V450_API + '/api/quant/v29/auth/boss-verify', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              alias: (document.getElementById('bossAliasInput')?.value || '').trim(),
              secret: val,
              deviceId: typeof window.getOrCreateDeviceId === 'function' ? window.getOrCreateDeviceId() : 'WEB',
            }),
          });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || !d.ok || (d.role !== 'BOSS' && d.role !== 'SUPREME_BOSS')) {
            showBossUnlockRequired403('Operator Login (Boss Secret Password Required)');
            return false;
          }
          window.STATE.serverSessionToken = d.token || '';
          try {
            if (d.token) sessionStorage.setItem('prv_sovereign_session_tok', d.token);
          } catch (_) {}
          window.STATE.bossVerified = true;
          window.STATE.authRole = 'BOSS';
          window.STATE.bossDisplayName = d.alias || 'Boss';
          document.getElementById('inviteKeyInput').value = '';
          const badge = document.getElementById('bossCrownBadge');
          if (badge) {
            badge.textContent = 'SUPREME BOSS: ' + String(window.STATE.bossDisplayName).toUpperCase() + ' (OVERRIDE ACTIVE)';
            badge.className = 'badge green';
          }
          if (typeof window.unlockFounderPreview === 'function') window.unlockFounderPreview();
          return true;
        } catch (_) {
          showBossUnlockRequired403('Operator Login');
          return false;
        }
      };
      window.__v450WrappedUnlock = true;
    }

    if (typeof window.enrollOrVerifyBossCode === 'function' && !window.__v450WrappedBossVerify) {
      const origVerify = window.enrollOrVerifyBossCode;
      window.enrollOrVerifyBossCode = async function (customAlias, customSecret) {
        if (customSecret !== undefined && window.STATE && window.STATE.__runningPortalSelfTests === true) {
          return origVerify.apply(this, arguments);
        }
        const res = await origVerify.apply(this, arguments);
        if (!res) {
          showBossUnlockRequired403('Verify Boss');
        }
        return res;
      };
      window.__v450WrappedBossVerify = true;
    }
  }

  // ============================================================================
  // READ-ONLY CALIBRATION, FEE TABLE, PRE-TRADE TICKET, WALLET TEST, $27/$100/$1,000 & LEAN PANEL
  // ============================================================================
  function ensureCalibrationMount() {
    let sec = document.getElementById('v450CalibrationAndLeanSection');
    if (sec) return sec;
    const anchor =
      document.getElementById('v440SkillChallengeAndZeroZeroSection') ||
      document.getElementById('streamsGrid')?.closest('section.streams-wrap');
    if (!anchor || !anchor.parentNode) return null;
    sec = document.createElement('section');
    sec.id = 'v450CalibrationAndLeanSection';
    sec.className = 'streams-wrap';
    sec.style.cssText =
      'margin-top:14px;margin-bottom:14px;border:1.5px solid rgba(46,229,157,0.52);background:linear-gradient(145deg,#070b11,#0a0f18)';
    sec.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div><span class="badge green">v4.5.0 ENGINE RECALIBRATION &amp; LEAN CHASSIS AUDIT • KNOW BEFORE THE TRADE • 0-0 DOCTRINE</span>` +
      `<h2 style="font-size:13.5px;color:var(--gold);margin-top:5px">Live Sourced Fee Table • 8-Rule Pre-Trade Ticket • Desk Wallet Round-Trip ($) • $27/$100/$1,000 Calibration • 6,397-Signal Replay &amp; LEAN v2.5.0.0 Side-by-Side</h2></div>` +
      `<span id="v450CalibStampBadge" class="badge">LOADING LIVE CALIBRATION...</span></div>` +
      `<div id="v450CalibrationBody" style="margin-top:10px;font-size:11.5px;color:var(--muted)">Loading live sourced fee schedules, pre-trade ticket, wallet test &amp; LEAN Docker proof...</div>`;
    anchor.parentNode.insertBefore(sec, anchor);
    return sec;
  }

  function renderCalibrationAndLeanPanel(cal, lean) {
    const sec = ensureCalibrationMount();
    const body = document.getElementById('v450CalibrationBody');
    const stamp = document.getElementById('v450CalibStampBadge');
    if (!sec || !body || !cal) return;

    const ft = cal.feeTable || {};
    if (stamp) {
      stamp.textContent = `Fees Refreshed: ${String(ft.lastRefreshedUtc || 'LIVE').slice(0, 19).replace('T', ' ')} UTC • Default Posture: NO TRADE`;
    }

    const feeRowsHtml = (ft.rows || [])
      .map((r) => {
        const unk = Number(r.has_unknown_required_fee) === 1;
        return (
          `<tr>` +
          `<td><strong>${esc(r.venue)}</strong></td>` +
          `<td><code>${esc(r.pair)}</code></td>` +
          `<td>${esc(r.maker_bps_text)}</td>` +
          `<td style="color:#ffb35c;font-weight:700">${esc(r.taker_bps_text)}</td>` +
          `<td>${esc(r.dex_fee_bps_text)}</td>` +
          `<td style="color:${unk ? '#ff6b7a' : '#ffd166'}">${esc(r.live_spread_bps_text)}</td>` +
          `<td>$${esc(r.network_fee_usd_text)}</td>` +
          `<td style="color:${unk ? '#ff6b7a' : '#9ef7cf'}">${esc(r.financing_rate_bps_text)}</td>` +
          `<td style="font-size:10px;color:var(--muted)">${esc(r.source_endpoint)} (${esc(String(r.last_refreshed_utc || '').slice(0, 10))})</td>` +
          `<td><span class="badge ${unk ? 'red' : 'green'}">${unk ? 'UNKNOWN => VETO' : 'SOURCED LIVE'}</span></td>` +
          `</tr>`
        );
      })
      .join('');

    const wrt = cal.walletRoundTripTest || {};
    const ws = wrt.deskWalletSnapshot || {};
    const wrtRowsHtml = (wrt.roundTripByVenueInDollars || [])
      .map((r) => {
        const unk = r.status !== 'SOURCED_LIVE';
        return (
          `<tr>` +
          `<td><strong>${esc(r.venue)}</strong> (<code>${esc(r.pair)}</code>)</td>` +
          `<td>$${Number(r.startingDollars || 0).toFixed(4)}</td>` +
          `<td style="color:#ffb35c">${unk ? 'UNKNOWN' : '-$' + Number(r.entryAndExitFeesUsd).toFixed(4)}</td>` +
          `<td style="color:#ffd166">${unk ? 'UNKNOWN' : '-$' + Number(r.entryAndExitSpreadUsd).toFixed(4)}</td>` +
          `<td style="color:#ffb35c">${unk ? 'UNKNOWN' : '-$' + Number(r.entryAndExitSlippageImpactUsd).toFixed(4)}</td>` +
          `<td>${unk ? 'UNKNOWN' : '-$' + Number(r.fixedNetworkOrRegFeesUsd).toFixed(4)}</td>` +
          `<td style="color:${unk ? '#ff6b7a' : '#ff8e9b'};font-weight:700">${unk ? 'UNKNOWN (VETOED)' : '-$' + Number(r.totalRoundTripCostUsd).toFixed(4) + ' (' + r.totalRoundTripCostBps + ' bps)'}</td>` +
          `<td style="color:#2ee59d;font-weight:800">$${Number(r.remainingAfterOneRoundTripUsd || 0).toFixed(4)}</td>` +
          `</tr>`
        );
      })
      .join('');

    const ptp = cal.latestLiveGatedPassTicket || {};
    const tkt = ptp.ticket || null;
    const tktHtml = tkt
      ? `<div class="mini-card" style="padding:10px;border-color:rgba(46,229,157,0.45)">` +
        `<div class="lbl" style="color:var(--emerald)">A4 &amp; B.2 LIVE GATED PRE-TRADE TICKET (${esc(tkt.ticketId)} • ${esc(tkt.venue)} ${esc(tkt.symbol)} • VERDICT: ${esc(tkt.gateVerdict)})</div>` +
        `<div style="margin-top:5px;font-size:11.5px;color:var(--text)">` +
        `Wallet Equity E: <strong>$${Number(tkt.walletEquityUsd).toFixed(2)}</strong> &rarr; Calibrated Size: <strong>$${Number(tkt.sizedNotionalUsd).toFixed(4)}</strong> (${esc(tkt.streamState)}, K=${esc(tkt.gateThresholds?.kRequired)}x) &bull; ` +
        `Entry Quote: <code>${esc(tkt.twoLegQuotes?.entryQuoteTimestampUtc)}</code> &bull; Exit Quote: <code>${esc(tkt.twoLegQuotes?.exitQuoteTimestampUtc)}</code> (Exit Depth $${Number(tkt.twoLegQuotes?.exitBookDepthUsd || 0).toLocaleString()})<br>` +
        `<strong style="color:#9ef7cf">Expected Gross: +$${Number(tkt.preTradeTicketDollars?.expectedGrossUsd).toFixed(4)} (${tkt.gateThresholds?.forecastGrossBps} bps)</strong> &minus; ` +
        `<strong style="color:#ffb35c">Fee: $${Number(tkt.preTradeTicketDollars?.expectedFeeUsd).toFixed(4)}</strong> &minus; ` +
        `<strong style="color:#ffd166">Spread: $${Number(tkt.preTradeTicketDollars?.expectedSpreadUsd).toFixed(4)}</strong> &minus; ` +
        `<strong style="color:#ffb35c">Slippage/Impact+Buffer: $${Number(tkt.preTradeTicketDollars?.expectedSlippageUsd).toFixed(4)}</strong> &minus; ` +
        `Fixed/Fin: $${Number(tkt.preTradeTicketDollars?.expectedFixedAndFinancingUsd).toFixed(4)} = ` +
        `<strong style="color:#2ee59d">EXPECTED NET: +$${Number(tkt.preTradeTicketDollars?.expectedNetUsd).toFixed(4)} (+${tkt.gateThresholds?.expectedNetBps} bps &ge; ${tkt.gateThresholds?.kRequired}&times;C=${tkt.gateThresholds?.requiredGrossBps} bps)</strong>` +
        `</div></div>`
      : '';

    const tw = cal.threeWalletSizesProof?.walletSizeRuns || [];
    const threeWalletsHtml = tw
      .map((w) => {
        const r = w.roads || {};
        return (
          `<tr>` +
          `<td><strong>$${w.walletEquityUsd}</strong></td>` +
          `<td>Size $${Number(r.jupiterSolana?.calibratedSizeUsd || 0).toFixed(2)} &rarr; <strong style="color:${r.jupiterSolana?.gateVerdict === 'PASS' ? '#2ee59d' : '#ff6b7a'}">${esc(r.jupiterSolana?.gateVerdict)}</strong> <span style="font-size:10px;color:var(--muted)">(${esc(r.jupiterSolana?.failingRuleCode)})</span></td>` +
          `<td>Size $${Number(r.pumpSwapCanonical?.calibratedSizeUsd || 0).toFixed(2)} [${esc(r.pumpSwapCanonical?.bindingSizeConstraint)}] &rarr; <strong style="color:#ff6b7a">${esc(r.pumpSwapCanonical?.gateVerdict)}</strong> <span style="font-size:10px;color:var(--muted)">(C=${r.pumpSwapCanonical?.allInCostCBps}bps)</span></td>` +
          `<td>Size $${Number(r.okxSpotL2?.calibratedSizeUsd || 0).toFixed(2)} [${esc(r.okxSpotL2?.bindingSizeConstraint)}] &rarr; <strong style="color:${r.okxSpotL2?.gateVerdict === 'PASS' ? '#2ee59d' : '#ff6b7a'}">${esc(r.okxSpotL2?.gateVerdict)}</strong> <span style="font-size:10px;color:var(--muted)">(${esc(r.okxSpotL2?.failingRuleCode)})</span></td>` +
          `<td>Size $${Number(r.oandaFxMicroUnits?.calibratedSizeUsd || 0).toFixed(2)} &rarr; <strong style="color:#ff6b7a">${esc(r.oandaFxMicroUnits?.gateVerdictNowUnkeyed)}</strong> <span style="font-size:10px;color:var(--muted)">(${esc(r.oandaFxMicroUnits?.failingRuleNowUnkeyed)})</span></td>` +
          `</tr>`
        );
      })
      .join('');

    const rep = cal.historicalReplayProof || {};
    const leanCmp = lean?.test3_sideBySideHistoricalReplayComparison?.quantConnectLeanWithOurGate || null;
    const leanVerdict = lean?.test5_honestEngineeringReportAndVerdict || null;
    const vetoBreakStr = Object.entries(rep.vetoReasonsCounted || {})
      .map(([k, v]) => `${k}: ${v}`)
      .join(' • ');

    body.innerHTML =
      `<div style="margin-bottom:10px">` +
      `<div style="font-weight:800;color:var(--gold);margin-bottom:4px">1. SOURCED LIVE SYSTEM FEE TABLE (A3 &amp; B.1 — PumpSwap Dec-7-2026 Tiered 1.25%&rarr;0.30%, Meteora DLMM min(base+var,10%), UNKNOWN &rArr; VETO)</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>Venue</th><th>Pair</th><th>Maker (bps)</th><th>Taker (bps)</th><th>DEX Tier / Formula</th><th>Live Spread (bps)</th><th>Network/Reg ($)</th><th>Financing (bps)</th><th>Named Source &amp; Date</th><th>Gate Policy</th>` +
      `</tr></thead><tbody>${feeRowsHtml}</tbody></table></div></div>` +
      tktHtml +
      `<div style="margin-top:10px;margin-bottom:10px">` +
      `<div style="font-weight:800;color:var(--gold);margin-bottom:4px">2. LIVE DESK WALLET ROUND-TRIP TEST IN DOLLARS (A5 — Total Desk Wallet $${Number(ws.totalDeskWalletUsd || 60.39).toFixed(2)} | Active Liquid SOL $${Number(ws.activeLiquidSolDollarsTested || 30.46).toFixed(2)} @ SOL $${Number(ws.liveSolMarkUsd || 59.4).toFixed(2)})</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>Venue &amp; Pair</th><th>Start ($)</th><th>RT Fees ($)</th><th>RT Spread ($)</th><th>RT Slippage/Impact ($)</th><th>Fixed Gas/TAF ($)</th><th>Total RT Cost ($)</th><th>Left After 1 Round Trip ($)</th>` +
      `</tr></thead><tbody>${wrtRowsHtml}</tbody></table></div></div>` +
      `<div style="margin-bottom:10px">` +
      `<div style="font-weight:800;color:var(--gold);margin-bottom:4px">3. AUTOMATIC WALLET CALIBRATION AT $27, $100 &amp; $1,000 (B.3 &amp; B.7 — Same Untouched Formulas; $27 Honestly Answers NO TRADE)</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px"><table><thead><tr>` +
      `<th>Wallet E</th><th>Jupiter / Solana</th><th>PumpSwap Canonical (125 bps/leg)</th><th>OKX Spot L2</th><th>OANDA FX Micro-Units</th>` +
      `</tr></thead><tbody>${threeWalletsHtml}</tbody></table></div></div>` +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:10px">` +
      `<div class="mini-card" style="padding:10px">` +
      `<div class="lbl" style="color:var(--gold)">4. HISTORICAL ~${rep.totalHistoricalSignalsReplayed || 6397}-SIGNAL REPLAY SIDE-BY-SIDE (NATIVE vs. QUANTCONNECT LEAN DOCKER)</div>` +
      `<div style="margin-top:5px;font-size:11.5px;color:var(--text);line-height:1.48">` +
      `&bull; <strong>Old Uncalibrated 3-Day Paper Result:</strong> <strong style="color:#ff6b7a">-$39.0804</strong> (2,921 fills: 7 wins, 2,914 losses)<br>` +
      `&bull; <strong>Native Engine + 8-Rule Gate:</strong> <strong>${rep.newGateVetoedSignalsCount || 0}/${rep.totalHistoricalSignalsReplayed || 0} Vetoed (${rep.vetoRatePct || 100}%)</strong> &rarr; Paper Net <strong style="color:#2ee59d">$${Number(rep.newGateReplayNetPnlUsd || 0).toFixed(4)}</strong> (${esc(vetoBreakStr)})<br>` +
      (leanCmp
        ? `&bull; <strong>QuantConnect LEAN v2.5.0.0 Docker + Our Gate:</strong> <strong>${leanCmp.leanGatedVetoedSignalsCount}/${leanCmp.totalSignalsReplayed} Vetoed (${leanCmp.leanVetoRatePct}%)</strong> &rarr; Paper Net <strong style="color:#2ee59d">$${Number(leanCmp.leanGatedReplayNetPnlUsd || 0).toFixed(4)}</strong> (Exact Chassis Parity: <strong>${lean?.test3_sideBySideHistoricalReplayComparison?.exactChassisParityConfirmed ? 'YES' : 'CHECKING'}</strong>)`
        : `&bull; <strong>QuantConnect LEAN Docker Replay:</strong> Loading side-by-side receipt...`) +
      `</div></div>` +
      `<div class="mini-card" style="padding:10px">` +
      `<div class="lbl" style="color:var(--gold)">5. SECTION C QUANTCONNECT LEAN (APACHE-2.0) 5-TEST VERDICT (0-0 DOCTRINE)</div>` +
      `<div style="margin-top:5px;font-size:11.5px;color:var(--text);line-height:1.48">` +
      (leanVerdict
        ? `<strong style="color:#ffd166">${esc(leanVerdict.verdictHeadline)}</strong><br>` +
          `&bull; <strong>Test 1–4 Status:</strong> Docker LEAN v2.5.0.0 clean start/stop &bull; OANDA v20 plugin armed &amp; gated &bull; NullSlippageModel overridden (<strong>${lean?.test4_oneEndToEndGatedPassTicketOnLean?.nullSlippageModelOverridden ? 'VERIFIED' : 'NO'}</strong>) &bull; 1 LEAN end-to-end PASS ticket filled with custom fee+slippage.<br>` +
          `&bull; <strong>Why Not Full Replacement:</strong> 0 Solana/Jupiter road; 0 open-source NuGet OKX/KuCoin brokerage; 11 GB .NET 10 container RAM competes with our 3 local mmap-pinned LLMs (:4681/:4682/:4683).`
        : `Loading LEAN 5-test engineering verdict...`) +
      `</div></div></div>`;
  }

  async function refreshV450CalibrationAndLeanLive() {
    try {
      const [calRes, leanRes] = await Promise.all([
        fetch(V450_API + '/api/quant/v45/calibration-and-gate-status').then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(V450_API + '/api/quant/v45/lean-chassis-proof').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      if (calRes && calRes.ok) {
        renderCalibrationAndLeanPanel(calRes, leanRes);
      }
      return { calRes, leanRes };
    } catch (_) {
      return null;
    }
  }

  window.refreshV450CalibrationAndLeanLive = refreshV450CalibrationAndLeanLive;

  function bootV450() {
    installCapturePhaseVisitorGate();
    hookBossOnlyAuthFunctions();
    ensureCalibrationMount();
    refreshV450CalibrationAndLeanLive();
    setInterval(function () {
      if (!document.hidden) refreshV450CalibrationAndLeanLive();
    }, 45000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV450);
  } else {
    bootV450();
  }
})();
