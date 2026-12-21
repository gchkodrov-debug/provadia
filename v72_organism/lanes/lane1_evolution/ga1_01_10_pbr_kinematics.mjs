// PROVADIA v72 — Lane 1: G-A1-01..10 Procedural PBR Architecture, SACW-v2 Water/Optics & G-A1-06 Involute Kinematics
// Modules:
//   1. G-A1-01..10: Procedural Gothic/ribbed cathedral dome, Catenary arch y = a*cosh(x/a),
//                   and Fluted column indexed triangle mesh generators with area-weighted vertex normals
//   2. SACW-v2:     Multi-directional Gerstner trochoidal wave surface & analytical normal evaluator,
//                   Snell's law 3D refraction, exact unpolarized Fresnel + Schlick (R + T === 1),
//                   and production WebGL2 (#version 300 es) vertex/fragment GLSL shaders
//   3. G-A1-06:     Parametric circle involute tooth profile (x(t), y(t)) = r_b(cos t + t sin t, sin t - t cos t),
//                   base circle r_b = r_p cos(alpha), operating center distance, transverse contact ratio > 1.2,
//                   and multi-stage gear-train exact angular velocity & torque propagation
// A PROVADIA Production.

const GRAVITY_MPS2 = 9.80665;
const TWO_PI = Math.PI * 2;

// ============================================================================
// SECTION 1 — G-A1-01..10 Procedural PBR Indexed Triangle Mesh Generators
// ============================================================================

/**
 * Compute exact area-weighted vertex normals for an indexed triangle mesh.
 * Each triangle contributes (e1 x e2) = 2 * Area(tri) * n_face to its three vertices.
 */
export function computeAreaWeightedVertexNormals(positions, indices) {
  const vertexCount = positions.length / 3;
  const accum = new Float64Array(positions.length);

  for (let t = 0; t < indices.length; t += 3) {
    const i0 = indices[t] * 3;
    const i1 = indices[t + 1] * 3;
    const i2 = indices[t + 2] * 3;

    const ax = positions[i0]; const ay = positions[i0 + 1]; const az = positions[i0 + 2];
    const bx = positions[i1]; const by = positions[i1 + 1]; const bz = positions[i1 + 2];
    const cx = positions[i2]; const cy = positions[i2 + 1]; const cz = positions[i2 + 2];

    const e1x = bx - ax; const e1y = by - ay; const e1z = bz - az;
    const e2x = cx - ax; const e2y = cy - ay; const e2z = cz - az;

    // Cross product e1 x e2 (magnitude = 2 * triangle area)
    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;

    accum[i0] += nx; accum[i0 + 1] += ny; accum[i0 + 2] += nz;
    accum[i1] += nx; accum[i1 + 1] += ny; accum[i1 + 2] += nz;
    accum[i2] += nx; accum[i2 + 1] += ny; accum[i2 + 2] += nz;
  }

  const normals = new Float32Array(positions.length);
  for (let v = 0; v < vertexCount; v++) {
    const base = v * 3;
    const nx = accum[base];
    const ny = accum[base + 1];
    const nz = accum[base + 2];
    const len = Math.hypot(nx, ny, nz);
    if (len > 1e-12) {
      normals[base] = nx / len;
      normals[base + 1] = ny / len;
      normals[base + 2] = nz / len;
    } else {
      normals[base] = 0;
      normals[base + 1] = 1;
      normals[base + 2] = 0;
    }
  }
  return normals;
}

export function computeMeshSurfaceMetrics(positions, indices) {
  let minX = Infinity; let minY = Infinity; let minZ = Infinity;
  let maxX = -Infinity; let maxY = -Infinity; let maxZ = -Infinity;

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }

  let surfaceArea = 0;
  for (let t = 0; t < indices.length; t += 3) {
    const i0 = indices[t] * 3;
    const i1 = indices[t + 1] * 3;
    const i2 = indices[t + 2] * 3;
    const e1x = positions[i1] - positions[i0];
    const e1y = positions[i1 + 1] - positions[i0 + 1];
    const e1z = positions[i1 + 2] - positions[i0 + 2];
    const e2x = positions[i2] - positions[i0];
    const e2y = positions[i2 + 1] - positions[i0 + 1];
    const e2z = positions[i2 + 2] - positions[i0 + 2];
    const cx = e1y * e2z - e1z * e2y;
    const cy = e1z * e2x - e1x * e2z;
    const cz = e1x * e2y - e1y * e2x;
    surfaceArea += 0.5 * Math.hypot(cx, cy, cz);
  }

  return {
    boundingBox: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
    surfaceArea,
  };
}

/**
 * G-A1-01: Procedural Gothic Pointed-Ogive Ribbed Cathedral Dome Generator.
 */
export function generateGothicRibbedDome(opts = {}) {
  const radius = Number.isFinite(opts.radius) && opts.radius > 0 ? opts.radius : 12.0;
  const height = Number.isFinite(opts.height) && opts.height > 0 ? opts.height : 15.0;
  const oculusRadius = Number.isFinite(opts.oculusRadius) && opts.oculusRadius >= 0.2 ? opts.oculusRadius : 1.2;
  const ribCount = Number.isInteger(opts.ribCount) && opts.ribCount >= 4 ? opts.ribCount : 8;
  const segmentsPerBay = Number.isInteger(opts.segmentsPerBay) && opts.segmentsPerBay >= 2 ? opts.segmentsPerBay : 8;
  const radialRings = Number.isInteger(opts.radialRings) && opts.radialRings >= 6 ? opts.radialRings : 24;
  const ribRelief = Number.isFinite(opts.ribRelief) ? opts.ribRelief : 0.45;
  const webScallop = Number.isFinite(opts.webScallop) ? opts.webScallop : 0.22;

  const azimSegments = ribCount * segmentsPerBay;
  const stride = azimSegments + 1;
  const vertexCount = (radialRings + 1) * stride;

  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);

  for (let rIdx = 0; rIdx <= radialRings; rIdx++) {
    // v = 0 at springing ring (bottom), v = 1 at oculus crown (top)
    const v = rIdx / radialRings;
    // Pointed Gothic ogival meridian profile: steeper rise at base meeting at pointed crown/oculus
    const ogiveAngle = v * (Math.PI * 0.5);
    const baseHorizontalR = oculusRadius + (radius - oculusRadius) * Math.pow(Math.cos(ogiveAngle), 1.18);
    const baseVerticalY = height * Math.pow(Math.sin(ogiveAngle), 0.86);

    // Taper rib relief slightly toward the oculus ring
    const ringReliefScale = 1.0 - 0.45 * v;

    for (let aIdx = 0; aIdx <= azimSegments; aIdx++) {
      const u = aIdx / azimSegments;
      const theta = u * TWO_PI;

      // Azimuthal bay phase: rib peaks occur where cos(ribCount * theta / 2)^2 == 1
      const bayWave = Math.abs(Math.cos(0.5 * ribCount * theta));
      const ribRidge = Math.pow(bayWave, 14) * ribRelief * ringReliefScale;
      const vaultWebRecess = -Math.sin(Math.PI * ((aIdx % segmentsPerBay) / segmentsPerBay)) * webScallop * ringReliefScale;
      const rEffective = baseHorizontalR + ribRidge + vaultWebRecess;

      const vIdx = rIdx * stride + aIdx;
      positions[vIdx * 3] = rEffective * Math.cos(theta);
      positions[vIdx * 3 + 1] = baseVerticalY + ribRidge * 0.35;
      positions[vIdx * 3 + 2] = rEffective * Math.sin(theta);

      uvs[vIdx * 2] = u;
      uvs[vIdx * 2 + 1] = v;
    }
  }

  const triangleCount = radialRings * azimSegments * 2;
  const indices = new Uint32Array(triangleCount * 3);
  let ptr = 0;

  for (let rIdx = 0; rIdx < radialRings; rIdx++) {
    for (let aIdx = 0; aIdx < azimSegments; aIdx++) {
      const row0 = rIdx * stride + aIdx;
      const row1 = (rIdx + 1) * stride + aIdx;

      // Outward-facing CCW winding (looking from outside dome)
      indices[ptr++] = row0;
      indices[ptr++] = row1;
      indices[ptr++] = row0 + 1;

      indices[ptr++] = row0 + 1;
      indices[ptr++] = row1;
      indices[ptr++] = row1 + 1;
    }
  }

  const normals = computeAreaWeightedVertexNormals(positions, indices);
  const metrics = computeMeshSurfaceMetrics(positions, indices);

  return {
    archetypeId: 'G-A1-01',
    name: 'Gothic Ribbed Cathedral Dome',
    positions,
    normals,
    uvs,
    indices,
    vertexCount,
    triangleCount,
    ...metrics,
    pbrMaterial: {
      albedoHex: '#050505',
      ribGoldHex: '#D4AF37',
      metallic: 0.35,
      roughness: 0.42,
      ior: 1.54,
    },
  };
}

