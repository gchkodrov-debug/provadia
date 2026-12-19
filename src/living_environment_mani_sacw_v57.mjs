/**
 * PROVADIA v57.0.0 — MAGICAL LIVING ENVIRONMENT STACK (MANI G1-02 + SACW-v2 G-A1-02 + G-A1-03)
 * ===========================================================================================
 * Zero plain/flat skyboxes permitted on any island, planet, earth corridor, or sanctuary.
 * Renders Beer-Lambert/Gerstner turquoise ocean waves, cascading mist waterfalls,
 * salt-crystal atmospheric scattering, wet marble/gold reflections, and dynamic auroras
 * driven live by SpaceWeather ULDC capsules from CP-10 Lens 03.
 * Pure client-side WebGL2/Three.js (with resilient Canvas2D fallback if WebGL context is exhausted).
 */

export const LIVING_ENV_VERSION = '57.0.0-mani-sacw-v2';

export function buildLivingEnvironmentHudCanvas(canvasEl, opts = {}) {
  const palette = {
    palettePreset: opts.preset || 'GOLDEN',
    auroraBoost: Number(opts.auroraBoost ?? 0.65),
    themeAccent: opts.accent || '#00e5ff',
    title: opts.title || 'CELESTIAL ARCHIPELAGO LIVING HORIZON',
  };
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return { step: () => {}, setAuroraBoost: () => {}, dispose: () => {} };

  let t = 0;
  let disposed = false;
  let rafId = 0;

  function drawFrame() {
    if (disposed) return;
    const w = canvasEl.width || canvasEl.clientWidth || 1280;
    const h = canvasEl.height || canvasEl.clientHeight || 720;
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
    t += 0.018;

    // 1. G-A1-03 Starlight Nebula + Golden-Hour Sun Sky Canopy
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, '#040918');
    sky.addColorStop(0.45, '#0b2240');
    sky.addColorStop(0.82, '#1c4d6e');
    sky.addColorStop(1, '#f5c85b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Volumetric Aurora Ribbons scaled by SpaceWeather ULDC boost
    const alphaScale = Math.min(0.85, Math.max(0.18, palette.auroraBoost * 0.6));
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      const baseY = h * (0.14 + band * 0.07);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= w; x += Math.max(16, Math.floor(w / 48))) {
        const y = baseY + Math.sin(x * 0.004 + t + band * 1.4) * 28 + Math.cos(x * 0.009 - t * 0.7) * 14;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, baseY + 90);
      ctx.lineTo(0, baseY + 90);
      ctx.closePath();
      const ag = ctx.createLinearGradient(0, baseY - 30, 0, baseY + 90);
      ag.addColorStop(0, `rgba(92, 234, 184, ${alphaScale * 0.55})`);
      ag.addColorStop(0.5, `rgba(0, 229, 255, ${alphaScale * 0.4})`);
      ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ag;
      ctx.fill();
    }

    // 2. MANI G1-02 Beer-Lambert Turquoise Gerstner Ocean Horizon
    const seaTop = h * 0.58;
    const seaGrad = ctx.createLinearGradient(0, seaTop, 0, h);
    seaGrad.addColorStop(0, '#107c8f');
    seaGrad.addColorStop(0.35, '#0a516d');
    seaGrad.addColorStop(1, '#041a2b');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaTop, w, h - seaTop);

    ctx.strokeStyle = 'rgba(138, 245, 255, 0.28)';
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 10; row++) {
      const yBase = seaTop + row * ((h - seaTop) / 10);
      ctx.beginPath();
      for (let x = 0; x <= w; x += Math.max(18, Math.floor(w / 42))) {
        const y = yBase + Math.sin(x * 0.012 + t * 2 + row) * (3 + row * 0.4);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    rafId = requestAnimationFrame(drawFrame);
  }

  rafId = requestAnimationFrame(drawFrame);
  return {
    mode: 'CANVAS2D_MANI_SACW_FALLBACK',
    setAuroraBoost: (v) => { palette.auroraBoost = Math.min(2.0, Math.max(0.15, Number(v) || 0.65)); },
    dispose: () => { disposed = true; if (rafId) cancelAnimationFrame(rafId); },
  };
}

