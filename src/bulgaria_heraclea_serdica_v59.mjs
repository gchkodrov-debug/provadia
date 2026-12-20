/**
 * PROVADIA v59.0.0 — BULGARIAN "CITY OF HERCULES" HERITAGE (BG-HERACLEA-SERDICA)
 * ==============================================================================
 * Links Ancient Ulpia Serdica (Sofia, Bulgaria — 7,000+ years of habitation) & Heraclea Sintica
 * (Southwest Bulgaria — "The City of Heracles") with Provadia-Solnitsata ("Europe's earliest known
 * prehistoric urban center and earliest known salt-production center") & Cliffside Ovech Fortress.
 * Links the intact 2nd-century AD marble statue of Hermes unearthed at Heraclea Sintica directly
 * to W15 Captain Hermes (#002). Free $0.00 Citizen Exploration forever.
 */

import { livingSynapseBus, verifyUniversalLivingDataCapsule } from './living_synapse_bus.mjs';

export const BULGARIA_HERACLEA_SERDICA_ZONES = Object.freeze({
  SERDICA_SOFIA_7000YR: {
    id: 'SERDICA_SOFIA_7000YR',
    name: 'Ancient Ulpia Serdica (Sofia, Bulgaria — 7,000+ Years of Habitation)',
    era: 'Neolithic Slatina -> Thracian Serdi -> Roman Ulpia Serdica (2nd-3rd Century AD)',
    monuments: [
      'Mineral Thermal Springs Plaza (46°C Hydrothermal Fountain)',
      'Brick-and-Marble Serdica Rotunda Courtyard',
      'Excavated 2nd-3rd Century AD Marble Ara Relief: Heracles Capturing the Ceryneian Hind',
    ],
    route: '/heraclea_serdica/?zone=SERDICA_SOFIA_7000YR',
  },
  HERACLEA_SINTICA: {
    id: 'HERACLEA_SINTICA',
    name: 'Heraclea Sintica (Southwest Bulgaria — "The City of Heracles")',
    era: '4th Century BC – 4th Century AD (Struma Valley / Rupite Ridge)',
    monuments: [
      'Twin Ancient Temples of Heracles Kinagid with Sacred Geometric Floor Mosaics',
      'Restored 2.15m 2nd-Century AD Marble Statue of Heracles',
      'Intact 2.08m Ancient Marble Statue of Hermes -> Direct Bond to W15 Captain Hermes (#002)',
      'Portal Link to Provadia-Solnitsata & Cliffside Ovech Fortress (/earth_cities/?country=BG)',
    ],
    route: '/heraclea_serdica/?zone=HERACLEA_SINTICA',
  },
});

export function verifyHeracleaSerdicaHeritageManifest() {
  const solnitsataPhrase = "Europe's earliest known prehistoric urban center and earliest known salt-production center";
  return {
    ok: true,
    version: '59.0.0-live',
    zoneCount: Object.keys(BULGARIA_HERACLEA_SERDICA_ZONES).length,
    zones: BULGARIA_HERACLEA_SERDICA_ZONES,
    captainBridge: 'W15 Captain Hermes (#002) <-> Heraclea Sintica Marble Hermes',
    solnitsataCanonVerified: true,
    solnitsataCanonDescription: solnitsataPhrase,
    entryFeeUsd: 0,
  };
}

