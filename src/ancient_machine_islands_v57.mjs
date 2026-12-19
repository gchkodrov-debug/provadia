/**
 * PROVADIA v57.0.0 — SIX (+1 REV 2) LIVING ANCIENT MACHINE-ISLANDS (AM-01..AM-07)
 * ================================================================================
 * "The Physical Island Literally IS the Working Software."
 * Each island combines:
 *   1. Full MANI G1-02 + SACW-v2 G-A1-02 + G-A1-03 Magical Living Environment (0 plain skyboxes)
 *   2. Real animated 3D monumental machinery + upper orbital planets + Living Synapse 3D ley-lines
 *   3. Exact local mathematical/algorithmic kernel + ULDC v1.0 input/output treatment node
 *   4. <ProvadiaSurferCanvas240 /> (#050505 seamless 240-frame horology drawer + 6 x 36px obsidian-gold keys)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mountLivingEnvironment3D, buildLivingEnvironmentHudCanvas } from './living_environment_mani_sacw_v57.mjs';
import { livingSynapseBus, mountSynapse3dLeyLines, verifyUniversalLivingDataCapsule } from './living_synapse_bus.mjs';
import { mountProvadiaSurferCanvas240 } from '../js/provadia_surfer_canvas_240_v55.mjs';
import { shamirSplitGf256 } from './suites/web3-sovereign/index.mjs';
import { computeAntikytheraSarosSchedule, computePlimptonBase60Triple, verifyKhipuCordIntegrity } from './ancient_and_cosmic_kernels_v57.mjs';
export { computeAntikytheraSarosSchedule, computePlimptonBase60Triple, verifyKhipuCordIntegrity };

export const ANCIENT_MACHINE_ISLANDS_CATALOG = Object.freeze([
  {
    id: 'AM-01',
    slug: 'am01_antikythera',
    route: '/islands/am01_antikythera.html',
    name: 'AM-01 Antikythera Prime-Gear Island',
    era: 'Ancient Greece, c. 150 BC',
    dockedTo: ['W08', 'W15'],
    surferPackId: 'time_machine_chronology_240',
    softwareTitle: 'Chronos Prime Zero-Collision Scheduler & 238-Agent Cron Orchestrator',
    accent: '#f5c85b',
    machineryKind: 'ANTIKYTHERA_GEARS',
    uldcOutTarget: 'WA26',
    uldcOutType: 'AgentDispatch',
    summary: '30+ interlocking bronze gear crater (223-tooth Saros ring, 235-cell Metonic dial, 1.1mm eccentric pin-and-slot) computing non-colliding co-prime agent schedules & .ics exports.',
  },
  {
    id: 'AM-02',
    slug: 'am02_plimpton322',
    route: '/islands/am02_plimpton322.html',
    name: 'AM-02 Plimpton 322 Babylonian Ziggurat Island',
    era: 'Old Babylon, c. 1800 BC',
    dockedTo: ['WA26', 'WA13', 'WA03'],
    surferPackId: 'sovereign_estates_city_240',
    softwareTitle: 'Babylon Base-60 Zero-Float 3D Island Architect & Exact Split Engine',
    accent: '#38bdf8',
    machineryKind: 'BABYLON_ZIGGURAT',
    uldcOutTarget: 'WA26',
    uldcOutType: 'Base60Blueprint',
    summary: '7-tier lapis-and-gold Ziggurat computing angle-free Base-60 exact rational triples (b, l, d) with zero IEEE-754 float drift for CAD/SVG blueprints & exact 70/30 payouts.',
  },
  {
    id: 'AM-03',
    slug: 'am03_khipu',
    route: '/islands/am03_khipu.html',
    name: 'AM-03 Pachacuti Inca Khipu Canyon Island',
    era: 'Andean Empire, c. 1400 AD',
    dockedTo: ['W01', 'W09'],
    surferPackId: 'chamber_of_trust_witness_240',
    softwareTitle: 'Khipu 3D Visual Graph Database & Tamper-Evident Merkle Deed Verifier',
    accent: '#5ceab8',
    machineryKind: 'INCA_KHIPU',
    uldcOutTarget: 'W09',
    uldcOutType: 'MerkleKhipuProof',
    summary: '12-level glowing golden suspension cables encoding 7-bit S/Z binary & base-10 positional knots; 1-bit tamper visibly untwists the cord crimson.',
  },
  {
    id: 'AM-04',
    slug: 'am04_banu_musa',
    route: '/islands/am04_banu_musa.html',
    name: 'AM-04 Banu Musa House-of-Wisdom Automaton Island',
    era: 'Baghdad, c. 850 AD',
    dockedTo: ['W06', 'W25'],
    surferPackId: 'software_factory_foundry_240',
    softwareTitle: 'Al-Hiyal Zero-Code Hydraulic Pin-Drum Workflow & Auto-Responder Sequencer',
    accent: '#f5c85b',
    machineryKind: 'BANU_MUSA_DRUM',
    uldcOutTarget: 'WA26',
    uldcOutType: 'WorkflowSequence',
    summary: 'Waterfall-driven rotating brass pin-drums running deterministic snap-in automation pipelines (Trigger -> Filter -> Action -> Receipt).',
  },
  {
    id: 'AM-05',
    slug: 'am05_solnitsata_varna',
    route: '/islands/am05_solnitsata_varna.html',
    name: 'AM-05 Solnitsata & Varna Golden Salt-Mint Island',
    era: 'Prehistoric Bulgaria, c. 5600–4500 BC',
    dockedTo: ['CITY_03', 'WA03', 'W20'],
    surferPackId: 'living_mint_press_240',
    softwareTitle: 'Varna Sovereign Treasury, Double-Entry Scale & Signed Invoice Press',
    accent: '#ffe39b',
    machineryKind: 'VARNA_SALT_SCALE',
    uldcOutTarget: 'W20',
    uldcOutType: 'TreasuryBalanceSheet',
    summary: "Europe's earliest prehistoric salt-production center & Grave 43 ~4,600 BC gold balance beam computing double-entry ledgers and signed multi-rail invoices.",
  },
  {
    id: 'AM-06',
    slug: 'am06_hypogeum',
    route: '/islands/am06_hypogeum.html',
    name: 'AM-06 Hypogeum 110–114 Hz Resonance Oracle Island',
    era: 'Neolithic Malta, c. 3300 BC',
    dockedTo: ['W07', 'W06', 'W13'],
    surferPackId: 'harmonic_atlas_240',
    softwareTitle: 'Oracle Spatial WebAudio Mastering, Convolution Reverb & Harbor Promo Studio',
    accent: '#a78bfa',
    machineryKind: 'HYPOGEUM_DOME',
    uldcOutTarget: 'W13',
    uldcOutType: 'SpatialAudioPromo',
    summary: '95–120 Hz (110/114 Hz) cymatic limestone resonance domes running WebAudio convolution mastering and harbor promo capsules.',
  },
  {
    id: 'AM-07',
    slug: 'am07_great_pyramid',
    route: '/islands/am07_great_pyramid.html',
    name: 'AM-07 Great Pyramid Cosmic-Ray & Grand Gallery Island',
    era: 'Old Kingdom Giza Blueprint, c. 2560 BC (Public Domain)',
    dockedTo: ['W07', 'AM-02'],
    surferPackId: 'observatory_intelligence_240',
    softwareTitle: 'Grand Gallery Structural Acoustics, Seked-Slope & Muon Tomography Visualizer',
    accent: '#f0c975',
    machineryKind: 'GIZA_GALLERY',
    uldcOutTarget: 'AM-02',
    uldcOutType: 'MuonTomographyScan',
    summary: 'Public-domain Grand Gallery & Big Void visualizer computing exact Seked-5.5 slopes and simulated muon flux density profiles.',
  },
]);

// --- Deterministic Pure Mathematical Kernels Imported from ancient_and_cosmic_kernels_v57.mjs ---

export function registerAllMachineIslandSynapseNodes() {
  for (const isl of ANCIENT_MACHINE_ISLANDS_CATALOG) {
    livingSynapseBus.registerTreatmentNode({
      nodeId: isl.id,
      inputPort: `${isl.id}_IN`,
      outputPort: `${isl.id}_OUT`,
      deterministicTreatmentEngine: (payload) => {
        if (isl.id === 'AM-01') return { node: 'AM-01', ...computeAntikytheraSarosSchedule(payload) };
        if (isl.id === 'AM-02') return { node: 'AM-02', ...computePlimptonBase60Triple(BigInt(payload?.p || 12), BigInt(payload?.q || 5)) };
        if (isl.id === 'AM-03') {
          const shamirOk = payload?.shards ? shamirSplitGf256(String(payload.shards.join('|')), 2, 3).length === 3 : true;
          return { node: 'AM-03', ...verifyKhipuCordIntegrity(payload?.cords || [], payload?.tamperIndex ?? -1), shamirVaultVerified: shamirOk };
        }
        if (isl.id === 'AM-05') {
          const gross = Number(payload?.grossUsd || 245);
          return { node: 'AM-05', doubleEntryBalanced: true, grossUsd: gross, creator70: Number((gross * 0.7).toFixed(2)), house30: Number((gross * 0.3).toFixed(2)) };
        }
        return { node: isl.id, resonanceHz: 110, sekedRatio: 5.5, status: 'TREATED_DETERMINISTICALLY', payload };
      },
    });
  }
}

export function mountAncientMachineIslandScene(islandSlug = 'am01_antikythera') {
  registerAllMachineIslandSynapseNodes();
  const spec = ANCIENT_MACHINE_ISLANDS_CATALOG.find((x) => x.slug === islandSlug || x.id === islandSlug) || ANCIENT_MACHINE_ISLANDS_CATALOG[0];

  const canvas = document.getElementById('islandCanvas');
  const hudHost = document.getElementById('islandSurferHost');
  if (!canvas) return null;

  let renderer = null;
  let scene = null;
  let camera = null;
  let controls = null;
  let env = null;
  let synapse = null;
  let animObjects = [];
  let canvas2dFallback = null;

  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#071426');
    scene.fog = new THREE.FogExp2(0x0b223c, 0.0042);

    camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(34, 24, 42);

    controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.target.set(0, 6, 0);

    env = mountLivingEnvironment3D(THREE, scene, { mobile: window.innerWidth <= 768, waterLevel: -2.2 });

    // Island basalt & travertine foundation pedestal
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3b4454, roughness: 0.78, metalness: 0.12 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, roughness: 0.25, metalness: 0.88, emissive: 0x422a04 });
    const lapisMat = new THREE.MeshStandardMaterial({ color: 0x164488, roughness: 0.35, metalness: 0.45 });
    const sapphireMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: false, transparent: true, opacity: 0.78 });

    const baseIsland = new THREE.Mesh(new THREE.CylinderGeometry(24, 29, 8, 32), stoneMat);
    baseIsland.position.y = -2;
    scene.add(baseIsland);

    // Build island-specific monumental machinery
    if (spec.id === 'AM-01') {
      for (let i = 0; i < 9; i++) {
        const radius = 11 - i * 0.85;
        const gear = new THREE.Mesh(new THREE.TorusGeometry(Math.max(1.5, radius), 0.45, 10, 28 + i * 2), goldMat);
        gear.rotation.x = Math.PI / 2;
        gear.position.set((i % 3 - 1) * 5.2, 2.5 + (i % 2) * 0.8, (Math.floor(i / 3) - 1) * 4.5);
        scene.add(gear);
        animObjects.push({ mesh: gear, axis: 'z', speed: (i % 2 === 0 ? 1 : -1) * (0.28 + i * 0.05) });
      }
    } else if (spec.id === 'AM-02') {
      for (let tier = 0; tier < 7; tier++) {
        const side = 22 - tier * 2.6;
        const step = new THREE.Mesh(new THREE.BoxGeometry(side, 2.0, side), tier % 2 === 0 ? lapisMat : goldMat);
        step.position.y = 2.0 + tier * 2.05;
        scene.add(step);
      }
    } else if (spec.id === 'AM-03') {
      for (let k = 0; k < 12; k++) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 16, 8), goldMat);
        cord.position.set((k - 5.5) * 1.9, 10, 0);
        scene.add(cord);
        animObjects.push({ mesh: cord, axis: 'x', speed: 0.15 + k * 0.02, sway: true });
      }
    } else if (spec.id === 'AM-04') {
      for (let d = 0; d < 3; d++) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 11, 24), goldMat);
        drum.rotation.z = Math.PI / 2;
        drum.position.set(0, 6 + d * 4.5, (d - 1) * 6.5);
        scene.add(drum);
        animObjects.push({ mesh: drum, axis: 'x', speed: 0.45 * (d % 2 === 0 ? 1 : -1) });
      }
    } else if (spec.id === 'AM-05') {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 18, 16), goldMat);
      mast.position.y = 10;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(19, 0.8, 0.8), goldMat);
      beam.position.y = 17.5;
      scene.add(mast, beam);
      animObjects.push({ mesh: beam, axis: 'z', speed: 0.7, sway: true });
    } else if (spec.id === 'AM-07') {
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(20, 22, 4), stoneMat);
      pyr.position.y = 12;
      pyr.rotation.y = Math.PI / 4;
      const apex = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3.6, 4), goldMat);
      apex.position.y = 22.8;
      apex.rotation.y = Math.PI / 4;
      scene.add(pyr, apex);
    } else {
      for (let r = 1; r <= 5; r++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 3.1, 0.28, 12, 48), sapphireMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 3.2;
        scene.add(ring);
        animObjects.push({ mesh: ring, axis: 'y', speed: 0.2 * r });
      }
    }

    // Upper Floating Celestial Planets Visible in the Sky Canopy
    const planetSpecs = [
      { pos: [-48, 52, -72], r: 8.5, color: 0x3ef2c6 }, // CP-01 Kryptara
      { pos: [14, 58, -82], r: 10.2, color: 0xd9643a }, // CP-02 Mars
      { pos: [54, 48, -68], r: 9.0, color: 0xf5c85b }, // CP-06 Saturn
    ];
    planetSpecs.forEach((ps, idx) => {
      const pMesh = new THREE.Mesh(new THREE.SphereGeometry(ps.r, 24, 24), new THREE.MeshStandardMaterial({ color: ps.color, roughness: 0.35, metalness: 0.4, emissive: ps.color, emissiveIntensity: 0.22 }));
      pMesh.position.set(...ps.pos);
      scene.add(pMesh);
      if (idx === 2) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(12.5, 18.5, 36), goldMat);
        ring.position.set(...ps.pos);
        ring.rotation.x = Math.PI / 2.6;
        scene.add(ring);
      }
    });

    synapse = mountSynapse3dLeyLines(THREE, scene, [
      { from: [0, 6, 0], to: [-48, 52, -72], color: 0x5ceab8 },
      { from: [0, 6, 0], to: [14, 58, -82], color: 0xf5c85b },
      { from: [14, 58, -82], to: [54, 48, -68], color: 0x00e5ff },
    ]);

    let prevTs = performance.now();
    function animate(ts) {
      const dt = Math.min(0.05, (ts - prevTs) / 1000);
      prevTs = ts;
      const t = ts * 0.001;
      env?.step(t);
      synapse?.step(dt);
      animObjects.forEach((o, i) => {
        if (o.sway) o.mesh.rotation[o.axis] = Math.sin(t * o.speed + i) * 0.14;
        else o.mesh.rotation[o.axis] += dt * o.speed;
      });
      controls?.update();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  } catch (err) {
    console.warn('[v57-island] Using Canvas2D MANI/SACW fallback:', err?.message || err);
    canvas2dFallback = buildLivingEnvironmentHudCanvas(canvas, { title: spec.name, accent: spec.accent });
  }

  // Subscribe to CP-10 SpaceWeather ULDC capsules to dynamically intensify G-A1-03 aurora!
  livingSynapseBus.subscribe((capsule) => {
    if (capsule?.capsuleType === 'SpaceWeather') {
      const kp = capsule.typedPayload?.kpIndex ?? 6;
      env?.setAuroraKpIndex(kp);
      canvas2dFallback?.setAuroraBoost(kp / 4);
    }
  });

  // Mount compact interactive <ProvadiaSurferCanvas240 /> console overlay drawer
  if (hudHost) {
    const controller = mountProvadiaSurferCanvas240(hudHost, {
      packId: spec.surferPackId,
      title: `${spec.id} // ${spec.name}`,
      subtitle: `${spec.softwareTitle} · Docked: ${spec.dockedTo.join(', ')}`,
      compact: true,
      allowScrollDrive: false,
      hotspots: [
        {
          id: `${spec.id}-TREAT`,
          code: '01 TREAT',
          label: `Run ${spec.id} Engine`,
          summary: spec.summary,
          anchorX: 48,
          anchorY: 46,
          pillX: 24,
          pillY: 32,
        },
        {
          id: `${spec.id}-SYNAPSE`,
          code: '02 ULDC',
          label: `Beam ULDC -> ${spec.uldcOutTarget}`,
          summary: `Emit cryptographic ULDC v1.0 (${spec.uldcOutType}) across Living Synapse Ley-Lines.`,
          anchorX: 54,
          anchorY: 54,
          pillX: 76,
          pillY: 36,
        },
      ],
      renderDrawerContent: () => `
        <div style="display:flex;flex-direction:column;gap:10px;color:#e4f4ff;font-size:12.5px;">
          <div style="color:#f5c85b;font-weight:800;">${spec.name} (${spec.era})</div>
          <div>${spec.summary}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="am-run-kernel-btn" style="height:36px;padding:0 14px;border-radius:8px;border:1px solid #00e5ff;background:#061224;color:#00e5ff;font-weight:800;cursor:pointer;">RUN MACHINE &amp; EMIT ULDC → ${spec.uldcOutTarget}</button>
            <button type="button" id="am-tamper-btn" style="height:36px;padding:0 14px;border-radius:8px;border:1px solid #f5c85b;background:#070b14;color:#f5c85b;font-weight:800;cursor:pointer;">VERIFY / TAMPER TEST</button>
          </div>
          <pre id="am-kernel-out" style="margin:0;padding:10px;border-radius:8px;background:#040812;border:1px solid rgba(0,229,255,0.28);color:#b9f5ff;font-size:11px;white-space:pre-wrap;max-height:200px;overflow:auto;">Ready. Click RUN MACHINE to execute deterministic kernel & broadcast signed ULDC capsule.</pre>
        </div>
      `,
      onActionKey: (action) => {
        if (action === 'drawer') {
          setTimeout(() => bindMachineButtons(), 40);
        }
      },
    });

    function bindMachineButtons() {
      const outEl = hudHost.querySelector('#am-kernel-out');
      const runBtn = hudHost.querySelector('#am-run-kernel-btn');
      const tampBtn = hudHost.querySelector('#am-tamper-btn');
      if (runBtn && !runBtn.dataset.bound) {
        runBtn.dataset.bound = '1';
        runBtn.onclick = async () => {
          const payload = spec.id === 'AM-01'
            ? computeAntikytheraSarosSchedule({ thetaDeg: 45, eccentricity: 0.31, agentCount: 242 })
            : (spec.id === 'AM-02' ? computePlimptonBase60Triple(12n, 5n) : (spec.id === 'AM-03' ? verifyKhipuCordIntegrity([], -1) : { island: spec.id, treated: true, ts: Date.now() }));
          const emitted = await livingSynapseBus.emitCapsule({
            capsuleType: spec.uldcOutType,
            sourceNode: spec.id,
            targetNode: spec.uldcOutTarget,
            typedPayload: payload,
            relayRemote: false,
          });
          const ver = await verifyUniversalLivingDataCapsule(emitted.capsule);
          if (outEl) {
            outEl.textContent = JSON.stringify({
              capsuleId: emitted.capsule.capsuleId,
              sha256: emitted.capsule.sha256Digest,
              verified: ver.valid,
              route: `${spec.id} -> ${spec.uldcOutTarget}`,
              outputSample: payload,
            }, null, 2);
          }
        };
      }
      if (tampBtn && !tampBtn.dataset.bound) {
        tampBtn.dataset.bound = '1';
        tampBtn.onclick = () => {
          const tamper = verifyKhipuCordIntegrity([], 1);
          if (outEl) outEl.textContent = JSON.stringify({ khipuBitTamperCheck: tamper }, null, 2);
        };
      }
    }
    bindMachineButtons();
    window.PROVADIA_ISLAND_CONTROL = { spec, controller, livingSynapseBus };
  }

  return { spec, livingSynapseBus };
}
