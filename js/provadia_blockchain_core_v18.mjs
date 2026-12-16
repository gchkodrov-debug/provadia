/* ============================================================================
 * PROVADIA v18.0 (FILE 237) — SHARED BLOCKCHAIN, 22 CONTRACTS, COIN & WALLET CORE
 * ----------------------------------------------------------------------------
 * Zero external CDNs · Zero custody · Zero private keys · Zero fabricated data.
 * Serves B3 (blockchain.html), B6 (contracts_22.html), B7 (coin.html), B8 (wallet.html).
 * ============================================================================ */

export const CHAIN_777111 = Object.freeze({
  name: 'PROVADIA Sovereign EVM Network',
  shortName: 'PROVADIA',
  symbol: 'PRV',
  chainId: 777111,
  chainIdHex: '0xbdb97',
  decimals: 18,
  defaultRpcUrl: 'https://rpc.provadiacoin.com',
  localFallbackRpc: 'http://127.0.0.1:8577',
  founderOwner: '0x5933291c711e2AdB22e0226E1077f7c3554A9796',
  knownPmusdAddress: '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493',
  coinLogo512: 'https://provadiacoin.com/icons/provadia-coin-512.png',
  coinLogo192: '/icons/provadia-coin-192.png',
  coinLogo128: '/icons/provadia-coin-128.png',
  dexFeeBps: 30, // 0.30% constant-product LP fee (997 / 1000)
});

export const SOLANA_COIN = Object.freeze({
  name: 'PROVADIA',
  symbol: 'PROVADIA',
  chain: 'Solana Mainnet (Token-2022)',
  launchDate: '2026-11-18',
  mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  solMint: 'So11111111111111111111111111111111111111112',
  token2022Program: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
  decimals: 6,
  supply: 1_000_000_000,
  founderPublicWallet: '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt',
  founderHoldingNote: '15,467,837.28 PROVADIA (1.547%)',
  pumpFunUrl: 'https://pump.fun/coin/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  solscanTokenUrl: 'https://solscan.io/token/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  solscanPoolUrl: 'https://solscan.io/account/2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  dexscreenerUrl: 'https://dexscreener.com/solana/2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  geckoTerminalPoolApi: 'https://api.geckoterminal.com/api/v2/networks/solana/pools/2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
  jupiterSwapUrl: 'https://jup.ag/swap/SOL-9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
  raydiumSwapUrl: 'https://raydium.io/swap/?inputMint=sol&outputMint=9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
});

export const LIVING_COIN_NFT = Object.freeze({
  name: 'PROVADIA — The Living Coin (1 of 1)',
  mint: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  chain: 'Solana Mainnet',
  mintedDate: '2026-12-08',
  filmUrl: 'https://gateway.irys.xyz/CMSFgLLpmUwdMtujYyG44wKXa5aA3nfNsSzHNYvwpu9L',
  coverUrl: 'https://gateway.irys.xyz/FazE3gdT7SvqV9QRyBfhJfK83C7q5ajRXL2hK8Qaeq2X',
  metadataUrl: 'https://gateway.irys.xyz/FrCsf8heswiYBmKxbZGBP3nqVbrFEZCjFaRFAzgYmv3w',
  magicEdenUrl: 'https://magiceden.us/item-details/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  solscanUrl: 'https://solscan.io/token/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
});

export const GLOBE_FILM_MEDIA = Object.freeze({
  title: 'Eye of Eternity — Ancient to Now (Founder Film)',
  url: 'https://api.provadiacoin.com/media/GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4',
  screenPath: '/globe_film.html',
});

// Exact 4-byte EVM selectors verified against compiled Solidity 0.8.28 artifacts
export const SEL = Object.freeze({
  balanceOf: '0x70a08231',
  allowance: '0xdd62ed3e',
  approve: '0x095ea7b3',
  transfer: '0xa9059cbb',
  totalSupply: '0x18160ddd',
  totalFeesCollected: '0x60c6d8ae',
  mainnetLaunchGateOpen: '0x717ed141',
  founder: '0x4d853ee5',
  owner: '0x8da5cb5b',
  symbol: '0x95d89b41',
  name: '0x06fdde03',
  eventCount: '0x71be2e4a',
  narrativeCount: '0x86f63a49',
  totalDeeds: '0xdf9fd319',
  tokenCount: '0x9f181b5e',
  deployedTokens: '0xec81aadb',
  deployedTokensAlt: '0x01e8ff20',
  escrowCount: '0x675ac67a',
  upkeepCount: '0x7323f3d0',
  requestCount: '0x5badbe4c',
  serviceOrderCount: '0xab310fd2',
  nodeCount: '0x6da49b83',
  inspectTransactionSafety: '0x6af81b98',
  getPoolId: '0x2ef61c21',
  pools: '0xb5217bb4',
  addLiquidity: '0xcf6c62ea',
  swap: '0xfe029156',
});

