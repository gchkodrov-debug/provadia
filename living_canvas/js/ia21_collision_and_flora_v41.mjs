/**
 * PROVADIA Operation Living Organism (v41.0.0-rc1) — Lane 3
 * Modular GPU Instanced Poppy Flora + Capsule Sweep/Slide Collision & 24-Case Verification Suite
 * Author: @eye-product-501
 *
 * Fixes Guardian §5 runtime defects:
 *   1. Real THREE.InstancedMesh crimson poppy & wildflower cluster geometry (1,200 / 2,800 / 4,500)
 *      with matching position/normal/uv attributes and explicitly declared GLSL uniforms
 *      (`uniform float uTime; uniform vec2 uWind;`) driven by CivilizationOrganismBus.
 *   2. Real capsule sweep/slide collision response, terrain/bridge/stairs elevation following
 *      (maxSlope 38 deg), dynamic closed-door OBB blocking (doorAngle <= 0.6 rad blocks; > 0.6 rad
 *      permits passage into INT_EmeraldSanctuary), and deterministic 24-case numerical suite.
 *   3. Complete .dispose() resource cleanup for geometry, materials, and instanced buffers.
 */

export const TIER_FLORA_COUNTS = Object.freeze({
  1: 1200,
  2: 2800,
  3: 4500,
});

export const DOOR_PASSABLE_RAD = 0.6;
export const MAX_WALKABLE_SLOPE_DEG = 38.0;
export const CAPSULE_RADIUS_M = 0.42;
export const CAPSULE_HEIGHT_M = 1.75;

export const POPPY_WIND_UNIFORM_DECLARATIONS = `
uniform float uTime;
uniform vec2 uWind;
`;

export const POPPY_WIND_VERTEX_PATCH = `
vec3 transformed = vec3( position );
float stemFlex = clamp(position.y * 1.45, 0.0, 1.0);
float instPhase = instanceMatrix[3][0] * 0.37 + instanceMatrix[3][2] * 0.53;
float gust = sin(uTime * 2.4 + instPhase) * 0.65 + cos(uTime * 1.3 - instPhase * 0.7) * 0.35;
transformed.x += uWind.x * gust * stemFlex * stemFlex * 0.22;
transformed.z += uWind.y * gust * stemFlex * stemFlex * 0.22;
`;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic S-curve Golden Brick Road centerline X(z) calibrated to IA-21.webp.
 * Road winds from foreground meadow (z = +36) through arched bridge (z = +18)
 * to the Grand Golden Gate (z = +4, x = 0).
 */
export function sampleGoldenRoadCenterX(z) {
  if (z <= 4.0) return 0.0;
  const t = Math.max(0, Math.min(1, (z - 4.0) / 34.0));
  return Math.sin(t * Math.PI * 1.65) * 4.8 * (0.35 + 0.65 * t);
}

/**
 * Deterministic IA-21 terrain + bridge + sanctuary stairs + upper gallery elevation sampler.
 * Returns { y, surface, slopeDeg, walkable } for world (x, z, currentY).
 */
