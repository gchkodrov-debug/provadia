/**
 * PROVADIA OPERATION IMPERIAL ARCHIPELAGO (v33.0.0-rc1)
 * §07 PHYSICAL AVATAR MOVEMENT & EXPLORATION CONTROLLER
 *
 * Extends PROVADIA's existing CITIZEN_AVATAR_STYLES & one_land_walker_v13 semantics:
 *   - Selectable & customizable sculpted 3D humanoid citizen avatar
 *   - 1st-person & 3rd-person camera exploration with camera obstruction raycast pullback
 *   - Walk (WASD / Arrows), Run (Shift), Turn (Q/E + Mouse Drag), Jump / Stair Climb
 *   - Multi-modal inputs: Keyboard, Mouse, Touch virtual controls, & HTML5 Gamepad API polling
 *   - Real AABB wall/furniture collision sliding, gravity, hinged building door interaction,
 *     furniture sitting pose, and guaranteed Safe Recovery ("Unstuck -> Arrival Plaza").
 */
import * as THREE from 'three';

export const ARCHIPELAGO_AVATAR_STYLES = Object.freeze([
  { id: 'ATLANTEAN_ARCHITECT', name: 'Atlantean Architect', robeHex: 0x1e4d68, trimHex: 0xf0c868, visorHex: 0x54ecff },
  { id: 'SOLAR_NAVIGATOR',     name: 'Solar Navigator',     robeHex: 0x6b3e1a, trimHex: 0xffd268, visorHex: 0x7ef6ff },
  { id: 'ARCHIVE_KEEPER',      name: 'Archive Keeper',      robeHex: 0x2a3654, trimHex: 0xe6be62, visorHex: 0x6ef0c8 },
  { id: 'ORICHALCUM_BUILDER',  name: 'Orichalcum Builder',  robeHex: 0x3b352c, trimHex: 0xf4c452, visorHex: 0x54ecff },
  { id: 'IMPERIAL_VOYAGER',    name: 'Imperial Voyager',    robeHex: 0x1e5c4a, trimHex: 0xf6cf68, visorHex: 0x68f4c8 },
  { id: 'SKY_CARTOGRAPHER',    name: 'Sky Cartographer',    robeHex: 0x4a2f5e, trimHex: 0xf2c878, visorHex: 0x98e6ff },
]);

const LS_AVATAR_KEY = 'provadia.archipelago.v33.avatarStyle';

export class ProvadiaAvatarControllerV33 {
  constructor({ scene, camera, domElement, onUpdate = () => {} }) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.onUpdate = onUpdate;

    this.viewMode = 'THIRD_PERSON'; // 'THIRD_PERSON' | 'FIRST_PERSON'
    this.styleId = this._loadSavedStyle();
    this.pos = new THREE.Vector3(0, 0.5, 22);
    this.spawnPos = new THREE.Vector3(0, 0.5, 22);
    this.yaw = 0; // faces -Z (into island center)
    this.pitch = 0.06;
    this.velY = 0;
    this.grounded = true;
    this.isSitting = false;
    this.sitAnchor = null;
    this.inBuildingId = null;
    this.walkCycle = 0;
    this.gamepadConnected = false;

    this.keys = new Set();
    this.touchMove = { forward: 0, strafe: 0, turn: 0 };
    this.dragging = false;
    this.lastPtr = { x: 0, y: 0 };

    // Environment query hooks bound when each island loads
    this.sampleGroundY = () => 0;
    this.colliders = []; // { minX, maxX, minZ, maxZ, minY?, maxY?, doorId? }
    this.obstacleMeshes = [];
    this.raycaster = new THREE.Raycaster();

