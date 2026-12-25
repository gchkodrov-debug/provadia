// PROVADIA v82.0.0 — Software #337 Multi-Format Raster & Binary .PSD Codec Engine
// Client-side import & export for binary .PSD (ag-psd), .PNG / quantized .PNG (UPNG.js),
// .JPG / .WebP / .AVIF (@jsquash WebAssembly), .TIFF (UTIF.js), .BMP, .ICO, .GIF, and 16-bit Camera RAW.
// Preserves nested layer groups, 27 blend modes, opacity, locks, raster masks, clipping masks,
// and editable text layer metadata (invalidateTextLayers: true + live typography composite).
// Zero network file uploads. A PROVADIA Production.

import { readPsd, writePsdUint8Array } from '../vendor/ag-psd.mjs';
import { UTIF, UPNG } from '../vendor/raster-codecs.mjs';
import { encodeWebp, decodeWebp, encodeJpeg, decodeJpeg, encodeAvif, decodeAvif } from '../vendor/jsquash-codecs.mjs';
import * as opentypeNs from '../vendor/opentype.mjs';
import { normalizeBlendMode, toPsdBlendMode } from './webgl2_compositor.mjs';

const opentype = opentypeNs.parse ? opentypeNs : (opentypeNs.default || opentypeNs);
const FONT_CACHE = new Map();

export const BUNDLED_STUDIO_FONTS = Object.freeze({
  'Liberation Sans': '/studio/vendor/fonts/LiberationSans-Regular.ttf',
  'Liberation Sans Bold': '/studio/vendor/fonts/LiberationSans-Bold.ttf',
  'Liberation Serif': '/studio/vendor/fonts/LiberationSerif-Regular.ttf',
  'Liberation Mono': '/studio/vendor/fonts/LiberationMono-Regular.ttf'
});

export async function loadBundledFont(fontName = 'Liberation Sans Bold') {
  const url = BUNDLED_STUDIO_FONTS[fontName] || BUNDLED_STUDIO_FONTS['Liberation Sans Bold'];
  if (!FONT_CACHE.has(url)) {
    const resp = await fetch(url);
    const ab = await resp.arrayBuffer();
    FONT_CACHE.set(url, opentype.parse(ab));
  }
  return FONT_CACHE.get(url);
}

let uidSeq = 1;
export function nextLayerId(prefix = 'lyr') {
  return `${prefix}_${uidSeq++}`;
}

export function makeLayerCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

export async function renderTextToLayerCanvas(layer, docWidth, docHeight) {
  if (!layer.canvas) layer.canvas = makeLayerCanvas(docWidth, docHeight);
  layer.canvas.width = docWidth;
  layer.canvas.height = docHeight;
  const ctx = layer.canvas.getContext('2d');
  ctx.clearRect(0, 0, docWidth, docHeight);

  const meta = layer.textMeta || {};
  const str = String(meta.text ?? layer.name ?? 'PROVADIA');
  const fontSize = Math.max(8, Number(meta.fontSize || 42));
  const color = meta.color || '#F5C85B';
  const tx = Number(meta.x ?? Math.round(docWidth * 0.08));
  const ty = Number(meta.y ?? Math.round(docHeight * 0.25 + fontSize));
  const curveArc = Number(meta.curveArc || 0);

  try {
    const font = await loadBundledFont(meta.fontFamily || 'Liberation Sans Bold');
    ctx.fillStyle = color;
    if (Math.abs(curveArc) > 0.01) {
      // Curved / warped baseline rendering via per-glyph opentype outline transform
      let advX = 0;
      const radius = Math.max(80, 360 / Math.abs(curveArc));
      const sign = curveArc >= 0 ? 1 : -1;
      for (const ch of str) {
        const glyph = font.charToGlyph(ch);
        const w = ((glyph.advanceWidth || 500) / font.unitsPerEm) * fontSize;
        const theta = ((advX - (str.length * fontSize * 0.26)) / radius) * sign;
        ctx.save();
        ctx.translate(tx + Math.sin(theta) * radius, ty - sign * (radius - Math.cos(theta) * radius));
        ctx.rotate(theta);
        const p = glyph.getPath(0, 0, fontSize);
        const p2d = new Path2D(p.toPathData(2));
        ctx.fill(p2d);
        ctx.restore();
        advX += w;
      }
    } else {
      const path = font.getPath(str, tx, ty, fontSize);
      const p2d = new Path2D(path.toPathData(2));
      ctx.fill(p2d);
    }
  } catch (_) {
    ctx.fillStyle = color;
    ctx.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
    ctx.fillText(str, tx, ty);
  }
  return layer.canvas;
}

