import {
  makeBox,
  makeCylinder,
  makeAnnulus,
  makeGear,
  makeSphere,
  makeTorus,
  makePhotometricReliefDisc,
  transformMesh,
  mergeByMaterial,
} from './geom_ops.mjs';

/**
 * Original EVOLUTION 3D Mechanical Geometry Generator for all 31 PROVADIA Coin Layers.
 * Builds 29 distinct dossier-faithful world instruments (Layers 1–29),
 * Layer 30 (The Black Keel), and Layer 31 (The PROVADIA Face from file 105),
 * each with unique edge silhouette, Broken Stair gold landing, mating face, and moving subparts.
 * ZERO repeated blank discs. ZERO empty nodes.
 */

export function createCoinMaterials(glb, { baseColorPng, normalPng, mrPng }) {
  const tBase = glb.addPngTexture(baseColorPng, 'coin_105_base_color');
  const tNorm = glb.addPngTexture(normalPng, 'coin_105_normal');
  const tMR = glb.addPngTexture(mrPng, 'coin_105_metallic_roughness');

  return {
    face105: glb.addMaterial('mat_face_105_observed', {
      baseColorFactor: [1.0, 1.0, 1.0, 1.0],
      metallicFactor: 0.88,
      roughnessFactor: 0.42,
      baseColorTexture: tBase,
      normalTexture: tNorm,
      normalScale: 1.35,
      metallicRoughnessTexture: tMR,
    }),
    agedGold: glb.addMaterial('mat_aged_gold', {
      baseColorFactor: [0.86, 0.68, 0.30, 1.0],
      metallicFactor: 0.92,
      roughnessFactor: 0.30,
    }),
    weatheredGold: glb.addMaterial('mat_weathered_gold', {
      baseColorFactor: [0.72, 0.56, 0.25, 1.0],
      metallicFactor: 0.86,
      roughnessFactor: 0.40,
    }),
    darkBronze: glb.addMaterial('mat_dark_bronze', {
      baseColorFactor: [0.28, 0.21, 0.14, 1.0],
      metallicFactor: 0.82,
      roughnessFactor: 0.46,
    }),
    patinaBronze: glb.addMaterial('mat_patina_bronze', {
      baseColorFactor: [0.38, 0.29, 0.19, 1.0],
      metallicFactor: 0.78,
      roughnessFactor: 0.50,
    }),
    obsidianStone: glb.addMaterial('mat_obsidian_stone', {
      baseColorFactor: [0.09, 0.10, 0.13, 1.0],
      metallicFactor: 0.38,
      roughnessFactor: 0.58,
    }),
    blackKeel: glb.addMaterial('mat_black_keel_hull', {
      baseColorFactor: [0.06, 0.08, 0.11, 1.0],
      metallicFactor: 0.78,
      roughnessFactor: 0.28,
    }),
    silverAlloy: glb.addMaterial('mat_silver_alloy', {
      baseColorFactor: [0.76, 0.80, 0.84, 1.0],
      metallicFactor: 0.94,
      roughnessFactor: 0.24,
    }),
    smokedGlass: glb.addMaterial('mat_smoked_glass', {
      baseColorFactor: [0.16, 0.28, 0.36, 0.82],
      metallicFactor: 0.15,
      roughnessFactor: 0.12,
      alphaMode: 'BLEND',
    }),
    cyanCore: glb.addMaterial('mat_electric_cyan_glow', {
      baseColorFactor: [0.12, 0.86, 1.0, 1.0],
      metallicFactor: 0.35,
      roughnessFactor: 0.22,
      emissiveFactor: [0.08, 0.78, 0.96],
    }),
    amberGlow: glb.addMaterial('mat_molten_gold_glow', {
      baseColorFactor: [1.0, 0.78, 0.26, 1.0],
      metallicFactor: 0.6,
      roughnessFactor: 0.25,
      emissiveFactor: [0.75, 0.48, 0.08],
    }),
  };
}

/**
 * Shared structural chassis + Broken Stair gold landing + mating underside collar.
 * Every layer gets a distinct radius modulation, cutout sector, and rim detail so
 * no two layers share the same silhouette.
 */
