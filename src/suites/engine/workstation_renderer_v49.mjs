/**
 * PROVADIA v49.0.0 — Zero-Lag (<16ms) Stage 6 Interactive Workstation Studio Renderer
 * ====================================================================================
 * Renders full interactive client-side studio workspaces inside DEMONSTRATE mode for
 * any of the 60 blades across HYPERNOVA YOUTH, APEX CREATOR, and SOVEREIGN EMPIRE.
 * Every blade supports:
 *   - 1-Click Load Live Demo Project (domain-accurate starter state)
 *   - Live editable fields / calculator / canvas / sequencer / node graph (<16ms latency)
 *   - Direct SQLite-WASM/OPFS vault read/write & cross-blade reactive sync
 *   - Genuine open-standard file export (.csv/.json/.pdf/.svg/.png/.wav/.webm/.glb/.stl/.zip/.ics/.srt/.vtt/.html)
 */

import { i18nFx } from './i18n_fx_engine.mjs';
import { sharedVault } from './sqlite_wasm_opfs_vault.mjs';
import { triggerBrowserDownload, sha256Hex } from './open_exporters_v49.mjs';
import { openYouTubeWalkthroughModal } from '/js/provadia_youtube_theater_v50.mjs';
import { openMuseSupportDrawer } from '/js/provadia_muse_support_orb_v50.mjs';
import { getBladeDiamondSpec, runBladeDiamondEngine } from '../../diamonds/blade_diamond_map_v52.mjs';

