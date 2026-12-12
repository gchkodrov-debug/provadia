/**
 * PROVADIA Order 05 — Atlantis Waterfront District v8
 * Procedural PBR Material & CanvasTexture Generator
 *
 * Generates crisp procedural albedo + bumpMap CanvasTextures with RepeatWrapping
 * for coastal stone, harbor cobblestones, weathered Mediterranean-Atlantean stuccos,
 * tiled/slate roofs, aged harbor timber, brushed orichalcum gold, patinated bronze,
 * striped shop awnings, lush coastal foliage/blossoms, and reflective mullioned glass.
 */

function createPrng(seed) {
  let state = seed >>> 0;
  return function rand() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvasPair(size) {
  if (typeof document === 'undefined') {
    return null;
  }
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  return {
    size,
    colorCanvas,
    bumpCanvas,
    ctx: colorCanvas.getContext('2d'),
    bctx: bumpCanvas.getContext('2d'),
  };
}

function finalizeTexture(THREE, canvas, isColor, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (isColor && 'colorSpace' in tex && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function drawNoiseSpeckles(ctx, bctx, size, rand, count, colorAlpha, bumpAlpha) {
  for (let i = 0; i < count; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 2.2;
    const light = rand() > 0.5;
    ctx.fillStyle = light
      ? `rgba(255,248,236,${(rand() * colorAlpha).toFixed(3)})`
      : `rgba(24,18,14,${(rand() * colorAlpha).toFixed(3)})`;
    ctx.fillRect(x, y, r, r);

    const bv = light ? Math.floor(175 + rand() * 70) : Math.floor(60 + rand() * 65);
    bctx.fillStyle = `rgba(${bv},${bv},${bv},${(rand() * bumpAlpha).toFixed(3)})`;
    bctx.fillRect(x, y, r, r);
  }
}

function makePbrFromPainter(THREE, size, painter, matParams) {
  const pair = makeCanvasPair(size);
  if (!pair) {
    return new THREE.MeshStandardMaterial({
      color: matParams.fallbackColor ?? 0xb8b0a4,
      roughness: matParams.roughness ?? 0.85,
      metalness: matParams.metalness ?? 0.05,
      side: matParams.side ?? THREE.FrontSide,
    });
  }
  painter(pair.ctx, pair.bctx, size);
  const repeatX = matParams.repeatX ?? 1;
  const repeatY = matParams.repeatY ?? 1;
  const map = finalizeTexture(THREE, pair.colorCanvas, true, repeatX, repeatY);
  const bumpMap = finalizeTexture(THREE, pair.bumpCanvas, false, repeatX, repeatY);

  const opts = {
    map,
    bumpMap,
    bumpScale: matParams.bumpScale ?? 0.06,
    roughness: matParams.roughness ?? 0.82,
    metalness: matParams.metalness ?? 0.04,
    side: matParams.side ?? THREE.FrontSide,
  };
  if (matParams.transparent) {
    opts.transparent = true;
    opts.opacity = matParams.opacity ?? 0.9;
  }
  if (matParams.emissive !== undefined) {
    opts.emissive = new THREE.Color(matParams.emissive);
    opts.emissiveIntensity = matParams.emissiveIntensity ?? 0.0;
  }
  return new THREE.MeshStandardMaterial(opts);
}

/**
 * Rounded rectangle helper for cobblestones & dressed ashlar blocks.
 */
function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.45, h * 0.45);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function paintCobble(ctx, bctx, s) {
  const rand = createPrng(101);
  // Dark damp mortar bed
  ctx.fillStyle = '#36332f';
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#1d1d1d';
  bctx.fillRect(0, 0, s, s);

  const rows = 10;
  const rowH = s / rows;
  const palette = [
    [136, 130, 120],
    [122, 118, 112],
    [148, 138, 124],
    [108, 110, 114],
    [154, 144, 130],
    [116, 112, 105],
  ];

  for (let row = 0; row < rows; row++) {
    const cols = 8;
    const baseW = s / cols;
    const stagger = (row % 2) * (baseW * 0.48);
    // Fan-arc wave across columns for classic European/Atlantean harbor pavers
    for (let col = -1; col <= cols; col++) {
      const jitterW = (rand() - 0.5) * 3.5;
      const w = baseW - 4.2 + jitterW * 0.4;
      const h = rowH - 4.2;
      const waveY = Math.sin((col / cols) * Math.PI * 2 + row * 0.35) * 2.4;
      const x = col * baseW + stagger + 2.1;
      const y = row * rowH + 2.1 + waveY;

      const base = palette[Math.floor(rand() * palette.length)];
      const shift = Math.floor((rand() - 0.5) * 18);
      const r = Math.min(255, Math.max(40, base[0] + shift));
      const g = Math.min(255, Math.max(40, base[1] + shift));
      const b = Math.min(255, Math.max(40, base[2] + shift));

      const grad = ctx.createRadialGradient(x + w * 0.4, y + h * 0.35, 2, x + w * 0.5, y + h * 0.5, w * 0.7);
      grad.addColorStop(0, `rgb(${Math.min(255, r + 18)},${Math.min(255, g + 16)},${Math.min(255, b + 14)})`);
      grad.addColorStop(1, `rgb(${Math.max(25, r - 20)},${Math.max(25, g - 20)},${Math.max(25, b - 18)})`);

      for (const ox of [-s, 0, s]) {
        for (const oy of [-s, 0, s]) {
          if (x + ox + w < 0 || x + ox > s || y + oy + h < 0 || y + oy > s) continue;
          roundRectPath(ctx, x + ox, y + oy, w, h, 5);
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = 'rgba(28,25,22,0.45)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          const bGrad = bctx.createRadialGradient(
            x + ox + w * 0.45, y + oy + h * 0.4, 2,
            x + ox + w * 0.5, y + oy + h * 0.5, w * 0.65
          );
          bGrad.addColorStop(0, '#f2f2f2');
          bGrad.addColorStop(0.75, '#bababa');
          bGrad.addColorStop(1, '#585858');
          roundRectPath(bctx, x + ox, y + oy, w, h, 5);
          bctx.fillStyle = bGrad;
          bctx.fill();
        }
      }
    }
  }
  drawNoiseSpeckles(ctx, bctx, s, rand, 1800, 0.14, 0.25);
}

function paintAshlarStone(ctx, bctx, s) {
  const rand = createPrng(202);
  ctx.fillStyle = '#756d60';
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#282828';
  bctx.fillRect(0, 0, s, s);

  const courses = 8;
  const ch = s / courses;
  for (let row = 0; row < courses; row++) {
    const blocks = row % 2 === 0 ? 4 : 5;
    const bw = s / blocks;
    const offset = (row % 2) * (bw * 0.45);
    for (let col = -1; col <= blocks; col++) {
      const x = col * bw + offset + 2.2;
      const y = row * ch + 2.2;
      const w = bw - 4.4;
      const h = ch - 4.4;
      const tone = 186 + Math.floor((rand() - 0.5) * 28);
      const warmR = Math.min(242, tone + 16);
      const warmG = Math.min(234, tone + 6);
      const warmB = Math.max(125, tone - 14);

      for (const ox of [-s, 0, s]) {
        if (x + ox + w < 0 || x + ox > s) continue;
        const g = ctx.createLinearGradient(x + ox, y, x + ox, y + h);
        g.addColorStop(0, `rgb(${Math.min(255, warmR + 10)},${Math.min(255, warmG + 8)},${Math.min(255, warmB + 6)})`);
        g.addColorStop(1, `rgb(${Math.max(80, warmR - 16)},${Math.max(75, warmG - 15)},${Math.max(65, warmB - 14)})`);
        roundRectPath(ctx, x + ox, y, w, h, 3);
        ctx.fillStyle = g;
        ctx.fill();

        // Subtle horizontal chisel marks
        ctx.strokeStyle = 'rgba(110,98,82,0.16)';
        ctx.lineWidth = 1;
        for (let k = 0; k < 3; k++) {
          const ly = y + 5 + rand() * (h - 10);
          ctx.beginPath();
          ctx.moveTo(x + ox + 5, ly);
          ctx.lineTo(x + ox + w - 5, ly);
          ctx.stroke();
        }

        // Occasional coastal salt/lichen trace near bottom joints
        if (rand() > 0.72) {
          ctx.fillStyle = 'rgba(104,116,92,0.14)';
          ctx.fillRect(x + ox + 4, y + h - 7, w * (0.3 + rand() * 0.5), 5);
        }

        // Bump height
        const bv = 195 + Math.floor((rand() - 0.5) * 32);
        roundRectPath(bctx, x + ox, y, w, h, 3);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fill();
        bctx.strokeStyle = '#686868';
        bctx.lineWidth = 2;
        bctx.stroke();
      }
    }
  }
  drawNoiseSpeckles(ctx, bctx, s, rand, 2400, 0.13, 0.22);
}

function paintPlaster(ctx, bctx, s, baseHex, shadeHex, lightHex, seed) {
  const rand = createPrng(seed);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#868686';
  bctx.fillRect(0, 0, s, s);

  // Soft trowel sweeps & weathered stucco patches
  for (let i = 0; i < 65; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rx = 18 + rand() * 52;
    const ry = 10 + rand() * 34;
    const useLight = rand() > 0.48;
    ctx.save();
    ctx.globalAlpha = 0.08 + rand() * 0.1;
    ctx.fillStyle = useLight ? lightHex : shadeHex;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bctx.save();
    bctx.globalAlpha = 0.14;
    bctx.fillStyle = useLight ? '#b8b8b8' : '#5e5e5e';
    bctx.beginPath();
    bctx.ellipse(x, y, rx * 0.85, ry * 0.85, rand() * Math.PI, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();
  }

  // Subtle hairline plaster crazing
  ctx.strokeStyle = 'rgba(65,48,36,0.09)';
  bctx.strokeStyle = 'rgba(55,55,55,0.22)';
  ctx.lineWidth = 0.8;
  bctx.lineWidth = 0.9;
  for (let c = 0; c < 14; c++) {
    let cx = rand() * s;
    let cy = rand() * s;
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(cx, cy);
    bctx.moveTo(cx, cy);
    for (let seg = 0; seg < 4; seg++) {
      cx += (rand() - 0.5) * 24;
      cy += (rand() - 0.5) * 24;
      ctx.lineTo(cx, cy);
      bctx.lineTo(cx, cy);
    }
    ctx.stroke();
    bctx.stroke();
  }
  drawNoiseSpeckles(ctx, bctx, s, rand, 2200, 0.09, 0.24);
}

function paintSlateRoof(ctx, bctx, s) {
  const rand = createPrng(404);
  ctx.fillStyle = '#252e3a';
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, s, s);

  const rows = 10;
  const cols = 8;
  const rh = s / rows;
  const cw = s / cols;

  for (let row = 0; row < rows; row++) {
    const offset = (row % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + offset;
      const y = row * rh;
      const baseR = 52 + Math.floor((rand() - 0.5) * 18);
      const baseG = 66 + Math.floor((rand() - 0.5) * 20);
      const baseB = 82 + Math.floor((rand() - 0.5) * 24);

      for (const ox of [-s, 0, s]) {
        if (x + ox + cw < 0 || x + ox > s) continue;
        const g = ctx.createLinearGradient(x + ox, y, x + ox, y + rh);
        g.addColorStop(0, `rgb(${baseR - 8},${baseG - 8},${baseB - 6})`);
        g.addColorStop(0.8, `rgb(${baseR + 10},${baseG + 12},${baseB + 14})`);
        g.addColorStop(1, `rgb(${baseR + 24},${baseG + 26},${baseB + 28})`);
        ctx.fillStyle = g;
        ctx.fillRect(x + ox + 1, y + 1, cw - 2, rh - 2);

        // Subtle moss kiss on occasional shingles
        if (rand() > 0.84) {
          ctx.fillStyle = 'rgba(72,102,68,0.22)';
          ctx.fillRect(x + ox + 3, y + rh - 9, cw * 0.55, 6);
        }

        // Shingle shadow under overlap
        ctx.fillStyle = 'rgba(12,16,22,0.52)';
        ctx.fillRect(x + ox, y + rh - 3, cw, 3);

        const bg = bctx.createLinearGradient(x + ox, y, x + ox, y + rh);
        bg.addColorStop(0, '#5a5a5a');
        bg.addColorStop(0.85, '#e8e8e8');
        bg.addColorStop(1, '#262626');
        bctx.fillStyle = bg;
        bctx.fillRect(x + ox + 1, y + 1, cw - 2, rh - 2);
      }
    }
  }
  drawNoiseSpeckles(ctx, bctx, s, rand, 1400, 0.1, 0.18);
}

function paintTerracottaRoof(ctx, bctx, s) {
  const rand = createPrng(505);
  ctx.fillStyle = '#73311d';
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#1e1e1e';
  bctx.fillRect(0, 0, s, s);

  const cols = 10;
  const rows = 8;
  const cw = s / cols;
  const rh = s / rows;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw;
      const y = row * rh;
      const shift = Math.floor((rand() - 0.5) * 28);
      const r = Math.min(228, Math.max(130, 186 + shift));
      const g = Math.min(132, Math.max(54, 88 + Math.floor(shift * 0.55)));
      const b = Math.min(92, Math.max(30, 54 + Math.floor(shift * 0.35)));

      // Barrel curved horizontal shading
      const cg = ctx.createLinearGradient(x, y, x + cw, y);
      cg.addColorStop(0.0, `rgb(${r - 45},${g - 26},${b - 18})`);
      cg.addColorStop(0.28, `rgb(${r + 12},${g + 8},${b + 4})`);
      cg.addColorStop(0.52, `rgb(${Math.min(255, r + 28)},${Math.min(255, g + 18)},${Math.min(255, b + 12)})`);
      cg.addColorStop(0.82, `rgb(${r - 12},${g - 8},${b - 6})`);
      cg.addColorStop(1.0, `rgb(${r - 52},${g - 30},${b - 20})`);

      ctx.fillStyle = cg;
      ctx.fillRect(x, y + 1, cw, rh - 1);

      // Curved barrel bottom lip shadow
      ctx.fillStyle = 'rgba(42,16,10,0.48)';
      ctx.beginPath();
      ctx.ellipse(x + cw * 0.5, y + rh - 2, cw * 0.48, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bump: bright ridge in middle of barrel, dark trough on sides
      const bg = bctx.createLinearGradient(x, y, x + cw, y);
      bg.addColorStop(0.0, '#323232');
      bg.addColorStop(0.5, '#f2f2f2');
      bg.addColorStop(1.0, '#2a2a2a');
      bctx.fillStyle = bg;
      bctx.fillRect(x, y + 1, cw, rh - 3);
      bctx.fillStyle = '#181818';
      bctx.fillRect(x, y + rh - 3, cw, 3);
    }
  }
  drawNoiseSpeckles(ctx, bctx, s, rand, 1400, 0.11, 0.16);
}

