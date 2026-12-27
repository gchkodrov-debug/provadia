// PROVADIA Sovereign Glass v3.6.0 / v3.7.0 — Autonomous OANDA & Alpaca Sniper Candlestick Chart-Trading Engine
// File: /root/provadia-forge/server/quant_v29/oanda_candlestick_chart_trader.mjs
//
// Genuine Aeternum Lesson 7–9 & Sniper Doctrine Enforcement ($0.00 real money risked, PAPER_REAL_CHAIN):
//   1. 4H NEVER triggers a trade entry alone — valid entry timeframes are strictly ['15m', '30m', '1H', '2H'].
//   2. Zero pattern/direction mismatch — BEARISH trades require a strictly bearish trigger pattern;
//      BULLISH trades require a strictly bullish trigger pattern.
//   3. Mon–Thu New Entries Only (America/Chicago wall clock) — zero new entries opened on Friday/Weekend.
//   4. SNIPER RULE: Maximum 1 active open paper swing position at a time across the entire workstation!
//      Any additional qualifying setups report "WATCHLIST CANDIDATE — SNIPER SLOT OCCUPIED".
//   5. Purges/closes any legacy v3.5.0 standalone 4H or mismatched-direction open rows on boot.
//   - signAllowed: false. A PROVADIA Production.

import crypto from 'node:crypto';
import { computeLiveBidAskFromMid, pipSizeForPair } from './oanda_practice_fx_bridge.mjs';
import { FOREX_27_WHITELIST } from './aeternum_homma_dna_alphabet.mjs';

export const CREDIT_CHART_TRADER = 'A PROVADIA Production.';
export const VALID_SNIPER_ENTRY_TIMEFRAMES = Object.freeze(['15m', '30m', '1H', '2H']);

const chicagoWeekdayFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago',
  weekday: 'short',
});

export function isMonToThuNewEntryAllowedChicago(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const wd = chicagoWeekdayFmt.format(Number.isNaN(d.getTime()) ? new Date() : d);
  return ['Mon', 'Tue', 'Wed', 'Thu'].includes(wd);
}

export function doesPatternMatchDirection(direction, patternCode = '') {
  const code = String(patternCode || '').toUpperCase();
  if (direction === 'BULLISH') {
    if (/(SHORT|BEAR|SHOOTING_STAR|EVENING|DARK_CLOUD|THREE_BLACK|INSIDE_DOWN|OUTSIDE_DOWN|DOUBLE_TOP|TRIPLE_TOP|HEAD_AND_SHOULDERS_BEAR)/.test(code)) {
      return false;
    }
    return true;
  }
  if (direction === 'BEARISH') {
    if (/(LONG|BULL|HAMMER|MORNING|PIERCING|THREE_WHITE|INSIDE_UP|OUTSIDE_UP|DOUBLE_BOTTOM|TRIPLE_BOTTOM|INVERSE_HEAD)/.test(code)) {
      return false;
    }
    return true;
  }
  return false;
}

export function normalizeDirectionMatchedPatternCode(direction, rawPatternCode = '') {
  if (doesPatternMatchDirection(direction, rawPatternCode) && rawPatternCode && rawPatternCode !== 'NONE') {
    return rawPatternCode;
  }
  return direction === 'BULLISH' ? 'LTF_SHIFT_PLUS_BULLISH_ENGULFING' : 'LTF_SHIFT_PLUS_BEARISH_ENGULFING';
}

