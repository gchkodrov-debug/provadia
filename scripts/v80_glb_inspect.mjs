// PROVADIA v80 — read-only GLB inspector (parses glTF JSON chunk; counts verts, bones, morphs, anims)
import fs from 'node:fs';
import crypto from 'node:crypto';
export function inspectGlb(p) {
  const buf = fs.readFileSync(p);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const jsonLen = buf.readUInt32LE(12);
  const j = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
  let vertexCount = 0; const morphNames = new Set(); let morphTargets = 0;
  for (const m of j.meshes || []) {
    for (const pr of m.primitives || []) {
      const acc = j.accessors[pr.attributes.POSITION];
      if (acc) vertexCount += acc.count;
      if (pr.targets) morphTargets = Math.max(morphTargets, pr.targets.length);
    }
    (m.extras?.targetNames || []).forEach((n) => morphNames.add(n));
  }
  const skins = (j.skins || []).map((s) => ({ name: s.name, joints: s.joints.length }));
  const boneCount = Math.max(0, ...skins.map((s) => s.joints));
  return {
    path: p, bytes: buf.length, sha256, vertexCount, meshes: (j.meshes || []).length,
    skins, boneCount, boneNames: (j.skins?.[0]?.joints || []).map((i) => j.nodes[i].name),
    morphTargets, morphNames: [...morphNames],
    animations: (j.animations || []).map((a) => a.name),
    materials: (j.materials || []).map((m) => m.name),
    generator: j.asset?.generator, copyright: j.asset?.copyright || null,
    extensionsUsed: j.extensionsUsed || []
  };
}
if (process.argv[1] && process.argv[1].endsWith('v80_glb_inspect.mjs')) {
  for (const p of process.argv.slice(2)) console.log(JSON.stringify(inspectGlb(p)));
}