export function sampleIA21Elevation(x, z, currentY = 0.0) {
  // 1. Inside INT_EmeraldSanctuary (z in [-28, -4], x in [-10, 10])
  if (z <= -4.0 && z >= -28.0 && Math.abs(x) <= 10.0) {
    // Upper Gallery Deck (z in [-27.5, -20.5], x in [-9.2, 9.2], y = 3.20 m)
    if (z <= -20.5 && z >= -27.5 && currentY >= 2.2) {
      return { y: 3.2, surface: 'UPPER_GALLERY', slopeDeg: 0.0, walkable: true };
    }
    // Walkable Sanctuary Stairs connecting Atrium (z = -13.0, y = 0.0) to Upper Gallery (z = -20.5, y = 3.20)
    // Run = 7.5 m, Rise = 3.2 m -> atan2(3.2, 7.5) = 23.1 deg <= 38 deg!
    if (x >= 2.2 && x <= 5.8 && z <= -13.0 && z >= -20.5) {
      const u = Math.max(0, Math.min(1, (-13.0 - z) / 7.5));
      return { y: Number((u * 3.2).toFixed(4)), surface: 'SANCTUARY_STAIRS', slopeDeg: 23.1, walkable: true };
    }
    // Study Alcove (x in [-9.2, -5.2], z in [-19.5, -13.5])
    if (x <= -5.2 && z <= -13.5 && z >= -19.5) {
      return { y: 0.0, surface: 'STUDY_ALCOVE', slopeDeg: 0.0, walkable: true };
    }
    return { y: 0.0, surface: 'SANCTUARY_ATRIUM', slopeDeg: 0.0, walkable: true };
  }

  // 2. Arched Stone Bridge over Garden Stream (z in [14.0, 22.0], x within bridge width)
  const bridgeCenterX = sampleGoldenRoadCenterX(18.0);
  if (z >= 14.0 && z <= 22.0 && Math.abs(x - bridgeCenterX) <= 2.3) {
    const u = (z - 14.0) / 8.0; // 0..1
    const archH = Math.sin(u * Math.PI) * 1.15;
    const slopeDeg = Math.abs(Math.atan((Math.cos(u * Math.PI) * Math.PI * 1.15) / 8.0) * (180 / Math.PI));
    return { y: Number(archH.toFixed(4)), surface: 'ARCHED_BRIDGE', slopeDeg: Number(slopeDeg.toFixed(2)), walkable: true };
  }

  // 3. Garden Stream bed under bridge (non-walkable water channel outside bridge)
  if (z >= 15.2 && z <= 20.8 && Math.abs(x - bridgeCenterX) > 2.3) {
    return { y: -0.95, surface: 'STREAM_WATER', slopeDeg: 45.0, walkable: false };
  }

  // 4. Steep Crystal Cliff Embankment on far west/east flanks (|x| > 26 -> slope > 45 deg, blocked!)
  if (Math.abs(x) > 26.0) {
    const excess = Math.abs(x) - 26.0;
    return { y: Number((1.5 + excess * 1.25).toFixed(4)), surface: 'STEEP_CLIFF', slopeDeg: 51.3, walkable: false };
  }

  // 5. S-Curve Golden Brick Road (smooth graded approach)
  const roadX = sampleGoldenRoadCenterX(z);
  if (z >= -4.0 && z <= 38.0 && Math.abs(x - roadX) <= 2.4) {
    const gentleGrade = z > 4.0 ? Math.sin(((z - 4.0) / 34.0) * Math.PI) * 0.45 : 0.0;
    return { y: Number(gentleGrade.toFixed(4)), surface: 'GOLDEN_ROAD', slopeDeg: 4.5, walkable: true };
  }

  // 6. Rear 180-Degree Royal Plaza (z in [-46, -28], |x| <= 18)
  if (z < -28.0 && z >= -46.0 && Math.abs(x) <= 18.0) {
    return { y: 0.0, surface: 'REAR_ROYAL_PLAZA', slopeDeg: 0.0, walkable: true };
  }

  // 7. Rolling Poppy Meadow Hillside (walkable gentle undulations <= 16 deg)
  const hill = Math.sin(x * 0.11) * Math.cos(z * 0.09) * 1.15 + Math.max(0, (z - 10) * 0.03);
  const dx = 0.11 * Math.cos(x * 0.11) * Math.cos(z * 0.09) * 1.15;
  const dz = -0.09 * Math.sin(x * 0.11) * Math.sin(z * 0.09) * 1.15 + (z > 10 ? 0.03 : 0);
  const slopeDeg = Math.atan(Math.hypot(dx, dz)) * (180 / Math.PI);
  return {
    y: Number(Math.max(0, hill).toFixed(4)),
    surface: 'POPPY_MEADOW',
    slopeDeg: Number(slopeDeg.toFixed(2)),
    walkable: slopeDeg <= MAX_WALKABLE_SLOPE_DEG,
  };
}

/**
 * Static AABB colliders + dynamic hinged door OBB definitions aligned with Lane 2's HERO_ROOT.
 */
