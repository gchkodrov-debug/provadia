/* PROVADIA PROVADIA_SITE_DEPLOY_PROVADIACOIN_v11_0_0_rc1 - live-or-static API bridge (generated). */
(function provadiaApiBridgeMain() {
  'use strict';
  var CFG = window.__PROVADIA_SITE_CONFIG__ || {};
  var AWAIT = 'AWAITING LIVE NODE';
  var LS_API = 'provadia.apiBase';
  var LS_STATE = 'provadia.staticCitizenState.v11';
  var nativeFetch = window.fetch.bind(window);
  var memState = {};
  var staticCache = {};

  function isAllowedApiBase(u) {
    try {
      var p = new URL(u);
      if (p.protocol === 'https:') return true;
      if (p.protocol === 'http:' && (p.hostname === 'localhost' || p.hostname === '127.0.0.1')) return true;
    } catch (e) { /* invalid */ }
    return false;
  }
  function trimSlash(u) { return String(u).replace(/\/+$/, ''); }
  function resolveApiBase() {
    var q = null;
    try { q = new URLSearchParams(window.location.search).get('api'); } catch (e) { q = null; }
    try {
      if (q === 'off' || q === 'static') { window.localStorage.removeItem(LS_API); return null; }
      if (q && isAllowedApiBase(q)) { window.localStorage.setItem(LS_API, trimSlash(q)); return trimSlash(q); }
      var saved = window.localStorage.getItem(LS_API);
      if (saved && isAllowedApiBase(saved)) return trimSlash(saved);
    } catch (e2) {
      if (q && isAllowedApiBase(q)) return trimSlash(q);
    }
    if (CFG.defaultApiBase && isAllowedApiBase(CFG.defaultApiBase)) return trimSlash(CFG.defaultApiBase);
    return null;
  }

  var API_BASE = resolveApiBase();
  var CONN = window.PROVADIA_CONNECTION = {
    apiBase: API_BASE,
    mode: API_BASE ? 'LIVE_VPS_CONFIGURED' : 'STATIC_OFFLINE_FALLBACK',
    lastLiveOk: null,
    lastLiveError: null,
    bundleId: CFG.bundleId || null,
  };
  document.documentElement.setAttribute('data-provadia-api', API_BASE ? 'live' : 'static');

  // Used by the patched index.html instead of Number(x).toLocaleString(), so a
  // missing live value renders as "AWAITING LIVE NODE" instead of "NaN".
  window.__provadiaFmtLive = function (v) {
    var n = Number(v);
    if (v === null || v === undefined || v === '' || !isFinite(n)) return AWAIT;
    return n.toLocaleString();
  };

  function respond(obj, status, mode) {
    return new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Provadia-Transport': mode },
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

  // ---- per-browser citizen state (static mode only) ----
  function loadAll() {
    try { return JSON.parse(window.localStorage.getItem(LS_STATE) || '{}') || {}; } catch (e) { return memState; }
  }
  function saveAll(all) {
    memState = all;
    try { window.localStorage.setItem(LS_STATE, JSON.stringify(all)); } catch (e) { /* private mode */ }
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
      persistence: 'THIS_BROWSER_ONLY (static offline mode - not synced to the PROVADIA server)',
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

  function offlineChainSnapshot(mode) {
    return {
      mode: mode,
      note: 'No live PROVADIA node is connected. Open the site with ?api=https://<your-vps> to show real blocks.',
      latestBlockNumber: AWAIT,
      deployedContractsCount: AWAIT,
      mainnetLaunchGateOpen: false,
      metrics: {
        nativeSupplyPrv: AWAIT, totalFeesCollectedPrv: AWAIT, operationalEventsCount: AWAIT,
        narrativeEventsCount: AWAIT, depinNodesCount: AWAIT,
        elenaBalancePrv: AWAIT, marcusBalancePrv: AWAIT, treasuryBalancePrv: AWAIT,
      },
      rpcEndpoints: { primary: AWAIT, redundantProxy47: null },
      blocks: [],
      recentTxs: [],
    };
  }

  function staticRespond(method, url, init, mode) {
    var p = url.pathname.replace(/\/+$/, '');
    var q = url.searchParams;
    var body = parseBody(init);
    var all = loadAll();
    var c;

    // Read-only static datasets (also reachable live on the VPS).
    var datasets = { '/api/towns29': 'towns29', '/api/quests290': 'quests290', '/api/workforce': 'workforce', '/api/institutions': 'institutions', '/api/services51': 'services51' };
    if (method === 'GET' && datasets[p]) {
      return loadStatic(datasets[p]).then(function (d) {
        return d ? respond(d, 200, mode) : respond({ ok: false, mode: mode, error: 'Static dataset missing: ' + datasets[p] }, 404, mode);
      });
    }

    if (method === 'GET' && p === '/api/citizen') {
      c = getCitizen(all, q.get('citizenId')); saveAll(all);
      return Promise.resolve(respond(c, 200, mode));
    }
    if (method === 'GET' && p === '/api/living-heart') {
      return Promise.resolve(respond({ state: 'QUIET', mode: mode }, 200, mode));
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
      return Promise.resolve(respond({ ok: true, mode: mode, citizen: c }, 200, mode));
    }
    if (method === 'POST' && p === '/api/citizen/quest/complete') {
      c = getCitizen(all, body.citizenId);
      var dup = c.completedQuests.indexOf(body.questId) !== -1;
      if (!dup && body.questId) {
        c.completedQuests.push(body.questId);
        if (body.souvenirItem) c.souvenirs.push(body.souvenirItem);
      }
      saveAll(all);
      return Promise.resolve(respond({ ok: true, mode: mode, deduplicated: dup, citizen: c }, 200, mode));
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
      return Promise.resolve(respond({ stale: true, mode: mode, portBoards: {}, note: 'Port boards are published by the live VPS worker.' }, 200, mode));
    }
    var instMatch = p.match(/^\/api\/institution\/([A-Za-z0-9_]+)\/service$/);
    if (method === 'GET' && instMatch) {
      var code = instMatch[1].toUpperCase();
      return loadStatic('institutions').then(function (d) {
        var list = (d && d.institutions29) || [];
        var rec = null;
        for (var i = 0; i < list.length; i += 1) if (list[i].code === code) rec = list[i];
        return respond({ ok: Boolean(rec), mode: mode, institution: rec, liveServiceOutput: AWAIT, note: rec ? 'Directory record shown. The live service runs on the PROVADIA VPS.' : 'Unknown institution ' + code }, rec ? 200 : 404, mode);
      });
    }
    if (method === 'POST' && p === '/api/solnik') {
      c = getCitizen(all, body.citizenId); saveAll(all);
      return Promise.resolve(respond({
        mode: 'RESIDENT_OFFLINE_SOLNIK_AWAITING_VAULT_KEY',
        transport: mode,
        response: '[SOLNIK - resident offline mode]\nNo live PROVADIA VPS is connected, so I cannot reason over live data right now.\n'
          + 'What I can see in this browser: ' + c.displayName + ' is in ' + c.currentCityId + ', '
          + c.travelHistory.length + ' trip(s) taken, ' + c.completedQuests.length + ' optional quest(s) completed.\n'
          + 'Connect the live VPS with ?api=https://<your-vps> to talk to the full SOLNIK.',
      }, 200, mode));
    }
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
      return Promise.resolve(respond({
        ok: false, mode: mode, action: body.action || null,
        error: 'On-chain actions need the live PROVADIA testnet node (VPS). Nothing was executed.',
        vrfRequestId: AWAIT, randomWordHex: AWAIT, upkeepExecutionCount: AWAIT, blockNumber: AWAIT, upkeepTxHash: AWAIT,
      }, 200, mode));
    }
    if (method === 'GET' && p === '/api/chain/deeplink') {
      var slug = q.get('slug') || '';
      return Promise.resolve(respond({
        mode: mode, slug: slug, deepLinkUri: AWAIT, title: slug || AWAIT, testPricePrv: AWAIT,
        securitySim: { verdict: AWAIT, riskScore: AWAIT },
      }, 200, mode));
    }
    return Promise.resolve(respond({ ok: false, mode: mode, path: p, error: 'This endpoint needs the live PROVADIA VPS API.' }, 503, mode));
  }

  window.fetch = function (input, init) {
    var url;
    try {
      url = new URL(typeof input === 'string' ? input : ((input && input.url) || String(input)), window.location.href);
    } catch (e) {
      return nativeFetch(input, init);
    }
    if (url.origin !== window.location.origin || url.pathname.indexOf('/api/') !== 0) return nativeFetch(input, init);
    var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    if (!API_BASE) return staticRespond(method, url, init, 'STATIC_OFFLINE_FALLBACK');
    var liveInit = Object.assign({}, init || {}, { mode: 'cors', credentials: 'omit' });
    return nativeFetch(API_BASE + url.pathname + url.search, liveInit)
      .then(function (r) {
        if (r.status >= 500 || r.status === 404) throw new Error('LIVE_HTTP_' + r.status);
        CONN.lastLiveOk = new Date().toISOString();
        CONN.mode = 'LIVE_VPS';
        return r;
      })
      .catch(function (err) {
        CONN.lastLiveError = String(err && err.message ? err.message : err);
        CONN.mode = 'STATIC_FALLBACK_AFTER_LIVE_ERROR';
        return staticRespond(method, url, init, 'STATIC_FALLBACK_AFTER_LIVE_ERROR');
      });
  };
})();
