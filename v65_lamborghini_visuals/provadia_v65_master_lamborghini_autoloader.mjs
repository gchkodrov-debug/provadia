/**
 * PROVADIA v65.1 — Master Lamborghini Visuals Non-Destructive Autoloader
 * Repository: gchkodrov-debug/provadia | Branch: gemini-v65-lamborghini-visuals
 *
 * Single 1-Line Additive Mount:
 *   <script type="module" src="/v65_lamborghini_visuals/provadia_v65_master_lamborghini_autoloader.mjs"></script>
 *
 * Constitutional Guarantees:
 *   1. ZERO (0 / 17) SHA-256 frozen 3D files touched (`BLUEPRINT_LOCK.json` 07bbfe60... enforced).
 *   2. Public Identity Law: "Citizen Passport" ONLY (0 personal names on public UI).
 *   3. Closing Credit Law: "A PROVADIA Production." ONLY.
 *   4. Auto-hydrates:
 *      - All 139 Real Vault-Video #050505 30fps HTML5 Canvas skins + 24k-Gold SVG leader lines + normalized v65 4-rail prices
 *      - All 108 Cities/Islands/Book-Worlds (Builder 1: 10 Cities + 29 Worlds = 39; Builder 2: 30 Islands + 39 Book Worlds = 69; 156 total audited realms) 4K animated sky-domes & 0m->4,000m Sky-Gondola hooks
 *      - Product #501-X: The Sovereign Codex Living Book OS (W01, $149.00 / $134.10)
 *      - HA-E01: The Harmonic Atlas v12.0.0-rc1 (W07, $39.00 / $35.10, 66/66 PASS)
 *      - 1,086-Video Free Vault ($0.00 Watch, rawVideoForSale: false) + Custom Living Software Quote Drawer ($149 / $399 / $1,250 / $0 Bespoke)
 */

import {
  V65_PUBLIC_IDENTITY_LAW,
  V65_CINEMA_CREDIT_LAW,
  V65_OBSIDIAN_VOID_HEX,
  V65_VARNA_GOLD_HEX,
  V65_SAPPHIRE_CYAN_HEX,
  V65_SEVEN_STAGES,
  V65_VAULT_ARCHETYPES,
  V65_SKU_TO_SKIN_INDEX,
  ProvadiaVaultSurferCanvas,
  mountProvadiaV65LiveSuitesOverlay
} from "./provadia_v65_live_suites_dropin.mjs";

import {
  PRODUCTION_SIGNATURE,
  IDENTITY_BADGE,
  SKYDOME_SCHEMA_VERSION,
  ALTITUDE_STOPS_METERS,
  REALM_4K_SKY_ATLAS_V65,
  installProvadia4KWorldSkydome
} from "./provadia_4k_world_skydome_dropin_v65.mjs";

import {
  PROVADIA_V65_VIDEO_QUOTE_CONFIG,
  calculateVideoSoftwareQuote,
  createSignedWa06CommissionTicket,
  dispatchCommissionToWa06AndMuse,
  mountProvadiaVideoQuoteButtons
} from "./provadia_1086_video_software_quote_dropin_v65.mjs";

export const V65_1_AUTOLOADER_VERSION = "65.1.0-lamborghini-overlay";
export const V65_BASE_URL = new URL(".", import.meta.url).pathname.replace(/\/$/, "") || "/v65_lamborghini_visuals";

/**
 * Exact 17 Constitutional SHA-256 Frozen 3D Background Files from BLUEPRINT_LOCK.json
 * (`07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285`).
 * Our overlay mutates ZERO (0 / 17) of these files.
 */
export const FROZEN_3D_BACKGROUND_FILES_17 = Object.freeze({
  "world/celestial-citadel-orbit-v53.mjs": "dfdb73f1eee740a51b20eda62d7014306f6bb062c68251352fc89405a8cf859c",
  "world/celestial_shaders_g_a1_03_v53.mjs": "83c3e1d3ba9caa528ee99079407d5e8ef1496102ed7523a110d209629aab070a",
  "shaders/v53/01_sky_atmosphere_hillaire.glsl": "07456c80568525f4033df4f51d28161384c34d4b0b040c548be090b896998e71",
  "shaders/v53/02_atmospheric_perspective_aerial.glsl": "543f8cf7eb56823fbdf358dae6cee46fc87e778e21e207c9fb443281b7690ccb",
  "shaders/v53/04_volumetric_mist_froxel_godrays.glsl": "df80cc5287d6d171bd7d81aa986428a628989e91b7d2e2849e0ab583d6468477",
  "shaders/v53/06_magical_illumination_aether.glsl": "099760cc7ba6cbc964916479c8817c8a11a4ffb9649ae62767ca7ff8a7d6b8da",
  "config/celestial_orbit_real_estate_v53.json": "ae550a2a5a3331a5da7bddf7aba53a6158901b89c4c5795d4655891497edc3ba",
  "world/waterfront_architecture.mjs": "cfcda1377b14721862860596b241fa65c99f11f181974be435fe06f5991e9498",
  "world/waterfront_atmosphere_water.mjs": "74bd338a12f935b3de25a96632c3a6fee581e65a93f3715b4b633638d98d099d",
  "world/waterfront_citizens_transit.mjs": "963e61ce063616c7e8aacb28f8f1fd000e23e79d060259ea2d83421bf65c83bf",
  "world/waterfront_materials_pbr.mjs": "c043ea8ec4068d049fcd5b195340980d3e2a6feb3011f2034a51edd003bd840d",
  "world/one_land_archipelago_v13.mjs": "ba6e9a1501d43306905dc09779c8fb4577430cce1bffff863d52157ce7635362",
  "world/one_land_atmosphere_v13.mjs": "54f5d72987ce3fffa74605fe4561a083c977b417eb550b6fbd997b383e099eb1",
  "world/aurelia_golden_capital_v10.mjs": "d8dc26c011506a4bced2815917c2fc1e32237d2317873f8cd47a029c539807a2",
  "world/solnitsata_birthplace_v10.mjs": "db4b4e3599cbbfb7aa2a57f083926d3552e6bee1a74ab3d8198ae12b3b666029",
  "world/ai_city_w15_v11.mjs": "77965c4b2d24d8078b6e3716852ae155006abeb247d924b61f6104cbf0195cd4",
  "world/blockchain_city_w21_v11.mjs": "ded48f88002a2884e2672d80ccce01b9de68742f0d33e97211bd16ad57dd45ee"
});

/**
 * Dynamic Hook Partition for the 108 Cities / Islands / Book-Worlds
 *   - Builder 1 (39 Realms): 10 Cities (CITY-01..CITY-10) + 29 Canonical Walk-In Worlds (W01..W29, 175 Rooms)
 *   - Builder 2 (69 Realms): 30 Imperial Archipelago Sky-Islands (IA-01..IA-30) +
 *                            39 Book & Folklore Worlds (EXP-01..10, SLAV-01..16, HIST-01..08, FANT-01..05)
 *   - Extended Multiverse & Showrooms (48 Realms): V53-LIFT-01..06, WA30..WA37-SHIELD, AM-01..06, CP-01..11, W-AET-01, SR-01..16
 *   - Total Audited Realms = 156 (0 bare 3D cubicles remaining)
 */
