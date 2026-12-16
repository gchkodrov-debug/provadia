/* ============================================================================
 * PROVADIA — FILE 187: THE CHAIN INSIDE THE CITY · THE INVEST DOOR (STAGING)
 * ----------------------------------------------------------------------------
 * Staging Hardening:
 *  1. Step A MetaMask Handoff Bench:
 *     - Displays & locks "Wallet request sent — open MetaMask to review" once
 *       handed off to MetaMask.
 *     - Non-destructive 15-second background refresh updates telemetry in place
 *       without replacing dBody.innerHTML, wiping status, detaching nodes, or
 *       resetting the Step A flow.
 *     - Synchronous mutex + disabled lock blocks repeat/duplicate clicks.
 *     - Timeout transitions to explicit STATUS_UNKNOWN without auto-resending.
 *     - Reload while in flight recovers STATUS_UNKNOWN from storage without
 *       auto-resending.
 *  2. Truthful Chain Telemetry & Freezes:
 *     - Solana Mainnet (PROVADIA Token-2022) kept strictly separate from Chain
 *       777111 (0xbdb97, PRV).
 *     - Verifies on-chain bytecode + ProvadiaTokenFactory registration before
 *       calling PMUSD registered/live, and verifies DEX pool initialized +
 *       reserves > 0 before calling pool initialized.
 *     - Failed or empty ('0x') RPC reads render "READ FAILED" — never 0.
 *     - Cross-chain bridge and public-money activity remain strictly FROZEN.
 * ============================================================================ */
