/**
 * PROVADIA v65.6 — Non-Destructive Three.js Runtime Drop-In ES Module
 * Animated 3D Citizens & Free 10-Skin Dual Avatar Wardrobe ($0.00 Citizen Birthright Forever)
 *
 * Mounts onto:
 *   - Personal Citizen Hub `/my_home.html` (Full Dual Slot A + Slot B 10-Skin Wardrobe Selector & Signed Passport JSON)
 *   - Live 3D City & World Scenes (`/` Mechanical World Hub, `/w15_agents.html`, `/living_solnik/`, 108+ Realms)
 *
 * ZERO-TOUCH CONSTITUTIONAL FIREWALL:
 *   - Modifies 0 / 17 frozen files in BLUEPRINT_LOCK.json (1ux20SZLyxetRxiEyukpCA8--SpF7aDbf)
 *   - Hooks THREE.Scene.prototype.onBeforeRender (verified v65.5 zero-touch scene capture),
 *     window.__PROVADIA_LIVE_SCENE__, and `provadia:scene-ready` without monkey-patching fetch or XHR.
 *   - Upgrades stiff unarticulated block/cylinder NPCs in-memory to smooth 23-28 joint articulated 3D citizens.
 *   - Public Identity: "Citizen Passport" ONLY (0 personal founder names or emails)
 *   - Cinema Credit: "A PROVADIA Production." ONLY | $0.00 Cloud Burn | $0.00 Forever on all 10 Skins.
 */

/**
 * PROVADIA v65.6 — Shared Articulated 3D Character, Creature & Plaza Crowd Core (v1.1 Refined PBR & Zero-Blowout Exposure)
 * Powers:
 *  1) 6 Bespoke 2K (2560x1440) Stylized 3D Wardrobe Showcase Plates
 *  2) Self-Contained Offline 60fps Personal Hub Wardrobe & Crowd Studio HTML
 *  3) Non-Destructive Three.js Runtime Drop-In Module (/my_home.html & In-City HUD)
 *  4) 12.00s 1080p30 Showcase MP4
 */
