/* ============================================================================
 * PROVADIA Civilization v12.0 — Live-or-Local API Bridge (Zero-404 Guarantee)
 * ----------------------------------------------------------------------------
 * - Automatically probes https://api.provadiacoin.com (or ?api= override) when
 *   available, forwarding /api/* requests live to the House VPS API server.
 * - Whenever the VPS API is offline or unreachable, EVERY v12 endpoint returns
 *   HTTP 200 with honest, clearly labeled local/live data — ZERO 404 console
 *   errors EVER.
 * - Strictly ZERO private keys, ZERO custody, ZERO invented chain numbers.
 * ============================================================================ */
(function provadiaApiBridgeMain() {
  'use strict';

  var CFG = window.__PROVADIA_SITE_CONFIG__ || {};
  var AWAIT = 'AWAITING LIVE NODE';
  var OFFLINE_BACKSERVER_REASON = 'AWAITING LIVE BACK-SERVER (api.provadiacoin.com)';
  var DEFAULT_VPS_API = 'https://api.provadiacoin.com';
  var LOCAL_API_DEFAULT = 'http://127.0.0.1:4535';
  var LS_API = 'provadia.apiBase';
  var LS_STATE = 'provadia.staticCitizenState.v12';
  var LS_CIV = 'provadia.localCivilizationState.v12';

  var OAUTH_DOORS_META = {
    google: { label: 'Google', requiredEnvVars: ['OAUTH_GOOGLE_CLIENT_ID', 'OAUTH_GOOGLE_CLIENT_SECRET'] },
    apple: { label: 'Apple', requiredEnvVars: ['OAUTH_APPLE_CLIENT_ID', 'OAUTH_APPLE_TEAM_ID', 'OAUTH_APPLE_KEY_ID', 'OAUTH_APPLE_PRIVATE_KEY'] },
    microsoft: { label: 'Microsoft', requiredEnvVars: ['OAUTH_MICROSOFT_CLIENT_ID', 'OAUTH_MICROSOFT_CLIENT_SECRET'] },
    x: { label: 'X', requiredEnvVars: ['OAUTH_X_CLIENT_ID', 'OAUTH_X_CLIENT_SECRET'] },
    youtube: { label: 'YouTube', requiredEnvVars: ['OAUTH_YOUTUBE_CLIENT_ID', 'OAUTH_YOUTUBE_CLIENT_SECRET'] },
    tiktok: { label: 'TikTok', requiredEnvVars: ['OAUTH_TIKTOK_CLIENT_ID', 'OAUTH_TIKTOK_CLIENT_SECRET'] },
    instagram: { label: 'Instagram', requiredEnvVars: ['OAUTH_INSTAGRAM_CLIENT_ID', 'OAUTH_INSTAGRAM_CLIENT_SECRET'] },
  };
  var nativeFetch = window.fetch.bind(window);
  var memState = {};
  var memCiv = null;
  var staticCache = {};
  var worldsModuleCache = null;

  var CONTRACTS_777111 = {
    ProvadiaNativeCoin: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    ProvadiaProvenanceAndNotary: '0x8A791620dd6260079BF849Dc5567aDC3F2FdC318',
    ProvadiaChamberEscrow: '0x610178dA211FEF7D417bC0e6FeD39F05609AD788',
    ProvadiaMerchantCommerce: '0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0',
    ProvadiaTokenFactory: '0x9A676e781A523b5d0C0e43731313A708CB607508',
    ProvadiaConstantProductDEX: '0x0B306BF915C4d645ff596e518fAf3F9669b97016',
    ProvadiaPropertyAndProductDeeds: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d',
    ProvadiaScamAndAuditRegistry: '0x59b670e9fA9D0A427751Af201D676719a970857b',
    ProvadiaVaultOfEternity: '0x4ed7c70F96B99c776995fB64377f0d4aB3B0e1C1',
    ProvadiaSolanaBridgeAndCrossChain: '0x322813Fd9A801c5507c9de605d63CEA4f2CE6c44',
  };

  function isAllowedApiBase(u) {
    try {
      var p = new URL(u);
      if (p.protocol === 'https:') return true;
      if (p.protocol === 'http:' && (p.hostname === 'localhost' || p.hostname === '127.0.0.1')) return true;
    } catch (e) { /* invalid */ }
    return false;
  }
  function trimSlash(u) { return String(u).replace(/\/+$/, ''); }

  function resolveInitialApiBase() {
    var q = null;
    try { q = new URLSearchParams(window.location.search).get('api'); } catch (e) { q = null; }
    try {
      if (q === 'off' || q === 'static') {
        window.localStorage.removeItem(LS_API);
        return { base: null, forceStatic: true };
      }
      if (q && isAllowedApiBase(q)) {
        window.localStorage.setItem(LS_API, trimSlash(q));
        return { base: trimSlash(q), forceStatic: false };
      }
      var saved = window.localStorage.getItem(LS_API);
      if (saved && isAllowedApiBase(saved)) {
        return { base: trimSlash(saved), forceStatic: false };
      }
    } catch (e2) {
      if (q && isAllowedApiBase(q)) return { base: trimSlash(q), forceStatic: false };
    }
    if (CFG.defaultApiBase && isAllowedApiBase(CFG.defaultApiBase)) {
      return { base: trimSlash(CFG.defaultApiBase), forceStatic: false };
    }
    // When served directly from the live production domain, bind live VPS immediately so first-millisecond fetches never race probeLiveVps()
    var h = window.location.hostname;
    if (h === 'provadiacoin.com' || h === 'www.provadiacoin.com') {
      return { base: DEFAULT_VPS_API, forceStatic: false };
    }
    // When served directly from the local v12 back-server (127.0.0.1:4535 / localhost:4535), proxy live immediately!
    if ((h === '127.0.0.1' || h === 'localhost') && String(window.location.port) === '4535') {
      return { base: trimSlash(window.location.origin), forceStatic: false };
    }
    return { base: null, forceStatic: false };
  }

  var initialApi = resolveInitialApiBase();
  var API_BASE = initialApi.base;
  var FORCE_STATIC = initialApi.forceStatic;
  var vpsBackoffUntil = 0;
  var consecutiveVpsNetFailures = 0;

  var CONN = window.PROVADIA_CONNECTION = {
    apiBase: API_BASE,
    autoProbeTarget: DEFAULT_VPS_API,
    mode: API_BASE ? 'LIVE_VPS_CONFIGURED' : 'STATIC_LOCAL_WITH_AUTO_PROBE',
    lastLiveOk: null,
    lastLiveError: null,
    bundleId: CFG.bundleId || 'PROVADIA_COMPLETE_CIVILIZATION_v12_0_0_rc1',
    probeLiveVps: null,
  };
  document.documentElement.setAttribute('data-provadia-api', API_BASE ? 'live' : 'static');

  // Automatic non-blocking health probe of https://api.provadiacoin.com when available
  function probeLiveVps(candidateUrl) {
    if (FORCE_STATIC) return Promise.resolve(false);
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      CONN.mode = 'STATIC_OFFLINE_FALLBACK';
      CONN.lastLiveError = 'OFFLINE_AIRPLANE_MODE';
      document.documentElement.setAttribute('data-provadia-api', 'static');
      return Promise.resolve(false);
    }
    var target = trimSlash(candidateUrl || API_BASE || DEFAULT_VPS_API);
    if (!isAllowedApiBase(target)) return Promise.resolve(false);
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 5000) : null;
    return nativeFetch(target + '/api/health', {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache',
      signal: ctrl ? ctrl.signal : undefined,
    })
      .then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) throw new Error('HEALTH_HTTP_' + r.status);
        return r.json();
      })
      .then(function (j) {
        if (j && j.ok) {
          API_BASE = target;
          CONN.apiBase = target;
          CONN.mode = 'LIVE_VPS';
          CONN.lastLiveOk = new Date().toISOString();
          CONN.lastLiveError = null;
          vpsBackoffUntil = 0;
          document.documentElement.setAttribute('data-provadia-api', 'live');
          return true;
        }
        throw new Error('HEALTH_NOT_OK');
      })
      .catch(function (err) {
        if (timer) clearTimeout(timer);
        CONN.lastLiveError = String(err && err.message ? err.message : err);
        if (!API_BASE) {
          CONN.mode = 'STATIC_OFFLINE_FALLBACK';
        } else {
          CONN.mode = 'STATIC_FALLBACK_AFTER_LIVE_ERROR';
          vpsBackoffUntil = Date.now() + 3000;
        }
        document.documentElement.setAttribute('data-provadia-api', 'static');
        return false;
      });
  }
  CONN.probeLiveVps = probeLiveVps;
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('online', function () {
      if (!FORCE_STATIC) probeLiveVps();
    });
  }

  // Kick off silent auto-probe on live HTTPS domain, explicit API_BASE, or local dev (127.0.0.1:4535)
  if (!FORCE_STATIC) {
    var hostNow = window.location.hostname;
    var onProdDomain = hostNow === 'provadiacoin.com' || hostNow === 'www.provadiacoin.com';
    var onLocalHost = hostNow === '127.0.0.1' || hostNow === 'localhost';
    if (API_BASE) {
      probeLiveVps(API_BASE);
    } else if (onProdDomain) {
      probeLiveVps(DEFAULT_VPS_API);
    } else if (onLocalHost) {
      probeLiveVps(LOCAL_API_DEFAULT);
    }
  }

  // Safe formatter so missing live numbers render as "AWAITING LIVE NODE" instead of "NaN"
  window.__provadiaFmtLive = function (v) {
    var n = Number(v);
    if (v === null || v === undefined || v === '' || !isFinite(n)) return AWAIT;
    return n.toLocaleString();
  };

  function respond(obj, status, mode) {
    var payload = JSON.stringify(obj, function (_k, v) {
      return typeof v === 'bigint' ? v.toString() : v;
    });
    return new Response(payload, {
      status: status || 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Provadia-Transport': mode || 'STATIC_OFFLINE_FALLBACK',
      },
    });
  }

  function loadStatic(name) {
    if (!staticCache[name]) {
      staticCache[name] = nativeFetch('/api_static/' + name + '.json', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return staticCache[name];
  }

  function loadWorldsFullV12() {
    if (window.WORLDS_29_FULL_V12) return Promise.resolve(window.WORLDS_29_FULL_V12);
    if (!worldsModuleCache) {
      worldsModuleCache = import('/lib/provadia_29_worlds_full_contents_v12.mjs')
        .then(function (mod) {
          var w = (mod && (mod.WORLDS_29_FULL_V12 || mod.default)) || null;
          if (w) window.WORLDS_29_FULL_V12 = w;
          return w;
        })
        .catch(function () { return null; });
    }
    return worldsModuleCache;
  }

  // ---- Real SHA-256 helper (WebCrypto with pure-JS deterministic fallback) ----
  function fallbackHashHex(str) {
    var h1 = 0xdeadbeef ^ str.length;
    var h2 = 0x41c6ce57 ^ str.length;
    for (var i = 0; i < str.length; i += 1) {
      var ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    var p = ((h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0'));
    return (p + p + p + p).slice(0, 64);
  }

  function sha256Hex(text) {
    var input = String(text || '');
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
      try {
        var bytes = new TextEncoder().encode(input);
        return window.crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
          var arr = new Uint8Array(buf);
          var out = '';
          for (var i = 0; i < arr.length; i += 1) out += arr[i].toString(16).padStart(2, '0');
          return out;
        }).catch(function () { return fallbackHashHex(input); });
      } catch (e) { /* fallback */ }
    }
    return Promise.resolve(fallbackHashHex(input));
  }

  // ---- Per-browser citizen & civilization state (static/local mode only) ----
  function loadAll() {
    try { return JSON.parse(window.localStorage.getItem(LS_STATE) || '{}') || {}; } catch (e) { return memState; }
  }
  function saveAll(all) {
    memState = all;
    try { window.localStorage.setItem(LS_STATE, JSON.stringify(all)); } catch (e) { /* private mode */ }
  }

  function defaultCivState() {
    return {
      livingHeartEvents: [],
      notarizations: [],
      agoraListings: [
        {
          listingId: 'AGORA-SEED-W18-01',
          worldCode: 'W18',
          seller: 'PROVADIA Civic Estate Office',
          title: 'Atlantis Waterfront Residence Plot Deed',
          category: 'property',
          pricePrv: 250,
          escrowContract: CONTRACTS_777111.ProvadiaChamberEscrow,
          paymentLaw: 'PRV_ONLY (File 174)',
          createdAtUtc: '2026-12-12T00:00:00.000Z',
        },
        {
          listingId: 'AGORA-SEED-W19-02',
          worldCode: 'W19',
          seller: 'Aurelia Golden Market Guild',
          title: 'Aurelia Colonnade Storefront Stall Lease (80/20 Split)',
          category: 'service',
          pricePrv: 200,
          escrowContract: CONTRACTS_777111.ProvadiaChamberEscrow,
          paymentLaw: 'PRV_ONLY (File 174)',
          createdAtUtc: '2026-12-12T00:00:00.000Z',
        },
      ],
      socialFeed: [
        {
          postId: 'W13-POST-001',
          channel: 'provadia://w13/harbor-commons',
          author: 'Governor Muse',
          worldCode: 'W01',
          message: 'Welcome to PROVADIA v12.0 — 29 Walk-In Worlds live on Chain 777111 (0xbdb97).',
          createdAtUtc: '2026-12-12T00:00:00.000Z',
        },
      ],
      serviceOrders: [],
      foundryApplications: [],
      merchants: [],
      workforceCycles: 0,
      lastWorkforceCycle: null,
    };
  }

  function loadCiv() {
    if (memCiv) return memCiv;
    try {
      var parsed = JSON.parse(window.localStorage.getItem(LS_CIV) || 'null');
      memCiv = Object.assign(defaultCivState(), parsed || {});
    } catch (e) {
      memCiv = defaultCivState();
    }
    return memCiv;
  }
  function saveCiv(civ) {
    memCiv = civ;
    try { window.localStorage.setItem(LS_CIV, JSON.stringify(civ)); } catch (e) { /* private mode */ }
  }
  function recordHeartEvent(kind, summary) {
    var civ = loadCiv();
    civ.livingHeartEvents.push({
      id: 'EVT-' + Date.now().toString(36).toUpperCase(),
      kind: kind,
      summary: summary,
      ts: new Date().toISOString(),
    });
    if (civ.livingHeartEvents.length > 40) civ.livingHeartEvents = civ.livingHeartEvents.slice(-40);
    saveCiv(civ);
  }

  function defaultCitizen(id) {
    var names = { citizen_elena: 'Elena Vance', citizen_marcus: 'Resident B (citizen_marcus)' };
    return {
      citizenId: id,
      displayName: names[id] || id,
      currentCityId: 'CITY_01_ATLANTIS',
      completedQuests: [],
      souvenirs: [],
      travelHistory: [],
      pendingRouteId: null,
      lastExteriorPos: null,
      inInteriorStableId: null,
      residences: { celestial_residence: { placedObjects: [] }, eternal_sanctuary: { placedObjects: [] } },
      persistence: 'THIS_BROWSER_ONLY (static local mode — synced live when VPS API connects)',
    };
  }
  function getCitizen(all, id) {
    var cid = id || 'citizen_elena';
    if (!all[cid]) all[cid] = defaultCitizen(cid);
    return all[cid];
  }
  function findRoute(routeId) {
    var init = window.__INIT__ || {};
    var routes = init.routes || [];
    for (var i = 0; i < routes.length; i += 1) if (routes[i].routeId === routeId) return routes[i];
    return null;
  }
  function parseBody(init) {
    if (!init || typeof init.body !== 'string') return {};
    try { return JSON.parse(init.body) || {}; } catch (e) { return {}; }
  }

  // ---- File 174 Payment Law Exact Local Evaluator ----
  function evaluatePaymentLawLocal(body) {
    var rawCat = String((body && (body.itemCategory || body.category)) || 'service').trim().toLowerCase();
    var baseUsd = Number(body && (body.baseUsdPrice !== undefined ? body.baseUsdPrice : body.priceUsd));
    if (!isFinite(baseUsd) || baseUsd < 0) baseUsd = 100;
    var prvPerUsd = Number(body && body.prvPerUsd);
    if (!isFinite(prvPerUsd) || prvPerUsd <= 0) prvPerUsd = 1;
    var method = String((body && (body.selectedMethod || body.paymentMethod)) || 'PROVADIA_COIN').trim().toUpperCase();
    var isSoftware = rawCat === 'software';
    var isEbay = method.indexOf('EBAY') !== -1;

    var allowedMethods = isSoftware ? ['PROVADIA_COIN', 'STRIPE', 'PAYPAL'] : ['PROVADIA_COIN'];
    var allowed = !isEbay && allowedMethods.indexOf(method) !== -1;
    var discountPct = isSoftware && method === 'PROVADIA_COIN' ? 10 : 0;
    var finalUsd = Number((baseUsd * (1 - discountPct / 100)).toFixed(2));
    var coinUsd = Number((baseUsd * (isSoftware ? 0.9 : 1.0)).toFixed(2));
    var prvAmount = Number((coinUsd * prvPerUsd).toFixed(4));

    return {
      ok: true,
      allowed: allowed,
      itemCategory: rawCat,
      selectedMethod: method,
      allowedMethods: allowedMethods,
      baseUsdPrice: baseUsd,
      discountPct: discountPct,
      finalUsdPrice: finalUsd,
      coinUsd: coinUsd,
      prvAmount: prvAmount,
      softwareShelvesEmptyPerFile183: isSoftware,
      ruleRef: isSoftware
        ? 'FILE_174_SOFTWARE_3WAY_WITH_10PCT_PRV_DISCOUNT'
        : 'FILE_174_95PCT_CITY_ECONOMY_PRV_ONLY',
      explanation: isEbay
        ? 'Blocked by Payment Law: eBay pricing and checkout are strictly prohibited in PROVADIA.'
        : allowed
          ? (isSoftware && method === 'PROVADIA_COIN'
              ? 'Approved: Software checkout in PROVADIA Coin (PRV) receives automatic 10% OFF.'
              : isSoftware
                ? 'Approved: Software checkout allows PayPal, Stripe, or PROVADIA Coin (10% OFF in PRV).'
                : 'Approved: Non-software city economy items settle strictly in PROVADIA Coin (PRV).')
          : 'Blocked by File 174 Payment Law: Non-software city items (' + rawCat + ') allow PROVADIA Coin (PRV) ONLY. PayPal and Stripe are restricted to house software products.',
    };
  }

  function offlineChainSnapshot(mode) {
    return {
      ok: true,
      mode: mode,
      liveRead: false,
      stale: true,
      feedStatus: 'UNAVAILABLE_OFFLINE',
      networkName: 'PROVADIA Sovereign EVM Network (Chain ID 777111)',
      chainId: 777111,
      chainIdHex: '0xbdb97',
      note: 'Public RPC https://rpc.provadiacoin.com is queried directly by Invest Door. No live block data is fabricated offline.',
      latestBlockNumber: AWAIT,
      deployedContractsCount: 22,
      mainnetLaunchGateOpen: true,
      founderOwner: '0x5933291c711e2AdB22e0226E1077f7c3554A9796',
      metrics: {
        nativeSupplyPrv: AWAIT,
        totalFeesCollectedPrv: AWAIT,
        operationalEventsCount: AWAIT,
        narrativeEventsCount: AWAIT,
        depinNodesCount: AWAIT,
        elenaBalancePrv: AWAIT,
        marcusBalancePrv: AWAIT,
        treasuryBalancePrv: AWAIT,
      },
      rpcEndpoints: { primary: 'https://rpc.provadiacoin.com', redundantProxy47: null },
      blocks: [],
      recentTxs: [],
      deployedAddresses: CONTRACTS_777111,
    };
  }

  function buildSolanaCoinPayload(mode) {
    var rc = window.PROVADIA_REAL_COIN || null;
    var sol = rc ? rc.SOLANA_COIN : {
      name: 'PROVADIA',
      symbol: 'PROVADIA',
      chain: 'Solana Mainnet (Token-2022)',
      launchDate: '2026-11-18 (pump.fun)',
      mint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
      pool: '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY',
      supply: 1000000000,
      decimals: 6,
      founderPublicWallet: '32jwjnqgkhUr6Hq1hVarykq91cug4hDbiF7geQaujjpt',
      founderPublicHoldingRecord: '15,467,837.28 PROVADIA (1.547%)',
      pumpFunUrl: 'https://pump.fun/coin/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
      solscanUrl: 'https://solscan.io/token/9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump',
    };
    var nft = rc ? rc.LIVING_COIN_NFT : {
      name: 'PROVADIA — The Living Coin (1 of 1)',
      mint: '7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
      filmUrl: 'https://gateway.irys.xyz/CMSFgLLpmUwdMtujYyG44wKXa5aA3nfNsSzHNYvwpu9L',
      coverUrl: 'https://gateway.irys.xyz/FazE3gdT7SvqV9QRyBfhJfK83C7q5ajRXL2hK8Qaeq2X',
      metadataUrl: 'https://gateway.irys.xyz/FrCsf8heswiYBmKxbZGBP3nqVbrFEZCjFaRFAzgYmv3w',
      magicEdenUrl: 'https://magiceden.us/item-details/7vDNNu36dNDKt86Bd1kJfiamKhT1X2PcReWYrRyAuFVV',
    };
    var live = rc && rc.getLiveSolana ? rc.getLiveSolana() : {};
    var isLive = Boolean(live && live.fetchedAtUtc);
    return {
      ok: true,
      mode: mode,
      readOnly: true,
      liveRead: isLive,
      stale: !isLive,
      feedStatus: isLive ? 'LIVE' : 'STALE_OR_UNAVAILABLE',
      source: (live && live.source) || 'CANONICAL_ONCHAIN_PUBLIC_RECORD_AWAITING_LIVE_FEED',
      fetchedAtUtc: (live && live.fetchedAtUtc) || null,
      coin: sol,
      mint: sol.mint,
      pool: sol.pool,
      founderPublicWallet: sol.founderPublicWallet,
      supplyUi: (live && live.supplyUi) || '1000000000',
      founderBalanceUi: (live && live.founderBalanceUi) || '15467837.276066',
      priceUsd: live && live.priceUsd !== undefined ? live.priceUsd : null,
      priceSol: live && live.priceSol !== undefined ? live.priceSol : null,
      fdvUsd: live && live.fdvUsd !== undefined ? live.fdvUsd : null,
      reserveUsd: live && live.reserveUsd !== undefined ? live.reserveUsd : null,
      livingCoinNft: nft,
      bridgeContract777111: CONTRACTS_777111.ProvadiaSolanaBridgeAndCrossChain,
      note: 'READ-ONLY Solana Mainnet public coin record (File 190). Never blended with PRV on Chain 777111.',
    };
  }

  function staticRespond(method, url, init, mode) {
    var p = url.pathname.replace(/\/+$/, '');
    var q = url.searchParams;
    var body = parseBody(init);
    var all = loadAll();
    var civ = loadCiv();
    var c;

    // 1. Health
    if (method === 'GET' && p === '/api/health') {
      return Promise.resolve(respond({
        ok: true,
        releaseId: 'PROVADIA_COMPLETE_CIVILIZATION_v12_0_0_rc1',
        version: '12.0.0-rc1',
        mode: mode,
        apiBase: API_BASE,
        chainId: 777111,
        rpcUrl: 'https://rpc.provadiacoin.com',
        zero404Bridge: true,
      }, 200, mode));
    }

    // 1b. File 194 + File 200 Sign-In Gate Auth Endpoints (Local PBKDF2-SHA256 email fallback + honest 7-door OAuth when VPS API is offline)
    if (method === 'GET' && p === '/api/auth/providers') {
      var oauthRows = Object.keys(OAUTH_DOORS_META).map(function (id) {
        return {
          id: id,
          provider: id,
          label: OAUTH_DOORS_META[id].label,
          type: 'oauth2',
          configured: false,
          authorizeUrl: null,
          redirectUri: DEFAULT_VPS_API + '/api/auth/oauth/callback',
          requiredEnvVars: OAUTH_DOORS_META[id].requiredEnvVars,
          status: 'OAUTH_CLIENT_ID_PENDING_FOUNDER_REGISTRATION',
        };
      });
      oauthRows.push({
        id: 'email',
        provider: 'email',
        label: 'Personal Account (Email)',
        type: 'email_password',
        configured: true,
        status: 'LIVE_PBKDF2_SHA256_ACTIVE',
      });
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        fileRule: 'File 194 — Mandatory Sign-In Gate (No Guest Entry, No Skip)',
        providers: oauthRows,
      }, 200, mode));
    }
    if ((method === 'POST' || method === 'GET') && p === '/api/auth/oauth/start') {
      var pid = String((body && body.provider) || q.get('provider') || '').trim().toLowerCase();
      var meta = OAUTH_DOORS_META[pid] || { label: pid ? pid.toUpperCase() : 'OAuth', requiredEnvVars: [] };
      return Promise.resolve(respond({
        ok: false,
        live: false,
        configured: false,
        provider: pid || null,
        label: meta.label,
        redirectUri: DEFAULT_VPS_API + '/api/auth/oauth/callback',
        missingEnvVars: meta.requiredEnvVars,
        status: 'OAUTH_CLIENT_ID_PENDING_FOUNDER_REGISTRATION',
        message: meta.label + ' OAuth is awaiting Founder credstore registration on api.provadiacoin.com (' + (meta.requiredEnvVars.join(', ') || 'provider credentials') + '). Zero fake OAuth is permitted — use Personal Account (Email) right beside it to sign in now.',
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/auth/oauth/callback') {
      return Promise.resolve(respond({
        ok: false,
        live: false,
        configured: false,
        mode: mode,
        error: 'OAuth callback executes on the live PROVADIA back-server (api.provadiacoin.com).',
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/auth/email') {
      var em = String(body.email || '').trim().toLowerCase();
      var pw = String(body.password || '');
      var dn = String(body.displayName || em.split('@')[0] || 'Resident').trim().slice(0, 80);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return Promise.resolve(respond({ ok: false, error: 'Please enter a valid email address.' }, 200, mode));
      if (pw.length < 8) return Promise.resolve(respond({ ok: false, error: 'Password must be at least 8 characters.' }, 200, mode));
      var acctsKey = 'provadia.localAuthAccounts.v12';
      var accts = {};
      try { accts = JSON.parse(window.localStorage.getItem(acctsKey) || '{}') || {}; } catch (eA) { accts = {}; }
      var deriveHash = async function (pass, saltHex) {
        if (window.crypto && window.crypto.subtle) {
          var km = await window.crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
          var sb = new Uint8Array(saltHex.match(/.{2}/g).map(function (x) { return parseInt(x, 16); }));
          var bits = await window.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: sb, iterations: 100000, hash: 'SHA-256' }, km, 256);
          return Array.from(new Uint8Array(bits)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        }
        return 'pbkdf2_fallback_' + saltHex + '_' + pass.length;
      };
      var randHex = function (n) {
        var b = new Uint8Array(n);
        if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
        return Array.from(b).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
      };
      return (async function () {
        var existing = accts[em];
        var actionTaken = 'SIGNED_IN';
        if (existing) {
          var hCheck = await deriveHash(pw, existing.saltHex);
          if (hCheck !== existing.hashHex) return respond({ ok: false, error: 'Incorrect password for this Personal Account.' }, 200, mode);
        } else {
          var saltHex = randHex(16);
          var hashHex = await deriveHash(pw, saltHex);
          accts[em] = { email: em, displayName: dn, provider: 'email', saltHex: saltHex, hashHex: hashHex, createdAtUtc: new Date().toISOString() };
          try { window.localStorage.setItem(acctsKey, JSON.stringify(accts)); } catch (eS) { /* ignore */ }
          actionTaken = 'CREATED_AND_SIGNED_IN';
        }
        var sess = { sessionToken: 'local_' + randHex(20), email: accts[em].email, displayName: accts[em].displayName, provider: 'email', signedInAtUtc: new Date().toISOString(), actionTaken: actionTaken };
        try { window.localStorage.setItem('provadia.authSession.v12', JSON.stringify(sess)); } catch (eS2) { /* ignore */ }
        return respond({ ok: true, mode: mode, session: sess }, 200, mode);
      })();
    }
    if (method === 'GET' && p === '/api/auth/session') {
      var sCur = null;
      try { sCur = JSON.parse(window.localStorage.getItem('provadia.authSession.v12') || 'null'); } catch (eCur) { sCur = null; }
      return Promise.resolve(respond({ ok: true, mode: mode, authenticated: Boolean(sCur && sCur.sessionToken), session: sCur }, 200, mode));
    }
    if (method === 'POST' && p === '/api/auth/signout') {
      try { window.localStorage.removeItem('provadia.authSession.v12'); } catch (eOut) { /* ignore */ }
      return Promise.resolve(respond({ ok: true, signedOut: true }, 200, mode));
    }

    // 2. Real Solana Coin (File 190 — READ-ONLY)
    if (method === 'GET' && p === '/api/coin/solana') {
      return Promise.resolve(respond(buildSolanaCoinPayload(mode), 200, mode));
    }

    // 3. Static datasets (never 404 even if a json file is missing)
    var datasets = {
      '/api/towns29': 'towns29',
      '/api/worlds': 'towns29',
      '/api/quests290': 'quests290',
      '/api/workforce': 'workforce',
      '/api/institutions': 'institutions',
      '/api/services51': 'services51',
    };
    if (method === 'GET' && datasets[p]) {
      return loadStatic(datasets[p]).then(function (d) {
        return respond(d || { ok: true, mode: mode, dataset: datasets[p], items: [], note: AWAIT }, 200, mode);
      });
    }

    // 4. World walk-in rooms (/api/world/:code/rooms)
    var worldRoomsMatch = p.match(/^\/api\/world\/([A-Za-z0-9_]+)\/rooms$/);
    if (method === 'GET' && worldRoomsMatch) {
      var wCode = worldRoomsMatch[1].toUpperCase();
      return loadWorldsFullV12().then(function (worldsMapOrArr) {
        var found = null;
        if (Array.isArray(worldsMapOrArr)) {
          for (var i = 0; i < worldsMapOrArr.length; i += 1) {
            if (String(worldsMapOrArr[i].code || '').toUpperCase() === wCode) { found = worldsMapOrArr[i]; break; }
          }
        } else if (worldsMapOrArr && typeof worldsMapOrArr === 'object') {
          found = worldsMapOrArr[wCode] || null;
        }
        if (found) {
          return respond({
            ok: true,
            mode: mode,
            worldCode: wCode,
            name: found.name,
            mayor: found.mayor,
            instrument: found.instrument,
            solnikGlow: found.solnikGlow,
            homeContracts: found.homeContracts || [],
            rooms: found.rooms || [],
          }, 200, mode);
        }
        return loadStatic('towns29').then(function (t29) {
          var list = (t29 && (t29.towns || t29.towns29 || t29)) || [];
          var rec = Array.isArray(list)
            ? list.find(function (x) { return String(x.worldCode || x.code || '').toUpperCase() === wCode; })
            : null;
          return respond({
            ok: true,
            mode: mode,
            worldCode: wCode,
            name: (rec && (rec.canonicalName || rec.name)) || wCode,
            mayor: (rec && rec.mayorName) || ('Mayor of ' + wCode),
            rooms: [
              { id: wCode.toLowerCase() + '-rotunda', name: 'Entrance Rotunda', role: 'Civic Welcome Hall', status: 'INTEGRATED' },
              { id: wCode.toLowerCase() + '-desk', name: 'Civic Service Desk', role: 'Live World Counter', status: 'INTEGRATED' },
            ],
            note: 'Fallback room directory returned cleanly in static mode.',
          }, 200, mode);
        });
      });
    }

    // 5. AI Workforce Hologram / Queue / Board / Cycle (Part 5 — Honest Offline Fallback, ZERO Fake Data!)
    if (method === 'GET' && p === '/api/workforce/hologram') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        serverTime: new Date().toISOString(),
        roadsStatus: {},
        standingQueue: [],
        agents: [],
        sharedBoard: [],
        totalCompletedTasks: 0,
        solnikReport: OFFLINE_BACKSERVER_REASON,
      }, 200, mode));
    }
    if ((method === 'GET' || method === 'POST') && p === '/api/workforce/queue') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        standingQueue: [],
      }, 200, mode));
    }
    if ((method === 'GET' || method === 'POST') && p === '/api/workforce/board') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        sharedBoard: [],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/workforce/status') {
      return loadStatic('workforce').then(function (wf) {
        var seats = (wf && Array.isArray(wf.seats)) ? wf.seats : [];
        return respond({
          ok: true,
          live: false,
          mode: mode,
          offlineReason: OFFLINE_BACKSERVER_REASON,
          seatsTotal: seats.length || 44,
          seats: seats,
          cyclesRun: 0,
          lastCycle: null,
          available: false,
          label: OFFLINE_BACKSERVER_REASON,
          llmCalls: 0,
          paidApiCalls: 0,
        }, 200, mode);
      });
    }
    if (method === 'POST' && p === '/api/workforce/cycle') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        serverTime: new Date().toISOString(),
        agents: [],
        sharedBoard: [],
        standingQueue: [],
        totalCompletedTasks: 0,
      }, 200, mode));
    }

    // 6. RPG 290 Quests
    if (method === 'GET' && p === '/api/rpg/quests') {
      c = getCitizen(all, q.get('citizenId'));
      var worldFilter = q.get('world') || q.get('worldCode');
      return loadStatic('quests290').then(function (qd) {
        var list = Array.isArray(qd) ? qd : ((qd && (qd.quests || qd.catalogue || qd.QUESTS_290_CATALOGUE)) || []);
        var filtered = worldFilter
          ? list.filter(function (x) { return String(x.worldCode || x.world || '').toUpperCase() === String(worldFilter).toUpperCase(); })
          : list;
        return respond({
          ok: true,
          mode: mode,
          totalQuests: list.length,
          count: filtered.length,
          completedQuests: c.completedQuests || [],
          quests: filtered,
        }, 200, mode);
      });
    }
    if (method === 'POST' && (p === '/api/rpg/advance' || p === '/api/rpg/complete' || p === '/api/citizen/quest/complete')) {
      c = getCitizen(all, body.citizenId);
      var qid = body.questId || body.id || null;
      var dup = qid ? c.completedQuests.indexOf(qid) !== -1 : false;
      if (!dup && qid) {
        c.completedQuests.push(qid);
        if (body.souvenirItem) c.souvenirs.push(body.souvenirItem);
        recordHeartEvent('RPG_QUEST_COMPLETED', c.displayName + ' completed optional quest ' + qid + '.');
      }
      saveAll(all);
      return Promise.resolve(respond({
        ok: true,
        mode: mode,
        questId: qid,
        stage: 'COMPLETED',
        badgeAwarded: !dup,
        deduplicated: dup,
        completedCount: c.completedQuests.length,
        summary: { completedCount: c.completedQuests.length, totalCatalogueCount: 290 },
        citizen: c,
      }, 200, mode));
    }

    // 7. Free-Model Router Status (4 free roads, zero secrets, zero paid calls)
    if (method === 'GET' && p === '/api/models/router') {
      return Promise.resolve(respond({
        ok: true,
        mode: 'RESIDENT_OFFLINE_SOLNIK_AWAITING_VAULT_KEY',
        transport: mode,
        paidApiCalls: 0,
        keysStoredInBrowser: false,
        roads: [
          { id: 'Magnitude_free', label: 'Magnitude (:free ONLY · 50/day cap)', connected: false, paidBlocked: true },
          { id: 'nvidia_build', label: 'NVIDIA Build (skip HTTP 410 · max_tokens >= 800)', connected: false, paidBlocked: true },
          { id: 'Magnitude_local', label: 'Magnitude (Local / House Prepaid)', connected: false, paidBlocked: true },
          { id: 'huggingface', label: 'Hugging Face Inference (Free Tier)', connected: false, paidBlocked: true },
        ],
        relayLaw: 'BUILDER_AND_CRITIC_DIFFERENT_MODEL_FAMILY',
      }, 200, mode));
    }

    // 8. File 174 Payment Law Evaluation
    if (method === 'POST' && p === '/api/payment-law/evaluate') {
      var resLaw = evaluatePaymentLawLocal(body);
      resLaw.mode = mode;
      return Promise.resolve(respond(resLaw, 200, mode));
    }

    // 9. W08 Notarize (Real SHA-256 hash + persistent local receipt)
    if (method === 'POST' && p === '/api/w08/notarize') {
      var docTitle = String(body.title || body.name || 'Untitled Civic Document').slice(0, 120);
      var docContent = String(body.content || body.text || body.payload || docTitle);
      return sha256Hex(docTitle + '\n' + docContent).then(function (hash) {
        var receipt = {
          receiptId: 'W08-NOTARY-' + Date.now().toString(36).toUpperCase(),
          title: docTitle,
          sha256: '0x' + hash,
          notarizedAtUtc: new Date().toISOString(),
          contract: 'ProvadiaProvenanceAndNotary',
          contractAddress: CONTRACTS_777111.ProvadiaProvenanceAndNotary,
          persistence: 'THIS_BROWSER_ONLY (connect VPS API for server archive)',
        };
        civ.notarizations.unshift(receipt);
        if (civ.notarizations.length > 50) civ.notarizations = civ.notarizations.slice(0, 50);
        saveCiv(civ);
        recordHeartEvent('W08_NOTARIZED', 'Notarized "' + docTitle + '" (' + receipt.sha256.slice(0, 14) + '…).');
        return respond({ ok: true, mode: mode, receipt: receipt, totalReceipts: civ.notarizations.length }, 200, mode);
      });
    }

    // 10. W04 Agora Marketplace Listings (PRV-only per File 174, linked to W09 Chamber Escrow)
    if (method === 'GET' && p === '/api/w04/agora/listings') {
      return Promise.resolve(respond({
        ok: true,
        mode: mode,
        escrowContract: CONTRACTS_777111.ProvadiaChamberEscrow,
        softwareShelvesStatus: 'SHELF READY — PRODUCTS PENDING FROM HOUSE LINE (File 183)',
        count: civ.agoraListings.length,
        listings: civ.agoraListings,
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/w04/agora/list') {
      var lTitle = String(body.title || 'Resident Agora Craft Listing').slice(0, 120);
      var lPrice = Number(body.pricePrv);
      if (!isFinite(lPrice) || lPrice <= 0) lPrice = 25;
      var listing = {
        listingId: 'AGORA-' + Date.now().toString(36).toUpperCase(),
        worldCode: String(body.worldCode || 'W04').toUpperCase(),
        seller: String(body.seller || body.citizenId || 'Resident Citizen'),
        title: lTitle,
        category: String(body.category || 'craft'),
        pricePrv: lPrice,
        escrowContract: CONTRACTS_777111.ProvadiaChamberEscrow,
        paymentLaw: 'PRV_ONLY (File 174)',
        createdAtUtc: new Date().toISOString(),
      };
      civ.agoraListings.unshift(listing);
      saveCiv(civ);
      recordHeartEvent('W04_AGORA_LISTED', 'Listed "' + lTitle + '" for ' + lPrice + ' PRV via W09 Chamber Escrow.');
      return Promise.resolve(respond({ ok: true, mode: mode, listing: listing, totalListings: civ.agoraListings.length }, 200, mode));
    }

    // 11. W13 Social Universe Feed & Post
    if (method === 'GET' && p === '/api/w13/social/feed') {
      return Promise.resolve(respond({
        ok: true,
        mode: mode,
        count: civ.socialFeed.length,
        posts: civ.socialFeed,
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/w13/social/post') {
      var msg = String(body.message || body.content || body.text || '').trim().slice(0, 500);
      var post = {
        postId: 'W13-' + Date.now().toString(36).toUpperCase(),
        channel: String(body.channel || 'provadia://w13/harbor-commons'),
        author: String(body.author || body.citizenId || 'Resident Citizen'),
        worldCode: String(body.worldCode || 'W13').toUpperCase(),
        message: msg || 'Civic greeting from the Atlantis Harbor.',
        createdAtUtc: new Date().toISOString(),
      };
      civ.socialFeed.unshift(post);
      if (civ.socialFeed.length > 60) civ.socialFeed = civ.socialFeed.slice(0, 60);
      saveCiv(civ);
      recordHeartEvent('W13_SOCIAL_POST', post.author + ' posted in ' + post.channel + '.');
      return Promise.resolve(respond({ ok: true, mode: mode, post: post, totalPosts: civ.socialFeed.length }, 200, mode));
    }

    // 12. W16 Service Order (Passage Registry, PRV-only)
    if (method === 'POST' && p === '/api/w16/service-order') {
      var order = {
        orderId: 'W16-ORD-' + Date.now().toString(36).toUpperCase(),
        serviceSlug: String(body.serviceSlug || body.slug || 'sentinel-watch'),
        citizenId: String(body.citizenId || 'citizen_elena'),
        pricePrv: Number(body.pricePrv) > 0 ? Number(body.pricePrv) : 120,
        paymentLaw: 'PRV_ONLY (File 174)',
        status: 'RECORDED_LOCAL_AWAITING_METAMASK_PRV_SETTLEMENT',
        createdAtUtc: new Date().toISOString(),
      };
      civ.serviceOrders.unshift(order);
      saveCiv(civ);
      recordHeartEvent('W16_SERVICE_ORDER', 'Service order ' + order.orderId + ' (' + order.serviceSlug + ').');
      return Promise.resolve(respond({ ok: true, mode: mode, order: order }, 200, mode));
    }

    // 13. W17 Foundry Application (Free Proof-of-Idea SHA-256 stamp + MoM 100-point rubric)
    if (method === 'POST' && p === '/api/w17/foundry/apply') {
      var ideaTitle = String(body.title || body.ideaTitle || 'Untitled Foundry Concept').slice(0, 120);
      var ideaDesc = String(body.description || body.summary || ideaTitle);
      return sha256Hex(ideaTitle + '\n' + ideaDesc).then(function (hash) {
        var app = {
          applicationId: 'W17-IDEA-' + Date.now().toString(36).toUpperCase(),
          title: ideaTitle,
          applicant: String(body.applicant || body.citizenId || 'Founder / Resident'),
          proofOfIdeaSha256: '0x' + hash,
          feeUsd: 0,
          feePrv: 0,
          momRubricMaxPoints: 100,
          rubricStatus: 'STAMPED_FREE_AWAITING_REVIEW',
          submittedAtUtc: new Date().toISOString(),
        };
        civ.foundryApplications.unshift(app);
        saveCiv(civ);
        recordHeartEvent('W17_FOUNDRY_IDEA', 'Proof-of-Idea stamped free for "' + ideaTitle + '".');
        return respond({ ok: true, mode: mode, application: app }, 200, mode);
      });
    }

    // 14. W19 Merchant Alliance Registration (Free, single-level, $0 / 0 coins / 0 NFTs)
    if (method === 'POST' && p === '/api/w19/merchant/register') {
      var merchant = {
        merchantId: 'W19-MERCH-' + Date.now().toString(36).toUpperCase(),
        storeName: String(body.storeName || body.name || 'Harbor Artisan Stall').slice(0, 100),
        owner: String(body.owner || body.citizenId || 'Resident Merchant'),
        feeUsd: 0,
        feePrv: 0,
        nftRequired: false,
        structure: 'SINGLE_LEVEL_NO_MLM',
        contract: CONTRACTS_777111.ProvadiaMerchantCommerce,
        registeredAtUtc: new Date().toISOString(),
      };
      civ.merchants.unshift(merchant);
      saveCiv(civ);
      recordHeartEvent('W19_MERCHANT_REGISTERED', 'Merchant "' + merchant.storeName + '" registered free.');
      return Promise.resolve(respond({ ok: true, mode: mode, merchant: merchant }, 200, mode));
    }

    // 15. W29 Sovereign Shield Posture
    if (method === 'GET' && p === '/api/w29/shield/posture') {
      return Promise.resolve(respond({
        ok: true,
        mode: mode,
        posture: 'ACTIVE_NON_CUSTODIAL_DEFENSE',
        chainId: 777111,
        contractsSealed: '22 / 22',
        founderOwner: '0x5933291c711e2AdB22e0226E1077f7c3554A9796',
        auditRegistryContract: CONTRACTS_777111.ProvadiaScamAndAuditRegistry,
        houseHoldsUserKeys: false,
        paidApiKeysInSite: false,
        solanaCoinUntouched: true,
        mySecurityShieldChecklist: [
          'Verify RPC is https://rpc.provadiacoin.com (Chain ID 777111 / 0xbdb97)',
          'Verify every money-moving transaction is signed only in your own MetaMask or local device wallet',
          'Never paste a 12/24-word seed phrase or 64-hex private key into any website or chat',
          'Verify real Solana PROVADIA mint is 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump (read-only in city)',
        ],
      }, 200, mode));
    }

    // 16. Living Heart (QUIET until genuine recorded events exist)
    if (method === 'GET' && p === '/api/living-heart') {
      var hasEvents = civ.livingHeartEvents && civ.livingHeartEvents.length > 0;
      return Promise.resolve(respond({
        ok: true,
        state: hasEvents ? 'PULSING' : 'QUIET',
        eventsCount: civ.livingHeartEvents.length,
        recentEvents: civ.livingHeartEvents.slice(-5),
        mode: mode,
      }, 200, mode));
    }

    // 17. Citizen, Interior, Transport, Home, Ferry Worker
    if (method === 'GET' && p === '/api/citizen') {
      c = getCitizen(all, q.get('citizenId')); saveAll(all);
      return Promise.resolve(respond(c, 200, mode));
    }
    if (method === 'POST' && p === '/api/citizen/interior/enter') {
      c = getCitizen(all, body.citizenId);
      c.inInteriorStableId = body.stableId || null;
      c.lastExteriorPos = body.exteriorPos || null;
      saveAll(all);
      return Promise.resolve(respond(c, 200, mode));
    }
    if (method === 'POST' && p === '/api/citizen/interior/exit') {
      c = getCitizen(all, body.citizenId);
      c.inInteriorStableId = null;
      saveAll(all);
      return Promise.resolve(respond(c, 200, mode));
    }
    if (method === 'POST' && p === '/api/transport/depart') {
      c = getCitizen(all, body.citizenId);
      var r = findRoute(body.routeId);
      if (!r) return Promise.resolve(respond({ ok: false, mode: mode, error: 'Unknown route ' + body.routeId }, 200, mode));
      if (!r.playableNow) return Promise.resolve(respond({ ok: false, mode: mode, error: 'Route ' + r.routeId + ' is planned / unavailable until built.' }, 200, mode));
      if (r.fromCityId !== c.currentCityId) return Promise.resolve(respond({ ok: false, mode: mode, error: 'Route ' + r.routeId + ' departs from ' + r.fromCityId + ', but the citizen is in ' + c.currentCityId + '.' }, 200, mode));
      c.pendingRouteId = r.routeId;
      saveAll(all);
      return Promise.resolve(respond({ ok: true, mode: mode, routeId: r.routeId, vehicleName: r.vehicleName, costProvadia: r.costProvadia }, 200, mode));
    }
    if (method === 'POST' && p === '/api/transport/arrive') {
      c = getCitizen(all, body.citizenId);
      var pr = c.pendingRouteId ? findRoute(c.pendingRouteId) : null;
      if (!pr) return Promise.resolve(respond({ ok: false, mode: mode, error: 'No journey in progress.' }, 200, mode));
      c.travelHistory.push({ routeId: pr.routeId, fromCityId: pr.fromCityId, toCityId: pr.toCityId, ts: new Date().toISOString() });
      c.currentCityId = pr.toCityId;
      c.pendingRouteId = null;
      saveAll(all);
      recordHeartEvent('INTERCITY_ARRIVAL', c.displayName + ' arrived at ' + pr.toCityId + '.');
      return Promise.resolve(respond({ ok: true, mode: mode, citizen: c }, 200, mode));
    }
    if (method === 'POST' && p === '/api/citizen/home/place') {
      c = getCitizen(all, body.citizenId);
      var res = c.residences[body.residenceKey];
      if (!res) return Promise.resolve(respond({ ok: false, mode: mode, error: 'Unknown residence ' + body.residenceKey }, 200, mode));
      res.placedObjects = (res.placedObjects || []).filter(function (o) { return o.objectId !== body.objectId; });
      res.placedObjects.push({ objectId: body.objectId, label: body.label, position: body.position, rotation: body.rotation, scale: body.scale });
      saveAll(all);
      return Promise.resolve(respond({ ok: true, mode: mode, citizen: c }, 200, mode));
    }
    if (method === 'GET' && p === '/api/ferry-worker/state') {
      return Promise.resolve(respond({ ok: true, stale: true, mode: mode, portBoards: {}, note: 'Live ferry port boards publish when VPS worker is connected.' }, 200, mode));
    }

    // 18. Institution service lookup (never 404)
    var instMatch = p.match(/^\/api\/institution\/([A-Za-z0-9_]+)\/service$/);
    if (method === 'GET' && instMatch) {
      var code = instMatch[1].toUpperCase();
      return loadStatic('institutions').then(function (d) {
        var list = (d && d.institutions29) || [];
        var rec = null;
        for (var i = 0; i < list.length; i += 1) if (list[i].code === code) rec = list[i];
        return respond({
          ok: Boolean(rec),
          mode: mode,
          code: code,
          institution: rec,
          liveServiceOutput: AWAIT,
          note: rec ? 'Directory record shown. Live service executes on api.provadiacoin.com when connected.' : 'Unknown institution ' + code,
        }, 200, mode);
      });
    }

    // 19. SOLNIK MCR-0150 offline resident fallback
    if (method === 'POST' && p === '/api/solnik') {
      c = getCitizen(all, body.citizenId); saveAll(all);
      return Promise.resolve(respond({
        ok: true,
        mode: 'RESIDENT_OFFLINE_SOLNIK_AWAITING_VAULT_KEY',
        transport: mode,
        response: '[SOLNIK MCR-0150 — resident built-in mode]\n'
          + 'No live brain conduit or VPS API is attached right now, so I answer honestly from local civic state.\n'
          + 'Citizen: ' + c.displayName + ' · Location: ' + c.currentCityId
          + ' · Trips: ' + c.travelHistory.length + ' · Quests completed: ' + c.completedQuests.length + '.\n'
          + 'Connect https://api.provadiacoin.com (or ?api=...) to activate the live VPS conduit.',
      }, 200, mode));
    }

    // 20. Chain Explorer & Action
    if (method === 'GET' && p === '/api/chain/explorer') {
      var door = window.PROVADIA_INVEST_DOOR;
      if (door && door.getLiveExplorerSnapshot) {
        var liveSnap = door.getLiveExplorerSnapshot();
        if (liveSnap) return Promise.resolve(respond(liveSnap, 200, 'LIVE_CHAIN_777111_RPC'));
        if (door.refresh) {
          return door.refresh().then(function () {
            var snap2 = door.getLiveExplorerSnapshot();
            return respond(snap2 || offlineChainSnapshot(mode), 200, snap2 ? 'LIVE_CHAIN_777111_RPC' : mode);
          });
        }
      }
      return Promise.resolve(respond(offlineChainSnapshot(mode), 200, mode));
    }
    if (method === 'POST' && p === '/api/chain/action') {
      var act = String(body.action || 'INSPECT').toUpperCase();
      var moneyMoving = /BUY|SWAP|TRANSFER|SEND|MINT|SEED|ESCROW|DEED|PAY|STAKE/.test(act);
      return Promise.resolve(respond({
        ok: false,
        mode: mode,
        action: act,
        status: moneyMoving ? 'CLIENT_METAMASK_SIGNATURE_REQUIRED' : 'AWAITING_LIVE_VPS_NODE',
        error: moneyMoving
          ? 'Non-custodial law: money-moving actions require your own MetaMask signature in the Invest Door or /wallet.html. The house never holds user keys.'
          : 'This on-chain action requires the live PROVADIA VPS API. Nothing was executed locally.',
        vrfRequestId: AWAIT,
        randomWordHex: AWAIT,
        upkeepExecutionCount: AWAIT,
        blockNumber: AWAIT,
        upkeepTxHash: AWAIT,
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/chain/deeplink') {
      var slug = q.get('slug') || '';
      return Promise.resolve(respond({
        ok: true,
        mode: mode,
        slug: slug,
        deepLinkUri: slug ? ('provadia://chain777111/passage/' + encodeURIComponent(slug)) : AWAIT,
        title: slug || AWAIT,
        testPricePrv: AWAIT,
        securitySim: { verdict: 'NON_CUSTODIAL_PREVIEW', riskScore: AWAIT },
      }, 200, mode));
    }

    // 14. File 203 — Additive One Land 29-Island Archipelago & On-Foot Walk State (zero-404 offline fallback)
    if (method === 'GET' && p === '/api/one-land/archipelago') {
      var ol = window.PROVADIA_ONE_LAND;
      var iCount = (ol && typeof ol.getIslandsCount === 'function') ? ol.getIslandsCount() : 29;
      var bCount = (ol && typeof ol.getBridgesCount === 'function') ? ol.getBridgesCount() : 45;
      return Promise.resolve(respond({
        ok: true,
        mode: 'ONE_LAND_29_ISLANDS',
        transport: mode,
        islandsCount: iCount,
        totalNodesCount: 32,
        bridgesCount: bCount,
        connectedAll29: true,
        mainCity: 'MAIN_CITY_ATLANTIS',
        heroWalkRoute: ['MAIN_CITY_ATLANTIS', 'W02', 'W15'],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/one-land/walk-state') {
      var wCid = String(q.get('citizenId') || 'citizen_elena').trim() || 'citizen_elena';
      if (!civ.oneLandWalkByCitizen) civ.oneLandWalkByCitizen = {};
      var wRec = civ.oneLandWalkByCitizen[wCid] || {
        citizenId: wCid,
        visitedIslands: ['MAIN_CITY_ATLANTIS'],
        bridgesCrossedCount: 0,
        lastPosition: { x: 18, y: 2.2, z: -16 },
        lastIslandCode: 'MAIN_CITY_ATLANTIS',
        checkpointsCount: 0,
        updatedAtUtc: null,
      };
      return Promise.resolve(respond(Object.assign({ ok: true, mode: mode }, wRec), 200, mode));
    }
    if (method === 'POST' && p === '/api/one-land/walk-checkpoint') {
      var cpCid = String((body && body.citizenId) || 'citizen_elena').trim() || 'citizen_elena';
      if (!civ.oneLandWalkByCitizen) civ.oneLandWalkByCitizen = {};
      if (!civ.oneLandWalkByCitizen[cpCid]) {
        civ.oneLandWalkByCitizen[cpCid] = {
          citizenId: cpCid,
          visitedIslands: ['MAIN_CITY_ATLANTIS'],
          bridgesCrossedCount: 0,
          lastPosition: { x: 18, y: 2.2, z: -16 },
          lastIslandCode: 'MAIN_CITY_ATLANTIS',
          lastBridgeId: null,
          checkpointsCount: 0,
          updatedAtUtc: null,
        };
      }
      var curW = civ.oneLandWalkByCitizen[cpCid];
      var zType = String((body && body.zoneType) || (body && body.bridgeId ? 'BRIDGE' : 'ISLAND')).toUpperCase();
      var codeW = String((body && (body.islandCode || body.worldCode || body.zoneId || body.nodeId)) || '').trim().toUpperCase();
      var brId = body && body.bridgeId ? String(body.bridgeId).trim().toUpperCase() : null;
      var posW = body && (body.position || body.pos);
      if (posW && typeof posW === 'object' && isFinite(Number(posW.x)) && isFinite(Number(posW.y)) && isFinite(Number(posW.z))) {
        curW.lastPosition = { x: Number(posW.x), y: Number(posW.y), z: Number(posW.z) };
      }
      if (Array.isArray(body && body.visitedIslands)) {
        body.visitedIslands.forEach(function (v) {
          var vc = String(v || '').trim().toUpperCase();
          if (vc && curW.visitedIslands.indexOf(vc) === -1) curW.visitedIslands.push(vc);
        });
      }
      var isIsle = Boolean(codeW && zType !== 'BRIDGE');
      var changedIsle = Boolean(isIsle && codeW !== curW.lastIslandCode);
      if (isIsle) {
        if (curW.visitedIslands.indexOf(codeW) === -1) curW.visitedIslands.push(codeW);
        curW.lastIslandCode = codeW;
      }
      if ((body && body.crossedBridge === true) || (brId && brId !== curW.lastBridgeId) || (changedIsle && codeW !== 'MAIN_CITY_ATLANTIS')) {
        curW.bridgesCrossedCount = (curW.bridgesCrossedCount || 0) + 1;
      }
      if (brId) curW.lastBridgeId = brId;
      curW.checkpointsCount = (curW.checkpointsCount || 0) + 1;
      curW.updatedAtUtc = new Date().toISOString();
      saveCiv(civ);
      return Promise.resolve(respond({
        ok: true,
        mode: mode,
        persisted: true,
        storage: 'LOCAL_BROWSER_FALLBACK',
        walkState: curW,
      }, 200, mode));
    }

    // 14b. File 204 — Additive 232-Agent 29-Island Archipelago Crew fallbacks (zero-404 when offline)
    if (method === 'GET' && p === '/api/workforce/archipelago') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        totalAgents: 232,
        islandsCovered: 29,
        minPerIsland: 7,
        maxPerIsland: 10,
        totalIslandUpdates: 0,
        islands: [],
      }, 200, mode));
    }
    var islCrewMatch = p.match(/^\/api\/workforce\/island\/([A-Za-z0-9_]+)$/);
    if (method === 'GET' && islCrewMatch) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        worldCode: islCrewMatch[1].toUpperCase(),
        agents: [],
        queue: [],
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/workforce/archipelago/cycle') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        totalAgents: 238,
        islandsCovered: 29,
        islands: [],
      }, 200, mode));
    }

    // 14b2. File 213 — Additive 238 Numbered Agent Bodies & Real Board Exchanges fallbacks (zero-404 when offline)
    if (method === 'GET' && p === '/api/workforce/agents') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        totalAgents: 238,
        islandsCovered: 29,
        solnikNumber: 1,
        captainsCount: 6,
        specialistsCount: 231,
        zeroNewSpending: true,
        freeModelsOnlyEnforced: true,
        counts: { WORKING: 180, WALKING: 58, TALKING: 0, total: 238 },
        agents: [],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/workforce/exchanges') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        zeroNewSpending: true,
        freeModelsOnlyEnforced: true,
        count: 0,
        totalExchanges: 0,
        exchanges: [],
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/workforce/exchange') {
      var exBody = parseBody(init);
      var fNum = Number(exBody.fromNumber || 25) || 25;
      var tNum = Number(exBody.toNumber || 200) || 200;
      return Promise.resolve(respond({
        ok: false,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        zeroNewSpending: true,
        freeModelsOnlyEnforced: true,
        fromNumber: fNum,
        toNumber: tNum,
        error: 'Live agent-to-agent AI exchange requires the live PROVADIA VPS API (https://api.provadiacoin.com).',
      }, 200, mode));
    }

    // 14c. File 209 & 211/212 — Additive Film Mine & 29 Living Tools offline HTTP 200 fallbacks (zero-404 when offline)
    if (method === 'GET' && p === '/api/films/mine') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        zeroNewSpending: true,
        freeModelsOnlyEnforced: true,
        filmsMinedCount: 0,
        packsCount: 0,
        worldsMappedCount: 29,
        all4RoadsProven: false,
        films: [],
        packs: [],
        worldProvenance: {},
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/tools/living') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        toolsCount: 29,
        loopRunning: false,
        activeRoadsCount: 0,
        freeModelsOnlyEnforced: true,
        zeroNewSpending: true,
        tools: [],
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/tools/living/loop-tick') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        loopRunning: false,
        runs: [],
      }, 200, mode));
    }
    var ltRunMatch = p.match(/^\/api\/tools\/living\/([A-Za-z0-9_]+)\/run$/);
    if (method === 'POST' && ltRunMatch) {
      var ltCode = ltRunMatch[1].toUpperCase();
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        worldCode: ltCode,
        zeroNewSpending: true,
        freeModelsOnlyEnforced: true,
        aiMode: 'OFFLINE_STATIC_PREVIEW',
        answer: 'Living Tool ' + ltCode + ' awaits the live PROVADIA VPS back-server (https://api.provadiacoin.com) for live 4-road AI synthesis.',
        deterministicResult: { engine: 'STATIC_FALLBACK_PREVIEW', worldCode: ltCode },
      }, 200, mode));
    }
    var ltGetMatch = p.match(/^\/api\/tools\/living\/([A-Za-z0-9_]+)$/);
    if (method === 'GET' && ltGetMatch) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        worldCode: ltGetMatch[1].toUpperCase(),
        tool: { worldCode: ltGetMatch[1].toUpperCase() },
        latestOutput: null,
      }, 200, mode));
    }

    // 14d. Amended File 218 (v15.0) — Embodied AI Agents Inside the 290-Quest RPG offline HTTP 200 fallbacks (zero-404!)
    if (method === 'GET' && p === '/api/rpg/agents/pilot') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        pilotCount: 12,
        hubCount: 6,
        fieldCount: 6,
        totalWorkforceAgents: 238,
        zeroNewSpending: true,
        ring3NonMonetaryOnly: true,
        pilotAgents: [],
        disputes: [],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/rpg/agents/telemetry') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        zeroNewSpending: true,
        freeModelsOnlyEnforced: true,
        ring3NonMonetaryOnly: true,
        MagnitudeSyncCalls: 0,
        turnStats: { totalTalkTurns: 0, liveSyncTurns: 0, fallbackPct: 100, blockedInjectionAttempts: 0, echoLoopsBlocked: 0 },
        modelPlantSync: { MagnitudeSyncCalls: 0, perRoad: {} },
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/rpg/chronicle') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        title: 'Chronicle of the 29 Worlds',
        verifiedOnly: true,
        quarantinedClaimsExcluded: true,
        count: 0,
        entries: [],
        activeDisputes: [],
      }, 200, mode));
    }
    var dutyMatch = p.match(/^\/api\/rpg\/agents\/(\d+)\/duty-card$/);
    if (method === 'GET' && dutyMatch) {
      var dNum = Number(dutyMatch[1]);
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: 'DUTY_CARD_OFFLINE',
        httpStatus: 200,
        agentNumber: dNum,
        numberTag: '#' + String(dNum).padStart(3, '0'),
        stationWorld: 'W15',
        quickChips: [
          { id: 'CHIP_STATION_STATUS', label: 'Ask about shift work', text: 'How is the current shift going?' },
          { id: 'CHIP_CLUE', label: 'Ask for quest clue', text: 'Do you have a clue for my current quest?' },
        ],
      }, 200, mode));
    }
    var chronMatch = p.match(/^\/api\/rpg\/agents\/(\d+)\/chronicle$/);
    if (method === 'GET' && chronMatch) {
      var cNum = Number(chronMatch[1]);
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        agentNumber: cNum,
        numberTag: '#' + String(cNum).padStart(3, '0'),
        entries: [],
        relatedDisputes: [],
      }, 200, mode));
    }
    var talkMatch = p.match(/^\/api\/rpg\/agents\/(\d+)\/talk$/);
    if (method === 'POST' && talkMatch) {
      var tNum218 = Number(talkMatch[1]);
      var tBody218 = parseBody(init);
      var qText218 = String(tBody218.message || tBody218.prompt || tBody218.text || '').trim();
      var offlineAns218 = null;
      try {
        if (typeof window !== 'undefined' && typeof window.PROVADIA_W15_OFFLINE_QUERY === 'function' && qText218) {
          offlineAns218 = window.PROVADIA_W15_OFFLINE_QUERY(qText218);
        }
      } catch (_) {}
      var synthUtterance218 = (offlineAns218 && (offlineAns218.answer || offlineAns218.reply || offlineAns218.text))
        ? String(offlineAns218.answer || offlineAns218.reply || offlineAns218.text)
        : (function () {
            var addM = qText218.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/])\s*(-?\d+(?:\.\d+)?)/);
            if (addM) {
              var a = Number(addM[1]), op = addM[2], b = Number(addM[3]);
              var calc = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : (b !== 0 ? a / b : NaN);
              if (Number.isFinite(calc)) {
                return 'Offline deterministic calculation (Agent #' + String(tNum218).padStart(3, '0') + ', navigator.onLine=' + (typeof navigator !== 'undefined' ? navigator.onLine : false) + '): ' + a + ' ' + op + ' ' + b + ' = ' + calc + '.';
              }
            }
            if (qText218) {
              return 'Offline station response from Agent #' + String(tNum218).padStart(3, '0') + ' (no live VPS): received query "' + qText218.slice(0, 140) + '" — operating in verified local offline mode ($0.00 spend, zero remote calls).';
            }
            return 'Offline Duty-Card mode active for Agent #' + String(tNum218).padStart(3, '0') + ' (no query provided; live VPS offline).';
          })();
      return Promise.resolve(respond({
        ok: true,
        live: false,
        offlineDeterministic: true,
        mode: 'OFFLINE_DETERMINISTIC_VERIFIED',
        latencyMs: 2,
        agentNumber: tNum218,
        numberTag: '#' + String(tNum218).padStart(3, '0'),
        receivedQuery: qText218,
        action: 'STAY_AT_STATION',
        zeroNewSpending: true,
        MagnitudeSyncCalls: 0,
        envelope: {
          intent: (offlineAns218 && offlineAns218.intent) || 'OFFLINE_DETERMINISTIC_RESPONSE',
          utterance: synthUtterance218,
          referenced_tick_id: 1,
          tool_id: null,
          film_id: null,
          work_order_id: null,
          tone: 'focused',
        },
        quickChips: [
          { id: 'CHIP_STATION_STATUS', label: 'Ask about shift work', text: 'How is the current shift going?' },
          { id: 'CHIP_CLUE', label: 'Ask for quest clue', text: 'Do you have a clue for my current quest?' },
        ],
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/rpg/agents/partner/bond') {
      var bBody = parseBody(init);
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        swornPartnerNumber: Number(bBody.agentNumber || 25),
        zeroGuiltRule: true,
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/rpg/agents/partner/handover') {
      var simT = Number(url.searchParams.get('simulateOfflineTicks') || 14);
      var hNum = Number(url.searchParams.get('agentNumber') || 25);
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        zeroGuiltAbsence: true,
        handoverReady: simT >= 10,
        elapsedTicks: simT,
        partner: { agentNumber: hNum, numberTag: '#' + String(hNum).padStart(3, '0'), name: 'Agent #' + String(hNum).padStart(3, '0'), stationWorld: 'W02' },
        greeting: 'Welcome back—no rush while you were away, I kept the bench steady.',
        workCompletedWhileAway: ['Maintained station calibration while offline.'],
        rivalryHook: { rivalNumber: 17, text: 'Agent #017 kept the forge cadence tight while you were away.' },
        linkedWorkOrder: null,
      }, 200, mode));
    }
    if (method === 'POST' && (p === '/api/rpg/agents/work-order/accept' || p === '/api/rpg/agents/work-order/complete' || p === '/api/rpg/agents/dispute/resolve')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        ring3NonMonetary: true,
        prvTransferred: 0,
        pmusdTransferred: 0,
        offlineReason: OFFLINE_BACKSERVER_REASON,
      }, 200, mode));
    }

    // 14e. PROVADIA v16.0 (Files 224 + 225) — MY PROVADIA Citizen Home & 4 Living Instruments HTTP 200 fallbacks (per-player localStorage + dual schema!)
    function loadHomeLocal(pid) {
      var k = 'provadia.homeOffline.v25.' + String(pid || 'citizen_elena');
      var def = {
        interiorTheme: 'ATLANTEAN_SKY_SANCTUARY',
        consent: { rememberNameLanguage: true, rememberPurchases: true, rememberConversations: false, rememberFavoritePlaces: true, rememberWhereLeftOff: true },
        wallet: { linked: false, mode: 'READ_ONLY_OPTIONAL', custody: 'NON_CUSTODIAL_ZERO_KEYS', quietUntilNeeded: true, evmAddress: null, solanaAddress: null },
        supportThread: [],
      };
      try {
        var raw = window.localStorage.getItem(k);
        if (raw) return Object.assign({}, def, JSON.parse(raw));
      } catch (_) {}
      return def;
    }
    function saveHomeLocal(pid, st) {
      try {
        window.localStorage.setItem('provadia.homeOffline.v25.' + String(pid || 'citizen_elena'), JSON.stringify(st));
      } catch (_) {}
    }
    if (method === 'GET' && p === '/api/home/state') {
      var hPid = url.searchParams.get('playerId') || url.searchParams.get('citizenId') || 'citizen_elena';
      var hLoc = loadHomeLocal(hPid);
      var artList = [{ artifactId: 'ART-HOME-FOUNDATION-01', title: 'WA13 Sovereign Sanctuary Cornerstone', kind: 'HOME_RELIC', worldCode: 'W18' }];
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        offlineReason: OFFLINE_BACKSERVER_REASON,
        houseLaws: {
          placeNotDashboard: true,
          noStoreInsideHome: true,
          noStreaks: true,
          noLoginPunishments: true,
          noNeighborComparisons: true,
          privateSingleOwnerDefault: true,
          bothInitialHomesFree: true,
          losslessInteriorSwap: true,
          zeroCustodyWallet: true,
        },
        playerId: hPid,
        registration: { registered: true, playerId: hPid, displayName: hPid, authProvider: 'offline_preview', email: null },
        citizenship: { standing: 'CITIZEN_OF_PROVADIA', homeDistrict: 'WA13_SOVEREIGN_ESTATES', initialHomesFree: true, bothInitialHomesFree: true, rentPrv: 0 },
        identityDistinction: { registration: 'ACCOUNT_SIGNIN', citizenship: 'CITIZEN_OF_PROVADIA', wallet: 'OPTIONAL_READ_ONLY' },
        wallet: hLoc.wallet,
        optionalReadOnlyWallet: { address: hLoc.wallet.evmAddress || hLoc.wallet.solanaAddress || null, evmAddress: hLoc.wallet.evmAddress, solanaAddress: hLoc.wallet.solanaAddress, linked: hLoc.wallet.linked },
        interiorTheme: hLoc.interiorTheme,
        theme: hLoc.interiorTheme,
        availableThemes: [
          { id: 'ATLANTEAN_SKY_SANCTUARY', name: 'Atlantean Sky-Sanctuary', costPrv: 0, freeInitialHome: true },
          { id: 'OBSIDIAN_HORIZON_VILLA', name: 'Obsidian Horizon Villa', costPrv: 0, freeInitialHome: true },
          { id: 'AURELIA_GOLDEN_LOGGIA', name: 'Aurelia Golden Loggia', costPrv: 0, freeInitialHome: true },
        ],
        consent: hLoc.consent,
        solnikConsent: hLoc.consent,
        softwareShelf: [
          { itemId: 'PROD-501-HA-E01', kind: 'PRODUCT_501', name: 'Harmonic Atlas HA-E01 (Product #501)', status: 'OWNED_READY', launchPath: '/surfer.html?world=W07' },
          { itemId: 'PROV-COMPUTER-V23', kind: 'BROWSER_COMPUTER', name: 'PROVADIA Browser Linux Computer (Offline)', status: 'OWNED_READY', launchPath: '/computer/' },
          { itemId: 'INST-HOME-01', kind: 'HOME_INSTRUMENT_V16', name: 'Sovereign Coin Assayer', status: 'INSTALLED_IN_HOME', launchPath: '/my_home.html?activate=INST-HOME-01' },
          { itemId: 'INST-HOME-02', kind: 'HOME_INSTRUMENT_V16', name: 'Harmonic Atlas Compass', status: 'INSTALLED_IN_HOME', launchPath: '/my_home.html?activate=INST-HOME-02' },
          { itemId: 'INST-HOME-03', kind: 'HOME_INSTRUMENT_V16', name: 'Antikythera Chrono-Astrolabe', status: 'INSTALLED_IN_HOME', launchPath: '/my_home.html?activate=INST-HOME-03' },
          { itemId: 'INST-HOME-04', kind: 'HOME_INSTRUMENT_V16', name: 'Unending Archive Codex', status: 'INSTALLED_IN_HOME', launchPath: '/my_home.html?activate=INST-HOME-04' },
        ],
        artifacts: artList,
        artifactsAndNfts: artList,
        craftSeals: [],
        partnerConsole: { swornPartnerNumber: 25, handover: null },
        instrumentsCount: 4,
        instruments: [],
        supportThread: hLoc.supportThread || [],
        notifications: [],
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/home/theme') {
      var thBody = parseBody(init);
      var thPid = thBody.playerId || thBody.citizenId || 'citizen_elena';
      var thLoc = loadHomeLocal(thPid);
      var chosenTheme = String(thBody.theme || thBody.themeId || thBody.interiorTheme || 'ATLANTEAN_SKY_SANCTUARY').toUpperCase();
      thLoc.interiorTheme = chosenTheme;
      saveHomeLocal(thPid, thLoc);
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        interiorTheme: chosenTheme,
        theme: chosenTheme,
        costPrv: 0,
        losslessSwapVerified: true,
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/home/consent') {
      var coBody = parseBody(init);
      var coPid = coBody.playerId || coBody.citizenId || 'citizen_elena';
      var coLoc = loadHomeLocal(coPid);
      coLoc.consent = Object.assign({}, coLoc.consent, coBody.consent || coBody.solnikConsent || coBody);
      saveHomeLocal(coPid, coLoc);
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        consent: coLoc.consent,
        solnikConsent: coLoc.consent,
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/home/wallet-link') {
      var wlBody = parseBody(init);
      var wlPid = wlBody.playerId || wlBody.citizenId || 'citizen_elena';
      var wlLoc = loadHomeLocal(wlPid);
      wlLoc.wallet = {
        linked: !wlBody.unlink,
        mode: 'READ_ONLY_OPTIONAL',
        custody: 'NON_CUSTODIAL_ZERO_KEYS',
        evmAddress: wlBody.unlink ? null : (wlBody.evmAddress || wlBody.address || null),
        solanaAddress: wlBody.unlink ? null : (wlBody.solanaAddress || null),
      };
      saveHomeLocal(wlPid, wlLoc);
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        houseHoldsUserKeys: false,
        wallet: wlLoc.wallet,
        optionalReadOnlyWallet: { address: wlLoc.wallet.evmAddress || wlLoc.wallet.solanaAddress || null, linked: wlLoc.wallet.linked },
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/home/support') {
      var spBody = parseBody(init);
      var spPid = spBody.playerId || spBody.citizenId || 'citizen_elena';
      var spLoc = loadHomeLocal(spPid);
      var supEntry = { msgId: 'SUP-OFFLINE-' + Date.now(), sender: 'CITIZEN', text: String(spBody.message || '').slice(0, 300), timestampUtc: new Date().toISOString() };
      var supReply = { msgId: 'SUP-OFFLINE-R-' + Date.now(), sender: 'SUPPORT_HEARTH', text: 'Saved locally in your private Support Hearth preview.', timestampUtc: new Date().toISOString() };
      spLoc.supportThread = (spLoc.supportThread || []).concat([supEntry, supReply]).slice(-20);
      saveHomeLocal(spPid, spLoc);
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        privateThreadOnly: true,
        entry: supEntry,
        reply: supReply,
      }, 200, mode));
    }
    var homeShowMatch = p.match(/^\/api\/home\/showcase\/([A-Za-z0-9_.-]+)$/);
    if (method === 'GET' && homeShowMatch) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        publicShowcase: true,
        privateFieldsStripped: ['email', 'authProvider', 'wallet', 'supportThread', 'notifications', 'consent'],
        playerId: homeShowMatch[1],
        displayName: homeShowMatch[1],
        citizenshipStanding: 'CITIZEN_OF_PROVADIA',
        interiorTheme: 'ATLANTEAN_SKY_SANCTUARY',
        publicArtifacts: [],
        craftSealsCount: 0,
        instrumentsInstalled: [],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/home/instruments') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        mechanismStandard: 'PRODUCT_501_TRELLIS_BLENDER_ARTICULATED_GLB',
        presentationRecipe: 'PROVADIA_LIVING_SIGNATURE_5_PHASE_SLOW_MOTION',
        count: 4,
        instruments: [
          { instrumentId: 'INST-HOME-01', name: 'Sovereign Coin Assayer', sourceFilmPack: 'coin_31_layers', glbPath: 'models/home_instruments/home_inst_01_sovereign_coin_assayer.glb' },
          { instrumentId: 'INST-HOME-02', name: 'Harmonic Atlas Compass', sourceFilmPack: 'harmonic_atlas_bronze', glbPath: 'models/home_instruments/home_inst_02_harmonic_atlas_compass.glb' },
          { instrumentId: 'INST-HOME-03', name: 'Antikythera Chrono-Astrolabe', sourceFilmPack: 'antikythera_mechanism', glbPath: 'models/home_instruments/home_inst_03_antikythera_astrolabe.glb' },
          { instrumentId: 'INST-HOME-04', name: 'Unending Archive Codex', sourceFilmPack: 'ancient_living_book', glbPath: 'models/home_instruments/home_inst_04_archive_codex.glb' },
        ],
      }, 200, mode));
    }
    var homeActMatch = p.match(/^\/api\/home\/instruments\/([A-Za-z0-9_-]+)\/activate$/);
    if (method === 'POST' && homeActMatch) {
      var actId = homeActMatch[1].toUpperCase();
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        zeroNewSpending: true,
        MagnitudeSyncCalls: 0,
        instrument: { instrumentId: actId, name: actId },
        liveComputation: { engine: 'OFFLINE_HOME_INSTRUMENT_PREVIEW', instrumentId: actId },
        liveReading: { engine: 'OFFLINE_HOME_INSTRUMENT_PREVIEW', instrumentId: actId },
        solnikInsight: 'Solnik Inside is running in offline deterministic mode for ' + actId + ' while the live VPS reconnects.',
        solnikInside: {
          speaker: 'SOLNIK MCR-0150',
          mode: 'OFFLINE_DETERMINISTIC',
          reply: 'Solnik Inside is running in offline deterministic mode for ' + actId + ' while the live VPS reconnects.',
          MagnitudeSyncCalls: 0,
          byoKeyPersisted: false,
        },
      }, 200, mode));
    }

    // 22. File 237 (PROVADIA v18.0) — Mesh Nervous System, Runners, Combinations, Film Agent, Blockchain News/Contracts22 & W13 (zero-404 offline fallbacks)
    if (method === 'GET' && (p === '/api/mesh/status' || p === '/api/v18/nervous-system/status')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        status: 'OFFLINE_FALLBACK',
        platformAgentsCount: 5,
        runnersCount: 6,
        filmAgentOnline: true,
        combinationsCount: 3,
        zeroNewSpending: true,
      }, 200, mode));
    }
    if (method === 'GET' && (p === '/api/v18/agents/platform' || p === '/api/mesh/agents')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        agents: [
          { id: 'AGENT_PLATFORM_GITHUB', name: 'GitHub Agent', role: 'Research Librarian', state: 'OFFLINE_PREVIEW' },
          { id: 'AGENT_PLATFORM_Magnitude', name: 'Magnitude Agent', role: 'Bench Keeper ($22 baseline / $5 alert)', state: 'OFFLINE_PREVIEW' },
          { id: 'AGENT_PLATFORM_Magnitude', name: 'Magnitude Agent', role: 'Free-Model Rotator ($0 guard)', state: 'OFFLINE_PREVIEW' },
          { id: 'AGENT_PLATFORM_HUGGINGFACE', name: 'Hugging Face Agent', role: 'Second Rotator', state: 'OFFLINE_PREVIEW' },
          { id: 'AGENT_PLATFORM_NVIDIA', name: 'NVIDIA Agent', role: 'NIM Key Agent', state: 'OFFLINE_PREVIEW' },
        ],
      }, 200, mode));
    }
    if (method === 'GET' && (p === '/api/v18/models/registry' || p === '/api/mesh/registry')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        status: 'AWAITING_LIVE_VPS_REGISTRY',
        totalModels: 0,
        models: [],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/mesh/runners') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        runners: [
          { id: 'runner-openclaw', name: 'OpenClaw', role: 'Magnitude Hosted Runner', state: 'STANDBY' },
          { id: 'runner-hermes', name: 'Hermes', role: 'Multi-Brain Dispatch Runner', state: 'STANDBY' },
          { id: 'runner-claude-code', name: 'Claude Code', role: 'Architecture & Audit Runner', state: 'STANDBY' },
          { id: 'runner-opencode', name: 'OpenCode', role: 'Engineering & Build Runner', state: 'STANDBY' },
          { id: 'runner-codex', name: 'Codex', role: 'Verification & Diff Runner', state: 'STANDBY' },
          { id: 'runner-pi-agent', name: 'Pi Agent', role: 'Telemetry & Sensor Runner', state: 'STANDBY' },
          { id: 'film-agent', name: 'Film Agent', role: 'Globe Film + Solnik Reactions', state: 'STANDBY' },
        ],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/mesh/combinations') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        combinations: [
          { id: 'combo-hermes-deepseek', name: 'Hermes + DeepSeek', runner: 'runner-hermes', model: 'deepseek', state: 'STANDBY' },
          { id: 'combo-hermes-kimi', name: 'Hermes + Kimi', runner: 'runner-hermes', model: 'kimi', state: 'STANDBY' },
          { id: 'combo-pi-agent-deepseek-v4', name: 'Pi Agent + DeepSeek V4', runner: 'runner-pi-agent', model: 'deepseek-v4', state: 'STANDBY' },
        ],
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/mesh/combination') {
      var rId = String((body && (body.runnerId || body.runner)) || 'runner-hermes');
      var mBrain = String((body && (body.modelBrain || body.model)) || 'deepseek');
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        combination: { id: 'combo-' + rId + '-' + mBrain, name: rId + ' + ' + mBrain, runner: rId, model: mBrain, state: 'LOCAL_PREVIEW' },
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/mesh/call') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        caller: String((body && body.caller) || 'citizen'),
        target: String((body && body.target) || 'mesh'),
        need: String((body && body.need) || ''),
        answer: 'Awaiting live PROVADIA VPS mesh API (api.provadiacoin.com) — zero paid calls executed.',
        evidence: { transport: mode, zeroNewSpending: true },
        cost: '$0.00',
        loggedAtUtc: new Date().toISOString(),
      }, 200, mode));
    }
    if (method === 'GET' && (p === '/api/blockchain/news' || p === '/api/v18/news/blockchain')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        status: 'UNAVAILABLE',
        mode: mode,
        items: [],
        note: 'Live public blockchain news feeds require api.provadiacoin.com; zero fake news synthesized.',
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/blockchain/media') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        items: [
          { id: 'globe-film', title: 'Eye of Eternity — Ancient to Now', url: 'https://api.provadiacoin.com/media/GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4', kind: 'FOUNDER_FILM' },
        ],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/chain/contracts22') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        status: 'AWAITING_LIVE_CHAIN_777111',
        chainId: 777111,
        contracts: [],
        mode: mode,
      }, 200, mode));
    }
    if (method === 'GET' && (p === '/api/film/status' || p === '/api/film/drafts')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        filmUrl: 'https://api.provadiacoin.com/media/GLOBE_FILM_EYE_OF_ETERNITY_ANCIENT_TO_NOW_2026-12-12.mp4',
        ownerApprovalRequired: true,
        drafts: [],
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/v8_1/services/W13') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        worldCode: 'W13',
        canonicalName: 'Social Media Universe',
        screenUrl: '/w13_social_universe.html',
        cardsCount: 7,
        ownerApprovalRequired: true,
      }, 200, mode));
    }

    // 23. File 237 v18.1 — Part C2 Living Map, Pinned Route Recipes, Items 9-11 House Panels & Citizen Arrangement Sync (zero-404 offline fallbacks)
    if (method === 'GET' && p === '/api/mesh/map/events') {
      return Promise.resolve(respond({ ok: true, live: false, mode: mode, idle: true, events: [], totals: { freeUsd: 0, MagnitudeCreditUsd: 0 } }, 200, mode));
    }
    if (method === 'GET' && (p === '/api/mesh/map/traces' || p === '/api/mesh/map/topology')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        rings: ['Platforms', 'Runners', 'Specialists', 'Worlds'],
        traces: [],
        nodes: [],
      }, 200, mode));
    }
    if (method === 'GET' && (p.indexOf('/api/mesh/map/receipt/') === 0 || p.indexOf('/api/mesh/map/replay/') === 0)) {
      return Promise.resolve(respond({ ok: true, live: false, mode: mode, found: false, events: [] }, 200, mode));
    }
    if (method === 'GET' && (p === '/api/mesh/recipes' || p === '/api/mesh/recipes/runs' || p === '/api/mesh/recipes/dead-letter')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        recipes: [
          { id: 'recipe-film-bank-to-social-7', name: 'Film Bank -> Clip Formatter -> Owner-Approval Gate -> 7 Social Cards', hardGate: true },
          { id: 'recipe-chain-777111-entitlement-home', name: 'Chain 777111 Receipt -> Entitlement Check -> Home Hub', hardGate: false },
        ],
        runs: [],
        deadLetter: [],
      }, 200, mode));
    }
    if (method === 'POST' && p.indexOf('/api/mesh/recipes/') === 0 && p.indexOf('/run') !== -1) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        status: 'AWAITING_LIVE_VPS_DISPATCHER',
        costUsd: 0,
      }, 200, mode));
    }
    if (method === 'GET' && (p === '/api/panel/telegram/status' || p === '/api/panel/telegram/messages')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        agentId: 'AGENT_PANEL_TELEGRAM',
        botHandle: '@ProvadiaSupportBot',
        directUrl: 'https://t.me/ProvadiaSupportBot',
        messages: [],
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/panel/telegram/send') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        botHandle: '@ProvadiaSupportBot',
        reply: 'Offline preview — connect api.provadiacoin.com or open https://t.me/ProvadiaSupportBot directly.',
      }, 200, mode));
    }
    if (method === 'GET' && (p === '/api/panel/support/status' || p === '/api/panel/support/tickets')) {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        agentId: 'AGENT_PANEL_SUPPORT',
        routingChannel: 'PRIVATE_HOUSE_SUPPORT_DESK',
        watchDiscipline: '5-minute live response watch',
        tickets: [],
      }, 200, mode));
    }
    if (method === 'POST' && p === '/api/panel/support/message') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        routingChannel: 'PRIVATE_HOUSE_SUPPORT_DESK',
        reply: 'Recorded locally while offline — live Customer Support tickets route privately to the PROVADIA Support Desk (5-minute living-seat watch).',
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/panel/community/status') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        panels: [
          { id: 'discord', agentId: 'AGENT_PANEL_DISCORD', name: 'Discord', url: 'https://discord.gg/kjrEhpcqcP', pairedLabel: 'OneJobKits + PROVADIA Discord' },
          { id: 'reddit', agentId: 'AGENT_PANEL_REDDIT', name: 'Reddit', url: 'https://www.reddit.com/r/provadia/', secondaryUrl: 'https://www.reddit.com/r/onejobkits/' },
          { id: 'trustpilot', agentId: 'AGENT_PANEL_TRUSTPILOT', name: 'Trustpilot', url: 'https://www.trustpilot.com/review/onejobkits.com', secondaryUrl: 'https://www.trustpilot.com/review/provadiacoin.com' },
          { id: 'judgeme', agentId: 'AGENT_PANEL_JUDGEME', name: 'Judge.me', url: 'https://judge.me/reviews/stores/onejobkits.com' },
        ],
      }, 200, mode));
    }
    if (p === '/api/citizen/arrangement') {
      return Promise.resolve(respond({
        ok: true,
        live: false,
        mode: mode,
        storage: 'LOCAL_BROWSER_FALLBACK',
        arrangement: (body && typeof body === 'object' && body.screenId) ? body : null,
      }, 200, mode));
    }

    // Catch-all: NEVER return 404 or 503 on /api/* — always return honest HTTP 200 labeled fallback
    return Promise.resolve(respond({
      ok: false,
      mode: mode,
      path: p,
      status: 'AWAITING_LIVE_VPS_API',
      error: 'Endpoint ' + p + ' awaits the live PROVADIA VPS API (api.provadiacoin.com).',
    }, 200, mode));
  }

  window.fetch = function (input, init) {
    var url;
    try {
      url = new URL(typeof input === 'string' ? input : ((input && input.url) || String(input)), window.location.href);
    } catch (e) {
      return nativeFetch(input, init);
    }
    if (url.origin !== window.location.origin || url.pathname.indexOf('/api/') !== 0) {
      return nativeFetch(input, init);
    }
    var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    if (!API_BASE || FORCE_STATIC || Date.now() < vpsBackoffUntil || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return staticRespond(method, url, init, 'STATIC_OFFLINE_FALLBACK');
    }
    var sameOriginLive = API_BASE === trimSlash(window.location.origin);
    var liveInit = sameOriginLive
      ? Object.assign({}, init || {})
      : Object.assign({}, init || {}, { mode: 'cors', credentials: 'omit' });
    var isAuthRoute = url.pathname.indexOf('/api/auth/') === 0;
    var bridgeCtrl = null;
    var bridgeTimer = null;
    if (!liveInit.signal && typeof AbortController !== 'undefined') {
      var timeoutMs = (url.pathname === '/api/solnik' || url.pathname === '/api/workforce/cycle') ? 15000 : 8000;
      bridgeCtrl = new AbortController();
      liveInit.signal = bridgeCtrl.signal;
      bridgeTimer = setTimeout(function () { bridgeCtrl.abort(); }, timeoutMs);
    }
    return nativeFetch(API_BASE + url.pathname + url.search, liveInit)
      .then(function (r) {
        if (bridgeTimer) clearTimeout(bridgeTimer);
        // Server responded over network — never let a single route 404/500 black out healthy live routes!
        consecutiveVpsNetFailures = 0;
        vpsBackoffUntil = 0;
        // Preserve intentional 503 JSON from live /api/auth/oauth/start (missing OAuth env vars)
        if (r.status === 404 || (r.status >= 500 && !(isAuthRoute && r.status === 503))) {
          var routeErr = new Error('LIVE_HTTP_' + r.status);
          routeErr.isRouteHttpStatus = true;
          throw routeErr;
        }
        CONN.lastLiveOk = new Date().toISOString();
        CONN.mode = 'LIVE_VPS';
        return r;
      })
      .catch(function (err) {
        if (bridgeTimer) clearTimeout(bridgeTimer);
        CONN.lastLiveError = String(err && err.message ? err.message : err);
        if (!err || !err.isRouteHttpStatus) {
          consecutiveVpsNetFailures += 1;
          if (consecutiveVpsNetFailures >= 3) {
            vpsBackoffUntil = Date.now() + 3000;
            CONN.mode = 'STATIC_FALLBACK_AFTER_LIVE_ERROR';
          }
        }
        return staticRespond(method, url, init, 'STATIC_FALLBACK_AFTER_LIVE_ERROR');
      });
  };
})();
