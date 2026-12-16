/**
 * PROVADIA v45.0.0 — LIVING ORGANISM PORTAL & 432 -> 528 Hz RESONANCE HELPER
 * ==========================================================================
 * File: staging_overlay/js/provadia_living_organism_portal_v45.mjs
 * Pure ES Module · Zero external deps · $0.00 spend · UTF-8 (no BOM)
 *
 * Links W01 (Eternal Archive), W07 (Observatory Intelligence), and my_home.html
 * (WA13 MY PROVADIA) to both canonical v41 Living Organism realms:
 *   - /living_canvas/   (IA-21 Emerald Crystal City · hinged golden doors · 4-room interior)
 *   - /living_solnik/   (Canonical MCR-0150 Stardust-Boy Solnik + Harmonic Atlas HA-E01)
 *
 * Emits real 432 Hz -> 528 Hz resonance causality events across:
 *   1. Active window.CIVILIZATION_ORGANISM_BUS (when loaded)
 *   2. CustomEvent('provadia:organism-resonance') on window
 *   3. Cross-tab BroadcastChannel('provadia_organism_resonance_v45') + sessionStorage handoff
 */

export const LIVING_ORGANISM_REALMS_V45 = Object.freeze({
  livingCanvas: Object.freeze({
    id: 'LIVING_CANVAS_IA21',
    label: 'Living Canvas · IA-21 Emerald City',
    href: '/living_canvas/',
    legacyHref: '/living_canvas/index_v41.html',
    baseHz: 432,
    resonanceHz: 528,
  }),
  livingSolnik: Object.freeze({
    id: 'LIVING_SOLNIK_MCR0150',
    label: 'Living Solnik · MCR-0150 & Atlas',
    href: '/living_solnik/',
    legacyHref: '/living_solnik/index_v41.html',
    baseHz: 432,
    resonanceHz: 528,
  }),
});

export const PORTAL_SOURCES_V45 = Object.freeze(['W01', 'W07', 'MY_HOME']);
const RESONANCE_CHANNEL_NAME = 'provadia_organism_resonance_v45';
const RESONANCE_STORAGE_KEY = 'provadia.livingOrganism.resonanceEvent.v45';

let sharedChannel = null;
function getResonanceChannel() {
  if (sharedChannel) return sharedChannel;
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      sharedChannel = new BroadcastChannel(RESONANCE_CHANNEL_NAME);
    } catch (_) {
      sharedChannel = null;
    }
  }
  return sharedChannel;
}

/**
 * Emits a real 432 Hz -> 528 Hz Living Organism resonance event into CivilizationOrganismBus,
 * window CustomEvent, BroadcastChannel, and sessionStorage handoff.
 */
export function emitOrganismResonanceShiftV45(options = {}) {
  const fromHz = Number(options.fromHz ?? 432);
  const toHz = Number(options.toHz ?? 528);
  const source = String(options.source || 'W07').toUpperCase();
  const targetRealm = String(options.targetRealm || 'LIVING_CANVAS_IA21');
  const intensity = Math.max(0.1, Math.min(1.0, Number(options.intensity ?? 0.92)));
  const emittedAtUtc = new Date().toISOString();

  const eventPayload = {
    schema: 'provadia.organism.resonance.v45',
    source,
    targetRealm,
    fromHz,
    toHz,
    deltaHz: Number((toHz - fromHz).toFixed(2)),
    intensity,
    emittedAtUtc,
    busApplied: false,
  };

  // 1. Apply directly to CivilizationOrganismBus if active on page
  const bus = options.bus || (typeof window !== 'undefined' ? window.CIVILIZATION_ORGANISM_BUS : null);
  if (bus && typeof bus === 'object') {
    try {
      if (typeof bus.applyInstrumentResonance === 'function') {
        bus.applyInstrumentResonance({ resonanceHz: toHz, intensity, source });
        eventPayload.busApplied = true;
      } else if (typeof bus.setEnergyConduit === 'function') {
        bus.setEnergyConduit({ resonanceHz: toHz, intensity });
        eventPayload.busApplied = true;
      } else if (typeof bus.dispatch === 'function') {
        bus.dispatch('ENERGY_RESONANCE_SHIFT', { fromHz, toHz, intensity, source });
        eventPayload.busApplied = true;
      }
    } catch (_) {
      eventPayload.busApplied = false;
    }
  }

  // 2. Dispatch DOM CustomEvent for in-page listeners
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent('provadia:organism-resonance', { detail: eventPayload }));
    } catch (_) {}
  }

  // 3. Persist handoff in sessionStorage + BroadcastChannel for destination realm
  if (typeof sessionStorage !== 'undefined') {
    try {
      sessionStorage.setItem(RESONANCE_STORAGE_KEY, JSON.stringify(eventPayload));
    } catch (_) {}
  }
  const ch = getResonanceChannel();
  if (ch) {
    try {
      ch.postMessage(eventPayload);
    } catch (_) {}
  }

  return eventPayload;
}

