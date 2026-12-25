import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { writeRiggedGlb } from './glb_rigged_writer.mjs';
import { CANONICAL_29_WORLDS } from './canonical_29_worlds_register.mjs';
import {
  compileFounderPbrTextures,
  makeBeveledCoinDisc,
  makeSovereignShieldBowl,
  makeWorldStratumGeometry,
  makeTorusGimbal,
  makeOctaCrystal,
  makeBoxPart,
  mergeBuffers,
  LIVING_SIGNATURE_PALETTE,
  LIVING_SIGNATURE_SHADERS,
} from './living_signature_engine.mjs';
import { ControlledEvolutionPipeline } from './controlled_evolution_pipeline.mjs';
import { LIVE_SOLNIK_CANONICAL_MANIFEST } from './solnik_lcia_fces_bridge.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — LIVING 31-LAYER COIN GATEWAY FACTORY
 *
 * Manufactures the isolated next-generation provadiacoin.com landing prototype
 * entirely through EVOLUTION's reusable Living Signature Engine:
 *  - Founder-original 1024x1024 Google Flow coin PBR textures (albedo/normal/roughness/emissive)
 *  - Authentic 31-layer mechanical cylinder (29 canonical Doc-115 worlds + Layer 30 Sign-In + Layer 31 Market Base)
 *  - Distinct sculpted strata silhouettes matching Citizen's Google Flow cylinder reference
 *  - Authentic alien mechanical instrument (W07 Observatory Antikythera Celestial Astrolabe)
 *  - 7-beat choreography: Present -> Awaken to Cylinder -> Emerge Instrument -> Unfold -> Operate Live Function -> Dimensional Mandala Portal -> Reassemble to 0.000000 m
 *  - Zero conventional dashboards, full keyboard/ARIA/reduced-motion accessibility, procedural Web Audio
 *  - Controlled Evolution governance gates (LOCKED pending Guardian + Founder approval)
 */
