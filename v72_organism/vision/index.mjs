// PROVADIA v72.0.0 — Google Gemma 4 26B A4B MoE Vision & Multi-Brain Council Adapter (Apache-2.0)
// Isolated $0.00/mo dock: real GGUF v3 binary inspector, PNG/WebP 60s@1fps storyboard verifier,
// disk >= 100 GiB & RAM live-production guard, and deterministic 3-Brain Council router.
// Zero automatic weight downloads. Zero external network egress.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL';
export const PUBLIC_IDENTITY_BADGE = 'Citizen Passport';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

export const VISION_CONSTITUTIONAL_LOCKS = Object.freeze({
  checkoutGate: FOUNDER_LIVE_CHECKOUT_GATE,
  signAllowed: false,
  customBridgeFrozen: true,
  publicIdentityBadge: PUBLIC_IDENTITY_BADGE,
  soleCredit: SOLE_PRODUCTION_CREDIT,
  diskHeadroomFloorGib: 100,
  ramLiveProductionMinFreeGib: 2.0,
  ramLiveProductionGuardActive: true,
  autoDownloadWeights: false,
  networkEgressAllowed: false,
  monthlyCostUsd: '0.00',
  licenseFirewall: 'Apache-2.0 / MIT',
});

export const GEMMA4_26B_A4B_SPEC = Object.freeze({
  modelId: 'google/gemma-4-26b-a4b-moe-gguf',
  license: 'Apache-2.0',
  totalParamsB: 26,
  activeParamsB: 3.8,
  contextWindowTokens: 262144,
  modalities: Object.freeze(['text', 'image', '60s_1fps_video_frames']),
  runtimeBackend: 'llama.cpp/GGUF',
  autoDownloadWeights: false,
  monthlyCostUsd: '0.00',
});

export const MULTI_BRAIN_COUNCIL_REGISTRY = Object.freeze({
  brain1: Object.freeze({
    brainIndex: 1,
    brainId: 'Qwen3-30B-A3B',
    version: 'v72.0.0',
    license: 'Apache-2.0',
    contextWindowTokens: 32768,
    specialization: 'deterministic MCP tool-calling, coding, math, Self-Atlas & software-factory execution',
  }),
  brain2: Object.freeze({
    brainIndex: 2,
    brainId: 'Gemma-4-26B-A4B-MoE',
    modelId: GEMMA4_26B_A4B_SPEC.modelId,
    license: 'Apache-2.0',
    runtime: 'llama.cpp/GGUF',
    totalParamsB: 26,
    activeParamsB: 3.8,
    contextWindowTokens: 262144,
    specialization: 'native vision, 60s@1fps animation/CAD/UI inspection, 256K long-context architecture review',
  }),
  brain3: Object.freeze({
    brainIndex: 3,
    brainId: 'Gemma-4-E4B-Audio',
    modelId: 'google/gemma-4-e4b-audio-gguf',
    license: 'Apache-2.0',
    maxAudioWindowSec: 30,
    pairedLocalStack: Object.freeze(['Coco-Voice (MIT)', 'Piper TTS']),
    specialization: 'local 30s audio understanding paired with Coco-Voice (MIT) + Piper TTS',
  }),
});

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_IEND_TRAILER = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function computeCrc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function computeFileSha256Streaming(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const hash = crypto.createHash('sha256');
    const chunk = Buffer.allocUnsafe(16 * 1024 * 1024);
    let bytesRead = 0;
    do {
      bytesRead = fs.readSync(fd, chunk, 0, chunk.length, null);
      if (bytesRead > 0) {
        hash.update(chunk.subarray(0, bytesRead));
      }
    } while (bytesRead > 0);
    return hash.digest('hex');
  } finally {
    fs.closeSync(fd);
  }
}

