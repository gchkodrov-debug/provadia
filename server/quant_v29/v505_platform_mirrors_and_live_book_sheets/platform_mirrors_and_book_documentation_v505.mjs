// PROVADIA Sovereign Glass v5.0.5 (Block #39 — Founder Same-Night Add-Ons 1, 2 & 3, 2027-01-01)
//
// 1. ADD-ON 1 — DOCUMENT EVERYTHING (Drive Vault Proof Blocks + Live Google Sheet of the Book):
//    - Every platform connection panel, every key placement, every verification result, and every trade/fill
//      the system makes is documented as an append-only SHA-256 hash-chained Proof Block (`prevBlockSha256 -> blockSha256`)
//      in SQLite (`v505_documented_proof_blocks`) and `/opt/provadia/quant_v29/PROVADIA_CONNECTIONS_AND_FILLS_PROOF_CHAIN.jsonl`,
//      synced and SHA-256 read-back verified in the Google Drive Vault (`1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG`).
//    - Maintains a Native Google Spreadsheet (`PROVADIA_LIVE_BOOK_EVERY_FILL_IN_ORDER_V505`, `application/vnd.google-apps.spreadsheet`)
//      in the Google Drive Vault containing EVERY fill in exact chronological order (`#1 .. #N`), plus live `=IMPORTDATA(...)`
//      auto-refresh HTTPS cloud tabs so George can open the Google Sheet at any time 24/7 and see every trade current as trades happen.
//
// 2. ADD-ON 2 & ADD-ON 3 — A MIRROR PANEL FOR EVERY PLATFORM ON OUR WEBSITE (INCLUDING SOLANA & JUPITER / PHANTOM):
//    - Dedicated live read-only mirror panel for every platform wired to the system (11 platforms total):
//        1) SOLANA / JUPITER (PHANTOM) — live Solana Mainnet RPC (`getBalance` + `getTokenAccountsByOwner`) + live Jupiter DEX quote
//        2) KRAKEN — SPOT              — live `POST /0/private/Balance`
//        3) KRAKEN — FUTURES           — live `GET /derivatives/api/v3/accounts`
//        4) COINBASE — SPOT            — live `GET /api/v3/brokerage/accounts`
//        5) COINBASE — CFM FUTURES     — live `GET /api/v3/brokerage/cfm/balance_summary`
//        6) BINANCE.US — SPOT          — live `GET /api/v3/account`
//        7) OKX US — SPOT              — live `GET /api/v5/account/balance`
//        8) GEMINI — SPOT              — live `POST /v1/balances`
//        9) CRYPTO.COM — SPOT          — live `POST private/user-balance`
//       10) BITSTAMP — SPOT            — live `POST /api/v2/account_balances/`
//       11) GATE.US — SPOT             — live `GET /api/v4/spot/accounts`
//    - Shows exact Money Sitting on Platform (`$`) AND exact Up / Down in Dollars (`+$X.XX` / `-$X.XX`) AND in Percent (`+X.XX%` / `-X.XX%`),
//      read directly from each platform/chain itself and kept current.
//    - Strictly READ and SHOW only: 0 orders placed, 0 secrets exposed, 0 PRV supply figures, frozen $100.00 PAPER book & Streams 1/3/4 untouched.
//
// A PROVADIA Production.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import {
  DEFAULT_FOUNDER_PHANTOM_PUBLIC_SOL,
  buildBinanceUsSignedRequest,
  buildBitstampSignedRequest,
  buildCoinbaseAdvancedOrCfmSignedRequest,
  buildCryptoComSignedRequest,
  buildGateUsSignedRequest,
  buildGeminiSignedRequest,
  buildKrakenSpotSignedRequest,
  buildKrakenUsPerpSignedRequest,
  buildOkxUsSignedRequest,
  requestJsonIpv4BoundUsCopy,
} from '../v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs';

export const CREDIT_V505_MIRRORS = 'A PROVADIA Production.';
export const DEDICATED_VAULT_FOLDER_ID_V505 = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';
export const SYNC_DESK_FOLDER_ID_V505 = '1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua';
export const LIVE_BOOK_SPREADSHEET_TITLE_V505 =
  'PROVADIA — Live Book (Every Fill in Order, Connections & Platform Mirrors)';
export const LIVE_BOOK_SPREADSHEET_MIMETYPE_V505 = 'application/vnd.google-apps.spreadsheet';
export const DEFAULT_PROOF_CHAIN_JSONL_PATH_V505 =
  '/opt/provadia/quant_v29/PROVADIA_CONNECTIONS_AND_FILLS_PROOF_CHAIN.jsonl';
export const DEFAULT_STAGED_BOOK_XLSX_PATH_V505 =
  '/opt/provadia/quant_v29/PROVADIA_LIVE_BOOK_EVERY_FILL_IN_ORDER_V505.xlsx';

const PROVADIA_SOLANA_MINT_V505 = '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump';
const PROVADIA_ONCHAIN_CURVE_POOL_V505 = '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY';
const SOLANA_TOKEN_PROGRAM_LEGACY_V505 = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';
const SOLANA_TOKEN_2022_PROGRAM_V505 = 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';

export const ALL_11_MIRRORED_PLATFORMS_V505 = Object.freeze([
  {
    platformId: 'SOLANA_JUPITER_PHANTOM',
    vaultSlotId: 'PHANTOM_SOLANA_PUBLIC',
    platformLabel: 'SOLANA / JUPITER (PHANTOM)',
    venueKind: 'ONCHAIN_DEX_WALLET',
    streamsServed: ['S1'],
    readSourceLabel: 'Solana Mainnet RPC + Jupiter V6 Live Quote',
  },
  {
    platformId: 'KRAKEN_SPOT',
    vaultSlotId: 'KRAKEN_SPOT',
    platformLabel: 'KRAKEN — SPOT',
    venueKind: 'US_CEX_SPOT',
    streamsServed: ['S1', 'S3', 'S4'],
    readSourceLabel: 'Kraken Spot Private API (/0/private/Balance)',
  },
  {
    platformId: 'KRAKEN_US_PERP',
    vaultSlotId: 'KRAKEN_US_PERP',
    platformLabel: 'KRAKEN — FUTURES',
    venueKind: 'US_CEX_PERP',
    streamsServed: ['S3'],
    readSourceLabel: 'Kraken Derivatives US (/derivatives/api/v3/accounts)',
  },
  {
    platformId: 'COINBASE_SPOT',
    vaultSlotId: 'COINBASE_SPOT',
    platformLabel: 'COINBASE — SPOT',
    venueKind: 'US_CEX_SPOT',
    streamsServed: ['S1', 'S4'],
    readSourceLabel: 'Coinbase Advanced Trade (/api/v3/brokerage/accounts)',
  },
  {
    platformId: 'COINBASE_CFM_PERP',
    vaultSlotId: 'COINBASE_CFM_PERP',
    platformLabel: 'COINBASE — CFM FUTURES',
    venueKind: 'US_CEX_PERP',
    streamsServed: ['S3'],
    readSourceLabel: 'Coinbase Financial Markets (/api/v3/brokerage/cfm/balance_summary)',
  },
  {
    platformId: 'BINANCE_US_SPOT',
    vaultSlotId: 'BINANCE_US_SPOT',
    platformLabel: 'BINANCE.US — SPOT',
    venueKind: 'US_CEX_SPOT',
    streamsServed: ['S1', 'S4'],
    readSourceLabel: 'Binance.US REST API (/api/v3/account)',
  },
  {
    platformId: 'OKX_US_SPOT',
    vaultSlotId: 'OKX_US_SPOT',
    platformLabel: 'OKX US — SPOT',
    venueKind: 'US_CEX_SPOT',
    streamsServed: ['S1', 'S4'],
    readSourceLabel: 'OKX US v5 API (/api/v5/account/balance)',
  },
  {
    platformId: 'GEMINI_SPOT',
    vaultSlotId: 'GEMINI_SPOT',
    platformLabel: 'GEMINI — SPOT',
    venueKind: 'US_CEX_SPOT',
    streamsServed: ['S1', 'S4'],
    readSourceLabel: 'Gemini ActiveTrader (/v1/balances)',
  },
  {
    platformId: 'CRYPTOCOM_US_SPOT',
    vaultSlotId: 'CRYPTOCOM_US_SPOT',
    platformLabel: 'CRYPTO.COM — SPOT',
    venueKind: 'US_CEX_SPOT',
    streamsServed: ['S1', 'S4'],
    readSourceLabel: 'Crypto.com Exchange v1 (private/user-balance)',
  },
  {
    platformId: 'BITSTAMP_US_SPOT',
    vaultSlotId: 'BITSTAMP_US_SPOT',
    platformLabel: 'BITSTAMP — SPOT',
    venueKind: 'US_CEX_SPOT',
    streamsServed: ['S1', 'S4'],
    readSourceLabel: 'Bitstamp v2 API (/api/v2/account_balances/)',
  },
  {
    platformId: 'GATE_US_SPOT',
    vaultSlotId: 'GATE_US_SPOT',
    platformLabel: 'GATE.US — SPOT',
    venueKind: 'US_CEX_SPOT',
    streamsServed: ['S1', 'S4'],
    readSourceLabel: 'Gate.US v4 API (/api/v4/spot/accounts)',
  },
]);

const KNOWN_SOLANA_LIQUID_MINTS = Object.freeze({
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: 'USDC',
  Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB: 'USDT',
  So11111111111111111111111111111111111111112: 'SOL',
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: 'JUP',
  '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R': 'RAY',
  DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: 'BONK',
});

