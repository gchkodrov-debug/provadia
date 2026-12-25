import fs from 'node:fs';
import path from 'node:path';

/**
 * EVOLUTION glTF 2.0 Rigged & Animated Binary Exporter (House-Authored, Zero External Deps)
 *
 * Exports standards-compliant `.glb` (glTF 2.0 binary) containing:
 *  - PBR metallic-roughness + emissive materials
 *  - Multi-part static & skinned meshes (`POSITION`, `NORMAL`, `TEXCOORD_0`, `JOINTS_0`, `WEIGHTS_0`)
 *  - Full hierarchical skeletal joint trees (`skins[]` with `joints[]`, `skeleton`, `inverseBindMatrices`)
 *  - Multi-clip embedded keyframe animations (`animations[]` targeting `translation`, `rotation`, `scale`)
 *
 * Verified compatible with Three.js GLTFLoader (`THREE.SkinnedMesh` + `THREE.AnimationMixer`),
 * `@gltf-transform/core`, and standard Blender glTF 2.0 importer.
 */

function pad4(buf, fill = 0) {
  const rem = buf.length % 4;
  if (rem === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(4 - rem, fill)]);
}

function minMaxVec(arr, stride) {
  const min = new Array(stride).fill(Infinity);
  const max = new Array(stride).fill(-Infinity);
  for (let i = 0; i < arr.length; i += stride) {
    for (let k = 0; k < stride; k++) {
      const v = arr[i + k];
      if (v < min[k]) min[k] = v;
      if (v > max[k]) max[k] = v;
    }
  }
  return { min, max };
}

