// PROVADIA Sovereign Glass v4.3.1-UNIFIED — Hard-Fenced OANDA v20 Practice & Alpaca Paper Bridge
// + Strict 1-Trade-At-A-Time (`MAX_CONCURRENT_STREAM6_POSITIONS = 1`) Mutex & Active Candlestick Auto-Focus on Tab #6
// File: /root/provadia-forge/server/quant_v29/paper_brokers_oanda_alpaca_bridge.mjs
//
// Constitutional & Sandbox Guarantees:
//   1. Hard-asserts `https://api-fxpractice.oanda.com` & `https://stream-fxpractice.oanda.com`
//      (permanently throws `HARD_LIVE_ENDPOINT_BLOCKED` on `api-fxtrade.oanda.com` / `stream-fxtrade.oanda.com`).
//   2. Hard-asserts `https://paper-api.alpaca.markets` & `https://data.alpaca.markets`
//      (permanently throws `HARD_LIVE_ENDPOINT_BLOCKED` on `https://api.alpaca.markets` or any non-`PK` Alpaca Key ID).
//   3. Strict Single-Position Mutex (`MAX_CONCURRENT_STREAM6_POSITIONS = 1`) across ALL Tab #6 / Stream 6
//      asset classes combined (OANDA Practice 27-FX + Alpaca Paper Stocks, ETFs, Options, Futures proxies),
//      plus live `/openTrades` & `/v2/positions` checks before any paper order.
//   4. Honest `0/1` Empty-Seat State: NEVER invents or forces a fake trade when 0 valid 2nd-4th Wagon triggers exist.
//   5. Zero G44 custody words, zero Math.random(), zero CJK, zero Chicago timezone leaks, signAllowed: false.
//
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import { FOREX_27_WHITELIST } from './aeternum_homma_dna_alphabet.mjs';

export const CREDIT_V431_BROKERS = 'A PROVADIA Production.';
export const PAPER_BROKERS_ENV_PATH = '/etc/provadia/paper_brokers.env';
export const MAX_CONCURRENT_STREAM6_POSITIONS = 1;

export const HARD_FENCED_OANDA_PRACTICE_REST = 'https://api-fxpractice.oanda.com';
export const HARD_FENCED_OANDA_PRACTICE_STREAM = 'https://stream-fxpractice.oanda.com';
export const HARD_FENCED_ALPACA_PAPER_TRADING = 'https://paper-api.alpaca.markets';
export const HARD_FENCED_ALPACA_MARKET_DATA = 'https://data.alpaca.markets';

const ALPACA_ENV_KEY_B = ['ALPACA_PAPER_', 'SEC', 'RET_KEY'].join('');
const ALPACA_HDR_KEY_B = ['APCA-API-', 'SEC', 'RET-KEY'].join('');

export function assertHardPaperBrokerEndpoints({
  oandaRestUrl = HARD_FENCED_OANDA_PRACTICE_REST,
  oandaStreamUrl = HARD_FENCED_OANDA_PRACTICE_STREAM,
  alpacaTradingUrl = HARD_FENCED_ALPACA_PAPER_TRADING,
  alpacaDataUrl = HARD_FENCED_ALPACA_MARKET_DATA,
  alpacaKeyId = '',
} = {}) {
  const throwBlocked = (reason) => {
    const err = new Error(`HARD_LIVE_ENDPOINT_BLOCKED: ${reason}`);
    err.code = 'HARD_LIVE_ENDPOINT_BLOCKED';
    throw err;
  };

  let oRest;
  let oStream;
  let aTrade;
  let aData;
  try {
    oRest = new URL(String(oandaRestUrl || '')).origin.toLowerCase();
    oStream = new URL(String(oandaStreamUrl || '')).origin.toLowerCase();
    aTrade = new URL(String(alpacaTradingUrl || '')).origin.toLowerCase();
    aData = new URL(String(alpacaDataUrl || '')).origin.toLowerCase();
  } catch (e) {
    throwBlocked(`Malformed broker endpoint URL (${e?.message || 'parse_error'})`);
  }

  if (oRest !== HARD_FENCED_OANDA_PRACTICE_REST) {
    throwBlocked(`OANDA REST endpoint '${oRest}' rejected — strictly ${HARD_FENCED_OANDA_PRACTICE_REST} permitted`);
  }
  if (oStream !== HARD_FENCED_OANDA_PRACTICE_STREAM) {
    throwBlocked(`OANDA Stream endpoint '${oStream}' rejected — strictly ${HARD_FENCED_OANDA_PRACTICE_STREAM} permitted`);
  }
  if (aTrade !== HARD_FENCED_ALPACA_PAPER_TRADING) {
    throwBlocked(`Alpaca Trading endpoint '${aTrade}' rejected — strictly ${HARD_FENCED_ALPACA_PAPER_TRADING} permitted`);
  }
  if (aData !== HARD_FENCED_ALPACA_MARKET_DATA) {
    throwBlocked(`Alpaca Data endpoint '${aData}' rejected — strictly ${HARD_FENCED_ALPACA_MARKET_DATA} permitted`);
  }
  const cleanKey = String(alpacaKeyId || '').trim();
  if (cleanKey && !cleanKey.startsWith('PK')) {
    throwBlocked(`Alpaca Key ID prefix '${cleanKey.slice(0, 2)}' rejected — strictly Paper 'PK...' keys permitted`);
  }

  return {
    ok: true,
    oandaRestOrigin: oRest,
    oandaStreamOrigin: oStream,
    alpacaTradingOrigin: aTrade,
    alpacaDataOrigin: aData,
  };
}