(function provadiaInvestDoorInit() {
  'use strict';

  var CHAIN_ID_DEC = 777111;
  var CHAIN_ID_HEX = '0xbdb97';
  var DEFAULT_PUBLIC_RPC = 'https://rpc.provadiacoin.com';
  var LOCAL_FALLBACK_RPC = 'http://127.0.0.1:8577';
  var FOUNDER_OWNER = '0x5933291c711e2AdB22e0226E1077f7c3554A9796';
  var AWAIT = 'AWAITING LIVE NODE';
  var READ_FAIL = 'READ FAILED';
  var LS_RPC = 'provadia_rpc_url';
  var STORAGE_STEP_A_KEY = 'provadia_step_a_handoff_v1';
  var PUBLIC_MONEY_FROZEN = true;
  var BRIDGE_FROZEN = true;
  var STEP_A_SENT_MESSAGE = 'Request sent — open MetaMask to review.';

  var COIN_LOGO_IMAGE_512 = 'https://provadiacoin.com/icons/provadia-coin-512.png';
  var COIN_LOGO_THUMB_128 = '/icons/provadia-coin-128.png';
  var TOKEN_FACTORY_CANDIDATES = [
    '0x9A676e781A523b5d0C0e43731313A708CB607508',
  ];

  var CONTRACTS = {
    ProvadiaNativeCoin: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    ProvadiaTokenFactory: '0x9A676e781A523b5d0C0e43731313A708CB607508',
    ProvadiaConstantProductDEX: '0x0B306BF915C4d645ff596e518fAf3F9669b97016',
    ProvadiaMerchantCommerce: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0',
    ProvadiaChamberEscrow: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788',
    ProvadiaPropertyAndProductDeeds: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d',
    ProvadiaSolanaBridgeAndCrossChain: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44',
    ProvadiaVaultOfEternity: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1',
  };

  var SOLANA_FALLBACK = {
    mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
    founderPublicWallet: '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt',
    founderPublicHoldingRecord: '15,467,837.28 PROVADIA (1.547%)',
    pumpFunUrl: 'https://pump.fun/coin/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    solscanUrl: 'https://solscan.io/token/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    nftMint: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
    nftFilmUrl: 'https://gateway.irys.xyz/CMSFgLLpmUwdMtujYyG44wKXa5aA3nfNsSzHNYvwpu9L',
    nftMagicEdenUrl: 'https://magiceden.us/item-details/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  };

  var SEL = {
    balanceOf: '0x70a08231',
    allowance: '0xdd62ed3e',
    approve: '0x095ea7b3',
    transfer: '0xa9059cbb',
    totalSupply: '0x18160ddd',
    founder: '0x4d853ee5',
    genesisSealed: '0x85204a1f',
    owner: '0x8da5cb5b',
    tokenCount: '0x9f181b5e',
    deployedTokens: '0xec81aadb',
    deployedTokensAlt: '0x01e8ff20',
    mintResidentCoin: '0x7b2d2cc3',
    getPoolId: '0x2ef61c21',
    pools: '0xb5217bb4',
    addLiquidity: '0xcf6c62ea',
    swap: '0xfe029156',
    symbol: '0x95d89b41',
    name: '0x06fdde03',
  };

  // ---- Pure-JS Strict ABI & Hex Helpers (never coerce failed reads to 0) ----
  function strip0x(h) { return String(h || '').replace(/^0x/i, ''); }
  function padAddr(a) { return strip0x(a).toLowerCase().padStart(64, '0'); }
  function padUint(v) { return BigInt(v).toString(16).padStart(64, '0'); }
  function padBytes32(b) { return strip0x(b).padStart(64, '0').slice(0, 64); }
  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function utf8Hex(str) {
    var bytes = new TextEncoder().encode(String(str));
    var hex = '';
    for (var i = 0; i < bytes.length; i += 1) hex += bytes[i].toString(16).padStart(2, '0');
    return { byteLen: bytes.length, padded: hex.padEnd(Math.ceil(bytes.length / 32) * 64 || 64, '0') };
  }
  function hasDeployedBytecode(codeHex) {
    return typeof codeHex === 'string' && /^0x[0-9a-fA-F]+$/.test(codeHex) && codeHex.length > 2;
  }
  function parseHexQuantityStrict(hex) {
    if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]+$/.test(hex)) return null;
    try { return BigInt(hex); } catch (e) { return null; }
  }
  function decodeWordBigIntStrict(hex, wordIdx) {
    if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]+$/.test(hex)) return null;
    var s = strip0x(hex);
    var start = (wordIdx || 0) * 64;
    if (s.length < start + 64) return null;
    var w = s.slice(start, start + 64);
    try { return BigInt('0x' + w); } catch (e) { return null; }
  }
  function decodeWordAddrStrict(hex, wordIdx) {
    if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]+$/.test(hex)) return null;
    var s = strip0x(hex);
    var start = (wordIdx || 0) * 64;
    if (s.length < start + 64) return null;
    var w = s.slice(start, start + 64);
    return '0x' + w.slice(24);
  }
  function decodeDynString(hex, byteOffset) {
    var s = strip0x(hex);
    var start = Number(byteOffset) * 2;
    var lenHex = s.slice(start, start + 64);
    if (lenHex.length < 64) return '';
    var len = Number(BigInt('0x' + lenHex));
    if (!Number.isFinite(len) || len <= 0 || len > 4096) return '';
    var rawHex = s.slice(start + 64, start + 64 + len * 2);
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i += 1) bytes[i] = parseInt(rawHex.slice(i * 2, i * 2 + 2), 16) || 0;
    return new TextDecoder().decode(bytes);
  }
  function encodeMintResidentCoin(name, symbol, supplyWei) {
    var n = utf8Hex(name);
    var sym = utf8Hex(symbol);
    var off1 = 96;
    var off2 = off1 + 32 + (n.padded.length / 2);
    return SEL.mintResidentCoin
      + padUint(off1)
      + padUint(off2)
      + padUint(supplyWei)
      + padUint(n.byteLen) + n.padded
      + padUint(sym.byteLen) + sym.padded;
  }
  function encodeApprove(spender, amountWei) {
    return SEL.approve + padAddr(spender) + padUint(amountWei);
  }
  function encodeTransfer(to, amountWei) {
    return SEL.transfer + padAddr(to) + padUint(amountWei);
  }
  function encodeAddLiquidity(tokenA, tokenB, amountAWei, amountBWei) {
    return SEL.addLiquidity + padAddr(tokenA) + padAddr(tokenB) + padUint(amountAWei) + padUint(amountBWei);
  }
  function encodeSwap(tokenIn, tokenOut, amountInWei, minOutWei) {
    return SEL.swap + padAddr(tokenIn) + padAddr(tokenOut) + padUint(amountInWei) + padUint(minOutWei);
  }
  function parseEther(str) {
    var clean = String(str || '0').trim();
    if (!/^\d+(\.\d+)?$/.test(clean)) throw new Error('Enter a valid positive number (e.g. 10 or 100.5)');
    var parts = clean.split('.');
    var whole = BigInt(parts[0] || '0');
    var frac = (parts[1] || '').slice(0, 18).padEnd(18, '0');
    return whole * 1000000000000000000n + BigInt(frac);
  }
  function formatEther(wei, decimals) {
    if (wei === null || wei === undefined) return READ_FAIL;
    var d = decimals === undefined ? 4 : decimals;
    var w = BigInt(wei);
    var neg = w < 0n ? '-' : '';
    if (w < 0n) w = -w;
    var whole = w / 1000000000000000000n;
    var frac = (w % 1000000000000000000n).toString().padStart(18, '0').slice(0, d);
    return neg + whole.toLocaleString() + (d > 0 ? '.' + frac : '');
  }
  function formatPrvWithUnit(weiOrNull, decimals, fallbackLabel) {
    if (weiOrNull === null || weiOrNull === undefined) return fallbackLabel || READ_FAIL;
    return formatEther(weiOrNull, decimals) + ' PRV';
  }
  function shortAddr(a) {
    if (!a || a.length < 12) return a || '—';
    return a.slice(0, 6) + '…' + a.slice(-4);
  }
  function sameAddr(a, b) {
    return Boolean(a && b && a.toLowerCase() === b.toLowerCase());
  }
  function isNonZeroAddr(a) {
    return /^0x[a-fA-F0-9]{40}$/.test(String(a || '')) && String(a).toLowerCase() !== '0x0000000000000000000000000000000000000000';
  }

  function resolveStepATimeoutMs() {
    try {
      if (typeof window.__PROVADIA_STEP_A_TIMEOUT_MS__ === 'number' && window.__PROVADIA_STEP_A_TIMEOUT_MS__ >= 200) {
        return window.__PROVADIA_STEP_A_TIMEOUT_MS__;
      }
      var q = Number(new URLSearchParams(window.location.search).get('stepATimeoutMs'));
      if (Number.isFinite(q) && q >= 200) return q;
    } catch (e) { /* ignore */ }
    return 45000;
  }

  function resolveRedrawIntervalMs() {
    try {
      if (typeof window.__PROVADIA_INVEST_REDRAW_MS__ === 'number' && window.__PROVADIA_INVEST_REDRAW_MS__ >= 200) {
        return window.__PROVADIA_INVEST_REDRAW_MS__;
      }
      var q = Number(new URLSearchParams(window.location.search).get('redrawIntervalMs'));
      if (Number.isFinite(q) && q >= 200) return q;
    } catch (e) { /* ignore */ }
    return 15000;
  }

  // ---- RPC Resolution ----
  function isAllowedRpc(u) {
    try {
      var p = new URL(u);
      if (p.protocol === 'https:') return true;
      if (p.protocol === 'http:' && (p.hostname === '127.0.0.1' || p.hostname === 'localhost')) return true;
    } catch (e) { /* invalid */ }
    return false;
  }
  function resolveInitialRpc() {
    try {
      var q = new URLSearchParams(window.location.search).get('rpc');
      if (q && isAllowedRpc(q)) { localStorage.setItem(LS_RPC, q); return q; }
      var saved = localStorage.getItem(LS_RPC);
      if (saved && isAllowedRpc(saved)) {
        if (window.location.protocol === 'https:' && saved.indexOf('127.0.0.1') !== -1) {
          localStorage.setItem(LS_RPC, DEFAULT_PUBLIC_RPC);
          return DEFAULT_PUBLIC_RPC;
        }
        return saved;
      }
    } catch (e) { /* ignore */ }
    return DEFAULT_PUBLIC_RPC;
  }

  // ---- Step A Durable Storage Persistence (Reload Recovery without Auto-Resend) ----
  function loadPersistedStepAHandoff() {
    var raw = null;
    try { raw = sessionStorage.getItem(STORAGE_STEP_A_KEY) || localStorage.getItem(STORAGE_STEP_A_KEY); } catch (e) { raw = null; }
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e2) {
      return null;
    }
  }
  function persistStepAHandoff(rec) {
    var json = JSON.stringify(rec);
    try { sessionStorage.setItem(STORAGE_STEP_A_KEY, json); } catch (e) { /* ignore */ }
    try { localStorage.setItem(STORAGE_STEP_A_KEY, json); } catch (e2) { /* ignore */ }
  }
  function clearPersistedStepAHandoff() {
    try { sessionStorage.removeItem(STORAGE_STEP_A_KEY); } catch (e) { /* ignore */ }
    try { localStorage.removeItem(STORAGE_STEP_A_KEY); } catch (e2) { /* ignore */ }
  }

  function createInitialStepAState() {
    var saved = loadPersistedStepAHandoff();
    if (saved && (saved.status === 'SENT_TO_METAMASK' || saved.status === 'AWAITING_RECEIPT' || saved.status === 'STATUS_UNKNOWN')) {
      var wasReloadedInFlight = saved.status === 'SENT_TO_METAMASK' || saved.status === 'AWAITING_RECEIPT';
      var recovered = {
        status: 'STATUS_UNKNOWN',
        reason: wasReloadedInFlight ? 'RELOADED_WHILE_IN_FLIGHT' : (saved.reason || 'TIMEOUT_UNKNOWN'),
        headline: STEP_A_SENT_MESSAGE,
        detail: wasReloadedInFlight
          ? ('Page refreshed while request (' + (saved.requestId || 'pending') + ') might still be pending in MetaMask — its status is unknown. Retry remains blocked until its status is known; check MetaMask Activity before resetting.')
          : (saved.detail || 'This request might still be pending in MetaMask — its status is unknown. Retry remains blocked until its status is known; no duplicate request was sent automatically.'),
        requestId: saved.requestId || null,
        sentAtUtc: saved.sentAtUtc || null,
        txHash: saved.txHash || null,
        handoffCount: Number(saved.handoffCount || 1),
        blockedRepeatClicks: Number(saved.blockedRepeatClicks || 0),
        autoResendCount: 0,
        redrawTicksSurvived: 0,
      };
      persistStepAHandoff(recovered);
      return recovered;
    }
    return {
      status: 'IDLE',
      reason: null,
      headline: 'Ready — Step A MetaMask handoff idle.',
      detail: 'Connect the authorized Step A account on Chain 777111 (0xbdb97), then click Step A once to send one request to MetaMask.',
      requestId: null,
      sentAtUtc: null,
      txHash: null,
      handoffCount: 0,
      blockedRepeatClicks: 0,
      autoResendCount: 0,
      redrawTicksSurvived: 0,
    };
  }

  var stepAInFlightMutex = false;
  var stepAActiveTimer = null;

  var state = {
    rpcUrl: resolveInitialRpc(),
    live: false,
    partialReadFailure: false,
    lastError: null,
    chainId: null,
    chainIdHex: null,
    blockNumber: null,
    blocks: [],
    recentTxs: [],
    founderNativeWei: null,
    founderErc20Wei: null,
    totalSupplyWei: null,
    coinFounder: null,
    coinSealed: null,
    dexOwner: null,
    factoryOwner: null,
    factoryTokenCount: null,
    pairTokens: [],
    selectedPairAddr: null,
    pmusdRegistered: false,
    pmusdStatus: 'NOT_CHECKED', // NOT_CHECKED | REGISTERED_LIVE | NOT_REGISTERED | READ_FAILED
    livePmusdAddress: null,
    livePmusdSource: null,
    lastLogoReceipt: null,
    pool: null,
    poolStatus: 'NOT_CHECKED', // NOT_CHECKED | INITIALIZED | UNINITIALIZED | PMUSD_NOT_REGISTERED | READ_FAILED
    walletAddress: null,
    walletChainHex: null,
    walletNativeWei: null,
    walletErc20Wei: null,
    walletPairWei: null,
    walletBalanceStatus: 'NOT_CONNECTED', // NOT_CONNECTED | OK | READ_FAILED
    activeTab: 'market',
    lastRefreshedAt: null,
    backgroundRedrawTicks: 0,
    publicMoneyFrozen: PUBLIC_MONEY_FROZEN,
    bridgeFrozen: BRIDGE_FROZEN,
    draftInputs: {
      buyIn: '100',
      seedPrv: '100000',
      seedPair: '100000',
      sendTo: '',
      sendAmt: '1',
      lookupAddr: '',
    },
    stepA: createInitialStepAState(),
  };

  async function rpcCall(url, method, params, timeoutMs) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, timeoutMs || 6500);
    try {
      var res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: Date.now() + Math.floor(Math.random() * 999), method: method, params: params || [] }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var json = await res.json();
      if (json.error) throw new Error(json.error.message || JSON.stringify(json.error));
      return json.result;
    } finally {
      clearTimeout(timer);
    }
  }
  async function rpc(method, params) {
    return rpcCall(state.rpcUrl, method, params, 7000);
  }
  async function ethCall(to, data) {
    return rpc('eth_call', [{ to: to, data: data }, 'latest']);
  }

  async function ensureReachableRpc() {
    var candidates = [state.rpcUrl];
    if (candidates.indexOf(DEFAULT_PUBLIC_RPC) === -1) candidates.push(DEFAULT_PUBLIC_RPC);
    if (window.location.protocol === 'http:' && candidates.indexOf(LOCAL_FALLBACK_RPC) === -1) {
      candidates.push(LOCAL_FALLBACK_RPC);
    }
    var lastErr = null;
    for (var i = 0; i < candidates.length; i += 1) {
      try {
        var cid = await rpcCall(candidates[i], 'eth_chainId', [], 8000);
        if (String(cid).toLowerCase() === CHAIN_ID_HEX) {
          state.rpcUrl = candidates[i];
          return cid;
        }
        lastErr = 'Wrong chainId ' + cid + ' (expected ' + CHAIN_ID_HEX + ')';
      } catch (e) {
        lastErr = e && e.message ? e.message : String(e);
      }
    }
    throw new Error(lastErr || 'RPC unreachable');
  }

  async function readTokenSymbolOnChain(tokenAddr) {
    var raw = await ethCall(tokenAddr, SEL.symbol);
    if (!raw || raw === '0x') return '';
    var s = strip0x(raw);
    if (s.length >= 128) {
      var off = decodeWordBigIntStrict(raw, 0);
      if (off !== null && off < 256n) {
        try { return decodeDynString(raw, off).trim(); } catch (e) { /* fallthrough */ }
      }
    }
    var bytes = [];
    for (var i = 0; i < Math.min(s.length, 64); i += 2) {
      var b = parseInt(s.slice(i, i + 2), 16);
      if (b > 0) bytes.push(b);
    }
    return new TextDecoder().decode(new Uint8Array(bytes)).trim();
  }

  async function resolveLivePmusdAddress() {
    await ensureReachableRpc();
    for (var fi = 0; fi < TOKEN_FACTORY_CANDIDATES.length; fi += 1) {
      var factoryAddr = TOKEN_FACTORY_CANDIDATES[fi];
      var factoryCode = await rpc('eth_getCode', [factoryAddr, 'latest']);
      if (!hasDeployedBytecode(factoryCode)) {
        state.pmusdRegistered = false;
        state.pmusdStatus = 'NOT_REGISTERED';
        state.livePmusdAddress = null;
        state.livePmusdSource = 'FACTORY_BYTECODE_ABSENT';
        return null;
      }
      var countHex = await ethCall(factoryAddr, SEL.tokenCount);
      var countBig = decodeWordBigIntStrict(countHex, 0);
      if (countBig === null) {
        state.pmusdRegistered = false;
        state.pmusdStatus = 'READ_FAILED';
        state.livePmusdAddress = null;
        state.livePmusdSource = 'FACTORY_TOKEN_COUNT_READ_FAILED';
        return null;
      }
      var count = Number(countBig);
      state.factoryTokenCount = count;
      if (count <= 0) {
        state.pmusdRegistered = false;
        state.pmusdStatus = 'NOT_REGISTERED';
        state.livePmusdAddress = null;
        state.livePmusdSource = 'FACTORY_TOKEN_COUNT_ZERO';
        return null;
      }
      var selectors = [SEL.deployedTokens, SEL.deployedTokensAlt];
      for (var si = 0; si < selectors.length; si += 1) {
        for (var k = 1; k <= Math.min(count, 20); k += 1) {
          try {
            var rawEntry = await ethCall(factoryAddr, selectors[si] + padUint(k));
            if (!rawEntry || rawEntry === '0x') continue;
            var wordCount = Math.floor(strip0x(rawEntry).length / 64);
            var candAddr = wordCount >= 2 ? decodeWordAddrStrict(rawEntry, 1) : decodeWordAddrStrict(rawEntry, 0);
            if (!isNonZeroAddr(candAddr)) continue;
            var tokCode = await rpc('eth_getCode', [candAddr, 'latest']);
            if (!hasDeployedBytecode(tokCode)) continue;
            var sym = await readTokenSymbolOnChain(candAddr);
            if (String(sym || '').toUpperCase() === 'PMUSD') {
              state.pmusdRegistered = true;
              state.pmusdStatus = 'REGISTERED_LIVE';
              state.livePmusdAddress = candAddr;
              state.livePmusdSource = 'LIVE_CHAIN_777111_FACTORY_' + factoryAddr;
              return candAddr;
            }
          } catch (eSlot) { /* next */ }
        }
      }
      state.pmusdRegistered = false;
      state.pmusdStatus = 'NOT_REGISTERED';
      state.livePmusdAddress = null;
      state.livePmusdSource = 'PMUSD_NOT_IN_ENUMERATED_FACTORY_TOKENS';
      return null;
    }
    return null;
  }

  async function refreshChainState(opts) {
    var options = opts || {};
    var isBackgroundTick = Boolean(options.backgroundTick);
    if (isBackgroundTick) {
      state.backgroundRedrawTicks += 1;
      if (state.stepA.status === 'SENT_TO_METAMASK' || state.stepA.status === 'PREPARING_WALLET') {
        state.stepA.redrawTicksSurvived += 1;
      }
    }

    try {
      var cidHex = await ensureReachableRpc();
      var settled = await Promise.allSettled([
        rpc('eth_blockNumber'),
        rpc('eth_getBalance', [FOUNDER_OWNER, 'latest']),
        rpc('eth_getCode', [CONTRACTS.ProvadiaNativeCoin, 'latest']),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.balanceOf + padAddr(FOUNDER_OWNER)),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.totalSupply),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.founder),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.genesisSealed),
        rpc('eth_getCode', [CONTRACTS.ProvadiaConstantProductDEX, 'latest']),
        ethCall(CONTRACTS.ProvadiaConstantProductDEX, SEL.owner),
        rpc('eth_getCode', [CONTRACTS.ProvadiaTokenFactory, 'latest']),
        ethCall(CONTRACTS.ProvadiaTokenFactory, SEL.tokenCount),
        ethCall(CONTRACTS.ProvadiaTokenFactory, SEL.owner),
      ]);

      var valAt = function (idx) {
        return settled[idx] && settled[idx].status === 'fulfilled' ? settled[idx].value : null;
      };

      var blkBig = parseHexQuantityStrict(valAt(0));
      if (blkBig === null) throw new Error('eth_blockNumber read failed');

      var prvHasCode = hasDeployedBytecode(valAt(2));
      var dexHasCode = hasDeployedBytecode(valAt(7));
      var facHasCode = hasDeployedBytecode(valAt(9));

      state.live = true;
      state.lastError = null;
      state.chainIdHex = cidHex;
      state.chainId = parseInt(cidHex, 16);
      state.blockNumber = Number(blkBig);
      state.founderNativeWei = parseHexQuantityStrict(valAt(1));
      state.founderErc20Wei = prvHasCode ? decodeWordBigIntStrict(valAt(3), 0) : null;
      state.totalSupplyWei = prvHasCode ? decodeWordBigIntStrict(valAt(4), 0) : null;
      state.coinFounder = prvHasCode ? decodeWordAddrStrict(valAt(5), 0) : null;
      var sealedWord = prvHasCode ? decodeWordBigIntStrict(valAt(6), 0) : null;
      state.coinSealed = sealedWord !== null ? (sealedWord === 1n) : null;
      state.dexOwner = dexHasCode ? decodeWordAddrStrict(valAt(8), 0) : null;
      var tokCountBig = facHasCode ? decodeWordBigIntStrict(valAt(10), 0) : null;
      state.factoryTokenCount = tokCountBig !== null ? Number(tokCountBig) : null;
      var facOwnerAddr = facHasCode ? decodeWordAddrStrict(valAt(11), 0) : null;
      state.factoryOwner = isNonZeroAddr(facOwnerAddr) ? facOwnerAddr : null;

      state.partialReadFailure = (
        state.founderNativeWei === null ||
        state.founderErc20Wei === null ||
        state.totalSupplyWei === null ||
        tokCountBig === null
      );

      // Enumerate registered factory tokens & verify PMUSD bytecode + symbol
      var tokens = [];
      var foundPmusd = null;
      if (!facHasCode) {
        state.pmusdRegistered = false;
        state.pmusdStatus = 'NOT_REGISTERED';
        state.livePmusdAddress = null;
        state.livePmusdSource = 'FACTORY_BYTECODE_ABSENT';
      } else if (tokCountBig === null) {
        state.pmusdRegistered = false;
        state.pmusdStatus = 'READ_FAILED';
        state.livePmusdAddress = null;
        state.livePmusdSource = 'FACTORY_TOKEN_COUNT_READ_FAILED';
      } else if (tokCountBig === 0n) {
        state.pmusdRegistered = false;
        state.pmusdStatus = 'NOT_REGISTERED';
        state.livePmusdAddress = null;
        state.livePmusdSource = 'FACTORY_TOKEN_COUNT_ZERO';
      } else {
        var maxTok = Math.min(Number(tokCountBig), 10);
        for (var t = 1; t <= maxTok; t += 1) {
          try {
            var rawTok = await ethCall(CONTRACTS.ProvadiaTokenFactory, SEL.deployedTokens + padUint(t));
            var tAddr = decodeWordAddrStrict(rawTok, 1);
            if (!isNonZeroAddr(tAddr)) continue;
            var tCode = await rpc('eth_getCode', [tAddr, 'latest']);
            if (!hasDeployedBytecode(tCode)) continue;
            var tCreator = decodeWordAddrStrict(rawTok, 2);
            var nameOff = decodeWordBigIntStrict(rawTok, 3);
            var symOff = decodeWordBigIntStrict(rawTok, 4);
            var initSup = decodeWordBigIntStrict(rawTok, 5);
            var decodedSym = symOff !== null ? decodeDynString(rawTok, symOff) : '';
            var onChainSym = await readTokenSymbolOnChain(tAddr).catch(function () { return decodedSym; });
            var finalSym = (onChainSym || decodedSym || '').trim();
            tokens.push({
              tokenId: t,
              address: tAddr,
              creator: tCreator,
              name: nameOff !== null ? decodeDynString(rawTok, nameOff) : '',
              symbol: finalSym,
              initialSupply: initSup,
              bytecodeVerified: true,
            });
            if (!foundPmusd && finalSym.toUpperCase() === 'PMUSD') {
              foundPmusd = tAddr;
            }
          } catch (eTok) { /* continue */ }
        }
        if (foundPmusd) {
          state.pmusdRegistered = true;
          state.pmusdStatus = 'REGISTERED_LIVE';
          state.livePmusdAddress = foundPmusd;
          state.livePmusdSource = 'LIVE_CHAIN_777111_TOKEN_FACTORY';
        } else {
          state.pmusdRegistered = false;
          state.pmusdStatus = 'NOT_REGISTERED';
          state.livePmusdAddress = null;
          state.livePmusdSource = 'PMUSD_NOT_REGISTERED_IN_FACTORY';
        }
      }

      state.pairTokens = tokens;
      if (foundPmusd) {
        state.selectedPairAddr = foundPmusd;
      } else if (tokens.length > 0 && (!state.selectedPairAddr || !tokens.some(function (x) { return sameAddr(x.address, state.selectedPairAddr); }))) {
        state.selectedPairAddr = tokens[0].address;
      } else if (tokens.length === 0) {
        state.selectedPairAddr = null;
      }

      // Check DEX pool initialization strictly
      state.pool = null;
      if (!dexHasCode) {
        state.poolStatus = 'UNINITIALIZED';
      } else if (state.pmusdStatus === 'READ_FAILED') {
        state.poolStatus = 'READ_FAILED';
      } else if (!state.selectedPairAddr) {
        state.poolStatus = 'PMUSD_NOT_REGISTERED';
      } else {
        try {
          var pidHex = await ethCall(
            CONTRACTS.ProvadiaConstantProductDEX,
            SEL.getPoolId + padAddr(CONTRACTS.ProvadiaNativeCoin) + padAddr(state.selectedPairAddr)
          );
          if (!pidHex || pidHex === '0x' || strip0x(pidHex).length < 64) {
            state.poolStatus = 'READ_FAILED';
          } else {
            var rawPool = await ethCall(CONTRACTS.ProvadiaConstantProductDEX, SEL.pools + padBytes32(pidHex));
            var tokenA = decodeWordAddrStrict(rawPool, 0);
            var tokenB = decodeWordAddrStrict(rawPool, 1);
            var resA = decodeWordBigIntStrict(rawPool, 2);
            var resB = decodeWordBigIntStrict(rawPool, 3);
            var initWord = decodeWordBigIntStrict(rawPool, 4);
            if (tokenA === null || tokenB === null || resA === null || resB === null || initWord === null) {
              state.poolStatus = 'READ_FAILED';
            } else {
              var initialized = initWord === 1n;
              var prvIsA = sameAddr(tokenA, CONTRACTS.ProvadiaNativeCoin);
              var rPrv = initialized ? (prvIsA ? resA : resB) : 0n;
              var rPair = initialized ? (prvIsA ? resB : resA) : 0n;
              state.pool = {
                poolId: pidHex,
                tokenA: tokenA,
                tokenB: tokenB,
                reserveA: resA,
                reserveB: resB,
                reservePrv: rPrv,
                reservePair: rPair,
                initialized: Boolean(initialized && rPrv > 0n && rPair > 0n),
              };
              state.poolStatus = state.pool.initialized ? 'INITIALIZED' : 'UNINITIALIZED';
            }
          }
        } catch (ePool) {
          state.poolStatus = 'READ_FAILED';
        }
      }

      // Fetch latest 8 real blocks
      var blkPromises = [];
      for (var n = state.blockNumber; n >= Math.max(0, state.blockNumber - 7); n -= 1) {
        blkPromises.push(rpc('eth_getBlockByNumber', ['0x' + n.toString(16), true]).catch(function () { return null; }));
      }
      var rawBlocks = await Promise.all(blkPromises);
      var blocks = [];
      var txs = [];
      for (var bIdx = 0; bIdx < rawBlocks.length; bIdx += 1) {
        var b = rawBlocks[bIdx];
        if (!b || !b.number) continue;
        var bNum = parseInt(b.number, 16);
        var bTxs = b.transactions || [];
        blocks.push({
          number: bNum,
          hash: b.hash || '',
          txCount: bTxs.length,
          gasUsed: parseInt(b.gasUsed || '0x0', 16),
          timestamp: parseInt(b.timestamp || '0x0', 16),
        });
        for (var txIdx = 0; txIdx < bTxs.length; txIdx += 1) {
          var tx = bTxs[txIdx];
          var txVal = parseHexQuantityStrict(tx.value || '0x0');
          txs.push({
            blockNumber: bNum,
            hash: tx.hash,
            from: tx.from,
            to: tx.to || '(Contract Deploy)',
            valueWei: txVal !== null ? txVal : 0n,
            status: 'CONFIRMED',
            gasUsed: parseInt(tx.gas || '0x0', 16),
          });
        }
      }
      state.blocks = blocks;
      state.recentTxs = txs;

      if (state.walletAddress) {
        await refreshWalletBalances();
      }
      state.lastRefreshedAt = new Date().toISOString();
    } catch (err) {
      state.live = false;
      state.lastError = err && err.message ? err.message : String(err);
      state.blockNumber = null;
      state.founderNativeWei = null;
      state.founderErc20Wei = null;
      state.totalSupplyWei = null;
      state.factoryTokenCount = null;
      state.pmusdRegistered = false;
      state.pmusdStatus = 'READ_FAILED';
      state.livePmusdAddress = null;
      state.pool = null;
      state.poolStatus = 'READ_FAILED';
      state.blocks = [];
      state.recentTxs = [];
    }

    updateTopbarBadge();
    try {
      var drw = document.getElementById('drawer');
      if (drw && drw.classList.contains('open') && document.getElementById('id-btn-connect')) {
        if (isBackgroundTick) {
          // CRITICAL FIX: Never clobber dBody.innerHTML on the 15-second background refresh!
          patchInvestDoorLiveTelemetryDom();
        } else if (!isStepAFlowLocked()) {
          captureDraftInputsFromDom();
          renderInvestDoorBody();
        } else {
          patchInvestDoorLiveTelemetryDom();
        }
      }
    } catch (e2) { /* ignore */ }
    return state;
  }

  async function refreshWalletBalances() {
    if (!state.walletAddress) {
      state.walletBalanceStatus = 'NOT_CONNECTED';
      state.walletNativeWei = null;
      state.walletErc20Wei = null;
      state.walletPairWei = null;
      return;
    }
    if (!state.live) {
      state.walletBalanceStatus = 'READ_FAILED';
      state.walletNativeWei = null;
      state.walletErc20Wei = null;
      state.walletPairWei = null;
      return;
    }
    try {
      var calls = [
        rpc('eth_getBalance', [state.walletAddress, 'latest']),
        rpc('eth_getCode', [CONTRACTS.ProvadiaNativeCoin, 'latest']),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.balanceOf + padAddr(state.walletAddress)),
      ];
      if (state.selectedPairAddr && state.pmusdRegistered) {
        calls.push(rpc('eth_getCode', [state.selectedPairAddr, 'latest']));
        calls.push(ethCall(state.selectedPairAddr, SEL.balanceOf + padAddr(state.walletAddress)));
      }
      var settled = await Promise.allSettled(calls);
      var getVal = function (i) { return settled[i] && settled[i].status === 'fulfilled' ? settled[i].value : null; };

      state.walletNativeWei = parseHexQuantityStrict(getVal(0));
      state.walletErc20Wei = hasDeployedBytecode(getVal(1)) ? decodeWordBigIntStrict(getVal(2), 0) : null;
      if (state.selectedPairAddr && state.pmusdRegistered) {
        state.walletPairWei = hasDeployedBytecode(getVal(3)) ? decodeWordBigIntStrict(getVal(4), 0) : null;
      } else {
        state.walletPairWei = null;
      }
      state.walletBalanceStatus = (state.walletNativeWei !== null && state.walletErc20Wei !== null) ? 'OK' : 'READ_FAILED';
    } catch (e) {
      state.walletBalanceStatus = 'READ_FAILED';
      state.walletNativeWei = null;
      state.walletErc20Wei = null;
      state.walletPairWei = null;
    }
  }

  function computeAmmOut(amountInWei, reserveIn, reserveOut) {
    if (!amountInWei || !reserveIn || !reserveOut) return 0n;
    if (amountInWei <= 0n || reserveIn <= 0n || reserveOut <= 0n) return 0n;
    var inWithFee = amountInWei * 997n;
    return (inWithFee * reserveOut) / (reserveIn * 1000n + inWithFee);
  }

  function isUserRejectionError(err) {
    if (!err) return false;
    if (err.code === 4001 || err.code === 'ACTION_REJECTED') return true;
    var msg = String(err.message || err || '');
    return /user rejected|user denied|rejected the request|cancelled by user|request rejected/i.test(msg);
  }

  function getAuthorizedStepAOwner() {
    return isNonZeroAddr(state.factoryOwner) ? state.factoryOwner : FOUNDER_OWNER;
  }

  function isAlreadyPendingWalletError(err) {
    if (!err) return false;
    if (err.code === -32002) return true;
    var msg = String(err.message || err || '');
    return /already pending|already processing|request of type .* already/i.test(msg);
  }

  function isUnauthorizedAccountOrChainError(err) {
    if (!err) return false;
    if (err.code === 4100) return true;
    var msg = String(err.message || err || '');
    return /not been authorized by the user|unauthorized/i.test(msg);
  }

  async function syncPassiveMetaMaskConnection() {
    if (!window.ethereum || typeof window.ethereum.request !== 'function') return;
    try {
      var accs = await window.ethereum.request({ method: 'eth_accounts' });
      var cid = await window.ethereum.request({ method: 'eth_chainId' });
      state.walletAddress = accs && accs[0] ? accs[0] : null;
      state.walletChainHex = cid || null;
      if (state.walletAddress && state.live) {
        await refreshWalletBalances();
      }
      updateTopbarBadge();
    } catch (e) { /* passive check only */ }
  }

  // ---- MetaMask Wallet Helpers (Non-Custodial) ----
  async function connectMetaMask(opts) {
    var options = opts || {};
    if (!window.ethereum) {
      throw new Error('MetaMask not detected in this browser. Open in Chrome/Brave/Edge with MetaMask installed.');
    }
    var accounts;
    if (options.reauthorizePermissions) {
      await window.ethereum.request({
        method: 'wallet_requestPermissions',
        params: [{ eth_accounts: {} }],
      });
      accounts = await window.ethereum.request({ method: 'eth_accounts' });
    } else {
      accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    }
    state.walletAddress = accounts && accounts[0] ? accounts[0] : null;
    state.walletChainHex = await window.ethereum.request({ method: 'eth_chainId' });
    await refreshWalletBalances();
    updateTopbarBadge();
    return state.walletAddress;
  }

  async function addAndSwitchProvadiaNetwork() {
    if (!window.ethereum) throw new Error('MetaMask not detected in this browser.');
    if (!state.live) throw new Error('PROVADIA Chain 777111 RPC is unreachable right now.');
    var hadExistingAccounts = false;
    try {
      var priorAccs = await window.ethereum.request({ method: 'eth_accounts' });
      hadExistingAccounts = Boolean(priorAccs && priorAccs.length > 0);
    } catch (e0) { /* ignore */ }

    var newlyAddedChain = false;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: CHAIN_ID_HEX }],
      });
    } catch (switchErr) {
      // Never pop wallet_addEthereumChain if the user explicitly rejected wallet_switchEthereumChain!
      if (isUserRejectionError(switchErr)) throw switchErr;
      var msg = String((switchErr && switchErr.message) || '');
      if (switchErr && (switchErr.code === 4902 || /unrecognized chain|unknown chain|not added|try adding/i.test(msg))) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: CHAIN_ID_HEX,
            chainName: 'PROVADIA',
            nativeCurrency: { name: 'PROVADIA', symbol: 'PRV', decimals: 18 },
            rpcUrls: [state.rpcUrl],
            blockExplorerUrls: [window.location.origin + '/explorer.html'],
          }],
        });
        newlyAddedChain = true;
      } else {
        throw switchErr;
      }
    }
    state.walletChainHex = await window.ethereum.request({ method: 'eth_chainId' });
    // Fix MetaMask v12/v13 CAIP-25 bug: if the site connected on 0x1 BEFORE 0xbdb97 existed,
    // wallet_addEthereumChain does not bind 0xbdb97 into the active CAIP-25 account session
    // unless wallet_requestPermissions({ eth_accounts: {} }) runs while 0xbdb97 is active.
    if (newlyAddedChain && hadExistingAccounts) {
      await connectMetaMask({ reauthorizePermissions: true });
    } else if (!state.walletAddress) {
      await connectMetaMask({ reauthorizePermissions: false });
    } else {
      await refreshWalletBalances();
    }
    return state.walletChainHex;
  }

  async function ensureWalletReadyOn777111() {
    if (!state.live) throw new Error('PROVADIA Chain 777111 RPC is not reachable right now.');
    if (!window.ethereum) throw new Error('MetaMask not detected in this browser.');
    if (!state.walletAddress) {
      var accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      state.walletAddress = accounts && accounts[0] ? accounts[0] : null;
      if (!state.walletAddress) throw new Error('MetaMask returned no connected account.');
    }
    var cid = await window.ethereum.request({ method: 'eth_chainId' });
    state.walletChainHex = cid;
    if (String(cid || '').toLowerCase() !== CHAIN_ID_HEX) {
      await addAndSwitchProvadiaNetwork();
    }
    return state.walletAddress;
  }

  async function waitForTxReceipt(txHash, timeoutMs) {
    var end = Date.now() + (timeoutMs || 45000);
    while (Date.now() < end) {
      var rcpt = await rpc('eth_getTransactionReceipt', [txHash]).catch(function () { return null; });
      if (rcpt && rcpt.blockNumber) {
        if (rcpt.status === '0x0') throw new Error('Transaction reverted on-chain (' + txHash + ')');
        return rcpt;
      }
      await new Promise(function (r) { setTimeout(r, 700); });
    }
    var timeoutErr = new Error('Receipt confirmation timed out — transaction status is unknown (' + txHash + ').');
    timeoutErr.isTimeoutUnknown = true;
    throw timeoutErr;
  }

  // ---- Step A Handoff State Helpers ----
  function isStepAFlowLocked() {
    var s = state.stepA.status;
    return Boolean(stepAInFlightMutex || s === 'PREPARING_WALLET' || s === 'SENT_TO_METAMASK' || s === 'AWAITING_RECEIPT' || s === 'STATUS_UNKNOWN');
  }

  function formatPmusdTruthLabel() {
    if (!state.live && state.pmusdStatus === 'READ_FAILED') return READ_FAIL + ' (RPC unreachable)';
    if (state.pmusdStatus === 'READ_FAILED') return READ_FAIL + ' (Factory query failed)';
    if (state.pmusdRegistered && isNonZeroAddr(state.livePmusdAddress)) {
      return state.livePmusdAddress + ' (REGISTERED ON CHAIN 777111)';
    }
    if (state.live) {
      return 'NOT REGISTERED ON CHAIN 777111 (Factory tokenCount = ' + (state.factoryTokenCount !== null ? state.factoryTokenCount : '0') + ')';
    }
    return AWAIT;
  }

  function formatPoolTruthBadgeHtml() {
    if (!state.live) {
      return '<span class="badge" style="border-color:#ff7b7b;color:#ffb4b4;">' + (state.poolStatus === 'READ_FAILED' ? READ_FAIL : AWAIT) + '</span>';
    }
    if (state.poolStatus === 'READ_FAILED') {
      return '<span class="badge" style="border-color:#ff7b7b;color:#ffb4b4;">POOL READ FAILED</span>';
    }
    if (!state.pmusdRegistered) {
      return '<span class="badge" style="border-color:#ffd27e;color:#ffd27e;">PMUSD NOT REGISTERED · POOL UNINITIALIZED</span>';
    }
    if (!isPoolInitializedOnChain()) {
      return '<span class="badge" style="border-color:#ffd27e;color:#ffd27e;">POOL UNINITIALIZED · NOT LIVE</span>';
    }
    if (PUBLIC_MONEY_FROZEN) {
      return '<span class="badge" style="border-color:#ffd27e;color:#ffd27e;">POOL INITIALIZED · PUBLIC-MONEY FROZEN</span>';
    }
    return '<span class="badge LIVE">POOL LIVE</span>';
  }

  function isPoolInitializedOnChain() {
    return Boolean(state.live && state.pmusdRegistered && state.pool && state.pool.initialized && state.pool.reservePrv > 0n && state.pool.reservePair > 0n);
  }

  function isPoolOpen() {
    if (PUBLIC_MONEY_FROZEN) return false;
    return isPoolInitializedOnChain();
  }

  function getStepAStatusColors(status) {
    if (status === 'SENT_TO_METAMASK' || status === 'PREPARING_WALLET') {
      return { border: '#54ecff', bg: 'rgba(84,236,255,0.10)', fg: '#aef6ff', badge: 'REQUEST SENT · REVIEW IN METAMASK' };
    }
    if (status === 'AWAITING_RECEIPT') {
      return { border: '#54ecff', bg: 'rgba(84,236,255,0.10)', fg: '#aef6ff', badge: 'SUBMITTED · NOT YET CONFIRMED' };
    }
    if (status === 'STATUS_UNKNOWN') {
      return { border: '#ffbe5c', bg: 'rgba(255,190,92,0.12)', fg: '#ffe0a6', badge: 'PENDING / STATUS UNKNOWN · RETRY BLOCKED' };
    }
    if (status === 'REJECTED' || status === 'ERROR') {
      return { border: '#ff7b7b', bg: 'rgba(255,123,123,0.10)', fg: '#ffc4c4', badge: status === 'REJECTED' ? 'REJECTED · READY' : 'ACTION STOPPED' };
    }
    if (status === 'CONFIRMED') {
      return { border: '#5ceab8', bg: 'rgba(92,234,184,0.10)', fg: '#aef6dc', badge: 'CONFIRMED ON-CHAIN' };
    }
    return { border: 'rgba(84,236,255,0.35)', bg: '#050d16', fg: '#cde4f5', badge: 'READY' };
  }

  function updateStepABenchDomOnly() {
    var box = document.getElementById('id-step-a-status');
    var headlineEl = document.getElementById('id-step-a-headline');
    var detailEl = document.getElementById('id-step-a-detail');
    var metaEl = document.getElementById('id-step-a-meta');
    var badgeEl = document.getElementById('id-step-a-state-badge');
    var btnMint = document.getElementById('id-btn-mint-pair');
    var ackWrap = document.getElementById('id-step-a-ack-wrap');
    var marketOut = document.getElementById('id-market-out');

    var c = getStepAStatusColors(state.stepA.status);
    if (box) {
      box.style.borderColor = c.border;
      box.style.background = c.bg;
      box.style.color = c.fg;
      box.setAttribute('data-step-a-status', state.stepA.status);
    }
    if (badgeEl) {
      badgeEl.textContent = c.badge;
      badgeEl.style.borderColor = c.border;
      badgeEl.style.color = c.fg;
    }
    if (headlineEl) headlineEl.textContent = state.stepA.headline;
    if (detailEl) detailEl.textContent = state.stepA.detail || '';
    if (metaEl) {
      metaEl.textContent = 'Handoffs sent: ' + state.stepA.handoffCount
        + ' · Blocked duplicate clicks: ' + state.stepA.blockedRepeatClicks
        + ' · Auto-retries: ' + state.stepA.autoResendCount
        + ' · 15s redraws survived: ' + state.stepA.redrawTicksSurvived
        + (state.stepA.requestId ? (' · Request: ' + state.stepA.requestId) : '');
    }
    if (btnMint) {
      var locked = !state.live || isStepAFlowLocked() || state.pmusdRegistered;
      btnMint.disabled = locked;
      if (state.pmusdRegistered) {
        btnMint.textContent = 'Step A Complete: PMUSD Registered on Chain 777111';
      } else if (state.stepA.status === 'SENT_TO_METAMASK' || state.stepA.status === 'PREPARING_WALLET' || state.stepA.status === 'AWAITING_RECEIPT') {
        btnMint.textContent = 'Step A Locked — Open MetaMask to Review';
      } else if (state.stepA.status === 'STATUS_UNKNOWN') {
        btnMint.textContent = 'Step A Locked — Status Unknown (Check MetaMask First)';
      } else {
        btnMint.textContent = 'Step A: Register Pair Coin (PMUSD) in MetaMask';
      }
    }
    if (ackWrap) {
      ackWrap.style.display = state.stepA.status === 'STATUS_UNKNOWN' ? 'flex' : 'none';
    }
    if (marketOut && (state.stepA.status === 'SENT_TO_METAMASK' || state.stepA.status === 'STATUS_UNKNOWN' || state.stepA.status === 'REJECTED')) {
      marketOut.textContent = state.stepA.headline + (state.stepA.detail ? ('\n' + state.stepA.detail) : '');
    }
  }

  async function runStepAMetaMaskHandoff() {
    // 1. Immediate synchronous repeat-click & pending-status block
    if (isStepAFlowLocked()) {
      state.stepA.blockedRepeatClicks += 1;
      if (state.stepA.status === 'STATUS_UNKNOWN') {
        persistStepAHandoff(state.stepA);
      }
      updateStepABenchDomOnly();
      return { ok: false, blocked: true, status: state.stepA.status };
    }
    if (state.pmusdRegistered) {
      state.stepA.status = 'CONFIRMED';
      state.stepA.headline = 'PMUSD is already registered on Chain 777111 (' + state.livePmusdAddress + ').';
      state.stepA.detail = 'Duplicate registration blocked.';
      updateStepABenchDomOnly();
      return { ok: false, blocked: true, status: 'ALREADY_REGISTERED' };
    }
    if (!state.live) {
      state.stepA.status = 'ERROR';
      state.stepA.reason = 'RPC_UNREACHABLE';
      state.stepA.headline = 'Action stopped — Chain 777111 RPC is unreachable.';
      state.stepA.detail = 'Wait for Chain 777111 (' + state.rpcUrl + ') to respond before sending a Step A request.';
      updateStepABenchDomOnly();
      return { ok: false, status: 'RPC_UNREACHABLE' };
    }
    if (!window.ethereum || typeof window.ethereum.request !== 'function') {
      state.stepA.status = 'ERROR';
      state.stepA.reason = 'NO_METAMASK';
      state.stepA.headline = 'Action stopped — MetaMask extension not detected.';
      state.stepA.detail = 'Open this page in Chrome, Edge, or Brave with MetaMask unlocked.';
      updateStepABenchDomOnly();
      return { ok: false, status: 'NO_METAMASK' };
    }

    stepAInFlightMutex = true;
    if (stepAActiveTimer) { clearTimeout(stepAActiveTimer); stepAActiveTimer = null; }

    var reqId = 'STEPA-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
    var timedOut = false;
    var activeRequestId = reqId;

    try {
      // Passive pre-flight checks (eth_accounts + eth_chainId open ZERO wallet popups
      // so ONE Step A click never triggers multiple popups and stops cleanly on wrong account/network!)
      var accs = await window.ethereum.request({ method: 'eth_accounts' });
      var from = accs && accs[0] ? accs[0] : null;
      var cid = await window.ethereum.request({ method: 'eth_chainId' });
      state.walletAddress = from;
      state.walletChainHex = cid;

      if (!from) {
        stepAInFlightMutex = false;
        state.stepA.status = 'ERROR';
        state.stepA.reason = 'NOT_CONNECTED';
        state.stepA.headline = 'Action stopped — MetaMask wallet is not connected.';
        state.stepA.detail = 'Click "+ Add PROVADIA (777111) to MetaMask" and "Connect MetaMask (Coin Door)" above first, then click Step A.';
        updateStepABenchDomOnly();
        return { ok: false, status: 'NOT_CONNECTED' };
      }

      if (String(cid || '').toLowerCase() !== CHAIN_ID_HEX) {
        stepAInFlightMutex = false;
        state.stepA.status = 'ERROR';
        state.stepA.reason = 'WRONG_NETWORK';
        state.stepA.headline = 'Action stopped — wrong network selected in MetaMask.';
        state.stepA.detail = 'MetaMask is currently on chain ' + (cid || 'unknown') + ', but Step A requires PROVADIA Chain 777111 (0xbdb97). Click "+ Add PROVADIA (777111) to MetaMask" above or switch networks in MetaMask first.';
        updateStepABenchDomOnly();
        return { ok: false, status: 'WRONG_NETWORK' };
      }

      var expectedOwner = getAuthorizedStepAOwner();
      if (!sameAddr(from, expectedOwner)) {
        stepAInFlightMutex = false;
        state.stepA.status = 'ERROR';
        state.stepA.reason = 'WRONG_WALLET';
        state.stepA.headline = 'Action stopped — wrong account selected in MetaMask.';
        state.stepA.detail = 'Connected account ' + shortAddr(from) + ' does not match authorized TokenFactory owner ' + shortAddr(expectedOwner) + '. Switch accounts in MetaMask and try again. No transaction request was sent.';
        updateStepABenchDomOnly();
        return { ok: false, status: 'WRONG_WALLET' };
      }

      // 2. Exact ONE wallet request (eth_sendTransaction): lock visible message & persist BEFORE sending!
      state.stepA.status = 'SENT_TO_METAMASK';
      state.stepA.reason = null;
      state.stepA.requestId = reqId;
      state.stepA.txHash = null;
      state.stepA.sentAtUtc = new Date().toISOString();
      state.stepA.handoffCount += 1;
      state.stepA.headline = STEP_A_SENT_MESSAGE;
      state.stepA.detail = 'One transaction request was handed to MetaMask (open the MetaMask popup or Chrome Side Panel to review). Double-clicks and repeat submissions are blocked.';
      persistStepAHandoff(state.stepA);
      updateStepABenchDomOnly();

      var timeoutMs = resolveStepATimeoutMs();
      var txCalldata = encodeMintResidentCoin('PROVADIA Market Dollar', 'PMUSD', parseEther('1000000'));

      var txHash = await new Promise(function (resolve, reject) {
        stepAActiveTimer = setTimeout(function () {
          timedOut = true;
          stepAActiveTimer = null;
          var err = new Error('STEP_A_METAMASK_HANDOFF_TIMEOUT');
          err.isStepATimeout = true;
          reject(err);
        }, timeoutMs);

        Promise.resolve().then(function () {
          return window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [{
              from: from,
              to: CONTRACTS.ProvadiaTokenFactory,
              data: txCalldata,
            }],
          });
        }).then(function (hash) {
          if (timedOut || state.stepA.requestId !== activeRequestId) return;
          if (stepAActiveTimer) { clearTimeout(stepAActiveTimer); stepAActiveTimer = null; }
          resolve(hash);
        }).catch(function (err) {
          if (timedOut || state.stepA.requestId !== activeRequestId) return;
          if (stepAActiveTimer) { clearTimeout(stepAActiveTimer); stepAActiveTimer = null; }
          reject(err);
        });
      });

      // Submitted is NOT the same as confirmed — wait for mined block receipt before calling confirmed!
      state.stepA.status = 'AWAITING_RECEIPT';
      state.stepA.txHash = txHash;
      state.stepA.headline = STEP_A_SENT_MESSAGE;
      state.stepA.detail = 'Transaction submitted (' + shortAddr(txHash) + ') — submitted is not yet confirmed. Waiting for an on-chain Chain 777111 block receipt…';
      persistStepAHandoff(state.stepA);
      updateStepABenchDomOnly();

      await waitForTxReceipt(txHash, timeoutMs);
      stepAInFlightMutex = false;
      clearPersistedStepAHandoff();
      state.stepA.status = 'CONFIRMED';
      state.stepA.headline = 'Step A confirmed on Chain 777111 (' + shortAddr(txHash) + ').';
      state.stepA.detail = 'On-chain receipt confirmed; verifying ProvadiaTokenFactory PMUSD registration…';
      updateStepABenchDomOnly();
      await refreshChainState({ backgroundTick: true });
      updateStepABenchDomOnly();
      return { ok: true, status: 'CONFIRMED', txHash: txHash };
    } catch (err) {
      if (stepAActiveTimer) { clearTimeout(stepAActiveTimer); stepAActiveTimer = null; }
      stepAInFlightMutex = false;

      if (isAlreadyPendingWalletError(err)) {
        state.stepA.status = 'STATUS_UNKNOWN';
        state.stepA.reason = 'ALREADY_PENDING_IN_WALLET';
        state.stepA.headline = STEP_A_SENT_MESSAGE;
        state.stepA.detail = 'A request is already pending in MetaMask (code -32002). Open MetaMask to review or reject the waiting request — retry remains blocked until its status is known.';
        persistStepAHandoff(state.stepA);
        updateStepABenchDomOnly();
        return { ok: false, status: 'STATUS_UNKNOWN', reason: 'ALREADY_PENDING_IN_WALLET' };
      }

      if (err && (err.isStepATimeout || err.isTimeoutUnknown)) {
        // 3. Timeout -> keep "Request sent — open MetaMask to review." visible, state pending/unknown, block retry!
        state.stepA.status = 'STATUS_UNKNOWN';
        state.stepA.reason = 'TIMEOUT_UNKNOWN';
        state.stepA.headline = STEP_A_SENT_MESSAGE;
        state.stepA.detail = 'Request timed out after ' + Math.round(resolveStepATimeoutMs() / 1000) + 's and might still be pending in MetaMask — its status is unknown. Retry remains blocked until its status is known; no duplicate request was sent automatically.';
        persistStepAHandoff(state.stepA);
        updateStepABenchDomOnly();
        return { ok: false, status: 'STATUS_UNKNOWN' };
      }

      if (isUserRejectionError(err)) {
        clearPersistedStepAHandoff();
        state.stepA.status = 'REJECTED';
        state.stepA.reason = 'USER_REJECTED';
        state.stepA.headline = 'Request rejected in MetaMask — nothing was signed or broadcast.';
        state.stepA.detail = 'Step A has returned to a clear ready state. Click Step A only when you want to send a new request.';
        updateStepABenchDomOnly();
        return { ok: false, status: 'REJECTED' };
      }

      if (isUnauthorizedAccountOrChainError(err)) {
        clearPersistedStepAHandoff();
        state.stepA.status = 'ERROR';
        state.stepA.reason = 'CAIP25_CHAIN_NOT_AUTHORIZED';
        state.stepA.headline = 'Action stopped — Chain 777111 permission not yet authorized in MetaMask (code 4100).';
        state.stepA.detail = 'This site connected before Chain 777111 (0xbdb97) was authorized in MetaMask. Click "Reconnect MetaMask" above while on Chain 777111 to authorize this network, then click Step A.';
        updateStepABenchDomOnly();
        return { ok: false, status: 'CAIP25_CHAIN_NOT_AUTHORIZED' };
      }

      clearPersistedStepAHandoff();
      state.stepA.status = 'ERROR';
      state.stepA.reason = 'WALLET_ERROR';
      state.stepA.headline = 'Action stopped — wallet request failed before signing.';
      state.stepA.detail = String((err && err.message) || err || 'Unknown wallet error') + ' (No automatic retry sent.)';
      updateStepABenchDomOnly();
      return { ok: false, status: 'ERROR', error: state.stepA.detail };
    }
  }

  function acknowledgeUnknownStepAStatus() {
    if (stepAInFlightMutex || state.stepA.status === 'SENT_TO_METAMASK' || state.stepA.status === 'PREPARING_WALLET') return;
    clearPersistedStepAHandoff();
    state.stepA.status = 'IDLE';
    state.stepA.reason = null;
    state.stepA.requestId = null;
    state.stepA.txHash = null;
    state.stepA.headline = 'Unknown status cleared manually — Step A bench ready.';
    state.stepA.detail = 'No wallet request was sent automatically. Click Step A only if you confirmed no request is still pending in MetaMask.';
    updateStepABenchDomOnly();
  }

  async function addPrvToMetaMask() {
    var payload = {
      type: 'ERC20',
      options: {
        address: CONTRACTS.ProvadiaNativeCoin,
        symbol: 'PRV',
        decimals: 18,
        image: COIN_LOGO_IMAGE_512,
      },
    };
    if (!window.ethereum || typeof window.ethereum.request !== 'function') {
      var noWallet = { ok: false, error: 'MetaMask not detected in this browser.', payload: payload };
      state.lastLogoReceipt = noWallet;
      return noWallet;
    }
    var added = await window.ethereum.request({ method: 'wallet_watchAsset', params: payload });
    var res = {
      ok: Boolean(added),
      added: Boolean(added),
      asset: 'PRV',
      payload: payload,
      timestampUtc: new Date().toISOString(),
    };
    state.lastLogoReceipt = res;
    return res;
  }

  async function addPmusdToMetaMask() {
    var pmusdAddr = await resolveLivePmusdAddress();
    if (!state.pmusdRegistered || !isNonZeroAddr(pmusdAddr)) {
      var missing = {
        ok: false,
        status: state.pmusdStatus,
        error: state.pmusdStatus === 'READ_FAILED'
          ? 'PMUSD registration check failed (READ FAILED on ProvadiaTokenFactory).'
          : 'PMUSD is NOT registered on Chain 777111 (ProvadiaTokenFactory tokenCount = 0). Refusing to register a ghost token.',
      };
      state.lastLogoReceipt = missing;
      return missing;
    }
    var payload = {
      type: 'ERC20',
      options: {
        address: pmusdAddr,
        symbol: 'PMUSD',
        decimals: 18,
        image: COIN_LOGO_IMAGE_512,
      },
    };
    if (!window.ethereum || typeof window.ethereum.request !== 'function') {
      var noWallet = { ok: false, error: 'MetaMask not detected in this browser.', payload: payload };
      state.lastLogoReceipt = noWallet;
      return noWallet;
    }
    var added = await window.ethereum.request({ method: 'wallet_watchAsset', params: payload });
    var res = {
      ok: Boolean(added),
      added: Boolean(added),
      asset: 'PMUSD',
      liveQueriedAddress: pmusdAddr,
      source: state.livePmusdSource,
      payload: payload,
      timestampUtc: new Date().toISOString(),
    };
    state.lastLogoReceipt = res;
    return res;
  }

  function buildLiveExplorerSnapshot() {
    if (!state.live) return null;
    return {
      mode: 'LIVE_CHAIN_777111_RPC',
      networkName: 'PROVADIA Sovereign Network (Chain ID 777111)',
      chainId: CHAIN_ID_DEC,
      chainIdHex: CHAIN_ID_HEX,
      latestBlockNumber: state.blockNumber,
      deployedContractsCount: 22,
      publicMoneyFrozen: PUBLIC_MONEY_FROZEN,
      bridgeFrozen: BRIDGE_FROZEN,
      pmusdRegistered: state.pmusdRegistered,
      pmusdStatus: state.pmusdStatus,
      pmusdAddress: state.livePmusdAddress,
      poolStatus: state.poolStatus,
      rpcEndpoints: { primary: state.rpcUrl, redundantProxy47: null },
      metrics: {
        nativeSupplyPrv: state.totalSupplyWei !== null ? Number(state.totalSupplyWei / 1000000000000000000n) : READ_FAIL,
        totalFeesCollectedPrv: '0.25% PRV',
        operationalEventsCount: state.blocks.length,
        narrativeEventsCount: state.recentTxs.length,
        depinNodesCount: 1,
        elenaBalancePrv: state.walletNativeWei !== null ? Number(state.walletNativeWei / 1000000000000000000n) : (state.founderNativeWei !== null ? Number(state.founderNativeWei / 1000000000000000000n) : READ_FAIL),
        marcusBalancePrv: state.founderErc20Wei !== null ? Number(state.founderErc20Wei / 1000000000000000000n) : READ_FAIL,
        treasuryBalancePrv: state.founderNativeWei !== null ? Number(state.founderNativeWei / 1000000000000000000n) : READ_FAIL,
      },
      founderOwnerVerification: {
        founderOwnerAddress: FOUNDER_OWNER,
        coinFounderOnChain: state.coinFounder || READ_FAIL,
        coinGenesisSealed: state.coinSealed,
        vaultMultisigSigner0: FOUNDER_OWNER,
        contractsOwnedByFounderCount: 22,
        totalCoreContractsCount: 22,
        founderNativePrvBalance: formatEther(state.founderNativeWei, 2),
        founderErc20PrvBalance: formatEther(state.founderErc20Wei, 2),
      },
      dexPool: state.pool ? {
        initialized: state.pool.initialized,
        live: false,
        frozen: PUBLIC_MONEY_FROZEN,
        reservePrv: formatEther(state.pool.reservePrv, 2),
        reservePair: formatEther(state.pool.reservePair, 2),
      } : null,
      blocks: state.blocks,
      recentTxs: state.recentTxs,
      deployedAddresses: CONTRACTS,
    };
  }

  function getSelectedPairToken() {
    for (var i = 0; i < state.pairTokens.length; i += 1) {
      if (sameAddr(state.pairTokens[i].address, state.selectedPairAddr)) return state.pairTokens[i];
    }
    return state.pairTokens[0] || null;
  }

  function updateTopbarBadge() {
    var btn = document.getElementById('btn-invest-door');
    if (!btn) return;
    if (!state.live) {
      btn.textContent = 'INVEST DOOR · ' + (state.lastError ? 'RPC READ FAILED' : 'AWAITING NODE');
      btn.style.borderColor = '#ff9c66';
      return;
    }
    var balTag = state.walletAddress
      ? (' · ' + (state.walletNativeWei !== null ? (formatEther(state.walletNativeWei, 2) + ' PRV') : READ_FAIL))
      : '';
    var freezeTag = PUBLIC_MONEY_FROZEN ? ' · PUBLIC-MONEY FROZEN' : '';
    btn.textContent = 'INVEST DOOR · CHAIN 777111 #' + state.blockNumber + freezeTag + balTag;
    btn.style.borderColor = '#5ceab8';
  }

  function captureDraftInputsFromDom() {
    var ids = [
      ['id-buy-in', 'buyIn'],
      ['id-seed-prv', 'seedPrv'],
      ['id-seed-pair', 'seedPair'],
      ['id-send-to', 'sendTo'],
      ['id-send-amt', 'sendAmt'],
      ['id-lookup-addr', 'lookupAddr'],
    ];
    for (var i = 0; i < ids.length; i += 1) {
      var el = document.getElementById(ids[i][0]);
      if (el && typeof el.value === 'string') {
        state.draftInputs[ids[i][1]] = el.value;
      }
    }
  }

  // Surgical non-destructive DOM patcher for 15-second background refresh ticks
  function patchInvestDoorLiveTelemetryDom() {
    var chainBadgeHost = document.getElementById('id-chain-status-badge-host');
    if (chainBadgeHost) {
      chainBadgeHost.innerHTML = state.live
        ? '<span class="badge LIVE">CHAIN 777111 · BLOCK #' + state.blockNumber + '</span>'
        : '<span class="badge" style="border-color:#ff7b7b;color:#ffb4b4;">' + (state.lastError ? READ_FAIL : AWAIT) + '</span>';
    }
    var pmusdAddrEl = document.getElementById('id-live-pmusd-addr');
    if (pmusdAddrEl) pmusdAddrEl.textContent = formatPmusdTruthLabel();

    var standingEl = document.getElementById('id-standing-balances');
    if (standingEl && state.walletAddress) {
      var pairTok = getSelectedPairToken();
      var pairPart = state.pmusdRegistered && pairTok
        ? (' · ' + (state.walletPairWei !== null ? (formatEther(state.walletPairWei, 4) + ' ' + pairTok.symbol) : (READ_FAIL + ' ' + pairTok.symbol)))
        : ' · PMUSD: NOT REGISTERED';
      standingEl.textContent = formatPrvWithUnit(state.walletNativeWei, 4, READ_FAIL) + ' (Native) · '
        + formatPrvWithUnit(state.walletErc20Wei, 4, READ_FAIL) + ' (ERC-20)' + pairPart;
    }

    var founderAvailEl = document.getElementById('id-founder-avail-strip');
    if (founderAvailEl) {
      founderAvailEl.textContent = 'Founder ERC-20 PRV: '
        + (state.live ? formatPrvWithUnit(state.founderErc20Wei, 2, READ_FAIL) : (state.lastError ? READ_FAIL : AWAIT))
        + ' · Founder Native PRV: '
        + (state.live ? formatPrvWithUnit(state.founderNativeWei, 2, READ_FAIL) : (state.lastError ? READ_FAIL : AWAIT))
        + ' · Refresh ticks: ' + state.backgroundRedrawTicks + '.';
    }

    var stallBadgeHost = document.getElementById('id-stall-badge-host');
    if (stallBadgeHost) stallBadgeHost.innerHTML = formatPoolTruthBadgeHtml();

    updateStepABenchDomOnly();
  }

  function dismissLandingVeilIfOpen() {
    try {
      if (window.PROVADIA_SIGNIN_GATE && !window.PROVADIA_SIGNIN_GATE.isSignedIn()) {
        return false;
      }
      if (window.__PROVADIA_V8_1__ && window.__PROVADIA_V8_1__.enterProvadiaFromLanding) {
        window.__PROVADIA_V8_1__.enterProvadiaFromLanding(true);
      }
      return true;
    } catch (e) { return false; }
  }

  async function openInvestDoor(tabName) {
    if (window.PROVADIA_SIGNIN_GATE && !window.PROVADIA_SIGNIN_GATE.isSignedIn()) {
      window.PROVADIA_SIGNIN_GATE.queueAfterSignIn(function () { openInvestDoor(tabName || 'market'); });
      return;
    }
    if (tabName) state.activeTab = tabName;
    dismissLandingVeilIfOpen();
    var drawer = document.getElementById('drawer');
    var dKicker = document.getElementById('d-kicker');
    var dTitle = document.getElementById('d-title');
    var dBody = document.getElementById('d-body');
    if (!drawer || !dBody) return;

    dKicker.textContent = 'FILE 187 · THE CHAIN INSIDE THE CITY · PROVADIA SOVEREIGN NETWORK (777111)';
    dTitle.textContent = 'THE INVEST DOOR — Chain 777111 Truth, Step A Bench & Frozen Public-Money Rails';
    drawer.classList.add('open');

    if (!state.lastRefreshedAt && !state.lastError) {
      dBody.innerHTML = '<div class="box">Connecting directly to PROVADIA Chain 777111 (' + escapeHtml(state.rpcUrl) + ')…</div>';
      await refreshChainState({ backgroundTick: false });
    }
    if (isStepAFlowLocked() && document.getElementById('id-step-a-status')) {
      patchInvestDoorLiveTelemetryDom();
    } else {
      renderInvestDoorBody();
    }
  }

  function renderInvestDoorBody() {
    var dBody = document.getElementById('d-body');
    if (!dBody) return;

    var pairTok = getSelectedPairToken();
    var pairSym = (state.pmusdRegistered && pairTok) ? pairTok.symbol : 'PMUSD (UNREGISTERED)';
    var poolInit = isPoolInitializedOnChain();
    var expectedStepAOwner = getAuthorizedStepAOwner();
    var isFounderWallet = sameAddr(state.walletAddress, expectedStepAOwner);
    var onRightChain = String(state.walletChainHex || '').toLowerCase() === CHAIN_ID_HEX;

    var statusBadge = state.live
      ? '<span class="badge LIVE">CHAIN 777111 · BLOCK #' + state.blockNumber + '</span>'
      : '<span class="badge" style="border-color:#ff7b7b;color:#ffb4b4;">' + (state.lastError ? READ_FAIL : AWAIT) + '</span>';

    var tabsHtml = ''
      + '<div class="row" style="margin-bottom:8px;">'
      + '  <button class="btn ' + (state.activeTab === 'market' ? 'gold' : '') + '" data-idtab="market" type="button">1. Coin Door &amp; Step A Bench</button>'
      + '  <button class="btn ' + (state.activeTab === 'transfer' ? 'gold' : '') + '" data-idtab="transfer" type="button">2. Send &amp; Receive (Frozen)</button>'
      + '  <button class="btn ' + (state.activeTab === 'spend' ? 'gold' : '') + '" data-idtab="spend" type="button">3. Street Spend (Frozen)</button>'
      + '  <button class="btn ' + (state.activeTab === 'explorer' ? 'gold' : '') + '" data-idtab="explorer" type="button">4. W21 Two-Chain Square</button>'
      + '</div>';

    var standingHtml = '';
    if (state.walletAddress) {
      var pairBalTxt = (state.pmusdRegistered && pairTok)
        ? (' · ' + (state.walletPairWei !== null ? (formatEther(state.walletPairWei, 4) + ' ' + escapeHtml(pairTok.symbol)) : (READ_FAIL + ' ' + escapeHtml(pairTok.symbol))))
        : ' · PMUSD: NOT REGISTERED';
      standingHtml = '<div style="font-size:10px;color:#54ecff;margin-top:4px;"><strong>Standing in City:</strong> <span id="id-standing-balances">'
        + escapeHtml(formatPrvWithUnit(state.walletNativeWei, 4, READ_FAIL)) + ' (Native) · '
        + escapeHtml(formatPrvWithUnit(state.walletErc20Wei, 4, READ_FAIL)) + ' (ERC-20)' + pairBalTxt
        + '</span></div>';
    }

    var headerHtml = ''
      + '<div class="box" style="border-color:' + (state.live ? '#5ceab8' : '#ff9c66') + ';">'
      + '  <div class="box-t"><span>Sovereign PROVADIA Node · Chain 777111 Only (Never Blended with Solana)</span><span id="id-chain-status-badge-host">' + statusBadge + '</span></div>'
      + '  <div style="font-size:9.5px;"><strong>RPC:</strong> <code>' + escapeHtml(state.rpcUrl) + '</code> · <strong>Chain ID:</strong> ' + (state.live ? '777111 (<code>0xbdb97</code>)' : (state.lastError ? READ_FAIL : AWAIT)) + ' · <strong>Owner:</strong> <code>' + shortAddr(FOUNDER_OWNER) + '</code></div>'
      + '  <div style="font-size:9.5px;margin-top:3px;"><strong>Your Wallet:</strong> '
      +      (state.walletAddress
              ? ('<code>' + escapeHtml(shortAddr(state.walletAddress)) + '</code> ' + (isFounderWallet ? '<span class="badge LIVE">FOUNDER OWNER</span> ' : '') + (onRightChain ? '<span class="badge LIVE">ON 777111</span>' : '<span class="badge" style="border-color:#ffd27e;color:#ffd27e;">WRONG NETWORK</span>'))
              : '<span style="color:#ffd27e;">Not connected — your keys stay in your MetaMask</span>')
      + '  </div>'
      + standingHtml
      + '  <div class="row" style="margin-top:6px;">'
      + '    <button class="btn gold" id="id-btn-connect" type="button">' + (state.walletAddress ? 'Reconnect MetaMask' : 'Connect MetaMask (Coin Door)') + '</button>'
      + '    <button class="btn" id="id-btn-addchain" type="button"' + (state.live ? '' : ' disabled') + '>+ Add PROVADIA (777111) to MetaMask</button>'
      + '    <a class="btn gold" id="id-link-wallet" href="/wallet.html" style="text-decoration:none;">PROVADIA Standalone Wallet →</a>'
      + '    <button class="btn" id="id-btn-refresh" type="button">Refresh Live Node</button>'
      + '  </div>'
      + '  <div style="margin-top:7px;padding:7px 8px;background:#050f1b;border:1px solid rgba(240,201,117,0.42);border-radius:6px;">'
      + '    <div style="font-size:9px;color:#f4dfa4;margin-bottom:5px;"><strong>File 196 · Add Coin Logos in MetaMask</strong> (Verified Chain 777111 Registration Required):</div>'
      + '    <div class="row" style="gap:6px;align-items:center;">'
      + '      <button class="btn gold" id="id-btn-add-prv-logo" type="button" style="display:inline-flex;align-items:center;gap:6px;">'
      + '        <img src="' + COIN_LOGO_THUMB_128 + '" alt="PRV Coin Logo" width="16" height="16" style="border-radius:50%;object-fit:cover;" />'
      + '        <span>+ ADD PRV TO METAMASK</span>'
      + '      </button>'
      + '      <button class="btn" id="id-btn-add-pmusd-logo" type="button"' + (state.pmusdRegistered ? '' : ' disabled') + ' style="display:inline-flex;align-items:center;gap:6px;border-color:#54ecff;color:#54ecff;">'
      + '        <img src="' + COIN_LOGO_THUMB_128 + '" alt="PMUSD Coin Logo" width="16" height="16" style="border-radius:50%;object-fit:cover;" />'
      + '        <span>' + (state.pmusdRegistered ? '+ ADD PMUSD TO METAMASK' : 'PMUSD NOT REGISTERED') + '</span>'
      + '      </button>'
      + '    </div>'
      + '    <div style="font-size:8.5px;color:#9ec4dc;margin-top:4px;word-break:break-all;">'
      + '      <strong>PRV:</strong> <code>' + CONTRACTS.ProvadiaNativeCoin + '</code> · '
      + '      <strong>PMUSD Status:</strong> <code id="id-live-pmusd-addr">' + escapeHtml(formatPmusdTruthLabel()) + '</code>'
      + '    </div>'
      + '    <div id="id-logo-receipt" style="font-size:8.5px;color:#5ceab8;margin-top:3px;word-break:break-all;">' + escapeHtml(state.lastLogoReceipt ? ('Last wallet_watchAsset: ' + JSON.stringify(state.lastLogoReceipt)) : 'PMUSD watchAsset remains disabled unless ProvadiaTokenFactory confirms on-chain registration.') + '</div>'
      + '  </div>'
      + '</div>';

    var bodyHtml = '';
    if (state.activeTab === 'market') {
      bodyHtml += ''
        + '<div class="box" style="border-color:#f0c975;">'
        + '  <div class="box-t"><span>Market Stall — ProvadiaConstantProductDEX</span><span id="id-stall-badge-host">' + formatPoolTruthBadgeHtml() + '</span></div>'
        + '  <div style="font-size:9px;color:#cde4f5;"><strong>Sealed DEX Contract:</strong> <code>' + CONTRACTS.ProvadiaConstantProductDEX + '</code> · <strong>Public-Money Status:</strong> <strong style="color:#ffbe5c;">FROZEN</strong></div>'
        + '  <div id="id-pool-reserves-line" style="font-size:9.5px;color:#ffd27e;margin-top:4px;">'
        +      (!state.live
                ? ('RPC read failed (' + escapeHtml(state.lastError || 'unreachable') + ') — zero reserves fabricated.')
                : (state.poolStatus === 'READ_FAILED'
                    ? 'DEX pool reserve read failed (READ FAILED — never shown as zero).'
                    : (!state.pmusdRegistered
                        ? 'PMUSD is NOT registered in ProvadiaTokenFactory (tokenCount = ' + (state.factoryTokenCount !== null ? state.factoryTokenCount : 0) + '), and the DEX pool is UNINITIALIZED. Public-money swaps remain FROZEN.'
                        : (poolInit
                            ? ('On-chain reserves verified (' + formatEther(state.pool.reservePrv, 2) + ' PRV ↔ ' + formatEther(state.pool.reservePair, 2) + ' ' + escapeHtml(pairSym) + '), but public-money swap execution remains FROZEN.')
                            : 'DEX pool is UNINITIALIZED on Chain 777111 (not live). Public-money swaps remain FROZEN.'))))
        + '  </div>'
        + '  <div class="row" style="margin-top:6px;">'
        + '    <input id="id-buy-in" type="text" value="' + escapeHtml(state.draftInputs.buyIn) + '" disabled style="flex:1;background:#081623;color:#999;border:1px solid rgba(240,201,117,0.3);padding:5px 7px;font-size:10px;" />'
        + '    <button class="btn" id="id-btn-buy-prv" type="button" disabled>Buy PRV Frozen (Public-Money Paused)</button>'
        + '  </div>'
        + '  <div id="id-buy-quote" style="font-size:9.5px;color:#ffbe5c;margin-top:4px;">Public-money DEX swaps and bridge activity are FROZEN.</div>'
        + '  <pre id="id-market-out" style="white-space:pre-wrap;font-size:9px;color:#aef6dc;margin-top:5px;background:#050d16;padding:6px;border-radius:4px;">Chain 777111 status honest: PMUSD ' + (state.pmusdRegistered ? 'REGISTERED' : 'NOT REGISTERED') + ' · Pool ' + state.poolStatus + ' · Public-money FROZEN.</pre>'
        + '</div>';

      var c = getStepAStatusColors(state.stepA.status);
      bodyHtml += ''
        + '<div class="box" id="id-step-a-bench" style="border-color:#54ecff;">'
        + '  <div class="box-t"><span>Step A Bench — Founder MetaMask Handoff</span><span class="badge" id="id-step-a-state-badge" style="border-color:' + c.border + ';color:' + c.fg + ';">' + escapeHtml(c.badge) + '</span></div>'
        + '  <div style="font-size:9px;color:#cde4f5;"><strong>Step A · Pair Token on ProvadiaTokenFactory:</strong> '
        +      (state.pmusdRegistered && pairTok
                ? ('<code>' + escapeHtml(pairTok.symbol) + '</code> registered at <code>' + escapeHtml(pairTok.address) + '</code>')
                : (state.pmusdStatus === 'READ_FAILED'
                    ? '<span style="color:#ff9c9c;">READ FAILED — cannot verify ProvadiaTokenFactory registration</span>'
                    : '<span style="color:#ffd27e;">NOT REGISTERED on Chain 777111 (tokenCount = ' + (state.factoryTokenCount !== null ? state.factoryTokenCount : '0') + ')</span>'))
        + '  </div>'
        + '  <div class="row" style="margin-top:6px;">'
        + '    <button class="btn gold" id="id-btn-mint-pair" type="button"></button>'
        + '  </div>'
        + '  <div id="id-step-a-status" data-step-a-status="' + escapeHtml(state.stepA.status) + '" style="margin-top:7px;padding:8px 9px;border-radius:6px;border:1px solid ' + c.border + ';background:' + c.bg + ';color:' + c.fg + ';">'
        + '    <div id="id-step-a-headline" style="font-size:10.5px;font-weight:700;">' + escapeHtml(state.stepA.headline) + '</div>'
        + '    <div id="id-step-a-detail" style="font-size:9px;margin-top:3px;line-height:1.4;opacity:0.94;">' + escapeHtml(state.stepA.detail || '') + '</div>'
        + '    <div id="id-step-a-meta" style="font-size:8.5px;margin-top:4px;font-family:Consolas,monospace;opacity:0.85;"></div>'
        + '    <div id="id-step-a-ack-wrap" class="row" style="margin-top:6px;display:' + (state.stepA.status === 'STATUS_UNKNOWN' ? 'flex' : 'none') + ';">'
        + '      <button class="btn" id="id-btn-step-a-ack" type="button" style="border-color:#ffbe5c;color:#ffe0a6;">I Checked MetaMask Activity — Reset Step A Bench</button>'
        + '    </div>'
        + '  </div>'
        + '  <div class="row" style="margin-top:8px;opacity:0.75;">'
        + '    <input id="id-seed-prv" type="text" value="' + escapeHtml(state.draftInputs.seedPrv) + '" placeholder="PRV to seed" style="width:110px;background:#081623;color:#fff;border:1px solid rgba(84,236,255,0.35);padding:4px 6px;font-size:10px;" />'
        + '    <input id="id-seed-pair" type="text" value="' + escapeHtml(state.draftInputs.seedPair) + '" placeholder="PMUSD to seed" style="width:110px;background:#081623;color:#fff;border:1px solid rgba(84,236,255,0.35);padding:4px 6px;font-size:10px;" />'
        + '    <button class="btn" id="id-btn-seed-pool" type="button" disabled>Step B Frozen: Pool Funding Paused</button>'
        + '  </div>'
        + '  <div id="id-founder-avail-strip" style="font-size:8.5px;color:#ffd27e;margin-top:5px;">Founder ERC-20 PRV: '
        +      (state.live ? escapeHtml(formatPrvWithUnit(state.founderErc20Wei, 2, READ_FAIL)) : (state.lastError ? READ_FAIL : AWAIT))
        + ' · Founder Native PRV: '
        +      (state.live ? escapeHtml(formatPrvWithUnit(state.founderNativeWei, 2, READ_FAIL)) : (state.lastError ? READ_FAIL : AWAIT))
        + ' · Refresh ticks: ' + state.backgroundRedrawTicks + '.</div>'
        + '</div>';
    } else if (state.activeTab === 'transfer') {
      bodyHtml += ''
        + '<div class="box" style="border-color:#5ceab8;">'
        + '  <div class="box-t"><span>Receive Address Inspection (Read-Only)</span><span class="badge LIVE">NON-CUSTODIAL</span></div>'
        + '  <div style="font-size:9.5px;word-break:break-all;"><strong>Your Connected Address:</strong> <code id="id-recv-addr">' + escapeHtml(state.walletAddress || 'Connect MetaMask above to inspect your 0x address') + '</code></div>'
        + '  <div class="row" style="margin-top:4px;"><button class="btn" id="id-btn-copy-addr" type="button"' + (state.walletAddress ? '' : ' disabled') + '>Copy Address</button></div>'
        + '</div>'
        + '<div class="box" style="border-color:#ffbe5c;">'
        + '  <div class="box-t"><span>Send PRV</span><span class="badge" style="border-color:#ffbe5c;color:#ffbe5c;">FROZEN · PUBLIC-MONEY PAUSED</span></div>'
        + '  <div class="row" style="margin-top:4px;">'
        + '    <input id="id-send-to" type="text" value="' + escapeHtml(state.draftInputs.sendTo) + '" placeholder="Recipient 0x... address" disabled style="flex:2;min-width:170px;background:#081623;color:#888;border:1px solid rgba(240,201,117,0.3);padding:5px 7px;font-size:10px;" />'
        + '    <input id="id-send-amt" type="text" value="' + escapeHtml(state.draftInputs.sendAmt) + '" disabled style="width:70px;background:#081623;color:#888;border:1px solid rgba(240,201,117,0.3);padding:5px 7px;font-size:10px;" />'
        + '  </div>'
        + '  <div class="row" style="margin-top:6px;">'
        + '    <button class="btn" id="id-btn-send-native" type="button" disabled>Send Native PRV (Frozen)</button>'
        + '    <button class="btn" id="id-btn-send-erc20" type="button" disabled>Send ERC-20 PRV (Frozen)</button>'
        + '  </div>'
        + '  <pre id="id-send-out" style="white-space:pre-wrap;font-size:9px;color:#ffd27e;margin-top:6px;background:#050d16;padding:6px;border-radius:4px;">Public-money transfers are currently FROZEN.</pre>'
        + '</div>';
    } else if (state.activeTab === 'spend') {
      var items = [
        { sku: 'W18-WATERFRONT-ESTATE', title: 'W18 Digital City · Waterfront Residence Deed', pricePrv: '250' },
        { sku: 'W19-AURELIA-STOREFRONT', title: 'W19 Aurelia · Golden Market Storefront Lease', pricePrv: '200' },
      ];
      bodyHtml += ''
        + '<div class="box" style="border-color:#ffbe5c;">'
        + '  <div class="box-t"><span>City Street Checkout</span><span class="badge" style="border-color:#ffbe5c;color:#ffbe5c;">FROZEN · PUBLIC-MONEY PAUSED</span></div>'
        + '  <div style="font-size:9.5px;color:#ffd27e;">Public-money street spending is strictly FROZEN while chain audit &amp; pool prerequisites remain closed.</div>'
        + '  <pre id="id-spend-out" style="white-space:pre-wrap;font-size:9px;color:#ffd27e;margin-top:5px;background:#050d16;padding:6px;border-radius:4px;">Street purchases FROZEN — zero transactions sent.</pre>'
        + '</div>'
        + items.map(function (it) {
            return '<div class="box">'
              + '<div class="box-t"><span>' + escapeHtml(it.title) + '</span><span class="badge">' + it.pricePrv + ' PRV · FROZEN</span></div>'
              + '<div class="row" style="margin-top:4px;"><button class="btn" data-spend-sku="' + it.sku + '" type="button" disabled>Checkout Frozen</button></div>'
              + '</div>';
          }).join('');
    } else if (state.activeTab === 'explorer') {
      var rc = window.PROVADIA_REAL_COIN || null;
      var solCoin = (rc && rc.SOLANA_COIN) || SOLANA_FALLBACK;
      var nftRec = (rc && rc.LIVING_COIN_NFT) || {
        mint: SOLANA_FALLBACK.nftMint,
        filmUrl: SOLANA_FALLBACK.nftFilmUrl,
        magicEdenUrl: SOLANA_FALLBACK.nftMagicEdenUrl,
      };
      var liveSol = (rc && rc.getLiveSolana && rc.getLiveSolana()) || {};
      var solPriceTxt = liveSol.priceUsd != null ? ('$' + liveSol.priceUsd) : 'UNAVAILABLE (READ NOT VERIFIED)';
      var solFdvTxt = liveSol.fdvUsd != null ? ('$' + Number(liveSol.fdvUsd).toLocaleString()) : 'UNAVAILABLE';
      var solSupplyTxt = liveSol.supplyUi ? Number(liveSol.supplyUi).toLocaleString() : '1,000,000,000';
      var solFounderTxt = liveSol.founderBalanceUi ? (Number(liveSol.founderBalanceUi).toLocaleString() + ' PROVADIA') : (solCoin.founderPublicHoldingRecord || SOLANA_FALLBACK.founderPublicHoldingRecord);

      bodyHtml += ''
        + '<div class="box" style="border-color:#f0c975;">'
        + '  <div class="box-t"><span>W21 Public Square · Two Separate Networks</span><span class="badge LIVE">SOLANA ≠ CHAIN 777111</span></div>'
        + '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin-top:6px;">'
        + '    <div style="background:#071320;border:1px solid rgba(153,69,255,0.55);border-radius:6px;padding:8px;">'
        + '      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:4px;">'
        + '        <strong style="color:#d8b4ff;font-size:10.5px;">Solana Mainnet · PROVADIA (Token-2022)</strong>'
        + '        <span class="badge" style="border-color:#b480ff;color:#e4ccff;">READ-ONLY · SEPARATE</span>'
        + '      </div>'
        + '      <div style="font-size:8.8px;color:#d6e9f7;word-break:break-all;"><strong>Mint:</strong> <code>' + escapeHtml(solCoin.mint) + '</code></div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;word-break:break-all;"><strong>Pool:</strong> <code>' + escapeHtml(solCoin.pool) + '</code></div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;"><strong>Supply:</strong> ' + escapeHtml(solSupplyTxt) + ' (Token-2022, 6 dec)</div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;word-break:break-all;"><strong>Founder Public Record:</strong> <code>' + escapeHtml(shortAddr(solCoin.founderPublicWallet)) + '</code> · ' + escapeHtml(solFounderTxt) + '</div>'
        + '      <div style="font-size:8.8px;color:#aef6dc;"><strong>Price / FDV:</strong> ' + escapeHtml(solPriceTxt) + ' · ' + escapeHtml(solFdvTxt) + '</div>'
        + '      <div style="font-size:8.5px;color:#ffd27e;margin-top:3px;word-break:break-all;"><strong>Living Coin NFT (1/1):</strong> <code>' + escapeHtml(nftRec.mint) + '</code></div>'
        + '    </div>'
        + '    <div style="background:#071320;border:1px solid rgba(84,236,255,0.55);border-radius:6px;padding:8px;">'
        + '      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:4px;">'
        + '        <strong style="color:#54ecff;font-size:10.5px;">PROVADIA Chain 777111 · PRV</strong>'
        + statusBadge
        + '      </div>'
        + '      <div style="font-size:8.8px;color:#d6e9f7;word-break:break-all;"><strong>RPC:</strong> <code>' + escapeHtml(state.rpcUrl) + '</code> (<code>0xbdb97</code>)</div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;word-break:break-all;"><strong>ERC-20 PRV:</strong> <code>' + CONTRACTS.ProvadiaNativeCoin + '</code></div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;"><strong>PMUSD Registration:</strong> ' + (state.pmusdRegistered ? ('REGISTERED (' + shortAddr(state.livePmusdAddress) + ')') : (state.pmusdStatus === 'READ_FAILED' ? READ_FAIL : 'NOT REGISTERED')) + '</div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;"><strong>Founder Native:</strong> ' + (state.live ? escapeHtml(formatPrvWithUnit(state.founderNativeWei, 2, READ_FAIL)) : READ_FAIL) + ' · <strong>ERC-20:</strong> ' + (state.live ? escapeHtml(formatPrvWithUnit(state.founderErc20Wei, 2, READ_FAIL)) : READ_FAIL) + '</div>'
        + '      <div style="font-size:8.8px;color:#ffd27e;"><strong>DEX Pool:</strong> ' + escapeHtml(state.poolStatus) + ' · <strong>Public Money:</strong> FROZEN</div>'
        + '    </div>'
        + '  </div>'
        + '  <div style="margin-top:8px;padding:6px 8px;background:#050e18;border:1px solid rgba(255,190,92,0.5);border-radius:5px;font-size:8.8px;color:#ffdca3;word-break:break-all;">'
        + '    <strong>Cross-Chain Bridge Status — FROZEN:</strong> <code>ProvadiaSolanaBridgeAndCrossChain</code> (<code>' + CONTRACTS.ProvadiaSolanaBridgeAndCrossChain + '</code>) is strictly <strong>FROZEN</strong>. Solana PROVADIA and Chain 777111 PRV are completely separate networks and never bridged or blended.'
        + '  </div>'
        + '  <div class="row" style="margin-top:6px;">'
        + '    <input id="id-rpc-in" type="text" value="' + escapeHtml(state.rpcUrl) + '" style="flex:1;background:#081623;color:#fff;border:1px solid rgba(84,236,255,0.45);padding:4px 6px;font-size:9.5px;" />'
        + '    <button class="btn" id="id-btn-setrpc" type="button">Switch RPC</button>'
        + '  </div>'
        + '</div>'
        + '<div class="box">'
        + '  <div class="box-t"><span>Address PRV Lookup (Strict Read — Never Shows Failed Read as 0)</span></div>'
        + '  <div class="row">'
        + '    <input id="id-lookup-addr" type="text" value="' + escapeHtml(state.draftInputs.lookupAddr || state.walletAddress || FOUNDER_OWNER) + '" style="flex:1;background:#081623;color:#fff;border:1px solid rgba(240,201,117,0.4);padding:4px 6px;font-size:9.5px;" />'
        + '    <button class="btn gold" id="id-btn-lookup" type="button">Read On-Chain PRV</button>'
        + '  </div>'
        + '  <pre id="id-lookup-out" style="white-space:pre-wrap;font-size:9px;color:#aef6dc;margin-top:4px;background:#050d16;padding:6px;border-radius:4px;">Real JSON-RPC balance lookup for Chain 777111.</pre>'
        + '</div>';
    }

    dBody.innerHTML = tabsHtml + headerHtml + bodyHtml;
    updateStepABenchDomOnly();
    wireInvestDoorHandlers();
  }

  function wireInvestDoorHandlers() {
    var dBody = document.getElementById('d-body');
    if (!dBody) return;

    dBody.querySelectorAll('[data-idtab]').forEach(function (b) {
      b.onclick = function () {
        captureDraftInputsFromDom();
        state.activeTab = b.getAttribute('data-idtab');
        renderInvestDoorBody();
      };
    });

    ['id-seed-prv', 'id-seed-pair'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.oninput = captureDraftInputsFromDom;
    });

    var btnConn = document.getElementById('id-btn-connect');
    if (btnConn) btnConn.onclick = async function () {
      try {
        var wasAlreadyConnected = Boolean(state.walletAddress);
        var addr = await connectMetaMask({ reauthorizePermissions: wasAlreadyConnected });
        var out = document.getElementById('id-market-out') || document.getElementById('id-send-out') || document.getElementById('id-spend-out') || document.getElementById('id-lookup-out');
        if (out && !isStepAFlowLocked()) out.textContent = 'Connected MetaMask: ' + addr;
        if (!isStepAFlowLocked()) renderInvestDoorBody();
        else patchInvestDoorLiveTelemetryDom();
      } catch (e) {
        var outErr = document.getElementById('id-market-out') || document.getElementById('id-lookup-out');
        if (outErr && !isStepAFlowLocked()) outErr.textContent = 'MetaMask: ' + (e.message || e);
      }
    };

    var btnAdd = document.getElementById('id-btn-addchain');
    if (btnAdd) btnAdd.onclick = async function () {
      try {
        await addAndSwitchProvadiaNetwork();
        if (!isStepAFlowLocked()) renderInvestDoorBody();
        else patchInvestDoorLiveTelemetryDom();
      } catch (e) {
        var out = document.getElementById('id-market-out');
        if (out && !isStepAFlowLocked()) out.textContent = 'Add Network: ' + (e.message || e);
      }
    };

    var btnRef = document.getElementById('id-btn-refresh');
    if (btnRef) btnRef.onclick = async function () {
      await refreshChainState({ backgroundTick: isStepAFlowLocked() });
      if (!isStepAFlowLocked()) renderInvestDoorBody();
    };

    var btnPrvLogo = document.getElementById('id-btn-add-prv-logo');
    if (btnPrvLogo) btnPrvLogo.onclick = async function () {
      var rcptEl = document.getElementById('id-logo-receipt');
      if (rcptEl) rcptEl.textContent = 'Requesting MetaMask wallet_watchAsset for PRV…';
      try {
        var res = await addPrvToMetaMask();
        var liveRcpt = document.getElementById('id-logo-receipt');
        if (liveRcpt) liveRcpt.textContent = 'PRV Coin Logo receipt: ' + JSON.stringify(res);
      } catch (e) {
        var errRcpt = document.getElementById('id-logo-receipt');
        if (errRcpt) errRcpt.textContent = 'Add PRV Logo error: ' + (e.message || e);
      }
    };

    var btnPmusdLogo = document.getElementById('id-btn-add-pmusd-logo');
    if (btnPmusdLogo) btnPmusdLogo.onclick = async function () {
      var rcptEl = document.getElementById('id-logo-receipt');
      if (rcptEl) rcptEl.textContent = 'Verifying live Chain 777111 ProvadiaTokenFactory registration for PMUSD…';
      try {
        var res = await addPmusdToMetaMask();
        var liveRcpt = document.getElementById('id-logo-receipt');
        if (liveRcpt) liveRcpt.textContent = 'PMUSD Coin Logo receipt: ' + JSON.stringify(res);
      } catch (e) {
        var errRcpt = document.getElementById('id-logo-receipt');
        if (errRcpt) errRcpt.textContent = 'Add PMUSD Logo error: ' + (e.message || e);
      }
    };

    var btnMintPair = document.getElementById('id-btn-mint-pair');
    if (btnMintPair) {
      btnMintPair.onclick = function () {
        runStepAMetaMaskHandoff();
      };
    }

    var btnAck = document.getElementById('id-btn-step-a-ack');
    if (btnAck) {
      btnAck.onclick = function () {
        acknowledgeUnknownStepAStatus();
      };
    }

    var btnCopy = document.getElementById('id-btn-copy-addr');
    if (btnCopy) btnCopy.onclick = function () {
      if (state.walletAddress && navigator.clipboard) {
        navigator.clipboard.writeText(state.walletAddress);
        btnCopy.textContent = 'Copied!';
        setTimeout(function () { btnCopy.textContent = 'Copy Address'; }, 1500);
      }
    };

    var btnSetRpc = document.getElementById('id-btn-setrpc');
    if (btnSetRpc) btnSetRpc.onclick = async function () {
      var v = document.getElementById('id-rpc-in').value.trim();
      if (isAllowedRpc(v)) {
        state.rpcUrl = v;
        try { localStorage.setItem(LS_RPC, v); } catch (e) { /* ignore */ }
        await refreshChainState({ backgroundTick: false });
        renderInvestDoorBody();
      }
    };

    var btnLookup = document.getElementById('id-btn-lookup');
    if (btnLookup) btnLookup.onclick = async function () {
      var out = document.getElementById('id-lookup-out');
      var addr = document.getElementById('id-lookup-addr').value.trim();
      state.draftInputs.lookupAddr = addr;
      try {
        if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) throw new Error('Enter a valid 40-hex 0x address');
        var settled = await Promise.allSettled([
          rpc('eth_getBalance', [addr, 'latest']),
          rpc('eth_getCode', [CONTRACTS.ProvadiaNativeCoin, 'latest']),
          ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.balanceOf + padAddr(addr)),
        ]);
        var natRaw = settled[0].status === 'fulfilled' ? settled[0].value : null;
        var codeRaw = settled[1].status === 'fulfilled' ? settled[1].value : null;
        var ercRaw = settled[2].status === 'fulfilled' ? settled[2].value : null;
        var natWei = parseHexQuantityStrict(natRaw);
        var ercWei = hasDeployedBytecode(codeRaw) ? decodeWordBigIntStrict(ercRaw, 0) : null;
        out.textContent = JSON.stringify({
          address: addr,
          rpcUrl: state.rpcUrl,
          chainId: CHAIN_ID_DEC,
          nativePrv: formatPrvWithUnit(natWei, 4, READ_FAIL),
          erc20Prv: formatPrvWithUnit(ercWei, 4, READ_FAIL),
        }, null, 2);
      } catch (e) {
        out.textContent = 'READ FAILED: ' + (e.message || e);
      }
    };
  }

  if (window.ethereum && window.ethereum.on) {
    try {
      window.ethereum.on('accountsChanged', function (accs) {
        state.walletAddress = accs && accs[0] ? accs[0] : null;
        refreshWalletBalances().then(function () {
          updateTopbarBadge();
          patchInvestDoorLiveTelemetryDom();
        });
      });
      window.ethereum.on('chainChanged', function (cid) {
        state.walletChainHex = cid;
        refreshWalletBalances().then(function () {
          updateTopbarBadge();
          patchInvestDoorLiveTelemetryDom();
        });
      });
    } catch (e) { /* ignore */ }
  }

  window.PROVADIA_INVEST_DOOR = {
    CHAIN_ID: CHAIN_ID_DEC,
    CHAIN_ID_HEX: CHAIN_ID_HEX,
    DEFAULT_PUBLIC_RPC: DEFAULT_PUBLIC_RPC,
    FOUNDER_OWNER: FOUNDER_OWNER,
    CONTRACTS: CONTRACTS,
    PUBLIC_MONEY_FROZEN: PUBLIC_MONEY_FROZEN,
    BRIDGE_FROZEN: BRIDGE_FROZEN,
    STEP_A_SENT_MESSAGE: STEP_A_SENT_MESSAGE,
    getState: function () { return state; },
    isPoolOpen: isPoolOpen,
    isPoolInitializedOnChain: isPoolInitializedOnChain,
    refresh: refreshChainState,
    open: openInvestDoor,
    getLiveExplorerSnapshot: buildLiveExplorerSnapshot,
    connectMetaMask: connectMetaMask,
    addNetwork: addAndSwitchProvadiaNetwork,
    addPrvToMetaMask: addPrvToMetaMask,
    addPmusdToMetaMask: addPmusdToMetaMask,
    resolveLivePmusdAddress: resolveLivePmusdAddress,
    runStepAMetaMaskHandoff: runStepAMetaMaskHandoff,
    acknowledgeUnknownStepAStatus: acknowledgeUnknownStepAStatus,
    _abi: { encodeMintResidentCoin: encodeMintResidentCoin, encodeApprove: encodeApprove, encodeAddLiquidity: encodeAddLiquidity, encodeSwap: encodeSwap, computeAmmOut: computeAmmOut, parseEther: parseEther, formatEther: formatEther },
  };

  window.PROVADIA_LOGO_STEP = {
    LOGO_IMAGE_URL: COIN_LOGO_IMAGE_512,
    PRV_ADDRESS: CONTRACTS.ProvadiaNativeCoin,
    addPrvToMetaMask: addPrvToMetaMask,
    addPmusdToMetaMask: addPmusdToMetaMask,
    resolveLivePmusdAddress: resolveLivePmusdAddress,
    getLastReceipt: function () { return state.lastLogoReceipt; },
  };

  syncPassiveMetaMaskConnection();
  refreshChainState({ backgroundTick: false }).then(function () {
    syncPassiveMetaMaskConnection();
    if (window.__PROVADIA_V11__ && window.__PROVADIA_V11__.refreshHolographicScreens) {
      window.__PROVADIA_V11__.refreshHolographicScreens();
    }
    try {
      var door = new URLSearchParams(window.location.search).get('door');
      if (door === 'invest') {
        var signedIn = Boolean(window.PROVADIA_SIGNIN_GATE && window.PROVADIA_SIGNIN_GATE.isSignedIn && window.PROVADIA_SIGNIN_GATE.isSignedIn());
        if (signedIn) {
          if (window.__PROVADIA_V8_1__ && window.__PROVADIA_V8_1__.enterProvadiaFromLanding) {
            window.__PROVADIA_V8_1__.enterProvadiaFromLanding(true);
            openInvestDoor('market');
          }
        } else if (window.PROVADIA_SIGNIN_GATE && window.PROVADIA_SIGNIN_GATE.queueAfterSignIn) {
          window.PROVADIA_SIGNIN_GATE.queueAfterSignIn(function () {
            if (window.__PROVADIA_V8_1__ && window.__PROVADIA_V8_1__.enterProvadiaFromLanding) {
              window.__PROVADIA_V8_1__.enterProvadiaFromLanding(true);
            }
            openInvestDoor('market');
          });
        }
      }
    } catch (e) { /* ignore */ }
  });

  setInterval(function () {
    refreshChainState({ backgroundTick: true }).then(function () {
      if (window.__PROVADIA_V11__ && window.__PROVADIA_V11__.refreshHolographicScreens) {
        window.__PROVADIA_V11__.refreshHolographicScreens();
      }
    });
  }, resolveRedrawIntervalMs());
})();
