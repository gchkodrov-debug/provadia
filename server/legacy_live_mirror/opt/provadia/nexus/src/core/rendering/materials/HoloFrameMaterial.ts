/**
 * NEXUS — Holographic Frame Material
 *
 * The card's "energy" layer: animated border, corner brackets, scanline sweep,
 * rim glow and the selection pulse. Drawn as a single additive quad sitting
 * just in front of the glass slab, entirely from signed distance fields — so it
 * stays perfectly crisp at any distance and costs one draw call per card.
 *
 * All state animation is driven by uniforms, never by geometry swaps: the
 * component simply springs `uState`, `uGlow`, `uPulse` and the shader resolves
 * the look. That keeps six card states from becoming six render paths.
 */

import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend, type ThreeElement } from '@react-three/fiber';

import { NOISE_CHUNK, SHAPING_CHUNK } from '../shaders/common';

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec2  uSize;        // half-extents in local units
  uniform float uRadius;      // corner radius
  uniform vec3  uColor;       // module accent
  uniform vec3  uColorHot;    // highlight colour
  uniform vec3  uColorWarn;   // warning colour (orange) — used only when uWarn > 0
  uniform vec3  uColorGold;   // centre-of-ring colour — used only when uFocus > 0
  uniform float uGlow;        // 0..1 overall energy (springs with card state)
  uniform float uHover;       // 0..1
  uniform float uSelect;      // 0..1
  uniform float uExpand;      // 0..1
  uniform float uDrag;        // 0..1
  uniform float uPulse;       // 0..1 one-shot ring, decays after selection
  uniform float uWarn;        // 0..1
  uniform float uFocus;       // 0..1 — how centred this card is in the ring
  uniform float uFreeze;
  uniform float uOpacity;
  uniform float uSeed;
  uniform float uRipple;      // 0..1 decaying ripple, Phase 4
  uniform vec2  uRippleOrigin;// where the cursor touched, in card space
  uniform float uMorph;       // world transition, 0..1
  uniform float uScan;        // cinematic sweep position down the face, 0..1
  uniform float uDissolve;    // embodiment: 0 intact .. 1 gone

  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  ${NOISE_CHUNK}
  ${SHAPING_CHUNK}

  // Perimeter parameterisation 0..1 clockwise from top-left, used to run a
  // light around the border.
  float perimeterCoord(vec2 p, vec2 b) {
    vec2 n = p / b;                       // -1..1
    float ax = abs(n.x), ay = abs(n.y);
    if (ay > ax) {
      // top or bottom edge
      return n.y > 0.0 ? (n.x * 0.125 + 0.125) : (0.625 - n.x * 0.125);
    }
    // right or left edge
    return n.x > 0.0 ? (0.375 - n.y * 0.125) : (0.875 + n.y * 0.125);
  }

  void main() {
    float t = uTime * mix(1.0, 0.12, uFreeze);

    // Local position in card units, centred.
    vec2 p = (vUv - 0.5) * uSize * 2.0;
    float d = sdRoundedBox(p, uSize, uRadius);

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // Orange is a warning, not a theme. Even a warned card stays in the blue
    // family — the alert reads through the corner brackets and the telemetry
    // value on the face, never by repainting the whole frame.
    vec3 accent = mix(uColor, uColorWarn, uWarn * 0.14);
    vec3 hot = mix(uColorHot, uColorWarn, uWarn * 0.3);

    /* ---------------- Centre-of-ring gold ----------------
       The card you are looking at turns gold. Unlike the warning blend above
       this one is allowed to take the frame most of the way over, because it
       is the primary "you are here" signal in a ring of ten identical shapes.

       A WARNED CARD NEVER GOES GOLD. The two hues are only 18° apart, and
       under bloom a blend of them is indistinguishable from either. More
       importantly, decoration must never mask an alert — so when both apply
       the warning wins outright rather than averaging. uWarn gates the whole
       term rather than being mixed against it. */
    float goldAmount = uFocus * (1.0 - step(0.001, uWarn));
    accent = mix(accent, uColorGold, goldAmount * 0.9);
    hot = mix(hot, uColorGold, goldAmount * 0.55);

    /* Gold has to be drawn DIMMER than blue to read as gold at all.
       The border multiplier reaches ~1.4x at full glow. Blue survives that
       because its brightest channel is already the one being pushed; gold is
       (1.0, 0.82, 0.4), so 1.4x clips red and green to white and leaves only
       the blue channel below 1.0 — the hue collapses to pale yellow-white and
       then bloom finishes the job. Scaling the lit terms back keeps all three
       channels in gamut so the colour survives. The lost luminance is returned
       through the outer bloom seed below, which blooms rather than clips.

       0.12 is deliberately mild. At the focused card's normal glow (~0.42) the
       border multiplier is 0.91, so gold sits at (0.91, 0.75, 0.36) — already
       in gamut, and heavy-handed correction here just made the centre card
       dimmer than its neighbours, which is the opposite of the intent. This is
       headroom for the peaks (wake, cinematic), not a blanket dimming. */
    float goldGain = 1.0 - goldAmount * 0.12;

    /* ---------------- Border line ---------------- */
    // A thin bright rule exactly on the boundary.
    float lineWidth = mix(0.006, 0.011, uGlow);
    float border = 1.0 - smoothstep(0.0, lineWidth, abs(d));
    col += accent * border * (0.55 + 0.85 * uGlow) * goldGain;
    alpha += border * (0.5 + 0.5 * uGlow);

    /* ---------------- Inner falloff glow ---------------- */
    // Light bleeding inward from the frame — gives the card presence.
    float inner = smoothstep(0.2, 0.0, -d) * step(d, 0.0);
    col += accent * inner * 0.13 * (0.4 + uGlow) * goldGain;
    alpha += inner * 0.11 * (0.35 + uGlow);

    /* ---------------- Outer bloom seed ---------------- */
    float outer = smoothstep(0.22, 0.0, d) * step(0.0, d);
    // Gold gets MORE outer bloom, not less: this is the term that carries the
    // centre card's extra presence without clipping the border's hue.
    col += accent * outer * (0.5 + goldAmount * 0.55) * uGlow;
    alpha += outer * (0.3 + goldAmount * 0.22) * uGlow;

    /* ---------------- Travelling border light ---------------- */
    // A comet running the perimeter. Speeds up with energy — the card feels
    // more "awake" the more attention it has.
    if (abs(d) < 0.05) {
      float pc = perimeterCoord(p, uSize);
      float speed = 0.055 + 0.16 * uGlow + 0.34 * uDrag;
      float head = fract(t * speed + uSeed);

      float delta = abs(fract(pc - head + 0.5) - 0.5);
      float comet = exp(-delta * 46.0) * (0.35 + 1.5 * uGlow);
      // A second, opposed comet appears only on selection.
      float head2 = fract(-t * speed * 1.35 + uSeed + 0.5);
      float delta2 = abs(fract(pc - head2 + 0.5) - 0.5);
      comet += exp(-delta2 * 60.0) * uSelect * 1.2;

      float onLine = 1.0 - smoothstep(0.0, 0.016, abs(d));
      col += hot * comet * onLine;
      alpha += comet * onLine * 0.9;
    }

    /* ---------------- Corner brackets ---------------- */
    // Industrial registration marks. Always present, brighter with focus.
    {
      vec2 ap = abs(p);
      vec2 corner = uSize - vec2(0.055);
      float armLen = mix(0.16, 0.28, uHover + uSelect);
      float thickness = 0.012;

      float hx = step(corner.x - armLen, ap.x) * step(ap.x, corner.x + 0.02);
      float hy = 1.0 - smoothstep(0.0, thickness, abs(ap.y - corner.y));
      float vx = 1.0 - smoothstep(0.0, thickness, abs(ap.x - corner.x));
      float vy = step(corner.y - armLen, ap.y) * step(ap.y, corner.y + 0.02);

      float bracket = saturate1(hx * hy + vx * vy);
      col += hot * bracket * (0.5 + 1.1 * uGlow) * goldGain;
      alpha += bracket * (0.45 + 0.55 * uGlow);
    }

    /* ---------------- Scanline sweep ----------------
       Both the sweep and the raster are now confined to the outer margin.

       They used to run across the full face, which meant a high-frequency
       stripe pattern sat directly on top of the typography. Against a 640px
       texture that produced interference the eye reads as blur — the type was
       never actually out of focus, it was being modulated. Keeping the CRT tell
       at the edges preserves the hologram character and leaves the content
       area completely clean. */
    if (d < 0.0) {
      // 1 at the boundary, falling to 0 a short way inside the card.
      float margin = 1.0 - smoothstep(0.0, 0.16, -d);

      float sweepY = fract(t * 0.09 + uSeed * 0.7) * 2.0 - 1.0;
      float sweep = exp(-abs(p.y / uSize.y - sweepY) * 9.0);
      col += accent * sweep * 0.07 * (uHover + uSelect + uExpand) * margin;
      alpha += sweep * 0.05 * (uHover + uSelect + uExpand) * margin;

      // Fine horizontal raster — the CRT tell that sells "hologram".
      float raster = 0.5 + 0.5 * sin(vUv.y * 460.0 - t * 1.1);
      float rasterAmount = 0.05 * (0.4 + uGlow) * margin;
      col += accent * raster * rasterAmount;
      alpha += raster * rasterAmount * 0.6;
    }

    /* ---------------- Energy pulse (selection) ---------------- */
    // An expanding ring emitted from the card boundary on select.
    if (uPulse > 0.001) {
      float radius = (1.0 - uPulse) * 0.9;
      float ring = exp(-abs(d - radius) * 22.0);
      // Fades as it expands so it dissipates rather than stops.
      col += hot * ring * uPulse * 2.4;
      alpha += ring * uPulse * 1.1;
    }

    /* ---------------- Ripple (Phase 4) ----------------
       "Cards ripple." A real wavefront propagating from the point of contact,
       not a scale pop. Concentric rings expand from where the cursor touched,
       refracting the frame's own colour as they cross it. */
    if (uRipple > 0.001) {
      float rd = distance(p, uRippleOrigin);
      float front = uRipple * 2.4;

      // A short train of rings, tightest at the leading edge.
      float ring = exp(-abs(rd - front) * 7.0);
      float trail = exp(-abs(rd - front * 0.72) * 11.0) * 0.5;

      // Ripples decay as they travel and as the impulse ages.
      float energy = uRipple * uRipple * smoothstep(0.0, 0.12, uRipple);

      col += hot * (ring + trail) * energy * 1.8;
      alpha += (ring + trail) * energy * 0.9;
    }

    /* ---------------- World transition shimmer ----------------
       As the room morphs, a band of light crosses every card. The cards are
       part of the room, so they must participate in its change. */
    if (uMorph > 0.001) {
      float band = exp(-abs(p.y / uSize.y - (uMorph * 2.4 - 1.2)) * 3.4);
      col += hot * band * uMorph * 0.9;
      alpha += band * uMorph * 0.55;
    }

    /* ---------------- Cinematic scan ----------------
       A hard-edged line travels down the face while the assistant presents
       this card, with a soft trail behind it.

       Deliberately sharper and faster than the world-morph band above: that
       one is atmospheric and belongs to the room, this one is a machine
       reading the card out. The asymmetric falloff — tight ahead of the line,
       long behind it — is what gives it direction; a symmetric glow would just
       look like a moving blob. */
    if (uScan > 0.001) {
      float head = p.y / uSize.y;
      // Travel from top (+1) to bottom (-1).
      float pos = 1.0 - uScan * 2.0;
      float delta = head - pos;
      float line = exp(-abs(delta) * 46.0);
      float trail = delta > 0.0 ? exp(-delta * 5.5) * 0.32 : 0.0;
      // Fades in and out so it never pops at the ends of its travel.
      float envelope = sin(uScan * 3.14159);
      col += hot * (line + trail) * envelope * 1.35;
      alpha += (line * 0.85 + trail * 0.4) * envelope;
    }

    /* ---------------- Rim fresnel ---------------- */
    float rim = fresnel(normalize(vViewDir), normalize(vNormalW), 3.0);
    col += accent * rim * 0.14 * (0.3 + uGlow);
    alpha += rim * 0.1 * (0.3 + uGlow);

    /* ---------------- Drag energy ---------------- */
    // Held cards crackle: high-frequency noise on the frame only.
    if (uDrag > 0.001 && abs(d) < 0.06) {
      float crackle = noise3(vec3(p * 18.0, t * 6.0));
      col += hot * crackle * uDrag * 0.55;
      alpha += crackle * uDrag * 0.4;
    }

    /* ---------------- Disintegration (Phase 7) ----------------
       The frame breaks apart along a noise field biased so the corners go
       first and the centre last, with a hot rim where the material is
       currently becoming light. The face uses the same bias, and the
       particles leave on the same curve, so the three read as one event. */
    if (uDissolve > 0.001) {
      float centrality = 1.0 - clamp(length(p / uSize), 0.0, 1.0);
      float n = noise3(vec3(p * 2.2, uSeed * 9.0)) * 0.6
              + noise3(vec3(p * 9.0, uSeed)) * 0.25
              + centrality * 0.15;
      float edge = uDissolve * 1.12 - 0.06;
      float keep = step(edge, n);
      float frontRim = (1.0 - smoothstep(0.0, 0.08, n - edge)) * keep;
      col = col * keep + accent * frontRim * 0.9 * (border + inner + 0.3);
      alpha = alpha * keep + frontRim * 0.9 * (border + inner + 0.25);
    }

    // Kill everything well outside the card so the quad has no visible bounds.
    float bounds = 1.0 - smoothstep(0.0, 0.34, d);
    alpha *= bounds;
    col *= bounds;

    alpha = saturate1(alpha) * uOpacity;
    if (alpha < 0.002) discard;

    gl_FragColor = vec4(col, alpha);

    #include <colorspace_fragment>
  }
