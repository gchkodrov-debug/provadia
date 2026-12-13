/**
 * PROVADIA — WA03 THE LIVING MINT (v2.1.0-rc1 · FILE 270)
 * UNIFIED CITY BUS & SANCTUARY COIN HANDOFF
 * ============================================================================
 * Pure ES Module · Zero External Dependencies · Offline-First + Live VPS Sync.
 *
 * Bridges struck CONCEPT coins & live Mint strike events across:
 *   1. BroadcastChannel ('provadia_wa03_city_bus_v20') — instant cross-tab live pulse
 *   2. localStorage + 'storage' event — cross-session persistence (Home Hub Pedestal)
 *   3. VPS REST API (/api/mint/strike-event, /api/mint/city-bus, /api/mint/home-coins)
 *
 * Exports:
 *   - CITY_BUS_CHANNEL_NAME
 *   - CITY_BUS_EVENTS_STORAGE_KEY
 *   - HOME_COINS_STORAGE_KEY
 *   - createWa03CityBus(opts)
 *   - mountHomeCoinPedestal(opts)
 *   - mountAureliaMintReceiver(opts)
 */

export const CITY_BUS_CHANNEL_NAME = 'provadia_wa03_city_bus_v20';
export const CITY_BUS_EVENTS_STORAGE_KEY = 'provadia_wa03_city_bus_events_v20';
export const HOME_COINS_STORAGE_KEY = 'provadia_wa03_home_coins_v20';

function resolveApiBase(explicit) {
  if (explicit) return String(explicit).replace(/\/+$/, '');
  if (typeof window === 'undefined') return '';
  if (window.location.protocol === 'file:') return '';
  const p = new URLSearchParams(window.location.search).get('api');
  if (p) return p.replace(/\/+$/, '');
  return window.location.hostname === 'provadiacoin.com' ? 'https://api.provadiacoin.com' : '';
}

function getActiveCitizenId(explicit) {
  if (explicit) return String(explicit);
  try {
    return window.localStorage.getItem('provadia_citizen_id') || 'citizen_elena';
  } catch (_) {
    return 'citizen_elena';
  }
}

function readJsonStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch (_) {
    return fallback;
  }
}

