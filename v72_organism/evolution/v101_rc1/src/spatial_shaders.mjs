/**
 * PROVADIA EVOLUTION — Spatial Holographic Graphics Engine (Original GLSL Shaders)
 *
 * Inspired by the spatial design principles of:
 *  - Prometheus FUI (volumetric light depth, Fresnel wireframe/scanline clarity)
 *  - Ron Cobb Semiotic Standard (language-agnostic high-contrast geometric glyphs)
 *  - Territory Studio Guardians spatial UI (tactile materiality fused with light)
 *
 * 100% original GLSL & CanvasTexture code, MIT Three.js compatible, zero external assets.
 */

export function createHologramBeamShader(THREE) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uColor: { value: new THREE.Color(0x1ceeff) },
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
      uniform float uReveal;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 2.2);
        float scan = 0.55 + 0.45 * sin(vUv.y * 90.0 - uTime * 4.5);
        float verticalFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float pulse = 0.8 + 0.2 * sin(uTime * 2.4 + vUv.x * 12.566);
        float alpha = (0.14 + fresnel * 0.65) * scan * verticalFade * pulse * uReveal;
        gl_FragColor = vec4(uColor * (1.1 + fresnel * 0.9), alpha);
      }
    `,
  });
}

export function createHologramReticleShader(THREE) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uPrimary: { value: new THREE.Color(0x22f0ff) },
      uAccent: { value: new THREE.Color(0xf0c259) },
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
      uniform float uReveal;
      uniform vec3 uPrimary;
      uniform vec3 uAccent;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0 || r < 0.18) discard;
        float ang = atan(p.y, p.x);

        // Concentric precision orbital rings
        float ring1 = smoothstep(0.012, 0.002, abs(r - 0.92));
        float ring2 = smoothstep(0.010, 0.002, abs(r - 0.72));
        float ring3 = smoothstep(0.009, 0.002, abs(r - 0.48));
        float ring4 = smoothstep(0.008, 0.002, abs(r - 0.28));

        // Animated vernier tick marks & ancient-alien geometric arcs
        float ticksOuter = step(0.84, sin(ang * 36.0 + uTime * 0.6)) * smoothstep(0.04, 0.0, abs(r - 0.84));
        float arcMid = step(0.15, sin(ang * 6.0 - uTime * 0.9)) * smoothstep(0.025, 0.005, abs(r - 0.60));
        float sweep = exp(-8.0 * abs(fract((ang + 3.14159) / 6.28318 - uTime * 0.18) - 0.5));
        float radialFill = (0.06 + 0.12 * sweep) * smoothstep(1.0, 0.22, r);

        float goldBand = ring3 * step(0.0, sin(ang * 12.0 + uTime * 0.4));
        float cyanMask = clamp(ring1 + ring2 + ring4 + ticksOuter * 0.85 + arcMid * 0.65 + radialFill, 0.0, 1.4);

        vec3 col = uPrimary * cyanMask + uAccent * (goldBand * 0.9);
        float alpha = clamp((cyanMask + goldBand) * uReveal, 0.0, 0.92);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createEnergyPathwayShader(THREE) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uColor: { value: new THREE.Color(0x28f2ff) },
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
      uniform float uReveal;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float pulse = smoothstep(0.25, 1.0, sin(vUv.x * 24.0 - uTime * 7.0) * 0.5 + 0.5);
        float core = 1.0 - abs(vUv.y - 0.5) * 2.0;
        float alpha = (0.28 + 0.72 * pulse) * pow(core, 1.5) * uReveal;
        gl_FragColor = vec4(uColor * (1.2 + pulse * 0.8), alpha);
      }
    `,
  });
}

/**
 * Generates an emergent floating 3D spatial holographic information plane (Prometheus volumetric style
 * + Ron Cobb semiotic symbol badge) directly onto a transparent Three.js CanvasTexture.
 * Zero 2D DOM dashboard chrome — lives natively in 3D space with real depth and Bloom.
 */