export async function manufactureLivingGateway({
  outDir = path.join(PKG_ROOT, 'out', 'provadia_living_gateway'),
} = {}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const t0 = Date.now();

  // 1. Compile 1024x1024 Founder-Derived PBR Textures from Google Flow Original
  const texMeta = compileFounderPbrTextures({ outTexDir: path.join(absOut, 'textures') });

  // 2. Build Genuine Editable 31-Layer Living Mechanical Coin & Cylinder (`provadia_living_coin_31.glb`)
  const coinMaterials = [
    { name: 'Founder_Flow_Antique_Gold_Face', baseColorFactor: [0.85, 0.68, 0.32, 1.0], metallicFactor: 0.86, roughnessFactor: 0.34 }, // 0
    { name: 'Dark_Patinated_Ancient_Bronze', baseColorFactor: [0.19, 0.13, 0.07, 1.0], metallicFactor: 0.88, roughnessFactor: 0.44 },  // 1
    { name: 'Forge_Obsidian_Armor', baseColorFactor: [0.06, 0.07, 0.10, 1.0], metallicFactor: 0.62, roughnessFactor: 0.36 },           // 2
    { name: 'Burnished_Sovereign_Gold', baseColorFactor: [0.58, 0.42, 0.16, 1.0], metallicFactor: 0.92, roughnessFactor: 0.30 },       // 3
    { name: 'Electric_Blue_Intelligence', baseColorFactor: LIVING_SIGNATURE_PALETTE.luminousElectricBlue, metallicFactor: 0.20, roughnessFactor: 0.14, emissiveFactor: [0.14, 0.86, 1.0] }, // 4
  ];

  // Construct 31 canonical layers (bottom = Layer 31 Market Base, middle = Worlds 1..29, top = Layer 30 Sign-In Cap)
  const ARCHETYPE_CYCLE = ['notched_astrolabe_ring', 'planetary_gear_stratum', 'crystalline_rib_ring', 'lotus_petal_ring'];
  const layersMeta = [];
  const coinMeshes = [];
  const coinNodes = [{ name: 'PROVADIA_Living_Coin_31_Root', children: [] }];

  function pushCoinLayer({ id, layerNumber, worldId, waCode, title, purpose, archetype, materialIndex, geom, closedY, cylinderY, closedScale = 1.0 }) {
    const meshIdx = coinMeshes.length;
    coinMeshes.push({ name: `${id}_mesh`, primitives: [{ ...geom, materialIndex }] });
    const nodeIdx = coinNodes.length;
    coinNodes.push({
      name: id,
      mesh: meshIdx,
      translation: [0, closedY, 0],
      rotation: [0, 0, 0, 1],
      extras: { id, layerNumber, worldId, waCode, title, purpose, archetype, closedY, cylinderY, closedScale },
    });
    coinNodes[0].children.push(nodeIdx);
    layersMeta.push({ id, layerNumber, worldId, waCode, title, purpose, archetype, closedY, cylinderY, closedScale });
  }

  // Layer 31: Live Market Base Cap (bottom of stack)
  pushCoinLayer({
    id: 'layer_31_live_market_base',
    layerNumber: 31,
    worldId: 'COIN_MARKET_BASE',
    waCode: 'LAYER31',
    title: 'Layer 31 — PROVADIA Coin & Live Market Base',
    purpose: '1B Fixed Supply · Public Record & Market Threshold (purchasing closed in preview)',
    archetype: 'beveled_coin_base',
    materialIndex: 1,
    geom: makeBeveledCoinDisc({ radius: 1.02, height: 0.12, bevel: 0.028, segs: 64 }),
    closedY: -0.06,
    cylinderY: -1.96,
    closedScale: 1.0,
  });

  // Layers 1..28: Canonical Worlds 1..28 from Founder Doc 115
  for (let i = 0; i < 28; i++) {
    const w = CANONICAL_29_WORLDS[i];
    const archetype = w.ringIndex === 18
      ? 'miniature_city_skyline_ring'
      : ARCHETYPE_CYCLE[i % ARCHETYPE_CYCLE.length];
    const matIdx = w.ringIndex === 7 ? 3 : (i % 2 === 0 ? 1 : 3);
    const cylinderY = -1.78 + i * 0.122;
    const closedY = -0.045 + (i / 28) * 0.09;
    pushCoinLayer({
      id: `layer_${String(w.ringIndex).padStart(2, '0')}_${w.worldId.toLowerCase()}`,
      layerNumber: w.ringIndex,
      worldId: w.worldId,
      waCode: w.waCode,
      title: `World ${String(w.ringIndex).padStart(2, '0')} — ${w.name}`,
      purpose: w.primaryFunction,
      archetype,
      materialIndex: matIdx,
      geom: makeWorldStratumGeometry(archetype, { radius: 0.96, height: 0.072 }),
      closedY,
      cylinderY,
      closedScale: 0.92, // Nests cleanly inside the closed coin!
    });
  }

  // Layer 29: World 29 — The Sovereign Shield (Sculpted Chalice Bowl right below the top coin cap, matching Citizen's Flow cylinder!)
  const w29 = CANONICAL_29_WORLDS[28];
  pushCoinLayer({
    id: 'layer_29_w29_the_sovereign_shield',
    layerNumber: 29,
    worldId: w29.worldId,
    waCode: w29.waCode,
    title: `World 29 — ${w29.name}`,
    purpose: w29.primaryFunction,
    archetype: 'sovereign_shield_bowl',
    materialIndex: 2,
    geom: makeSovereignShieldBowl({ rTop: 1.02, rBot: 0.48, height: 0.32, segs: 48 }),
    closedY: 0.0,
    cylinderY: 1.78,
    closedScale: 0.84,
  });

  // Layer 30: Sign-In Face & Founder's Real Google Flow Lock-Coin Cap (Top of stack — completely unobstructed when closed!)
  pushCoinLayer({
    id: 'layer_30_signin_cap',
    layerNumber: 30,
    worldId: 'SIGN_IN_FACE',
    waCode: 'LAYER30',
    title: 'Layer 30 — PROVADIA Sign-In Crown & Founder Lock-Coin',
    purpose: 'Sovereign Shield Identity Entry (Passkey / Optional 2FA · Visitor preview unlocked)',
    archetype: 'founder_flow_coin_cap',
    materialIndex: 0,
    geom: makeBeveledCoinDisc({ radius: 1.04, height: 0.14, bevel: 0.032, segs: 64 }),
    closedY: 0.09,
    cylinderY: 2.16,
    closedScale: 1.0,
  });

  const coinGlbPath = path.join(absOut, 'provadia_living_coin_31.glb');
  const coinGlbInfo = writeRiggedGlb({
    outPath: coinGlbPath,
    materials: coinMaterials,
    nodes: coinNodes,
    meshes: coinMeshes,
    rootNodes: [0],
    sceneName: 'PROVADIA 31-Layer Living Mechanical Coin & Cylinder',
  });

  // 3. Build Authentic Alien Mechanical Instrument (`observatory_instrument.glb` — W07 Observatory Antikythera Astrolabe)
  const instParts = [
    {
      id: 'inst_outer_meridian_gimbal',
      label: 'Outer Ancient-Gold Meridian Gimbal',
      materialIndex: 3,
      restPos: [0, 0, 0],
      unfoldOffset: [0, 0.18, 0],
      unfoldRot: [0.22, 0.45, 0],
      geom: makeTorusGimbal({ majorR: 0.86, minorR: 0.042, segs: 52, axis: 'z' }),
    },
    {
      id: 'inst_inner_equatorial_gimbal',
      label: 'Inner Patinated-Bronze Equatorial Ring',
      materialIndex: 1,
      restPos: [0, 0, 0],
      unfoldOffset: [0, 0.08, 0],
      unfoldRot: [-0.30, -0.52, 0.28],
      geom: makeTorusGimbal({ majorR: 0.68, minorR: 0.036, segs: 48, axis: 'x' }),
    },
    {
      id: 'inst_harmonic_gear_29t',
      label: '29-World Antikythera Planetary Gear Wheel',
      materialIndex: 3,
      restPos: [0, 0, 0],
      unfoldOffset: [0, -0.22, 0],
      unfoldRot: [0, 0.65, 0],
      geom: makeWorldStratumGeometry('notched_astrolabe_ring', { radius: 0.78, height: 0.068 }),
    },
    {
      id: 'inst_caliper_arm_e',
      label: 'East Astronomical Sighting Caliper',
      materialIndex: 1,
      restPos: [0.46, 0, 0],
      unfoldOffset: [0.44, 0.12, 0.14],
      unfoldRot: [0, 0.35, -0.24],
      geom: mergeBuffers([
        makeBoxPart({ cx: 0, cy: 0, cz: 0, sx: 0.46, sy: 0.06, sz: 0.10 }),
        makeBoxPart({ cx: 0.22, cy: 0.08, cz: 0, sx: 0.08, sy: 0.22, sz: 0.12 }),
      ]),
    },
    {
      id: 'inst_caliper_arm_w',
      label: 'West Astronomical Sighting Caliper',
      materialIndex: 1,
      restPos: [-0.46, 0, 0],
      unfoldOffset: [-0.44, 0.12, 0.14],
      unfoldRot: [0, -0.35, 0.24],
      geom: mergeBuffers([
        makeBoxPart({ cx: 0, cy: 0, cz: 0, sx: 0.46, sy: 0.06, sz: 0.10 }),
        makeBoxPart({ cx: -0.22, cy: 0.08, cz: 0, sx: 0.08, sy: 0.22, sz: 0.12 }),
      ]),
    },
    {
      id: 'inst_caliper_arm_n',
      label: 'North Meridian Caliper Prism',
      materialIndex: 3,
      restPos: [0, 0.44, 0],
      unfoldOffset: [0, 0.48, 0],
      unfoldRot: [0, 0.78, 0],
      geom: makeOctaCrystal({ radius: 0.14, height: 0.34 }),
    },
    {
      id: 'inst_caliper_arm_s',
      label: 'South Obsidian Plumb Anchor',
      materialIndex: 2,
      restPos: [0, -0.44, 0],
      unfoldOffset: [0, -0.46, 0],
      unfoldRot: [0, -0.78, 0],
      geom: makeOctaCrystal({ radius: 0.15, height: 0.32 }),
    },
    {
      id: 'inst_cyan_crystal_core',
      label: 'Electric-Blue Observatory Intelligence Core',
      materialIndex: 4,
      restPos: [0, 0, 0],
      unfoldOffset: [0, 0.02, 0],
      unfoldRot: [0, 1.57, 0],
      geom: makeOctaCrystal({ radius: 0.22, height: 0.46 }),
    },
  ];

  const instMeshes = [];
  const instNodes = [{ name: 'PROVADIA_Observatory_Astrolabe_Root', children: [] }];
  for (const p of instParts) {
    const mIdx = instMeshes.length;
    instMeshes.push({ name: `${p.id}_mesh`, primitives: [{ ...p.geom, materialIndex: p.materialIndex }] });
    const nIdx = instNodes.length;
    instNodes.push({
      name: p.id,
      mesh: mIdx,
      translation: p.restPos,
      rotation: [0, 0, 0, 1],
      extras: { id: p.id, label: p.label, restPos: p.restPos, unfoldOffset: p.unfoldOffset, unfoldRot: p.unfoldRot },
    });
    instNodes[0].children.push(nIdx);
  }

  const instGlbPath = path.join(absOut, 'observatory_instrument.glb');
  const instGlbInfo = writeRiggedGlb({
    outPath: instGlbPath,
    materials: coinMaterials,
    nodes: instNodes,
    meshes: instMeshes,
    rootNodes: [0],
    sceneName: 'W07 Observatory Intelligence — Antikythera Celestial Astrolabe',
  });

  // 4. Bundle Offline Three.js + UnrealBloomPass + Postprocessing (Zero External CDN!)
  const vendorOut = path.join(absOut, 'vendor');
  const threeRoot = path.join(PKG_ROOT, 'node_modules', 'three');
  const copyList = [
    ['build/three.module.js', 'three/build/three.module.js'],
    ['build/three.core.js', 'three/build/three.core.js'],
    ['examples/jsm/loaders/GLTFLoader.js', 'three/examples/jsm/loaders/GLTFLoader.js'],
    ['examples/jsm/controls/OrbitControls.js', 'three/examples/jsm/controls/OrbitControls.js'],
    ['examples/jsm/utils/BufferGeometryUtils.js', 'three/examples/jsm/utils/BufferGeometryUtils.js'],
    ['examples/jsm/environments/RoomEnvironment.js', 'three/examples/jsm/environments/RoomEnvironment.js'],
    ['examples/jsm/postprocessing/EffectComposer.js', 'three/examples/jsm/postprocessing/EffectComposer.js'],
    ['examples/jsm/postprocessing/RenderPass.js', 'three/examples/jsm/postprocessing/RenderPass.js'],
    ['examples/jsm/postprocessing/UnrealBloomPass.js', 'three/examples/jsm/postprocessing/UnrealBloomPass.js'],
    ['examples/jsm/postprocessing/OutputPass.js', 'three/examples/jsm/postprocessing/OutputPass.js'],
    ['examples/jsm/postprocessing/ShaderPass.js', 'three/examples/jsm/postprocessing/ShaderPass.js'],
    ['examples/jsm/postprocessing/Pass.js', 'three/examples/jsm/postprocessing/Pass.js'],
    ['examples/jsm/postprocessing/MaskPass.js', 'three/examples/jsm/postprocessing/MaskPass.js'],
    ['examples/jsm/shaders/CopyShader.js', 'three/examples/jsm/shaders/CopyShader.js'],
    ['examples/jsm/shaders/LuminosityHighPassShader.js', 'three/examples/jsm/shaders/LuminosityHighPassShader.js'],
    ['examples/jsm/shaders/OutputShader.js', 'three/examples/jsm/shaders/OutputShader.js'],
    ['LICENSE', 'three/LICENSE'],
  ];
  for (const [srcRel, dstRel] of copyList) {
    const dst = path.join(vendorOut, dstRel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(path.join(threeRoot, srcRel), dst);
  }

  // 5. Run Controlled Evolution Governance Pipeline Self-Verification
  const coinSha = crypto.createHash('sha256').update(fs.readFileSync(coinGlbPath)).digest('hex');
  const instSha = crypto.createHash('sha256').update(fs.readFileSync(instGlbPath)).digest('hex');
  const combinedArtifactSha = crypto.createHash('sha256').update(`${coinSha}|${instSha}`).digest('hex');

  const govDb = path.join(absOut, 'controlled_evolution.sqlite');
  for (const s of ['', '-wal', '-shm']) {
    if (fs.existsSync(`${govDb}${s}`)) fs.unlinkSync(`${govDb}${s}`);
  }
  const pipeline = new ControlledEvolutionPipeline(govDb);
  const governanceVerification = pipeline.runGovernanceSelfVerification(combinedArtifactSha);
  pipeline.close();

  const manifest = {
    schemaVersion: '2.0.0',
    engine: 'PROVADIA EVOLUTION — Living Signature 29-World Gateway Factory v2.0.0',
    targetWebsite: 'https://provadiacoin.com (ISOLATED DEVELOPMENT PREVIEW — ALL 29 WORLDS — ZERO LIVE DEPLOYMENT)',
    createdAtIso: new Date().toISOString(),
    buildDurationMs: Date.now() - t0,
    canonical29Worlds: CANONICAL_29_WORLDS.map((w) => ({
      ringIndex: w.ringIndex,
      worldId: w.worldId,
      waCode: w.waCode,
      name: w.name,
      primaryFunction: w.primaryFunction,
      securityZone: w.securityZone,
      status: w.status,
      evolutionDepartments: w.evolutionDepartments,
    })),
    founderFlowOriginalsUsed: texMeta,
    solnikPreservation: {
      canonicalIdentity: LIVE_SOLNIK_CANONICAL_MANIFEST.canonicalIdentity,
      hostedBrainEndpoint: LIVE_SOLNIK_CANONICAL_MANIFEST.hostedInfrastructure.brainEndpoint,
      contract: LIVE_SOLNIK_CANONICAL_MANIFEST.contractStandard,
      liveHostedServicesUntouched: true,
    },
    existingProvadiacoinServicesPreserved: [
      { label: 'The Mint', path: '/listings/mint.html', layer: 2 },
      { label: 'Marketplace', path: '/catalogue/', layer: 19 },
      { label: 'The Coin', path: '/coin/', layer: 31 },
      { label: 'The Record', path: '/record/', layer: 9 },
      { label: 'The Forum (Agora)', path: '/agora/', layer: 4 },
      { label: 'The Grand Library / Eternal Archive', path: '/grand-library/', layer: 1 },
      { label: 'Observatory Intelligence', path: '/worlds/#w07', layer: 7 },
      { label: 'Sovereign Estates & Digital City', path: '/worlds/#w18', layer: 18 },
      { label: 'The Sovereign Shield', path: '/worlds/#w29', layer: 29 },
    ],
    glbs: {
      livingCoin31: {
        file: 'provadia_living_coin_31.glb',
        bytes: fs.statSync(coinGlbPath).size,
        sha256: coinSha,
        nodeCount: coinGlbInfo.nodeCount,
        meshCount: coinGlbInfo.meshCount,
      },
      observatoryInstrument: {
        file: 'observatory_instrument.glb',
        bytes: fs.statSync(instGlbPath).size,
        sha256: instSha,
        nodeCount: instGlbInfo.nodeCount,
        meshCount: instGlbInfo.meshCount,
      },
    },
    layers: layersMeta,
    instrumentParts: instParts.map(({ id, label, restPos, unfoldOffset, unfoldRot }) => ({ id, label, restPos, unfoldOffset, unfoldRot })),
    governanceVerification,
  };

  const manifestPath = path.join(absOut, 'living_gateway_manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const htmlPath = path.join(absOut, 'index.html');
  fs.writeFileSync(htmlPath, buildLivingGatewayHtml(manifest), 'utf8');

  return { outDir: absOut, viewerPath: htmlPath, manifestPath, manifest };
}

function buildLivingGatewayHtml(manifest) {
  const safeManifest = JSON.stringify(manifest).replace(/</g, '\\u003c');
  const safeShaders = JSON.stringify(LIVING_SIGNATURE_SHADERS).replace(/</g, '\\u003c');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="icon" href="data:," />
<title>PROVADIA — The Living Civilization (EVOLUTION Isolated Gateway Preview)</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: #020306; color: #f6ead2; font-family: 'Georgia', 'Times New Roman', serif; }
  #stage { position: fixed; inset: 0; width: 100vw; height: 100vh; display: block; cursor: grab; }
  #stage:active { cursor: grabbing; }

  /* Whisper-thin cinematic header — ZERO dashboard panels! */
  #cinema-header {
    position: fixed; top: 18px; left: 22px; right: 22px; z-index: 20;
    display: flex; justify-content: space-between; align-items: center; pointer-events: none;
  }
  .brand-title {
    letter-spacing: 5px; font-size: 15px; font-weight: 600; color: #ebc775;
    text-shadow: 0 0 18px rgba(235, 199, 117, 0.35);
  }
  .brand-sub {
    font-family: 'Segoe UI', system-ui, sans-serif; font-size: 10px; letter-spacing: 2.2px;
    color: rgba(162, 224, 240, 0.80); margin-top: 3px; text-transform: uppercase;
  }
  .header-pills { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; pointer-events: auto; }
  .whisper-pill {
    background: rgba(6, 10, 18, 0.55); border: 1px solid rgba(235, 199, 117, 0.32);
    color: #e8d8b0; border-radius: 999px; padding: 5px 10px; font-size: 10px;
    font-family: 'Segoe UI', system-ui, sans-serif; letter-spacing: 0.6px; cursor: pointer;
    backdrop-filter: blur(6px); transition: border-color 0.25s, color 0.25s; white-space: nowrap;
  }
  .whisper-pill:hover, .whisper-pill:focus-visible { border-color: #24f0ff; color: #24f0ff; outline: none; }

  /* Diegetic Spatial Hologram Overlay (ONLY appears when instrument unfolds — zero conventional dashboard!) */
  #spatial-hologram {
    position: fixed; right: 26px; top: 50%; transform: translateY(-50%); z-index: 22;
    width: min(330px, 86vw); opacity: 0; pointer-events: none; transition: opacity 0.45s ease;
    background: radial-gradient(circle at top right, rgba(16, 46, 68, 0.72), rgba(4, 9, 18, 0.82));
    border: 1px solid rgba(36, 240, 255, 0.55); border-radius: 12px; padding: 15px 16px;
    box-shadow: 0 0 28px rgba(36, 240, 255, 0.16), inset 0 0 24px rgba(235, 199, 117, 0.08);
    backdrop-filter: blur(10px);
  }
  #spatial-hologram.visible { opacity: 1; pointer-events: auto; }
  .holo-code { font-family: Consolas, monospace; font-size: 10px; color: #24f0ff; letter-spacing: 1.6px; }
  .holo-title { font-size: 15px; color: #f3d284; margin: 4px 0 6px; }
  .holo-desc { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11.5px; color: #cce7f0; line-height: 1.45; margin-bottom: 10px; }
  .holo-readout {
    font-family: Consolas, monospace; font-size: 11px; color: #8af7ff;
    border-top: 1px solid rgba(36, 240, 255, 0.25); border-bottom: 1px solid rgba(36, 240, 255, 0.25);
    padding: 8px 0; margin-bottom: 10px; line-height: 1.5;
  }
  .holo-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .holo-act {
    flex: 1; min-width: 120px; background: rgba(14, 34, 52, 0.78); color: #e8fcff;
    border: 1px solid rgba(36, 240, 255, 0.52); border-radius: 8px; padding: 7px 10px;
    font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; cursor: pointer;
  }
  .holo-act.gold { border-color: rgba(240, 194, 89, 0.78); color: #ffe7a8; }
  .holo-act:hover { background: rgba(36, 240, 255, 0.22); }

  /* Minimal cinematic bottom whisper prompt */
  #cinema-whisper {
    position: fixed; left: 22px; right: 22px; bottom: 18px; z-index: 20;
    display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; pointer-events: none;
  }
  #beat-caption {
    max-width: 680px; background: rgba(4, 7, 13, 0.52); border-left: 2px solid #ebc775;
    padding: 8px 14px; backdrop-filter: blur(6px);
  }
  #beat-title { font-size: 13px; color: #f3d284; letter-spacing: 1px; }
  #beat-hint { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; color: #a9ccd8; margin-top: 2px; }
  #world-banner {
    position: fixed; left: 50%; top: 74px; transform: translateX(-50%); z-index: 22;
    opacity: 0; pointer-events: none; transition: opacity 0.45s ease; text-align: center;
    background: rgba(4, 10, 20, 0.78); border: 1px solid rgba(36, 240, 255, 0.6);
    border-radius: 999px; padding: 8px 22px; backdrop-filter: blur(8px);
  }
  #world-banner.visible { opacity: 1; pointer-events: auto; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }

  @media (max-width: 640px) {
    #cinema-header { top: 10px; left: 12px; right: 12px; flex-direction: column; align-items: flex-start; gap: 6px; }
    .brand-title { font-size: 12.5px; letter-spacing: 3px; }
    #spatial-hologram { right: 12px; left: 12px; width: auto; top: auto; bottom: 78px; transform: none; }
    #cinema-whisper { left: 12px; right: 12px; bottom: 10px; }
  }
</style>
<script type="importmap">
{
  "imports": {
    "three": "./vendor/three/build/three.module.js",
    "three/addons/": "./vendor/three/examples/jsm/"
  }
}
</script>
</head>
<body>
<canvas id="stage" aria-label="Interactive 3D PROVADIA Living Coin and 31-Layer Civilization Gateway"></canvas>
<div id="aria-live" class="sr-only" aria-live="polite"></div>

<header id="cinema-header">
  <div>
    <div class="brand-title">PROVADIA · THE LIVING CIVILIZATION</div>
    <div class="brand-sub">EVOLUTION Manufacturing Preview · 29 Worlds · Solnik MCR-0150 Preserved · Zero Live Deployment</div>
  </div>
  <nav class="header-pills" aria-label="Gateway Accessibility Controls">
    <button class="whisper-pill" id="btn-prev-world" type="button" aria-label="Previous World">‹ World</button>
    <button class="whisper-pill" id="btn-cycle-beat" type="button">Awaken Coin</button>
    <button class="whisper-pill" id="btn-next-world" type="button" aria-label="Next World">World ›</button>
    <button class="whisper-pill" id="btn-solnik" type="button" aria-pressed="false">Solnik MCR-0150</button>
    <button class="whisper-pill" id="btn-reduced" type="button" aria-pressed="false">Reduced Motion: Off</button>
    <button class="whisper-pill" id="btn-audio" type="button" aria-pressed="false">Sound: Off</button>
  </nav>
</header>

<div id="world-banner" role="status">
  <span id="world-banner-text" style="font-family:Consolas,monospace;font-size:11px;color:#24f0ff;letter-spacing:1.4px;">DIMENSIONAL PORTAL ACTIVE · WORLD 07 — OBSERVATORY INTELLIGENCE</span>
  <button class="whisper-pill" id="btn-return-cylinder" type="button" style="margin-left:12px;">Return &amp; Reassemble</button>
</div>

<aside id="solnik-preview" aria-label="Solnik MCR-0150 LCIA/FCES Offline Preview" style="position:fixed;left:22px;top:74px;z-index:24;width:min(360px,calc(100vw - 44px));background:radial-gradient(circle at top left,rgba(14,34,54,0.92),rgba(4,9,18,0.95));border:1px solid rgba(235,199,117,0.62);border-radius:14px;padding:12px 14px;backdrop-filter:blur(10px);display:none;pointer-events:auto;">
  <div style="font-family:Consolas,monospace;font-size:10px;letter-spacing:1.4px;color:#f3d284;margin-bottom:4px;">SOLNIK · MCR-0150 · LCIA-FCES-v1.1 · SYNTHETIC_OFFLINE_FALLBACK</div>
  <div id="solnik-preview-body" style="font-family:'Segoe UI',system-ui,sans-serif;font-size:11.5px;line-height:1.45;color:#d9f3fa;">
    Hosted Solnik Brain (wss://brain.provadiacoin.com/v1/solnik) is preserved untouched. Zero live metered calls made in isolated preview.
  </div>
</aside>

<aside id="spatial-hologram" aria-label="Active World Living Instrument Spatial Readout">
  <div class="holo-code" id="holo-code">W07 · WA10 · ANTIKYTHERA CELESTIAL ASTROLABE</div>
  <div class="holo-title" id="holo-title">Observatory Intelligence Instrument</div>
  <div class="holo-desc" id="holo-desc">Emerged directly from Stratum 07 of the living cylinder. Operates live Keplerian orbital mechanics &amp; verified EVOLUTION telemetry without conventional dashboard chrome.</div>
  <div class="holo-readout" id="holo-readout">
    TARGET ORBIT: Mars (a = 1.524 AU)<br/>
    KEPLER PERIOD: 1.8814 Earth yr · V = 24.13 km/s<br/>
    OBSERVATORY CORPUS: 15 docs · 282 graph edges
  </div>
  <div class="holo-actions">
    <button class="holo-act" id="btn-solve-orbit" type="button">Operate Instrument</button>
    <button class="holo-act gold" id="btn-open-portal" type="button">Open World Portal</button>
  </div>
</aside>

<footer id="cinema-whisper">
  <div id="beat-caption">
    <div id="beat-title">BEAT 1 · THE AWAKENING OF THE COIN</div>
    <div id="beat-hint">Touch the golden coin (or press Space) to unlock the 31-layer civilization cylinder.</div>
  </div>
  <div id="fps-whisper" style="font-family:Consolas,monospace;font-size:10px;color:rgba(155,215,235,0.75);">BOOTING...</div>
</footer>

<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const MANIFEST = ${safeManifest};
const SHADERS = ${safeShaders};

const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020306);
scene.fog = new THREE.FogExp2(0x020306, 0.026);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.36;

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(0.0, 2.25, 2.55);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(0, 0.05, 0);

// Dramatic Museum-Grade Antique-Gold & Electric-Blue Lighting Rig
const keyLight = new THREE.DirectionalLight(0xffdca0, 2.15);
keyLight.position.set(4.5, 6.2, 5.0);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xd99234, 1.45);
rimLight.position.set(-5.0, 2.5, -4.5);
scene.add(rimLight);

const cyanCoreLight = new THREE.PointLight(0x24f0ff, 2.0, 12);
cyanCoreLight.position.set(0, 0.2, 0.6);
scene.add(cyanCoreLight);

// UnrealBloomPass tuned strictly to luminous cyan energy & bright gold specular highlights
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.32, 0.36, 0.88);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Volumetric Cosmic Starfield & Golden Dust Dimension
const starPos = [];
for (let i = 0; i < 640; i++) {
  const th = (i * 2.39996) % (Math.PI * 2);
  const ph = Math.acos(1 - 2 * ((i + 0.5) / 640));
  const r = 14 + (i % 9) * 3.2;
  starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const starPoints = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xbfe8ff, size: 0.08, transparent: true, opacity: 0.72 }));
