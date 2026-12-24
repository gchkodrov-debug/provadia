'use client';

/**
 * NEXUS — Holographic Module Card
 *
 * Six states, one render path. Every state difference is expressed as a spring
 * value fed into shared uniforms and transforms — never as a branch in the
 * scene graph, which is what keeps 10 cards at 10 draw-call groups regardless
 * of what the user is doing.
 *
 *   idle      dead still in its slot, dim frame
 *   focused   at the front of the ring, brighter, faces the viewer squarely
 *   hovered   frame energises, brackets extend, a touch of lift
 *   selected  energy pulse ring, sustained glow, counter-rotating border comet
 *   expanded  leaves the ring, presents flat to the camera, content sharpens
 *   dragging  follows the hand (retained for callers; no gesture binds it)
 *
 * Feedback is carried by light, not by motion. A card acknowledges the hand
 * with its frame and its glow; it does not lean, bob or jump toward it. The
 * only things that move a card are the ring turning, the card being opened,
 * and a presentation — each of them asked for.
 *
 * Transform authority is layered:
 *   hand (held) > expanded > orbit slot
 *
 * And one thing that is not a state: DISINTEGRATION. When NEXUS takes a human
 * form, every card turns toward the centre, loses its glass and erodes into
 * particles that are pulled into the core. The card publishes its world
 * matrix each frame so the particle system can place those particles exactly
 * where the face pixels were — the continuity that makes "the cards became
 * the human" legible.
 */

import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { useSpring } from '@react-spring/three';

import type { ModuleDefinition } from '@/config/modules';
import { palette, spatial, springs } from '@/config/design-tokens';
import { HoloFrameMaterialImpl, type HoloFrameMaterialType } from '@/core/rendering/materials/HoloFrameMaterial';
import { FaceMaterialImpl, type FaceMaterialType } from '@/core/rendering/materials/FaceMaterial';
import { createFaceTexture } from '@/core/rendering/cardFace';
import { cardNoise } from '@/core/animation/noise';
import { Spring3, damp } from '@/core/animation/Spring';
import { CORE_POSITION } from '@/core/embodiment/humanoid';
import { createSlotTransform, cursorToWorld, solveSlot } from '@/core/scene/orbit';
import { live } from '@/stores/liveState';
import { deriveFace } from '@/core/data/derive';
import { useDataStore } from '@/stores/useDataStore';
import { useInteractionStore, type CardState } from '@/stores/useInteractionStore';
import type { QualityProfile } from '@/config/quality';

const { width: W, height: H, depth: D, radius: R } = spatial.card;

/** Distance in front of the camera at which a grabbed card is held.
 *  Far enough that the card never engulfs the frame — you must still be able
 *  to see the ring you are pulling it out of. */
const HOLD_DISTANCE = 5.5;

interface HoloCardProps {
  module: ModuleDefinition;
  index: number;
  profile: QualityProfile;
}

/* Scratch objects — module scope so all cards share them. Safe because every
   card's frame work is synchronous and completes before the next begins. */
const _slot = createSlotTransform();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _target = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _camPos = new THREE.Vector3();
const _camQuat = new THREE.Quaternion();
const _fwd = new THREE.Vector3();
const _out = new THREE.Vector3();
const _outQuat = new THREE.Quaternion();
const _lookM = new THREE.Matrix4();
const _lookQ = new THREE.Quaternion();
const _up = new THREE.Vector3(0, 1, 0);
const _core = new THREE.Vector3(...CORE_POSITION);

/** Centre-of-ring gold. Module-level so it is allocated once, not per frame. */
const GOLD = new THREE.Color(palette.gold.primary);