/**
 * Exact catenary curve y = a * cosh(x / a).
 */
export function evaluateCatenary(x, a) {
  if (!(a > 0)) throw new RangeError(`Catenary parameter a must be > 0, got ${a}`);
  return a * Math.cosh(x / a);
}

/**
 * Solve catenary parameter `a` for a desired clear arch `span` and crown `rise`:
 *   a * (cosh(span / (2 * a)) - 1) = rise
 * via damped Newton-Raphson to 1e-13 accuracy.
 */
export function solveCatenaryParameter(span, rise) {
  const halfSpan = 0.5 * span;
  if (!(halfSpan > 0) || !(rise > 0)) {
    throw new RangeError('Catenary arch span and rise must both be > 0');
  }
  // Parabola initial estimate: rise ~ halfSpan^2 / (2 * a) => a0 = halfSpan^2 / (2 * rise)
  let a = Math.max(0.1 * halfSpan, (halfSpan * halfSpan) / (2 * rise));

  for (let iter = 0; iter < 64; iter++) {
    const u = halfSpan / a;
    const ch = Math.cosh(u);
    const sh = Math.sinh(u);
    const f = a * (ch - 1) - rise;
    if (Math.abs(f) < 1e-13) break;
    // df/da = (cosh(u) - 1) - u * sinh(u) < 0 for u > 0
    const df = (ch - 1) - u * sh;
    const step = f / df;
    a = Math.max(1e-6, a - step);
  }
  return a;
}

/**
 * G-A1-02: True Catenary Arch (y = a * cosh(x / a)) 3D Voussoir Indexed Triangle Mesh Generator.
 */
export function generateCatenaryArchMesh(opts = {}) {
  const span = Number.isFinite(opts.span) && opts.span > 0 ? opts.span : 14.0;
  const rise = Number.isFinite(opts.rise) && opts.rise > 0 ? opts.rise : 11.0;
  const a = Number.isFinite(opts.a) && opts.a > 0 ? opts.a : solveCatenaryParameter(span, rise);
  const archSegments = Number.isInteger(opts.archSegments) && opts.archSegments >= 8 ? opts.archSegments : 48;
  const sectionWidth = Number.isFinite(opts.sectionWidth) && opts.sectionWidth > 0 ? opts.sectionWidth : 0.9; // in-plane radial thickness
  const sectionDepth = Number.isFinite(opts.sectionDepth) && opts.sectionDepth > 0 ? opts.sectionDepth : 1.4; // Z extrusion depth

  const halfSpan = 0.5 * span;
  const ySpringingCatenary = evaluateCatenary(halfSpan, a);

  // 8-point chamfered stone voussoir cross-section in local (normalOffset, zOffset) plane
  const hw = 0.5 * sectionWidth;
  const hd = 0.5 * sectionDepth;
  const ch = 0.16 * Math.min(hw, hd);
  const profile2D = [
    [-hw + ch, -hd],
    [hw - ch, -hd],
    [hw, -hd + ch],
    [hw, hd - ch],
    [hw - ch, hd],
    [-hw + ch, hd],
    [-hw, hd - ch],
    [-hw, -hd + ch],
  ];
  const profN = profile2D.length;
  const ringStride = profN + 1;

  const sweepVerts = (archSegments + 1) * ringStride;
  const capVerts = 2 * (profN + 1); // start and end abutment caps (center + perimeter)
  const vertexCount = sweepVerts + capVerts;

  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const centerlineSamples = [];

  for (let s = 0; s <= archSegments; s++) {
    const u = s / archSegments;
    const x = -halfSpan + u * span;
    const catenaryY = evaluateCatenary(x, a);
    // Inverted catenary arch: grounded at y = 0 at x = +-halfSpan, peaking at apex x = 0
    const archY = ySpringingCatenary - catenaryY;

    // dy_arch / dx = -sinh(x / a)
    const slope = -Math.sinh(x / a);
    const tNorm = Math.hypot(1, slope);
    const tx = 1 / tNorm;
    const ty = slope / tNorm;
    // Outward in-plane normal perpendicular to tangent: (-ty, tx) points upward/outward on arch extrados
    const nx = -ty;
    const ny = tx;

    centerlineSamples.push({ x, catenaryY, archY, tangent: { x: tx, y: ty }, normal: { x: nx, y: ny } });

    for (let p = 0; p <= profN; p++) {
      const [nOff, zOff] = profile2D[p % profN];
      const vIdx = s * ringStride + p;
      positions[vIdx * 3] = x + nx * nOff;
      positions[vIdx * 3 + 1] = archY + ny * nOff;
      positions[vIdx * 3 + 2] = zOff;

      uvs[vIdx * 2] = u;
      uvs[vIdx * 2 + 1] = p / profN;
    }
  }

  const indexList = [];
  for (let s = 0; s < archSegments; s++) {
    for (let p = 0; p < profN; p++) {
      const r0 = s * ringStride + p;
      const r1 = (s + 1) * ringStride + p;
      indexList.push(r0, r0 + 1, r1);
      indexList.push(r0 + 1, r1 + 1, r1);
    }
  }

  // Start cap (s = 0) and End cap (s = archSegments)
  const addCap = (stationIdx, flipWinding) => {
    const sample = centerlineSamples[stationIdx];
    const centerIdx = sweepVerts + (stationIdx === 0 ? 0 : profN + 1);
    positions[centerIdx * 3] = sample.x;
    positions[centerIdx * 3 + 1] = sample.archY;
    positions[centerIdx * 3 + 2] = 0;
    uvs[centerIdx * 2] = 0.5;
    uvs[centerIdx * 2 + 1] = 0.5;

    for (let p = 0; p < profN; p++) {
      const [nOff, zOff] = profile2D[p];
      const rimIdx = centerIdx + 1 + p;
      positions[rimIdx * 3] = sample.x + sample.normal.x * nOff;
      positions[rimIdx * 3 + 1] = sample.archY + sample.normal.y * nOff;
      positions[rimIdx * 3 + 2] = zOff;
      uvs[rimIdx * 2] = 0.5 + nOff / sectionWidth;
      uvs[rimIdx * 2 + 1] = 0.5 + zOff / sectionDepth;
    }

    for (let p = 0; p < profN; p++) {
      const aIdx = centerIdx + 1 + p;
      const bIdx = centerIdx + 1 + ((p + 1) % profN);
      if (flipWinding) {
        indexList.push(centerIdx, bIdx, aIdx);
      } else {
        indexList.push(centerIdx, aIdx, bIdx);
      }
    }
  };

  addCap(0, true);
  addCap(archSegments, false);

  const indices = new Uint32Array(indexList);
  const normals = computeAreaWeightedVertexNormals(positions, indices);
  const metrics = computeMeshSurfaceMetrics(positions, indices);

  return {
    archetypeId: 'G-A1-02',
    name: 'Inverted Catenary Voussoir Arch',
    catenaryParameterA: a,
    span,
    crownHeight: ySpringingCatenary - evaluateCatenary(0, a),
    centerlineSamples,
    positions,
    normals,
    uvs,
    indices,
    vertexCount,
    triangleCount: indices.length / 3,
    ...metrics,
    pbrMaterial: {
      albedoHex: '#050505',
      keystoneGoldHex: '#D4AF37',
      metallic: 0.25,
      roughness: 0.48,
      ior: 1.52,
    },
  };
}