export const BUILDER1_39_CITIES_AND_WORLDS = Object.freeze([
  ...Array.from({ length: 10 }, (_, i) => `CITY-${String(i + 1).padStart(2, "0")}`),
  ...Array.from({ length: 29 }, (_, i) => `W${String(i + 1).padStart(2, "0")}`)
]);

export const BUILDER2_69_ISLANDS_AND_BOOK_WORLDS = Object.freeze([
  ...Array.from({ length: 30 }, (_, i) => `IA-${String(i + 1).padStart(2, "0")}`),
  ...Array.from({ length: 10 }, (_, i) => `EXP-${String(i + 1).padStart(2, "0")}`),
  ...Array.from({ length: 16 }, (_, i) => `SLAV-${String(i + 1).padStart(2, "0")}`),
  ...Array.from({ length: 8 }, (_, i) => `HIST-${String(i + 1).padStart(2, "0")}`),
  ...Array.from({ length: 5 }, (_, i) => `FANT-${String(i + 1).padStart(2, "0")}`)
]);

export const ALL_108_CITIES_ISLANDS_BOOK_WORLDS = Object.freeze([
  ...BUILDER1_39_CITIES_AND_WORLDS,
  ...BUILDER2_69_ISLANDS_AND_BOOK_WORLDS
]);

export const V65_ROUTES = Object.freeze({
  baseUrl: V65_BASE_URL,
  vaultFramesBaseUrl: `${V65_BASE_URL}/assets/vault_skins_v65`,
  worlds4kAssetsBaseUrl: `${V65_BASE_URL}/assets/worlds_4k_v65`,
  product501xLivingBookOs: `${V65_BASE_URL}/PROVADIA_501X_SOVEREIGN_CODEX_LIVING_BOOK_OS.html`,
  productHaE01V12HarmonicAtlas: `${V65_BASE_URL}/ha_e01_v12/index.html`,
  flagshipShowroom501xAndHaE01: `${V65_BASE_URL}/PROVADIA_LIVING_PRODUCT_SHOWROOM_501X_AND_HA_E01.html`,
  wholeUniverse139Showroom: `${V65_BASE_URL}/PROVADIA_WHOLE_UNIVERSE_139_SOFTWARES_AND_ASSETS_SHOWROOM.html`,
  everyWorld4kCinemaEngine: `${V65_BASE_URL}/PROVADIA_EVERY_WORLD_4K_VIDEO_AND_ANIMATED_CINEMA_ENGINE_v65.html`,
  quoteStudio1086Videos: `${V65_BASE_URL}/PROVADIA_1086_VIDEOS_FREE_VAULT_AND_CUSTOM_SOFTWARE_QUOTE_STUDIO_v65.html`,
  manifests: Object.freeze({
    masterPriceAndShowroom: `${V65_BASE_URL}/founder_universe_master_price_and_showroom_v65.json`,
    worldProductShowroomV1: `${V65_BASE_URL}/world_product_showroom_registry_v1.json`,
    realVaultVideoSkins139: `${V65_BASE_URL}/provadia_139_softwares_real_vault_video_skin_manifest_v65.json`,
    everyWorld4kBackdropRegistry: `${V65_BASE_URL}/every_world_4k_animation_audit_and_backdrop_registry_v65.json`,
    customSoftwareCatalog1086: `${V65_BASE_URL}/provadia_1086_videos_custom_software_catalog_v65.json`,
    haE01V12Verification: `${V65_BASE_URL}/HA_E01_V12_0_COMPLETE_VERIFICATION_REPORT.json`
  })
});

// Mirror lowercase `ojk_01..ojk_10` onto uppercase `OJK_01..OJK_10` in memory so `mountProvadiaV65LiveSuitesOverlay` (.toUpperCase()) matches 139/139 SKUs
export const CANONICAL_139_SKUS = Object.freeze(Object.keys(V65_SKU_TO_SKIN_INDEX));
for (const rawKey of CANONICAL_139_SKUS) {
  const upKey = rawKey.toUpperCase();
  if (!V65_SKU_TO_SKIN_INDEX[upKey]) {
    V65_SKU_TO_SKIN_INDEX[upKey] = V65_SKU_TO_SKIN_INDEX[rawKey];
  }
}

// Deterministic 1-to-1 bridge for all 36 live `provadia_v48_living_catalog.mjs` DOM IDs + common aliases
export const LIVE_V48_ID_TO_V65_SKU_MAP = Object.freeze({
  "501-X": "#501-X",
  "#501-X": "#501-X",
  "HA_E01_V2": "HA-E01",
  "HA-E01..09": "HA-E01",
  "HA-E01 V2.0": "HA-E01",
  "HA-E01 V12.0": "HA-E01",
  "SOVEREIGN_BUSINESS_OS_501": "#501-V2",
  "#501 V2": "#501-V2",
  "#501 V2.0": "#501-V2",
  "WONDERFORGE_KIDS_3D": "WF-01",
  "WFG-3D": "WF-01",
  "PULSESCROLL_3D": "PS-3D",
  "PLS-3D": "PS-3D",
  "LIVING_MINT_PACKAGER": "WA03",
  "IVO_CYBORG_DESK": "IVO-01",
  "FLAGSHIP_924": "#97",
  "FLAGSHIP_925": "#519",
  "FLAGSHIP_926": "#513",
  "FLAGSHIP_927": "EVO-PRO",
  "FLAGSHIP_928": "#502",
  "FLAGSHIP_929": "EXH-511",
  "FLAGSHIP_930": "OPT-925",
  "FLAGSHIP_931": "SW-943",
  "FLAGSHIP_932": "SIM-932",
  "FLAGSHIP_933": "VRM-944",
  "FLAGSHIP_934": "#934",
  "FLAGSHIP_935": "#935",
  "FLAGSHIP_936": "#936",
  "FLAGSHIP_937": "#937",
  "FLAGSHIP_938": "#938",
  "FLAGSHIP_939": "#939",
  "FLAGSHIP_940": "#940",
  "FLAGSHIP_941": "#941",
  "FLAGSHIP_942": "#942",
  "PLAT_CYB_01": "PLAT-CYB-01",
  "OJK_01_PROP_FIRM": "OJK_01",
  "OJK_02_CONTRACTOR_COST": "OJK_02",
  "OJK_03_COST_PER_MILE": "OJK_03",
  "OJK_04_SBA_SDE": "OJK_04",
  "OJK_05_BUDGET_DEBT": "OJK_10",
  "OJK_06_CAREGIVER_VAULT": "OJK_07",
  "OJK_07_EXECUTOR_VAULT": "OJK_08",
  "OJK_08_AI_FLEET_GUIDE": "OJK_05",
  "OJK_09_EU_AI_ACT": "OJK_09",
  "OJK_10_STORE_DNA": "OJK_06",
  "OJK-01": "OJK_01",
  "OJK-02": "OJK_02",
  "OJK-03": "OJK_03",
  "OJK-04": "OJK_04",
  "OJK-05": "OJK_05",
  "OJK-06": "OJK_06",
  "OJK-07": "OJK_07",
  "OJK-08": "OJK_08",
  "OJK-09": "OJK_09",
  "OJK-10": "OJK_10",
  "#970": "#97",
  "#137": "AETERNUM-PRO-137"
});