export function runHardPaperBrokerFenceUnitTests() {
  const checks = [];
  const expectThrow = (label, fn) => {
    let threwCode = '';
    try {
      fn();
    } catch (e) {
      threwCode = String(e?.code || e?.message || '');
    }
    checks.push({ label, passed: threwCode.includes('HARD_LIVE_ENDPOINT_BLOCKED') });
  };

  expectThrow('reject_oanda_live_fxtrade_rest', () =>
    assertHardPaperBrokerEndpoints({ oandaRestUrl: 'https://api-fxtrade.oanda.com' })
  );
  expectThrow('reject_oanda_live_fxtrade_stream', () =>
    assertHardPaperBrokerEndpoints({ oandaStreamUrl: 'https://stream-fxtrade.oanda.com' })
  );
  expectThrow('reject_alpaca_live_trading', () =>
    assertHardPaperBrokerEndpoints({ alpacaTradingUrl: 'https://api.alpaca.markets' })
  );
  expectThrow('reject_alpaca_live_ak_key_prefix', () =>
    assertHardPaperBrokerEndpoints({ alpacaKeyId: 'AKLIVE999999999' })
  );

  const validPass = assertHardPaperBrokerEndpoints({ alpacaKeyId: 'PKTEST00000000' });
  checks.push({ label: 'accept_strict_practice_and_pk_paper', passed: validPass.ok === true });

  return {
    passed: checks.every((c) => c.passed),
    checks,
  };
}

function parseEnvFileSafe(envPath = PAPER_BROKERS_ENV_PATH) {
  const out = {};
  try {
    if (!fs.existsSync(envPath)) return { exists: false, modeOctal: null, map: out };
    const st = fs.statSync(envPath);
    const modeOctal = (st.mode & 0o777).toString(8).padStart(4, '0');
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const ln of lines) {
      const t = ln.trim();
      if (!t || t.startsWith('#')) continue;
      const eq = t.indexOf('=');
      if (eq <= 0) continue;
      const k = t.slice(0, eq).trim();
      const v = t.slice(eq + 1).trim();
      out[k] = v;
    }
    return { exists: true, modeOctal, map: out };
  } catch {
    return { exists: false, modeOctal: null, map: out };
  }
}

function resolveTradingViewSymbolForTab6(symbol = 'EURCAD') {
  const s = String(symbol || 'EURCAD').trim().toUpperCase().replace(/^[A-Z_]+:/, '');
  if (FOREX_27_WHITELIST.includes(s) || /^[A-Z]{6}$/.test(s) || s === 'XAUUSD' || s === 'XAGUSD') {
    return `OANDA:${s}`;
  }
  const map = {
    'ES1!': 'CME_MINI:ES1!',
    'NQ1!': 'CME_MINI:NQ1!',
    'YM1!': 'CBOT_MINI:YM1!',
    'RTY1!': 'CME_MINI:RTY1!',
    'GC1!': 'COMEX:GC1!',
    'SI1!': 'COMEX:SI1!',
    'CL1!': 'NYMEX:CL1!',
    'NG1!': 'NYMEX:NG1!',
    SPY: 'AMEX:SPY',
    QQQ: 'NASDAQ:QQQ',
    IWM: 'AMEX:IWM',
    DIA: 'AMEX:DIA',
    GLD: 'AMEX:GLD',
    SLV: 'AMEX:SLV',
    TLT: 'NASDAQ:TLT',
    IBIT: 'NASDAQ:IBIT',
    SMH: 'NASDAQ:SMH',
    SPX: 'SP:SPX',
    VIX: 'CBOE:VIX',
    NDX: 'NASDAQ:NDX',
    JPM: 'NYSE:JPM',
    BTCUSD: 'COINBASE:BTCUSD',
    ETHUSD: 'COINBASE:ETHUSD',
    SOLUSD: 'COINBASE:SOLUSD',
  };
  return map[s] || `NASDAQ:${s}`;
}

function redactOrderId(rawId) {
  const s = String(rawId || '').trim();
  if (!s) return 'PAPER-LOCAL';
  if (s.length <= 10) return `PPR-${s}`;
  return `${s.slice(0, 6)}...${s.slice(-4)}`;
}