/**
 * G-A1-03: Classical Entasis Fluted Column Indexed Triangle Mesh Generator.
 */
export function generateFlutedColumnMesh(opts = {}) {
  const height = Number.isFinite(opts.height) && opts.height > 0 ? opts.height : 10.0;
  const baseRadius = Number.isFinite(opts.baseRadius) && opts.baseRadius > 0 ? opts.baseRadius : 0.82;
  const topRadius = Number.isFinite(opts.topRadius) && opts.topRadius > 0 ? opts.topRadius : 0.68;
  const fluteCount = Number.isInteger(opts.fluteCount) && opts.fluteCount >= 8 ? opts.fluteCount : 20;
  const fluteDepth = Number.isFinite(opts.fluteDepth) && opts.fluteDepth >= 0 ? opts.fluteDepth : 0.052;
  const entasisBulge = Number.isFinite(opts.entasisBulge) ? opts.entasisBulge : 0.032;
  const samplesPerFlute = Number.isInteger(opts.samplesPerFlute) && opts.samplesPerFlute >= 4 ? opts.samplesPerFlute : 6;
  const heightSegments = Number.isInteger(opts.heightSegments) && opts.heightSegments >= 12 ? opts.heightSegments : 36;

  const radialSegments = fluteCount * samplesPerFlute;
  const stride = radialSegments + 1;
  const shaftVertCount = (heightSegments + 1) * stride;
  const capVertCount = 2 * (radialSegments + 1);
  const vertexCount = shaftVertCount + capVertCount;

  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);

  for (let hIdx = 0; hIdx <= heightSegments; hIdx++) {
    const v = hIdx / heightSegments;
    const y = v * height;

    // Classical entasis shaft taper + moulded torus base (v < 0.08) and echinus capital flare (v > 0.90)
    const linearShaftR = baseRadius + (topRadius - baseRadius) * v;
    const entasis = entasisBulge * Math.sin(Math.PI * Math.pow(v, 0.78));
    let moulding = 0;
    let fluteEnvelope = 1.0;

    if (v < 0.08) {
      const tBase = (0.08 - v) / 0.08;
      moulding = 0.22 * baseRadius * (0.55 * tBase + 0.45 * Math.sin(tBase * Math.PI));
      fluteEnvelope = 0.0;
    } else if (v < 0.12) {
      fluteEnvelope = (v - 0.08) / 0.04;
    } else if (v > 0.90) {
      const tCap = (v - 0.90) / 0.10;
      moulding = 0.26 * topRadius * Math.pow(tCap, 1.35);
      fluteEnvelope = 0.0;
    } else if (v > 0.86) {
      fluteEnvelope = (0.90 - v) / 0.04;
    }

    for (let rIdx = 0; rIdx <= radialSegments; rIdx++) {
      const u = rIdx / radialSegments;
      const theta = u * TWO_PI;

      // Concave channel carving separated by crisp arris/fillet ridges
      const wave = Math.max(0, Math.cos(fluteCount * theta));
      const channelCarve = fluteDepth * fluteEnvelope * Math.pow(wave, 0.82);
      const r = linearShaftR + entasis + moulding - channelCarve;

      const vIdx = hIdx * stride + rIdx;
      positions[vIdx * 3] = r * Math.cos(theta);
      positions[vIdx * 3 + 1] = y;
      positions[vIdx * 3 + 2] = r * Math.sin(theta);

      uvs[vIdx * 2] = u;
      uvs[vIdx * 2 + 1] = v;
    }
  }

  const indexList = [];
  for (let hIdx = 0; hIdx < heightSegments; hIdx++) {
    for (let rIdx = 0; rIdx < radialSegments; rIdx++) {
      const a = hIdx * stride + rIdx;
      const b = (hIdx + 1) * stride + rIdx;
      // Outward-facing CCW triangles (since theta increases from +X toward +Z, normal points outward with a -> a+1 -> b? Let's verify!)
      // Wait: at theta=0, P=(r, y, 0). At dtheta>0, P+1=(r, y, r*dtheta). Up is P_top=(r, y+dy, 0).
      // (P_top - P) x (P+1 - P) = (0, dy, 0) x (0, 0, r*dtheta) = (dy*r*dtheta, 0, 0) -> +X outward!
      // So triangle (a, b, a+1) has e1 = P_b - P_a = (0, dy, 0) and e2 = P_{a+1} - P_a = (0, 0, r*dtheta) => e1 x e2 = +X outward!
      indexList.push(a, b, a + 1);
      indexList.push(a + 1, b, b + 1);
    }
  }

  // Bottom disk cap (y = 0, normal -Y) & Top disk cap (y = height, normal +Y)
  const addEndDisk = (ringRow, yVal, isTop) => {
    const centerIdx = shaftVertCount + (isTop ? radialSegments + 1 : 0);
    positions[centerIdx * 3] = 0;
    positions[centerIdx * 3 + 1] = yVal;
    positions[centerIdx * 3 + 2] = 0;
    uvs[centerIdx * 2] = 0.5;
    uvs[centerIdx * 2 + 1] = 0.5;

    for (let rIdx = 0; rIdx < radialSegments; rIdx++) {
      const src = ringRow * stride + rIdx;
      const dst = centerIdx + 1 + rIdx;
      positions[dst * 3] = positions[src * 3];
      positions[dst * 3 + 1] = yVal;
      positions[dst * 3 + 2] = positions[src * 3 + 2];
      const theta = (rIdx / radialSegments) * TWO_PI;
      uvs[dst * 2] = 0.5 + 0.5 * Math.cos(theta);
      uvs[dst * 2 + 1] = 0.5 + 0.5 * Math.sin(theta);
    }

    for (let rIdx = 0; rIdx < radialSegments; rIdx++) {
      const cur = centerIdx + 1 + rIdx;
      const nxt = centerIdx + 1 + ((rIdx + 1) % radialSegments);
      // At theta=0 -> dtheta: (cur - center) = (+R, 0, 0), (nxt - center) = (+R, 0, +dZ).
      // (cur - center) x (nxt - center) = (0, -R*dZ, 0) = -Y!
      if (isTop) {
        indexList.push(centerIdx, nxt, cur);
      } else {
        indexList.push(centerIdx, cur, nxt);
      }
    }
  };

  addEndDisk(0, 0, false);
  addEndDisk(heightSegments, height, true);

  const indices = new Uint32Array(indexList);
  const normals = computeAreaWeightedVertexNormals(positions, indices);
  const metrics = computeMeshSurfaceMetrics(positions, indices);

  return {
    archetypeId: 'G-A1-03',
    name: 'Classical Entasis Fluted Column',
    fluteCount,
    height,
    positions,
    normals,
    uvs,
    indices,
    vertexCount,
    triangleCount: indices.length / 3,
    ...metrics,
    pbrMaterial: {
      albedoHex: '#050505',
      capitalGoldHex: '#D4AF37',
      metallic: 0.4,
      roughness: 0.34,
      ior: 1.56,
    },
  };
}

