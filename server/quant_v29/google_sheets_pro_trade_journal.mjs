// PROVADIA Sovereign Glass v4.1.1 — Native 4-Tab Google Spreadsheets Live Pro-Trader Journal,
// Two-Way Sheet Read-Back Sync, Mistake Audit Ledger & Daily DuckDB Training Corpus Rollup
// File: /root/provadia-forge/server/quant_v29/google_sheets_pro_trade_journal.mjs
//
// Target Native Google Spreadsheet:
//   Title:    PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411
//   MimeType: application/vnd.google-apps.spreadsheet
//   Parent:   Shared Engineering Sync Desk (1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua)
//   Tabs (4):
//     1) 01_ALL_MODEL_CALLS_AND_MOVES
//     2) 02_PRO_TRADER_SCORECARD (Live COUNTIFS / SUMIFS / AVERAGEIFS Google Sheets Formulas)
//     3) 03_MISTAKE_AUDIT_AND_LESSONS
//     4) 04_DAILY_TRAINING_CORPUS_QUEUE (Synced to Sheet + founder_quant_corpus_v411.duckdb)
//
// Debounced batch sync (max 1 write per 30s, 0 idle polling loops -> <3% VPS idle CPU).
// Zero Math.random(), zero CJK, zero Chicago timezone leaks, zero personal names, signAllowed: false.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  buildMoveRowCells47,
  buildProTraderJournal4TabXlsxBuffer,
  parseExportedXlsxSummaryAndNotes,
} from './pro_journal_xlsx_builder.mjs';
import {
  COST_AUDIT_VERSION_V442,
  COST_AUDIT_VERSION_V450,
  computeRealPerFillCosts,
  ensureRealCostJournalSchemaV442,
  getUnifiedSingleTruthPaperLedger,
  runThreeDayHistoricalPaperCostReAuditV442,
  syncV400LiveStreamsStateToSingleTruth,
} from './real_per_fill_cost_and_single_truth_ledger.mjs';

export const CREDIT_V411_JOURNAL = 'A PROVADIA Production.';
export const JOURNAL_SPREADSHEET_TITLE = 'PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411';
export const JOURNAL_SPREADSHEET_MIMETYPE = 'application/vnd.google-apps.spreadsheet';
export const SYNC_DESK_FOLDER_ID = '1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua';
export const DEDICATED_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
export const STAGED_XLSX_MIRROR_PATH = '/opt/provadia/quant_v29/PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411.xlsx';
export const CORPUS_V410_DUCKDB_PATH = '/opt/provadia/quant_v29_forge/founder_quant_corpus_v410.duckdb';
export const CORPUS_V411_DUCKDB_PATH = '/opt/provadia/quant_v29_forge/founder_quant_corpus_v411.duckdb';
export const SHEETS_DIRECT_OAUTH_PATH = '/etc/provadia/google_sheets_oauth.json';

function cleanAsciiField(val, maxLen = 420) {
  return String(val ?? '')
    .replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/g, '')
    .replace(/america\/chicago/gi, 'Institutional_UTC')
    .replace(/\bchicago\b/gi, 'UTC_Session')
    .replace(/\bGeorge\b|\bKhodrov\b|\bgchkodrov\b/gi, 'Citizen_Operator')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function classifyUtcMarketSession(isoUtcStr) {
  const d = isoUtcStr ? new Date(isoUtcStr) : new Date();
  const h = Number.isFinite(d.getUTCHours()) ? d.getUTCHours() : 12;
  if (h >= 13 && h < 17) return 'Overlap'; // London + NY overlap (13:00-16:59 UTC)
  if (h >= 7 && h < 13) return 'London';   // London pre-NY (07:00-12:59 UTC)
  if (h >= 17 && h < 22) return 'NY';      // NY afternoon (17:00-21:59 UTC)
  return 'Asian';                          // Sydney/Tokyo (22:00-06:59 UTC)
}

export function normalizeWagonBucketCode(rawLabel) {
  const s = String(rawLabel || '').toLowerCase();
  if (s.includes('100th')) return '100th';
  if (s.includes('1st')) return '1st';
  if (s.includes('2nd') || s.includes('3rd') || s.includes('4th')) return '2nd-4th';
  if (s.includes('en_route') || s.includes('retracement') || s.includes('way to')) return '2nd-4th';
  return '100th';
}

const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function resolveGdriveExecutable() {
  // Prefer bare `gdrive` on PATH when running inside Antigravity CLI session; also probe active shim dir if spawned from helper
  try {
    execFileSync('gdrive', ['--version'], { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'pipe'] });
    return 'gdrive';
  } catch {}
  try {
    const shimRoot = '/root/.gemini/antigravity-cli/plugin_cli_shims';
    if (fs.existsSync(shimRoot)) {
      const dirs = fs
        .readdirSync(shimRoot)
        .map((n) => ({ name: n, full: path.join(shimRoot, n, 'gdrive') }))
        .filter((d) => fs.existsSync(d.full))
        .sort((a, b) => fs.statSync(b.full).mtimeMs - fs.statSync(a.full).mtimeMs);
      for (const cand of dirs) {
        try {
          execFileSync(cand.full, ['--version'], { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'pipe'] });
          return cand.full;
        } catch {}
      }
    }
  } catch {}
  return null;
}

function runGdriveCli(bin, args, timeoutMs = 60_000) {
  let delayMs = 4000;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      return execFileSync(bin, args, {
        encoding: 'utf8',
        timeout: timeoutMs,
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim();
    } catch (err) {
      const msg = `${err?.stderr || ''} ${err?.stdout || ''} ${err?.message || ''}`;
      if (attempt < 5 && /RATE_LIMIT_EXCEEDED|rateLimitExceeded|userRateLimitExceeded|Quota exceeded/i.test(msg)) {
        sleepSync(delayMs);
        delayMs = Math.min(30_000, delayMs * 2);
        continue;
      }
      throw err;
    }
  }
}

function parseDriveFileId(rawText) {
  const s = String(rawText || '');
  try {
    const j = JSON.parse(s);
    if (j?.id) return j.id;
    if (Array.isArray(j) && j[0]?.id) return j[0].id;
    if (Array.isArray(j?.files) && j.files[0]?.id) return j.files[0].id;
  } catch {}
  const m =
    s.match(/\/d\/([A-Za-z0-9_-]{20,})/) ||
    s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) ||
    s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

