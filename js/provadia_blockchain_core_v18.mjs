/* ============================================================================
 * PROVADIA v18.0 (FILE 237) — SHARED BLOCKCHAIN, 22 CONTRACTS, COIN & WALLET CORE
 * (STAGING TRUTH & FREEZE HARDENING)
 * ----------------------------------------------------------------------------
 * Strict Guarantees:
 *  - Solana Mainnet (PROVADIA Token-2022) and Chain 777111 (0xbdb97, PRV) are
 *    kept strictly separate and never blended.
 *  - Verifies on-chain ProvadiaTokenFactory registration + non-empty bytecode +
 *    symbol() === 'PMUSD' before calling PMUSD registered or live (never falls
 *    back to the wiped historical 0x8e80...a493 address).
 *  - Verifies ProvadiaConstantProductDEX pool initialized === true and non-zero
 *    reserves before calling the pool initialized.
 *  - Never coerces failed, empty ('0x'), or reverted reads to 0.
 *  - Cross-chain bridge and public-money activity remain strictly FROZEN.
 * ============================================================================ */

export const PUBLIC_MONEY_FROZEN = true;
export const BRIDGE_FROZEN = true;
export const READ_FAILED_LABEL = 'READ FAILED';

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
  historicalWipedPmusdReference: '0x8e80ffe6dc044f4a766afd6e5a8732fe0977a493',
  coinLogo512: 'https://provadiacoin.com/icons/provadia-coin-512.png',
  coinLogo192: '/icons/provadia-coin-192.png',
  coinLogo128: '/icons/provadia-coin-128.png',
  dexFeeBps: 30,
  publicMoneyFrozen: PUBLIC_MONEY_FROZEN,
  bridgeFrozen: BRIDGE_FROZEN,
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

