/**
 * PROVADIA v10.0.0-rc1 — CITY 03: SOLNITSATA, ANCIENT PREHISTORIC SALT & GOLD BIRTHPLACE
 * Bespoke Three.js 3D architectural world + enterable Eternal Heritage & Archive Sanctuary Interior.
 *
 * Historical Integrity Notice:
 *  - Strictly distinguishes real archaeological evidence (Provadia-Solnitsata ~5600-4350 BCE Europe's oldest
 *    prehistoric salt-production fortified town, and separate Varna I Chalcolithic Necropolis ~4600-4350 BCE)
 *    from original PROVADIA digital civilization design.
 *
 * Landmarks & Living World:
 *  - Concentric Fortified Stone Tell Walls & South Aqueduct Viaduct Gate (SOL_GATE_SOUTH)
 *  - Terraced Rose-White Luminous Halite Salt-Crystal Evaporation Basins & Crystalline Spires (W11)
 *  - Beehive Earthen Salt-Kiln Domes with glowing kiln hearths
 *  - Chalcolithic Sun-Disk Chronology Pavilion (W08 Time Machine) with slowly turning engraved golden sun-disk
 *  - Stepped Balkan Limestone Amphitheatre (W24 Infinite Academy — protected from on-chain deed sale in Solidity)
 *  - Animated Highland Aqueduct Mag-Express Train + 28 Independently Walking Artisans & Scholars
 *  - Enterable Walkable Eternal Heritage & Archive Sanctuary Interior (wired to ProvadiaProvenanceAndNotary)
 */

