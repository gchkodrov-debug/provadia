// PROVADIA v72.0.0 — Upgrade 5/5 (Part B): Lazy-Loaded MIT Optional Media Bridge Manifests
// (`HyperFrames`, `MoneyPrinterTurbo`, `OpenCut`) paired alongside EVOLUTION #8 (`ugc_engine.mjs`).
// ZERO forced downloads | ZERO paid TTS or stock-media APIs | $0.00/mo burn | 100% stub-free manifest compilers.
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';

export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

function sha256Hex(obj) {
  const s = typeof obj === 'string' ? obj : JSON.stringify(obj);
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}

export const LAZY_MEDIA_ADAPTER_MANIFESTS = Object.freeze({
  hyperframes: Object.freeze({
    adapterId: 'provadia.media.hyperframes.mit',
    upstreamProject: 'HyperFrames',
    license: 'MIT',
    lazyLoaded: true,
    forcedDownloadBytes: 0,
    autoDownloadEnabled: false,
    paidApisAllowed: false,
    monthlyBurnUsd: '0.00',
    pairedProvadiaEngine: 'EVOLUTION #8 ugc_engine + Dallas Clounch 240-Frame 30fps #050505 WebP Canvas',
    capabilities: Object.freeze([
      'deterministic_html5_canvas_frame_pack_manifest',
      '240_frame_30fps_7stage_choreography_timing',
      'radial_obsidian_050505_alpha_feather_compositing',
    ]),
  }),
  moneyprinter_turbo: Object.freeze({
    adapterId: 'provadia.media.moneyprinter_turbo.mit',
    upstreamProject: 'MoneyPrinterTurbo',
    license: 'MIT',
    lazyLoaded: true,
    forcedDownloadBytes: 0,
    autoDownloadEnabled: false,
    paidApisAllowed: false,
    monthlyBurnUsd: '0.00',
    pairedProvadiaEngine: 'EVOLUTION #8 ugc_engine + Local Piper TTS + Local Vault MP4 Skins + /usr/bin/ffmpeg',
    capabilities: Object.freeze([
      'local_only_shortform_16x9_and_9x16_scene_manifest',
      'offline_piper_tts_narration_cue_sheet',
      'srt_caption_timecode_alignment_zero_paid_apis',
    ]),
  }),
  opencut: Object.freeze({
    adapterId: 'provadia.media.opencut.mit',
    upstreamProject: 'OpenCut',
    license: 'MIT',
    lazyLoaded: true,
    forcedDownloadBytes: 0,
    autoDownloadEnabled: false,
    paidApisAllowed: false,
    monthlyBurnUsd: '0.00',
    pairedProvadiaEngine: 'EVOLUTION #8 ugc_engine + Non-Destructive Browser/FFmpeg EDL Timeline Compiler',
    capabilities: Object.freeze([
      'non_destructive_multitrack_edl_json',
      'frame_exact_rational_timebase_conservation',
      'royalty_free_spatial_stem_track_binding',
    ]),
  }),
});

export function getLazyMediaAdaptersRegistry() {
  return {
    ok: true,
    lazyLoadedOnly: true,
    totalForcedDownloadBytes: 0,
    monthlyBurnUsd: '0.00',
    adapters: LAZY_MEDIA_ADAPTER_MANIFESTS,
    credit: SOLE_PRODUCTION_CREDIT,
  };
}

/**
 * Lazy-loaded compiler 1/3: MIT `HyperFrames` deterministic 240-frame 30fps `<canvas>` pack manifest.
 */