/**
 * Unified G-A1-01..10 Architectural Asset Generator covering all 10 catalog presets.
 */
export function generateGA1ArchitecturalMesh(code = 'G-A1-01', opts = {}) {
  const normalized = String(code).trim().toUpperCase();
  switch (normalized) {
    case 'G-A1-01':
      return generateGothicRibbedDome({ ribCount: 8, radius: 12, height: 15, ...opts });
    case 'G-A1-02':
      return generateCatenaryArchMesh({ span: 14, rise: 11, ...opts });
    case 'G-A1-03':
      return generateFlutedColumnMesh({ fluteCount: 20, height: 10, ...opts });
    case 'G-A1-04':
      return { ...generateGothicRibbedDome({ ribCount: 12, radius: 16, height: 19, oculusRadius: 2.0, ...opts }), archetypeId: 'G-A1-04', name: 'Twelve-Rib Sovereign Rotunda Dome' };
    case 'G-A1-05':
      return { ...generateCatenaryArchMesh({ span: 22, rise: 14, sectionWidth: 1.2, ...opts }), archetypeId: 'G-A1-05', name: 'Grand Nave Catenary Arcade Span' };
    case 'G-A1-06': {
      // Involute gear wheel 3D mesh extrusion bridge
      const pair = designInvoluteGearPair(opts);
      return {
        archetypeId: 'G-A1-06',
        name: 'Involute Precision Gear Profile',
        gearPair: pair,
      };
    }
    case 'G-A1-07':
      return { ...generateFlutedColumnMesh({ fluteCount: 24, height: 14, baseRadius: 1.05, topRadius: 0.88, ...opts }), archetypeId: 'G-A1-07', name: 'Corinthian 24-Flute Colonnade Pillar' };
    case 'G-A1-08':
      return { ...generateCatenaryArchMesh({ span: 9, rise: 12, sectionDepth: 0.9, ...opts }), archetypeId: 'G-A1-08', name: 'Lancet Catenary Flying Buttress Rib' };
    case 'G-A1-09':
      return { ...generateGothicRibbedDome({ ribCount: 16, radius: 6, height: 8, oculusRadius: 0.6, ...opts }), archetypeId: 'G-A1-09', name: 'Oculus Cupola Lantern Crown' };
    case 'G-A1-10':
      return { ...generateFlutedColumnMesh({ fluteCount: 16, height: 6.5, fluteDepth: 0.04, ...opts }), archetypeId: 'G-A1-10', name: 'Doric 16-Flute Vault Pedestal' };
    default:
      return generateGothicRibbedDome(opts);
  }
}

// ============================================================================
// SECTION 2 — SACW-v2 Water / Optics (Gerstner Waves, Snell, Fresnel & GLSL)
// ============================================================================

export const DEFAULT_GERSTNER_SPECTRUM = Object.freeze([
  { dirX: 0.8660254, dirZ: 0.5, amplitude: 0.42, wavelength: 14.0, steepness: 0.48, phase0: 0.0 },
  { dirX: 0.3420201, dirZ: 0.9396926, amplitude: 0.26, wavelength: 8.5, steepness: 0.42, phase0: 1.1 },
  { dirX: -0.6427876, dirZ: 0.7660444, amplitude: 0.15, wavelength: 5.2, steepness: 0.36, phase0: 2.3 },
  { dirX: 0.9848078, dirZ: -0.1736482, amplitude: 0.08, wavelength: 2.9, steepness: 0.30, phase0: 0.7 },
]);

/**
 * Multi-directional Gerstner Trochoidal Wave Surface & Exact Analytical Normal Evaluator.
 */
export function evaluateGerstnerWaveSurface(x, z, timeSec = 0, waves = DEFAULT_GERSTNER_SPECTRUM) {
  let dispX = 0;
  let dispY = 0;
  let dispZ = 0;

  // Partial derivatives dP/dx and dP/dz
  let dPdx_x = 1; let dPdx_y = 0; let dPdx_z = 0;
  let dPdz_x = 0; let dPdz_y = 0; let dPdz_z = 1;

  // Orbital velocity dP/dt
  let velX = 0; let velY = 0; let velZ = 0;

  const waveCount = waves.length;
  for (let i = 0; i < waveCount; i++) {
    const w = waves[i];
    const dLen = Math.hypot(w.dirX, w.dirZ) || 1;
    const dx = w.dirX / dLen;
    const dz = w.dirZ / dLen;
    const A = Number(w.amplitude);
    const wavelength = Math.max(0.1, Number(w.wavelength));
    const k = TWO_PI / wavelength; // wavenumber
    const omega = Math.sqrt(GRAVITY_MPS2 * k); // deep-water dispersion relation
    // Clamp Q so sum(Q_i * k_i * A_i) < 1 preventing self-intersecting trochoid loops
    const maxSafeQ = 0.95 / Math.max(1e-6, k * A * waveCount);
    const Q = Math.min(maxSafeQ, Math.max(0, Number(w.steepness ?? 0.4)));
    const phase0 = Number(w.phase0 ?? 0);

    const theta = k * (dx * x + dz * z) - omega * timeSec + phase0;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    dispX += Q * A * dx * cosT;
    dispZ += Q * A * dz * cosT;
    dispY += A * sinT;

    const kA = k * A;
    const QkA = Q * kA;

    dPdx_x -= QkA * dx * dx * sinT;
    dPdx_y += kA * dx * cosT;
    dPdx_z -= QkA * dx * dz * sinT;

    dPdz_x -= QkA * dx * dz * sinT;
    dPdz_y += kA * dz * cosT;
    dPdz_z -= QkA * dz * dz * sinT;

    velX += Q * A * omega * dx * sinT;
    velZ += Q * A * omega * dz * sinT;
    velY -= A * omega * cosT;
  }

  // Upward-pointing surface normal N = normalize(dP/dz x dP/dx)
  const rawNx = dPdz_y * dPdx_z - dPdz_z * dPdx_y;
  const rawNy = dPdz_z * dPdx_x - dPdz_x * dPdx_z;
  const rawNz = dPdz_x * dPdx_y - dPdz_y * dPdx_x;
  const nLen = Math.hypot(rawNx, rawNy, rawNz) || 1;

  const normal = {
    x: rawNx / nLen,
    y: rawNy / nLen,
    z: rawNz / nLen,
  };

  const tLen = Math.hypot(dPdx_x, dPdx_y, dPdx_z) || 1;
  const tangent = { x: dPdx_x / tLen, y: dPdx_y / tLen, z: dPdx_z / tLen };
  const bLen = Math.hypot(dPdz_x, dPdz_y, dPdz_z) || 1;
  const bitangent = { x: dPdz_x / bLen, y: dPdz_y / bLen, z: dPdz_z / bLen };

  // Horizontal Jacobian determinant J = dPx/dx * dPz/dz - dPx/dz * dPz/dx
  const jacobian = dPdx_x * dPdz_z - dPdz_x * dPdx_z;
  const crestFoam = jacobian < 0.35 ? Math.min(1, (0.35 - jacobian) / 0.35) : 0;

  return {
    position: { x: x + dispX, y: dispY, z: z + dispZ },
    displacement: { x: dispX, y: dispY, z: dispZ },
    normal,
    normalNorm: Math.hypot(normal.x, normal.y, normal.z),
    tangent,
    bitangent,
    orbitalVelocity: { x: velX, y: velY, z: velZ },
    jacobian,
    crestFoam,
  };
}

