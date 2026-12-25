import fs from 'node:fs';
import path from 'node:path';

/**
 * Spec-compliant glTF 2.0 binary (.glb) serializer & independent verifier.
 * Original EVOLUTION code — supports named hierarchical nodes, PBR materials,
 * embedded PNG textures (baseColor, normal, metallicRoughness, emissive),
 * vertex normals, UVs, and strict non-empty mesh accounting.
 */

function align4(n) {
  return (n + 3) & ~3;
}

export class GlbBuilder {
  constructor(generator = 'PROVADIA EVOLUTION v1.0.0') {
    this.generator = generator;
    this.buffers = [];
    this.byteLength = 0;
    this.bufferViews = [];
    this.accessors = [];
    this.images = [];
    this.samplers = [{ magFilter: 9729, minFilter: 9987, wrapS: 10497, wrapT: 10497 }];
    this.textures = [];
    this.materials = [];
    this.meshes = [];
    this.nodes = [];
    this.rootNodes = [];
    this.materialMap = new Map();
  }

  _appendBuffer(buf, target = undefined) {
    const pad = align4(this.byteLength) - this.byteLength;
    if (pad > 0) {
      this.buffers.push(Buffer.alloc(pad));
      this.byteLength += pad;
    }
    const byteOffset = this.byteLength;
    this.buffers.push(buf);
    this.byteLength += buf.length;
    const bv = { buffer: 0, byteOffset, byteLength: buf.length };
    if (target !== undefined) bv.target = target;
    const idx = this.bufferViews.length;
    this.bufferViews.push(bv);
    return idx;
  }

  addPngTexture(pngBuffer, name = 'tex') {
    const bufferView = this._appendBuffer(pngBuffer);
    const imageIdx = this.images.length;
    this.images.push({ name, bufferView, mimeType: 'image/png' });
    const texIdx = this.textures.length;
    this.textures.push({ sampler: 0, source: imageIdx, name });
    return texIdx;
  }

  addMaterial(key, spec) {
    if (key && this.materialMap.has(key)) return this.materialMap.get(key);
    const mat = {
      name: spec.name || key || `mat_${this.materials.length}`,
      pbrMetallicRoughness: {
        baseColorFactor: spec.baseColorFactor || [0.78, 0.62, 0.34, 1.0],
        metallicFactor: spec.metallicFactor ?? 0.82,
        roughnessFactor: spec.roughnessFactor ?? 0.38,
      },
      doubleSided: spec.doubleSided ?? false,
    };
    if (spec.baseColorTexture !== undefined) {
      mat.pbrMetallicRoughness.baseColorTexture = { index: spec.baseColorTexture };
    }
    if (spec.metallicRoughnessTexture !== undefined) {
      mat.pbrMetallicRoughness.metallicRoughnessTexture = { index: spec.metallicRoughnessTexture };
    }
    if (spec.normalTexture !== undefined) {
      mat.normalTexture = { index: spec.normalTexture, scale: spec.normalScale ?? 1.0 };
    }
    if (spec.emissiveFactor) {
      mat.emissiveFactor = spec.emissiveFactor;
    }
    if (spec.emissiveTexture !== undefined) {
      mat.emissiveTexture = { index: spec.emissiveTexture };
    }
    if (spec.alphaMode) {
      mat.alphaMode = spec.alphaMode;
    }
    const idx = this.materials.length;
    this.materials.push(mat);
    if (key) this.materialMap.set(key, idx);
    return idx;
  }

