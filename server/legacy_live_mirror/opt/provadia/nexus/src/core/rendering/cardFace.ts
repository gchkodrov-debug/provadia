/**
 * NEXUS — Card Face Compositor
 *
 * Renders each module's content to a 2D canvas, uploaded once as a texture.
 *
 * Why canvas instead of in-scene text meshes:
 *  - The entire face (type, rules, glyph, sparkline, telemetry) becomes ONE
 *    texture and ONE draw call, versus ~20 meshes per card × 10 cards.
 *  - Full typographic control — tracking, tabular figures, hairline rules —
 *    which is exactly where the Linear/Teenage Engineering feel lives.
 *  - Re-rasterised only when content or state changes, never per frame.
 *
 * Glyphs are drawn as vectors here rather than imported as icons: it keeps the
 * asset count at zero and lets every mark share one stroke language.
 */

import * as THREE from 'three';

import type { GlyphId, ModuleDefinition } from '@/config/modules';
import type { DerivedFace } from '@/core/data/derive';

export const FACE_W = 640;
export const FACE_H = 870;

const PAD = 52;

/**
 * TYPE SCALE — the single most important number on this file.
 *
 * A card is ~2m tall but occupies only ~300 logical pixels on screen at orbit
 * distance. Type authored at "screen" sizes renders at 7–8px and vanishes.
 * Everything here is sized for the *angular* size of the card in the room, not
 * for the texture's pixel dimensions — which is why the values look enormous
 * relative to a 640px canvas.
 */

/**
 * Note the values are lifted well above the HUD's equivalents. The face is
 * viewed *through* translucent glass, against lit volumetric fog, and then
 * tone-mapped — three separate contrast reductions. Colours tuned flat will
 * vanish in the scene.
 */
const COLORS = {
  bg: 'rgba(6, 11, 22, 0.0)',
  rule: 'rgba(160, 202, 255, 0.36)',
  ruleFaint: 'rgba(160, 202, 255, 0.2)',
  chrome1: '#dfe8f4',
  chrome2: '#b9c6d8',
  chrome3: '#a7b5c9',
  white: '#e2ebf8',
  warn: '#ff9d4d',
};

const font = (size: number, weight = 400, mono = true, tracking = 0) => {
  const family = mono
    ? "'JetBrains Mono', ui-monospace, 'SF Mono', monospace"
    : "'Space Grotesk', ui-sans-serif, system-ui, sans-serif";
  return { font: `${weight} ${size}px ${family}`, tracking };
};

const setFont = (
  ctx: CanvasRenderingContext2D,
  size: number,
  weight = 400,
  mono = true,
  tracking = 0,
) => {
  const f = font(size, weight, mono, tracking);
  ctx.font = f.font;
  // letterSpacing is supported in all evergreen browsers; harmless where not.
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing =
    `${tracking}px`;
};

/* ------------------------------------------------------------------ */
/* Glyphs — one vector language, 2px stroke, 96×96 box                 */
/* ------------------------------------------------------------------ */

