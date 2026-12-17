/**
 * PROVADIA v49.0.0 — 29-World Digital City Walk-In Alien Hologram Workstations (W01-W29)
 * =======================================================================================
 * Equips every world page (W01-W29, w13, w15, mint) with a Walk-In 20-Blade Volumetric
 * Hologram Workstation launcher tied to the world's Pavilion specialty + 1-tap switching
 * across all 60 blades and 2-Rail Coin/777111 city-asset vs 4-Rail software enforcement.
 */

import { getWorldPavilionSpec, getSuiteById, ALL_60_BLADES } from './trilogy_registry_v49.mjs';
import { openCrownTrilogyOverlay } from './crown_trilogy_showcase_v49.mjs';
import { openCheckout4RailV49Modal } from '../../js/provadia_checkout_4rail_v49.mjs';

function detectWorldCode() {
  if (typeof window === 'undefined') return 'W01';
  const p = (window.location?.pathname || '').toLowerCase();
  const m = p.match(/\/?(w\d{2})_/);
  if (m) return m[1].toUpperCase();
  if (p.includes('w13')) return 'W13';
  if (p.includes('w15')) return 'W15';
  if (p.includes('mint')) return 'W01';
  return 'W01';
}

export function mountWorldTrilogyPedestal(worldCodeOverride = null) {
  if (typeof document === 'undefined' || document.getElementById('v49-world-trilogy-pedestal')) return null;

  const worldCode = worldCodeOverride || detectWorldCode();
  const spec = getWorldPavilionSpec(worldCode);
  const suite = getSuiteById(spec.primarySuiteId);

  const dock = document.createElement('aside');
  dock.id = 'v49-world-trilogy-pedestal';
  dock.setAttribute('data-world-code', worldCode);
  dock.style.cssText = [
    'position:fixed;right:14px;bottom:14px;z-index:57;',
    'width:min(380px,calc(100vw - 28px));padding:12px;border-radius:14px;',
    'background:rgba(7,11,20,0.94);border:1px solid rgba(245,200,91,0.55);',
    'box-shadow:0 18px 48px rgba(0,0,0,0.85);font-family:Segoe UI,system-ui,sans-serif;color:#eef6ff;',
    'display:flex;flex-direction:column;gap:8px;',
  ].join('');

  const featuredHtml = spec.featuredBlades.map((bid) => {
    const b = ALL_60_BLADES.find((x) => x.id === bid);
    return b
      ? `<button type="button" data-open-blade="${b.id}" style="padding:4px 8px;border-radius:7px;border:1px solid rgba(0,229,255,0.45);background:rgba(0,229,255,0.12);color:#aef7ff;font-size:10px;font-weight:700;cursor:pointer;">${b.id}: ${b.name.slice(0, 26)}</button>`
      : '';
  }).join('');

  dock.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
      <div style="font-size:10px;font-weight:800;letter-spacing:0.1em;color:#f5c85b;">${worldCode} // 20-BLADE HOLOGRAM WORKSTATION</div>
      <span style="font-size:9.5px;color:#5ceab8;font-weight:700;">v49.0.0 LIVE</span>
    </div>
    <div style="font-size:11.5px;font-weight:700;color:#ffffff;">${spec.pavilion}</div>
    <div style="display:flex;flex-wrap:wrap;gap:5px;">${featuredHtml}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      <button type="button" id="v49-wp-open-suite" style="flex:1;min-height:32px;padding:4px 9px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.18);color:#ffe7a3;font-size:10.5px;font-weight:800;cursor:pointer;">
        Open ${suite.shortLabel} (All 60 Blades)
      </button>
      <button type="button" id="v49-wp-city-deed" style="min-height:32px;padding:4px 9px;border-radius:8px;border:1px solid #5ceab8;background:rgba(92,234,184,0.14);color:#b8ffe5;font-size:10px;font-weight:700;cursor:pointer;">
        ${worldCode} Land Deed (Coin/777111)
      </button>
    </div>
  `;

  document.body.appendChild(dock);

  dock.querySelectorAll('[data-open-blade]').forEach((btn) => {
    btn.onclick = () => {
      const crown = openCrownTrilogyOverlay(spec.primarySuiteId);
      crown?.openBlade(btn.getAttribute('data-open-blade'));
    };
  });
  document.getElementById('v49-wp-open-suite').onclick = () => openCrownTrilogyOverlay(spec.primarySuiteId);
  document.getElementById('v49-wp-city-deed').onclick = () => openCheckout4RailV49Modal({
    id: `${worldCode}_PARCEL_DEED`,
    title: `${worldCode} Sovereign District Parcel & Hologram Slot`,
    kind: 'virtual_island',
    usdPrice: 1490,
  });

  if (typeof window !== 'undefined') window.PROVADIA_WORLD_PEDESTAL_V49 = { worldCode, spec };
  return dock;
}

if (typeof document !== 'undefined') {
  const pathLow = (window.location?.pathname || '').toLowerCase();
  if (/\/(w\d{2}_|w13_social_universe|w15_agents|mint)/.test(pathLow)) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountWorldTrilogyPedestal());
    else mountWorldTrilogyPedestal();
  }
}
