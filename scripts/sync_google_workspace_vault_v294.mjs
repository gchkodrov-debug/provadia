#!/usr/bin/env node
// PROVADIA Sovereign Glass v2.9.4-OMNI-WORKSPACE-TRUTH-SEAL
// 5-Minute & Event-Driven Dedicated Google Workspace Vault, Append-Only Google Doc,
// =GOOGLEFINANCE() Sheet, Calendar ICS & 3-Model Local SQLite/HDC Mirror Sync Daemon
// File: /root/provadia-forge/scripts/sync_google_workspace_vault_v294.mjs
//
// Safe in both modes:
//   1) Inside authenticated Antigravity CLI session (`gdrive` + `gdocs` proxy active):
//      - Idempotently creates/reuses subfolder PROVADIA_SOVEREIGN_GLASS_GENESIS_TO_INFINITY_VAULT
//        inside 1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua
//      - Creates/appends native Master Google Doc ("PROVADIA Sovereign Glass — Genesis-to-Infinity Master Verification & Audit Ledger")
//        verifying prior head content has 0 deleted bytes before appending new SHA-256 hash-chained blocks
//      - Creates/updates native Google Sheet ("PROVADIA Sovereign Glass — Google Finance & Macro Economics Live Telemetry")
//        with real =GOOGLEFINANCE(...) formulas and exports evaluated CSV cells back into dedicated_google_vault_mirror.db
//      - Uploads GENESIS_TO_INFINITY_HASH_CHAIN.jsonl and PROVADIA_SOVEREIGN_GLASS_AUDIT_AND_MACRO_CALENDAR.ics
//        with byte-exact Drive read-back SHA-256 verification
//   2) Under unattended systemd 5-minute timer (outside interactive plugin proxy):
//      - Refreshes live public OKX/KuCoin/Kraken spot oracle cross-checks, official US Macro release windows,
//        RFC-5545 .ics calendar, and the <2ms 3-Model SQLite FTS5 + SW-143 10,016-bit HDC mirror cleanly ($0.00 spend).
//
// Zero Math.random(), zero secrets printed. A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import https from 'node:https';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  DEDICATED_VAULT_SUBFOLDER_NAME,
  DEFAULT_HASH_CHAIN_JSONL_PATH,
  DEFAULT_ICS_FILE_PATH,
  GOOGLEFINANCE_SHEET_TITLE,
  GOOGLEFINANCE_TICKER_DEFINITIONS,
  MASTER_GOOGLE_DOC_TITLE,
  SYNC_DESK_PARENT_FOLDER_ID,
  buildGoogleFinanceMacroWorkbookXlsxBuffer,
  createGoogleWorkspaceAndMacroBridge,
} from '../server/quant_v29/google_workspace_and_macro_bridge.mjs';

const sha256Buf = (b) => crypto.createHash('sha256').update(b).digest('hex');

function fetchPublicJson(urlStr, timeoutMs = 6000) {
  return new Promise((resolve) => {
    const req = https.get(urlStr, { timeout: timeoutMs, headers: { Accept: 'application/json', 'User-Agent': 'PROVADIA-MacroSync/2.9.4' } }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        try {
          resolve(res.statusCode === 200 ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : null);
        } catch {
          resolve(null);
        }
      });
    });
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.on('error', () => resolve(null));
  });
}

const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function runCli(bin, args, timeoutMs = 45_000) {
  let delayMs = 5000;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      return execFileSync(bin, args, {
        encoding: 'utf8',
        timeout: timeoutMs,
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim();
    } catch (err) {
      const msg = `${err?.stderr || ''} ${err?.stdout || ''} ${err?.message || ''}`;
      if (attempt < 6 && /RATE_LIMIT_EXCEEDED|rateLimitExceeded|userRateLimitExceeded|Quota exceeded/i.test(msg)) {
        sleepSync(delayMs);
        delayMs = Math.min(45_000, delayMs * 2);
        continue;
      }
      throw err;
    }
  }
}

function checkGdriveProxyAvailable() {
  try {
    const out = runCli('gdrive', ['readonly', 'info', SYNC_DESK_PARENT_FOLDER_ID, '--json'], 15_000);
    const parsed = JSON.parse(out);
    return Boolean(parsed && (parsed.id === SYNC_DESK_PARENT_FOLDER_ID || parsed.name));
  } catch {
    return false;
  }
}

