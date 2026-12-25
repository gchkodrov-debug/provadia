import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { manufactureSpatialArtifact } from './spatial_factory.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(PKG_ROOT, '..', '..');

function loadPlaywright() {
  const req = createRequire(import.meta.url);
  return req(path.join(WORKSPACE_ROOT, '.toolchain', 'node_modules', 'playwright'));
}

function startStaticLoopbackServer(dir) {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.glb': 'model/gltf-binary',
    '.png': 'image/png',
    '.webp': 'image/webp',
  };
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const full = path.resolve(dir, rel);
      if (!full.startsWith(path.resolve(dir)) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

/**
 * PROVADIA EVOLUTION — CINEMATIC INSTRUMENT MANUFACTURING ENGINE (Dept 18)
 *
 * 100% Local, Offline Replacement for the AI Surfer Cloud Pipeline (Whisk -> Flow -> EZGif):
 *   1. Manufactures genuine 3D glTF 2.0 instrument + real-time Three.js/Bloom Living Interface
 *   2. Locally captures pose-locked Matched Start (assembled) & End (exploded) reference frames
 *   3. Locally renders a crisp 30 FPS WebP frame sequence (90 frames = 3.0s @ 30 FPS) +
 *      exact projected 2D leader-line component coordinates (`leader_anchors.json`)
 *   4. Exports a Dual-Mode Web Application (`cinematic.html`) cleanly separating & unifying:
 *        - MODE A: 30 FPS Frame-Based Cinematic Presentation (Scroll + Click-to-Present + Leader Lines)
 *        - MODE B: Genuine Real-Time Interactive 3D (360° orbit, zoom, raycast functions, exact reassembly)
 *      Never confuses frame-based cinema with real-time 3D!
 */
export async function manufactureCinematicInstrument({
  blueprintPath,
  outDir,
  fps = 30,
  frameCount = 90,
}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const t0 = Date.now();

  // 1. Manufacture the genuine real-time 3D Living Interface (GLB + Three.js + Bloom + GLSL + real telemetry)
  const spatial = manufactureSpatialArtifact({ blueprintPath, outDir: absOut });
  const manifest = spatial.manifest;
  const telemetry = JSON.parse(fs.readFileSync(path.join(absOut, 'functional_data.json'), 'utf8'));

  // 2. Capture Matched Assembled/Exploded References + Local 30 FPS WebP Frame Sequence via headless WebGL2
  const refsDir = path.join(absOut, 'references');
  const framesDir = path.join(absOut, 'frames');
  fs.mkdirSync(refsDir, { recursive: true });
  fs.mkdirSync(framesDir, { recursive: true });

  const { chromium } = loadPlaywright();
  const { server, url } = await startStaticLoopbackServer(absOut);
  const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser = await chromium.launch({
    ...(fs.existsSync(chromePath) ? { executablePath: chromePath } : {}),
    headless: true,
    args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
  });

  const frameEntries = [];
  const leaderAnchorsByFrame = [];
  let startRefPath = path.join(refsDir, '00_start_assembled.png');
  let endRefPath = path.join(refsDir, '01_end_exploded.png');

  try {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__EVOLUTION_SPATIAL_API__?.isReady() === true, { timeout: 15000 });

    // Hide whisper text during clean frame rendering so frames are pure cinematic visuals
    await page.evaluate(() => {
      const w = document.getElementById('whisper-hint');
      if (w) w.style.display = 'none';
    });

    const basePos = manifest.cameraPreset.pos;
    const baseTarget = manifest.cameraPreset.target;
    const baseRad = Math.hypot(basePos[0], basePos[2]);
    const baseAng = Math.atan2(basePos[0], basePos[2]);
    const trackedParts = manifest.parts.filter((p) => p.role === 'activation_latch' || p.functionBinding || p.role === 'core');

    // Matched Reference Frame 0 (Assembled)
    await page.evaluate(({ p, t }) => {
      window.__EVOLUTION_SPATIAL_API__.setCamera(p[0], p[1], p[2], t[0], t[1], t[2]);
      window.__EVOLUTION_SPATIAL_API__.setUnfoldImmediate(0.0);
    }, { p: basePos, t: baseTarget });
    await page.screenshot({ path: startRefPath });

    // Matched Reference Frame 1 (Exploded at identical base camera pose!)
    await page.evaluate(({ p, t }) => {
      window.__EVOLUTION_SPATIAL_API__.setCamera(p[0], p[1], p[2], t[0], t[1], t[2]);
      window.__EVOLUTION_SPATIAL_API__.setUnfoldImmediate(1.0);
    }, { p: basePos, t: baseTarget });
    await page.screenshot({ path: endRefPath });

    // Render all `frameCount` (90) sequential frames at 30 FPS with subtle heroic camera orbit + exact 3D->2D leader anchors!
    const tmpPngs = [];
    for (let i = 0; i < frameCount; i++) {
      const u = i / Math.max(1, frameCount - 1);
      // Smooth unfold curve: 0 -> 1 across frames 0..74, cinematic reveal hold 75..89
      const unfold = Math.min(1.0, u / 0.82);
      const camAng = baseAng + Math.sin(u * Math.PI * 0.5) * 0.34;
      const camX = Math.sin(camAng) * baseRad;
      const camZ = Math.cos(camAng) * baseRad;
      const camY = basePos[1] + Math.sin(u * Math.PI) * 0.16;

      const anchors = await page.evaluate(({ cx, cy, cz, tx, ty, tz, p, names }) => {
        window.__EVOLUTION_SPATIAL_API__.setCamera(cx, cy, cz, tx, ty, tz);
        window.__EVOLUTION_SPATIAL_API__.setUnfoldImmediate(p);
        const out = {};
        for (const n of names) {
          const pt = window.__EVOLUTION_SPATIAL_API__.getScreenPointForPart(n);
          if (pt) {
            out[n] = {
              xPct: Number(((pt.x / window.innerWidth) * 100).toFixed(2)),
              yPct: Number(((pt.y / window.innerHeight) * 100).toFixed(2)),
            };
          }
        }
        return out;
      }, {
        cx: camX, cy: camY, cz: camZ,
        tx: baseTarget[0], ty: baseTarget[1], tz: baseTarget[2],
        p: unfold,
        names: trackedParts.map((p) => p.name),
      });

      const fname = `frame_${String(i + 1).padStart(4, '0')}`;
      const pngPath = path.join(framesDir, `${fname}.png`);
      await page.screenshot({ path: pngPath });
      tmpPngs.push(pngPath);
      leaderAnchorsByFrame.push({ frameIndex: i, unfold: Number(unfold.toFixed(4)), anchors });
      frameEntries.push(`frames/${fname}.webp`);
    }

    // Batch-encode all 90 PNGs -> crisp, lightweight WebP frames locally using Pillow (replacing EZGif!)
    const pyScript = `
import os, glob
from PIL import Image
d = r"${framesDir.replace(/\\/g, '\\\\')}"
for p in sorted(glob.glob(os.path.join(d, "frame_*.png"))):
    im = Image.open(p).convert("RGB")
    out_p = p[:-4] + ".webp"
    im.save(out_p, "WEBP", quality=84, method=4)
    os.remove(p)
print("ENCODED_WEBP_OK")
`;
    execFileSync('python', ['-c', pyScript], { encoding: 'utf8' });
  } finally {
    await browser.close();
    server.close();
  }

  let totalFrameBytes = 0;
  for (const rel of frameEntries) {
    totalFrameBytes += fs.statSync(path.join(absOut, rel)).size;
  }

  const framesManifest = {
    schemaVersion: '1.0.0',
    engine: 'PROVADIA EVOLUTION Local 30 FPS Cinematic Instrument Engine v1.0.0',
    replacesCloudTools: ['Google Whisk (local 3D matched start/end)', 'Google Flow/Veo (local 3D mechanical sweep)', 'EZGif (local Pillow 30 FPS WebP encoder)'],
    createdAtIso: new Date().toISOString(),
    blueprintId: manifest.blueprintId,
    title: manifest.title,
    fps,
    frameCount,
    durationSec: Number((frameCount / fps).toFixed(2)),
    resolution: '960x540',
    totalFrameSequenceBytes: totalFrameBytes,
    references: {
      startAssembled: {
        file: 'references/00_start_assembled.png',
        bytes: fs.statSync(startRefPath).size,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(startRefPath)).digest('hex'),
      },
      endExploded: {
        file: 'references/01_end_exploded.png',
        bytes: fs.statSync(endRefPath).size,
        sha256: crypto.createHash('sha256').update(fs.readFileSync(endRefPath)).digest('hex'),
      },
    },
    frames: frameEntries,
    leaderAnchors: leaderAnchorsByFrame,
    buildDurationMs: Date.now() - t0,
  };

  fs.writeFileSync(path.join(absOut, 'frames_manifest.json'), JSON.stringify(framesManifest, null, 2), 'utf8');

  // 3. Export Dual-Mode Living Cinematic Instrument Web App (`cinematic.html`)
  const cinematicHtml = buildDualModeCinematicHtml(manifest, framesManifest, telemetry);
  const cinematicPath = path.join(absOut, 'cinematic.html');
  fs.writeFileSync(cinematicPath, cinematicHtml, 'utf8');

  return {
    outDir: absOut,
    cinematicPath,
    realtime3dPath: path.join(absOut, 'index.html'),
    glbPath: spatial.glbPath,
    framesManifestPath: path.join(absOut, 'frames_manifest.json'),
    framesManifest,
  };
}