function createSeededRand(seed = 202603) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSolnitsataBirthplace(THREE, mats) {
  const rand = createSeededRand(5600);
  const group = new THREE.Group();
  group.name = 'SOLNITSATA_ANCIENT_BIRTHPLACE_V10';

  const buildingsMeta = [];
  const citizens = [];
  const rotatingDisks = [];

  const haliteCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xf9e5df,
    emissive: new THREE.Color(0xffb69e),
    emissiveIntensity: 0.42,
    roughness: 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.9,
  });

  const brineWaterMat = new THREE.MeshStandardMaterial({
    color: 0xe6b8ae,
    emissive: new THREE.Color(0x9a5c54),
    emissiveIntensity: 0.15,
    roughness: 0.12,
    metalness: 0.25,
  });

  const kilnGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd288,
    emissive: new THREE.Color(0xff7d28),
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  const limestoneMat = new THREE.MeshStandardMaterial({
    color: 0xd8ccb8,
    roughness: 0.84,
    metalness: 0.04,
  });

  const earthenTellMat = new THREE.MeshStandardMaterial({
    color: 0xa67c58,
    roughness: 0.92,
    metalness: 0.02,
  });

  // ── 1. BALKAN HIGHLAND PLATEAU & CONCENTRIC STONE TELL CITADEL ──
  const plateau = new THREE.Mesh(new THREE.CylinderGeometry(86, 98, 4.2, 24), earthenTellMat);
  plateau.position.set(0, 1.2, -6);
  plateau.receiveShadow = true;
  group.add(plateau);

  const upperTell = new THREE.Mesh(new THREE.CylinderGeometry(46, 54, 4.6, 20), limestoneMat);
  upperTell.position.set(0, 5.2, -16);
  upperTell.receiveShadow = true;
  group.add(upperTell);

  // Concentric Cyclopean Fortified Stone Tell Wall Ring (24 Masonry Segments + 6 Bastions)
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    // Leave South Gate opening near +Z (a ~ PI/2)
    if (Math.abs(a - Math.PI * 0.5) < 0.28) continue;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(11.8, 6.2, 3.2), mats.ashlarStone);
    seg.position.set(Math.cos(a) * 52, 6.2, -16 + Math.sin(a) * 52);
    seg.rotation.y = -a + Math.PI * 0.5;
    seg.castShadow = true;
    seg.receiveShadow = true;
    group.add(seg);
  }
  for (const bx of [-11, 11]) {
    const bastion = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.2, 12.5, 10), mats.ashlarStone);
    bastion.position.set(bx, 9.2, 34);
    bastion.castShadow = true;
    group.add(bastion);
    const brazier = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), kilnGlowMat);
    brazier.position.set(bx, 16.0, 34);
    group.add(brazier);
  }
  buildingsMeta.push({ name: 'SOL_GATE_SOUTH Bastion Gate', x: 0, z: 34 });

  // ── 2. HERO LANDMARK: CHALCOLITHIC SUN-DISK HERITAGE PAVILION (W08 TIME MACHINE) ──
  const pavBase = new THREE.Mesh(new THREE.CylinderGeometry(14, 16.5, 4.0, 16), limestoneMat);
  pavBase.position.set(0, 9.5, -18);
  pavBase.castShadow = true;
  pavBase.receiveShadow = true;
  group.add(pavBase);

  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 9.5, 10), limestoneMat);
    col.position.set(Math.cos(a) * 11.2, 16.0, -18 + Math.sin(a) * 11.2);
    col.castShadow = true;
    group.add(col);
  }
  const pavRoof = new THREE.Mesh(new THREE.ConeGeometry(13.8, 5.2, 12), mats.terracottaRoof);
  pavRoof.position.set(0, 23.2, -18);
  pavRoof.castShadow = true;
  group.add(pavRoof);

  // Slowly Turning Engraved Golden Chalcolithic Sun-Disk Crown
  const sunDiskGroup = new THREE.Group();
  sunDiskGroup.position.set(0, 29.8, -18);
  const diskCore = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 0.55, 24), mats.orichalcumGold);
  diskCore.rotation.x = Math.PI * 0.5;
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.34, 10, 32), mats.orichalcumGold);
  const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(1.5, 0), haliteCrystalMat);
  sunDiskGroup.add(diskCore, outerRing, centerGem);
  group.add(sunDiskGroup);
  rotatingDisks.push(sunDiskGroup);
  buildingsMeta.push({ name: 'W08 Chalcolithic Sun-Disk Heritage Pavilion', x: 0, z: -18 });

  // ── 3. LUMINOUS HALITE SALT-CRYSTAL EVAPORATION BASINS & SPIRES (W11 UNDERGROUND MINE) ──
  const basinSpecs = [
    [-34, 12, 18, 12],
    [-32, -8, 16, 12],
    [34, 12, 18, 12],
    [32, -8, 16, 12],
  ];
  for (const [bx, bz, bw, bd] of basinSpecs) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.8, 1.4, bd + 1.8), limestoneMat);
    rim.position.set(bx, 4.0, bz);
    group.add(rim);
    const brine = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.4, bd), brineWaterMat);
    brine.position.set(bx, 4.65, bz);
    group.add(brine);
    // Faceted Rose-White Halite Crystal Clusters rising from basin corners
    for (let k = 0; k < 5; k += 1) {
      const h = 3.2 + rand() * 5.8;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.9 + rand() * 0.9, h, 6), haliteCrystalMat);
      spire.position.set(bx + (rand() - 0.5) * (bw * 0.72), 4.7 + h * 0.45, bz + (rand() - 0.5) * (bd * 0.72));
      spire.rotation.set((rand() - 0.5) * 0.25, rand() * Math.PI, (rand() - 0.5) * 0.25);
      spire.castShadow = true;
      group.add(spire);
    }
    buildingsMeta.push({ name: 'W11 Halite Salt Evaporation Terrace', x: bx, z: bz });
  }

  // Monumental Twin Crystal Pillars flanking the Heritage Approach
  for (const cx of [-20, 20]) {
    const mainSpire = new THREE.Mesh(new THREE.ConeGeometry(2.6, 17, 6), haliteCrystalMat);
    mainSpire.position.set(cx, 15.6, -2);
    mainSpire.castShadow = true;
    group.add(mainSpire);
  }

  // ── 4. BEEHIVE EARTHEN SALT-KILN DOMES & STEPPED INFINITE ACADEMY AMPHITHEATRE (W24) ──
  const kilnCoords = [
    [-22, 18], [-14, 22], [14, 22], [22, 18], [-26, -26], [26, -26],
  ];
  for (const [kx, kz] of kilnCoords) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.8, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.terracottaPlaster);
    dome.position.set(kx, 3.6, kz);
    dome.scale.set(1, 1.25, 1);
    dome.castShadow = true;
    group.add(dome);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 0.8), kilnGlowMat);
    mouth.position.set(kx, 4.4, kz + 3.4);
    group.add(mouth);
    buildingsMeta.push({ name: 'Prehistoric Salt-Boiling Kiln Dome', x: kx, z: kz });
  }

  // Stepped Balkan Limestone Amphitheatre (W24 Infinite Academy)
  for (let tier = 0; tier < 4; tier += 1) {
    const arc = new THREE.Mesh(
      new THREE.CylinderGeometry(16 + tier * 2.6, 16.8 + tier * 2.6, 1.2, 20, 1, false, Math.PI * 0.85, Math.PI * 1.3),
      limestoneMat
    );
    arc.position.set(0, 7.8 + tier * 1.15, -42);
    group.add(arc);
  }
  buildingsMeta.push({ name: 'W24 Infinite Academy Amphitheatre', x: 0, z: -42 });

  // ── 5. HIGHLAND AQUEDUCT MAG-EXPRESS VIADUCT & ANIMATED TRAIN (TR-03 / TR-04) ──
  const viaduct = new THREE.Mesh(new THREE.BoxGeometry(168, 1.6, 5.2), mats.ashlarStone);
  viaduct.position.set(0, 13.5, 50);
  viaduct.castShadow = true;
  group.add(viaduct);
  for (let px = -76; px <= 76; px += 19) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 14, 4.6), mats.ashlarStone);
    pier.position.set(px, 6.6, 50);
    group.add(pier);
  }

  const magTrain = new THREE.Group();
  for (let c = 0; c < 3; c += 1) {
    const car = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.4, 2.8), mats.orichalcumGold);
    car.position.set(c * 10.2 - 10.2, 15.6, 50);
    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.7, 2.95), kilnGlowMat);
    winStrip.position.set(c * 10.2 - 10.2, 15.9, 50);
    magTrain.add(car, winStrip);
  }
  group.add(magTrain);

  // ── 6. 28 INDEPENDENTLY WALKING ARTISANS, SCHOLARS & SALT-HARVESTERS ──
  const tunicColors = [0xb3553a, 0xd8c3a5, 0x6c4e38, 0x385e68, 0xc28a36, 0x7d3a3a];
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xdfb28f, roughness: 0.78 });
  for (let i = 0; i < 28; i += 1) {
    const c = new THREE.Group();
    const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.18, 8), new THREE.MeshStandardMaterial({ color: tunicColors[i % tunicColors.length], roughness: 0.85 }));
    tunic.position.y = 0.72;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), skinMat);
    head.position.y = 1.52;
    c.add(tunic, head);
    const onUpper = i < 12;
    const a = (i / 12) * Math.PI * 2;
    const baseX = onUpper ? Math.cos(a) * 20 : -34 + rand() * 68;
    const baseZ = onUpper ? -18 + Math.sin(a) * 20 : 6 + rand() * 24;
    const baseY = onUpper ? 7.5 : 3.35;
    c.position.set(baseX, baseY, baseZ);
    group.add(c);
    citizens.push({
      mesh: c,
      baseX,
      baseY,
      baseZ,
      ampX: 2.0 + rand() * 4.5,
      ampZ: 2.0 + rand() * 4.5,
      speed: 0.32 + rand() * 0.42,
      phase: rand() * Math.PI * 2,
    });
  }

  // Warm Kiln & Crystal Lighting
  const sanctuaryLight = new THREE.PointLight(0xffd29e, 4.5, 110, 1.2);
  sanctuaryLight.position.set(0, 24, -14);
  const saltGlowLight = new THREE.PointLight(0xffb8a8, 3.2, 85, 1.2);
  saltGlowLight.position.set(0, 11, 14);
  group.add(sanctuaryLight, saltGlowLight);

  function update(dt, t, timeOfDay) {
    const isNight = timeOfDay === 'NIGHT';
    const isSunset = timeOfDay === 'SUNSET';
    haliteCrystalMat.emissiveIntensity = isNight ? 1.05 : (isSunset ? 0.68 : 0.25);
    kilnGlowMat.emissiveIntensity = isNight ? 2.4 : (isSunset ? 1.8 : 1.0);
    sanctuaryLight.intensity = isNight ? 6.8 : (isSunset ? 4.8 : 2.2);
    saltGlowLight.intensity = isNight ? 5.2 : (isSunset ? 3.5 : 1.6);

    for (const d of rotatingDisks) {
      d.rotation.y += dt * 0.36;
    }
    magTrain.position.x = Math.sin(t * 0.32) * 56;
    for (const ci of citizens) {
      const nx = ci.baseX + Math.sin(t * ci.speed + ci.phase) * ci.ampX;
      const nz = ci.baseZ + Math.cos(t * ci.speed * 0.8 + ci.phase) * ci.ampZ;
      ci.mesh.rotation.y = Math.atan2(nx - ci.mesh.position.x, nz - ci.mesh.position.z);
      ci.mesh.position.x = nx;
      ci.mesh.position.z = nz;
      ci.mesh.position.y = ci.baseY + Math.abs(Math.sin(t * ci.speed * 5.8 + ci.phase)) * 0.08;
    }
  }

  return { group, buildingsMeta, citizensMeta: citizens, update };
}

