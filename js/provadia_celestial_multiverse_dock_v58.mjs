/**
 * PROVADIA v58.0.0 — MAIN-WORLD RING CELESTIAL ARCHIPELAGO & MULTIVERSE DOCK
 * =========================================================================
 * Connects every canonical world (W01-W29) & /archipelago/ directly in <= 2 clicks
 * to AM-01..AM-07 Ancient Machine-Islands, CP-01..CP-11 Celestial Planets (incl. CP-10),
 * 177 Earth 3D Cities, 108 Sanctuaries, CC0 Museums & 3-Mode Walk-In Castles.
 * Zero interference on State 1 /?stay=city&enter=1.
 */
import { livingSynapseBus } from '../src/living_synapse_bus.mjs';

export function mountCelestialMultiverseDockV58() {
  if (typeof document === 'undefined') return null;
  // Never add floating pill onto front landing page / or ?stay=city&enter=1 where 2-State Hub governs UI
  const p = window.location?.pathname || '/';
  if (p === '/' || p === '/index.html') return null;
  if (document.getElementById('provadia-multiverse-dock-v58')) return window.PROVADIA_MULTIVERSE_DOCK_V58;

  const pill = document.createElement('div');
  pill.id = 'provadia-multiverse-dock-v58';
  pill.style.cssText = 'position:fixed;left:12px;bottom:14px;z-index:48;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 10px;border-radius:12px;background:rgba(5,9,18,0.9);border:1px solid rgba(245,200,91,0.52);backdrop-filter:blur(12px);max-width:calc(100vw - 24px);';
  pill.innerHTML = `
    <span style="font-size:10px;color:#5ceab8;font-weight:800;letter-spacing:0.08em;">CELESTIAL RING (v58)</span>
    <a href="/islands/" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #f5c85b;background:#070b14;color:#f5c85b;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">7 MACHINES</a>
    <a href="/planets/cp10_live_observatory.html" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #00e5ff;background:#070b14;color:#00e5ff;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">CP-10 TELESCOPE</a>
    <a href="/earth_cities/" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #f5c85b;background:#070b14;color:#f5c85b;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">177 EARTH</a>
    <a href="/sanctuaries/" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #5ceab8;background:#070b14;color:#5ceab8;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">108 SANCTUARIES</a>
    <a href="/walkin_estates/" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #00e5ff;background:#070b14;color:#00e5ff;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">3-MODE CASTLES</a>
    <a href="/embassy_row/" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #f5c85b;background:#070b14;color:#f5c85b;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">EE-01..05 EMBASSY</a>
    <a href="/orbital_hangar/" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #00e5ff;background:#070b14;color:#00e5ff;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">ORBIT-01</a>
    <a href="/abyss_trident/" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #5ceab8;background:#070b14;color:#5ceab8;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">ABYSS-01</a>
    <a href="/grand_prix/" style="height:28px;padding:0 8px;border-radius:7px;border:1px solid #f5c85b;background:#070b14;color:#f5c85b;font-size:10px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">GP-01</a>
  `;
  document.body.appendChild(pill);

  window.PROVADIA_MULTIVERSE_DOCK_V58 = {
    version: '58.0.0-live',
    uldcCount: () => livingSynapseBus.getLedger(5).length,
  };
  return window.PROVADIA_MULTIVERSE_DOCK_V58;
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => mountCelestialMultiverseDockV58());
  } else {
    mountCelestialMultiverseDockV58();
  }
}