// All 22 sealed Chain 777111 contracts in canonical deployment order
export const CONTRACTS_22_CATALOG = Object.freeze([
  { index: 1, key: 'ProvadiaNativeCoin', label: 'PRV Native Coin (ERC-20)', phase: 'Phase 1 · Spine', world: 'W02 Living Mint', address: '0x5FbDB2315678afecb367f032d93F642f64180aa3', role: 'Sovereign PRV ERC-20 supply, founder seal, launch gate & fee accounting.', metricLabel: 'Total Supply', metricSelector: SEL.totalSupply, metricType: 'prv' },
  { index: 2, key: 'ProvadiaChainGovernance', label: 'Chain Governance', phase: 'Phase 1 · Spine', world: 'W01 Sovereign Council', address: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512', role: 'On-chain constitutional governance, proposals & sealed owner ratification.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 3, key: 'ProvadiaDePINRegistry', label: 'DePIN Node Registry', phase: 'Phase 1 · Spine', world: 'W06 Infrastructure', address: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0', role: 'Physical compute, relay & validator node registration on Chain 777111.', metricLabel: 'Registered Nodes', metricSelector: SEL.nodeCount, metricType: 'uint' },
  { index: 4, key: 'ProvadiaOracleHub', label: 'Oracle Hub', phase: 'Phase 2 · Senses', world: 'W10 Observatory', address: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9', role: 'Verified price, telemetry & external feed attestations.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 5, key: 'ProvadiaEventTransport', label: 'Event Transport', phase: 'Phase 2 · Senses', world: 'W11 Signal Spine', address: '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707', role: 'Cross-world operational event bus & immutable civilization telemetry.', metricLabel: 'Operational Events', metricSelector: SEL.eventCount, metricType: 'uint' },
  { index: 6, key: 'ProvadiaNarrativeBus', label: 'Narrative Bus', phase: 'Phase 2 · Senses', world: 'W12 Chronicle', address: '0x0165878A594ca255338adfa4d48449f69242Eb8F', role: 'Living chronicle & story-state anchor across all 29 worlds.', metricLabel: 'Narrative Records', metricSelector: SEL.narrativeCount, metricType: 'uint' },
  { index: 7, key: 'ProvadiaVerifiableRandomness', label: 'Verifiable Randomness (VRF)', phase: 'Phase 2 · Senses', world: 'W14 Fortune Engine', address: '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853', role: 'Auditable on-chain randomness requests for quests, draws & mints.', metricLabel: 'VRF Requests', metricSelector: SEL.requestCount, metricType: 'uint' },
  { index: 8, key: 'ProvadiaAutomationKeepers', label: 'Automation Keepers', phase: 'Phase 2 · Senses', world: 'W18 Clockwork', address: '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6', role: 'Deterministic upkeep scheduling for autonomous civilization duties.', metricLabel: 'Active Upkeeps', metricSelector: SEL.upkeepCount, metricType: 'uint' },
  { index: 9, key: 'ProvadiaProvenanceAndNotary', label: 'Provenance & Notary', phase: 'Phase 3 · Memory', world: 'W07 Archive', address: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318', role: 'SHA-256 document, craft & artifact provenance notarization.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 10, key: 'ProvadiaChamberEscrow', label: 'Chamber of Trust Escrow', phase: 'Phase 4 · Hands', world: 'W09 Chamber of Trust', address: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788', role: 'Non-custodial code-locked buyer/seller/arbiter escrow settlement.', metricLabel: 'Escrow Orders', metricSelector: SEL.escrowCount, metricType: 'uint' },
  { index: 11, key: 'ProvadiaAtomicSwap', label: 'Atomic Swap', phase: 'Phase 4 · Hands', world: 'W04 Living Agora', address: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e', role: 'Single-transaction peer-to-peer ERC-20 / asset atomic exchange.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 12, key: 'ProvadiaMerchantCommerce', label: 'Merchant Commerce (80/20)', phase: 'Phase 4 · Hands', world: 'W19 Merchant Row', address: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0', role: 'On-chain shop tills with immutable 80% merchant / 20% house split.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 13, key: 'ProvadiaStreamingSubscriptions', label: 'Streaming Subscriptions', phase: 'Phase 4 · Hands', world: 'W19 Merchant Row', address: '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82', role: 'Per-second cancellable payment streams settled in PRV.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 14, key: 'ProvadiaTokenFactory', label: 'Token Factory (PMUSD Mint)', phase: 'Phase 4 · Hands', world: 'W02 Living Mint', address: '0x9A676e781A523b5d0C0e43731313A708CB607508', role: 'Deploys resident ERC-20 tokens including PMUSD (0x8e80...a493).', metricLabel: 'Factory Tokens', metricSelector: SEL.tokenCount, metricType: 'uint' },
  { index: 15, key: 'ProvadiaConstantProductDEX', label: 'Constant-Product DEX (0.30%)', phase: 'Phase 4 · Hands', world: 'W20 Sovereign Exchange', address: '0x0B306BF915C4d645ff596e518fAf3F9669b97016', role: 'Live x*y=k AMM for PRV <-> PMUSD with 0.30% LP fee & non-custodial swaps.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr', isDex: true },
  { index: 16, key: 'ProvadiaStakingAndFeeAbstraction', label: 'Staking & Fee Abstraction', phase: 'Phase 4 · Hands', world: 'W20 Sovereign Exchange', address: '0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1', role: 'PRV staking security pool & meta-tx fee relayer.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 17, key: 'ProvadiaIdentityAndNameService', label: 'Identity & Name Service', phase: 'Phase 5 · Identity', world: 'W03 Citizen Registry', address: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c', role: 'Sovereign citizen names, handles & non-custodial identity links.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 18, key: 'ProvadiaPropertyAndProductDeeds', label: 'Property & Product Deeds', phase: 'Phase 5 · Identity', world: 'W08 Estate & Deeds', address: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d', role: 'On-chain deeds for estates, craft seals & first-party software.', metricLabel: 'Deeds Minted', metricSelector: SEL.totalDeeds, metricType: 'uint' },
  { index: 19, key: 'ProvadiaScamAndAuditRegistry', label: 'Scam & Audit Registry (W29)', phase: 'Phase 6 · Immune', world: 'W29 Security Chamber', address: '0x59b670e9fA9D0A427751Af201D676719a970857b', role: 'Pre-transaction safety inspection & audit shield before signing.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 20, key: 'ProvadiaVaultOfEternity', label: 'Vault of Eternity', phase: 'Phase 6 · Immune', world: 'W28 Vault of Eternity', address: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1', role: 'Long-term sovereign reserve & archival treasury vault.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 21, key: 'ProvadiaSolanaBridgeAndCrossChain', label: 'Solana Bridge & Cross-Chain', phase: 'Phase 6 · Immune', world: 'W21 Harbor Bridge', address: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44', role: 'Canonical bridge anchor separating Chain 777111 & Solana Mainnet.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 22, key: 'ProvadiaVoiceTrinityAndMind', label: 'Voice Trinity & Mind', phase: 'Phase 6 · Immune', world: 'W16 Service Desk', address: '0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f', role: 'On-chain service order registry & Solnik mind settlement anchor.', metricLabel: 'Service Orders', metricSelector: SEL.serviceOrderCount, metricType: 'uint' },
]);

// ── API & RPC Helpers ────────────────────────────────────────────────────────
export function getApiBase() {
  const cfg = typeof window !== 'undefined' && window.__PROVADIA_SITE_CONFIG__;
  if (cfg && cfg.defaultApiBase) return String(cfg.defaultApiBase).replace(/\/$/, '');
  if (typeof window !== 'undefined') {
    const h = window.location.hostname || '';
    if (h === 'provadiacoin.com' || h.endsWith('.provadiacoin.com')) {
      return 'https://api.provadiacoin.com';
    }
  }
  return '';
}

export function getActiveRpcUrl() {
  if (typeof window === 'undefined') return CHAIN_777111.defaultRpcUrl;
  const qs = new URLSearchParams(window.location.search);
  let saved = '';
  try { saved = localStorage.getItem('provadia_rpc_url') || ''; } catch (_) {}
  if (window.location.protocol === 'https:' && saved.includes('127.0.0.1')) {
    saved = CHAIN_777111.defaultRpcUrl;
    try { localStorage.setItem('provadia_rpc_url', saved); } catch (_) {}
  }
  return qs.get('rpc') || saved || CHAIN_777111.defaultRpcUrl;
}

export function setActiveRpcUrl(url) {
  const clean = String(url || '').trim() || CHAIN_777111.defaultRpcUrl;
  try { localStorage.setItem('provadia_rpc_url', clean); } catch (_) {}
  return clean;
}

export async function fetchApiJson(path, timeoutMs = 8000) {
  const base = getApiBase();
  const candidates = base ? [base + path, path] : [path, 'https://api.provadiacoin.com' + path];
  for (const url of candidates) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, { cache: 'no-cache', signal: ctrl.signal });
      clearTimeout(t);
      if (r.ok) {
        const ct = r.headers.get('content-type') || '';
        if (ct.includes('json') || ct.includes('text/plain')) {
          return await r.json();
        }
      }
    } catch (_) {
      clearTimeout(t);
    }
  }
  return null;
}

export async function rpcCall(method, params = [], rpcUrl = getActiveRpcUrl(), timeoutMs = 8000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
      signal: ctrl.signal,
    });
    const j = await r.json();
    if (j.error) throw new Error(j.error.message || JSON.stringify(j.error));
    return j.result;
  } finally {
    clearTimeout(t);
  }
}

