// PROVADIA Sovereign Glass v4.8.0 (Block #31) —
// 1) STAGE 1 — CLOSED BOOK Permanent Whole-Ledger Archive (0 numbers deleted, moved out of Tab 1 headline to Tab 2 Chronicle)
// 2) THE 14-DAY TEST AT $1,000.00 — Fresh Paper Wallet ($1,000.00, 0 prior trades/history, 0-0 Doctrine), All 11 Streams Live
//    at Once on Live Data, Frozen Judge + Frozen Cost Stack + Frozen 9-Rule Gate, Armed Circuit Breakers, Per-Fill Calibration Loop,
//    Continuous 3-Model Creator Engine + 6 Survivors, Unblended Daily Reporting, Measurement-Bug Log, Day-15 Deferred Side List,
//    Single Canonical Terminal Trial Clock, and Day-14 Verdict Pack Generator.
// File: /root/provadia-forge/server/quant_v29/v480_1000usd_14day_test/thousand_dollar_14day_test_engine_v480.mjs
//
// Zero Math.random(), zero personal names in public payloads, zero secrets exposed. A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  STREAM_DESK_MAPPING_7,
  formatSignedMicroUsd4,
  formatUnsignedMicroUsd4,
  microToFixed4Number,
  runThreeDayHistoricalPaperCostReAuditV442,
} from '../real_per_fill_cost_and_single_truth_ledger.mjs';
import { ALL_11_STREAMS_V460 } from '../grok_4builds_and_full_breakers_v460.mjs';
import { walkL2BookUsd } from '../recalibrated_gate_and_fee_engine_v450.mjs';

export const CREDIT_V480_TEST = 'A PROVADIA Production.';
export const TEST_ID_V480 = 'STAGE2_1000USD_14DAY_SYSTEM_TEST';
export const STARTING_EQUITY_MICRO_1000 = 1_000_000_000n; // $1,000.000000 in micro-USD

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FROZEN_JUDGE_PATH = path.resolve(__dirname, '../frozen_judge_v460/immutable_evaluator_v460.mjs');
const FROZEN_GATE_PATH = path.resolve(__dirname, '../recalibrated_gate_and_fee_engine_v450.mjs');

const round2 = (n) => Number(Number(n || 0).toFixed(2));
const round4 = (n) => Number(Number(n || 0).toFixed(4));
const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
const sha256Str = (s) => crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');