function paintAgedTimber(ctx, bctx, s, baseRGB = [92, 64, 42], seed = 606) {
  const rand = createPrng(seed);
  ctx.fillStyle = `rgb(${baseRGB[0]},${baseRGB[1]},${baseRGB[2]})`;
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, s, s);

  const planks = 6;
  const ph = s / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * ph;
    const delta = Math.floor((rand() - 0.5) * 22);
    const r = Math.max(30, Math.min(200, baseRGB[0] + delta));
    const g = Math.max(22, Math.min(180, baseRGB[1] + Math.floor(delta * 0.78)));
    const b = Math.max(16, Math.min(160, baseRGB[2] + Math.floor(delta * 0.6)));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y + 1, s, ph - 2);

    // Grain fibers
    for (let f = 0; f < 26; f++) {
      const fy = y + 2 + rand() * (ph - 4);
      const dark = rand() > 0.35;
      ctx.strokeStyle = dark ? 'rgba(26,16,9,0.26)' : 'rgba(170,136,96,0.16)';
      ctx.lineWidth = 0.8 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, fy);
      ctx.bezierCurveTo(s * 0.33, fy + (rand() - 0.5) * 4, s * 0.66, fy + (rand() - 0.5) * 4, s, fy);
      ctx.stroke();

      bctx.strokeStyle = dark ? 'rgba(48,48,48,0.45)' : 'rgba(210,210,210,0.35)';
      bctx.lineWidth = 1.1;
      bctx.beginPath();
      bctx.moveTo(0, fy);
      bctx.lineTo(s, fy);
      bctx.stroke();
    }

    // Plank groove seam
    ctx.fillStyle = 'rgba(18,11,6,0.72)';
    ctx.fillRect(0, y, s, 2.2);
    bctx.fillStyle = '#181818';
    bctx.fillRect(0, y, s, 2.5);

    // Iron peg rivets
    for (const nx of [s * 0.14, s * 0.86]) {
      ctx.fillStyle = 'rgba(28,24,20,0.68)';
      ctx.beginPath();
      ctx.arc(nx, y + ph * 0.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintMetal(ctx, bctx, s, baseHex, streakLight, streakDark, patinaHex, seed) {
  const rand = createPrng(seed);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, s, s);

  // Fine brushed metal grain
  for (let i = 0; i < 240; i++) {
    const y = rand() * s;
    const isLight = rand() > 0.45;
    ctx.strokeStyle = isLight ? streakLight : streakDark;
    ctx.lineWidth = 0.7 + rand() * 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(s, y + (rand() - 0.5) * 2);
    ctx.stroke();

    bctx.strokeStyle = isLight ? 'rgba(210,210,210,0.22)' : 'rgba(65,65,65,0.22)';
    bctx.lineWidth = 0.9;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(s, y);
    bctx.stroke();
  }

  // Subtle Atlantean engraved band & rivets
  ctx.strokeStyle = streakDark;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(10, 10, s - 20, s - 20);
  bctx.strokeStyle = '#3c3c3c';
  bctx.lineWidth = 3;
  bctx.strokeRect(10, 10, s - 20, s - 20);

  if (patinaHex) {
    for (let p = 0; p < 28; p++) {
      ctx.save();
      ctx.globalAlpha = 0.14 + rand() * 0.15;
      ctx.fillStyle = patinaHex;
      ctx.beginPath();
      ctx.arc(rand() * s, rand() * s, 6 + rand() * 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function paintAwning(ctx, bctx, s, primaryHex, creamHex) {
  const stripes = 8;
  const sw = s / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? primaryHex : creamHex;
    ctx.fillRect(i * sw, 0, sw + 0.5, s);
    // Subtle fold shading along seam
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(i * sw, 0, 2.2, s);
  }
  // Woven canvas crosshatch
  bctx.fillStyle = '#8a8a8a';
  bctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  bctx.strokeStyle = 'rgba(220,220,220,0.28)';
  ctx.lineWidth = 1;
  bctx.lineWidth = 1;
  for (let k = 0; k < s; k += 4) {
    ctx.beginPath();
    ctx.moveTo(0, k);
    ctx.lineTo(s, k);
    ctx.stroke();
    bctx.beginPath();
    bctx.moveTo(k, 0);
    bctx.lineTo(k, s);
    bctx.stroke();
  }
  // Scalloped trim border at bottom edge
  ctx.fillStyle = 'rgba(24,14,10,0.22)';
  ctx.fillRect(0, s - 10, s, 4);
}

function paintBotanical(ctx, bctx, s, leafPalette, flowerPalette, seed) {
  const rand = createPrng(seed);
  ctx.fillStyle = leafPalette[0];
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, s, s);

  // Layered leaves
  for (let i = 0; i < 420; i++) {
    const x = rand() * s;
    const y = rand() * s;
    const rx = 5 + rand() * 10;
    const ry = 3 + rand() * 6;
    const ang = rand() * Math.PI * 2;
    ctx.fillStyle = leafPalette[Math.floor(rand() * leafPalette.length)];
    for (const ox of [-s, 0, s]) {
      for (const oy of [-s, 0, s]) {
        if (x + ox < -16 || x + ox > s + 16 || y + oy < -16 || y + oy > s + 16) continue;
        ctx.save();
        ctx.translate(x + ox, y + oy);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const bv = 115 + Math.floor(rand() * 95);
        bctx.save();
        bctx.translate(x + ox, y + oy);
        bctx.rotate(ang);
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.beginPath();
        bctx.ellipse(0, 0, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
        bctx.fill();
        bctx.restore();
      }
    }
  }

  // Vibrant blossom clusters if provided
  if (flowerPalette && flowerPalette.length > 0) {
    for (let f = 0; f < 170; f++) {
      const x = rand() * s;
      const y = rand() * s;
      const r = 3.2 + rand() * 6.2;
      ctx.fillStyle = flowerPalette[Math.floor(rand() * flowerPalette.length)];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      // Bright petal center
      ctx.fillStyle = 'rgba(255,244,200,0.68)';
      ctx.beginPath();
      ctx.arc(x, y, r * 0.32, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = '#f0f0f0';
      bctx.beginPath();
      bctx.arc(x, y, r, 0, Math.PI * 2);
      bctx.fill();
    }
  }
}

function paintWindowDayGlass(ctx, bctx, s) {
  // Deep coastal reflective glass gradient (looks rich sapphire-slate by day,
  // while crisp dark mullions stay legible when emissive amber glows at sunset/night!)
  const grad = ctx.createLinearGradient(0, 0, s * 0.85, s);
  grad.addColorStop(0.0, '#365878');
  grad.addColorStop(0.42, '#223a52');
  grad.addColorStop(0.75, '#192b3d');
  grad.addColorStop(1.0, '#2a4761');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  bctx.fillStyle = '#606060';
  bctx.fillRect(0, 0, s, s);

  // Subtle sky reflection diagonal sheen
  ctx.fillStyle = 'rgba(185,225,248,0.16)';
  ctx.beginPath();
  ctx.moveTo(s * 0.08, 0);
  ctx.lineTo(s * 0.42, 0);
  ctx.lineTo(0, s * 0.52);
  ctx.lineTo(0, s * 0.14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,220,165,0.08)';
  ctx.fillRect(s * 0.1, s * 0.55, s * 0.8, s * 0.35);

  // Fine leaded-glass sub-grid
  ctx.strokeStyle = 'rgba(14,20,28,0.55)';
  ctx.lineWidth = Math.max(2, s * 0.012);
  bctx.strokeStyle = '#c8c8c8';
  bctx.lineWidth = Math.max(2, s * 0.012);
  for (let i = 1; i < 4; i++) {
    const p = (s / 4) * i;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, s);
    ctx.moveTo(0, p);
    ctx.lineTo(s, p);
    ctx.stroke();

    bctx.beginPath();
    bctx.moveTo(p, 0);
    bctx.lineTo(p, s);
    bctx.moveTo(0, p);
    bctx.lineTo(s, p);
    bctx.stroke();
  }

  // Primary dark timber/bronze cross mullions & outer sash frame
  const frameW = Math.round(s * 0.065);
  const mullionW = Math.round(s * 0.042);
  ctx.fillStyle = '#1d1611';
  bctx.fillStyle = '#f0f0f0';

  // Outer perimeter
  ctx.fillRect(0, 0, s, frameW);
  ctx.fillRect(0, s - frameW, s, frameW);
  ctx.fillRect(0, 0, frameW, s);
  ctx.fillRect(s - frameW, 0, frameW, s);

  bctx.fillRect(0, 0, s, frameW);
  bctx.fillRect(0, s - frameW, s, frameW);
  bctx.fillRect(0, 0, frameW, s);
  bctx.fillRect(s - frameW, 0, frameW, s);

  // Center crossbars
  ctx.fillRect(s * 0.5 - mullionW * 0.5, 0, mullionW, s);
  ctx.fillRect(0, s * 0.45 - mullionW * 0.5, s, mullionW);
  bctx.fillRect(s * 0.5 - mullionW * 0.5, 0, mullionW, s);
  bctx.fillRect(0, s * 0.45 - mullionW * 0.5, s, mullionW);
}

function paintBrick(ctx, bctx, s) {
  const rand = createPrng(909);
  ctx.fillStyle = '#5a5048';
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#222222';
  bctx.fillRect(0, 0, s, s);
  const rows = 10;
  const cols = 5;
  const rh = s / rows;
  const cw = s / cols;
  for (let row = 0; row < rows; row++) {
    const off = (row % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off + 1.8;
      const y = row * rh + 1.8;
      const w = cw - 3.6;
      const h = rh - 3.6;
      const shift = Math.floor((rand() - 0.5) * 32);
      const r = Math.min(185, Math.max(96, 146 + shift));
      const g = Math.min(110, Math.max(48, 76 + Math.floor(shift * 0.5)));
      const b = Math.min(92, Math.max(38, 60 + Math.floor(shift * 0.4)));
      for (const ox of [-s, 0, s]) {
        if (x + ox + w < 0 || x + ox > s) continue;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + ox, y, w, h);
        bctx.fillStyle = '#dcdcdc';
        bctx.fillRect(x + ox, y, w, h);
      }
    }
  }
  drawNoiseSpeckles(ctx, bctx, s, rand, 1200, 0.14, 0.22);
}

function paintCliffRock(ctx, bctx, s) {
  const rand = createPrng(1111);
  ctx.fillStyle = '#5d5a54';
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, s, s);

  // Stratified coastal cliff ledges
  for (let i = 0; i < 42; i++) {
    const y = rand() * s;
    const h = 6 + rand() * 22;
    const v = 72 + Math.floor(rand() * 54);
    ctx.fillStyle = `rgba(${v + 8},${v + 4},${v - 2},0.55)`;
    ctx.fillRect(0, y, s, h);
    const bv = 60 + Math.floor(rand() * 145);
    bctx.fillStyle = `rgba(${bv},${bv},${bv},0.55)`;
    bctx.fillRect(0, y, s, h);
  }
  // Vertical fissure cracks
  ctx.strokeStyle = 'rgba(26,24,22,0.52)';
  bctx.strokeStyle = '#181818';
  ctx.lineWidth = 2;
  bctx.lineWidth = 2.5;
  for (let c = 0; c < 18; c++) {
    let x = rand() * s;
    let y = 0;
    ctx.beginPath();
    bctx.beginPath();
    ctx.moveTo(x, y);
    bctx.moveTo(x, y);
    while (y < s) {
      y += 22;
      x += (rand() - 0.5) * 14;
      ctx.lineTo(x, y);
      bctx.lineTo(x, y);
    }
    ctx.stroke();
    bctx.stroke();
  }
  drawNoiseSpeckles(ctx, bctx, s, rand, 2600, 0.18, 0.3);
}

/**
 * Creates the full PBR material palette for PROVADIA Atlantis Waterfront District v8.
 * @param {typeof import('three')} THREE
 */
export function createWaterfrontPbrMaterials(THREE) {
  const cobble = makePbrFromPainter(THREE, 512, paintCobble, {
    fallbackColor: 0x807a71,
    roughness: 0.78,
    metalness: 0.06,
    bumpScale: 0.09,
  });

  const ashlarStone = makePbrFromPainter(THREE, 512, paintAshlarStone, {
    fallbackColor: 0xc8beab,
    roughness: 0.84,
    metalness: 0.04,
    bumpScale: 0.08,
  });

  const warmPlaster = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintPlaster(ctx, bctx, s, '#e8dac0', '#cbb692', '#f7efe0', 301),
    { fallbackColor: 0xe8dac0, roughness: 0.88, metalness: 0.02, bumpScale: 0.04 }
  );

  const terracottaPlaster = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintPlaster(ctx, bctx, s, '#cf7d54', '#a85a36', '#e49f7b', 302),
    { fallbackColor: 0xcf7d54, roughness: 0.87, metalness: 0.02, bumpScale: 0.045 }
  );

  const tealPlaster = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintPlaster(ctx, bctx, s, '#77a4a6', '#588286', '#9dc2c3', 303),
    { fallbackColor: 0x77a4a6, roughness: 0.86, metalness: 0.03, bumpScale: 0.045 }
  );

  const ochrePlaster = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintPlaster(ctx, bctx, s, '#e0b36a', '#bd8e45', '#f0cf95', 304),
    { fallbackColor: 0xe0b36a, roughness: 0.86, metalness: 0.02, bumpScale: 0.04 }
  );

  const rosePlaster = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintPlaster(ctx, bctx, s, '#d8a08e', '#b57b6a', '#ebc2b4', 305),
    { fallbackColor: 0xd8a08e, roughness: 0.87, metalness: 0.02, bumpScale: 0.04 }
  );

  const slateRoof = makePbrFromPainter(THREE, 512, paintSlateRoof, {
    fallbackColor: 0x3b4859,
    roughness: 0.72,
    metalness: 0.12,
    bumpScale: 0.09,
    side: THREE.DoubleSide,
  });

  const terracottaRoof = makePbrFromPainter(THREE, 512, paintTerracottaRoof, {
    fallbackColor: 0xb65434,
    roughness: 0.78,
    metalness: 0.05,
    bumpScale: 0.11,
    side: THREE.DoubleSide,
  });

  const agedTimber = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintAgedTimber(ctx, bctx, s, [86, 58, 38], 606),
    { fallbackColor: 0x563a26, roughness: 0.84, metalness: 0.04, bumpScale: 0.075 }
  );

  const plankedPier = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintAgedTimber(ctx, bctx, s, [118, 94, 68], 607),
    { fallbackColor: 0x765e44, roughness: 0.86, metalness: 0.03, bumpScale: 0.08 }
  );

  const warmWoodDoor = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintAgedTimber(ctx, bctx, s, [72, 43, 24], 608),
    { fallbackColor: 0x482b18, roughness: 0.76, metalness: 0.08, bumpScale: 0.07 }
  );

  const orichalcumGold = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) =>
      paintMetal(ctx, bctx, s, '#d8ac52', 'rgba(255,238,180,0.38)', 'rgba(122,84,22,0.34)', null, 701),
    { fallbackColor: 0xd8ac52, metalness: 0.85, roughness: 0.25, bumpScale: 0.035 }
  );

  const darkBronze = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) =>
      paintMetal(ctx, bctx, s, '#4c4237', 'rgba(138,118,92,0.28)', 'rgba(26,20,14,0.42)', '#3c6e62', 702),
    { fallbackColor: 0x4c4237, metalness: 0.78, roughness: 0.35, bumpScale: 0.04 }
  );

  const copperDome = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) =>
      paintMetal(ctx, bctx, s, '#4b9284', 'rgba(135,204,190,0.32)', 'rgba(32,74,68,0.35)', '#2f6a60', 703),
    { fallbackColor: 0x4b9284, metalness: 0.65, roughness: 0.38, bumpScale: 0.045 }
  );

  const darkIron = makePbrFromPainter(
    THREE,
    128,
    (ctx, bctx, s) =>
      paintMetal(ctx, bctx, s, '#272b31', 'rgba(92,98,108,0.22)', 'rgba(10,12,15,0.45)', null, 704),
    { fallbackColor: 0x272b31, metalness: 0.74, roughness: 0.42, bumpScale: 0.03 }
  );

  const awningCrimson = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintAwning(ctx, bctx, s, '#a82a2e', '#efe3ce'),
    { fallbackColor: 0xa82a2e, roughness: 0.9, metalness: 0.02, bumpScale: 0.03, side: THREE.DoubleSide }
  );

  const awningTeal = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintAwning(ctx, bctx, s, '#1f6e78', '#ede4d2'),
    { fallbackColor: 0x1f6e78, roughness: 0.9, metalness: 0.02, bumpScale: 0.03, side: THREE.DoubleSide }
  );

  const awningAmber = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintAwning(ctx, bctx, s, '#cc8020', '#f3e7cf'),
    { fallbackColor: 0xcc8020, roughness: 0.9, metalness: 0.02, bumpScale: 0.03, side: THREE.DoubleSide }
  );

  const foliage = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) =>
      paintBotanical(ctx, bctx, s, ['#234625', '#2e5d30', '#3f763c', '#588c48', '#1d3a20'], null, 801),
    { fallbackColor: 0x356434, roughness: 0.88, metalness: 0.02, bumpScale: 0.08 }
  );

  const flowerWarm = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) =>
      paintBotanical(
        ctx,
        bctx,
        s,
        ['#224724', '#316132', '#3d743b'],
        ['#e65238', '#f59c2f', '#d9324a', '#ffb84d', '#f26f44'],
        802
      ),
    { fallbackColor: 0xe66438, roughness: 0.82, metalness: 0.02, bumpScale: 0.09 }
  );

  const flowerViolet = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) =>
      paintBotanical(
        ctx,
        bctx,
        s,
        ['#214424', '#2e5d31', '#3b6e3c'],
        ['#8e5bd6', '#b88ef2', '#6e3db8', '#d4a6ff', '#9c6ce0'],
        803
      ),
    { fallbackColor: 0x9464dc, roughness: 0.82, metalness: 0.02, bumpScale: 0.09 }
  );

  const windowDayGlass = makePbrFromPainter(THREE, 256, paintWindowDayGlass, {
    fallbackColor: 0x223a52,
    roughness: 0.16,
    metalness: 0.25,
    bumpScale: 0.03,
    emissive: 0x000000,
    emissiveIntensity: 0.0,
  });

  const marbleTrim = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintPlaster(ctx, bctx, s, '#e8e2d5', '#cfc7b7', '#f7f4ec', 309),
    { fallbackColor: 0xe8e2d5, roughness: 0.62, metalness: 0.06, bumpScale: 0.025 }
  );

  const chimneyBrick = makePbrFromPainter(THREE, 256, paintBrick, {
    fallbackColor: 0x8e4c3b,
    roughness: 0.9,
    metalness: 0.02,
    bumpScale: 0.08,
  });

  const cliffRock = makePbrFromPainter(THREE, 512, paintCliffRock, {
    fallbackColor: 0x5d5a54,
    roughness: 0.92,
    metalness: 0.04,
    bumpScale: 0.14,
  });

  const hearthStone = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintAshlarStone(ctx, bctx, s),
    { fallbackColor: 0x6f6960, roughness: 0.78, metalness: 0.05, bumpScale: 0.06 }
  );
  hearthStone.color.setHex(0x888178);

  const carpetCrimson = makePbrFromPainter(
    THREE,
    256,
    (ctx, bctx, s) => paintAwning(ctx, bctx, s, '#7e1e26', '#9b2931'),
    { fallbackColor: 0x7e1e26, roughness: 0.94, metalness: 0.02, bumpScale: 0.04 }
  );

  const beaconGlass = new THREE.MeshStandardMaterial({
    color: 0xdff4ff,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.42,
    emissive: new THREE.Color(0xffe19c),
    emissiveIntensity: 0.25,
    side: THREE.DoubleSide,
  });

  return {
    // 17 required core PBR materials
    cobble,
    ashlarStone,
    warmPlaster,
    terracottaPlaster,
    tealPlaster,
    slateRoof,
    terracottaRoof,
    agedTimber,
    orichalcumGold,
    darkBronze,
    awningCrimson,
    awningTeal,
    awningAmber,
    foliage,
    flowerWarm,
    flowerViolet,
    windowDayGlass,
    // Additional architectural & interior materials
    ochrePlaster,
    rosePlaster,
    plankedPier,
    warmWoodDoor,
    copperDome,
    darkIron,
    marbleTrim,
    chimneyBrick,
    cliffRock,
    hearthStone,
    carpetCrimson,
    beaconGlass,
  };
}