export async function rpcBatch(calls, rpcUrl = getActiveRpcUrl(), timeoutMs = 10000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const payload = calls.map((c, idx) => ({ jsonrpc: '2.0', id: idx + 1, method: c.method, params: c.params || [] }));
    const r = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    const arr = await r.json();
    const map = new Map();
    if (Array.isArray(arr)) {
      for (const item of arr) map.set(item.id, item);
    }
    return calls.map((_, i) => map.get(i + 1) || { error: { message: 'MISSING_RESPONSE' } });
  } finally {
    clearTimeout(t);
  }
}

// ── Pure-JS ABI Encoding / Decoding ──────────────────────────────────────────
export function strip0x(h) { return String(h || '').replace(/^0x/i, ''); }
export function padAddr(a) { return strip0x(a).toLowerCase().padStart(64, '0'); }
export function padUint(v) { return BigInt(v).toString(16).padStart(64, '0'); }
export function padBytes32(b) { return strip0x(b).padStart(64, '0').slice(0, 64); }

export function decodeWordBigInt(hex, wordIdx = 0) {
  const s = strip0x(hex);
  const w = s.slice(wordIdx * 64, (wordIdx + 1) * 64);
  if (!w || !/^[0-9a-fA-F]+$/.test(w)) return 0n;
  return BigInt('0x' + w);
}

export function decodeWordAddr(hex, wordIdx = 0) {
  const s = strip0x(hex);
  const w = s.slice(wordIdx * 64, (wordIdx + 1) * 64);
  return w.length === 64 ? ('0x' + w.slice(24)) : '0x0000000000000000000000000000000000000000';
}

export function decodeDynString(hex, byteOffset = 0) {
  const s = strip0x(hex);
  const start = Number(byteOffset) * 2;
  const lenHex = s.slice(start, start + 64);
  if (!lenHex || !/^[0-9a-fA-F]+$/.test(lenHex)) return '';
  const len = Number(BigInt('0x' + lenHex));
  if (!len || len > 4096) return '';
  const rawHex = s.slice(start + 64, start + 64 + len * 2);
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) bytes[i] = parseInt(rawHex.slice(i * 2, i * 2 + 2), 16) || 0;
  return new TextDecoder().decode(bytes);
}

export function parseUnits(str, decimals = 18) {
  const clean = String(str || '0').trim();
  if (!/^\d+(\.\d+)?$/.test(clean)) throw new Error('Enter a valid positive number.');
  const [wStr, fStr = ''] = clean.split('.');
  const scale = 10n ** BigInt(decimals);
  const frac = fStr.slice(0, decimals).padEnd(decimals, '0');
  return BigInt(wStr || '0') * scale + BigInt(frac || '0');
}

export function formatUnits(raw, decimals = 18, maxFrac = 4) {
  const v = BigInt(raw || 0n);
  const neg = v < 0n ? '-' : '';
  const abs = v < 0n ? -v : v;
  const scale = 10n ** BigInt(decimals);
  const whole = abs / scale;
  const frac = (abs % scale).toString().padStart(decimals, '0').slice(0, maxFrac);
  const wholeFmt = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return maxFrac > 0 ? `${neg}${wholeFmt}.${frac}` : `${neg}${wholeFmt}`;
}

export function shortAddr(addr, left = 6, right = 4) {
  const s = String(addr || '');
  if (s.length <= left + right + 3) return s;
  return `${s.slice(0, left)}…${s.slice(-right)}`;
}

export function encodeApprove(spender, amountWei) {
  return SEL.approve + padAddr(spender) + padUint(amountWei);
}

export function encodeTransfer(to, amountWei) {
  return SEL.transfer + padAddr(to) + padUint(amountWei);
}

export function encodeSwap(tokenIn, tokenOut, amountInWei, minOutWei) {
  return SEL.swap + padAddr(tokenIn) + padAddr(tokenOut) + padUint(amountInWei) + padUint(minOutWei);
}

export function encodeAddLiquidity(tokenA, tokenB, amountAWei, amountBWei) {
  return SEL.addLiquidity + padAddr(tokenA) + padAddr(tokenB) + padUint(amountAWei) + padUint(amountBWei);
}

// Exact constant-product AMM quote matching ProvadiaConstantProductDEX.sol lines 391-392 (0.30% LP fee)
export function computeAmmOut(amountInWei, reserveIn, reserveOut) {
  const aIn = BigInt(amountInWei || 0n);
  const rIn = BigInt(reserveIn || 0n);
  const rOut = BigInt(reserveOut || 0n);
  if (aIn <= 0n || rIn <= 0n || rOut <= 0n) return 0n;
  const inWithFee = aIn * 997n;
  return (inWithFee * rOut) / (rIn * 1000n + inWithFee);
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Live Chain 777111 Enumeration (All 22 Contracts + PMUSD + DEX Pool) ─────
export async function resolveLivePmusdAddress(rpcUrl = getActiveRpcUrl()) {
  const factoryAddr = '0x9A676e781A523b5d0C0e43731313A708CB607508';
  try {
    const countHex = await rpcCall('eth_call', [{ to: factoryAddr, data: SEL.tokenCount }, 'latest'], rpcUrl);
    const count = Number(decodeWordBigInt(countHex, 0));
    const maxCheck = Math.min(count, 16);
    for (let i = 1; i <= maxCheck; i += 1) {
      let raw = null;
      try {
        raw = await rpcCall('eth_call', [{ to: factoryAddr, data: SEL.deployedTokens + padUint(i) }, 'latest'], rpcUrl);
      } catch (_) {
        raw = await rpcCall('eth_call', [{ to: factoryAddr, data: SEL.deployedTokensAlt + padUint(i) }, 'latest'], rpcUrl);
      }
      if (!raw || raw === '0x') continue;
      const tokenAddr = decodeWordAddr(raw, 1);
      if (!tokenAddr || tokenAddr === '0x0000000000000000000000000000000000000000') continue;
      try {
        const symHex = await rpcCall('eth_call', [{ to: tokenAddr, data: SEL.symbol }, 'latest'], rpcUrl);
        const sym = decodeDynString(symHex, 32) || decodeDynString(symHex, 0);
        if (String(sym).trim().toUpperCase() === 'PMUSD') {
          return { address: tokenAddr, source: 'LIVE_TOKEN_FACTORY_QUERY' };
        }
      } catch (_) {}
    }
  } catch (_) {}
  // Fallback: verify bytecode on known PMUSD address
  try {
    const code = await rpcCall('eth_getCode', [CHAIN_777111.knownPmusdAddress, 'latest'], rpcUrl);
    if (code && code !== '0x' && code.length > 4) {
      return { address: CHAIN_777111.knownPmusdAddress, source: 'LIVE_BYTECODE_VERIFIED_PMUSD' };
    }
  } catch (_) {}
  return { address: null, available: false, source: 'PMUSD_UNAVAILABLE_NOT_REGISTERED_IN_FACTORY' };
}

export function readStepASingleFlightBadge() {
  const map = {
    IDLE: { label: 'Ready', tone: 'cyan' },
    PREPARING_WALLET: { label: 'Handed to Wallet', tone: 'gold' },
    SENT_TO_METAMASK: { label: 'Handed to Wallet', tone: 'gold' },
    AWAITING_RECEIPT: { label: 'Pending on Chain 777111', tone: 'cyan' },
    STATUS_UNKNOWN: { label: 'Pending on Chain 777111', tone: 'warn' },
    REJECTED: { label: 'Rejected by User', tone: 'warn' },
    CONFIRMED: { label: 'Confirmed on Chain 777111', tone: 'mint' },
  };
  try {
    const raw = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('provadia_step_a_handoff_v1'))
      || (typeof localStorage !== 'undefined' && localStorage.getItem('provadia_step_a_handoff_v1'));
    if (raw) {
      const parsed = JSON.parse(raw);
      const st = String(parsed?.status || 'IDLE').toUpperCase();
      return { status: st, ...(map[st] || map.IDLE) };
    }
  } catch (_) {}
  return { status: 'IDLE', ...map.IDLE };
}