/**
 * Reads any pending 432 -> 528 Hz resonance handoff (from sessionStorage or URL query ?hz=528).
 */
export function readPendingResonanceHandoffV45() {
  if (typeof window === 'undefined') return null;
  try {
    const qs = new URLSearchParams(window.location.search);
    const hz = Number(qs.get('hz'));
    if (Number.isFinite(hz) && hz >= 100 && hz <= 2000) {
      return {
        schema: 'provadia.organism.resonance.v45',
        source: String(qs.get('from') || 'PORTAL').toUpperCase(),
        fromHz: 432,
        toHz: hz,
        deltaHz: Number((hz - 432).toFixed(2)),
        intensity: 0.92,
        emittedAtUtc: new Date().toISOString(),
        via: 'query',
      };
    }
  } catch (_) {}

  if (typeof sessionStorage !== 'undefined') {
    try {
      const raw = sessionStorage.getItem(RESONANCE_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
  }
  return null;
}

/**
 * Subscribes a Living Organism realm (living_canvas or living_solnik) to live 432 -> 528 Hz
 * portal resonance events from W01, W07, or my_home.html.
 */
export function subscribeOrganismResonanceV45(handler) {
  if (typeof handler !== 'function') return () => {};
  const onDom = (ev) => {
    if (ev && ev.detail) handler(ev.detail);
  };
  const onChannel = (ev) => {
    if (ev && ev.data) handler(ev.data);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('provadia:organism-resonance', onDom);
  }
  const ch = getResonanceChannel();
  if (ch) ch.addEventListener('message', onChannel);

  const pending = readPendingResonanceHandoffV45();
  if (pending) {
    try {
      handler(pending);
    } catch (_) {}
  }

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('provadia:organism-resonance', onDom);
    }
    if (ch) ch.removeEventListener('message', onChannel);
  };
}

/**
 * Mounts an accessible, mobile-safe (>=44x44px hitboxes) Living Organism portal strip inside
 * W01 (Eternal Archive), W07 (Observatory Intelligence), or my_home.html (WA13 MY PROVADIA).
 */
