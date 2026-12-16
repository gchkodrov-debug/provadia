/**
 * PROVADIA v45.0.0 — Floating Hologram Screens Network (Squad 4 · @holo-ads)
 *
 * Mounts interactive Floating Hologram Screens across:
 *   - W01_ATLANTIS_PLAZA     (W01 Atlantis Plaza)
 *   - W15_CINEMA_ATRIUM      (W15 Cinema Island · Grand Sky-Amphitheater & Premiere Atrium)
 *   - W21_BLOCKCHAIN_EXCHANGE (W21 Blockchain Exchange)
 *   - THE_ARCH               (EP01 Threshold Arch · /the_arch/)
 *
 * Invariants:
 *   - $0.00 spend · Zero live financial activation · Zero hardcoded final prices
 *   - Muted-by-default · prefers-reduced-motion: reduce (0 Hz sweep/pulse)
 *   - Zero auto-navigation · Zero fake sales/counters · Clean GPU dispose()
 */

export const HOLOGRAM_ZONES_V45 = Object.freeze({
  W01_ATLANTIS_PLAZA: {
    id: 'W01_ATLANTIS_PLAZA',
    label: 'W01 Atlantis Plaza',
    accent: '#54e8ff',
    screens: [
      {
        id: 'HOLO_W01_PLAZA_A',
        format: 'B_CITY_BILLBOARD',
        title: 'ATLANTIS GRAND PLAZA · CHRONICLE MARQUEE',
        subtitle: 'Episode 1: The Ring · W15 Grand Sky-Amphitheater',
        badge: 'CIVIC BROADCAST · MUTED BY DEFAULT',
        position: [14.5, 6.2, -12.0],
        rotationY: -0.45,
        width: 7.2,
        height: 4.05,
        href: '/w15_cinema_world.html',
        ctaLabel: 'Visit W15 Cinema Island',
      },
      {
        id: 'HOLO_W01_PLAZA_B',
        format: 'D_SMALL_PANEL',
        title: 'PROVADIA CREATOR HOLOGRAM NETWORK',
        subtitle: 'Moderated · Owner-Approved · Non-Custodial Preview',
        badge: 'SIMULATED PREVIEW · $0.00',
        position: [-12.0, 3.2, -8.5],
        rotationY: 0.55,
        width: 3.6,
        height: 2.02,
        href: '/w15_cinema_world.html#ad-slots',
        ctaLabel: 'Inspect Ad-Slot Spec',
      },
    ],
  },
  W15_CINEMA_ATRIUM: {
    id: 'W15_CINEMA_ATRIUM',
    label: 'W15 Cinema Atrium',
    accent: '#ecc46a',
    screens: [
      {
        id: 'HOLO_W15_ATRIUM_L',
        format: 'B_CITY_BILLBOARD',
        title: 'EPISODE 1: THE RING · PREMIERE AT W15',
        subtitle: '5 Playable Episode Realms · 4 Hidden Movie Clues',
        badge: 'W15 SKY-AMPHITHEATER · LIVE PREVIEW',
        position: [-14.0, 5.8, -6.0],
        rotationY: 0.52,
        width: 6.8,
        height: 3.82,
        href: '/ep02_animated_kingdom.html',
        ctaLabel: 'Explore Episode Realms',
      },
      {
        id: 'HOLO_W15_ATRIUM_R',
        format: 'C_BUILDING_HOLOGRAM',
        title: 'CREATOR HOLOGRAM AD-SLOTS (PROVADIA)',
        subtitle: '7 Formats (A–G) · Zero Auto-Nav · Moderation Gated',
        badge: 'NON-CUSTODIAL QUOTE PREVIEW',
        position: [14.0, 5.8, -6.0],
        rotationY: -0.52,
        width: 6.8,
        height: 3.82,
        href: '/w15_cinema_world.html#ad-slots',
        ctaLabel: 'Open Creator Slot Drawer',
      },
    ],
  },
  W21_BLOCKCHAIN_EXCHANGE: {
    id: 'W21_BLOCKCHAIN_EXCHANGE',
    label: 'W21 Blockchain Exchange',
    accent: '#4cf0b4',
    screens: [
      {
        id: 'HOLO_W21_EXCHANGE_A',
        format: 'B_CITY_BILLBOARD',
        title: 'CHAIN 777111 & SOLANA PROVADIA SEPARATION',
        subtitle: 'Non-Custodial Read-Only Telemetry · Zero Auto-Sign',
        badge: 'HONEST TELEMETRY DISPLAY',
        position: [0.0, 6.8, -16.0],
        rotationY: 0.0,
        width: 8.0,
        height: 4.5,
        href: '/w21_blockchain_world.html',
        ctaLabel: 'Inspect W21 Contracts',
      },
    ],
  },
  THE_ARCH: {
    id: 'THE_ARCH',
    label: 'EP01 Threshold Arch (The Arch)',
    accent: '#78d8ff',
    screens: [
      {
        id: 'HOLO_ARCH_PORTAL_A',
        format: 'D_SMALL_PANEL',
        title: 'THE THRESHOLD ARCH · CHRONICLE WAYPOINT',
        subtitle: 'Door 08 Knock Lock · Brass Tag 419 · W15 Stele Sync',
        badge: 'CHRONICLE WAYFINDER',
        position: [7.4, 3.1, -4.2],
        rotationY: -0.68,
        width: 3.8,
        height: 2.14,
        href: '/w15_cinema_world.html',
        ctaLabel: 'Return to W15 Cinema',
      },
    ],
  },
});