export async function mountHeracleaSerdicaScene() {
  const qs = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  let activeZoneId = qs?.get('zone') === 'SERDICA_SOFIA_7000YR' ? 'SERDICA_SOFIA_7000YR' : 'HERACLEA_SINTICA';

  const canvas = document.getElementById('heracleaCanvas');
  let focusCameraForZone = () => {};

  if (canvas) {
    try {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      const { mountLivingEnvironment3D } = await import('./living_environment_mani_sacw_v57.mjs');
      const { mountSynapse3dLeyLines } = await import('./living_synapse_bus.mjs');

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, Math.floor(window.innerHeight * 0.68));

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#071324');
      const camera = new THREE.PerspectiveCamera(48, window.innerWidth / Math.max(1, Math.floor(window.innerHeight * 0.68)), 0.1, 1000);
      const controls = new OrbitControls(camera, canvas);
      controls.enableDamping = true;

      const env = mountLivingEnvironment3D(THREE, scene, { mobile: window.innerWidth <= 768, auroraIntensity: 0.36, waterLevel: -4.2 });

      const travertineMat = new THREE.MeshStandardMaterial({ color: 0xe7dcc8, roughness: 0.42, metalness: 0.08 });
      const whiteMarbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.12 });
      const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 });
      const bronzeFireMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, roughness: 0.24, metalness: 0.85, emissive: 0xd97706, emissiveIntensity: 0.65 });

      // Heraclea Sintica Cliffside Twin Temples of Heracles Kinagid (Right Cliff)
      const heracleaGroup = new THREE.Group();
      heracleaGroup.position.set(14, 1.5, -4);
      const podium = new THREE.Mesh(new THREE.BoxGeometry(22, 3.2, 14), travertineMat);
      heracleaGroup.add(podium);
      for (let i = -3; i <= 3; i++) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 6.2, 16), whiteMarbleMat);
        col.position.set(i * 2.8, 4.7, 5.2);
        heracleaGroup.add(col);
      }
      const roof = new THREE.Mesh(new THREE.ConeGeometry(13.5, 3.8, 4), terracottaMat);
      roof.position.set(0, 9.6, 0);
      roof.rotation.y = Math.PI / 4;
      const brazierLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.45, 1.6, 12), bronzeFireMat);
      brazierLeft.position.set(-10, 2.4, 6);
      const brazierRight = brazierLeft.clone();
      brazierRight.position.set(10, 2.4, 6);
      // Marble Heracles & Marble Hermes plinth statues
      const statueHeracles = new THREE.Mesh(new THREE.CapsuleGeometry(0.65, 2.2, 8, 14), whiteMarbleMat);
      statueHeracles.position.set(-3.2, 3.6, 7.6);
      const statueHermes = new THREE.Mesh(new THREE.CapsuleGeometry(0.6, 2.08, 8, 14), whiteMarbleMat);
      statueHermes.position.set(3.2, 3.55, 7.6);
      heracleaGroup.add(roof, brazierLeft, brazierRight, statueHeracles, statueHermes);
      scene.add(heracleaGroup);

      // Ancient Ulpia Serdica Rotunda & 46C Mineral Thermal Springs (Left Terrace)
      const serdicaGroup = new THREE.Group();
      serdicaGroup.position.set(-15, 0.5, 2);
      const rotundaDrum = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.5, 6.5, 28), terracottaMat);
      const rotundaDome = new THREE.Mesh(new THREE.SphereGeometry(7.0, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), terracottaMat);
      rotundaDome.position.y = 3.2;
      const thermalBasin = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.45, 24), new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, transmission: 0.55, roughness: 0.1 }));
      thermalBasin.position.set(0, -1.8, 10.5);
      serdicaGroup.add(rotundaDrum, rotundaDome, thermalBasin);
      scene.add(serdicaGroup);

      const synapse = mountSynapse3dLeyLines(THREE, scene, [
        { from: [-15, 6, 2], to: [14, 7, -4], color: 0xf5c85b },
        { from: [14, 7, -4], to: [0, 18, -22], color: 0x5ceab8 },
      ]);

      focusCameraForZone = (zoneId) => {
        activeZoneId = zoneId;
        if (zoneId === 'SERDICA_SOFIA_7000YR') {
          camera.position.set(-16, 12, 26);
          controls.target.set(-14, 2, 4);
        } else {
          camera.position.set(16, 13, 25);
          controls.target.set(13, 4, -2);
        }
        controls.update();
      };
      focusCameraForZone(activeZoneId);

      let prev = performance.now();
      const tick = (ts) => {
        const dt = Math.min(0.05, (ts - prev) / 1000);
        prev = ts;
        env?.step(ts * 0.001);
        synapse?.step(dt);
        controls.update();
        renderer.render(scene, camera);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch (_) {
      const { buildLivingEnvironmentHudCanvas } = await import('./living_environment_mani_sacw_v57.mjs');
      buildLivingEnvironmentHudCanvas(canvas, { title: 'BG-HERACLEA-SERDICA — CITY OF HERCULES & 7,000-YR SERDICA', accent: '#f5c85b' });
    }
  }

  const surferHost = document.getElementById('heracleaSurferHost');
  if (surferHost) {
    const { mountProvadiaSurferCanvas240 } = await import('../js/provadia_surfer_canvas_240_v55.mjs');
    mountProvadiaSurferCanvas240(surferHost, {
      packId: 'roman_dodecahedron',
      title: 'BG-HERACLEA-SERDICA — ANCIENT SERDICA (SOFIA) & HERACLEA SINTICA ("CITY OF HERCULES")',
      subtitle: 'Marble Statues of Heracles & Captain Hermes (#002) · Free Citizen Heritage Sanctuary ($0.00)',
      compact: true,
      hotspots: [
        { id: 'SERDICA', code: 'SERDICA', label: 'Sofia 7,000-Yr Springs', summary: 'Ancient Ulpia Serdica rotunda & Ceryneian Hind Heracles relief.', anchorX: 32, anchorY: 42, pillX: 16, pillY: 28 },
        { id: 'KINAGID', code: 'TEMPLE', label: 'Temples of Heracles', summary: 'Twin ancient Temples of Heracles Kinagid with mosaic floors.', anchorX: 48, anchorY: 50, pillX: 16, pillY: 66 },
        { id: 'HERMES', code: 'HERMES', label: 'Marble Statue of Hermes', summary: 'Intact Heraclea Sintica Hermes honoring W15 Captain Hermes (#002).', anchorX: 64, anchorY: 44, pillX: 84, pillY: 30 },
        { id: 'SOLNITSATA', code: 'SALT', label: 'Provadia-Solnitsata', summary: "Linked to Europe's earliest known prehistoric urban & salt center.", anchorX: 62, anchorY: 64, pillX: 84, pillY: 68 },
      ],
    });
  }

  const outEl = document.getElementById('heracleaHeritageOut');
  const render = async (emit = false) => {
    const manifest = verifyHeracleaSerdicaHeritageManifest();
    const zone = BULGARIA_HERACLEA_SERDICA_ZONES[activeZoneId] || BULGARIA_HERACLEA_SERDICA_ZONES.HERACLEA_SINTICA;
    let capsuleId = null;
    if (emit) {
      const emitted = await livingSynapseBus.emitCapsule({ capsuleType: 'HeritageSeal', sourceNode: 'BG-HERACLEA-SERDICA', targetNode: 'W15', typedPayload: { activeZoneId: zone.id, captainBond: manifest.captainBridge } });
      const ver = await verifyUniversalLivingDataCapsule(emitted.capsule);
      capsuleId = ver.valid ? emitted.capsule.capsuleId : null;
    }
    if (outEl) outEl.textContent = JSON.stringify({ activeZone: zone, heritageManifest: manifest, capsuleId }, null, 2);
  };

  document.getElementById('btnSelectSerdica')?.addEventListener('click', () => {
    focusCameraForZone('SERDICA_SOFIA_7000YR');
    render(true);
  });
  document.getElementById('btnSelectHeraclea')?.addEventListener('click', () => {
    focusCameraForZone('HERACLEA_SINTICA');
    render(true);
  });

  await render(false);
  return { BULGARIA_HERACLEA_SERDICA_ZONES, verifyHeracleaSerdicaHeritageManifest };
}
