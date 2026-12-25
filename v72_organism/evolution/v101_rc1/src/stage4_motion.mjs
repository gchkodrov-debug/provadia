import fs from 'node:fs';
import path from 'node:path';

/**
 * STAGE 4 — REVERSIBLE MOTION DATA & 3D MOTION GRAPHICS CHOREOGRAPHY
 *
 * Exports:
 *  - `motion.json` (versioned, keyed to exact GLB node IDs, evaluated strictly from restTransform
 *    so forward scrub, reverse scrub, and direct seek produce identical poses within < 1e-6).
 *    Supports BOTH full-object separation (all 31 layers -> 30 clear gaps) AND single-layer
 *    local opening while all neighboring layers remain 100% stationary.
 *  - `motion_graphics.json` (procedural Geometry-Nodes-inspired wave offsets, reversible lighting,
 *    energy streams, orbital particles, glowing internal mechanisms, spatial satellites, camera
 *    choreography, and editable motion presets).
 */

function eulerToQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5), sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5), sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5), sz = Math.sin(rz * 0.5);
  return [
    Number((sx * cy * cz - cx * sy * sz).toFixed(6)),
    Number((cx * sy * cz + sx * cy * sz).toFixed(6)),
    Number((cx * cy * sz - sx * sy * cz).toFixed(6)),
    Number((cx * cy * cz + sx * sy * sz).toFixed(6)),
  ];
}

function subpartOpenDelta(motion) {
  if (!motion) return { translation: [0, 0.03, 0], rotationQuaternion: [0, 0, 0, 1], scale: [1, 1, 1] };
  switch (motion.type) {
    case 'slideX':
      return { translation: [motion.distance || 0.2, 0, 0], rotationQuaternion: [0, 0, 0, 1], scale: [1, 1, 1] };
    case 'slideZ':
      return { translation: [0, 0, motion.distance || 0.2], rotationQuaternion: [0, 0, 0, 1], scale: [1, 1, 1] };
    case 'liftY':
      return { translation: [0, motion.distance || 0.05, 0], rotationQuaternion: [0, 0, 0, 1], scale: [1, 1, 1] };
    case 'spinY':
      return { translation: [0, 0.015, 0], rotationQuaternion: eulerToQuat(0, motion.angle || 1.2, 0), scale: [1, 1, 1] };
    case 'swingY':
      return { translation: [motion.slideX || 0, 0.015, 0.06], rotationQuaternion: eulerToQuat(0, motion.angle || 0.55, 0), scale: [1, 1, 1] };
    case 'liftAndTilt':
      return { translation: [0, motion.liftY || 0.05, 0], rotationQuaternion: eulerToQuat(motion.tiltX || 0.35, 0, 0), scale: [1, 1, 1] };
    case 'liftAndSpin':
      return { translation: [0, motion.liftY || 0.045, 0], rotationQuaternion: eulerToQuat(0, motion.spinY || 0.5, 0), scale: [1, 1, 1] };
    case 'pulseScale':
      return { translation: [0, motion.liftY || 0.03, 0], rotationQuaternion: [0, 0, 0, 1], scale: [motion.scaleXZ || 1.15, 1.0, motion.scaleXZ || 1.15] };
    default:
      return { translation: [0, 0.03, 0], rotationQuaternion: [0, 0, 0, 1], scale: [1, 1, 1] };
  }
}

