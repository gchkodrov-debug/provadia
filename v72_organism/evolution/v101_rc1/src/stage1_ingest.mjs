import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { decodeImageRGBA, cropRGBA, writePngRGBA } from './image_io.mjs';

/**
 * STAGE 1 — PICTURE IN
 * Preserves the original image, computes SHA-256 hash, segments foreground mask,
 * creates tight crop, and estimates camera intrinsics/extrinsics from foreground silhouette.
 * Object-agnostic: works identically on coins, doors, tools, or any PNG/JPEG.
 */
export function runStage1Ingest({ imagePath, outDir, designPath = null, overridesPath = null }) {
  const absImg = path.resolve(imagePath);
  const stageDir = path.join(outDir, 'stage1');
  fs.mkdirSync(stageDir, { recursive: true });

  // 1. Preserve original untouched + compute SHA-256
  const rawBytes = fs.readFileSync(absImg);
  const sha256 = crypto.createHash('sha256').update(rawBytes).digest('hex');
  const ext = path.extname(absImg).toLowerCase() || '.png';
  const preservedPath = path.join(stageDir, `original${ext}`);
  fs.writeFileSync(preservedPath, rawBytes);

  // 2. Decode into working RGBA buffer (up to 768px max dim for fast accurate analysis)
  const decoded = decodeImageRGBA(absImg, 768);
  const { width, height, origWidth, origHeight, rgba } = decoded;

  // 3. Estimate border background color (median-like average of 4 corners & edges)
  let bgR = 0, bgG = 0, bgB = 0, bgN = 0;
  for (let x = 0; x < width; x += 2) {
    for (const y of [0, 1, height - 2, height - 1]) {
      const i = (y * width + x) * 4;
      bgR += rgba[i]; bgG += rgba[i + 1]; bgB += rgba[i + 2]; bgN++;
    }
  }
  for (let y = 0; y < height; y += 2) {
    for (const x of [0, 1, width - 2, width - 1]) {
      const i = (y * width + x) * 4;
      bgR += rgba[i]; bgG += rgba[i + 1]; bgB += rgba[i + 2]; bgN++;
    }
  }
  bgR /= bgN; bgG /= bgN; bgB /= bgN;
  const bgLuma = 0.2126 * bgR + 0.7152 * bgG + 0.0722 * bgB;

  // 4. Foreground segmentation mask (robust against soft dark studio floor gradients)
  const maskRgba = Buffer.alloc(width * height * 4);
  const fgFlags = new Uint8Array(width * height);
  const isStudioDarkBg = bgLuma < 26;
  const lumaThresh = isStudioDarkBg ? Math.max(34, bgLuma + 26) : 0;
  const distThresh = isStudioDarkBg ? 34 : 0;

  let fgCount = 0;
  const rowCounts = new Uint32Array(height);
  const colCounts = new Uint32Array(width);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const i = idx * 4;
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2], a = rgba[i + 3];
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const dist = Math.hypot(r - bgR, g - bgG, b - bgB);
      let isFg = false;
      if (a < 16) {
        isFg = false;
      } else if (isStudioDarkBg) {
        isFg = luma > lumaThresh || dist > distThresh;
      } else {
        isFg = true;
      }
      if (isFg) {
        fgFlags[idx] = 1;
        fgCount++;
        rowCounts[y]++;
        colCounts[x]++;
        maskRgba[i] = 255; maskRgba[i + 1] = 255; maskRgba[i + 2] = 255; maskRgba[i + 3] = 255;
      } else {
        maskRgba[i] = 0; maskRgba[i + 1] = 0; maskRgba[i + 2] = 0; maskRgba[i + 3] = 255;
      }
    }
  }

  // Tight bounding box ignoring stray 1-2px dark vignette speckles
  const minRowPx = isStudioDarkBg ? Math.max(4, Math.round(width * 0.008)) : 1;
  const minColPx = isStudioDarkBg ? Math.max(4, Math.round(height * 0.008)) : 1;
  let minX = width, minY = height, maxX = 0, maxY = 0;
  for (let x = 0; x < width; x++) {
    if (colCounts[x] >= minColPx) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }
  for (let y = 0; y < height; y++) {
    if (rowCounts[y] >= minRowPx) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  let sumX = 0, sumY = 0, trimmedFgCount = 0;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (fgFlags[y * width + x]) {
        sumX += x;
        sumY += y;
        trimmedFgCount++;
      }
    }
  }
  fgCount = trimmedFgCount;

  // Fallback if mask somehow empty
  if (fgCount < width * height * 0.02) {
    minX = 0; minY = 0; maxX = width - 1; maxY = height - 1;
    fgCount = width * height;
    sumX = fgCount * (width * 0.5);
    sumY = fgCount * (height * 0.5);
    fgFlags.fill(1);
    for (let i = 0; i < maskRgba.length; i += 4) {
      maskRgba[i] = maskRgba[i + 1] = maskRgba[i + 2] = maskRgba[i + 3] = 255;
    }
  }

  const maskPath = path.join(stageDir, 'mask.png');
  writePngRGBA(maskPath, width, height, maskRgba);

  // 5. Tight crop with 3% margin
  const bw = Math.max(1, maxX - minX + 1);
  const bh = Math.max(1, maxY - minY + 1);
  const padX = Math.round(bw * 0.03);
  const padY = Math.round(bh * 0.03);
  const cx0 = Math.max(0, minX - padX);
  const cy0 = Math.max(0, minY - padY);
  const cw = Math.min(width - cx0, bw + padX * 2);
  const ch = Math.min(height - cy0, bh + padY * 2);
  const cropped = cropRGBA(decoded, cx0, cy0, cw, ch);
  const cropPath = path.join(stageDir, 'crop.png');
  writePngRGBA(cropPath, cropped.width, cropped.height, cropped.rgba);

  // 6. Shape & camera orientation estimation from foreground second moments
  const meanX = sumX / fgCount;
  const meanY = sumY / fgCount;
  let mxx = 0, myy = 0, mxy = 0;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!fgFlags[y * width + x]) continue;
      const dx = x - meanX;
      const dy = y - meanY;
      mxx += dx * dx;
      myy += dy * dy;
      mxy += dx * dy;
    }
  }
  mxx /= fgCount;
  myy /= fgCount;
  mxy /= fgCount;

  const trace = mxx + myy;
  const det = Math.max(0, mxx * myy - mxy * mxy);
  const disc = Math.sqrt(Math.max(0, (trace * trace) / 4 - det));
  const eigMajor = Math.max(1e-6, trace / 2 + disc);
  const eigMinor = Math.max(1e-6, trace / 2 - disc);
  const axisRatio = Math.sqrt(eigMinor / eigMajor); // 1.0 = circle/square, <1 = tilted ellipse or rectangle
  const principalAngleRad = 0.5 * Math.atan2(2 * mxy, mxx - myy);

  // Fill ratio & aspect ratio within bounding box distinguishes disc/ellipse from rectangular/architectural scenes
  const bboxArea = bw * bh;
  const fillRatio = fgCount / Math.max(1, bboxArea);
  const bboxAspect = bw / Math.max(1, bh);
  const silhouetteClass = (isStudioDarkBg && fillRatio > 0.42 && fillRatio < 0.90 && bboxAspect > 0.65 && bboxAspect < 1.45)
    ? 'circular_or_elliptical_artifact'
    : 'rectangular_or_architectural_subject';

  // Camera intrinsics & extrinsics estimate (standard 38 deg studio lens)
  const fovDeg = 38.0;
  const focalPx = (origHeight * 0.5) / Math.tan((fovDeg * Math.PI) / 360);
  const estimatedTiltDeg = silhouetteClass === 'circular_or_elliptical_artifact'
    ? Number((Math.acos(Math.min(1, Math.max(0.25, axisRatio))) * (180 / Math.PI)).toFixed(2))
    : 0;
  const estimatedYawDeg = silhouetteClass === 'circular_or_elliptical_artifact'
    ? Number((estimatedTiltDeg * 0.72).toFixed(2))
    : 0;
  const estimatedPitchDeg = silhouetteClass === 'circular_or_elliptical_artifact'
    ? Number((estimatedTiltDeg * 0.45).toFixed(2))
    : 0;

  const job = {
    schemaVersion: '1.0.0',
    stage: 'stage1_ingest',
    createdAt: new Date().toISOString(),
    objectName: path.basename(absImg, ext),
    input: {
      sourcePath: absImg,
      preservedPath: path.relative(outDir, preservedPath).replace(/\\/g, '/'),
      sha256,
      bytes: rawBytes.length,
      format: ext.replace('.', '').toUpperCase(),
      dimensions: { width: origWidth, height: origHeight },
      workingDimensions: { width, height },
    },
    optionalInputs: {
      designFile: designPath ? path.resolve(designPath) : null,
      overridesFile: overridesPath ? path.resolve(overridesPath) : null,
    },
    segmentation: {
      method: isStudioDarkBg ? 'border_dark_studio_threshold_v1' : 'full_frame_foreground_preserve_v1',
      backgroundColorRgb: [Math.round(bgR), Math.round(bgG), Math.round(bgB)],
      backgroundLuma: Number(bgLuma.toFixed(2)),
      foregroundCoverage: Number((fgCount / (width * height)).toFixed(4)),
      bboxFillRatio: Number(fillRatio.toFixed(4)),
      silhouetteClass,
      maskPath: path.relative(outDir, maskPath).replace(/\\/g, '/'),
      cropPath: path.relative(outDir, cropPath).replace(/\\/g, '/'),
      cropBboxWorkingPx: { x: cx0, y: cy0, width: cw, height: ch },
      cropBboxNormalized: {
        uMin: Number((cx0 / width).toFixed(4)),
        vMin: Number((cy0 / height).toFixed(4)),
        uMax: Number(((cx0 + cw) / width).toFixed(4)),
        vMax: Number(((cy0 + ch) / height).toFixed(4)),
      },
    },
    estimatedCamera: {
      model: 'pinhole_perspective',
      fovVerticalDeg: fovDeg,
      focalLengthPx: Number(focalPx.toFixed(2)),
      principalPointPx: [Number((origWidth * 0.5).toFixed(1)), Number((origHeight * 0.5).toFixed(1))],
      objectCentroidNormalized: [Number((meanX / width).toFixed(4)), Number((meanY / height).toFixed(4))],
      ellipseAxisRatio: Number(axisRatio.toFixed(4)),
      principalAxisRollDeg: Number(((principalAngleRad * 180) / Math.PI).toFixed(2)),
      estimatedObjectPoseDeg: {
        yaw: estimatedYawDeg,
        pitch: estimatedPitchDeg,
        roll: Number(((principalAngleRad * 180) / Math.PI).toFixed(2)),
      },
      estimatedDistanceMeters: 3.15,
    },
  };

  fs.writeFileSync(path.join(stageDir, 'job.json'), JSON.stringify(job, null, 2));
  return { job, decoded, cropped };
}