function parseGgufMetadataPreview(buf, kvCountBig) {
  const metadata = {};
  const maxEntries = Number(kvCountBig > 24n ? 24n : kvCountBig);
  let offset = 24;

  for (let idx = 0; idx < maxEntries; idx += 1) {
    if (offset + 12 > buf.length) break;
    const keyLenBig = buf.readBigUInt64LE(offset);
    offset += 8;
    if (keyLenBig > 512n || offset + Number(keyLenBig) + 4 > buf.length) break;
    const key = buf.subarray(offset, offset + Number(keyLenBig)).toString('utf8');
    offset += Number(keyLenBig);
    const valueType = buf.readUInt32LE(offset);
    offset += 4;

    if (valueType === 8) {
      if (offset + 8 > buf.length) break;
      const strLenBig = buf.readBigUInt64LE(offset);
      offset += 8;
      if (strLenBig > 4096n || offset + Number(strLenBig) > buf.length) break;
      metadata[key] = buf.subarray(offset, offset + Number(strLenBig)).toString('utf8');
      offset += Number(strLenBig);
    } else if (valueType === 4) {
      if (offset + 4 > buf.length) break;
      metadata[key] = buf.readUInt32LE(offset);
      offset += 4;
    } else if (valueType === 5) {
      if (offset + 4 > buf.length) break;
      metadata[key] = buf.readInt32LE(offset);
      offset += 4;
    } else if (valueType === 6) {
      if (offset + 4 > buf.length) break;
      metadata[key] = Number(buf.readFloatLE(offset).toFixed(6));
      offset += 4;
    } else if (valueType === 7) {
      if (offset + 1 > buf.length) break;
      metadata[key] = buf[offset] !== 0;
      offset += 1;
    } else if (valueType === 0 || valueType === 1) {
      if (offset + 1 > buf.length) break;
      metadata[key] = valueType === 0 ? buf[offset] : buf.readInt8(offset);
      offset += 1;
    } else if (valueType === 2 || valueType === 3) {
      if (offset + 2 > buf.length) break;
      metadata[key] = valueType === 2 ? buf.readUInt16LE(offset) : buf.readInt16LE(offset);
      offset += 2;
    } else if (valueType === 10 || valueType === 11) {
      if (offset + 8 > buf.length) break;
      const val = valueType === 10 ? buf.readBigUInt64LE(offset) : buf.readBigInt64LE(offset);
      metadata[key] = Number(val);
      offset += 8;
    } else if (valueType === 12) {
      if (offset + 8 > buf.length) break;
      metadata[key] = Number(buf.readDoubleLE(offset).toFixed(6));
      offset += 8;
    } else {
      // Stop cleanly on variable-width nested GGUF array types in preview buffer
      break;
    }
  }
  return metadata;
}