function buildBaseChassis(layerSpec, mats, R = 1.0, T = 0.014) {
  const idx = layerSpec.index;
  const parts = [];
  const stairAngle = 0.55;

  // Mating inner hub collar (exposes real nesting surface when opened)
  parts.push(makeAnnulus(0.11, 0.20, T * 1.15, 20, mats.darkBronze));
  parts.push(makeAnnulus(0.085, 0.11, T * 1.35, 16, mats.cyanCore));

  // Cutout outer ring customized per layer so each instrument breaks the front (+Z) edge cleanly
  const notchSweep = 0.36 + (idx % 5) * 0.12;
  const arcStart = Math.PI * 0.5 + notchSweep * 0.5;
  const arcSweep = Math.PI * 2 - notchSweep;
  const outerR = R * (0.965 + (idx % 3) * 0.015);
  const innerR = 0.78 - (idx % 4) * 0.035;
  parts.push(makeAnnulus(innerR, outerR, T, 32, idx % 2 === 0 ? mats.darkBronze : mats.patinaBronze, arcStart, arcSweep));

  // Inner floor plate (recessed slightly so instrument sits proud in relief)
  parts.push(transformMesh(makeCylinder(innerR + 0.02, innerR + 0.02, T * 0.55, 28, mats.obsidianStone), { ty: -T * 0.15 }));

  // Radial armor ribs unique to layer index
  const ribCount = 4 + (idx % 5);
  for (let i = 0; i < ribCount; i++) {
    const a = (i / ribCount) * Math.PI * 2 + idx * 0.21;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI * 0.5), Math.cos(a - Math.PI * 0.5))) < 0.42) continue;
    parts.push(transformMesh(
      makeBox(0.032, T * 1.12, outerR - 0.22, i % 2 === 0 ? mats.agedGold : mats.darkBronze),
      { tx: Math.cos(a) * 0.56, tz: Math.sin(a) * 0.56, ry: -a + Math.PI * 0.5 }
    ));
  }

  // THE BROKEN STAIR — worn gold step landing crossing the bronze rim joint
  const sx = Math.cos(stairAngle) * (outerR - 0.02);
  const sz = Math.sin(stairAngle) * (outerR - 0.02);
  parts.push(transformMesh(
    makeBox(0.085, T * 1.25, 0.11, mats.agedGold),
    { tx: sx, ty: T * 0.08, tz: sz, ry: -stairAngle }
  ));
  // Tiny threshold doorway frame beside the stair landing
  parts.push(transformMesh(
    makeBox(0.024, T * 1.5, 0.055, mats.amberGlow),
    { tx: Math.cos(stairAngle - 0.08) * (outerR - 0.06), ty: T * 0.15, tz: Math.sin(stairAngle - 0.08) * (outerR - 0.06), ry: -stairAngle }
  ));

  return parts;
}

/**
 * Constructs a single layer assembly (chassis + unique dossier instrument + named moving subpart nodes)
 * directly inside the GlbBuilder and returns { nodeIdx, subpartNodes, attachmentNodes, meshNames }.
 */