/**
 * Snell's Law 3D Vector Refraction & Reflection Evaluator.
 * `incident` points toward the interface (so cos(theta_i) = -dot(I, N) >= 0).
 */
export function computeSnellRefraction(rawIncident, rawNormal, n1 = 1.000293, n2 = 1.333) {
  if (!(n1 > 0) || !(n2 > 0)) {
    throw new RangeError('Refractive indices n1 and n2 must be strictly positive');
  }
  const iLen = Math.hypot(rawIncident.x, rawIncident.y, rawIncident.z);
  const nLen = Math.hypot(rawNormal.x, rawNormal.y, rawNormal.z);
  if (iLen < 1e-15 || nLen < 1e-15) {
    throw new RangeError('Incident and normal vectors must be non-zero');
  }

  const I = { x: rawIncident.x / iLen, y: rawIncident.y / iLen, z: rawIncident.z / iLen };
  let N = { x: rawNormal.x / nLen, y: rawNormal.y / nLen, z: rawNormal.z / nLen };

  let cosThetaI = -(I.x * N.x + I.y * N.y + I.z * N.z);
  if (cosThetaI < 0) {
    // Flip normal to face incoming ray hemisphere
    N = { x: -N.x, y: -N.y, z: -N.z };
    cosThetaI = -cosThetaI;
  }
  cosThetaI = Math.min(1, cosThetaI);
  const thetaIncidentRad = Math.acos(cosThetaI);

  // Specular reflection vector R = I + 2 * cos(theta_i) * N
  const reflected = {
    x: I.x + 2 * cosThetaI * N.x,
    y: I.y + 2 * cosThetaI * N.y,
    z: I.z + 2 * cosThetaI * N.z,
  };
  const rLen = Math.hypot(reflected.x, reflected.y, reflected.z) || 1;
  const reflectedUnit = { x: reflected.x / rLen, y: reflected.y / rLen, z: reflected.z / rLen };

  const eta = n1 / n2;
  const sin2ThetaI = Math.max(0, 1 - cosThetaI * cosThetaI);
  const k = 1 - eta * eta * sin2ThetaI;

  if (k < 0) {
    return {
      totalInternalReflection: true,
      eta,
      thetaIncidentRad,
      thetaTransmittedRad: null,
      reflectedVector: reflectedUnit,
      refractedVector: null,
      snellResidual: 0,
    };
  }

  const cosThetaT = Math.sqrt(k);
  const scaleN = eta * cosThetaI - cosThetaT;
  const tx = eta * I.x + scaleN * N.x;
  const ty = eta * I.y + scaleN * N.y;
  const tz = eta * I.z + scaleN * N.z;
  const tLen = Math.hypot(tx, ty, tz) || 1;
  const refractedUnit = { x: tx / tLen, y: ty / tLen, z: tz / tLen };

  const cosTrans = Math.min(1, Math.max(-1, -(refractedUnit.x * N.x + refractedUnit.y * N.y + refractedUnit.z * N.z)));
  const thetaTransmittedRad = Math.acos(cosTrans);
  const snellResidual = Math.abs(n1 * Math.sin(thetaIncidentRad) - n2 * Math.sin(thetaTransmittedRad));

  return {
    totalInternalReflection: false,
    eta,
    thetaIncidentRad,
    thetaTransmittedRad,
    reflectedVector: reflectedUnit,
    refractedVector: refractedUnit,
    snellResidual,
  };
}

/**
 * Exact Unpolarized Dielectric Fresnel Reflectance R(theta_i, n1, n2), Transmittance T = 1 - R,
 * and Extended Schlick Approximation. Guarantees |R + T - 1| < 1e-12 across [0, pi/2] including TIR.
 */
export function computeFresnelOptics(thetaIncidentRad, n1 = 1.000293, n2 = 1.333) {
  if (!(n1 > 0) || !(n2 > 0)) {
    throw new RangeError('Refractive indices n1 and n2 must be > 0');
  }
  const thetaI = Math.max(0, Math.min(0.5 * Math.PI, Math.abs(Number(thetaIncidentRad))));
  const cosI = Math.cos(thetaI);
  const sinI = Math.sin(thetaI);
  const sinT = (n1 / n2) * sinI;

  const r0Sqrt = (n1 - n2) / (n1 + n2);
  const R0 = r0Sqrt * r0Sqrt;
  const brewsterAngleRad = Math.atan2(n2, n1);
  const criticalAngleRad = n1 > n2 ? Math.asin(n2 / n1) : null;

  if (sinT >= 1.0 || cosI <= 1e-15) {
    // Grazing incidence or Total Internal Reflection
    return {
      thetaIncidentRad: thetaI,
      thetaTransmittedRad: null,
      n1,
      n2,
      R0,
      Rs: 1.0,
      Rp: 1.0,
      Ts: 0.0,
      Tp: 0.0,
      R: 1.0,
      T: 0.0,
      R_schlick: 1.0,
      T_schlick: 0.0,
      totalInternalReflection: sinT >= 1.0,
      brewsterAngleRad,
      criticalAngleRad,
      conservationSum: 1.0,
      conservationError: 0.0,
    };
  }

  const cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
  const thetaT = Math.acos(cosT);

  // Exact s-polarized (TE) and p-polarized (TM) Fresnel power reflectance
  const rsDenom = n1 * cosI + n2 * cosT;
  const rpDenom = n1 * cosT + n2 * cosI;
  const rs = (n1 * cosI - n2 * cosT) / rsDenom;
  const rp = (n1 * cosT - n2 * cosI) / rpDenom;

  const Rs = rs * rs;
  const Rp = rp * rp;

  // Exact power transmittances from Fresnel amplitude transmission coefficients ts, tp
  const ts = (2 * n1 * cosI) / rsDenom;
  const tp = (2 * n1 * cosI) / rpDenom;
  const impedanceFactor = (n2 * cosT) / (n1 * cosI);
  const Ts = impedanceFactor * ts * ts;
  const Tp = impedanceFactor * tp * tp;

  const R = 0.5 * (Rs + Rp);
  const T = 0.5 * (Ts + Tp);

  // Extended Schlick approximation (uses cosT when n1 > n2 to match TIR onset)
  const cosSchlick = n1 > n2 ? cosT : cosI;
  const oneMinusCos = 1.0 - cosSchlick;
  const pow5 = oneMinusCos * oneMinusCos * oneMinusCos * oneMinusCos * oneMinusCos;
  const R_schlick = Math.min(1, Math.max(0, R0 + (1.0 - R0) * pow5));
  const T_schlick = 1.0 - R_schlick;

  const conservationSum = R + T;
  const conservationError = Math.abs(conservationSum - 1.0);

  return {
    thetaIncidentRad: thetaI,
    thetaTransmittedRad: thetaT,
    n1,
    n2,
    R0,
    Rs,
    Rp,
    Ts,
    Tp,
    R,
    T,
    R_schlick,
    T_schlick,
    totalInternalReflection: false,
    brewsterAngleRad,
    criticalAngleRad,
    conservationSum,
    conservationError,
  };
}

