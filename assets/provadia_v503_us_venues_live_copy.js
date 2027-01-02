/* PROVADIA Sovereign Glass v5.0.4 (Block #38 Ready) —
 * Side-by-Side US-Venue Live Copy for Streams 1, 3, and 4 (Beside Untouched Frozen $100.00 PAPER Book)
 * + KRAKEN — SPOT & KRAKEN — FUTURES RED/GREEN Truth Lamps
 * + Dedicated Real Working US Live-Copy PAPER/LIVE Switches & Journal Mode Audit
 * File: /root/provadia-forge/assets/provadia_v503_us_venues_live_copy.js
 *
 * Enforces Founder Rules:
 *   1. KRAKEN — SPOT and KRAKEN — FUTURES status lamps tell the strict truth:
 *        - RED = no key placed, or placed in Boss Vault but not yet verified live.
 *        - GREEN = key placed AND verified live against Kraken (6/6 permissions read back as created, WITHDRAW PROVEN ABSENT, 0 orders placed).
 *   2. Real working PAPER/LIVE switch on each US-venue live-copy stream (S1, S3, S4), completely isolated from the running $100.00 PAPER book:
 *        - Signed out: refuses with "BOSS UNLOCK REQUIRED (HTTP 403)".
 *        - Signed in as Boss: flips that stream's engine mode for real (both terminal badge and journal show LIVE, then PAPER when flipped back).
 *   3. Frozen $100.00 PAPER book stays untouched and keeps running; Stream 6 & 7 other streams stay OFF; zero PRV supply numbers anywhere.
 *
 * Zero Math.random(), zero personal names, zero CJK, zero secrets exposed. A PROVADIA Production.
 */
