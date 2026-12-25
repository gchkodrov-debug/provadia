import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFICIAL_SOCIAL_PLATFORMS, SOCIAL_ENGINE_VERSION, SOCIAL_HEADQUARTERS_WORLD } from './social_media_engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * WORLD 13 — THE SOCIAL MEDIA UNIVERSE · LIVING SIGNATURE 3D PORTAL & REUSABLE WIDGET FACTORY
 *
 * Obeys Permanent Artistic Law:
 *  - NOT an ordinary social media dashboard.
 *  - Ancient-gold 7-portal Celestial Social Orrery + floating holographic media monolith
 *    inside an obsidian & electric-blue interactive Three.js WebGL2 environment.
 *  - Preserves mandatory third-party branding badges, player controls, visible source
 *    attribution, UTC timestamps, and explicit SYNTHETIC / OFFLINE connection status.
 *  - Supports Personal Digital Residence Relic Mode (World 18 WA26/WA13) + Creator Studio
 *    with explicit Account-Owner Approval gate + Reusable ES module component export!
 */
export function buildSocialUniverseExperience({
  outDir = path.join(PKG_ROOT, 'out', 'social_media_universe'),
} = {}) {
  const absOut = path.resolve(outDir);
  const vendorDir = path.join(absOut, 'vendor');
  fs.mkdirSync(vendorDir, { recursive: true });

  // Bundle strictly offline Three.js 0.174 ESM + required companion three.core.min.js
  const threeBuild = path.join(PKG_ROOT, 'node_modules', 'three', 'build');
  fs.copyFileSync(path.join(threeBuild, 'three.module.min.js'), path.join(vendorDir, 'three.module.min.js'));
  fs.copyFileSync(path.join(threeBuild, 'three.core.min.js'), path.join(vendorDir, 'three.core.min.js'));

  const platformsJson = JSON.stringify(OFFICIAL_SOCIAL_PLATFORMS, null, 2);
  fs.writeFileSync(path.join(absOut, 'platforms_catalog.json'), platformsJson, 'utf8');

  // Reusable Social Integration Component for future EVOLUTION-manufactured commercial software & residences!
  const reusableWidgetCode = `/**
 * PROVADIA EVOLUTION — Reusable Living Signature Social Portal Widget (Module 35)
 * Drop-in ES module for future EVOLUTION-manufactured commercial software & World 18 Personal Residences.
 * Enforces mandatory third-party branding, visible attribution, UTC timestamps & offline graceful mode.
 */
export function createProvadiaSocialPortalWidget(containerEl, {
  platformId = 'youtube',
  title = 'PROVADIA Civilization Official Exhibition',
  sourceAttribution = 'Official YouTube IFrame Player API Contract',
  dataMode = 'SYNTHETIC_ISOLATED_DEMONSTRATION',
  connectionStatus = 'OFFLINE_READY_SYNTHETIC_PREVIEW',
  timestampIso = new Date().toISOString(),
  residenceMode = false,
} = {}) {
  const el = document.createElement('section');
  el.className = 'provadia-social-relic-widget';
  el.style.cssText = 'border:1px solid rgba(232,186,84,0.65);border-radius:14px;padding:14px;background:rgba(7,12,24,0.88);color:#f5e6c4;font-family:"Segoe UI",system-ui,sans-serif;box-shadow:0 0 24px rgba(36,220,255,0.2);';
  el.innerHTML = \`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
      <strong style="color:#f4ca6c;letter-spacing:0.12em;font-size:12px;text-transform:uppercase;">\${residenceMode ? 'RESIDENCE RELIC · ' : ''}\${platformId.toUpperCase()} PORTAL</strong>
      <span style="font-size:10px;padding:3px 8px;border-radius:999px;border:1px solid rgba(36,220,255,0.5);color:#7eeeff;">\${connectionStatus}</span>
    </div>
    <div style="font-size:13px;font-weight:600;margin-bottom:6px;">\${title}</div>
    <div style="font-size:11px;color:#b7d9ee;margin-bottom:8px;">Attribution: \${sourceAttribution} · Mode: \${dataMode} · \${timestampIso}</div>
    <div style="display:flex;gap:8px;align-items:center;">
      <button type="button" data-role="play" style="cursor:pointer;padding:5px 10px;border-radius:6px;border:1px solid #e6b852;background:#261b08;color:#ffe49b;font-size:11px;">Play / Pause</button>
      <span data-role="state" style="font-size:11px;color:#82eeff;">Player Controls Active · Branding Preserved</span>
    </div>
  \`;
  let playing = true;
  el.querySelector('[data-role="play"]').addEventListener('click', () => {
    playing = !playing;
    el.querySelector('[data-role="state"]').textContent = playing ? 'Playing · Official Controls Preserved' : 'Paused · Official Controls Preserved';
  });
  if (containerEl) containerEl.appendChild(el);
  return { element: el, platformId, dataMode, connectionStatus };
}
`;
  const widgetPath = path.join(absOut, 'reusable_social_widget.mjs');
  fs.writeFileSync(widgetPath, reusableWidgetCode, 'utf8');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='7' fill='%23e8b954'/%3E%3C/svg%3E" />
  <title>World 13 — PROVADIA Social Media Universe (Living 3D Constellation)</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #050812; color: #f6e8c6; font-family: "Segoe UI", system-ui, sans-serif; }
    #socialCanvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
    .hud-top {
      position: fixed; top: 12px; left: 14px; right: 14px; z-index: 10;
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 10px;
      pointer-events: none;
    }
    .panel {
      pointer-events: auto; background: rgba(7, 12, 24, 0.80);
      border: 1px solid rgba(232, 186, 84, 0.55); border-radius: 12px; padding: 10px 14px;
      box-shadow: 0 0 26px rgba(36, 220, 255, 0.16), inset 0 0 12px rgba(232, 186, 84, 0.10);
      backdrop-filter: blur(10px);
    }
    .title { font-size: 13px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #f5cc70; }
    .sub { font-size: 11px; color: #7cecff; margin-top: 2px; }
    .pills { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .pill {
      cursor: pointer; font-size: 11px; padding: 5px 10px; border-radius: 999px;
      border: 1px solid rgba(36, 220, 255, 0.45); background: rgba(11, 24, 44, 0.84); color: #9af3ff;
    }
    .pill.gold { border-color: rgba(238, 190, 86, 0.72); color: #ffe399; background: rgba(44, 30, 10, 0.76); }
    .pill.active { background: rgba(20, 62, 92, 0.94); border-color: #36e6ff; color: #ffffff; box-shadow: 0 0 14px rgba(54, 230, 255, 0.45); }
    .monolith-drawer {
      position: fixed; top: 84px; right: 14px; width: min(375px, calc(100vw - 28px)); max-height: calc(100vh - 180px);
      overflow-y: auto; z-index: 12; border-radius: 14px; padding: 14px 15px;
      background: rgba(7, 12, 24, 0.86); border: 1px solid rgba(40, 224, 255, 0.52);
      box-shadow: 0 0 32px rgba(24, 192, 240, 0.22); backdrop-filter: blur(12px);
    }
    .brand-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
    .brand-badge { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 6px; color: #050812; }
    .meta { font-size: 11px; color: #b8daee; line-height: 1.45; margin-bottom: 8px; }
    .player-bar {
      display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px;
      background: rgba(3, 7, 15, 0.9); border: 1px solid rgba(232, 186, 84, 0.4); margin-bottom: 10px;
    }
    .player-bar button {
      cursor: pointer; padding: 4px 9px; border-radius: 6px; border: 1px solid #f0c25c;
      background: #2f2008; color: #ffe59e; font-size: 11px; font-weight: 700;
    }
    .creator-box {
      border-top: 1px solid rgba(232, 186, 84, 0.28); padding-top: 9px; margin-top: 8px;
    }
    .creator-box label { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #f6e8c6; margin: 6px 0; cursor: pointer; }
    .creator-box input[type=text] {
      width: 100%; padding: 6px 8px; border-radius: 6px; border: 1px solid rgba(36, 220, 255, 0.45);
      background: rgba(4, 10, 20, 0.9); color: #ffffff; font-size: 11px; margin-bottom: 6px;
    }
    .dock {
      position: fixed; bottom: 14px; left: 14px; right: 14px; z-index: 11;
      display: flex; flex-wrap: wrap; justify-content: center; gap: 7px;
    }
    .portal-tab {
      cursor: pointer; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;
      padding: 7px 12px; border-radius: 999px; color: #f6e7c1;
      background: rgba(8, 14, 28, 0.86); border: 1px solid rgba(232, 186, 84, 0.55);
    }
    .portal-tab.active { border-color: #2ce4ff; background: rgba(16, 48, 76, 0.94); color: #ffffff; box-shadow: 0 0 18px rgba(44, 228, 255, 0.45); }
    .solnik-card {
      position: fixed; top: 84px; left: 14px; width: min(300px, calc(100vw - 28px)); z-index: 11;
      border-radius: 12px; padding: 11px 13px; background: rgba(7, 12, 24, 0.82);
      border: 1px solid rgba(232, 186, 84, 0.45); backdrop-filter: blur(10px);
    }
    @media (max-width: 780px) {
      .solnik-card { display: none; }
      .monolith-drawer { top: 116px; left: 12px; right: 12px; width: auto; max-height: 44vh; }
    }
  </style>
</head>
<body>
  <canvas id="socialCanvas"></canvas>

  <header class="hud-top">
    <div class="panel">
      <div class="title">WORLD 13 · PROVADIA SOCIAL MEDIA UNIVERSE</div>
      <div class="sub">7 Primary Portals + 6 Expansion Worlds · OAuth2/PKCE Only · Zero Passwords · Zero Fake Engagement</div>
    </div>
    <div class="panel pills">
      <button class="pill gold" id="btnResidenceMode">Residence Relic Mode: OFF</button>
      <button class="pill" id="btnOfflineMode">Offline Cache Mode: OFF</button>
      <span class="pill" id="connStatusPill">SYNTHETIC PREVIEW</span>
    </div>
  </header>

  <aside class="solnik-card">
    <div class="title" style="font-size:11px;color:#74eeff;">CANONICAL SOLNIK · MCR-0150</div>
    <p class="meta" id="solnikSpeech" style="margin-top:5px;margin-bottom:0;">
      Welcome to World 13. Touch any orbiting golden portal to inspect official API rules, embedded media displays, or prepare owner-approved posts. Hosted Solnik Brain remains untouched.
    </p>
  </aside>

  <section class="monolith-drawer" aria-label="Active Social Portal Monolith">
    <div class="brand-row">
      <span class="brand-badge" id="brandBadge" style="background:#ff0000;color:#fff;">YOUTUBE</span>
      <span style="font-size:10px;color:#82eeff;" id="modeTag">SYNTHETIC ISOLATED DEMONSTRATION</span>
    </div>
    <div class="meta" id="platformApiInfo">Official YouTube Data API v3 + IFrame Player API</div>
    <div class="meta" id="attributionRow">Source Attribution: Official YouTube Player · Timestamp: --</div>
    <div class="player-bar">
      <button id="btnPlayPause">Pause</button>
      <span id="playerState" style="font-size:11px;color:#82eeff;">3D Floating Display Playing · Branding Preserved</span>
    </div>
    <div class="creator-box">
      <div class="title" style="font-size:11px;margin-bottom:5px;">CREATOR STUDIO · OWNER-APPROVED STAGE</div>
      <input id="draftTitle" type="text" value="PROVADIA 31-Layer Living Coin Showcase" aria-label="Post title" />
      <label><input id="ownerApproveChk" type="checkbox" /> I am the account owner and explicitly approve staging this post</label>
      <button class="pill gold" id="btnStagePost" style="width:100%;">Stage Post (Requires Owner Approval)</button>
      <div class="meta" id="stageFeedback" style="margin-top:6px;margin-bottom:0;color:#8ef2ff;">No unsolicited automated publishing permitted.</div>
    </div>
  </section>

  <nav class="dock" id="portalDock" aria-label="7 Primary Social Portals"></nav>

  <script type="module">
    import * as THREE from './vendor/three.module.min.js';

    const platforms = await (await fetch('./platforms_catalog.json')).json();
    const primary7 = platforms.filter((p) => p.tier === 'PRIMARY');
    const expansion6 = platforms.filter((p) => p.tier === 'EXPANSION');

    const canvas = document.getElementById('socialCanvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050812);
    scene.fog = new THREE.FogExp2(0x050812, 0.036);

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 3.1, 9.4);
    camera.lookAt(0, 0.4, 0);

    scene.add(new THREE.AmbientLight(0xdcc390, 0.55));
    const goldKey = new THREE.DirectionalLight(0xffd478, 2.7);
    goldKey.position.set(5, 7, 5);
    scene.add(goldKey);
    const blueCore = new THREE.PointLight(0x22dcff, 4.0, 18);
    blueCore.position.set(0, 1.2, 0);
    scene.add(blueCore);

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe0b454, metalness: 0.88, roughness: 0.25 });
    const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x0b101d, metalness: 0.45, roughness: 0.24 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x26e2ff, emissive: 0x18ccff, emissiveIntensity: 1.75, roughness: 0.16 });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Obsidian Celestial Dais & Engraved Gold Concentric Rings
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.1, 0.36, 72), obsidianMat);
    dais.position.y = -1.75;
    rootGroup.add(dais);
    const daisGold = new THREE.Mesh(new THREE.TorusGeometry(4.48, 0.06, 20, 84), goldMat);
    daisGold.rotation.x = Math.PI / 2;
    daisGold.position.y = -1.56;
    rootGroup.add(daisGold);
    const daisCyan = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.032, 16, 84), cyanMat);
    daisCyan.rotation.x = Math.PI / 2;
    daisCyan.position.y = -1.53;
    rootGroup.add(daisCyan);

    // Central Floating Holographic Media Monolith Screen (Dynamic Canvas Texture!)
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 512;
    screenCanvas.height = 320;
    const sctx = screenCanvas.getContext('2d');
    const screenTex = new THREE.CanvasTexture(screenCanvas);

    const monolithGroup = new THREE.Group();
    monolithGroup.position.set(0, 0.95, 0);
    rootGroup.add(monolithGroup);

    const monolithFrame = new THREE.Mesh(new THREE.BoxGeometry(3.52, 2.28, 0.14), goldMat);
    monolithGroup.add(monolithFrame);
    const monolithScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(3.30, 2.06),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    monolithScreen.position.z = 0.08;
    monolithGroup.add(monolithScreen);

    // 7 Orbiting Golden Mechanical Portals for the 7 Primary Social Platforms
    const portalOrbit = new THREE.Group();
    rootGroup.add(portalOrbit);
    const portalNodes = [];
    primary7.forEach((p, i) => {
      const ang = (i / primary7.length) * Math.PI * 2;
      const r = 3.55;
      const g = new THREE.Group();
      g.position.set(Math.cos(ang) * r, -0.35, Math.sin(ang) * r);
      g.lookAt(0, -0.35, 0);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 16, 48), goldMat);
      g.add(ring);
      const col = new THREE.Color(p.brandColor || '#26e2ff');
      const iris = new THREE.Mesh(
        new THREE.CircleGeometry(0.38, 32),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.72, side: THREE.DoubleSide })
      );
      g.add(iris);
      g.userData = { platform: p, baseAngle: ang };
      portalOrbit.add(g);
      portalNodes.push(g);
    });

    // 6 Outer Constellation Beacons for Future Expansion Platforms
    const expOrbit = new THREE.Group();
    rootGroup.add(expOrbit);
    expansion6.forEach((p, i) => {
      const ang = (i / expansion6.length) * Math.PI * 2 + 0.25;
      const r = 5.3;
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), cyanMat);
      beacon.position.set(Math.cos(ang) * r, 1.35, Math.sin(ang) * r);
      expOrbit.add(beacon);
    });

    let activePlatform = primary7.find((p) => p.platformId === 'youtube') || primary7[0];
    let playing = true;
    let residenceMode = false;
    let offlineMode = false;
    let tick = 0;

    function drawHologramScreen() {
      sctx.fillStyle = '#070d1c';
      sctx.fillRect(0, 0, 512, 320);
      // Animated golden waveform & electric-blue constellation arcs
      sctx.strokeStyle = activePlatform.brandColor || '#26e2ff';
      sctx.lineWidth = 3;
      sctx.beginPath();
      for (let x = 24; x < 488; x += 8) {
        const y = 175 + Math.sin(x * 0.03 + tick * 0.06) * (playing ? 26 : 4) * Math.cos(x * 0.012);
        if (x === 24) sctx.moveTo(x, y); else sctx.lineTo(x, y);
      }
      sctx.stroke();

      // Header bar with preserved platform branding & status
      sctx.fillStyle = '#111b32';
      sctx.fillRect(16, 16, 480, 44);
      sctx.fillStyle = activePlatform.brandColor || '#f5cc70';
      sctx.fillRect(24, 24, 14, 28);
      sctx.fillStyle = '#f8e9c6';
      sctx.font = 'bold 18px Segoe UI';
      sctx.fillText(activePlatform.name.toUpperCase() + ' · OFFICIAL PORTAL DISPLAY', 48, 44);

      sctx.fillStyle = '#8ef0ff';
      sctx.font = '14px Segoe UI';
      sctx.fillText(offlineMode ? 'STATUS: OFFLINE GRACEFUL CACHE ACTIVE' : (activePlatform.paidConnectorDormant ? 'STATUS: FREE OEMBED ONLY (PAID API DORMANT)' : 'STATUS: SYNTHETIC ISOLATED PREVIEW'), 24, 92);

      sctx.fillStyle = '#e8c46c';
      sctx.font = 'bold 16px Segoe UI';
      sctx.fillText(residenceMode ? 'PERSONAL DIGITAL RESIDENCE RELIC MODE' : 'PROVADIA LIVING COIN · WORLD 13 BROADCAST', 24, 128);

      // Footer attribution & playback bar
      sctx.fillStyle = '#172542';
      sctx.fillRect(24, 256, 464, 10);
      sctx.fillStyle = '#2ce4ff';
      sctx.fillRect(24, 256, ((tick * 3) % 464), 10);
      sctx.fillStyle = '#b9d8ee';
      sctx.font = '12px Consolas';
      sctx.fillText('BRANDING & CONTROLS PRESERVED · ZERO FAKE METRICS · ' + new Date().toISOString().slice(0, 19) + 'Z', 24, 294);
      screenTex.needsUpdate = true;
    }

    const dock = document.getElementById('portalDock');
    function selectPlatform(p) {
      activePlatform = p;
      const badge = document.getElementById('brandBadge');
      badge.textContent = p.name.toUpperCase();
      badge.style.background = p.brandColor || '#26e2ff';
      badge.style.color = (p.platformId === 'snapchat' || p.platformId === 'x') ? '#050812' : '#ffffff';
      document.getElementById('platformApiInfo').textContent = p.officialApi + ' · Cost: ' + p.costModel;
      document.getElementById('attributionRow').textContent =
        'Attribution: Official ' + p.name + ' Embed/API · ' + new Date().toISOString().slice(0, 19) + 'Z';
      document.getElementById('connStatusPill').textContent =
        offlineMode ? 'OFFLINE CACHE' : (p.paidConnectorDormant ? 'PAID API DORMANT' : 'SYNTHETIC PREVIEW');
      document.getElementById('solnikSpeech').textContent =
        'Solnik (MCR-0150): ' + p.name + ' portal active. ' + p.outstandingApprovals + '.';
      for (const b of dock.querySelectorAll('.portal-tab')) {
        b.classList.toggle('active', b.dataset.id === p.platformId);
      }
      drawHologramScreen();
    }

    primary7.forEach((p) => {
      const b = document.createElement('button');
      b.className = 'portal-tab';
      b.dataset.id = p.platformId;
      b.textContent = p.name;
      b.addEventListener('click', () => selectPlatform(p));
      dock.appendChild(b);
    });

    document.getElementById('btnPlayPause').addEventListener('click', () => {
      playing = !playing;
      document.getElementById('btnPlayPause').textContent = playing ? 'Pause' : 'Play';
      document.getElementById('playerState').textContent = playing ? '3D Floating Display Playing · Branding Preserved' : '3D Floating Display Paused · Controls Active';
    });

    document.getElementById('btnResidenceMode').addEventListener('click', () => {
      residenceMode = !residenceMode;
      document.getElementById('btnResidenceMode').textContent = 'Residence Relic Mode: ' + (residenceMode ? 'ON' : 'OFF');
      document.getElementById('btnResidenceMode').classList.toggle('active', residenceMode);
      camera.position.set(0, residenceMode ? 1.5 : 3.1, residenceMode ? 6.2 : 9.4);
      camera.lookAt(0, residenceMode ? 0.85 : 0.4, 0);
      drawHologramScreen();
    });

    document.getElementById('btnOfflineMode').addEventListener('click', () => {
      offlineMode = !offlineMode;
      document.getElementById('btnOfflineMode').textContent = 'Offline Cache Mode: ' + (offlineMode ? 'ON' : 'OFF');
      document.getElementById('btnOfflineMode').classList.toggle('active', offlineMode);
      selectPlatform(activePlatform);
    });

    document.getElementById('btnStagePost').addEventListener('click', () => {
      const approved = document.getElementById('ownerApproveChk').checked;
      const fb = document.getElementById('stageFeedback');
      if (!approved) {
        fb.textContent = 'BLOCKED (OWNER_EXPLICIT_APPROVAL_REQUIRED): Check explicit owner approval first.';
        fb.style.color = '#ff9d7a';
      } else {
        fb.textContent = 'STAGED SYNTHETIC DRAFT for ' + activePlatform.name + ' (0 live posts sent; $0.00 spend).';
        fb.style.color = '#8ef2ff';
      }
    });

    selectPlatform(activePlatform);

    function animate() {
      if (playing) tick += 1;
      portalOrbit.rotation.y += 0.0035;
      expOrbit.rotation.y -= 0.0022;
      monolithGroup.position.y = 0.95 + Math.sin(tick * 0.03) * 0.06;
      if (tick % 3 === 0) drawHologramScreen();
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.__PROVADIA_SOCIAL_UNIVERSE__ = {
      ready: true,
      primaryPlatformsCount: primary7.length,
      expansionPlatformsCount: expansion6.length,
      selectPlatformById: (id) => {
        const found = primary7.find((p) => p.platformId === id);
        if (found) selectPlatform(found);
        renderer.render(scene, camera);
      },
      setResidenceMode: (v) => {
        if (Boolean(v) !== residenceMode) document.getElementById('btnResidenceMode').click();
        renderer.render(scene, camera);
      },
      setOfflineMode: (v) => {
        if (Boolean(v) !== offlineMode) document.getElementById('btnOfflineMode').click();
        renderer.render(scene, camera);
      },
    };
  </script>
</body>
</html>
`;
  const indexPath = path.join(absOut, 'index.html');
  fs.writeFileSync(indexPath, html, 'utf8');
  return { outDir: absOut, indexPath, widgetPath, engineVersion: SOCIAL_ENGINE_VERSION, worldId: SOCIAL_HEADQUARTERS_WORLD };
}
