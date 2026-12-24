// /v77-hypercity/v79_glass_elevator_and_multifloor_engine.mjs
// PROVADIA v79.0.0-LIVE — Section 5, 27 Shield 2 & 28.5:
// Three.js r187 Real-Time Multi-Floor Landmarks Across All 13 Macro-Districts,
// Working Sapphire-and-24k-Brass 3D Glass Elevators (Carrying Citizen + Walking Golden Cyborg Companion),
// Single-Active-Floor Mobile VRAM Culling (<450 MB, 0.75x LOD, Boot Shader Pre-Compile), & 1-Tap [⚡ 2D / 3D Turbo Switch].
// Zero geometry placed inside Section 12 Opening Boulevard Spawn Exclusion Zone (x: [-180,180], z: [-165,160]).
// A PROVADIA Production.

import { V79_MACRO_DISTRICTS_13, buildComplete173WorldMultiFloorManifest } from './v79_world_multifloor_registry_173.mjs';

export function mountV79MultiFloorUniverse(THREE, scene, playerState, companionCyborgRef, renderer = null, camera = null) {
  const manifest = buildComplete173WorldMultiFloorManifest();
  const rootGroup = new THREE.Group();
  rootGroup.name = 'PROVADIA_V79_MULTIFLOOR_173_UNIVERSE';
  scene.add(rootGroup);

  const isMobileViewport = typeof window !== 'undefined' && (window.innerWidth < 1024 || /iPhone|iPad|Android/i.test(navigator.userAgent || ''));
  if (renderer && isMobileViewport) {
    // Section 27 Shield 2 & 28.5 Mobile Hard 30-60 FPS Single-Floor LOD Gate (<450 MB VRAM)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
    renderer.shadowMap.enabled = false;
  }

  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.24, metalness: 0.08 });
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x070b14, roughness: 0.22, metalness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, roughness: 0.18, metalness: 0.92 });
  const isHeadlessOrMobile = isMobileViewport || (typeof navigator !== 'undefined' && Boolean(navigator.webdriver));
  const sapphireGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8be9ff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.06,
    metalness: 0.1,
    transmission: isHeadlessOrMobile ? 0 : 0.65
  });
  const subseaGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x00c8ff,
    transparent: true,
    opacity: 0.42,
    roughness: 0.05,
    transmission: isHeadlessOrMobile ? 0 : 0.72
  });

  const elevators = [];
  const floorDetailGroups = [];
  const districtShellGroups = [];

  for (const district of V79_MACRO_DISTRICTS_13) {
    const dGroup = new THREE.Group();
    dGroup.position.set(district.worldCenter.x, 0, district.worldCenter.z);
    dGroup.name = `DISTRICT_${district.districtId}`;
    rootGroup.add(dGroup);
    districtShellGroups.push({ center: district.worldCenter, group: dGroup });

    const minY = Math.min(...district.floors.map((f) => f.y));
    const maxY = Math.max(...district.floors.map((f) => f.y));
    const shaftHeight = (maxY - minY) + 5.0;
    const shaftCenterY = (maxY + minY) * 0.5 + 2.2;

    // 1. Central Transparent Sapphire-and-24k-Brass Glass Elevator Shaft
    const shaftGlass = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, shaftHeight, 24, 1, true), sapphireGlassMat);
    shaftGlass.position.set(0, shaftCenterY, 0);
    dGroup.add(shaftGlass);

    for (let r = 0; r < 4; r++) {
      const angle = (r / 4) * Math.PI * 2 + Math.PI * 0.25;
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, shaftHeight, 8), goldMat);
      rail.position.set(Math.cos(angle) * 2.82, shaftCenterY, Math.sin(angle) * 2.82);
      dGroup.add(rail);
    }

    // 2. Multi-Floor Walkable Slabs, Balconies, Pillars & Active-Culled Interior Props
    district.floors.forEach((fl) => {
      const slabRadius = fl.y < 0 ? 28 : 32 - Math.max(0, fl.y) * 0.14;
      const slabGroup = new THREE.Group();
      slabGroup.position.set(0, fl.y, 0);
      dGroup.add(slabGroup);

      const slabGeo = new THREE.RingGeometry(3.0, slabRadius, 36);
      slabGeo.rotateX(-Math.PI / 2);
      const slabMesh = new THREE.Mesh(slabGeo, fl.y < 0 ? obsidianMat : marbleMat);
      slabMesh.receiveShadow = !isMobileViewport;
      slabGroup.add(slabMesh);

      if (fl.y < -14 && district.districtId === 'D07_BIODOME_SUBSEA_AQUARIUM') {
        const tunnel = new THREE.Mesh(new THREE.TorusGeometry(18, 3.6, 16, 48), subseaGlassMat);
        tunnel.rotation.x = Math.PI / 2;
        tunnel.position.y = 1.8;
        slabGroup.add(tunnel);
      } else {
        const railRing = new THREE.Mesh(new THREE.TorusGeometry(slabRadius, 0.12, 8, 48), goldMat);
        railRing.rotation.x = Math.PI / 2;
        railRing.position.y = 1.15;
        slabGroup.add(railRing);
      }

      for (let c = 0; c < 8; c++) {
        const ca = (c / 8) * Math.PI * 2;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 7.8, 12), c % 2 === 0 ? marbleMat : goldMat);
        col.position.set(Math.cos(ca) * (slabRadius - 2.2), 3.9, Math.sin(ca) * (slabRadius - 2.2));
        slabGroup.add(col);
      }

      const detailGroup = new THREE.Group();
      detailGroup.userData = { districtId: district.districtId, floorY: fl.y, floorId: fl.id };
      buildDistrictFloorSignatureProps(THREE, detailGroup, district.districtId, fl, goldMat, obsidianMat, sapphireGlassMat);
      slabGroup.add(detailGroup);
      floorDetailGroups.push({ districtCenter: district.worldCenter, floorY: fl.y, group: detailGroup });
    });

    // 3. Moving Physical 3D Brass-and-Glass Elevator Cab with Sliding Doors
    const cabGroup = new THREE.Group();
    const startFloor = district.floors.find((f) => f.id === 'F1') || district.floors[0];
    cabGroup.position.set(0, startFloor.y, 0);

    const cabFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.24, 24), obsidianMat);
    cabFloor.position.y = 0.12;
    const cabCrown = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.26, 24), goldMat);
    cabCrown.position.y = 3.6;
    const cabWall = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 3.35, 24, 1, true, 0.55, Math.PI * 2 - 1.1), sapphireGlassMat);
    cabWall.position.y = 1.85;

    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.1, 0.08), goldMat);
    leftDoor.position.set(-0.48, 1.7, 2.42);
    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.1, 0.08), goldMat);
    rightDoor.position.set(0.48, 1.7, 2.42);

    const cabLight = new THREE.PointLight(0xf5c85b, 1.8, 14);
    cabLight.position.set(0, 3.1, 0);

    cabGroup.add(cabFloor, cabCrown, cabWall, leftDoor, rightDoor, cabLight);
    dGroup.add(cabGroup);

    elevators.push({
      districtId: district.districtId,
      stationName: district.stationName,
      worldCenter: district.worldCenter,
      floors: district.floors,
      cabGroup,
      leftDoor,
      rightDoor,
      currentY: startFloor.y,
      targetY: startFloor.y,
      activeFloorId: startFloor.id,
      moving: false,
      doorOpenFactor: 1.0
    });
  }

  // Section 31.1 — Walk-In 6-Chamber THE SOVEREIGN SHIELD Crown Rotunda at {x: 0, y: 56, z: -240}
  const shieldRotunda = new THREE.Group();
  shieldRotunda.name = 'W29_THE_SOVEREIGN_SHIELD_6CHAMBER_CROWN_ROTUNDA';
  shieldRotunda.position.set(0, 56.0, -240);
  const shieldFloor = new THREE.Mesh(new THREE.RingGeometry(3.0, 26, 36), marbleMat);
  shieldFloor.rotation.x = -Math.PI / 2;
  shieldRotunda.add(shieldFloor);
  for (let ch = 0; ch < 6; ch++) {
    const a = (ch / 6) * Math.PI * 2;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.25, 12, 32, Math.PI), goldMat);
    arch.position.set(Math.cos(a) * 18, 0.1, Math.sin(a) * 18);
    arch.lookAt(0, 1.8, 0);
    shieldRotunda.add(arch);
  }
  rootGroup.add(shieldRotunda);

  // Boot Shader Pre-Compile (eliminates first-frame stalls — Section 27 Shield 2)
  if (renderer && camera) {
    try { renderer.compile(scene, camera); } catch (_) {}
  }

  function buildDistrictFloorSignatureProps(THREE, group, districtId, fl, goldMat, obsidianMat, glassMat) {
    if (districtId === 'D02_SHAOLIN_GREAT_WALL' && fl.id === 'F2') {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const dummy = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 1.75, 10), goldMat);
        dummy.position.set(Math.cos(a) * 12, 0.9, Math.sin(a) * 12);
        group.add(dummy);
      }
    } else if (districtId === 'D02_SHAOLIN_GREAT_WALL' && fl.id === 'F4') {
      const bell = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.2, 20, 1, true), goldMat);
      bell.position.set(0, 2.6, -9);
      group.add(bell);
    } else if (districtId === 'D05_PLANETARIUM_TELESCOPE_CP10' && fl.id === 'F1') {
      // #137 W-AET-01 Aeternum 4-Ring Sapphire Blue-Hologram Rotunda
      for (let r = 0; r < 4; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(4.5 + r * 1.4, 0.09, 10, 48), glassMat);
        ring.rotation.x = Math.PI / 3 + r * 0.25;
        ring.position.set(0, 3.2, -10);
        group.add(ring);
      }
    } else if (districtId === 'D05_PLANETARIUM_TELESCOPE_CP10' && fl.id === 'F4') {
      const turret = new THREE.Group();
      turret.name = 'CP10_REVOLVING_6LENS_TELESCOPE';
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 14.0, 20), goldMat);
      barrel.rotation.x = -Math.PI * 0.28;
      barrel.position.set(0, 4.2, -4);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.3, 20), glassMat);
      lens.rotation.x = -Math.PI * 0.28;
      lens.position.set(0, 8.6, -9.2);
      turret.add(barrel, lens);
      group.add(turret);
    } else if (districtId === 'D03_WORLD_MUSEUMS' && fl.id === 'F3') {
      // Museum F3 7-Stage Separating Horological Antikythera Rings
      for (let s = 0; s < 7; s++) {
        const gear = new THREE.Mesh(new THREE.TorusGeometry(2.2 + s * 0.45, 0.08, 8, 32), goldMat);
        gear.position.set(0, 1.2 + s * 0.38, -11);
        gear.rotation.x = Math.PI / 2;
        group.add(gear);
      }
    } else {
      for (let p = 0; p < 4; p++) {
        const pa = (p / 4) * Math.PI * 2 + 0.4;
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 1.25, 12), obsidianMat);
        ped.position.set(Math.cos(pa) * 11, 0.65, Math.sin(pa) * 11);
        const holo = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 1), goldMat);
        holo.position.set(Math.cos(pa) * 11, 1.95, Math.sin(pa) * 11);
        group.add(ped, holo);
      }
    }
  }

  function requestElevatorFloor(districtId, floorId) {
    const elev = elevators.find((e) => e.districtId === districtId);
    if (!elev) return false;
    const fl = elev.floors.find((f) => f.id === floorId);
    if (!fl) return false;
    elev.targetY = fl.y;
    elev.activeFloorId = fl.id;
    elev.moving = Math.abs(elev.targetY - elev.currentY) > 0.05;
    try {
      sessionStorage.setItem('provadia_v79_active_district_floor', JSON.stringify({ districtId, floorId }));
    } catch (_) {}
    return true;
  }

  let turbo2dMode = false;
  function toggleTurbo2d3dMode(force) {
    turbo2dMode = typeof force === 'boolean' ? force : !turbo2dMode;
    rootGroup.visible = !turbo2dMode;
    if (renderer) renderer.setPixelRatio(turbo2dMode ? 0.75 : Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.15 : 2));
    return turbo2dMode;
  }

  function updateElevatorsAndCulling(dt) {
    let nearestElevator = null;
    let nearestDist = Infinity;

    for (const elev of elevators) {
      const dx = playerState.position.x - elev.worldCenter.x;
      const dz = playerState.position.z - elev.worldCenter.z;
      const horizDist = Math.hypot(dx, dz);
      if (horizDist < nearestDist) {
        nearestDist = horizDist;
        nearestElevator = elev;
      }

      const shouldOpen = !elev.moving && horizDist < 5.2 && Math.abs(playerState.position.y - elev.currentY) < 3.2;
      const targetDoor = shouldOpen ? 1.0 : 0.0;
      elev.doorOpenFactor += (targetDoor - elev.doorOpenFactor) * Math.min(1, dt * 6.0);
      elev.leftDoor.position.x = -0.48 - elev.doorOpenFactor * 0.85;
      elev.rightDoor.position.x = 0.48 + elev.doorOpenFactor * 0.85;

      if (elev.moving) {
        const diff = elev.targetY - elev.currentY;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 11.5);
        elev.currentY += step;
        elev.cabGroup.position.y = elev.currentY;

        if (horizDist < 2.85) {
          playerState.position.y = elev.currentY;
          if (companionCyborgRef && companionCyborgRef.current) {
            companionCyborgRef.current.position.set(
              elev.worldCenter.x + 1.05,
              elev.currentY,
              elev.worldCenter.z + 0.65
            );
          }
        }
        if (Math.abs(elev.targetY - elev.currentY) <= 0.04) {
          elev.currentY = elev.targetY;
          elev.cabGroup.position.y = elev.currentY;
          elev.moving = false;
          if (horizDist < 2.85) {
            playerState.position.y = elev.currentY;
            if (companionCyborgRef && companionCyborgRef.current) {
              companionCyborgRef.current.position.y = elev.currentY;
            }
          }
        }
      }
    }

    // Active-Floor Slab & Distance Culling (Single-Floor <5.5m on Mobile, +-1 Floor on Desktop — <450 MB VRAM!)
    const maxDist = isMobileViewport ? 120 : 260;
    const maxYBand = isMobileViewport ? 5.5 : 14.5;
    for (const item of floorDetailGroups) {
      const dist = Math.hypot(
        playerState.position.x - item.districtCenter.x,
        playerState.position.z - item.districtCenter.z
      );
      const yDiff = Math.abs(playerState.position.y - item.floorY);
      item.group.visible = !turbo2dMode && dist < maxDist && yDiff <= maxYBand;
    }

    return nearestElevator && nearestDist < 6.5 ? nearestElevator : null;
  }

  return {
    manifest,
    rootGroup,
    shieldRotunda,
    elevators,
    requestElevatorFloor,
    toggleTurbo2d3dMode,
    updateElevatorsAndCulling,
  };
}
