/**
 * NEXUS — Embodiment Types
 *
 * The transformation is a strict state machine. Every phase is a discrete,
 * named beat so the HUD, the audio layer and the assistant can react to the
 * *event* of a phase change — while the render loop reads continuous envelopes
 * from `live.embodiment` rather than branching on these names.
 *
 *   NEXUS_NORMAL               the ring, as ever
 *   NEXUS_COMMAND_DETECTED     the room holds its breath — dim, lock, pulse
 *   NEXUS_COLLAPSING           the cards disintegrate and are pulled inward
 *   NEXUS_PARTICLE_CORE        everything has compressed to a single point
 *   NEXUS_SKELETON_FORMING     a sparse scaffold of the figure sweeps in, top down
 *   NEXUS_HUMANOID_FORMING     the full density fills the surface
 *   NEXUS_HUMANOID_ACTIVE      the figure is the interface
 *   NEXUS_RETURNING            the same journey, run backward
 */

export type EmbodimentPhase =
  | 'NEXUS_NORMAL'
  | 'NEXUS_COMMAND_DETECTED'
  | 'NEXUS_COLLAPSING'
  | 'NEXUS_PARTICLE_CORE'
  | 'NEXUS_SKELETON_FORMING'
  | 'NEXUS_HUMANOID_FORMING'
  | 'NEXUS_HUMANOID_ACTIVE'
  | 'NEXUS_RETURNING';

/** What the user asked for. The phase says where we are on the way there. */
export type EmbodimentForm = 'spatial' | 'human';

/** Human-readable phase labels for the HUD. */
export const PHASE_LABELS: Record<EmbodimentPhase, string> = {
  NEXUS_NORMAL: '',
  NEXUS_COMMAND_DETECTED: 'FORM TRANSFORMATION INITIATED',
  NEXUS_COLLAPSING: 'DECONSTRUCTING INTERFACE',
  NEXUS_PARTICLE_CORE: 'CONVERGING',
  NEXUS_SKELETON_FORMING: 'CONSTRUCTING STRUCTURE',
  NEXUS_HUMANOID_FORMING: 'RESOLVING FORM',
  NEXUS_HUMANOID_ACTIVE: 'EMBODIED',
  NEXUS_RETURNING: 'RETURNING TO SPATIAL MODE',
};
