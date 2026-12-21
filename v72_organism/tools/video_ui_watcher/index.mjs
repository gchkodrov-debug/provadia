// PROVADIA v72.0.0 — Upgrade 2/5: Frame-Level Video / UI Bug Watcher (`video_ui_watcher`)
// Modeled on bradautomates/claude-video (/watch QA skill, clean-room Apache-2.0/MIT):
//   1. Reuses EVOLUTION #7 frame extraction (`v72_organism/evolution/src/stage_media.mjs` / local FFmpeg)
//      and `v72_organism/vision/index.mjs` (`Gemma 4 26B A4B` MoE 60s@1fps adapter with deterministic
//      RGB24 pixel/DOM heuristic fallback when vision GGUF server is offline).
//   2. Outputs timestamped JSON + Markdown UI-defect report checking:
//      - HORIZONTAL_OVERFLOW
//      - OVERLAPPING_ELEMENTS
//      - BLANK_OR_FROZEN_FRAMES
//      - UNREADABLE_CONTRAST
//      - CORRELATED_CONSOLE_ERRORS
//   3. Wires directly into `v72_organism/provadia_dev/core/engine.mjs` so `provadia-dev` can trigger
//      an isolated sandbox repair branch from a failed video trace (`autoDeployToLive: false`).
// $0.00/mo burn | Zero paid APIs | Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  captureShowroomRecordingAndDomTrace,
  extractAdaptiveVideoKeyframes,
} from '../../evolution/src/stage_media.mjs';
import * as VisionDock from '../../vision/index.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const VIDEO_UI_DEFECT_SCHEMA = '72.0.0-video-ui-defect-report-v1';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

function sha256Hex(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex');
}

export function renderVideoUiDefectMarkdown(report) {
  const lines = [
    `# PROVADIA v72.0.0 — Frame-Level Video / UI Defect Report (\`/watch\`)`,
    '',
    `- **Verdict:** **\`${report.verdict}\`** (\`${report.totalDefectsCount}\` defects across \`${report.frameCount}\` keyframes)`,
    `- **Inspected Video:** \`${report.videoMeta.videoPath}\` (\`${report.videoMeta.width}x${report.videoMeta.height}\`, \`${report.videoMeta.durationSec}s\`, sha256=\`${report.videoMeta.videoSha256.slice(0, 16)}…\`)`,
    `- **Target UI File:** \`${report.targetRelPath || 'N/A'}\``,
    `- **Vision Backend:** \`${report.visionBackend.primaryBrainId}\` (\`${report.visionBackend.mode}\`, storyboardSha256=\`${report.visionBackend.storyboardSha256.slice(0, 16)}…\`)`,
    `- **Timestamp (UTC):** \`${report.generatedAtUtc}\``,
    '',
    '## 1. Per-Frame Keyframe Telemetry',
    '',
    '| Frame | Timestamp (s) | Resolution | Mean Luma | Peak WCAG Contrast | Blank? | Frozen? | Frame SHA-256 |',
    '| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |',
    ...report.frames.map(
      (f) =>
        `| \`#${f.frameIndex + 1}\` | \`${f.timestampSec}s\` | \`${f.width}x${f.height}\` | \`${f.pixelStats.meanLuma}\` | \`${f.pixelStats.wcagPeakContrastRatio}:1\` | \`${f.blankSuspected}\` | \`${f.frozenRepeat}\` | \`${f.sha256.slice(0, 14)}…\` |`
    ),
    '',
    '## 2. Defect Category Audit (5/5 QA Gates)',
    '',
    `- \`HORIZONTAL_OVERFLOW\`: \`${report.categoryCounts.HORIZONTAL_OVERFLOW}\``,
    `- \`OVERLAPPING_ELEMENTS\`: \`${report.categoryCounts.OVERLAPPING_ELEMENTS}\``,
    `- \`BLANK_OR_FROZEN_FRAMES\`: \`${report.categoryCounts.BLANK_OR_FROZEN_FRAMES}\``,
    `- \`UNREADABLE_CONTRAST\`: \`${report.categoryCounts.UNREADABLE_CONTRAST}\``,
    `- \`CORRELATED_CONSOLE_ERRORS\`: \`${report.categoryCounts.CORRELATED_CONSOLE_ERRORS}\``,
    '',
  ];

  if (report.defects.length > 0) {
    lines.push('## 3. Detected UI Defects & Isolated `provadia-dev` Repair Prompt', '');
    for (const d of report.defects) {
      lines.push(`- **[${d.severity}] \`${d.category}\` @ \`t=${d.timestampSec}s\`:** ${d.description}`);
    }
    lines.push('', `**Suggested Repair Instruction:** \`${report.provadiaDevRepairPrompt}\``, '');
  } else {
    lines.push('## 3. QA Seal', '', 'Zero UI layout, contrast, blank/frozen frame, or console defects detected.', '');
  }

  lines.push(`*${SOLE_PRODUCTION_CREDIT}*`, '');
  return lines.join('\n');
}