scene.add(starPoints);

// Electric-Blue Living Intelligence Helical Energy Spine inside Cylinder
const spineUniforms = { uTime: { value: 0 }, uIntensity: { value: 0.0 } };
const spineMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(0.28, 0.28, 4.15, 28, 1, true),
  new THREE.ShaderMaterial({
    vertexShader: SHADERS.energySpineVertex,
    fragmentShader: SHADERS.energySpineFragment,
    uniforms: spineUniforms,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  })
);
spineMesh.position.set(0, 0.05, 0);
scene.add(spineMesh);

// Doctor-Strange-Inspired Original PROVADIA Dimensional Mandala Portal Ring (positioned clear of the 31-layer cylinder!)
const portalUniforms = { uTime: { value: 0 }, uOpen: { value: 0.0 } };
const portalMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(4.2, 4.2),
  new THREE.ShaderMaterial({
    vertexShader: SHADERS.mandalaPortalVertex,
    fragmentShader: SHADERS.mandalaPortalFragment,
    uniforms: portalUniforms,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  })
);
portalMesh.position.set(4.2, 0.30, -1.6);
portalMesh.scale.setScalar(0.01);
scene.add(portalMesh);

// Observatory Dimension Constellation Rings (appear cleanly behind the glowing Mandala Portal!)
const observatoryRealm = new THREE.Group();
const realmMat = new THREE.MeshStandardMaterial({ color: 0x24f0ff, emissive: 0x10a4cc, emissiveIntensity: 1.35, metalness: 0.7, roughness: 0.2 });
const realmGoldMat = new THREE.MeshStandardMaterial({ color: 0xe6b852, emissive: 0x6b4508, emissiveIntensity: 0.65, metalness: 0.9, roughness: 0.25 });
for (let i = 0; i < 4; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.7 + i * 0.75, 0.032, 14, 64), i % 2 === 0 ? realmMat : realmGoldMat);
  ring.rotation.set(i * 0.48, i * 0.62, 0.2);
  observatoryRealm.add(ring);
}
const realmStarCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), realmMat);
observatoryRealm.add(realmStarCore);
observatoryRealm.position.set(4.2, 0.30, -4.6);
observatoryRealm.visible = false;
scene.add(observatoryRealm);

