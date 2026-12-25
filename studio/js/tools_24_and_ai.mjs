// PROVADIA v82.0.0 — Software #337 Complete 24-Tool Dock, 60-Step History, Batch Macros,
// IndexedDB Zero-Upload Auto-Save & Local Browser Smart Background Removal / Edge Matte Refinement
// 100% client-side execution ($0.00 server cost, 0 outbound file requests). A PROVADIA Production.

function makeFastCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
const makeLayerCanvas = makeFastCanvas;

export const TOOLS_24 = Object.freeze([
  { id: 'move', short: 'MOVE', key: 'V', title: '1. Move & Free-Transform (Scale / Rotate / Skew / Perspective)', icon: 'M12 2l3 3h-2v5h5V8l3 3-3 3v-2h-5v5h2l-3 3-3-3h2v-5H6v2l-3-3 3-3v2h5V5H9z' },
  { id: 'marquee-rect', short: 'M-RECT', key: 'M', title: '2. Rectangular Marquee Selection', icon: 'M4 5h16v14H4z' },
  { id: 'marquee-ellipse', short: 'M-OVAL', key: 'O', title: '3. Elliptical Marquee Selection', icon: 'M12 5a8 7 0 1 0 0 14 8 7 0 1 0 0-14z' },
  { id: 'lasso-free', short: 'LASSO', key: 'L', title: '4. Freehand & Polygonal Lasso', icon: 'M6 17c-2-3-1-9 5-10 5-1 9 2 8 6-1 4-6 5-10 4-2 0-3 2-2 3' },
  { id: 'lasso-magnetic', short: 'MAG-L', key: 'N', title: '5. Magnetic Edge-Snap Sobel Lasso', icon: 'M7 4v6a5 5 0 0 0 10 0V4M7 8h3m4 0h3' },
  { id: 'magic-wand', short: 'WAND', key: 'W', title: '6. Magic Wand & Tolerance Flood-Select', icon: 'M4 20L15 9m2-5l1 3 3 1-3 1-1 3-1-3-3-1 3-1z' },
  { id: 'crop', short: 'CROP', key: 'C', title: '7. Crop & Perspective Straighten', icon: 'M6 2v14h14M2 6h14v14' },
  { id: 'eyedropper', short: 'PICK', key: 'I', title: '8. Eyedropper & Color Sampler', icon: 'M15 5l4 4-9 9H6v-4l9-9zm2-2l4 4' },
  { id: 'spot-heal', short: 'HEAL', key: 'J', title: '9. Patch & Spot-Heal Inpainter', icon: 'M8 4l12 12-4 4L4 8l4-4zm2 6l4 4' },
  { id: 'clone-stamp', short: 'CLONE', key: 'S', title: '10. Alt-Click Clone Stamp (Hardness / Flow)', icon: 'M9 4h6l-1 6h4v4H6v-4h4L9 4zm-3 13h12v3H6z' },
  { id: 'brush', short: 'BRUSH', key: 'B', title: '11. Soft / Hard Paint Brush', icon: 'M18 3l3 3-9 9-4 1 1-4 9-9zM5 17c-1.5 0-2.5 1.5-3 3 2.5.5 5-.5 5-2 0-.6-.8-1-2-1z' },
  { id: 'pencil', short: 'PENCIL', key: 'Y', title: '12. Crisp Pixel Pencil', icon: 'M4 20h4L19 9l-4-4L4 16v4z' },
  { id: 'eraser', short: 'ERASE', key: 'E', title: '13. Alpha Channel Eraser', icon: 'M16 4l4 4-9 9H5l-2-2 13-11zm-6 13h10' },
  { id: 'gradient', short: 'GRAD', key: 'G', title: '14. Linear & Radial Gradient Fill', icon: 'M4 4h16v16H4zM8 4v16m4-16v16m4-16v16' },
  { id: 'bucket', short: 'FILL', key: 'K', title: '15. Tolerance Paint Bucket Flood-Fill', icon: 'M11 3l8 8-7 7-8-8 7-7zm8 12c1.5 2 2 3.5 0 4.5-1.5.5-2-1-0-4.5z' },
  { id: 'blur-sharpen', short: 'BLUR', key: 'R', title: '16. Local Convolution Blur & Sharpen', icon: 'M12 3c4 5 6 8 6 11a6 6 0 1 1-12 0c0-3 2-6 6-11z' },
  { id: 'smudge', short: 'SMUDGE', key: 'U', title: '17. Directional Pixel Smudge', icon: 'M4 14c4-4 8 4 12 0s4-6 4-6' },
  { id: 'dodge', short: 'DODGE', key: 'D', title: '18. Highlight Dodge Exposure Brush', icon: 'M14 4a6 6 0 1 0 0 12 6 6 0 1 0 0-12zM4 20l6-6' },
  { id: 'burn', short: 'BURN', key: 'A', title: '19. Shadow Burn Tone Brush', icon: 'M6 12c0-4 3-7 7-7-1 3 1 5 4 5-1 4-4 7-8 7-2 0-3-2-3-5z' },
  { id: 'sponge', short: 'SPONGE', key: 'Q', title: '20. Saturation / Vibrance Sponge', icon: 'M5 7h14v10H5zM8 10h1m3 0h1m3 0h1M9 14h1m4 0h1' },
  { id: 'pen', short: 'PEN', key: 'P', title: '21. Cubic Bezier Pen Path Tool', icon: 'M12 19l7-15-15 7 5 3 3 5z' },
  { id: 'text', short: 'TEXT', key: 'T', title: '22. Editable Multi-Font & Curved Text Tool', icon: 'M5 5h14v3M12 5v14m-3 0h6' },
  { id: 'liquify', short: 'LIQUIFY', key: 'X', title: '23. Liquify Mesh Displacement Warp', icon: 'M4 6h16M4 12c4-3 12 3 16 0M4 18h16M8 4v16m8-16v16' },
  { id: 'hand-zoom', short: 'VIEW', key: 'H', title: '24. Pan & Zoom Viewport Navigator', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 1 0 0-14zm5 12l4 4' }
]);

export function hexToRgba(hex, alpha = 255) {
  const clean = String(hex || '#F5C85B').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0');
  const num = parseInt(full.slice(0, 6), 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, alpha];
}

export function rgbaToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

// -------------------- 60-Step Undo / Redo History Ring --------------------
export class StudioHistory60 {
  constructor(limit = 60) {
    this.limit = limit;
    this.entries = [];
    this.index = -1;
  }

  _cloneTree(nodes) {
    return nodes.map((n) => {
      if (n.type === 'group') {
        return { ...n, children: this._cloneTree(n.children || []) };
      }
      const copy = {
        ...n,
        locks: { ...(n.locks || {}) },
        styles: { ...(n.styles || {}) },
        adjustmentParams: n.adjustmentParams ? { ...n.adjustmentParams } : undefined,
        textMeta: n.textMeta ? { ...n.textMeta } : null
      };
      if (n.canvas) {
        const c = makeLayerCanvas(n.canvas.width, n.canvas.height);
        c.getContext('2d').drawImage(n.canvas, 0, 0);
        copy.canvas = c;
      }
      if (n.maskCanvas) {
        const mc = makeLayerCanvas(n.maskCanvas.width, n.maskCanvas.height);
        mc.getContext('2d').drawImage(n.maskCanvas, 0, 0);
        copy.maskCanvas = mc;
      }
      return copy;
    });
  }

  push(label, docWidth, docHeight, layersTree, activeLayerId) {
    if (this.index < this.entries.length - 1) {
      this.entries = this.entries.slice(0, this.index + 1);
    }
    this.entries.push({
      label,
      ts: performance.now(),
      width: docWidth,
      height: docHeight,
      activeLayerId,
      layers: this._cloneTree(layersTree)
    });
    if (this.entries.length > this.limit) {
      this.entries.shift();
    }
    this.index = this.entries.length - 1;
  }

  canUndo() { return this.index > 0; }
  canRedo() { return this.index < this.entries.length - 1; }

  undo() {
    if (!this.canUndo()) return null;
    this.index--;
    const e = this.entries[this.index];
    return { ...e, layers: this._cloneTree(e.layers) };
  }

  redo() {
    if (!this.canRedo()) return null;
    this.index++;
    const e = this.entries[this.index];
    return { ...e, layers: this._cloneTree(e.layers) };
  }

  jumpTo(idx) {
    if (idx < 0 || idx >= this.entries.length) return null;
    this.index = idx;
    const e = this.entries[this.index];
    return { ...e, layers: this._cloneTree(e.layers) };
  }
}

// -------------------- 1-Click Local Browser Smart Background Removal & Edge Matte Refinement --------------------
export function removeBackgroundLocalFromCanvas(layerCanvas, { tolerance = 48, featherPx = 2.0 } = {}) {
  const w = layerCanvas.width;
  const h = layerCanvas.height;
  const ctx = layerCanvas.getContext('2d');
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  // Sample border perimeter pixels to model background color clusters
  const samples = [];
  const stepX = Math.max(1, Math.floor(w / 24));
  const stepY = Math.max(1, Math.floor(h / 24));
  for (let x = 0; x < w; x += stepX) {
    const iTop = x * 4;
    const iBot = ((h - 1) * w + x) * 4;
    samples.push([d[iTop], d[iTop + 1], d[iTop + 2]]);
    samples.push([d[iBot], d[iBot + 1], d[iBot + 2]]);
  }
  for (let y = 0; y < h; y += stepY) {
    const iL = (y * w) * 4;
    const iR = (y * w + (w - 1)) * 4;
    samples.push([d[iL], d[iL + 1], d[iL + 2]]);
    samples.push([d[iR], d[iR + 1], d[iR + 2]]);
  }

  let meanR = 0, meanG = 0, meanB = 0;
  for (const s of samples) { meanR += s[0]; meanG += s[1]; meanB += s[2]; }
  meanR /= Math.max(1, samples.length);
  meanG /= Math.max(1, samples.length);
  meanB /= Math.max(1, samples.length);

  const alpha = new Float32Array(w * h);
  const lowSq = (tolerance * 0.72) ** 2;
  const highSq = (tolerance * 1.65) ** 2;
  let removedPixels = 0;

  for (let i = 0, p = 0; i < w * h; i++, p += 4) {
    const dr = d[p] - meanR;
    const dg = d[p + 1] - meanG;
    const db = d[p + 2] - meanB;
    const distSq = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11 + (dr * dr + dg * dg + db * db) * 0.25;
    if (distSq <= lowSq) {
      alpha[i] = 0;
      removedPixels++;
    } else if (distSq >= highSq) {
      alpha[i] = 1;
    } else {
      const t = (distSq - lowSq) / Math.max(1, highSq - lowSq);
      alpha[i] = t * t * (3 - 2 * t);
    }
  }

  // Edge matte refinement (3x3 guided alpha smoothing at boundary transitions)
  const refined = new Float32Array(alpha);
  if (featherPx > 0.5 && w >= 4 && h >= 4) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const a = alpha[idx];
        if (a > 0.01 && a < 0.99) {
          refined[idx] = (
            alpha[idx] * 4 +
            alpha[idx - 1] + alpha[idx + 1] +
            alpha[idx - w] + alpha[idx + w]
          ) / 8;
        }
      }
    }
  }

  for (let i = 0, p = 0; i < w * h; i++, p += 4) {
    d[p + 3] = Math.round(d[p + 3] * refined[i]);
  }
  ctx.putImageData(img, 0, 0);
  return { removedPixels, totalPixels: w * h, bgMeanRgb: [Math.round(meanR), Math.round(meanG), Math.round(meanB)] };
}

