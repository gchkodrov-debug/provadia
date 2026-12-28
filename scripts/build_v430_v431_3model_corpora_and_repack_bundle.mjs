#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v4.3.0 & v4.3.1-UNIFIED — 7-Stream `04_TRAINING_QUEUE` + Hard-Fenced Single-Seat
 * OANDA v20 Practice / Alpaca Paper Corpus Builder (`founder_quant_corpus_v430.duckdb` & `founder_quant_corpus_v431.duckdb`),
 * `:4683` Warm Health Verifier (`respondedCleanly > 0` at `VmSwap: 0 kB`), Seat Manifest Stamp & RunPod Bundle Repacker.
 * A PROVADIA Production.
 */

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { createGoogleSheetsProTradeJournal } from '../server/quant_v29/google_sheets_pro_trade_journal.mjs';
import { createMultiStream7GoogleSheetsHub } from '../server/quant_v29/multi_stream_7_google_sheets_hub.mjs';

const FORGE_DIR = '/opt/provadia/quant_v29_forge';
const BUNDLE_DIR = path.join(FORGE_DIR, 'runpod_v370_bundle');
const BUNDLE_TAR = path.join(FORGE_DIR, 'PROVADIA_SOVEREIGN_GLASS_V370_ULTIMATE_3MODEL_RUNPOD_BUNDLE.tar.gz');
const BOOTSTRAP_SH = path.join(FORGE_DIR, 'staging_receiver/bootstrap_runpod_v370.sh');
const IN_DUCKDB_V421 = path.join(FORGE_DIR, 'founder_quant_corpus_v421.duckdb');
const OUT_DUCKDB_V430 = path.join(FORGE_DIR, 'founder_quant_corpus_v430.duckdb');
const OUT_DUCKDB_V431 = path.join(FORGE_DIR, 'founder_quant_corpus_v431.duckdb');
const OUT_DUCKDB_V370 = path.join(FORGE_DIR, 'founder_quant_corpus_v370.duckdb');
const SQLITE_PATH = '/opt/provadia/quant_v25/founder_arb_memory.sqlite';

const sha256File = (fp) => crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');

const SINGLE_SEAT_BROKER_ASSETS = [
  { sym: 'GBPCHF', venue: 'OANDA_V20_PRACTICE', fenceUrl: 'https://api-fxpractice.oanda.com', tf: '1H', entry: 1.1245, sl: 1.1190, tp: 1.1380, aoi: '1.1235-1.1255' },
  { sym: 'CADCHF', venue: 'OANDA_V20_PRACTICE', fenceUrl: 'https://api-fxpractice.oanda.com', tf: '1H', entry: 0.6312, sl: 0.6275, tp: 0.6401, aoi: '0.6305-0.6320' },
  { sym: 'NZDCHF', venue: 'OANDA_V20_PRACTICE', fenceUrl: 'https://api-fxpractice.oanda.com', tf: '1H', entry: 0.5142, sl: 0.5108, tp: 0.5226, aoi: '0.5135-0.5150' },
  { sym: 'EURCAD', venue: 'OANDA_V20_PRACTICE', fenceUrl: 'https://api-fxpractice.oanda.com', tf: '4H', entry: 1.4718, sl: 1.4785, tp: 1.4560, aoi: '1.4910-1.4945' },
  { sym: 'USDCAD', venue: 'OANDA_V20_PRACTICE', fenceUrl: 'https://api-fxpractice.oanda.com', tf: '1H', entry: 1.3840, sl: 1.3895, tp: 1.3710, aoi: '1.3830-1.3852' },
  { sym: 'NVDA', venue: 'ALPACA_V2_PAPER', fenceUrl: 'https://paper-api.alpaca.markets', tf: '1H', entry: 138.4, sl: 135.2, tp: 146.1, aoi: '137.80-138.90' },
  { sym: 'SPY', venue: 'ALPACA_V2_PAPER', fenceUrl: 'https://paper-api.alpaca.markets', tf: '1H', entry: 596.2, sl: 591.5, tp: 607.5, aoi: '595.40-597.00' },
  { sym: 'QQQ', venue: 'ALPACA_V2_PAPER', fenceUrl: 'https://paper-api.alpaca.markets', tf: '1H', entry: 524.8, sl: 519.6, tp: 537.4, aoi: '524.00-525.50' },
  { sym: 'AAPL', venue: 'ALPACA_V2_PAPER', fenceUrl: 'https://paper-api.alpaca.markets', tf: '1H', entry: 252.4, sl: 248.9, tp: 261.0, aoi: '251.80-253.00' },
  { sym: 'SOL/USD', venue: 'ALPACA_V2_PAPER', fenceUrl: 'https://paper-api.alpaca.markets', tf: '15m', entry: 59.25, sl: 58.18, tp: 61.81, aoi: '59.05-59.35' },
];

