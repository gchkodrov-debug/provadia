/**
 * PROVADIA OPERATION IMPERIAL ARCHIPELAGO (v33.0.0-rc1)
 * §08 COMPLETE RESIDENTIAL OWNERSHIP & INTERACTIVE FURNISHING SYSTEM
 *
 * Works across ALL 30 Imperial Archipelago Residences AND existing Free Homes (WA13 Home).
 * Features:
 *   - Select, Pick Up, Move (grid/free), Rotate, Place, Return to Inventory
 *   - Material & Color customization per piece
 *   - Room preset rearrangement, Preview Mode, Undo/Redo stack, Restore previous layout
 *   - Multiple named saved layouts per property
 *   - Real AABB collision & 2.4m doorway-clearance validation (never blocks entrances!)
 *   - Persistent storage surviving reload, sign-out/sign-in, and cross-property visits
 *   - Strict Owner vs Unauthorized Visitor permission lock (visitors view/sit only!)
 */

import { FURNITURE_CATALOG, getCatalogItem, buildFurnitureMeshV33, MATERIAL_PRESETS, COLOR_SWATCHES } from './provadia_furniture_catalog_v33.mjs';

const LS_KEY = 'provadia.archipelago.v33.furnishingLayouts';
const LS_INVENTORY_KEY = 'provadia.archipelago.v33.personalInventory';

function deepClone(v) { return JSON.parse(JSON.stringify(v)); }

function defaultStarterItems(propertyId) {
  return [
    { instanceId: `${propertyId}_sofa_1`, itemId: 'lr_sofa', x: -3.2, z: -2.4, rotY: 0, materialId: 'warm_walnut', colorHex: 0x234c78, active: true },
    { instanceId: `${propertyId}_table_1`, itemId: 'lr_coffee_table', x: -3.2, z: -0.9, rotY: 0, materialId: 'atlantean_marble', colorHex: 0xede6d8, active: true },
    { instanceId: `${propertyId}_rug_1`, itemId: 'lr_rug', x: -3.2, z: -1.4, rotY: 0, materialId: 'pearl_alabaster', colorHex: 0x234c78, active: true },
    { instanceId: `${propertyId}_hearth_1`, itemId: 'lr_fireplace', x: -5.4, z: -1.6, rotY: Math.PI / 2, materialId: 'atlantean_marble', colorHex: 0xede6d8, active: true },
    { instanceId: `${propertyId}_bed_1`, itemId: 'br_bed', x: 3.6, z: -2.6, rotY: 0, materialId: 'warm_walnut', colorHex: 0xede6d8, active: true },
    { instanceId: `${propertyId}_fridge_1`, itemId: 'kt_fridge', x: 5.2, z: 1.8, rotY: -Math.PI / 2, materialId: 'obsidian_slate', colorHex: 0x2a313c, active: true },
    { instanceId: `${propertyId}_dining_1`, itemId: 'kt_dining_set', x: 2.8, z: 2.0, rotY: 0, materialId: 'warm_walnut', colorHex: 0x6e482c, active: true },
    { instanceId: `${propertyId}_comp_1`, itemId: 'of_computer', x: -3.6, z: 2.3, rotY: Math.PI, materialId: 'obsidian_slate', colorHex: 0x2a313c, active: true },
    { instanceId: `${propertyId}_chand_1`, itemId: 'pr_chandelier', x: 0, z: -1.2, rotY: 0, materialId: 'orichalcum_gold', colorHex: 0xdcb252, active: true },
  ];
}

export class ProvadiaFurnishingEngineV33 {
  constructor({ sceneGroup, roomBounds, doorwayZone, onStateChange = () => {} }) {
    this.sceneGroup = sceneGroup;
    this.roomBounds = roomBounds || { minX: -6.2, maxX: 6.2, minZ: -4.4, maxZ: 4.4, floorY: 0.25 };
    this.doorwayZone = doorwayZone || { minX: -1.4, maxX: 1.4, minZ: 2.2, maxZ: 4.6 }; // 2.4m entrance clearance!
    this.onStateChange = onStateChange;

    this.propertyId = null;
    this.ownerId = null;
    this.actorId = null;
    this.collaborators = new Set();
    this.furnishingMode = false;
    this.previewMode = false;
    this.previewBackup = null;
    this.selectedInstanceId = null;

    this.items = [];
    this.undoStack = [];
    this.redoStack = [];
    this.savedLayouts = {}; // name -> items[]
    this.activeLayoutName = 'Default Residence';
    this.meshMap = new Map();
    this.inventory = this._loadInventory();
  }