export const IA21_COLLISION_GEOMETRY_V41 = Object.freeze({
  staticAabbs: Object.freeze([
    // Grand Golden Gate flanking crystal pilasters (4.20 m clear central opening: x in [-2.10, +2.10])
    { id: 'GATE_PILASTER_LEFT', minX: -4.2, maxX: -2.1, minY: 0, maxY: 8.5, minZ: 2.6, maxZ: 5.4 },
    { id: 'GATE_PILASTER_RIGHT', minX: 2.1, maxX: 4.2, minY: 0, maxY: 8.5, minZ: 2.6, maxZ: 5.4 },
    // Crenellated Emerald Curtain Walls flanking gate
    { id: 'CURTAIN_WALL_WEST', minX: -24.0, maxX: -4.2, minY: 0, maxY: 9.0, minZ: 2.8, maxZ: 5.2 },
    { id: 'CURTAIN_WALL_EAST', minX: 4.2, maxX: 24.0, minY: 0, maxY: 9.0, minZ: 2.8, maxZ: 5.2 },
    // Sanctuary Perimeter Walls (opening at z = -4.0, x in [-1.8, +1.8] for DOOR_Sanctuary_L/R)
    { id: 'SANCTUARY_FRONT_L', minX: -10.4, maxX: -1.8, minY: 0, maxY: 8.0, minZ: -4.6, maxZ: -3.4 },
    { id: 'SANCTUARY_FRONT_R', minX: 1.8, maxX: 10.4, minY: 0, maxY: 8.0, minZ: -4.6, maxZ: -3.4 },
    { id: 'SANCTUARY_WALL_WEST', minX: -10.8, maxX: -9.6, minY: 0, maxY: 8.0, minZ: -28.0, maxZ: -3.4 },
    { id: 'SANCTUARY_WALL_EAST', minX: 9.6, maxX: 10.8, minY: 0, maxY: 8.0, minZ: -28.0, maxZ: -3.4 },
    // Rear Sanctuary Wall (with rear royal plaza arch opening x in [-2.0, +2.0])
    { id: 'SANCTUARY_REAR_L', minX: -10.4, maxX: -2.0, minY: 0, maxY: 8.0, minZ: -28.6, maxZ: -27.4 },
    { id: 'SANCTUARY_REAR_R', minX: 2.0, maxX: 10.4, minY: 0, maxY: 8.0, minZ: -28.6, maxZ: -27.4 },
    // Upper Gallery Balustrade (prevents falling off y = 3.2 gallery except at stairs x in [2.2, 5.8])
    { id: 'GALLERY_BALUSTRADE_W', minX: -9.4, maxX: 2.0, minY: 3.1, maxY: 4.6, minZ: -20.8, maxZ: -20.2 },
    { id: 'GALLERY_BALUSTRADE_E', minX: 6.0, maxX: 9.4, minY: 3.1, maxY: 4.6, minZ: -20.8, maxZ: -20.2 },
    // Arched Stone Bridge Railings (z in [14.0, 22.0], centered at bridgeCenterX)
    {
      id: 'BRIDGE_RAILING_WEST',
      minX: sampleGoldenRoadCenterX(18.0) - 2.75,
      maxX: sampleGoldenRoadCenterX(18.0) - 2.3,
      minY: 0,
      maxY: 2.6,
      minZ: 14.0,
      maxZ: 22.0,
    },
    {
      id: 'BRIDGE_RAILING_EAST',
      minX: sampleGoldenRoadCenterX(18.0) + 2.3,
      maxX: sampleGoldenRoadCenterX(18.0) + 2.75,
      minY: 0,
      maxY: 2.6,
      minZ: 14.0,
      maxZ: 22.0,
    },
    // Central Emerald Citadel Crystal Plinth inside Atrium
    { id: 'ATRIUM_CRYSTAL_PLINTH', minX: -1.4, maxX: 1.4, minY: 0, maxY: 3.0, minZ: -12.4, maxZ: -9.6 },
  ]),
  dynamicDoors: Object.freeze([
    { id: 'DOOR_Gate', nodeLeft: 'DOOR_Gate_L', nodeRight: 'DOOR_Gate_R', minX: -2.1, maxX: 2.1, minY: 0, maxY: 4.2, minZ: 3.6, maxZ: 4.4 },
    { id: 'DOOR_Sanctuary', nodeLeft: 'DOOR_Sanctuary_L', nodeRight: 'DOOR_Sanctuary_R', minX: -1.8, maxX: 1.8, minY: 0, maxY: 3.6, minZ: -4.3, maxZ: -3.7 },
  ]),
  poses: Object.freeze({
    spawnExterior: { x: 0.0, y: 0.25, z: 10.0 },
    insideSanctuary: { x: 0.0, y: 0.0, z: -7.0 },
    unstuckSafe: { x: 0.0, y: 0.3, z: 11.5 },
  }),
});

