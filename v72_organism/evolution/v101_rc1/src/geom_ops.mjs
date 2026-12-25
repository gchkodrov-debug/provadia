/**
 * Original EVOLUTION 3D Procedural Geometry Kernel.
 * Generates clean, indexed, outward-normal triangular meshes compatible with GlbBuilder.
 */

export function computeFlatOrSmoothNormals(positions, indices) {
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3;
    const b = indices[i + 1] * 3;
    const c = indices[i + 2] * 3;
    const abx = positions[b] - positions[a];
    const aby = positions[b + 1] - positions[a + 1];
    const abz = positions[b + 2] - positions[a + 2];
    const acx = positions[c] - positions[a];
    const acy = positions[c + 1] - positions[a + 1];
    const acz = positions[c + 2] - positions[a + 2];
    const nx = aby * acz - abz * acy;
    const ny = abz * acx - abx * acz;
    const nz = abx * acy - aby * acx;
    normals[a] += nx; normals[a + 1] += ny; normals[a + 2] += nz;
    normals[b] += nx; normals[b + 1] += ny; normals[b + 2] += nz;
    normals[c] += nx; normals[c + 1] += ny; normals[c + 2] += nz;
  }
  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len;
    normals[i + 1] /= len;
    normals[i + 2] /= len;
  }
  return normals;
}

export function transformMesh(mesh, { tx = 0, ty = 0, tz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const cx = Math.cos(rx), sxr = Math.sin(rx);
  const cy = Math.cos(ry), syr = Math.sin(ry);
  const cz = Math.cos(rz), szr = Math.sin(rz);

  const pos = new Float32Array(mesh.positions.length);
  const nor = new Float32Array(mesh.normals.length);

  for (let i = 0; i < mesh.positions.length; i += 3) {
    let x = mesh.positions[i] * sx;
    let y = mesh.positions[i + 1] * sy;
    let z = mesh.positions[i + 2] * sz;

    // Rx -> Ry -> Rz
    let y1 = y * cx - z * sxr;
    let z1 = y * sxr + z * cx;
    let x2 = x * cy + z1 * syr;
    let z2 = -x * syr + z1 * cy;
    let x3 = x2 * cz - y1 * szr;
    let y3 = x2 * szr + y1 * cz;

    pos[i] = x3 + tx;
    pos[i + 1] = y3 + ty;
    pos[i + 2] = z2 + tz;

    let nx = mesh.normals[i] / (sx || 1);
    let ny = mesh.normals[i + 1] / (sy || 1);
    let nz = mesh.normals[i + 2] / (sz || 1);
    let ny1 = ny * cx - nz * sxr;
    let nz1 = ny * sxr + nz * cx;
    let nx2 = nx * cy + nz1 * syr;
    let nz2 = -nx * syr + nz1 * cy;
    let nx3 = nx2 * cz - ny1 * szr;
    let ny3 = nx2 * szr + ny1 * cz;
    const nl = Math.hypot(nx3, ny3, nz2) || 1;
    nor[i] = nx3 / nl;
    nor[i + 1] = ny3 / nl;
    nor[i + 2] = nz2 / nl;
  }

  return {
    positions: pos,
    normals: nor,
    uvs: new Float32Array(mesh.uvs),
    indices: new Uint32Array(mesh.indices),
    material: mesh.material,
  };
}

export function mergeByMaterial(meshes) {
  const groups = new Map();
  for (const m of meshes) {
    if (!m || !m.positions || m.positions.length === 0) continue;
    const mat = m.material ?? 0;
    if (!groups.has(mat)) groups.set(mat, []);
    groups.get(mat).push(m);
  }
  const primitives = [];
  for (const [material, list] of groups.entries()) {
    let totalV = 0;
    let totalI = 0;
    for (const m of list) {
      totalV += m.positions.length / 3;
      totalI += m.indices.length;
    }
    const positions = new Float32Array(totalV * 3);
    const normals = new Float32Array(totalV * 3);
    const uvs = new Float32Array(totalV * 2);
    const indices = new Uint32Array(totalI);
    let vOff = 0;
    let iOff = 0;
    for (const m of list) {
      positions.set(m.positions, vOff * 3);
      normals.set(m.normals, vOff * 3);
      uvs.set(m.uvs, vOff * 2);
      for (let k = 0; k < m.indices.length; k++) {
        indices[iOff + k] = m.indices[k] + vOff;
      }
      vOff += m.positions.length / 3;
      iOff += m.indices.length;
    }
    primitives.push({ positions, normals, uvs, indices, material });
  }
  return primitives;
}

export function makeBox(w, h, d, material = 0) {
  const hw = w / 2, hh = h / 2, hd = d / 2;
  const faces = [
    // +Z
    { n: [0, 0, 1], v: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]] },
    // -Z
    { n: [0, 0, -1], v: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]] },
    // +Y
    { n: [0, 1, 0], v: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]] },
    // -Y
    { n: [0, -1, 0], v: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]] },
    // +X
    { n: [1, 0, 0], v: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]] },
    // -X
    { n: [-1, 0, 0], v: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]] },
  ];
  const pos = [], nor = [], uvs = [], idx = [];
  let base = 0;
  for (const f of faces) {
    for (const p of f.v) {
      pos.push(p[0], p[1], p[2]);
      nor.push(f.n[0], f.n[1], f.n[2]);
    }
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    base += 4;
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nor),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(idx),
    material,
  };
}

