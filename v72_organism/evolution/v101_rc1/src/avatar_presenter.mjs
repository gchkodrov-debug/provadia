/**
 * Original House 3D Digital Presenter Avatar ("Solnik Hologram Envoy") for EVOLUTION UGC.
 * 100% original procedural Three.js geometry — aged gold, obsidian bronze & electric cyan.
 * Supports real-time Rhubarb-compatible viseme lip sync (`A/B/C/D/E/F/G/H/X`),
 * blinking eyes, head turns, and presenter gesture arcs synchronized to the timeline.
 */

const VISEME_SHAPES = {
  X: { jawOpen: 0.02, width: 1.0, round: 0.0 },   // Rest / closed
  A: { jawOpen: 0.12, width: 0.92, round: 0.0 },  // P / B / M closed press
  B: { jawOpen: 0.24, width: 1.08, round: 0.1 },  // K / S / T slightly open
  C: { jawOpen: 0.56, width: 1.12, round: 0.2 },  // EH / AE open medium
  D: { jawOpen: 0.88, width: 1.18, round: 0.25 }, // AA wide open
  E: { jawOpen: 0.62, width: 0.86, round: 0.55 }, // AO / ER rounded open
  F: { jawOpen: 0.36, width: 0.72, round: 0.85 }, // UW / OW / W tight round
  G: { jawOpen: 0.28, width: 1.04, round: 0.15 }, // F / V labiodental
  H: { jawOpen: 0.44, width: 1.02, round: 0.25 }, // L tongue lift
};

