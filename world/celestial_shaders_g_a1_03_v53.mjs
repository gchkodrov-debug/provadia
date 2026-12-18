/**
 * PROVADIA v53.0.0-LIVE — G-A1-03 Embedded GLSL Shaders & Procedural PBR Trim-Sheet Factory
 * Zero extra network waterfalls · <4.5 MB boot safe · WebGL2 verified.
 */

export const VERT_WORLD_UV = /* glsl */ `
varying vec3 vWorldPos;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

export const SHADER_01_SKY_HILLAIRE_FRAG = /* glsl */ `
varying vec3 vWorldPos;
uniform vec3 uSunDir;
uniform float uTime;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise2(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
void main() {
  vec3 dir = normalize(vWorldPos);
  float elev = clamp(dir.y, -0.35, 1.0);
  float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);

  vec3 zenithCol = vec3(0.18, 0.43, 0.69);
  vec3 midSkyCol = vec3(0.54, 0.77, 0.89);
  vec3 horizonGold = vec3(1.0, 0.86, 0.63);
  vec3 nadirLagoon = vec3(0.16, 0.56, 0.61);

  vec3 col = mix(horizonGold, midSkyCol, smoothstep(0.0, 0.28, elev));
  col = mix(col, zenithCol, smoothstep(0.22, 0.82, elev));
  if (elev < 0.0) {
    col = mix(horizonGold, nadirLagoon, smoothstep(0.0, -0.24, elev));
  }

  float mie = pow(sunAmt, 5.0) * 0.55 + pow(sunAmt, 48.0) * 0.80;
  col += vec3(1.0, 0.87, 0.60) * mie;

  vec2 uvCloud = dir.xz / (abs(dir.y) + 0.17) * 0.88 + vec2(uTime * 0.004, -uTime * 0.002);
  float cl = fbm(uvCloud);
  float cloudMask = smoothstep(0.45, 0.74, cl) * smoothstep(-0.08, 0.15, elev) * (1.0 - smoothstep(0.45, 0.88, elev));
  vec3 cloudShadow = vec3(0.67, 0.74, 0.83);
  vec3 cloudLit = mix(vec3(0.99, 0.94, 0.86), vec3(1.0, 0.88, 0.64), pow(sunAmt, 2.0));
  vec3 cloudCol = mix(cloudShadow, cloudLit, smoothstep(0.35, 0.78, cl + sunAmt * 0.25));
  col = mix(col, cloudCol, cloudMask * 0.86);

  gl_FragColor = vec4(col, 1.0);
}
`;

export const SHADER_02_LAGOON_AERIAL_FRAG = /* glsl */ `
varying vec3 vWorldPos;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uSunDir;

void main() {
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(1.0 - max(viewDir.y, 0.02), 3.0);
  float dist = length(cameraPosition - vWorldPos);

  vec2 p = vWorldPos.xz * 0.075;
  float w1 = sin(p.x * 2.7 + uTime * 1.15) * cos(p.y * 2.3 - uTime * 0.95);
  float w2 = sin((p.x + p.y) * 4.1 - uTime * 1.55);
  float caustic = smoothstep(0.32, 0.94, 0.5 + 0.35 * w1 + 0.25 * w2);

  vec3 deepTurquoise = vec3(0.05, 0.44, 0.53);
  vec3 shallowTeal = vec3(0.18, 0.79, 0.79);
  vec3 lagoon = mix(deepTurquoise, shallowTeal, 0.48 + 0.30 * sin(dist * 0.02) + 0.24 * caustic);

  vec3 skyReflect = mix(vec3(0.84, 0.89, 0.88), vec3(1.0, 0.88, 0.63), max(dot(reflect(-viewDir, vec3(0.0, 1.0, 0.0)), normalize(uSunDir)), 0.0));
  vec3 col = mix(lagoon, skyReflect, clamp(fresnel * 0.76, 0.0, 0.80));
  col += vec3(0.65, 0.98, 0.96) * caustic * 0.22;

  float edgeFade = 1.0 - smoothstep(200.0, 340.0, length(vWorldPos.xz));
  vec3 fogCol = vec3(0.82, 0.88, 0.89);
  col = mix(fogCol, col, edgeFade);

  gl_FragColor = vec4(col, clamp(0.88 + edgeFade * 0.12, 0.3, 0.98));
}
`;

export const SHADER_04_WATERFALL_GODRAY_FRAG = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorldPos;
uniform float uTime;
uniform float uMode;

void main() {
  if (uMode < 0.5) {
    float flow = fract(vUv.y * 2.5 + uTime * 0.85);
    float streak1 = sin(vUv.x * 26.0 + sin(vUv.y * 12.0 + uTime * 2.4));
    float streak2 = cos(vUv.x * 42.0 - uTime * 3.1 + vUv.y * 18.0);
    float foam = smoothstep(-0.2, 0.85, 0.55 + 0.28 * streak1 + 0.22 * streak2);
    float edgeMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float bottomMist = smoothstep(0.0, 0.24, vUv.y);
    vec3 waterCol = mix(vec3(0.42, 0.90, 0.92), vec3(0.96, 0.99, 1.0), foam * 0.84 + (1.0 - bottomMist) * 0.35);
    float alpha = clamp(edgeMask * (0.50 + 0.40 * foam + 0.08 * sin(flow * 6.2831)), 0.0, 0.92);
    gl_FragColor = vec4(waterCol, alpha);
  } else if (uMode < 1.5) {
    float radial = 1.0 - abs(vUv.x - 0.5) * 2.0;
    float vertical = smoothstep(0.0, 0.20, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
    float pulse = 0.82 + 0.18 * sin(uTime * 0.7 + vUv.x * 8.0);
    vec3 rayCol = vec3(1.0, 0.87, 0.56);
    float alpha = pow(max(radial, 0.0), 1.8) * vertical * 0.17 * pulse;
    gl_FragColor = vec4(rayCol, alpha);
  } else {
    float r = length(vUv - vec2(0.5)) * 2.0;
    float soft = pow(max(1.0 - r, 0.0), 1.85);
    float swirl = 0.85 + 0.15 * sin(vWorldPos.x * 0.09 + uTime * 0.4);
    vec3 mistCol = mix(vec3(0.87, 0.95, 0.96), vec3(1.0, 0.94, 0.84), 0.45);
    gl_FragColor = vec4(mistCol, soft * 0.50 * swirl);
  }
}
`;

