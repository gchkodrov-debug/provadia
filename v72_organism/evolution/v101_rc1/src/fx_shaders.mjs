/**
 * Original EVOLUTION 3D Motion Graphics FX & Custom Shaders Module (Three.js).
 *
 * Implements strictly REVERSIBLE real-time visual effects evaluated purely from
 * timeline `progress` (0..1):
 *  - Helical Core Energy Stream (GLSL ShaderMaterial — aged gold + electric cyan flux)
 *  - Deterministic Orbital Particle Trails (420–640 GPU particles whose 3D helical paths
 *    unfold forward and retract precisely backward when scrubbing in reverse)
 *  - Glowing Internal Ring Halos & 3D Spatial Explanation Satellite Beacon
 *  - Procedural Offline Studio-Nebula PMREM Reflections (zero external HDRI requests!)
 */

export function createOfflineStudioEnv(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Deep ancient-tech obsidian sky with molten gold upper key strip and electric cyan horizon band
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, '#101826');
  grad.addColorStop(0.28, '#2c2214');
  grad.addColorStop(0.48, '#0c2334');
  grad.addColorStop(0.56, '#08121c');
  grad.addColorStop(1.0, '#04060a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Studio softbox highlights for crisp metallic gold/bronze reflections
  const drawSoftbox = (cx, cy, rx, ry, color) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const rg = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1);
    rg.addColorStop(0, color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawSoftbox(140, 56, 130, 52, 'rgba(255, 224, 150, 1.0)');
  drawSoftbox(260, 72, 120, 44, 'rgba(255, 210, 125, 0.85)');
  drawSoftbox(400, 92, 76, 32, 'rgba(56, 228, 255, 0.55)');
  drawSoftbox(256, 182, 160, 34, 'rgba(218, 152, 60, 0.65)');
  drawSoftbox(60, 130, 55, 24, 'rgba(130, 235, 255, 0.35)');

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const envRT = pmrem.fromEquirectangular(tex);
  tex.dispose();
  pmrem.dispose();
  return envRT.texture;
}

