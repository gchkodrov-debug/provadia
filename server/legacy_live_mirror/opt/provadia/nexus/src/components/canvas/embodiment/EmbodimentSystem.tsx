'use client';

/**
 * NEXUS — Embodiment System
 *
 * Everything that renders the human form, in one place:
 *
 *   FORMATION PARTICLES  the particles that leave the cards, converge on the
 *                        core and land on the figure. One buffer for the
 *                        whole journey — the same points that were the title
 *                        of the Markets card become the cheekbone.
 *   EYES                 two faint points of light, ignited last.
 *   ENERGY CORE          the singularity everything compresses into.
 *   LIGHT                one point light, so the figure lights the room.
 *
 * Where the figure's points come from:
 *
 *   mount   →  getFigurePool   bake the bust's surface on the GPU, once
 *   ready   →  selectFigure    Poisson-spread exactly as many points as this
 *                              quality tier has particles for
 *   ready   →  fill aFigure / aNormal on the particle buffer
 *
 * Both steps run in the background, spread across frames, long before
 * anyone asks for a human form. This component owns no clock: it reads
 * `live.embodiment` and derives every uniform from it.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';

import { MODULE_COUNT } from '@/config/modules';
import type { QualityProfile } from '@/config/quality';
import { spatial } from '@/config/design-tokens';
import { driftNoise } from '@/core/animation/noise';
import { damp } from '@/core/animation/Spring';
import { ParticleKind, sampleAllCards } from '@/core/embodiment/cardSampling';
import { getFigurePool, releaseFigurePool } from '@/core/embodiment/figureBake';
import { selectFigure, type FigureCloud } from '@/core/embodiment/figureSelect';
import {
  CORE_POSITION,
  EYES_LOCAL,
  FIGURE,
  POSE_CHUNK,
  applyPose,
  createPoseUniforms,
} from '@/core/embodiment/humanoid';
import { registerEmbodimentPreparer } from '@/core/embodiment/timeline';
import { createFormationMaterial } from '@/core/rendering/materials/FormationMaterial';
import { NOISE_CHUNK } from '@/core/rendering/shaders/common';
import { createSlotTransform, solveSlot } from '@/core/scene/orbit';
import { live } from '@/stores/liveState';
import { useEmbodimentStore } from '@/stores/useEmbodimentStore';
import { useSystemStore } from '@/stores/useSystemStore';

/** Share of the particle budget that is ambient — from the room, not the cards. */
const STREAM_SHARE = 0.05;
/** One particle in this many lands early, as the scaffold. */
const SCAFFOLD_EVERY = 7;
/**
 * Dot diameter as a multiple of the Poisson spacing. Beads must cover the
 * surfaces seen head-on — the face, the front of the chest — where there is
 * no foreshortening to close the interstices. As flat discs, 1.28 to 1.6 all
 * left dark cracks there. Drawn as sphere impostors (see FormationMaterial)
 * they can overlap far more without fusing: neighbours meet along curved,
 * shaded seams, so 1.9 closes every gap and each bead still reads as a dot.
 */
const DOT_OVERLAP = 1.9;

interface EmbodimentSystemProps {
  profile: QualityProfile;
}

/* ------------------------------------------------------------------ */
/* Energy core                                                         */
/* ------------------------------------------------------------------ */

const coreVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/* Not a fireball. A very small, very bright point with a soft field around
   it and a fine structure inside — concentrated intelligence, not fire. */
const coreFragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uIntensity;
  uniform vec3  uColor;
  uniform vec3  uColorHot;

  varying vec2 vUv;

  ${NOISE_CHUNK}

  void main() {
    float energy = uIntensity;
    if (energy < 0.004) discard;

    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);
    float a = atan(p.y, p.x);

    float point = exp(-d * d * 260.0) * 3.0;
    float inner = exp(-d * 18.0) * 0.8;
    float halo = exp(-d * 4.0) * 0.5;

    float r = 0.34 + 0.04 * sin(uTime * 2.1);
    float ring = exp(-abs(d - r) * 28.0) * 0.6 * (0.6 + 0.4 * sin(a * 6.0 + uTime * 3.0));

    float n = noise3(vec3(p * 9.0, uTime * 0.8));
    float spark = smoothstep(0.68, 0.9, n) * exp(-d * 3.0) * 0.8;

    vec3 col = (uColorHot * (point + inner) + uColor * (halo + ring + spark)) * energy;
    float alpha = (point + inner + halo * 0.6 + ring + spark) * min(1.0, energy);

    if (alpha < 0.003) discard;
    gl_FragColor = vec4(col, min(alpha, 1.0));
    #include <colorspace_fragment>
  }
