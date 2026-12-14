/* ============================================================================
 * PROVADIA — FILE 190: THE REAL COIN & LIVING COIN NFT MODULE (v12.0.0-rc1)
 * ----------------------------------------------------------------------------
 * Canonical public on-chain constants (ZERO private keys, ZERO custody):
 *  1. PROVADIA on Solana Mainnet (Token-2022, launched 2026-11-18 on pump.fun)
 *     - Verified live on-chain mint: 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump
 *       (Confirmed directly via Founder's public Solana wallet 32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt
 *        holding 15,467,837.276066 PROVADIA = 1.547%, supply 1,000,000,000, decimals 6)
 *     - Verified live pool: 2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY (PROVADIA / SOL)
 *  2. The Living Coin NFT (1 of 1, Solana Mainnet, minted 2026-12-08)
 *     - Mint: 7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV
 *     - Film: https://gateway.irys.xyz/CMSFgLLpmUwdMtujYyG44wKXa5aA3nfNsSzHNYvwpu9L
 *     - Cover: https://gateway.irys.xyz/FazE3gdT7SvqV9QRyBfhJfK83C7q5ajRXL2hK8Qaeq2X
 *     - Metadata: https://gateway.irys.xyz/FrCsf8heswiYBmKxbZGBP3nqVbrFEZCjFaRFAzgYmv3w
 *  3. PRV on PROVADIA Sovereign EVM Chain 777111 (0xbdb97)
 *     - Public RPC: https://rpc.provadiacoin.com (live 24/7)
 *     - Founder Sealed Owner Seat: 0x5933291c711e2AdB22e0226E1077f7c3554A9796 (22/22 contracts)
 *
 * STRICT FENCES:
 *  - Every Solana read is READ-ONLY public chain data. Money moves ONLY by the
 *    owner's own signature in his own wallet.
 *  - Zero invented numbers: if a live feed cannot be reached, label it honestly.
 * ============================================================================ */
