// PROVADIA v53.0.0 — G-A1-03 Shader 04: Volumetric Waterfall Plunge Mist & Golden God-Rays
varying vec2 vUv;
varying vec3 vWorldPos;
uniform float uTime;
uniform float uMode; // 0.0 = cascading waterfall, 1.0 = sunlit godray beam, 2.0 = cloud mist veil

void main() {
  if (uMode < 0.5) {
    float flow = fract(vUv.y * 2.5 + uTime * 0.85);
    float streak1 = sin(vUv.x * 26.0 + sin(vUv.y * 12.0 + uTime * 2.4));
    float streak2 = cos(vUv.x * 42.0 - uTime * 3.1 + vUv.y * 18.0);
    float foam = smoothstep(-0.2, 0.85, 0.55 + 0.28 * streak1 + 0.22 * streak2);
    float edgeMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float bottomMist = smoothstep(0.0, 0.24, vUv.y);
    vec3 waterCol = mix(vec3(0.45, 0.90, 0.92), vec3(0.95, 0.99, 1.0), foam * 0.82 + (1.0 - bottomMist) * 0.35);
    float alpha = clamp(edgeMask * (0.48 + 0.42 * foam + 0.1 * sin(flow * 6.2831)), 0.0, 0.92);
    gl_FragColor = vec4(waterCol, alpha);
  } else if (uMode < 1.5) {
    float radial = 1.0 - abs(vUv.x - 0.5) * 2.0;
    float vertical = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.08, vUv.y);
    float pulse = 0.82 + 0.18 * sin(uTime * 0.7 + vUv.x * 8.0);
    vec3 rayCol = vec3(1.0, 0.87, 0.56);
    float alpha = pow(max(radial, 0.0), 1.8) * vertical * 0.16 * pulse;
    gl_FragColor = vec4(rayCol, alpha);
  } else {
    float r = length(vUv - vec2(0.5)) * 2.0;
    float soft = pow(max(1.0 - r, 0.0), 1.9);
    float swirl = 0.85 + 0.15 * sin(vWorldPos.x * 0.09 + uTime * 0.4);
    vec3 mistCol = mix(vec3(0.86, 0.94, 0.96), vec3(1.0, 0.94, 0.84), 0.45);
    gl_FragColor = vec4(mistCol, soft * 0.48 * swirl);
  }
}
