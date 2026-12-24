// /v77-hypercity/v79_hyper_object_pickup_and_placement_engine.mjs
// PROVADIA v79.0.0-LIVE — Section 13 & 27 Shield 6:
// Physical 3D Hyper-Object AI Build 4-Choice Delivery Modal, [G] Pick-Up/Carry Into Glass Elevators,
// WALL-Mirror Flush Reflection Snap & FLOOR-Slab Snap, [I] 3D Citizen Backpack, & Cloud-State Sync.
// A PROVADIA Production.

const OBJECTS_STORAGE_KEY = 'provadia_v79_placed_and_backpack_objects_v1';
const API_BASE = (typeof location !== 'undefined' && (location.hostname === 'provadiacoin.com' || location.hostname.endsWith('.github.io')))
  ? 'https://api.provadiacoin.com'
  : '';

export function mountV79HyperObjectPickupAndPlacement(THREE, scene, camera, playerState, zoningApi) {
  const state = loadObjectState();
  const placedGroup = new THREE.Group();
  placedGroup.name = 'V79_CITIZEN_PLACED_HYPER_OBJECTS';
  scene.add(placedGroup);

  const placedMeshes = new Map();
  let carriedItem = null;

  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c85b, metalness: 0.92, roughness: 0.16 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, metalness: 0.08, roughness: 0.22 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, metalness: 0.12, roughness: 0.42 });
  const mirrorGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeafbff,
    metalness: 1.0,
    roughness: 0.015,
    reflectivity: 1.0,
    clearcoat: 1.0
  });

  function buildProceduralHyperObjectMesh(spec) {
    const g = new THREE.Group();
    const kind = String(spec.category || spec.prompt || spec.title || 'table').toLowerCase();

    if (kind.includes('mirror')) {
      spec.mountType = 'WALL';
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 14, 48), goldMat);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.79, 48), mirrorGlassMat);
      glass.position.z = 0.02;
      const backing = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.04, 36), walnutMat);
      backing.rotation.x = Math.PI / 2;
      backing.position.z = -0.02;
      const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldMat);
      crown.position.set(0, 0.98, 0.02);
      g.add(frame, glass, backing, crown);
    } else if (kind.includes('chair') || kind.includes('throne')) {
      spec.mountType = 'FLOOR';
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.62), walnutMat);
      seat.position.y = 0.48;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.08), goldMat);
      back.position.set(0, 0.84, -0.27);
      g.add(seat, back);
      [[-0.26, -0.26], [0.26, -0.26], [-0.26, 0.26], [0.26, 0.26]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.48, 10), goldMat);
        leg.position.set(lx, 0.24, lz);
        g.add(leg);
      });
    } else {
      spec.mountType = 'FLOOR';
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.92, 0.09, 32), marbleMat);
      top.position.y = 0.78;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.03, 10, 48), goldMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.78;
      [[-0.54, -0.54], [0.54, -0.54], [-0.54, 0.54], [0.54, 0.54]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.75, 12), goldMat);
        leg.position.set(lx, 0.375, lz);
        g.add(leg);
      });
      g.add(top, rim);
    }

    g.userData.hyperObjectId = spec.objectId;
    return g;
  }

  function hydratePlacedObjects() {
    placedGroup.clear();
    placedMeshes.clear();
    for (const rec of state.placed) {
      const mesh = buildProceduralHyperObjectMesh(rec);
      mesh.position.set(rec.x, rec.y, rec.z);
      mesh.rotation.set(0, rec.rotY || 0, 0);
      placedGroup.add(mesh);
      placedMeshes.set(rec.objectId, { record: rec, mesh });
    }
  }
  hydratePlacedObjects();

  function openNewlyBuiltObjectDeliveryPrompt(rawSpec = {}) {
    const rawKind = String(rawSpec.category || rawSpec.objectKind || rawSpec.prompt || rawSpec.title || 'table').toLowerCase();
    const isMirror = rawKind.includes('mirror');
    const isChair = rawKind.includes('chair') || rawKind.includes('throne');
    const record = {
      objectId: 'OBJ-' + Date.now().toString(36).toUpperCase(),
      title: rawSpec.title || (isMirror ? 'Ornate 24k-Gold & Sapphire Wall Mirror' : (isChair ? 'Sculpted Walnut & 24k-Gold Sovereign Chair' : 'Calacatta Marble & 24k-Gold 5-Part Table')),
      category: isMirror ? 'mirror' : (isChair ? 'chair' : 'table'),
      mountType: isMirror ? 'WALL' : 'FLOOR',
      ownerPassport: (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('provadia_citizen_passport')) || 'CITIZEN-PASSPORT',
      createdUsdCost: 0,
      x: playerState.position.x,
      y: playerState.position.y,
      z: playerState.position.z - 2.2,
      rotY: 0
    };

    showFourChoiceDeliveryModal(record);
    return record;
  }

  function startCarryingObject(record) {
    if (carriedItem) dropOrBoltCarriedObject();
    const existing = placedMeshes.get(record.objectId);
    if (existing) {
      placedGroup.remove(existing.mesh);
      placedMeshes.delete(record.objectId);
      state.placed = state.placed.filter((p) => p.objectId !== record.objectId);
    }
    state.backpack = state.backpack.filter((b) => b.objectId !== record.objectId);

    const mesh = buildProceduralHyperObjectMesh(record);
    scene.add(mesh);
    carriedItem = { record, mesh, rotYOffset: record.rotY || 0, wallDist: 2.2 };
    saveObjectState(state);
  }

  function pickUpNearestOwnedObject() {
    if (carriedItem) return dropOrBoltCarriedObject();
    let best = null;
    let bestD = 6.5;
    for (const entry of placedMeshes.values()) {
      const d = Math.hypot(
        playerState.position.x - entry.record.x,
        playerState.position.y - entry.record.y,
        playerState.position.z - entry.record.z
      );
      if (d < bestD) {
        bestD = d;
        best = entry.record;
      }
    }
    if (best) {
      // Section 28.5 Multiplayer Owner-Signature Anti-Grief Firewall
      const activeOwner = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('provadia_citizen_passport')) || 'CITIZEN-PASSPORT';
      if (best.ownerPassport && best.ownerPassport !== 'CITIZEN_PASSPORT_ACTIVE' && best.ownerPassport !== activeOwner) {
        notifyPlacementBanner('OWNER ANTI-GRIEF LOCK: Only the Citizen Passport owner of this room may move placed furniture.');
        return { pickedUp: false, antiGriefBlocked: true };
      }
      startCarryingObject(best);
      return { pickedUp: true, object: best };
    }
    return { pickedUp: false };
  }

  function dropOrBoltCarriedObject() {
    if (!carriedItem) return { placed: false };
    const { record, mesh } = carriedItem;

    const perm = zoningApi ? zoningApi.canCitizenPlaceObjectAt(mesh.position.x, mesh.position.y, mesh.position.z) : { allowed: true };
    if (!perm.allowed) {
      scene.remove(mesh);
      state.backpack.push(record);
      carriedItem = null;
      saveObjectState(state);
      notifyPlacementBanner(`${perm.reason} — Saved '${record.title}' in your 3D Backpack [I]! Teleport to your Free WA13 Home or Owned WA26 Unit to place.`);
      return { placed: false, storedInBackpack: true, reason: perm.reason };
    }

    record.x = Number(mesh.position.x.toFixed(2));
    record.y = Number(mesh.position.y.toFixed(2));
    record.z = Number(mesh.position.z.toFixed(2));
    record.rotY = Number(mesh.rotation.y.toFixed(3));
    scene.remove(mesh);
    state.placed.push(record);
    carriedItem = null;
    saveObjectState(state);
    hydratePlacedObjects();
    notifyPlacementBanner(`Placed & Bolted '${record.title}' (${record.mountType} SNAP). Point & press [G] anytime to pick up and move!`);
    return { placed: true, object: record };
  }

  function storeCarriedInBackpack() {
    if (!carriedItem) return;
    scene.remove(carriedItem.mesh);
    state.backpack.push(carriedItem.record);
    carriedItem = null;
    saveObjectState(state);
    notifyPlacementBanner('Stored in your 3D Citizen Backpack [I]. Carry it into any Glass Elevator or Home!');
  }

  function openBackpackDrawer() {
    if (typeof document === 'undefined') return;
    const old = document.getElementById('v79-backpack-modal');
    if (old) { old.remove(); return; }
    const modal = document.createElement('div');
    modal.id = 'v79-backpack-modal';
    modal.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9810;width:380px;max-width:92vw;background:rgba(7,11,20,0.97);border:1.5px solid #00e5ff;border-radius:14px;padding:15px;color:#f6f1e7;font:12px/1.45 system-ui,sans-serif;box-shadow:0 22px 58px rgba(0,0,0,0.88);';
    const itemsHtml = state.backpack.length
      ? state.backpack.map((b, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:#0d1424;border-radius:8px;margin-bottom:6px;"><span><b>${b.title}</b> (${b.mountType})</span><button data-idx="${i}" class="v79-bp-take" type="button" style="background:#f5c85b;color:#050505;border:0;border-radius:6px;padding:4px 9px;font-weight:800;cursor:pointer;font-size:10.5px;">HOLD [G]</button></div>`).join('')
      : '<div style="color:#94a3b8;">Your 3D Backpack is empty. Ask Model #1 or Model #2 to "build me a 3D table" or "build me an ornate golden mirror" at $0.00!</div>';
    modal.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><strong style="color:#00e5ff;">🎒 3D CITIZEN BACKPACK [I] (${state.backpack.length})</strong><button id="v79-bp-close" type="button" style="background:#172136;color:#fff;border:1px solid #00e5ff;border-radius:6px;padding:3px 8px;cursor:pointer;">✕</button></div>${itemsHtml}`;
    document.body.appendChild(modal);
    modal.querySelector('#v79-bp-close').onclick = () => modal.remove();
    modal.querySelectorAll('.v79-bp-take').forEach((btn) => {
      btn.onclick = () => {
        const item = state.backpack[Number(btn.getAttribute('data-idx'))];
        modal.remove();
        if (item) startCarryingObject(item);
      };
    });
  }

  function updateCarriedObjectFrame() {
    if (!carriedItem) return;
    const forward = new THREE.Vector3(0, 0, -1);
    if (camera) camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
    forward.normalize();

    const targetX = playerState.position.x + forward.x * 2.35;
    const targetZ = playerState.position.z + forward.z * 2.35;
    const targetY = carriedItem.record.mountType === 'WALL'
      ? playerState.position.y + 1.65
      : playerState.position.y;

    carriedItem.mesh.position.set(targetX, targetY, targetZ);
    carriedItem.mesh.rotation.y = Math.atan2(-forward.x, -forward.z) + carriedItem.rotYOffset;
  }

  function showFourChoiceDeliveryModal(record) {
    if (typeof document === 'undefined') return;
    const old = document.getElementById('v79-object-delivery-modal');
    if (old) old.remove();

    const ownedHomes = zoningApi ? zoningApi.getCitizenOwnedProperties() : [
      { parcelId: 'WA13-FREE-HOME-01', title: 'Free WA13 Citizen Home #1 (Floor F4 Villa, $0)', spawn: { x: 24, y: 32, z: -240 } },
      { parcelId: 'WA13-FREE-HOME-02', title: 'Free WA13 Citizen Home #2 (Waterfall Suite, $0)', spawn: { x: -818, y: 22, z: 0 } }
    ];

    const modal = document.createElement('div');
    modal.id = 'v79-object-delivery-modal';
    modal.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9800;width:400px;max-width:92vw;background:rgba(7,11,20,0.96);border:1.5px solid #f5c85b;border-radius:14px;padding:16px;color:#f6f1e7;font:12.5px/1.45 system-ui,sans-serif;box-shadow:0 20px 55px rgba(0,0,0,0.85);backdrop-filter:blur(18px);';
    modal.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
        <div style="color:#f5c85b;font-weight:800;font-size:13.5px;">3D HYPER-OBJECT READY ($0.00 FREE)</div>
        <button id="v79-deliv-x" type="button" style="background:none;border:1px solid #f5c85b;color:#f5c85b;border-radius:6px;padding:1px 7px;cursor:pointer;">✕</button>
      </div>
      <div style="color:#00e5ff;font-size:12px;margin-bottom:10px;">Built: <b>${record.title}</b> (${record.mountType} AUTO-SNAP) — Where would you like it?</div>
      <div style="display:flex;flex-direction:column;gap:7px;">
        <button id="v79-deliv-here" type="button" style="background:linear-gradient(135deg,#f5c85b,#c9972b);color:#050505;border:0;border-radius:8px;padding:9px;font-weight:800;cursor:pointer;text-align:left;">1. Pick Up &amp; Place Right Here in Front of Me ([G] Move / [Q/E] Rotate)</button>
        <div style="display:flex;gap:6px;">
          <select id="v79-deliv-home-sel" style="flex:1;background:#0d1424;color:#f5c85b;border:1px solid rgba(245,200,91,0.45);border-radius:8px;padding:7px;font-size:11.5px;"></select>
          <button id="v79-deliv-home-btn" type="button" style="background:#0d1b2e;color:#00e5ff;border:1px solid #00e5ff;border-radius:8px;padding:7px 10px;font-weight:700;cursor:pointer;">2. Deliver &amp; Go</button>
        </div>
        <button id="v79-deliv-pack" type="button" style="background:#131c2e;color:#f6f1e7;border:1px solid rgba(245,200,91,0.35);border-radius:8px;padding:8px;font-weight:700;cursor:pointer;text-align:left;">3. Put in My 3D Citizen Backpack [I] (Carry Into Any Elevator / Room Later)</button>
        <button id="v79-deliv-sell" type="button" style="background:#13261d;color:#7ef29d;border:1px solid #2ea043;border-radius:8px;padding:8px;font-weight:700;cursor:pointer;text-align:left;">4. Display For Sale in My Storefront / Marketplace (80% Golden Wall Creator Split)</button>
      </div>
    `;
    document.body.appendChild(modal);

    const sel = modal.querySelector('#v79-deliv-home-sel');
    ownedHomes.forEach((h, i) => {
      const o = document.createElement('option');
      o.value = String(i);
      o.textContent = h.title;
      sel.appendChild(o);
    });

    modal.querySelector('#v79-deliv-x').onclick = () => modal.remove();
    modal.querySelector('#v79-deliv-here').onclick = () => {
      modal.remove();
      startCarryingObject(record);
    };
    modal.querySelector('#v79-deliv-home-btn').onclick = () => {
      const targetHome = ownedHomes[Number(sel.value)] || ownedHomes[0];
      modal.remove();
      playerState.position.set(targetHome.spawn.x, targetHome.spawn.y, targetHome.spawn.z);
      startCarryingObject(record);
      notifyPlacementBanner(`Teleported into ${targetHome.title} holding '${record.title}' — aim & press Enter to place!`);
    };
    modal.querySelector('#v79-deliv-pack').onclick = () => {
      modal.remove();
      state.backpack.push(record);
      saveObjectState(state);
      notifyPlacementBanner(`Saved '${record.title}' in your 3D Backpack (press [I] anytime to pull it out and place)!`);
    };
    modal.querySelector('#v79-deliv-sell').onclick = () => {
      modal.remove();
      record.listedForSale = true;
      state.backpack.push(record);
      saveObjectState(state);
      notifyPlacementBanner(`Listed '${record.title}' on your Citizen Storefront Showcase (80% Creator / 20% Golden Wall)!`);
    };
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', (ev) => {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      if (ev.code === 'KeyG') pickUpNearestOwnedObject();
      if (ev.code === 'KeyI') openBackpackDrawer();
      if (carriedItem && ev.code === 'KeyQ') carriedItem.rotYOffset -= Math.PI / 12;
      if (carriedItem && ev.code === 'KeyE') carriedItem.rotYOffset += Math.PI / 12;
      if (carriedItem && ev.code === 'Enter') dropOrBoltCarriedObject();
      if (carriedItem && ev.code === 'KeyB') storeCarriedInBackpack();
    });
  }

  return {
    openNewlyBuiltObjectDeliveryPrompt,
    startCarryingObject,
    pickUpNearestOwnedObject,
    dropOrBoltCarriedObject,
    storeCarriedInBackpack,
    openBackpackDrawer,
    updateCarriedObjectFrame,
    getCarriedItem: () => carriedItem,
    getInventorySnapshot: () => ({ placedCount: state.placed.length, backpackCount: state.backpack.length, placed: state.placed, backpack: state.backpack })
  };
}