function buildDualModeCinematicHtml(manifest, framesManifest, telemetry) {
  const calloutParts = manifest.parts.filter((p) => p.functionBinding);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="icon" href="data:," />
<title>${manifest.title} — EVOLUTION Cinematic 30 FPS & Real-Time 3D Instrument</title>
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  html, body { width:100%; height:100%; background:#03060c; color:#e4f9ff; font-family:Segoe UI,system-ui,sans-serif; overflow:hidden; }
  #stage-cinema { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; background:#03060c; }
  #cinema-canvas { width:100vw; height:100vh; object-fit:contain; cursor:pointer; display:block; }
  #leader-svg { position:fixed; inset:0; width:100vw; height:100vh; pointer-events:none; z-index:5; }
  .leader-hotspot { pointer-events:auto; cursor:pointer; }
  #stage-3d { position:fixed; inset:0; width:100vw; height:100vh; display:none; border:0; background:#03060c; z-index:8; }
  /* Floating spatial holographic card triggered by clicking a leader-line component in Frame Cinema */
  #cinema-holo-card {
    position:fixed; right:28px; top:50%; transform:translateY(-50%); width:360px;
    background:rgba(5,20,32,0.84); border:1px solid rgba(36,240,255,0.58);
    box-shadow:0 0 28px rgba(36,240,255,0.22); border-radius:6px; padding:16px 18px;
    z-index:12; display:none; backdrop-filter:blur(8px);
  }
  #cinema-holo-card .code { display:inline-block; font-family:Consolas,monospace; font-size:11px; color:#f0c259; border:1px solid #f0c259; padding:2px 6px; margin-bottom:6px; }
  #cinema-holo-card h2 { font-size:15px; color:#e9fcff; letter-spacing:0.8px; text-transform:uppercase; }
  #cinema-holo-card .sub { font-size:11px; color:#24f0ff; font-family:Consolas,monospace; margin:4px 0 10px; }
  .metric-row { display:flex; justify-content:space-between; gap:10px; font-size:12px; padding:5px 0; border-bottom:1px solid rgba(255,255,255,0.08); }
  .metric-row .k { color:#f0c259; font-family:Consolas,monospace; font-size:11px; }
  .metric-row .v { color:#fff; text-align:right; }
  /* Minimal diegetic bottom mode strip — never a surrounding dashboard */
  .mode-whisper {
    position:fixed; left:50%; bottom:12px; transform:translateX(-50%);
    display:flex; align-items:center; gap:14px; z-index:20;
    background:rgba(4,12,22,0.68); border:1px solid rgba(36,240,255,0.32);
    border-radius:999px; padding:5px 14px; font-size:11px; letter-spacing:0.9px; text-transform:uppercase;
  }
  .mode-pill { color:#a8d9ea; cursor:pointer; user-select:none; padding:2px 8px; border-radius:999px; transition:all .15s; }
  .mode-pill.active { background:rgba(36,240,255,0.20); color:#24f0ff; border:1px solid rgba(36,240,255,0.55); }
  #frame-readout { font-family:Consolas,monospace; color:#f0c259; font-size:11px; }
</style>
</head>
<body>

<!-- MODE A: Local 30 FPS Frame-Driven Cinematic Presentation (AI Surfer Local Pipeline) -->
<div id="stage-cinema">
  <canvas id="cinema-canvas" width="960" height="540" aria-label="30 FPS Cinematic Instrument Canvas"></canvas>
  <svg id="leader-svg" viewBox="0 0 1280 720" preserveAspectRatio="none"></svg>
  <div id="cinema-holo-card">
    <div class="code" id="card-code">ARC-01</div>
    <h2 id="card-title">COMPONENT FUNCTION</h2>
    <div class="sub" id="card-sub">LIVE VERIFIED TELEMETRY</div>
    <div id="card-metrics"></div>
  </div>
</div>

<!-- MODE B: Genuine Real-Time Interactive 3D (Three.js + UnrealBloomPass + 360° Orbit + Raycast) -->
<iframe id="stage-3d" title="Genuine Real-Time Interactive 3D Instrument"></iframe>

<div class="mode-whisper">
  <span class="mode-pill active" id="pill-cinema">Mode A · 30 FPS Frame Cinema</span>
  <span class="mode-pill" id="pill-3d">Mode B · Real-Time Interactive 3D</span>
  <span id="frame-readout">FRAME 01 / ${framesManifest.frameCount} (30 FPS) · CLICK ARTIFACT TO PRESENT</span>
</div>

<script>
const MANIFEST = ${JSON.stringify(manifest)};
const FRAMES_META = ${JSON.stringify(framesManifest)};
const TELEMETRY = ${JSON.stringify(telemetry)};
const CALLOUT_PARTS = ${JSON.stringify(calloutParts)};

const canvas = document.getElementById('cinema-canvas');
const ctx = canvas.getContext('2d');
const leaderSvg = document.getElementById('leader-svg');
const iframe3d = document.getElementById('stage-3d');
const holoCard = document.getElementById('cinema-holo-card');

const images = new Array(FRAMES_META.frameCount);
let loadedCount = 0;
let currentFrame = 0;
let activeMode = 'frame_cinema_30fps'; // 'frame_cinema_30fps' | 'realtime_interactive_3d'
let presenting = false;
let presentDir = 1;
let activeBindingId = null;
let lastFrameTime = performance.now();

function resolveLiveMetrics(bindingId) {
  const fnDef = MANIFEST.functionalBindings.find((f) => f.id === bindingId);
  if (!fnDef) return null;
  let metrics = [];
  if (fnDef.dataSource === 'physics' && TELEMETRY.physics) {
    metrics = [
      { k: 'POCKET MASS', v: TELEMETRY.physics.pocketMassGrams },
      { k: 'CANTILEVER SF', v: TELEMETRY.physics.cantileverSafetyFactor },
      { k: 'CHECKS PASSED', v: TELEMETRY.physics.allChecksPassed },
      { k: 'ENGINES', v: TELEMETRY.physics.engines },
    ];
  } else if (fnDef.dataSource === 'researchArchive' && TELEMETRY.researchArchive) {
    metrics = [
      { k: 'INDEXED CORPUS', v: TELEMETRY.researchArchive.documentsIndexed },
      { k: 'WORDS INDEXED', v: TELEMETRY.researchArchive.wordsIndexed },
      { k: 'GRAPH', v: TELEMETRY.researchArchive.knowledgeGraph },
      { k: 'CONTRADICTIONS', v: TELEMETRY.researchArchive.contradictionsCaught },
    ];
  } else if (fnDef.dataSource === 'coordinationLedger' && TELEMETRY.coordinationLedger) {
    metrics = [
      { k: 'AI ARMY / MIOS', v: TELEMETRY.coordinationLedger.workflowStatus },
      { k: 'GOVERNANCE', v: TELEMETRY.coordinationLedger.governanceSelfTest },
      { k: 'LEDGER CHAIN', v: TELEMETRY.coordinationLedger.ledgerChainValid },
      { k: 'TIP HASH', v: TELEMETRY.coordinationLedger.tipHash },
    ];
  } else if (fnDef.dataSource === 'examinationAndInference') {
    metrics = [
      { k: 'COIN EXAM', v: TELEMETRY.examinationAndInference.coinPlaywrightExam },
      { k: 'RIG EXAM', v: TELEMETRY.examinationAndInference.characterRigExam },
      { k: 'LOCAL CPU LLM', v: TELEMETRY.examinationAndInference.localCpuLlm },
      { k: 'SSD DIRECT', v: TELEMETRY.examinationAndInference.directSsdSpeed },
    ];
  } else if (fnDef.dataSource === 'orbitalCalculator') {
    const a = Number(fnDef.semiMajorAxisAU || 1.524);
    const yr = Math.sqrt(Math.pow(a, 3));
    const days = yr * 365.256;
    const vel = (2 * Math.PI * a * 149597870.7) / (days * 86400);
    metrics = [
      { k: 'SEMI-MAJOR AXIS', v: a.toFixed(3) + ' AU' },
      { k: 'KEPLER PERIOD', v: yr.toFixed(3) + ' yr (' + days.toFixed(1) + ' d)' },
      { k: 'MEAN VELOCITY', v: vel.toFixed(2) + ' km/s' },
      { k: '3D MESH COUNT', v: MANIFEST.glb.meshCount + ' assemblies' },
    ];
  }
  return { fnDef, metrics };
}

function activateCinemaFunction(part) {
  const res = resolveLiveMetrics(part.functionBinding);
  if (!res) return null;
  activeBindingId = part.functionBinding;
  document.getElementById('card-code').textContent = part.semioticCode || res.fnDef.semioticCode;
  document.getElementById('card-title').textContent = res.fnDef.title;
  document.getElementById('card-sub').textContent = part.label;
  document.getElementById('card-metrics').innerHTML = res.metrics
    .map((m) => '<div class="metric-row"><span class="k">' + m.k + '</span><span class="v">' + m.v + '</span></div>')
    .join('');
  holoCard.style.display = 'block';
  return res;
}

function renderLeaderLines(frameIdx) {
  const entry = FRAMES_META.leaderAnchors[frameIdx];
  leaderSvg.innerHTML = '';
  if (!entry || entry.unfold < 0.35) return;
  const opacity = Math.min(1, (entry.unfold - 0.35) / 0.35);

  CALLOUT_PARTS.forEach((part, idx) => {
    const pt = entry.anchors[part.name];
    if (!pt) return;
    const x = (pt.xPct / 100) * 1280;
    const y = (pt.yPct / 100) * 720;
    const goLeft = x < 640;
    const ex = goLeft ? Math.max(210, x - 140) : Math.min(1070, x + 140);
    const ey = Math.max(70, Math.min(630, y + (idx % 2 === 0 ? -46 : 46)));
    const tx = goLeft ? ex - 165 : ex + 8;

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'leader-hotspot');
    g.setAttribute('opacity', opacity.toFixed(2));
    g.onclick = (ev) => { ev.stopPropagation(); activateCinemaFunction(part); };

    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', x + ',' + y + ' ' + ex + ',' + ey + ' ' + (goLeft ? ex - 170 : ex + 170) + ',' + ey);
    poly.setAttribute('fill', 'none');
    poly.setAttribute('stroke', '#24f0ff');
    poly.setAttribute('stroke-width', '1.8');

    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', x);
    dot.setAttribute('cy', y);
    dot.setAttribute('r', '5.5');
    dot.setAttribute('fill', '#f0c259');
    dot.setAttribute('stroke', '#24f0ff');
    dot.setAttribute('stroke-width', '2');

    const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    txt.setAttribute('x', tx);
    txt.setAttribute('y', ey - 7);
    txt.setAttribute('fill', '#e8fcff');
    txt.setAttribute('font-size', '12');
    txt.setAttribute('font-family', 'Consolas, monospace');
    txt.textContent = '[' + (part.semioticCode || 'EVO') + '] ' + part.label.slice(0, 22);

    g.appendChild(poly);
    g.appendChild(dot);
    g.appendChild(txt);
    leaderSvg.appendChild(g);
  });
}

function drawFrame(idx) {
  currentFrame = Math.max(0, Math.min(FRAMES_META.frameCount - 1, Math.round(idx)));
  const im = images[currentFrame];
  if (im && im.complete) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
  }
  renderLeaderLines(currentFrame);
  if (currentFrame < 10) holoCard.style.display = 'none';
  document.getElementById('frame-readout').textContent =
    'FRAME ' + String(currentFrame + 1).padStart(2, '0') + ' / ' + FRAMES_META.frameCount + ' (30 FPS) · ' +
    Math.round((currentFrame / (FRAMES_META.frameCount - 1)) * 100) + '%';
}

function switchMode(mode) {
  activeMode = mode;
  const is3d = mode === 'realtime_interactive_3d';
  document.getElementById('pill-cinema').classList.toggle('active', !is3d);
  document.getElementById('pill-3d').classList.toggle('active', is3d);
  iframe3d.style.display = is3d ? 'block' : 'none';
  if (is3d && !iframe3d.src) {
    iframe3d.src = './index.html';
  }
}

document.getElementById('pill-cinema').onclick = () => switchMode('frame_cinema_30fps');
document.getElementById('pill-3d').onclick = () => switchMode('realtime_interactive_3d');

// Click on the instrument triggers automatic 30 FPS presentation (unfold or reassemble!)
canvas.onclick = () => {
  presenting = true;
  presentDir = currentFrame < FRAMES_META.frameCount / 2 ? 1 : -1;
};

// Wheel scrubbing across the 90 frames at 30 FPS
window.addEventListener('wheel', (ev) => {
  if (activeMode !== 'frame_cinema_30fps') return;
  presenting = false;
  drawFrame(currentFrame + (ev.deltaY > 0 ? 3 : -3));
}, { passive: true });

window.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    switchMode(activeMode === 'frame_cinema_30fps' ? 'realtime_interactive_3d' : 'frame_cinema_30fps');
  } else if (e.code === 'Space' && activeMode === 'frame_cinema_30fps') {
    e.preventDefault();
    presenting = true;
    presentDir = currentFrame < FRAMES_META.frameCount / 2 ? 1 : -1;
  } else if (e.key >= '1' && e.key <= '4' && activeMode === 'frame_cinema_30fps') {
    const p = CALLOUT_PARTS[Number(e.key) - 1];
    if (p) { drawFrame(FRAMES_META.frameCount - 1); activateCinemaFunction(p); }
  }
});

