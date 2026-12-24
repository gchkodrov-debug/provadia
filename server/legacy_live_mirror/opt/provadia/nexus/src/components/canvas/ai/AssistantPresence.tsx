'use client';

/**
 * NEXUS — Assistant Presence
 *
 * The voice needs a body. This is it: a compact instrument that sits at the
 * exact world position the spatial audio panner speaks from, so the sound and
 * the light share an origin. Look at it and you are looking at the thing
 * talking to you.
 *
 * One SDF billboard expresses every state, because a spatial UI element that
 * swaps geometry between states reads as five different objects:
 *
 *   listening   slow breathing ring, gentle inward pull
 *   thinking    arcs counter-rotating at different rates
 *   streaming   arcs tighten, core brightens
 *   speaking    core pulses on the live speech envelope
 *   interrupted ring snaps open and recoils
 *
 * When NEXUS has taken a human form, the orb yields to it: the instrument
 * fades and the voice relocates to the figure's head, so speech arrives from
 * the face rather than from an abstract point in front of the camera.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

import { getAudioEngine } from '@/core/audio/AudioEngine';
import { HEAD_POSITION } from '@/core/embodiment/humanoid';
import { live } from '@/stores/liveState';
import { damp } from '@/core/animation/Spring';

/** Matches the PannerNode position in AudioEngine.ensureVoiceBus(). */
export const VOICE_POSITION = new THREE.Vector3(0, 0.4, -2.2);

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uPresence;    // 0..1 master fade
  uniform float uListening;
  uniform float uThinking;
  uniform float uSpeaking;
  uniform float uInterrupted;
  uniform float uLevel;       // live speech envelope
  uniform vec3  uColor;
  uniform vec3  uColorHot;
  uniform vec3  uColorWarn;

  varying vec2 vUv;

  float ring(float d, float r, float w) {
    return 1.0 - smoothstep(0.0, w, abs(d - r));
  }

  void main() {
    if (uPresence < 0.004) discard;

    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    float a = atan(p.y, p.x);

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    vec3 accent = mix(uColor, uColorWarn, uInterrupted);
    vec3 hot = mix(uColorHot, uColorWarn, uInterrupted * 0.8);

    /* ---- Core ----
       The voice itself. Scales with the live envelope so it visibly speaks. */
    float coreR = 0.1 + uLevel * 0.16 + uSpeaking * 0.03;
    float core = 1.0 - smoothstep(coreR * 0.35, coreR, d);
    col += hot * core * (1.1 + uLevel * 2.6);
    alpha += core * (0.7 + uLevel * 0.3);

    // Soft bloom seed around the core.
    float glow = exp(-d * 5.0) * (0.35 + uLevel * 1.1);
    col += accent * glow;
    alpha += glow * 0.55;

    /* ---- Breathing ring (listening) ---- */
    float breathe = 0.42 + 0.035 * sin(uTime * 1.5);
    float listenRing = ring(d, breathe, 0.012);
    // Dashed, drifting slowly — an open, receptive posture.
    float dash = step(0.42, fract((a + uTime * 0.14) / 0.7854));
    col += accent * listenRing * dash * uListening * 1.2;
    alpha += listenRing * dash * uListening * 0.9;

    /* ---- Thinking arcs ----
       Two arcs at incommensurate rates: the pattern never repeats, which is
       what stops a "loading spinner" from looking like a loading spinner. */
    if (uThinking > 0.01) {
      float r1 = 0.56;
      float arc1 = ring(d, r1, 0.016);
      float head1 = fract(a / 6.2831 - uTime * 0.42);
      float sweep1 = smoothstep(0.0, 0.02, head1) * (1.0 - smoothstep(0.24, 0.34, head1));
      col += hot * arc1 * sweep1 * uThinking * 2.0;
      alpha += arc1 * sweep1 * uThinking;

      float r2 = 0.68;
      float arc2 = ring(d, r2, 0.01);
      float head2 = fract(a / 6.2831 + uTime * 0.27);
      float sweep2 = smoothstep(0.0, 0.02, head2) * (1.0 - smoothstep(0.14, 0.22, head2));
      col += accent * arc2 * sweep2 * uThinking * 1.5;
      alpha += arc2 * sweep2 * uThinking * 0.8;
    }

    /* ---- Speaking: concentric waveform ----
       Rings radiate outward at the speech amplitude. Sound made visible. */
    if (uSpeaking > 0.01) {
      float wave = sin(d * 26.0 - uTime * 7.0) * 0.5 + 0.5;
      float band = wave * smoothstep(0.82, 0.2, d) * smoothstep(0.12, 0.24, d);
      col += accent * band * uSpeaking * (0.22 + uLevel * 1.5);
      alpha += band * uSpeaking * (0.14 + uLevel * 0.5);
    }

    /* ---- Interrupted: recoil ---- */
    if (uInterrupted > 0.01) {
      float snap = ring(d, 0.5 + uInterrupted * 0.3, 0.03);
      col += uColorWarn * snap * uInterrupted * 2.2;
      alpha += snap * uInterrupted;
    }

    /* ---- Registration ticks ---- */
    for (int i = 0; i < 3; i++) {
      float ang = float(i) * 2.0944 + uTime * 0.06;
      vec2 dir = vec2(cos(ang), sin(ang));
      float along = dot(p, dir);
      float perp = abs(dot(p, vec2(-dir.y, dir.x)));
      float tick = step(0.78, along) * step(along, 0.9)
                 * (1.0 - smoothstep(0.0, 0.014, perp));
      col += accent * tick * 0.8;
      alpha += tick * 0.7;
    }

    alpha *= uPresence;
    if (alpha < 0.003) discard;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

export function AssistantPresence() {
  const { camera } = useThree();
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const eased = useRef({
    presence: 0,
    listening: 0,
    thinking: 0,
    speaking: 0,
    interrupted: 0,
  });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPresence: { value: 0 },
      uListening: { value: 0 },
      uThinking: { value: 0 },
      uSpeaking: { value: 0 },
      uInterrupted: { value: 0 },
      uLevel: { value: 0 },
      uColor: { value: new THREE.Color('#5aa9ff') },
      uColorHot: { value: new THREE.Color('#fdf6ef') },
      uColorWarn: { value: new THREE.Color('#ff8b3d') },
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    const status = live.assistant.status;
    const awake = status !== 'offline';

    const e = eased.current;
    e.presence = damp(e.presence, awake ? 1 : 0, 5, dt);
    e.listening = damp(e.listening, status === 'listening' ? 1 : 0, 6, dt);
    e.thinking = damp(e.thinking, status === 'thinking' || status === 'streaming' ? 1 : 0, 7, dt);
    e.speaking = damp(e.speaking, status === 'speaking' || status === 'streaming' ? 1 : 0, 6, dt);
    e.interrupted = damp(e.interrupted, status === 'interrupted' ? 1 : 0, 9, dt);

    live.assistant.presence = e.presence;

    /* The human form replaces the orb as the body of the voice. */
    const embodied = live.embodiment.presence;

    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uPresence.value = e.presence * (1 - embodied);
    mat.uniforms.uListening.value = e.listening;
    mat.uniforms.uThinking.value = e.thinking;
    mat.uniforms.uSpeaking.value = e.speaking;
    mat.uniforms.uInterrupted.value = e.interrupted;
    mat.uniforms.uLevel.value = live.assistant.level;

    /* ---- Placement ----
       Locked to the camera so the presence is always addressable, and kept in
       sync with the audio panner so voice and light share one origin. While
       embodied, the origin is the figure's head. */
    camera.getWorldDirection(_forward);
    _target.copy(camera.position).addScaledVector(_forward, 2.6);
    _target.y += 0.62;
    if (embodied > 0.001) _target.lerp(_head, embodied);

    mesh.position.x = damp(mesh.position.x, _target.x, 4.5, dt);
    mesh.position.y = damp(mesh.position.y, _target.y, 4.5, dt);
    mesh.position.z = damp(mesh.position.z, _target.z, 4.5, dt);
    mesh.quaternion.copy(camera.quaternion);

    const scale = 0.5 * (0.86 + e.presence * 0.14 + live.assistant.level * 0.09);
    mesh.scale.setScalar(scale);
    mesh.visible = e.presence * (1 - embodied) > 0.01;

    // Keep the spatial voice source co-located with its visual body — in
    // direction. Distance is capped: the panner attenuates with distance from
    // the listener, and the figure's head is ~4.6 m away, which put the voice
    // at under half its normal level. Direction carries the spatial cue.
    if (awake || embodied > 0.5) {
      _voice.copy(mesh.position);
      if (_voice.length() > VOICE_DISTANCE) _voice.setLength(VOICE_DISTANCE);
      getAudioEngine().setVoicePosition(_voice.x, _voice.y, _voice.z);
    }
  });

  return (
    <mesh ref={meshRef} frustumCulled={false} renderOrder={950} visible={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}

const _forward = new THREE.Vector3();
const _target = new THREE.Vector3();
const _head = new THREE.Vector3(HEAD_POSITION[0], HEAD_POSITION[1] + 0.02, HEAD_POSITION[2]);
const _voice = new THREE.Vector3();
/** Furthest the voice source may sit from the listener, metres. */
const VOICE_DISTANCE = 2.6;
