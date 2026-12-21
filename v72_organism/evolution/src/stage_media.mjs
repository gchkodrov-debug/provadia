// PROVADIA v72.0.0 — EVOLUTION #7 Media Stage (`v72_organism/evolution/src/stage_media.mjs`)
// Deterministic local FFmpeg / FFprobe adaptive keyframe extractor, RGB24 luminance/contrast analyzer,
// and Headless Chromium multi-frame showroom video + DOM layout trace recorder ($0.00/mo, zero cloud APIs).
// Sole Credit: "A PROVADIA Production."

import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

export const FFMPEG_BIN = '/usr/bin/ffmpeg';
export const FFPROBE_BIN = '/usr/bin/ffprobe';
export const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

/**
 * Probes a local .mp4 / .webm file via ffprobe (read-only).
 */
export function probeLocalVideoMetadata(videoPath) {
  const abs = path.resolve(videoPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`STAGE_MEDIA_VIDEO_NOT_FOUND: "${abs}"`);
  }
  const raw = execFileSync(
    FFPROBE_BIN,
    [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=codec_name,width,height,r_frame_rate,nb_frames:format=duration,size,format_name',
      '-of',
      'json',
      abs,
    ],
    { encoding: 'utf8', timeout: 20000 }
  );
  const parsed = JSON.parse(raw || '{}');
  const st = (parsed.streams || [])[0] || {};
  const fmt = parsed.format || {};
  const [numStr, denStr] = String(st.r_frame_rate || '30/1').split('/');
  const fps = Number(denStr) > 0 ? Number(numStr) / Number(denStr) : 30;
  const durationSec = Number(fmt.duration || 0) || (Number(st.nb_frames || 3) / Math.max(1, fps));

  return {
    videoPath: abs,
    videoSha256: sha256File(abs),
    byteSize: Number(fmt.size || fs.statSync(abs).size),
    formatName: fmt.format_name || path.extname(abs).slice(1),
    codecName: st.codec_name || 'unknown',
    width: Number(st.width || 0),
    height: Number(st.height || 0),
    nbFrames: Number(st.nb_frames || 0),
    fps: Number(fps.toFixed(3)),
    durationSec: Number(durationSec.toFixed(3)),
  };
}

/**
 * Computes fast deterministic RGB24 pixel luminance, variance, and contrast spread (P95 vs P05 WCAG ratio)
 * for an extracted PNG keyframe using ffmpeg rawvideo downsampled 160x90 inspection.
 */
export function analyzePngFramePixelLuminance(pngPath) {
  const w = 640;
  const h = 360;
  const rgbBuf = execFileSync(
    FFMPEG_BIN,
    [
      '-v',
      'error',
      '-i',
      pngPath,
      '-vf',
      `scale=${w}:${h}`,
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgb24',
      'pipe:1',
    ],
    { maxBuffer: 8 * 1024 * 1024, timeout: 15000 }
  );

  const pixelCount = Math.floor(rgbBuf.length / 3);
  if (pixelCount === 0) {
    return {
      meanLuma: 0,
      stdDevLuma: 0,
      p05RelLum: 0,
      p995RelLum: 0,
      wcagPeakContrastRatio: 1.0,
      blankFrameSuspected: true,
    };
  }

  const lumas = new Float64Array(pixelCount);
  const relLums = new Float64Array(pixelCount);
  let sum = 0;

  const srgbToLinear = (c8) => {
    const c = c8 / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };

  for (let i = 0; i < pixelCount; i += 1) {
    const r = rgbBuf[i * 3];
    const g = rgbBuf[i * 3 + 1];
    const b = rgbBuf[i * 3 + 2];
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    lumas[i] = y;
    sum += y;
    relLums[i] = 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
  }

  const mean = sum / pixelCount;
  let sqDiff = 0;
  for (let i = 0; i < pixelCount; i += 1) {
    const d = lumas[i] - mean;
    sqDiff += d * d;
  }
  const stdDev = Math.sqrt(sqDiff / pixelCount);

  const sortedRel = Array.from(relLums).sort((a, b) => a - b);
  const p05 = sortedRel[Math.floor(pixelCount * 0.05)] ?? 0;
  const p995 = sortedRel[Math.min(pixelCount - 1, Math.floor(pixelCount * 0.995))] ?? 0;
  const wcagPeakContrastRatio = (Math.max(p995, p05) + 0.05) / (Math.min(p995, p05) + 0.05);

  return {
    meanLuma: Number(mean.toFixed(3)),
    stdDevLuma: Number(stdDev.toFixed(3)),
    p05RelLum: Number(p05.toFixed(5)),
    p995RelLum: Number(p995.toFixed(5)),
    wcagPeakContrastRatio: Number(wcagPeakContrastRatio.toFixed(3)),
    blankFrameSuspected: stdDev < 1.25,
  };
}

