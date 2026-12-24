'use client';

/**
 * NEXUS — Holographic Response Text
 *
 * "Instead of chat bubbles, generate floating holographic text. Sentences
 *  assemble from particles."
 *
 * Each sentence becomes an independent particle field that flies in from a
 * scattered cloud, resolves into legible type, holds, then dissolves. Blocks
 * stack upward as new sentences arrive, so the most recent line is always
 * closest to the reader.
 *
 * The entire assembly animation happens in the vertex shader from a single
 * `uProgress` uniform — the CPU builds the buffers once per sentence and then
 * does nothing but advance a float. Ten thousand particles cost one draw call
 * and no per-frame CPU work.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

import { buildTextParticles, type TextParticleField } from '@/core/rendering/textParticles';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { live } from '@/stores/liveState';
import { damp } from '@/core/animation/Spring';
import type { QualityProfile } from '@/config/quality';

/** How many sentences are visible at once before the oldest retires. */
const MAX_BLOCKS = 3;
/** Seconds a completed sentence lingers before dissolving. */
const HOLD_TIME = 7.5;

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;   // 0 = scattered, 1 = assembled
  uniform float uDissolve;   // 0 = present, 1 = gone
  uniform float uPixelRatio;
  uniform float uLevel;      // live speech amplitude

  attribute vec3  aTarget;
  attribute vec3  aOrigin;
  attribute float aDelay;
  attribute float aSeed;

  varying float vGlow;
  varying float vSeed;
  varying float vAlpha;

  // Cheap 3D hash for per-particle turbulence.
  vec3 hash33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }

  void main() {
    // Per-particle progress: each starts at its own delay and takes the
    // remainder of the window, so the sentence resolves left to right.
    float span = 1.0 - aDelay;
    float t = clamp((uProgress - aDelay) / max(span, 0.001), 0.0, 1.0);

    // Ease-out-back. The slight overshoot makes particles *land* rather than
    // arrive, which is what reads as physical.
    float s = 1.36;
    float inv = t - 1.0;
    float eased = inv * inv * ((s + 1.0) * inv + s) + 1.0;

    vec3 pos = mix(aOrigin, aTarget, eased);

    // Turbulence during flight only — decays to exactly zero on arrival so the
    // final text is perfectly crisp.
    float flight = sin(t * 3.14159);
    vec3 noise = (hash33(aTarget * 40.0 + aSeed) - 0.5);
    pos += noise * flight * 0.34;

    // Assembled text breathes very slightly with the voice.
    pos += noise * uLevel * 0.012 * t;

    // Dissolve: scatter outward and upward, like the text is being let go.
    if (uDissolve > 0.0) {
      vec3 escape = normalize(noise + vec3(0.0, 0.55, 0.0));
      pos += escape * uDissolve * uDissolve * 1.9;
    }

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    // Particles are largest mid-flight and settle small and sharp.
    float size = mix(4.4, 1.75, t) + flight * 2.4;
    size *= 1.0 + uLevel * 0.5 * t;
    gl_PointSize = size * uPixelRatio * (10.0 / max(-mv.z, 0.6));

    // Brightness peaks mid-flight — the sentence flares as it forms.
    vGlow = 0.35 + flight * 0.85 + t * 0.5 + uLevel * 0.35 * t;
    vAlpha = (1.0 - uDissolve) * smoothstep(0.0, 0.12, t);
    vSeed = aSeed;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform vec3 uColorHot;
  uniform float uOpacity;

  varying float vGlow;
  varying float vSeed;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Tight core plus a wide halo: reads as a point of light, not a dot.
    float core = smoothstep(0.5, 0.0, d);
    float halo = pow(smoothstep(0.5, 0.1, d), 2.6);
    float alpha = core * 0.3 + halo * 0.9;

    vec3 color = mix(uColor, uColorHot, clamp(vGlow - 0.5, 0.0, 1.0));

    // A scattered minority burn hotter, so the field is never flat.
    color += uColorHot * step(0.94, fract(vSeed * 31.7)) * 0.5;

    gl_FragColor = vec4(color * vGlow, alpha * vAlpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

interface Block {
  id: number;
  text: string;
  field: TextParticleField;
  born: number;
  /** Index from the bottom of the stack; drives vertical offset */
  row: number;
  dissolving: boolean;
}

interface HolographicTextProps {
  profile: QualityProfile;
}

let blockId = 0;

export function HolographicText({ profile }: HolographicTextProps) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const consumed = useRef(0);

  // Lower tiers get a thinner field. Text stays legible; the flare costs less.
  const budget = useMemo(() => {
    switch (profile.tier) {
      case 'ultra':
        return { maxParticles: 2800, stride: 3 };
      case 'high':
        return { maxParticles: 2000, stride: 3 };
      case 'balanced':
        return { maxParticles: 1100, stride: 4 };
      default:
        return { maxParticles: 550, stride: 6 };
    }
  }, [profile.tier]);

  /* ---- Consume new sentences from the live stream ---- */
  useFrame(({ clock }) => {
    const incoming = live.assistant.sentences;
    if (incoming.length <= consumed.current) return;

    const pending = incoming.slice(consumed.current);
    consumed.current = incoming.length;

    const now = clock.elapsedTime;
    const created: Block[] = [];

    for (const text of pending) {
      // Narrower while embodied: the text sits beside the face, not across it.
      const field = buildTextParticles(text, {
        fontSize: 56,
        maxWidth: live.embodiment.active ? 560 : 1150,
        scale: 0.0034,
        ...budget,
      });
      if (!field) continue;
      created.push({ id: blockId++, text, field, born: now, row: 0, dissolving: false });
    }

    if (!created.length) return;

    setBlocks((prev) => {
      const next = [...prev, ...created];
      // Retire the oldest beyond the window.
      const trimmed = next.slice(-MAX_BLOCKS);
      // Re-index rows so the newest sits at the bottom of the stack.
      return trimmed.map((b, i) => ({ ...b, row: trimmed.length - 1 - i }));
    });
  });

  /* ---- Reset when the turn clears ---- */
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (live.assistant.sentences.length === 0 && consumed.current !== 0) {
        consumed.current = 0;
      }
    }, 500);
    return () => window.clearInterval(interval);
  }, []);

  /* ---- Retire expired blocks ---- */
  useEffect(() => {
    if (!blocks.length) return;
    const timer = window.setInterval(() => {
      setBlocks((prev) => prev.filter((b) => performance.now() / 1000 - b.born < HOLD_TIME + 30));
    }, 4000);
    return () => window.clearInterval(timer);
  }, [blocks.length]);

  /* ---- Face the viewer ---- */
  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    // Anchored below eye line, in front of the ring, always square to camera.
    const dt = Math.min(delta, 0.05);
    camera.getWorldDirection(_forward);
    // Nearer than the expanded-card plane (4.75m) so responses always read in
    // front of content, and low enough that the card face stays legible behind.
    _target.copy(camera.position).addScaledVector(_forward, 3.15);
    _target.y -= 1.12;

    /* While NEXUS is a figure the text would land across its mouth. It moves
       to the figure's left — the panels take the right — nearer, higher and
       smaller, so the face stays clear and the words read as said by it. */
    const embodied = Math.max(live.embodiment.presence, live.embodiment.dim);
    if (embodied > 0.001) {
      _right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      _target.addScaledVector(_forward, -0.9 * embodied);
      _target.addScaledVector(_right, -1.05 * embodied);
      _target.y += 0.95 * embodied;
    }
    // Smaller than it was: it is an echo of the words now, not the page.
    group.scale.setScalar(damp(group.scale.x, 0.72 * (1 - embodied * 0.45), 4, dt));

    group.position.x = damp(group.position.x, _target.x, 5, dt);
    group.position.y = damp(group.position.y, _target.y, 5, dt);
    group.position.z = damp(group.position.z, _target.z, 5, dt);
    group.quaternion.slerp(camera.quaternion, 1 - Math.exp(-7 * dt));
  });

  if (!blocks.length) return null;

  return (
    <group ref={groupRef} renderOrder={900}>
      {blocks.map((block) => (
        <TextBlock key={block.id} block={block} count={blocks.length} />
      ))}
    </group>
  );
}

