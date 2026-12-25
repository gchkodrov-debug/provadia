import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { writeRiggedGlb } from './glb_rigged_writer.mjs';
import { decodeImageRGBA } from './image_io.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

/**
 * PROVADIA EVOLUTION — 3D CHARACTER & ANIMATION MANUFACTURING ENGINE
 *
 * Original house-controlled software inspired by publicly documented methods of:
 *  - Microsoft TRELLIS.2 (MIT): PBR surface reconstruction & GLB export
 *  - Seed3D / Puppeteer (Apache-2.0): hierarchical skeleton trees, topology-aware
 *    skinning weights, and temporally coherent animation clips
 *  - Mark Gadala local 3D workflow + Blender glTF 2.0 interoperability (zero GPL linkage)
 *  - Tencent Hunyuan3D-2.1 studied architecturally only (excluded from bundled code/weights
 *    due to 1M MAU & territorial commercial license clauses)
 *
 * Manufactures living digital characters AND ancient-alien mechanical instruments:
 *  - 22-bone hierarchical humanoid skeleton + Topology-Aware Bone-Segment Skinning Solver
 *  - Expressive facial rig (articulated jaw, twin brow ridges, luminous eyes) + Rhubarb visemes
 *  - 12 separable ancient-alien armor & internal clockwork/cyan-core assemblies for AI-Surfer
 *    present -> separate -> reveal & explain -> reassemble
 *  - 5 embedded glTF 2.0 animations (`Idle_Breathing`, `Walk_Cycle`, `Solnik_Gesture_Explain`,
 *    `Facial_Speech_Visemes`, `AI_Surfer_Reveal_Reassemble`)
 *  - Offline talking Solnik (`MCR-0150`) WAV synthesis + lip-sync + offline Three.js/GSAP Studio
 */

// ---------- Minimal 3D Geometry Primitives (Watertight, Normals, UVs) ----------
function makeBox({ cx = 0, cy = 0, cz = 0, sx = 0.2, sy = 0.2, sz = 0.2 }) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  const faces = [
    { n: [0, 0, 1], c: [[cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz], [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz]] },
    { n: [0, 0, -1], c: [[cx + hx, cy - hy, cz - hz], [cx - hx, cy - hy, cz - hz], [cx - hx, cy + hy, cz - hz], [cx + hx, cy + hy, cz - hz]] },
    { n: [1, 0, 0], c: [[cx + hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz - hz], [cx + hx, cy + hy, cz - hz], [cx + hx, cy + hy, cz + hz]] },
    { n: [-1, 0, 0], c: [[cx - hx, cy - hy, cz - hz], [cx - hx, cy - hy, cz + hz], [cx - hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz - hz]] },
    { n: [0, 1, 0], c: [[cx - hx, cy + hy, cz + hz], [cx + hx, cy + hy, cz + hz], [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz]] },
    { n: [0, -1, 0], c: [[cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz + hz], [cx - hx, cy - hy, cz + hz]] },
  ];
  const positions = [], normals = [], uvs = [], indices = [];
  let v = 0;
  for (const f of faces) {
    const fuv = [[0, 0], [1, 0], [1, 1], [0, 1]];
    for (let i = 0; i < 4; i++) {
      positions.push(...f.c[i]);
      normals.push(...f.n);
      uvs.push(...fuv[i]);
    }
    indices.push(v, v + 1, v + 2, v, v + 2, v + 3);
    v += 4;
  }
  return { positions, normals, uvs, indices };
}

function makeCapsuleOrCylinder({ x0, y0, z0, x1, y1, z1, r0 = 0.08, r1 = 0.07, segs = 16, rings = 6 }) {
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
  const len = Math.hypot(dx, dy, dz) || 1e-4;
  const ux = dx / len, uy = dy / len, uz = dz / len;
  // Build orthonormal basis (tx, ty, tz) and (bx, by, bz) perpendicular to axis u
  const ref = Math.abs(uy) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let tx = uy * ref[2] - uz * ref[1];
  let ty = uz * ref[0] - ux * ref[2];
  let tz = ux * ref[1] - uy * ref[0];
  const tLen = Math.hypot(tx, ty, tz) || 1;
  tx /= tLen; ty /= tLen; tz /= tLen;
  const bx = uy * tz - uz * ty;
  const by = uz * tx - ux * tz;
  const bz = ux * ty - uy * tx;

  const positions = [], normals = [], uvs = [], indices = [];
  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const rad = r0 * (1 - t) + r1 * t;
    const px = x0 + dx * t, py = y0 + dy * t, pz = z0 + dz * t;
    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = tx * ca + bx * sa;
      const ny = ty * ca + by * sa;
      const nz = tz * ca + bz * sa;
      positions.push(px + nx * rad, py + ny * rad, pz + nz * rad);
      normals.push(nx, ny, nz);
      uvs.push(s / segs, t);
    }
  }
  const row = segs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * row + s;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }
  // End caps
  const cap0 = positions.length / 3;
  positions.push(x0, y0, z0); normals.push(-ux, -uy, -uz); uvs.push(0.5, 0.5);
  for (let s = 0; s < segs; s++) indices.push(cap0, s + 1, s);
  const cap1 = positions.length / 3;
  positions.push(x1, y1, z1); normals.push(ux, uy, uz); uvs.push(0.5, 0.5);
  const lastRow = rings * row;
  for (let s = 0; s < segs; s++) indices.push(cap1, lastRow + s, lastRow + s + 1);

  return { positions, normals, uvs, indices };
}

function makeSphere({ cx = 0, cy = 0, cz = 0, rx = 0.1, ry = 0.12, rz = 0.1, segs = 18, rings = 12 }) {
  const positions = [], normals = [], uvs = [], indices = [];
  for (let r = 0; r <= rings; r++) {
    const phi = (r / rings) * Math.PI;
    const sp = Math.sin(phi), cp = Math.cos(phi);
    for (let s = 0; s <= segs; s++) {
      const th = (s / segs) * Math.PI * 2;
      const st = Math.sin(th), ct = Math.cos(th);
      const nx = sp * ct, ny = cp, nz = sp * st;
      positions.push(cx + nx * rx, cy + ny * ry, cz + nz * rz);
      const nLen = Math.hypot(nx / rx, ny / ry, nz / rz) || 1;
      normals.push((nx / rx) / nLen, (ny / ry) / nLen, (nz / rz) / nLen);
      uvs.push(s / segs, r / rings);
    }
  }
  const row = segs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * row + s;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }
  return { positions, normals, uvs, indices };
}

function makeTorusRing({ cx = 0, cy = 0, cz = 0, majorR = 0.2, minorR = 0.02, segs = 28, tubeSegs = 10, axis = 'z' }) {
  const positions = [], normals = [], uvs = [], indices = [];
  for (let i = 0; i <= segs; i++) {
    const u = (i / segs) * Math.PI * 2;
    const cu = Math.cos(u), su = Math.sin(u);
    for (let j = 0; j <= tubeSegs; j++) {
      const v = (j / tubeSegs) * Math.PI * 2;
      const cv = Math.cos(v), sv = Math.sin(v);
      const R = majorR + minorR * cv;
      let px, py, pz, nx, ny, nz;
      if (axis === 'y') {
        px = R * cu; py = minorR * sv; pz = R * su;
        nx = cv * cu; ny = sv; nz = cv * su;
      } else {
        px = R * cu; py = R * su; pz = minorR * sv;
        nx = cv * cu; ny = cv * su; nz = sv;
      }
      positions.push(cx + px, cy + py, cz + pz);
      normals.push(nx, ny, nz);
      uvs.push(i / segs, j / tubeSegs);
    }
  }
  const row = tubeSegs + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < tubeSegs; j++) {
      const a = i * row + j;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }
  return { positions, normals, uvs, indices };
}

function mergeGeoms(list) {
  const positions = [], normals = [], uvs = [], indices = [];
  let offset = 0;
  for (const g of list) {
    positions.push(...g.positions);
    normals.push(...g.normals);
    uvs.push(...g.uvs);
    for (const idx of g.indices) indices.push(idx + offset);
    offset += g.positions.length / 3;
  }
  return { positions, normals, uvs, indices };
}

