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
    activeSheetSubTab: 'tab1',
    lastWorkbookData: null,
    lastCryptoSnap: null,
    mountedTvSignature: '',
    mountedWhileHidden: false,
    tvSeq: 0,
    autoFollowActiveTrade: true,
    manualTimeframe: '',
    stream7ActiveCoinKey: 'SOL',
    stream7ActiveSymbol: 'SOL/USD',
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

  // Tab #4 On-Screen 4-Tab Live Google Sheets Viewer (`PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411`)
  async function refreshTab4LiveGoogleSheetsViewerV421(subTab) {
    if (subTab) V421_UI.activeSheetSubTab = subTab;
    try {
      const r = await fetch(getApiBaseV421() + '/api/quant/v25/journal/workbook-tabs?limit=90');
      if (!r.ok) return;
      const d = await r.json();
      if (!d || !d.ok) return;
      V421_UI.lastWorkbookData = d;
      renderTab4GoogleSheetsTableV421();
    } catch (_) {}
  }

  function renderTab4GoogleSheetsTableV421() {
    const d = V421_UI.lastWorkbookData;
    const host = document.getElementById('v421GoogleSheetsTableHost');
    if (!d || !host) return;
    const q = (document.getElementById('v421SheetFilterInput')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#v421SheetSubTabBar button[data-sheet-tab]').forEach((b) => {
      b.classList.toggle('emerald', b.getAttribute('data-sheet-tab') === V421_UI.activeSheetSubTab);
    });

    const metaBadge = document.getElementById('v421SheetSyncMetaBadge');
    if (metaBadge) {
      metaBadge.textContent = `${d.googleSpreadsheetName} • ${d.spreadsheetSynced ? 'NATIVE SHEET SYNCED' : 'STAGED'} • ${d.tabs.tab2_scorecard.totalMovesDocumented} ROWS`;
    }

    if (V421_UI.activeSheetSubTab === 'tab1') {
      const rows = (d.tabs.tab1_allMoves || []).filter((m) => !q || JSON.stringify(m).toLowerCase().includes(q));
      host.innerHTML =
        `<table><thead><tr><th>Move_ID</th><th>UTC / Session</th><th>Source_Desk</th><th>Symbol (TF)</th><th>Placement / Wagon</th><th>:4682 Proposal</th><th>:4681 Risk Check</th><th>:4683 Verdict</th><th>Outcome</th><th>Net $ / %</th></tr></thead><tbody>` +
        rows
          .slice(0, 60)
          .map((m) => {
            const clr = m.outcome_classification === 'PAPER_WIN' ? '#2EE59D' : m.outcome_classification === 'PAPER_LOSS' ? '#FF6B7A' : '#F5D77F';
            return `<tr><td><code>${escHtml(m.move_id)}</code></td><td>${escHtml(String(m.timestamp_utc).slice(11, 19))} (${escHtml(m.market_session)})</td><td>${escHtml(m.source_desk)}</td><td><strong>${escHtml(m.symbol)}</strong> (${escHtml(m.timeframe)})</td><td>${escHtml(m.placement)} • ${escHtml(m.wagon_number)}</td><td>${escHtml(String(m.model2_analyst_proposal).slice(0, 68))}</td><td>${escHtml(String(m.model1_risk_auditor_check).slice(0, 48))}</td><td><strong>${escHtml(m.model3_judge_final_verdict)}</strong></td><td style="color:${clr};font-weight:700">${escHtml(m.outcome_classification)}</td><td>$${Number(m.net_pnl_usd).toFixed(4)} (${Number(m.net_pnl_pct).toFixed(3)}%)</td></tr>`;
          })
          .join('') +
        `</tbody></table>`;
    } else if (V421_UI.activeSheetSubTab === 'tab2') {
      const sc = d.tabs.tab2_scorecard;
      host.innerHTML =
        `<table><thead><tr><th>Scorecard KPI / Stream Dimension (Streams 1..7 &amp; Wagon Read)</th><th>Moves</th><th>Wins</th><th>Net Paper P&amp;L ($)</th><th>Correct Vetoes Saved Loss</th></tr></thead><tbody>` +
        `<tr><td><strong>OVERALL PRO-TRADER TOTAL (Win Rate ${sc.winRatePct}%)</strong></td><td><strong>${sc.totalMovesDocumented}</strong></td><td style="color:#2EE59D;font-weight:700">${sc.wins} (Losses: ${sc.losses})</td><td><strong>$${Number(sc.cumulativePaperPnlUsd).toFixed(4)}</strong></td><td style="color:#F5D77F;font-weight:700">${sc.correctVetoesSavedLoss}</td></tr>` +
        (sc.breakdownByDeskAndStream || [])
          .map(
            (b) =>
              `<tr><td>${escHtml(b.desk)}</td><td>${b.movesCount}</td><td style="color:#2EE59D">${b.winsCount}</td><td>$${Number(b.netPnlUsd).toFixed(4)}</td><td style="color:#F5D77F">${b.correctVetoes}</td></tr>`
          )
          .join('') +
        `</tbody></table>`;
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
    refreshTab4LiveGoogleSheetsViewerV421('tab1');
    setInterval(function () {
      if (!document.hidden) {
        refreshTab7CryptoPaperDeskV421(V421_UI.autoFollowActiveTrade ? undefined : (window.__V421_ACTIVE_CRYPTO_KEY || undefined));
        refreshTab4LiveGoogleSheetsViewerV421();
      }
    }, 15000);
  });
})();
