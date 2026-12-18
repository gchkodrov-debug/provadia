// PROVADIA v53.0.0 — G-A1-03 Shader 06: Runic Mandala Portal Video Sprite-Atlas & Aether Glow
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

  float rim = smoothstep(0.68, 0.96, dist);
  vec3 aetherGold = vec3(1.0, 0.84, 0.42);
  vec3 aetherCyan = vec3(0.28, 0.96, 1.0);
  vec3 rimGlow = mix(aetherGold, aetherCyan, 0.5 + 0.5 * sin(uTime * 2.2 + dist * 6.0));
  vec3 finalCol = mix(vid * (1.0 + uHover * 0.25), rimGlow * 1.15, rim * 0.55);

  gl_FragColor = vec4(finalCol, mask * (0.94 + uHover * 0.06));
}