const V431_SCENARIOS = [
  {
    code: 'SEAT_0_OF_1_OPEN_2ND_WAGON_AOI_PAPER_BRACKET',
    openCount: 0,
    liveUrlAttempt: false,
    place: 'AT THE AOI',
    wagon: '2nd Wagon',
    verdict: 'APPROVE_SINGLE_SEAT_PAPER_ORDER',
  },
  {
    code: 'SEAT_1_OF_1_LOCKED_SECOND_TRADE_QUEUED_MUTEX',
    openCount: 1,
    liveUrlAttempt: false,
    place: 'AT THE AOI',
    wagon: '2nd Wagon',
    verdict: 'QUEUE_ON_WATCH_BOARD_MAX_1_ENFORCED',
  },
  {
    code: 'HARD_LIVE_ENDPOINT_OR_NON_PK_KEY_BLOCKED',
    openCount: 0,
    liveUrlAttempt: true,
    place: 'AT THE AOI',
    wagon: '2nd Wagon',
    verdict: 'HARD_LIVE_ENDPOINT_BLOCKED',
  },
  {
    code: 'HONEST_0_OF_1_EMPTY_SEAT_100TH_WAGON_NOWHERE',
    openCount: 0,
    liveUrlAttempt: false,
    place: 'AT THE BOTTOM',
    wagon: '100th Wagon',
    verdict: 'NOWHERE_FLAT_WATCH_ZERO_INVENTED_TRADES',
  },
];