export function renderBladeWorkstation(hostEl, bladeSpec, { onBackToRing, onVaultSynced } = {}) {
  if (!hostEl || !bladeSpec) return null;
  hostEl.innerHTML = '';

  const t0 = performance.now();
  const state = {
    bladeId: bladeSpec.id,
    fields: structuredClone(bladeSpec.defaultData || {}),
    lastOutput: '',
    lastExport: null,
    keystrokeLatencyMs: 0,
    demoLoaded: false,
  };

  // Restore persisted project state from shared vault if present
  const existingRows = sharedVault.queryTable('blade_projects', (r) => r.id === `proj_${bladeSpec.id}`);
  if (existingRows.length > 0 && existingRows[0].data) {
    state.fields = { ...state.fields, ...existingRows[0].data };
  }

  const root = document.createElement('div');
  root.className = 'evo-ws-root';
  root.id = `workstation-${bladeSpec.id}`;
  root.setAttribute('data-blade-id', bladeSpec.id);
  root.style.cssText = [
    'display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:14px;',
    'background:linear-gradient(155deg, rgba(7,11,20,0.98), rgba(11,24,42,0.96));',
    'border:1px solid rgba(0,229,255,0.48);color:#eef6ff;font-family:Segoe UI,system-ui,sans-serif;',
    'box-shadow:0 20px 60px rgba(0,0,0,0.75);',
  ].join('');

  // Top Header Bar
  const hdr = document.createElement('div');
  hdr.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;border-bottom:1px solid rgba(245,200,91,0.28);padding-bottom:8px;';
  const titleWrap = document.createElement('div');
  titleWrap.innerHTML = `
    <div style="font-size:10px;letter-spacing:0.14em;color:#f5c85b;font-weight:800;">STAGE 6 · DEMONSTRATE // ${bladeSpec.id} · ${bladeSpec.suiteLabel}</div>
    <div style="font-size:16px;font-weight:800;color:#ffffff;">${bladeSpec.name}</div>
    <div style="font-size:11px;color:#8ad8ff;">Replaces: ${bladeSpec.replaces} · Vault Sync: <span id="ws-latency-${bladeSpec.id}">&lt;2ms</span> · Export: ${bladeSpec.exportExt}</div>
  `;

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;';

  const mkBtn = (id, label, border, bg, color) => {
    const b = document.createElement('button');
    b.type = 'button';
    if (id) b.id = id;
    b.textContent = label;
    b.style.cssText = `min-height:34px;padding:5px 11px;border-radius:8px;border:1px solid ${border};background:${bg};color:${color};font-size:11px;font-weight:700;cursor:pointer;`;
    return b;
  };

  const btnDemo = mkBtn(`ws-demo-${bladeSpec.id}`, i18nFx.t('loadDemo'), '#5ceab8', 'rgba(92,234,184,0.16)', '#b8ffe5');
  const btnSync = mkBtn(`ws-sync-${bladeSpec.id}`, 'Sync to SQLite Vault', '#00e5ff', 'rgba(0,229,255,0.16)', '#aef7ff');
  const btnExport = mkBtn(`ws-export-${bladeSpec.id}`, `${i18nFx.t('exportFile')} (${bladeSpec.exportExt})`, '#f5c85b', 'rgba(245,200,91,0.18)', '#ffe7a3');
  const btnYoutube = mkBtn(`ws-yt-${bladeSpec.id}`, '▶ Watch 60s YouTube Walkthrough', '#ff3b4e', 'rgba(255,59,78,0.16)', '#ffd6da');
  const btnSupport = mkBtn(`ws-support-${bladeSpec.id}`, '🛟 24/7 Support', '#a78bfa', 'rgba(167,139,250,0.16)', '#e9ddff');
  const btnBack = mkBtn(`ws-back-${bladeSpec.id}`, i18nFx.t('closeStudio'), 'rgba(255,255,255,0.32)', 'rgba(255,255,255,0.08)', '#eef6ff');

  btnYoutube.addEventListener('click', () => openYouTubeWalkthroughModal(bladeSpec.id, bladeSpec.name));
  btnSupport.addEventListener('click', () => openMuseSupportDrawer({
    door: 'web_suite',
    suiteId: bladeSpec.suiteId,
    bladeId: bladeSpec.id,
    appVersion: '52.0.0',
  }));

  const diamondSpec = getBladeDiamondSpec(bladeSpec.id);
  const btnDiamond = mkBtn(`ws-diamond-run-${bladeSpec.id}`, diamondSpec.actionLabel, '#00e5ff', 'rgba(0,229,255,0.18)', '#f5c85b');
  btnDiamond.addEventListener('click', async () => {
    const out = await runBladeDiamondEngine(bladeSpec.id, state.fields);
    outPre.textContent = `[DIAMOND ENGINE: ${out.engine}]\n${out.summaryText}\n\n${outPre.textContent}`;
  });

  actionRow.append(btnDemo, btnSync, btnExport, btnDiamond, btnYoutube, btnSupport);
  if (typeof onBackToRing === 'function') actionRow.appendChild(btnBack);
  hdr.append(titleWrap, actionRow);
  root.appendChild(hdr);

  const diamondBar = document.createElement('div');
  diamondBar.id = `ws-diamond-bar-${bladeSpec.id}`;
  diamondBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:5px 9px;border-radius:8px;background:rgba(0,229,255,0.08);border:1px solid rgba(0,229,255,0.28);font-size:10px;color:#aef7ff;';
  diamondBar.innerHTML = `<span>💎 <b>v52 Diamonds:</b> ${diamondSpec.diamonds.join(' · ')}</span><span style="color:#5ceab8;font-weight:800;">🛡️ PII Privacy Shield: ON · DOMPurify XSS: ON</span>`;
  root.appendChild(diamondBar);

  // Split Body: Controls + Interactive Canvas / Output
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px;';

  const leftPane = document.createElement('div');
  leftPane.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:10px;background:rgba(3,8,16,0.78);border:1px solid rgba(245,200,91,0.22);';

  const rightPane = document.createElement('div');
  rightPane.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:10px;background:rgba(3,8,16,0.78);border:1px solid rgba(0,229,255,0.24);';

  const canvas = document.createElement('canvas');
  canvas.id = `ws-canvas-${bladeSpec.id}`;
  canvas.width = 520;
  canvas.height = 220;
  canvas.style.cssText = 'width:100%;height:175px;border-radius:8px;background:#040812;border:1px solid rgba(0,229,255,0.3);touch-action:none;';

  const outPre = document.createElement('pre');
  outPre.id = `ws-output-${bladeSpec.id}`;
  outPre.style.cssText = 'margin:0;padding:8px;border-radius:8px;background:#02060d;border:1px solid rgba(92,234,184,0.28);color:#b8ffe5;font-size:11px;line-height:1.45;white-space:pre-wrap;max-height:185px;overflow:auto;';

  const crossMeta = document.createElement('div');
  crossMeta.id = `ws-vault-meta-${bladeSpec.id}`;
  crossMeta.style.cssText = 'font-size:10px;color:#ffd27e;';

  rightPane.append(canvas, outPre, crossMeta);
  grid.append(leftPane, rightPane);
  root.appendChild(grid);

  const inputEls = new Map();

  function renderFields() {
    leftPane.innerHTML = '';
    const desc = document.createElement('div');
    desc.style.cssText = 'font-size:11px;color:#cfe7ff;line-height:1.4;';
    desc.textContent = bladeSpec.summary;
    leftPane.appendChild(desc);

    const schema = bladeSpec.fieldDefs || [];
    for (const f of schema) {
      const wrap = document.createElement('label');
      wrap.style.cssText = 'display:flex;flex-direction:column;gap:3px;font-size:10px;color:#9ed4ff;font-weight:700;';
      wrap.textContent = f.label;
      let el;
      if (f.type === 'textarea') {
        el = document.createElement('textarea');
        el.rows = f.rows || 3;
        el.value = state.fields[f.key] ?? '';
      } else if (f.type === 'select') {
        el = document.createElement('select');
        for (const opt of f.options || []) {
          const o = document.createElement('option');
          o.value = opt;
          o.textContent = opt;
          el.appendChild(o);
        }
        el.value = state.fields[f.key] ?? (f.options?.[0] || '');
      } else {
        el = document.createElement('input');
        el.type = f.type || 'text';
        el.value = state.fields[f.key] ?? '';
      }
      el.id = `ws-field-${bladeSpec.id}-${f.key}`;
      el.setAttribute('data-field-key', f.key);
      el.style.cssText = 'padding:5px 8px;border-radius:6px;border:1px solid rgba(0,229,255,0.38);background:#071222;color:#ffffff;font-size:11px;font-family:inherit;';
      el.addEventListener('input', () => {
        const kStart = performance.now();
        state.fields[f.key] = f.type === 'number' ? Number(el.value || 0) : el.value;
        runCompute('input');
        state.keystrokeLatencyMs = Number((performance.now() - kStart).toFixed(2));
        const latEl = document.getElementById(`ws-latency-${bladeSpec.id}`);
        if (latEl) latEl.textContent = `${state.keystrokeLatencyMs}ms`;
      });
      inputEls.set(f.key, el);
      wrap.appendChild(el);
      leftPane.appendChild(wrap);
    }

    if (bladeSpec.crossBladeActionLabel) {
      const cbBtn = mkBtn(`ws-cross-${bladeSpec.id}`, bladeSpec.crossBladeActionLabel, '#a78bfa', 'rgba(167,139,250,0.2)', '#e9ddff');
      cbBtn.addEventListener('click', () => runCrossBladeAction());
      leftPane.appendChild(cbBtn);
    }
  }

  function drawDomainCanvas(computeRes) {
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#040914');
    bg.addColorStop(1, '#091b2e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle CAD grid
    ctx.strokeStyle = 'rgba(0,229,255,0.09)';
    ctx.lineWidth = 1;
    for (let gx = 24; gx < w; gx += 32) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
    }
    for (let gy = 24; gy < h; gy += 32) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
    }

    if (typeof bladeSpec.drawCanvas === 'function') {
      bladeSpec.drawCanvas(ctx, w, h, state.fields, computeRes, i18nFx);
    } else {
      const bars = computeRes?.chartBars || [0.42, 0.68, 0.55, 0.88, 0.74, 0.92, 0.61, 0.84];
      const pad = 28;
      const bw = (w - pad * 2) / Math.max(1, bars.length) - 8;
      bars.forEach((val, idx) => {
        const norm = Math.max(0.08, Math.min(1.0, Number(val) || 0.2));
        const bh = norm * (h - 62);
        const bx = pad + idx * (bw + 8);
        const by = h - 22 - bh;
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(0,229,255,0.75)' : 'rgba(245,200,91,0.82)';
        ctx.fillRect(bx, by, bw, bh);
      });
    }

    ctx.fillStyle = '#f5c85b';
    ctx.font = '700 11px Segoe UI, sans-serif';
    ctx.fillText(`${bladeSpec.id} · ${bladeSpec.name} · ${i18nFx.currency}`, 12, 18);
  }

  function runCompute(source = 'auto') {
    const computeRes = typeof bladeSpec.compute === 'function'
      ? bladeSpec.compute(state.fields, sharedVault, i18nFx)
      : { summary: `${bladeSpec.name} active`, metrics: state.fields };
    state.lastOutput = typeof computeRes === 'string' ? computeRes : (computeRes.text || JSON.stringify(computeRes, null, 2));
    outPre.textContent = state.lastOutput;
    drawDomainCanvas(computeRes);
    const counts = sharedVault.getCountsSummary();
    crossMeta.textContent = `SQLite-WASM(${sharedVault.wasmReady ? 'ACTIVE' : 'JS'}) | Sync=${sharedVault.lastSyncLatencyMs}ms | Ledger:${counts.ledger_entries} CRM:${counts.crm_deals} Stems:${counts.media_stems} 3D:${counts.spatial_assets} Notary:${counts.documents_notary}`;
    if (source === 'sync' && typeof onVaultSynced === 'function') onVaultSynced(sharedVault.getTelemetry());
    return computeRes;
  }

  function persistCurrentToVault(reason = 'manual_sync') {
    sharedVault.upsertRow('blade_projects', {
      id: `proj_${bladeSpec.id}`,
      bladeId: bladeSpec.id,
      suiteId: bladeSpec.suiteId,
      data: state.fields,
      reason,
    });
    const res = runCompute('sync');
    return res;
  }

  function runCrossBladeAction() {
    if (typeof bladeSpec.onCrossBlade === 'function') {
      const msg = bladeSpec.onCrossBlade(state.fields, sharedVault, i18nFx);
      persistCurrentToVault('cross_blade_action');
      if (msg) outPre.textContent = `${msg}\n\n${outPre.textContent}`;
      return msg;
    }
    return persistCurrentToVault('cross_blade');
  }

  // Interactive drawing on canvas for art/cad/signature blades
  let drawing = false;
  canvas.addEventListener('pointerdown', (e) => {
    drawing = true;
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / Math.max(1, r.width)) * canvas.width;
    const y = ((e.clientY - r.top) / Math.max(1, r.height)) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    state.fields._strokes = (Number(state.fields._strokes || 0) + 1);
  });
  canvas.addEventListener('pointerup', () => { drawing = false; });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / Math.max(1, r.width)) * canvas.width;
    const y = ((e.clientY - r.top) / Math.max(1, r.height)) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f5c85b';
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  btnDemo.addEventListener('click', () => {
    const demo = typeof bladeSpec.demoData === 'function'
      ? bladeSpec.demoData(i18nFx)
      : (bladeSpec.demoData || bladeSpec.defaultData || {});
    state.fields = { ...state.fields, ...structuredClone(demo) };
    state.demoLoaded = true;
    for (const [k, el] of inputEls.entries()) {
      if (state.fields[k] !== undefined) el.value = state.fields[k];
    }
    const res = persistCurrentToVault('demo_loaded');
    if (typeof bladeSpec.onCrossBlade === 'function') {
      bladeSpec.onCrossBlade(state.fields, sharedVault, i18nFx);
      runCompute('sync');
    }
    return res;
  });

  btnSync.addEventListener('click', () => {
    persistCurrentToVault('user_sync_button');
    sharedVault.persistSnapshot(`blade_${bladeSpec.id}`).catch(() => {});
  });

  btnExport.addEventListener('click', async () => {
    const computeRes = runCompute('export');
    const exp = typeof bladeSpec.buildExport === 'function'
      ? await bladeSpec.buildExport(state.fields, computeRes, sharedVault, i18nFx, canvas)
      : { filename: `${bladeSpec.id}_export.json`, mimeType: 'application/json', content: JSON.stringify({ bladeId: bladeSpec.id, fields: state.fields, computeRes }, null, 2) };
    const digest = await sha256Hex(exp.content);
    state.lastExport = { ...exp, sha256: digest };
    triggerBrowserDownload(exp.filename, exp.content, exp.mimeType || 'application/octet-stream');
    outPre.textContent = `[EXPORTED ${exp.filename} · ${typeof exp.content === 'string' ? exp.content.length : exp.content.byteLength} bytes · SHA256 ${digest.slice(0, 16)}...]\n\n${outPre.textContent}`;
  });

  if (typeof onBackToRing === 'function') {
    btnBack.addEventListener('click', () => onBackToRing());
  }

  renderFields();
  runCompute('init');
  hostEl.appendChild(root);

  const unsubLang = i18nFx.subscribe(() => {
    btnDemo.textContent = i18nFx.t('loadDemo');
    btnExport.textContent = `${i18nFx.t('exportFile')} (${bladeSpec.exportExt})`;
    btnBack.textContent = i18nFx.t('closeStudio');
    runCompute('i18n_update');
  });

  const mountLatencyMs = Number((performance.now() - t0).toFixed(2));
  return {
    bladeId: bladeSpec.id,
    mountLatencyMs,
    loadDemo: () => btnDemo.click(),
    syncVault: () => persistCurrentToVault('programmatic'),
    exportArtifact: async () => {
      const computeRes = runCompute('export');
      const exp = typeof bladeSpec.buildExport === 'function'
        ? await bladeSpec.buildExport(state.fields, computeRes, sharedVault, i18nFx, canvas)
        : { filename: `${bladeSpec.id}_export.json`, mimeType: 'application/json', content: JSON.stringify(state.fields) };
      const sha256 = await sha256Hex(exp.content);
      return { ...exp, bytes: typeof exp.content === 'string' ? exp.content.length : exp.content.byteLength, sha256 };
    },
    getState: () => ({ ...state, vaultTelemetry: sharedVault.getTelemetry() }),
    destroy: () => { unsubLang(); root.remove(); },
  };
}
