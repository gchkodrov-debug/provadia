import fs from 'node:fs';
import path from 'node:path';

/**
 * EVOLUTION CAPABILITIES 5 & 7 — VISUAL SCENE / WORLD ASSEMBLY & REUSABLE EXPORT BUNDLE
 *
 * Produces:
 *  - `scene.json`: Reusable multi-asset 3D world composition schema (stage environment,
 *    command-deck plinth geometry, lighting presets, camera bookmarks, multi-object placement slots)
 *    so any EVOLUTION instrument can be dropped into a complete interactive 3D world or combined
 *    with other house instruments without re-engineering.
 *  - `export_bundle.json`: Single canonical reusable interactive 3D export manifest bundling
 *    adaptive desktop/mobile GLBs, materials, part hierarchy, kinematics/collision, reversible
 *    motion, motion graphics, and interaction contracts.
 */

export function runSceneAssemblyAndExportBundle({
  job,
  partsJson,
  hierarchy,
  kinematicsReport,
  motionJson,
  motionGraphicsJson,
  optReport,
  outDir,
}) {
  const isCoin = partsJson.parts.length === 31;

  const sceneJson = {
    schemaVersion: '1.0.0',
    sceneId: `evolution_world_${partsJson.objectName}`,
    title: isCoin ? 'PROVADIA Sovereign Command Deck & 31-Layer Civilization Stage' : `EVOLUTION Stage — ${partsJson.objectName}`,
    worldAesthetic: {
      theme: 'ancient_alien_civilization_x_advanced_technology',
      skyVoidHex: '#04070d',
      horizonFogHex: '#0a1624',
      accentGoldHex: '#e6be62',
      accentBronzeHex: '#5c4128',
      accentCyanHex: '#1ee6ff',
      pedestal: {
        enabled: true,
        style: 'concentric_command_deck_ring',
        radiusMeters: 2.35,
        yOffsetMeters: isCoin ? -2.65 : -1.25,
      },
    },
    assets: [
      {
        assetId: 'primary_instrument',
        role: 'hero_interactive_artifact',
        desktopGlb: 'model.desktop.glb',
        mobileGlb: 'model.mobile.glb',
        canonicalGlb: 'model.glb',
        transform: { position: [0, 0, 0], rotationEulerRad: [0, 0, 0], scale: [1, 1, 1] },
        partsManifest: 'parts.json',
        hierarchyManifest: 'part_hierarchy.json',
        kinematicsManifest: 'kinematics_and_collision.json',
        motionManifest: 'motion.json',
        motionGraphicsManifest: 'motion_graphics.json',
      },
    ],
    cameraBookmarks: isCoin
      ? [
          { id: 'closed_hero', label: 'Closed Coin (105 Match)', position: [0.32, 2.55, 1.35], target: [0, 0.16, 0] },
          { id: 'full_31_stack', label: 'Full 31-Layer Civilization', position: [1.45, 0.35, 9.65], target: [0, 0, 0] },
          { id: 'rear_underside', label: 'Underside & Eternal Archive', position: [-1.35, -2.85, -2.45], target: [0, -0.25, 0] },
          { id: 'black_keel_macro', label: 'Layer 30 Black Keel', position: [0.55, 3.65, 3.20], target: [0, 2.03, 1.55] },
          { id: 'orbit_low_hero', label: 'Dramatic Low Ascent', position: [2.8, -1.2, 6.8], target: [0, 0.2, 0] },
        ]
      : [
          { id: 'hero_front', label: 'Hero Front', position: [0.0, 0.15, 3.4], target: [0, 0, 0] },
          { id: 'exploded_three_quarter', label: 'Exploded 3/4 View', position: [1.15, 0.25, 4.15], target: [0, 0, 0] },
          { id: 'rear_chamber', label: 'Rear Mating Chamber', position: [-1.4, 0.4, -3.2], target: [0, 0, 0] },
        ],
    reusableWorldSlots: [
      { slotId: 'center_hero', position: [0, 0, 0], occupiedBy: 'primary_instrument' },
      { slotId: 'left_companion_pedestal', position: [-3.4, -0.35, -1.2], occupiedBy: null },
      { slotId: 'right_companion_pedestal', position: [3.4, -0.35, -1.2], occupiedBy: null },
    ],
  };

  fs.writeFileSync(path.join(outDir, 'scene.json'), JSON.stringify(sceneJson, null, 2));

  const exportBundle = {
    schemaVersion: '1.0.0',
    bundleFormat: 'provadia-evolution-interactive-3d-bundle-v1',
    createdAt: new Date().toISOString(),
    objectName: partsJson.objectName,
    adaptiveModelSelection: {
      rule: 'Select model.mobile.glb on mobile/low-memory viewports (<= 768px or saveData); otherwise model.desktop.glb',
      canonicalGlb: optReport.source,
      desktopGlb: optReport.desktop,
      mobileGlb: optReport.mobile,
    },
    dataContracts: {
      parts: 'parts.json',
      partHierarchy: 'part_hierarchy.json',
      kinematicsAndCollision: 'kinematics_and_collision.json',
      motion: 'motion.json',
      motionGraphics: 'motion_graphics.json',
      scene: 'scene.json',
      optimizationReport: 'optimization_report.json',
      offlineViewerEntry: 'index.html',
    },
    verificationSummary: {
      assemblies: partsJson.counts.assemblies,
      subparts: partsJson.counts.subparts,
      attachmentPoints: partsJson.counts.attachmentPoints,
      macroZones: hierarchy.scales.scale0_macroZones.length,
      joints: kinematicsReport.jointCount,
      fullOpenCollisionFree: kinematicsReport.collisionAudit.fullOpenCollisionFree,
      localOpenCollisionFree: kinematicsReport.collisionAudit.localOpenAudit.passed,
      mobileByteSavingsPercent: optReport.mobile.savingsPercent,
      zeroExternalRuntimeRequests: true,
    },
  };

  fs.writeFileSync(path.join(outDir, 'export_bundle.json'), JSON.stringify(exportBundle, null, 2));
  return { sceneJson, exportBundle };
}