export const CREATOR_AD_SLOT_TIERS_V45 = Object.freeze([
  { format: 'A', name: 'Monumental Island Hologram', size: '24m × 13.5m', settlementAsset: 'PROVADIA (Non-Custodial Preview)', priceStatus: 'PENDING_FOUNDER_SCHEDULE', maxPerZone: 1 },
  { format: 'B', name: 'City & Atrium Billboard', size: '9.6m × 5.4m', settlementAsset: 'PROVADIA (Non-Custodial Preview)', priceStatus: 'PENDING_FOUNDER_SCHEDULE', maxPerZone: 4 },
  { format: 'C', name: 'Building Facade Hologram', size: '6.0m × 3.4m', settlementAsset: 'PROVADIA (Non-Custodial Preview)', priceStatus: 'PENDING_FOUNDER_SCHEDULE', maxPerZone: 8 },
  { format: 'D', name: 'Pedestrian Small Panel', size: '1.6m × 0.9m', settlementAsset: 'PROVADIA (Non-Custodial Preview)', priceStatus: 'PENDING_FOUNDER_SCHEDULE', maxPerZone: 16 },
  { format: 'E', name: 'Walk-In Interior Display', size: '2.4m × 1.35m', settlementAsset: 'PROVADIA (Non-Custodial Preview)', priceStatus: 'PENDING_FOUNDER_SCHEDULE', maxPerZone: 12 },
  { format: 'F', name: 'Translucent Window Display', size: '2.2m × 1.8m', settlementAsset: 'PROVADIA (Non-Custodial Preview)', priceStatus: 'PENDING_FOUNDER_SCHEDULE', maxPerZone: 12 },
  { format: 'G', name: '3–4s Muted Video Loop', size: '6.4m × 3.6m', settlementAsset: 'PROVADIA (Non-Custodial Preview)', priceStatus: 'PENDING_FOUNDER_SCHEDULE', maxPerZone: 4 },
]);

function paintHologramCanvas(ctx, screenSpec, accentHex) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#041226');
  grad.addColorStop(0.55, '#08203d');
  grad.addColorStop(1, '#040d1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle holographic grid
  ctx.strokeStyle = 'rgba(84, 232, 255, 0.11)';
  ctx.lineWidth = 1;
  for (let x = 32; x < w; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 32; y < h; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Outer glowing border
  ctx.strokeStyle = accentHex || '#54e8ff';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, w - 28, h - 28);

  // Badge pill
  ctx.fillStyle = 'rgba(236, 196, 106, 0.18)';
  ctx.fillRect(42, 42, 560, 44);
  ctx.strokeStyle = '#ecc46a';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, 560, 44);
  ctx.fillStyle = '#ecc46a';
  ctx.font = '700 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(screenSpec.badge || 'PROVADIA HOLOGRAM NETWORK', 58, 72);

  // Main headline
  ctx.fillStyle = '#f0f7ff';
  ctx.font = '800 40px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(screenSpec.title.slice(0, 38), 42, 185);
  if (screenSpec.title.length > 38) {
    ctx.fillText(screenSpec.title.slice(38, 76), 42, 236);
  }

  // Subtitle
  ctx.fillStyle = '#a8c8e8';
  ctx.font = '500 28px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(screenSpec.subtitle || '', 42, 310);

  // Footer invariants bar
  ctx.fillStyle = 'rgba(84, 232, 255, 0.14)';
  ctx.fillRect(42, h - 118, w - 84, 72);
  ctx.fillStyle = '#54e8ff';
  ctx.font = '700 22px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(`FORMAT: ${screenSpec.format} · CLICK TO INSPECT (ZERO AUTO-NAV · MUTED)`, 60, h - 74);
}