export async function readDexPoolReserves(pmusdAddress, rpcUrl = getActiveRpcUrl()) {
  const prvAddr = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
  const dexAddr = '0x0B306BF915C4d645ff596e518fAf3F9669b97016';
  try {
    const pidHex = await rpcCall('eth_call', [{ to: dexAddr, data: SEL.getPoolId + padAddr(prvAddr) + padAddr(pmusdAddress) }, 'latest'], rpcUrl);
    if (!pidHex || pidHex === '0x') return null;
    const rawPool = await rpcCall('eth_call', [{ to: dexAddr, data: SEL.pools + padBytes32(pidHex) }, 'latest'], rpcUrl);
    if (!rawPool || rawPool === '0x') return null;
    const tokenA = decodeWordAddr(rawPool, 0).toLowerCase();
    const tokenB = decodeWordAddr(rawPool, 1).toLowerCase();
    const reserveA = decodeWordBigInt(rawPool, 2);
    const reserveB = decodeWordBigInt(rawPool, 3);
    const initialized = decodeWordBigInt(rawPool, 4) !== 0n;
    const prvIsA = tokenA === prvAddr.toLowerCase();
    return {
      poolId: pidHex,
      tokenA,
      tokenB,
      reservePrv: initialized ? (prvIsA ? reserveA : reserveB) : 0n,
      reservePmusd: initialized ? (prvIsA ? reserveB : reserveA) : 0n,
      initialized,
    };
  } catch (_) {
    return null;
  }
}

export async function fetchLiveChainAndContracts(rpcUrl = getActiveRpcUrl()) {
  // 1) Try house VPS endpoints in parallel (non-blocking if offline)
  const [contractsApi, explorerApi] = await Promise.all([
    fetchApiJson('/api/chain/contracts22', 6000),
    fetchApiJson('/api/chain/explorer?blocks=8', 6000),
  ]);

  let liveRead = false;
  let chainId = CHAIN_777111.chainId;
  let latestBlockNumber = null;
  let founderNativeWei = null;
  let bytecodeMap = new Map();
  let metricMap = new Map();
  let pmusdInfo = { address: CHAIN_777111.knownPmusdAddress, source: 'CANONICAL_PENDING' };
  let dexPool = null;
  let rpcSource = 'AWAITING_LIVE_NODE';

  // 2) Direct RPC batch to verify live bytecode & metrics on all 22 contracts
  try {
    const baseCalls = [
      { method: 'eth_chainId' },
      { method: 'eth_blockNumber' },
      { method: 'eth_getBalance', params: [CHAIN_777111.founderOwner, 'latest'] },
    ];
    const codeCalls = CONTRACTS_22_CATALOG.map((c) => ({ method: 'eth_getCode', params: [c.address, 'latest'] }));
    const metricCalls = CONTRACTS_22_CATALOG.map((c) => ({ method: 'eth_call', params: [{ to: c.address, data: c.metricSelector }, 'latest'] }));
    const res = await rpcBatch([...baseCalls, ...codeCalls, ...metricCalls], rpcUrl);

    if (res[0] && res[0].result) {
      chainId = Number(decodeWordBigInt(res[0].result, 0));
      latestBlockNumber = res[1] && res[1].result ? Number(decodeWordBigInt(res[1].result, 0)) : null;
      founderNativeWei = res[2] && res[2].result ? decodeWordBigInt(res[2].result, 0) : null;
      liveRead = chainId === CHAIN_777111.chainId;
      rpcSource = liveRead ? 'LIVE_DIRECT_RPC_777111' : `UNEXPECTED_CHAIN_${chainId}`;

      CONTRACTS_22_CATALOG.forEach((c, idx) => {
        const codeRes = res[3 + idx];
        const codeHex = codeRes && typeof codeRes.result === 'string' ? codeRes.result : '0x';
        const bytes = codeHex.length > 2 ? (codeHex.length - 2) / 2 : 0;
        bytecodeMap.set(c.key, { deployed: bytes > 0, bytes });

        const mRes = res[3 + CONTRACTS_22_CATALOG.length + idx];
        const raw = mRes && typeof mRes.result === 'string' ? mRes.result : null;
        metricMap.set(c.key, raw);
      });

      pmusdInfo = await resolveLivePmusdAddress(rpcUrl);
      dexPool = await readDexPoolReserves(pmusdInfo.address, rpcUrl);
    }
  } catch (_) {
    // Fall back to VPS API snapshot if browser cannot reach RPC directly
    if (explorerApi && explorerApi.liveRead) {
      liveRead = true;
      chainId = explorerApi.chainId || CHAIN_777111.chainId;
      latestBlockNumber = explorerApi.latestBlockNumber ?? null;
      rpcSource = 'LIVE_VPS_API_SNAPSHOT';
    }
  }

  // Merge API contract metadata if /api/chain/contracts22 returned extra fields
  const apiByKey = new Map();
  if (contractsApi && Array.isArray(contractsApi.contracts)) {
    for (const item of contractsApi.contracts) {
      if (item && item.key) apiByKey.set(item.key, item);
      else if (item && item.name) apiByKey.set(item.name, item);
    }
  }

  const contracts = CONTRACTS_22_CATALOG.map((c) => {
    const bc = bytecodeMap.get(c.key);
    const rawMetric = metricMap.get(c.key);
    const apiItem = apiByKey.get(c.key);
    let formattedMetric = 'AWAITING LIVE NODE';

    if (rawMetric && rawMetric !== '0x') {
      if (c.metricType === 'prv') formattedMetric = `${formatUnits(decodeWordBigInt(rawMetric, 0), 18, 2)} PRV`;
      else if (c.metricType === 'uint') formattedMetric = decodeWordBigInt(rawMetric, 0).toLocaleString();
      else if (c.metricType === 'addr') formattedMetric = shortAddr(decodeWordAddr(rawMetric, 0), 8, 6);
    } else if (apiItem && apiItem.liveMetric !== undefined && apiItem.liveMetric !== null) {
      formattedMetric = String(apiItem.liveMetric);
    } else if (explorerApi && explorerApi.liveRead && explorerApi.metrics) {
      const m = explorerApi.metrics;
      if (c.key === 'ProvadiaNativeCoin' && m.nativeSupplyPrv) formattedMetric = `${m.nativeSupplyPrv} PRV`;
      else if (c.key === 'ProvadiaEventTransport' && m.operationalEventsCount != null) formattedMetric = String(m.operationalEventsCount);
      else if (c.key === 'ProvadiaNarrativeBus' && m.narrativeEventsCount != null) formattedMetric = String(m.narrativeEventsCount);
      else if (c.key === 'ProvadiaPropertyAndProductDeeds' && m.deedsMintedCount != null) formattedMetric = String(m.deedsMintedCount);
      else if (c.key === 'ProvadiaTokenFactory' && m.factoryTokensCount != null) formattedMetric = String(m.factoryTokensCount);
      else if (c.key === 'ProvadiaChamberEscrow' && m.escrowsCount != null) formattedMetric = String(m.escrowsCount);
      else if (c.key === 'ProvadiaAutomationKeepers' && m.automationUpkeepsCount != null) formattedMetric = String(m.automationUpkeepsCount);
      else if (c.key === 'ProvadiaVerifiableRandomness' && m.vrfDrawsCount != null) formattedMetric = String(m.vrfDrawsCount);
      else if (c.key === 'ProvadiaVoiceTrinityAndMind' && m.world16OrdersCount != null) formattedMetric = String(m.world16OrdersCount);
      else if (c.key === 'ProvadiaDePINRegistry' && m.depinNodesCount != null) formattedMetric = String(m.depinNodesCount);
      else if (c.metricType === 'addr') formattedMetric = shortAddr(CHAIN_777111.founderOwner, 8, 6);
    }

    return {
      ...c,
      deployedOnChain: bc ? bc.deployed : Boolean(apiItem?.deployedOnChain ?? liveRead),
      bytecodeBytes: bc ? bc.bytes : (apiItem?.bytecodeBytes ?? null),
      liveMetricValue: formattedMetric,
    };
  });

  return {
    liveRead,
    rpcSource,
    rpcUrl,
    chainId,
    chainIdHex: `0x${chainId.toString(16)}`,
    latestBlockNumber,
    founderNativePrv: founderNativeWei !== null ? formatUnits(founderNativeWei, 18, 4) : (explorerApi?.metrics?.nativeFounderBalancePrv || null),
    contractsCount: contracts.length,
    contracts,
    pmusdAddress: pmusdInfo.address,
    pmusdSource: pmusdInfo.source,
    dexPool,
    explorerMetrics: explorerApi?.metrics || null,
    recentBlocks: explorerApi?.blocks || [],
    recentTxs: explorerApi?.recentTxs || [],
    fetchedAtUtc: new Date().toISOString(),
  };
}

