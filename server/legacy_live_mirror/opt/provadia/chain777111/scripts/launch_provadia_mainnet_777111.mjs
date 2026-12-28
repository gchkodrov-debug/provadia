/**
 * PROVADIA SOVEREIGN NETWORK LAUNCHER — CHAIN ID 777111 (File 186 + File 254 v19.0 Persistence)
 *
 * Stands up the real PROVADIA EVM Network with durable signed-TX journal replay across VPS restarts:
 *  - Network Name: PROVADIA · Chain ID: 777111 (0xbdb97) · Native Coin: PRV (18 decimals)
 *  - Owner Seat:   0x5933291c711e2AdB22e0226E1077f7c3554A9796 (Founder George's MetaMask, 100,000,000 PRV)
 *  - Persistence:  Every accepted eth_sendRawTransaction on port 8577 is atomically fsynced to
 *                  /opt/provadia/chain777111/blockchain/provadia_777111_tx_journal.jsonl and replayed
 *                  in exact order on every boot BEFORE opening port 8577.
 *  - Founder Fence: NEVER auto-seeds the DEX pool. Founder MetaMask signature only.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { deployAndSeedNervousSystem, waitForRpc } from '../blockchain/provadia_nervous_system_runtime.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const FOUNDER_OWNER = '0x5933291c711e2AdB22e0226E1077f7c3554A9796';
const CHAIN_ID = 777111;
const INTERNAL_RPC_PORT = Number(process.env.PROVADIA_INTERNAL_RPC_PORT || 8576);
const PUBLIC_RPC_PORT = Number(process.env.PROVADIA_PUBLIC_RPC_PORT || 8577);
const EXPLORER_PORT = Number(process.env.PROVADIA_EXPLORER_PORT || 4532);
const JOURNAL_PATH = process.env.PROVADIA_TX_JOURNAL_PATH || path.join(ROOT_DIR, 'blockchain', 'provadia_777111_tx_journal.jsonl');

const persistenceState = {
  ok: true,
  persistent: true,
  persistenceMode: 'ATOMIC_FSYNC_SIGNED_TX_JOURNAL_REPLAY',
  chainId: CHAIN_ID,
  chainIdHex: '0xbdb97',
  founderOwner: FOUNDER_OWNER,
  autoSeedDisabled: true,
  journalPath: JOURNAL_PATH,
  persistedTxCount: 0,
  replayedOnBootCount: 0,
  replayErrorsCount: 0,
  poolInitialized: false,
  dexPrvBalanceWei: '0',
  bootedAtUtc: new Date().toISOString(),
  lastPersistedAtUtc: null,
};

function readJournalRecords() {
  if (!fs.existsSync(JOURNAL_PATH)) return [];
  const raw = fs.readFileSync(JOURNAL_PATH, 'utf-8');
  const out = [];
  for (const line of raw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    try {
      const obj = JSON.parse(t);
      if (obj && typeof obj.rawTx === 'string' && obj.rawTx.startsWith('0x')) out.push(obj);
    } catch {}
  }
  return out;
}

function appendTxToJournalAtomic({ rawTx, txHash, blockTimestamp }) {
  fs.mkdirSync(path.dirname(JOURNAL_PATH), { recursive: true });
  const entry = {
    rawTx,
    txHash,
    blockTimestamp: blockTimestamp ?? Math.floor(Date.now() / 1000),
    recordedAtUtc: new Date().toISOString(),
  };
  const fd = fs.openSync(JOURNAL_PATH, 'a');
  try {
    fs.writeSync(fd, JSON.stringify(entry) + '\n', null, 'utf-8');
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
  persistenceState.persistedTxCount += 1;
  persistenceState.lastPersistedAtUtc = entry.recordedAtUtc;
  return entry;
}

function findEvmStackDir() {
  if (process.env.PROVADIA_EVM_STACK_DIR && fs.existsSync(process.env.PROVADIA_EVM_STACK_DIR)) {
    return process.env.PROVADIA_EVM_STACK_DIR;
  }
  let cur = ROOT_DIR;
  for (let i = 0; i < 6; i += 1) {
    const c = path.join(cur, '.toolchain', 'evm_stack');
    if (fs.existsSync(path.join(c, 'node_modules', 'hardhat'))) return c;
    const p = path.dirname(cur);
    if (p === cur) break;
    cur = p;
  }
  throw new Error('Could not locate .toolchain/evm_stack');
}

async function rpcCall(url, method, params = [], id = 1) {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  });
  return r.json();
}

async function run() {
  const evmStackDir = findEvmStackDir();
  const hhBin = path.join(evmStackDir, 'node_modules', 'hardhat', 'internal', 'cli', 'cli.js');
  const configPath = path.join(ROOT_DIR, 'blockchain', 'hardhat_provadia_777111.config.cjs');

  // 1) Boot Sovereign PROVADIA EVM Node (Chain ID 777111)
  const nodeChild = spawn(process.execPath, [hhBin, 'node', '--hostname', '127.0.0.1', '--port', String(INTERNAL_RPC_PORT), '--config', configPath], {
    cwd: evmStackDir,
    stdio: 'ignore',
    env: { ...process.env, HARDHAT_DISABLE_TELEMETRY_PROMPT: 'true' },
  });
  const internalRpcUrl = `http://127.0.0.1:${INTERNAL_RPC_PORT}`;
  await waitForRpc(internalRpcUrl, 30000);

  // 2) Deploy all 22 sealed Solidity 0.8.28 contracts with Founder George as Owner
  const publicRpcUrl = `http://127.0.0.1:${PUBLIC_RPC_PORT}`;
  const chainEnv = await deployAndSeedNervousSystem({ rpcUrl: internalRpcUrl, proxyUrl: publicRpcUrl, rootDir: ROOT_DIR });

  // 3) Real Sovereign Genesis Native PRV Allocation: 100,000,000.0 native PRV to Founder George
  await chainEnv.provider.send('hardhat_setBalance', [FOUNDER_OWNER, '0x52b7d2dcc80cd2e4000000']);

  // 4) Replay ALL persisted signed raw transactions BEFORE opening public port 8577!
  const records = readJournalRecords();
  persistenceState.persistedTxCount = records.length;
  for (let i = 0; i < records.length; i += 1) {
    const rec = records[i];
    try {
      const res = await rpcCall(internalRpcUrl, 'eth_sendRawTransaction', [rec.rawTx], i + 100);
      if (res && typeof res.result === 'string' && res.result.startsWith('0x')) {
        persistenceState.replayedOnBootCount += 1;
      } else {
        persistenceState.replayErrorsCount += 1;
        console.warn('[Chain 777111 Replay] skip tx', i, rec.txHash, res?.error?.message || '');
      }
    } catch (err) {
      persistenceState.replayErrorsCount += 1;
      console.warn('[Chain 777111 Replay] err tx', i, err?.message || err);
    }
  }

  async function refreshDexPoolState() {
    try {
      const dexAddr = chainEnv.contracts?.ProvadiaDEXRouter?.target || chainEnv.contracts?.ProvadiaDEX?.target || null;
      const coinContract = chainEnv.contracts?.ProvadiaNativeCoin;
      if (dexAddr && coinContract) {
        const bal = await coinContract.balanceOf(dexAddr);
        persistenceState.dexPrvBalanceWei = bal.toString();
        persistenceState.poolInitialized = bal > 0n;
      }
    } catch {}
  }
  await refreshDexPoolState();

  // 5) CORS-Enabled Public MetaMask JSON-RPC Gateway on PUBLIC_RPC_PORT (Access Law Read-Only Public Gate + Boss-Authenticated TX Journal)
  const PUBLIC_READONLY_RPC_METHODS = new Set([
    'eth_chainId', 'net_version', 'web3_clientVersion', 'eth_blockNumber',
    'eth_getBalance', 'eth_getCode', 'eth_getStorageAt', 'eth_call', 'eth_estimateGas',
    'eth_gasPrice', 'eth_maxPriorityFeePerGas', 'eth_feeHistory',
    'eth_getBlockByNumber', 'eth_getBlockByHash',
    'eth_getBlockTransactionCountByHash', 'eth_getBlockTransactionCountByNumber',
    'eth_getTransactionByHash', 'eth_getTransactionReceipt', 'eth_getTransactionCount',
    'eth_getLogs', 'eth_syncing', 'eth_mining',
  ]);
  const ALWAYS_BLOCKED_RPC_METHODS = new Set([
    'hardhat_impersonateAccount', 'hardhat_stopImpersonatingAccount', 'hardhat_setBalance',
    'hardhat_setCode', 'hardhat_setStorageAt', 'hardhat_reset', 'evm_setNextBlockTimestamp',
    'anvil_impersonateAccount', 'anvil_setBalance', 'eth_sendTransaction', 'eth_sign',
  ]);

  function hasBossOrStrictLoopbackPermission(req) {
    const rawIp = String(req?.socket?.remoteAddress || '');
    const ip = rawIp.startsWith('::ffff:') ? rawIp.slice(7) : rawIp;
    const hasForwarded = Boolean(req?.headers?.['x-forwarded-for'] || req?.headers?.['x-real-ip'] || req?.headers?.['cf-connecting-ip']);
    if ((ip === '127.0.0.1' || ip === '::1') && !hasForwarded) return true;
    try {
      const authHdr = String(req?.headers?.authorization || '').trim();
      const deedHdr = String(req?.headers?.['x-provadia-deed-token'] || req?.headers?.['x-provadia-session'] || '').trim();
      let tok = authHdr.toLowerCase().startsWith('bearer ') ? authHdr.slice(7).trim() : deedHdr;
      if (!tok && req?.headers?.cookie) {
        const m = String(req.headers.cookie).match(/(?:^|;\s*)prv_sovereign_session=([^;]+)/);
        if (m) tok = decodeURIComponent(m[1].trim());
      }
      if (!tok || !tok.startsWith('PRVSESS.')) return false;
      const parts = tok.split('.');
      if (parts.length !== 3) return false;
      const vaultRaw = fs.existsSync('/etc/provadia/sovereign_auth_vault.json')
        ? JSON.parse(fs.readFileSync('/etc/provadia/sovereign_auth_vault.json', 'utf8'))
        : null;
      if (!vaultRaw?.hmacSessionKeyHex) return false;
      const cryptoMod = process.getBuiltinModule('node:crypto');
      const expSig = cryptoMod.createHmac('sha256', Buffer.from(vaultRaw.hmacSessionKeyHex, 'hex')).update(parts[1], 'utf8').digest();
      const pad = parts[2].replace(/-/g, '+').replace(/_/g, '/');
      const actSig = Buffer.from(pad + '='.repeat((4 - (pad.length % 4)) % 4), 'base64');
      if (actSig.length !== expSig.length || !cryptoMod.timingSafeEqual(actSig, expSig)) return false;
      const pPad = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(Buffer.from(pPad + '='.repeat((4 - (pPad.length % 4)) % 4), 'base64').toString('utf8'));
      if (!payload || payload.iss !== 'provadia-v29-vault' || Number(payload.exp || 0) <= Date.now()) return false;
      if (payload.role === 'BOSS') {
        return Boolean(vaultRaw.boss && Number(vaultRaw.boss.sessionEpoch) === Number(payload.epoch));
      }
      return false;
    } catch {
      return false;
    }
  }

  const rpcProxy = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Provadia-Deed-Token, X-Provadia-Session');
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        network: 'PROVADIA',
        chainId: CHAIN_ID,
        chainIdHex: '0xbdb97',
        symbol: 'PRV',
        founderOwner: FOUNDER_OWNER,
        persistent: true,
        publicRpcMode: 'READ_ONLY_UNLESS_BOSS_AUTHENTICATED',
        persistedTxCount: persistenceState.persistedTxCount,
        replayedOnBootCount: persistenceState.replayedOnBootCount,
        poolInitialized: persistenceState.poolInitialized,
        status: 'LIVE',
      }));
      return;
    }
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', async () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        const parsed = JSON.parse(raw);
        const isBatch = Array.isArray(parsed);
        const list = isBatch ? parsed : [parsed];
        const bossOrLocal = hasBossOrStrictLoopbackPermission(req);
        for (const call of list) {
          const m = String(call?.method || '');
          if (ALWAYS_BLOCKED_RPC_METHODS.has(m) || /^(hardhat|anvil|evm|personal)_/.test(m)) {
            res.writeHead(403, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ jsonrpc: '2.0', id: call?.id ?? null, error: { code: -32601, message: `Method ${m} disabled on PROVADIA RPC` } }));
            return;
          }
          if (!bossOrLocal && m === 'eth_accounts') {
            const masked = list.map((c) => ({ jsonrpc: '2.0', id: c?.id ?? null, result: [] }));
            res.writeHead(200, { 'Content-Type': 'application/json', 'X-Provadia-Access-Law': 'PUBLIC_ACCOUNTS_MASKED' });
            res.end(JSON.stringify(isBatch ? masked : masked[0]));
            return;
          }
          if (!bossOrLocal && !PUBLIC_READONLY_RPC_METHODS.has(m)) {
            res.writeHead(403, { 'Content-Type': 'application/json', 'X-Provadia-Access-Law': 'BOSS_SECRET_PASSWORD_REQUIRED' });
            res.end(JSON.stringify({
              jsonrpc: '2.0',
              id: call?.id ?? null,
              error: {
                code: -32003,
                message: `ERR_ACCESS_LAW_BOSS_PERMISSION_REQUIRED: Method ${m} requires Founder permission behind the secret password. Public visitors cannot invest in or mutate Chain 777111 contracts.`,
              },
            }));
            return;
          }
        }
        const up = await fetch(internalRpcUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: raw });
        const txt = await up.text();
        try {
          const upJson = JSON.parse(txt);
          const replies = Array.isArray(upJson) ? upJson : [upJson];
          for (let i = 0; i < list.length; i += 1) {
            const c = list[i];
            const rep = replies[i];
            if (c?.method === 'eth_sendRawTransaction' && typeof c?.params?.[0] === 'string' && c.params[0].startsWith('0x') && rep && !rep.error && typeof rep.result === 'string' && rep.result.startsWith('0x')) {
              appendTxToJournalAtomic({ rawTx: c.params[0], txHash: rep.result, blockTimestamp: Math.floor(Date.now() / 1000) });
              refreshDexPoolState().catch(() => {});
            }
          }
        } catch {}
        res.writeHead(up.status, { 'Content-Type': 'application/json', 'X-Provadia-Network': 'PROVADIA-777111', 'X-Provadia-Persistent': '1' });
        res.end(txt);
      } catch (err) {
        res.writeHead(502, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(err.message || err) }));
      }
    });
  });
  await new Promise((r) => rpcProxy.listen(PUBLIC_RPC_PORT, '127.0.0.1', r));

  const net = await chainEnv.provider.getNetwork();
  const nativeBal = chainEnv.ethers.formatEther(await chainEnv.provider.getBalance(FOUNDER_OWNER));
  const snap = await chainEnv.getLiveExplorerSnapshot(16);

  let deployerLockedOut = false;
  try { await chainEnv.contracts.ProvadiaNativeCoin.setProtocolFeeBps(10); } catch { deployerLockedOut = true; }

  const genesisReceipt = {
    networkName: 'PROVADIA',
    chainId: Number(net.chainId),
    chainIdHex: '0x' + Number(net.chainId).toString(16),
    nativeCurrencySymbol: 'PRV',
    nativeCurrencyDecimals: 18,
    founderOwnerAddress: FOUNDER_OWNER,
    founderNativePrvBalance: nativeBal,
    founderErc20PrvBalance: snap.founderOwnerVerification.founderTestPrvBalance,
    contractsOwnedByFounderCount: snap.founderOwnerVerification.contractsOwnedByFounderCount,
    totalCoreContractsCount: snap.founderOwnerVerification.totalCoreContractsCount,
    coinGenesisSealed: snap.founderOwnerVerification.coinGenesisSealed,
    deployerLockedOutAfterSeal: deployerLockedOut,
    vaultMultisigSigner0: snap.founderOwnerVerification.vaultMultisigSigner0,
    publicRpcUrl,
    deployedAddresses: snap.deployedAddresses,
    verifiedContractOwners: snap.founderOwnerVerification.verifiedContractOwners,
    persistence: persistenceState,
    launchedAtUtc: new Date().toISOString(),
  };
  fs.mkdirSync(path.join(ROOT_DIR, 'evidence'), { recursive: true });
  fs.writeFileSync(path.join(ROOT_DIR, 'evidence', 'PROVADIA_CHAIN_777111_GENESIS_RECEIPT.json'), JSON.stringify(genesisReceipt, null, 2), 'utf-8');

  // 6) Serve Live Public Explorer HTML + JSON API on EXPLORER_PORT (including /api/persistence!)
  const explorerHtmlPath = path.join(ROOT_DIR, 'site_deploy_provadiacoin', 'explorer.html');
  const expServer = http.createServer(async (req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
    const u = new URL(req.url || '/', `http://127.0.0.1:${EXPLORER_PORT}`);
    if (u.pathname === '/api/persistence') {
      await refreshDexPoolState();
      const latestBlock = await chainEnv.provider.getBlockNumber();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ...persistenceState, blockNumber: latestBlock }));
      return;
    }
    if (u.pathname === '/api/genesis') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(genesisReceipt));
      return;
    }
    if (u.pathname === '/api/explorer') {
      const live = await chainEnv.getLiveExplorerSnapshot(20);
      live.chainId = Number(net.chainId);
      live.networkName = 'PROVADIA Sovereign Network (Chain ID 777111)';
      live.founderNativePrvBalance = chainEnv.ethers.formatEther(await chainEnv.provider.getBalance(FOUNDER_OWNER));
      live.persistence = persistenceState;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(live));
      return;
    }
    if (fs.existsSync(explorerHtmlPath)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(fs.readFileSync(explorerHtmlPath, 'utf-8'));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(genesisReceipt));
  });
  await new Promise((r) => expServer.listen(EXPLORER_PORT, '127.0.0.1', r));

  console.log(`PROVADIA_SOVEREIGN_CHAIN_LIVE chainId=${net.chainId} (0x${Number(net.chainId).toString(16)}) network=PROVADIA owner=${FOUNDER_OWNER} nativePRV=${nativeBal} contracts=${snap.founderOwnerVerification.contractsOwnedByFounderCount}/22 sealed=${snap.founderOwnerVerification.coinGenesisSealed} deployerLockedOut=${deployerLockedOut} persistent=true replayed=${persistenceState.replayedOnBootCount}/${persistenceState.persistedTxCount} poolInit=${persistenceState.poolInitialized}`);
  process.on('SIGINT', () => { try { nodeChild.kill(); } catch {} process.exit(0); });
  process.on('SIGTERM', () => { try { nodeChild.kill(); } catch {} process.exit(0); });
}

run().catch((e) => { console.error('PROVADIA CHAIN 777111 LAUNCH FAILED:', e); process.exit(1); });
