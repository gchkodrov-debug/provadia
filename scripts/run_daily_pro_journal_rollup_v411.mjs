#!/usr/bin/env node
// PROVADIA Sovereign Glass v4.1.1 — Daily Pro-Trader Journal Training Corpus Rollup CLI & Systemd Worker
// Extracts verified winning setups + CORRECT_VETO_SAVED_LOSS catches vs audited Tab 3 mistakes into
// Tab 4 (`04_DAILY_TRAINING_CORPUS_QUEUE`), appends into `founder_quant_corpus_v411.duckdb`, and syncs
// `PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411` in place when Drive proxy is active.
// A PROVADIA Production.

import { DatabaseSync } from 'node:sqlite';
import { createWagonRead12LawsEngine } from '../server/quant_v29/wagon_read_12laws_engine.mjs';
import { createGoogleSheetsProTradeJournal } from '../server/quant_v29/google_sheets_pro_trade_journal.mjs';

const SQLITE_PATH = process.env.PROVADIA_QUANT_SQLITE || '/opt/provadia/quant_v25/founder_arb_memory.sqlite';

async function main() {
  const db = new DatabaseSync(SQLITE_PATH, { open: true });
  try {
    const wagonEngine = createWagonRead12LawsEngine({ db });
    const journal = createGoogleSheetsProTradeJournal({ db, wagonReadEngine: wagonEngine });
    const bf = journal.backfillExistingRealMoves({ wagonEngine });
    const rollup = journal.runDailyTrainingCorpusRollup({ appendToDuckDb: true });
    const driveSync = journal.flushToNativeGoogleSpreadsheetNow({ verifyExportReadback: true });
    console.log(
      JSON.stringify(
        {
          ok: true,
          backfill: bf,
          rollup,
          driveSync,
          status: journal.getPublicSafeJournalStatus(),
        },
        null,
        2
      )
    );
  } finally {
    db.close();
  }
}

main().catch((err) => {
  console.error('[run_daily_pro_journal_rollup_v411] FATAL:', err);
  process.exit(1);
});
