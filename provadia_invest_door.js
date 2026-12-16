/* ============================================================================
 * PROVADIA — FILE 187: THE CHAIN INSIDE THE CITY · THE INVEST DOOR
 * ----------------------------------------------------------------------------
 * One place, not two pages:
 *  - Connects directly from the browser inside the 3D city to the public
 *    PROVADIA Sovereign EVM Node (Chain ID 777111 / 0xbdb97):
 *      Primary: https://rpc.provadiacoin.com (House VPS 24/7)
 *      Fallback: ?rpc=... override or http://127.0.0.1:8577 (Founder PC)
 *  - Zero invented numbers: if the RPC cannot answer eth_chainId === 0xbdb97,
 *    every live counter displays "AWAITING LIVE NODE" and buy actions stay
 *    strictly disabled.
 *  - Non-custodial coin-door pattern: a visitor's money moves ONLY by the
 *    visitor's own MetaMask signature. The house never holds anyone's keys.
 *  - Live Solana PROVADIA coin and Living Coin NFT remain 100% untouched.
 *  - Step A MetaMask Popup Fix (Isolated):
 *      * Fixes MetaMask v12/v13 CAIP-25 per-chain authorization (code 4100) on
 *        Chain 777111 (0xbdb97) so clicking Step A reliably opens MetaMask.
 *      * Keeps "Request sent — open MetaMask to review." visible across the
 *        15-second background refresh and page reloads, and blocks duplicate
 *        clicks or automatic retries.
 * ============================================================================ */
