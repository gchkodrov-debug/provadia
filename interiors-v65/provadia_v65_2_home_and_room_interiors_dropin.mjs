/**
 * PROVADIA v65.2 — Non-Destructive Home, Townhouse, Orbital Sky-Apartment,
 * Crown Penthouse & 175 Walk-In World Rooms Interior Hydrator
 *
 * Constitutional Firewall:
 * - Modifies 0 / 17 BLUEPRINT_LOCK.json frozen 3D files (SHA-256: 07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285)
 * - Reads config/celestial_orbit_real_estate_v53.json strictly read-only (SHA-256: ae550a2a5a3331a5da7bddf7aba53a6158901b89c4c5795d4655891497edc3ba)
 * - Public UI displays "Citizen Passport" only; video credits read "A PROVADIA Production."
 * - $0.00 cloud burn; FVR-19 rehearsal-safe (signAllowed: false)
 */

export const PROVADIA_V65_2_INTERIORS_META = Object.freeze({
  version: "65.2.0",
  releaseDate: "2026-12-18",
  publicIdentity: "Citizen Passport",
  productionCredit: "A PROVADIA Production.",
  frozenFilesModified: 0,
  blueprintLockSha256: "07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285",
  celestialOrbitFrozenSha256: "ae550a2a5a3331a5da7bddf7aba53a6158901b89c4c5795d4655891497edc3ba",
  curatedUniqueVaultVideos: 188,
  curatedUniqueVaultPlates: 82,
  totalCuratedAssets: 270,
  totalDecoratedSpaces: 319
});