/**
 * Extracts adaptive keyframes (`targetFrames`, capped at 60 per Gemma 4 60s@1fps contract)
 * from any local `.mp4` or `.webm` screen recording into `outputDir`.
 */
export function extractAdaptiveVideoKeyframes({
  videoPath,
  outputDir,
  targetFrames = 3,
} = {}) {
  const meta = probeLocalVideoMetadata(videoPath);
  const maxFrames = Math.max(1, Math.min(60, Math.trunc(Number(targetFrames) || 3)));
  fs.mkdirSync(outputDir, { recursive: true });

  const dur = Math.max(0.2, meta.durationSec);
  const frameStepSec = 1 / Math.max(1, meta.fps || 30);
  const maxSafeSeekSec = Math.max(0, dur - frameStepSec * 1.05);
  const totalKnownFrames = meta.nbFrames > 0 ? meta.nbFrames : Math.max(1, Math.round(dur * (meta.fps || 1)));
  const extracted = [];

  for (let i = 0; i < maxFrames; i += 1) {
    const ratio = maxFrames === 1 ? 0.0 : i / (maxFrames - 1);
    const outPng = path.join(outputDir, `keyframe_${String(i + 1).padStart(3, '0')}.png`);
    let tsSec;

    if (totalKnownFrames <= 120) {
      const targetFrameIdx = Math.min(totalKnownFrames - 1, Math.round(ratio * (totalKnownFrames - 1)));
      tsSec = Number((targetFrameIdx * frameStepSec).toFixed(3));
      execFileSync(
        FFMPEG_BIN,
        [
          '-y',
          '-v',
          'error',
          '-i',
          meta.videoPath,
          '-vf',
          `select=eq(n\\,${targetFrameIdx})`,
          '-vsync',
          'vfr',
          '-frames:v',
          '1',
          outPng,
        ],
        { timeout: 20000 }
      );
    } else {
      tsSec = Number((ratio * maxSafeSeekSec).toFixed(3));
      execFileSync(
        FFMPEG_BIN,
        [
          '-y',
          '-v',
          'error',
          '-ss',
          String(tsSec),
          '-i',
          meta.videoPath,
          '-frames:v',
          '1',
          outPng,
        ],
        { timeout: 20000 }
      );
    }
    const pixelStats = analyzePngFramePixelLuminance(outPng);
    extracted.push({
      frameIndex: i,
      timestampSec: tsSec,
      pngPath: outPng,
      sha256: sha256File(outPng),
      pixelStats,
    });
  }

  return {
    ok: true,
    videoMeta: meta,
    frameCount: extracted.length,
    keyframes: extracted,
  };
}

/**
 * Captures a real 3-frame Headless Chromium showroom recording (.webm or .mp4) + correlated DOM layout
 * & console trace from any local showroom HTML page inside `/root/provadia-forge`.
 */
