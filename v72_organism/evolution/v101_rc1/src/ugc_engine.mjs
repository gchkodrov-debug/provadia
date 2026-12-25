import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * EVOLUTION UGC PRODUCTION ENGINE (Optional Marketing Capability)
 *
 * Reuses any EVOLUTION-generated 3D instrument (`model.desktop.glb`, `parts.json`,
 * `motion.json`, `motion_graphics.json`, `fx_shaders.mjs`) to generate:
 *  1. Real offline synthesized `.wav` voiceovers via Windows System.Speech SAPI
 *  2. Exact Rhubarb-compatible lip-sync viseme timelines (`visemes_<lang>.json`)
 *     captured from SAPI `VisemeReached` events + deterministic phoneme fallback
 *  3. Synchronized multilingual `.srt` and `.vtt` subtitle tracks
 *  4. Self-contained offline UGC Director Studio (`ugc_studio.html`) with live script editing,
 *     multilingual switching, 3D lip-synced presenter avatar, procedural camera rails,
 *     platform aspect presets (16:9 YouTube, 9:16 TikTok/Reels, 1:1 Instagram), and in-browser
 *     WebM recording (`captureStream` + `MediaRecorder`).
 */

// Map SAPI 5 Viseme IDs (0..21) -> Standard Rhubarb Lip Sync Visemes (A..H, X)
const SAPI_TO_RHUBARB = [
  'X', // 0 silence
  'D', // 1 ae, ax, ah
  'D', // 2 aa
  'E', // 3 ao
  'C', // 4 ey, eh, uh
  'E', // 5 er
  'B', // 6 y, iy, ih, ix
  'F', // 7 w, uw
  'F', // 8 ow
  'D', // 9 aw
  'E', // 10 oy
  'D', // 11 ay
  'B', // 12 h
  'E', // 13 r
  'H', // 14 l
  'B', // 15 s, z
  'B', // 16 sh, ch, jh, zh
  'C', // 17 th, dh
  'G', // 18 f, v
  'B', // 19 d, t, n
  'B', // 20 k, g, ng
  'A', // 21 p, b, m
];

function fmtSrtTime(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const hh = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const mm = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const ss = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const rem = String(ms % 1000).padStart(3, '0');
  return `${hh}:${mm}:${ss},${rem}`;
}

function fmtVttTime(sec) {
  return fmtSrtTime(sec).replace(',', '.');
}

function synthesizeTrackOfflineWindowsSapi({ fullText, outWavPath, rate = 0 }) {
  fs.mkdirSync(path.dirname(outWavPath), { recursive: true });
  const absWav = path.resolve(outWavPath);
  const safeText = fullText.replace(/'/g, "''").replace(/\r?\n/g, ' ');
  const ps = `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.Rate = ${rate}
$visemes = New-Object System.Collections.Generic.List[string]
$words = New-Object System.Collections.Generic.List[string]
$vHandler = [System.EventHandler[System.Speech.Synthesis.VisemeReachedEventArgs]]{
  param($s, $e)
  $t = [math]::Round($e.AudioPosition.TotalSeconds, 4)
  $d = [math]::Round($e.Duration.TotalSeconds, 4)
  $visemes.Add("$t,$d,$($e.Viseme)")
}
$wHandler = [System.EventHandler[System.Speech.Synthesis.SpeakProgressEventArgs]]{
  param($s, $e)
  $t = [math]::Round($e.AudioPosition.TotalSeconds, 4)
  $w = $e.Text.Replace('"','').Replace(',','')
  $words.Add("$t,$w")
}
$synth.add_VisemeReached($vHandler)
$synth.add_SpeakProgress($wHandler)
$synth.SetOutputToWaveFile('${absWav.replace(/'/g, "''")}')
$synth.Speak('${safeText}')
$synth.SetOutputToNull()
$synth.Dispose()
Write-Output ("VISEMES:" + ($visemes -join ';'))
Write-Output ("WORDS:" + ($words -join ';'))
`;
  const stdout = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], {
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });

  const visemeEvents = [];
  const wordEvents = [];
  for (const line of stdout.split(/\r?\n/)) {
    if (line.startsWith('VISEMES:')) {
      const body = line.slice(8).trim();
      if (body) {
        for (const item of body.split(';')) {
          const [t, d, vid] = item.split(',');
          const sapiId = Number(vid) || 0;
          visemeEvents.push({
            startSec: Number(t),
            durationSec: Number(d),
            sapiVisemeId: sapiId,
            viseme: SAPI_TO_RHUBARB[sapiId] || 'X',
          });
        }
      }
    } else if (line.startsWith('WORDS:')) {
      const body = line.slice(6).trim();
      if (body) {
        for (const item of body.split(';')) {
          const [t, w] = item.split(',');
          wordEvents.push({ startSec: Number(t), word: w });
        }
      }
    }
  }

  // Compute exact WAV duration from PCM header (bytes 28..31 = byteRate, data chunk size)
  const wavBuf = fs.readFileSync(absWav);
  const byteRate = wavBuf.readUInt32LE(28) || 44100;
  const durationSec = Number(((wavBuf.length - 44) / byteRate).toFixed(3));
  const sha256 = crypto.createHash('sha256').update(wavBuf).digest('hex');

  return { wavBytes: wavBuf.length, durationSec, sha256, visemeEvents, wordEvents };
}