export const CONTRACTS_22_CATALOG = Object.freeze([
  { index: 1, key: 'ProvadiaNativeCoin', label: 'PRV Native Coin (ERC-20)', phase: 'Phase 1 · Spine', world: 'W02 Living Mint', address: '0x5FbDB2315678afecb367f032d93F642f64180aa3', role: 'Sovereign PRV ERC-20 supply, founder seal, launch gate & fee accounting.', metricLabel: 'Total Supply', metricSelector: SEL.totalSupply, metricType: 'prv' },
  { index: 2, key: 'ProvadiaChainGovernance', label: 'Chain Governance', phase: 'Phase 1 · Spine', world: 'W01 Sovereign Council', address: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512', role: 'On-chain constitutional governance, proposals & sealed owner ratification.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 3, key: 'ProvadiaDePINRegistry', label: 'DePIN Node Registry', phase: 'Phase 1 · Spine', world: 'W06 Infrastructure', address: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0', role: 'Physical compute, relay & validator node registration on Chain 777111.', metricLabel: 'Registered Nodes', metricSelector: SEL.nodeCount, metricType: 'uint' },
  { index: 4, key: 'ProvadiaOracleHub', label: 'Oracle Hub', phase: 'Phase 2 · Senses', world: 'W10 Observatory', address: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9', role: 'Verified price, telemetry & external feed attestations.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 5, key: 'ProvadiaEventTransport', label: 'Event Transport', phase: 'Phase 2 · Senses', world: 'W11 Signal Spine', address: '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707', role: 'Cross-world operational event bus & immutable civilization telemetry.', metricLabel: 'Operational Events', metricSelector: SEL.eventCount, metricType: 'uint' },
  { index: 6, key: 'ProvadiaNarrativeBus', label: 'Narrative Bus', phase: 'Phase 2 · Senses', world: 'W12 Chronicle', address: '0x0165878A594ca255338adfa4d48449f69242Eb8F', role: 'Living chronicle & story-state anchor across all 29 worlds.', metricLabel: 'Narrative Records', metricSelector: SEL.narrativeCount, metricType: 'uint' },
  { index: 7, key: 'ProvadiaVerifiableRandomness', label: 'Verifiable Randomness (VRF)', phase: 'Phase 2 · Senses', world: 'W14 Fortune Engine', address: '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853', role: 'Auditable on-chain randomness requests for quests & draws.', metricLabel: 'VRF Requests', metricSelector: SEL.requestCount, metricType: 'uint' },
  { index: 8, key: 'ProvadiaAutomationKeepers', label: 'Automation Keepers', phase: 'Phase 2 · Senses', world: 'W18 Clockwork', address: '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6', role: 'Deterministic upkeep scheduling for autonomous civilization duties.', metricLabel: 'Active Upkeeps', metricSelector: SEL.upkeepCount, metricType: 'uint' },
  { index: 9, key: 'ProvadiaProvenanceAndNotary', label: 'Provenance & Notary', phase: 'Phase 3 · Memory', world: 'W07 Archive', address: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318', role: 'SHA-256 document, craft & artifact provenance notarization.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 10, key: 'ProvadiaChamberEscrow', label: 'Chamber of Trust Escrow', phase: 'Phase 4 · Hands', world: 'W09 Chamber of Trust', address: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788', role: 'Non-custodial buyer/seller/arbiter escrow contract (public-money activity frozen).', metricLabel: 'Escrow Orders', metricSelector: SEL.escrowCount, metricType: 'uint', frozen: true, freezeReason: 'PUBLIC-MONEY FROZEN' },
  { index: 11, key: 'ProvadiaAtomicSwap', label: 'Atomic Swap', phase: 'Phase 4 · Hands', world: 'W04 Living Agora', address: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e', role: 'Peer-to-peer ERC-20 atomic exchange contract (public-money activity frozen).', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr', frozen: true, freezeReason: 'PUBLIC-MONEY FROZEN' },
  { index: 12, key: 'ProvadiaMerchantCommerce', label: 'Merchant Commerce (80/20)', phase: 'Phase 4 · Hands', world: 'W19 Merchant Row', address: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0', role: 'On-chain shop settlement contract (public-money activity frozen).', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr', frozen: true, freezeReason: 'PUBLIC-MONEY FROZEN' },
  { index: 13, key: 'ProvadiaStreamingSubscriptions', label: 'Streaming Subscriptions', phase: 'Phase 4 · Hands', world: 'W19 Merchant Row', address: '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82', role: 'Per-second cancellable PRV payment stream contract (public-money activity frozen).', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr', frozen: true, freezeReason: 'PUBLIC-MONEY FROZEN' },
  { index: 14, key: 'ProvadiaTokenFactory', label: 'Token Factory', phase: 'Phase 4 · Hands', world: 'W02 Living Mint', address: '0x9A676e781A523b5d0C0e43731313A708CB607508', role: 'Deploys ERC-20 tokens on Chain 777111; PMUSD registration verified dynamically via tokenCount().', metricLabel: 'Registered Tokens', metricSelector: SEL.tokenCount, metricType: 'uint' },
  { index: 15, key: 'ProvadiaConstantProductDEX', label: 'Constant-Product DEX (0.30%)', phase: 'Phase 4 · Hands', world: 'W20 Sovereign Exchange', address: '0x0B306BF915C4d645ff596e518fAf3F9669b97016', role: 'x*y=k AMM contract (0.30% LP fee); pool initialization checked on-chain, public-money swaps frozen.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr', isDex: true, frozen: true, freezeReason: 'PUBLIC-MONEY FROZEN' },
  { index: 16, key: 'ProvadiaStakingAndFeeAbstraction', label: 'Staking & Fee Abstraction', phase: 'Phase 4 · Hands', world: 'W20 Sovereign Exchange', address: '0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1', role: 'PRV staking & meta-tx fee relayer contract (public-money activity frozen).', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr', frozen: true, freezeReason: 'PUBLIC-MONEY FROZEN' },
  { index: 17, key: 'ProvadiaIdentityAndNameService', label: 'Identity & Name Service', phase: 'Phase 5 · Identity', world: 'W03 Citizen Registry', address: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c', role: 'Sovereign citizen names, handles & non-custodial identity links.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 18, key: 'ProvadiaPropertyAndProductDeeds', label: 'Property & Product Deeds', phase: 'Phase 5 · Identity', world: 'W08 Estate & Deeds', address: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d', role: 'On-chain deeds registry for estates, craft seals & software.', metricLabel: 'Deeds Count', metricSelector: SEL.totalDeeds, metricType: 'uint' },
  { index: 19, key: 'ProvadiaScamAndAuditRegistry', label: 'Scam & Audit Registry (W29)', phase: 'Phase 6 · Immune', world: 'W29 Security Chamber', address: '0x59b670e9fA9D0A427751Af201D676719a970857b', role: 'Pre-transaction safety inspection & audit shield before signing.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr' },
  { index: 20, key: 'ProvadiaVaultOfEternity', label: 'Vault of Eternity', phase: 'Phase 6 · Immune', world: 'W28 Vault of Eternity', address: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1', role: 'Long-term sovereign reserve & archival treasury vault (frozen).', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr', frozen: true, freezeReason: 'PUBLIC-MONEY FROZEN' },
  { index: 21, key: 'ProvadiaSolanaBridgeAndCrossChain', label: 'Solana Bridge & Cross-Chain (FROZEN)', phase: 'Phase 6 · Immune', world: 'W21 Harbor Bridge', address: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44', role: 'Cross-chain bridge contract — STRICTLY FROZEN. Solana and Chain 777111 remain separate.', metricLabel: 'Owner Seal', metricSelector: SEL.owner, metricType: 'addr', frozen: true, isBridge: true, freezeReason: 'BRIDGE FROZEN' },
  { index: 22, key: 'ProvadiaVoiceTrinityAndMind', label: 'Voice Trinity & Mind', phase: 'Phase 6 · Immune', world: 'W16 Service Desk', address: '0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f', role: 'On-chain service order registry & Solnik mind anchor.', metricLabel: 'Service Orders', metricSelector: SEL.serviceOrderCount, metricType: 'uint' },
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
  const candidates = base ? [base + path, path] : [path];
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
    if (!r.ok) throw new Error(`HTTP_${r.status}`);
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
    if (!r.ok) throw new Error(`HTTP_${r.status}`);
    const arr = await r.json();
    if (Array.isArray(arr)) {
      const map = new Map();
      for (const item of arr) map.set(item.id, item);
      return calls.map((_, i) => map.get(i + 1) || { error: { message: 'MISSING_RESPONSE' } });
    }
    throw new Error('NON_ARRAY_BATCH_RESPONSE');
  } catch (_) {
    // Fallback to individual parallel calls if RPC endpoint does not support JSON-RPC batching
    const settled = await Promise.allSettled(
      calls.map((c) => rpcCall(c.method, c.params || [], rpcUrl, timeoutMs))
    );
    return settled.map((s) => (s.status === 'fulfilled'
      ? { result: s.value }
      : { error: { message: s.reason?.message || 'RPC_CALL_FAILED' } }));
  } finally {
    clearTimeout(t);
  }
}

// ── Pure-JS Strict ABI Encoding / Decoding (NEVER coerces failed reads to 0) ─
export function strip0x(h) { return String(h || '').replace(/^0x/i, ''); }
export function padAddr(a) { return strip0x(a).toLowerCase().padStart(64, '0'); }
export function padUint(v) { return BigInt(v).toString(16).padStart(64, '0'); }
export function padBytes32(b) { return strip0x(b).padStart(64, '0').slice(0, 64); }

export function hasDeployedBytecode(codeHex) {
  return typeof codeHex === 'string' && /^0x[0-9a-fA-F]+$/.test(codeHex) && codeHex.length > 2;
}

export function parseHexQuantityStrict(hex) {
  if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]+$/.test(hex)) return null;
  try { return BigInt(hex); } catch (_) { return null; }
}

export function decodeWordBigIntStrict(hex, wordIdx = 0) {
  if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]+$/.test(hex)) return null;
  const s = strip0x(hex);
  const start = wordIdx * 64;
  if (s.length < start + 64) return null;
  const w = s.slice(start, start + 64);
  try { return BigInt('0x' + w); } catch (_) { return null; }
}

export function decodeWordAddrStrict(hex, wordIdx = 0) {
  if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]+$/.test(hex)) return null;
  const s = strip0x(hex);
  const start = wordIdx * 64;
  if (s.length < start + 64) return null;
  return '0x' + s.slice(start + 24, start + 64);
}