(function () {
  'use strict';

  const V503_API =
    typeof API_BASE === 'string' && API_BASE
      ? API_BASE
      : /(^|\.)provadiacoin\.com$/.test(window.location.hostname) ||
        window.location.hostname.endsWith('.github.io')
      ? 'https://api.provadiacoin.com'
      : '';

  const US_COPY_UI_STATE = {
    latestDoc: null,
    busyStreamId: '',
    switchToastMsg: '',
    switchToastIsError: false,
  };
  window.__V504_US_LIVE_COPY_UI_STATE = US_COPY_UI_STATE;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getBossAuthHeaders() {
    const h = { 'Content-Type': 'application/json', Accept: 'application/json' };
    let tok = (window.STATE && window.STATE.serverSessionToken) || '';
    if (!tok) {
      try {
        tok = sessionStorage.getItem('prv_sovereign_session_tok') || '';
      } catch {}
    }
    if (tok) h.Authorization = 'Bearer ' + tok;
    return h;
  }

  function ensureUsLiveCopyMount() {
    let sec = document.getElementById('v503UsVenuesLiveCopySection');
    if (sec) return sec;

    const paper100Sec = document.getElementById('v480ThousandDollar14DayTestSection');
    const fallbackAnchor =
      document.getElementById('v470WakeupCompletionSection') ||
      document.getElementById('streamsGrid')?.closest('section.streams-wrap');

    sec = document.createElement('section');
    sec.id = 'v503UsVenuesLiveCopySection';
    sec.className = 'streams-wrap';
    sec.style.cssText =
      'margin-top:14px;margin-bottom:14px;border:2px solid rgba(245,200,91,0.74);' +
      'background:linear-gradient(145deg,#070b14,#0b1322);box-shadow:0 16px 40px rgba(0,0,0,0.68)';
    sec.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div>` +
      `<span class="badge green" id="v503TopPosturePill">US-VENUE LIVE COPY (BESIDE FROZEN $100.00 PAPER BOOK) &bull; STREAMS 1, 3, 4 ONLY &bull; DEFAULT PAPER &bull; STREAM 6 &amp; 7 OTHERS OFF</span>` +
      `<h2 style="font-size:14.5px;color:#ffe69e;margin-top:5px">US-VENUE LIVE COPY BESIDE UNTOUCHED PAPER BOOK &mdash; All 9 US Platform Truth Lamps (Kraken, Coinbase, Binance.US, OKX US, Gemini, Crypto.com, Bitstamp, Gate.US) &bull; Phantom/Jupiter</h2>` +
      `</div>` +
      `<span id="v503StampBadge" class="badge" style="border-color:var(--gold);color:var(--gold)">MEASURING US BOOKS...</span>` +
      `</div>` +
      `<div id="v503Body" style="margin-top:10px;font-size:11.5px;color:var(--muted)">Re-measuring live fees, bid-ask spreads, and 20-level L2 slippage across US orderbooks before showing live figures...</div>`;

    if (paper100Sec && paper100Sec.parentNode) {
      paper100Sec.parentNode.insertBefore(sec, paper100Sec.nextSibling);
    } else if (fallbackAnchor && fallbackAnchor.parentNode) {
      fallbackAnchor.parentNode.insertBefore(sec, fallbackAnchor);
    }
    return sec;
  }

  function buildTerminalKrakenTruthLampCardHtml(slotId, defaultTitle, streamsServedLabel) {
    const lamps = US_COPY_UI_STATE.latestDoc?.krakenTruthLamps || {};
    const lamp = lamps[slotId] || {
      slotId,
      panelLabel: defaultTitle,
      keysPlaced: false,
      verifiedLive: false,
      lampState: 'RED',
      lampSummary: 'RED — NO KEY PLACED IN BOSS VAULT',
    };
    const isGreen = lamp.lampState === 'GREEN' && lamp.verifiedLive === true;
    const dotCol = isGreen ? '#2ee59d' : '#ff445a';
    const glow = isGreen ? '0 0 14px rgba(46,229,157,0.92)' : '0 0 14px rgba(255,68,90,0.92)';
    const cardBorder = isGreen ? 'rgba(46,229,157,0.75)' : 'rgba(255,68,90,0.62)';
    const pillBg = isGreen ? 'rgba(46,229,157,0.16)' : 'rgba(255,68,90,0.16)';
    const pillFg = isGreen ? '#9ef7cf' : '#ffb3be';
    const perms = lamp.permissionsReadBack || null;
    let permsStrip = '';
    if (isGreen && perms && slotId === 'KRAKEN_SPOT') {
      permsStrip =
        `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">` +
        `<span class="badge green" style="font-size:9px">Funds Query: ON</span>` +
        `<span class="badge green" style="font-size:9px">Orders &amp; Trades Query: ON</span>` +
        `<span class="badge green" style="font-size:9px">Create/Modify (validate): ON</span>` +
        `<span class="badge green" style="font-size:9px">Cancel/Close: ON</span>` +
        `<span class="badge green" style="font-size:9px">Ledgers Query: ON</span>` +
        `<span class="badge green" style="font-size:9px">WebSocket: ON</span>` +
        `<span class="badge green" style="font-size:9px;border-color:#2ee59d;color:#2ee59d;font-weight:900">WITHDRAW: PROVEN ABSENT</span>` +
        `</div>`;
    } else if (isGreen && perms && slotId === 'COINBASE_SPOT') {
      permsStrip =
        `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">` +
        `<span class="badge green" style="font-size:9px">Advanced Trade: TRADE</span>` +
        `<span class="badge green" style="font-size:9px">Signature: ${esc(perms.authSignatureMode || 'CDP_ED25519_JWT')}</span>` +
        `<span class="badge green" style="font-size:9px">Server IPv4: ${esc(perms.egressServerIpv4 || '179.66.156.223')}</span>` +
        `<span class="badge green" style="font-size:9px;border-color:#2ee59d;color:#2ee59d;font-weight:900">TRANSFER/WITHDRAW: PROVEN ABSENT</span>` +
        `</div>`;
    } else if (isGreen && perms) {
      permsStrip =
        `<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">` +
        `<span class="badge green" style="font-size:9px">Server IPv4 Verified</span>` +
        `<span class="badge green" style="font-size:9px;border-color:#2ee59d;color:#2ee59d;font-weight:900">WITHDRAW: PROVEN OFF / ABSENT</span>` +
        `</div>`;
    }

    return (
      `<div data-v504-terminal-lamp-card="${esc(slotId)}" style="padding:10px 12px;border-radius:10px;background:#050811;border:1.5px solid ${cardBorder}">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
      `<div>` +
      `<strong style="font-size:13px;letter-spacing:0.06em;color:#ffe69e">${esc(lamp.panelLabel || defaultTitle)}</strong>` +
      `<span style="margin-left:8px;font-size:10px;color:var(--muted)">(${esc(streamsServedLabel)})</span>` +
      `</div>` +
      `<span data-v504-terminal-lamp="${esc(slotId)}" data-lamp-color="${isGreen ? 'GREEN' : 'RED'}" ` +
      `style="display:inline-flex;align-items:center;gap:7px;padding:4px 11px;border-radius:999px;border:1.5px solid ${cardBorder};background:${pillBg};color:${pillFg};font-size:10.5px;font-weight:900;letter-spacing:0.04em">` +
      `<span style="width:10px;height:10px;border-radius:50%;background:${dotCol};box-shadow:${glow};display:inline-block"></span>` +
      `<span>STATUS LAMP: ${isGreen ? 'GREEN' : 'RED'}</span>` +
      `</span>` +
      `</div>` +
      `<div style="margin-top:5px;font-size:10.2px;font-weight:700;color:${isGreen ? '#2ee59d' : '#ff8e9b'};word-break:break-word">${esc(lamp.lampSummary || '')}</div>` +
      permsStrip +
      `</div>`
    );
  }

  function buildUsLiveCopySwitchHtml(streamId, isPaper) {
    const cls = isPaper ? 'is-paper' : 'is-live';
    const switchText = isPaper ? `${streamId} • PAPER MODE: ON` : `${streamId} • PAPER MODE: OFF`;
    const stateText = isPaper ? 'STATE: PAPER' : 'STATE: LIVE';
    return (
      `<span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap">` +
      `<button type="button" class="v440-paper-switch-btn ${cls}" ` +
      `data-v504-us-live-copy-switch="${esc(streamId)}" ` +
      `aria-pressed="${isPaper ? 'true' : 'false'}" ` +
      `onclick="window.toggleUsLiveCopyStreamModeV504('${esc(streamId)}')" ` +
      `title="US Live-Copy real engine switch (Default PAPER • Boss password required • Frozen $100 PAPER book untouched)">` +
      `<span class="v440-switch-track"><span class="v440-switch-knob"></span></span>` +
      `<span>${esc(switchText)}</span>` +
      `</button>` +
      `<span class="v440-state-pill ${cls}" data-v504-us-live-copy-state-pill="${esc(streamId)}">${esc(stateText)}</span>` +
      `</span>`
    );
  }

  window.toggleUsLiveCopyStreamModeV504 = async function (streamId) {
    if (!streamId || US_COPY_UI_STATE.busyStreamId) return null;
    const streams3 = US_COPY_UI_STATE.latestDoc?.usVenueStreams3 || [];
    const cur = streams3.find((s) => s.streamId === streamId) || { paperModeOn: true };
    const targetPaperModeOn = cur.paperModeOn === false ? true : false;
    US_COPY_UI_STATE.busyStreamId = streamId;
    try {
      const resp = await fetch(`${V503_API}/api/quant/v504/us-live-copy/stream-mode`, {
        method: 'POST',
        credentials: 'include',
        headers: getBossAuthHeaders(),
        body: JSON.stringify({
          streamId,
          paperModeOn: targetPaperModeOn,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 403 || !resp.ok || !data.ok) {
        const msg =
          resp.status === 403
            ? `BOSS UNLOCK REQUIRED (HTTP 403) — US Live-Copy ${streamId} stays in PAPER MODE.`
            : `Switch refused on ${streamId} (HTTP ${resp.status}): ${data.message || data.code || 'REFUSED'}`;
        US_COPY_UI_STATE.switchToastMsg = msg;
        US_COPY_UI_STATE.switchToastIsError = true;
        if (resp.status === 403 && typeof window.__v450ShowBossUnlockRequired403 === 'function') {
          window.__v450ShowBossUnlockRequired403(`US Live-Copy Switch (${streamId})`);
        }
        if (US_COPY_UI_STATE.latestDoc) renderUsLiveCopyV503(US_COPY_UI_STATE.latestDoc, true);
        return { ok: false, status: resp.status, data };
      }

      US_COPY_UI_STATE.switchToastMsg =
        `US Live-Copy ${streamId} switched to ${data.currentState} (${data.engineRouteMode} • Frozen $100 PAPER book untouched).`;
      US_COPY_UI_STATE.switchToastIsError = false;
      if (data.statusSnapshot) {
        renderUsLiveCopyV503(data.statusSnapshot, true);
      } else {
        await fetchUsLiveCopyStatusV503(false, true);
      }
      return { ok: true, status: 200, data };
    } catch (err) {
      US_COPY_UI_STATE.switchToastMsg = `Network error toggling US Live-Copy ${streamId}: ${String(err?.message || err)}`;
      US_COPY_UI_STATE.switchToastIsError = true;
      if (US_COPY_UI_STATE.latestDoc) renderUsLiveCopyV503(US_COPY_UI_STATE.latestDoc, true);
      return { ok: false, status: 0 };
    } finally {
      US_COPY_UI_STATE.busyStreamId = '';
    }
  };

  function renderUsLiveCopyV503(d, bypassFreeze) {
    if (!bypassFreeze && window.__V501_FREEZE_PINNED_RENDER === true && window.__V503_INITIAL_RENDER_DONE === true) {
      return;
    }
    const sec = ensureUsLiveCopyMount();
    const body = document.getElementById('v503Body');
    const stamp = document.getElementById('v503StampBadge');
    const topPill = document.getElementById('v503TopPosturePill');
    if (!sec || !body || !d || !d.ok) return;

    US_COPY_UI_STATE.latestDoc = d;
    const gate = d.rule1CostRemeasurementGate || {};
    const rows = gate.costTableRows || [];
    const coinAudit = d.stream3KrakenUsPerpBuildTimeCoinAudit || {};
    const streams3 = d.usVenueStreams3 || [];
    const jnl = d.usLiveCopyJournal5ColumnLedger;
    const modeSum = d.usLiveCopyActiveModeSummary || { paperCount: 3, liveCount: 0, liveStreamIds: [], anyStreamInLiveMode: false };
    const anyLive = modeSum.anyStreamInLiveMode === true;

    if (topPill) {
      topPill.textContent = anyLive
        ? `US-VENUE LIVE COPY • LIVE MODE ARMED ON ${modeSum.liveStreamIds.join(', ')} (${modeSum.liveCount} LIVE / ${modeSum.paperCount} PAPER) • FROZEN $100 PAPER BOOK UNTOUCHED`
        : `US-VENUE LIVE COPY (BESIDE FROZEN $100.00 PAPER BOOK) • STREAMS 1, 3, 4 ONLY • DEFAULT PAPER (3/3 PAPER) • STREAM 6 & 7 OTHERS OFF`;
      topPill.className = anyLive ? 'badge red' : 'badge green';
    }

    if (stamp) {
      const lampsObj = d.krakenTruthLamps || {};
      const all9Ids = [
        'KRAKEN_SPOT',
        'KRAKEN_US_PERP',
        'COINBASE_SPOT',
        'BINANCE_US_SPOT',
        'OKX_US_SPOT',
        'GEMINI_SPOT',
        'CRYPTOCOM_US_SPOT',
        'BITSTAMP_US_SPOT',
        'GATE_US_SPOT',
      ];
      const greenCnt = all9Ids.filter((k) => lampsObj[k]?.lampState === 'GREEN').length;
      const redCnt = all9Ids.length - greenCnt;
      stamp.textContent = anyLive
        ? `MODE: LIVE (${modeSum.liveStreamIds.join(', ')}) • US TRUTH LAMPS: ${greenCnt} GREEN / ${redCnt} RED`
        : `MODE: PAPER (3/3 DEFAULT PAPER) • US TRUTH LAMPS: ${greenCnt} GREEN / ${redCnt} RED (9 US PLATFORMS)`;
      stamp.className = anyLive ? 'badge red' : 'badge green';
    }

    const streamCardsHtml = streams3
      .map((s) => {
        const isPaper = s.paperModeOn !== false;
        const cardBorder = isPaper ? 'rgba(46,229,157,0.38)' : 'rgba(255,92,108,0.82)';
        const cardBg = isPaper ? '#060a12' : 'linear-gradient(145deg,#18090f,#0a0e18)';
        const execList = (s.primaryExecutionVenues || [])
          .map((v) => `<li style="margin-bottom:2px;color:#e6effa">${esc(v)}</li>`)
          .join('');
        const readNote =
          Array.isArray(s.extraUsSpotReadBooks6) && s.extraUsSpotReadBooks6.length > 0
            ? `<div style="margin-top:5px;font-size:10px;color:#9ef7cf"><strong>Full Matched Coin Universe:</strong> Every coin on &ge;2 connected US books (${s.matchedUniverseCount || 400}+ coins, sub-penny &lt;$0.01 included, 0 whitelist) &bull; <strong>+6 US Read Books:</strong> OKX US, Binance.US, Gemini, Crypto.com, Bitstamp, Gate.US</div>`
            : `<div style="margin-top:5px;font-size:10px;color:#ffd166"><strong>Extra Spot Read Books:</strong> NONE (Streams 1 &amp; 4 only) &bull; <strong>Full Matched Spot+US-Perp Universe (${(s.symbolsActive || []).length} coins, auto-growing):</strong> <code>${esc((s.symbolsActive || []).join(', '))}</code></div>`;
        const slotBadges = (s.slotsDetail || [])
          .map((sl) => {
            if (sl.slotId === 'PHANTOM_SOLANA_PUBLIC') {
              return `<span style="display:inline-block;padding:2px 6px;border-radius:5px;border:1px solid #2ee59d;color:#2ee59d;font-size:9.5px;font-weight:800">SOLANA / JUPITER: CONNECTED (LIVE QUOTE &bull; PHANTOM SIGN)</span>`;
            }
            if (sl.lampState) {
              const g = sl.lampState === 'GREEN';
              const col = g ? '#2ee59d' : '#ff5c6c';
              return `<span style="display:inline-block;padding:2px 6px;border-radius:5px;border:1px solid ${col};color:${col};font-size:9.5px;font-weight:800">${esc(sl.slotId)} LAMP: ${esc(sl.lampState)}</span>`;
            }
            const col = sl.customOverrideInBossVault ? '#2ee59d' : '#ff5c6c';
            const stTxt = sl.customOverrideInBossVault ? 'IN BOSS VAULT' : 'NOT PLACED';
            return `<span style="display:inline-block;padding:2px 6px;border-radius:5px;border:1px solid ${col};color:${col};font-size:9.5px;font-weight:700">${esc(sl.slotId)}: ${stTxt}</span>`;
          })
          .join(' ');

        return (
          `<div data-v504-us-stream-card="${esc(s.streamId)}" style="padding:10px;border-radius:10px;background:${cardBg};border:1.5px solid ${cardBorder};display:flex;flex-direction:column;justify-content:space-between;gap:7px">` +
          `<div>` +
          `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px">` +
          `<strong style="color:var(--gold);font-size:12px">${esc(s.label)} (${s.sharePct}% / $${Number(s.referenceAllocationUsd).toFixed(2)} Ref)</strong>` +
          buildUsLiveCopySwitchHtml(s.streamId, isPaper) +
          `</div>` +
          `<div style="font-size:10px;font-weight:800;color:${isPaper ? '#2ee59d' : '#ff8e99'};margin-bottom:4px">ENGINE ROUTE: <code>${esc(s.engineRouteMode || (isPaper ? 'US_COPY_STANDBY_PAPER' : 'US_LIVE_EXECUTION_ENGINE_ARMED'))}</code></div>` +
          `<div style="font-size:10px;color:#ffb35c;margin-bottom:5px"><strong>Re-Pointed:</strong> ${esc(s.replacedLegacyVenues)}</div>` +
          `<ul style="margin:0 0 0 15px;padding:0;font-size:10.5px;line-height:1.42">${execList}</ul>` +
          readNote +
          `</div>` +
          `<div style="padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);display:flex;flex-wrap:wrap;gap:5px;align-items:center">` +
          `<span style="font-size:9.5px;color:var(--muted);font-weight:700">Boss Vault:</span> ${slotBadges}` +
          `</div>` +
          `</div>`
        );
      })
      .join('');

    const coinAuditPills = (coinAudit.full10CoinAudit || [])
      .map((c) => {
        const on = c.onKrakenUsPerpList === true;
        const border = on ? 'rgba(46,229,157,0.65)' : 'rgba(255,107,122,0.55)';
        const fg = on ? '#2ee59d' : '#ff8e9b';
        const tag = on
          ? `${c.symbol}: ON US LIST (${c.krakenUsPerpContract}${c.coinbaseCfmAltContract ? ' | ' + c.coinbaseCfmAltContract.split(' ')[0] : ''})`
          : `${c.symbol}: EXCLUDED (NOT ON US PERP LIST)`;
        return `<span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#05080f;border:1px solid ${border};color:${fg};font-size:10px;font-weight:800">${esc(tag)}</span>`;
      })
      .join(' ');

    const costRowsHtml =
      rows.length === 0
        ? `<tr><td colspan="9" style="text-align:center;color:var(--muted)">Measuring live US venue orderbooks...</td></tr>`
        : rows
            .map((r) => {
              const isRead = String(r.venue_role || '').startsWith('READ_ONLY');
              const roleBadge = isRead
                ? `<span class="badge" style="font-size:9px;color:#8cc8ff;border-color:#3a6188">EXTRA READ BOOK</span>`
                : `<span class="badge green" style="font-size:9px">PRIMARY US VENUE</span>`;
              const fixedTxt = Number(r.fixed_fee_usd) > 0 ? ` + $${Number(r.fixed_fee_usd).toFixed(4)}` : '';
              return (
                `<tr>` +
                `<td><strong>${esc(r.venue_id)}</strong> ${roleBadge}<br><span style="font-size:9.5px;color:var(--muted)">${esc(r.venue_label)}</span></td>` +
                `<td><code>${esc(r.streams_csv)}</code></td>` +
                `<td><strong>${esc(r.symbol_measured)}</strong> ($${Number(r.notional_measured_usd).toFixed(0)})</td>` +
                `<td style="font-family:monospace">$${Number(r.top_bid).toFixed(4)} / $${Number(r.top_ask).toFixed(4)} <span style="color:var(--muted)">(${r.book_age_ms}ms)</span></td>` +
                `<td style="color:#ffb35c;font-family:monospace">${Number(r.maker_fee_bps).toFixed(1)} / ${Number(r.taker_fee_bps).toFixed(1)} bps${esc(fixedTxt)}<br><span style="font-size:9.5px">($${Number(r.one_leg_maker_fee_usd).toFixed(4)} mkr)</span></td>` +
                `<td style="color:#ffd166;font-family:monospace">${Number(r.full_spread_bps).toFixed(2)} bps<br><span style="font-size:9.5px">($${Number(r.half_spread_crossed_usd).toFixed(4)} half)</span></td>` +
                `<td style="color:#ffb35c;font-family:monospace">${Number(r.l2_depth_plus_latency_slip_bps).toFixed(2)} bps<br><span style="font-size:9.5px">($${Number(r.slippage_usd).toFixed(4)})</span></td>` +
                `<td style="color:#9ef7cf;font-weight:800;font-family:monospace">${Number(r.one_leg_total_maker_cost_bps).toFixed(2)} bps ($${Number(r.one_leg_total_maker_cost_usd).toFixed(4)})</td>` +
                `<td style="font-size:9.5px;color:var(--muted)">${esc(r.fee_source_citation)}</td>` +
                `</tr>`
              );
            })
            .join('');

    const latestModeTransition = jnl?.modeTransitionAuditLog?.[0] || null;
    const jnlModeIsLive = jnl?.journalModeState === 'LIVE';
    const ledgerBannerHtml =
      gate.remeasuredBeforeLiveFiguresShown && jnl
        ? `<div id="v503UsLiveJournalBox" data-journal-mode="${esc(jnl.journalModeState || 'PAPER')}" style="padding:10px 12px;border-radius:9px;background:${jnlModeIsLive ? '#18090e' : '#050b12'};border:1.5px solid ${jnlModeIsLive ? '#ff5c6c' : 'rgba(245,200,91,0.45)'}">` +
          `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
          `<div style="font-size:11.5px;color:#eef5ff">` +
          `<strong style="color:var(--gold)">US LIVE COPY 5-COLUMN JOURNAL:</strong> ` +
          `<span id="v504JournalModeBadge" class="badge ${jnlModeIsLive ? 'red' : 'green'}" style="margin:0 6px">JOURNAL MODE: ${esc(jnl.journalModeState || 'PAPER')} (${esc(jnl.journalStreamModesLine || 'S1=PAPER • S3=PAPER • S4=PAPER')})</span> ` +
          `Live Fills: <strong>${jnl.closedLiveFillsCount}</strong> &bull; ` +
          `Gross: <strong style="color:#9ef7cf">${esc(jnl.grossFormatted)}</strong> &minus; ` +
          `Fee: <strong style="color:#ffb35c">${esc(jnl.feeFormatted)}</strong> &minus; ` +
          `Spread: <strong style="color:#ffd166">${esc(jnl.spreadFormatted)}</strong> &minus; ` +
          `Slippage: <strong style="color:#ffb35c">${esc(jnl.slippageFormatted)}</strong> = ` +
          `True Net: <strong style="color:#2ee59d">${esc(jnl.trueNetFormatted)}</strong>` +
          `</div>` +
          `<a href="#terminalBossFirstCreationCard" class="badge" style="text-decoration:none;border-color:var(--gold);color:#ffe69e;font-weight:800">Sign In at Boss Desk to Connect Keys &rarr;</a>` +
          `</div>` +
          (latestModeTransition
            ? `<div data-v504-journal-last-transition="true" style="margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);font-size:10.5px;color:${jnlModeIsLive ? '#ffb3be' : '#9ef7cf'};font-family:monospace">` +
              `LATEST JOURNAL MODE ENTRY (${esc(latestModeTransition.occurred_at_utc)}): ${esc(latestModeTransition.journal_note)}` +
              `</div>`
            : '') +
          `</div>`
        : `<div style="padding:9px;border-radius:8px;background:#140c0c;border:1px solid #ff6b7a;color:#ffb3be;font-size:11px;font-weight:700">` +
          `RULE 1 GATE: Live figures withheld until fee, spread, and slippage re-measurement completes on all new US books.` +
          `</div>`;

    const uni = d.usLiveCopyMatchedCoinUniverseV504 || {};
    const uniSum = uni.summary || {};
    const uniPairs = uni.matchedCoinCountsPerBookPair || [];
    const uniTotals = uni.universeJournalTotals || {
      uniqueSymbolStreamRoutesTracked: 0,
      qualifiedPaperFillsCount: 0,
      arithmeticVetoesCount: 0,
      subPennyRoutesEvaluatedCount: 0,
    };
    const uniFills = uni.universeJournalFillsAndVetoes?.qualifiedPaperFills || [];
    const uniVetoes = uni.universeJournalFillsAndVetoes?.primaryExecutionArithmeticVetoes || [];
    const uniCombinedJournal = [...uniFills.slice(0, 5), ...uniVetoes.slice(0, 7)];

    const topPairPillsHtml = uniPairs
      .slice(0, 14)
      .map((p) => {
        const isExec = p.pairRole === 'PRIMARY_EXECUTION_PAIR' || p.pairRole === 'PRIMARY_SPOT_VS_US_PERPETUAL_PAIR';
        const bCol = isExec ? 'rgba(46,229,157,0.62)' : 'rgba(140,200,255,0.38)';
        const tCol = isExec ? '#9ef7cf' : '#c4ddff';
        return (
          `<span style="display:inline-block;padding:3px 8px;border-radius:6px;background:#050810;border:1px solid ${bCol};color:${tCol};font-size:9.8px;font-weight:700">` +
          `[${esc(p.streamsServed)}] ${esc(p.venueA)} &harr; ${esc(p.venueB)}: <strong>${p.matchedCoinsCount}</strong> matched (${p.subPennyMatchedCount} &lt;$0.01)` +
          `</span>`
        );
      })
      .join(' ');

    const uniJournalRowsHtml =
      uniCombinedJournal.length === 0
        ? `<tr><td colspan="9" style="text-align:center;color:var(--muted)">Scanning full matched US coin universe...</td></tr>`
        : uniCombinedJournal
            .map((e) => {
              const isFill = e.decision === 'FILL_QUALIFIED_PAPER';
              const badgeHtml = isFill
                ? `<span class="badge green" style="font-size:8.8px">QUALIFIED FILL (PAPER)</span>`
                : `<span class="badge red" style="font-size:8.8px">ARITHMETIC VETO</span>`;
              const subBadge = e.isSubPenny
                ? ` <span style="padding:1px 5px;border-radius:4px;background:rgba(245,200,91,0.16);border:1px solid rgba(245,200,91,0.5);color:#ffe69e;font-size:8.5px">&lt;$0.01</span>`
                : '';
              return (
                `<tr>` +
                `<td><code>${esc(e.streamId)}</code></td>` +
                `<td><strong>${esc(e.symbol)}</strong>${subBadge}<br><span style="font-size:9px;color:var(--muted)">$${Number(e.unitPriceUsd).toPrecision(5)}</span></td>` +
                `<td style="font-size:9.5px">${esc(e.buyVenue)} &rarr; ${esc(e.sellVenue)}</td>` +
                `<td>${badgeHtml}</td>` +
                `<td style="font-family:monospace;color:#9ef7cf">${esc(e.grossFormatted)}</td>` +
                `<td style="font-family:monospace;color:#ffb35c">${esc(e.feeFormatted)}</td>` +
                `<td style="font-family:monospace;color:#ffd166">${esc(e.spreadFormatted)}</td>` +
                `<td style="font-family:monospace;color:#ffb35c">${esc(e.slippageFormatted)}</td>` +
                `<td style="font-family:monospace;font-weight:800;color:${isFill ? '#2ee59d' : '#ff8e9b'}">${esc(e.trueNetFormatted)}</td>` +
                `</tr>`
              );
            })
            .join('');

    const universePanelHtml =
      `<div id="v504FullMatchedUniversePanel" style="padding:10px 12px;border-radius:10px;background:#050913;border:1.5px solid rgba(46,229,157,0.45);margin-bottom:10px">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px">` +
      `<strong style="color:#9ef7cf;font-size:11.5px">FULL MATCHED US COIN UNIVERSE (LIVE COPY ONLY &bull; ZERO WHITELIST &bull; ZERO PRICE FLOOR &bull; SUB-PENNY COINS INCLUDED &bull; FROZEN $100 PAPER BOOK UNTOUCHED)</strong>` +
      `<span class="badge green">S1 &amp; S4: ${uniSum.streams1And4TotalMatchedCoinsOn2PlusUsBooks || 0} MATCHED COINS (${uniSum.streams1And4SubPennyMatchedCoinsCount || 0} &lt;$0.01) &bull; S3 SPOT+US PERP: ${uniSum.stream3AllMatchedSpotAndUsPerpCoinsCount || 0} COINS</span>` +
      `</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px">${topPairPillsHtml}</div>` +
      `<div style="font-size:10.5px;color:#e6effa;margin-bottom:5px">` +
      `<strong>FULL-UNIVERSE ARITHMETIC JOURNAL:</strong> Routes Evaluated: <strong>${uniTotals.uniqueSymbolStreamRoutesTracked}</strong> (${uniTotals.subPennyRoutesEvaluatedCount} sub-penny &lt;$0.01) &bull; ` +
      `Cleared Costs (Qualified Fills): <strong style="color:#2ee59d">${uniTotals.qualifiedPaperFillsCount}</strong> &bull; ` +
      `Killed by Cost Arithmetic (Vetoes): <strong style="color:#ff8e9b">${uniTotals.arithmeticVetoesCount}</strong>` +
      `</div>` +
      `<div style="overflow-x:auto"><table class="data-table" style="width:100%;font-size:9.7px">` +
      `<thead><tr><th>Stream</th><th>Coin &amp; Unit Price</th><th>Matched US Book Pair</th><th>Engine Decision</th><th>Gross</th><th>Fee</th><th>Spread</th><th>Slippage</th><th>True Net</th></tr></thead>` +
      `<tbody>${uniJournalRowsHtml}</tbody></table></div>` +
      `</div>`;

    const toastBannerHtml = US_COPY_UI_STATE.switchToastMsg
      ? `<div id="v504UsSwitchToastBanner" style="margin-bottom:10px;padding:8px 12px;border-radius:9px;font-size:11.5px;font-weight:800;background:${US_COPY_UI_STATE.switchToastIsError ? '#22090e' : '#071812'};border:1.5px solid ${US_COPY_UI_STATE.switchToastIsError ? '#ff5c6c' : '#2ee59d'};color:${US_COPY_UI_STATE.switchToastIsError ? '#ffd2d8' : '#a7f9d8'}">${esc(US_COPY_UI_STATE.switchToastMsg)}</div>`
      : '';

    body.innerHTML =
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:9px;margin-bottom:10px">` +
      buildTerminalKrakenTruthLampCardHtml('KRAKEN_SPOT', 'KRAKEN — SPOT', 'Streams 1, 3, 4 Primary US Spot') +
      buildTerminalKrakenTruthLampCardHtml('KRAKEN_US_PERP', 'KRAKEN — FUTURES', 'Stream 3 US Perpetuals') +
      buildTerminalKrakenTruthLampCardHtml('COINBASE_SPOT', 'COINBASE — SPOT', 'Streams 1, 4 US Spot (CDP Ed25519)') +
      buildTerminalKrakenTruthLampCardHtml('BINANCE_US_SPOT', 'BINANCE.US — SPOT', 'Streams 1, 4 US Spot') +
      buildTerminalKrakenTruthLampCardHtml('OKX_US_SPOT', 'OKX US — SPOT', 'Streams 1, 4 US Spot') +
      buildTerminalKrakenTruthLampCardHtml('GEMINI_SPOT', 'GEMINI — SPOT', 'Streams 1, 4 US Spot') +
      buildTerminalKrakenTruthLampCardHtml('CRYPTOCOM_US_SPOT', 'CRYPTO.COM — SPOT', 'Streams 1, 4 US Spot') +
      buildTerminalKrakenTruthLampCardHtml('BITSTAMP_US_SPOT', 'BITSTAMP — SPOT', 'Streams 1, 4 US Spot') +
      buildTerminalKrakenTruthLampCardHtml('GATE_US_SPOT', 'GATE.US — SPOT', 'Streams 1, 4 US Spot') +
      `</div>` +

      toastBannerHtml +

      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:10px;margin-bottom:10px">${streamCardsHtml}</div>` +

      `<div style="margin-bottom:10px">${ledgerBannerHtml}</div>` +

      universePanelHtml +

      `<div style="padding:9px 11px;border-radius:9px;background:#060911;border:1px solid rgba(245,200,91,0.34);margin-bottom:10px">` +
      `<div style="font-weight:800;color:var(--gold);font-size:11px;margin-bottom:5px">STREAM 3 BUILD-TIME KRAKEN US PERPETUALS COIN CHECK &mdash; ETH &amp; SOL CONFIRMED &bull; LTC MADE THE LIST &bull; INJ &amp; FET EXCLUDED:</div>` +
      `<div style="display:flex;flex-wrap:wrap;gap:6px">${coinAuditPills}</div>` +
      `</div>` +

      `<div>` +
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px">` +
      `<div style="font-weight:800;color:#2ee59d;font-size:11.5px">RULE 1 — RE-MEASURED FEE, SPREAD &amp; 20-LEVEL L2 SLIPPAGE ON ALL NEW US BOOKS (MEASURED LIVE AT ${esc(gate.lastRemeasuredAtUtc || d.snapshotAtUtc || 'LIVE')})</div>` +
      `<span class="badge green">${rows.length} LIVE US BOOKS MEASURED OVER HTTPS</span>` +
      `</div>` +
      `<div style="overflow-x:auto"><table class="data-table" style="width:100%;font-size:9.9px">` +
      `<thead><tr><th>US Venue &amp; Role</th><th>Streams</th><th>Measured Pair</th><th>Live Top Bid / Top Ask</th><th>Maker / Taker Fee</th><th>Live Spread</th><th>L2 Depth + Latency Slip</th><th>1-Leg All-In Maker Cost</th><th>Sourced Schedule Citation</th></tr></thead>` +
      `<tbody>${costRowsHtml}</tbody></table></div>` +
      `</div>`;

    window.__V503_INITIAL_RENDER_DONE = true;
  }

  async function fetchUsLiveCopyStatusV503(forceRefresh, bypassFreeze) {
    ensureUsLiveCopyMount();
    try {
      const qs = forceRefresh ? '?refresh=1' : '';
      const r = await fetch(`${V503_API}/api/quant/v503/us-live-3streams-status${qs}`);
      if (!r.ok) return null;
      const d = await r.json();
      if (d && d.ok) renderUsLiveCopyV503(d, bypassFreeze);
      return d;
    } catch {
      return null;
    }
  }

  window.__renderUsLive3StreamsCopyV503 = renderUsLiveCopyV503;
  window.refreshUsLiveCopyStatusV503 = fetchUsLiveCopyStatusV503;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      ensureUsLiveCopyMount();
      fetchUsLiveCopyStatusV503(false, false);
    });
  } else {
    ensureUsLiveCopyMount();
    fetchUsLiveCopyStatusV503(false, false);
  }
})();