const _forward = new THREE.Vector3();
const _target = new THREE.Vector3();
const _right = new THREE.Vector3();

/* ------------------------------------------------------------------ */

function TextBlock({ block, count }: { block: Block; count: number }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Points>(null);
  const progress = useRef(0);
  const dissolve = useRef(0);
  const chimed = useRef(false);

  const geometry = useMemo(() => {
    const { targets, origins, delays, seeds, count: n } = block.field;
    const geo = new THREE.BufferGeometry();
    // `position` is required by three but unused — the shader drives everything
    // from aTarget/aOrigin. Aliasing it to targets avoids a duplicate buffer.
    geo.setAttribute('position', new THREE.BufferAttribute(targets, 3));
    geo.setAttribute('aTarget', new THREE.BufferAttribute(targets, 3));
    geo.setAttribute('aOrigin', new THREE.BufferAttribute(origins, 3));
    geo.setAttribute('aDelay', new THREE.BufferAttribute(delays, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
    geo.setDrawRange(0, n);
    return geo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uDissolve: { value: 0 },
      uPixelRatio: { value: 1 },
      uLevel: { value: 0 },
      uColor: { value: new THREE.Color('#69b4ff') },
      uColorHot: { value: new THREE.Color('#f0f7ff') },
      uOpacity: { value: 1 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const mat = materialRef.current;
    const mesh = meshRef.current;
    if (!mat || !mesh) return;

    const age = state.clock.elapsedTime - block.born;

    // Assemble, hold, then dissolve.
    progress.current = Math.min(1, progress.current + dt * 0.95);
    if (age > HOLD_TIME) dissolve.current = Math.min(1, dissolve.current + dt * 0.5);

    // A soft chime the moment the sentence becomes legible.
    if (!chimed.current && progress.current > 0.55) {
      chimed.current = true;
      getAudioEngine().play('hover');
    }

    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uProgress.value = progress.current;
    mat.uniforms.uDissolve.value = dissolve.current;
    mat.uniforms.uPixelRatio.value = Math.min(state.viewport.dpr ?? 1, 2);
    mat.uniforms.uLevel.value = live.assistant.level;

    // Older lines recede: dimmer, pushed back, stacked upward.
    const rowsBack = block.row;
    const targetY = 0.34 + rowsBack * 0.42;
    const targetZ = -rowsBack * 0.22;
    mesh.position.y = damp(mesh.position.y, targetY, 6, dt);
    mesh.position.z = damp(mesh.position.z, targetZ, 6, dt);

    /* The words are read from the caption at the bottom of the screen; here
       they are a presence in the room. Half strength in the ring, and gone
       while NEXUS is a figure — beside the face they only ever blurred. */
    const embodied = Math.max(live.embodiment.presence, live.embodiment.dim);
    const presence = 0.3 * (1 - embodied);
    const targetOpacity = Math.max(0.16, 1 - rowsBack * 0.42) * (count > 0 ? 1 : 0) * presence;
    mat.uniforms.uOpacity.value = damp(mat.uniforms.uOpacity.value, targetOpacity, 5, dt);

    mesh.visible = dissolve.current < 0.999;
  });

  return (
    <points ref={meshRef} geometry={geometry} frustumCulled={false} renderOrder={901}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        depthTest={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}