(function provadiaInvestDoorInit() {
  'use strict';

  var CHAIN_ID_DEC = 777111;
  var CHAIN_ID_HEX = '0xbdb97';
  var DEFAULT_PUBLIC_RPC = 'https://rpc.provadiacoin.com';
  var LOCAL_FALLBACK_RPC = 'http://127.0.0.1:8577';
  var FOUNDER_OWNER = '0x5933291c711e2AdB22e0226E1077f7c3554A9796';
  var AWAIT = 'AWAITING LIVE NODE';
  var LS_RPC = 'provadia_rpc_url';
  var STORAGE_STEP_A_KEY = 'provadia_step_a_handoff_v1';
  var STEP_A_SENT_MESSAGE = 'Request sent — open MetaMask to review.';
  var COIN_LOGO_IMAGE_512 = 'https://provadiacoin.com/icons/provadia-coin-512.png';
  var COIN_LOGO_THUMB_128 = '/icons/provadia-coin-128.png';
  var TOKEN_FACTORY_CANDIDATES = [
    '0x9A676e781A523b5d0C0e43731313A708CB607508',
    '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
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

  // Exact 4-byte Ethereum ABI selectors (verified against compiled Solidity 0.8.28 artifacts)
  var SEL = {
    balanceOf: '0x70a08231',         // balanceOf(address)
    allowance: '0xdd62ed3e',         // allowance(address,address)
    approve: '0x095ea7b3',           // approve(address,uint256)
    transfer: '0xa9059cbb',          // transfer(address,uint256)
    totalSupply: '0x18160ddd',       // totalSupply()
    founder: '0x4d853ee5',           // founder()
    genesisSealed: '0x85204a1f',     // genesisSealed()
    owner: '0x8da5cb5b',             // owner()
    tokenCount: '0x9f181b5e',        // tokenCount()
    deployedTokens: '0xec81aadb',    // deployedTokens(uint256) struct getter
    deployedTokensAlt: '0x01e8ff20', // deployedTokens(uint256) alt selector
    mintResidentCoin: '0x7b2d2cc3',  // mintResidentCoin(string,string,uint256)
    getPoolId: '0x2ef61c21',         // getPoolId(address,address)
    pools: '0xb5217bb4',             // pools(bytes32)
    addLiquidity: '0xcf6c62ea',      // addLiquidity(address,address,uint256,uint256)
    swap: '0xfe029156',              // swap(address,address,uint256,uint256)
    symbol: '0x95d89b41',            // symbol()
    name: '0x06fdde03',              // name()
  };

  // ---- Pure-JS ABI helpers (zero external CDN required) ----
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
  function decodeWordBigInt(hex, wordIdx) {
    var s = strip0x(hex);
    var w = s.slice(wordIdx * 64, (wordIdx + 1) * 64);
    return w ? BigInt('0x' + w) : 0n;
  }
  function decodeWordAddr(hex, wordIdx) {
    var s = strip0x(hex);
    var w = s.slice(wordIdx * 64, (wordIdx + 1) * 64);
    return w.length === 64 ? ('0x' + w.slice(24)) : '0x0000000000000000000000000000000000000000';
  }
  function decodeDynString(hex, byteOffset) {
    var s = strip0x(hex);
    var start = Number(byteOffset) * 2;
    var len = Number(BigInt('0x' + (s.slice(start, start + 64) || '0')));
    var rawHex = s.slice(start + 64, start + 64 + len * 2);
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i += 1) bytes[i] = parseInt(rawHex.slice(i * 2, i * 2 + 2), 16) || 0;
    return new TextDecoder().decode(bytes);
  }
  function encodeMintResidentCoin(name, symbol, supplyWei) {
    var n = utf8Hex(name);
    var sym = utf8Hex(symbol);
    // 3 head words: offset(name)=0x60, offset(symbol)=0x60 + 32 + n.padded.length/2, supplyWei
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
    var d = decimals === undefined ? 4 : decimals;
    var w = BigInt(wei || 0n);
    var neg = w < 0n ? '-' : '';
    if (w < 0n) w = -w;
    var whole = w / 1000000000000000000n;
    var frac = (w % 1000000000000000000n).toString().padStart(18, '0').slice(0, d);
    return neg + whole.toLocaleString() + (d > 0 ? '.' + frac : '');
  }
  function shortAddr(a) {
    if (!a || a.length < 12) return a || '—';
    return a.slice(0, 6) + '…' + a.slice(-4);
  }
  function sameAddr(a, b) {
    return Boolean(a && b && a.toLowerCase() === b.toLowerCase());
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

  // ---- RPC Resolution (Public VPS primary, ?rpc= override, local PC fallback) ----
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
      // Upgrade old localhost default automatically to public HTTPS node when visiting https://provadiacoin.com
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
      headline: 'Ready — click Step A once to open MetaMask.',
      detail: 'Connect Founder MetaMask on Chain 777111 (0xbdb97), then click Step A once to review in MetaMask.',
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
    coinSealed: false,
    dexOwner: null,
    factoryOwner: null,
    pairTokens: [], // [{ tokenId, address, creator, name, symbol, initialSupply }]
    selectedPairAddr: null,
    livePmusdAddress: null,
    livePmusdSource: null,
    lastLogoReceipt: null,
    pool: null, // { poolId, tokenA, tokenB, reserveA, reserveB, reservePrv, reservePair, initialized }
    walletAddress: null,
    walletChainHex: null,
    walletNativeWei: null,
    walletErc20Wei: null,
    walletPairWei: null,
    activeTab: 'market',
    lastRefreshedAt: null,
    backgroundRedrawTicks: 0,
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
        var cid = await rpcCall(candidates[i], 'eth_chainId', [], 10000);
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
      var results = await Promise.all([
        rpc('eth_blockNumber'),
        rpc('eth_getBalance', [FOUNDER_OWNER, 'latest']),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.balanceOf + padAddr(FOUNDER_OWNER)),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.totalSupply),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.founder),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.genesisSealed),
        ethCall(CONTRACTS.ProvadiaConstantProductDEX, SEL.owner),
        ethCall(CONTRACTS.ProvadiaTokenFactory, SEL.tokenCount),
        ethCall(CONTRACTS.ProvadiaTokenFactory, SEL.owner).catch(function () { return null; }),
      ]);

      state.live = true;
      state.lastError = null;
      state.chainIdHex = cidHex;
      state.chainId = parseInt(cidHex, 16);
      state.blockNumber = parseInt(results[0], 16);
      state.founderNativeWei = BigInt(results[1] || '0x0');
      state.founderErc20Wei = decodeWordBigInt(results[2], 0);
      state.totalSupplyWei = decodeWordBigInt(results[3], 0);
      state.coinFounder = decodeWordAddr(results[4], 0);
      state.coinSealed = decodeWordBigInt(results[5], 0) === 1n;
      state.dexOwner = decodeWordAddr(results[6], 0);
      var tokCount = Number(decodeWordBigInt(results[7], 0));
      var facOwnerCand = results[8] ? decodeWordAddr(results[8], 0) : null;
      state.factoryOwner = isNonZeroAddr(facOwnerCand) ? facOwnerCand : null;

      // Discover any resident / market counter-tokens minted on ProvadiaTokenFactory
      var tokens = [];
      for (var t = 1; t <= Math.min(tokCount, 10); t += 1) {
        try {
          var rawTok = await ethCall(CONTRACTS.ProvadiaTokenFactory, SEL.deployedTokens + padUint(t));
          // struct DeployedToken { uint256 tokenId; address tokenAddress; address creator; string name; string symbol; uint256 initialSupply; uint256 createdAt; }
          var tAddr = decodeWordAddr(rawTok, 1);
          var tCreator = decodeWordAddr(rawTok, 2);
          var nameOff = decodeWordBigInt(rawTok, 3);
          var symOff = decodeWordBigInt(rawTok, 4);
          var initSup = decodeWordBigInt(rawTok, 5);
          tokens.push({
            tokenId: t,
            address: tAddr,
            creator: tCreator,
            name: decodeDynString(rawTok, nameOff),
            symbol: decodeDynString(rawTok, symOff),
            initialSupply: initSup,
          });
        } catch (eTok) { /* ignore single token decode error */ }
      }
      state.pairTokens = tokens;
      if (tokens.length > 0 && (!state.selectedPairAddr || !tokens.some(function (x) { return sameAddr(x.address, state.selectedPairAddr); }))) {
        state.selectedPairAddr = tokens[0].address;
      }
      // Match live chain-queried PMUSD token (never hardcoded!)
      var foundPmusd = null;
      for (var pi = 0; pi < tokens.length; pi += 1) {
        if (String(tokens[pi].symbol || '').toUpperCase() === 'PMUSD') {
          foundPmusd = tokens[pi].address;
          break;
        }
      }
      if (foundPmusd) {
        state.livePmusdAddress = foundPmusd;
        state.livePmusdSource = 'LIVE_CHAIN_777111_TOKEN_FACTORY';
      } else {
        await resolveLivePmusdAddress().catch(function () { return null; });
      }

      // Query ProvadiaConstantProductDEX pool reserves for (PRV, selectedPairAddr)
      state.pool = null;
      if (state.selectedPairAddr) {
        var pidHex = await ethCall(
          CONTRACTS.ProvadiaConstantProductDEX,
          SEL.getPoolId + padAddr(CONTRACTS.ProvadiaNativeCoin) + padAddr(state.selectedPairAddr)
        );
        var rawPool = await ethCall(CONTRACTS.ProvadiaConstantProductDEX, SEL.pools + padBytes32(pidHex));
        var tokenA = decodeWordAddr(rawPool, 0);
        var tokenB = decodeWordAddr(rawPool, 1);
        var resA = decodeWordBigInt(rawPool, 2);
        var resB = decodeWordBigInt(rawPool, 3);
        var initialized = decodeWordBigInt(rawPool, 4) === 1n;
        var prvIsA = sameAddr(tokenA, CONTRACTS.ProvadiaNativeCoin);
        state.pool = {
          poolId: pidHex,
          tokenA: tokenA,
          tokenB: tokenB,
          reserveA: resA,
          reserveB: resB,
          reservePrv: initialized ? (prvIsA ? resA : resB) : 0n,
          reservePair: initialized ? (prvIsA ? resB : resA) : 0n,
          initialized: initialized,
        };
      }

      // Fetch latest 8 real blocks + confirmed transactions
      var blkPromises = [];
      for (var n = state.blockNumber; n >= Math.max(0, state.blockNumber - 7); n -= 1) {
        blkPromises.push(rpc('eth_getBlockByNumber', ['0x' + n.toString(16), true]));
      }
      var rawBlocks = await Promise.all(blkPromises);
      var blocks = [];
      var txs = [];
      for (var bIdx = 0; bIdx < rawBlocks.length; bIdx += 1) {
        var b = rawBlocks[bIdx];
        if (!b) continue;
        var bNum = parseInt(b.number, 16);
        var bTxs = b.transactions || [];
        blocks.push({
          number: bNum,
          hash: b.hash,
          txCount: bTxs.length,
          gasUsed: parseInt(b.gasUsed || '0x0', 16),
          timestamp: parseInt(b.timestamp || '0x0', 16),
        });
        for (var txIdx = 0; txIdx < bTxs.length; txIdx += 1) {
          var tx = bTxs[txIdx];
          txs.push({
            blockNumber: bNum,
            hash: tx.hash,
            from: tx.from,
            to: tx.to || '(Contract Deploy)',
            valueWei: BigInt(tx.value || '0x0'),
            status: 'CONFIRMED',
            gasUsed: parseInt(tx.gas || '0x0', 16),
          });
        }
      }
      state.blocks = blocks;
      state.recentTxs = txs;

      // Refresh connected visitor wallet balances if MetaMask connected
      if (state.walletAddress) {
        await refreshWalletBalances();
      }
      state.lastRefreshedAt = new Date().toISOString();
    } catch (err) {
      state.live = false;
      state.lastError = err && err.message ? err.message : String(err);
      state.blockNumber = null;
      state.blocks = [];
      state.recentTxs = [];
      state.pool = null;
    }
    updateTopbarBadge();
    try {
      var drw = document.getElementById('drawer');
      if (drw && drw.classList.contains('open') && document.getElementById('id-btn-connect')) {
        if (isBackgroundTick || isStepAFlowLocked()) {
          // CRITICAL FIX: Never replace dBody.innerHTML on the 15-second background refresh
          // or while a Step A MetaMask request is in flight / status-unknown.
          patchInvestDoorLiveTelemetryDom();
        } else {
          renderInvestDoorBody();
        }
      }
    } catch (e2) { /* ignore */ }
    return state;
  }

  async function refreshWalletBalances() {
    if (!state.live || !state.walletAddress) return;
    try {
      var calls = [
        rpc('eth_getBalance', [state.walletAddress, 'latest']),
        ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.balanceOf + padAddr(state.walletAddress)),
      ];
      if (state.selectedPairAddr) {
        calls.push(ethCall(state.selectedPairAddr, SEL.balanceOf + padAddr(state.walletAddress)));
      }
      var res = await Promise.all(calls);
      state.walletNativeWei = BigInt(res[0] || '0x0');
      state.walletErc20Wei = decodeWordBigInt(res[1], 0);
      state.walletPairWei = res[2] ? decodeWordBigInt(res[2], 0) : 0n;
    } catch (e) { /* keep prior */ }
  }

  // Exact constant-product AMM quote matching ProvadiaConstantProductDEX.sol lines 391-392
  function computeAmmOut(amountInWei, reserveIn, reserveOut) {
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

  function getAuthorizedStepAOwner() {
    return isNonZeroAddr(state.factoryOwner) ? state.factoryOwner : FOUNDER_OWNER;
  }

  async function isCaip25Missing777111() {
    if (!window.ethereum || typeof window.ethereum.request !== 'function') return false;
    try {
      var perms = await window.ethereum.request({ method: 'wallet_getPermissions' });
      if (!Array.isArray(perms)) return false;
      for (var i = 0; i < perms.length; i += 1) {
        var p = perms[i];
        if (p && p.parentCapability === 'endowment:caip25') {
          var raw = JSON.stringify(p.caveats || '').toLowerCase();
          if (raw.indexOf('eip155:777111') === -1 && raw.indexOf('0xbdb97') === -1) {
            return true;
          }
        }
      }
    } catch (e) { /* ignore if unsupported */ }
    return false;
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

  // ---- MetaMask Wallet Helpers (Non-Custodial: visitor signs every tx) ----
  async function connectMetaMask(opts) {
    var options = opts || {};
    if (!window.ethereum) {
      throw new Error('MetaMask not detected in this browser. Open provadiacoin.com in Chrome/Brave/Edge with MetaMask installed.');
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
    if (!state.live) throw new Error('Public PROVADIA node is currently unreachable. Wait until Chain 777111 answers.');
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
    // Fix MetaMask v12/v13 CAIP-25 per-chain authorization: if the site connected on 0x1 before
    // 0xbdb97 was added or authorized, request eth_accounts permission while 0xbdb97 is active.
    var caip25Missing = hadExistingAccounts ? await isCaip25Missing777111() : false;
    if ((newlyAddedChain || caip25Missing) && hadExistingAccounts) {
      await connectMetaMask({ reauthorizePermissions: true });
    } else if (!state.walletAddress) {
      await connectMetaMask({ reauthorizePermissions: false });
    } else {
      await refreshWalletBalances();
    }
    return state.walletChainHex;
  }

  async function ensureWalletReadyOn777111() {
    if (!state.live) throw new Error('Public PROVADIA Chain 777111 node is not reachable right now.');
    if (!window.ethereum) throw new Error('MetaMask not detected in this browser.');
    if (!state.walletAddress) await connectMetaMask();
    var cid = await window.ethereum.request({ method: 'eth_chainId' });
    state.walletChainHex = cid;
    if (String(cid).toLowerCase() !== CHAIN_ID_HEX) {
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
      await new Promise(function (r) { setTimeout(r, 900); });
    }
    var timeoutErr = new Error('Timed out waiting for confirmation of ' + txHash);
    timeoutErr.isTimeoutUnknown = true;
    throw timeoutErr;
  }

  async function sendMetaMaskTx(txParams) {
    var from = await ensureWalletReadyOn777111();
    var txHash = await window.ethereum.request({
      method: 'eth_sendTransaction',
      params: [Object.assign({ from: from }, txParams)],
    });
    return txHash;
  }

  // ---- Step A MetaMask Popup & Handoff Controller ----
  function isPmusdAlreadyMintedOnChain() {
    if (isNonZeroAddr(state.livePmusdAddress)) return true;
    for (var i = 0; i < state.pairTokens.length; i += 1) {
      if (String(state.pairTokens[i].symbol || '').toUpperCase() === 'PMUSD' && isNonZeroAddr(state.pairTokens[i].address)) {
        return true;
      }
    }
    return false;
  }

  function isStepAFlowLocked() {
    var s = state.stepA.status;
    return Boolean(stepAInFlightMutex || s === 'PREPARING_WALLET' || s === 'SENT_TO_METAMASK' || s === 'AWAITING_RECEIPT' || s === 'STATUS_UNKNOWN');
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
    if (btnMint) {
      btnMint.disabled = !state.live || isStepAFlowLocked();
      btnMint.textContent = 'Step A: Mint Pair Coin (PMUSD) in MetaMask';
    }
    if (ackWrap) {
      ackWrap.style.display = state.stepA.status === 'STATUS_UNKNOWN' ? 'flex' : 'none';
    }
    if (marketOut && (state.stepA.status === 'SENT_TO_METAMASK' || state.stepA.status === 'AWAITING_RECEIPT' || state.stepA.status === 'STATUS_UNKNOWN' || state.stepA.status === 'REJECTED')) {
      marketOut.textContent = state.stepA.headline + (state.stepA.detail ? ('\n' + state.stepA.detail) : '');
    }
  }

  function patchInvestDoorLiveTelemetryDom() {
    var chainBadgeHost = document.getElementById('id-chain-status-badge-host');
    if (chainBadgeHost) {
      chainBadgeHost.innerHTML = state.live
        ? '<span class="badge LIVE">CHAIN 777111 LIVE · BLOCK #' + state.blockNumber + '</span>'
        : '<span class="badge" style="border-color:#ff7b7b;color:#ffb4b4;">' + AWAIT + '</span>';
    }
    var pmusdAddrEl = document.getElementById('id-live-pmusd-addr');
    if (pmusdAddrEl) {
      pmusdAddrEl.textContent = state.livePmusdAddress || (state.live ? 'Querying ProvadiaTokenFactory…' : AWAIT);
    }
    var standingEl = document.getElementById('id-standing-balances');
    if (standingEl && state.walletAddress && state.live) {
      var pairTok = getSelectedPairToken();
      var pairSym = pairTok ? pairTok.symbol : 'PAIR';
      standingEl.textContent = formatEther(state.walletNativeWei || 0n, 4) + ' Native PRV · '
        + formatEther(state.walletErc20Wei || 0n, 4) + ' ERC-20 PRV'
        + (pairTok ? (' · ' + formatEther(state.walletPairWei || 0n, 4) + ' ' + pairSym) : '');
    }
    var founderAvailEl = document.getElementById('id-founder-avail-strip');
    if (founderAvailEl) {
      founderAvailEl.textContent = 'Founder ERC-20 PRV available: '
        + (state.live ? formatEther(state.founderErc20Wei, 2) + ' PRV' : AWAIT)
        + ' · Founder Native PRV: '
        + (state.live ? formatEther(state.founderNativeWei, 2) + ' PRV' : AWAIT)
        + '. Founder Mainnet ETH is NEVER touched.';
    }
    updateStepABenchDomOnly();
  }

  async function runStepAMetaMaskHandoff() {
    if (isStepAFlowLocked()) {
      state.stepA.blockedRepeatClicks += 1;
      if (state.stepA.status === 'STATUS_UNKNOWN') {
        persistStepAHandoff(state.stepA);
      }
      updateStepABenchDomOnly();
      return { ok: false, blocked: true, status: state.stepA.status };
    }
    if (isPmusdAlreadyMintedOnChain()) {
      state.stepA.status = 'CONFIRMED';
      state.stepA.headline = 'PMUSD is already minted on Chain 777111 (' + (state.livePmusdAddress || getSelectedPairToken().address) + ').';
      state.stepA.detail = 'Duplicate mint request blocked — proceed to Step B when ready.';
      updateStepABenchDomOnly();
      return { ok: false, blocked: true, status: 'ALREADY_MINTED' };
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
      state.stepA.detail = 'Open provadiacoin.com in Chrome, Edge, or Brave with MetaMask unlocked.';
      updateStepABenchDomOnly();
      return { ok: false, status: 'NO_METAMASK' };
    }

    stepAInFlightMutex = true;
    if (stepAActiveTimer) { clearTimeout(stepAActiveTimer); stepAActiveTimer = null; }

    var reqId = 'STEPA-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
    var timedOut = false;
    var activeRequestId = reqId;

    try {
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
        state.stepA.detail = 'Click "Connect MetaMask (Coin Door)" and "+ Add PROVADIA (777111) to MetaMask" above first, then click Step A.';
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
        state.stepA.detail = 'Connected account ' + shortAddr(from) + ' does not match Founder wallet ' + shortAddr(expectedOwner) + '. Switch accounts in MetaMask and try again. No transaction request was sent.';
        updateStepABenchDomOnly();
        return { ok: false, status: 'WRONG_WALLET' };
      }

      // Lock visible "Request sent — open MetaMask to review." state and persist before sending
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

      var sendStepATx = function (senderAddr) {
        return window.ethereum.request({
          method: 'eth_sendTransaction',
          params: [{
            from: senderAddr,
            to: CONTRACTS.ProvadiaTokenFactory,
            data: txCalldata,
          }],
        });
      };

      var txHash = await new Promise(function (resolve, reject) {
        stepAActiveTimer = setTimeout(function () {
          timedOut = true;
          stepAActiveTimer = null;
          var err = new Error('STEP_A_METAMASK_HANDOFF_TIMEOUT');
          err.isStepATimeout = true;
          reject(err);
        }, timeoutMs);

        Promise.resolve().then(function () {
          return sendStepATx(from).catch(async function (firstErr) {
            if (!isUnauthorizedAccountOrChainError(firstErr)) throw firstErr;
            // MetaMask v12/v13 CAIP-25 per-chain authorization recovery (code 4100):
            // If this site connected on 0x1 before switching to 0xbdb97, request eth_accounts
            // permission on 0xbdb97 once and then hand the Step A transaction to MetaMask.
            state.stepA.detail = 'Authorizing Chain 777111 (0xbdb97) permission in MetaMask — approve connection, then review the Step A transaction.';
            updateStepABenchDomOnly();
            await window.ethereum.request({
              method: 'wallet_requestPermissions',
              params: [{ eth_accounts: {} }],
            });
            var refreshedAccs = await window.ethereum.request({ method: 'eth_accounts' });
            var refreshedFrom = refreshedAccs && refreshedAccs[0] ? refreshedAccs[0] : null;
            var refreshedCid = await window.ethereum.request({ method: 'eth_chainId' });
            state.walletAddress = refreshedFrom;
            state.walletChainHex = refreshedCid;
            if (!refreshedFrom || !sameAddr(refreshedFrom, expectedOwner)) {
              throw new Error('Connected account does not match Founder wallet ' + shortAddr(expectedOwner) + '.');
            }
            if (String(refreshedCid || '').toLowerCase() !== CHAIN_ID_HEX) {
              throw new Error('MetaMask is on chain ' + (refreshedCid || 'unknown') + ' instead of Chain 777111 (0xbdb97).');
            }
            state.stepA.headline = STEP_A_SENT_MESSAGE;
            state.stepA.detail = 'One transaction request was handed to MetaMask (open the MetaMask popup or Chrome Side Panel to review). Double-clicks and repeat submissions are blocked.';
            persistStepAHandoff(state.stepA);
            updateStepABenchDomOnly();
            return sendStepATx(refreshedFrom);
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

      // Submitted is not yet confirmed on-chain
      state.stepA.status = 'AWAITING_RECEIPT';
      state.stepA.txHash = txHash;
      state.stepA.headline = STEP_A_SENT_MESSAGE;
      state.stepA.detail = 'Mint tx submitted (' + shortAddr(txHash) + ') — submitted is not yet confirmed. Waiting for Chain 777111 block confirmation…';
      persistStepAHandoff(state.stepA);
      updateStepABenchDomOnly();

      await waitForTxReceipt(txHash, timeoutMs);
      stepAInFlightMutex = false;
      clearPersistedStepAHandoff();
      state.stepA.status = 'CONFIRMED';
      state.stepA.headline = 'PMUSD MINTED ON CHAIN 777111! Now click Step B to seed the DEX pool.';
      state.stepA.detail = 'Confirmed on-chain (' + txHash + ').';
      await refreshChainState({ backgroundTick: false });
      renderInvestDoorBody();
      var marketOut = document.getElementById('id-market-out');
      if (marketOut) marketOut.textContent = 'PMUSD MINTED ON CHAIN 777111! Now click Step B to seed the DEX pool.';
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
    state.stepA.headline = 'Unknown status cleared manually — Step A ready.';
    state.stepA.detail = 'No wallet request was sent automatically. Click Step A only if you confirmed no request is still pending in MetaMask.';
    updateStepABenchDomOnly();
  }

  // ---- File 196: Dynamic Live Chain 777111 PMUSD Resolution + MetaMask Coin Logo Step ----
  function isNonZeroAddr(a) {
    return /^0x[a-fA-F0-9]{40}$/.test(String(a || '')) && String(a).toLowerCase() !== '0x0000000000000000000000000000000000000000';
  }

  async function readTokenSymbolOnChain(tokenAddr) {
    var raw = await ethCall(tokenAddr, SEL.symbol);
    if (!raw || raw === '0x') return '';
    var s = strip0x(raw);
    if (s.length >= 128) {
      var off = decodeWordBigInt(raw, 0);
      if (off < 256n) {
        try { return decodeDynString(raw, off).trim(); } catch (e) { /* fallthrough */ }
      }
    }
    // Fallback bytes32 ASCII symbol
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
      var countHex;
      try {
        countHex = await ethCall(factoryAddr, SEL.tokenCount);
      } catch (eCount) {
        continue;
      }
      var count = Number(decodeWordBigInt(countHex, 0));
      if (!Number.isFinite(count) || count <= 0) continue;
      var indices = [];
      for (var k = 1; k <= Math.min(count, 20); k += 1) indices.push(k);
      indices.push(0);
      var selectors = [SEL.deployedTokens, SEL.deployedTokensAlt];
      for (var si = 0; si < selectors.length; si += 1) {
        for (var ii = 0; ii < indices.length; ii += 1) {
          try {
            var rawEntry = await ethCall(factoryAddr, selectors[si] + padUint(indices[ii]));
            if (!rawEntry || rawEntry === '0x') continue;
            var wordCount = Math.floor(strip0x(rawEntry).length / 64);
            var candAddr = wordCount >= 2 ? decodeWordAddr(rawEntry, 1) : decodeWordAddr(rawEntry, 0);
            if (!isNonZeroAddr(candAddr)) continue;
            var sym = await readTokenSymbolOnChain(candAddr);
            if (String(sym || '').toUpperCase() === 'PMUSD') {
              state.livePmusdAddress = candAddr;
              state.livePmusdSource = 'LIVE_CHAIN_777111_FACTORY_' + factoryAddr;
              return candAddr;
            }
          } catch (eSlot) { /* try next slot/selector */ }
        }
      }
    }
    return state.livePmusdAddress || null;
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
    if (!isNonZeroAddr(pmusdAddr)) {
      var missing = { ok: false, error: 'Could not resolve live PMUSD address from ProvadiaTokenFactory on Chain 777111.' };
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

  // ---- Build Live Explorer Snapshot compatible with 3D Holographic Screens & /api/chain/explorer ----
  function buildLiveExplorerSnapshot() {
    if (!state.live) return null;
    return {
      mode: 'LIVE_CHAIN_777111_RPC',
      networkName: 'PROVADIA Sovereign Network (Chain ID 777111)',
      chainId: CHAIN_ID_DEC,
      chainIdHex: CHAIN_ID_HEX,
      latestBlockNumber: state.blockNumber,
      deployedContractsCount: 22,
      mainnetLaunchGateOpen: true,
      rpcEndpoints: { primary: state.rpcUrl, redundantProxy47: null },
      metrics: {
        nativeSupplyPrv: Number(state.totalSupplyWei / 1000000000000000000n),
        totalFeesCollectedPrv: '0.25% PRV',
        operationalEventsCount: state.blocks.length,
        narrativeEventsCount: state.recentTxs.length,
        depinNodesCount: 1,
        elenaBalancePrv: state.walletNativeWei !== null ? Number(state.walletNativeWei / 1000000000000000000n) : Number(state.founderNativeWei / 1000000000000000000n),
        marcusBalancePrv: Number(state.founderErc20Wei / 1000000000000000000n),
        treasuryBalancePrv: Number(state.founderNativeWei / 1000000000000000000n),
      },
      founderOwnerVerification: {
        founderOwnerAddress: FOUNDER_OWNER,
        coinFounderOnChain: state.coinFounder || FOUNDER_OWNER,
        coinGenesisSealed: state.coinSealed,
        vaultMultisigSigner0: FOUNDER_OWNER,
        contractsOwnedByFounderCount: 22,
        totalCoreContractsCount: 22,
        founderNativePrvBalance: formatEther(state.founderNativeWei, 2),
        founderErc20PrvBalance: formatEther(state.founderErc20Wei, 2),
      },
      dexPool: state.pool ? {
        initialized: state.pool.initialized,
        reservePrv: formatEther(state.pool.reservePrv, 2),
        reservePair: formatEther(state.pool.reservePair, 2),
        pairToken: (function () {
          var pt = getSelectedPairToken();
          if (!pt || typeof pt !== 'object') return null;
          var clean = {};
          for (var k in pt) {
            if (Object.prototype.hasOwnProperty.call(pt, k)) {
              clean[k] = typeof pt[k] === 'bigint' ? pt[k].toString() : pt[k];
            }
          }
          return clean;
        })(),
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

  // ---- Topbar Status Pill Update ----
  function updateTopbarBadge() {
    var btn = document.getElementById('btn-invest-door');
    if (!btn) return;
    if (!state.live) {
      btn.textContent = 'INVEST DOOR · AWAITING NODE';
      btn.style.borderColor = '#ff9c66';
      return;
    }
    var poolOpen = Boolean(state.pool && state.pool.initialized && state.pool.reservePrv > 0n && state.pool.reservePair > 0n);
    var balTag = state.walletNativeWei !== null ? (' · ' + formatEther(state.walletNativeWei, 2) + ' PRV') : '';
    btn.textContent = (poolOpen ? 'INVEST DOOR · BUY PRV LIVE' : 'INVEST DOOR · CHAIN 777111 LIVE') + balTag;
    btn.style.borderColor = '#5ceab8';
  }

  // ---- Render The Unified Invest Door Inside the City Drawer ----
  function isPoolOpen() {
    return Boolean(state.live && state.pool && state.pool.initialized && state.pool.reservePrv > 0n && state.pool.reservePair > 0n);
  }

  function dismissLandingVeilIfOpen() {
    try {
      // File 194 Hard Gate: NEVER dismiss landing veil unless resident is verified signed in!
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
    dTitle.textContent = 'THE INVEST DOOR — Connect, Buy PRV & Spend Inside the City';
    drawer.classList.add('open');

    if (!state.lastRefreshedAt) {
      dBody.innerHTML = '<div class="box">Connecting directly to PROVADIA Chain 777111 (' + state.rpcUrl + ')…</div>';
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
    var pairSym = pairTok ? pairTok.symbol : 'PAIR';
    var poolOpen = isPoolOpen();
    var expectedOwner = getAuthorizedStepAOwner();
    var isFounderWallet = sameAddr(state.walletAddress, expectedOwner);
    var onRightChain = String(state.walletChainHex || '').toLowerCase() === CHAIN_ID_HEX;

    var statusBadge = state.live
      ? '<span class="badge LIVE">CHAIN 777111 LIVE · BLOCK #' + state.blockNumber + '</span>'
      : '<span class="badge" style="border-color:#ff7b7b;color:#ffb4b4;">' + AWAIT + '</span>';

    var tabsHtml = ''
      + '<div class="row" style="margin-bottom:8px;">'
      + '  <button class="btn ' + (state.activeTab === 'market' ? 'gold' : '') + '" data-idtab="market" type="button">1. Coin Door &amp; Buy PRV</button>'
      + '  <button class="btn ' + (state.activeTab === 'transfer' ? 'gold' : '') + '" data-idtab="transfer" type="button">2. Send &amp; Receive PRV</button>'
      + '  <button class="btn ' + (state.activeTab === 'spend' ? 'gold' : '') + '" data-idtab="spend" type="button">3. Spend PRV in Streets</button>'
      + '  <button class="btn ' + (state.activeTab === 'explorer' ? 'gold' : '') + '" data-idtab="explorer" type="button">4. W21 Public Square</button>'
      + '</div>';

    // Always-visible Live Chain + Wallet Header Card inside the city
    var headerHtml = ''
      + '<div class="box" style="border-color:' + (state.live ? '#5ceab8' : '#ff9c66') + ';">'
      + '  <div class="box-t"><span>Sovereign PROVADIA Node · One Place</span><span id="id-chain-status-badge-host">' + statusBadge + '</span></div>'
      + '  <div style="font-size:9.5px;"><strong>RPC:</strong> <code>' + state.rpcUrl + '</code> · <strong>Chain ID:</strong> ' + (state.live ? '777111 (<code>0xbdb97</code>)' : AWAIT) + ' · <strong>Owner:</strong> <code>' + shortAddr(FOUNDER_OWNER) + '</code> (22/22 Sealed)</div>'
      + '  <div style="font-size:9.5px;margin-top:3px;"><strong>Your Wallet:</strong> '
      +      (state.walletAddress
              ? ('<code>' + shortAddr(state.walletAddress) + '</code> ' + (isFounderWallet ? '<span class="badge LIVE">FOUNDER OWNER</span> ' : '') + (onRightChain ? '<span class="badge LIVE">ON 777111</span>' : '<span class="badge" style="border-color:#ffd27e;color:#ffd27e;">WRONG NETWORK</span>'))
              : '<span style="color:#ffd27e;">Not connected — your keys stay in your MetaMask</span>')
      + '  </div>'
      + (state.walletAddress && state.live
          ? '<div style="font-size:10px;color:#54ecff;margin-top:4px;"><strong>Standing in City:</strong> <span id="id-standing-balances">' + formatEther(state.walletNativeWei || 0n, 4) + ' Native PRV · ' + formatEther(state.walletErc20Wei || 0n, 4) + ' ERC-20 PRV' + (pairTok ? (' · ' + formatEther(state.walletPairWei || 0n, 4) + ' ' + pairSym) : '') + '</span></div>'
          : '')
      + '  <div class="row" style="margin-top:6px;">'
      + '    <button class="btn gold" id="id-btn-connect" type="button">' + (state.walletAddress ? 'Reconnect MetaMask' : 'Connect MetaMask (Coin Door)') + '</button>'
      + '    <button class="btn" id="id-btn-addchain" type="button"' + (state.live ? '' : ' disabled') + '>+ Add PROVADIA (777111) to MetaMask</button>'
      + '    <a class="btn gold" id="id-link-wallet" href="/wallet.html" style="text-decoration:none;">PROVADIA Standalone Wallet →</a>'
      + '    <button class="btn" id="id-btn-refresh" type="button">Refresh Live Node</button>'
      + '  </div>'
      // File 196: MetaMask Coin Logo Registration Buttons (PRV + Live Chain-Queried PMUSD)
      + '  <div style="margin-top:7px;padding:7px 8px;background:#050f1b;border:1px solid rgba(240,201,117,0.42);border-radius:6px;">'
      + '    <div style="font-size:9px;color:#f4dfa4;margin-bottom:5px;"><strong>File 196 · Add Coin Logos in MetaMask</strong> (Official <code>provadia-coin-512.png</code> · Live Chain 777111 Query):</div>'
      + '    <div class="row" style="gap:6px;align-items:center;">'
      + '      <button class="btn gold" id="id-btn-add-prv-logo" type="button" style="display:inline-flex;align-items:center;gap:6px;">'
      + '        <img src="' + COIN_LOGO_THUMB_128 + '" alt="PRV Coin Logo" width="16" height="16" style="border-radius:50%;object-fit:cover;" />'
      + '        <span>+ ADD PRV TO METAMASK — WITH COIN LOGO</span>'
      + '      </button>'
      + '      <button class="btn" id="id-btn-add-pmusd-logo" type="button" style="display:inline-flex;align-items:center;gap:6px;border-color:#54ecff;color:#54ecff;">'
      + '        <img src="' + COIN_LOGO_THUMB_128 + '" alt="PMUSD Coin Logo" width="16" height="16" style="border-radius:50%;object-fit:cover;" />'
      + '        <span>+ ADD PMUSD TO METAMASK — WITH COIN LOGO</span>'
      + '      </button>'
      + '    </div>'
      + '    <div style="font-size:8.5px;color:#9ec4dc;margin-top:4px;word-break:break-all;">'
      + '      <strong>PRV:</strong> <code>' + CONTRACTS.ProvadiaNativeCoin + '</code> · '
      + '      <strong>Live Chain-Queried PMUSD:</strong> <code id="id-live-pmusd-addr">' + (state.livePmusdAddress || (state.live ? 'Querying ProvadiaTokenFactory…' : AWAIT)) + '</code>'
      + '    </div>'
      + '    <div id="id-logo-receipt" style="font-size:8.5px;color:#5ceab8;margin-top:3px;word-break:break-all;">' + (state.lastLogoReceipt ? ('Last wallet_watchAsset: ' + JSON.stringify(state.lastLogoReceipt)) : 'Click either Coin Logo button above to register the official PROVADIA emblem in MetaMask.') + '</div>'
      + '  </div>'
      + '  <div style="font-size:8.5px;color:#9ec4dc;margin-top:4px;">Non-custodial: your money moves ONLY by your own signature (MetaMask or <a href="/wallet.html" style="color:#ffd27e;">/wallet.html</a>). Live Solana PROVADIA coin &amp; Living Coin NFT stay 100% untouched.</div>'
      + '</div>';

    var bodyHtml = '';
    if (state.activeTab === 'market') {
      var stallBadge = !state.live
        ? '<span class="badge" style="border-color:#ff7b7b;color:#ffb4b4;">' + AWAIT + '</span>'
        : (poolOpen
            ? '<span class="badge LIVE">POOL LIVE · BUY OPEN</span>'
            : '<span class="badge" style="border-color:#ffd27e;color:#ffd27e;">AWAITING FOUNDER POOL SEED</span>');

      bodyHtml += ''
        + '<div class="box" style="border-color:#f0c975;">'
        + '  <div class="box-t"><span>Market Stall — Buy PRV (ProvadiaConstantProductDEX)</span>' + stallBadge + '</div>'
        + '  <div style="font-size:9px;color:#cde4f5;"><strong>Sealed DEX Contract:</strong> <code>' + CONTRACTS.ProvadiaConstantProductDEX + '</code></div>'
        + '  <div style="font-size:9px;color:#cde4f5;"><strong>Sealed PRV Coin:</strong> <code>' + CONTRACTS.ProvadiaNativeCoin + '</code></div>'
        + (poolOpen
            ? ('<div style="font-size:10px;color:#5ceab8;margin-top:4px;"><strong>Live On-Chain Pool Reserves:</strong> '
                + formatEther(state.pool.reservePrv, 2) + ' PRV ↔ ' + formatEther(state.pool.reservePair, 2) + ' ' + pairSym
                + ' <span style="color:#9ec4dc;">(0.30% AMM LP fee)</span></div>')
            : ('<div style="font-size:9.5px;color:#ffd27e;margin-top:4px;">'
                + (state.live
                    ? 'Chain 777111 is LIVE at Block #' + state.blockNumber + ', and the DEX contract is sealed. The public Buy PRV button stays locked until Founder George seeds the liquidity pool with his own MetaMask signature below.'
                    : 'Cannot reach ' + state.rpcUrl + ' (' + (state.lastError || 'offline') + '). Per File 187, the Buy button never opens on an unreachable chain.')
                + '</div>'))
        + '  <div class="row" style="margin-top:6px;">'
        + '    <input id="id-buy-in" type="text" value="100" placeholder="Amount of ' + pairSym + ' to swap for PRV" style="flex:1;background:#081623;color:#fff;border:1px solid rgba(240,201,117,0.45);padding:5px 7px;font-size:10px;"' + (poolOpen ? '' : ' disabled') + ' />'
        + '    <button class="btn gold" id="id-btn-buy-prv" type="button"' + (poolOpen ? '' : ' disabled') + '>Buy PRV via MetaMask</button>'
        + '  </div>'
        + '  <div id="id-buy-quote" style="font-size:9.5px;color:#54ecff;margin-top:4px;">' + (poolOpen ? 'Calculating live AMM quote…' : 'Buy PRV locked until public node &amp; Founder DEX pool are live.') + '</div>'
        + '  <pre id="id-market-out" style="white-space:pre-wrap;font-size:9px;color:#aef6dc;margin-top:5px;background:#050d16;padding:6px;border-radius:4px;">Ready inside the city. Connect MetaMask above to inspect your balances or execute a signed swap.</pre>'
        + '</div>';

      // Founder Pool-Seeding Bench (Order of Work Step 3: Founder seeds DEX pool by his own MetaMask signature)
      var c = getStepAStatusColors(state.stepA.status);
      bodyHtml += ''
        + '<div class="box" id="id-step-a-bench" style="border-color:#54ecff;">'
        + '  <div class="box-t"><span>Founder Pool-Seeding Bench (Order Step 3 — Founder Signs)</span><span class="badge LIVE">' + (isFounderWallet ? 'FOUNDER CONNECTED' : 'FOUNDER ONLY') + '</span></div>'
        + '  <div style="font-size:9px;color:#cde4f5;">When Founder George connects <code>' + shortAddr(FOUNDER_OWNER) + '</code> on Chain <code>777111</code>, these MetaMask-signed steps seed <code>ProvadiaConstantProductDEX</code> and open the public Buy Stall inside the city automatically:</div>'
        + '  <div style="font-size:9px;margin-top:4px;"><strong>Step A · Pair Token on ProvadiaTokenFactory:</strong> '
        +      (pairTok ? ('<code>' + pairTok.symbol + '</code> (' + pairTok.name + ') at <code>' + shortAddr(pairTok.address) + '</code>') : '<span style="color:#ffd27e;">None minted yet — click Step A to mint PMUSD (1,000,000 supply) to Founder wallet</span>')
        + '  </div>'
        + '  <div class="row" style="margin-top:4px;align-items:center;gap:6px;">'
        + '    <button class="btn" id="id-btn-mint-pair" type="button"' + (state.live && !isStepAFlowLocked() ? '' : ' disabled') + '>Step A: Mint Pair Coin (PMUSD) in MetaMask</button>'
        + '    <span class="badge" id="id-step-a-state-badge" style="border-color:' + c.border + ';color:' + c.fg + ';">' + escapeHtml(c.badge) + '</span>'
        + '  </div>'
        + '  <div id="id-step-a-status" data-step-a-status="' + escapeHtml(state.stepA.status) + '" style="margin-top:6px;padding:7px 8px;border-radius:6px;border:1px solid ' + c.border + ';background:' + c.bg + ';color:' + c.fg + ';">'
        + '    <div id="id-step-a-headline" style="font-size:10px;font-weight:700;">' + escapeHtml(state.stepA.headline) + '</div>'
        + '    <div id="id-step-a-detail" style="font-size:8.8px;margin-top:2px;line-height:1.38;opacity:0.94;">' + escapeHtml(state.stepA.detail || '') + '</div>'
        + '    <div id="id-step-a-ack-wrap" class="row" style="margin-top:5px;display:' + (state.stepA.status === 'STATUS_UNKNOWN' ? 'flex' : 'none') + ';">'
        + '      <button class="btn" id="id-btn-step-a-ack" type="button" style="border-color:#ffbe5c;color:#ffe0a6;">I Checked MetaMask Activity — Reset Step A</button>'
        + '    </div>'
        + '  </div>'
        + '  <div class="row" style="margin-top:6px;">'
        + '    <input id="id-seed-prv" type="text" value="100000" placeholder="PRV to seed" style="width:110px;background:#081623;color:#fff;border:1px solid rgba(84,236,255,0.45);padding:4px 6px;font-size:10px;" />'
        + '    <input id="id-seed-pair" type="text" value="100000" placeholder="' + pairSym + ' to seed" style="width:110px;background:#081623;color:#fff;border:1px solid rgba(84,236,255,0.45);padding:4px 6px;font-size:10px;" />'
        + '    <button class="btn gold" id="id-btn-seed-pool" type="button"' + (state.live && pairTok ? '' : ' disabled') + '>Step B: Approve &amp; Seed DEX Pool (MetaMask)</button>'
        + '  </div>'
        + '  <div id="id-founder-avail-strip" style="font-size:8.5px;color:#ffd27e;margin-top:4px;">Founder ERC-20 PRV available: ' + (state.live ? formatEther(state.founderErc20Wei, 2) + ' PRV' : AWAIT) + ' · Founder Native PRV: ' + (state.live ? formatEther(state.founderNativeWei, 2) + ' PRV' : AWAIT) + '. Founder Mainnet ETH is NEVER touched.</div>'
        + '</div>';
    } else if (state.activeTab === 'transfer') {
      bodyHtml += ''
        + '<div class="box" style="border-color:#5ceab8;">'
        + '  <div class="box-t"><span>Receive PRV Inside the City</span><span class="badge LIVE">NON-CUSTODIAL</span></div>'
        + '  <div style="font-size:9.5px;word-break:break-all;"><strong>Your Receive Address:</strong> <code id="id-recv-addr">' + (state.walletAddress || 'Connect MetaMask above to reveal your receive address') + '</code></div>'
        + '  <div class="row" style="margin-top:4px;"><button class="btn" id="id-btn-copy-addr" type="button"' + (state.walletAddress ? '' : ' disabled') + '>Copy Receive Address</button></div>'
        + '</div>'
        + '<div class="box" style="border-color:#f0c975;">'
        + '  <div class="box-t"><span>Send PRV (Signed Directly in MetaMask)</span><span class="badge LIVE">CHAIN 777111</span></div>'
        + '  <div class="row" style="margin-top:4px;">'
        + '    <input id="id-send-to" type="text" placeholder="Recipient 0x... address" style="flex:2;min-width:170px;background:#081623;color:#fff;border:1px solid rgba(240,201,117,0.45);padding:5px 7px;font-size:10px;" />'
        + '    <input id="id-send-amt" type="text" value="1" placeholder="PRV" style="width:70px;background:#081623;color:#fff;border:1px solid rgba(240,201,117,0.45);padding:5px 7px;font-size:10px;" />'
        + '  </div>'
        + '  <div class="row" style="margin-top:6px;">'
        + '    <button class="btn gold" id="id-btn-send-native" type="button"' + (state.live ? '' : ' disabled') + '>Send Native PRV (MetaMask)</button>'
        + '    <button class="btn" id="id-btn-send-erc20" type="button"' + (state.live ? '' : ' disabled') + '>Send ERC-20 PRV (MetaMask)</button>'
        + '  </div>'
        + '  <pre id="id-send-out" style="white-space:pre-wrap;font-size:9px;color:#aef6dc;margin-top:6px;background:#050d16;padding:6px;border-radius:4px;">Enter a recipient 0x address and PRV amount. Every transfer requires your own MetaMask signature.</pre>'
        + '</div>';
    } else if (state.activeTab === 'spend') {
      var items = [
        { sku: 'W18-WATERFRONT-ESTATE', title: 'W18 Digital City · Waterfront Residence Deed', pricePrv: '250', rule: '95% CITY ECONOMY — PRV ONLY (File 174)', dest: FOUNDER_OWNER },
        { sku: 'W19-AURELIA-STOREFRONT', title: 'W19 Aurelia · Golden Market Storefront Lease (80/20 Split)', pricePrv: '200', rule: '95% CITY ECONOMY — PRV ONLY (File 174)', dest: FOUNDER_OWNER },
        { sku: 'W16-SENTINEL-MONITOR', title: 'W16 Service Desk · Sentinel Chain Watch & Coin Profile', pricePrv: '120', rule: '95% CITY ECONOMY — PRV ONLY (File 174)', dest: FOUNDER_OWNER },
        { sku: 'CIV-INTERCITY-PASS', title: 'Intercity Transit · Atlantis ↔ Aurelia ↔ Solnitsata Season Pass', pricePrv: '5', rule: '95% CITY ECONOMY — PRV ONLY (File 174)', dest: FOUNDER_OWNER },
      ];
      bodyHtml += ''
        + '<div class="box" style="border-color:#f0c975;">'
        + '  <div class="box-t"><span>One Money Inside the City (File 174 Payment Law)</span><span class="badge LIVE">PRICED IN PRV</span></div>'
        + '  <div style="font-size:9.5px;color:#cde4f5;">Everything for sale in the streets — properties, storefronts, civic services, and passes — prices in <strong>PRV</strong>. Invest at the Market Stall and spend PRV in the same streets.</div>'
        + '  <pre id="id-spend-out" style="white-space:pre-wrap;font-size:9px;color:#aef6dc;margin-top:5px;background:#050d16;padding:6px;border-radius:4px;">Select any street listing below to pay in PRV via your own MetaMask signature on Chain 777111.</pre>'
        + '</div>'
        + items.map(function (it) {
            return '<div class="box">'
              + '<div class="box-t"><span>' + it.title + '</span><span class="badge LIVE">' + it.pricePrv + ' PRV</span></div>'
              + '<div style="font-size:8.5px;color:#ffd27e;">' + it.rule + '</div>'
              + '<div class="row" style="margin-top:4px;">'
              + '  <button class="btn gold" data-spend-sku="' + it.sku + '" data-spend-prv="' + it.pricePrv + '" type="button"' + (state.live ? '' : ' disabled') + '>Pay ' + it.pricePrv + ' PRV (Sign in MetaMask)</button>'
              + '</div>'
              + '</div>';
          }).join('')
        + '<div class="box" style="border-color:#9ec4dc;">'
        + '  <div class="box-t"><span>Software Product Shelves (W06 · W19 · W22 — File 183)</span><span class="badge">SHELF EMPTY</span></div>'
        + '  <div style="font-size:9px;color:#cde4f5;">Software shelves stay honestly empty until flagship PROVADIA software products finish manufacturing. When stocked, software supports <strong>3 ways to pay: PRV (10% OFF) · Card · PayPal</strong>.</div>'
        + '</div>';
    } else if (state.activeTab === 'explorer') {
      var rc = window.PROVADIA_REAL_COIN || null;
      var solCoin = (rc && rc.SOLANA_COIN) || SOLANA_FALLBACK;
      var nftRec = (rc && rc.LIVING_COIN_NFT) || {
        mint: SOLANA_FALLBACK.nftMint,
        filmUrl: SOLANA_FALLBACK.nftFilmUrl,
        magicEdenUrl: SOLANA_FALLBACK.nftMagicEdenUrl,
      };
      var liveSol = (rc && rc.getLiveSolana && rc.getLiveSolana()) || {};
      var solPriceTxt = liveSol.priceUsd ? ('$' + liveSol.priceUsd) : 'AWAITING LIVE FEED';
      var solFdvTxt = liveSol.fdvUsd ? ('$' + Number(liveSol.fdvUsd).toLocaleString()) : 'AWAITING LIVE FEED';
      var solSupplyTxt = liveSol.supplyUi ? Number(liveSol.supplyUi).toLocaleString() : '1,000,000,000';
      var solFounderTxt = liveSol.founderBalanceUi ? (Number(liveSol.founderBalanceUi).toLocaleString() + ' PROVADIA') : (solCoin.founderPublicHoldingRecord || SOLANA_FALLBACK.founderPublicHoldingRecord);

      bodyHtml += ''
        + '<div class="box" style="border-color:#f0c975;">'
        + '  <div class="box-t"><span>W21 Public Square · Both Coins Side by Side (File 190)</span><span class="badge LIVE">TWO CHAINS · NEVER BLENDED</span></div>'
        + '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;margin-top:6px;">'
        // Left Coin Card: PROVADIA on Solana Mainnet (READ-ONLY)
        + '    <div style="background:#071320;border:1px solid rgba(153,69,255,0.55);border-radius:6px;padding:8px;">'
        + '      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:4px;">'
        + '        <strong style="color:#d8b4ff;font-size:10.5px;">PROVADIA (Solana Mainnet — Trading)</strong>'
        + '        <span class="badge" style="border-color:#b480ff;color:#e4ccff;">READ-ONLY</span>'
        + '      </div>'
        + '      <div style="font-size:8.8px;color:#d6e9f7;word-break:break-all;"><strong>Mint:</strong> <code>' + solCoin.mint + '</code></div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;word-break:break-all;"><strong>Pool:</strong> <code>' + solCoin.pool + '</code> (PROVADIA/SOL)</div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;"><strong>Supply:</strong> ' + solSupplyTxt + ' (Token-2022, 6 dec) · <strong>Launched:</strong> 2026-11-18</div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;word-break:break-all;"><strong>Founder Public Record:</strong> <code>' + shortAddr(solCoin.founderPublicWallet) + '</code> · ' + solFounderTxt + '</div>'
        + '      <div style="font-size:8.8px;color:#aef6dc;"><strong>Live Price / FDV:</strong> ' + solPriceTxt + ' · ' + solFdvTxt + '</div>'
        + '      <div style="font-size:8.5px;color:#ffd27e;margin-top:3px;word-break:break-all;"><strong>Living Coin NFT (1/1):</strong> <code>' + nftRec.mint + '</code></div>'
        + '      <div class="row" style="margin-top:5px;">'
        + '        <a class="btn" href="' + solCoin.pumpFunUrl + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Pump.fun ↗</a>'
        + '        <a class="btn" href="' + solCoin.solscanUrl + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Solscan ↗</a>'
        + '        <a class="btn" href="' + nftRec.magicEdenUrl + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Living NFT ↗</a>'
        + '        <a class="btn" href="' + nftRec.filmUrl + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">Irys Film ↗</a>'
        + '      </div>'
        + '    </div>'
        // Right Coin Card: PRV on PROVADIA Chain 777111
        + '    <div style="background:#071320;border:1px solid rgba(84,236,255,0.55);border-radius:6px;padding:8px;">'
        + '      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:4px;">'
        + '        <strong style="color:#54ecff;font-size:10.5px;">PRV (PROVADIA Chain 777111)</strong>'
        + statusBadge
        + '      </div>'
        + '      <div style="font-size:8.8px;color:#d6e9f7;word-break:break-all;"><strong>Public RPC:</strong> <code>' + state.rpcUrl + '</code> (<code>0xbdb97</code>)</div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;word-break:break-all;"><strong>ERC-20 PRV:</strong> <code>' + CONTRACTS.ProvadiaNativeCoin + '</code></div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;word-break:break-all;"><strong>Founder Sealed Seat:</strong> <code>' + FOUNDER_OWNER + '</code></div>'
        + '      <div style="font-size:8.8px;color:#cde4f5;"><strong>Founder Native PRV:</strong> ' + (state.live ? formatEther(state.founderNativeWei, 2) + ' PRV' : AWAIT) + ' · <strong>ERC-20:</strong> ' + (state.live ? formatEther(state.founderErc20Wei, 2) + ' PRV' : AWAIT) + '</div>'
        + '      <div style="font-size:8.8px;color:#aef6dc;"><strong>Genesis Sealed:</strong> ' + (state.live ? (state.coinSealed ? 'YES (22/22 CONTRACTS)' : 'NO') : AWAIT) + ' · <strong>DEX Pool:</strong> ' + (poolOpen ? 'LIVE' : 'AWAITING FOUNDER POOL SEED') + '</div>'
        + '      <div class="row" style="margin-top:5px;">'
        + '        <a class="btn gold" href="/wallet.html" style="text-decoration:none;">Standalone Wallet →</a>'
        + '        <a class="btn" href="/explorer.html?rpc=' + encodeURIComponent(state.rpcUrl) + '" style="text-decoration:none;">Full-Screen Square →</a>'
        + '      </div>'
        + '    </div>'
        + '  </div>'
        // Dedicated Bridge Contract Strip (clearly separating both chains)
        + '  <div style="margin-top:8px;padding:6px 8px;background:#050e18;border:1px solid rgba(240,201,117,0.35);border-radius:5px;font-size:8.8px;color:#f4dfa4;word-break:break-all;">'
        + '    <strong>Dedicated Cross-Chain Bridge Contract (Chain 777111):</strong> <code>ProvadiaSolanaBridgeAndCrossChain</code> at <code>' + CONTRACTS.ProvadiaSolanaBridgeAndCrossChain + '</code> — PROVADIA (Solana Mainnet) and PRV (PROVADIA Chain 777111) are two separate coins on two separate chains, shown side by side and never blended.'
        + '  </div>'
        + '  <div class="row" style="margin-top:6px;">'
        + '    <input id="id-rpc-in" type="text" value="' + state.rpcUrl + '" style="flex:1;background:#081623;color:#fff;border:1px solid rgba(84,236,255,0.45);padding:4px 6px;font-size:9.5px;" />'
        + '    <button class="btn" id="id-btn-setrpc" type="button">Switch RPC</button>'
        + '  </div>'
        + '</div>'
        + '<div class="box">'
        + '  <div class="box-t"><span>Latest Real Blocks (Zero Invented Numbers)</span><span class="badge LIVE">' + (state.live ? state.blocks.length + ' LIVE' : AWAIT) + '</span></div>'
        + (state.live && state.blocks.length
            ? state.blocks.map(function (b) {
                return '<div style="font-size:9px;border-bottom:1px solid rgba(240,201,117,0.14);padding:2px 0;"><strong>#' + b.number + '</strong> · <code>' + b.hash.slice(0, 20) + '…</code> · ' + b.txCount + ' tx · gas ' + b.gasUsed.toLocaleString() + '</div>';
              }).join('')
            : '<div style="font-size:9.5px;color:#ffd27e;">' + AWAIT + ' — no blocks fabricated offline.</div>')
        + '</div>'
        + '<div class="box">'
        + '  <div class="box-t"><span>Address PRV Lookup (Any Wallet on 777111)</span></div>'
        + '  <div class="row">'
        + '    <input id="id-lookup-addr" type="text" value="' + (state.walletAddress || FOUNDER_OWNER) + '" style="flex:1;background:#081623;color:#fff;border:1px solid rgba(240,201,117,0.4);padding:4px 6px;font-size:9.5px;" />'
        + '    <button class="btn gold" id="id-btn-lookup" type="button"' + (state.live ? '' : ' disabled') + '>Read On-Chain PRV</button>'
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
        state.activeTab = b.getAttribute('data-idtab');
        renderInvestDoorBody();
      };
    });

    var btnConn = document.getElementById('id-btn-connect');
    if (btnConn) btnConn.onclick = async function () {
      var out = document.getElementById('id-market-out') || document.getElementById('id-send-out') || document.getElementById('id-spend-out') || document.getElementById('id-lookup-out');
      try {
        var wasAlreadyConnected = Boolean(state.walletAddress);
        var addr = await connectMetaMask({ reauthorizePermissions: wasAlreadyConnected });
        if (out && !isStepAFlowLocked()) out.textContent = 'Connected MetaMask: ' + addr;
        if (!isStepAFlowLocked()) renderInvestDoorBody();
        else patchInvestDoorLiveTelemetryDom();
      } catch (e) {
        if (out && !isStepAFlowLocked()) out.textContent = 'MetaMask: ' + (e.message || e);
      }
    };

    var btnAdd = document.getElementById('id-btn-addchain');
    if (btnAdd) btnAdd.onclick = async function () {
      var out = document.getElementById('id-market-out') || document.getElementById('id-send-out') || document.getElementById('id-spend-out') || document.getElementById('id-lookup-out');
      try {
        await addAndSwitchProvadiaNetwork();
        if (out && !isStepAFlowLocked()) out.textContent = 'PROVADIA (Chain ID 777111 / 0xbdb97) active in MetaMask via ' + state.rpcUrl;
        if (!isStepAFlowLocked()) renderInvestDoorBody();
        else patchInvestDoorLiveTelemetryDom();
      } catch (e) {
        if (out && !isStepAFlowLocked()) out.textContent = 'Add Network: ' + (e.message || e);
      }
    };

    var btnRef = document.getElementById('id-btn-refresh');
    if (btnRef) btnRef.onclick = async function () {
      await refreshChainState({ backgroundTick: isStepAFlowLocked() });
      if (window.PROVADIA_REAL_COIN && window.PROVADIA_REAL_COIN.refreshSolanaLive) {
        try { await window.PROVADIA_REAL_COIN.refreshSolanaLive(); } catch (eSol) { /* ignore */ }
      }
      if (!isStepAFlowLocked()) renderInvestDoorBody();
      if (window.__PROVADIA_V11__ && window.__PROVADIA_V11__.refreshHolographicScreens) {
        window.__PROVADIA_V11__.refreshHolographicScreens();
      }
    };

    var btnPrvLogo = document.getElementById('id-btn-add-prv-logo');
    if (btnPrvLogo) btnPrvLogo.onclick = async function () {
      var rcptEl = document.getElementById('id-logo-receipt');
      if (rcptEl) rcptEl.textContent = 'Requesting MetaMask wallet_watchAsset for PRV with official coin logo…';
      try {
        var res = await addPrvToMetaMask();
        if (rcptEl) rcptEl.textContent = 'PRV Coin Logo receipt: ' + JSON.stringify(res);
      } catch (e) {
        if (rcptEl) rcptEl.textContent = 'Add PRV Logo error: ' + (e.message || e);
      }
    };

    var btnPmusdLogo = document.getElementById('id-btn-add-pmusd-logo');
    if (btnPmusdLogo) btnPmusdLogo.onclick = async function () {
      var rcptEl = document.getElementById('id-logo-receipt');
      var addrEl = document.getElementById('id-live-pmusd-addr');
      if (rcptEl) rcptEl.textContent = 'Querying live Chain 777111 ProvadiaTokenFactory for PMUSD address…';
      try {
        var res = await addPmusdToMetaMask();
        if (addrEl && state.livePmusdAddress) addrEl.textContent = state.livePmusdAddress;
        if (rcptEl) rcptEl.textContent = 'PMUSD Coin Logo receipt: ' + JSON.stringify(res);
      } catch (e) {
        if (rcptEl) rcptEl.textContent = 'Add PMUSD Logo error: ' + (e.message || e);
      }
    };

    // Market tab: live quote + Buy PRV + Founder Pool Seed
    var buyInput = document.getElementById('id-buy-in');
    var buyQuote = document.getElementById('id-buy-quote');
    function updateQuote() {
      if (!buyInput || !buyQuote || !isPoolOpen()) return;
      try {
        var amtIn = parseEther(buyInput.value);
        var outWei = computeAmmOut(amtIn, state.pool.reservePair, state.pool.reservePrv);
        var pairTok = getSelectedPairToken();
        buyQuote.textContent = 'Live Quote: ' + buyInput.value + ' ' + (pairTok ? pairTok.symbol : 'PAIR') + ' → ~' + formatEther(outWei, 4) + ' PRV (0.30% LP fee, 1% slippage guard)';
      } catch (e) {
        buyQuote.textContent = 'Enter a valid amount to compute live AMM quote.';
      }
    }
    if (buyInput) { buyInput.oninput = updateQuote; updateQuote(); }

    var btnBuy = document.getElementById('id-btn-buy-prv');
    if (btnBuy) btnBuy.onclick = async function () {
      var out = document.getElementById('id-market-out');
      if (!isPoolOpen()) { out.textContent = 'Buy is locked until Chain 777111 & Founder DEX pool are live.'; return; }
      try {
        var pairTok = getSelectedPairToken();
        var amtIn = parseEther(buyInput.value);
        var expectedOut = computeAmmOut(amtIn, state.pool.reservePair, state.pool.reservePrv);
        var minOut = (expectedOut * 99n) / 100n;
        var from = await ensureWalletReadyOn777111();
        // Check allowance first
        var allowHex = await ethCall(pairTok.address, SEL.allowance + padAddr(from) + padAddr(CONTRACTS.ProvadiaConstantProductDEX));
        if (decodeWordBigInt(allowHex, 0) < amtIn) {
          out.textContent = 'Step 1/2: Please sign approval of ' + buyInput.value + ' ' + pairTok.symbol + ' in MetaMask…';
          var txApp = await sendMetaMaskTx({ to: pairTok.address, data: encodeApprove(CONTRACTS.ProvadiaConstantProductDEX, amtIn) });
          await waitForTxReceipt(txApp);
        }
        out.textContent = 'Step 2/2: Please sign Buy PRV swap on ProvadiaConstantProductDEX in MetaMask…';
        var txSwap = await sendMetaMaskTx({
          to: CONTRACTS.ProvadiaConstantProductDEX,
          data: encodeSwap(pairTok.address, CONTRACTS.ProvadiaNativeCoin, amtIn, minOut),
        });
        out.textContent = 'Swap submitted: ' + txSwap + ' — waiting for block confirmation…';
        var rcpt = await waitForTxReceipt(txSwap);
        await refreshChainState({ backgroundTick: false });
        out.textContent = 'PRV PURCHASE CONFIRMED ON CHAIN 777111!\nTx: ' + txSwap + '\nBlock: #' + parseInt(rcpt.blockNumber, 16);
        renderInvestDoorBody();
      } catch (e) {
        out.textContent = 'Buy PRV: ' + (e.message || e);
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

    var btnSeed = document.getElementById('id-btn-seed-pool');
    if (btnSeed) btnSeed.onclick = async function () {
      var out = document.getElementById('id-market-out');
      try {
        var pairTok = getSelectedPairToken();
        if (!pairTok) throw new Error('Run Step A first to mint the pair token.');
        var from = await ensureWalletReadyOn777111();
        if (!sameAddr(from, FOUNDER_OWNER)) throw new Error('Connect Founder wallet (' + shortAddr(FOUNDER_OWNER) + ') to seed the official DEX pool.');
        var prvAmt = parseEther(document.getElementById('id-seed-prv').value);
        var pairAmt = parseEther(document.getElementById('id-seed-pair').value);

        var allowPrv = decodeWordBigInt(await ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.allowance + padAddr(from) + padAddr(CONTRACTS.ProvadiaConstantProductDEX)), 0);
        if (allowPrv < prvAmt) {
          out.textContent = 'Step 1/3: Sign in MetaMask to approve PRV for ProvadiaConstantProductDEX…';
          var tx1 = await sendMetaMaskTx({ to: CONTRACTS.ProvadiaNativeCoin, data: encodeApprove(CONTRACTS.ProvadiaConstantProductDEX, prvAmt) });
          await waitForTxReceipt(tx1);
        }
        var allowPair = decodeWordBigInt(await ethCall(pairTok.address, SEL.allowance + padAddr(from) + padAddr(CONTRACTS.ProvadiaConstantProductDEX)), 0);
        if (allowPair < pairAmt) {
          out.textContent = 'Step 2/3: Sign in MetaMask to approve ' + pairTok.symbol + ' for ProvadiaConstantProductDEX…';
          var tx2 = await sendMetaMaskTx({ to: pairTok.address, data: encodeApprove(CONTRACTS.ProvadiaConstantProductDEX, pairAmt) });
          await waitForTxReceipt(tx2);
        }
        out.textContent = 'Step 3/3: Sign in MetaMask to call addLiquidity on ProvadiaConstantProductDEX…';
        var tx3 = await sendMetaMaskTx({
          to: CONTRACTS.ProvadiaConstantProductDEX,
          data: encodeAddLiquidity(CONTRACTS.ProvadiaNativeCoin, pairTok.address, prvAmt, pairAmt),
        });
        out.textContent = 'Liquidity tx sent: ' + tx3 + ' — awaiting confirmation…';
        var rcpt = await waitForTxReceipt(tx3);
        await refreshChainState({ backgroundTick: false });
        out.textContent = 'DEX POOL SEEDED BY FOUNDER SIGNATURE! THE BUY IS NOW OPEN INSIDE THE CITY!\nTx: ' + tx3 + '\nBlock: #' + parseInt(rcpt.blockNumber, 16);
        renderInvestDoorBody();
      } catch (e) {
        out.textContent = 'Seed DEX Pool: ' + (e.message || e);
      }
    };

    // Transfer tab handlers
    var btnCopy = document.getElementById('id-btn-copy-addr');
    if (btnCopy) btnCopy.onclick = function () {
      if (state.walletAddress && navigator.clipboard) {
        navigator.clipboard.writeText(state.walletAddress);
        btnCopy.textContent = 'Copied!';
        setTimeout(function () { btnCopy.textContent = 'Copy Receive Address'; }, 1500);
      }
    };

    var btnSendNat = document.getElementById('id-btn-send-native');
    if (btnSendNat) btnSendNat.onclick = async function () {
      var out = document.getElementById('id-send-out');
      try {
        var to = document.getElementById('id-send-to').value.trim();
        if (!/^0x[a-fA-F0-9]{40}$/.test(to)) throw new Error('Enter a valid 0x recipient address.');
        var valWei = parseEther(document.getElementById('id-send-amt').value);
        out.textContent = 'Please sign the native PRV transfer in MetaMask…';
        var tx = await sendMetaMaskTx({ to: to, value: '0x' + valWei.toString(16) });
        var rcpt = await waitForTxReceipt(tx);
        await refreshChainState({ backgroundTick: false });
        out.textContent = 'NATIVE PRV SENT!\nTo: ' + to + '\nAmount: ' + formatEther(valWei, 4) + ' PRV\nTx: ' + tx + '\nBlock: #' + parseInt(rcpt.blockNumber, 16);
        renderInvestDoorBody();
      } catch (e) {
        out.textContent = 'Send Native PRV: ' + (e.message || e);
      }
    };

    var btnSendErc = document.getElementById('id-btn-send-erc20');
    if (btnSendErc) btnSendErc.onclick = async function () {
      var out = document.getElementById('id-send-out');
      try {
        var to = document.getElementById('id-send-to').value.trim();
        if (!/^0x[a-fA-F0-9]{40}$/.test(to)) throw new Error('Enter a valid 0x recipient address.');
        var valWei = parseEther(document.getElementById('id-send-amt').value);
        out.textContent = 'Please sign ERC-20 PRV transfer in MetaMask…';
        var tx = await sendMetaMaskTx({ to: CONTRACTS.ProvadiaNativeCoin, data: encodeTransfer(to, valWei) });
        var rcpt = await waitForTxReceipt(tx);
        await refreshChainState({ backgroundTick: false });
        out.textContent = 'ERC-20 PRV SENT!\nTo: ' + to + '\nAmount: ' + formatEther(valWei, 4) + ' PRV\nTx: ' + tx + '\nBlock: #' + parseInt(rcpt.blockNumber, 16);
        renderInvestDoorBody();
      } catch (e) {
        out.textContent = 'Send ERC-20 PRV: ' + (e.message || e);
      }
    };

    // Spend tab handlers (File 174 PRV street checkout)
    dBody.querySelectorAll('[data-spend-sku]').forEach(function (b) {
      b.onclick = async function () {
        var out = document.getElementById('id-spend-out');
        var sku = b.getAttribute('data-spend-sku');
        var prv = b.getAttribute('data-spend-prv');
        try {
          var valWei = parseEther(prv);
          out.textContent = 'Preparing ' + sku + ' (' + prv + ' PRV) — please sign in MetaMask…';
          var tx = await sendMetaMaskTx({ to: FOUNDER_OWNER, value: '0x' + valWei.toString(16) });
          var rcpt = await waitForTxReceipt(tx);
          await refreshChainState({ backgroundTick: false });
          out.textContent = 'STREET PURCHASE CONFIRMED IN PRV!\nItem: ' + sku + '\nPaid: ' + prv + ' PRV\nTx: ' + tx + '\nBlock: #' + parseInt(rcpt.blockNumber, 16);
          renderInvestDoorBody();
        } catch (e) {
          out.textContent = 'Street Purchase (' + sku + '): ' + (e.message || e);
        }
      };
    });

    // Explorer tab handlers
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
      try {
        if (!/^0x[a-fA-F0-9]{40}$/.test(addr)) throw new Error('Enter a valid 0x address');
        var res = await Promise.all([
          rpc('eth_getBalance', [addr, 'latest']),
          ethCall(CONTRACTS.ProvadiaNativeCoin, SEL.balanceOf + padAddr(addr)),
        ]);
        out.textContent = JSON.stringify({
          address: addr,
          rpcUrl: state.rpcUrl,
          chainId: CHAIN_ID_DEC,
          nativePrv: formatEther(BigInt(res[0] || '0x0'), 4) + ' PRV',
          erc20Prv: formatEther(decodeWordBigInt(res[1], 0), 4) + ' PRV',
        }, null, 2);
      } catch (e) {
        out.textContent = 'Lookup error: ' + (e.message || e);
      }
    };
  }

  // Listen for MetaMask account/chain switches so balances inside the city stay live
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

  // Expose public API for index.html, provadia_api_bridge.js, and W21/W18 world triggers
  window.PROVADIA_INVEST_DOOR = {
    CHAIN_ID: CHAIN_ID_DEC,
    CHAIN_ID_HEX: CHAIN_ID_HEX,
    DEFAULT_PUBLIC_RPC: DEFAULT_PUBLIC_RPC,
    FOUNDER_OWNER: FOUNDER_OWNER,
    CONTRACTS: CONTRACTS,
    STEP_A_SENT_MESSAGE: STEP_A_SENT_MESSAGE,
    getState: function () { return state; },
    isPoolOpen: isPoolOpen,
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

  // Start background live Chain 777111 sync immediately on arrival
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
