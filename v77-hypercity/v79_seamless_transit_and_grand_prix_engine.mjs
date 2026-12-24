// /v77-hypercity/v79_seamless_transit_and_grand_prix_engine.mjs
// PROVADIA v79.0.0-LIVE — Section 6 & Section 12:
// Physical Floor-2 (+10m) 420 km/h 13-Station Glass Maglev Sky-Train (Routed Cleanly Around Spawn Boulevard!),
// GP-01 31-Degree Banked Coastal & -9m Underwater Glass-Tunnel Drivable Electric Hypercars,
// and Minimized Collapsed-by-Default Top-Right 3D Elevator & Maglev Pill (0px HUD overlap).
// A PROVADIA Production.

import { V79_MACRO_DISTRICTS_13 } from './v79_world_multifloor_registry_173.mjs';

export function mountV79MaglevAndGrandPrix(THREE, scene, playerState, elevatorApi) {
  // Order the 13 stations around the outer perimeter loop so the Catmull-Rom track NEVER crosses x:[-180,180], z:[-165,160]!
  const orderedPerimeterIds = [
    'D01_METROPOLIS',
    'D13_BLOCKCHAIN_WALL_STREET',
    'D02_SHAOLIN_GREAT_WALL',
    'D03_WORLD_MUSEUMS',
    'D04_SYMPHONY_CINEMA_THEATER',
    'D05_PLANETARIUM_TELESCOPE_CP10',
    'D06_GRAND_PRIX_3D_STADIUM',
    'D07_BIODOME_SUBSEA_AQUARIUM',
    'D08_CASTLES_BULGARIA_HERITAGE',
    'D09_ARCHIPELAGO_MACHINE_ISLANDS',
    'D10_ENTERPRISE_EMBASSY_ROW',
    'D11_177_COUNTRY_3D_EARTH',
    'D12_MULTIVERSE_39_RPG_REALMS',
  ];
  const orderedStations = orderedPerimeterIds
    .map((id) => V79_MACRO_DISTRICTS_13.find((d) => d.districtId === id))
    .filter(Boolean);

  const stationPoints = orderedStations.map(
    (d) => new THREE.Vector3(d.worldCenter.x, 10.0, d.worldCenter.z - 26)
  );
  const maglevCurve = new THREE.CatmullRomCurve3(stationPoints, true, 'catmullrom', 0.35);

  const trackGeo = new THREE.TubeGeometry(maglevCurve, 340, 0.55, 8, true);
  const trackMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.88, roughness: 0.2 });
  const trackMesh = new THREE.Mesh(trackGeo, trackMat);
  trackMesh.name = 'PROVADIA_420KMH_MAGLEV_PERIMETER_VIADUCT';
  scene.add(trackMesh);

  const trainGroup = new THREE.Group();
  trainGroup.name = 'PROVADIA_420KMH_GLASS_MAGLEV';
  const hull = new THREE.Mesh(
    new THREE.CapsuleGeometry(1.75, 11.0, 12, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.45, roughness: 0.08, metalness: 0.2 })
  );
  hull.rotation.x = Math.PI / 2;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 14.2), trackMat);
  trim.position.y = -1.2;
  trainGroup.add(hull, trim);
  scene.add(trainGroup);

  const maglevState = { t: 0, speedT: 0.018, aboard: false, targetStationId: null, stationsVisitedCount: 0 };

  // 2. GP-01 31-Degree Banked Coastal Grand Prix Circuit & Drivable Original Hypercars
  const gpDistrict = V79_MACRO_DISTRICTS_13.find((d) => d.districtId === 'D06_GRAND_PRIX_3D_STADIUM') || V79_MACRO_DISTRICTS_13[5];
  const gpCenter = gpDistrict.worldCenter;
  const raceWaypoints = [];
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const rx = 165 * Math.cos(a);
    const rz = 98 * Math.sin(a) + 145;
    const ry = Math.sin(a) < -0.55 ? -9.0 : 0.2;
    raceWaypoints.push(new THREE.Vector3(gpCenter.x + rx, ry, gpCenter.z + rz));
  }
  const gpTrackCurve = new THREE.CatmullRomCurve3(raceWaypoints, true);
  const roadGeo = new THREE.TubeGeometry(gpTrackCurve, 240, 5.2, 12, true);
  roadGeo.scale(1, 0.16, 1);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x161b26, roughness: 0.38, metalness: 0.3 });
  scene.add(new THREE.Mesh(roadGeo, roadMat));

  const hypercars = [];
  for (let c = 0; c < 4; c++) {
    const car = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 0.68, 4.55),
      new THREE.MeshStandardMaterial({ color: c === 0 ? 0xf5c85b : 0x0a101d, metalness: 0.9, roughness: 0.14 })
    );
    body.position.y = 0.52;
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.48, 2.1),
      new THREE.MeshPhysicalMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.55, roughness: 0.05 })
    );
    canopy.position.set(0, 0.96, -0.15);
    car.add(body, canopy);
    scene.add(car);
    hypercars.push({ mesh: car, t: c * 0.04, speedKmh: c === 0 ? 0 : 265 + c * 15, playerDriving: false, autopilot: false, subseaVisited: false });
  }

  function boardMaglevToDistrict(stationIndexOrId) {
    const dest = typeof stationIndexOrId === 'string'
      ? V79_MACRO_DISTRICTS_13.find((d) => d.districtId === stationIndexOrId)
      : V79_MACRO_DISTRICTS_13[Number(stationIndexOrId)];
    if (!dest) return false;
    maglevState.aboard = true;
    maglevState.targetStationId = dest.districtId;
    maglevState.stationsVisitedCount += 1;
    return true;
  }

  function toggleDriveHypercar(autopilot = false) {
    const heroCar = hypercars[0];
    heroCar.playerDriving = !heroCar.playerDriving;
    heroCar.autopilot = autopilot;
    if (heroCar.playerDriving && heroCar.speedKmh < 80) heroCar.speedKmh = 260;
    return heroCar.playerDriving;
  }

  function updateTransitAndRacing(dt, inputKeys = {}) {
    maglevState.t = (maglevState.t + dt * (maglevState.aboard ? 0.085 : maglevState.speedT)) % 1.0;
    const pos = maglevCurve.getPointAt(maglevState.t);
    const look = maglevCurve.getPointAt((maglevState.t + 0.008) % 1.0);
    trainGroup.position.copy(pos);
    trainGroup.lookAt(look);

    if (maglevState.aboard) {
      playerState.position.set(pos.x, pos.y + 0.6, pos.z);
      if (maglevState.targetStationId) {
        const dest = V79_MACRO_DISTRICTS_13.find((d) => d.districtId === maglevState.targetStationId);
        if (dest) {
          const stationPos = new THREE.Vector3(dest.worldCenter.x, 10.0, dest.worldCenter.z - 26);
          if (pos.distanceTo(stationPos) < 24.0) {
            maglevState.aboard = false;
            maglevState.targetStationId = null;
            playerState.position.set(dest.worldCenter.x, 10.0, dest.worldCenter.z - 16);
          }
        }
      }
    }

    hypercars.forEach((hc, idx) => {
      if (idx === 0 && hc.playerDriving && !hc.autopilot) {
        if (inputKeys.KeyW || inputKeys.ArrowUp || inputKeys.w) hc.speedKmh = Math.min(345, hc.speedKmh + dt * 115);
        else if (inputKeys.KeyS || inputKeys.ArrowDown || inputKeys.s) hc.speedKmh = Math.max(0, hc.speedKmh - dt * 160);
        else hc.speedKmh = Math.max(180, hc.speedKmh - dt * 18);
      }
      if (hc.speedKmh > 0.1 || idx > 0 || hc.autopilot) {
        const effectiveSpeed = hc.autopilot ? 320 : hc.speedKmh;
        hc.t = (hc.t + (effectiveSpeed / 3600) * dt * 0.52) % 1.0;
      }
      const p = gpTrackCurve.getPointAt(hc.t);
      const tangent = gpTrackCurve.getTangentAt(hc.t);
      hc.mesh.position.copy(p);
      hc.mesh.lookAt(p.clone().add(tangent));
      const turnCurve = Math.abs(tangent.x);
      hc.mesh.rotation.z = (1.0 - turnCurve) * 0.541; // 31-degree banking (0.541 rad)
      if (p.y < -6.0) hc.subseaVisited = true;
      if (idx === 0 && hc.playerDriving) {
        playerState.position.set(p.x, p.y + 1.35, p.z);
      }
    });
  }

  mountV79ElevatorAndTransitHUD(elevatorApi, boardMaglevToDistrict, toggleDriveHypercar, playerState);

  return { maglevState, hypercars, boardMaglevToDistrict, toggleDriveHypercar, updateTransitAndRacing };
}