function imageDataOrCanvasToDocCanvas(node, docW, docH, isMask = false) {
  const c = makeLayerCanvas(docW, docH);
  const ctx = c.getContext('2d');
  if (isMask) {
    const defVal = typeof node.defaultColor === 'number' ? node.defaultColor : 255;
    ctx.fillStyle = `rgb(${defVal},${defVal},${defVal})`;
    ctx.fillRect(0, 0, docW, docH);
  }
  const left = Number(node.left || 0);
  const top = Number(node.top || 0);
  if (node.canvas) {
    ctx.drawImage(node.canvas, left, top);
  } else if (node.imageData && node.imageData.data) {
    const tmp = makeLayerCanvas(node.imageData.width, node.imageData.height);
    const tctx = tmp.getContext('2d');
    const id = new ImageData(
      new Uint8ClampedArray(node.imageData.data.buffer, node.imageData.data.byteOffset, node.imageData.data.byteLength),
      node.imageData.width,
      node.imageData.height
    );
    tctx.putImageData(id, 0, 0);
    ctx.drawImage(tmp, left, top);
  }
  return c;
}

async function psdNodeToStudioLayer(node, docW, docH) {
  if (Array.isArray(node.children)) {
    const children = [];
    for (const ch of node.children) {
      children.push(await psdNodeToStudioLayer(ch, docW, docH));
    }
    return {
      id: nextLayerId('grp'),
      type: 'group',
      name: node.name || 'Layer Group',
      visible: !node.hidden,
      expanded: node.opened !== false,
      opacity: typeof node.opacity === 'number' ? node.opacity : 1,
      blendMode: normalizeBlendMode(node.blendMode || 'normal'),
      children
    };
  }

  const hasPixels = Boolean(node.canvas || (node.imageData && node.imageData.width > 0 && node.imageData.height > 0));
  const canvas = hasPixels ? imageDataOrCanvasToDocCanvas(node, docW, docH, false) : makeLayerCanvas(docW, docH);
  let maskCanvas = null;
  let maskDefaultColor = 0;
  if (node.mask && (node.mask.canvas || node.mask.imageData)) {
    maskDefaultColor = typeof node.mask.defaultColor === 'number' ? node.mask.defaultColor : 0;
    maskCanvas = imageDataOrCanvasToDocCanvas(node.mask, docW, docH, true);
  }

  const layer = {
    id: nextLayerId('lyr'),
    type: node.text ? 'text' : 'raster',
    name: node.name || (node.text ? node.text.text : 'Layer'),
    visible: !node.hidden,
    opacity: typeof node.opacity === 'number' ? Math.max(0, Math.min(1, node.opacity)) : 1,
    blendMode: normalizeBlendMode(node.blendMode || 'normal'),
    x: 0,
    y: 0,
    clipping: Boolean(node.clipping),
    locks: {
      transparency: Boolean(node.transparencyProtected),
      pixels: Boolean(node.compositeProtected),
      position: Boolean(node.positionProtected)
    },
    styles: {
      dropShadow: false,
      innerGlow: false,
      outerGlow: false,
      stroke: false,
      bevel: false,
      colorRgb: [0.83, 0.686, 0.215]
    },
    canvas,
    maskCanvas,
    maskDefaultColor,
    maskEnabled: node.mask ? !node.mask.disabled : true,
    editMask: false,
    textMeta: node.text ? {
      rawPsdText: node.text,
      text: String(node.text.text || ''),
      fontSize: Number(node.text.style?.fontSize || 42),
      fontFamily: 'Liberation Sans Bold',
      color: node.text.style?.fillColor
        ? `rgb(${Math.round(node.text.style.fillColor.r ?? 245)},${Math.round(node.text.style.fillColor.g ?? 200)},${Math.round(node.text.style.fillColor.b ?? 91)})`
        : '#F5C85B',
      x: Array.isArray(node.text.transform) ? Math.max(8, Math.round(node.text.transform[4] || 24)) : Math.max(8, Number(node.left || 24)),
      y: Array.isArray(node.text.transform) ? Math.max(24, Math.round(node.text.transform[5] || 56)) : Math.max(24, Number(node.top || 56)),
      curveArc: 0
    } : null
  };

  if (layer.type === 'text' && !hasPixels) {
    await renderTextToLayerCanvas(layer, docW, docH);
  }
  return layer;
}