// ── Non-Custodial EVM Wallet (MetaMask / window.ethereum) ────────────────────
export async function addOrSwitchChain777111(rpcUrl = getActiveRpcUrl()) {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('No EVM browser wallet detected (install MetaMask, Brave Wallet, or Rabby).');
  }
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: CHAIN_777111.chainIdHex }],
    });
    return { switched: true, added: false };
  } catch (err) {
    if (err && (err.code === 4902 || String(err.message || '').toLowerCase().includes('unrecognized chain'))) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: CHAIN_777111.chainIdHex,
          chainName: CHAIN_777111.shortName,
          nativeCurrency: { name: 'PROVADIA', symbol: 'PRV', decimals: 18 },
          rpcUrls: [rpcUrl],
          blockExplorerUrls: ['https://provadiacoin.com/blockchain.html'],
        }],
      });
      return { switched: true, added: true };
    }
    throw err;
  }
}

export async function connectMetaMask(autoSwitch = true) {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('No EVM wallet detected. Open in a browser with MetaMask or compatible EVM wallet.');
  }
  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  const address = Array.isArray(accounts) && accounts[0] ? accounts[0] : null;
  if (!address) throw new Error('Wallet connection returned no account.');
  let chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
  if (autoSwitch && String(chainIdHex).toLowerCase() !== CHAIN_777111.chainIdHex) {
    try {
      await addOrSwitchChain777111();
      chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
    } catch (_) {}
  }
  return {
    address,
    chainIdHex: String(chainIdHex || '').toLowerCase(),
    onChain777111: String(chainIdHex || '').toLowerCase() === CHAIN_777111.chainIdHex,
  };
}

export async function watchProvadiaToken(tokenAddress, symbol = 'PRV') {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask / EVM wallet not detected.');
  }
  return window.ethereum.request({
    method: 'wallet_watchAsset',
    params: {
      type: 'ERC20',
      options: {
        address: tokenAddress,
        symbol,
        decimals: 18,
        image: CHAIN_777111.coinLogo512,
      },
    },
  });
}

export async function readEvmBalances(address, pmusdAddress = null, rpcUrl = getActiveRpcUrl()) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(String(address || ''))) return null;
  const prvAddr = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
  const hasPmusd = /^0x[a-fA-F0-9]{40}$/.test(String(pmusdAddress || ''));
  const calls = [
    { method: 'eth_getBalance', params: [address, 'latest'] },
    { method: 'eth_call', params: [{ to: prvAddr, data: SEL.balanceOf + padAddr(address) }, 'latest'] },
  ];
  if (hasPmusd) {
    calls.push({ method: 'eth_call', params: [{ to: pmusdAddress, data: SEL.balanceOf + padAddr(address) }, 'latest'] });
  }
  const results = await rpcBatch(calls, rpcUrl);
  const [natRes, prvRes, pmusdRes] = results;
  const natOk = Boolean(natRes && !natRes.error && typeof natRes.result === 'string' && /^0x[0-9a-fA-F]+$/.test(natRes.result));
  const prvOk = Boolean(prvRes && !prvRes.error && typeof prvRes.result === 'string' && /^0x[0-9a-fA-F]{64,}$/.test(prvRes.result));
  const pmusdOk = Boolean(hasPmusd && pmusdRes && !pmusdRes.error && typeof pmusdRes.result === 'string' && /^0x[0-9a-fA-F]{64,}$/.test(pmusdRes.result));

  const nativePrvWei = natOk ? decodeWordBigInt(natRes.result, 0) : null;
  const erc20PrvWei = prvOk ? decodeWordBigInt(prvRes.result, 0) : null;
  const pmusdWei = pmusdOk ? decodeWordBigInt(pmusdRes.result, 0) : null;
  return {
    nativePrvWei,
    erc20PrvWei,
    pmusdWei,
    nativeAvailable: natOk,
    erc20Available: prvOk,
    pmusdAvailable: pmusdOk,
    nativePrv: natOk ? formatUnits(nativePrvWei, 18, 4) : 'UNAVAILABLE',
    erc20Prv: prvOk ? formatUnits(erc20PrvWei, 18, 4) : 'UNAVAILABLE',
    pmusd: pmusdOk ? formatUnits(pmusdWei, 18, 4) : (hasPmusd ? 'UNAVAILABLE' : 'UNAVAILABLE (Unregistered)'),
  };
}

