/**
 * PROVADIA v58.0.0 — DOCTOR STRANGE BALCONY & COURTYARD MULTIVERSE PORTALS
 * ========================================================================
 * Model Plate 06: 3 spinning 24k-gold geometric mandala ring portals mounted additively
 * on the front terrace/courtyard of WA13 (/my_home.html), Orbital Apartments,
 * WA26 Villas/Castles (/walkin_estates/), and Private Archipelago Islands (/archipelago/).
 * Zero Hard 3D Freeze violations · Emits PortalTransit & WorldBookmark ULDC v1.0 capsules.
 */

import { livingSynapseBus, verifyUniversalLivingDataCapsule } from './living_synapse_bus.mjs';

export const MULTIVERSE_PORTAL_CATEGORIES = Object.freeze([
  { id: 'EARTH_177', label: '177 Earth 3D Cities & Great Wall', route: '/earth_cities/', defaultCountry: 'BG', color: '#f5c85b', previewKind: 'EARTH_CITY' },
  { id: 'SANCTUARIES_108', label: '108 Wildlife, Coral & Botanical Islands', route: '/sanctuaries/', defaultCountry: 'ZS-001', color: '#5ceab8', previewKind: 'SANCTUARY' },
  { id: 'WALKIN_CASTLES', label: '3-Mode Walk-In Villas & Royal Castles', route: '/walkin_estates/', defaultCountry: 'CASTLE-01', color: '#00e5ff', previewKind: 'CASTLE_WALKIN' },
  { id: 'MUSEUMS_CC0', label: 'Smithsonian & NOAA CC0 3D Wonders', route: '/museums/', defaultCountry: 'CMA-01', color: '#ffd27e', previewKind: 'MUSEUM' },
  { id: 'ANCIENT_MACHINES', label: '7 Living Ancient Machine-Islands (AM-01..07)', route: '/islands/', defaultCountry: 'AM-01', color: '#f5c85b', previewKind: 'MACHINE' },
  { id: 'CELESTIAL_PLANETS', label: 'CP-10 Space Observatory & 11 Planets', route: '/planets/cp10_live_observatory.html', defaultCountry: 'CP-10', color: '#38bdf8', previewKind: 'PLANET' },
  { id: 'ORBIT01_HANGAR', label: 'ORBIT-01 CC0 Shuttle & Star-Cruisers', route: '/orbital_hangar/', defaultCountry: 'OV-103', color: '#00e5ff', previewKind: 'PLANET' },
  { id: 'ABYSS01_SUBMARINE', label: 'ABYSS-01 Submarine & Trident Palace', route: '/abyss_trident/', defaultCountry: 'ABYSS-01', color: '#5ceab8', previewKind: 'SANCTUARY' },
  { id: 'GP01_SEA01_CITIES', label: 'GP-01 31° Grand Prix & SEA-01 Sea-Cities', route: '/grand_prix/', defaultCountry: 'GP-01', color: '#f5c85b', previewKind: 'EARTH_CITY' },
]);

function drawMandalaPreviewCanvas(canvas, slotIdx, category, phaseOffset) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let t = phaseOffset || 0;
  let stop = false;
  function frame() {
    if (stop || !canvas.isConnected) return;
    t += 0.025;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(cx, cy) - 10;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 6, 0, Math.PI * 2);
    ctx.clip();

    // Destination live preview background inside the portal iris
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    if (slotIdx === 0) {
      bg.addColorStop(0, '#102442');
      bg.addColorStop(0.55, '#d98a4e');
      bg.addColorStop(1, '#091624');
    } else if (slotIdx === 1) {
      bg.addColorStop(0, '#092f40');
      bg.addColorStop(0.5, '#17878f');
      bg.addColorStop(1, '#043c4d');
    } else {
      bg.addColorStop(0, '#1b1428');
      bg.addColorStop(0.55, '#6b4b22');
      bg.addColorStop(1, '#090d18');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Stylized silhouette per portal destination
    ctx.fillStyle = 'rgba(255, 224, 150, 0.78)';
    if (slotIdx === 0) {
      for (let i = 0; i < 6; i++) {
        const bw = 12 + (i % 3) * 6;
        const bh = 38 + ((i * 19) % 38);
        ctx.fillRect(cx - 56 + i * 20, cy + 36 - bh, bw, bh);
      }
    } else if (slotIdx === 1) {
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 28, Math.PI, 0);
      ctx.strokeStyle = '#5ceab8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.fillRect(0, cy + 8, w, h / 2);
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy + 38);
      ctx.lineTo(cx, cy - 12);
      ctx.lineTo(cx + 40, cy + 38);
      ctx.closePath();
      ctx.strokeStyle = '#f5c85b';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    // Spinning 24k Gold Geometric Mandala Runes
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t);
    ctx.strokeStyle = '#f5c85b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, r - 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Octagon rune geometry
    ctx.rotate(-t * 1.6);
    ctx.strokeStyle = 'rgba(255, 225, 130, 0.85)';
    ctx.lineWidth = 1.4;
    for (let s = 0; s < 2; s++) {
      ctx.strokeRect(-(r - 12) * 0.64, -(r - 12) * 0.64, (r - 12) * 1.28, (r - 12) * 1.28);
      ctx.rotate(Math.PI / 4);
    }
    ctx.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return () => { stop = true; };
}

