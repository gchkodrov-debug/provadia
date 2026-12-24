'use client';

/**
 * NEXUS — Spatial Reticle
 *
 * The user's presence in the scene. Deliberately not a "mouse pointer": it is a
 * targeting element that breathes, contracts as you pinch, and leaves a trail
 * that reveals the momentum of your hand.
 *
 * Drawn entirely from signed distance fields on a single billboard so it stays
 * pixel-crisp and costs one draw call. The trail is a second draw call.
 *
 * It renders on top of everything (depthTest off) because it represents *you*,
 * not an object in the room.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

import { live } from '@/stores/liveState';
import { cursorToWorld } from '@/core/scene/orbit';
import { hex } from '@/config/design-tokens';
import { damp } from '@/core/animation/Spring';
import type { QualityProfile } from '@/config/quality';

const RETICLE_DISTANCE = 2.6;

/* ------------------------------------------------------------------ */
/* Reticle                                                             */
/* ------------------------------------------------------------------ */

const reticleVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const reticleFrag = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uPinch;     // 0..1
  uniform float uActive;    // presence fade
  uniform float uDragging;
  uniform vec3  uColor;
  uniform vec3  uColorHot;

  varying vec2 vUv;

  float ring(float d, float r, float w) {
    return 1.0 - smoothstep(0.0, w, abs(d - r));
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    float a = atan(p.y, p.x);

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // --- Outer ring: contracts as the pinch closes -------------------
    float outerR = mix(0.72, 0.36, uPinch);
    float outer = ring(d, outerR, 0.028);
    // Dashed: four arcs with gaps, slowly rotating.
    float dash = step(0.35, fract((a + uTime * 0.22) / 1.5708));
    col += uColor * outer * dash * 1.1;
    alpha += outer * dash * 0.85;

    // --- Inner core: brightens with the pinch ------------------------
    float coreR = mix(0.055, 0.13, uPinch);
    float core = 1.0 - smoothstep(coreR * 0.6, coreR, d);
    col += mix(uColor, uColorHot, uPinch) * core * (0.8 + uPinch * 2.2);
    alpha += core * (0.55 + uPinch * 0.45);

    // --- Crosshair ticks ---------------------------------------------
    float tickLen = mix(0.2, 0.12, uPinch);
    float tickR = outerR + 0.09;
    for (int i = 0; i < 4; i++) {
      float ang = float(i) * 1.5708 + uTime * 0.1;
      vec2 dir = vec2(cos(ang), sin(ang));
      float along = dot(p, dir);
      float perp = abs(dot(p, vec2(-dir.y, dir.x)));
      float tick = step(tickR, along) * step(along, tickR + tickLen)
                 * (1.0 - smoothstep(0.0, 0.016, perp));
      col += uColorHot * tick;
      alpha += tick * 0.9;
    }

    // --- Pinch confirmation flash ------------------------------------
    // A tight ring that snaps inward exactly when contact is made.
    if (uPinch > 0.72) {
      float k = (uPinch - 0.72) / 0.28;
      float flash = ring(d, mix(0.5, 0.18, k), 0.05);
      col += uColorHot * flash * k * 1.6;
      alpha += flash * k;
    }

    // --- Drag state: energetic outer sweep ---------------------------
    if (uDragging > 0.01) {
      float sweep = ring(d, 0.88, 0.035);
      float head = fract(a / 6.2831 + uTime * 0.55);
      float comet = exp(-abs(fract(head + 0.5) - 0.5) * 26.0);
      col += uColorHot * sweep * comet * uDragging * 2.0;
      alpha += sweep * comet * uDragging;
    }

    alpha *= uActive;
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

/* ------------------------------------------------------------------ */
/* Trail                                                               */
/* ------------------------------------------------------------------ */

const trailVert = /* glsl */ `
  attribute float aIndex;
  uniform float uCount;
  uniform float uPixelRatio;
  uniform float uActive;
  varying float vFade;

  void main() {
    // aIndex 0 = newest sample.
    float t = 1.0 - aIndex / uCount;
    vFade = pow(t, 2.1) * uActive;

    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (16.0 * t + 2.0) * uPixelRatio * (8.0 / max(-mv.z, 0.5));
    gl_Position = projectionMatrix * mv;
  }
`;

const trailFrag = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  varying float vFade;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float a = pow(1.0 - d * 2.0, 2.4) * vFade;
    if (a < 0.005) discard;
    gl_FragColor = vec4(uColor * (0.6 + vFade), a * 0.55);
    #include <colorspace_fragment>
  }