export async function waitForEvmReceipt(txHash, rpcUrl = getActiveRpcUrl(), maxAttempts = 30) {
  for (let i = 0; i < maxAttempts; i += 1) {
    try {
      const rec = await rpcCall('eth_getTransactionReceipt', [txHash], rpcUrl, 5000);
      if (rec && rec.blockNumber) return rec;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 1200));
  }
  return null;
}

export async function executeDexSwapViaMetaMask({
  account,
  tokenIn,
  tokenOut,
  amountInWei,
  minOutWei,
  rpcUrl = getActiveRpcUrl(),
  onStep = () => {},
}) {
  if (!window.ethereum) throw new Error('MetaMask not detected.');
  const dexAddr = '0x0B306BF915C4d645ff596e518fAf3F9669b97016';

  onStep('Verifying Chain 777111 (0xbdb97) in your wallet…');
  const currentChain = String(await window.ethereum.request({ method: 'eth_chainId' }) || '').toLowerCase();
  if (currentChain !== CHAIN_777111.chainIdHex) {
    await addOrSwitchChain777111(rpcUrl);
  }

  onStep('Checking on-chain ERC-20 allowance for ProvadiaConstantProductDEX…');
  const allowHex = await rpcCall('eth_call', [{
    to: tokenIn,
    data: SEL.allowance + padAddr(account) + padAddr(dexAddr),
  }, 'latest'], rpcUrl);
  const currentAllowance = decodeWordBigInt(allowHex, 0);

  let approveTxHash = null;
  if (currentAllowance < BigInt(amountInWei)) {
    onStep('Step 1/2: Please sign ERC-20 Approve in MetaMask (non-custodial)…');
    approveTxHash = await window.ethereum.request({
      method: 'eth_sendTransaction',
      params: [{
        from: account,
        to: tokenIn,
        data: encodeApprove(dexAddr, amountInWei),
      }],
    });
    onStep(`Approval sent (${shortAddr(approveTxHash, 10, 6)}). Waiting for confirmation…`);
    await waitForEvmReceipt(approveTxHash, rpcUrl, 25);
  }

  onStep('Step 2/2: Please sign DEX Swap in MetaMask (direct on-chain settlement)…');
  const swapTxHash = await window.ethereum.request({
    method: 'eth_sendTransaction',
    params: [{
      from: account,
      to: dexAddr,
      data: encodeSwap(tokenIn, tokenOut, amountInWei, minOutWei),
    }],
  });
  onStep(`Swap submitted (${shortAddr(swapTxHash, 10, 6)}). Confirming on Chain 777111…`);
  const receipt = await waitForEvmReceipt(swapTxHash, rpcUrl, 30);
  return { approveTxHash, swapTxHash, receipt };
}

export async function inspectSafetyW29(targetAddress, amountPrv = '1', rpcUrl = getActiveRpcUrl()) {
  if (!/^0x[a-fA-F0-9]{40}$/.test(String(targetAddress || ''))) {
    return { ok: false, safe: false, reason: 'INVALID_0X_ADDRESS' };
  }
  const regAddr = '0x59b670e9fA9D0A427751Af201D676719a970857b';
  try {
    const wei = parseUnits(String(amountPrv || '1'), 18);
    const data = SEL.inspectTransactionSafety + padAddr(targetAddress) + padUint(wei);
    const [resHex, codeHex] = await Promise.all([
      rpcCall('eth_call', [{ to: regAddr, data }, 'latest'], rpcUrl),
      rpcCall('eth_getCode', [targetAddress, 'latest'], rpcUrl),
    ]);
    const clean = strip0x(resHex);
    const safe = clean.length >= 64 ? decodeWordBigInt(resHex, 0) !== 0n : true;
    const riskScore = clean.length >= 192 ? Number(decodeWordBigInt(resHex, 2)) : 0;
    const isContract = Boolean(codeHex && codeHex !== '0x' && codeHex.length > 2);
    return { ok: true, safe, riskScore, isContract, registry: regAddr };
  } catch (err) {
    return { ok: false, safe: false, reason: err.message || 'RPC_UNAVAILABLE' };
  }
}

// ── Live Solana Coin + Non-Custodial Phantom Wallet & Swap Engine ────────────
export async function fetchLiveSolanaCoin() {
  // 1) Try house VPS /api/coin/solana first
  const api = await fetchApiJson('/api/coin/solana', 7000);
  if (api && (api.liveRead || api.priceUsd != null || api.reserveUsd != null)) {
    return {
      liveRead: Boolean(api.liveRead),
      source: api.source || 'LIVE_VPS_SOLANA_FEED',
      priceUsd: api.priceUsd ?? null,
      priceSol: api.priceSol ?? null,
      fdvUsd: api.fdvUsd ?? null,
      reserveUsd: api.reserveUsd ?? api.liquidityUsd ?? null,
      volume24hUsd: api.volume24hUsd ?? null,
      priceChange24hPct: api.priceChange24hPct ?? null,
      supplyUi: api.supplyUi || '1,000,000,000',
      founderBalanceUi: api.founderBalanceUi || SOLANA_COIN.founderHoldingNote,
      fetchedAtUtc: api.fetchedAtUtc || new Date().toISOString(),
    };
  }
  // 2) Fallback: direct public GeckoTerminal pool read (zero keys)
  try {
    const r = await fetch(SOLANA_COIN.geckoTerminalPoolApi, { cache: 'no-cache' });
    if (r.ok) {
      const j = await r.json();
      const attr = j?.data?.attributes || {};
      return {
        liveRead: true,
        source: 'LIVE_GECKOTERMINAL_POOL',
        priceUsd: attr.base_token_price_usd ? Number(attr.base_token_price_usd) : null,
        priceSol: attr.base_token_price_native_currency ? Number(attr.base_token_price_native_currency) : null,
        fdvUsd: attr.fdv_usd ? Number(attr.fdv_usd) : null,
        reserveUsd: attr.reserve_in_usd ? Number(attr.reserve_in_usd) : null,
        volume24hUsd: attr.volume_usd?.h24 ? Number(attr.volume_usd.h24) : null,
        priceChange24hPct: attr.price_change_percentage?.h24 ? Number(attr.price_change_percentage.h24) : null,
        supplyUi: '1,000,000,000',
        founderBalanceUi: SOLANA_COIN.founderHoldingNote,
        fetchedAtUtc: new Date().toISOString(),
      };
    }
  } catch (_) {}

  return {
    liveRead: false,
    source: 'AWAITING_LIVE_SOLANA_FEED',
    priceUsd: null,
    priceSol: null,
    fdvUsd: null,
    reserveUsd: null,
    volume24hUsd: null,
    priceChange24hPct: null,
    supplyUi: '1,000,000,000',
    founderBalanceUi: SOLANA_COIN.founderHoldingNote,
    fetchedAtUtc: new Date().toISOString(),
  };
}