export function createFloatingHologramNetworkV45(THREE, opts = {}) {
  const zoneId = opts.zoneId && HOLOGRAM_ZONES_V45[opts.zoneId] ? opts.zoneId : 'W15_CINEMA_ATRIUM';
  const zone = HOLOGRAM_ZONES_V45[zoneId];
  const group = new THREE.Group();
  group.name = `PROVADIA_HOLOGRAM_NETWORK_V45_${zoneId}`;

  const screenRecords = [];
  const hitTargets = [];
  let paused = Boolean(
    opts.reducedMotion ||
    (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  );

  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1a, metalness: 0.72, roughness: 0.34 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe2b857, metalness: 0.85, roughness: 0.22 });
  const sharedDisposables = [bronzeMat, goldMat];

  for (let i = 0; i < zone.screens.length; i += 1) {
    const spec = zone.screens[i];
    const root = new THREE.Group();
    root.name = spec.id;
    root.position.set(spec.position[0], spec.position[1], spec.position[2]);
    root.rotation.y = spec.rotationY || 0;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 576;
    const ctx = canvas.getContext('2d');
    if (ctx) paintHologramCanvas(ctx, spec, zone.accent);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    const screenGeo = new THREE.PlaneGeometry(spec.width, spec.height);
    const screenMat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.userData = {
      kind: 'HOLOGRAM_SCREEN_V45',
      screenId: spec.id,
      zoneId,
      spec,
    };
    root.add(screenMesh);
    hitTargets.push(screenMesh);

    // Beveled bronze & gold top/bottom rails
    const railGeo = new THREE.BoxGeometry(spec.width + 0.34, 0.18, 0.2);
    const topRail = new THREE.Mesh(railGeo, goldMat);
    topRail.position.set(0, spec.height * 0.5 + 0.1, 0);
    const botRail = new THREE.Mesh(railGeo, bronzeMat);
    botRail.position.set(0, -spec.height * 0.5 - 0.1, 0);
    root.add(topRail, botRail);

    // Luminous bottom emitter + scanbar
    const emitterMat = new THREE.MeshBasicMaterial({
      color: zone.accent,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const emitterGeo = new THREE.BoxGeometry(spec.width * 0.92, 0.08, 0.12);
    const emitterBar = new THREE.Mesh(emitterGeo, emitterMat);
    emitterBar.position.set(0, -spec.height * 0.5 - 0.22, 0.08);
    root.add(emitterBar);

    const scanMat = new THREE.MeshBasicMaterial({
      color: zone.accent,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const scanGeo = new THREE.PlaneGeometry(spec.width * 0.96, Math.max(0.22, spec.height * 0.08));
    const scanBar = new THREE.Mesh(scanGeo, scanMat);
    scanBar.position.set(0, 0, 0.04);
    root.add(scanBar);

    group.add(root);
    screenRecords.push({
      spec,
      root,
      baseY: spec.position[1],
      phase: i * 1.45,
      screenGeo,
      screenMat,
      railGeo,
      emitterGeo,
      emitterMat,
      scanGeo,
      scanBar,
      scanMat,
      texture,
    });
  }

  function animate(t) {
    const time = typeof t === 'number' && Number.isFinite(t) ? t : 0;
    for (let i = 0; i < screenRecords.length; i += 1) {
      const s = screenRecords[i];
      if (paused) {
        s.scanBar.position.y = 0;
        s.scanMat.opacity = 0.06;
        s.emitterMat.opacity = 0.65;
        s.root.position.y = s.baseY;
        continue;
      }
      const pulse = 0.85 + 0.15 * Math.sin(time * 2.1 + s.phase);
      s.emitterMat.opacity = 0.55 + 0.25 * pulse;
      const sweep = ((time * 0.22 + s.phase * 0.19) % 1.0) - 0.5;
      s.scanBar.position.y = sweep * (s.spec.height * 0.9);
      s.scanMat.opacity = 0.07 + 0.09 * Math.sin((sweep + 0.5) * Math.PI);
      s.root.position.y = s.baseY + Math.sin(time * 1.2 + s.phase) * 0.12;
    }
  }

  function setPaused(val) {
    paused = Boolean(val);
    return paused;
  }

  function getState() {
    return {
      zoneId,
      paused,
      screenCount: screenRecords.length,
      screenIds: screenRecords.map((r) => r.spec.id),
    };
  }

  function dispose() {
    for (const s of screenRecords) {
      s.texture.dispose();
      s.screenGeo.dispose();
      s.screenMat.dispose();
      s.railGeo.dispose();
      s.emitterGeo.dispose();
      s.emitterMat.dispose();
      s.scanGeo.dispose();
      s.scanMat.dispose();
    }
    for (const d of sharedDisposables) d.dispose();
    screenRecords.length = 0;
    hitTargets.length = 0;
  }

  return { group, hitTargets, zone, animate, setPaused, getState, dispose };
}

export function mountFloatingHologramHudV45(opts = {}) {
  if (typeof document === 'undefined') return null;
  const zoneId = opts.zoneId && HOLOGRAM_ZONES_V45[opts.zoneId] ? opts.zoneId : 'W15_CINEMA_ATRIUM';
  const existing = document.getElementById('provadia-holo-v45-drawer');
  if (existing) existing.remove();

  const drawer = document.createElement('aside');
  drawer.id = 'provadia-holo-v45-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-label', 'PROVADIA Floating Hologram Inspector');
  drawer.style.cssText = [
    'position:fixed', 'right:12px', 'bottom:12px', 'z-index:8800',
    'width:min(360px, calc(100vw - 24px))', 'max-height:72vh', 'overflow-y:auto',
    'background:rgba(6,16,32,0.96)', 'color:#eef6ff',
    'border:1px solid rgba(84,232,255,0.45)', 'border-radius:12px',
    'padding:14px', 'font-family:system-ui,-apple-system,Segoe UI,sans-serif',
    'box-shadow:0 12px 36px rgba(0,0,0,0.55)', 'display:none',
  ].join(';');

  function openScreen(screenSpec) {
    const spec = screenSpec || HOLOGRAM_ZONES_V45[zoneId].screens[0];
    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <strong style="color:#ecc46a;font-size:13px;">${spec.badge || 'HOLOGRAM INSPECTOR'}</strong>
        <button type="button" id="holoV45CloseBtn" aria-label="Close Hologram Inspector"
          style="min-width:44px;min-height:44px;border-radius:8px;border:1px solid rgba(84,232,255,0.4);background:rgba(12,28,52,0.9);color:#fff;cursor:pointer;font-weight:700;">✕</button>
      </div>
      <div style="font-size:15px;font-weight:700;margin-bottom:4px;">${spec.title}</div>
      <div style="font-size:12.5px;color:#a8c8e8;margin-bottom:10px;">${spec.subtitle}</div>
      <div style="font-size:11.5px;color:#98b2cf;padding:8px;border-radius:8px;background:rgba(84,232,255,0.08);margin-bottom:10px;">
        <strong>Honest Invariants:</strong> Zero auto-navigation · Muted by default · Moderation &amp; Owner-Approval gated · $0.00 non-custodial preview.
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="${spec.href}" style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 14px;border-radius:8px;background:#0e7490;color:#fff;text-decoration:none;font-size:13px;font-weight:700;">${spec.ctaLabel || 'Open Destination'}</a>
      </div>
    `;
    drawer.style.display = 'block';
    const closeBtn = drawer.querySelector('#holoV45CloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => { drawer.style.display = 'none'; });
  }

  document.body.appendChild(drawer);
  return { drawer, openScreen, close: () => { drawer.style.display = 'none'; } };
}

if (typeof window !== 'undefined') {
  window.PROVADIA_HOLOGRAM_SCREENS_V45 = {
    version: '45.0.0',
    HOLOGRAM_ZONES_V45,
    CREATOR_AD_SLOT_TIERS_V45,
    createFloatingHologramNetworkV45,
    mountFloatingHologramHudV45,
  };
}