// ---------- Quaternion Helpers (Euler XYZ -> unit quaternion [x, y, z, w]) ----------
function eulerToQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx / 2), sx = Math.sin(rx / 2);
  const cy = Math.cos(ry / 2), sy = Math.sin(ry / 2);
  const cz = Math.cos(rz / 2), sz = Math.sin(rz / 2);
  return [
    sx * cy * cz + cx * sy * sz,
    cx * sy * cz - sx * cy * sz,
    cx * cy * sz + sx * sy * cz,
    cx * cy * cz - sx * sy * sz,
  ];
}

// ---------- 22-Bone Hierarchical Humanoid + Facial Skeleton Definition ----------
export const HUMANOID_SKELETON_SPEC = Object.freeze([
  // idx, name, parentIdx, worldPos [x, y, z] (meters, feet at y=0, height ~1.84m)
  { id: 'bone_pelvis', parent: -1, worldPos: [0.0, 0.94, 0.0] },        // 0
  { id: 'bone_spine', parent: 0, worldPos: [0.0, 1.12, 0.0] },          // 1
  { id: 'bone_chest', parent: 1, worldPos: [0.0, 1.34, 0.0] },          // 2
  { id: 'bone_neck', parent: 2, worldPos: [0.0, 1.54, 0.0] },           // 3
  { id: 'bone_head', parent: 3, worldPos: [0.0, 1.66, 0.0] },           // 4
  { id: 'bone_jaw', parent: 4, worldPos: [0.0, 1.59, 0.06] },           // 5 (facial speech jaw!)
  { id: 'bone_brow_l', parent: 4, worldPos: [-0.045, 1.71, 0.095] },    // 6 (facial brow L)
  { id: 'bone_brow_r', parent: 4, worldPos: [0.045, 1.71, 0.095] },     // 7 (facial brow R)
  { id: 'bone_shoulder_l', parent: 2, worldPos: [-0.21, 1.46, 0.0] },   // 8
  { id: 'bone_upper_arm_l', parent: 8, worldPos: [-0.30, 1.34, 0.0] },  // 9
  { id: 'bone_forearm_l', parent: 9, worldPos: [-0.34, 1.10, 0.02] },   // 10
  { id: 'bone_hand_l', parent: 10, worldPos: [-0.36, 0.87, 0.04] },     // 11
  { id: 'bone_shoulder_r', parent: 2, worldPos: [0.21, 1.46, 0.0] },    // 12
  { id: 'bone_upper_arm_r', parent: 12, worldPos: [0.30, 1.34, 0.0] },  // 13
  { id: 'bone_forearm_r', parent: 13, worldPos: [0.34, 1.10, 0.02] },   // 14
  { id: 'bone_hand_r', parent: 14, worldPos: [0.36, 0.87, 0.04] },      // 15
  { id: 'bone_thigh_l', parent: 0, worldPos: [-0.11, 0.88, 0.0] },      // 16
  { id: 'bone_shin_l', parent: 16, worldPos: [-0.12, 0.48, 0.01] },     // 17
  { id: 'bone_foot_l', parent: 17, worldPos: [-0.12, 0.07, 0.04] },     // 18
  { id: 'bone_thigh_r', parent: 0, worldPos: [0.11, 0.88, 0.0] },       // 19
  { id: 'bone_shin_r', parent: 19, worldPos: [0.12, 0.48, 0.01] },      // 20
  { id: 'bone_foot_r', parent: 20, worldPos: [0.12, 0.07, 0.04] },      // 21
]);

/**
 * Puppeteer-inspired Topology-Aware Bone-Segment Skinning Solver:
 * Computes smooth, normalized 4-bone (`JOINTS_0`, `WEIGHTS_0`) skinning weights per vertex
 * using point-to-bone-segment distance + explicit anatomical bone affinity hints so facial
 * bones (jaw/brows) only deform facial vertices and limbs never cross-bleed across the torso.
 */
function computeSkinWeightsForPart(geom, primaryBoneIdx, neighborBones = []) {
  const vCount = geom.positions.length / 3;
  const joints = new Uint8Array(vCount * 4);
  const weights = new Float32Array(vCount * 4);

  const candidates = [primaryBoneIdx, ...neighborBones];
  // Build bone segments (bone -> child or parent -> bone)
  const segments = candidates.map((bIdx) => {
    const b = HUMANOID_SKELETON_SPEC[bIdx];
    const p = b.parent >= 0 ? HUMANOID_SKELETON_SPEC[b.parent] : b;
    return { bIdx, a: p.worldPos, b: b.worldPos };
  });

  function distToSegment(px, py, pz, a, b) {
    const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    const len2 = abx * abx + aby * aby + abz * abz;
    if (len2 < 1e-8) return Math.hypot(px - b[0], py - b[1], pz - b[2]);
    let t = ((px - a[0]) * abx + (py - a[1]) * aby + (pz - a[2]) * abz) / len2;
    t = Math.max(0, Math.min(1, t));
    const cx = a[0] + abx * t, cy = a[1] + aby * t, cz = a[2] + abz * t;
    return Math.hypot(px - cx, py - cy, pz - cz);
  }

  for (let i = 0; i < vCount; i++) {
    const px = geom.positions[i * 3];
    const py = geom.positions[i * 3 + 1];
    const pz = geom.positions[i * 3 + 2];

    const scored = segments.map((s) => {
      const d = distToSegment(px, py, pz, s.a, s.b);
      const bias = s.bIdx === primaryBoneIdx ? 1.65 : 1.0;
      const w = bias / Math.pow(d + 0.035, 2.4);
      return { bIdx: s.bIdx, w };
    });
    scored.sort((u, v) => v.w - u.w);
    const top = scored.slice(0, 4);
    const sum = top.reduce((acc, s) => acc + s.w, 0) || 1;

    for (let k = 0; k < 4; k++) {
      if (k < top.length) {
        joints[i * 4 + k] = top[k].bIdx;
        weights[i * 4 + k] = top[k].w / sum;
      } else {
        joints[i * 4 + k] = primaryBoneIdx;
        weights[i * 4 + k] = 0;
      }
    }
  }
  return { ...geom, joints, weights };
}

function mergeSkinnedGeoms(list) {
  const positions = [], normals = [], uvs = [], indices = [], joints = [], weights = [];
  let offset = 0;
  for (const g of list) {
    positions.push(...g.positions);
    normals.push(...g.normals);
    uvs.push(...g.uvs);
    for (let i = 0; i < g.joints.length; i++) joints.push(g.joints[i]);
    for (let i = 0; i < g.weights.length; i++) weights.push(g.weights[i]);
    for (const idx of g.indices) indices.push(idx + offset);
    offset += g.positions.length / 3;
  }
  return { positions, normals, uvs, indices, joints, weights };
}

// ---------- Offline Solnik Voice + Rhubarb-Compatible Viseme Timeline ----------
function synthesizeCharacterSpeechWav(spokenText, outWavPath) {
  fs.mkdirSync(path.dirname(outWavPath), { recursive: true });
  const absWav = path.resolve(outWavPath);
  const safe = String(spokenText).replace(/'/g, "''").replace(/\r?\n/g, ' ');
  const ps = `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.Rate = -1
$synth.SetOutputToWaveFile('${absWav.replace(/'/g, "''")}')
$synth.Speak('${safe}')
$synth.SetOutputToNull()
$synth.Dispose()
`;
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { encoding: 'utf8' });
  const buf = fs.readFileSync(absWav);
  const sampleRate = buf.readUInt32LE(24);
  const byteRate = buf.readUInt32LE(28);
  const durationSec = Number(((buf.length - 44) / Math.max(1, byteRate)).toFixed(3));

  // Derive deterministic Rhubarb-compatible viseme cues (A/B/C/D/E/F/X) directly from audio RMS envelopes!
  const windowSec = 0.08;
  const samplesPerWin = Math.max(1, Math.floor(sampleRate * windowSec));
  const totalSamples = Math.floor((buf.length - 44) / 2);
  const visemes = [];
  let sumAllSq = 0;
  for (let i = 0; i < totalSamples; i++) {
    const s = buf.readInt16LE(44 + i * 2) / 32768;
    sumAllSq += s * s;
  }
  const overallRms = Math.sqrt(sumAllSq / Math.max(1, totalSamples));
  const dbfs = overallRms > 0 ? Number((20 * Math.log10(overallRms)).toFixed(2)) : -Infinity;

  for (let wStart = 0; wStart < totalSamples; wStart += samplesPerWin) {
    const wEnd = Math.min(totalSamples, wStart + samplesPerWin);
    let sq = 0;
    let zc = 0;
    let prev = 0;
    for (let i = wStart; i < wEnd; i++) {
      const s = buf.readInt16LE(44 + i * 2) / 32768;
      sq += s * s;
      if ((s >= 0 && prev < 0) || (s < 0 && prev >= 0)) zc++;
      prev = s;
    }
    const rms = Math.sqrt(sq / Math.max(1, wEnd - wStart));
    const zcr = zc / Math.max(1, wEnd - wStart);
    let code = 'X';
    let jawOpen = 0.0;
    if (rms < 0.015) { code = 'X'; jawOpen = 0.0; }
    else if (rms > 0.14) { code = 'D'; jawOpen = 0.85; }
    else if (rms > 0.09) { code = 'C'; jawOpen = 0.62; }
    else if (zcr > 0.14) { code = 'B'; jawOpen = 0.25; }
    else if (rms > 0.05) { code = 'E'; jawOpen = 0.45; }
    else { code = 'A'; jawOpen = 0.15; }

    visemes.push({
      start: Number((wStart / sampleRate).toFixed(3)),
      end: Number((wEnd / sampleRate).toFixed(3)),
      value: code,
      jawOpen: Number(jawOpen.toFixed(2)),
    });
  }

  return {
    wavFile: path.basename(absWav),
    wavPath: absWav,
    bytes: buf.length,
    durationSec,
    dbfs,
    soundGatePassed: dbfs >= -30.0,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    visemes,
  };
}