const drawGlyph = (
  ctx: CanvasRenderingContext2D,
  glyph: GlyphId,
  x: number,
  y: number,
  size: number,
  accent: string,
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 96, size / 96);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.92;

  const circle = (cx: number, cy: number, r: number) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const rect = (rx: number, ry: number, rw: number, rh: number, r = 4) => {
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, r);
    ctx.stroke();
  };

  switch (glyph) {
    case 'aperture': {
      circle(48, 48, 34);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const a2 = a + Math.PI * 0.62;
        line(
          48 + Math.cos(a) * 34,
          48 + Math.sin(a) * 34,
          48 + Math.cos(a2) * 34,
          48 + Math.sin(a2) * 34,
        );
      }
      circle(48, 48, 9);
      break;
    }
    case 'candles': {
      const bars = [
        [16, 30, 52],
        [32, 18, 66],
        [48, 40, 78],
        [64, 12, 54],
        [80, 26, 70],
      ];
      bars.forEach(([bx, top, bottom], i) => {
        line(bx, top, bx, bottom);
        ctx.globalAlpha = i === 3 ? 1 : 0.75;
        rect(bx - 6, top + 10, 12, (bottom - top) * 0.5, 2);
      });
      break;
    }
    case 'stack': {
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.95 - i * 0.22;
        rect(14, 16 + i * 24, 68, 18, 4);
      }
      break;
    }
    case 'trajectory': {
      ctx.beginPath();
      ctx.moveTo(12, 76);
      ctx.quadraticCurveTo(48, 4, 84, 62);
      ctx.stroke();
      circle(12, 76, 5);
      circle(84, 62, 5);
      ctx.globalAlpha = 0.4;
      ctx.setLineDash([4, 6]);
      line(12, 76, 84, 76);
      ctx.setLineDash([]);
      break;
    }
    case 'grid': {
      rect(12, 18, 72, 66, 6);
      line(12, 38, 84, 38);
      for (let i = 1; i < 3; i++) line(12 + i * 24, 38, 12 + i * 24, 84);
      line(12, 61, 84, 61);
      ctx.globalAlpha = 1;
      ctx.fillStyle = accent;
      ctx.fillRect(38, 42, 20, 15);
      break;
    }
    case 'precipitation': {
      ctx.beginPath();
      ctx.moveTo(26, 46);
      ctx.bezierCurveTo(26, 30, 44, 26, 50, 36);
      ctx.bezierCurveTo(66, 30, 78, 42, 70, 52);
      ctx.lineTo(30, 52);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 0.7;
      [34, 48, 62].forEach((dx, i) => line(dx, 62 + i * 2, dx - 6, 78 + i * 2));
      break;
    }
    case 'core': {
      circle(48, 48, 12);
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(48, 48);
        ctx.rotate((i / 3) * Math.PI);
        ctx.beginPath();
        ctx.ellipse(0, 0, 36, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'signal': {
      ctx.globalAlpha = 1;
      circle(48, 72, 4);
      [20, 34, 48].forEach((r, i) => {
        ctx.globalAlpha = 0.9 - i * 0.24;
        ctx.beginPath();
        ctx.arc(48, 72, r, Math.PI * 1.25, Math.PI * 1.75);
        ctx.stroke();
      });
      break;
    }
    case 'waveform': {
      const amps = [10, 22, 34, 26, 40, 20, 30, 12];
      amps.forEach((a, i) => {
        const bx = 12 + i * 10.4;
        ctx.globalAlpha = 0.5 + (a / 40) * 0.5;
        line(bx, 48 - a, bx, 48 + a);
      });
      break;
    }
    case 'reactor': {
      circle(48, 48, 30);
      circle(48, 48, 16);
      ctx.globalAlpha = 0.55;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        line(48 + Math.cos(a) * 30, 48 + Math.sin(a) * 30, 48 + Math.cos(a) * 40, 48 + Math.sin(a) * 40);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(48, 48, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
};

/* ------------------------------------------------------------------ */
/* Sparkline                                                           */
/* ------------------------------------------------------------------ */

const drawSparkline = (
  ctx: CanvasRenderingContext2D,
  data: number[],
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
) => {
  if (!data.length) return;
  const step = w / (data.length - 1);

  // Area fill — a whisper of the accent, not a chart.
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, `${accent}4d`);
  grad.addColorStop(1, `${accent}00`);

  ctx.beginPath();
  ctx.moveTo(x, y + h - data[0] * h);
  for (let i = 1; i < data.length; i++) {
    const px = x + i * step;
    const py = y + h - data[i] * h;
    const prevX = x + (i - 1) * step;
    const prevY = y + h - data[i - 1] * h;
    // Smooth with a horizontal-tangent cubic — reads as data, not zigzag.
    ctx.bezierCurveTo(prevX + step * 0.42, prevY, px - step * 0.42, py, px, py);
  }

  const linePath = new Path2D();
  linePath.moveTo(x, y + h - data[0] * h);
  for (let i = 1; i < data.length; i++) {
    const px = x + i * step;
    const py = y + h - data[i] * h;
    const prevX = x + (i - 1) * step;
    const prevY = y + h - data[i - 1] * h;
    linePath.bezierCurveTo(prevX + step * 0.42, prevY, px - step * 0.42, py, px, py);
  }

  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 0.95;
  ctx.stroke(linePath);
  ctx.globalAlpha = 1;

  // Terminal marker
  const lastX = x + w;
  const lastY = y + h - data[data.length - 1] * h;
  ctx.fillStyle = COLORS.white;
  ctx.beginPath();
  ctx.arc(lastX, lastY, 3.2, 0, Math.PI * 2);
  ctx.fill();
};

/* ------------------------------------------------------------------ */
/* Face composition                                                    */
/* ------------------------------------------------------------------ */

const drawRule = (ctx: CanvasRenderingContext2D, y: number, faint = false) => {
  ctx.strokeStyle = faint ? COLORS.ruleFaint : COLORS.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, y + 0.5);
  ctx.lineTo(FACE_W - PAD, y + 0.5);
  ctx.stroke();
};

export const renderCardFace = (
  ctx: CanvasRenderingContext2D,
  module: ModuleDefinition,
  opts: { expanded?: boolean; live?: DerivedFace | null } = {},
) => {
  const { accent } = module;

  /* Phase 3: every value on the face comes from the live feed when one has
     arrived. The static entries in `modules.ts` are now only the shape of the
     card before its first fetch resolves — never a stand-in for real data. */
  const live = opts.live ?? null;
  const stats = live?.stats ?? module.stats;
  const statusText = live?.status ?? module.status;
  const descriptor = live?.headline || module.descriptor;

  /* Once a feed has answered — even to say "not connected" — its series is
     authoritative, INCLUDING when it is empty. Falling back to the skeleton
     here would draw an invented curve under a card that has no data, which is
     precisely the placeholder behaviour this phase removes. */
  const series = live ? live.series : module.series;
  ctx.clearRect(0, 0, FACE_W, FACE_H);

  ctx.textBaseline = 'alphabetic';

  /* ---- Local contrast wash ----
      Darkest under the title block where the type is densest, fading out at
      the edges so the glass rim stays clean. */
  const wash = ctx.createLinearGradient(0, 0, 0, FACE_H);
  wash.addColorStop(0, 'rgba(4, 9, 18, 0.34)');
  wash.addColorStop(0.42, 'rgba(4, 9, 18, 0.52)');
  wash.addColorStop(1, 'rgba(4, 9, 18, 0.4)');
  ctx.fillStyle = wash;
  ctx.fillRect(18, 18, FACE_W - 36, FACE_H - 36);

  /* ---- Faint technical grid (industrial substrate) ----
      Deliberately very low contrast and confined to the margins: a grid running
      behind body text competes with the letterforms and is a large part of what
      read as "blurry" rather than "detailed". */
  ctx.strokeStyle = 'rgba(150, 195, 250, 0.045)';
  ctx.lineWidth = 1;
  for (let gx = PAD; gx <= FACE_W - PAD; gx += 46) {
    ctx.beginPath();
    ctx.moveTo(Math.round(gx) + 0.5, PAD);
    ctx.lineTo(Math.round(gx) + 0.5, PAD + 120);
    ctx.moveTo(Math.round(gx) + 0.5, FACE_H - PAD - 90);
    ctx.lineTo(Math.round(gx) + 0.5, FACE_H - PAD);
    ctx.stroke();
  }

  /* ---- Header: index + status ---- */
  let y = PAD + 26;

  setFont(ctx, 30, 500, true, 4.2);
  ctx.fillStyle = accent;
  ctx.fillText(module.index, PAD, y);

  // Status, right-aligned with a state dot.
  setFont(ctx, 24, 400, true, 3.2);
  const warnStatus = /FAULT|OFFLINE|LOCKED/.test(statusText);
  const statusColor = warnStatus
    ? COLORS.warn
    : statusText === 'SYNC'
      ? COLORS.chrome3
      : accent;
  ctx.fillStyle = statusColor;
  const statusW = ctx.measureText(statusText).width;
  ctx.fillText(statusText, FACE_W - PAD - statusW, y);

  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.arc(FACE_W - PAD - statusW - 22, y - 8, 5, 0, Math.PI * 2);
  ctx.fill();

  y += 22;
  drawRule(ctx, y);

  /* ---- Glyph ---- */
  drawGlyph(ctx, module.glyph, FACE_W / 2 - 92, y + 66, 184, accent);

  /* ---- Phase badge (top-right of glyph area) ---- */
  if (module.phase > 1) {
    setFont(ctx, 19, 400, true, 2.6);
    ctx.fillStyle = COLORS.chrome3;
    const badge = `PHASE ${module.phase}`;
    const bw = ctx.measureText(badge).width;
    ctx.strokeStyle = 'rgba(120, 170, 235, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(FACE_W - PAD - bw - 20, y + 30, bw + 20, 26, 4);
    ctx.stroke();
    ctx.fillText(badge, FACE_W - PAD - bw - 10, y + 48);
  }

  y += 300;

  /* ---- Title ---- */
  setFont(ctx, 82, 500, false, -1);
  ctx.fillStyle = COLORS.white;
  ctx.fillText(module.label, PAD, y);

  /* ---- Descriptor ---- */
  y += 44;
  setFont(ctx, 25, 400, false, 0.2);
  ctx.fillStyle = COLORS.chrome2;

  // Manual wrap — two lines maximum, ellipsised.
  const words = descriptor.split(' ');
  const maxW = FACE_W - PAD * 2;
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
      if (lines.length === 2) break;
    } else {
      line = test;
    }
  }
  if (lines.length < 2 && line) lines.push(line);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, PAD, y + i * 33));

  y += lines.length > 1 ? 78 : 48;

  /* ---- Sparkline ---- */
  drawRule(ctx, y, true);
  y += 24;

  setFont(ctx, 18, 400, true, 3);
  ctx.fillStyle = COLORS.chrome3;
  ctx.fillText('TELEMETRY', PAD, y);

  y += 20;
  if (series.length > 1) {
    drawSparkline(ctx, series, PAD, y, FACE_W - PAD * 2, 118, accent);
  } else {
    // No series yet — a hairline baseline reads as "no data", where a flat
    // sample curve would read as real-but-boring data. The distinction matters.
    ctx.strokeStyle = COLORS.ruleFaint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD, y + 100.5);
    ctx.lineTo(FACE_W - PAD, y + 100.5);
    ctx.stroke();
  }
  y += 118 + 30;

  /* ---- Stats ---- */
  drawRule(ctx, y);
  y += 34;

  const colW = (FACE_W - PAD * 2) / Math.max(1, stats.length);
  stats.forEach((stat, i) => {
    const sx = PAD + i * colW;

    setFont(ctx, 18, 400, true, 3);
    ctx.fillStyle = COLORS.chrome3;
    ctx.fillText(stat.label, sx, y);

    setFont(ctx, 46, 500, true, 0);
    // The ONLY place orange appears — and only when the data warrants it.
    ctx.fillStyle = stat.warn ? COLORS.warn : COLORS.chrome1;
    ctx.fillText(stat.value, sx, y + 48);

    if (i > 0) {
      ctx.strokeStyle = COLORS.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - 18, y - 16);
      ctx.lineTo(sx - 18, y + 46);
      ctx.stroke();
    }
  });

  /* ---- Footer registration marks ---- */
  const fy = FACE_H - PAD + 6;
  setFont(ctx, 17, 400, true, 3.2);
  ctx.fillStyle = 'rgba(150, 165, 186, 0.9)';
  // Provenance, not branding: a number with no stated source is indistinguishable
  // from a placeholder, so every face says where its data came from and how old
  // it is.
  const left = (live?.provenance ?? `NEXUS · ${module.id.toUpperCase()}`).toUpperCase();
  ctx.fillText(left.slice(0, 46), PAD, fy);

  const rightMark = opts.expanded ? 'EXPANDED' : '';
  if (rightMark) {
    const rw = ctx.measureText(rightMark).width;
    ctx.fillText(rightMark, FACE_W - PAD - rw, fy);
  }
};