export function mountLivingOrganismPortalV45(options = {}) {
  if (typeof document === 'undefined') return null;
  const source = String(options.source || detectPortalSourceFromLocation()).toUpperCase();
  const hostEl = options.hostEl || document.getElementById('provadia-living-organism-portal') || createDefaultPortalHost();
  if (!hostEl) return null;

  const canvasHref = `${LIVING_ORGANISM_REALMS_V45.livingCanvas.href}?from=${encodeURIComponent(source)}&hz=528`;
  const solnikHref = `${LIVING_ORGANISM_REALMS_V45.livingSolnik.href}?from=${encodeURIComponent(source)}&hz=528`;

  hostEl.setAttribute('data-living-organism-portal', 'v45');
  hostEl.setAttribute('data-portal-source', source);
  hostEl.innerHTML = `
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(7,15,29,0.94);border:1px solid rgba(236,196,106,0.52);color:#eef6ff;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;">
      <div style="display:flex;flex-direction:column;gap:2px;min-width:180px;">
        <span style="font-size:10px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#ecc46a;">LIVING ORGANISM PORTALS · ${source}</span>
        <span id="lo-portal-resonance-status" style="font-size:11px;color:#9bb5d1;">Resonance ready: 432 Hz → 528 Hz causality bridge</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
        <button type="button" id="btn-lo-emit-528" style="min-height:44px;min-width:44px;padding:8px 12px;border-radius:8px;border:1px solid rgba(76,240,180,0.7);background:rgba(12,44,40,0.92);color:#e6fff6;font-size:11.5px;font-weight:800;cursor:pointer;">Pulse 432 → 528 Hz</button>
        <a id="link-lo-living-canvas" href="${canvasHref}" style="min-height:44px;min-width:44px;padding:8px 12px;border-radius:8px;border:1px solid rgba(236,196,106,0.75);background:rgba(36,28,14,0.92);color:#fff6dc;font-size:11.5px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">Enter Living Canvas (IA-21) →</a>
        <a id="link-lo-living-solnik" href="${solnikHref}" style="min-height:44px;min-width:44px;padding:8px 12px;border-radius:8px;border:1px solid rgba(84,232,255,0.68);background:rgba(10,28,50,0.92);color:#dff8ff;font-size:11.5px;font-weight:800;text-decoration:none;display:inline-flex;align-items:center;">Enter Living Solnik (MCR-0150) →</a>
      </div>
    </div>
  `;

  const statusEl = hostEl.querySelector('#lo-portal-resonance-status');
  const firePulse = (targetRealm) => {
    const ev = emitOrganismResonanceShiftV45({ source, targetRealm, fromHz: 432, toHz: 528, intensity: 0.94 });
    if (statusEl) {
      statusEl.textContent = `Resonance emitted: ${ev.fromHz} Hz → ${ev.toHz} Hz (${ev.source} → ${ev.targetRealm})`;
      statusEl.style.color = '#4cf0b4';
    }
    return ev;
  };

  hostEl.querySelector('#btn-lo-emit-528')?.addEventListener('click', () => firePulse('CIVILIZATION_ORGANISM_BUS'));
  hostEl.querySelector('#link-lo-living-canvas')?.addEventListener('click', () => firePulse('LIVING_CANVAS_IA21'));
  hostEl.querySelector('#link-lo-living-solnik')?.addEventListener('click', () => firePulse('LIVING_SOLNIK_MCR0150'));

  const api = {
    source,
    hostEl,
    emitResonance: (targetRealm = 'LIVING_CANVAS_IA21') => firePulse(targetRealm),
    realms: LIVING_ORGANISM_REALMS_V45,
  };
  if (typeof window !== 'undefined') {
    window.PROVADIA_LIVING_ORGANISM_PORTAL_V45 = api;
  }
  return api;
}

function detectPortalSourceFromLocation() {
  if (typeof window === 'undefined') return 'W07';
  const p = String(window.location.pathname || '').toLowerCase();
  if (p.includes('w01')) return 'W01';
  if (p.includes('w07')) return 'W07';
  if (p.includes('my_home')) return 'MY_HOME';
  return 'CIVILIZATION';
}

function createDefaultPortalHost() {
  if (typeof document === 'undefined' || !document.body) return null;
  const el = document.createElement('section');
  el.id = 'provadia-living-organism-portal';
  el.setAttribute('aria-label', 'PROVADIA Living Organism Portals');
  el.style.margin = '12px auto';
  el.style.maxWidth = '1280px';
  el.style.padding = '0 12px';
  document.body.appendChild(el);
  return el;
}

// Auto-mount cleanly on W01, W07, and my_home.html when imported directly as a page script
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const pathLower = String(window.location.pathname || '').toLowerCase();
  if (pathLower.includes('w01_') || pathLower.includes('w07_') || pathLower.includes('my_home')) {
    const boot = () => mountLivingOrganismPortalV45();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot, { once: true });
    } else {
      boot();
    }
  }
}
