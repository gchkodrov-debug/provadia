// PROVADIA v72 — Lane 1 Unified Domain Router & Engine Exports
// Engines:
//   EVOLUTION_5STAGE | USEE_001_BVH | OME_001_DIRECTOR | CES_001_SCENE |
//   GA1_PBR_ARCH | SACW_V2_OPTICS | GA1_06_INVOLUTE
// A PROVADIA Production.

import {
  EVOLUTION_STAGES,
  PERMITTED_LICENSES,
  DagCycleError,
  SpecValidationError,
  stage1SpecAst,
  stage2DagArchitect,
  stage3GoldenAngleVein,
  validateUgcAssetPack,
  stage4CodeAndUgcEmitter,
  stage5SandboxVerifier,
  runEvolution5Stage,
} from './evolution_5stage_engine.mjs';

import {
  BVHNode,
  buildParcelBVH,
  intersectRayAABB,
  checkSightline,
  bruteForceSightline,
  aabbSurfaceArea,
  aabbVolume,
  computeShoelacePolygon,
  computeParcelSetback,
  solveParcelFAR,
  computeSolarDirectionVector,
  solveSolarShadowEnvelope,
} from './usee001_bvh_solver.mjs';

import {
  OMNIFORGE_TOTAL_FRAMES,
  OMNIFORGE_FPS,
  OMNIFORGE_DURATION_SEC,
  PROVADIA_LIVING_SIGNATURE_7_STAGES,
  normalizeQuaternion,
  quaternionNorm,
  lookAtQuaternion,
  slerpQuaternion,
  evaluateCentripetalCatmullRom,
  compileOmniforgeTimeline,
  serializeOmniforgeJson,
  evaluateShotAtFrame,
  composeTRS4x4,
  multiplyMat4,
  serializeCesSceneGraph,
} from './ome001_ces001_director.mjs';

import {
  computeAreaWeightedVertexNormals,
  computeMeshSurfaceMetrics,
  generateGothicRibbedDome,
  evaluateCatenary,
  solveCatenaryParameter,
  generateCatenaryArchMesh,
  generateFlutedColumnMesh,
  generateGA1ArchitecturalMesh,
  DEFAULT_GERSTNER_SPECTRUM,
  evaluateGerstnerWaveSurface,
  computeSnellRefraction,
  computeFresnelOptics,
  SACW_V2_VERTEX_SHADER_GLSL,
  SACW_V2_FRAGMENT_SHADER_GLSL,
  involuteFunction,
  inverseInvoluteFunction,
  evaluateInvoluteCirclePoint,
  sampleInvoluteGearWheelContour,
  designInvoluteGearPair,
  propagateGearTrainKinematics,
} from './ga1_01_10_pbr_kinematics.mjs';

export const LANE_META = Object.freeze({
  laneId: 1,
  laneCode: 'LANE_1_EVOLUTION',
  title: 'EVOLUTION 5-Stage Factory & Spatial/Cinematic Domain Engines',
  version: '72.0.0',
  engines: Object.freeze([
    'EVOLUTION_5STAGE',
    'USEE_001_BVH',
    'OME_001_DIRECTOR',
    'CES_001_SCENE',
    'GA1_PBR_ARCH',
    'SACW_V2_OPTICS',
    'GA1_06_INVOLUTE',
  ]),
  credit: 'A PROVADIA Production.',
});

const DEFAULT_PARCELS_8 = Object.freeze([
  { id: 'PARCEL-A1', min: [-18, 0, -18], max: [-8, 28, -8] },
  { id: 'PARCEL-A2', min: [8, 0, -18], max: [18, 34, -8] },
  { id: 'PARCEL-B1', min: [-5, 0, -4], max: [5, 22, 4] },
  { id: 'PARCEL-B2', min: [-18, 0, 8], max: [-8, 30, 18] },
  { id: 'PARCEL-C1', min: [8, 0, 8], max: [18, 40, 18] },
  { id: 'PARCEL-C2', min: [24, 0, -6], max: [34, 26, 6] },
  { id: 'PARCEL-D1', min: [-34, 0, -6], max: [-24, 24, 6] },
  { id: 'PARCEL-D2', min: [-6, 0, 22], max: [6, 32, 32] },
]);

const DEFAULT_LOT_POLYGON = Object.freeze([
  { x: 0, y: 0 },
  { x: 40, y: 0 },
  { x: 40, y: 30 },
  { x: 0, y: 30 },
]);

/**
 * Execute a named Lane 1 domain engine tool deterministically.
 */