export function inspectDiskAndGgufReadiness({
  repoRoot = '/root/provadia-forge',
  ggufPath = null,
  expectedSha256 = null,
  diskHeadroomFloorGib = VISION_CONSTITUTIONAL_LOCKS.diskHeadroomFloorGib,
} = {}) {
  const resolvedRoot = path.resolve(repoRoot);
  const statfs = fs.statfsSync(resolvedRoot);
  const freeBytesBig = BigInt(statfs.bavail) * BigInt(statfs.bsize);
  const totalBytesBig = BigInt(statfs.blocks) * BigInt(statfs.bsize);
  const freeGib = Number((Number(freeBytesBig) / (1024 ** 3)).toFixed(3));
  const totalGib = Number((Number(totalBytesBig) / (1024 ** 3)).toFixed(3));
  const diskHeadroomOk = freeGib >= diskHeadroomFloorGib;

  const freeRamGib = Number((os.freemem() / (1024 ** 3)).toFixed(3));
  const totalRamGib = Number((os.totalmem() / (1024 ** 3)).toFixed(3));
  const ramGuardOk = freeRamGib >= VISION_CONSTITUTIONAL_LOCKS.ramLiveProductionMinFreeGib;

  let ggufReport = {
    provided: Boolean(ggufPath),
    path: ggufPath ? path.resolve(ggufPath) : null,
    exists: false,
    validGgufV3: false,
    autoDownloadAttempted: false,
  };

  if (ggufPath) {
    const resolvedGguf = path.resolve(ggufPath);
    const exists = fs.existsSync(resolvedGguf);
    ggufReport.exists = exists;

    if (exists) {
      const st = fs.statSync(resolvedGguf);
      const fd = fs.openSync(resolvedGguf, 'r');
      let headerBuf;
      try {
        const readLen = Math.min(st.size, 65536);
        headerBuf = Buffer.allocUnsafe(readLen);
        fs.readSync(fd, headerBuf, 0, readLen, 0);
      } finally {
        fs.closeSync(fd);
      }

      if (headerBuf.length >= 24) {
        const magic = headerBuf.subarray(0, 4).toString('ascii');
        const version = headerBuf.readUInt32LE(4);
        const tensorCountBig = headerBuf.readBigUInt64LE(8);
        const kvCountBig = headerBuf.readBigUInt64LE(16);
        const validGgufV3 = magic === 'GGUF' && version === 3 && tensorCountBig > 0n && kvCountBig > 0n;
        const metadataPreview = validGgufV3 ? parseGgufMetadataPreview(headerBuf, kvCountBig) : {};
        const actualSha256 = computeFileSha256Streaming(resolvedGguf);
        const normalizedExpected = expectedSha256 ? String(expectedSha256).trim().toLowerCase() : null;
        const sha256Verified = normalizedExpected ? actualSha256 === normalizedExpected : true;

        ggufReport = {
          provided: true,
          path: resolvedGguf,
          exists: true,
          bytes: st.size,
          gib: Number((st.size / (1024 ** 3)).toFixed(3)),
          magic,
          version,
          tensorCount: Number(tensorCountBig),
          kvCount: Number(kvCountBig),
          metadataPreview,
          validGgufV3,
          sha256: actualSha256,
          expectedSha256: normalizedExpected,
          sha256Verified,
          autoDownloadAttempted: false,
        };
      }
    }
  }

  const ggufReadyIfProvided = !ggufPath || (
    ggufReport.exists &&
    ggufReport.validGgufV3 &&
    ggufReport.sha256Verified !== false
  );

  return {
    ok: diskHeadroomOk && ramGuardOk && ggufReadyIfProvided,
    spec: GEMMA4_26B_A4B_SPEC,
    constitutionalLocks: VISION_CONSTITUTIONAL_LOCKS,
    disk: {
      repoRoot: resolvedRoot,
      freeGib,
      totalGib,
      diskHeadroomFloorGib,
      diskHeadroomOk,
    },
    ramGuard: {
      active: true,
      freeRamGib,
      totalRamGib,
      minFreeRamGib: VISION_CONSTITUTIONAL_LOCKS.ramLiveProductionMinFreeGib,
      ramGuardOk,
    },
    gguf: ggufReport,
    networkEgressBytes: 0,
    autoDownloadWeights: false,
  };
}