(function (globalScope) {
  "use strict";

  const TEN_FREE_SKINS = [
    {
      id: "SKIN-01",
      code: "SOLNIK_MCR0150",
      slotNumber: 1,
      name: "Solnik MCR-0150",
      subtitle: "2,400-Particle 24k-Gold & Sapphire Horological Keeper",
      archetype: "Horological Particle Golem",
      homeWorld: "W15 AI Workforce & W01 Eternal Archive",
      questAnchor: "Q-W01-01",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#f5c85b",
      secondaryHex: "#00e5ff",
      accentHex: "#1a2844",
      heightMeters: 1.88,
      jointCount: 24,
      particleCount: 2400,
      plateFile: "AVATAR_PLATE_01_SOLNIK_MCR0150_AND_ANIMATED_NORA_STYLIZED_3D_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Clockwork_Observatory.mp4",
        driveId: "1Dcnt18xTDHP_t3dKuGoeqHr4vC3ububk",
        sha256: "faaae6b51f277f0e59c8d3c5fe3af54a2b1cc9b4c0a0764e48218c2654b07a23"
      },
      rpgPerk: "Offline Built-In Mind + 2,400 bone-tracked golden tourbillon particles illuminating hidden Chronicle steles."
    },
    {
      id: "SKIN-02",
      code: "ANIMATED_NORA_3D",
      slotNumber: 2,
      name: "Animated Nora",
      subtitle: "Stylized 3D Animated Chronicle Explorer with Glowing Halite-Gold Ring",
      archetype: "Stylized 3D Cinema Explorer",
      homeWorld: "W18/WA13 Personal Citizen Hub & City 03 Solnitsata",
      questAnchor: "Q-W05-01",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#f5d478",
      secondaryHex: "#ffae42",
      accentHex: "#141824",
      heightMeters: 1.72,
      jointCount: 24,
      particleCount: 160,
      plateFile: "AVATAR_PLATE_01_SOLNIK_MCR0150_AND_ANIMATED_NORA_STYLIZED_3D_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Orichalcum.mp4",
        driveId: "18HxsXxvY14WdvNOSHTo3Dw8YuL7J9V6A",
        sha256: "77737811e63aedbf5227277f8613236d217d4d0a13b1dddbe4e2dff7ab988eb0"
      },
      rpgPerk: "Stylized 3D Chronicle coat & radiant Halite-Gold Ring resonating with two-way movie & Living Book clues."
    },
    {
      id: "SKIN-03",
      code: "IVO_V44_CYBORG",
      slotNumber: 3,
      name: "Ivo v44 Hybrid Cyborg",
      subtitle: "Weta-Grade 4-Element Brushed-Gold, Obsidian & Cyan Armor (<82.0% Halite Shunt)",
      archetype: "Weta-Grade Hybrid Cyborg",
      homeWorld: "W06 Software Factory & W09 Chamber of Trust",
      questAnchor: "Q-W09-04",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#00e5ff",
      secondaryHex: "#d8b25c",
      accentHex: "#0b0f17",
      heightMeters: 1.94,
      jointCount: 23,
      particleCount: 220,
      plateFile: "AVATAR_PLATE_02_IVO_V44_CYBORG_AND_AURELIAN_VALKYRIE_KNIGHT_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Roman_Dodecahedron.mp4",
        driveId: "1dwoffApaBNAwMq_jLqnVP6wrzWb56LlW",
        sha256: "de0035f3f21c2a7f9e87c0aee511db63473cdca5c1e45fe02b8efa93d1ecac3d"
      },
      rpgPerk: "25/25/25/25 4-element balance chassis with deterministic <82.0% safety shunt crystallizing hexagonal salt stepping-stones."
    },
    {
      id: "SKIN-04",
      code: "AURELIAN_SOLAR_KNIGHT",
      slotNumber: 4,
      name: "Aurelian Solar Knight",
      subtitle: "Fluted Carrara-Marble & 24k Varna-Gold Winged Guardian",
      archetype: "Winged Marble-Gold Sentinel",
      homeWorld: "City 02 Aurelia & W13 Piazza",
      questAnchor: "Q-W13-02",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#e6dfd3",
      secondaryHex: "#f5c85b",
      accentHex: "#ff9d2e",
      heightMeters: 2.02,
      jointCount: 26,
      particleCount: 160,
      plateFile: "AVATAR_PLATE_02_IVO_V44_CYBORG_AND_AURELIAN_VALKYRIE_KNIGHT_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Bronze_Coin_Separation.mp4",
        driveId: "1DhHVIn3O6yYXasxp53tRuQ7CLJ6N3Leg",
        sha256: "f75eca1a55991f8544030e9bcd3059f6187c2d9ebad0a713163cfa0073c4bb56"
      },
      rpgPerk: "Articulated 12-pinion 24k Varna-gold mechanical wings and fluted Carrara-marble aegis."
    },
    {
      id: "SKIN-05",
      code: "SHAMIR_EMERALD_DRAGON",
      slotNumber: 5,
      name: "Shamir Emerald Dragon-Kin",
      subtitle: "Prismatic Translucent Emerald Quartz & Cyan Mythic Creature",
      archetype: "Mythic Crystal Dragon-Kin",
      homeWorld: "IA-21 Emerald Crystal City & W02 Living Mint",
      questAnchor: "Q-W02-07",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#19e699",
      secondaryHex: "#00f0ff",
      accentHex: "#d8b25c",
      heightMeters: 2.06,
      jointCount: 28,
      particleCount: 240,
      plateFile: "AVATAR_PLATE_03_SHAMIR_EMERALD_DRAGON_AND_LYCURGUS_ALCHEMIST_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Shamir_Green_Artifact.mp4",
        driveId: "1q39sfxBSK6-LaX57myQD2tbme1b10t8G",
        sha256: "902b0f879d42e3e415d9c586f9454a384f5c299d38dc2dbf1f2769e437deddaa"
      },
      rpgPerk: "Prismatic Shamir emerald-quartz wings, 5-jointed crystal tail, and refractive acoustic stone-carving beam."
    },
    {
      id: "SKIN-06",
      code: "LYCURGUS_ALCHEMIST",
      slotNumber: 6,
      name: "Lycurgus Dichroic Alchemist",
      subtitle: "Color-Shifting Ruby-to-Jade Nanogold Clockwork Mage",
      archetype: "Dichroic Clockwork Mage",
      homeWorld: "W07 Harmonic Observatory & W08 Antikythera",
      questAnchor: "Q-W07-05",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#e0245e",
      secondaryHex: "#20e898",
      accentHex: "#f5c85b",
      heightMeters: 1.85,
      jointCount: 24,
      particleCount: 200,
      plateFile: "AVATAR_PLATE_03_SHAMIR_EMERALD_DRAGON_AND_LYCURGUS_ALCHEMIST_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Lycurgus_Cup.mp4",
        driveId: "1cGW_5Bb85dWEobjzG4hX-yu5KZHM3xGp",
        sha256: "e50b1224ba60cabf50c0793881fd91efafd5836da4c04ec9fac9e8baad84b1be"
      },
      rpgPerk: "Colloidal nanogold-silver dichroic robes shifting from imperial ruby to emerald jade under directional light."
    },
    {
      id: "SKIN-07",
      code: "FROSTHEIM_AURORA_WOLF",
      slotNumber: 7,
      name: "Frostheim Aurora Wolf-Sentinel",
      subtitle: "Crystalline Ice-Sapphire & Silver Astral Creature",
      archetype: "Astral Wolf-Sentinel",
      homeWorld: "IA-23 Frostheim & W14 Living Heart",
      questAnchor: "Q-W14-03",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#58c8ff",
      secondaryHex: "#b47cff",
      accentHex: "#c8daf2",
      heightMeters: 1.96,
      jointCount: 26,
      particleCount: 260,
      plateFile: "AVATAR_PLATE_04_FROSTHEIM_AURORA_WOLF_AND_ABYSSIA_REEF_SIREN_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Three_Portals.mp4",
        driveId: "1lUEw0CM5Eq-ZYbYBS1K0BmPr6a0gXiQX",
        sha256: "0356314e35d204f2cf6703f091aace19a711a1fc793e0cefe90659b5f2ddd03a"
      },
      rpgPerk: "Faceted ice-sapphire lupine armor, silver filigree pauldrons, and flowing aurora borealis light ribbons."
    },
    {
      id: "SKIN-08",
      code: "ABYSSIA_NAVIGATOR",
      slotNumber: 8,
      name: "Abyssia Bioluminescent Navigator",
      subtitle: "Mother-of-Pearl & Turquoise Deep-Ocean Explorer",
      archetype: "Deep-Ocean Elemental Construct",
      homeWorld: "City 01 Atlantis, City 08 Abyssia & IA-22 Coral Kingdom",
      questAnchor: "Q-W04-08",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#00f5d4",
      secondaryHex: "#c8dce8",
      accentHex: "#0088cc",
      heightMeters: 1.82,
      jointCount: 25,
      particleCount: 220,
      plateFile: "AVATAR_PLATE_04_FROSTHEIM_AURORA_WOLF_AND_ABYSSIA_REEF_SIREN_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Miniature_Civilization_Cylinder.mp4",
        driveId: "1-OprhZZo8UR9o16YHr0JylVMBLnUpy4-",
        sha256: "c33c646a7514a4a7a985141645e1b56c6a7762e0a7c5ff9e5baa098dee6b2690"
      },
      rpgPerk: "Nacreous mother-of-pearl plates, undulating turquoise bioluminescent fin-mantle, and golden trident compass."
    },
    {
      id: "SKIN-09",
      code: "KRYPTARA_STAR_FORGER",
      slotNumber: 9,
      name: "KRYPTARA Cosmic Star-Forger",
      subtitle: "Ancient-Alien Smoked Obsidian & Floating Astrolabe Halo Being",
      archetype: "Celestial Astrolabe Construct",
      homeWorld: "W29 The Sovereign Shield & CP-01 Kryptara",
      questAnchor: "Q-W29-09",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#f5c85b",
      secondaryHex: "#9b66ff",
      accentHex: "#090b12",
      heightMeters: 2.10,
      jointCount: 25,
      particleCount: 340,
      plateFile: "AVATAR_PLATE_05_KRYPTARA_STAR_FORGER_AND_VASILISA_FIREBIRD_2K.jpg",
      vaultVideoRef: {
        title: "GUARDIAN_FILM_SHOWCASE_001_Antikythera.mp4",
        driveId: "1JUSU9aJOexBdAgzHjnX4W4A3jtZ3ZAen",
        sha256: "8ebcb63e2a83b6dc8af4d035096c55a42226bb5591d5e1ab060220fed81944dd"
      },
      rpgPerk: "Levitating smoked-obsidian monolith armor over a nebula starfield core crowned by 3 gyroscope astrolabe halos."
    },
    {
      id: "SKIN-10",
      code: "VASILISA_FIREBIRD",
      slotNumber: 10,
      name: "Vasilisa Firebird Phoenix",
      subtitle: "Radiant Molten-Gold Feather & Ember Fairy-Tale Creature",
      archetype: "Mythic Molten-Gold Phoenix",
      homeWorld: "Living Book Fairy-Tale Worlds & W25 Idea Foundry",
      questAnchor: "Q-W25-10",
      priceUsd: 0.0,
      priceLabel: "$0.00 FREE FOREVER",
      primaryHex: "#ffbe3b",
      secondaryHex: "#ff4518",
      accentHex: "#fff0a8",
      heightMeters: 1.98,
      jointCount: 28,
      particleCount: 320,
      plateFile: "AVATAR_PLATE_05_KRYPTARA_STAR_FORGER_AND_VASILISA_FIREBIRD_2K.jpg",
      vaultVideoRef: {
        title: "LIVING_PRODUCT_REFERENCE_SCROLL_501_2026-11-28.mp4",
        driveId: "1Ekms-VG3AnZOXVUxnthYC5340c3S1TA-",
        sha256: "1e90fb60f1d0980c6b7841d1ab95f6365272420256fe0668f2fbc9064f09a73a"
      },
      rpgPerk: "Sculpted 24k molten-gold plumage, articulated 14-feather solar wingspan, and trailing fairy-tale ember sparks."
    }
  ];

  const ANIMATION_STATES = [
    { id: "Idle_Breathing", label: "Idle Breathing", desc: "Natural ribcage breathing, subtle hip weight-shift, head micro-gaze & halo/wing poise." },
    { id: "Natural_Walk_Cycle", label: "Natural Walk Cycle", desc: "Counter-rotated pelvis & shoulders, smooth knee/ankle heel-toe roll & secondary coat/wing follow-through." },
    { id: "Wave_Greeting", label: "Wave Greeting", desc: "Warm civic greeting with raised articulated arm, wrist wave, torso lean & glowing ring/crest pulse." },
    { id: "RPG_Quest_Scan", label: "RPG Quest Scan", desc: "Raises palm to project a 24k-gold & cyan 290-Quest hologram scan matrix & rotating floor clue reticle." },
    { id: "Companion_Follow", label: "Companion Follow", desc: "Coordinated Slot B Citizen lead walk with Slot A AI Companion flanking smoothly at 1.35m stride sync." }
  ];

  function createRadialGlowTexture(THREE, innerRgba, midRgba, outerRgba) {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    g.addColorStop(0.0, innerRgba);
    g.addColorStop(0.38, midRgba);
    g.addColorStop(1.0, outerRgba);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createPedestalDialTexture(THREE, accentHex) {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#040507";
    ctx.fillRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;

    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 248);
    bg.addColorStop(0, "#101521");
    bg.addColorStop(0.7, "#06080c");
    bg.addColorStop(1, "#030406");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, 248, 0, Math.PI * 2);
    ctx.fill();

    const radii = [238, 218, 186, 148, 102, 58];
    radii.forEach((r, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? "rgba(216, 178, 92, 0.88)" : accentHex;
      ctx.lineWidth = idx === 0 ? 4 : 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const r1 = i % 5 === 0 ? 194 : 206;
      const r2 = 216;
      ctx.strokeStyle = i % 5 === 0 ? "#f5c85b" : "rgba(216, 178, 92, 0.45)";
      ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = i % 3 === 0 ? "rgba(245, 200, 91, 0.65)" : "rgba(0, 229, 255, 0.28)";
      ctx.lineWidth = i % 3 === 0 ? 2.0 : 1.0;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60);
      ctx.lineTo(cx + Math.cos(a) * 182, cy + Math.sin(a) * 182);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function buildHorologicalPedestal(THREE, accentHex) {
    const group = new THREE.Group();
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4aa4c,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14
    });
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x06080c,
      metalness: 0.65,
      roughness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1
    });
    const glowMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex || "#00e5ff"),
      emissive: new THREE.Color(accentHex || "#00e5ff"),
      emissiveIntensity: 1.45,
      roughness: 0.2
    });

    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.09, 64), obsidianMat);
    base1.position.y = -0.045;
    group.add(base1);

    const goldRim1 = new THREE.Mesh(new THREE.TorusGeometry(1.21, 0.022, 16, 72), goldMat);
    goldRim1.rotation.x = Math.PI / 2;
    goldRim1.position.y = -0.01;
    group.add(goldRim1);

    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 1.08, 0.07, 64), obsidianMat);
    base2.position.y = 0.025;
    group.add(base2);

    const goldRim2 = new THREE.Mesh(new THREE.TorusGeometry(0.99, 0.018, 16, 72), goldMat);
    goldRim2.rotation.x = Math.PI / 2;
    goldRim2.position.y = 0.06;
    group.add(goldRim2);

    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.011, 12, 72), glowMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.064;
    group.add(glowRing);

    const dialTex = createPedestalDialTexture(THREE, accentHex || "#00e5ff");
    const dialMat = new THREE.MeshStandardMaterial({
      map: dialTex,
      roughness: 0.32,
      metalness: 0.55,
      emissive: new THREE.Color(accentHex || "#d8b25c"),
      emissiveMap: dialTex,
      emissiveIntensity: 0.42
    });
    const dialDisc = new THREE.Mesh(new THREE.CircleGeometry(0.95, 64), dialMat);
    dialDisc.rotation.x = -Math.PI / 2;
    dialDisc.position.y = 0.062;
    group.add(dialDisc);

    group.userData.dialDisc = dialDisc;
    group.userData.glowRing = glowRing;
    return group;
  }

  function makeLathe(THREE, pts, segs) {
    const v2 = pts.map((p) => new THREE.Vector2(p[0], p[1]));
    return new THREE.LatheGeometry(v2, segs || 28);
  }

  function makeFeatherBlade(THREE, length, width, thickness) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(width * 0.65, length * 0.35, width * 0.22, length * 0.85);
    shape.quadraticCurveTo(0, length * 1.04, -width * 0.18, length * 0.82);
    shape.quadraticCurveTo(-width * 0.45, length * 0.32, 0, 0);
    return new THREE.ExtrudeGeometry(shape, {
      depth: thickness || 0.014,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2
    });
  }

  function buildArticulatedAvatarRig(THREE, skinId, opts) {
    const options = opts || {};
    const skin = TEN_FREE_SKINS.find((s) => s.id === skinId) || TEN_FREE_SKINS[0];
    const detailScale = options.crowdLod ? 0.65 : 1.0;
    const segs = options.crowdLod ? 16 : 28;

    const root = new THREE.Group();
    root.name = "PROVADIA_AVATAR_" + skin.id;

    // Controlled zero-blowout luxury PBR materials
    const matGold24k = new THREE.MeshPhysicalMaterial({
      color: 0xd8ad48,
      metalness: 0.90,
      roughness: 0.24,
      clearcoat: 0.8,
      clearcoatRoughness: 0.16
    });
    const matDarkObsidian = new THREE.MeshPhysicalMaterial({
      color: 0x0c1018,
      metalness: 0.72,
      roughness: 0.26,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16
    });
    const matMarble = new THREE.MeshPhysicalMaterial({
      color: 0xc9c1b4,
      metalness: 0.06,
      roughness: 0.34,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22
    });
    const matSilver = new THREE.MeshPhysicalMaterial({
      color: 0x9fb2cc,
      metalness: 0.85,
      roughness: 0.24,
      clearcoat: 0.75
    });

    let matBodyPrimary = matDarkObsidian;
    let matBodyArmor = matGold24k;
    let matGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color(skin.secondaryHex),
      emissive: new THREE.Color(skin.secondaryHex),
      emissiveIntensity: 1.55,
      roughness: 0.2,
      metalness: 0.15
    });

    if (skin.id === "SKIN-01") {
      matBodyPrimary = new THREE.MeshPhysicalMaterial({
        color: 0x102a52,
        metalness: 0.45,
        roughness: 0.18,
        transmission: 0.45,
        thickness: 0.8,
        ior: 1.52,
        clearcoat: 0.9,
        emissive: 0x061630,
        emissiveIntensity: 0.45
      });
      matBodyArmor = matGold24k;
    } else if (skin.id === "SKIN-02") {
      // Animated Nora: Rich deep midnight-obsidian Chronicle Explorer tailored coat (distinct against golden trim!)
      matBodyPrimary = new THREE.MeshPhysicalMaterial({
        color: 0x111726,
        metalness: 0.18,
        roughness: 0.52,
        sheen: 0.35,
        sheenColor: new THREE.Color(0x52688f),
        clearcoat: 0.2
      });
      matBodyArmor = matGold24k;
      matGlow = new THREE.MeshStandardMaterial({
        color: 0xffdf78,
        emissive: 0xffb830,
        emissiveIntensity: 1.85,
        roughness: 0.15
      });
    } else if (skin.id === "SKIN-03") {
      matBodyPrimary = new THREE.MeshPhysicalMaterial({
        color: 0x111620,
        metalness: 0.84,
        roughness: 0.24,
        clearcoat: 0.85
      });
      matBodyArmor = matGold24k;
      matGlow = new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        emissive: 0x00d2ff,
        emissiveIntensity: 1.75,
        roughness: 0.15
      });
    } else if (skin.id === "SKIN-04") {
      matBodyPrimary = matMarble;
      matBodyArmor = matGold24k;
      matGlow = new THREE.MeshStandardMaterial({
        color: 0xffcc5c,
        emissive: 0xf59e1d,
        emissiveIntensity: 1.5
      });
    } else if (skin.id === "SKIN-05") {
      matBodyPrimary = new THREE.MeshPhysicalMaterial({
        color: 0x0cb874,
        metalness: 0.24,
        roughness: 0.18,
        transmission: 0.48,
        thickness: 1.0,
        ior: 1.56,
        iridescence: 0.8,
        clearcoat: 0.9,
        emissive: 0x032e1b,
        emissiveIntensity: 0.5
      });
      matBodyArmor = matGold24k;
      matGlow = new THREE.MeshStandardMaterial({
        color: 0x24f5b8,
        emissive: 0x00d8a8,
        emissiveIntensity: 1.65
      });
    } else if (skin.id === "SKIN-06") {
      matBodyPrimary = new THREE.MeshPhysicalMaterial({
        color: 0xa8123c,
        metalness: 0.35,
        roughness: 0.22,
        transmission: 0.32,
        thickness: 0.8,
        iridescence: 1.0,
        iridescenceIOR: 2.1,
        sheen: 0.85,
        sheenColor: new THREE.Color(0x16d98a),
        clearcoat: 0.9,
        emissive: 0x240510,
        emissiveIntensity: 0.45
      });
      matBodyArmor = matGold24k;
      matGlow = new THREE.MeshStandardMaterial({
        color: 0x22f0a0,
        emissive: 0x14d488,
        emissiveIntensity: 1.65
      });
    } else if (skin.id === "SKIN-07") {
      matBodyPrimary = new THREE.MeshPhysicalMaterial({
        color: 0x288ce0,
        metalness: 0.28,
        roughness: 0.18,
        transmission: 0.48,
        thickness: 0.9,
        ior: 1.49,
        iridescence: 0.85,
        clearcoat: 0.9,
        emissive: 0x082040,
        emissiveIntensity: 0.45
      });
      matBodyArmor = matSilver;
      matGlow = new THREE.MeshStandardMaterial({
        color: 0x70e4ff,
        emissive: 0x42c2ff,
        emissiveIntensity: 1.6
      });
    } else if (skin.id === "SKIN-08") {
      // Abyssia: Controlled mother-of-pearl teal-nacre (zero white blowout!)
      matBodyPrimary = new THREE.MeshPhysicalMaterial({
        color: 0x7fc4cc,
        metalness: 0.32,
        roughness: 0.26,
        iridescence: 1.0,
        iridescenceIOR: 1.8,
        sheen: 0.7,
        sheenColor: new THREE.Color(0xffb8e6),
        clearcoat: 0.85
      });
      matBodyArmor = new THREE.MeshPhysicalMaterial({
        color: 0x0b586b,
        metalness: 0.72,
        roughness: 0.24,
        clearcoat: 0.9
      });
      matGlow = new THREE.MeshStandardMaterial({
        color: 0x00f5d4,
        emissive: 0x00d9bc,
        emissiveIntensity: 1.65
      });
    } else if (skin.id === "SKIN-09") {
      matBodyPrimary = new THREE.MeshPhysicalMaterial({
        color: 0x090c14,
        metalness: 0.82,
        roughness: 0.18,
        clearcoat: 0.95
      });
      matBodyArmor = matGold24k;
      matGlow = new THREE.MeshStandardMaterial({
        color: 0xb580ff,
        emissive: 0x8d42ff,
        emissiveIntensity: 1.75
      });
    } else if (skin.id === "SKIN-10") {
      matBodyPrimary = matGold24k;
      matBodyArmor = new THREE.MeshPhysicalMaterial({
        color: 0xc93210,
        metalness: 0.65,
        roughness: 0.22,
        iridescence: 0.8,
        clearcoat: 0.9,
        emissive: 0x3b0b00,
        emissiveIntensity: 0.55
      });
      matGlow = new THREE.MeshStandardMaterial({
        color: 0xffc845,
        emissive: 0xff6a14,
        emissiveIntensity: 1.75
      });
    }

    const pelvisPivot = new THREE.Group();
    pelvisPivot.position.set(0, 0.96, 0);
    root.add(pelvisPivot);

    const pelvisMesh = new THREE.Mesh(
      makeLathe(THREE, [[0.01, -0.11], [0.16, -0.08], [0.19, 0.0], [0.17, 0.08], [0.01, 0.10]], segs),
      matBodyPrimary
    );
    pelvisPivot.add(pelvisMesh);

    const beltRing = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.022, 12, segs), matBodyArmor);
    beltRing.rotation.x = Math.PI / 2;
    beltRing.position.y = 0.04;
    pelvisPivot.add(beltRing);

    const beltBuckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 1), matGlow);
    beltBuckle.position.set(0, 0.04, 0.19);
    pelvisPivot.add(beltBuckle);

    const coatTailGroup = new THREE.Group();
    pelvisPivot.add(coatTailGroup);
    if (["SKIN-02", "SKIN-04", "SKIN-06", "SKIN-08", "SKIN-09"].includes(skin.id)) {
      const skirtLen = skin.id === "SKIN-06" ? 0.68 : 0.48;
      const skirtGeom = new THREE.CylinderGeometry(0.185, 0.34, skirtLen, segs, 4, true, Math.PI * 0.22, Math.PI * 1.56);
      const skirtMat = matBodyPrimary.clone();
      skirtMat.side = THREE.DoubleSide;
      const skirtMesh = new THREE.Mesh(skirtGeom, skirtMat);
      skirtMesh.rotation.y = Math.PI;
      skirtMesh.position.y = -skirtLen * 0.5;
      coatTailGroup.add(skirtMesh);

      const hemRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.335, 0.012, 10, segs, Math.PI * 1.55),
        matBodyArmor
      );
      hemRim.rotation.x = Math.PI / 2;
      hemRim.rotation.z = Math.PI * 0.72;
      hemRim.position.y = -skirtLen;
      coatTailGroup.add(hemRim);
    }

    const spinePivot = new THREE.Group();
    spinePivot.position.set(0, 0.08, 0);
    pelvisPivot.add(spinePivot);

    const chestPivot = new THREE.Group();
    chestPivot.position.set(0, 0.14, 0);
    spinePivot.add(chestPivot);

    const isSlender = skin.id === "SKIN-02" || skin.id === "SKIN-08" || skin.id === "SKIN-10";
    const chestW = isSlender ? 0.195 : 0.245;
    const waistW = isSlender ? 0.135 : 0.168;
    const torsoMesh = new THREE.Mesh(
      makeLathe(
        THREE,
        [
          [0.01, -0.14],
          [waistW, -0.10],
          [waistW * 1.06, 0.02],
          [chestW, 0.18],
          [chestW * 0.92, 0.30],
          [0.09, 0.35],
          [0.01, 0.36]
        ],
        segs
      ),
      matBodyPrimary
    );
    torsoMesh.scale.set(1.08, 1.0, 0.78);
    chestPivot.add(torsoMesh);

    // Fluted armor ribs on Solar Knight & Ivo v44
    if (["SKIN-03", "SKIN-04", "SKIN-09"].includes(skin.id)) {
      [0.06, 0.16, 0.25].forEach((ry, idx) => {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(chestW * (0.85 + idx * 0.06), 0.011, 10, 28), matBodyArmor);
        rib.rotation.x = Math.PI / 2;
        rib.scale.set(1.06, 0.78, 1.0);
        rib.position.y = ry;
        chestPivot.add(rib);
      });
    }

    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 12, segs), matBodyArmor);
    collarRing.rotation.x = Math.PI / 2 + 0.18;
    collarRing.position.set(0, 0.32, 0.01);
    chestPivot.add(collarRing);

    const coreFrame = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.013, 12, 28), matBodyArmor);
    coreFrame.position.set(0, 0.18, chestW * 0.79);
    chestPivot.add(coreFrame);

    const coreGem = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.044, 1),
      skin.id === "SKIN-02" ? matGold24k : matGlow
    );
    coreGem.position.set(0, 0.18, chestW * 0.80);
    chestPivot.add(coreGem);

    if (skin.id === "SKIN-02") {
      // Gold coat lapels + brass astrolabe cross-body satchel
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.013, 10, 32), matGold24k);
      strap.scale.set(0.86, 1.25, 0.66);
      strap.rotation.z = 0.62;
      strap.position.set(0, 0.12, 0);
      chestPivot.add(strap);

      const satchel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.06), matGold24k);
      satchel.position.set(-0.20, -0.14, 0.06);
      satchel.rotation.z = 0.18;
      chestPivot.add(satchel);
    }

    const noraSkinMat = new THREE.MeshStandardMaterial({
      color: 0xd99e82,
      roughness: 0.62,
      metalness: 0.02
    });

    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 0.35, 0);
    chestPivot.add(neckPivot);

    const neckMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.070, 0.10, 18),
      skin.id === "SKIN-02" ? noraSkinMat : matBodyArmor
    );
    neckMesh.position.y = 0.04;
    neckPivot.add(neckMesh);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.16, 0);
    neckPivot.add(headGroup);

    if (skin.id === "SKIN-02") {
      // Stylized 3D Animated Fantasy Explorer Nora (crisp matte stylized clay/cel-3D finish, zero glare!)
      const headSculpt = new THREE.Mesh(
        makeLathe(
          THREE,
          [
            [0.005, -0.105],
            [0.052, -0.092],
            [0.096, -0.045],
            [0.112, 0.02],
            [0.110, 0.085],
            [0.075, 0.125],
            [0.005, 0.138]
          ],
          28
        ),
        noraSkinMat
      );
      headSculpt.scale.set(0.96, 1.04, 0.98);
      headGroup.add(headSculpt);

      const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.35 });
      const irisMat = new THREE.MeshStandardMaterial({ color: 0x20a878, emissive: 0x0b4a34, emissiveIntensity: 0.45, roughness: 0.2 });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0b0e14 });
      const lashMat = new THREE.MeshStandardMaterial({ color: 0x24140e, roughness: 0.5 });

      [-1, 1].forEach((side) => {
        const eyeWrap = new THREE.Group();
        eyeWrap.position.set(side * 0.039, 0.018, 0.103);
        eyeWrap.rotation.y = side * 0.18;

        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.019, 16, 16), scleraMat);
        sclera.scale.set(1.18, 0.78, 0.45);
        eyeWrap.add(sclera);

        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 14, 14), irisMat);
        iris.scale.set(1.0, 0.95, 0.42);
        iris.position.z = 0.006;
        eyeWrap.add(iris);

        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 10), pupilMat);
        pupil.position.z = 0.010;
        eyeWrap.add(pupil);

        const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        glint.position.set(side * 0.004, 0.004, 0.013);
        eyeWrap.add(glint);

        const brow = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.0032, 8, 16, Math.PI * 0.72), lashMat);
        brow.position.set(0, 0.015, 0.002);
        brow.rotation.z = Math.PI * 0.14;
        eyeWrap.add(brow);

        headGroup.add(eyeWrap);
      });

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.028, 12), noraSkinMat);
      nose.rotation.x = Math.PI * 0.35;
      nose.position.set(0, -0.014, 0.112);
      headGroup.add(nose);

      const lipMat = new THREE.MeshStandardMaterial({ color: 0xb8564f, roughness: 0.42 });
      const lips = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 8, 16, Math.PI * 0.7), lipMat);
      lips.rotation.z = Math.PI * 1.15;
      lips.position.set(0, -0.038, 0.098);
      headGroup.add(lips);

      const hairMat = new THREE.MeshPhysicalMaterial({
        color: 0x3b1c10,
        roughness: 0.42,
        metalness: 0.08,
        sheen: 0.55,
        sheenColor: new THREE.Color(0x9e5630)
      });
      const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.119, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
      hairCap.rotation.x = -0.48;
      hairCap.position.set(0, 0.028, -0.018);
      hairGroupAddLocks(THREE, headGroup, hairMat, matGold24k);
      headGroup.add(hairCap);
    } else if (skin.id === "SKIN-05" || skin.id === "SKIN-07") {
      const cranium = new THREE.Mesh(new THREE.IcosahedronGeometry(0.125, 1), matBodyPrimary);
      cranium.scale.set(0.95, 0.92, 1.15);
      headGroup.add(cranium);

      const snout = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.21, 8), matBodyPrimary);
      snout.rotation.x = Math.PI / 2 + 0.12;
      snout.position.set(0, -0.02, 0.15);
      headGroup.add(snout);

      const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 8), matBodyArmor);
      jaw.rotation.x = Math.PI / 2 + 0.22;
      jaw.position.set(0, -0.058, 0.13);
      headGroup.add(jaw);

      [-1, 1].forEach((side) => {
        const eye = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 1), matGlow);
        eye.scale.set(1.3, 0.7, 0.8);
        eye.position.set(side * 0.068, 0.025, 0.095);
        headGroup.add(eye);

        const horn = new THREE.Mesh(
          new THREE.ConeGeometry(skin.id === "SKIN-05" ? 0.034 : 0.042, skin.id === "SKIN-05" ? 0.25 : 0.20, 8),
          skin.id === "SKIN-05" ? matGold24k : matBodyArmor
        );
        horn.position.set(side * 0.082, 0.14, -0.04);
        horn.rotation.x = skin.id === "SKIN-05" ? -0.58 : -0.15;
        horn.rotation.z = -side * 0.24;
        headGroup.add(horn);
      });
    } else if (skin.id === "SKIN-10") {
      const avianHelm = new THREE.Mesh(new THREE.SphereGeometry(0.115, 22, 20), matGold24k);
      avianHelm.scale.set(0.92, 1.05, 1.12);
      headGroup.add(avianHelm);

      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.13, 6), matGlow);
      beak.rotation.x = Math.PI / 2 + 0.18;
      beak.position.set(0, -0.01, 0.145);
      headGroup.add(beak);

      for (let c = -2; c <= 2; c++) {
        const plume = new THREE.Mesh(makeFeatherBlade(THREE, 0.22 - Math.abs(c) * 0.025, 0.045, 0.01), c % 2 === 0 ? matGlow : matBodyArmor);
        plume.position.set(c * 0.024, 0.09, -0.02);
        plume.rotation.x = -0.45 - Math.abs(c) * 0.08;
        plume.rotation.z = -c * 0.18;
        headGroup.add(plume);
      }
    } else {
      const helm = new THREE.Mesh(
        makeLathe(THREE, [[0.01, -0.11], [0.085, -0.08], [0.118, 0.0], [0.115, 0.09], [0.07, 0.14], [0.01, 0.155]], segs),
        skin.id === "SKIN-04" ? matGold24k : matBodyPrimary
      );
      headGroup.add(helm);

      const visor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.119, 0.114, 0.048, 24, 1, true, -Math.PI * 0.34, Math.PI * 0.68),
        matGlow
      );
      visor.position.set(0, 0.015, 0.005);
      headGroup.add(visor);

      if (skin.id === "SKIN-01") {
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.014, 12, 36), matGold24k);
        halo.position.set(0, 0.05, -0.05);
        headGroup.add(halo);
        root.userData.headHalo = halo;
      } else if (skin.id === "SKIN-04") {
        const crest = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.024, 10, 24, Math.PI), matGold24k);
        crest.rotation.y = Math.PI / 2;
        crest.position.set(0, 0.06, 0);
        headGroup.add(crest);
      } else if (skin.id === "SKIN-06") {
        const hood = new THREE.Mesh(new THREE.SphereGeometry(0.142, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.72), matBodyPrimary);
        hood.position.set(0, 0.02, -0.015);
        headGroup.add(hood);
      } else if (skin.id === "SKIN-08") {
        [-1, 1].forEach((s) => {
          const finEar = new THREE.Mesh(makeFeatherBlade(THREE, 0.17, 0.06, 0.008), matGlow);
          finEar.position.set(s * 0.11, 0.02, -0.01);
          finEar.rotation.z = -s * 0.55;
          finEar.rotation.x = -0.3;
          headGroup.add(finEar);
        });
      } else if (skin.id === "SKIN-09") {
        const astroGroup = new THREE.Group();
        astroGroup.position.set(0, 0.08, 0);
        [0.22, 0.29, 0.36].forEach((rad, i) => {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.011, 10, 44), i === 1 ? matGlow : matGold24k);
          ring.rotation.x = i * 0.55;
          ring.rotation.y = i * 0.42;
          astroGroup.add(ring);
        });
        headGroup.add(astroGroup);
        root.userData.astrolabeCrown = astroGroup;
      }
    }

    function buildArm(side) {
      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(side * (chestW + 0.055), 0.26, 0);
      chestPivot.add(shoulderPivot);

      const pauldron = new THREE.Mesh(
        new THREE.SphereGeometry(0.084, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
        matBodyArmor
      );
      pauldron.rotation.z = -side * 0.42;
      pauldron.position.y = 0.02;
      shoulderPivot.add(pauldron);

      const upperArm = new THREE.Mesh(
        makeLathe(THREE, [[0.01, -0.24], [0.044, -0.22], [0.056, -0.08], [0.052, 0.0], [0.01, 0.02]], 18),
        matBodyPrimary
      );
      shoulderPivot.add(upperArm);

      const elbowPivot = new THREE.Group();
      elbowPivot.position.set(0, -0.24, 0);
      shoulderPivot.add(elbowPivot);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 14), matBodyArmor);
      elbowPivot.add(elbowJoint);

      const forearm = new THREE.Mesh(
        makeLathe(THREE, [[0.01, -0.23], [0.038, -0.21], [0.050, -0.08], [0.045, 0.0]], 18),
        skin.id === "SKIN-02" ? matBodyPrimary : matBodyArmor
      );
      elbowPivot.add(forearm);

      if (skin.id === "SKIN-02") {
        // Golden cuff on explorer sleeve
        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 10, 20), matGold24k);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.y = -0.21;
        elbowPivot.add(cuff);
      }

      const wristPivot = new THREE.Group();
      wristPivot.position.set(0, -0.23, 0);
      elbowPivot.add(wristPivot);

      const handMat = skin.id === "SKIN-02" ? noraSkinMat : matBodyArmor;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.039, 14, 14), handMat);
      hand.scale.set(0.85, 1.25, 0.65);
      hand.position.y = -0.03;
      wristPivot.add(hand);

      return { shoulderPivot, elbowPivot, wristPivot, hand };
    }

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);

    if (skin.id === "SKIN-02") {
      // ANIMATED NORA'S GLOWING HALITE-GOLD RING ON RIGHT HAND (crisp golden rune rings, zero face glare!)
      const ringAnchor = new THREE.Group();
      ringAnchor.position.set(0.01, -0.042, 0.022);
      rightArm.wristPivot.add(ringAnchor);

      const goldBand = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0065, 12, 24), matGold24k);
      ringAnchor.add(goldBand);

      const haliteCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 1), matGlow);
      haliteCrystal.position.set(0, 0.024, 0.014);
      ringAnchor.add(haliteCrystal);

      const runeHalo1 = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.0045, 8, 36), matGlow);
      const runeHalo2 = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.0035, 8, 36), matGold24k);
      runeHalo2.rotation.x = Math.PI / 3;
      ringAnchor.add(runeHalo1);
      ringAnchor.add(runeHalo2);

      root.userData.noraHaliteRing = { ringAnchor, runeHalo1, runeHalo2, haliteCrystal };
    } else if (skin.id === "SKIN-04") {
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.65, 12), matGold24k);
      staff.position.set(0, -0.05, 0.08);
      staff.rotation.x = Math.PI * 0.42;
      rightArm.wristPivot.add(staff);

      const sunBlade = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 1), matGlow);
      sunBlade.scale.set(0.6, 1.6, 0.25);
      sunBlade.position.set(0, 0.82, 0);
      staff.add(sunBlade);
    } else if (skin.id === "SKIN-06" || skin.id === "SKIN-08") {
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 1.50, 12), matGold24k);
      staff.position.set(0, -0.04, 0.06);
      staff.rotation.x = Math.PI * 0.40;
      rightArm.wristPivot.add(staff);

      const finial = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.012, 10, 28), matGold24k);
      finial.position.y = 0.78;
      staff.add(finial);
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.050, 1), matGlow);
      orb.position.y = 0.78;
      staff.add(orb);
    }

    function buildLeg(side) {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.105, -0.04, 0);
      pelvisPivot.add(hipPivot);

      const thigh = new THREE.Mesh(
        makeLathe(THREE, [[0.01, -0.42], [0.055, -0.40], [0.078, -0.16], [0.074, 0.0], [0.01, 0.02]], 18),
        matBodyPrimary
      );
      hipPivot.add(thigh);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(0, -0.42, 0);
      hipPivot.add(kneePivot);

      const kneeGuard = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 1), matBodyArmor);
      kneeGuard.scale.set(0.9, 1.1, 0.8);
      kneeGuard.position.z = 0.025;
      kneePivot.add(kneeGuard);

      const shin = new THREE.Mesh(
        makeLathe(THREE, [[0.01, -0.41], [0.046, -0.39], [0.064, -0.14], [0.058, 0.0]], 18),
        skin.id === "SKIN-02" ? matDarkObsidian : matBodyArmor
      );
      kneePivot.add(shin);

      const anklePivot = new THREE.Group();
      anklePivot.position.set(0, -0.41, 0);
      kneePivot.add(anklePivot);

      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.19), matBodyArmor);
      boot.position.set(0, -0.052, 0.038);
      anklePivot.add(boot);

      return { hipPivot, kneePivot, anklePivot, boot };
    }

    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    let leftWing = null;
    let rightWing = null;
    if (["SKIN-04", "SKIN-05", "SKIN-10"].includes(skin.id)) {
      const featherCount = options.crowdLod ? 5 : 8;
      [-1, 1].forEach((side) => {
        const wingPivot = new THREE.Group();
        wingPivot.position.set(side * 0.12, 0.24, -0.13);
        chestPivot.add(wingPivot);

        const wingArm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.55, 10), matGold24k);
        wingArm.rotation.z = -side * 0.95;
        wingArm.position.set(side * 0.24, 0.18, -0.04);
        wingPivot.add(wingArm);

        for (let f = 0; f < featherCount; f++) {
          const t = f / (featherCount - 1);
          const len = 0.68 - t * 0.28;
          const bladeMat = skin.id === "SKIN-05"
            ? matBodyPrimary
            : (skin.id === "SKIN-04" ? matGold24k : (f % 2 === 0 ? matGold24k : matBodyArmor));
          const feather = new THREE.Mesh(makeFeatherBlade(THREE, len, 0.085, 0.012), bladeMat);
          feather.position.set(side * (0.12 + t * 0.44), 0.26 - t * 0.12, -0.05 - t * 0.03);
          feather.rotation.z = -side * (0.45 + t * 0.78);
          feather.rotation.y = side * 0.18;
          wingPivot.add(feather);
        }
        if (side === -1) leftWing = wingPivot;
        else rightWing = wingPivot;
      });
    }

    const tailSegments = [];
    if (["SKIN-05", "SKIN-07", "SKIN-08", "SKIN-10"].includes(skin.id)) {
      let parentNode = pelvisPivot;
      for (let i = 0; i < 5; i++) {
        const segPivot = new THREE.Group();
        segPivot.position.set(0, i === 0 ? -0.04 : -0.16, i === 0 ? -0.14 : -0.06);
        parentNode.add(segPivot);

        const r = 0.068 * (1 - i * 0.14);
        const segMat = (skin.id === "SKIN-07" || skin.id === "SKIN-10") && i >= 3 ? matGlow : matBodyPrimary;
        const segMesh = new THREE.Mesh(new THREE.ConeGeometry(r, 0.20, 10), segMat);
        segMesh.rotation.x = -Math.PI * 0.72;
        segPivot.add(segMesh);

        tailSegments.push(segPivot);
        parentNode = segPivot;
      }
    }

    // Particle Aura
    const pCount = Math.max(48, Math.floor((skin.id === "SKIN-01" ? 2400 : skin.particleCount) * detailScale));
    const pPositions = new Float32Array(pCount * 3);
    const pPhases = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      const u = (i * 0.61803398875) % 1;
      const theta = u * Math.PI * 2 * 13.0;
      const h = (i / pCount) * 1.85 + 0.08;
      const rad = skin.id === "SKIN-01"
        ? 0.25 + 0.36 * Math.sin((i / pCount) * Math.PI)
        : 0.36 + (i % 7) * 0.048;
      pPositions[i * 3] = Math.cos(theta) * rad;
      pPositions[i * 3 + 1] = h;
      pPositions[i * 3 + 2] = Math.sin(theta) * rad;
      pPhases[i] = theta;
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const glowSprite = createRadialGlowTexture(
      THREE,
      "rgba(255, 250, 220, 0.95)",
      skin.id === "SKIN-01" ? "rgba(245, 200, 91, 0.65)" : "rgba(0, 229, 255, 0.55)",
      "rgba(0, 0, 0, 0.0)"
    );
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color(skin.primaryHex),
      size: skin.id === "SKIN-01" ? 0.032 : 0.036,
      map: glowSprite,
      transparent: true,
      opacity: skin.id === "SKIN-01" ? 0.85 : 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particleCloud = new THREE.Points(pGeom, pMat);
    root.add(particleCloud);

    // Sleek Multi-Ring Hologram Matrix for RPG_Quest_Scan
    const scanGroup = new THREE.Group();
    scanGroup.visible = false;
    root.add(scanGroup);

    const holoMatCyan = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const holoMatGold = new THREE.MeshBasicMaterial({
      color: 0xf5c85b,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });

    [0.14, 0.24, 0.35].forEach((rad, i) => {
      const hRing = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.0045, 8, 40), i % 2 === 0 ? holoMatCyan : holoMatGold);
      hRing.position.set(0.24, 1.08 - i * 0.28, 0.45 + i * 0.24);
      hRing.rotation.x = Math.PI * 0.34;
      scanGroup.add(hRing);
    });

    const scanReticle = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.41, 48), holoMatGold);
    scanReticle.rotation.x = -Math.PI / 2;
    scanReticle.position.set(0.24, 0.075, 1.08);
    scanGroup.add(scanReticle);

    const scanReticleInner = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.21, 6), holoMatCyan);
    scanReticleInner.rotation.x = -Math.PI / 2;
    scanReticleInner.position.set(0.24, 0.078, 1.08);
    scanGroup.add(scanReticleInner);

    // Ivo v44 <82.0% Hexagonal Salt Stepping-Stone Base Rim
    if (skin.id === "SKIN-03") {
      const hexSalt = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.014, 8, 6),
        new THREE.MeshStandardMaterial({
          color: 0x58e8ff,
          emissive: 0x00b8e6,
          emissiveIntensity: 1.1,
          roughness: 0.2
        })
      );
      hexSalt.rotation.x = Math.PI / 2;
      hexSalt.position.set(0, 0.072, 0);
      root.add(hexSalt);
    }

    root.userData.rig = {
      skin,
      pelvisPivot,
      spinePivot,
      chestPivot,
      neckPivot,
      headGroup,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      leftWing,
      rightWing,
      coatTailGroup,
      tailSegments,
      particleCloud,
      pPhases,
      scanGroup,
      scanReticle,
      coreGem
    };

    return root;
  }

  function hairGroupAddLocks(THREE, headGroup, hairMat, goldMat) {
    for (let i = -3; i <= 3; i++) {
      const angle = i * 0.36;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.sin(angle) * 0.08, 0.10, Math.cos(angle) * -0.04),
        new THREE.Vector3(Math.sin(angle) * 0.125, 0.02, -0.09 - Math.abs(i) * 0.01),
        new THREE.Vector3(Math.sin(angle) * 0.11, -0.10, -0.13),
        new THREE.Vector3(Math.sin(angle) * 0.085, -0.20, -0.10)
      ]);
      const lock = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.024 - Math.abs(i) * 0.002, 8, false), hairMat);
      headGroup.add(lock);
    }
    [-1, 1].forEach((s) => {
      const fCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.045, 0.11, 0.085),
        new THREE.Vector3(s * 0.098, 0.04, 0.075),
        new THREE.Vector3(s * 0.105, -0.055, 0.045)
      ]);
      const fLock = new THREE.Mesh(new THREE.TubeGeometry(fCurve, 10, 0.018, 8, false), hairMat);
      headGroup.add(fLock);
    });
    const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.008, 10, 28, Math.PI * 1.25), goldMat);
    circlet.rotation.x = Math.PI * 0.38;
    circlet.rotation.z = -Math.PI * 0.125;
    circlet.position.set(0, 0.055, 0.005);
    headGroup.add(circlet);
  }

  function updateAvatarAnimation(avatarRoot, animState, timeSec, opts) {
    if (!avatarRoot || !avatarRoot.userData || !avatarRoot.userData.rig) return;
    const r = avatarRoot.userData.rig;
    const options = opts || {};
    const phaseOffset = options.phaseOffset || 0;
    const speed = options.speed || 1.0;
    const t = timeSec * speed + phaseOffset;

    r.pelvisPivot.position.set(0, 0.96, 0);
    r.pelvisPivot.rotation.set(0, 0, 0);
    r.spinePivot.rotation.set(0, 0, 0);
    r.chestPivot.rotation.set(0, 0, 0);
    r.chestPivot.scale.set(1, 1, 1);
    r.neckPivot.rotation.set(0, 0, 0);

    r.leftArm.shoulderPivot.rotation.set(0, 0, 0.12);
    r.leftArm.elbowPivot.rotation.set(-0.18, 0, 0);
    r.leftArm.wristPivot.rotation.set(0, 0, 0);

    r.rightArm.shoulderPivot.rotation.set(0, 0, -0.12);
    r.rightArm.elbowPivot.rotation.set(-0.18, 0, 0);
    r.rightArm.wristPivot.rotation.set(0, 0, 0);

    r.leftLeg.hipPivot.rotation.set(0, 0, -0.03);
    r.leftLeg.kneePivot.rotation.set(0, 0, 0);
    r.leftLeg.anklePivot.rotation.set(0, 0, 0);

    r.rightLeg.hipPivot.rotation.set(0, 0, 0.03);
    r.rightLeg.kneePivot.rotation.set(0, 0, 0);
    r.rightLeg.anklePivot.rotation.set(0, 0, 0);

    r.scanGroup.visible = false;

    const state = animState || "Idle_Breathing";

    if (state === "Idle_Breathing") {
      const breath = Math.sin(t * 2.1);
      r.pelvisPivot.position.y = 0.96 + breath * 0.012;
      r.pelvisPivot.position.x = Math.sin(t * 0.9) * 0.015;
      r.pelvisPivot.rotation.z = Math.sin(t * 0.9) * 0.025;
      r.chestPivot.scale.set(1 + breath * 0.018, 1 + breath * 0.012, 1 + breath * 0.022);
      r.chestPivot.rotation.x = breath * 0.025;
      r.neckPivot.rotation.y = Math.sin(t * 0.75) * 0.14;
      r.neckPivot.rotation.x = Math.cos(t * 1.1) * 0.04;

      r.leftArm.shoulderPivot.rotation.x = Math.sin(t * 1.4) * 0.06;
      r.leftArm.shoulderPivot.rotation.z = 0.14 + breath * 0.025;

      // Pose Animated Nora's right hand out to the side so both her stylized 3D face AND glowing Halite-Gold Ring read crystal-clear!
      if (r.skin.id === "SKIN-02") {
        r.rightArm.shoulderPivot.rotation.set(-0.56, -0.18, 0.34);
        r.rightArm.elbowPivot.rotation.set(-0.94, 0.0, 0.16);
        r.rightArm.wristPivot.rotation.set(0.22, Math.sin(t * 1.8) * 0.22, 0);
      } else {
        r.rightArm.shoulderPivot.rotation.x = -Math.sin(t * 1.4) * 0.06;
        r.rightArm.shoulderPivot.rotation.z = -0.14 - breath * 0.025;
      }
    } else if (state === "Natural_Walk_Cycle" || state === "Companion_Follow") {
      const w = t * 4.4;
      const stride = 0.56;
      const bounce = Math.abs(Math.sin(w)) * 0.042;
      r.pelvisPivot.position.y = 0.945 + bounce;
      r.pelvisPivot.rotation.y = Math.sin(w) * 0.12;
      r.pelvisPivot.rotation.z = Math.cos(w) * 0.038;

      r.chestPivot.rotation.y = -Math.sin(w) * 0.14;
      r.chestPivot.rotation.x = 0.055 + Math.abs(Math.cos(w)) * 0.02;
      r.neckPivot.rotation.y = Math.sin(w * 0.5) * 0.08;

      const lHip = Math.sin(w) * stride;
      const rHip = Math.sin(w + Math.PI) * stride;
      r.leftLeg.hipPivot.rotation.x = -lHip;
      r.rightLeg.hipPivot.rotation.x = -rHip;

      const lKnee = Math.max(0, -Math.cos(w + 0.35)) * 0.82 + 0.06;
      const rKnee = Math.max(0, -Math.cos(w + Math.PI + 0.35)) * 0.82 + 0.06;
      r.leftLeg.kneePivot.rotation.x = lKnee;
      r.rightLeg.kneePivot.rotation.x = rKnee;

      r.leftLeg.anklePivot.rotation.x = Math.sin(w - 0.5) * 0.24;
      r.rightLeg.anklePivot.rotation.x = Math.sin(w + Math.PI - 0.5) * 0.24;

      r.leftArm.shoulderPivot.rotation.x = lHip * 0.72;
      r.leftArm.elbowPivot.rotation.x = -0.26 - Math.max(0, -lHip) * 0.42;

      r.rightArm.shoulderPivot.rotation.x = rHip * 0.72;
      r.rightArm.elbowPivot.rotation.x = -0.26 - Math.max(0, -rHip) * 0.42;

      r.coatTailGroup.rotation.x = 0.10 + Math.abs(Math.sin(w)) * 0.08;
    } else if (state === "Wave_Greeting") {
      const breath = Math.sin(t * 2.4);
      r.pelvisPivot.position.y = 0.96 + breath * 0.014;
      r.pelvisPivot.rotation.z = -0.035;
      r.chestPivot.rotation.z = 0.045;
      r.chestPivot.rotation.y = -0.14;
      r.neckPivot.rotation.z = 0.06;
      r.neckPivot.rotation.y = 0.12 + Math.sin(t * 2.0) * 0.06;

      r.rightArm.shoulderPivot.rotation.set(-0.42, 0.15, -2.15 + Math.sin(t * 6.8) * 0.12);
      r.rightArm.elbowPivot.rotation.set(-0.55, 0, -0.35 + Math.sin(t * 6.8) * 0.28);
      r.rightArm.wristPivot.rotation.set(0, 0, Math.sin(t * 6.8 + 0.6) * 0.34);

      r.leftArm.shoulderPivot.rotation.set(0.12, 0, 0.20);
      r.leftArm.elbowPivot.rotation.set(-0.32, 0, 0);
    } else if (state === "RPG_Quest_Scan") {
      const scanAz = Math.sin(t * 1.45) * 0.32;
      r.pelvisPivot.position.y = 0.955;
      r.chestPivot.rotation.y = scanAz * 0.6;
      r.neckPivot.rotation.y = scanAz * 0.85;
      r.neckPivot.rotation.x = 0.08;

      r.rightArm.shoulderPivot.rotation.set(-1.18, scanAz * 0.4, -0.14);
      r.rightArm.elbowPivot.rotation.set(-0.32, 0, 0);
      r.rightArm.wristPivot.rotation.set(0.45, 0, 0);

      r.leftArm.shoulderPivot.rotation.set(-0.35, 0.2, 0.24);
      r.leftArm.elbowPivot.rotation.set(-0.78, 0, 0);

      r.scanGroup.visible = true;
      r.scanGroup.rotation.y = scanAz * 0.5;
      r.scanReticle.rotation.z = t * 2.4;
      const pulse = 1.0 + Math.sin(t * 5.0) * 0.08;
      r.scanReticle.scale.set(pulse, pulse, 1);
    }

    if (r.leftWing && r.rightWing) {
      const flap = Math.sin(t * (state === "Natural_Walk_Cycle" ? 4.4 : 2.3)) * 0.18;
      r.leftWing.rotation.y = -0.22 - flap;
      r.rightWing.rotation.y = 0.22 + flap;
      r.leftWing.rotation.z = flap * 0.35;
      r.rightWing.rotation.z = -flap * 0.35;
    }

    if (r.tailSegments && r.tailSegments.length) {
      for (let i = 0; i < r.tailSegments.length; i++) {
        r.tailSegments[i].rotation.y = Math.sin(t * 3.1 - i * 0.55) * 0.22;
        r.tailSegments[i].rotation.x = Math.cos(t * 2.2 - i * 0.4) * 0.08;
      }
    }

    if (avatarRoot.userData.noraHaliteRing) {
      const hr = avatarRoot.userData.noraHaliteRing;
      hr.runeHalo1.rotation.z = t * 2.2;
      hr.runeHalo2.rotation.y = -t * 1.7;
      const s = 1.0 + Math.sin(t * 4.5) * 0.12;
      hr.haliteCrystal.scale.set(s, s, s);
    }

    if (avatarRoot.userData.astrolabeCrown) {
      const ac = avatarRoot.userData.astrolabeCrown;
      ac.children.forEach((ring, idx) => {
        ring.rotation.z = t * (0.9 + idx * 0.45) * (idx % 2 === 0 ? 1 : -1);
        ring.rotation.x = idx * 0.55 + Math.sin(t + idx) * 0.25;
      });
    }

    if (avatarRoot.userData.headHalo) {
      avatarRoot.userData.headHalo.rotation.z = t * 0.8;
    }

    if (r.particleCloud) {
      r.particleCloud.rotation.y = t * (r.skin.id === "SKIN-01" ? 0.48 : 0.28);
      r.particleCloud.position.y = Math.sin(t * 1.9) * 0.03;
    }

    if (r.coreGem) {
      r.coreGem.rotation.y = t * 1.5;
    }
  }

  globalScope.PROVADIA_V65_6_RIG_CORE = {
    TEN_FREE_SKINS,
    ANIMATION_STATES,
    buildHorologicalPedestal,
    buildArticulatedAvatarRig,
    updateAvatarAnimation,
    createRadialGlowTexture,
    createPedestalDialTexture
  };
})(typeof window !== "undefined" ? window : globalThis);


