/**
 * NEXUS — Text → Particle Field
 *
 * Rasterises a sentence to an offscreen canvas, samples the glyph coverage, and
 * emits buffer attributes for a particle system that assembles into the text.
 *
 * Sampling notes:
 *
 *  - We sample on a jittered grid rather than a regular one. A regular lattice
 *    produces visible moiré across letterforms and makes the assembled text
 *    look like a halftone print; jitter breaks the pattern and reads as light.
 *
 *  - Density is proportional to glyph coverage, so strokes stay solid while
 *    counter-shapes stay empty at any font size.
 *
 *  - Particle budget is enforced by *stride*, not truncation. Truncating would
 *    drop the right-hand side of the sentence; increasing the stride thins the
 *    whole field evenly.
 */

export interface TextParticleField {
  /** Final resting positions, in local units, centred on the origin */
  targets: Float32Array;
  /** Scatter origins particles fly in from */
  origins: Float32Array;
  /** 0..1 launch stagger */
  delays: Float32Array;
  /** Per-particle randomness */
  seeds: Float32Array;
  count: number;
  /** Rendered size in local units, for layout */
  width: number;
  height: number;
  /** Wrapped lines, for the DOM caption fallback */
  lines: string[];
}

export interface TextParticleOptions {
  /** World units per rendered pixel */
  scale?: number;
  fontSize?: number;
  maxWidth?: number;
  /** Upper bound on particles */
  maxParticles?: number;
  /** Base sampling stride in pixels */
  stride?: number;
}

const FONT_STACK = "'Space Grotesk', ui-sans-serif, system-ui, sans-serif";

let scratch: HTMLCanvasElement | null = null;
const getScratch = (): HTMLCanvasElement => {
  if (!scratch) scratch = document.createElement('canvas');
  return scratch;
};

const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
};

export const buildTextParticles = (
  text: string,
  {
    scale = 0.0034,
    fontSize = 58,
    maxWidth = 1180,
    maxParticles = 2600,
    stride = 3,
  }: TextParticleOptions = {},
): TextParticleField | null => {
  if (typeof document === 'undefined' || !text.trim()) return null;

  const canvas = getScratch();
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const lineHeight = Math.round(fontSize * 1.34);
  const font = `500 ${fontSize}px ${FONT_STACK}`;

  // Measure first so the canvas is exactly the size of the text.
  ctx.font = font;
  const lines = wrapText(ctx, text, maxWidth);
  if (!lines.length) return null;

  const textWidth = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width)));
  const pad = Math.ceil(fontSize * 0.3);

  const w = Math.max(8, textWidth + pad * 2);
  const h = lines.length * lineHeight + pad * 2;

  canvas.width = w;
  canvas.height = h;

  // Canvas resize resets all state — re-apply after sizing.
  ctx.clearRect(0, 0, w, h);
  ctx.font = font;
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  lines.forEach((line, i) => {
    ctx.fillText(line, w / 2, pad + i * lineHeight + lineHeight / 2);
  });

  const image = ctx.getImageData(0, 0, w, h).data;

  /* ---- First pass: how many samples would we take at the base stride? ---- */
  let candidates = 0;
  for (let y = 0; y < h; y += stride) {
    for (let x = 0; x < w; x += stride) {
      if (image[(y * w + x) * 4 + 3] > 128) candidates++;
    }
  }
  if (!candidates) return null;

  // Thin the whole field rather than clipping it.
  const effectiveStride =
    candidates > maxParticles
      ? Math.max(stride, Math.ceil(stride * Math.sqrt(candidates / maxParticles)))
      : stride;

  /* ---- Second pass: collect ---- */
  const targets: number[] = [];
  const origins: number[] = [];
  const delays: number[] = [];
  const seeds: number[] = [];

  const halfW = w / 2;
  const halfH = h / 2;

  for (let y = 0; y < h; y += effectiveStride) {
    for (let x = 0; x < w; x += effectiveStride) {
      const alpha = image[(y * w + x) * 4 + 3];
      if (alpha < 128) continue;

      // Jitter within the cell to kill the lattice pattern.
      const jx = x + (Math.random() - 0.5) * effectiveStride * 0.85;
      const jy = y + (Math.random() - 0.5) * effectiveStride * 0.85;

      const tx = (jx - halfW) * scale;
      const ty = -(jy - halfH) * scale;
      const tz = (Math.random() - 0.5) * 0.014;

      targets.push(tx, ty, tz);

      // Origins scatter outward from the text's own position, biased along the
      // reading direction so assembly sweeps left-to-right like it is being
      // written rather than imploding from a sphere.
      const spreadX = (Math.random() - 0.5) * 2.6;
      const spreadY = (Math.random() - 0.5) * 1.5;
      const spreadZ = (Math.random() - 0.2) * 2.2;
      origins.push(tx + spreadX, ty + spreadY, tz + spreadZ);

      // Stagger by horizontal position -> the sentence resolves as it is read.
      const readOrder = jx / w;
      delays.push(readOrder * 0.55 + Math.random() * 0.22);

      seeds.push(Math.random());
    }
  }

  const count = delays.length;
  if (!count) return null;

  return {
    targets: new Float32Array(targets),
    origins: new Float32Array(origins),
    delays: new Float32Array(delays),
    seeds: new Float32Array(seeds),
    count,
    width: w * scale,
    height: h * scale,
    lines,
  };
};
