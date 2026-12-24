/**
 * NEXUS — Card Dissolve Sampling
 *
 * The central illusion of the transformation is that the cards *become* the
 * human. That is only believable if the particles genuinely come from the
 * cards' content — so this module rasterises each card face exactly as it is
 * currently drawn (live data included) and samples the pixels.
 *
 * Every particle is classified by what it was:
 *
 *   TEXT   bright, opaque pixels — the type. Becomes small, hot fragments.
 *   LINES  saturated pixels — the sparkline, the glyph, the rules. Becomes
 *          accent-coloured streams.
 *   GLASS  everything else on the slab, sampled sparsely and at random —
 *          large, dim, translucent fragments of the pane itself.
 *
 * The classification drives size and colour in the shader, so as the card
 * disintegrates the viewer can see the title leave as one thing and the chart
 * leave as another. That is what "everything becomes data" looks like.
 */

import * as THREE from 'three';

import { MODULES, type ModuleDefinition } from '@/config/modules';
import { spatial } from '@/config/design-tokens';
import { deriveFace } from '@/core/data/derive';
import { FACE_H, FACE_W, renderCardFace } from '@/core/rendering/cardFace';
import { useDataStore } from '@/stores/useDataStore';

export const ParticleKind = {
  Glass: 0,
  Text: 1,
  Lines: 2,
  Glyph: 3,
  Stream: 4,
} as const;

export interface CardSample {
  /** Card-local positions, xyz per particle. */
  positions: Float32Array;
  kinds: Float32Array;
  /** Linear RGB per particle. */
  colors: Float32Array;
  count: number;
}

const { width: W, height: H, depth: D } = spatial.card;

let scratch: HTMLCanvasElement | null = null;
const getScratch = () => {
  if (!scratch) {
    scratch = document.createElement('canvas');
    scratch.width = FACE_W;
    scratch.height = FACE_H;
  }
  return scratch;
};

const _color = new THREE.Color();

/** Fraction of a card's particle budget that comes from content pixels. */
const CONTENT_SHARE = 0.62;
/** Pixel stride for the content pass. Finer than the text field's 3. */
const STRIDE = 2;

const sampleOne = (module: ModuleDefinition, budget: number): CardSample => {
  const canvas = getScratch();
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const positions = new Float32Array(budget * 3);
  const kinds = new Float32Array(budget);
  const colors = new Float32Array(budget * 3);

  if (!ctx) return { positions, kinds, colors, count: 0 };

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const envelope = useDataStore.getState().get(module.id);
  renderCardFace(ctx, module, { expanded: false, live: deriveFace(module.id, envelope) });
  const image = ctx.getImageData(0, 0, FACE_W, FACE_H).data;

  /* ---- Pass 1: content candidates ---- */
  const candidates: number[] = []; // packed: x, y, kind, r, g, b
  for (let y = 0; y < FACE_H; y += STRIDE) {
    for (let x = 0; x < FACE_W; x += STRIDE) {
      const i = (y * FACE_W + x) * 4;
      const a = image[i + 3];
      if (a < 70) continue;
      const r = image[i];
      const g = image[i + 1];
      const b = image[i + 2];
      const lum = (r + g + b) / 3;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);

      if (lum > 150 && a > 150) {
        candidates.push(x, y, ParticleKind.Text, r, g, b);
      } else if (sat > 55 && a > 85) {
        candidates.push(x, y, ParticleKind.Lines, r, g, b);
      }
    }
  }

  const candidateCount = candidates.length / 6;
  const contentBudget = Math.min(candidateCount, Math.floor(budget * CONTENT_SHARE));
  const contentStep = candidateCount > 0 ? candidateCount / Math.max(1, contentBudget) : 1;

  let n = 0;
  const put = (px: number, py: number, kind: number, r: number, g: number, b: number) => {
    const jx = px + (Math.random() - 0.5) * STRIDE;
    const jy = py + (Math.random() - 0.5) * STRIDE;
    positions[n * 3] = (jx / FACE_W - 0.5) * W;
    positions[n * 3 + 1] = (0.5 - jy / FACE_H) * H;
    positions[n * 3 + 2] = D * 0.5 + 0.006 + Math.random() * 0.012;
    kinds[n] = kind;
    _color.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
    colors[n * 3] = _color.r;
    colors[n * 3 + 1] = _color.g;
    colors[n * 3 + 2] = _color.b;
    n++;
  };

  // Thin evenly rather than truncating, so the whole face is represented.
  for (let k = 0; k < contentBudget && n < budget; k++) {
    const idx = Math.floor(k * contentStep) * 6;
    put(
      candidates[idx],
      candidates[idx + 1],
      candidates[idx + 2],
      candidates[idx + 3],
      candidates[idx + 4],
      candidates[idx + 5],
    );
  }

  /* ---- Pass 2: the glass itself ---- */
  _color.set(module.accent);
  const gr = _color.r;
  const gg = _color.g;
  const gb = _color.b;
  while (n < budget) {
    const px = Math.random() * FACE_W;
    const py = Math.random() * FACE_H;
    // Mostly the accent, cooled toward the pane's own blue-grey.
    const mixv = 0.35 + Math.random() * 0.4;
    put(
      px,
      py,
      ParticleKind.Glass,
      (gr * mixv + 0.45 * (1 - mixv)) * 255,
      (gg * mixv + 0.6 * (1 - mixv)) * 255,
      (gb * mixv + 0.85 * (1 - mixv)) * 255,
    );
  }

  return { positions, kinds, colors, count: n };
};

/** Sample every card in ring order. Called once, at the moment of the command. */
export const sampleAllCards = (budgetPerCard: number): CardSample[] =>
  MODULES.map((module) => sampleOne(module, budgetPerCard));