export const V65_2_INTERIOR_PLATES_2K = Object.freeze([
  {
    "archetypeId": "ARCHETYPE-01",
    "filename": "INTERIOR_01_FREE_CITIZEN_HOME_TRAVERTINE_GOLD_SALON.jpg",
    "title": "WA13 / W18 Free Citizen Home \u2014 Grand Travertine & 24K-Gold Clockwork Salon",
    "description": "Roman-Atlantean honed travertine arches, 24k-gold coffered clockwork ceiling inlays, open waterfall & Mandala harbor balcony, obsidian workstation, and 3 glowing #050505 living video wall frames.",
    "resolution": "2560x1440 (16:9 2K)",
    "bytes": 578654,
    "sha256": "88affda546417ee28b51bed4b2979ed696101107bc9e408d6d40ec52239c02d5",
    "peopleOrFacesCount": 0,
    "watermarksOrLabelsCount": 0
  },
  {
    "archetypeId": "ARCHETYPE-02",
    "filename": "INTERIOR_02_CITY_TOWNHOUSE_TWO_STORY_MARBLE_ATRIUM.jpg",
    "title": "Built City Townhouse \u2014 Two-Story Calacatta Marble & 24K-Gold Helical Atrium",
    "description": "Atlantis, Aurelia & Solnitsata double-height Calacatta gold-veined marble atrium, curved helical marble-and-gold staircase, sculpted horological hearth, and living palace video mural.",
    "resolution": "2560x1440 (16:9 2K)",
    "bytes": 391323,
    "sha256": "b144c012d4c9479ef5bddf31029271e71b0b483d76dca50276654764862698b7",
    "peopleOrFacesCount": 0,
    "watermarksOrLabelsCount": 0
  },
  {
    "archetypeId": "ARCHETYPE-03",
    "filename": "INTERIOR_03_ORBITAL_3850M_SKY_APARTMENT_SAPPHIRE_LOUNGE.jpg",
    "title": "v53.0.0 Orbital 3,850m Sky-Apartment \u2014 Panoramic Sapphire Curtain-Wall Lounge",
    "description": "Curved floor-to-ceiling sapphire glass curtain wall with 24k-gold mullions above clouds & golden orbital rings, sunken cream/obsidian lounge, and suspended 24k-gold astrolabe chandelier.",
    "resolution": "2560x1440 (16:9 2K)",
    "bytes": 530428,
    "sha256": "165428362d0d0cfb3b02d20319799bb52537b0882bf0ffe4e2b9f2ad542e4c65",
    "peopleOrFacesCount": 0,
    "watermarksOrLabelsCount": 0
  },
  {
    "archetypeId": "ARCHETYPE-04",
    "filename": "INTERIOR_04_CROWN_PENTHOUSE_MASTER_SANCTUARY_AND_OBSERVATORY.jpg",
    "title": "Zenith Crown Penthouse \u2014 Master Sanctuary & Celestial Clockwork Oculus Observatory",
    "description": "Zenith penthouse obsidian-and-gold master sanctuary & open star-observatory terrace with brass equatorial telescope and glowing celestial clockwork ceiling oculus.",
    "resolution": "2560x1440 (16:9 2K)",
    "bytes": 469871,
    "sha256": "3dab8a26d8ed12e32d1644855ad483a37af884eda822c81c46320ac5f4a446d4",
    "peopleOrFacesCount": 0,
    "watermarksOrLabelsCount": 0
  },
  {
    "archetypeId": "ARCHETYPE-05",
    "filename": "INTERIOR_05_W01_W29_WALK_IN_WORLD_ROOM_GALLERY_SUITE.jpg",
    "title": "W01\u2013W29 175 Walk-In World Rooms \u2014 Obsidian Marble & 24K-Gold Software Gallery Suite",
    "description": "Museum-grade obsidian-marble-and-24k-gold gallery hall with 4 illuminated living software hologram pedestals, 6 recessed #050505 vault-video wall frames, and arched World Portal.",
    "resolution": "2560x1440 (16:9 2K)",
    "bytes": 572845,
    "sha256": "ebb2994eb89dec50b6c9471d39afe6cdc4cc26ffcc4a0428f5994616599a6102",
    "peopleOrFacesCount": 0,
    "watermarksOrLabelsCount": 0
  },
  {
    "archetypeId": "ARCHETYPE-06",
    "filename": "INTERIOR_06_PRIVATE_NFT_TOOL_AND_HOUSE_DESIGN_WORKBENCH_STUDY.jpg",
    "title": "Private Citizen NFT, Custom Software & House Design Workbench Study",
    "description": "Dark walnut-and-obsidian citizen study with golden scroll shelving niches, inlaid astrolabe horological drafting table, and triple floating #050505 vault-video command screens.",
    "resolution": "2560x1440 (16:9 2K)",
    "bytes": 399823,
    "sha256": "e756c2eab99aef69aa9845ebbb9d97e118b0b1b6b9eda999887842fff1d7f092",
    "peopleOrFacesCount": 0,
    "watermarksOrLabelsCount": 0
  }
]);

const DEFAULT_MANIFEST_URL = "./provadia_v65_2_every_home_and_175_rooms_interior_manifest.json";

export async function loadProvadiaV652InteriorManifest(manifestUrl = DEFAULT_MANIFEST_URL) {
  const res = await fetch(manifestUrl, { credentials: "same-origin" });
  if (!res.ok) throw new Error(`PROVADIA v65.2 manifest load failed: ${res.status}`);
  return await res.json();
}

export function resolveSpaceFromLocation(manifest, loc = window.location) {
  if (!manifest || !Array.isArray(manifest.decoratedSpaces)) return null;
  const params = new URLSearchParams(loc.search || "");
  const skyUnit = params.get("skyUnit");
  const homeId = params.get("home");
  const interiorId = params.get("interior");
  const roomNum = params.get("room");
  const path = loc.pathname || "";

  if (skyUnit) {
    const hit = manifest.decoratedSpaces.find(s => s.spaceId === skyUnit);
    if (hit) return hit;
  }
  if (homeId) {
    const hit = manifest.decoratedSpaces.find(s => s.spaceId === homeId);
    if (hit) return hit;
  }
  if (interiorId) {
    const hit = manifest.decoratedSpaces.find(s => s.spaceId === interiorId || (s.route && s.route.includes(interiorId)));
    if (hit) return hit;
  }
  if (path.endsWith("/my_home.html") || path === "/my_home") {
    return manifest.decoratedSpaces.find(s => s.spaceId === "WA13-HOME-01") || manifest.decoratedSpaces[0];
  }
  const wMatch = path.match(/\/(w\d{2})/i) || path.match(/\/worlds\/(w\d{2})/i);
  if (wMatch) {
    const wCode = wMatch[1].toUpperCase();
    const rNum = Number(roomNum || 1);
    return manifest.decoratedSpaces.find(s => s.worldCode === wCode && s.roomNum === rNum)
        || manifest.decoratedSpaces.find(s => s.worldCode === wCode);
  }
  return manifest.decoratedSpaces[0] || null;
}