export function getPhantomProvider() {
  if (typeof window === 'undefined') return null;
  if (window.phantom && window.phantom.solana && window.phantom.solana.isPhantom) return window.phantom.solana;
  if (window.solana && window.solana.isPhantom) return window.solana;
  if (window.solflare && window.solflare.isSolflare) return window.solflare;
  return null;
}

export async function connectPhantom() {
  const provider = getPhantomProvider();
  if (!provider) {
    throw new Error('Phantom / Solana wallet extension not detected. Install Phantom in Chrome/Brave/Edge.');
  }
  const resp = await provider.connect();
  const publicKey = resp?.publicKey?.toString?.() || provider.publicKey?.toString?.();
  if (!publicKey) throw new Error('Phantom did not return a public key.');
  return { publicKey, provider };
}

export async function readSolanaWalletBalances(publicKeyStr) {
  const rpcs = [
    'https://api.mainnet-beta.solana.com',
    'https://solana-rpc.publicnode.com',
  ];
  for (const endpoint of rpcs) {
    try {
      const body = [
        { jsonrpc: '2.0', id: 1, method: 'getBalance', params: [publicKeyStr] },
        {
          jsonrpc: '2.0',
          id: 2,
          method: 'getTokenAccountsByOwner',
          params: [
            publicKeyStr,
            { mint: SOLANA_COIN.mint },
            { encoding: 'jsonParsed' },
          ],
        },
      ];
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!r.ok) continue;
      const arr = await r.json();
      if (!Array.isArray(arr)) continue;
      const solRes = arr.find((x) => x.id === 1);
      const tokRes = arr.find((x) => x.id === 2);
      const lamports = solRes?.result?.value ?? null;
      let provadiaUi = 0;
      const accounts = tokRes?.result?.value || [];
      for (const acc of accounts) {
        const amt = acc?.account?.data?.parsed?.info?.tokenAmount?.uiAmount;
        if (typeof amt === 'number') provadiaUi += amt;
      }
      return {
        liveRead: lamports !== null,
        rpc: endpoint,
        solBalance: lamports !== null ? lamports / 1e9 : null,
        provadiaBalance: provadiaUi,
      };
    } catch (_) {}
  }
  return { liveRead: false, rpc: null, solBalance: null, provadiaBalance: null };
}

export async function fetchJupiterQuote({ inputMint, outputMint, amountRaw, slippageBps = 100 }) {
  const endpoints = [
    `https://lite-api.jup.ag/swap/v1/quote?inputMint=${encodeURIComponent(inputMint)}&outputMint=${encodeURIComponent(outputMint)}&amount=${encodeURIComponent(String(amountRaw))}&slippageBps=${slippageBps}`,
    `https://quote-api.jup.ag/v6/quote?inputMint=${encodeURIComponent(inputMint)}&outputMint=${encodeURIComponent(outputMint)}&amount=${encodeURIComponent(String(amountRaw))}&slippageBps=${slippageBps}`,
  ];
  let lastErr = 'Quote API unavailable';
  for (const url of endpoints) {
    try {
      const r = await fetch(url, { cache: 'no-cache' });
      const j = await r.json();
      if (r.ok && j && j.outAmount) {
        return { ok: true, endpoint: url.split('?')[0], quote: j };
      }
      if (j && (j.error || j.message)) lastErr = j.error || j.message;
    } catch (e) {
      lastErr = e.message || String(e);
    }
  }
  return { ok: false, error: lastErr, quote: null };
}

function base64ToUint8Array(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function buildAndSignJupiterSwap({ provider, userPublicKey, quoteResponse, onStep = () => {} }) {
  if (!provider || !userPublicKey) throw new Error('Connect Phantom wallet first.');
  if (!quoteResponse) throw new Error('Fetch a live quote first.');

  onStep('Building non-custodial Solana swap transaction via Jupiter router…');
  const swapEndpoints = [
    'https://lite-api.jup.ag/swap/v1/swap',
    'https://quote-api.jup.ag/v6/swap',
  ];
  let swapTxB64 = null;
  let lastErr = 'Swap transaction builder unavailable';
  for (const url of swapEndpoints) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteResponse,
          userPublicKey,
          wrapAndUnwrapSol: true,
          dynamicComputeUnitLimit: true,
          prioritizationFeeLamports: 'auto',
        }),
      });
      const j = await r.json();
      if (r.ok && j && j.swapTransaction) {
        swapTxB64 = j.swapTransaction;
        break;
      }
      if (j && (j.error || j.message)) lastErr = j.error || j.message;
    } catch (e) {
      lastErr = e.message || String(e);
    }
  }
  if (!swapTxB64) throw new Error(lastErr);

  const txBytes = base64ToUint8Array(swapTxB64);
  onStep('Opening Phantom for your direct signature (zero custody)…');

  // Phantom supports signAndSendTransaction with serialized VersionedTransaction bytes or Transaction object
  if (typeof provider.request === 'function') {
    try {
      const res = await provider.request({
        method: 'signAndSendTransaction',
        params: { message: swapTxB64 },
      });
      if (res && res.signature) {
        return { signature: res.signature, solscanUrl: `https://solscan.io/tx/${res.signature}` };
      }
    } catch (reqErr) {
      // If user explicitly rejected, stop immediately
      if (reqErr && (reqErr.code === 4001 || /reject/i.test(String(reqErr.message || '')))) {
        throw new Error('Transaction rejected in Phantom wallet.');
      }
    }
  }

  // Fallback: if @solana/web3.js is attached or provider accepts raw bytes
  if (typeof provider.signAndSendTransaction === 'function') {
    const txObj = typeof window !== 'undefined' && window.solanaWeb3?.VersionedTransaction
      ? window.solanaWeb3.VersionedTransaction.deserialize(txBytes)
      : { serialize: () => txBytes, rawBytes: txBytes };
    const res = await provider.signAndSendTransaction(txObj);
    const sig = typeof res === 'string' ? res : res?.signature;
    if (sig) return { signature: sig, solscanUrl: `https://solscan.io/tx/${sig}` };
  }

  throw new Error('Wallet extension did not accept raw VersionedTransaction signing. You may also execute the exact same pool swap on Jupiter or Pump.fun directly.');
}

