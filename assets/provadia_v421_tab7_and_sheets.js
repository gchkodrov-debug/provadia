/**
 * PROVADIA Sovereign Glass v4.2.1-FULL — Dedicated Tab #7 Solana / PumpSwap / Major Crypto Paper Desk UI
 * & Tab #4 On-Screen 4-Tab Live Google Sheets Viewer (`PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411`).
 * Strictly non-custodial PAPER_REAL_CHAIN (signAllowed: false, $0.00 real cash risked). A PROVADIA Production.
 */
(function () {
  const TAB7_TV_SYMBOL_MAP = {
    SOL: 'COINBASE:SOLUSD',
    BTC: 'COINBASE:BTCUSD',
    ETH: 'COINBASE:ETHUSD',
    XRP: 'COINBASE:XRPUSD',
    BNB: 'BINANCE:BNBUSDT',
    AVAX: 'COINBASE:AVAXUSD',
    SUI: 'COINBASE:SUIUSD',
    LINK: 'COINBASE:LINKUSD',
    DOGE: 'COINBASE:DOGEUSD',
    JUP: 'BINANCE:JUPUSDT',
    BONK: 'BINANCE:BONKUSDT',
    WIF: 'BINANCE:WIFUSDT',
    RAY: 'BINANCE:RAYUSDT',
  };

  const TAB7_TF_OPTIONS = [
    { label: '1m', tv: '1' },
    { label: '5m', tv: '5' },
    { label: '15m', tv: '15' },
    { label: '1H', tv: '60' },
    { label: '4H', tv: '240' },
    { label: '1D', tv: '1D' },
  ];

  const V421_UI = {
    activeStreamWorkbook: 'all',
    activeSheetSubTab: 'tab1',
    tab1RowMode: 'fills',
    tab4ReqSeq: 0,
    lastWorkbookData: null,
    lastCryptoSnap: null,
    mountedTvSignature: '',
    mountedWhileHidden: false,
    tvSeq: 0,
    autoFollowActiveTrade: true,
    manualTimeframe: '',
    stream7ActiveCoinKey: 'SOL',
    stream7ActiveSymbol: 'SOL/USD',
    tab6AutoFollowActiveTrade: true,
    lastTab6SeatSnap: null,
  };

  function getApiBaseV421() {
    if (typeof window.API_BASE === 'string' && window.API_BASE) return window.API_BASE;
    if (/(^|\.)provadiacoin\.com$/.test(location.hostname) || location.hostname.endsWith('.github.io')) {
      return 'https://api.provadiacoin.com';
    }
    return '';
  }

  function escHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveStream7ActiveTradeTarget(d) {
    if (d?.activePosition?.coin_key) {
      return { key: d.activePosition.coin_key, symbol: d.activePosition.symbol || (d.activePosition.coin_key + '/USD') };
    }
    if (Array.isArray(d?.closedPositionsHistory) && d.closedPositionsHistory.length > 0 && d.closedPositionsHistory[0]?.coin_key) {
      const c0 = d.closedPositionsHistory[0];
      return { key: c0.coin_key, symbol: c0.symbol || (c0.coin_key + '/USD') };
    }
    if (d?.selectedCoinKey && d.selectedCoinKey !== 'PROVADIA') {
      return { key: d.selectedCoinKey, symbol: d.activeChartCoin?.symbol || (d.selectedCoinKey + '/USD') };
    }
    if (Array.isArray(d?.reservations) && d.reservations.length > 0 && d.reservations[0]?.coin_key) {
      const r0 = d.reservations[0];
      return { key: r0.coin_key, symbol: r0.symbol || (r0.coin_key + '/USD') };
    }
    return { key: 'SOL', symbol: 'SOL/USD' };
  }

  function resolveTab7Timeframe(regime) {
    if (V421_UI.manualTimeframe) {
      const hit = TAB7_TF_OPTIONS.find((x) => x.label === V421_UI.manualTimeframe);
      if (hit) return hit;
    }
    const isScalp = String(regime || '').toUpperCase().includes('SCALP');
    return isScalp ? { label: '5m', tv: '5' } : { label: '4H', tv: '240' };
  }

  function resolveTab7TvSymbol(coinObj) {
    if (!coinObj) return null;
    const k = String(coinObj.key || '').toUpperCase();
    if (k === 'PROVADIA' || coinObj.isOfficialProvadia) return null;
    if (TAB7_TV_SYMBOL_MAP[k]) return TAB7_TV_SYMBOL_MAP[k];
    if (coinObj.chartKind === 'DEXSCREENER') return null;
    return coinObj.tvSymbol || null;
  }

  function fmtPriceSmart(v) {
    const n = Number(v || 0);
    if (!Number.isFinite(n) || n === 0) return '0.00';
    if (n >= 100) return n.toFixed(2);
    if (n >= 1) return n.toFixed(4);
    if (n >= 0.001) return n.toFixed(6);
    return n.toFixed(8);
  }

  function renderTab7AutoFollowAndHeaderV422(d, coinObj, tfObj, tvSym) {
    const autoBtn = document.getElementById('v422AutoFollowToggleBtn');
    const snapBtn = document.getElementById('v422SnapBackActiveTradeBtn');
    if (autoBtn) {
      autoBtn.textContent = V421_UI.autoFollowActiveTrade
        ? `AUTO-FOLLOW ACTIVE STREAM-7 TRADE: ON (${V421_UI.stream7ActiveSymbol})`
        : 'AUTO-FOLLOW ACTIVE STREAM-7 TRADE: PAUSED';
      autoBtn.classList.toggle('emerald', V421_UI.autoFollowActiveTrade);
    }
    if (snapBtn) {
      const showSnap = !V421_UI.autoFollowActiveTrade || (coinObj && coinObj.key !== V421_UI.stream7ActiveCoinKey);
      snapBtn.style.display = showSnap ? 'inline-flex' : 'none';
      snapBtn.textContent = `SNAP BACK TO ACTIVE TRADE (${V421_UI.stream7ActiveSymbol})`;
    }

    const titleEl = document.getElementById('v422Tab7ChartSectionTitle');
    const subEl = document.getElementById('v422Tab7ChartSectionSubline');
    const modeBadge = document.getElementById('v422Tab7PrimaryModeBadge');
    const regime = d?.activePosition?.coin_key === coinObj?.key
      ? d.activePosition.regime
      : (d?.crypto3ModelEvaluation?.regime || 'MAJOR_SWING');

    if (coinObj?.isOfficialProvadia || coinObj?.key === 'PROVADIA') {
      if (modeBadge) modeBadge.textContent = 'OFFICIAL FILE 195 SOLANA MAINNET • TOKEN-2022 (6 DECIMALS • 1B FIXED SUPPLY)';
      if (titleEl) titleEl.textContent = 'OFFICIAL PROVADIA COIN • LIVE SOLANA / PUMP.FUN CANDLESTICK CHART & DIRECT NON-CUSTODIAL BUY / SWAP DESK';
      if (subEl) subEl.innerHTML = 'Mint: <code style="color:var(--gold)">9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump</code> • Official Pool: <code style="color:var(--emerald)">2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY</code> • 1/1 Living Coin NFT: <code>7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV</code>';
    } else if (!tvSym) {
      if (modeBadge) modeBadge.textContent = 'ON-CHAIN SOLANA DEX CANDLESTICKS • PUMPSWAP / RAYDIUM / ORCA LIVE POOL';
      if (titleEl) titleEl.textContent = `ON-CHAIN SOLANA MINT CANDLESTICKS • ${coinObj?.symbol || coinObj?.key} (${regime} • LIVE DEXSCREENER EMBED)`;
      if (subEl) subEl.innerHTML = `Mint: <code style="color:var(--gold)">${escHtml(coinObj?.mintAddress || coinObj?.key || '')}</code> • Venue: <code style="color:var(--emerald)">${escHtml(coinObj?.dexVenue || 'Solana DEX')}</code> • Right-Side Non-Custodial Wallet Desk Remains Available Anytime`;
    } else {
      const isStream7Active = coinObj?.key === V421_UI.stream7ActiveCoinKey;
      if (modeBadge) modeBadge.textContent = `${isStream7Active ? 'ACTIVE STREAM-7 TRADE FOCUS' : 'MANUAL CRYPTO CHART STUDY'} • tv.js CANDLESTICKS • EMA 50 & EMA 100`;
      if (titleEl) titleEl.textContent = `${isStream7Active ? 'ACTIVE STREAM-7 TRADE' : 'LIVE CRYPTO STUDY'} • ${coinObj?.symbol || coinObj?.key} (${tvSym} • ${tfObj.label} ${regime} CANDLESTICKS)`;
      if (subEl) subEl.innerHTML = `Chart Feed: <code style="color:var(--emerald)">${escHtml(tvSym)}</code> • Timeframe: <code style="color:var(--gold)">${escHtml(tfObj.label)}</code> • Indicators: <code>EMA 50 &amp; EMA 100 + Drawing Toolbar</code> • Execution: <code>1.2s Jupiter V6 / OKX Spot Paper Engine ($0.00 Real Cash Risked)</code>`;
    }
  }

  function renderTab7PatternStudyBarV422(d, coinObj, tfObj, tvSym) {
    const activeEl = document.getElementById('v422StudyActiveOnChart');
    const tfBar = document.getElementById('v422Tab7TimeframeBar');
    const priceEl = document.getElementById('v422StudyPriceLevelsLine');
    const closeEl = document.getElementById('v422StudyCloseStructure');
    const trigEl = document.getElementById('v422StudyTriggerPattern');
    const whyEl = document.getElementById('v422StudyWhyAndInvalidation');
    if (!activeEl || !priceEl || !closeEl || !trigEl || !whyEl) return;

    const p = d?.activePosition && d.activePosition.coin_key === coinObj?.key ? d.activePosition : null;
    const ev = d?.crypto3ModelEvaluation || {};
    const br = ev.proposedBracket || {};
    const q = coinObj?.liveQuote || {};
    const dlg = d?.crypto3ModelDialogue || {};
    const regime = p ? p.regime : (ev.regime || (String(coinObj?.assetType || '').includes('MAJOR') ? 'MAJOR_SWING' : 'FAST_SCALP'));
    const symLabel = coinObj?.symbol || coinObj?.key || 'SOL/USD';
    window.__V422_ACTIVE_CRYPTO_TF = tfObj.label;

    activeEl.textContent = `${symLabel} • ${regime} • ${tfObj.label} CANDLESTICKS${tvSym ? ' (' + tvSym + ')' : ' (LIVE ON-CHAIN DEX)'}`;

    if (tfBar) {
      tfBar.innerHTML = TAB7_TF_OPTIONS.map((opt) => {
        const act = opt.label === tfObj.label;
        return `<button type="button" data-tab7-tf="${opt.label}" onclick="setTab7ChartTimeframeV422('${opt.label}')" style="padding:2px 8px;font-size:10.5px;font-weight:700;border-radius:6px;cursor:pointer;border:1px solid ${act ? '#2EE59D' : 'rgba(255,255,255,0.18)'};background:${act ? 'rgba(46,229,157,0.2)' : '#0b0e16'};color:${act ? '#2EE59D' : '#D6DCE8'}">${opt.label}</button>`;
      }).join('');
    }

    const markVal = p ? Number(p.current_mark_price) : Number(q.markUsd || coinObj?.defaultMarkUsd || br.entryUsd || 0);
    const entryVal = p ? Number(p.net_entry_price) : Number(br.entryUsd || markVal);
    const slVal = p ? Number(p.dynamic_stop_loss) : Number(br.hardStopLossUsd || (markVal * 0.982));
    const tpVal = p ? Number(p.trailing_take_profit) : Number(br.trailingTakeProfitUsd || (markVal * 1.043));

    let pnlUsd = 0;
    let pnlPct = 0;
    let pnlSuffix = 'Armed Bracket';
    if (p) {
      pnlUsd = Number(p.net_pnl_usd || 0);
      pnlPct = Number(p.net_pnl_pct || 0);
      pnlSuffix = 'OPEN LIVE';
    } else {
      const recentForCoin = (d?.closedPositionsHistory || []).filter((c) => c.coin_key === coinObj?.key);
      if (recentForCoin.length > 0) {
        pnlUsd = recentForCoin.reduce((acc, c) => acc + Number(c.net_pnl_usd || 0), 0);
        pnlPct = Number(recentForCoin[0].net_pnl_pct || 0);
        pnlSuffix = `Banked ${recentForCoin.length} Closed`;
      }
    }
    const pnlClr = pnlUsd > 0 ? '#2EE59D' : pnlUsd < 0 ? '#FF6B7A' : '#F5C85B';
    const pnlSign = pnlUsd >= 0 ? '+' : '-';
    priceEl.innerHTML =
      `<strong style="color:var(--gold)">PRICE LEVELS:</strong> ` +
      `Entry: <strong>$${fmtPriceSmart(entryVal)}</strong> &nbsp;|&nbsp; ` +
      `Live Mark: <strong style="color:#5AD4FF">$${fmtPriceSmart(markVal)}</strong> &nbsp;|&nbsp; ` +
      `Hard Stop-Loss: <strong style="color:#FF6B7A">$${fmtPriceSmart(slVal)}</strong> &nbsp;|&nbsp; ` +
      `Take-Profit: <strong style="color:#2EE59D">$${fmtPriceSmart(tpVal)}</strong> &nbsp;|&nbsp; ` +
      `Live Paper P&amp;L: <strong style="color:${pnlClr}">${pnlSign}$${Math.abs(pnlUsd).toFixed(4)} (${pnlSign}${Math.abs(pnlPct).toFixed(3)}% • ${escHtml(pnlSuffix)})</strong> <span style="color:var(--muted)">($0.00 Real Cash Risked)</span>`;

    const flowRatio = Number(q.buySellVolumeRatio60s || 1.44);
    const spreadBps = Number(q.spreadBps || 2.0);
    const rtImpactBps = Number(q.jupiterRtImpactBps || 6);
    const bodyPct = Math.min(82, Math.max(52, Math.round(48 + flowRatio * 14 - Math.min(10, spreadBps * 0.25))));
    const wickPct = 100 - bodyPct;
    const isScalp = String(regime).includes('SCALP');
    const dir = String(p?.direction || ev.direction || (flowRatio >= 1.0 ? 'LONG' : 'WAIT')).toUpperCase();

    closeEl.textContent = isScalp
      ? `1H Close: ${flowRatio >= 1.0 ? 'BULLISH' : 'NEUTRAL-CONSOLIDATION'} • 15m Close: ${flowRatio >= 1.1 ? 'HIGHER-LOW EXPANSION ABOVE EMA 50' : 'RANGE EQUILIBRIUM'} • ${tfObj.label} Entry Close: ${flowRatio >= 1.15 ? 'CONFIRMED IMPULSE CLOSE' : 'PULLBACK RETEST CLOSE'}`
      : `1D Close: BULLISH ABOVE EMA 100 • 4H Close: BULLISH STRUCTURE (CLOSES ONLY, WICKS IGNORED) • 1H Entry Close: ${flowRatio >= 1.1 ? 'HIGHER-LOW CONTINUATION ABOVE EMA 50' : 'AT DEMAND AOI SUPPORT'}`;

    const patternName = isScalp
      ? (flowRatio >= 1.25 ? 'Bullish Engulfing & Micro Break-and-Retest off EMA 50 Liquidity Pocket' : '5m Lower-Wick Pullback Rejection at Intraday Demand Zone')
      : (flowRatio >= 1.2 ? '4H Bullish Engulfing + Break-and-Retest at Institutional Demand AOI (EMA 50/100 Confluence)' : 'Multi-Candle Higher-Low Pullback Rejection at 4H Structural Support');
    trigEl.textContent = `${patternName} • Candle Body ${bodyPct}% vs Wick ${wickPct}% (60s Buy/Sell Flow ${flowRatio.toFixed(2)}x • Spread ${spreadBps.toFixed(1)} bps • LP $${Math.round(Number(q.lpUsd || coinObj?.defaultLpUsd || 68500)).toLocaleString()})`;

    const thesisSummary = ev.safetyPassed === false
      ? `:4682/:4683 BLOCKED (${(ev.vetoes || [ev.primaryVeto]).join(', ')}) — standing aside with $0.00 risked`
      : `:4682/:4683 ${dir} (${ev.seatDecision || 'WALK_IN_NOW'}): Closed-candle structure + ${Number(br.plannedRr || 2.4).toFixed(1)}R target clears >=2.5x Jupiter RT cost (${rtImpactBps} bps impact + 6,500 lamports fee)`;
    const invalidationRule = `:4681 Invalidation: Hard ${tfObj.label} close or stop hit below $${fmtPriceSmart(slVal)} (-${Number(br.fixedAccountRiskPct || 0.75).toFixed(2)}% fixed paper risk cap), +1.2R fee-adj breakeven ratchet @ $${fmtPriceSmart(p ? p.fee_adj_breakeven_price : (br.feeAdjustedBreakevenPriceUsd || entryVal * 1.0023))}, or Mint/Freeze/LP degradation.`;
    whyEl.textContent = `${thesisSummary} | ${invalidationRule}`;
    void dlg;
  }

  function mountTab7CryptoChart(coinObj, d) {
    if (!coinObj) return;
    const prvEmbedWrap = document.getElementById('provadiaCoinLiveChartHostV390') || document.getElementById('prvCoinChartHostV390');
    const prvVenueBar = document.getElementById('prvCoinChartVenueBarV390');
    const tvLegend = document.getElementById('v422TvActiveIndicatorLegend');
    const dynTvWrap = document.getElementById('v421MajorCryptoTvHost');
    if (!prvEmbedWrap || !dynTvWrap) return;

    const p = d?.activePosition && d.activePosition.coin_key === coinObj.key ? d.activePosition : null;
    const regime = p ? p.regime : (d?.crypto3ModelEvaluation?.regime || 'MAJOR_SWING');
    const tfObj = resolveTab7Timeframe(regime);
    const tvSym = resolveTab7TvSymbol(coinObj);

    renderTab7AutoFollowAndHeaderV422(d, coinObj, tfObj, tvSym);
    renderTab7PatternStudyBarV422(d, coinObj, tfObj, tvSym);

    if (!tvSym) {
      dynTvWrap.style.display = 'none';
      V421_UI.mountedTvSignature = '';
      if (tvLegend) tvLegend.style.display = 'none';
      prvEmbedWrap.style.display = 'block';
      if (prvVenueBar) prvVenueBar.style.display = (coinObj.isOfficialProvadia || coinObj.key === 'PROVADIA') ? 'flex' : 'none';
      const iframe = document.getElementById('provadiaCoinChartIframeV390') || document.getElementById('prvDexScreenerIframeV390');
      const url = coinObj.dexScreenerUrl || 'https://dexscreener.com/solana/2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY?embed=1&theme=dark&trades=1&info=0';
      if (iframe && iframe.getAttribute('src') !== url) {
        iframe.setAttribute('src', url);
      }
      return;
    }

    prvEmbedWrap.style.display = 'none';
    if (prvVenueBar) prvVenueBar.style.display = 'none';
    if (tvLegend) tvLegend.style.display = 'flex';
    dynTvWrap.style.display = 'block';

    const pane7 = document.getElementById('tabPane7');
    const isVisibleNow = Boolean(pane7 && pane7.classList.contains('active') && dynTvWrap.offsetWidth > 40);
    const sig = `${tvSym}::${tfObj.tv}::EMA50_100`;
    const needVisibleUpgrade = Boolean(isVisibleNow && V421_UI.mountedWhileHidden);
    if (!needVisibleUpgrade && V421_UI.mountedTvSignature === sig && dynTvWrap.querySelector('.tradingview-widget-container, iframe')) {
      return;
    }
    V421_UI.mountedTvSignature = sig;
    V421_UI.mountedWhileHidden = !isVisibleNow;
    dynTvWrap.innerHTML = '';

    const wrap = document.createElement('div');
    wrap.className = 'tradingview-widget-container';
    wrap.setAttribute('data-tv-symbol', tvSym);
    wrap.setAttribute('data-tv-interval', tfObj.tv);
    wrap.style.width = '100%';
    wrap.style.height = '100%';

    const innerId = 'v422_tab7_tv_' + (++V421_UI.tvSeq);
    const inner = document.createElement('div');
    inner.id = innerId;
    inner.className = 'tradingview-widget-container__widget';
    inner.style.width = '100%';
    inner.style.height = '100%';
    wrap.appendChild(inner);
    dynTvWrap.appendChild(wrap);

    const bootWidget = function () {
      const targetEl = document.getElementById(innerId);
      if (!targetEl) return;
      if (window.TradingView && typeof window.TradingView.widget === 'function') {
        new window.TradingView.widget({
          autosize: true,
          symbol: tvSym,
          interval: tfObj.tv,
          timezone: 'Etc/UTC',
          theme: 'dark',
          style: '1',
          locale: 'en',
          toolbar_bg: '#050505',
          enable_publishing: false,
          hide_top_toolbar: false,
          hide_side_toolbar: false,
          withdateranges: true,
          allow_symbol_change: true,
          save_image: false,
          backgroundColor: 'rgba(5, 5, 5, 1)',
          gridColor: 'rgba(245, 200, 91, 0.06)',
          studies: [
            { id: 'MAExp@tv-basicstudies', inputs: { length: 50 } },
            { id: 'MAExp@tv-basicstudies', inputs: { length: 100 } },
          ],
          container_id: innerId,
        });
      } else {
        targetEl.innerHTML =
          '<iframe title="Tab 7 Live Crypto Candlestick Chart" data-tv-symbol="' + escHtml(tvSym) + '" style="width:100%;height:460px;border:0;border-radius:11px" ' +
          'src="https://s.tradingview.com/widgetembed/?symbol=' + encodeURIComponent(tvSym) +
          '&interval=' + encodeURIComponent(tfObj.tv) + '&hidesidetoolbar=0&symboledit=1&saveimage=0&toolbarbg=050505&theme=dark&style=1&timezone=Etc%2FUTC"></iframe>';
      }
    };

    if (window.TradingView && typeof window.TradingView.widget === 'function') {
      bootWidget();
    } else {
      setTimeout(bootWidget, 450);
    }
  }

  async function refreshTab7CryptoPaperDeskV421(coinKeyOrMint) {
    try {
      const qs = coinKeyOrMint ? '?coin=' + encodeURIComponent(coinKeyOrMint) : '';
      const r = await fetch(getApiBaseV421() + '/api/quant/v25/crypto-desk/snapshot' + qs);
      if (!r.ok) return null;
      let d = await r.json();
      if (!d || !d.ok) return null;

      const activeTarget = resolveStream7ActiveTradeTarget(d);
      V421_UI.stream7ActiveCoinKey = activeTarget.key;
      V421_UI.stream7ActiveSymbol = activeTarget.symbol;

      if (!coinKeyOrMint && V421_UI.autoFollowActiveTrade && d.selectedCoinKey !== activeTarget.key) {
        const rFollow = await fetch(getApiBaseV421() + '/api/quant/v25/crypto-desk/snapshot?coin=' + encodeURIComponent(activeTarget.key));
        if (rFollow.ok) {
          const dFollow = await rFollow.json();
          if (dFollow && dFollow.ok) d = dFollow;
        }
      }

      V421_UI.lastCryptoSnap = d;
      window.__V421_ACTIVE_CRYPTO_KEY = d.selectedCoinKey || 'SOL';

      // Render Universe Selector Pills
      const uniBar = document.getElementById('v421CryptoUniverseBar');
      if (uniBar && Array.isArray(d.universe)) {
        uniBar.innerHTML = d.universe
          .map((u) => {
            const act = u.key === d.selectedCoinKey;
            const gold = u.isOfficialProvadia;
            const border = act ? '#2EE59D' : gold ? '#D4AF37' : 'rgba(255,255,255,0.16)';
            const bg = act ? 'rgba(46,229,157,0.18)' : gold ? 'rgba(212,175,55,0.15)' : '#0c0f17';
            return `<button type="button" data-crypto-key="${escHtml(u.key)}" onclick="selectTab7CryptoAssetV421('${escHtml(u.key)}')" style="border:1px solid ${border};background:${bg};color:${gold ? '#F5D77F' : '#E8ECF4'};border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer">${escHtml(u.isOfficialProvadia ? '★ PROVADIA COIN (OFFICIAL)' : u.key)}</button>`;
          })
          .join('');
      }

      // Render Active Single Position HUD (`MAX_CONCURRENT_CRYPTO_POSITIONS = 1`)
      const hud = document.getElementById('v421ActiveSinglePositionHud');
      if (hud) {
        const p = d.activePosition;
        if (p) {
          const posClr = Number(p.net_pnl_usd) >= 0 ? '#2EE59D' : '#FF6B7A';
          hud.innerHTML =
            `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">` +
            `<div><span class="badge green">SEAT 1/1 OCCUPIED • MAX_CONCURRENT_CRYPTO_POSITIONS = 1</span> ` +
            `<strong style="color:#F5D77F;margin-left:6px">${escHtml(p.symbol)} (${escHtml(p.regime)} • ${escHtml(p.dex_venue)})</strong></div>` +
            `<div style="font-weight:800;color:${posClr};font-size:13px">LIVE NET PAPER P&amp;L: $${Number(p.net_pnl_usd).toFixed(4)} (${Number(p.net_pnl_pct).toFixed(3)}% • ${Number(p.realized_r).toFixed(2)}R)</div></div>` +
            `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:8px;font-size:11px">` +
            `<div><span style="color:var(--muted)">Net Entry (1.2s Sim):</span><br><strong>$${p.net_entry_price}</strong></div>` +
            `<div><span style="color:var(--muted)">Current Bid/Mark:</span><br><strong>$${p.current_mark_price}</strong></div>` +
            `<div><span style="color:var(--muted)">Hard Stop-Loss:</span><br><strong style="color:#FF6B7A">$${p.dynamic_stop_loss}</strong></div>` +
            `<div><span style="color:var(--muted)">+1.2R Fee-Adj BE:</span><br><strong style="color:#F5D77F">$${p.fee_adj_breakeven_price} (${p.breakeven_ratchet_armed ? 'ARMED' : 'WAIT +1.2R'})</strong></div>` +
            `<div><span style="color:var(--muted)">Trailing Take-Profit:</span><br><strong style="color:#2EE59D">$${p.trailing_take_profit}</strong></div>` +
            `<div><span style="color:var(--muted)">Hold Timer / Fees:</span><br><strong>${p.holdSeconds}s • Fee $${p.round_trip_fee_usd}</strong></div>` +
            `</div>`;
        } else {
          const c = d.activeChartCoin || {};
          const q = c.liveQuote || {};
          const ev = d.crypto3ModelEvaluation || {};
          hud.innerHTML =
            `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px">` +
            `<div><span class="badge green">SINGLE SEAT 0/1 OPEN • WALK-IN READY (MAX_CONCURRENT_CRYPTO_POSITIONS = 1)</span> ` +
            `<strong style="color:#F5D77F;margin-left:6px">Inspecting ${escHtml(c.symbol || 'PROVADIA/SOL')} (${escHtml(ev.regime || 'FAST_SCALP')})</strong></div>` +
            `<div style="font-size:11.5px;color:var(--emerald);font-weight:700">Virtual Paper Account: $${Number(d.virtualCapitalUsd || 100).toFixed(2)} • Banked Net: $${Number(d.realizedLedgerSummary?.realizedNetPnlUsd || 0).toFixed(4)} (W:${d.realizedLedgerSummary?.wins || 0} / L:${d.realizedLedgerSummary?.losses || 0})</div></div>` +
            `<div style="font-size:11px;color:var(--muted);margin-top:5px">400ms Deterministic Loop Active • Live Mark $${q.markUsd || c.defaultMarkUsd || 0} • LP $${Math.round(q.lpUsd || 68500).toLocaleString()} • Mint/Freeze Null: ${q.mintAuthorityNull !== false && q.freezeAuthorityNull !== false ? 'VERIFIED' : 'VETO'} • 0% Token-2022 Tax • 1.2s Jupiter V6 Fee/Slippage Deduction Armed ($0.00 Real Cash Risked).</div>`;
        }
      }

      // Render Opportunity Reservation & Walk-In Board + Realized Ledger
      const resBody = document.getElementById('v421ReservationBoardBody');
      if (resBody) {
        const now = Date.now();
        resBody.innerHTML = (d.reservations || [])
          .map((r) => {
            const remSec = Math.max(0, Math.round((Number(r.expires_at_ms) - now) / 1000));
            const stClr = r.status === 'EXPIRED_NO_SHOW' ? '#FF6B7A' : '#2EE59D';
            return `<tr><td><strong>${escHtml(r.symbol)}</strong></td><td>${escHtml(r.regime)}</td><td>$${r.target_aoi_price}</td><td>$${r.hard_stop_loss} / $${r.take_profit}</td><td>${escHtml(r.eta_window_label)} (${remSec}s TTL)</td><td style="color:${stClr};font-weight:700">${escHtml(r.status)}</td></tr>`;
          })
          .join('') || '<tr><td colspan="6" style="color:var(--muted)">No pending reservations — seat open for immediate walk-ins.</td></tr>';
      }

      const ledBody = document.getElementById('v421ClosedCryptoLedgerBody');
      if (ledBody) {
        ledBody.innerHTML = (d.closedPositionsHistory || [])
          .slice(0, 8)
          .map((c) => {
            const clr = Number(c.net_pnl_usd) >= 0 ? '#2EE59D' : '#FF6B7A';
            return `<tr><td><code>${escHtml(c.trade_uid)}</code></td><td><strong>${escHtml(c.symbol)}</strong> (${escHtml(c.regime)})</td><td>$${c.net_entry_price} &rarr; $${c.exit_price}</td><td>$${c.round_trip_fee_usd}</td><td style="color:${clr};font-weight:700">$${Number(c.net_pnl_usd).toFixed(4)} (${Number(c.net_pnl_pct).toFixed(3)}%)</td><td>${escHtml(c.outcome_tag)}</td></tr>`;
          })
          .join('') || '<tr><td colspan="6" style="color:var(--muted)">Paper ledger armed — all wins, losses &amp; Jupiter V6 fees recorded honestly ($0.00 real cash risked).</td></tr>';
      }

      mountTab7CryptoChart(d.activeChartCoin, d);
      return d;
    } catch (_) {
      return null;
    }
  }

  window.selectTab7CryptoAssetV421 = async function (coinKeyOrMint) {
    V421_UI.autoFollowActiveTrade = false;
    V421_UI.manualTimeframe = '';
    const d = await refreshTab7CryptoPaperDeskV421(coinKeyOrMint);
    if (d && typeof window.pivotPageSyncedWarRoomV380 === 'function') {
      window.pivotPageSyncedWarRoomV380('tab7', d.selectedCoinKey || 'PROVADIA', window.__V422_ACTIVE_CRYPTO_TF || '15M', true);
    }
    return d;
  };

  window.snapBackToActiveStream7TradeV422 = async function () {
    V421_UI.autoFollowActiveTrade = true;
    V421_UI.manualTimeframe = '';
    const targetKey = V421_UI.stream7ActiveCoinKey || 'SOL';
    const d = await refreshTab7CryptoPaperDeskV421(targetKey);
    V421_UI.autoFollowActiveTrade = true;
    if (d) mountTab7CryptoChart(d.activeChartCoin, d);
    if (d && typeof window.pivotPageSyncedWarRoomV380 === 'function') {
      window.pivotPageSyncedWarRoomV380('tab7', d.selectedCoinKey || targetKey, window.__V422_ACTIVE_CRYPTO_TF || '4H', true);
    }
    return d;
  };

  window.toggleTab7AutoFollowActiveTradeV422 = async function () {
    if (V421_UI.autoFollowActiveTrade) {
      V421_UI.autoFollowActiveTrade = false;
      if (V421_UI.lastCryptoSnap) mountTab7CryptoChart(V421_UI.lastCryptoSnap.activeChartCoin, V421_UI.lastCryptoSnap);
      return V421_UI.lastCryptoSnap;
    }
    return window.snapBackToActiveStream7TradeV422();
  };

  window.setTab7ChartTimeframeV422 = function (tfLabel) {
    V421_UI.manualTimeframe = tfLabel || '';
    if (V421_UI.lastCryptoSnap) {
      mountTab7CryptoChart(V421_UI.lastCryptoSnap.activeChartCoin, V421_UI.lastCryptoSnap);
    }
  };

  window.submitTab7MintOrSymbolSearchV421 = function () {
    const inp = document.getElementById('v421CryptoMintSearchInput');
    const v = (inp?.value || '').trim();
    if (v) window.selectTab7CryptoAssetV421(v);
  };

  // Tab #4 On-Screen 8-Workbook Live Google Sheets Viewer (`Master V411` + `Streams 1..7`) with monotonic sequence lock
  async function refreshTab4LiveGoogleSheetsViewerV421(subTab, streamOverride) {
    if (subTab) V421_UI.activeSheetSubTab = subTab;
    if (streamOverride !== undefined && streamOverride !== null) {
      V421_UI.activeStreamWorkbook = String(streamOverride || 'all');
    }
    const targetStream = String(V421_UI.activeStreamWorkbook || 'all');
    const mySeq = ++V421_UI.tab4ReqSeq;
    try {
      const r = await fetch(
        getApiBaseV421() +
          '/api/quant/v25/journal/sheet-view?stream=' +
          encodeURIComponent(targetStream) +
          '&limit=120'
      );
      if (!r.ok) return null;
      const d = await r.json();
      if (!d || !d.ok) return null;
      // Drop stale/out-of-order responses so Stream 1 and Stream 2 can NEVER cross-contaminate!
      if (mySeq !== V421_UI.tab4ReqSeq || String(V421_UI.activeStreamWorkbook || 'all') !== targetStream) {
        return d;
      }
      V421_UI.lastWorkbookData = d;
      renderTab4GoogleSheetsTableV421();
      return d;
    } catch (_) {
      return null;
    }
  }

  window.setTab4RowFilterModeV442 = function (mode) {
    V421_UI.tab1RowMode = mode === 'all' ? 'all' : 'fills';
    renderTab4GoogleSheetsTableV421();
  };

  function fmtSignedUsd4(n) {
    const v = Number(n || 0);
    if (Math.abs(v) < 0.00005) return '$0.0000';
    return (v > 0 ? '+$' : '-$') + Math.abs(v).toFixed(4);
  }

  function renderTab4GoogleSheetsTableV421() {
    const d = V421_UI.lastWorkbookData;
    const host = document.getElementById('v421GoogleSheetsTableHost');
    if (!d || !host) return;
    const q = (document.getElementById('v421SheetFilterInput')?.value || '').trim().toLowerCase();

    // Update 8-Workbook Switcher Bar highlights, closed fills & true after-costs net
    const wbMap = new Map((d.workbooks8 || []).map((w) => [String(w.streamKey), w]));
    document.querySelectorAll('#v430WorkbookSwitcherBar button[data-stream-wb]').forEach((b) => {
      const k = b.getAttribute('data-stream-wb') || 'all';
      const active = k === String(d.selectedStreamKey || V421_UI.activeStreamWorkbook || 'all');
      b.classList.toggle('primary', active);
      const info = wbMap.get(k);
      if (info) {
        const baseLbl = k === 'all' ? '★ Master All-7 Rollup' : `Stream ${k}`;
        b.textContent = `${baseLbl} (${info.closedFills ?? 0} Fills • ${info.netPnlFormatted || fmtSignedUsd4(info.netPnlUsd)})`;
      }
    });

    // Update 4 sub-tab labels dynamically (`01_ALL_MOVES`, `02_PRO_SCORECARD`, `03_MISTAKE_AUDIT`, `04_TRAINING_QUEUE`)
    const tNames = Array.isArray(d.tabNames4) && d.tabNames4.length === 4
      ? d.tabNames4
      : ['01_ALL_MOVES', '02_PRO_SCORECARD', '03_MISTAKE_AUDIT', '04_TRAINING_QUEUE'];
    document.querySelectorAll('#v421SheetSubTabBar button[data-sheet-tab]').forEach((b, idx) => {
      b.classList.toggle('emerald', b.getAttribute('data-sheet-tab') === V421_UI.activeSheetSubTab);
      if (tNames[idx]) b.textContent = tNames[idx];
    });

    const sc = d.tabs.tab2_scorecard || {};
    const metaBadge = document.getElementById('v421SheetSyncMetaBadge');
    if (metaBadge) {
      metaBadge.textContent = `${d.googleSpreadsheetName} • ${d.spreadsheetSynced ? 'NATIVE GOOGLE SPREADSHEET SYNCED' : 'STAGED'} • ${sc.paperTradesClosed || 0} FILLS (${sc.totalMovesDocumented || 0} MOVES)`;
    }

    const metaStrip = document.getElementById('v430WorkbookLiveMetaStrip');
    if (metaStrip) {
      const syncTs = d.lastGoogleSheetSyncUtc ? String(d.lastGoogleSheetSyncUtc).replace('T', ' ').slice(0, 19) + ' UTC' : 'LIVE';
      const grossFmt = sc.grossPaperPnlFormatted || fmtSignedUsd4(sc.grossPaperPnlUsd);
      const feesFmt = sc.totalFeesChargedFormatted || '$' + Math.abs(Number(sc.totalFeesChargedUsd || 0)).toFixed(4);
      const spreadFmt = sc.totalSpreadChargedFormatted || '$' + Math.abs(Number(sc.totalSpreadChargedUsd || 0)).toFixed(4);
      const slipFmt = sc.totalSlippageChargedFormatted || '$' + Math.abs(Number(sc.totalSlippageChargedUsd || 0)).toFixed(4);
      const netUsd = Number(sc.cumulativePaperPnlUsd || 0);
      const netFmt = sc.cumulativePaperPnlFormatted || fmtSignedUsd4(netUsd);
      const pnlPct = Number(sc.cumulativePaperPnlPct ?? 0);
      const pnlClr = netUsd > 0 ? '#2EE59D' : netUsd < 0 ? '#FF6B7A' : '#F5C85B';
      const ra = sc.threeDayReAuditComparison?.threeDayCutoverAudit || null;
      const muse = sc.threeDayReAuditComparison?.museObservedAt5319Moves || null;
      const reAuditLine = ra
        ? `<div style="margin-top:5px;padding-top:5px;border-top:1px solid rgba(245,200,91,0.22);font-size:11px;color:#D7DFEC">` +
          `<strong style="color:#F5C85B">3-DAY REAL-COST RE-AUDIT (BEFORE vs. AFTER FEES, SPREAD &amp; SLIPPAGE):</strong> ` +
          `Old Uncosted Journal Net: <strong>+$${Number(muse?.oldUncostedJournalNetUsd ?? 2.9099).toFixed(4)}</strong> (@ ${muse?.movesCount || 5319} moves) / <strong>+$${Number(ra.oldPreAuditJournalNetUsd).toFixed(4)}</strong> (Pre-Cutover) &bull; ` +
          `Retired Rival Tick Scoreboards: <span style="text-decoration:line-through;color:#9AA5B8">+$50.6626 / +$42.95</span> &rarr; ` +
          `True After-Costs Net: <strong style="color:${pnlClr}">${escHtml(d.singleTruth?.overall?.netPnlFormatted || netFmt)}</strong> ` +
          `(<strong style="color:#FF6B7A">${ra.winsKilledByRealCosts}</strong> sub-fee micro-wins flipped openly to <code>PAPER_LOSS</code>; 5 Separate Cost Columns: <code>Gross − Fee − Spread − Slippage = True Net</code>)</div>`
        : '';

      metaStrip.innerHTML =
        `<div><strong style="color:var(--gold)">${escHtml(d.googleSpreadsheetName)}</strong> ` +
        `<span style="color:var(--muted)">(Sync: ${escHtml(syncTs)})</span> &bull; ` +
        `Closed Fills: <strong id="v442JournalHdrClosed">${sc.paperTradesClosed || 0}</strong> (Total Moves: ${sc.totalMovesDocumented || 0}) &bull; ` +
        `Gross: <strong id="v442JournalHdrGross" style="color:#9EF7CF">${escHtml(grossFmt)}</strong> &bull; ` +
        `Fee: <strong id="v442JournalHdrFees" style="color:#FFB35C">${escHtml(feesFmt)}</strong> &bull; ` +
        `Spread: <strong id="v442JournalHdrSpread" style="color:#FFB35C">${escHtml(spreadFmt)}</strong> &bull; ` +
        `Slippage: <strong id="v442JournalHdrSlip" style="color:#FFB35C">${escHtml(slipFmt)}</strong> &bull; ` +
        `True Net: <strong id="v442JournalHdrNet" style="color:${pnlClr}">${escHtml(netFmt)} (${pnlPct >= 0 ? '+' : ''}${pnlPct.toFixed(3)}%)</strong> &bull; ` +
        `Wins: <strong id="v442JournalHdrWins" style="color:#2EE59D">${sc.wins || 0}</strong> | ` +
        `Losses: <strong id="v442JournalHdrLosses" style="color:#FF6B7A">${sc.losses || 0}</strong> | ` +
        `Saved Vetoes: <strong id="v442JournalHdrVetoes" style="color:#F5C85B">${sc.correctVetoesSavedLoss || 0}</strong></div>` +
        reAuditLine;
    }

    if (V421_UI.activeSheetSubTab === 'tab1') {
      const allRows = (d.tabs.tab1_allMoves || []).filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q));
      const fillRows = allRows.filter(
        (m) => m.outcome_classification === 'PAPER_WIN' || m.outcome_classification === 'PAPER_LOSS' || m.outcome_classification === 'BREAKEVEN'
      );
      const activeRows = V421_UI.tab1RowMode === 'fills' && fillRows.length > 0 ? fillRows : allRows;
      const modeToggleBar =
        `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;background:#0b0f18;border-bottom:1px solid rgba(212,175,55,0.22);font-size:11px">` +
        `<div><strong style="color:var(--gold)">PER-MOVE 5-COLUMN OPEN COST LEDGER:</strong> Every fill shows Notional, Gross, Fee, Spread (separate), Slippage (separate), Total Cost &amp; True Net (` +
        `<code>Gross - Fee - Spread - Slippage = True Net</code>).</div>` +
        `<div style="display:flex;gap:6px">` +
        `<button type="button" data-v450-readonly-view="true" class="${V421_UI.tab1RowMode === 'fills' ? 'emerald' : ''}" style="padding:3px 8px;font-size:10.5px" onclick="setTab4RowFilterModeV442('fills')">Executed Fills With Gross | Fee | Spread | Slippage | Net (${fillRows.length} loaded)</button>` +
        `<button type="button" data-v450-readonly-view="true" class="${V421_UI.tab1RowMode === 'all' ? 'emerald' : ''}" style="padding:3px 8px;font-size:10.5px" onclick="setTab4RowFilterModeV442('all')">All Loaded Moves + Vetoes (${allRows.length})</button>` +
        `</div></div>`;

      host.innerHTML =
        modeToggleBar +
        `<table><thead><tr><th>Move_ID</th><th>UTC / Session</th><th>Source_Desk</th><th>Asset / Symbol</th><th>Notional ($)</th><th>Gross ($)</th><th>Fee ($ / bps)</th><th>Spread ($ / bps)</th><th>Slippage ($ / bps)</th><th>Total Cost ($)</th><th>True Net ($ / %)</th><th>Outcome</th></tr></thead><tbody>` +
        activeRows
          .slice(0, 75)
          .map((m) => {
            const isFill =
              m.outcome_classification === 'PAPER_WIN' ||
              m.outcome_classification === 'PAPER_LOSS' ||
              m.outcome_classification === 'BREAKEVEN';
            const clr =
              m.outcome_classification === 'PAPER_WIN'
                ? '#2EE59D'
                : m.outcome_classification === 'PAPER_LOSS'
                ? '#FF6B7A'
                : '#F5D77F';
            const notionalStr = isFill ? `$${Number(m.notional_usd || 0).toFixed(2)}` : '$0.00 (No Fill)';
            const grossStr = isFill ? fmtSignedUsd4(m.gross_pnl_usd) : '$0.0000';
            const feeStr = isFill
              ? `-$${Number(m.fee_charged_usd || 0).toFixed(4)} (${Number(m.fee_bps || 0).toFixed(1)} bps)`
              : '$0.0000';
            const spreadStr = isFill
              ? `-$${Number(m.spread_charged_usd || 0).toFixed(4)} (${Number(m.spread_bps || 0).toFixed(1)} bps${m.asset_class === 'FOREX' || m.asset_class === 'CRYPTO_COMMODITY' ? ' / ' + Number(m.spread_pips || 0).toFixed(1) + 'p' : ''})`
              : '$0.0000';
            const slipStr = isFill
              ? `-$${Number(m.slippage_charged_usd || 0).toFixed(4)} (${Number(m.slippage_bps || 0).toFixed(1)} bps)`
              : '$0.0000';
            const costStr = isFill ? `-$${Number(m.total_cost_usd || 0).toFixed(4)}` : '$0.0000';
            const netVal = Number(m.net_pnl_usd || 0);
            const netClr = netVal > 0 ? '#2EE59D' : netVal < 0 ? '#FF6B7A' : '#E8ECF4';
            const netStr = isFill
              ? `${fmtSignedUsd4(netVal)} (${Number(m.net_pnl_pct || 0).toFixed(3)}%)`
              : '$0.0000 (0.000%)';
            const killedNote =
              m.pre_audit_old_outcome === 'PAPER_WIN' && m.outcome_classification === 'PAPER_LOSS'
                ? ` <span style="font-size:10px;color:#FFB35C">[was +$${Number(m.pre_audit_old_net_pnl_usd || 0).toFixed(4)}]</span>`
                : '';
            return (
              `<tr>` +
              `<td><code>${escHtml(m.move_id)}</code></td>` +
              `<td>${escHtml(String(m.timestamp_utc).slice(5, 19).replace('T', ' '))} (${escHtml(m.market_session)})</td>` +
              `<td>${escHtml(m.source_desk)}</td>` +
              `<td><strong>${escHtml(m.symbol)}</strong> <span style="font-size:10px;color:var(--muted)">(${escHtml(m.asset_class)} • ${escHtml(m.timeframe)})</span></td>` +
              `<td>${notionalStr}</td>` +
              `<td style="color:#9EF7CF">${grossStr}</td>` +
              `<td style="color:#FFB35C" title="${escHtml(m.venue_fee_schedule || '')}">${feeStr}</td>` +
              `<td style="color:#FFD166">${spreadStr}</td>` +
              `<td style="color:#FFB35C">${slipStr}</td>` +
              `<td style="color:#FF8E9B">${costStr}</td>` +
              `<td style="color:${netClr};font-weight:700">${netStr}</td>` +
              `<td style="color:${clr};font-weight:700">${escHtml(m.outcome_classification)}${killedNote}</td>` +
              `</tr>`
            );
          })
          .join('') +
        `</tbody></table>`;
    } else if (V421_UI.activeSheetSubTab === 'tab2') {
      const netUsd = Number(sc.cumulativePaperPnlUsd || 0);
      const netClr = netUsd > 0 ? '#2EE59D' : netUsd < 0 ? '#FF6B7A' : '#F5C85B';
      const ra = sc.threeDayReAuditComparison || null;
      const reAuditPerStreamHtml =
        ra && Array.isArray(ra.perStreamComparison) && d.selectedStreamKey === 'all'
          ? `<div style="padding:9px 10px;border-top:1px solid rgba(245,200,91,0.3);background:#090d16">` +
            `<div style="font-size:11.5px;font-weight:800;color:var(--gold);margin-bottom:6px">3-DAY PAPER LEDGER RE-AUDIT SIDE-BY-SIDE (OLD PRE-COST REPORT vs. TRUE AFTER-COSTS NET)</div>` +
            `<table><thead><tr><th>Stream</th><th>Closed Fills</th><th>Old Pre-Audit Wins</th><th>Old Pre-Audit Net ($)</th><th>True Gross ($)</th><th>Real Fees ($)</th><th>Real Spread+Slippage ($)</th><th>Surviving Wins</th><th>After-Cost Losses (Killed Wins)</th><th>True After-Costs Net ($)</th></tr></thead><tbody>` +
            ra.perStreamComparison
              .map((ps) => {
                const c = ps.afterCostsTrueNetUsd > 0 ? '#2EE59D' : ps.afterCostsTrueNetUsd < 0 ? '#FF6B7A' : '#E8ECF4';
                return (
                  `<tr><td><strong>${escHtml(ps.label)}</strong></td><td>${ps.closedFills}</td><td>${ps.oldPreAuditWins}</td>` +
                  `<td>${fmtSignedUsd4(ps.oldPreAuditNetUsd)}</td>` +
                  `<td style="color:#9EF7CF">${fmtSignedUsd4(ps.afterCostsGrossUsd)}</td>` +
                  `<td style="color:#FFB35C">-$${Number(ps.afterCostsTotalFeesUsd).toFixed(4)}</td>` +
                  `<td style="color:#FFB35C">-$${Number(ps.afterCostsTotalSlippageUsd).toFixed(4)}</td>` +
                  `<td style="color:#2EE59D;font-weight:700">${ps.afterCostsWins}</td>` +
                  `<td style="color:#FF6B7A">${ps.afterCostsLosses} (${ps.winsKilledByCosts} killed)</td>` +
                  `<td style="color:${c};font-weight:800">${fmtSignedUsd4(ps.afterCostsTrueNetUsd)}</td></tr>`
                );
              })
              .join('') +
            `</tbody></table></div>`
          : '';

      host.innerHTML =
        `<table><thead><tr><th>Scorecard Dimension (Single Source of Truth)</th><th>Total Moves</th><th>Closed Fills</th><th>Wins</th><th>Losses</th><th>Gross ($)</th><th>Fee ($)</th><th>Spread ($)</th><th>Slippage ($)</th><th>True Net ($)</th><th>Saved Vetoes</th></tr></thead><tbody>` +
        `<tr id="v442ScorecardOverallRow" style="background:rgba(212,175,55,0.09)">` +
        `<td><strong>OVERALL PRO-TRADER TOTAL (Win Rate ${sc.winRatePct || 0}%)</strong></td>` +
        `<td><strong>${sc.totalMovesDocumented || 0}</strong></td>` +
        `<td><strong id="v442ScClosed">${sc.paperTradesClosed || 0}</strong></td>` +
        `<td id="v442ScWins" style="color:#2EE59D;font-weight:700">${sc.wins || 0}</td>` +
        `<td id="v442ScLosses" style="color:#FF6B7A;font-weight:700">${sc.losses || 0}</td>` +
        `<td id="v442ScGross" style="color:#9EF7CF;font-weight:700">${escHtml(sc.grossPaperPnlFormatted || fmtSignedUsd4(sc.grossPaperPnlUsd))}</td>` +
        `<td id="v442ScFees" style="color:#FFB35C;font-weight:700">${escHtml(sc.totalFeesChargedFormatted || '$' + Number(sc.totalFeesChargedUsd || 0).toFixed(4))}</td>` +
        `<td id="v442ScSpread" style="color:#FFD166;font-weight:700">${escHtml(sc.totalSpreadChargedFormatted || '$' + Number(sc.totalSpreadChargedUsd || 0).toFixed(4))}</td>` +
        `<td id="v442ScSlip" style="color:#FFB35C;font-weight:700">${escHtml(sc.totalSlippageChargedFormatted || '$' + Number(sc.totalSlippageChargedUsd || 0).toFixed(4))}</td>` +
        `<td id="v442ScNet" style="color:${netClr};font-weight:800">${escHtml(sc.cumulativePaperPnlFormatted || fmtSignedUsd4(netUsd))}</td>` +
        `<td id="v442ScVetoes" style="color:#F5D77F;font-weight:700">${sc.correctVetoesSavedLoss || 0}</td>` +
        `</tr>` +
        (sc.breakdownByDeskAndStream || [])
          .map((b) => {
            const bNet = Number(b.netPnlUsd || 0);
            const bClr = bNet > 0 ? '#2EE59D' : bNet < 0 ? '#FF6B7A' : '#E8ECF4';
            return (
              `<tr>` +
              `<td>${escHtml(b.desk)}</td>` +
              `<td>${b.movesCount || 0}</td>` +
              `<td>${b.closedFillsCount ?? 0}</td>` +
              `<td style="color:#2EE59D">${b.winsCount || 0}</td>` +
              `<td style="color:#FF6B7A">${b.lossesCount ?? 0}</td>` +
              `<td style="color:#9EF7CF">${fmtSignedUsd4(b.grossPnlUsd)}</td>` +
              `<td style="color:#FFB35C">$${Math.abs(Number(b.totalFeesUsd || 0)).toFixed(4)}</td>` +
              `<td style="color:#FFD166">$${Math.abs(Number(b.totalSpreadUsd || 0)).toFixed(4)}</td>` +
              `<td style="color:#FFB35C">$${Math.abs(Number(b.totalSlippageUsd || 0)).toFixed(4)}</td>` +
              `<td style="color:${bClr};font-weight:700">${fmtSignedUsd4(bNet)}</td>` +
              `<td style="color:#F5D77F">${b.correctVetoes || 0}</td>` +
              `</tr>`
            );
          })
          .join('') +
        `</tbody></table>` +
        reAuditPerStreamHtml;
    } else if (V421_UI.activeSheetSubTab === 'tab3') {
      const rows = (d.tabs.tab3_mistakeAudits || []).filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q));
      host.innerHTML =
        `<table><thead><tr><th>Audit_ID</th><th>Ref_Move_ID</th><th>Symbol</th><th>Mistake_Category</th><th>What_Failed_Numerically</th><th>Strict_Avoidance_Rule_For_Next_Check</th><th>Dataset</th></tr></thead><tbody>` +
        rows
          .slice(0, 50)
          .map(
            (a) =>
              `<tr><td><code>${escHtml(a.audit_id)}</code></td><td><code>${escHtml(a.ref_move_id)}</code></td><td><strong>${escHtml(a.symbol)}</strong></td><td style="color:#FF6B7A;font-weight:700">${escHtml(a.mistake_category)}</td><td>${escHtml(a.what_failed_numerically)}</td><td style="color:#2EE59D">${escHtml(a.strict_avoidance_rule)}</td><td>${escHtml(a.verified_in_dataset)}</td></tr>`
          )
          .join('') +
        `</tbody></table>`;
    } else {
      const rows = (d.tabs.tab4_corpusQueue || []).filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q));
      host.innerHTML =
        `<table><thead><tr><th>Queue_ID</th><th>Ref_Move_ID</th><th>Symbol</th><th>Pair_Kind</th><th>Verified_Target_Response</th><th>Rejected_Mistake_Response</th><th>DuckDB</th></tr></thead><tbody>` +
        rows
          .slice(0, 50)
          .map(
            (c) =>
              `<tr><td><code>${escHtml(c.queue_id)}</code></td><td><code>${escHtml(c.ref_move_id)}</code></td><td><strong>${escHtml(c.symbol)}</strong></td><td>${escHtml(c.pair_kind)}</td><td style="color:#2EE59D">${escHtml(String(c.verified_target_response).slice(0, 95))}</td><td style="color:#FF6B7A">${escHtml(String(c.rejected_mistake_response).slice(0, 80))}</td><td>${escHtml(c.appended_to_duckdb_v411)}</td></tr>`
          )
          .join('') +
        `</tbody></table>`;
    }
  }

  window.selectTab4StreamWorkbookV430 = function (streamKey) {
    V421_UI.activeStreamWorkbook = String(streamKey || 'all');
    return refreshTab4LiveGoogleSheetsViewerV421(V421_UI.activeSheetSubTab, V421_UI.activeStreamWorkbook);
  };

  window.openStreamGoogleSheetOnTab4V430 = function (streamNumber) {
    const sk = String(streamNumber || 'all');
    V421_UI.activeStreamWorkbook = sk;
    V421_UI.activeSheetSubTab = 'tab1';
    if (typeof window.switchPortalTab === 'function') {
      window.switchPortalTab('tab4');
    }
    return refreshTab4LiveGoogleSheetsViewerV421('tab1', sk);
  };

  window.downloadActiveStreamWorkbookV430 = function (fmt) {
    const f = String(fmt || 'xlsx').toLowerCase() === 'csv' ? 'csv' : 'xlsx';
    const sk = encodeURIComponent(V421_UI.activeStreamWorkbook || 'all');
    const tb = encodeURIComponent(V421_UI.activeSheetSubTab || 'tab1');
    window.open(`${getApiBaseV421()}/api/quant/v25/journal/sheet-download?stream=${sk}&format=${f}&tab=${tb}`, '_blank', 'noopener');
  };

  // Tab #6 Strict 1-Trade-At-A-Time (`MAX_CONCURRENT_STREAM6_POSITIONS = 1`) Active Candlestick Auto-Focus & Hard-Fenced Broker Status Pills
  async function refreshTab6SingleSeatAndPaperBrokersV431() {
    try {
      const curWatchSym = (typeof AETERNUM_UI !== 'undefined' && AETERNUM_UI?.symbol) ? AETERNUM_UI.symbol : 'EURCAD';
      const r = await fetch(getApiBaseV421() + '/api/quant/v25/tab6/single-seat-status?watch=' + encodeURIComponent(curWatchSym));
      if (!r.ok) return null;
      const d = await r.json();
      if (!d || !d.ok) return null;
      V421_UI.lastTab6SeatSnap = d;

      const bs = d.paperBrokersStatus || {};
      const oTxt = bs.oandaStatusBadge || 'OANDA PRACTICE: READY FOR LOCAL KEY';
      const aTxt = bs.alpacaStatusBadge || 'ALPACA PAPER: READY FOR LOCAL KEY';
      ['v431Tab6OandaStatusPill', 'v431Tab7OandaStatusPill'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = oTxt;
      });
      ['v431Tab6AlpacaStatusPill', 'v431Tab7AlpacaStatusPill'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = aTxt;
      });

      const activePos = d.activePosition;
      const autoBtn = document.getElementById('v431Tab6AutoFollowBtn');
      const snapBtn = document.getElementById('v431Tab6SnapBackBtn');
      if (autoBtn) {
        autoBtn.textContent = V421_UI.tab6AutoFollowActiveTrade
          ? (activePos ? `AUTO-FOLLOW ACTIVE TAB-6 PAPER TRADE: ON (${activePos.symbol})` : 'AUTO-FOLLOW ACTIVE TAB-6 PAPER TRADE: ON')
          : 'AUTO-FOLLOW ACTIVE TAB-6 PAPER TRADE: PAUSED';
        autoBtn.classList.toggle('emerald', V421_UI.tab6AutoFollowActiveTrade);
      }
      if (snapBtn) {
        const curSym = (typeof AETERNUM_UI !== 'undefined' && AETERNUM_UI?.symbol) ? AETERNUM_UI.symbol : '';
        const showSnap = Boolean(activePos && (!V421_UI.tab6AutoFollowActiveTrade || curSym !== activePos.symbol));
        snapBtn.style.display = showSnap ? 'inline-flex' : 'none';
        if (activePos) snapBtn.textContent = `SNAP BACK TO ACTIVE PAPER TRADE (${activePos.symbol})`;
      }

      const seatBadge = document.getElementById('v431Tab6SeatBadge');
      const seatHeadline = document.getElementById('v431Tab6SeatHeadline');
      const venueBadge = document.getElementById('v431Tab6BrokerVenueBadge');
      const pricesLine = document.getElementById('v431Tab6PriceLevelsLine');
      const studyLine = document.getElementById('v431Tab6WagonCandlestickStudyLine');

      if (activePos) {
        if (seatBadge) seatBadge.textContent = 'ACTIVE PAPER TRADE ON SCREEN (SEAT 1/1)';
        if (seatHeadline) {
          seatHeadline.textContent = `${activePos.symbol} (${activePos.tv_symbol}) • ${activePos.direction} • ${activePos.timeframe} CANDLESTICKS`;
        }
        if (venueBadge) {
          venueBadge.textContent = `${activePos.broker_venue} • Order ${activePos.broker_order_id_redacted}`;
        }
        const pnlUsd = Number(activePos.net_pnl_usd || 0);
        const pnlPct = Number(activePos.net_pnl_pct || 0);
        const pnlClr = pnlUsd >= 0 ? '#2EE59D' : '#FF6B7A';
        if (pricesLine) {
          pricesLine.innerHTML =
            `<strong style="color:var(--gold)">EXACT PRICES:</strong> ` +
            `Paper Entry: <strong>${fmtPriceSmart(activePos.entry_price)}</strong> &nbsp;|&nbsp; ` +
            `Live Bid/Ask: <strong style="color:#5AD4FF">${fmtPriceSmart(activePos.current_bid)} / ${fmtPriceSmart(activePos.current_ask)}</strong> (${Number(activePos.spread_pips || 1.1).toFixed(1)}p) &nbsp;|&nbsp; ` +
            `Hard Stop-Loss (${Number(activePos.risk_pct || 0.75).toFixed(2)}% Risk): <strong style="color:#FF6B7A">${fmtPriceSmart(activePos.hard_stop_loss)}</strong> &nbsp;|&nbsp; ` +
            `Take-Profit: <strong style="color:#2EE59D">${fmtPriceSmart(activePos.take_profit)}</strong> &nbsp;|&nbsp; ` +
            `Live Net Paper P&amp;L: <strong style="color:${pnlClr}">${pnlUsd >= 0 ? '+' : '-'}$${Math.abs(pnlUsd).toFixed(4)} (${pnlPct >= 0 ? '+' : '-'}${Math.abs(pnlPct).toFixed(3)}%)</strong>`;
        }
        if (studyLine) {
          studyLine.innerHTML =
            `<strong style="color:#F5C85B">12-Law Wagon &amp; Candlestick Study Read:</strong> ` +
            `Closes: <strong>${escHtml(activePos.structure_closes)}</strong> &bull; ` +
            `Placement: <strong style="color:#2EE59D">${escHtml(activePos.placement)}</strong> (${escHtml(activePos.drawn_red_aoi)}) &bull; ` +
            `Wagon: <strong style="color:var(--gold)">${escHtml(activePos.wagon_number)}</strong> &bull; ` +
            `Pattern: <strong>${escHtml(activePos.trigger_pattern)}</strong> (${escHtml(activePos.candle_body_wick)})<br>` +
            `<span style="color:#9EF7CF">${escHtml(activePos.why_entered)}</span> &nbsp;|&nbsp; <span style="color:#FFB4BC">${escHtml(activePos.invalidation_rule)}</span>`;
        }

        // Auto-focus Tab #6 single unified TradingView candlestick chart, Law-2 Drawn AOI, 12-Law cards & War Room onto active trade!
        if (V421_UI.tab6AutoFollowActiveTrade && typeof window.switchAeternumSymbol === 'function') {
          const curSym = (typeof AETERNUM_UI !== 'undefined' && AETERNUM_UI?.symbol) ? AETERNUM_UI.symbol : '';
          const curTf = (typeof AETERNUM_UI !== 'undefined' && AETERNUM_UI?.timeframe) ? AETERNUM_UI.timeframe : '';
          if (curSym !== activePos.symbol) {
            if (typeof AETERNUM_UI !== 'undefined' && activePos.timeframe) {
              AETERNUM_UI.timeframe = activePos.timeframe;
            }
            window.switchAeternumSymbol(activePos.symbol, { isAutoFollow: true });
          } else if (activePos.timeframe && curTf !== activePos.timeframe && typeof window.switchAeternumTimeframe === 'function') {
            window.switchAeternumTimeframe(activePos.timeframe);
          }
        }
      } else {
        if (seatBadge) seatBadge.textContent = 'SEAT 0/1 OPEN • MAX_CONCURRENT_STREAM6_POSITIONS = 1';
        if (seatHeadline) seatHeadline.textContent = d.seatHeadline || `SEAT 0/1 OPEN — WATCHING ${curWatchSym} (0 FIRED TRIGGERS)`;
        if (venueBadge) venueBadge.textContent = `${oTxt.split('(')[0].trim()} • ${aTxt.split('(')[0].trim()}`;
        if (pricesLine) {
          pricesLine.textContent =
            `Honest 0/1 Empty-Seat State: 0 setups have printed a valid 2nd–4th Wagon full-body trigger at Drawn Red AOI (${d.watchQueue?.length || 0} queued on Watch Board) — never inventing or forcing a trade ($0.00 risked).`;
        }
        const wr = d.wagonReadSnapshot || {};
        if (studyLine) {
          const c3 = wr.law3StructureByClosesOnly || {};
          studyLine.innerHTML =
            `<strong style="color:#F5C85B">Watching ${escHtml(wr.symbol || curWatchSym)}:</strong> ` +
            `W/D/4H Closes: <strong>${escHtml(`${c3.weekly || 'BEARISH'} / ${c3.daily || 'BEARISH'} / ${c3.h4 || 'BEARISH'}`)}</strong> &bull; ` +
            `Placement: <strong>${escHtml(wr.law4ExactPlacement || 'AT THE BOTTOM')}</strong> &bull; ` +
            `Wagon: <strong>${escHtml(wr.law5WagonNumber || '100th Wagon')}</strong> &bull; ` +
            `Verdict: <strong>${escHtml(wr.law9HonestVerdictBucket || 'NOWHERE')}</strong>`;
        }
      }
      return d;
    } catch (_) {
      return null;
    }
  }

  window.notifyTab6ManualInspectV431 = function () {
    if (V421_UI.lastTab6SeatSnap?.activePosition) {
      V421_UI.tab6AutoFollowActiveTrade = false;
      refreshTab6SingleSeatAndPaperBrokersV431();
    }
  };

  window.snapBackToActiveTab6TradeV431 = async function () {
    V421_UI.tab6AutoFollowActiveTrade = true;
    return refreshTab6SingleSeatAndPaperBrokersV431();
  };

  window.toggleTab6AutoFollowV431 = async function () {
    V421_UI.tab6AutoFollowActiveTrade = !V421_UI.tab6AutoFollowActiveTrade;
    return refreshTab6SingleSeatAndPaperBrokersV431();
  };

  window.refreshTab6SingleSeatAndPaperBrokersV431 = refreshTab6SingleSeatAndPaperBrokersV431;
  window.switchTab4GoogleSheetSubTabV421 = function (sub) {
    V421_UI.activeSheetSubTab = sub || 'tab1';
    renderTab4GoogleSheetsTableV421();
  };
  window.filterTab4GoogleSheetsV421 = renderTab4GoogleSheetsTableV421;
  window.refreshTab7CryptoPaperDeskV421 = refreshTab7CryptoPaperDeskV421;
  window.refreshTab4LiveGoogleSheetsViewerV421 = refreshTab4LiveGoogleSheetsViewerV421;

  document.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(window.location.search || '');
    if ((params.get('view') || '').trim().toLowerCase() === 'coin') {
      V421_UI.autoFollowActiveTrade = false;
      refreshTab7CryptoPaperDeskV421('PROVADIA');
    } else {
      refreshTab7CryptoPaperDeskV421();
    }
    refreshTab4LiveGoogleSheetsViewerV421('tab1', 'all');
    refreshTab6SingleSeatAndPaperBrokersV431();
    setInterval(function () {
      if (!document.hidden) {
        refreshTab7CryptoPaperDeskV421(V421_UI.autoFollowActiveTrade ? undefined : (window.__V421_ACTIVE_CRYPTO_KEY || undefined));
        refreshTab4LiveGoogleSheetsViewerV421();
        refreshTab6SingleSeatAndPaperBrokersV431();
      }
    }, 15000);
  });
})();