// Load Founder's 1024x1024 Google Flow PBR Textures + Bronze Micro-Normal
const texLoader = new THREE.TextureLoader();
let loadedTextureCount = 0;
function loadPbrTex(rel, isSrgb = false, flipY = false) {
  const t = texLoader.load(rel, () => { loadedTextureCount++; });
  if (isSrgb) t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = flipY;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const coinAlbedoTex = loadPbrTex('./textures/coin_flow_albedo.png', true, false);
const coinNormalTex = loadPbrTex('./textures/coin_flow_normal.png', false, false);
const coinRoughTex = loadPbrTex('./textures/coin_flow_roughness.png', false, false);
const coinEmissiveTex = loadPbrTex('./textures/coin_flow_emissive.png', true, false);
const bronzeMicroNorm = loadPbrTex('./textures/bronze_micro_normal.png', false, true);
bronzeMicroNorm.repeat.set(3, 3);

// Load Genuine Editable glTF 2.0 31-Layer Coin + W07 Observatory Instrument
const coinGroup = new THREE.Group();
scene.add(coinGroup);
const layerNodes = [];
let coinFaceMat = null;

const instGroup = new THREE.Group();
instGroup.visible = false;
scene.add(instGroup);
const instPartNodes = [];

const gltfLoader = new GLTFLoader();
let coinReady = false, instReady = false;

gltfLoader.load('./provadia_living_coin_31.glb', (gltf) => {
  coinGroup.add(gltf.scene);
  gltf.scene.traverse((obj) => {
    const meta = MANIFEST.layers.find((l) => l.id === obj.name);
    if (meta) {
      layerNodes.push({ node: obj, meta });
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        if (meta.id === 'layer_30_signin_cap') {
          obj.material.map = coinAlbedoTex;
          obj.material.normalMap = coinNormalTex;
          obj.material.normalScale = new THREE.Vector2(1.4, 1.4);
          obj.material.roughnessMap = coinRoughTex;
          obj.material.emissiveMap = coinEmissiveTex;
          obj.material.emissive = new THREE.Color(0x24f0ff);
          obj.material.emissiveIntensity = 0.25;
          obj.material.color.setHex(0xffffff);
          obj.material.metalness = 0.88;
          coinFaceMat = obj.material;
        } else {
          obj.material.normalMap = bronzeMicroNorm;
          obj.material.normalScale = new THREE.Vector2(0.85, 0.85);
        }
        obj.material.needsUpdate = true;
      }
    }
  });
  coinReady = true;
  if (coinReady && instReady) window.__EVOLUTION_GATEWAY_READY__ = true;
});

