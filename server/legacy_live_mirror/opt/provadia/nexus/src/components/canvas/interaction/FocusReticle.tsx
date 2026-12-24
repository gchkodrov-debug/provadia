'use client';

/**
 * NEXUS — Focus Reticle
 *
 * The targeting bracket that converges on a card while the assistant presents
 * it. Four corner brackets that fly in from outside the frame, lock, and
 * dissolve.
 *
 * WHY BRACKETS RATHER THAN A BOX
 *
 * A closed rectangle around a card reads as a selection highlight — a UI
 * affordance sitting on top of the scene. Four detached corners read as an
 * instrument acquiring a target, which is the actual semantic here: the system
 * has decided where to look and is showing its work. It is also the one piece
 * of the whole sequence that is unambiguously *machine* rather than physical,
 * which is what keeps the move from feeling like the card simply drifted over.
 *
 * Built from quads rather than lines. `LineBasicMaterial.linewidth` is a
 * documented no-op in WebGL — every line renders exactly one physical pixel
 * regardless of the value — so on a 2x display the brackets came out as
 * near-invisible hairlines that bloom could not pick up either. Triangles give
 * real, scalable thickness and register as emitters in the post chain.
 *
 * Eight arms × two triangles, rebuilt on the CPU each frame: 48 vertices in one
 * draw call, which is cheaper than eight meshes with eight matrix updates.
 */

import { memo, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

import { MODULES } from '@/config/modules';
import { spatial } from '@/config/design-tokens';
import { solveSlot, type SlotTransform } from '@/core/scene/orbit';
import { live } from '@/stores/liveState';

/** Corner arm length as a fraction of the card's half-extent. */
const ARM = 0.34;
/** How far outside the target the brackets start, in metres. */
const APPROACH = 1.5;
/** Arm thickness in metres. */
const THICKNESS = 0.028;

const CORNERS: [number, number][] = [
  [-1, 1],
  [1, 1],
  [-1, -1],
  [1, -1],
];

export const FocusReticle = memo(function FocusReticle() {
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  const slot = useMemo<SlotTransform>(
    () => ({
      position: new THREE.Vector3(),
      quaternion: new THREE.Quaternion(),
      backness: 0,
      centrality: 0,
      theta: 0,
    }),
    [],
  );

  /* 4 corners × 2 arms × 2 triangles × 3 verts = 48 vertices. */
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48 * 3), 3));
    return g;
  }, []);

  useFrame(() => {
    const group = groupRef.current;
    const material = matRef.current;
    if (!group || !material) return;

    const envelope = live.cinematic.active;
    const index = live.cinematic.targetIndex;

    if (envelope < 0.005 || index < 0 || index >= MODULES.length) {
      group.visible = false;
      return;
    }
    group.visible = true;

    /* Track the target's live orbit slot. The ring is still turning underneath
       this, so the reticle has to resolve the slot every frame rather than
       caching a position at trigger time — that is what makes it read as
       *tracking* the card rather than being parented to it. */
    solveSlot(index, live.carouselAngle, slot, {
      radius: spatial.orbitRadius * live.gestures.spread,
      height: spatial.orbitHeight,
    });

    group.position.copy(slot.position);
    group.quaternion.copy(slot.quaternion);

    const p = live.cinematic.progress;

    /* Convergence: brackets fly inward over the first third, then hold.
       Cubic ease-out so they decelerate into the lock rather than arriving at
       constant speed, which is what sells the "acquire" beat. */
    const closing = Math.min(1, p / 0.34);
    const eased = 1 - Math.pow(1 - closing, 3);
    const gap = APPROACH * (1 - eased);

    /* A single-frame flare at the moment of lock. */
    const lock = Math.max(0, 1 - Math.abs(p - 0.34) / 0.09);

    const halfW = spatial.card.width * 0.5 * 1.08 + gap;
    const halfH = spatial.card.height * 0.5 * 1.06 + gap;
    const armX = spatial.card.width * 0.5 * ARM;
    const armY = spatial.card.height * 0.5 * ARM;

    const attr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    let v = 0;
    const put = (x: number, y: number) => {
      arr[v++] = x;
      arr[v++] = y;
      arr[v++] = 0;
    };
    /** Axis-aligned quad as two triangles. */
    const quad = (x0: number, y0: number, x1: number, y1: number) => {
      put(x0, y0);
      put(x1, y0);
      put(x1, y1);
      put(x0, y0);
      put(x1, y1);
      put(x0, y1);
    };

    // Thickens slightly as it locks, so the acquire reads as a snap.
    const w = THICKNESS * (1 + lock * 0.9);

    for (const [sx, sy] of CORNERS) {
      const cx = sx * halfW;
      const cy = sy * halfH;
      // Horizontal arm, then vertical arm — an L opening into the card.
      quad(cx, cy - sy * w, cx - sx * armX, cy);
      quad(cx - sx * w, cy, cx, cy - sy * armY);
    }
    attr.needsUpdate = true;
    geometry.computeBoundingSphere();

    material.opacity = envelope * (0.62 + lock * 0.38);
    material.color.setRGB(0.68 + lock * 0.32, 0.84 + lock * 0.16, 1);
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={geometry} frustumCulled={false}>
        <meshBasicMaterial
          ref={matRef}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          depthTest={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
});