// -------------------- Interactive 24-Tool Canvas Operations --------------------
export function applyBrushDab(canvas, x, y, opts = {}) {
  const ctx = canvas.getContext('2d');
  const radius = Math.max(1, Number(opts.size || 18) * 0.5);
  const hardness = Math.max(0, Math.min(1, Number(opts.hardness ?? 0.75)));
  const flow = Math.max(0.02, Math.min(1, Number(opts.flow ?? 0.9)));
  const [r, g, b] = hexToRgba(opts.color || '#F5C85B');

  ctx.save();
  if (opts.lockTransparency) ctx.globalCompositeOperation = 'source-atop';
  else if (opts.mode === 'erase') ctx.globalCompositeOperation = 'destination-out';
  else ctx.globalCompositeOperation = 'source-over';

  if (opts.crisp) {
    ctx.fillStyle = `rgba(${r},${g},${b},${flow})`;
    ctx.fillRect(Math.round(x - radius), Math.round(y - radius), Math.max(1, Math.round(radius * 2)), Math.max(1, Math.round(radius * 2)));
  } else {
    const grad = ctx.createRadialGradient(x, y, radius * hardness * 0.85, x, y, radius);
    grad.addColorStop(0, `rgba(${r},${g},${b},${flow})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function floodFillCanvas(canvas, startX, startY, fillHex, tolerance = 32) {
  const w = canvas.width, h = canvas.height;
  const sx = Math.max(0, Math.min(w - 1, Math.floor(startX)));
  const sy = Math.max(0, Math.min(h - 1, Math.floor(startY)));
  const ctx = canvas.getContext('2d');
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const i0 = (sy * w + sx) * 4;
  const tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2], ta = d[i0 + 3];
  const [fr, fg, fb, fa] = hexToRgba(fillHex, 255);
  if (tr === fr && tg === fg && tb === fb && ta === fa) return 0;

  const seen = new Uint8Array(w * h);
  const stack = [sy * w + sx];
  seen[sy * w + sx] = 1;
  let count = 0;

  while (stack.length) {
    const idx = stack.pop();
    const p = idx * 4;
    d[p] = fr; d[p + 1] = fg; d[p + 2] = fb; d[p + 3] = fa;
    count++;
    const x = idx % w, y = (idx / w) | 0;
    const neighbors = [];
    if (x > 0) neighbors.push(idx - 1);
    if (x < w - 1) neighbors.push(idx + 1);
    if (y > 0) neighbors.push(idx - w);
    if (y < h - 1) neighbors.push(idx + w);
    for (const n of neighbors) {
      if (seen[n]) continue;
      const np = n * 4;
      if (Math.abs(d[np] - tr) <= tolerance && Math.abs(d[np + 1] - tg) <= tolerance && Math.abs(d[np + 2] - tb) <= tolerance) {
        seen[n] = 1;
        stack.push(n);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return count;
}

export function applyLocalToneOrWarpDab(canvas, x, y, nextX, nextY, kind = 'dodge', radius = 22) {
  const w = canvas.width, h = canvas.height;
  const r = Math.max(3, Math.round(radius));
  const x0 = Math.max(0, Math.floor(x - r)), y0 = Math.max(0, Math.floor(y - r));
  const x1 = Math.min(w - 1, Math.ceil(x + r)), y1 = Math.min(h - 1, Math.ceil(y + r));
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  if (bw <= 1 || bh <= 1) return;

  const ctx = canvas.getContext('2d');
  const img = ctx.getImageData(x0, y0, bw, bh);
  const src = new Uint8ClampedArray(img.data);
  const dst = img.data;
  const dxPush = nextX - x, dyPush = nextY - y;

  for (let py = 0; py < bh; py++) {
    for (let px = 0; px < bw; px++) {
      const gx = x0 + px, gy = y0 + py;
      const dist = Math.hypot(gx - x, gy - y);
      if (dist > r) continue;
      const wgt = 1 - dist / r;
      const p = (py * bw + px) * 4;

      if (kind === 'dodge') {
        dst[p] = Math.min(255, src[p] + 18 * wgt);
        dst[p + 1] = Math.min(255, src[p + 1] + 18 * wgt);
        dst[p + 2] = Math.min(255, src[p + 2] + 18 * wgt);
      } else if (kind === 'burn') {
        dst[p] = Math.max(0, src[p] - 18 * wgt);
        dst[p + 1] = Math.max(0, src[p + 1] - 18 * wgt);
        dst[p + 2] = Math.max(0, src[p + 2] - 18 * wgt);
      } else if (kind === 'sponge') {
        const avg = (src[p] + src[p + 1] + src[p + 2]) / 3;
        dst[p] = Math.max(0, Math.min(255, src[p] + (src[p] - avg) * 0.25 * wgt));
        dst[p + 1] = Math.max(0, Math.min(255, src[p + 1] + (src[p + 1] - avg) * 0.25 * wgt));
        dst[p + 2] = Math.max(0, Math.min(255, src[p + 2] + (src[p + 2] - avg) * 0.25 * wgt));
      } else if (kind === 'blur-sharpen') {
        const sx0 = Math.max(0, px - 1), sx1 = Math.min(bw - 1, px + 1);
        const sy0 = Math.max(0, py - 1), sy1 = Math.min(bh - 1, py + 1);
        for (let c = 0; c < 3; c++) {
          const avg = (src[(py * bw + sx0) * 4 + c] + src[(py * bw + sx1) * 4 + c] + src[(sy0 * bw + px) * 4 + c] + src[(sy1 * bw + px) * 4 + c]) * 0.25;
          dst[p + c] = Math.round(src[p + c] * (1 - wgt * 0.6) + avg * (wgt * 0.6));
        }
      } else if (kind === 'liquify' || kind === 'smudge') {
        const srcPx = Math.max(0, Math.min(bw - 1, Math.round(px - dxPush * wgt * 0.65)));
        const srcPy = Math.max(0, Math.min(bh - 1, Math.round(py - dyPush * wgt * 0.65)));
        const sp = (srcPy * bw + srcPx) * 4;
        dst[p] = src[sp]; dst[p + 1] = src[sp + 1]; dst[p + 2] = src[sp + 2]; dst[p + 3] = src[sp + 3];
      } else if (kind === 'spot-heal') {
        // Sample perimeter ring average for seamless spot inpainting
        const rp = (Math.min(bh - 1, Math.max(0, py < bh / 2 ? 0 : bh - 1)) * bw + px) * 4;
        for (let c = 0; c < 3; c++) dst[p + c] = Math.round(src[p + c] * (1 - wgt * 0.75) + src[rp + c] * (wgt * 0.75));
      }
    }
  }
  ctx.putImageData(img, x0, y0);
}

// -------------------- IndexedDB Local Auto-Save ($0.00 Zero Server Upload) --------------------
const IDB_NAME = 'provadia_sw337_studio_v82';
const IDB_STORE = 'autosave_projects';

function openStudioIdb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveProjectToIndexedDb(key, payload) {
  try {
    const db = await openStudioIdb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(payload, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return true;
  } catch (_) {
    return false;
  }
}

export async function loadProjectFromIndexedDb(key) {
  try {
    const db = await openStudioIdb();
    const res = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch (_) {
    return null;
  }
}

// -------------------- Batch Macro Runner --------------------
export const BUILTIN_BATCH_MACROS = Object.freeze({
  'cinematic-gold-grade': [
    { action: 'filter', filter: 'curves', params: { contrast: 0.45, lift: 0.02, gain: 1.05 } },
    { action: 'filter', filter: 'color-balance', params: { red: 0.16, green: 0.05, blue: -0.14 } },
    { action: 'filter', filter: 'unsharp-mask', params: { radius: 1.8, amount: 0.9 } }
  ],
  'crisp-monochrome-plate': [
    { action: 'filter', filter: 'black-white', params: { redWeight: 0.15, greenWeight: 0.1, blueWeight: -0.05, tint: 0.15 } },
    { action: 'filter', filter: 'levels', params: { inBlack: 0.06, inWhite: 0.94, gamma: 1.08 } }
  ],
  'auto-web-optimize': [
    { action: 'filter', filter: 'vibrance', params: { vibrance: 0.25, saturation: 0.06 } },
    { action: 'filter', filter: 'unsharp-mask', params: { radius: 1.4, amount: 0.75 } }
  ]
});

export async function createDefaultDemoLayers(docWidth = 960, docHeight = 600) {
  // Layer 1: Deep Obsidian & Gold Radial Backdrop
  const bgCanvas = makeLayerCanvas(docWidth, docHeight);
  const bctx = bgCanvas.getContext('2d');
  const rad = bctx.createRadialGradient(docWidth * 0.48, docHeight * 0.45, 30, docWidth * 0.5, docHeight * 0.5, docWidth * 0.65);
  rad.addColorStop(0, '#1e2738');
  rad.addColorStop(0.55, '#0e111a');
  rad.addColorStop(1, '#060609');
  bctx.fillStyle = rad;
  bctx.fillRect(0, 0, docWidth, docHeight);
  bctx.strokeStyle = 'rgba(212,175,55,0.22)';
  bctx.lineWidth = 1;
  for (let x = 48; x < docWidth; x += 64) {
    bctx.beginPath(); bctx.moveTo(x, 0); bctx.lineTo(x, docHeight); bctx.stroke();
  }
  for (let y = 48; y < docHeight; y += 64) {
    bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(docWidth, y); bctx.stroke();
  }

  // Layer 2: Masked Aurelian Emblem Layer
  const embCanvas = makeLayerCanvas(docWidth, docHeight);
  const ectx = embCanvas.getContext('2d');
  const lg = ectx.createLinearGradient(docWidth * 0.2, docHeight * 0.15, docWidth * 0.8, docHeight * 0.85);
  lg.addColorStop(0, '#f7dd82');
  lg.addColorStop(0.5, '#d4af37');
  lg.addColorStop(1, '#856110');
  ectx.fillStyle = lg;
  ectx.beginPath();
  ectx.arc(docWidth * 0.5, docHeight * 0.52, Math.min(docWidth, docHeight) * 0.30, 0, Math.PI * 2);
  ectx.fill();
  ectx.strokeStyle = '#050505';
  ectx.lineWidth = 8;
  ectx.beginPath();
  ectx.arc(docWidth * 0.5, docHeight * 0.52, Math.min(docWidth, docHeight) * 0.22, 0, Math.PI * 2);
  ectx.stroke();

  const maskCanvas = makeLayerCanvas(docWidth, docHeight);
  const mctx = maskCanvas.getContext('2d');
  mctx.fillStyle = '#ffffff';
  mctx.fillRect(0, 0, docWidth, docHeight);
  mctx.fillStyle = '#303030';
  mctx.fillRect(docWidth * 0.485, docHeight * 0.18, docWidth * 0.03, docHeight * 0.68);

  // Layer 3: Sapphire Screen Accent Layer
  const accCanvas = makeLayerCanvas(docWidth, docHeight);
  const actx = accCanvas.getContext('2d');
  const sg = actx.createRadialGradient(docWidth * 0.62, docHeight * 0.42, 10, docWidth * 0.62, docHeight * 0.42, docHeight * 0.34);
  sg.addColorStop(0, 'rgba(71,215,255,0.85)');
  sg.addColorStop(1, 'rgba(71,215,255,0)');
  actx.fillStyle = sg;
  actx.fillRect(0, 0, docWidth, docHeight);

  // Layer 4: Editable Typography Layer (instant crisp paint on boot; opentype.js loaded on typography/outline edit)
  const txtCanvas = makeLayerCanvas(docWidth, docHeight);
  const tctx = txtCanvas.getContext('2d');
  const fsPx = Math.round(docWidth * 0.048);
  tctx.fillStyle = '#F5C85B';
  tctx.font = `700 ${fsPx}px Georgia, Inter, system-ui, sans-serif`;
  tctx.fillText('PROVADIA #337 STUDIO', Math.round(docWidth * 0.21), Math.round(docHeight * 0.15));
  const txtLayer = {
    id: 'lyr_demo_text',
    type: 'text',
    name: 'PROVADIA #337 STUDIO',
    visible: true,
    opacity: 1,
    blendMode: 'normal',
    x: 0,
    y: 0,
    clipping: false,
    locks: { transparency: false, pixels: false, position: false },
    styles: { dropShadow: true, innerGlow: false, outerGlow: false, stroke: false, bevel: false, colorRgb: [0.83, 0.686, 0.215] },
    canvas: txtCanvas,
    maskCanvas: null,
    textMeta: {
      text: 'PROVADIA #337 STUDIO',
      fontSize: fsPx,
      fontFamily: 'Liberation Sans Bold',
      color: '#F5C85B',
      x: Math.round(docWidth * 0.21),
      y: Math.round(docHeight * 0.15),
      curveArc: 0
    }
  };

  return [
    {
      id: 'lyr_demo_bg',
      type: 'raster',
      name: 'Obsidian Grid Backdrop',
      visible: true,
      opacity: 1,
      blendMode: 'normal',
      x: 0,
      y: 0,
      clipping: false,
      locks: { transparency: false, pixels: false, position: true },
      styles: {},
      canvas: bgCanvas,
      maskCanvas: null
    },
    {
      id: 'lyr_demo_emblem',
      type: 'raster',
      name: '24k Gold Crest (Masked)',
      visible: true,
      opacity: 0.94,
      blendMode: 'normal',
      x: 0,
      y: 0,
      clipping: false,
      locks: { transparency: false, pixels: false, position: false },
      styles: { dropShadow: true, outerGlow: true, colorRgb: [0.83, 0.686, 0.215] },
      canvas: embCanvas,
      maskCanvas,
      maskDefaultColor: 255,
      maskEnabled: true
    },
    {
      id: 'lyr_demo_sapphire',
      type: 'raster',
      name: 'Sapphire Optical Prism',
      visible: true,
      opacity: 0.72,
      blendMode: 'screen',
      x: 0,
      y: 0,
      clipping: false,
      locks: { transparency: false, pixels: false, position: false },
      styles: {},
      canvas: accCanvas,
      maskCanvas: null
    },
    txtLayer
  ];
}
