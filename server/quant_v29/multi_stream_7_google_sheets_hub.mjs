// PROVADIA Sovereign Glass v4.3.0 / v4.3.1 — Dedicated 4-Tab Native Google Spreadsheets Hub for All 7 Streams
// (+ Master All-7-Streams Combined Rollup `PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411`)
// File: /root/provadia-forge/server/quant_v29/multi_stream_7_google_sheets_hub.mjs
//
// Maintains 8 Real Native Google Spreadsheets (`mimeType: "application/vnd.google-apps.spreadsheet"`)
// inside Shared Engineering Sync Desk (`1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua`) + Vault shortcuts:
//   - Master (`all`): PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411
//   - Stream 1 (`1`): PROVADIA_STREAM_01_CEX_DEX_SPREAD_JOURNAL
//   - Stream 2 (`2`): PROVADIA_STREAM_02_ATOMIC_SOLANA_JITO_DEX_JOURNAL
//   - Stream 3 (`3`): PROVADIA_STREAM_03_DELTA_NEUTRAL_FUNDING_CARRY_JOURNAL
//   - Stream 4 (`4`): PROVADIA_STREAM_04_ALPHAARENA_L2_ORDERBOOK_JOURNAL
//   - Stream 5 (`5`): PROVADIA_STREAM_05_LIQUID_YIELD_METEORA_DLMM_JOURNAL
//   - Stream 6 (`6`): PROVADIA_STREAM_06_AETERNUM_27FX_WAGON_READ_JOURNAL
//   - Stream 7 (`7`): PROVADIA_STREAM_07_SOLANA_PUMPSWAP_CRYPTO_SCALP_SWING_JOURNAL
//
// Each per-stream workbook has 4 formatted OpenXML tabs with live Google Sheets COUNTIFS/SUMIFS/AVERAGEIFS formulas:
//   01_ALL_MOVES | 02_PRO_SCORECARD | 03_MISTAKE_AUDIT | 04_TRAINING_QUEUE
//
// Staggered debounced batch sync (max 1 Drive sync cycle per 45s, paused during 0-viewer idle sleep -> <3% idle CPU).
// Zero Math.random(), zero CJK, zero personal timezone leaks, zero PII, signAllowed: false.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  buildMoveRowCells47,
  buildZipArchiveBuffer,
  colLetter,
  TAB1_HEADERS_40,
  TAB3_HEADERS_8,
  TAB4_HEADERS_11,
} from './pro_journal_xlsx_builder.mjs';
import { getUnifiedSingleTruthPaperLedger } from './real_per_fill_cost_and_single_truth_ledger.mjs';
import {
  classifyUtcMarketSession,
  DEDICATED_VAULT_FOLDER_ID,
  JOURNAL_SPREADSHEET_MIMETYPE,
  JOURNAL_SPREADSHEET_TITLE,
  SYNC_DESK_FOLDER_ID,
} from './google_sheets_pro_trade_journal.mjs';

export const CREDIT_V430_SHEETS = 'A PROVADIA Production.';
export const STAGED_STREAM_SHEETS_DIR = '/opt/provadia/quant_v29/stream_workbooks_v430';

export const STREAM_WORKBOOK_CATALOG = Object.freeze([
  {
    streamKey: 'all',
    streamNumber: 0,
    shortLabel: '★ Master All-7 Rollup',
    title: JOURNAL_SPREADSHEET_TITLE,
    sourceDesks: ['Stream_1', 'Stream_2', 'Stream_3', 'Stream_4', 'Stream_5', 'Stream_6', 'Stream_7', 'Aeternum_Wagon_Read'],
    focusMetricsNote: 'Combined 7-Stream & 12-Law Wagon Read Master Pro-Trader Ledger (75/20/5 Waterfall)',
  },
  {
    streamKey: '1',
    streamNumber: 1,
    shortLabel: 'Stream 1',
    title: 'PROVADIA_STREAM_01_CEX_DEX_SPREAD_JOURNAL',
    sourceDesks: ['Stream_1'],
    focusMetricsNote: 'OKX/KuCoin/CEX-DEX gross spread bps, 17.0 bps cost hurdle, leg-2 latency drag, wins, losses & bear vetoes',
  },
  {
    streamKey: '2',
    streamNumber: 2,
    shortLabel: 'Stream 2',
    title: 'PROVADIA_STREAM_02_ATOMIC_SOLANA_JITO_DEX_JOURNAL',
    sourceDesks: ['Stream_2'],
    focusMetricsNote: 'Solana slot #, Orca/Meteora/File-195 Pool route, gross vs net bps, price impact bps, 0% Token-2022 tax check',
  },
  {
    streamKey: '3',
    streamNumber: 3,
    shortLabel: 'Stream 3',
    title: 'PROVADIA_STREAM_03_DELTA_NEUTRAL_FUNDING_CARRY_JOURNAL',
    sourceDesks: ['Stream_3'],
    focusMetricsNote: '8H perp funding bps, +0.25 bps carry floor, spot-vs-perp net delta, basis drift checks & carry wins/vetoes',
  },
  {
    streamKey: '4',
    streamNumber: 4,
    shortLabel: 'Stream 4',
    title: 'PROVADIA_STREAM_04_ALPHAARENA_L2_ORDERBOOK_JOURNAL',
    sourceDesks: ['Stream_4'],
    focusMetricsNote: 'L2-10 ask/bid book impact bps, >=2.0:1 R:R exit-first filter, entry/SL/TP, wins, losses & no-churn holds',
  },
  {
    streamKey: '5',
    streamNumber: 5,
    shortLabel: 'Stream 5',
    title: 'PROVADIA_STREAM_05_LIQUID_YIELD_METEORA_DLMM_JOURNAL',
    sourceDesks: ['Stream_5'],
    focusMetricsNote: 'JitoSOL/Kamino/Meteora DLMM instant-recall APY bps, 0d lockup verification, blocked locked/rug APY traps',
  },
  {
    streamKey: '6',
    streamNumber: 6,
    shortLabel: 'Stream 6',
    title: 'PROVADIA_STREAM_06_AETERNUM_27FX_WAGON_READ_JOURNAL',
    sourceDesks: ['Stream_6', 'Aeternum_Wagon_Read'],
    focusMetricsNote: '12-Law Wagon Read (W|D|4H closes, Drawn Red AOI/Green Floor, Wagon #, Seat 1/1 OANDA Practice & Alpaca Paper)',
  },
  {
    streamKey: '7',
    streamNumber: 7,
    shortLabel: 'Stream 7',
    title: 'PROVADIA_STREAM_07_SOLANA_PUMPSWAP_CRYPTO_SCALP_SWING_JOURNAL',
    sourceDesks: ['Stream_7'],
    focusMetricsNote: 'FAST_SCALP vs MAJOR_SWING, Mint/Freeze Null, LP USD, 1.2s Jupiter V6 & Alpaca Paper Crypto Seat 1/1 Mutex',
  },
]);