// Legacy compatibility exports kept only for valid pre-checked words; return null if invalid
export function decodeWordBigInt(hex, wordIdx = 0) {
  const v = decodeWordBigIntStrict(hex, wordIdx);
  if (v === null) throw new Error('ABI_WORD_DECODE_FAILED');
  return v;
}

export function decodeWordAddr(hex, wordIdx = 0) {
  return decodeWordAddrStrict(hex, wordIdx) || '0x0000000000000000000000000000000000000000';
}

export function decodeDynString(hex, byteOffset = 0) {
  const s = strip0x(hex);
  const start = Number(byteOffset) * 2;
  const lenHex = s.slice(start, start + 64);
  if (!lenHex || lenHex.length < 64 || !/^[0-9a-fA-F]+$/.test(lenHex)) return '';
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
  if (raw === null || raw === undefined) return READ_FAILED_LABEL;
  const v = BigInt(raw);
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
  if (!s) return '—';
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

export function computeAmmOut(amountInWei, reserveIn, reserveOut) {
  if (amountInWei === null || reserveIn === null || reserveOut === null) return 0n;
  const aIn = BigInt(amountInWei);
  const rIn = BigInt(reserveIn);
  const rOut = BigInt(reserveOut);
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

// ── Strict On-Chain PMUSD Registration & DEX Pool Initialization Checks ─────
export async function resolveLivePmusdAddress(rpcUrl = getActiveRpcUrl()) {
  const factoryAddr = '0x9A676e781A523b5d0C0e43731313A708CB607508';
  try {
    const factoryCode = await rpcCall('eth_getCode', [factoryAddr, 'latest'], rpcUrl);
    if (!hasDeployedBytecode(factoryCode)) {
      return { address: null, registered: false, available: false, tokenCount: null, status: 'NOT_REGISTERED', source: 'FACTORY_BYTECODE_ABSENT' };
    }
    const countHex = await rpcCall('eth_call', [{ to: factoryAddr, data: SEL.tokenCount }, 'latest'], rpcUrl);
    const countBig = decodeWordBigIntStrict(countHex, 0);
    if (countBig === null) {
      return { address: null, registered: false, available: false, tokenCount: null, status: 'READ_FAILED', source: 'FACTORY_TOKEN_COUNT_READ_FAILED' };
    }
    const count = Number(countBig);
    if (count <= 0) {
      return { address: null, registered: false, available: false, tokenCount: 0, status: 'NOT_REGISTERED', source: 'FACTORY_TOKEN_COUNT_ZERO' };
    }
    const maxCheck = Math.min(count, 16);
    for (let i = 1; i <= maxCheck; i += 1) {
      let raw = null;
      try {
        raw = await rpcCall('eth_call', [{ to: factoryAddr, data: SEL.deployedTokens + padUint(i) }, 'latest'], rpcUrl);
      } catch (_) {
        raw = await rpcCall('eth_call', [{ to: factoryAddr, data: SEL.deployedTokensAlt + padUint(i) }, 'latest'], rpcUrl);
      }
      if (!raw || raw === '0x') continue;
      const tokenAddr = decodeWordAddrStrict(raw, 1);
      if (!tokenAddr || tokenAddr === '0x0000000000000000000000000000000000000000') continue;
      const codeHex = await rpcCall('eth_getCode', [tokenAddr, 'latest'], rpcUrl);
      if (!hasDeployedBytecode(codeHex)) continue;
      const symHex = await rpcCall('eth_call', [{ to: tokenAddr, data: SEL.symbol }, 'latest'], rpcUrl);
      const sym = decodeDynString(symHex, 32) || decodeDynString(symHex, 0);
      if (String(sym).trim().toUpperCase() === 'PMUSD') {
        return { address: tokenAddr, registered: true, available: true, tokenCount: count, status: 'REGISTERED_LIVE', source: 'LIVE_TOKEN_FACTORY_VERIFIED' };
      }
    }
    return { address: null, registered: false, available: false, tokenCount: count, status: 'NOT_REGISTERED', source: 'PMUSD_NOT_IN_FACTORY_TOKENS' };
  } catch (err) {
    return { address: null, registered: false, available: false, tokenCount: null, status: 'READ_FAILED', source: 'RPC_READ_FAILED', error: err?.message || 'RPC_ERROR' };
  }
}

export async function readDexPoolReserves(pmusdAddress, rpcUrl = getActiveRpcUrl()) {
  if (!pmusdAddress || !/^0x[a-fA-F0-9]{40}$/.test(String(pmusdAddress))) {
    return {
      poolId: null,
      initialized: false,
      live: false,
      frozen: PUBLIC_MONEY_FROZEN,
      status: 'PMUSD_NOT_REGISTERED',
      reservePrv: null,
      reservePmusd: null,
    };
  }
  const prvAddr = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
  const dexAddr = '0x0B306BF915C4d645ff596e518fAf3F9669b97016';
  try {
    const dexCode = await rpcCall('eth_getCode', [dexAddr, 'latest'], rpcUrl);
    if (!hasDeployedBytecode(dexCode)) {
      return { poolId: null, initialized: false, live: false, frozen: PUBLIC_MONEY_FROZEN, status: 'DEX_CONTRACT_ABSENT', reservePrv: null, reservePmusd: null };
    }
    const pidHex = await rpcCall('eth_call', [{ to: dexAddr, data: SEL.getPoolId + padAddr(prvAddr) + padAddr(pmusdAddress) }, 'latest'], rpcUrl);
    if (!pidHex || pidHex === '0x' || strip0x(pidHex).length < 64) {
      return { poolId: null, initialized: null, live: false, frozen: PUBLIC_MONEY_FROZEN, status: 'READ_FAILED', reservePrv: null, reservePmusd: null };
    }
    const rawPool = await rpcCall('eth_call', [{ to: dexAddr, data: SEL.pools + padBytes32(pidHex) }, 'latest'], rpcUrl);
    const tokenA = decodeWordAddrStrict(rawPool, 0);
    const tokenB = decodeWordAddrStrict(rawPool, 1);
    const reserveA = decodeWordBigIntStrict(rawPool, 2);
    const reserveB = decodeWordBigIntStrict(rawPool, 3);
    const initWord = decodeWordBigIntStrict(rawPool, 4);
    if (tokenA === null || tokenB === null || reserveA === null || reserveB === null || initWord === null) {
      return { poolId: pidHex, initialized: null, live: false, frozen: PUBLIC_MONEY_FROZEN, status: 'READ_FAILED', reservePrv: null, reservePmusd: null };
    }
    const flagInit = initWord !== 0n;
    const prvIsA = tokenA.toLowerCase() === prvAddr.toLowerCase();
    const rPrv = flagInit ? (prvIsA ? reserveA : reserveB) : 0n;
    const rPmusd = flagInit ? (prvIsA ? reserveB : reserveA) : 0n;
    const initialized = Boolean(flagInit && rPrv > 0n && rPmusd > 0n);
    return {
      poolId: pidHex,
      tokenA: tokenA.toLowerCase(),
      tokenB: tokenB.toLowerCase(),
      reservePrv: rPrv,
      reservePmusd: rPmusd,
      initialized,
      live: Boolean(initialized && !PUBLIC_MONEY_FROZEN),
      frozen: PUBLIC_MONEY_FROZEN,
      status: initialized ? (PUBLIC_MONEY_FROZEN ? 'INITIALIZED_PUBLIC_MONEY_FROZEN' : 'INITIALIZED_LIVE') : 'POOL_UNINITIALIZED',
    };
  } catch (err) {
    return {
      poolId: null,
      initialized: null,
      live: false,
      frozen: PUBLIC_MONEY_FROZEN,
      status: 'READ_FAILED',
      reservePrv: null,
      reservePmusd: null,
      error: err?.message || 'RPC_ERROR',
    };
  }
}

export async function fetchLiveChainAndContracts(rpcUrl = getActiveRpcUrl()) {
  let liveRead = false;
  let partialReadFailure = false;
  let chainId = null;
  let latestBlockNumber = null;
  let founderNativeWei = null;
  let founderNativeStatus = 'READ_FAILED';
  const bytecodeMap = new Map();
  const metricMap = new Map();
  let pmusdInfo = { address: null, registered: false, tokenCount: null, status: 'READ_FAILED', source: 'RPC_UNREACHABLE' };
  let dexPool = { initialized: null, live: false, frozen: PUBLIC_MONEY_FROZEN, status: 'READ_FAILED', reservePrv: null, reservePmusd: null };
  let rpcSource = 'READ_FAILED';

  try {
    const baseCalls = [
      { method: 'eth_chainId' },
      { method: 'eth_blockNumber' },
      { method: 'eth_getBalance', params: [CHAIN_777111.founderOwner, 'latest'] },
    ];
    const codeCalls = CONTRACTS_22_CATALOG.map((c) => ({ method: 'eth_getCode', params: [c.address, 'latest'] }));
    const metricCalls = CONTRACTS_22_CATALOG.map((c) => ({ method: 'eth_call', params: [{ to: c.address, data: c.metricSelector }, 'latest'] }));
    const res = await rpcBatch([...baseCalls, ...codeCalls, ...metricCalls], rpcUrl);

    const cidBig = res[0] && !res[0].error ? parseHexQuantityStrict(res[0].result) : null;
    const blkBig = res[1] && !res[1].error ? parseHexQuantityStrict(res[1].result) : null;
    if (cidBig !== null && blkBig !== null) {
      chainId = Number(cidBig);
      latestBlockNumber = Number(blkBig);
      liveRead = chainId === CHAIN_777111.chainId;
      rpcSource = liveRead ? 'LIVE_DIRECT_RPC_777111' : `UNEXPECTED_CHAIN_${chainId}`;

      if (res[2] && !res[2].error) {
        founderNativeWei = parseHexQuantityStrict(res[2].result);
        founderNativeStatus = founderNativeWei !== null ? 'VALID_VALUE' : 'READ_FAILED';
      } else {
        partialReadFailure = true;
      }

      CONTRACTS_22_CATALOG.forEach((c, idx) => {
        const codeRes = res[3 + idx];
        if (!codeRes || codeRes.error || typeof codeRes.result !== 'string') {
          bytecodeMap.set(c.key, { deployed: false, bytes: null, status: 'READ_FAILED' });
          partialReadFailure = true;
        } else {
          const deployed = hasDeployedBytecode(codeRes.result);
          const bytes = deployed ? (codeRes.result.length - 2) / 2 : 0;
          bytecodeMap.set(c.key, { deployed, bytes, status: deployed ? 'VERIFIED_BYTECODE' : 'CONTRACT_ABSENT' });
        }

        const mRes = res[3 + CONTRACTS_22_CATALOG.length + idx];
        if (!mRes || mRes.error || typeof mRes.result !== 'string') {
          metricMap.set(c.key, { ok: false, raw: null });
          partialReadFailure = true;
        } else {
          metricMap.set(c.key, { ok: true, raw: mRes.result });
        }
      });

      if (liveRead) {
        pmusdInfo = await resolveLivePmusdAddress(rpcUrl);
        if (pmusdInfo.status === 'READ_FAILED') partialReadFailure = true;
        dexPool = pmusdInfo.status === 'READ_FAILED'
          ? { initialized: null, live: false, frozen: PUBLIC_MONEY_FROZEN, status: 'READ_FAILED', reservePrv: null, reservePmusd: null }
          : await readDexPoolReserves(pmusdInfo.address, rpcUrl);
        if (dexPool.status === 'READ_FAILED') partialReadFailure = true;
      }
    }
  } catch (_) {
    liveRead = false;
    rpcSource = 'READ_FAILED';
  }

  const contracts = CONTRACTS_22_CATALOG.map((c) => {
    const bc = bytecodeMap.get(c.key);
    const mEntry = metricMap.get(c.key);
    let formattedMetric = READ_FAILED_LABEL;
    let metricStatus = 'READ_FAILED';

    if (!liveRead || !bc || bc.status === 'READ_FAILED') {
      formattedMetric = READ_FAILED_LABEL;
      metricStatus = 'READ_FAILED';
    } else if (!bc.deployed) {
      formattedMetric = 'CONTRACT NOT DEPLOYED';
      metricStatus = 'CONTRACT_ABSENT';
    } else if (mEntry && mEntry.ok && mEntry.raw && mEntry.raw !== '0x') {
      if (c.metricType === 'prv') {
        const val = decodeWordBigIntStrict(mEntry.raw, 0);
        if (val !== null) {
          formattedMetric = `${formatUnits(val, 18, 2)} PRV`;
          metricStatus = 'VALID_VALUE';
        }
      } else if (c.metricType === 'uint') {
        const val = decodeWordBigIntStrict(mEntry.raw, 0);
        if (val !== null) {
          formattedMetric = val.toLocaleString();
          metricStatus = 'VALID_VALUE';
        }
      } else if (c.metricType === 'addr') {
        const addr = decodeWordAddrStrict(mEntry.raw, 0);
        if (addr !== null) {
          formattedMetric = shortAddr(addr, 8, 6);
          metricStatus = 'VALID_VALUE';
        }
      }
    }

    if (metricStatus !== 'VALID_VALUE' && liveRead) partialReadFailure = true;

    return {
      ...c,
      deployedOnChain: Boolean(bc && bc.deployed),
      bytecodeStatus: bc ? bc.status : 'READ_FAILED',
      bytecodeBytes: bc ? bc.bytes : null,
      liveMetricValue: formattedMetric,
      metricStatus,
    };
  });

  const deployedContractsCount = contracts.filter((c) => c.deployedOnChain).length;

  return {
    liveRead,
    partialReadFailure,
    publicMoneyFrozen: PUBLIC_MONEY_FROZEN,
    bridgeFrozen: BRIDGE_FROZEN,
    rpcSource,
    rpcUrl,
    chainId: chainId ?? CHAIN_777111.chainId,
    chainIdHex: chainId != null ? `0x${chainId.toString(16)}` : CHAIN_777111.chainIdHex,
    latestBlockNumber,
    founderNativePrv: founderNativeWei !== null ? formatUnits(founderNativeWei, 18, 4) : null,
    founderNativeStatus,
    contractsCount: contracts.length,
    deployedContractsCount,
    contracts,
    pmusdRegistered: Boolean(pmusdInfo.registered),
    pmusdStatus: pmusdInfo.status,
    pmusdAddress: pmusdInfo.registered ? pmusdInfo.address : null,
    pmusdSource: pmusdInfo.source,
    factoryTokenCount: pmusdInfo.tokenCount ?? null,
    dexPool,
    fetchedAtUtc: new Date().toISOString(),
  };
}

// ── Non-Custodial EVM Wallet (MetaMask / window.ethereum) ────────────────────
function isUserRejected(err) {
  if (!err) return false;
  if (err.code === 4001 || err.code === 'ACTION_REJECTED') return true;
  return /user rejected|user denied|rejected the request|cancelled/i.test(String(err.message || ''));
}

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
    if (isUserRejected(err)) throw err;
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
  if (!tokenAddress || !/^0x[a-fA-F0-9]{40}$/.test(String(tokenAddress))) {
    throw new Error(`${symbol} is NOT registered on Chain 777111 — refusing to register an unverified token.`);
  }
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
  const hasCandidatePmusd = Boolean(
    pmusdAddress &&
    /^0x[a-fA-F0-9]{40}$/.test(String(pmusdAddress)) &&
    String(pmusdAddress).toLowerCase() !== CHAIN_777111.historicalWipedPmusdReference.toLowerCase()
  );

  try {
    const calls = [
      { method: 'eth_getBalance', params: [address, 'latest'] },
      { method: 'eth_getCode', params: [prvAddr, 'latest'] },
      { method: 'eth_call', params: [{ to: prvAddr, data: SEL.balanceOf + padAddr(address) }, 'latest'] },
    ];
    if (hasCandidatePmusd) {
      calls.push({ method: 'eth_getCode', params: [pmusdAddress, 'latest'] });
      calls.push({ method: 'eth_call', params: [{ to: pmusdAddress, data: SEL.balanceOf + padAddr(address) }, 'latest'] });
    }
    const res = await rpcBatch(calls, rpcUrl);

    const nativePrvWei = res[0] && !res[0].error ? parseHexQuantityStrict(res[0].result) : null;
    const prvDeployed = res[1] && !res[1].error && hasDeployedBytecode(res[1].result);
    const erc20PrvWei = (prvDeployed && res[2] && !res[2].error) ? decodeWordBigIntStrict(res[2].result, 0) : null;

    let pmusdWei = null;
    let pmusdStatus = 'NOT_REGISTERED';
    if (hasCandidatePmusd) {
      if (!res[3] || res[3].error) {
        pmusdStatus = 'READ_FAILED';
      } else if (!hasDeployedBytecode(res[3].result)) {
        pmusdStatus = 'NOT_REGISTERED';
      } else if (!res[4] || res[4].error) {
        pmusdStatus = 'READ_FAILED';
      } else {
        pmusdWei = decodeWordBigIntStrict(res[4].result, 0);
        pmusdStatus = pmusdWei !== null ? 'VALID_VALUE' : 'READ_FAILED';
      }
    }

    return {
      ok: nativePrvWei !== null && erc20PrvWei !== null,
      nativePrvWei,
      erc20PrvWei,
      pmusdWei,
      nativeStatus: nativePrvWei !== null ? 'VALID_VALUE' : 'READ_FAILED',
      erc20Status: erc20PrvWei !== null ? 'VALID_VALUE' : 'READ_FAILED',
      pmusdStatus,
      nativePrv: nativePrvWei !== null ? `${formatUnits(nativePrvWei, 18, 4)} PRV` : READ_FAILED_LABEL,
      erc20Prv: erc20PrvWei !== null ? `${formatUnits(erc20PrvWei, 18, 4)} PRV` : READ_FAILED_LABEL,
      pmusd: pmusdStatus === 'VALID_VALUE'
        ? `${formatUnits(pmusdWei, 18, 4)} PMUSD`
        : (pmusdStatus === 'NOT_REGISTERED' ? 'NOT REGISTERED' : READ_FAILED_LABEL),
    };
  } catch (_) {
    return {
      ok: false,
      nativePrvWei: null,
      erc20PrvWei: null,
      pmusdWei: null,
      nativeStatus: 'READ_FAILED',
      erc20Status: 'READ_FAILED',
      pmusdStatus: hasCandidatePmusd ? 'READ_FAILED' : 'NOT_REGISTERED',
      nativePrv: READ_FAILED_LABEL,
      erc20Prv: READ_FAILED_LABEL,
      pmusd: hasCandidatePmusd ? READ_FAILED_LABEL : 'NOT REGISTERED',
    };
  }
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

export async function executeDexSwapViaMetaMask() {
  if (PUBLIC_MONEY_FROZEN) {
    throw new Error('PUBLIC_MONEY_FROZEN: DEX swaps and public-money execution are strictly frozen.');
  }
  throw new Error('DEX swap disabled.');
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
    const w0 = decodeWordBigIntStrict(resHex, 0);
    if (w0 === null) return { ok: false, safe: false, reason: 'READ_FAILED' };
    const safe = w0 !== 0n;
    const w2 = decodeWordBigIntStrict(resHex, 2);
    const riskScore = w2 !== null ? Number(w2) : null;
    const isContract = hasDeployedBytecode(codeHex);
    return { ok: true, safe, riskScore, isContract, registry: regAddr, simulationOnly: true };
  } catch (err) {
    return { ok: false, safe: false, reason: err.message || 'READ_FAILED' };
  }
}

// ── Live Solana Coin Telemetry (Strictly Separated from Chain 777111) ────────
export async function fetchLiveSolanaCoin() {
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
  try {
    const r = await fetch(SOLANA_COIN.geckoTerminalPoolApi, { cache: 'no-cache' });
    if (r.ok) {
      const j = await r.json();
      const attr = j?.data?.attributes || {};
      return {
        liveRead: true,
        source: 'LIVE_GECKOTERMINAL_POOL',
        priceUsd: attr.base_token_price_usd != null ? Number(attr.base_token_price_usd) : null,
        priceSol: attr.base_token_price_native_currency != null ? Number(attr.base_token_price_native_currency) : null,
        fdvUsd: attr.fdv_usd != null ? Number(attr.fdv_usd) : null,
        reserveUsd: attr.reserve_in_usd != null ? Number(attr.reserve_in_usd) : null,
        volume24hUsd: attr.volume_usd?.h24 != null ? Number(attr.volume_usd.h24) : null,
        priceChange24hPct: attr.price_change_percentage?.h24 != null ? Number(attr.price_change_percentage.h24) : null,
        supplyUi: '1,000,000,000',
        founderBalanceUi: SOLANA_COIN.founderHoldingNote,
        fetchedAtUtc: new Date().toISOString(),
      };
    }
  } catch (_) {}

  return {
    liveRead: false,
    source: 'SOLANA_FEED_READ_FAILED',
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
      const lamports = (!solRes?.error && typeof solRes?.result?.value === 'number') ? solRes.result.value : null;
      let provadiaUi = null;
      if (!tokRes?.error && Array.isArray(tokRes?.result?.value)) {
        provadiaUi = 0;
        for (const acc of tokRes.result.value) {
          const amt = acc?.account?.data?.parsed?.info?.tokenAmount?.uiAmount;
          if (typeof amt === 'number') provadiaUi += amt;
        }
      }
      if (lamports !== null || provadiaUi !== null) {
        return {
          liveRead: lamports !== null && provadiaUi !== null,
          rpc: endpoint,
          solBalance: lamports !== null ? lamports / 1e9 : null,
          provadiaBalance: provadiaUi,
        };
      }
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

export async function buildAndSignJupiterSwap() {
  if (PUBLIC_MONEY_FROZEN) {
    throw new Error('PUBLIC_MONEY_FROZEN: Public-money swap signing is currently frozen.');
  }
  throw new Error('Swap disabled.');
}

// ── Blockchain News & Media Feeds ────────────────────────────────────────────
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
      category: 'HOUSE COIN FILM (SOLANA)',
      title: LIVING_COIN_NFT.name,
      description: 'Official 1-of-1 Living Coin NFT motion artwork on Solana Mainnet (strictly separate from Chain 777111).',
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

export const SURFER_PHASES = Object.freeze([
  { id: 'PRESENT', label: '1. PRESENT', hint: 'Whole system overview at rest' },
  { id: 'SEPARATE', label: '2. SEPARATE', hint: 'Isolate live layers & contracts' },
  { id: 'EXPLAIN', label: '3. EXPLAIN', hint: 'Inspect live on-chain truth & rules' },
  { id: 'OPERATE', label: '4. OPERATE', hint: 'Inspect wallet state (public-money frozen)' },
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
  } catch (_) {}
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