  _loadStore() {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  _saveStore(store) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  _loadInventory() {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_INVENTORY_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (_) {}
    // Seed personal inventory with every catalog item (1 starter sample each for creative furnishing)
    return FURNITURE_CATALOG.map((item) => ({ itemId: item.id, qty: 2 }));
  }

  _saveInventory() {
    try {
      localStorage.setItem(LS_INVENTORY_KEY, JSON.stringify(this.inventory));
    } catch (_) {}
  }

  canModify(actorId = this.actorId) {
    if (!actorId) return false;
    return actorId === this.ownerId || this.collaborators.has(actorId);
  }

  setActor(actorId) {
    this.actorId = actorId;
    if (!this.canModify(actorId)) {
      this.furnishingMode = false;
      this.selectedInstanceId = null;
    }
    this.onStateChange(this.getState());
  }

  setOwnership(ownerId, collaborators = []) {
    this.ownerId = ownerId;
    this.collaborators = new Set(collaborators);
    if (!this.canModify(this.actorId)) {
      this.furnishingMode = false;
    }
    this.onStateChange(this.getState());
  }

  loadProperty({ propertyId, ownerId, actorId, collaborators = [], roomBounds, doorwayZone, sceneGroup }) {
    if (sceneGroup) this.sceneGroup = sceneGroup;
    if (roomBounds) this.roomBounds = roomBounds;
    if (doorwayZone) this.doorwayZone = doorwayZone;
    this.propertyId = propertyId;
    this.ownerId = ownerId;
    this.actorId = actorId;
    this.collaborators = new Set(collaborators);
    this.undoStack = [];
    this.redoStack = [];
    this.previewMode = false;
    this.previewBackup = null;
    this.selectedInstanceId = null;

    const store = this._loadStore();
    const rec = store[propertyId];
    if (rec && Array.isArray(rec.items)) {
      this.items = deepClone(rec.items);
      this.savedLayouts = deepClone(rec.savedLayouts || { 'Default Residence': rec.items });
      this.activeLayoutName = rec.activeLayoutName || 'Default Residence';
    } else {
      this.items = defaultStarterItems(propertyId);
      this.savedLayouts = { 'Default Residence': deepClone(this.items) };
      this.activeLayoutName = 'Default Residence';
      this._persist();
    }
    this.rebuildMeshes();
    this.onStateChange(this.getState());
  }

  _persist() {
    if (!this.propertyId || this.previewMode) return;
    const store = this._loadStore();
    store[this.propertyId] = {
      propertyId: this.propertyId,
      ownerId: this.ownerId,
      activeLayoutName: this.activeLayoutName,
      savedLayouts: this.savedLayouts,
      items: this.items,
      updatedAtUtc: new Date().toISOString(),
    };
    this._saveStore(store);
  }

  _pushUndo() {
    this.undoStack.push(deepClone(this.items));
    if (this.undoStack.length > 40) this.undoStack.shift();
    this.redoStack = [];
  }

  validatePlacement(candidate, ignoreInstanceId = null) {
    const spec = getCatalogItem(candidate.itemId);
    const cos = Math.abs(Math.cos(candidate.rotY || 0));
    const sin = Math.abs(Math.sin(candidate.rotY || 0));
    const halfW = (spec.w * cos + spec.d * sin) * 0.5;
    const halfD = (spec.w * sin + spec.d * cos) * 0.5;
    const minX = candidate.x - halfW;
    const maxX = candidate.x + halfW;
    const minZ = candidate.z - halfD;
    const maxZ = candidate.z + halfD;

    // 1. Inside interior bounds check
    if (minX < this.roomBounds.minX || maxX > this.roomBounds.maxX || minZ < this.roomBounds.minZ || maxZ > this.roomBounds.maxZ) {
      return { valid: false, reason: 'OUT_OF_ROOM_BOUNDS' };
    }
    // 2. Doorway clearance check (pass-through rugs allowed, solid furniture forbidden in entrance zone)
    if (!spec.passThrough && spec.id !== 'pr_chandelier') {
      const dz = this.doorwayZone;
      const blocksDoor = !(maxX <= dz.minX || minX >= dz.maxX || maxZ <= dz.minZ || minZ >= dz.maxZ);
      if (blocksDoor) return { valid: false, reason: 'BLOCKS_ENTRANCE_DOORWAY' };
    }
    // 3. Collision against existing non-passThrough furniture
    if (!spec.passThrough && spec.id !== 'pr_chandelier') {
      for (const other of this.items) {
        if (other.instanceId === ignoreInstanceId) continue;
        const oSpec = getCatalogItem(other.itemId);
        if (oSpec.passThrough || oSpec.id === 'pr_chandelier') continue;
        const oCos = Math.abs(Math.cos(other.rotY || 0));
        const oSin = Math.abs(Math.sin(other.rotY || 0));
        const oHW = (oSpec.w * oCos + oSpec.d * oSin) * 0.5;
        const oHD = (oSpec.w * oSin + oSpec.d * oCos) * 0.5;
        const overlap = !(maxX <= other.x - oHW + 0.06 || minX >= other.x + oHW - 0.06 || maxZ <= other.z - oHD + 0.06 || minZ >= other.z + oHD - 0.06);
        if (overlap) return { valid: false, reason: `COLLIDES_WITH_${other.itemId.toUpperCase()}` };
      }
    }
    return { valid: true, reason: 'OK' };
  }

  _requireOwner() {
    if (!this.canModify()) {
      return { ok: false, error: 'FORBIDDEN_VISITOR_READ_ONLY', message: 'Visitors may view and sit, but cannot modify the owner’s furnishings without collaborator permission.' };
    }
    return null;
  }

  setFurnishingMode(enabled) {
    if (enabled) {
      const denied = this._requireOwner();
      if (denied) return denied;
    }
    this.furnishingMode = Boolean(enabled);
    this.onStateChange(this.getState());
    return { ok: true, furnishingMode: this.furnishingMode };
  }

  setPreviewMode(enabled) {
    const denied = this._requireOwner();
    if (denied) return denied;
    if (enabled && !this.previewMode) {
      this.previewBackup = deepClone(this.items);
      this.previewMode = true;
    } else if (!enabled && this.previewMode) {
      // Discard preview unless committed
      this.previewMode = false;
      if (this.previewBackup) {
        this.items = deepClone(this.previewBackup);
        this.previewBackup = null;
        this.rebuildMeshes();
      }
    }
    this.onStateChange(this.getState());
    return { ok: true, previewMode: this.previewMode };
  }

  commitPreview() {
    const denied = this._requireOwner();
    if (denied) return denied;
    this.previewMode = false;
    this.previewBackup = null;
    this._persist();
    this.onStateChange(this.getState());
    return { ok: true, committed: true };
  }

  selectItem(instanceId) {
    this.selectedInstanceId = instanceId;
    this.onStateChange(this.getState());
    return this.items.find((i) => i.instanceId === instanceId) || null;
  }

  placeNewItem(itemId, { x = 0, z = 0, rotY = 0, materialId, colorHex } = {}) {
    const denied = this._requireOwner();
    if (denied) return denied;
    const spec = getCatalogItem(itemId);
    const candidate = {
      instanceId: `${this.propertyId}_${itemId}_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`,
      itemId: spec.id,
      x: Number(x),
      z: Number(z),
      rotY: Number(rotY),
      materialId: materialId || spec.defaultMat,
      colorHex: colorHex ?? spec.defaultColor,
      active: true,
    };
    const check = this.validatePlacement(candidate);
    if (!check.valid) return { ok: false, error: check.reason };
    this._pushUndo();
    this.items.push(candidate);
    this.selectedInstanceId = candidate.instanceId;
    this._persist();
    this.rebuildMeshes();
    this.onStateChange(this.getState());
    return { ok: true, item: candidate };
  }

  moveItem(instanceId, dx, dz) {
    const denied = this._requireOwner();
    if (denied) return denied;
    const item = this.items.find((i) => i.instanceId === instanceId);
    if (!item) return { ok: false, error: 'NOT_FOUND' };
    const candidate = { ...item, x: Number((item.x + dx).toFixed(3)), z: Number((item.z + dz).toFixed(3)) };
    const check = this.validatePlacement(candidate, instanceId);
    if (!check.valid) return { ok: false, error: check.reason };
    this._pushUndo();
    item.x = candidate.x;
    item.z = candidate.z;
    this._persist();
    this.rebuildMeshes();
    this.onStateChange(this.getState());
    return { ok: true, item };
  }

  rotateItem(instanceId, deltaRad) {
    const denied = this._requireOwner();
    if (denied) return denied;
    const item = this.items.find((i) => i.instanceId === instanceId);
    if (!item) return { ok: false, error: 'NOT_FOUND' };
    const candidate = { ...item, rotY: Number((item.rotY + deltaRad).toFixed(4)) };
    const check = this.validatePlacement(candidate, instanceId);
    if (!check.valid) return { ok: false, error: check.reason };
    this._pushUndo();
    item.rotY = candidate.rotY;
    this._persist();
    this.rebuildMeshes();
    this.onStateChange(this.getState());
    return { ok: true, item };
  }

  customizeItem(instanceId, { materialId, colorHex }) {
    const denied = this._requireOwner();
    if (denied) return denied;
    const item = this.items.find((i) => i.instanceId === instanceId);
    if (!item) return { ok: false, error: 'NOT_FOUND' };
    this._pushUndo();
    if (materialId && MATERIAL_PRESETS[materialId]) item.materialId = materialId;
    if (Number.isFinite(colorHex)) item.colorHex = colorHex;
    this._persist();
    this.rebuildMeshes();
    this.onStateChange(this.getState());
    return { ok: true, item };
  }

  returnToInventory(instanceId) {
    const denied = this._requireOwner();
    if (denied) return denied;
    const idx = this.items.findIndex((i) => i.instanceId === instanceId);
    if (idx < 0) return { ok: false, error: 'NOT_FOUND' };
    this._pushUndo();
    const [removed] = this.items.splice(idx, 1);
    const invRow = this.inventory.find((x) => x.itemId === removed.itemId);
    if (invRow) invRow.qty += 1;
    else this.inventory.push({ itemId: removed.itemId, qty: 1 });
    this._saveInventory();
    if (this.selectedInstanceId === instanceId) this.selectedInstanceId = null;
    this._persist();
    this.rebuildMeshes();
    this.onStateChange(this.getState());
    return { ok: true, returnedItemId: removed.itemId };
  }

  undo() {
    const denied = this._requireOwner();
    if (denied) return denied;
    if (!this.undoStack.length) return { ok: false, error: 'NOTHING_TO_UNDO' };
    this.redoStack.push(deepClone(this.items));
    this.items = this.undoStack.pop();
    this._persist();
    this.rebuildMeshes();
    this.onStateChange(this.getState());
    return { ok: true, count: this.items.length };
  }

  redo() {
    const denied = this._requireOwner();
    if (denied) return denied;
    if (!this.redoStack.length) return { ok: false, error: 'NOTHING_TO_REDO' };
    this.undoStack.push(deepClone(this.items));
    this.items = this.redoStack.pop();
    this._persist();
    this.rebuildMeshes();
    this.onStateChange(this.getState());
    return { ok: true, count: this.items.length };
  }

  saveNamedLayout(name) {
    const denied = this._requireOwner();
    if (denied) return denied;
    const clean = String(name || '').trim().slice(0, 48);
    if (!clean) return { ok: false, error: 'EMPTY_LAYOUT_NAME' };
    this.savedLayouts[clean] = deepClone(this.items);
    this.activeLayoutName = clean;
    this._persist();
    this.onStateChange(this.getState());
    return { ok: true, layoutName: clean, layouts: Object.keys(this.savedLayouts) };
  }

  restoreNamedLayout(name) {
    const denied = this._requireOwner();
    if (denied) return denied;
    if (!this.savedLayouts[name]) return { ok: false, error: 'LAYOUT_NOT_FOUND' };
    this._pushUndo();
    this.items = deepClone(this.savedLayouts[name]);
    this.activeLayoutName = name;
    this._persist();
    this.rebuildMeshes();
    this.onStateChange(this.getState());
    return { ok: true, layoutName: name };
  }

  interactWithItem(instanceId) {
    const item = this.items.find((i) => i.instanceId === instanceId);
    if (!item) return { ok: false, error: 'NOT_FOUND' };
    const spec = getCatalogItem(item.itemId);
    const mesh = this.meshMap.get(instanceId);
    item.active = !item.active;
    if (mesh?.userData?.interactiveParts) {
      const p = mesh.userData.interactiveParts;
      if (spec.interaction === 'TOGGLE_LIGHT' || spec.interaction === 'TOGGLE_FIRE' || spec.interaction === 'BREW') {
        p.warmGlowMat.emissiveIntensity = item.active ? 1.35 : 0.05;
      }
      if (spec.interaction === 'ACTIVATE_HOLOGRAM' || spec.interaction === 'OPEN_COMPUTER') {
        p.glowMat.emissiveIntensity = item.active ? 1.2 : 0.1;
        p.glowMat.opacity = item.active ? 0.9 : 0.28;
      }
      if (spec.interaction === 'OPEN_DOOR' && p.doors.length) {
        for (const d of p.doors) d.pivot.rotation.y = item.active ? d.dir * 1.15 : 0;
      }
    }
    return { ok: true, instanceId, itemId: item.itemId, interaction: spec.interaction, active: item.active };
  }

  rebuildMeshes() {
    if (!this.sceneGroup) return;
    while (this.sceneGroup.children.length) {
      const ch = this.sceneGroup.children.pop();
      ch.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
    }
    this.meshMap.clear();
    const baseY = this.roomBounds.floorY || 0.25;
    for (const item of this.items) {
      const mesh = buildFurnitureMeshV33(item.itemId, {
        materialId: item.materialId,
        colorHex: item.colorHex,
        active: item.active !== false,
      });
      mesh.position.set(item.x, baseY, item.z);
      mesh.rotation.y = item.rotY || 0;
      mesh.userData.instanceId = item.instanceId;
      this.sceneGroup.add(mesh);
      this.meshMap.set(item.instanceId, mesh);
    }
  }

  tick(dt) {
    for (const mesh of this.meshMap.values()) {
      const p = mesh.userData?.interactiveParts;
      if (p?.spinners?.length) {
        for (const sp of p.spinners) sp.rotation.y += dt * 0.7;
      }
    }
  }

  getCollisionBoxes() {
    const out = [];
    for (const item of this.items) {
      const spec = getCatalogItem(item.itemId);
      if (spec.passThrough || spec.id === 'pr_chandelier') continue;
      out.push({
        instanceId: item.instanceId,
        itemId: item.itemId,
        minX: item.x - spec.w * 0.45,
        maxX: item.x + spec.w * 0.45,
        minZ: item.z - spec.d * 0.45,
        maxZ: item.z + spec.d * 0.45,
        sittable: spec.interaction === 'SIT',
        x: item.x,
        z: item.z,
        rotY: item.rotY || 0,
      });
    }
    return out;
  }

  getState() {
    return {
      propertyId: this.propertyId,
      ownerId: this.ownerId,
      actorId: this.actorId,
      canModify: this.canModify(),
      furnishingMode: this.furnishingMode,
      previewMode: this.previewMode,
      selectedInstanceId: this.selectedInstanceId,
      activeLayoutName: this.activeLayoutName,
      savedLayoutNames: Object.keys(this.savedLayouts),
      undoCount: this.undoStack.length,
      redoCount: this.redoStack.length,
      items: deepClone(this.items),
      catalogCount: FURNITURE_CATALOG.length,
      materials: Object.values(MATERIAL_PRESETS),
      swatches: COLOR_SWATCHES,
    };
  }
}