export function writeRiggedGlb({
  outPath,
  materials = [],
  nodes = [],
  meshes = [],
  skins = [],
  animations = [],
  rootNodes = [],
  sceneName = 'PROVADIA_EVOLUTION_Character_Scene',
}) {
  const chunks = [];
  let byteOffset = 0;
  const bufferViews = [];
  const accessors = [];

  function pushBuffer(typedArr, target = undefined) {
    const raw = Buffer.from(typedArr.buffer, typedArr.byteOffset, typedArr.byteLength);
    const aligned = pad4(raw, 0);
    const bvIndex = bufferViews.length;
    const bv = {
      buffer: 0,
      byteOffset,
      byteLength: raw.length,
    };
    if (target !== undefined) bv.target = target;
    bufferViews.push(bv);
    chunks.push(aligned);
    byteOffset += aligned.length;
    return bvIndex;
  }

  function addAccessor(typedArr, componentType, type, { target, includeMinMax = false, normalized = false } = {}) {
    const bvIdx = pushBuffer(typedArr, target);
    const stride = type === 'SCALAR' ? 1 : type === 'VEC2' ? 2 : type === 'VEC3' ? 3 : type === 'VEC4' ? 4 : 16;
    const acc = {
      bufferView: bvIdx,
      componentType,
      count: typedArr.length / stride,
      type,
    };
    if (normalized) acc.normalized = true;
    if (includeMinMax) {
      const { min, max } = minMaxVec(typedArr, stride);
      acc.min = min;
      acc.max = max;
    }
    const idx = accessors.length;
    accessors.push(acc);
    return idx;
  }

  // 1. Build glTF materials
  const gltfMaterials = materials.map((m) => {
    const mat = {
      name: m.name,
      pbrMetallicRoughness: {
        baseColorFactor: m.baseColorFactor || [0.8, 0.65, 0.32, 1.0],
        metallicFactor: m.metallicFactor ?? 0.85,
        roughnessFactor: m.roughnessFactor ?? 0.3,
      },
      doubleSided: Boolean(m.doubleSided),
    };
    if (m.emissiveFactor) mat.emissiveFactor = m.emissiveFactor;
    if (m.alphaMode) mat.alphaMode = m.alphaMode;
    return mat;
  });

  // 2. Build glTF meshes (supporting both static & skinned primitives)
  const gltfMeshes = meshes.map((mesh) => {
    const primitives = mesh.primitives.map((prim) => {
      const posAcc = addAccessor(new Float32Array(prim.positions), 5126, 'VEC3', {
        target: 34962,
        includeMinMax: true,
      });
      const normAcc = addAccessor(new Float32Array(prim.normals), 5126, 'VEC3', {
        target: 34962,
      });
      const uvAcc = addAccessor(new Float32Array(prim.uvs), 5126, 'VEC2', {
        target: 34962,
      });
      const attributes = {
        POSITION: posAcc,
        NORMAL: normAcc,
        TEXCOORD_0: uvAcc,
      };
      if (prim.joints && prim.weights) {
        attributes.JOINTS_0 = addAccessor(new Uint8Array(prim.joints), 5121, 'VEC4', {
          target: 34962,
        });
        attributes.WEIGHTS_0 = addAccessor(new Float32Array(prim.weights), 5126, 'VEC4', {
          target: 34962,
        });
      }
      const useU32 = prim.positions.length / 3 > 65535;
      const idxArr = useU32 ? new Uint32Array(prim.indices) : new Uint16Array(prim.indices);
      const idxAcc = addAccessor(idxArr, useU32 ? 5125 : 5123, 'SCALAR', {
        target: 34963,
      });
      return {
        attributes,
        indices: idxAcc,
        material: prim.materialIndex ?? 0,
      };
    });
    return { name: mesh.name, primitives };
  });

  // 3. Build glTF skins with exact inverseBindMatrices (column-major MAT4)
  const gltfSkins = skins.map((skin) => {
    const ibmAcc = addAccessor(new Float32Array(skin.inverseBindMatrices), 5126, 'MAT4', {});
    const s = {
      name: skin.name,
      joints: skin.joints,
      inverseBindMatrices: ibmAcc,
    };
    if (skin.skeleton !== undefined) s.skeleton = skin.skeleton;
    return s;
  });

  // 4. Build glTF embedded animation clips
  const gltfAnimations = animations.map((clip) => {
    const samplers = [];
    const channels = [];
    for (const track of clip.tracks) {
      const inputAcc = addAccessor(new Float32Array(track.times), 5126, 'SCALAR', { includeMinMax: true });
      const valType = track.path === 'rotation' ? 'VEC4' : 'VEC3';
      const outputAcc = addAccessor(new Float32Array(track.values), 5126, valType, {});
      const samplerIdx = samplers.length;
      samplers.push({
        input: inputAcc,
        interpolation: track.interpolation || 'LINEAR',
        output: outputAcc,
      });
      channels.push({
        sampler: samplerIdx,
        target: {
          node: track.nodeIndex,
          path: track.path,
        },
      });
    }
    return { name: clip.name, channels, samplers };
  });

  // 5. Build glTF nodes
  const gltfNodes = nodes.map((n) => {
    const gn = { name: n.name };
    if (n.children && n.children.length > 0) gn.children = n.children;
    if (n.translation) gn.translation = n.translation;
    if (n.rotation) gn.rotation = n.rotation;
    if (n.scale) gn.scale = n.scale;
    if (n.mesh !== undefined) gn.mesh = n.mesh;
    if (n.skin !== undefined) gn.skin = n.skin;
    if (n.extras) gn.extras = n.extras;
    return gn;
  });

  const binBuffer = Buffer.concat(chunks);
  const gltf = {
    asset: {
      version: '2.0',
      generator: 'PROVADIA EVOLUTION Rigged Character & Animation Engine v1.0.0',
    },
    scene: 0,
    scenes: [{ name: sceneName, nodes: rootNodes }],
    nodes: gltfNodes,
    meshes: gltfMeshes,
    materials: gltfMaterials,
    skins: gltfSkins.length ? gltfSkins : undefined,
    animations: gltfAnimations.length ? gltfAnimations : undefined,
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuffer.length }],
  };

  const jsonBuf = pad4(Buffer.from(JSON.stringify(gltf), 'utf8'), 0x20);
  const totalLen = 12 + 8 + jsonBuf.length + 8 + binBuffer.length;

  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0); // "glTF"
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(totalLen, 8);

  const jsonHdr = Buffer.alloc(8);
  jsonHdr.writeUInt32LE(jsonBuf.length, 0);
  jsonHdr.writeUInt32LE(0x4e4f534a, 4); // "JSON"

  const binHdr = Buffer.alloc(8);
  binHdr.writeUInt32LE(binBuffer.length, 0);
  binHdr.writeUInt32LE(0x004e4942, 4); // "BIN\0"

  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  const finalBuf = Buffer.concat([header, jsonHdr, jsonBuf, binHdr, binBuffer]);
  fs.writeFileSync(outPath, finalBuf);

  return {
    outPath: path.resolve(outPath),
    bytes: finalBuf.length,
    nodeCount: gltfNodes.length,
    meshCount: gltfMeshes.length,
    skinCount: gltfSkins.length,
    boneCount: gltfSkins.reduce((s, sk) => s + sk.joints.length, 0),
    animationCount: gltfAnimations.length,
    animationNames: gltfAnimations.map((a) => a.name),
  };
}
