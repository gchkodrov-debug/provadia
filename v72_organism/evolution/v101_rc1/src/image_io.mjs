import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

/**
 * Pure-Node PNG encoder + Windows .NET System.Drawing PNG/JPEG decoder.
 * Zero external native addons, deterministic RGBA buffers, offline-safe.
 */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([len, combined, crcBuf]);
}

export function encodePngRGBA(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // Filter type None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

export function writePngRGBA(filePath, width, height, rgba) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const png = encodePngRGBA(width, height, rgba);
  fs.writeFileSync(filePath, png);
  return png;
}

/**
 * Decodes PNG or JPEG into RGBA Buffer at optional maxDim using Windows .NET System.Drawing.
 * Returns { width, height, origWidth, origHeight, rgba: Buffer }.
 */
export function decodeImageRGBA(imagePath, targetMaxDim = 512) {
  const absPath = path.resolve(imagePath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Input image not found: ${absPath}`);
  }
  const tmpRaw = path.join(
    path.dirname(absPath),
    `._evo_tmp_${process.pid}_${Date.now()}.rgba`
  );
  const psScript = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Bitmap]::FromFile('${absPath.replace(/'/g, "''")}')
$ow = $src.Width; $oh = $src.Height
$maxD = ${Math.max(16, Math.floor(targetMaxDim))}
$scale = [Math]::Min(1.0, [Math]::Min($maxD / [double]$ow, $maxD / [double]$oh))
$w = [Math]::Max(1, [int][Math]::Round($ow * $scale))
$h = [Math]::Max(1, [int][Math]::Round($oh * $scale))
$bmp = New-Object System.Drawing.Bitmap($w, $h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($src, 0, 0, $w, $h)
$g.Dispose()
$src.Dispose()
$rect = New-Object System.Drawing.Rectangle(0, 0, $w, $h)
$bd = $bmp.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bytes = New-Object byte[] ($w * $h * 4)
[System.Runtime.InteropServices.Marshal]::Copy($bd.Scan0, $bytes, 0, $bytes.Length)
$bmp.UnlockBits($bd)
$bmp.Dispose()
[System.IO.File]::WriteAllBytes('${tmpRaw.replace(/'/g, "''")}', $bytes)
Write-Output "$ow,$oh,$w,$h"
`;
  try {
    const out = execFileSync(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', psScript],
      { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }
    ).trim();
    const lastLine = out.split(/\r?\n/).pop().trim();
    const [origWidth, origHeight, width, height] = lastLine.split(',').map(Number);
    const bgra = fs.readFileSync(tmpRaw);
    // Convert BGRA (System.Drawing Format32bppArgb little-endian) to RGBA
    const rgba = Buffer.allocUnsafe(bgra.length);
    for (let i = 0; i < bgra.length; i += 4) {
      rgba[i] = bgra[i + 2];     // R
      rgba[i + 1] = bgra[i + 1]; // G
      rgba[i + 2] = bgra[i];     // B
      rgba[i + 3] = bgra[i + 3]; // A
    }
    return { width, height, origWidth, origHeight, rgba };
  } finally {
    if (fs.existsSync(tmpRaw)) fs.unlinkSync(tmpRaw);
  }
}

export function sampleBilinearRGBA(img, u, v) {
  const fx = Math.max(0, Math.min(img.width - 1.001, u * (img.width - 1)));
  const fy = Math.max(0, Math.min(img.height - 1.001, v * (img.height - 1)));
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = Math.min(img.width - 1, x0 + 1);
  const y1 = Math.min(img.height - 1, y0 + 1);
  const tx = fx - x0;
  const ty = fy - y0;

  const i00 = (y0 * img.width + x0) * 4;
  const i10 = (y0 * img.width + x1) * 4;
  const i01 = (y1 * img.width + x0) * 4;
  const i11 = (y1 * img.width + x1) * 4;
  const d = img.rgba;

  const out = [0, 0, 0, 0];
  for (let c = 0; c < 4; c++) {
    const top = d[i00 + c] * (1 - tx) + d[i10 + c] * tx;
    const bot = d[i01 + c] * (1 - tx) + d[i11 + c] * tx;
    out[c] = top * (1 - ty) + bot * ty;
  }
  return out;
}

export function cropRGBA(img, x0, y0, cw, ch) {
  const out = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) {
    const sy = Math.max(0, Math.min(img.height - 1, y0 + y));
    for (let x = 0; x < cw; x++) {
      const sx = Math.max(0, Math.min(img.width - 1, x0 + x));
      const si = (sy * img.width + sx) * 4;
      const di = (y * cw + x) * 4;
      out[di] = img.rgba[si];
      out[di + 1] = img.rgba[si + 1];
      out[di + 2] = img.rgba[si + 2];
      out[di + 3] = img.rgba[si + 3];
    }
  }
  return { width: cw, height: ch, rgba: out };
}

export function resizeRGBA(img, nw, nh) {
  const out = Buffer.alloc(nw * nh * 4);
  for (let y = 0; y < nh; y++) {
    const v = nh > 1 ? y / (nh - 1) : 0.5;
    for (let x = 0; x < nw; x++) {
      const u = nw > 1 ? x / (nw - 1) : 0.5;
      const [r, g, b, a] = sampleBilinearRGBA(img, u, v);
      const di = (y * nw + x) * 4;
      out[di] = Math.round(r);
      out[di + 1] = Math.round(g);
      out[di + 2] = Math.round(b);
      out[di + 3] = Math.round(a);
    }
  }
  return { width: nw, height: nh, rgba: out };
}