function writeJsonStorage(key, val) {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch (_) {}
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeStrikeEvent(input = {}, defaultCitizenId = 'citizen_elena') {
  const now = new Date().toISOString();
  const coinName = String(input.coinName || input.name || 'PROVADIA Concept Coin').slice(0, 80);
  const symbol = String(input.symbol || input.ticker || 'PRVC').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'PRVC';
  const eventId = String(input.eventId || input.strikeId || `WA03-STRIKE-${Date.now().toString(36).toUpperCase()}`);
  return {
    eventId,
    type: 'WA03_COIN_STRUCK',
    worldCode: 'WA03',
    citizenId: String(input.citizenId || defaultCitizenId),
    coinName,
    symbol,
    markText: String(input.markText || `P · PROVADIA · ${symbol}`).slice(0, 80),
    watermark: 'CONCEPT — NOT LIVE MINTED',
    liveMinted: false,
    purchaseEnabled: false,
    chainId: 777111,
    supply: String(input.supply || '1,000,000'),
    birthRecordHash: String(input.birthRecordHash || input.sha256 || `SHA256-CONCEPT-${eventId}`),
    birthRecordUrl: String(input.birthRecordUrl || '/mint'),
    struckAtUtc: String(input.struckAtUtc || now),
    sourceScreen: String(input.sourceScreen || 'wa03_living_mint'),
  };
}

export function createWa03CityBus({
  apiBase = '',
  citizenId = '',
  screenId = 'city',
  enableNetwork = true,
} = {}) {
  const resolvedApi = resolveApiBase(apiBase);
  const resolvedCitizen = getActiveCitizenId(citizenId);
  const listeners = new Set();
  let channel = null;

  function emitLocal(evt) {
    listeners.forEach((fn) => {
      try {
        fn(evt);
      } catch (_) {}
    });
  }

  function getRecentEvents() {
    const arr = readJsonStorage(CITY_BUS_EVENTS_STORAGE_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function getHomeCoins() {
    const arr = readJsonStorage(HOME_COINS_STORAGE_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveHomeCoin(rawRecord) {
    const evt = normalizeStrikeEvent(rawRecord, resolvedCitizen);
    const coins = getHomeCoins().filter((c) => c.eventId !== evt.eventId);
    coins.unshift(evt);
    if (coins.length > 32) coins.length = 32;
    writeJsonStorage(HOME_COINS_STORAGE_KEY, coins);
    return evt;
  }

  function appendBusEvent(evt) {
    const events = getRecentEvents().filter((e) => e.eventId !== evt.eventId);
    events.unshift(evt);
    if (events.length > 64) events.length = 64;
    writeJsonStorage(CITY_BUS_EVENTS_STORAGE_KEY, events);
  }

  async function publishStrikeEvent(rawRecord) {
    const evt = saveHomeCoin(rawRecord);
    appendBusEvent(evt);

    // 1. BroadcastChannel instant propagation
    if (channel) {
      try {
        channel.postMessage(evt);
      } catch (_) {}
    }

    // 2. Local in-tab subscribers
    emitLocal(evt);

    // 3. Non-blocking VPS /api/mint/strike-event sync (never breaks offline mode)
    let serverSynced = false;
    if (enableNetwork && resolvedApi) {
      try {
        const res = await fetch(`${resolvedApi}/api/mint/strike-event`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(evt),
        });
        serverSynced = Boolean(res && res.ok);
      } catch (_) {
        serverSynced = false;
      }
    }

    return { ok: true, event: evt, serverSynced };
  }

  async function syncFromServer() {
    if (!enableNetwork || !resolvedApi) {
      return { ok: false, offline: true, events: getRecentEvents(), homeCoins: getHomeCoins() };
    }
    try {
      const [busRes, coinsRes] = await Promise.all([
        fetch(`${resolvedApi}/api/mint/city-bus?limit=20`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch(`${resolvedApi}/api/mint/home-coins?citizenId=${encodeURIComponent(resolvedCitizen)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      if (busRes && Array.isArray(busRes.events) && busRes.events.length) {
        const merged = [...busRes.events.map((e) => normalizeStrikeEvent(e, resolvedCitizen)), ...getRecentEvents()];
        const dedup = [];
        const seen = new Set();
        for (const e of merged) {
          if (!seen.has(e.eventId)) {
            seen.add(e.eventId);
            dedup.push(e);
          }
        }
        writeJsonStorage(CITY_BUS_EVENTS_STORAGE_KEY, dedup.slice(0, 64));
      }
      if (coinsRes && Array.isArray(coinsRes.coins) && coinsRes.coins.length) {
        const mergedCoins = [...coinsRes.coins.map((c) => normalizeStrikeEvent(c, resolvedCitizen)), ...getHomeCoins()];
        const dedupC = [];
        const seenC = new Set();
        for (const c of mergedCoins) {
          if (!seenC.has(c.eventId)) {
            seenC.add(c.eventId);
            dedupC.push(c);
          }
        }
        writeJsonStorage(HOME_COINS_STORAGE_KEY, dedupC.slice(0, 32));
      }
      return { ok: true, offline: false, events: getRecentEvents(), homeCoins: getHomeCoins() };
    } catch (_) {
      return { ok: false, offline: true, events: getRecentEvents(), homeCoins: getHomeCoins() };
    }
  }

  // Subscribe to BroadcastChannel + cross-tab localStorage 'storage' events
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      channel = new BroadcastChannel(CITY_BUS_CHANNEL_NAME);
      channel.onmessage = (msg) => {
        if (!msg || !msg.data || msg.data.type !== 'WA03_COIN_STRUCK') return;
        const evt = saveHomeCoin(msg.data);
        appendBusEvent(evt);
        emitLocal(evt);
      };
    } catch (_) {}
  }

  const onStorage = (ev) => {
    if (!ev || (ev.key !== CITY_BUS_EVENTS_STORAGE_KEY && ev.key !== HOME_COINS_STORAGE_KEY)) return;
    const latest = getRecentEvents()[0];
    if (latest) emitLocal(latest);
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', onStorage);
  }

  const api = {
    channelName: CITY_BUS_CHANNEL_NAME,
    screenId,
    citizenId: resolvedCitizen,
    publishStrikeEvent,
    subscribe: (fn) => {
      if (typeof fn === 'function') listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getRecentEvents,
    getHomeCoins,
    saveHomeCoin,
    syncFromServer,
    close: () => {
      listeners.clear();
      if (channel) {
        try { channel.close(); } catch (_) {}
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', onStorage);
      }
    },
    getAuditState: () => ({
      channelName: CITY_BUS_CHANNEL_NAME,
      screenId,
      citizenId: resolvedCitizen,
      recentEventsCount: getRecentEvents().length,
      homeCoinsCount: getHomeCoins().length,
      latestEvent: getRecentEvents()[0] || null,
    }),
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_WA03_CITY_BUS = api;
  }
  return api;
}

/**
 * Mounts the Struck Coin Sanctuary Pedestal + Live Mint Strike Pulse on my_home.html
 */
export function mountHomeCoinPedestal({
  apiBase = '',
  citizenId = '',
} = {}) {
  if (typeof document === 'undefined') return null;
  const bus = createWa03CityBus({ apiBase, citizenId, screenId: 'my_home' });

  const existing = document.getElementById('wa03-home-coin-pedestal');
  if (existing) existing.remove();

  const host = document.createElement('aside');
  host.id = 'wa03-home-coin-pedestal';
  host.setAttribute('aria-label', 'WA03 Living Mint Struck Coin Sanctuary Pedestal');
  host.style.cssText = [
    'position:fixed',
    'left:14px',
    'bottom:72px',
    'z-index:45',
    'max-width:300px',
    'padding:10px 12px',
    'border-radius:12px',
    'background:linear-gradient(155deg,rgba(12,20,34,0.92),rgba(6,11,20,0.94))',
    'border:1px solid rgba(232,196,116,0.52)',
    'box-shadow:0 12px 30px rgba(0,0,0,0.55)',
    'color:#eef6ff',
    'font-family:system-ui,-apple-system,Segoe UI,sans-serif',
    'font-size:11.5px',
    'transition:box-shadow 0.3s ease,border-color 0.3s ease',
  ].join(';');

  function renderPedestal(pulseEvt = null) {
    const coins = bus.getHomeCoins();
    const top = coins[0] || null;
    host.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
        <strong style="color:#f8dea0;font-size:11px;letter-spacing:0.06em;">WA03 COIN PEDESTAL</strong>
        <a href="/mint" style="color:#54ecff;font-size:10.5px;font-weight:700;text-decoration:none;border:1px solid rgba(84,236,255,0.4);padding:2px 7px;border-radius:999px;">Visit Living Mint</a>
      </div>
      ${top ? `
        <div style="padding:7px 8px;border-radius:8px;background:rgba(46,32,10,0.45);border:1px solid rgba(232,196,116,0.38);">
          <div style="font-weight:800;color:#fff1c2;">${esc(top.coinName)} (${esc(top.symbol)})</div>
          <div style="font-size:10px;color:#fde68a;margin-top:2px;">${esc(top.watermark)} · ${coins.length} on pedestal</div>
          <div style="font-size:9.5px;color:#9db6d1;margin-top:2px;word-break:break-all;">Seal: ${esc(top.birthRecordHash.slice(0, 26))}</div>
        </div>
      ` : `
        <div style="font-size:10.5px;color:#a8c4de;line-height:1.4;">
          Sanctuary pedestal ready. Strike a Concept Coin at <a href="/mint" style="color:#f8dea0;">The Living Mint (WA03)</a> and it arrives here automatically.
        </div>
      `}
      ${pulseEvt ? `<div style="margin-top:6px;font-size:10px;color:#54ecff;font-weight:700;">LIVE STRIKE PULSE: ${esc(pulseEvt.coinName)} (${esc(pulseEvt.symbol)}) received!</div>` : ''}
    `;
    if (pulseEvt) {
      host.style.borderColor = '#54ecff';
      host.style.boxShadow = '0 0 28px rgba(84,236,255,0.55)';
      setTimeout(() => {
        host.style.borderColor = 'rgba(232,196,116,0.52)';
        host.style.boxShadow = '0 12px 30px rgba(0,0,0,0.55)';
      }, 2800);
    }
  }

  document.body.appendChild(host);
  renderPedestal();
  bus.subscribe((evt) => renderPedestal(evt));
  bus.syncFromServer().then(() => renderPedestal());

  return { bus, element: host, refresh: () => renderPedestal() };
}

/**
 * Mounts the Eye of Eternity Live Mint Strike Receiver on w13_social_universe.html
 */
export function mountAureliaMintReceiver({
  apiBase = '',
  citizenId = '',
  onStrike = null,
} = {}) {
  if (typeof document === 'undefined') return null;
  const bus = createWa03CityBus({ apiBase, citizenId, screenId: 'w13_aurelia' });

  const existing = document.getElementById('wa03-aurelia-mint-receiver');
  if (existing) existing.remove();

  const pill = document.createElement('div');
  pill.id = 'wa03-aurelia-mint-receiver';
  pill.style.cssText = [
    'position:fixed',
    'right:14px',
    'bottom:68px',
    'z-index:42',
    'max-width:310px',
    'padding:8px 12px',
    'border-radius:10px',
    'background:rgba(5,14,28,0.90)',
    'border:1px solid rgba(232,196,116,0.45)',
    'color:#eef6ff',
    'font-family:system-ui,-apple-system,Segoe UI,sans-serif',
    'font-size:11px',
    'box-shadow:0 10px 26px rgba(0,0,0,0.5)',
  ].join(';');

  function renderReceiver(evt = null) {
    const latest = evt || bus.getRecentEvents()[0] || null;
    pill.innerHTML = latest
      ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
           <strong style="color:#f8dea0;">EYE OF ETERNITY · MINT PULSE</strong>
           <a href="/mint" style="color:#54ecff;font-size:10px;text-decoration:none;">/mint</a>
         </div>
         <div style="margin-top:3px;color:#d6f3ff;">Received WA03 Strike: <strong>${esc(latest.coinName)} (${esc(latest.symbol)})</strong></div>
         <div style="font-size:9.5px;color:#fde68a;">${esc(latest.watermark)}</div>`
      : `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
           <strong style="color:#f8dea0;">WA03 MINT RECEIVER</strong>
           <a href="/mint" style="color:#54ecff;font-size:10px;text-decoration:none;font-weight:700;">Open /mint</a>
         </div>
         <div style="margin-top:2px;color:#9db6d1;font-size:10px;">Listening on City Bus for Living Mint strikes.</div>`;
    if (evt) {
      pill.style.borderColor = '#54ecff';
      pill.style.boxShadow = '0 0 24px rgba(84,236,255,0.55)';
      setTimeout(() => {
        pill.style.borderColor = 'rgba(232,196,116,0.45)';
        pill.style.boxShadow = '0 10px 26px rgba(0,0,0,0.5)';
      }, 2800);
      if (typeof onStrike === 'function') onStrike(evt);
    }
  }

  document.body.appendChild(pill);
  renderReceiver();
  bus.subscribe((evt) => renderReceiver(evt));
  bus.syncFromServer().then(() => renderReceiver());

  return { bus, element: pill, refresh: () => renderReceiver() };
}