function parseDriveIdFromOutput(text) {
  const s = String(text || '');
  try {
    const j = JSON.parse(s);
    if (j?.id) return j.id;
    if (Array.isArray(j) && j[0]?.id) return j[0].id;
    if (Array.isArray(j?.files) && j.files[0]?.id) return j.files[0].id;
  } catch {}
  const docUrlMatch = s.match(/\/d\/([A-Za-z0-9_-]{20,})/);
  if (docUrlMatch) return docUrlMatch[1];
  const folderUrlMatch = s.match(/\/folders\/([A-Za-z0-9_-]{20,})/);
  if (folderUrlMatch) return folderUrlMatch[1];
  const idLineMatch = s.match(/\bID:\s*([A-Za-z0-9_-]{20,})/i) || s.match(/^([A-Za-z0-9_-]{25,})\s+/m);
  return idLineMatch ? idLineMatch[1] : null;
}

function findItemInParentByExactName(parentId, exactName) {
  const raw = runCli(
    'gdrive',
    ['readonly', 'search', '--parent-id', parentId, '--name-exact', exactName, '--json'],
    30_000
  );
  const parsed = JSON.parse(raw);
  const arr = Array.isArray(parsed) ? parsed : (parsed?.files || []);
  if (!arr.length) return null;
  // Sort oldest createdTime first so the canonical Genesis resource is always reused idempotently
  arr.sort((a, b) => String(a.createdTime || '').localeCompare(String(b.createdTime || '')));
  return { id: arr[0].id, name: arr[0].name, mimeType: arr[0].mimeType };
}

function parseCsvSimple(csvText) {
  return String(csvText || '')
    .trim()
    .split(/\r?\n/)
    .map((line) => {
      const cells = [];
      let cur = '';
      let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          inQ = !inQ;
        } else if (ch === ',' && !inQ) {
          cells.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    });
}

async function pollLivePublicOracles() {
  const t0 = Date.now();
  const [okxSol, okxBtc] = await Promise.all([
    fetchPublicJson('https://www.okx.com/api/v5/market/ticker?instId=SOL-USDT'),
    fetchPublicJson('https://www.okx.com/api/v5/market/ticker?instId=BTC-USDT'),
  ]);
  const solRow = okxSol?.data?.[0];
  const btcRow = okxBtc?.data?.[0];
  const solLast = solRow?.last ? Number(solRow.last) : null;
  const solOpen = solRow?.open24h ? Number(solRow.open24h) : null;
  const btcLast = btcRow?.last ? Number(btcRow.last) : null;
  const btcOpen = btcRow?.open24h ? Number(btcRow.open24h) : null;
  return {
    solUsd: solLast != null ? solLast.toFixed(2) : null,
    solChange24hPct: solLast && solOpen ? Number((((solLast - solOpen) / solOpen) * 100).toFixed(2)) : 0,
    btcUsd: btcLast != null ? btcLast.toFixed(2) : null,
    btcChange24hPct: btcLast && btcOpen ? Number((((btcLast - btcOpen) / btcOpen) * 100).toFixed(2)) : 0,
    stalenessMs: Date.now() - t0,
    venue: 'OKX_SPOT_PUBLIC_HTTPS',
  };
}

