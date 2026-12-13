/**
 * PROVADIA v16.0 (Files 224 + 225) — MY PROVADIA: THE CITIZEN'S WA13 SKY-SANCTUARY
 * + OPEN BALCONY OVERLOOKING THE LIVING CITY + WALKABLE SKY-BRIDGE + 4 ARTICULATED
 *   TRELLIS.2 / BLENDER #501 LIVING INSTRUMENTS WITH DALLAS CLOUNCH ACTIVATE CHOREOGRAPHY
 *
 * Pure Browser + Node-safe Three.js ES module.
 * - Elevated WA13 Sky-Sanctuary at y = +24.0m overlooking the living 3D Atlantis &
 *   One-Land archipelago below (ocean, sunlit islands, waterfalls, arched bridges,
 *   W15 Blue Hologram beacon, and 48 animated golden agent silhouettes crossing below).
 * - Open Marble & Orichalcum Balcony (z = +7.5..+15.8m) + Threshold Doorway opening
 *   onto a walkable descending Sky-Bridge (z = +15.8..+48m) with WASD/Arrow/click-to-walk.
 * - 5 Physical Diegetic Stations:
 *     1. 4 Sculpted Instrument Pedestals (INST-HOME-01..04) loading real articulated GLBs
 *        from ./models/home_instruments/ with sculpted 9-part procedural fallbacks.
 *     2. Artifacts & NFT Reliquary Wall (31-Layer Coin relief, Craft Seals, Software Shelf).
 *     3. Partner & Shift Console with Sworn Partner 3D sculpted humanoid figure.
 *     4. Vault Corner Pedestal (Citizenship, Solnik Memory-Consent, quiet Read-Only Wallet).
 *     5. Warm Support Hearth Alcove (support as a welcoming place, not an inbox).
 * - Genuine 3D Dallas Clounch ACTIVATE Choreography (0-100%):
 *     0-20% PRESENT -> 20-55% SEPARATE -> 55-75% EXPLAIN -> 75-88% OPERATE -> 88-100% REASSEMBLE
 *     with manual progress scrubber (`setActivateProgress(u)`) + part highlight.
 * - Instant 1-Click Interior Theme Swap (ATLANTEAN_SKY_SANCTUARY, OBSIDIAN_HORIZON_VILLA,
 *   AURELIA_GOLDEN_LOGGIA) with zero loss of artifacts or entitlements.
 * - Exposes window.PROVADIA_MY_HOME_V16 = { mount, setCameraPose, stepFrame, activateInstrument,
 *   setActivateProgress, setTheme, getState, walkOutToCity, focusStation, ... }.
 */

export const HOME_Y = 24.0;

export const HOME_THEMES = Object.freeze({
  ATLANTEAN_SKY_SANCTUARY: {
    id: 'ATLANTEAN_SKY_SANCTUARY',
    label: 'Atlantean Sky Sanctuary',
    marbleHex: 0xede6d8,
    floorHex: 0xe3d8c4,
    bronzeHex: 0x52412c,
    goldHex: 0xe2b85c,
    accentHex: 0x4ae8ff,
    wallHex: 0xdcd2be,
    domeHex: 0x3b7672,
    hearthHex: 0xffa648,
    ambientHex: 0xffd6a4,
  },
  OBSIDIAN_HORIZON_VILLA: {
    id: 'OBSIDIAN_HORIZON_VILLA',
    label: 'Obsidian Horizon Villa',
    marbleHex: 0x222938,
    floorHex: 0x171d29,
    bronzeHex: 0x3b3328,
    goldHex: 0xf0c974,
    accentHex: 0x58f0ff,
    wallHex: 0x1c2332,
    domeHex: 0x1b334c,
    hearthHex: 0xff9a44,
    ambientHex: 0x9ec8f0,
  },
  AURELIA_GOLDEN_LOGGIA: {
    id: 'AURELIA_GOLDEN_LOGGIA',
    label: 'Aurelia Golden Loggia',
    marbleHex: 0xf0dfc2,
    floorHex: 0xe6cda4,
    bronzeHex: 0x6a4a24,
    goldHex: 0xf4c756,
    accentHex: 0xffc857,
    wallHex: 0xe5cca6,
    domeHex: 0xb66238,
    hearthHex: 0xffb85c,
    ambientHex: 0xffe0ad,
  },
});

export const HOME_INSTRUMENTS_CATALOG = Object.freeze([
  {
    id: 'INST-HOME-01',
    name: 'Sovereign Coin Assayer',
    subtitle: 'Chain 777111 + Solana PROVADIA Coin + Living Coin NFT',
    packId: 'coin_31_layers',
    filmId: 'FILM-001',
    glbFile: 'home_inst_01_sovereign_coin_assayer.glb',
    pedestalPos: { x: -5.4, y: HOME_Y, z: 2.8 },
    accentHex: 0xffcf60,
    primaryHex: 0xd8a846,
    secondaryHex: 0x423526,
    shapeKind: 'COIN_ASSAYER',
    parts: [
      { name: 'PART_BASE_PLINTH', label: 'Aurelian Assay Base', explode: [0, -0.34, 0] },
      { name: 'PART_OUTER_SHELL_N', label: 'North Sovereign Caliper', explode: [0, 0.08, -0.62] },
      { name: 'PART_OUTER_SHELL_E', label: 'East Ledger Ring Arc', explode: [0.62, 0.08, 0] },
      { name: 'PART_OUTER_SHELL_S', label: 'South Mint Guard', explode: [0, 0.08, 0.62] },
      { name: 'PART_OUTER_SHELL_W', label: 'West Provenance Arc', explode: [-0.62, 0.08, 0] },
      { name: 'PART_CROWN_RING', label: '31-Layer Relief Crown', explode: [0, 0.68, 0] },
      { name: 'PART_INNER_GIMBAL', label: 'Dual-Chain Assay Gimbal', explode: [0, 0.28, 0] },
      { name: 'PART_CLOCKWORK_CORE', label: 'Hollow Die Harmonic Core', explode: [0, 0.02, 0] },
      { name: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Inside Crystal', explode: [0, 0.48, 0] },
    ],
  },
  {
    id: 'INST-HOME-02',
    name: 'Harmonic Atlas Compass',
    subtitle: 'Product #501 HA-E01 · Radix-2 FFT + 29-World Pulse',
    packId: 'harmonic_atlas_bronze',
    filmId: 'FILM-002',
    glbFile: 'home_inst_02_harmonic_atlas_compass.glb',
    pedestalPos: { x: -1.9, y: HOME_Y, z: 0.6 },
    accentHex: 0x52ecff,
    primaryHex: 0xc99c4c,
    secondaryHex: 0x2c4b5c,
    shapeKind: 'HARMONIC_ATLAS',
    parts: [
      { name: 'PART_BASE_PLINTH', label: 'HA-E01 Bronze Footing', explode: [0, -0.34, 0] },
      { name: 'PART_OUTER_SHELL_N', label: 'North Harmonic Meridian', explode: [0, 0.12, -0.64] },
      { name: 'PART_OUTER_SHELL_E', label: 'East Resonance Petal', explode: [0.64, 0.12, 0] },
      { name: 'PART_OUTER_SHELL_S', label: 'South Archipelago Vernier', explode: [0, 0.12, 0.64] },
      { name: 'PART_OUTER_SHELL_W', label: 'West Spectral Petal', explode: [-0.64, 0.12, 0] },
      { name: 'PART_CROWN_RING', label: '29-World Azimuth Crown', explode: [0, 0.72, 0] },
      { name: 'PART_INNER_GIMBAL', label: 'Radix-2 FFT Gimbal Ring', explode: [0, 0.30, 0] },
      { name: 'PART_CLOCKWORK_CORE', label: 'Harmonic Resonator Rotor', explode: [0, 0.02, 0] },
      { name: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Inside Crystal', explode: [0, 0.50, 0] },
    ],
  },
  {
    id: 'INST-HOME-03',
    name: 'Antikythera Chrono-Astrolabe',
    subtitle: '290-Quest Timeline + Sworn Partner Handover + Chronicle',
    packId: 'antikythera_mechanism',
    filmId: 'FILM-023',
    glbFile: 'home_inst_03_antikythera_astrolabe.glb',
    pedestalPos: { x: 1.9, y: HOME_Y, z: 0.6 },
    accentHex: 0x7ef6ff,
    primaryHex: 0xba8b42,
    secondaryHex: 0x3b4e54,
    shapeKind: 'ANTIKYTHERA',
    parts: [
      { name: 'PART_BASE_PLINTH', label: 'Epoch Pedestal Cradle', explode: [0, -0.34, 0] },
      { name: 'PART_OUTER_SHELL_N', label: 'North Saros Dial Plate', explode: [0, 0.10, -0.64] },
      { name: 'PART_OUTER_SHELL_E', label: 'East Metonic Gear Shield', explode: [0.64, 0.10, 0] },
      { name: 'PART_OUTER_SHELL_S', label: 'South Quest Almanac Plate', explode: [0, 0.10, 0.64] },
      { name: 'PART_OUTER_SHELL_W', label: 'West Witness Gear Shield', explode: [-0.64, 0.10, 0] },
      { name: 'PART_CROWN_RING', label: 'Celestial Ecliptic Ring', explode: [0, 0.70, 0] },
      { name: 'PART_INNER_GIMBAL', label: 'Epicyclic Differential Train', explode: [0, 0.28, 0] },
      { name: 'PART_CLOCKWORK_CORE', label: 'Chrono-Notary Escapement', explode: [0, 0.02, 0] },
      { name: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Inside Crystal', explode: [0, 0.50, 0] },
    ],
  },
  {
    id: 'INST-HOME-04',
    name: 'Unending Archive Codex',
    subtitle: 'Software Shelf + Genesis/NFT & Craft-Seal Reliquary + Consent',
    packId: 'ancient_living_book',
    filmId: 'FILM-011',
    glbFile: 'home_inst_04_archive_codex.glb',
    pedestalPos: { x: 5.4, y: HOME_Y, z: 2.8 },
    accentHex: 0xf6d076,
    primaryHex: 0x8b5a2b,
    secondaryHex: 0x2a455e,
    shapeKind: 'ARCHIVE_CODEX',
    parts: [
      { name: 'PART_BASE_PLINTH', label: 'Archive Lectern Base', explode: [0, -0.34, 0] },
      { name: 'PART_OUTER_SHELL_N', label: 'Upper Gilded Spine Clasp', explode: [0, 0.16, -0.58] },
      { name: 'PART_OUTER_SHELL_E', label: 'Right Illuminated Folio Cover', explode: [0.66, 0.12, 0] },
      { name: 'PART_OUTER_SHELL_S', label: 'Lower Provenance Seal Clasp', explode: [0, 0.10, 0.58] },
      { name: 'PART_OUTER_SHELL_W', label: 'Left Illuminated Folio Cover', explode: [-0.66, 0.12, 0] },
      { name: 'PART_CROWN_RING', label: 'Floating Seal Diadem', explode: [0, 0.68, 0] },
      { name: 'PART_INNER_GIMBAL', label: 'Living Leaf Index Frame', explode: [0, 0.28, 0] },
      { name: 'PART_CLOCKWORK_CORE', label: 'Memory-Consent Prism Core', explode: [0, 0.02, 0] },
      { name: 'PART_SOLNIK_CRYSTAL', label: 'Solnik Inside Crystal', explode: [0, 0.50, 0] },
    ],
  },
]);

export const HOME_STATIONS = Object.freeze({
  OVERVIEW: { pos: [0, HOME_Y + 3.6, -7.8], target: [0, HOME_Y + 1.5, 4.8] },
  HOME_INTERIOR: { pos: [0, HOME_Y + 3.6, -7.8], target: [0, HOME_Y + 1.5, 4.8] },
  BALCONY: { pos: [0, HOME_Y + 2.35, 13.2], target: [0, HOME_Y - 5.2, 46.0] },
  ARTIFACTS_WALL: { pos: [-4.4, HOME_Y + 2.1, -1.8], target: [-9.4, HOME_Y + 1.9, -1.8] },
  PARTNER_CONSOLE: { pos: [4.0, HOME_Y + 2.1, -1.4], target: [8.8, HOME_Y + 1.75, -1.4] },
  VAULT_CORNER: { pos: [-3.9, HOME_Y + 2.1, -4.1], target: [-7.4, HOME_Y + 1.6, -7.2] },
  SUPPORT_HEARTH: { pos: [3.9, HOME_Y + 2.1, -4.1], target: [7.4, HOME_Y + 1.5, -7.2] },
  DOOR_BRIDGE: { pos: [0, HOME_Y + 2.5, 14.2], target: [0, HOME_Y - 1.5, 34.0] },
  BRIDGE_OUT: { pos: [0, HOME_Y - 1.2, 28.5], target: [0, HOME_Y - 7.8, 66.0] },
});

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(1e-6, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function getDallasPhase(u) {
  const p = clamp(Number(u) || 0, 0, 1);
  if (p < 0.20) return { phase: 'PRESENT', label: '01 · PRESENT', localU: p / 0.20 };
  if (p < 0.55) return { phase: 'SEPARATE', label: '02 · SEPARATE', localU: (p - 0.20) / 0.35 };
  if (p < 0.75) return { phase: 'EXPLAIN', label: '03 · EXPLAIN', localU: (p - 0.55) / 0.20 };
  if (p < 0.88) return { phase: 'OPERATE', label: '04 · OPERATE (SOLNIK INSIDE)', localU: (p - 0.75) / 0.13 };
  return { phase: 'REASSEMBLE', label: '05 · REASSEMBLE', localU: (p - 0.88) / 0.12 };
}

function makeLathe(THREE, pts, segs = 14) {
  const vecs = pts.map(([r, y]) => new THREE.Vector2(Math.max(0.002, r), y));
  const geo = new THREE.LatheGeometry(vecs, segs);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a high-craft 9-part articulated procedural instrument matching the exact
 * PART_* node hierarchy of the TRELLIS.2 + Blender 5.3.1 GLBs.
 * Serves as an immediate sculpted frame-0 body and Node-safe equivalent until GLB hot-swaps!
 */
function buildProceduralArticulatedInstrument(THREE, spec) {
  const root = new THREE.Group();
  root.name = `Procedural_${spec.id}`;

  const primaryMat = new THREE.MeshStandardMaterial({
    color: spec.primaryHex,
    roughness: 0.28,
    metalness: 0.82,
    emissive: new THREE.Color(0x1f1404),
    emissiveIntensity: 0.22,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: spec.secondaryHex,
    roughness: 0.40,
    metalness: 0.72,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf2cb6c,
    roughness: 0.22,
    metalness: 0.88,
    emissive: new THREE.Color(0x2a1c06),
    emissiveIntensity: 0.24,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: spec.accentHex,
    emissive: new THREE.Color(spec.accentHex),
    emissiveIntensity: 1.35,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.92,
  });

  const partsMap = new Map();
  const addPart = (partName, meshOrGroup) => {
    meshOrGroup.name = partName;
    root.add(meshOrGroup);
    partsMap.set(partName, meshOrGroup);
  };

  // 1. PART_BASE_PLINTH
  const baseGeo = makeLathe(THREE, [
    [0.01, -0.34], [0.38, -0.32], [0.34, -0.22], [0.24, -0.14], [0.26, -0.08], [0.01, -0.07],
  ], 18);
  const baseMesh = new THREE.Mesh(baseGeo, secondaryMat.clone());
  addPart('PART_BASE_PLINTH', baseMesh);

  // 2-5. PART_OUTER_SHELL_N / E / S / W (4 sculpted quadrant petals / covers / dial plates)
  const shellSpecs = [
    { name: 'PART_OUTER_SHELL_N', angle: 0 },
    { name: 'PART_OUTER_SHELL_E', angle: Math.PI * 0.5 },
    { name: 'PART_OUTER_SHELL_S', angle: Math.PI },
    { name: 'PART_OUTER_SHELL_W', angle: -Math.PI * 0.5 },
  ];
  for (const ss of shellSpecs) {
    const shellGrp = new THREE.Group();
    if (spec.shapeKind === 'ARCHIVE_CODEX') {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(ss.name.endsWith('E') || ss.name.endsWith('W') ? 0.08 : 0.34, 0.44, ss.name.endsWith('E') || ss.name.endsWith('W') ? 0.38 : 0.08),
        primaryMat.clone(),
      );
      const rOff = 0.22;
      panel.position.set(Math.sin(ss.angle) * rOff, 0.08, -Math.cos(ss.angle) * rOff);
      shellGrp.add(panel);
    } else {
      const arcGeo = new THREE.TorusGeometry(0.32, 0.055, 10, 14, Math.PI * 0.42);
      const arcMesh = new THREE.Mesh(arcGeo, primaryMat.clone());
      arcMesh.rotation.x = Math.PI * 0.5;
      arcMesh.rotation.z = ss.angle - Math.PI * 0.21;
      arcMesh.position.y = 0.08;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.14), goldTrimMat.clone());
      fin.position.set(Math.sin(ss.angle) * 0.33, 0.08, -Math.cos(ss.angle) * 0.33);
      fin.rotation.y = -ss.angle;
      shellGrp.add(arcMesh, fin);
    }
    addPart(ss.name, shellGrp);
  }

  // 6. PART_CROWN_RING
  const crownGrp = new THREE.Group();
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.036, 10, 28), goldTrimMat.clone());
  crownRing.rotation.x = Math.PI * 0.5;
  crownRing.position.y = 0.34;
  crownGrp.add(crownRing);
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    const pip = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), crystalMat.clone());
    pip.position.set(Math.cos(a) * 0.30, 0.36, Math.sin(a) * 0.30);
    crownGrp.add(pip);
  }
  addPart('PART_CROWN_RING', crownGrp);

  // 7. PART_INNER_GIMBAL
  const gimbalGrp = new THREE.Group();
  const gOuter = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 10, 24), goldTrimMat.clone());
  const gInner = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.020, 10, 24), primaryMat.clone());
  gInner.rotation.y = Math.PI * 0.5;
  gimbalGrp.position.y = 0.12;
  gimbalGrp.add(gOuter, gInner);
  addPart('PART_INNER_GIMBAL', gimbalGrp);

  // 8. PART_CLOCKWORK_CORE
  const coreGrp = new THREE.Group();
  const gearDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.055, spec.shapeKind === 'COIN_ASSAYER' ? 31 : 16),
    goldTrimMat.clone(),
  );
  gearDisc.rotation.x = spec.shapeKind === 'COIN_ASSAYER' ? Math.PI * 0.5 : 0;
  const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.34, 10), secondaryMat.clone());
  coreGrp.position.y = 0.08;
  coreGrp.add(gearDisc, spindle);
  addPart('PART_CLOCKWORK_CORE', coreGrp);

  // 9. PART_SOLNIK_CRYSTAL
  const solnikCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 1), crystalMat.clone());
  solnikCrystal.position.y = 0.14;
  addPart('PART_SOLNIK_CRYSTAL', solnikCrystal);

  return { root, partsMap };
}