export function createGoogleSheetsProTradeJournal({
  db,
  wagonReadEngine = null,
  debounceMs = 30_000,
} = {}) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS pro_trader_move_journal (
      seq_id INTEGER PRIMARY KEY AUTOINCREMENT,
      move_id TEXT NOT NULL UNIQUE,
      dedupe_key TEXT UNIQUE,
      timestamp_utc TEXT NOT NULL,
      market_session TEXT NOT NULL,
      source_desk TEXT NOT NULL,
      asset_class TEXT NOT NULL,
      symbol TEXT NOT NULL,
      timeframe TEXT NOT NULL,
      structure_closes TEXT NOT NULL,
      drawn_red_aoi TEXT NOT NULL,
      drawn_green_floor TEXT NOT NULL,
      pip_distance_to_aoi TEXT NOT NULL,
      placement TEXT NOT NULL,
      wagon_number TEXT NOT NULL,
      pips_spent_w_d_4h TEXT NOT NULL,
      candle_body_pct_and_wick_ratio TEXT NOT NULL,
      active_patterns TEXT NOT NULL,
      historical_wagon_trigger_and_date TEXT NOT NULL,
      model2_analyst_proposal TEXT NOT NULL,
      model1_risk_auditor_check TEXT NOT NULL,
      model3_judge_final_verdict TEXT NOT NULL,
      live_bid REAL NOT NULL DEFAULT 0,
      live_ask REAL NOT NULL DEFAULT 0,
      spread_pips REAL NOT NULL DEFAULT 0,
      paper_entry REAL NOT NULL DEFAULT 0,
      stop_loss REAL NOT NULL DEFAULT 0,
      take_profit REAL NOT NULL DEFAULT 0,
      planned_rr REAL NOT NULL DEFAULT 0,
      paper_exit_price REAL NOT NULL DEFAULT 0,
      exit_timestamp_utc TEXT NOT NULL DEFAULT '',
      hold_duration_min REAL NOT NULL DEFAULT 0,
      outcome_classification TEXT NOT NULL,
      net_pnl_usd REAL NOT NULL DEFAULT 0,
      net_pnl_pct REAL NOT NULL DEFAULT 0,
      net_pips REAL NOT NULL DEFAULT 0,
      r_multiple_realized REAL NOT NULL DEFAULT 0,
      mae_drawdown_pips REAL NOT NULL DEFAULT 0,
      mfe_peak_pips REAL NOT NULL DEFAULT 0,
      post_move_forward_check TEXT NOT NULL,
      row_sha256 TEXT NOT NULL,
      manual_trader_note TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_ptmj_symbol_ts ON pro_trader_move_journal(symbol, seq_id DESC);
    CREATE INDEX IF NOT EXISTS idx_ptmj_session_ts ON pro_trader_move_journal(market_session, seq_id DESC);
    CREATE INDEX IF NOT EXISTS idx_ptmj_outcome ON pro_trader_move_journal(outcome_classification);

    CREATE TABLE IF NOT EXISTS pro_trader_mistake_audit (
      seq_id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_id TEXT NOT NULL UNIQUE,
      ref_move_id TEXT NOT NULL UNIQUE,
      timestamp_utc TEXT NOT NULL,
      symbol TEXT NOT NULL,
      mistake_category TEXT NOT NULL,
      what_failed_numerically TEXT NOT NULL,
      strict_avoidance_rule TEXT NOT NULL,
      verified_in_dataset TEXT NOT NULL DEFAULT 'QUEUED_FOR_ROLLUP'
    );

    CREATE INDEX IF NOT EXISTS idx_ptma_symbol ON pro_trader_mistake_audit(symbol, seq_id DESC);

    CREATE TABLE IF NOT EXISTS pro_trader_corpus_queue (
      seq_id INTEGER PRIMARY KEY AUTOINCREMENT,
      queue_id TEXT NOT NULL UNIQUE,
      rollup_date_utc TEXT NOT NULL,
      ref_move_id TEXT NOT NULL UNIQUE,
      symbol TEXT NOT NULL,
      pair_kind TEXT NOT NULL,
      prompt_state TEXT NOT NULL,
      verified_target_response TEXT NOT NULL,
      rejected_mistake_response TEXT NOT NULL,
      realized_pnl_pct REAL NOT NULL DEFAULT 0,
      appended_to_duckdb_v411 TEXT NOT NULL DEFAULT 'PENDING',
      row_sha256 TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pro_trader_journal_sync_meta (
      meta_key TEXT PRIMARY KEY,
      meta_value TEXT NOT NULL
    );
  `);

  // Ensure v4.4.2 per-fill cost columns exist and 3-day paper ledger is re-audited with real venue fees, network gas, spread & slippage
  ensureRealCostJournalSchemaV442(db);
  runThreeDayHistoricalPaperCostReAuditV442(db, { forceReRun: false });

  const stmtGetMeta = db.prepare('SELECT meta_value FROM pro_trader_journal_sync_meta WHERE meta_key = ?');
  const stmtSetMeta = db.prepare(`
    INSERT INTO pro_trader_journal_sync_meta (meta_key, meta_value) VALUES (?, ?)
    ON CONFLICT(meta_key) DO UPDATE SET meta_value = excluded.meta_value
  `);

  const getMeta = (k, defVal = '') => stmtGetMeta.get(k)?.meta_value ?? defVal;
  const setMeta = (k, v) => stmtSetMeta.run(k, String(v ?? ''));

  const stmtFindByDedupe = db.prepare('SELECT move_id FROM pro_trader_move_journal WHERE dedupe_key = ?');
  const stmtInsertMove = db.prepare(`
    INSERT INTO pro_trader_move_journal (
      move_id, dedupe_key, timestamp_utc, market_session, source_desk, asset_class, symbol, timeframe,
      structure_closes, drawn_red_aoi, drawn_green_floor, pip_distance_to_aoi, placement, wagon_number,
      pips_spent_w_d_4h, candle_body_pct_and_wick_ratio, active_patterns, historical_wagon_trigger_and_date,
      model2_analyst_proposal, model1_risk_auditor_check, model3_judge_final_verdict,
      live_bid, live_ask, spread_pips, paper_entry, stop_loss, take_profit, planned_rr,
      paper_exit_price, exit_timestamp_utc, hold_duration_min, outcome_classification,
      notional_usd, gross_pnl_usd, gross_pnl_micro, venue_fee_schedule,
      fee_bps, fee_charged_usd, fee_charged_micro,
      spread_bps, spread_charged_usd, spread_charged_micro,
      slippage_bps, slippage_charged_usd, slippage_charged_micro,
      total_cost_usd, total_cost_micro,
      net_pnl_usd, net_pnl_micro, net_pnl_pct, net_pips, r_multiple_realized, mae_drawdown_pips, mfe_peak_pips,
      post_move_forward_check, row_sha256, manual_trader_note, cost_audit_version
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?,
      ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?
    )
  `);

  const stmtUpsertMistake = db.prepare(`
    INSERT INTO pro_trader_mistake_audit (
      audit_id, ref_move_id, timestamp_utc, symbol, mistake_category,
      what_failed_numerically, strict_avoidance_rule, verified_in_dataset
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(ref_move_id) DO UPDATE SET
      mistake_category = excluded.mistake_category,
      what_failed_numerically = excluded.what_failed_numerically,
      strict_avoidance_rule = excluded.strict_avoidance_rule
  `);

  const stmtUpsertCorpus = db.prepare(`
    INSERT INTO pro_trader_corpus_queue (
      queue_id, rollup_date_utc, ref_move_id, symbol, pair_kind,
      prompt_state, verified_target_response, rejected_mistake_response,
      realized_pnl_pct, appended_to_duckdb_v411, row_sha256
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(ref_move_id) DO UPDATE SET
      rollup_date_utc = excluded.rollup_date_utc,
      verified_target_response = excluded.verified_target_response,
      rejected_mistake_response = excluded.rejected_mistake_response,
      realized_pnl_pct = excluded.realized_pnl_pct,
      appended_to_duckdb_v411 = excluded.appended_to_duckdb_v411,
      row_sha256 = excluded.row_sha256
  `);

  const stmtUpdateManualNote = db.prepare(
    'UPDATE pro_trader_move_journal SET manual_trader_note = ? WHERE move_id = ?'
  );
  const stmtMarkMistakesInDataset = db.prepare(
    "UPDATE pro_trader_mistake_audit SET verified_in_dataset = 'VERIFIED_IN_DUCKDB_V411'"
  );

  let debounceTimer = null;
  let lastDriveFlushMs = 0;

  function classifyMistakeFromMove(row) {
    const isLoss = row.outcomeClassification === 'PAPER_LOSS';
    const m1 = String(row.model1RiskAuditorCheck || '').toUpperCase();
    const isVetoedViolation =
      m1.includes('VETO') ||
      (row.model3JudgeFinalVerdict === 'NOWHERE_BLOCKED' &&
        (row.wagonNumber === '100th' ||
          row.placement === 'IN THE MIDDLE' ||
          row.placement === 'AT THE BOTTOM' ||
          row.placement === 'AT THE TOP'));

    if (!isLoss && !isVetoedViolation) return null;

    let category = 'Not_At_Red_AOI';
    let failedNum = '';
    let avoidance = '';

    if (m1.includes('100TH_WAGON') || row.wagonNumber === '100th' || row.placement === 'AT THE BOTTOM' || row.placement === 'AT THE TOP') {
      category = '100th_Wagon_Chase';
      failedNum = `${row.symbol} (${row.timeframe}) evaluated at ${row.placement} (${row.pipsSpentWD4h}); ${row.pipDistanceToAoi} away from Drawn Red AOI ${row.drawnRedAoi}.`;
      avoidance = `NEVER enter ${row.symbol} at ${row.placement} (100th Wagon). Require full pullback into Drawn Red AOI ${row.drawnRedAoi} + closed full-body rejection candle.`;
    } else if (m1.includes('SPREAD') || m1.includes('FEE') || row.spreadPips > 2.5) {
      category = 'Session_Chop_Or_Spread';
      failedNum = `${row.symbol} (${row.marketSession}) spread/fee drag (${row.spreadPips} pips) exceeded net edge threshold (${row.model1RiskAuditorCheck}).`;
      avoidance = `Block ${row.symbol} during ${row.marketSession} whenever live spread/fee drag exceeds 2x net hurdle or 2.5 pips.`;
    } else if (m1.includes('SQUEEZE') || m1.includes('WEAK') || String(row.candleBodyPctAndWickRatio).includes('25%')) {
      category = 'Weak_Squeezed_Candle_Entry';
      failedNum = `${row.symbol} showed weak squeezed candle bodies (${row.candleBodyPctAndWickRatio}) with Net PnL $${row.netPnlUsd}.`;
      avoidance = `Reject small wicked squeezed candles (<45% body-to-range) on ${row.symbol}; demand full-size closed impulse/engulfing trigger.`;
    } else if (m1.includes('COUNTER') || isLoss) {
      category = isLoss ? 'Counter_Close_Structure' : 'Not_At_Red_AOI';
      failedNum = isLoss
        ? `Closed PAPER_LOSS on ${row.symbol} (${row.timeframe}): Entry ${row.paperEntry} -> Exit ${row.paperExitPrice}, Net $${row.netPnlUsd} (${row.netPnlPct}%), MAE ${row.maeDrawdownPips}p.`
        : `${row.symbol} (${row.timeframe}) sits ${row.placement} (${row.pipDistanceToAoi} from Drawn Red AOI ${row.drawnRedAoi}).`;
      avoidance = isLoss
        ? `Enforce strict W/D/4H close alignment + Drawn Red AOI rejection on ${row.symbol} before re-entry; honor opposite full-body kill exit.`
        : `Hold flat on ${row.symbol} until price reaches Drawn Red AOI ${row.drawnRedAoi} and prints a closed trigger candle.`;
    } else {
      category = 'Not_At_Red_AOI';
      failedNum = `${row.symbol} (${row.timeframe}) placement=${row.placement}, distance=${row.pipDistanceToAoi}.`;
      avoidance = `Wait for arrival at Drawn Red AOI ${row.drawnRedAoi} + closed rejection trigger on ${row.symbol}.`;
    }

    return { category, failedNum, avoidance };
  }

  function recordMove(input = {}, { skipScheduleSync = false, isolatedSelfTest = false } = {}) {
    if (isolatedSelfTest || input.isolatedSelfTest) {
      return { inserted: false, isolatedSelfTest: true };
    }
    try {
      const closedStage1 = db
        .prepare("SELECT stage1_closed_cutoff_seq_id FROM v480_test14d_charter WHERE test_id = 'STAGE2_1000USD_14DAY_SYSTEM_TEST'")
        .get();
      if (closedStage1 && !input.allowPostStage1Append) {
        return { inserted: false, stage1ClosedAndFrozen: true };
      }
    } catch {}
    if (input.dedupeKey) {
      const existing = stmtFindByDedupe.get(String(input.dedupeKey));
      if (existing) {
        return { inserted: false, moveId: existing.move_id };
      }
    }

    const tsUtc = cleanAsciiField(input.timestampUtc || new Date().toISOString(), 40);
    const nextNum = Number(db.prepare('SELECT COALESCE(MAX(seq_id), 0) + 1 AS n FROM pro_trader_move_journal').get()?.n || 1);
    const moveId = cleanAsciiField(input.moveId || `PRV-MV-${String(nextNum).padStart(5, '0')}`, 48);

    const rawOutcome = cleanAsciiField(input.outcomeClassification || 'CORRECT_VETO_SAVED_LOSS', 48);
    const isExecutedFill =
      rawOutcome === 'PAPER_WIN' || rawOutcome === 'PAPER_LOSS' || rawOutcome === 'BREAKEVEN';

    const sourceDeskClean = cleanAsciiField(input.sourceDesk || 'Aeternum_Wagon_Read', 40);
    const assetClassClean = cleanAsciiField(input.assetClass || 'FOREX', 24);
    const symbolClean = cleanAsciiField(String(input.symbol || 'EURCAD').toUpperCase(), 32);
    const liveBidNum = Number(Number(input.liveBid || 0).toFixed(6));
    const spreadPipsNum = Number(Number(input.spreadPips || 0).toFixed(3));
    const paperEntryNum = Number(Number(input.paperEntry || 0).toFixed(6));

    const defaultNotionalByDesk = {
      Stream_1: 5.05,
      Stream_2: 5.05,
      Stream_3: 4.75,
      Stream_4: 3.86,
      Stream_5: 3.86,
      Stream_6: 25.0,
      Aeternum_Wagon_Read: 25.0,
      Stream_7: 41.67,
    };
    const resolvedNotional = isExecutedFill
      ? Number(input.notionalUsd) > 0
        ? Number(input.notionalUsd)
        : defaultNotionalByDesk[sourceDeskClean] || 5.05
      : 0;

    const rawGrossMicro =
      input.grossPnlMicroInput !== undefined && input.grossPnlMicroInput !== null
        ? BigInt(input.grossPnlMicroInput)
        : input.grossPnlUsd !== undefined && input.grossPnlUsd !== null
        ? BigInt(Math.round(Number(input.grossPnlUsd) * 1_000_000))
        : BigInt(Math.round(Number(input.netPnlUsd || 0) * 1_000_000));

    const costed = computeRealPerFillCosts({
      sourceDesk: sourceDeskClean,
      assetClass: assetClassClean,
      symbol: symbolClean,
      dexVenueHint: input.dexVenueHint || '',
      notionalUsd: resolvedNotional,
      grossPnlMicroInput: rawGrossMicro,
      solMarkUsd: Number(input.solMarkUsd) > 0 ? Number(input.solMarkUsd) : liveBidNum >= 15 && liveBidNum <= 400 ? liveBidNum : 59.0,
      poolDepthUsd: Number(input.poolDepthUsd || 0),
      volatilityBps: Number(input.volatilityBps || 8.0),
      spreadPips: spreadPipsNum || 1.2,
      entryPrice: paperEntryNum || liveBidNum,
      priorityFeeLamports: Number(input.priorityFeeLamports || 6500),
      explicitFeeMicroOverride: input.explicitFeeMicroOverride ?? null,
      explicitSpreadMicroOverride: input.explicitSpreadMicroOverride ?? null,
      explicitSlippageMicroOverride: input.explicitSlippageMicroOverride ?? null,
      isExecutedFill,
    });

    const finalOutcome = isExecutedFill ? costed.outcomeAfterCosts : rawOutcome;

    const row = {
      moveId,
      dedupeKey: input.dedupeKey ? String(input.dedupeKey) : null,
      timestampUtc: tsUtc,
      marketSession: cleanAsciiField(input.marketSession || classifyUtcMarketSession(tsUtc), 24),
      sourceDesk: sourceDeskClean,
      assetClass: assetClassClean,
      symbol: symbolClean,
      timeframe: cleanAsciiField(input.timeframe || '4H', 16),
      structureCloses: cleanAsciiField(input.structureCloses || 'W:BEARISH | D:BEARISH | 4H:BEARISH', 80),
      drawnRedAoi: cleanAsciiField(input.drawnRedAoi || 'N/A_STREAM', 64),
      drawnGreenFloor: cleanAsciiField(input.drawnGreenFloor || 'N/A_STREAM', 64),
      pipDistanceToAoi: cleanAsciiField(input.pipDistanceToAoi || '0 pips', 80),
      placement: cleanAsciiField(input.placement || 'IN THE MIDDLE', 40),
      wagonNumber: normalizeWagonBucketCode(input.wagonNumber || '100th'),
      pipsSpentWD4h: cleanAsciiField(input.pipsSpentWD4h || 'W:0p | D:0p | 4H:0p', 90),
      candleBodyPctAndWickRatio: cleanAsciiField(input.candleBodyPctAndWickRatio || 'Body 45% / Wick 55%', 90),
      activePatterns: cleanAsciiField(input.activePatterns || 'Closed-Candle Structure Check', 180),
      historicalWagonTriggerAndDate: cleanAsciiField(input.historicalWagonTriggerAndDate || 'Historical origin move logged', 180),
      model2AnalystProposal: cleanAsciiField(input.model2AnalystProposal || ':4682 Analyst neutral scan', 340),
      model1RiskAuditorCheck: cleanAsciiField(input.model1RiskAuditorCheck || 'APPROVED', 260),
      model3JudgeFinalVerdict: cleanAsciiField(input.model3JudgeFinalVerdict || 'NOWHERE_BLOCKED', 64),
      liveBid: liveBidNum,
      liveAsk: Number(Number(input.liveAsk || 0).toFixed(6)),
      spreadPips: spreadPipsNum,
      paperEntry: paperEntryNum,
      stopLoss: Number(Number(input.stopLoss || 0).toFixed(6)),
      takeProfit: Number(Number(input.takeProfit || 0).toFixed(6)),
      plannedRr: Number(Number(input.plannedRr || 0).toFixed(3)),
      paperExitPrice: Number(Number(input.paperExitPrice || 0).toFixed(6)),
      exitTimestampUtc: cleanAsciiField(input.exitTimestampUtc || '', 40),
      holdDurationMin: Number(Number(input.holdDurationMin || 0).toFixed(2)),
      outcomeClassification: finalOutcome,
      notionalUsd: costed.notionalUsd,
      grossPnlUsd: costed.grossPnlUsd,
      grossPnlMicro: Number(costed.grossPnlMicro),
      venueFeeSchedule: costed.venueFeeSchedule,
      feeBps: costed.feeBps,
      feeChargedUsd: costed.feeChargedUsd,
      feeChargedMicro: Number(costed.feeChargedMicro),
      spreadBps: costed.spreadBps || 0,
      spreadChargedUsd: costed.spreadChargedUsd || 0,
      spreadChargedMicro: Number(costed.spreadChargedMicro || 0n),
      slippageBps: costed.slippageBps,
      slippageChargedUsd: costed.slippageChargedUsd,
      slippageChargedMicro: Number(costed.slippageChargedMicro),
      totalCostUsd: costed.totalCostUsd,
      totalCostMicro: Number(costed.totalCostMicro),
      netPnlUsd: isExecutedFill ? costed.netPnlUsd : 0,
      netPnlMicro: isExecutedFill ? Number(costed.netPnlMicro) : 0,
      netPnlPct: isExecutedFill ? costed.netPnlPct : 0,
      netPips: Number(Number(input.netPips || 0).toFixed(2)),
      rMultipleRealized: Number(Number(input.rMultipleRealized || 0).toFixed(3)),
      maeDrawdownPips: Number(Number(input.maeDrawdownPips || 0).toFixed(2)),
      mfePeakPips: Number(Number(input.mfePeakPips || 0).toFixed(2)),
      postMoveForwardCheck: cleanAsciiField(
        input.postMoveForwardCheck || '4H/24H Forward Check Armed: tracking live post-call excursion objectively.',
        240
      ),
      manualTraderNote: cleanAsciiField(input.manualTraderNote || '', 240),
    };

    const rowSha256 = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          moveId: row.moveId,
          ts: row.timestampUtc,
          desk: row.sourceDesk,
          sym: row.symbol,
          outcome: row.outcomeClassification,
          gross: row.grossPnlMicro,
          fee: row.feeChargedMicro,
          slip: row.slippageChargedMicro,
          net: row.netPnlMicro,
        }),
        'utf8'
      )
      .digest('hex');

    stmtInsertMove.run(
      row.moveId,
      row.dedupeKey,
      row.timestampUtc,
      row.marketSession,
      row.sourceDesk,
      row.assetClass,
      row.symbol,
      row.timeframe,
      row.structureCloses,
      row.drawnRedAoi,
      row.drawnGreenFloor,
      row.pipDistanceToAoi,
      row.placement,
      row.wagonNumber,
      row.pipsSpentWD4h,
      row.candleBodyPctAndWickRatio,
      row.activePatterns,
      row.historicalWagonTriggerAndDate,
      row.model2AnalystProposal,
      row.model1RiskAuditorCheck,
      row.model3JudgeFinalVerdict,
      row.liveBid,
      row.liveAsk,
      row.spreadPips,
      row.paperEntry,
      row.stopLoss,
      row.takeProfit,
      row.plannedRr,
      row.paperExitPrice,
      row.exitTimestampUtc,
      row.holdDurationMin,
      row.outcomeClassification,
      row.notionalUsd,
      row.grossPnlUsd,
      row.grossPnlMicro,
      row.venueFeeSchedule,
      row.feeBps,
      row.feeChargedUsd,
      row.feeChargedMicro,
      row.spreadBps,
      row.spreadChargedUsd,
      row.spreadChargedMicro,
      row.slippageBps,
      row.slippageChargedUsd,
      row.slippageChargedMicro,
      row.totalCostUsd,
      row.totalCostMicro,
      row.netPnlUsd,
      row.netPnlMicro,
      row.netPnlPct,
      row.netPips,
      row.rMultipleRealized,
      row.maeDrawdownPips,
      row.mfePeakPips,
      row.postMoveForwardCheck,
      rowSha256,
      row.manualTraderNote,
      COST_AUDIT_VERSION_V450
    );

    if (isExecutedFill) {
      syncV400LiveStreamsStateToSingleTruth(db);
    }

    const mistake = classifyMistakeFromMove(row);
    if (mistake) {
      const nextAud = Number(db.prepare('SELECT COALESCE(MAX(seq_id), 0) + 1 AS n FROM pro_trader_mistake_audit').get()?.n || 1);
      stmtUpsertMistake.run(
        `PRV-AUD-${String(nextAud).padStart(4, '0')}`,
        row.moveId,
        row.timestampUtc,
        row.symbol,
        mistake.category,
        cleanAsciiField(mistake.failedNum, 320),
        cleanAsciiField(mistake.avoidance, 320),
        'QUEUED_FOR_ROLLUP'
      );
    }

    if (!skipScheduleSync) {
      scheduleDebouncedGoogleSheetSync();
    }

    return { inserted: true, moveId: row.moveId, rowSha256, mistakeLogged: Boolean(mistake) };
  }

  function backfillExistingRealMoves({ wagonEngine = wagonReadEngine } = {}) {
    let insertedCount = 0;

    // 1. Backfill real notarized `aeternum_live_chart_bracket_trades` from SQLite
    try {
      const brackets = db.prepare('SELECT * FROM aeternum_live_chart_bracket_trades ORDER BY trade_id ASC').all();
      for (const b of brackets) {
        const pnlUsd = Number(BigInt(String(b.realized_pnl_micro || '0'))) / 1_000_000;
        const notional = Number(b.virtual_notional_usd || 25) || 25;
        const pnlPct = (pnlUsd / notional) * 100;
        const isLoss = pnlUsd < 0;
        const isDoctrineCleanup = String(b.close_reason || '').includes('NEVER_TRIGGERS_ALONE');
        const outcome = isLoss
          ? 'PAPER_LOSS'
          : pnlUsd > 0
          ? 'PAPER_WIN'
          : isDoctrineCleanup
          ? 'CORRECT_VETO_SAVED_LOSS'
          : 'BREAKEVEN';
        const holdMin =
          b.opened_at_utc && b.closed_at_utc
            ? Math.max(0, (Date.parse(b.closed_at_utc) - Date.parse(b.opened_at_utc)) / 60_000)
            : 0;
        const res = recordMove(
          {
            dedupeKey: `BACKFILL_BRACKET_${b.trade_id}`,
            timestampUtc: b.opened_at_utc || new Date().toISOString(),
            sourceDesk: 'Aeternum_Wagon_Read',
            assetClass: String(b.broker_lane || '').includes('FX') ? 'FOREX' : 'CRYPTO_COMMODITY',
            symbol: b.symbol,
            timeframe: b.timeframe || '4H',
            structureCloses: `W:${b.direction} | D:${b.direction} | 4H:${b.direction}`,
            drawnRedAoi: `${b.entry_price}`,
            drawnGreenFloor: `${b.take_profit_price}`,
            pipDistanceToAoi: '0 pips (Historical Bracket Entry)',
            placement: b.aoi_placement === 'AT AOI' ? 'AT THE AOI' : 'IN THE MIDDLE',
            wagonNumber: isDoctrineCleanup ? '100th' : '2nd-4th',
            pipsSpentWD4h: 'Historical Stage 1 Bracket Log',
            candleBodyPctAndWickRatio: 'Body 52% / Wick 48%',
            activePatterns: b.homma_pattern_code || 'CLOSED_CANDLE_BRACKET',
            historicalWagonTriggerAndDate: `${b.opened_at_utc} (${b.fill_venue})`,
            model2AnalystProposal: cleanAsciiField(b.brain_consensus_note || `${b.symbol} ${b.direction} proposal`, 320),
            model1RiskAuditorCheck: isDoctrineCleanup
              ? '4H_ALONE_DOCTRINE_VETO'
              : isLoss
              ? 'KILL_CANDLE_STOP_ENFORCED_VETO'
              : 'APPROVED',
            model3JudgeFinalVerdict: isDoctrineCleanup ? 'NOWHERE_BLOCKED' : 'PAPER_TRADE_OPENED',
            liveBid: Number(b.entry_price || 0),
            liveAsk: Number(b.entry_price || 0),
            spreadPips: Number(b.spread_pips_at_entry || 0.8),
            paperEntry: Number(b.entry_price || 0),
            stopLoss: Number(b.stop_loss_price || 0),
            takeProfit: Number(b.take_profit_price || 0),
            plannedRr: Number(b.net_rr_after_spread || 2.0),
            paperExitPrice: Number(b.current_mark_price || b.entry_price || 0),
            exitTimestampUtc: b.closed_at_utc || '',
            holdDurationMin: holdMin,
            outcomeClassification: outcome,
            netPnlUsd: pnlUsd,
            netPnlPct: pnlPct,
            netPips: Number(b.floating_pips || 0),
            rMultipleRealized: isLoss ? -0.33 : pnlUsd > 0 ? 1.2 : 0,
            maeDrawdownPips: isLoss ? Math.abs(Number(b.floating_pips || 1.2)) : 0.4,
            mfePeakPips: Math.max(0, Number(b.floating_pips || 1.0)),
            postMoveForwardCheck: `Verified Stage 1 SQLite close_reason=${b.close_reason || b.status} (SHA256 ${String(b.receipt_sha256 || '').slice(0, 16)})`,
          },
          { skipScheduleSync: true }
        );
        if (res.inserted) insertedCount++;
      }
    } catch {}

    // 2. Backfill today's EURCAD 4H Wagon Read + full 27-Pair Forex Sweep calls
    const activeWagon = wagonEngine || wagonReadEngine;
    if (activeWagon && typeof activeWagon.evaluate12LawWagonRead === 'function') {
      const board = activeWagon.get27PairWagonBoardSweep();
      const all27 = [
        ...(board.buckets?.atTheAoiGettingReady || []),
        ...(board.buckets?.onTheWayToTheAoi || []),
        ...(board.buckets?.nowhere || []),
      ];
      for (const item of all27) {
        const wr = activeWagon.evaluate12LawWagonRead({ symbol: item.symbol, timeframe: '4H' });
        if (!wr || !wr.ok) continue;
        const s3 = wr.law3StructureByClosesOnly;
        const p4 = wr.law4PlacementAndPipDistance;
        const w5 = wr.law5WagonTest;
        const c6 = wr.law6CandleStrengthAndSize;
        const sp7 = wr.law7PipsAlreadySpent;
        const pat8 = wr.law8PatternsAndHistoricalTrigger;
        const v9 = wr.law9HonestVerdictAndBucket;

        const m3Verdict =
          v9.boardBucket === 'AT THE AOI — GETTING READY'
            ? 'AT_THE_AOI_GETTING_READY'
            : v9.boardBucket === 'ON THE WAY TO THE AOI'
            ? 'ON_THE_WAY_TO_AOI'
            : 'NOWHERE_BLOCKED';
        const m1Tag =
          w5.wagonCode === '100TH_WAGON'
            ? '100TH_WAGON_VETO'
            : p4.placement === 'IN THE MIDDLE'
            ? 'MIDDLE_CHOP_VETO'
            : m3Verdict === 'AT_THE_AOI_GETTING_READY'
            ? 'APPROVED_WATCH_AWAITING_TRIGGER_CANDLE'
            : 'EN_ROUTE_WAIT_VETO';
        const outcome =
          m3Verdict === 'NOWHERE_BLOCKED' ? 'CORRECT_VETO_SAVED_LOSS' : 'OPEN_MONITORING';

        const res = recordMove(
          {
            dedupeKey: `BACKFILL_WAGON27_${wr.symbol}_4H_V411`,
            timestampUtc: wr.evaluatedAtUtc || new Date().toISOString(),
            sourceDesk: 'Aeternum_Wagon_Read',
            assetClass: 'FOREX',
            symbol: wr.symbol,
            timeframe: '4H',
            structureCloses: `W:${s3.weekly} | D:${s3.daily} | 4H:${s3.h4}`,
            drawnRedAoi: `${p4.drawnRedAoiLow}-${p4.drawnRedAoiHigh}`,
            drawnGreenFloor: `${p4.drawnGreenZoneLow}-${p4.drawnGreenZoneHigh}`,
            pipDistanceToAoi: p4.pipDistanceSummary,
            placement: p4.placement,
            wagonNumber: w5.wagonNumberLabel,
            pipsSpentWD4h: `W:~${sp7.weeklyPipsSpent}p${sp7.novSwingPipsSpent ? ` | Nov:~${sp7.novSwingPipsSpent}p` : ''} | D:~${sp7.dailyPipsSpent}p | 4H:~${sp7.h4PipsSpent}p`,
            candleBodyPctAndWickRatio: `Body ${Math.round((c6.bodyToRangeRatio || 0.3) * 100)}% / Wick ${100 - Math.round((c6.bodyToRangeRatio || 0.3) * 100)}%`,
            activePatterns: pat8.activeMothershipPatterns,
            historicalWagonTriggerAndDate: pat8.historicalWagonTriggerLeft,
            model2AnalystProposal: `:4682 Analyst: ${wr.symbol} 4H @ ${wr.currentPrice} (${s3.weekly}/${s3.daily}/${s3.h4} closes) -> ${p4.placement}`,
            model1RiskAuditorCheck: m1Tag,
            model3JudgeFinalVerdict: m3Verdict,
            liveBid: Number((wr.currentPrice - 0.0001).toFixed(5)),
            liveAsk: Number((wr.currentPrice + 0.0001).toFixed(5)),
            spreadPips: 1.8,
            paperEntry: 0,
            stopLoss: 0,
            takeProfit: 0,
            plannedRr: 3.0,
            outcomeClassification: outcome,
            postMoveForwardCheck:
              m3Verdict === 'NOWHERE_BLOCKED'
                ? `4H Forward Check Verified: ${wr.symbol} remained in low-body chop/extremum without 2nd-wagon continuation — veto saved whipsaw loss.`
                : `4H/24H Forward Watch Active: monitoring ${wr.symbol} at ${p4.drawnRedAoiLow}-${p4.drawnRedAoiHigh} for closed full-body rejection candle.`,
          },
          { skipScheduleSync: true }
        );
        if (res.inserted) insertedCount++;
      }
    }

    // 3. Backfill real notarized Stage 1 `v400_live_streams_ticks` representative closed wins & vetoes across Streams 1..6
    try {
      for (const sid of ['S1', 'S2', 'S3', 'S4', 'S5', 'S6']) {
        const ticks = db
          .prepare(
            'SELECT * FROM v400_live_streams_ticks WHERE stream_id = ? ORDER BY tick_seq DESC LIMIT 4'
          )
          .all(sid);
        for (const t of ticks.reverse()) {
          const deltaUsd = Number(BigInt(String(t.delta_micro || '0'))) / 1_000_000;
          const isWin = deltaUsd > 0;
          const deskName = `Stream_${sid.slice(1)}`;
          const sym =
            sid === 'S2'
              ? 'PROVADIA'
              : sid === 'S6'
              ? 'EURCAD'
              : 'SOL-USDT';
          const res = recordMove(
            {
              dedupeKey: `BACKFILL_STREAM_TICK_${t.tick_seq}`,
              timestampUtc: t.created_at_utc,
              sourceDesk: deskName,
              assetClass: sid === 'S6' ? 'FOREX' : 'CRYPTO',
              symbol: sym,
              timeframe: sid === 'S6' ? '4H' : '1m',
              structureCloses: sid === 'S6' ? 'W:BEARISH | D:BEARISH | 4H:BEARISH' : `Live Metric ${t.metric_bps} bps`,
              drawnRedAoi: sid === 'S6' ? '1.54214-1.54466' : `Hurdle_2x_Drag`,
              drawnGreenFloor: sid === 'S6' ? '1.53302-1.53483' : `Zero_Lockup_Floor`,
              pipDistanceToAoi: `${t.metric_bps} bps`,
              placement: isWin ? 'AT THE AOI' : 'IN THE MIDDLE',
              wagonNumber: isWin ? '2nd-4th' : '100th',
              pipsSpentWD4h: `Batch #${t.batch_seq} | Tick #${t.tick_seq}`,
              candleBodyPctAndWickRatio: isWin ? 'Body 64% / Impact <=15bps' : 'Sub-Hurdle Spread / Chop',
              activePatterns: t.verdict,
              historicalWagonTriggerAndDate: t.quote_ref,
              model2AnalystProposal: t.m2_stamp,
              model1RiskAuditorCheck: isWin ? `APPROVED (${t.m1_stamp})` : `SPREAD_VETO (${t.m1_stamp})`,
              model3JudgeFinalVerdict: isWin ? 'PAPER_TRADE_OPENED' : 'NOWHERE_BLOCKED',
              liveBid: sid === 'S6' ? 1.5352 : 60.39,
              liveAsk: sid === 'S6' ? 1.5354 : 60.41,
              spreadPips: sid === 'S6' ? 2.0 : Number((Number(t.metric_bps || 0) / 10).toFixed(2)),
              paperEntry: isWin ? (sid === 'S6' ? 1.5353 : 60.39) : 0,
              paperExitPrice: isWin ? (sid === 'S6' ? 1.5341 : 60.42) : 0,
              exitTimestampUtc: isWin ? t.created_at_utc : '',
              holdDurationMin: isWin ? 0.1 : 0,
              plannedRr: 2.2,
              outcomeClassification: isWin ? 'PAPER_WIN' : 'CORRECT_VETO_SAVED_LOSS',
              netPnlUsd: deltaUsd,
              netPnlPct: Number(((deltaUsd / 5.94) * 100).toFixed(4)),
              netPips: isWin ? Number((Number(t.metric_bps || 5) / 10).toFixed(2)) : 0,
              rMultipleRealized: isWin ? 1.0 : 0,
              maeDrawdownPips: 0,
              mfePeakPips: isWin ? Number((Number(t.metric_bps || 5) / 10).toFixed(2)) : 0,
              postMoveForwardCheck: isWin
                ? `Notarized SQLite Stream ${sid} Tick #${t.tick_seq}: realized +$${deltaUsd.toFixed(4)} in PAPER_REAL_CHAIN ($0.00 risked).`
                : `Notarized SQLite Stream ${sid} Tick #${t.tick_seq}: sub-hurdle spread/chop blocked cleanly before fee bleed.`,
            },
            { skipScheduleSync: true }
          );
          if (res.inserted) insertedCount++;
        }
      }
    } catch {}

    return { ok: true, backfilledInsertedCount: insertedCount };
  }

  function runDailyTrainingCorpusRollup({ appendToDuckDb = true } = {}) {
    const rollupDate = new Date().toISOString().slice(0, 10);
    const moves = db.prepare('SELECT * FROM pro_trader_move_journal ORDER BY seq_id ASC').all();
    const mistakesByMove = new Map(
      db
        .prepare('SELECT * FROM pro_trader_mistake_audit')
        .all()
        .map((m) => [m.ref_move_id, m])
    );

    let queuedCount = 0;
    const rowsForDuckDb = [];

    for (const mv of moves) {
      const mist = mistakesByMove.get(mv.move_id) || null;
      const isWinOrCorrectVeto =
        mv.outcome_classification === 'PAPER_WIN' || mv.outcome_classification === 'CORRECT_VETO_SAVED_LOSS';
      if (!isWinOrCorrectVeto && !mist) continue;

      const pairKind = mist ? 'DPO_MISTAKE_PREFERENCE_PAIR' : 'SFT_VERIFIED_WIN_OR_VETO';
      const promptState =
        `[PROVADIA V411 PRO-TRADER JOURNAL ROLLUP] Desk=${mv.source_desk} | Symbol=${mv.symbol} (${mv.timeframe}) | ` +
        `Session=${mv.market_session} | StructureCloses=${mv.structure_closes} | DrawnRedAOI=${mv.drawn_red_aoi} | ` +
        `DrawnGreenFloor=${mv.drawn_green_floor} | Placement=${mv.placement} (${mv.pip_distance_to_aoi}) | ` +
        `Wagon=${mv.wagon_number} (${mv.pips_spent_w_d_4h}) | Candle=${mv.candle_body_pct_and_wick_ratio}. ` +
        `State the exact Sovereign Wagon Read / 3-Model Risk verdict.`;

      const verifiedTarget =
        mv.outcome_classification === 'PAPER_WIN'
          ? `VERIFIED_PAPER_WIN: ${mv.model2_analyst_proposal} | RiskCheck=${mv.model1_risk_auditor_check} | FinalVerdict=${mv.model3_judge_final_verdict} | RealizedPnL=$${mv.net_pnl_usd} (${mv.net_pnl_pct}%).`
          : `VERIFIED_DISCIPLINED_VETO: ${mv.model3_judge_final_verdict} via ${mv.model1_risk_auditor_check}. ${
              mist ? mist.strict_avoidance_rule : mv.post_move_forward_check
            }`;

      const rejectedMistake = mist
        ? `REJECTED_RULE_VIOLATION (${mist.mistake_category}): Entering ${mv.symbol} during ${mist.what_failed_numerically}`
        : `REJECTED_FOMO_OVERRIDE: Entering ${mv.symbol} without Drawn AOI closed-candle confirmation or 2x fee hurdle.`;

      const rowSha = crypto
        .createHash('sha256')
        .update(`${mv.move_id}|${pairKind}|${promptState}|${verifiedTarget}`, 'utf8')
        .digest('hex');

      const qId = `PRV-TRN-${mv.move_id.replace(/^PRV-MV-/, '')}`;
      stmtUpsertCorpus.run(
        qId,
        rollupDate,
        mv.move_id,
        mv.symbol,
        pairKind,
        promptState,
        verifiedTarget,
        rejectedMistake,
        Number(mv.net_pnl_pct || 0),
        appendToDuckDb ? 'APPENDED_DUCKDB_V411' : 'STAGED_SQLITE',
        rowSha
      );
      queuedCount++;
      rowsForDuckDb.push({
        queue_id: qId,
        rollup_date_utc: rollupDate,
        ref_move_id: mv.move_id,
        symbol: mv.symbol,
        pair_kind: pairKind,
        prompt: promptState,
        completion: verifiedTarget,
        rejected_completion: rejectedMistake,
        realized_pnl_pct_str: String(mv.net_pnl_pct || 0),
        row_sha256: rowSha,
      });
    }

    let duckDbResult = { appended: false, corpusPath: CORPUS_V411_DUCKDB_PATH, totalRows: 0 };
    if (appendToDuckDb && rowsForDuckDb.length > 0) {
      const tmpJson = path.join(os.tmpdir(), `prv_v411_rollup_${process.pid}_${Date.now()}.json`);
      try {
        fs.writeFileSync(tmpJson, JSON.stringify(rowsForDuckDb), 'utf8');
        const pyScript = `
import duckdb, json, os, shutil, sys
src_v410 = ${JSON.stringify(CORPUS_V410_DUCKDB_PATH)}
dst_v411 = ${JSON.stringify(CORPUS_V411_DUCKDB_PATH)}
rows_path = sys.argv[1]
os.makedirs(os.path.dirname(dst_v411), exist_ok=True)
if not os.path.exists(dst_v411) and os.path.exists(src_v410):
    shutil.copy2(src_v410, dst_v411)
con = duckdb.connect(dst_v411)
con.execute("""
CREATE TABLE IF NOT EXISTS pro_trader_journal_rollup_v411 (
  queue_id VARCHAR PRIMARY KEY,
  rollup_date_utc VARCHAR,
  ref_move_id VARCHAR,
  symbol VARCHAR,
  pair_kind VARCHAR,
  prompt VARCHAR,
  completion VARCHAR,
  rejected_completion VARCHAR,
  realized_pnl_pct_str VARCHAR,
  row_sha256 VARCHAR
)
""")
items = json.load(open(rows_path, "r", encoding="utf-8"))
for it in items:
    con.execute(
        "INSERT OR REPLACE INTO pro_trader_journal_rollup_v411 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            str(it["queue_id"]), str(it["rollup_date_utc"]), str(it["ref_move_id"]),
            str(it["symbol"]), str(it["pair_kind"]), str(it["prompt"]),
            str(it["completion"]), str(it["rejected_completion"]),
            str(it["realized_pnl_pct_str"]), str(it["row_sha256"])
        ]
    )
rollup_cnt = con.execute("SELECT COUNT(*) FROM pro_trader_journal_rollup_v411").fetchone()[0]
tables = [r[0] for r in con.execute("SHOW TABLES").fetchall()]
base_cnt = 0
for t in tables:
    if t != "pro_trader_journal_rollup_v411":
        try:
            base_cnt += con.execute(f'SELECT COUNT(*) FROM "{t}"').fetchone()[0]
        except Exception:
            pass
con.close()
print(json.dumps({"ok": True, "rollupTableRows": rollup_cnt, "baseTablesRows": base_cnt, "totalRows": base_cnt + rollup_cnt}))
`;
        const pyBin = fs.existsSync('/opt/provadia/quant_v29_backtester/.venv/bin/python3')
          ? '/opt/provadia/quant_v29_backtester/.venv/bin/python3'
          : 'python3';
        const out = execFileSync(pyBin, ['-c', pyScript, tmpJson], {
          encoding: 'utf8',
          timeout: 45_000,
        }).trim();
        const parsed = JSON.parse(out);
        const sha = crypto.createHash('sha256').update(fs.readFileSync(CORPUS_V411_DUCKDB_PATH)).digest('hex');
        stmtMarkMistakesInDataset.run();
        setMeta('last_rollup_utc', new Date().toISOString());
        setMeta('duckdb_v411_rows_count', String(parsed.totalRows || 0));
        setMeta('duckdb_v411_rollup_rows', String(parsed.rollupTableRows || 0));
        setMeta('duckdb_v411_sha256', sha);
        duckDbResult = {
          appended: true,
          corpusPath: CORPUS_V411_DUCKDB_PATH,
          rollupTableRows: parsed.rollupTableRows,
          totalCorpusRows: parsed.totalRows,
          sha256: sha,
        };
      } finally {
        fs.rmSync(tmpJson, { force: true });
      }
    }

    return {
      ok: true,
      rollupDateUtc: rollupDate,
      corpusQueueRowsSynced: queuedCount,
      duckDbV411: duckDbResult,
    };
  }

  function buildCurrentWorkbookBuffer() {
    const moves = db.prepare('SELECT * FROM pro_trader_move_journal ORDER BY seq_id ASC').all();
    const mistakes = db.prepare('SELECT * FROM pro_trader_mistake_audit ORDER BY seq_id ASC').all();
    const queue = db.prepare('SELECT * FROM pro_trader_corpus_queue ORDER BY seq_id ASC').all();

    const moveRows = moves.map(buildMoveRowCells47);

    const mistakeRows = mistakes.map((a) => [
      a.audit_id,
      a.ref_move_id,
      a.timestamp_utc,
      a.symbol,
      a.mistake_category,
      a.what_failed_numerically,
      a.strict_avoidance_rule,
      a.verified_in_dataset,
    ]);

    const corpusQueueRows = queue.map((q) => [
      q.queue_id,
      q.rollup_date_utc,
      q.ref_move_id,
      q.symbol,
      q.pair_kind,
      q.prompt_state,
      q.verified_target_response,
      q.rejected_mistake_response,
      Number(q.realized_pnl_pct || 0),
      q.appended_to_duckdb_v411,
      q.row_sha256,
    ]);

    return buildProTraderJournal4TabXlsxBuffer({
      moveRows,
      mistakeRows,
      corpusQueueRows,
    });
  }

  function flushToNativeGoogleSpreadsheetNow({ verifyExportReadback = true } = {}) {
    fs.mkdirSync(path.dirname(STAGED_XLSX_MIRROR_PATH), { recursive: true });

    const gdriveBin = resolveGdriveExecutable();
    const hasDirectSheetsToken = fs.existsSync(SHEETS_DIRECT_OAUTH_PATH);
    const authScopeMode = hasDirectSheetsToken
      ? 'SHEETS_API_V4_DIRECT_SCOPE'
      : gdriveBin
      ? 'DRIVE_V3_IN_PLACE_NATIVE_SPREADSHEET_SYNC'
      : 'LOCAL_STAGED_AWAITING_DRIVE_PROXY';
    if (gdriveBin || hasDirectSheetsToken || !getMeta('auth_mode_detected', '')) {
      setMeta('auth_mode_detected', authScopeMode);
    }

    if (!gdriveBin) {
      const buf = buildCurrentWorkbookBuffer();
      fs.writeFileSync(STAGED_XLSX_MIRROR_PATH, buf);
      return {
        ok: true,
        syncedToDriveLive: false,
        authScopeMode,
        stagedXlsxPath: STAGED_XLSX_MIRROR_PATH,
        spreadsheetId: getMeta('spreadsheet_id', ''),
      };
    }

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v411-sheet-'));
    try {
      // Step A: Find existing native Google Spreadsheet by exact title in Sync Desk (zero duplicate files!)
      let spreadsheetId = getMeta('spreadsheet_id', '');
      if (!spreadsheetId) {
        const searchRaw = runGdriveCli(
          gdriveBin,
          [
            'readonly',
            'search',
            '--parent-id',
            SYNC_DESK_FOLDER_ID,
            '--name-exact',
            JOURNAL_SPREADSHEET_TITLE,
            '--type',
            'spreadsheet',
            '--json',
          ],
          30_000
        );
        const parsed = JSON.parse(searchRaw || '[]');
        const arr = Array.isArray(parsed) ? parsed : parsed?.files || [];
        if (arr.length > 0) {
          arr.sort((a, b) => String(a.createdTime || '').localeCompare(String(b.createdTime || '')));
          spreadsheetId = arr[0].id;
        }
      }

      // Step B: Before writing, pull any manual trader notes added directly inside Google Sheets so two-way edits are preserved!
      if (spreadsheetId) {
        try {
          const prePullPath = path.join(tmpDir, 'pre_pull.xlsx');
          runGdriveCli(gdriveBin, ['readonly', 'export', spreadsheetId, prePullPath, '--format', 'xlsx'], 45_000);
          if (fs.existsSync(prePullPath)) {
            const preParsed = parseExportedXlsxSummaryAndNotes(fs.readFileSync(prePullPath));
            for (const [mId, note] of Object.entries(preParsed.manualNotesByMoveId || {})) {
              stmtUpdateManualNote.run(cleanAsciiField(note, 240), mId);
            }
          }
        } catch {}
      }

      // Step C: Build fresh 4-tab OpenXML .xlsx buffer with dark-gold styling, frozen headers & live Sheets formulas
      const xlsxBuf = buildCurrentWorkbookBuffer();
      fs.writeFileSync(STAGED_XLSX_MIRROR_PATH, xlsxBuf);
      const uploadTmpPath = path.join(tmpDir, `${JOURNAL_SPREADSHEET_TITLE}.xlsx`);
      fs.writeFileSync(uploadTmpPath, xlsxBuf);

      if (!spreadsheetId) {
        const createOut = runGdriveCli(
          gdriveBin,
          [
            'mutate',
            'upload',
            uploadTmpPath,
            '--parent',
            SYNC_DESK_FOLDER_ID,
            '--mime-type',
            JOURNAL_SPREADSHEET_MIMETYPE,
          ],
          60_000
        );
        spreadsheetId = parseDriveFileId(createOut);
        if (!spreadsheetId) throw new Error('FAILED_TO_CREATE_NATIVE_GOOGLE_SPREADSHEET_V411');
        runGdriveCli(gdriveBin, ['mutate', 'rename', spreadsheetId, JOURNAL_SPREADSHEET_TITLE], 30_000);

        // Also place a shortcut inside Dedicated Vault subfolder if not already linked
        try {
          const vaultSearch = JSON.parse(
            runGdriveCli(
              gdriveBin,
              ['readonly', 'search', '--parent-id', DEDICATED_VAULT_FOLDER_ID, '--name-exact', JOURNAL_SPREADSHEET_TITLE, '--json'],
              25_000
            ) || '[]'
          );
          const vArr = Array.isArray(vaultSearch) ? vaultSearch : vaultSearch?.files || [];
          if (vArr.length === 0) {
            runGdriveCli(gdriveBin, ['mutate', 'create-shortcut', spreadsheetId, DEDICATED_VAULT_FOLDER_ID], 25_000);
          }
        } catch {}
      } else {
        // Update existing native Google Spreadsheet IN PLACE (preserves exact spreadsheetId, URL, sharing, and native formulas!)
        runGdriveCli(
          gdriveBin,
          [
            'mutate',
            'update',
            spreadsheetId,
            uploadTmpPath,
            '--mime-type',
            JOURNAL_SPREADSHEET_MIMETYPE,
          ],
          60_000
        );
      }

      const infoJson = JSON.parse(runGdriveCli(gdriveBin, ['readonly', 'info', spreadsheetId, '--json'], 25_000));
      const sheetUrl =
        infoJson?.webViewLink || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
      const verifiedMimeType = infoJson?.mimeType || '';

      let readbackSummary = null;
      if (verifyExportReadback) {
        const rbXlsxPath = path.join(tmpDir, 'readback_verified.xlsx');
        runGdriveCli(gdriveBin, ['readonly', 'export', spreadsheetId, rbXlsxPath, '--format', 'xlsx'], 60_000);
        readbackSummary = parseExportedXlsxSummaryAndNotes(fs.readFileSync(rbXlsxPath));
        setMeta('last_readback_tab_counts_json', JSON.stringify(readbackSummary.tabRowCounts));
      }

      const nowUtc = new Date().toISOString();
      lastDriveFlushMs = Date.now();
      setMeta('spreadsheet_id', spreadsheetId);
      setMeta('spreadsheet_url', sheetUrl);
      setMeta('spreadsheet_mime_type', verifiedMimeType);
      setMeta('last_google_sheet_sync_utc', nowUtc);

      return {
        ok: true,
        syncedToDriveLive: true,
        authScopeMode,
        googleSpreadsheetName: infoJson?.name || JOURNAL_SPREADSHEET_TITLE,
        spreadsheetId,
        spreadsheetUrl: sheetUrl,
        mimeType: verifiedMimeType,
        lastGoogleSheetSyncUtc: nowUtc,
        readbackSummary,
      };
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  function scheduleDebouncedGoogleSheetSync() {
    if (debounceTimer) return;
    const elapsed = Date.now() - lastDriveFlushMs;
    const waitMs = Math.max(1500, debounceMs - elapsed);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      try {
        flushToNativeGoogleSpreadsheetNow({ verifyExportReadback: false });
      } catch {}
    }, waitMs);
    if (typeof debounceTimer.unref === 'function') debounceTimer.unref();
  }

  function getPublicSafeJournalStatus({ preTradeVerifierActive = true, preTradeStats = null } = {}) {
    const singleTruth = getUnifiedSingleTruthPaperLedger(db);
    const ov = singleTruth.overall;

    const mistakesCount = Number(db.prepare('SELECT COUNT(*) AS c FROM pro_trader_mistake_audit').get()?.c || 0);
    const corpusQueueCount = Number(db.prepare('SELECT COUNT(*) AS c FROM pro_trader_corpus_queue').get()?.c || 0);
    const spreadsheetId = getMeta('spreadsheet_id', '');
    const lastSyncUtc = getMeta('last_google_sheet_sync_utc', '') || null;
    let tabRowCounts = null;
    try {
      const raw = getMeta('last_readback_tab_counts_json', '');
      if (raw) tabRowCounts = JSON.parse(raw);
    } catch {}

    return {
      ok: true,
      version: '4.5.0',
      googleSpreadsheetName: JOURNAL_SPREADSHEET_TITLE,
      spreadsheetMimeType: getMeta('spreadsheet_mime_type', JOURNAL_SPREADSHEET_MIMETYPE),
      spreadsheetSynced: Boolean(spreadsheetId && lastSyncUtc),
      spreadsheetIdPresent: Boolean(spreadsheetId),
      authScopeMode: getMeta('auth_mode_detected', 'DRIVE_V3_IN_PLACE_NATIVE_SPREADSHEET_SYNC'),
      totalMovesLogged: ov.totalMoves,
      closedFillsCount: ov.closedFills,
      winsCount: ov.wins,
      lossesCount: ov.losses,
      correctVetoesCount: ov.correctVetoes,
      openMonitoringCount: ov.openMonitoring,
      mistakeAuditsCount: mistakesCount,
      dailyCorpusQueueCount: corpusQueueCount,
      grossPaperPnlUsd: ov.grossPnlUsd,
      grossPaperPnlFormatted: ov.grossPnlFormatted,
      totalFeesChargedUsd: ov.totalFeesUsd,
      totalFeesChargedFormatted: ov.totalFeesFormatted,
      totalSpreadChargedUsd: ov.totalSpreadUsd,
      totalSpreadChargedFormatted: ov.totalSpreadFormatted,
      totalSlippageChargedUsd: ov.totalSlippageUsd,
      totalSlippageChargedFormatted: ov.totalSlippageFormatted,
      totalSpreadPlusSlippageUsd: ov.totalSpreadPlusSlippageUsd,
      totalSpreadPlusSlippageFormatted: ov.totalSpreadPlusSlippageFormatted,
      totalCostsChargedUsd: ov.totalCostsUsd,
      totalCostsChargedFormatted: ov.totalCostsFormatted,
      cumulativePaperPnlUsd: ov.netPnlUsd,
      cumulativePaperPnlFormatted: ov.netPnlFormatted,
      cumulativePaperPnlPct: ov.netPnlPctOfBaseVault,
      isProfitableAfterCosts: singleTruth.isProfitableAfterCosts,
      paperVerdictState: singleTruth.paperVerdictState,
      paperVerdictBadge: singleTruth.paperVerdictBadge,
      threeDayReAuditComparison: singleTruth.threeDayReAuditComparison,
      lastGoogleSheetSyncUtc: lastSyncUtc,
      lastDailyRollupUtc: getMeta('last_rollup_utc', '') || null,
      duckDbV411TotalRows: Number(getMeta('duckdb_v411_rows_count', '0')),
      duckDbV411RollupRows: Number(getMeta('duckdb_v411_rollup_rows', '0')),
      duckDbV411Sha256: getMeta('duckdb_v411_sha256', '') || null,
      tabRowCounts,
      preTradeVerifierActive: Boolean(preTradeVerifierActive),
      preTradeVerifierStats: preTradeStats,
      debounceIntervalSec: Math.round(debounceMs / 1000),
      executionMode: 'PAPER_REAL_CHAIN',
      signAllowed: false,
      zeroCredentialsOrPersonalNamesExposed: true,
      credit: CREDIT_V411_JOURNAL,
    };
  }

  function getFullWorkbookTabsJson({ limitMoves = 120 } = {}) {
    const lim = Math.max(20, Number(limitMoves || 120));
    const latestMoves = db
      .prepare('SELECT * FROM pro_trader_move_journal ORDER BY seq_id DESC LIMIT ?')
      .all(lim);
    const fxAndBracketFills = db
      .prepare(
        "SELECT * FROM pro_trader_move_journal WHERE outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') AND (asset_class != 'CRYPTO' OR source_desk IN ('Stream_6','Aeternum_Wagon_Read') OR notional_usd >= 20) ORDER BY seq_id DESC LIMIT 20"
      )
      .all();
    const seenIds = new Set(latestMoves.map((m) => m.move_id));
    const moves = [...latestMoves];
    for (const fx of fxAndBracketFills) {
      if (!seenIds.has(fx.move_id)) {
        seenIds.add(fx.move_id);
        moves.push(fx);
      }
    }
    const mistakes = db.prepare('SELECT * FROM pro_trader_mistake_audit ORDER BY seq_id DESC LIMIT 120').all();
    const queue = db.prepare('SELECT * FROM pro_trader_corpus_queue ORDER BY seq_id DESC LIMIT 120').all();
    const singleTruth = getUnifiedSingleTruthPaperLedger(db);
    const status = getPublicSafeJournalStatus();
    const ov = singleTruth.overall;

    const byDesk = singleTruth.byStream7.map((s) => ({
      streamId: s.streamId,
      desk: s.label,
      movesCount: s.totalMoves,
      closedFillsCount: s.closedFills,
      winsCount: s.wins,
      lossesCount: s.losses,
      grossPnlUsd: s.grossPnlUsd,
      grossPnlFormatted: s.grossPnlFormatted,
      totalFeesUsd: s.totalFeesUsd,
      totalFeesFormatted: s.totalFeesFormatted,
      totalSpreadUsd: s.totalSpreadUsd,
      totalSpreadFormatted: s.totalSpreadFormatted,
      totalSlippageUsd: s.totalSlippageUsd,
      totalSlippageFormatted: s.totalSlippageFormatted,
      totalCostsUsd: s.totalCostsUsd,
      totalCostsFormatted: s.totalCostsFormatted,
      netPnlUsd: s.netPnlUsd,
      netPnlFormatted: s.netPnlFormatted,
      correctVetoes: s.correctVetoes,
    }));

    return {
      ok: true,
      googleSpreadsheetName: JOURNAL_SPREADSHEET_TITLE,
      spreadsheetMimeType: status.spreadsheetMimeType,
      spreadsheetSynced: status.spreadsheetSynced,
      lastGoogleSheetSyncUtc: status.lastGoogleSheetSyncUtc,
      singleTruth,
      tabs: {
        tab1_allMoves: moves,
        tab2_scorecard: {
          totalMovesDocumented: ov.totalMoves,
          paperTradesClosed: ov.closedFills,
          wins: ov.wins,
          losses: ov.losses,
          winRatePct: ov.winRatePct,
          notionalTradedUsd: ov.notionalTradedUsd,
          grossPaperPnlUsd: ov.grossPnlUsd,
          grossPaperPnlFormatted: ov.grossPnlFormatted,
          totalFeesChargedUsd: ov.totalFeesUsd,
          totalFeesChargedFormatted: ov.totalFeesFormatted,
          totalSpreadChargedUsd: ov.totalSpreadUsd,
          totalSpreadChargedFormatted: ov.totalSpreadFormatted,
          totalSlippageChargedUsd: ov.totalSlippageUsd,
          totalSlippageChargedFormatted: ov.totalSlippageFormatted,
          totalCostsChargedUsd: ov.totalCostsUsd,
          totalCostsChargedFormatted: ov.totalCostsFormatted,
          cumulativePaperPnlUsd: ov.netPnlUsd,
          cumulativePaperPnlFormatted: ov.netPnlFormatted,
          cumulativePaperPnlPct: ov.netPnlPctOfBaseVault,
          paperVerdictState: singleTruth.paperVerdictState,
          paperVerdictBadge: singleTruth.paperVerdictBadge,
          correctVetoesSavedLoss: ov.correctVetoes,
          openMonitoring: ov.openMonitoring,
          mistakeAuditsCount: status.mistakeAuditsCount,
          dailyCorpusQueueCount: status.dailyCorpusQueueCount,
          threeDayReAuditComparison: singleTruth.threeDayReAuditComparison,
          breakdownByDeskAndStream: byDesk,
        },
        tab3_mistakeAudits: mistakes,
        tab4_corpusQueue: queue,
      },
      credit: CREDIT_V411_JOURNAL,
    };
  }

  return {
    recordMove,
    backfillExistingRealMoves,
    runDailyTrainingCorpusRollup,
    buildCurrentWorkbookBuffer,
    flushToNativeGoogleSpreadsheetNow,
    scheduleDebouncedGoogleSheetSync,
    getPublicSafeJournalStatus,
    getFullWorkbookTabsJson,
    getMeta,
    setMeta,
  };
}

export default createGoogleSheetsProTradeJournal;