`;

export const HoloFrameMaterialImpl = shaderMaterial(
  {
    uTime: 0,
    uSize: new THREE.Vector2(1, 1.36),
    uRadius: 0.14,
    uColor: new THREE.Color('#5aa9ff'),
    uColorHot: new THREE.Color('#fdf6ef'),
    uColorWarn: new THREE.Color('#ff8b3d'),
    uColorGold: new THREE.Color('#ffd166'),
    uGlow: 0.3,
    uHover: 0,
    uSelect: 0,
    uExpand: 0,
    uDrag: 0,
    uPulse: 0,
    uWarn: 0,
    uFocus: 0,
    uFreeze: 0,
    uOpacity: 1,
    uSeed: 0,
    uRipple: 0,
    uScan: 0,
    uRippleOrigin: new THREE.Vector2(0, 0),
    uMorph: 0,
    uDissolve: 0,
  },
  vertex,
  fragment,
  (material) => {
    if (!material) return;
    material.transparent = true;
    material.depthWrite = false;
    material.blending = THREE.AdditiveBlending;
    material.side = THREE.DoubleSide;
    material.toneMapped = false;
  },
);

extend({ HoloFrameMaterialImpl });

export type HoloFrameMaterialType = THREE.ShaderMaterial & {
  uTime: number;
  uGlow: number;
  uHover: number;
  uSelect: number;
  uExpand: number;
  uDrag: number;
  uPulse: number;
  uWarn: number;
  uFocus: number;
  uFreeze: number;
  uOpacity: number;
  uRipple: number;
  uScan: number;
  uRippleOrigin: THREE.Vector2;
  uMorph: number;
  uDissolve: number;
};

declare module '@react-three/fiber' {
  interface ThreeElements {
    holoFrameMaterialImpl: ThreeElement<typeof HoloFrameMaterialImpl>;
  }
}
