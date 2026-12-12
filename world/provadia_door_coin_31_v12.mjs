/**
 * PROVADIA — FILE 189 + FILE 190: THE 31-LAYER AUTOMATIC AI SURFER 3D DOOR COIN
 *
 * - Real 3D WebGL (ZERO videos on the entrance page!).
 * - Ancient extraterrestrial sculptural craftsmanship: deep patinated antique bronze,
 *   burnished antique gold, obsidian chiaroscuro, luminous sapphire-cyan energy channels.
 * - "PROVADIA" engraved on the coin face; all 31 canonical layers individually modeled:
 *     Layers 01–29: All 29 Canonical Worlds (W01–W29)
 *     Layer 30:     The Black Keel — Real Solana PROVADIA coin (9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump)
 *                   + Living Heart pulse (quiet when civilization is quiet)
 *     Layer 31:     Sovereign Core & PROVADIA Medallion Crown
 * - AUTOMATIC AI SURFER OPENING (NO CLICK NEEDED):
 *     1. PRESENT (face-up, slow weightless counter-clockwise turn)
 *     2. TURN ON SIDE (smooth 90° pivot revealing all 31 stacked layers)
 *     3. SEPARATE 360° (all 31 layers expand along the glowing sapphire core shaft, each rotating 360° & breathing,
 *        naming each layer as it sweeps past and highlighting Layer 30 Black Keel with live Solana mint data)
 *     4. REASSEMBLE (all 31 layers glide back together)
 * - POST-OPENING CLICK LAW:
 *     - Click coin -> replays full automatic AI Surfer opening
 *     - Click any layer -> inspects layer (shows LOCKED before sign-in / wallet connect; opens world once unlocked)
 *     - Enter Through Coin -> separates the 31 layers wide and flies the camera straight THROUGH the coin into PROVADIA!
 */

const LAYERS_31 = [
  { n: 1, code: 'W01', name: 'The Eternal Archive', inst: 'The Unending Leaf', color: '#54ecff' },
  { n: 2, code: 'W02', name: 'The Living Mint', inst: 'The Hollow Die', color: '#f0c975' },
  { n: 3, code: 'W03', name: 'The Umbrella Galaxy', inst: 'The Common Vault', color: '#5ceab8' },
  { n: 4, code: 'W04', name: 'The Living Agora', inst: 'The Many-Mouthed Stone', color: '#ffd27e' },
  { n: 5, code: 'W05', name: 'Chamber of Possibilities', inst: 'The Third Threshold', color: '#dce8f5' },
  { n: 6, code: 'W06', name: 'The Software Factory', inst: 'The Mother Seam', color: '#38e8ff' },
  { n: 7, code: 'W07', name: 'Observatory Intelligence', inst: 'The Eclipse Well', color: '#8ab4ff' },
  { n: 8, code: 'W08', name: 'The Time Machine', inst: 'The Returning Fault', color: '#f5b96b' },
  { n: 9, code: 'W09', name: 'The Chamber of Trust', inst: 'The Witness Fracture', color: '#85f2c8' },
  { n: 10, code: 'W10', name: 'Intelligence Universe', inst: 'The Hollow Knot', color: '#7be0ff' },
  { n: 11, code: 'W11', name: 'The Underground Mine', inst: 'The Vein Eater', color: '#d49b4b' },
  { n: 12, code: 'W12', name: 'The Space Worlds', inst: 'The Far Shore', color: '#9ab8ff' },
  { n: 13, code: 'W13', name: 'Social Media Universe', inst: 'The Bronze Murmuration', color: '#ffae66' },
  { n: 14, code: 'W14', name: 'The Software Hospital', inst: 'The Suture Engine', color: '#5ceab8' },
  { n: 15, code: 'W15', name: 'The AI Workforce', inst: 'The Walking Mandate', color: '#54ecff' },
  { n: 16, code: 'W16', name: 'Web3 Services', inst: 'The Passage Stone', color: '#4de1e8' },
  { n: 17, code: 'W17', name: 'The Idea Foundry', inst: 'The Seed of Arguments', color: '#ffd466' },
  { n: 18, code: 'W18', name: 'Sovereign Estates & Digital City', inst: 'The Folded Acre', color: '#f0c975' },
  { n: 19, code: 'W19', name: 'Global Merchant Alliance', inst: 'The Covenant Hem', color: '#e8b35a' },
  { n: 20, code: 'W20', name: 'Wallet, Exchange & DeFi Universe', inst: 'The Divided Tide', color: '#ffd06b' },
  { n: 21, code: 'W21', name: 'Blockchain Nervous System', inst: 'The Root of Echoes', color: '#54ecff' },
  { n: 22, code: 'W22', name: 'Eternal Gallery of NFTs', inst: 'The Portrait in Air', color: '#e8788a' },
  { n: 23, code: 'W23', name: 'The Eternal Builders', inst: 'The Bridge That Walks', color: '#d8aa64' },
  { n: 24, code: 'W24', name: 'The Infinite Academy', inst: 'The Twin Rain', color: '#98d6ff' },
  { n: 25, code: 'W25', name: 'The Eternal Spellforge', inst: 'The Verb Comb', color: '#b594ff' },
  { n: 26, code: 'W26', name: 'The Vault of Eternity', inst: 'The Strata Seal', color: '#c89b52' },
  { n: 27, code: 'W27', name: 'The Crystal Dominion', inst: 'The Crystal Grammar', color: '#8ff4ff' },
  { n: 28, code: 'W28', name: 'Constellation of Minds', inst: 'The Listening Harp', color: '#a8c8ff' },
  { n: 29, code: 'W29', name: 'The Sovereign Shield', inst: 'The Unbroken Brow', color: '#f0c975' },
  { n: 30, code: 'L30', name: 'The Black Keel — Live PROVADIA Coin (Solana)', inst: '9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump', color: '#54ecff' },
  { n: 31, code: 'L31', name: 'Sovereign Core — PROVADIA Medallion', inst: 'Chain 777111 · Living Heart', color: '#f0c975' },
];