export function makeCylinder(rTop, rBot, height, segs = 32, material = 0, { reeding = 0, reedAmp = 0.015 } = {}) {
  const hh = height / 2;
  const pos = [], nor = [], uvs = [], idx = [];
  const radAt = (i, r) => {
    if (!reeding) return r;
    const a = (i / segs) * Math.PI * 2;
    return r * (1 + reedAmp * Math.cos(a * reeding));
  };

  // Side wall
  const sideStart = 0;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rt = radAt(i, rTop), rb = radAt(i, rBot);
    pos.push(ca * rb, -hh, sa * rb, ca * rt, hh, sa * rt);
    nor.push(ca, 0, sa, ca, 0, sa);
    uvs.push(i / segs, 0, i / segs, 1);
  }
  for (let i = 0; i < segs; i++) {
    const a = sideStart + i * 2;
    idx.push(a, a + 1, a + 3, a, a + 3, a + 2);
  }

  // Top cap (+Y)
  const topCenter = pos.length / 3;
  pos.push(0, hh, 0); nor.push(0, 1, 0); uvs.push(0.5, 0.5);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rt = radAt(i, rTop);
    pos.push(ca * rt, hh, sa * rt);
    nor.push(0, 1, 0);
    uvs.push(0.5 + 0.5 * ca, 0.5 + 0.5 * sa);
  }
  for (let i = 0; i < segs; i++) {
    idx.push(topCenter, topCenter + 2 + i, topCenter + 1 + i);
  }

  // Bottom cap (-Y)
  const botCenter = pos.length / 3;
  pos.push(0, -hh, 0); nor.push(0, -1, 0); uvs.push(0.5, 0.5);
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const rb = radAt(i, rBot);
    pos.push(ca * rb, -hh, sa * rb);
    nor.push(0, -1, 0);
    uvs.push(0.5 + 0.5 * ca, 0.5 - 0.5 * sa);
  }
  for (let i = 0; i < segs; i++) {
    idx.push(botCenter, botCenter + 1 + i, botCenter + 2 + i);
  }

  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nor),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(idx),
    material,
  };
}