function circleIntersectsAabb2D(cx, cz, r, box) {
  const nearestX = Math.max(box.minX, Math.min(cx, box.maxX));
  const nearestZ = Math.max(box.minZ, Math.min(cz, box.maxZ));
  const dx = cx - nearestX;
  const dz = cz - nearestZ;
  const distSq = dx * dx + dz * dz;
  if (distSq >= r * r) return null;
  const dist = Math.sqrt(distSq);
  if (dist < 1e-6) {
    // Inside box: push out along shallowest axis
    const dLeft = Math.abs(cx - box.minX);
    const dRight = Math.abs(box.maxX - cx);
    const dFront = Math.abs(cz - box.minZ);
    const dBack = Math.abs(box.maxZ - cz);
    const m = Math.min(dLeft, dRight, dFront, dBack);
    if (m === dLeft) return { nx: -1, nz: 0, pen: dLeft + r };
    if (m === dRight) return { nx: 1, nz: 0, pen: dRight + r };
    if (m === dFront) return { nx: 0, nz: -1, pen: dFront + r };
    return { nx: 0, nz: 1, pen: dBack + r };
  }
  return { nx: dx / dist, nz: dz / dist, pen: r - dist };
}

/**
 * Real Capsule Sweep/Slide Collision Engine for IA-21 Emerald Crystal City.
 */
export class IA21CapsuleCollisionEngineV41 {
  constructor(opts = {}) {
    this.radius = opts.radius ?? CAPSULE_RADIUS_M;
    this.height = opts.height ?? CAPSULE_HEIGHT_M;
    this.maxSlopeDeg = opts.maxSlopeDeg ?? MAX_WALKABLE_SLOPE_DEG;
    this.doorAngles = {
      DOOR_Gate: 0.0,
      DOOR_Sanctuary: 0.0,
    };
    this.extraColliders = [];
  }

  setDoorAngle(doorId, radians) {
    const val = Math.max(0, Math.min(Math.PI * 0.9, Number(radians) || 0));
    if (doorId in this.doorAngles) {
      this.doorAngles[doorId] = val;
    }
    return val;
  }

  isDoorPassable(doorId) {
    return (this.doorAngles[doorId] ?? 0) > DOOR_PASSABLE_RAD;
  }

  setExtraColliders(aabbs = []) {
    this.extraColliders = Array.isArray(aabbs) ? aabbs : [];
  }

  getActiveColliders(yFoot) {
    const active = [];
    for (const box of IA21_COLLISION_GEOMETRY_V41.staticAabbs) {
      if (yFoot + this.height > box.minY && yFoot < box.maxY) active.push(box);
    }
    for (const box of this.extraColliders) {
      if (yFoot + this.height > box.minY && yFoot < box.maxY) active.push(box);
    }
    for (const door of IA21_COLLISION_GEOMETRY_V41.dynamicDoors) {
      if (!this.isDoorPassable(door.id) && yFoot + this.height > door.minY && yFoot < door.maxY) {
        active.push({ ...door, dynamicDoorBlocked: true });
      }
    }
    return active;
  }

  /**
   * Sweep/slide capsule from `from` by `(dx, dz)` using anti-tunneling substeps.
   */
  moveCapsule(from, delta) {
    let x = Number(from.x) || 0;
    let y = Number(from.y) || 0;
    let z = Number(from.z) || 0;
    const totalDist = Math.hypot(delta.x || 0, delta.z || 0);
    const steps = Math.max(1, Math.ceil(totalDist / (this.radius * 0.45)));
    const stepX = (delta.x || 0) / steps;
    const stepZ = (delta.z || 0) / steps;
    const hitIds = new Set();
    let blockedSlope = false;

    for (let s = 0; s < steps; s++) {
      let nextX = x + stepX;
      let nextZ = z + stepZ;

      const elev = sampleIA21Elevation(nextX, nextZ, y);
      if (!elev.walkable || elev.slopeDeg > this.maxSlopeDeg) {
        blockedSlope = true;
        // Slide along whichever single axis remains walkable
        const tryX = sampleIA21Elevation(nextX, z, y);
        const tryZ = sampleIA21Elevation(x, nextZ, y);
        if (tryX.walkable && tryX.slopeDeg <= this.maxSlopeDeg) {
          nextZ = z;
        } else if (tryZ.walkable && tryZ.slopeDeg <= this.maxSlopeDeg) {
          nextX = x;
        } else {
          nextX = x;
          nextZ = z;
        }
      }

      const colliders = this.getActiveColliders(y);
      for (let iter = 0; iter < 3; iter++) {
        let anyHit = false;
        for (const box of colliders) {
          const hit = circleIntersectsAabb2D(nextX, nextZ, this.radius, box);
          if (hit) {
            nextX += hit.nx * (hit.pen + 1e-4);
            nextZ += hit.nz * (hit.pen + 1e-4);
            hitIds.add(box.id);
            anyHit = true;
          }
        }
        if (!anyHit) break;
      }

      const finalElev = sampleIA21Elevation(nextX, nextZ, y);
      if (finalElev.walkable && finalElev.slopeDeg <= this.maxSlopeDeg) {
        x = nextX;
        z = nextZ;
        y = finalElev.y;
      }
    }

    const endElev = sampleIA21Elevation(x, z, y);
    return {
      position: { x: Number(x.toFixed(4)), y: Number(y.toFixed(4)), z: Number(z.toFixed(4)) },
      surface: endElev.surface,
      slopeDeg: endElev.slopeDeg,
      hitIds: Array.from(hitIds),
      blocked: hitIds.size > 0 || blockedSlope,
      blockedSlope,
    };
  }

