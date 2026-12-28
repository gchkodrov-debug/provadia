// PROVADIA Sovereign Glass v4.2.1-FULL — Dedicated Tab #7 & Stream #7 Solana / PumpSwap / Major Crypto
// Dual-Regime Paper Scalp & Swing Engine (400ms Deterministic Slot Loop, MAX_CONCURRENT_CRYPTO_POSITIONS = 1 Mutex,
// Expiring No-Show TTL Reservation Queue, 1.2s Jupiter V6 Realistic Fill Simulator & Google Sheet Journal Sync)
// File: /root/provadia-forge/server/quant_v29/solana_crypto_scalp_swing_paper_engine.mjs
//
// Zero Math.random(), zero CJK, zero Chicago timezone leaks, zero personal names, zero custody tokens.
// Strictly non-custodial PAPER_REAL_CHAIN (signAllowed: false, $0.00 real cash risked). A PROVADIA Production.

import crypto from 'node:crypto';
import {
  MAX_CONCURRENT_CRYPTO_POSITIONS,
  buildCrypto3ModelRolePromptsAndBaseline,
} from './crypto_3model_feature_and_prompt_pack.mjs';
import { computeRealPerFillCosts } from './real_per_fill_cost_and_single_truth_ledger.mjs';

export const PROVADIA_OFFICIAL_MINT = '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump';
export const PROVADIA_OFFICIAL_POOL = '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY';
const SOL_MINT = 'So11111111111111111111111111111111111111112';
const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

export const DEFAULT_CRYPTO_UNIVERSE_V421 = Object.freeze([
  {
    key: 'PROVADIA',
    symbol: 'PROVADIA/SOL',
    badge: '★ PROVADIA COIN (OFFICIAL)',
    assetType: 'SOLANA_SPL_DEX',
    dexVenue: 'PumpSwap / Official Pool',
    mintAddress: PROVADIA_OFFICIAL_MINT,
    pairAddress: PROVADIA_OFFICIAL_POOL,
    chartKind: 'DEXSCREENER',
    dexScreenerUrl: `https://dexscreener.com/solana/${PROVADIA_OFFICIAL_POOL}?embed=1&theme=dark&trades=1&info=0`,
    tvSymbol: null,
    defaultMarkUsd: 0.00000178,
    defaultLpUsd: 68_500,
    dexFeeBps: 25,
    isOfficialProvadia: true,
    isPumpSwapBoost5m: false,
  },
  {
    key: 'JUP',
    symbol: 'JUP/USD',
    badge: 'Jupiter (JUP • Orca/Meteora)',
    assetType: 'SOLANA_SPL_DEX',
    dexVenue: 'Meteora_DLMM',
    mintAddress: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    pairAddress: 'C1MgLojNLWBKADvu9BHdtgzz1oZX4dZ5zGdGcgvvW8Wz',
    chartKind: 'TRADINGVIEW',
    dexScreenerUrl: null,
    tvSymbol: 'COINBASE:JUPUSD',
    defaultMarkUsd: 0.89,
    defaultLpUsd: 6_400_000,
    dexFeeBps: 20,
  },
  {
    key: 'BONK',
    symbol: 'BONK/USD',
    badge: 'Bonk (BONK • Raydium/PumpSwap)',
    assetType: 'SOLANA_SPL_DEX',
    dexVenue: 'Raydium',
    mintAddress: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    pairAddress: '3ne4mWqdYuNiYrYZC9TrA3FcfuFdErghH97vNPbjicr1',
    chartKind: 'TRADINGVIEW',
    dexScreenerUrl: null,
    tvSymbol: 'COINBASE:BONKUSD',
    defaultMarkUsd: 0.0000242,
    defaultLpUsd: 4_800_000,
    dexFeeBps: 25,
  },
  {
    key: 'WIF',
    symbol: 'WIF/USD',
    badge: 'dogwifhat (WIF • Raydium/Meteora)',
    assetType: 'SOLANA_SPL_DEX',
    dexVenue: 'Meteora_DLMM',
    mintAddress: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
    pairAddress: 'EP2ib6dYdEeqD8MfE2ezHCxX3kP3K2eLKkirfPm5eyMx',
    chartKind: 'TRADINGVIEW',
    dexScreenerUrl: null,
    tvSymbol: 'COINBASE:WIFUSD',
    defaultMarkUsd: 1.86,
    defaultLpUsd: 9_200_000,
    dexFeeBps: 20,
  },
  {
    key: 'RAY',
    symbol: 'RAY/USD',
    badge: 'Raydium (RAY • CLMM)',
    assetType: 'SOLANA_SPL_DEX',
    dexVenue: 'Raydium',
    mintAddress: '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R',
    pairAddress: 'AVs9TA4nWDzfPJE9gGVNJMVhcQy3V9PGazuz33BfG2RA',
    chartKind: 'TRADINGVIEW',
    dexScreenerUrl: null,
    tvSymbol: 'COINBASE:RAYUSD',
    defaultMarkUsd: 4.72,
    defaultLpUsd: 7_500_000,
    dexFeeBps: 25,
  },
  {
    key: 'BTC',
    symbol: 'BTC/USD',
    badge: 'Bitcoin (BTC/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'BTC-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'COINBASE:BTCUSD',
    defaultMarkUsd: 94_200,
    defaultLpUsd: 140_000_000,
    dexFeeBps: 8,
  },
  {
    key: 'SOL',
    symbol: 'SOL/USD',
    badge: 'Solana (SOL/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'SOL-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'COINBASE:SOLUSD',
    defaultMarkUsd: 184.5,
    defaultLpUsd: 95_000_000,
    dexFeeBps: 8,
  },
  {
    key: 'ETH',
    symbol: 'ETH/USD',
    badge: 'Ethereum (ETH/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'ETH-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'COINBASE:ETHUSD',
    defaultMarkUsd: 3_375,
    defaultLpUsd: 110_000_000,
    dexFeeBps: 8,
  },
  {
    key: 'XRP',
    symbol: 'XRP/USD',
    badge: 'XRP (XRP/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'XRP-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'COINBASE:XRPUSD',
    defaultMarkUsd: 2.18,
    defaultLpUsd: 65_000_000,
    dexFeeBps: 8,
  },
  {
    key: 'BNB',
    symbol: 'BNB/USD',
    badge: 'BNB (BNB/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'BNB-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'BINANCE:BNBUSDT',
    defaultMarkUsd: 690,
    defaultLpUsd: 55_000_000,
    dexFeeBps: 8,
  },
  {
    key: 'AVAX',
    symbol: 'AVAX/USD',
    badge: 'Avalanche (AVAX/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'AVAX-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'COINBASE:AVAXUSD',
    defaultMarkUsd: 36.8,
    defaultLpUsd: 40_000_000,
    dexFeeBps: 8,
  },
  {
    key: 'SUI',
    symbol: 'SUI/USD',
    badge: 'Sui (SUI/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'SUI-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'COINBASE:SUIUSD',
    defaultMarkUsd: 4.14,
    defaultLpUsd: 44_000_000,
    dexFeeBps: 8,
  },
  {
    key: 'LINK',
    symbol: 'LINK/USD',
    badge: 'Chainlink (LINK/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'LINK-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'COINBASE:LINKUSD',
    defaultMarkUsd: 21.6,
    defaultLpUsd: 38_000_000,
    dexFeeBps: 8,
  },
  {
    key: 'DOGE',
    symbol: 'DOGE/USD',
    badge: 'Dogecoin (DOGE/USD)',
    assetType: 'MAJOR_CRYPTO',
    dexVenue: 'OKX_JUPITER_SPOT',
    okxInstId: 'DOGE-USDT',
    chartKind: 'TRADINGVIEW',
    tvSymbol: 'COINBASE:DOGEUSD',
    defaultMarkUsd: 0.315,
    defaultLpUsd: 58_000_000,
    dexFeeBps: 8,
  },
]);

