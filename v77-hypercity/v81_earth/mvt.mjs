// /v77-hypercity/v81_earth/mvt.mjs
// PROVADIA v81 — first-party minimal Mapbox Vector Tile (MVT 2.1) + protobuf decoder.
// Written from the public MVT 2.1 specification (https://github.com/mapbox/vector-tile-spec) — no third-party code.
// Runs in the browser main thread, in module Workers and in Node (unit-tested by scripts/v81_earth_unit_tests.mjs).
// A PROVADIA Production.

class Pbf {
  constructor(buf) { this.buf = buf; this.pos = 0; this.len = buf.length; this.dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength); }
  varint() {
    const b = this.buf; let val = 0, shift = 0, byte;
    do {
      byte = b[this.pos++];
      if (shift < 28) val |= (byte & 0x7f) << shift; else val += (byte & 0x7f) * Math.pow(2, shift);
      shift += 7;
    } while (byte & 0x80);
    return val >>> 0 === val ? val : (val < 0 ? val + 4294967296 : val);
  }
  svarint() { const n = this.varint(); return (n % 2 === 1) ? (n + 1) / -2 : n / 2; }
  bytesView() { const n = this.varint(); const s = this.pos; this.pos += n; return this.buf.subarray(s, s + n); }
  string() { return decodeUtf8(this.bytesView()); }
  float() { const v = this.dv.getFloat32(this.pos, true); this.pos += 4; return v; }
  double() { const v = this.dv.getFloat64(this.pos, true); this.pos += 8; return v; }
  skip(wire) {
    if (wire === 0) { while (this.buf[this.pos++] & 0x80); }
    else if (wire === 1) this.pos += 8;
    else if (wire === 2) this.pos += this.varint();
    else if (wire === 5) this.pos += 4;
    else throw new Error('pbf: unsupported wire type ' + wire);
  }
}
const td = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;
function decodeUtf8(u8) { return td ? td.decode(u8) : Buffer.from(u8).toString('utf8'); }

function readValue(p) {
  const end = p.varint() + p.pos; let v = null;
  while (p.pos < end) {
    const tag = p.varint(); const f = tag >> 3, w = tag & 7;
    if (f === 1) v = p.string(); else if (f === 2) v = p.float(); else if (f === 3) v = p.double();
    else if (f === 4) v = p.varint(); else if (f === 5) v = p.varint(); else if (f === 6) v = p.svarint();
    else if (f === 7) v = !!p.varint(); else p.skip(w);
  }
  return v;
}
function readPacked(p) { const end = p.varint() + p.pos; const out = []; while (p.pos < end) out.push(p.varint()); return out; }

function readFeature(p, keys, values) {
  const end = p.varint() + p.pos; const ft = { id: 0, type: 0, tags: null, geom: null };
  while (p.pos < end) {
    const tag = p.varint(); const f = tag >> 3, w = tag & 7;
    if (f === 1) ft.id = p.varint(); else if (f === 2) ft.tags = readPacked(p); else if (f === 3) ft.type = p.varint(); else if (f === 4) ft.geom = readPacked(p); else p.skip(w);
  }
  const props = {};
  if (ft.tags) for (let i = 0; i + 1 < ft.tags.length; i += 2) props[keys[ft.tags[i]]] = values[ft.tags[i + 1]];
  return { id: ft.id, type: ft.type, props, geomRaw: ft.geom || [] };
}
function readLayer(p) {
  const end = p.varint() + p.pos; const L = { name: '', extent: 4096, version: 1, keys: [], values: [], featuresRaw: [] };
  while (p.pos < end) {
    const tag = p.varint(); const f = tag >> 3, w = tag & 7;
    if (f === 1) L.name = p.string();
    else if (f === 2) { const n = p.varint(); L.featuresRaw.push(p.buf.subarray(p.pos, p.pos + n)); p.pos += n; }
    else if (f === 3) L.keys.push(p.string());
    else if (f === 4) L.values.push(readValue(p));
    else if (f === 5) L.extent = p.varint();
    else if (f === 15) L.version = p.varint();
    else p.skip(w);
  }
  return L;
}