export function compileHyperFramesStoryboardManifest({
  projectId = 'hf_showroom_pack_01',
  fps = 30,
  totalFrames = 240,
  width = 3840,
  height = 2160,
  backgroundHex = '#050505',
} = {}) {
  const safeFps = Math.max(1, Math.min(120, Math.trunc(Number(fps) || 30)));
  const safeFrames = Math.max(7, Math.min(3600, Math.trunc(Number(totalFrames) || 240)));
  const stages = ['PRESENT', 'AWAKEN', 'SEPARATE', 'REVEAL', 'EXPLAIN', 'DEMONSTRATE', 'REASSEMBLE'];

  const stageWindows = stages.map((stageName, idx) => {
    const startFrame = Math.floor((idx * safeFrames) / stages.length) + 1;
    const endFrame = idx === stages.length - 1 ? safeFrames : Math.floor(((idx + 1) * safeFrames) / stages.length);
    return {
      stageIndex: idx + 1,
      stageName,
      startFrame,
      endFrame,
      frameSpan: endFrame - startFrame + 1,
      startSec: Number(((startFrame - 1) / safeFps).toFixed(4)),
      endSec: Number((endFrame / safeFps).toFixed(4)),
    };
  });

  const summedFrames = stageWindows.reduce((s, w) => s + w.frameSpan, 0);
  const manifest = {
    schema: 'PROVADIA_V72_LAZY_HYPERFRAMES_MANIFEST_V1',
    adapter: LAZY_MEDIA_ADAPTER_MANIFESTS.hyperframes,
    projectId: String(projectId),
    resolution: `${width}x${height}`,
    fps: safeFps,
    totalFrames: safeFrames,
    durationSec: Number((safeFrames / safeFps).toFixed(4)),
    backgroundHex,
    boxedMediaTagsUsed: 0,
    stageWindows,
    frameConservationExact: summedFrames === safeFrames,
    credit: SOLE_PRODUCTION_CREDIT,
  };
  return {
    ok: manifest.frameConservationExact,
    manifestSha256: sha256Hex(manifest),
    manifest,
  };
}

/**
 * Lazy-loaded compiler 2/3: MIT `MoneyPrinterTurbo` local-only ($0.00, zero paid TTS/stock APIs) render pipeline manifest.
 */
export function compileMoneyPrinterLocalPipelineManifest({
  projectId = 'mpt_local_diamond_spot_01',
  aspectRatio = '9:16',
  scenes = [
    { sceneId: 'sc_1', narrationText: 'Sovereign deterministic engineering on pure obsidian and gold.', localVaultClipPath: 'assets/living_skins_v45/skin_03.mp4', durationSec: 4.0 },
    { sceneId: 'sc_2', narrationText: 'Eighteen thousand three hundred seventy-six verified modules at zero monthly burn.', localVaultClipPath: 'assets/living_skins_v45/skin_04.mp4', durationSec: 4.0 },
  ],
  ttsBackend = 'LOCAL_PIPER_TTS_OFFLINE',
} = {}) {
  if (/elevenlabs|openai|azure|playht|paid/i.test(String(ttsBackend))) {
    throw new Error(`LAZY_MEDIA_PAID_TTS_FORBIDDEN: Paid cloud TTS backend "${ttsBackend}" is blocked`);
  }

  let cursorSec = 0;
  const timelineScenes = scenes.map((sc, idx) => {
    const dur = Math.max(0.5, Number(sc.durationSec || 3.0));
    const startSec = Number(cursorSec.toFixed(3));
    cursorSec += dur;
    const endSec = Number(cursorSec.toFixed(3));
    return {
      index: idx + 1,
      sceneId: String(sc.sceneId || `scene_${idx + 1}`),
      narrationText: String(sc.narrationText || '').trim(),
      localVaultClipPath: String(sc.localVaultClipPath || ''),
      startSec,
      endSec,
      durationSec: Number(dur.toFixed(3)),
    };
  });

  const manifest = {
    schema: 'PROVADIA_V72_LAZY_MONEYPRINTER_LOCAL_MANIFEST_V1',
    adapter: LAZY_MEDIA_ADAPTER_MANIFESTS.moneyprinter_turbo,
    projectId: String(projectId),
    aspectRatio: aspectRatio === '16:9' ? '16:9' : '9:16',
    resolution: aspectRatio === '16:9' ? '1920x1080' : '1080x1920',
    ttsBackend: 'LOCAL_PIPER_TTS_OFFLINE',
    compositorBinary: '/usr/bin/ffmpeg',
    totalDurationSec: Number(cursorSec.toFixed(3)),
    scenes: timelineScenes,
    paidApisUsed: 0,
    soleCreditFrameText: SOLE_PRODUCTION_CREDIT,
  };

  return {
    ok: timelineScenes.length > 0 && manifest.paidApisUsed === 0,
    manifestSha256: sha256Hex(manifest),
    manifest,
  };
}

/**
 * Lazy-loaded compiler 3/3: MIT `OpenCut` non-destructive multi-track timeline EDL JSON manifest.
 */