function HoloCardImpl({ module, index, profile }: HoloCardProps) {
  const { camera } = useThree();

  const groupRef = useRef<THREE.Group>(null);
  const contentRef = useRef<THREE.Group>(null);
  const frameRef = useRef<HoloFrameMaterialType>(null);
  const faceRef = useRef<FaceMaterialType>(null);
  const glassRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const substrateRef = useRef<THREE.Mesh>(null);
  const rearRef = useRef<THREE.Mesh>(null);
  /* Warning state, taken from the LIVE feed rather than the skeleton — see the
     paint effect below. */
  const warnRef = useRef(0);

  /** Continuous position spring. */
  const posSpring = useMemo(() => new Spring3([0, 0, 0], springs.drag), []);
  const seed = useMemo(() => index * 37.13 + 5.7, [index]);

  const pulseRef = useRef(0);
  /** Decaying ripple impulse + where it started, in card-local space. */
  const rippleRef = useRef(0);
  const rippleOrigin = useMemo(() => new THREE.Vector2(0, 0), []);
  const lastStateRef = useRef<CardState>('idle');
  const wasDraggingRef = useRef(false);

  /* ---------------- Face texture ---------------- */
  /* Keyed on `module` alone. This texture used to also depend on
     `profile.anisotropy`, so every adaptive-quality tier change recreated the
     canvas and GPU texture from scratch — forcing a visible revert to the
     pre-fetch skeleton text for one frame while the live-data effect below
     caught up. The value that dependency fed into was already hardcoded to a
     constant 16 regardless of tier (see cardFace.ts), so the churn bought
     nothing. Quality tier no longer touches this texture's lifecycle at all. */
  const face = useMemo(() => createFaceTexture(module), [module]);

  useEffect(() => () => face.texture.dispose(), [face]);

  /* ---------------- Live data → face ----------------
     Phase 3: the face is a view onto the module's real feed. Redrawing is a
     canvas rasterise plus a texture upload, so it is driven by *data arrival*
     and expansion, never by the frame loop. */
  useEffect(() => {
    const paint = () => {
      const envelope = useDataStore.getState().get(module.id);
      const expanded = useInteractionStore.getState().expandedId === module.id;
      const derived = deriveFace(module.id, envelope);
      face.redraw(expanded, derived);

      /* Warning state follows the live feed.
         It used to be read from `module.stats` — the pre-fetch SKELETON in
         modules.ts — so Markets was permanently "VOL HIGH" and Projects
         permanently "BLOCKED 01", regardless of what the real feed said. Two
         cards were therefore stuck in a warning tint forever, driven by
         placeholder data that Phase 3 exists to delete. Falling back to the
         skeleton only until the first fetch resolves keeps the card honest. */
      warnRef.current = derived
        ? derived.stats.some((s) => s.warn)
          ? 1
          : 0
        : module.stats.some((s) => s.warn)
          ? 1
          : 0;
    };

    paint();

    const unsubData = useDataStore.subscribe(
      (s) => s.modules[module.id],
      () => paint(),
    );

    const unsubExpand = useInteractionStore.subscribe(
      (s) => s.expandedId === module.id,
      () => paint(),
    );

    // `system` and `music` change continuously; a slow repaint keeps their
    // faces honest without burning a texture upload every frame.
    const isLive = module.id === 'system' || module.id === 'music';
    const timer = isLive ? window.setInterval(paint, 1000) : 0;

    return () => {
      unsubData();
      unsubExpand();
      if (timer) window.clearInterval(timer);
    };
  }, [face, module.id]);

  /* ---------------- State-driven springs (React Spring) ---------------- */
  // Declarative, physical transitions between the six card states. Read with
  // .get() inside useFrame so state changes never trigger a React re-render.
  const [spring, api] = useSpring(() => ({
    hover: 0,
    select: 0,
    expand: 0,
    drag: 0,
    glow: 0.18,
    lift: 0,
    scale: 1,
    config: springs.hover,
  }));

  /* ---------------- React to interaction state ---------------- */
  useEffect(() => {
    const apply = (state: CardState) => {
      const previous = lastStateRef.current;
      lastStateRef.current = state;

      // Emit a one-shot energy pulse the moment a card becomes selected.
      if (state === 'selected' && previous !== 'selected') pulseRef.current = 1;
      if (state === 'expanded' && previous !== 'expanded') pulseRef.current = 1;

      /* Phase 4 — ripple on contact.
         Fired when the cursor first lands on the card, from the point it
         landed. Hovering the top-left corner ripples from the top-left. */
      if (state === 'hovered' && previous !== 'hovered') {
        rippleRef.current = 1;
        rippleOrigin.set(
          THREE.MathUtils.clamp(live.cursor.sx * (W / 2), -W / 2, W / 2),
          THREE.MathUtils.clamp(live.cursor.sy * (H / 2), -H / 2, H / 2),
        );
      }

      switch (state) {
        case 'idle':
          api.start({ hover: 0, select: 0, expand: 0, drag: 0, glow: 0.16, lift: 0, scale: 1, config: springs.collapse });
          break;
        case 'focused':
          api.start({ hover: 0, select: 0, expand: 0, drag: 0, glow: 0.42, lift: 0.03, scale: 1.03, config: springs.hover });
          break;
        case 'hovered':
          api.start({ hover: 1, select: 0, expand: 0, drag: 0, glow: 0.72, lift: 0.06, scale: 1.03, config: springs.hover });
          break;
        case 'selected':
          api.start({ hover: 1, select: 1, expand: 0, drag: 0, glow: 0.92, lift: 0.1, scale: 1.06, config: springs.select });
          break;
        case 'expanded':
          api.start({ hover: 0, select: 1, expand: 1, drag: 0, glow: 1, lift: 0, scale: 1.12, config: springs.expand });
          break;
        case 'dragging':
          api.start({ hover: 1, select: 1, expand: 0, drag: 1, glow: 1, lift: 0.1, scale: 1.05, config: springs.drag });
          break;
      }
    };

    apply(useInteractionStore.getState().stateOf(module.id, index));

    return useInteractionStore.subscribe(
      (s) => `${s.draggingId}|${s.expandedId}|${s.selectedId}|${s.hoveredId}|${s.focusIndex}`,
      () => apply(useInteractionStore.getState().stateOf(module.id, index)),
    );
  }, [api, module.id, index]);

  /* ---------------- Seed the transform ----------------
     Without this the spring starts at the origin and the card visibly flies in
     from the centre of the room on mount. */
  useEffect(() => {
    solveSlot(index, 0, _slot);
    posSpring.reset(_slot.position.x, _slot.position.y, _slot.position.z);
  }, [index, posSpring]);

  /* ---------------- Frame ---------------- */
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const store = useInteractionStore.getState();

    const isDragging = store.draggingId === module.id;
    const isExpanded = store.expandedId === module.id;

    const hover = spring.hover.get();
    const select = spring.select.get();
    const expand = spring.expand.get();
    const drag = spring.drag.get();
    const glow = spring.glow.get();
    const lift = spring.lift.get();
    const scale = spring.scale.get();

    /* ---- Independent idle float ----
       Each card gets its own noise stream, so the ring reads as floating panes
       rather than machinery moving in unison.

       Gated on `live.motion.cardFloat`, which is off by default. Constant
       ambient drift is lovely to look at and actively hostile to use: a card
       you are trying to read or reach for should not be moving under you, and
       card float compounding with camera drift produced apparent motion that
       no input had asked for. When the gate is 0 this collapses to exactly
       zero offset — the cards sit dead still in their slots and only ever move
       because something moved them. */
    const ambient = live.motion.cardFloat;
    const freezeScale = 1 - live.freezeAmount * 0.94;
    const ft = t * freezeScale;

    let floatY = 0;
    let floatX = 0;
    let floatZ = 0;
    let tiltX = 0;
    let tiltZ = 0;

    if (ambient > 0.001) {
      floatY =
        (cardNoise.noise2D(ft * 0.18, seed) * 0.14 + Math.sin(ft * 0.42 + seed) * 0.045) * ambient;
      floatX = cardNoise.noise2D(ft * 0.14, seed + 31.1) * 0.09 * ambient;
      floatZ = cardNoise.noise2D(ft * 0.12, seed + 77.3) * 0.07 * ambient;
      tiltX = cardNoise.noise2D(ft * 0.16, seed + 11.7) * 0.05 * ambient;
      tiltZ = cardNoise.noise2D(ft * 0.13, seed + 53.9) * 0.045 * ambient;
    }

    /* ---- Cinematic participation ----
       During an assistant-driven presentation the target card is lifted out of
       the ring's visual hierarchy and everything else steps back, so attention
       lands before the card has finished travelling. */
    const cine = live.cinematic.active;
    const isCineTarget = live.cinematic.targetIndex === index;
    const cineFocus = isCineTarget ? cine : 0;
    // Unrelated cards recede and dim. Squared so the falloff is gentle at low
    // envelope values and only really bites at the peak of the sequence.
    const cineRecede = cine > 0.001 && !isCineTarget ? cine * cine : 0;
    /* Kept moderate deliberately. An earlier pass dimmed the ring by 62%, which
       — stacked with the vignette boost and the world morph that a module open
       also triggers — dropped the whole frame to near-black. The intent is
       "everything else steps back", not "cut to black": the ring should stay
       legible so the user can still see where the subject came from. */

    /* ---- Disintegration ----
       Per-card progress through the global dissolve, staggered by the delay
       the particle system assigned at the moment of the command, and eased
       with the same quintic the particles use — so the face erodes exactly as
       its particles depart. */
    const emb = live.embodiment;
    let dissolve = 0;
    if (emb.active) {
      const delay = emb.cardDelay[index];
      const raw = Math.min(1, Math.max(0, (emb.dissolve - delay) / Math.max(0.08, 1 - delay)));
      dissolve = raw * raw * raw * (raw * (raw * 6 - 15) + 10);
    }

    /* ---- Resolve the orbit slot ---- */
    solveSlot(index, live.carouselAngle, _slot, {
      // Two-hand group/split physically resizes the ring around the user.
      radius: spatial.orbitRadius * live.gestures.spread,
      height: spatial.orbitHeight,
      floatY: floatY + lift,
      floatX,
      floatZ,
      tilt: { x: tiltX, y: 0, z: tiltZ },
    });

    // Cards behind the user recede and dim — they should never fight for
    // attention, and it saves overdraw. A cinematic pushes everything that is
    // not the subject further down the same axis.
    const behind = _slot.backness;
    const presence = (1 - Math.pow(behind, 1.7) * 0.72) * (1 - cineRecede * 0.34);

    /* ---- Centre-of-ring focus ----
       Drives the gold. Taken from `centrality` rather than the discrete
       `focused` card state so it is *continuous*: gold flows into a card as it
       rotates to the front and drains out as it leaves, which makes a swipe
       read as attention moving. A boolean state flip would pop.

       Raised to a power so the falloff is sharp — `centrality` is still ~0.5
       for the cards either side of front, and three simultaneously gold cards
       would defeat the entire point of marking one. */
    const focusAmount = Math.pow(_slot.centrality, 3.2);

    /* ---- Choose the transform authority ---- */
    let targetPos = _slot.position;
    let targetQuat = _slot.quaternion;

    if (isDragging) {
      /* ---- HELD: follow the hand with deliberate lag ---- */

      const cx = live.cursor.sx;
      const cy = live.cursor.sy;
      cursorToWorld(camera, cx, cy, HOLD_DISTANCE, _target);

      posSpring.setConfig(springs.drag);
      posSpring.set(_target.x, _target.y, _target.z);
      posSpring.update(dt);

      _pos.set(posSpring.x.value, posSpring.y.value, posSpring.z.value);

      // Face the camera, banked into the direction of travel. The bank is what
      // makes a dragged card feel like it has mass.
      camera.getWorldQuaternion(_camQuat);
      const bankZ = THREE.MathUtils.clamp(-posSpring.x.velocity * 0.062, -0.28, 0.28);
      const bankX = THREE.MathUtils.clamp(posSpring.y.velocity * 0.05, -0.2, 0.2);
      _euler.set(bankX, 0, bankZ, 'YXZ');
      _quat.setFromEuler(_euler);
      _quat.premultiply(_camQuat);

      targetPos = _pos;
      targetQuat = _quat;
      wasDraggingRef.current = true;
    } else {
      if (wasDraggingRef.current) wasDraggingRef.current = false;

      if (expand > 0.001) {
        /* ---- EXPANDED: present flat to the camera ---- */
        camera.getWorldPosition(_camPos);
        camera.getWorldQuaternion(_camQuat);
        camera.getWorldDirection(_fwd);

        _target.copy(_camPos).addScaledVector(_fwd, spatial.expandedDistance);
        // Expanded cards float with a much gentler amplitude — they are being read.
        _target.y += floatY * 0.25;

        _pos.copy(_slot.position).lerp(_target, expand);
        _quat.copy(_slot.quaternion).slerp(_camQuat, expand);

        posSpring.reset(_pos.x, _pos.y, _pos.z);
        targetPos = _pos;
        targetQuat = _quat;
      } else {
        /* ---- ORBIT ---- */
        posSpring.setConfig(springs.orbit);
        posSpring.set(_slot.position.x, _slot.position.y, _slot.position.z);
        posSpring.update(dt);
        _pos.set(posSpring.x.value, posSpring.y.value, posSpring.z.value);
        targetPos = _pos;
        targetQuat = _slot.quaternion;
      }
    }

    /* ---- Disintegrating: drawn toward the core and turned to face it ----
       The card does not fly — it is *pulled*. A short travel and a partial
       turn, so the erosion reads as the card being taken, while the particles
       carry the actual distance. */
    _out.copy(targetPos);
    _outQuat.copy(targetQuat);
    if (dissolve > 0.001) {
      _out.lerp(_core, dissolve * 0.14);
      _lookM.lookAt(_core, _out, _up);
      _lookQ.setFromRotationMatrix(_lookM);
      _outQuat.slerp(_lookQ, dissolve * 0.7);
    }

    const group = groupRef.current;
    if (group) {
      group.position.copy(_out);
      group.quaternion.copy(_outQuat);

      /* The subject swells a little as it is presented and the rest of the ring
         contracts — a depth cue that arrives before the card has travelled, so
         the eye knows where to go early in the move. */
      const s =
        scale *
        (0.94 + presence * 0.06) *
        (1 + cineFocus * 0.06 - cineRecede * 0.08) *
        (1 - dissolve * 0.12);
      group.scale.setScalar(damp(group.scale.x, s, 9, dt));
      group.visible = presence > 0.06 && dissolve < 0.995;

      /* Publish the world matrix for the particle system. Card-local particle
         sources are transformed by exactly this, so they sit on the face. */
      if (emb.active) {
        group.updateMatrixWorld(true);
        group.matrixWorld.toArray(emb.cardMatrices, index * 16);
      }
    }

    /* ---- Hover tilt toward the viewer ----
       Kept to a degree or two: enough that the card acknowledges the hand,
       not enough that it follows it. Applied to the inner content group so
       it composes with the outer pose. */
    const content = contentRef.current;
    if (content) {
      const targetTiltX = hover * 0.025 - live.cursor.sy * hover * 0.03;
      const targetTiltY = live.cursor.sx * hover * 0.04;
      content.rotation.x = damp(content.rotation.x, targetTiltX, 7, dt);
      content.rotation.y = damp(content.rotation.y, targetTiltY, 7, dt);
      content.position.z = damp(content.position.z, hover * 0.03 + select * 0.02, 8, dt);
    }

    /* ---- Pulse decay ---- */
    if (pulseRef.current > 0.001) {
      pulseRef.current *= Math.exp(-dt * 2.3);
      if (pulseRef.current < 0.01) pulseRef.current = 0;
    }

    /* ---- Ripple decay ----
       Slower than the pulse: a wavefront needs time to cross the card. */
    if (rippleRef.current > 0.001) {
      rippleRef.current *= Math.exp(-dt * 1.35);
      if (rippleRef.current < 0.008) rippleRef.current = 0;
    }

    const intact = 1 - dissolve;

    /* ---- Uniforms ---- */
    const frame = frameRef.current;
    if (frame) {
      // The assistant waking lifts every card's frame energy — the room itself
      // reacts, not just the orb. Speech amplitude modulates it further so the
      // cards subtly breathe while NEXUS talks.
      const wake = live.assistant.wake;
      const wakeBoost = wake * 0.3 + live.assistant.level * wake * 0.22;

      frame.uTime = t;
      /* The subject's frame ignites during a presentation — this is what makes
         the assistant's choice legible before the card has arrived. */
      /* Deliberately NO extra glow for the centre card. Raising uGlow pushed
         the border multiplier past 1.0 and clipped the gold to white — the
         extra brightness actively destroyed the colour it was meant to
         emphasise. The centre card's prominence comes from hue plus a wider
         outer bloom, both handled in the shader. */
      frame.uGlow = Math.min(
        1.6,
        glow * presence + wakeBoost * presence + cineFocus * 0.85 + dissolve * 0.4,
      );
      frame.uFocus = focusAmount * presence * intact;
      frame.uWarn = warnRef.current;
      frame.uHover = hover;
      frame.uSelect = select;
      frame.uExpand = expand;
      frame.uDrag = drag;
      frame.uPulse = pulseRef.current;
      frame.uOpacity = presence;
      frame.uFreeze = live.freezeAmount;
      frame.uRipple = rippleRef.current;
      frame.uRippleOrigin.copy(rippleOrigin);
      frame.uMorph = live.env.transition;
      // Only the card being presented scans.
      frame.uScan = isCineTarget ? live.cinematic.sweep : 0;
      frame.uDissolve = dissolve;
    }

    const faceMat = faceRef.current;
    if (faceMat) {
      faceMat.uDissolve = dissolve;
      faceMat.uOpacity = 1;
    }

    // An expanded card is being *read*, so its substrate firms up for
    // legibility; an idle card stays glassy and recessive.
    const substrate = substrateRef.current;
    if (substrate) {
      const mat = substrate.material as THREE.MeshBasicMaterial;
      mat.opacity = (0.74 + expand * 0.2 + hover * 0.05) * presence * Math.pow(intact, 1.5);
    }

    const glass = glassRef.current;
    if (glass) {
      // The card's glass takes the room's tint, so cards never look pasted on
      // top of a world they do not belong to.
      glass.color.setRGB(live.env.cardTint.r, live.env.cardTint.g, live.env.cardTint.b);
      glass.opacity = (0.16 + hover * 0.05 + expand * 0.07) * presence * intact;
      glass.envMapIntensity = profile.envMapIntensity * (0.7 + glow * 0.9);
      glass.emissiveIntensity = (0.04 + glow * 0.22 + focusAmount * 0.1) * intact;
      // The slab itself warms toward gold at the centre, so the glow reads as
      // coming from the card rather than sitting on its outline.
      glass.emissive.copy(accent).lerp(GOLD, focusAmount * 0.75);
    }

    /* The light the card throws onto the fog behind it warms too, so the gold
       is visible in the room and not just on the card — that spill is most of
       what makes the centre slot feel lit rather than tinted. */
    const rear = rearRef.current;
    if (rear) {
      const mat = rear.material as THREE.MeshBasicMaterial;
      mat.color.copy(accent).lerp(GOLD, focusAmount * 0.8);
      mat.opacity = (0.05 + focusAmount * 0.055) * presence * intact;
    }
  });

  const accent = useMemo(() => new THREE.Color(module.accent), [module.accent]);

  return (
    <>
      <group ref={groupRef}>
        <group ref={contentRef} name={`card:${module.id}`}>
          {/* ---- Glass slab ----------------------------------------------
              Deliberately NOT MeshPhysicalMaterial.transmission: three.js
              renders a full extra scene pass per transmissive material, so ten
              cards would mean ten extra passes per frame. Layered reflection +
              clearcoat + iridescence + the additive frame reads as convincing
              glass at a fraction of the cost. */}
          <RoundedBox args={[W, H, D]} radius={R} smoothness={5} castShadow={false} receiveShadow={false}>
            <meshPhysicalMaterial
              ref={glassRef}
              color="#0a1424"
              emissive={accent}
              emissiveIntensity={0.06}
              roughness={0.14}
              metalness={0.06}
              clearcoat={1}
              clearcoatRoughness={0.09}
              iridescence={0.55}
              iridescenceIOR={1.42}
              iridescenceThicknessRange={[120, 520]}
              reflectivity={0.62}
              transparent
              opacity={0.18}
              depthWrite={false}
              side={THREE.FrontSide}
            />
          </RoundedBox>

          {/* ---- Inner depth pane ----
              A second, recessed surface. The parallax between this and the
              front face is what gives the card genuine physical depth. */}
          <mesh position={[0, 0, -D * 0.28]}>
            <planeGeometry args={[W * 0.94, H * 0.96]} />
            <meshBasicMaterial
              color={accent}
              transparent
              opacity={0.045}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          {/* ---- Contrast substrate ----
              Glass this transparent is beautiful and completely illegible: the
              floor grid reads straight through the typography. A dark, partly
              transparent backing sits directly behind the content so text has
              something to land on, while the card still reads as translucent. */}
          <mesh ref={substrateRef} position={[0, 0, D * 0.5 + 0.002]}>
            <planeGeometry args={[W * 0.995, H * 0.995]} />
            <meshBasicMaterial
              color="#050a13"
              transparent
              opacity={0.74}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          {/* ---- Face content (canvas texture, unlit) ----
              Deliberately NOT tone-mapped. ACES has a heavy toe: routing the
              face through it crushes exactly the mid-greys the secondary type
              lives in. Instead the canvas is authored below the bloom
              threshold, so the type renders at its true value and only the
              title carries a slight holographic halo.

              A custom material rather than MeshBasicMaterial purely so the
              face can erode when NEXUS takes a human form. */}
          <mesh position={[0, 0, D * 0.5 + 0.005]}>
            <planeGeometry args={[W * 0.995, H * 0.995]} />
            <faceMaterialImpl
              ref={faceRef}
              key={FaceMaterialImpl.key}
              uMap={face.texture}
              uSeed={index * 0.61 + 0.3}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>

          {/* ---- Holographic frame / energy layer ---- */}
          <mesh position={[0, 0, D * 0.5 + 0.012]} renderOrder={12}>
            <planeGeometry args={[W + 0.7, H + 0.7]} />
            <holoFrameMaterialImpl
              ref={frameRef}
              key={HoloFrameMaterialImpl.key}
              uSize={new THREE.Vector2(W / 2, H / 2)}
              uRadius={R}
              uColor={accent}
              uSeed={index * 0.137}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>

          {/* ---- Rear glow — the card lights the fog behind it ---- */}
          <mesh ref={rearRef} position={[0, 0, -D * 0.5 - 0.01]} rotation={[0, Math.PI, 0]} renderOrder={11}>
            <planeGeometry args={[W * 1.15, H * 1.12]} />
            <meshBasicMaterial
              color={accent}
              transparent
              opacity={0.05}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </>
  );
}

export const HoloCard = memo(HoloCardImpl);
