'use client';

/**
 * NEXUS — Weather-driven Environment
 *
 * "Environment changes. Rain. Clouds. Fog. Sun."
 *
 * The room responds to the real conditions at your actual coordinates. This is
 * the module that most justifies the whole spatial premise: the weather is not
 * a card you read, it is the air you are standing in.
 *
 * Everything is driven by one eased `condition` vector so transitions between
 * states are continuous — walking from overcast into rain is a crossfade, not a
 * cut. Precipitation is a single GPU-advected particle system whose count is
 * budgeted by the quality tier; nothing here allocates per frame.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import type { QualityProfile } from '@/config/quality';
import type { WeatherData } from '@/core/data/types';
import { damp } from '@/core/animation/Spring';
import { live } from '@/stores/liveState';
import { useDataStore } from '@/stores/useDataStore';

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uFall;        // 0 = drifting snow, 1 = driving rain
  uniform float uWind;
  uniform float uPixelRatio;
  uniform vec3  uBounds;
  uniform float uAmount;      // 0..1 how many particles are active

  attribute float aSeed;
  attribute float aSpeed;

  varying float vAlpha;
  varying float vStreak;

  void main() {
    // Cull by seed rather than by rebuilding the buffer: intensity becomes a
    // uniform, so drizzle and downpour share one allocation.
    if (aSeed > uAmount) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      vAlpha = 0.0;
      return;
    }

    vec3 pos = position;

    // Fall speed scales with the rain/snow blend — snow floats, rain drives.
    float speed = mix(1.4, 11.0, uFall) * aSpeed;
    pos.y -= mod(uTime * speed + aSeed * 231.0, uBounds.y * 2.0);

    // Snow wanders sideways; rain barely does.
    float wander = mix(1.0, 0.08, uFall);
    pos.x += sin(uTime * 0.6 + aSeed * 40.0) * wander * 1.4 + uWind * (uBounds.y - pos.y) * 0.05;
    pos.z += cos(uTime * 0.45 + aSeed * 27.0) * wander;

    pos = mod(pos + uBounds, uBounds * 2.0) - uBounds;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float dist = -mv.z;
    gl_PointSize = mix(2.4, 1.5, uFall) * uPixelRatio * (14.0 / max(dist, 0.8));

    // Fade the nearest particles: a drop crossing the lens reads as a smear.
    vAlpha = smoothstep(1.0, 5.0, dist) * (1.0 - smoothstep(uBounds.z * 0.7, uBounds.z * 1.6, dist));
    vStreak = uFall;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  varying float vStreak;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    // Rain is vertically stretched, snow is round. One sprite, blended.
    uv.y *= mix(1.0, 0.32, vStreak);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = pow(1.0 - d * 2.0, 1.6);
    gl_FragColor = vec4(uColor * (0.6 + core), core * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

interface WeatherEffectsProps {
  profile: QualityProfile;
}

/** Target scene parameters for each condition. */
const CONDITIONS = {
  clear: { precip: 0, fall: 1, fog: 0.4, light: 1.35, warmth: 0.55, haze: 0.5 },
  cloud: { precip: 0, fall: 1, fog: 0.85, light: 0.72, warmth: 0.15, haze: 1.0 },
  fog: { precip: 0, fall: 1, fog: 1.7, light: 0.5, warmth: 0.05, haze: 1.5 },
  rain: { precip: 0.75, fall: 1, fog: 1.15, light: 0.55, warmth: 0.0, haze: 1.2 },
  storm: { precip: 1.0, fall: 1, fog: 1.3, light: 0.42, warmth: 0.0, haze: 1.35 },
  snow: { precip: 0.55, fall: 0, fog: 1.0, light: 0.9, warmth: 0.25, haze: 1.1 },
} as const;