function createCoinFaceTexture(THREE, titleText, subText, accentHex) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const cx = 512, cy = 512;

  // Deep antique patinated bronze & obsidian radial base
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
  grad.addColorStop(0, '#12384c');
  grad.addColorStop(0.22, '#2d2417');
  grad.addColorStop(0.55, '#594221');
  grad.addColorStop(0.82, '#3a2b16');
  grad.addColorStop(1, '#1a1309');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Sculpted concentric biomechanical rings & radial filigree engravings
  for (let r = 80; r <= 476; r += 36) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 72 === 0 ? 'rgba(240,201,117,0.75)' : 'rgba(84,236,255,0.34)';
    ctx.lineWidth = r > 440 ? 10 : 3;
    ctx.stroke();
  }
  // Radial clockwork spokes
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120);
    ctx.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(240,201,117,0.45)' : 'rgba(84,236,255,0.20)';
    ctx.lineWidth = i % 3 === 0 ? 4 : 1.5;
    ctx.stroke();
  }
  // Luminous sapphire-cyan Living Heart core
  const coreG = ctx.createRadialGradient(cx, cy, 6, cx, cy, 118);
  coreG.addColorStop(0, '#e8ffff');
  coreG.addColorStop(0.35, accentHex || '#54ecff');
  coreG.addColorStop(1, 'rgba(84,236,255,0)');
  ctx.fillStyle = coreG;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.fill();

  // Curved PROVADIA crown engraving on top arc
  ctx.save();
  ctx.font = 'bold 88px Georgia, serif';
  ctx.fillStyle = '#f8dea0';
  ctx.shadowColor = 'rgba(240,201,117,0.85)';
  ctx.shadowBlur = 18;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const word = String(titleText || 'PROVADIA');
  const spread = 1.48;
  for (let i = 0; i < word.length; i++) {
    const frac = (i / Math.max(1, word.length - 1)) - 0.5;
    const ang = -Math.PI / 2 + frac * spread;
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * 350, cy + Math.sin(ang) * 350);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillText(word[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();

  // Lower engraved legend
  ctx.font = '600 26px Consolas, monospace';
  ctx.fillStyle = '#a8f2ff';
  ctx.textAlign = 'center';
  ctx.fillText(subText || '31 LAYERS · 29 WORLDS · SOVEREIGN CHAIN 777111', cx, 855);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function mountDoorCoinEntrance(THREE, containerEl, callbacks = {}) {
  if (!containerEl) return null;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(containerEl.clientWidth || window.innerWidth, containerEl.clientHeight || window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  containerEl.innerHTML = '';
  containerEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040b14, 0.032);

  const camera = new THREE.PerspectiveCamera(42, (containerEl.clientWidth || window.innerWidth) / (containerEl.clientHeight || window.innerHeight), 0.1, 160);
  camera.position.set(0, 0.2, 11.5);

  // Obsidian chiaroscuro sanctuary lighting
  scene.add(new THREE.AmbientLight(0x28435e, 1.3));
  const keyLight = new THREE.DirectionalLight(0xffdba0, 2.8);
  keyLight.position.set(6, 9, 10);
  scene.add(keyLight);
  const rimCyan = new THREE.PointLight(0x54ecff, 18, 28, 1.5);
  rimCyan.position.set(-5, 2, 4);
  scene.add(rimCyan);
  const rimGold = new THREE.PointLight(0xf0c975, 14, 24, 1.5);
  rimGold.position.set(5, -3, 5);
  scene.add(rimGold);

  // Subtle floating dust motes in the obsidian sanctuary
  const moteGeo = new THREE.BufferGeometry();
  const moteCount = 180;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 28;
    motePos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 3;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: 0x8beeff, size: 0.06, transparent: true, opacity: 0.55 }));
  scene.add(motes);

  // Master 31-Layer Coin Rig
  const coinRig = new THREE.Group();
  scene.add(coinRig);

  // Central luminous sapphire-cyan energy shaft (revealed during 31-layer separation)
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x54ecff, transparent: true, opacity: 0.0 });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 12.5, 24), beamMat);
  beam.rotation.z = Math.PI / 2;
  coinRig.add(beam);

  const faceTex = createCoinFaceTexture(THREE, 'PROVADIA', '31 LAYERS · 29 WORLDS · CHAIN 777111', '#54ecff');
  const keelTex = createCoinFaceTexture(THREE, 'BLACK KEEL · L30', 'MINT: 9UE6NStA9pRZ5xagrK1FNy3vybmQVL2VaKB7BNpvpump', '#5ceab8');

  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x9b7438, metalness: 0.88, roughness: 0.28 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdcb25c, metalness: 0.92, roughness: 0.22 });
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x0f1722, metalness: 0.82, roughness: 0.25, emissive: 0x0c3448, emissiveIntensity: 0.55 });
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0.84, roughness: 0.26 });
  const keelMat = new THREE.MeshStandardMaterial({ map: keelTex, metalness: 0.86, roughness: 0.22, emissive: 0x0b3a4a, emissiveIntensity: 0.45 });

  const layerMeshes = [];
  const totalThickness = 0.92;
  const layerThick = totalThickness / 31;

  for (let i = 0; i < 31; i++) {
    const info = LAYERS_31[i];
    const grp = new THREE.Group();
    const baseX = (i - 15) * layerThick;
    const isFront = i === 0 || i === 30;
    const isKeel = info.n === 30;
    const radius = isFront ? 2.55 : (isKeel ? 2.48 : 2.15 + Math.sin((i / 30) * Math.PI) * 0.34);

    // Sculpted disc or geared ring
    const geo = new THREE.CylinderGeometry(radius, radius, layerThick * 0.86, 48, 1);
    geo.rotateZ(Math.PI / 2);
    const mats = isFront
      ? [goldMat, faceMat, faceMat]
      : (isKeel ? [obsidianMat, keelMat, keelMat] : (i % 3 === 0 ? goldMat : (i % 2 === 0 ? bronzeMat : obsidianMat)));
    const disc = new THREE.Mesh(geo, mats);
    disc.userData = { layerIndex: i, layerInfo: info };
    grp.add(disc);

    // Engraved outer rim teeth / glowing energy channel on every layer
    const rimGeo = new THREE.TorusGeometry(radius + 0.02, isKeel ? 0.042 : 0.02, 8, 48);
    rimGeo.rotateY(Math.PI / 2);
    const rimCol = new THREE.Color(info.color || '#54ecff');
    const rimMat = new THREE.MeshStandardMaterial({
      color: rimCol,
      emissive: rimCol,
      emissiveIntensity: isKeel ? 1.5 : 0.55,
      metalness: 0.5,
      roughness: 0.25,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.userData = { layerIndex: i, layerInfo: info };
    grp.add(rim);

    // 8 radial sculptural teeth on outer rim for biomechanical clockwork silhouette
    if (i % 2 === 0) {
      const toothGeo = new THREE.BoxGeometry(layerThick * 1.1, 0.14, 0.12);
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * Math.PI * 2 + i * 0.22;
        const tooth = new THREE.Mesh(toothGeo, i % 4 === 0 ? goldMat : bronzeMat);
        tooth.position.set(0, Math.cos(a) * (radius + 0.05), Math.sin(a) * (radius + 0.05));
        tooth.rotation.x = a;
        grp.add(tooth);
      }
    }

    grp.position.x = baseX;
    grp.userData = { baseX, layerIndex: i, layerInfo: info, rimMat };
    coinRig.add(grp);
    layerMeshes.push(grp);
  }

  // Orbiting ethereal astrolabe halo rings around the coin
  const halo1 = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.025, 12, 96),
    new THREE.MeshStandardMaterial({ color: 0xf0c975, emissive: 0x6b4b12, metalness: 0.9, roughness: 0.2 })
  );
  const halo2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.65, 0.018, 12, 96),
    new THREE.MeshStandardMaterial({ color: 0x54ecff, emissive: 0x54ecff, emissiveIntensity: 0.9, transparent: true, opacity: 0.72 })
  );
  halo2.rotation.x = Math.PI / 3;
  scene.add(halo1, halo2);

  // Automatic AI Surfer Opening State Machine
  let animTime = 0;
  let mode = 'AUTO_OPENING'; // AUTO_OPENING | IDLE_READY | ENTERING_THROUGH_COIN | DISPOSED
  let enterProgress = 0;
  let highlightedIdx = 29; // Layer 30 Black Keel
  let rafId = 0;
  let lastTs = performance.now();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function easeInOut(t) {
    const x = Math.max(0, Math.min(1, t));
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  function emitHud(phaseLabel, sepFactor, activeLayer) {
    if (callbacks.onFrameUpdate) {
      callbacks.onFrameUpdate({
        mode,
        animTime: Number(animTime.toFixed(2)),
        phaseLabel,
        sepFactor: Number(sepFactor.toFixed(3)),
        activeLayer,
        layersCount: 31,
      });
    }
  }

  function replayOpening() {
    mode = 'AUTO_OPENING';
    animTime = 0;
    enterProgress = 0;
    camera.position.set(0, 0.2, 11.5);
  }

  function triggerEnterThroughCoin(onDone) {
    if (mode === 'ENTERING_THROUGH_COIN') return;
    mode = 'ENTERING_THROUGH_COIN';
    enterProgress = 0;
    callbacks._onEnterDone = onDone;
  }

  // Click Law: Click coin -> replay full opening; Click layer while separated -> inspect/open layer
  renderer.domElement.addEventListener('pointerdown', (ev) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(coinRig.children, true);
    if (!hits.length) return;
    const hitObj = hits[0].object;
    const info = hitObj.userData && hitObj.userData.layerInfo;
    if (mode === 'IDLE_READY') {
      replayOpening();
    } else if (info && callbacks.onLayerClick) {
      callbacks.onLayerClick(info);
    }
  });

  function onResize() {
    if (mode === 'DISPOSED') return;
    const w = containerEl.clientWidth || window.innerWidth;
    const h = containerEl.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  function tick(now) {
    if (mode === 'DISPOSED') return;
    rafId = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    animTime += dt;

    // Weightless slow counter-clockwise drift
    motes.rotation.y -= dt * 0.035;
    halo1.rotation.z -= dt * 0.14;
    halo1.rotation.y -= dt * 0.08;
    halo2.rotation.z += dt * 0.11;
    halo2.rotation.x = Math.PI / 3 + Math.sin(animTime * 0.45) * 0.16;

    let sep = 0;
    let sideTurn = 0;
    let phaseLabel = 'PRESENT · PROVADIA 31-LAYER SOVEREIGN COIN';
    let activeLayer = LAYERS_31[30];

    if (mode === 'AUTO_OPENING') {
      // 0-2.5s PRESENT (face-up), 2.5-4.5s TURN ON SIDE, 4.5-10.5s SEPARATE 360° & NAME ALL 31 LAYERS, 10.5-13.0s REASSEMBLE
      if (animTime < 2.5) {
        phaseLabel = '1 · PRESENT — PROVADIA 31-LAYER COIN';
        sideTurn = 0;
        sep = 0;
        coinRig.rotation.y = Math.PI / 2 - animTime * 0.18;
        coinRig.rotation.x = Math.sin(animTime * 0.8) * 0.08;
      } else if (animTime < 4.5) {
        phaseLabel = '2 · TURN ON SIDE — REVEALING 31 MECHANICAL LAYERS';
        const p = easeInOut((animTime - 2.5) / 2.0);
        sideTurn = p;
        coinRig.rotation.y = Math.PI / 2 * (1 - p) - 0.35 * p;
        coinRig.rotation.x = 0.08 * (1 - p);
      } else if (animTime < 10.5) {
        const p = (animTime - 4.5) / 6.0;
        sep = easeInOut(Math.min(1, p * 2.2));
        coinRig.rotation.y = -0.35 - p * 0.55; // slow counter-clockwise orbit across the 31 layers
        const sweepIdx = Math.min(30, Math.floor(p * 31));
        highlightedIdx = sweepIdx;
        activeLayer = LAYERS_31[sweepIdx];
        phaseLabel = `3 · SEPARATE 360° — LAYER ${String(activeLayer.n).padStart(2, '0')}/31 · ${activeLayer.name.toUpperCase()}`;
      } else if (animTime < 13.0) {
        const p = easeInOut((animTime - 10.5) / 2.5);
        sep = 1 - p;
        coinRig.rotation.y = -0.9 + p * (Math.PI / 2 + 0.9);
        activeLayer = LAYERS_31[29]; // Layer 30 Black Keel
        phaseLabel = '4 · REASSEMBLE — CLICK COIN TO REPLAY OR ENTER THROUGH COIN';
      } else {
        mode = 'IDLE_READY';
        sep = 0;
        coinRig.rotation.y = Math.PI / 2;
        phaseLabel = 'READY — CLICK COIN TO REPLAY · ENTER THROUGH THE SEPARATED COIN';
      }
    } else if (mode === 'IDLE_READY') {
      // Gentle breathing + slow counter-clockwise presentation
      coinRig.rotation.y = Math.PI / 2 - (animTime - 13.0) * 0.22;
      coinRig.rotation.x = Math.sin(animTime * 0.6) * 0.1;
      sep = 0.04 + Math.sin(animTime * 1.1) * 0.025;
      activeLayer = LAYERS_31[29];
      phaseLabel = 'PROVADIA — CLICK COIN FOR 31-LAYER SURFER OPENING · ENTER THROUGH COIN';
    } else if (mode === 'ENTERING_THROUGH_COIN') {
      enterProgress = Math.min(1, enterProgress + dt * 0.95);
      const e = easeInOut(enterProgress);
      sep = 1.0 + e * 1.6;
      coinRig.rotation.y = Math.PI / 2;
      // Part the layers radially and fly the camera THROUGH the separated coin aperture!
      camera.position.z = 11.5 - e * 13.5;
      phaseLabel = 'ENTERING PROVADIA THROUGH THE SEPARATED 31-LAYER COIN…';
      if (enterProgress >= 1) {
        const cb = callbacks._onEnterDone;
        callbacks._onEnterDone = null;
        if (cb) cb();
      }
    }

    // Apply separation + 360° individual layer rotation + weightless breathing
    beamMat.opacity = Math.min(0.85, sep * 0.78);
    for (let i = 0; i < layerMeshes.length; i++) {
      const m = layerMeshes[i];
      const offset = (i - 15) * 0.36 * sep;
      m.position.x = m.userData.baseX + offset;
      // Breathing vertical wave
      m.position.y = Math.sin(animTime * 1.6 + i * 0.35) * 0.08 * sep;
      // Each instrument layer rotates 360° counter-clockwise while separated
      m.rotation.x = sep > 0.05 ? -(animTime * (0.45 + (i % 5) * 0.12) + i * 0.25) : 0;
      if (mode === 'ENTERING_THROUGH_COIN') {
        const spreadR = enterProgress * 3.8;
        const a = (i / 31) * Math.PI * 2;
        m.position.y += Math.sin(a) * spreadR;
        m.position.z = Math.cos(a) * spreadR;
      } else {
        m.position.z = 0;
      }
      if (m.userData.rimMat) {
        m.userData.rimMat.emissiveIntensity = (i === highlightedIdx || i === 29) ? 1.85 : 0.45;
      }
    }

    renderer.render(scene, camera);
    emitHud(phaseLabel, sep, activeLayer);
  }

  rafId = requestAnimationFrame(tick);

  return {
    LAYERS_31,
    replayOpening,
    triggerEnterThroughCoin,
    getState: () => ({ mode, animTime, highlightedIdx, activeLayer: LAYERS_31[highlightedIdx], layersCount: 31 }),
    dispose: () => {
      mode = 'DISPOSED';
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      try { renderer.dispose(); } catch {}
    },
  };
}