/**
 * Walkable Eternal Heritage & Archive Sanctuary Interior (Solnitsata W01 / W08 / W11).
 */
export function buildSolnitsataSanctuaryInterior(THREE, mats) {
  const group = new THREE.Group();
  group.name = 'SOLNITSATA_HERITAGE_SANCTUARY_INTERIOR_V10';

  const stone = new THREE.MeshStandardMaterial({ color: 0xc9bca8, roughness: 0.82 });
  const halite = new THREE.MeshStandardMaterial({ color: 0xffe4dc, emissive: new THREE.Color(0xffaa90), emissiveIntensity: 0.9, roughness: 0.2 });

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 0.4, 24), stone);
  floor.position.set(0, -0.2, 0);
  group.add(floor);

  const wall = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 11.6, 9.5, 24, 1, true), stone);
  wall.position.set(0, 4.75, 0);
  wall.material.side = THREE.BackSide;
  group.add(wall);

  // Vaulted Stone Dome Cap + Golden Oculus Ring (closes upper sky void cleanly)
  const domeCapMat = new THREE.MeshStandardMaterial({ color: 0xb9aa96, roughness: 0.85, side: THREE.BackSide });
  const domeCap = new THREE.Mesh(new THREE.SphereGeometry(11.8, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), domeCapMat);
  domeCap.position.set(0, 9.3, 0);
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.24, 10, 32), mats.orichalcumGold);
  oculusRing.rotation.x = Math.PI * 0.5;
  oculusRing.position.set(0, 14.4, 0);
  group.add(domeCap, oculusRing);

  // Central Chalcolithic Sun-Disk Pedestal & Notarization Altar
  const altar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.7, 1.2, 12), mats.ashlarStone);
  altar.position.set(0, 0.6, -2.5);
  group.add(altar);

  const sunDisk = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.14, 10, 32), mats.orichalcumGold);
  sunDisk.position.set(0, 2.5, -2.5);
  group.add(sunDisk);

  // 6 Luminous Halite Crystal Wall Pillars
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const crys = new THREE.Mesh(new THREE.ConeGeometry(0.65, 5.2, 6), halite);
    crys.position.set(Math.cos(a) * 9.5, 2.6, Math.sin(a) * 9.5);
    group.add(crys);
  }

  // 3 Archive Scholar NPCs
  for (const [nx, nz, colHex] of [[-2.6, -6.5, 0x9e4b34], [0, -7.2, 0xc28a36], [2.6, -6.5, 0x385e68]]) {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.35, 10), new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.78 }));
    body.position.set(nx, 0.85, nz);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshStandardMaterial({ color: 0xdfb28f, roughness: 0.75 }));
    head.position.set(nx, 1.75, nz);
    group.add(body, head);
  }

  const amb = new THREE.AmbientLight(0xffe6d4, 1.1);
  const p1 = new THREE.PointLight(0xffb88c, 5.8, 28, 1.2);
  p1.position.set(0, 6.8, -2.5);
  const p2 = new THREE.PointLight(0xffd8a8, 3.5, 22, 1.2);
  p2.position.set(0, 4.2, 4.5);
  group.add(amb, p1, p2);

  return { group, sunDisk, aabbBounds: { minX: -9.2, maxX: 9.2, minZ: -9.2, maxZ: 9.2 } };
}