gltfLoader.load('./observatory_instrument.glb', (gltf) => {
  instGroup.add(gltf.scene);
  gltf.scene.traverse((obj) => {
    const meta = MANIFEST.instrumentParts.find((p) => p.id === obj.name);
    if (meta) {
      instPartNodes.push({ node: obj, meta });
      if (obj.isMesh && obj.material && meta.id !== 'inst_cyan_crystal_core') {
        obj.material = obj.material.clone();
        obj.material.normalMap = bronzeMicroNorm;
        obj.material.normalScale = new THREE.Vector2(0.75, 0.75);
        obj.material.needsUpdate = true;
      }
    }
  });
  instReady = true;
  if (coinReady && instReady) window.__EVOLUTION_GATEWAY_READY__ = true;
});

// Procedural Gesture-Gated Web Audio Atmosphere (Zero external audio files!)
let audioCtx = null, audioOn = false;
function playHarmonicCue(freq = 220, dur = 0.25) {
  if (!audioOn) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.48, audioCtx.currentTime + dur);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch { /* ignore */ }
}

// 7-Beat Mechanical Choreography State Machine
// Beats: 'closed_coin' -> 'cylinder_31' -> 'instrument_unfold' -> 'portal_world'
const state = {
  beat: 'closed_coin',
  cylinderP: 0, cylinderTarget: 0,
  emergeP: 0, emergeTarget: 0,
  unfoldP: 0, unfoldTarget: 0,
  portalP: 0, portalTarget: 0,
  reducedMotion: false,
  selectedLayerNumber: 7, // W07 Observatory Intelligence
  orbitIndex: 0,
  liveComputationsRun: 0,
};