export function executeLane1Tool(toolName, payload = {}) {
  const key = String(toolName || '').trim().toUpperCase();

  switch (key) {
    case 'EVOLUTION_5STAGE': {
      const spec = payload.spec || payload;
      const options = payload.options || { throwOnCycle: false };
      return runEvolution5Stage(
        {
          id: spec.id || 'EVO-LANE1-TOOL',
          title: spec.title || 'Autonomous Lane 1 Synthesized Software Island',
          index: Number.isInteger(spec.index) ? spec.index : 172,
          nodes: spec.nodes,
          edges: spec.edges,
          invariants: spec.invariants,
          ugcAssets: spec.ugcAssets,
          parameters: spec.parameters,
        },
        options
      );
    }

    case 'USEE_001_BVH': {
      const parcels = Array.isArray(payload.parcels) && payload.parcels.length > 0
        ? payload.parcels
        : DEFAULT_PARCELS_8;
      const bvh = buildParcelBVH(parcels, payload.bvhOptions || {});
      const origin = payload.origin || [-22, 10, 0];
      const target = payload.target || [22, 10, 0];
      const sightline = bvh.checkSightline(origin, target, payload.rayOptions || {});

      const polygon = Array.isArray(payload.polygon) && payload.polygon.length >= 3
        ? payload.polygon
        : DEFAULT_LOT_POLYGON;
      const shoelace = computeShoelacePolygon(polygon);
      const setback = computeParcelSetback(polygon, payload.setback ?? 3.0, payload.envelope3dOpts || {});
      const far = solveParcelFAR(polygon, payload.zoning || { setback: payload.setback ?? 3.0, maxFAR: 4.5, maxHeight: 42 });
      const solar = solveSolarShadowEnvelope(polygon, payload.solarOpts || { setback: payload.setback ?? 3.0 });

      return {
        engine: 'USEE_001_BVH',
        bvhNodeCount: bvh.subtreeNodeCount,
        primitiveCount: bvh.primitiveCount,
        sightline,
        shoelace,
        setback: {
          lotArea: setback.lotArea,
          buildableArea: setback.buildableArea,
          buildableRatio: setback.buildableRatio,
        },
        far: {
          achievedFAR: far.achievedFAR,
          achievedGFA: far.achievedGFA,
          storyCount: far.storyCount,
          compliant: far.compliant,
        },
        solar: {
          solarEnvelopeVolume: solar.solarEnvelopeVolume,
          peakPermittedHeight: solar.peakPermittedHeight,
          castShadowTotalArea: solar.castShadowTotalArea,
        },
      };
    }

    case 'OME_001_DIRECTOR': {
      const timeline = payload.timeline || compileOmniforgeTimeline(payload);
      const frame = payload.frame !== undefined ? Number(payload.frame) : 108;
      const shot = evaluateShotAtFrame(timeline, frame);
      return {
        engine: 'OME_001_DIRECTOR',
        projectId: timeline.projectId,
        fps: timeline.fps,
        totalFrames: timeline.totalFrames,
        stageOrder: timeline.stageOrder,
        timelineDigest: timeline.timelineDigest,
        evaluatedShot: shot,
      };
    }

    case 'CES_001_SCENE': {
      const scene = serializeCesSceneGraph(payload.root || payload);
      return {
        engine: 'CES_001_SCENE',
        rootDigest: scene.rootDigest,
        nodeCount: scene.nodeCount,
        maxDepth: scene.maxDepth,
        flatNodes: scene.flatNodes,
      };
    }

    case 'GA1_PBR_ARCH': {
      const archetypeId = payload.archetypeId || 'G-A1-01';
      const mesh = generateGA1ArchitecturalMesh(archetypeId, payload);
      const dome = archetypeId === 'G-A1-01' ? mesh : generateGothicRibbedDome();
      const arch = archetypeId === 'G-A1-02' ? mesh : generateCatenaryArchMesh();
      const column = archetypeId === 'G-A1-03' ? mesh : generateFlutedColumnMesh();
      return {
        engine: 'GA1_PBR_ARCH',
        requestedArchetype: mesh.archetypeId,
        primaryMesh: {
          archetypeId: mesh.archetypeId,
          name: mesh.name,
          vertexCount: mesh.vertexCount,
          triangleCount: mesh.triangleCount,
          surfaceArea: mesh.surfaceArea,
          boundingBox: mesh.boundingBox,
        },
        suiteSummary: {
          domeTriangles: dome.triangleCount,
          catenaryArchParameterA: arch.catenaryParameterA,
          catenaryTriangles: arch.triangleCount,
          flutedColumnTriangles: column.triangleCount,
        },
      };
    }

    case 'SACW_V2_OPTICS': {
      const x = payload.x !== undefined ? Number(payload.x) : 4.0;
      const z = payload.z !== undefined ? Number(payload.z) : -2.5;
      const timeSec = payload.timeSec !== undefined ? Number(payload.timeSec) : 1.5;
      const n1 = payload.n1 !== undefined ? Number(payload.n1) : 1.000293;
      const n2 = payload.n2 !== undefined ? Number(payload.n2) : 1.333;
      const thetaIncidentRad = payload.thetaIncidentRad !== undefined ? Number(payload.thetaIncidentRad) : 0.6;

      const wave = evaluateGerstnerWaveSurface(x, z, timeSec, payload.waves || DEFAULT_GERSTNER_SPECTRUM);
      const incident = payload.incident || { x: Math.sin(thetaIncidentRad), y: -Math.cos(thetaIncidentRad), z: 0 };
      const snell = computeSnellRefraction(incident, wave.normal, n1, n2);
      const fresnel = computeFresnelOptics(thetaIncidentRad, n1, n2);

      return {
        engine: 'SACW_V2_OPTICS',
        wave,
        snell,
        fresnel,
        shaders: {
          vertexShaderBytes: SACW_V2_VERTEX_SHADER_GLSL.length,
          fragmentShaderBytes: SACW_V2_FRAGMENT_SHADER_GLSL.length,
          glslVersion: '300 es',
        },
      };
    }

    case 'GA1_06_INVOLUTE': {
      const z1 = Number.isInteger(payload.z1) ? payload.z1 : 24;
      const z2 = Number.isInteger(payload.z2) ? payload.z2 : 48;
      const moduleMm = Number.isFinite(payload.moduleMm) ? payload.moduleMm : 2.0;
      const pressureAngleDeg = Number.isFinite(payload.pressureAngleDeg) ? payload.pressureAngleDeg : 20.0;

      const gearPair = designInvoluteGearPair({ z1, z2, moduleMm, pressureAngleDeg });
      const sampleInvolutePt = evaluateInvoluteCirclePoint(gearPair.baseRadius1, 0.35);
      const stages = Array.isArray(payload.stages) && payload.stages.length > 0
        ? payload.stages
        : [
            { zDriver: z1, zDriven: z2, moduleMm, pressureAngleDeg },
            { zDriver: 20, zDriven: 60, moduleMm, pressureAngleDeg },
          ];
      const kinematics = propagateGearTrainKinematics(
        stages,
        payload.inputOmegaRadSec ?? 120.0,
        payload.inputTorqueNm ?? 18.0
      );

      return {
        engine: 'GA1_06_INVOLUTE',
        sampleInvolutePt,
        gearPair: {
          z1: gearPair.z1,
          z2: gearPair.z2,
          baseRadius1: gearPair.baseRadius1,
          baseRadius2: gearPair.baseRadius2,
          centerDistance: gearPair.centerDistance,
          transverseContactRatio: gearPair.transverseContactRatio,
          contactRatioValid: gearPair.contactRatioValid,
        },
        kinematics,
      };
    }

    default:
      throw new Error(
        `Unknown Lane 1 tool "${toolName}". Valid engines: [${LANE_META.engines.join(', ')}]`
      );
  }
}

