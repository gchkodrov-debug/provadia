// PROVADIA v72.0.0 — Lane 2 (Engine #51 / Software #143): Alphabet 2 — Clifford Geometric Algebra Cl(3,0) & CSG
// Full 8-component 3D Euclidean Geometric Algebra Cl(3,0) [1, e1, e2, e3, e12, e23, e31, e123]
// with exact Cayley table, wedge, inner, reversion, dual, norm, spinor rotors R*v*~R,
// plus 3D Constructive Solid Geometry (CSG) Signed Distance Fields & BSP Plane-Clipping Mesh Booleans.
// A PROVADIA Production.

export const BASIS_LABELS = Object.freeze([
  '1',
  'e1',
  'e2',
  'e3',
  'e12',
  'e23',
  'e31',
  'e123',
]);

export const BASIS_GRADES = Object.freeze([0, 1, 1, 1, 2, 2, 2, 3]);

// Explicit generator factorizations for each basis blade in [1, e1, e2, e3, e12, e23, e31, e123]
const BLADE_FACTORS = [
  [],
  [1],
  [2],
  [3],
  [1, 2],
  [2, 3],
  [3, 1],
  [1, 2, 3],
];

function multiplyFactorLists(factorsA, factorsB) {
  const seq = [...factorsA, ...factorsB];
  let sign = 1;
  // Bubble-sort orthogonal generators e1, e2, e3 using e_i * e_j = -e_j * e_i (i != j) and e_i^2 = +1
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < seq.length - 1; i++) {
      if (seq[i] === seq[i + 1]) {
        seq.splice(i, 2);
        changed = true;
        break;
      }
      if (seq[i] > seq[i + 1]) {
        const tmp = seq[i];
        seq[i] = seq[i + 1];
        seq[i + 1] = tmp;
        sign = -sign;
        changed = true;
      }
    }
  }
  const key = seq.join(',');
  switch (key) {
    case '':
      return { index: 0, sign };
    case '1':
      return { index: 1, sign };
    case '2':
      return { index: 2, sign };
    case '3':
      return { index: 3, sign };
    case '1,2':
      return { index: 4, sign };
    case '2,3':
      return { index: 5, sign };
    case '1,3':
      // Note: canonical index 6 is e31 = e3 * e1 = -e1 * e3!
      return { index: 6, sign: -sign };
    case '1,2,3':
      return { index: 7, sign };
    default:
      throw new Error(`Unexpected reduced blade '${key}'`);
  }
}

/**
 * Exact 8x8 Cayley multiplication table for Cl(3,0) in basis [1, e1, e2, e3, e12, e23, e31, e123].
 * CAYLEY_TABLE[i][j] = { index, sign, label }.
 */
export const CAYLEY_TABLE = Object.freeze(
  BLADE_FACTORS.map((fa) =>
    Object.freeze(
      BLADE_FACTORS.map((fb) => {
        const { index, sign } = multiplyFactorLists(fa, fb);
        return Object.freeze({
          index,
          sign,
          label: `${sign < 0 ? '-' : '+'}${BASIS_LABELS[index]}`,
        });
      }),
    ),
  ),
);

export class Multivector3D {
  constructor(components = [0, 0, 0, 0, 0, 0, 0, 0]) {
    if (components.length !== 8) {
      throw new RangeError('Cl(3,0) Multivector3D requires exactly 8 components');
    }
    this.c = Float64Array.from(components);
  }

  static scalar(s) {
    return new Multivector3D([s, 0, 0, 0, 0, 0, 0, 0]);
  }

  static vector(x, y, z) {
    return new Multivector3D([0, x, y, z, 0, 0, 0, 0]);
  }

  static bivector(b12, b23, b31) {
    return new Multivector3D([0, 0, 0, 0, b12, b23, b31, 0]);
  }

  static pseudoscalar(p = 1) {
    return new Multivector3D([0, 0, 0, 0, 0, 0, 0, p]);
  }

  static basis(idx) {
    const arr = [0, 0, 0, 0, 0, 0, 0, 0];
    arr[idx] = 1;
    return new Multivector3D(arr);
  }

