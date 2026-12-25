// /v77-hypercity/v81_earth/pmtiles.mjs
// PROVADIA v81 — first-party minimal PMTiles v3 reader over HTTP byte-range requests.
// Written from the public PMTiles v3 specification (https://github.com/protomaps/PMTiles/blob/main/spec/v3/spec.md).
// Used for the Overture Maps Foundation buildings archive (keyless, CORS-enabled public S3, $0) — no third-party code.
// A PROVADIA Production.
import { maybeGunzip } from './mvt.mjs';

function readUint64(dv, off) { return dv.getUint32(off, true) + dv.getUint32(off + 4, true) * 4294967296; }

export function zxyToTileId(z, x, y) {
  if (z > 26) throw new Error('pmtiles: zoom too large');
  let acc = 0; for (let a = 0; a < z; a++) acc += Math.pow(4, a);
  const n = Math.pow(2, z); let d = 0; const xy = [x, y];
  for (let s = n / 2; s >= 1; s /= 2) {
    const rx = (xy[0] & s) > 0 ? 1 : 0; const ry = (xy[1] & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    if (ry === 0) { if (rx === 1) { xy[0] = s - 1 - xy[0]; xy[1] = s - 1 - xy[1]; } const t = xy[0]; xy[0] = xy[1]; xy[1] = t; }
  }
  return acc + d;
}

function readVarint(u8, st) {
  let val = 0, shift = 0, b;
  do { b = u8[st.pos++]; val += (b & 0x7f) * Math.pow(2, shift); shift += 7; } while (b & 0x80);
  return val;
}
export function parseDirectory(u8) {
  const st = { pos: 0 }; const n = readVarint(u8, st); const entries = new Array(n);
  let last = 0;
  for (let i = 0; i < n; i++) { last += readVarint(u8, st); entries[i] = { tileId: last, offset: 0, length: 0, runLength: 1 }; }
  for (let i = 0; i < n; i++) entries[i].runLength = readVarint(u8, st);
  for (let i = 0; i < n; i++) entries[i].length = readVarint(u8, st);
  for (let i = 0; i < n; i++) { const v = readVarint(u8, st); entries[i].offset = (v === 0 && i > 0) ? entries[i - 1].offset + entries[i - 1].length : v - 1; }
  return entries;
}
function findEntry(entries, tileId) {
  let lo = 0, hi = entries.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; const c = tileId - entries[mid].tileId;
    if (c > 0) lo = mid + 1; else if (c < 0) hi = mid - 1; else return entries[mid];
  }
  if (hi >= 0) { const e = entries[hi]; if (e.runLength === 0) return e; if (tileId - e.tileId < e.runLength) return e; }
  return null;
}

export class PMTilesArchive {
  constructor(url, { fetchFn = (u, o) => fetch(u, o) } = {}) { this.url = url; this.fetchFn = fetchFn; this.header = null; this.root = null; this.leafCache = new Map(); this.bytesFetched = 0; this.requests = 0; }
  async range(off, len) {
    this.requests++;
    const r = await this.fetchFn(this.url, { headers: { Range: `bytes=${off}-${off + len - 1}` } });
    if (!(r.status === 206 || r.status === 200)) throw new Error('pmtiles range HTTP ' + r.status);
    const ab = await r.arrayBuffer(); this.bytesFetched += ab.byteLength;
    if (r.status === 200 && ab.byteLength > len) return new Uint8Array(ab, off, len);
    return new Uint8Array(ab);
  }
  async init() {
    if (this.header) return this.header;
    const u8 = await this.range(0, 16384);
    const magic = String.fromCharCode(...u8.subarray(0, 7));
    if (magic !== 'PMTiles' || u8[7] !== 3) throw new Error('pmtiles: not a v3 archive');
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const h = {
      rootOffset: readUint64(dv, 8), rootLength: readUint64(dv, 16), metadataOffset: readUint64(dv, 24), metadataLength: readUint64(dv, 32),
      leafOffset: readUint64(dv, 40), leafLength: readUint64(dv, 48), tileDataOffset: readUint64(dv, 56), tileDataLength: readUint64(dv, 64),
      numAddressedTiles: readUint64(dv, 72), numTileEntries: readUint64(dv, 80), numTileContents: readUint64(dv, 88),
      clustered: u8[96] === 1, internalCompression: u8[97], tileCompression: u8[98], tileType: u8[99], minZoom: u8[100], maxZoom: u8[101],
      minLon: dv.getInt32(102, true) / 1e7, minLat: dv.getInt32(106, true) / 1e7, maxLon: dv.getInt32(110, true) / 1e7, maxLat: dv.getInt32(114, true) / 1e7,
      centerZoom: u8[118], centerLon: dv.getInt32(119, true) / 1e7, centerLat: dv.getInt32(123, true) / 1e7
    };
    let rootBytes = (h.rootOffset + h.rootLength <= u8.length) ? u8.subarray(h.rootOffset, h.rootOffset + h.rootLength) : await this.range(h.rootOffset, h.rootLength);
    if (h.internalCompression === 2) rootBytes = await maybeGunzip(rootBytes);
    this.root = parseDirectory(rootBytes); this.header = h;
    return h;
  }
  async getTile(z, x, y) {
    await this.init();
    const h = this.header; const id = zxyToTileId(z, x, y);
    let dir = this.root;
    for (let depth = 0; depth < 4; depth++) {
      const e = findEntry(dir, id); if (!e) return null;
      if (e.runLength > 0) {
        let data = await this.range(h.tileDataOffset + e.offset, e.length);
        if (h.tileCompression === 2) data = await maybeGunzip(data);
        return data;
      }
      const key = e.offset + ':' + e.length;
      let leaf = this.leafCache.get(key);
      if (!leaf) {
        let lb = await this.range(h.leafOffset + e.offset, e.length);
        if (h.internalCompression === 2) lb = await maybeGunzip(lb);
        leaf = parseDirectory(lb); this.leafCache.set(key, leaf);
        if (this.leafCache.size > 64) this.leafCache.delete(this.leafCache.keys().next().value);
      }
      dir = leaf;
    }
    return null;
  }
  async metadata() {
    await this.init(); const h = this.header;
    let m = await this.range(h.metadataOffset, h.metadataLength);
    if (h.internalCompression === 2) m = await maybeGunzip(m);
    return JSON.parse(new TextDecoder().decode(m));
  }
}
export default PMTilesArchive;