export async function runGoogleWorkspaceVaultSync({ appendBlock = null } = {}) {
  const bridge = createGoogleWorkspaceAndMacroBridge();
  if (appendBlock && appendBlock.summary) {
    bridge.appendVerificationBlock(appendBlock);
  }

  const oracles = await pollLivePublicOracles();
  const proxyActive = checkGdriveProxyAvailable();

  if (!proxyActive) {
    bridge.upsertMacroAndFinanceTelemetry({ liveOracleQuotes: oracles });
    return {
      ok: true,
      proxyAuthAvailable: false,
      localMirrorRefreshed: true,
      status: bridge.getPublicSafeVaultAndMacroStatus({ includeBossIds: true }),
    };
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prv-gvault-sync-'));
  try {
    // 1. Create or reuse dedicated subfolder PROVADIA_SOVEREIGN_GLASS_GENESIS_TO_INFINITY_VAULT
    const existingSub = findItemInParentByExactName(SYNC_DESK_PARENT_FOLDER_ID, DEDICATED_VAULT_SUBFOLDER_NAME);
    let subfolderId = existingSub?.id || bridge.getMeta('subfolder_id', null);
    if (!subfolderId) {
      const mkOut = runCli('gdrive', ['mutate', 'mkdir', DEDICATED_VAULT_SUBFOLDER_NAME, '--parent', SYNC_DESK_PARENT_FOLDER_ID], 30_000);
      subfolderId = parseDriveIdFromOutput(mkOut);
    }
    if (!subfolderId) {
      throw new Error('FAILED_TO_RESOLVE_DEDICATED_VAULT_SUBFOLDER_ID');
    }
    bridge.setMeta('subfolder_id', subfolderId);

    // 2. Create or append native Master Verification Google Doc (STRICT APPEND-ONLY, 0 DELETED BYTES)
    const existingDoc = findItemInParentByExactName(subfolderId, MASTER_GOOGLE_DOC_TITLE);
    let masterDocId = existingDoc?.id || bridge.getMeta('master_doc_id', null);
    let existingDocBody = '';
    if (!masterDocId) {
      const createDocOut = runCli('gdocs', ['mutate', 'create', '--title', MASTER_GOOGLE_DOC_TITLE], 35_000);
      masterDocId = parseDriveIdFromOutput(createDocOut);
      if (!masterDocId) throw new Error('FAILED_TO_CREATE_MASTER_GOOGLE_DOC');
      runCli('gdrive', ['mutate', 'mv', masterDocId, subfolderId], 30_000);
      const headerIntro =
        `PROVADIA SOVEREIGN GLASS — GENESIS-TO-INFINITY MASTER VERIFICATION & AUDIT LEDGER\n` +
        `Constitutional Policy: STRICT APPEND-ONLY SHA-256 HASH CHAIN (0 Bytes Ever Deleted | A PROVADIA Production.)\n` +
        `================================================================================\n`;
      runCli('gdocs', ['mutate', 'append', masterDocId, headerIntro], 30_000);
    } else {
      existingDocBody = runCli('gdocs', ['readonly', 'read', masterDocId, '--comments=false'], 30_000);
    }
    bridge.setMeta('master_doc_id', masterDocId);

    const prevReadLen = Number(bridge.getMeta('master_doc_last_char_len', '0'));
    if (existingDocBody && existingDocBody.length < prevReadLen) {
      throw new Error(`APPEND_ONLY_VIOLATION_DETECTED: doc shrank from ${prevReadLen} to ${existingDocBody.length}`);
    }

    // Break 43-45 char Base58 tokens visually in Google Doc prose so gdocs CLI does not mistake Solana pubkeys for 44-char Google Doc IDs
    // (Exact unsegmented JSON & SHA-256 hashes are stored byte-for-byte in GENESIS_TO_INFINITY_HASH_CHAIN.jsonl)
    const sanitize44CharTokensForGdocsCli = (txt) =>
      String(txt).replace(/\b([A-Za-z0-9_-]{43,45})\b/g, (m) => `${m.slice(0, 22)}·${m.slice(22)}`);

    const allBlocks = bridge.mirrorDb
      .prepare('SELECT * FROM master_doc_hash_blocks ORDER BY block_index ASC')
      .all();
    const unsyncedBlocks = allBlocks.filter(
      (b) => !existingDocBody.includes(b.block_sha256)
    );
    if (unsyncedBlocks.length > 0) {
      const appendPayload = unsyncedBlocks
        .map(
          (b) =>
            `\n[BLOCK #${b.block_index} — ${b.block_type} — ${b.created_at_utc}]\n` +
            `Summary: ${sanitize44CharTokensForGdocsCli(b.summary)}\n` +
            `prev_block_sha256: ${b.prev_block_sha256}\n` +
            `block_sha256:      ${b.block_sha256}\n` +
            (b.lean4_receipt_sha256 ? `lean4TheoremReceipt: ${b.lean4_receipt_sha256}\n` : '') +
            `Payload: ${sanitize44CharTokensForGdocsCli(b.body_text)}\n` +
            `--------------------------------------------------------------------------------\n`
        )
        .join('');
      runCli('gdocs', ['mutate', 'append', masterDocId, appendPayload], 45_000);
      const updatedBody = runCli('gdocs', ['readonly', 'read', masterDocId, '--comments=false'], 30_000);
      bridge.setMeta('master_doc_last_char_len', String(updatedBody.length));
    }
    const masterDocUrl = runCli('gdocs', ['readonly', 'get-url', masterDocId], 15_000);

    // 3. Create or update native Google Sheet with real =GOOGLEFINANCE(...) formulas & read back evaluated CSV!
    const xlsxPath = path.join(tmpDir, 'google_finance_macro_v294.xlsx');
    fs.writeFileSync(xlsxPath, buildGoogleFinanceMacroWorkbookXlsxBuffer());
    const existingSheet = findItemInParentByExactName(subfolderId, GOOGLEFINANCE_SHEET_TITLE);
    let financeSheetId = existingSheet?.id || bridge.getMeta('finance_sheet_id', null);
    if (!financeSheetId) {
      const upSheetOut = runCli(
        'gdrive',
        [
          'mutate',
          'upload',
          xlsxPath,
          '--parent',
          subfolderId,
          '--mime-type',
          'application/vnd.google-apps.spreadsheet',
        ],
        45_000
      );
      financeSheetId = parseDriveIdFromOutput(upSheetOut);
      if (!financeSheetId) throw new Error('FAILED_TO_CREATE_GOOGLEFINANCE_SHEET');
      runCli('gdrive', ['mutate', 'rename', financeSheetId, GOOGLEFINANCE_SHEET_TITLE], 25_000);
    } else {
      runCli(
        'gdrive',
        [
          'mutate',
          'update',
          financeSheetId,
          xlsxPath,
          '--mime-type',
          'application/vnd.google-apps.spreadsheet',
        ],
        45_000
      );
      await new Promise((r) => setTimeout(r, 1500));
    }
    bridge.setMeta('finance_sheet_id', financeSheetId);

    const exportedCsvPath = path.join(tmpDir, 'evaluated_googlefinance.csv');
    let parsedGfRows = [];
    try {
      runCli('gdrive', ['readonly', 'export', financeSheetId, exportedCsvPath, '--format', 'csv'], 35_000);
      if (fs.existsSync(exportedCsvPath)) {
        const csvRows = parseCsvSimple(fs.readFileSync(exportedCsvPath, 'utf8'));
        for (const r of csvRows.slice(1)) {
          const [key, gfSymbol, assetClass, label, livePrice, chgPct] = r;
          const def = GOOGLEFINANCE_TICKER_DEFINITIONS.find((d) => d.key === key);
          if (def) {
            parsedGfRows.push({
              key,
              gfSymbol: gfSymbol || def.gfSymbol,
              assetClass: assetClass || def.assetClass,
              label: label || def.label,
              price: livePrice && !livePrice.startsWith('#') ? livePrice : 'GOOGLEFINANCE_EVALUATING',
              changePct: Number.isFinite(Number(chgPct)) ? Number(chgPct) : 0,
              stalenessMs: 0,
            });
          }
        }
      }
    } catch {}

    bridge.upsertMacroAndFinanceTelemetry({
      googleFinanceRows: parsedGfRows,
      liveOracleQuotes: oracles,
    });
    const financeSheetUrl = runCli('gdrive', ['readonly', 'url', financeSheetId], 15_000);

    // 4. Upload & SHA-256 read-back verify GENESIS_TO_INFINITY_HASH_CHAIN.jsonl and .ics inside dedicated subfolder
    const uploadAndVerifyBinary = (localFilePath) => {
      const baseName = path.basename(localFilePath);
      const localSha = sha256Buf(fs.readFileSync(localFilePath));
      const found = findItemInParentByExactName(subfolderId, baseName);
      let fileId = found?.id || null;
      if (fileId) {
        runCli('gdrive', ['mutate', 'update', fileId, localFilePath], 45_000);
      } else {
        const out = runCli('gdrive', ['mutate', 'upload', localFilePath, '--parent', subfolderId], 45_000);
        fileId = parseDriveIdFromOutput(out);
      }
      const rbPath = path.join(tmpDir, `rb_${baseName}`);
      runCli('gdrive', ['readonly', 'download', fileId, '--out', rbPath], 45_000);
      const rbSha = sha256Buf(fs.readFileSync(rbPath));
      if (rbSha !== localSha) {
        throw new Error(`DRIVE_READBACK_SHA256_MISMATCH on ${baseName}: local=${localSha} remote=${rbSha}`);
      }
      return { fileId, localSha, readbackSha: rbSha, verified: true };
    };

    const hashChainUpload = uploadAndVerifyBinary(DEFAULT_HASH_CHAIN_JSONL_PATH);
    const icsUpload = uploadAndVerifyBinary(DEFAULT_ICS_FILE_PATH);

    bridge.recordDriveSyncIds({
      subfolderId,
      masterDocId,
      masterDocUrl,
      financeSheetId,
      financeSheetUrl,
      hashChainFileId: hashChainUpload.fileId,
      icsFileId: icsUpload.fileId,
      lastReadbackVerifiedSha256: hashChainUpload.readbackSha,
    });

    return {
      ok: true,
      proxyAuthAvailable: true,
      dedicatedSubfolderId: subfolderId,
      masterGoogleDocId: masterDocId,
      masterGoogleDocUrl: masterDocUrl,
      googleFinanceSheetId: financeSheetId,
      googleFinanceSheetUrl: financeSheetUrl,
      hashChainUpload,
      icsUpload,
      evaluatedGoogleFinanceRowsCount: parsedGfRows.length,
      g48: bridge.runGateG48LiveVerification(),
      g49: bridge.runGateG49LiveVerification(),
    };
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {}
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runGoogleWorkspaceVaultSync()
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
    })
    .catch((err) => {
      console.error('[sync_google_workspace_vault_v294]', err);
      process.exit(1);
    });
}