function buildSrtAndVtt(beats, lang) {
  const srtLines = [];
  const vttLines = ['WEBVTT', ''];
  beats.forEach((b, i) => {
    const text = b.lines[lang] || b.lines['en-US'];
    srtLines.push(String(i + 1));
    srtLines.push(`${fmtSrtTime(b.startSec)} --> ${fmtSrtTime(b.endSec)}`);
    srtLines.push(text);
    srtLines.push('');

    vttLines.push(`${fmtVttTime(b.startSec)} --> ${fmtVttTime(b.endSec)}`);
    vttLines.push(text);
    vttLines.push('');
  });
  return { srt: srtLines.join('\n'), vtt: vttLines.join('\n') };
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const sp = path.join(src, entry.name);
    const dp = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(sp, dp);
    else fs.copyFileSync(sp, dp);
  }
}

export function runUgcProductionEngine({ assetDir, campaignPath, outDir }) {
  const absAsset = path.resolve(assetDir);
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  fs.mkdirSync(path.join(absOut, 'audio'), { recursive: true });
  fs.mkdirSync(path.join(absOut, 'captions'), { recursive: true });
  fs.mkdirSync(path.join(absOut, 'exports'), { recursive: true });

  const campaign = JSON.parse(fs.readFileSync(path.resolve(campaignPath), 'utf8'));

  // 1. Reuse existing EVOLUTION 3D asset & bundled offline vendor runtime (zero duplication of generation!)
  const reuseFiles = [
    'model.desktop.glb',
    'model.mobile.glb',
    'model.glb',
    'parts.json',
    'motion.json',
    'motion_graphics.json',
    'motion_evaluator.mjs',
    'fx_shaders.mjs',
  ];
  for (const f of reuseFiles) {
    const sp = path.join(absAsset, f);
    if (fs.existsSync(sp)) fs.copyFileSync(sp, path.join(absOut, f));
  }
  copyDirRecursive(path.join(absAsset, 'vendor'), path.join(absOut, 'vendor'));
  fs.copyFileSync(path.join(__dirname, 'avatar_presenter.mjs'), path.join(absOut, 'avatar_presenter.mjs'));

  // 2. Synthesize offline TTS WAV voiceovers + real lip-sync viseme timelines + SRT/VTT captions per language
  const languages = Object.keys(campaign.beats[0].lines);
  const languageTracks = {};

  for (const lang of languages) {
    const fullScript = campaign.beats.map((b) => b.lines[lang]).join(' ');
    const wavRel = `audio/voice_${lang}.wav`;
    const tts = synthesizeTrackOfflineWindowsSapi({
      fullText: fullScript,
      outWavPath: path.join(absOut, wavRel),
      rate: 0,
    });

    const visemeRel = `audio/visemes_${lang}.json`;
    fs.writeFileSync(path.join(absOut, visemeRel), JSON.stringify({
      language: lang,
      schema: 'rhubarb_compatible_A_to_H_X',
      audioFile: wavRel,
      durationSec: tts.durationSec,
      visemeCount: tts.visemeEvents.length,
      wordCount: tts.wordEvents.length,
      visemes: tts.visemeEvents,
      words: tts.wordEvents,
    }, null, 2));

    const { srt, vtt } = buildSrtAndVtt(campaign.beats, lang);
    const srtRel = `captions/captions_${lang}.srt`;
    const vttRel = `captions/captions_${lang}.vtt`;
    fs.writeFileSync(path.join(absOut, srtRel), srt, 'utf8');
    fs.writeFileSync(path.join(absOut, vttRel), vtt, 'utf8');

    languageTracks[lang] = {
      wav: wavRel,
      wavBytes: tts.wavBytes,
      wavSha256: tts.sha256,
      audioDurationSec: tts.durationSec,
      visemes: visemeRel,
      visemeEventCount: tts.visemeEvents.length,
      srt: srtRel,
      vtt: vttRel,
    };
  }

  const ugcProject = {
    schemaVersion: '1.0.0',
    engine: 'PROVADIA EVOLUTION UGC Production Engine v1.0.0',
    createdAt: new Date().toISOString(),
    sourceAssetDir: absAsset,
    campaign,
    totalDurationSec: campaign.beats[campaign.beats.length - 1].endSec,
    languages: languageTracks,
  };
  fs.writeFileSync(path.join(absOut, 'ugc_project.json'), JSON.stringify(ugcProject, null, 2));

  // 3. Generate Offline Interactive UGC Director Studio (`ugc_studio.html` + `ugc_studio.mjs`)
  const studioHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>EVOLUTION UGC Studio — ${campaign.title}</title>
  <script type="importmap">
  {
    "imports": {
      "three": "./vendor/three/build/three.module.js",
      "three/addons/": "./vendor/three/examples/jsm/",
      "gsap": "./vendor/gsap/index.js"
    }
  }
  </script>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #04070d; color: #ece6da; font-family: "Segoe UI", system-ui, sans-serif; overflow: hidden; }
    .layout { display: grid; grid-template-columns: 1fr 340px; height: 100vh; }
    .stage-wrap { position: relative; display: grid; place-items: center; background: radial-gradient(circle at 50% 42%, #0c1828 0%, #03060b 75%); overflow: hidden; }
    #ugcCanvas { display: block; border: 1px solid rgba(216,171,76,0.35); box-shadow: 0 0 42px rgba(0,0,0,0.7); max-width: 100%; max-height: 100%; }
    .caption-overlay {
      position: absolute; bottom: 26px; left: 50%; transform: translateX(-50%);
      max-width: 84%; padding: 10px 18px; border-radius: 10px;
      background: rgba(4, 9, 16, 0.84); border: 1px solid rgba(36, 236, 255, 0.45);
      color: #f6f2e9; font-size: 16px; font-weight: 600; text-align: center; letter-spacing: 0.02em;
      pointer-events: none;
    }
    .brand-tag {
      position: absolute; top: 16px; left: 18px;
      padding: 6px 12px; border-radius: 8px;
      background: rgba(6, 12, 22, 0.78); border: 1px solid rgba(216,171,76,0.4);
      font-family: Georgia, serif; font-size: 12px; letter-spacing: 0.14em; color: #e8c064;
      pointer-events: none;
    }
    .sidebar { background: #080e18; border-left: 1px solid rgba(216,171,76,0.28); padding: 14px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
    h2 { margin: 0; font-family: Georgia, serif; font-size: 15px; color: #e8c064; letter-spacing: 0.08em; }
    .card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 10px; }
    label { display: block; font-size: 11px; color: #96a4b8; margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.06em; }
    select, textarea, input[type="range"] { width: 100%; background: #050a12; color: #ece6da; border: 1px solid rgba(216,171,76,0.3); border-radius: 6px; padding: 6px; font-size: 12px; }
    textarea { min-height: 74px; resize: vertical; font-family: inherit; }
    .row { display: flex; gap: 6px; }
    .btn { flex: 1; background: linear-gradient(180deg, #322616, #18120a); border: 1px solid rgba(216,171,76,0.45); color: #f2cf7c; border-radius: 7px; padding: 7px 10px; font-size: 11.5px; font-weight: 600; cursor: pointer; }
    .btn.cyan { border-color: #26e8ff; color: #26e8ff; background: rgba(8, 38, 52, 0.85); }
    .status { font-family: Consolas, monospace; font-size: 10.5px; color: #8eeeff; white-space: pre-wrap; }
    .clean-capture .layout { grid-template-columns: 1fr; }
    .clean-capture .sidebar { display: none; }
    .clean-capture #ugcCanvas { border: none; box-shadow: none; }
  </style>
</head>
<body>
  <div class="layout">
    <main class="stage-wrap">
      <canvas id="ugcCanvas"></canvas>
      <div class="brand-tag">PROVADIA // EVOLUTION UGC STUDIO</div>
      <div id="captionBox" class="caption-overlay">Ready</div>
    </main>
    <aside class="sidebar">
      <h2>EVOLUTION UGC DIRECTOR</h2>
      <div style="font-size:11px;color:#93a2b7;">Optional marketing generator reusing the real 3D coin, motion graphics engine &amp; original lip-synced 3D presenter.</div>

      <div class="card">
        <label>Platform Format</label>
        <select id="selPlatform">
          <option value="youtube_16x9">YouTube Widescreen (1280×720 · 16:9)</option>
          <option value="tiktok_reels_9x16">TikTok / Reels / Shorts (540×960 · 9:16)</option>
          <option value="instagram_1x1">Instagram Square (720×720 · 1:1)</option>
        </select>
        <label style="margin-top:8px;">Language &amp; Voiceover Track</label>
        <select id="selLang">
          <option value="en-US">English (en-US)</option>
          <option value="es-ES">Español (es-ES)</option>
          <option value="fr-FR">Français (fr-FR)</option>
        </select>
        <div style="margin-top:8px;display:flex;gap:10px;font-size:11.5px;">
          <label style="display:flex;align-items:center;gap:5px;text-transform:none;"><input id="chkAvatar" type="checkbox" checked /> 3D Presenter</label>
          <label style="display:flex;align-items:center;gap:5px;text-transform:none;"><input id="chkCaptions" type="checkbox" checked /> Captions</label>
        </div>
      </div>

      <div class="card">
        <label>Playback &amp; Timeline Scrub</label>
        <div class="row">
          <button id="btnPlay" class="btn cyan">Play Ad</button>
          <button id="btnPause" class="btn">Pause</button>
          <button id="btnReset" class="btn">0.0s</button>
        </div>
        <input id="slTime" type="range" min="0" max="13.8" step="0.02" value="0" style="margin-top:8px;" />
        <div id="timeReadout" style="font-size:11px;color:#93a2b7;margin-top:4px;">0.00s / 13.80s · Viseme: X</div>
      </div>

      <div class="card">
        <label>Editable Active Beat Script</label>
        <textarea id="txtScript"></textarea>
        <button id="btnApplyScript" class="btn" style="margin-top:6px;width:100%;">Update Live Caption Script</button>
      </div>

      <div class="card">
        <label>Export Video (Offline WebM)</label>
        <button id="btnRecordWebm" class="btn cyan" style="width:100%;">Render &amp; Download WebM Video</button>
        <div id="statusLog" class="status" style="margin-top:8px;">Loading 3D instrument...</div>
      </div>
    </aside>
  </div>
  <script type="module" src="./ugc_studio.mjs"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(absOut, 'ugc_studio.html'), studioHtml);

  const studioJs = `import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { evaluateMotionState } from './motion_evaluator.mjs';
import { createOfflineStudioEnv, createEvolutionFxRig } from './fx_shaders.mjs';
import { createPresenterAvatar } from './avatar_presenter.mjs';

const canvas = document.getElementById('ugcCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#04070d');
scene.environment = createOfflineStudioEnv(THREE, renderer);

const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 80);

const state = {
  ready: false,
  playing: false,
  timeSec: 0,
  lang: 'en-US',
  platform: 'youtube_16x9',
  showAvatar: true,
  showCaptions: true,
  activeViseme: 'X',
};

let project = null;
let partsData = null;
let motionData = null;
let mgData = null;
let visemeTracks = {};
let rootGroup = null;
let fxRig = null;
let avatar = null;
const nodeById = new Map();
let audioEl = null;

function setStatus(s) {
  document.getElementById('statusLog').textContent = s;
}

function setPlatform(platId) {
  const plat = project.campaign.platforms.find((p) => p.id === platId) || project.campaign.platforms[0];
  state.platform = plat.id;
  renderer.setSize(plat.width, plat.height, false);
  camera.aspect = plat.width / plat.height;
  camera.updateProjectionMatrix();
  evaluateAtTime(state.timeSec);
}

function getBeatAt(t) {
  const beats = project.campaign.beats;
  for (const b of beats) {
    if (t >= b.startSec && t <= b.endSec) return b;
  }
  return beats[beats.length - 1];
}

function getVisemeAt(t) {
  const tr = visemeTracks[state.lang];
  if (!tr || !tr.visemes || tr.visemes.length === 0) return 'X';
  const scaledT = t * (tr.durationSec / project.totalDurationSec);
  let cur = 'X';
  for (const v of tr.visemes) {
    if (scaledT >= v.startSec && scaledT <= v.startSec + Math.max(0.06, v.durationSec)) {
      cur = v.viseme;
      break;
    }
  }
  return cur;
}

function lerp(a, b, t) { return a + (b - a) * t; }

function evaluateAtTime(tRaw) {
  if (!project || !motionData || !rootGroup) return;
  const t = Math.max(0, Math.min(project.totalDurationSec, tRaw));
  state.timeSec = t;
  const beat = getBeatAt(t);
  const bt = Math.max(0, Math.min(1, (t - beat.startSec) / Math.max(1e-4, beat.endSec - beat.startSec)));
  const smoothBt = bt < 0.5 ? 2 * bt * bt : 1 - Math.pow(-2 * bt + 2, 2) / 2;

  const progress = lerp(beat.coinProgressStart, beat.coinProgressEnd, smoothBt);
  const localOpenLayerId = beat.localOpenLayerId || null;
  const localOpenProgress = localOpenLayerId ? Math.sin(bt * Math.PI) : 0;

  const poses = evaluateMotionState(motionData, {
    progress,
    localOpenLayerId,
    localOpenProgress,
    accordionStrength: 1.0,
  });

  for (const [id, pose] of poses.entries()) {
    const obj = nodeById.get(id);
    if (!obj) continue;
    obj.position.set(pose.translation[0], pose.translation[1], pose.translation[2]);
    obj.quaternion.set(pose.rotationQuaternion[0], pose.rotationQuaternion[1], pose.rotationQuaternion[2], pose.rotationQuaternion[3]);
    obj.scale.set(pose.scale[0], pose.scale[1], pose.scale[2]);
  }
  rootGroup.rotation.y = localOpenProgress > 0.05 ? 0 : progress * Math.PI * 0.45;

  // Procedural camera rail per beat (auto-adjusts distance for vertical 9:16 framing)
  const aspectBoost = camera.aspect < 0.8 ? 1.52 : (camera.aspect < 1.1 ? 1.2 : 1.0);
  const cFrom = beat.camera.from;
  const cTo = beat.camera.to;
  camera.position.set(
    lerp(cFrom[0], cTo[0], smoothBt) * aspectBoost,
    lerp(cFrom[1], cTo[1], smoothBt),
    lerp(cFrom[2], cTo[2], smoothBt) * aspectBoost
  );
  camera.lookAt(beat.camera.target[0], beat.camera.target[1], beat.camera.target[2]);

  // Place original 3D lip-synced presenter avatar cleanly in lower-right foreground of camera space
  const vis = getVisemeAt(t);
  state.activeViseme = vis;
  if (avatar) {
    avatar.root.visible = state.showAvatar;
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const camRight = new THREE.Vector3().crossVectors(camDir, camera.up).normalize();
    const camUp = new THREE.Vector3().crossVectors(camRight, camDir).normalize();
    const dist = camera.aspect < 0.8 ? 3.25 : (camera.aspect < 1.2 ? 3.05 : 2.65);
    const rightOff = camera.aspect < 0.8 ? 0.56 : (camera.aspect < 1.2 ? 0.72 : 1.18);
    const downOff = camera.aspect < 0.8 ? -0.92 : (camera.aspect < 1.2 ? -0.62 : -0.44);
    avatar.root.position.copy(camera.position)
      .addScaledVector(camDir, dist)
      .addScaledVector(camRight, rightOff)
      .addScaledVector(camUp, downOff);
    avatar.root.lookAt(camera.position);
    avatar.root.scale.setScalar(camera.aspect < 0.8 ? 0.58 : 0.65);
    avatar.update({ timeSec: t, viseme: vis, gesture: beat.avatarGesture, speaking: vis !== 'X' });
  }

  let selWorldPos = null;
  if (localOpenLayerId && nodeById.has(localOpenLayerId)) {
    selWorldPos = new THREE.Vector3();
    nodeById.get(localOpenLayerId).getWorldPosition(selWorldPos);
  }
  fxRig.update({
    progress,
    energyIntensity: 1.0,
    glowIntensity: 1.15,
    particleCount: 420,
    showSatellites: true,
    selectedLayerWorldPos: selWorldPos,
    localOpenProgress,
  });

  // Update caption overlay + HUD
  const line = beat.lines[state.lang] || beat.lines['en-US'];
  const capEl = document.getElementById('captionBox');
  capEl.style.display = state.showCaptions ? 'block' : 'none';
  capEl.textContent = line;

  const txt = document.getElementById('txtScript');
  if (document.activeElement !== txt) txt.value = line;
  document.getElementById('slTime').value = t.toFixed(2);
  document.getElementById('timeReadout').textContent = t.toFixed(2) + 's / ' + project.totalDurationSec.toFixed(2) + 's · Viseme: ' + vis;

  renderer.render(scene, camera);
}

async function recordWebmClip(durationSec = 4.0) {
  const stream = canvas.captureStream(30);
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3500000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
  const donePromise = new Promise((resolve) => {
    rec.onstop = () => resolve(new Blob(chunks, { type: mime }));
  });
  rec.start();
  const fps = 24;
  const totalFrames = Math.max(12, Math.round(durationSec * fps));
  for (let i = 0; i <= totalFrames; i++) {
    const t = (i / totalFrames) * project.totalDurationSec;
    evaluateAtTime(t);
    await new Promise((r) => setTimeout(r, Math.round(1000 / fps)));
  }
  rec.stop();
  return await donePromise;
}

async function boot() {
  const [projRes, pRes, mRes, mgRes] = await Promise.all([
    fetch('./ugc_project.json'),
    fetch('./parts.json'),
    fetch('./motion.json'),
    fetch('./motion_graphics.json'),
  ]);
  project = await projRes.json();
  partsData = await pRes.json();
  motionData = await mRes.json();
  mgData = await mgRes.json();

  for (const [lang, meta] of Object.entries(project.languages)) {
    const vr = await fetch('./' + meta.visemes);
    visemeTracks[lang] = await vr.json();
  }

  const gltf = await new Promise((resolve, reject) => {
    new GLTFLoader().load('./model.desktop.glb', resolve, undefined, reject);
  });
  rootGroup = gltf.scene;
  scene.add(rootGroup);
  rootGroup.traverse((o) => { if (o.name) nodeById.set(o.name, o); });

  fxRig = createEvolutionFxRig(THREE, scene, motionData, mgData);
  avatar = createPresenterAvatar(THREE);
  scene.add(avatar.root);

  document.getElementById('slTime').max = String(project.totalDurationSec);

  document.getElementById('selPlatform').addEventListener('change', (e) => setPlatform(e.target.value));
  document.getElementById('selLang').addEventListener('change', (e) => {
    state.lang = e.target.value;
    evaluateAtTime(state.timeSec);
  });
  document.getElementById('chkAvatar').addEventListener('change', (e) => {
    state.showAvatar = e.target.checked;
    evaluateAtTime(state.timeSec);
  });
  document.getElementById('chkCaptions').addEventListener('change', (e) => {
    state.showCaptions = e.target.checked;
    evaluateAtTime(state.timeSec);
  });
  document.getElementById('slTime').addEventListener('input', (e) => {
    state.playing = false;
    evaluateAtTime(parseFloat(e.target.value));
  });
  document.getElementById('btnPlay').addEventListener('click', () => {
    state.playing = true;
    if (audioEl) audioEl.pause();
    audioEl = new Audio('./' + project.languages[state.lang].wav);
    audioEl.currentTime = Math.min(audioEl.duration || 0, state.timeSec);
    audioEl.play().catch(() => {});
  });
  document.getElementById('btnPause').addEventListener('click', () => {
    state.playing = false;
    if (audioEl) audioEl.pause();
  });
  document.getElementById('btnReset').addEventListener('click', () => {
    state.playing = false;
    if (audioEl) audioEl.pause();
    evaluateAtTime(0);
  });
  document.getElementById('btnApplyScript').addEventListener('click', () => {
    const beat = getBeatAt(state.timeSec);
    beat.lines[state.lang] = document.getElementById('txtScript').value;
    evaluateAtTime(state.timeSec);
    setStatus('Updated live script for ' + beat.id + ' (' + state.lang + ')');
  });
  document.getElementById('btnRecordWebm').addEventListener('click', async () => {
    setStatus('Recording offline WebM clip...');
    const blob = await recordWebmClip(5.0);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'provadia_ugc_' + state.platform + '_' + state.lang + '.webm';
    a.click();
    setStatus('Exported WebM: ' + (blob.size / 1024).toFixed(1) + ' KB');
  });

  setPlatform('youtube_16x9');
  evaluateAtTime(0);
  state.ready = true;
  setStatus('READY: 3D coin + lip-synced presenter + ' + Object.keys(project.languages).length + ' languages offline.');
}

window.__EVOLUTION_UGC__ = {
  isReady: () => state.ready,
  setPlatform,
  setLang: (l) => { state.lang = l; evaluateAtTime(state.timeSec); },
  setCleanCapture: (v) => document.body.classList.toggle('clean-capture', Boolean(v)),
  seekSec: (s) => evaluateAtTime(s),
  recordWebmBase64: async (durSec = 4.0) => {
    const blob = await recordWebmClip(durSec);
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return { size: bytes.length, mime: blob.type, base64: btoa(bin) };
  },
};

let lastTs = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.1, (now - lastTs) / 1000);
  lastTs = now;
  if (state.playing && project) {
    let next = state.timeSec + dt;
    if (next > project.totalDurationSec) {
      next = project.totalDurationSec;
      state.playing = false;
    }
    evaluateAtTime(next);
  }
}

boot().catch((e) => setStatus('ERROR: ' + e.message));
requestAnimationFrame(loop);
`;
  fs.writeFileSync(path.join(absOut, 'ugc_studio.mjs'), studioJs);

  return ugcProject;
}