export async function captureShowroomRecordingAndDomTrace({
  repoRoot = '/root/provadia-forge',
  showroomRelPath = 'v72_organism/showrooms/suite_328.html',
  outputDir = '/tmp/provadia_video_watcher_capture',
  frameStages = [12, 120, 210],
} = {}) {
  const root = path.resolve(repoRoot);
  fs.mkdirSync(outputDir, { recursive: true });

  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
  };

  const server = http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || '/').split('?')[0]);
    if (clean === '/favicon.ico') {
      res.statusCode = 204;
      res.end();
      return;
    }
    const fp = path.resolve(root, clean.replace(/^\/+/, ''));
    if ((!fp.startsWith(`${root}${path.sep}`) && fp !== root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    res.setHeader('Content-Type', mime[path.extname(fp).toLowerCase()] || 'application/octet-stream');
    fs.createReadStream(fp).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const httpPort = server.address().port;
  const cdpPort = 9640 + (process.pid % 180);

  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1280,720',
      `--remote-debugging-port=${cdpPort}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let ws = null;
  const consoleErrors = [];
  const domFrameAudits = [];
  const rawCapturePngs = [];

  try {
    let targets = null;
    for (let i = 0; i < 40; i += 1) {
      try {
        const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        if (r.ok) {
          targets = await r.json();
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 140));
    }
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        consoleErrors.push({
          timestampSec: domFrameAudits.length,
          message: (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' '),
        });
      } else if (msg.method === 'Runtime.exceptionThrown') {
        consoleErrors.push({
          timestampSec: domFrameAudits.length,
          message: msg.params.exceptionDetails?.text || 'UncaughtException',
        });
      }
    });

    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve);
      ws.addEventListener('error', reject);
    });

    const sendCdp = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await sendCdp('Page.enable');
    await sendCdp('Runtime.enable');
    await sendCdp('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 720,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const url = `http://127.0.0.1:${httpPort}/${showroomRelPath.replace(/^\/+/, '')}`;
    await sendCdp('Page.navigate', { url });
    await new Promise((r) => setTimeout(r, 450));

    for (let idx = 0; idx < frameStages.length; idx += 1) {
      const frameNum = frameStages[idx];
      const auditRes = await sendCdp('Runtime.evaluate', {
        expression: `JSON.stringify((() => {
          if (window.__MEGA_SHOWROOM && typeof window.__MEGA_SHOWROOM.setFrame === 'function') {
            window.__MEGA_SHOWROOM.setFrame(${frameNum});
          }
          const docEl = document.documentElement;
          const horizontalOverflowPx = Math.max(0, docEl.scrollWidth - window.innerWidth);

          // Check visible button bounding-box overlaps
          const btns = Array.from(document.querySelectorAll('button'))
            .map((b) => ({ id: b.id || b.textContent.trim().slice(0, 24), r: b.getBoundingClientRect() }))
            .filter((x) => x.r.width > 2 && x.r.height > 2);
          const overlaps = [];
          for (let i = 0; i < btns.length; i += 1) {
            for (let j = i + 1; j < btns.length; j += 1) {
              const a = btns[i].r;
              const b = btns[j].r;
              const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
              const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
              if (ix * iy > 16) {
                overlaps.push({ elementA: btns[i].id, elementB: btns[j].id, overlapAreaPx2: Math.round(ix * iy) });
              }
            }
          }
          return {
            frameNum: ${frameNum},
            viewportWidth: window.innerWidth,
            scrollWidth: docEl.scrollWidth,
            horizontalOverflowPx,
            overlappingInteractivePairs: overlaps,
          };
        })())`,
        returnByValue: true,
      });

      domFrameAudits.push({
        frameIndex: idx,
        timestampSec: idx,
        ...JSON.parse(auditRes.result.value),
      });

      const shot = await sendCdp('Page.captureScreenshot', { format: 'png' });
      const pngPath = path.join(outputDir, `capture_${String(idx + 1).padStart(3, '0')}.png`);
      fs.writeFileSync(pngPath, Buffer.from(shot.data, 'base64'));
      rawCapturePngs.push(pngPath);
    }

    // Encode 3-frame 1fps MP4 screen recording via FFmpeg
    const outVideoPath = path.join(outputDir, 'showroom_3frame_capture.mp4');
    execFileSync(
      FFMPEG_BIN,
      [
        '-y',
        '-v',
        'error',
        '-framerate',
        '1',
        '-i',
        path.join(outputDir, 'capture_%03d.png'),
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        outVideoPath,
      ],
      { timeout: 25000 }
    );

    return {
      ok: true,
      showroomRelPath,
      videoPath: outVideoPath,
      videoSha256: sha256File(outVideoPath),
      rawCapturePngs,
      domFrameAudits,
      consoleErrors,
    };
  } finally {
    try {
      if (ws) ws.close();
    } catch {}
    chrome.kill('SIGKILL');
    server.close();
  }
}
