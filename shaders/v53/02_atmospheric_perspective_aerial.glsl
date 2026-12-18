// PROVADIA v53.0.0 — G-A1-03 Shader 02: Turquoise Sky-Lagoon Caustics & Aerial Perspective
varying vec3 vWorldPos;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uSunDir;

void main() {
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  float fresnel = pow(1.0 - max(viewDir.y, 0.02), 3.2);
  float dist = length(cameraPosition - vWorldPos);

  vec2 p = vWorldPos.xz * 0.07;
  float w1 = sin(p.x * 2.7 + uTime * 1.15) * cos(p.y * 2.3 - uTime * 0.95);
  float w2 = sin((p.x + p.y) * 4.1 - uTime * 1.55);
  float caustic = smoothstep(0.35, 0.95, 0.5 + 0.35 * w1 + 0.25 * w2);

  vec3 deepTurquoise = vec3(0.06, 0.44, 0.52);
  vec3 shallowTeal = vec3(0.18, 0.78, 0.78);
  vec3 lagoon = mix(deepTurquoise, shallowTeal, 0.45 + 0.35 * sin(dist * 0.02) + 0.25 * caustic);

  vec3 skyReflect = mix(vec3(0.84, 0.88, 0.86), vec3(1.0, 0.87, 0.62), max(dot(reflect(-viewDir, vec3(0.0, 1.0, 0.0)), normalize(uSunDir)), 0.0));
  vec3 col = mix(lagoon, skyReflect, clamp(fresnel * 0.78, 0.0, 0.82));
  col += vec3(0.65, 0.98, 0.96) * caustic * 0.22;

  float edgeFade = 1.0 - smoothstep(190.0, 320.0, length(vWorldPos.xz));
  vec3 fogCol = vec3(0.82, 0.88, 0.88);
  col = mix(fogCol, col, edgeFade);

  gl_FragColor = vec4(col, clamp(0.86 + edgeFade * 0.14, 0.25, 0.98));
}