const RIG_CORE = globalThis.PROVADIA_V65_6_RIG_CORE;

export const PROVADIA_V65_6_META = Object.freeze({
  version: "65.6.0",
  releaseDate: "2026-12-18",
  seat: "Designer-Builder H",
  publicIdentity: "Citizen Passport",
  productionCredit: "A PROVADIA Production.",
  cloudBurnUsd: 0.0,
  allTenSkinsPriceUsd: 0.0,
  paywallCount: 0,
  blueprintLockDriveId: "1ux20SZLyxetRxiEyukpCA8--SpF7aDbf",
  blueprintLockSha256: "07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285",
  frozenFilesModified: 0,
  frozenFilesTotal: 17
});

export const FROZEN_17_BLUEPRINT_PATHS = Object.freeze([
  "world/celestial-citadel-orbit-v53.mjs",
  "world/celestial_shaders_g_a1_03_v53.mjs",
  "shaders/v53/01_sky_atmosphere_hillaire.glsl",
  "shaders/v53/02_atmospheric_perspective_aerial.glsl",
  "shaders/v53/04_volumetric_mist_froxel_godrays.glsl",
  "shaders/v53/06_magical_illumination_aether.glsl",
  "config/celestial_orbit_real_estate_v53.json",
  "world/waterfront_architecture.mjs",
  "world/waterfront_atmosphere_water.mjs",
  "world/waterfront_citizens_transit.mjs",
  "world/waterfront_materials_pbr.mjs",
  "world/one_land_archipelago_v13.mjs",
  "world/one_land_atmosphere_v13.mjs",
  "world/aurelia_golden_capital_v10.mjs",
  "world/solnitsata_birthplace_v10.mjs",
  "world/ai_city_w15_v11.mjs",
  "world/blockchain_city_w21_v11.mjs"
]);