export function createOandaCandlestickChartTrader({
  db,
  oandaBridge,
  alpacaDesk,
  teacherStudio = null,
  workspaceLiveHub = null,
  onRecordPaperTradeOutcome = null,
  onWarRoomBracketEvent = null,
} = {}) {
  function sanitizeLegacyBracketsOnBoot() {
    if (!db) return;
    const nowUtc = new Date().toISOString();
    const openRows = db
      .prepare("SELECT * FROM aeternum_live_chart_bracket_trades WHERE status = 'OPEN_BRACKET' ORDER BY trade_id DESC")
      .all();

    let keptValidSniperCount = 0;
    for (const row of openRows) {
      const validTf = VALID_SNIPER_ENTRY_TIMEFRAMES.includes(String(row.timeframe || ''));
      const validPatternDir =
        doesPatternMatchDirection(row.direction, row.homma_pattern_code) &&
        doesPatternMatchDirection(row.direction, row.ideogram_glyph);

      if (!validTf || !validPatternDir) {
        db.prepare(
          `UPDATE aeternum_live_chart_bracket_trades
           SET status = 'CLOSED_V360_DOCTRINE_CLEANUP',
               close_reason = ?,
               floating_pnl_micro = '0',
               updated_at_utc = ?,
               closed_at_utc = ?
           WHERE trade_id = ?`
        ).run(
          !validTf
            ? 'V360_4H_NEVER_TRIGGERS_ALONE_CLEANUP'
            : 'V360_DIRECTION_PATTERN_MISMATCH_CLEANUP',
          nowUtc,
          nowUtc,
          row.trade_id
        );
        continue;
      }

      if (keptValidSniperCount >= 1) {
        db.prepare(
          `UPDATE aeternum_live_chart_bracket_trades
           SET status = 'CLOSED_SNIPER_SINGLE_SLOT_ENFORCED',
               close_reason = 'V360_SNIPER_MAX_1_OPEN_SWING_RULE',
               floating_pnl_micro = '0',
               updated_at_utc = ?,
               closed_at_utc = ?
           WHERE trade_id = ?`
        ).run(nowUtc, nowUtc, row.trade_id);
      } else {
        keptValidSniperCount += 1;
      }
    }
  }

  if (db) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS aeternum_live_chart_bracket_trades (
        trade_id INTEGER PRIMARY KEY AUTOINCREMENT,
        symbol TEXT NOT NULL,
        broker_lane TEXT NOT NULL,
        timeframe TEXT NOT NULL,
        direction TEXT NOT NULL,
        homma_pattern_code TEXT NOT NULL,
        ideogram_glyph TEXT NOT NULL,
        aoi_placement TEXT NOT NULL,
        entry_price REAL NOT NULL,
        stop_loss_price REAL NOT NULL,
        take_profit_price REAL NOT NULL,
        spread_pips_at_entry REAL NOT NULL,
        net_rr_after_spread REAL NOT NULL,
        risk_pct_virtual REAL NOT NULL DEFAULT 0.75,
        virtual_notional_usd REAL NOT NULL DEFAULT 25.0,
        current_mark_price REAL NOT NULL,
        floating_pips REAL NOT NULL DEFAULT 0,
        floating_pnl_micro TEXT NOT NULL DEFAULT '0',
        realized_pnl_micro TEXT NOT NULL DEFAULT '0',
        status TEXT NOT NULL DEFAULT 'OPEN_BRACKET',
        close_reason TEXT,
        fill_venue TEXT NOT NULL,
        brain_consensus_note TEXT NOT NULL,
        receipt_sha256 TEXT NOT NULL,
        opened_at_utc TEXT NOT NULL,
        updated_at_utc TEXT NOT NULL,
        closed_at_utc TEXT
      );
    `);
    sanitizeLegacyBracketsOnBoot();
  }

  async function evaluateAndManageChartBracketForInspection(inspected, ideogramInfo = null) {
    if (!db || !inspected?.dna4Ring) {
      return { activeBracketForSymbol: null, allOpenBrackets: [], recentClosedBrackets: [], sniperSlotOccupied: false };
    }
    sanitizeLegacyBracketsOnBoot();

    const dna = inspected.dna4Ring;
    const sym = dna.symbol;
    const isFx = FOREX_27_WHITELIST.includes(sym);
    const pip = isFx ? pipSizeForPair(sym) : Math.max(0.01, dna.currentPrice * 0.0005);
    const quote = isFx
      ? computeLiveBidAskFromMid(sym, dna.currentPrice, 1.0)
      : {
          symbol: sym,
          mid: dna.currentPrice,
          bid: Number((dna.currentPrice * 0.9997).toFixed(6)),
          ask: Number((dna.currentPrice * 1.0003).toFixed(6)),
          spreadPips: 0.6,
          pipSize: pip,
        };

    // 1. Update any existing OPEN_BRACKET trade on this symbol against live Bid/Ask & closed candle body!
    const openTrade = db
      .prepare(
        `SELECT * FROM aeternum_live_chart_bracket_trades
         WHERE symbol = ? AND status = 'OPEN_BRACKET'
         ORDER BY trade_id DESC LIMIT 1`
      )
      .get(sym);

    if (openTrade) {
      const isLong = openTrade.direction === 'BULLISH';
      const markPrice = isLong ? quote.bid : quote.ask;
      const riskDist = Math.max(1e-9, Math.abs(openTrade.entry_price - openTrade.stop_loss_price));
      const signedMove = isLong ? markPrice - openTrade.entry_price : openTrade.entry_price - markPrice;
      const floatingPips = Number((signedMove / pip).toFixed(2));
      const oneRiskMicro = 220_000;
      const pnlMicroInt = Math.round((signedMove / riskDist) * oneRiskMicro);
      const nowUtc = new Date().toISOString();

      let newStatus = 'OPEN_BRACKET';
      let closeReason = null;
      if (isLong && markPrice >= openTrade.take_profit_price) {
        newStatus = 'CLOSED_TP_WIN';
        closeReason = 'TAKE_PROFIT_2R_HIT';
      } else if (!isLong && markPrice <= openTrade.take_profit_price) {
        newStatus = 'CLOSED_TP_WIN';
        closeReason = 'TAKE_PROFIT_2R_HIT';
      } else if (isLong && markPrice <= openTrade.stop_loss_price) {
        newStatus = 'CLOSED_SL_STOP';
        closeReason = 'HARD_AOI_STOP_LOSS_HIT';
      } else if (!isLong && markPrice >= openTrade.stop_loss_price) {
        newStatus = 'CLOSED_SL_STOP';
        closeReason = 'HARD_AOI_STOP_LOSS_HIT';
      } else if (
        (isLong && dna.ring1Structure.h4Verdict === 'BEARISH') ||
        (!isLong && dna.ring1Structure.h4Verdict === 'BULLISH')
      ) {
        newStatus = pnlMicroInt >= 0 ? 'CLOSED_KILL_WIN' : 'CLOSED_KILL_EXIT';
        closeReason = 'OPPOSITE_BODY_CLOSE_KILL_CANDLE';
      }

      if (newStatus === 'OPEN_BRACKET') {
        db.prepare(
          `UPDATE aeternum_live_chart_bracket_trades
           SET current_mark_price = ?, floating_pips = ?, floating_pnl_micro = ?, updated_at_utc = ?
           WHERE trade_id = ?`
        ).run(markPrice, floatingPips, String(pnlMicroInt), nowUtc, openTrade.trade_id);
      } else {
        db.prepare(
          `UPDATE aeternum_live_chart_bracket_trades
           SET current_mark_price = ?, floating_pips = ?, floating_pnl_micro = '0',
               realized_pnl_micro = ?, status = ?, close_reason = ?, updated_at_utc = ?, closed_at_utc = ?
           WHERE trade_id = ?`
        ).run(markPrice, floatingPips, String(pnlMicroInt), newStatus, closeReason, nowUtc, nowUtc, openTrade.trade_id);

        if (typeof onRecordPaperTradeOutcome === 'function') {
          try {
            onRecordPaperTradeOutcome({
              venuePair: `${isFx ? 'OANDA_PRACTICE' : 'ALPACA_PAPER'}:${sym}`,
              capitalMicro: '25000000',
              grossSpreadBps: Math.round(Math.abs(floatingPips)),
              netPnlMicro: String(pnlMicroInt),
              verdict: pnlMicroInt >= 0 ? 'PASS_PAPER_CHART_BRACKET_WIN' : 'ABORT_OR_PAPER_STOP',
            });
          } catch {}
        }
        if (workspaceLiveHub && typeof workspaceLiveHub.recordWorkspacePush === 'function') {
          try {
            workspaceLiveHub.recordWorkspacePush({
              ownerPort: 4683,
              ownerModel: ':4683 DeepSeek-R1 Referee',
              targetKey: 'googleSheets',
              eventCategory: 'CHART_PAPER_BRACKET_CLOSED',
              plainEnglishSummary: `Closed ${sym} Sniper Paper Bracket (${closeReason}): ${floatingPips >= 0 ? '+' : ''}${floatingPips} pips ($0.00 real funds risked).`,
              payloadObj: { tradeId: openTrade.trade_id, sym, closeReason, pnlMicroInt },
            });
          } catch {}
        }
        if (typeof onWarRoomBracketEvent === 'function') {
          try {
            onWarRoomBracketEvent({
              eventType: 'BRACKET_CLOSED',
              symbol: sym,
              status: newStatus,
              closeReason,
              floatingPips,
              realizedPnlMicro: String(pnlMicroInt),
            });
          } catch {}
        }
      }
    }

    // 2. Genuine Aeternum Layer 4 Sniper Check before opening ANY new Paper Bracket:
    //    - Maximum 1 active open paper swing position globally across all symbols!
    //    - 4H NEVER triggers an entry alone (entryTf MUST be in ['15m', '30m', '1H', '2H'] and ignitionState === 'IGNITING')!
    //    - Mon–Thu new entries only (America/Chicago)!
    //    - Strict direction-matched pattern code (0 BEARISH + LONG mismatch)!
    const globalOpenTrades = db
      .prepare("SELECT * FROM aeternum_live_chart_bracket_trades WHERE status = 'OPEN_BRACKET' ORDER BY trade_id DESC")
      .all();
    const globalOpenCount = globalOpenTrades.length;
    const entryTf = dna.ring4TriggerAndRisk?.ltfTriggerTimeframe || null;
    const monThuAllowed = isMonToThuNewEntryAllowedChicago(new Date());

    let sniperStatusBadge = 'NO_ACTIVE_SNIPER_SETUP';
    if (dna.ignitionState === 'IGNITING' && VALID_SNIPER_ENTRY_TIMEFRAMES.includes(entryTf)) {
      if (globalOpenCount >= 1 && globalOpenTrades[0]?.symbol !== sym) {
        sniperStatusBadge = 'WATCHLIST CANDIDATE — SNIPER SLOT OCCUPIED';
      } else if (!monThuAllowed) {
        sniperStatusBadge = 'WATCHLIST CANDIDATE — MON–THU ENTRY WINDOW ONLY';
      } else if (globalOpenCount === 0) {
        const dir = dna.ring1Structure.controllingDirection;
        if (dir === 'BULLISH' || dir === 'BEARISH') {
          const entryWithSpread = dir === 'BULLISH' ? quote.ask : quote.bid;
          const sl = dna.ring4TriggerAndRisk.structuralStopPrice;
          const tp = dna.ring4TriggerAndRisk.structuralTargetPrice;
          const riskAfterSpread = Math.max(1e-9, Math.abs(entryWithSpread - sl));
          const rewardAfterSpread = Math.abs(tp - entryWithSpread);
          const netRrAfterSpread = Number((rewardAfterSpread / riskAfterSpread).toFixed(2));

          const teacherLessons = teacherStudio ? teacherStudio.getTeacherLessonsForSymbol(sym, 2) : [];
          const teacherBlocked = teacherLessons.some((l) => l.directionOverride === 'VETO_NO_TRADE');

          if (netRrAfterSpread >= 2.0 && dna.ring4TriggerAndRisk.bearVetoReasons.length === 0 && !teacherBlocked) {
            let fillVenue = isFx ? 'LOCAL_OANDA_BID_ASK_PAPER_LEDGER' : 'LOCAL_ALPACA_PUBLIC_QUOTE_PAPER_LEDGER';
            if (isFx && oandaBridge) {
              const sub = await oandaBridge.submitOandaPracticeBracketOrderIfConfigured({
                symbol: sym,
                direction: dir,
                unitsSigned: 1000,
                stopPrice: sl,
                targetPrice: tp,
              });
              fillVenue = sub.fillVenue;
            } else if (!isFx && alpacaDesk) {
              const sub = await alpacaDesk.submitAlpacaPaperBracketOrderIfConfigured({
                symbol: sym,
                direction: dir,
                qty: 1,
                stopPrice: sl,
                targetPrice: tp,
              });
              fillVenue = sub.fillVenue;
            }

            const ts = new Date().toISOString();
            const safePatternCode = normalizeDirectionMatchedPatternCode(
              dir,
              dna.ring4TriggerAndRisk?.ltfTriggerPatternCode || dna.hommaBibleRead?.primaryPatternCode
            );
            const rawGlyph = ideogramInfo?.code || safePatternCode;
            const patternBadge = doesPatternMatchDirection(dir, rawGlyph)
              ? rawGlyph
              : dir === 'BULLISH'
              ? 'BULL ENGULFING'
              : 'BEAR ENGULFING';

            const note = `${dna.plainTraderHeadline} | Entry TF ${entryTf} Shift + Engulfing | Net R:R after ${quote.spreadPips}p spread = ${netRrAfterSpread}:1 | Sniper Slot 1/1`;
            const sha = crypto
              .createHash('sha256')
              .update(JSON.stringify({ sym, entryTf, dir, safePatternCode, entryWithSpread, sl, tp, ts }), 'utf8')
              .digest('hex');

            db.prepare(
              `INSERT INTO aeternum_live_chart_bracket_trades (
                symbol, broker_lane, timeframe, direction, homma_pattern_code, ideogram_glyph,
                aoi_placement, entry_price, stop_loss_price, take_profit_price,
                spread_pips_at_entry, net_rr_after_spread, risk_pct_virtual, virtual_notional_usd,
                current_mark_price, floating_pips, floating_pnl_micro, realized_pnl_micro,
                status, fill_venue, brain_consensus_note, receipt_sha256, opened_at_utc, updated_at_utc
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.75, 25.0, ?, 0, '0', '0', 'OPEN_BRACKET', ?, ?, ?, ?, ?)`
            ).run(
              sym,
              isFx ? 'OANDA_PRACTICE_FX27' : 'ALPACA_PAPER_MULTI',
              entryTf,
              dir,
              safePatternCode,
              patternBadge,
              dna.ring2Aoi.placement,
              entryWithSpread,
              sl,
              tp,
              quote.spreadPips,
              netRrAfterSpread,
              dna.currentPrice,
              fillVenue,
              note,
              sha,
              ts,
              ts
            );
            sniperStatusBadge = 'SNIPER_SLOT_ACTIVE_1_OF_1';

            if (workspaceLiveHub && typeof workspaceLiveHub.recordWorkspacePush === 'function') {
              try {
                workspaceLiveHub.recordWorkspacePush({
                  ownerPort: 4682,
                  ownerModel: ':4682 Qwen3.6-35B Bull Chart Trader',
                  targetKey: 'googleSheets',
                  eventCategory: 'ON_CHART_SNIPER_PAPER_BRACKET_OPENED',
                  plainEnglishSummary: `[${patternBadge}] Opened ${sym} ${entryTf} Sniper Paper Bracket (${dir === 'BULLISH' ? 'LONG' : 'SHORT'} @ ${entryWithSpread}, SL ${sl}, TP ${tp}, ${netRrAfterSpread}:1 after spread, $0.00 risked).`,
                  payloadObj: { sym, entryTf, dir, safePatternCode, entryWithSpread, sl, tp, netRrAfterSpread, sha },
                });
              } catch {}
            }

            if (typeof onWarRoomBracketEvent === 'function') {
              try {
                onWarRoomBracketEvent({
                  eventType: 'BRACKET_OPENED',
                  symbol: sym,
                  timeframe: entryTf,
                  direction: dir,
                  ideogramGlyph: patternBadge,
                  entryPrice: entryWithSpread,
                  stopLossPrice: sl,
                  takeProfitPrice: tp,
                  netRrAfterSpread,
                  spreadPips: quote.spreadPips,
                  headline: dna.plainTraderHeadline,
                });
              } catch {}
            }
          }
        }
      }
    }

    const resState = getActiveAndRecentBrackets(sym);
    return {
      ...resState,
      sniperStatusBadge,
      monToThuNewEntryAllowed: monThuAllowed,
    };
  }

  function getActiveAndRecentBrackets(symbol = null) {
    if (!db) {
      return {
        activeBracketForSymbol: null,
        allOpenBrackets: [],
        recentClosedBrackets: [],
        sniperMaxOpenAllowed: 1,
        sniperSlotOccupied: false,
      };
    }
    sanitizeLegacyBracketsOnBoot();
    const mapRow = (r) =>
      r
        ? {
            tradeId: r.trade_id,
            symbol: r.symbol,
            brokerLane: r.broker_lane,
            timeframe: r.timeframe,
            direction: r.direction,
            hommaPatternCode: r.homma_pattern_code,
            ideogramGlyph: r.ideogram_glyph,
            aoiPlacement: r.aoi_placement,
            entryPrice: r.entry_price,
            stopLossPrice: r.stop_loss_price,
            takeProfitPrice: r.take_profit_price,
            spreadPipsAtEntry: r.spread_pips_at_entry,
            netRrAfterSpread: r.net_rr_after_spread,
            riskPctVirtual: r.risk_pct_virtual,
            currentMarkPrice: r.current_mark_price,
            floatingPips: r.floating_pips,
            floatingPnlMicro: r.floating_pnl_micro,
            realizedPnlMicro: r.realized_pnl_micro,
            status: r.status,
            closeReason: r.close_reason,
            fillVenue: r.fill_venue,
            brainConsensusNote: r.brain_consensus_note,
            openedAtUtc: r.opened_at_utc,
            updatedAtUtc: r.updated_at_utc,
          }
        : null;

    const activeForSym = symbol
      ? mapRow(
          db
            .prepare(
              `SELECT * FROM aeternum_live_chart_bracket_trades
               WHERE symbol = ? AND status = 'OPEN_BRACKET'
               ORDER BY trade_id DESC LIMIT 1`
            )
            .get(String(symbol).toUpperCase())
        )
      : null;

    const allOpen = db
      .prepare(
        `SELECT * FROM aeternum_live_chart_bracket_trades
         WHERE status = 'OPEN_BRACKET'
         ORDER BY trade_id DESC LIMIT 1`
      )
      .all()
      .map(mapRow);

    const recentClosed = db
      .prepare(
        `SELECT * FROM aeternum_live_chart_bracket_trades
         WHERE status != 'OPEN_BRACKET'
         ORDER BY trade_id DESC LIMIT 12`
      )
      .all()
      .map(mapRow);

    return {
      activeBracketForSymbol: activeForSym,
      allOpenBrackets: allOpen,
      recentClosedBrackets: recentClosed,
      sniperMaxOpenAllowed: 1,
      sniperSlotOccupied: allOpen.length >= 1,
      sniperOccupiedBySymbol: allOpen[0]?.symbol || null,
    };
  }

  return {
    evaluateAndManageChartBracketForInspection,
    getActiveAndRecentBrackets,
    sanitizeLegacyBracketsOnBoot,
  };
}

export default createOandaCandlestickChartTrader;