  toArray() {
    return Array.from(this.c);
  }

  toVector3() {
    return [this.c[1], this.c[2], this.c[3]];
  }

  add(other) {
    const B = asMV(other);
    const out = new Float64Array(8);
    for (let i = 0; i < 8; i++) out[i] = this.c[i] + B.c[i];
    return new Multivector3D(out);
  }

  sub(other) {
    const B = asMV(other);
    const out = new Float64Array(8);
    for (let i = 0; i < 8; i++) out[i] = this.c[i] - B.c[i];
    return new Multivector3D(out);
  }

  scale(s) {
    const out = new Float64Array(8);
    for (let i = 0; i < 8; i++) out[i] = this.c[i] * s;
    return new Multivector3D(out);
  }

  grade(k) {
    const out = new Float64Array(8);
    for (let i = 0; i < 8; i++) {
      if (BASIS_GRADES[i] === k) out[i] = this.c[i];
    }
    return new Multivector3D(out);
  }
}

function asMV(x) {
  if (x instanceof Multivector3D) return x;
  if (Array.isArray(x) || x instanceof Float64Array) return new Multivector3D(x);
  throw new TypeError('Expected Multivector3D or 8-element array');
}

/**
 * Exact Cl(3,0) Geometric Product `gp(A, B)`.
 */
export function gp(a, b) {
  const A = asMV(a);
  const B = asMV(b);
  const out = new Float64Array(8);
  for (let i = 0; i < 8; i++) {
    const ai = A.c[i];
    if (ai === 0) continue;
    const row = CAYLEY_TABLE[i];
    for (let j = 0; j < 8; j++) {
      const bj = B.c[j];
      if (bj === 0) continue;
      const cell = row[j];
      out[cell.index] += cell.sign * ai * bj;
    }
  }
  return new Multivector3D(out);
}

/**
 * Exact Outer Wedge Product `wedge(A, B)`: sum_{r,s} < <A>_r <B>_s >_{r+s}.
 */
export function wedge(a, b) {
  const A = asMV(a);
  const B = asMV(b);
  const out = new Float64Array(8);
  for (let i = 0; i < 8; i++) {
    const ai = A.c[i];
    if (ai === 0) continue;
    const gi = BASIS_GRADES[i];
    const row = CAYLEY_TABLE[i];
    for (let j = 0; j < 8; j++) {
      const bj = B.c[j];
      if (bj === 0) continue;
      const gj = BASIS_GRADES[j];
      const cell = row[j];
      if (BASIS_GRADES[cell.index] === gi + gj) {
        out[cell.index] += cell.sign * ai * bj;
      }
    }
  }
  return new Multivector3D(out);
}

/**
 * Hestenes Inner Dot Product `inner(A, B)`:
 * For non-scalar grades r > 0, s > 0, projects < <A>_r <B>_s >_{|r - s|}.
 */
export function inner(a, b) {
  const A = asMV(a);
  const B = asMV(b);
  const out = new Float64Array(8);
  for (let i = 1; i < 8; i++) {
    const ai = A.c[i];
    if (ai === 0) continue;
    const gi = BASIS_GRADES[i];
    const row = CAYLEY_TABLE[i];
    for (let j = 1; j < 8; j++) {
      const bj = B.c[j];
      if (bj === 0) continue;
      const gj = BASIS_GRADES[j];
      const cell = row[j];
      if (BASIS_GRADES[cell.index] === Math.abs(gi - gj)) {
        out[cell.index] += cell.sign * ai * bj;
      }
    }
  }
  return new Multivector3D(out);
}

/**
 * Left contraction `A _| B`: sum_{r,s: s >= r} < <A>_r <B>_s >_{s - r}.
 */