export function assertBlueprintLockUntouched(candidatePath = "") {
  const cleaned = String(candidatePath || "").replace(/^\/+/, "");
  if (FROZEN_17_BLUEPRINT_PATHS.includes(cleaned)) {
    throw new Error(`[PROVADIA_V65_6_BLUEPRINT_LOCK] Refusing mutation of frozen file: ${cleaned}`);
  }
  return true;
}

export const TEN_FREE_AVATAR_SKINS = Object.freeze(RIG_CORE.TEN_FREE_SKINS);
export const AVATAR_ANIMATION_STATES = Object.freeze(RIG_CORE.ANIMATION_STATES);

export const STORAGE_KEYS_V65_6 = Object.freeze({
  slotACompanion: "provadia_v65_6_slot_a_companion_skin",
  slotBCitizen: "provadia_v65_6_slot_b_citizen_skin",
  activeAnimation: "provadia_v65_6_active_animation_state",
  questAnchor: "provadia_v65_6_active_quest_anchor"
});

export function loadDualWardrobeSelection() {
  let slotA = "SKIN-01";
  let slotB = "SKIN-02";
  let animationState = "Companion_Follow";
  let questAnchor = "Q-W05-01";
  try {
    if (typeof localStorage !== "undefined") {
      const a = localStorage.getItem(STORAGE_KEYS_V65_6.slotACompanion);
      const b = localStorage.getItem(STORAGE_KEYS_V65_6.slotBCitizen);
      const anim = localStorage.getItem(STORAGE_KEYS_V65_6.activeAnimation);
      const q = localStorage.getItem(STORAGE_KEYS_V65_6.questAnchor);
      if (a && TEN_FREE_AVATAR_SKINS.some((s) => s.id === a)) slotA = a;
      if (b && TEN_FREE_AVATAR_SKINS.some((s) => s.id === b)) slotB = b;
      if (anim && AVATAR_ANIMATION_STATES.some((st) => st.id === anim)) animationState = anim;
      if (q) questAnchor = q;
    }
  } catch (_err) {
    // Sandbox-safe fallback
  }
  return { slotA, slotB, animationState, questAnchor };
}