/**
 * Computes a clean explosion vector for any named node inside a loaded GLB,
 * honoring canonical spec vectors first and falling back to radial/vertical heuristics.
 */
function resolvePartExplosionVector(partName, index, total, specParts, localCentroid) {
  const upper = String(partName || '').toUpperCase();
  if (Array.isArray(specParts)) {
    const exact = specParts.find((p) => String(p.name || '').toUpperCase() === upper);
    if (exact && Array.isArray(exact.explode) && exact.explode.length >= 3) {
      return {
        label: exact.label || partName,
        vec: [Number(exact.explode[0]) || 0, Number(exact.explode[1]) || 0, Number(exact.explode[2]) || 0],
      };
    }
  }
  if (upper.includes('BASE') || upper.includes('PLINTH')) return { label: partName, vec: [0, -0.34, 0] };
  if (upper.includes('CROWN') || upper.includes('CAP') || upper.includes('TOP')) return { label: partName, vec: [0, 0.70, 0] };
  if (upper.includes('SOLNIK') || upper.includes('CRYSTAL')) return { label: partName, vec: [0, 0.50, 0] };
  if (upper.includes('GIMBAL')) return { label: partName, vec: [0, 0.28, 0] };
  if (upper.includes('CORE') || upper.includes('CLOCKWORK')) return { label: partName, vec: [0, 0.04, 0] };
  if (upper.includes('_N') || upper.includes('NORTH')) return { label: partName, vec: [0, 0.10, -0.62] };
  if (upper.includes('_S') || upper.includes('SOUTH')) return { label: partName, vec: [0, 0.10, 0.62] };
  if (upper.includes('_E') || upper.includes('EAST')) return { label: partName, vec: [0.62, 0.10, 0] };
  if (upper.includes('_W') || upper.includes('WEST')) return { label: partName, vec: [-0.62, 0.10, 0] };

  if (localCentroid && (Math.hypot(localCentroid.x, localCentroid.z) > 0.04)) {
    const len = Math.hypot(localCentroid.x, localCentroid.z) || 1;
    return {
      label: partName,
      vec: [(localCentroid.x / len) * 0.58, 0.12 + localCentroid.y * 0.35, (localCentroid.z / len) * 0.58],
    };
  }
  const ang = (index / Math.max(1, total)) * Math.PI * 2;
  return {
    label: partName,
    vec: [Math.cos(ang) * 0.55, 0.12 + (index % 3) * 0.14, Math.sin(ang) * 0.55],
  };
}

/**
 * Builds the living 3D Atlantis & One-Land Civilization panorama visible directly below
 * the WA13 Sky-Sanctuary Balcony (y = 0..14m): ocean, sunlit islands, waterfalls,
 * arched sky-bridges, W15 Blue Hologram beacon, and 48 animated golden agents crossing below!
 */
