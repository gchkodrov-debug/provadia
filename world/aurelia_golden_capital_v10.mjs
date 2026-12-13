/**
 * PROVADIA v10.0.0-rc1 — CITY 02: AURELIA, THE GOLDEN CAPITAL OF COMMERCE
 * Bespoke Three.js 3D architectural district + enterable Grand Commerce Exchange Interior.
 *
 * Landmarks & Living World:
 *  - Stepped Golden Marble Grand Exchange Ziggurat (W19 Global Merchant Alliance) with rotating astrolabe crown
 *  - Twin Sovereign Mint Coin-Die Obelisk Towers (W02 Living Mint)
 *  - 14 Palatial Terracotta-Gold & Marble Merchant Palaces lining the Grand Canal of Commerce
 *  - Striped Crimson/Amber Colonnade Bazaar Arcades, Emerald Cypress & Palm Courtyards
 *  - 4 Animated Golden Merchant Barges + 32 Independently Walking Citizens/Merchants
 *  - Enterable Walkable Grand Commerce Exchange Interior (3 NPCs, central glowing Exchange Table, AABB bounds)
 *  - Full 4-Time-of-Day Dynamic Illumination (Sunrise, Daylight, Sunset, Night)
 */

function createSeededRand(seed = 20261212) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const AURELIA_V18_PORTALS = Object.freeze([
  { id: 'W13_SOCIAL', label: 'World 13 · Social Media Universe', href: '/w13_social_universe.html', x: 0, z: -11.5, accentHex: 0x54ecff },
  { id: 'EYE_501', label: 'The Eye of Eternity · Product #501', href: '/eye_of_eternity.html', x: 0, z: -11.5, accentHex: 0x7ef6ff },
  { id: 'GLOBE_FILM', label: 'Globe Film · Ancient to Now', href: '/globe_film.html', x: -16, z: -10, accentHex: 0xffd268 },
  { id: 'BLOCKCHAIN_22', label: 'Blockchain & 22 Contracts', href: '/blockchain.html', x: 16, z: -10, accentHex: 0x58e8ff },
  { id: 'CONTRACTS_22', label: '22 Contracts Join & Buy', href: '/contracts_22.html', x: -20, z: -2, accentHex: 0xf4c452 },
  { id: 'NERVOUS_SYSTEM', label: 'Nervous System · Live Mesh', href: '/nervous_system.html', x: 20, z: -2, accentHex: 0x62f4ff },
]);