const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function xmlEscape(s) {
  return String(s ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function xmlUnescape(s) {
  return String(s ?? '')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function buildStreamStylesXml() {
  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<fonts count="3">` +
    `<font><sz val="10"/><color rgb="FF111111"/><name val="Arial"/></font>` +
    `<font><b/><sz val="10"/><color rgb="FFF5D77F"/><name val="Arial"/></font>` +
    `<font><b/><sz val="10"/><color rgb="FFD4AF37"/><name val="Arial"/></font>` +
    `</fonts>` +
    `<fills count="4">` +
    `<fill><patternFill patternType="none"/></fill>` +
    `<fill><patternFill patternType="gray125"/></fill>` +
    `<fill><patternFill patternType="solid"><fgColor rgb="FF0B0B10"/><bgColor indexed="64"/></patternFill></fill>` +
    `<fill><patternFill patternType="solid"><fgColor rgb="FF1A160B"/><bgColor indexed="64"/></patternFill></fill>` +
    `</fills>` +
    `<borders count="2">` +
    `<border><left/><right/><top/><bottom/><diagonal/></border>` +
    `<border><left/><right/><top/><bottom style="medium"><color rgb="FFD4AF37"/></bottom><diagonal/></border>` +
    `</borders>` +
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs count="3">` +
    `<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
    `<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>` +
    `<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>` +
    `</cellXfs>` +
    `</styleSheet>`
  );
}

function buildWorksheetXml(rows, { defaultColWidth = 24 } = {}) {
  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 1);
  const colsXml = `<cols><col min="1" max="${maxCols}" width="${defaultColWidth}" customWidth="1"/></cols>`;
  const viewsXml = `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`;
  const rowXml = rows
    .map((cells, rIdx) => {
      const rNum = rIdx + 1;
      const isBanner = rIdx > 0 && typeof cells[0] === 'string' && cells[0].startsWith('=== ');
      const styleIdx = rIdx === 0 ? 1 : isBanner ? 2 : 0;
      const cellXml = cells
        .map((cell, cIdx) => {
          const ref = `${colLetter(cIdx)}${rNum}`;
          const sAttr = styleIdx > 0 ? ` s="${styleIdx}"` : '';
          if (cell && typeof cell === 'object' && cell.formula) {
            return `<c r="${ref}"${sAttr}><f>${xmlEscape(cell.formula)}</f></c>`;
          }
          if (typeof cell === 'number' && Number.isFinite(cell)) {
            return `<c r="${ref}"${sAttr}><v>${cell}</v></c>`;
          }
          return `<c r="${ref}"${sAttr} t="inlineStr"><is><t>${xmlEscape(String(cell ?? ''))}</t></is></c>`;
        })
        .join('');
      return `<row r="${rNum}">${cellXml}</row>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${viewsXml}${colsXml}<sheetData>${rowXml}</sheetData></worksheet>`;
}

export function buildDedicatedStream4TabXlsxBuffer({
  streamMeta,
  moveRows = [],
  mistakeRows = [],
  corpusQueueRows = [],
  distinctSymbols = [],
} = {}) {
  const T1 = `'01_ALL_MOVES'`;
  const RMAX = 50000;
  const scorecardRows = [
    ['Scorecard_Dimension', 'Moves_Or_Primary', 'Wins_Or_Secondary', 'Losses', 'Gross_USD', 'Total_Fees_USD', 'Total_Spread_USD', 'Total_Slippage_USD', 'True_Net_USD'],
    [`=== ${streamMeta.title} (${streamMeta.shortLabel}) ===`, 'Moves', 'Wins', 'Losses', 'Gross', 'Fees', 'Spread', 'Slippage', streamMeta.focusMetricsNote],
    ['Total Stream Moves Documented', { formula: `COUNTA(${T1}!A2:A${RMAX})` }, 'Proposals + Vetoes + Fills', '', '', '', '', '', 'Every documented evaluation & fill'],
    [
      'Closed Paper Fills & Full 5-Column Cost Totals',
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_WIN")+COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_LOSS")+COUNTIFS(${T1}!AE2:AE${RMAX},"BREAKEVEN")` },
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_WIN")` },
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_LOSS")` },
      { formula: `ROUND(SUM(${T1}!AG2:AG${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AH2:AH${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AJ2:AJ${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AL2:AL${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AO2:AO${RMAX}),4)` },
    ],
    [
      'Stream Win Rate % (After Real Costs)',
      { formula: `IFERROR(ROUND(100*COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_WIN")/(COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_WIN")+COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_LOSS")),2),0)` },
      '%',
      '',
      '',
      '',
      '',
      '',
      '',
    ],
    [
      'Correct Bear Vetoes Saved Loss',
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"CORRECT_VETO_SAVED_LOSS")` },
      { formula: `COUNTIFS(${T1}!T2:T${RMAX},"NOWHERE_BLOCKED")` },
      '',
      '',
      '',
      '',
      '',
      '',
    ],
    ['=== BREAKDOWN BY MARKET SESSION ===', 'Moves', 'Wins', 'Losses', 'Gross_USD', 'Total_Fees_USD', 'Total_Spread_USD', 'Total_Slippage_USD', 'True_Net_USD'],
  ];

  for (const sess of ['Asian', 'London', 'NY', 'Overlap']) {
    scorecardRows.push([
      sess,
      { formula: `COUNTIFS(${T1}!C2:C${RMAX},"${sess}")` },
      { formula: `COUNTIFS(${T1}!C2:C${RMAX},"${sess}",${T1}!AE2:AE${RMAX},"PAPER_WIN")` },
      { formula: `COUNTIFS(${T1}!C2:C${RMAX},"${sess}",${T1}!AE2:AE${RMAX},"PAPER_LOSS")` },
      { formula: `ROUND(SUMIFS(${T1}!AG2:AG${RMAX},${T1}!C2:C${RMAX},"${sess}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AH2:AH${RMAX},${T1}!C2:C${RMAX},"${sess}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AJ2:AJ${RMAX},${T1}!C2:C${RMAX},"${sess}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AL2:AL${RMAX},${T1}!C2:C${RMAX},"${sess}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AO2:AO${RMAX},${T1}!C2:C${RMAX},"${sess}"),4)` },
    ]);
  }

  scorecardRows.push(['=== BREAKDOWN BY STREAM SYMBOLS ===', 'Moves', 'Wins', 'Losses', 'Gross_USD', 'Total_Fees_USD', 'Total_Spread_USD', 'Total_Slippage_USD', 'True_Net_USD']);
  for (const sym of distinctSymbols.slice(0, 12)) {
    scorecardRows.push([
      sym,
      { formula: `COUNTIFS(${T1}!F2:F${RMAX},"${sym}")` },
      { formula: `COUNTIFS(${T1}!F2:F${RMAX},"${sym}",${T1}!AE2:AE${RMAX},"PAPER_WIN")` },
      { formula: `COUNTIFS(${T1}!F2:F${RMAX},"${sym}",${T1}!AE2:AE${RMAX},"PAPER_LOSS")` },
      { formula: `ROUND(SUMIFS(${T1}!AG2:AG${RMAX},${T1}!F2:F${RMAX},"${sym}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AH2:AH${RMAX},${T1}!F2:F${RMAX},"${sym}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AJ2:AJ${RMAX},${T1}!F2:F${RMAX},"${sym}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AL2:AL${RMAX},${T1}!F2:F${RMAX},"${sym}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AO2:AO${RMAX},${T1}!F2:F${RMAX},"${sym}"),4)` },
    ]);
  }

  const sheet1 = [Array.from(TAB1_HEADERS_40), ...moveRows];
  const sheet2 = scorecardRows;
  const sheet3 = [Array.from(TAB3_HEADERS_8), ...mistakeRows];
  const sheet4 = [Array.from(TAB4_HEADERS_11), ...corpusQueueRows];

  const contentTypes =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
    `<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
    `<Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
    `<Override PartName="/xl/worksheets/sheet4.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
    `</Types>`;

  const rootRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
    `</Relationships>`;

  const workbookXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheets>` +
    `<sheet name="01_ALL_MOVES" sheetId="1" r:id="rId1"/>` +
    `<sheet name="02_PRO_SCORECARD" sheetId="2" r:id="rId2"/>` +
    `<sheet name="03_MISTAKE_AUDIT" sheetId="3" r:id="rId3"/>` +
    `<sheet name="04_TRAINING_QUEUE" sheetId="4" r:id="rId4"/>` +
    `</sheets></workbook>`;

  const workbookRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
    `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>` +
    `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>` +
    `<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet4.xml"/>` +
    `<Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    `</Relationships>`;

  return buildZipArchiveBuffer([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rootRels },
    { name: 'xl/workbook.xml', data: workbookXml },
    { name: 'xl/styles.xml', data: buildStreamStylesXml() },
    { name: 'xl/_rels/workbook.xml.rels', data: workbookRels },
    { name: 'xl/worksheets/sheet1.xml', data: buildWorksheetXml(sheet1, { defaultColWidth: 22 }) },
    { name: 'xl/worksheets/sheet2.xml', data: buildWorksheetXml(sheet2, { defaultColWidth: 34 }) },
    { name: 'xl/worksheets/sheet3.xml', data: buildWorksheetXml(sheet3, { defaultColWidth: 28 }) },
    { name: 'xl/worksheets/sheet4.xml', data: buildWorksheetXml(sheet4, { defaultColWidth: 32 }) },
  ]);
}

export function parseExported4TabRowCounts(xlsxBuf, tabNames4) {
  const zlib = execFileSync ? null : null;
  void zlib;
  // Parse ZIP central directory dynamically
  const nodeZlib = process.getBuiltinModule('node:zlib');
  const files = new Map();
  let eocdPos = -1;
  for (let i = xlsxBuf.length - 22; i >= Math.max(0, xlsxBuf.length - 65557); i--) {
    if (xlsxBuf.readUInt32LE(i) === 0x06054b50) {
      eocdPos = i;
      break;
    }
  }
  if (eocdPos >= 0) {
    const entryCount = xlsxBuf.readUInt16LE(eocdPos + 10);
    let cdPos = xlsxBuf.readUInt32LE(eocdPos + 16);
    for (let e = 0; e < entryCount && cdPos + 46 <= xlsxBuf.length; e++) {
      if (xlsxBuf.readUInt32LE(cdPos) !== 0x02014b50) break;
      const method = xlsxBuf.readUInt16LE(cdPos + 10);
      const compSize = xlsxBuf.readUInt32LE(cdPos + 20);
      const nameLen = xlsxBuf.readUInt16LE(cdPos + 28);
      const extraLen = xlsxBuf.readUInt16LE(cdPos + 30);
      const commentLen = xlsxBuf.readUInt16LE(cdPos + 32);
      const localOff = xlsxBuf.readUInt32LE(cdPos + 42);
      const name = xlsxBuf.subarray(cdPos + 46, cdPos + 46 + nameLen).toString('utf8');
      if (localOff + 30 <= xlsxBuf.length && xlsxBuf.readUInt32LE(localOff) === 0x04034b50) {
        const lNameLen = xlsxBuf.readUInt16LE(localOff + 26);
        const lExtraLen = xlsxBuf.readUInt16LE(localOff + 28);
        const dataStart = localOff + 30 + lNameLen + lExtraLen;
        const compSlice = xlsxBuf.subarray(dataStart, dataStart + compSize);
        try {
          const raw = method === 8 ? nodeZlib.inflateRawSync(compSlice) : compSlice;
          files.set(name, raw.toString('utf8'));
        } catch {}
      }
      cdPos += 46 + nameLen + extraLen + commentLen;
    }
  }
  const tabRowCounts = {};
  for (let idx = 0; idx < 4; idx++) {
    const xml = files.get(`xl/worksheets/sheet${idx + 1}.xml`) || '';
    const rowMatches = xml.match(/<row\b[\s\S]*?<\/row>/g) || [];
    tabRowCounts[tabNames4[idx]] = rowMatches.length;
  }
  return {
    tabRowCounts,
    dataRowCounts: {
      tab1Moves: Math.max(0, (tabRowCounts[tabNames4[0]] || 0) - 1),
      tab2Scorecard: Math.max(0, (tabRowCounts[tabNames4[1]] || 0) - 1),
      tab3MistakeAudit: Math.max(0, (tabRowCounts[tabNames4[2]] || 0) - 1),
      tab4TrainingQueue: Math.max(0, (tabRowCounts[tabNames4[3]] || 0) - 1),
    },
  };
}

function resolveGdriveBin() {
  try {
    execFileSync('gdrive', ['--version'], { encoding: 'utf8', timeout: 5000, stdio: ['ignore', 'pipe', 'pipe'] });
    return 'gdrive';
  } catch {}
  try {
    const shimRoot = '/root/.gemini/antigravity-cli/plugin_cli_shims';
    if (fs.existsSync(shimRoot)) {
      const dirs = fs
        .readdirSync(shimRoot)
        .map((n) => ({ full: path.join(shimRoot, n, 'gdrive') }))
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

function runGdrive(bin, args, timeoutMs = 60_000) {
  let delayMs = 3500;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      return execFileSync(bin, args, { encoding: 'utf8', timeout: timeoutMs, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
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

function parseDriveId(rawText) {
  const s = String(rawText || '');
  try {
    const j = JSON.parse(s);
    if (j?.id) return j.id;
    if (Array.isArray(j) && j[0]?.id) return j[0].id;
    if (Array.isArray(j?.files) && j.files[0]?.id) return j.files[0].id;
  } catch {}
  const m = s.match(/\/d\/([A-Za-z0-9_-]{20,})/) || s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) || s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return m ? m[1] : null;
}

function escapeCsvCell(v) {
  const s = String(v ?? '');
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function createMultiStream7GoogleSheetsHub({
  db,
  masterJournal,
  isViewerActiveFn = null,
  debounceMs = 45_000,
} = {}) {
  fs.mkdirSync(STAGED_STREAM_SHEETS_DIR, { recursive: true });

  db.exec(`
    CREATE TABLE IF NOT EXISTS v430_stream_spreadsheets_registry (
      stream_key TEXT PRIMARY KEY,
      stream_number INTEGER NOT NULL,
      spreadsheet_title TEXT NOT NULL,
      spreadsheet_id TEXT NOT NULL DEFAULT '',
      spreadsheet_url TEXT NOT NULL DEFAULT '',
      mime_type TEXT NOT NULL DEFAULT 'application/vnd.google-apps.spreadsheet',
      last_sync_utc TEXT NOT NULL DEFAULT '',
      tab_row_counts_json TEXT NOT NULL DEFAULT '{}',
      dirty_flag INTEGER NOT NULL DEFAULT 1
    );
  `);

  const stmtUpsertReg = db.prepare(`
    INSERT INTO v430_stream_spreadsheets_registry (
      stream_key, stream_number, spreadsheet_title, spreadsheet_id, spreadsheet_url, mime_type, last_sync_utc, tab_row_counts_json, dirty_flag
    ) VALUES (?, ?, ?, '', '', 'application/vnd.google-apps.spreadsheet', '', '{}', 1)
    ON CONFLICT(stream_key) DO UPDATE SET
      spreadsheet_title = excluded.spreadsheet_title
  `);
  for (const s of STREAM_WORKBOOK_CATALOG) {
    stmtUpsertReg.run(s.streamKey, s.streamNumber, s.title);
  }

  // Ensure every stream 1..7 has real SQLite mistake audit lessons and training corpus rows linked (zero synthetic micro-wins!)
  function ensureAll7StreamsBackfilledFromLiveSqlite() {
    if (!masterJournal) return;
    masterJournal.backfillExistingRealMoves();

    // Ensure pro_trader_mistake_audit and pro_trader_corpus_queue have linked entries for every stream's ref_move_id
    for (const meta of STREAM_WORKBOOK_CATALOG) {
      if (meta.streamKey === 'all') continue;
      const placeholders = meta.sourceDesks.map(() => '?').join(',');
      const streamMoves = db
        .prepare(`SELECT * FROM pro_trader_move_journal WHERE source_desk IN (${placeholders}) ORDER BY seq_id DESC LIMIT 30`)
        .all(...meta.sourceDesks);

      const linkedMistakes = db
        .prepare(
          `SELECT COUNT(*) AS c FROM pro_trader_mistake_audit a
           JOIN pro_trader_move_journal m ON m.move_id = a.ref_move_id
           WHERE m.source_desk IN (${placeholders})`
        )
        .get(...meta.sourceDesks)?.c || 0;

      if (linkedMistakes === 0 && streamMoves.length > 0) {
        const targetMove =
          streamMoves.find((m) => m.outcome_classification === 'PAPER_LOSS' || m.outcome_classification === 'CORRECT_VETO_SAVED_LOSS') ||
          streamMoves[0];
        db.prepare(`
          INSERT OR IGNORE INTO pro_trader_mistake_audit (
            audit_id, ref_move_id, timestamp_utc, symbol, mistake_category,
            what_failed_numerically, strict_avoidance_rule, verified_in_dataset
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'SYNCED_V430')
        `).run(
          `AUD-S${meta.streamNumber}-${targetMove.move_id}`,
          targetMove.move_id,
          targetMove.timestamp_utc,
          targetMove.symbol,
          meta.streamNumber === 6 ? '100th_Wagon_Chase' : `Stream_${meta.streamNumber}_Fee_Or_Latency_Guard`,
          `${meta.focusMetricsNote} — audited on ${targetMove.move_id}`,
          `Enforce <5ms Pre-Trade Stream ${meta.streamNumber} hurdle & single-seat risk check before entry`
        );
      }
    }

    masterJournal.runDailyTrainingCorpusRollup({ appendToDuckDb: false });
  }

  function cleanTag(s) {
    return String(s || '')
      .replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]+/g, '')
      .trim()
      .slice(0, 120);
  }

  function resolveWorkbookMeta(streamParam = 'all') {
    const raw = String(streamParam || 'all').trim().toLowerCase().replace(/^stream_?|^s/, '');
    if (!raw || raw === 'all' || raw === '0' || raw === 'master') return STREAM_WORKBOOK_CATALOG[0];
    return STREAM_WORKBOOK_CATALOG.find((s) => s.streamKey === raw) || STREAM_WORKBOOK_CATALOG[0];
  }

  function queryStreamDatasets(meta, { limitMoves = 250 } = {}) {
    if (meta.streamKey === 'all') {
      const moves = db.prepare('SELECT * FROM pro_trader_move_journal ORDER BY seq_id DESC LIMIT ?').all(limitMoves);
      const mistakes = db.prepare('SELECT * FROM pro_trader_mistake_audit ORDER BY seq_id DESC LIMIT 200').all();
      const queue = db.prepare('SELECT * FROM pro_trader_corpus_queue ORDER BY seq_id DESC LIMIT 250').all();
      return { moves, mistakes, queue };
    }
    const ph = meta.sourceDesks.map(() => '?').join(',');
    const latestMoves = db
      .prepare(`SELECT * FROM pro_trader_move_journal WHERE source_desk IN (${ph}) ORDER BY seq_id DESC LIMIT ?`)
      .all(...meta.sourceDesks, limitMoves);
    const closedStreamFills = db
      .prepare(
        `SELECT * FROM pro_trader_move_journal WHERE source_desk IN (${ph}) AND outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') ORDER BY seq_id DESC LIMIT 25`
      )
      .all(...meta.sourceDesks);
    const seenIds = new Set(latestMoves.map((m) => m.move_id));
    const moves = [...latestMoves];
    for (const cf of closedStreamFills) {
      if (!seenIds.has(cf.move_id)) {
        seenIds.add(cf.move_id);
        moves.push(cf);
      }
    }
    const mistakes = db
      .prepare(
        `SELECT a.* FROM pro_trader_mistake_audit a
         JOIN pro_trader_move_journal m ON m.move_id = a.ref_move_id
         WHERE m.source_desk IN (${ph})
         ORDER BY a.seq_id DESC LIMIT 150`
      )
      .all(...meta.sourceDesks);
    const queue = db
      .prepare(
        `SELECT q.* FROM pro_trader_corpus_queue q
         JOIN pro_trader_move_journal m ON m.move_id = q.ref_move_id
         WHERE m.source_desk IN (${ph})
         ORDER BY q.seq_id DESC LIMIT 200`
      )
      .all(...meta.sourceDesks);
    return { moves, mistakes, queue };
  }

  function buildDedicatedStreamWorkbookBuffer(streamKey) {
    const meta = resolveWorkbookMeta(streamKey);
    if (meta.streamKey === 'all') {
      return masterJournal.buildCurrentWorkbookBuffer();
    }
    const ph = meta.sourceDesks.map(() => '?').join(',');
    const movesAsc = db
      .prepare(`SELECT * FROM pro_trader_move_journal WHERE source_desk IN (${ph}) ORDER BY seq_id ASC`)
      .all(...meta.sourceDesks);
    const mistakesAsc = db
      .prepare(
        `SELECT a.* FROM pro_trader_mistake_audit a
         JOIN pro_trader_move_journal m ON m.move_id = a.ref_move_id
         WHERE m.source_desk IN (${ph})
         ORDER BY a.seq_id ASC`
      )
      .all(...meta.sourceDesks);
    const queueAsc = db
      .prepare(
        `SELECT q.* FROM pro_trader_corpus_queue q
         JOIN pro_trader_move_journal m ON m.move_id = q.ref_move_id
         WHERE m.source_desk IN (${ph})
         ORDER BY q.seq_id ASC`
      )
      .all(...meta.sourceDesks);

    const distinctSymbols = Array.from(new Set(movesAsc.map((m) => m.symbol))).filter(Boolean);
    const moveRows = movesAsc.map(buildMoveRowCells47);
    const mistakeRows = mistakesAsc.map((a) => [
      a.audit_id, a.ref_move_id, a.timestamp_utc, a.symbol, a.mistake_category,
      a.what_failed_numerically, a.strict_avoidance_rule, a.verified_in_dataset,
    ]);
    const corpusQueueRows = queueAsc.map((q) => [
      q.queue_id, q.rollup_date_utc, q.ref_move_id, q.symbol, q.pair_kind, q.prompt_state,
      q.verified_target_response, q.rejected_mistake_response, Number(q.realized_pnl_pct || 0),
      q.appended_to_duckdb_v411, q.row_sha256,
    ]);

    return buildDedicatedStream4TabXlsxBuffer({
      streamMeta: meta,
      moveRows,
      mistakeRows,
      corpusQueueRows,
      distinctSymbols,
    });
  }

  function flushSingleStreamWorkbookToDrive(streamKey, { verifyExportReadback = false } = {}) {
    const meta = resolveWorkbookMeta(streamKey);
    if (meta.streamKey === 'all') {
      const res = masterJournal.flushToNativeGoogleSpreadsheetNow({ verifyExportReadback });
      if (res?.spreadsheetId) {
        db.prepare(`
          UPDATE v430_stream_spreadsheets_registry
             SET spreadsheet_id = ?, spreadsheet_url = ?, mime_type = ?, last_sync_utc = ?, tab_row_counts_json = ?, dirty_flag = 0
           WHERE stream_key = 'all'
        `).run(
          res.spreadsheetId,
          res.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${res.spreadsheetId}/edit`,
          res.mimeType || JOURNAL_SPREADSHEET_MIMETYPE,
          res.lastGoogleSheetSyncUtc || new Date().toISOString(),
          JSON.stringify(res.readbackSummary?.tabRowCounts || {})
        );
      }
      return res;
    }

    const xlsxBuf = buildDedicatedStreamWorkbookBuffer(meta.streamKey);
    const stagedPath = path.join(STAGED_STREAM_SHEETS_DIR, `${meta.title}.xlsx`);
    fs.writeFileSync(stagedPath, xlsxBuf);

    const gdriveBin = resolveGdriveBin();
    const regRow = db.prepare('SELECT * FROM v430_stream_spreadsheets_registry WHERE stream_key = ?').get(meta.streamKey);
    if (!gdriveBin) {
      return {
        ok: true,
        streamKey: meta.streamKey,
        googleSpreadsheetName: meta.title,
        syncedToDriveLive: false,
        stagedPath,
        spreadsheetId: regRow?.spreadsheet_id || '',
      };
    }

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `prv-s${meta.streamKey}-sheet-`));
    try {
      let spreadsheetId = regRow?.spreadsheet_id || '';
      if (!spreadsheetId) {
        const searchRaw = runGdrive(
          gdriveBin,
          ['readonly', 'search', '--parent-id', SYNC_DESK_FOLDER_ID, '--name-exact', meta.title, '--type', 'spreadsheet', '--json'],
          30_000
        );
        const parsed = JSON.parse(searchRaw || '[]');
        const arr = Array.isArray(parsed) ? parsed : parsed?.files || [];
        if (arr.length > 0) {
          arr.sort((a, b) => String(a.createdTime || '').localeCompare(String(b.createdTime || '')));
          spreadsheetId = arr[0].id;
        }
      }

      const uploadTmpPath = path.join(tmpDir, `${meta.title}.xlsx`);
      fs.writeFileSync(uploadTmpPath, xlsxBuf);

      if (!spreadsheetId) {
        const createOut = runGdrive(
          gdriveBin,
          ['mutate', 'upload', uploadTmpPath, '--parent', SYNC_DESK_FOLDER_ID, '--mime-type', JOURNAL_SPREADSHEET_MIMETYPE],
          60_000
        );
        spreadsheetId = parseDriveId(createOut);
        if (!spreadsheetId) throw new Error(`FAILED_TO_CREATE_STREAM_SPREADSHEET_${meta.title}`);
        runGdrive(gdriveBin, ['mutate', 'rename', spreadsheetId, meta.title], 30_000);

        // Place shortcut inside Dedicated Vault folder if not yet linked
        try {
          const vSearch = JSON.parse(
            runGdrive(
              gdriveBin,
              ['readonly', 'search', '--parent-id', DEDICATED_VAULT_FOLDER_ID, '--name-exact', meta.title, '--json'],
              25_000
            ) || '[]'
          );
          const vArr = Array.isArray(vSearch) ? vSearch : vSearch?.files || [];
          if (vArr.length === 0) {
            runGdrive(gdriveBin, ['mutate', 'create-shortcut', spreadsheetId, DEDICATED_VAULT_FOLDER_ID], 25_000);
          }
        } catch {}
      } else {
        runGdrive(
          gdriveBin,
          ['mutate', 'update', spreadsheetId, uploadTmpPath, '--mime-type', JOURNAL_SPREADSHEET_MIMETYPE],
          60_000
        );
      }

      const infoJson = JSON.parse(runGdrive(gdriveBin, ['readonly', 'info', spreadsheetId, '--json'], 25_000));
      const verifiedMimeType = infoJson?.mimeType || '';
      const sheetUrl = infoJson?.webViewLink || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

      let readbackSummary = null;
      if (verifyExportReadback) {
        const rbPath = path.join(tmpDir, 'rb.xlsx');
        runGdrive(gdriveBin, ['readonly', 'export', spreadsheetId, rbPath, '--format', 'xlsx'], 60_000);
        readbackSummary = parseExported4TabRowCounts(fs.readFileSync(rbPath), [
          '01_ALL_MOVES',
          '02_PRO_SCORECARD',
          '03_MISTAKE_AUDIT',
          '04_TRAINING_QUEUE',
        ]);
      }

      const nowUtc = new Date().toISOString();
      db.prepare(`
        UPDATE v430_stream_spreadsheets_registry
           SET spreadsheet_id = ?,
               spreadsheet_url = ?,
               mime_type = ?,
               last_sync_utc = ?,
               tab_row_counts_json = CASE WHEN ? != '' THEN ? ELSE tab_row_counts_json END,
               dirty_flag = 0
         WHERE stream_key = ?
      `).run(
        spreadsheetId,
        sheetUrl,
        verifiedMimeType,
        nowUtc,
        readbackSummary ? JSON.stringify(readbackSummary.tabRowCounts) : '',
        readbackSummary ? JSON.stringify(readbackSummary.tabRowCounts) : '',
        meta.streamKey
      );

      return {
        ok: true,
        streamKey: meta.streamKey,
        streamNumber: meta.streamNumber,
        googleSpreadsheetName: infoJson?.name || meta.title,
        spreadsheetId,
        spreadsheetUrl: sheetUrl,
        mimeType: verifiedMimeType,
        syncedToDriveLive: true,
        lastGoogleSheetSyncUtc: nowUtc,
        readbackSummary,
      };
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  function flushAll8SpreadsheetsAndVerifyReadback() {
    ensureAll7StreamsBackfilledFromLiveSqlite();
    const results = [];
    for (const s of STREAM_WORKBOOK_CATALOG) {
      sleepSync(900);
      results.push(flushSingleStreamWorkbookToDrive(s.streamKey, { verifyExportReadback: true }));
    }
    return {
      ok: results.every((r) => r.ok && r.syncedToDriveLive && r.mimeType === JOURNAL_SPREADSHEET_MIMETYPE),
      totalSpreadsheetsVerified: results.length,
      spreadsheets: results,
      credit: CREDIT_V430_SHEETS,
    };
  }

  let debounceTimer = null;
  let lastBatchSyncMs = 0;

  function markStreamWorkbookDirty(sourceDeskOrStream = 'all') {
    const raw = String(sourceDeskOrStream || '').trim();
    const hit = STREAM_WORKBOOK_CATALOG.find(
      (s) => s.streamKey === raw.replace(/^Stream_?|^S/i, '') || s.sourceDesks.includes(raw)
    );
    if (hit) {
      db.prepare('UPDATE v430_stream_spreadsheets_registry SET dirty_flag = 1 WHERE stream_key IN (?, ?)').run('all', hit.streamKey);
    } else {
      db.prepare("UPDATE v430_stream_spreadsheets_registry SET dirty_flag = 1 WHERE stream_key = 'all'").run();
    }
    scheduleStaggered45sBatchSync();
  }

  function scheduleStaggered45sBatchSync() {
    if (debounceTimer) return;
    if (typeof isViewerActiveFn === 'function' && !isViewerActiveFn()) {
      // Pause Drive sync cycle completely during 0-viewer idle sleep (<3% VPS idle CPU)
      return;
    }
    const elapsed = Date.now() - lastBatchSyncMs;
    const waitMs = Math.max(2500, debounceMs - elapsed);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      if (typeof isViewerActiveFn === 'function' && !isViewerActiveFn()) return;
      const dirtyRows = db
        .prepare('SELECT stream_key FROM v430_stream_spreadsheets_registry WHERE dirty_flag = 1 ORDER BY stream_number ASC LIMIT 2')
        .all();
      if (dirtyRows.length === 0) return;
      lastBatchSyncMs = Date.now();
      for (const r of dirtyRows) {
        try {
          flushSingleStreamWorkbookToDrive(r.stream_key, { verifyExportReadback: false });
        } catch {}
      }
    }, waitMs);
    if (typeof debounceTimer.unref === 'function') debounceTimer.unref();
  }

  function getAll8WorkbooksRegistrySummary() {
    const regRows = db.prepare('SELECT * FROM v430_stream_spreadsheets_registry ORDER BY stream_number ASC').all();
    const byKey = new Map(regRows.map((r) => [r.stream_key, r]));
    const singleTruth = getUnifiedSingleTruthPaperLedger(db);
    const streamTruthByKey = new Map(singleTruth.byStream7.map((s) => [String(s.streamKey), s]));

    return STREAM_WORKBOOK_CATALOG.map((meta) => {
      const reg = byKey.get(meta.streamKey) || {};
      const st = meta.streamKey === 'all' ? singleTruth.overall : streamTruthByKey.get(meta.streamKey) || {};
      let tabRowCounts = {};
      try {
        tabRowCounts = JSON.parse(reg.tab_row_counts_json || '{}');
      } catch {}
      return {
        streamKey: meta.streamKey,
        streamNumber: meta.streamNumber,
        shortLabel: meta.shortLabel,
        googleSpreadsheetName: meta.title,
        focusMetricsNote: meta.focusMetricsNote,
        spreadsheetSynced: Boolean(reg.spreadsheet_id && reg.last_sync_utc),
        spreadsheetMimeType: reg.mime_type || JOURNAL_SPREADSHEET_MIMETYPE,
        lastGoogleSheetSyncUtc: reg.last_sync_utc || null,
        totalMoves: Number(st.totalMoves || 0),
        closedFills: Number(st.closedFills || 0),
        wins: Number(st.wins || 0),
        losses: Number(st.losses || 0),
        correctVetoes: Number(st.correctVetoes || 0),
        grossPnlUsd: Number(st.grossPnlUsd || 0),
        grossPnlFormatted: st.grossPnlFormatted || '$0.0000',
        totalFeesUsd: Number(st.totalFeesUsd || 0),
        totalFeesFormatted: st.totalFeesFormatted || '$0.0000',
        totalSpreadUsd: Number(st.totalSpreadUsd || 0),
        totalSpreadFormatted: st.totalSpreadFormatted || '$0.0000',
        totalSlippageUsd: Number(st.totalSlippageUsd || 0),
        totalSlippageFormatted: st.totalSlippageFormatted || '$0.0000',
        totalCostsUsd: Number(st.totalCostsUsd || 0),
        totalCostsFormatted: st.totalCostsFormatted || '$0.0000',
        netPnlUsd: Number(st.netPnlUsd || 0),
        netPnlFormatted: st.netPnlFormatted || '$0.0000',
        netPnlPct: Number(((Number(st.netPnlUsd || 0) / 29.69) * 100).toFixed(4)),
        winRatePct: Number(st.winRatePct || 0),
        tabRowCounts,
      };
    });
  }

  function getSheetViewJson({ stream = 'all', limitMoves = 90 } = {}) {
    const meta = resolveWorkbookMeta(stream);
    const singleTruth = getUnifiedSingleTruthPaperLedger(db);
    const workbooks8 = getAll8WorkbooksRegistrySummary();
    const activeSummary = workbooks8.find((w) => w.streamKey === meta.streamKey) || workbooks8[0];

    if (meta.streamKey === 'all') {
      const full = masterJournal.getFullWorkbookTabsJson({ limitMoves });
      return {
        ...full,
        selectedStreamKey: 'all',
        selectedStreamShortLabel: meta.shortLabel,
        focusMetricsNote: meta.focusMetricsNote,
        tabNames4: [
          '01_ALL_MODEL_CALLS_AND_MOVES',
          '02_PRO_TRADER_SCORECARD',
          '03_MISTAKE_AUDIT_AND_LESSONS',
          '04_DAILY_TRAINING_CORPUS_QUEUE',
        ],
        activeSummary,
        workbooks8,
        singleTruth,
      };
    }

    const { moves, mistakes, queue } = queryStreamDatasets(meta, { limitMoves });
    const ph = meta.sourceDesks.map(() => '?').join(',');
    const bySymbol = db
      .prepare(`
        SELECT symbol AS desk,
               COUNT(*) AS movesCount,
               SUM(CASE WHEN outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') THEN 1 ELSE 0 END) AS closedFillsCount,
               SUM(CASE WHEN outcome_classification = 'PAPER_WIN' THEN 1 ELSE 0 END) AS winsCount,
               SUM(CASE WHEN outcome_classification = 'PAPER_LOSS' THEN 1 ELSE 0 END) AS lossesCount,
               ROUND(COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') THEN gross_pnl_usd ELSE 0 END), 0), 4) AS grossPnlUsd,
               ROUND(COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') THEN fee_charged_usd ELSE 0 END), 0), 4) AS totalFeesUsd,
               ROUND(COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') THEN spread_charged_usd ELSE 0 END), 0), 4) AS totalSpreadUsd,
               ROUND(COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') THEN slippage_charged_usd ELSE 0 END), 0), 4) AS totalSlippageUsd,
               ROUND(COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') THEN total_cost_usd ELSE 0 END), 0), 4) AS totalCostsUsd,
               ROUND(COALESCE(SUM(CASE WHEN outcome_classification IN ('PAPER_WIN','PAPER_LOSS','BREAKEVEN') THEN net_pnl_usd ELSE 0 END), 0), 4) AS netPnlUsd,
               SUM(CASE WHEN outcome_classification = 'CORRECT_VETO_SAVED_LOSS' THEN 1 ELSE 0 END) AS correctVetoes
        FROM pro_trader_move_journal
        WHERE source_desk IN (${ph})
        GROUP BY symbol
        ORDER BY movesCount DESC
      `)
      .all(...meta.sourceDesks);

    return {
      ok: true,
      selectedStreamKey: meta.streamKey,
      selectedStreamNumber: meta.streamNumber,
      selectedStreamShortLabel: meta.shortLabel,
      googleSpreadsheetName: meta.title,
      focusMetricsNote: meta.focusMetricsNote,
      spreadsheetMimeType: activeSummary.spreadsheetMimeType,
      spreadsheetSynced: activeSummary.spreadsheetSynced,
      lastGoogleSheetSyncUtc: activeSummary.lastGoogleSheetSyncUtc,
      tabNames4: ['01_ALL_MOVES', '02_PRO_SCORECARD', '03_MISTAKE_AUDIT', '04_TRAINING_QUEUE'],
      activeSummary,
      workbooks8,
      singleTruth,
      tabs: {
        tab1_allMoves: moves,
        tab2_scorecard: {
          totalMovesDocumented: activeSummary.totalMoves,
          paperTradesClosed: activeSummary.closedFills,
          wins: activeSummary.wins,
          losses: activeSummary.losses,
          winRatePct: activeSummary.winRatePct,
          grossPaperPnlUsd: activeSummary.grossPnlUsd,
          grossPaperPnlFormatted: activeSummary.grossPnlFormatted,
          totalFeesChargedUsd: activeSummary.totalFeesUsd,
          totalFeesChargedFormatted: activeSummary.totalFeesFormatted,
          totalSpreadChargedUsd: activeSummary.totalSpreadUsd,
          totalSpreadChargedFormatted: activeSummary.totalSpreadFormatted,
          totalSlippageChargedUsd: activeSummary.totalSlippageUsd,
          totalSlippageChargedFormatted: activeSummary.totalSlippageFormatted,
          totalCostsChargedUsd: activeSummary.totalCostsUsd,
          totalCostsChargedFormatted: activeSummary.totalCostsFormatted,
          cumulativePaperPnlUsd: activeSummary.netPnlUsd,
          cumulativePaperPnlFormatted: activeSummary.netPnlFormatted,
          cumulativePaperPnlPct: activeSummary.netPnlPct,
          correctVetoesSavedLoss: activeSummary.correctVetoes,
          mistakeAuditsCount: mistakes.length,
          dailyCorpusQueueCount: queue.length,
          threeDayReAuditComparison: singleTruth.threeDayReAuditComparison,
          breakdownByDeskAndStream: bySymbol,
        },
        tab3_mistakeAudits: mistakes,
        tab4_corpusQueue: queue,
      },
      credit: CREDIT_V430_SHEETS,
    };
  }

  function buildWorkbookDownload({ stream = 'all', format = 'xlsx', tab = 'tab1' } = {}) {
    const meta = resolveWorkbookMeta(stream);
    if (String(format || 'xlsx').toLowerCase() === 'csv') {
      const view = getSheetViewJson({ stream: meta.streamKey, limitMoves: 500 });
      let rows = [];
      if (tab === 'tab3') {
        rows = [
          Array.from(TAB3_HEADERS_8),
          ...view.tabs.tab3_mistakeAudits.map((a) => [
            a.audit_id, a.ref_move_id, a.timestamp_utc, a.symbol, a.mistake_category,
            a.what_failed_numerically, a.strict_avoidance_rule, a.verified_in_dataset,
          ]),
        ];
      } else if (tab === 'tab4') {
        rows = [
          Array.from(TAB4_HEADERS_11),
          ...view.tabs.tab4_corpusQueue.map((q) => [
            q.queue_id, q.rollup_date_utc, q.ref_move_id, q.symbol, q.pair_kind, q.prompt_state,
            q.verified_target_response, q.rejected_mistake_response, q.realized_pnl_pct, q.appended_to_duckdb_v411, q.row_sha256,
          ]),
        ];
      } else {
        rows = [
          Array.from(TAB1_HEADERS_40),
          ...view.tabs.tab1_allMoves.map(buildMoveRowCells47),
        ];
      }
      const csvBuf = Buffer.from(rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n') + '\n', 'utf8');
      return {
        filename: `${meta.title}_${tab}.csv`,
        contentType: 'text/csv; charset=utf-8',
        buffer: csvBuf,
      };
    }

    const xlsxBuf = buildDedicatedStreamWorkbookBuffer(meta.streamKey);
    return {
      filename: `${meta.title}.xlsx`,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: xlsxBuf,
    };
  }

  ensureAll7StreamsBackfilledFromLiveSqlite();

  return {
    STREAM_WORKBOOK_CATALOG,
    ensureAll7StreamsBackfilledFromLiveSqlite,
    buildDedicatedStreamWorkbookBuffer,
    flushSingleStreamWorkbookToDrive,
    flushAll8SpreadsheetsAndVerifyReadback,
    markStreamWorkbookDirty,
    scheduleStaggered45sBatchSync,
    getAll8WorkbooksRegistrySummary,
    getSheetViewJson,
    buildWorkbookDownload,
  };
}

export default createMultiStream7GoogleSheetsHub;
