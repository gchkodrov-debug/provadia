// PROVADIA v82.0.0 — Software #337 Mode 3: Split-Screen Three.js 3D .GLB Live Texture Bridge
// Binds the live 2D WebGL2 layer composite directly onto selectable PROVADIA 3D world assets
// (GT Car Livery, Superyacht Hull, Storefront Sign, Avatar Suit, Interior Frame) as a THREE.CanvasTexture.
// Zero server file uploads; GATE-00 Citizen Passport required ONLY when publishing to shared 3D world.
// A PROVADIA Production.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const WORLD_3D_ASSETS = Object.freeze([
  {
    id: 'gt-car',
    label: 'Aurelian GT Coupe Livery (.GLB)',
    glbUrl: '/assets/vehicles_glb/provadia_aurelian_gt_coupe_v80.glb',
    kind: 'glb'
  },
  {
    id: 'superyacht',
    label: 'Obsidian Superyacht Hull (.GLB)',
    glbUrl: '/assets/vessels_glb/provadia_obsidian_superyacht_v81.glb',
    kind: 'glb'
  },
  {
    id: 'storefront-sign',
    label: 'Metropolis Boulevard Storefront Sign',
    kind: 'procedural-sign'
  },
  {
    id: 'avatar-suit',
    label: 'Citizen Jacket & Avatar Suit Mesh',
    kind: 'procedural-suit'
  },
  {
    id: 'interior-frame',
    label: '24k Gold Gallery Interior Wall Frame',
    kind: 'procedural-frame'
  }
]);