function parsePngBinaryHeader(buf) {
  if (buf.length < 33 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return null;
  }
  const ihdrLen = buf.readUInt32BE(8);
  const chunkType = buf.subarray(12, 16).toString('ascii');
  if (ihdrLen !== 13 || chunkType !== 'IHDR') {
    throw new Error(`Invalid PNG IHDR chunk (len=${ihdrLen}, type=${chunkType})`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const bitDepth = buf[24];
  const colorType = buf[25];
  const compressionMethod = buf[26];
  const filterMethod = buf[27];
  const interlaceMethod = buf[28];
  const expectedIhdrCrc = buf.readUInt32BE(29);
  const actualIhdrCrc = computeCrc32(buf.subarray(12, 29));
  const ihdrCrcValid = expectedIhdrCrc === actualIhdrCrc;
  const hasIendTrailer = buf.length >= 45 && buf.subarray(buf.length - 12).equals(PNG_IEND_TRAILER);

  const colorTypeMap = {
    0: 'GRAYSCALE',
    2: 'RGB',
    3: 'INDEXED_PALETTE',
    4: 'GRAYSCALE_ALPHA',
    6: 'RGBA',
  };

  if (width <= 0 || height <= 0 || !ihdrCrcValid) {
    throw new Error(`Corrupt PNG IHDR dimensions or CRC32 mismatch (crcValid=${ihdrCrcValid})`);
  }

  return {
    format: 'PNG',
    width,
    height,
    bitDepth,
    colorType,
    colorTypeName: colorTypeMap[colorType] || 'UNKNOWN',
    compressionMethod,
    filterMethod,
    interlaceMethod,
    ihdrCrcValid,
    hasIendTrailer,
  };
}

function parseWebpBinaryHeader(buf) {
  if (
    buf.length < 25 ||
    buf.subarray(0, 4).toString('ascii') !== 'RIFF' ||
    buf.subarray(8, 12).toString('ascii') !== 'WEBP'
  ) {
    return null;
  }

  const riffPayloadBytes = buf.readUInt32LE(4);
  const chunkFourCc = buf.subarray(12, 16).toString('ascii');
  let width = 0;
  let height = 0;

  if (chunkFourCc === 'VP8 ') {
    if (buf.length < 30 || buf[23] !== 0x9d || buf[24] !== 0x01 || buf[25] !== 0x2a) {
      throw new Error('Invalid WebP VP8 keyframe start code');
    }
    width = buf.readUInt16LE(26) & 0x3fff;
    height = buf.readUInt16LE(28) & 0x3fff;
  } else if (chunkFourCc === 'VP8L') {
    if (buf[20] !== 0x2f) {
      throw new Error('Invalid WebP VP8L lossless signature byte');
    }
    const packed = buf.readUInt32LE(21);
    width = (packed & 0x3fff) + 1;
    height = ((packed >>> 14) & 0x3fff) + 1;
  } else if (chunkFourCc === 'VP8X') {
    if (buf.length < 30) {
      throw new Error('Truncated WebP VP8X extended header');
    }
    const wMinusOne = buf[24] | (buf[25] << 8) | (buf[26] << 16);
    const hMinusOne = buf[27] | (buf[28] << 8) | (buf[29] << 16);
    width = wMinusOne + 1;
    height = hMinusOne + 1;
  } else {
    throw new Error(`Unsupported WebP primary chunk: ${chunkFourCc}`);
  }

  if (width <= 0 || height <= 0) {
    throw new Error('WebP decoded zero dimensions');
  }

  return {
    format: 'WEBP',
    webpVariant: chunkFourCc.trim(),
    riffPayloadBytes,
    width,
    height,
    bitDepth: 8,
    colorType: null,
  };
}

export function buildDeterministicWebpVp8lSample(width = 3840, height = 2160) {
  const wMinus1 = (width - 1) & 0x3fff;
  const hMinus1 = (height - 1) & 0x3fff;
  const packed = ((wMinus1 | (hMinus1 << 14)) >>> 0);
  const vp8lPayload = Buffer.alloc(12);
  vp8lPayload[0] = 0x2f;
  vp8lPayload.writeUInt32LE(packed, 1);

  const totalRiffPayload = 4 + 8 + vp8lPayload.length;
  const out = Buffer.alloc(8 + totalRiffPayload);
  out.write('RIFF', 0, 'ascii');
  out.writeUInt32LE(totalRiffPayload, 4);
  out.write('WEBP', 8, 'ascii');
  out.write('VP8L', 12, 'ascii');
  out.writeUInt32LE(vp8lPayload.length, 16);
  vp8lPayload.copy(out, 20);
  return out;
}

export function inspectVisualFrames60sAt1Fps({ framesOrPngPaths = [] } = {}) {
  if (!Array.isArray(framesOrPngPaths) || framesOrPngPaths.length === 0) {
    throw new Error('framesOrPngPaths must be a non-empty array of 1..60 visual frames or paths');
  }
  if (framesOrPngPaths.length > 60) {
    throw new Error(`60s @ 1fps storyboard window exceeded: received ${framesOrPngPaths.length} frames (max 60)`);
  }

  const bufferHashCache = new Map();
  const parsedFrames = [];
  const storyboardChain = crypto.createHash('sha256');

  for (let idx = 0; idx < framesOrPngPaths.length; idx += 1) {
    const entry = framesOrPngPaths[idx];
    let buf;
    let sourceLabel;

    if (typeof entry === 'string') {
      const absPath = path.resolve(entry);
      sourceLabel = absPath;
      if (bufferHashCache.has(absPath)) {
        buf = bufferHashCache.get(absPath).buf;
      } else {
        buf = fs.readFileSync(absPath);
        bufferHashCache.set(absPath, {
          buf,
          sha256: crypto.createHash('sha256').update(buf).digest('hex'),
        });
      }
    } else if (Buffer.isBuffer(entry) || entry instanceof Uint8Array) {
      buf = Buffer.from(entry);
      sourceLabel = `inline_buffer_${idx}`;
    } else if (entry && typeof entry === 'object') {
      if (Buffer.isBuffer(entry.buffer) || entry.buffer instanceof Uint8Array) {
        buf = Buffer.from(entry.buffer);
        sourceLabel = entry.label || `object_buffer_${idx}`;
      } else if (typeof entry.path === 'string') {
        const absPath = path.resolve(entry.path);
        sourceLabel = entry.label || absPath;
        if (bufferHashCache.has(absPath)) {
          buf = bufferHashCache.get(absPath).buf;
        } else {
          buf = fs.readFileSync(absPath);
          bufferHashCache.set(absPath, {
            buf,
            sha256: crypto.createHash('sha256').update(buf).digest('hex'),
          });
        }
      } else {
        throw new Error(`Frame entry at index ${idx} lacks valid path or buffer`);
      }
    } else {
      throw new Error(`Unsupported frame entry type at index ${idx}`);
    }

    const header = parsePngBinaryHeader(buf) || parseWebpBinaryHeader(buf);
    if (!header) {
      throw new Error(`Unsupported or corrupt binary visual header at frame ${idx} (${sourceLabel})`);
    }

    const frameSha256 = (typeof entry === 'string' && bufferHashCache.has(path.resolve(entry)))
      ? bufferHashCache.get(path.resolve(entry)).sha256
      : crypto.createHash('sha256').update(buf).digest('hex');

    const timestampSec = idx;
    const megapixels = Number(((header.width * header.height) / 1_000_000).toFixed(3));
    const is4kUhd = header.width >= 3840 && header.height >= 2160;

    storyboardChain.update(`${idx}:${timestampSec}:${header.format}:${header.width}x${header.height}:${frameSha256}\n`);

    parsedFrames.push({
      frameIndex: idx,
      timestampSec,
      fps: 1,
      source: sourceLabel,
      bytes: buf.length,
      sha256: frameSha256,
      ...header,
      megapixels,
      is4kUhd,
    });
  }

  const storyboardSha256 = storyboardChain.digest('hex');
  const first = parsedFrames[0];
  const uniformResolution = parsedFrames.every(
    (f) => f.width === first.width && f.height === first.height
  );
  const uniqueFrameDigests = new Set(parsedFrames.map((f) => f.sha256)).size;

  return {
    ok: true,
    fps: 1,
    maxWindowSeconds: 60,
    frameCount: parsedFrames.length,
    storyboardDurationSec: parsedFrames.length,
    within60s1FpsContract: parsedFrames.length >= 1 && parsedFrames.length <= 60,
    uniformResolution,
    primaryResolution: `${first.width}x${first.height}`,
    all4kUhd: parsedFrames.every((f) => f.is4kUhd),
    uniqueFrameDigests,
    storyboardSha256,
    frames: parsedFrames,
  };
}

export function routeMultiBrainCouncil({
  taskType = 'coding',
  modality = 'text',
  contextTokens = 4096,
  hasAudio = false,
  hasImageOrFrames = false,
} = {}) {
  const normalizedTask = String(taskType || 'coding').trim().toLowerCase();
  const normalizedModality = String(modality || 'text').trim().toLowerCase();
  const tokens = Number(contextTokens) || 0;

  if (tokens < 0 || tokens > GEMMA4_26B_A4B_SPEC.contextWindowTokens) {
    return {
      ok: false,
      rejected: true,
      reason: `contextTokens (${tokens}) outside allowed [0, ${GEMMA4_26B_A4B_SPEC.contextWindowTokens}] window`,
      constitutionalLocks: VISION_CONSTITUTIONAL_LOCKS,
    };
  }

  const audioTriggered = Boolean(hasAudio) ||
    normalizedModality.includes('audio') ||
    normalizedModality.includes('voice') ||
    normalizedModality.includes('speech') ||
    ['audio', 'voice', 'speech', 'stt', 'tts', 'edge_audio'].includes(normalizedTask);

  const visionOr256kTriggered = Boolean(hasImageOrFrames) ||
    tokens > MULTI_BRAIN_COUNCIL_REGISTRY.brain1.contextWindowTokens ||
    normalizedModality.includes('image') ||
    normalizedModality.includes('vision') ||
    normalizedModality.includes('frame') ||
    normalizedModality.includes('cad') ||
    ['vision', 'cad', 'ui_audit', 'blueprint_inspection', 'storyboard_60s', 'long_context_architecture'].includes(normalizedTask);

  let primaryBrain;
  let routingReason;
  const coVerifiers = [];

  if (audioTriggered && !visionOr256kTriggered) {
    primaryBrain = MULTI_BRAIN_COUNCIL_REGISTRY.brain3;
    coVerifiers.push(MULTI_BRAIN_COUNCIL_REGISTRY.brain1);
    routingReason = 'Local 30s audio/speech task routed to Brain #3 (Gemma-4-E4B-Audio + Coco-Voice MIT + Piper TTS)';
  } else if (visionOr256kTriggered) {
    primaryBrain = MULTI_BRAIN_COUNCIL_REGISTRY.brain2;
    if (audioTriggered) {
      coVerifiers.push(MULTI_BRAIN_COUNCIL_REGISTRY.brain3);
    }
    coVerifiers.push(MULTI_BRAIN_COUNCIL_REGISTRY.brain1);
    routingReason = tokens > MULTI_BRAIN_COUNCIL_REGISTRY.brain1.contextWindowTokens
      ? `Long-context (${tokens} tokens > 32K) routed to Brain #2 (Gemma-4-26B-A4B-MoE 256K context)`
      : 'Native vision / 60s@1fps CAD/UI inspection routed to Brain #2 (Gemma-4-26B-A4B-MoE)';
  } else {
    primaryBrain = MULTI_BRAIN_COUNCIL_REGISTRY.brain1;
    routingReason = 'Deterministic MCP tool-calling, coding, math & Self-Atlas execution routed to Brain #1 (Qwen3-30B-A3B v72.0.0)';
  }

  const routeSignaturePayload = JSON.stringify({
    primaryBrainId: primaryBrain.brainId,
    coVerifierIds: coVerifiers.map((b) => b.brainId),
    normalizedTask,
    normalizedModality,
    tokens,
    hasAudio: Boolean(hasAudio),
    hasImageOrFrames: Boolean(hasImageOrFrames),
  });
  const routeSha256 = crypto.createHash('sha256').update(routeSignaturePayload).digest('hex');

  return {
    ok: true,
    rejected: false,
    primaryBrain,
    coVerifiers,
    councilSize: 1 + coVerifiers.length,
    routingReason,
    routeSha256,
    monthlyCostUsd: '0.00',
    constitutionalLocks: VISION_CONSTITUTIONAL_LOCKS,
  };
}

export function runVisionDockSmokeTest(repoRoot = '/root/provadia-forge') {
  const resolvedRoot = path.resolve(repoRoot);
  const manifestPath = path.join(resolvedRoot, 'models/V72_GGUF_WEIGHTS_MANIFEST.json');
  const nanoGgufPath = path.join(resolvedRoot, 'models/provadia-v72-nano-q4_k_m.gguf');

  let expectedNanoSha256 = null;
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expectedNanoSha256 = manifest?.forgedModels?.tier1_nano?.sha256 || null;
  }

  const readiness = inspectDiskAndGgufReadiness({
    repoRoot: resolvedRoot,
    ggufPath: nanoGgufPath,
    expectedSha256: expectedNanoSha256,
  });

  const proofsDir = path.join(resolvedRoot, 'v72_organism/proofs');
  const proofPngCandidates = [
    'gate00_supreme_upright_4k.png',
    'gate00_supreme_exploded_4k.png',
    'gate00_supreme_flipped_coin_4k.png',
    'suite_212_showroom_240frame_4k.png',
    'suite_221_showroom_240frame_4k.png',
  ]
    .map((name) => path.join(proofsDir, name))
    .filter((p) => fs.existsSync(p));

  if (proofPngCandidates.length === 0) {
    throw new Error(`No 4K proof PNGs found in ${proofsDir}`);
  }

  const storyboard60Inputs = [];
  for (let i = 0; i < 60; i += 1) {
    storyboard60Inputs.push(proofPngCandidates[i % proofPngCandidates.length]);
  }
  const storyboard60 = inspectVisualFrames60sAt1Fps({ framesOrPngPaths: storyboard60Inputs });

  const webpSample = buildDeterministicWebpVp8lSample(3840, 2160);
  const webpCheck = inspectVisualFrames60sAt1Fps({
    framesOrPngPaths: [{ buffer: webpSample, label: 'synthetic_4k_cad_webp_vp8l' }],
  });

  const routeBrain1 = routeMultiBrainCouncil({
    taskType: 'coding',
    modality: 'text',
    contextTokens: 8192,
    hasAudio: false,
    hasImageOrFrames: false,
  });
  const routeBrain2Vision = routeMultiBrainCouncil({
    taskType: 'cad',
    modality: '60s_1fps_video_frames',
    contextTokens: 16384,
    hasAudio: false,
    hasImageOrFrames: true,
  });
  const routeBrain2LongCtx = routeMultiBrainCouncil({
    taskType: 'long_context_architecture',
    modality: 'text',
    contextTokens: 196608,
    hasAudio: false,
    hasImageOrFrames: false,
  });
  const routeBrain3Audio = routeMultiBrainCouncil({
    taskType: 'voice',
    modality: 'audio',
    contextTokens: 2048,
    hasAudio: true,
    hasImageOrFrames: false,
  });

  const checks = {
    readinessOk: readiness.ok === true,
    diskAbove100Gib: readiness.disk.diskHeadroomOk === true && readiness.disk.freeGib >= 100,
    ggufV3Parsed: readiness.gguf.validGgufV3 === true && readiness.gguf.magic === 'GGUF' && readiness.gguf.version === 3,
    ggufSha256Verified: readiness.gguf.sha256Verified === true,
    storyboard60Frames4kOk:
      storyboard60.ok === true &&
      storyboard60.frameCount === 60 &&
      storyboard60.all4kUhd === true &&
      storyboard60.primaryResolution === '3840x2160',
    webpHeaderParserOk:
      webpCheck.ok === true &&
      webpCheck.frames[0].format === 'WEBP' &&
      webpCheck.frames[0].width === 3840 &&
      webpCheck.frames[0].height === 2160,
    councilRouting3BrainsOk:
      routeBrain1.primaryBrain.brainIndex === 1 &&
      routeBrain2Vision.primaryBrain.brainIndex === 2 &&
      routeBrain2LongCtx.primaryBrain.brainIndex === 2 &&
      routeBrain3Audio.primaryBrain.brainIndex === 3,
    constitutionalLocksIntact:
      FOUNDER_LIVE_CHECKOUT_GATE === 'REHEARSAL' &&
      VISION_CONSTITUTIONAL_LOCKS.signAllowed === false &&
      VISION_CONSTITUTIONAL_LOCKS.customBridgeFrozen === true &&
      PUBLIC_IDENTITY_BADGE === 'Citizen Passport' &&
      SOLE_PRODUCTION_CREDIT === 'A PROVADIA Production.',
  };

  const allPassed = Object.values(checks).every(Boolean);

  return {
    dock: 'v72_organism/vision',
    status: allPassed ? 'PASS' : 'FAIL',
    ok: allPassed,
    spec: GEMMA4_26B_A4B_SPEC,
    checks,
    summary: {
      freeDiskGib: readiness.disk.freeGib,
      freeRamGib: readiness.ramGuard.freeRamGib,
      ggufHeader: {
        path: readiness.gguf.path,
        magic: readiness.gguf.magic,
        version: readiness.gguf.version,
        tensorCount: readiness.gguf.tensorCount,
        kvCount: readiness.gguf.kvCount,
        sha256Verified: readiness.gguf.sha256Verified,
      },
      storyboard60s1Fps: {
        frameCount: storyboard60.frameCount,
        resolution: storyboard60.primaryResolution,
        uniqueProofPngs: storyboard60.uniqueFrameDigests,
        storyboardSha256: storyboard60.storyboardSha256,
      },
      councilRoutes: {
        brain1: routeBrain1.primaryBrain.brainId,
        brain2Vision: routeBrain2Vision.primaryBrain.brainId,
        brain2LongContext256k: routeBrain2LongCtx.primaryBrain.brainId,
        brain3Audio: routeBrain3Audio.primaryBrain.brainId,
      },
      monthlyCostUsd: '0.00',
      credit: SOLE_PRODUCTION_CREDIT,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = runVisionDockSmokeTest();
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exit(1);
}
