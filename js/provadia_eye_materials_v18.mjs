/**
 * PROVADIA v18.0 (FILE 237) — EYE #501 PROCEDURAL PMREM STUDIO LIGHTING,
 * HAMMERED-BRONZE PBR MATERIALS & 6-STRATA CUSTOM GLSL SHADERS
 *
 * Shared 3D material & atmosphere module for:
 *  - @eye-product-501 (`eye_of_eternity.html` + `js/eye_product_501_v18.mjs`)
 *  - @living-world (Aurelia W13 Clockwork Observatory podium Eye)
 *
 * Zero external textures required — generates crisp procedural hammered-bronze
 * roughness/bump detail + PMREMGenerator studio reflections + feathered additive
 * GLSL cyan light shafts (no flat opaque cones!).
 */

function createHammeredBumpTexture(THREE, size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Deterministic hammered-bronze dimples & fine machined lathe rings
  let seed = 777111;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 3 + rand() * 11;
    const v = Math.floor(104 + rand() * 56);
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, `rgb(${v},${v},${v})`);
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(210,210,210,0.12)';
  ctx.lineWidth = 1;
  for (let y = 0; y < size; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Builds a dark obsidian sanctuary PMREM studio reflection environment with
 * warm antique-gold key softboxes and sapphire-cyan rim arcs so metallic bronze
 * & gold gleam with museum-grade specular highlights.
 */
export function createEyeStudioEnvironment(THREE, renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040912);

  // Warm gold overhead & side key reflection cards
  const addCard = (color, intensity, pos, scale, rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(scale[0], scale[1]),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };

  addCard(0xffdfa0, 2.4, [8, 9, 10], [10, 6]);
  addCard(0xe2bc6b, 1.5, [-9, 4, 8], [8, 5]);
  addCard(0x54ecff, 2.6, [-8, -2, -9], [12, 5]);
  addCard(0x38d0ff, 2.1, [8, 3, -9], [10, 5]);
  addCard(0x1b3c58, 1.2, [0, -10, 0], [16, 16]);

  const rt = pmrem.fromScene(envScene, 0.04);
  scene.environment = rt.texture;
  pmrem.dispose();

  // Balanced obsidian chiaroscuro studio lights
  const hemi = new THREE.HemisphereLight(0x88c8ff, 0x2a1d0f, 0.72);
  const keyLight = new THREE.DirectionalLight(0xffe0a8, 2.6);
  keyLight.position.set(6.5, 8.5, 9.5);
  const rimCyan = new THREE.PointLight(0x54ecff, 22, 26, 1.5);
  rimCyan.position.set(-5.5, 2.2, 4.8);
  const rimGold = new THREE.PointLight(0xe6bd6a, 14, 22, 1.5);
  rimGold.position.set(5.5, -2.6, 5.0);
  const heartLight = new THREE.PointLight(0x54ecff, 16, 14, 1.6);
  heartLight.position.set(0, 0, 0);

  scene.add(hemi, keyLight, rimCyan, rimGold, heartLight);

  return {
    envRenderTarget: rt,
    lights: { hemi, keyLight, rimCyan, rimGold, heartLight },
    dispose: () => {
      rt.dispose();
    },
  };
}

/**
 * Returns the canonical Eye #501 PBR material palette (hammered bronze,
 * burnished antique gold, dark gunmetal obsidian, sapphire-cyan energy, emerald).
 */
export function createEyePBRMaterials(THREE) {
  const bump = createHammeredBumpTexture(THREE, 256);

  return {
    bumpTexture: bump,
    hammeredBronze: new THREE.MeshStandardMaterial({
      color: 0x4b3821,
      metalness: 0.90,
      roughness: 0.28,
      bumpMap: bump,
      bumpScale: 0.032,
      envMapIntensity: 1.65,
    }),
    warmBronze: new THREE.MeshStandardMaterial({
      color: 0x7a5c2e,
      metalness: 0.92,
      roughness: 0.24,
      bumpMap: bump,
      bumpScale: 0.024,
      envMapIntensity: 1.75,
    }),
    burnishedGold: new THREE.MeshStandardMaterial({
      color: 0xe6be68,
      metalness: 0.95,
      roughness: 0.19,
      bumpMap: bump,
      bumpScale: 0.014,
      envMapIntensity: 1.9,
    }),
    obsidianGunmetal: new THREE.MeshStandardMaterial({
      color: 0x0d1521,
      metalness: 0.84,
      roughness: 0.25,
      emissive: 0x082233,
      emissiveIntensity: 0.35,
      envMapIntensity: 1.45,
    }),
    cyanEnergy: new THREE.MeshStandardMaterial({
      color: 0x54ecff,
      emissive: 0x54ecff,
      emissiveIntensity: 2.8,
      metalness: 0.15,
      roughness: 0.14,
    }),
    emeraldPulse: new THREE.MeshStandardMaterial({
      color: 0x5ceab8,
      emissive: 0x5ceab8,
      emissiveIntensity: 2.2,
      metalness: 0.2,
      roughness: 0.18,
    }),
    dispose: () => {
      bump.dispose();
    },
  };
}

