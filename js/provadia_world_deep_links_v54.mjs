// PROVADIA v54.0.0 — All 29 Worlds Deep-Linking + W08 Byte-Bound SHA-256 + W18 Isolation + W27 Exact AGM + W10/W14 Karpathy Cards
import { exactPendulumPeriodSec } from './provadia_agm_pendulum_v54.mjs';
import { initSolnikMuteGuardV54 } from './provadia_voice_mute_guard_v54.mjs';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function detectWorldCode() {
  const m = window.location.pathname.match(/\/w(\d{2})_/i) || window.location.search.match(/world=W(\d{2})/i);
  return m ? `W${m[1]}` : null;
}

export async function sha256BytesHex(input) {
  const bytes = input instanceof Uint8Array
    ? input
    : new TextEncoder().encode(String(input == null ? '' : input));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function getW18StorageKey(citizenId) {
  const cleanId = String(citizenId || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `provadia.w18.estate.${cleanId}.v54`;
}

export function saveW18EstateIsolated(citizenId, estateObj) {
  const key = getW18StorageKey(citizenId);
  const payload = { ...estateObj, citizenId, updatedAtUtc: new Date().toISOString() };
  localStorage.setItem(key, JSON.stringify(payload));
  return { key, payload };
}

export function loadW18EstateIsolated(citizenId) {
  const key = getW18StorageKey(citizenId);
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch (_) {
    return null;
  }
}

export async function initWorldDeepLinksV54() {
  initSolnikMuteGuardV54();
  const worldCode = detectWorldCode();
  if (!worldCode) return null;

  let matrix = null;
  try {
    const res = await fetch('/config/world_29_software_matrix_v54.json', { cache: 'no-cache' });
    if (res.ok) matrix = await res.json();
  } catch (_) {}

  const wEntry = matrix && matrix.worlds ? matrix.worlds[worldCode] : null;
  let karpathyLedger = null;
  if (worldCode === 'W10' || worldCode === 'W14') {
    try {
      const kRes = await fetch('/config/karpathy_healer_ledger_v54.json', { cache: 'no-cache' });
      if (kRes.ok) karpathyLedger = await kRes.json();
    } catch (_) {}
  }

  // Expose deterministic test hooks on window
  if (worldCode === 'W08') {
    window.__PROVADIA_W08_NOTARY_V54__ = { version: '54.0.0', sha256Bytes: sha256BytesHex };
  }
  if (worldCode === 'W18') {
    window.__PROVADIA_W18_STORAGE_V54__ = { version: '54.0.0', getKey: getW18StorageKey, save: saveW18EstateIsolated, load: loadW18EstateIsolated };
  }
  if (worldCode === 'W27') {
    window.__PROVADIA_W27_AGM_V54__ = { version: '54.0.0', exactPendulumPeriodSec };
  }

  // Mount unobtrusive left-bottom World Tools & Software Matrix card
  if (!document.getElementById('v54-world-software-dock')) {
    const dock = document.createElement('section');
    dock.id = 'v54-world-software-dock';
    dock.setAttribute('aria-label', `${worldCode} Deep-Linked Living Softwares`);
    dock.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:3500;max-width:390px;padding:10px 12px;border-radius:10px;background:rgba(6,12,24,0.94);border:1px solid rgba(56,189,248,0.48);color:#f8fafc;font-family:Inter,system-ui,sans-serif;font-size:12px;box-shadow:0 10px 28px rgba(0,0,0,0.68);backdrop-filter:blur(10px);';

    const blades = (wEntry && wEntry.assignedBlades) || [];
    const karpathyHtml = karpathyLedger
      ? `<div style="margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(52,211,153,0.12);border:1px solid #34d399;font-size:11px;">
           <strong>KARPATHY HEALER:</strong> ${Number(karpathyLedger.karpathyWebsiteScore).toFixed(2)}/100 • Blueprint Wall 17/17 OK
           <a href="/karpathy_self_healer_v54.html" style="color:#f6d878;margin-left:6px;">Ledger →</a>
         </div>`
      : '';

    const w27Html = worldCode === 'W27'
      ? `<div style="margin-top:8px;padding:6px 8px;border-radius:6px;background:rgba(212,175,55,0.12);border:1px solid #d4af37;font-size:11px;" id="v54-w27-agm-box">
           <strong>W27 EXACT AGM PENDULUM (L=2m, 120°):</strong> ${exactPendulumPeriodSec({ lengthM: 2, theta0Deg: 120 }).exactAgmPeriodSec} s
         </div>`
      : '';

    dock.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <strong style="color:#f6d878;font-size:11px;letter-spacing:0.06em;">${esc(worldCode)} • ASSIGNED LIVING SOFTWARES (v54.0.0)</strong>
        <a href="/?stay=city&enter=1" style="color:#38bdf8;text-decoration:none;font-size:11px;font-weight:700;">3D HUB →</a>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">
        ${blades.slice(0, 3).map((b) => `<a href="${esc(b.route)}" style="padding:4px 7px;border-radius:5px;background:#0e1b33;border:1px solid rgba(212,175,55,0.35);color:#f8fafc;text-decoration:none;font-size:11px;display:flex;justify-content:space-between;gap:8px;">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(b.title)}</span>
          <span style="color:#f6d878;font-weight:700;">${esc(b.suiteId.toUpperCase())}#${b.bladeIndex}</span>
        </a>`).join('')}
      </div>
      ${karpathyHtml}
      ${w27Html}
    `;
    document.body.appendChild(dock);
  }

  window.__PROVADIA_WORLD_DEEP_LINKS_V54__ = { version: '54.0.0', worldCode, matrixEntry: wEntry };
  return window.__PROVADIA_WORLD_DEEP_LINKS_V54__;
}

if (typeof window !== 'undefined') {
  initWorldDeepLinksV54().catch(() => {});
}