function notifyPlacementBanner(msg) {
  if (typeof document === 'undefined') return;
  let el = document.getElementById('v79-placement-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'v79-placement-toast';
    el.style.cssText = 'position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:9750;background:rgba(7,11,20,0.94);border:1px solid #00e5ff;color:#f6f1e7;padding:8px 14px;border-radius:10px;font:12px system-ui,sans-serif;max-width:86vw;text-align:center;';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.style.display = 'none'; }, 5200);
}

function loadObjectState() {
  const def = { placed: [], backpack: [] };
  if (typeof localStorage === 'undefined') return def;
  try {
    const raw = localStorage.getItem(OBJECTS_STORAGE_KEY);
    return raw ? { ...def, ...JSON.parse(raw) } : def;
  } catch (_) {
    return def;
  }
}

function saveObjectState(st) {
  if (typeof localStorage !== 'undefined') {
    try { localStorage.setItem(OBJECTS_STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
  }
  // Async Cloud-State Sync (Section 27 Shield 6)
  if (typeof fetch !== 'undefined') {
    const passportId = (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('provadia_citizen_passport')) || 'CITIZEN-DEFAULT';
    fetch(API_BASE + '/api/citizen/cloud-state/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Citizen-Passport': passportId },
      body: JSON.stringify({ passportId, placedObjects: st.placed, backpack: st.backpack }),
    }).catch(() => {});
  }
}