export function leftContraction(a, b) {
  const A = asMV(a);
  const B = asMV(b);
  const out = new Float64Array(8);
  for (let i = 0; i < 8; i++) {
    const ai = A.c[i];
    if (ai === 0) continue;
    const gi = BASIS_GRADES[i];
    const row = CAYLEY_TABLE[i];
    for (let j = 0; j < 8; j++) {
      const bj = B.c[j];
      if (bj === 0) continue;
      const gj = BASIS_GRADES[j];
      if (gj < gi) continue;
      const cell = row[j];
      if (BASIS_GRADES[cell.index] === gj - gi) {
        out[cell.index] += cell.sign * ai * bj;
      }
    }
  }
  return new Multivector3D(out);
}

/**
 * Reversion `~A`: reverses generator order, flipping signs of grades 2 and 3.
 */
export function reverse(a) {
  const A = asMV(a);
  return new Multivector3D([
    A.c[0],
    A.c[1],
    A.c[2],
    A.c[3],
    -A.c[4],
    -A.c[5],
    -A.c[6],
    -A.c[7],
  ]);
}

/**
 * Dual `A* = A * I^{-1} = -A * e123`.
 */
export function dual(a) {
  return gp(a, Multivector3D.pseudoscalar(-1));
}

/**
 * Squared Euclidean Cl(3,0) multivector norm `<A * ~A>_0`.
 */
export function normSq(a) {
  const A = asMV(a);
  return gp(A, reverse(A)).c[0];
}

/**
 * Multivector norm `sqrt(<A * ~A>_0)`.
 */
export function norm(a) {
  return Math.sqrt(Math.max(0, normSq(a)));
}

/**
 * Construct spinor rotor `R = cos(theta/2) - B_hat * sin(theta/2)` from a bivector `B` and angle `theta` (radians).
 */
export function createRotor(bivector, thetaRad) {
  const B = asMV(bivector).grade(2);
  const bNorm = norm(B);
  if (bNorm < 1e-15) {
    return Multivector3D.scalar(1);
  }
  const unitB = B.scale(1 / bNorm);
  const half = thetaRad * 0.5;
  return Multivector3D.scalar(Math.cos(half)).sub(unitB.scale(Math.sin(half)));
}

/**
 * Construct spinor rotor from a 3D rotation axis `[nx, ny, nz]` and right-handed angle `thetaRad`.
 * Note: rotation plane bivector is `B = n_hat * I = nx*e23 + ny*e31 + nz*e12`.
 */
export function createRotorFromAxisAngle(axisVec3, thetaRad) {
  const [nx, ny, nz] = axisVec3;
  const nVec = Multivector3D.vector(nx, ny, nz);
  const planeBivector = gp(nVec, Multivector3D.pseudoscalar(1));
  return createRotor(planeBivector, thetaRad);
}

/**
 * Spinor sandwich product `R * X * ~R`.
 */
export function sandwich(rotor, target) {
  const R = asMV(rotor);
  const X = asMV(target);
  return gp(gp(R, X), reverse(R));
}

export function rotateVector3(rotor, vec3) {
  const v = Multivector3D.vector(vec3[0], vec3[1], vec3[2]);
  return sandwich(rotor, v).toVector3();
}

// ============================================================================
// Part B.1 — Exact 3D Constructive Solid Geometry (CSG) Signed Distance Fields
// ============================================================================

