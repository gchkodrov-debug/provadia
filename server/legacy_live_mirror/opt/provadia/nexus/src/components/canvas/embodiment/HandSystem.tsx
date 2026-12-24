'use client';

/**
 * NEXUS — Hand System
 *
 * The figure's hand, and the one thing it does: present.
 *
 * Ask the figure about something and its hand rises from below the frame
 * with the panel floating above the open palm, holds it up for a beat, opens
 * its fingers, and lowers away. The panel lifts to its place beside the
 * figure and stays. Nothing about the panel is ever *in* the hand — it is a
 * hologram the hand carries — so the card is exactly as readable in the hand
 * as it is at rest.
 *
 * The hand is beads, like the bust: baked once from its field, spread evenly,
 * drawn as the same opaque spheres under the same key. It is rigged on the
 * CPU as one rigid thing — a wrist position and a basis, from screen-space
 * targets so the gesture lands in the same place whatever the camera is
 * doing — and its fingers cup and open in the vertex shader.
 *
 * The rig publishes where the held panel should sit, in screen space, to
 * `live.embodiment.hand`. The DOM panel follows that; when the hand lets go,
 * the panel springs to its slot. Two systems, one anchor.
 */

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

import { spatial } from '@/config/design-tokens';
import { damp } from '@/core/animation/Spring';
import { getAudioEngine } from '@/core/audio/AudioEngine';
import { getHandPool, isVisibleHand, releaseHandPool } from '@/core/embodiment/figureBake';
import { selectFigure, type FigureCloud } from '@/core/embodiment/figureSelect';
import { HAND, HAND_ANCHOR_LOCAL, HAND_TIMING } from '@/core/embodiment/hand';
import { createHandMaterial } from '@/core/rendering/materials/HandMaterial';
import { live } from '@/stores/liveState';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';
import { useSystemStore } from '@/stores/useSystemStore';

/** Bead overlap, as the figure's. */
const DOT_OVERLAP = 1.9;
/** The hand moves in a plane this far along z — in front of the chest. */
const HAND_PLANE_Z = -4.05;
/** Wrist positions in screen space (NDC): the gesture lands in the same
 *  place whatever the camera is doing. */
const WRIST_PRESENT = { x: 0.42, y: -0.7 };
const WRIST_RETRACTED = { x: 0.22, y: -1.6 };
/** Finger direction and palm normal, world space, at each end of the rise. */
const FINGERS_PRESENT = new THREE.Vector3(0.45, 0.88, -0.12).normalize();
const PALM_PRESENT = new THREE.Vector3(-0.2, 0.7, 0.68).normalize();
const FINGERS_RETRACTED = new THREE.Vector3(0.15, 0.98, 0.05).normalize();
const PALM_RETRACTED = new THREE.Vector3(-0.9, 0.1, 0.4).normalize();
/** How far the fingers cup around a held panel. */
const HOLD_CURL = 0.35;

type Phase = 'idle' | 'rise' | 'hold' | 'release' | 'withdraw';

interface Machine {
  phase: Phase;
  /** Seconds into the phase. */
  t: number;
  panelId: number;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** The phase time at which the rise curve equals `reveal` — so a rise that
 *  restarts mid-withdraw continues from where the hand is. */
const riseTimeFor = (reveal: number) => {
  let lo = 0;
  let hi: number = HAND_TIMING.rise;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (easeInOut(mid / HAND_TIMING.rise) < reveal) lo = mid;
    else hi = mid;
  }
  return lo;
};

const _cam = new THREE.Vector3();
const _ray = new THREE.Vector3();
const _present = new THREE.Vector3();
const _retracted = new THREE.Vector3();
const _wrist = new THREE.Vector3();
const _f = new THREE.Vector3();
const _p = new THREE.Vector3();
const _x = new THREE.Vector3();
const _z = new THREE.Vector3();
const _anchor = new THREE.Vector3();
const _bufferSize = new THREE.Vector2();