    this.avatarGroup = this._buildAvatarMesh(this.styleId);
    this.scene.add(this.avatarGroup);
    this._bindInputs();
  }

  _loadSavedStyle() {
    try {
      const s = localStorage.getItem(LS_AVATAR_KEY);
      if (s && ARCHIPELAGO_AVATAR_STYLES.some((x) => x.id === s)) return s;
    } catch (_) {}
    return 'ATLANTEAN_ARCHITECT';
  }

  setAvatarStyle(styleId) {
    const match = ARCHIPELAGO_AVATAR_STYLES.find((x) => x.id === styleId) || ARCHIPELAGO_AVATAR_STYLES[0];
    this.styleId = match.id;
    try { localStorage.setItem(LS_AVATAR_KEY, match.id); } catch (_) {}
    if (this.avatarGroup) {
      this.scene.remove(this.avatarGroup);
      this.avatarGroup.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
    this.avatarGroup = this._buildAvatarMesh(this.styleId);
    this.scene.add(this.avatarGroup);
    this.syncAvatarTransform();
    return match;
  }

  _buildAvatarMesh(styleId) {
    const st = ARCHIPELAGO_AVATAR_STYLES.find((x) => x.id === styleId) || ARCHIPELAGO_AVATAR_STYLES[0];
    const g = new THREE.Group();
    const robeMat = new THREE.MeshStandardMaterial({ color: st.robeHex, roughness: 0.48, metalness: 0.18 });
    const trimMat = new THREE.MeshStandardMaterial({ color: st.trimHex, roughness: 0.28, metalness: 0.82 });
    const visorMat = new THREE.MeshStandardMaterial({ color: st.visorHex, emissive: st.visorHex, emissiveIntensity: 0.9, roughness: 0.2 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe2c4a8, roughness: 0.6 });

    // Legs (animated)
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.78, 10), robeMat);
    legL.position.set(-0.13, 0.39, 0);
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.78, 10), robeMat);
    legR.position.set(0.13, 0.39, 0);

    // Torso & mantle
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.72, 12), robeMat);
    torso.position.set(0, 1.12, 0);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.04, 8, 18), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.44, 0);

    // Arms (animated)
    const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.62, 10), robeMat);
    armL.position.set(-0.30, 1.12, 0);
    const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.62, 10), robeMat);
    armR.position.set(0.30, 1.12, 0);

    // Head & Passport visor crest
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), skinMat);
    head.position.set(0, 1.66, 0);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 18), trimMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 1.75, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.06), visorMat);
    visor.position.set(0, 1.67, -0.15);

    for (const part of [legL, legR, torso, collar, armL, armR, head, crown, visor]) {
      part.castShadow = true;
      g.add(part);
    }
    g.userData.limbs = { legL, legR, armL, armR, torso, head };
    return g;
  }

  _bindInputs() {
    this._onKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      this.keys.add(e.code);
      if (e.code === 'KeyV') this.toggleViewMode();
      if (e.code === 'Space' && this.grounded && !this.isSitting) {
        this.velY = 5.4;
        this.grounded = false;
      }
      if (e.code === 'KeyU') this.recoverUnstuck();
    };
    this._onKeyUp = (e) => this.keys.delete(e.code);

    this._onPointerDown = (e) => {
      if (e.button !== 0) return;
      this.dragging = true;
      this.lastPtr = { x: e.clientX, y: e.clientY };
    };
    this._onPointerMove = (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastPtr.x;
      const dy = e.clientY - this.lastPtr.y;
      this.lastPtr = { x: e.clientX, y: e.clientY };
      this.yaw -= dx * 0.0055;
      this.pitch = Math.max(-0.68, Math.min(0.68, this.pitch - dy * 0.0045));
    };
    this._onPointerUp = () => { this.dragging = false; };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  setEnvironment({ spawnPos, sampleGroundY, colliders = [], obstacleMeshes = [] }) {
    this.spawnPos = new THREE.Vector3(spawnPos.x, spawnPos.y, spawnPos.z);
    this.sampleGroundY = sampleGroundY || (() => 0);
    this.colliders = colliders;
    this.obstacleMeshes = obstacleMeshes;
    this.isSitting = false;
    this.sitAnchor = null;
    this.inBuildingId = null;
    this.teleportTo(spawnPos.x, spawnPos.y, spawnPos.z, spawnPos.yaw ?? 0);
  }

  setExtraColliders(extraBoxes) {
    this.extraColliders = extraBoxes || [];
  }

  teleportTo(x, y, z, yaw = this.yaw, buildingId = null) {
    this.isSitting = false;
    this.sitAnchor = null;
    this.pos.set(x, y, z);
    this.yaw = yaw;
    this.velY = 0;
    this.grounded = true;
    this.inBuildingId = buildingId;
    this.syncAvatarTransform();
    this.updateCamera();
  }

  recoverUnstuck() {
    this.teleportTo(this.spawnPos.x, this.spawnPos.y + 0.2, this.spawnPos.z, 0, null);
    return { recovered: true, pos: this.getPose() };
  }

  toggleViewMode(explicitMode = null) {
    if (explicitMode === 'FIRST_PERSON' || explicitMode === 'THIRD_PERSON') {
      this.viewMode = explicitMode;
    } else {
      this.viewMode = this.viewMode === 'THIRD_PERSON' ? 'FIRST_PERSON' : 'THIRD_PERSON';
    }
    this.avatarGroup.visible = this.viewMode === 'THIRD_PERSON';
    this.updateCamera();
    return this.viewMode;
  }

  sitAt(anchor) {
    if (!anchor) {
      this.isSitting = false;
      this.sitAnchor = null;
      return { sitting: false };
    }
    this.isSitting = true;
    this.sitAnchor = anchor;
    this.pos.set(anchor.x, anchor.y ?? this.pos.y, anchor.z);
    this.yaw = anchor.rotY ?? this.yaw;
    this.syncAvatarTransform();
    this.updateCamera();
    return { sitting: true, anchor };
  }

  setTouchInput({ forward = 0, strafe = 0, turn = 0 }) {
    this.touchMove = { forward, strafe, turn };
  }

  _pollGamepad() {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return { fwd: 0, str: 0, turn: 0, run: false };
    const pads = navigator.getGamepads();
    for (const p of pads) {
      if (!p) continue;
      this.gamepadConnected = true;
      const dead = (v) => (Math.abs(v) > 0.18 ? v : 0);
      return {
        str: dead(p.axes[0] || 0),
        fwd: -dead(p.axes[1] || 0),
        turn: -dead(p.axes[2] || 0),
        run: Boolean(p.buttons?.[0]?.pressed || p.buttons?.[10]?.pressed),
      };
    }
    this.gamepadConnected = false;
    return { fwd: 0, str: 0, turn: 0, run: false };
  }

  _collidesAt(nx, nz, radius = 0.38) {
    const all = this.extraColliders ? this.colliders.concat(this.extraColliders) : this.colliders;
    for (const b of all) {
      if (b.open) continue; // open door passes freely!
      if (nx + radius > b.minX && nx - radius < b.maxX && nz + radius > b.minZ && nz - radius < b.maxZ) {
        return b;
      }
    }
    return null;
  }

  step(dt) {
    const clampedDt = Math.min(dt, 0.05);
    const gp = this._pollGamepad();
    let fwd = this.touchMove.forward + gp.fwd;
    let str = this.touchMove.strafe + gp.strafe;
    let turn = this.touchMove.turn + gp.turn;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) fwd += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) fwd -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) str += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) str -= 1;
    if (this.keys.has('KeyQ')) turn += 1;
    if (this.keys.has('KeyE')) turn -= 1;

    if (Math.abs(turn) > 0.01) this.yaw += turn * 1.9 * clampedDt;

    const moving = Math.abs(fwd) > 0.01 || Math.abs(str) > 0.01;
    if (moving && this.isSitting) {
      this.isSitting = false;
      this.sitAnchor = null;
    }

    const running = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || gp.run;
    const speed = running ? 11.2 : 6.0;

    if (moving && !this.isSitting) {
      const sinY = Math.sin(this.yaw);
      const cosY = Math.cos(this.yaw);
      const vx = (-sinY * fwd + cosY * str);
      const vz = (-cosY * fwd - sinY * str);
      const len = Math.hypot(vx, vz) || 1;
      const stepX = (vx / len) * speed * clampedDt;
      const stepZ = (vz / len) * speed * clampedDt;

      // Axis-separated collision sliding
      const tryX = this.pos.x + stepX;
      if (!this._collidesAt(tryX, this.pos.z)) this.pos.x = tryX;
      const tryZ = this.pos.z + stepZ;
      if (!this._collidesAt(this.pos.x, tryZ)) this.pos.z = tryZ;

      // Keep inside safe island radius (72 m)
      const dist = Math.hypot(this.pos.x, this.pos.z);
      if (dist > 72 && !this.inBuildingId) {
        this.pos.x = (this.pos.x / dist) * 72;
        this.pos.z = (this.pos.z / dist) * 72;
      }
      this.walkCycle += clampedDt * (running ? 11.5 : 7.5);
    }

    // Gravity & stair-climb ground height tracking
    const targetGround = this.sampleGroundY(this.pos.x, this.pos.z, this.inBuildingId);
    if (!this.grounded) {
      this.velY -= 16.5 * clampedDt;
      this.pos.y += this.velY * clampedDt;
      if (this.pos.y <= targetGround) {
        this.pos.y = targetGround;
        this.velY = 0;
        this.grounded = true;
      }
    } else {
      // Smooth stair climb up to 0.55m
      const diff = targetGround - this.pos.y;
      if (diff <= 0.58) this.pos.y = targetGround;
      else this.pos.y += diff * Math.min(1, clampedDt * 12);
    }

    // Emergency abyss/void fall recovery (never permanently trapped!)
    if (this.pos.y < -35) this.recoverUnstuck();

    this.syncAvatarTransform(moving);
    this.updateCamera();
  }

  syncAvatarTransform(moving = false) {
    this.avatarGroup.position.copy(this.pos);
    this.avatarGroup.rotation.y = this.yaw;
    this.avatarGroup.visible = this.viewMode === 'THIRD_PERSON';
    const limbs = this.avatarGroup.userData.limbs;
    if (limbs) {
      if (this.isSitting) {
        limbs.legL.rotation.x = -1.25;
        limbs.legR.rotation.x = -1.25;
        limbs.torso.position.y = 0.86;
        limbs.head.position.y = 1.40;
      } else {
        const swing = moving ? Math.sin(this.walkCycle) * 0.52 : 0;
        limbs.legL.rotation.x = swing;
        limbs.legR.rotation.x = -swing;
        limbs.armL.rotation.x = -swing * 0.7;
        limbs.armR.rotation.x = swing * 0.7;
        limbs.torso.position.y = 1.12;
        limbs.head.position.y = 1.66;
      }
    }
  }

  updateCamera() {
    const eyeHeight = this.isSitting ? 1.38 : 1.72;
    const pivot = new THREE.Vector3(this.pos.x, this.pos.y + eyeHeight, this.pos.z);
    if (this.viewMode === 'FIRST_PERSON') {
      this.camera.position.copy(pivot);
      const lookDir = new THREE.Vector3(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        Math.sin(this.pitch),
        -Math.cos(this.yaw) * Math.cos(this.pitch),
      );
      this.camera.lookAt(pivot.clone().add(lookDir));
      return;
    }

    // 3rd-person cinematic over-shoulder camera looking forward & upward across island skyline!
    const desiredDist = this.inBuildingId ? 4.4 : 8.2;
    const camElev = this.inBuildingId ? 1.35 : 2.15;
    const camDir = new THREE.Vector3(
      Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.max(0.06, (camElev / desiredDist) - Math.sin(this.pitch) * 0.45),
      Math.cos(this.yaw) * Math.cos(this.pitch),
    ).normalize();

    let finalDist = desiredDist;
    if (this.obstacleMeshes.length) {
      this.raycaster.set(pivot, camDir);
      this.raycaster.far = desiredDist;
      const hits = this.raycaster.intersectObjects(this.obstacleMeshes, false);
      if (hits.length && hits[0].distance < finalDist - 0.35) {
        finalDist = Math.max(1.35, hits[0].distance - 0.35);
      }
    }

    this.camera.position.copy(pivot).addScaledVector(camDir, finalDist);
    const lookDist = this.inBuildingId ? 6.0 : 28.0;
    const lookY = this.inBuildingId ? pivot.y - 0.15 : pivot.y + 3.2 + Math.sin(this.pitch) * 8.0;
    this.camera.lookAt(
      pivot.x - Math.sin(this.yaw) * lookDist,
      lookY,
      pivot.z - Math.cos(this.yaw) * lookDist,
    );
  }

  getPose() {
    return {
      x: Number(this.pos.x.toFixed(2)),
      y: Number(this.pos.y.toFixed(2)),
      z: Number(this.pos.z.toFixed(2)),
      yaw: Number(this.yaw.toFixed(3)),
      viewMode: this.viewMode,
      styleId: this.styleId,
      isSitting: this.isSitting,
      inBuildingId: this.inBuildingId,
      gamepadApiSupported: typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function',
      gamepadConnected: this.gamepadConnected,
    };
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.domElement.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
  }
}
