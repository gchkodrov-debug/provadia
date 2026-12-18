// PROVADIA v53.0.0 — G-A1-03 Shader 01: Hillaire Rayleigh/Mie Golden-Hour Sky & Cumulus Horizon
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
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * noise2(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec3 dir = normalize(vWorldPos);
  float elev = clamp(dir.y, -0.35, 1.0);
  float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);

  vec3 zenithCol = vec3(0.20, 0.44, 0.68);
  vec3 midSkyCol = vec3(0.56, 0.78, 0.88);
  vec3 horizonGold = vec3(0.99, 0.85, 0.62);
  vec3 nadirLagoon = vec3(0.18, 0.58, 0.62);

  vec3 col = mix(horizonGold, midSkyCol, smoothstep(0.0, 0.28, elev));
  col = mix(col, zenithCol, smoothstep(0.22, 0.82, elev));
  if (elev < 0.0) {
    col = mix(horizonGold, nadirLagoon, smoothstep(0.0, -0.25, elev));
  }

  // Sun disk + Mie warm forward scatter
  float mie = pow(sunAmt, 6.0) * 0.55 + pow(sunAmt, 64.0) * 0.85;
  col += vec3(1.0, 0.86, 0.58) * mie;

  // Painterly golden-lit cumulus cloud strata
  vec2 uvCloud = dir.xz / (abs(dir.y) + 0.16) * 0.85 + vec2(uTime * 0.004, -uTime * 0.002);
  float cl = fbm(uvCloud);
  float cloudMask = smoothstep(0.46, 0.74, cl) * smoothstep(-0.08, 0.16, elev) * (1.0 - smoothstep(0.42, 0.85, elev));
  vec3 cloudShadow = vec3(0.68, 0.74, 0.82);
  vec3 cloudLit = mix(vec3(0.99, 0.94, 0.86), vec3(1.0, 0.88, 0.65), pow(sunAmt, 2.0));
  vec3 cloudCol = mix(cloudShadow, cloudLit, smoothstep(0.35, 0.78, cl + sunAmt * 0.25));
  col = mix(col, cloudCol, cloudMask * 0.86);

  gl_FragColor = vec4(col, 1.0);
}