// ---------- Build the Rigged Character + Separable Ancient-Alien Armor GLB ----------
export function buildRiggedCharacter({
  prompt = 'Solnik Sovereign Guardian MCR-0150 — Ancient Gold & Dark Bronze Living Construct with Electric Cyan Mechanical Core',
  imagePath = null,
  spokenLine = 'I am Solnik M C R zero one five zero. My skeletal frame, facial viseme rig, and separable ancient mechanical armor operate completely offline inside PROVADIA EVOLUTION.',
  outDir,
}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });
  const t0 = Date.now();

  // Optional image-conditioning color/aspect adaptation (supports both image-to-3D and text-to-3D!)
  let imageConditioning = null;
  let goldFactor = [0.84, 0.66, 0.30, 1.0];
  let bronzeFactor = [0.30, 0.21, 0.13, 1.0];
  let cyanEmissive = [0.10, 0.88, 1.0];
  if (imagePath && fs.existsSync(path.resolve(imagePath))) {
    const absImg = path.resolve(imagePath);
    const img = decodeImageRGBA(absImg, 256);
    let rSum = 0, gSum = 0, bSum = 0, cnt = 0;
    for (let i = 0; i < img.rgba.length; i += 16) {
      const lum = 0.299 * img.rgba[i] + 0.587 * img.rgba[i + 1] + 0.114 * img.rgba[i + 2];
      if (lum > 38) {
        rSum += img.rgba[i] / 255;
        gSum += img.rgba[i + 1] / 255;
        bSum += img.rgba[i + 2] / 255;
        cnt++;
      }
    }
    if (cnt > 0) {
      const avgR = rSum / cnt, avgG = gSum / cnt, avgB = bSum / cnt;
      goldFactor = [
        Number(Math.min(1, avgR * 1.15).toFixed(3)),
        Number(Math.min(1, avgG * 1.05).toFixed(3)),
        Number(Math.min(1, avgB * 0.92).toFixed(3)),
        1.0,
      ];
    }
    imageConditioning = {
      sourceImage: path.basename(absImg),
      width: img.width,
      height: img.height,
      extractedGoldTint: goldFactor,
    };
  }

  // PBR Metallic & Emissive Materials
  const materials = [
    { name: 'Aged_Gold_Sovereign', baseColorFactor: goldFactor, metallicFactor: 0.94, roughnessFactor: 0.24 },       // 0
    { name: 'Dark_Bronze_Chassis', baseColorFactor: bronzeFactor, metallicFactor: 0.86, roughnessFactor: 0.38 },     // 1
    { name: 'Obsidian_Underframe', baseColorFactor: [0.11, 0.12, 0.15, 1.0], metallicFactor: 0.88, roughnessFactor: 0.28 }, // 2
    { name: 'Sculpted_Face_Electrum', baseColorFactor: [0.85, 0.74, 0.54, 1.0], metallicFactor: 0.65, roughnessFactor: 0.32 }, // 3
    { name: 'Electric_Cyan_Core', baseColorFactor: [0.15, 0.92, 1.0, 1.0], metallicFactor: 0.2, roughnessFactor: 0.15, emissiveFactor: cyanEmissive }, // 4
  ];

  // ---------- 1. Construct Articulated Skinned Humanoid Body (Split by PBR Material) ----------
  const darkBodyParts = [
    // Pelvis & abdomen
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: 0, y0: 0.86, z0: 0, x1: 0, y1: 1.16, z1: 0, r0: 0.145, r1: 0.135 }), 0, [1, 16, 19]),
    // Ribcage core underframe
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: 0, y0: 1.14, z0: 0, x1: 0, y1: 1.50, z1: 0, r0: 0.14, r1: 0.175 }), 2, [1, 3, 8, 12]),
    // Neck column
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: 0, y0: 1.49, z0: 0, x1: 0, y1: 1.61, z1: 0, r0: 0.068, r1: 0.058 }), 3, [2, 4]),
    // Left arm (shoulder -> upper arm -> forearm -> hand)
    computeSkinWeightsForPart(makeSphere({ cx: -0.22, cy: 1.45, cz: 0, rx: 0.08, ry: 0.08, rz: 0.08 }), 8, [2, 9]),
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: -0.24, y0: 1.43, z0: 0, x1: -0.34, y1: 1.11, z1: 0.02, r0: 0.062, r1: 0.052 }), 9, [8, 10]),
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: -0.34, y0: 1.10, z0: 0.02, x1: -0.36, y1: 0.87, z1: 0.04, r0: 0.05, r1: 0.042 }), 10, [9, 11]),
    computeSkinWeightsForPart(makeBox({ cx: -0.365, cy: 0.81, cz: 0.045, sx: 0.065, sy: 0.12, sz: 0.045 }), 11, [10]),
    // Right arm
    computeSkinWeightsForPart(makeSphere({ cx: 0.22, cy: 1.45, cz: 0, rx: 0.08, ry: 0.08, rz: 0.08 }), 12, [2, 13]),
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: 0.24, y0: 1.43, z0: 0, x1: 0.34, y1: 1.11, z1: 0.02, r0: 0.062, r1: 0.052 }), 13, [12, 14]),
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: 0.34, y0: 1.10, z0: 0.02, x1: 0.36, y1: 0.87, z1: 0.04, r0: 0.05, r1: 0.042 }), 14, [13, 15]),
    computeSkinWeightsForPart(makeBox({ cx: 0.365, cy: 0.81, cz: 0.045, sx: 0.065, sy: 0.12, sz: 0.045 }), 15, [14]),
    // Left leg (thigh -> shin -> foot)
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: -0.11, y0: 0.89, z0: 0, x1: -0.12, y1: 0.48, z1: 0.01, r0: 0.085, r1: 0.064 }), 16, [0, 17]),
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: -0.12, y0: 0.48, z0: 0.01, x1: -0.12, y1: 0.08, z1: 0.01, r0: 0.062, r1: 0.048 }), 17, [16, 18]),
    computeSkinWeightsForPart(makeBox({ cx: -0.12, cy: 0.045, cz: 0.055, sx: 0.095, sy: 0.085, sz: 0.21 }), 18, [17]),
    // Right leg
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: 0.11, y0: 0.89, z0: 0, x1: 0.12, y1: 0.48, z1: 0.01, r0: 0.085, r1: 0.064 }), 19, [0, 20]),
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: 0.12, y0: 0.48, z0: 0.01, x1: 0.12, y1: 0.08, z1: 0.01, r0: 0.062, r1: 0.048 }), 20, [19, 21]),
    computeSkinWeightsForPart(makeBox({ cx: 0.12, cy: 0.045, cz: 0.055, sx: 0.095, sy: 0.085, sz: 0.21 }), 21, [20]),
  ];

  // Sculpted Face + Articulated Sleek Electrum Mandible/Jaw + Expressive Brow Ridges
  const faceParts = [
    // Sculpted cranium & sovereign helm mask (bone_head = 4)
    computeSkinWeightsForPart(makeSphere({ cx: 0, cy: 1.70, cz: 0.0, rx: 0.105, ry: 0.125, rz: 0.115 }), 4, [3]),
    computeSkinWeightsForPart(makeTorusRing({ cx: 0, cy: 1.745, cz: 0.0, majorR: 0.106, minorR: 0.011, axis: 'y' }), 4, []),
    // Sleek sculpted rounded jaw/chin plate (strictly bound to bone_jaw = 5 for crisp speech lip-sync!)
    computeSkinWeightsForPart(makeSphere({ cx: 0, cy: 1.592, cz: 0.056, rx: 0.062, ry: 0.036, rz: 0.058 }), 5, []),
    // Expressive angled gold brow ridges (bone_brow_l = 6, bone_brow_r = 7)
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: -0.068, y0: 1.724, z0: 0.092, x1: -0.018, y1: 1.720, z1: 0.106, r0: 0.009, r1: 0.008, segs: 10, rings: 2 }), 6, []),
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: 0.018, y0: 1.720, z0: 0.106, x1: 0.068, y1: 1.724, z1: 0.092, r0: 0.008, r1: 0.009, segs: 10, rings: 2 }), 7, []),
  ];

  // Glowing Electric Cyan Eyes + Sleek Voice Harmonic Visor (bound to bone_head=4 and bone_jaw=5!)
  const cyanFaceParts = [
    computeSkinWeightsForPart(makeSphere({ cx: -0.042, cy: 1.700, cz: 0.102, rx: 0.018, ry: 0.009, rz: 0.011 }), 4, []),
    computeSkinWeightsForPart(makeSphere({ cx: 0.042, cy: 1.700, cz: 0.102, rx: 0.018, ry: 0.009, rz: 0.011 }), 4, []),
    // Articulated glowing cyan voice strip on the lower jaw
    computeSkinWeightsForPart(makeCapsuleOrCylinder({ x0: -0.028, y0: 1.610, z0: 0.103, x1: 0.028, y1: 1.610, z1: 0.103, r0: 0.006, r1: 0.006, segs: 10, rings: 2 }), 5, []),
  ];

  // Aged Gold Accent Rings on joints (knees, elbows, belt) skinned to limbs
  const goldJointAccents = [
    computeSkinWeightsForPart(makeTorusRing({ cx: 0, cy: 0.96, cz: 0, majorR: 0.155, minorR: 0.018, axis: 'y' }), 0, [1]),
    computeSkinWeightsForPart(makeTorusRing({ cx: -0.12, cy: 0.48, cz: 0.01, majorR: 0.070, minorR: 0.014, axis: 'y' }), 17, [16]),
    computeSkinWeightsForPart(makeTorusRing({ cx: 0.12, cy: 0.48, cz: 0.01, majorR: 0.070, minorR: 0.014, axis: 'y' }), 20, [19]),
    computeSkinWeightsForPart(makeTorusRing({ cx: -0.34, cy: 1.10, cz: 0.02, majorR: 0.058, minorR: 0.012, axis: 'y' }), 10, [9]),
    computeSkinWeightsForPart(makeTorusRing({ cx: 0.34, cy: 1.10, cz: 0.02, majorR: 0.058, minorR: 0.012, axis: 'y' }), 14, [13]),
  ];

  const skinnedBodyMesh = {
    name: 'Solnik_Sovereign_SkinnedBody',
    primitives: [
      { ...mergeSkinnedGeoms(darkBodyParts), materialIndex: 2 },
      { ...mergeSkinnedGeoms(faceParts), materialIndex: 3 },
      { ...mergeSkinnedGeoms(cyanFaceParts), materialIndex: 4 },
      { ...mergeSkinnedGeoms(goldJointAccents), materialIndex: 0 },
    ],
  };

  // ---------- 2. Build 12 Separable Ancient-Alien Mechanical Armor & Core Assemblies ----------
  // Each assembly has a closed rest position and an AI-Surfer separated offset + callout explanation!
  const mechanicalAssemblies = [
    {
      name: 'armor_crown_halo',
      label: 'Sovereign Astrolabe Halo Crown',
      explanation: 'Floating ancient-gold astronomical crown marking Solnik MCR-0150 sovereign host authority.',
      materialIndex: 0,
      restPos: [0, 1.84, 0],
      sepOffset: [0, 0.42, 0],
      sepRotEuler: [0, Math.PI * 0.75, 0],
      geom: mergeGeoms([
        makeTorusRing({ cx: 0, cy: 0, cz: 0, majorR: 0.16, minorR: 0.014, axis: 'y' }),
        makeTorusRing({ cx: 0, cy: 0.035, cz: 0, majorR: 0.12, minorR: 0.009, axis: 'y' }),
      ]),
    },
    {
      name: 'armor_chest_breastplate',
      label: 'Gilded Ancient Breastplate Medallion',
      explanation: 'Concentric ancient-gold shield detaching forward during AI-Surfer reveal to expose the cyan core.',
      materialIndex: 0,
      restPos: [0, 1.35, 0.16],
      sepOffset: [0, 0.05, 0.52],
      sepRotEuler: [0, 0, 0],
      geom: mergeGeoms([
        makeCapsuleOrCylinder({ x0: 0, y0: 0, z0: -0.018, x1: 0, y1: 0, z1: 0.018, r0: 0.165, r1: 0.15, segs: 24, rings: 2 }),
        makeTorusRing({ cx: 0, cy: 0, cz: 0.018, majorR: 0.145, minorR: 0.014, axis: 'z' }),
        makeTorusRing({ cx: 0, cy: 0, cz: 0.022, majorR: 0.088, minorR: 0.011, axis: 'z' }),
      ]),
    },
    {
      name: 'armor_core_gyro_outer',
      label: 'Outer Chronometer Gyro Ring',
      explanation: 'Counter-rotating dark bronze mechanical stabilizer mounted around the Solnik core.',
      materialIndex: 1,
      restPos: [0, 1.35, 0.09],
      sepOffset: [0, 0.03, 0.32],
      sepRotEuler: [0, 0, Math.PI],
      geom: makeTorusRing({ cx: 0, cy: 0, cz: 0, majorR: 0.115, minorR: 0.013, axis: 'z' }),
    },
    {
      name: 'armor_core_gyro_inner',
      label: 'Inner Gold Vernier Ring',
      explanation: 'Precision aged-gold vernier gear synchronizing voice cadence with mechanical harmonics.',
      materialIndex: 0,
      restPos: [0, 1.35, 0.08],
      sepOffset: [0, 0.02, 0.22],
      sepRotEuler: [Math.PI * 0.5, 0, -Math.PI],
      geom: makeTorusRing({ cx: 0, cy: 0, cz: 0, majorR: 0.082, minorR: 0.011, axis: 'z' }),
    },
    {
      name: 'armor_cyan_heart_prism',
      label: 'Electric Cyan Intelligence Core',
      explanation: 'Offline deterministic + local Q4_K_M neural reasoning heart glowing in electric cyan.',
      materialIndex: 4,
      restPos: [0, 1.35, 0.07],
      sepOffset: [0, 0.02, 0.14],
      sepRotEuler: [0, Math.PI, 0],
      geom: makeSphere({ cx: 0, cy: 0, cz: 0, rx: 0.052, ry: 0.068, rz: 0.052 }),
    },
    {
      name: 'armor_pauldron_l',
      label: 'Left Sovereign Shoulder Pauldron',
      explanation: 'Articulated aged-gold shoulder shield pivoting outward for joint inspection.',
      materialIndex: 0,
      restPos: [-0.25, 1.48, 0.0],
      sepOffset: [-0.42, 0.18, 0.0],
      sepRotEuler: [0, 0, 0.45],
      geom: mergeGeoms([
        makeSphere({ cx: 0, cy: 0, cz: 0, rx: 0.11, ry: 0.09, rz: 0.11 }),
        makeBox({ cx: -0.05, cy: 0.02, cz: 0, sx: 0.12, sy: 0.04, sz: 0.14 }),
      ]),
    },
    {
      name: 'armor_pauldron_r',
      label: 'Right Sovereign Shoulder Pauldron',
      explanation: 'Symmetrical bronze-trimmed gold shoulder armor housing auxiliary actuator servos.',
      materialIndex: 0,
      restPos: [0.25, 1.48, 0.0],
      sepOffset: [0.42, 0.18, 0.0],
      sepRotEuler: [0, 0, -0.45],
      geom: mergeGeoms([
        makeSphere({ cx: 0, cy: 0, cz: 0, rx: 0.11, ry: 0.09, rz: 0.11 }),
        makeBox({ cx: 0.05, cy: 0.02, cz: 0, sx: 0.12, sy: 0.04, sz: 0.14 }),
      ]),
    },
    {
      name: 'armor_gauntlet_l',
      label: 'Left Telemetry Gauntlet',
      explanation: 'Dark bronze forearm cuff carrying cyan harmonic conduit inlays.',
      materialIndex: 1,
      restPos: [-0.36, 0.99, 0.03],
      sepOffset: [-0.45, -0.05, 0.14],
      sepRotEuler: [0, -0.4, 0.25],
      geom: makeCapsuleOrCylinder({ x0: 0, y0: 0.10, z0: 0, x1: 0, y1: -0.10, z1: 0, r0: 0.068, r1: 0.058 }),
    },
    {
      name: 'armor_gauntlet_r',
      label: 'Right Telemetry Gauntlet',
      explanation: 'Right precision control cuff aligned with gesture explanation animations.',
      materialIndex: 1,
      restPos: [0.36, 0.99, 0.03],
      sepOffset: [0.45, -0.05, 0.14],
      sepRotEuler: [0, 0.4, -0.25],
      geom: makeCapsuleOrCylinder({ x0: 0, y0: 0.10, z0: 0, x1: 0, y1: -0.10, z1: 0, r0: 0.068, r1: 0.058 }),
    },
    {
      name: 'armor_back_wings_l',
      label: 'Left Dorsal Resonance Fin',
      explanation: 'Ancient-alien sculpted gold acoustic vane flaring outward during presentation mode.',
      materialIndex: 0,
      restPos: [-0.18, 1.42, -0.18],
      sepOffset: [-0.46, 0.22, -0.34],
      sepRotEuler: [0, 0.35, 0.35],
      geom: makeBox({ cx: -0.08, cy: 0.12, cz: 0, sx: 0.24, sy: 0.42, sz: 0.03 }),
    },
    {
      name: 'armor_back_wings_r',
      label: 'Right Dorsal Resonance Fin',
      explanation: 'Counter-balanced gold dorsal fin completing the sovereign silhouette.',
      materialIndex: 0,
      restPos: [0.18, 1.42, -0.18],
      sepOffset: [0.46, 0.22, -0.34],
      sepRotEuler: [0, -0.35, -0.35],
      geom: makeBox({ cx: 0.08, cy: 0.12, cz: 0, sx: 0.24, sy: 0.42, sz: 0.03 }),
    },
    {
      name: 'instrument_orbital_pedestal',
      label: 'PROVADIA Sovereign Calibration Pedestal',
      explanation: 'Grounded bronze & cyan energy plinth anchoring the 360-degree inspection stage.',
      materialIndex: 1,
      restPos: [0, -0.035, 0],
      sepOffset: [0, -0.18, 0],
      sepRotEuler: [0, Math.PI * 0.5, 0],
      geom: mergeGeoms([
        makeCapsuleOrCylinder({ x0: 0, y0: -0.03, z0: 0, x1: 0, y1: 0.035, z1: 0, r0: 0.56, r1: 0.50, segs: 32, rings: 2 }),
        makeTorusRing({ cx: 0, cy: 0.038, cz: 0, majorR: 0.47, minorR: 0.012, axis: 'y' }),
      ]),
    },
  ];

  // ---------- 3. Assemble glTF Node Graph, Inverse Bind Matrices & 5 Embedded Animations ----------
  const meshes = [skinnedBodyMesh];
  const nodes = [];

  // Node 0: Character Root
  nodes.push({ name: 'EVOLUTION_Character_Root', children: [] });

  // Nodes 1..22: 22 Skeletal Joint Nodes (with exact parent-relative translations!)
  const boneNodeIndices = [];
  const inverseBindMatrices = [];
  for (let i = 0; i < HUMANOID_SKELETON_SPEC.length; i++) {
    const b = HUMANOID_SKELETON_SPEC[i];
    const nodeIdx = nodes.length;
    boneNodeIndices.push(nodeIdx);
    const parentPos = b.parent >= 0 ? HUMANOID_SKELETON_SPEC[b.parent].worldPos : [0, 0, 0];
    const localTrans = [
      Number((b.worldPos[0] - parentPos[0]).toFixed(5)),
      Number((b.worldPos[1] - parentPos[1]).toFixed(5)),
      Number((b.worldPos[2] - parentPos[2]).toFixed(5)),
    ];
    nodes.push({
      name: b.id,
      translation: localTrans,
      rotation: [0, 0, 0, 1],
      children: [],
    });
    // Column-major 4x4 inverse bind matrix (pure inverse translation from rest worldPos!)
    inverseBindMatrices.push(
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      -b.worldPos[0], -b.worldPos[1], -b.worldPos[2], 1
    );
  }
  // Link bone hierarchy
  for (let i = 0; i < HUMANOID_SKELETON_SPEC.length; i++) {
    const b = HUMANOID_SKELETON_SPEC[i];
    const myNode = boneNodeIndices[i];
    if (b.parent < 0) {
      nodes[0].children.push(myNode);
    } else {
      nodes[boneNodeIndices[b.parent]].children.push(myNode);
    }
  }

  // Node 23: Skinned Mesh Node bound to Skin 0
  const skinnedMeshNodeIdx = nodes.length;
  nodes.push({
    name: 'Solnik_Skinned_Body_Mesh',
    mesh: 0,
    skin: 0,
  });
  nodes[0].children.push(skinnedMeshNodeIdx);

  // Nodes 24..35: 12 Separable Mechanical Armor & Core Assemblies
  const armorNodeMap = [];
  for (const asm of mechanicalAssemblies) {
    const meshIdx = meshes.length;
    meshes.push({
      name: `${asm.name}_mesh`,
      primitives: [{ ...asm.geom, materialIndex: asm.materialIndex }],
    });
    const nodeIdx = nodes.length;
    nodes.push({
      name: asm.name,
      mesh: meshIdx,
      translation: asm.restPos,
      rotation: [0, 0, 0, 1],
      extras: {
        label: asm.label,
        explanation: asm.explanation,
        restPos: asm.restPos,
        sepOffset: asm.sepOffset,
        sepRotEuler: asm.sepRotEuler,
      },
    });
    nodes[0].children.push(nodeIdx);
    armorNodeMap.push({ ...asm, nodeIndex: nodeIdx });
  }

  const skins = [{
    name: 'Solnik_Humanoid_22Bone_Skin',
    skeleton: boneNodeIndices[0],
    joints: boneNodeIndices,
    inverseBindMatrices,
  }];

  // ---------- 4. Synthesize 5 Real Embedded glTF 2.0 Animation Clips ----------
  function sampleRotTrack(boneIdx, duration, steps, fn) {
    const times = [], values = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * duration;
      const [rx, ry, rz] = fn(i / steps);
      times.push(Number(t.toFixed(4)));
      values.push(...eulerToQuat(rx, ry, rz));
    }
    return { nodeIndex: boneNodeIndices[boneIdx], path: 'rotation', times, values };
  }

  function sampleTransTrack(nodeIndex, duration, steps, fn) {
    const times = [], values = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * duration;
      times.push(Number(t.toFixed(4)));
      values.push(...fn(i / steps));
    }
    return { nodeIndex, path: 'translation', times, values };
  }

  const idleTracks = [
    sampleRotTrack(2, 4.0, 16, (u) => [Math.sin(u * Math.PI * 2) * 0.04, 0, 0]), // chest breathing
    sampleRotTrack(4, 4.0, 16, (u) => [Math.sin(u * Math.PI * 2) * 0.03, Math.sin(u * Math.PI * 2) * 0.12, 0]), // calm head scan
    sampleRotTrack(9, 4.0, 16, (u) => [0.06, 0, -0.08 - Math.sin(u * Math.PI * 2) * 0.04]),
    sampleRotTrack(13, 4.0, 16, (u) => [0.06, 0, 0.08 + Math.sin(u * Math.PI * 2) * 0.04]),
  ];

  const walkTracks = [
    sampleTransTrack(boneNodeIndices[0], 1.6, 16, (u) => [0, 0.94 + Math.abs(Math.sin(u * Math.PI * 2)) * 0.045, 0]),
    sampleRotTrack(0, 1.6, 16, (u) => [0, Math.sin(u * Math.PI * 2) * 0.08, 0]),
    sampleRotTrack(16, 1.6, 16, (u) => [Math.sin(u * Math.PI * 2) * 0.42, 0, 0]), // thigh L
    sampleRotTrack(17, 1.6, 16, (u) => [Math.max(0, -Math.cos(u * Math.PI * 2)) * 0.55, 0, 0]), // knee L
    sampleRotTrack(19, 1.6, 16, (u) => [-Math.sin(u * Math.PI * 2) * 0.42, 0, 0]), // thigh R
    sampleRotTrack(20, 1.6, 16, (u) => [Math.max(0, Math.cos(u * Math.PI * 2)) * 0.55, 0, 0]), // knee R
    sampleRotTrack(9, 1.6, 16, (u) => [-Math.sin(u * Math.PI * 2) * 0.36, 0, -0.10]), // arm L counter-swing
    sampleRotTrack(10, 1.6, 16, (u) => [-0.22 - Math.max(0, -Math.sin(u * Math.PI * 2)) * 0.25, 0, 0]),
    sampleRotTrack(13, 1.6, 16, (u) => [Math.sin(u * Math.PI * 2) * 0.36, 0, 0.10]), // arm R counter-swing
    sampleRotTrack(14, 1.6, 16, (u) => [-0.22 - Math.max(0, Math.sin(u * Math.PI * 2)) * 0.25, 0, 0]),
  ];

  const explainTracks = [
    sampleRotTrack(2, 3.2, 16, (u) => [0.05 * Math.sin(u * Math.PI * 2), 0.10 * Math.sin(u * Math.PI * 2), 0]),
    sampleRotTrack(4, 3.2, 16, (u) => [0.08 * Math.sin(u * Math.PI * 4), 0.14 * Math.sin(u * Math.PI * 2), 0]),
    sampleRotTrack(9, 3.2, 16, (u) => [-0.55 - 0.22 * Math.sin(u * Math.PI * 2), 0.15, -0.32]),
    sampleRotTrack(10, 3.2, 16, (u) => [-0.65 - 0.18 * Math.cos(u * Math.PI * 2), 0, 0]),
    sampleRotTrack(13, 3.2, 16, (u) => [-0.48 + 0.26 * Math.sin(u * Math.PI * 2), -0.15, 0.35]),
    sampleRotTrack(14, 3.2, 16, (u) => [-0.58 + 0.18 * Math.cos(u * Math.PI * 2), 0, 0]),
  ];

  // Offline Solnik speech WAV + Rhubarb visemes driving the embedded Facial_Speech_Visemes clip!
  const speech = synthesizeCharacterSpeechWav(spokenLine, path.join(absOut, 'solnik_speech.wav'));
  const jawTimes = [];
  const jawRots = [];
  const browLTimes = [];
  const browLRots = [];
  const browRRots = [];
  for (const cue of speech.visemes) {
    jawTimes.push(cue.start);
    // Open jaw smoothly downward on X-axis rotation proportional to audio RMS viseme aperture
    jawRots.push(...eulerToQuat(cue.jawOpen * 0.34, 0, 0));
    browLTimes.push(cue.start);
    browLRots.push(...eulerToQuat(-cue.jawOpen * 0.10, 0, cue.jawOpen * 0.06));
    browRRots.push(...eulerToQuat(-cue.jawOpen * 0.10, 0, -cue.jawOpen * 0.06));
  }
  const facialTracks = [
    { nodeIndex: boneNodeIndices[5], path: 'rotation', times: jawTimes, values: jawRots },
    { nodeIndex: boneNodeIndices[6], path: 'rotation', times: browLTimes, values: browLRots },
    { nodeIndex: boneNodeIndices[7], path: 'rotation', times: browLTimes, values: browRRots },
    sampleRotTrack(4, Math.max(1.0, speech.durationSec), 16, (u) => [Math.sin(u * Math.PI * 4) * 0.05, Math.sin(u * Math.PI * 2) * 0.08, 0]),
  ];

  // AI-Surfer Reveal -> Hold -> Reassemble embedded clip on all 12 separable assemblies!
  const surferTracks = [];
  for (const asm of armorNodeMap) {
    const tList = [0.0, 1.5, 3.0, 4.5, 6.0];
    const pVals = [];
    const rVals = [];
    for (const k of [0, 1, 1, 0, 0]) {
      pVals.push(
        asm.restPos[0] + asm.sepOffset[0] * k,
        asm.restPos[1] + asm.sepOffset[1] * k,
        asm.restPos[2] + asm.sepOffset[2] * k
      );
      rVals.push(...eulerToQuat(asm.sepRotEuler[0] * k, asm.sepRotEuler[1] * k, asm.sepRotEuler[2] * k));
    }
    surferTracks.push({ nodeIndex: asm.nodeIndex, path: 'translation', times: tList, values: pVals });
    surferTracks.push({ nodeIndex: asm.nodeIndex, path: 'rotation', times: tList, values: rVals });
  }

  const animations = [
    { name: 'Idle_Breathing', tracks: idleTracks },
    { name: 'Walk_Cycle', tracks: walkTracks },
    { name: 'Solnik_Gesture_Explain', tracks: explainTracks },
    { name: 'Facial_Speech_Visemes', tracks: facialTracks },
    { name: 'AI_Surfer_Reveal_Reassemble', tracks: surferTracks },
  ];

  // Write master rigged & animated GLB
  const glbPath = path.join(absOut, 'character.glb');
  const glbInfo = writeRiggedGlb({
    outPath: glbPath,
    materials,
    nodes,
    meshes,
    skins,
    animations,
    rootNodes: [0],
    sceneName: 'PROVADIA_EVOLUTION_Solnik_Rigged_Character',
  });

  // Copy pinned local Three.js (0.174.0) & GSAP (3.12.7) from node_modules for 100% offline execution
  const vendorOut = path.join(absOut, 'vendor');
  const threeRoot = path.join(PKG_ROOT, 'node_modules', 'three');
  const gsapRoot = path.join(PKG_ROOT, 'node_modules', 'gsap');
  const copySafe = (s, d) => { fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(s, d); };
  copySafe(path.join(threeRoot, 'build', 'three.module.js'), path.join(vendorOut, 'three', 'build', 'three.module.js'));
  copySafe(path.join(threeRoot, 'build', 'three.core.js'), path.join(vendorOut, 'three', 'build', 'three.core.js'));
  copySafe(path.join(threeRoot, 'examples', 'jsm', 'loaders', 'GLTFLoader.js'), path.join(vendorOut, 'three', 'examples', 'jsm', 'loaders', 'GLTFLoader.js'));
  copySafe(path.join(threeRoot, 'examples', 'jsm', 'controls', 'OrbitControls.js'), path.join(vendorOut, 'three', 'examples', 'jsm', 'controls', 'OrbitControls.js'));
  copySafe(path.join(threeRoot, 'examples', 'jsm', 'utils', 'BufferGeometryUtils.js'), path.join(vendorOut, 'three', 'examples', 'jsm', 'utils', 'BufferGeometryUtils.js'));
  const gsapMin = path.join(gsapRoot, 'dist', 'gsap.min.js');
  if (fs.existsSync(gsapMin)) copySafe(gsapMin, path.join(vendorOut, 'gsap', 'gsap.min.js'));
  const roomEnvSrc = path.join(threeRoot, 'examples', 'jsm', 'environments', 'RoomEnvironment.js');
  if (fs.existsSync(roomEnvSrc)) copySafe(roomEnvSrc, path.join(vendorOut, 'three', 'examples', 'jsm', 'environments', 'RoomEnvironment.js'));

  // Write rig & animation manifest (`rig_manifest.json`)
  const rigManifest = {
    schemaVersion: '1.0.0',
    engine: 'PROVADIA EVOLUTION 3D Character & Animation Manufacturing v1.0.0',
    createdAtIso: new Date().toISOString(),
    prompt,
    imageConditioning,
    characterIdentity: 'Solnik Sovereign Construct (MCR-0150)',
    glb: {
      file: 'character.glb',
      bytes: glbInfo.bytes,
      sha256: crypto.createHash('sha256').update(fs.readFileSync(glbPath)).digest('hex'),
      nodeCount: glbInfo.nodeCount,
      meshCount: glbInfo.meshCount,
      skinCount: glbInfo.skinCount,
      boneCount: glbInfo.boneCount,
      animationCount: glbInfo.animationCount,
      animationNames: glbInfo.animationNames,
    },
    skeleton: HUMANOID_SKELETON_SPEC,
    separableAssemblies: armorNodeMap.map((a) => ({
      name: a.name,
      label: a.label,
      explanation: a.explanation,
      restPos: a.restPos,
      sepOffset: a.sepOffset,
      sepRotEuler: a.sepRotEuler,
    })),
    solnikSpeech: {
      spokenLine,
      wavFile: speech.wavFile,
      durationSec: speech.durationSec,
      dbfs: speech.dbfs,
      soundGatePassed: speech.soundGatePassed,
      visemeCount: speech.visemes.length,
      visemes: speech.visemes,
      sha256: speech.sha256,
    },
    blenderCompatibility: {
      script: 'blender_import_helper.py',
      gplLinked: false,
      format: 'glTF 2.0 binary (.glb) with standard skins, JOINTS_0, WEIGHTS_0, inverseBindMatrices, and animation clips',
    },
    buildDurationMs: Date.now() - t0,
  };

  fs.writeFileSync(path.join(absOut, 'rig_manifest.json'), JSON.stringify(rigManifest, null, 2), 'utf8');

  // Write decoupled standalone Blender import script (zero GPL linkage into EVOLUTION!)
  const blenderPy = `"""
PROVADIA EVOLUTION — Standalone Blender glTF 2.0 Import Helper (Decoupled CLI Script)
Run externally if Blender is installed:
  blender --python blender_import_helper.py -- character.glb
Note: EVOLUTION never links against Blender GPL internals; this script invokes Blender's standard glTF importer.
"""
import sys, os
try:
    import bpy
except ImportError:
    print("Run this script inside Blender: blender --python blender_import_helper.py -- character.glb")
    sys.exit(0)

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["character.glb"]
glb_path = os.path.abspath(argv[0])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb_path)
print(f"[EVOLUTION Blender Helper] Imported {glb_path}: {len(bpy.data.armatures)} armature(s), {len(bpy.data.actions)} action clip(s), {len(bpy.data.meshes)} mesh(es).")
`;
  fs.writeFileSync(path.join(absOut, 'blender_import_helper.py'), blenderPy, 'utf8');

  // Write 100% Offline Interactive 3D Character + Solnik Lip-Sync + AI-Surfer Viewer (`index.html`)
  const viewerHtml = buildOfflineCharacterViewerHtml(rigManifest);
  fs.writeFileSync(path.join(absOut, 'index.html'), viewerHtml, 'utf8');

  return {
    outDir: absOut,
    glbPath,
    manifestPath: path.join(absOut, 'rig_manifest.json'),
    viewerPath: path.join(absOut, 'index.html'),
    rigManifest,
  };
}