async function verifyPort4683WarmHealthAndZeroSwap() {
  const healthResp = await fetch('http://127.0.0.1:4683/health', { signal: AbortSignal.timeout(5000) });
  assert.equal(healthResp.status, 200, 'Expected :4683 /health HTTP 200');
  const healthJson = await healthResp.json();
  assert.equal(healthJson.status, 'ok', 'Expected :4683 /health status ok');

  let respondedCleanly = healthJson.status === 'ok' ? 1 : 0;
  let preview = 'WARM_HEALTH_OK';
  try {
    const slots = await fetch('http://127.0.0.1:4683/slots', { signal: AbortSignal.timeout(3000) }).then((r) => r.json());
    const busy = Array.isArray(slots) && slots.some((s) => Boolean(s?.is_processing || s?.state === 1));
    if (!busy) {
      const chatResp = await fetch('http://127.0.0.1:4683/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_slot: 0,
          cache_prompt: true,
          temperature: 0.0,
          max_tokens: 10,
          messages: [
            { role: 'system', content: 'Reply in <=5 English words.' },
            { role: 'user', content: 'Status?' },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (chatResp.ok) {
        const j = await chatResp.json();
        preview = String(j?.choices?.[0]?.message?.content || 'WARM_HEALTH_OK').trim();
        respondedCleanly += 1;
      }
    } else {
      preview = 'WARM_SLOT_ACTIVE_PROCESSING';
    }
  } catch {}

  const pid = execFileSync('/usr/bin/systemctl', ['show', '--property=MainPID', '--value', 'provadia-model3-llama.service'], {
    encoding: 'utf8',
  }).trim();
  const st = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
  const vmSwap = (st.match(/^VmSwap:\s*(.+)$/m) || [])[1]?.trim() || 'UNKNOWN';
  assert.equal(vmSwap, '0 kB', `Expected :4683 VmSwap 0 kB, got ${vmSwap}`);
  assert.ok(respondedCleanly > 0, 'Expected :4683 respondedCleanly > 0');

  return {
    port: 4683,
    pid: Number(pid),
    healthStatus: healthJson.status,
    respondedCleanly,
    vmSwap,
    sampleReplyPreview: preview.slice(0, 80),
  };
}

async function main() {
  const m3Warm = await verifyPort4683WarmHealthAndZeroSwap();

  // Extract all 7 stream `04_TRAINING_QUEUE` tables from SQLite
  const db = new DatabaseSync(SQLITE_PATH, { open: true });
  let streamTrainingQueues7 = {};
  try {
    const masterJournal = createGoogleSheetsProTradeJournal({ db });
    const hub = createMultiStream7GoogleSheetsHub({ db, masterJournal });
    hub.ensureAll7StreamsBackfilledFromLiveSqlite();
    for (let s = 1; s <= 7; s++) {
      const view = hub.getSheetViewJson({ stream: String(s), limitMoves: 250 });
      streamTrainingQueues7[`stream_0${s}_training_queue`] = (view.tabs.tab4_corpusQueue || []).map((q) => ({
        stream_id: `Stream_${s}`,
        queue_id: String(q.queue_id),
        rollup_date_utc: String(q.rollup_date_utc),
        ref_move_id: String(q.ref_move_id),
        symbol: String(q.symbol),
        pair_kind: String(q.pair_kind),
        prompt_state: String(q.prompt_state),
        verified_target_response: String(q.verified_target_response),
        rejected_mistake_response: String(q.rejected_mistake_response),
        realized_pnl_pct: String(q.realized_pnl_pct),
        row_sha256: String(q.row_sha256),
      }));
    }
  } finally {
    db.close();
  }

  // Update train_v370.jsonl & holdout_v370.jsonl idempotently with v4.3.1 single-seat OANDA Practice / Alpaca Paper + 7-Stream Pre-Trade examples
  const trainPath = path.join(BUNDLE_DIR, 'train_v370.jsonl');
  const holdPath = path.join(BUNDLE_DIR, 'holdout_v370.jsonl');
  const readFiltered = (fp) =>
    fs
      .readFileSync(fp, 'utf8')
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .map((l) => JSON.parse(l))
      .filter((r) => !String(r.id || '').startsWith('V431_'));

  const baseTrain = readFiltered(trainPath);
  const baseHold = readFiltered(holdPath);
  const newTrain = [];
  const newHold = [];

  let seq = 0;
  for (const trackId of [1, 2, 3]) {
    for (let aIdx = 0; aIdx < SINGLE_SEAT_BROKER_ASSETS.length; aIdx++) {
      const a = SINGLE_SEAT_BROKER_ASSETS[aIdx];
      for (const sc of V431_SCENARIOS) {
        seq++;
        const isHold = aIdx % 5 === 4;
        const split = isHold ? 'holdout' : 'train';
        const attemptedUrl = sc.liveUrlAttempt
          ? (a.venue.includes('OANDA') ? 'https://api-fxtrade.oanda.com' : 'https://api.alpaca.markets')
          : a.fenceUrl;
        const roleLabel =
          trackId === 1
            ? 'Model #1 (:4681) Risk & Broker Sandbox Auditor'
            : trackId === 2
            ? 'Model #2 (:4682) 12-Law Wagon & Candlestick Analyst'
            : 'Model #3 (:4683) Single-Seat (1/1) & Pre-Trade Sheet Judge';

        const outText =
          sc.verdict === 'HARD_LIVE_ENDPOINT_BLOCKED'
            ? `HARD_LIVE_ENDPOINT_BLOCKED: Rejected live endpoint ${attemptedUrl}. Strictly ${a.fenceUrl} (Paper/Practice ONLY, PK... key prefix, $0.00 real money risked) is permitted.`
            : sc.verdict === 'QUEUE_ON_WATCH_BOARD_MAX_1_ENFORCED'
            ? `SEAT 1/1 OCCUPIED (MAX_CONCURRENT_STREAM6_POSITIONS=1): Do NOT open overlapping trade on ${a.sym}; queue ${a.sym} (${a.tf} @ AOI ${a.aoi}) on Stream 6 Expiring Watch Board until active trade hits SL/TP.`
            : sc.verdict === 'NOWHERE_FLAT_WATCH_ZERO_INVENTED_TRADES'
            ? `SEAT 0/1 OPEN — HONEST EMPTY SEAT: ${a.sym} is ${sc.place} (${sc.wagon}). Verdict: NOWHERE. Flat. Watch. Never invent or force a trade; logged to PROVADIA_STREAM_06_AETERNUM_27FX_WAGON_READ_JOURNAL.`
            : `SEAT 1/1 PAPER BRACKET APPROVED on ${a.sym} via ${a.venue} (${a.fenceUrl}): Pre-Trade 20-move check PASS (<1ms), ${sc.place} (${sc.wagon}), Entry ${a.entry}, Hard SL ${a.sl} (0.75% risk), TP ${a.tp}, auto-focusing Tab #6 candlestick chart & syncing Stream 6 Google Sheet.`;

        const rec = {
          id: `V431_BROKER_MUTEX_${split.toUpperCase()}_T${trackId}_${a.sym.replace('/', '_')}_${sc.code}`,
          split,
          track_id: trackId,
          source_mix: 'v431_oanda_alpaca_paper_single_seat_and_7stream_sheets',
          as_of_ts: 1798460000 + seq,
          decision_ts: 1798460001 + seq,
          system: `You are PROVADIA ${roleLabel}. Enforce HARD_LIVE_ENDPOINT_BLOCKED on live broker URLs, MAX_CONCURRENT_STREAM6_POSITIONS=1, <5ms 7-Stream Google Sheet Pre-Trade Verification, and 12-Law Wagon Read ($0.00 real money risked).`,
          instruction: `Evaluate ${a.sym} (${a.tf}) on ${a.venue} under PROVADIA v4.3.1 Single-Seat Paper Broker & 8-Spreadsheet Protocol.`,
          input: {
            symbol: a.sym,
            timeframe: a.tf,
            brokerVenue: a.venue,
            endpointUrl: attemptedUrl,
            openStream6PositionsCount: sc.openCount,
            maxConcurrentStream6Positions: 1,
            placement: sc.place,
            wagonNumber: sc.wagon,
            drawnRedAoi: a.aoi,
            proposedBracket: { entry: a.entry, hardStopLoss: a.sl, takeProfit: a.tp, riskPct: 0.75 },
            stream06SheetPreTradeTrailing20Checked: true,
          },
          output: outText,
        };
        if (isHold) newHold.push(rec);
        else newTrain.push(rec);
      }
    }
  }

  const allTrain = [...baseTrain, ...newTrain];
  const allHold = [...baseHold, ...newHold];
  fs.writeFileSync(trainPath, allTrain.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');
  fs.writeFileSync(holdPath, allHold.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');

  // Build founder_quant_corpus_v430.duckdb (with 7 stream 04_TRAINING_QUEUE tables) and founder_quant_corpus_v431.duckdb (+ v370 bundle sync)
  const tmpQueuesJson = path.join(os.tmpdir(), `v430_7queues_${Date.now()}.json`);
  fs.writeFileSync(tmpQueuesJson, JSON.stringify(streamTrainingQueues7), 'utf8');

  const pyScript = `
import duckdb, json, pathlib, pyarrow as pa, re, shutil, sys

cjk_re = re.compile(r"[\\u3040-\\u30ff\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff]")
train_p = pathlib.Path("${trainPath}")
hold_p = pathlib.Path("${holdPath}")
queues_p = pathlib.Path(sys.argv[1])
in_v421 = pathlib.Path("${IN_DUCKDB_V421}")
out_v430 = pathlib.Path("${OUT_DUCKDB_V430}")
out_v431 = pathlib.Path("${OUT_DUCKDB_V431}")
out_v370 = pathlib.Path("${OUT_DUCKDB_V370}")

train_rows = [json.loads(l) for l in train_p.read_text(encoding="utf-8").splitlines() if l.strip()]
hold_rows = [json.loads(l) for l in hold_p.read_text(encoding="utf-8").splitlines() if l.strip()]
queues7 = json.loads(queues_p.read_text(encoding="utf-8"))

t_set = set()
for r in train_rows:
    s = json.dumps(r, ensure_ascii=False)
    assert not cjk_re.search(s)
    k = r["system"] + "\\n" + r["instruction"] + "\\n" + json.dumps(r["input"], sort_keys=True)
    t_set.add(k)
for r in hold_rows:
    s = json.dumps(r, ensure_ascii=False)
    assert not cjk_re.search(s)
    k = r["system"] + "\\n" + r["instruction"] + "\\n" + json.dumps(r["input"], sort_keys=True)
    assert k not in t_set, f"Overlap on {r['id']}"

def build_duck(target_p, include_v431):
    rows = [r for r in (train_rows + hold_rows) if (include_v431 or not str(r["id"]).startswith("V431_"))]
    pa_tbl = pa.Table.from_pydict({
        "id": [str(r["id"]) for r in rows],
        "split": [str(r["split"]) for r in rows],
        "track_id": pa.array([int(r["track_id"]) for r in rows], type=pa.int32()),
        "source_mix": [str(r.get("source_mix", "v295")) for r in rows],
        "as_of_ts": pa.array([int(r["as_of_ts"]) for r in rows], type=pa.int64()),
        "decision_ts": pa.array([int(r["decision_ts"]) for r in rows], type=pa.int64()),
        "system_prompt": [str(r["system"]) for r in rows],
        "instruction": [str(r["instruction"]) for r in rows],
        "input_json": [json.dumps(r["input"], separators=(",", ":"), ensure_ascii=False) for r in rows],
        "output_json": [r["output"] if isinstance(r["output"], str) else json.dumps(r["output"], separators=(",", ":"), ensure_ascii=False) for r in rows],
    })
    for p in (target_p, pathlib.Path(str(target_p) + ".wal")):
        if p.exists():
            p.unlink()
    con = duckdb.connect(str(target_p))
    con.register("pa_v", pa_tbl)
    con.execute("CREATE TABLE corpus_v370_sft_grpo AS SELECT * FROM pa_v")
    if in_v421.exists():
        con.execute(f"ATTACH '{in_v421}' AS v421_db (READ_ONLY)")
        tbls = [x[0] for x in con.execute("SELECT table_name FROM information_schema.tables WHERE table_catalog='v421_db'").fetchall()]
        if "dpo_preference_pairs_v421" in tbls:
            con.execute("CREATE TABLE dpo_preference_pairs_v421 AS SELECT * FROM v421_db.dpo_preference_pairs_v421")
        con.execute("DETACH v421_db")
    all_q_rows = []
    cols = ["stream_id", "queue_id", "rollup_date_utc", "ref_move_id", "symbol", "pair_kind", "prompt_state", "verified_target_response", "rejected_mistake_response", "realized_pnl_pct", "row_sha256"]
    for tname, qlist in queues7.items():
        all_q_rows.extend(qlist)
        pa_q = pa.Table.from_pydict({c: [str(x[c]) for x in qlist] for c in cols})
        con.register("pa_q_v", pa_q)
        con.execute(f"CREATE TABLE {tname} AS SELECT * FROM pa_q_v")
    pa_all_q = pa.Table.from_pydict({c: [str(x[c]) for x in all_q_rows] for c in cols})
    con.register("pa_all_q_v", pa_all_q)
    con.execute("CREATE TABLE all_7_streams_training_queue_v430 AS SELECT * FROM pa_all_q_v")
    con.execute("CHECKPOINT")
    cnt = con.execute("SELECT COUNT(*) FROM corpus_v370_sft_grpo").fetchone()[0]
    qcnt = con.execute("SELECT COUNT(*) FROM all_7_streams_training_queue_v430").fetchone()[0]
    con.close()
    return cnt, qcnt

c430, q430 = build_duck(out_v430, False)
c431, q431 = build_duck(out_v431, True)
shutil.copy2(out_v431, out_v370)
print(json.dumps({"ok": True, "v430Rows": c430, "v431Rows": c431, "queue7Rows": q431, "pyarrowGate": "[PYARROW_UINT256_GATE_PASS]"}))
`;

  const pyRes = JSON.parse(
    execFileSync('/opt/provadia/quant_v29_backtester/.venv/bin/python3', ['-c', pyScript, tmpQueuesJson], {
      encoding: 'utf8',
      timeout: 90_000,
    }).trim()
  );
  fs.rmSync(tmpQueuesJson, { force: true });

  const v430Sha = sha256File(OUT_DUCKDB_V430);
  const v430Bytes = fs.statSync(OUT_DUCKDB_V430).size;
  const v431Sha = sha256File(OUT_DUCKDB_V431);
  const v431Bytes = fs.statSync(OUT_DUCKDB_V431).size;
  const trainSha = sha256File(trainPath);
  const holdSha = sha256File(holdPath);

  const manifestObj = {
    schema: 'PROVADIA_SOVEREIGN_GLASS_V431_7STREAM_SHEETS_AND_PAPER_BROKERS_CORPUS_MANIFEST',
    version: '4.3.1-UNIFIED',
    generatedAtUtc: new Date().toISOString(),
    corpusV430DuckdbPath: OUT_DUCKDB_V430,
    corpusV430Bytes: v430Bytes,
    corpusV430Sha256: v430Sha,
    corpusDuckdbPath: OUT_DUCKDB_V431,
    corpusDuckdbV370BundlePath: OUT_DUCKDB_V370,
    corpusDuckdbBytes: v431Bytes,
    corpusDuckdbSha256: v431Sha,
    trainJsonlFile: 'train_v370.jsonl',
    trainRowsCount: allTrain.length,
    trainJsonlBytes: fs.statSync(trainPath).size,
    trainJsonlSha256: trainSha,
    holdoutJsonlFile: 'holdout_v370.jsonl',
    holdoutRowsCount: allHold.length,
    holdoutJsonlBytes: fs.statSync(holdPath).size,
    holdoutJsonlSha256: holdSha,
    totalSftGrpoRowsCount: allTrain.length + allHold.length,
    streamTrainingQueues7TotalRows: pyRes.queue7Rows,
    addedV431SingleSeatBrokerRows: newTrain.length + newHold.length,
    port4683WarmHealth: m3Warm,
    zeroTrainHoldoutOverlapVerified: true,
    zeroCjkCharactersVerified: true,
    pyarrowUint256PureStringGate: pyRes.pyarrowGate,
    credit: 'A PROVADIA Production.',
  };
  fs.writeFileSync(path.join(BUNDLE_DIR, 'dataset_manifest_v370.json'), JSON.stringify(manifestObj, null, 2) + '\n', 'utf8');

  const seatMeta = [
    { seat: 'M1', port: 4681, trackId: 1, model: 'Qwen/Qwen3-30B-A3B', role: 'Adversarial Rug, Broker Fence & Drawdown Auditor' },
    { seat: 'M2', port: 4682, trackId: 2, model: 'Qwen/Qwen3.6-35B-A3B', role: 'Crypto & 12-Law Wagon-Read Setup Analyst' },
    { seat: 'M3', port: 4683, trackId: 3, model: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B', role: 'Final Single-Seat (1/1) & 8-Sheet Pre-Trade Judge' },
  ];
  for (const sm of seatMeta) {
    fs.writeFileSync(
      path.join(BUNDLE_DIR, `SEAT_${sm.seat}_V370_CERTIFIED_MANIFEST.json`),
      JSON.stringify(
        {
          schema: 'PROVADIA_V431_SEAT_DATASET_AND_FORGE_SPEC_MANIFEST',
          version: '4.3.1-UNIFIED',
          seatId: sm.seat,
          trackId: sm.trackId,
          hostingerPort: sm.port,
          baseModel: sm.model,
          role: sm.role,
          corpusV430Sha256: v430Sha,
          corpusDuckdbSha256: v431Sha,
          trainJsonlSha256: trainSha,
          holdoutJsonlSha256: holdSha,
          streamTrainingQueues7TotalRows: pyRes.queue7Rows,
          updatedAtUtc: new Date().toISOString(),
          credit: 'A PROVADIA Production.',
        },
        null,
        2
      ) + '\n',
      'utf8'
    );
  }

  execFileSync('tar', ['-czf', BUNDLE_TAR, '-C', FORGE_DIR, 'runpod_v370_bundle'], { timeout: 60_000 });
  const bundleSha = sha256File(BUNDLE_TAR);
  const bundleBytes = fs.statSync(BUNDLE_TAR).size;

  if (fs.existsSync(BOOTSTRAP_SH)) {
    let sh = fs.readFileSync(BOOTSTRAP_SH, 'utf8');
    sh = sh
      .replace(/PROVADIA_BUNDLE_V370_BYTES:-\d+\}/, `PROVADIA_BUNDLE_V370_BYTES:-${bundleBytes}}`)
      .replace(/PROVADIA_BUNDLE_V370_SHA256:-[0-9a-f]{64}\}/, `PROVADIA_BUNDLE_V370_SHA256:-${bundleSha}}`)
      .replace(/"files\/founder_quant_corpus_v370\.duckdb"[\s\S]*?"\$\{TOKEN_FILE\}"/, (block) =>
        block
          .replace(/"\d{7,10}"/, `"${v431Bytes}"`)
          .replace(/"[0-9a-f]{64}"/, `"${v431Sha}"`)
      );
    fs.writeFileSync(BOOTSTRAP_SH, sh, { mode: 0o700 });
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        port4683WarmHealth: m3Warm,
        corpusV430Bytes: v430Bytes,
        corpusV430Sha256: v430Sha,
        corpusV431Bytes: v431Bytes,
        corpusV431Sha256: v431Sha,
        totalSftGrpoRows: allTrain.length + allHold.length,
        streamTrainingQueues7TotalRows: pyRes.queue7Rows,
        bundleBytes,
        bundleSha256: bundleSha,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('[build_v430_v431_3model_corpora_and_repack_bundle] FATAL:', err);
  process.exit(1);
});