export function buildAureliaGoldenCapital(THREE, mats) {
  const rand = createSeededRand(202602);
  const group = new THREE.Group();
  group.name = 'AURELIA_GOLDEN_CAPITAL_V10';

  const windowMats = [];
  const lanternMats = [];
  const buildingsMeta = [];
  const citizens = [];
  const barges = [];
  const rotatingCrowns = [];

  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: new THREE.Color(0xffb44c),
    emissiveIntensity: 0.9,
    roughness: 0.22,
    metalness: 0.15,
  });
  windowMats.push(warmWindowMat);

  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: new THREE.Color(0xffbe55),
    emissiveIntensity: 1.5,
    roughness: 0.15,
  });
  lanternMats.push(lanternGlowMat);

  const goldenDomeMat = new THREE.MeshStandardMaterial({
    color: 0xe6b450,
    metalness: 0.78,
    roughness: 0.24,
  });

  const warmMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xf0e4cf,
    roughness: 0.56,
    metalness: 0.08,
  });

  const sandstoneGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd9b37c,
    roughness: 0.72,
    metalness: 0.08,
  });

  // ── 1. STEPPED MARBLE HARBOR QUAY, GRAND PLAZA & TERRACED HILLS ──
  // West & East Marble Terraces flanking the central Canal of Commerce (x in [-11, +11])
  const mainPlaza = new THREE.Mesh(new THREE.BoxGeometry(156, 3.6, 84), mats.ashlarStone);
  mainPlaza.position.set(0, 1.4, -36);
  mainPlaza.receiveShadow = true;
  group.add(mainPlaza);

  const plazaPaving = new THREE.Mesh(new THREE.BoxGeometry(148, 0.35, 76), mats.cobble);
  plazaPaving.position.set(0, 3.3, -36);
  plazaPaving.receiveShadow = true;
  group.add(plazaPaving);

  // Two Flanking Harbor Quays extending south (+Z) into Aurelia Bay
  for (const side of [-1, 1]) {
    const quay = new THREE.Mesh(new THREE.BoxGeometry(58, 3.4, 52), mats.ashlarStone);
    quay.position.set(side * 44, 1.3, 28);
    quay.receiveShadow = true;
    group.add(quay);

    const quayTop = new THREE.Mesh(new THREE.BoxGeometry(54, 0.3, 48), mats.cobble);
    quayTop.position.set(side * 44, 3.1, 28);
    quayTop.receiveShadow = true;
    group.add(quayTop);

    // Golden Marble Parapet Edge
    const edge = new THREE.Mesh(new THREE.BoxGeometry(54, 0.6, 0.8), warmMarbleMat);
    edge.position.set(side * 44, 3.45, 51.6);
    group.add(edge);
  }

  // Grand Arched Marble Commerce Bridge spanning the Canal of Commerce
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(34, 0.9, 9.5), warmMarbleMat);
  bridgeDeck.position.set(0, 4.9, 14);
  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  group.add(bridgeDeck);
  for (const bz of [9.6, 18.4]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(34, 1.1, 0.5), mats.orichalcumGold);
    rail.position.set(0, 5.8, bz);
    group.add(rail);
  }
  for (const bx of [-14, 14]) {
    const stair = new THREE.Mesh(new THREE.BoxGeometry(6.5, 2.0, 9.2), warmMarbleMat);
    stair.position.set(bx, 3.8, 14);
    group.add(stair);
  }

  // Sun-Drenched Golden Terraced Backdrop Hills behind Aurelia
  const hillSpecs = [
    [-72, 16, -98, 46, 26, 36],
    [-22, 20, -108, 52, 34, 40],
    [32, 19, -104, 50, 32, 38],
    [78, 15, -95, 44, 24, 36],
  ];
  for (const [hx, hy, hz, sx, sy, sz] of hillSpecs) {
    const hill = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 2), sandstoneGoldMat);
    hill.position.set(hx, hy, hz);
    hill.scale.set(sx, sy, sz);
    hill.receiveShadow = true;
    group.add(hill);
  }

  // ── 2. HERO LANDMARK: GRAND EXCHANGE ZIGGURAT (W19 GLOBAL MERCHANT ALLIANCE) ──
  const zigBase = new THREE.Mesh(new THREE.BoxGeometry(44, 8, 30), warmMarbleMat);
  zigBase.position.set(0, 7.2, -40);
  zigBase.castShadow = true;
  zigBase.receiveShadow = true;
  group.add(zigBase);

  // Colonnade Portico (10 Fluted Marble Columns)
  for (let i = -4.5; i <= 4.5; i += 1) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 8.2, 12), warmMarbleMat);
    col.position.set(i * 4.0, 7.4, -24.2);
    col.castShadow = true;
    group.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 1.7), mats.orichalcumGold);
    cap.position.set(i * 4.0, 11.6, -24.2);
    group.add(cap);
  }
  const entablature = new THREE.Mesh(new THREE.BoxGeometry(45, 1.6, 3.2), mats.orichalcumGold);
  entablature.position.set(0, 12.6, -24.2);
  group.add(entablature);

  // Ziggurat Tier 2 + Clerestory Illuminated Arches
  const zigTier2 = new THREE.Mesh(new THREE.BoxGeometry(32, 7.2, 22), sandstoneGoldMat);
  zigTier2.position.set(0, 14.8, -40);
  zigTier2.castShadow = true;
  group.add(zigTier2);

  for (let wx = -12; wx <= 12; wx += 4) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.4, 0.35), warmWindowMat);
    w.position.set(wx, 15.0, -28.85);
    group.add(w);
  }

  // Grand Gilded Ribbed Dome + Rotating Astrolabe Crown
  const dome = new THREE.Mesh(new THREE.SphereGeometry(11.5, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54), goldenDomeMat);
  dome.position.set(0, 18.2, -40);
  dome.castShadow = true;
  group.add(dome);

  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 31.8, -40);
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.28, 10, 36), mats.orichalcumGold);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.22, 10, 32), mats.orichalcumGold);
  ring2.rotation.x = Math.PI * 0.38;
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(1.3, 0), lanternGlowMat);
  crownGroup.add(ring1, ring2, orb);
  group.add(crownGroup);
  rotatingCrowns.push(crownGroup);
  buildingsMeta.push({ name: 'W19 Grand Exchange Ziggurat', x: 0, z: -40 });

  // ── 3. TWIN SOVEREIGN MINT COIN-DIE OBELISK TOWERS (W02 LIVING MINT) ──
  for (const ox of [-38, 38]) {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.5, 5.0, 9.5), warmMarbleMat);
    plinth.position.set(ox, 5.8, -36);
    plinth.castShadow = true;
    group.add(plinth);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 3.2, 24, 8), mats.orichalcumGold);
    shaft.position.set(ox, 20.0, -36);
    shaft.castShadow = true;
    group.add(shaft);
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(2.1, 0), lanternGlowMat);
    beacon.position.set(ox, 33.8, -36);
    group.add(beacon);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.22, 8, 28), mats.orichalcumGold);
    halo.position.set(ox, 33.8, -36);
    group.add(halo);
    rotatingCrowns.push(halo);
    buildingsMeta.push({ name: ox < 0 ? 'W02 Mint Obelisk West' : 'W02 Mint Obelisk East', x: ox, z: -36 });
  }

  // ── 4. 14 PALATIAL MERCHANT PALACES & ILLUMINATED BAZAAR ARCADES ──
  const palaceSpecs = [
    // West Commerce Quay (7 Palaces)
    [-58, -14, 15, 12.5, 13, mats.warmPlaster, mats.terracottaRoof, mats.awningCrimson, 'Aurelia Spice Exchange'],
    [-36, -12, 14, 11.0, 12, mats.ochrePlaster, mats.terracottaRoof, mats.awningAmber, 'Chamber of Trust Bureau'],
    [-56, 10, 14, 10.5, 13, mats.rosePlaster, mats.terracottaRoof, mats.awningTeal, 'Eternal Gallery Arcade (W22)'],
    [-32, 12, 13, 12.0, 11, warmMarbleMat, goldenDomeMat, mats.awningCrimson, 'Wallet & DeFi Pavilion (W20)'],
    [-56, 32, 14, 9.5, 12, mats.warmPlaster, mats.slateRoof, mats.awningAmber, 'Harbor Guild Countinghouse'],
    [-32, 34, 12, 10.0, 11, mats.ochrePlaster, mats.terracottaRoof, mats.awningCrimson, 'Orichalcum Jewelers Hall'],
    [-18, -22, 11, 10.5, 11, warmMarbleMat, goldenDomeMat, mats.awningTeal, 'West Mint Treasury Annex'],
    // East Commerce Quay (7 Palaces)
    [58, -14, 15, 12.5, 13, mats.ochrePlaster, mats.terracottaRoof, mats.awningAmber, 'Global Merchant Guildhouse'],
    [36, -12, 14, 11.5, 12, warmMarbleMat, goldenDomeMat, mats.awningCrimson, 'Broadcast Murmuration Hall (W13)'],
    [56, 10, 14, 10.5, 13, mats.warmPlaster, mats.terracottaRoof, mats.awningTeal, 'Silk & Astrolabe Emporium'],
    [32, 12, 13, 12.0, 11, mats.rosePlaster, mats.terracottaRoof, mats.awningAmber, 'Token Factory Showcase (W02)'],
    [56, 32, 14, 9.5, 12, mats.ochrePlaster, mats.slateRoof, mats.awningCrimson, 'Aurelia Customs & Port Hall'],
    [32, 34, 12, 10.0, 11, warmMarbleMat, mats.terracottaRoof, mats.awningTeal, 'Navigator Chart House'],
    [18, -22, 11, 10.5, 11, warmMarbleMat, goldenDomeMat, mats.awningAmber, 'East Mint Treasury Annex'],
  ];

  for (const [px, pz, w, h, d, wallMat, roofMat, awnMat, label] of palaceSpecs) {
    const b = new THREE.Group();
    b.position.set(px, 3.25, pz);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    body.position.y = h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    b.add(body);

    // Golden Cornice Belt
    const belt = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.55, d + 0.5), mats.orichalcumGold);
    belt.position.y = h - 0.3;
    b.add(belt);

    // Roof: either Gilded Dome or Pitched Mediterranean Roof
    if (roofMat === goldenDomeMat) {
      const miniDome = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, d) * 0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), goldenDomeMat);
      miniDome.position.y = h;
      miniDome.castShadow = true;
      b.add(miniDome);
    } else {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 3.8, 4), roofMat);
      roof.position.y = h + 1.9;
      roof.rotation.y = Math.PI * 0.25;
      roof.castShadow = true;
      b.add(roof);
    }

    // Illuminated Windows on Front & Canal-Facing Walls
    const cols = Math.max(2, Math.floor(w / 3.4));
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const wx = -w * 0.36 + (cols === 1 ? 0 : (c / (cols - 1)) * w * 0.72);
        const wy = 3.2 + r * 3.8;
        if (wy + 1.2 < h) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.0, 0.22), warmWindowMat);
          win.position.set(wx, wy, d * 0.5 + 0.05);
          b.add(win);
        }
      }
    }

    // Striped Bazaar Awning over ground floor
    const awn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.32, 2.4), awnMat);
    awn.position.set(0, 3.1, d * 0.5 + 1.1);
    awn.rotation.x = 0.22;
    b.add(awn);

    group.add(b);
    buildingsMeta.push({ name: label, x: px, z: pz });
  }

  // ── 5. EMERALD CYPRESS GROVES & BRASS HARBOR LANTERNS ──
  const treeCoords = [
    [-22, -4], [-18, 4], [-18, 24], [-18, 44], [22, -4], [18, 4], [18, 24], [18, 44],
    [-46, -24], [46, -24], [-66, 2], [66, 2], [-44, 46], [44, 46],
  ];
  for (const [tx, tz] of treeCoords) {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 2.8, 7), mats.agedTimber);
    trunk.position.set(tx, 4.6, tz);
    group.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.55, 6.4, 9), mats.foliage);
    crown.position.set(tx, 8.2, tz);
    crown.castShadow = true;
    group.add(crown);
  }

  const lanternCoords = [
    [-16, 0], [16, 0], [-16, 14], [16, 14], [-16, 28], [16, 28], [-16, 42], [16, 42],
    [-26, -20], [0, -20], [26, -20], [-44, 22], [44, 22],
  ];
  for (const [lx, lz] of lanternCoords) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 4.5, 8), mats.darkBronze);
    post.position.set(lx, 5.5, lz);
    group.add(post);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), lanternGlowMat);
    globe.position.set(lx, 7.9, lz);
    group.add(globe);
  }

  // ── 6. 4 ANIMATED GOLDEN MERCHANT BARGES ON THE GRAND CANAL ──
  for (let i = 0; i < 4; i += 1) {
    const barge = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 9.6), mats.agedTimber);
    hull.position.y = 0.65;
    hull.castShadow = true;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 9.8), mats.orichalcumGold);
    trim.position.y = 1.25;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.5, 4.4), i % 2 === 0 ? mats.awningCrimson : mats.awningAmber);
    canopy.position.set(0, 2.0, -0.5);
    const bowLight = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), lanternGlowMat);
    bowLight.position.set(0, 1.85, 4.8);
    barge.add(hull, trim, canopy, bowLight);
    const laneX = i % 2 === 0 ? -4.8 : 4.8;
    const startZ = 20 + i * 16;
    barge.position.set(laneX, 0.2, startZ);
    group.add(barge);
    barges.push({ mesh: barge, laneX, phase: i * 1.6, dir: i % 2 === 0 ? 1 : -1, baseZ: startZ });
  }

  // ── 7. 32 INDEPENDENTLY WALKING MERCHANTS & CITIZENS ──
  const robeColors = [0xc94a38, 0xd89b32, 0x267486, 0x7b3e6d, 0x3b6e4c, 0xd6c7a8];
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2b896, roughness: 0.75 });
  for (let i = 0; i < 32; i += 1) {
    const c = new THREE.Group();
    const robeMat = new THREE.MeshStandardMaterial({ color: robeColors[i % robeColors.length], roughness: 0.8 });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.18, 8), robeMat);
    torso.position.y = 0.72;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), skinMat);
    head.position.y = 1.52;
    c.add(torso, head);
    const zone = i % 3;
    const baseX = zone === 0 ? -42 + rand() * 24 : (zone === 1 ? 18 + rand() * 24 : -26 + rand() * 52);
    const baseZ = zone === 2 ? -20 + rand() * 14 : -4 + rand() * 44;
    c.position.set(baseX, 3.25, baseZ);
    group.add(c);
    citizens.push({
      mesh: c,
      baseX,
      baseZ,
      ampX: 2.5 + rand() * 5.0,
      ampZ: 2.0 + rand() * 5.0,
      speed: 0.35 + rand() * 0.45,
      phase: rand() * Math.PI * 2,
    });
  }

  // Warm Architectural Point Lights
  const grandPlazaLight = new THREE.PointLight(0xffcb78, 4.5, 115, 1.2);
  grandPlazaLight.position.set(0, 22, -20);
  const canalWarmLight = new THREE.PointLight(0xffb454, 3.2, 85, 1.2);
  canalWarmLight.position.set(0, 12, 24);
  group.add(grandPlazaLight, canalWarmLight);

  // ── 8. FILE 237 (v18.0) — AURELIA LIVE 3D W13 CLOCKWORK OBSERVATORY PODIUM + IN-CITY SCREEN PORTALS ──
  // Mounted strictly inside the unlocked Aurelia 3D city (ZERO impact on File 230 at-rest arrival cylinder!).
  const portalHitTargets = [];
  const w13ObservatoryPodium = new THREE.Group();
  w13ObservatoryPodium.name = 'W13_CLOCKWORK_OBSERVATORY_PODIUM_V18';
  w13ObservatoryPodium.position.set(0, 3.48, -11.5);
  group.add(w13ObservatoryPodium);

  const obsBronzeMat = (mats && mats.darkBronze) || new THREE.MeshStandardMaterial({
    color: 0x4d3c28,
    metalness: 0.84,
    roughness: 0.30,
  });
  const obsGoldMat = (mats && mats.orichalcumGold) || goldenDomeMat;
  const obsCyanMat = new THREE.MeshStandardMaterial({
    color: 0x5ef4ff,
    emissive: new THREE.Color(0x38e4ff),
    emissiveIntensity: 1.55,
    roughness: 0.18,
    metalness: 0.25,
  });

  // Stepped Octagonal Marble & Orichalcum Podium Plinth + Glowing Cyan Ley-Ring
  const podStep1 = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.4, 0.85, 8), warmMarbleMat);
  podStep1.position.y = 0.425;
  const podStep2 = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.1, 0.95, 8), obsBronzeMat);
  podStep2.position.y = 1.32;
  const podCollar = new THREE.Mesh(new THREE.TorusGeometry(4.7, 0.18, 10, 32), obsGoldMat);
  podCollar.rotation.x = Math.PI * 0.5;
  podCollar.position.y = 1.82;
  const podLeyRing = new THREE.Mesh(new THREE.TorusGeometry(5.95, 0.10, 8, 40), obsCyanMat);
  podLeyRing.rotation.x = Math.PI * 0.5;
  podLeyRing.position.y = 0.88;
  w13ObservatoryPodium.add(podStep1, podStep2, podCollar, podLeyRing);

  // Sculpted Observatory Column Tower lifting the parting Clockwork Dome above Aurelia's red roofs!
  const obsPedestalShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.1, 6.2, 12), obsBronzeMat);
  obsPedestalShaft.position.y = 4.9;
  const obsCrownRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.22, 10, 36), obsGoldMat);
  obsCrownRing.rotation.x = Math.PI * 0.5;
  obsCrownRing.position.y = 8.1;
  w13ObservatoryPodium.add(obsPedestalShaft, obsCrownRing);

  // Parting 2-Half Sculpted Bronze Clockwork Dome (`domeHalfW`, `domeHalfE`)
  const domePivotY = 8.4;
  const domeHalfW = new THREE.Group();
  domeHalfW.name = 'W13_Clockwork_Dome_Half_W';
  domeHalfW.position.set(0, domePivotY, 0);
  const domeShellW = new THREE.Mesh(
    new THREE.SphereGeometry(3.35, 22, 14, Math.PI * 0.5, Math.PI, 0, Math.PI * 0.56),
    obsBronzeMat,
  );
  domeShellW.material.side = THREE.DoubleSide;
  const domeRibW = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.12, 8, 24, Math.PI * 0.56), obsGoldMat);
  domeRibW.rotation.y = Math.PI;
  domeHalfW.add(domeShellW, domeRibW);

  const domeHalfE = new THREE.Group();
  domeHalfE.name = 'W13_Clockwork_Dome_Half_E';
  domeHalfE.position.set(0, domePivotY, 0);
  const domeShellE = new THREE.Mesh(
    new THREE.SphereGeometry(3.35, 22, 14, -Math.PI * 0.5, Math.PI, 0, Math.PI * 0.56),
    obsBronzeMat,
  );
  domeShellE.material.side = THREE.DoubleSide;
  const domeRibE = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.12, 8, 24, Math.PI * 0.56), obsGoldMat);
  domeHalfE.add(domeShellE, domeRibE);
  w13ObservatoryPodium.add(domeHalfW, domeHalfE);

  // 6-Strata Eye of Eternity Core (`STRATUM_01_SOLNIK_CORE` .. `STRATUM_06_CLOCKWORK_CROWN`)
  const eyeStrataGroup = new THREE.Group();
  eyeStrataGroup.name = 'W13_6Strata_Eye_Of_Eternity_Core';
  eyeStrataGroup.position.set(0, domePivotY + 1.55, 0);
  const eyeStrataRings = [];
  const strataRadii = [0.68, 1.05, 1.42, 1.78, 2.12, 2.48];
  const strataNames = [
    'STRATUM_01_SOLNIK_CORE',
    'STRATUM_02_EARTH_CRUST',
    'STRATUM_03_OCEAN_LEY',
    'STRATUM_04_ATMOS_NET',
    'STRATUM_05_29_WORLDS',
    'STRATUM_06_CLOCKWORK_CROWN',
  ];
  const eyeCorePrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 1), obsCyanMat);
  eyeCorePrism.name = strataNames[0];
  eyeStrataGroup.add(eyeCorePrism);
  for (let s = 1; s < strataRadii.length; s += 1) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(strataRadii[s], 0.065, 8, 28),
      s % 2 === 1 ? obsCyanMat : obsGoldMat,
    );
    ring.name = strataNames[s];
    ring.rotation.x = (s * 0.42);
    ring.rotation.y = (s * 0.65);
    eyeStrataGroup.add(ring);
    eyeStrataRings.push(ring);
  }
  const eyeHitProxy = new THREE.Mesh(new THREE.SphereGeometry(2.5, 12, 10), new THREE.MeshBasicMaterial({ visible: false }));
  eyeHitProxy.userData = { portalId: 'EYE_501', label: 'The Eye of Eternity · Product #501', href: '/eye_of_eternity.html' };
  eyeStrataGroup.add(eyeHitProxy);
  portalHitTargets.push(eyeHitProxy);
  w13ObservatoryPodium.add(eyeStrataGroup);

  // 7 Glowing Social Hologram Beacons (`TikTok`, `YouTube`, `Instagram`, `Snapchat`, `Pinterest`, `Facebook`, `X`)
  const SOCIAL_BEACONS_7 = [
    { name: 'TikTok', color: 0x58f2ff },
    { name: 'YouTube', color: 0xff8a7a },
    { name: 'Instagram', color: 0xffb8e0 },
    { name: 'Snapchat', color: 0xffe878 },
    { name: 'Pinterest', color: 0xff9a8a },
    { name: 'Facebook', color: 0x7ab8ff },
    { name: 'X', color: 0xc8f4ff },
  ];
  const socialBeaconNodes = [];
  const beaconsOrbitGroup = new THREE.Group();
  beaconsOrbitGroup.name = 'W13_7_Social_Hologram_Beacons';
  beaconsOrbitGroup.position.set(0, domePivotY + 2.8, 0);
  for (let b = 0; b < SOCIAL_BEACONS_7.length; b += 1) {
    const sb = SOCIAL_BEACONS_7[b];
    const ang = (b / SOCIAL_BEACONS_7.length) * Math.PI * 2;
    const orbitR = 5.4;
    const node = new THREE.Group();
    node.name = `W13_Social_Beacon_${sb.name}`;
    const cardMat = new THREE.MeshBasicMaterial({
      color: sb.color,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const holoCard = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.05), cardMat);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 6, 4), obsGoldMat);
    frame.rotation.z = Math.PI * 0.25;
    const thread = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6),
      new THREE.MeshBasicMaterial({ color: 0x54ecff, transparent: true, opacity: 0.45 }),
    );
    thread.position.y = -1.45;
    holoCard.userData = { portalId: 'W13_SOCIAL', label: `W13 Social Universe (${sb.name})`, href: '/w13_social_universe.html' };
    node.add(holoCard, frame, thread);
    node.position.set(Math.cos(ang) * orbitR, 0.8 + (b % 2) * 0.55, Math.sin(ang) * orbitR);
    node.lookAt(0, node.position.y, 0);
    beaconsOrbitGroup.add(node);
    portalHitTargets.push(holoCard);
    socialBeaconNodes.push({ node, ang, orbitR, baseY: 0.8 + (b % 2) * 0.55 });
  }
  w13ObservatoryPodium.add(beaconsOrbitGroup);

  const podiumHitProxy = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 7.6, 10), new THREE.MeshBasicMaterial({ visible: false }));
  podiumHitProxy.position.y = 4.2;
  podiumHitProxy.userData = { portalId: 'W13_SOCIAL', label: 'World 13 · Social Media Universe', href: '/w13_social_universe.html' };
  w13ObservatoryPodium.add(podiumHitProxy);
  portalHitTargets.push(podiumHitProxy);

  const obsLight = new THREE.PointLight(0x52ecff, 4.2, 34, 1.4);
  obsLight.position.set(0, domePivotY + 2.2, 0);
  w13ObservatoryPodium.add(obsLight);

  // Organized In-City v18 Screen Portal Waystones flanking Aurelia's Grand Plaza
  const waystoneCrystals = [];
  for (let p = 2; p < AURELIA_V18_PORTALS.length; p += 1) {
    const pSpec = AURELIA_V18_PORTALS[p];
    const wg = new THREE.Group();
    wg.name = `Aurelia_Portal_Waystone_${pSpec.id}`;
    wg.position.set(pSpec.x, 3.45, pSpec.z);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 3.2, 8), obsBronzeMat);
    shaft.position.y = 1.6;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 8, 20), obsGoldMat);
    ring.position.y = 3.65;
    const crys = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.46, 0),
      new THREE.MeshStandardMaterial({
        color: pSpec.accentHex,
        emissive: new THREE.Color(pSpec.accentHex),
        emissiveIntensity: 1.45,
        roughness: 0.18,
      }),
    );
    crys.position.y = 3.65;
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 4.4, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = 2.2;
    hit.userData = { portalId: pSpec.id, label: pSpec.label, href: pSpec.href };
    wg.add(shaft, ring, crys, hit);
    group.add(wg);
    portalHitTargets.push(hit);
    waystoneCrystals.push({ crys, ring, phase: p * 1.1 });
  }
  buildingsMeta.push({ name: 'W13 Clockwork Observatory Podium (Eye #501 + 7 Beacons)', x: 0, z: -11.5 });

  let observatoryOpenOverride = null;
  function setObservatoryOpen(fractionOrNull) {
    observatoryOpenOverride = fractionOrNull === null || fractionOrNull === undefined
      ? null
      : Math.max(0, Math.min(1, Number(fractionOrNull) || 0));
    return observatoryOpenOverride;
  }

  function pickPortalFromRaycaster(raycaster) {
    if (!raycaster || typeof raycaster.intersectObjects !== 'function') return null;
    const hits = raycaster.intersectObjects(portalHitTargets, false);
    if (!hits || hits.length === 0) return null;
    const ud = hits[0].object && hits[0].object.userData;
    return ud ? { portalId: ud.portalId, label: ud.label, href: ud.href, distance: Number((hits[0].distance || 0).toFixed(2)) } : null;
  }

  function update(dt, t, timeOfDay) {
    const isNight = timeOfDay === 'NIGHT';
    const isSunset = timeOfDay === 'SUNSET';
    const isSunrise = timeOfDay === 'SUNRISE';
    warmWindowMat.emissiveIntensity = isNight ? 1.85 : (isSunset ? 1.25 : (isSunrise ? 0.7 : 0.18));
    lanternGlowMat.emissiveIntensity = isNight ? 2.4 : (isSunset ? 1.65 : 0.65);
    grandPlazaLight.intensity = isNight ? 7.2 : (isSunset ? 4.8 : 2.2);
    canalWarmLight.intensity = isNight ? 5.2 : (isSunset ? 3.4 : 1.5);

    // Animate W13 Parting 2-Half Bronze Clockwork Dome + 6-Strata Eye Core + 7 Social Beacons!
    const openFrac = observatoryOpenOverride !== null
      ? observatoryOpenOverride
      : (0.55 + 0.40 * Math.sin(t * 0.42));
    domeHalfW.position.x = -openFrac * 1.65;
    domeHalfW.rotation.z = openFrac * 0.34;
    domeHalfE.position.x = openFrac * 1.65;
    domeHalfE.rotation.z = -openFrac * 0.34;

    eyeStrataGroup.position.y = domePivotY + 1.35 + openFrac * 1.25 + Math.sin(t * 1.6) * 0.12;
    eyeCorePrism.rotation.y = t * 1.1;
    eyeCorePrism.rotation.x = Math.sin(t * 0.8) * 0.35;
    for (let s = 0; s < eyeStrataRings.length; s += 1) {
      eyeStrataRings[s].rotation.z = t * (0.32 + s * 0.14) * (s % 2 === 0 ? 1 : -1);
      eyeStrataRings[s].rotation.y = t * (0.24 + s * 0.08);
    }
    beaconsOrbitGroup.rotation.y = t * 0.22;
    for (let b = 0; b < socialBeaconNodes.length; b += 1) {
      const bn = socialBeaconNodes[b];
      bn.node.position.y = bn.baseY + Math.sin(t * 1.8 + b) * 0.22 + openFrac * 0.45;
    }
    obsLight.intensity = (isNight ? 6.4 : 4.2) + openFrac * 2.4;

    for (let w = 0; w < waystoneCrystals.length; w += 1) {
      const wc = waystoneCrystals[w];
      wc.crys.rotation.y = t * 1.2 + wc.phase;
      wc.crys.position.y = 3.65 + Math.sin(t * 2.0 + wc.phase) * 0.16;
      wc.ring.rotation.y = -t * 0.8 + wc.phase;
    }

    for (let i = 0; i < rotatingCrowns.length; i += 1) {
      rotatingCrowns[i].rotation.y += dt * (i === 0 ? 0.42 : 0.58);
    }
    for (const b of barges) {
      const z = 18 + ((t * 2.2 * b.dir + b.baseZ + 60) % 52);
      b.mesh.position.z = z;
      b.mesh.position.y = 0.22 + Math.sin(t * 2.1 + b.phase) * 0.12;
      b.mesh.rotation.y = b.dir > 0 ? 0 : Math.PI;
    }
    for (const ci of citizens) {
      const nx = ci.baseX + Math.sin(t * ci.speed + ci.phase) * ci.ampX;
      const nz = ci.baseZ + Math.cos(t * ci.speed * 0.8 + ci.phase) * ci.ampZ;
      ci.mesh.rotation.y = Math.atan2(nx - ci.mesh.position.x, nz - ci.mesh.position.z);
      ci.mesh.position.x = nx;
      ci.mesh.position.z = nz;
      ci.mesh.position.y = 3.25 + Math.abs(Math.sin(t * ci.speed * 6.0 + ci.phase)) * 0.08;
    }
  }

  const aureliaApi = {
    group,
    buildingsMeta,
    citizensMeta: citizens,
    bargesMeta: barges,
    w13ObservatoryPodium,
    portalHitTargets,
    portals: AURELIA_V18_PORTALS,
    setObservatoryOpen,
    pickPortalFromRaycaster,
    update,
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_AURELIA_W13_PODIUM = aureliaApi;
  }

  return aureliaApi;
}