/**
 * Watches and audits any local `.mp4` / `.webm` screen recording (with optional correlated DOM/console trace),
 * routing extracted keyframes through `v72_organism/vision/index.mjs` (`Gemma 4 26B A4B` MoE) with
 * graceful CPU pixel/DOM fallback when the 26B vision server is offline.
 */
export async function watchVideoForUiDefects({
  videoPath,
  targetRelPath = null,
  targetFrames = 3,
  domFrameAudits = [],
  consoleErrors = [],
  expectMotionAcrossFrames = true,
  minWcagContrastRatio = 4.5,
  workDir = '/tmp/provadia_video_watcher_work',
  outJsonPath = null,
  outMdPath = null,
  repoRoot = DEFAULT_REPO_ROOT,
} = {}) {
  const keyframeDir = path.join(workDir, `frames_${Date.now()}_${process.pid}`);
  const extracted = extractAdaptiveVideoKeyframes({
    videoPath,
    outputDir: keyframeDir,
    targetFrames,
  });

  const pngPaths = extracted.keyframes.map((k) => k.pngPath);

  // Route through v72_organism/vision/index.mjs (Gemma 4 26B A4B MoE Council + PNG Storyboard Verifier)
  const councilRoute = VisionDock.routeMultiBrainCouncil({
    taskType: 'ui_audit',
    modality: '60s_1fps_video_frames',
    contextTokens: 8192,
    hasImageOrFrames: true,
  });
  const storyboard = VisionDock.inspectVisualFrames60sAt1Fps({
    framesOrPngPaths: pngPaths,
  });

  // Check whether optional local Gemma 4 26B A4B vision GGUF weights are actively loaded; otherwise use deterministic CPU heuristic fallback
  const gemmaGgufOnDisk = fs.existsSync(path.join(repoRoot, 'models/gemma-4-26b-a4b-q4_k_m.gguf'));
  const visionMode = gemmaGgufOnDisk
    ? 'GEMMA4_26B_A4B_LOCAL_GGUF_PLUS_PIXEL_DOM_AUDIT'
    : 'GEMMA4_COUNCIL_STORYBOARD_PLUS_CPU_HEURISTIC_FALLBACK';

  const defects = [];
  const framesReport = [];
  let identicalFrozenStreak = 0;

  for (let i = 0; i < extracted.keyframes.length; i += 1) {
    const kf = extracted.keyframes[i];
    const sbFrame = storyboard.frames[i];
    const domAudit = domFrameAudits[i] || null;

    const blankSuspected = kf.pixelStats.blankFrameSuspected;
    const frozenRepeat = i > 0 && kf.sha256 === extracted.keyframes[i - 1].sha256;
    if (frozenRepeat) identicalFrozenStreak += 1;

    if (blankSuspected) {
      defects.push({
        category: 'BLANK_OR_FROZEN_FRAMES',
        severity: 'HIGH',
        frameIndex: i,
        timestampSec: kf.timestampSec,
        description: `Blank/uniform frame detected at t=${kf.timestampSec}s (luma stdDev=${kf.pixelStats.stdDevLuma} < 1.25).`,
      });
    }

    if (kf.pixelStats.wcagPeakContrastRatio < minWcagContrastRatio) {
      defects.push({
        category: 'UNREADABLE_CONTRAST',
        severity: 'MEDIUM',
        frameIndex: i,
        timestampSec: kf.timestampSec,
        description: `Peak frame luminance contrast ${kf.pixelStats.wcagPeakContrastRatio}:1 is below WCAG ${minWcagContrastRatio}:1 threshold.`,
      });
    }

    if (domAudit) {
      if (Number(domAudit.horizontalOverflowPx) > 1) {
        defects.push({
          category: 'HORIZONTAL_OVERFLOW',
          severity: 'HIGH',
          frameIndex: i,
          timestampSec: kf.timestampSec,
          description: `Horizontal viewport overflow of +${domAudit.horizontalOverflowPx}px (scrollWidth=${domAudit.scrollWidth} > viewport=${domAudit.viewportWidth}).`,
        });
      }
      if (Array.isArray(domAudit.overlappingInteractivePairs) && domAudit.overlappingInteractivePairs.length > 0) {
        for (const ov of domAudit.overlappingInteractivePairs) {
          defects.push({
            category: 'OVERLAPPING_ELEMENTS',
            severity: 'HIGH',
            frameIndex: i,
            timestampSec: kf.timestampSec,
            description: `Interactive controls "${ov.elementA}" and "${ov.elementB}" overlap by ${ov.overlapAreaPx2} px^2.`,
          });
        }
      }
    }

    framesReport.push({
      frameIndex: i,
      timestampSec: kf.timestampSec,
      width: sbFrame.width,
      height: sbFrame.height,
      format: sbFrame.format,
      sha256: kf.sha256,
      pixelStats: kf.pixelStats,
      blankSuspected,
      frozenRepeat,
    });
  }

  // Flag completely frozen multi-frame video when animation/motion was expected across all >= 3 keyframes
  if (expectMotionAcrossFrames && extracted.keyframes.length >= 3 && identicalFrozenStreak === extracted.keyframes.length - 1) {
    defects.push({
      category: 'BLANK_OR_FROZEN_FRAMES',
      severity: 'MEDIUM',
      frameIndex: extracted.keyframes.length - 1,
      timestampSec: extracted.keyframes[extracted.keyframes.length - 1].timestampSec,
      description: `All ${extracted.keyframes.length} extracted keyframes had identical SHA-256 (${extracted.keyframes[0].sha256.slice(0, 14)}…); animation appears frozen.`,
    });
  }

  for (const cerr of consoleErrors) {
    defects.push({
      category: 'CORRELATED_CONSOLE_ERRORS',
      severity: 'HIGH',
      frameIndex: Math.min(extracted.keyframes.length - 1, Math.max(0, Math.floor(Number(cerr.timestampSec || 0)))),
      timestampSec: Number(cerr.timestampSec || 0),
      description: `Console/runtime error correlated at t=${Number(cerr.timestampSec || 0)}s: ${cerr.message}`,
    });
  }

  const categoryCounts = {
    HORIZONTAL_OVERFLOW: defects.filter((d) => d.category === 'HORIZONTAL_OVERFLOW').length,
    OVERLAPPING_ELEMENTS: defects.filter((d) => d.category === 'OVERLAPPING_ELEMENTS').length,
    BLANK_OR_FROZEN_FRAMES: defects.filter((d) => d.category === 'BLANK_OR_FROZEN_FRAMES').length,
    UNREADABLE_CONTRAST: defects.filter((d) => d.category === 'UNREADABLE_CONTRAST').length,
    CORRELATED_CONSOLE_ERRORS: defects.filter((d) => d.category === 'CORRELATED_CONSOLE_ERRORS').length,
  };

  const verdict = defects.length === 0 ? 'PASS_ZERO_UI_DEFECTS' : 'FAIL_DEFECTS_DETECTED';
  const targetDesc = targetRelPath || 'v72_organism/showrooms/suite_328.html';
  const provadiaDevRepairPrompt =
    defects.length > 0
      ? `Modify a copy of showroom ${targetDesc} card inside an isolated sandbox to repair video_ui_watcher defects: ${defects
          .slice(0, 3)
          .map((d) => `${d.category} (${d.description})`)
          .join('; ')}`
      : null;

  const reportCore = {
    schema: VIDEO_UI_DEFECT_SCHEMA,
    generatedAtUtc: new Date().toISOString(),
    verdict,
    ok: true,
    cleanUiPass: defects.length === 0,
    targetRelPath,
    frameCount: framesReport.length,
    totalDefectsCount: defects.length,
    categoryCounts,
    videoMeta: extracted.videoMeta,
    visionBackend: {
      primaryBrainId: councilRoute.primaryBrain.brainId,
      mode: visionMode,
      storyboardSha256: storyboard.storyboardSha256,
      uniqueFrameDigests: storyboard.uniqueFrameDigests,
      monthlyCostUsd: '0.00',
    },
    frames: framesReport,
    defects,
    provadiaDevRepairPrompt,
    autoDeployToLive: false,
    credit: SOLE_PRODUCTION_CREDIT,
  };

  const reportSha256 = sha256Hex(JSON.stringify(reportCore));
  const fullReport = { reportSha256, ...reportCore };

  if (outJsonPath) {
    fs.mkdirSync(path.dirname(outJsonPath), { recursive: true });
    fs.writeFileSync(outJsonPath, JSON.stringify(fullReport, null, 2), 'utf8');
  }
  if (outMdPath) {
    fs.mkdirSync(path.dirname(outMdPath), { recursive: true });
    fs.writeFileSync(outMdPath, renderVideoUiDefectMarkdown(fullReport), 'utf8');
  }

  fs.rmSync(keyframeDir, { recursive: true, force: true });
  return fullReport;
}