export function makeAnnulus(rInner, rOuter, height, segs = 36, material = 0, arcStart = 0, arcSweep = Math.PI * 2) {
  const hh = height / 2;
  const pos = [], nor = [], uvs = [], idx = [];
  const full = Math.abs(arcSweep - Math.PI * 2) < 1e-4;
  const steps = Math.max(4, segs);

  const pushQuad = (p0, p1, p2, p3, n) => {
    const b = pos.length / 3;
    pos.push(...p0, ...p1, ...p2, ...p3);
    nor.push(...n, ...n, ...n, ...n);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };

  for (let i = 0; i < steps; i++) {
    const a0 = arcStart + (i / steps) * arcSweep;
    const a1 = arcStart + ((i + 1) / steps) * arcSweep;
    const c0 = Math.cos(a0), s0 = Math.sin(a0);
    const c1 = Math.cos(a1), s1 = Math.sin(a1);
    const am = (a0 + a1) * 0.5;
    const cm = Math.cos(am), sm = Math.sin(am);

    // Top (+Y)
    pushQuad(
      [c0 * rInner, hh, s0 * rInner],
      [c1 * rInner, hh, s1 * rInner],
      [c1 * rOuter, hh, s1 * rOuter],
      [c0 * rOuter, hh, s0 * rOuter],
      [0, 1, 0]
    );
    // Bottom (-Y)
    pushQuad(
      [c0 * rOuter, -hh, s0 * rOuter],
      [c1 * rOuter, -hh, s1 * rOuter],
      [c1 * rInner, -hh, s1 * rInner],
      [c0 * rInner, -hh, s0 * rInner],
      [0, -1, 0]
    );
    // Outer wall
    pushQuad(
      [c0 * rOuter, -hh, s0 * rOuter],
      [c0 * rOuter, hh, s0 * rOuter],
      [c1 * rOuter, hh, s1 * rOuter],
      [c1 * rOuter, -hh, s1 * rOuter],
      [cm, 0, sm]
    );
    // Inner wall
    pushQuad(
      [c1 * rInner, -hh, s1 * rInner],
      [c1 * rInner, hh, s1 * rInner],
      [c0 * rInner, hh, s0 * rInner],
      [c0 * rInner, -hh, s0 * rInner],
      [-cm, 0, -sm]
    );
  }

  if (!full) {
    const c0 = Math.cos(arcStart), s0 = Math.sin(arcStart);
    const c1 = Math.cos(arcStart + arcSweep), s1 = Math.sin(arcStart + arcSweep);
    pushQuad(
      [c0 * rInner, -hh, s0 * rInner],
      [c0 * rOuter, -hh, s0 * rOuter],
      [c0 * rOuter, hh, s0 * rOuter],
      [c0 * rInner, hh, s0 * rInner],
      [s0, 0, -c0]
    );
    pushQuad(
      [c1 * rOuter, -hh, s1 * rOuter],
      [c1 * rInner, -hh, s1 * rInner],
      [c1 * rInner, hh, s1 * rInner],
      [c1 * rOuter, hh, s1 * rOuter],
      [-s1, 0, c1]
    );
  }

  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nor),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(idx),
    material,
  };
}

export function makeGear(rInner, rRoot, rTip, height, teeth = 16, material = 0) {
  const hh = height / 2;
  const segs = teeth * 4;
  const pos = [], nor = [], uvs = [], idx = [];
  const pushQuad = (p0, p1, p2, p3, n) => {
    const b = pos.length / 3;
    pos.push(...p0, ...p1, ...p2, ...p3);
    nor.push(...n, ...n, ...n, ...n);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  const radAt = (k) => ((k % 4 === 1 || k % 4 === 2) ? rTip : rRoot);
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const ro0 = radAt(i), ro1 = radAt(i + 1);
    const c0 = Math.cos(a0), s0 = Math.sin(a0);
    const c1 = Math.cos(a1), s1 = Math.sin(a1);
    const am = (a0 + a1) * 0.5;
    pushQuad([c0 * rInner, hh, s0 * rInner], [c1 * rInner, hh, s1 * rInner], [c1 * ro1, hh, s1 * ro1], [c0 * ro0, hh, s0 * ro0], [0, 1, 0]);
    pushQuad([c0 * ro0, -hh, s0 * ro0], [c1 * ro1, -hh, s1 * ro1], [c1 * rInner, -hh, s1 * rInner], [c0 * rInner, -hh, s0 * rInner], [0, -1, 0]);
    pushQuad([c0 * ro0, -hh, s0 * ro0], [c0 * ro0, hh, s0 * ro0], [c1 * ro1, hh, s1 * ro1], [c1 * ro1, -hh, s1 * ro1], [Math.cos(am), 0, Math.sin(am)]);
    if (rInner > 0.005) {
      pushQuad([c1 * rInner, -hh, s1 * rInner], [c1 * rInner, hh, s1 * rInner], [c0 * rInner, hh, s0 * rInner], [c0 * rInner, -hh, s0 * rInner], [-Math.cos(am), 0, -Math.sin(am)]);
    }
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nor),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(idx),
    material,
  };
}