export function saveDualWardrobeSelection(next) {
  const cur = loadDualWardrobeSelection();
  const merged = {
    slotA: next && next.slotA ? next.slotA : cur.slotA,
    slotB: next && next.slotB ? next.slotB : cur.slotB,
    animationState: next && next.animationState ? next.animationState : cur.animationState,
    questAnchor: next && next.questAnchor ? next.questAnchor : cur.questAnchor
  };
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEYS_V65_6.slotACompanion, merged.slotA);
      localStorage.setItem(STORAGE_KEYS_V65_6.slotBCitizen, merged.slotB);
      localStorage.setItem(STORAGE_KEYS_V65_6.activeAnimation, merged.animationState);
      localStorage.setItem(STORAGE_KEYS_V65_6.questAnchor, merged.questAnchor);
    }
  } catch (_err) {
    // Sandbox-safe ignore
  }
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent("provadia:wardrobe-updated", { detail: merged }));
  }
  return merged;
}

async function sha256HexString(inputStr) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const bytes = new TextEncoder().encode(inputStr);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Pure JS FNV-style fallback only if non-WebCrypto test runner
  let h1 = 0xdeadbeef ^ inputStr.length;
  let h2 = 0x41c6ce57 ^ inputStr.length;
  for (let i = 0; i < inputStr.length; i++) {
    const ch = inputStr.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (h1 >>> 0).toString(16).padStart(8, "0").repeat(4) + (h2 >>> 0).toString(16).padStart(8, "0").repeat(4);
}