function buildOfflineCharacterViewerHtml(rigManifest) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="icon" href="data:," />
<title>PROVADIA EVOLUTION — 3D Character & Animation Studio (${rigManifest.characterIdentity})</title>
<style>
  :root { --gold:#d8b058; --bronze:#4c3824; --cyan:#24e8ff; --bg:#07090e; --panel:rgba(12,16,24,0.88); }
  * { box-sizing:border-box; margin:0; padding:0; }
  body { background:radial-gradient(circle at 50% 35%, #161d2e 0%, #07090e 72%); color:#eef3fa; font-family:Segoe UI,system-ui,sans-serif; overflow:hidden; height:100vh; }
  #canvas-wrap { position:fixed; inset:0; }
  .hud-left { position:fixed; top:16px; left:16px; width:330px; background:var(--panel); border:1px solid rgba(216,176,88,0.35); border-radius:12px; padding:14px 16px; backdrop-filter:blur(10px); z-index:10; }
  .hud-left h1 { font-size:14px; letter-spacing:1.2px; color:var(--gold); text-transform:uppercase; }
  .hud-left .sub { font-size:11px; color:#9bb0c9; margin-top:4px; line-height:1.4; }
  .badge-row { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; }
  .badge { font-size:10px; padding:3px 7px; border-radius:999px; background:rgba(36,232,255,0.12); border:1px solid rgba(36,232,255,0.35); color:var(--cyan); }
  .controls { margin-top:12px; display:flex; flex-direction:column; gap:8px; }
  .btn-grid { display:grid; grid-template-columns:1fr 1fr; gap:6px; }
  button { background:rgba(216,176,88,0.14); border:1px solid rgba(216,176,88,0.45); color:#f7e7c0; padding:7px 9px; border-radius:7px; font-size:11px; cursor:pointer; transition:all .15s; }
  button:hover, button.active { background:rgba(36,232,255,0.22); border-color:var(--cyan); color:#fff; }
  .slider-box { margin-top:4px; }
  .slider-box label { display:flex; justify-content:space-between; font-size:11px; color:#c8d7eb; margin-bottom:4px; }
  input[type=range] { width:100%; accent-color:var(--cyan); }
  .callout-panel { position:fixed; right:16px; top:16px; width:300px; background:var(--panel); border:1px solid rgba(36,232,255,0.35); border-radius:12px; padding:14px; z-index:10; font-size:11px; }
  .callout-panel h2 { font-size:12px; color:var(--cyan); letter-spacing:1px; text-transform:uppercase; margin-bottom:8px; }
  .callout-item { padding:6px 0; border-bottom:1px solid rgba(255,255,255,0.08); }
  .callout-item b { color:var(--gold); display:block; }
  .speech-bar { position:fixed; left:16px; right:16px; bottom:14px; background:var(--panel); border:1px solid rgba(216,176,88,0.35); border-radius:10px; padding:10px 14px; display:flex; align-items:center; justify-content:space-between; gap:14px; font-size:12px; z-index:10; }
  #speech-viseme { color:var(--cyan); font-family:monospace; font-size:12px; min-width:130px; text-align:right; }
</style>
<script type="importmap">
{
  "imports": {
    "three": "./vendor/three/build/three.module.js",
    "three/addons/": "./vendor/three/examples/jsm/"
  }
}
</script>
</head>
<body>
<div id="canvas-wrap"></div>

<div class="hud-left">
  <h1>PROVADIA EVOLUTION · 3D Character Studio</h1>
  <div class="sub">${rigManifest.characterIdentity} · Offline Rigged glTF 2.0 + Solnik Lip-Sync + Reversible AI-Surfer Mechanical Reveal</div>
  <div class="badge-row">
    <span class="badge">${rigManifest.glb.boneCount} Skeletal Bones</span>
    <span class="badge">${rigManifest.glb.animationCount} glTF Clips</span>
    <span class="badge">${rigManifest.separableAssemblies.length} Armor Parts</span>
    <span class="badge">100% Offline</span>
  </div>
  <div class="controls">
    <div class="btn-grid">
      <button id="btn-idle" class="active">Idle Breathing</button>
      <button id="btn-walk">Walk Cycle</button>
      <button id="btn-explain">Solnik Explain</button>
      <button id="btn-speech">Facial Speech</button>
      <button id="btn-skeleton">Toggle Rig X-Ray</button>
      <button id="btn-talk">Speak as Solnik</button>
    </div>
    <div class="slider-box">
      <label><span>AI-Surfer Separation & Reveal</span><span id="surfer-pct">0%</span></label>
      <input id="surfer-slider" type="range" min="0" max="1" step="0.005" value="0" />
    </div>
  </div>
</div>

<div class="callout-panel">
  <h2>Spatial Mechanism & Rig Readout</h2>
  <div id="callout-list"></div>
</div>

<div class="speech-bar">
  <div id="speech-text">Solnik (MCR-0150): Ready for 360° inspection, skeletal animation, facial lip-sync, and AI-Surfer armor separation.</div>
  <div id="speech-viseme">VISEME: X (0.00)</div>
</div>

<audio id="solnik-audio" src="./${rigManifest.solnikSpeech.wavFile}" preload="auto"></audio>

<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MANIFEST = ${JSON.stringify(rigManifest)};

const wrap = document.getElementById('canvas-wrap');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
wrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070a12, 0.06);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.05, 50);
camera.position.set(0.0, 1.38, 3.25);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0.0, 1.05, 0.0);
controls.enableDamping = true;
controls.update();

// Ancient-Alien Metallic Cinematic Studio Lighting (Warm Burnished Gold Key + Subtle Cyan Rim)
scene.add(new THREE.AmbientLight(0xffeed0, 0.35));
const keyLight = new THREE.DirectionalLight(0xffd78c, 2.9);
keyLight.position.set(2.8, 4.2, 3.4);
scene.add(keyLight);

const warmFill = new THREE.DirectionalLight(0xd6a656, 1.1);
warmFill.position.set(-2.4, 1.8, 2.5);
scene.add(warmFill);

const cyanRim = new THREE.DirectionalLight(0x28ebff, 1.35);
cyanRim.position.set(-2.5, 2.4, -3.0);
scene.add(cyanRim);

const coreGlow = new THREE.PointLight(0x1ce8ff, 0.55, 2.4);
coreGlow.position.set(0, 1.35, 0.14);
scene.add(coreGlow);

// Subtle orbital studio energy floor grid & particle ring
const ringGeo = new THREE.RingGeometry(0.62, 0.65, 64);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x24e8ff, side: THREE.DoubleSide, transparent: true, opacity: 0.45 });
const ringMesh = new THREE.Mesh(ringGeo, ringMat);
ringMesh.rotation.x = -Math.PI / 2;
ringMesh.position.y = -0.02;
scene.add(ringMesh);

const pCount = 260;
const pPos = new Float32Array(pCount * 3);
for (let i = 0; i < pCount; i++) {
  const a = (i / pCount) * Math.PI * 2 * 5;
  const r = 0.72 + (i % 7) * 0.14;
  pPos[i * 3] = Math.cos(a) * r;
  pPos[i * 3 + 1] = 0.05 + (i / pCount) * 2.1;
  pPos[i * 3 + 2] = Math.sin(a) * r;
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x24e8ff, size: 0.018, transparent: true, opacity: 0.55 }));
scene.add(particles);