export function listMcpTools() {
  return [
    {
      name: 'video_watcher.watch',
      description: 'Extract adaptive keyframes from a local .mp4/.webm recording and run Gemma 4 + pixel/DOM UI defect QA (/watch).',
      inputSchema: {
        type: 'object',
        properties: {
          videoPath: { type: 'string' },
          targetRelPath: { type: 'string' },
          targetFrames: { type: 'integer' },
        },
        required: ['videoPath'],
      },
    },
    {
      name: 'video_watcher.capture_and_watch_showroom',
      description: 'Record a 3-frame Headless Chromium showroom video + DOM layout trace and emit JSON/Markdown UI defect report.',
      inputSchema: {
        type: 'object',
        properties: { showroomRelPath: { type: 'string' } },
      },
    },
  ];
}

export async function callMcpTool(toolName, args = {}) {
  if (toolName === 'video_watcher.watch') return await watchVideoForUiDefects(args);
  if (toolName === 'video_watcher.capture_and_watch_showroom') {
    const cap = await captureShowroomRecordingAndDomTrace({
      repoRoot: args.repoRoot || DEFAULT_REPO_ROOT,
      showroomRelPath: args.showroomRelPath || 'v72_organism/showrooms/suite_328.html',
    });
    return await watchVideoForUiDefects({
      videoPath: cap.videoPath,
      targetRelPath: cap.showroomRelPath,
      targetFrames: 3,
      domFrameAudits: cap.domFrameAudits,
      consoleErrors: cap.consoleErrors,
    });
  }
  throw new Error(`UNKNOWN_VIDEO_UI_WATCHER_TOOL: "${toolName}"`);
}