export function WeatherEffects({ profile }: WeatherEffectsProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const sunRef = useRef<THREE.PointLight>(null);
  const flashRef = useRef<THREE.PointLight>(null);

  const eased = useRef({ precip: 0, fall: 1, fog: 0.85, light: 0.72, warmth: 0.15, haze: 1 });
  const nextStrike = useRef(0);
  const bounds = useMemo(() => new THREE.Vector3(24, 15, 24), []);

  const count = useMemo(() => {
    switch (profile.tier) {
      case 'ultra':
        return 6000;
      case 'high':
        return 4000;
      case 'balanced':
        return 2000;
      default:
        return 800;
    }
  }, [profile.tier]);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(Math.random()) * bounds.x;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = (Math.random() * 2 - 1) * bounds.y;
      positions[i * 3 + 2] = Math.sin(theta) * r;
      seeds[i] = Math.random();
      speeds[i] = 0.7 + Math.random() * 0.7;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), bounds.x * 2);
    return geo;
  }, [count, bounds]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFall: { value: 1 },
      uWind: { value: 0 },
      uPixelRatio: { value: 1 },
      uBounds: { value: bounds },
      uAmount: { value: 0 },
      uColor: { value: new THREE.Color('#bcd9f5') },
      uOpacity: { value: 0.55 },
    }),
    [bounds],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const envelope = useDataStore.getState().get('weather');
    const weather = envelope.status === 'ready' ? (envelope.data as WeatherData) : null;

    const target = CONDITIONS[weather?.kind ?? 'cloud'];
    const e = eased.current;

    // Slow easing on purpose: weather changing visibly fast would read as a bug.
    e.precip = damp(e.precip, target.precip, 0.5, dt);
    e.fall = damp(e.fall, target.fall, 0.6, dt);
    e.fog = damp(e.fog, target.fog, 0.5, dt);
    e.light = damp(e.light, target.light, 0.5, dt);
    e.warmth = damp(e.warmth, target.warmth, 0.5, dt);
    e.haze = damp(e.haze, target.haze, 0.5, dt);

    /* ---- Precipitation ---- */
    const mat = materialRef.current;
    if (mat) {
      mat.uniforms.uTime.value = state.clock.elapsedTime * (1 - live.freezeAmount * 0.95);
      mat.uniforms.uFall.value = e.fall;
      mat.uniforms.uAmount.value = e.precip;
      mat.uniforms.uPixelRatio.value = Math.min(state.viewport.dpr ?? 1, 2);
      mat.uniforms.uWind.value = weather ? Math.min(1, weather.windSpeed / 60) : 0;
      mat.uniforms.uColor.value.set(e.fall > 0.5 ? '#a9cdf0' : '#e4f1ff');
    }
    if (pointsRef.current) pointsRef.current.visible = e.precip > 0.01;

    /* ---- Daylight ----
       Sun position tracks the real time of day, so a clear afternoon and a
       clear night are visibly different rooms. */
    const sun = sunRef.current;
    if (sun) {
      const isDay = weather?.isDay ?? true;
      const hour = new Date().getHours() + new Date().getMinutes() / 60;
      const arc = ((hour - 6) / 12) * Math.PI;

      sun.position.set(Math.cos(arc) * 16, Math.max(2, Math.sin(arc) * 14), -10);
      sun.intensity = damp(sun.intensity, e.light * (isDay ? 60 : 14), 1.2, dt);
      sun.color.lerp(_warm.set(isDay ? '#ffe8c4' : '#8fb4ff'), 0.02);
    }

    /* ---- Lightning ----
       Only during storms, at irregular intervals, with a two-stage flash. */
    const flash = flashRef.current;
    if (flash) {
      const storming = (weather?.kind ?? '') === 'storm';
      const now = state.clock.elapsedTime;

      if (storming && now > nextStrike.current) {
        nextStrike.current = now + 4 + Math.random() * 11;
        flash.intensity = 260 + Math.random() * 200;
        flash.position.set((Math.random() - 0.5) * 26, 9 + Math.random() * 5, (Math.random() - 0.5) * 26);
      }

      // Sharp decay with a secondary bounce — real lightning flickers.
      flash.intensity *= Math.exp(-dt * 11);
      if (flash.intensity > 40 && Math.random() < 0.07) flash.intensity *= 2.4;
      if (flash.intensity < 0.4) flash.intensity = 0;
    }

    /* ---- Atmosphere ----
       Published for the fog and dust systems, which already read liveState. */
    live.weather.fog = e.fog;
    live.weather.haze = e.haze;
    live.weather.warmth = e.warmth;
    live.weather.precip = e.precip;
  });

  return (
    <>
      <points ref={pointsRef} geometry={geometry} frustumCulled={false} renderOrder={5} visible={false}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </points>

      {/* Real sun/moon for the room */}
      <pointLight ref={sunRef} intensity={0} distance={70} decay={1.4} />

      {/* Lightning */}
      <pointLight ref={flashRef} intensity={0} distance={80} decay={1.7} color="#dceaff" />
    </>
  );
}

const _warm = new THREE.Color();