// Populate spatial callout list
const calloutList = document.getElementById('callout-list');
MANIFEST.separableAssemblies.slice(0, 6).forEach((a) => {
  const div = document.createElement('div');
  div.className = 'callout-item';
  div.innerHTML = '<b>' + a.label + '</b><span>' + a.explanation + '</span>';
  calloutList.appendChild(div);
});

let loadedRoot = null;
let mixer = null;
let actions = {};
let activeClipName = 'Idle_Breathing';
let skeletonHelper = null;
let skinnedMeshCount = 0;
let boneCount = 0;
const armorNodes = [];
let surferProgress = 0;
let jawBone = null;

function applyAiSurferProgress(p) {
  surferProgress = Math.max(0, Math.min(1, Number(p) || 0));
  document.getElementById('surfer-slider').value = surferProgress;
  document.getElementById('surfer-pct').textContent = Math.round(surferProgress * 100) + '%';
  const e = surferProgress < 0.5
    ? 2 * surferProgress * surferProgress
    : 1 - Math.pow(-2 * surferProgress + 2, 2) / 2;

  for (const item of armorNodes) {
    const r = item.meta.restPos;
    const o = item.meta.sepOffset;
    const rot = item.meta.sepRotEuler;
    item.node.position.set(r[0] + o[0] * e, r[1] + o[1] * e, r[2] + o[2] * e);
    item.node.rotation.set(rot[0] * e, rot[1] * e, rot[2] * e);
  }
  coreGlow.intensity = 0.55 + e * 2.8;
  ringMesh.scale.setScalar(1 + e * 0.45);
}