export function createEvolutionFxRig(THREE, scene, motionJson, mgConfig) {
  const group = new THREE.Group();
  group.name = 'evolution_motion_graphics_fx';
  scene.add(group);

  const openHeight = Math.max(1.8, motionJson.stackMetrics?.totalOpenHeightMeters || 4.35);

  // 1. REVERSIBLE HELICAL CORE ENERGY COLUMN (Custom GLSL Shader)
  const coreGeo = new THREE.CylinderGeometry(0.16, 0.16, openHeight * 0.98, 28, 36, true);
  const coreUniforms = {
    uProgress: { value: 0.0 },
    uIntensity: { value: 1.0 },
    uCyan: { value: new THREE.Color('#1ee6ff') },
    uGold: { value: new THREE.Color('#f5be4f') },
  };
  const coreMat = new THREE.ShaderMaterial({
    uniforms: coreUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        vUv = uv;
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uProgress;
      uniform float uIntensity;
      uniform vec3 uCyan;
      uniform vec3 uGold;
      varying vec2 vUv;
      varying vec3 vPos;
      void main() {
        float phase = uProgress * 18.0;
        float helixA = sin(vUv.y * 38.0 - phase + vUv.x * 12.56637) * 0.5 + 0.5;
        float helixB = sin(vUv.y * 22.0 + phase * 0.7 - vUv.x * 6.28318) * 0.5 + 0.5;
        float bands = smoothstep(0.55, 0.98, helixA) * 0.72 + smoothstep(0.62, 0.98, helixB) * 0.45;
        float endFade = smoothstep(0.0, 0.12, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
        float alpha = bands * endFade * smoothstep(0.04, 0.35, uProgress) * 0.42 * uIntensity;
        vec3 col = mix(uCyan, uGold, smoothstep(0.25, 0.85, helixB) * 0.48);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.scale.set(1, 0.01, 1);
  coreMesh.visible = false;
  group.add(coreMesh);

  // 2. REVERSIBLE ORBITAL ENERGY PARTICLES & SPIRAL TRAILS (Seeded Deterministic Positions)
  const maxParticles = 640;
  const pPositions = new Float32Array(maxParticles * 3);
  const pColors = new Float32Array(maxParticles * 3);
  const pSeeds = new Float32Array(maxParticles * 4); // [angle0, heightNorm, radiusNorm, isGold]

  let rngState = (mgConfig.reversibleEffects?.orbitalParticleTrails?.seed || 42) >>> 0;
  const nextRand = () => {
    rngState = (1664525 * rngState + 1013904223) >>> 0;
    return rngState / 4294967296;
  };
  const cCyan = new THREE.Color('#22ebff');
  const cGold = new THREE.Color('#ffca58');
  for (let i = 0; i < maxParticles; i++) {
    pSeeds[i * 4 + 0] = nextRand() * Math.PI * 2;
    pSeeds[i * 4 + 1] = nextRand() - 0.5; // -0.5 .. +0.5
    pSeeds[i * 4 + 2] = nextRand();
    const isGold = nextRand() > 0.62 ? 1 : 0;
    pSeeds[i * 4 + 3] = isGold;
    const c = isGold ? cGold : cCyan;
    pColors[i * 3 + 0] = c.r;
    pColors[i * 3 + 1] = c.g;
    pColors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.048,
    vertexColors: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  // 3. ORBITAL ANCIENT-TECH RINGS (Floating counter-rotating instrument rings around the coin)
  const outerRingMat = new THREE.MeshStandardMaterial({
    color: '#c99c42',
    metalness: 0.92,
    roughness: 0.28,
    emissive: '#0c5266',
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.0,
  });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.011, 10, 84), outerRingMat);
  ringA.rotation.x = Math.PI * 0.5;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.008, 10, 84), outerRingMat);
  ringB.rotation.x = Math.PI * 0.5;
  group.add(ringA, ringB);

  // 4. 3D SPATIAL EXPLANATION SATELLITE BEACON (Orbits/anchors to selected layer in 3D space)
  const satGroup = new THREE.Group();
  const satCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.065, 0),
    new THREE.MeshStandardMaterial({
      color: '#34eeff',
      emissive: '#00d4ff',
      emissiveIntensity: 1.4,
      metalness: 0.5,
      roughness: 0.2,
    })
  );
  const satRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.008, 8, 28),
    new THREE.MeshStandardMaterial({ color: '#f4c556', metalness: 0.9, roughness: 0.25 })
  );
  const satBeamGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.32, 0, 0),
    new THREE.Vector3(0, 0, 0),
  ]);
  const satBeam = new THREE.Line(
    satBeamGeo,
    new THREE.LineBasicMaterial({ color: '#38e8ff', transparent: true, opacity: 0.85 })
  );
  satGroup.add(satCore, satRing, satBeam);
  satGroup.visible = false;
  group.add(satGroup);

  // 5. REVERSIBLE CINEMATIC LIGHTING RIG
  const lc = mgConfig.reversibleEffects?.lightingCurves || {};
  const keyLight = new THREE.DirectionalLight(lc.keyLightGold?.color || '#ffdfa0', lc.keyLightGold?.intensityClosed ?? 2.8);
  keyLight.position.set(...(lc.keyLightGold?.position || [3.2, 4.4, 3.8]));
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(lc.rimLightCyan?.color || '#2ae8ff', lc.rimLightCyan?.intensityClosed ?? 1.2);
  rimLight.position.set(...(lc.rimLightCyan?.position || [-3.6, 1.5, -3.2]));
  scene.add(rimLight);

  const underLight = new THREE.DirectionalLight(lc.underFillBronze?.color || '#c48334', lc.underFillBronze?.intensityClosed ?? 0.9);
  underLight.position.set(...(lc.underFillBronze?.position || [0.0, -3.5, 2.2]));
  scene.add(underLight);

  const coreLight = new THREE.PointLight(lc.corePointCyan?.color || '#00ecff', 0.0, 9.0, 1.5);
  coreLight.position.set(0, 0, 0.65);
  scene.add(coreLight);

  const hemiLight = new THREE.HemisphereLight('#2a4460', '#16100a', 0.65);
  scene.add(hemiLight);

  /**
   * Pure reversible update from progress (0..1) + editable motion graphics settings.
   * Identical forward, backward, or direct seek!
   */
  function update({
    progress,
    energyIntensity = 1.0,
    glowIntensity = 1.15,
    particleCount = 420,
    showSatellites = true,
    selectedLayerWorldPos = null,
    localOpenProgress = 0,
  }) {
    const p = Math.max(0, Math.min(1, progress));
    const effOpen = Math.max(p, localOpenProgress * 0.45);

    // Core helical column
    coreUniforms.uProgress.value = p;
    coreUniforms.uIntensity.value = energyIntensity * glowIntensity;
    coreMesh.visible = p > 0.03 && energyIntensity > 0.01;
    coreMesh.scale.set(1, Math.max(0.01, p), 1);

    // Orbital deterministic particle trails
    const activeCount = Math.min(maxParticles, Math.max(0, Math.round(particleCount)));
    pGeo.setDrawRange(0, activeCount);
    const rMin = 1.06;
    const rMax = 1.62;
    const helixTurns = 3.5;
    for (let i = 0; i < activeCount; i++) {
      const a0 = pSeeds[i * 4 + 0];
      const hNorm = pSeeds[i * 4 + 1];
      const rNorm = pSeeds[i * 4 + 2];
      const angle = a0 + p * Math.PI * 2 * helixTurns * (0.45 + rNorm * 0.55);
      const rad = rMin * (0.65 + 0.35 * p) + (rMax - rMin) * rNorm * p;
      const y = hNorm * (0.28 + openHeight * 0.96 * p);
      pPositions[i * 3 + 0] = Math.cos(angle) * rad;
      pPositions[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = Math.sin(angle) * rad;
    }
    pGeo.attributes.position.needsUpdate = true;
    pMat.opacity = Math.min(0.92, Math.max(0, (p - 0.03) * 1.15) * energyIntensity);

    // Floating counter-rotating orbital instrument rings
    const ringAlpha = Math.min(0.85, Math.max(0, (p - 0.06) * 1.2) * energyIntensity);
    outerRingMat.opacity = ringAlpha;
    outerRingMat.emissiveIntensity = 0.25 + p * 0.95 * glowIntensity;
    ringA.visible = ringAlpha > 0.02;
    ringB.visible = ringAlpha > 0.02;
    ringA.position.y = Math.sin(p * Math.PI * 2) * 0.35 * p;
    ringB.position.y = -Math.sin(p * Math.PI * 2) * 0.35 * p;
    ringA.rotation.z = p * Math.PI * 1.4;
    ringA.rotation.x = Math.PI * 0.5 + Math.sin(p * Math.PI) * 0.24;
    ringB.rotation.z = -p * Math.PI * 1.9;
    ringB.rotation.x = Math.PI * 0.5 - Math.sin(p * Math.PI) * 0.28;

    // 3D Spatial Explanation Satellite Beacon
    if (showSatellites && selectedLayerWorldPos && (p > 0.08 || localOpenProgress > 0.05)) {
      satGroup.visible = true;
      satGroup.position.set(
        selectedLayerWorldPos.x + 1.32,
        selectedLayerWorldPos.y + 0.03,
        selectedLayerWorldPos.z + 0.22
      );
      satCore.rotation.y = (p + localOpenProgress) * Math.PI * 3.0;
      satRing.rotation.x = Math.PI * 0.35 + (p + localOpenProgress) * Math.PI * 2.0;
      satRing.rotation.y = (p + localOpenProgress) * Math.PI * 2.5;
    } else {
      satGroup.visible = false;
    }

    // Reversible cinematic lights
    const k0 = lc.keyLightGold?.intensityClosed ?? 2.8;
    const k1 = lc.keyLightGold?.intensityOpen ?? 3.6;
    keyLight.intensity = (k0 + (k1 - k0) * effOpen) * (0.75 + 0.25 * glowIntensity);

    const r0 = lc.rimLightCyan?.intensityClosed ?? 1.2;
    const r1 = lc.rimLightCyan?.intensityOpen ?? 3.4;
    rimLight.intensity = (r0 + (r1 - r0) * effOpen) * (0.7 + 0.3 * glowIntensity);

    const u0 = lc.underFillBronze?.intensityClosed ?? 0.9;
    const u1 = lc.underFillBronze?.intensityOpen ?? 1.8;
    underLight.intensity = u0 + (u1 - u0) * effOpen;

    coreLight.intensity = (lc.corePointCyan?.intensityOpen ?? 4.5) * effOpen * glowIntensity * energyIntensity;
  }

  return { group, update, lights: { keyLight, rimLight, underLight, coreLight } };
}