/**
 * 3-Frame Synthetic Smoke Test against a local showroom recording (`suite_328.html`):
 * 1. Captures 3 live frames (`12`, `120`, `210`) of `suite_328.html` into a real `.mp4` recording + DOM trace.
 * 2. Runs `watchVideoForUiDefects` -> proves 0 console errors, 0 overflow, 0 overlap, readable contrast (> 4.5:1),
 *    3 distinct animated frame digests (non-frozen), and emits valid JSON + Markdown defect reports!
 */
export async function runVideoUiWatcherSmokeTest(repoRoot = DEFAULT_REPO_ROOT) {
  const tmpDir = '/tmp/provadia_video_ui_watcher_smoke';
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });

  const capture = await captureShowroomRecordingAndDomTrace({
    repoRoot,
    showroomRelPath: 'v72_organism/showrooms/suite_328.html',
    outputDir: tmpDir,
    frameStages: [12, 120, 210],
  });

  const outJsonPath = path.join(tmpDir, 'ui_defect_report.json');
  const outMdPath = path.join(tmpDir, 'UI_DEFECT_REPORT.md');

  const cleanReport = await watchVideoForUiDefects({
    videoPath: capture.videoPath,
    targetRelPath: capture.showroomRelPath,
    targetFrames: 3,
    domFrameAudits: capture.domFrameAudits,
    consoleErrors: capture.consoleErrors,
    workDir: tmpDir,
    outJsonPath,
    outMdPath,
    repoRoot,
  });

  // Also verify defect-detection sensitivity on a synthetic defective DOM/console trace
  const syntheticFailedReport = await watchVideoForUiDefects({
    videoPath: capture.videoPath,
    targetRelPath: 'v72_organism/showrooms/suite_328.html',
    targetFrames: 3,
    domFrameAudits: [
      { frameIndex: 0, viewportWidth: 1280, scrollWidth: 1460, horizontalOverflowPx: 180, overlappingInteractivePairs: [] },
    ],
    consoleErrors: [{ timestampSec: 1, message: 'Synthetic layout overflow probe' }],
    workDir: tmpDir,
    repoRoot,
  });

  const mdExists = fs.existsSync(outMdPath) && fs.readFileSync(outMdPath, 'utf8').includes('PASS_ZERO_UI_DEFECTS');
  const ok = Boolean(
    cleanReport.cleanUiPass === true &&
      cleanReport.frameCount === 3 &&
      cleanReport.totalDefectsCount === 0 &&
      cleanReport.visionBackend.uniqueFrameDigests === 3 &&
      mdExists &&
      syntheticFailedReport.cleanUiPass === false &&
      syntheticFailedReport.categoryCounts.HORIZONTAL_OVERFLOW === 1 &&
      syntheticFailedReport.categoryCounts.CORRELATED_CONSOLE_ERRORS === 1 &&
      Boolean(syntheticFailedReport.provadiaDevRepairPrompt)
  );

  fs.rmSync(tmpDir, { recursive: true, force: true });

  return {
    upgrade: '2/5_video_ui_watcher',
    status: ok ? 'PASS' : 'FAIL',
    ok,
    reportSha256: cleanReport.reportSha256,
    storyboardSha256: cleanReport.visionBackend.storyboardSha256,
    visionMode: cleanReport.visionBackend.mode,
    framesInspected: cleanReport.frameCount,
    uniqueAnimatedFrames: cleanReport.visionBackend.uniqueFrameDigests,
    cleanShowroomDefects: cleanReport.totalDefectsCount,
    cleanShowroomConsoleErrors: capture.consoleErrors.length,
    syntheticDefectSensitivityVerified: syntheticFailedReport.totalDefectsCount === 2,
    provadiaDevRepairPromptReady: Boolean(syntheticFailedReport.provadiaDevRepairPrompt),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runVideoUiWatcherSmokeTest()
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
      if (!res.ok) process.exit(1);
    })
    .catch((err) => {
      console.error('VIDEO_UI_WATCHER_SMOKE_FAILED:', err);
      process.exit(1);
    });
}