const ORBIT_TARGETS = [
  { name: 'Mars', aAU: 1.524 },
  { name: 'Jupiter', aAU: 5.204 },
  { name: 'Ceres', aAU: 2.767 },
  { name: 'Saturn', aAU: 9.582 },
];

const CANONICAL_WORLDS = MANIFEST.canonical29Worlds || [];
const visitedWorldRings = new Set([7]);
state.activeWorldRingIndex = 7;
state.solnikPreviewOpen = false;

function getActiveWorld() {
  return CANONICAL_WORLDS.find((w) => w.ringIndex === state.activeWorldRingIndex) || CANONICAL_WORLDS[6] || {
    ringIndex: 7, worldId: 'W07_OBSERVATORY_INTELLIGENCE', waCode: 'WA10', name: 'Observatory Intelligence',
    primaryFunction: 'Scientific computation (SymPy+Pint) & verified telemetry', securityZone: 'READ_ONLY_VERIFIED_TELEMETRY', status: 'ACTIVE_MANUFACTURING_READY', evolutionDepartments: [6, 11, 16, 18, 20, 25],
  };
}

function updateWorldSpatialUI() {
  const w = getActiveWorld();
  const num = String(w.ringIndex).padStart(2, '0');
  document.getElementById('holo-code').textContent = 'W' + num + ' · ' + w.waCode + ' · ' + w.securityZone;
  document.getElementById('holo-title').textContent = 'World ' + num + ' — ' + w.name;
  document.getElementById('holo-desc').textContent = 'Emerged from Stratum ' + num + ' of the 31-layer cylinder. ' + w.primaryFunction;
  document.getElementById('world-banner-text').textContent = 'DIMENSIONAL PORTAL ACTIVE · WORLD ' + num + ' — ' + w.name.toUpperCase();
  document.getElementById('solnik-preview-body').innerHTML = [
    '<strong>Active Stratum:</strong> World ' + num + ' — ' + w.name + ' (' + w.waCode + ')',
    '<strong>Status:</strong> ' + w.status + ' · Depts [' + (w.evolutionDepartments || []).join(', ') + ']',
    '<strong>Hosted Solnik Brain:</strong> wss://brain.provadiacoin.com/v1/solnik (PRESERVED — 0 live calls)',
    '<strong>Rule:</strong> One Solnik (MCR-0150) across all 29 worlds; never touches money or forks visitor memory.',
  ].join('<br/>');
}

function selectWorld(ringIndex) {
  const clamped = ((Number(ringIndex) - 1 + 29) % 29) + 1;
  state.activeWorldRingIndex = clamped;
  visitedWorldRings.add(clamped);
  updateWorldSpatialUI();
  computeKeplerOrbit(state.orbitIndex);
  if (state.beat === 'cylinder_31') {
    const w = getActiveWorld();
    announce('BEAT 2 · STRATUM ' + String(w.ringIndex).padStart(2, '0') + ' SELECTED — ' + w.name.toUpperCase(), w.primaryFunction, 'Emerge W' + String(w.ringIndex).padStart(2, '0') + ' Instrument');
  } else if (state.beat === 'instrument_unfold') {
    const w = getActiveWorld();
    announce('BEAT 3–5 · WORLD ' + String(w.ringIndex).padStart(2, '0') + ' LIVING INSTRUMENT UNFOLDED', w.name + ' (' + w.waCode + ') — Operate instrument or open Dimensional Mandala Portal.', 'Open World Portal');
  } else if (state.beat === 'portal_world') {
    const w = getActiveWorld();
    announce('BEAT 6 · DIMENSIONAL PORTAL — WORLD ' + String(w.ringIndex).padStart(2, '0') + ' ' + w.name.toUpperCase(), 'Inside ' + w.name + ' dimension. Press Return & Reassemble (or Escape) to collapse to coin.', 'Return & Reassemble');
  }
  playHarmonicCue(220 + clamped * 11, 0.22);
  return getActiveWorld();
}

function toggleSolnikPreview(forceState = null) {
  state.solnikPreviewOpen = forceState === null ? !state.solnikPreviewOpen : Boolean(forceState);
  document.getElementById('solnik-preview').style.display = state.solnikPreviewOpen ? 'block' : 'none';
  document.getElementById('btn-solnik').setAttribute('aria-pressed', String(state.solnikPreviewOpen));
  updateWorldSpatialUI();
  return state.solnikPreviewOpen;
}

function computeKeplerOrbit(idx) {
  const w = getActiveWorld();
  const o = ORBIT_TARGETS[idx % ORBIT_TARGETS.length];
  const periodYr = Math.pow(o.aAU, 1.5);
  const velKmS = 29.78 / Math.sqrt(o.aAU);
  state.liveComputationsRun++;
  const lines = [
    'WORLD ' + String(w.ringIndex).padStart(2, '0') + ': ' + w.name + ' (' + w.status + ')',
    'INSTRUMENT SOLVER: ' + o.name + ' · T = ' + periodYr.toFixed(4) + ' yr · V = ' + velKmS.toFixed(2) + ' km/s',
    'GOVERNANCE: ' + w.securityZone + ' · SOLNIK MCR-0150 (0 LIVE CALLS)',
  ];
  document.getElementById('holo-readout').innerHTML = lines.join('<br/>');
  return { worldId: w.worldId, ringIndex: w.ringIndex, planet: o.name, periodYr: Number(periodYr.toFixed(4)), velocityKmS: Number(velKmS.toFixed(2)) };
}
updateWorldSpatialUI();

