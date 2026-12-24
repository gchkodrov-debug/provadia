/**
 * NEXUS — Embodiment Intent
 *
 * A deterministic fast path for the two transformation commands.
 *
 * The model can call `transform_form` from any phrasing, and does. But the
 * command that starts an eleven-second cinematic should not itself wait on a
 * network round-trip: the beat between "transform into a human shape" and the
 * room beginning to dim has to be a breath, not a spinner. So the canonical
 * phrasings are matched locally, the transformation begins immediately, and
 * the confirmation line is spoken from here. Anything that does not match
 * still goes to the model, which has the tool.
 */

import type { EmbodimentForm } from './types';

const HUMAN = [
  /\b(transform|turn|change|morph|shift|convert)\b[^.]*\b(human|humanoid|person|body|avatar|figure)\b/i,
  /\b(human|humanoid)\s+(form|shape|mode|body|figure)\b/i,
  /\b(become|embody|take on|assume|take)\b[^.]*\b(human|humanoid|physical form|a body|a form)\b/i,
  /\bshow\s+(me\s+)?(yourself|your\s+(form|body|face|self))\b/i,
  /\bmateriali[sz]e\b/i,
];

const SPATIAL = [
  /\b(return|go back|revert|switch|back|change)\b[^.]*\b(spatial|cards?|ring|interface|normal|carousel)\b/i,
  /\bspatial\s+(mode|form|interface)\b/i,
  /\b(disperse|dissolve|demateriali[sz]e)\b/i,
  /\b(drop|leave|exit)\b[^.]*\b(human|the body|human form)\b/i,
];

export const matchEmbodimentIntent = (text: string): EmbodimentForm | null => {
  const t = text.trim();
  if (!t) return null;
  if (SPATIAL.some((p) => p.test(t))) return 'spatial';
  if (HUMAN.some((p) => p.test(t))) return 'human';
  return null;
};
