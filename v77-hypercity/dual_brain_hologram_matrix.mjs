// IN-WORLD MODEL BRAIN 3D HOLOGRAM LAUNCHER + LIVE IN-DRAWER WORKING TOOL CONSOLE
// File: /v77-hypercity/dual_brain_hologram_matrix.mjs
// v78: projects the Model #1 (Architect) and Model #2 (Forge) tool constellations above each cyborg's brain.
// v80 (Section 3 fix): clicking ANY tool in [M1 BRAIN], [M2 BRAIN] or [TOOLS] now opens a LIVE working console right in
// the drawer — typed domain inputs from the solver's own schema (GET /api/all-softwares/schema/<sku>), a
// [▶ RUN LIVE TOOL NOW ($0.00 FREE)] button that POSTs to the real :4575 deterministic solver
// (/api/all-softwares/execute) and renders the computed results with measured server + round-trip times.
// No video-only preview cards, no film embeds (films live only in the Premiere Cinema theater), no paywall badges:
// every one of the catalog's tools is $0.00 free in-city. [M3 R1 BRAIN] is shown honestly as an UNTRAINED base model.
// A PROVADIA Production.

export function attachDualBrainHologramMatrix({ THREE, scene, camera, renderer, model1CyborgMesh, model2CyborgMesh, all495Catalog }) {
  const holoRoot = new THREE.Group();
  holoRoot.name = 'PROVADIA_DUAL_BRAIN_HOLOGRAM_CONSTELLATION';
  scene.add(holoRoot);

  const API_BASE = (location.hostname === 'provadiacoin.com' || location.hostname === 'www.provadiacoin.com' || location.hostname.endsWith('.github.io'))
    ? 'https://api.provadiacoin.com'
    : '';

  // Restore saved camera XYZ if returning from a Living Book Workstation
  try {
    const savedCam = sessionStorage.getItem('provadia_return_camera_xyz');
    if (savedCam) {
      const arr = JSON.parse(savedCam);
      if (Array.isArray(arr) && arr.length === 3 && arr.every(Number.isFinite)) camera.position.fromArray(arr);
      sessionStorage.removeItem('provadia_return_camera_xyz');
    }
  } catch {}

  const catalog = Array.isArray(all495Catalog) ? all495Catalog : [];
  const TOTAL = catalog.length;
  // Truthful split: use each package's assigned brain when the manifest provides it, otherwise halve the catalog.
  const hasBrainField = catalog.some((s) => typeof s.brain === 'string');
  const half = Math.ceil(TOTAL / 2);
  const m1Softwares = hasBrainField ? catalog.filter((s) => /^M1/i.test(s.brain || '')) : catalog.slice(0, half);
  const m2Softwares = hasBrainField ? catalog.filter((s) => !/^M1/i.test(s.brain || '')) : catalog.slice(half);
  const LISTS = { M1: m1Softwares, M2: m2Softwares, ALL: catalog };

  // Model #3 — represented honestly: local llama-server base model, NOT trained, LoRAs await a Founder "RunPod GO".
  const M3_FACTS = Object.freeze({
    label: 'MODEL #3 R1 BRAIN',
    baseModel: 'DeepSeek-R1-Distill-Qwen-1.5B (Q4_K_M GGUF)',
    localPort: 4683,
    trainingStatus: 'UNTRAINED BASE MODEL',
    plannedLoras: 511,
    loraStatus: 'Awaiting RunPod — not started, $0.00 spent'
  });

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const skuOf = (sw) => String(sw?.sku || sw?.skuId || sw?.code || '');
  const sanitizeSkuFile = (sku) => String(sku || '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const isMobile = () => window.innerWidth < 760;

  function addCraniumCrown(cyborg, hexColor, brainKey, label) {
    if (!cyborg) return null;
    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.018, 16, 48),
      new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 0.88 })
    );
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 1.88, 0);
    crown.userData = { isModelBrainTrigger: true, brainKey, label };
    cyborg.add(crown);
    return crown;
  }

  const m1Crown = addCraniumCrown(model1CyborgMesh, 0xE4C65B, 'M1', `CLICK BRAIN • ${m1Softwares.length} LIVE ARCHITECT & ENTERPRISE TOOLS`);
  const m2Crown = addCraniumCrown(model2CyborgMesh, 0x00E5FF, 'M2', `CLICK BRAIN • ${m2Softwares.length} LIVE CODER, ROBOTICS, 3D, NAVAL & WEB3 TOOLS`);

  const RING_LABELS = {
    M1: ['1: Living Books/Legal/OJK', '2: Creator/8D Audio/Film', '3: Centaur OLAP/ERP/SaaS', '4: Civil Arch/Health/Energy', '5: Cyber Shield/Defense'],
    M2: ['1: Factories/AST/Linux', '2: Robotics/Aero/Auto-Rail', '3: 3D/WebXR/Avatars', '4: Silicon EDA/Math/Quantum', '5: Web3/Mint/Naval']
  };
  const ACCENT = { M1: '#E4C65B', M2: '#00E5FF', M3: '#C084FC', ALL: '#7DF9C6' };
  const BRAIN_TITLE = {
    M1: `M1 ARCHITECT BRAIN • ${m1Softwares.length} LIVE TOOLS`,
    M2: `M2 FORGE BRAIN • ${m2Softwares.length} LIVE TOOLS`,
    ALL: `ALL ${TOTAL} LIVE TOOLS • $0.00 FREE`
  };

  let activeRingGroup = null;
  let activeBrainKey = 'M1';

  // Floating brain/tool browser (right, top)
  const browserHud = document.createElement('div');
  browserHud.id = 'dualBrainHoloHud';
  browserHud.style.cssText = 'position:fixed;right:16px;top:64px;width:368px;max-width:calc(100vw - 32px);max-height:calc(100vh - 135px);padding:13px;background:rgba(5,5,8,0.94);border:1.5px solid #E4C65B;border-radius:13px;color:#F6F1E3;z-index:9998;display:none;backdrop-filter:blur(18px);font-family:Inter,sans-serif;box-shadow:0 20px 52px rgba(0,0,0,0.9);overflow-y:auto;box-sizing:border-box;';
  document.body.appendChild(browserHud);

  // Live working tool console (left of the browser on desktop, bottom sheet on mobile)
  const card = document.createElement('div');
  card.id = 'inAirHoloInspector';
  document.body.appendChild(card);
  function layoutCard() {
    if (isMobile()) {
      card.style.cssText = 'position:fixed;left:8px;right:8px;bottom:58px;max-height:66vh;overflow-y:auto;padding:12px;background:rgba(5,5,5,0.96);border:1.5px solid #E4C65B;border-radius:13px;color:#F6F1E3;z-index:9999;backdrop-filter:blur(18px);font-family:Inter,sans-serif;box-shadow:0 18px 48px rgba(0,0,0,0.92);box-sizing:border-box;';
    } else {
      card.style.cssText = 'position:fixed;right:400px;top:64px;width:452px;max-width:calc(100vw - 432px);max-height:calc(100vh - 135px);overflow-y:auto;padding:14px;background:rgba(5,5,5,0.96);border:1.5px solid #E4C65B;border-radius:13px;color:#F6F1E3;z-index:9999;backdrop-filter:blur(18px);font-family:Inter,sans-serif;box-shadow:0 18px 48px rgba(0,0,0,0.92);box-sizing:border-box;';
    }
  }
  layoutCard();
  card.style.display = 'none';

  const btnCss = (accent, active) => `padding:4px 8px;border-radius:6px;font-size:9.5px;font-weight:800;cursor:pointer;border:1px solid ${accent};background:${active ? accent : 'rgba(255,255,255,0.05)'};color:${active ? '#050505' : accent};`;

  function brainTabs(current) {
    return ['M1', 'M2', 'M3', 'ALL'].map((k) => {
      const n = k === 'M3' ? 'R1' : LISTS[k].length;
      const lbl = k === 'ALL' ? `TOOLS (${n})` : `${k} (${n})`;
      return `<button class="holo-brain-tab" data-brain="${k}" style="${btnCss(ACCENT[k], current === k)}">${lbl}</button>`;
    }).join('');
  }

  function wireCommonHud(brainKey) {
    browserHud.querySelector('#btnHoloCloseHud').onclick = () => {
      browserHud.style.display = 'none';
      if (activeRingGroup) { holoRoot.remove(activeRingGroup); activeRingGroup = null; }
    };
    browserHud.querySelectorAll('.holo-brain-tab').forEach((b) => {
      b.onclick = () => projectBrainConstellation(b.dataset.brain);
    });
  }

  function renderM3Hud() {
    activeBrainKey = 'M3';
    const accent = ACCENT.M3;
    browserHud.style.display = 'block';
    browserHud.style.borderColor = accent;
    browserHud.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
        <div style="display:flex;gap:4px;flex-wrap:wrap;">${brainTabs('M3')}</div>
        <button id="btnHoloCloseHud" style="padding:5px 8px;background:#111;color:${accent};border:1px solid ${accent};border-radius:6px;font-size:10px;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:9.5px;letter-spacing:0.14em;color:${accent};font-weight:800;">${M3_FACTS.label}</div>
      <div style="font-size:13px;font-weight:800;margin:3px 0 8px;">${esc(M3_FACTS.baseModel)}</div>
      <div id="m3HonestStatus" style="padding:9px;border-radius:9px;border:1px solid rgba(192,132,252,0.55);background:rgba(192,132,252,0.08);font-size:11px;line-height:1.5;">
        <div><b style="color:#f0abfc;">Status:</b> ${M3_FACTS.trainingStatus} — runs on the local CPU llama-server (:${M3_FACTS.localPort}), not exposed publicly.</div>
        <div><b style="color:#f0abfc;">Specialist LoRAs:</b> ${M3_FACTS.plannedLoras} planned • ${M3_FACTS.loraStatus}.</div>
        <div><b style="color:#f0abfc;">What it does today:</b> nothing domain-specific; it is a general reasoning base model.</div>
      </div>
      <div style="font-size:11px;color:#A9A393;margin-top:9px;line-height:1.45;">
        The ${TOTAL} working tools do not depend on any model: each one is a deterministic solver on the :4575 hot bus.
        Open <b>TOOLS (${TOTAL})</b>, <b>M1</b> or <b>M2</b> and click any tool to run it live, free.
      </div>
    `;
    wireCommonHud('M3');
    card.style.display = 'none';
  }

  function renderBrainBrowserHud(brainKey, ringFilter = -1, query = '') {
    if (brainKey === 'M3') return renderM3Hud();
    activeBrainKey = brainKey;
    const list = LISTS[brainKey] || catalog;
    const accent = ACCENT[brainKey];
    const qLow = query.trim().toLowerCase();
    const filtered = list.filter((sw, idx) => {
      if (brainKey !== 'ALL' && ringFilter >= 0 && (idx % 5) !== ringFilter) return false;
      if (qLow && !`${skuOf(sw)} ${sw.title || ''} ${sw.lane || ''}`.toLowerCase().includes(qLow)) return false;
      return true;
    });
    const shown = filtered.slice(0, 60);

    browserHud.style.display = 'block';
    browserHud.style.borderColor = accent;
    const ringTabs = brainKey === 'ALL' ? '' : `
      <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">
        <button class="holo-ring-tab" data-ring="-1" style="${btnCss(accent, ringFilter === -1)}">ALL (${list.length})</button>
        ${RING_LABELS[brainKey].map((lbl, rIdx) => `<button class="holo-ring-tab" data-ring="${rIdx}" style="${btnCss(accent, ringFilter === rIdx)}">${esc(lbl)}</button>`).join('')}
      </div>`;
    browserHud.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
        <div style="display:flex;gap:4px;flex-wrap:wrap;">${brainTabs(brainKey)}</div>
        <button id="btnHoloCloseHud" style="padding:5px 8px;background:#111;color:${accent};border:1px solid ${accent};border-radius:6px;font-size:10px;cursor:pointer;">✕</button>
      </div>
      <div style="font-size:9.5px;letter-spacing:0.14em;color:${accent};font-weight:800;">${BRAIN_TITLE[brainKey]}</div>
      <div style="font-size:12px;font-weight:800;margin:2px 0 7px;">Click any tool → live working console ($0.00)</div>
      <a href="/softwares/333_evolution_engine_os.html" style="display:block;margin-bottom:7px;padding:6px 9px;border-radius:7px;background:rgba(212,175,55,0.13);border:1px solid rgba(247,223,139,0.55);color:#f7df8b;font-size:10px;font-weight:800;text-decoration:none;">⚙ #333 EVOLUTION 5-STAGE FACTORY OS (36/36 MODULES · $0.00 FREE) ↗</a>
      <input id="inpHoloFilter" value="${esc(query)}" placeholder="Filter ${list.length} tools by SKU, name or domain..." style="width:100%;box-sizing:border-box;padding:7px 9px;background:#0a0b10;color:#fff;border:1px solid rgba(228,198,91,0.35);border-radius:7px;font-size:11px;margin-bottom:7px;">
      ${ringTabs}
      <div style="font-size:9.5px;color:#94a3b8;margin-bottom:4px;">${filtered.length} match${filtered.length === 1 ? '' : 'es'}${filtered.length > shown.length ? ` • showing first ${shown.length} — type to narrow` : ''}</div>
      <div style="max-height:${isMobile() ? 170 : 260}px;overflow-y:auto;display:flex;flex-direction:column;gap:5px;">
        ${shown.map((sw, i) => `
          <div class="holo-sw-row" data-idx="${i}" style="padding:6px 8px;border-radius:7px;background:rgba(255,255,255,0.04);border:1px solid rgba(228,198,91,0.2);cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <div style="min-width:0;">
              <div style="font-size:10.5px;font-weight:800;color:#F3DC7A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(sw.title || skuOf(sw))}</div>
              <div style="font-size:9.5px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">$0.00 FREE • live solver • ${esc(String(sw.lane || '').replace(/^LANE_\d+_/, '').replace(/_/g, ' '))}</div>
            </div>
            <span style="font-size:9.5px;font-weight:800;color:${accent};white-space:nowrap;">▶ RUN</span>
          </div>`).join('')}
      </div>
    `;
    wireCommonHud(brainKey);
    const inp = browserHud.querySelector('#inpHoloFilter');
    inp.oninput = () => {
      const pos = inp.selectionStart;
      renderBrainBrowserHud(brainKey, ringFilter, inp.value);
      const again = browserHud.querySelector('#inpHoloFilter');
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch {} }
    };
    browserHud.querySelectorAll('.holo-ring-tab').forEach((b) => {
      b.onclick = () => renderBrainBrowserHud(brainKey, Number(b.dataset.ring), inp.value);
    });
    browserHud.querySelectorAll('.holo-sw-row').forEach((row) => {
      row.onclick = () => showSoftwareHologramCard(shown[Number(row.dataset.idx)], brainKey);
    });
  }

  function projectBrainConstellation(brainKey = 'M1', anchorWorldPos = null) {
    if (activeRingGroup) { holoRoot.remove(activeRingGroup); activeRingGroup = null; }
    if (brainKey === 'M3' || brainKey === 'ALL') {
      renderBrainBrowserHud(brainKey, -1, '');
      if (brainKey === 'ALL' && catalog[0] && !isMobile()) showSoftwareHologramCard(catalog[0], 'ALL');
      return null;
    }
    activeRingGroup = new THREE.Group();
    const pos = anchorWorldPos ? anchorWorldPos.clone() : new THREE.Vector3(0, 0, 10);
    if (!anchorWorldPos) {
      const targetMesh = brainKey === 'M1' ? model1CyborgMesh : model2CyborgMesh;
      if (targetMesh) targetMesh.getWorldPosition(pos);
    }
    activeRingGroup.position.copy(pos).add(new THREE.Vector3(0, 2.35, 0));

    const list = LISTS[brainKey];
    const ringColor = brainKey === 'M1' ? 0xE4C65B : 0x00E5FF;
    const orbGeo = new THREE.OctahedronGeometry(0.044, 1);
    const orbMat = new THREE.MeshBasicMaterial({ color: ringColor });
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
        const orb = new THREE.Mesh(orbGeo, orbMat);
        orb.position.set(Math.cos(angle) * radius, (ring - 2) * 0.14, Math.sin(angle) * radius);
        orb.userData = { isSoftwareHoloOrb: true, software: sw, brainKey };
        activeRingGroup.add(orb);
      });
    }
    holoRoot.add(activeRingGroup);
    renderBrainBrowserHud(brainKey, -1, '');
    if (list[0] && !isMobile()) showSoftwareHologramCard(list[0], brainKey);
    return activeRingGroup;
  }

  // ------------------------------------------------------------------ live console
  const schemaCache = new Map();
  async function fetchSchema(sku) {
    if (schemaCache.has(sku)) return schemaCache.get(sku);
    const t0 = performance.now();
    const r = await fetch(`${API_BASE}/api/all-softwares/schema/${encodeURIComponent(sku)}`, { mode: 'cors' });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j || !j.ok) throw new Error(j?.errorCode || `HTTP ${r.status}`);
    j._fetchMs = Math.round(performance.now() - t0);
    schemaCache.set(sku, j);
    return j;
  }

  function fieldHtml(f, value, optional) {
    const id = `hc_${f.k}`;
    const unit = f.unit ? ` <span style="color:#6b7280;">(${esc(f.unit)})</span>` : '';
    const label = `<span style="font-size:10px;color:#cbd5e1;">${esc(f.label || f.k)}${unit}</span>`;
    const base = 'width:100%;box-sizing:border-box;padding:6px 7px;margin-top:3px;background:#0b0b0f;color:#fff;border:1px solid rgba(228,198,91,0.32);border-radius:6px;font-size:11px;';
    let ctrl;
    if (Array.isArray(f.enum) && f.enum.length) {
      ctrl = `<select id="${id}" data-k="${esc(f.k)}" data-kind="enum" data-opt="${optional ? 1 : 0}" style="${base}">${f.enum.map((o) => `<option value="${esc(o)}"${String(o) === String(value) ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    } else if (value !== null && typeof value === 'object') {
      ctrl = `<textarea id="${id}" data-k="${esc(f.k)}" data-kind="json" data-opt="${optional ? 1 : 0}" rows="2" style="${base}font-family:monospace;">${esc(JSON.stringify(value))}</textarea>`;
    } else if (f.type === 'text' || typeof value === 'string') {
      ctrl = `<input id="${id}" data-k="${esc(f.k)}" data-kind="text" data-opt="${optional ? 1 : 0}" type="text" value="${esc(value ?? '')}" style="${base}">`;
    } else if (typeof value === 'boolean') {
      ctrl = `<input id="${id}" data-k="${esc(f.k)}" data-kind="bool" data-opt="${optional ? 1 : 0}" type="checkbox"${value ? ' checked' : ''} style="margin-top:6px;">`;
    } else {
      const step = f.integer ? 1 : 'any';
      ctrl = `<input id="${id}" data-k="${esc(f.k)}" data-kind="number" data-opt="${optional ? 1 : 0}" type="number" step="${step}"${Number.isFinite(f.min) ? ` min="${f.min}"` : ''}${Number.isFinite(f.max) ? ` max="${f.max}"` : ''} value="${esc(value ?? '')}" style="${base}">`;
    }
    return `<label style="display:block;">${label}${ctrl}</label>`;
  }

  function collectInput(form) {
    const input = {};
    const errors = [];
    form.querySelectorAll('[data-k]').forEach((el) => {
      if (el.dataset.opt === '1' && el.dataset.touched !== '1') return; // optional: send only when the citizen changed it
      const k = el.dataset.k;
      const kind = el.dataset.kind;
      if (kind === 'number') {
        if (el.value === '') return;
        const n = Number(el.value);
        if (!Number.isFinite(n)) errors.push(k); else input[k] = n;
      } else if (kind === 'bool') input[k] = el.checked;
      else if (kind === 'json') { try { input[k] = JSON.parse(el.value); } catch { errors.push(k); } }
      else input[k] = el.value;
    });
    return { input, errors };
  }

  const fmtNum = (v) => {
    if (!Number.isFinite(v)) return String(v);
    const a = Math.abs(v);
    if (a !== 0 && (a < 1e-4 || a >= 1e12)) return v.toExponential(4);
    return v.toLocaleString('en-US', { maximumFractionDigits: a < 1 ? 6 : 4 });
  };
  const SKIP_KEYS = new Set(['ok', 'sku', 'lane', 'inputsUsed', 'solverModulePath', 'solverModuleSha256', 'coldLoadMs', 'citizenAccessPriceUsd', 'freeCitizenAccess', 'unlockedForAllCitizens', 'paywallRequired', 'checkoutGate', 'signAllowed', 'citizenFurnitureGlb']);
  function flattenOutput(out, units = {}) {
    const rows = [];
    const push = (k, v) => {
      if (rows.length >= 28) return;
      if (v === null || v === undefined) return;
      if (typeof v === 'number') rows.push([k, fmtNum(v), units[k.split('.').pop()] || '']);
      else if (typeof v === 'boolean') rows.push([k, v ? 'yes' : 'no', '']);
      else if (typeof v === 'string') { if (v.length <= 160 && !/^[A-Za-z0-9+/=]{200,}$/.test(v)) rows.push([k, v, '']); }
      else if (Array.isArray(v)) rows.push([k, v.length && typeof v[0] !== 'object' ? v.slice(0, 6).map((x) => (typeof x === 'number' ? fmtNum(x) : String(x))).join(', ') + (v.length > 6 ? ` … (${v.length})` : '') : `[${v.length} items]`, '']);
    };
    const src = out && typeof out.summary === 'object' && out.summary ? { domainAlgorithm: out.domainAlgorithm, ...out.summary } : out || {};
    for (const [k, v] of Object.entries(src)) {
      if (SKIP_KEYS.has(k)) continue;
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        for (const [k2, v2] of Object.entries(v)) if (typeof v2 !== 'object' || Array.isArray(v2)) push(`${k}.${k2}`, v2);
      } else push(k, v);
    }
    return rows;
  }

  // small kinetic preview: a gear-ring + output-magnitude bars drawn on a 2D canvas (animates ~1.2 s after each run)
  function drawKinetic(canvas, rows, accent, t) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, Math.max(w, h) / 1.6);
    g.addColorStop(0, 'rgba(20,18,10,1)'); g.addColorStop(1, 'rgba(5,5,5,1)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const cx = 52, cy = h / 2, R = Math.min(38, h / 2 - 6);
    ctx.strokeStyle = accent; ctx.lineWidth = 2;
    const teeth = 18, rot = t * 2.2;
    ctx.beginPath();
    for (let i = 0; i <= teeth * 2; i++) {
      const a = rot + (i / (teeth * 2)) * Math.PI * 2;
      const rr = i % 2 ? R : R - 5;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.42, 0, Math.PI * 2); ctx.stroke();
    const nums = rows.map((r) => Number(String(r[1]).replace(/,/g, ''))).filter((v) => Number.isFinite(v)).slice(0, 14);
    const mags = nums.map((v) => Math.log10(1 + Math.abs(v)));
    const maxM = Math.max(1e-9, ...mags);
    const x0 = 104, bw = Math.max(4, (w - x0 - 8) / Math.max(1, mags.length) - 3);
    const grow = Math.min(1, t / 1.2);
    mags.forEach((m, i) => {
      const bh = (m / maxM) * (h - 18) * grow;
      ctx.fillStyle = nums[i] < 0 ? '#f87171' : accent;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x0 + i * (bw + 3), h - 6 - bh, bw, bh);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#94a3b8'; ctx.font = '9px Inter,sans-serif';
    ctx.fillText(mags.length ? 'log-magnitude of computed outputs' : 'run the tool to see computed outputs', x0, 11);
  }
  function animateKinetic(canvas, rows, accent) {
    const t0 = performance.now();
    const step = () => {
      const t = (performance.now() - t0) / 1000;
      drawKinetic(canvas, rows, accent, t);
      if (t < 1.25 && card.style.display !== 'none') requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  let consoleSeq = 0;
  const consoleStats = { opened: 0, runs: 0, lastRun: null, schemaErrors: 0 };

  function showSoftwareHologramCard(sw, brainKey = activeBrainKey) {
    if (!sw) return;
    const sku = skuOf(sw);
    const safeSku = sanitizeSkuFile(sku);
    const accent = ACCENT[brainKey] || '#E4C65B';
    const seq = ++consoleSeq;
    consoleStats.opened++;
    layoutCard();
    card.style.display = 'block';
    card.style.borderColor = accent;
    if (isMobile()) browserHud.style.display = 'none';
    const brainLabel = brainKey === 'M1' ? `MODEL #1 ARCHITECT BRAIN (${m1Softwares.length})` : brainKey === 'M2' ? `MODEL #2 FORGE BRAIN (${m2Softwares.length})` : `ALL ${TOTAL} TOOLS`;
    const presentProfile = /^SW-?336$/i.test(sku) ? 'NAVAL_SUBMERSIBLE' : 'SOFTWARE_CS';
    const workstationHref = /^(?:EVO-(?:BUILDER|STUDIO|SOVEREIGN)(?:-333)?|EVO-PRO|SW-?333)$/i.test(sku)
      ? '/softwares/333_evolution_engine_os.html'
      : `/softwares/app/${safeSku}.html`;
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
        <div style="min-width:0;">
          <div style="font-size:9.5px;letter-spacing:0.13em;color:${accent};font-weight:800;">${brainLabel} • LIVE WORKING CONSOLE</div>
          <div style="font-family:Cinzel,serif;font-size:14px;font-weight:700;margin:3px 0 4px;">${esc(sw.title || sku)}</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;font-size:9.5px;">
            <span style="padding:2px 7px;border-radius:999px;background:#06281e;border:1px solid #10b981;color:#a7f3d0;font-weight:800;">$0.00 FREE</span>
            <span style="padding:2px 7px;border-radius:999px;background:#0c1626;border:1px solid #38bdf8;color:#bae6fd;">deterministic :4575 solver</span>
            <span id="hcAlgo" style="padding:2px 7px;border-radius:999px;background:#161208;border:1px solid rgba(228,198,91,0.5);color:#fde68a;">${esc(sku)}</span>
          </div>
        </div>
        <div style="display:flex;gap:4px;">
          ${isMobile() ? `<button id="btnHcBackToList" style="padding:6px 8px;background:#111;color:${accent};border:1px solid ${accent};border-radius:6px;cursor:pointer;font-size:10px;">☰</button>` : ''}
          <button id="btnCloseHoloCard" style="padding:6px 9px;background:#111;color:${accent};border:1px solid ${accent};border-radius:6px;cursor:pointer;font-size:11px;">✕</button>
        </div>
      </div>
      <canvas id="hcKinetic" width="420" height="${isMobile() ? 70 : 86}" style="width:100%;height:${isMobile() ? 70 : 86}px;display:block;margin:8px 0;border-radius:9px;"></canvas>
      <div id="hcForm" style="font-size:11px;color:#94a3b8;">Loading the solver's input schema…</div>
      <button id="btnRunLiveTool" disabled style="width:100%;margin-top:9px;padding:10px;background:linear-gradient(180deg,#34d399,#059669);color:#04120c;border:none;border-radius:8px;font-weight:900;font-size:12px;letter-spacing:0.04em;cursor:pointer;opacity:0.55;">▶ RUN LIVE TOOL NOW ($0.00 FREE)</button>
      <div id="hcStatus" style="font-size:10.5px;color:#94a3b8;margin-top:7px;min-height:14px;"></div>
      <div id="hcResults" style="margin-top:6px;"></div>
      <div style="display:flex;gap:6px;margin-top:10px;">
        <a id="btnLaunchLivingWorkstation" href="${workstationHref}" style="flex:1;text-align:center;padding:8px;background:linear-gradient(180deg,#E4C65B,#B78E1A);color:#050505;border-radius:7px;font-weight:800;font-size:10.5px;text-decoration:none;">⤢ FULL WORKSTATION</a>
        <a id="btnPresentIn3d" href="/v77-hypercity/?present=${encodeURIComponent(presentProfile + ':' + safeSku)}" style="flex:1;text-align:center;padding:8px;background:#0c1626;color:#bae6fd;border:1px solid #38bdf8;border-radius:7px;font-weight:800;font-size:10.5px;text-decoration:none;">🎓 PRESENT IN 3D</a>
      </div>
    `;
    const kin = card.querySelector('#hcKinetic');
    drawKinetic(kin, [], accent, 0);
    const saveCam = () => { try { sessionStorage.setItem('provadia_return_camera_xyz', JSON.stringify(camera.position.toArray())); } catch {} };
    card.querySelector('#btnLaunchLivingWorkstation').addEventListener('click', saveCam);
    card.querySelector('#btnPresentIn3d').addEventListener('click', saveCam);
    card.querySelector('#btnCloseHoloCard').onclick = () => { card.style.display = 'none'; };
    const back = card.querySelector('#btnHcBackToList');
    if (back) back.onclick = () => { card.style.display = 'none'; renderBrainBrowserHud(activeBrainKey === 'M3' ? 'ALL' : activeBrainKey, -1, ''); };

    const formHost = card.querySelector('#hcForm');
    const runBtn = card.querySelector('#btnRunLiveTool');
    const statusEl = card.querySelector('#hcStatus');
    const resultsEl = card.querySelector('#hcResults');

    fetchSchema(sku).then((schema) => {
      if (seq !== consoleSeq) return;
      const cons = new Map((schema.inputConstraints || []).map((c) => [c.k, c]));
      const required = (schema.inputSchema || []).map((f) => ({ ...cons.get(f.k), ...f }));
      const optional = schema.optionalInputs || [];
      const examples = schema.exampleInputs || [];
      const start = examples[0] || {};
      const valOf = (f) => (start[f.k] !== undefined ? start[f.k] : f.def);
      formHost.innerHTML = `
        ${examples.length ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px;align-items:center;"><span style="font-size:9.5px;color:#94a3b8;">Examples:</span>${examples.slice(0, 4).map((_, i) => `<button class="hc-ex" data-i="${i}" style="${btnCss(accent, i === 0)}">#${i + 1}</button>`).join('')}</div>` : ''}
        <div style="display:grid;grid-template-columns:${isMobile() ? '1fr' : '1fr 1fr'};gap:6px;">${required.map((f) => fieldHtml(f, valOf(f), false)).join('')}</div>
        ${optional.length ? `<details style="margin-top:6px;"><summary style="cursor:pointer;font-size:10px;color:${accent};">Advanced inputs (${optional.length}, solver defaults used unless changed)</summary>
          <div style="display:grid;grid-template-columns:${isMobile() ? '1fr' : '1fr 1fr'};gap:6px;margin-top:6px;">${optional.map((f) => fieldHtml(f, f.def, true)).join('')}</div></details>` : ''}
        <div style="font-size:9.5px;color:#6b7280;margin-top:5px;">Schema ${esc(schema.schemaVersion || '')} • fetched in ${schema._fetchMs} ms • ${required.length} required + ${optional.length} optional inputs</div>
      `;
      formHost.querySelectorAll('[data-opt="1"]').forEach((el) => {
        el.addEventListener('change', () => { el.dataset.touched = '1'; });
        el.addEventListener('input', () => { el.dataset.touched = '1'; });
      });
      formHost.querySelectorAll('.hc-ex').forEach((b) => {
        b.onclick = () => {
          const ex = examples[Number(b.dataset.i)] || {};
          for (const [k, v] of Object.entries(ex)) {
            const el = formHost.querySelector(`[data-k="${CSS.escape(k)}"]`);
            if (!el) continue;
            if (el.dataset.kind === 'json') el.value = JSON.stringify(v);
            else if (el.dataset.kind === 'bool') el.checked = !!v;
            else el.value = v;
            if (el.dataset.opt === '1') el.dataset.touched = '1';
          }
          formHost.querySelectorAll('.hc-ex').forEach((x) => { x.style.cssText = btnCss(accent, x === b); });
        };
      });
      runBtn.disabled = false;
      runBtn.style.opacity = '1';
      runBtn.onclick = () => runLive(sku, schema, formHost, runBtn, statusEl, resultsEl, kin, accent, seq);
    }).catch((err) => {
      if (seq !== consoleSeq) return;
      consoleStats.schemaErrors++;
      formHost.innerHTML = `<div style="color:#fca5a5;">Input schema unavailable (${esc(err.message || err)}). The tool can still run with its solver defaults.</div>`;
      runBtn.disabled = false;
      runBtn.style.opacity = '1';
      runBtn.onclick = () => runLive(sku, { outputUnits: {} }, formHost, runBtn, statusEl, resultsEl, kin, accent, seq);
    });
  }

  async function runLive(sku, schema, formHost, runBtn, statusEl, resultsEl, kin, accent, seq) {
    const { input, errors } = collectInput(formHost);
    if (errors.length) { statusEl.innerHTML = `<span style="color:#fca5a5;">Invalid value in: ${esc(errors.join(', '))}</span>`; return; }
    runBtn.disabled = true;
    runBtn.textContent = '⏳ RUNNING ON THE LIVE SOLVER…';
    statusEl.textContent = '';
    const t0 = performance.now();
    let resp, json;
    try {
      resp = await fetch(`${API_BASE}/api/all-softwares/execute`, {
        method: 'POST', mode: 'cors', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sku, input })
      });
      json = await resp.json().catch(() => null);
    } catch (err) {
      json = { ok: false, errorCode: 'NETWORK_ERROR', message: String(err?.message || err) };
    }
    const roundTripMs = Math.round(performance.now() - t0);
    if (seq !== consoleSeq) return;
    runBtn.disabled = false;
    runBtn.textContent = '▶ RUN LIVE TOOL NOW ($0.00 FREE)';
    consoleStats.runs++;
    const run = { sku, ok: !!json?.ok, httpStatus: resp ? resp.status : 0, roundTripMs, serverExecutionMs: json?.executionElapsedMs ?? null, solverMs: json?.deterministicOutput?.measuredLatencyMs ?? null, receiptSha256: json?.receiptSha256 || null, input };
    if (!json || !json.ok) {
      const ve = (json?.validationErrors || []).map((v) => `${esc(v.field)}: ${esc(v.reason)}${v.expected ? ` (${esc(v.expected)})` : ''}`).join('<br>');
      statusEl.innerHTML = `<span style="color:#fca5a5;">Solver rejected the input — ${esc(json?.errorCode || 'HTTP ' + (resp && resp.status))} • round-trip ${roundTripMs} ms</span>`;
      resultsEl.innerHTML = ve ? `<div style="font-size:10.5px;color:#fecaca;line-height:1.45;">${ve}</div>` : '';
      run.rows = 0;
      consoleStats.lastRun = run;
      return;
    }
    const out = json.deterministicOutput || {};
    const rows = flattenOutput(out, schema.outputUnits || {});
    run.rows = rows.length;
    run.domainAlgorithm = out.domainAlgorithm || null;
    consoleStats.lastRun = run;
    const algo = card.querySelector('#hcAlgo');
    if (algo && out.domainAlgorithm) algo.textContent = out.domainAlgorithm;
    statusEl.innerHTML = `<span style="color:#7df9c6;font-weight:800;">✓ COMPUTED</span> • server execution <b style="color:#fff;">${fmtNum(json.executionElapsedMs)} ms</b>${run.solverMs != null ? ` (solver ${fmtNum(run.solverMs)} ms)` : ''} • round-trip <b style="color:#fff;">${roundTripMs} ms</b> • receipt <code style="color:#fde68a;">${esc(String(json.receiptSha256 || '').slice(0, 12))}…</code>`;
    resultsEl.innerHTML = `
      <table id="hcResultTable" style="width:100%;border-collapse:collapse;font-size:10.5px;">
        ${rows.map(([k, v, u]) => `<tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:3px 4px;color:#94a3b8;word-break:break-word;">${esc(k)}</td><td style="padding:3px 4px;color:#F6F1E3;font-weight:700;text-align:right;word-break:break-word;">${esc(v)}${u ? ` <span style="color:#6b7280;font-weight:400;">${esc(u)}</span>` : ''}</td></tr>`).join('')}
      </table>
      ${out.domainVerified ? '<div style="font-size:9.5px;color:#7df9c6;margin-top:4px;">domainVerified: true (solver self-check)</div>' : ''}
    `;
    animateKinetic(kin, rows, accent);
  }

  // ------------------------------------------------------------------ 3D picking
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

  window.addEventListener('resize', () => { if (card.style.display !== 'none') layoutCard(); });

  // Gentle constellation rotation (only while a constellation is projected)
  function tickConstellation() {
    if (activeRingGroup && !window.__v79PauseRaf) activeRingGroup.rotation.y += 0.0035;
    requestAnimationFrame(tickConstellation);
  }
  requestAnimationFrame(tickConstellation);

  const counts = { total: TOTAL, m1: m1Softwares.length, m2: m2Softwares.length, m3: M3_FACTS };
  const api = { m1Crown, m2Crown, projectBrainConstellation, showSoftwareHologramCard, counts, consoleStats };
  window.PROVADIA_BRAIN_HOLOGRAM = api;
  return api;
}