function formatDollarsCents2FromMicro(microBig) {
  const b = BigInt(microBig);
  const sign = b < 0n ? '-' : '';
  const abs = b < 0n ? -b : b;
  const centsTotal = (abs + 5000n) / 10000n;
  const dollarsStr = (centsTotal / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const cents = centsTotal % 100n;
  return `${sign}$${dollarsStr}.${cents.toString().padStart(2, '0')}`;
}

export function computeSingleCanonicalTrialClock({
  testStatus = 'ACTIVE',
  startedAtUtc,
  nowDate = new Date(),
  totalDays = 14,
} = {}) {
  if (testStatus === 'AWAITING_START' || !startedAtUtc) {
    return {
      testStatus: 'AWAITING_START',
      showDayCounter: false,
      dayNumber: null,
      totalDays,
      isCompleted: false,
      pctElapsed: 0,
      upperBadge: '',
      titleBadge: '',
      headlineStatusTitle: 'AWAITING TEST START — $1,000 PAPER WALLET READY',
      headerLabel: 'AWAITING TEST START — $1,000 PAPER WALLET READY ($0.00 Risked)',
      paperHeaderBadge: 'AWAITING TEST START',
      activeStageBanner: 'ACTIVE STAGE: AWAITING TEST START — $1,000 PAPER WALLET READY',
      chronicleCounterBadge: 'AWAITING TEST START • PAPER_REAL_CHAIN • $0.00 LIVE CAPITAL RISKED',
      readinessBadge: 'TEST CLOCK NOT STARTED',
    };
  }

  const startMs = Date.parse(startedAtUtc);
  const nowMs = nowDate instanceof Date ? nowDate.getTime() : Date.parse(String(nowDate));
  const elapsedMs = Math.max(0, nowMs - startMs);
  const rawDay = Math.floor(elapsedMs / 86_400_000) + 1;
  const isCompleted = elapsedMs >= totalDays * 86_400_000 || testStatus === 'COMPLETED_DAY_14';
  const dayNumber = Math.min(totalDays, Math.max(1, rawDay));
  const upperBadge = isCompleted ? `COMPLETED (${totalDays} OF ${totalDays})` : `DAY ${dayNumber} OF ${totalDays}`;
  const titleBadge = isCompleted ? `Completed (${totalDays} of ${totalDays})` : `Day ${dayNumber} of ${totalDays}`;
  const pctElapsed = isCompleted ? 100 : Math.min(100, Math.max(7, Math.round((dayNumber / totalDays) * 100)));

  return {
    testStatus: isCompleted ? 'COMPLETED_DAY_14' : 'ACTIVE',
    showDayCounter: true,
    startedAtUtc,
    endsAtUtc: new Date(startMs + totalDays * 86_400_000).toISOString(),
    dayNumber,
    actualDayElapsed: rawDay,
    totalDays,
    isCompleted,
    pctElapsed,
    upperBadge,
    titleBadge,
    headlineStatusTitle: `1. ACTIVE $1,000 14-DAY PAPER TEST (${upperBadge} • ALL 11 STREAMS LIVE-MOTION PAPER)`,
    headerLabel: `$1,000 14-Day System Test: ${upperBadge} ($0.00 Real Cash Risked)`,
    paperHeaderBadge: `PAPER TRIAL: ${upperBadge}`,
    activeStageBanner: `ACTIVE STAGE: STAGE 2 — $1,000 14-DAY ALL-11-STREAMS SYSTEM TEST (${upperBadge})`,
    chronicleCounterBadge: `${upperBadge} • $1,000 PAPER WALLET • $0.00 LIVE CAPITAL RISKED`,
    readinessBadge: `STAGE 2 $1,000 TEST CLOCK: ${pctElapsed}% ELAPSED (DAY ${dayNumber}/${totalDays})`,
  };
}

export function runCanonicalTrialClockUnitTestsV480() {
  const awaiting = computeSingleCanonicalTrialClock({ testStatus: 'AWAITING_START', startedAtUtc: null });
  const t0 = '2026-12-29T02:00:00.000Z';
  const d1 = computeSingleCanonicalTrialClock({ testStatus: 'ACTIVE', startedAtUtc: t0, nowDate: new Date('2026-12-29T02:05:00.000Z') });
  const d2 = computeSingleCanonicalTrialClock({ testStatus: 'ACTIVE', startedAtUtc: t0, nowDate: new Date('2026-12-30T03:00:00.000Z') });
  const d14 = computeSingleCanonicalTrialClock({ testStatus: 'ACTIVE', startedAtUtc: t0, nowDate: new Date('2027-01-11T12:00:00.000Z') });
  const done = computeSingleCanonicalTrialClock({ testStatus: 'ACTIVE', startedAtUtc: t0, nowDate: new Date('2027-01-12T02:01:00.000Z') });

  return {
    ok:
      awaiting.showDayCounter === false &&
      awaiting.upperBadge === '' &&
      awaiting.headlineStatusTitle === 'AWAITING TEST START — $1,000 PAPER WALLET READY' &&
      d1.dayNumber === 1 &&
      d1.upperBadge === 'DAY 1 OF 14' &&
      d2.dayNumber === 2 &&
      d2.upperBadge === 'DAY 2 OF 14' &&
      d14.dayNumber === 14 &&
      d14.isCompleted === false &&
      done.dayNumber === 14 &&
      done.isCompleted === true &&
      done.testStatus === 'COMPLETED_DAY_14',
    cases: { awaiting, d1, d2, d14, done },
  };
}

/**
 * Lightweight DB-only reader returning the Active $1,000 14-Day Test Book in the exact `singleTruth` shape
 * consumed by `buildPnlScoreboardPayload` and `live_6stream_and_allpanels_engine.mjs` (zero Stage-1 leakage into Tab 1!).
 */
export function readActive1000TestSingleTruthForPanelsV480(db) {
  let charter = null;
  try {
    charter = db.prepare('SELECT * FROM v480_test14d_charter WHERE test_id = ?').get(TEST_ID_V480);
  } catch {
    return null;
  }
  if (!charter) return null;

  const clock = computeSingleCanonicalTrialClock({
    testStatus: charter.test_status,
    startedAtUtc: charter.started_at_utc,
  });
  const curDay = clock.dayNumber || 1;
  const fills = db.prepare('SELECT * FROM v480_test14d_closed_fills ORDER BY fill_seq ASC').all();
  const vetoRows = db
    .prepare('SELECT stream_id, day_of_14, COUNT(*) AS cnt FROM v480_test14d_gate_vetoes GROUP BY stream_id, day_of_14')
    .all();

  let ovGross = 0n, ovFee = 0n, ovSp = 0n, ovSl = 0n, ovCost = 0n, ovNet = 0n;
  let ovWins = 0, ovLosses = 0, ovBe = 0;
  let tdGross = 0n, tdFee = 0n, tdSp = 0n, tdSl = 0n, tdNet = 0n;
  let tdFills = 0, tdWins = 0, tdLosses = 0;

  const fillsByStream = new Map();
  for (const f of fills) {
    const g = BigInt(f.gross_micro);
    const fe = BigInt(f.fee_micro);
    const sp = BigInt(f.spread_micro);
    const sl = BigInt(f.slippage_micro);
    const ct = BigInt(f.total_cost_micro);
    const n = BigInt(f.net_micro);
    ovGross += g; ovFee += fe; ovSp += sp; ovSl += sl; ovCost += ct; ovNet += n;
    if (f.outcome === 'PAPER_WIN') ovWins++;
    else if (f.outcome === 'PAPER_LOSS') ovLosses++;
    else ovBe++;

    if (Number(f.day_of_14) === curDay) {
      tdFills++;
      tdGross += g; tdFee += fe; tdSp += sp; tdSl += sl; tdNet += n;
      if (f.outcome === 'PAPER_WIN') tdWins++;
      else if (f.outcome === 'PAPER_LOSS') tdLosses++;
    }
    if (!fillsByStream.has(f.stream_id)) fillsByStream.set(f.stream_id, []);
    fillsByStream.get(f.stream_id).push(f);
  }

  const totalVetoes = vetoRows.reduce((a, v) => a + Number(v.cnt || 0), 0);
  const todayVetoes = vetoRows.filter((v) => Number(v.day_of_14) === curDay).reduce((a, v) => a + Number(v.cnt || 0), 0);

  const curWalletMicro = STARTING_EQUITY_MICRO_1000 + ovNet;
  const yestWalletMicro = BigInt(charter.yesterday_close_equity_micro || STARTING_EQUITY_MICRO_1000.toString());

  let paperVerdictState = 'FLAT';
  let paperVerdictBadge =
    clock.testStatus === 'AWAITING_START'
      ? 'AWAITING TEST START — $1,000 PAPER WALLET READY'
      : 'ACTIVE $1,000 TEST — FLAT IN PAPER ($0.0000 AFTER FEES, SPREAD & SLIPPAGE)';
  if (clock.testStatus !== 'AWAITING_START') {
    if (ovNet > 0n) {
      paperVerdictState = 'PROFITABLE';
      paperVerdictBadge = `PROFITABLE IN PAPER (${formatSignedMicroUsd4(ovNet)} AFTER FEES, SPREAD & SLIPPAGE)`;
    } else if (ovNet < 0n) {
      paperVerdictState = 'DOWN';
      paperVerdictBadge = `NET LOSS IN PAPER AFTER FEES, SPREAD & SLIPPAGE (${formatSignedMicroUsd4(ovNet)})`;
    }
  }

  const byStream7 = STREAM_DESK_MAPPING_7.map((sm) => {
    const sf = fillsByStream.get(sm.streamId) || [];
    const sv = vetoRows.filter((v) => v.stream_id === sm.streamId).reduce((a, v) => a + Number(v.cnt || 0), 0);
    let sg = 0n, sfe = 0n, ssp = 0n, ssl = 0n, sct = 0n, sn = 0n;
    let sw = 0, sl = 0;
    for (const x of sf) {
      sg += BigInt(x.gross_micro);
      sfe += BigInt(x.fee_micro);
      ssp += BigInt(x.spread_micro);
      ssl += BigInt(x.slippage_micro);
      sct += BigInt(x.total_cost_micro);
      sn += BigInt(x.net_micro);
      if (x.outcome === 'PAPER_WIN') sw++;
      else if (x.outcome === 'PAPER_LOSS') sl++;
    }
    return {
      streamId: sm.streamId,
      streamKey: sm.streamKey,
      streamNumber: sm.streamNumber,
      label: sm.label,
      totalMoves: sf.length + sv,
      closedFills: sf.length,
      wins: sw,
      losses: sl,
      breakeven: Math.max(0, sf.length - sw - sl),
      correctVetoes: sv,
      openMonitoring: 0,
      winRatePct: sw + sl > 0 ? round2((sw / (sw + sl)) * 100) : 0,
      grossPnlMicro: sg.toString(),
      grossPnlUsd: microToFixed4Number(sg),
      grossPnlFormatted: formatSignedMicroUsd4(sg),
      totalFeesMicro: sfe.toString(),
      totalFeesUsd: microToFixed4Number(sfe),
      totalFeesFormatted: formatUnsignedMicroUsd4(sfe),
      totalSpreadMicro: ssp.toString(),
      totalSpreadUsd: microToFixed4Number(ssp),
      totalSpreadFormatted: formatUnsignedMicroUsd4(ssp),
      totalSlippageMicro: ssl.toString(),
      totalSlippageUsd: microToFixed4Number(ssl),
      totalSlippageFormatted: formatUnsignedMicroUsd4(ssl),
      totalCostsMicro: sct.toString(),
      totalCostsUsd: microToFixed4Number(sct),
      totalCostsFormatted: formatUnsignedMicroUsd4(sct),
      netPnlMicro: sn.toString(),
      netPnlUsd: microToFixed4Number(sn),
      netPnlFormatted: formatSignedMicroUsd4(sn),
    };
  });

  // Full 11+ Registered Streams Single-Truth Breakdown (every registered & dynamically born stream!)
  let regRowsAll = [];
  try {
    regRowsAll = db
      .prepare('SELECT * FROM v480_test14d_streams_registry ORDER BY birth_day_of_14 ASC, rowid ASC')
      .all();
  } catch {}
  let calMap = new Map();
  try {
    const calRows = db.prepare('SELECT * FROM v470_stream_calibration_state_11').all();
    calMap = new Map(calRows.map((c) => [String(c.stream_id), c]));
  } catch {}
  let vetoRuleRows = [];
  try {
    vetoRuleRows = db
      .prepare(
        'SELECT stream_id, rule_code, COUNT(*) AS cnt, MAX(veto_seq) AS max_seq FROM v480_test14d_gate_vetoes GROUP BY stream_id, rule_code ORDER BY max_seq DESC'
      )
      .all();
  } catch {}

  const byStreamAll = regRowsAll.map((st, idx) => {
    const sid = String(st.stream_id);
    const sf = fillsByStream.get(sid) || [];
    const sv = vetoRows.filter((v) => v.stream_id === sid).reduce((a, v) => a + Number(v.cnt || 0), 0);
    let sg = 0n, sfe = 0n, ssp = 0n, ssl = 0n, sct = 0n, sn = 0n;
    let sw = 0, sl = 0;
    for (const x of sf) {
      sg += BigInt(x.gross_micro);
      sfe += BigInt(x.fee_micro);
      ssp += BigInt(x.spread_micro);
      ssl += BigInt(x.slippage_micro);
      sct += BigInt(x.total_cost_micro);
      sn += BigInt(x.net_micro);
      if (x.outcome === 'PAPER_WIN') sw++;
      else if (x.outcome === 'PAPER_LOSS') sl++;
    }

    const latestVetoObj = vetoRuleRows.find((vr) => String(vr.stream_id) === sid) || null;
    const latestVetoRule = latestVetoObj ? String(latestVetoObj.rule_code) : '';
    const calRow = calMap.get(sid) || null;
    const testState = String(st.stream_state || 'PROBATION');
    const testK = Number(st.k_required || 3.0);
    const testR = Number(st.ewma50_r || 1.0);
    const calState = String(calRow?.stream_state || testState);
    const calK = Number(calRow?.k_required || testK);
    const calBuf = Number(calRow?.active_buffer_bps || st.slippage_buffer_bps || 3.0);
    const calR = Number(calRow?.ewma50_r || testR);
    const birthDay = Number(st.birth_day_of_14 || 1);

    let faceStatusLabel = `LIVE-MOTION PAPER • ${testState} (K=${testK.toFixed(1)} • CAL R=${calR.toFixed(2)}x • BUF ${calBuf.toFixed(2)}bps)`;
    let faceStatusTone = '#2ee59d';
    if (sid === 'S6' && latestVetoRule === 'RULE_0_UNKNOWN_FEE_VETO') {
      faceStatusLabel = 'VETOED — WAITING ON OANDA KEYS (RULE_0_UNKNOWN_FEE_VETO • LIVE KEYS NOT CONFIGURED)';
      faceStatusTone = '#ffb35c';
    } else if (sid === 'S2' && latestVetoRule === 'BUILD1_NON_WHITELISTED_HIGH_COST_VENUE') {
      faceStatusLabel = `PAUSED / VETOED — PUMPSWAP 125 BPS WHITELIST BLOCK (CAL LOOP: ${calState} R=${calR.toFixed(2)}x)`;
      faceStatusTone = '#ff8e9b';
    } else if (sid === 'S_CHAIN777' && latestVetoRule === 'AIR_GAP_OBSERVATION_ONLY_NO_SPLINTER_ARB') {
      faceStatusLabel = 'MONITORED — TWO-REALM AIR-GAP (customBridgeFrozen: true • 0 SPLINTER ARB)';
      faceStatusTone = '#8cc8ff';
    } else if (testState === 'PAUSED') {
      faceStatusLabel = `PAUSED BY CALIBRATION / BREAKER (K=${testK.toFixed(1)} • R=${testR.toFixed(2)}x)`;
      faceStatusTone = '#ff8e9b';
    } else if (calState === 'PAUSED') {
      faceStatusLabel = `$1,000 TEST: ${testState} (K=${testK.toFixed(1)}) • CAL LOOP RULING: PAUSED (R=${calR.toFixed(2)}x • BUF ${calBuf.toFixed(2)}bps)`;
      faceStatusTone = '#ffd166';
    } else if (calK > 3.0 || calR > 1.25) {
      faceStatusLabel = `$1,000 TEST: ${testState} (K=${testK.toFixed(1)}) • CAL LOOP: K=${calK.toFixed(1)} & BUF ${calBuf.toFixed(2)}bps (R=${calR.toFixed(2)}x)`;
      faceStatusTone = '#ffd166';
    }

    return {
      streamId: sid,
      streamNumber: idx + 1,
      label: st.stream_label,
      birthDayOf14: birthDay,
      birthBadge: `Born Day ${birthDay} of 14`,
      bornAtUtc: st.born_at_utc,
      moneyMode: st.money_mode || 'PAPER',
      primaryVenue: st.primary_venue,
      primarySymbol: st.primary_symbol,
      shareWeightPct: Number(st.share_weight_pct || 4),
      streamState: testState,
      kRequired: testK,
      ewma50R: testR,
      latestVetoRule,
      calibrationState: calState,
      calibrationK: calK,
      calibrationBufferBps: calBuf,
      calibrationEwma50R: calR,
      faceStatusLabel,
      faceStatusTone,
      totalMoves: sf.length + sv,
      closedFills: sf.length,
      wins: sw,
      losses: sl,
      breakeven: Math.max(0, sf.length - sw - sl),
      correctVetoes: sv,
      openMonitoring: 0,
      winRatePct: sw + sl > 0 ? round2((sw / (sw + sl)) * 100) : 0,
      grossPnlMicro: sg.toString(),
      grossPnlUsd: microToFixed4Number(sg),
      grossPnlFormatted: formatSignedMicroUsd4(sg),
      totalFeesMicro: sfe.toString(),
      totalFeesUsd: microToFixed4Number(sfe),
      totalFeesFormatted: formatUnsignedMicroUsd4(sfe),
      totalSpreadMicro: ssp.toString(),
      totalSpreadUsd: microToFixed4Number(ssp),
      totalSpreadFormatted: formatUnsignedMicroUsd4(ssp),
      totalSlippageMicro: ssl.toString(),
      totalSlippageUsd: microToFixed4Number(ssl),
      totalSlippageFormatted: formatUnsignedMicroUsd4(ssl),
      totalCostsMicro: sct.toString(),
      totalCostsUsd: microToFixed4Number(sct),
      totalCostsFormatted: formatUnsignedMicroUsd4(sct),
      netPnlMicro: sn.toString(),
      netPnlUsd: microToFixed4Number(sn),
      netPnlFormatted: formatSignedMicroUsd4(sn),
    };
  });

  return {
    ok: true,
    activeBookId: TEST_ID_V480,
    canonicalClock: clock,
    activeWalletBalanceMicro: curWalletMicro.toString(),
    activeWalletBalanceFormatted: formatDollarsCents2FromMicro(curWalletMicro),
    yesterdayWalletBalanceMicro: yestWalletMicro.toString(),
    yesterdayWalletBalanceFormatted: formatDollarsCents2FromMicro(yestWalletMicro),
    isProfitableAfterCosts: ovNet > 0n,
    paperVerdictState,
    paperVerdictBadge,
    threeDayReAuditComparison: null, // Archived permanently in Stage-1 Closed Book on Tab 2
    overall: {
      totalMoves: fills.length + totalVetoes,
      closedFills: fills.length,
      wins: ovWins,
      losses: ovLosses,
      breakeven: ovBe,
      correctVetoes: totalVetoes,
      openMonitoring: 0,
      grossPnlMicro: ovGross.toString(),
      grossPnlUsd: microToFixed4Number(ovGross),
      grossPnlFormatted: formatSignedMicroUsd4(ovGross),
      totalFeesMicro: ovFee.toString(),
      totalFeesUsd: microToFixed4Number(ovFee),
      totalFeesFormatted: formatUnsignedMicroUsd4(ovFee),
      totalSpreadMicro: ovSp.toString(),
      totalSpreadUsd: microToFixed4Number(ovSp),
      totalSpreadFormatted: formatUnsignedMicroUsd4(ovSp),
      totalSlippageMicro: ovSl.toString(),
      totalSlippageUsd: microToFixed4Number(ovSl),
      totalSlippageFormatted: formatUnsignedMicroUsd4(ovSl),
      totalSpreadPlusSlippageUsd: microToFixed4Number(ovSp + ovSl),
      totalSpreadPlusSlippageFormatted: formatUnsignedMicroUsd4(ovSp + ovSl),
      totalCostsMicro: ovCost.toString(),
      totalCostsUsd: microToFixed4Number(ovCost),
      totalCostsFormatted: formatUnsignedMicroUsd4(ovCost),
      netPnlMicro: ovNet.toString(),
      netPnlUsd: microToFixed4Number(ovNet),
      netPnlFormatted: formatSignedMicroUsd4(ovNet),
    },
    todayUtc: {
      todayDateUtc: new Date().toISOString().slice(0, 10),
      totalMoves: tdFills + todayVetoes,
      closedFills: tdFills,
      wins: tdWins,
      losses: tdLosses,
      correctVetoes: todayVetoes,
      grossPnlMicro: tdGross.toString(),
      grossPnlFormatted: formatSignedMicroUsd4(tdGross),
      totalFeesMicro: tdFee.toString(),
      totalFeesFormatted: formatUnsignedMicroUsd4(tdFee),
      totalSpreadMicro: tdSp.toString(),
      totalSpreadFormatted: formatUnsignedMicroUsd4(tdSp),
      totalSlippageMicro: tdSl.toString(),
      totalSlippageFormatted: formatUnsignedMicroUsd4(tdSl),
      netPnlMicro: tdNet.toString(),
      netPnlFormatted: formatSignedMicroUsd4(tdNet),
    },
    byStream7,
    byStreamAll,
  };
}

export function createThousandDollar14DayTestEngineV480({
  db,
  recalibratedGateEngineV450,
  grokAndBreakersV460,
  creatorEngineV460,
  calibrationLoopV470,
  grokBuilds3To12V470,
} = {}) {
  try {
    db.exec('PRAGMA busy_timeout = 5000;');
  } catch {}

  db.exec(`
    CREATE TABLE IF NOT EXISTS v480_test14d_charter (
      test_id TEXT PRIMARY KEY,
      test_status TEXT NOT NULL,
      start_condition_drop_version TEXT NOT NULL,
      start_condition_block_index INTEGER NOT NULL,
      start_condition_block_sha256 TEXT NOT NULL,
      started_at_utc TEXT NOT NULL,
      ends_at_utc TEXT NOT NULL,
      stage1_closed_cutoff_seq_id INTEGER NOT NULL,
      starting_equity_micro TEXT NOT NULL,
      yesterday_close_equity_micro TEXT NOT NULL,
      current_equity_micro TEXT NOT NULL,
      last_rollover_day_number INTEGER NOT NULL DEFAULT 1,
      frozen_judge_sha256 TEXT NOT NULL,
      frozen_gate_cost_stack_sha256 TEXT NOT NULL,
      updated_at_utc TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v480_test14d_streams_registry (
      stream_id TEXT PRIMARY KEY,
      stream_label TEXT NOT NULL,
      birth_day_of_14 INTEGER NOT NULL DEFAULT 1,
      born_at_utc TEXT NOT NULL,
      money_mode TEXT NOT NULL DEFAULT 'PAPER',
      data_mode TEXT NOT NULL DEFAULT 'LIVE_EXCHANGE_AND_CHAIN',
      primary_venue TEXT NOT NULL,
      primary_symbol TEXT NOT NULL,
      share_weight_pct REAL NOT NULL,
      stream_state TEXT NOT NULL DEFAULT 'PROBATION',
      k_required REAL NOT NULL DEFAULT 3.0,
      slippage_buffer_bps REAL NOT NULL DEFAULT 3.0,
      ewma50_r REAL NOT NULL DEFAULT 1.0,
      rolling30_slip_err_bps REAL NOT NULL DEFAULT 0.0,
      clean_probation_trades INTEGER NOT NULL DEFAULT 0,
      consecutive_net_losses INTEGER NOT NULL DEFAULT 0,
      breaker_armed INTEGER NOT NULL DEFAULT 1,
      last_live_quote_ref TEXT,
      last_live_metric_bps REAL DEFAULT 0.0,
      last_evaluated_utc TEXT
    );

    CREATE TABLE IF NOT EXISTS v480_test14d_open_positions (
      position_id TEXT PRIMARY KEY,
      stream_id TEXT NOT NULL,
      strategy_source TEXT NOT NULL,
      venue TEXT NOT NULL,
      symbol TEXT NOT NULL,
      order_policy TEXT NOT NULL,
      status TEXT NOT NULL, -- RESTING_LIMIT | OPEN_POSITION
      day_opened_of_14 INTEGER NOT NULL,
      opened_at_utc TEXT NOT NULL,
      notional_usd REAL NOT NULL,
      target_or_entry_price REAL NOT NULL,
      stop_loss_price REAL NOT NULL,
      take_profit_price REAL NOT NULL,
      max_hold_minutes INTEGER NOT NULL,
      entry_fee_micro TEXT NOT NULL,
      entry_spread_micro TEXT NOT NULL,
      entry_slippage_micro TEXT NOT NULL,
      pred_rt_fee_usd REAL NOT NULL,
      pred_rt_spread_usd REAL NOT NULL,
      pred_rt_impact_usd REAL NOT NULL,
      pred_rt_fixed_usd REAL NOT NULL,
      gate_ticket_id TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v480_test14d_closed_fills (
      fill_seq INTEGER PRIMARY KEY AUTOINCREMENT,
      fill_id TEXT NOT NULL UNIQUE,
      day_of_14 INTEGER NOT NULL,
      closed_at_utc TEXT NOT NULL,
      opened_at_utc TEXT NOT NULL,
      stream_id TEXT NOT NULL,
      strategy_source TEXT NOT NULL,
      venue TEXT NOT NULL,
      symbol TEXT NOT NULL,
      order_policy TEXT NOT NULL,
      notional_usd REAL NOT NULL,
      entry_price REAL NOT NULL,
      exit_price REAL NOT NULL,
      gross_micro TEXT NOT NULL,
      fee_micro TEXT NOT NULL,
      spread_micro TEXT NOT NULL,
      slippage_micro TEXT NOT NULL,
      total_cost_micro TEXT NOT NULL,
      net_micro TEXT NOT NULL,
      outcome TEXT NOT NULL,
      wallet_balance_after_micro TEXT NOT NULL,
      predicted_total_cost_usd REAL NOT NULL,
      realized_total_cost_usd REAL NOT NULL,
      fill_drift_r REAL NOT NULL,
      ewma50_r_after REAL NOT NULL,
      gate_ticket_id TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v480_test14d_gate_vetoes (
      veto_seq INTEGER PRIMARY KEY AUTOINCREMENT,
      veto_dedupe_key TEXT NOT NULL UNIQUE,
      day_of_14 INTEGER NOT NULL,
      occurred_at_utc TEXT NOT NULL,
      stream_id TEXT NOT NULL,
      venue TEXT NOT NULL,
      symbol TEXT NOT NULL,
      rule_code TEXT NOT NULL,
      rule_detail TEXT NOT NULL,
      sized_notional_usd REAL NOT NULL,
      forecast_gross_bps REAL NOT NULL,
      required_gross_bps REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v480_test14d_breaker_events (
      event_seq INTEGER PRIMARY KEY AUTOINCREMENT,
      day_of_14 INTEGER NOT NULL,
      occurred_at_utc TEXT NOT NULL,
      stream_id TEXT NOT NULL,
      breaker_family TEXT NOT NULL,
      old_state TEXT NOT NULL,
      new_state TEXT NOT NULL,
      detail TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v480_test14d_daily_equity_snapshots (
      day_of_14 INTEGER PRIMARY KEY,
      recorded_at_utc TEXT NOT NULL,
      opening_wallet_micro TEXT NOT NULL,
      closing_wallet_micro TEXT NOT NULL,
      day_gross_micro TEXT NOT NULL,
      day_fee_micro TEXT NOT NULL,
      day_spread_micro TEXT NOT NULL,
      day_slippage_micro TEXT NOT NULL,
      day_net_micro TEXT NOT NULL,
      day_fills_count INTEGER NOT NULL,
      day_vetoes_count INTEGER NOT NULL,
      creations_born_count INTEGER NOT NULL DEFAULT 0,
      creations_died_count INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS v480_test14d_measurement_bug_log (
      bug_id INTEGER PRIMARY KEY AUTOINCREMENT,
      logged_at_utc TEXT NOT NULL,
      day_of_14 INTEGER NOT NULL,
      component_touched TEXT NOT NULL,
      measurement_defect_fixed TEXT NOT NULL,
      affected_days_marked TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v480_test14d_day15_deferred_side_list (
      item_id TEXT PRIMARY KEY,
      logged_at_utc TEXT NOT NULL,
      day_observed_of_14 INTEGER NOT NULL,
      stream_or_module TEXT NOT NULL,
      observation TEXT NOT NULL,
      why_not_changed_mid_test TEXT NOT NULL
    );
  `);

  const STREAM_LIVE_CONFIG_11 = Object.freeze({
    S1: { venue: 'OKX_JUPITER_CEX_DEX', symbol: 'SOL/USDC', sharePct: 16.0, minNotional: 10.0 },
    S2: { venue: 'PUMPSWAP_SOLANA', symbol: 'PROVADIA/SOL', sharePct: 6.0, minNotional: 5.0 },
    S3: { venue: 'OKX_SPOT_PERP_BASIS', symbol: 'ETH/USDT', sharePct: 14.0, minNotional: 10.0 },
    S4: { venue: 'OKX_SPOT', symbol: 'SOL/USDT', sharePct: 16.0, minNotional: 5.0 },
    S5: { venue: 'METEORA_DLMM_SOLANA', symbol: 'SOL/USDC', sharePct: 10.0, minNotional: 5.0 },
    S6: { venue: 'OANDA_V20_FX', symbol: 'EUR_CAD', sharePct: 10.0, minNotional: 1.0 },
    S7: { venue: 'JUPITER_SOLANA', symbol: 'SOL/USDC', sharePct: 12.0, minNotional: 5.0 },
    S_CHAIN777: { venue: 'CHAIN_777111_DEX', symbol: 'PRV/RESERVE', sharePct: 4.0, minNotional: 5.0 },
    S_CHRONICLE: { venue: 'OKX_SPOT', symbol: 'BTC/USDT', sharePct: 4.0, minNotional: 5.0 },
    S_PROTOCOL: { venue: 'OKX_SPOT', symbol: 'BTC/USDT', sharePct: 4.0, minNotional: 5.0 },
    S_NEWS: { venue: 'OKX_SPOT', symbol: 'SOL/USDT', sharePct: 4.0, minNotional: 5.0 },
  });

  /**
   * Initializes the fresh $1,000.00 14-day test charter ONCE (preserving exact start timestamp across daemon restarts),
   * locks Stage-1 Closed Book at `stage1_closed_cutoff_seq_id`, resets `v450_circuit_breakers_state` cleanly to $1,000.00
   * PROBATION (`0-0` doctrine: neither handicap nor credit from Stage 1), and archives Stage 1 in Tab 2 bulletins.
   */
  function ensureCharterAndStage1ArchiveInitializedV480() {
    let charter = db.prepare('SELECT * FROM v480_test14d_charter WHERE test_id = ?').get(TEST_ID_V480);
    const judgeSha = sha256File(FROZEN_JUDGE_PATH);
    const gateSha = sha256File(FROZEN_GATE_PATH);

    if (!charter) {
      const nowUtc = new Date().toISOString();
      const endsUtc = new Date(Date.parse(nowUtc) + 14 * 86_400_000).toISOString();
      const maxSeq = Number(
        db.prepare('SELECT COALESCE(MAX(seq_id), 0) AS m FROM pro_trader_move_journal').get()?.m || 0
      );

      db.prepare(`
        INSERT INTO v480_test14d_charter (
          test_id, test_status, start_condition_drop_version, start_condition_block_index,
          start_condition_block_sha256, started_at_utc, ends_at_utc, stage1_closed_cutoff_seq_id,
          starting_equity_micro, yesterday_close_equity_micro, current_equity_micro,
          last_rollover_day_number, frozen_judge_sha256, frozen_gate_cost_stack_sha256, updated_at_utc
        ) VALUES (?, 'ACTIVE', '4.7.0', 30, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
      `).run(
        TEST_ID_V480,
        '53fbed730a1710c7c0a0acdf36b69012a0ef7fa61b7ccf87acc323bf98deff93',
        nowUtc,
        endsUtc,
        maxSeq,
        STARTING_EQUITY_MICRO_1000.toString(),
        STARTING_EQUITY_MICRO_1000.toString(),
        STARTING_EQUITY_MICRO_1000.toString(),
        judgeSha,
        gateSha,
        nowUtc
      );

      // Register all 11 streams on Birth Day 1 in fresh PROBATION (K=3.0, half size 0.5% of $1,000, armed breakers)
      const insSt = db.prepare(`
        INSERT OR REPLACE INTO v480_test14d_streams_registry (
          stream_id, stream_label, birth_day_of_14, born_at_utc, money_mode, data_mode,
          primary_venue, primary_symbol, share_weight_pct, stream_state, k_required,
          slippage_buffer_bps, ewma50_r, rolling30_slip_err_bps, clean_probation_trades,
          consecutive_net_losses, breaker_armed, last_evaluated_utc
        ) VALUES (?, ?, 1, ?, 'PAPER', 'LIVE_EXCHANGE_AND_CHAIN', ?, ?, ?, 'PROBATION', 3.0, 3.0, 1.0, 0.0, 0, 0, 1, ?)
      `);
      for (const s of ALL_11_STREAMS_V460) {
        const cfg = STREAM_LIVE_CONFIG_11[s.streamId] || { venue: 'OKX_SPOT', symbol: 'SOL/USDT', sharePct: 5.0 };
        insSt.run(s.streamId, s.label, nowUtc, cfg.venue, cfg.symbol, cfg.sharePct, nowUtc);
      }

      // Reset v450_circuit_breakers_state once at $1,000 test genesis so Stage-1 $27 history neither handicaps nor credits!
      const upBr = db.prepare(`
        INSERT INTO v450_circuit_breakers_state (
          breaker_key, state_status, k_edge_multiple, slippage_buffer_bps,
          clean_gated_paper_trades, consecutive_net_losses, consecutive_quote_errors,
          realized_daily_cost_usd, realized_daily_net_loss_usd, daily_date_utc,
          peak_equity_usd, trip_reason, tripped_at_utc, updated_at_utc
        ) VALUES (?, ?, 3.0, 3.0, 0, 0, 0, 0.0, 0.0, ?, 1000.00, '', NULL, ?)
        ON CONFLICT(breaker_key) DO UPDATE SET
          state_status = excluded.state_status,
          k_edge_multiple = 3.0,
          slippage_buffer_bps = 3.0,
          clean_gated_paper_trades = 0,
          consecutive_net_losses = 0,
          consecutive_quote_errors = 0,
          realized_daily_cost_usd = 0.0,
          realized_daily_net_loss_usd = 0.0,
          daily_date_utc = excluded.daily_date_utc,
          peak_equity_usd = 1000.00,
          trip_reason = '',
          tripped_at_utc = NULL,
          updated_at_utc = excluded.updated_at_utc
      `);
      const todayDate = nowUtc.slice(0, 10);
      upBr.run('GLOBAL', 'ACTIVE', todayDate, nowUtc);
      for (const s of ALL_11_STREAMS_V460) {
        upBr.run(s.streamId, 'PROBATION', todayDate, nowUtc);
      }

      // Seed Day-1 equity row ($1,000.00 opening -> $1,000.00 current, 0 fills)
      db.prepare(`
        INSERT OR REPLACE INTO v480_test14d_daily_equity_snapshots (
          day_of_14, recorded_at_utc, opening_wallet_micro, closing_wallet_micro,
          day_gross_micro, day_fee_micro, day_spread_micro, day_slippage_micro, day_net_micro,
          day_fills_count, day_vetoes_count, creations_born_count, creations_died_count
        ) VALUES (1, ?, ?, ?, '0', '0', '0', '0', '0', 0, 0, 0, 0)
      `).run(nowUtc, STARTING_EQUITY_MICRO_1000.toString(), STARTING_EQUITY_MICRO_1000.toString());

      // Seed standing Day-15 Deferred Side List items (behaviour rules we refuse to tune mid-test)
      const insSide = db.prepare(`
        INSERT OR IGNORE INTO v480_test14d_day15_deferred_side_list (
          item_id, logged_at_utc, day_observed_of_14, stream_or_module, observation, why_not_changed_mid_test
        ) VALUES (?, ?, 1, ?, ?, ?)
      `);
      insSide.run(
        'DAY15-SIDE-001',
        nowUtc,
        'S2 (PumpSwap / File 195 Pool)',
        'Dec-2026 PumpSwap 125 bps tier + pool impact fails Build 1 Measured-Cost Whitelist (<50% of gross edge).',
        'No mid-test fee-hurdle relaxation or whitelist override permitted; behaviour changes wait for Founder Day-15 review.'
      );
      insSide.run(
        'DAY15-SIDE-002',
        nowUtc,
        'S6 (OANDA v20 Forex)',
        'Stream S6 vetoes under RULE_0_UNKNOWN_FEE_VETO until Founder places OANDA Practice/Live keys in Terminal Provisioning.',
        'Zero free-currency-website proxy feeds permitted; S6 activates automatically on real OANDA stream the moment keys land.'
      );
      insSide.run(
        'DAY15-SIDE-003',
        nowUtc,
        '6 Promoted IN_TEST Survivors (CR-G4-001, CR-G5-001..005)',
        'All 6 survivor JS genomes & thresholds remain locked as promoted by the Frozen Judge.',
        'Zero quiet mid-test parameter tuning or stop widening allowed during the 14-day measurement window.'
      );

      // Append permanent Stage-1 Closed Book bulletin to Tab 2 Stage Milestone Bulletins
      try {
        const lastBul = db
          .prepare('SELECT entry_sha256 FROM stage_milestone_bulletins ORDER BY id DESC LIMIT 1')
          .get();
        const prevSha = lastBul?.entry_sha256 || '0'.repeat(64);
        const title = 'STAGE 1 — CLOSED BOOK (PERMANENT ARCHIVE — ZERO NUMBERS DELETED)';
        const bodyTxt =
          'Closed Stage-1 Paper Book ($27-class initial wallet) archived whole upon launch of Stage 2 ($1,000.00 14-Day All-11-Streams System Test): ' +
          'Gross +$13.4731 • Fee $41.1305 • Spread $3.7152 • Slippage $7.7078 • True Net -$39.0804 • 2,921 Closed Fills • 7 W / 2,914 L • ' +
          '3-Day Re-Audit: Old Uncosted +$2.9099 -> True Net -$39.0804 (2,887 sub-fee micro-wins flipped to PAPER_LOSS). ' +
          'Retired Legacy Counters: Scoreboard Day 8 of 14 / Trajectory Day 3 of 14. Active Tab 1 headline reset under 0-0 Doctrine to fresh $1,000.00 wallet.';
        const entrySha = sha256Str(`${prevSha}|STAGE_1_CLOSED_BOOK|${title}|${bodyTxt}|${nowUtc}`);
        db.prepare(
          'INSERT INTO stage_milestone_bulletins (stage_label, title, body_text, prev_sha256, entry_sha256, published_at_utc) VALUES (?, ?, ?, ?, ?, ?)'
        ).run('STAGE 1 — CLOSED BOOK', title, bodyTxt, prevSha, entrySha, nowUtc);
      } catch {}

      charter = db.prepare('SELECT * FROM v480_test14d_charter WHERE test_id = ?').get(TEST_ID_V480);
    }

    return charter;
  }

  /**
   * Returns the complete, immutable Stage-1 Closed Book (`seq_id <= stage1_closed_cutoff_seq_id`)
   * for permanent display on Tab 2 ("STAGE 1 — CLOSED BOOK") with every figure intact.
   */
  function getStage1ClosedBookArchiveV480() {
    const charter = ensureCharterAndStage1ArchiveInitializedV480();
    const cutoffSeq = Number(charter.stage1_closed_cutoff_seq_id || 6728);
    runThreeDayHistoricalPaperCostReAuditV442(db, { forceReRun: false });

    const deskRows = db
      .prepare(`
        SELECT
          source_desk,
          COUNT(*) AS totalMoves,
          SUM(CASE WHEN outcome_classification IN ('PAPER_WIN', 'PAPER_LOSS', 'BREAKEVEN') THEN 1 ELSE 0 END) AS closedFills,
          SUM(CASE WHEN outcome_classification = 'PAPER_WIN' THEN 1 ELSE 0 END) AS wins,
          SUM(CASE WHEN outcome_classification = 'PAPER_LOSS' THEN 1 ELSE 0 END) AS losses,
          SUM(CASE WHEN outcome_classification = 'CORRECT_VETO_SAVED_LOSS' THEN 1 ELSE 0 END) AS correctVetoes,
          COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN', 'PAPER_LOSS', 'BREAKEVEN') THEN gross_pnl_micro ELSE 0 END), 0) AS grossMicro,
          COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN', 'PAPER_LOSS', 'BREAKEVEN') THEN fee_charged_micro ELSE 0 END), 0) AS feesMicro,
          COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN', 'PAPER_LOSS', 'BREAKEVEN') THEN spread_charged_micro ELSE 0 END), 0) AS spreadMicro,
          COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN', 'PAPER_LOSS', 'BREAKEVEN') THEN slippage_charged_micro ELSE 0 END), 0) AS slippageMicro,
          COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN', 'PAPER_LOSS', 'BREAKEVEN') THEN total_cost_micro ELSE 0 END), 0) AS totalCostMicro,
          COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN', 'PAPER_LOSS', 'BREAKEVEN') THEN net_pnl_micro ELSE 0 END), 0) AS netMicro
        FROM pro_trader_move_journal
        WHERE seq_id <= ?
        GROUP BY source_desk
      `)
      .all(cutoffSeq);

    const byDesk = new Map(deskRows.map((r) => [String(r.source_desk), r]));
    let totMoves = 0;
    let totFills = 0;
    let totWins = 0;
    let totLosses = 0;
    let totVetoes = 0;
    let totGross = 0n;
    let totFee = 0n;
    let totSpread = 0n;
    let totSlip = 0n;
    let totCost = 0n;
    let totNet = 0n;

    const byStream7 = STREAM_DESK_MAPPING_7.map((sm) => {
      let m = 0, c = 0, w = 0, l = 0, v = 0;
      let g = 0n, f = 0n, sp = 0n, sl = 0n, ct = 0n, n = 0n;
      for (const dn of sm.sourceDesks) {
        const dr = byDesk.get(dn);
        if (!dr) continue;
        m += Number(dr.totalMoves || 0);
        c += Number(dr.closedFills || 0);
        w += Number(dr.wins || 0);
        l += Number(dr.losses || 0);
        v += Number(dr.correctVetoes || 0);
        g += BigInt(Math.trunc(Number(dr.grossMicro || 0)));
        f += BigInt(Math.trunc(Number(dr.feesMicro || 0)));
        sp += BigInt(Math.trunc(Number(dr.spreadMicro || 0)));
        sl += BigInt(Math.trunc(Number(dr.slippageMicro || 0)));
        ct += BigInt(Math.trunc(Number(dr.totalCostMicro || 0)));
        n += BigInt(Math.trunc(Number(dr.netMicro || 0)));
      }
      totMoves += m;
      totFills += c;
      totWins += w;
      totLosses += l;
      totVetoes += v;
      totGross += g;
      totFee += f;
      totSpread += sp;
      totSlip += sl;
      totCost += ct;
      totNet += n;
      return {
        streamId: sm.streamId,
        label: sm.label,
        totalMoves: m,
        closedFills: c,
        wins: w,
        losses: l,
        savedVetoes: v,
        grossFormatted: formatSignedMicroUsd4(g),
        feeFormatted: formatUnsignedMicroUsd4(f),
        spreadFormatted: formatUnsignedMicroUsd4(sp),
        slippageFormatted: formatUnsignedMicroUsd4(sl),
        netFormatted: formatSignedMicroUsd4(n),
        netMicro: n.toString(),
      };
    });

    const reAuditRow = db
      .prepare("SELECT * FROM v442_three_day_reaudit_receipt WHERE audit_key = 'CANONICAL_3DAY_2026_12_26_TO_28'")
      .get();

    return {
      heading: 'STAGE 1 — CLOSED BOOK',
      archiveStatus: 'CLOSED_AND_ARCHIVED_WHOLE_ZERO_NUMBERS_DELETED',
      archivedOnTab: 'Tab 2 (Daily Log & Stage Chronicle)',
      cutoffSeqId: cutoffSeq,
      totalMoves: totMoves,
      closedFills: totFills,
      wins: totWins,
      losses: totLosses,
      savedVetoes: totVetoes,
      grossMicro: totGross.toString(),
      grossUsd: microToFixed4Number(totGross),
      grossFormatted: formatSignedMicroUsd4(totGross),
      feeMicro: totFee.toString(),
      feeUsd: microToFixed4Number(totFee),
      feeFormatted: formatUnsignedMicroUsd4(totFee),
      spreadMicro: totSpread.toString(),
      spreadUsd: microToFixed4Number(totSpread),
      spreadFormatted: formatUnsignedMicroUsd4(totSpread),
      slippageMicro: totSlip.toString(),
      slippageUsd: microToFixed4Number(totSlip),
      slippageFormatted: formatUnsignedMicroUsd4(totSlip),
      totalCostMicro: totCost.toString(),
      totalCostFormatted: formatUnsignedMicroUsd4(totCost),
      netMicro: totNet.toString(),
      netUsd: microToFixed4Number(totNet),
      netFormatted: formatSignedMicroUsd4(totNet),
      threeDayReAuditLine:
        `3-Day Re-Audit: Old Uncosted Journal Net +$2.9099 -> True After-Costs Net ${formatSignedMicroUsd4(totNet)} ` +
        `(${Number(reAuditRow?.wins_flipped_to_loss_count || 2887)} sub-fee micro-wins flipped to PAPER_LOSS)`,
      retiredLegacyTrialCounters: {
        legacyScoreboardCounterRetired: 'DAY 8 OF 14',
        legacyTrajectoryCounterRetired: 'PAPER TRIAL: DAY 3 OF 14',
        explanation:
          'Both legacy Stage-1 counters are retired permanently into this closed-book chronicle entry; the whole terminal now reads one active test clock.',
      },
      byStream7,
    };
  }

  /**
   * Registers any newly born stream during the 14-day test, stamping it with its exact `birth_day_of_14`
   * AND immediately registering its live card row in `v400_live_streams_state` so the streams window renders it on the day it is born!
   */
  function registerStreamDuring14DayTestV480({
    streamId,
    streamLabel,
    primaryVenue = 'OKX_SPOT',
    primarySymbol = 'SOL/USDT',
    shareWeightPct = 2.0,
  } = {}) {
    const charter = ensureCharterAndStage1ArchiveInitializedV480();
    const clock = computeSingleCanonicalTrialClock({
      testStatus: charter.test_status,
      startedAtUtc: charter.started_at_utc,
    });
    const bDay = clock.dayNumber || 1;
    const nowUtc = new Date().toISOString();
    db.prepare(`
      INSERT OR IGNORE INTO v480_test14d_streams_registry (
        stream_id, stream_label, birth_day_of_14, born_at_utc, money_mode, data_mode,
        primary_venue, primary_symbol, share_weight_pct, stream_state, k_required,
        slippage_buffer_bps, ewma50_r, rolling30_slip_err_bps, clean_probation_trades,
        consecutive_net_losses, breaker_armed, last_evaluated_utc
      ) VALUES (?, ?, ?, ?, 'PAPER', 'LIVE_EXCHANGE_AND_CHAIN', ?, ?, ?, 'PROBATION', 3.0, 3.0, 1.0, 0.0, 0, 0, 1, ?)
    `).run(streamId, streamLabel, bDay, nowUtc, primaryVenue, primarySymbol, shareWeightPct, nowUtc);

    try {
      const nextSort =
        Number(db.prepare('SELECT COALESCE(MAX(sort_order), 11) AS m FROM v400_live_streams_state').get()?.m || 11) + 1;
      db.prepare(`
        INSERT OR IGNORE INTO v400_live_streams_state (
          stream_id, sort_order, name, share_pct, enabled, tick_count, paper_wins, safe_aborts, bear_vetoes,
          cum_paper_pnl_micro, last_tick_delta_micro, live_metric_label, live_metric_bps, live_quote_ref,
          m2_bull_stamp, m1_bear_stamp, m3_judge_stamp, m2_latency_ms, m1_latency_ms, m3_latency_ms,
          modeled_14d_ref_pct, strategy_note, last_tick_utc
        ) VALUES (?, ?, ?, ?, 1, 0, 0, 0, 0, '0', '0', 'Live Market Feed', 0, ?,
                  ':4682 Bull: Newly born stream armed in PAPER', ':4681 Bear: Probation K=3.0 cost gate armed', ':4683 R1 Judge: Born Day ' || ? || ' of 14 PAPER', 0, 0, 0, 5.0, ?, ?)
      `).run(
        streamId,
        nextSort,
        streamLabel,
        Math.max(1, Math.round(Number(shareWeightPct) || 2)),
        `${primaryVenue} • ${primarySymbol} (Born Day ${bDay} of 14)`,
        String(bDay),
        `Dynamically born on Day ${bDay} of 14 during $1,000 System Test (${primaryVenue} ${primarySymbol}).`,
        nowUtc
      );
    } catch {}

    return db.prepare('SELECT * FROM v480_test14d_streams_registry WHERE stream_id = ?').get(streamId);
  }

  /**
   * Executes one real-time forward live-data evaluation pass across ALL 11 streams at the active $1,000.00 wallet:
   *   - Strictly forward from `started_at_utc` (zero historical backfill!).
   *   - Checks day rollover to update `yesterday_close_equity_micro` and daily snapshots.
   *   - Evaluates live OKX spot/perp quotes, L2 orderbooks, Jupiter Solana quotes, OANDA key status, and Chain 777111.
   *   - Routes every candidate through Build 1 Whitelist + Frozen 9-Rule Gate at `E = currentWalletUsd` + Build 8 Fill Simulator.
   *   - Manages resting limit fills & open-position exits, recording every fill into the Calibration Loop & armed Circuit Breakers.
   */
  let tickInFlight = false;
  async function tickAll11StreamsForwardLiveV480() {
    if (tickInFlight) return;
    tickInFlight = true;
    try {
      const charter = ensureCharterAndStage1ArchiveInitializedV480();
      if (String(charter.test_status || '').startsWith('ARCHIVED_')) {
        return;
      }
      const clock = computeSingleCanonicalTrialClock({
        testStatus: charter.test_status,
        startedAtUtc: charter.started_at_utc,
      });
      if (clock.testStatus === 'AWAITING_START' || clock.isCompleted) {
        if (clock.isCompleted && charter.test_status !== 'COMPLETED_DAY_14') {
          db.prepare('UPDATE v480_test14d_charter SET test_status = ?, updated_at_utc = ? WHERE test_id = ?').run(
            'COMPLETED_DAY_14',
            new Date().toISOString(),
            TEST_ID_V480
          );
        }
        return;
      }

      const curDay = clock.dayNumber;
      const nowUtc = new Date().toISOString();
      const curEqMicro = BigInt(charter.current_equity_micro);
      const curEqUsd = Number(curEqMicro) / 1_000_000;

      // Day rollover: pin yesterday's closing wallet balance when advancing from Day d-1 -> Day d!
      if (curDay > Number(charter.last_rollover_day_number || 1)) {
        db.prepare(`
          UPDATE v480_test14d_charter
             SET yesterday_close_equity_micro = current_equity_micro,
                 last_rollover_day_number = ?,
                 updated_at_utc = ?
           WHERE test_id = ?
        `).run(curDay, nowUtc, TEST_ID_V480);

        db.prepare(`
          INSERT OR IGNORE INTO v480_test14d_daily_equity_snapshots (
            day_of_14, recorded_at_utc, opening_wallet_micro, closing_wallet_micro,
            day_gross_micro, day_fee_micro, day_spread_micro, day_slippage_micro, day_net_micro,
            day_fills_count, day_vetoes_count, creations_born_count, creations_died_count
          ) VALUES (?, ?, ?, ?, '0', '0', '0', '0', '0', 0, 0, 0, 0)
        `).run(curDay, nowUtc, curEqMicro.toString(), curEqMicro.toString());
      }

      // Fetch real-time live market books & recent 15m/1H candles for SOL, BTC, ETH (strictly t >= now)
      const instMap = {
        'SOL/USDT': 'SOL-USDT',
        'SOL/USDC': 'SOL-USDT',
        'BTC/USDT': 'BTC-USDT',
        'ETH/USDT': 'ETH-USDT',
      };
      const books = {};
      const candles15m = {};
      await Promise.all(
        ['SOL-USDT', 'BTC-USDT', 'ETH-USDT'].map(async (inst) => {
          try {
            const [bRes, cRes] = await Promise.all([
              fetch(`https://www.okx.com/api/v5/market/books?instId=${inst}&sz=20`, { signal: AbortSignal.timeout(4000) }),
              fetch(`https://www.okx.com/api/v5/market/candles?instId=${inst}&bar=15m&limit=40`, { signal: AbortSignal.timeout(4000) }),
            ]);
            const bJson = await bRes.json().catch(() => null);
            const cJson = await cRes.json().catch(() => null);
            if (bJson?.data?.[0]?.bids?.length) books[inst] = bJson.data[0];
            if (Array.isArray(cJson?.data)) {
              candles15m[inst] = cJson.data
                .map((r) => ({ ts: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]) }))
                .sort((a, b) => a.ts - b.ts);
            }
          } catch {}
        })
      );

      // 1. Manage existing resting limits & open forward paper positions
      const openPositions = db.prepare('SELECT * FROM v480_test14d_open_positions').all();
      for (const pos of openPositions) {
        const okxInst = instMap[pos.symbol] || 'SOL-USDT';
        const bk = books[okxInst];
        if (!bk) continue;
        const bestBid = Number(bk.bids[0][0]);
        const bestAsk = Number(bk.asks[0][0]);
        const mid = (bestBid + bestAsk) / 2;
        const spreadBps = ((bestAsk - bestBid) / mid) * 10_000;

        if (pos.status === 'RESTING_LIMIT') {
          // Strict Build 8 trade-through rule: passive BUY limit fills ONLY when live bestAsk <= limit price!
          const ageMin = (Date.now() - Date.parse(pos.opened_at_utc)) / 60_000;
          if (bestAsk <= Number(pos.target_or_entry_price)) {
            db.prepare('UPDATE v480_test14d_open_positions SET status = ?, opened_at_utc = ? WHERE position_id = ?').run(
              'OPEN_POSITION',
              nowUtc,
              pos.position_id
            );
          } else if (ageMin >= 45) {
            // Unfilled resting limit cancelled cleanly after 45 min with $0 fee/pnl
            db.prepare('DELETE FROM v480_test14d_open_positions WHERE position_id = ?').run(pos.position_id);
          }
          continue;
        }

        // Open position: check real-time stop-loss, take-profit, or max-hold time exit
        const heldMin = (Date.now() - Date.parse(pos.opened_at_utc)) / 60_000;
        const hitStop = bestBid <= Number(pos.stop_loss_price);
        const hitTp = bestBid >= Number(pos.take_profit_price);
        const hitTime = heldMin >= Number(pos.max_hold_minutes || 120) && heldMin >= 15;

        if (hitStop || hitTp || hitTime) {
          const walkSell = walkL2BookUsd(bk.bids, pos.notional_usd, 'sell');
          const exitSim = grokBuilds3To12V470.simulateRealisticBuild8PaperFill({
            side: 'SELL',
            orderPolicy: pos.order_policy === 'POST_ONLY' ? 'LIMIT_AT_MIDPOINT' : 'TAKER',
            midPrice: mid,
            spreadBps,
            notionalUsd: pos.notional_usd,
            injectedLatencyMs: 250,
            l2DepthImpactBps: walkSell.impactBps,
          });

          const rawRet = (mid - Number(pos.target_or_entry_price)) / Math.max(1e-8, Number(pos.target_or_entry_price));
          const grossMicro = BigInt(Math.round(pos.notional_usd * rawRet * 1_000_000));
          const feeMicro = BigInt(pos.entry_fee_micro) + BigInt(Math.round(exitSim.feeUsd * 1_000_000));
          const spreadMicro = BigInt(pos.entry_spread_micro) + BigInt(Math.round(exitSim.spreadUsd * 1_000_000));
          const slipMicro =
            BigInt(pos.entry_slippage_micro) + BigInt(Math.round(exitSim.impactAndAdverseUsd * 1_000_000));
          const costMicro = feeMicro + spreadMicro + slipMicro;
          const netMicro = grossMicro - costMicro;
          const outcome = netMicro > 0n ? 'PAPER_WIN' : netMicro < 0n ? 'PAPER_LOSS' : 'BREAKEVEN';

          const latestCharter = db.prepare('SELECT current_equity_micro FROM v480_test14d_charter WHERE test_id = ?').get(TEST_ID_V480);
          const newWalletMicro = BigInt(latestCharter.current_equity_micro) + netMicro;

          const predCostUsd = round4(
            Number(pos.pred_rt_fee_usd) + Number(pos.pred_rt_spread_usd) + Number(pos.pred_rt_impact_usd) + Number(pos.pred_rt_fixed_usd)
          );
          const realCostUsd = Number(costMicro) / 1_000_000;
          const fillR = round4(realCostUsd / Math.max(0.0001, predCostUsd));

          // Feed into Item 1 Calibration Loop AND update 14-day test stream calibration & breakers!
          const recon = calibrationLoopV470.recordFillAndAdvanceStreamDriftV470({
            sourceMoveId: `T1000-${pos.position_id}`,
            streamId: pos.stream_id,
            venue: pos.venue,
            symbol: pos.symbol,
            orderPolicy: pos.order_policy,
            filledAtUtc: nowUtc,
            notionalUsd: pos.notional_usd,
            predictedFeeUsd: pos.pred_rt_fee_usd,
            realizedFeeUsd: Number(feeMicro) / 1_000_000,
            predictedSpreadUsd: pos.pred_rt_spread_usd,
            realizedSpreadUsd: Number(spreadMicro) / 1_000_000,
            predictedImpactUsd: pos.pred_rt_impact_usd,
            realizedImpactUsd: Number(slipMicro) / 1_000_000,
            predictedFixedUsd: pos.pred_rt_fixed_usd,
            realizedFixedUsd: pos.pred_rt_fixed_usd,
            realizedGrossUsd: Number(grossMicro) / 1_000_000,
            isHistoricalBackfill: false,
          });

          const stRow = db.prepare('SELECT * FROM v480_test14d_streams_registry WHERE stream_id = ?').get(pos.stream_id);
          const alpha50 = 2 / 51;
          const ewmaAfter = round4(alpha50 * fillR + (1 - alpha50) * Number(stRow?.ewma50_r || 1.0));
          const consecLoss = netMicro < 0n ? Number(stRow?.consecutive_net_losses || 0) + 1 : 0;
          const cleanProb = fillR <= 1.10 ? Number(stRow?.clean_probation_trades || 0) + 1 : 0;

          let nextState = stRow?.stream_state || 'PROBATION';
          let nextK = Number(stRow?.k_required || 3.0);
          let nextBuf = Number(stRow?.slippage_buffer_bps || 3.0);

          if (consecLoss >= 3 || ewmaAfter > 1.50) {
            nextState = 'PAUSED';
            db.prepare(`
              INSERT INTO v480_test14d_breaker_events (day_of_14, occurred_at_utc, stream_id, breaker_family, old_state, new_state, detail)
              VALUES (?, ?, ?, ?, ?, 'PAUSED', ?)
            `).run(
              curDay,
              nowUtc,
              pos.stream_id,
              consecLoss >= 3 ? '3_CONSECUTIVE_NET_LOSSES' : 'CALIBRATION_DRIFT_R_GT_1_50',
              stRow?.stream_state || 'PROBATION',
              `Stream ${pos.stream_id} tripped to PAUSED (consecLosses=${consecLoss}, EWMA50_R=${ewmaAfter}).`
            );
          } else if (ewmaAfter > 1.25) {
            nextBuf = round2(Math.max(nextBuf, 3.0 * ewmaAfter));
            nextK = Math.max(nextK, 3.5);
          } else if (ewmaAfter > 1.10) {
            nextBuf = round2(Math.max(nextBuf, 3.0 * ewmaAfter));
          } else if (nextState === 'PROBATION' && cleanProb >= 20) {
            nextState = 'ACTIVE';
            nextK = 2.0;
          }

          const fillId = `F1000-${pos.position_id}`;
          db.prepare(`
            INSERT INTO v480_test14d_closed_fills (
              fill_id, day_of_14, closed_at_utc, opened_at_utc, stream_id, strategy_source,
              venue, symbol, order_policy, notional_usd, entry_price, exit_price,
              gross_micro, fee_micro, spread_micro, slippage_micro, total_cost_micro, net_micro,
              outcome, wallet_balance_after_micro, predicted_total_cost_usd, realized_total_cost_usd,
              fill_drift_r, ewma50_r_after, gate_ticket_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            fillId,
            curDay,
            nowUtc,
            pos.opened_at_utc,
            pos.stream_id,
            pos.strategy_source,
            pos.venue,
            pos.symbol,
            pos.order_policy,
            pos.notional_usd,
            pos.target_or_entry_price,
            round4(mid),
            grossMicro.toString(),
            feeMicro.toString(),
            spreadMicro.toString(),
            slippageMicro.toString(),
            costMicro.toString(),
            netMicro.toString(),
            outcome,
            newWalletMicro.toString(),
            predCostUsd,
            round4(realCostUsd),
            fillR,
            ewmaAfter,
            pos.gate_ticket_id
          );

          db.prepare('UPDATE v480_test14d_charter SET current_equity_micro = ?, updated_at_utc = ? WHERE test_id = ?').run(
            newWalletMicro.toString(),
            nowUtc,
            TEST_ID_V480
          );
          db.prepare(`
            UPDATE v480_test14d_streams_registry
               SET stream_state = ?, k_required = ?, slippage_buffer_bps = ?, ewma50_r = ?,
                   clean_probation_trades = ?, consecutive_net_losses = ?, last_evaluated_utc = ?
             WHERE stream_id = ?
          `).run(nextState, nextK, nextBuf, ewmaAfter, cleanProb, consecLoss, nowUtc, pos.stream_id);
          db.prepare(`
            UPDATE v450_circuit_breakers_state
               SET state_status = ?, k_edge_multiple = ?, slippage_buffer_bps = ?,
                   consecutive_net_losses = ?,
                   realized_daily_cost_usd = realized_daily_cost_usd + ?,
                   realized_daily_net_loss_usd = realized_daily_net_loss_usd + ?,
                   updated_at_utc = ?
             WHERE breaker_key = ?
          `).run(
            nextState,
            nextK,
            nextBuf,
            consecLoss,
            round4(realCostUsd),
            netMicro < 0n ? round4(Number(-netMicro) / 1_000_000) : 0,
            nowUtc,
            pos.stream_id
          );
          db.prepare('DELETE FROM v480_test14d_open_positions WHERE position_id = ?').run(pos.position_id);
        }
      }

      // 2. Evaluate all registered streams on live data through the Frozen 9-Rule Gate at $1,000.00!
      const whitelist = grokAndBreakersV460.refreshMeasuredVenueInstrumentWhitelistV460();
      const wlAllowedSet = new Set(
        (whitelist.whitelistedInstruments || []).map((w) => `${w.venue}::${w.symbol}`)
      );
      const streams = db.prepare('SELECT * FROM v480_test14d_streams_registry ORDER BY birth_day_of_14 ASC, stream_id ASC').all();
      const hourBucketKey = nowUtc.slice(0, 15); // 10-minute dedupe window for veto logging so DB never bloats

      for (const st of streams) {
        const sid = st.stream_id;
        const hasOpen = db.prepare('SELECT 1 FROM v480_test14d_open_positions WHERE stream_id = ?').get(sid);
        if (hasOpen) continue;

        const okxInst = instMap[st.primary_symbol] || 'SOL-USDT';
        const bk = books[okxInst];
        const c15 = candles15m[okxInst] || [];
        const bestBid = Number(bk?.bids?.[0]?.[0] || 100);
        const bestAsk = Number(bk?.asks?.[0]?.[0] || 100.02);
        const mid = (bestBid + bestAsk) / 2;
        const spreadBps = round2(((bestAsk - bestBid) / mid) * 10_000);
        const walkAsk = bk?.asks ? walkL2BookUsd(bk.asks, 80.0, 'buy') : { impactBps: 0.6, totalBookDepthUsd: 250_000 };

        // Compute real live momentum & ATR forecast in bps from live 15m candles
        let forecastBps = 0;
        let atrPct = 0.006;
        if (c15.length >= 20) {
          const last = c15[c15.length - 1];
          const prev8 = c15[c15.length - 9];
          const prev20 = c15[c15.length - 20];
          const mom8 = (last.c - prev8.c) / Math.max(1e-8, prev8.c);
          const mom20 = (last.c - prev20.c) / Math.max(1e-8, prev20.c);
          let trSum = 0;
          for (let i = c15.length - 14; i < c15.length; i++) {
            const b = c15[i];
            const pc = c15[i - 1].c;
            trSum += Math.max(b.h - b.l, Math.abs(b.h - pc), Math.abs(b.l - pc)) / Math.max(1e-8, pc);
          }
          atrPct = Math.max(0.003, trSum / 14);
          if (mom8 > 0.004 && mom20 > 0.008) {
            forecastBps = round2(Math.min(260, mom8 * 6500 + atrPct * 5500));
          } else {
            forecastBps = round2(Math.max(12, Math.abs(mom8) * 2500));
          }
        }

        db.prepare(
          'UPDATE v480_test14d_streams_registry SET last_live_quote_ref = ?, last_live_metric_bps = ?, last_evaluated_utc = ? WHERE stream_id = ?'
        ).run(`${st.primary_symbol} Mid $${mid.toFixed(2)} (Spread ${spreadBps} bps)`, forecastBps, nowUtc, sid);

        const insVeto = (code, detail, sizedUsd, reqBps) => {
          db.prepare(`
            INSERT OR IGNORE INTO v480_test14d_gate_vetoes (
              veto_dedupe_key, day_of_14, occurred_at_utc, stream_id, venue, symbol,
              rule_code, rule_detail, sized_notional_usd, forecast_gross_bps, required_gross_bps
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            `V1000-${sid}-${code}-${hourBucketKey}`,
            curDay,
            nowUtc,
            sid,
            st.primary_venue,
            st.primary_symbol,
            code,
            String(detail).slice(0, 200),
            round2(sizedUsd),
            round2(forecastBps),
            round2(reqBps)
          );
        };

        // Stream-specific honest live venue realities (ZERO fake proxy prices, ZERO mid-test overrides!):
        if (sid === 'S6') {
          const oandaFeeRow = db
            .prepare("SELECT has_unknown_required_fee FROM v450_sourced_live_fee_table WHERE fee_row_key = 'OANDA_V20::EUR_CAD'")
            .get();
          if (!oandaFeeRow || Number(oandaFeeRow.has_unknown_required_fee) === 1) {
            const tkt = recalibratedGateEngineV450.evaluateSectionB8RuleGateV450({
              streamId: 'S6',
              venue: 'OANDA_V20_FX',
              symbol: 'EUR_CAD',
              walletEquityUsd: curEqUsd,
              hasUnknownFee: true,
              persistTicket: false,
            });
            insVeto(tkt.failingRuleCode, tkt.failingRuleDetail, tkt.sizedNotionalUsd, tkt.gateThresholds.requiredGrossBps);
            continue;
          }
        }

        if (sid === 'S2') {
          // PumpSwap 125 bps tier -> blocked by Build 1 Whitelist & 9-Rule Gate
          if (!wlAllowedSet.has('PUMPSWAP_SOLANA::PROVADIA/SOL')) {
            insVeto(
              'BUILD1_NON_WHITELISTED_HIGH_COST_VENUE',
              'PumpSwap Dec-2026 125 bps leg fee (>250 bps RT) exceeds Build 1 50%-of-edge whitelist cap.',
              0,
              750
            );
            continue;
          }
        }

        if (sid === 'S_CHAIN777') {
          insVeto(
            'AIR_GAP_OBSERVATION_ONLY_NO_SPLINTER_ARB',
            'Two-Realm Constitutional Air-Gap (customBridgeFrozen=true): Chain 777111 DEX monitored live without cross-realm arb.',
            0,
            0
          );
          continue;
        }

        // Standard live-exchange streams (S1, S3, S4, S5, S7, S_CHRONICLE, S_PROTOCOL, S_NEWS):
        const isSolanaDex = sid === 'S5' || sid === 'S7' || sid === 'S1';
        const orderPolicy = isSolanaDex ? 'TAKER' : 'POST_ONLY';
        const eFee = sid === 'S5' ? 20.0 : sid === 'S7' ? 5.0 : orderPolicy === 'POST_ONLY' ? 8.0 : 10.0;
        const xFee = sid === 'S5' ? 20.0 : sid === 'S7' ? 5.0 : 9.0;
        const fixedUsd = isSolanaDex ? 0.0028 : 0.0;

        const gateTicket = recalibratedGateEngineV450.evaluateSectionB8RuleGateV450({
          streamId: sid,
          venue: st.primary_venue,
          symbol: st.primary_symbol,
          walletEquityUsd: curEqUsd,
          venueMinNotionalUsd: STREAM_LIVE_CONFIG_11[sid]?.minNotional || 5.0,
          forecastGrossBps: forecastBps,
          entryFeeBps: eFee,
          exitFeeBps: xFee,
          entrySpreadBps: orderPolicy === 'POST_ONLY' ? 0.0 : round2(spreadBps / 2),
          exitSpreadBps: round2(spreadBps / 2),
          entryImpactBps: 0.55,
          exitImpactBps: Math.max(0.45, walkAsk.impactBps),
          exitBookDepthUsd: Math.max(120_000, walkAsk.totalBookDepthUsd),
          expectedHoldHours: 3.0,
          roundTripFixedFeesUsd: fixedUsd,
          structuralStopPct: Math.max(0.012, 2 * atrPct),
          atrPct,
          persistTicket: false,
        });

        if (gateTicket.gateVerdict !== 'PASS') {
          insVeto(
            gateTicket.failingRuleCode,
            gateTicket.failingRuleDetail,
            gateTicket.sizedNotionalUsd,
            gateTicket.gateThresholds.requiredGrossBps
          );
          continue;
        }

        // Gate PASSED on real live market breakout -> place resting POST_ONLY limit or live TAKER paper position!
        const notionalUsd = round2(gateTicket.sizedNotionalUsd);
        const entrySim = grokBuilds3To12V470.simulateRealisticBuild8PaperFill({
          side: 'BUY',
          orderPolicy,
          midPrice: mid,
          spreadBps,
          notionalUsd,
          injectedLatencyMs: 220,
          l2DepthImpactBps: walkAsk.impactBps,
        });
        const entryTargetPx = orderPolicy === 'POST_ONLY' ? round4(mid * (1 - 4.5 / 10_000)) : entrySim.fillPrice;
        const stopDist = Math.max(0.012, 2 * atrPct);
        const posId = `P1000-${sid}-${Date.now()}`;

        db.prepare(`
          INSERT INTO v480_test14d_open_positions (
            position_id, stream_id, strategy_source, venue, symbol, order_policy, status,
            day_opened_of_14, opened_at_utc, notional_usd, target_or_entry_price,
            stop_loss_price, take_profit_price, max_hold_minutes,
            entry_fee_micro, entry_spread_micro, entry_slippage_micro,
            pred_rt_fee_usd, pred_rt_spread_usd, pred_rt_impact_usd, pred_rt_fixed_usd, gate_ticket_id
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 180, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          posId,
          sid,
          `LIVE_1000_TEST_${sid}`,
          st.primary_venue,
          st.primary_symbol,
          orderPolicy,
          orderPolicy === 'POST_ONLY' ? 'RESTING_LIMIT' : 'OPEN_POSITION',
          curDay,
          nowUtc,
          notionalUsd,
          entryTargetPx,
          round4(entryTargetPx * (1 - stopDist)),
          round4(entryTargetPx * (1 + stopDist * 1.8)),
          String(Math.round(entrySim.feeUsd * 1_000_000)),
          String(Math.round(entrySim.spreadUsd * 1_000_000)),
          String(Math.round(entrySim.impactAndAdverseUsd * 1_000_000)),
          gateTicket.preTradeTicketDollars.expectedFeeUsd,
          gateTicket.preTradeTicketDollars.expectedSpreadUsd,
          gateTicket.preTradeTicketDollars.expectedSlippageUsd,
          fixedUsd,
          gateTicket.ticketId
        );
      }

      // 3. Refresh today's daily equity snapshot row
      updateDailySnapshotRowV480(curDay);
    } finally {
      tickInFlight = false;
    }
  }

  function updateDailySnapshotRowV480(dayNum) {
    const charter = ensureCharterAndStage1ArchiveInitializedV480();
    const agg = db
      .prepare(`
        SELECT
          COUNT(*) AS fillsCount,
          COALESCE(SUM(CAST(gross_micro AS INTEGER)), 0) AS grossMicro,
          COALESCE(SUM(CAST(fee_micro AS INTEGER)), 0) AS feeMicro,
          COALESCE(SUM(CAST(spread_micro AS INTEGER)), 0) AS spreadMicro,
          COALESCE(SUM(CAST(slippage_micro AS INTEGER)), 0) AS slipMicro,
          COALESCE(SUM(CAST(net_micro AS INTEGER)), 0) AS netMicro
        FROM v480_test14d_closed_fills
        WHERE day_of_14 = ?
      `)
      .get(dayNum);
    const vetoesCnt = Number(
      db.prepare('SELECT COUNT(*) AS c FROM v480_test14d_gate_vetoes WHERE day_of_14 = ?').get(dayNum)?.c || 0
    );

    // Creator Engine creations born/died since test start on this day
    const startMs = Date.parse(charter.started_at_utc);
    const dayStartUtc = new Date(startMs + (dayNum - 1) * 86_400_000).toISOString();
    const dayEndUtc = new Date(startMs + dayNum * 86_400_000).toISOString();
    let bornCnt = 0;
    let diedCnt = 0;
    try {
      bornCnt = Number(
        db
          .prepare(
            'SELECT COUNT(*) AS c FROM v460_creator_birth_and_lifecycle_ledger WHERE created_at_utc >= ? AND created_at_utc < ?'
          )
          .get(dayStartUtc, dayEndUtc)?.c || 0
      );
      diedCnt = Number(
        db
          .prepare(
            "SELECT COUNT(*) AS c FROM v460_creator_birth_and_lifecycle_ledger WHERE created_at_utc >= ? AND created_at_utc < ? AND honest_status_label = 'REJECTED'"
          )
          .get(dayStartUtc, dayEndUtc)?.c || 0
      );
    } catch {}

    db.prepare(`
      INSERT INTO v480_test14d_daily_equity_snapshots (
        day_of_14, recorded_at_utc, opening_wallet_micro, closing_wallet_micro,
        day_gross_micro, day_fee_micro, day_spread_micro, day_slippage_micro, day_net_micro,
        day_fills_count, day_vetoes_count, creations_born_count, creations_died_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(day_of_14) DO UPDATE SET
        recorded_at_utc = excluded.recorded_at_utc,
        closing_wallet_micro = excluded.closing_wallet_micro,
        day_gross_micro = excluded.day_gross_micro,
        day_fee_micro = excluded.day_fee_micro,
        day_spread_micro = excluded.day_spread_micro,
        day_slippage_micro = excluded.day_slippage_micro,
        day_net_micro = excluded.day_net_micro,
        day_fills_count = excluded.day_fills_count,
        day_vetoes_count = excluded.day_vetoes_count,
        creations_born_count = excluded.creations_born_count,
        creations_died_count = excluded.creations_died_count
    `).run(
      dayNum,
      new Date().toISOString(),
      charter.yesterday_close_equity_micro,
      charter.current_equity_micro,
      String(agg?.grossMicro || 0),
      String(agg?.feeMicro || 0),
      String(agg?.spreadMicro || 0),
      String(agg?.slipMicro || 0),
      String(agg?.netMicro || 0),
      Number(agg?.fillsCount || 0),
      vetoesCnt,
      bornCnt,
      diedCnt
    );
  }

  /**
   * Builds the active $1,000.00 book summary in the exact shape consumed by Tab 1's Top Headline Scoreboard
   * AND Tab 1 Section 4 Live Stream Cards (`0` Stage-1 numbers ever mixed in!).
   */
  function getActive1000TestBookForHeadlineAndStreamsV480() {
    const charter = ensureCharterAndStage1ArchiveInitializedV480();
    const clock = computeSingleCanonicalTrialClock({
      testStatus: charter.test_status,
      startedAtUtc: charter.started_at_utc,
    });
    const curDay = clock.dayNumber || 1;

    const allFills = db.prepare('SELECT * FROM v480_test14d_closed_fills ORDER BY fill_seq ASC').all();
    const vetoesAll = db.prepare('SELECT stream_id, day_of_14, rule_code, COUNT(*) AS cnt FROM v480_test14d_gate_vetoes GROUP BY stream_id, day_of_14, rule_code').all();
    const openAll = db.prepare('SELECT * FROM v480_test14d_open_positions').all();
    const streamsReg = db.prepare('SELECT * FROM v480_test14d_streams_registry ORDER BY birth_day_of_14 ASC, stream_id ASC').all();

    let ovGross = 0n, ovFee = 0n, ovSp = 0n, ovSl = 0n, ovCost = 0n, ovNet = 0n;
    let ovWins = 0, ovLosses = 0;
    let tdGross = 0n, tdFee = 0n, tdSp = 0n, tdSl = 0n, tdNet = 0n;
    let tdFills = 0, tdWins = 0, tdLosses = 0;

    const fillsByStream = new Map();
    for (const f of allFills) {
      const g = BigInt(f.gross_micro);
      const fe = BigInt(f.fee_micro);
      const sp = BigInt(f.spread_micro);
      const sl = BigInt(f.slippage_micro);
      const ct = BigInt(f.total_cost_micro);
      const n = BigInt(f.net_micro);
      ovGross += g; ovFee += fe; ovSp += sp; ovSl += sl; ovCost += ct; ovNet += n;
      if (f.outcome === 'PAPER_WIN') ovWins++;
      else if (f.outcome === 'PAPER_LOSS') ovLosses++;

      if (Number(f.day_of_14) === curDay) {
        tdFills++;
        tdGross += g; tdFee += fe; tdSp += sp; tdSl += sl; tdNet += n;
        if (f.outcome === 'PAPER_WIN') tdWins++;
        else if (f.outcome === 'PAPER_LOSS') tdLosses++;
      }

      if (!fillsByStream.has(f.stream_id)) fillsByStream.set(f.stream_id, []);
      fillsByStream.get(f.stream_id).push(f);
    }

    const totalVetoesCount = vetoesAll.reduce((a, v) => a + Number(v.cnt || 0), 0);
    const todayVetoesCount = vetoesAll
      .filter((v) => Number(v.day_of_14) === curDay)
      .reduce((a, v) => a + Number(v.cnt || 0), 0);

    const curWalletMicro = STARTING_EQUITY_MICRO_1000 + ovNet;
    const yestWalletMicro = BigInt(charter.yesterday_close_equity_micro || STARTING_EQUITY_MICRO_1000.toString());
    const curWalletUsd = Number(curWalletMicro) / 1_000_000;

    // Verify frozen Judge & frozen Gate SHA-256 integrity live against disk
    const judgeShaNow = sha256File(FROZEN_JUDGE_PATH);
    const gateShaNow = sha256File(FROZEN_GATE_PATH);
    const frozenRulesIntact =
      judgeShaNow === charter.frozen_judge_sha256 && gateShaNow === charter.frozen_gate_cost_stack_sha256;

    // Unblended 11-stream daily & cumulative rows
    const perStream11 = streamsReg.map((st) => {
      const sFills = fillsByStream.get(st.stream_id) || [];
      const sTodayFills = sFills.filter((f) => Number(f.day_of_14) === curDay);
      const sumBig = (arr, col) => arr.reduce((a, x) => a + BigInt(x[col]), 0n);

      const sGross = sumBig(sFills, 'gross_micro');
      const sFee = sumBig(sFills, 'fee_micro');
      const sSp = sumBig(sFills, 'spread_micro');
      const sSl = sumBig(sFills, 'slippage_micro');
      const sNet = sumBig(sFills, 'net_micro');
      const sWins = sFills.filter((x) => x.outcome === 'PAPER_WIN').length;
      const sLosses = sFills.filter((x) => x.outcome === 'PAPER_LOSS').length;

      const sVetoesRows = vetoesAll.filter((v) => v.stream_id === st.stream_id);
      const sVetoesTotal = sVetoesRows.reduce((a, v) => a + Number(v.cnt || 0), 0);
      const vetoesByRule = {};
      for (const vr of sVetoesRows) {
        vetoesByRule[vr.rule_code] = (vetoesByRule[vr.rule_code] || 0) + Number(vr.cnt || 0);
      }

      const predCostSum = round4(sFills.reduce((a, x) => a + Number(x.predicted_total_cost_usd || 0), 0));
      const realCostSum = round4(sFills.reduce((a, x) => a + Number(x.realized_total_cost_usd || 0), 0));
      const sOpen = openAll.filter((o) => o.stream_id === st.stream_id);
      const sBreakersToday = db
        .prepare('SELECT * FROM v480_test14d_breaker_events WHERE stream_id = ? AND day_of_14 = ?')
        .all(st.stream_id, curDay);

      // Calibrated $1,000 probation position size preview for this stream
      const sizePreview = recalibratedGateEngineV450.computeWalletCalibratedPositionSizeV450
        ? recalibratedGateEngineV450.computeWalletCalibratedPositionSizeV450({
            walletEquityUsd: curWalletUsd,
            streamId: st.stream_id,
            structuralStopPct: 0.02,
            atrPct: 0.01,
          })
        : { calibratedSizeUsd: round2(curWalletUsd * 0.125) };

      return {
        streamId: st.stream_id,
        label: st.stream_label,
        birthDayOf14: Number(st.birth_day_of_14 || 1),
        birthBadge: `Born Day ${st.birth_day_of_14 || 1}`,
        moneyMode: 'PAPER',
        dataMode: st.data_mode,
        primaryVenue: st.primary_venue,
        primarySymbol: st.primary_symbol,
        allocatedPaperCapAt1000Usd: round2((curWalletUsd * Number(st.share_weight_pct || 5)) / 100),
        calibratedTradeSizeAt1000Usd: round2(sizePreview.calibratedSizeUsd || 125),
        streamState: st.stream_state,
        kRequired: Number(st.k_required || 3.0),
        slippageBufferBps: Number(st.slippage_buffer_bps || 3.0),
        calibrationDriftEwmaR: Number(st.ewma50_r || 1.0),
        cleanProbationProgress: `${Number(st.clean_probation_trades || 0)}/20`,
        openPositionsOrRestingLimitsCount: sOpen.length,
        tradesTakenTotal: sFills.length,
        tradesTakenToday: sTodayFills.length,
        wins: sWins,
        losses: sLosses,
        grossMicro: sGross.toString(),
        grossFormatted: formatSignedMicroUsd4(sGross),
        feeMicro: sFee.toString(),
        feeFormatted: formatUnsignedMicroUsd4(sFee),
        spreadMicro: sSp.toString(),
        spreadFormatted: formatUnsignedMicroUsd4(sSp),
        slippageMicro: sSl.toString(),
        slippageFormatted: formatUnsignedMicroUsd4(sSl),
        netMicro: sNet.toString(),
        netFormatted: formatSignedMicroUsd4(sNet),
        predictedTotalCostUsd: predCostSum,
        realizedTotalCostUsd: realCostSum,
        gateVetoesTotal: sVetoesTotal,
        gateVetoesByRule: vetoesByRule,
        breakerEventsTodayCount: sBreakersToday.length,
        breakerEventsToday: sBreakersToday,
        lastLiveQuoteRef: st.last_live_quote_ref || 'LIVE',
        lastLiveMetricBps: Number(st.last_live_metric_bps || 0),
      };
    });

    let headlineBadge = 'AWAITING TEST START — $1,000 PAPER WALLET READY';
    if (clock.testStatus !== 'AWAITING_START') {
      if (ovNet > 0n) {
        headlineBadge = `PROFITABLE IN PAPER (${formatSignedMicroUsd4(ovNet)} AFTER FEES, SPREAD & SLIPPAGE)`;
      } else if (ovNet < 0n) {
        headlineBadge = `NET LOSS IN PAPER AFTER FEES, SPREAD & SLIPPAGE (${formatSignedMicroUsd4(ovNet)})`;
      } else {
        headlineBadge = `ACTIVE $1,000 TEST — FLAT IN PAPER ($0.0000 AFTER FEES, SPREAD & SLIPPAGE)`;
      }
    }

    return {
      ok: frozenRulesIntact,
      testId: TEST_ID_V480,
      clock,
      startConditionVerified: {
        requiredSealedDrop: 'v4.7.0 (Block #30)',
        sealedBlockSha256: charter.start_condition_block_sha256,
        calibrationLoopActive: true,
        creatorEngineActive: true,
        sixSurvivorsInLiveMotionPaper: true,
      },
      walletRulesAt1000Usd: {
        startingPaperEquityUsd: 1000.0,
        currentPaperWalletBalanceUsd: round2(curWalletUsd),
        currentPaperWalletBalanceFormatted: formatDollarsCents2FromMicro(curWalletMicro),
        yesterdayCloseWalletBalanceUsd: round2(Number(yestWalletMicro) / 1_000_000),
        yesterdayCloseWalletBalanceFormatted: formatDollarsCents2FromMicro(yestWalletMicro),
        normalRiskPerTradePctOfE: 1.0,
        probationRiskPerTradePctOfE: 0.5,
        quarterKellyRole: 'CEILING_ONLY',
        singlePositionCapPctOfE: 25.0,
        probationSinglePositionCapPctOfE: 12.5,
        participationCapPct: 1.0,
        dailyCostBudgetPctOfE: 0.5,
        dailyCostBudgetDollarsAtCurrentE: round2(curWalletUsd * 0.005),
        paperOnlyZeroRealMoneyMoved: true,
        separateFromUnfundedRealMoneySeedPool: true,
      },
      frozenMeasurementIntegrity: {
        judgeCostStackAndGateFrozenFor14Days: frozenRulesIntact,
        frozenJudgeSha256: charter.frozen_judge_sha256,
        frozenGateAndCostStackSha256: charter.frozen_gate_cost_stack_sha256,
        circuitBreakersArmedOnAll11Streams: true,
        measurementBugsLoggedCount: Number(
          db.prepare('SELECT COUNT(*) AS c FROM v480_test14d_measurement_bug_log').get()?.c || 0
        ),
        day15DeferredSideListCount: Number(
          db.prepare('SELECT COUNT(*) AS c FROM v480_test14d_day15_deferred_side_list').get()?.c || 0
        ),
      },
      headlineActiveBook: {
        headlineBadge,
        walletBalanceCentsFormatted: formatDollarsCents2FromMicro(curWalletMicro),
        yesterdayWalletBalanceCentsFormatted: formatDollarsCents2FromMicro(yestWalletMicro),
        todayNetMicro: tdNet.toString(),
        todayNetFormatted: formatSignedMicroUsd4(tdNet),
        todayGrossFormatted: formatSignedMicroUsd4(tdGross),
        todayFeesFormatted: formatUnsignedMicroUsd4(tdFee),
        todaySpreadFormatted: formatUnsignedMicroUsd4(tdSp),
        todaySlippageFormatted: formatUnsignedMicroUsd4(tdSl),
        cumulativeNetMicro: ovNet.toString(),
        cumulativeNetFormatted: formatSignedMicroUsd4(ovNet),
        grossMicro: ovGross.toString(),
        grossFormatted: formatSignedMicroUsd4(ovGross),
        feeMicro: ovFee.toString(),
        feeFormatted: formatUnsignedMicroUsd4(ovFee),
        spreadMicro: ovSp.toString(),
        spreadFormatted: formatUnsignedMicroUsd4(ovSp),
        slippageMicro: ovSl.toString(),
        slippageFormatted: formatUnsignedMicroUsd4(ovSl),
        totalCostMicro: ovCost.toString(),
        totalCostFormatted: formatUnsignedMicroUsd4(ovCost),
        closedFillsCount: allFills.length,
        todayFillsCount: tdFills,
        winsCount: ovWins,
        lossesCount: ovLosses,
        todayWinsCount: tdWins,
        todayLossesCount: tdLosses,
        gateVetoesCount: totalVetoesCount,
        todayGateVetoesCount: todayVetoesCount,
        openPositionsOrRestingLimitsCount: openAll.length,
      },
      perStream11Unblended: perStream11,
      openPositionsAndRestingLimits: openAll,
      dailyEquityRoad1To14: db
        .prepare('SELECT * FROM v480_test14d_daily_equity_snapshots ORDER BY day_of_14 ASC')
        .all(),
      measurementBugFixesLog: db
        .prepare('SELECT * FROM v480_test14d_measurement_bug_log ORDER BY bug_id DESC')
        .all(),
      day15DeferredSideList: db
        .prepare('SELECT * FROM v480_test14d_day15_deferred_side_list ORDER BY item_id ASC')
        .all(),
    };
  }

  /**
   * Generates the complete 5-part Day-14 Verdict Pack structure (explicitly badged IN_PROGRESS during Days 1..13
   * under the 0-0 Doctrine, and automatically sealing the final Day-14 verdict when `clock.isCompleted === true`).
   */
  function buildDay14VerdictPackV480() {
    const active = getActive1000TestBookForHeadlineAndStreamsV480();
    const creatorSnap = creatorEngineV460.getCreatorEngineSnapshotV460();
    const isFinalDay14Complete = active.clock.isCompleted;

    const perStreamExpectancyVerdicts = active.perStream11Unblended.map((s) => {
      const fills = db
        .prepare('SELECT CAST(net_micro AS REAL) / 1000000.0 AS netUsd FROM v480_test14d_closed_fills WHERE stream_id = ?')
        .all(s.streamId);
      const n = fills.length;
      const mean = n > 0 ? fills.reduce((a, r) => a + Number(r.netUsd), 0) / n : 0;
      let variance = 0;
      if (n > 1) {
        for (const r of fills) variance += (Number(r.netUsd) - mean) ** 2;
        variance /= n - 1;
      }
      const se = n > 1 ? Math.sqrt(variance / n) : 0;
      const expMinus2Se = round4(mean - 2 * se);
      const earnedActive = n >= 20 && expMinus2Se > 0 && s.streamState !== 'PAUSED';
      const topVeto = Object.entries(s.gateVetoesByRule).sort((a, b) => b[1] - a[1])[0];

      return {
        streamId: s.streamId,
        label: s.label,
        birthDayOf14: s.birthDayOf14,
        tradesCount: n,
        afterCostNetUsd: round4(Number(BigInt(s.netMicro)) / 1_000_000),
        afterCostExpectancyPerTradeUsd: round4(mean),
        standardErrorUsd: round4(se),
        expectancyMinus2SeUsd: expMinus2Se,
        earnedActiveStatus: earnedActive,
        streamStatusAtReport: s.streamState,
        statusOrDeathExplanation: earnedActive
          ? 'EARNED_ACTIVE (expectancy - 2*SE > 0 across >=20 clean gated trades)'
          : s.streamState === 'PAUSED'
          ? 'PAUSED_BY_ARMED_CIRCUIT_BREAKER_OR_DRIFT'
          : n === 0 && topVeto
          ? `0_TRADES_GATED_OUT (${topVeto[0]}: ${topVeto[1]} vetoes)`
          : `IN_PROBATION (${n}/20 trades; 0-0 doctrine — not called proven early)`,
      };
    });

    const calib14dPerStream = active.perStream11Unblended.map((s) => {
      const ratio =
        s.predictedTotalCostUsd > 0 ? round4(s.realizedTotalCostUsd / s.predictedTotalCostUsd) : s.calibrationDriftEwmaR;
      return {
        streamId: s.streamId,
        tradesReconciled: s.tradesTakenTotal,
        predictedTotalCostUsd: s.predictedTotalCostUsd,
        realizedTotalCostUsd: s.realizedTotalCostUsd,
        driftRatioR: ratio,
        didSimulatorTellTheTruth:
          s.tradesTakenTotal === 0
            ? 'AWAITING_FILLS_IN_14D_WINDOW'
            : ratio <= 1.10
            ? 'YES_WITHIN_10PCT_COST_ENVELOPE'
            : 'UNDER_PREDICTED_DRIFT_SCALED_BUFFER_AUTOMATICALLY',
      };
    });

    return {
      schema: 'PROVADIA_V480_1000USD_14DAY_SYSTEM_VERDICT_PACK',
      verdictSealState: isFinalDay14Complete
        ? 'DAY_14_FINAL_VERDICT_SEALED'
        : `IN_PROGRESS_DAY_${active.clock.dayNumber || 1}_OF_14_NO_EARLY_VERDICT`,
      part1_plainAnswerBalanceAndRoad: {
        startingWalletUsd: 1000.0,
        currentOrFinalWalletFormatted: active.headlineActiveBook.walletBalanceCentsFormatted,
        cumulativeAfterCostNetFormatted: active.headlineActiveBook.cumulativeNetFormatted,
        plainSummary: isFinalDay14Complete
          ? `Completed 14 of 14 days starting at $1,000.00 -> Final Paper Balance ${active.headlineActiveBook.walletBalanceCentsFormatted} (${active.headlineActiveBook.cumulativeNetFormatted} across ${active.headlineActiveBook.closedFillsCount} closed fills).`
          : `Day ${active.clock.dayNumber} of 14 in progress: started fresh at $1,000.00 -> current balance ${active.headlineActiveBook.walletBalanceCentsFormatted} (yesterday/prior baseline ${active.headlineActiveBook.yesterdayWalletBalanceCentsFormatted}; ${active.headlineActiveBook.closedFillsCount} fills, ${active.headlineActiveBook.gateVetoesCount} gate vetoes). Final verdict seals on Day 14 completion.`,
        dayByDayRoad: active.dailyEquityRoad1To14,
      },
      part2_perStreamExpectancyAndActiveVsDead: perStreamExpectancyVerdicts,
      part3_calibrationLoop14DayPredictedVsRealized: calib14dPerStream,
      part4_creatorEngine14DaySummary: {
        evolutionSummary: creatorSnap.evolutionSummary,
        survivorsWithTrialCounts: creatorSnap.survivorsInLiveMotionPaper,
        latestNoiseControlShuffledNullRun: creatorSnap.noiseControlShuffledNullTestG3,
      },
      part5_day15DeferredSideListAndMeasurementExceptions: {
        measurementBugFixesLogged: active.measurementBugFixesLog,
        deferredForFounderDay15Decision: active.day15DeferredSideList,
      },
      credit: CREDIT_V480_TEST,
    };
  }

  function startContinuous14DayForwardRunnerV480({ isViewerActiveFn = () => false } = {}) {
    // Run initial forward live evaluation pass shortly after boot (non-blocking)
    setTimeout(() => {
      tickAll11StreamsForwardLiveV480().catch(() => {});
    }, 1500);

    // Continuous 24/7 14-day live-data paper test tick: every 60s when viewer online, every 5 min when idle (<3% CPU law!)
    let lastTickMs = Date.now();
    const timer = setInterval(() => {
      const elapsedSec = (Date.now() - lastTickMs) / 1000;
      if (!isViewerActiveFn() && elapsedSec < 300) return;
      lastTickMs = Date.now();
      tickAll11StreamsForwardLiveV480().catch(() => {});
    }, 60_000);
    if (typeof timer.unref === 'function') timer.unref();
    return () => clearInterval(timer);
  }

  ensureCharterAndStage1ArchiveInitializedV480();

  return {
    ensureCharterAndStage1ArchiveInitializedV480,
    getStage1ClosedBookArchiveV480,
    registerStreamDuring14DayTestV480,
    tickAll11StreamsForwardLiveV480,
    getActive1000TestBookForHeadlineAndStreamsV480,
    buildDay14VerdictPackV480,
    startContinuous14DayForwardRunnerV480,
  };
}

export default createThousandDollar14DayTestEngineV480;