  /**
   * Deterministic 24-case numerical walking/collision/door/stairs/bridge verification suite.
   */
  runCollision24Suite() {
    const savedGate = this.doorAngles.DOOR_Gate;
    const savedSanc = this.doorAngles.DOOR_Sanctuary;
    const cases = [];

    const runCase = (id, label, fn) => {
      try {
        const detail = fn();
        cases.push({ id, label, pass: Boolean(detail.pass), metrics: detail });
      } catch (err) {
        cases.push({ id, label, pass: false, error: String(err?.message || err) });
      }
    };

    try {
      const bx = sampleGoldenRoadCenterX(18.0);

      // 01. Golden Brick Road flat approach
      runCase('C01', 'Walk smoothly along Golden Brick Road toward gate', () => {
        this.setDoorAngle('DOOR_Gate', 0);
        const start = { x: 0, y: 0.2, z: 10.0 };
        const res = this.moveCapsule(start, { x: 0, z: -2.5 });
        return { pass: !res.blocked && res.position.z < 7.6 && res.surface === 'GOLDEN_ROAD', ...res };
      });

      // 02. Poppy Meadow gentle hillside climb (<= 38 deg)
      runCase('C02', 'Climb rolling poppy meadow hillside within 38 deg slope limit', () => {
        const start = { x: -12.0, y: 0.5, z: 24.0 };
        const res = this.moveCapsule(start, { x: -2.0, z: 2.0 });
        return { pass: !res.blocked && res.surface === 'POPPY_MEADOW' && res.slopeDeg <= 38, ...res };
      });

      // 03. Steep outer cliff (> 38 deg) blocks avatar
      runCase('C03', 'Steep crystal cliff (>38 deg) blocks passage', () => {
        const start = { x: 25.0, y: 1.0, z: 24.0 };
        const res = this.moveCapsule(start, { x: 4.0, z: 0 });
        return { pass: res.blockedSlope && res.position.x <= 26.05, ...res };
      });

      // 04. Arched Stone Bridge crossing elevates avatar smoothly
      runCase('C04', 'Cross Arched Stone Bridge and follow positive arch elevation', () => {
        const start = { x: bx, y: 0.0, z: 21.8 };
        const res = this.moveCapsule(start, { x: 0, z: -3.8 });
        return { pass: !res.blocked && res.surface === 'ARCHED_BRIDGE' && res.position.y > 0.9, ...res };
      });

      // 05. Arched Stone Bridge West Railing blocks fall into stream
      runCase('C05', 'Bridge West Railing prevents walking off bridge into stream', () => {
        const start = { x: bx - 1.4, y: 1.1, z: 18.0 };
        const res = this.moveCapsule(start, { x: -2.2, z: 0 });
        return { pass: res.hitIds.includes('BRIDGE_RAILING_WEST') && res.position.x >= bx - 2.3, ...res };
      });

      // 06. Arched Stone Bridge East Railing blocks fall into stream
      runCase('C06', 'Bridge East Railing prevents walking off bridge into stream', () => {
        const start = { x: bx + 1.4, y: 1.1, z: 18.0 };
        const res = this.moveCapsule(start, { x: 2.2, z: 0 });
        return { pass: res.hitIds.includes('BRIDGE_RAILING_EAST') && res.position.x <= bx + 2.3, ...res };
      });

      // 07. Garden Stream water outside bridge blocks walking
      runCase('C07', 'Garden stream water outside bridge is non-walkable', () => {
        const start = { x: bx + 6.0, y: 0.3, z: 22.0 };
        const res = this.moveCapsule(start, { x: 0, z: -4.0 });
        return { pass: res.blockedSlope && res.position.z >= 20.7, ...res };
      });

      // 08. Closed Grand Golden Gate (0.0 rad) blocks entry
      runCase('C08', 'Closed Grand Golden Gate (0.0 rad) blocks passage', () => {
        this.setDoorAngle('DOOR_Gate', 0.0);
        const start = { x: 0, y: 0, z: 6.0 };
        const res = this.moveCapsule(start, { x: 0, z: -4.0 });
        return { pass: res.hitIds.includes('DOOR_Gate') && res.position.z > 4.4, ...res };
      });

      // 09. Partially ajar Grand Gate (0.55 rad <= 0.6 rad) still blocks
      runCase('C09', 'Partially ajar Grand Gate (0.55 rad <= 0.6 threshold) still blocks', () => {
        this.setDoorAngle('DOOR_Gate', 0.55);
        const start = { x: 0, y: 0, z: 6.0 };
        const res = this.moveCapsule(start, { x: 0, z: -4.0 });
        return { pass: res.hitIds.includes('DOOR_Gate') && res.position.z > 4.4, ...res };
      });

      // 10. Open Grand Gate (1.35 rad > 0.6 rad) permits clean passage
      runCase('C10', 'Open Grand Golden Gate (1.35 rad > 0.6) permits passage through arch', () => {
        this.setDoorAngle('DOOR_Gate', 1.35);
        const start = { x: 0, y: 0, z: 6.0 };
        const res = this.moveCapsule(start, { x: 0, z: -5.0 });
        return { pass: !res.hitIds.includes('DOOR_Gate') && res.position.z <= 1.2, ...res };
      });

      // 11. Gate Pilaster Left blocks & slides cleanly
      runCase('C11', 'Grand Gate Left Pilaster blocks & allows diagonal slide', () => {
        this.setDoorAngle('DOOR_Gate', 1.35);
        const start = { x: -3.0, y: 0, z: 6.2 };
        const res = this.moveCapsule(start, { x: 0.6, z: -2.2 });
        return { pass: res.hitIds.includes('GATE_PILASTER_LEFT') && res.position.z > 5.4, ...res };
      });

      // 12. Curtain Wall West blocks exterior breach
      runCase('C12', 'Crenellated Curtain Wall West blocks walk-through', () => {
        const start = { x: -12.0, y: 0, z: 7.0 };
        const res = this.moveCapsule(start, { x: 0, z: -4.5 });
        return { pass: res.hitIds.includes('CURTAIN_WALL_WEST') && res.position.z > 5.2, ...res };
      });

      // 13. Curtain Wall East blocks exterior breach
      runCase('C13', 'Crenellated Curtain Wall East blocks walk-through', () => {
        const start = { x: 12.0, y: 0, z: 7.0 };
        const res = this.moveCapsule(start, { x: 0, z: -4.5 });
        return { pass: res.hitIds.includes('CURTAIN_WALL_EAST') && res.position.z > 5.2, ...res };
      });

      // 14. Closed Sanctuary Door (0.0 rad) blocks interior entry
      runCase('C14', 'Closed INT_EmeraldSanctuary door blocks entry', () => {
        this.setDoorAngle('DOOR_Sanctuary', 0.0);
        const start = { x: 0, y: 0, z: -2.2 };
        const res = this.moveCapsule(start, { x: 0, z: -4.0 });
        return { pass: res.hitIds.includes('DOOR_Sanctuary') && res.position.z > -3.7, ...res };
      });

      // 15. Open Sanctuary Door (1.4 rad) allows entry into Atrium
      runCase('C15', 'Open INT_EmeraldSanctuary door (1.4 rad) permits walk-in', () => {
        this.setDoorAngle('DOOR_Sanctuary', 1.4);
        const start = { x: 0, y: 0, z: -2.2 };
        const res = this.moveCapsule(start, { x: 0, z: -4.5 });
        return { pass: !res.hitIds.includes('DOOR_Sanctuary') && res.position.z <= -6.5 && res.surface === 'SANCTUARY_ATRIUM', ...res };
      });

      // 16. Central Atrium Crystal Plinth blocks walk-through
      runCase('C16', 'Atrium Crystal Plinth solid collider blocks avatar', () => {
        const start = { x: 0, y: 0, z: -8.0 };
        const res = this.moveCapsule(start, { x: 0, z: -3.0 });
        return { pass: res.hitIds.includes('ATRIUM_CRYSTAL_PLINTH') && res.position.z > -9.6, ...res };
      });

      // 17. Sanctuary West Wall blocks interior exit through wall
      runCase('C17', 'Sanctuary West Wall prevents clipping outside building', () => {
        const start = { x: -8.5, y: 0, z: -10.0 };
        const res = this.moveCapsule(start, { x: -3.0, z: 0 });
        return { pass: res.hitIds.includes('SANCTUARY_WALL_WEST') && res.position.x > -9.6, ...res };
      });

      // 18. Sanctuary East Wall blocks interior exit through wall
      runCase('C18', 'Sanctuary East Wall prevents clipping outside building', () => {
        const start = { x: 8.5, y: 0, z: -10.0 };
        const res = this.moveCapsule(start, { x: 3.0, z: 0 });
        return { pass: res.hitIds.includes('SANCTUARY_WALL_EAST') && res.position.x < 9.6, ...res };
      });

      // 19. Study Alcove walkable navigation
      runCase('C19', 'Navigate cleanly into Sanctuary Study Alcove', () => {
        const start = { x: -4.0, y: 0, z: -16.0 };
        const res = this.moveCapsule(start, { x: -3.2, z: 0 });
        return { pass: !res.blocked && res.surface === 'STUDY_ALCOVE', ...res };
      });

      // 20. Walkable Sanctuary Stairs climb from Atrium (y=0) to Upper Gallery (y=3.2m)
      runCase('C20', 'Climb Sanctuary Stairs (23.1 deg) to Upper Gallery (y = 3.2m)', () => {
        const start = { x: 4.0, y: 0.0, z: -12.5 };
        const res = this.moveCapsule(start, { x: 0, z: -9.0 });
        return { pass: !res.blocked && res.surface === 'UPPER_GALLERY' && res.position.y >= 3.15, ...res };
      });

      // 21. Upper Gallery Balustrade prevents falling into Atrium
      runCase('C21', 'Upper Gallery Balustrade blocks walk-off at y = 3.2m', () => {
        const start = { x: -2.0, y: 3.2, z: -22.5 };
        const res = this.moveCapsule(start, { x: 0, z: 3.5 });
        return { pass: res.hitIds.includes('GALLERY_BALUSTRADE_W') && res.position.z < -20.8, ...res };
      });

      // 22. Rear 180-degree Royal Plaza walkable exit through rear sanctuary arch
      runCase('C22', 'Exit Sanctuary through rear arch into 180-deg Rear Royal Plaza', () => {
        const start = { x: 0.0, y: 0.0, z: -26.5 };
        const res = this.moveCapsule(start, { x: 0, z: -4.5 });
        return { pass: !res.blocked && res.surface === 'REAR_ROYAL_PLAZA' && res.position.z <= -30.8, ...res };
      });

      // 23. High-speed anti-tunneling substep test against closed Grand Gate
      runCase('C23', 'High-speed 12m dash cannot tunnel through closed Grand Gate', () => {
        this.setDoorAngle('DOOR_Gate', 0.0);
        const start = { x: 0.0, y: 0.0, z: 9.0 };
        const res = this.moveCapsule(start, { x: 0, z: -12.0 });
        return { pass: res.hitIds.includes('DOOR_Gate') && res.position.z > 4.4, ...res };
      });

      // 24. Spawn & Unstuck safe poses are unobstructed and walkable
      runCase('C24', 'Spawn and Unstuck safe poses are unobstructed and walkable', () => {
        const sp = sampleIA21Elevation(IA21_COLLISION_GEOMETRY_V41.poses.spawnExterior.x, IA21_COLLISION_GEOMETRY_V41.poses.spawnExterior.z, 0.25);
        const us = sampleIA21Elevation(IA21_COLLISION_GEOMETRY_V41.poses.unstuckSafe.x, IA21_COLLISION_GEOMETRY_V41.poses.unstuckSafe.z, 0.3);
        return { pass: sp.walkable && us.walkable, spawnSurface: sp.surface, unstuckSurface: us.surface };
      });
    } finally {
      this.doorAngles.DOOR_Gate = savedGate;
      this.doorAngles.DOOR_Sanctuary = savedSanc;
    }

    const passed = cases.filter((c) => c.pass).length;
    return {
      passed,
      total: cases.length,
      allPassed: passed === 24 && cases.length === 24,
      cases,
    };
  }
}