export const SHADER_06_PORTAL_ATLAS_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uAtlasTex;
uniform vec2 uSlotOffset;
uniform vec2 uSlotScale;
uniform float uTime;
uniform float uHover;

void main() {
  vec2 centered = vUv - vec2(0.5);
  float dist = length(centered) * 2.0;
  float mask = smoothstep(1.0, 0.78, dist);
  if (mask <= 0.005) discard;

  vec2 portalUv = uSlotOffset + clamp(vUv, 0.02, 0.98) * uSlotScale;
  vec3 vid = texture2D(uAtlasTex, portalUv).rgb;

  float rim = smoothstep(0.66, 0.96, dist);
  vec3 aetherGold = vec3(1.0, 0.85, 0.44);
  vec3 aetherCyan = vec3(0.28, 0.96, 1.0);
  vec3 rimGlow = mix(aetherGold, aetherCyan, 0.5 + 0.5 * sin(uTime * 2.2 + dist * 6.0));
  vec3 finalCol = mix(vid * (1.06 + uHover * 0.25), rimGlow * 1.18, rim * 0.52);

  gl_FragColor = vec4(finalCol, mask * (0.95 + uHover * 0.05));
}
`;

export function buildCausewayRuneTextures(THREE) {
  const w = 512;
  const h = 512;
  const colCvs = document.createElement('canvas');
  colCvs.width = w; colCvs.height = h;
  const ctx = colCvs.getContext('2d');

  const emCvs = document.createElement('canvas');
  emCvs.width = w; emCvs.height = h;
  const ectx = emCvs.getContext('2d');

  // Warm cream-sandstone stone pavers
  ctx.fillStyle = '#c9b799';
  ctx.fillRect(0, 0, w, h);
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, w, h);

  // Subtle flagstone mottling
  for (let i = 0; i < 420; i += 1) {
    const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * w;
    const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * h;
    const r = 8 + (i % 18);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 162, 132, 0.22)' : 'rgba(228, 214, 186, 0.20)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold filigree mortar grid
  ctx.strokeStyle = '#d4aa54';
  ctx.lineWidth = 4;
  for (let gx = 0; gx <= w; gx += 128) {
    ctx.beginPath();
    ctx.moveTo(gx, 0); ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy <= h; gy += 128) {
    ctx.beginPath();
    ctx.moveTo(0, gy); ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Gold-framed glowing cyan diamond floor runes (matching concept artwork bridge)
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const cx = col * 128 + 64;
      const cy = row * 128 + 64;
      const rx = ((row + col) % 2 === 0) ? 28 : 16;
      const ry = ((row + col) % 2 === 0) ? 38 : 22;

      ctx.strokeStyle = '#e5be6a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry - 4);
      ctx.lineTo(cx + rx + 4, cy);
      ctx.lineTo(cx, cy + ry + 4);
      ctx.lineTo(cx - rx - 4, cy);
      ctx.closePath();
      ctx.stroke();

      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, ry);
      grad.addColorStop(0, '#c8ffff');
      grad.addColorStop(0.55, '#3ceeff');
      grad.addColorStop(1, '#1298b8');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry);
      ctx.lineTo(cx + rx, cy);
      ctx.lineTo(cx, cy + ry);
      ctx.lineTo(cx - rx, cy);
      ctx.closePath();
      ctx.fill();

      const egrad = ectx.createRadialGradient(cx, cy, 2, cx, cy, ry);
      egrad.addColorStop(0, '#ffffff');
      egrad.addColorStop(0.55, '#3cf3ff');
      egrad.addColorStop(1, '#085266');
      ectx.fillStyle = egrad;
      ectx.beginPath();
      ectx.moveTo(cx, cy - ry);
      ectx.lineTo(cx + rx, cy);
      ectx.lineTo(cx, cy + ry);
      ectx.lineTo(cx - rx, cy);
      ectx.closePath();
      ectx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colCvs);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 10);
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(emCvs);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.repeat.set(2, 10);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}
