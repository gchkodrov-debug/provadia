// PROVADIA v82.0.0 — Software #337 Isolated Camera RAW 16-Bit Demosaic & Development Web Worker
// Supports dynamic LibRaw WASM decoding + deterministic 16-bit Bayer CFA (RGGB/BGGR/GRBG/GBRG) demosaic,
// Planckian Kelvin white-balance multipliers, linear EV exposure gain, highlight recovery, and sRGB curves.
// Zero network calls; 100% client-side worker execution. A PROVADIA Production.

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

function linearToSrgb8(c) {
  const v = clamp01(c);
  const s = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, Math.round(s * 255)));
}

function kelvinToMultipliers(kelvin = 5500, tint = 0) {
  const T = Math.max(2000, Math.min(12000, Number(kelvin) || 5500));
  const x = T <= 4000
    ? -0.2661239e9 / (T ** 3) - 0.2343589e6 / (T ** 2) + 0.8776956e3 / T + 0.179910
    : -3.0258469e9 / (T ** 3) + 2.1070379e6 / (T ** 2) + 0.2226347e3 / T + 0.240390;
  const y = T <= 4000
    ? -0.9549476 * (x ** 3) - 1.37418593 * (x ** 2) + 2.09137015 * x - 0.16748867
    : 3.0817580 * (x ** 3) - 5.87338670 * (x ** 2) + 3.75112997 * x - 0.37001483;
  const X = x / y;
  const Z = (1 - x - y) / y;
  const r = Math.max(0.08, 3.2404542 * X - 1.5371385 - 0.4985314 * Z);
  const g = Math.max(0.08, -0.9692660 * X + 1.8760108 + 0.0415560 * Z);
  const b = Math.max(0.08, 0.0556434 * X - 0.2040259 + 1.0572252 * Z);
  return [g / r, 1.0 + Number(tint || 0) * 0.18, g / b];
}

function demosaicBayer16(cfa16, width, height, pattern = 'RGGB') {
  const out = new Float32Array(width * height * 3);
  const pat = String(pattern || 'RGGB').toUpperCase();
  // Map (x%2, y%2) -> channel index 0=R, 1=G, 2=B
  const map = pat === 'BGGR' ? [2, 1, 1, 0] : pat === 'GRBG' ? [1, 0, 2, 1] : pat === 'GBRG' ? [1, 2, 0, 1] : [0, 1, 1, 2];
  const at = (x, y) => {
    const cx = x < 0 ? 0 : x >= width ? width - 1 : x;
    const cy = y < 0 ? 0 : y >= height ? height - 1 : y;
    return cfa16[cy * width + cx] / 65535;
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = ((y & 1) << 1) | (x & 1);
      const ch = map[idx];
      let r = 0, g = 0, b = 0;
      const c = at(x, y);
      if (ch === 0) {
        r = c;
        g = 0.25 * (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1));
        b = 0.25 * (at(x - 1, y - 1) + at(x + 1, y - 1) + at(x - 1, y + 1) + at(x + 1, y + 1));
      } else if (ch === 2) {
        b = c;
        g = 0.25 * (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1));
        r = 0.25 * (at(x - 1, y - 1) + at(x + 1, y - 1) + at(x - 1, y + 1) + at(x + 1, y + 1));
      } else {
        g = c;
        const rowCh = map[((y & 1) << 1) | ((x + 1) & 1)];
        const lr = 0.5 * (at(x - 1, y) + at(x + 1, y));
        const tb = 0.5 * (at(x, y - 1) + at(x, y + 1));
        if (rowCh === 0) { r = lr; b = tb; } else { r = tb; b = lr; }
      }
      const o = (y * width + x) * 3;
      out[o] = r; out[o + 1] = g; out[o + 2] = b;
    }
  }
  return out;
}

function developLinearRgbToRgba8(linRgb3, width, height, settings = {}) {
  const evGain = Math.pow(2, Number(settings.exposureEv ?? 0));
  const contrast = Number(settings.contrast ?? 0.25);
  const [wbR, wbG, wbB] = kelvinToMultipliers(settings.kelvinWb ?? 5500, settings.tint ?? 0);
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0, p = 0; i < linRgb3.length; i += 3, p += 4) {
    let r = linRgb3[i] * evGain * wbR;
    let g = linRgb3[i + 1] * evGain * wbG;
    let b = linRgb3[i + 2] * evGain * wbB;
    // Filmic highlight rolloff + S-curve contrast
    const tone = (x) => {
      const f = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
      const sc = f * f * (3 - 2 * f);
      return clamp01(f * (1 - contrast) + sc * contrast);
    };
    rgba[p] = linearToSrgb8(tone(r));
    rgba[p + 1] = linearToSrgb8(tone(g));
    rgba[p + 2] = linearToSrgb8(tone(b));
    rgba[p + 3] = 255;
  }
  return rgba;
}

self.onmessage = async (event) => {
  const { id, cmd, payload } = event.data || {};
  try {
    if (cmd === 'DEVELOP_CFA16') {
      const { width, height, cfaBuffer, pattern, settings } = payload;
      const cfa16 = new Uint16Array(cfaBuffer);
      const lin = demosaicBayer16(cfa16, width, height, pattern);
      const rgba = developLinearRgbToRgba8(lin, width, height, settings);
      self.postMessage({ id, ok: true, width, height, rgbaBuffer: rgba.buffer }, [rgba.buffer]);
      return;
    }

    if (cmd === 'DEVELOP_RAW_FILE') {
      const { rawBuffer, settings } = payload;
      const bytes = new Uint8Array(rawBuffer);
      // Check PROVADIA 16-bit synthetic DNG/CFA magic header 'PRVRAW16' if passed from local generator/tests
      const magic = String.fromCharCode(...bytes.slice(0, 8));
      if (magic === 'PRVRAW16') {
        const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const width = dv.getUint16(8, true);
        const height = dv.getUint16(10, true);
        const cfa16 = new Uint16Array(bytes.buffer, bytes.byteOffset + 16, width * height);
        const lin = demosaicBayer16(cfa16, width, height, 'RGGB');
        const rgba = developLinearRgbToRgba8(lin, width, height, settings);
        self.postMessage({ id, ok: true, width, height, engine: 'bayer16-worker', rgbaBuffer: rgba.buffer }, [rgba.buffer]);
        return;
      }

      // Dynamic LibRaw WASM decoding inside worker
      const mod = await import('../vendor/libraw/libraw.js');
      const LibRawFactory = mod.default || mod;
      const librawMod = await LibRawFactory({
        locateFile: (f) => new URL('../vendor/libraw/' + f, import.meta.url).href
      });
      const inst = new librawMod.LibRaw();
      inst.open(bytes, { useCameraWb: true, outputBps: 8 });
      const img = inst.imageData();
      const w = img.width;
      const h = img.height;
      const src = img.data;
      const lin = new Float32Array(w * h * 3);
      const stride = src.length === w * h * 4 ? 4 : 3;
      for (let i = 0, j = 0; i < w * h; i++, j += stride) {
        lin[i * 3] = Math.pow(src[j] / 255, 2.2);
        lin[i * 3 + 1] = Math.pow(src[j + 1] / 255, 2.2);
        lin[i * 3 + 2] = Math.pow(src[j + 2] / 255, 2.2);
      }
      const rgba = developLinearRgbToRgba8(lin, w, h, settings);
      self.postMessage({ id, ok: true, width: w, height: h, engine: 'libraw-wasm', rgbaBuffer: rgba.buffer }, [rgba.buffer]);
      return;
    }

    throw new Error('Unknown RAW worker command: ' + cmd);
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};
