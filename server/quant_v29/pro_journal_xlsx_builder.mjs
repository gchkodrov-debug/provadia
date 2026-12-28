// PROVADIA Sovereign Glass v4.1.1 — Pure Zero-Dependency 4-Tab Styled OpenXML (.xlsx) Builder & Reader
// Powers native Google Spreadsheet `PROVADIA_LIVE_PRO_TRADER_JOURNAL_V411` (`application/vnd.google-apps.spreadsheet`)
// with frozen header rows, obsidian/24k-gold header styling, native Google Sheets COUNTIFS/SUMIFS/AVERAGEIFS formulas,
// and two-way .xlsx export read-back parsing (tab row counts + manual trader notes).
// Zero Math.random(), zero CJK, zero PII, zero custody tokens. A PROVADIA Production.

import zlib from 'node:zlib';

const CRC32_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    t[i] = c >>> 0;
  }
  return t;
})();

function crc32Buf(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function buildZipArchiveBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const rawBuf = Buffer.isBuffer(e.data) ? e.data : Buffer.from(String(e.data), 'utf8');
    const crc = crc32Buf(rawBuf);
    const compBuf = zlib.deflateRawSync(rawBuf, { level: 6 });

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(0x04034b50, 0);
    localHdr.writeUInt16LE(20, 4);
    localHdr.writeUInt16LE(0, 6);
    localHdr.writeUInt16LE(8, 8);
    localHdr.writeUInt16LE(0, 10);
    localHdr.writeUInt16LE(0x599c, 12);
    localHdr.writeUInt32LE(crc, 14);
    localHdr.writeUInt32LE(compBuf.length, 18);
    localHdr.writeUInt32LE(rawBuf.length, 22);
    localHdr.writeUInt16LE(nameBuf.length, 26);
    localHdr.writeUInt16LE(0, 28);

    localParts.push(localHdr, nameBuf, compBuf);

    const centralHdr = Buffer.alloc(46);
    centralHdr.writeUInt32LE(0x02014b50, 0);
    centralHdr.writeUInt16LE(20, 4);
    centralHdr.writeUInt16LE(20, 6);
    centralHdr.writeUInt16LE(0, 8);
    centralHdr.writeUInt16LE(8, 10);
    centralHdr.writeUInt16LE(0, 12);
    centralHdr.writeUInt16LE(0x599c, 14);
    centralHdr.writeUInt32LE(crc, 16);
    centralHdr.writeUInt32LE(compBuf.length, 20);
    centralHdr.writeUInt32LE(rawBuf.length, 24);
    centralHdr.writeUInt16LE(nameBuf.length, 28);
    centralHdr.writeUInt16LE(0, 30);
    centralHdr.writeUInt16LE(0, 32);
    centralHdr.writeUInt16LE(0, 34);
    centralHdr.writeUInt16LE(0, 36);
    centralHdr.writeUInt32LE(0, 38);
    centralHdr.writeUInt32LE(offset, 42);

    centralParts.push(centralHdr, nameBuf);
    offset += localHdr.length + nameBuf.length + compBuf.length;
  }

  const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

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