export const SACW_V2_VERTEX_SHADER_GLSL = `#version 300 es
// SACW-v2 Production Multi-Directional Gerstner Water Vertex Shader
// A PROVADIA Production.
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec2 aUv;

uniform mat4 uViewProjection;
uniform mat4 uModel;
uniform float uTimeSec;
// Each wave: xy = normalized direction, z = amplitude (m), w = wavelength (m)
uniform vec4 uWaves[4];
uniform vec4 uSteepness;

out vec3 vWorldPos;
out vec3 vWorldNormal;
out vec2 vUv;
out float vJacobian;

const float PI = 3.141592653589793;
const float GRAVITY = 9.80665;

void main() {
  vec3 worldBase = (uModel * vec4(aPosition, 1.0)).xyz;
  vec3 displaced = worldBase;
  vec3 dPdx = vec3(1.0, 0.0, 0.0);
  vec3 dPdz = vec3(0.0, 0.0, 1.0);

  for (int i = 0; i < 4; i++) {
    vec2 D = normalize(uWaves[i].xy);
    float A = uWaves[i].z;
    float L = max(0.1, uWaves[i].w);
    float k = 2.0 * PI / L;
    float omega = sqrt(GRAVITY * k);
    float Q = clamp(uSteepness[i], 0.0, 0.95 / max(1e-4, k * A * 4.0));

    float phase = k * dot(D, worldBase.xz) - omega * uTimeSec;
    float c = cos(phase);
    float s = sin(phase);

    displaced.x += Q * A * D.x * c;
    displaced.z += Q * A * D.y * c;
    displaced.y += A * s;

    dPdx += vec3(-Q * k * A * D.x * D.x * s, k * A * D.x * c, -Q * k * A * D.x * D.y * s);
    dPdz += vec3(-Q * k * A * D.x * D.y * s, k * A * D.y * c, -Q * k * A * D.y * D.y * s);
  }

  vWorldPos = displaced;
  vWorldNormal = normalize(cross(dPdz, dPdx));
  vJacobian = dPdx.x * dPdz.z - dPdz.x * dPdx.z;
  vUv = aUv;
  gl_Position = uViewProjection * vec4(displaced, 1.0);
}
`;

export const SACW_V2_FRAGMENT_SHADER_GLSL = `#version 300 es
// SACW-v2 Production Dielectric Snell-Fresnel & Beer-Lambert Caustic Fragment Shader
// A PROVADIA Production.
precision highp float;

in vec3 vWorldPos;
in vec3 vWorldNormal;
in vec2 vUv;
in float vJacobian;

uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform float uIorAir;
uniform float uIorWater;
uniform float uWaterDepth;

out vec4 fragColor;

const vec3 OBSIDIAN_ABYSS = vec3(0.0196078, 0.0196078, 0.0196078); // #050505
const vec3 GOLD_24K = vec3(0.8313725, 0.6862745, 0.2156863);       // #D4AF37

float exactDielectricFresnel(float cosI, float n1, float n2) {
  float sinI2 = max(0.0, 1.0 - cosI * cosI);
  float sinT2 = (n1 * n1) / (n2 * n2) * sinI2;
  if (sinT2 >= 1.0) return 1.0;
  float cosT = sqrt(1.0 - sinT2);
  float rs = (n1 * cosI - n2 * cosT) / (n1 * cosI + n2 * cosT);
  float rp = (n1 * cosT - n2 * cosI) / (n1 * cosT + n2 * cosI);
  return 0.5 * (rs * rs + rp * rp);
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 I = -V;
  float cosI = clamp(dot(N, V), 0.0, 1.0);

  float R = exactDielectricFresnel(cosI, uIorAir, uIorWater);
  float T = 1.0 - R;

  vec3 refractedRay = refract(I, N, uIorAir / uIorWater);
  float opticalPath = uWaterDepth / max(0.15, abs(refractedRay.y));
  vec3 absorptionSigma = vec3(0.42, 0.18, 0.11);
  vec3 transmittedRadiance = OBSIDIAN_ABYSS + GOLD_24K * 0.12 * exp(-absorptionSigma * opticalPath);

  vec3 L = normalize(uSunDir);
  vec3 H = normalize(L + V);
  float ndoth = max(0.0, dot(N, H));
  float sunGlint = pow(ndoth, 256.0) * 2.4;
  vec3 reflectedRadiance = mix(OBSIDIAN_ABYSS, GOLD_24K, pow(1.0 - cosI, 3.0) * 0.55) + GOLD_24K * sunGlint;

  float foam = clamp((0.32 - vJacobian) / 0.32, 0.0, 1.0);
  vec3 surfaceColor = R * reflectedRadiance + T * transmittedRadiance + foam * GOLD_24K * 0.25;
  fragColor = vec4(surfaceColor, 1.0);
}
`;

// ============================================================================
// SECTION 3 — G-A1-06 Involute Gear Tooth Profile & Multi-Stage Kinematics
// ============================================================================

export function involuteFunction(angleRad) {
  return Math.tan(angleRad) - angleRad;
}

/**
 * Invert inv(alpha_w) = tan(alpha_w) - alpha_w = targetInv via Newton-Raphson.
 */
export function inverseInvoluteFunction(targetInv) {
  if (targetInv <= 0) return 0;
  let alpha = Math.min(1.3, Math.pow(3 * targetInv, 1 / 3));
  for (let iter = 0; iter < 32; iter++) {
    const t = Math.tan(alpha);
    const f = t - alpha - targetInv;
    if (Math.abs(f) < 1e-14) break;
    // d/dalpha (tan(alpha) - alpha) = tan^2(alpha)
    alpha -= f / Math.max(1e-12, t * t);
  }
  return alpha;
}

/**
 * True Parametric Involute of a Circle:
 *   x(t) = r_b * (cos(t) + t * sin(t))
 *   y(t) = r_b * (sin(t) - t * cos(t))
 * where r_b = r_p * cos(alpha) is the base circle radius and t >= 0 is the roll angle in radians.
 */