`;

interface HandReticleProps {
  profile: QualityProfile;
}

export function HandReticle({ profile }: HandReticleProps) {
  const { camera } = useThree();

  const reticleRef = useRef<THREE.Mesh>(null);
  const reticleMat = useRef<THREE.ShaderMaterial>(null);
  const trailMat = useRef<THREE.ShaderMaterial>(null);
  const trailRef = useRef<THREE.Points>(null);

  const activeRef = useRef(0);
  const pinchRef = useRef(0);
  const dragRef = useRef(0);
  const worldPos = useRef(new THREE.Vector3(0, 0, -RETICLE_DISTANCE));

  const trailCount = Math.max(2, profile.trailLength);

  const reticleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPinch: { value: 0 },
      uActive: { value: 0 },
      uDragging: { value: 0 },
      uColor: { value: new THREE.Color(hex.fluxPrimary) },
      uColorHot: { value: new THREE.Color(hex.holoCore) },
    }),
    [],
  );

  const trail = useMemo(() => {
    const positions = new Float32Array(trailCount * 3);
    const indices = new Float32Array(trailCount);
    for (let i = 0; i < trailCount; i++) indices[i] = i;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aIndex', new THREE.BufferAttribute(indices, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 100);
    return { geo, positions };
  }, [trailCount]);

  const trailUniforms = useMemo(
    () => ({
      uCount: { value: trailCount },
      uPixelRatio: { value: 1 },
      uActive: { value: 0 },
      uColor: { value: new THREE.Color(hex.fluxBright) },
    }),
    [trailCount],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    /* ---- Smooth the discrete signals ---- */
    activeRef.current = damp(activeRef.current, live.cursor.active ? 1 : 0, 8, dt);
    pinchRef.current = damp(pinchRef.current, live.cursor.pinch, 16, dt);
    dragRef.current = damp(dragRef.current, live.draggingIndex !== null ? 1 : 0, 9, dt);

    /* ---- Place the reticle ---- */
    cursorToWorld(camera, live.cursor.sx, live.cursor.sy, RETICLE_DISTANCE, worldPos.current);

    const mesh = reticleRef.current;
    if (mesh) {
      mesh.position.copy(worldPos.current);
      mesh.quaternion.copy(camera.quaternion);
      // Shrink slightly on pinch — the whole element acknowledges the grip.
      const s = 0.34 * (1 - pinchRef.current * 0.16);
      mesh.scale.setScalar(s);
      mesh.visible = activeRef.current > 0.01;
    }

    if (reticleMat.current) {
      const u = reticleMat.current.uniforms;
      u.uTime.value = t;
      u.uPinch.value = pinchRef.current;
      u.uActive.value = activeRef.current;
      u.uDragging.value = dragRef.current;
    }

    /* ---- Advance the trail ring buffer ---- */
    if (trailCount > 2 && trailRef.current) {
      const p = trail.positions;
      // Shift back by one sample, then write the newest at index 0.
      for (let i = trailCount - 1; i > 0; i--) {
        p[i * 3] = p[(i - 1) * 3];
        p[i * 3 + 1] = p[(i - 1) * 3 + 1];
        p[i * 3 + 2] = p[(i - 1) * 3 + 2];
      }
      p[0] = worldPos.current.x;
      p[1] = worldPos.current.y;
      p[2] = worldPos.current.z;

      const attr = trail.geo.getAttribute('position') as THREE.BufferAttribute;
      attr.needsUpdate = true;

      if (trailMat.current) {
        trailMat.current.uniforms.uPixelRatio.value = Math.min(state.viewport.dpr ?? 1, 2);
        // The trail only appears when the hand is genuinely moving or dragging.
        trailMat.current.uniforms.uActive.value =
          activeRef.current * (0.25 + dragRef.current * 0.75);
      }
    }
  });

  return (
    <group renderOrder={999}>
      <mesh ref={reticleRef} frustumCulled={false} renderOrder={1000}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          ref={reticleMat}
          vertexShader={reticleVert}
          fragmentShader={reticleFrag}
          uniforms={reticleUniforms}
          transparent
          depthTest={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {trailCount > 2 && (
        <points ref={trailRef} geometry={trail.geo} frustumCulled={false} renderOrder={998}>
          <shaderMaterial
            ref={trailMat}
            vertexShader={trailVert}
            fragmentShader={trailFrag}
            uniforms={trailUniforms}
            transparent
            depthTest={false}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </points>
      )}
    </group>
  );
}