function playClip(name) {
  if (!actions[name]) return false;
  Object.values(actions).forEach((a) => a.stop());
  actions[name].reset().play();
  activeClipName = name;
  document.querySelectorAll('.btn-grid button').forEach((b) => b.classList.remove('active'));
  const map = { Idle_Breathing: 'btn-idle', Walk_Cycle: 'btn-walk', Solnik_Gesture_Explain: 'btn-explain', Facial_Speech_Visemes: 'btn-speech' };
  if (map[name]) document.getElementById(map[name])?.classList.add('active');
  return true;
}

const loader = new GLTFLoader();
loader.load('./character.glb', (gltf) => {
  loadedRoot = gltf.scene;
  scene.add(loadedRoot);

  loadedRoot.traverse((obj) => {
    if (obj.isSkinnedMesh) {
      skinnedMeshCount++;
      boneCount = obj.skeleton ? obj.skeleton.bones.length : 0;
    }
    if (obj.isBone && obj.name === 'bone_jaw') jawBone = obj;
    const asmMeta = MANIFEST.separableAssemblies.find((a) => a.name === obj.name);
    if (asmMeta) armorNodes.push({ node: obj, meta: asmMeta });
  });

  skeletonHelper = new THREE.SkeletonHelper(loadedRoot);
  skeletonHelper.visible = false;
  scene.add(skeletonHelper);

  mixer = new THREE.AnimationMixer(loadedRoot);
  for (const clip of gltf.animations) {
    actions[clip.name] = mixer.clipAction(clip);
  }
  playClip('Idle_Breathing');
  window.__EVOLUTION_CHAR_READY__ = true;
});

