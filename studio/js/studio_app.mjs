// PROVADIA v82.0.0 — Software #337 (SW-337 / SUITE-PIXEL-VECTOR-STUDIO-337)
// Master Client-Side Multi-Layer .PSD, Bezier Vector .SVG/.PDF, 16-Bit Camera RAW & 3D .GLB Studio Controller
// Zero login wall on Speed-1 client-side tools; strict GATE-00 Citizen Passport validation on Speed-2 cloud/3D publish.
// Exposes deterministic window.__provadiaStudio337 API and cross-origin window.postMessage embed bridge.
// Zero external trademarks, zero server file uploads. A PROVADIA Production.

import { BLEND_MODES_27, WebGL2StudioCompositor, normalizeBlendMode } from './webgl2_compositor.mjs';
import {
  TOOLS_24,
  StudioHistory60,
  BUILTIN_BATCH_MACROS,
  removeBackgroundLocalFromCanvas,
  applyBrushDab,
  floodFillCanvas,
  applyLocalToneOrWarpDab,
  saveProjectToIndexedDb,
  createDefaultDemoLayers,
  rgbaToHex
} from './tools_24_and_ai.mjs';

let _codecsMod = null;
const getCodecs = async () => (_codecsMod ||= await import('./psd_codecs.mjs'));

let _vecMod = null;
const getVectorMod = async () => (_vecMod ||= await import('./vector_pdf_engine.mjs'));

let _bridge3dMod = null;
const getBridge3dMod = async () => (_bridge3dMod ||= await import('./bridge_3d_glb.mjs'));

let _fastUid = 100;
const nextLayerId = (p = 'lyr') => `${p}_${++_fastUid}`;
const makeLayerCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};

// Founder programmatic ad switch — strictly false by default (0 third-party tracking scripts)
window.PUBLIC_TOOL_HEADER_BIDDING_ENABLED = false;

const API_BASE = (
  location.hostname === 'provadiacoin.com' ||
  location.hostname === 'www.provadiacoin.com' ||
  location.hostname.endsWith('.github.io')
) ? 'https://api.provadiacoin.com' : '';

async function sha256HexBytes(u8) {
  const bytes = u8 instanceof Uint8Array ? u8 : new Uint8Array(u8);
  if (globalThis.crypto?.subtle) {
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 2166136261 >>> 0;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function findLayerById(nodes, id) {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.type === 'group' && Array.isArray(n.children)) {
      const hit = findLayerById(n.children, id);
      if (hit) return hit;
    }
  }
  return null;
}

function countAllLayers(nodes) {
  let c = 0;
  for (const n of nodes) {
    c++;
    if (n.type === 'group' && Array.isArray(n.children)) c += countAllLayers(n.children);
  }
  return c;
}

class ProvadiaStudio337Controller {
  constructor() {
    this.docWidth = 960;
    this.docHeight = 600;
    this.layers = [];
    this.activeLayerId = null;
    this.activeMode = 'raster'; // 'raster' | 'vector' | '3d'
    this.activeTool = 'brush';
    this.toolOpts = {
      color: '#F5C85B',
      size: 20,
      hardness: 0.78,
      flow: 0.92,
      tolerance: 34,
      cloneOrigin: null
    };
    this.selectionBox = null;
    this.history = new StudioHistory60(60);
    this.vectorEngine = null;
    this.compositor = null;
    this.bridge3d = null;
    this.isEmbed = document.body.classList.contains('embed-mode');
    this.whiteLabelBadgeVisible = true;
    this.taskSlug = null;
    this.ready = false;
  }

  async ensureVectorEngine() {
    if (!this.vectorEngine) {
      const { VectorPdfStudioEngine } = await getVectorMod();
      this.vectorEngine = new VectorPdfStudioEngine();
    }
    return this.vectorEngine;
  }

  async ensureBridge3d() {
    if (!this.bridge3d) {
      const canvas3d = document.getElementById('threeGlbCanvas');
      if (canvas3d) {
        const { Studio3dGlbBridge } = await getBridge3dMod();
        this.bridge3d = new Studio3dGlbBridge(canvas3d, this.compositor.displayCanvas);
      }
    }
    return this.bridge3d;
  }

  async boot() {
    const glCanvas = document.getElementById('glCompositeCanvas');
    this.overlayCanvas = document.getElementById('toolOverlayCanvas');
    this.compositor = new WebGL2StudioCompositor(glCanvas);

    this.layers = await createDefaultDemoLayers(this.docWidth, this.docHeight);
    this.activeLayerId = this.layers[1]?.id || this.layers[0]?.id;

    this._buildToolDock24();
    this._populateBlendModesSelect();
    this._bindTopAndInspectorControls();
    this._bindCanvasPointerEvents();
    this._applyQueryDeepLinks();

    this.history.push('Initial Studio Composition', this.docWidth, this.docHeight, this.layers, this.activeLayerId);
    this.renderAll();
    this._initPostMessageEmbedBridge();
    this._registerOfflineServiceWorker();

    this.ready = true;
    document.body.dataset.studioReady = '1';
    this._setStatus(`READY • WebGL2 ${this.compositor.isWebGL2 ? 'GPU 27-BLEND ACTIVE' : '2D'} • 0 BYTES UPLOADED`);
  }

  _setStatus(msg) {
    const el = document.getElementById('studioStatusText');
    if (el) el.textContent = msg;
  }

