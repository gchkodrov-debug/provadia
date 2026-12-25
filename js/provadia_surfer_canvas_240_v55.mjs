/**
 * PROVADIA v55.0.0 — Universal <ProvadiaSurferCanvas240 /> Engine
 * ===============================================================
 * Exact PROVADIA Living Signature ("The AI Surfer") 5-Step HTML5 Canvas Scrollytelling Engine:
 *   1. Real 240-frame 30fps photorealistic WebP packs (1920w desktop / 120-frame 960w mobile)
 *      served with CORS headers from https://api.provadiacoin.com/media/surfer240_v55/<packId>/
 *   2. Automatic Frame 0001 outer-perimeter eyedropper pixel sampling + #050505 seamless blending
 *      + CSS radial alpha-feather mask so 100% of rectangular canvas edges vanish
 *   3. 360vh scroll track + 100vw x 100vh sticky viewport + 60fps rAF lerp (factor 0.14)
 *      + mouse-wheel, touch-drag, 1-click AWAKEN INSTRUMENT, and SEAL ARTIFACT (0.0000 drift)
 *   4. Strict 7-stage frame milestones:
 *        001-025 PRESENT      (sealed artifact in #050505; 0 SaaS form grids, 0 leader lines)
 *        026-049 AWAKEN       (spark ignition / iris activation)
 *        050-074 SEPARATE     (mechanical layer separation)
 *        075-109 REVEAL       (24k gold #f5c84c SVG leader lines + blur(18px) hotspot pills)
 *        110-134 EXPLAIN      (exploded layers + live telemetry callouts at peak clarity)
 *        135-175 DEMONSTRATE  (translucent smoked-glass working drawer over exploded artifact)
 *        176-240 REASSEMBLE   (clean closure back to Frame 001 sealed state)
 *   5. Strictly 6 uniform 36px obsidian-gold bottom keys (WCAG AAA >= 7:1 contrast).
 */

export const MEDIA_BASE_240 = 'https://api.provadiacoin.com/media/surfer240_v55';

export function resolveMilestoneForFrame(frameNum) {
  const f = Math.max(1, Math.min(240, Math.round(frameNum || 1)));
  if (f <= 25) return { index: 0, name: 'PRESENT', kicker: 'STAGE 1 • PRESENT (FRAMES 001–025)', headline: 'Artifact sealed whole in pure #050505 horological space.' };
  if (f <= 49) return { index: 1, name: 'AWAKEN', kicker: 'STAGE 2 • AWAKEN (FRAMES 026–049)', headline: '24k spark ignition awakens core escapement.' };
  if (f <= 74) return { index: 2, name: 'SEPARATE', kicker: 'STAGE 3 • SEPARATE (FRAMES 050–074)', headline: 'Mechanical strata and brass rings separate cleanly in mid-air.' };
  if (f <= 109) return { index: 3, name: 'REVEAL', kicker: 'STAGE 4 • REVEAL (FRAMES 075–109)', headline: 'Golden CAD leader lines lock onto floating functional components.' };
  if (f <= 134) return { index: 4, name: 'EXPLAIN', kicker: 'STAGE 5 • EXPLAIN (FRAMES 110–134)', headline: 'Select any floating part pill to open its translucent working drawer.' };
  if (f <= 175) return { index: 5, name: 'DEMONSTRATE', kicker: 'STAGE 6 • DEMONSTRATE (FRAMES 135–175)', headline: 'Live local workstation runs cleanly over the exploded artifact.' };
  return { index: 6, name: 'REASSEMBLE', kicker: 'STAGE 7 • REASSEMBLE (FRAMES 176–240)', headline: 'Harmonic convergence locking back to 0.0000 sealed state.' };
}