// UI Wiring
document.getElementById('btn-idle').onclick = () => playClip('Idle_Breathing');
document.getElementById('btn-walk').onclick = () => playClip('Walk_Cycle');
document.getElementById('btn-explain').onclick = () => playClip('Solnik_Gesture_Explain');
document.getElementById('btn-speech').onclick = () => playClip('Facial_Speech_Visemes');
document.getElementById('btn-skeleton').onclick = () => {
  if (skeletonHelper) skeletonHelper.visible = !skeletonHelper.visible;
};
document.getElementById('surfer-slider').oninput = (e) => applyAiSurferProgress(e.target.value);

// Scroll wheel scrubs reversible AI-Surfer separation smoothly!
window.addEventListener('wheel', (ev) => {
  if (ev.shiftKey) {
    ev.preventDefault();
    applyAiSurferProgress(surferProgress + (ev.deltaY > 0 ? 0.05 : -0.05));
  }
}, { passive: false });

const audioEl = document.getElementById('solnik-audio');
document.getElementById('btn-talk').onclick = () => {
  document.getElementById('speech-text').textContent = 'Solnik (MCR-0150): ' + MANIFEST.solnikSpeech.spokenLine;
  playClip('Facial_Speech_Visemes');
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
};

const clock = new THREE.Clock();
let frameCount = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (mixer) mixer.update(dt);
  particles.rotation.y += dt * 0.14;
  ringMesh.rotation.z += dt * 0.25;
  if (jawBone) {
    const open = Math.max(0, jawBone.rotation.x / 0.34);
    const code = open > 0.7 ? 'D' : open > 0.45 ? 'C' : open > 0.2 ? 'B' : 'X';
    document.getElementById('speech-viseme').textContent = 'VISEME: ' + code + ' (' + open.toFixed(2) + ')';
  }
  controls.update();
  renderer.render(scene, camera);
  frameCount++;
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Deterministic Playwright Inspection API
window.__EVOLUTION_CHAR_API__ = {
  isReady: () => Boolean(window.__EVOLUTION_CHAR_READY__),
  getStats: () => ({
    skinnedMeshCount,
    boneCount,
    clipNames: Object.keys(actions),
    activeClipName,
    separableArmorCount: armorNodes.length,
    surferProgress,
    skeletonVisible: Boolean(skeletonHelper?.visible),
    jawPitchRad: jawBone ? Number(jawBone.rotation.x.toFixed(4)) : null,
    breastplateZ: armorNodes.find((a) => a.meta.name === 'armor_chest_breastplate')?.node.position.z ?? null,
    frameCount,
  }),
  playClipAtTime: (name, timeSec) => {
    playClip(name);
    if (mixer && actions[name]) {
      mixer.setTime(timeSec);
      renderer.render(scene, camera);
    }
    return window.__EVOLUTION_CHAR_API__.getStats();
  },
  setSkeletonVisible: (v) => {
    if (skeletonHelper) skeletonHelper.visible = Boolean(v);
    renderer.render(scene, camera);
  },
  setAiSurferProgress: (p) => {
    applyAiSurferProgress(p);
    renderer.render(scene, camera);
    return window.__EVOLUTION_CHAR_API__.getStats();
  },
  setCamera: (px, py, pz, tx, ty, tz) => {
    const prevDamp = controls.enableDamping;
    controls.enableDamping = false;
    camera.position.set(px, py, pz);
    controls.target.set(tx, ty, tz);
    controls.update();
    renderer.render(scene, camera);
    controls.enableDamping = prevDamp;
  },
};
</script>
</body>
</html>`;
}