export async function importPsdBytes(uint8OrArrayBuffer) {
  const bytes = uint8OrArrayBuffer instanceof Uint8Array ? uint8OrArrayBuffer : new Uint8Array(uint8OrArrayBuffer);
  const psd = readPsd(bytes, { useImageData: true });
  const docW = Math.max(1, psd.width || 1024);
  const docH = Math.max(1, psd.height || 640);
  const layers = [];
  if (Array.isArray(psd.children) && psd.children.length > 0) {
    for (const ch of psd.children) {
      layers.push(await psdNodeToStudioLayer(ch, docW, docH));
    }
  } else if (psd.imageData || psd.canvas) {
    layers.push(await psdNodeToStudioLayer({ name: 'Background', imageData: psd.imageData, canvas: psd.canvas, opacity: 1, blendMode: 'normal' }, docW, docH));
  }
  return { width: docW, height: docH, layers, psdRawMeta: { bitsPerChannel: psd.bitsPerChannel || 8, colorMode: psd.colorMode ?? 3 } };
}

function canvasToImageData(canvas) {
  const ctx = canvas.getContext('2d');
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

function studioNodeToPsdLayer(layer, docW, docH) {
  if (layer.type === 'group') {
    return {
      name: layer.name || 'Group',
      hidden: layer.visible === false,
      opened: layer.expanded !== false,
      opacity: layer.opacity ?? 1,
      blendMode: toPsdBlendMode(layer.blendMode || 'normal'),
      children: (layer.children || []).map((ch) => studioNodeToPsdLayer(ch, docW, docH)).filter(Boolean)
    };
  }
  if (layer.type === 'adjustment') {
    return null;
  }

  let exportCanvas = layer.canvas;
  if ((layer.x || 0) !== 0 || (layer.y || 0) !== 0) {
    exportCanvas = makeLayerCanvas(docW, docH);
    exportCanvas.getContext('2d').drawImage(layer.canvas, layer.x || 0, layer.y || 0);
  }

  const out = {
    name: layer.name || 'Layer',
    top: 0,
    left: 0,
    bottom: docH,
    right: docW,
    hidden: layer.visible === false,
    opacity: layer.opacity ?? 1,
    blendMode: toPsdBlendMode(layer.blendMode || 'normal'),
    clipping: Boolean(layer.clipping),
    transparencyProtected: Boolean(layer.locks?.transparency),
    compositeProtected: Boolean(layer.locks?.pixels),
    positionProtected: Boolean(layer.locks?.position),
    imageData: canvasToImageData(exportCanvas)
  };

  if (layer.maskCanvas) {
    out.mask = {
      top: 0,
      left: 0,
      bottom: docH,
      right: docW,
      defaultColor: layer.maskDefaultColor ?? 0,
      disabled: layer.maskEnabled === false,
      imageData: canvasToImageData(layer.maskCanvas)
    };
  }

  if (layer.type === 'text' || layer.textMeta) {
    const tm = layer.textMeta || {};
    out.text = {
      ...(tm.rawPsdText || {}),
      text: String(tm.text ?? layer.name ?? '')
    };
  }
  return out;
}

export function exportPsdBytes(docWidth, docHeight, layersTree, compositeCanvas) {
  const children = layersTree.map((l) => studioNodeToPsdLayer(l, docWidth, docHeight)).filter(Boolean);
  const psdObj = {
    width: docWidth,
    height: docHeight,
    channels: 4,
    bitsPerChannel: 8,
    imageData: canvasToImageData(compositeCanvas),
    children
  };
  const bytes = writePsdUint8Array(psdObj, { invalidateTextLayers: true });
  return { bytes, invalidateTextLayers: true, layerCount: children.length };
}

export async function exportCompositeFormat(compositeCanvas, format = 'png', options = {}) {
  const fmt = String(format || 'png').toLowerCase().replace(/^\./, '');
  const w = compositeCanvas.width;
  const h = compositeCanvas.height;
  const imgData = canvasToImageData(compositeCanvas);

  if (fmt === 'png') {
    if (options.quantizeColors && options.quantizeColors > 0) {
      const ab = UPNG.encode([imgData.data.buffer], w, h, options.quantizeColors);
      return new Uint8Array(ab);
    }
    const blob = await new Promise((r) => compositeCanvas.toBlob(r, 'image/png'));
    return new Uint8Array(await blob.arrayBuffer());
  }

  if (fmt === 'webp') {
    try {
      return await encodeWebp(imgData, { quality: options.quality ?? 88 });
    } catch (_) {
      const blob = await new Promise((r) => compositeCanvas.toBlob(r, 'image/webp', (options.quality ?? 88) / 100));
      return new Uint8Array(await blob.arrayBuffer());
    }
  }

  if (fmt === 'jpg' || fmt === 'jpeg') {
    try {
      return await encodeJpeg(imgData, { quality: options.quality ?? 90 });
    } catch (_) {
      const blob = await new Promise((r) => compositeCanvas.toBlob(r, 'image/jpeg', (options.quality ?? 90) / 100));
      return new Uint8Array(await blob.arrayBuffer());
    }
  }

  if (fmt === 'avif') {
    return await encodeAvif(imgData, { quality: options.quality ?? 75, speed: 8 });
  }

  if (fmt === 'tiff' || fmt === 'tif') {
    const ab = UTIF.encodeImage(imgData.data, w, h);
    return new Uint8Array(ab);
  }

  if (fmt === 'bmp') {
    return encodeBmp32(imgData);
  }

  if (fmt === 'ico') {
    const iconSize = Math.min(256, Math.max(16, options.size || 64));
    const c = makeLayerCanvas(iconSize, iconSize);
    c.getContext('2d').drawImage(compositeCanvas, 0, 0, iconSize, iconSize);
    const pngBlob = await new Promise((r) => c.toBlob(r, 'image/png'));
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
    return wrapPngInIco(pngBytes, iconSize, iconSize);
  }

  throw new Error('Unsupported export format: ' + fmt);
}

function encodeBmp32(imgData) {
  const { width: w, height: h, data } = imgData;
  const pixelBytes = w * h * 4;
  const fileSize = 54 + pixelBytes;
  const buf = new ArrayBuffer(fileSize);
  const dv = new DataView(buf);
  dv.setUint8(0, 0x42); dv.setUint8(1, 0x4d); // 'BM'
  dv.setUint32(2, fileSize, true);
  dv.setUint32(10, 54, true);
  dv.setUint32(14, 40, true);
  dv.setInt32(18, w, true);
  dv.setInt32(22, -h, true); // top-down DIB
  dv.setUint16(26, 1, true);
  dv.setUint16(28, 32, true);
  dv.setUint32(34, pixelBytes, true);
  const out = new Uint8Array(buf);
  let p = 54;
  for (let i = 0; i < data.length; i += 4) {
    out[p++] = data[i + 2];
    out[p++] = data[i + 1];
    out[p++] = data[i];
    out[p++] = data[i + 3];
  }
  return out;
}

function wrapPngInIco(pngBytes, w, h) {
  const out = new Uint8Array(22 + pngBytes.length);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 0, true);
  dv.setUint16(2, 1, true); // ICON
  dv.setUint16(4, 1, true); // 1 image
  out[6] = w >= 256 ? 0 : w;
  out[7] = h >= 256 ? 0 : h;
  out[8] = 0; out[9] = 0;
  dv.setUint16(10, 1, true);
  dv.setUint16(12, 32, true);
  dv.setUint32(14, pngBytes.length, true);
  dv.setUint32(18, 22, true);
  out.set(pngBytes, 22);
  return out;
}

