'use client';

/**
 * NEXUS — Carousel
 *
 * Owns three things:
 *
 *   1. ROTATION   a single spring integrating toward the target slot. Momentum,
 *                 overshoot and settle all come from the spring — there is no
 *                 tween anywhere in the rotation path.
 *
 *   2. HOVER      one raycast per few frames from the unified cursor. Both the
 *                 hand and the mouse write into `live.cursor`, so there is
 *                 exactly one hit-testing code path regardless of input device.
 *
 *   3. LAYOUT     renders the ten cards. Each card resolves its own world
 *                 transform from `live.carouselAngle`, so nothing here needs to
 *                 re-render when the ring moves.
 */

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

import { MODULES } from '@/config/modules';
import { springs } from '@/config/design-tokens';
import type { QualityProfile } from '@/config/quality';
import { Spring } from '@/core/animation/Spring';
import { SLOT_STEP } from '@/core/scene/orbit';
import { live } from '@/stores/liveState';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { HoloCard } from './HoloCard';

const HOVER_INTERVAL = 3; // frames between hit tests
/* A card must sit under the cursor this long before it counts as hovered, and
   stay clear this long before the hover releases. A hand crossing the ring on
   its way somewhere should not light every card it passes. */
const HOVER_DWELL = 0.12; // seconds
const HOVER_RELEASE = 0.16;
const _pointer = new THREE.Vector2();

interface CarouselProps {
  profile: QualityProfile;
}

export function Carousel({ profile }: CarouselProps) {
  const { camera, raycaster } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  /** The one spring that drives the entire ring. */
  const rotation = useMemo(() => new Spring(0, springs.orbit), []);
  const frameCount = useRef(0);
  const hoverIndexRef = useRef<number | null>(null);
  /** What the ray currently says, and since when — promoted to hover after the dwell. */
  const candidate = useRef<{ index: number | null; since: number }>({ index: null, since: 0 });

  /* ---- Track the target slot ---- */
  useEffect(() => {
    rotation.reset(useInteractionStore.getState().targetSlot * SLOT_STEP);

    return useInteractionStore.subscribe(
      (s) => s.targetSlot,
      (slot) => {
        rotation.set(slot * SLOT_STEP);
      },
    );
  }, [rotation]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    /* ---- 1. Rotation ---- */
    // Freezing damps the ring toward stillness rather than hard-stopping it:
    // a hard stop reads as a bug, a decelerating stop reads as intent.
    if (live.frozen) {
      rotation.setConfig({ friction: springs.orbit.friction * 3.4 });
    } else {
      rotation.setConfig({ friction: springs.orbit.friction });
    }

    const previous = rotation.value;
    rotation.update(dt);

    live.carouselAngle = rotation.value;
    live.carouselVelocity = dt > 0 ? (rotation.value - previous) / dt : 0;

    /* ---- 2. Hover resolution ---- */
    frameCount.current++;
    if (frameCount.current % HOVER_INTERVAL !== 0) return;

    const group = groupRef.current;
    if (!group) return;

    const store = useInteractionStore.getState();

    // A held card cannot also be hovered — the grab owns the cursor.
    if (store.draggingId) {
      if (hoverIndexRef.current !== null) {
        hoverIndexRef.current = null;
        live.hoverIndex = null;
        if (store.hoveredId) store.setHovered(null);
      }
      return;
    }

    if (!live.cursor.active) {
      if (hoverIndexRef.current !== null) {
        hoverIndexRef.current = null;
        live.hoverIndex = null;
        store.setHovered(null);
      }
      return;
    }

    _pointer.set(live.cursor.sx, live.cursor.sy);
    raycaster.setFromCamera(_pointer, camera);

    const hits = raycaster.intersectObject(group, true);

    let foundIndex: number | null = null;
    for (const hit of hits) {
      // Walk up to the named card group.
      let obj: THREE.Object3D | null = hit.object;
      while (obj && !obj.name.startsWith('card:')) obj = obj.parent;
      if (!obj) continue;

      const id = obj.name.slice(5);
      const idx = MODULES.findIndex((m) => m.id === id);
      if (idx === -1) continue;

      // Ignore cards behind the user — the ray will happily hit them.
      const world = obj.getWorldPosition(_worldPos);
      camera.getWorldPosition(_camPos);
      _dir.copy(world).sub(_camPos);
      camera.getWorldDirection(_camDir);
      if (_dir.dot(_camDir) <= 0) continue;

      foundIndex = idx;
      break;
    }

    const now = state.clock.elapsedTime;
    if (foundIndex !== candidate.current.index) {
      candidate.current.index = foundIndex;
      candidate.current.since = now;
    }
    const dwell = foundIndex === null ? HOVER_RELEASE : HOVER_DWELL;
    if (foundIndex !== hoverIndexRef.current && now - candidate.current.since >= dwell) {
      hoverIndexRef.current = foundIndex;
      live.hoverIndex = foundIndex;
      store.setHovered(foundIndex === null ? null : MODULES[foundIndex].id);
    }
  });

  return (
    <group ref={groupRef} name="carousel">
      {MODULES.map((module, i) => (
        <HoloCard key={module.id} module={module} index={i} profile={profile} />
      ))}
    </group>
  );
}

const _worldPos = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _dir = new THREE.Vector3();