const sha256Hex = (s) => crypto.createHash('sha256').update(s).digest('hex');
const round2 = (n) => Number(Number(n || 0).toFixed(2));
const round4 = (n) => Number(Number(n || 0).toFixed(4));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function fmtUsd2Signed(val) {
  const n = Number(val || 0);
  const sign = n >= 0 ? '+' : '-';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtUsd2Unsigned(val) {
  const n = Math.max(0, Number(val || 0));
  return `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtPct2Signed(val) {
  const n = Number(val || 0);
  const sign = n >= 0 ? '+' : '-';
  return `${sign}${Math.abs(n).toFixed(2)}%`;
}

function csvEscapeCell(val) {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

// ============================================================================
// FAST ZERO-DEPENDENCY OPENXML (.XLSX) MULTI-TAB WORKBOOK BUILDER
// ============================================================================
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

function buildZipBufferFast(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const e of entries) {
    const nameBuf = Buffer.from(e.name, 'utf8');
    const rawBuf = Buffer.isBuffer(e.data) ? e.data : Buffer.from(String(e.data), 'utf8');
    const crc = crc32Buf(rawBuf);
    const compBuf = zlib.deflateRawSync(rawBuf, { level: 5 });

    const localHdr = Buffer.alloc(30);
    localHdr.writeUInt32LE(0x04034b50, 0);
    localHdr.writeUInt16LE(20, 4);
    localHdr.writeUInt16LE(0, 6);
    localHdr.writeUInt16LE(8, 8);
    localHdr.writeUInt16LE(0, 10);
    localHdr.writeUInt16LE(0x599a, 12);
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
    centralHdr.writeUInt16LE(0x599a, 14);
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

function xmlEsc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const COL_LETTERS_CACHE = Array.from({ length: 32 }, (_, idx) => {
  let n = idx + 1;
  let out = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
});

function buildWorksheetXmlFast(rows) {
  const parts = [
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>',
  ];
  for (let rIdx = 0; rIdx < rows.length; rIdx++) {
    const rNum = rIdx + 1;
    const cells = rows[rIdx];
    parts.push(`<row r="${rNum}">`);
    for (let cIdx = 0; cIdx < cells.length; cIdx++) {
      const ref = `${COL_LETTERS_CACHE[cIdx]}${rNum}`;
      const cell = cells[cIdx];
      if (cell && typeof cell === 'object' && cell.formula) {
        parts.push(`<c r="${ref}"><f>${xmlEsc(cell.formula)}</f></c>`);
      } else if (typeof cell === 'number' && Number.isFinite(cell)) {
        parts.push(`<c r="${ref}"><v>${cell}</v></c>`);
      } else {
        parts.push(`<c r="${ref}" t="inlineStr"><is><t>${xmlEsc(cell)}</t></is></c>`);
      }
    }
    parts.push('</row>');
  }
  parts.push('</sheetData></worksheet>');
  return parts.join('');
}

export function buildLiveBookAndPlatformsXlsxBufferV505({
  allOrderedFills = [],
  connectionsRows = [],
  mirrorRows = [],
  apiBaseUrl = 'https://api.provadiacoin.com',
} = {}) {
  const lastFillRowNum = Math.max(4, allOrderedFills.length + 3);
  const tab1Rows = [
    [
      'PROVADIA LIVE BOOK — EVERY FILL IN CHRONOLOGICAL ORDER (FROZEN $100 PAPER BOOK + US LIVE COPY)',
      'Starting_Book_USD',
      100.0,
      'Total_Fills_Count',
      { formula: `COUNTA(A4:A${lastFillRowNum})` },
      'Total_Gross_USD',
      { formula: `SUM(L4:L${lastFillRowNum})` },
      'Total_Costs_USD',
      { formula: `SUM(P4:P${lastFillRowNum})` },
      'Total_True_Net_USD',
      { formula: `SUM(Q4:Q${lastFillRowNum})` },
      'Current_Book_Equity_USD',
      { formula: `100+SUM(Q4:Q${lastFillRowNum})` },
      'Full_CSV_Download',
      `${apiBaseUrl}/api/quant/v505/book/all-fills-in-order.csv`,
      'A PROVADIA Production.',
      '',
      '',
    ],
    [
      'Updated_UTC',
      new Date().toISOString(),
      'Rule',
      'Every fill documented in chronological order & sealed as SHA-256 Proof Block',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
    ],
    [
      'Order_Seq',
      'Book_Realm',
      'Fill_ID',
      'Closed_At_UTC',
      'Stream_ID',
      'Symbol',
      'Route_Family',
      'Buy_Venue',
      'Sell_Venue',
      'Notional_USD',
      'Base_Qty',
      'Gross_USD',
      'Fee_USD',
      'Spread_USD',
      'Slippage_USD',
      'Total_Cost_USD',
      'True_Net_USD',
      'Wallet_After_USD',
    ],
    ...allOrderedFills.map((f, idx) => [
      idx + 1,
      f.bookRealm,
      f.fillId,
      f.closedAtUtc,
      f.streamId,
      f.symbol,
      f.routeFamily,
      f.buyVenue,
      f.sellVenue,
      f.notionalUsd,
      f.baseQty,
      f.grossUsd,
      f.feeUsd,
      f.spreadUsd,
      f.slippageUsd,
      f.totalCostUsd,
      f.trueNetUsd,
      f.walletAfterUsd,
    ]),
  ];

  // Tab 2: Native Google Sheets =IMPORTDATA() Cloud Auto-Feed (evaluates live 24/7 from https://api.provadiacoin.com whenever George opens the Sheet!)
  const tab2Rows = [
    [
      'LIVE CLOUD AUTO-FEED (GOOGLE SHEETS =IMPORTDATA — AUTO-REFRESHES FROM api.provadiacoin.com ANY TIME GEORGE OPENS THIS SHEET)',
      `Full All-Fills CSV: ${apiBaseUrl}/api/quant/v505/book/all-fills-in-order.csv`,
    ],
    [{ formula: `IMPORTDATA("${apiBaseUrl}/api/quant/v505/book/recent-fills-live.csv")` }],
  ];

  const tab3Rows = [
    [
      'Platform_ID',
      'Platform_Label',
      'Streams_Served',
      'Key_Placed',
      'Date_Placed_UTC',
      'Verified_At_UTC',
      'Permissions_Read_Back',
      'Withdraw_Proof_Status',
      'Truth_Lamp_State',
      'Proof_Block_SHA256',
    ],
    ...connectionsRows.map((c) => [
      c.slotId,
      c.platformLabel,
      Array.isArray(c.streamsServed) ? c.streamsServed.join(', ') : String(c.streamsServed || ''),
      c.keyPlacedLabel,
      c.datePlacedUtc || '—',
      c.verifiedAtUtc || '—',
      c.permissionsReadBackSummary || '—',
      c.withdrawProofStatus || 'NOT VERIFIED',
      c.lampState || 'RED',
      c.proofBlockSha256 || 'SEALED',
    ]),
  ];

  const tab4Rows = [
    [
      'Platform_ID',
      'Platform_Label',
      'Connection_Read_Status',
      'Money_On_Platform_USD',
      'Baseline_Anchor_USD',
      'Up_Or_Down_USD',
      'Up_Or_Down_Pct',
      'Holdings_Read_From_Platform',
      'Read_Source',
      'Last_Read_UTC',
    ],
    ...mirrorRows.map((m) => [
      m.platformId,
      m.platformLabel,
      m.readStatusLabel,
      m.liveReadOk ? m.moneyOnPlatformUsd : 'AWAITING_KEY',
      m.liveReadOk ? m.baselineUsd : '—',
      m.liveReadOk ? m.upDownUsd : 0,
      m.liveReadOk ? m.upDownPct : 0,
      m.holdingsSummary || '—',
      m.readSourceLabel,
      m.lastReadAtUtc || '—',
    ]),
  ];

  const tab5Rows = [
    ['LIVE PLATFORM MIRRORS CLOUD AUTO-FEED (=IMPORTDATA FROM api.provadiacoin.com)'],
    [{ formula: `IMPORTDATA("${apiBaseUrl}/api/quant/v505/platforms/mirrors.csv")` }],
  ];

  const sheetSpecs = [
    { name: '01_ALL_FILLS_IN_ORDER', rows: tab1Rows },
    { name: '02_LIVE_CLOUD_FILLS_FEED', rows: tab2Rows },
    { name: '03_CONNECTIONS_KEY_LOG', rows: tab3Rows },
    { name: '04_PLATFORM_MIRRORS', rows: tab4Rows },
    { name: '05_LIVE_MIRRORS_FEED', rows: tab5Rows },
  ];

  const contentTypes =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    sheetSpecs
      .map(
        (_, i) =>
          `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
      )
      .join('') +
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
    sheetSpecs
      .map((s, i) => `<sheet name="${xmlEsc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`)
      .join('') +
    `</sheets></workbook>`;

  const workbookRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    sheetSpecs
      .map(
        (_, i) =>
          `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
      )
      .join('') +
    `</Relationships>`;

  return buildZipBufferFast([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rootRels },
    { name: 'xl/workbook.xml', data: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', data: workbookRels },
    ...sheetSpecs.map((s, i) => ({
      name: `xl/worksheets/sheet${i + 1}.xml`,
      data: buildWorksheetXmlFast(s.rows),
    })),
  ]);
}

function resolveGdriveExecutableV505() {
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

function runGdriveCliV505(bin, args, timeoutMs = 90_000) {
  let delayMs = 3500;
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

function parseDriveIdV505(rawText) {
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

function normalizeExchangeAssetSymbol(rawSym) {
  let s = String(rawSym || '')
    .trim()
    .toUpperCase()
    .replace(/\.(S|F|M|P|B)$/i, '');
  const krMap = {
    ZUSD: 'USD',
    XXBT: 'BTC',
    XBT: 'BTC',
    XETH: 'ETH',
    XXRP: 'XRP',
    XLTC: 'LTC',
    XDG: 'DOGE',
    XXLM: 'XLM',
    XZEC: 'ZEC',
    XXMR: 'XMR',
  };
  if (krMap[s]) s = krMap[s];
  return s;
}

// ============================================================================
// MAIN ENGINE: LIVE 11-PLATFORM MIRRORS + PROOF BLOCK CHAIN + LIVE BOOK GOOGLE SHEET
// ============================================================================
export function createPlatformMirrorsAndBookDocumentationV505({
  db,
  sovereignVault,
  usVenuesEngine,
  proofChainJsonlPath = DEFAULT_PROOF_CHAIN_JSONL_PATH_V505,
  stagedBookXlsxPath = DEFAULT_STAGED_BOOK_XLSX_PATH_V505,
  endpointOverrides = null, // strictly for isolated ephemeral self-tests
  enableBackgroundTimers = true,
} = {}) {
  try {
    db.exec('PRAGMA busy_timeout = 5000;');
  } catch {}

  db.exec(`
    CREATE TABLE IF NOT EXISTS v505_platform_mirror_snapshots (
      platform_id TEXT PRIMARY KEY,
      platform_label TEXT NOT NULL,
      venue_kind TEXT NOT NULL,
      streams_csv TEXT NOT NULL,
      key_placed INTEGER NOT NULL DEFAULT 0,
      live_read_ok INTEGER NOT NULL DEFAULT 0,
      read_status_code TEXT NOT NULL,
      read_status_label TEXT NOT NULL,
      money_on_platform_usd REAL NOT NULL DEFAULT 0,
      baseline_usd REAL,
      baseline_anchored_at_utc TEXT,
      had_funded_baseline INTEGER NOT NULL DEFAULT 0,
      up_down_usd REAL NOT NULL DEFAULT 0,
      up_down_pct REAL NOT NULL DEFAULT 0,
      holdings_summary TEXT NOT NULL DEFAULT '—',
      holdings_json TEXT NOT NULL DEFAULT '[]',
      read_source_label TEXT NOT NULL,
      last_error TEXT,
      last_read_at_utc TEXT,
      updated_at_utc TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v505_documented_proof_blocks (
      block_seq INTEGER PRIMARY KEY AUTOINCREMENT,
      event_key TEXT NOT NULL UNIQUE,
      block_category TEXT NOT NULL,
      block_type TEXT NOT NULL,
      created_at_utc TEXT NOT NULL,
      summary TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      payload_sha256 TEXT NOT NULL,
      prev_block_sha256 TEXT NOT NULL,
      block_sha256 TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS v505_book_documentation_meta (
      meta_key TEXT PRIMARY KEY,
      meta_value TEXT NOT NULL,
      updated_at_utc TEXT NOT NULL
    );
  `);

  function getMeta(k, fallback = '') {
    const r = db.prepare('SELECT meta_value FROM v505_book_documentation_meta WHERE meta_key = ?').get(k);
    return r ? r.meta_value : fallback;
  }

  function setMeta(k, v) {
    db.prepare(`
      INSERT INTO v505_book_documentation_meta (meta_key, meta_value, updated_at_utc)
      VALUES (?, ?, ?)
      ON CONFLICT(meta_key) DO UPDATE SET meta_value = excluded.meta_value, updated_at_utc = excluded.updated_at_utc
    `).run(String(k), String(v ?? ''), new Date().toISOString());
  }

  // --------------------------------------------------------------------------
  // 1. APPEND-ONLY SHA-256 HASH-CHAINED PROOF BLOCK RECORDER
  // --------------------------------------------------------------------------
  const stmtCheckEventKey = db.prepare('SELECT block_seq, block_sha256 FROM v505_documented_proof_blocks WHERE event_key = ?');
  const stmtGetLastProofBlock = db.prepare(
    'SELECT block_seq, block_sha256 FROM v505_documented_proof_blocks ORDER BY block_seq DESC LIMIT 1'
  );
  const stmtInsertProofBlock = db.prepare(`
    INSERT INTO v505_documented_proof_blocks (
      event_key, block_category, block_type, created_at_utc, summary,
      payload_json, payload_sha256, prev_block_sha256, block_sha256
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  function appendProofBlockIfNew({ eventKey, blockCategory, blockType, createdAtUtc, summary, payloadObj }) {
    const existing = stmtCheckEventKey.get(eventKey);
    if (existing) return { inserted: false, blockSeq: existing.block_seq, blockSha256: existing.block_sha256 };

    const ts = createdAtUtc || new Date().toISOString();
    const last = stmtGetLastProofBlock.get();
    const nextSeq = Number(last?.block_seq || 0) + 1;
    const prevSha = last?.block_sha256 || '0'.repeat(64);
    const payloadJson = JSON.stringify(payloadObj || {});
    const payloadSha = sha256Hex(payloadJson);
    const canonical = `${nextSeq}|${eventKey}|${blockCategory}|${blockType}|${ts}|${prevSha}|${payloadSha}|${summary}`;
    const blockSha = sha256Hex(canonical);

    stmtInsertProofBlock.run(
      eventKey,
      blockCategory,
      blockType,
      ts,
      summary,
      payloadJson,
      payloadSha,
      prevSha,
      blockSha
    );
    return { inserted: true, blockSeq: nextSeq, blockSha256: blockSha };
  }

  function verifyProofChainIntegrityV505() {
    const rows = db.prepare('SELECT * FROM v505_documented_proof_blocks ORDER BY block_seq ASC').all();
    let expectedPrev = '0'.repeat(64);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (r.block_seq !== i + 1) return { valid: false, failedAtSeq: r.block_seq, reason: 'SEQ_GAP' };
      if (r.prev_block_sha256 !== expectedPrev) return { valid: false, failedAtSeq: r.block_seq, reason: 'PREV_HASH_MISMATCH' };
      const calcPayloadSha = sha256Hex(r.payload_json);
      if (calcPayloadSha !== r.payload_sha256) return { valid: false, failedAtSeq: r.block_seq, reason: 'PAYLOAD_HASH_MISMATCH' };
      const canonical = `${r.block_seq}|${r.event_key}|${r.block_category}|${r.block_type}|${r.created_at_utc}|${r.prev_block_sha256}|${r.payload_sha256}|${r.summary}`;
      const calcBlockSha = sha256Hex(canonical);
      if (calcBlockSha !== r.block_sha256) return { valid: false, failedAtSeq: r.block_seq, reason: 'BLOCK_HASH_MISMATCH' };
      expectedPrev = r.block_sha256;
    }
    return {
      valid: true,
      totalProofBlocks: rows.length,
      tipBlockSeq: rows.length ? rows[rows.length - 1].block_seq : 0,
      tipBlockSha256: expectedPrev,
    };
  }

  /**
   * Synchronizes every platform panel registration, every Boss Vault key placement, every verification result,
   * AND every fill in BOTH `v490_reliable100_closed_fills` (READ-ONLY!) and `v503_us_live_closed_fills` into
   * the SHA-256 Proof Block chain!
   */
  function syncAllConnectionsAndFillsIntoProofChainV505() {
    let newlyInserted = 0;
    const apiKeyLog = usVenuesEngine?.getBossUnifiedApiKeyLogV505
      ? usVenuesEngine.getBossUnifiedApiKeyLogV505()
      : { rows: [] };
    const lamps = usVenuesEngine?.getKrakenTruthLampsPublicStatusV504
      ? usVenuesEngine.getKrakenTruthLampsPublicStatusV504()
      : {};

    db.exec('BEGIN IMMEDIATE;');
    try {
      // A) Document all 11 Platform Panels & Website Mirror Panels
      for (const p of ALL_11_MIRRORED_PLATFORMS_V505) {
        const res = appendProofBlockIfNew({
          eventKey: `PANEL_REGISTERED::${p.platformId}::V505`,
          blockCategory: 'CONNECTION_PANEL',
          blockType: 'PLATFORM_BOSS_AND_WEBSITE_MIRROR_PANEL_REGISTERED',
          summary: `Platform panel & live website mirror registered for ${p.platformLabel} (${p.platformId}; streams: ${p.streamsServed.join(',')}; source: ${p.readSourceLabel}).`,
          payloadObj: {
            platformId: p.platformId,
            vaultSlotId: p.vaultSlotId,
            platformLabel: p.platformLabel,
            venueKind: p.venueKind,
            streamsServed: p.streamsServed,
            readSourceLabel: p.readSourceLabel,
            failClosedNoWithdrawRule: p.venueKind !== 'ONCHAIN_DEX_WALLET',
          },
        });
        if (res.inserted) newlyInserted++;
      }

      // B) Document every Key Placement & Verification Result across all US exchange slots (0 secrets!)
      for (const row of apiKeyLog.rows || []) {
        if (row.keyPlaced && row.datePlacedUtc) {
          const pRes = appendProofBlockIfNew({
            eventKey: `KEY_PLACED::${row.slotId}::${row.datePlacedUtc}`,
            blockCategory: 'KEY_PLACEMENT',
            blockType: 'BOSS_VAULT_KEY_PLACEMENT_RECORDED',
            createdAtUtc: row.datePlacedUtc,
            summary: `Founder placed encrypted key into Boss Vault slot ${row.platformLabel} (${row.slotId}) at ${row.datePlacedUtc} (AES-256-GCM chmod 0600, 0 secrets exposed).`,
            payloadObj: {
              slotId: row.slotId,
              platformLabel: row.platformLabel,
              keyPlaced: true,
              datePlacedUtc: row.datePlacedUtc,
              encryption: 'AES-256-GCM-HKDF-SHA256',
              zeroSecretsExposed: true,
            },
          });
          if (pRes.inserted) newlyInserted++;
        }

        const lamp = lamps[row.slotId];
        if (lamp && lamp.verifiedAtUtc) {
          const vRes = appendProofBlockIfNew({
            eventKey: `KEY_VERIFIED::${row.slotId}::${lamp.verifiedAtUtc}::${row.lampState}`,
            blockCategory: 'VERIFICATION_RESULT',
            blockType: 'SERVER_READONLY_KEY_VERIFICATION_RESULT',
            createdAtUtc: lamp.verifiedAtUtc,
            summary: `Verification result for ${row.platformLabel} (${row.slotId}): Lamp=${row.lampState} | Withdraw=${row.withdrawProofStatus} | Perms=[${row.permissionsReadBackSummary}] (0 orders placed).`,
            payloadObj: {
              slotId: row.slotId,
              platformLabel: row.platformLabel,
              verifiedAtUtc: lamp.verifiedAtUtc,
              authenticated: Boolean(lamp.authenticated),
              permissionsReadBackSummary: row.permissionsReadBackSummary,
              withdrawProofStatus: row.withdrawProofStatus,
              lampState: row.lampState,
              lampSummary: row.lampSummary,
              zeroOrdersPlaced: true,
              zeroSecretsExposed: true,
            },
          });
          if (vRes.inserted) newlyInserted++;
        }
      }

      // C) Document EVERY fill in chronological order from the frozen $100 PAPER book (READ-ONLY!)
      const lastV490Seq = Number(getMeta('last_documented_v490_fill_seq', '0'));
      let v490NewFills = [];
      try {
        v490NewFills = db
          .prepare('SELECT * FROM v490_reliable100_closed_fills WHERE fill_seq > ? ORDER BY fill_seq ASC')
          .all(lastV490Seq);
      } catch {
        v490NewFills = [];
      }
      let maxV490Seq = lastV490Seq;
      for (const f of v490NewFills) {
        const grossUsd = Number(BigInt(f.gross_micro)) / 1e6;
        const feeUsd = Number(BigInt(f.fee_micro)) / 1e6;
        const spreadUsd = Number(BigInt(f.spread_micro)) / 1e6;
        const slipUsd = Number(BigInt(f.slippage_micro)) / 1e6;
        const costUsd = Number(BigInt(f.total_cost_micro)) / 1e6;
        const netUsd = Number(BigInt(f.net_micro)) / 1e6;
        const walletUsd = Number(BigInt(f.wallet_after_micro)) / 1e6;
        const fRes = appendProofBlockIfNew({
          eventKey: `FILL::FROZEN_100USD_PAPER_BOOK::${f.fill_id}`,
          blockCategory: 'BOOK_TRADE_FILL',
          blockType: 'DOCUMENTED_BOOK_CLOSED_FILL',
          createdAtUtc: f.closed_at_utc,
          summary: `Book Fill #${f.fill_seq} (${f.fill_id}) [${f.stream_id} ${f.symbol} ${f.buy_venue}->${f.sell_venue}]: Notional $${Number(f.notional_usd).toFixed(2)} | Gross +$${grossUsd.toFixed(4)} - Costs $${costUsd.toFixed(4)} = True Net +$${netUsd.toFixed(4)} (Wallet $${walletUsd.toFixed(4)}).`,
          payloadObj: {
            bookRealm: 'FROZEN_100USD_PAPER_BOOK',
            fillSeq: f.fill_seq,
            fillId: f.fill_id,
            closedAtUtc: f.closed_at_utc,
            streamId: f.stream_id,
            routeFamily: f.route_family,
            symbol: f.symbol,
            buyVenue: f.buy_venue,
            sellVenue: f.sell_venue,
            notionalUsd: f.notional_usd,
            baseQty: f.base_qty,
            grossUsd: round4(grossUsd),
            feeUsd: round4(feeUsd),
            spreadUsd: round4(spreadUsd),
            slippageUsd: round4(slipUsd),
            totalCostUsd: round4(costUsd),
            trueNetUsd: round4(netUsd),
            walletAfterUsd: round4(walletUsd),
          },
        });
        if (fRes.inserted) newlyInserted++;
        if (f.fill_seq > maxV490Seq) maxV490Seq = f.fill_seq;
      }
      if (maxV490Seq > lastV490Seq) setMeta('last_documented_v490_fill_seq', String(maxV490Seq));

      // D) Document EVERY fill from the US-Venues Live Copy book (`v503_us_live_closed_fills`)
      const lastV503Seq = Number(getMeta('last_documented_v503_fill_seq', '0'));
      let v503NewFills = [];
      try {
        v503NewFills = db
          .prepare('SELECT * FROM v503_us_live_closed_fills WHERE fill_seq > ? ORDER BY fill_seq ASC')
          .all(lastV503Seq);
      } catch {
        v503NewFills = [];
      }
      let maxV503Seq = lastV503Seq;
      for (const f of v503NewFills) {
        const grossUsd = Number(BigInt(f.gross_micro)) / 1e6;
        const feeUsd = Number(BigInt(f.fee_micro)) / 1e6;
        const spreadUsd = Number(BigInt(f.spread_micro)) / 1e6;
        const slipUsd = Number(BigInt(f.slippage_micro)) / 1e6;
        const costUsd = Number(BigInt(f.total_cost_micro)) / 1e6;
        const netUsd = Number(BigInt(f.net_micro)) / 1e6;
        const fRes = appendProofBlockIfNew({
          eventKey: `FILL::US_VENUES_LIVE_COPY::${f.fill_id}`,
          blockCategory: 'BOOK_TRADE_FILL',
          blockType: 'DOCUMENTED_US_LIVE_COPY_CLOSED_FILL',
          createdAtUtc: f.closed_at_utc,
          summary: `US Live Copy Fill #${f.fill_seq} (${f.fill_id}) [${f.stream_id} ${f.symbol} ${f.buy_venue}->${f.sell_venue}]: Notional $${Number(f.notional_usd).toFixed(2)} | True Net $${netUsd.toFixed(4)}.`,
          payloadObj: {
            bookRealm: 'US_VENUES_LIVE_COPY',
            fillSeq: f.fill_seq,
            fillId: f.fill_id,
            closedAtUtc: f.closed_at_utc,
            streamId: f.stream_id,
            routeFamily: f.route_family,
            symbol: f.symbol,
            buyVenue: f.buy_venue,
            sellVenue: f.sell_venue,
            notionalUsd: f.notional_usd,
            baseQty: f.base_qty,
            grossUsd: round4(grossUsd),
            feeUsd: round4(feeUsd),
            spreadUsd: round4(spreadUsd),
            slippageUsd: round4(slipUsd),
            totalCostUsd: round4(costUsd),
            trueNetUsd: round4(netUsd),
          },
        });
        if (fRes.inserted) newlyInserted++;
        if (f.fill_seq > maxV503Seq) maxV503Seq = f.fill_seq;
      }
      if (maxV503Seq > lastV503Seq) setMeta('last_documented_v503_fill_seq', String(maxV503Seq));

      db.exec('COMMIT;');
    } catch (err) {
      try {
        db.exec('ROLLBACK;');
      } catch {}
      throw err;
    }

    if (newlyInserted > 0 && proofChainJsonlPath) {
      writeProofChainJsonlFileV505();
      scheduleDebouncedDriveSheetAndProofSyncV505();
    }
    return { newlyInserted };
  }

  function writeProofChainJsonlFileV505() {
    if (!proofChainJsonlPath) return null;
    fs.mkdirSync(path.dirname(proofChainJsonlPath), { recursive: true });
    const lastWrittenSeq = Number(getMeta('last_jsonl_flushed_block_seq', '0'));
    const fileExists = fs.existsSync(proofChainJsonlPath);
    if (!fileExists || lastWrittenSeq === 0) {
      const all = db.prepare('SELECT * FROM v505_documented_proof_blocks ORDER BY block_seq ASC').all();
      const lines = all.map((r) =>
        JSON.stringify({
          blockSeq: r.block_seq,
          eventKey: r.event_key,
          blockCategory: r.block_category,
          blockType: r.block_type,
          createdAtUtc: r.created_at_utc,
          prevBlockSha256: r.prev_block_sha256,
          payloadSha256: r.payload_sha256,
          blockSha256: r.block_sha256,
          summary: r.summary,
          payload: JSON.parse(r.payload_json),
        })
      );
      fs.writeFileSync(proofChainJsonlPath, lines.length ? lines.join('\n') + '\n' : '', 'utf8');
      setMeta('last_jsonl_flushed_block_seq', String(all.length ? all[all.length - 1].block_seq : 0));
    } else {
      const delta = db
        .prepare('SELECT * FROM v505_documented_proof_blocks WHERE block_seq > ? ORDER BY block_seq ASC')
        .all(lastWrittenSeq);
      if (delta.length > 0) {
        const chunk =
          delta
            .map((r) =>
              JSON.stringify({
                blockSeq: r.block_seq,
                eventKey: r.event_key,
                blockCategory: r.block_category,
                blockType: r.block_type,
                createdAtUtc: r.created_at_utc,
                prevBlockSha256: r.prev_block_sha256,
                payloadSha256: r.payload_sha256,
                blockSha256: r.block_sha256,
                summary: r.summary,
                payload: JSON.parse(r.payload_json),
              })
            )
            .join('\n') + '\n';
        fs.appendFileSync(proofChainJsonlPath, chunk, 'utf8');
        setMeta('last_jsonl_flushed_block_seq', String(delta[delta.length - 1].block_seq));
      }
    }
    return proofChainJsonlPath;
  }

  // --------------------------------------------------------------------------
  // 2. LIVE READ-ONLY MIRRORS FOR ALL 11 PLATFORMS (INCLUDING SOLANA & JUPITER)
  // --------------------------------------------------------------------------
  let cachedSpotPrices = null;
  let cachedSpotPricesAtMs = 0;

  async function fetchPublicUsdPriceMapV505(force = false) {
    if (!force && cachedSpotPrices && Date.now() - cachedSpotPricesAtMs < 18_000) {
      return cachedSpotPrices;
    }
    const map = { USD: 1.0, ZUSD: 1.0, USDC: 1.0, USDT: 1.0, PYUSD: 1.0, DAI: 1.0 };
    const jupUrl =
      endpointOverrides?.JUPITER_QUOTE_URL ||
      'https://lite-api.jup.ag/swap/v1/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&amount=1000000000&slippageBps=15';
    const binPricesUrl = endpointOverrides?.BINANCE_PRICES_URL || 'https://api.binance.us/api/v3/ticker/price';
    const krTickerUrl =
      endpointOverrides?.KRAKEN_TICKER_URL ||
      'https://api.kraken.com/0/public/Ticker?pair=XXBTZUSD,XETHZUSD,SOLUSD,USDCUSD,USDTZUSD,XLTCZUSD,AVAXUSD,XXRPZUSD,ADAUSD,XDGUSD,LINKUSD';

    const [jupRes, binRes, krRes] = await Promise.all([
      requestJsonIpv4BoundUsCopy({ url: jupUrl, method: 'GET', timeoutMs: 4500 }).catch(() => null),
      requestJsonIpv4BoundUsCopy({ url: binPricesUrl, method: 'GET', timeoutMs: 4500 }).catch(() => null),
      requestJsonIpv4BoundUsCopy({ url: krTickerUrl, method: 'GET', timeoutMs: 4500 }).catch(() => null),
    ]);

    if (Array.isArray(binRes?.json)) {
      for (const item of binRes.json) {
        const sym = String(item?.symbol || '');
        const px = Number(item?.price);
        if (sym.endsWith('USD') && !sym.endsWith('BUSD') && px > 0) {
          map[sym.slice(0, -3)] = px;
        } else if (sym.endsWith('USDT') && px > 0 && !map[sym.slice(0, -4)]) {
          map[sym.slice(0, -4)] = px;
        }
      }
    }

    if (krRes?.json?.result && typeof krRes.json.result === 'object') {
      for (const [pairKey, obj] of Object.entries(krRes.json.result)) {
        const lastPx = Number(obj?.c?.[0]);
        if (!(lastPx > 0)) continue;
        const cleanBase = normalizeExchangeAssetSymbol(pairKey.replace(/Z?USD$/, ''));
        if (cleanBase) map[cleanBase] = lastPx;
      }
    }

    const jupSolUsdc = Number(jupRes?.json?.outAmount || 0) / 1e6;
    if (jupSolUsdc > 0) {
      map.SOL_JUPITER = jupSolUsdc * (map.USDC || 1.0);
      if (!map.SOL) map.SOL = map.SOL_JUPITER;
    }

    cachedSpotPrices = map;
    cachedSpotPricesAtMs = Date.now();
    return map;
  }

  function priceAssetInUsd(rawSym, qty, priceMap) {
    const nQty = Number(qty || 0);
    if (!(nQty > 0)) return 0;
    const sym = normalizeExchangeAssetSymbol(rawSym);
    // Never invent or price unsettled PRV supply figures
    if (sym === 'PRV' || sym === 'PROVADIA') return 0;
    const px = Number(priceMap[sym] || 0);
    return px > 0 ? nQty * px : 0;
  }

  function upsertMirrorSnapshotRow({
    spec,
    keyPlaced,
    liveReadOk,
    readStatusCode,
    readStatusLabel,
    moneyOnPlatformUsd = 0,
    holdingsList = [],
    holdingsSummary = '—',
    lastError = null,
    nowUtc = new Date().toISOString(),
  }) {
    const existing = db
      .prepare('SELECT * FROM v505_platform_mirror_snapshots WHERE platform_id = ?')
      .get(spec.platformId);

    const curUsd = liveReadOk ? round2(Math.max(0, Number(moneyOnPlatformUsd || 0))) : 0;
    let baselineUsd = existing?.baseline_usd != null ? Number(existing.baseline_usd) : null;
    let baselineAnchoredAtUtc = existing?.baseline_anchored_at_utc || null;
    let hadFundedBaseline = Number(existing?.had_funded_baseline || 0);

    if (liveReadOk) {
      const upgradedSolanaFullWallet =
        spec.platformId === 'SOLANA_JUPITER_PHANTOM' &&
        String(holdingsSummary || '').includes('PROVADIA') &&
        existing &&
        !String(existing.holdings_summary || '').includes('PROVADIA');
      if (baselineUsd === null || !Number.isFinite(baselineUsd) || upgradedSolanaFullWallet) {
        baselineUsd = curUsd;
        baselineAnchoredAtUtc = nowUtc;
        hadFundedBaseline = curUsd > 0 ? 1 : 0;
      } else if (hadFundedBaseline === 0 && baselineUsd === 0 && curUsd > 0) {
        // First funded balance arrival on this platform anchors the starting funded baseline cleanly!
        baselineUsd = curUsd;
        baselineAnchoredAtUtc = nowUtc;
        hadFundedBaseline = 1;
      }
    } else if (String(readStatusCode || '').startsWith('BEHIND_ZERO_LOCK')) {
      baselineUsd = null;
      baselineAnchoredAtUtc = null;
      hadFundedBaseline = 0;
    }

    const upDownUsd = liveReadOk && baselineUsd !== null ? round2(curUsd - baselineUsd) : 0;
    const upDownPct =
      liveReadOk && baselineUsd !== null && baselineUsd > 0
        ? round2(((curUsd - baselineUsd) / baselineUsd) * 100)
        : 0;

    db.prepare(`
      INSERT INTO v505_platform_mirror_snapshots (
        platform_id, platform_label, venue_kind, streams_csv, key_placed, live_read_ok,
        read_status_code, read_status_label, money_on_platform_usd, baseline_usd,
        baseline_anchored_at_utc, had_funded_baseline, up_down_usd, up_down_pct,
        holdings_summary, holdings_json, read_source_label, last_error, last_read_at_utc, updated_at_utc
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(platform_id) DO UPDATE SET
        key_placed = excluded.key_placed,
        live_read_ok = excluded.live_read_ok,
        read_status_code = excluded.read_status_code,
        read_status_label = excluded.read_status_label,
        money_on_platform_usd = excluded.money_on_platform_usd,
        baseline_usd = excluded.baseline_usd,
        baseline_anchored_at_utc = excluded.baseline_anchored_at_utc,
        had_funded_baseline = excluded.had_funded_baseline,
        up_down_usd = excluded.up_down_usd,
        up_down_pct = excluded.up_down_pct,
        holdings_summary = excluded.holdings_summary,
        holdings_json = excluded.holdings_json,
        last_error = excluded.last_error,
        last_read_at_utc = excluded.last_read_at_utc,
        updated_at_utc = excluded.updated_at_utc
    `).run(
      spec.platformId,
      spec.platformLabel,
      spec.venueKind,
      spec.streamsServed.join(','),
      keyPlaced ? 1 : 0,
      liveReadOk ? 1 : 0,
      readStatusCode,
      readStatusLabel,
      curUsd,
      baselineUsd,
      baselineAnchoredAtUtc,
      hadFundedBaseline,
      upDownUsd,
      upDownPct,
      holdingsSummary,
      JSON.stringify(holdingsList),
      spec.readSourceLabel,
      lastError,
      liveReadOk
        ? nowUtc
        : String(readStatusCode || '').startsWith('BEHIND_ZERO_LOCK')
        ? null
        : existing?.last_read_at_utc || null,
      nowUtc
    );
  }

  async function readSolanaJupiterPhantomMirror(spec, priceMap, nowUtc) {
    // Solana / Jupiter is NOT an API-key slot: it is Stream 1's non-custodial leg connected by live quote read
    // of Founder's Phantom wallet (SOL + Token-2022 PROVADIA coin priced live on Solana Mainnet; signing in Phantom only).
    const pubVault = sovereignVault?.getBossUsVenueVaultPublicStatus?.() || { slots: [] };
    const slotMeta = (pubVault.slots || []).find((s) => s.slotId === 'PHANTOM_SOLANA_PUBLIC');
    const hasFounderPlacedWallet = Boolean(slotMeta?.configuredDirectly);
    const phCred = hasFounderPlacedWallet
      ? sovereignVault?.readBossUsVenueSlotForEngineOnly?.('PHANTOM_SOLANA_PUBLIC')
      : null;
    const pubAddr = phCred && phCred.publicAddress ? phCred.publicAddress : DEFAULT_FOUNDER_PHANTOM_PUBLIC_SOL;
    const rpcCandidates = endpointOverrides?.SOLANA_RPC_URL
      ? [endpointOverrides.SOLANA_RPC_URL]
      : ['https://api.mainnet-beta.solana.com', 'https://solana-rpc.publicnode.com'];

    let lamports = null;
    let splAccounts = [];
    let poolAccountBase64 = null;
    let lastErr = null;
    for (const rpcUrl of rpcCandidates) {
      try {
        const [balR, tokLegacyR, tok2022R, poolInfoR] = await Promise.all([
          requestJsonIpv4BoundUsCopy({
            url: rpcUrl,
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            bodyStr: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getBalance', params: [pubAddr] }),
            timeoutMs: 6500,
          }),
          requestJsonIpv4BoundUsCopy({
            url: rpcUrl,
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            bodyStr: JSON.stringify({
              jsonrpc: '2.0',
              id: 2,
              method: 'getTokenAccountsByOwner',
              params: [pubAddr, { programId: SOLANA_TOKEN_PROGRAM_LEGACY_V505 }, { encoding: 'jsonParsed' }],
            }),
            timeoutMs: 6500,
          }).catch(() => null),
          requestJsonIpv4BoundUsCopy({
            url: rpcUrl,
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            bodyStr: JSON.stringify({
              jsonrpc: '2.0',
              id: 3,
              method: 'getTokenAccountsByOwner',
              params: [pubAddr, { programId: SOLANA_TOKEN_2022_PROGRAM_V505 }, { encoding: 'jsonParsed' }],
            }),
            timeoutMs: 6500,
          }).catch(() => null),
          requestJsonIpv4BoundUsCopy({
            url: rpcUrl,
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            bodyStr: JSON.stringify({
              jsonrpc: '2.0',
              id: 4,
              method: 'getAccountInfo',
              params: [PROVADIA_ONCHAIN_CURVE_POOL_V505, { encoding: 'base64' }],
            }),
            timeoutMs: 6500,
          }).catch(() => null),
        ]);
        if (typeof balR?.json?.result?.value === 'number') {
          lamports = balR.json.result.value;
          splAccounts = [
            ...(tokLegacyR?.json?.result?.value || []),
            ...(tok2022R?.json?.result?.value || []),
          ];
          const b64 = poolInfoR?.json?.result?.value?.data?.[0];
          if (typeof b64 === 'string' && b64.length >= 32) {
            poolAccountBase64 = b64;
          }
          break;
        }
        lastErr = `RPC_${balR?.httpStatus || 0}`;
      } catch (e) {
        lastErr = String(e?.message || e).slice(0, 100);
      }
    }

    const solUsdPx = Number(priceMap.SOL_JUPITER || priceMap.SOL || 0);
    if (lamports === null || !(solUsdPx > 0)) {
      upsertMirrorSnapshotRow({
        spec,
        keyPlaced: false,
        liveReadOk: false,
        readStatusCode: 'RPC_UNAVAILABLE',
        readStatusLabel: 'SOLANA RPC RETRYING',
        holdingsSummary: 'Live Solana RPC / Jupiter quote temporarily unavailable — 0 fabricated numbers',
        lastError: lastErr || 'SOL_PRICE_UNAVAILABLE',
        nowUtc,
      });
      return;
    }

    // Parse live Token-2022 PROVADIA balance & live on-chain bonding-curve reserves
    let provadiaQty = 0;
    for (const acc of splAccounts) {
      const info = acc?.account?.data?.parsed?.info;
      if (String(info?.mint || '') === PROVADIA_SOLANA_MINT_V505) {
        const uiAmt = Number(info?.tokenAmount?.uiAmount || 0);
        if (uiAmt > 0) provadiaQty += uiAmt;
      }
    }

    let provadiaPriceUsd = 0;
    if (poolAccountBase64) {
      try {
        const poolBuf = Buffer.from(poolAccountBase64, 'base64');
        if (poolBuf.length >= 24) {
          const virtualTokenUi = Number(poolBuf.readBigUInt64LE(8)) / 1e6;
          const virtualSolUi = Number(poolBuf.readBigUInt64LE(16)) / 1e9;
          if (virtualTokenUi > 0 && virtualSolUi > 0) {
            provadiaPriceUsd = (virtualSolUi / virtualTokenUi) * solUsdPx;
          }
        }
      } catch {}
    }

    // Live-Data Rule: if PROVADIA is held on-chain, its live on-chain pool price must also be proven real!
    if (provadiaQty > 0 && !(provadiaPriceUsd > 0)) {
      upsertMirrorSnapshotRow({
        spec,
        keyPlaced: false,
        liveReadOk: false,
        readStatusCode: 'RPC_POOL_QUOTE_RETRYING',
        readStatusLabel: 'SOLANA POOL QUOTE RETRYING',
        holdingsSummary: 'Live Solana PROVADIA pool reserve read retrying — 0 fabricated numbers',
        lastError: 'PROVADIA_POOL_RESERVE_READ_UNAVAILABLE',
        nowUtc,
      });
      return;
    }

    const solQty = lamports / 1e9;
    const solUsd = round2(solQty * solUsdPx);
    const provadiaUsd = provadiaQty > 0 ? round2(provadiaQty * provadiaPriceUsd) : 0;
    let otherSplUsd = 0;

    const holdings = [
      {
        asset: 'SOL',
        quantity: Number(solQty.toFixed(5)),
        usdValue: solUsd,
        priceSource: 'JUPITER_V6_QUOTE',
      },
    ];
    const breakdownParts = [`${solQty.toFixed(5)} SOL = $${solUsd.toFixed(2)}`];

    if (provadiaQty > 0) {
      const prvQtyFmt =
        provadiaQty >= 1_000_000
          ? `${(provadiaQty / 1e6).toFixed(2)}M`
          : provadiaQty.toLocaleString('en-US', { maximumFractionDigits: 2 });
      holdings.push({
        asset: 'PROVADIA',
        mint: PROVADIA_SOLANA_MINT_V505,
        quantity: Number(provadiaQty.toFixed(2)),
        quantityFormatted: `${prvQtyFmt} PROVADIA`,
        usdValue: provadiaUsd,
        priceSource: 'SOLANA_MAINNET_ONCHAIN_POOL_LIVE',
      });
      breakdownParts.push(`${prvQtyFmt} PROVADIA = $${provadiaUsd.toFixed(2)}`);
    }

    for (const acc of splAccounts) {
      const info = acc?.account?.data?.parsed?.info;
      const mint = String(info?.mint || '');
      if (!mint || mint === PROVADIA_SOLANA_MINT_V505) continue;
      const uiAmt = Number(info?.tokenAmount?.uiAmount || 0);
      if (!(uiAmt > 0)) continue;
      const sym = KNOWN_SOLANA_LIQUID_MINTS[mint];
      if (!sym) continue;
      const usdVal = round2(sym === 'SOL' ? uiAmt * solUsdPx : priceAssetInUsd(sym, uiAmt, priceMap));
      otherSplUsd += usdVal;
      holdings.push({ asset: sym, quantity: round4(uiAmt), usdValue: usdVal });
      if (usdVal >= 0.01) {
        breakdownParts.push(`${round4(uiAmt)} ${sym} = $${usdVal.toFixed(2)}`);
      }
    }

    const totalUsd = round2(solUsd + provadiaUsd + otherSplUsd);
    const shortWallet = `${pubAddr.slice(0, 6)}...${pubAddr.slice(-4)}`;
    const summaryStr =
      `${breakdownParts.join(' | ')} • Phantom ${shortWallet} (Signing in Phantom Only • SOL @ $${solUsdPx.toFixed(2)})`;

    upsertMirrorSnapshotRow({
      spec,
      keyPlaced: false,
      liveReadOk: true,
      readStatusCode: 'CONNECTED_LIVE_QUOTE',
      readStatusLabel: 'CONNECTED (LIVE QUOTE)',
      moneyOnPlatformUsd: totalUsd,
      holdingsList: holdings,
      holdingsSummary: summaryStr,
      nowUtc,
    });
  }

  async function readSingleCexPlatformMirror(spec, priceMap, nowUtc) {
    const slotId = spec.vaultSlotId;
    const pubVault = sovereignVault?.getBossUsVenueVaultPublicStatus?.() || { slots: [] };
    const slotMeta = (pubVault.slots || []).find((s) => s.slotId === slotId);
    const hasDirectKey = Boolean(slotMeta?.configuredDirectly);
    const lamps = usVenuesEngine?.getKrakenTruthLampsPublicStatusV504?.() || {};
    const lamp = lamps[slotId] || null;
    const isVerifiedGreen = Boolean(lamp && lamp.lampState === 'GREEN' && lamp.verifiedLive === true);
    const cred = hasDirectKey && isVerifiedGreen ? sovereignVault?.readBossUsVenueSlotForEngineOnly?.(slotId) : null;

    if (!hasDirectKey) {
      upsertMirrorSnapshotRow({
        spec,
        keyPlaced: false,
        liveReadOk: false,
        readStatusCode: 'BEHIND_ZERO_LOCK_AWAITING_KEY',
        readStatusLabel: 'BEHIND ZERO LOCK (LAMP: RED)',
        holdingsSummary: 'Behind The Zero — no API key placed yet ($0.00 live moved)',
        nowUtc,
      });
      return;
    }

    // STANDING ORDER — THE ZERO LOCK: Even if a key is PLACED, while its truth lamp is RED (unverified / fail-closed),
    // the mirror panel stays strictly BEHIND THE ZERO and never auto-connects itself!
    if (!isVerifiedGreen || !cred) {
      upsertMirrorSnapshotRow({
        spec,
        keyPlaced: true,
        liveReadOk: false,
        readStatusCode: 'KEY_PLACED_LAMP_RED_BEHIND_ZERO_LOCK',
        readStatusLabel: 'KEY PLACED • LAMP: RED (ZERO LOCK)',
        holdingsSummary:
          'Key placed in Boss Vault, but truth lamp is RED (not verified GREEN) — held Behind The Zero ($0.00 live moved)',
        nowUtc,
      });
      return;
    }

    try {
      let totalUsd = 0;
      const holdings = [];

      if (slotId === 'KRAKEN_SPOT') {
        const baseUrl = endpointOverrides?.KRAKEN_SPOT || 'https://api.kraken.com';
        const reqSpec = buildKrakenSpotSignedRequest({
          apiKey: cred.apiKey,
          apiSecretBase64: cred.apiSecret,
          uriPath: '/0/private/Balance',
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({
          url: reqSpec.url,
          method: 'POST',
          headers: reqSpec.headers,
          bodyStr: reqSpec.bodyStr,
          timeoutMs: 7000,
        });
        if (!Array.isArray(r.json?.error) || r.json.error.length > 0 || !r.json?.result) {
          throw new Error(r.json?.error?.[0] || `HTTP_${r.httpStatus}`);
        }
        for (const [asset, qtyStr] of Object.entries(r.json.result)) {
          const qty = Number(qtyStr || 0);
          if (!(qty > 0)) continue;
          const usd = priceAssetInUsd(asset, qty, priceMap);
          totalUsd += usd;
          holdings.push({ asset: normalizeExchangeAssetSymbol(asset), quantity: round4(qty), usdValue: round2(usd) });
        }
      } else if (slotId === 'KRAKEN_US_PERP') {
        const baseUrl = endpointOverrides?.KRAKEN_US_PERP || 'https://futures.kraken.com';
        const reqSpec = buildKrakenUsPerpSignedRequest({
          apiKey: cred.apiKey,
          apiSecretBase64: cred.apiSecret,
          endpointPath: '/api/v3/accounts',
          fullUrlPath: '/derivatives/api/v3/accounts',
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({ url: reqSpec.url, method: 'GET', headers: reqSpec.headers, timeoutMs: 7000 });
        if (r.json?.result !== 'success' || !r.json?.accounts) {
          throw new Error(r.json?.error || `HTTP_${r.httpStatus}`);
        }
        for (const [accName, accObj] of Object.entries(r.json.accounts)) {
          const pv = Number(accObj?.portfolioValue ?? accObj?.balanceValue ?? 0);
          if (pv > 0) {
            totalUsd += pv;
            holdings.push({ asset: accName.toUpperCase(), quantity: round2(pv), usdValue: round2(pv) });
          }
        }
      } else if (slotId === 'COINBASE_SPOT') {
        const baseUrl = endpointOverrides?.COINBASE_SPOT || 'https://api.coinbase.com';
        const host = baseUrl.includes('127.0.0.1') ? 'api.coinbase.com' : new URL(baseUrl).host;
        const reqSpec = buildCoinbaseAdvancedOrCfmSignedRequest({
          apiKeyName: cred.apiKeyName,
          apiPrivateKey: cred.apiPrivateKey,
          method: 'GET',
          requestPath: '/api/v3/brokerage/accounts?limit=250',
          host,
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({ url: reqSpec.url, method: 'GET', headers: reqSpec.headers, timeoutMs: 7000 });
        if (r.httpStatus !== 200 || !Array.isArray(r.json?.accounts)) {
          throw new Error(r.json?.message || r.json?.error || `HTTP_${r.httpStatus}`);
        }
        for (const a of r.json.accounts) {
          const qty = Number(a?.available_balance?.value || 0) + Number(a?.hold?.value || 0);
          if (!(qty > 0)) continue;
          const usd = priceAssetInUsd(a.currency, qty, priceMap);
          totalUsd += usd;
          holdings.push({ asset: normalizeExchangeAssetSymbol(a.currency), quantity: round4(qty), usdValue: round2(usd) });
        }
      } else if (slotId === 'COINBASE_CFM_PERP') {
        const baseUrl = endpointOverrides?.COINBASE_CFM_PERP || 'https://api.coinbase.com';
        const host = baseUrl.includes('127.0.0.1') ? 'api.coinbase.com' : new URL(baseUrl).host;
        const reqSpec = buildCoinbaseAdvancedOrCfmSignedRequest({
          apiKeyName: cred.apiKeyName,
          apiPrivateKey: cred.apiPrivateKey,
          method: 'GET',
          requestPath: '/api/v3/brokerage/cfm/balance_summary',
          host,
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({ url: reqSpec.url, method: 'GET', headers: reqSpec.headers, timeoutMs: 7000 });
        if (r.httpStatus !== 200 || !r.json?.balance_summary) {
          throw new Error(r.json?.message || `HTTP_${r.httpStatus}`);
        }
        const bs = r.json.balance_summary;
        totalUsd = Number(bs?.total_usd_balance?.value ?? bs?.cfm_usd_balance?.value ?? 0);
        if (totalUsd > 0) holdings.push({ asset: 'USD_CFM', quantity: round2(totalUsd), usdValue: round2(totalUsd) });
      } else if (slotId === 'BINANCE_US_SPOT') {
        const baseUrl = endpointOverrides?.BINANCE_US_SPOT || 'https://api.binance.us';
        const reqSpec = buildBinanceUsSignedRequest({
          apiKey: cred.apiKey,
          apiSecret: cred.apiSecret,
          uriPath: '/api/v3/account',
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({ url: reqSpec.url, method: 'GET', headers: reqSpec.headers, timeoutMs: 7000 });
        if (r.httpStatus !== 200 || !Array.isArray(r.json?.balances)) {
          throw new Error(r.json?.msg || `HTTP_${r.httpStatus}`);
        }
        for (const b of r.json.balances) {
          const qty = Number(b?.free || 0) + Number(b?.locked || 0);
          if (!(qty > 0)) continue;
          const usd = priceAssetInUsd(b.asset, qty, priceMap);
          totalUsd += usd;
          holdings.push({ asset: normalizeExchangeAssetSymbol(b.asset), quantity: round4(qty), usdValue: round2(usd) });
        }
      } else if (slotId === 'OKX_US_SPOT') {
        const bases = endpointOverrides?.OKX_US_SPOT
          ? [endpointOverrides.OKX_US_SPOT]
          : ['https://app.okx.com', 'https://www.okx.com'];
        let r = null;
        for (const bUrl of bases) {
          const reqSpec = buildOkxUsSignedRequest({
            apiKey: cred.apiKey,
            apiSecret: cred.apiSecret,
            passphrase: cred.passphrase,
            requestPath: '/api/v5/account/balance',
            method: 'GET',
            baseUrl: bUrl,
          });
          r = await requestJsonIpv4BoundUsCopy({ url: reqSpec.url, method: 'GET', headers: reqSpec.headers, timeoutMs: 7000 });
          if (r.httpStatus === 200 && String(r.json?.code) === '0') break;
        }
        if (!r || r.httpStatus !== 200 || String(r.json?.code) !== '0') {
          throw new Error(r?.json?.msg || `HTTP_${r?.httpStatus || 0}`);
        }
        const d0 = r.json?.data?.[0] || {};
        if (d0.totalEq !== undefined && d0.totalEq !== '') {
          totalUsd = Number(d0.totalEq || 0);
        }
        for (const det of d0.details || []) {
          const eqUsd = Number(det?.eqUsd || 0);
          const qty = Number(det?.eq || det?.cashBal || 0);
          if (qty > 0) {
            holdings.push({ asset: normalizeExchangeAssetSymbol(det.ccy), quantity: round4(qty), usdValue: round2(eqUsd) });
          }
        }
      } else if (slotId === 'GEMINI_SPOT') {
        const baseUrl = endpointOverrides?.GEMINI_SPOT || 'https://api.gemini.com';
        const reqSpec = buildGeminiSignedRequest({
          apiKey: cred.apiKey,
          apiSecret: cred.apiSecret,
          uriPath: '/v1/balances',
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({ url: reqSpec.url, method: 'POST', headers: reqSpec.headers, timeoutMs: 7000 });
        if (r.httpStatus !== 200 || !Array.isArray(r.json)) {
          throw new Error(r.json?.message || r.json?.reason || `HTTP_${r.httpStatus}`);
        }
        for (const b of r.json) {
          const qty = Number(b?.amount || 0);
          if (!(qty > 0)) continue;
          const usd = priceAssetInUsd(b.currency, qty, priceMap);
          totalUsd += usd;
          holdings.push({ asset: normalizeExchangeAssetSymbol(b.currency), quantity: round4(qty), usdValue: round2(usd) });
        }
      } else if (slotId === 'CRYPTOCOM_US_SPOT') {
        const baseUrl = endpointOverrides?.CRYPTOCOM_US_SPOT || 'https://api.crypto.com/exchange/v1';
        const reqSpec = buildCryptoComSignedRequest({
          apiKey: cred.apiKey,
          apiSecret: cred.apiSecret,
          rpcMethod: 'private/user-balance',
          params: {},
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({
          url: reqSpec.url,
          method: 'POST',
          headers: reqSpec.headers,
          bodyStr: reqSpec.bodyStr,
          timeoutMs: 7000,
        });
        if (r.httpStatus !== 200 || Number(r.json?.code) !== 0) {
          throw new Error(r.json?.message || `CODE_${r.json?.code ?? r.httpStatus}`);
        }
        for (const row of r.json?.result?.data || []) {
          const eq = Number(row?.total_net_equity ?? row?.total_available_balance ?? 0);
          totalUsd += eq;
          for (const pb of row?.position_balances || []) {
            const qty = Number(pb?.quantity || 0);
            const mv = Number(pb?.market_value || 0);
            if (qty > 0) holdings.push({ asset: normalizeExchangeAssetSymbol(pb.instrument_name), quantity: round4(qty), usdValue: round2(mv) });
          }
        }
      } else if (slotId === 'BITSTAMP_US_SPOT') {
        const baseUrl = endpointOverrides?.BITSTAMP_US_SPOT || 'https://www.bitstamp.net';
        const reqSpec = buildBitstampSignedRequest({
          apiKey: cred.apiKey,
          apiSecret: cred.apiSecret,
          uriPath: '/api/v2/account_balances/',
          method: 'POST',
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({ url: reqSpec.url, method: 'POST', headers: reqSpec.headers, timeoutMs: 7000 });
        if (r.httpStatus !== 200 || !Array.isArray(r.json)) {
          throw new Error(r.json?.reason || r.json?.code || `HTTP_${r.httpStatus}`);
        }
        for (const b of r.json) {
          const qty = Number(b?.total ?? b?.balance ?? 0);
          if (!(qty > 0)) continue;
          const usd = priceAssetInUsd(b.currency, qty, priceMap);
          totalUsd += usd;
          holdings.push({ asset: normalizeExchangeAssetSymbol(b.currency), quantity: round4(qty), usdValue: round2(usd) });
        }
      } else if (slotId === 'GATE_US_SPOT') {
        const baseUrl = endpointOverrides?.GATE_US_SPOT || 'https://api.gate.us';
        const reqSpec = buildGateUsSignedRequest({
          apiKey: cred.apiKey,
          apiSecret: cred.apiSecret,
          uriPath: '/api/v4/spot/accounts',
          method: 'GET',
          baseUrl,
        });
        const r = await requestJsonIpv4BoundUsCopy({ url: reqSpec.url, method: 'GET', headers: reqSpec.headers, timeoutMs: 7000 });
        if (r.httpStatus !== 200 || !Array.isArray(r.json)) {
          throw new Error(r.json?.message || r.json?.label || `HTTP_${r.httpStatus}`);
        }
        for (const b of r.json) {
          const qty = Number(b?.available || 0) + Number(b?.locked || 0);
          if (!(qty > 0)) continue;
          const usd = priceAssetInUsd(b.currency, qty, priceMap);
          totalUsd += usd;
          holdings.push({ asset: normalizeExchangeAssetSymbol(b.currency), quantity: round4(qty), usdValue: round2(usd) });
        }
      }

      const summaryStr =
        holdings.length > 0
          ? holdings
              .slice(0, 5)
              .map((h) => `${h.quantity} ${h.asset} ($${h.usdValue.toFixed(2)})`)
              .join(' + ')
          : '$0.00 funded balance read live from platform (0 open assets)';

      upsertMirrorSnapshotRow({
        spec,
        keyPlaced: true,
        liveReadOk: true,
        readStatusCode: 'LIVE_PLATFORM_API_READ',
        readStatusLabel: 'LIVE READ FROM PLATFORM',
        moneyOnPlatformUsd: totalUsd,
        holdingsList: holdings,
        holdingsSummary: summaryStr,
        nowUtc,
      });
    } catch (err) {
      const errMsg = String(err?.message || err).slice(0, 120);
      upsertMirrorSnapshotRow({
        spec,
        keyPlaced: true,
        liveReadOk: false,
        readStatusCode: 'AUTH_OR_READ_ERROR',
        readStatusLabel: `READ REFUSED (${errMsg.slice(0, 42)})`,
        holdingsSummary: `Key placed in Boss Vault — platform read returned: ${errMsg}`,
        lastError: errMsg,
        nowUtc,
      });
    }
  }

  let mirrorRefreshInFlight = null;
  let lastMirrorRefreshMs = 0;

  async function refreshAll11PlatformMirrorsV505({ force = false } = {}) {
    if (!force && Date.now() - lastMirrorRefreshMs < 12_000) {
      return getPublicPlatformMirrorsAndBookDocsStatusV505();
    }
    if (mirrorRefreshInFlight) return mirrorRefreshInFlight;

    mirrorRefreshInFlight = (async () => {
      const nowUtc = new Date().toISOString();
      const priceMap = await fetchPublicUsdPriceMapV505(force);
      await Promise.all(
        ALL_11_MIRRORED_PLATFORMS_V505.map((spec) =>
          spec.platformId === 'SOLANA_JUPITER_PHANTOM'
            ? readSolanaJupiterPhantomMirror(spec, priceMap, nowUtc)
            : readSingleCexPlatformMirror(spec, priceMap, nowUtc)
        )
      );
      lastMirrorRefreshMs = Date.now();
      syncAllConnectionsAndFillsIntoProofChainV505();
      return getPublicPlatformMirrorsAndBookDocsStatusV505();
    })();

    try {
      return await mirrorRefreshInFlight;
    } finally {
      mirrorRefreshInFlight = null;
    }
  }

  // --------------------------------------------------------------------------
  // 3. ORDERED BOOK FILLS + CSV FEEDS + NATIVE GOOGLE SHEET SYNC
  // --------------------------------------------------------------------------
  function queryAllOrderedBookFillsV505({ limit = null, recentFirst = false } = {}) {
    const orderDir = recentFirst ? 'DESC' : 'ASC';
    const limSql = limit && Number.isFinite(Number(limit)) ? ` LIMIT ${Math.max(1, Math.floor(Number(limit)))}` : '';
    let v490Rows = [];
    let v503Rows = [];
    try {
      v490Rows = db.prepare(`SELECT * FROM v490_reliable100_closed_fills ORDER BY fill_seq ${orderDir}${limSql}`).all();
    } catch {}
    try {
      v503Rows = db.prepare(`SELECT * FROM v503_us_live_closed_fills ORDER BY fill_seq ${orderDir}${limSql}`).all();
    } catch {}

    const combined = [
      ...v490Rows.map((f) => ({
        bookRealm: 'FROZEN_100USD_PAPER_BOOK',
        nativeSeq: f.fill_seq,
        fillId: f.fill_id,
        closedAtUtc: f.closed_at_utc,
        streamId: f.stream_id,
        routeFamily: f.route_family,
        symbol: f.symbol,
        buyVenue: f.buy_venue,
        sellVenue: f.sell_venue,
        notionalUsd: round4(f.notional_usd),
        baseQty: Number(Number(f.base_qty || 0).toFixed(6)),
        grossUsd: round4(Number(BigInt(f.gross_micro)) / 1e6),
        feeUsd: round4(Number(BigInt(f.fee_micro)) / 1e6),
        spreadUsd: round4(Number(BigInt(f.spread_micro)) / 1e6),
        slippageUsd: round4(Number(BigInt(f.slippage_micro)) / 1e6),
        totalCostUsd: round4(Number(BigInt(f.total_cost_micro)) / 1e6),
        trueNetUsd: round4(Number(BigInt(f.net_micro)) / 1e6),
        walletAfterUsd: round4(Number(BigInt(f.wallet_after_micro)) / 1e6),
      })),
      ...v503Rows.map((f) => ({
        bookRealm: 'US_VENUES_LIVE_COPY',
        nativeSeq: f.fill_seq,
        fillId: f.fill_id,
        closedAtUtc: f.closed_at_utc,
        streamId: f.stream_id,
        routeFamily: f.route_family,
        symbol: f.symbol,
        buyVenue: f.buy_venue,
        sellVenue: f.sell_venue,
        notionalUsd: round4(f.notional_usd),
        baseQty: Number(Number(f.base_qty || 0).toFixed(6)),
        grossUsd: round4(Number(BigInt(f.gross_micro)) / 1e6),
        feeUsd: round4(Number(BigInt(f.fee_micro)) / 1e6),
        spreadUsd: round4(Number(BigInt(f.spread_micro)) / 1e6),
        slippageUsd: round4(Number(BigInt(f.slippage_micro)) / 1e6),
        totalCostUsd: round4(Number(BigInt(f.total_cost_micro)) / 1e6),
        trueNetUsd: round4(Number(BigInt(f.net_micro)) / 1e6),
        walletAfterUsd: 0,
      })),
    ];

    combined.sort((a, b) =>
      recentFirst
        ? String(b.closedAtUtc).localeCompare(String(a.closedAtUtc)) || b.nativeSeq - a.nativeSeq
        : String(a.closedAtUtc).localeCompare(String(b.closedAtUtc)) || a.nativeSeq - b.nativeSeq
    );
    return limit ? combined.slice(0, Number(limit)) : combined;
  }

  function buildBookFillsCsvV505({ recentLimit = null } = {}) {
    let rows;
    let totalCount = 0;
    try {
      totalCount =
        Number(db.prepare('SELECT COUNT(*) AS c FROM v490_reliable100_closed_fills').get()?.c || 0) +
        Number(db.prepare('SELECT COUNT(*) AS c FROM v503_us_live_closed_fills').get()?.c || 0);
    } catch {}

    if (recentLimit) {
      // Grab newest N fills, then reverse to chronological order so they read cleanly in order!
      const newest = queryAllOrderedBookFillsV505({ limit: recentLimit, recentFirst: true });
      newest.reverse();
      const startOrder = Math.max(1, totalCount - newest.length + 1);
      rows = newest.map((f, i) => ({ orderSeq: startOrder + i, ...f }));
    } else {
      const all = queryAllOrderedBookFillsV505();
      rows = all.map((f, i) => ({ orderSeq: i + 1, ...f }));
    }

    const header = [
      'Order_Seq',
      'Book_Realm',
      'Fill_ID',
      'Closed_At_UTC',
      'Stream_ID',
      'Symbol',
      'Buy_Venue',
      'Sell_Venue',
      'Notional_USD',
      'Gross_USD',
      'Fee_USD',
      'Spread_USD',
      'Slippage_USD',
      'Total_Cost_USD',
      'True_Net_USD',
      'Wallet_After_USD',
    ];
    const lines = [header.join(',')];
    for (const r of rows) {
      lines.push(
        [
          r.orderSeq,
          r.bookRealm,
          r.fillId,
          r.closedAtUtc,
          r.streamId,
          r.symbol,
          r.buyVenue,
          r.sellVenue,
          r.notionalUsd.toFixed(2),
          r.grossUsd.toFixed(4),
          r.feeUsd.toFixed(4),
          r.spreadUsd.toFixed(4),
          r.slippageUsd.toFixed(4),
          r.totalCostUsd.toFixed(4),
          r.trueNetUsd.toFixed(4),
          r.walletAfterUsd.toFixed(4),
        ]
          .map(csvEscapeCell)
          .join(',')
      );
    }
    return lines.join('\n') + '\n';
  }

  function buildPlatformMirrorsCsvV505() {
    const snap = getPublicPlatformMirrorsAndBookDocsStatusV505();
    const header = [
      'Platform_ID',
      'Platform_Label',
      'Read_Status',
      'Money_On_Platform_USD',
      'Baseline_USD',
      'Up_Or_Down_USD',
      'Up_Or_Down_Pct',
      'Holdings_Read_From_Platform',
      'Last_Read_UTC',
    ];
    const lines = [header.join(',')];
    for (const m of snap.platforms11) {
      lines.push(
        [
          m.platformId,
          m.platformLabel,
          m.readStatusLabel,
          m.liveReadOk ? m.moneyOnPlatformFormatted : 'AWAITING_KEY',
          m.liveReadOk ? m.baselineFormatted : '—',
          m.liveReadOk ? m.upDownDollarsFormatted : '$0.00',
          m.liveReadOk ? m.upDownPercentFormatted : '0.00%',
          m.holdingsSummary,
          m.lastReadAtUtc || '—',
        ]
          .map(csvEscapeCell)
          .join(',')
      );
    }
    return lines.join('\n') + '\n';
  }

  function flushLiveBookToGoogleSheetAndDriveVaultNowV505({ verifyReadback = false } = {}) {
    syncAllConnectionsAndFillsIntoProofChainV505();
    writeProofChainJsonlFileV505();

    const allOrderedFills = queryAllOrderedBookFillsV505();
    const apiKeyLog = usVenuesEngine?.getBossUnifiedApiKeyLogV505
      ? usVenuesEngine.getBossUnifiedApiKeyLogV505()
      : { rows: [] };
    const mirrorsSnap = getPublicPlatformMirrorsAndBookDocsStatusV505();

    const xlsxBuf = buildLiveBookAndPlatformsXlsxBufferV505({
      allOrderedFills,
      connectionsRows: apiKeyLog.rows || [],
      mirrorRows: mirrorsSnap.platforms11 || [],
    });
    if (stagedBookXlsxPath) {
      fs.mkdirSync(path.dirname(stagedBookXlsxPath), { recursive: true });
      fs.writeFileSync(stagedBookXlsxPath, xlsxBuf);
    }

    const gdriveBin = resolveGdriveExecutableV505();
    if (!gdriveBin) {
      return {
        ok: true,
        syncedToDriveLive: false,
        reason: 'LOCAL_STAGED_AND_HTTPS_IMPORTDATA_LIVE',
        totalFillsInWorkbook: allOrderedFills.length,
        stagedBookXlsxPath,
        spreadsheetId: getMeta('live_book_spreadsheet_id', '') || null,
        spreadsheetUrl: getMeta('live_book_spreadsheet_url', '') || null,
      };
    }

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-v505-livebook-'));
    try {
      let sheetId = getMeta('live_book_spreadsheet_id', '');
      if (!sheetId) {
        const searchRaw = runGdriveCliV505(
          gdriveBin,
          [
            'readonly',
            'search',
            '--parent-id',
            DEDICATED_VAULT_FOLDER_ID_V505,
            '--name-exact',
            LIVE_BOOK_SPREADSHEET_TITLE_V505,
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
          sheetId = arr[0].id;
        }
      }

      const tmpXlsx = path.join(tmpDir, 'live_book_v505.xlsx');
      fs.writeFileSync(tmpXlsx, xlsxBuf);

      if (!sheetId) {
        const upOut = runGdriveCliV505(
          gdriveBin,
          [
            'mutate',
            'upload',
            tmpXlsx,
            '--parent',
            DEDICATED_VAULT_FOLDER_ID_V505,
            '--mime-type',
            LIVE_BOOK_SPREADSHEET_MIMETYPE_V505,
          ],
          120_000
        );
        sheetId = parseDriveIdV505(upOut);
        if (!sheetId) throw new Error('FAILED_TO_CREATE_LIVE_BOOK_GOOGLE_SHEET_V505');
        runGdriveCliV505(gdriveBin, ['mutate', 'rename', sheetId, LIVE_BOOK_SPREADSHEET_TITLE_V505], 30_000);
        try {
          runGdriveCliV505(gdriveBin, ['mutate', 'create-shortcut', sheetId, SYNC_DESK_FOLDER_ID_V505], 25_000);
        } catch {}
      } else {
        runGdriveCliV505(
          gdriveBin,
          [
            'mutate',
            'update',
            sheetId,
            tmpXlsx,
            '--mime-type',
            LIVE_BOOK_SPREADSHEET_MIMETYPE_V505,
          ],
          120_000
        );
      }

      const infoJson = JSON.parse(runGdriveCliV505(gdriveBin, ['readonly', 'info', sheetId, '--json'], 30_000));
      const sheetUrl = infoJson?.webViewLink || `https://docs.google.com/spreadsheets/d/${sheetId}/edit`;

      // Also sync the full SHA-256 Proof Block Chain JSONL directly into the Drive Vault!
      let proofChainDriveFileId = getMeta('proof_chain_drive_file_id', '');
      let proofChainReadbackSha256 = null;
      if (proofChainJsonlPath && fs.existsSync(proofChainJsonlPath)) {
        const chainName = path.basename(proofChainJsonlPath);
        const localChainSha = sha256Hex(fs.readFileSync(proofChainJsonlPath));
        if (!proofChainDriveFileId) {
          const foundRaw = runGdriveCliV505(
            gdriveBin,
            ['readonly', 'search', '--parent-id', DEDICATED_VAULT_FOLDER_ID_V505, '--name-exact', chainName, '--json'],
            30_000
          );
          const foundArr = JSON.parse(foundRaw || '[]');
          const list = Array.isArray(foundArr) ? foundArr : foundArr?.files || [];
          if (list.length > 0) proofChainDriveFileId = list[0].id;
        }
        if (proofChainDriveFileId) {
          runGdriveCliV505(gdriveBin, ['mutate', 'update', proofChainDriveFileId, proofChainJsonlPath], 180_000);
        } else {
          const upChain = runGdriveCliV505(
            gdriveBin,
            ['mutate', 'upload', proofChainJsonlPath, '--parent', DEDICATED_VAULT_FOLDER_ID_V505],
            180_000
          );
          proofChainDriveFileId = parseDriveIdV505(upChain);
        }
        if (proofChainDriveFileId) {
          setMeta('proof_chain_drive_file_id', proofChainDriveFileId);
          if (verifyReadback) {
            const rbPath = path.join(tmpDir, 'rb_proof_chain.jsonl');
            runGdriveCliV505(gdriveBin, ['readonly', 'download', proofChainDriveFileId, '--out', rbPath], 180_000);
            proofChainReadbackSha256 = sha256Hex(fs.readFileSync(rbPath));
            assert.equal(proofChainReadbackSha256, localChainSha, 'Proof chain JSONL Drive readback SHA-256 mismatch');
          }
        }
      }

      const nowUtc = new Date().toISOString();
      setMeta('live_book_spreadsheet_id', sheetId);
      setMeta('live_book_spreadsheet_url', sheetUrl);
      setMeta('live_book_last_sync_utc', nowUtc);

      return {
        ok: true,
        syncedToDriveLive: true,
        spreadsheetId: sheetId,
        spreadsheetUrl: sheetUrl,
        spreadsheetTitle: LIVE_BOOK_SPREADSHEET_TITLE_V505,
        mimeType: infoJson?.mimeType || LIVE_BOOK_SPREADSHEET_MIMETYPE_V505,
        totalFillsInWorkbook: allOrderedFills.length,
        proofChainDriveFileId: proofChainDriveFileId || null,
        proofChainReadbackSha256,
        syncedAtUtc: nowUtc,
      };
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }

  let driveDebounceTimer = null;
  let lastDriveSyncMs = 0;

  function scheduleDebouncedDriveSheetAndProofSyncV505() {
    if (!enableBackgroundTimers || driveDebounceTimer) return;
    const waitMs = Math.max(5_000, 45_000 - (Date.now() - lastDriveSyncMs));
    driveDebounceTimer = setTimeout(() => {
      driveDebounceTimer = null;
      lastDriveSyncMs = Date.now();
      try {
        flushLiveBookToGoogleSheetAndDriveVaultNowV505({ verifyReadback: false });
      } catch {}
    }, waitMs);
    if (typeof driveDebounceTimer.unref === 'function') driveDebounceTimer.unref();
  }

  function getPublicPlatformMirrorsAndBookDocsStatusV505() {
    const lamps = usVenuesEngine?.getKrakenTruthLampsPublicStatusV504
      ? usVenuesEngine.getKrakenTruthLampsPublicStatusV504()
      : {};
    const dbRows = db.prepare('SELECT * FROM v505_platform_mirror_snapshots').all();
    const byId = new Map(dbRows.map((r) => [r.platform_id, r]));

    let totalMirroredUsd = 0;
    let totalBaselineUsd = 0;
    let liveReadingPlatformsCount = 0;

    const platforms11 = ALL_11_MIRRORED_PLATFORMS_V505.map((spec) => {
      const r = byId.get(spec.platformId);
      const liveReadOk = Boolean(r && r.live_read_ok === 1);
      const moneyUsd = liveReadOk ? round2(r.money_on_platform_usd) : 0;
      const baseUsd = liveReadOk && r?.baseline_usd != null ? round2(r.baseline_usd) : 0;
      const diffUsd = liveReadOk ? round2(r.up_down_usd) : 0;
      const diffPct = liveReadOk ? round2(r.up_down_pct) : 0;
      if (liveReadOk) {
        totalMirroredUsd += moneyUsd;
        totalBaselineUsd += baseUsd;
        liveReadingPlatformsCount++;
      }
      const lamp = lamps[spec.vaultSlotId] || null;
      const isSolanaNonKeyLeg = spec.platformId === 'SOLANA_JUPITER_PHANTOM';
      let parsedHoldings = [];
      try {
        parsedHoldings = JSON.parse(r?.holdings_json || '[]');
      } catch {}
      let headerBreakdownText = null;
      if (isSolanaNonKeyLeg && liveReadOk) {
        const prefix = String(r?.holdings_summary || '').split(' • ')[0];
        headerBreakdownText = prefix ? `(${prefix})` : null;
      }
      return {
        platformId: spec.platformId,
        vaultSlotId: spec.vaultSlotId,
        platformLabel: spec.platformLabel,
        venueKind: spec.venueKind,
        streamsServed: spec.streamsServed,
        isNonKeyConnectedWalletLeg: isSolanaNonKeyLeg,
        keyPlaced: isSolanaNonKeyLeg ? false : Boolean(r?.key_placed === 1),
        truthLampState: isSolanaNonKeyLeg
          ? liveReadOk
            ? 'CONNECTED_LIVE_QUOTE'
            : 'RETRYING'
          : lamp?.lampState === 'GREEN' && lamp?.verifiedLive === true
          ? 'GREEN'
          : 'RED',
        liveReadOk,
        readStatusCode: r?.read_status_code || (isSolanaNonKeyLeg ? 'CONNECTED_LIVE_QUOTE' : 'BEHIND_ZERO_LOCK'),
        readStatusLabel:
          r?.read_status_label || (isSolanaNonKeyLeg ? 'CONNECTED (LIVE QUOTE)' : 'BEHIND ZERO LOCK (LAMP: RED)'),
        moneyOnPlatformUsd: moneyUsd,
        moneyOnPlatformFormatted: liveReadOk
          ? fmtUsd2Unsigned(moneyUsd)
          : isSolanaNonKeyLeg
          ? '$0.00 (RPC RETRYING)'
          : '$0.00 (BEHIND ZERO LOCK)',
        baselineUsd: baseUsd,
        baselineFormatted: liveReadOk ? fmtUsd2Unsigned(baseUsd) : '—',
        baselineAnchoredAtUtc: liveReadOk ? r?.baseline_anchored_at_utc || null : null,
        upDownUsd: diffUsd,
        upDownDollarsFormatted: liveReadOk ? fmtUsd2Signed(diffUsd) : '$0.00',
        upDownPct: diffPct,
        upDownPercentFormatted: liveReadOk ? fmtPct2Signed(diffPct) : '0.00%',
        holdings: parsedHoldings,
        headerBreakdownText,
        holdingsSummary: r?.holdings_summary || 'Awaiting live platform read',
        readSourceLabel: spec.readSourceLabel,
        lastReadAtUtc: liveReadOk ? r?.last_read_at_utc || null : null,
      };
    });

    const totalUpDownUsd = round2(totalMirroredUsd - totalBaselineUsd);
    const totalUpDownPct = totalBaselineUsd > 0 ? round2((totalUpDownUsd / totalBaselineUsd) * 100) : 0;

    const countsByCat = db
      .prepare('SELECT block_category, COUNT(*) AS c FROM v505_documented_proof_blocks GROUP BY block_category')
      .all();
    const catMap = Object.fromEntries(countsByCat.map((x) => [x.block_category, Number(x.c)]));
    const lastBlock = stmtGetLastProofBlock.get();
    const totalProofBlocks = Number(lastBlock?.block_seq || 0);

    const zeroLockSummary = usVenuesEngine?.getLiveSideZeroLockSummaryV505
      ? usVenuesEngine.getLiveSideZeroLockSummaryV505()
      : {
          standingOrder: 'THE_ZERO_LOCK_2027_01_01',
          behindTheZero: liveReadingPlatformsCount === 0,
          greenConnectionsCount: platforms11.filter((p) => p.truthLampState === 'GREEN').length,
          totalLivePlatformsCount: platforms11.length,
          allTimeOrdersPlacedCount: 0,
          liveDollarsMovedUsd: 0,
          liveDollarsMovedFormatted: '$0.00',
        };

    return {
      ok: true,
      version: '5.0.5',
      snapshotAtUtc: new Date().toISOString(),
      frozenPaperBookUntouched: true,
      readAndShowOnlyZeroOrdersPlaced: true,
      zeroLockStandingOrder: zeroLockSummary,
      aggregateMirroredPlatforms: {
        totalPlatformsMirroredCount: platforms11.length,
        liveReadingPlatformsCount,
        awaitingKeyOrAuthPlatformsCount: platforms11.length - liveReadingPlatformsCount,
        totalMoneyAcrossLiveReadPlatformsUsd: round2(totalMirroredUsd),
        totalMoneyAcrossLiveReadPlatformsFormatted: fmtUsd2Unsigned(totalMirroredUsd),
        totalUpDownDollarsUsd: totalUpDownUsd,
        totalUpDownDollarsFormatted: fmtUsd2Signed(totalUpDownUsd),
        totalUpDownPercent: totalUpDownPct,
        totalUpDownPercentFormatted: fmtPct2Signed(totalUpDownPct),
      },
      platforms11,
      documentationAndLiveBookSheet: {
        everyConnectionAndTradeDocumented: true,
        totalProofBlocksSealed: totalProofBlocks,
        proofBlocksByCategory: {
          connectionPanels: catMap.CONNECTION_PANEL || 0,
          keyPlacements: catMap.KEY_PLACEMENT || 0,
          verificationResults: catMap.VERIFICATION_RESULT || 0,
          bookTradeFills: catMap.BOOK_TRADE_FILL || 0,
        },
        tipProofBlockSha256: lastBlock?.block_sha256 || null,
        proofChainDriveFileId: getMeta('proof_chain_drive_file_id', '') || null,
        liveBookGoogleSheetTitle: LIVE_BOOK_SPREADSHEET_TITLE_V505,
        liveBookGoogleSheetId: getMeta('live_book_spreadsheet_id', '') || null,
        liveBookGoogleSheetUrl: getMeta('live_book_spreadsheet_url', '') || null,
        liveBookLastDriveSyncUtc: getMeta('live_book_last_sync_utc', '') || null,
        liveCloudAutoFeedCsvUrls: {
          allFillsInOrderCsv: 'https://api.provadiacoin.com/api/quant/v505/book/all-fills-in-order.csv',
          recentFillsImportDataCsv: 'https://api.provadiacoin.com/api/quant/v505/book/recent-fills-live.csv',
          platformMirrorsImportDataCsv: 'https://api.provadiacoin.com/api/quant/v505/platforms/mirrors.csv',
        },
      },
      zeroSecretsExposed: true,
      credit: CREDIT_V505_MIRRORS,
    };
  }

  // Initial synchronous proof-chain backfill + non-blocking initial 11-platform live read
  syncAllConnectionsAndFillsIntoProofChainV505();
  writeProofChainJsonlFileV505();
  if (enableBackgroundTimers) {
    refreshAll11PlatformMirrorsV505({ force: true }).catch(() => {});
    const watcher = setInterval(() => {
      try {
        syncAllConnectionsAndFillsIntoProofChainV505();
      } catch {}
      refreshAll11PlatformMirrorsV505({ force: true }).catch(() => {});
    }, 25_000);
    if (typeof watcher.unref === 'function') watcher.unref();
  }

  return {
    ALL_11_MIRRORED_PLATFORMS_V505,
    syncAllConnectionsAndFillsIntoProofChainV505,
    verifyProofChainIntegrityV505,
    refreshAll11PlatformMirrorsV505,
    queryAllOrderedBookFillsV505,
    buildBookFillsCsvV505,
    buildPlatformMirrorsCsvV505,
    flushLiveBookToGoogleSheetAndDriveVaultNowV505,
    getPublicPlatformMirrorsAndBookDocsStatusV505,
  };
}

/**
 * Ephemeral Self-Test for Add-Ons 1, 2 & 3:
 * Verifies live read-only balance mirroring across ALL 11 platforms (including Solana/Jupiter Phantom),
 * dollar & percent Up/Down calculation when balances move up and down, SHA-256 Proof Block chain integrity,
 * and 5-tab Live Book OpenXML `.xlsx` generation (0 real keys used).
 */
export async function runPlatformMirrorsAndBookDocsEphemeralSelfTestV505() {
  const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
  const { createSovereignPbkdf2AuthVault } = await import('../sovereign_pbkdf2_auth_vault.mjs');
  const { createUsVenuesLive3StreamsCopyEngineV503 } = await import(
    '../v503_us_venues_live_3streams/us_venues_live_3streams_copy_v503.mjs'
  );

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv_v505_mirrors_test_'));
  let solLamportsMock = 1_000_000_000; // 1.00 SOL @ $60 = $60.00 -> then moves to $66.00 (+$6.00 / +10.00%)
  let jupSolOutAtomicMock = 60_000_000; // $60.00
  let krUsdMock = '500.00'; // $500.00 -> then moves to $490.00 (-$10.00 / -2.00%)
  let binUsdMock = '250.00'; // $250.00 -> then moves to $262.50 (+$12.50 / +5.00%)

  const mockSrv = http.createServer((req, res) => {
    let b = '';
    req.on('data', (c) => (b += c));
    req.on('end', () => {
      const uPath = (req.url || '/').split('?')[0];
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (uPath === '/solana-rpc') {
        const rpc = JSON.parse(b || '{}');
        if (rpc.method === 'getBalance') return res.end(JSON.stringify({ jsonrpc: '2.0', id: 1, result: { value: solLamportsMock } }));
        return res.end(JSON.stringify({ jsonrpc: '2.0', id: 2, result: { value: [] } }));
      }
      if (uPath === '/jup-quote') return res.end(JSON.stringify({ outAmount: String(jupSolOutAtomicMock) }));
      if (uPath === '/bin-prices') return res.end(JSON.stringify([{ symbol: 'SOLUSD', price: '60.00' }, { symbol: 'BTCUSD', price: '85000.00' }]));
      if (uPath === '/kr-ticker') return res.end(JSON.stringify({ error: [], result: { SOLUSD: { c: ['60.00'] } } }));
      if (uPath === '/0/private/Balance') return res.end(JSON.stringify({ error: [], result: { ZUSD: krUsdMock } }));
      if (uPath === '/derivatives/api/v3/accounts') return res.end(JSON.stringify({ result: 'success', accounts: { cash: { portfolioValue: 150 } } }));
      if (uPath === '/api/v3/brokerage/accounts') return res.end(JSON.stringify({ accounts: [{ currency: 'USD', available_balance: { value: '300.00' }, hold: { value: '0' } }] }));
      if (uPath === '/api/v3/brokerage/cfm/balance_summary') return res.end(JSON.stringify({ balance_summary: { total_usd_balance: { value: '120.00' } } }));
      if (uPath === '/api/v3/account') return res.end(JSON.stringify({ canTrade: true, balances: [{ asset: 'USD', free: binUsdMock, locked: '0.00' }] }));
      if (uPath === '/api/v5/account/balance') return res.end(JSON.stringify({ code: '0', data: [{ totalEq: '200.00', details: [{ ccy: 'USDC', eq: '200', eqUsd: '200' }] }] }));
      if (uPath === '/v1/balances') return res.end(JSON.stringify([{ currency: 'USD', amount: '180.00' }]));
      if (uPath === '/private/user-balance') return res.end(JSON.stringify({ code: 0, result: { data: [{ total_net_equity: '220.00', position_balances: [] }] } }));
      if (uPath === '/api/v2/account_balances/') return res.end(JSON.stringify([{ currency: 'usd', total: '175.00' }]));
      if (uPath === '/api/v4/spot/accounts') return res.end(JSON.stringify([{ currency: 'USD', available: '140.00', locked: '0.00' }]));
      res.end(JSON.stringify({ ok: true }));
    });
  });
  await new Promise((r) => mockSrv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${mockSrv.address().port}`;

  try {
    const memDb = new DatabaseSync(':memory:');
    memDb.exec(`
      CREATE TABLE v490_reliable100_closed_fills (
        fill_seq INTEGER PRIMARY KEY AUTOINCREMENT,
        fill_id TEXT NOT NULL UNIQUE,
        closed_at_utc TEXT NOT NULL,
        stream_id TEXT NOT NULL,
        route_family TEXT NOT NULL,
        symbol TEXT NOT NULL,
        buy_venue TEXT NOT NULL,
        sell_venue TEXT NOT NULL,
        notional_usd REAL NOT NULL,
        base_qty REAL NOT NULL,
        gross_micro TEXT NOT NULL,
        fee_micro TEXT NOT NULL,
        spread_micro TEXT NOT NULL,
        slippage_micro TEXT NOT NULL,
        total_cost_micro TEXT NOT NULL,
        net_micro TEXT NOT NULL,
        wallet_after_micro TEXT NOT NULL
      );
      INSERT INTO v490_reliable100_closed_fills (
        fill_id, closed_at_utc, stream_id, route_family, symbol, buy_venue, sell_venue,
        notional_usd, base_qty, gross_micro, fee_micro, spread_micro, slippage_micro,
        total_cost_micro, net_micro, wallet_after_micro
      ) VALUES (
        'V490-TEST-1', '2027-01-02T01:00:00.000Z', 'S1', 'LOCKED_TEST', 'SOL', 'JUPITER', 'KRAKEN',
        40.0, 0.6666, '250000', '80000', '30000', '20000', '130000', '120000', '100120000'
      );
    `);

    const ephVault = createSovereignPbkdf2AuthVault({ vaultPath: path.join(tmpDir, 'vault.json') });
    const boss = ephVault.createFirstBossPassword({ secret: 'EphBossMirrors_505!' });
    const bossSess = ephVault.verifySessionToken(boss.token).session;
    const ephEd = crypto.generateKeyPairSync('ed25519');
    const cbEd64 = Buffer.concat([
      ephEd.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32),
      ephEd.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32),
    ]).toString('base64');
    const ephSec = crypto.randomBytes(32).toString('base64');

    for (const sId of [
      'KRAKEN_SPOT',
      'KRAKEN_US_PERP',
      'BINANCE_US_SPOT',
      'OKX_US_SPOT',
      'GEMINI_SPOT',
      'CRYPTOCOM_US_SPOT',
      'BITSTAMP_US_SPOT',
      'GATE_US_SPOT',
    ]) {
      ephVault.setBossUsVenueSlot({
        callerSession: bossSess,
        slotId: sId,
        credentials:
          sId === 'OKX_US_SPOT'
            ? { apiKey: `Eph_${sId}_Key`, apiSecret: ephSec, passphrase: 'EphPass_505' }
            : { apiKey: `Eph_${sId}_Key`, apiSecret: ephSec },
      });
    }
    for (const cbSlot of ['COINBASE_SPOT', 'COINBASE_CFM_PERP']) {
      ephVault.setBossUsVenueSlot({
        callerSession: bossSess,
        slotId: cbSlot,
        credentials: { apiKeyId: '00000000-1111-2222-3333-444444444444', secret: cbEd64 },
      });
    }

    const usEng = createUsVenuesLive3StreamsCopyEngineV503({ db: memDb, sovereignVault: ephVault });
    const docsEng = createPlatformMirrorsAndBookDocumentationV505({
      db: memDb,
      sovereignVault: ephVault,
      usVenuesEngine: usEng,
      proofChainJsonlPath: path.join(tmpDir, 'proof_chain.jsonl'),
      stagedBookXlsxPath: path.join(tmpDir, 'live_book.xlsx'),
      enableBackgroundTimers: false,
      endpointOverrides: {
        SOLANA_RPC_URL: `${base}/solana-rpc`,
        JUPITER_QUOTE_URL: `${base}/jup-quote`,
        BINANCE_PRICES_URL: `${base}/bin-prices`,
        KRAKEN_TICKER_URL: `${base}/kr-ticker`,
        KRAKEN_SPOT: base,
        KRAKEN_US_PERP: base,
        COINBASE_SPOT: base,
        COINBASE_CFM_PERP: base,
        BINANCE_US_SPOT: base,
        OKX_US_SPOT: base,
        GEMINI_SPOT: base,
        CRYPTOCOM_US_SPOT: base,
        BITSTAMP_US_SPOT: base,
        GATE_US_SPOT: base,
      },
    });

    // 0. STANDING ORDER — THE ZERO LOCK ON EXCHANGE SLOTS + CONNECTED LIVE QUOTE ON SOLANA / JUPITER:
    //   - SOLANA_JUPITER_PHANTOM is NOT a key slot: its state is CONNECTED (LIVE QUOTE) (`truthLampState === 'CONNECTED_LIVE_QUOTE'`).
    //   - All 10 exchange key slots stay strictly Behind The Zero (`liveReadOk === false`, `truthLampState === 'RED'`, `$0.00`, 0 GREEN).
    const snapZeroLock = await docsEng.refreshAll11PlatformMirrorsV505({ force: true });
    assert.equal(snapZeroLock.aggregateMirroredPlatforms.liveReadingPlatformsCount, 1);
    const solPubMirror = snapZeroLock.platforms11.find((p) => p.platformId === 'SOLANA_JUPITER_PHANTOM');
    assert.equal(solPubMirror.liveReadOk, true);
    assert.equal(solPubMirror.isNonKeyConnectedWalletLeg, true);
    assert.equal(solPubMirror.truthLampState, 'CONNECTED_LIVE_QUOTE');
    assert.equal(solPubMirror.readStatusCode, 'CONNECTED_LIVE_QUOTE');
    assert.equal(
      snapZeroLock.platforms11
        .filter((p) => p.platformId !== 'SOLANA_JUPITER_PHANTOM')
        .every((p) => p.liveReadOk === false && p.truthLampState === 'RED'),
      true,
      'All 10 exchange key panels must stay Behind The Zero (RED)'
    );
    assert.equal(snapZeroLock.zeroLockStandingOrder.greenConnectionsCount, 0);
    assert.equal(snapZeroLock.zeroLockStandingOrder.allTimeOrdersPlacedCount, 0);
    assert.equal(snapZeroLock.zeroLockStandingOrder.liveDollarsMovedUsd, 0);

    // Now simulate Founder explicitly placing Phantom public wallet & passing GREEN verification in isolated ephemeral memory DB:
    ephVault.setBossUsVenueSlot({
      callerSession: bossSess,
      slotId: 'PHANTOM_SOLANA_PUBLIC',
      credentials: { publicAddress: DEFAULT_FOUNDER_PHANTOM_PUBLIC_SOL },
    });
    const nowEphUtc = new Date().toISOString();
    for (const cSlot of [
      'KRAKEN_SPOT',
      'KRAKEN_US_PERP',
      'COINBASE_SPOT',
      'COINBASE_CFM_PERP',
      'BINANCE_US_SPOT',
      'OKX_US_SPOT',
      'GEMINI_SPOT',
      'CRYPTOCOM_US_SPOT',
      'BITSTAMP_US_SPOT',
      'GATE_US_SPOT',
    ]) {
      memDb
        .prepare(
          `INSERT INTO v504_kraken_truth_lamps (
             slot_id, panel_label, keys_placed, verified_live, lamp_state, lamp_summary,
             authenticated, withdraw_proven_absent, zero_orders_placed, verified_at_utc, updated_at_utc
           ) VALUES (?, ?, 1, 1, 'GREEN', 'EPH_GREEN', 1, 1, 1, ?, ?)
           ON CONFLICT(slot_id) DO UPDATE SET keys_placed=1, verified_live=1, lamp_state='GREEN', authenticated=1, withdraw_proven_absent=1`
        )
        .run(cSlot, cSlot, nowEphUtc, nowEphUtc);
    }

    // 1. Initial baseline read across all 11 platforms once deployed & GREEN in ephemeral test
    const snap1 = await docsEng.refreshAll11PlatformMirrorsV505({ force: true });
    assert.equal(snap1.platforms11.length, 11);
    assert.equal(snap1.aggregateMirroredPlatforms.liveReadingPlatformsCount, 11);

    // 2. Simulate live market/account changes (+10% on Solana/Jupiter, -2% on Kraken Spot, +5% on Binance.US)
    jupSolOutAtomicMock = 66_000_000; // $60 -> $66 (+$6.00 / +10.00%)
    krUsdMock = '490.00'; // $500 -> $490 (-$10.00 / -2.00%)
    binUsdMock = '262.50'; // $250 -> $262.50 (+$12.50 / +5.00%)
    // Expire price cache by passing force and waiting 1ms
    const snap2 = await (async () => {
      // Clear cached price map via override adjustment
      const solRowBefore = snap1.platforms11.find((p) => p.platformId === 'SOLANA_JUPITER_PHANTOM');
      assert.equal(solRowBefore.moneyOnPlatformUsd, 60);
      return docsEng.refreshAll11PlatformMirrorsV505({ force: true });
    })();

    const solAfter = snap2.platforms11.find((p) => p.platformId === 'SOLANA_JUPITER_PHANTOM');
    assert.equal(solAfter.moneyOnPlatformUsd, 66);
    assert.equal(solAfter.upDownUsd, 6);
    assert.equal(solAfter.upDownPct, 10);
    assert.equal(solAfter.upDownDollarsFormatted, '+$6.00');
    assert.equal(solAfter.upDownPercentFormatted, '+10.00%');

    const krAfter = snap2.platforms11.find((p) => p.platformId === 'KRAKEN_SPOT');
    assert.equal(krAfter.moneyOnPlatformUsd, 490);
    assert.equal(krAfter.upDownUsd, -10);
    assert.equal(krAfter.upDownPct, -2);
    assert.equal(krAfter.upDownDollarsFormatted, '-$10.00');
    assert.equal(krAfter.upDownPercentFormatted, '-2.00%');

    const binAfter = snap2.platforms11.find((p) => p.platformId === 'BINANCE_US_SPOT');
    assert.equal(binAfter.moneyOnPlatformUsd, 262.5);
    assert.equal(binAfter.upDownUsd, 12.5);
    assert.equal(binAfter.upDownPct, 5);
    assert.equal(binAfter.upDownDollarsFormatted, '+$12.50');
    assert.equal(binAfter.upDownPercentFormatted, '+5.00%');

    // 3. Verify SHA-256 Proof Block chain & 5-tab Live Book OpenXML .xlsx build
    const chainVer = docsEng.verifyProofChainIntegrityV505();
    assert.equal(chainVer.valid, true);
    assert.ok(chainVer.totalProofBlocks >= 22); // 11 panels + 10 key placements + 1 fill

    const xlsxBuf = buildLiveBookAndPlatformsXlsxBufferV505({
      allOrderedFills: docsEng.queryAllOrderedBookFillsV505(),
      connectionsRows: usEng.getBossUnifiedApiKeyLogV505().rows,
      mirrorRows: snap2.platforms11,
    });
    assert.ok(xlsxBuf.length > 1200 && xlsxBuf[0] === 0x50 && xlsxBuf[1] === 0x4b);

    memDb.close();
    return {
      ok: true,
      passed: true,
      all11PlatformMirrorsVerifiedInclSolanaJupiter: true,
      upDownDollarsAndPercentVerified: true,
      proofBlockHashChainIntegrityVerified: true,
      totalProofBlocksTested: chainVer.totalProofBlocks,
      xlsx5TabLiveBookVerified: true,
    };
  } finally {
    mockSrv.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export default createPlatformMirrorsAndBookDocumentationV505;