export function buildProvadiaLayerAssembly(glb, parentIdx, layerSpec, restY, mats, pbr105) {
  const idx = layerSpec.index;
  const R = 1.0;
  const T = 0.015;
  const staticParts = [];
  const subpartDefs = new Map(); // subpartId -> array of meshes

  const addSub = (subId, mesh) => {
    if (!subpartDefs.has(subId)) subpartDefs.set(subId, []);
    subpartDefs.get(subId).push(mesh);
  };

  if (idx <= 29) {
    staticParts.push(...buildBaseChassis(layerSpec, mats, R, T));
  }

  switch (layerSpec.instrumentType) {
    case 'unending_leaf': {
      // 01 The Eternal Archive — splayed black stone leaves unfolding past coin diameter
      for (let i = -2; i <= 2; i++) {
        staticParts.push(transformMesh(makeBox(0.36, 0.008, 0.62, mats.obsidianStone), { tx: i * 0.11, ty: 0.004 + Math.abs(i) * 0.003, tz: 0.35, ry: i * 0.18 }));
      }
      addSub('layer_01_leaf_left', transformMesh(makeBox(0.42, 0.014, 0.78, mats.obsidianStone), { tx: -0.24, ty: 0.016, tz: 0.52, ry: -0.22 }));
      addSub('layer_01_leaf_left', transformMesh(makeBox(0.28, 0.018, 0.56, mats.agedGold), { tx: -0.24, ty: 0.02, tz: 0.52, ry: -0.22 }));
      addSub('layer_01_leaf_right', transformMesh(makeBox(0.42, 0.014, 0.78, mats.obsidianStone), { tx: 0.24, ty: 0.016, tz: 0.52, ry: 0.22 }));
      addSub('layer_01_leaf_right', transformMesh(makeCylinder(0.032, 0.032, 0.44, 12, mats.cyanCore), { tx: 0.36, ty: 0.026, tz: 0.78, rz: Math.PI * 0.5 }));
      break;
    }
    case 'hollow_die': {
      // 02 Living Mint — black crescent + gold cheek + peeling struck blank
      staticParts.push(transformMesh(makeAnnulus(0.26, 0.62, 0.028, 24, mats.obsidianStone, Math.PI * 0.65, Math.PI * 1.15), { ty: 0.01, tz: 0.25 }));
      addSub('layer_02_die_cheek_gold', transformMesh(makeAnnulus(0.26, 0.64, 0.03, 24, mats.agedGold, -Math.PI * 0.35, Math.PI * 0.95), { ty: 0.012, tz: 0.25 }));
      addSub('layer_02_struck_blank', transformMesh(makeCylinder(0.25, 0.25, 0.014, 24, mats.amberGlow, { reeding: 24 }), { ty: 0.018, tz: 0.25 }));
      break;
    }
    case 'common_vault': {
      // 03 Umbrella Galaxy — radial bronze sails + floating keystone
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        staticParts.push(transformMesh(makeBox(0.08, 0.012, 0.62, mats.darkBronze), { tx: Math.cos(a) * 0.46, tz: Math.sin(a) * 0.46, ry: -a + Math.PI * 0.5 }));
        addSub('layer_03_vault_sails', transformMesh(makeBox(0.26, 0.012, 0.52, mats.weatheredGold), { tx: Math.cos(a) * 0.54, ty: 0.022, tz: Math.sin(a) * 0.54, ry: -a + Math.PI * 0.5, rx: 0.16 }));
      }
      addSub('layer_03_floating_keystone', transformMesh(makeCylinder(0.16, 0.10, 0.048, 6, mats.cyanCore), { ty: 0.04 }));
      break;
    }
    case 'many_mouthed_stone': {
      // 04 Living Agora — flared acoustic mouths cut into sunken public square
      staticParts.push(transformMesh(makeBox(0.76, 0.012, 0.76, mats.obsidianStone), { ty: 0.002 }));
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const r = 0.62;
        const size = 0.06 + (i % 3) * 0.03;
        staticParts.push(transformMesh(makeCylinder(size * 1.4, size * 0.65, 0.065, 10, mats.patinaBronze), {
          tx: Math.cos(a) * r, ty: 0.022, tz: Math.sin(a) * r, rx: Math.PI * 0.5, ry: -a,
        }));
      }
      addSub('layer_04_crest_ring', transformMesh(makeTorus(0.32, 0.016, 28, 8, mats.cyanCore), { ty: 0.022 }));
      addSub('layer_04_crest_ring', transformMesh(makeBox(0.54, 0.02, 0.036, mats.agedGold), { ty: 0.024 }));
      break;
    }
    case 'third_threshold': {
      // 05 Chamber of Possibilities — three slanted tracks & lintels
      for (let k = -1; k <= 1; k++) {
        staticParts.push(transformMesh(makeBox(0.045, 0.016, 0.92, mats.darkBronze), { tx: k * 0.24, ty: 0.008, tz: 0.25, ry: k * 0.16 }));
      }
      staticParts.push(transformMesh(makeBox(0.46, 0.032, 0.08, mats.agedGold), { ty: 0.02, tz: 0.88 }));
      addSub('layer_05_lintel_1', transformMesh(makeBox(0.62, 0.028, 0.12, mats.weatheredGold), { ty: 0.024, tz: 0.44 }));
      addSub('layer_05_lintel_2', transformMesh(makeBox(0.54, 0.028, 0.12, mats.cyanCore), { ty: 0.024, tz: 0.18 }));
      break;
    }
    case 'mother_seam': {
      // 06 Software Factory — ridged feed strip, molding bed, detaching cast, exit gauge
      for (let i = 0; i < 8; i++) {
        staticParts.push(transformMesh(makeBox(0.28, 0.012, 0.04, mats.patinaBronze), { tx: 0, ty: 0.008, tz: -0.52 + i * 0.12 }));
      }
      staticParts.push(transformMesh(makeBox(0.38, 0.026, 0.14, mats.agedGold), { ty: 0.016, tz: 0.90 }));
      addSub('layer_06_molding_bed', transformMesh(makeBox(0.46, 0.034, 0.42, mats.obsidianStone), { ty: 0.028, tz: 0.12 }));
      addSub('layer_06_cast_twin', transformMesh(makeGear(0.05, 0.13, 0.16, 0.022, 12, mats.amberGlow), { ty: 0.02, tz: 0.64 }));
      break;
    }
    case 'eclipse_well': {
      // 07 Observatory Intelligence — sunken polished basin + stepped shadow lip + sweeping black bead
      staticParts.push(transformMesh(makeAnnulus(0.28, 0.56, 0.028, 28, mats.silverAlloy), { ty: 0.012, tz: 0.32 }));
      staticParts.push(transformMesh(makeAnnulus(0.56, 0.68, 0.04, 28, mats.agedGold), { ty: 0.018, tz: 0.32 }));
      addSub('layer_07_eclipse_bead', transformMesh(makeBox(0.46, 0.012, 0.028, mats.darkBronze), { tx: 0.23, ty: 0.034, tz: 0.32 }));
      addSub('layer_07_eclipse_bead', transformMesh(makeSphere(0.075, 14, 10, mats.obsidianStone), { tx: 0.44, ty: 0.044, tz: 0.32 }));
      addSub('layer_07_eclipse_bead', transformMesh(makeTorus(0.088, 0.01, 16, 8, mats.cyanCore), { tx: 0.44, ty: 0.044, tz: 0.32 }));
      break;
    }
    case 'returning_fault': {
      // 08 Time Machine — horizontal temporal fault + rolling metal wave crest
      staticParts.push(transformMesh(makeBox(1.42, 0.012, 0.24, mats.patinaBronze), { ty: 0.008, tz: 0.42 }));
      for (let i = -5; i <= 5; i++) {
        staticParts.push(transformMesh(makeBox(0.06, 0.022, 0.18, mats.obsidianStone), { tx: i * 0.12, ty: 0.012, tz: 0.62 }));
      }
      addSub('layer_08_wave_crest', transformMesh(makeCylinder(0.065, 0.065, 0.48, 16, mats.agedGold), { ty: 0.036, tz: 0.52, rx: Math.PI * 0.5 }));
      addSub('layer_08_wave_crest', transformMesh(makeBox(0.18, 0.024, 0.48, mats.cyanCore), { tx: 0.08, ty: 0.028, tz: 0.52 }));
      break;
    }
    case 'witness_fracture': {
      // 09 Chamber of Trust — twin fractured stone halves on bronze shoes + crooked gold vein
      staticParts.push(transformMesh(makeBox(1.36, 0.012, 0.08, mats.darkBronze), { ty: 0.005, tz: 0.48 }));
      addSub('layer_09_fracture_left', transformMesh(makeBox(0.48, 0.036, 0.44, mats.obsidianStone), { tx: -0.26, ty: 0.022, tz: 0.46, ry: 0.08 }));
      addSub('layer_09_fracture_left', transformMesh(makeBox(0.42, 0.042, 0.035, mats.amberGlow), { tx: -0.24, ty: 0.024, tz: 0.48, ry: 0.18 }));
      addSub('layer_09_fracture_right', transformMesh(makeBox(0.48, 0.036, 0.44, mats.obsidianStone), { tx: 0.26, ty: 0.022, tz: 0.46, ry: -0.08 }));
      addSub('layer_09_fracture_right', transformMesh(makeBox(0.42, 0.042, 0.035, mats.amberGlow), { tx: 0.24, ty: 0.024, tz: 0.48, ry: 0.18 }));
      break;
    }
    case 'hollow_knot': {
      // 10 Intelligence Universe — continuous dark-metal trefoil Hollow Knot with 3 peepholes
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + Math.PI * 0.5;
        staticParts.push(transformMesh(makeAnnulus(0.06, 0.12, 0.028, 16, mats.agedGold), { tx: Math.cos(a) * 0.62, ty: 0.018, tz: Math.sin(a) * 0.62 }));
      }
      addSub('layer_10_trefoil_knot', transformMesh(makeTorus(0.48, 0.045, 42, 10, mats.obsidianStone, { trefoil: true }), { ty: 0.036 }));
      addSub('layer_10_trefoil_knot', transformMesh(makeSphere(0.08, 12, 10, mats.cyanCore), { ty: 0.036 }));
      break;
    }
    case 'vein_eater': {
      // 11 Underground Mine — low cliff undercut + walking blunt teeth + branching metallic vein
      staticParts.push(transformMesh(makeBox(1.22, 0.034, 0.34, mats.obsidianStone), { ty: 0.022, tz: 0.46 }));
      for (let i = -4; i <= 4; i++) {
        addSub('layer_11_vein_teeth', transformMesh(makeBox(0.06, 0.028, 0.18, mats.patinaBronze), { tx: i * 0.12, ty: 0.014, tz: 0.72 + (i % 2) * 0.06 }));
      }
      addSub('layer_11_gold_specimen', transformMesh(makeBox(0.42, 0.024, 0.055, mats.amberGlow), { ty: 0.028, tz: 0.86, ry: 0.28 }));
      addSub('layer_11_gold_specimen', transformMesh(makeBox(0.28, 0.022, 0.045, mats.agedGold), { tx: 0.12, ty: 0.028, tz: 0.94, ry: -0.42 }));
      break;
    }
    case 'far_shore': {
      // 12 Space Worlds — two blunt bronze shores + uncoiling cold-light starfield gangway
      staticParts.push(transformMesh(makeBox(0.32, 0.034, 0.56, mats.darkBronze), { tx: -0.52, ty: 0.018, tz: 0.58 }));
      staticParts.push(transformMesh(makeBox(0.32, 0.034, 0.56, mats.darkBronze), { tx: 0.52, ty: 0.018, tz: 0.58 }));
      for (let i = 0; i < 6; i++) {
        staticParts.push(transformMesh(makeSphere(0.022, 8, 6, mats.cyanCore), { tx: -0.22 + i * 0.09, ty: 0.016, tz: 0.45 + (i % 2) * 0.24 }));
      }
      addSub('layer_12_gangway_bridge', transformMesh(makeBox(0.20, 0.016, 0.92, mats.agedGold), { ty: 0.026, tz: 0.56 }));
      addSub('layer_12_gangway_bridge', transformMesh(makeBox(0.06, 0.022, 0.92, mats.cyanCore), { ty: 0.03, tz: 0.56 }));
      break;
    }
    case 'bronze_murmuration': {
      // 13 Social Media Universe — swept fan of staggered bronze quills
      staticParts.push(transformMesh(makeCylinder(0.14, 0.14, 0.032, 16, mats.amberGlow), { ty: 0.018, tz: 0.18 }));
      for (let i = 1; i <= 5; i++) {
        const len = 0.42 + i * 0.11;
        addSub('layer_13_quill_fan_left', transformMesh(makeBox(0.038, 0.014, len, i % 2 === 0 ? mats.agedGold : mats.patinaBronze), {
          tx: -0.11 * i, ty: 0.018 + i * 0.002, tz: 0.22 + len * 0.45, ry: -0.14 * i,
        }));
        addSub('layer_13_quill_fan_right', transformMesh(makeBox(0.038, 0.014, len, i % 2 === 0 ? mats.agedGold : mats.patinaBronze), {
          tx: 0.11 * i, ty: 0.018 + i * 0.002, tz: 0.22 + len * 0.45, ry: 0.14 * i,
        }));
      }
      break;
    }
    case 'suture_engine': {
      // 14 Software Hospital — broken metal trace + single heavy ribbed suture + traversing diagnostic bead
      staticParts.push(transformMesh(makeBox(0.56, 0.018, 0.08, mats.darkBronze), { tx: -0.44, ty: 0.012, tz: 0.64 }));
      staticParts.push(transformMesh(makeBox(0.56, 0.018, 0.08, mats.darkBronze), { tx: 0.44, ty: 0.012, tz: 0.64 }));
      addSub('layer_14_suture_rib', transformMesh(makeBox(0.52, 0.044, 0.16, mats.agedGold), { ty: 0.034, tz: 0.64 }));
      addSub('layer_14_suture_rib', transformMesh(makeBox(0.32, 0.02, 0.28, mats.silverAlloy), { ty: 0.022, tz: 0.64 }));
      addSub('layer_14_diagnostic_bead', transformMesh(makeSphere(0.042, 12, 8, mats.cyanCore), { tx: -0.18, ty: 0.036, tz: 0.64 }));
      break;
    }
    case 'walking_mandate': {
      // 15 AI Workforce — unequal bronze feet + travelling task tablet
      staticParts.push(transformMesh(makeBox(1.18, 0.012, 0.18, mats.obsidianStone), { ty: 0.008, tz: 0.56 }));
      for (let i = -3; i <= 3; i++) {
        const h = 0.032 + ((i + 4) % 3) * 0.016;
        addSub('layer_15_stamping_feet', transformMesh(makeBox(0.065, h, 0.09, mats.agedGold), { tx: i * 0.16, ty: 0.026 + h * 0.5, tz: 0.56 }));
      }
      addSub('layer_15_task_tablet', transformMesh(makeBox(0.26, 0.016, 0.22, mats.cyanCore), { tx: -0.15, ty: 0.018, tz: 0.56 }));
      break;
    }
    case 'passage_stone': {
      // 16 Web3 Services — high bifurcated rim fork + marked shard + counterfoil mouth
      staticParts.push(transformMesh(makeBox(0.14, 0.036, 0.64, mats.obsidianStone), { tx: -0.24, ty: 0.02, tz: 0.62, ry: -0.24 }));
      staticParts.push(transformMesh(makeBox(0.14, 0.036, 0.64, mats.obsidianStone), { tx: 0.24, ty: 0.02, tz: 0.62, ry: 0.24 }));
      staticParts.push(transformMesh(makeAnnulus(0.06, 0.13, 0.026, 16, mats.agedGold), { tx: 0.34, ty: 0.02, tz: 0.86 }));
      addSub('layer_16_marked_shard', transformMesh(makeBox(0.14, 0.024, 0.28, mats.cyanCore), { ty: 0.026, tz: 0.54 }));
      break;
    }
    case 'seed_of_arguments': {
      // 17 Idea Foundry — split bronze husk + 5 radial probing vanes + glowing rising bud
      staticParts.push(transformMesh(makeAnnulus(0.32, 0.62, 0.03, 24, mats.darkBronze, 0.15, Math.PI - 0.3), { ty: 0.016, tz: 0.2 }));
      staticParts.push(transformMesh(makeAnnulus(0.32, 0.62, 0.03, 24, mats.darkBronze, Math.PI + 0.15, Math.PI - 0.3), { ty: 0.016, tz: 0.2 }));
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        addSub('layer_17_five_vanes', transformMesh(makeBox(0.04, 0.02, 0.34, mats.agedGold), {
          tx: Math.cos(a) * 0.28, ty: 0.028, tz: 0.2 + Math.sin(a) * 0.28, ry: -a + Math.PI * 0.5,
        }));
      }
      addSub('layer_17_working_bud', transformMesh(makeSphere(0.11, 14, 10, mats.amberGlow), { ty: 0.038, tz: 0.2 }));
      break;
    }
    case 'folded_acre': {
      // 18 Sovereign Estates & Digital City — hinged parcel slab + sunken rooms around domestic well + stationary neighbor plot
      staticParts.push(transformMesh(makeBox(0.46, 0.028, 0.46, mats.patinaBronze), { tx: -0.42, ty: 0.016, tz: 0.44 }));
      staticParts.push(transformMesh(makeAnnulus(0.12, 0.32, 0.022, 16, mats.obsidianStone), { tx: 0.24, ty: 0.008, tz: 0.44 }));
      staticParts.push(transformMesh(makeCylinder(0.08, 0.08, 0.02, 12, mats.cyanCore), { tx: 0.24, ty: 0.01, tz: 0.44 }));
      addSub('layer_18_parcel_lid', transformMesh(makeBox(0.56, 0.024, 0.56, mats.agedGold), { tx: 0.24, ty: 0.032, tz: 0.44 }));
      break;
    }
    case 'covenant_hem': {
      // 19 Global Merchant Alliance — woven bronze edge + knotted silver edge + asymmetric sliding clasp
      for (let i = 0; i < 5; i++) {
        staticParts.push(transformMesh(makeBox(0.46, 0.014, 0.06, mats.agedGold), { tx: -0.34, ty: 0.016, tz: 0.32 + i * 0.11 }));
        staticParts.push(transformMesh(makeBox(0.46, 0.014, 0.06, mats.silverAlloy), { tx: 0.34, ty: 0.016, tz: 0.32 + i * 0.11 }));
      }
      addSub('layer_19_asymmetric_clasp', transformMesh(makeBox(0.28, 0.034, 0.46, mats.amberGlow), { tx: 0.02, ty: 0.028, tz: 0.54, ry: 0.12 }));
      break;
    }
    case 'divided_tide': {
      // 20 Wallet, Exchange & DeFi — two low smoked-glass domes holding unequal silver fluid + thumb gate
      staticParts.push(transformMesh(makeCylinder(0.24, 0.24, 0.024, 20, mats.silverAlloy), { tx: -0.34, ty: 0.014, tz: 0.46 }));
      staticParts.push(transformMesh(makeSphere(0.26, 16, 10, mats.smokedGlass, { hemiTopOnly: true }), { tx: -0.34, ty: 0.014, tz: 0.46, sy: 0.42 }));
      staticParts.push(transformMesh(makeCylinder(0.24, 0.24, 0.012, 20, mats.silverAlloy), { tx: 0.34, ty: 0.008, tz: 0.46 }));
      staticParts.push(transformMesh(makeSphere(0.26, 16, 10, mats.smokedGlass, { hemiTopOnly: true }), { tx: 0.34, ty: 0.014, tz: 0.46, sy: 0.42 }));
      addSub('layer_20_thumb_gate', transformMesh(makeBox(0.16, 0.045, 0.22, mats.agedGold), { ty: 0.026, tz: 0.58 }));
      break;
    }
    case 'root_of_echoes': {
      // 21 Blockchain Nervous System — branching trunk + glowing echo knots
      staticParts.push(transformMesh(makeBox(0.10, 0.02, 0.55, mats.darkBronze), { ty: 0.014, tz: 0.24 }));
      const branches = [[-0.36, 0.68, -0.55], [0, 0.78, 0], [0.36, 0.68, 0.55], [-0.52, 0.42, -0.9], [0.52, 0.42, 0.9]];
      for (const [bx, bz, ang] of branches) {
        staticParts.push(transformMesh(makeBox(0.055, 0.018, 0.44, mats.patinaBronze), { tx: bx * 0.55, ty: 0.014, tz: bz * 0.72, ry: ang }));
        addSub('layer_21_pulse_nodes', transformMesh(makeSphere(0.048, 10, 8, mats.cyanCore), { tx: bx, ty: 0.024, tz: bz }));
      }
      break;
    }
    case 'portrait_in_air': {
      // 22 Eternal Gallery of NFTs — dark oval + opposing parallax metal slivers + rim edition stamp
      staticParts.push(transformMesh(makeAnnulus(0.32, 0.46, 0.026, 28, mats.obsidianStone), { ty: 0.016, tz: 0.36, sx: 1.25, sz: 0.85 }));
      for (let i = -3; i <= 3; i++) {
        const w = 0.26 + (3 - Math.abs(i)) * 0.04;
        addSub('layer_22_slivers_left', transformMesh(makeBox(w, 0.012, 0.026, mats.agedGold), { tx: -0.22, ty: 0.024, tz: 0.36 + i * 0.068 }));
        addSub('layer_22_slivers_right', transformMesh(makeBox(w, 0.012, 0.026, mats.silverAlloy), { tx: 0.22, ty: 0.024, tz: 0.36 + i * 0.068 }));
      }
      break;
    }
    case 'bridge_that_walks': {
      // 23 The Eternal Builders — low half-arch + advancing voussoir shoe
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 0.6;
        staticParts.push(transformMesh(makeBox(0.14, 0.036, 0.16, mats.agedGold), {
          tx: -0.45 + i * 0.16, ty: 0.018 + Math.sin(a) * 0.04, tz: 0.58, rz: 0.22 - i * 0.09,
        }));
      }
      addSub('layer_23_voussoir_shoe', transformMesh(makeBox(0.24, 0.032, 0.22, mats.amberGlow), { tx: 0.36, ty: 0.028, tz: 0.62 }));
      break;
    }
    case 'twin_rain': {
      // 24 The Infinite Academy — suspended drop dividing over twin experiment/control wells
      staticParts.push(transformMesh(makeAnnulus(0.14, 0.24, 0.028, 20, mats.darkBronze), { tx: -0.32, ty: 0.014, tz: 0.48 }));
      staticParts.push(transformMesh(makeAnnulus(0.14, 0.24, 0.028, 20, mats.darkBronze), { tx: 0.32, ty: 0.014, tz: 0.48 }));
      staticParts.push(transformMesh(makeSphere(0.068, 12, 10, mats.cyanCore), { ty: 0.056, tz: 0.48 }));
      addSub('layer_24_twin_impressions', transformMesh(makeCylinder(0.12, 0.12, 0.022, 16, mats.agedGold), { tx: -0.32, ty: 0.02, tz: 0.48 }));
      addSub('layer_24_twin_impressions', transformMesh(makeCylinder(0.12, 0.12, 0.022, 16, mats.silverAlloy), { tx: 0.32, ty: 0.02, tz: 0.48 }));
      break;
    }
    case 'verb_comb': {
      // 25 The Eternal Spellforge — irregular toothed Verb Comb + slotted notched bronze bar
      staticParts.push(transformMesh(makeBox(1.06, 0.024, 0.16, mats.darkBronze), { ty: 0.012, tz: 0.64 }));
      const toothLens = [0.22, 0.34, 0.16, 0.38, 0.24, 0.30, 0.18, 0.36];
      addSub('layer_25_irregular_comb', transformMesh(makeBox(1.02, 0.024, 0.10, mats.agedGold), { ty: 0.036, tz: 0.44 }));
      toothLens.forEach((len, i) => {
        addSub('layer_25_irregular_comb', transformMesh(makeBox(0.05, 0.018, len, i % 2 === 0 ? mats.cyanCore : mats.agedGold), {
          tx: -0.44 + i * 0.125, ty: 0.032, tz: 0.48 + len * 0.5,
        }));
      });
      break;
    }
    case 'strata_seal': {
      // 26 The Vault of Eternity — retracting stepped stone plug + ordered dated revision seals
      for (let i = 0; i < 4; i++) {
        staticParts.push(transformMesh(makeCylinder(0.11, 0.11, 0.014, 16, i === 3 ? mats.amberGlow : mats.patinaBronze), {
          tx: -0.36 + i * 0.24, ty: 0.012, tz: 0.52,
        }));
      }
      addSub('layer_26_strata_plug', transformMesh(makeBox(0.42, 0.036, 0.52, mats.obsidianStone), { tx: 0.18, ty: 0.03, tz: 0.56 }));
      addSub('layer_26_strata_plug', transformMesh(makeBox(0.28, 0.044, 0.36, mats.agedGold), { tx: 0.18, ty: 0.034, tz: 0.62 }));
      break;
    }
    case 'crystal_grammar': {
      // 27 Crystal Dominion — three canted crystal prism planes
      staticParts.push(transformMesh(makeBox(0.46, 0.02, 0.46, mats.silverAlloy), { ty: 0.012, tz: 0.54 }));
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        addSub('layer_27_crystal_prisms', transformMesh(makeBox(0.32, 0.018, 0.32, mats.cyanCore), {
          tx: Math.cos(a) * 0.28, ty: 0.036, tz: 0.38 + Math.sin(a) * 0.22, rx: 0.28, ry: a, rz: 0.24,
        }));
      }
      break;
    }
    case 'listening_harp': {
      // 28 Constellation of Minds — tensioned yoke with pitched resonant filaments + sliding selector damper
      staticParts.push(transformMesh(makeAnnulus(0.48, 0.58, 0.028, 24, mats.agedGold, -Math.PI * 0.15, Math.PI * 1.3), { ty: 0.018, tz: 0.28 }));
      for (let i = -3; i <= 3; i++) {
        staticParts.push(transformMesh(makeBox(0.014, 0.014, 0.72 - Math.abs(i) * 0.06, i === 1 ? mats.cyanCore : mats.silverAlloy), {
          tx: i * 0.11, ty: 0.022, tz: 0.42,
        }));
      }
      addSub('layer_28_selector_damper', transformMesh(makeBox(0.14, 0.038, 0.18, mats.amberGlow), { tx: 0.0, ty: 0.032, tz: 0.54 }));
      break;
    }
    case 'unbroken_brow': {
      // 29 The Sovereign Shield — armored brow + 7 overlapping defense leaves
      staticParts.push(transformMesh(makeAnnulus(0.62, 0.99, 0.034, 32, mats.darkBronze, 0, Math.PI * 2), { ty: 0.014 }));
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addSub('layer_29_defense_leaves', transformMesh(makeBox(0.28, 0.022, 0.54, i % 2 === 0 ? mats.agedGold : mats.patinaBronze), {
          tx: Math.cos(a) * 0.52, ty: 0.03 + i * 0.0025, tz: Math.sin(a) * 0.52, ry: -a + Math.PI * 0.5, rx: 0.1,
        }));
      }
      break;
    }
    case 'black_keel': {
      // 30 THE BLACK KEEL — obsidian-bronze keel hull + mint seal + price tongue + pool comb + 5 attachment sockets
      staticParts.push(makeCylinder(R * 0.99, R * 0.97, 0.024, 48, mats.blackKeel, { reeding: 48, reedAmp: 0.012 }));
      staticParts.push(transformMesh(makeAnnulus(0.76, 0.98, 0.034, 36, mats.darkBronze), { ty: 0.008 }));
      staticParts.push(transformMesh(makeAnnulus(0.24, 0.28, 0.036, 28, mats.cyanCore), { ty: 0.01 }));
      // Keel central dorsal spine
      staticParts.push(transformMesh(makeBox(0.26, 0.036, 1.56, mats.blackKeel), { ty: 0.016 }));
      staticParts.push(transformMesh(makeBox(0.06, 0.042, 1.48, mats.cyanCore), { ty: 0.018 }));
      // Rotating Mint Seal (subpart)
      addSub('layer_30_mint_seal', transformMesh(makeGear(0.06, 0.20, 0.24, 0.026, 16, mats.agedGold), { tx: -0.38, ty: 0.028, tz: 0.0 }));
      addSub('layer_30_mint_seal', transformMesh(makeCylinder(0.11, 0.11, 0.032, 16, mats.amberGlow), { tx: -0.38, ty: 0.03, tz: 0.0 }));
      // Telescoping Price Tongue (subpart)
      addSub('layer_30_price_tongue', transformMesh(makeBox(0.22, 0.022, 0.72, mats.agedGold), { ty: 0.028, tz: 0.44 }));
      addSub('layer_30_price_tongue', transformMesh(makeBox(0.09, 0.028, 0.64, mats.cyanCore), { ty: 0.032, tz: 0.48 }));
      // Stepping Pool Comb (subpart)
      addSub('layer_30_pool_comb', transformMesh(makeBox(0.12, 0.026, 0.56, mats.silverAlloy), { tx: 0.36, ty: 0.026, tz: 0.0 }));
      for (let i = -3; i <= 3; i++) {
        addSub('layer_30_pool_comb', transformMesh(makeBox(0.22, 0.018, 0.038, mats.agedGold), { tx: 0.48, ty: 0.026, tz: i * 0.085 }));
      }
      // Broken stair landing on Black Keel
      staticParts.push(transformMesh(makeBox(0.085, 0.03, 0.11, mats.agedGold), { tx: Math.cos(0.55) * 0.97, ty: 0.012, tz: Math.sin(0.55) * 0.97, ry: -0.55 }));
      break;
    }
    case 'provadia_face': {
      // 31 THE PROVADIA FACE — real photometric relief from file 105 + weathered gold nameplate + segmented rim + 5 pressable sign-in keys
      const faceDisc = makePhotometricReliefDisc({
        radius: R * 1.0,
        thickness: 0.056,
        reliefAmplitude: 0.048,
        rings: 28,
        sectors: 72,
        heightSampler: pbr105 ? (u, v) => pbr105.sampleHeight(u, v) : null,
        topMaterial: mats.face105,
        rimMaterial: mats.darkBronze,
        backMaterial: mats.darkBronze,
        reeding: 36,
      });
      // Slight upward seat so closed Layer 30 subparts never poke through the closed coin face
      staticParts.push(...faceDisc.map((m) => transformMesh(m, { ty: 0.036 })));

      // Perimeter hinge barrels (rotating crown latch subpart)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        addSub('layer_31_hinge_crown', transformMesh(makeCylinder(0.032, 0.032, 0.09, 10, mats.agedGold), {
          tx: Math.cos(a) * 1.01, ty: 0.036, tz: Math.sin(a) * 1.01, rx: Math.PI * 0.5, ry: -a,
        }));
      }

      // Sign-in key carrier arc tucked along lower bronze perimeter (never obscures PROVADIA plaque)
      addSub('layer_31_signin_tray', transformMesh(makeAnnulus(0.70, 0.86, 0.016, 24, mats.darkBronze, 0.62, Math.PI - 1.24), { ty: 0.068 }));
      break;
    }
    default: {
      staticParts.push(makeGear(0.22, 0.72, 0.80, 0.02, 20, mats.agedGold));
    }
  }

  // Create Layer Root Node (with chassis + static instrument mesh)
  const mainPrims = mergeByMaterial(staticParts);
  const mainMeshIdx = glb.addMesh(`${layerSpec.id}_mesh`, mainPrims);
  const layerNodeIdx = glb.addNode({
    name: layerSpec.id,
    mesh: mainMeshIdx,
    translation: [0, restY, 0],
    extras: {
      layerIndex: idx,
      worldName: layerSpec.worldName,
      instrumentName: layerSpec.instrumentName,
      provenance: layerSpec.provenance,
    },
  });
  // Attach layer under coin root parent
  if (!glb.nodes[parentIdx].children) glb.nodes[parentIdx].children = [];
  glb.nodes[parentIdx].children.push(layerNodeIdx);
  // Remove from rootNodes since it's parented
  const rPos = glb.rootNodes.indexOf(layerNodeIdx);
  if (rPos >= 0) glb.rootNodes.splice(rPos, 1);

  const subpartNodes = [];
  const meshRefs = [`${layerSpec.id}_mesh`];

  // Create child nodes for each articulated subpart
  for (const sp of layerSpec.subparts || []) {
    const geomList = subpartDefs.get(sp.id) || [makeBox(0.14, 0.02, 0.14, mats.agedGold)];
    const spMeshIdx = glb.addMesh(`${sp.id}_mesh`, mergeByMaterial(geomList));
    meshRefs.push(`${sp.id}_mesh`);
    const spNodeIdx = glb.addNode({
      name: sp.id,
      mesh: spMeshIdx,
      translation: [0, 0, 0],
      parent: layerNodeIdx,
      extras: { role: sp.role, parentLayer: layerSpec.id, motion: sp.motion },
    });
    subpartNodes.push({ id: sp.id, nodeIndex: spNodeIdx, role: sp.role, motion: sp.motion, meshRef: `${sp.id}_mesh` });
  }

  // Create visible physical 3D attachment point nodes (Keel readings + Face 5 sign-in keys)
  const attachmentNodes = [];
  for (const ap of layerSpec.attachmentPoints || []) {
    const isSignIn = Boolean(ap.provider);
    const apMeshes = isSignIn
      ? [
          makeCylinder(0.068, 0.076, 0.024, 16, mats.agedGold),
          transformMesh(makeCylinder(0.048, 0.052, 0.032, 16, mats.obsidianStone), { ty: 0.008 }),
          transformMesh(makeTorus(0.056, 0.008, 16, 8, mats.cyanCore), { ty: 0.024 }),
        ]
      : [
          makeCylinder(0.042, 0.048, 0.024, 12, mats.silverAlloy),
          transformMesh(makeSphere(0.028, 10, 8, mats.cyanCore), { ty: 0.018 }),
        ];
    const apMeshIdx = glb.addMesh(`${ap.id}_mesh`, mergeByMaterial(apMeshes));
    meshRefs.push(`${ap.id}_mesh`);
    const apNodeIdx = glb.addNode({
      name: ap.id,
      mesh: apMeshIdx,
      translation: ap.localPosition,
      parent: layerNodeIdx,
      extras: {
        attachmentKind: isSignIn ? 'signin_key' : 'keel_reading',
        provider: ap.provider || null,
        reading: ap.reading || null,
        productionStatus: ap.productionStatus,
      },
    });
    attachmentNodes.push({
      id: ap.id,
      nodeIndex: apNodeIdx,
      meshRef: `${ap.id}_mesh`,
      localPosition: ap.localPosition,
      provider: ap.provider || null,
      reading: ap.reading || null,
      productionStatus: ap.productionStatus,
    });
  }

  return { layerNodeIdx, subpartNodes, attachmentNodes, meshRefs };
}