export function mountDoctorStrangeBalconyPortals(opts = {}) {
  if (typeof document === 'undefined') return null;
  if (document.getElementById('provadia-balcony-portals-v58')) return window.PROVADIA_BALCONY_PORTALS_V58;

  const sourceWorld = opts.sourceWorld || 'WA13_HOME';
  const targetHost = opts.hostEl || document.body;

  const dock = document.createElement('section');
  dock.id = 'provadia-balcony-portals-v58';
  dock.setAttribute('aria-label', 'Three Spinning Doctor Strange Balcony Portals');
  dock.style.cssText = [
    'position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:44;',
    'display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:18px;',
    'background:rgba(5,9,18,0.88);border:1px solid rgba(245,200,91,0.55);',
    'backdrop-filter:blur(14px);box-shadow:0 18px 48px rgba(0,0,0,0.72);',
    'max-width:calc(100vw - 24px);overflow-x:auto;',
  ].join('');

  const slots = [
    MULTIVERSE_PORTAL_CATEGORIES[0],
    MULTIVERSE_PORTAL_CATEGORIES[1],
    MULTIVERSE_PORTAL_CATEGORIES[2],
  ];

  const cleanups = [];
  const headerPill = document.createElement('div');
  headerPill.style.cssText = 'display:flex;flex-direction:column;gap:4px;min-width:128px;';
  headerPill.innerHTML = `
    <div style="font-size:9.5px;color:#00e5ff;font-weight:800;letter-spacing:0.12em;">TERRACE PORTALS (v58)</div>
    <div style="font-size:12px;color:#f5c85b;font-weight:900;">3 MULTIVERSE GATES</div>
    <button type="button" id="v58-portal-cycle-btn" style="height:28px;padding:0 9px;border-radius:7px;border:1px solid #00e5ff;background:#070b14;color:#aef7ff;font-size:10px;font-weight:800;cursor:pointer;">DIAL OTHER REALMS</button>
  `;
  dock.appendChild(headerPill);

  let modeSet = 0;
  function renderPortalRings() {
    while (cleanups.length) { const fn = cleanups.pop(); try { fn(); } catch (_) {} }
    dock.querySelectorAll('.v58-portal-slot').forEach((n) => n.remove());

    const start = modeSet * 3;
    const activeTriple = MULTIVERSE_PORTAL_CATEGORIES.slice(start, start + 3);

    activeTriple.forEach((cat, idx) => {
      const btn = document.createElement('a');
      btn.className = 'v58-portal-slot';
      btn.href = cat.route;
      btn.style.cssText = 'display:flex;align-items:center;gap:9px;padding:4px 10px 4px 4px;border-radius:999px;border:1px solid rgba(245,200,91,0.42);background:rgba(7,12,24,0.92);color:#eef6ff;text-decoration:none;flex-shrink:0;';

      const c = document.createElement('canvas');
      c.width = 76;
      c.height = 76;
      c.style.cssText = 'width:58px;height:58px;display:block;flex-shrink:0;';
      btn.appendChild(c);

      const meta = document.createElement('div');
      meta.innerHTML = `<div style="font-size:9px;color:${cat.color};font-weight:800;">PORTAL 0${idx + 1}</div><div style="font-size:11px;font-weight:800;color:#fff;white-space:nowrap;">${cat.label}</div>`;
      btn.appendChild(meta);

      btn.addEventListener('click', async (ev) => {
        ev.preventDefault();
        await livingSynapseBus.emitCapsule({
          capsuleType: 'PortalTransit',
          sourceNode: sourceWorld,
          targetNode: cat.id,
          typedPayload: { destinationRoute: cat.route, bookmarkTarget: cat.defaultCountry, timestamp: Date.now() },
        });
        window.location.href = cat.route;
      });

      dock.appendChild(btn);
      cleanups.push(drawMandalaPreviewCanvas(c, idx, cat, idx * 1.1));
    });
  }

  targetHost.appendChild(dock);
  renderPortalRings();

  const cycleBtn = dock.querySelector('#v58-portal-cycle-btn');
  if (cycleBtn) {
    cycleBtn.addEventListener('click', () => {
      modeSet = (modeSet + 1) % 3;
      renderPortalRings();
    });
  }

  window.PROVADIA_BALCONY_PORTALS_V58 = {
    sourceWorld,
    categories: MULTIVERSE_PORTAL_CATEGORIES,
    cycleDial: () => { modeSet = (modeSet + 1) % 3; renderPortalRings(); },
    emitPortalBookmark: async (catId = 'EARTH_177') => {
      const cat = MULTIVERSE_PORTAL_CATEGORIES.find((x) => x.id === catId) || MULTIVERSE_PORTAL_CATEGORIES[0];
      const em = await livingSynapseBus.emitCapsule({
        capsuleType: 'WorldBookmark',
        sourceNode: sourceWorld,
        targetNode: cat.id,
        typedPayload: { route: cat.route, bookmarkTarget: cat.defaultCountry },
      });
      const v = await verifyUniversalLivingDataCapsule(em.capsule);
      return { ...em, verified: v.valid };
    },
  };
  return window.PROVADIA_BALCONY_PORTALS_V58;
}