/**
 * Walkable Grand Commerce Exchange Interior (Aurelia W19 / W20 / W09).
 */
export function buildAureliaExchangeInterior(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'AURELIA_GRAND_EXCHANGE_INTERIOR_V10';

  const marble = new THREE.MeshStandardMaterial({ color: 0xf1e6d2, roughness: 0.42, metalness: 0.08 });
  const gold = mats.orichalcumGold;

  // Floor & Vaulted Ceiling
  const floor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 22), marble);
  floor.position.set(0, -0.2, 0);
  floor.receiveShadow = true;
  group.add(floor);

  const rug = new THREE.Mesh(new THREE.BoxGeometry(10, 0.06, 14), mats.carpetCrimson);
  rug.position.set(0, 0.03, 0);
  group.add(rug);

  // Walls & Fluted Interior Columns
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 0.6), marble);
  backWall.position.set(0, 5, -10.5);
  group.add(backWall);
  for (const sx of [-10.5, 10.5]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.6, 10, 22), marble);
    sw.position.set(sx, 5, 0);
    group.add(sw);
    for (const cz of [-7, -2, 3, 8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 9.2, 12), gold);
      col.position.set(sx * 0.82, 4.6, cz);
      group.add(col);
    }
  }
  const domeRoof = new THREE.Mesh(new THREE.SphereGeometry(12, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), marble);
  domeRoof.position.set(0, 9.2, 0);
  domeRoof.material.side = THREE.BackSide;
  group.add(domeRoof);

  // Central On-Chain Exchange Table & Rotating Golden Astrolabe Scale (80/20 Commerce & AMM DEX)
  const table = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 1.15, 16), gold);
  table.position.set(0, 0.58, -2.2);
  group.add(table);
  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.09, 10, 32), new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: new THREE.Color(0xffb84c), emissiveIntensity: 1.6 }));
  holoRing.position.set(0, 2.3, -2.2);
  group.add(holoRing);

  // Merchant Till Desk + 3 Resident Merchant/Auditor NPCs
  const desk = new THREE.Mesh(new THREE.BoxGeometry(8.0, 1.2, 1.6), mats.agedTimber);
  desk.position.set(0, 0.6, -7.2);
  group.add(desk);
  const npcSpecs = [
    [-2.4, -8.3, 0xb83a32],
    [0, -8.3, 0xd4962a],
    [2.4, -8.3, 0x267486],
  ];
  for (const [nx, nz, colHex] of npcSpecs) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.35, 10), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.7 }));
    body.position.set(nx, 0.85, nz);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshStandardMaterial({ color: 0xe6bf9c, roughness: 0.7 }));
    head.position.set(nx, 1.75, nz);
    group.add(body, head);
  }

  const amb = new THREE.AmbientLight(0xfff0d4, 1.2);
  const p1 = new THREE.PointLight(0xffcb78, 6.0, 32, 1.2);
  p1.position.set(0, 7.5, -2);
  const p2 = new THREE.PointLight(0xffe4b8, 3.6, 24, 1.2);
  p2.position.set(0, 4.5, 5);
  group.add(amb, p1, p2);

  return { group, holoRing };
}
