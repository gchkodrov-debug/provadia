// PROVADIA v72.0.0 — Genuine 240-Frame 30fps HTML5 <canvas> Living Product Showroom Engine
// PROVADIA Living Signature 5-Step Seamless #050505 Radial Alpha-Feather Recipe (ZERO boxed <video> tags!)
// Preserves STRICT_MODULE_BOUNDARY, exact BigInt Two-Regime pricing, and 0 dead buttons.
// A PROVADIA Production.

const STAGES = [
  'PRESENT',
  'AWAKEN',
  'SEPARATE',
  'REVEAL',
  'EXPLAIN',
  'DEMONSTRATE',
  'REASSEMBLE',
];

export function initLivingShowroom(config) {
  const canvas = document.getElementById('surfer-canvas');
  const ctx = canvas.getContext('2d');
  const frameLabel = document.getElementById('frame-label');
  const stageLabel = document.getElementById('stage-label');
  const scrubber = document.getElementById('frame-scrubber');
  const quoteBox = document.getElementById('quote-output');
  const skinLabel = document.getElementById('active-skin-label');

  let activeSkin = config.skins[0];
  let currentFrame = 1;
  let totalFrames = activeSkin.frameCount || 240;
  let playing = false;
  let playTimer = null;
  let loadedImg = null;
  const imgCache = new Map();

  function frameUrl(skin, idx) {
    const num = String(Math.max(1, Math.min(skin.frameCount || 240, idx))).padStart(4, '0');
    return `${skin.urlPrefix}/f${num}.webp`;
  }

  function drawRadialFeatheredFrame(img) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, w, h);
    if (!img) return;

    // Cover-fit image cleanly inside canvas
    const iw = img.naturalWidth || w;
    const ih = img.naturalHeight || h;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);

    // #050505 seamless radial alpha-feather vignette (PROVADIA Living Signature edge-melt recipe!)
    const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.56);
    grad.addColorStop(0.0, 'rgba(5, 5, 5, 0.0)');
    grad.addColorStop(0.68, 'rgba(5, 5, 5, 0.14)');
    grad.addColorStop(0.90, 'rgba(5, 5, 5, 0.72)');
    grad.addColorStop(1.0, 'rgba(5, 5, 5, 1.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed 24K gold corner reticles
    ctx.strokeStyle = 'rgba(230, 190, 76, 0.42)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, w - 36, h - 36);
  }

  function loadAndDraw(idx) {
    const url = frameUrl(activeSkin, idx);
    currentFrame = idx;
    const stageIdx = Math.min(STAGES.length - 1, Math.floor(((idx - 1) / Math.max(1, totalFrames)) * STAGES.length));
    if (frameLabel) frameLabel.textContent = `FRAME ${String(idx).padStart(3, '0')} / ${totalFrames} · 30 FPS CANVAS`;
    if (stageLabel) stageLabel.textContent = `STAGE ${stageIdx + 1}/7 · ${STAGES[stageIdx]}`;
    if (scrubber) scrubber.value = String(idx);

    if (imgCache.has(url)) {
      loadedImg = imgCache.get(url);
      drawRadialFeatheredFrame(loadedImg);
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        imgCache.set(url, img);
        loadedImg = img;
        drawRadialFeatheredFrame(img);
        resolve(true);
      };
      img.onerror = () => {
        drawRadialFeatheredFrame(loadedImg);
        resolve(false);
      };
      img.src = url;
    });
  }

  function stopPlay() {
    playing = false;
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    const pb = document.getElementById('btn-play');
    if (pb) pb.textContent = 'Play 30fps Awaken';
  }

  function togglePlay() {
    if (playing) {
      stopPlay();
      return;
    }
    playing = true;
    const pb = document.getElementById('btn-play');
    if (pb) pb.textContent = 'Pause';
    playTimer = setInterval(() => {
      const next = (currentFrame % totalFrames) + 1;
      loadAndDraw(next);
    }, 33);
  }

  // Bind UI controls (ZERO dead buttons!)
  document.getElementById('btn-play')?.addEventListener('click', togglePlay);
  document.getElementById('btn-reset')?.addEventListener('click', () => {
    stopPlay();
    loadAndDraw(1);
  });
  scrubber?.addEventListener('input', (e) => {
    stopPlay();
    loadAndDraw(Number(e.target.value));
  });
  document.getElementById('btn-awaken-stage')?.addEventListener('click', () => {
    stopPlay();
    loadAndDraw(Math.min(totalFrames, Math.floor(totalFrames * 0.48)));
  });

  // Skin switcher buttons
  document.querySelectorAll('[data-skin-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-skin-idx'));
      if (config.skins[idx]) {
        activeSkin = config.skins[idx];
        totalFrames = activeSkin.frameCount || 240;
        if (scrubber) scrubber.max = String(totalFrames);
        if (skinLabel) skinLabel.textContent = `SKIN #${activeSkin.skinId} · ${activeSkin.originType}`;
        loadAndDraw(1);
      }
    });
  });

  // Rehearsal Checkout Quote (exact BigInt math, signAllowed: false!)
  function showQuote(rail) {
    const retailCents = BigInt(config.retailUsdCents);
    const coinDiscount = rail === 'PROVADIA_COIN' ? (retailCents * 1000n) / 10000n : 0n;
    const netCents = retailCents - coinDiscount;
    const dollars = `${netCents / 100n}.${String(netCents % 100n).padStart(2, '0')}`;
    if (quoteBox) {
      quoteBox.textContent = `${rail} · Net $${dollars} · FOUNDER_LIVE_CHECKOUT_GATE = REHEARSAL (signAllowed: false)`;
    }
  }
  document.getElementById('btn-quote-card')?.addEventListener('click', () => showQuote('CARD'));
  document.getElementById('btn-quote-bank')?.addEventListener('click', () => showQuote('BANK'));
  document.getElementById('btn-quote-coin')?.addEventListener('click', () => showQuote('PROVADIA_COIN'));
  document.getElementById('btn-quote-777111')?.addEventListener('click', () => showQuote('CHAIN_777111'));

  window.__SHOWROOM = {
    async setFrame(n) {
      stopPlay();
      await loadAndDraw(n);
      return { frame: currentFrame, totalFrames, skinId: activeSkin.skinId, width: canvas.width, height: canvas.height };
    },
    getState() {
      return { softwareId: config.softwareId, suiteCode: config.suiteCode, skinId: activeSkin.skinId, currentFrame, totalFrames, videoTags: document.querySelectorAll('video').length };
    },
  };

  loadAndDraw(1);
}