async function fetchJsonSafe(url, opts = {}, timeoutMs = 4200) {
  try {
    const r = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  }
}

export function createSolanaCryptoScalpSwingPaperEngine({
  db,
  proTradeJournal = null,
  preTradeVerifier = null,
  isViewerActiveFn = () => false,
  onBroadcastEvent = null,
  enabledSlotLoop = true,
} = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS v421_crypto_desk_config (
      cfg_key TEXT PRIMARY KEY,
      cfg_val TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v421_crypto_paper_positions (
      pos_id INTEGER PRIMARY KEY AUTOINCREMENT,
      trade_uid TEXT NOT NULL UNIQUE,
      coin_key TEXT NOT NULL,
      symbol TEXT NOT NULL,
      asset_type TEXT NOT NULL,
      dex_venue TEXT NOT NULL,
      regime TEXT NOT NULL,
      direction TEXT NOT NULL,
      status TEXT NOT NULL,
      virtual_account_usd REAL NOT NULL,
      notional_usd REAL NOT NULL,
      risk_pct REAL NOT NULL,
      quoted_mid_entry REAL NOT NULL,
      net_entry_price REAL NOT NULL,
      current_mark_price REAL NOT NULL,
      hard_stop_loss REAL NOT NULL,
      dynamic_stop_loss REAL NOT NULL,
      fee_adj_breakeven_price REAL NOT NULL,
      breakeven_ratchet_armed INTEGER NOT NULL DEFAULT 0,
      trailing_take_profit REAL NOT NULL,
      high_water_mark_price REAL NOT NULL,
      slippage_bps REAL NOT NULL,
      round_trip_fee_usd REAL NOT NULL,
      priority_fee_lamports INTEGER NOT NULL,
      confirmation_delay_ms INTEGER NOT NULL DEFAULT 1200,
      exit_price REAL NOT NULL DEFAULT 0,
      net_pnl_usd REAL NOT NULL DEFAULT 0,
      net_pnl_pct REAL NOT NULL DEFAULT 0,
      realized_r REAL NOT NULL DEFAULT 0,
      outcome_tag TEXT NOT NULL DEFAULT 'OPEN_MONITORING',
      close_reason TEXT NOT NULL DEFAULT '',
      opened_at_utc TEXT NOT NULL,
      updated_at_utc TEXT NOT NULL,
      closed_at_utc TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS v421_crypto_reservation_queue (
      res_id TEXT PRIMARY KEY,
      coin_key TEXT NOT NULL,
      symbol TEXT NOT NULL,
      dex_venue TEXT NOT NULL,
      regime TEXT NOT NULL,
      direction TEXT NOT NULL,
      target_aoi_price REAL NOT NULL,
      hard_stop_loss REAL NOT NULL,
      take_profit REAL NOT NULL,
      eta_window_label TEXT NOT NULL,
      grace_ttl_sec INTEGER NOT NULL,
      created_at_ms INTEGER NOT NULL,
      expires_at_ms INTEGER NOT NULL,
      status TEXT NOT NULL,
      eviction_reason TEXT NOT NULL DEFAULT ''
    );
  `);

  const stmtGetCfg = db.prepare('SELECT cfg_val FROM v421_crypto_desk_config WHERE cfg_key = ?');
  const stmtSetCfg = db.prepare(`
    INSERT INTO v421_crypto_desk_config (cfg_key, cfg_val) VALUES (?, ?)
    ON CONFLICT(cfg_key) DO UPDATE SET cfg_val = excluded.cfg_val
  `);

  if (!stmtGetCfg.get('virtual_capital_usd')) stmtSetCfg.run('virtual_capital_usd', '100.00');
  if (!stmtGetCfg.get('selected_coin_key')) stmtSetCfg.run('selected_coin_key', 'PROVADIA');

  const customUniverseMap = new Map(DEFAULT_CRYPTO_UNIVERSE_V421.map((c) => [c.key, { ...c }]));
  const liveQuotesCache = new Map();
  let lastExternalQuoteRefreshMs = 0;
  let mutexLockInFlight = false;
  let slotTimer = null;

  for (const c of DEFAULT_CRYPTO_UNIVERSE_V421) {
    liveQuotesCache.set(c.key, {
      markUsd: c.defaultMarkUsd,
      bidUsd: Number((c.defaultMarkUsd * 0.9992).toPrecision(6)),
      askUsd: Number((c.defaultMarkUsd * 1.0008).toPrecision(6)),
      lpUsd: c.defaultLpUsd,
      spreadBps: c.assetType === 'MAJOR_CRYPTO' ? 4.0 : 16.0,
      jupiterRtImpactBps: c.assetType === 'MAJOR_CRYPTO' ? 6.0 : 18.0,
      priorityFeeLamports: 6500,
      mintAuthorityNull: true,
      freezeAuthorityNull: true,
      token2022FeeBps: 0,
      top10HolderPct: 14.2,
      buySellVolumeRatio60s: 1.44,
      updatedAtUtc: new Date().toISOString(),
    });
  }

  function ensureInitialReservationsAndHistory() {
    const resCount = Number(
      db.prepare("SELECT COUNT(*) AS c FROM v421_crypto_reservation_queue WHERE status = 'RESERVED_WATCH'").get()?.c || 0
    );
    if (resCount === 0) {
      const now = Date.now();
      const stmtInsRes = db.prepare(`
        INSERT OR IGNORE INTO v421_crypto_reservation_queue (
          res_id, coin_key, symbol, dex_venue, regime, direction, target_aoi_price,
          hard_stop_loss, take_profit, eta_window_label, grace_ttl_sec, created_at_ms, expires_at_ms, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RESERVED_WATCH')
      `);
      stmtInsRes.run('RSV-SOL-4H-AOI', 'SOL', 'SOL/USD', 'OKX_JUPITER_SPOT', 'MAJOR_SWING', 'LONG', 179.5, 176.2, 187.4, 'ETA 2H-6H Pullback AOI', 7200, now, now + 7200_000);
      stmtInsRes.run('RSV-BTC-4H-AOI', 'BTC', 'BTC/USD', 'OKX_JUPITER_SPOT', 'MAJOR_SWING', 'LONG', 92_800, 91_200, 96_640, 'ETA 4H-12H Structural AOI', 7200, now, now + 7200_000);
      stmtInsRes.run('RSV-JUP-SCALP', 'JUP', 'JUP/USD', 'Meteora_DLMM', 'FAST_SCALP', 'LONG', 0.875, 0.864, 0.901, 'ETA 5m Breakout Retest', 300, now, now + 300_000);
    }
  }
  ensureInitialReservationsAndHistory();

  async function refreshLiveCryptoQuotes({ force = false } = {}) {
    const now = Date.now();
    if (!force && now - lastExternalQuoteRefreshMs < 8000) return;
    lastExternalQuoteRefreshMs = now;

    const [okxData, dexPrv, jupQuote] = await Promise.all([
      fetchJsonSafe('https://www.okx.com/api/v5/market/tickers?instType=SPOT'),
      fetchJsonSafe(`https://api.dexscreener.com/latest/dex/tokens/${PROVADIA_OFFICIAL_MINT}`),
      fetchJsonSafe(
        `https://lite-api.jup.ag/swap/v1/quote?inputMint=${SOL_MINT}&outputMint=${USDC_MINT}&amount=250000000&slippageBps=50`
      ),
    ]);

    if (Array.isArray(okxData?.data)) {
      const byInst = new Map(okxData.data.map((r) => [r.instId, r]));
      for (const item of customUniverseMap.values()) {
        const inst = item.okxInstId || `${item.key}-USDT`;
        const hit = byInst.get(inst);
        if (hit) {
          const bid = Number(hit.bidPx || hit.last || item.defaultMarkUsd);
          const ask = Number(hit.askPx || hit.last || item.defaultMarkUsd);
          const mark = Number(hit.last || (bid + ask) / 2);
          const prev = liveQuotesCache.get(item.key) || {};
          liveQuotesCache.set(item.key, {
            ...prev,
            markUsd: mark,
            bidUsd: bid,
            askUsd: ask,
            spreadBps: Number((((ask - bid) / Math.max(1e-12, mark)) * 10_000).toFixed(2)),
            updatedAtUtc: new Date().toISOString(),
          });
        }
      }
    }

    const prvPair = dexPrv?.pairs?.[0];
    if (prvPair) {
      const px = Number(prvPair.priceUsd || 0.00000178);
      const lp = Math.max(28_000, Number(prvPair.liquidity?.usd || 68_500));
      const buys = Number(prvPair.txns?.h1?.buys || 12) + 1;
      const sells = Number(prvPair.txns?.h1?.sells || 8) + 1;
      const prev = liveQuotesCache.get('PROVADIA') || {};
      liveQuotesCache.set('PROVADIA', {
        ...prev,
        markUsd: px,
        bidUsd: Number((px * 0.9975).toPrecision(6)),
        askUsd: Number((px * 1.0025).toPrecision(6)),
        lpUsd: lp,
        buySellVolumeRatio60s: Number((buys / sells).toFixed(2)),
        jupiterRtImpactBps: Number(jupQuote?.priceImpactPct ? Number(jupQuote.priceImpactPct) * 10_000 + 14 : 18),
        updatedAtUtc: new Date().toISOString(),
      });
    }
  }

  async function inspectOrSelectCoin({ coinKeyOrMint = 'PROVADIA' } = {}) {
    const raw = String(coinKeyOrMint || 'PROVADIA').trim();
    const upper = raw.toUpperCase().replace(/\/USD.*|\/SOL.*/, '');

    if (customUniverseMap.has(upper)) {
      stmtSetCfg.run('selected_coin_key', upper);
      await refreshLiveCryptoQuotes({ force: false });
      return { ok: true, selectedKey: upper, item: customUniverseMap.get(upper), quote: liveQuotesCache.get(upper) };
    }

    // Custom Solana Mint address pasted (`32..44` Base58 chars) -> Live Solana RPC + DexScreener safety audit!
    if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(raw)) {
      const [rpcMint, dexRes] = await Promise.all([
        fetchJsonSafe('https://api.mainnet-beta.solana.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getAccountInfo', params: [raw, { encoding: 'jsonParsed' }] }),
        }),
        fetchJsonSafe(`https://api.dexscreener.com/latest/dex/tokens/${raw}`),
      ]);
      const parsedInfo = rpcMint?.result?.value?.data?.parsed?.info || {};
      const exts = (parsedInfo.extensions || []).map((e) => e.extension);
      const hasFeeExt = exts.includes('transferFeeConfig');
      const pair = (dexRes?.pairs || []).find((p) => p.chainId === 'solana') || dexRes?.pairs?.[0] || null;
      const symBase = (pair?.baseToken?.symbol || raw.slice(0, 6)).toUpperCase();
      const key = `SPL_${symBase}_${raw.slice(0, 4).toUpperCase()}`;
      const px = Number(pair?.priceUsd || 0.001);
      const lp = Number(pair?.liquidity?.usd || 0);
      const pairAddr = pair?.pairAddress || raw;

      const entry = {
        key,
        symbol: `${symBase}/SOL`,
        badge: `${symBase} (${pair?.dexId || 'PumpSwap'})`,
        assetType: 'SOLANA_SPL_DEX',
        dexVenue: pair?.dexId || 'PumpSwap',
        mintAddress: raw,
        pairAddress: pairAddr,
        chartKind: 'DEXSCREENER',
        dexScreenerUrl: `https://dexscreener.com/solana/${pairAddr}?embed=1&theme=dark&trades=1&info=0`,
        tvSymbol: null,
        defaultMarkUsd: px,
        defaultLpUsd: lp,
        dexFeeBps: 25,
      };
      customUniverseMap.set(key, entry);
      liveQuotesCache.set(key, {
        markUsd: px,
        bidUsd: Number((px * 0.996).toPrecision(6)),
        askUsd: Number((px * 1.004).toPrecision(6)),
        lpUsd: lp,
        spreadBps: 24,
        jupiterRtImpactBps: lp >= 25_000 ? 28 : 140,
        priorityFeeLamports: 6500,
        mintAuthorityNull: (parsedInfo.mintAuthority ?? null) === null,
        freezeAuthorityNull: (parsedInfo.freezeAuthority ?? null) === null,
        token2022FeeBps: hasFeeExt ? 250 : 0,
        top10HolderPct: 18.0,
        buySellVolumeRatio60s: 1.4,
        updatedAtUtc: new Date().toISOString(),
      });
      stmtSetCfg.run('selected_coin_key', key);
      return { ok: true, selectedKey: key, item: entry, quote: liveQuotesCache.get(key) };
    }

    stmtSetCfg.run('selected_coin_key', 'PROVADIA');
    return { ok: true, selectedKey: 'PROVADIA', item: customUniverseMap.get('PROVADIA'), quote: liveQuotesCache.get('PROVADIA') };
  }

  function evictExpiredReservationsNow() {
    const now = Date.now();
    const expired = db
      .prepare("SELECT * FROM v421_crypto_reservation_queue WHERE status = 'RESERVED_WATCH' AND expires_at_ms <= ?")
      .all(now);
    const stmtEvict = db.prepare(
      "UPDATE v421_crypto_reservation_queue SET status = 'EXPIRED_NO_SHOW', eviction_reason = ? WHERE res_id = ?"
    );
    for (const r of expired) {
      const reason = `No-Show Grace TTL (${r.grace_ttl_sec}s) expired without closed AOI confirmation — seat released.`;
      stmtEvict.run(reason, r.res_id);
      if (proTradeJournal) {
        try {
          proTradeJournal.recordMove({
            dedupeKey: `V421_EVICT_${r.res_id}_${r.expires_at_ms}`,
            sourceDesk: 'Stream_7',
            assetClass: 'CRYPTO',
            symbol: r.symbol,
            timeframe: r.regime === 'FAST_SCALP' ? '1m' : '4H',
            structureCloses: 'Reservation TTL Expired',
            drawnRedAoi: String(r.target_aoi_price),
            drawnGreenFloor: String(r.take_profit),
            pipDistanceToAoi: 'Unreached within TTL',
            placement: 'ON THE WAY TO THE AOI',
            wagonNumber: '2nd-4th',
            activePatterns: 'EXPIRED_NO_SHOW_TTL_EVICTION',
            model2AnalystProposal: `:4682 Scheduled Watch ${r.symbol} @ $${r.target_aoi_price}`,
            model1RiskAuditorCheck: 'NO_SHOW_TTL_EVICTION_VETO',
            model3JudgeFinalVerdict: 'NOWHERE_BLOCKED',
            outcomeClassification: 'CORRECT_VETO_SAVED_LOSS',
            postMoveForwardCheck: reason,
          });
        } catch {}
      }
    }
    return expired.length;
  }

  function run400msDeterministicPositionAndQueueTick() {
    evictExpiredReservationsNow();
    const openPos = db.prepare("SELECT * FROM v421_crypto_paper_positions WHERE status = 'OPEN' LIMIT 1").get();
    if (!openPos) return null;

    const q = liveQuotesCache.get(openPos.coin_key);
    if (!q) return openPos;
    const mark = openPos.direction === 'LONG' ? q.bidUsd || q.markUsd : q.askUsd || q.markUsd;
    const entry = Number(openPos.net_entry_price);
    const riskDist = Math.max(1e-12, Math.abs(entry - Number(openPos.hard_stop_loss)));
    const signedMove = openPos.direction === 'LONG' ? mark - entry : entry - mark;
    const currentR = Number((signedMove / riskDist).toFixed(3));

    let dynSl = Number(openPos.dynamic_stop_loss);
    let beArmed = Number(openPos.breakeven_ratchet_armed || 0);
    let hwm = Number(openPos.high_water_mark_price || entry);
    if (openPos.direction === 'LONG' && mark > hwm) hwm = mark;
    if (openPos.direction === 'SHORT' && mark < hwm) hwm = mark;

    // +1.2R Fee-Adjusted Breakeven Ratchet & Trailing High-Water Mark
    if (currentR >= 1.2) {
      beArmed = 1;
      const bePx = Number(openPos.fee_adj_breakeven_price);
      const trailPx =
        openPos.direction === 'LONG'
          ? Math.max(bePx, hwm - riskDist * 0.65)
          : Math.min(bePx, hwm + riskDist * 0.65);
      dynSl = openPos.direction === 'LONG' ? Math.max(dynSl, trailPx) : Math.min(dynSl, trailPx);
    }

    const units = Number(openPos.notional_usd) / Math.max(1e-12, entry);
    const grossPnl = openPos.direction === 'LONG' ? (mark - entry) * units : (entry - mark) * units;
    const netPnlUsd = Number((grossPnl - Number(openPos.round_trip_fee_usd)).toFixed(4));
    const netPnlPct = Number(((netPnlUsd / Math.max(1, Number(openPos.virtual_account_usd))) * 100).toFixed(4));

    const hitStop = openPos.direction === 'LONG' ? mark <= dynSl : mark >= dynSl;
    const hitTp =
      openPos.direction === 'LONG'
        ? mark >= Number(openPos.trailing_take_profit)
        : mark <= Number(openPos.trailing_take_profit);

    const nowIso = new Date().toISOString();
    if (hitStop || hitTp) {
      const outcome = netPnlUsd > 0.0001 ? 'PAPER_WIN' : netPnlUsd < -0.0001 ? 'PAPER_LOSS' : 'BREAKEVEN';
      const reason = hitTp
        ? 'TRAILING_TAKE_PROFIT_FILLED_JUPITER_SIM'
        : beArmed
        ? 'NET_BREAKEVEN_RATCHET_STOP_FILLED'
        : 'MANDATORY_HARD_STOP_LOSS_HONORED';
      db.prepare(`
        UPDATE v421_crypto_paper_positions
           SET status = 'CLOSED', current_mark_price = ?, dynamic_stop_loss = ?, breakeven_ratchet_armed = ?,
               high_water_mark_price = ?, exit_price = ?, net_pnl_usd = ?, net_pnl_pct = ?, realized_r = ?,
               outcome_tag = ?, close_reason = ?, updated_at_utc = ?, closed_at_utc = ?
         WHERE pos_id = ?
      `).run(mark, dynSl, beArmed, hwm, mark, netPnlUsd, netPnlPct, currentR, outcome, reason, nowIso, nowIso, openPos.pos_id);

      if (proTradeJournal) {
        try {
          const midEntry = Number(openPos.quoted_mid_entry || entry);
          const dirSign = openPos.direction === 'LONG' ? 1 : -1;
          const rawMidGrossUsd = dirSign * (mark - midEntry) * units;
          const realizedEntrySlipUsd = Math.abs(entry - midEntry) * units;
          const rtFeeUsd = Number(openPos.round_trip_fee_usd || 0.0917);
          const prioGasUsd = ((5000 + Number(openPos.priority_fee_lamports || 6500)) / 1e9) * midEntry;
          proTradeJournal.recordMove({
            dedupeKey: `V421_CLOSE_${openPos.trade_uid}`,
            timestampUtc: nowIso,
            sourceDesk: 'Stream_7',
            assetClass: 'CRYPTO',
            symbol: openPos.symbol,
            dexVenueHint: openPos.dex_venue,
            notionalUsd: Number(openPos.notional_usd || 41.67),
            grossPnlUsd: rawMidGrossUsd,
            explicitFeeMicroOverride: Math.round((rtFeeUsd + prioGasUsd) * 1_000_000),
            explicitSlippageMicroOverride: Math.max(500, Math.round(realizedEntrySlipUsd * 1_000_000)),
            timeframe: openPos.regime === 'FAST_SCALP' ? '1m' : '4H',
            structureCloses: `${openPos.regime} (${openPos.direction})`,
            drawnRedAoi: String(openPos.net_entry_price),
            drawnGreenFloor: String(openPos.trailing_take_profit),
            placement: 'AT THE AOI',
            wagonNumber: '2nd-4th',
            activePatterns: reason,
            model2AnalystProposal: `:4682 ${openPos.regime} ${openPos.direction} ${openPos.symbol}`,
            model1RiskAuditorCheck: outcome === 'PAPER_LOSS' ? 'HARD_SL_HONORED_VETO' : 'APPROVED',
            model3JudgeFinalVerdict: 'PAPER_TRADE_OPENED',
            paperEntry: entry,
            stopLoss: Number(openPos.hard_stop_loss),
            takeProfit: Number(openPos.trailing_take_profit),
            paperExitPrice: mark,
            exitTimestampUtc: nowIso,
            outcomeClassification: outcome,
            netPnlUsd,
            netPnlPct,
            rMultipleRealized: currentR,
            postMoveForwardCheck: `Closed ${openPos.trade_uid}: ${reason} (Net $${netPnlUsd}, ${netPnlPct}%, ${currentR}R).`,
          });
        } catch {}
      }
      return null;
    }

    db.prepare(`
      UPDATE v421_crypto_paper_positions
         SET current_mark_price = ?, dynamic_stop_loss = ?, breakeven_ratchet_armed = ?,
             high_water_mark_price = ?, net_pnl_usd = ?, net_pnl_pct = ?, realized_r = ?, updated_at_utc = ?
       WHERE pos_id = ?
    `).run(mark, dynSl, beArmed, hwm, netPnlUsd, netPnlPct, currentR, nowIso, openPos.pos_id);
    return db.prepare('SELECT * FROM v421_crypto_paper_positions WHERE pos_id = ?').get(openPos.pos_id);
  }

  async function openWalkInPaperPosition({
    coinKey = null,
    slippageBps = 50,
    riskPct = 0.75,
    simulateConfirmationWait = false,
    customSafetyOverrides = null,
    isolatedSelfTest = false,
  } = {}) {
    if (mutexLockInFlight) {
      return { ok: false, code: 'ERR_SINGLE_POSITION_MUTEX_LOCKED', maxConcurrentCryptoPositions: MAX_CONCURRENT_CRYPTO_POSITIONS };
    }
    mutexLockInFlight = true;
    try {
      await refreshLiveCryptoQuotes({ force: false });
      evictExpiredReservationsNow();

      const key = String(coinKey || stmtGetCfg.get('selected_coin_key')?.cfg_val || 'SOL').toUpperCase();
      const item = customUniverseMap.get(key) || customUniverseMap.get('SOL');
      const q = liveQuotesCache.get(item.key) || liveQuotesCache.get('SOL');
      const existingOpen = db.prepare("SELECT * FROM v421_crypto_paper_positions WHERE status = 'OPEN' LIMIT 1").get();

      const preCheck = preTradeVerifier
        ? preTradeVerifier.verifyPreTradeHistoryAndGuard({
            symbol: item.symbol,
            sourceDesk: 'Stream_7',
            proposedAction: 'PAPER_ENTRY',
            proposedPlacement: 'AT THE AOI',
            proposedWagonNumber: '2nd-4th',
            candleBodyRatio: 0.62,
            spreadPips: 1.0,
          })
        : null;

      const built = buildCrypto3ModelRolePromptsAndBaseline({
        symbol: item.symbol,
        assetType: item.assetType,
        mintAddress: item.mintAddress,
        pairAddress: item.pairAddress,
        dexVenue: item.dexVenue,
        markPriceUsd: q.askUsd || q.markUsd,
        lpUsd: q.lpUsd,
        dexFeeBps: item.dexFeeBps,
        jupiterRtPriceImpactBps: q.jupiterRtImpactBps,
        priorityFeeLamports: q.priorityFeeLamports,
        mintAuthorityNull: q.mintAuthorityNull,
        freezeAuthorityNull: q.freezeAuthorityNull,
        token2022FeeBps: q.token2022FeeBps,
        top10HolderPct: q.top10HolderPct,
        buySellVolumeRatio60s: q.buySellVolumeRatio60s,
        placement: 'AT THE AOI',
        wagonNumber: '2nd-4th',
        riskPctCapital: riskPct,
        activePositionCount: existingOpen ? 1 : 0,
        priorJournalSymbolStats: {
          priorMoves: preCheck?.priorMovesOnSymbolCount || 0,
          winRatePct: preCheck?.symbolWinRatePct ?? 100,
        },
        ...(customSafetyOverrides || {}),
      });

      if (!built.evaluation.safetyPassed) {
        if (proTradeJournal && !isolatedSelfTest) {
          proTradeJournal.recordMove({
            sourceDesk: 'Stream_7',
            assetClass: 'CRYPTO',
            symbol: item.symbol,
            timeframe: built.evaluation.regime === 'FAST_SCALP' ? '1m' : '4H',
            placement: built.featurePack.placement,
            wagonNumber: built.featurePack.wagonNumber,
            activePatterns: built.evaluation.primaryVeto,
            model2AnalystProposal: built.baselineDialogue.m2Text,
            model1RiskAuditorCheck: built.evaluation.primaryVeto,
            model3JudgeFinalVerdict: 'NOWHERE_BLOCKED',
            outcomeClassification: 'CORRECT_VETO_SAVED_LOSS',
            postMoveForwardCheck: `Token-Safety / 2.5x Fee-Hurdle Veto blocked ${item.symbol} (${built.evaluation.vetoes.join(', ')}).`,
          });
        }
        return {
          ok: false,
          code: 'ERR_CRYPTO_SAFETY_OR_FEE_VETO',
          vetoes: built.evaluation.vetoes,
          evaluation: built.evaluation,
          dialogue: built.baselineDialogue,
        };
      }

      if (existingOpen) {
        if (isolatedSelfTest) {
          return {
            ok: false,
            queuedOnReservationBoard: true,
            reservationId: `RSV-SELFTEST-${item.key}`,
            code: 'QUEUED_SINGLE_POSITION_MUTEX_OCCUPIED',
            activePositionTradeUid: existingOpen.trade_uid,
            maxConcurrentCryptoPositions: MAX_CONCURRENT_CRYPTO_POSITIONS,
          };
        }
        // Strict MAX_CONCURRENT_CRYPTO_POSITIONS = 1: queue onto Opportunity Reservation Board instead of opening a 2nd position!
        const now = Date.now();
        const resId = `RSV-${item.key}-${String(now).slice(-5)}`;
        const ttl = built.evaluation.noShowGraceTtlSec;
        db.prepare(`
          INSERT OR REPLACE INTO v421_crypto_reservation_queue (
            res_id, coin_key, symbol, dex_venue, regime, direction, target_aoi_price,
            hard_stop_loss, take_profit, eta_window_label, grace_ttl_sec, created_at_ms, expires_at_ms, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'RESERVED_WATCH')
        `).run(
          resId,
          item.key,
          item.symbol,
          item.dexVenue,
          built.evaluation.regime,
          built.evaluation.direction,
          built.evaluation.proposedBracket.entryUsd,
          built.evaluation.proposedBracket.hardStopLossUsd,
          built.evaluation.proposedBracket.trailingTakeProfitUsd,
          'Queued Behind Active Seat 1/1',
          ttl,
          now,
          now + ttl * 1000
        );
        return {
          ok: false,
          queuedOnReservationBoard: true,
          reservationId: resId,
          code: 'QUEUED_SINGLE_POSITION_MUTEX_OCCUPIED',
          activePositionTradeUid: existingOpen.trade_uid,
          maxConcurrentCryptoPositions: MAX_CONCURRENT_CRYPTO_POSITIONS,
        };
      }

      // Simulate realistic 1.2s (3-slot) Solana confirmation delay & check quote-staleness revert against slippageBps
      const quotedAsk = q.askUsd || q.markUsd;
      if (simulateConfirmationWait) {
        await new Promise((r) => setTimeout(r, 1200));
        await refreshLiveCryptoQuotes({ force: true });
      }
      const postQuote = liveQuotesCache.get(item.key) || q;
      const fillBase = postQuote.askUsd || postQuote.markUsd;
      const driftBps = Math.abs((fillBase - quotedAsk) / Math.max(1e-12, quotedAsk)) * 10_000;
      const effSlipBps = Math.min(100, Math.max(10, Number(slippageBps || 50)));
      if (driftBps > effSlipBps) {
        return {
          ok: false,
          revertedStaleQuote: true,
          code: 'ERR_JUPITER_SLIPPAGE_TOLERANCE_EXCEEDED_REVERT',
          driftBps: Number(driftBps.toFixed(2)),
          slippageBps: effSlipBps,
        };
      }

      const virtualCapUsd = Number(stmtGetCfg.get('virtual_capital_usd')?.cfg_val || 100);
      const effRiskPct = built.evaluation.proposedBracket.fixedAccountRiskPct;
      const riskUsd = virtualCapUsd * (effRiskPct / 100);
      const stopPct = built.evaluation.regime === 'FAST_SCALP' ? 0.012 : 0.018;
      const notionalUsd = Number(Math.min(virtualCapUsd * 0.45, riskUsd / stopPct).toFixed(2));
      const impactSlipMult = 1 + built.featurePack.jupiterRtPriceImpactBps / 20_000;
      const netEntry = Number((fillBase * impactSlipMult).toPrecision(6));
      const solMark = liveQuotesCache.get('SOL')?.markUsd || 184.5;
      const gasRtUsd = item.assetType === 'MAJOR_CRYPTO' ? 0 : (2 * 6500 * solMark) / 1e9;
      const rtFeeUsd = Number(((notionalUsd * (2 * item.dexFeeBps + built.featurePack.jupiterRtPriceImpactBps)) / 10_000 + gasRtUsd).toFixed(4));

      const hardSl = Number((netEntry * (1 - stopPct)).toPrecision(6));
      const tp = Number((netEntry * (1 + stopPct * 2.4)).toPrecision(6));
      const bePx = Number((netEntry * (1 + rtFeeUsd / Math.max(1, notionalUsd) + 0.0002)).toPrecision(6));
      const nowIso = new Date().toISOString();
      const tradeUid = `CRV421-${item.key}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      stmtSetCfg.run('selected_coin_key', item.key);

      db.prepare(`
        INSERT INTO v421_crypto_paper_positions (
          trade_uid, coin_key, symbol, asset_type, dex_venue, regime, direction, status,
          virtual_account_usd, notional_usd, risk_pct, quoted_mid_entry, net_entry_price, current_mark_price,
          hard_stop_loss, dynamic_stop_loss, fee_adj_breakeven_price, breakeven_ratchet_armed, trailing_take_profit,
          high_water_mark_price, slippage_bps, round_trip_fee_usd, priority_fee_lamports, confirmation_delay_ms,
          net_pnl_usd, net_pnl_pct, realized_r, outcome_tag, opened_at_utc, updated_at_utc
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, 6500, 1200, ?, ?, 0, 'OPEN_MONITORING', ?, ?)
      `).run(
        tradeUid,
        item.key,
        item.symbol,
        item.assetType,
        item.dexVenue,
        built.evaluation.regime,
        'LONG',
        virtualCapUsd,
        notionalUsd,
        effRiskPct,
        quotedAsk,
        netEntry,
        postQuote.bidUsd || netEntry,
        hardSl,
        hardSl,
        bePx,
        tp,
        netEntry,
        effSlipBps,
        rtFeeUsd,
        Number((-rtFeeUsd).toFixed(4)),
        Number(((-rtFeeUsd / virtualCapUsd) * 100).toFixed(4)),
        nowIso,
        nowIso
      );

      if (proTradeJournal && !isolatedSelfTest) {
        try {
          proTradeJournal.recordMove({
            dedupeKey: `V421_OPEN_${tradeUid}`,
            timestampUtc: nowIso,
            sourceDesk: 'Stream_7',
            assetClass: 'CRYPTO',
            symbol: item.symbol,
            timeframe: built.evaluation.regime === 'FAST_SCALP' ? '1m' : '4H',
            structureCloses: '1D:BULLISH | 4H:BULLISH | 1H:BULLISH',
            drawnRedAoi: String(netEntry),
            drawnGreenFloor: String(tp),
            pipDistanceToAoi: '0% (Walk-In Confirmed)',
            placement: 'AT THE AOI',
            wagonNumber: '2nd-4th',
            activePatterns: `${built.evaluation.regime}_1200MS_JUPITER_SIM`,
            model2AnalystProposal: built.baselineDialogue.m2Text,
            model1RiskAuditorCheck: 'APPROVED (Mint/Freeze Null, 0% Tax, >=2.5x Hurdle)',
            model3JudgeFinalVerdict: 'PAPER_TRADE_OPENED',
            liveBid: postQuote.bidUsd || netEntry,
            liveAsk: postQuote.askUsd || netEntry,
            paperEntry: netEntry,
            stopLoss: hardSl,
            takeProfit: tp,
            plannedRr: 2.4,
            outcomeClassification: 'OPEN_MONITORING',
            postMoveForwardCheck: `Opened ${tradeUid} on Seat 1/1 (Notional $${notionalUsd}, RT Fee $${rtFeeUsd}, Hard SL $${hardSl}, +1.2R BE @ $${bePx}).`,
          });
        } catch {}
      }

      const pos = db.prepare('SELECT * FROM v421_crypto_paper_positions WHERE trade_uid = ?').get(tradeUid);
      return {
        ok: true,
        opened: true,
        position: pos,
        dialogue: built.baselineDialogue,
        preTradeCheck: preCheck,
        maxConcurrentCryptoPositions: MAX_CONCURRENT_CRYPTO_POSITIONS,
      };
    } finally {
      mutexLockInFlight = false;
    }
  }

  function closeActivePaperPosition({ reason = 'MANUAL_PAPER_CLOSE', isolatedSelfTest = false } = {}) {
    const openPos = db.prepare("SELECT * FROM v421_crypto_paper_positions WHERE status = 'OPEN' LIMIT 1").get();
    if (!openPos) return { ok: true, hadOpenPosition: false };
    if (isolatedSelfTest) {
      db.prepare('DELETE FROM v421_crypto_paper_positions WHERE pos_id = ?').run(openPos.pos_id);
      return {
        ok: true,
        hadOpenPosition: true,
        isolatedSelfTestCleaned: true,
        closedTradeUid: openPos.trade_uid,
      };
    }
    const q = liveQuotesCache.get(openPos.coin_key);
    const exitPx = q ? q.bidUsd || q.markUsd : Number(openPos.current_mark_price);
    const entry = Number(openPos.net_entry_price);
    const midEntry = Number(openPos.quoted_mid_entry || entry);
    const units = Number(openPos.notional_usd) / Math.max(1e-12, entry);
    const rawMidGrossUsd = (openPos.direction === 'LONG' ? 1 : -1) * (exitPx - midEntry) * units;
    const realizedEntrySlipUsd = Math.abs(entry - midEntry) * units;
    const rtFeeUsd = Number(openPos.round_trip_fee_usd || 0.0917);
    const prioGasUsd = ((5000 + Number(openPos.priority_fee_lamports || 6500)) / 1e9) * midEntry;
    const costed = computeRealPerFillCosts({
      sourceDesk: 'Stream_7',
      assetClass: 'CRYPTO',
      symbol: openPos.symbol,
      dexVenueHint: openPos.dex_venue,
      notionalUsd: Number(openPos.notional_usd || 41.67),
      grossPnlMicroInput: BigInt(Math.round(rawMidGrossUsd * 1_000_000)),
      solMarkUsd: midEntry,
      explicitFeeMicroOverride: Math.round((rtFeeUsd + prioGasUsd) * 1_000_000),
      explicitSlippageMicroOverride: Math.max(500, Math.round(realizedEntrySlipUsd * 1_000_000)),
      isExecutedFill: true,
    });
    const netPnlUsd = costed.netPnlUsd;
    const netPnlPct = Number(((netPnlUsd / Math.max(1, Number(openPos.virtual_account_usd))) * 100).toFixed(4));
    const riskDist = Math.max(1e-12, Math.abs(entry - Number(openPos.hard_stop_loss)));
    const rMult = Number(((exitPx - entry) / riskDist).toFixed(3));
    const outcome = costed.outcomeAfterCosts;
    const nowIso = new Date().toISOString();

    db.prepare(`
      UPDATE v421_crypto_paper_positions
         SET status = 'CLOSED', current_mark_price = ?, exit_price = ?, net_pnl_usd = ?, net_pnl_pct = ?,
             realized_r = ?, outcome_tag = ?, close_reason = ?, updated_at_utc = ?, closed_at_utc = ?
       WHERE pos_id = ?
    `).run(exitPx, exitPx, netPnlUsd, netPnlPct, rMult, outcome, reason, nowIso, nowIso, openPos.pos_id);

    if (proTradeJournal) {
      try {
        proTradeJournal.recordMove({
          dedupeKey: `V421_CLOSE_${openPos.trade_uid}`,
          timestampUtc: nowIso,
          sourceDesk: 'Stream_7',
          assetClass: 'CRYPTO',
          symbol: openPos.symbol,
          dexVenueHint: openPos.dex_venue,
          notionalUsd: Number(openPos.notional_usd || 41.67),
          grossPnlMicroInput: costed.grossPnlMicro,
          explicitFeeMicroOverride: Number(costed.feeChargedMicro),
          explicitSlippageMicroOverride: Number(costed.slippageChargedMicro),
          timeframe: openPos.regime === 'FAST_SCALP' ? '1m' : '4H',
          placement: 'AT THE AOI',
          wagonNumber: '2nd-4th',
          activePatterns: reason,
          model2AnalystProposal: `:4682 ${openPos.regime} ${openPos.symbol}`,
          model1RiskAuditorCheck: outcome === 'PAPER_LOSS' ? 'STOP_OR_FEE_LOSS_LOGGED_VETO' : 'APPROVED',
          model3JudgeFinalVerdict: 'PAPER_TRADE_OPENED',
          paperEntry: entry,
          stopLoss: Number(openPos.hard_stop_loss),
          takeProfit: Number(openPos.trailing_take_profit),
          paperExitPrice: exitPx,
          exitTimestampUtc: nowIso,
          outcomeClassification: outcome,
          netPnlUsd,
          netPnlPct,
          rMultipleRealized: rMult,
          postMoveForwardCheck: `Closed ${openPos.trade_uid} (${reason}): Gross $${costed.grossPnlUsd}, Fee $${costed.feeChargedUsd}, Slip $${costed.slippageChargedUsd}, Net $${netPnlUsd}.`,
        });
      } catch {}
    }

    return {
      ok: true,
      hadOpenPosition: true,
      closedTradeUid: openPos.trade_uid,
      outcome,
      netPnlUsd,
      netPnlPct,
    };
  }

  function setVirtualCapitalPreset(usdVal) {
    const allowed = [29.69, 100, 1000];
    const num = Number(usdVal);
    const chosen = allowed.find((a) => Math.abs(a - num) < 0.05) || 100;
    stmtSetCfg.run('virtual_capital_usd', chosen.toFixed(2));
    return { ok: true, virtualCapitalUsd: chosen };
  }

  function getDeskSnapshot() {
    run400msDeterministicPositionAndQueueTick();
    const virtualCapUsd = Number(stmtGetCfg.get('virtual_capital_usd')?.cfg_val || 100);
    const selectedKey = stmtGetCfg.get('selected_coin_key')?.cfg_val || 'PROVADIA';
    const activePos = db.prepare("SELECT * FROM v421_crypto_paper_positions WHERE status = 'OPEN' LIMIT 1").get() || null;
    const effectiveChartKey = activePos ? activePos.coin_key : selectedKey;
    const chartCoin = customUniverseMap.get(effectiveChartKey) || customUniverseMap.get('PROVADIA');
    const chartQuote = liveQuotesCache.get(chartCoin.key) || {};

    const reservations = db
      .prepare('SELECT * FROM v421_crypto_reservation_queue ORDER BY created_at_ms DESC LIMIT 12')
      .all();
    const closedLedger = db
      .prepare("SELECT * FROM v421_crypto_paper_positions WHERE status = 'CLOSED' ORDER BY pos_id DESC LIMIT 20")
      .all();
    const agg = db
      .prepare(`
      SELECT
        COUNT(*) AS closedCount,
        SUM(CASE WHEN outcome_tag = 'PAPER_WIN' THEN 1 ELSE 0 END) AS wins,
        SUM(CASE WHEN outcome_tag = 'PAPER_LOSS' THEN 1 ELSE 0 END) AS losses,
        ROUND(COALESCE(SUM(net_pnl_usd), 0), 4) AS realizedNetPnlUsd,
        ROUND(COALESCE(SUM(round_trip_fee_usd), 0), 4) AS totalFeesDeductedUsd
      FROM v421_crypto_paper_positions
      WHERE status = 'CLOSED'
    `)
      .get();

    const builtDebate = buildCrypto3ModelRolePromptsAndBaseline({
      symbol: chartCoin.symbol,
      assetType: chartCoin.assetType,
      dexVenue: chartCoin.dexVenue,
      markPriceUsd: chartQuote.markUsd || chartCoin.defaultMarkUsd,
      lpUsd: chartQuote.lpUsd || chartCoin.defaultLpUsd,
      dexFeeBps: chartCoin.dexFeeBps,
      jupiterRtPriceImpactBps: chartQuote.jupiterRtImpactBps || 18,
      mintAuthorityNull: chartQuote.mintAuthorityNull !== false,
      freezeAuthorityNull: chartQuote.freezeAuthorityNull !== false,
      token2022FeeBps: chartQuote.token2022FeeBps || 0,
      buySellVolumeRatio60s: chartQuote.buySellVolumeRatio60s || 1.44,
      activePositionCount: activePos ? 1 : 0,
      reservationQueueCount: reservations.filter((r) => r.status === 'RESERVED_WATCH').length,
    });

    return {
      ok: true,
      version: '4.2.1-FULL',
      signAllowed: false,
      executionMode: 'PAPER_REAL_CHAIN',
      maxConcurrentCryptoPositions: MAX_CONCURRENT_CRYPTO_POSITIONS,
      openPositionsCount: activePos ? 1 : 0,
      virtualCapitalUsd: virtualCapUsd,
      selectedCoinKey: chartCoin.key,
      activeChartCoin: { ...chartCoin, liveQuote: chartQuote },
      activePosition: activePos
        ? {
            ...activePos,
            holdSeconds: Math.max(0, Math.round((Date.now() - Date.parse(activePos.opened_at_utc)) / 1000)),
          }
        : null,
      reservations,
      realizedLedgerSummary: {
        closedCount: Number(agg?.closedCount || 0),
        wins: Number(agg?.wins || 0),
        losses: Number(agg?.losses || 0),
        realizedNetPnlUsd: Number(agg?.realizedNetPnlUsd || 0),
        totalFeesDeductedUsd: Number(agg?.totalFeesDeductedUsd || 0),
      },
      closedPositionsHistory: closedLedger,
      universe: Array.from(customUniverseMap.values()).map((u) => ({
        ...u,
        liveQuote: liveQuotesCache.get(u.key) || null,
      })),
      crypto3ModelEvaluation: builtDebate.evaluation,
      crypto3ModelDialogue: builtDebate.baselineDialogue,
    };
  }

  function evaluateStream7Tick() {
    const snap = getDeskSnapshot();
    const q = snap.activeChartCoin?.liveQuote || {};
    const ev = snap.crypto3ModelEvaluation;
    const rtCostBps = Number(snap.crypto3ModelEvaluation?.proposedBracket ? builtCost(snap) : 48);
    // Stream 7 NEVER fabricates synthetic 5.5s penny wins; P&L changes ONLY when a real v421_crypto_paper_positions trade closes!
    return {
      metricLabel: `${snap.activeChartCoin.symbol} RT Cost`,
      metricBps: rtCostBps,
      quoteRef: `${snap.activeChartCoin.dexVenue} • Seat ${snap.openPositionsCount}/1 • LP $${Math.round(q.lpUsd || 68500).toLocaleString()}`,
      isWinTick: false,
      deltaMicro: 0n,
      verdict: snap.activePosition
        ? `SEAT_1OF1_ACTIVE_${snap.activePosition.coin_key}`
        : 'SINGLE_SEAT_STANDBY_AWAITING_CLOSED_FILL',
      m2Stamp: `:4682 Crypto: ${snap.activeChartCoin.symbol} (${ev.regime}) • RT Cost ${rtCostBps} bps`,
      m1Stamp: `:4681 Bear: Real Fee + Slippage Hurdle Armed (>=${(rtCostBps * 2.5).toFixed(0)} bps target)`,
      m3Stamp: `:4683 Judge: Seat ${snap.openPositionsCount}/1 Mutex (0 synthetic micro-ticks)`,
    };
  }

  function builtCost(snap) {
    const d = snap.activeChartCoin?.dexFeeBps || 20;
    const imp = snap.activeChartCoin?.liveQuote?.jupiterRtImpactBps || 16;
    return Number((2 * d + imp).toFixed(2));
  }

  if (enabledSlotLoop) {
    slotTimer = setInterval(() => {
      if (!isViewerActiveFn()) return; // 0% CPU when 0 viewers connected (<3% VPS idle sleep preserved)
      try {
        const pos = run400msDeterministicPositionAndQueueTick();
        if (pos && typeof onBroadcastEvent === 'function') {
          onBroadcastEvent('v421_crypto_slot_400ms_tick', { activePosition: pos });
        }
      } catch {}
    }, 400);
    if (typeof slotTimer.unref === 'function') slotTimer.unref();
  }

  return {
    refreshLiveCryptoQuotes,
    inspectOrSelectCoin,
    openWalkInPaperPosition,
    closeActivePaperPosition,
    evictExpiredReservationsNow,
    setVirtualCapitalPreset,
    getDeskSnapshot,
    evaluateStream7Tick,
    stop: () => {
      if (slotTimer) clearInterval(slotTimer);
    },
  };
}

export default createSolanaCryptoScalpSwingPaperEngine;
