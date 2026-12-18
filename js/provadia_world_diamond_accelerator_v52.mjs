/**
 * PROVADIA v52.0.0-LIVE — 29-WORLD SPATIAL DIAMOND ACCELERATOR (LAZY LOADER)
 * Attaches A1 (three-mesh-bvh), A4 (GaussianSplats3D), A5 (Gold/Cyan HDR Bloom),
 * A7 (model-viewer AR), A8 (troika 8-lang SDF) and E2 (<provadia-altcha-shield>)
 * strictly on world/blade entry without adding heavy WASM bytes to front-gate boot.
 */

let acceleratedState = null;

export async function activateWorldDiamondAccelerator(worldCode = 'W01') {
  const [l1, l5] = await Promise.all([
    import('/src/diamonds/layer1_spatial_3d_v52.mjs'),
    import('/src/diamonds/layer5_security_governance_v52.mjs'),
  ]);
  l1.registerProvadiaModelViewerComponent();
  l5.registerAltchaPassiveWidget();

  const bvhTree = l1.computeBoundsTree([
    [[0, 0, -4], [2, 0, -4], [1, 2, -4]],
    [[-3, 0, -6], [-1, 0, -6], [-2, 2, -6]],
  ]);
  const rayHit = l1.raycastBvh(bvhTree, [1, 1, 2], [0, 0, -1]);
  const splatBytes = l1.encodeKsplatBuffer([{ x: 0, y: 1.5, z: -3, r: 245, g: 200, b: 91 }, { x: 1.2, y: 1.8, z: -2.8, r: 0, g: 229, b: 255 }]);
  const splatsSorted = l1.decodeAndSortKsplat(splatBytes, [0, 2, 10]);
  const label = l1.buildTroikaSdfLabel(`${worldCode} · SOVEREIGN HOLOGRAM`, { lang: 'EN' });

  acceleratedState = {
    ok: true,
    worldCode,
    bvhHitDistance: rayHit.distance,
    ksplatCount: splatsSorted.count,
    bloomPass: l1.GOLD_CYAN_HDR_POSTPROCESSING_PASS.engine,
    sdfLabelLangs: l1.SUPPORTED_SDF_LANGS_8.length,
    sampleLabel: label,
  };
  return acceleratedState;
}

if (typeof window !== 'undefined') {
  window.PROVADIA_WORLD_DIAMOND_V52 = {
    activateWorldDiamondAccelerator,
    getState: () => acceleratedState,
  };
}