export async function exportSignedCitizenWardrobePassport(customSelection) {
  const sel = customSelection || loadDualWardrobeSelection();
  const skinA = TEN_FREE_AVATAR_SKINS.find((s) => s.id === sel.slotA) || TEN_FREE_AVATAR_SKINS[0];
  const skinB = TEN_FREE_AVATAR_SKINS.find((s) => s.id === sel.slotB) || TEN_FREE_AVATAR_SKINS[1];
  const payload = {
    passportSchema: "PROVADIA_CITIZEN_WARDROBE_PASSPORT_V65_6",
    publicHolderIdentity: "Citizen Passport",
    issuedDate: "2026-12-18",
    birthrightPriceUsd: 0.0,
    paywallCount: 0,
    productionCredit: "A PROVADIA Production.",
    slotA_PersonalAiCompanion: {
      skinId: skinA.id,
      code: skinA.code,
      name: skinA.name,
      priceUsd: 0.0
    },
    slotB_PersonalCitizenAvatar: {
      skinId: skinB.id,
      code: skinB.code,
      name: skinB.name,
      priceUsd: 0.0
    },
    activeAnimationState: sel.animationState,
    linked290QuestAnchor: sel.questAnchor
  };
  const canonical = JSON.stringify(payload);
  const signatureSha256 = await sha256HexString("PROVADIA_V65_6_BIRTHRIGHT:" + canonical);
  return {
    ...payload,
    signatureAlgorithm: "SHA-256-CANONICAL-CITIZEN-PASSPORT",
    signatureSha256
  };
}

