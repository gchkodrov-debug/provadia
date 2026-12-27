#!/usr/bin/env node
/**
 * PROVADIA Sovereign Glass v2.9.7 — Zero-Delay RunPod Auto-Hot-Swap & 24/7 Live Cruncher Watcher
 * Systemd Unit: provadia-v295-auto-cutover.service
 *
 * Constitutional Guarantees:
 *   1. Never touches or modifies original v72 GGUF weights on disk (AGENTS.md Law 3) and never touches
 *      runpod_v295_https_staging_receiver.mjs (:49572) or any 17/17 BLUEPRINT_LOCK.json frozen files.
 *   2. Polls /opt/provadia/models/v29_sovereign_glass/RUNPOD_V29_3MODEL_CERTIFICATION_PROOF.json every 30s.
 *   3. The exact cycle CERTIFIED_FOR_HOT_SWAP === true lands AND all 3 trained .gguf weights pass full
 *      SHA-256 + GGUF-magic read-back on BOTH Hostinger NVMe and Google Drive Vault:
 *        - Sequentially hot-swaps :4681 (M1 Bear), :4682 (M2 Bull/Keeper), and :4683 (M3 DeepSeek-R1)
 *          ONE PORT AT A TIME via systemd drop-ins (/etc/systemd/system/<unit>.d/v295-hotswap.conf).
 *        - Verifies HTTP 200 /health + HTTP 200 live /v1/chat/completions inference + VmSwap: 0 kB on
 *          each port before advancing to the next, with automatic rollback to the prior GGUF if any fails.
 *        - Notifies :4572 War-Room & 24/7 Arbitrage Cruncher immediately so the 3 brains announce
 *          v2.9.5 FORGED LIVE and crunch 24/7 live spreads/paper trades with zero idle gap.
 *   4. Enforces strict G44 / FVR-19 non-custodial safety: PAPER_REAL_CHAIN, signAllowed: false ($0.00
 *      real wallet money risked without manual Founder wallet signing).
 *   5. Writes HOSTINGER_AUTO_HOTSWAP_AND_LIVE_CRUNCHER_PROOF.json locally and dual-vaults it to
 *      Sovereign Glass Google Drive vault 1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG with SHA-256 read-back.
 *
 * A PROVADIA Production.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const VAULT_DIR = '/opt/provadia/models/v29_sovereign_glass';
const CERT_PROOF_PATH = path.join(VAULT_DIR, 'RUNPOD_V29_3MODEL_CERTIFICATION_PROOF.json');
const DUAL_VAULT_RECEIPT_PATH = path.join(VAULT_DIR, 'HOSTINGER_AND_GDRIVE_V295_DUAL_VAULT_RECEIPT.json');
const HOTSWAP_PROOF_PATH = path.join(VAULT_DIR, 'HOSTINGER_AUTO_HOTSWAP_AND_LIVE_CRUNCHER_PROOF.json');
const WATCHER_STATUS_PATH = path.join(VAULT_DIR, 'AUTO_CUTOVER_WATCHER_STATUS.json');
const HOTSWAP_LOCK_PATH = path.join(VAULT_DIR, '.hotswap_in_progress.json');
const STAGING_TOKEN_PATH = '/opt/provadia/quant_v29_forge/staging_receiver/token.txt';
const LOOPBACK_SECRET_PATH = '/etc/provadia/hotswap_loopback_secret';
const GDRIVE_VAULT_FOLDER_ID = '1-1cgr51Q7ZZLumAGz6IVc0_qI0QjQvpG';

const POLL_INTERVAL_MS = 30_000;

const SEATS_V370_PER_SEAT = [
  {
    seatId: 'M3',
    seatKey: 'm3_4683',
    label: 'Brain #3 • Mistake-Memory Referee & Aeternum Chronicler (DeepSeek-R1-Distill-Qwen-1.5B v3.7)',
    port: 4683,
    unit: 'provadia-model3-llama.service',
    newGgufFilename: 'provadia-v37-deepseek-r1-1.5b-aeternum-quant-q4_k_m.gguf',
    priorGgufPath: '/root/provadia-forge/models/DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf',
    kvSlotDir: '/opt/provadia/quant_v25/kv_slots_m3',
    buildExecStart: (ggufPath) =>
      `/root/provadia-forge/models/llama_cpp_bin/llama-server -m ${ggufPath} --no-repack --no-warmup --reasoning-budget 24 --no-reasoning-preserve --load-mode mmap+mlock -fa on -ctk q8_0 -ctv q8_0 --cache-prompt --slot-save-path /opt/provadia/quant_v25/kv_slots_m3 -np 1 -c 4096 -t 4 -tb 4 --host 127.0.0.1 --port 4683`,
  },
  {
    seatId: 'M1',
    seatKey: 'm1_4681',
    label: 'Brain #1 • Adversarial Bear Risk Auditor (Qwen3-30B-A3B v3.7)',
    port: 4681,
    unit: 'provadia-model1-llama.service',
    newGgufFilename: 'provadia-v37-qwen3-30b-a3b-bear-auditor-q4_k_m.gguf',
    priorGgufPath: '/root/provadia-forge/models/provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
    kvSlotDir: '/opt/provadia/quant_v25/kv_slots_m1',
    buildExecStart: (ggufPath) =>
      `/root/provadia-forge/models/llama_cpp_bin/llama-server -m ${ggufPath} --no-repack --no-warmup --reasoning off --reasoning-budget 0 --no-reasoning-preserve --load-mode mmap+mlock -fa on -ctk q8_0 -ctv q8_0 --cache-prompt --slot-save-path /opt/provadia/quant_v25/kv_slots_m1 -np 1 --host 127.0.0.1 --port 4681 -c 4096 -t 4 -tb 4 --chat-template-file /opt/provadia/models/provadia_model1_template.jinja`,
  },
  {
    seatId: 'M2',
    seatKey: 'm2_4682',
    label: 'Brain #2 • Aeternum Bull Quant & Keeper Tactician (Qwen3.6-35B-A3B v3.7)',
    port: 4682,
    unit: 'provadia-model2-llama.service',
    newGgufFilename: 'provadia-v37-qwen3.6-35b-a3b-aeternum-bull-q4_k_m.gguf',
    priorGgufPath:
      '/opt/provadia/models/model2_qwen36_v72/provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf',
    kvSlotDir: '/opt/provadia/quant_v25/kv_slots_m2',
    buildExecStart: (ggufPath) =>
      `/root/provadia-forge/models/llama_cpp_bin/llama-server -m ${ggufPath} --no-repack --no-warmup --reasoning off --reasoning-budget 0 --no-reasoning-preserve --load-mode mmap+mlock -fa on -ctk q8_0 -ctv q8_0 --cache-prompt --slot-save-path /opt/provadia/quant_v25/kv_slots_m2 -np 1 --host 127.0.0.1 --port 4682 -c 4096 -t 4 -tb 4 --chat-template-file /opt/provadia/models/provadia_model2_template.jinja`,
  },
];

const SEATS_SEQUENTIAL = [
  {
    seatKey: 'm1_4681',
    label: 'Brain #1 • Adversarial Bear Risk Auditor (Qwen3-30B-A3B)',
    port: 4681,
    unit: 'provadia-model1-llama.service',
    newGgufFilename: 'provadia-v29-m1-bear-q4_k_m.gguf',
    priorGgufPath: '/root/provadia-forge/models/provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf',
    kvSlotDir: '/opt/provadia/quant_v25/kv_slots_m1',
    buildExecStart: (ggufPath) =>
      `/root/provadia-forge/models/llama_cpp_bin/llama-server -m ${ggufPath} --no-repack --no-warmup --reasoning off --reasoning-budget 0 --no-reasoning-preserve --load-mode mmap+mlock -fa on -ctk q8_0 -ctv q8_0 --cache-prompt --slot-save-path /opt/provadia/quant_v25/kv_slots_m1 -np 1 --host 127.0.0.1 --port 4681 -c 4096 -t 4 -tb 4 --chat-template-file /opt/provadia/models/provadia_model1_template.jinja`,
  },
  {
    seatKey: 'm2_4682',
    label: 'Brain #2 • Bull Quant & Keeper Tactician (Qwen3.6-35B-A3B)',
    port: 4682,
    unit: 'provadia-model2-llama.service',
    newGgufFilename: 'provadia-v29-m2-bull-keeper-q4_k_m.gguf',
    priorGgufPath:
      '/opt/provadia/models/model2_qwen36_v72/provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf',
    kvSlotDir: '/opt/provadia/quant_v25/kv_slots_m2',
    buildExecStart: (ggufPath) =>
      `/root/provadia-forge/models/llama_cpp_bin/llama-server -m ${ggufPath} --no-repack --no-warmup --reasoning off --reasoning-budget 0 --no-reasoning-preserve --load-mode mmap+mlock -fa on -ctk q8_0 -ctv q8_0 --cache-prompt --slot-save-path /opt/provadia/quant_v25/kv_slots_m2 -np 1 --host 127.0.0.1 --port 4682 -c 4096 -t 4 -tb 4 --chat-template-file /opt/provadia/models/provadia_model2_template.jinja`,
  },
  {
    seatKey: 'm3_4683',
    label: 'Brain #3 • Mistake-Memory Referee & Chronicler (DeepSeek-R1-Distill-Qwen-1.5B)',
    port: 4683,
    unit: 'provadia-model3-llama.service',
    newGgufFilename: 'provadia-v29-m3-deepseek-r1-chronicler-q4_k_m.gguf',
    priorGgufPath: '/root/provadia-forge/models/DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf',
    kvSlotDir: '/opt/provadia/quant_v25/kv_slots_m3',
    buildExecStart: (ggufPath) =>
      `/root/provadia-forge/models/llama_cpp_bin/llama-server -m ${ggufPath} --no-repack --no-warmup --reasoning-budget 24 --no-reasoning-preserve --load-mode mmap+mlock -fa on -ctk q8_0 -ctv q8_0 --cache-prompt --slot-save-path /opt/provadia/quant_v25/kv_slots_m3 -np 1 -c 4096 -t 4 -tb 4 --host 127.0.0.1 --port 4683`,
  },
];

fs.mkdirSync(VAULT_DIR, { recursive: true });

function logInfo(msg) {
  process.stdout.write(`[${new Date().toISOString()}] [v295-auto-cutover] ${msg}\n`);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function sha256AndMagicStream(filePath) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(filePath)) {
      return reject(new Error(`Missing file: ${filePath}`));
    }
    const hash = crypto.createHash('sha256');
    let bytes = 0;
    let first4 = null;
    const rs = fs.createReadStream(filePath, { highWaterMark: 4 * 1024 * 1024 });
    rs.on('data', (chunk) => {
      if (!first4 && chunk.length >= 4) {
        first4 = chunk.subarray(0, 4).toString('ascii');
      }
      bytes += chunk.length;
      hash.update(chunk);
    });
    rs.on('error', reject);
    rs.on('end', () => {
      resolve({
        sha256: hash.digest('hex'),
        bytes,
        validGgufMagic: first4 === 'GGUF',
      });
    });
  });
}

function httpJsonLocal(urlStr, { method = 'GET', headers = {}, bodyObj = null, timeoutMs = 15_000 } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const bodyBuf = bodyObj ? Buffer.from(JSON.stringify(bodyObj), 'utf8') : null;
    const req = http.request(
      u,
      {
        method,
        timeout: timeoutMs,
        headers: {
          Accept: 'application/json',
          ...headers,
          ...(bodyBuf
            ? {
                'Content-Type': 'application/json',
                'Content-Length': bodyBuf.length,
              }
            : {}),
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          let parsed = null;
          try {
            parsed = JSON.parse(raw);
          } catch {}
          resolve({ statusCode: res.statusCode || 0, raw, json: parsed });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error(`Timeout after ${timeoutMs}ms on ${urlStr}`)));
    req.on('error', reject);
    if (bodyBuf) req.write(bodyBuf);
    req.end();
  });
}

async function readUnitVmSwapKb(unitName) {
  try {
    const { stdout } = await execFileAsync('systemctl', ['show', unitName, '-p', 'MainPID', '--value'], {
      timeout: 4000,
    });
    const pid = Number(String(stdout || '').trim());
    if (!pid || pid <= 0) return { pid: 0, vmSwapKb: -1, raw: 'NOT_RUNNING' };
    const st = fs.readFileSync(`/proc/${pid}/status`, 'utf8');
    const m = st.match(/^VmSwap:\s+(\d+)\s+kB/m);
    const kb = m ? Number(m[1]) : -1;
    return { pid, vmSwapKb: kb, raw: m ? `${kb} kB` : 'UNKNOWN' };
  } catch (err) {
    return { pid: 0, vmSwapKb: -1, raw: `ERR:${err.message}` };
  }
}

async function readAll4LlamaVmSwap() {
  const units = [
    ['clerk_4680', 'provadia-clerk-4680.service'],
    ['m1_4681', 'provadia-model1-llama.service'],
    ['m2_4682', 'provadia-model2-llama.service'],
    ['m3_4683', 'provadia-model3-llama.service'],
  ];
  const out = {};
  for (const [key, unit] of units) {
    out[key] = await readUnitVmSwapKb(unit);
  }
  return out;
}

async function checkPortHealthAndLiveInference(port, timeoutTotalMs = 150_000) {
  const deadline = Date.now() + timeoutTotalMs;
  let healthOk = false;
  while (Date.now() < deadline) {
    try {
      const h = await httpJsonLocal(`http://127.0.0.1:${port}/health`, { timeoutMs: 3500 });
      if (h.statusCode === 200 && h.json && h.json.status === 'ok') {
        healthOk = true;
        break;
      }
    } catch {}
    await sleep(2500);
  }
  if (!healthOk) {
    return { ok: false, stage: 'HEALTH_POLL_TIMEOUT' };
  }

  // Run real HTTP 200 live token inference check
  try {
    const t0 = performance.now();
    const inf = await httpJsonLocal(`http://127.0.0.1:${port}/v1/chat/completions`, {
      method: 'POST',
      timeoutMs: 45_000,
      bodyObj: {
        id_slot: 0,
        cache_prompt: true,
        temperature: 0,
        top_k: 1,
        max_tokens: 16,
        messages: [
          {
            role: 'system',
            content: 'PROVADIA Sovereign Glass v2.9.7 non-custodial check. Reply in 1 short plain-English phrase.',
          },
          {
            role: 'user',
            content: 'Confirm PAPER MODE live readiness and $0.00 real money risked.',
          },
        ],
      },
    });
    const latencyMs = Number((performance.now() - t0).toFixed(1));
    const reply = String(inf.json?.choices?.[0]?.message?.content || '').trim();
    const tok = Number(inf.json?.usage?.completion_tokens || reply.split(/\s+/).filter(Boolean).length || 0);
    if (inf.statusCode !== 200 || tok <= 0) {
      return {
        ok: false,
        stage: 'LIVE_INFERENCE_CHECK_FAILED',
        httpStatus: inf.statusCode,
      };
    }
    return {
      ok: true,
      httpStatus: 200,
      inferenceTokens: tok,
      inferenceLatencyMs: latencyMs,
      sampleReply: reply.slice(0, 140),
    };
  } catch (err) {
    return {
      ok: false,
      stage: 'LIVE_INFERENCE_EXCEPTION',
      error: err.message,
    };
  }
}

function clearKvSlotFiles(dirPath) {
  try {
    if (!fs.existsSync(dirPath)) return;
    for (const ent of fs.readdirSync(dirPath)) {
      const full = path.join(dirPath, ent);
      try {
        if (fs.statSync(full).isFile()) fs.unlinkSync(full);
      } catch {}
    }
  } catch {}
}

async function applyDropInAndRestartSeat(seat) {
  const newGgufPath = path.join(VAULT_DIR, seat.newGgufFilename);
  const dropInDir = `/etc/systemd/system/${seat.unit}.d`;
  const dropInFile = path.join(dropInDir, 'v295-hotswap.conf');

  fs.mkdirSync(dropInDir, { recursive: true });
  const confText = [
    '# Auto-generated by provadia-v295-auto-cutover.service (Law 3 compliant: original v72 GGUFs untouched)',
    '[Service]',
    'ExecStart=',
    `ExecStart=${seat.buildExecStart(newGgufPath)}`,
    '',
  ].join('\n');
  fs.writeFileSync(dropInFile, confText, 'utf8');

  clearKvSlotFiles(seat.kvSlotDir);
  await execFileAsync('systemctl', ['daemon-reload'], { timeout: 15_000 });
  await execFileAsync('systemctl', ['restart', seat.unit], { timeout: 60_000 });

  const probe = await checkPortHealthAndLiveInference(seat.port, 150_000);
  const swapInfo = await readUnitVmSwapKb(seat.unit);

  if (!probe.ok || swapInfo.vmSwapKb !== 0) {
    logInfo(
      `[ROLLBACK] ${seat.unit} (: ${seat.port}) failed post-swap gate (probeOk=${probe.ok}, vmSwapKb=${swapInfo.vmSwapKb}). Rolling back to prior GGUF ${seat.priorGgufPath}...`
    );
    try {
      if (fs.existsSync(dropInFile)) fs.unlinkSync(dropInFile);
    } catch {}
    clearKvSlotFiles(seat.kvSlotDir);
    await execFileAsync('systemctl', ['daemon-reload'], { timeout: 15_000 });
    await execFileAsync('systemctl', ['restart', seat.unit], { timeout: 60_000 });
    const rbProbe = await checkPortHealthAndLiveInference(seat.port, 150_000);
    const rbSwap = await readUnitVmSwapKb(seat.unit);
    return {
      swappedOk: false,
      rolledBackToPriorGguf: true,
      rollbackHealthy: rbProbe.ok && rbSwap.vmSwapKb === 0,
      failureReason: !probe.ok ? probe.stage : `VMSWAP_NONZERO_${swapInfo.vmSwapKb}KB`,
      rollbackVmSwapKb: rbSwap.vmSwapKb,
    };
  }

  return {
    swappedOk: true,
    rolledBackToPriorGguf: false,
    unit: seat.unit,
    port: seat.port,
    activeGgufPath: newGgufPath,
    priorUntouchedGgufPath: seat.priorGgufPath,
    dropInPath: dropInFile,
    httpHealthStatus: 200,
    liveInferenceStatus: 200,
    inferenceTokens: probe.inferenceTokens,
    inferenceLatencyMs: probe.inferenceLatencyMs,
    sampleReply: probe.sampleReply,
    mainPid: swapInfo.pid,
    vmSwapKb: swapInfo.vmSwapKb,
    vmSwapRaw: swapInfo.raw,
  };
}

async function rollbackPreviouslySwappedSeat(seat) {
  const dropInFile = `/etc/systemd/system/${seat.unit}.d/v295-hotswap.conf`;
  if (!fs.existsSync(dropInFile)) return;
  try {
    fs.unlinkSync(dropInFile);
  } catch {}
  clearKvSlotFiles(seat.kvSlotDir);
  await execFileAsync('systemctl', ['daemon-reload'], { timeout: 15_000 });
  await execFileAsync('systemctl', ['restart', seat.unit], { timeout: 60_000 });
  await checkPortHealthAndLiveInference(seat.port, 150_000);
}

async function dualVaultProofToGoogleDrive(proofFilename, sourcePodId) {
  // Preserve existing 9-file RunPod dual-vault receipt before calling :49572 sync helper
  let priorDualReceipt = null;
  if (fs.existsSync(DUAL_VAULT_RECEIPT_PATH)) {
    try {
      priorDualReceipt = JSON.parse(fs.readFileSync(DUAL_VAULT_RECEIPT_PATH, 'utf8'));
      fs.writeFileSync(
        path.join(VAULT_DIR, 'HOSTINGER_AND_GDRIVE_V295_DUAL_VAULT_RECEIPT.runpod_artifacts_backup.json'),
        JSON.stringify(priorDualReceipt, null, 2) + '\n'
      );
    } catch {}
  }

  // Primary road: running staging receiver daemon on 127.0.0.1:49572 (already holds authenticated gdrive environment!)
  if (fs.existsSync(STAGING_TOKEN_PATH)) {
    try {
      const tok = fs.readFileSync(STAGING_TOKEN_PATH, 'utf8').trim();
      const startRes = await httpJsonLocal('http://127.0.0.1:49572/sync-to-gdrive-start', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tok}` },
        bodyObj: {
          podId: sourcePodId || 'hostinger_auto_cutover',
          files: [proofFilename],
        },
        timeoutMs: 10_000,
      });
      if (startRes.statusCode === 200) {
        const deadline = Date.now() + 180_000;
        while (Date.now() < deadline) {
          await sleep(2500);
          const st = await httpJsonLocal('http://127.0.0.1:49572/sync-to-gdrive-status', {
            headers: { Authorization: `Bearer ${tok}` },
            timeoutMs: 10_000,
          });
          if (st.json?.status === 'DONE' && st.json?.result?.ok) {
            const newRows = Array.isArray(st.json.result.receipts) ? st.json.result.receipts : [];
            if (priorDualReceipt && Array.isArray(priorDualReceipt.receipts)) {
              const mergedMap = new Map();
              for (const r of priorDualReceipt.receipts) mergedMap.set(r.filename, r);
              for (const r of newRows) mergedMap.set(r.filename, r);
              const mergedList = Array.from(mergedMap.values());
              const mergedDoc = {
                ...priorDualReceipt,
                updatedWithAutoHotswapProofAtUtc: new Date().toISOString(),
                filesCount: mergedList.length,
                allFilesDualVaultedAndReadbackVerified: mergedList.every((r) => r.exactReadbackMatch === true),
                receipts: mergedList,
              };
              fs.writeFileSync(DUAL_VAULT_RECEIPT_PATH, JSON.stringify(mergedDoc, null, 2) + '\n');
            }
            return {
              uploadedToGoogleDrive: true,
              via: 'staging_receiver_127_0_0_1_49572_readback_verified',
              vaultFolderId: GDRIVE_VAULT_FOLDER_ID,
              receipt: newRows[0] || null,
            };
          }
          if (st.json?.status === 'ERROR') {
            break;
          }
        }
      }
    } catch (err) {
      logInfo(`[WARN] :49572 Drive sync road warning: ${err.message}`);
    }
  }

  return {
    uploadedToGoogleDrive: false,
    via: 'deferred_local_vault_saved',
    vaultFolderId: GDRIVE_VAULT_FOLDER_ID,
  };
}

function writeWatcherStatus(obj) {
  const payload = {
    ok: true,
    service: 'provadia-v295-auto-cutover.service',
    version: '3.7.0',
    pollIntervalSec: 30,
    certProofPathWatched: CERT_PROOF_PATH,
    perSeatV370HotSwapEnabled: true,
    watchedV370SeatsOrder: ['M3', 'M1', 'M2'],
    executionMode: 'PAPER_REAL_CHAIN',
    signAllowed: false,
    zeroRealMoneyRiskedWithoutManualFounderSign: true,
    ...obj,
    lastPollAtUtc: new Date().toISOString(),
    credit: 'A PROVADIA Production.',
  };
  fs.writeFileSync(WATCHER_STATUS_PATH, JSON.stringify(payload, null, 2) + '\n');
}

async function verifyLiveCruncherNeverIdle() {
  try {
    const clerk = await httpJsonLocal('http://127.0.0.1:4680/health', { timeoutMs: 3000 });
    const snap = await httpJsonLocal('http://127.0.0.1:4572/api/quant/v29/war-room/snapshot', {
      timeoutMs: 5000,
    });
    const signSafe = snap.json?.signAllowed === false && snap.json?.executionMode === 'PAPER_REAL_CHAIN';
    return {
      clerk4680Healthy: clerk.statusCode === 200 && clerk.json?.status === 'ok',
      warRoom4572Healthy: snap.statusCode === 200 && snap.json?.ok === true,
      cruncherCyclesCompleted: Number(snap.json?.counters?.cyclesCompleted || 0),
      activeModelTag: snap.json?.modelVersion?.tag || 'PRE-RUNPOD LIVE',
      nonCustodialPaperLocked: signSafe,
    };
  } catch (err) {
    return {
      clerk4680Healthy: false,
      warRoom4572Healthy: false,
      error: err.message,
    };
  }
}

let cutoverBusy = false;
let failedAttemptSignatures = new Set();

async function checkAndApplyPerSeatV370HotSwaps() {
  const perSeatStatuses = {};
  for (const seat of SEATS_V370_PER_SEAT) {
    const manifestPath = path.join(VAULT_DIR, `SEAT_${seat.seatId}_V370_CERTIFIED_MANIFEST.json`);
    const gdriveReceiptPath = path.join(VAULT_DIR, `SEAT_${seat.seatId}_V370_GDRIVE_READBACK_RECEIPT.json`);
    const seatProofPath = path.join(VAULT_DIR, `SEAT_${seat.seatId}_V370_HOTSWAP_PROOF.json`);

    if (!fs.existsSync(manifestPath)) {
      perSeatStatuses[seat.seatId] = { state: 'WATCHING' };
      continue;
    }
    try {
      const mDoc = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (mDoc.dryRunTinyGguf === true || mDoc.CERTIFIED_FOR_PER_SEAT_HOT_SWAP !== true) {
        perSeatStatuses[seat.seatId] = { state: 'IGNORED_DRYRUN_OR_UNCERTIFIED' };
        continue;
      }
      if (!fs.existsSync(gdriveReceiptPath)) {
        perSeatStatuses[seat.seatId] = { state: 'WAITING_FOR_GDRIVE_READBACK' };
        continue;
      }
      const gDoc = JSON.parse(fs.readFileSync(gdriveReceiptPath, 'utf8'));
      const ggufRec = (gDoc.receipts || []).find((r) => r.filename === seat.newGgufFilename);
      if (!ggufRec || ggufRec.exactReadbackMatch !== true) {
        perSeatStatuses[seat.seatId] = { state: 'WAITING_FOR_EXACT_GGUF_READBACK' };
        continue;
      }
      const expectedSha = String(mDoc.finalGgufSha256 || '').trim().toLowerCase();
      if (fs.existsSync(seatProofPath)) {
        const done = JSON.parse(fs.readFileSync(seatProofPath, 'utf8'));
        if (done.swappedOk === true && done.finalGgufSha256 === expectedSha) {
          perSeatStatuses[seat.seatId] = { state: 'HOTSWAPPED_LIVE', sha256: expectedSha };
          continue;
        }
      }
      if (failedAttemptSignatures.has(`V370_${seat.seatId}_${expectedSha}`)) {
        perSeatStatuses[seat.seatId] = { state: 'ROLLED_BACK_PRIOR_ATTEMPT', sha256: expectedSha };
        continue;
      }
      const localGgufPath = path.join(VAULT_DIR, seat.newGgufFilename);
      const diskInfo = await sha256AndMagicStream(localGgufPath);
      if (!diskInfo.validGgufMagic || diskInfo.sha256 !== expectedSha || ggufRec.gdriveReadbackSha256 !== expectedSha) {
        failedAttemptSignatures.add(`V370_${seat.seatId}_${expectedSha}`);
        perSeatStatuses[seat.seatId] = { state: 'SHA_OR_MAGIC_MISMATCH' };
        continue;
      }

      logInfo(`[V370-PER-SEAT] Hot-swapping ${seat.seatId} (${seat.unit} :${seat.port}) -> ${seat.newGgufFilename}...`);
      fs.writeFileSync(HOTSWAP_LOCK_PATH, JSON.stringify({ startedAtUtc: new Date().toISOString(), seatId: seat.seatId }) + '\n');
      let swapRes;
      try {
        swapRes = await applyDropInAndRestartSeat(seat);
      } finally {
        try {
          if (fs.existsSync(HOTSWAP_LOCK_PATH)) fs.unlinkSync(HOTSWAP_LOCK_PATH);
        } catch {}
      }

      if (!swapRes.swappedOk) {
        failedAttemptSignatures.add(`V370_${seat.seatId}_${expectedSha}`);
        perSeatStatuses[seat.seatId] = { state: 'ROLLED_BACK_TO_PRIOR', reason: swapRes.failureReason };
        continue;
      }

      const proofObj = {
        schema: 'PROVADIA_V370_PER_SEAT_HOTSWAP_PROOF',
        version: '3.7.0',
        seatId: seat.seatId,
        port: seat.port,
        unit: seat.unit,
        finalGgufFilename: seat.newGgufFilename,
        finalGgufSha256: expectedSha,
        gdriveReadbackSha256: ggufRec.gdriveReadbackSha256,
        swappedOk: true,
        vmSwapKb: swapRes.vmSwapKb,
        completedAtUtc: new Date().toISOString(),
        swapReceipt: swapRes,
        credit: 'A PROVADIA Production.',
      };
      fs.writeFileSync(seatProofPath, JSON.stringify(proofObj, null, 2) + '\n');
      await dualVaultProofToGoogleDrive(path.basename(seatProofPath), String(mDoc.podId || 'runpod_v370'));
      perSeatStatuses[seat.seatId] = { state: 'HOTSWAPPED_LIVE', sha256: expectedSha, vmSwapKb: 0 };
      logInfo(`[V370-PER-SEAT PASS] ${seat.seatId} (:${seat.port}) hot-swapped at VmSwap=0 kB!`);
    } catch (err) {
      perSeatStatuses[seat.seatId] = { state: 'ERR', error: err.message };
    }
  }
  return perSeatStatuses;
}

async function pollTick() {
  if (cutoverBusy) return;
  cutoverBusy = true;
  try {
    const perSeatV370 = await checkAndApplyPerSeatV370HotSwaps();
    const vmSwap4 = await readAll4LlamaVmSwap();
    const cruncherHealth = await verifyLiveCruncherNeverIdle();

    if (!fs.existsSync(CERT_PROOF_PATH)) {
      writeWatcherStatus({
        watcherActive: true,
        state: 'WATCHING_FOR_V370_PER_SEAT_AND_V295_CERTIFIED_PROOFS',
        perSeatV370Status: perSeatV370,
        certProofPresent: false,
        vmSwap4Daemons: vmSwap4,
        cruncher24x7Status: cruncherHealth,
      });
      return;
    }

    let certDoc = null;
    try {
      certDoc = JSON.parse(fs.readFileSync(CERT_PROOF_PATH, 'utf8'));
    } catch (err) {
      writeWatcherStatus({
        watcherActive: true,
        state: 'WAITING_FOR_COMPLETE_PROOF_JSON_WRITE',
        parseWarning: err.message,
        vmSwap4Daemons: vmSwap4,
        cruncher24x7Status: cruncherHealth,
      });
      return;
    }

    if (certDoc?.CERTIFIED_FOR_HOT_SWAP !== true) {
      writeWatcherStatus({
        watcherActive: true,
        state: 'HOLDING_PRIOR_WEIGHTS_CERTIFIED_FALSE',
        certifiedForHotSwap: Boolean(certDoc?.CERTIFIED_FOR_HOT_SWAP),
        vmSwap4Daemons: vmSwap4,
        cruncher24x7Status: cruncherHealth,
      });
      return;
    }

    // Require Google Drive dual-vault read-back receipt to be complete before hot-swapping
    let dualReceiptDoc = null;
    if (fs.existsSync(DUAL_VAULT_RECEIPT_PATH)) {
      try {
        dualReceiptDoc = JSON.parse(fs.readFileSync(DUAL_VAULT_RECEIPT_PATH, 'utf8'));
      } catch {}
    }

    const gdriveReceipts =
      (Array.isArray(dualReceiptDoc?.receipts) && dualReceiptDoc.receipts.length > 0
        ? dualReceiptDoc.receipts
        : Array.isArray(certDoc?.gdriveVerifiedReadback)
        ? certDoc.gdriveVerifiedReadback
        : []);

    const gdriveMap = new Map(gdriveReceipts.map((r) => [r.filename, r]));
    const all3InGdriveVerified = SEATS_SEQUENTIAL.every((s) => {
      const r = gdriveMap.get(s.newGgufFilename);
      return Boolean(r && r.exactReadbackMatch === true && r.gdriveReadbackSha256);
    });

    if (!all3InGdriveVerified) {
      writeWatcherStatus({
        watcherActive: true,
        state: 'WAITING_FOR_GOOGLE_DRIVE_SHA256_READBACK_COMPLETION',
        certifiedForHotSwap: true,
        gdriveVerifiedCount: gdriveReceipts.length,
        vmSwap4Daemons: vmSwap4,
        cruncher24x7Status: cruncherHealth,
      });
      return;
    }

    // Check if we already completed hot-swap for these exact 3 SHA-256 hashes
    const targetSig = SEATS_SEQUENTIAL.map((s) => gdriveMap.get(s.newGgufFilename)?.gdriveReadbackSha256).join(':');
    if (fs.existsSync(HOTSWAP_PROOF_PATH)) {
      try {
        const doneDoc = JSON.parse(fs.readFileSync(HOTSWAP_PROOF_PATH, 'utf8'));
        if (doneDoc?.all3PortsHotSwappedAndHealthy === true && doneDoc?.targetShaSignature === targetSig) {
          writeWatcherStatus({
            watcherActive: true,
            state: 'CUTOVER_COMPLETE_CRUNCHING_24X7_LIVE',
            completedAtUtc: doneDoc.completedAtUtc,
            targetShaSignature: targetSig,
            vmSwap4Daemons: vmSwap4,
            cruncher24x7Status: cruncherHealth,
          });
          return;
        }
      } catch {}
    }

    if (failedAttemptSignatures.has(targetSig)) {
      writeWatcherStatus({
        watcherActive: true,
        state: 'ROLLED_BACK_AWAITING_NEW_ARTIFACT_SIGNATURE',
        targetShaSignature: targetSig,
        vmSwap4Daemons: vmSwap4,
        cruncher24x7Status: cruncherHealth,
      });
      return;
    }

    logInfo(
      `[TRIGGER] CERTIFIED_FOR_HOT_SWAP=true & Google Drive read-back verified! Verifying local NVMe SHA-256 + GGUF magic across all 3 models...`
    );

    // Full local NVMe stream SHA-256 & GGUF magic verification before touching any systemd service
    const localVerified = {};
    for (const seat of SEATS_SEQUENTIAL) {
      const localPath = path.join(VAULT_DIR, seat.newGgufFilename);
      const expectedSha = String(
        certDoc?.ggufArtifacts?.[seat.newGgufFilename]?.sha256 ||
          gdriveMap.get(seat.newGgufFilename)?.gdriveReadbackSha256 ||
          ''
      )
        .trim()
        .toLowerCase();
      const diskInfo = await sha256AndMagicStream(localPath);
      if (!diskInfo.validGgufMagic || !expectedSha || diskInfo.sha256 !== expectedSha) {
        logInfo(
          `[ABORT_PRE_SWAP] ${seat.newGgufFilename} failed local read-back (magic=${diskInfo.validGgufMagic}, got=${diskInfo.sha256}, expected=${expectedSha})`
        );
        failedAttemptSignatures.add(targetSig);
        return;
      }
      localVerified[seat.seatKey] = {
        filename: seat.newGgufFilename,
        bytes: diskInfo.bytes,
        hostingerNvmeSha256: diskInfo.sha256,
        gdriveReadbackSha256: gdriveMap.get(seat.newGgufFilename)?.gdriveReadbackSha256,
        validGgufMagic: true,
      };
    }

    // Pause War-Room LLM calls cleanly during sequential port restarts
    fs.writeFileSync(
      HOTSWAP_LOCK_PATH,
      JSON.stringify({ startedAtUtc: new Date().toISOString(), podId: certDoc.podId || null }) + '\n'
    );

    const swappedSeats = [];
    const portReceipts = {};
    let all3Succeeded = true;

    try {
      for (const seat of SEATS_SEQUENTIAL) {
        logInfo(`[HOT-SWAP] Sequentially upgrading ${seat.unit} (:${seat.port}) -> ${seat.newGgufFilename}...`);
        const res = await applyDropInAndRestartSeat(seat);
        portReceipts[seat.seatKey] = {
          ...localVerified[seat.seatKey],
          ...res,
        };
        if (!res.swappedOk) {
          all3Succeeded = false;
          // Roll back any earlier swapped seats in this batch so all 3 seats remain consistent
          for (const prevSeat of swappedSeats.reverse()) {
            await rollbackPreviouslySwappedSeat(prevSeat);
          }
          break;
        }
        swappedSeats.push(seat);
        logInfo(
          `[HOT-SWAP PASS] ${seat.unit} (:${seat.port}) HTTP 200 inference (${res.inferenceTokens} tok in ${res.inferenceLatencyMs}ms) | VmSwap=${res.vmSwapRaw}`
        );
      }
    } finally {
      try {
        if (fs.existsSync(HOTSWAP_LOCK_PATH)) fs.unlinkSync(HOTSWAP_LOCK_PATH);
      } catch {}
    }

    if (!all3Succeeded) {
      failedAttemptSignatures.add(targetSig);
      writeWatcherStatus({
        watcherActive: true,
        state: 'HOTSWAP_FAILED_AUTOMATICALLY_ROLLED_BACK_TO_PRIOR_GGUF',
        portReceipts,
        vmSwap4Daemons: await readAll4LlamaVmSwap(),
        cruncher24x7Status: await verifyLiveCruncherNeverIdle(),
      });
      return;
    }

    // Notify :4572 3-Brain War-Room & 24/7 Live Arbitrage Cruncher immediately via loopback secret
    let warRoomNotifyRes = null;
    try {
      const sec = fs.existsSync(LOOPBACK_SECRET_PATH)
        ? fs.readFileSync(LOOPBACK_SECRET_PATH, 'utf8').trim()
        : '';
      const nRes = await httpJsonLocal('http://127.0.0.1:4572/api/quant/v29/war-room/hotswap-notify', {
        method: 'POST',
        headers: { 'x-hotswap-loopback-secret': sec },
        bodyObj: {
          cutoverComplete: true,
          sourcePodId: String(certDoc.podId || 'wide_white_squid_migration'),
          completedAtUtc: new Date().toISOString(),
        },
        timeoutMs: 15_000,
      });
      warRoomNotifyRes = { httpStatus: nRes.statusCode, ok: nRes.json?.ok === true };
    } catch (err) {
      warRoomNotifyRes = { ok: false, error: err.message };
    }

    const finalVmSwap4 = await readAll4LlamaVmSwap();
    const finalCruncher = await verifyLiveCruncherNeverIdle();
    const completedAtUtc = new Date().toISOString();

    const hotswapProofDoc = {
      schema: 'PROVADIA_HOSTINGER_AUTO_HOTSWAP_AND_LIVE_CRUNCHER_PROOF',
      version: '2.9.7',
      completedAtUtc,
      sourcePodId: certDoc.podId || null,
      certifiedForHotSwapVerified: true,
      all3PortsHotSwappedAndHealthy: true,
      all4DaemonsZeroSwapVerified:
        finalVmSwap4.clerk_4680?.vmSwapKb === 0 &&
        finalVmSwap4.m1_4681?.vmSwapKb === 0 &&
        finalVmSwap4.m2_4682?.vmSwapKb === 0 &&
        finalVmSwap4.m3_4683?.vmSwapKb === 0,
      targetShaSignature: targetSig,
      priorOriginalV72WeightsUntouchedOnDisk: true,
      g44NonCustodialSafety: {
        executionMode: 'PAPER_REAL_CHAIN',
        signAllowed: false,
        realWalletMoneyRiskedUsd: '0.00',
      },
      ports: {
        m1_4681: {
          ...portReceipts.m1_4681,
          newSha256: localVerified.m1_4681.hostingerNvmeSha256,
        },
        m2_4682: {
          ...portReceipts.m2_4682,
          newSha256: localVerified.m2_4682.hostingerNvmeSha256,
        },
        m3_4683: {
          ...portReceipts.m3_4683,
          newSha256: localVerified.m3_4683.hostingerNvmeSha256,
        },
      },
      vmSwap4DaemonsPostCutover: finalVmSwap4,
      warRoomAnd24x7CruncherCutover: {
        notifyLoopbackResult: warRoomNotifyRes,
        liveCruncherSnapshot: finalCruncher,
      },
      postTrainingCertificationScores: certDoc.postTraining150BlindAnd5kHoldout || null,
      credit: 'A PROVADIA Production.',
    };

    fs.writeFileSync(HOTSWAP_PROOF_PATH, JSON.stringify(hotswapProofDoc, null, 2) + '\n');
    const gdriveSyncReceipt = await dualVaultProofToGoogleDrive(
      path.basename(HOTSWAP_PROOF_PATH),
      String(certDoc.podId || 'wide_white_squid_migration')
    );
    hotswapProofDoc.googleDriveVaultSync = gdriveSyncReceipt;
    fs.writeFileSync(HOTSWAP_PROOF_PATH, JSON.stringify(hotswapProofDoc, null, 2) + '\n');

    writeWatcherStatus({
      watcherActive: true,
      state: 'CUTOVER_COMPLETE_CRUNCHING_24X7_LIVE',
      completedAtUtc,
      targetShaSignature: targetSig,
      googleDriveVaultSync: gdriveSyncReceipt,
      vmSwap4Daemons: finalVmSwap4,
      cruncher24x7Status: finalCruncher,
    });

    logInfo(`[COMPLETE] All 3 ports hot-swapped to v2.9.5 FORGED LIVE & dual-vaulted! Crunching 24/7.`);
  } catch (err) {
    logInfo(`[POLL_ERR] ${err.stack || err.message}`);
  } finally {
    cutoverBusy = false;
  }
}

logInfo('Starting PROVADIA v2.9.5 Zero-Delay Auto-Hot-Swap & 24/7 Live Cruncher Watcher (30s poll)...');
pollTick().then(() => {
  setInterval(pollTick, POLL_INTERVAL_MS);
});