/**
 * Custom GLSL shaders for the 6 luminous strata of the Eye of Eternity (#501)
 * + feathered volumetric cyan light shafts (zero flat opaque cones).
 */
export function createEye6StrataShaders(THREE) {
  const sharedTime = { value: 0.0 };
  const sharedSep = { value: 0.0 };

  // Stratum 1: Living Abyssal Plasma Core
  const corePlasmaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: sharedTime,
      uSeparation: sharedSep,
      uColorA: { value: new THREE.Color(0x0b3a54) },
      uColorB: { value: new THREE.Color(0x54ecff) },
      uColorGold: { value: new THREE.Color(0xf0c975) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSeparation;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorGold;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.4);
        float wave = 0.5 + 0.5 * sin(vUv.y * 26.0 - uTime * 2.2 + sin(vUv.x * 18.0 + uTime * 1.4));
        float pulse = 0.72 + 0.28 * sin(uTime * 1.9);
        vec3 col = mix(uColorA, uColorB, clamp(fresnel * 1.15 + wave * 0.35, 0.0, 1.0));
        col += uColorGold * pow(wave, 5.0) * (0.30 + 0.45 * uSeparation);
        col *= pulse * (1.0 + 0.35 * uSeparation);
        gl_FragColor = vec4(col, 0.96);
      }
    `,
  });

  // Stratum 3: Real-Earth Atmospheric Fresnel Halo Shell
  const earthAtmosphereMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
    uniforms: {
      uTime: sharedTime,
      uColor: { value: new THREE.Color(0x54ecff) },
      uIntensity: { value: 0.78 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 3.1);
        float shimmer = 0.88 + 0.12 * sin(uTime * 1.6);
        gl_FragColor = vec4(uColor * (rim * uIntensity * shimmer), rim * 0.72);
      }
    `,
  });

  // Stratum 4/5: Astrolabe Harmonic Meridian Energy Ring
  const harmonicRingMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: sharedTime,
      uSeparation: sharedSep,
      uCyan: { value: new THREE.Color(0x54ecff) },
      uGold: { value: new THREE.Color(0xf0c975) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSeparation;
      uniform vec3 uCyan;
      uniform vec3 uGold;
      varying vec2 vUv;
      void main() {
        float sweep = 0.5 + 0.5 * sin(vUv.x * 37.699 - uTime * 2.4);
        float tick = smoothstep(0.75, 0.98, 0.5 + 0.5 * cos(vUv.x * 113.097));
        float edgeFade = sin(vUv.y * 3.14159);
        vec3 col = mix(uCyan, uGold, tick * 0.65);
        float alpha = edgeFade * (0.28 + 0.42 * sweep + 0.25 * uSeparation);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
      }
    `,
  });

  // Stratum 6: Soft Atmospheric Feathered Volumetric Cyan Light Shafts (zero hard cone edges!)
  const volumetricShaftMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: sharedTime,
      uOpacity: { value: 0.18 },
      uColor: { value: new THREE.Color(0x54ecff) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float lengthFade = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
        float edgeFeather = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.85);
        float drift = 0.85 + 0.15 * sin(uTime * 2.1 + vUv.y * 9.0);
        float a = lengthFade * edgeFeather * uOpacity * drift;
        gl_FragColor = vec4(uColor, a);
      }
    `,
  });

  return {
    corePlasmaMat,
    earthAtmosphereMat,
    harmonicRingMat,
    volumetricShaftMat,
    update: (elapsedSec, separationFactor = 0.0, shaftOpacity = 0.18) => {
      sharedTime.value = elapsedSec;
      sharedSep.value = separationFactor;
      volumetricShaftMat.uniforms.uOpacity.value = shaftOpacity;
    },
    dispose: () => {
      corePlasmaMat.dispose();
      earthAtmosphereMat.dispose();
      harmonicRingMat.dispose();
      volumetricShaftMat.dispose();
    },
  };
}