export function makeSphere(radius, uSegs = 14, vSegs = 10, material = 0, { hemiTopOnly = false } = {}) {
  const pos = [], nor = [], uvs = [], idx = [];
  const maxPhi = hemiTopOnly ? Math.PI * 0.5 : Math.PI;
  for (let iy = 0; iy <= vSegs; iy++) {
    const v = iy / vSegs;
    const phi = v * maxPhi;
    const sp = Math.sin(phi), cp = Math.cos(phi);
    for (let ix = 0; ix <= uSegs; ix++) {
      const u = ix / uSegs;
      const theta = u * Math.PI * 2;
      const nx = sp * Math.cos(theta);
      const ny = cp;
      const nz = sp * Math.sin(theta);
      pos.push(nx * radius, ny * radius, nz * radius);
      nor.push(nx, ny, nz);
      uvs.push(u, v);
    }
  }
  const stride = uSegs + 1;
  for (let iy = 0; iy < vSegs; iy++) {
    for (let ix = 0; ix < uSegs; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nor),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(idx),
    material,
  };
}

export function makeTorus(majorR, minorR, majSegs = 28, minSegs = 10, material = 0, { trefoil = false } = {}) {
  const pos = [], nor = [], uvs = [], idx = [];
  const evalCurve = (t) => {
    if (!trefoil) {
      return [Math.cos(t) * majorR, 0, Math.sin(t) * majorR];
    }
    const s = majorR * 0.42;
    return [
      s * (Math.sin(t) + 2 * Math.sin(2 * t)),
      s * 0.42 * Math.sin(3 * t),
      s * (Math.cos(t) - 2 * Math.cos(2 * t)),
    ];
  };
  for (let i = 0; i <= majSegs; i++) {
    const u = i / majSegs;
    const t = u * Math.PI * 2;
    const p = evalCurve(t);
    const p2 = evalCurve(t + 0.01);
    const tx = p2[0] - p[0], ty = p2[1] - p[1], tz = p2[2] - p[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    const T = [tx / tl, ty / tl, tz / tl];
    const up = Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    // B = normalize(T x up)
    let bx = T[1] * up[2] - T[2] * up[1];
    let by = T[2] * up[0] - T[0] * up[2];
    let bz = T[0] * up[1] - T[1] * up[0];
    const bl = Math.hypot(bx, by, bz) || 1;
    bx /= bl; by /= bl; bz /= bl;
    // N = B x T
    const nx0 = by * T[2] - bz * T[1];
    const ny0 = bz * T[0] - bx * T[2];
    const nz0 = bx * T[1] - by * T[0];

    for (let j = 0; j <= minSegs; j++) {
      const v = j / minSegs;
      const phi = v * Math.PI * 2;
      const cp = Math.cos(phi), sp = Math.sin(phi);
      const nx = bx * cp + nx0 * sp;
      const ny = by * cp + ny0 * sp;
      const nz = bz * cp + nz0 * sp;
      pos.push(p[0] + nx * minorR, p[1] + ny * minorR, p[2] + nz * minorR);
      nor.push(nx, ny, nz);
      uvs.push(u, v);
    }
  }
  const stride = minSegs + 1;
  for (let i = 0; i < majSegs; i++) {
    for (let j = 0; j < minSegs; j++) {
      const a = i * stride + j;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      idx.push(a, c, d, a, d, b);
    }
  }
  return {
    positions: new Float32Array(pos),
    normals: new Float32Array(nor),
    uvs: new Float32Array(uvs),
    indices: new Uint32Array(idx),
    material,
  };
}

/**
 * Watertight 3D photometric relief disc:
 * Top surface displaced by image-derived heightSampler(u, v) in [0..1],
 * stepped/segmented 3D rim, and structural occluded back/underside relief.
 */
export function makePhotometricReliefDisc({
  radius = 1.0,
  thickness = 0.08,
  reliefAmplitude = 0.045,
  rings = 26,
  sectors = 72,
  heightSampler,
  backReliefSampler = null,
  topMaterial = 0,
  rimMaterial = 1,
  backMaterial = 1,
  reeding = 36,
}) {
  const halfT = thickness * 0.5;
  const meshes = [];

  // 1. TOP RELIEF SURFACE (+Y)
  {
    const pos = [], uvs = [], idx = [];
    // Center vertex
    const h0 = heightSampler ? heightSampler(0.5, 0.5) : 0.5;
    pos.push(0, halfT + h0 * reliefAmplitude, 0);
    uvs.push(0.5, 0.5);
    for (let r = 1; r <= rings; r++) {
      const frac = r / rings;
      const rad = frac * radius;
      for (let s = 0; s < sectors; s++) {
        const a = (s / sectors) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const u = 0.5 + 0.495 * frac * ca;
        const v = 0.5 + 0.495 * frac * sa;
        const h = heightSampler ? heightSampler(u, v) : 0.5;
        // Edge bevel rolloff on outermost ring
        const edgeFade = frac > 0.94 ? (1.0 - (frac - 0.94) / 0.06) * 0.65 + 0.35 : 1.0;
        pos.push(ca * rad, halfT + h * reliefAmplitude * edgeFade, sa * rad);
        uvs.push(u, v);
      }
    }
    // Center fan
    for (let s = 0; s < sectors; s++) {
      const next = (s + 1) % sectors;
      idx.push(0, 1 + next, 1 + s);
    }
    // Concentric quads
    for (let r = 1; r < rings; r++) {
      const baseA = 1 + (r - 1) * sectors;
      const baseB = 1 + r * sectors;
      for (let s = 0; s < sectors; s++) {
        const next = (s + 1) % sectors;
        idx.push(baseA + s, baseA + next, baseB + next);
        idx.push(baseA + s, baseB + next, baseB + s);
      }
    }
    const pArr = new Float32Array(pos);
    const iArr = new Uint32Array(idx);
    meshes.push({
      positions: pArr,
      normals: computeFlatOrSmoothNormals(pArr, iArr),
      uvs: new Float32Array(uvs),
      indices: iArr,
      material: topMaterial,
    });
  }

  // 2. SEGMENTED / REEDED 3D RIM
  {
    const pos = [], nor = [], uvs = [], idx = [];
    for (let s = 0; s <= sectors; s++) {
      const a = (s / sectors) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const segMod = 1.0 + 0.014 * Math.cos(a * reeding) + (s % 6 === 0 ? -0.012 : 0.004);
      const rad = radius * segMod;
      const u = 0.5 + 0.495 * ca;
      const v = 0.5 + 0.495 * sa;
      const hTop = (heightSampler ? heightSampler(u, v) : 0.5) * reliefAmplitude * 0.35;
      const yTop = halfT + hTop;
      const yBot = -halfT;
      pos.push(ca * rad, yBot, sa * rad, ca * rad, yTop, sa * rad);
      nor.push(ca, 0, sa, ca, 0, sa);
      uvs.push(s / sectors, 0, s / sectors, 1);
    }
    for (let s = 0; s < sectors; s++) {
      const b = s * 2;
      idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
    }
    meshes.push({
      positions: new Float32Array(pos),
      normals: new Float32Array(nor),
      uvs: new Float32Array(uvs),
      indices: new Uint32Array(idx),
      material: rimMaterial,
    });
  }

  // 3. COMPLETED OCCLUDED BACK / UNDERSIDE RELIEF (-Y)
  {
    const bRings = Math.max(8, Math.floor(rings * 0.55));
    const pos = [], uvs = [], idx = [];
    pos.push(0, -halfT - 0.01, 0);
    uvs.push(0.5, 0.5);
    for (let r = 1; r <= bRings; r++) {
      const frac = r / bRings;
      const rad = frac * radius;
      for (let s = 0; s < sectors; s++) {
        const a = (s / sectors) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const u = 0.5 + 0.495 * frac * ca;
        const v = 0.5 + 0.495 * frac * sa;
        // Concentric mechanical mating ribs on occluded underside
        const rib = backReliefSampler
          ? backReliefSampler(frac, a)
          : (0.008 * Math.sin(frac * Math.PI * 6) + 0.005 * Math.cos(a * 12) * frac);
        pos.push(ca * rad, -halfT - Math.max(0, rib), sa * rad);
        uvs.push(u, v);
      }
    }
    for (let s = 0; s < sectors; s++) {
      const next = (s + 1) % sectors;
      idx.push(0, 1 + s, 1 + next);
    }
    for (let r = 1; r < bRings; r++) {
      const baseA = 1 + (r - 1) * sectors;
      const baseB = 1 + r * sectors;
      for (let s = 0; s < sectors; s++) {
        const next = (s + 1) % sectors;
        idx.push(baseA + s, baseB + next, baseA + next);
        idx.push(baseA + s, baseB + s, baseB + next);
      }
    }
    const pArr = new Float32Array(pos);
    const iArr = new Uint32Array(idx);
    meshes.push({
      positions: pArr,
      normals: computeFlatOrSmoothNormals(pArr, iArr),
      uvs: new Float32Array(uvs),
      indices: iArr,
      material: backMaterial,
    });
  }

  return meshes;
}

/**
 * Watertight 3D photometric relief rectangular slab for non-circular general objects
 * (e.g., arched doors, monuments, rectangular instruments).
 */
export function makePhotometricReliefSlab({
  width = 1.2,
  height = 2.0,
  depth = 0.18,
  reliefAmplitude = 0.12,
  gridX = 48,
  gridY = 64,
  uMin = 0,
  uMax = 1,
  vMin = 0,
  vMax = 1,
  heightSampler,
  frontMaterial = 0,
  sideMaterial = 1,
}) {
  const hw = width * 0.5, hh = height * 0.5, hd = depth * 0.5;
  const meshes = [];

  // Front relief grid (+Z)
  {
    const pos = [], uvs = [], idx = [];
    for (let iy = 0; iy <= gridY; iy++) {
      const ty = iy / gridY;
      const v = vMin + ty * (vMax - vMin);
      const y = hh - ty * height;
      for (let ix = 0; ix <= gridX; ix++) {
        const tx = ix / gridX;
        const u = uMin + tx * (uMax - uMin);
        const x = -hw + tx * width;
        const h = heightSampler ? heightSampler(u, v) : 0.5;
        pos.push(x, y, hd + h * reliefAmplitude);
        uvs.push(u, v);
      }
    }
    const stride = gridX + 1;
    for (let iy = 0; iy < gridY; iy++) {
      for (let ix = 0; ix < gridX; ix++) {
        const a = iy * stride + ix;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        idx.push(a, c, d, a, d, b);
      }
    }
    const pArr = new Float32Array(pos);
    const iArr = new Uint32Array(idx);
    meshes.push({
      positions: pArr,
      normals: computeFlatOrSmoothNormals(pArr, iArr),
      uvs: new Float32Array(uvs),
      indices: iArr,
      material: frontMaterial,
    });
  }

  // Structural extruded back + side casing
  meshes.push(transformMesh(makeBox(width, height, depth, sideMaterial), { tz: 0 }));
  return meshes;
}
