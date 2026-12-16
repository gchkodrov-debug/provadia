/**
 * PROVADIA v45.0.0 — 23 LIVING VIDEO SKINS MODULE (File 305 Part 12 · Register 123 Row 36)
 * Author: @products-skins (Squad 2)
 *
 * Maps:
 *   - Skins 01..22 -> 22 canonical Chain 777111 smart contracts (imported from CONTRACTS_22_CATALOG, zero drift)
 *   - Skin 23      -> Real PROVADIA Coin (Solana Token-2022 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump + Chain 777111 Native PRV)
 *   - Each skin paired with dedicated Mesh Agent #201..#223
 *
 * Fences:
 *   - 100% READ-ONLY on-chain telemetry (NEVER signs/broadcasts txs, NEVER touches Founder wallet)
 *   - Honest UNAVAILABLE label when RPC/API unreachable (NEVER false zero!)
 *   - Muted autoplay + IntersectionObserver pause + prefers-reduced-motion poster fallback
 *   - Zero external CDN dependencies · Pure UTF-8 without BOM
 */

import {
  CONTRACTS_22_CATALOG,
  getActiveRpcUrl,
  getApiBase,
} from '/js/provadia_blockchain_core_v18.mjs';

export const LIVING_SKINS_VERSION = '45.0.0';
export const SOLANA_PROVADIA_MINT = '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump';
export const SOLANA_PROVADIA_POOL = '2fvtfwCco71J8XePws7yREZ3569U2GxU4FYHE2H8oxDY';

const AGENT_TITLES_23 = Object.freeze([
  'PRV Mint Steward', 'Council Ratifier', 'DePIN Relay Warden', 'Oracle Attestor',
  'Event Spine Courier', 'Chronicle Weaver', 'VRF Entropy Arbiter', 'Clockwork Keeper',
  'Notary Archivist', 'Escrow Sentinel', 'Atomic Swap Broker', 'Merchant Till Steward',
  'Stream Flow Warden', 'Token Forge Warden', 'AMM Pool Custodian', 'Staking Shield Warden',
  'Citizen Name Keeper', 'Deed Vault Archivist', 'W29 Scam Shield Guard', 'Eternity Reserve Keeper',
  'Harbor Bridge Warden', 'Voice Trinity Steward', 'Sovereign Coin Herald',
]);

function pad2(n) {
  return String(n).padStart(2, '0');
}