export function buildSpatialHologramPanelTexture(THREE, {
  semioticCode = 'ARC-01',
  title = 'SPATIAL TELEMETRY',
  subtitle = 'VERIFIED OFFLINE INSTRUMENT',
  metrics = [],
  statusText = 'ACTIVE',
  accentColor = '#24f0ff',
  goldColor = '#f0c259',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 440;
  const ctx = canvas.getContext('2d');

  // Translucent dark-cyan holographic glass backing
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, 'rgba(6, 26, 38, 0.80)');
  grad.addColorStop(1, 'rgba(4, 14, 24, 0.68)');
  ctx.fillStyle = grad;
  ctx.fillRect(16, 16, canvas.width - 32, canvas.height - 32);

  // Subtle horizontal holographic scanlines
  ctx.fillStyle = 'rgba(36, 240, 255, 0.045)';
  for (let y = 20; y < canvas.height - 20; y += 6) {
    ctx.fillRect(18, y, canvas.width - 36, 2);
  }

  // Corner target brackets (Prometheus / Ron Cobb tactical framing)
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  const B = 28;
  const L = 16, T = 16, R = canvas.width - 16, BT = canvas.height - 16;
  ctx.beginPath();
  ctx.moveTo(L, T + B); ctx.lineTo(L, T); ctx.lineTo(L + B, T);
  ctx.moveTo(R - B, T); ctx.lineTo(R, T); ctx.lineTo(R, T + B);
  ctx.moveTo(L, BT - B); ctx.lineTo(L, BT); ctx.lineTo(L + B, BT);
  ctx.moveTo(R - B, BT); ctx.lineTo(R, BT); ctx.lineTo(R, BT - B);
  ctx.stroke();

  // Ron Cobb inspired semiotic geometric emblem box (top-left)
  ctx.strokeStyle = goldColor;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(36, 34, 96, 54);
  ctx.fillStyle = 'rgba(240, 194, 89, 0.16)';
  ctx.fillRect(36, 34, 96, 54);
  ctx.fillStyle = goldColor;
  ctx.font = 'bold 20px Consolas, monospace';
  ctx.fillText(semioticCode, 46, 68);

  // Title & Subtitle
  ctx.fillStyle = '#e8fbff';
  ctx.font = 'bold 26px Segoe UI, system-ui, sans-serif';
  ctx.fillText(String(title).toUpperCase().slice(0, 34), 148, 60);
  ctx.fillStyle = accentColor;
  ctx.font = '16px Consolas, monospace';
  ctx.fillText(String(subtitle).slice(0, 48), 148, 86);

  // Divider rule
  ctx.strokeStyle = 'rgba(36, 240, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(36, 108); ctx.lineTo(canvas.width - 36, 108);
  ctx.stroke();

  // Genuine Verified Metric Rows
  let y = 148;
  for (const row of metrics.slice(0, 6)) {
    ctx.fillStyle = goldColor;
    ctx.font = 'bold 17px Consolas, monospace';
    ctx.fillText(String(row.label || '').toUpperCase().slice(0, 24), 40, y);

    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Segoe UI, system-ui, sans-serif';
    ctx.fillText(String(row.value || '').slice(0, 36), 310, y);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.moveTo(36, y + 12); ctx.lineTo(canvas.width - 36, y + 12);
    ctx.stroke();
    y += 42;
  }

  // Footer status line (clean non-overlapping left/right layout)
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 14px Consolas, monospace';
  ctx.fillText(`STATUS // ${String(statusText).slice(0, 28)}`, 40, canvas.height - 34);
  ctx.fillStyle = 'rgba(240, 194, 89, 0.88)';
  ctx.textAlign = 'right';
  ctx.fillText('PROVADIA EVOLUTION · SPATIAL UI', canvas.width - 40, canvas.height - 34);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
