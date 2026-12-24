// AUTHORED BY GEMINI — IN-WORLD TWO-MODEL BRAIN 3D HOLOGRAM LAUNCHER (2026-12-23)
// File: /v77-hypercity/dual_brain_hologram_matrix.mjs
// Projects 248 Golden Architect Orbs above Model #1's Brain & 247 Sapphire-Emerald Forge Orbs above Model #2's Brain
// Zero page navigation until citizen clicks [OPEN LIVING BOOK WORKSTATION] on a specific software orb.

export function attachDualBrainHologramMatrix({ THREE, scene, camera, renderer, model1CyborgMesh, model2CyborgMesh, all495Catalog }) {
  const holoRoot = new THREE.Group();
  holoRoot.name = 'PROVADIA_DUAL_BRAIN_HOLOGRAM_CONSTELLATION';
  scene.add(holoRoot);

  const API_BASE = (location.hostname === 'provadiacoin.com' || location.hostname.endsWith('.github.io'))
    ? 'https://api.provadiacoin.com'
    : '';

  // Restore saved camera XYZ if returning from a Living Book Workstation
  try {
    const savedCam = sessionStorage.getItem('provadia_return_camera_xyz');
    if (savedCam) {
      const arr = JSON.parse(savedCam);
      if (Array.isArray(arr) && arr.length === 3 && arr.every(Number.isFinite)) {
        camera.position.fromArray(arr);
      }
      sessionStorage.removeItem('provadia_return_camera_xyz');
    }
  } catch {}

  function addCraniumCrown(cyborg, hexColor, brainKey, label) {
    if (!cyborg) return null;
    const crownGeo = new THREE.TorusGeometry(0.22, 0.018, 16, 48);
    const crownMat = new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.88 });
    const crown = new THREE.Mesh(crownGeo, crownMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 1.88, 0);
    crown.userData = { isModelBrainTrigger: true, brainKey, label };
    cyborg.add(crown);
    return crown;
  }

  const m1Crown = addCraniumCrown(model1CyborgMesh, 0xE4C65B, 'M1', 'CLICK BRAIN • 248 ARCHITECT & ENTERPRISE SOFTWARES');
  const m2Crown = addCraniumCrown(model2CyborgMesh, 0x00E5FF, 'M2', 'CLICK BRAIN • 247 CODER, ROBOTICS, 3D & WEB3 SOFTWARES');

  // Split 495 softwares cleanly across the Two Brains visually (both models remain 100% wired to all 495 on :4575)
  const m1Softwares = all495Catalog.slice(0, 248);
  const m2Softwares = all495Catalog.slice(248, 495);

  const RING_LABELS = {
    M1: [
      '1: Living Books/Legal/OJK',
      '2: Creator/8D Audio/Film',
      '3: Centaur OLAP/ERP/SaaS',
      '4: Civil Arch/Health/Energy',
      '5: Cyber Shield/Defense'
    ],
    M2: [
      '1: Factories/AST/Linux',
      '2: Robotics/Aero/Auto-Rail',
      '3: 3D/WebXR/Avatars',
      '4: Silicon EDA/Math/Quantum',
      '5: Web3/Mint/Institutional'
    ]
  };

  let activeRingGroup = null;
  let activeBrainKey = 'M1';

  // Floating In-Room Hologram Filter & Ring Browser HUD (Zero Page Navigation)
  const browserHud = document.createElement('div');
  browserHud.id = 'dualBrainHoloHud';
  browserHud.style.cssText = 'position:fixed;right:16px;top:64px;width:368px;max-width:calc(100vw - 32px);max-height:calc(100vh - 135px);padding:13px;background:rgba(5,5,8,0.94);border:1.5px solid #E4C65B;border-radius:13px;color:#F6F1E3;z-index:9998;display:none;backdrop-filter:blur(18px);font-family:Inter,sans-serif;box-shadow:0 20px 52px rgba(0,0,0,0.9);overflow-y:auto;';
  document.body.appendChild(browserHud);

  // Floating In-Air #050505 Living-Book Hologram Preview Card (Zero Page Reload)
  const card = document.createElement('div');
  card.id = 'inAirHoloInspector';
  card.style.cssText = 'position:fixed;right:16px;bottom:58px;width:368px;max-width:calc(100vw - 32px);padding:14px;background:rgba(5,5,5,0.95);border:1.5px solid #E4C65B;border-radius:13px;color:#F6F1E3;z-index:9999;display:none;backdrop-filter:blur(18px);font-family:Inter,sans-serif;box-shadow:0 18px 48px rgba(0,0,0,0.92);';
  document.body.appendChild(card);

  function sanitizeSkuFile(sku) {
    return String(sku || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  }

  function renderBrainBrowserHud(brainKey, ringFilter = -1, query = '') {
    activeBrainKey = brainKey;
    const list = brainKey === 'M1' ? m1Softwares : m2Softwares;
    const accent = brainKey === 'M1' ? '#E4C65B' : '#00E5FF';
    const qLow = query.trim().toLowerCase();
    const filtered = list.filter((sw, idx) => {
      if (ringFilter >= 0 && (idx % 5) !== ringFilter) return false;
      if (qLow && !`${sw.sku} ${sw.title} ${sw.lane || ''}`.toLowerCase().includes(qLow)) return false;
      return true;
    });

    browserHud.style.display = 'block';
    browserHud.style.borderColor = accent;
    browserHud.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
        <div>
          <div style="font-size:9.5px;letter-spacing:0.14em;color:${accent};font-weight:800;">
            ${brainKey === 'M1' ? 'M1 ARCHITECT BRAIN • 248 SOFTWARES' : 'M2 FORGE BRAIN • 247 SOFTWARES'}
          </div>
          <div style="font-size:12.5px;font-weight:800;">In-Room 5-Ring 3D Hologram Constellation</div>
        </div>
        <div style="display:flex;gap:4px;">
          <button id="btnHoloSwitchBrain" style="padding:5px 8px;background:rgba(228,198,91,0.16);color:${accent};border:1px solid ${accent};border-radius:6px;font-size:9.5px;font-weight:800;cursor:pointer;">
            SWITCH TO ${brainKey === 'M1' ? 'M2 (247)' : 'M1 (248)'}
          </button>
          <button id="btnHoloCloseHud" style="padding:5px 8px;background:#111;color:#E4C65B;border:1px solid rgba(228,198,91,0.4);border-radius:6px;font-size:10px;cursor:pointer;">✕</button>
        </div>
      </div>
      <input id="inpHoloFilter" value="${query.replace(/"/g, '&quot;')}" placeholder="Filter ${list.length} brain tools by SKU or domain..." style="width:100%;padding:7px 9px;background:#0a0b10;color:#fff;border:1px solid rgba(228,198,91,0.35);border-radius:7px;font-size:11px;margin-bottom:7px;">
      <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">
        <button class="holo-ring-tab" data-ring="-1" style="padding:3px 7px;border-radius:5px;font-size:9.5px;font-weight:700;cursor:pointer;background:${ringFilter===-1?accent:'rgba(255,255,255,0.06)'};color:${ringFilter===-1?'#050505':'#ddd'};border:none;">ALL (${list.length})</button>
        ${RING_LABELS[brainKey].map((lbl, rIdx) => `<button class="holo-ring-tab" data-ring="${rIdx}" style="padding:3px 7px;border-radius:5px;font-size:9.5px;font-weight:700;cursor:pointer;background:${ringFilter===rIdx?accent:'rgba(255,255,255,0.06)'};color:${ringFilter===rIdx?'#050505':'#ddd'};border:none;">${lbl}</button>`).join('')}
      </div>
      <div style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">
        ${filtered.slice(0, 45).map((sw, i) => `
          <div class="holo-sw-row" data-idx="${i}" style="padding:6px 8px;border-radius:7px;background:rgba(255,255,255,0.04);border:1px solid rgba(228,198,91,0.2);cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div style="min-width:0;">
              <div style="font-size:10.5px;font-weight:800;color:#F3DC7A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${sw.sku} — ${sw.title}</div>
              <div style="font-size:9.5px;color:#94a3b8;">Skin ${sw.vid || sw.primaryVideoSku || 'Unique 240f'} • ${sw.priceFormattedUsd || '$' + (sw.priceUsd || 149)}</div>
            </div>
            <span style="font-size:9.5px;font-weight:800;color:${accent};white-space:nowrap;">INSPECT →</span>
          </div>
        `).join('')}
      </div>
    `;

    browserHud.querySelector('#btnHoloCloseHud').onclick = () => {
      browserHud.style.display = 'none';
      if (activeRingGroup) { holoRoot.remove(activeRingGroup); activeRingGroup = null; }
    };
    browserHud.querySelector('#btnHoloSwitchBrain').onclick = () => {
      const nextB = brainKey === 'M1' ? 'M2' : 'M1';
      const mesh = nextB === 'M1' ? model1CyborgMesh : model2CyborgMesh;
      const wp = new THREE.Vector3();
      if (mesh) mesh.getWorldPosition(wp);
      projectBrainConstellation(nextB, wp);
    };
    const inp = browserHud.querySelector('#inpHoloFilter');
    inp.oninput = () => renderBrainBrowserHud(brainKey, ringFilter, inp.value);
    browserHud.querySelectorAll('.holo-ring-tab').forEach((b) => {
      b.onclick = () => renderBrainBrowserHud(brainKey, Number(b.dataset.ring), inp.value);
    });
    browserHud.querySelectorAll('.holo-sw-row').forEach((row) => {
      row.onclick = () => showSoftwareHologramCard(filtered[Number(row.dataset.idx)], brainKey);
    });
  }

  function projectBrainConstellation(brainKey = 'M1', anchorWorldPos = null) {
    if (activeRingGroup) holoRoot.remove(activeRingGroup);
    activeRingGroup = new THREE.Group();
    const pos = anchorWorldPos ? anchorWorldPos.clone() : new THREE.Vector3(0, 0, 10);
    if (!anchorWorldPos) {
      const targetMesh = brainKey === 'M1' ? model1CyborgMesh : model2CyborgMesh;
      if (targetMesh) targetMesh.getWorldPosition(pos);
    }
    activeRingGroup.position.copy(pos).add(new THREE.Vector3(0, 2.35, 0));

    const list = brainKey === 'M1' ? m1Softwares : m2Softwares;
    const ringColor = brainKey === 'M1' ? 0xE4C65B : 0x00E5FF;

    for (let ring = 0; ring < 5; ring++) {
      const radius = 0.75 + ring * 0.34;
      const ringItems = list.filter((_, idx) => idx % 5 === ring);
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.006, 8, 72),
        new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.46 })
      );
      torus.rotation.x = Math.PI / 2;
      activeRingGroup.add(torus);

      ringItems.forEach((sw, i) => {
        const angle = (i / Math.max(1, ringItems.length)) * Math.PI * 2;
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.044, 1),
          new THREE.MeshBasicMaterial({ color: ringColor })
        );
        orb.position.set(Math.cos(angle) * radius, (ring - 2) * 0.14, Math.sin(angle) * radius);
        orb.userData = { isSoftwareHoloOrb: true, software: sw, brainKey };
        activeRingGroup.add(orb);
      });
    }
    holoRoot.add(activeRingGroup);
    renderBrainBrowserHud(brainKey, -1, '');
    if (list[0]) showSoftwareHologramCard(list[0], brainKey);
    return activeRingGroup;
  }

  function showSoftwareHologramCard(sw, brainKey) {
    if (!sw) return;
    const safeSku = sanitizeSkuFile(sw.sku);
    const holoVidUrl = `${API_BASE}/vault-skins-495/${safeSku}/holo_preview.webm`;
    const posterUrl = `${API_BASE}/vault-skins-495/${safeSku}/frames/f_28.webp`;
    card.style.display = 'block';
    card.innerHTML = `
      <div style="font-size:10px;letter-spacing:0.14em;color:${brainKey === 'M1' ? '#E4C65B' : '#00E5FF'};font-weight:700;">
        ${brainKey === 'M1' ? 'MODEL #1 ARCHITECT BRAIN (248)' : 'MODEL #2 FORGE BRAIN (247)'} • IN-ROOM HOLOGRAM
      </div>
      <div style="font-family:Cinzel,serif;font-size:14.5px;font-weight:700;margin:4px 0 7px;">${sw.sku} — ${sw.title}</div>
      <div style="width:100%;height:132px;background:#050505;display:grid;place-items:center;margin-bottom:8px;overflow:hidden;border-radius:8px;">
        <video src="${holoVidUrl}" poster="${posterUrl}" autoplay loop muted playsinline style="width:100%;height:100%;object-fit:contain;mask-image:radial-gradient(ellipse 70% 68% at 50% 50%,#000 58%,transparent 98%);-webkit-mask-image:radial-gradient(ellipse 70% 68% at 50% 50%,#000 58%,transparent 98%);"></video>
      </div>
      <div style="font-size:11px;color:#A9A393;margin-bottom:10px;line-height:1.45;">
        1-to-1 Vault Skin: <strong style="color:#F3DC7A;">${sw.vid || sw.primaryVideoSku || 'Assigned Unique #050505 240f Master'}</strong> • ${sw.moduleCount || 36} Modules<br>
        Both Model #1 (:4681) &amp; Model #2 (:4682) 100% Connected • 100% FREE IN-CITY ($0.00 Forever)
      </div>
      <div style="display:flex;gap:8px;">
        <button id="btnLaunchLivingWorkstation" style="flex:1;padding:9px;background:linear-gradient(180deg,#E4C65B,#B78E1A);color:#050505;border:none;border-radius:7px;font-weight:800;font-size:11px;letter-spacing:0.06em;cursor:pointer;">
          OPEN LIVING BOOK WORKSTATION
        </button>
        <button id="btnCloseHoloCard" style="padding:9px 11px;background:#111;color:#E4C65B;border:1px solid #E4C65B;border-radius:7px;cursor:pointer;font-size:11px;">✕</button>
      </div>
    `;
    document.getElementById('btnLaunchLivingWorkstation').onclick = () => {
      sessionStorage.setItem('provadia_return_camera_xyz', JSON.stringify(camera.position.toArray()));
      window.location.href = `/softwares/app/${safeSku}.html`;
    };
    document.getElementById('btnCloseHoloCard').onclick = () => { card.style.display = 'none'; };
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  renderer.domElement.addEventListener('pointerdown', (ev) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const targets = [m1Crown, m2Crown, ...(activeRingGroup ? activeRingGroup.children : [])].filter(Boolean);
    const hits = raycaster.intersectObjects(targets, false);
    if (!hits.length) return;
    const hit = hits[0].object;
    if (hit.userData?.isModelBrainTrigger) {
      const worldPos = new THREE.Vector3();
      hit.parent.getWorldPosition(worldPos);
      projectBrainConstellation(hit.userData.brainKey, worldPos);
    } else if (hit.userData?.isSoftwareHoloOrb) {
      showSoftwareHologramCard(hit.userData.software, hit.userData.brainKey);
    }
  });

  // Gentle 60 FPS constellation rotation
  function tickConstellation() {
    if (activeRingGroup) activeRingGroup.rotation.y += 0.0035;
    requestAnimationFrame(tickConstellation);
  }
  requestAnimationFrame(tickConstellation);

  window.PROVADIA_BRAIN_HOLOGRAM = { m1Crown, m2Crown, projectBrainConstellation, showSoftwareHologramCard };
  return { m1Crown, m2Crown, projectBrainConstellation, showSoftwareHologramCard };
}