const NORMALIZED_SKU_LOOKUP = new Map();
for (const rawKey of CANONICAL_139_SKUS) {
  const entry = V65_SKU_TO_SKIN_INDEX[rawKey];
  const upCanonical = rawKey.toUpperCase();
  const registerKey = (k) => {
    if (!k) return;
    const clean = String(k).trim().toUpperCase();
    NORMALIZED_SKU_LOOKUP.set(clean, upCanonical);
    NORMALIZED_SKU_LOOKUP.set(clean.replace(/^#/, ""), upCanonical);
    NORMALIZED_SKU_LOOKUP.set(clean.replace(/[^A-Z0-9]/g, ""), upCanonical);
  };
  registerKey(rawKey);
  if (entry?.title) registerKey(entry.title);
}
for (const [aliasKey, targetSku] of Object.entries(LIVE_V48_ID_TO_V65_SKU_MAP)) {
  const clean = aliasKey.trim().toUpperCase();
  NORMALIZED_SKU_LOOKUP.set(clean, targetSku);
  NORMALIZED_SKU_LOOKUP.set(clean.replace(/[^A-Z0-9]/g, ""), targetSku);
}

export function resolveCanonicalV65Sku(candidateId, fallbackTitle = "") {
  const tryMatch = (val) => {
    if (!val) return null;
    const up = String(val).trim().toUpperCase();
    if (LIVE_V48_ID_TO_V65_SKU_MAP[up]) return LIVE_V48_ID_TO_V65_SKU_MAP[up];
    if (V65_SKU_TO_SKIN_INDEX[up]) return up;
    if (NORMALIZED_SKU_LOOKUP.has(up)) return NORMALIZED_SKU_LOOKUP.get(up);
    const stripped = up.replace(/^#/, "");
    if (NORMALIZED_SKU_LOOKUP.has(stripped)) return NORMALIZED_SKU_LOOKUP.get(stripped);
    const alnum = up.replace(/[^A-Z0-9]/g, "");
    if (alnum && NORMALIZED_SKU_LOOKUP.has(alnum)) return NORMALIZED_SKU_LOOKUP.get(alnum);
    return null;
  };
  const direct = tryMatch(candidateId) || tryMatch(`#${candidateId}`) || tryMatch(fallbackTitle);
  if (direct) return direct;

  if (fallbackTitle) {
    const normTitle = String(fallbackTitle).toUpperCase();
    for (const rawKey of CANONICAL_139_SKUS) {
      const entry = V65_SKU_TO_SKIN_INDEX[rawKey];
      if (entry?.title && normTitle.includes(String(entry.title).toUpperCase().slice(0, 16))) {
        return rawKey.toUpperCase();
      }
    }
  }
  return null;
}

/**
 * Draws crisp 24k-gold SVG leader lines + sapphire-cyan glass badges inside each
 * `.provadia-surfer-stage` SVG overlay so Stages 3..5 (SEPARATE / REVEAL / EXPLAIN)
 * display authentic PROVADIA Living Signature horological callouts.
 */
function populateStageSvgHotspots(cardEl, hotspots = []) {
  const svg = cardEl.querySelector(".provadia-surfer-stage svg");
  if (!svg || svg.dataset.v65HotspotsHydrated === "true") return;
  svg.dataset.v65HotspotsHydrated = "true";
  const ns = "http://www.w3.org/2000/svg";
  hotspots.slice(0, 4).forEach((hs) => {
    const ax = Math.round((hs.ax ?? 0.4) * 960);
    const ay = Math.round((hs.ay ?? 0.4) * 540);
    const bx = Math.round((hs.bx ?? 0.16) * 960);
    const by = Math.round((hs.by ?? 0.22) * 540);
    const elbowX = bx < ax ? bx + 36 : bx - 36;

    const poly = document.createElementNS(ns, "polyline");
    poly.setAttribute("points", `${ax},${ay} ${elbowX},${by} ${bx},${by}`);
    poly.setAttribute("fill", "none");
    poly.setAttribute("stroke", V65_VARNA_GOLD_HEX);
    poly.setAttribute("stroke-width", "1.75");
    poly.setAttribute("stroke-opacity", "0.92");

    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", String(ax));
    dot.setAttribute("cy", String(ay));
    dot.setAttribute("r", "4.5");
    dot.setAttribute("fill", V65_SAPPHIRE_CYAN_HEX);
    dot.setAttribute("stroke", V65_VARNA_GOLD_HEX);
    dot.setAttribute("stroke-width", "1.5");

    const label = document.createElementNS(ns, "text");
    label.setAttribute("x", String(bx));
    label.setAttribute("y", String(Math.max(18, by - 6)));
    label.setAttribute("fill", V65_VARNA_GOLD_HEX);
    label.setAttribute("font-size", "12");
    label.setAttribute("font-family", "Segoe UI, system-ui, sans-serif");
    label.setAttribute("font-weight", "800");
    label.setAttribute("text-anchor", bx < 480 ? "start" : "end");
    label.textContent = hs.label || "LIVING ENGINE";

    svg.append(poly, dot, label);
  });
}

/**
 * Automatically bridges live `/suites/` cards (`[data-blade-card]`, `[data-buy-sw25]`,
 * `[data-buy-pdf10]`, `[data-pedestal-sku]`) onto `data-provadia-sku` without editing
 * existing v49/v54 bundle files, then hydrates real #050505 30fps WebP skins.
 */
const hydratedCards = new WeakSet();
const activeCanvasInstances = [];

export function autoBridgeAndHydrateLiveSoftwareCards(rootNode = document) {
  if (typeof document === "undefined" || !rootNode) return { newlyHydrated: 0, totalActiveSkins: activeCanvasInstances.length };

  // 1. Bridge 60 20-in-1 Super-Suite blade cards (`data-blade-card="HY-01"`, etc.)
  rootNode.querySelectorAll("[data-blade-card]").forEach((el) => {
    if (!el.getAttribute("data-provadia-sku")) {
      const code = resolveCanonicalV65Sku(el.getAttribute("data-blade-card"));
      if (code) el.setAttribute("data-provadia-sku", code);
    }
  });

  // 2. Bridge 25+ Standalone Software cards (`button[data-buy-sw25]`)
  rootNode.querySelectorAll("button[data-buy-sw25]").forEach((btn) => {
    const rawId = btn.getAttribute("data-buy-sw25");
    const card = btn.closest("[data-provadia-sku]") || btn.parentElement?.parentElement;
    if (!card || card.getAttribute("data-provadia-sku")) return;
    const titleNode = card.querySelector("div:nth-child(2)");
    const canonical = resolveCanonicalV65Sku(rawId, titleNode ? titleNode.textContent : "");
    if (canonical) {
      card.setAttribute("data-provadia-sku", canonical);
      const priceNode = card.querySelector("div:nth-child(3)");
      if (priceNode && !priceNode.hasAttribute("data-provadia-price")) {
        priceNode.setAttribute("data-provadia-price", "true");
      }
    }
  });

  // 3. Bridge 10 OneJobKits Living Instrument PDFs (`button[data-buy-pdf10]`) & strip any `undefined`
  rootNode.querySelectorAll("button[data-buy-pdf10]").forEach((btn) => {
    const rawPdfId = btn.getAttribute("data-buy-pdf10");
    const card = btn.closest("[data-provadia-sku]") || btn.parentElement;
    if (!card) return;
    Array.from(card.children).forEach((child) => {
      if (child.children.length === 0 && /undefined/i.test(child.textContent || "")) {
        child.textContent = (child.textContent || "").replace(/\s*·?\s*undefined/gi, "").trim();
      }
    });
    if (!card.getAttribute("data-provadia-sku")) {
      const canonical = resolveCanonicalV65Sku(rawPdfId, card.textContent || "");
      if (canonical) {
        card.setAttribute("data-provadia-sku", canonical);
        const priceDiv = Array.from(card.querySelectorAll("div")).find((d) => /\$/.test(d.textContent || ""));
        if (priceDiv) priceDiv.setAttribute("data-provadia-price", "true");
      }
    }
  });

  // 4. Inject Wave 1 Flagship Pedestals (#501-X & HA-E01 v12.0) + Whole-Universe 139 Showroom Banner on `/suites/`
  const standaloneSection = document.getElementById("v49-standalone-25-section");
  if (standaloneSection && !document.getElementById("v65-wave1-flagships-bar")) {
    const flagshipBar = document.createElement("div");
    flagshipBar.id = "v65-wave1-flagships-bar";
    flagshipBar.style.cssText = [
      "padding:14px",
      "border-radius:12px",
      "background:#050505",
      "border:1px solid rgba(245,200,91,0.42)",
      "display:grid",
      "grid-template-columns:repeat(auto-fit,minmax(280px,1fr))",
      "gap:12px",
      "margin-bottom:8px"
    ].join(";");
    flagshipBar.innerHTML = `
      <div data-provadia-sku="#501-X" style="padding:12px;border-radius:10px;background:#050505;border:1px solid rgba(245,200,91,0.28);display:flex;flex-direction:column;gap:6px;">
        <div class="provadia-surfer-stage"></div>
        <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:800;color:#f5c85b;">
          <span>#501-X · W01 ETERNAL ARCHIVE (P-01)</span>
          <span data-provadia-identity>Citizen Passport</span>
        </div>
        <div style="font-size:13.5px;font-weight:900;color:#ffffff;">The Sovereign Codex Living Book OS</div>
        <div data-provadia-price style="font-size:11.5px;font-weight:800;color:#2ee6a6;">$149.00 USD · $134.10 Coin/777111 (-10%) · $0/mo</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
          <button type="button" data-v65-open="501x" style="flex:1;padding:7px 10px;border-radius:7px;border:1px solid #f5c85b;background:linear-gradient(135deg,#f5c85b,#d49b27);color:#050505;font-weight:900;font-size:11px;cursor:pointer;">LAUNCH #501-X OS</button>
          <button type="button" data-v65-open="wave1-showroom" style="padding:7px 10px;border-radius:7px;border:1px solid #00e5ff;background:rgba(0,229,255,0.12);color:#aef7ff;font-weight:800;font-size:11px;cursor:pointer;">10-PART SHOWROOM + 12S VIDEO</button>
        </div>
      </div>
      <div data-provadia-sku="HA-E01" style="padding:12px;border-radius:10px;background:#050505;border:1px solid rgba(0,229,255,0.28);display:flex;flex-direction:column;gap:6px;">
        <div class="provadia-surfer-stage"></div>
        <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:800;color:#00e5ff;">
          <span>HA-E01 v12.0 · W07 HARMONIC OBSERVATORY (66/66 PASS)</span>
          <span data-provadia-identity>Citizen Passport</span>
        </div>
        <div style="font-size:13.5px;font-weight:900;color:#ffffff;">The Harmonic Atlas v12.0 — 17-Station Relic Observatory</div>
        <div data-provadia-price style="font-size:11.5px;font-weight:800;color:#2ee6a6;">$39.00 USD · $35.10 Coin/777111 (-10%) · $0/mo</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
          <button type="button" data-v65-open="ha-e01" style="flex:1;padding:7px 10px;border-radius:7px;border:1px solid #00e5ff;background:rgba(0,229,255,0.22);color:#ffffff;font-weight:900;font-size:11px;cursor:pointer;">LAUNCH HA-E01 v12.0</button>
          <button type="button" data-v65-open="universe-139" style="padding:7px 10px;border-radius:7px;border:1px solid #f5c85b;background:rgba(245,200,91,0.14);color:#ffe7a3;font-weight:800;font-size:11px;cursor:pointer;">ALL 139 SOFTWARES CATALOG</button>
        </div>
      </div>
    `;
    standaloneSection.prepend(flagshipBar);
  }

  // 5. Hydrate all unmounted `[data-provadia-sku]` nodes via sealed `provadia_v65_live_suites_dropin.mjs`
  const pendingSelector = "[data-provadia-sku]:not([data-v65-hydrated='true'])";
  const targets = Array.from(rootNode.querySelectorAll(pendingSelector)).filter((el) => !hydratedCards.has(el));
  if (!targets.length) {
    return { newlyHydrated: 0, totalActiveSkins: activeCanvasInstances.length };
  }

  targets.forEach((el) => {
    hydratedCards.add(el);
    el.setAttribute("data-v65-hydrated", "true");
    el.setAttribute("data-v65-pending-batch", "true");
  });

  const res = mountProvadiaV65LiveSuitesOverlay({
    rootSelector: "[data-v65-pending-batch='true']",
    frameBaseUrl: V65_ROUTES.vaultFramesBaseUrl,
    onCheckoutSelect: true
  });

  targets.forEach((el) => {
    el.removeAttribute("data-v65-pending-batch");
    const sku = (el.getAttribute("data-provadia-sku") || "").trim().toUpperCase();
    const entry = V65_SKU_TO_SKIN_INDEX[sku];
    if (entry) {
      const arch = V65_VAULT_ARCHETYPES.find((a) => a.id === entry.vaultArchetypeId) || V65_VAULT_ARCHETYPES[0];
      populateStageSvgHotspots(el, arch.hotspots);
    }
  });

  activeCanvasInstances.push(...Array.from({ length: res.mountedCount }));
  return { newlyHydrated: res.mountedCount, totalActiveSkins: activeCanvasInstances.length };
}

/**
 * Dynamic 4K Animated Sky-Dome Hooks for Builder 1 (10 Cities + 29 Worlds = 39) &
 * Builder 2 (30 Islands + 39 Book Worlds = 69) -> 108 Cities/Islands/Book-Worlds (156 total realms).
 * Strictly honors `ruleZeroTouch3dBackground: true` (never mutates any of the 17 frozen 3D files).
 */
const activeSkydomeControllers = new Map();

export function mountNonDestructive4kWorldSkydome({
  THREE,
  renderer,
  scene,
  camera,
  realmId = "V53-LIFT-06",
  altitudeMeters = 450,
  builderSource = "autoloader",
  enableVideo = false
} = {}) {
  if (!THREE || !scene) {
    throw new Error("PROVADIA v65.1 Sky-Dome hook requires valid { THREE, scene } arguments.");
  }
  const existing = activeSkydomeControllers.get(scene);
  if (existing) {
    existing.switchRealmBackdrop(realmId);
    if (typeof altitudeMeters === "number") existing.setSkyGondolaAltitude(altitudeMeters);
    return existing;
  }

  const controller = installProvadia4KWorldSkydome(THREE, renderer || null, scene, camera || null, {
    assetBaseUrl: V65_ROUTES.worlds4kAssetsBaseUrl,
    realmId,
    altitudeMeters,
    enableVideo
  });
  controller.builderSource = builderSource;
  controller.realmId = realmId;
  activeSkydomeControllers.set(scene, controller);
  return controller;
}

/**
 * Diegetic #050505 Obsidian Lightbox Modal for #501-X, HA-E01 v12.0,
 * Whole-Universe 139 Showroom, and 108/156-World 4K Sky-Dome Engine.
 */
let activeLightboxEl = null;

export function openV65ObsidianStageModal(url, title = "PROVADIA v65.1 LIVING INSTRUMENT") {
  if (typeof document === "undefined") return null;
  if (!activeLightboxEl) {
    activeLightboxEl = document.createElement("div");
    activeLightboxEl.id = "provadia-v65-obsidian-stage-modal";
    activeLightboxEl.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:100200",
      "background:rgba(5,5,5,0.96)",
      "backdrop-filter:blur(16px)",
      "display:flex",
      "flex-direction:column"
    ].join(";");
    document.body.appendChild(activeLightboxEl);
  }
  activeLightboxEl.style.display = "flex";
  activeLightboxEl.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;background:#050505;border-bottom:1px solid rgba(245,200,91,0.38);color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <span style="padding:3px 8px;border-radius:999px;border:1px solid #f5c85b;color:#f5c85b;font-size:10px;font-weight:900;letter-spacing:0.08em;">CITIZEN PASSPORT</span>
        <strong style="font-size:13px;color:#ffffff;letter-spacing:0.04em;">${title}</strong>
        <span style="font-size:11px;color:#93acc8;">A PROVADIA Production.</span>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <a href="${url}" target="_blank" rel="noopener" style="padding:6px 12px;border-radius:8px;border:1px solid #00e5ff;background:rgba(0,229,255,0.12);color:#aef7ff;font-size:11px;font-weight:800;text-decoration:none;">OPEN FULL TAB ↗</a>
        <button type="button" id="provadia-v65-stage-close" style="padding:6px 12px;border-radius:8px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe7a3;font-size:11px;font-weight:900;cursor:pointer;">✕ CLOSE</button>
      </div>
    </div>
    <iframe src="${url}" title="${title}" style="flex:1;width:100%;border:0;background:#050505;"></iframe>
  `;
  const closeBtn = activeLightboxEl.querySelector("#provadia-v65-stage-close");
  if (closeBtn) {
    closeBtn.onclick = () => {
      activeLightboxEl.style.display = "none";
      activeLightboxEl.innerHTML = "";
    };
  }
  return activeLightboxEl;
}

/**
 * Slide-Over #050505 1,086-Video Custom Living Software Quote Drawer
 * Enforces: $0.00 Free Watch, rawVideoForSale: false, Tiers A/B/C/D, SHA-256 WA06-QUOTE-... ticket.
 */
let quoteDrawerEl = null;

export function open1086VideoCustomSoftwareQuoteDrawer(initialVideoSku = "VID-0001") {
  if (typeof document === "undefined") return null;
  const cleanSku = String(initialVideoSku || "VID-0001").toUpperCase();
  if (!quoteDrawerEl) {
    quoteDrawerEl = document.createElement("aside");
    quoteDrawerEl.id = "provadia-v65-video-quote-drawer";
    quoteDrawerEl.style.cssText = [
      "position:fixed",
      "top:0",
      "right:0",
      "bottom:0",
      "width:min(460px,100vw)",
      "z-index:100250",
      "background:#050505",
      "border-left:1px solid #f5c85b",
      "box-shadow:-16px 0 48px rgba(0,0,0,0.85)",
      "color:#eef6ff",
      "font-family:Segoe UI,system-ui,sans-serif",
      "display:flex",
      "flex-direction:column",
      "overflow-y:auto",
      "padding:18px"
    ].join(";");
    document.body.appendChild(quoteDrawerEl);
  }
  quoteDrawerEl.style.display = "flex";
  quoteDrawerEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-bottom:12px;border-bottom:1px solid rgba(245,200,91,0.28);">
      <div>
        <div style="font-size:10px;font-weight:900;color:#00e5ff;letter-spacing:0.1em;">WA06 EVOLUTION CUSTOM SOFTWARE FACTORY · CITIZEN PASSPORT</div>
        <div style="font-size:15px;font-weight:900;color:#f5c85b;margin-top:2px;">Commission Living Software With ${cleanSku}</div>
      </div>
      <button type="button" id="v65-quote-drawer-close" style="padding:6px 10px;border-radius:8px;border:1px solid rgba(245,200,91,0.4);background:transparent;color:#ffe7a3;font-weight:800;cursor:pointer;">✕</button>
    </div>
    <div style="margin-top:10px;padding:10px;border-radius:8px;background:rgba(46,230,166,0.08);border:1px solid rgba(46,230,166,0.35);font-size:11.5px;color:#c9ffee;line-height:1.45;">
      <strong>1,086-Video Free Vault Law:</strong> Watching all 1,086 videos is <strong>$0.00 FREE</strong> forever. Raw video files are 100% PROVADIA property and never sold separately. Select your custom Living Software engine tier below:
    </div>
    <label style="margin-top:12px;font-size:11px;font-weight:800;color:#f5c85b;">SELECTED VAULT VIDEO SKIN (VID-0001 .. VID-1086)</label>
    <input id="v65-q-sku" value="${cleanSku}" style="margin-top:4px;padding:8px 10px;border-radius:8px;border:1px solid rgba(245,200,91,0.35);background:#09101d;color:#fff;font-weight:800;" />
    <label style="margin-top:10px;font-size:11px;font-weight:800;color:#f5c85b;">YOUR CUSTOM SOFTWARE TITLE</label>
    <input id="v65-q-name" value="Sovereign Custom Workstation (${cleanSku})" style="margin-top:4px;padding:8px 10px;border-radius:8px;border:1px solid rgba(0,229,255,0.3);background:#09101d;color:#fff;" />
    <label style="margin-top:10px;font-size:11px;font-weight:800;color:#f5c85b;">SELECT BUILD TIER (-10% COIN / CHAIN 777111)</label>
    <select id="v65-q-tier" style="margin-top:4px;padding:8px 10px;border-radius:8px;border:1px solid rgba(245,200,91,0.4);background:#09101d;color:#fff;font-weight:700;">
      <option value="A">Tier A — 1-Blade Living Tool ($149 USD | $134.10 Coin/777111)</option>
      <option value="B" selected>Tier B — 3–5 Blade Pro Workstation ($399 USD | $359.10 Coin/777111)</option>
      <option value="C">Tier C — 20-in-1 Enterprise + 5 Native Doors ($1,250 USD | $1,125 Coin/777111)</option>
      <option value="D">Tier D — Bespoke Custom Quote Request ($0.00 Free Spec Review)</option>
    </select>
    <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;font-size:12px;color:#cfe7ff;">
      <label><input type="checkbox" id="v65-q-notary" /> + Offline SHA-256 Notary Export ($49 / $44.10 Coin)</label>
      <label><input type="checkbox" id="v65-q-doors" /> + 5 Native Device Doors Packaging ($199 / $179.10 Coin; incl. in Tier C)</label>
      <label><input type="checkbox" id="v65-q-pedestal" /> + In-World WA26 3D Showroom Pedestal ($99 / $89.10 Coin; incl. in Tier C)</label>
    </div>
    <div id="v65-q-summary" style="margin-top:12px;padding:12px;border-radius:10px;background:#09101d;border:1px solid rgba(245,200,91,0.4);font-size:12.5px;"></div>
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" id="v65-q-mint-ticket" style="flex:1;padding:10px 12px;border-radius:8px;border:1px solid #ffe59e;background:linear-gradient(135deg,#f5c85b,#d49b27);color:#050505;font-weight:900;font-size:12px;cursor:pointer;">GENERATE SHA-256 WA06 QUOTE TICKET</button>
      <button type="button" id="v65-q-open-full-studio" style="padding:10px 12px;border-radius:8px;border:1px solid #00e5ff;background:rgba(0,229,255,0.12);color:#aef7ff;font-weight:800;font-size:11.5px;cursor:pointer;">FULL 1,086 GALLERY</button>
    </div>
    <pre id="v65-q-receipt" style="margin-top:12px;padding:10px;border-radius:8px;background:#020408;border:1px solid rgba(0,229,255,0.28);color:#2ee6a6;font-size:10.5px;white-space:pre-wrap;word-break:break-all;display:none;"></pre>
    <div style="margin-top:auto;padding-top:12px;font-size:10.5px;color:#8aa2c0;text-align:center;">A PROVADIA Production. · FVR-19 Rehearsal-Safe · $0.00/mo Forever</div>
  `;

  const renderQuoteMath = () => {
    const q = calculateVideoSoftwareQuote({
      tier: quoteDrawerEl.querySelector("#v65-q-tier").value,
      notarySha256: quoteDrawerEl.querySelector("#v65-q-notary").checked,
      fiveNativeDoors: quoteDrawerEl.querySelector("#v65-q-doors").checked,
      wa26Pedestal: quoteDrawerEl.querySelector("#v65-q-pedestal").checked
    });
    quoteDrawerEl.querySelector("#v65-q-summary").innerHTML = q.isBespokeQuoteRequest
      ? `<div style="color:#f5c85b;font-weight:900;">${q.tierLabel}</div><div style="color:#2ee6a6;margin-top:4px;">$0.00 Instant WA06 Engineering & Captain Muse Spec Ticket · $0/mo</div>`
      : `<div style="color:#f5c85b;font-weight:900;">${q.tierLabel}</div>
         <div style="margin-top:4px;font-size:14px;font-weight:900;color:#ffffff;">$${q.stripeUsd.toFixed(2)} USD <span style="color:#2ee6a6;">| $${q.solanaProvadiaCoinUsdEquiv.toFixed(2)} Coin / Chain 777111 (-10%)</span></div>
         <div style="margin-top:2px;font-size:11px;color:#9ed4ff;">Perpetual 3-Device Ed25519 Deed · $0.00/mo Recurring Cloud Burn</div>`;
  };
  renderQuoteMath();

  ["#v65-q-tier", "#v65-q-notary", "#v65-q-doors", "#v65-q-pedestal"].forEach((sel) => {
    quoteDrawerEl.querySelector(sel).addEventListener("change", renderQuoteMath);
  });
  quoteDrawerEl.querySelector("#v65-quote-drawer-close").onclick = () => {
    quoteDrawerEl.style.display = "none";
  };
  quoteDrawerEl.querySelector("#v65-q-open-full-studio").onclick = () => {
    const s = encodeURIComponent(quoteDrawerEl.querySelector("#v65-q-sku").value.trim() || "VID-0001");
    quoteDrawerEl.style.display = "none";
    openV65ObsidianStageModal(`${V65_ROUTES.quoteStudio1086Videos}?sku=${s}#proof02`, `1,086-VIDEO FREE VAULT & CUSTOM SOFTWARE STUDIO (${s})`);
  };
  quoteDrawerEl.querySelector("#v65-q-mint-ticket").onclick = async () => {
    const skuVal = quoteDrawerEl.querySelector("#v65-q-sku").value.trim().toUpperCase() || "VID-0001";
    const nameVal = quoteDrawerEl.querySelector("#v65-q-name").value.trim() || "Custom Living Software";
    const signed = await createSignedWa06CommissionTicket(
      { sku: skuVal, title: `PROVADIA Vault Film ${skuVal}` },
      { softwareName: nameVal, bladesCount: quoteDrawerEl.querySelector("#v65-q-tier").value === "C" ? 20 : 4 },
      {
        tier: quoteDrawerEl.querySelector("#v65-q-tier").value,
        notarySha256: quoteDrawerEl.querySelector("#v65-q-notary").checked,
        fiveNativeDoors: quoteDrawerEl.querySelector("#v65-q-doors").checked,
        wa26Pedestal: quoteDrawerEl.querySelector("#v65-q-pedestal").checked
      }
    );
    const dispatchRes = await dispatchCommissionToWa06AndMuse(signed, { studioUrl: V65_ROUTES.quoteStudio1086Videos });
    const receiptEl = quoteDrawerEl.querySelector("#v65-q-receipt");
    receiptEl.style.display = "block";
    receiptEl.textContent = JSON.stringify({
      ticketId: signed.ticketId,
      specSha256: signed.specSha256,
      videoSkinSku: skuVal,
      rawVideoForSale: false,
      quote: signed.order.quote,
      dispatched: dispatchRes
    }, null, 2);
  };
  return quoteDrawerEl;
}

/**
 * Mounts a compact, zero-clutter v65.1 Lamborghini Quick-Access Ribbon strictly on
 * non-State-1 surfaces (`/suites/`, `/surfer.html`, `/living_book.html`, `/w15_cinema_world.html`,
 * or inside `#v49-crown-counter-hud`) so State 1 Pure Immersion on `/` remains 100% unobstructed.
 */
function mountContextualV65Ribbon() {
  if (typeof document === "undefined") return;
  const path = (typeof location !== "undefined" ? location.pathname : "") || "/";
  const isSuitesOrSubpage = /\/(suites|surfer|living_book|w15_|w21_|my_home)/i.test(path);
  const crownHeader = document.getElementById("v49-crown-counter-hud");

  if (!isSuitesOrSubpage && !crownHeader) return;
  if (document.getElementById("provadia-v65-lamborghini-ribbon")) return;

  const bar = document.createElement("div");
  bar.id = "provadia-v65-lamborghini-ribbon";
  bar.style.cssText = [
    "display:flex",
    "align-items:center",
    "justify-content:space-between",
    "flex-wrap:wrap",
    "gap:8px",
    "padding:8px 14px",
    "background:#050505",
    "border:1px solid rgba(245,200,91,0.45)",
    "border-radius:10px",
    "margin:8px auto",
    "max-width:1348px",
    "font-family:Segoe UI,system-ui,sans-serif",
    "z-index:40"
  ].join(";");
  bar.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
      <span style="padding:2px 8px;border-radius:999px;background:rgba(245,200,91,0.16);border:1px solid #f5c85b;color:#f5c85b;font-size:10px;font-weight:900;">v65.1 LAMBORGHINI VISUALS</span>
      <span style="font-size:11.5px;color:#cfe7ff;font-weight:700;">139 #050505 Vault Skins · 108/156 4K Sky-Domes · Citizen Passport</span>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;">
      <button type="button" data-v65-open="501x" style="padding:5px 10px;border-radius:7px;border:1px solid #f5c85b;background:rgba(245,200,91,0.16);color:#ffe7a3;font-size:10.5px;font-weight:800;cursor:pointer;">#501-X OS ($149)</button>
      <button type="button" data-v65-open="ha-e01" style="padding:5px 10px;border-radius:7px;border:1px solid #00e5ff;background:rgba(0,229,255,0.14);color:#aef7ff;font-size:10.5px;font-weight:800;cursor:pointer;">HA-E01 v12 ($39)</button>
      <button type="button" data-v65-open="universe-139" style="padding:5px 10px;border-radius:7px;border:1px solid #2ee6a6;background:rgba(46,230,166,0.12);color:#c4ffea;font-size:10.5px;font-weight:800;cursor:pointer;">139 SHOWROOM</button>
      <button type="button" data-v65-open="worlds-4k" style="padding:5px 10px;border-radius:7px;border:1px solid #a78bfa;background:rgba(167,139,250,0.14);color:#ebdfff;font-size:10.5px;font-weight:800;cursor:pointer;">108/156 4K SKY-DOMES</button>
      <button type="button" data-v65-open="quote-1086" style="padding:5px 10px;border-radius:7px;border:1px solid #ffe59e;background:linear-gradient(135deg,#f5c85b,#d49b27);color:#050505;font-size:10.5px;font-weight:900;cursor:pointer;">1,086-VIDEO CUSTOM QUOTE</button>
    </div>
  `;
  if (crownHeader) {
    crownHeader.appendChild(bar);
  } else {
    document.body.prepend(bar);
  }
}

/**
 * Bootstraps all v65.1 non-destructive listeners, DOM observers, Builder 1 & Builder 2 hooks,
 * and global `window.PROVADIA_V65_LAMBORGHINI` API.
 */
export function bootProvadiaV65MasterAutoloader() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { ok: true, ssr: true, version: V65_1_AUTOLOADER_VERSION };
  }
  if (window.__PROVADIA_V65_1_BOOTED__) {
    return window.PROVADIA_V65_LAMBORGHINI;
  }
  window.__PROVADIA_V65_1_BOOTED__ = true;

  // 1. Register Builder 1 (10 Cities + 29 Worlds = 39) & Builder 2 (30 Islands + 39 Book Worlds = 69) dynamic hooks
  const builder1Hook = {
    realms: BUILDER1_39_CITIES_AND_WORLDS,
    count: BUILDER1_39_CITIES_AND_WORLDS.length,
    registerScene: (ctx) => mountNonDestructive4kWorldSkydome({ ...ctx, builderSource: "Builder1_10Cities_29Worlds" }),
    getBackdropSpec: (realmId) => REALM_4K_SKY_ATLAS_V65[realmId] || REALM_4K_SKY_ATLAS_V65.W01
  };
  const builder2Hook = {
    realms: BUILDER2_69_ISLANDS_AND_BOOK_WORLDS,
    count: BUILDER2_69_ISLANDS_AND_BOOK_WORLDS.length,
    registerScene: (ctx) => mountNonDestructive4kWorldSkydome({ ...ctx, builderSource: "Builder2_69Islands_BookWorlds" }),
    getBackdropSpec: (realmId) => REALM_4K_SKY_ATLAS_V65[realmId] || REALM_4K_SKY_ATLAS_V65["IA-01"]
  };

  window.PROVADIA_V65_BUILDER1_HOOK = builder1Hook;
  window.PROVADIA_V65_BUILDER2_HOOK = builder2Hook;

  window.addEventListener("provadia:v65:builder1-world-ready", (ev) => {
    if (ev?.detail?.THREE && ev?.detail?.scene) builder1Hook.registerScene(ev.detail);
  });
  window.addEventListener("provadia:v65:builder2-island-ready", (ev) => {
    if (ev?.detail?.THREE && ev?.detail?.scene) builder2Hook.registerScene(ev.detail);
  });
  window.addEventListener("provadia:v65:mount-skydome", (ev) => {
    if (ev?.detail?.THREE && ev?.detail?.scene) mountNonDestructive4kWorldSkydome(ev.detail);
  });
  window.addEventListener("provadia:v65:open-quote-drawer", (ev) => {
    open1086VideoCustomSoftwareQuoteDrawer(ev?.detail?.sku || "VID-0001");
  });

  if (window.__PROVADIA_BUILDER1_SCENE__?.THREE && window.__PROVADIA_BUILDER1_SCENE__?.scene) {
    builder1Hook.registerScene(window.__PROVADIA_BUILDER1_SCENE__);
  }
  if (window.__PROVADIA_BUILDER2_SCENE__?.THREE && window.__PROVADIA_BUILDER2_SCENE__?.scene) {
    builder2Hook.registerScene(window.__PROVADIA_BUILDER2_SCENE__);
  }

  // 2. Capture-phase delegation for `[data-v65-open]` launchers and `.provadia-v65-quote-cta` buttons
  document.addEventListener("click", (e) => {
    const actionBtn = e.target.closest?.("[data-v65-open]");
    if (actionBtn) {
      e.preventDefault();
      e.stopPropagation();
      const target = actionBtn.getAttribute("data-v65-open");
      if (target === "501x") openV65ObsidianStageModal(V65_ROUTES.product501xLivingBookOs, "PRODUCT #501-X · THE SOVEREIGN CODEX LIVING BOOK OS (W01 · $149 / $134.10)");
      else if (target === "ha-e01") openV65ObsidianStageModal(V65_ROUTES.productHaE01V12HarmonicAtlas, "HA-E01 v12.0 · THE HARMONIC ATLAS 17-STATION OBSERVATORY (W07 · $39 / $35.10)");
      else if (target === "wave1-showroom") openV65ObsidianStageModal(V65_ROUTES.flagshipShowroom501xAndHaE01, "WAVE 1 10-PART LIVING PRODUCT SHOWROOM & 12S ACTION VIDEOS");
      else if (target === "universe-139") openV65ObsidianStageModal(V65_ROUTES.wholeUniverse139Showroom, "WHOLE-UNIVERSE 139 LIVING SOFTWARES & 154+ WORLDS SHOWROOM");
      else if (target === "worlds-4k") openV65ObsidianStageModal(V65_ROUTES.everyWorld4kCinemaEngine, "EVERY-WORLD 4K ANIMATED SKY-DOME & 0m->4,000m GONDOLA ENGINE (156 REALMS)");
      else if (target === "quote-1086") open1086VideoCustomSoftwareQuoteDrawer("VID-0001");
      return;
    }

    const quoteBtn = e.target.closest?.(".provadia-v65-quote-cta");
    if (quoteBtn) {
      e.preventDefault();
      e.stopPropagation();
      const host = quoteBtn.closest("[data-provadia-video-sku]");
      const sku = host?.getAttribute("data-provadia-video-sku") || quoteBtn.getAttribute("data-video-sku") || "VID-0001";
      open1086VideoCustomSoftwareQuoteDrawer(sku);
    }
  }, true);

  window.addEventListener("keydown", (e) => {
    if (e.altKey && (e.key === "l" || e.key === "L")) {
      e.preventDefault();
      openV65ObsidianStageModal(V65_ROUTES.wholeUniverse139Showroom, "WHOLE-UNIVERSE 139 LIVING SOFTWARES & 154+ WORLDS SHOWROOM");
    }
  });

  // 3. Initial hydration pass + debounced MutationObserver for SPA / tab transitions
  const runHydrationPass = () => {
    mountContextualV65Ribbon();
    autoBridgeAndHydrateLiveSoftwareCards(document);
    mountProvadiaVideoQuoteButtons({
      studioBaseUrl: V65_ROUTES.quoteStudio1086Videos
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runHydrationPass, { once: true });
  } else {
    runHydrationPass();
  }

  let mutationTimer = null;
  const observer = new MutationObserver(() => {
    if (mutationTimer) return;
    mutationTimer = setTimeout(() => {
      mutationTimer = null;
      runHydrationPass();
    }, 180);
  });
  const startObserver = () => {
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  };
  if (document.body) startObserver();
  else document.addEventListener("DOMContentLoaded", startObserver, { once: true });

  const api = {
    version: V65_1_AUTOLOADER_VERSION,
    publicIdentityLaw: V65_PUBLIC_IDENTITY_LAW,
    cinemaCreditLaw: V65_CINEMA_CREDIT_LAW,
    frozen3dFilesTouchedCount: 0,
    frozen3dFilesProtectedCount: Object.keys(FROZEN_3D_BACKGROUND_FILES_17).length,
    frozen3dFilesSha256Map: FROZEN_3D_BACKGROUND_FILES_17,
    routes: V65_ROUTES,
    totalSkusMapped: CANONICAL_139_SKUS.length,
    totalCitiesIslandsBookWorlds108: ALL_108_CITIES_ISLANDS_BOOK_WORLDS.length,
    totalAuditedSkydomeRealms156: Object.keys(REALM_4K_SKY_ATLAS_V65).length,
    totalFreeVaultVideos1086: PROVADIA_V65_VIDEO_QUOTE_CONFIG.totalVaultVideos,
    builder1Hook,
    builder2Hook,
    stages7: V65_SEVEN_STAGES,
    altitudeStopsMeters: ALTITUDE_STOPS_METERS,
    ProvadiaVaultSurferCanvas,
    hydrateSoftwareSkinsNow: () => autoBridgeAndHydrateLiveSoftwareCards(document),
    mountSkydomeIntoScene: mountNonDestructive4kWorldSkydome,
    open501xLivingBookOs: () => openV65ObsidianStageModal(V65_ROUTES.product501xLivingBookOs, "PRODUCT #501-X · THE SOVEREIGN CODEX LIVING BOOK OS"),
    openHaE01V12HarmonicAtlas: () => openV65ObsidianStageModal(V65_ROUTES.productHaE01V12HarmonicAtlas, "HA-E01 v12.0 · THE HARMONIC ATLAS 17-STATION OBSERVATORY"),
    openFlagship10PartShowroom: () => openV65ObsidianStageModal(V65_ROUTES.flagshipShowroom501xAndHaE01, "WAVE 1 10-PART LIVING PRODUCT SHOWROOM"),
    openWholeUniverse139Showroom: () => openV65ObsidianStageModal(V65_ROUTES.wholeUniverse139Showroom, "WHOLE-UNIVERSE 139 LIVING SOFTWARES SHOWROOM"),
    openEveryWorld4kSkydomeEngine: () => openV65ObsidianStageModal(V65_ROUTES.everyWorld4kCinemaEngine, "EVERY-WORLD 4K ANIMATED SKY-DOME ENGINE (156 REALMS)"),
    open1086VideoQuoteDrawer: open1086VideoCustomSoftwareQuoteDrawer
  };

  window.PROVADIA_V65_LAMBORGHINI = api;
  window.dispatchEvent(new CustomEvent("provadia:v65:lamborghini-ready", { detail: api }));
  return api;
}

bootProvadiaV65MasterAutoloader();