export function mountProvadiaV652InteriorPortal(options = {}) {
  const {
    manifestUrl = DEFAULT_MANIFEST_URL,
    plateBaseUrl = "./",
    mountSelector = "body",
    autoOpenOnMyHome = false
  } = options;

  const host = document.querySelector(mountSelector) || document.body;
  if (!host || document.getElementById("pv-v65-2-interior-root")) return null;

  const root = document.createElement("div");
  root.id = "pv-v65-2-interior-root";
  root.setAttribute("data-version", "65.2.0");
  root.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:9994;font-family:Inter,system-ui,sans-serif;";

  const pill = document.createElement("button");
  pill.type = "button";
  pill.id = "pv-v65-2-enter-interior-btn";
  pill.textContent = "Enter 2K Living Interior · Citizen Passport";
  pill.style.cssText = "background:linear-gradient(135deg,#111216,#1b1710);color:#f5d27a;border:1px solid rgba(245,210,122,0.55);border-radius:999px;padding:10px 18px;font-size:13px;font-weight:600;letter-spacing:0.03em;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,0.65);";
  root.appendChild(pill);

  const modal = document.createElement("div");
  modal.id = "pv-v65-2-interior-drawer";
  modal.style.cssText = "display:none;position:fixed;inset:0;z-index:9995;background:rgba(5,5,5,0.92);backdrop-filter:blur(12px);color:#f4efe4;overflow:auto;padding:24px;";
  root.appendChild(modal);
  host.appendChild(root);

  let cachedManifest = null;

  async function openInterior() {
    modal.style.display = "block";
    if (!cachedManifest) {
      try {
        cachedManifest = await loadProvadiaV652InteriorManifest(manifestUrl);
      } catch (err) {
        modal.innerHTML = `<div style="max-width:640px;margin:60px auto;padding:24px;border:1px solid #d4af37;border-radius:16px;background:#0a0a0d;">
          <h3 style="margin:0 0 8px;color:#f5d27a;">Citizen Passport · Interior Suite Offline</h3>
          <p style="margin:0 0 16px;font-size:14px;color:#ccc;">${String(err.message || err)}</p>
          <button id="pv-v65-2-close-err" style="padding:8px 16px;background:#d4af37;color:#050505;border:0;border-radius:8px;font-weight:700;cursor:pointer;">Close</button>
        </div>`;
        const b = document.getElementById("pv-v65-2-close-err");
        if (b) b.addEventListener("click", () => { modal.style.display = "none"; });
        return;
      }
    }
    const space = resolveSpaceFromLocation(cachedManifest) || cachedManifest.decoratedSpaces[0];
    renderSpaceModal(space);
  }

  function renderSpaceModal(space) {
    const d = space.interiorDesign;
    const plateSrc = plateBaseUrl.replace(/\/?$/, "/") + d.primaryInteriorPlate;
    const framesHtml = d.livingVideoWallFrames.map((f) => `
      <div style="background:#050505;border:1px solid rgba(212,175,55,0.5);border-radius:12px;padding:12px;">
        <div style="font-size:11px;color:#d4af37;font-weight:700;margin-bottom:4px;">${f.slot} · #050505 30FPS</div>
        <div style="font-size:13px;font-weight:600;color:#fff;margin-bottom:4px;">${f.video.title}</div>
        <div style="font-size:11px;color:#9ca3af;">SKU: ${f.video.catalogSku} · ${f.video.resolution}</div>
      </div>`).join("");

    modal.innerHTML = `
      <div style="max-width:1180px;margin:0 auto;background:#090a0e;border:1px solid rgba(212,175,55,0.45);border-radius:20px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,0.85);">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:16px 22px;border-bottom:1px solid rgba(212,175,55,0.22);">
          <div>
            <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#d4af37;">Citizen Passport · ${space.spaceId}</span>
            <h2 style="margin:4px 0 0;font-size:20px;color:#fff;">${space.title}</h2>
          </div>
          <button id="pv-v65-2-close-btn" style="padding:8px 16px;border-radius:999px;border:1px solid rgba(212,175,55,0.45);background:#14151c;color:#f5d27a;cursor:pointer;font-weight:600;">Exit Interior</button>
        </div>
        <div style="position:relative;background:#050505;aspect-ratio:16/9;overflow:hidden;">
          <img src="${plateSrc}" alt="${space.title}" style="width:100%;height:100%;object-fit:cover;display:block;" />
        </div>
        <div style="padding:20px 22px;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px;">
          ${framesHtml}
        </div>
        <div style="padding:14px 22px 20px;display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;border-top:1px solid rgba(212,175,55,0.18);">
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button data-act="nft" style="padding:10px 16px;border-radius:10px;border:0;background:linear-gradient(135deg,#d4af37,#f5d27a);color:#050505;font-weight:700;cursor:pointer;">Mint Frame as 1/1 NFT (Rehearsal)</button>
            <button data-act="soft" style="padding:10px 16px;border-radius:10px;border:1px solid #d4af37;background:#11131a;color:#f5d27a;font-weight:600;cursor:pointer;">Build Custom Software From Video</button>
            <button data-act="house" style="padding:10px 16px;border-radius:10px;border:1px solid rgba(255,255,255,0.25);background:#161923;color:#fff;font-weight:600;cursor:pointer;">Apply Design to My House</button>
          </div>
          <span style="font-size:12px;color:#9ca3af;">A PROVADIA Production.</span>
        </div>
        <div id="pv-v65-2-status-toast" style="display:none;margin:0 22px 18px;padding:12px 16px;border-radius:10px;background:rgba(212,175,55,0.14);border:1px solid rgba(212,175,55,0.45);color:#f5d27a;font-size:13px;"></div>
      </div>`;

    document.getElementById("pv-v65-2-close-btn").addEventListener("click", () => { modal.style.display = "none"; });
    modal.querySelectorAll("button[data-act]").forEach(btn => {
      btn.addEventListener("click", () => {
        const act = btn.getAttribute("data-act");
        const toast = document.getElementById("pv-v65-2-status-toast");
        toast.style.display = "block";
        if (act === "nft") {
          toast.textContent = `FVR-19 Rehearsal Deed Staged for ${space.spaceId} (${d.livingVideoWallFrames[0].video.catalogSku}) on Sovereign Chain 777111 · signAllowed: false · Citizen Passport.`;
        } else if (act === "soft") {
          toast.textContent = `WA06 Custom Living Software Quote Staged from ${d.livingVideoWallFrames[0].video.catalogSku} · Tier A $149 ($134.10 Coin) / Tier B $399 ($359.10 Coin) · $0.00 Cloud Burn.`;
        } else {
          try {
            localStorage.setItem("provadia_v65_2_active_house_design", JSON.stringify({ spaceId: space.spaceId, plate: d.primaryInteriorPlate, updatedAt: "2026-12-18" }));
          } catch (_) {}
          toast.textContent = `Applied ${d.primaryInteriorPlate} & 3 #050505 Living Video Wall Frames to Citizen Passport Home (/my_home.html) at $0.00 cloud burn.`;
        }
      });
    });
  }

  pill.addEventListener("click", openInterior);
  if (autoOpenOnMyHome && (window.location.pathname || "").endsWith("/my_home.html")) {
    openInterior();
  }
  return { root, openInterior };
}