// Preload all 90 WebP frames locally
FRAMES_META.frames.forEach((src, i) => {
  const im = new Image();
  im.onload = () => {
    loadedCount++;
    if (i === 0) drawFrame(0);
    if (loadedCount === FRAMES_META.frameCount) {
      window.__EVOLUTION_CINEMATIC_READY__ = true;
    }
  };
  im.src = './' + src;
  images[i] = im;
});

function tick(now) {
  requestAnimationFrame(tick);
  if (presenting && activeMode === 'frame_cinema_30fps') {
    if (now - lastFrameTime >= 1000 / FRAMES_META.fps) {
      lastFrameTime = now;
      const next = currentFrame + presentDir;
      if (next >= FRAMES_META.frameCount - 1) {
        drawFrame(FRAMES_META.frameCount - 1);
        presenting = false;
      } else if (next <= 0) {
        drawFrame(0);
        presenting = false;
      } else {
        drawFrame(next);
      }
    }
  }
}
requestAnimationFrame(tick);

window.__EVOLUTION_CINEMATIC_API__ = {
  isReady: () => Boolean(window.__EVOLUTION_CINEMATIC_READY__),
  getStats: () => ({
    blueprintId: MANIFEST.blueprintId,
    activeMode,
    fps: FRAMES_META.fps,
    totalFrames: FRAMES_META.frameCount,
    loadedFrames: loadedCount,
    currentFrame,
    leaderLineCount: leaderSvg.querySelectorAll('polyline').length,
    holoCardVisible: holoCard.style.display === 'block',
    activeBindingId,
    realtime3dLoaded: Boolean(iframe3d.src),
  }),
  seekFrame: (idx) => { presenting = false; drawFrame(idx); return window.__EVOLUTION_CINEMATIC_API__.getStats(); },
  triggerClickPresent: () => { canvas.click(); return { presenting, presentDir }; },
  activateCalloutIndex: (idx) => {
    const p = CALLOUT_PARTS[idx];
    if (!p) return null;
    drawFrame(FRAMES_META.frameCount - 1);
    const r = activateCinemaFunction(p);
    return { stats: window.__EVOLUTION_CINEMATIC_API__.getStats(), metricsCount: r?.metrics?.length || 0 };
  },
  switchMode: (m) => { switchMode(m); return window.__EVOLUTION_CINEMATIC_API__.getStats(); },
};
</script>
</body>
</html>`;
}