function buildLivingCityBelow(THREE) {
  const cityGroup = new THREE.Group();
  cityGroup.name = 'WA13_Living_Civilization_Below';

  // 1. Shimmering Sunset Ocean Surface at y = 0
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x10384e,
    emissive: new THREE.Color(0x091c2b),
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.58,
  });
  const oceanMesh = new THREE.Mesh(new THREE.CircleGeometry(460, 48), oceanMat);
  oceanMesh.rotation.x = -Math.PI * 0.5;
  oceanMesh.position.set(0, 0, 90);
  cityGroup.add(oceanMesh);

  // Shared city materials
  const islandStoneMat = new THREE.MeshStandardMaterial({ color: 0xded3be, roughness: 0.72, metalness: 0.08 });
  const cliffMat = new THREE.MeshStandardMaterial({ color: 0x5c574d, roughness: 0.88, metalness: 0.05 });
  const turfMat = new THREE.MeshStandardMaterial({ color: 0x3f7b44, roughness: 0.84, metalness: 0.03 });
  const domeCopperMat = new THREE.MeshStandardMaterial({ color: 0x459284, roughness: 0.34, metalness: 0.66 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe4ba5e, roughness: 0.26, metalness: 0.82 });
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: new THREE.Color(0xffb848),
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  const waterFallMat = new THREE.MeshBasicMaterial({
    color: 0x9cf4ff,
    transparent: true,
    opacity: 0.64,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const holoBeaconMat = new THREE.MeshBasicMaterial({
    color: 0x4aeaff,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // 2. Hero Living City Districts & Archipelago Islands visible straight from the Balcony
  const islands = [
    { id: 'ATLANTIS_CENTER', x: 0, y: 2.6, z: 68, r: 28, domeColor: 0x459284, houses: 18, waterfall: true },
    { id: 'W02_LIVING_MINT', x: 46, y: 4.8, z: 92, r: 20, domeColor: 0xdca844, houses: 12, waterfall: true },
    { id: 'W15_AGENTS_CITY', x: 66, y: 8.6, z: 54, r: 22, domeColor: 0x2f5a86, houses: 14, waterfall: true, holoBeacon: true },
    { id: 'W01_ARCHIVE', x: -50, y: 5.4, z: 86, r: 21, domeColor: 0x3e7488, houses: 12, waterfall: true },
    { id: 'W04_AGORA', x: -28, y: 3.8, z: 128, r: 19, domeColor: 0xc2623c, houses: 10, waterfall: false },
    { id: 'W08_TIME_MACHINE', x: 18, y: 7.4, z: 144, r: 20, domeColor: 0x5d8278, houses: 10, waterfall: true },
  ];

  const villaWallGeo = new THREE.BoxGeometry(2.8, 3.2, 2.8);
  const villaRoofGeo = new THREE.ConeGeometry(2.2, 1.5, 4);
  const villaWinGeo = new THREE.BoxGeometry(2.9, 0.7, 2.9);
  const villaPlacements = [];
  const waterfallMeshes = [];

  for (let i = 0; i < islands.length; i += 1) {
    const isl = islands[i];
    const ig = new THREE.Group();
    ig.position.set(isl.x, 0, isl.z);

    // Sculpted cliff base + lush turf + sunlit marble plaza deck
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(isl.r * 0.98, isl.r * 0.42, isl.y + 8.5, 16), cliffMat);
    cliff.position.y = isl.y * 0.5 - 4.25;
    const turf = new THREE.Mesh(new THREE.CylinderGeometry(isl.r * 1.02, isl.r * 0.98, 0.6, 18), turfMat);
    turf.position.y = isl.y - 0.15;
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(isl.r * 0.56, isl.r * 0.60, 0.45, 18), islandStoneMat);
    plaza.position.y = isl.y + 0.15;
    const centralDome = new THREE.Mesh(
      new THREE.SphereGeometry(isl.r * 0.19, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: isl.domeColor, roughness: 0.34, metalness: 0.64 }),
    );
    centralDome.position.y = isl.y + 3.6;
    const centralDrum = new THREE.Mesh(new THREE.CylinderGeometry(isl.r * 0.17, isl.r * 0.21, 3.8, 12), islandStoneMat);
    centralDrum.position.y = isl.y + 1.9;
    ig.add(cliff, turf, plaza, centralDrum, centralDome);

    if (isl.holoBeacon) {
      const beaconCyl = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.2, 22, 18, 1, true), holoBeaconMat);
      beaconCyl.position.y = isl.y + 13.5;
      const beaconRing = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.32, 10, 28), new THREE.MeshBasicMaterial({ color: 0x6ef6ff }));
      beaconRing.rotation.x = Math.PI * 0.5;
      beaconRing.position.y = isl.y + 15.5;
      ig.add(beaconCyl, beaconRing);
    }

    if (isl.waterfall) {
      const wf = new THREE.Mesh(new THREE.PlaneGeometry(3.4, isl.y + 1.6), waterFallMat.clone());
      wf.position.set(0, isl.y * 0.5, -isl.r * 0.94);
      ig.add(wf);
      waterfallMeshes.push(wf);
    }

    // Ring of sunlit villas around each island
    for (let h = 0; h < isl.houses; h += 1) {
      const a = (h / isl.houses) * Math.PI * 2 + i * 0.37;
      const rr = isl.r * 0.72;
      villaPlacements.push({
        x: isl.x + Math.cos(a) * rr,
        y: isl.y + 1.6,
        z: isl.z + Math.sin(a) * rr,
        yaw: -a,
        scale: 0.85 + ((h * 7 + i * 3) % 5) * 0.11,
      });
    }

    cityGroup.add(ig);
  }

  // Instanced villas across all 6 visible districts (3 draw calls total!)
  const wallIM = new THREE.InstancedMesh(villaWallGeo, islandStoneMat, villaPlacements.length);
  const roofIM = new THREE.InstancedMesh(villaRoofGeo, domeCopperMat, villaPlacements.length);
  const winIM = new THREE.InstancedMesh(villaWinGeo, windowGlowMat, villaPlacements.length);
  const dObj = new THREE.Object3D();
  for (let i = 0; i < villaPlacements.length; i += 1) {
    const v = villaPlacements[i];
    dObj.position.set(v.x, v.y, v.z);
    dObj.rotation.set(0, v.yaw, 0);
    dObj.scale.setScalar(v.scale);
    dObj.updateMatrix();
    wallIM.setMatrixAt(i, dObj.matrix);

    dObj.position.set(v.x, v.y + 2.25 * v.scale, v.z);
    dObj.rotation.set(0, v.yaw + Math.PI * 0.25, 0);
    dObj.updateMatrix();
    roofIM.setMatrixAt(i, dObj.matrix);

    dObj.position.set(v.x, v.y + 0.35 * v.scale, v.z);
    dObj.rotation.set(0, v.yaw, 0);
    dObj.updateMatrix();
    winIM.setMatrixAt(i, dObj.matrix);
  }
  wallIM.instanceMatrix.needsUpdate = true;
  roofIM.instanceMatrix.needsUpdate = true;
  winIM.instanceMatrix.needsUpdate = true;
  cityGroup.add(wallIM, roofIM, winIM);

  // 3. Arched Bridges connecting the Living City below + Moving Golden Agent Routes!
  const bridgePairs = [
    [islands[0], islands[1]],
    [islands[0], islands[2]],
    [islands[0], islands[3]],
    [islands[0], islands[4]],
    [islands[1], islands[2]],
    [islands[1], islands[5]],
    [islands[3], islands[4]],
    [islands[4], islands[5]],
  ];
  const bridgeRoutes = [];
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xe0d2b8, roughness: 0.62, metalness: 0.14 });
  for (let b = 0; b < bridgePairs.length; b += 1) {
    const [a, c] = bridgePairs[b];
    const p0 = new THREE.Vector3(a.x, a.y + 0.4, a.z);
    const p2 = new THREE.Vector3(c.x, c.y + 0.4, c.z);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y += 5.8;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 1.05, 6, false), bridgeMat);
    const goldRail = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.22, 5, false), goldMat);
    goldRail.position.y = 0.95;
    cityGroup.add(tube, goldRail);
    bridgeRoutes.push(curve);
  }

  // 4. 48 Animated Tiny Golden Agent Silhouettes Crossing the City Bridges Below (1 Draw Call!)
  const AGENT_COUNT = 48;
  const miniAgentGeo = new THREE.CapsuleGeometry(0.32, 0.95, 4, 8);
  const miniAgentMat = new THREE.MeshStandardMaterial({
    color: 0xffdf80,
    emissive: new THREE.Color(0xffb848),
    emissiveIntensity: 1.35,
    roughness: 0.25,
    metalness: 0.6,
  });
  const miniAgentsIM = new THREE.InstancedMesh(miniAgentGeo, miniAgentMat, AGENT_COUNT);
  miniAgentsIM.name = 'LivingCityBelow_48_Moving_Agents';
  miniAgentsIM.frustumCulled = false;
  const agentSeeds = [];
  for (let i = 0; i < AGENT_COUNT; i += 1) {
    agentSeeds.push({
      routeIdx: i % bridgeRoutes.length,
      phase: (i * 0.173) % 1.0,
      speed: 0.022 + (i % 5) * 0.006,
      dir: i % 2 === 0 ? 1 : -1,
      lateral: ((i % 3) - 1) * 0.42,
    });
  }
  cityGroup.add(miniAgentsIM);

  // 5. 6 Softly Lit Stepped Atlantean Horizon Spires & Towers silhouetted against the sunset
  const spireStoneMat = new THREE.MeshStandardMaterial({
    color: 0x626b7e,
    emissive: new THREE.Color(0x281e1a),
    emissiveIntensity: 0.42,
    roughness: 0.62,
    metalness: 0.22,
  });
  const spireGoldRingMat = new THREE.MeshStandardMaterial({
    color: 0xf0c76a,
    emissive: new THREE.Color(0x8a5a1e),
    emissiveIntensity: 0.65,
    roughness: 0.28,
    metalness: 0.82,
  });
  const spireBeaconMat = new THREE.MeshBasicMaterial({ color: 0x76f2ff });
  for (let s = 0; s < 6; s += 1) {
    const ang = -0.95 + s * 0.38;
    const dist = 235 + (s % 2) * 44;
    const hScale = 1.0 + (s % 3) * 0.24;
    const tower = new THREE.Group();
    tower.position.set(Math.sin(ang) * dist, 0, Math.cos(ang) * dist + 40);

    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 14.0, 24 * hScale, 8), spireStoneMat);
    tier1.position.y = 12 * hScale;
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 9.8, 20 * hScale, 8), spireStoneMat);
    tier2.position.y = 33 * hScale;
    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 6.2, 16 * hScale, 8), spireStoneMat);
    tier3.position.y = 50 * hScale;
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(10.8, 0.75, 8, 16), spireGoldRingMat);
    ring1.rotation.x = Math.PI * 0.5;
    ring1.position.y = 24 * hScale;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(7.4, 0.6, 8, 16), spireGoldRingMat);
    ring2.rotation.x = Math.PI * 0.5;
    ring2.position.y = 43 * hScale;
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(3.4, 0), s % 2 === 0 ? spireGoldRingMat : spireBeaconMat);
    crown.position.y = 61 * hScale;

    tower.add(tier1, tier2, tier3, ring1, ring2, crown);
    cityGroup.add(tower);
  }

  const ptTmp = new THREE.Vector3();
  const tanTmp = new THREE.Vector3();

  function updateCityBelow(time) {
    for (let i = 0; i < AGENT_COUNT; i += 1) {
      const s = agentSeeds[i];
      const curve = bridgeRoutes[s.routeIdx];
      let u = (s.phase + time * s.speed * s.dir) % 1.0;
      if (u < 0) u += 1.0;
      curve.getPoint(u, ptTmp);
      curve.getTangent(u, tanTmp);
      const bob = Math.abs(Math.sin(time * 5.2 + i)) * 0.14;
      dObj.position.set(ptTmp.x - tanTmp.z * s.lateral, ptTmp.y + 1.25 + bob, ptTmp.z + tanTmp.x * s.lateral);
      dObj.rotation.set(0, Math.atan2(tanTmp.x * s.dir, tanTmp.z * s.dir), 0);
      dObj.scale.setScalar(1.0);
      dObj.updateMatrix();
      miniAgentsIM.setMatrixAt(i, dObj.matrix);
    }
    miniAgentsIM.instanceMatrix.needsUpdate = true;

    for (let w = 0; w < waterfallMeshes.length; w += 1) {
      waterfallMeshes[w].material.opacity = 0.54 + 0.14 * Math.sin(time * 2.8 + w);
    }
  }

  updateCityBelow(0);

  return { group: cityGroup, update: updateCityBelow, movingAgentsCount: AGENT_COUNT };
}

/**
 * Creates the complete 3D MY PROVADIA WA13 Sky-Sanctuary Home controller.
 */