export function createPresenterAvatar(THREE) {
  const root = new THREE.Group();
  root.name = 'evolution_ugc_presenter_avatar';

  const matGold = new THREE.MeshStandardMaterial({ color: '#deb254', metalness: 0.9, roughness: 0.28 });
  const matBronze = new THREE.MeshStandardMaterial({ color: '#3b2b1d', metalness: 0.82, roughness: 0.42 });
  const matObsidian = new THREE.MeshStandardMaterial({ color: '#111620', metalness: 0.55, roughness: 0.35 });
  const matCyan = new THREE.MeshStandardMaterial({
    color: '#22ecff',
    emissive: '#00d9ff',
    emissiveIntensity: 1.45,
    metalness: 0.3,
    roughness: 0.18,
  });

  // Pedestal holo-ring under presenter
  const holoRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.014, 10, 42), matCyan);
  holoRing.rotation.x = Math.PI * 0.5;
  holoRing.position.y = -0.68;
  root.add(holoRing);

  // Torso & shoulders (armored ancient-tech mantle)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.72, 16), matObsidian);
  torso.position.y = -0.26;
  root.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 10, 24), matGold);
  collar.rotation.x = Math.PI * 0.5;
  collar.position.y = 0.08;
  root.add(collar);

  const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), matCyan);
  chestCore.position.set(0, -0.14, 0.25);
  root.add(chestCore);

  // Head assembly (tilts, nods, blinks, lip-syncs)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.34, 0);
  root.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), matBronze);
  cranium.scale.set(0.92, 1.08, 0.96);
  headGroup.add(cranium);

  const visorMask = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.165, 0.24, 18, 1, false, -Math.PI * 0.42, Math.PI * 0.84), matObsidian);
  visorMask.position.set(0, -0.02, 0.04);
  headGroup.add(visorMask);

  const browCrown = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.022, 8, 24, Math.PI * 1.15), matGold);
  browCrown.rotation.x = Math.PI * 0.5;
  browCrown.rotation.z = -Math.PI * 0.075;
  browCrown.position.set(0, 0.09, 0.01);
  headGroup.add(browCrown);

  // Eyes (animated blink)
  const eyeGeo = new THREE.SphereGeometry(0.024, 10, 8);
  const leftEye = new THREE.Mesh(eyeGeo, matCyan);
  leftEye.position.set(-0.068, 0.03, 0.195);
  const rightEye = new THREE.Mesh(eyeGeo, matCyan);
  rightEye.position.set(0.068, 0.03, 0.195);
  headGroup.add(leftEye, rightEye);

  // Articulated Lip-Sync Mouth & Jaw Bar (driven by viseme A..H, X!)
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.078, 0.195);
  headGroup.add(mouthGroup);

  const upperLip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.014, 0.024), matGold);
  upperLip.position.y = 0.01;
  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 0.028), matGold);
  lowerJaw.position.y = -0.014;
  const voiceAperture = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.02, 0.018), matCyan);
  voiceAperture.position.set(0, -0.002, -0.004);
  mouthGroup.add(upperLip, lowerJaw, voiceAperture);

  // Articulated Presenter Arms (gesture toward the 3D coin!)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.32, 0.02, 0);
  const leftLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.44, 10), matBronze);
  leftLimb.position.y = -0.20;
  const leftCuff = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.01, 8, 16), matCyan);
  leftCuff.rotation.x = Math.PI * 0.5;
  leftCuff.position.y = -0.38;
  leftArm.add(leftLimb, leftCuff);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.32, 0.02, 0);
  const rightLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.44, 10), matBronze);
  rightLimb.position.y = -0.20;
  const rightCuff = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.01, 8, 16), matCyan);
  rightCuff.rotation.x = Math.PI * 0.5;
  rightCuff.position.y = -0.38;
  rightArm.add(rightLimb, rightCuff);
  root.add(rightArm);

  function update({ timeSec = 0, viseme = 'X', gesture = 'welcome_sweep', speaking = false }) {
    const v = VISEME_SHAPES[viseme] || VISEME_SHAPES.X;
    // Lip-sync jaw & cyan vocal aperture
    const jawDrop = v.jawOpen * 0.042;
    lowerJaw.position.y = -0.012 - jawDrop;
    voiceAperture.scale.set(v.width, Math.max(0.15, v.jawOpen * 2.4), 1);
    matCyan.emissiveIntensity = speaking ? 1.45 + v.jawOpen * 0.9 : 1.0;

    // Periodic natural blink
    const blinkPhase = timeSec % 3.6;
    const eyeScaleY = blinkPhase > 3.46 ? 0.12 : 1.0;
    leftEye.scale.y = eyeScaleY;
    rightEye.scale.y = eyeScaleY;

    // Gentle living breathing & head articulation
    headGroup.rotation.y = Math.sin(timeSec * 1.1) * 0.16 + (gesture === 'point_instrument' ? -0.24 : 0);
    headGroup.rotation.x = Math.sin(timeSec * 2.2) * (speaking ? 0.06 : 0.02);
    chestCore.rotation.y = timeSec * 1.4;
    holoRing.rotation.z = timeSec * 0.8;

    // Gestures pointing toward the 3D coin
    if (gesture === 'welcome_sweep') {
      leftArm.rotation.z = -0.38 - Math.sin(timeSec * 1.8) * 0.14;
      rightArm.rotation.z = 0.25 + Math.sin(timeSec * 1.6) * 0.1;
      leftArm.rotation.x = -0.25;
      rightArm.rotation.x = -0.15;
    } else if (gesture === 'present_stack') {
      leftArm.rotation.z = -0.82;
      leftArm.rotation.x = -0.45 + Math.sin(timeSec * 2.1) * 0.12;
      rightArm.rotation.z = 0.35;
      rightArm.rotation.x = -0.25;
    } else if (gesture === 'point_instrument') {
      leftArm.rotation.z = -1.18;
      leftArm.rotation.x = -0.62;
      rightArm.rotation.z = 0.22;
      rightArm.rotation.x = -0.12;
    } else {
      leftArm.rotation.z = -0.24;
      leftArm.rotation.x = -0.18;
      rightArm.rotation.z = 0.24;
      rightArm.rotation.x = -0.18;
    }
  }

  return { root, update };
}