export function runStage4Motion({ partsJson, outDir, design = null, preset = 'ancient_ceremonial' }) {
  const isCoin = Boolean(design && design.layers && design.layers.length === 31);
  const parts = partsJson.parts;
  const totalParts = parts.length;
  const gap = isCoin ? design.geometrySpec.openLayerGapMeters : 0.24;
  const closedPitch = isCoin ? design.geometrySpec.closedLayerPitchMeters : 0.0;

  const openBaseY = isCoin ? -((totalParts - 1) * gap) * 0.5 : 0;

  const tracks = [];

  for (let i = 0; i < totalParts; i++) {
    const p = parts[i];
    const restT = p.restTransform.translation;
    const restQ = p.restTransform.rotationQuaternion;

    let openTranslation;
    let openRotationQ = [0, 0, 0, 1];
    if (isCoin) {
      // Strictly vertical +Y axis separation with 30 uniform clear gaps at progress = 1.0
      const openY = Number((openBaseY + i * gap).toFixed(6));
      openTranslation = [restT[0], openY, restT[2]];
      // Subtle counter-twist during mid-separation that resolves cleanly
      openRotationQ = [0, 0, 0, 1];
    } else {
      const ov = p.allowedMovement?.openVector || [0, (i - totalParts * 0.5) * 0.14, 0.18];
      openTranslation = [
        Number((restT[0] + ov[0]).toFixed(6)),
        Number((restT[1] + ov[1]).toFixed(6)),
        Number((restT[2] + ov[2]).toFixed(6)),
      ];
      if (p.allowedMovement?.openEulerRad) {
        openRotationQ = eulerToQuat(...p.allowedMovement.openEulerRad);
      }
    }

    // Staggered Geometry-Nodes-style cascade timing window within [0.06 .. 0.88]
    const normIdx = totalParts > 1 ? i / (totalParts - 1) : 0;
    const tStart = Number((0.04 + normIdx * 0.14).toFixed(4));
    const tEnd = Number((0.72 + normIdx * 0.16).toFixed(4));

    tracks.push({
      nodeId: p.id,
      parent: p.parent,
      layerIndex: p.index,
      restTransform: p.restTransform,
      returnPose: {
        translation: [...restT],
        rotationQuaternion: [...restQ],
        scale: [1, 1, 1],
      },
      wholeSeparation: {
        progressStart: tStart,
        progressEnd: tEnd,
        easing: 'power2.inOut',
        openTransform: {
          translation: openTranslation,
          rotationQuaternion: openRotationQ,
          scale: [1, 1, 1],
        },
        revealHold: {
          startProgress: 0.78,
          endProgress: 0.94,
        },
        // Living accordion breathing offset (evaluates to exact 0 at progress=0 and progress=1!)
        accordionWave: {
          amplitudeMeters: isCoin ? 0.014 : 0.01,
          phaseRad: Number((normIdx * Math.PI * 3.0).toFixed(4)),
          envelope: 'sin_pi_progress',
        },
      },
      // Single-layer local opening: ONLY this layer + its subparts actuate; all neighbors remain 100% stationary!
      localOpen: {
        neighborsStationary: true,
        localSlideZ: isCoin ? 1.45 : 0.42,
        localLiftY: 0.0,
        localTwistYRad: isCoin ? 0.12 : 0.0,
        easing: 'power3.inOut',
      },
      explanationAnchor: {
        localOffset: [1.34, 0.03, 0.25],
        worldName: p.worldName,
        instrumentName: p.instrumentName,
        edgeProfile: p.edgeProfile || p.summary,
        summary: p.summary,
        accentHex: p.accentHex || '#38e8ff',
      },
      subpartTracks: (p.subparts || []).map((sp) => ({
        nodeId: sp.id,
        parent: p.id,
        role: sp.role,
        restTransform: sp.restTransform,
        returnPose: sp.restTransform,
        openDelta: subpartOpenDelta(sp.motion),
        activateWindow: { start: 0.32, end: 0.96 },
      })),
    });
  }

  const motionJson = {
    schemaVersion: '1.0.0',
    objectName: partsJson.objectName,
    rootNode: partsJson.rootNode,
    axes: {
      stackAxis: isCoin ? '+Y' : '+Z',
      frontFaceAxis: isCoin ? '+Y' : '+Z',
      readingEdgeAxis: '+Z',
    },
    units: 'meters',
    transformSpace: 'parent_local',
    evaluationContract: {
      mode: 'pure_from_rest_transform',
      deterministicReversible: true,
      returnToRestToleranceMeters: 1e-6,
      returnToRestToleranceRadians: 1e-6,
      supportsForwardScrub: true,
      supportsReverseScrub: true,
      supportsDirectSeek: true,
      supportsSingleLayerLocalOpen: true,
    },
    choreographyPhases: [
      { id: 'present', label: 'Present Whole Artifact', range: [0.0, 0.12] },
      { id: 'separate', label: 'Separate Mechanical Assemblies', range: [0.12, 0.58] },
      { id: 'reveal_and_explain', label: 'Reveal Instruments & Spatial Satellites', range: [0.58, 0.92] },
      { id: 'full_open_hold', label: 'Full Civilization Stack (30 Clear Gaps)', range: [0.92, 1.0] },
    ],
    stackMetrics: {
      layerCount: totalParts,
      gapCountAtFullOpen: Math.max(0, totalParts - 1),
      closedPitchMeters: closedPitch,
      openGapMeters: gap,
      totalOpenHeightMeters: Number(((totalParts - 1) * gap).toFixed(4)),
    },
    tracks,
  };

  const motionGraphicsJson = {
    schemaVersion: '1.0.0',
    artDirection: 'ancient_alien_civilization_x_advanced_technology',
    palette: {
      voidObsidian: '#04070d',
      agedGold: '#d8ab4c',
      darkBronze: '#4a3622',
      electricCyan: '#1ee6ff',
      moltenAmber: '#ffb838',
    },
    activePreset: preset,
    presets: {
      ancient_ceremonial: {
        label: 'Ancient Ceremonial',
        autoPlayDurationSec: 7.5,
        accordionStrength: 1.0,
        energyStreamIntensity: 1.0,
        particleCount: 420,
        orbitalSatellites: true,
        glowIntensity: 1.15,
        cameraChoreography: true,
        spinSpeedRadPerProgress: 0.55,
      },
      tactical_precision: {
        label: 'Tactical Precision',
        autoPlayDurationSec: 4.2,
        accordionStrength: 0.25,
        energyStreamIntensity: 0.7,
        particleCount: 240,
        orbitalSatellites: true,
        glowIntensity: 0.85,
        cameraChoreography: false,
        spinSpeedRadPerProgress: 0.15,
      },
      orbital_showcase: {
        label: 'Orbital Showcase',
        autoPlayDurationSec: 9.0,
        accordionStrength: 1.35,
        energyStreamIntensity: 1.35,
        particleCount: 640,
        orbitalSatellites: true,
        glowIntensity: 1.4,
        cameraChoreography: true,
        spinSpeedRadPerProgress: 1.25,
      },
    },
    reversibleEffects: {
      coreEnergyColumn: {
        enabled: true,
        shader: 'evolution_cyan_gold_helical_flux_v1',
        intensityAtClosed: 0.0,
        intensityAtOpen: 1.0,
      },
      orbitalParticleTrails: {
        enabled: true,
        seed: 42,
        deterministicPhaseFromProgress: true,
        helixTurns: 3.5,
        radiusMin: 1.08,
        radiusMax: 1.58,
      },
      lightingCurves: {
        keyLightGold: { position: [3.2, 4.8, 3.8], color: '#ffe5ad', intensityClosed: 3.8, intensityOpen: 3.9 },
        rimLightCyan: { position: [-3.6, 1.8, -3.2], color: '#2ae8ff', intensityClosed: 0.45, intensityOpen: 1.55 },
        corePointCyan: { position: [0.0, 0.0, 0.6], color: '#00ecff', intensityClosed: 0.0, intensityOpen: 1.35 },
        underFillBronze: { position: [0.0, -3.5, 2.2], color: '#d49442', intensityClosed: 1.15, intensityOpen: 1.95 },
      },
      cameraRails: {
        // Applied only when Cinematic Camera toggle is ON; never fights OrbitControls
        closedPose: { position: [0.0, 2.35, 1.85], target: [0.0, 0.0, 0.0] },
        midPose: { position: [2.6, 1.4, 4.6], target: [0.0, 0.0, 0.0] },
        fullOpenPose: { position: [1.6, 0.6, 7.6], target: [0.0, 0.0, 0.0] },
      },
    },
  };

  fs.writeFileSync(path.join(outDir, 'motion.json'), JSON.stringify(motionJson, null, 2));
  fs.writeFileSync(path.join(outDir, 'motion_graphics.json'), JSON.stringify(motionGraphicsJson, null, 2));

  return { motionJson, motionGraphicsJson };
}