function selectEngineForModule(mod) {
  if (typeof mod === 'string') {
    const upper = mod.trim().toUpperCase();
    if (LANE_META.engines.includes(upper)) return upper;
  }
  const declaredEngine = String(mod?.engine || '').trim().toUpperCase();
  if (LANE_META.engines.includes(declaredEngine)) {
    return declaredEngine;
  }

  const title = String(mod?.title || '').toUpperCase();
  if (title.includes('LIVING SIGNATURE') || title.includes('240-FRAME') || title.includes('OMNIFORGE')) {
    return 'OME_001_DIRECTOR';
  }
  if (title.includes('SCENE') || title.includes('CES-001')) {
    return 'CES_001_SCENE';
  }
  if (title.includes('BVH') || title.includes('PARCEL') || title.includes('SETBACK') || title.includes('SIGHTLINE')) {
    return 'USEE_001_BVH';
  }
  if (title.includes('WATER') || title.includes('FRESNEL') || title.includes('GERSTNER') || title.includes('SACW')) {
    return 'SACW_V2_OPTICS';
  }
  if (title.includes('GEAR') || title.includes('INVOLUTE') || title.includes('KINEMATIC')) {
    return 'GA1_06_INVOLUTE';
  }
  if (title.includes('CATHEDRAL') || title.includes('CATENARY') || title.includes('COLUMN') || title.includes('PBR')) {
    return 'GA1_PBR_ARCH';
  }

  const slot = Number.isInteger(mod?.slot) ? mod.slot : 0;
  const swId = Number.isInteger(mod?.softwareId) ? mod.softwareId : 0;
  const idx = Math.abs(slot + swId) % LANE_META.engines.length;
  return LANE_META.engines[idx];
}

