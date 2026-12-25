# G-A1-03 Pack01 — staged subset (PROVADIA v80 World A)

- Commission: G-A1-03 Cinematic Atmosphere and Lighting Department, Pack01 "Core Engine, Shaders, Presets, Assets, Tests".
- Ownership: first-party PROVADIA commission (Founder-owned). The pack's LICENSE.md is intentionally **not** copied here (it contains a personal name); this note replaces it.
- Source: Google Drive folder `16EjlZZpN5kIyL5qOzAuvtnTZbPmSFIdg`, zip `1qhdswLV8HFhnO0g76o8CQ9BMCWomJFKa` (sha256 `5dab348a4214c29cd8a7629e0e58a1ced041bed75e88cc4a4359a6c08042f578`).
- Staged files (byte-identical to the pack; all 18 sha256 values match the pack's own `SHA256SUMS`):
  - `textures/` — 5 PBR sets × (albedo, normal, ORM), 512×512: bronze_weathered, gold_engraved, marble_white, mosaic_wet, sandstone_carved.
  - `shaders/01_sky_atmosphere_hillaire.glsl`, `shaders/02_atmospheric_perspective_aerial.glsl`.
  - `presets/g_a1_03_lighting_weather_presets.json` (runtime uses `wa01_golden_hour_sanctuary_v2`).
- Runtime consumer: `/v77-hypercity/v80_pbr_materials_and_atmosphere.mjs` (sky → PMREM env for v80 materials, aerial perspective injected into v80 materials only, mosaic/sandstone/marble maps). Set `window.__v80DisableGA103 = true` to use the procedural equivalents instead.

A PROVADIA Production.