export function colLetter(colIdx0) {
  let n = colIdx0 + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function buildStylesXml() {
  // Style 0: default body cell; Style 1: dark-obsidian & 24k-gold header row; Style 2: dark-gold section subheader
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

function buildStyledWorksheetXml(rows, { freezeHeader = true, defaultColWidth = 22 } = {}) {
  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 1);
  const colsXml = `<cols><col min="1" max="${maxCols}" width="${defaultColWidth}" customWidth="1"/></cols>`;
  const viewsXml = freezeHeader
    ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    : '';

  const rowXml = rows
    .map((cells, rIdx) => {
      const rNum = rIdx + 1;
      const isSectionBanner = rIdx > 0 && typeof cells[0] === 'string' && cells[0].startsWith('=== ');
      const defaultStyle = rIdx === 0 ? 1 : isSectionBanner ? 2 : 0;
      const cellXml = cells
        .map((cell, cIdx) => {
          const ref = `${colLetter(cIdx)}${rNum}`;
          const sAttr = defaultStyle > 0 ? ` s="${defaultStyle}"` : '';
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

  return (
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `${viewsXml}${colsXml}<sheetData>${rowXml}</sheetData></worksheet>`
  );
}

export const TAB1_HEADERS_49 = Object.freeze([
  'Move_ID',                            // A (col 0)
  'Timestamp_UTC',                      // B (col 1)
  'Market_Session',                     // C (col 2)
  'Source_Desk',                        // D (col 3)
  'Asset_Class',                        // E (col 4)
  'Symbol',                             // F (col 5)
  'Timeframe',                          // G (col 6)
  'Structure_Closes',                   // H (col 7)
  'Drawn_Red_AOI',                      // I (col 8)
  'Drawn_Green_Floor',                  // J (col 9)
  'Pip_Distance_To_AOI',                // K (col 10)
  'Placement',                          // L (col 11)
  'Wagon_Number',                       // M (col 12)
  'Pips_Spent_W_D_4H',                  // N (col 13)
  'Candle_Body_Pct_And_Wick_Ratio',     // O (col 14)
  'Active_Patterns',                    // P (col 15)
  'Historical_Wagon_Trigger_And_Date',  // Q (col 16)
  'Model_2_Analyst_Proposal (:4682)',   // R (col 17)
  'Model_1_Risk_Auditor_Check (:4681)', // S (col 18)
  'Model_3_Judge_Final_Verdict (:4683)',// T (col 19)
  'Live_Bid',                           // U (col 20)
  'Live_Ask',                           // V (col 21)
  'Spread_Pips',                        // W (col 22)
  'Paper_Entry',                        // X (col 23)
  'Stop_Loss',                          // Y (col 24)
  'Take_Profit',                        // Z (col 25)
  'Planned_RR',                         // AA (col 26)
  'Paper_Exit_Price',                   // AB (col 27)
  'Exit_Timestamp_UTC',                 // AC (col 28)
  'Hold_Duration_Min',                  // AD (col 29)
  'Outcome_Classification',             // AE (col 30)
  'Notional_USD',                       // AF (col 31)
  'Gross_PnL_USD',                      // AG (col 32)
  'Fee_Charged_USD',                    // AH (col 33)
  'Fee_Bps',                            // AI (col 34)
  'Spread_Charged_USD',                 // AJ (col 35)
  'Spread_Bps',                         // AK (col 36)
  'Slippage_Charged_USD',               // AL (col 37)
  'Slippage_Bps',                       // AM (col 38)
  'Total_Cost_USD',                     // AN (col 39)
  'Net_PnL_USD',                        // AO (col 40)
  'Net_PnL_Pct',                        // AP (col 41)
  'Net_Pips',                           // AQ (col 42)
  'R_Multiple_Realized',                // AR (col 43)
  'MAE_Drawdown_Pips',                  // AS (col 44)
  'MFE_Peak_Pips',                      // AT (col 45)
  'Post_Move_Forward_Check',            // AU (col 46)
  'Row_SHA256',                         // AV (col 47)
  'Manual_Trader_Note',                 // AW (col 48)
]);

// Backwards-compatible export aliases used by workbook downloaders
export const TAB1_HEADERS_47 = TAB1_HEADERS_49;
export const TAB1_HEADERS_40 = TAB1_HEADERS_49;

export function buildMoveRowCells47(m) {
  return [
    m.move_id,
    m.timestamp_utc,
    m.market_session,
    m.source_desk,
    m.asset_class,
    m.symbol,
    m.timeframe,
    m.structure_closes,
    m.drawn_red_aoi,
    m.drawn_green_floor,
    m.pip_distance_to_aoi,
    m.placement,
    m.wagon_number,
    m.pips_spent_w_d_4h,
    m.candle_body_pct_and_wick_ratio,
    m.active_patterns,
    m.historical_wagon_trigger_and_date,
    m.model2_analyst_proposal,
    m.model1_risk_auditor_check,
    m.model3_judge_final_verdict,
    Number(m.live_bid || 0),
    Number(m.live_ask || 0),
    Number(m.spread_pips || 0),
    Number(m.paper_entry || 0),
    Number(m.stop_loss || 0),
    Number(m.take_profit || 0),
    Number(m.planned_rr || 0),
    Number(m.paper_exit_price || 0),
    m.exit_timestamp_utc || '',
    Number(m.hold_duration_min || 0),
    m.outcome_classification,
    Number(m.notional_usd || 0),
    Number(m.gross_pnl_usd || 0),
    Number(m.fee_charged_usd || 0),
    Number(m.fee_bps || 0),
    Number(m.spread_charged_usd || 0),
    Number(m.spread_bps || 0),
    Number(m.slippage_charged_usd || 0),
    Number(m.slippage_bps || 0),
    Number(m.total_cost_usd || 0),
    Number(m.net_pnl_usd || 0),
    Number(m.net_pnl_pct || 0),
    Number(m.net_pips || 0),
    Number(m.r_multiple_realized || 0),
    Number(m.mae_drawdown_pips || 0),
    Number(m.mfe_peak_pips || 0),
    m.post_move_forward_check,
    m.row_sha256,
    m.manual_trader_note || '',
  ];
}

export function buildScorecardTab2Rows() {
  const T1 = `'01_ALL_MODEL_CALLS_AND_MOVES'`;
  const RMAX = 50000;
  const rows = [
    [
      'Scorecard_Section_Or_Dimension',
      'Live_Formula_Metric_1',
      'Live_Formula_Metric_2',
      'Live_Formula_Metric_3',
      'Live_Formula_Metric_4',
      'Live_Formula_Metric_5',
      'Live_Formula_Metric_6',
      'Live_Formula_Metric_7',
      'Notes_And_Definition',
    ],
    [
      '=== 1. CORE PRO-TRADER PERFORMANCE SCORECARD (5 SEPARATE COST COLUMNS: GROSS | FEE | SPREAD | SLIPPAGE | NET) ===',
      'Primary_Value',
      'Secondary_Value',
      'Gross_USD',
      'Fees_USD',
      'Spread_USD',
      'Slippage_USD',
      'True_Net_USD',
      'Evaluated live via native Google Sheets formulas (50,000-row range)',
    ],
    [
      'Total Moves Documented',
      { formula: `COUNTA(${T1}!A2:A${RMAX})` },
      'All Proposals + Vetoes + Fills',
      '',
      '',
      '',
      '',
      '',
      'Every 3-model evaluation, veto, and closed paper fill',
    ],
    [
      'Paper Trades Closed vs Open Monitoring',
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_WIN")+COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_LOSS")+COUNTIFS(${T1}!AE2:AE${RMAX},"BREAKEVEN")` },
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"OPEN_MONITORING")` },
      { formula: `ROUND(SUM(${T1}!AG2:AG${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AH2:AH${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AJ2:AJ${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AL2:AL${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AO2:AO${RMAX}),4)` },
      'Gross - Fee - Spread - Slippage = True After-Costs Net ($0.00 real cash risked)',
    ],
    [
      'Wins vs Losses (After Real Costs)',
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_WIN")` },
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_LOSS")` },
      '',
      '',
      '',
      '',
      '',
      'Sub-cost micro-wins flip openly to PAPER_LOSS',
    ],
    [
      'Win Rate % (After Real Costs)',
      { formula: `IFERROR(ROUND(100*COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_WIN")/(COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_WIN")+COUNTIFS(${T1}!AE2:AE${RMAX},"PAPER_LOSS")),2),0)` },
      '%',
      '',
      '',
      '',
      '',
      '',
      '100 * Surviving Wins / (Wins + Losses)',
    ],
    [
      'Cumulative Gross | Fee | Spread | Slippage | True Net ($)',
      { formula: `ROUND(SUM(${T1}!AO2:AO${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AN2:AN${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AG2:AG${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AH2:AH${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AJ2:AJ${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AL2:AL${RMAX}),4)` },
      { formula: `ROUND(SUM(${T1}!AO2:AO${RMAX}),4)` },
      'Col B: True Net $ | Col C: Total Costs $ | Cols D-H: Gross, Fee, Spread, Slippage, Net',
    ],
    [
      'Profit Factor (After Real Costs)',
      { formula: `IFERROR(ROUND(SUMIFS(${T1}!AO2:AO${RMAX},${T1}!AO2:AO${RMAX},">0")/ABS(SUMIFS(${T1}!AO2:AO${RMAX},${T1}!AO2:AO${RMAX},"<0")),4),0)` },
      'After-Cost Wins / |After-Cost Losses|',
      '',
      '',
      '',
      '',
      '',
      'Honest after-cost profit factor',
    ],
    [
      '=== 2. VETO ACCURACY & 3-MODEL AGREEMENT SCORECARD ===',
      'Count',
      'Rate_Pct',
      '',
      '',
      '',
      '',
      '',
      'Proves whether :4681 Bear vetoes saved fee/chop losses',
    ],
    [
      'CORRECT_VETO_SAVED_LOSS (Count & %)',
      { formula: `COUNTIFS(${T1}!AE2:AE${RMAX},"CORRECT_VETO_SAVED_LOSS")` },
      {
        formula: `IFERROR(ROUND(100*COUNTIFS(${T1}!AE2:AE${RMAX},"CORRECT_VETO_SAVED_LOSS")/COUNTA(${T1}!A2:A${RMAX}),2),0)`,
      },
      '',
      '',
      '',
      '',
      '',
      'Sub-hurdle & 100th-Wagon entries blocked ($0.00 fee burned)',
    ],
    [
      '=== 3. BREAKDOWN BY SOURCE DESK / STREAM (STREAMS 1..7 & WAGON READ) ===',
      'Moves',
      'Wins',
      'Losses',
      'Gross_USD',
      'Total_Fees_USD',
      'Total_Spread_USD',
      'Total_Slippage_USD',
      'True_Net_USD',
    ],
  ];

  for (const desk of ['Stream_1', 'Stream_2', 'Stream_3', 'Stream_4', 'Stream_5', 'Stream_6', 'Aeternum_Wagon_Read', 'Stream_7']) {
    rows.push([
      desk,
      { formula: `COUNTIFS(${T1}!D2:D${RMAX},"${desk}")` },
      { formula: `COUNTIFS(${T1}!D2:D${RMAX},"${desk}",${T1}!AE2:AE${RMAX},"PAPER_WIN")` },
      { formula: `COUNTIFS(${T1}!D2:D${RMAX},"${desk}",${T1}!AE2:AE${RMAX},"PAPER_LOSS")` },
      { formula: `ROUND(SUMIFS(${T1}!AG2:AG${RMAX},${T1}!D2:D${RMAX},"${desk}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AH2:AH${RMAX},${T1}!D2:D${RMAX},"${desk}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AJ2:AJ${RMAX},${T1}!D2:D${RMAX},"${desk}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AL2:AL${RMAX},${T1}!D2:D${RMAX},"${desk}"),4)` },
      { formula: `ROUND(SUMIFS(${T1}!AO2:AO${RMAX},${T1}!D2:D${RMAX},"${desk}"),4)` },
    ]);
  }

  rows.push([
    '=== 4. BREAKDOWN BY MARKET SESSION ===',
    'Moves',
    'Wins',
    'Losses',
    'Gross_USD',
    'Total_Fees_USD',
    'Total_Spread_USD',
    'Total_Slippage_USD',
    'True_Net_USD',
  ]);
  for (const sess of ['Asian', 'London', 'NY', 'Overlap']) {
    rows.push([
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

  return rows;
}

export const TAB3_HEADERS_8 = Object.freeze([
  'Audit_ID',
  'Ref_Move_ID',
  'Timestamp_UTC',
  'Symbol',
  'Mistake_Category',
  'What_Failed_Numerically',
  'Strict_Avoidance_Rule_For_Next_Check',
  'Verified_In_Dataset',
]);

export const TAB4_HEADERS_11 = Object.freeze([
  'Queue_ID',
  'Rollup_Date_UTC',
  'Ref_Move_ID',
  'Symbol',
  'Pair_Kind',
  'prompt_state',
  'verified_target_response',
  'rejected_mistake_response',
  'realized_pnl_pct',
  'Appended_To_DuckDB_V411',
  'Row_SHA256',
]);

export function buildProTraderJournal4TabXlsxBuffer({
  moveRows = [],
  mistakeRows = [],
  corpusQueueRows = [],
} = {}) {
  const sheet1 = [Array.from(TAB1_HEADERS_40), ...moveRows];
  const sheet2 = buildScorecardTab2Rows();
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
    `<sheet name="01_ALL_MODEL_CALLS_AND_MOVES" sheetId="1" r:id="rId1"/>` +
    `<sheet name="02_PRO_TRADER_SCORECARD" sheetId="2" r:id="rId2"/>` +
    `<sheet name="03_MISTAKE_AUDIT_AND_LESSONS" sheetId="3" r:id="rId3"/>` +
    `<sheet name="04_DAILY_TRAINING_CORPUS_QUEUE" sheetId="4" r:id="rId4"/>` +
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
    { name: 'xl/styles.xml', data: buildStylesXml() },
    { name: 'xl/_rels/workbook.xml.rels', data: workbookRels },
    { name: 'xl/worksheets/sheet1.xml', data: buildStyledWorksheetXml(sheet1, { defaultColWidth: 22 }) },
    { name: 'xl/worksheets/sheet2.xml', data: buildStyledWorksheetXml(sheet2, { defaultColWidth: 34 }) },
    { name: 'xl/worksheets/sheet3.xml', data: buildStyledWorksheetXml(sheet3, { defaultColWidth: 28 }) },
    { name: 'xl/worksheets/sheet4.xml', data: buildStyledWorksheetXml(sheet4, { defaultColWidth: 32 }) },
  ]);
}

// Minimal pure-Node ZIP Central-Directory + OpenXML reader to verify exported .xlsx from Google Sheets (`gdrive readonly export --format xlsx`)
export function parseExportedXlsxSummaryAndNotes(xlsxBuf) {
  const files = new Map();
  // Locate End of Central Directory (0x06054b50) from end of buffer so data-descriptor ZIPs from Google Sheets parse 100% reliably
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
          const raw = method === 8 ? zlib.inflateRawSync(compSlice) : compSlice;
          files.set(name, raw.toString('utf8'));
        } catch {}
      }
      cdPos += 46 + nameLen + extraLen + commentLen;
    }
  }

  const sharedStrings = [];
  const sstXml = files.get('xl/sharedStrings.xml') || '';
  if (sstXml) {
    const siMatches = sstXml.match(/<si[\s\S]*?<\/si>/g) || [];
    for (const si of siMatches) {
      const tParts = (si.match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map((t) =>
        xmlUnescape(t.replace(/^<t[^>]*>/, '').replace(/<\/t>$/, ''))
      );
      sharedStrings.push(tParts.join(''));
    }
  }

  const tabNames = [
    '01_ALL_MODEL_CALLS_AND_MOVES',
    '02_PRO_TRADER_SCORECARD',
    '03_MISTAKE_AUDIT_AND_LESSONS',
    '04_DAILY_TRAINING_CORPUS_QUEUE',
  ];
  const tabRowCounts = {};
  const manualNotesByMoveId = {};

  for (let idx = 0; idx < 4; idx++) {
    const xml = files.get(`xl/worksheets/sheet${idx + 1}.xml`) || '';
    const rowMatches = xml.match(/<row\b[\s\S]*?<\/row>/g) || [];
    tabRowCounts[tabNames[idx]] = rowMatches.length;

    if (idx === 0) {
      for (const rXml of rowMatches.slice(1)) {
        const cellMatches = rXml.match(/<c\b[\s\S]*?<\/c>/g) || [];
        let moveId = '';
        let manualNote = '';
        for (const cXml of cellMatches) {
          const refM = cXml.match(/\br="([A-Z]+)\d+"/);
          if (!refM) continue;
          const col = refM[1];
          if (col !== 'A' && col !== 'AU' && col !== 'AW') continue;
          const typeM = cXml.match(/\bt="([^"]+)"/);
          const tType = typeM ? typeM[1] : '';
          let val = '';
          if (tType === 's') {
            const vM = cXml.match(/<v>(\d+)<\/v>/);
            if (vM) val = sharedStrings[Number(vM[1])] || '';
          } else if (tType === 'inlineStr') {
            const tM = cXml.match(/<t[^>]*>([\s\S]*?)<\/t>/);
            if (tM) val = xmlUnescape(tM[1]);
          } else {
            const vM = cXml.match(/<v>([\s\S]*?)<\/v>/);
            if (vM) val = xmlUnescape(vM[1]);
          }
          if (col === 'A') moveId = val.trim();
          if (col === 'AU' || col === 'AW') manualNote = val.trim();
        }
        if (moveId && manualNote) {
          manualNotesByMoveId[moveId] = manualNote;
        }
      }
    }
  }

  return {
    tabRowCounts,
    dataRowCounts: {
      tab1Moves: Math.max(0, (tabRowCounts['01_ALL_MODEL_CALLS_AND_MOVES'] || 0) - 1),
      tab2ScorecardRows: Math.max(0, (tabRowCounts['02_PRO_TRADER_SCORECARD'] || 0) - 1),
      tab3MistakeAudits: Math.max(0, (tabRowCounts['03_MISTAKE_AUDIT_AND_LESSONS'] || 0) - 1),
      tab4CorpusQueue: Math.max(0, (tabRowCounts['04_DAILY_TRAINING_CORPUS_QUEUE'] || 0) - 1),
    },
    manualNotesByMoveId,
  };
}