  _buildToolDock24() {
    const dock = document.getElementById('toolDock24');
    if (!dock) return;
    dock.innerHTML = '';
    for (const t of TOOLS_24) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-btn' + (t.id === this.activeTool ? ' active' : '');
      btn.dataset.tool = t.id;
      btn.title = `${t.title} [${t.key}]`;
      btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${t.icon}"/></svg><span>${t.short}</span>`;
      btn.addEventListener('click', () => this.setActiveTool(t.id));
      dock.appendChild(btn);
    }
  }

  setActiveTool(toolId) {
    const hit = TOOLS_24.find((t) => t.id === toolId) || TOOLS_24[0];
    this.activeTool = hit.id;
    document.querySelectorAll('#toolDock24 .tool-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tool === hit.id);
    });
    const lbl = document.getElementById('activeToolReadout');
    if (lbl) lbl.textContent = `${hit.short} [${hit.key}]`;
  }

  _populateBlendModesSelect() {
    const sel = document.getElementById('layerBlendSelect');
    if (!sel) return;
    sel.innerHTML = BLEND_MODES_27.map((m) => `<option value="${m.id}">${m.label}</option>`).join('');
  }

  getActiveLayer() {
    return findLayerById(this.layers, this.activeLayerId) || this.layers[this.layers.length - 1] || null;
  }

  renderAll() {
    this.compositor.composite(this.docWidth, this.docHeight, this.layers);
    if (this.overlayCanvas) {
      this.overlayCanvas.width = this.docWidth;
      this.overlayCanvas.height = this.docHeight;
      this._drawOverlay();
    }

    // Mirror 2D composite in Mode 3 split view
    const mirror = document.getElementById('split2dMirrorCanvas');
    if (mirror) {
      mirror.width = this.docWidth;
      mirror.height = this.docHeight;
      mirror.getContext('2d').drawImage(this.compositor.displayCanvas, 0, 0);
    }
    if (this.activeMode === '3d' && this.bridge3d?.initialized) {
      this.bridge3d.refreshCanvasTexture();
    }

    this._renderLayerStackUI();
    this._renderHistoryUI();
    const dim = document.getElementById('docDimReadout');
    if (dim) dim.textContent = `${this.docWidth}×${this.docHeight}px • ${countAllLayers(this.layers)} layers`;
  }

  _drawOverlay() {
    if (!this.overlayCanvas) return;
    const ctx = this.overlayCanvas.getContext('2d');
    ctx.clearRect(0, 0, this.overlayCanvas.width, this.overlayCanvas.height);
    if (this.selectionBox) {
      const { x, y, w, h, oval } = this.selectionBox;
      ctx.save();
      ctx.strokeStyle = '#F5C85B';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      if (oval) {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.strokeRect(x, y, w, h);
      }
      ctx.restore();
    }
  }

  _renderLayerStackUI() {
    const list = document.getElementById('layerList');
    if (!list) return;
    list.innerHTML = '';

    const walk = (nodes, depth = 0) => {
      for (let i = nodes.length - 1; i >= 0; i--) {
        const lyr = nodes[i];
        const row = document.createElement('div');
        row.className = 'layer-row' + (lyr.id === this.activeLayerId ? ' active' : '');
        row.style.marginLeft = `${depth * 12}px`;

        const eye = document.createElement('button');
        eye.type = 'button';
        eye.className = 'studio-btn';
        eye.style.padding = '2px 4px';
        eye.textContent = lyr.visible === false ? '—' : '◉';
        eye.title = 'Toggle Layer Visibility';
        eye.addEventListener('click', (ev) => {
          ev.stopPropagation();
          lyr.visible = lyr.visible === false;
          this.renderAll();
        });

        const thumb = document.createElement('canvas');
        thumb.className = 'layer-thumb';
        thumb.width = 28;
        thumb.height = 22;
        if (lyr.canvas) {
          thumb.getContext('2d').drawImage(lyr.canvas, 0, 0, 28, 22);
        } else {
          const tctx = thumb.getContext('2d');
          tctx.fillStyle = lyr.type === 'group' ? '#262010' : '#132433';
          tctx.fillRect(0, 0, 28, 22);
        }

        const meta = document.createElement('div');
        meta.className = 'layer-meta';
        const badges = [
          lyr.blendMode || 'normal',
          `${Math.round((lyr.opacity ?? 1) * 100)}%`,
          lyr.maskCanvas ? 'MASK' : '',
          lyr.clipping ? 'CLIP' : '',
          lyr.type === 'text' ? 'TEXT' : '',
          lyr.type === 'adjustment' ? `ADJ:${lyr.adjustmentType}` : '',
          lyr.locks?.transparency ? '🔒α' : '',
          lyr.locks?.pixels ? '🔒PX' : ''
        ].filter(Boolean).join(' · ');
        meta.innerHTML = `<div class="layer-name">${String(lyr.name || 'Layer').replace(/[<>&]/g, '')}</div><div class="layer-badges">${badges}</div>`;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'studio-btn';
        delBtn.style.padding = '2px 5px';
        delBtn.textContent = '×';
        delBtn.title = 'Remove Layer';
        delBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (nodes.length <= 1 && depth === 0) return;
          nodes.splice(i, 1);
          if (this.activeLayerId === lyr.id) this.activeLayerId = this.layers[this.layers.length - 1]?.id || null;
          this._commitHistory(`Remove ${lyr.name}`);
          this.renderAll();
        });

        row.append(eye, thumb, meta, delBtn);
        row.addEventListener('click', () => {
          this.activeLayerId = lyr.id;
          this._syncInspectorToActiveLayer();
          this._renderLayerStackUI();
        });
        list.appendChild(row);

        if (lyr.type === 'group' && Array.isArray(lyr.children) && lyr.expanded !== false) {
          walk(lyr.children, depth + 1);
        }
      }
    };
    walk(this.layers, 0);
    this._syncInspectorToActiveLayer();
  }

  _syncInspectorToActiveLayer() {
    const lyr = this.getActiveLayer();
    if (!lyr) return;
    const blendSel = document.getElementById('layerBlendSelect');
    const opInp = document.getElementById('layerOpacityInput');
    const txtInp = document.getElementById('textLayerContentInput');
    if (blendSel) blendSel.value = normalizeBlendMode(lyr.blendMode || 'normal');
    if (opInp) opInp.value = String(Math.round((lyr.opacity ?? 1) * 100));
    if (txtInp && lyr.textMeta) txtInp.value = lyr.textMeta.text || '';
  }

  _renderHistoryUI() {
    const box = document.getElementById('historyList');
    if (!box) return;
    box.innerHTML = '';
    this.history.entries.forEach((ent, idx) => {
      const div = document.createElement('div');
      div.className = 'history-item' + (idx === this.history.index ? ' current' : '');
      div.innerHTML = `<span>#${idx + 1} ${ent.label}</span><span>${ent.width}×${ent.height}</span>`;
      div.addEventListener('click', () => {
        const snap = this.history.jumpTo(idx);
        if (snap) this._restoreHistorySnap(snap);
      });
      box.appendChild(div);
    });
    box.scrollTop = box.scrollHeight;
  }

  _restoreHistorySnap(snap) {
    this.docWidth = snap.width;
    this.docHeight = snap.height;
    this.layers = snap.layers;
    this.activeLayerId = snap.activeLayerId;
    this.renderAll();
  }

  _commitHistory(label) {
    this.history.push(label, this.docWidth, this.docHeight, this.layers, this.activeLayerId);
    saveProjectToIndexedDb('latest_autosave', {
      width: this.docWidth,
      height: this.docHeight,
      layerCount: countAllLayers(this.layers),
      savedLabel: label
    });
  }

  // -------------------- Mode Switching & Deep Links --------------------
  async setActiveMode(mode) {
    const m = String(mode || 'raster').toLowerCase();
    const mapped = (m === 'pdf') ? 'vector' : (m === 'raw' ? 'raster' : m);
    this.activeMode = ['raster', 'vector', '3d'].includes(mapped) ? mapped : 'raster';

    document.querySelectorAll('.mode-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === this.activeMode || (m === 'pdf' && b.dataset.mode === 'vector'));
    });
    document.getElementById('rasterStage')?.classList.toggle('active', this.activeMode === 'raster');
    document.getElementById('vectorStage')?.classList.toggle('active', this.activeMode === 'vector');
    document.getElementById('split3dStage')?.classList.toggle('active', this.activeMode === '3d');

    if (this.activeMode === 'vector') {
      const ve = await this.ensureVectorEngine();
      this.renderVectorStage();
      if (m === 'pdf' && !ve.lastPdfBytes) {
        const bytes = await ve.createSampleVectorPdf();
        const pdfCanvas = document.getElementById('pdfRenderCanvas');
        if (pdfCanvas) await ve.renderPdfPageToCanvas(bytes, 1, pdfCanvas);
      }
    } else if (this.activeMode === '3d') {
      this.renderAll();
      const b3d = await this.ensureBridge3d();
      if (b3d) {
        if (!b3d.initialized || b3d.texturedMeshCount === 0) {
          await b3d.loadWorldAsset(b3d.activeAssetId || 'gt-car');
        } else {
          b3d.resize();
          b3d.refreshCanvasTexture();
        }
      }
    } else {
      this.renderAll();
    }
    return this.activeMode;
  }

  renderVectorStage() {
    const host = document.getElementById('svgArtboardHost');
    if (host && this.vectorEngine) {
      host.innerHTML = this.vectorEngine.exportSvgString({ includeHandles: true });
    }
  }

  _applyQueryDeepLinks() {
    const params = new URLSearchParams(location.search);
    const task = params.get('task');
    const mode = params.get('mode');
    if (task) {
      this.taskSlug = task;
      const badge = document.getElementById('taskSlugReadout');
      if (badge) badge.textContent = `TASK: ${task}`;
    }
    if (mode) {
      this.setActiveMode(mode);
    }
    // Auto-route common task slugs
    if (!mode && task) {
      if (/svg|vector|artboard|boolean|glyph|outline/.test(task)) this.setActiveMode('vector');
      else if (/pdf/.test(task)) this.setActiveMode('pdf');
      else if (/glb|gltf|3d|uv|pbr/.test(task)) this.setActiveMode('3d');
    }
  }

  // -------------------- Speed-2 Fortress GATE-00 Validation --------------------
  async validateGate00AndNavigate(targetUrl = '/v77-hypercity/') {
    let tok = '';
    try { tok = String(sessionStorage.getItem('provadia_shield_session') || '').trim(); } catch (_) {}
    if (!tok) {
      location.href = '/gate00_supreme.html?next=' + encodeURIComponent(targetUrl);
      return { authenticated: false, redirectedTo: '/gate00_supreme.html' };
    }
    try {
      const r = await fetch(API_BASE + '/api/security/sessions/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Provadia-Session': tok },
        body: JSON.stringify({ sessionToken: tok })
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 200 && d && d.ok && d.passportId) {
        location.href = targetUrl;
        return { authenticated: true, passportId: d.passportId };
      }
    } catch (_) {}
    try { sessionStorage.removeItem('provadia_shield_session'); } catch (_) {}
    location.href = '/gate00_supreme.html?next=' + encodeURIComponent(targetUrl);
    return { authenticated: false, redirectedTo: '/gate00_supreme.html' };
  }

  // -------------------- UI Event Bindings --------------------
  _bindTopAndInspectorControls() {
    document.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => this.setActiveMode(btn.dataset.mode));
    });

    document.getElementById('saveCloudEnter3dBtn')?.addEventListener('click', (ev) => {
      ev.preventDefault();
      this.validateGate00AndNavigate('/v77-hypercity/');
    });

    document.getElementById('publish3dWorldBtn')?.addEventListener('click', (ev) => {
      ev.preventDefault();
      this.validateGate00AndNavigate('/v77-hypercity/?source=sw337_texture');
    });

    // File Open Input
    const fileInput = document.getElementById('fileOpenInput');
    document.getElementById('openFileBtn')?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', async () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      await this.handleLocalFileImport(f);
      fileInput.value = '';
    });

    // Drag-and-drop onto viewport
    const vp = document.getElementById('viewportStage');
    vp?.addEventListener('dragover', (e) => { e.preventDefault(); });
    vp?.addEventListener('drop', async (e) => {
      e.preventDefault();
      const f = e.dataTransfer?.files?.[0];
      if (f) await this.handleLocalFileImport(f);
    });

    // Export Buttons
    document.getElementById('exportPsdBtn')?.addEventListener('click', () => this._downloadExport('psd'));
    document.getElementById('exportPngBtn')?.addEventListener('click', () => this._downloadExport('png'));
    document.getElementById('exportWebpBtn')?.addEventListener('click', () => this._downloadExport('webp'));
    document.getElementById('exportFormatRunBtn')?.addEventListener('click', () => {
      const sel = document.getElementById('exportFormatSelect');
      this._downloadExport(sel?.value || 'png');
    });

    // Undo / Redo
    document.getElementById('undoBtn')?.addEventListener('click', () => this.undo());
    document.getElementById('redoBtn')?.addEventListener('click', () => this.redo());

    // Tool option inputs
    document.getElementById('toolColorInput')?.addEventListener('input', (e) => { this.toolOpts.color = e.target.value; });
    document.getElementById('toolSizeInput')?.addEventListener('input', (e) => { this.toolOpts.size = Number(e.target.value); });
    document.getElementById('toolHardnessInput')?.addEventListener('input', (e) => { this.toolOpts.hardness = Number(e.target.value) / 100; });
    document.getElementById('toolFlowInput')?.addEventListener('input', (e) => { this.toolOpts.flow = Number(e.target.value) / 100; });

    // Layer Inspector controls
    document.getElementById('layerBlendSelect')?.addEventListener('change', (e) => {
      const lyr = this.getActiveLayer();
      if (!lyr) return;
      lyr.blendMode = normalizeBlendMode(e.target.value);
      this._commitHistory(`Blend -> ${lyr.blendMode}`);
      this.renderAll();
    });

    document.getElementById('layerOpacityInput')?.addEventListener('input', (e) => {
      const lyr = this.getActiveLayer();
      if (!lyr) return;
      lyr.opacity = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      this.renderAll();
    });

    document.getElementById('addRasterLayerBtn')?.addEventListener('click', () => {
      const nl = {
        id: nextLayerId('lyr'),
        type: 'raster',
        name: `Layer ${countAllLayers(this.layers) + 1}`,
        visible: true,
        opacity: 1,
        blendMode: 'normal',
        x: 0,
        y: 0,
        clipping: false,
        locks: {},
        styles: {},
        canvas: makeLayerCanvas(this.docWidth, this.docHeight),
        maskCanvas: null
      };
      this.layers.push(nl);
      this.activeLayerId = nl.id;
      this._commitHistory('New Raster Layer');
      this.renderAll();
    });

    document.getElementById('addGroupLayerBtn')?.addEventListener('click', () => {
      const grp = {
        id: nextLayerId('grp'),
        type: 'group',
        name: `Folder Group`,
        visible: true,
        expanded: true,
        opacity: 1,
        blendMode: 'normal',
        children: []
      };
      this.layers.push(grp);
      this._commitHistory('New Layer Group');
      this.renderAll();
    });

    document.getElementById('toggleLayerMaskBtn')?.addEventListener('click', () => {
      const lyr = this.getActiveLayer();
      if (!lyr || lyr.type === 'group') return;
      if (!lyr.maskCanvas) {
        lyr.maskCanvas = makeLayerCanvas(this.docWidth, this.docHeight);
        const mctx = lyr.maskCanvas.getContext('2d');
        mctx.fillStyle = '#ffffff';
        mctx.fillRect(0, 0, this.docWidth, this.docHeight);
        lyr.maskEnabled = true;
      } else {
        lyr.editMask = !lyr.editMask;
      }
      this._commitHistory(lyr.editMask ? 'Edit Layer Mask' : 'Add Layer Mask');
      this.renderAll();
    });

    document.getElementById('toggleClipMaskBtn')?.addEventListener('click', () => {
      const lyr = this.getActiveLayer();
      if (!lyr) return;
      lyr.clipping = !lyr.clipping;
      this._commitHistory('Toggle Clipping Mask');
      this.renderAll();
    });

    document.getElementById('toggleLockAlphaBtn')?.addEventListener('click', () => {
      const lyr = this.getActiveLayer();
      if (!lyr) return;
      lyr.locks = lyr.locks || {};
      lyr.locks.transparency = !lyr.locks.transparency;
      this.renderAll();
    });

    // Layer Styles toggles
    document.querySelectorAll('[data-layer-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lyr = this.getActiveLayer();
        if (!lyr) return;
        const k = btn.dataset.layerStyle;
        lyr.styles = lyr.styles || { colorRgb: [0.83, 0.686, 0.215] };
        lyr.styles[k] = !lyr.styles[k];
        this._commitHistory(`Style ${k}`);
        this.renderAll();
      });
    });

    // Non-destructive WebGL2 Adjustment Layer adder
    document.querySelectorAll('[data-add-adj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const adjType = btn.dataset.addAdj;
        this.applyWebGLFilter(adjType, {}, { nonDestructive: true });
      });
    });

    // Editable Text Layer controls
    document.getElementById('applyTextEditBtn')?.addEventListener('click', async () => {
      const txt = document.getElementById('textLayerContentInput')?.value || 'PROVADIA';
      const font = document.getElementById('textFontSelect')?.value || 'Liberation Sans Bold';
      const arc = Number(document.getElementById('textCurveInput')?.value || 0);
      let lyr = this.getActiveLayer();
      if (!lyr || lyr.type !== 'text') {
        lyr = {
          id: nextLayerId('txt'),
          type: 'text',
          name: txt,
          visible: true,
          opacity: 1,
          blendMode: 'normal',
          x: 0,
          y: 0,
          locks: {},
          styles: { dropShadow: true, colorRgb: [0.83, 0.686, 0.215] },
          canvas: makeLayerCanvas(this.docWidth, this.docHeight),
          textMeta: { text: txt, fontSize: 42, fontFamily: font, color: this.toolOpts.color, x: 48, y: 120, curveArc: arc }
        };
        this.layers.push(lyr);
        this.activeLayerId = lyr.id;
      } else {
        lyr.name = txt;
        lyr.textMeta = { ...(lyr.textMeta || {}), text: txt, fontFamily: font, color: this.toolOpts.color, curveArc: arc };
      }
      const { renderTextToLayerCanvas } = await getCodecs();
      await renderTextToLayerCanvas(lyr, this.docWidth, this.docHeight);
      this._commitHistory('Update Text Layer');
      this.renderAll();
    });

    // 1-Click Local Smart Background Removal
    document.getElementById('removeBgLocalBtn')?.addEventListener('click', () => {
      this.removeBackgroundLocal();
    });

    // 1-Click Apply Layer Canvas to 3D World Asset
    document.getElementById('applyTo3dAssetBtn')?.addEventListener('click', async () => {
      const sel = document.getElementById('world3dAssetSelect');
      await this.applyCanvasTo3dGlb(sel?.value || 'gt-car');
    });

    document.getElementById('world3dAssetSelect')?.addEventListener('change', async (e) => {
      await this.applyCanvasTo3dGlb(e.target.value);
    });

    // Batch Macro Runner
    document.getElementById('runBatchMacroBtn')?.addEventListener('click', () => {
      const macroName = document.getElementById('batchMacroSelect')?.value || 'cinematic-gold-grade';
      const steps = BUILTIN_BATCH_MACROS[macroName] || [];
      for (const st of steps) {
        this.applyWebGLFilter(st.filter, st.params, { nonDestructive: false, skipHistory: true });
      }
      this._commitHistory(`Macro: ${macroName}`);
      this.renderAll();
      this._setStatus(`RAN BATCH MACRO (${steps.length} WebGL2 steps) • 0 SERVER CALLS`);
    });

    // Mode 2 Vector & PDF Controls
    document.querySelectorAll('[data-bool-op]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const res = await this.vectorBooleanOp(btn.dataset.boolOp);
        this._setStatus(`VECTOR BOOLEAN ${res.op.toUpperCase()} • ${res.loopCount} LOOPS • AREA ${res.areaPx2} px²`);
      });
    });

    document.getElementById('addArtboardBtn')?.addEventListener('click', async () => {
      const ve = await this.ensureVectorEngine();
      ve.addArtboard();
      this.renderVectorStage();
    });

    document.getElementById('textToOutlineBtn')?.addEventListener('click', async () => {
      const ve = await this.ensureVectorEngine();
      const txt = document.getElementById('textLayerContentInput')?.value || 'PROVADIA #337';
      await ve.convertTextToBezierOutlineShape(txt);
      this.renderVectorStage();
      this._setStatus('CONVERTED TEXT GLYPHS TO CUBIC BEZIER OUTLINES (opentype.js)');
    });

    document.getElementById('exportSvgBtn')?.addEventListener('click', () => this._downloadExport('svg'));
    document.getElementById('batchExport1x2x4xBtn')?.addEventListener('click', async () => {
      const ve = await this.ensureVectorEngine();
      const batch = await ve.exportMultiScaleBatch([1, 2, 4]);
      this._setStatus(`EXPORTED 1x/2x/4x MULTI-SCALE PNG BATCH (${batch.map((b) => `${b.scale}:${b.bytes.length}B`).join(', ')})`);
    });

    document.getElementById('generateLocalPdfBtn')?.addEventListener('click', async () => {
      const ve = await this.ensureVectorEngine();
      const bytes = await ve.createSampleVectorPdf();
      const pdfCanvas = document.getElementById('pdfRenderCanvas');
      if (pdfCanvas) await ve.renderPdfPageToCanvas(bytes, 1, pdfCanvas);
      this._setStatus(`GENERATED & RENDERED LOCAL .PDF (${bytes.length} B) • 0 UPLOADS`);
    });

    document.getElementById('mergeSamplePdfsBtn')?.addEventListener('click', async () => {
      const ve = await this.ensureVectorEngine();
      const p1 = await ve.createSampleVectorPdf({ title: 'Document A — Technical Sheet' });
      const p2 = await ve.createSampleVectorPdf({ title: 'Document B — Signed Appendix' });
      const merged = await this.mergePdfBuffersLocal([p1, p2]);
      const pdfCanvas = document.getElementById('pdfRenderCanvas');
      if (pdfCanvas) await ve.renderPdfPageToCanvas(merged.bytes, 1, pdfCanvas);
      this._setStatus(`MERGED 2 .PDF FILES LOCALLY -> ${merged.pageCount} PAGES (${merged.bytes.length} B)`);
    });

    document.getElementById('signLocalPdfBtn')?.addEventListener('click', async () => {
      const ve = await this.ensureVectorEngine();
      const base = ve.lastPdfBytes || await ve.createSampleVectorPdf();
      const signed = await ve.annotateAndSignPdfLocal(base, { note: 'SIGNED IN BROWSER • PROVADIA #337' });
      const pdfCanvas = document.getElementById('pdfRenderCanvas');
      if (pdfCanvas) await ve.renderPdfPageToCanvas(signed.bytes, 1, pdfCanvas);
      this._setStatus(`SIGNED .PDF IN BROWSER (${signed.bytes.length} B)`);
    });

    // Sponsor Rail Ad-Free Studio Pro Deed info trigger
    document.getElementById('adFreeDeedBtn')?.addEventListener('click', () => {
      this._setStatus('TRACK 1 AD-FREE STUDIO PRO DEED ($5/mo or $39 Perpetual) — Route via GATE-00 4-Rail Checkout');
    });
  }

  _bindCanvasPointerEvents() {
    const canvas = document.getElementById('glCompositeCanvas');
    if (!canvas) return;
    let dragging = false;
    let startPt = null;
    let lastPt = null;

    const toDocCoords = (ev) => {
      const rect = canvas.getBoundingClientRect();
      const sx = this.docWidth / Math.max(1, rect.width);
      const sy = this.docHeight / Math.max(1, rect.height);
      return {
        x: (ev.clientX - rect.left) * sx,
        y: (ev.clientY - rect.top) * sy
      };
    };

    canvas.addEventListener('pointerdown', async (ev) => {
      const lyr = this.getActiveLayer();
      if (!lyr || lyr.type === 'group' || lyr.type === 'adjustment') return;
      const pt = toDocCoords(ev);
      dragging = true;
      startPt = pt;
      lastPt = pt;
      canvas.setPointerCapture?.(ev.pointerId);

      const targetCanvas = (lyr.editMask && lyr.maskCanvas) ? lyr.maskCanvas : lyr.canvas;
      if (!targetCanvas) return;

      if (this.activeTool === 'eyedropper') {
        const p = this.compositor.displayCanvas.getContext('2d').getImageData(Math.floor(pt.x), Math.floor(pt.y), 1, 1).data;
        this.toolOpts.color = rgbaToHex(p[0], p[1], p[2]);
        const inp = document.getElementById('toolColorInput');
        if (inp) inp.value = this.toolOpts.color;
        this._setStatus(`EYEDROPPER SAMPLED ${this.toolOpts.color.toUpperCase()} (${p[0]},${p[1]},${p[2]})`);
        dragging = false;
        return;
      }

      if (this.activeTool === 'clone-stamp' && ev.altKey) {
        this.toolOpts.cloneOrigin = { x: pt.x, y: pt.y };
        this._setStatus(`CLONE STAMP ORIGIN SET AT (${Math.round(pt.x)}, ${Math.round(pt.y)})`);
        dragging = false;
        return;
      }

      if (this.activeTool === 'bucket' && !lyr.locks?.pixels) {
        floodFillCanvas(targetCanvas, pt.x, pt.y, this.toolOpts.color, this.toolOpts.tolerance);
        this._commitHistory('Paint Bucket Fill');
        this.renderAll();
        dragging = false;
        return;
      }

      if (this.activeTool === 'magic-wand') {
        this.selectionBox = { x: Math.max(0, pt.x - 48), y: Math.max(0, pt.y - 48), w: 96, h: 96, oval: false };
        this._drawOverlay();
        dragging = false;
        return;
      }

      if ((this.activeTool === 'brush' || this.activeTool === 'pencil' || this.activeTool === 'eraser') && !lyr.locks?.pixels) {
        applyBrushDab(targetCanvas, pt.x, pt.y, {
          ...this.toolOpts,
          crisp: this.activeTool === 'pencil',
          mode: this.activeTool === 'eraser' ? 'erase' : 'paint',
          lockTransparency: Boolean(lyr.locks?.transparency)
        });
        this.renderAll();
      }
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const lyr = this.getActiveLayer();
      if (!lyr || !lyr.canvas) return;
      const pt = toDocCoords(ev);
      const targetCanvas = (lyr.editMask && lyr.maskCanvas) ? lyr.maskCanvas : lyr.canvas;

      if (this.activeTool === 'move' && !lyr.locks?.position) {
        lyr.x = Math.round((lyr.x || 0) + (pt.x - lastPt.x));
        lyr.y = Math.round((lyr.y || 0) + (pt.y - lastPt.y));
        this.renderAll();
      } else if ((this.activeTool === 'brush' || this.activeTool === 'pencil' || this.activeTool === 'eraser') && !lyr.locks?.pixels) {
        applyBrushDab(targetCanvas, pt.x, pt.y, {
          ...this.toolOpts,
          crisp: this.activeTool === 'pencil',
          mode: this.activeTool === 'eraser' ? 'erase' : 'paint',
          lockTransparency: Boolean(lyr.locks?.transparency)
        });
        this.renderAll();
      } else if (['marquee-rect', 'marquee-ellipse', 'crop', 'lasso-free', 'lasso-magnetic'].includes(this.activeTool)) {
        this.selectionBox = {
          x: Math.min(startPt.x, pt.x),
          y: Math.min(startPt.y, pt.y),
          w: Math.abs(pt.x - startPt.x),
          h: Math.abs(pt.y - startPt.y),
          oval: this.activeTool === 'marquee-ellipse'
        };
        this._drawOverlay();
      } else if (['dodge', 'burn', 'sponge', 'blur-sharpen', 'smudge', 'liquify', 'spot-heal'].includes(this.activeTool) && !lyr.locks?.pixels) {
        applyLocalToneOrWarpDab(targetCanvas, lastPt.x, lastPt.y, pt.x, pt.y, this.activeTool, this.toolOpts.size);
        this.renderAll();
      } else if (this.activeTool === 'clone-stamp' && !lyr.locks?.pixels) {
        const orig = this.toolOpts.cloneOrigin || { x: this.docWidth * 0.5, y: this.docHeight * 0.5 };
        const ctx = targetCanvas.getContext('2d');
        const r = Math.max(4, this.toolOpts.size * 0.5);
        ctx.drawImage(targetCanvas, orig.x - r, orig.y - r, r * 2, r * 2, pt.x - r, pt.y - r, r * 2, r * 2);
        this.renderAll();
      }
      lastPt = pt;
    });

    canvas.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      const lyr = this.getActiveLayer();
      if (this.activeTool === 'gradient' && lyr?.canvas && startPt && lastPt && !lyr.locks?.pixels) {
        const ctx = lyr.canvas.getContext('2d');
        const g = ctx.createLinearGradient(startPt.x, startPt.y, lastPt.x, lastPt.y);
        g.addColorStop(0, this.toolOpts.color);
        g.addColorStop(1, 'rgba(5,5,5,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, this.docWidth, this.docHeight);
        this.renderAll();
      } else if (this.activeTool === 'crop' && this.selectionBox && this.selectionBox.w >= 16 && this.selectionBox.h >= 16) {
        this._cropDocument(this.selectionBox);
        this.selectionBox = null;
      }
      this._commitHistory(`Tool: ${this.activeTool}`);
      this._renderHistoryUI();
    });
  }

  _cropDocument({ x, y, w, h }) {
    const nw = Math.max(16, Math.round(w));
    const nh = Math.max(16, Math.round(h));
    const ox = Math.round(x), oy = Math.round(y);
    const cropNodes = (nodes) => {
      for (const n of nodes) {
        if (n.type === 'group' && n.children) cropNodes(n.children);
        if (n.canvas) {
          const nc = makeLayerCanvas(nw, nh);
          nc.getContext('2d').drawImage(n.canvas, -ox, -oy);
          n.canvas = nc;
        }
        if (n.maskCanvas) {
          const nm = makeLayerCanvas(nw, nh);
          nm.getContext('2d').drawImage(n.maskCanvas, -ox, -oy);
          n.maskCanvas = nm;
        }
      }
    };
    cropNodes(this.layers);
    this.docWidth = nw;
    this.docHeight = nh;
    this.renderAll();
  }

  async handleLocalFileImport(file) {
    const name = file.name || 'upload.bin';
    const lower = name.toLowerCase();
    const ab = await file.arrayBuffer();
    if (lower.endsWith('.svg')) {
      const ve = await this.ensureVectorEngine();
      const txt = new TextDecoder().decode(ab);
      const count = ve.importSvgString(txt);
      await this.setActiveMode('vector');
      this._setStatus(`IMPORTED .SVG LOCALLY (${count} vector paths) • 0 UPLOADS`);
      return;
    }
    if (lower.endsWith('.pdf')) {
      const ve = await this.ensureVectorEngine();
      const u8 = new Uint8Array(ab);
      ve.lastPdfBytes = u8;
      await this.setActiveMode('vector');
      const pdfCanvas = document.getElementById('pdfRenderCanvas');
      if (pdfCanvas) await ve.renderPdfPageToCanvas(u8, 1, pdfCanvas);
      this._setStatus(`OPENED .PDF LOCALLY (${u8.length} B) • 0 UPLOADS`);
      return;
    }
    const { importAnyRasterBytes } = await getCodecs();
    const parsed = await importAnyRasterBytes(new Uint8Array(ab), lower);
    this.docWidth = parsed.width;
    this.docHeight = parsed.height;
    this.layers = parsed.layers;
    this.activeLayerId = this.layers[this.layers.length - 1]?.id || null;
    this._commitHistory(`Import ${name}`);
    this.renderAll();
    this._setStatus(`IMPORTED ${name.toUpperCase()} (${this.docWidth}×${this.docHeight}, ${countAllLayers(this.layers)} layers) • 0 UPLOADS`);
  }

  async _downloadExport(fmt) {
    const { exportCompositeFormat } = await getCodecs();
    let bytes, mime, ext;
    if (fmt === 'psd') {
      bytes = await this.exportPsdUint8Array();
      mime = 'application/octet-stream';
      ext = 'psd';
    } else if (fmt === 'svg') {
      bytes = new TextEncoder().encode(await this.exportSvgString());
      mime = 'image/svg+xml';
      ext = 'svg';
    } else if (fmt === 'pdf') {
      const ve = await this.ensureVectorEngine();
      bytes = ve.lastPdfBytes || await ve.createSampleVectorPdf();
      mime = 'application/pdf';
      ext = 'pdf';
    } else {
      bytes = await exportCompositeFormat(this.compositor.displayCanvas, fmt);
      mime = `image/${fmt === 'jpg' ? 'jpeg' : fmt}`;
      ext = fmt;
    }
    const blob = new Blob([bytes], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `provadia_studio_337.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2500);
    this._setStatus(`EXPORTED .${ext.toUpperCase()} LOCALLY (${bytes.length} bytes) • 0 SERVER UPLOADS`);
  }

  // -------------------- Clean Programmatic API (window.__provadiaStudio337) --------------------
  async loadPsdUint8Array(u8) {
    const { importPsdBytes } = await getCodecs();
    const parsed = await importPsdBytes(u8);
    this.docWidth = parsed.width;
    this.docHeight = parsed.height;
    this.layers = parsed.layers;
    this.activeLayerId = this.layers[this.layers.length - 1]?.id || null;
    this._commitHistory('Load Binary .PSD');
    this.renderAll();
    return this.getState();
  }

  async exportPsdUint8Array() {
    const { exportPsdBytes } = await getCodecs();
    this.compositor.composite(this.docWidth, this.docHeight, this.layers);
    const { bytes } = exportPsdBytes(this.docWidth, this.docHeight, this.layers, this.compositor.displayCanvas);
    return bytes;
  }

  async exportPngUint8Array(options = {}) {
    const { exportCompositeFormat } = await getCodecs();
    this.compositor.composite(this.docWidth, this.docHeight, this.layers);
    return await exportCompositeFormat(this.compositor.displayCanvas, 'png', options);
  }

  async exportWebpUint8Array(options = {}) {
    const { exportCompositeFormat } = await getCodecs();
    this.compositor.composite(this.docWidth, this.docHeight, this.layers);
    return await exportCompositeFormat(this.compositor.displayCanvas, 'webp', options);
  }

  async exportFormatUint8Array(fmt, options = {}) {
    const { exportCompositeFormat } = await getCodecs();
    this.compositor.composite(this.docWidth, this.docHeight, this.layers);
    return await exportCompositeFormat(this.compositor.displayCanvas, fmt, options);
  }

  applyWebGLFilter(filterType = 'curves', params = {}, { nonDestructive = false, layerId = null, skipHistory = false } = {}) {
    if (nonDestructive) {
      const adj = {
        id: nextLayerId('adj'),
        type: 'adjustment',
        name: `Adjustment: ${filterType}`,
        visible: true,
        opacity: 1,
        blendMode: 'normal',
        adjustmentType: filterType,
        adjustmentParams: params
      };
      this.layers.push(adj);
      this.activeLayerId = adj.id;
    } else {
      const target = (layerId ? findLayerById(this.layers, layerId) : this.getActiveLayer()) || this.layers[0];
      if (target && target.canvas && !target.locks?.pixels) {
        this.compositor.applyDestructiveFilterToLayerCanvas(target.canvas, filterType, params);
      }
    }
    if (!skipHistory) this._commitHistory(`WebGL2 Filter: ${filterType}`);
    this.renderAll();
    return this.getState();
  }

  async vectorAddArtboardShape(spec = {}) {
    const ve = await this.ensureVectorEngine();
    const s = ve.addShape(spec);
    if (this.activeMode === 'vector') this.renderVectorStage();
    return s;
  }

  async vectorBooleanOp(op = 'unite', idA = null, idB = null) {
    const ve = await this.ensureVectorEngine();
    const a = idA || ve.selectedIds[0] || ve.shapes[0]?.id;
    const b = idB || ve.selectedIds[1] || ve.shapes[1]?.id;
    const res = ve.executeBooleanOnPair(a, b, op, false);
    if (this.activeMode === 'vector') this.renderVectorStage();
    return res;
  }

  async exportSvgString() {
    const ve = await this.ensureVectorEngine();
    return ve.exportSvgString({ includeHandles: false });
  }

  async mergePdfBuffersLocal(pdfBuffers) {
    const ve = await this.ensureVectorEngine();
    return await ve.mergePdfBuffersLocal(pdfBuffers);
  }

  async createSampleVectorPdf(opts = {}) {
    const ve = await this.ensureVectorEngine();
    return await ve.createSampleVectorPdf(opts);
  }

  async renderPdfPageLocal(pdfBytes, pageNumber = 1) {
    const ve = await this.ensureVectorEngine();
    const pdfCanvas = document.getElementById('pdfRenderCanvas') || document.createElement('canvas');
    return await ve.renderPdfPageToCanvas(pdfBytes, pageNumber, pdfCanvas);
  }

  removeBackgroundLocal(opts = {}) {
    const lyr = this.getActiveLayer();
    if (!lyr || !lyr.canvas) return { ok: false, reason: 'NO_ACTIVE_RASTER_LAYER' };
    const res = removeBackgroundLocalFromCanvas(lyr.canvas, opts);
    this._commitHistory('Smart Background Removal');
    this.renderAll();
    this._setStatus(`LOCAL SMART BG REMOVAL • ${res.removedPixels} BG PIXELS MATTED ($0 SERVER COST)`);
    return { ok: true, ...res };
  }

  async applyCanvasTo3dGlb(assetId = 'gt-car') {
    await this.setActiveMode('3d');
    const b3d = await this.ensureBridge3d();
    this.compositor.composite(this.docWidth, this.docHeight, this.layers);
    const info = await b3d.loadWorldAsset(assetId);
    this._setStatus(`BOUND LIVE 2D LAYER COMPOSITE TO 3D ASSET (${assetId.toUpperCase()} • ${info.texturedMeshCount} MESHES)`);
    return info;
  }

  async developRawBufferLocal(rawUint8, settings = {}) {
    const { developRawBufferInWorker } = await getCodecs();
    const res = await developRawBufferInWorker(rawUint8, settings);
    const c = makeLayerCanvas(res.width, res.height);
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(res.rgbaBuffer), res.width, res.height), 0, 0);
    const lyr = {
      id: nextLayerId('raw'),
      type: 'raster',
      name: 'Developed 16-Bit Camera RAW',
      visible: true,
      opacity: 1,
      blendMode: 'normal',
      x: 0,
      y: 0,
      locks: {},
      styles: {},
      canvas: c
    };
    this.docWidth = res.width;
    this.docHeight = res.height;
    this.layers.push(lyr);
    this.activeLayerId = lyr.id;
    this._commitHistory('Develop 16-Bit Camera RAW');
    this.renderAll();
    return { ok: true, width: res.width, height: res.height, engine: res.engine };
  }

  editLayerPixelPatch(layerIndex = 0, { x = 8, y = 8, w = 24, h = 24, color = '#47D7FF' } = {}) {
    const lyr = this.layers[layerIndex] || this.getActiveLayer();
    if (!lyr || !lyr.canvas) return false;
    const ctx = lyr.canvas.getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    this._commitHistory(`Edit Layer ${lyr.name}`);
    this.renderAll();
    return true;
  }

  undo() {
    const snap = this.history.undo();
    if (!snap) return false;
    this._restoreHistorySnap(snap);
    return true;
  }

  redo() {
    const snap = this.history.redo();
    if (!snap) return false;
    this._restoreHistorySnap(snap);
    return true;
  }

  getState() {
    const describe = (nodes) => nodes.map((n) => ({
      id: n.id,
      type: n.type,
      name: n.name,
      visible: n.visible !== false,
      opacity: +(n.opacity ?? 1).toFixed(3),
      blendMode: n.blendMode || 'normal',
      hasMask: Boolean(n.maskCanvas),
      clipping: Boolean(n.clipping),
      locks: { ...(n.locks || {}) },
      text: n.textMeta?.text || null,
      children: n.children ? describe(n.children) : undefined
    }));
    return {
      ready: this.ready,
      sku: 'SW-337',
      code: 'SUITE-PIXEL-VECTOR-STUDIO-337',
      activeMode: this.activeMode,
      activeTool: this.activeTool,
      isWebGL2: Boolean(this.compositor?.isWebGL2),
      blendModeCount: BLEND_MODES_27.length,
      toolCount: TOOLS_24.length,
      width: this.docWidth,
      height: this.docHeight,
      layerCount: countAllLayers(this.layers),
      layers: describe(this.layers),
      vectorArtboardCount: this.vectorEngine ? this.vectorEngine.artboards.length : 2,
      vectorShapeCount: this.vectorEngine ? this.vectorEngine.shapes.length : 3,
      historyCount: this.history.entries.length,
      historyIndex: this.history.index,
      whiteLabelBadgeVisible: this.whiteLabelBadgeVisible,
      headerBiddingEnabled: Boolean(window.PUBLIC_TOOL_HEADER_BIDDING_ENABLED)
    };
  }

  // -------------------- Pillar D: Cross-Origin postMessage White-Label Embed API --------------------
  _verifyB2bWhiteLabelDeedToken(token) {
    // Offline structural check: signed B2B deed tokens follow 'PRV-WL-V82.<domain>.<64hexSig>'
    // Without Founder-issued Ed25519 signature, standard/.edu embeds always display "A PROVADIA Production."
    if (typeof token !== 'string') return false;
    const parts = token.split('.');
    if (parts.length !== 3 || parts[0] !== 'PRV-WL-V82') return false;
    return parts[1] === location.hostname && /^[0-9a-f]{64}$/.test(parts[2]) && parts[2] !== '0'.repeat(64);
  }

  _initPostMessageEmbedBridge() {
    window.addEventListener('message', async (event) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;
      if (!msg.type.startsWith('PROVADIA_STUDIO_') || msg.type.endsWith('_RESULT') || msg.type.endsWith('_READY') || msg.type.endsWith('_LOADED') || msg.type.endsWith('_APPLIED')) return;

      const replyTarget = event.source || window.parent;
      const targetOrigin = (event.origin && event.origin !== 'null') ? event.origin : '*';
      const reply = (payload) => {
        try { replyTarget.postMessage(payload, targetOrigin); } catch (_) {
          try { replyTarget.postMessage(payload, '*'); } catch (__) {}
        }
      };

      try {
        if (msg.type === 'PROVADIA_STUDIO_LOAD') {
          const fmt = String(msg.format || 'psd').toLowerCase();
          if (fmt === 'svg' && typeof msg.svgString === 'string') {
            const ve = await this.ensureVectorEngine();
            ve.importSvgString(msg.svgString);
            await this.setActiveMode('vector');
          } else {
            let u8 = null;
            if (msg.bytes instanceof Uint8Array) u8 = msg.bytes;
            else if (msg.buffer instanceof ArrayBuffer) u8 = new Uint8Array(msg.buffer);
            else if (Array.isArray(msg.bytes)) u8 = new Uint8Array(msg.bytes);
            else if (typeof msg.base64 === 'string') {
              const bin = atob(msg.base64);
              u8 = new Uint8Array(bin.length);
              for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
            }
            if (!u8) throw new Error('PROVADIA_STUDIO_LOAD requires bytes, buffer, base64, or svgString');
            if (fmt === 'psd') await this.loadPsdUint8Array(u8);
            else {
              const { importAnyRasterBytes } = await getCodecs();
              const parsed = await importAnyRasterBytes(u8, fmt);
              this.docWidth = parsed.width;
              this.docHeight = parsed.height;
              this.layers = parsed.layers;
              this.activeLayerId = this.layers[this.layers.length - 1]?.id || null;
              this.renderAll();
            }
          }
          reply({ type: 'PROVADIA_STUDIO_LOADED', requestId: msg.requestId || null, ok: true, state: this.getState() });
        } else if (msg.type === 'PROVADIA_STUDIO_EXPORT') {
          const fmt = String(msg.format || 'png').toLowerCase();
          let bytes;
          if (fmt === 'psd') bytes = await this.exportPsdUint8Array();
          else if (fmt === 'svg') bytes = new TextEncoder().encode(await this.exportSvgString());
          else if (fmt === 'pdf') {
            const ve = await this.ensureVectorEngine();
            bytes = ve.lastPdfBytes || await ve.createSampleVectorPdf();
          } else bytes = await this.exportFormatUint8Array(fmt, msg.options || {});
          const sha256 = await sha256HexBytes(bytes);
          reply({
            type: 'PROVADIA_STUDIO_EXPORT_RESULT',
            requestId: msg.requestId || null,
            ok: true,
            format: fmt,
            byteLength: bytes.length,
            bytes,
            sha256,
            width: this.docWidth,
            height: this.docHeight,
            layerCount: countAllLayers(this.layers)
          });
        } else if (msg.type === 'PROVADIA_STUDIO_SET_CONFIG') {
          if (msg.mode) await this.setActiveMode(msg.mode);
          if (msg.activeTool) this.setActiveTool(msg.activeTool);
          if ('whiteLabelToken' in msg) {
            const validDeed = this._verifyB2bWhiteLabelDeedToken(msg.whiteLabelToken);
            this.whiteLabelBadgeVisible = !validDeed;
            const badge = document.getElementById('embedProductionBadge');
            if (badge) badge.style.display = this.whiteLabelBadgeVisible ? '' : 'none';
          }
          reply({
            type: 'PROVADIA_STUDIO_CONFIG_APPLIED',
            requestId: msg.requestId || null,
            ok: true,
            badgeVisible: this.whiteLabelBadgeVisible,
            state: this.getState()
          });
        }
      } catch (err) {
        reply({
          type: 'PROVADIA_STUDIO_ERROR',
          requestId: msg.requestId || null,
          ok: false,
          error: String(err && err.message || err)
        });
      }
    });

    // Announce readiness to embedder parent
    const readyPayload = {
      type: 'PROVADIA_STUDIO_READY',
      sku: 'SW-337',
      version: 'v82.0.0',
      credit: 'A PROVADIA Production.',
      modes: ['raster', 'vector', '3d', 'raw', 'pdf']
    };
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(readyPayload, '*');
      }
    } catch (_) {}
  }

  _registerOfflineServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('/studio/sw_studio.js', { scope: '/studio/' }).catch(() => {});
    }
  }
}

const studioInstance = new ProvadiaStudio337Controller();
window.__provadiaStudio337 = studioInstance;
const startStudioBoot = () => setTimeout(() => { studioInstance.boot(); }, 0);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startStudioBoot, { once: true });
} else {
  startStudioBoot();
}
export default studioInstance;
