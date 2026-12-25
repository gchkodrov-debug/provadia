// /v77-hypercity/v80_overhaul_loader.mjs
// PROVADIA v80.0 — Overhaul Loader. Mounted ONCE from index.html right after window.__v79Apis.
// Every lane module exports  mount(ctx) -> { update(dt), dispose(), stats() }  (sync or async).
// Each slot is isolated in its own try/catch: a missing or failing module never breaks the world.
// Slots are imported strictly in the order below. A slot with enabled:false is skipped WITHOUT a
// network request (so absent lanes never produce 404 console noise); a lane owner flips its flag to
// true when its file ships. window.__v80ExtraModules = ['./x.mjs'] may append extra modules.
// A PROVADIA Production.

export const V80_LOADER_VERSION = '80.0.0-overhaul-loader';

export const V80_SLOTS = [
  { slot: 'earthGate',        file: './v81_earth_input_gate.mjs',                              owner: 'V81_EARTH',       enabled: true },
  { slot: 'pbr',              file: './v80_pbr_materials_and_atmosphere.mjs',                  owner: 'WORLD_A',         enabled: true },
  { slot: 'architecture',     file: './v80_architecture_facades_highrises_and_interiors.mjs',  owner: 'WORLD_A',         enabled: true },
  { slot: 'characters',       file: './v80_rigged_characters_286.mjs',                          owner: 'WORLD_A',         enabled: true },
  { slot: 'vehicles',         file: './v80_vehicles_transit_and_drive_controller.mjs',          owner: 'WORLD_B',         enabled: true },
  { slot: 'starport',         file: './v80_starport_shuttle_and_orbital_city.mjs',              owner: 'WORLD_B',         enabled: true },
  { slot: 'kinetic',          file: './v80_kinetic_living_signature.mjs',                       owner: 'KINETIC',         enabled: true },
  { slot: 'remodel',          file: './v80_dual_mode_remodel_studio.mjs',                       owner: 'REMODEL_4_6',     enabled: true },
  { slot: 'commerce',         file: './v80_unified_commerce_ui.mjs',                            owner: 'COMMERCE_4_3',    enabled: true },
  { slot: 'vaultPortals',     file: './v80_vault_video_portals.mjs',                            owner: 'VAULT_6_2',       enabled: true },
  { slot: 'earth',            file: './v81_animated_earth_and_deep_ocean_engine.mjs',          owner: 'V81_EARTH',       enabled: true },
  { slot: 'marketplaceTower', file: './v81_world_marketplace_highrise_and_global_shipping.mjs',owner: 'V81_MARKETPLACE', enabled: true },
  { slot: 'worldRpg',         file: './v81_worldwide_property_and_ocean_rpg_engine.mjs',       owner: 'V81_RPG',         enabled: true },
  { slot: 'multimodalTravel', file: './v81_multimodal_world_travel_engine.mjs',                owner: 'V81_TRAVEL',      enabled: true },
  { slot: 'maritimeCharter',  file: './v81_maritime_charter_and_tourism_economy.mjs',          owner: 'V81_MARITIME',    enabled: true }
];

export async function mountV80Overhaul(baseCtx = {}) {
  const apis = (window.__v80Apis = window.__v80Apis || {});
  window.__v81Apis = apis;
  const stats = (window.__v80Stats = window.__v80Stats || {});
  stats.loaderVersion = V80_LOADER_VERSION;
  stats.ready = false;
  stats.startedAtMs = Math.round(performance.now());
  stats.modules = stats.modules || {};
  stats.order = [];

  const mounted = [];
  const ctx = { ...baseCtx, v80: apis, v80Stats: stats };

  const slots = V80_SLOTS.slice();
  for (const extra of (Array.isArray(window.__v80ExtraModules) ? window.__v80ExtraModules : [])) {
    slots.push({ slot: 'extra:' + extra, file: extra, owner: 'EXTRA', enabled: true });
  }

  for (const s of slots) {
    stats.order.push(s.slot);
    const skip = Array.isArray(window.__v80DisableSlots) && window.__v80DisableSlots.includes(s.slot);
    if (!s.enabled || skip) { stats.modules[s.slot] = { status: skip ? 'disabled-by-test-flag' : 'disabled', file: s.file, owner: s.owner }; continue; }
    const t0 = performance.now();
    try {
      const mod = await import(s.file);
      const mountFn = mod.mount || mod.default;
      if (typeof mountFn !== 'function') throw new Error('module has no mount(ctx) export');
      const api = await mountFn(ctx);
      apis[s.slot] = api || {};
      mounted.push({ slot: s.slot, api: api || {} });
      stats.modules[s.slot] = { status: 'mounted', file: s.file, owner: s.owner, mountMs: Math.round(performance.now() - t0) };
    } catch (err) {
      stats.modules[s.slot] = { status: 'failed', file: s.file, owner: s.owner, error: String((err && err.message) || err).slice(0, 300) };
      console.warn(`[v80-loader] slot ${s.slot} not mounted:`, err && err.message ? err.message : err);
    }
  }

  const frameErrors = {};
  function update(dt) {
    for (let i = 0; i < mounted.length; i++) {
      const m = mounted[i];
      if (typeof m.api.update !== 'function') continue;
      try { m.api.update(dt); } catch (err) {
        frameErrors[m.slot] = (frameErrors[m.slot] || 0) + 1;
        if (frameErrors[m.slot] === 1) console.warn(`[v80-loader] ${m.slot}.update threw:`, err && err.message ? err.message : err);
      }
    }
  }

  function collectStats() {
    const out = {};
    for (const m of mounted) {
      try { out[m.slot] = typeof m.api.stats === 'function' ? m.api.stats() : null; } catch (err) { out[m.slot] = { error: String(err && err.message || err) }; }
    }
    return out;
  }

  function dispose() {
    for (const m of mounted.slice().reverse()) { try { m.api.dispose && m.api.dispose(); } catch (_) {} }
    mounted.length = 0;
  }

  Object.defineProperty(stats, 'live', { get: collectStats, enumerable: true, configurable: true });
  stats.frameErrors = frameErrors;
  stats.mountedCount = mounted.length;
  stats.readyAtMs = Math.round(performance.now());
  stats.ready = true;
  apis.loader = { update, dispose, stats: collectStats, slots: V80_SLOTS };
  return { update, dispose, stats: collectStats };
}

export default mountV80Overhaul;