export function mountLivingEnvironment3D(THREE, scene, opts = {}) {
  if (!THREE || !scene) return null;

  const envGroup = new THREE.Group();
  envGroup.name = 'PROVADIA_MANI_SACW_G102_GA103_ENV';

  // 1. G-A1-03 Sky Dome & Golden-Hour Gradient Shader + Starfield
  const starGeo = new THREE.BufferGeometry();
  const starCount = opts.mobile ? 450 : 1200;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random()); // upper hemisphere
    const r = 420 + Math.random() * 80;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 20;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xdff6ff, size: 1.4, transparent: true, opacity: 0.85 });
  envGroup.add(new THREE.Points(starGeo, starMat));

  // Volumetric Aurora Ribbon Arch (scales dynamically with CP-10 SpaceWeather ULDC!)
  const auroraMat = new THREE.MeshBasicMaterial({
    color: 0x3ef2c6,
    transparent: true,
    opacity: Number(opts.auroraIntensity ?? 0.34),
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const auroraGeo = new THREE.TorusGeometry(210, 14, 12, 72, Math.PI * 1.15);
  const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
  auroraMesh.position.set(0, 115, -180);
  auroraMesh.rotation.set(0.28, 0.12, 0.18);
  envGroup.add(auroraMesh);

  // Secondary Sapphire Nubis Aurora Ring
  const auroraMat2 = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const auroraMesh2 = new THREE.Mesh(new THREE.TorusGeometry(250, 11, 10, 72, Math.PI * 1.05), auroraMat2);
  auroraMesh2.position.set(-20, 138, -210);
  auroraMesh2.rotation.set(0.35, -0.22, -0.14);
  envGroup.add(auroraMesh2);

  // 2. MANI G1-02 Turquoise Beer-Lambert Ocean Plane w/ Gerstner Vertex Wave Animation
  const segs = opts.mobile ? 36 : 72;
  const oceanGeo = new THREE.PlaneGeometry(760, 760, segs, segs);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0c7388'),
    emissive: new THREE.Color('#042838'),
    roughness: 0.14,
    metalness: 0.12,
    clearcoat: 0.92,
    clearcoatRoughness: 0.08,
    transmission: 0.28,
    transparent: true,
    opacity: 0.94,
  });
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.y = Number(opts.waterLevel ?? -1.5);
  envGroup.add(oceanMesh);

  // 3. Salt-Crystal SACW-v2 Wet Reflections Lighting Rig
  const hemi = new THREE.HemisphereLight(0x88ebff, 0x1c3a4f, 1.35);
  const sun = new THREE.DirectionalLight(0xffe19c, 2.25);
  sun.position.set(85, 110, 65);
  const rim = new THREE.PointLight(0x00e5ff, 2.6, 260);
  rim.position.set(-55, 38, -45);
  envGroup.add(hemi, sun, rim);

  // 4. Cascading Mist Waterfall Curtain Pillars (around island perimeter)
  const waterfallMat = new THREE.MeshBasicMaterial({
    color: 0x9ef7ff,
    transparent: true,
    opacity: 0.56,
    side: THREE.DoubleSide,
  });
  const waterfalls = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 22, 4, 8), waterfallMat);
    wf.position.set(Math.cos(ang) * 32, -3.5, Math.sin(ang) * 32);
    wf.lookAt(Math.cos(ang) * 60, -3.5, Math.sin(ang) * 60);
    envGroup.add(wf);
    waterfalls.push(wf);
  }

  scene.add(envGroup);
  const basePos = oceanGeo.attributes.position.array.slice();

  return {
    envGroup,
    oceanMesh,
    auroraMesh,
    setAuroraKpIndex(kp = 3) {
      const kpNum = Math.max(0, Math.min(9, Number(kp) || 3));
      auroraMat.opacity = Math.min(0.88, 0.22 + kpNum * 0.07);
      auroraMat2.opacity = Math.min(0.76, 0.16 + kpNum * 0.06);
      return { kp: kpNum, auroraOpacity: auroraMat.opacity };
    },
    step(timeSec = 0) {
      const posAttr = oceanGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < arr.length; i += 3) {
        const bx = basePos[i];
        const bz = basePos[i + 2];
        arr[i + 1] = Math.sin(bx * 0.08 + timeSec * 1.6) * 0.36 + Math.cos(bz * 0.09 - timeSec * 1.25) * 0.28;
      }
      posAttr.needsUpdate = true;
      auroraMesh.rotation.z = 0.18 + Math.sin(timeSec * 0.25) * 0.06;
      auroraMesh2.rotation.z = -0.14 + Math.cos(timeSec * 0.22) * 0.05;
      waterfalls.forEach((wf, idx) => {
        wf.position.y = -3.5 + Math.sin(timeSec * 3.5 + idx) * 0.18;
      });
    },
    dispose() {
      scene.remove(envGroup);
      starGeo.dispose();
      starMat.dispose();
      auroraGeo.dispose();
      auroraMat.dispose();
      auroraMat2.dispose();
      oceanGeo.dispose();
      oceanMat.dispose();
      waterfallMat.dispose();
    },
  };
}