/**
 * Deterministic module executor routing any registry module descriptor + input vector to live Lane 1 calculations.
 */
export function executeLaneModule(mod = {}, input = {}) {
  const engine = selectEngineForModule(mod);
  const mergedVec = { ...(mod?.testVector || {}), ...(input || {}) };
  const seedA = Number.isFinite(Number(mergedVec.a)) ? Number(mergedVec.a) : 172;
  const seedB = Number.isFinite(Number(mergedVec.b)) ? Number(mergedVec.b) : 48;

  let payload = { ...mergedVec };
  if (engine === 'EVOLUTION_5STAGE' && !payload.id) {
    payload = {
      id: String(mod?.moduleId || `EVO-MOD-${seedA}`),
      title: String(mod?.title || 'Synthesized Registry Module'),
      index: Math.max(154, (Math.abs(Math.trunc(seedA)) % 500) + 154),
      parameters: { baseSignal: (Math.abs(seedB) % 100) + 10 },
    };
  } else if (engine === 'OME_001_DIRECTOR' && payload.frame === undefined) {
    payload = { ...payload, frame: Math.abs(Math.trunc(seedA + seedB)) % 241 };
  } else if (engine === 'SACW_V2_OPTICS' && payload.thetaIncidentRad === undefined) {
    payload = {
      ...payload,
      x: (seedA % 25) * 0.5,
      z: (seedB % 25) * 0.5,
      thetaIncidentRad: ((Math.abs(seedB) % 85) * Math.PI) / 180,
    };
  } else if (engine === 'GA1_06_INVOLUTE' && payload.z1 === undefined) {
    const z1 = 18 + (Math.abs(Math.trunc(seedA)) % 18);
    const z2 = z1 + 12 + (Math.abs(Math.trunc(seedB)) % 24);
    payload = { ...payload, z1, z2, moduleMm: 2.0 };
  }

  const result = executeLane1Tool(engine, payload);

  return {
    ok: true,
    laneId: 1,
    moduleId: String(mod?.moduleId || (typeof mod === 'string' ? mod : 'LANE1-DIRECT')),
    softwareId: mod?.softwareId ?? null,
    engine,
    result,
    credit: 'A PROVADIA Production.',
  };
}

export {
  EVOLUTION_STAGES,
  PERMITTED_LICENSES,
  DagCycleError,
  SpecValidationError,
  stage1SpecAst,
  stage2DagArchitect,
  stage3GoldenAngleVein,
  validateUgcAssetPack,
  stage4CodeAndUgcEmitter,
  stage5SandboxVerifier,
  runEvolution5Stage,
  BVHNode,
  buildParcelBVH,
  intersectRayAABB,
  checkSightline,
  bruteForceSightline,
  aabbSurfaceArea,
  aabbVolume,
  computeShoelacePolygon,
  computeParcelSetback,
  solveParcelFAR,
  computeSolarDirectionVector,
  solveSolarShadowEnvelope,
  OMNIFORGE_TOTAL_FRAMES,
  OMNIFORGE_FPS,
  OMNIFORGE_DURATION_SEC,
  PROVADIA_LIVING_SIGNATURE_7_STAGES,
  normalizeQuaternion,
  quaternionNorm,
  lookAtQuaternion,
  slerpQuaternion,
  evaluateCentripetalCatmullRom,
  compileOmniforgeTimeline,
  serializeOmniforgeJson,
  evaluateShotAtFrame,
  composeTRS4x4,
  multiplyMat4,
  serializeCesSceneGraph,
  computeAreaWeightedVertexNormals,
  computeMeshSurfaceMetrics,
  generateGothicRibbedDome,
  evaluateCatenary,
  solveCatenaryParameter,
  generateCatenaryArchMesh,
  generateFlutedColumnMesh,
  generateGA1ArchitecturalMesh,
  DEFAULT_GERSTNER_SPECTRUM,
  evaluateGerstnerWaveSurface,
  computeSnellRefraction,
  computeFresnelOptics,
  SACW_V2_VERTEX_SHADER_GLSL,
  SACW_V2_FRAGMENT_SHADER_GLSL,
  involuteFunction,
  inverseInvoluteFunction,
  evaluateInvoluteCirclePoint,
  sampleInvoluteGearWheelContour,
  designInvoluteGearPair,
  propagateGearTrainKinematics,
};

export default {
  LANE_META,
  executeLane1Tool,
  executeLaneModule,
};
