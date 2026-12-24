'use client';

/**
 * NEXUS — The Ground (Phase 4)
 *
 * Six floors in one shader, crossfaded rather than swapped.
 *
 *   VOID    a soft radial pool — the studio's seamless nothing
 *   GRID    the measurement lattice from Phase 1
 *   WATER   animated swell with specular glints
 *   PLATES  industrial panel seams with worn edges
 *   RINGS   concentric observatory rings
 *   MARKET  a scrolling market lattice with live candle columns
 *
 * Every style is a function of world position and time, evaluated in the same
 * pass and mixed by `uBlend`. Mounting a different mesh per world would mean a
 * hard cut at the swap; this way the floor genuinely *becomes* the other floor —
 * grid lines dissolve into swell, seams fade up through rings.
 *
 * The cost is that all six styles are evaluated during a morph. They are cheap
 * analytic functions and the blend only runs for ~2.6 seconds, so this is a good
 * trade for a transition that never breaks.
 *
 * Phase 7 adds two terms: a gravity well that bends the lattice toward the
 * energy core as the interface collapses, and a circular field at the
 * figure's feet once it stands.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import { CORE_POSITION, FIGURE } from '@/core/embodiment/humanoid';
import { live } from '@/stores/liveState';
import { spatial } from '@/config/design-tokens';

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3  uGridColor;
  uniform vec3  uGlowColor;
  uniform float uFade;
  uniform float uFreeze;
  uniform float uOpacity;
  uniform float uSpeed;
  uniform float uPulseRadius;
  uniform float uPulseStrength;
  uniform float uStyleA;
  uniform float uStyleB;
  uniform float uBlend;
  uniform float uTransition;
  uniform float uMarketTrend;   // -1..1, real portfolio day change
  uniform float uWaveHeight;    // real wind speed drives the swell
  uniform vec2  uCore;          // embodiment: core / figure position on the floor
  uniform float uWarp;          // embodiment: gravity well strength
  uniform float uHalo;          // embodiment: field at the figure's feet
  uniform float uHaloPulse;     // embodiment: breath + voice

  varying vec2 vUv;
  varying vec3 vWorldPos;

  /* Analytically anti-aliased line. Screen-space derivatives keep it exactly
     one pixel wide at any distance — no shimmering, no moiré. */
  float gridLine(vec2 coord, float width) {
    vec2 g = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
    return 1.0 - min(min(g.x, g.y) * width, 1.0);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  /* ---------------- Styles ---------------- */

  // 0 — VOID: a soft pool of light, almost nothing.
  float styleVoid(vec2 p, float d, float t) {
    return exp(-d * 0.13) * 0.25 + (1.0 - smoothstep(0.0, 0.02, abs(sin(d * 0.12 - t * 0.2)))) * 0.03;
  }

  // 1 — GRID: fine measurement lattice plus heavier major divisions.
  float styleGrid(vec2 p, float d, float t) {
    float fine = gridLine(p, 1.0) * 0.28;
    float major = gridLine(p * 0.2, 1.6) * 0.6;
    float rings = 1.0 - smoothstep(0.0, 0.035, abs(fract(d * 0.25) - 0.5) * 2.0 - 0.94);
    return max(fine, major) + rings * 0.35;
  }

  // 2 — WATER: crossed swells plus a high-frequency chop, with glints.
  float styleWater(vec2 p, float d, float t) {
    float swell =
        sin(p.x * 0.28 + t * 0.9) * 0.5
      + sin(p.y * 0.21 - t * 0.7) * 0.4
      + sin((p.x + p.y) * 0.14 + t * 0.45) * 0.5;
    swell *= uWaveHeight;

    // Wave crests catch the light; troughs stay dark.
    float crest = smoothstep(0.35, 0.95, swell);
    float chop = sin(p.x * 2.7 + t * 3.1) * sin(p.y * 2.3 - t * 2.4);
    float glint = smoothstep(0.86, 1.0, crest + chop * 0.12) * 1.4;

    // Foam lines along the steepest gradients.
    float foam = smoothstep(0.55, 0.75, swell) * (1.0 - smoothstep(0.75, 0.9, swell));

    return crest * 0.32 + glint + foam * 0.3;
  }

  // 3 — PLATES: industrial deck panels with recessed seams and wear.
  float stylePlates(vec2 p, float d, float t) {
    vec2 cell = floor(p / 4.0);
    float seam = gridLine(p / 4.0, 2.2) * 0.85;

    // Per-panel brightness variation — a deck is never uniform.
    float wear = hash21(cell) * 0.16;

    // Bolt heads at panel corners.
    vec2 local = abs(fract(p / 4.0) - 0.5);
    float bolt = 1.0 - smoothstep(0.02, 0.045, length(local - 0.44));

    // A slow inspection sweep crossing the deck.
    float sweep = exp(-abs(p.x - sin(t * 0.2) * 30.0) * 0.09) * 0.18;

    return seam + wear + bolt * 0.6 + sweep;
  }

  // 4 — RINGS: concentric observatory rings with radial spokes.
  float styleRings(vec2 p, float d, float t) {
    float ring = 1.0 - smoothstep(0.0, 0.04, abs(fract(d * 0.16 - t * 0.03) - 0.5) * 2.0 - 0.9);
    float a = atan(p.y, p.x);
    float spoke = 1.0 - smoothstep(0.0, 0.02, abs(fract(a / 0.7854 + 0.5) - 0.5));
    float fineRing = 1.0 - smoothstep(0.0, 0.02, abs(fract(d * 0.8) - 0.5) * 2.0 - 0.97);
    return ring * 0.75 + spoke * 0.22 * smoothstep(40.0, 6.0, d) + fineRing * 0.14;
  }

  // 5 — MARKET: a scrolling lattice with candle columns, tinted by the real
  // portfolio trend. Green-shifted when up, warm when down.
  float styleMarket(vec2 p, float d, float t, out vec3 tint) {
    vec2 scroll = vec2(p.x, p.y + t * 2.2);
    float lattice = gridLine(scroll * 0.5, 1.3) * 0.3;

    // Candle columns: one per lattice column, height from a stable hash.
    float col = floor(p.x / 2.0);
    float h = hash21(vec2(col, floor(scroll.y / 14.0)));
    float within = fract(scroll.y / 14.0);
    float body = step(within, 0.15 + h * 0.6) * step(0.02, within);
    float colMask = 1.0 - smoothstep(0.35, 0.75, abs(fract(p.x / 2.0) - 0.5) * 2.0);

    float up = step(0.5, h);
    // Rising columns lean cyan, falling lean amber — orange stays a signal.
    tint = mix(vec3(1.0, 0.62, 0.32), vec3(0.35, 0.85, 1.0), up);

    float ticker = exp(-abs(fract(scroll.y * 0.05) - 0.5) * 22.0) * 0.25;

    return lattice + body * colMask * 0.55 + ticker;
  }

  float evalStyle(float id, vec2 p, float d, float t, out vec3 tint) {
    tint = vec3(1.0);
    if (id < 0.5)      return styleVoid(p, d, t);
    else if (id < 1.5) return styleGrid(p, d, t);
    else if (id < 2.5) return styleWater(p, d, t);
    else if (id < 3.5) return stylePlates(p, d, t);
    else if (id < 4.5) return styleRings(p, d, t);
    else               return styleMarket(p, d, t, tint);
  }

  void main() {
    float t = uTime * uSpeed * mix(1.0, 0.08, uFreeze);

    vec2 p = vWorldPos.xz;

    /* ---- Gravity well ----
       As the interface collapses, the lattice itself bends toward the core.
       Applied to the coordinate the styles are evaluated in, so grid lines
       genuinely curve rather than a distortion being painted on top. */
    vec2 toCore = uCore - p;
    float dc = length(toCore);
    if (uWarp > 0.001) {
      p += toCore * uWarp * 0.35 * exp(-dc * 0.06);
    }

    float d = length(p);

    // Radial dissolve — the floor never reaches a visible edge.
    float fade = 1.0 - smoothstep(uFade * 0.18, uFade, d);
    if (fade <= 0.001) discard;

    vec3 tintA, tintB;
    float a = evalStyle(uStyleA, p, d, t, tintA);
    float b = evalStyle(uStyleB, p, d, t, tintB);

    float value = mix(a, b, uBlend);
    vec3 tint = mix(tintA, tintB, uBlend);

    // A wave travelling outward keeps the floor alive.
    float wave = exp(-abs(d - mod(t * 1.6, 34.0)) * 0.55) * 0.16;

    // One-shot pulse on gesture confirmation.
    float pulse = exp(-abs(d - uPulseRadius) * 1.8) * uPulseStrength;

    // Transition shockwave — a bright ring sweeping out as worlds cross over.
    float shock = exp(-abs(d - uTransition * 46.0) * 0.9) * uTransition * 1.6;

    vec3 color = uGridColor * value * tint;
    color += uGlowColor * (wave + pulse + shock);
    color += uGlowColor * exp(-d * 0.55) * 0.09;

    float alpha = (value * 0.55 + wave + pulse * 0.8 + shock) * fade;

    /* ---- The field at the figure's feet ----
       A tight ring that breathes with the body, a soft pool under it, and
       slow waves propagating outward — the floor knows something is standing
       on it. */
    if (uHalo > 0.001) {
      float ringR = 0.95 + uHaloPulse * 0.1;
      float halo = exp(-abs(dc - ringR) * 9.0) * 1.3 + exp(-dc * 1.6) * 0.35;
      float waves = exp(-abs(dc - mod(t * 0.9, 6.0)) * 2.2) * 0.22 * smoothstep(6.0, 0.6, dc);
      float field = (halo + waves) * uHalo;
      color += uGlowColor * field;
      alpha += field;
    }

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0) * uOpacity);

    #include <colorspace_fragment>
  }