`;

/* ------------------------------------------------------------------ */
/* Eyes                                                                */
/* ------------------------------------------------------------------ */

const eyeVertex = /* glsl */ `
  uniform float uPointScale;
  ${POSE_CHUNK}

  void main() {
    vec3 world = bustToWorld(bustPose(position));
    vec4 mv = viewMatrix * vec4(world, 1.0);
    gl_Position = projectionMatrix * mv;
    // A ~6 cm sprite in world space: a glint, not a lamp.
    gl_PointSize = clamp(0.06 * uPointScale / max(-mv.z, 0.3), 2.0, 40.0);
  }
`;

/* Faint on purpose. Bright eyes on a face made of light immediately read as
   a robot; two soft points just inside the sockets read as attention. */
const eyeFragment = /* glsl */ `
  precision highp float;
  uniform float uIgnite;
  uniform float uLevel;
  uniform vec3  uColorHot;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float point = exp(-d * d * 70.0);
    float glow = exp(-d * 9.0) * 0.22;
    float alpha = (point + glow) * uIgnite * (0.5 + uLevel * 0.35);
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(uColorHot, alpha);
    #include <colorspace_fragment>
  }
`;

/* ------------------------------------------------------------------ */

const _bufferSize = new THREE.Vector2();

/** Selections per particle count. The pool never changes within a page, so a
 *  tier that has been selected once is instant to return to. */
const clouds = new Map<number, FigureCloud>();

/** How long after the room comes up before the figure is baked in the background. */
const BAKE_DELAY_MS = 20_000;

export function EmbodimentSystem({ profile }: EmbodimentSystemProps) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  /* The particle count follows the quality tier — but never mid-transformation.
     The adaptive monitor can step the tier while eleven seconds of choreography
     run; rebuilding the buffer then dropped every particle's figure point and
     collapsed the face into a cluster until a new selection caught up. A tier
     change while embodied is applied when the ring returns. */
  const [count, setCount] = useState(profile.embodimentParticles);
  useEffect(() => {
    const next = profile.embodimentParticles;
    if (next === count) return;
    if (!useEmbodimentStore.getState().active) {
      setCount(next);
      return;
    }
    return useEmbodimentStore.subscribe(
      (s) => s.active,
      (active) => {
        if (!active) setCount(next);
      },
    );
  }, [profile.embodimentParticles, count]);

  /* Particles that belong to a card (and to a fixed point on the figure),
     rounded so every card gets an identical block. The rest are streams. */
  const figureCount = Math.floor((count * (1 - STREAM_SHARE)) / MODULE_COUNT) * MODULE_COUNT;

  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const attend = useRef(0);
  /** Jaw openness before it is stepped — see the frame loop. */
  const mouthRaw = useRef(0);
  const dotWorld = useRef(0.011);

  const [cloud, setCloud] = useState<FigureCloud | null>(null);
  /** The bake waits until NEXUS has been idle a while — or a transformation is asked for. */
  const [bakeWanted, setBakeWanted] = useState(false);

  /* ---- 1. Bake the surface, when it is wanted ----
     The bake used to run on every launch, at the busiest moment of the boot,
     and its million-point pool (~25 MB) was then kept for the life of the
     page whether or not anyone ever said "transform". Now it starts once the
     room has been up for a while, or immediately if a transformation is
     requested first; and the pool is released the moment the figure has been
     selected from it. A later tier change simply bakes again. */
  useEffect(() => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
      .requestIdleCallback;
    const timer = window.setTimeout(() => {
      if (idle) idle(() => setBakeWanted(true), { timeout: 5000 });
      else setBakeWanted(true);
    }, BAKE_DELAY_MS);
    // A transformation that starts first pulls the bake forward.
    const unsubscribe = useEmbodimentStore.subscribe(
      (s) => s.active,
      (active) => {
        if (active) setBakeWanted(true);
      },
    );
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  /* ---- 2. Spread exactly `figureCount` points over it ---- */
  useEffect(() => {
    if (!bakeWanted) return;
    const cached = clouds.get(figureCount);
    if (cached) {
      setCloud(cached);
      return;
    }
    let mounted = true;
    void getFigurePool(gl).then(async (pool) => {
      if (!pool) return;
      const result = await selectFigure(pool, figureCount);
      // The selection is all the figure needs; let the pool go.
      releaseFigurePool();
      // Only the current tier's cloud is worth keeping.
      clouds.clear();
      clouds.set(figureCount, result);
      if (!mounted) return;
      setCloud(result);
      useSystemStore
        .getState()
        .pushLog(
          'FORM',
          `FIGURE READY · ${Math.round(result.count / 1000)}K POINTS · ${(result.spacing * FIGURE.scale * 1000).toFixed(1)}MM`,
          'info',
        );
    });
    return () => {
      mounted = false;
    };
  }, [bakeWanted, figureCount, gl]);

  /* ---- Particle buffers ----
     Figure-independent data is filled here. The figure keyframe is filled
     when selection completes; card keyframes when a transformation starts. */
  const formation = useMemo(() => {
    const n = count;
    const source = new Float32Array(n * 3);
    const card = new Float32Array(n);
    const coreOff = new Float32Array(n * 3);
    const figure = new Float32Array(n * 3);
    const normal = new Float32Array(n * 3);
    const layer = new Float32Array(n);
    const delay = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    const kind = new Float32Array(n);
    const color = new Float32Array(n * 3);

    for (let i = 0; i < n; i++) {
      layer[i] = i % SCAFFOLD_EVERY === 0 ? 0 : 1;
      seed[i] = Math.random();
      delay[i * 3 + 1] = Math.random();
      delay[i * 3 + 2] = Math.random();
      normal[i * 3 + 2] = 1;

      const u = Math.random() * 2 - 1;
      const phi = Math.random() * Math.PI * 2;
      // Streams get a wider spread at the core, so the singularity has a corona.
      const rr = (0.03 + Math.cbrt(Math.random()) * 0.11) * (i >= figureCount ? 3 : 1);
      const s = Math.sqrt(1 - u * u);
      coreOff[i * 3] = Math.cos(phi) * s * rr;
      coreOff[i * 3 + 1] = u * rr;
      coreOff[i * 3 + 2] = Math.sin(phi) * s * rr;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(source, 3));
    geo.setAttribute('aSource', new THREE.BufferAttribute(source, 3));
    geo.setAttribute('aCard', new THREE.BufferAttribute(card, 1));
    geo.setAttribute('aCoreOff', new THREE.BufferAttribute(coreOff, 3));
    geo.setAttribute('aFigure', new THREE.BufferAttribute(figure, 3));
    geo.setAttribute('aNormal', new THREE.BufferAttribute(normal, 3));
    geo.setAttribute('aLayer', new THREE.BufferAttribute(layer, 1));
    geo.setAttribute('aDelay', new THREE.BufferAttribute(delay, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geo.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 80);
    geo.setDrawRange(0, 0);

    return { geo, count: n, figureCount, source, card, figure, normal, delay, kind, color };
  }, [count, figureCount]);

  /* ---- 3. Land the figure keyframe on the buffer ---- */
  useEffect(() => {
    if (!cloud) return;
    const { geo, figure, normal } = formation;

    /* Normally the cloud was selected for exactly this buffer. If it was not
       — the tier changed and a new selection is still running — the previous
       cloud is thinned or repeated to fit, so the figure is never left
       without its points in the meantime. The cloud is already shuffled, so
       taking a prefix thins it uniformly. */
    const n = Math.min(cloud.count, formation.figureCount);
    figure.set(cloud.positions.subarray(0, n * 3));
    normal.set(cloud.normals.subarray(0, n * 3));

    // Padding, then streams: random points on the figure rather than owned ones.
    for (let i = n; i < formation.count; i++) {
      /* Front-facing targets only. A stream aimed at the back of the head
         flies across the face carrying that point's shadow colour, and reads
         as a dark speck on the skin. */
      let k = ((Math.random() * cloud.count) | 0) * 3;
      for (let tries = 0; tries < 8 && cloud.normals[k + 2] < 0.25; tries++) {
        k = ((Math.random() * cloud.count) | 0) * 3;
      }
      figure[i * 3] = cloud.positions[k];
      figure[i * 3 + 1] = cloud.positions[k + 1];
      figure[i * 3 + 2] = cloud.positions[k + 2];
      normal[i * 3] = cloud.normals[k];
      normal[i * 3 + 1] = cloud.normals[k + 1];
      normal[i * 3 + 2] = cloud.normals[k + 2];
    }

    (geo.getAttribute('aFigure') as THREE.BufferAttribute).needsUpdate = true;
    (geo.getAttribute('aNormal') as THREE.BufferAttribute).needsUpdate = true;
    // A thinned cloud has wider spacing; the beads grow to keep touching.
    dotWorld.current =
      cloud.spacing * FIGURE.scale * DOT_OVERLAP * Math.sqrt(Math.max(1, cloud.count / formation.figureCount));
  }, [cloud, formation]);

  useEffect(() => () => formation.geo.dispose(), [formation]);

  /* ---- Materials ---- */
  const particles = useMemo(() => createFormationMaterial(CORE_POSITION), []);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColor: { value: new THREE.Color('#8fbfff') },
      uColorHot: { value: new THREE.Color('#fdf6ef') },
    }),
    [],
  );

  const eyes = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([...EYES_LOCAL[0], ...EYES_LOCAL[1]]), 3),
    );
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(...CORE_POSITION), 4);
    const uniforms = {
      ...createPoseUniforms(),
      uPointScale: { value: 1000 },
      uIgnite: { value: 0 },
      uLevel: { value: 0 },
      uColorHot: { value: new THREE.Color('#d8ecff') },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: eyeVertex,
      fragmentShader: eyeFragment,
      uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    return { geo, material, uniforms };
  }, []);

  useEffect(
    () => () => {
      particles.material.dispose();
      eyes.geo.dispose();
      eyes.material.dispose();
    },
    [particles, eyes],
  );

  /* ---- Preparer: sample the cards as they are right now ---- */
  const prepare = useMemo(
    () => () => {
      const { geo, source, card, delay, kind, color } = formation;
      const perCard = formation.figureCount / MODULE_COUNT;
      const samples = sampleAllCards(perCard);

      /* Dissolve order: the cards behind the user go first, the one in front
         last, so the eye is led from the periphery into the centre. */
      const slot = createSlotTransform();
      for (let c = 0; c < MODULE_COUNT; c++) {
        solveSlot(c, live.carouselAngle, slot, { radius: spatial.orbitRadius * live.gestures.spread });
        live.embodiment.cardDelay[c] = (1 - slot.backness) * 0.5;
      }

      let i = 0;
      for (let c = 0; c < samples.length; c++) {
        const s = samples[c];
        const cardDelay = live.embodiment.cardDelay[c];
        for (let k = 0; k < perCard; k++, i++) {
          const from = Math.min(k, s.count - 1);
          source[i * 3] = s.positions[from * 3];
          source[i * 3 + 1] = s.positions[from * 3 + 1];
          source[i * 3 + 2] = s.positions[from * 3 + 2];
          card[i] = c;
          kind[i] = s.kinds[from];
          color[i * 3] = s.colors[from * 3];
          color[i * 3 + 1] = s.colors[from * 3 + 1];
          color[i * 3 + 2] = s.colors[from * 3 + 2];
          delay[i * 3] = cardDelay + Math.random() * 0.12;
        }
      }

      /* Ambient streams: the room's own light, drawn in from every direction. */
      for (; i < formation.count; i++) {
        const u = Math.random() * 2 - 1;
        const phi = Math.random() * Math.PI * 2;
        const s = Math.sqrt(1 - u * u);
        const r = 7 + Math.random() * 9;
        source[i * 3] = CORE_POSITION[0] + Math.cos(phi) * s * r;
        source[i * 3 + 1] = CORE_POSITION[1] + u * r * 0.45;
        source[i * 3 + 2] = CORE_POSITION[2] + Math.sin(phi) * s * r;
        card[i] = -1;
        kind[i] = ParticleKind.Stream;
        color[i * 3] = 0.55;
        color[i * 3 + 1] = 0.7;
        color[i * 3 + 2] = 0.95;
        delay[i * 3] = Math.random() * 0.5;
      }

      geo.setDrawRange(0, formation.count);
      for (const name of ['position', 'aSource', 'aCard', 'aKind', 'aColor', 'aDelay']) {
        (geo.getAttribute(name) as THREE.BufferAttribute).needsUpdate = true;
      }
    },
    [formation],
  );

  useEffect(() => registerEmbodimentPreparer(prepare), [prepare]);

  /* If the quality tier changes mid-transformation the buffers were rebuilt
     empty; refill them from the current cards rather than showing nothing. */
  useEffect(() => {
    if (live.embodiment.active) prepare();
  }, [prepare]);

  /* ---- Frame ---- */
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const e = live.embodiment;
    const group = groupRef.current;
    if (!group) return;

    group.visible = e.active;
    if (!e.active) return;

    const t = state.clock.elapsedTime;
    const alive = e.presence;
    const level = live.assistant.level;
    const dpr = Math.min(state.viewport.dpr ?? 1, 2);

    /* Pixels per metre at one metre, for world-sized dots. */
    gl.getDrawingBufferSize(_bufferSize);
    const fov = (camera as THREE.PerspectiveCamera).fov ?? spatial.camera.fov;
    const pointScale = _bufferSize.y / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2));

    /* ---- The living pose ----
       Small, slow, and *caused*: the head follows the user's hand, turns
       toward a panel it has presented, and lifts a little when it speaks. */
    const pose = e.pose;
    const cx = live.cursor.active ? live.cursor.sx : 0;
    const cy = live.cursor.active ? live.cursor.sy : 0;
    const panels = useEmbodimentStore.getState().panels.length > 0 ? 1 : 0;
    attend.current = damp(attend.current, panels, 2.2, dt);

    pose.breath = Math.sin(t * 1.15);
    pose.headYaw = damp(
      pose.headYaw,
      driftNoise.noise2D(t * 0.09, 9.7) * 0.08 + cx * 0.18 + attend.current * 0.3,
      2.6,
      dt,
    );
    pose.headPitch = damp(
      pose.headPitch,
      driftNoise.noise2D(t * 0.08, 4.2) * 0.035 - cy * 0.05 - level * 0.03 + attend.current * 0.02,
      2.6,
      dt,
    );

    /* ---- The mouth ----
       Openness follows the voice: quick to open, slower to close, and held
       to a few discrete steps so it moves like a mechanism rather than a
       membrane. Silence closes it; nothing moves when nothing is said. */
    const open = Math.min(1, Math.max(0, (level - 0.05) / 0.32));
    mouthRaw.current = damp(mouthRaw.current, open, open > mouthRaw.current ? 34 : 16, dt);
    const stepped = Math.round(mouthRaw.current * 5) / 5;
    pose.mouth = (mouthRaw.current + (stepped - mouthRaw.current) * 0.6) * alive;

    /* ---- Card matrices → particle sources, while any could be on a card ---- */
    if (e.journey < 1.05) {
      const mats = particles.uniforms.uCardMatrix.value;
      for (let c = 0; c < MODULE_COUNT; c++) mats[c].fromArray(e.cardMatrices, c * 16);
    }

    const pu = particles.uniforms;
    pu.uTime.value = t;
    pu.uJourney.value = e.journey;
    pu.uPixelRatio.value = dpr;
    pu.uPointScale.value = pointScale;
    pu.uDotWorld.value = dotWorld.current;
    pu.uLevel.value = level;
    applyPose(pu, pose, alive);

    /* ---- Core: the singularity, gone once the figure has taken its energy ---- */
    const coreEnergy = e.core * (1 - alive);
    coreUniforms.uTime.value = t;
    coreUniforms.uIntensity.value = coreEnergy;
    const core = coreRef.current;
    if (core) {
      core.quaternion.copy(camera.quaternion);
      core.scale.setScalar(0.95 * (0.55 + e.core * 0.45));
      core.visible = coreEnergy > 0.004;
    }

    /* ---- Eyes ---- */
    const eu = eyes.uniforms;
    eu.uPointScale.value = pointScale;
    eu.uIgnite.value = e.eyes * (0.6 + alive * 0.4);
    eu.uLevel.value = level;
    applyPose(eu, pose, alive);

    /* ---- Light ---- */
    const light = lightRef.current;
    if (light) {
      light.intensity = e.core * 70 + alive * (16 + level * 26);
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <points geometry={formation.geo} frustumCulled={false}>
        <primitive object={particles.material} attach="material" />
      </points>

      <points geometry={eyes.geo} frustumCulled={false} renderOrder={44}>
        <primitive object={eyes.material} attach="material" />
      </points>

      <mesh ref={coreRef} position={CORE_POSITION} frustumCulled={false} renderOrder={43} visible={false}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          vertexShader={coreVertex}
          fragmentShader={coreFragment}
          uniforms={coreUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <pointLight
        ref={lightRef}
        position={CORE_POSITION}
        intensity={0}
        distance={18}
        decay={2}
        color="#cfe0ff"
      />
    </group>
  );
}