function vec3Sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vec3Add(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function vec3Dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vec3Len(a) {
  return Math.hypot(a[0], a[1], a[2]);
}

function vec3Normalize(a) {
  const len = vec3Len(a);
  return len < 1e-15 ? [0, 0, 0] : [a[0] / len, a[1] / len, a[2] / len];
}

export function sdfSphere({ center = [0, 0, 0], radius = 1 } = {}) {
  return {
    type: 'sphere',
    sdf(p) {
      return vec3Len(vec3Sub(p, center)) - radius;
    },
  };
}

export function sdfBox({ center = [0, 0, 0], halfExtents = [1, 1, 1] } = {}) {
  return {
    type: 'box',
    sdf(p) {
      const qx = Math.abs(p[0] - center[0]) - halfExtents[0];
      const qy = Math.abs(p[1] - center[1]) - halfExtents[1];
      const qz = Math.abs(p[2] - center[2]) - halfExtents[2];
      const outLen = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
      const inDist = Math.min(Math.max(qx, qy, qz), 0);
      return outLen + inDist;
    },
  };
}

export function sdfCylinder({
  center = [0, 0, 0],
  radius = 1,
  halfHeight = 1,
  axis = 'y',
} = {}) {
  return {
    type: 'cylinder',
    sdf(p) {
      const rel = vec3Sub(p, center);
      let radial;
      let axial;
      if (axis === 'x') {
        radial = Math.hypot(rel[1], rel[2]) - radius;
        axial = Math.abs(rel[0]) - halfHeight;
      } else if (axis === 'z') {
        radial = Math.hypot(rel[0], rel[1]) - radius;
        axial = Math.abs(rel[2]) - halfHeight;
      } else {
        radial = Math.hypot(rel[0], rel[2]) - radius;
        axial = Math.abs(rel[1]) - halfHeight;
      }
      return (
        Math.min(Math.max(radial, axial), 0) +
        Math.hypot(Math.max(radial, 0), Math.max(axial, 0))
      );
    },
  };
}

export function sdfPlane({ normal = [0, 1, 0], offset = 0 } = {}) {
  const n = vec3Normalize(normal);
  return {
    type: 'plane',
    sdf(p) {
      return vec3Dot(n, p) - offset;
    },
  };
}

export function sdfTransform(shape, { rotor = null, translation = [0, 0, 0] } = {}) {
  const invRotor = rotor ? reverse(rotor) : null;
  return {
    type: 'transform',
    sdf(p) {
      let local = vec3Sub(p, translation);
      if (invRotor) {
        local = rotateVector3(invRotor, local);
      }
      return shape.sdf(local);
    },
  };
}

export function csgUnion(a, b) {
  return {
    type: 'union',
    sdf(p) {
      return Math.min(a.sdf(p), b.sdf(p));
    },
  };
}

export function csgIntersection(a, b) {
  return {
    type: 'intersection',
    sdf(p) {
      return Math.max(a.sdf(p), b.sdf(p));
    },
  };
}

export function csgDifference(a, b) {
  return {
    type: 'difference',
    sdf(p) {
      return Math.max(a.sdf(p), -b.sdf(p));
    },
  };
}

/**
 * Evaluate outward unit surface normal via symmetric 4-point tetrahedral SDF gradient.
 */
export function evaluateSdfNormal(shape, p, eps = 1e-6) {
  const k0 = [1, -1, -1];
  const k1 = [-1, -1, 1];
  const k2 = [-1, 1, -1];
  const k3 = [1, 1, 1];

  const d0 = shape.sdf([p[0] + eps * k0[0], p[1] + eps * k0[1], p[2] + eps * k0[2]]);
  const d1 = shape.sdf([p[0] + eps * k1[0], p[1] + eps * k1[1], p[2] + eps * k1[2]]);
  const d2 = shape.sdf([p[0] + eps * k2[0], p[1] + eps * k2[1], p[2] + eps * k2[2]]);
  const d3 = shape.sdf([p[0] + eps * k3[0], p[1] + eps * k3[1], p[2] + eps * k3[2]]);

  const gx = k0[0] * d0 + k1[0] * d1 + k2[0] * d2 + k3[0] * d3;
  const gy = k0[1] * d0 + k1[1] * d1 + k2[1] * d2 + k3[1] * d3;
  const gz = k0[2] * d0 + k1[2] * d1 + k2[2] * d2 + k3[2] * d3;
  return vec3Normalize([gx, gy, gz]);
}

/**
 * Estimate CSG SDF volume via deterministic voxel integration over `bounds = { min, max }`.
 */
export function estimateSdfVolume(
  shape,
  { min = [-2, -2, -2], max = [2, 2, 2], resolution = 32 } = {},
) {
  const dx = (max[0] - min[0]) / resolution;
  const dy = (max[1] - min[1]) / resolution;
  const dz = (max[2] - min[2]) / resolution;
  const dV = dx * dy * dz;
  let insideCount = 0;

  for (let ix = 0; ix < resolution; ix++) {
    const x = min[0] + (ix + 0.5) * dx;
    for (let iy = 0; iy < resolution; iy++) {
      const y = min[1] + (iy + 0.5) * dy;
      for (let iz = 0; iz < resolution; iz++) {
        const z = min[2] + (iz + 0.5) * dz;
        if (shape.sdf([x, y, z]) <= 0) {
          insideCount++;
        }
      }
    }
  }
  return insideCount * dV;
}

// ============================================================================
// Part B.2 — Exact 3D BSP Plane-Clipping Polygon / Triangle Mesh CSG Engine
// ============================================================================

const BSP_EPSILON = 1e-8;
const COPLANAR = 0;
const FRONT = 1;
const BACK = 2;
const SPANNING = 3;

/**
 * Compute plane normal via Clifford GA wedge product `-dual((b - a) ^ (c - a))`!
 */
function computePlaneFromVertices(a, b, c) {
  const u = Multivector3D.vector(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const v = Multivector3D.vector(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  // In Cl(3,0), -(u ^ v) * I = u x v (right-handed cross product!)
  const crossMV = dual(wedge(u, v));
  const normal = vec3Normalize(crossMV.toVector3());
  const w = vec3Dot(normal, a);
  return { normal, w };
}

function lerpVec3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export class Polygon3D {
  constructor(vertices, plane = null) {
    this.vertices = vertices.map((v) => [v[0], v[1], v[2]]);
    this.plane = plane || computePlaneFromVertices(this.vertices[0], this.vertices[1], this.vertices[2]);
  }

  clone() {
    return new Polygon3D(this.vertices, {
      normal: [...this.plane.normal],
      w: this.plane.w,
    });
  }

  flip() {
    this.vertices.reverse();
    this.plane = {
      normal: [-this.plane.normal[0], -this.plane.normal[1], -this.plane.normal[2]],
      w: -this.plane.w,
    };
    return this;
  }
}

function splitPolygonByPlane(plane, polygon, coplanarFront, coplanarBack, front, back) {
  let polygonType = 0;
  const types = [];
  for (let i = 0; i < polygon.vertices.length; i++) {
    const t = vec3Dot(plane.normal, polygon.vertices[i]) - plane.w;
    const vType = t < -BSP_EPSILON ? BACK : t > BSP_EPSILON ? FRONT : COPLANAR;
    polygonType |= vType;
    types.push(vType);
  }

  switch (polygonType) {
    case COPLANAR: {
      if (vec3Dot(plane.normal, polygon.plane.normal) > 0) {
        coplanarFront.push(polygon);
      } else {
        coplanarBack.push(polygon);
      }
      break;
    }
    case FRONT:
      front.push(polygon);
      break;
    case BACK:
      back.push(polygon);
      break;
    case SPANNING: {
      const f = [];
      const b = [];
      const verts = polygon.vertices;
      for (let i = 0; i < verts.length; i++) {
        const j = (i + 1) % verts.length;
        const ti = types[i];
        const tj = types[j];
        const vi = verts[i];
        const vj = verts[j];
        if (ti !== BACK) f.push(vi);
        if (ti !== FRONT) b.push(vi);
        if ((ti | tj) === SPANNING) {
          const denom = vec3Dot(plane.normal, vec3Sub(vj, vi));
          const t = (plane.w - vec3Dot(plane.normal, vi)) / denom;
          const vMid = lerpVec3(vi, vj, t);
          f.push(vMid);
          b.push(vMid);
        }
      }
      if (f.length >= 3) front.push(new Polygon3D(f, polygon.plane));
      if (b.length >= 3) back.push(new Polygon3D(b, polygon.plane));
      break;
    }
  }
}

class BSPNode {
  constructor(polygons = []) {
    this.plane = null;
    this.front = null;
    this.back = null;
    this.polygons = [];
    if (polygons.length > 0) this.build(polygons);
  }

  clone() {
    const node = new BSPNode();
    node.plane = this.plane ? { normal: [...this.plane.normal], w: this.plane.w } : null;
    node.front = this.front ? this.front.clone() : null;
    node.back = this.back ? this.back.clone() : null;
    node.polygons = this.polygons.map((p) => p.clone());
    return node;
  }

  invert() {
    for (const p of this.polygons) p.flip();
    if (this.plane) {
      this.plane = {
        normal: [-this.plane.normal[0], -this.plane.normal[1], -this.plane.normal[2]],
        w: -this.plane.w,
      };
    }
    if (this.front) this.front.invert();
    if (this.back) this.back.invert();
    const tmp = this.front;
    this.front = this.back;
    this.back = tmp;
  }

  clipPolygons(polygons) {
    if (!this.plane) return polygons.slice();
    let front = [];
    let back = [];
    for (const poly of polygons) {
      splitPolygonByPlane(this.plane, poly, front, back, front, back);
    }
    if (this.front) front = this.front.clipPolygons(front);
    if (this.back) back = this.back.clipPolygons(back);
    else back = [];
    return front.concat(back);
  }

  clipTo(bsp) {
    this.polygons = bsp.clipPolygons(this.polygons);
    if (this.front) this.front.clipTo(bsp);
    if (this.back) this.back.clipTo(bsp);
  }

  allPolygons() {
    let polys = this.polygons.slice();
    if (this.front) polys = polys.concat(this.front.allPolygons());
    if (this.back) polys = polys.concat(this.back.allPolygons());
    return polys;
  }

  build(polygons) {
    if (polygons.length === 0) return;
    if (!this.plane) {
      this.plane = {
        normal: [...polygons[0].plane.normal],
        w: polygons[0].plane.w,
      };
    }
    const front = [];
    const back = [];
    for (const poly of polygons) {
      splitPolygonByPlane(this.plane, poly, this.polygons, this.polygons, front, back);
    }
    if (front.length > 0) {
      if (!this.front) this.front = new BSPNode();
      this.front.build(front);
    }
    if (back.length > 0) {
      if (!this.back) this.back = new BSPNode();
      this.back.build(back);
    }
  }
}

export class CSGMesh {
  constructor(polygons = []) {
    this.polygons = polygons;
  }

  clone() {
    return new CSGMesh(this.polygons.map((p) => p.clone()));
  }

  toTriangles() {
    const tris = [];
    for (const poly of this.polygons) {
      const v0 = poly.vertices[0];
      for (let i = 1; i < poly.vertices.length - 1; i++) {
        tris.push({
          vertices: [v0, poly.vertices[i], poly.vertices[i + 1]],
          normal: poly.plane.normal,
        });
      }
    }
    return tris;
  }
}

export function meshUnion(meshA, meshB) {
  const a = new BSPNode(meshA.clone().polygons);
  const b = new BSPNode(meshB.clone().polygons);
  a.clipTo(b);
  b.clipTo(a);
  b.invert();
  b.clipTo(a);
  b.invert();
  a.build(b.allPolygons());
  return new CSGMesh(a.allPolygons());
}

export function meshDifference(meshA, meshB) {
  const a = new BSPNode(meshA.clone().polygons);
  const b = new BSPNode(meshB.clone().polygons);
  a.invert();
  a.clipTo(b);
  b.clipTo(a);
  b.invert();
  b.clipTo(a);
  b.invert();
  a.build(b.allPolygons());
  a.invert();
  return new CSGMesh(a.allPolygons());
}

export function meshIntersection(meshA, meshB) {
  const a = new BSPNode(meshA.clone().polygons);
  const b = new BSPNode(meshB.clone().polygons);
  a.invert();
  b.clipTo(a);
  b.invert();
  a.clipTo(b);
  b.clipTo(a);
  a.build(b.allPolygons());
  a.invert();
  return new CSGMesh(a.allPolygons());
}

/**
 * Exact closed-mesh signed volume via Clifford GA trivector determinant `1/6 * sum((v0 ^ v1 ^ v2) * (-e123))`.
 */
export function computeMeshVolume(mesh) {
  let vol6 = 0;
  for (const tri of mesh.toTriangles()) {
    const [a, b, c] = tri.vertices;
    const va = Multivector3D.vector(a[0], a[1], a[2]);
    const vb = Multivector3D.vector(b[0], b[1], b[2]);
    const vc = Multivector3D.vector(c[0], c[1], c[2]);
    const trivector = wedge(wedge(va, vb), vc);
    vol6 += trivector.c[7];
  }
  return Math.abs(vol6) / 6;
}

export function computeMeshSurfaceArea(mesh) {
  let area = 0;
  for (const tri of mesh.toTriangles()) {
    const [a, b, c] = tri.vertices;
    const u = Multivector3D.vector(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const v = Multivector3D.vector(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    area += 0.5 * norm(wedge(u, v));
  }
  return area;
}

export function meshBox({ center = [0, 0, 0], halfExtents = [1, 1, 1] } = {}) {
  const [cx, cy, cz] = center;
  const [hx, hy, hz] = halfExtents;
  const faces = [
    [[0, 4, 6, 2], [-1, 0, 0]],
    [[1, 3, 7, 5], [1, 0, 0]],
    [[0, 1, 5, 4], [0, -1, 0]],
    [[2, 6, 7, 3], [0, 1, 0]],
    [[0, 2, 3, 1], [0, 0, -1]],
    [[4, 5, 7, 6], [0, 0, 1]],
  ];
  const polys = faces.map(([indices]) => {
    const verts = indices.map((idx) => [
      cx + hx * (idx & 1 ? 1 : -1),
      cy + hy * (idx & 2 ? 1 : -1),
      cz + hz * (idx & 4 ? 1 : -1),
    ]);
    return new Polygon3D(verts);
  });
  return new CSGMesh(polys);
}

export function meshSphere({ center = [0, 0, 0], radius = 1, slices = 16, stacks = 12 } = {}) {
  const polys = [];
  const pt = (u, v) => {
    const theta = u * Math.PI * 2;
    const phi = v * Math.PI;
    const sinPhi = Math.sin(phi);
    return [
      center[0] + radius * Math.cos(theta) * sinPhi,
      center[1] + radius * Math.cos(phi),
      center[2] + radius * Math.sin(theta) * sinPhi,
    ];
  };
  for (let i = 0; i < slices; i++) {
    for (let j = 0; j < stacks; j++) {
      const verts = [];
      verts.push(pt(i / slices, j / stacks));
      if (j > 0) verts.push(pt((i + 1) / slices, j / stacks));
      if (j < stacks - 1) verts.push(pt((i + 1) / slices, (j + 1) / stacks));
      verts.push(pt(i / slices, (j + 1) / stacks));
      polys.push(new Polygon3D(verts));
    }
  }
  return new CSGMesh(polys);
}

export function meshCylinder({
  center = [0, 0, 0],
  radius = 1,
  halfHeight = 1,
  slices = 16,
} = {}) {
  const topCenter = vec3Add(center, [0, halfHeight, 0]);
  const botCenter = vec3Add(center, [0, -halfHeight, 0]);
  const ringPt = (y, sliceFrac) => {
    const ang = sliceFrac * Math.PI * 2;
    return [
      center[0] + radius * Math.cos(ang),
      y,
      center[2] + radius * Math.sin(ang),
    ];
  };
  const polys = [];
  for (let i = 0; i < slices; i++) {
    const t0 = i / slices;
    const t1 = (i + 1) / slices;
    // Bottom cap (outward normal -y)
    polys.push(new Polygon3D([botCenter, ringPt(botCenter[1], t0), ringPt(botCenter[1], t1)]));
    // Side quad
    polys.push(
      new Polygon3D([
        ringPt(botCenter[1], t1),
        ringPt(botCenter[1], t0),
        ringPt(topCenter[1], t0),
        ringPt(topCenter[1], t1),
      ]),
    );
    // Top cap (outward normal +y)
    polys.push(new Polygon3D([topCenter, ringPt(topCenter[1], t1), ringPt(topCenter[1], t0)]));
  }
  return new CSGMesh(polys);
}