let rawWorker = null;
let rawSeq = 1;
const rawPending = new Map();

function ensureRawWorker() {
  if (!rawWorker) {
    rawWorker = new Worker(new URL('./raw_worker.js', import.meta.url), { type: 'module' });
    rawWorker.onmessage = (ev) => {
      const msg = ev.data || {};
      const rec = rawPending.get(msg.id);
      if (!rec) return;
      rawPending.delete(msg.id);
      if (msg.ok) rec.resolve(msg);
      else rec.reject(new Error(msg.error || 'RAW decode failed'));
    };
  }
  return rawWorker;
}

export function developRawBufferInWorker(rawUint8, settings = {}) {
  const worker = ensureRawWorker();
  const id = rawSeq++;
  const copy = new Uint8Array(rawUint8).slice();
  return new Promise((resolve, reject) => {
    rawPending.set(id, { resolve, reject });
    worker.postMessage({ id, cmd: 'DEVELOP_RAW_FILE', payload: { rawBuffer: copy.buffer, settings } }, [copy.buffer]);
  });
}

export async function importAnyRasterBytes(bytes, extOrMime = '') {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const tag = String(extOrMime || '').toLowerCase();

  if (tag.includes('psd') || (u8[0] === 0x38 && u8[1] === 0x42 && u8[2] === 0x50 && u8[3] === 0x53)) {
    return await importPsdBytes(u8);
  }

  if (/\.(dng|cr2|nef|arw|rw2)$/.test(tag) || String.fromCharCode(...u8.slice(0, 8)) === 'PRVRAW16') {
    const dev = await developRawBufferInWorker(u8, { kelvinWb: 5500, exposureEv: 0.2, contrast: 0.25 });
    const c = makeLayerCanvas(dev.width, dev.height);
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(dev.rgbaBuffer), dev.width, dev.height), 0, 0);
    return {
      width: dev.width,
      height: dev.height,
      layers: [{ id: nextLayerId('raw'), type: 'raster', name: 'Developed 16-Bit RAW', visible: true, opacity: 1, blendMode: 'normal', x: 0, y: 0, locks: {}, styles: {}, canvas: c }]
    };
  }

  if (tag.includes('tif') || (u8[0] === 0x49 && u8[1] === 0x49 && u8[2] === 42) || (u8[0] === 0x4d && u8[1] === 0x4d && u8[3] === 42)) {
    const ifds = UTIF.decode(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength));
    UTIF.decodeImage(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength), ifds[0]);
    const rgba = UTIF.toRGBA8(ifds[0]);
    const w = ifds[0].width, h = ifds[0].height;
    const c = makeLayerCanvas(w, h);
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba), w, h), 0, 0);
    return {
      width: w,
      height: h,
      layers: [{ id: nextLayerId('tif'), type: 'raster', name: 'TIFF Layer', visible: true, opacity: 1, blendMode: 'normal', x: 0, y: 0, locks: {}, styles: {}, canvas: c }]
    };
  }

  if (tag.includes('avif')) {
    const img = await decodeAvif(u8);
    const c = makeLayerCanvas(img.width, img.height);
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(img.data), img.width, img.height), 0, 0);
    return { width: img.width, height: img.height, layers: [{ id: nextLayerId('avif'), type: 'raster', name: 'AVIF Layer', visible: true, opacity: 1, blendMode: 'normal', x: 0, y: 0, locks: {}, styles: {}, canvas: c }] };
  }

  if (tag.includes('webp')) {
    try {
      const img = await decodeWebp(u8);
      const c = makeLayerCanvas(img.width, img.height);
      c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(img.data), img.width, img.height), 0, 0);
      return { width: img.width, height: img.height, layers: [{ id: nextLayerId('webp'), type: 'raster', name: 'WebP Layer', visible: true, opacity: 1, blendMode: 'normal', x: 0, y: 0, locks: {}, styles: {}, canvas: c }] };
    } catch (_) {}
  }

  if (tag.includes('jpg') || tag.includes('jpeg')) {
    try {
      const img = await decodeJpeg(u8);
      const c = makeLayerCanvas(img.width, img.height);
      c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(img.data), img.width, img.height), 0, 0);
      return { width: img.width, height: img.height, layers: [{ id: nextLayerId('jpg'), type: 'raster', name: 'JPEG Layer', visible: true, opacity: 1, blendMode: 'normal', x: 0, y: 0, locks: {}, styles: {}, canvas: c }] };
    } catch (_) {}
  }

  // Standard browser ImageBitmap decode (.PNG, .GIF, .BMP, .ICO, .WebP, .JPG)
  const blob = new Blob([u8]);
  const bmp = await createImageBitmap(blob);
  const c = makeLayerCanvas(bmp.width, bmp.height);
  c.getContext('2d').drawImage(bmp, 0, 0);
  bmp.close();
  return {
    width: c.width,
    height: c.height,
    layers: [{ id: nextLayerId('img'), type: 'raster', name: 'Imported Raster', visible: true, opacity: 1, blendMode: 'normal', x: 0, y: 0, locks: {}, styles: {}, canvas: c }]
  };
}