// ── Blockchain News & Media Feeds (Honest Live / Stale / Unavailable) ────────
export async function fetchBlockchainNews() {
  const endpoints = ['/api/blockchain/news', '/api/v18/news/blockchain'];
  for (const ep of endpoints) {
    const data = await fetchApiJson(ep, 7000);
    if (data && (Array.isArray(data.items) || Array.isArray(data.articles))) {
      const items = data.items || data.articles || [];
      return {
        status: data.status || (items.length ? 'LIVE' : 'UNAVAILABLE'),
        items,
        sources: data.sources || [],
        fetchedAtUtc: data.fetchedAtUtc || new Date().toISOString(),
        endpoint: ep,
      };
    }
  }
  return {
    status: 'UNAVAILABLE',
    items: [],
    sources: [],
    fetchedAtUtc: new Date().toISOString(),
    endpoint: null,
  };
}

export async function fetchBlockchainMedia() {
  const api = await fetchApiJson('/api/blockchain/media', 6000);
  const canonicalMedia = [
    {
      id: 'provadia-living-coin-nft',
      category: 'HOUSE COIN FILM',
      title: LIVING_COIN_NFT.name,
      description: 'Official 1-of-1 Living Coin NFT motion artwork stored permanently on Irys / Arweave.',
      mediaType: 'video',
      mediaUrl: LIVING_COIN_NFT.filmUrl,
      posterUrl: LIVING_COIN_NFT.coverUrl,
      externalUrl: LIVING_COIN_NFT.magicEdenUrl,
      externalLabel: 'Magic Eden ↗',
    },
    {
      id: 'provadia-eye-globe-film',
      category: 'HOUSE CINEMA',
      title: GLOBE_FILM_MEDIA.title,
      description: 'Endlessly looping Founder Globe Film hosted on the House VPS HTTPS CDN ($0 playback cost).',
      mediaType: 'video',
      mediaUrl: GLOBE_FILM_MEDIA.url,
      posterUrl: '/icons/provadia-coin-512.png',
      externalUrl: GLOBE_FILM_MEDIA.screenPath,
      externalLabel: 'Open Globe Film Screen →',
    },
  ];
  const extra = api && Array.isArray(api.items) ? api.items : (api && Array.isArray(api.media) ? api.media : []);
  const seen = new Set(canonicalMedia.map((m) => m.id));
  const merged = [...canonicalMedia];
  for (const m of extra) {
    if (m && !seen.has(m.id)) {
      seen.add(m.id);
      merged.push(m);
    }
  }
  return {
    status: api ? (api.status || 'LIVE') : 'HOUSE_CANONICAL_ONLY',
    items: merged,
    fetchedAtUtc: api?.fetchedAtUtc || new Date().toISOString(),
  };
}

// ── AI Surfer 5-Phase Choreography Ribbon ────────────────────────────────────
export const SURFER_PHASES = Object.freeze([
  { id: 'PRESENT', label: '1. PRESENT', hint: 'Whole system overview at rest' },
  { id: 'SEPARATE', label: '2. SEPARATE', hint: 'Isolate live layers & contracts' },
  { id: 'EXPLAIN', label: '3. EXPLAIN', hint: 'Inspect live on-chain truth & rules' },
  { id: 'OPERATE', label: '4. OPERATE', hint: 'Connect wallet & sign directly' },
  { id: 'REASSEMBLE', label: '5. REASSEMBLE', hint: 'Unified sovereign view' },
]);

export function mountSurferRibbon(containerEl, onPhaseChange = () => {}) {
  if (!containerEl) return;
  let active = 'PRESENT';
  containerEl.className = 'surfer-ribbon';
  containerEl.setAttribute('role', 'tablist');
  containerEl.setAttribute('aria-label', 'AI Surfer Choreography');

  function render() {
    containerEl.innerHTML = SURFER_PHASES.map((p) => `
      <button type="button" role="tab" aria-selected="${p.id === active}" class="surfer-step ${p.id === active ? 'active' : ''}" data-phase="${p.id}" title="${escapeHtml(p.hint)}">
        <span class="surfer-dot"></span>${escapeHtml(p.label)}
      </button>
    `).join('') + `<span class="surfer-hint" id="surfer-phase-hint">${escapeHtml(SURFER_PHASES.find((x) => x.id === active)?.hint || '')}</span>`;

    containerEl.querySelectorAll('.surfer-step').forEach((btn) => {
      btn.addEventListener('click', () => {
        active = btn.getAttribute('data-phase') || 'PRESENT';
        render();
        onPhaseChange(active);
      });
    });
  }
  render();
  return {
    setPhase(phase) {
      active = phase;
      render();
      onPhaseChange(active);
    },
  };
}

// ── Unified Organization Law Top Navigation Bar (Auto-adopts @architect) ─────
const ORG_LAW_SCREENS = [
  { id: 'city', label: 'City', href: '/' },
  { id: 'w13', label: 'World 13', href: '/w13_social_universe.html' },
  { id: 'eye', label: 'Eye #501', href: '/eye_of_eternity.html' },
  { id: 'film', label: 'Globe Film', href: '/globe_film.html' },
  { id: 'blockchain', label: 'Blockchain', href: '/blockchain.html' },
  { id: 'contracts', label: '22 Contracts', href: '/contracts_22.html' },
  { id: 'coin', label: 'Solana Coin', href: '/coin.html' },
  { id: 'wallet', label: 'Wallet', href: '/wallet.html' },
  { id: 'nervous', label: 'Nervous System', href: '/nervous_system.html' },
  { id: 'myhome', label: 'MY PROVADIA', href: '/my_home.html' },
];

export async function mountOrgLawNav(activeScreenId, containerSelector = '#provadia-org-nav') {
  const host = typeof document !== 'undefined' ? document.querySelector(containerSelector) : null;
  // Try @architect's canonical Organization Law nav module first
  try {
    const mod = await import('/js/provadia_screens_nav_v18.mjs');
    if (mod && typeof mod.mountProvadiaScreensNav === 'function') {
      mod.mountProvadiaScreensNav({ activeScreen: activeScreenId, target: host || document.body });
      return;
    }
    if (mod && typeof mod.initProvadiaScreensNav === 'function') {
      mod.initProvadiaScreensNav(activeScreenId);
      return;
    }
  } catch (_) {
    // Graceful built-in fallback matching Organization Law aesthetic
  }
  if (!host) return;
  host.innerHTML = `
    <nav class="org-nav-bar" aria-label="PROVADIA Organization Law Navigation">
      <a class="org-nav-brand" href="/">
        <img src="/icons/provadia-coin-192.png" alt="PROVADIA Coin" width="32" height="32" />
        <span><strong>PROVADIA</strong><small>ORGANIZATION LAW · v18.0</small></span>
      </a>
      <div class="org-nav-links">
        ${ORG_LAW_SCREENS.map((s) => `
          <a class="org-nav-link ${s.id === activeScreenId ? 'active' : ''}" href="${s.href}" ${s.id === activeScreenId ? 'aria-current="page"' : ''}>${escapeHtml(s.label)}</a>
        `).join('')}
      </div>
    </nav>
  `;
}