/** Where the ray through an NDC point crosses the plane z = planeZ. */
const unprojectToPlane = (
  camera: THREE.Camera,
  ndc: { x: number; y: number },
  planeZ: number,
  out: THREE.Vector3,
) => {
  camera.getWorldPosition(_cam);
  _ray.set(ndc.x, ndc.y, 0.5).unproject(camera).sub(_cam);
  const t = (planeZ - _cam.z) / (Math.abs(_ray.z) < 1e-6 ? -1e-6 : _ray.z);
  out.copy(_cam).addScaledVector(_ray, t);
};

export function HandSystem() {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);

  const pointsRef = useRef<THREE.Points>(null);
  const cloudRef = useRef<FigureCloud | null>(null);
  const dotWorld = useRef(0.011);
  const machine = useRef<Machine>({ phase: 'idle', t: 0, panelId: -1 });
  const reveal = useRef(0);
  const curl = useRef(0);
  const loading = useRef(false);

  const geo = useMemo(() => {
    const n = HAND.beads;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aNormal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) seed[i] = Math.random();
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
    g.setDrawRange(0, 0);
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);

  const hand = useMemo(() => createHandMaterial(), []);

  /* ---- Bake and spread, the first time the interface becomes a body ----
     There is no hand to show until then, and the transformation gives the
     bake eleven seconds of cover. */
  useEffect(() => {
    let mounted = true;
    const load = () => {
      if (loading.current || cloudRef.current) return;
      loading.current = true;
      void getHandPool(gl)
        .then((pool) => (pool ? selectFigure(pool, HAND.beads, isVisibleHand) : null))
        .then((cloud) => {
          releaseHandPool();
          if (!mounted || !cloud) return;
          (geo.getAttribute('position') as THREE.BufferAttribute).set(cloud.positions);
          (geo.getAttribute('aNormal') as THREE.BufferAttribute).set(cloud.normals);
          (geo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
          (geo.getAttribute('aNormal') as THREE.BufferAttribute).needsUpdate = true;
          geo.setDrawRange(0, cloud.count);
          dotWorld.current = cloud.spacing * HAND.scale * DOT_OVERLAP;
          cloudRef.current = cloud;
          useSystemStore
            .getState()
            .pushLog('FORM', `HAND READY · ${(cloud.count / 1000).toFixed(1)}K POINTS`, 'info');
        })
        .finally(() => {
          loading.current = false;
        });
    };
    if (useEmbodimentStore.getState().active) load();
    const unsubscribe = useEmbodimentStore.subscribe(
      (s) => s.active,
      (active) => {
        if (active) load();
      },
    );
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [gl, geo]);

  /* ---- A panel is asked for: the hand goes to get it ---- */
  useEffect(
    () =>
      useEmbodimentStore.subscribe(
        (s) => (s.panels[0] ? `${s.panels[0].id}|${s.panels[0].openedAt}` : ''),
        (key) => {
          const m = machine.current;
          const h = live.embodiment.hand;
          if (!key) {
            // The panels left with the figure; so does the hand.
            if (m.phase !== 'idle' && m.phase !== 'withdraw') {
              m.phase = 'withdraw';
              m.t = 0;
            }
            h.carrying = false;
            h.panelId = -1;
            return;
          }
          // No hand yet (still baking) or no body to belong to: the panel
          // arrives on its own, as it always did.
          if (!cloudRef.current || live.embodiment.presence < 0.5) return;

          const id = useEmbodimentStore.getState().panels[0].id;
          m.phase = 'rise';
          m.t = riseTimeFor(reveal.current);
          m.panelId = id;
          h.carrying = true;
          h.panelId = id;
          h.valid = false;
          getAudioEngine().play('coalesce');
        },
      ),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const points = pointsRef.current;
    if (!points) return;

    const e = live.embodiment;
    const h = e.hand;
    const m = machine.current;
    const alive = e.presence;

    /* ---- The clock ---- */
    if (alive < 0.5 && m.phase !== 'idle') {
      m.phase = 'idle';
      m.t = 0;
      h.carrying = false;
      h.panelId = -1;
    }

    m.t += dt;
    switch (m.phase) {
      case 'rise':
        reveal.current = easeInOut(Math.min(1, m.t / HAND_TIMING.rise));
        if (m.t >= HAND_TIMING.rise) {
          m.phase = 'hold';
          m.t = 0;
        }
        break;
      case 'hold':
        reveal.current = 1;
        if (m.t >= HAND_TIMING.hold) {
          // Let go. The panel is the DOM's from here; the fingers open.
          m.phase = 'release';
          m.t = 0;
          h.carrying = false;
          getAudioEngine().play('expand');
          live.pulse.strength = 0.4;
        }
        break;
      case 'release':
        reveal.current = 1;
        if (m.t >= HAND_TIMING.release) {
          m.phase = 'withdraw';
          m.t = 0;
        }
        break;
      case 'withdraw':
        reveal.current = 1 - easeInOut(Math.min(1, m.t / HAND_TIMING.withdraw));
        if (m.t >= HAND_TIMING.withdraw) {
          m.phase = 'idle';
          m.t = 0;
          m.panelId = -1;
        }
        break;
      default:
        reveal.current = 0;
    }

    const holding = m.phase === 'rise' || m.phase === 'hold';
    curl.current = damp(curl.current, holding ? HOLD_CURL : 0, holding ? 5 : 7, dt);

    const r = reveal.current;
    points.visible = alive > 0.5 && r > 0.004;
    h.reveal = r;
    h.curl = curl.current;
    if (!points.visible) {
      h.valid = false;
      return;
    }

    /* ---- The rig: one rigid hand, from screen-space targets ---- */
    unprojectToPlane(camera, WRIST_PRESENT, HAND_PLANE_Z, _present);
    unprojectToPlane(camera, WRIST_RETRACTED, HAND_PLANE_Z, _retracted);
    _wrist.lerpVectors(_retracted, _present, r);
    // Swings a little outward on the way up, and settles with a slow bob
    // while it holds — a hand, not a lift.
    _wrist.x += Math.sin(r * Math.PI) * 0.35;
    if (m.phase === 'hold' || m.phase === 'release') {
      _wrist.y += Math.sin(state.clock.elapsedTime * 1.4) * 0.02;
    }

    _f.lerpVectors(FINGERS_RETRACTED, FINGERS_PRESENT, r).normalize();
    _p.lerpVectors(PALM_RETRACTED, PALM_PRESENT, r);
    _z.copy(_p).addScaledVector(_f, -_p.dot(_f)).normalize();
    _x.crossVectors(_f, _z).normalize();

    const s = HAND.scale;
    points.matrix.makeBasis(_x.multiplyScalar(s), _f.multiplyScalar(s), _z.multiplyScalar(s));
    points.matrix.setPosition(_wrist);
    points.matrixWorldNeedsUpdate = true;

    /* ---- Uniforms ---- */
    gl.getDrawingBufferSize(_bufferSize);
    const fov = (camera as THREE.PerspectiveCamera).fov ?? spatial.camera.fov;
    const u = hand.uniforms;
    u.uPointScale.value = _bufferSize.y / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2));
    u.uDotWorld.value = dotWorld.current;
    u.uCurl.value = curl.current;
    // Materialises over the first third of the rise, sparkling into being.
    u.uAlive.value = Math.min(1, r / 0.35);

    /* ---- Where the held panel sits, in screen space ---- */
    _anchor.set(HAND_ANCHOR_LOCAL[0], HAND_ANCHOR_LOCAL[1], HAND_ANCHOR_LOCAL[2]).applyMatrix4(points.matrix);
    _anchor.project(camera);
    h.sx = _anchor.x;
    h.sy = _anchor.y;
    h.valid = true;
  });

  return (
    <points ref={pointsRef} geometry={geo} frustumCulled={false} matrixAutoUpdate={false} visible={false}>
      <primitive object={hand.material} attach="material" />
    </points>
  );
}