function mountV79ElevatorAndTransitHUD(elevatorApi, boardMaglevToDistrict, toggleDriveHypercar, playerState) {
  if (typeof document === 'undefined' || document.getElementById('v79-elevator-transit-hud')) return;

  // Dedicated Top-Right Non-Overlapping V79 Pill Dock (tucked cleanly beneath .topbar at top: 66px; right: 14px)
  let dock = document.getElementById('v79-topright-pill-dock');
  if (!dock) {
    dock = document.createElement('div');
    dock.id = 'v79-topright-pill-dock';
    dock.style.cssText = 'position:fixed;right:14px;top:66px;z-index:35;display:flex;flex-direction:column;align-items:flex-end;gap:6px;max-width:min(312px,calc(100vw - 28px));pointer-events:none;';
    document.body.appendChild(dock);
  }

  const panel = document.createElement('div');
  panel.id = 'v79-elevator-transit-hud';
  panel.style.cssText = 'pointer-events:auto;width:100%;background:rgba(7,11,20,0.92);border:1px solid rgba(245,200,91,0.58);border-radius:12px;padding:7px 11px;color:#f6f1e7;font:11.5px/1.4 system-ui,sans-serif;backdrop-filter:blur(16px);box-shadow:0 10px 28px rgba(0,0,0,0.68);';
  panel.innerHTML = `
    <div id="v79-elev-pill-toggle" style="display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer;">
      <strong style="color:#f5c85b;letter-spacing:0.05em;font-size:11px;">🛗 ELEVATOR &amp; 173 WORLDS MAGLEV [▾]</strong>
      <span style="color:#00e5ff;font-size:10px;font-weight:700;">FREE $0</span>
    </div>
    <div id="v79-elev-drawer-body" style="display:none;margin-top:8px;">
      <select id="v79-district-select" style="width:100%;background:#0d1424;color:#f5c85b;border:1px solid rgba(245,200,91,0.4);border-radius:6px;padding:5px;margin-bottom:7px;font-size:11px;"></select>
      <div id="v79-floor-buttons" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:7px;"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <button id="v79-ride-maglev-btn" type="button" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:6px;padding:6px;font-weight:700;cursor:pointer;font-size:10.5px;">RIDE MAGLEV (F2)</button>
        <button id="v79-drive-gp01-btn" type="button" style="background:#0d1b2e;color:#00e5ff;border:1px solid #00e5ff;border-radius:6px;padding:6px;font-weight:700;cursor:pointer;font-size:10.5px;">DRIVE GP-01 CAR</button>
      </div>
    </div>
  `;
  dock.appendChild(panel);

  const bodyEl = panel.querySelector('#v79-elev-drawer-body');
  panel.querySelector('#v79-elev-pill-toggle').onclick = () => {
    bodyEl.style.display = bodyEl.style.display === 'none' ? 'block' : 'none';
  };

  const sel = panel.querySelector('#v79-district-select');
  const floorGrid = panel.querySelector('#v79-floor-buttons');
  V79_MACRO_DISTRICTS_13.forEach((d, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = d.stationName;
    sel.appendChild(opt);
  });

  function renderFloorsForDistrict(idx) {
    const d = V79_MACRO_DISTRICTS_13[idx] || V79_MACRO_DISTRICTS_13[0];
    floorGrid.innerHTML = '';
    d.floors.forEach((fl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = `${fl.id} (${fl.y >= 0 ? '+' : ''}${fl.y}m)`;
      btn.title = fl.label;
      btn.style.cssText = 'background:#11192b;color:#f6f1e7;border:1px solid rgba(245,200,91,0.38);border-radius:6px;padding:5px 4px;font-size:10.5px;cursor:pointer;';
      btn.onclick = () => {
        playerState.position.x = d.worldCenter.x;
        playerState.position.z = d.worldCenter.z + 0.8;
        elevatorApi.requestElevatorFloor(d.districtId, fl.id);
      };
      floorGrid.appendChild(btn);
    });
  }

  sel.onchange = () => renderFloorsForDistrict(Number(sel.value));
  renderFloorsForDistrict(0);

  panel.querySelector('#v79-ride-maglev-btn').onclick = () => boardMaglevToDistrict(Number(sel.value));
  panel.querySelector('#v79-drive-gp01-btn').onclick = () => {
    sel.value = '5';
    renderFloorsForDistrict(5);
    toggleDriveHypercar(true);
  };
}