const camGoalPos = new THREE.Vector3(0.15, 2.35, 3.15);
const camGoalTgt = new THREE.Vector3(0, 0.05, 0);

function announce(title, hint, btnLabel) {
  document.getElementById('beat-title').textContent = title;
  document.getElementById('beat-hint').textContent = hint;
  document.getElementById('btn-cycle-beat').textContent = btnLabel;
  document.getElementById('aria-live').textContent = title + '. ' + hint;
}

function setBeat(beat, immediate = false) {
  state.beat = beat;
  document.getElementById('spatial-hologram').classList.toggle('visible', beat === 'instrument_unfold');
  document.getElementById('world-banner').classList.toggle('visible', beat === 'portal_world');

  const isPortrait = window.innerHeight > window.innerWidth;
  if (beat === 'closed_coin') {
    state.cylinderTarget = 0; state.emergeTarget = 0; state.unfoldTarget = 0; state.portalTarget = 0;
    camGoalPos.set(0.0, isPortrait ? 3.2 : 2.15, isPortrait ? 3.8 : 2.35); camGoalTgt.set(0, 0.04, 0);
    announce('BEAT 1 · THE AWAKENING OF THE COIN', 'Touch the golden coin (or press Space) to unlock the 31-layer civilization cylinder.', 'Awaken Coin');
    playHarmonicCue(196, 0.30);
  } else if (beat === 'cylinder_31') {
    state.cylinderTarget = 1; state.emergeTarget = 0; state.unfoldTarget = 0; state.portalTarget = 0;
    camGoalPos.set(0.25, 0.85, isPortrait ? 11.4 : 7.55); camGoalTgt.set(0, 0.12, 0);
    announce('BEAT 2 · THE 31-LAYER LIVING CYLINDER', '29 Canonical Worlds + Layer 30 Sign-In + Layer 31 Market separated. Activate W07 Observatory.', 'Emerge W07 Instrument');
    playHarmonicCue(261.6, 0.35);
  } else if (beat === 'instrument_unfold') {
    state.cylinderTarget = 1; state.emergeTarget = 1; state.unfoldTarget = 1; state.portalTarget = 0;
    camGoalPos.set(2.35, 0.55, isPortrait ? 6.2 : 4.25); camGoalTgt.set(1.85, 0.18, 0.35);
    computeKeplerOrbit(state.orbitIndex);
    announce('BEAT 3–5 · W07 OBSERVATORY ASTROLABE UNFOLDED', 'Operate the live Keplerian solver or open the Dimensional Mandala Portal into World 07.', 'Open World Portal');
    playHarmonicCue(329.6, 0.35);
  } else if (beat === 'portal_world') {
    state.cylinderTarget = 1; state.emergeTarget = 1; state.unfoldTarget = 1; state.portalTarget = 1;
    camGoalPos.set(4.2, 0.42, 3.15); camGoalTgt.set(4.2, 0.30, -4.6);
    announce('BEAT 6 · DIMENSIONAL PORTAL — WORLD 07 OBSERVATORY', 'Inside the Observatory Dimension. Press Return & Reassemble (or Escape) to collapse back to the coin.', 'Return & Reassemble');
    playHarmonicCue(440, 0.45);
  }

  if (immediate || state.reducedMotion) {
    state.cylinderP = state.cylinderTarget;
    state.emergeP = state.emergeTarget;
    state.unfoldP = state.unfoldTarget;
    state.portalP = state.portalTarget;
    camera.position.copy(camGoalPos);
    controls.target.copy(camGoalTgt);
    applyKinematics(0);
    controls.update();
    composer.render();
  }
}

function applyKinematics(t) {
  const cp = state.cylinderP;
  const ep = state.emergeP;
  const up = state.unfoldP;
  const pp = state.portalP;

  // Coin tilts smoothly toward the visitor when closed so the Founder's real Flow PROVADIA face shines unobstructed, then stands upright as the 31-layer cylinder!
  coinGroup.rotation.x = (1 - cp) * 0.52;
  coinGroup.rotation.y = state.reducedMotion ? 0 : (cp > 0.05 ? t * (0.18 - ep * 0.10) : Math.sin(t * 0.55) * 0.12);
  if (coinFaceMat) coinFaceMat.emissiveIntensity = 0.18 + cp * 0.90 + Math.sin(t * 2.5) * 0.08;

  for (const item of layerNodes) {
    const m = item.meta;
    const isInnerStratum = m.layerNumber >= 1 && m.layerNumber <= 29;
    const y = m.closedY + (m.cylinderY - m.closedY) * cp;
    const scXZ = m.closedScale + (1.0 - m.closedScale) * cp;
    const scY = isInnerStratum ? (0.12 + 0.88 * cp) : 1.0;
    item.node.position.set(0, y, 0);
    item.node.scale.set(scXZ, scY, scXZ);
    item.node.visible = isInnerStratum ? (cp > 0.03) : true;
    if (!state.reducedMotion && cp > 0.05 && m.layerNumber <= 28) {
      item.node.rotation.y = (m.layerNumber % 2 === 0 ? 1 : -1) * t * 0.14 * cp;
    } else if (cp <= 0.001) {
      item.node.rotation.y = 0;
    }
  }

  spineUniforms.uTime.value = t;
  spineUniforms.uIntensity.value = cp * 0.95;

  // Emerge active world's Living Mechanical Instrument out of its exact stratum on the 31-layer cylinder!
  instGroup.visible = ep > 0.02;
  const activeLayerY = -1.78 + Math.min(28, Math.max(0, state.activeWorldRingIndex - 1)) * 0.122;
  const worldTilt = ((state.activeWorldRingIndex - 7) * 0.11) * ep;
  instGroup.position.set(ep * 1.95, activeLayerY + ep * (0.20 - activeLayerY), ep * 0.45);
  instGroup.scale.setScalar(0.18 + ep * 0.84);
  instGroup.rotation.x = worldTilt;
  instGroup.rotation.y = state.reducedMotion ? (0.3 + state.activeWorldRingIndex * 0.14) : (t * 0.25 + state.activeWorldRingIndex * 0.14) * ep;

  for (const p of instPartNodes) {
    const r = p.meta.restPos, o = p.meta.unfoldOffset, rot = p.meta.unfoldRot;
    const worldPhase = (state.activeWorldRingIndex % 5) * 0.18 * up;
    p.node.position.set(r[0] + o[0] * up, r[1] + o[1] * up, r[2] + o[2] * up);
    p.node.rotation.set(rot[0] * up + worldPhase, rot[1] * up, rot[2] * up);
  }

  // Dimensional Mandala Portal & Observatory Realm
  portalUniforms.uTime.value = t;
  portalUniforms.uOpen.value = pp;
  portalMesh.scale.setScalar(Math.max(0.01, pp * 1.25));
  observatoryRealm.visible = pp > 0.15;
  observatoryRealm.rotation.y = t * 0.22;
  observatoryRealm.rotation.z = t * 0.08;
}