`;

export function GroundPlane() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const pulseRef = useRef({ radius: 0, strength: 0 });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGridColor: { value: new THREE.Color('#2e6db8') },
      uGlowColor: { value: new THREE.Color('#7cc0ff') },
      uFade: { value: 42 },
      uFreeze: { value: 0 },
      uOpacity: { value: 1 },
      uSpeed: { value: 1 },
      uPulseRadius: { value: 0 },
      uPulseStrength: { value: 0 },
      uStyleA: { value: 1 },
      uStyleB: { value: 1 },
      uBlend: { value: 0 },
      uTransition: { value: 0 },
      uMarketTrend: { value: 0 },
      uWaveHeight: { value: 1 },
      uCore: { value: new THREE.Vector2(CORE_POSITION[0], FIGURE.z) },
      uWarp: { value: 0 },
      uHalo: { value: 0 },
      uHaloPulse: { value: 0 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    const u = mat.uniforms;
    const env = live.env;

    u.uTime.value = state.clock.elapsedTime;
    u.uFreeze.value = THREE.MathUtils.damp(u.uFreeze.value, live.freezeAmount, 4, delta);

    /* ---- World parameters ---- */
    u.uStyleA.value = env.groundStyleA;
    u.uStyleB.value = env.groundStyleB;
    u.uBlend.value = env.groundBlend;
    u.uOpacity.value = env.groundOpacity;
    u.uFade.value = env.groundFade;
    u.uSpeed.value = env.groundSpeed;
    u.uTransition.value = env.transition;
    (u.uGridColor.value as THREE.Color).setRGB(
      env.groundColor.r,
      env.groundColor.g,
      env.groundColor.b,
    );
    (u.uGlowColor.value as THREE.Color).setRGB(env.groundGlow.r, env.groundGlow.g, env.groundGlow.b);

    // Real wind drives the swell height, so the ocean floor is as rough as the
    // weather actually is.
    u.uWaveHeight.value = THREE.MathUtils.damp(
      u.uWaveHeight.value,
      0.6 + live.weather.precip * 0.9,
      1,
      delta,
    );

    /* ---- Embodiment ---- */
    const emb = live.embodiment;
    u.uWarp.value = THREE.MathUtils.damp(u.uWarp.value, emb.collapse * (1 - emb.presence * 0.85), 3, delta);
    u.uHalo.value = THREE.MathUtils.damp(u.uHalo.value, emb.presence, 2.5, delta);
    u.uHaloPulse.value = emb.pose.breath * 0.5 + 0.5 + live.assistant.level * 0.8;

    /* ---- Gesture pulse ---- */
    const p = pulseRef.current;
    if (live.pulse.strength > 0.01 && p.strength < 0.05) {
      p.strength = live.pulse.strength;
      p.radius = 0;
    }
    if (p.strength > 0.001) {
      p.radius += delta * 16;
      p.strength *= Math.exp(-delta * 1.9);
      if (p.radius > 40) p.strength = 0;
    }
    u.uPulseRadius.value = p.radius;
    u.uPulseStrength.value = p.strength * 0.5;
  });

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, spatial.floorY, 0]}
      renderOrder={0}
      frustumCulled={false}
    >
      <planeGeometry args={[160, 160, 1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