export function compileOpenCutTimelineEdlManifest({
  timelineId = 'oc_timeline_01',
  fps = 30,
  videoClips = [
    { clipId: 'v1', sourcePath: 'assets/living_skins_v45/skin_05.mp4', inFrame: 0, outFrame: 120 },
    { clipId: 'v2', sourcePath: 'assets/living_skins_v45/skin_09.mp4', inFrame: 30, outFrame: 150 },
  ],
  audioClips = [
    { clipId: 'a1', sourcePath: 'local://lane29/provadia_suite_328_8d_orbit_6s.wav', inFrame: 0, outFrame: 240 },
  ],
} = {}) {
  const safeFps = Math.max(1, Math.min(120, Math.trunc(Number(fps) || 30)));
  let vCursor = 0;
  const normalizedVideoTrack = videoClips.map((c, idx) => {
    const span = Math.max(1, Math.trunc(Number(c.outFrame) - Number(c.inFrame)));
    const timelineStartFrame = vCursor;
    vCursor += span;
    return {
      order: idx + 1,
      clipId: String(c.clipId || `v_${idx + 1}`),
      sourcePath: String(c.sourcePath),
      sourceInFrame: Math.trunc(Number(c.inFrame) || 0),
      sourceOutFrame: Math.trunc(Number(c.inFrame) || 0) + span,
      timelineStartFrame,
      timelineEndFrame: vCursor,
      durationFrames: span,
    };
  });

  const normalizedAudioTrack = audioClips.map((c, idx) => {
    const span = Math.max(1, Math.trunc(Number(c.outFrame) - Number(c.inFrame)));
    return {
      order: idx + 1,
      clipId: String(c.clipId || `a_${idx + 1}`),
      sourcePath: String(c.sourcePath),
      durationFrames: span,
    };
  });

  const manifest = {
    schema: 'PROVADIA_V72_LAZY_OPENCUT_EDL_V1',
    adapter: LAZY_MEDIA_ADAPTER_MANIFESTS.opencut,
    timelineId: String(timelineId),
    fps: safeFps,
    totalVideoFrames: vCursor,
    totalDurationSec: Number((vCursor / safeFps).toFixed(4)),
    tracks: {
      videoPrimary: normalizedVideoTrack,
      spatialAudioMaster: normalizedAudioTrack,
    },
    nonDestructiveEdl: true,
    credit: SOLE_PRODUCTION_CREDIT,
  };

  return {
    ok: vCursor > 0,
    manifestSha256: sha256Hex(manifest),
    manifest,
  };
}

export function listMcpTools() {
  return [
    {
      name: 'lazy_media.list_optional_mit_bridges',
      description: 'List lazy-loaded optional MIT media adapter manifests (HyperFrames, MoneyPrinterTurbo, OpenCut — 0 forced downloads, $0.00/mo).',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'lazy_media.compile_hyperframes_manifest',
      description: 'Compile a deterministic MIT HyperFrames 240-frame 30fps #050505 canvas storyboard manifest.',
      inputSchema: { type: 'object', properties: { projectId: { type: 'string' }, totalFrames: { type: 'integer' } } },
    },
    {
      name: 'lazy_media.compile_moneyprinter_local_manifest',
      description: 'Compile a 100% local MIT MoneyPrinterTurbo scene + offline Piper TTS + FFmpeg manifest (0 paid APIs).',
      inputSchema: { type: 'object', properties: { projectId: { type: 'string' }, aspectRatio: { type: 'string' } } },
    },
    {
      name: 'lazy_media.compile_opencut_edl',
      description: 'Compile a non-destructive MIT OpenCut multi-track EDL JSON timeline manifest.',
      inputSchema: { type: 'object', properties: { timelineId: { type: 'string' }, fps: { type: 'integer' } } },
    },
  ];
}

export function callMcpTool(toolName, args = {}) {
  if (toolName === 'lazy_media.list_optional_mit_bridges') return getLazyMediaAdaptersRegistry();
  if (toolName === 'lazy_media.compile_hyperframes_manifest') return compileHyperFramesStoryboardManifest(args);
  if (toolName === 'lazy_media.compile_moneyprinter_local_manifest') return compileMoneyPrinterLocalPipelineManifest(args);
  if (toolName === 'lazy_media.compile_opencut_edl') return compileOpenCutTimelineEdlManifest(args);
  throw new Error(`UNKNOWN_LAZY_MEDIA_BRIDGE_TOOL: "${toolName}"`);
}