export function buildArticulatedAvatarRig(THREE, skinId, opts) {
  return RIG_CORE.buildArticulatedAvatarRig(THREE, skinId, opts);
}

export function updateAvatarAnimation(avatarRoot, animState, timeSec, opts) {
  return RIG_CORE.updateAvatarAnimation(avatarRoot, animState, timeSec, opts);
}

const NPC_NAME_RE = /\b(citizen|npc|pedestrian|walker|inhabitant|crowd|visitor|envoy_proxy)\b/i;
const SKIP_ARCH_RE = /\b(building|facade|tower|sky|dome|water|ocean|terrain|ground|floor|bridge|wall|pillar|column|pedestal|sun|moon|planet)\b/i;

function isCandidateBlockNpc(THREE, obj) {
  if (!obj || obj.userData?.__v65_6_upgraded || obj.userData?.__v65_6_isAvatarNode) return false;
  const nm = String(obj.name || "");
  if (SKIP_ARCH_RE.test(nm)) return false;
  if (obj.userData?.isCitizen || obj.userData?.npcId || NPC_NAME_RE.test(nm)) return true;
  if (obj.isMesh && obj.geometry) {
    const gType = String(obj.geometry.type || "");
    if (gType === "BoxGeometry" || gType === "CylinderGeometry" || gType === "CapsuleGeometry") {
      obj.geometry.computeBoundingBox?.();
      const bb = obj.geometry.boundingBox;
      if (bb) {
        const h = (bb.max.y - bb.min.y) * (obj.scale?.y || 1);
        const w = (bb.max.x - bb.min.x) * (obj.scale?.x || 1);
        const d = (bb.max.z - bb.min.z) * (obj.scale?.z || 1);
        if (h >= 1.35 && h <= 2.25 && w >= 0.25 && w <= 0.95 && d >= 0.22 && d <= 0.95 && nm.length > 0 && /agent|person|human|avatar|body/i.test(nm)) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Non-destructively upgrades stiff block NPCs in any Three.js scene into articulated 23-28 joint
 * animated 3D citizens and attaches the citizen's Dual Slot A + Slot B pair.
 */
export function attachAnimatedCitizensToScene({ THREE, scene }) {
  if (!THREE || !scene) return null;
  if (scene.userData?.__v65_6_controller) return scene.userData.__v65_6_controller;

  const upgradedEntries = [];
  let skinCursor = 0;

  function scanAndUpgrade() {
    const candidates = [];
    scene.traverse((obj) => {
      if (isCandidateBlockNpc(THREE, obj)) candidates.push(obj);
    });

    for (const target of candidates) {
      target.userData.__v65_6_upgraded = true;
      const assignedSkin = TEN_FREE_AVATAR_SKINS[skinCursor % TEN_FREE_AVATAR_SKINS.length].id;
      skinCursor += 1;

      const rig = buildArticulatedAvatarRig(THREE, assignedSkin, { crowdLod: true });
      rig.traverse((child) => { child.userData.__v65_6_isAvatarNode = true; });

      if (target.isMesh) {
        target.userData.__v65_6_origMaterialVisible = target.material ? target.material.visible : true;
        if (target.material) target.material.visible = false;
        target.add(rig);
      } else {
        target.children.forEach((c) => {
          if (c !== rig && c.isMesh) {
            c.userData.__v65_6_origVisible = c.visible;
            c.visible = false;
          }
        });
        target.add(rig);
      }

      upgradedEntries.push({
        target,
        rig,
        lastPos: target.position.clone(),
        phaseOffset: (skinCursor * 0.67) % (Math.PI * 2),
        defaultAnim: skinCursor % 5 === 0 ? "Wave_Greeting" : "Idle_Breathing"
      });
    }
    return upgradedEntries.length;
  }

  // Spawn or sync the Citizen's Dual Avatar Pair (Slot B Citizen + Slot A AI Companion) if opted in on scene
  let dualPairGroup = null;
  let slotARig = null;
  let slotBRig = null;

  function syncDualCitizenPair() {
    const sel = loadDualWardrobeSelection();
    if (!dualPairGroup) {
      dualPairGroup = new THREE.Group();
      dualPairGroup.name = "PROVADIA_V65_6_CITIZEN_DUAL_AVATAR_PAIR";
      dualPairGroup.traverse((c) => { c.userData.__v65_6_isAvatarNode = true; });
      if (scene.userData?.spawnDualPairOnOrigin) {
        scene.add(dualPairGroup);
      }
    }
    if (slotARig) dualPairGroup.remove(slotARig);
    if (slotBRig) dualPairGroup.remove(slotBRig);

    slotARig = buildArticulatedAvatarRig(THREE, sel.slotA, { crowdLod: true });
    slotARig.position.set(-1.15, 0, -0.65);
    slotARig.traverse((c) => { c.userData.__v65_6_isAvatarNode = true; });

    slotBRig = buildArticulatedAvatarRig(THREE, sel.slotB, { crowdLod: true });
    slotBRig.position.set(0, 0, 0);
    slotBRig.traverse((c) => { c.userData.__v65_6_isAvatarNode = true; });

    dualPairGroup.add(slotARig);
    dualPairGroup.add(slotBRig);
  }

  scanAndUpgrade();
  syncDualCitizenPair();

  function tick(timeSec, camera) {
    const sel = loadDualWardrobeSelection();
    for (const item of upgradedEntries) {
      const dx = item.target.position.x - item.lastPos.x;
      const dz = item.target.position.z - item.lastPos.z;
      const distSq = dx * dx + dz * dz;
      item.lastPos.copy(item.target.position);

      let state = item.defaultAnim;
      if (distSq > 0.000004) {
        state = "Natural_Walk_Cycle";
      } else if (camera && camera.position && item.target.position.distanceTo(camera.position) < 4.5) {
        state = "Wave_Greeting";
      }
      updateAvatarAnimation(item.rig, state, timeSec, { phaseOffset: item.phaseOffset });
    }
    if (slotARig && slotBRig) {
      updateAvatarAnimation(slotARig, sel.animationState, timeSec, { phaseOffset: 0.45 });
      updateAvatarAnimation(slotBRig, sel.animationState, timeSec, { phaseOffset: 0.0 });
    }
  }

  const onWardrobeChange = () => syncDualCitizenPair();
  if (typeof window !== "undefined") {
    window.addEventListener("provadia:wardrobe-updated", onWardrobeChange);
  }

  const controller = {
    scanAndUpgrade,
    syncDualCitizenPair,
    tick,
    getUpgradedCount: () => upgradedEntries.length,
    getDualPairGroup: () => dualPairGroup,
    detach() {
      if (typeof window !== "undefined") {
        window.removeEventListener("provadia:wardrobe-updated", onWardrobeChange);
      }
      for (const item of upgradedEntries) {
        item.target.remove(item.rig);
        if (item.target.isMesh && item.target.material) {
          item.target.material.visible = item.target.userData.__v65_6_origMaterialVisible ?? true;
        }
        delete item.target.userData.__v65_6_upgraded;
      }
      if (dualPairGroup && dualPairGroup.parent) dualPairGroup.parent.remove(dualPairGroup);
      delete scene.userData.__v65_6_controller;
    }
  };

  scene.userData.__v65_6_controller = controller;
  return controller;
}

/**
 * Installs Captain Muse's v65.5-compatible zero-touch THREE.Scene.prototype.onBeforeRender hook
 * so every live city/world scene automatically upgrades stiff block NPCs at 60fps.
 */
export function installZeroTouchSceneAvatarHook(THREE) {
  if (!THREE || !THREE.Scene || THREE.Scene.prototype.__v65_6_avatarHookInstalled) return false;
  const prevOnBeforeRender = THREE.Scene.prototype.onBeforeRender;
  const tStart = (typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001;
  const rescanMap = new WeakMap();

  THREE.Scene.prototype.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
    if (typeof prevOnBeforeRender === "function") {
      prevOnBeforeRender.call(this, renderer, scene, camera, geometry, material, group);
    }
    try {
      const activeScene = scene || this;
      if (!activeScene || activeScene.userData?.__v65_6_skipHook) return;
      const ctrl = attachAnimatedCitizensToScene({ THREE, scene: activeScene });
      const nowSec = ((typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001) - tStart;
      const lastScan = rescanMap.get(activeScene) || 0;
      if (nowSec - lastScan > 4.0) {
        rescanMap.set(activeScene, nowSec);
        ctrl?.scanAndUpgrade();
      }
      ctrl?.tick(nowSec, camera);
    } catch (_err) {
      // Non-destructive guard
    }
  };

  THREE.Scene.prototype.__v65_6_avatarHookInstalled = true;
  return true;
}

/**
 * Mounts the Personal Citizen Hub 10-Skin Free Dual Wardrobe Selector UI onto `/my_home.html`
 * or as a non-blocking 36px obsidian-gold mechanical drawer toggle on in-city HUDs.
 */
export function mountPersonalHubDualWardrobeUI(options = {}) {
  if (typeof document === "undefined") return null;
  if (document.getElementById("provadia-v65-6-wardrobe-hud")) {
    return document.getElementById("provadia-v65-6-wardrobe-hud");
  }

  const pathname = (typeof location !== "undefined" && location.pathname) ? location.pathname : "";
  const isPersonalHub = options.forceExpanded || /my_home/i.test(pathname);

  const style = document.createElement("style");
  style.id = "provadia-v65-6-wardrobe-style";
  style.textContent = `
    #provadia-v65-6-wardrobe-hud {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #f3efe6;
      z-index: 9400;
    }
    .pv656-pill {
      position: fixed; bottom: 56px; right: 16px; height: 36px;
      padding: 0 14px; border-radius: 18px;
      background: rgba(5, 5, 5, 0.92);
      border: 1px solid rgba(245, 200, 91, 0.55);
      color: #f5c85b; font-size: 11.5px; font-weight: 700;
      letter-spacing: 0.07em; text-transform: uppercase;
      cursor: pointer; backdrop-filter: blur(16px);
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.65);
    }
    .pv656-drawer {
      position: fixed; top: 64px; right: 16px; width: 410px; max-width: calc(100vw - 32px);
      max-height: calc(100vh - 130px); overflow-y: auto;
      background: rgba(7, 9, 14, 0.94);
      border: 1px solid rgba(245, 200, 91, 0.42);
      border-radius: 14px; padding: 16px;
      backdrop-filter: blur(20px);
      box-shadow: 0 18px 48px rgba(0,0,0,0.82);
      display: none;
    }
    .pv656-drawer.open { display: block; }
    .pv656-grid { display: grid; grid-template-columns: 1fr; gap: 8px; margin-top: 10px; }
    .pv656-card {
      background: rgba(14, 18, 28, 0.88);
      border: 1px solid rgba(216, 178, 92, 0.25);
      border-radius: 10px; padding: 10px;
    }
    .pv656-btn {
      background: rgba(245, 200, 91, 0.14); color: #f5d98e;
      border: 1px solid rgba(245, 200, 91, 0.45);
      border-radius: 6px; padding: 5px 9px; font-size: 11px;
      font-weight: 600; cursor: pointer; margin-right: 6px; margin-top: 6px;
    }
    .pv656-btn.active-a { background: rgba(0, 229, 255, 0.22); border-color: #00e5ff; color: #84f3ff; }
    .pv656-btn.active-b { background: rgba(245, 200, 91, 0.28); border-color: #f5c85b; color: #fff3c4; }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "provadia-v65-6-wardrobe-hud";

  const pill = document.createElement("button");
  pill.type = "button";
  pill.className = "pv656-pill";
  pill.textContent = "WARDROBE · 10 FREE SKINS ($0.00)";

  const drawer = document.createElement("div");
  drawer.className = "pv656-drawer" + (isPersonalHub ? " open" : "");

  pill.addEventListener("click", () => {
    drawer.classList.toggle("open");
  });

  function renderDrawer() {
    const sel = loadDualWardrobeSelection();
    const skinA = TEN_FREE_AVATAR_SKINS.find((s) => s.id === sel.slotA) || TEN_FREE_AVATAR_SKINS[0];
    const skinB = TEN_FREE_AVATAR_SKINS.find((s) => s.id === sel.slotB) || TEN_FREE_AVATAR_SKINS[1];

    drawer.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(245,200,91,0.25);padding-bottom:8px;">
        <div>
          <div style="font-size:12px;font-weight:700;color:#f5c85b;letter-spacing:0.06em;">FREE 10-SKIN DUAL AVATAR WARDROBE</div>
          <div style="font-size:10.5px;color:#9ca7ba;">Citizen Passport · $0.00 Forever Birthright · 0 Paywalls</div>
        </div>
        <button type="button" class="pv656-btn" data-action="export-passport">Export .JSON</button>
      </div>
      <div style="margin-top:8px;font-size:11px;line-height:1.45;background:rgba(5,5,5,0.65);padding:8px;border-radius:8px;">
        <div><strong style="color:#00e5ff;">Slot A (AI Companion):</strong> ${skinA.id} · ${skinA.name} ($0.00)</div>
        <div><strong style="color:#f5c85b;">Slot B (My Avatar):</strong> ${skinB.id} · ${skinB.name} ($0.00)</div>
      </div>
      <div class="pv656-grid">
        ${TEN_FREE_AVATAR_SKINS.map((s) => `
          <div class="pv656-card">
            <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;">
              <span>${s.id} · ${s.name}</span>
              <span style="color:#2ee6a6;">$0.00 FREE</span>
            </div>
            <div style="font-size:10.5px;color:#9ca7ba;margin-top:2px;">${s.subtitle}</div>
            <div>
              <button type="button" class="pv656-btn ${sel.slotA === s.id ? "active-a" : ""}" data-slot="A" data-skin="${s.id}">
                ${sel.slotA === s.id ? "Equipped Slot A (Companion)" : "Equip Slot A"}
              </button>
              <button type="button" class="pv656-btn ${sel.slotB === s.id ? "active-b" : ""}" data-slot="B" data-skin="${s.id}">
                ${sel.slotB === s.id ? "Equipped Slot B (My Avatar)" : "Equip Slot B"}
              </button>
            </div>
          </div>
        `).join("")}
      </div>
      <div style="margin-top:10px;font-size:10px;color:#8a94a6;text-align:center;">A PROVADIA Production.</div>
    `;

    drawer.querySelectorAll("[data-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.getAttribute("data-slot");
        const skinId = btn.getAttribute("data-skin");
        if (slot === "A") saveDualWardrobeSelection({ slotA: skinId });
        else saveDualWardrobeSelection({ slotB: skinId });
        renderDrawer();
      });
    });

    const expBtn = drawer.querySelector("[data-action='export-passport']");
    if (expBtn) {
      expBtn.addEventListener("click", async () => {
        const passport = await exportSignedCitizenWardrobePassport();
        const blob = new Blob([JSON.stringify(passport, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "provadia_citizen_wardrobe_passport_v65_6.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      });
    }
  }

  renderDrawer();
  root.appendChild(pill);
  root.appendChild(drawer);
  (options.container || document.body).appendChild(root);
  return root;
}

export async function bootProvadiaV65_6AvatarSystem(opts = {}) {
  mountPersonalHubDualWardrobeUI(opts);

  let THREE = opts.THREE || (typeof window !== "undefined" ? window.THREE : null);
  if (!THREE) {
    try {
      const dynamicImport = new Function("spec", "return import(spec)");
      THREE = await dynamicImport("three");
    } catch (_err) {
      THREE = null;
    }
  }

  if (THREE) {
    installZeroTouchSceneAvatarHook(THREE);
    if (typeof window !== "undefined") {
      if (window.__PROVADIA_LIVE_SCENE__) {
        attachAnimatedCitizensToScene({ THREE, scene: window.__PROVADIA_LIVE_SCENE__ });
      }
      if (Array.isArray(window.__PROVADIA_LIVE_SCENES__)) {
        window.__PROVADIA_LIVE_SCENES__.forEach((sc) => attachAnimatedCitizensToScene({ THREE, scene: sc }));
      }
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("provadia:scene-ready", (ev) => {
      const detail = ev && ev.detail ? ev.detail : {};
      const T = detail.THREE || THREE || window.THREE;
      const sc = detail.scene || window.__PROVADIA_LIVE_SCENE__;
      if (T) installZeroTouchSceneAvatarHook(T);
      if (T && sc) attachAnimatedCitizensToScene({ THREE: T, scene: sc });
    });
  }

  return { version: PROVADIA_V65_6_META.version, skins: TEN_FREE_AVATAR_SKINS.length };
}

if (typeof window !== "undefined" && !window.__PROVADIA_V65_6_DISABLE_AUTOBOOT__) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => { bootProvadiaV65_6AvatarSystem(); });
  } else {
    bootProvadiaV65_6AvatarSystem();
  }
}