function escHtml(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shortAddr(addr) {
  const s = String(addr || '');
  if (s.length <= 16) return s;
  return `${s.slice(0, 8)}…${s.slice(-6)}`;
}

export const LIVING_SKINS_23_CATALOG = Object.freeze([
  ...CONTRACTS_22_CATALOG.map((c, idx) => {
    const num = idx + 1;
    const id2 = pad2(num);
    return Object.freeze({
      index: num,
      skinId: `SKIN_${id2}`,
      kind: 'CHAIN_777111_CONTRACT',
      key: c.key,
      label: c.label,
      phase: c.phase,
      world: c.world,
      address: c.address,
      role: c.role,
      metricLabel: c.metricLabel,
      agentNumber: 200 + num,
      agentId: `AGT-${200 + num}`,
      agentTitle: AGENT_TITLES_23[idx] || `Mesh Steward #${200 + num}`,
      videoSrc: `/assets/living_skins_v45/skin_${id2}.mp4`,
      posterSrc: `/assets/living_skins_v45/skin_${id2}.webp`,
      explorerHref: `/explorer.html#address-${c.address}`,
      walletHref: '/wallet.html',
    });
  }),
  Object.freeze({
    index: 23,
    skinId: 'SKIN_23',
    kind: 'SOLANA_AND_NATIVE_COIN',
    key: 'ProvadiaRealCoin',
    label: 'PROVADIA Coin (Solana Token-2022 & Native PRV)',
    phase: 'Sovereign Dual-Rail Coin',
    world: 'W20 Exchange & Coin Hall',
    address: SOLANA_PROVADIA_MINT,
    poolAddress: SOLANA_PROVADIA_POOL,
    role: 'Canonical Solana Mainnet PROVADIA Token-2022 mint (strictly separated from Chain 777111 Native PRV). Read-only live telemetry.',
    metricLabel: 'Solana Spot / Pool',
    agentNumber: 223,
    agentId: 'AGT-223',
    agentTitle: AGENT_TITLES_23[22],
    videoSrc: '/assets/living_skins_v45/skin_23.mp4',
    posterSrc: '/assets/living_skins_v45/skin_23.webp',
    explorerHref: `/coin.html`,
    walletHref: '/wallet.html',
  }),
]);

async function rpcCallReadOnly(rpcUrl, method, params = [], timeoutMs = 4500) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      signal: ctrl ? ctrl.signal : undefined,
    });
    if (!res.ok) return { ok: false, error: `HTTP_${res.status}` };
    const data = await res.json();
    if (!data || data.error || data.result === undefined || data.result === null) {
      return { ok: false, error: data?.error?.message || 'EMPTY_RPC_RESULT' };
    }
    return { ok: true, result: data.result };
  } catch (err) {
    return { ok: false, error: err?.name === 'AbortError' ? 'RPC_TIMEOUT' : 'RPC_UNREACHABLE' };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchSkinTelemetry(skin) {
  if (skin.kind === 'SOLANA_AND_NATIVE_COIN') {
    const apiBase = getApiBase();
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
    try {
      const res = await fetch(`${apiBase}/api/coin/solana`, { signal: ctrl ? ctrl.signal : undefined });
      if (!res.ok) return { status: 'UNAVAILABLE', text: 'UNAVAILABLE (Coin API offline)', verified: false };
      const j = await res.json();
      const usd = j?.priceUsd ?? j?.price_usd ?? j?.data?.priceUsd;
      const liq = j?.liquidityUsd ?? j?.liquidity_usd ?? j?.data?.liquidityUsd;
      if (usd == null || Number.isNaN(Number(usd))) {
        return { status: 'UNAVAILABLE', text: 'UNAVAILABLE (No live quote)', verified: false };
      }
      const liqStr = liq != null && !Number.isNaN(Number(liq)) ? ` · Pool $${Number(liq).toFixed(0)}` : '';
      return {
        status: 'LIVE',
        text: `$${Number(usd).toFixed(8)}${liqStr}`,
        verified: true,
        fetchedAtUtc: new Date().toISOString(),
      };
    } catch (_) {
      return { status: 'UNAVAILABLE', text: 'UNAVAILABLE (Network unreachable)', verified: false };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const rpcUrl = getActiveRpcUrl();
  const [blockRes, codeRes] = await Promise.all([
    rpcCallReadOnly(rpcUrl, 'eth_blockNumber', []),
    rpcCallReadOnly(rpcUrl, 'eth_getCode', [skin.address, 'latest']),
  ]);
  if (!blockRes.ok || !codeRes.ok) {
    return { status: 'UNAVAILABLE', text: 'UNAVAILABLE (Chain 777111 RPC offline)', verified: false };
  }
  const blockHex = String(blockRes.result || '');
  const codeHex = String(codeRes.result || '');
  const blockNum = /^0x[0-9a-f]+$/i.test(blockHex) ? parseInt(blockHex, 16) : null;
  const hasBytecode = codeHex.startsWith('0x') && codeHex.length > 4;
  if (blockNum === null) {
    return { status: 'UNAVAILABLE', text: 'UNAVAILABLE (Invalid block hex)', verified: false };
  }
  return {
    status: hasBytecode ? 'LIVE_VERIFIED' : 'UNAVAILABLE',
    text: hasBytecode
      ? `Block #${blockNum} · Bytecode ${Math.floor((codeHex.length - 2) / 2)} B`
      : `UNAVAILABLE (No bytecode at Block #${blockNum})`,
    verified: hasBytecode,
    blockNumber: blockNum,
    fetchedAtUtc: new Date().toISOString(),
  };
}

function injectLivingSkinsStyles() {
  if (typeof document === 'undefined' || document.getElementById('prv-living-skins-v45-css')) return;
  const st = document.createElement('style');
  st.id = 'prv-living-skins-v45-css';
  st.textContent = `
    .lsk45-wrap { width: 100%; box-sizing: border-box; margin: 18px 0; padding: 14px; border-radius: 14px; background: rgba(7, 15, 28, 0.92); border: 1px solid rgba(226, 188, 107, 0.36); color: #eaf4ff; font-family: system-ui, -apple-system, sans-serif; }
    .lsk45-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
    .lsk45-title { margin: 0; font-size: 15px; letter-spacing: 0.08em; text-transform: uppercase; color: #f8dea0; }
    .lsk45-sub { font-size: 12px; color: #9bc0d9; }
    .lsk45-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 265px), 1fr)); gap: 12px; }
    .lsk45-card { display: flex; flex-direction: column; border-radius: 12px; overflow: hidden; background: rgba(5, 11, 22, 0.96); border: 1px solid rgba(84, 236, 255, 0.24); }
    .lsk45-card.is-coin { border-color: rgba(240, 201, 117, 0.65); }
    .lsk45-media { position: relative; aspect-ratio: 16 / 9; background: #030710; overflow: hidden; }
    .lsk45-media video { width: 100%; height: 100%; object-fit: cover; display: block; }
    .lsk45-badge-row { position: absolute; top: 6px; left: 6px; right: 6px; display: flex; justify-content: space-between; gap: 4px; pointer-events: none; }
    .lsk45-pill { font-size: 9.5px; font-weight: 800; letter-spacing: 0.06em; padding: 2px 7px; border-radius: 999px; background: rgba(4, 10, 20, 0.86); border: 1px solid rgba(240, 201, 117, 0.55); color: #f8dea0; }
    .lsk45-pill.is-agent { border-color: rgba(84, 236, 255, 0.55); color: #7ef2ff; }
    .lsk45-tele { position: absolute; bottom: 6px; left: 6px; right: 6px; font-family: ui-monospace, Consolas, monospace; font-size: 10px; padding: 3px 7px; border-radius: 6px; background: rgba(4, 10, 20, 0.86); border: 1px solid rgba(92, 234, 184, 0.35); color: #5ceab8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .lsk45-tele.is-unavail { border-color: rgba(255, 190, 92, 0.55); color: #ffbe5c; }
    .lsk45-body { padding: 10px 11px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .lsk45-name { font-size: 13px; font-weight: 800; color: #f8dea0; line-height: 1.25; }
    .lsk45-meta { font-size: 11px; color: #9bc0d9; word-break: break-all; }
    .lsk45-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 6px; }
    .lsk45-btn { flex: 1 1 110px; min-height: 44px; padding: 6px 9px; border-radius: 8px; border: 1px solid rgba(84, 236, 255, 0.45); background: rgba(10, 22, 38, 0.94); color: #eaf6ff; font-size: 11px; font-weight: 700; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; text-align: center; box-sizing: border-box; }
    .lsk45-btn.is-gold { border-color: rgba(240, 201, 117, 0.65); color: #f8dea0; }
    .lsk45-btn:hover { background: rgba(24, 48, 76, 0.96); }
    .lsk45-drawer { position: fixed; inset: 0; z-index: 12000; display: none; align-items: center; justify-content: center; padding: 16px; background: rgba(2, 6, 14, 0.78); backdrop-filter: blur(8px); }
    .lsk45-drawer.is-open { display: flex; }
    .lsk45-drawer-card { width: min(560px, 100%); max-height: 88vh; overflow-y: auto; border-radius: 14px; padding: 18px; background: #071120; border: 1.5px solid rgba(240, 201, 117, 0.65); color: #eef6ff; }
    .lsk45-kv { font-size: 12.5px; margin: 7px 0; color: #cfe2f7; word-break: break-all; }
    .lsk45-kv strong { color: #54ecff; }
    @media (max-width: 480px) { .lsk45-wrap { padding: 10px; } }
  `;
  document.head.appendChild(st);
}

export function mountLivingSkins23V45(hostEl, options = {}) {
  if (!hostEl) return null;
  injectLivingSkinsStyles();

  const reducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const telemetryBySkin = new Map();
  const subset = Array.isArray(options.indices) && options.indices.length
    ? LIVING_SKINS_23_CATALOG.filter((s) => options.indices.includes(s.index))
    : LIVING_SKINS_23_CATALOG;

  hostEl.innerHTML = `
    <section class="lsk45-wrap" data-living-skins-version="${LIVING_SKINS_VERSION}" aria-label="PROVADIA 23 Living Video Skins">
      <div class="lsk45-head">
        <div>
          <h2 class="lsk45-title">23 Living Video Skins · 22 Chain 777111 Contracts + PROVADIA Coin</h2>
          <div class="lsk45-sub">Paired 1:1 with Mesh Agents #201–#223 · Read-Only On-Chain Telemetry (UNAVAILABLE when RPC unreachable · Zero Custody)</div>
        </div>
        <button type="button" class="lsk45-btn is-gold" style="flex:0 0 auto;min-height:44px;" data-lsk45-refresh>Refresh Live Telemetry</button>
      </div>
      <div class="lsk45-grid" data-lsk45-grid>
        ${subset.map((s) => `
          <article class="lsk45-card ${s.index === 23 ? 'is-coin' : ''}" data-skin-index="${s.index}" data-skin-id="${s.skinId}">
            <div class="lsk45-media">
              <video src="${s.videoSrc}" poster="${s.posterSrc}" muted playsinline loop preload="none" aria-label="${escHtml(s.label)} Living Skin"></video>
              <div class="lsk45-badge-row">
                <span class="lsk45-pill">${s.skinId} · ${escHtml(s.world)}</span>
                <span class="lsk45-pill is-agent">${s.agentId}</span>
              </div>
              <div class="lsk45-tele is-unavail" data-lsk45-tele="${s.index}">Checking live telemetry…</div>
            </div>
            <div class="lsk45-body">
              <div class="lsk45-name">${escHtml(s.label)}</div>
              <div class="lsk45-meta"><strong>Addr:</strong> <code>${escHtml(shortAddr(s.address))}</code> · <strong>Agent:</strong> #${s.agentNumber} ${escHtml(s.agentTitle)}</div>
              <div class="lsk45-actions">
                <button type="button" class="lsk45-btn" data-lsk45-inspect="${s.index}">Inspect Contract</button>
                <button type="button" class="lsk45-btn is-gold" data-lsk45-wallet="${s.index}">Open Wallet Door</button>
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    </section>
  `;

  let drawer = document.getElementById('prv-living-skins-v45-drawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'prv-living-skins-v45-drawer';
    drawer.className = 'lsk45-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.innerHTML = '<div class="lsk45-drawer-card" data-lsk45-drawer-body></div>';
    drawer.addEventListener('click', (ev) => {
      if (ev.target === drawer) drawer.classList.remove('is-open');
    });
    document.body.appendChild(drawer);
  }

  function openInspectDrawer(index) {
    const skin = LIVING_SKINS_23_CATALOG.find((s) => s.index === Number(index));
    if (!skin) return null;
    const tele = telemetryBySkin.get(skin.index) || { status: 'UNAVAILABLE', text: 'UNAVAILABLE (Not yet queried)' };
    const body = drawer.querySelector('[data-lsk45-drawer-body]');
    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
        <strong style="color:#f8dea0;font-size:15px;">${skin.skinId} · ${escHtml(skin.label)}</strong>
        <button type="button" class="lsk45-btn" style="flex:0 0 auto;min-height:44px;" data-lsk45-close>Close</button>
      </div>
      <div class="lsk45-kv"><strong>Network Kind:</strong> ${escHtml(skin.kind)}</div>
      <div class="lsk45-kv"><strong>Canonical Address:</strong> <code>${escHtml(skin.address)}</code></div>
      ${skin.poolAddress ? `<div class="lsk45-kv"><strong>Verified Pool (PROVADIA/SOL):</strong> <code>${escHtml(skin.poolAddress)}</code></div>` : ''}
      <div class="lsk45-kv"><strong>Dedicated Mesh Agent:</strong> #${skin.agentNumber} (${escHtml(skin.agentId)} · ${escHtml(skin.agentTitle)})</div>
      <div class="lsk45-kv"><strong>World / Phase:</strong> ${escHtml(skin.world)} · ${escHtml(skin.phase)}</div>
      <div class="lsk45-kv"><strong>Role:</strong> ${escHtml(skin.role)}</div>
      <div class="lsk45-kv"><strong>Live On-Chain Telemetry:</strong> <span style="color:${tele.verified ? '#5ceab8' : '#ffbe5c'};">${escHtml(tele.text)}</span></div>
      <div class="lsk45-actions" style="margin-top:12px;">
        <a class="lsk45-btn" href="${escHtml(skin.explorerHref)}">Open Explorer / Coin Page →</a>
        <a class="lsk45-btn is-gold" href="${escHtml(skin.walletHref)}">Open Wallet Door →</a>
      </div>
    `;
    body.querySelector('[data-lsk45-close]')?.addEventListener('click', () => drawer.classList.remove('is-open'));
    drawer.classList.add('is-open');
    return skin;
  }

  function openWalletDoor(index) {
    const skin = LIVING_SKINS_23_CATALOG.find((s) => s.index === Number(index));
    if (typeof options.onOpenWallet === 'function') {
      options.onOpenWallet(skin);
      return;
    }
    if (typeof window !== 'undefined' && window.PROVADIA_INVEST_DOOR && typeof window.PROVADIA_INVEST_DOOR.open === 'function') {
      window.PROVADIA_INVEST_DOOR.open();
      return;
    }
    window.location.href = (skin && skin.walletHref) || '/wallet.html';
  }

  hostEl.querySelectorAll('[data-lsk45-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => openInspectDrawer(btn.getAttribute('data-lsk45-inspect')));
  });
  hostEl.querySelectorAll('[data-lsk45-wallet]').forEach((btn) => {
    btn.addEventListener('click', () => openWalletDoor(btn.getAttribute('data-lsk45-wallet')));
  });

  async function refreshTelemetry() {
    const results = await Promise.all(subset.map(async (skin) => {
      const tele = await fetchSkinTelemetry(skin);
      telemetryBySkin.set(skin.index, tele);
      const el = hostEl.querySelector(`[data-lsk45-tele="${skin.index}"]`);
      if (el) {
        el.textContent = tele.text;
        el.classList.toggle('is-unavail', !tele.verified);
      }
      return { index: skin.index, skinId: skin.skinId, ...tele };
    }));
    return results;
  }

  hostEl.querySelector('[data-lsk45-refresh]')?.addEventListener('click', () => { refreshTelemetry(); });

  // IntersectionObserver keeps video decoding lean on GT 730 / mobile and honors prefers-reduced-motion
  if (!reducedMotion && typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const vid = entry.target;
        if (entry.isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      }
    }, { threshold: 0.2 });
    hostEl.querySelectorAll('video').forEach((v) => io.observe(v));
  }

  refreshTelemetry();

  const api = {
    version: LIVING_SKINS_VERSION,
    count: LIVING_SKINS_23_CATALOG.length,
    listSkins: () => LIVING_SKINS_23_CATALOG,
    inspectSkin: (idx) => openInspectDrawer(idx),
    refreshTelemetry,
    getState: () => ({
      version: LIVING_SKINS_VERSION,
      mountedCount: subset.length,
      reducedMotion,
      telemetryCount: telemetryBySkin.size,
      unavailableCount: Array.from(telemetryBySkin.values()).filter((t) => !t.verified).length,
    }),
  };
  if (typeof window !== 'undefined') window.PROVADIA_LIVING_SKINS_V45 = api;
  return api;
}

export const mountProvadia23LivingSkins = mountLivingSkins23V45;
export const mount23LivingSkins = mountLivingSkins23V45;
export const init = mountLivingSkins23V45;
export default mountLivingSkins23V45;

// Auto-mount if a host element is already present with [data-provadia-23-skins-host] or #provadia-23-living-skins-host
function autoMountLivingSkins23() {
  if (typeof document === 'undefined') return;
  const host = document.querySelector('[data-provadia-23-skins-host], #provadia-23-living-skins-host');
  if (host && !host.dataset.lsk45Mounted) {
    host.dataset.lsk45Mounted = '1';
    const screen = host.getAttribute('data-screen') || '';
    const opts = screen === 'coin' ? { indices: [23, 1, 14, 15, 21] } : {};
    mountLivingSkins23V45(host, opts);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMountLivingSkins23, { once: true });
  } else {
    autoMountLivingSkins23();
  }
}