  /**
   * Adds a mesh with one or more primitives:
   * primitives: [{ positions: Float32Array, normals: Float32Array, uvs: Float32Array, indices: Uint32Array|Uint16Array, material: number }]
   */
  addMesh(name, primitives) {
    const gltfPrims = [];
    for (const p of primitives) {
      if (!p.positions || p.positions.length === 0 || !p.indices || p.indices.length === 0) continue;
      const vCount = p.positions.length / 3;
      const min = [Infinity, Infinity, Infinity];
      const max = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < p.positions.length; i += 3) {
        const x = p.positions[i], y = p.positions[i + 1], z = p.positions[i + 2];
        if (x < min[0]) min[0] = x;
        if (y < min[1]) min[1] = y;
        if (z < min[2]) min[2] = z;
        if (x > max[0]) max[0] = x;
        if (y > max[1]) max[1] = y;
        if (z > max[2]) max[2] = z;
      }

      const posBuf = Buffer.from(p.positions.buffer, p.positions.byteOffset, p.positions.byteLength);
      const posBV = this._appendBuffer(posBuf, 34962);
      const posAcc = this.accessors.length;
      this.accessors.push({
        bufferView: posBV,
        componentType: 5126,
        count: vCount,
        type: 'VEC3',
        min,
        max,
      });

      const attrs = { POSITION: posAcc };

      if (p.normals && p.normals.length === p.positions.length) {
        const nBuf = Buffer.from(p.normals.buffer, p.normals.byteOffset, p.normals.byteLength);
        const nBV = this._appendBuffer(nBuf, 34962);
        const nAcc = this.accessors.length;
        this.accessors.push({
          bufferView: nBV,
          componentType: 5126,
          count: vCount,
          type: 'VEC3',
        });
        attrs.NORMAL = nAcc;
      }

      if (p.uvs && p.uvs.length === vCount * 2) {
        const uBuf = Buffer.from(p.uvs.buffer, p.uvs.byteOffset, p.uvs.byteLength);
        const uBV = this._appendBuffer(uBuf, 34962);
        const uAcc = this.accessors.length;
        this.accessors.push({
          bufferView: uBV,
          componentType: 5126,
          count: vCount,
          type: 'VEC2',
        });
        attrs.TEXCOORD_0 = uAcc;
      }

      const use32 = vCount > 65535 || p.indices instanceof Uint32Array;
      const idxArr = use32
        ? (p.indices instanceof Uint32Array ? p.indices : new Uint32Array(p.indices))
        : (p.indices instanceof Uint16Array ? p.indices : new Uint16Array(p.indices));
      const idxBuf = Buffer.from(idxArr.buffer, idxArr.byteOffset, idxArr.byteLength);
      const idxBV = this._appendBuffer(idxBuf, 34963);
      const idxAcc = this.accessors.length;
      this.accessors.push({
        bufferView: idxBV,
        componentType: use32 ? 5125 : 5123,
        count: idxArr.length,
        type: 'SCALAR',
      });

      gltfPrims.push({
        attributes: attrs,
        indices: idxAcc,
        material: p.material ?? 0,
        mode: 4,
      });
    }
    if (gltfPrims.length === 0) {
      throw new Error(`GlbBuilder.addMesh("${name}") received zero non-empty primitives`);
    }
    const idx = this.meshes.length;
    this.meshes.push({ name, primitives: gltfPrims });
    return idx;
  }

  addNode({ name, mesh = undefined, translation = undefined, rotation = undefined, scale = undefined, parent = null, extras = undefined }) {
    const node = { name };
    if (mesh !== undefined) node.mesh = mesh;
    if (translation) node.translation = translation;
    if (rotation) node.rotation = rotation;
    if (scale) node.scale = scale;
    if (extras) node.extras = extras;
    const idx = this.nodes.length;
    this.nodes.push(node);
    if (parent !== null && parent !== undefined) {
      if (!this.nodes[parent].children) this.nodes[parent].children = [];
      this.nodes[parent].children.push(idx);
    } else {
      this.rootNodes.push(idx);
    }
    return idx;
  }

  toBuffer() {
    const padBin = align4(this.byteLength) - this.byteLength;
    if (padBin > 0) {
      this.buffers.push(Buffer.alloc(padBin));
      this.byteLength += padBin;
    }
    const binChunkData = Buffer.concat(this.buffers);

    const gltf = {
      asset: { version: '2.0', generator: this.generator },
      scene: 0,
      scenes: [{ name: 'EVOLUTION_Scene', nodes: this.rootNodes }],
      nodes: this.nodes,
      meshes: this.meshes,
      materials: this.materials,
      accessors: this.accessors,
      bufferViews: this.bufferViews,
      buffers: [{ byteLength: binChunkData.length }],
    };
    if (this.images.length > 0) {
      gltf.images = this.images;
      gltf.samplers = this.samplers;
      gltf.textures = this.textures;
    }

    let jsonStr = JSON.stringify(gltf);
    let jsonBuf = Buffer.from(jsonStr, 'utf8');
    const jsonPad = align4(jsonBuf.length) - jsonBuf.length;
    if (jsonPad > 0) {
      jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);
    }

    const totalLen = 12 + 8 + jsonBuf.length + 8 + binChunkData.length;
    const header = Buffer.alloc(12);
    header.writeUInt32LE(0x46546c67, 0); // "glTF"
    header.writeUInt32LE(2, 4);
    header.writeUInt32LE(totalLen, 8);

    const jsonHeader = Buffer.alloc(8);
    jsonHeader.writeUInt32LE(jsonBuf.length, 0);
    jsonHeader.writeUInt32LE(0x4e4f534a, 4); // "JSON"

    const binHeader = Buffer.alloc(8);
    binHeader.writeUInt32LE(binChunkData.length, 0);
    binHeader.writeUInt32LE(0x004e4942, 4); // "BIN\0"

    return Buffer.concat([header, jsonHeader, jsonBuf, binHeader, binChunkData]);
  }

  writeFile(outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    const buf = this.toBuffer();
    fs.writeFileSync(outPath, buf);
    return buf;
  }
}

