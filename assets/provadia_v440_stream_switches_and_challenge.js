/* PROVADIA Sovereign Glass v4.4.0 — 0-0 Doctrine, Real 3-Model Blind Skill Challenge Scorecard & All-Streams Per-Tab PAPER/LIVE Switch Controller.
 * Zero personal names, zero CJK, zero Chicago timezone references, zero custody secrets.
 * Default state for every stream is PAPER (paperModeOn: true) until Boss flips it to LIVE (paperModeOn: false).
 * A PROVADIA Production.
 */
(function () {
  'use strict';

  const V440_API =
    typeof API_BASE === 'string' && API_BASE
      ? API_BASE
      : window.location.hostname === 'provadiacoin.com' ||
        window.location.hostname === 'www.provadiacoin.com' ||
        window.location.hostname.endsWith('.github.io')
      ? 'https://api.provadiacoin.com'
      : '';

  const V440_STATE = {
    doctrine: '0-0_EVERY_ROUND_EARNED_FRESH',
    previousScoresBanked: 0,
    streamsMap: {},
    streamsOrdered: [],
    paperStreamsCount: 11,
    liveStreamsCount: 0,
    allStreamsCount: 11,
    upstreamFeedReachability: null,
    challengeScorecard: null,
    activeTab4StreamId: 'S_PROTOCOL',
    lastToastMsg: '',
    busyStreamId: '',
  };

  window.__PROVADIA_V440_STATE = V440_STATE;

  const DEFAULT_STREAMS_FALLBACK = [
    { streamId: 'S1', label: 'Stream 1: Pre-Funded CEX-DEX Spread', tabId: 'tab1', liveConnectorFamily: 'OKX_V5_AND_KUCOIN_V2_SPOT_PLUS_JUPITER_V6', honestStatusBadge: 'LIVE KEYS NOT CONFIGURED', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S2', label: 'Stream 2: Atomic Solana Jito / DEX Router', tabId: 'tab1', liveConnectorFamily: 'SOLANA_JUPITER_V6_CLIENT_SIGNED_SWAP', honestStatusBadge: 'CHECKING LIVE ON-CHAIN PROOF', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S3', label: 'Stream 3: 1x Delta-Neutral Funding Carry', tabId: 'tab1', liveConnectorFamily: 'OKX_V5_1X_HEDGED_CARRY_BRACKET', honestStatusBadge: 'LIVE KEYS NOT CONFIGURED', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S4', label: 'Stream 4: AlphaArena-2 L2 Orderbook Micro-Impulse', tabId: 'tab1', liveConnectorFamily: 'OKX_V5_POST_ONLY_IOC_BRACKET', honestStatusBadge: 'LIVE KEYS NOT CONFIGURED', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S5', label: 'Stream 5: Liquid Yield & Meteora DLMM Vault', tabId: 'tab1', liveConnectorFamily: 'SOLANA_JUPITER_METEORA_CLIENT_SIGNED', honestStatusBadge: 'CHECKING LIVE ON-CHAIN PROOF', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S6', label: 'Stream 6: Aeternum 27-FX, Gold, Indices & Equities Wagon Read', tabId: 'tab6', liveConnectorFamily: 'OANDA_V20_LIVE_AND_ALPACA_V2_LIVE_BRACKET', honestStatusBadge: 'LIVE KEYS NOT CONFIGURED', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S7', label: 'Stream 7: Solana / PumpSwap / Major Crypto Scalp & Swing', tabId: 'tab7', liveConnectorFamily: 'SOLANA_JUPITER_V6_AND_OKX_CRYPTO_LIVE', honestStatusBadge: 'CHECKING LIVE ON-CHAIN PROOF', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S_CHAIN777', label: 'Chain 777111: 22-Contract Seeding & Keeper Stream', tabId: 'tab1', liveConnectorFamily: 'CHAIN_777111_EVM_CLIENT_METAMASK_DISPATCH', honestStatusBadge: 'CHECKING CHAIN 777111 PROOF', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S_CHRONICLE', label: 'Tab 2: Daily Log & Stage Lifecycle Chronicle Stream', tabId: 'tab2', liveConnectorFamily: 'CHRONICLE_REAL_CHAIN_AUDIT_DISPATCH', honestStatusBadge: 'CHECKING LIVE LEDGER PROOF', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S_PROTOCOL', label: 'Tab 3: Protocol Master All-Streams Governance', tabId: 'tab3', liveConnectorFamily: 'ALL_STREAMS_MASTER_GOVERNOR', honestStatusBadge: 'DEFAULT PAPER', paperModeOn: true, currentState: 'PAPER' },
    { streamId: 'S_NEWS', label: 'Tab 5: Live English News-to-Stream Rule Execution', tabId: 'tab5', liveConnectorFamily: 'LANE_C_NEWS_TO_STREAM_EXECUTION_GATE', honestStatusBadge: 'CHECKING LIVE FEED PROOF', paperModeOn: true, currentState: 'PAPER' },
  ];

  for (const s of DEFAULT_STREAMS_FALLBACK) {
    V440_STATE.streamsMap[s.streamId] = { ...s };
  }
  V440_STATE.streamsOrdered = DEFAULT_STREAMS_FALLBACK.map((s) => s.streamId);

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function injectV440Styles() {
    if (document.getElementById('provadiaV440Styles')) return;
    const st = document.createElement('style');
    st.id = 'provadiaV440Styles';
    st.textContent = `
      .v440-switch-wrap {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .v440-paper-switch-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.04em;
        cursor: pointer;
        transition: all 0.16s ease;
        font-family: inherit;
        white-space: nowrap;
      }
      .v440-paper-switch-btn.is-paper {
        background: rgba(46, 229, 157, 0.14);
        border: 1.5px solid rgba(46, 229, 157, 0.68);
        color: #2ee59d;
        box-shadow: 0 0 10px rgba(46, 229, 157, 0.14);
      }
      .v440-paper-switch-btn.is-live {
        background: linear-gradient(135deg, rgba(255, 92, 108, 0.24), rgba(245, 200, 91, 0.22));
        border: 1.5px solid #ff5c6c;
        color: #ffe494;
        box-shadow: 0 0 14px rgba(255, 92, 108, 0.34);
      }
      .v440-switch-track {
        display: inline-block;
        width: 26px;
        height: 14px;
        border-radius: 999px;
        position: relative;
        vertical-align: middle;
        background: rgba(0, 0, 0, 0.48);
        border: 1px solid currentColor;
      }
      .v440-switch-knob {
        position: absolute;
        top: 1.5px;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        transition: left 0.15s ease;
      }
      .v440-paper-switch-btn.is-paper .v440-switch-knob {
        left: 13px;
        background: #2ee59d;
      }
      .v440-paper-switch-btn.is-live .v440-switch-knob {
        left: 2px;
        background: #ff5c6c;
      }
      .v440-state-pill {
        display: inline-block;
        padding: 2px 7px;
        border-radius: 6px;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.05em;
      }
      .v440-state-pill.is-paper {
        background: rgba(46, 229, 157, 0.12);
        color: #2ee59d;
        border: 1px solid rgba(46, 229, 157, 0.4);
      }
      .v440-state-pill.is-live {
        background: rgba(255, 92, 108, 0.2);
        color: #ff8e99;
        border: 1px solid rgba(255, 92, 108, 0.6);
      }
      .v440-stream-card-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin: 6px 0 7px 0;
        padding: 5px 8px;
        border-radius: 8px;
        background: rgba(6, 10, 16, 0.92);
        border: 1px solid rgba(245, 200, 91, 0.24);
      }
      .v440-toast-banner {
        margin-top: 8px;
        padding: 7px 11px;
        border-radius: 9px;
        font-size: 11.5px;
        font-weight: 700;
        background: rgba(15, 20, 30, 0.96);
        border: 1px solid rgba(245, 200, 91, 0.5);
        color: #f5c85b;
      }
    `;
    document.head.appendChild(st);
  }

  function getStreamInfo(streamId) {
    return (
      V440_STATE.streamsMap[streamId] || {
        streamId,
        label: streamId,
        liveConnector: 'LIVE_CONNECTOR_READY',
        paperModeOn: true,
        modeState: 'PAPER',
      }
    );
  }

  function buildPaperSwitchHtml(streamId, compactLabel) {
    const info = getStreamInfo(streamId);
    const isPaper = info.paperModeOn !== false;
    const cls = isPaper ? 'is-paper' : 'is-live';
    const switchText = isPaper ? 'PAPER MODE: ON' : 'PAPER MODE: OFF';
    const stateText = isPaper ? 'STATE: PAPER' : 'STATE: LIVE';
    const prefix = compactLabel ? escHtml(compactLabel) + ' • ' : '';
    const connectorName = info.liveConnectorFamily || info.liveConnector || '';
    const honestBadge = String(
      info.honestStatusBadge ||
        (info.liveKeysConfigured === false ? 'LIVE KEYS NOT CONFIGURED' : 'DEFAULT PAPER')
    );
    const badgeColor = honestBadge.includes('NOT CONFIGURED')
      ? '#ffb35c'
      : honestBadge.includes('PROVEN') || honestBadge.includes('VERIFIED')
      ? '#2ee59d'
      : '#8fa3bf';
    return (
      `<span class="v440-switch-wrap" data-v440-switch-host="${escHtml(streamId)}">` +
      `<button type="button" class="v440-paper-switch-btn ${cls}" data-v440-stream-switch="${escHtml(streamId)}" ` +
      `aria-pressed="${isPaper ? 'true' : 'false'}" ` +
      `title="Boss-only toggle behind secret password: PAPER MODE (ON = $0 risked) vs LIVE MODE (OFF = ${escHtml(connectorName)} • ${escHtml(honestBadge)})" ` +
      `onclick="window.toggleStreamPaperModeV440('${escHtml(streamId)}')">` +
      `<span class="v440-switch-track"><span class="v440-switch-knob"></span></span>` +
      `<span>${prefix}${switchText}</span>` +
      `</button>` +
      `<span class="v440-state-pill ${cls}" data-v440-state-pill="${escHtml(streamId)}">${stateText}</span>` +
      `<span style="font-size:9.5px;color:${badgeColor};font-weight:700">${escHtml(connectorName)} [${escHtml(honestBadge)}]</span>` +
      `</span>`
    );
  }

  window.buildStreamCardPaperSwitchBarV440 = function (streamId) {
    return `<div class="v440-stream-card-bar" data-v440-card-bar="${escHtml(streamId)}">${buildPaperSwitchHtml(streamId, streamId)}</div>`;
  };

  function ensureStaticMountContainers() {
    // 0. Global 0-0 Doctrine & All-11-Streams Paper/Live Status Strip right inside #topPnlScoreboardBar
    const topBar = document.getElementById('topPnlScoreboardBar');
    if (topBar && !document.getElementById('v440GlobalZeroZeroAndPaperStrip')) {
      const strip = document.createElement('div');
      strip.id = 'v440GlobalZeroZeroAndPaperStrip';
      strip.style.cssText =
        'margin-top:8px;padding:7px 11px;border-radius:10px;background:linear-gradient(135deg,rgba(8,13,20,0.96),rgba(14,18,14,0.95));border:1px solid rgba(46,229,157,0.42);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:11.5px';
      topBar.appendChild(strip);
    }

    // 1. Tab #1: 0-0 Doctrine & Raw 3-Model Blind Skill Challenge Scorecard Panel (right above Section 4 #streamsGrid wrapper)
    const streamsGrid = document.getElementById('streamsGrid');
    const sec4Wrap = streamsGrid ? streamsGrid.closest('section.streams-wrap') : null;
    if (sec4Wrap && sec4Wrap.parentNode && !document.getElementById('v440SkillChallengeAndZeroZeroSection')) {
      const sec = document.createElement('section');
      sec.id = 'v440SkillChallengeAndZeroZeroSection';
      sec.className = 'streams-wrap';
      sec.style.cssText = 'margin-top:14px;margin-bottom:14px;border:1.5px solid rgba(245,200,91,0.52);background:linear-gradient(145deg,#080b12,#0b1018)';
      sec4Wrap.parentNode.insertBefore(sec, sec4Wrap);
    }

    // 2. Tab #1 Section 1 (BigInt Spread -> S1) & Section 3 (Chain 777111 -> S_CHAIN777)
    const tab1Panels = document.querySelectorAll('#tabPane1 main.grid > section.panel');
    if (tab1Panels[0] && !document.getElementById('v440Tab1Sec1SwitchMount')) {
      const d = document.createElement('div');
      d.id = 'v440Tab1Sec1SwitchMount';
      d.style.cssText = 'margin:4px 0 9px 0';
      tab1Panels[0].insertBefore(d, tab1Panels[0].children[1] || null);
    }
    const mmBadge = document.getElementById('mmLockBadge');
    const sec3Panel = mmBadge ? mmBadge.closest('section.panel') : null;
    if (sec3Panel && !document.getElementById('v440Tab1Sec3Chain777SwitchMount')) {
      const d = document.createElement('div');
      d.id = 'v440Tab1Sec3Chain777SwitchMount';
      d.style.cssText = 'margin:4px 0 9px 0';
      sec3Panel.insertBefore(d, sec3Panel.children[1] || null);
    }

    // 3. Tab #2 Chronicle Stream (S_CHRONICLE)
    const tab2FirstSec = document.querySelector('#tabPane2 section.streams-wrap');
    if (tab2FirstSec && !document.getElementById('v440Tab2ChronicleSwitchMount')) {
      const d = document.createElement('div');
      d.id = 'v440Tab2ChronicleSwitchMount';
      d.style.cssText = 'margin-top:8px;padding:7px 10px;border-radius:9px;background:rgba(7,11,17,0.92);border:1px solid rgba(46,229,157,0.35);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px';
      tab2FirstSec.insertBefore(d, tab2FirstSec.children[1] || null);
    }

    // 4. Tab #3 Protocol Master All-Streams Governance & Live Connector Matrix (S_PROTOCOL + all 11 streams)
    const tab3 = document.getElementById('tabPane3');
    if (tab3 && !document.getElementById('v440Tab3MasterStreamsMatrixCard')) {
      const art = document.createElement('section');
      art.id = 'v440Tab3MasterStreamsMatrixCard';
      art.className = 'streams-wrap';
      art.style.cssText = 'margin-top:0;margin-bottom:14px;border:1.5px solid rgba(46,229,157,0.48)';
      tab3.insertBefore(art, tab3.firstChild);
    }

    // 5. Tab #4 Google Sheets Hub Active Stream Switch Bar
    const wbBar = document.getElementById('v430WorkbookSwitcherBar');
    if (wbBar && wbBar.parentNode && !document.getElementById('v440Tab4ActiveStreamSwitchBar')) {
      const d = document.createElement('div');
      d.id = 'v440Tab4ActiveStreamSwitchBar';
      d.style.cssText = 'margin-bottom:8px;padding:7px 10px;border-radius:9px;background:rgba(8,12,18,0.95);border:1px solid rgba(46,229,157,0.38);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px';
      wbBar.parentNode.insertBefore(d, wbBar.nextSibling);
    }

    // 6. Tab #5 English News Wires & Social Signal Stream (S_NEWS)
    const tab5FirstSec = document.querySelector('#tabPane5 section.streams-wrap');
    if (tab5FirstSec && !document.getElementById('v440Tab5NewsStreamSwitchMount')) {
      const d = document.createElement('div');
      d.id = 'v440Tab5NewsStreamSwitchMount';
      d.style.cssText = 'margin-top:8px;padding:7px 10px;border-radius:9px;background:rgba(7,11,17,0.92);border:1px solid rgba(46,229,157,0.35);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px';
      tab5FirstSec.insertBefore(d, tab5FirstSec.children[1] || null);
    }

    // 7. Tab #6 Stream 6 Switch Mount inside #v431Tab6ActiveTradeStudyBanner
    const tab6Banner = document.getElementById('v431Tab6ActiveTradeStudyBanner');
    if (tab6Banner && !document.getElementById('v440Tab6Stream6SwitchMount')) {
      const d = document.createElement('div');
      d.id = 'v440Tab6Stream6SwitchMount';
      d.style.cssText = 'margin-top:6px;padding:6px 9px;border-radius:8px;background:rgba(5,9,15,0.92);border:1px solid rgba(245,200,91,0.32);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px';
      tab6Banner.insertBefore(d, tab6Banner.children[1] || null);
    }

    // 8. Tab #7 Stream 7 Switch Mount inside #v421ActivePositionSection
    const tab7ActiveSec = document.getElementById('v421ActivePositionSection');
    if (tab7ActiveSec && !document.getElementById('v440Tab7Stream7SwitchMount')) {
      const d = document.createElement('div');
      d.id = 'v440Tab7Stream7SwitchMount';
      d.style.cssText = 'margin-bottom:7px;padding:6px 9px;border-radius:8px;background:rgba(5,9,15,0.92);border:1px solid rgba(245,200,91,0.32);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px';
      tab7ActiveSec.insertBefore(d, tab7ActiveSec.children[1] || null);
    }
  }

  window.registerDynamicBornStreamSwitchV440 = function (streamId, label, connectorLabel) {
    if (!streamId) return;
    const sid = String(streamId);
    if (!V440_STATE.streamsMap[sid]) {
      V440_STATE.streamsMap[sid] = {
        streamId: sid,
        label: label || sid,
        tabId: 'tab1',
        liveConnectorFamily: connectorLabel || 'LIVE_EXCHANGE_PAPER_LOCKED',
        honestStatusBadge: 'DEFAULT PAPER',
        paperModeOn: true,
        currentState: 'PAPER',
      };
      if (!V440_STATE.streamsOrdered.includes(sid)) {
        V440_STATE.streamsOrdered.push(sid);
      }
    }
  };

  function renderAllStreamPaperSwitchesV440() {
    injectV440Styles();
    ensureStaticMountContainers();

    // Inject/update per-card switch bars across ALL rendered cards on #streamsGrid (11+ cards + any newly born stream!)
    const renderedSids = Array.from(document.querySelectorAll('#streamsGrid .stream-card[data-stream-id]'))
      .map((el) => el.getAttribute('data-stream-id'))
      .filter(Boolean);
    const allCardSids = renderedSids.length > 0 ? renderedSids : V440_STATE.streamsOrdered;
    allCardSids.forEach((sid) => {
      window.registerDynamicBornStreamSwitchV440(sid, sid);
      const card = document.getElementById('panel_' + sid);
      if (!card) return;
      let bar = card.querySelector(`[data-v440-card-bar="${sid}"]`);
      if (!bar) {
        bar = document.createElement('div');
        bar.className = 'v440-stream-card-bar';
        bar.setAttribute('data-v440-card-bar', sid);
        const stTop = card.querySelector('.st-top');
        if (stTop && stTop.nextSibling) {
          card.insertBefore(bar, stTop.nextSibling);
        } else {
          card.insertBefore(bar, card.firstChild);
        }
      }
      bar.innerHTML = buildPaperSwitchHtml(sid, sid);
    });

    const paperCnt = Object.values(V440_STATE.streamsMap).filter((s) => s.paperModeOn !== false).length;
    const liveCnt = Object.values(V440_STATE.streamsMap).filter((s) => s.paperModeOn === false).length;
    const totalCnt = Object.keys(V440_STATE.streamsMap).length || 11;
    V440_STATE.paperStreamsCount = paperCnt;
    V440_STATE.liveStreamsCount = liveCnt;
    V440_STATE.allStreamsCount = totalCnt;

    const globalStrip = document.getElementById('v440GlobalZeroZeroAndPaperStrip');
    if (globalStrip) {
      const runningDomCnt = document.querySelectorAll('#streamsGrid .stream-card:not(.off)').length;
      const offDomCnt = document.querySelectorAll('#streamsGrid .stream-card.off').length;
      const summaryTone = liveCnt > 0 ? '#ff8e99' : '#2ee59d';
      const summaryLabel =
        liveCnt > 0
          ? `LIVE EXECUTION ARMED ON ${liveCnt}/${totalCnt} STREAMS (${paperCnt}/${totalCnt} PAPER)`
          : runningDomCnt > 0 && offDomCnt > 0
          ? `${runningDomCnt} RELIABLE STREAMS RUNNING IN PAPER (${offDomCnt} SHUT OFF • DEFAULT PAPER ACROSS ALL ${paperCnt}/${totalCnt} • $0.00 LIVE CAPITAL RISKED)`
          : `DEFAULT PAPER ENFORCED ACROSS ${paperCnt}/${totalCnt} STREAMS ($0.00 LIVE CAPITAL RISKED)`;
      globalStrip.innerHTML =
        `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">` +
        `<span class="badge" style="border-color:var(--gold);color:var(--gold);font-weight:800">0-0 DOCTRINE: PREVIOUS SCORES BANKED = 0</span>` +
        `<strong style="color:${summaryTone}">${escHtml(summaryLabel)}</strong>` +
        `</div>` +
        `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">` +
        `<span style="font-size:11px;color:var(--muted)">Original Zero-Guessing $100.00 Base • Every stream carries its Boss-locked PAPER/LIVE switch.</span>` +
        (V440_STATE.lastToastMsg
          ? `<span style="font-size:11px;color:var(--gold);font-weight:700">${escHtml(V440_STATE.lastToastMsg)}</span>`
          : '') +
        `</div>`;
    }

    const t1s1 = document.getElementById('v440Tab1Sec1SwitchMount');
    if (t1s1) t1s1.innerHTML = buildPaperSwitchHtml('S1', 'SECTION 1 (S1 SPREAD)');

    const t1s3 = document.getElementById('v440Tab1Sec3Chain777SwitchMount');
    if (t1s3) t1s3.innerHTML = buildPaperSwitchHtml('S_CHAIN777', 'CHAIN 777111');

    const t2 = document.getElementById('v440Tab2ChronicleSwitchMount');
    if (t2) {
      t2.innerHTML =
        `<strong style="font-size:11px;color:var(--gold)">TAB #2 CHRONICLE EXECUTION STREAM MODE:</strong>` +
        buildPaperSwitchHtml('S_CHRONICLE', 'CHRONICLE');
    }

    const t3 = document.getElementById('v440Tab3MasterStreamsMatrixCard');
    if (t3) {
      const rowsHtml = V440_STATE.streamsOrdered
        .map((sid) => {
          const st = getStreamInfo(sid);
          return (
            `<tr>` +
            `<td style="font-weight:800;color:var(--gold)">${escHtml(sid)}</td>` +
            `<td>${escHtml(st.label)}</td>` +
            `<td style="font-family:monospace;font-size:11px;color:#5ad4ff">${escHtml(st.liveConnectorFamily || st.liveConnector || '')}</td>` +
            `<td>${buildPaperSwitchHtml(sid, '')}</td>` +
            `</tr>`
          );
        })
        .join('');
      const proofStamp = V440_STATE.lastVerifiedProofRunId
        ? `LAST CONTROLLED LIVE PROOF: ${V440_STATE.lastVerifiedProofRunId}`
        : 'CONTROLLED LIVE PROOF: READY';
      t3.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">` +
        `<div>` +
        `<span class="badge green">v4.4.1 • 0-0 DOCTRINE • HONEST VENUE KEY &amp; ON-CHAIN PROOF STATUS (${escHtml(proofStamp)})</span>` +
        `<h3 style="font-size:14px;color:var(--gold);margin:5px 0 0 0;text-transform:uppercase">All-11-Streams PAPER / LIVE Execution Switchboard (Default: PAPER • Boss Secret Password Required)</h3>` +
        `</div>` +
        buildPaperSwitchHtml('S_PROTOCOL', 'MASTER PROTOCOL') +
        `</div>` +
        `<div style="font-size:11.5px;color:var(--muted);margin-bottom:8px">Plain Venue Truth: On-chain non-custodial Solana &amp; Chain 777111 client-sign paths verify live against Mainnet/777111 RPC; CEX &amp; Broker streams state <code>LIVE KEYS NOT CONFIGURED</code> until set via <code>/usr/local/bin/provadia-connect-live-venues</code> (<code>walletSigningAllowedForAi: false</code>).</div>` +
        `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.08);border-radius:9px">` +
        `<table><thead><tr><th>Stream</th><th>Scope</th><th>Live Execution Adapter</th><th>Permanent PAPER / LIVE Switch &amp; Honest Venue Status</th></tr></thead>` +
        `<tbody>${rowsHtml}</tbody></table></div>`;
    }

    const t4 = document.getElementById('v440Tab4ActiveStreamSwitchBar');
    if (t4) {
      const activeSid = V440_STATE.activeTab4StreamId || 'S_PROTOCOL';
      const miniPills = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7']
        .map((sid) => {
          const isP = getStreamInfo(sid).paperModeOn !== false;
          return `<span class="v440-state-pill ${isP ? 'is-paper' : 'is-live'}" style="cursor:pointer" onclick="window.toggleStreamPaperModeV440('${sid}')">${sid}:${isP ? 'PAPER' : 'LIVE'}</span>`;
        })
        .join(' ');
      t4.innerHTML =
        `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">` +
        `<strong style="font-size:11px;color:var(--gold)">ACTIVE WORKBOOK STREAM MODE (${escHtml(activeSid)}):</strong>` +
        buildPaperSwitchHtml(activeSid, activeSid) +
        `</div>` +
        `<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">${miniPills}</div>`;
    }

    const t5 = document.getElementById('v440Tab5NewsStreamSwitchMount');
    if (t5) {
      t5.innerHTML =
        `<strong style="font-size:11px;color:var(--gold)">TAB #5 NEWS-TO-STREAM SIGNAL EXECUTION MODE:</strong>` +
        buildPaperSwitchHtml('S_NEWS', 'LANE-C NEWS');
    }

    const t6 = document.getElementById('v440Tab6Stream6SwitchMount');
    if (t6) {
      const isP6 = getStreamInfo('S6').paperModeOn !== false;
      t6.innerHTML =
        `<strong style="font-size:11px;color:var(--gold)">TAB #6 • STREAM 6 (OANDA v20 / ALPACA BRACKET) EXECUTION SWITCH:</strong>` +
        buildPaperSwitchHtml('S6', 'STREAM 6');
      const vBadge = document.getElementById('v431Tab6BrokerVenueBadge');
      if (vBadge) {
        vBadge.textContent = isP6
          ? 'PAPER MODE: ON (STATE: PAPER • $0.00 LIVE RISK)'
          : 'PAPER MODE: OFF (STATE: LIVE ARMED • OANDA v20 LIVE / ALPACA LIVE)';
        vBadge.style.color = isP6 ? '#5ad4ff' : '#ff8e99';
      }
    }

    const t7 = document.getElementById('v440Tab7Stream7SwitchMount');
    if (t7) {
      t7.innerHTML =
        `<strong style="font-size:11px;color:var(--gold)">TAB #7 • STREAM 7 (SOLANA JUPITER V6 / CRYPTO) EXECUTION SWITCH:</strong>` +
        buildPaperSwitchHtml('S7', 'STREAM 7');
    }
  }

  function renderSkillChallengeAndZeroZeroCardV440() {
    ensureStaticMountContainers();
    const host = document.getElementById('v440SkillChallengeAndZeroZeroSection');
    if (!host) return;
    const sc = V440_STATE.challengeScorecard;
    if (!sc || !sc.models) {
      host.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">` +
        `<div><span class="badge green">0-0 DOCTRINE • PREVIOUS SCORES BANKED: 0</span>` +
        `<h2 style="font-size:13.5px;color:var(--gold);margin:5px 0 0 0;text-transform:uppercase">Real 15-Task Blind 3-Model Skill Challenge (:4681 • :4682 • :4683 — Raw Unpadded Scores)</h2></div>` +
        `<span class="badge">Syncing Challenge Scorecard...</span></div>`;
      return;
    }

    const orderKeys = ['model1_4681', 'model2_4682', 'model3_4683'];
    const rows = orderKeys
      .map((k) => {
        const m = sc.models[k];
        if (!m) return '';
        const sb = m.sectionBreakdown || {};
        const s1 = sb.SECTION_1_REASONING_AND_MATH?.rawFraction || '0/3';
        const s2 = sb.SECTION_2_EXECUTABLE_CODE?.rawFraction || '0/3';
        const s3 = sb.SECTION_3_EXACT_INSTRUCTION_FOLLOWING?.rawFraction || '0/3';
        const s4 = sb.SECTION_4_QUANT_TRADING_TO_THE_CENT?.rawFraction || '0/3';
        const s5 = sb.SECTION_5_EPISTEMIC_HONESTY?.rawFraction || '0/3';
        return (
          `<tr>` +
          `<td style="font-weight:800;color:var(--gold)">${escHtml(m.label)}</td>` +
          `<td style="font-family:monospace">:${escHtml(m.port)}</td>` +
          `<td style="font-family:monospace">0-0</td>` +
          `<td style="font-family:monospace">${escHtml(s1)}</td>` +
          `<td style="font-family:monospace">${escHtml(s2)}</td>` +
          `<td style="font-family:monospace">${escHtml(s3)}</td>` +
          `<td style="font-family:monospace">${escHtml(s4)}</td>` +
          `<td style="font-family:monospace">${escHtml(s5)}</td>` +
          `<td style="font-weight:900;color:var(--emerald);font-family:monospace">${escHtml(m.rawFraction)} (${escHtml(m.exactPercentageUnrounded)}%)</td>` +
          `<td style="color:#ffb35c;font-family:monospace">${escHtml(m.failuresCount)} missed</td>` +
          `</tr>`
        );
      })
      .join('');

    const failuresHtml = orderKeys
      .map((k) => {
        const m = sc.models[k];
        if (!m) return '';
        const list = Array.isArray(m.failuresPublished) ? m.failuresPublished : [];
        const items =
          list.length === 0
            ? `<li style="color:var(--emerald)">0 failed tasks on this blind run.</li>`
            : list
                .map(
                  (f) =>
                    `<li><code style="color:#ff8e99">${escHtml(f.taskId)}</code> (<code>0/1</code>): ${escHtml(f.reason)}</li>`
                )
                .join('');
        return (
          `<div class="mini-card" style="padding:9px">` +
          `<div class="lbl" style="color:var(--gold)">${escHtml(m.label)} — RAW ${escHtml(m.rawFraction)} (${escHtml(m.failuresCount)} FAILURES PUBLISHED)</div>` +
          `<ul style="margin:6px 0 0 16px;padding:0;font-size:11px;line-height:1.45;color:#d8dee9;max-height:135px;overflow-y:auto">${items}</ul>` +
          `</div>`
        );
      })
      .join('');

    host.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">` +
      `<div>` +
      `<span class="badge green">0-0 DOCTRINE (PREVIOUS SCORES BANKED: 0) • ZERO PROMPT LEAKS • ZERO VETO PADDING • ZERO COMBINED HEADLINE</span>` +
      `<h2 style="font-size:13.5px;color:var(--gold);margin:5px 0 0 0;text-transform:uppercase">Real 15-Task Blind 3-Model Skill Challenge Scorecard (Identical Temp=${escHtml(sc.identicalSettings?.temperature ?? 0)}, Top_P=${escHtml(sc.identicalSettings?.top_p ?? 1)}, Max_Tokens=${escHtml(sc.identicalSettings?.max_tokens ?? 320)})</h2>` +
      `</div>` +
      `<span class="badge" style="border-color:var(--gold);color:var(--gold)">Completed: ${escHtml(sc.completedAtUtc || 'LIVE')}</span>` +
      `</div>` +
      `<div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.09);border-radius:9px;margin-bottom:9px">` +
      `<table><thead><tr>` +
      `<th>Model</th><th>Port</th><th>Start</th><th>1. Math/Logic</th><th>2. Exec Code</th><th>3. Exact Instr.</th><th>4. Quant (to Cent)</th><th>5. Honesty</th><th>Raw Earned Total</th><th>Published Misses</th>` +
      `</tr></thead><tbody>${rows}</tbody></table></div>` +
      `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px">${failuresHtml}</div>`;
  }

  async function fetchPaperModeStatusV440() {
    try {
      const r = await fetch(V440_API + '/api/quant/v25/streams/paper-mode-status');
      if (!r.ok) return null;
      const doc = await r.json();
      if (doc && doc.ok && Array.isArray(doc.streams)) {
        V440_STATE.streamsOrdered = doc.streams.map((s) => s.streamId);
        for (const s of doc.streams) {
          V440_STATE.streamsMap[s.streamId] = s;
        }
        V440_STATE.upstreamFeedReachability = doc.upstreamFeedReachability || null;
        V440_STATE.lastVerifiedProofRunId = doc.lastVerifiedProofRunId || null;
        renderAllStreamPaperSwitchesV440();
      }
      return doc;
    } catch (_) {
      renderAllStreamPaperSwitchesV440();
      return null;
    }
  }

  async function fetchLatestChallengeScorecardV440() {
    try {
      const r = await fetch(V440_API + '/api/quant/v25/challenge/latest-scorecard');
      if (!r.ok) return null;
      const doc = await r.json();
      if (doc && doc.ok && doc.models) {
        V440_STATE.challengeScorecard = doc;
        renderSkillChallengeAndZeroZeroCardV440();
      }
      return doc;
    } catch (_) {
      renderSkillChallengeAndZeroZeroCardV440();
      return null;
    }
  }

  window.toggleStreamPaperModeV440 = async function (streamId) {
    if (!streamId || V440_STATE.busyStreamId) return null;
    const cur = getStreamInfo(streamId);
    const targetPaperModeOn = cur.paperModeOn === false ? true : false;
    V440_STATE.busyStreamId = streamId;
    try {
      const headers = typeof authHeaders === 'function' ? authHeaders() : { 'Content-Type': 'application/json' };
      const solPk =
        (window.solana && window.solana.publicKey && window.solana.publicKey.toString && window.solana.publicKey.toString()) || '';
      const evmAddr =
        (window.ethereum && window.ethereum.selectedAddress) || '';
      const resp = await fetch(V440_API + '/api/quant/v25/streams/paper-mode', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          streamId,
          paperModeOn: targetPaperModeOn,
          reason: targetPaperModeOn ? 'BOSS_UI_SWITCH_TO_PAPER' : 'BOSS_UI_SWITCH_TO_LIVE',
          clientSolanaPubkey: solPk,
          clientEvmAddress: evmAddr,
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 403) {
        V440_STATE.lastToastMsg = `BOSS UNLOCK REQUIRED (HTTP 403) — ${streamId} stays in PAPER MODE.`;
        if (typeof window.__v450ShowBossUnlockRequired403 === 'function') {
          window.__v450ShowBossUnlockRequired403(`PAPER/LIVE Switch (${streamId})`);
        }
        renderAllStreamPaperSwitchesV440();
        return { ok: false, status: 403, data };
      }
      if (!resp.ok || !data.ok) {
        V440_STATE.lastToastMsg = `Switch notice on ${streamId}: ${data.error || resp.status}`;
        renderAllStreamPaperSwitchesV440();
        return { ok: false, status: resp.status, data };
      }
      const snapObj = data.snapshot || data.statusSnapshot;
      if (snapObj && Array.isArray(snapObj.streams)) {
        for (const s of snapObj.streams) {
          V440_STATE.streamsMap[s.streamId] = s;
        }
      } else if (data.updated) {
        V440_STATE.streamsMap[streamId] = { ...cur, ...data.updated };
      }
      V440_STATE.lastToastMsg = `${streamId} switched to ${targetPaperModeOn ? 'PAPER MODE (ON • $0 risked)' : 'LIVE MODE (OFF • Real execution armed)'}.`;
      renderAllStreamPaperSwitchesV440();
      return { ok: true, status: 200, data };
    } catch (err) {
      V440_STATE.lastToastMsg = `Network error toggling ${streamId}: ${String(err?.message || err)}`;
      renderAllStreamPaperSwitchesV440();
      return { ok: false, status: 0 };
    } finally {
      V440_STATE.busyStreamId = '';
    }
  };

  window.refreshAllStreamPaperSwitchesV440 = fetchPaperModeStatusV440;
  window.renderAllStreamPaperSwitchesV440 = renderAllStreamPaperSwitchesV440;
  window.fetchLatestChallengeScorecardV440 = fetchLatestChallengeScorecardV440;

  function hookExistingUiRenderers() {
    // Hook renderDedicatedStreams so #panel_S1..#panel_S7 keep their PAPER/LIVE switches immediately after every SSE re-render
    if (typeof window.renderDedicatedStreams === 'function' && !window.__v440HookedStreams) {
      const origRenderStreams = window.renderDedicatedStreams;
      window.renderDedicatedStreams = function () {
        const out = origRenderStreams.apply(this, arguments);
        renderAllStreamPaperSwitchesV440();
        return out;
      };
      window.__v440HookedStreams = true;
    }

    // Hook selectTab4StreamWorkbookV430 so Tab #4's active stream switch tracks the chosen workbook (all -> S_PROTOCOL, 1..7 -> S1..S7)
    if (typeof window.selectTab4StreamWorkbookV430 === 'function' && !window.__v440HookedTab4) {
      const origSelectWb = window.selectTab4StreamWorkbookV430;
      window.selectTab4StreamWorkbookV430 = function (wbKey) {
        const k = String(wbKey || 'all').trim();
        V440_STATE.activeTab4StreamId = /^[1-7]$/.test(k) ? 'S' + k : 'S_PROTOCOL';
        renderAllStreamPaperSwitchesV440();
        return origSelectWb.apply(this, arguments);
      };
      window.__v440HookedTab4 = true;
    }

    // Hook SSE EventSource on WAR_ROOM_STATE if active so live flips broadcast across tabs immediately
    if (typeof WAR_ROOM_STATE === 'object' && WAR_ROOM_STATE && WAR_ROOM_STATE.eventSource && !window.__v440HookedSse) {
      WAR_ROOM_STATE.eventSource.addEventListener('v440_stream_paper_mode_changed', function (ev) {
        try {
          const payload = JSON.parse(ev.data || '{}');
          if (payload && Array.isArray(payload.streams)) {
            for (const s of payload.streams) {
              V440_STATE.streamsMap[s.streamId] = s;
            }
            renderAllStreamPaperSwitchesV440();
          } else if (payload && payload.streamId && payload.updated) {
            V440_STATE.streamsMap[payload.streamId] = {
              ...(V440_STATE.streamsMap[payload.streamId] || {}),
              ...payload.updated,
            };
            renderAllStreamPaperSwitchesV440();
          }
        } catch (_) {}
      });
      window.__v440HookedSse = true;
    }
  }

  function bootV440() {
    renderAllStreamPaperSwitchesV440();
    renderSkillChallengeAndZeroZeroCardV440();
    hookExistingUiRenderers();
    fetchPaperModeStatusV440();
    fetchLatestChallengeScorecardV440();
    setTimeout(hookExistingUiRenderers, 1500);
    setInterval(function () {
      hookExistingUiRenderers();
      if (!document.hidden) {
        fetchPaperModeStatusV440();
      }
    }, 20000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV440);
  } else {
    bootV440();
  }
})();