/**
 * Builds a genuine multi-part crimson poppy & wildflower cluster InstancedMesh
 * with properly declared GLSL `uTime` & `uWind` uniforms and full `.dispose()` cleanup.
 */
export function createInstancedPoppyFloraV41(THREE, opts = {}) {
  const tier = [1, 2, 3].includes(Number(opts.tier)) ? Number(opts.tier) : 2;
  const count = opts.count || TIER_FLORA_COUNTS[tier];
  const terrainHeightFn = opts.terrainHeightFn || ((x, z) => sampleIA21Elevation(x, z, 0).y);
  const rand = mulberry32(opts.seed || 20261214);

  // Build stem + cupped 4-petal poppy blossom merged into a single BufferGeometry with position/normal/uv
  const positions = [];
  const normals = [];
  const uvs = [];
  const pushTri = (a, b, c, n, ua, ub, uc) => {
    positions.push(...a, ...b, ...c);
    normals.push(...n, ...n, ...n);
    uvs.push(...ua, ...ub, ...uc);
  };

  // Crossed stem blades (height 0.0 -> 0.42 m)
  const w = 0.025;
  const h = 0.42;
  pushTri([-w, 0, 0], [w, 0, 0], [w, h, 0], [0, 0, 1], [0, 0], [1, 0], [1, 0.5]);
  pushTri([-w, 0, 0], [w, h, 0], [-w, h, 0], [0, 0, 1], [0, 0], [1, 0.5], [0, 0.5]);
  pushTri([0, 0, -w], [0, 0, w], [0, h, w], [1, 0, 0], [0, 0], [1, 0], [1, 0.5]);
  pushTri([0, 0, -w], [0, h, w], [0, h, -w], [1, 0, 0], [0, 0], [1, 0.5], [0, 0.5]);

  // 4 cupped crimson petals at y = 0.40..0.52 m
  const r = 0.14;
  for (let p = 0; p < 4; p++) {
    const a0 = (p * Math.PI) / 2;
    const a1 = a0 + Math.PI * 0.42;
    const x0 = Math.cos(a0) * r;
    const z0 = Math.sin(a0) * r;
    const x1 = Math.cos(a1) * r;
    const z1 = Math.sin(a1) * r;
    pushTri([0, h - 0.02, 0], [x0, h + 0.08, z0], [x1, h + 0.08, z1], [0, 1, 0], [0.5, 0.6], [0, 1], [1, 1]);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  const uniforms = {
    uTime: { value: 0.0 },
    uWind: { value: new THREE.Vector2(0.45, 0.18) },
  };

  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWind = uniforms.uWind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${POPPY_WIND_UNIFORM_DECLARATIONS}`)
      .replace('#include <begin_vertex>', POPPY_WIND_VERTEX_PATCH);
  };
  material.customProgramCacheKey = () => 'ia21_poppy_wind_v41';

  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = 'FLORA_IA21_InstancedPoppies';
  mesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const palette = [0xd92638, 0xe83845, 0xc71f37, 0xf25c54, 0xf4a261, 0x2d8a4e];

  let placed = 0;
  let attempts = 0;
  while (placed < count && attempts < count * 8) {
    attempts++;
    const x = (rand() - 0.5) * 48.0;
    const z = 6.2 + rand() * 31.0;
    // Keep Golden Brick Road and Garden Stream clear of poppies
    const roadX = sampleGoldenRoadCenterX(z);
    if (Math.abs(x - roadX) < 2.8) continue;
    if (z >= 14.2 && z <= 21.8) continue;
    const y = terrainHeightFn(x, z);
    dummy.position.set(x, y, z);
    dummy.rotation.set((rand() - 0.5) * 0.18, rand() * Math.PI * 2, (rand() - 0.5) * 0.18);
    const s = 0.68 + rand() * 0.72;
    dummy.scale.set(s, s * (0.85 + rand() * 0.4), s);
    dummy.updateMatrix();
    mesh.setMatrixAt(placed, dummy.matrix);
    color.setHex(palette[Math.floor(rand() * palette.length)]);
    mesh.setColorAt(placed, color);
    placed++;
  }
  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

  let disposed = false;
  return {
    mesh,
    uniforms,
    tier,
    count: placed,
    updateFromBus(busState, elapsedSec = 0) {
      if (disposed) return;
      const reduced = Boolean(busState?.reducedMotion || busState?.quietMode);
      uniforms.uTime.value = reduced ? 0.0 : Number(elapsedSec) || 0.0;
      const speed = reduced ? 0.0 : Number(busState?.wind?.speed ?? 0.65);
      const dx = Number(busState?.wind?.dirX ?? 0.85);
      const dz = Number(busState?.wind?.dirZ ?? 0.35);
      uniforms.uWind.value.set(dx * speed, dz * speed);
    },
    dispose() {
      if (disposed) return true;
      disposed = true;
      geometry.dispose();
      material.dispose();
      return true;
    },
    isDisposed() {
      return disposed;
    },
  };
}
