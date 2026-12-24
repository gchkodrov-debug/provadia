'use client';

/**
 * NEXUS — Wake Wave
 *
 * "When activated, the entire interface glows. A wave animation spreads across
 *  the scene."
 *
 * A thin spherical shell expands outward from the user, sweeping through the
 * ring of cards and dissipating into the fog. Because the shell is real
 * geometry with depth testing on, cards genuinely occlude it as it passes —
 * which is what makes the wave feel like it is travelling *through* the room
 * rather than being composited over it.
 *
 * Multiple waves can be in flight at once (a second wake before the first has
 * dissipated), so the component keeps a small pool rather than a single mesh.
 */

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import { live } from '@/stores/liveState';

const POOL = 3;
const MAX_RADIUS = 34;
const SPEED = 15.5;

const vertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uLife;      // 0 -> 1 across the wave's lifetime
  uniform vec3  uColor;
  uniform vec3  uColorHot;
  uniform float uOpacity;

  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  void main() {
    if (uOpacity <= 0.001) discard;

    // Grazing angles are brightest: a thin shell seen edge-on presents more
    // material to the eye. This is what makes it read as a surface of light
    // rather than a coloured bubble.
    // Clamped: two unit vectors can dot to 1.0000001, and pow of a negative
    // base is NaN. One NaN pixel is enough — the bloom pyramid spreads it
    // across the whole frame and the picture goes black for the wave's life.
    float facing = min(abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.0);
    float edge = pow(1.0 - facing, 2.2);

    // Latitudinal banding gives the wavefront internal structure.
    float bands = 0.72 + 0.28 * sin(vWorldPos.y * 2.4 - uTime * 3.0);

    // Energy concentrates near the horizon of the room, where the cards live.
    float belt = 1.0 - smoothstep(0.0, 7.0, abs(vWorldPos.y - 0.2));

    // Fade in fast, out slow — the leading edge is sharp, the trail lingers.
    float envelope = smoothstep(0.0, 0.08, uLife) * (1.0 - smoothstep(0.35, 1.0, uLife));

    float intensity = edge * bands * (0.35 + belt * 0.9) * envelope;

    vec3 color = mix(uColor, uColorHot, edge * 0.7);

    gl_FragColor = vec4(color * intensity, intensity * uOpacity);
    #include <colorspace_fragment>
  }
`;

interface Wave {
  active: boolean;
  life: number;
}

export function WakeWave() {
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const materials = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const waves = useRef<Wave[]>(Array.from({ length: POOL }, () => ({ active: false, life: 0 })));
  const lastTrigger = useRef(0);

  const uniformSets = useMemo(
    () =>
      Array.from({ length: POOL }, () => ({
        uTime: { value: 0 },
        uLife: { value: 0 },
        uColor: { value: new THREE.Color('#3f92e8') },
        uColorHot: { value: new THREE.Color('#dcefff') },
        uOpacity: { value: 0 },
      })),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    /* ---- Launch on a fresh wake ---- */
    if (live.assistant.wakeTrigger !== lastTrigger.current) {
      lastTrigger.current = live.assistant.wakeTrigger;
      const free = waves.current.find((w) => !w.active) ?? waves.current[0];
      free.active = true;
      free.life = 0;
    }

    /* ---- Advance ---- */
    for (let i = 0; i < POOL; i++) {
      const wave = waves.current[i];
      const mesh = meshes.current[i];
      const mat = materials.current[i];
      if (!mesh || !mat) continue;

      if (!wave.active) {
        mesh.visible = false;
        continue;
      }

      wave.life += (dt * SPEED) / MAX_RADIUS;

      if (wave.life >= 1) {
        wave.active = false;
        wave.life = 0;
        mesh.visible = false;
        mat.uniforms.uOpacity.value = 0;
        continue;
      }

      mesh.visible = true;
      // Ease the radius so the wave decelerates as it dissipates.
      const radius = MAX_RADIUS * Math.pow(wave.life, 0.72);
      mesh.scale.setScalar(Math.max(0.001, radius));

      mat.uniforms.uTime.value = t;
      mat.uniforms.uLife.value = wave.life;
      mat.uniforms.uOpacity.value = 1;
    }
  });

  return (
    <group>
      {uniformSets.map((uniforms, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          position={[0, 0.2, 0]}
          visible={false}
          frustumCulled={false}
          renderOrder={4}
        >
          {/* Unit sphere, scaled at runtime — one geometry, no reallocation. */}
          <sphereGeometry args={[1, 40, 26]} />
          <shaderMaterial
            ref={(el: THREE.ShaderMaterial | null) => {
              materials.current[i] = el;
            }}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}
