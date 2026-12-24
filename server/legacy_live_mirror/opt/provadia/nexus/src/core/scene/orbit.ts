/**
 * NEXUS — Orbit Solver
 *
 * The carousel is a ring of slots around the user at the origin. The camera
 * looks down −Z, so slot angle 0 is directly in front.
 *
 *      θ = index · STEP − φ        (φ = carousel rotation)
 *      p = (R·sinθ, h, −R·cosθ)
 *      yaw = −θ                    (card faces the centre)
 *
 * Because every card resolves its own world transform from φ, cards can leave
 * the ring (thrown, held, expanded) and return without the hierarchy changing.
 */

import * as THREE from 'three';

import { MODULE_COUNT } from '@/config/modules';
import { spatial } from '@/config/design-tokens';

export const SLOT_STEP = (Math.PI * 2) / MODULE_COUNT;

const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

/** Signed angular distance of a slot from the front of the carousel, in radians. */
export const slotAngle = (index: number, carouselAngle: number): number => {
  let theta = index * SLOT_STEP - carouselAngle;
  // Wrap to (−π, π] so "distance from front" is meaningful.
  theta = ((theta % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
  return theta;
};

export interface SlotTransform {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  /** 0 at the front of the ring, 1 directly behind the user */
  backness: number;
  /** 1 when perfectly centred, falling off with angle */
  centrality: number;
  theta: number;
}

/**
 * Resolve the world transform for a slot.
 * Writes into the provided objects — called once per card per frame.
 */
export const solveSlot = (
  index: number,
  carouselAngle: number,
  out: SlotTransform,
  options: {
    radius?: number;
    height?: number;
    /** Extra vertical offset (idle float) */
    floatY?: number;
    floatX?: number;
    floatZ?: number;
    /** Additional yaw/pitch/roll applied in card-local space */
    tilt?: { x: number; y: number; z: number };
  } = {},
): SlotTransform => {
  const {
    radius = spatial.orbitRadius,
    height = spatial.orbitHeight,
    floatY = 0,
    floatX = 0,
    floatZ = 0,
    tilt,
  } = options;

  const theta = slotAngle(index, carouselAngle);

  const sin = Math.sin(theta);
  const cos = Math.cos(theta);

  out.position.set(sin * radius + floatX, height + floatY, -cos * radius + floatZ);

  _euler.set(tilt?.x ?? 0, -theta + (tilt?.y ?? 0), tilt?.z ?? 0, 'YXZ');
  out.quaternion.setFromEuler(_euler);

  const abs = Math.abs(theta);
  out.backness = abs / Math.PI;
  // Sharp falloff: only the front two or three cards feel "present".
  out.centrality = Math.max(0, 1 - abs / (SLOT_STEP * 1.6));
  out.theta = theta;

  return out;
};

export const createSlotTransform = (): SlotTransform => ({
  position: new THREE.Vector3(),
  quaternion: new THREE.Quaternion(),
  backness: 0,
  centrality: 0,
  theta: 0,
});

/**
 * Where an expanded card sits: pulled off the ring and presented to the viewer,
 * squarely facing the camera.
 */
export const solveExpanded = (
  camera: THREE.Camera,
  out: SlotTransform,
  distance = spatial.expandedDistance,
): SlotTransform => {
  camera.getWorldDirection(_forward);
  camera.getWorldPosition(out.position);
  out.position.addScaledVector(_forward, distance);
  // Face the camera exactly — an expanded card is a document, not an object.
  camera.getWorldQuaternion(out.quaternion);
  out.backness = 0;
  out.centrality = 1;
  out.theta = 0;
  return out;
};

const _forward = new THREE.Vector3();

/**
 * Project a normalised-device-coordinate cursor onto a plane a fixed distance
 * in front of the camera. This is how a hand in 2D image space becomes a 3D
 * grab point.
 */
export const cursorToWorld = (
  camera: THREE.Camera,
  ndcX: number,
  ndcY: number,
  distance: number,
  out: THREE.Vector3,
): THREE.Vector3 => {
  out.set(ndcX, ndcY, 0.5).unproject(camera);
  camera.getWorldPosition(_origin);
  out.sub(_origin).normalize().multiplyScalar(distance).add(_origin);
  return out;
};

const _origin = new THREE.Vector3();
