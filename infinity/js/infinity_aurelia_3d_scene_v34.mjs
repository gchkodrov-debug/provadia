/**
 * PROVADIA OPERATION INFINITY (v34.0.0-rc1)
 * 3D AURELIA GOLDEN CAPITAL + PRESERVED PRODUCT #501 INFINITY EYE OBSERVATORY
 *
 * Preserves:
 *   - Aurelia's iconic sunset terracotta rooftops, Grand Canal, White Marble Bridge, striped merchant barges & coastal hills
 *   - Product #501 Eye of Eternity approved mechanical structure:
 *       * Golden articulated dome crown & twin bronze meridian armillary rings
 *       * 6 separable concentric strata (explode 0% -> 100%)
 *       * Rotating Real Earth globe with procedural continents, oceans, night-city glow & selectable globe regions
 *       * Clickable 3D Eye picking -> opens independent movable Infinity Eye Observatory Panel
 *   - Resident camera approach / orbit / zoom + AUTOMATIC LOCK whenever manipulating any holographic screen (§2)
 */
import * as THREE from 'three';

function createEarthTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  // Deep sapphire oceans
  const og = ctx.createLinearGradient(0, 0, 0, 512);
  og.addColorStop(0, '#0a3a64');
  og.addColorStop(0.5, '#0f568a');
  og.addColorStop(1, '#082c4e');
  ctx.fillStyle = og;
  ctx.fillRect(0, 0, 1024, 512);

  // Latitude/Longitude observatory meridian grid
  ctx.strokeStyle = 'rgba(84, 236, 255, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
  for (let y = 0; y <= 512; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1024, y); ctx.stroke(); }

  // Stylized landmass silhouettes (Europe/Africa/Asia/Americas/Australia)
  ctx.fillStyle = '#2d7a56';
  const blobs = [
    [220, 170, 95, 68], [295, 315, 58, 86], // Americas
    [520, 150, 74, 48], [535, 275, 70, 88], // Europe & Africa
    [685, 165, 138, 72], [810, 345, 55, 42], // Asia & Australia
  ];
  for (const [cx, cy, rx, ry] of blobs) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  // Golden marker at Provadia / Solnitsata (43.18N, 27.44E -> x ~ 590, y ~ 133)
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(590, 134, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#54ecff';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(590, 134, 12, 0, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class AureliaInfinitySceneV34 {
  constructor({ canvas, onClickEye = () => {} }) {
    this.canvas = canvas;
    this.onClickEye = onClickEye;
    this.interactionLocked = false; // TRUE whenever resident drags/manipulates a hologram screen (§2)!
    this.reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.globePaused = false;
    this.globeManualYaw = 0;
    this.globeZoom = 1.0;
    this.strataSeparation = 0.0;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x161026);
    this.scene.fog = new THREE.FogExp2(0x3a2032, 0.0082);

    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 360);
    this.camPos = new THREE.Vector3(0, 13.8, 31.5);
    this.camTarget = new THREE.Vector3(0, 10.6, -10.5);
    this.camYaw = 0;
    this.camRadius = 42;
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);

    this.barges = [];
    this.eyePickTargets = [];
    this.strataMeshes = [];
    this.elapsed = 0;

    this._buildLights();
    this._buildAureliaCity();
    this._buildInfinityEye501();
    this._bindCameraAndPicking();
  }

  _buildLights() {
    this.scene.add(new THREE.HemisphereLight(0xffd2a8, 0x241c38, 1.05));
    const sun = new THREE.DirectionalLight(0xffa852, 1.75);
    sun.position.set(-28, 26, -24);
    this.scene.add(sun);
    const eyeGlow = new THREE.PointLight(0x54ecff, 2.2, 54);
    eyeGlow.position.set(0, 12.2, -10.5);
    this.scene.add(eyeGlow);
    const goldFront = new THREE.PointLight(0xffd166, 1.8, 46);
    goldFront.position.set(0, 13.5, 4);
    this.scene.add(goldFront);
  }

  _buildAureliaCity() {
    // Sunset Sky Dome
    const skyCv = document.createElement('canvas');
    skyCv.width = 64; skyCv.height = 512;
    const sctx = skyCv.getContext('2d');
    const sg = sctx.createLinearGradient(0, 0, 0, 512);
    sg.addColorStop(0.0, '#0c1026');
    sg.addColorStop(0.35, '#2b1b3e');
    sg.addColorStop(0.62, '#a84438');
    sg.addColorStop(0.76, '#f09e54');
    sg.addColorStop(1.0, '#14182a');
    sctx.fillStyle = sg; sctx.fillRect(0, 0, 64, 512);
    const skyTex = new THREE.CanvasTexture(skyCv);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(210, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })));

    // Aurelia Plaza & Grand Canal + Marble Bridge + Merchant Barges
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x2c2834, roughness: 0.8 });
    const leftP = new THREE.Mesh(new THREE.BoxGeometry(30, 1.2, 74), groundMat); leftP.position.set(-23, -0.6, 2); this.scene.add(leftP);
    const rightP = new THREE.Mesh(new THREE.BoxGeometry(46, 1.2, 74), groundMat); rightP.position.set(20, -0.6, 2); this.scene.add(rightP);
    const backP = new THREE.Mesh(new THREE.BoxGeometry(92, 1.4, 38), groundMat); backP.position.set(0, -0.5, -18); this.scene.add(backP);

    const canal = new THREE.Mesh(new THREE.PlaneGeometry(16, 76), new THREE.MeshStandardMaterial({ color: 0x2a243e, roughness: 0.16, metalness: 0.72 }));
    canal.rotation.x = -Math.PI / 2; canal.position.set(-5.5, -0.1, 6); this.scene.add(canal);

    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xe6ddd2, roughness: 0.42, metalness: 0.12 });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(16.5, 1.1, 5.4), marbleMat); bridge.position.set(-5.5, 0.7, 5.5); this.scene.add(bridge);

    for (let bi = 0; bi < 2; bi++) {
      const bg = new THREE.Group();
      bg.add(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.6, 5.0), new THREE.MeshStandardMaterial({ color: 0x5c361e })));
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 2.6), new THREE.MeshStandardMaterial({ color: 0xb8382c }));
      canopy.position.y = 0.7; bg.add(canopy);
      bg.position.set(-5.5 + bi * 2.0, 0.15, 14 + bi * 9.5);
      this.scene.add(bg);
      this.barges.push(bg);
    }

    // Coastal Sunset Hills
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x422a32, roughness: 0.92 });
    for (const [hx, hz, hr] of [[-24, -44, 20], [0, -48, 24], [24, -42, 20], [42, -36, 16]]) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(hr, 20, 14), hillMat);
      h.position.set(hx, -4, hz); this.scene.add(h);
    }

    // Aurelia Terracotta-Roofed Classical Merchant Palaces flanking the podium
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xdac8b8, roughness: 0.68 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xb4382c, roughness: 0.50, metalness: 0.14 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0xffe4a0, emissive: 0xffaa44, emissiveIntensity: 1.0 });
    const spots = [
      [-26, -12, 9, 8, 8], [-25, 4, 8, 7, 7], [-25, 16, 8, 6.5, 7],
      [22, -12, 9, 8.5, 8], [22, 4, 8.5, 7.5, 7], [22, 16, 8.5, 6.8, 7],
      [-14, -26, 10, 9.5, 8], [14, -26, 10, 9.5, 8],
    ];
    for (const [bx, bz, bw, bh, bd] of spots) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), wallMat);
      b.position.set(bx, bh * 0.5, bz);
      const r = new THREE.Mesh(new THREE.ConeGeometry(bw * 0.72, 3.2, 4), roofMat);
      r.rotation.y = Math.PI / 4; r.position.set(bx, bh + 1.6, bz);
      const w = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.52, bh * 0.35, bd + 0.15), winMat);
      w.position.set(bx, bh * 0.56, bz);
      this.scene.add(b, r, w);
    }

    // Central Stepped Marble Podium holding the Infinity Eye
    const podium1 = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.6, 2.0, 32), marbleMat);
    podium1.position.set(0, 1.0, -10.5);
    const podium2 = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.0, 1.4, 32), new THREE.MeshStandardMaterial({ color: 0xdcb252, metalness: 0.75, roughness: 0.28 }));
    podium2.position.set(0, 2.7, -10.5);
    this.scene.add(podium1, podium2);
  }

  _buildInfinityEye501() {
    this.eyeRoot = new THREE.Group();
    this.eyeRoot.position.set(0, 11.4, -10.5);
    this.scene.add(this.eyeRoot);

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xecc46a, metalness: 0.85, roughness: 0.22, emissive: 0x3a2606, emissiveIntensity: 0.25 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x54ecff, emissive: 0x38d8ff, emissiveIntensity: 0.9, transparent: true, opacity: 0.82 });

    // Stratum 1: Solnik Inside Crystalline Core
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(1.25), cyanMat);
    core.userData.isInfinityEye = true;
    this.eyeRoot.add(core);
    this.strataMeshes.push({ mesh: core, baseY: 0, explode: [0, 0, 0] });

    // Stratum 3: Real Rotating Earth Globe (preserved Product #501 centerpiece!)
    this.earthGlobe = new THREE.Mesh(
      new THREE.SphereGeometry(3.55, 36, 28),
      new THREE.MeshStandardMaterial({ map: createEarthTexture(), roughness: 0.36, metalness: 0.18 }),
    );
    this.earthGlobe.userData.isInfinityEye = true;
    this.eyeRoot.add(this.earthGlobe);
    this.eyePickTargets.push(this.earthGlobe, core);

    // Stratum 4: 29 PROVADIA Worlds Golden Ecliptic Ring
    this.ringWorlds = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.22, 12, 64), goldMat);
    this.ringWorlds.rotation.x = Math.PI * 0.44;
    this.ringWorlds.userData.isInfinityEye = true;
    this.eyeRoot.add(this.ringWorlds);
    this.strataMeshes.push({ mesh: this.ringWorlds, baseY: 0, explode: [0, 1.4, 0] });

    // Stratum 5: Atmospheric Cyan Meridian Armillary Ring
    this.ringMeridian = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.14, 10, 56), cyanMat);
    this.ringMeridian.rotation.y = Math.PI * 0.25;
    this.ringMeridian.userData.isInfinityEye = true;
    this.eyeRoot.add(this.ringMeridian);
    this.strataMeshes.push({ mesh: this.ringMeridian, baseY: 0, explode: [0, -1.2, 0] });

    // Stratum 6: Approved Golden Articulated Clockwork Dome Shell (Upper + Lower Hemispheres!)
    const upperDome = new THREE.Mesh(
      new THREE.SphereGeometry(4.25, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.34),
      new THREE.MeshStandardMaterial({ color: 0xe6b852, metalness: 0.84, roughness: 0.24, side: THREE.DoubleSide }),
    );
    upperDome.position.y = 0.55;
    upperDome.userData.isInfinityEye = true;
    const lowerCradle = new THREE.Mesh(
      new THREE.SphereGeometry(4.25, 28, 16, 0, Math.PI * 2, Math.PI * 0.66, Math.PI * 0.34),
      new THREE.MeshStandardMaterial({ color: 0xc8963c, metalness: 0.82, roughness: 0.28, side: THREE.DoubleSide }),
    );
    lowerCradle.position.y = -0.55;
    lowerCradle.userData.isInfinityEye = true;
    this.eyeRoot.add(upperDome, lowerCradle);
    this.eyePickTargets.push(upperDome, lowerCradle, this.ringWorlds);
    this.strataMeshes.push({ mesh: upperDome, baseY: 0.55, explode: [0, 2.3, 0] });
    this.strataMeshes.push({ mesh: lowerCradle, baseY: -0.55, explode: [0, -2.0, 0] });
  }

  _bindCameraAndPicking() {
    this.raycaster = new THREE.Raycaster();
    let dragging = false;
    let downPos = { x: 0, y: 0 };
    let lastPos = { x: 0, y: 0 };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.interactionLocked) return; // §2 Hard lock while resident manipulates a hologram!
      dragging = true;
      downPos = { x: e.clientX, y: e.clientY };
      lastPos = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging || this.interactionLocked) return;
      const dx = e.clientX - lastPos.x;
      lastPos = { x: e.clientX, y: e.clientY };
      this.camYaw -= dx * 0.0048;
      this.updateCamera();
    });
    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      if (this.interactionLocked) return;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) <= 7) {
        const rect = this.canvas.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1,
        );
        this.raycaster.setFromCamera(ndc, this.camera);
        const hits = this.raycaster.intersectObjects(this.eyePickTargets, false);
        if (hits.length) this.onClickEye();
      }
    });
    this.canvas.addEventListener('wheel', (e) => {
      if (this.interactionLocked) return;
      this.camRadius = Math.max(18, Math.min(58, this.camRadius + e.deltaY * 0.02));
      this.updateCamera();
    }, { passive: true });
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  setInteractionLocked(locked) {
    this.interactionLocked = Boolean(locked);
  }

  approachInfinityEye() {
    this.camYaw = 0;
    this.camRadius = 25;
    this.updateCamera();
    return { approached: true, camRadius: this.camRadius };
  }

  resetCameraView() {
    this.camYaw = 0;
    this.camRadius = 42;
    this.updateCamera();
  }

  focusGlobeRegion(lat, lon) {
    // Rotate Real Earth smoothly so the selected region faces the resident!
    this.globeManualYaw = -(lon * Math.PI) / 180 + Math.PI * 0.5;
    this.earthGlobe.rotation.y = this.globeManualYaw;
    this.earthGlobe.rotation.x = Math.max(-0.55, Math.min(0.55, (lat * Math.PI) / 180 * 0.45));
  }

  setGlobeZoom(z) {
    this.globeZoom = Math.max(0.7, Math.min(1.65, Number(z) || 1.0));
    this.eyeRoot.scale.setScalar(this.globeZoom);
  }

  setStrataSeparation(u) {
    this.strataSeparation = Math.max(0, Math.min(1, Number(u) || 0));
    for (const s of this.strataMeshes) {
      s.mesh.position.y = s.baseY + s.explode[1] * this.strataSeparation;
    }
  }

  updateCamera() {
    const cx = Math.sin(this.camYaw) * this.camRadius;
    const cz = -10.5 + Math.cos(this.camYaw) * this.camRadius;
    this.camera.position.set(cx, 13.6, cz);
    this.camera.lookAt(0, 10.6, -10.5);
  }

  tick(dt) {
    this.elapsed += dt;
    if (!this.reducedMotion) {
      if (!this.globePaused) {
        this.earthGlobe.rotation.y += dt * 0.24;
      }
      this.ringWorlds.rotation.z += dt * 0.16;
      this.ringMeridian.rotation.y -= dt * 0.22;
      for (let i = 0; i < this.barges.length; i++) {
        this.barges[i].position.y = 0.15 + Math.sin(this.elapsed * 1.4 + i) * 0.08;
      }
    }
    this.renderer.render(this.scene, this.camera);
  }
}