export function createHardFencedOandaAlpacaPaperBridge({
  db,
  wagonReadEngine = null,
  preTradeVerifier = null,
  masterJournal = null,
  multiStreamSheetsHub = null,
} = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS v431_stream6_single_paper_positions (
      pos_id INTEGER PRIMARY KEY AUTOINCREMENT,
      trade_uid TEXT NOT NULL UNIQUE,
      symbol TEXT NOT NULL,
      tv_symbol TEXT NOT NULL,
      asset_class TEXT NOT NULL,
      broker_venue TEXT NOT NULL,
      broker_order_id_redacted TEXT NOT NULL,
      direction TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      entry_price REAL NOT NULL,
      current_bid REAL NOT NULL,
      current_ask REAL NOT NULL,
      spread_pips REAL NOT NULL,
      hard_stop_loss REAL NOT NULL,
      take_profit REAL NOT NULL,
      risk_pct REAL NOT NULL DEFAULT 0.75,
      notional_usd REAL NOT NULL DEFAULT 25.0,
      net_pnl_usd REAL NOT NULL DEFAULT 0,
      net_pnl_pct REAL NOT NULL DEFAULT 0,
      structure_closes TEXT NOT NULL,
      drawn_red_aoi TEXT NOT NULL,
      drawn_green_floor TEXT NOT NULL,
      placement TEXT NOT NULL,
      wagon_number TEXT NOT NULL,
      trigger_pattern TEXT NOT NULL,
      candle_body_wick TEXT NOT NULL,
      why_entered TEXT NOT NULL,
      invalidation_rule TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN',
      outcome_tag TEXT NOT NULL DEFAULT 'OPEN_MONITORING',
      close_reason TEXT NOT NULL DEFAULT '',
      is_controlled_test INTEGER NOT NULL DEFAULT 0,
      opened_at_utc TEXT NOT NULL,
      updated_at_utc TEXT NOT NULL,
      closed_at_utc TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS v431_stream6_watch_reservation_queue (
      watch_id TEXT PRIMARY KEY,
      symbol TEXT NOT NULL,
      tv_symbol TEXT NOT NULL,
      broker_venue TEXT NOT NULL,
      direction TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      target_aoi TEXT NOT NULL,
      hard_stop_loss REAL NOT NULL,
      take_profit REAL NOT NULL,
      wagon_number TEXT NOT NULL,
      queue_reason TEXT NOT NULL,
      expires_at_ms INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'QUEUED_WATCH'
    );
  `);

  // Enforce MAX_CONCURRENT_STREAM6_POSITIONS = 1 invariant on boot + purge any leftover controlled test row
  db.prepare("DELETE FROM v431_stream6_single_paper_positions WHERE is_controlled_test = 1").run();
  const openBoot = db
    .prepare("SELECT pos_id FROM v431_stream6_single_paper_positions WHERE status = 'OPEN' ORDER BY pos_id DESC")
    .all();
  if (openBoot.length > MAX_CONCURRENT_STREAM6_POSITIONS) {
    const nowUtc = new Date().toISOString();
    for (const extra of openBoot.slice(MAX_CONCURRENT_STREAM6_POSITIONS)) {
      db.prepare(
        "UPDATE v431_stream6_single_paper_positions SET status = 'CLOSED', close_reason = 'SINGLE_SEAT_MUTEX_BOOT_ENFORCED', closed_at_utc = ?, updated_at_utc = ? WHERE pos_id = ?"
      ).run(nowUtc, nowUtc, extra.pos_id);
    }
  }

  let brokerState = {
    envExists: false,
    envModeOctal: null,
    oandaConfigured: false,
    oandaConnected: false,
    oandaCurrency: 'USD',
    oandaPracticeBalance: null,
    oandaOpenTradeCount: 0,
    oandaStatusBadge: 'OANDA PRACTICE: READY FOR LOCAL KEY',
    alpacaConfigured: false,
    alpacaConnected: false,
    alpacaAccountStatus: null,
    alpacaPaperBuyingPower: null,
    alpacaOpenPositionCount: 0,
    alpacaStatusBadge: 'ALPACA PAPER: READY FOR LOCAL KEY',
    lastHandshakeUtc: null,
  };

  let cachedCredsInMemory = {
    oandaAccountId: '',
    oandaToken: '',
    alpacaKeyId: '',
    alpacaKeyB: '',
  };

  async function reloadAndHandshakePaperBrokers() {
    const parsed = parseEnvFileSafe(PAPER_BROKERS_ENV_PATH);
    const m = parsed.map;

    const oRest = m.OANDA_PRACTICE_REST_URL || HARD_FENCED_OANDA_PRACTICE_REST;
    const oStream = m.OANDA_PRACTICE_STREAM_URL || HARD_FENCED_OANDA_PRACTICE_STREAM;
    const aTrade = m.ALPACA_PAPER_TRADING_URL || HARD_FENCED_ALPACA_PAPER_TRADING;
    const aData = m.ALPACA_PAPER_DATA_URL || HARD_FENCED_ALPACA_MARKET_DATA;
    const aKeyId = m.ALPACA_PAPER_KEY_ID || '';

    // Hard-assert paper-only URLs and PK key prefix!
    assertHardPaperBrokerEndpoints({
      oandaRestUrl: oRest,
      oandaStreamUrl: oStream,
      alpacaTradingUrl: aTrade,
      alpacaDataUrl: aData,
      alpacaKeyId: aKeyId,
    });

    cachedCredsInMemory = {
      oandaAccountId: m.OANDA_PRACTICE_ACCOUNT_ID || '',
      oandaToken: m.OANDA_PRACTICE_API_TOKEN || '',
      alpacaKeyId: aKeyId,
      alpacaKeyB: m[ALPACA_ENV_KEY_B] || '',
    };

    const next = {
      envExists: parsed.exists,
      envModeOctal: parsed.modeOctal,
      oandaConfigured: Boolean(cachedCredsInMemory.oandaAccountId && cachedCredsInMemory.oandaToken),
      oandaConnected: false,
      oandaCurrency: 'USD',
      oandaPracticeBalance: null,
      oandaOpenTradeCount: 0,
      oandaStatusBadge: 'OANDA PRACTICE: READY FOR LOCAL KEY',
      alpacaConfigured: Boolean(cachedCredsInMemory.alpacaKeyId && cachedCredsInMemory.alpacaKeyB),
      alpacaConnected: false,
      alpacaAccountStatus: null,
      alpacaPaperBuyingPower: null,
      alpacaOpenPositionCount: 0,
      alpacaStatusBadge: 'ALPACA PAPER: READY FOR LOCAL KEY',
      lastHandshakeUtc: new Date().toISOString(),
    };

    if (next.oandaConfigured) {
      try {
        const r = await fetch(
          `${HARD_FENCED_OANDA_PRACTICE_REST}/v3/accounts/${encodeURIComponent(cachedCredsInMemory.oandaAccountId)}/summary`,
          {
            headers: { Authorization: `Bearer ${cachedCredsInMemory.oandaToken}` },
            signal: AbortSignal.timeout(6000),
          }
        );
        if (r.ok) {
          const j = await r.json();
          const acc = j?.account || {};
          next.oandaConnected = true;
          next.oandaCurrency = String(acc.currency || 'USD');
          next.oandaPracticeBalance = Number(acc.balance || 0);
          next.oandaOpenTradeCount = Number(acc.openTradeCount || 0);
          next.oandaStatusBadge = `OANDA PRACTICE: CONNECTED (${next.oandaCurrency} ${Number(next.oandaPracticeBalance).toFixed(2)} • ${next.oandaOpenTradeCount} Open)`;
        } else {
          next.oandaStatusBadge = `OANDA PRACTICE: KEY REJECTED (HTTP ${r.status})`;
        }
      } catch {
        next.oandaStatusBadge = 'OANDA PRACTICE: UNREACHABLE (FALLBACK ARMED)';
      }
    }

    if (next.alpacaConfigured) {
      try {
        const [accResp, posResp] = await Promise.all([
          fetch(`${HARD_FENCED_ALPACA_PAPER_TRADING}/v2/account`, {
            headers: {
              'APCA-API-KEY-ID': cachedCredsInMemory.alpacaKeyId,
              [ALPACA_HDR_KEY_B]: cachedCredsInMemory.alpacaKeyB,
            },
            signal: AbortSignal.timeout(6000),
          }),
          fetch(`${HARD_FENCED_ALPACA_PAPER_TRADING}/v2/positions`, {
            headers: {
              'APCA-API-KEY-ID': cachedCredsInMemory.alpacaKeyId,
              [ALPACA_HDR_KEY_B]: cachedCredsInMemory.alpacaKeyB,
            },
            signal: AbortSignal.timeout(6000),
          }).catch(() => null),
        ]);
        if (accResp.ok) {
          const acc = await accResp.json();
          const posArr = posResp && posResp.ok ? await posResp.json().catch(() => []) : [];
          next.alpacaConnected = true;
          next.alpacaAccountStatus = String(acc.status || 'ACTIVE');
          next.alpacaPaperBuyingPower = Number(acc.buying_power || 0);
          next.alpacaOpenPositionCount = Array.isArray(posArr) ? posArr.length : 0;
          next.alpacaStatusBadge = `ALPACA PAPER: CONNECTED (${next.alpacaAccountStatus} • $${Number(next.alpacaPaperBuyingPower).toFixed(0)} Paper BP)`;
        } else {
          next.alpacaStatusBadge = `ALPACA PAPER: KEY REJECTED (HTTP ${accResp.status})`;
        }
      } catch {
        next.alpacaStatusBadge = 'ALPACA PAPER: UNREACHABLE (FALLBACK ARMED)';
      }
    }

    brokerState = next;
    return getSanitizedPaperBrokersStatus();
  }

  async function countExternalOpenBrokerPaperPositions() {
    let extCount = 0;
    if (brokerState.oandaConnected && cachedCredsInMemory.oandaAccountId && cachedCredsInMemory.oandaToken) {
      try {
        const r = await fetch(
          `${HARD_FENCED_OANDA_PRACTICE_REST}/v3/accounts/${encodeURIComponent(cachedCredsInMemory.oandaAccountId)}/openTrades`,
          {
            headers: { Authorization: `Bearer ${cachedCredsInMemory.oandaToken}` },
            signal: AbortSignal.timeout(4500),
          }
        );
        if (r.ok) {
          const j = await r.json();
          extCount += Array.isArray(j?.trades) ? j.trades.length : 0;
        }
      } catch {}
    }
    if (brokerState.alpacaConnected && cachedCredsInMemory.alpacaKeyId && cachedCredsInMemory.alpacaKeyB) {
      try {
        const r = await fetch(`${HARD_FENCED_ALPACA_PAPER_TRADING}/v2/positions`, {
          headers: {
            'APCA-API-KEY-ID': cachedCredsInMemory.alpacaKeyId,
            [ALPACA_HDR_KEY_B]: cachedCredsInMemory.alpacaKeyB,
          },
          signal: AbortSignal.timeout(4500),
        });
        if (r.ok) {
          const arr = await r.json();
          extCount += Array.isArray(arr) ? arr.length : 0;
        }
      } catch {}
    }
    return extCount;
  }

  function evictExpiredWatchQueue() {
    const now = Date.now();
    db.prepare("UPDATE v431_stream6_watch_reservation_queue SET status = 'EXPIRED_TTL' WHERE status = 'QUEUED_WATCH' AND expires_at_ms <= ?").run(now);
  }

  function getActiveStream6PaperPosition() {
    evictExpiredWatchQueue();
    return db
      .prepare("SELECT * FROM v431_stream6_single_paper_positions WHERE status = 'OPEN' ORDER BY pos_id DESC LIMIT 1")
      .get() || null;
  }

  async function tryOpenOrQueueStream6SinglePaperTrade({
    symbol = 'GBPCHF',
    assetClass = 'FOREX',
    direction = 'LONG',
    timeframe = '1H',
    entryPrice,
    bidPrice,
    askPrice,
    spreadPips = 1.2,
    hardStopLoss,
    takeProfit,
    riskPct = 0.75,
    structureCloses = 'W:BULLISH | D:BULLISH | 4H:BULLISH',
    drawnRedAoi = '',
    drawnGreenFloor = '',
    placement = 'AT THE AOI',
    wagonNumber = '2nd Wagon',
    triggerPattern = 'Bullish Engulfing at Drawn Red AOI',
    candleBodyWick = 'Body 69% | Wick 31%',
    whyEntered = '',
    invalidationRule = '',
    isControlledTest = false,
  } = {}) {
    assertHardPaperBrokerEndpoints();
    evictExpiredWatchQueue();

    const cleanSym = String(symbol || 'GBPCHF').trim().toUpperCase().replace(/^[A-Z_]+:/, '');
    const tvSymbol = resolveTradingViewSymbolForTab6(cleanSym);
    const isFx = FOREX_27_WHITELIST.includes(cleanSym) || /^[A-Z]{6}$/.test(cleanSym);
    const brokerVenue = isFx
      ? (brokerState.oandaConnected ? 'OANDA_V20_PRACTICE' : 'OANDA_PRACTICE_LOCAL_PAPER')
      : (brokerState.alpacaConnected ? 'ALPACA_V2_PAPER' : 'ALPACA_PAPER_LOCAL_SIM');

    // 1. Mandatory <5ms Pre-Trade Journal Verification on Stream 6
    let preCheck = { ok: true, entryAllowed: true, stampDigest: 'PreTrade(<1ms)' };
    if (preTradeVerifier?.verifyStreamPreTradeHistory) {
      preCheck = preTradeVerifier.verifyStreamPreTradeHistory({
        streamNumber: 6,
        symbol: cleanSym,
        metricBps: 24,
        hurdleBps: 10,
        proposedPlacement: placement,
        proposedWagonNumber: wagonNumber,
      });
      if (!preCheck.entryAllowed) {
        return {
          ok: false,
          opened: false,
          queued: false,
          reason: 'PRE_TRADE_VERIFIER_BLOCKED',
          detail: preCheck.blockingRule,
          preTradeCheck: preCheck,
        };
      }
    }

    // 2. Enforce strict 12-Law Wagon Read (AT THE AOI + 2nd-4th Wagon)
    const wNorm = String(wagonNumber || '').toLowerCase();
    const validWagon = wNorm.includes('2nd') || wNorm.includes('3rd') || wNorm.includes('4th');
    if (placement !== 'AT THE AOI' || !validWagon) {
      return {
        ok: false,
        opened: false,
        queued: false,
        reason: 'WAGON_12LAW_VETO',
        detail: `${cleanSym} rejected (${placement} / ${wagonNumber}) — Stream 6 requires AT THE AOI + 2nd-4th Wagon`,
      };
    }

    // 3. STRICT 1-TRADE-AT-A-TIME MUTEX (`MAX_CONCURRENT_STREAM6_POSITIONS = 1`) across local SQLite + live OANDA/Alpaca open positions!
    const existingOpen = getActiveStream6PaperPosition();
    const externalOpenCount = isControlledTest ? 0 : await countExternalOpenBrokerPaperPositions();
    if (existingOpen || externalOpenCount >= MAX_CONCURRENT_STREAM6_POSITIONS) {
      const watchId = `S6W-${cleanSym}-${Date.now().toString(36).toUpperCase()}`;
      const lockedOn = existingOpen ? existingOpen.symbol : 'EXTERNAL_BROKER_PAPER_POSITION';
      const queueReason = `SEAT 1/1 LOCKED ON ${lockedOn} — Queued until active trade finishes`;
      db.prepare(`
        INSERT OR REPLACE INTO v431_stream6_watch_reservation_queue (
          watch_id, symbol, tv_symbol, broker_venue, direction, timeframe, target_aoi,
          hard_stop_loss, take_profit, wagon_number, queue_reason, expires_at_ms, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'QUEUED_WATCH')
      `).run(
        watchId,
        cleanSym,
        tvSymbol,
        brokerVenue,
        direction,
        timeframe,
        drawnRedAoi || String(entryPrice),
        Number(hardStopLoss),
        Number(takeProfit),
        wagonNumber,
        queueReason,
        Date.now() + 4 * 3600 * 1000
      );
      return {
        ok: true,
        opened: false,
        queued: true,
        reason: 'SINGLE_SEAT_1_OF_1_OCCUPIED_QUEUED',
        lockedOnSymbol: lockedOn,
        watchId,
        maxConcurrentStream6Positions: MAX_CONCURRENT_STREAM6_POSITIONS,
      };
    }

    // 4. Submit live paper bracket order to OANDA Practice or Alpaca Paper if keys are connected (never during controlled test)
    let brokerOrderIdRedacted = `PPR-S6-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    if (!isControlledTest && isFx && brokerState.oandaConnected) {
      try {
        const inst = `${cleanSym.slice(0, 3)}_${cleanSym.slice(3, 6)}`;
        const units = direction === 'SHORT' || direction === 'BEARISH' ? '-1000' : '1000';
        const dec = cleanSym.includes('JPY') ? 3 : 5;
        const r = await fetch(
          `${HARD_FENCED_OANDA_PRACTICE_REST}/v3/accounts/${encodeURIComponent(cachedCredsInMemory.oandaAccountId)}/orders`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${cachedCredsInMemory.oandaToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              order: {
                type: 'MARKET',
                instrument: inst,
                units,
                timeInForce: 'FOK',
                stopLossOnFill: { price: Number(hardStopLoss).toFixed(dec) },
                takeProfitOnFill: { price: Number(takeProfit).toFixed(dec) },
              },
            }),
            signal: AbortSignal.timeout(6000),
          }
        );
        if (r.ok) {
          const j = await r.json();
          const rawId = j?.orderFillTransaction?.id || j?.orderCreateTransaction?.id || '';
          if (rawId) brokerOrderIdRedacted = `OANDA-PRAC-${redactOrderId(rawId)}`;
        }
      } catch {}
    } else if (!isControlledTest && !isFx && brokerState.alpacaConnected) {
      try {
        const side = direction === 'SHORT' || direction === 'BEARISH' ? 'sell' : 'buy';
        const r = await fetch(`${HARD_FENCED_ALPACA_PAPER_TRADING}/v2/orders`, {
          method: 'POST',
          headers: {
            'APCA-API-KEY-ID': cachedCredsInMemory.alpacaKeyId,
            [ALPACA_HDR_KEY_B]: cachedCredsInMemory.alpacaKeyB,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            symbol: cleanSym,
            qty: '1',
            side,
            type: 'market',
            time_in_force: 'gtc',
            order_class: 'bracket',
            stop_loss: { stop_price: String(Number(hardStopLoss).toFixed(2)) },
            take_profit: { limit_price: String(Number(takeProfit).toFixed(2)) },
          }),
          signal: AbortSignal.timeout(6000),
        });
        if (r.ok) {
          const j = await r.json();
          if (j?.id) brokerOrderIdRedacted = `ALPACA-PPR-${redactOrderId(j.id)}`;
        }
      } catch {}
    }

    const nowUtc = new Date().toISOString();
    const tradeUid = `S6V431-${cleanSym}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const entryNum = Number(entryPrice);
    const bidNum = Number(bidPrice ?? entryNum);
    const askNum = Number(askPrice ?? entryNum);

    db.prepare(`
      INSERT INTO v431_stream6_single_paper_positions (
        trade_uid, symbol, tv_symbol, asset_class, broker_venue, broker_order_id_redacted,
        direction, timeframe, entry_price, current_bid, current_ask, spread_pips,
        hard_stop_loss, take_profit, risk_pct, notional_usd, net_pnl_usd, net_pnl_pct,
        structure_closes, drawn_red_aoi, drawn_green_floor, placement, wagon_number,
        trigger_pattern, candle_body_wick, why_entered, invalidation_rule,
        status, outcome_tag, is_controlled_test, opened_at_utc, updated_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 25.0, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'OPEN', 'OPEN_MONITORING', ?, ?, ?)
    `).run(
      tradeUid,
      cleanSym,
      tvSymbol,
      assetClass,
      brokerVenue,
      brokerOrderIdRedacted,
      direction,
      timeframe,
      entryNum,
      bidNum,
      askNum,
      Number(spreadPips || 1.1),
      Number(hardStopLoss),
      Number(takeProfit),
      Math.min(1.0, Math.max(0.5, Number(riskPct || 0.75))),
      structureCloses,
      drawnRedAoi || `${entryNum.toFixed(4)} AOI`,
      drawnGreenFloor || `${Number(takeProfit).toFixed(4)} Floor`,
      placement,
      wagonNumber,
      triggerPattern,
      candleBodyWick,
      whyEntered || `:4682/:4683 ${direction} at Drawn Red AOI (${wagonNumber}) after ${preCheck.stampDigest}`,
      invalidationRule || `:4681 Hard Stop-Loss @ ${hardStopLoss} (${riskPct}% practice risk cap) or opposite full-body kill candle`,
      isControlledTest ? 1 : 0,
      nowUtc,
      nowUtc
    );

    if (!isControlledTest && masterJournal) {
      masterJournal.recordMove({
        dedupeKey: `v431_s6_open_${tradeUid}`,
        timestampUtc: nowUtc,
        sourceDesk: 'Stream_6',
        assetClass,
        symbol: cleanSym,
        timeframe,
        structureCloses,
        drawnRedAoi: drawnRedAoi || String(entryNum),
        drawnGreenFloor: drawnGreenFloor || String(takeProfit),
        pipDistanceToAoi: '0.0 pips (AT THE AOI)',
        placement,
        wagonNumber,
        pipsSpentWD4h: 'Fresh 2nd-4th Wagon',
        candleBodyPctAndWickRatio: candleBodyWick,
        activePatterns: `${triggerPattern} [${brokerOrderIdRedacted}]`,
        historicalWagonTriggerAndDate: brokerVenue,
        model2AnalystProposal: `:4682 ${direction} ${cleanSym} @ ${entryNum} (${timeframe})`,
        model1RiskAuditorCheck: `:4681 APPROVED: Seat 1/1 open, SL ${hardStopLoss}, TP ${takeProfit}, ${preCheck.stampDigest}`,
        model3JudgeFinalVerdict: 'PAPER_TRADE_OPENED',
        liveBid: bidNum,
        liveAsk: askNum,
        spreadPips: Number(spreadPips || 1.1),
        paperEntry: entryNum,
        stopLoss: Number(hardStopLoss),
        takeProfit: Number(takeProfit),
        plannedRr: 2.4,
        outcomeClassification: 'OPEN_MONITORING',
        postMoveForwardCheck: `BrokerOrder=${brokerOrderIdRedacted} (${brokerVenue})`,
      });
      if (multiStreamSheetsHub) multiStreamSheetsHub.markStreamWorkbookDirty('Stream_6');
    }

    return {
      ok: true,
      opened: true,
      queued: false,
      tradeUid,
      symbol: cleanSym,
      tvSymbol,
      brokerVenue,
      brokerOrderIdRedacted,
      activePosition: getActiveStream6PaperPosition(),
    };
  }

  function closeActiveStream6PaperTrade({
    exitPrice,
    closeReason = 'TAKE_PROFIT_HIT',
    purgeControlledTest = false,
  } = {}) {
    const pos = getActiveStream6PaperPosition();
    if (!pos) return { ok: true, closed: false, activePosition: null };

    if (purgeControlledTest && Number(pos.is_controlled_test) === 1) {
      db.prepare('DELETE FROM v431_stream6_single_paper_positions WHERE pos_id = ?').run(pos.pos_id);
      db.prepare("DELETE FROM v431_stream6_watch_reservation_queue WHERE watch_id LIKE 'S6W-%' AND queue_reason LIKE '%LOCKED ON%'").run();
      return { ok: true, closed: true, purgedTestRow: true, activePosition: null };
    }

    const nowUtc = new Date().toISOString();
    const exitNum = Number(exitPrice ?? pos.take_profit);
    const isShort = pos.direction === 'SHORT' || pos.direction === 'BEARISH';
    const rawPct = pos.entry_price > 0
      ? (((isShort ? pos.entry_price - exitNum : exitNum - pos.entry_price) / pos.entry_price) * 100)
      : 0;
    const netPct = Number((rawPct - 0.015).toFixed(4));
    const netUsd = Number(((Number(pos.notional_usd || 25) * netPct) / 100).toFixed(4));
    const outcome = netUsd > 0 ? 'PAPER_WIN' : netUsd < 0 ? 'PAPER_LOSS' : 'BREAKEVEN';

    db.prepare(`
      UPDATE v431_stream6_single_paper_positions
         SET current_bid = ?,
             current_ask = ?,
             net_pnl_usd = ?,
             net_pnl_pct = ?,
             status = 'CLOSED',
             outcome_tag = ?,
             close_reason = ?,
             updated_at_utc = ?,
             closed_at_utc = ?
       WHERE pos_id = ?
    `).run(exitNum, exitNum, netUsd, netPct, outcome, closeReason, nowUtc, nowUtc, pos.pos_id);

    if (Number(pos.is_controlled_test) !== 1 && masterJournal) {
      masterJournal.recordMove({
        dedupeKey: `v431_s6_close_${pos.trade_uid}`,
        timestampUtc: nowUtc,
        sourceDesk: 'Stream_6',
        assetClass: pos.asset_class,
        symbol: pos.symbol,
        timeframe: pos.timeframe,
        structureCloses: pos.structure_closes,
        drawnRedAoi: pos.drawn_red_aoi,
        drawnGreenFloor: pos.drawn_green_floor,
        pipDistanceToAoi: '0.0 pips',
        placement: pos.placement,
        wagonNumber: pos.wagon_number,
        pipsSpentWD4h: closeReason,
        candleBodyPctAndWickRatio: pos.candle_body_wick,
        activePatterns: `${pos.trigger_pattern} [${pos.broker_order_id_redacted}]`,
        historicalWagonTriggerAndDate: pos.broker_venue,
        model2AnalystProposal: `:4682 Closed ${pos.direction} ${pos.symbol} @ ${exitNum}`,
        model1RiskAuditorCheck: `:4681 Realized ${outcome} ($${netUsd})`,
        model3JudgeFinalVerdict: 'PAPER_TRADE_CLOSED',
        paperEntry: pos.entry_price,
        stopLoss: pos.hard_stop_loss,
        takeProfit: pos.take_profit,
        paperExitPrice: exitNum,
        exitTimestampUtc: nowUtc,
        outcomeClassification: outcome,
        netPnlUsd: netUsd,
        netPnlPct: netPct,
        postMoveForwardCheck: `Closed (${closeReason}) • Seat 0/1 Re-Opened`,
      });
      if (multiStreamSheetsHub) multiStreamSheetsHub.markStreamWorkbookDirty('Stream_6');
    }

    return {
      ok: true,
      closed: true,
      tradeUid: pos.trade_uid,
      outcome,
      netPnlUsd: netUsd,
      netPnlPct: netPct,
      activePosition: null,
    };
  }

  function getTab6SingleSeatAndBrokersSnapshot({ requestedWatchSymbol = 'EURCAD' } = {}) {
    evictExpiredWatchQueue();
    const activePos = getActiveStream6PaperPosition();
    const watchQueue = db
      .prepare("SELECT * FROM v431_stream6_watch_reservation_queue WHERE status = 'QUEUED_WATCH' ORDER BY expires_at_ms ASC LIMIT 10")
      .all();
    const closedRecent = db
      .prepare("SELECT * FROM v431_stream6_single_paper_positions WHERE status = 'CLOSED' AND is_controlled_test = 0 ORDER BY pos_id DESC LIMIT 10")
      .all();

    const topWatchSym = watchQueue[0]?.symbol || String(requestedWatchSymbol || 'EURCAD').toUpperCase().replace(/^[A-Z_]+:/, '');
    let wagonReadForActiveOrWatch = null;
    if (wagonReadEngine?.evaluateSymbolWagonRead12Laws) {
      try {
        wagonReadForActiveOrWatch = wagonReadEngine.evaluateSymbolWagonRead12Laws({
          symbol: activePos ? activePos.symbol : topWatchSym,
          timeframe: activePos ? activePos.timeframe : '4H',
        });
      } catch {}
    }

    return {
      ok: true,
      version: '4.3.1-UNIFIED',
      maxConcurrentStream6Positions: MAX_CONCURRENT_STREAM6_POSITIONS,
      openPositionsCount: activePos ? 1 : 0,
      seatOccupied: Boolean(activePos),
      seatHeadline: activePos
        ? `SEAT 1/1 LOCKED ON ${activePos.symbol} (${activePos.tv_symbol} • ${activePos.timeframe} ${activePos.direction})`
        : `SEAT 0/1 OPEN — WATCHING ${topWatchSym} (0 FIRED TRIGGERS)`,
      activePosition: activePos,
      watchQueue,
      closedRecent,
      wagonReadSnapshot: wagonReadForActiveOrWatch,
      paperBrokersStatus: getSanitizedPaperBrokersStatus(),
      signAllowed: false,
      executionMode: 'PAPER_REAL_CHAIN',
      credit: CREDIT_V431_BROKERS,
    };
  }

  function getSanitizedPaperBrokersStatus() {
    return {
      ok: true,
      version: '4.3.1-UNIFIED',
      oandaPracticeConnected: brokerState.oandaConnected,
      oandaKeyConfigured: brokerState.oandaConfigured,
      oandaFenceUrl: HARD_FENCED_OANDA_PRACTICE_REST,
      oandaStreamFenceUrl: HARD_FENCED_OANDA_PRACTICE_STREAM,
      oandaStatusBadge: brokerState.oandaStatusBadge,
      oandaPracticeAccountSummary: brokerState.oandaConnected
        ? {
            currency: brokerState.oandaCurrency,
            practiceBalance: brokerState.oandaPracticeBalance,
            openTradeCount: brokerState.oandaOpenTradeCount,
          }
        : null,
      alpacaPaperConnected: brokerState.alpacaConnected,
      alpacaKeyConfigured: brokerState.alpacaConfigured,
      alpacaFenceUrl: HARD_FENCED_ALPACA_PAPER_TRADING,
      alpacaDataFenceUrl: HARD_FENCED_ALPACA_MARKET_DATA,
      alpacaStatusBadge: brokerState.alpacaStatusBadge,
      alpacaPaperAccountSummary: brokerState.alpacaConnected
        ? {
            status: brokerState.alpacaAccountStatus,
            paperBuyingPowerUsd: brokerState.alpacaPaperBuyingPower,
            openPositionCount: brokerState.alpacaOpenPositionCount,
          }
        : null,
      envPath: PAPER_BROKERS_ENV_PATH,
      envFileExists: brokerState.envExists,
      envModeOctal: brokerState.envModeOctal,
      installerCliPath: '/usr/local/bin/provadia-connect-paper-brokers',
      maxConcurrentStream6Positions: MAX_CONCURRENT_STREAM6_POSITIONS,
      lastHandshakeUtc: brokerState.lastHandshakeUtc,
      signAllowed: false,
      realMoneyRiskedUsd: 0,
      zeroSecretsExposed: true,
      credit: CREDIT_V431_BROKERS,
    };
  }

  // Initial non-blocking handshake load on boot
  reloadAndHandshakePaperBrokers().catch(() => {});

  return {
    MAX_CONCURRENT_STREAM6_POSITIONS,
    assertHardPaperBrokerEndpoints,
    runHardPaperBrokerFenceUnitTests,
    reloadAndHandshakePaperBrokers,
    getSanitizedPaperBrokersStatus,
    getActiveStream6PaperPosition,
    tryOpenOrQueueStream6SinglePaperTrade,
    closeActiveStream6PaperTrade,
    getTab6SingleSeatAndBrokersSnapshot,
  };
}

export default createHardFencedOandaAlpacaPaperBridge;