/** Decode geometry command stream into rings/lines/points: array of arrays of [x,y] in tile units. */
export function decodeGeometry(cmds) {
  const parts = []; let cur = null; let x = 0, y = 0; let i = 0;
  while (i < cmds.length) {
    const ci = cmds[i++]; const id = ci & 7; const count = ci >> 3;
    if (id === 1) { // MoveTo
      for (let k = 0; k < count; k++) { x += zig(cmds[i++]); y += zig(cmds[i++]); cur = [[x, y]]; parts.push(cur); }
    } else if (id === 2) { // LineTo
      for (let k = 0; k < count; k++) { x += zig(cmds[i++]); y += zig(cmds[i++]); if (cur) cur.push([x, y]); }
    } else if (id === 7) { // ClosePath
      if (cur && cur.length) cur.push([cur[0][0], cur[0][1]]);
    } else break;
  }
  return parts;
}
function zig(n) { return (n >>> 1) ^ -(n & 1); }

export function ringArea(r) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] * r[i][1] - r[i][0] * r[j][1]); return a / 2; }

/** Group polygon rings: [[outer, hole, hole], [outer], ...]. Exterior = positive surveyor area in tile coords (MVT 2.1 §4.3.4.4). */
export function classifyRings(rings) {
  const polys = []; let cur = null; let extSign = 0;
  for (const r of rings) {
    if (r.length < 4) continue;
    const a = ringArea(r); if (a === 0) continue;
    const s = Math.sign(a);
    if (!extSign) extSign = s > 0 ? 1 : s; // spec-compliant tiles start with an exterior ring
    if (s === extSign || !cur) { cur = [r]; polys.push(cur); } else cur.push(r);
  }
  return polys;
}

/**
 * Decode a whole tile. Returns { layers: { name: { extent, features: [{id,type,props,geometry}] } }, bytes }.
 * options.layers: optional Set of layer names to decode (others skipped cheaply).
 */
export function decodeMvt(u8, options = {}) {
  const p = new Pbf(u8); const out = { layers: {}, bytes: u8.length };
  while (p.pos < p.len) {
    const tag = p.varint(); const f = tag >> 3, w = tag & 7;
    if (f === 3) {
      const L = readLayer(p);
      if (options.layers && !options.layers.has(L.name)) continue;
      const feats = [];
      for (const raw of L.featuresRaw) {
        const fp = new Pbf(raw); fp.pos = 0; // wrap: features are length-prefixed inside readLayer — re-prefix by fake reader
        const ft = readFeatureRaw(fp, raw.length, L.keys, L.values);
        ft.geometry = decodeGeometry(ft.geomRaw); delete ft.geomRaw;
        feats.push(ft);
      }
      out.layers[L.name] = { extent: L.extent, version: L.version, features: feats };
    } else p.skip(w);
  }
  return out;
}
function readFeatureRaw(p, len, keys, values) {
  const ft = { id: 0, type: 0, tags: null, geom: null };
  while (p.pos < len) {
    const tag = p.varint(); const f = tag >> 3, w = tag & 7;
    if (f === 1) ft.id = p.varint(); else if (f === 2) ft.tags = readPacked(p); else if (f === 3) ft.type = p.varint(); else if (f === 4) ft.geom = readPacked(p); else p.skip(w);
  }
  const props = {};
  if (ft.tags) for (let i = 0; i + 1 < ft.tags.length; i += 2) props[keys[ft.tags[i]]] = values[ft.tags[i + 1]];
  return { id: ft.id, type: ft.type, props, geomRaw: ft.geom || [] };
}

/** Gunzip helper (browser/worker DecompressionStream or Node zlib). Detects gzip magic 1f 8b; returns input unchanged otherwise. */
export async function maybeGunzip(u8) {
  if (!(u8.length > 2 && u8[0] === 0x1f && u8[1] === 0x8b)) return u8;
  if (typeof DecompressionStream !== 'undefined') {
    const ds = new DecompressionStream('gzip');
    const ab = await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();
    return new Uint8Array(ab);
  }
  const zlib = await import('node:zlib');
  return new Uint8Array(zlib.gunzipSync(u8));
}

export { readFeature as _readFeatureForTests };
export default { decodeMvt, decodeGeometry, classifyRings, ringArea, maybeGunzip };