function pad4(n) {
  return String(Math.max(1, Math.round(n))).padStart(4, '0');
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sampleEdgeColorRgb(img) {
  try {
    const w = 64;
    const h = 36;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d', { willReadFrequently: true });
    if (!octx) return { r: 5, g: 5, b: 5, hex: '#050505' };
    octx.drawImage(img, 0, 0, w, h);
    const d = octx.getImageData(0, 0, w, h).data;
    let sr = 0; let sg = 0; let sb = 0; let n = 0;
    for (let x = 0; x < w; x++) {
      for (const y of [0, h - 1]) {
        const idx = (y * w + x) * 4;
        sr += d[idx]; sg += d[idx + 1]; sb += d[idx + 2]; n++;
      }
    }
    const r = Math.round(sr / Math.max(1, n));
    const g = Math.round(sg / Math.max(1, n));
    const b = Math.round(sb / Math.max(1, n));
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    return { r, g, b, hex, lockedHex: '#050505' };
  } catch {
    return { r: 5, g: 5, b: 5, hex: '#050505', lockedHex: '#050505' };
  }
}

export function mountProvadiaSurferCanvas240(hostEl, opts = {}) {
  const host = typeof hostEl === 'string' ? document.querySelector(hostEl) : hostEl;
  if (!host) throw new Error('ProvadiaSurferCanvas240: host element not found');

  const packId = String(opts.packId || 'scroll_501_horology_240');
  const mediaBase = String(opts.mediaBase || MEDIA_BASE_240).replace(/\/+$/, '');
  const title = String(opts.title || 'PROVADIA SOVEREIGN INSTRUMENT');
  const subtitle = String(opts.subtitle || '240-Frame 30fps Living Horology • #050505 Seamless Canvas');
  const compact = Boolean(opts.compact);
  const allowScrollDrive = opts.allowScrollDrive !== false;
  let hotspots = Array.isArray(opts.hotspots) ? opts.hotspots.slice() : [];
  const renderDrawerContent = typeof opts.renderDrawerContent === 'function'
    ? opts.renderDrawerContent
    : ((hs) => `<div style="color:#d6e4f5;font-size:13px;line-height:1.5;"><b>${esc(hs?.label || 'Component')}</b><p>${esc(hs?.summary || '')}</p></div>`);
  const onActionKey = typeof opts.onActionKey === 'function' ? opts.onActionKey : null;
  const onStageChange = typeof opts.onStageChange === 'function' ? opts.onStageChange : null;

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
  const seqCount = isMobile ? 120 : 240;
  const framePrefix = isMobile ? 'm' : 'f';
  const totalFrames = 240;

  const state = {
    packId,
    title,
    isMobile,
    loadedCount: 0,
    targetFrame: 1,
    currentFrame: 1,
    lastDrawnFrame: -1,
    stage: resolveMilestoneForFrame(1),
    hotspotsVisible: false,
    drawerOpen: false,
    activeHotspotId: null,
    eyedropperEdgeRgb: { r: 5, g: 5, b: 5, hex: '#050505', lockedHex: '#050505' },
    disposed: false,
    autoTweenTo: null,
    loopSealAfterClose: false,
  };

  // Root DOM — zero visible canvas borders, pure #050505 luxury backdrop
  host.innerHTML = `
    <div class="ps240-stage-root" data-pack-id="${esc(packId)}">
      <div class="ps240-scroll-track ${compact ? 'ps240-compact' : ''}">
        <div class="ps240-sticky-viewport">
          <div class="ps240-canvas-wrap">
            <canvas class="ps240-canvas" aria-label="${esc(title)} 240-frame interactive artifact"></canvas>
          </div>

          <div class="ps240-top-telemetry">
            <div class="ps240-crown-plaque">
              <span class="ps240-crown-title">${esc(title)}</span>
              <span class="ps240-stage-pill" data-ps240-badge>FRAME 001/240 • PRESENT</span>
            </div>
            <div class="ps240-quick-scrub-row">
              <span style="font-family:ui-monospace,Consolas,monospace;font-size:10.5px;color:#9cc2df;padding:5px 10px;border-radius:999px;background:rgba(7,11,20,0.8);border:1px solid rgba(0,229,255,0.28);" data-ps240-subtitle>${esc(subtitle)}</span>
            </div>
          </div>

          <div class="ps240-leaders-layer" data-ps240-leaders>
            <svg class="ps240-svg-leaders" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"></svg>
            <div class="ps240-hotspots-host"></div>
          </div>

          <div class="ps240-beat-caption" data-ps240-beat>
            <div class="ps240-beat-kicker">${esc(state.stage.kicker)}</div>
            <div class="ps240-beat-headline">${esc(state.stage.headline)}</div>
          </div>

          <aside class="ps240-glass-drawer" data-ps240-drawer aria-label="Living Instrument Working Drawer">
            <div class="ps240-drawer-head">
              <div>
                <div class="ps240-drawer-kicker" data-ps240-drawer-kicker>BLADE WORKSTATION</div>
                <h2 class="ps240-drawer-title" data-ps240-drawer-title>${esc(title)}</h2>
              </div>
              <button type="button" class="ps240-drawer-close" data-ps240-drawer-close>CLOSE DRAWER ✕</button>
            </div>
            <div class="ps240-drawer-body" data-ps240-drawer-body></div>
          </aside>

          <nav class="ps240-bottom-keys-6" aria-label="Horological 6-Key Control Strip">
            <button type="button" class="ps240-key-btn is-active" data-ps240-key="present">01 PRESENT</button>
            <button type="button" class="ps240-key-btn" data-ps240-key="awaken">02 AWAKEN</button>
            <button type="button" class="ps240-key-btn" data-ps240-key="reveal">03 LEADER LINES</button>
            <button type="button" class="ps240-key-btn" data-ps240-key="drawer">04 WORKSTATION</button>
            <button type="button" class="ps240-key-btn" data-ps240-key="vault">05 EXPORT / VAULT</button>
            <button type="button" class="ps240-key-btn" data-ps240-key="seal">06 SEAL ARTIFACT</button>
          </nav>
        </div>
      </div>
    </div>
  `;

  const root = host.querySelector('.ps240-stage-root');
  const track = host.querySelector('.ps240-scroll-track');
  const viewport = host.querySelector('.ps240-sticky-viewport');
  const canvas = host.querySelector('canvas.ps240-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const badgeEl = host.querySelector('[data-ps240-badge]');
  const leadersLayer = host.querySelector('[data-ps240-leaders]');
  const svgLeaders = host.querySelector('svg.ps240-svg-leaders');
  const hotspotsHost = host.querySelector('.ps240-hotspots-host');
  const beatEl = host.querySelector('[data-ps240-beat]');
  const beatKicker = beatEl.querySelector('.ps240-beat-kicker');
  const beatHeadline = beatEl.querySelector('.ps240-beat-headline');
  const drawerEl = host.querySelector('[data-ps240-drawer]');
  const drawerKickerEl = host.querySelector('[data-ps240-drawer-kicker]');
  const drawerTitleEl = host.querySelector('[data-ps240-drawer-title]');
  const drawerBodyEl = host.querySelector('[data-ps240-drawer-body]');
  const drawerCloseBtn = host.querySelector('[data-ps240-drawer-close]');
  const keyBtns = Array.from(host.querySelectorAll('[data-ps240-key]'));

  const frameCache = new Array(seqCount + 1).fill(null);

  function mapFrameToSeqIndex(frameNum) {
    const f = Math.max(1, Math.min(240, Math.round(frameNum)));
    if (seqCount === 240) return f;
    return Math.max(1, Math.min(seqCount, Math.round(((f - 1) / 239) * (seqCount - 1)) + 1));
  }

  function frameUrl(seqIdx) {
    return `${mediaBase}/${encodeURIComponent(packId)}/${framePrefix}${pad4(seqIdx)}.webp`;
  }

  function loadSeqFrame(seqIdx, onReady) {
    if (seqIdx < 1 || seqIdx > seqCount) return;
    const existing = frameCache[seqIdx];
    if (existing) {
      if (existing.complete && existing.naturalWidth > 0 && onReady) onReady(existing);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    frameCache[seqIdx] = img;
    img.onload = () => {
      state.loadedCount++;
      if (seqIdx === 1) {
        state.eyedropperEdgeRgb = sampleEdgeColorRgb(img);
        root.style.backgroundColor = '#050505';
      }
      state.lastDrawnFrame = -1;
      if (onReady) onReady(img);
    };
    img.onerror = () => {};
    img.src = frameUrl(seqIdx);
  }

  function getNearestLoadedImage(targetSeqIdx) {
    const exact = frameCache[targetSeqIdx];
    if (exact && exact.complete && exact.naturalWidth > 0) return exact;
    for (let d = 1; d < seqCount; d++) {
      if (targetSeqIdx - d >= 1) {
        const prev = frameCache[targetSeqIdx - d];
        if (prev && prev.complete && prev.naturalWidth > 0) return prev;
      }
      if (targetSeqIdx + d <= seqCount) {
        const next = frameCache[targetSeqIdx + d];
        if (next && next.complete && next.naturalWidth > 0) return next;
      }
    }
    return null;
  }

  function resizeCanvas() {
    const rect = viewport.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.round(rect.width * dpr));
    const h = Math.max(240, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      state.lastDrawnFrame = -1;
    }
  }

  function drawFrame(frameNum) {
    const f = Math.max(1, Math.min(240, Math.round(frameNum)));
    const seqIdx = mapFrameToSeqIndex(f);
    const img = getNearestLoadedImage(seqIdx);
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);

    if (img && img.naturalWidth > 0) {
      // Scale cover/contain hybrid centered cleanly inside #050505 luxury void
      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight) * 0.96;
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(img.naturalHeight * scale);
      const dx = Math.round((w - dw) / 2);
      const dy = Math.round((h - dh) / 2);
      ctx.drawImage(img, dx, dy, dw, dh);

      // Edge-invisible radial outer #050505 blend
      const cx = w / 2;
      const cy = h / 2;
      const rInner = Math.min(dw, dh) * 0.36;
      const rOuter = Math.max(dw, dh) * 0.54;
      const grad = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
      grad.addColorStop(0, 'rgba(5,5,5,0)');
      grad.addColorStop(0.75, 'rgba(5,5,5,0.22)');
      grad.addColorStop(1, 'rgba(5,5,5,1)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    state.lastDrawnFrame = f;
  }

  function renderHotspotsAndLeaders() {
    if (!hotspots.length) {
      svgLeaders.innerHTML = '';
      hotspotsHost.innerHTML = '';
      return;
    }
    svgLeaders.innerHTML = hotspots.map((hs) => {
      const ax = Math.max(5, Math.min(95, Number(hs.anchorX ?? 50))) * 10;
      const ay = Math.max(8, Math.min(90, Number(hs.anchorY ?? 50))) * 10;
      const px = Math.max(8, Math.min(92, Number(hs.pillX ?? hs.anchorX ?? 50))) * 10;
      const py = Math.max(12, Math.min(84, Number(hs.pillY ?? hs.anchorY ?? 50))) * 10;
      const mx = Math.round((ax + px) / 2);
      return `
        <polyline class="ps240-leader-line" points="${ax},${ay} ${mx},${py} ${px},${py}" />
        <circle class="ps240-leader-anchor-outer" cx="${ax}" cy="${ay}" r="7" />
        <circle class="ps240-leader-anchor-inner" cx="${ax}" cy="${ay}" r="3.2" />
      `;
    }).join('');

    hotspotsHost.innerHTML = hotspots.map((hs) => {
      const px = Math.max(8, Math.min(92, Number(hs.pillX ?? hs.anchorX ?? 50)));
      const py = Math.max(12, Math.min(84, Number(hs.pillY ?? hs.anchorY ?? 50)));
      const isSelected = hs.id === state.activeHotspotId && state.drawerOpen;
      return `
        <button type="button" class="ps240-hotspot-pill ${isSelected ? 'is-selected' : ''}"
                data-ps240-hotspot="${esc(hs.id)}"
                style="left:${px}%;top:${py}%;">
          <span class="ps240-hotspot-code">${esc(hs.code || hs.id)}</span>
          <span>${esc(hs.label)}</span>
        </button>
      `;
    }).join('');

    hotspotsHost.querySelectorAll('[data-ps240-hotspot]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openHotspotDrawer(btn.getAttribute('data-ps240-hotspot'));
      });
    });
  }

  function updateUiForFrame(frameNum) {
    const f = Math.max(1, Math.min(240, Math.round(frameNum)));
    const ms = resolveMilestoneForFrame(f);
    state.stage = ms;
    const fStr = String(f).padStart(3, '0');
    badgeEl.textContent = `FRAME ${fStr}/240 • ${ms.name}`;

    // Leaders strictly visible ONLY in Frames 075..175
    const showLeaders = f >= 75 && f <= 175 && hotspots.length > 0;
    if (showLeaders !== state.hotspotsVisible) {
      state.hotspotsVisible = showLeaders;
      leadersLayer.classList.toggle('is-active', showLeaders);
    }

    // In Frames 001-025 (PRESENT) or 176-240 (REASSEMBLE), close drawer cleanly so Frame 001 has 0 exposed SaaS grids
    if ((f <= 25 || f >= 176) && state.drawerOpen) {
      closeDrawer();
    }

    beatKicker.textContent = ms.kicker;
    beatHeadline.textContent = ms.headline;
    beatEl.style.opacity = state.drawerOpen ? '0.2' : '1';

    keyBtns.forEach((b) => {
      const k = b.getAttribute('data-ps240-key');
      const active =
        (k === 'present' && f <= 25) ||
        (k === 'awaken' && f > 25 && f < 75) ||
        (k === 'reveal' && f >= 75 && f <= 175 && !state.drawerOpen) ||
        (k === 'drawer' && state.drawerOpen) ||
        (k === 'seal' && f >= 176);
      b.classList.toggle('is-active', active);
    });

    if (onStageChange) {
      try { onStageChange({ frame: f, stage: ms, hotspotsVisible: showLeaders, drawerOpen: state.drawerOpen }); } catch {}
    }
  }

  function openHotspotDrawer(hotspotId) {
    const target = hotspots.find((h) => h.id === hotspotId) || hotspots[0];
    if (!target) return null;
    if (state.currentFrame < 110 || state.currentFrame > 175) {
      seekToFrame(140, { immediate: opts.reducedMotion || false });
    }
    state.activeHotspotId = target.id;
    state.drawerOpen = true;
    drawerEl.classList.add('is-open');
    drawerKickerEl.textContent = `${target.code || target.id} • TRANSLUCENT GLASS WORKSTATION`;
    drawerTitleEl.textContent = target.label || title;
    drawerBodyEl.innerHTML = '';
    const rendered = renderDrawerContent(target, drawerBodyEl, controller);
    if (typeof rendered === 'string') {
      drawerBodyEl.innerHTML = rendered;
    } else if (rendered instanceof HTMLElement && rendered.parentElement !== drawerBodyEl) {
      drawerBodyEl.appendChild(rendered);
    }
    renderHotspotsAndLeaders();
    updateUiForFrame(Math.round(state.currentFrame));
    return target;
  }

  function closeDrawer() {
    state.drawerOpen = false;
    drawerEl.classList.remove('is-open');
    renderHotspotsAndLeaders();
    updateUiForFrame(Math.round(state.currentFrame));
  }

  function seekToFrame(frameNum, seekOpts = {}) {
    const clamped = Math.max(1, Math.min(240, Number(frameNum) || 1));
    state.targetFrame = clamped;
    state.autoTweenTo = null;
    state.loopSealAfterClose = false;
    loadSeqFrame(mapFrameToSeqIndex(clamped), () => {
      state.lastDrawnFrame = -1;
      drawFrame(Math.round(state.currentFrame));
    });
    if (seekOpts.immediate) {
      state.currentFrame = clamped;
      drawFrame(clamped);
      updateUiForFrame(clamped);
    }
    if (seekOpts.openDrawer) {
      const hsId = seekOpts.hotspotId || state.activeHotspotId || (hotspots[0] && hotspots[0].id);
      if (hsId) openHotspotDrawer(hsId);
    } else if (seekOpts.closeDrawer) {
      closeDrawer();
    }
    return getState();
  }

  function awakenInstrument(targetF = 120) {
    closeDrawer();
    state.autoTweenTo = targetF;
    state.targetFrame = targetF;
    state.loopSealAfterClose = false;
    return getState();
  }

  function sealArtifact() {
    closeDrawer();
    state.autoTweenTo = 240;
    state.targetFrame = 240;
    state.loopSealAfterClose = true;
    return getState();
  }

  function setHotspots(newList) {
    hotspots = Array.isArray(newList) ? newList.slice() : [];
    renderHotspotsAndLeaders();
    updateUiForFrame(Math.round(state.currentFrame));
  }

  function getState() {
    const f = Math.round(state.currentFrame);
    const rect = canvas.getBoundingClientRect();
    const cs = window.getComputedStyle(canvas);
    return {
      packId,
      isMobile,
      seqCount,
      loadedCount: state.loadedCount,
      targetFrame: Math.round(state.targetFrame),
      currentFrame: f,
      stage: state.stage,
      hotspotsCount: hotspots.length,
      hotspotsVisible: state.hotspotsVisible,
      drawerOpen: state.drawerOpen,
      activeHotspotId: state.activeHotspotId,
      eyedropperEdgeRgb: state.eyedropperEdgeRgb,
      canvasBorderWidth: cs.borderTopWidth,
      canvasRect: { width: Math.round(rect.width), height: Math.round(rect.height) },
      pageBg: window.getComputedStyle(root).backgroundColor,
    };
  }

  // Event bindings
  drawerCloseBtn.addEventListener('click', () => closeDrawer());

  keyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-ps240-key');
      if (k === 'present') {
        closeDrawer();
        seekToFrame(1, { immediate: true });
      } else if (k === 'awaken') {
        awakenInstrument(95);
      } else if (k === 'reveal') {
        closeDrawer();
        seekToFrame(120, { immediate: true });
      } else if (k === 'drawer') {
        seekToFrame(140, { immediate: true, openDrawer: true });
      } else if (k === 'vault') {
        if (onActionKey) onActionKey('vault', controller);
        else seekToFrame(140, { immediate: true, openDrawer: true });
      } else if (k === 'seal') {
        sealArtifact();
      }
      if (onActionKey && k !== 'vault') {
        try { onActionKey(k, controller); } catch {}
      }
    });
  });

  // Scroll mapping inside 360vh track
  const onScroll = () => {
    if (!allowScrollDrive || state.disposed || state.autoTweenTo !== null) return;
    const tr = track.getBoundingClientRect();
    const maxScroll = Math.max(1, tr.height - window.innerHeight);
    const scrolled = Math.max(0, Math.min(maxScroll, -tr.top));
    const progress = scrolled / maxScroll;
    state.targetFrame = 1 + progress * 239;
  };
  if (allowScrollDrive) {
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Touch drag scrubbing directly on canvas when track doesn't scroll
  let touchStartY = null;
  let touchStartFrame = 1;
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      touchStartY = e.touches[0].clientY;
      touchStartFrame = state.targetFrame;
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (touchStartY !== null && e.touches && e.touches[0]) {
      const dy = touchStartY - e.touches[0].clientY;
      state.autoTweenTo = null;
      state.targetFrame = Math.max(1, Math.min(240, touchStartFrame + dy * 0.45));
    }
  }, { passive: true });

  // Priority keyframe preloading then progressive fill
  const priorityFrames = [1, 15, 30, 45, 60, 75, 90, 105, 120, 135, 140, 155, 175, 195, 215, 240]
    .map((f) => mapFrameToSeqIndex(f));
  loadSeqFrame(1, () => {
    drawFrame(state.currentFrame);
  });
  for (const sIdx of priorityFrames) {
    if (sIdx !== 1) loadSeqFrame(sIdx);
  }
  let bgLoadCursor = 2;
  const bgPreloadTimer = setInterval(() => {
    if (state.disposed) { clearInterval(bgPreloadTimer); return; }
    for (let batch = 0; batch < 6 && bgLoadCursor <= seqCount; batch++, bgLoadCursor++) {
      loadSeqFrame(bgLoadCursor);
    }
    if (bgLoadCursor > seqCount) clearInterval(bgPreloadTimer);
  }, 90);

  // 60fps requestAnimationFrame lerp loop (factor 0.14)
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });
  renderHotspotsAndLeaders();

  const reduceMotion = typeof window !== 'undefined'
    && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerpFactor = reduceMotion ? 1.0 : 0.14;

  let rafId = null;
  function tick() {
    if (state.disposed) return;
    if (state.autoTweenTo !== null) {
      const delta = state.autoTweenTo - state.targetFrame;
      if (Math.abs(delta) < 0.8) {
        state.targetFrame = state.autoTweenTo;
        if (state.loopSealAfterClose && state.autoTweenTo === 240) {
          state.loopSealAfterClose = false;
          state.autoTweenTo = null;
          state.targetFrame = 1;
          state.currentFrame = 1; // exact 0.0000 reset on Frame 240 seal
        } else {
          state.autoTweenTo = null;
        }
      } else {
        state.targetFrame += Math.sign(delta) * Math.min(Math.abs(delta), 3.6);
      }
    }

    const diff = state.targetFrame - state.currentFrame;
    if (Math.abs(diff) > 0.05) {
      state.currentFrame += diff * lerpFactor;
    } else {
      state.currentFrame = state.targetFrame;
    }

    const rounded = Math.max(1, Math.min(240, Math.round(state.currentFrame)));
    if (rounded !== state.lastDrawnFrame) {
      drawFrame(rounded);
      updateUiForFrame(rounded);
    }
    rafId = requestAnimationFrame(tick);
  }
  rafId = requestAnimationFrame(tick);

  const controller = {
    getState,
    seekToFrame,
    awakenInstrument,
    openHotspotDrawer,
    closeDrawer,
    sealArtifact,
    setHotspots,
    dispose() {
      state.disposed = true;
      clearInterval(bgPreloadTimer);
      if (rafId) cancelAnimationFrame(rafId);
      if (allowScrollDrive) window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resizeCanvas);
    },
  };

  if (typeof window !== 'undefined') {
    window.__PROVADIA_SURFER_240__ = controller;
    window.__PROVADIA_SURFER_240_INSTANCES__ = window.__PROVADIA_SURFER_240_INSTANCES__ || [];
    window.__PROVADIA_SURFER_240_INSTANCES__.push(controller);
  }

  return controller;
}

export default mountProvadiaSurferCanvas240;