export function evaluateInvoluteCirclePoint(baseRadius, rollAngleT) {
  if (!(baseRadius > 0)) {
    throw new RangeError(`baseRadius must be > 0, got ${baseRadius}`);
  }
  const t = Number(rollAngleT);
  const c = Math.cos(t);
  const s = Math.sin(t);
  const x = baseRadius * (c + t * s);
  const y = baseRadius * (s - t * c);
  const radius = Math.hypot(x, y);
  const pressureAngleAtR = Math.atan(t);
  return {
    t,
    x,
    y,
    radius,
    polarAngleRad: t - pressureAngleAtR,
    pressureAngleRad: pressureAngleAtR,
  };
}

/**
 * Sample a full closed 2D gear wheel profile with Z symmetrical involute teeth.
 */
export function sampleInvoluteGearWheelContour({
  teeth = 24,
  moduleMm = 2.0,
  pressureAngleDeg = 20.0,
  profileShift = 0.0,
  flankSamples = 10,
} = {}) {
  const alpha = (pressureAngleDeg * Math.PI) / 180;
  const rp = 0.5 * moduleMm * teeth;
  const rb = rp * Math.cos(alpha);
  const ra = rp + moduleMm * (1.0 + profileShift);
  const rf = Math.max(0.2 * moduleMm, rp - moduleMm * (1.25 - profileShift));

  const tMax = ra > rb ? Math.sqrt(ra * ra - rb * rb) / rb : 0;
  // Half tooth angular thickness on base circle:
  // s_p = pi*m/2 + 2*x*m*tan(alpha) => half-angle on pitch circle = s_p / (2 * r_p)
  // On base circle: psi_b = s_p / (2 * r_p) + inv(alpha)
  const sp = 0.5 * Math.PI * moduleMm + 2 * profileShift * moduleMm * Math.tan(alpha);
  const psiBase = sp / (2 * rp) + involuteFunction(alpha);

  const flankBase = [];
  for (let i = 0; i <= flankSamples; i++) {
    const t = (i / flankSamples) * tMax;
    flankBase.push(evaluateInvoluteCirclePoint(rb, t));
  }

  const contour = [];
  for (let z = 0; z < teeth; z++) {
    const toothCenterAngle = (z * TWO_PI) / teeth;

    // Root point before right flank
    const rootHalfSpan = Math.PI / teeth - psiBase;
    const rootAngleStart = toothCenterAngle - psiBase - 0.5 * Math.max(0, rootHalfSpan);
    contour.push({
      x: rf * Math.cos(rootAngleStart),
      y: rf * Math.sin(rootAngleStart),
      region: 'root',
    });

    // Right involute flank (root -> tip)
    for (let i = 0; i <= flankSamples; i++) {
      const pt = flankBase[i];
      // Base involute starts at angle 0 and curls clockwise (y < 0 for small t? Wait: sin(t)-t*cos(t) > 0?
      // Let's check: sin(t) - t*cos(t) = (t - t^3/6) - t*(1 - t^2/2) = +t^3/3 > 0! So polarAngle = t - atan(t) > 0!)
      const angle = toothCenterAngle - psiBase + pt.polarAngleRad;
      contour.push({
        x: pt.radius * Math.cos(angle),
        y: pt.radius * Math.sin(angle),
        region: 'right_involute_flank',
      });
    }

    // Left involute flank mirrored across toothCenterAngle (tip -> root)
    for (let i = flankSamples; i >= 0; i--) {
      const pt = flankBase[i];
      const angle = toothCenterAngle + psiBase - pt.polarAngleRad;
      contour.push({
        x: pt.radius * Math.cos(angle),
        y: pt.radius * Math.sin(angle),
        region: 'left_involute_flank',
      });
    }
  }

  return {
    teeth,
    moduleMm,
    pitchRadius: rp,
    baseRadius: rb,
    addendumRadius: ra,
    dedendumRadius: rf,
    maxRollAngleRad: tMax,
    baseHalfToothAngleRad: psiBase,
    flankReferencePoints: flankBase,
    contour,
  };
}

/**
 * Design & Verify an Involute Meshing Gear Pair (ISO 21771):
 * Solves base circles r_b = r_p cos(alpha), operating pressure angle alpha_w,
 * center distance a_w, path of contact g_alpha, and transverse contact ratio epsilon_alpha > 1.2.
 */
export function designInvoluteGearPair({
  z1 = 24,
  z2 = 48,
  moduleMm = 2.0,
  pressureAngleDeg = 20.0,
  x1 = 0.0,
  x2 = 0.0,
  addendumCoeff = 1.0,
  dedendumCoeff = 1.25,
} = {}) {
  if (!Number.isInteger(z1) || !Number.isInteger(z2) || z1 < 6 || z2 < 6) {
    throw new RangeError(`Tooth counts z1 (${z1}) and z2 (${z2}) must be integers >= 6`);
  }
  if (!(moduleMm > 0)) {
    throw new RangeError(`Gear module must be > 0, got ${moduleMm}`);
  }

  const alpha = (pressureAngleDeg * Math.PI) / 180;
  const rp1 = 0.5 * moduleMm * z1;
  const rp2 = 0.5 * moduleMm * z2;
  const rb1 = rp1 * Math.cos(alpha);
  const rb2 = rp2 * Math.cos(alpha);

  const standardCenterDistance = rp1 + rp2;

  // Operating pressure angle alpha_w with profile shift x1 + x2
  const invAlpha = involuteFunction(alpha);
  const invAlphaW = invAlpha + (2 * (x1 + x2) * Math.tan(alpha)) / (z1 + z2);
  const operatingPressureAngleRad = Math.abs(x1 + x2) < 1e-12
    ? alpha
    : inverseInvoluteFunction(invAlphaW);

  const centerDistance = standardCenterDistance * (Math.cos(alpha) / Math.cos(operatingPressureAngleRad));

  // Addendum modification for constant clearance when center distance shifts
  const y = (centerDistance - standardCenterDistance) / moduleMm;
  const k = y - (x1 + x2);
  const ra1 = rp1 + moduleMm * (addendumCoeff + x1 + k);
  const ra2 = rp2 + moduleMm * (addendumCoeff + x2 + k);
  const rf1 = rp1 - moduleMm * (dedendumCoeff - x1);
  const rf2 = rp2 - moduleMm * (dedendumCoeff - x2);

  // Length of path of contact g_alpha and base pitch p_b
  const approachTerm1 = Math.sqrt(Math.max(0, ra1 * ra1 - rb1 * rb1));
  const recessTerm2 = Math.sqrt(Math.max(0, ra2 * ra2 - rb2 * rb2));
  const lineOfActionTangentLen = centerDistance * Math.sin(operatingPressureAngleRad);

  const pathOfContactLength = approachTerm1 + recessTerm2 - lineOfActionTangentLen;
  const basePitch = Math.PI * moduleMm * Math.cos(alpha);
  const transverseContactRatio = pathOfContactLength / basePitch;

  // Interference check: addendum circle must not exceed interference point on base-circle tangent
  const interferenceFree =
    ra1 * ra1 <= rb1 * rb1 + lineOfActionTangentLen * lineOfActionTangentLen + 1e-9 &&
    ra2 * ra2 <= rb2 * rb2 + lineOfActionTangentLen * lineOfActionTangentLen + 1e-9;

  const gear1Profile = sampleInvoluteGearWheelContour({
    teeth: z1,
    moduleMm,
    pressureAngleDeg,
    profileShift: x1,
    flankSamples: 12,
  });

  return {
    z1,
    z2,
    moduleMm,
    pressureAngleDeg,
    pressureAngleRad: alpha,
    operatingPressureAngleRad,
    pitchRadius1: rp1,
    pitchRadius2: rp2,
    baseRadius1: rb1,
    baseRadius2: rb2,
    addendumRadius1: ra1,
    addendumRadius2: ra2,
    dedendumRadius1: rf1,
    dedendumRadius2: rf2,
    standardCenterDistance,
    centerDistance,
    basePitch,
    pathOfContactLength,
    transverseContactRatio,
    contactRatioValid: transverseContactRatio > 1.2,
    interferenceFree,
    gearRatio: z2 / z1,
    speedRatio: z1 / z2,
    pinionProfile: gear1Profile,
  };
}