export function createMyProvadiaHomeV16(THREE, opts = {}) {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

  let renderer = opts.renderer || null;
  let scene = opts.scene || null;
  let camera = opts.camera || null;
  let canvas = opts.canvas || null;
  let ownsRenderer = false;
  let animRafId = null;

  const state = {
    mounted: false,
    themeId: HOME_THEMES[opts.theme] ? opts.theme : 'ATLANTEAN_SKY_SANCTUARY',
    timeOfDay: String(opts.timeOfDay || 'SUNSET').trim().toUpperCase(),
    activeStation: 'OVERVIEW',
    activeInstrumentId: null,
    activateProgress: 0,
    activatePlaying: false,
    activateDurationSec: 12.0,
    highlightedPartName: null,
    walkOutTriggered: false,
    playerPos: { x: 0, y: HOME_Y, z: -4.2, yaw: Math.PI, pitch: -0.05 },
    walkMode: false,
    simTime: 0,
    glbsLoaded: {
      'INST-HOME-01': false,
      'INST-HOME-02': false,
      'INST-HOME-03': false,
      'INST-HOME-04': false,
    },
    glbNodeCounts: {
      'INST-HOME-01': 9,
      'INST-HOME-02': 9,
      'INST-HOME-03': 9,
      'INST-HOME-04': 9,
    },
    partnerName: opts.partnerName || 'Caelum Sovereign (#025)',
  };

  const onWalkOutCallback = typeof opts.onWalkOutToCity === 'function' ? opts.onWalkOutToCity : null;
  const onActivateProgressCallback = typeof opts.onActivateProgress === 'function' ? opts.onActivateProgress : null;
  const onSelectStationCallback = typeof opts.onSelectStation === 'function' ? opts.onSelectStation : null;

  // Root group
  const rootGroup = new THREE.Group();
  rootGroup.name = 'PROVADIA_MY_HOME_WA13_v16';

  // --- Themeable Sanctuary Materials (instant 1-click theme swap!) ---
  const initTheme = HOME_THEMES[state.themeId];
  const themeMats = {
    marble: new THREE.MeshStandardMaterial({ color: initTheme.marbleHex, roughness: 0.44, metalness: 0.08 }),
    floor: new THREE.MeshStandardMaterial({ color: initTheme.floorHex, roughness: 0.36, metalness: 0.14 }),
    bronze: new THREE.MeshStandardMaterial({ color: initTheme.bronzeHex, roughness: 0.34, metalness: 0.78 }),
    gold: new THREE.MeshStandardMaterial({
      color: initTheme.goldHex,
      roughness: 0.24,
      metalness: 0.86,
      emissive: new THREE.Color(0x281b06),
      emissiveIntensity: 0.22,
    }),
    accent: new THREE.MeshStandardMaterial({
      color: initTheme.accentHex,
      emissive: new THREE.Color(initTheme.accentHex),
      emissiveIntensity: 1.25,
      roughness: 0.18,
      metalness: 0.25,
    }),
    wall: new THREE.MeshStandardMaterial({ color: initTheme.wallHex, roughness: 0.58, metalness: 0.06 }),
    dome: new THREE.MeshStandardMaterial({ color: initTheme.domeHex, roughness: 0.34, metalness: 0.64 }),
    hearth: new THREE.MeshStandardMaterial({
      color: 0xffd088,
      emissive: new THREE.Color(initTheme.hearthHex),
      emissiveIntensity: 1.65,
      roughness: 0.2,
    }),
  };

  // --- Sunset Atmosphere Lighting + Rich Gradient Sky Dome ---
  const lightsGroup = new THREE.Group();
  lightsGroup.name = 'WA13_Home_Lights';
  const hemiLight = new THREE.HemisphereLight(0xffe0b2, 0x2c425e, 1.25);
  const sunLight = new THREE.DirectionalLight(0xffcb88, 2.55);
  sunLight.position.set(34, 48, 56);
  const fillLight = new THREE.DirectionalLight(0x74d4ff, 0.95);
  fillLight.position.set(-28, 32, -24);
  const rimLight = new THREE.DirectionalLight(0xffdfa0, 1.15);
  rimLight.position.set(-14, 34, 28);
  const sanctuaryKeyLight = new THREE.PointLight(0xffd89e, 3.4, 36, 1.35);
  sanctuaryKeyLight.position.set(0, HOME_Y + 6.2, 2.2);
  const pedestalWarmLightL = new THREE.PointLight(0xffd280, 2.2, 16, 1.45);
  pedestalWarmLightL.position.set(-3.8, HOME_Y + 3.4, 2.0);
  const pedestalWarmLightR = new THREE.PointLight(0x70e8ff, 2.0, 16, 1.45);
  pedestalWarmLightR.position.set(3.8, HOME_Y + 3.4, 2.0);
  const hearthLight = new THREE.PointLight(0xff9b42, 2.2, 14, 1.6);
  hearthLight.position.set(7.4, HOME_Y + 1.6, -7.2);
  const instrumentFocusLight = new THREE.PointLight(0xffe6b8, 2.8, 14, 1.35);
  instrumentFocusLight.position.set(0, HOME_Y + 3.4, 1.8);
  lightsGroup.add(
    hemiLight, sunLight, fillLight, rimLight,
    sanctuaryKeyLight, pedestalWarmLightL, pedestalWarmLightR, hearthLight, instrumentFocusLight,
  );
  rootGroup.add(lightsGroup);

  // Rich Gradient Sunset Sky Dome (BackSide sphere: midnight-indigo zenith -> violet twilight -> warm golden-amber horizon + solar halo!)
  const skyUniforms = {
    uZenith: { value: new THREE.Color(0x0b1634) },
    uMid: { value: new THREE.Color(0x3f2d5e) },
    uHorizon: { value: new THREE.Color(0xf4a254) },
    uSunColor: { value: new THREE.Color(0xffe4a8) },
    uSunDir: { value: new THREE.Vector3(0.18, 0.14, 0.96).normalize() },
  };
  const skyDomeMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        float horizonBand = smoothstep(0.42, 0.54, h);
        float upperBand = smoothstep(0.54, 0.88, h);
        vec3 col = mix(uHorizon * 0.72, uHorizon, smoothstep(0.30, 0.48, h));
        col = mix(col, uMid, horizonBand);
        col = mix(col, uZenith, upperBand);
        float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
        col += uSunColor * (pow(sunAmt, 14.0) * 0.42 + pow(sunAmt, 140.0) * 0.95);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDomeMesh = new THREE.Mesh(new THREE.SphereGeometry(680, 32, 20), skyDomeMat);
  skyDomeMesh.name = 'WA13_Sunset_Gradient_SkyDome';
  skyDomeMesh.position.set(0, HOME_Y, 0);
  rootGroup.add(skyDomeMesh);

  // --- 1. LIVING 3D CITY BELOW ---
  const cityBelow = buildLivingCityBelow(THREE);
  rootGroup.add(cityBelow.group);

  // --- 2. WA13 SKY-SANCTUARY ARCHITECTURE + OPEN BALCONY + SKY-BRIDGE ---
  const archGroup = new THREE.Group();
  archGroup.name = 'WA13_SkySanctuary_Architecture';
  rootGroup.add(archGroup);

  // Floating sculpted rock/marble under-hull so the sanctuary feels anchored in the WA13 sky
  const underHull = new THREE.Mesh(new THREE.CylinderGeometry(13.8, 5.2, 8.2, 12), themeMats.bronze);
  underHull.position.set(0, HOME_Y - 4.3, 1.5);
  archGroup.add(underHull);

  // Main Sanctuary Octagonal Floor Deck (y = HOME_Y)
  const mainFloor = new THREE.Mesh(new THREE.CylinderGeometry(12.6, 13.0, 0.55, 12), themeMats.floor);
  mainFloor.position.set(0, HOME_Y - 0.275, -0.5);
  archGroup.add(mainFloor);

  // Concentric Orichalcum & Cyan Ley-Line Floor Compass Inlay
  const inlayOuter = new THREE.Mesh(new THREE.RingGeometry(7.6, 7.92, 48), themeMats.gold);
  inlayOuter.rotation.x = -Math.PI * 0.5;
  inlayOuter.position.set(0, HOME_Y + 0.018, 0.8);
  const inlayInner = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.38, 48), themeMats.accent);
  inlayInner.rotation.x = -Math.PI * 0.5;
  inlayInner.position.set(0, HOME_Y + 0.020, 0.8);
  archGroup.add(inlayOuter, inlayInner);

  // Open Marble & Orichalcum Balcony Terrace extending over the Living City (z = +7.5..+15.8m)
  const balconyDeck = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.55, 9.2), themeMats.marble);
  balconyDeck.position.set(0, HOME_Y - 0.275, 11.2);
  archGroup.add(balconyDeck);

  // Balcony Balustrade (left & right wings, leaving clean 5.2m central Threshold Doorway onto Sky-Bridge!)
  const buildRailing = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const mx = (x0 + x1) * 0.5;
    const mz = (z0 + z1) * 0.5;
    const rotY = Math.atan2(x1 - x0, z1 - z0);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, len), themeMats.gold);
    rail.position.set(mx, HOME_Y + 1.05, mz);
    rail.rotation.y = rotY;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, len), themeMats.marble);
    plinth.position.set(mx, HOME_Y + 0.14, mz);
    plinth.rotation.y = rotY;
    archGroup.add(rail, plinth);

    const posts = Math.max(2, Math.round(len / 1.4));
    for (let p = 0; p <= posts; p += 1) {
      const u = p / posts;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.88, 8), themeMats.marble);
      post.position.set(x0 + (x1 - x0) * u, HOME_Y + 0.58, z0 + (z1 - z0) * u);
      archGroup.add(post);
    }
  };
  buildRailing(-10.1, 15.6, -2.7, 15.6);
  buildRailing(2.7, 15.6, 10.1, 15.6);
  buildRailing(-10.1, 6.8, -10.1, 15.6);
  buildRailing(10.1, 6.8, 10.1, 15.6);

  // 2 Warm Sunset Balcony Braziers
  const brazierFlames = [];
  for (const bx of [-9.4, 9.4]) {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.24, 1.15, 10), themeMats.bronze);
    bowl.position.set(bx, HOME_Y + 0.58, 14.8);
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), themeMats.hearth);
    flame.position.set(bx, HOME_Y + 1.38, 14.8);
    archGroup.add(bowl, flame);
    brazierFlames.push(flame);
  }

  // Perimeter Fluted Colonnade + Vaulted Open-Oculus Canopy
  const colPositions = [
    [-9.8, -6.2], [-5.2, -9.6], [0, -10.8], [5.2, -9.6], [9.8, -6.2],
    [-10.6, 1.2], [10.6, 1.2], [-9.8, 6.6], [9.8, 6.6],
  ];
  for (const [cx, cz] of colPositions) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.40, 7.6, 12), themeMats.marble);
    shaft.position.set(cx, HOME_Y + 3.8, cz);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.36, 0.55, 8), themeMats.gold);
    cap.position.set(cx, HOME_Y + 7.75, cz);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.60, 0.45, 8), themeMats.bronze);
    base.position.set(cx, HOME_Y + 0.22, cz);
    archGroup.add(shaft, cap, base);
  }

  // Open-Oculus Sanctuary Crown Ring (frames the golden sky while keeping interior bathed in sunset light!)
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(10.8, 0.65, 10, 36), themeMats.marble);
  oculusRing.rotation.x = Math.PI * 0.5;
  oculusRing.position.set(0, HOME_Y + 8.2, -0.8);
  const oculusGold = new THREE.Mesh(new THREE.TorusGeometry(10.1, 0.16, 8, 36), themeMats.gold);
  oculusGold.rotation.x = Math.PI * 0.5;
  oculusGold.position.set(0, HOME_Y + 8.05, -0.8);
  archGroup.add(oculusRing, oculusGold);

  // Curved North Sanctuary Back-Wall (frames Artifacts Wall left, Vault NW, Hearth NE, Partner East)
  const backWall = new THREE.Mesh(
    new THREE.CylinderGeometry(11.4, 11.4, 7.4, 24, 1, true, Math.PI * 0.68, Math.PI * 0.64),
    themeMats.wall,
  );
  backWall.material.side = THREE.DoubleSide;
  backWall.position.set(0, HOME_Y + 3.7, -0.6);
  archGroup.add(backWall);

  // --- PHYSICAL THRESHOLD DOORWAY + WALKABLE DESCENDING SKY-BRIDGE ---
  const doorArchGroup = new THREE.Group();
  doorArchGroup.name = 'WA13_Threshold_Doorway_And_SkyBridge';
  const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.2, 0.95), themeMats.marble);
  pillarL.position.set(-2.55, HOME_Y + 2.6, 15.6);
  const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.75, 5.2, 0.95), themeMats.marble);
  pillarR.position.set(2.55, HOME_Y + 2.6, 15.6);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.72, 1.15), themeMats.gold);
  lintel.position.set(0, HOME_Y + 5.35, 15.6);
  const portalGlow = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.08, 8, 28, Math.PI), themeMats.accent);
  portalGlow.position.set(0, HOME_Y + 2.9, 15.6);
  doorArchGroup.add(pillarL, pillarR, lintel, portalGlow);

  // Walkable Descending Sky-Bridge (z = 15.8 -> 48.0m, descending cleanly toward Atlantis below!)
  const bridgeSegs = 22;
  const bridgeStartZ = 15.8;
  const bridgeEndZ = 48.0;
  function getBridgeY(z) {
    const u = clamp((z - bridgeStartZ) / (bridgeEndZ - bridgeStartZ), 0, 1);
    return HOME_Y - u * 9.5 + Math.sin(u * Math.PI) * 1.1;
  }
  for (let s = 0; s < bridgeSegs; s += 1) {
    const zA = bridgeStartZ + ((bridgeEndZ - bridgeStartZ) * s) / bridgeSegs;
    const zB = bridgeStartZ + ((bridgeEndZ - bridgeStartZ) * (s + 1)) / bridgeSegs;
    const yA = getBridgeY(zA);
    const yB = getBridgeY(zB);
    const segLen = Math.hypot(zB - zA, yB - yA) + 0.08;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.34, segLen), themeMats.marble);
    slab.position.set(0, (yA + yB) * 0.5 - 0.17, (zA + zB) * 0.5);
    slab.rotation.x = Math.atan2(yA - yB, zB - zA);
    doorArchGroup.add(slab);

    if (s % 4 === 0) {
      for (const rx of [-2.05, 2.05]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.15, 8), themeMats.gold);
        post.position.set(rx, yA + 0.55, zA);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), themeMats.accent);
        orb.position.set(rx, yA + 1.22, zA);
        doorArchGroup.add(post, orb);
      }
    }
  }
  archGroup.add(doorArchGroup);

  // --- 3. DIEGETIC STATIONS INSIDE THE HOME ---
  const interactiveHitTargets = [];

  // (B) ARTIFACTS & NFT RELIQUARY WALL (West Wing)
  const artifactsGroup = new THREE.Group();
  artifactsGroup.name = 'Station_ARTIFACTS_WALL';
  artifactsGroup.position.set(-9.4, HOME_Y, -1.8);
  artifactsGroup.rotation.y = Math.PI * 0.5;
  const reliquaryFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 0.55), themeMats.bronze);
  reliquaryFrame.position.y = 1.95;
  const reliquaryBack = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.4, 0.25), themeMats.marble);
  reliquaryBack.position.set(0, 1.95, 0.18);
  artifactsGroup.add(reliquaryFrame, reliquaryBack);

  // Floating 31-Layer Living Coin Relief + Craft Seals + Software Shelf Crystal Codices
  const reliquaryCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 31), themeMats.gold);
  reliquaryCoin.rotation.x = Math.PI * 0.5;
  reliquaryCoin.position.set(0, 2.45, 0.56);
  artifactsGroup.add(reliquaryCoin);

  const reliquaryCodices = [];
  for (let k = 0; k < 4; k += 1) {
    const codex = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.12), k % 2 === 0 ? themeMats.accent : themeMats.gold);
    codex.position.set(-1.7 + k * 1.14, 1.28, 0.52);
    artifactsGroup.add(codex);
    reliquaryCodices.push(codex);
  }
  const artifactsHit = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.9, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
  artifactsHit.position.set(0, 1.95, 0.35);
  artifactsHit.userData = { stationId: 'ARTIFACTS_WALL' };
  artifactsGroup.add(artifactsHit);
  interactiveHitTargets.push(artifactsHit);
  rootGroup.add(artifactsGroup);

  // (C) PARTNER & SHIFT CONSOLE + SWORN PARTNER 3D FIGURE (East Wing)
  const partnerGroup = new THREE.Group();
  partnerGroup.name = 'Station_PARTNER_CONSOLE';
  partnerGroup.position.set(8.8, HOME_Y, -1.4);
  partnerGroup.rotation.y = -Math.PI * 0.5;

  const consoleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 1.02, 1.12, 8), themeMats.marble);
  consoleBase.position.set(0, 0.56, 0);
  const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.92), themeMats.bronze);
  consoleTop.position.set(0, 1.18, 0);
  const consoleHolo = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.05), new THREE.MeshBasicMaterial({
    color: 0x54ecff,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  }));
  consoleHolo.position.set(0, 1.92, -0.15);
  partnerGroup.add(consoleBase, consoleTop, consoleHolo);

  // Sculpted Sworn Partner 3D Humanoid Figure standing beside the Shift Console
  const partnerRig = new THREE.Group();
  partnerRig.name = 'SwornPartner_3D_Figure';
  partnerRig.position.set(1.38, 0, 0.25);
  partnerRig.rotation.y = -0.35;
  const pRobeMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1a, roughness: 0.42, metalness: 0.35 });
  const pHeadMat = new THREE.MeshStandardMaterial({
    color: 0xe2ecfa,
    emissive: new THREE.Color(0x36c8f5),
    emissiveIntensity: 0.65,
    roughness: 0.26,
    metalness: 0.55,
  });
  const pTorso = new THREE.Mesh(makeLathe(THREE, [[0.01, 0], [0.27, 0.04], [0.23, 0.65], [0.19, 1.02], [0.26, 1.36], [0.10, 1.46]], 12), pRobeMat);
  const pPauldron = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 8, 16, Math.PI * 1.6), themeMats.gold);
  pPauldron.rotation.set(Math.PI * 0.5, 0, Math.PI * 0.2);
  pPauldron.position.y = 1.38;
  const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), pHeadMat);
  pHead.position.y = 1.64;
  const pArmR = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.44, 4, 8), themeMats.gold);
  pArmR.position.set(-0.29, 1.14, 0.08);
  pArmR.rotation.x = -0.45;
  const pArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.44, 4, 8), themeMats.gold);
  pArmL.position.set(0.29, 1.10, 0.02);
  partnerRig.add(pTorso, pPauldron, pHead, pArmR, pArmL);
  partnerGroup.add(partnerRig);

  const partnerHit = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.6, 1.8), new THREE.MeshBasicMaterial({ visible: false }));
  partnerHit.position.set(0.5, 1.3, 0);
  partnerHit.userData = { stationId: 'PARTNER_CONSOLE' };
  partnerGroup.add(partnerHit);
  interactiveHitTargets.push(partnerHit);
  rootGroup.add(partnerGroup);

  // (D) VAULT CORNER PEDESTAL (North-West Quiet Sanctum)
  const vaultGroup = new THREE.Group();
  vaultGroup.name = 'Station_VAULT_CORNER';
  vaultGroup.position.set(-7.4, HOME_Y, -7.2);
  const vaultPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.86, 1.35, 8), themeMats.bronze);
  vaultPillar.position.y = 0.675;
  const vaultShieldRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 8, 28), themeMats.accent);
  vaultShieldRing.position.y = 1.92;
  const vaultCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), themeMats.gold);
  vaultCore.position.y = 1.92;
  const vaultHit = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.6, 8), new THREE.MeshBasicMaterial({ visible: false }));
  vaultHit.position.y = 1.3;
  vaultHit.userData = { stationId: 'VAULT_CORNER' };
  vaultGroup.add(vaultPillar, vaultShieldRing, vaultCore, vaultHit);
  interactiveHitTargets.push(vaultHit);
  rootGroup.add(vaultGroup);

  // (E) WARM SUPPORT HEARTH ALCOVE (North-East Welcoming Fireplace)
  const hearthGroup = new THREE.Group();
  hearthGroup.name = 'Station_SUPPORT_HEARTH';
  hearthGroup.position.set(7.4, HOME_Y, -7.2);
  hearthGroup.rotation.y = -Math.PI * 0.25;
  const hearthBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 1.4), themeMats.marble);
  hearthBase.position.y = 0.21;
  const hearthArch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.24, 8, 18, Math.PI), themeMats.bronze);
  hearthArch.position.y = 1.25;
  const hearthEmber = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 1), themeMats.hearth);
  hearthEmber.position.set(0, 0.72, 0);
  const hearthHit = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 1.6), new THREE.MeshBasicMaterial({ visible: false }));
  hearthHit.position.y = 1.3;
  hearthHit.userData = { stationId: 'SUPPORT_HEARTH' };
  hearthGroup.add(hearthBase, hearthArch, hearthEmber, hearthHit);
  interactiveHitTargets.push(hearthHit);
  rootGroup.add(hearthGroup);

  // --- 4. THE 4 SCULPTED INSTRUMENT PEDESTALS + ARTICULATED TRELLIS/BLENDER GLBs ---
  const instrumentsGroup = new THREE.Group();
  instrumentsGroup.name = 'WA13_4_Living_Instruments';
  rootGroup.add(instrumentsGroup);

  const instrumentControllers = new Map();
  const modelsBaseUrl = opts.modelsBaseUrl || './models/home_instruments';

  for (let i = 0; i < HOME_INSTRUMENTS_CATALOG.length; i += 1) {
    const spec = HOME_INSTRUMENTS_CATALOG[i];
    const pGroup = new THREE.Group();
    pGroup.name = `Pedestal_${spec.id}`;
    pGroup.position.set(spec.pedestalPos.x, spec.pedestalPos.y, spec.pedestalPos.z);

    // Sculpted Marble & Orichalcum Pedestal
    const pedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 1.14, 8), themeMats.marble);
    pedBase.position.y = 0.57;
    const pedCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.64, 0.14, 12), themeMats.gold);
    pedCollar.position.y = 1.18;
    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.70, 0.032, 8, 28),
      new THREE.MeshBasicMaterial({ color: spec.accentHex }),
    );
    pedRing.rotation.x = Math.PI * 0.5;
    pedRing.position.y = 1.26;
    pGroup.add(pedBase, pedCollar, pedRing);

    // Instrument Stage Mount (elevates smoothly on ACTIVATE!)
    const stageMount = new THREE.Group();
    stageMount.name = `Stage_${spec.id}`;
    stageMount.position.set(0, 1.72, 0);
    pGroup.add(stageMount);

    // Build sculpted 9-part procedural body immediately (Frame 0 + Node-safe!)
    const proc = buildProceduralArticulatedInstrument(THREE, spec);
    stageMount.add(proc.root);

    const buildPartRecords = (partsEntries) => {
      const recs = [];
      for (let k = 0; k < partsEntries.length; k += 1) {
        const { name, obj } = partsEntries[k];
        const info = resolvePartExplosionVector(name, k, partsEntries.length, spec.parts, obj.position);
        recs.push({
          name,
          label: info.label,
          obj,
          restPos: obj.position.clone(),
          restRot: obj.rotation.clone(),
          explodeVec: new THREE.Vector3(info.vec[0], info.vec[1], info.vec[2]),
          isCore: /CORE|CLOCKWORK/i.test(name),
          isGimbal: /GIMBAL|CROWN/i.test(name),
          isSolnik: /SOLNIK|CRYSTAL/i.test(name),
        });
      }
      return recs;
    };

    const procEntries = Array.from(proc.partsMap.entries()).map(([name, obj]) => ({ name, obj }));
    const ctrl = {
      spec,
      pedestalGroup: pGroup,
      stageMount,
      bodyRoot: proc.root,
      parts: buildPartRecords(procEntries),
      glbLoaded: false,
      baseStageY: 1.72,
      pedRing,
    };

    // Click-to-ACTIVATE raycast hit proxy
    const hitProxy = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.5, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hitProxy.position.y = 1.35;
    hitProxy.userData = { stationId: spec.id, instrumentId: spec.id };
    pGroup.add(hitProxy);
    interactiveHitTargets.push(hitProxy);

    instrumentsGroup.add(pGroup);
    instrumentControllers.set(spec.id, ctrl);
  }

  // --- Browser-Only Asynchronous GLB Loader for all 4 TRELLIS.2 / Blender Instruments ---
  if (isBrowser && opts.loadGlbs !== false) {
    (async () => {
      try {
        let GLTFLoaderCtor = opts.GLTFLoader || null;
        if (!GLTFLoaderCtor) {
          try {
            const m1 = await import('three/addons/loaders/GLTFLoader.js');
            GLTFLoaderCtor = m1 && m1.GLTFLoader;
          } catch (_) {
            try {
              const m2 = await import('../vendor/three/examples/jsm/loaders/GLTFLoader.js');
              GLTFLoaderCtor = m2 && m2.GLTFLoader;
            } catch (_) {
              GLTFLoaderCtor = null;
            }
          }
        }
        if (!GLTFLoaderCtor) return;
        const loader = new GLTFLoaderCtor();
        if (typeof loader.setCrossOrigin === 'function') loader.setCrossOrigin('anonymous');
        if (window.PROVADIA_LIGHT_LAYER_V22 && typeof window.PROVADIA_LIGHT_LAYER_V22.configureTieredGltfLoader === 'function') {
          await window.PROVADIA_LIGHT_LAYER_V22.configureTieredGltfLoader(loader, renderer);
        }

        for (const [instId, ctrl] of instrumentControllers.entries()) {
          const url = `${modelsBaseUrl}/${ctrl.spec.glbFile}`;
          loader.load(
            url,
            (gltf) => {
              if (!gltf || !gltf.scene) return;
              const model = gltf.scene;

              // Normalize GLB scale cleanly to fit the 0.88m instrument stage showcase volume
              const box = new THREE.Box3().setFromObject(model);
              const size = new THREE.Vector3();
              const center = new THREE.Vector3();
              box.getSize(size);
              box.getCenter(center);
              const maxDim = Math.max(size.x, size.y, size.z, 0.001);
              const targetSize = 0.92;
              const sc = targetSize / maxDim;
              model.scale.setScalar(sc);
              model.position.set(-center.x * sc, -center.y * sc, -center.z * sc);

              // Discover actual separable sub-part nodes inside the GLB!
              const namedNodes = [];
              model.traverse((child) => {
                if (child === model) return;
                if (child.name && /^PART_/i.test(child.name)) {
                  namedNodes.push({ name: child.name, obj: child });
                }
              });
              // Fallback: if GLB uses direct child meshes without PART_ prefix, still separate every mesh!
              if (namedNodes.length < 4) {
                namedNodes.length = 0;
                model.traverse((child) => {
                  if (child.isMesh) {
                    namedNodes.push({ name: child.name || `PART_${namedNodes.length + 1}`, obj: child });
                  }
                });
              }

              // Boost PBR envMapIntensity on all high-metalness HA-E01 bronze/gold GLB meshes so they gleam!
              model.traverse((child) => {
                if (child.isMesh && child.material) {
                  const matsList = Array.isArray(child.material) ? child.material : [child.material];
                  for (let mi = 0; mi < matsList.length; mi += 1) {
                    const mat = matsList[mi];
                    if (mat && typeof mat === 'object') {
                      if ('envMapIntensity' in mat) mat.envMapIntensity = 1.65;
                      if ('roughness' in mat && mat.metalness > 0.5) {
                        mat.roughness = Math.min(mat.roughness, 0.36);
                      }
                      mat.needsUpdate = true;
                    }
                  }
                }
              });

              // Swap procedural fallback out cleanly for the real TRELLIS/Blender GLB!
              ctrl.stageMount.remove(ctrl.bodyRoot);
              ctrl.stageMount.add(model);
              ctrl.bodyRoot = model;
              ctrl.glbLoaded = true;
              state.glbsLoaded[instId] = true;
              state.glbNodeCounts[instId] = namedNodes.length;

              const newParts = [];
              const EXPLODE_TIGHT_SCALE = 0.38; // Tight, museum-grade Product #501 constellation directly over pedestal!
              for (let k = 0; k < namedNodes.length; k += 1) {
                const { name, obj } = namedNodes[k];
                const info = resolvePartExplosionVector(name, k, namedNodes.length, ctrl.spec.parts, obj.position);
                // Scale explosion vector inversely to model scale * 0.38 so separated parts hover tightly in frame!
                const invSc = (1 / Math.max(sc, 0.05)) * EXPLODE_TIGHT_SCALE;
                newParts.push({
                  name,
                  label: info.label,
                  obj,
                  restPos: obj.position.clone(),
                  restRot: obj.rotation.clone(),
                  explodeVec: new THREE.Vector3(info.vec[0] * invSc, info.vec[1] * invSc, info.vec[2] * invSc),
                  isCore: /CORE|CLOCKWORK/i.test(name),
                  isGimbal: /GIMBAL|CROWN/i.test(name),
                  isSolnik: /SOLNIK|CRYSTAL/i.test(name),
                });
              }
              ctrl.parts = newParts;
            },
            undefined,
            () => { /* keep high-craft sculpted 9-part procedural body */ },
          );
        }
      } catch (_) {
        /* keep sculpted fallback */
      }
    })();

    // Optional live sync of ./lib/home_instruments_v16.json for canonical part labels/vectors
    if (typeof fetch === 'function') {
      fetch(opts.configUrl || './lib/home_instruments_v16.json', { cache: 'no-cache' })
        .then((r) => (r && r.ok ? r.json() : null))
        .then((cfg) => {
          const list = cfg && (cfg.instruments || cfg.homeInstruments);
          if (!Array.isArray(list)) return;
          for (const rec of list) {
            const ctrl = instrumentControllers.get(rec.id || rec.instrumentId);
            if (!ctrl || !Array.isArray(rec.parts)) continue;
            for (const pRec of rec.parts) {
              const match = ctrl.parts.find((p) => p.name.toUpperCase() === String(pRec.name || '').toUpperCase());
              if (match && pRec.label) match.label = String(pRec.label);
            }
          }
        })
        .catch(() => { /* canonical built-in catalog active */ });
    }
  }

  // --- Camera Glide, Dallas Choreography & Walk Locomotion ---
  const camPosCurrent = new THREE.Vector3(0, HOME_Y + 3.6, -7.8);
  const camTargetCurrent = new THREE.Vector3(0, HOME_Y + 1.5, 4.8);
  let camGlide = null;

  function applyCameraLook() {
    if (!camera) return;
    camera.position.copy(camPosCurrent);
    camera.lookAt(camTargetCurrent);
  }

  function setCameraPose(pos, target, fov = null) {
    camGlide = null;
    state.walkMode = false;
    if (Array.isArray(pos) && pos.length >= 3) {
      camPosCurrent.set(Number(pos[0]), Number(pos[1]), Number(pos[2]));
    } else if (pos && typeof pos === 'object') {
      camPosCurrent.set(Number(pos.x) || 0, Number(pos.y) || HOME_Y + 2, Number(pos.z) || 0);
    }
    if (Array.isArray(target) && target.length >= 3) {
      camTargetCurrent.set(Number(target[0]), Number(target[1]), Number(target[2]));
    } else if (target && typeof target === 'object') {
      camTargetCurrent.set(Number(target.x) || 0, Number(target.y) || HOME_Y + 1.5, Number(target.z) || 0);
    }
    if (camera && Number.isFinite(fov) && fov >= 20 && fov <= 95 && camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    applyCameraLook();
    return {
      pos: [camPosCurrent.x, camPosCurrent.y, camPosCurrent.z],
      target: [camTargetCurrent.x, camTargetCurrent.y, camTargetCurrent.z],
      fov: camera ? camera.fov : 48,
    };
  }

  function glideTo(posArr, targetArr, durationSec = 1.05) {
    state.walkMode = false;
    camGlide = {
      fromPos: camPosCurrent.clone(),
      fromTarget: camTargetCurrent.clone(),
      toPos: new THREE.Vector3(posArr[0], posArr[1], posArr[2]),
      toTarget: new THREE.Vector3(targetArr[0], targetArr[1], targetArr[2]),
      elapsed: 0,
      duration: Math.max(0.05, durationSec),
    };
  }

  function focusStation(stationId, instantOrOpts = false) {
    const key = String(stationId || 'OVERVIEW').toUpperCase();
    const isInstant = instantOrOpts === true || Boolean(instantOrOpts && (instantOrOpts.immediate || instantOrOpts.instant));
    state.activeStation = key;

    // Instrument close-up camera
    if (instrumentControllers.has(key)) {
      const ctrl = instrumentControllers.get(key);
      const p = ctrl.spec.pedestalPos;
      // Frame cleanly from inside the sanctuary looking toward the instrument + sunset sky/city behind
      const len = Math.hypot(p.x, p.z + 2.5) || 1;
      const dx = -p.x / len;
      const dz = -(p.z + 2.5) / len;
      const target = [p.x, HOME_Y + 2.02, p.z];
      const pos = [p.x + dx * 2.55, HOME_Y + 2.42, p.z + dz * 2.55 - 0.85];
      if (isInstant) setCameraPose(pos, target);
      else glideTo(pos, target, 0.95);
      return { stationId: key, pos, target };
    }

    const preset = HOME_STATIONS[key] || HOME_STATIONS.OVERVIEW;
    if (isInstant) setCameraPose(preset.pos, preset.target);
    else glideTo(preset.pos, preset.target, 1.05);
    return { stationId: key, pos: preset.pos, target: preset.target };
  }

  function applyInstrumentChoreography(instId, progressU, time) {
    const ctrl = instrumentControllers.get(instId);
    if (!ctrl) return;
    const u = clamp(progressU, 0, 1);

    // Phase envelopes:
    // 0.00-0.20 PRESENT (rise off pedestal)
    // 0.20-0.55 SEPARATE (parts glide smoothly outward)
    // 0.55-0.75 EXPLAIN (hold separated + highlight part sequentially)
    // 0.75-0.88 OPERATE (spin core/gimbal + pulse Solnik crystal)
    // 0.88-1.00 REASSEMBLE (parts glide back into exact lock-fit + lower)
    const riseEnv = u < 0.20
      ? smoothstep(0.0, 0.20, u)
      : (u > 0.88 ? 1.0 - smoothstep(0.88, 1.0, u) : 1.0);
    const sepEnv = u < 0.20
      ? 0.0
      : (u < 0.55
        ? smoothstep(0.20, 0.55, u)
        : (u < 0.88 ? 1.0 : 1.0 - smoothstep(0.88, 0.98, u)));
    const operateEnv = u >= 0.72 && u <= 0.90
      ? Math.sin(clamp((u - 0.72) / 0.18, 0, 1) * Math.PI)
      : 0.0;

    ctrl.stageMount.position.y = ctrl.baseStageY + riseEnv * 0.44 + Math.sin(time * 2.0) * 0.025 * riseEnv;
    ctrl.stageMount.rotation.y = time * 0.35 + u * Math.PI * 1.4;

    // Determine sequentially highlighted part during EXPLAIN phase if user hasn't manually pinned one
    let autoHighlightIdx = -1;
    if (u >= 0.55 && u < 0.75 && ctrl.parts.length > 0) {
      autoHighlightIdx = Math.min(ctrl.parts.length - 1, Math.floor(((u - 0.55) / 0.20) * ctrl.parts.length));
    }

    for (let k = 0; k < ctrl.parts.length; k += 1) {
      const part = ctrl.parts[k];
      part.obj.position.set(
        part.restPos.x + part.explodeVec.x * sepEnv,
        part.restPos.y + part.explodeVec.y * sepEnv,
        part.restPos.z + part.explodeVec.z * sepEnv,
      );
      if (part.isCore) {
        part.obj.rotation.y = part.restRot.y + time * (0.8 + operateEnv * 5.2);
      } else if (part.isGimbal) {
        part.obj.rotation.x = part.restRot.x + time * (0.45 + operateEnv * 3.1) * sepEnv;
        part.obj.rotation.z = part.restRot.z + Math.sin(time * 1.6) * 0.35 * sepEnv;
      } else if (part.isSolnik) {
        part.obj.rotation.y = part.restRot.y + time * (1.2 + operateEnv * 6.0);
        const pulse = 1.0 + operateEnv * (0.22 + 0.12 * Math.sin(time * 10.0));
        part.obj.scale.setScalar(pulse);
      } else {
        part.obj.rotation.copy(part.restRot);
      }

      const isHighlighted = (state.highlightedPartName && part.name === state.highlightedPartName) || (k === autoHighlightIdx);
      part.obj.traverse((n) => {
        if (n.isMesh && n.material && 'emissiveIntensity' in n.material) {
          if (part.isSolnik) {
            n.material.emissiveIntensity = 1.35 + operateEnv * 1.65;
          } else if (isHighlighted) {
            n.material.emissiveIntensity = 1.15;
          } else if (n.material.userData && n.material.userData.baseEmissive !== undefined) {
            n.material.emissiveIntensity = n.material.userData.baseEmissive;
          }
        }
      });
    }

    // Move hero focus light right over the activated instrument
    const p = ctrl.spec.pedestalPos;
    instrumentFocusLight.position.set(p.x, HOME_Y + 3.1, p.z + 0.6);
    instrumentFocusLight.intensity = 1.8 + sepEnv * 1.6 + operateEnv * 1.4;
  }

  function resetAllInstrumentsIdle(time) {
    for (const [id, ctrl] of instrumentControllers.entries()) {
      if (id === state.activeInstrumentId) continue;
      ctrl.stageMount.position.y = ctrl.baseStageY + Math.sin(time * 1.4 + ctrl.spec.pedestalPos.x) * 0.035;
      ctrl.stageMount.rotation.y = time * 0.28 + ctrl.spec.pedestalPos.x * 0.2;
      for (let k = 0; k < ctrl.parts.length; k += 1) {
        const part = ctrl.parts[k];
        part.obj.position.copy(part.restPos);
        part.obj.rotation.copy(part.restRot);
        if (part.isSolnik) part.obj.scale.setScalar(1.0);
      }
    }
  }

  function activateInstrument(instrumentId, activateOpts = {}) {
    const id = String(instrumentId || 'INST-HOME-01').toUpperCase();
    if (!instrumentControllers.has(id)) return { ok: false, reason: 'UNKNOWN_INSTRUMENT' };
    state.activeInstrumentId = id;
    state.highlightedPartName = null;
    state.activateProgress = Number.isFinite(activateOpts.progress) ? clamp(activateOpts.progress, 0, 1) : 0.0;
    state.activatePlaying = activateOpts.autoPlay !== false;
    if (Number.isFinite(activateOpts.durationSec) && activateOpts.durationSec > 1) {
      state.activateDurationSec = activateOpts.durationSec;
    }
    focusStation(id, Boolean(activateOpts.instantCamera));
    applyInstrumentChoreography(id, state.activateProgress, state.simTime);
    return getState();
  }

  function setActivateProgress(u, instrumentId = null) {
    if (instrumentId && instrumentControllers.has(String(instrumentId).toUpperCase())) {
      state.activeInstrumentId = String(instrumentId).toUpperCase();
    }
    if (!state.activeInstrumentId) state.activeInstrumentId = 'INST-HOME-01';
    state.activateProgress = clamp(Number(u) || 0, 0, 1);
    state.activatePlaying = false;
    applyInstrumentChoreography(state.activeInstrumentId, state.activateProgress, state.simTime);
    if (onActivateProgressCallback) {
      try { onActivateProgressCallback(getState()); } catch (_) {}
    }
    return getState();
  }

  function highlightPart(partName) {
    state.highlightedPartName = partName ? String(partName) : null;
    if (state.activeInstrumentId) {
      applyInstrumentChoreography(state.activeInstrumentId, state.activateProgress, state.simTime);
    }
    return state.highlightedPartName;
  }

  function stopActivate() {
    state.activeInstrumentId = null;
    state.activateProgress = 0;
    state.activatePlaying = false;
    state.highlightedPartName = null;
    resetAllInstrumentsIdle(state.simTime);
    return getState();
  }

  function setTheme(themeId) {
    const key = String(themeId || 'ATLANTEAN_SKY_SANCTUARY').toUpperCase();
    const th = HOME_THEMES[key];
    if (!th) return { ok: false, themeId: state.themeId };
    state.themeId = key;
    themeMats.marble.color.setHex(th.marbleHex);
    themeMats.floor.color.setHex(th.floorHex);
    themeMats.bronze.color.setHex(th.bronzeHex);
    themeMats.gold.color.setHex(th.goldHex);
    themeMats.accent.color.setHex(th.accentHex);
    themeMats.accent.emissive.setHex(th.accentHex);
    themeMats.wall.color.setHex(th.wallHex);
    themeMats.dome.color.setHex(th.domeHex);
    themeMats.hearth.emissive.setHex(th.hearthHex);
    hemiLight.color.setHex(th.ambientHex);
    return { ok: true, themeId: state.themeId, label: th.label };
  }

  function setTimeOfDay(tod) {
    const clean = String(tod || 'SUNSET').trim().toUpperCase();
    state.timeOfDay = clean;
    if (clean === 'NIGHT') {
      skyUniforms.uZenith.value.setHex(0x030714);
      skyUniforms.uMid.value.setHex(0x0c1b36);
      skyUniforms.uHorizon.value.setHex(0x1f3654);
      skyUniforms.uSunColor.value.setHex(0x7cc8ff);
      sunLight.intensity = 0.85;
      sunLight.color.setHex(0x88b4ff);
      hemiLight.intensity = 0.82;
    } else if (clean === 'DAYLIGHT') {
      skyUniforms.uZenith.value.setHex(0x1b5da8);
      skyUniforms.uMid.value.setHex(0x5ea8df);
      skyUniforms.uHorizon.value.setHex(0xd4ecfa);
      skyUniforms.uSunColor.value.setHex(0xfff7df);
      sunLight.intensity = 2.75;
      sunLight.color.setHex(0xfff5e4);
      hemiLight.intensity = 1.35;
    } else if (clean === 'SUNRISE') {
      skyUniforms.uZenith.value.setHex(0x16244c);
      skyUniforms.uMid.value.setHex(0x7b4c6e);
      skyUniforms.uHorizon.value.setHex(0xf8b97c);
      skyUniforms.uSunColor.value.setHex(0xffe8b8);
      sunLight.intensity = 2.35;
      sunLight.color.setHex(0xffd29a);
      hemiLight.intensity = 1.2;
    } else {
      // Canonical Atlantis Sunset (deep midnight-indigo zenith -> violet twilight -> warm golden-amber horizon!)
      skyUniforms.uZenith.value.setHex(0x0b1634);
      skyUniforms.uMid.value.setHex(0x3f2d5e);
      skyUniforms.uHorizon.value.setHex(0xf4a254);
      skyUniforms.uSunColor.value.setHex(0xffe4a8);
      sunLight.intensity = 2.55;
      sunLight.color.setHex(0xffcb88);
      hemiLight.intensity = 1.25;
    }
    if (scene) {
      const fogHex = clean === 'NIGHT' ? 0x0b172c : clean === 'DAYLIGHT' ? 0x9ccce8 : 0x8a5b58;
      scene.background = new THREE.Color(fogHex);
      scene.fog = new THREE.FogExp2(fogHex, clean === 'NIGHT' ? 0.0019 : 0.00125);
    }
    return state.timeOfDay;
  }

  function walkOutToCity() {
    state.walkOutTriggered = true;
    if (onWalkOutCallback) {
      try { onWalkOutCallback(); return true; } catch (_) {}
    }
    if (isBrowser) {
      window.location.href = '/?from=my_home';
      return true;
    }
    return true;
  }

  // --- WASD / Arrow Walk Locomotion inside Sanctuary, onto Balcony & Across Sky-Bridge ---
  const keysDown = Object.create(null);
  function handleKeyDown(ev) {
    if (!ev || !ev.code) return;
    const tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) {
      keysDown[ev.code] = true;
      if (!state.walkMode) {
        state.walkMode = true;
        camGlide = null;
        state.playerPos.x = clamp(camPosCurrent.x, -9.2, 9.2);
        state.playerPos.z = clamp(camPosCurrent.z, -8.5, 26.0);
        state.playerPos.y = state.playerPos.z > bridgeStartZ ? getBridgeY(state.playerPos.z) : HOME_Y;
        const dx = camTargetCurrent.x - camPosCurrent.x;
        const dz = camTargetCurrent.z - camPosCurrent.z;
        state.playerPos.yaw = Math.atan2(dx, dz);
      }
    }
  }
  function handleKeyUp(ev) {
    if (ev && ev.code) keysDown[ev.code] = false;
  }

  function updateWalkLocomotion(dt) {
    if (!state.walkMode) return;
    let fwd = 0;
    let strafe = 0;
    let turn = 0;
    if (keysDown.KeyW || keysDown.ArrowUp) fwd += 1;
    if (keysDown.KeyS || keysDown.ArrowDown) fwd -= 1;
    if (keysDown.KeyD) strafe += 1;
    if (keysDown.KeyA) strafe -= 1;
    if (keysDown.ArrowLeft) turn += 1;
    if (keysDown.ArrowRight) turn -= 1;

    if (turn !== 0) state.playerPos.yaw += turn * 1.8 * dt;
    if (fwd !== 0 || strafe !== 0) {
      const speed = 5.4 * dt;
      const fx = Math.sin(state.playerPos.yaw);
      const fz = Math.cos(state.playerPos.yaw);
      const rx = -fz;
      const rz = fx;
      let nx = state.playerPos.x + (fx * fwd + rx * strafe) * speed;
      let nz = state.playerPos.z + (fz * fwd + rz * strafe) * speed;

      // Constrain cleanly inside Sanctuary/Balcony OR Sky-Bridge corridor!
      if (nz > 15.2) {
        nx = clamp(nx, -1.85, 1.85);
        nz = clamp(nz, 15.2, 34.0);
        state.playerPos.y = getBridgeY(nz);
      } else {
        nx = clamp(nx, -9.4, 9.4);
        nz = clamp(nz, -8.8, 15.2);
        state.playerPos.y = HOME_Y;
      }
      state.playerPos.x = nx;
      state.playerPos.z = nz;

      camPosCurrent.set(nx, state.playerPos.y + 1.85, nz);
      camTargetCurrent.set(nx + fx * 6.0, state.playerPos.y + 1.55, nz + fz * 6.0);
      applyCameraLook();

      // Crossing the Sky-Bridge threshold walks the citizen smoothly out into the living city!
      if (nz >= 27.5 && !state.walkOutTriggered) {
        walkOutToCity();
      }
    }
  }

  function pickStationFromRaycaster(raycaster) {
    if (!raycaster || typeof raycaster.intersectObjects !== 'function') return null;
    const hits = raycaster.intersectObjects(interactiveHitTargets, false);
    if (!hits || hits.length === 0) return null;
    const ud = hits[0].object && hits[0].object.userData;
    return ud ? { stationId: ud.stationId, instrumentId: ud.instrumentId || null, distance: Number((hits[0].distance || 0).toFixed(2)) } : null;
  }

  // --- Per-Frame Deterministic Step (supports both live rAF & 4K film frame-stepping!) ---
  function stepFrame(dt = 1 / 24, explicitTime = null) {
    const safeDt = typeof dt === 'number' && Number.isFinite(dt) ? clamp(dt, 0, 0.1) : 1 / 24;
    state.simTime = typeof explicitTime === 'number' && Number.isFinite(explicitTime) ? explicitTime : (state.simTime + safeDt);
    const t = state.simTime;

    // 1. Update camera glide
    if (camGlide) {
      camGlide.elapsed += safeDt;
      const u = clamp(camGlide.elapsed / camGlide.duration, 0, 1);
      const ease = u * u * (3 - 2 * u);
      camPosCurrent.lerpVectors(camGlide.fromPos, camGlide.toPos, ease);
      camTargetCurrent.lerpVectors(camGlide.fromTarget, camGlide.toTarget, ease);
      applyCameraLook();
      if (u >= 1) camGlide = null;
    }

    // 2. Update walk locomotion
    updateWalkLocomotion(safeDt);

    // 3. Update Dallas Clounch ACTIVATE Choreography playback
    if (state.activeInstrumentId) {
      if (state.activatePlaying) {
        state.activateProgress += safeDt / Math.max(2.0, state.activateDurationSec);
        if (state.activateProgress >= 1.0) {
          state.activateProgress = 1.0;
          state.activatePlaying = false;
        }
        if (onActivateProgressCallback) {
          try { onActivateProgressCallback(getState()); } catch (_) {}
        }
      }
      applyInstrumentChoreography(state.activeInstrumentId, state.activateProgress, t);
    }
    resetAllInstrumentsIdle(t);

    // 4. Animate Living City below (48 moving golden agents on bridges + waterfalls)
    cityBelow.update(t);

    // 5. Animate diegetic home accents (Reliquary Coin, Partner breathing, Vault ring, Hearth fire)
    reliquaryCoin.rotation.z = t * 0.7;
    for (let k = 0; k < reliquaryCodices.length; k += 1) {
      reliquaryCodices[k].position.y = 1.28 + Math.sin(t * 1.8 + k) * 0.04;
    }
    partnerRig.position.y = Math.sin(t * 1.7) * 0.02;
    pArmR.rotation.x = -0.45 + Math.sin(t * 2.1) * 0.14;
    vaultShieldRing.rotation.y = t * 0.65;
    vaultCore.rotation.y = -t * 1.1;
    hearthEmber.scale.setScalar(0.95 + 0.10 * Math.sin(t * 6.5));
    hearthLight.intensity = 2.0 + 0.35 * Math.sin(t * 7.2);
    for (let f = 0; f < brazierFlames.length; f += 1) {
      brazierFlames[f].rotation.y = t * 1.8 + f;
      brazierFlames[f].scale.setScalar(0.92 + 0.12 * Math.sin(t * 5.8 + f));
    }

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }

    return {
      t: state.simTime,
      drawCalls: renderer && renderer.info ? renderer.info.render.calls : 0,
      triangles: renderer && renderer.info ? renderer.info.render.triangles : 0,
    };
  }

  function handleResize() {
    if (!isBrowser || !renderer || !camera) return;
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function handleCanvasClick(ev) {
    if (!isBrowser || !canvas || !camera) return;
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((ev.clientX - rect.left) / rect.width) * 2 - 1,
      -((ev.clientY - rect.top) / rect.height) * 2 + 1,
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, camera);
    const hit = pickStationFromRaycaster(raycaster);
    if (!hit) return;
    if (hit.instrumentId) {
      activateInstrument(hit.instrumentId);
    } else {
      focusStation(hit.stationId);
    }
    if (onSelectStationCallback) {
      try { onSelectStationCallback(hit); } catch (_) {}
    }
  }

  function mount(targetCanvasOrContainer = null, mountOpts = {}) {
    if (targetCanvasOrContainer && targetCanvasOrContainer.tagName && targetCanvasOrContainer.tagName.toUpperCase() === 'CANVAS') {
      canvas = targetCanvasOrContainer;
    } else if (isBrowser && targetCanvasOrContainer && typeof targetCanvasOrContainer.appendChild === 'function') {
      canvas = document.createElement('canvas');
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      targetCanvasOrContainer.appendChild(canvas);
    }

    if (!scene) {
      scene = new THREE.Scene();
    }
    if (!rootGroup.parent) {
      scene.add(rootGroup);
    }
    if (!camera) {
      const aspect = isBrowser ? ((window.innerWidth || 1280) / Math.max(1, window.innerHeight || 720)) : (16 / 9);
      camera = new THREE.PerspectiveCamera(48, aspect, 0.2, 900);
    }
    if (!renderer && isBrowser && canvas) {
      const isCinema = Boolean(mountOpts.cinemaMode || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('cinema') === '1'));
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
      const llMgrHome = window.PROVADIA_LIGHT_LAYER_V22 || null;
      const homeMaxDpr = llMgrHome ? (llMgrHome.getRenderConfig?.().maxDpr || 2) : 2;
      renderer.setPixelRatio(isCinema ? 1 : Math.min(window.devicePixelRatio || 1, homeMaxDpr));
      if (llMgrHome && typeof llMgrHome.subscribe === 'function') {
        llMgrHome.subscribe(() => {
          if (renderer && !isCinema) llMgrHome.applyToRenderer(renderer);
        });
      }
      renderer.setSize(window.innerWidth || 1280, window.innerHeight || 720);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      ownsRenderer = true;
    }

    // Procedural Warm-Sunset + Gold + Cyan PMREM Studio Environment so metallic HA-E01 bronze/gold GLBs gleam!
    if (renderer && scene && !scene.environment && typeof THREE.PMREMGenerator === 'function') {
      try {
        const pmrem = new THREE.PMREMGenerator(renderer);
        if (typeof pmrem.compileEquirectangularShader === 'function') pmrem.compileEquirectangularShader();
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x1b1e34);

        const mkPanel = (w, h, colorHex, x, y, z, rx, ry) => {
          const m = new THREE.Mesh(
            new THREE.PlaneGeometry(w, h),
            new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide }),
          );
          m.position.set(x, y, z);
          m.rotation.set(rx, ry, 0);
          envScene.add(m);
        };
        // Warm golden overhead softbox + bright sunset amber horizon panels + crisp cyan rim panels
        mkPanel(18, 18, 0xffe4b0, 0, 10, 0, Math.PI * 0.5, 0);
        mkPanel(22, 8, 0xffb85c, 0, 2, 12, 0, Math.PI);
        mkPanel(22, 8, 0xffe0a4, 0, 3, -12, 0, 0);
        mkPanel(16, 9, 0x62ecff, 12, 3, 0, 0, -Math.PI * 0.5);
        mkPanel(16, 9, 0xffc970, -12, 3, 0, 0, Math.PI * 0.5);
        mkPanel(18, 18, 0x3b2c1e, 0, -10, 0, -Math.PI * 0.5, 0);

        const envRT = pmrem.fromScene(envScene, 0.04);
        scene.environment = envRT.texture;
        pmrem.dispose();
      } catch (_) {
        /* fallback cleanly to directional + point lights */
      }
    }

    setTimeOfDay(mountOpts.timeOfDay || state.timeOfDay);
    setTheme(mountOpts.theme || state.themeId);
    focusStation(mountOpts.initialStation || 'OVERVIEW', true);
    state.mounted = true;
    stepFrame(0, 0);

    if (isBrowser && !animRafId && mountOpts.autoLoop !== false) {
      window.addEventListener('resize', handleResize);
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      if (canvas) canvas.addEventListener('click', handleCanvasClick);

      let lastTs = performance.now();
      const loop = (now) => {
        animRafId = requestAnimationFrame(loop);
        const filmClock = window.__PROVADIA_FILM_CLOCK__;
        if (filmClock && filmClock.manual === true) return;
        const dt = clamp((now - lastTs) / 1000, 0, 0.05);
        lastTs = now;
        stepFrame(dt);
      };
      animRafId = requestAnimationFrame(loop);
    }

    return api;
  }

  function getState() {
    const dallas = getDallasPhase(state.activateProgress);
    const activeCtrl = state.activeInstrumentId ? instrumentControllers.get(state.activeInstrumentId) : null;
    return {
      mounted: state.mounted,
      homeElevationY: HOME_Y,
      themeId: state.themeId,
      themeLabel: HOME_THEMES[state.themeId]?.label || state.themeId,
      timeOfDay: state.timeOfDay,
      activeStation: state.activeStation,
      activeInstrumentId: state.activeInstrumentId,
      activeInstrumentName: activeCtrl ? activeCtrl.spec.name : null,
      activateProgress: Number(state.activateProgress.toFixed(4)),
      activatePlaying: state.activatePlaying,
      dallasPhase: dallas.phase,
      dallasPhaseLabel: dallas.label,
      highlightedPartName: state.highlightedPartName,
      activeInstrumentParts: activeCtrl
        ? activeCtrl.parts.map((p) => ({ name: p.name, label: p.label }))
        : [],
      instrumentsCount: instrumentControllers.size,
      stations: HOME_STATIONS,
      glbsLoaded: Object.assign({}, state.glbsLoaded),
      glbNodeCounts: Object.assign({}, state.glbNodeCounts),
      livingCityAgentsBelowCount: cityBelow.movingAgentsCount,
      walkOutTriggered: state.walkOutTriggered,
      cameraPos: [
        Number(camPosCurrent.x.toFixed(2)),
        Number(camPosCurrent.y.toFixed(2)),
        Number(camPosCurrent.z.toFixed(2)),
      ],
      cameraTarget: [
        Number(camTargetCurrent.x.toFixed(2)),
        Number(camTargetCurrent.y.toFixed(2)),
        Number(camTargetCurrent.z.toFixed(2)),
      ],
      drawCalls: renderer && renderer.info ? renderer.info.render.calls : 0,
      triangles: renderer && renderer.info ? renderer.info.render.triangles : 0,
      simTime: Number(state.simTime.toFixed(3)),
    };
  }

  function dispose() {
    if (isBrowser) {
      if (animRafId) {
        cancelAnimationFrame(animRafId);
        animRafId = null;
      }
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (canvas) canvas.removeEventListener('click', handleCanvasClick);
    }
    if (ownsRenderer && renderer) {
      renderer.dispose();
      renderer = null;
    }
    state.mounted = false;
  }

  const api = {
    group: rootGroup,
    mount,
    setCameraPose,
    stepFrame,
    activateInstrument,
    setActivateProgress,
    highlightPart,
    stopActivate,
    setTheme,
    setTimeOfDay,
    getState,
    walkOutToCity,
    focusStation,
    pickStationFromRaycaster,
    dispose,
  };

  if (isBrowser) {
    window.PROVADIA_MY_HOME_V16 = api;
  }

  return api;
}

export default {
  HOME_Y,
  HOME_THEMES,
  HOME_INSTRUMENTS_CATALOG,
  HOME_STATIONS,
  createMyProvadiaHomeV16,
};