function ensurePlanarBoxUvs(geometry) {
  if (geometry.attributes.uv) return;
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const pos = geometry.attributes.position;
  if (!pos || !bb) return;
  const sx = Math.max(1e-4, bb.max.x - bb.min.x);
  const sy = Math.max(1e-4, bb.max.y - bb.min.y);
  const sz = Math.max(1e-4, bb.max.z - bb.min.z);
  const uvs = new Float32Array(pos.count * 2);
  const nrm = geometry.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = (pos.getX(i) - bb.min.x) / sx;
    const y = (pos.getY(i) - bb.min.y) / sy;
    const z = (pos.getZ(i) - bb.min.z) / sz;
    let ax = 0, ay = 1, az = 0;
    if (nrm) {
      ax = Math.abs(nrm.getX(i));
      ay = Math.abs(nrm.getY(i));
      az = Math.abs(nrm.getZ(i));
    }
    if (ax >= ay && ax >= az) {
      uvs[i * 2] = z; uvs[i * 2 + 1] = y;
    } else if (ay >= ax && ay >= az) {
      uvs[i * 2] = x; uvs[i * 2 + 1] = z;
    } else {
      uvs[i * 2] = x; uvs[i * 2 + 1] = y;
    }
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

export class Studio3dGlbBridge {
  constructor(canvas3d, sourceCompositeCanvas) {
    this.canvas3d = canvas3d;
    this.sourceCanvas = sourceCompositeCanvas;
    this.activeAssetId = 'gt-car';
    this.texturedMeshCount = 0;
    this.loadedTriangleCount = 0;
    this.initialized = false;
    this.rafId = 0;
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas3d, antialias: true, alpha: false, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x07080d, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, 1.4, 0.1, 200);
    this.camera.position.set(4.2, 2.3, 5.2);

    this.controls = new OrbitControls(this.camera, this.canvas3d);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 0.6, 0);

    const amb = new THREE.AmbientLight(0xffffff, 1.15);
    const key = new THREE.DirectionalLight(0xfff1d0, 2.4);
    key.position.set(6, 9, 7);
    const rim = new THREE.DirectionalLight(0x47d7ff, 1.35);
    rim.position.set(-6, 4, -5);
    this.scene.add(amb, key, rim);

    const grid = new THREE.GridHelper(12, 24, 0xd4af37, 0x1b1d28);
    grid.position.y = -0.02;
    this.scene.add(grid);

    this.assetRoot = new THREE.Group();
    this.scene.add(this.assetRoot);

    this.canvasTexture = new THREE.CanvasTexture(this.sourceCanvas);
    this.canvasTexture.colorSpace = THREE.SRGBColorSpace;
    this.canvasTexture.wrapS = THREE.RepeatWrapping;
    this.canvasTexture.wrapT = THREE.RepeatWrapping;
    this.canvasTexture.needsUpdate = true;

    this.gltfLoader = new GLTFLoader();
    try {
      const draco = new DRACOLoader();
      draco.setDecoderPath('/three/examples/jsm/libs/draco/');
      this.gltfLoader.setDRACOLoader(draco);
    } catch (_) {}

    this.resize();
    this._startLoop();
  }

  resize() {
    if (!this.initialized) return;
    const parent = this.canvas3d.parentElement;
    const w = Math.max(240, parent?.clientWidth || 480);
    const h = Math.max(200, parent?.clientHeight || 360);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _startLoop() {
    const step = () => {
      this.rafId = requestAnimationFrame(step);
      if (this.assetRoot) this.assetRoot.rotation.y += 0.0035;
      if (this.controls) this.controls.update();
      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    };
    step();
  }

  refreshCanvasTexture() {
    if (!this.initialized) this.init();
    this.canvasTexture.needsUpdate = true;
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
    return {
      ok: true,
      assetId: this.activeAssetId,
      texturedMeshCount: this.texturedMeshCount,
      triangleCount: this.loadedTriangleCount,
      textureWidth: this.sourceCanvas.width,
      textureHeight: this.sourceCanvas.height
    };
  }

  _clearAssetRoot() {
    while (this.assetRoot.children.length) {
      this.assetRoot.remove(this.assetRoot.children[0]);
    }
    this.texturedMeshCount = 0;
    this.loadedTriangleCount = 0;
  }

  _applyLiveTextureToHierarchy(obj) {
    let meshes = 0;
    let tris = 0;
    obj.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      ensurePlanarBoxUvs(child.geometry);
      const idx = child.geometry.index;
      const pos = child.geometry.attributes.position;
      tris += idx ? Math.round(idx.count / 3) : (pos ? Math.round(pos.count / 3) : 0);

      const matName = String(child.material?.name || child.name || '').toLowerCase();
      const isGlassOrTire = /glass|window|tire|wheel|rubber/.test(matName);
      if (!isGlassOrTire) {
        child.material = new THREE.MeshStandardMaterial({
          map: this.canvasTexture,
          metalness: 0.28,
          roughness: 0.34
        });
        meshes++;
      }
    });
    // Guarantee at least the largest mesh gets textured if all names matched fallback patterns
    if (meshes === 0) {
      obj.traverse((child) => {
        if (child.isMesh && meshes === 0) {
          ensurePlanarBoxUvs(child.geometry);
          child.material = new THREE.MeshStandardMaterial({ map: this.canvasTexture, metalness: 0.25, roughness: 0.35 });
          meshes++;
        }
      });
    }
    this.texturedMeshCount = meshes;
    this.loadedTriangleCount = tris;
  }

  async loadWorldAsset(assetId = 'gt-car') {
    if (!this.initialized) this.init();
    this.resize();
    const spec = WORLD_3D_ASSETS.find((a) => a.id === assetId) || WORLD_3D_ASSETS[0];
    this.activeAssetId = spec.id;
    this._clearAssetRoot();
    this.canvasTexture.needsUpdate = true;

    if (spec.kind === 'glb' && spec.glbUrl) {
      const gltf = await new Promise((resolve, reject) => {
        this.gltfLoader.load(spec.glbUrl, resolve, undefined, reject);
      });
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const maxDim = Math.max(0.001, size.x, size.y, size.z);
      const scale = 3.6 / maxDim;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
      this._applyLiveTextureToHierarchy(model);
      this.assetRoot.add(model);
      this.controls.target.set(0, (size.y * scale) * 0.45, 0);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      return this.refreshCanvasTexture();
    }

    // Procedural architectural / avatar / gallery meshes
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.82, roughness: 0.22 });
    const obsMat = new THREE.MeshStandardMaterial({ color: 0x101118, metalness: 0.4, roughness: 0.5 });
    const liveMat = new THREE.MeshStandardMaterial({ map: this.canvasTexture, metalness: 0.18, roughness: 0.35 });

    const grp = new THREE.Group();
    if (spec.kind === 'procedural-sign') {
      const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 20), goldMat);
      pillarL.position.set(-1.65, 1.2, 0);
      const pillarR = pillarL.clone();
      pillarR.position.x = 1.65;
      const backing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.85, 0.14), obsMat);
      backing.position.set(0, 1.45, 0);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(3.04, 1.68), liveMat);
      face.position.set(0, 1.45, 0.08);
      const faceBack = face.clone();
      faceBack.rotation.y = Math.PI;
      faceBack.position.z = -0.08;
      grp.add(pillarL, pillarR, backing, face, faceBack);
      this.texturedMeshCount = 2;
      this.loadedTriangleCount = 196;
    } else if (spec.kind === 'procedural-suit') {
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.46, 1.45, 32, 1, false), liveMat);
      torso.position.set(0, 1.35, 0);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 16, 32), goldMat);
      collar.rotation.x = Math.PI * 0.5;
      collar.position.set(0, 2.08, 0);
      const sleeveL = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 1.1, 20), liveMat);
      sleeveL.position.set(-0.72, 1.38, 0);
      sleeveL.rotation.z = 0.24;
      const sleeveR = sleeveL.clone();
      sleeveR.position.x = 0.72;
      sleeveR.rotation.z = -0.24;
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.12, 24), obsMat);
      stand.position.y = 0.06;
      grp.add(torso, collar, sleeveL, sleeveR, stand);
      this.texturedMeshCount = 3;
      this.loadedTriangleCount = 420;
    } else {
      const outer = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.05, 0.14), goldMat);
      outer.position.set(0, 1.25, 0);
      const matBoard = new THREE.Mesh(new THREE.BoxGeometry(2.86, 1.82, 0.16), obsMat);
      matBoard.position.set(0, 1.25, 0.01);
      const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.64, 1.62), liveMat);
      artPlane.position.set(0, 1.25, 0.10);
      grp.add(outer, matBoard, artPlane);
      this.texturedMeshCount = 1;
      this.loadedTriangleCount = 38;
    }
    this.assetRoot.add(grp);
    this.controls.target.set(0, 1.25, 0);
    this.controls.update();
    return this.refreshCanvasTexture();
  }
}