// Raycast click directly on the floating coin to awaken without needing buttons!
const raycaster = new THREE.Raycaster();
const ptr = new THREE.Vector2();
canvas.addEventListener('click', (ev) => {
  ptr.x = (ev.clientX / window.innerWidth) * 2 - 1;
  ptr.y = -(ev.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(ptr, camera);
  if (raycaster.intersectObject(coinGroup, true).length > 0) {
    if (state.beat === 'closed_coin') setBeat('cylinder_31');
    else if (state.beat === 'cylinder_31') setBeat('instrument_unfold');
  }
});

// UI & Full Accessible Keyboard Controls (All 29 Canonical Worlds + Solnik MCR-0150 Preview)
document.getElementById('btn-prev-world').onclick = () => selectWorld(state.activeWorldRingIndex - 1);
document.getElementById('btn-next-world').onclick = () => selectWorld(state.activeWorldRingIndex + 1);
document.getElementById('btn-solnik').onclick = () => toggleSolnikPreview();
document.getElementById('btn-cycle-beat').onclick = () => {
  if (state.beat === 'closed_coin') setBeat('cylinder_31');
  else if (state.beat === 'cylinder_31') setBeat('instrument_unfold');
  else if (state.beat === 'instrument_unfold') setBeat('portal_world');
  else setBeat('closed_coin');
};
document.getElementById('btn-solve-orbit').onclick = () => {
  state.orbitIndex = (state.orbitIndex + 1) % ORBIT_TARGETS.length;
  computeKeplerOrbit(state.orbitIndex);
  playHarmonicCue(392, 0.20);
};
document.getElementById('btn-open-portal').onclick = () => setBeat('portal_world');
document.getElementById('btn-return-cylinder').onclick = () => setBeat('closed_coin');
document.getElementById('btn-reduced').onclick = (e) => {
  state.reducedMotion = !state.reducedMotion;
  e.target.textContent = 'Reduced Motion: ' + (state.reducedMotion ? 'On' : 'Off');
  e.target.setAttribute('aria-pressed', String(state.reducedMotion));
};
document.getElementById('btn-audio').onclick = (e) => {
  audioOn = !audioOn;
  e.target.textContent = 'Sound: ' + (audioOn ? 'On' : 'Off');
  e.target.setAttribute('aria-pressed', String(audioOn));
  if (audioOn) playHarmonicCue(293.7, 0.3);
};

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') document.getElementById('btn-cycle-beat').click();
  if (e.code === 'ArrowRight') selectWorld(state.activeWorldRingIndex + 1);
  if (e.code === 'ArrowLeft') selectWorld(state.activeWorldRingIndex - 1);
  if (e.code === 'KeyS') toggleSolnikPreview();
  if (e.code === 'Escape') setBeat('closed_coin');
  if (e.code === 'KeyR') document.getElementById('btn-reduced').click();
  if (e.code === 'KeyM') document.getElementById('btn-audio').click();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
let fpsSum = 0, fpsCount = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (dt > 0.001) { fpsSum += 1 / dt; fpsCount++; }

  const lerpK = state.reducedMotion ? 1.0 : Math.min(1, dt * 3.4);
  state.cylinderP += (state.cylinderTarget - state.cylinderP) * lerpK;
  state.emergeP += (state.emergeTarget - state.emergeP) * lerpK;
  state.unfoldP += (state.unfoldTarget - state.unfoldP) * lerpK;
  state.portalP += (state.portalTarget - state.portalP) * lerpK;

  camera.position.lerp(camGoalPos, lerpK);
  controls.target.lerp(camGoalTgt, lerpK);

  applyKinematics(t);
  controls.update();
  composer.render();

  const avgFps = fpsCount > 0 ? (fpsSum / fpsCount).toFixed(1) : '60.0';
  document.getElementById('fps-whisper').textContent = '31 STRATA · ' + avgFps + ' FPS · ZERO DASHBOARD';
}
animate();

function measureReturnErrorMeters() {
  let maxErr = 0;
  for (const item of layerNodes) {
    maxErr = Math.max(maxErr, Math.abs(item.node.position.y - item.meta.closedY));
  }
  for (const p of instPartNodes) {
    const r = p.meta.restPos;
    maxErr = Math.max(maxErr, Math.hypot(p.node.position.x - r[0], p.node.position.y - r[1], p.node.position.z - r[2]));
  }
  return Number(maxErr.toFixed(6));
}

window.__EVOLUTION_GATEWAY_API__ = {
  isReady: () => Boolean(window.__EVOLUTION_GATEWAY_READY__) && loadedTextureCount >= 5,
  setBeatImmediate: (beat) => { setBeat(beat, true); return window.__EVOLUTION_GATEWAY_API__.getStats(); },
  selectWorld: (ringIndex) => { selectWorld(ringIndex); applyKinematics(0); composer.render(); return window.__EVOLUTION_GATEWAY_API__.getStats(); },
  toggleSolnikPreview: (on) => { toggleSolnikPreview(on); return window.__EVOLUTION_GATEWAY_API__.getStats(); },
  solveNextOrbit: () => { state.orbitIndex = (state.orbitIndex + 1) % ORBIT_TARGETS.length; return computeKeplerOrbit(state.orbitIndex); },
  setReducedMotion: (on) => { state.reducedMotion = Boolean(on); document.getElementById('btn-reduced').setAttribute('aria-pressed', String(state.reducedMotion)); },
  getStats: () => ({
    beat: state.beat,
    layerCount: layerNodes.length,
    worldsAvailableCount: CANONICAL_WORLDS.length,
    activeWorldRingIndex: state.activeWorldRingIndex,
    activeWorldId: getActiveWorld().worldId,
    distinctWorldsVisitedCount: visitedWorldRings.size,
    solnikPreviewOpen: state.solnikPreviewOpen,
    instrumentPartCount: instPartNodes.length,
    loadedTextureCount,
    cylinderP: Number(state.cylinderP.toFixed(3)),
    emergeP: Number(state.emergeP.toFixed(3)),
    unfoldP: Number(state.unfoldP.toFixed(3)),
    portalP: Number(state.portalP.toFixed(3)),
    observatoryRealmVisible: observatoryRealm.visible,
    reducedMotion: state.reducedMotion,
    liveComputationsRun: state.liveComputationsRun,
    returnErrorMeters: measureReturnErrorMeters(),
    averageFps: fpsCount > 0 ? Number((fpsSum / fpsCount).toFixed(1)) : 60,
    horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
  }),
  recordShowcaseWebm: (durationMs = 5200) => new Promise((resolve, reject) => {
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 2_800_000 });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    recorder.onerror = (e) => reject(e.error || new Error('MediaRecorder error'));
    recorder.onstop = async () => {
      const blob = new Blob(chunks, { type: mimeType });
      const ab = await blob.arrayBuffer();
      const bytes = new Uint8Array(ab);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      resolve({ base64: btoa(bin), mimeType, bytes: bytes.length });
    };
    setBeat('closed_coin', true);
    recorder.start(120);
    const t0 = performance.now();
    const timer = setInterval(() => {
      const p = (performance.now() - t0) / durationMs;
      if (p > 0.16 && state.beat === 'closed_coin') setBeat('cylinder_31');
      if (p > 0.42 && state.beat === 'cylinder_31') setBeat('instrument_unfold');
      if (p > 0.68 && state.beat === 'instrument_unfold') setBeat('portal_world');
      if (p > 0.86 && state.beat === 'portal_world') setBeat('closed_coin');
      if (p >= 1.0) {
        clearInterval(timer);
        recorder.stop();
      }
    }, 60);
  }),
};
</script>
</body>
</html>`;
}