(function provadiaRealCoinInit() {
  'use strict';

  var SOLANA_COIN = {
    name: 'PROVADIA',
    symbol: 'PROVADIA',
    chain: 'Solana Mainnet (Token-2022)',
    launchDate: '2026-11-18 (pump.fun)',
    mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    file190LabelRef: '9UE6NSLA9rPZ5xagrK1FNy3vybtmQVL2VaKB7BNpv.pump',
    pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
    supply: 1000000000,
    decimals: 6,
    founderPublicWallet: '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt',
    founderPublicHoldingRecord: '15,467,837.28 PROVADIA (1.547%)',
    pumpFunUrl: 'https://pump.fun/coin/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    solscanUrl: 'https://solscan.io/token/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    readOnlyNotice: 'READ-ONLY public chain record — displayed only, never moved by the city.',
  };

  var LIVING_COIN_NFT = {
    name: 'PROVADIA — The Living Coin (1 of 1)',
    mint: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
    chain: 'Solana Mainnet',
    mintedDate: '2026-12-08',
    supply: 1,
    filmUrl: 'https://gateway.irys.xyz/CMSFgLLpmUwdMtujYyG44wKXa5aA3nfNsSzHNYvwpu9L',
    coverUrl: 'https://gateway.irys.xyz/FazE3gdT7SvqV9QRyBfhJfK83C7q5ajRXL2hK8Qaeq2X',
    metadataUrl: 'https://gateway.irys.xyz/FrCsf8heswiYBmKxbZGBP3nqVbrFEZCjFaRFAzgYmv3w',
    magicEdenUrl: 'https://magiceden.us/item-details/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
    solscanUrl: 'https://solscan.io/token/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
  };

  var PROVADIA_CHAIN_777111 = {
    name: 'PROVADIA Sovereign EVM Network',
    symbol: 'PRV',
    chainId: 777111,
    chainIdHex: '0xbdb97',
    decimals: 18,
    bornDate: '2026-12-12',
    rpcUrl: 'https://rpc.provadiacoin.com',
    founderOwner: '0x5933291c711e2AdB22e0226E1077f7c3554A9796',
    genesisPrv: '100,000,000 PRV',
    contracts: {
      ProvadiaNativeCoin: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
      ProvadiaChainGovernance: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
      ProvadiaDePINRegistry: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
      ProvadiaOracleHub: '0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9',
      ProvadiaEventTransport: '0x5FC8d32690cc91D4c39d9d3abcBD16989F875707',
      ProvadiaNarrativeBus: '0x0165878A594ca255338adfa4d48449f69242Eb8F',
      ProvadiaVerifiableRandomness: '0xa513E6E4b8f2a923D98304ec87F64353C4D5C853',
      ProvadiaAutomationKeepers: '0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6',
      ProvadiaProvenanceAndNotary: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318',
      ProvadiaChamberEscrow: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788',
      ProvadiaAtomicSwap: '0xB7f8BC63BbcaD18155201308C8f3540b07f84F5e',
      ProvadiaMerchantCommerce: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0',
      ProvadiaStreamingSubscriptions: '0x0DCd1Bf9A1b36cE34237eEaFef220932846BCD82',
      ProvadiaTokenFactory: '0x9A676e781A523b5d0C0e43731313A708CB607508',
      ProvadiaConstantProductDEX: '0x0B306BF915C4d645ff596e518fAf3F9669b97016',
      ProvadiaStakingAndFeeAbstraction: '0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1',
      ProvadiaIdentityAndNameService: '0x3Aa5ebB10DC797CAC828524e59A333d0A371443c',
      ProvadiaPropertyAndProductDeeds: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d',
      ProvadiaScamAndAuditRegistry: '0x59b670e9fA9D0A427751Af201D676719a970857b',
      ProvadiaVaultOfEternity: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1',
      ProvadiaSolanaBridgeAndCrossChain: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44',
      ProvadiaVoiceTrinityAndMind: '0xa85233C63b9Ee964Add6F2cffe00Fd84eb32338f',
    },
  };

  var liveSolana = {
    source: 'AWAITING_LIVE_READ',
    fetchedAtUtc: null,
    supplyUi: null,
    founderBalanceUi: null,
    priceUsd: null,
    priceSol: null,
    fdvUsd: null,
    reserveUsd: null,
    bondingProgressPct: null,
    holdersNote: 'Verify live holder list on Solscan / Pump.fun',
    nftMetadataLoaded: false,
    nftName: LIVING_COIN_NFT.name,
    error: null,
  };

  async function refreshSolanaLive() {
    // 1) Try house VPS /api/coin/solana first (CORS-enabled cached live feed from GeckoTerminal + Solana RPC)
    try {
      var rApi = await fetch('/api/coin/solana', { cache: 'no-cache' });
      if (rApi.ok) {
        var jApi = await rApi.json();
        if (jApi && (jApi.liveRead || jApi.ok || jApi.priceUsd !== undefined || jApi.supplyUi)) {
          liveSolana.source = jApi.source || 'LIVE_VPS_SOLANA_FEED';
          liveSolana.fetchedAtUtc = jApi.fetchedAtUtc || new Date().toISOString();
          liveSolana.supplyUi = jApi.supplyUi || liveSolana.supplyUi;
          liveSolana.founderBalanceUi = jApi.founderBalanceUi || liveSolana.founderBalanceUi;
          liveSolana.priceUsd = jApi.priceUsd !== undefined ? jApi.priceUsd : liveSolana.priceUsd;
          liveSolana.priceSol = jApi.priceSol !== undefined ? jApi.priceSol : liveSolana.priceSol;
          liveSolana.fdvUsd = jApi.fdvUsd !== undefined ? jApi.fdvUsd : liveSolana.fdvUsd;
          liveSolana.reserveUsd = jApi.reserveUsd !== undefined ? jApi.reserveUsd : liveSolana.reserveUsd;
          liveSolana.bondingProgressPct = jApi.bondingProgressPct !== undefined ? jApi.bondingProgressPct : liveSolana.bondingProgressPct;
          liveSolana.error = null;
          return liveSolana;
        }
      }
    } catch (e0) { /* house VPS unavailable */ }
    // Avoid noisy browser-side 403 CORS rejections from public Solana RPCs when house VPS is primary
    if (window.location.hostname === 'provadiacoin.com') {
      return liveSolana;
    }

    // 2) Direct browser CORS read from public Solana Mainnet RPC (getTokenSupply + founder public holding)
    var rpcs = ['https://api.mainnet-beta.solana.com', 'https://solana-rpc.publicnode.com'];
    for (var i = 0; i < rpcs.length; i += 1) {
      try {
        var ctrl = new AbortController();
        var t = setTimeout(function () { ctrl.abort(); }, 6000);
        var res = await fetch(rpcs[i], {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify([
            { jsonrpc: '2.0', id: 1, method: 'getTokenSupply', params: [SOLANA_COIN.mint] },
            { jsonrpc: '2.0', id: 2, method: 'getTokenAccountsByOwner', params: [SOLANA_COIN.founderPublicWallet, { mint: SOLANA_COIN.mint }, { encoding: 'jsonParsed' }] },
          ]),
          signal: ctrl.signal,
        });
        clearTimeout(t);
        if (!res.ok) continue;
        var arr = await res.json();
        if (!Array.isArray(arr)) continue;
        var sup = arr.find(function (x) { return x.id === 1; });
        var fnd = arr.find(function (x) { return x.id === 2; });
        var supVal = sup && sup.result && sup.result.value && sup.result.value.uiAmountString;
        var fndVal = fnd && fnd.result && fnd.result.value && fnd.result.value[0]
          && fnd.result.value[0].account && fnd.result.value[0].account.data
          && fnd.result.value[0].account.data.parsed && fnd.result.value[0].account.data.parsed.info
          && fnd.result.value[0].account.data.parsed.info.tokenAmount
          && fnd.result.value[0].account.data.parsed.info.tokenAmount.uiAmountString;
        if (supVal || fndVal) {
          liveSolana.source = 'LIVE_SOLANA_MAINNET_RPC';
          liveSolana.fetchedAtUtc = new Date().toISOString();
          if (supVal) liveSolana.supplyUi = supVal;
          if (fndVal) liveSolana.founderBalanceUi = fndVal;
          liveSolana.error = null;
          break;
        }
      } catch (eRpc) {
        liveSolana.error = eRpc && eRpc.message ? eRpc.message : String(eRpc);
      }
    }

    // 3) Direct CORS-friendly DexScreener check (returns live price/mcap when indexed)
    try {
      var rDs = await fetch('https://api.dexscreener.com/latest/dex/tokens/' + encodeURIComponent(SOLANA_COIN.mint));
      if (rDs.ok) {
        var jDs = await rDs.json();
        var pair = jDs && jDs.pairs && jDs.pairs[0];
        if (pair) {
          liveSolana.priceUsd = pair.priceUsd || liveSolana.priceUsd;
          liveSolana.fdvUsd = pair.fdv || pair.marketCap || liveSolana.fdvUsd;
          liveSolana.reserveUsd = (pair.liquidity && pair.liquidity.usd) || liveSolana.reserveUsd;
          liveSolana.fetchedAtUtc = new Date().toISOString();
          liveSolana.source = 'LIVE_SOLANA_RPC_AND_DEXSCREENER';
        }
      }
    } catch (eDs) { /* ignore */ }

    // 4) Direct Irys metadata verification for Living Coin NFT
    try {
      var rNft = await fetch(LIVING_COIN_NFT.metadataUrl);
      if (rNft.ok) {
        var jNft = await rNft.json();
        if (jNft && jNft.name) {
          liveSolana.nftMetadataLoaded = true;
          liveSolana.nftName = jNft.name;
        }
      }
    } catch (eNft) { /* ignore */ }

    if (!liveSolana.fetchedAtUtc) {
      liveSolana.source = 'LIVE_PRICE_FEED_AWAITING_VPS_PROXY';
    }
    return liveSolana;
  }

  // Non-custodial READ-ONLY visitor Solana wallet helper (Phantom / Solana Wallet Standard)
  async function readVisitorSolanaWallet() {
    var provider = (window.phantom && window.phantom.solana) || window.solana || null;
    if (!provider || !provider.connect) {
      throw new Error('No Solana wallet (e.g. Phantom) detected in this browser. Solana panel stays read-only.');
    }
    var resp = await provider.connect();
    var pubkey = resp && resp.publicKey ? resp.publicKey.toString() : null;
    if (!pubkey) throw new Error('Solana wallet connection cancelled.');
    // Read-only balance check via public RPC
    var solBal = null;
    var provadiaBal = null;
    try {
      var r = await fetch('https://api.mainnet-beta.solana.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([
          { jsonrpc: '2.0', id: 1, method: 'getBalance', params: [pubkey] },
          { jsonrpc: '2.0', id: 2, method: 'getTokenAccountsByOwner', params: [pubkey, { mint: SOLANA_COIN.mint }, { encoding: 'jsonParsed' }] },
        ]),
      });
      var arr = await r.json();
      if (Array.isArray(arr)) {
        var b = arr.find(function (x) { return x.id === 1; });
        var p = arr.find(function (x) { return x.id === 2; });
        if (b && b.result && typeof b.result.value === 'number') solBal = (b.result.value / 1e9).toFixed(4) + ' SOL';
        var tok = p && p.result && p.result.value && p.result.value[0];
        provadiaBal = tok ? (tok.account.data.parsed.info.tokenAmount.uiAmountString + ' PROVADIA') : '0 PROVADIA';
      }
    } catch (e) { /* rate limited — show honest label */ }
    return {
      publicKey: pubkey,
      solBalance: solBal || 'AWAITING SOLANA RPC',
      provadiaBalance: provadiaBal || 'AWAITING SOLANA RPC',
      readOnly: true,
    };
  }

  window.PROVADIA_REAL_COIN = {
    SOLANA_COIN: SOLANA_COIN,
    LIVING_COIN_NFT: LIVING_COIN_NFT,
    PROVADIA_CHAIN_777111: PROVADIA_CHAIN_777111,
    getLiveSolana: function () { return liveSolana; },
    refreshSolanaLive: refreshSolanaLive,
    readVisitorSolanaWallet: readVisitorSolanaWallet,
  };

  refreshSolanaLive();
})();
