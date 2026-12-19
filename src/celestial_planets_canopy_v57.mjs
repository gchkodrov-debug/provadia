/**
 * PROVADIA v57.0.0 — CP-01..CP-11 FLOATING CELESTIAL PLANETS + WP-01..WP-07 SEVEN WONDERS PLANETS
 * =================================================================================================
 * - 100% Operational 24/7 for every Citizen at $0.00 entry cost.
 * - 1/1 Sovereign Ownership / Patron Deeds settle strictly under Regime B (2 Sovereign Rails ONLY:
 *   Solana PROVADIA Coin 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump OR Chain 777111 DeedTransferGate 0xbdb97)
 *   behind FOUNDER_LIVE_CHECKOUT_GATE (signAllowed: false).
 * - WP-01..WP-07 mount a 240-frame Ancient <-> Modern Time-Shift Lever (#637 Free-Roam Casual Tourist mode open Frame 1).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mountLivingEnvironment3D, buildLivingEnvironmentHudCanvas } from './living_environment_mani_sacw_v57.mjs';
import { livingSynapseBus, mountSynapse3dLeyLines, verifyUniversalLivingDataCapsule } from './living_synapse_bus.mjs';
import { openCheckout4RailV49Modal } from '../js/provadia_checkout_4rail_v49.mjs';
import { shamirSplitGf256 } from './suites/web3-sovereign/index.mjs';

export const CELESTIAL_PLANETS_CANOPY = Object.freeze([
  { id: 'CP-01', slug: 'cp01_kryptara', name: 'CP-01 KRYPTARA', title: 'Sovereign Crystalline Fortress Planet', usdEquiv: 49500, tier: '1/1 Crown Celestial Deed', color: '#3ef2c6', targetNode: 'AM-03', machineDesc: 'AES-256-GCM Crystal Cold-Vault, M-of-N Shamir GF(256) Sharding & Solnik 1,420.4058 MHz Spire' },
  { id: 'CP-02', slug: 'cp02_mars', name: 'CP-02 MARS', title: 'Ares Terraform & Access-Mars 3D Surface', usdEquiv: 39500, tier: '1/1 Sovereign Planet Deed', color: '#e06338', targetNode: 'AM-05', machineDesc: '1,000-Agent Swarm Stress-Test Forge + NASA Apache-2.0 Walkable Mars Surface' },
  { id: 'CP-03', slug: 'cp03_mercury', name: 'CP-03 MERCURY', title: 'Hermes Solar Relay Sphere', usdEquiv: 14900, tier: '1/1 Sovereign Planet Deed', color: '#cbd5e1', targetNode: 'W3-13', machineDesc: 'High-Frequency Free-RPC & ULDC Shard Latency Router' },
  { id: 'CP-04', slug: 'cp04_venus', name: 'CP-04 VENUS', title: 'Aurelian Cloud Aerostat Forge', usdEquiv: 19500, tier: '1/1 Sovereign Planet Deed', color: '#f5c85b', targetNode: 'WA26', machineDesc: 'Procedural GLSL/PBR & MANI Atmosphere Shader Baker' },
  { id: 'CP-05', slug: 'cp05_jupiter', name: 'CP-05 JUPITER', title: 'Jovian Gravity Data-Lake Sphere', usdEquiv: 29500, tier: '1/1 Sovereign Planet Deed', color: '#f4a261', targetNode: 'SP-11', machineDesc: 'Cross-Island FTS5/BM25 Deep-Catalog Discovery Gravity Well' },
  { id: 'CP-06', slug: 'cp06_saturn', name: 'CP-06 SATURN', title: 'Chronos Ring-Ledger Citadel', usdEquiv: 34500, tier: '1/1 Sovereign Planet Deed', color: '#f6d878', targetNode: 'W21', machineDesc: 'Strictly Isolated Realm 1 Solana vs Realm 2 Chain 777111 Telemetry Rings' },
  { id: 'CP-07', slug: 'cp07_uranus', name: 'CP-07 URANUS', title: 'Cyan Axial Tilt Observatory', usdEquiv: 16500, tier: '1/1 Sovereign Planet Deed', color: '#67e8f9', targetNode: 'W15', machineDesc: '98-Degree Meridian Shift Handover Relay across 238 W15 AI Agents' },
  { id: 'CP-08', slug: 'cp08_neptune', name: 'CP-08 NEPTUNE', title: 'Deep Sapphire Cryo-Vault', usdEquiv: 16500, tier: '1/1 Sovereign Planet Deed', color: '#3b82f6', targetNode: 'CP-01', machineDesc: '<5 min Cold Disaster Snapshot SHA-256 Integrity Mirror' },
  { id: 'CP-09', slug: 'cp09_helios_crown', name: 'CP-09 HELIOS CROWN', title: 'Solar Dynamo Observatory', usdEquiv: 59000, tier: '1/1 Founder Reserve Inquiry Only', color: '#fbbf24', targetNode: 'CP-10', machineDesc: 'Client 30/60/120 FPS & $0.00 House Cloud-Burn Health Governor' },
  { id: 'CP-10', slug: 'cp10_live_observatory', name: 'CP-10 GRAND ASTROLABE', title: 'Eye of Eternity 6-Lens Live Space Observatory', usdEquiv: 44500, tier: '1/1 Sovereign Observatory Patron Deed', color: '#00e5ff', targetNode: 'CP-01', machineDesc: '6 Live $0.00 Space Telescope Lenses + 1,420.4058 MHz Passive SETI Receiver' },
  { id: 'CP-11', slug: 'cp11_bennu', name: 'CP-11 ASTEROID BENNU', title: 'OSIRIS-REx 5cm LiDAR Public-Domain World', usdEquiv: 24500, tier: '1/1 Sovereign Frontier Deed', color: '#94a3b8', targetNode: 'W01', machineDesc: 'NASA Public-Domain Walkable LiDAR Asteroid & Sample Spectrometry' },
]);

export const SEVEN_WONDERS_PLANETS = Object.freeze([
  { id: 'WP-01', name: 'WP-01 Planet Giza & Petra', ancient: '2560 BCE White Tura Great Pyramid + 24k Gold Capstone', modern: 'Rose-Red Siq & Treasury of Petra', usdEquiv: 29500 },
  { id: 'WP-02', name: 'WP-02 Planet Babylon & Agra', ancient: 'Waterfall Hanging Gardens & Glazed Ishtar Gate', modern: 'Ivory-Marble Taj Mahal Reflections', usdEquiv: 29500 },
  { id: 'WP-03', name: 'WP-03 Planet Rhodes & Rome', ancient: '33m Bronze Colossus of Rhodes Straddling Harbor', modern: 'Roman Colosseum Hypogeum Arena Lifts', usdEquiv: 29500 },
  { id: 'WP-04', name: 'WP-04 Planet Alexandria & Great Wall', ancient: '100m Pharos Lighthouse Parabolic Mirror', modern: 'Great Wall Copernicus Mountain Beacons', usdEquiv: 29500 },
  { id: 'WP-05', name: 'WP-05 Planet Ephesus & Yucatan', ancient: '127-Column Marble Temple of Artemis', modern: 'Chichen Itza Equinox Serpent Shadow', usdEquiv: 29500 },
  { id: 'WP-06', name: 'WP-06 Planet Olympia & Andes', ancient: '12m Gold-and-Ivory Statue of Zeus at Olympia', modern: 'Machu Picchu Intihuatana Cloud Sanctuary', usdEquiv: 29500 },
  { id: 'WP-07', name: 'WP-07 Planet Halicarnassus & Rio', ancient: 'Monumental Marble Mausoleum at Halicarnassus', modern: 'Corcovado Peak & Guanabara Bay', usdEquiv: 29500 },
]);

export function mountPlanetWorldScene(planetId = 'CP-01') {
  const qs = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const activeWonderId = qs?.get('wonder') || 'WP-01';
  const spec = planetId.startsWith('WP-')
    ? { ...SEVEN_WONDERS_PLANETS.find((w) => w.id === activeWonderId) || SEVEN_WONDERS_PLANETS[0], color: '#f5c85b', targetNode: 'W01', tier: '1/1 Regime B Archaeological Patron Deed', machineDesc: '240-Frame Ancient <-> Modern Time-Shift Lever (#637 Free-Roam Casual Tourist Ready)' }
    : (CELESTIAL_PLANETS_CANOPY.find((p) => p.id === planetId || p.slug === planetId) || CELESTIAL_PLANETS_CANOPY[0]);

  const canvas = document.getElementById('planetCanvas');
  if (!canvas) return null;

  let env = null;
  let synapse = null;
  let coreGroup = null;
  try {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040a18');
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(22, 16, 30);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.target.set(0, 6, 0);

    env = mountLivingEnvironment3D(THREE, scene, { mobile: window.innerWidth <= 768, auroraIntensity: 0.5, waterLevel: -7.5 });
    coreGroup = new THREE.Group();

    const sphereMat = new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.28, metalness: 0.45, emissive: spec.color, emissiveIntensity: 0.18 });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(7.2, 42, 42), sphereMat);
    sphere.position.y = 7.5;
    coreGroup.add(sphere);

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, roughness: 0.22, metalness: 0.88 });
    if (spec.id === 'CP-01') {
      // Emerald hexagonal crystalline spires (Model Plate 03 — clean-room KRYPTARA fortress)
      const spireMat = new THREE.MeshPhysicalMaterial({ color: 0x3ef2c6, emissive: 0x0b6b54, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.2, transmission: 0.45 });
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const h = 4.5 + (i % 4) * 2.1;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.15, h, 6), spireMat);
        spire.position.set(Math.cos(ang) * 7.2, 8.5 + (i % 3) * 1.4, Math.sin(ang) * 7.2);
        spire.lookAt(Math.cos(ang) * 18, 12, Math.sin(ang) * 18);
        spire.rotateX(Math.PI / 2);
        coreGroup.add(spire);
      }
    } else if (spec.id === 'CP-06') {
      for (let r = 0; r < 2; r++) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(9.8 + r * 3.1, 12.2 + r * 3.1, 48), r === 0 ? goldMat : new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide }));
        ring.position.y = 7.5;
        ring.rotation.x = Math.PI / 2.4;
        coreGroup.add(ring);
      }
    } else {
      const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.28, 12, 64), goldMat);
      orbitRing.position.y = 7.5;
      orbitRing.rotation.x = Math.PI / 2.5;
      coreGroup.add(orbitRing);
    }

    scene.add(coreGroup);
    synapse = mountSynapse3dLeyLines(THREE, scene, [
      { from: [0, 7.5, 0], to: [-28, -5, -38], color: 0xf5c85b },
      { from: [0, 7.5, 0], to: [28, -5, -38], color: 0x00e5ff },
    ]);

    let prev = performance.now();
    function tick(ts) {
      const dt = Math.min(0.05, (ts - prev) / 1000);
      prev = ts;
      env?.step(ts * 0.001);
      synapse?.step(dt);
      if (coreGroup) coreGroup.rotation.y += dt * 0.16;
      controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  } catch {
    buildLivingEnvironmentHudCanvas(canvas, { title: spec.name, accent: spec.color });
  }

  const outEl = document.getElementById('planetActionOut');
  const runBtn = document.getElementById('btnPlanetAction');
  const buyBtn = document.getElementById('btnPlanetDeedCheckout');
  const shiftSlider = document.getElementById('wonderTimeShiftSlider');
  const shiftLabel = document.getElementById('wonderTimeShiftLabel');

  if (shiftSlider && shiftLabel && spec.ancient) {
    shiftSlider.addEventListener('input', () => {
      const f = Number(shiftSlider.value || 1);
      shiftLabel.textContent = f <= 120
        ? `FRAME ${String(f).padStart(3, '0')}/240 • ANCIENT: ${spec.ancient}`
        : `FRAME ${String(f).padStart(3, '0')}/240 • MODERN: ${spec.modern}`;
    });
  }

  if (runBtn) {
    runBtn.addEventListener('click', async () => {
      let payload = { planetId: spec.id, operational24x7: true, cloudBurnUsd: 0 };
      if (spec.id === 'CP-01') {
        const shards = shamirSplitGf256('PROVADIA_KRYPTARA_VAULT_KEY_V57', 3, 5);
        payload = { ...payload, shamirThreshold: '3-of-5 (GF256 0x11d)', shardsCount: shards.length, cords: [{ cordId: 'KH-01', spin: 'S', bits: '1011001', base10Value: 89 }] };
      } else if (spec.id === 'CP-06') {
        payload = { ...payload, realm1SolanaMint: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump', realm2Chain777111: '0xbdb97', isolated: true };
      }
      const emitted = await livingSynapseBus.emitCapsule({
        capsuleType: 'PlanetaryTreatment',
        sourceNode: spec.id,
        targetNode: spec.targetNode || 'AM-03',
        typedPayload: payload,
      });
      const ver = await verifyUniversalLivingDataCapsule(emitted.capsule);
      if (outEl) outEl.textContent = JSON.stringify({ capsuleId: emitted.capsule.capsuleId, route: `${spec.id} -> ${spec.targetNode}`, sha256: emitted.capsule.sha256Digest, verified: ver.valid, payload }, null, 2);
    });
  }

  if (buyBtn) {
    buyBtn.addEventListener('click', () => {
      // Strictly Regime B (city_real_estate): Zero Stripe/PayPal, 2 Sovereign Rails ONLY
      openCheckout4RailV49Modal({
        id: spec.id,
        title: `${spec.name} (${spec.tier})`,
        itemCategory: 'planetary_sovereign_deed',
        usdPrice: spec.usdEquiv,
      });
    });
  }

  return { spec, livingSynapseBus };
}