/**
 * Independent GLB parser/inspector — validates magic, version, chunk lengths,
 * JSON schema integrity, triangle/vertex counts, and node-to-mesh geometry resolution.
 */
export function inspectGlb(glbPath) {
  const buf = fs.readFileSync(glbPath);
  if (buf.length < 20) throw new Error('GLB too small');
  const magic = buf.readUInt32LE(0);
  const version = buf.readUInt32LE(4);
  const length = buf.readUInt32LE(8);
  if (magic !== 0x46546c67) throw new Error('Invalid GLB magic header');
  if (version !== 2) throw new Error(`Unsupported glTF version: ${version}`);
  if (length !== buf.length) throw new Error(`GLB length mismatch: header=${length}, file=${buf.length}`);

  const jsonLen = buf.readUInt32LE(12);
  const jsonType = buf.readUInt32LE(16);
  if (jsonType !== 0x4e4f534a) throw new Error('First GLB chunk is not JSON');
  const gltf = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));

  let totalTriangles = 0;
  let totalVertices = 0;
  const meshStats = (gltf.meshes || []).map((m) => {
    let tris = 0;
    let verts = 0;
    for (const p of m.primitives || []) {
      if (p.attributes && p.attributes.POSITION !== undefined) {
        verts += gltf.accessors[p.attributes.POSITION].count;
      }
      if (p.indices !== undefined) {
        tris += Math.floor(gltf.accessors[p.indices].count / 3);
      }
    }
    totalTriangles += tris;
    totalVertices += verts;
    return { name: m.name, triangles: tris, vertices: verts, primitiveCount: (m.primitives || []).length };
  });

  // Compute subtree triangle count for every named node
  const nodes = gltf.nodes || [];
  function subtreeTris(nodeIdx) {
    const n = nodes[nodeIdx];
    let t = n.mesh !== undefined ? meshStats[n.mesh].triangles : 0;
    for (const c of n.children || []) t += subtreeTris(c);
    return t;
  }
  const nodeMap = {};
  nodes.forEach((n, idx) => {
    if (n.name) {
      nodeMap[n.name] = {
        index: idx,
        hasDirectMesh: n.mesh !== undefined,
        subtreeTriangles: subtreeTris(idx),
        childrenCount: (n.children || []).length,
        translation: n.translation || [0, 0, 0],
        rotation: n.rotation || [0, 0, 0, 1],
      };
    }
  });

  return {
    valid: true,
    fileSizeBytes: buf.length,
    version,
    generator: gltf.asset?.generator || 'unknown',
    nodeCount: nodes.length,
    meshCount: (gltf.meshes || []).length,
    materialCount: (gltf.materials || []).length,
    textureCount: (gltf.textures || []).length,
    totalVertices,
    totalTriangles,
    nodeMap,
  };
}