/** Create (or refresh) a canvas-backed texture for a module. */
/**
 * Supersampling factors.
 *
 * A card at orbit distance covers ~300 logical pixels, so a 640px texture is
 * already minified and mipmapping does the rest. An EXPANDED card covers ~600
 * logical pixels — 1200 physical on a Retina display — and a 640px texture is
 * then being magnified 2x, which is exactly the softness that made the type
 * look out of focus.
 *
 * So the canvas is re-rasterised at a higher factor while a card is expanded.
 * Only one card is ever expanded, so the cost is one larger texture at a time
 * rather than ten.
 */
const SCALE_ORBIT = 1.5;
const SCALE_EXPANDED = 3;

export const createFaceTexture = (
  module: ModuleDefinition,
): {
  texture: THREE.CanvasTexture;
  redraw: (expanded: boolean, live?: DerivedFace | null) => void;
} => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  let currentScale = 0;

  const paint = (scale: number, expanded: boolean, liveFace?: DerivedFace | null) => {
    if (scale !== currentScale) {
      currentScale = scale;
      // Resizing the canvas resets all 2D state, so the transform must be
      // re-applied after — not before.
      canvas.width = Math.round(FACE_W * scale);
      canvas.height = Math.round(FACE_H * scale);
    }

    // Author in the 640x870 design space regardless of the physical size.
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    renderCardFace(ctx, module, { expanded, live: liveFace });
  };

  paint(SCALE_ORBIT, false);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  /* Always maxed at 16, regardless of quality tier. Cards are viewed at a
     steep angle for most of the orbit — precisely the case anisotropic
     filtering exists for — and this sampler setting is nearly free next to
     the bloom/DOF/grade chain, so there is no quality tier low enough to
     justify a blurrier face. It is deliberately NOT wired to `profile`: doing
     so previously forced this whole texture (canvas + GPU upload) to be
     recreated on every adaptive-quality tier change, which briefly reset the
     face to its pre-fetch skeleton text while the live-data effect caught up
     — a real, if narrow, violation of "no placeholders" once a feed had
     already answered. */
  texture.anisotropy = 16;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;

  return {
    texture,
    redraw: (expanded: boolean, live?: DerivedFace | null) => {
      paint(expanded ? SCALE_EXPANDED : SCALE_ORBIT, expanded, live);
      texture.needsUpdate = true;
    },
  };
};