function gcdBigInt(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const r = x % y;
    x = y;
    y = r;
  }
  return x === 0n ? 1n : x;
}

/**
 * Multi-Stage Gear-Train Angular Velocity, Exact Rational Speed Ratio & Torque Propagation Solver.
 * Each stage: { zDriver, zDriven, moduleMm=2.0, pressureAngleDeg=20, idlerCount=0, internalMesh=false, efficiency=1.0 }
 */
export function propagateGearTrainKinematics(
  stages = [],
  inputOmegaRadSec = 120.0,
  inputTorqueNm = 15.0
) {
  if (!Array.isArray(stages) || stages.length === 0) {
    throw new RangeError('propagateGearTrainKinematics requires at least 1 gear stage');
  }

  let currentOmega = Number(inputOmegaRadSec);
  let currentTorque = Number(inputTorqueNm);
  let exactNum = 1n; // speed ratio numerator prod(zDriver)
  let exactDen = 1n; // speed ratio denominator prod(zDriven)
  let totalSign = 1;

  const stageReports = [];
  let allContactRatiosValid = true;

  for (let i = 0; i < stages.length; i++) {
    const s = stages[i];
    const zDriver = Number(s.zDriver ?? s.z1);
    const zDriven = Number(s.zDriven ?? s.z2);
    const idlerCount = Number.isInteger(s.idlerCount) && s.idlerCount >= 0 ? s.idlerCount : 0;
    const internalMesh = Boolean(s.internalMesh);
    const efficiency = s.efficiency !== undefined ? Number(s.efficiency) : 1.0;

    if (!Number.isInteger(zDriver) || !Number.isInteger(zDriven) || zDriver < 6 || zDriven < 6) {
      throw new RangeError(`Stage ${i}: zDriver and zDriven must be integers >= 6`);
    }
    if (!(efficiency > 0 && efficiency <= 1.0)) {
      throw new RangeError(`Stage ${i}: mechanical efficiency must be in (0, 1]`);
    }

    const pairGeometry = designInvoluteGearPair({
      z1: zDriver,
      z2: zDriven,
      moduleMm: s.moduleMm ?? 2.0,
      pressureAngleDeg: s.pressureAngleDeg ?? 20.0,
      x1: s.x1 ?? 0,
      x2: s.x2 ?? 0,
    });
    if (!pairGeometry.contactRatioValid) {
      allContactRatiosValid = false;
    }

    // External pair reverses rotation (-1); each external idler adds another reversal (-1)^(1 + idlerCount).
    // Internal ring mesh preserves direction (+1).
    const meshSign = internalMesh ? 1 : (1 + idlerCount) % 2 === 1 ? -1 : 1;
    totalSign *= meshSign;

    exactNum *= BigInt(zDriver);
    exactDen *= BigInt(zDriven);
    const g = gcdBigInt(exactNum, exactDen);
    exactNum /= g;
    exactDen /= g;

    const omegaOut = meshSign * currentOmega * (zDriver / zDriven);
    const torqueOut = meshSign * currentTorque * (zDriven / zDriver) * efficiency;

    stageReports.push({
      stageIndex: i,
      zDriver,
      zDriven,
      idlerCount,
      internalMesh,
      efficiency,
      directionSign: meshSign,
      centerDistanceMm: pairGeometry.centerDistance,
      transverseContactRatio: pairGeometry.transverseContactRatio,
      contactRatioValid: pairGeometry.contactRatioValid,
      omegaInRadSec: currentOmega,
      omegaOutRadSec: omegaOut,
      rpmOut: (omegaOut * 60) / TWO_PI,
      torqueInNm: currentTorque,
      torqueOutNm: torqueOut,
      powerInWatts: currentOmega * currentTorque,
      powerOutWatts: omegaOut * torqueOut,
    });

    currentOmega = omegaOut;
    currentTorque = torqueOut;
  }

  const exactSpeedRatioMagnitude = Number(exactNum) / Number(exactDen);
  const signedExactSpeedRatio = totalSign * exactSpeedRatioMagnitude;
  const totalGearReductionRatio = (totalSign * Number(exactDen)) / Number(exactNum);

  const inputPowerWatts = Number(inputOmegaRadSec) * Number(inputTorqueNm);
  const cumulativeEfficiency = stages.reduce((acc, s) => acc * (s.efficiency !== undefined ? Number(s.efficiency) : 1.0), 1.0);
  const outputPowerWatts = currentOmega * currentTorque;
  const powerConservationError = Math.abs(outputPowerWatts - inputPowerWatts * cumulativeEfficiency);

  return {
    stageCount: stages.length,
    inputOmegaRadSec: Number(inputOmegaRadSec),
    outputOmegaRadSec: currentOmega,
    inputRpm: (Number(inputOmegaRadSec) * 60) / TWO_PI,
    outputRpm: (currentOmega * 60) / TWO_PI,
    inputTorqueNm: Number(inputTorqueNm),
    outputTorqueNm: currentTorque,
    directionSign: totalSign,
    exactSpeedRatioFraction: `${totalSign < 0 ? '-' : ''}${exactNum.toString()}/${exactDen.toString()}`,
    exactSpeedRatio: signedExactSpeedRatio,
    totalGearRatio: totalGearReductionRatio,
    cumulativeEfficiency,
    inputPowerWatts,
    outputPowerWatts,
    powerConservationError,
    allContactRatiosValid,
    stages: stageReports,
  };
}

export default {
  computeAreaWeightedVertexNormals,
  computeMeshSurfaceMetrics,
  generateGothicRibbedDome,
  evaluateCatenary,
  solveCatenaryParameter,
  generateCatenaryArchMesh,
  generateFlutedColumnMesh,
  generateGA1ArchitecturalMesh,
  DEFAULT_GERSTNER_SPECTRUM,
  evaluateGerstnerWaveSurface,
  computeSnellRefraction,
  computeFresnelOptics,
  SACW_V2_VERTEX_SHADER_GLSL,
  SACW_V2_FRAGMENT_SHADER_GLSL,
  involuteFunction,
  inverseInvoluteFunction,
  evaluateInvoluteCirclePoint,
  sampleInvoluteGearWheelContour,
  designInvoluteGearPair,
  propagateGearTrainKinematics,
};
