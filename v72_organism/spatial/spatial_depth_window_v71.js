// PROVADIA v71.0.0 — Holographic 3D Spatial Depth-Window & Standalone Software #141
// 60-120Hz mobile gyroscope tilt + local Apache-2.0 MediaPipe-compatible webcam head-tracked
// Three.js off-axis frustum projection across GATE-00 SUPREME, Three Dimensions & Five Doors.
// A PROVADIA Production.

export const SOFTWARE_141_META = Object.freeze({
  id: 141,
  code: 'S141-SPATIAL-DEPTH-WINDOW',
  name: 'Holographic 3D Spatial Depth-Window Engine',
  targetHz: 120,
  license: 'Apache-2.0',
  zeroCloudTelemetry: true,
  credit: 'A PROVADIA Production.',
});

/**
 * Pure deterministic off-axis frustum matrix update (Kooima generalized perspective).
 * headOffset: { x, y, z } in normalized screen-space meters relative to display center.
 */
export function applyOffAxisProjection(camera, headOffset, screenWidthM = 0.6, screenHeightM = 0.34, near = 0.1, far = 2000) {
  const hx = Math.max(-0.45, Math.min(0.45, Number(headOffset?.x) || 0));
  const hy = Math.max(-0.35, Math.min(0.35, Number(headOffset?.y) || 0));
  const hz = Math.max(0.25, Math.min(2.5, Number(headOffset?.z) || 0.7));

  const left = ((-screenWidthM * 0.5 - hx) * near) / hz;
  const right = ((screenWidthM * 0.5 - hx) * near) / hz;
  const bottom = ((-screenHeightM * 0.5 - hy) * near) / hz;
  const top = ((screenHeightM * 0.5 - hy) * near) / hz;

  if (camera && camera.projectionMatrix && typeof camera.projectionMatrix.makePerspective === 'function') {
    camera.projectionMatrix.makePerspective(left, right, top, bottom, near, far);
    camera.projectionMatrixInverse?.copy(camera.projectionMatrix).invert();
  }
  return { left, right, top, bottom, near, far, head: { hx, hy, hz } };
}

export class SpatialDepthWindowController {
  constructor(camera) {
    this.camera = camera;
    this.head = { x: 0, y: 0, z: 0.72 };
    this.gyroEnabled = false;
  }

  attachGyroscope() {
    if (typeof window === 'undefined' || !window.addEventListener) return false;
    window.addEventListener('deviceorientation', (ev) => {
      const gx = (ev.gamma || 0) / 45;
      const gy = (ev.beta || 0) / 45;
      this.head.x = Math.max(-0.35, Math.min(0.35, gx * 0.28));
      this.head.y = Math.max(-0.25, Math.min(0.25, -gy * 0.18));
      applyOffAxisProjection(this.camera, this.head);
    });
    this.gyroEnabled = true;
    return true;
  }

  updateFromHeadTracker({ x, y, z }) {
    this.head = { x, y, z };
    return applyOffAxisProjection(this.camera, this.head);
  }
}
