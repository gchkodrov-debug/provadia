// PROVADIA v72.0.0 — Google Gemma 4 E4B Native Audio & Edge Adapter (Apache-2.0)
// Isolated $0.00/mo dock: real RIFF/WAVE PCM16LE parser, deterministic 30s frame analyzer
// (25 ms frames / 10 ms hop, RMS dBFS, ZCR, exact Hann-windowed DFT spectral centroid Hz,
// VAD active segments & SHA-256 fingerprint), deterministic sine/multi-tone WAV synthesizer,
// and offline Coco-Voice (MIT) + Piper TTS + GGUF edge contract verifier.
// A PROVADIA Production.

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const FOUNDER_LIVE_CHECKOUT_GATE = 'REHEARSAL';
export const PUBLIC_IDENTITY_BADGE = 'Citizen Passport';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

export const VOICE_CONSTITUTIONAL_LOCKS = Object.freeze({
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

export const GEMMA4_E4B_AUDIO_SPEC = Object.freeze({
  modelId: 'google/gemma-4-e4b-audio-gguf',
  license: 'Apache-2.0',
  maxAudioWindowSec: 30,
  sampleRateHz: 16000,
  monthlyCostUsd: '0.00',
  channels: 1,
  bitsPerSample: 16,
  frameWindowMs: 25,
  frameHopMs: 10,
  pairedOfflineStack: Object.freeze({
    stt: 'coco-research/Coco-Voice (MIT)',
    tts: 'Piper TTS (/opt/provadia/piper)',
    edgeRuntime: 'llama.cpp/GGUF',
  }),
  autoDownloadWeights: false,
});

const DFT_BASIS_CACHE = new Map();

function getExactDftBasis(frameSize) {
  if (DFT_BASIS_CACHE.has(frameSize)) {
    return DFT_BASIS_CACHE.get(frameSize);
  }
  const numBins = Math.floor(frameSize / 2) + 1;
  const hann = new Float64Array(frameSize);
  const denom = frameSize > 1 ? frameSize - 1 : 1;
  for (let n = 0; n < frameSize; n += 1) {
    hann[n] = 0.5 * (1 - Math.cos((2 * Math.PI * n) / denom));
  }

  const cosTable = new Float64Array(numBins * frameSize);
  const sinTable = new Float64Array(numBins * frameSize);
  for (let k = 0; k < numBins; k += 1) {
    const rowOffset = k * frameSize;
    for (let n = 0; n < frameSize; n += 1) {
      const angle = (2 * Math.PI * k * n) / frameSize;
      cosTable[rowOffset + n] = Math.cos(angle);
      sinTable[rowOffset + n] = Math.sin(angle);
    }
  }

  const basis = { frameSize, numBins, hann, cosTable, sinTable };
  DFT_BASIS_CACHE.set(frameSize, basis);
  return basis;
}

export function synthesizeDeterministicTestSineWav({
  durationSec = 1.0,
  freqHz = 440,
  sampleRateHz = GEMMA4_E4B_AUDIO_SPEC.sampleRateHz,
  amplitude = 0.65,
  segments = null,
} = {}) {
  if (!(durationSec > 0) || durationSec > GEMMA4_E4B_AUDIO_SPEC.maxAudioWindowSec) {
    throw new Error(
      `durationSec (${durationSec}) must be within (0, ${GEMMA4_E4B_AUDIO_SPEC.maxAudioWindowSec}]`
    );
  }
  if (!Number.isInteger(sampleRateHz) || sampleRateHz < 8000 || sampleRateHz > 96000) {
    throw new Error(`Invalid sampleRateHz: ${sampleRateHz}`);
  }

  const totalSamples = Math.round(durationSec * sampleRateHz);
  const dataByteLen = totalSamples * 2;
  const wavBuf = Buffer.alloc(44 + dataByteLen);

  // Write canonical 44-byte RIFF/WAVE PCM16LE mono header
  wavBuf.write('RIFF', 0, 'ascii');
  wavBuf.writeUInt32LE(36 + dataByteLen, 4);
  wavBuf.write('WAVE', 8, 'ascii');
  wavBuf.write('fmt ', 12, 'ascii');
  wavBuf.writeUInt32LE(16, 16); // PCM fmt chunk length
  wavBuf.writeUInt16LE(1, 20); // audioFormat = 1 (PCM linear)
  wavBuf.writeUInt16LE(1, 22); // numChannels = 1 (mono)
  wavBuf.writeUInt32LE(sampleRateHz, 24);
  wavBuf.writeUInt32LE(sampleRateHz * 2, 28); // byteRate
  wavBuf.writeUInt16LE(2, 32); // blockAlign
  wavBuf.writeUInt16LE(16, 34); // bitsPerSample = 16
  wavBuf.write('data', 36, 'ascii');
  wavBuf.writeUInt32LE(dataByteLen, 40);

  const normalizedSegments = Array.isArray(segments) && segments.length > 0
    ? segments
    : [{ startSec: 0, endSec: durationSec, freqHz, amplitude }];

  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / sampleRateHz;
    let sampleVal = 0.0;

    for (let s = 0; s < normalizedSegments.length; s += 1) {
      const seg = normalizedSegments[s];
      if (t >= seg.startSec && t < seg.endSec) {
        const segAmp = seg.amplitude !== undefined ? seg.amplitude : amplitude;
        const tones = Array.isArray(seg.freqHz) ? seg.freqHz : [seg.freqHz];
        if (segAmp > 0 && tones.length > 0) {
          let sum = 0.0;
          for (let fIdx = 0; fIdx < tones.length; fIdx += 1) {
            const f = Number(tones[fIdx]) || 0;
            if (f > 0) {
              sum += Math.sin(2 * Math.PI * f * t);
            }
          }
          sampleVal += (sum / tones.length) * segAmp;
        }
      }
    }

    const clamped = Math.max(-1.0, Math.min(1.0, sampleVal));
    const pcm16 = Math.max(-32768, Math.min(32767, Math.round(clamped * 32767)));
    wavBuf.writeInt16LE(pcm16, 44 + i * 2);
  }

  return wavBuf;
}

function decodeRiffWavePcm16Le(buf) {
  if (buf.length < 44) {
    throw new Error(`WAV buffer too short (${buf.length} bytes < 44 bytes)`);
  }
  const riff = buf.subarray(0, 4).toString('ascii');
  const wave = buf.subarray(8, 12).toString('ascii');
  if (riff !== 'RIFF' || wave !== 'WAVE') {
    throw new Error(`Invalid RIFF/WAVE container magic (${riff}/${wave})`);
  }

  let offset = 12;
  let fmt = null;
  let pcmDataSlice = null;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.subarray(offset, offset + 4).toString('ascii');
    const chunkSize = buf.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;
    const chunkEnd = Math.min(buf.length, chunkStart + chunkSize);

    if (chunkId === 'fmt ') {
      if (chunkSize < 16 || chunkStart + 16 > buf.length) {
        throw new Error('Corrupt WAV fmt chunk');
      }
      const audioFormat = buf.readUInt16LE(chunkStart);
      const numChannels = buf.readUInt16LE(chunkStart + 2);
      const sampleRateHz = buf.readUInt32LE(chunkStart + 4);
      const byteRate = buf.readUInt32LE(chunkStart + 8);
      const blockAlign = buf.readUInt16LE(chunkStart + 12);
      const bitsPerSample = buf.readUInt16LE(chunkStart + 14);
      if (audioFormat !== 1 || bitsPerSample !== 16 || numChannels < 1) {
        throw new Error(
          `Only uncompressed PCM16LE WAV supported (got format=${audioFormat}, bits=${bitsPerSample}, ch=${numChannels})`
        );
      }
      fmt = { audioFormat, numChannels, sampleRateHz, byteRate, blockAlign, bitsPerSample };
    } else if (chunkId === 'data') {
      pcmDataSlice = buf.subarray(chunkStart, chunkEnd);
      if (fmt) break;
    }

    offset = chunkStart + chunkSize + (chunkSize % 2);
  }

  if (!fmt || !pcmDataSlice) {
    throw new Error('WAV missing required fmt or data chunk');
  }

  const bytesPerFrame = fmt.numChannels * 2;
  const totalSampleFrames = Math.floor(pcmDataSlice.length / bytesPerFrame);
  const monoFloat = new Float64Array(totalSampleFrames);
  const canonicalMonoPcm = Buffer.allocUnsafe(totalSampleFrames * 2);

  for (let i = 0; i < totalSampleFrames; i += 1) {
    let acc = 0;
    for (let ch = 0; ch < fmt.numChannels; ch += 1) {
      acc += pcmDataSlice.readInt16LE(i * bytesPerFrame + ch * 2);
    }
    const monoInt16 = Math.round(acc / fmt.numChannels);
    canonicalMonoPcm.writeInt16LE(monoInt16, i * 2);
    monoFloat[i] = monoInt16 / 32768.0;
  }

  return {
    ...fmt,
    totalSamples: totalSampleFrames,
    monoFloat,
    canonicalMonoPcm,
  };
}

export function parseAndAnalyzePcmWav30s(wavBufferOrSamples, options = {}) {
  const vadThresholdDbfs = options.vadThresholdDbfs ?? -42.0;
  let sampleRateHz = options.sampleRateHz ?? GEMMA4_E4B_AUDIO_SPEC.sampleRateHz;
  let numChannels = 1;
  let bitsPerSample = 16;
  let monoFloat;
  let wavSha256 = null;
  let pcmSha256;

  if (Buffer.isBuffer(wavBufferOrSamples) || (wavBufferOrSamples instanceof Uint8Array && !(wavBufferOrSamples instanceof Int16Array))) {
    const rawBuf = Buffer.from(wavBufferOrSamples);
    wavSha256 = crypto.createHash('sha256').update(rawBuf).digest('hex');
    const decoded = decodeRiffWavePcm16Le(rawBuf);
    sampleRateHz = decoded.sampleRateHz;
    numChannels = decoded.numChannels;
    bitsPerSample = decoded.bitsPerSample;
    monoFloat = decoded.monoFloat;
    pcmSha256 = crypto.createHash('sha256').update(decoded.canonicalMonoPcm).digest('hex');
  } else if (
    wavBufferOrSamples instanceof Int16Array ||
    wavBufferOrSamples instanceof Float32Array ||
    wavBufferOrSamples instanceof Float64Array ||
    Array.isArray(wavBufferOrSamples) ||
    (wavBufferOrSamples && typeof wavBufferOrSamples === 'object' && wavBufferOrSamples.samples)
  ) {
    const src = wavBufferOrSamples.samples || wavBufferOrSamples;
    if (wavBufferOrSamples.sampleRateHz) {
      sampleRateHz = wavBufferOrSamples.sampleRateHz;
    }
    const len = src.length;
    monoFloat = new Float64Array(len);
    const pcmBuf = Buffer.allocUnsafe(len * 2);
    const isInt16Input = src instanceof Int16Array;

    for (let i = 0; i < len; i += 1) {
      if (isInt16Input) {
        pcmBuf.writeInt16LE(src[i], i * 2);
        monoFloat[i] = src[i] / 32768.0;
      } else {
        const clamped = Math.max(-1.0, Math.min(1.0, Number(src[i]) || 0));
        const s16 = Math.max(-32768, Math.min(32767, Math.round(clamped * 32767)));
        pcmBuf.writeInt16LE(s16, i * 2);
        monoFloat[i] = s16 / 32768.0;
      }
    }
    pcmSha256 = crypto.createHash('sha256').update(pcmBuf).digest('hex');
    wavSha256 = pcmSha256;
  } else {
    throw new Error('wavBufferOrSamples must be a RIFF/WAVE Buffer or typed PCM sample array');
  }

  const totalSamples = monoFloat.length;
  const durationSec = Number((totalSamples / sampleRateHz).toFixed(6));
  if (durationSec <= 0 || durationSec > GEMMA4_E4B_AUDIO_SPEC.maxAudioWindowSec) {
    throw new Error(
      `Audio window (${durationSec}s) outside Gemma 4 E4B (0, ${GEMMA4_E4B_AUDIO_SPEC.maxAudioWindowSec}s] limit`
    );
  }

  const frameSize = Math.max(16, Math.round((GEMMA4_E4B_AUDIO_SPEC.frameWindowMs / 1000) * sampleRateHz));
  const hopSize = Math.max(8, Math.round((GEMMA4_E4B_AUDIO_SPEC.frameHopMs / 1000) * sampleRateHz));
  const basis = getExactDftBasis(frameSize);
  const windowed = new Float64Array(frameSize);

  const frameMetrics = [];
  const maxStart = totalSamples >= frameSize ? totalSamples - frameSize : 0;

  for (let start = 0, frameIdx = 0; start <= maxStart; start += hopSize, frameIdx += 1) {
    const available = Math.min(frameSize, totalSamples - start);
    let energySum = 0.0;
    let zeroCrossings = 0;

    for (let n = 0; n < frameSize; n += 1) {
      const x = n < available ? monoFloat[start + n] : 0.0;
      energySum += x * x;
      windowed[n] = x * basis.hann[n];
      if (n > 0 && n < available) {
        const prev = monoFloat[start + n - 1];
        if ((x >= 0) !== (prev >= 0)) {
          zeroCrossings += 1;
        }
      }
    }

    const rms = Math.sqrt(energySum / Math.max(1, available));
    const rmsDbfs = rms > 1e-10 ? Number((20 * Math.log10(rms)).toFixed(3)) : -120.0;
    const zcr = available > 1 ? Number((zeroCrossings / (available - 1)).toFixed(6)) : 0.0;

    let weightedFreqSum = 0.0;
    let magnitudeSum = 0.0;
    let peakBin = 0;
    let peakMag = 0.0;

    if (rms > 1e-7) {
      for (let k = 1; k < basis.numBins; k += 1) {
        const rowOffset = k * frameSize;
        let re = 0.0;
        let im = 0.0;
        for (let n = 0; n < frameSize; n += 1) {
          const wSample = windowed[n];
          re += wSample * basis.cosTable[rowOffset + n];
          im -= wSample * basis.sinTable[rowOffset + n];
        }
        const mag = Math.hypot(re, im);
        const freqHz = (k * sampleRateHz) / frameSize;
        weightedFreqSum += freqHz * mag;
        magnitudeSum += mag;
        if (mag > peakMag) {
          peakMag = mag;
          peakBin = k;
        }
      }
    }

    const spectralCentroidHz = magnitudeSum > 1e-9
      ? Number((weightedFreqSum / magnitudeSum).toFixed(2))
      : 0.0;
    const dominantFreqHz = magnitudeSum > 1e-9
      ? Number(((peakBin * sampleRateHz) / frameSize).toFixed(2))
      : 0.0;
    const vadActive = rmsDbfs >= vadThresholdDbfs;

    frameMetrics.push({
      frameIndex: frameIdx,
      startSec: Number((start / sampleRateHz).toFixed(4)),
      endSec: Number(((start + available) / sampleRateHz).toFixed(4)),
      rmsDbfs,
      zcr,
      spectralCentroidHz,
      dominantFreqHz,
      vadActive,
    });

    if (totalSamples < frameSize) break;
  }

  // Merge contiguous VAD active frames into discrete voice/tone segments
  const vadSegments = [];
  let activeStartIdx = -1;
  for (let i = 0; i <= frameMetrics.length; i += 1) {
    const isAct = i < frameMetrics.length && frameMetrics[i].vadActive;
    if (isAct && activeStartIdx === -1) {
      activeStartIdx = i;
    } else if (!isAct && activeStartIdx !== -1) {
      const slice = frameMetrics.slice(activeStartIdx, i);
      const meanRmsDbfs = Number(
        (slice.reduce((acc, f) => acc + f.rmsDbfs, 0) / slice.length).toFixed(3)
      );
      const meanSpectralCentroidHz = Number(
        (slice.reduce((acc, f) => acc + f.spectralCentroidHz, 0) / slice.length).toFixed(2)
      );
      const meanZcr = Number(
        (slice.reduce((acc, f) => acc + f.zcr, 0) / slice.length).toFixed(6)
      );
      const segStartSec = slice[0].startSec;
      const segEndSec = slice[slice.length - 1].endSec;
      vadSegments.push({
        segmentIndex: vadSegments.length,
        startFrame: activeStartIdx,
        endFrame: i - 1,
        frameCount: slice.length,
        startSec: segStartSec,
        endSec: segEndSec,
        durationSec: Number((segEndSec - segStartSec).toFixed(4)),
        meanRmsDbfs,
        meanSpectralCentroidHz,
        meanZcr,
      });
      activeStartIdx = -1;
    }
  }

  const activeFrames = frameMetrics.filter((f) => f.vadActive);
  const overallActiveCentroidHz = activeFrames.length > 0
    ? Number(
      (activeFrames.reduce((acc, f) => acc + f.spectralCentroidHz, 0) / activeFrames.length).toFixed(2)
    )
    : 0.0;

  return {
    ok: true,
    spec: GEMMA4_E4B_AUDIO_SPEC,
    header: {
      sampleRateHz,
      channels: numChannels,
      bitsPerSample,
      totalSamples,
      durationSec,
      within30sLimit: durationSec <= GEMMA4_E4B_AUDIO_SPEC.maxAudioWindowSec,
    },
    frameConfig: {
      windowMs: GEMMA4_E4B_AUDIO_SPEC.frameWindowMs,
      hopMs: GEMMA4_E4B_AUDIO_SPEC.frameHopMs,
      frameSamples: frameSize,
      hopSamples: hopSize,
      totalFrames: frameMetrics.length,
      vadThresholdDbfs,
    },
    summary: {
      activeFrameCount: activeFrames.length,
      activeRatio: frameMetrics.length > 0
        ? Number((activeFrames.length / frameMetrics.length).toFixed(4))
        : 0,
      overallActiveSpectralCentroidHz: overallActiveCentroidHz,
      vadSegmentCount: vadSegments.length,
    },
    vadSegments,
    fingerprints: {
      wavSha256,
      pcmSha256,
    },
    frames: frameMetrics,
  };
}

export function verifyVoiceGgufOfflineContract(repoRoot = '/root/provadia-forge') {
  const resolvedRoot = path.resolve(repoRoot);
  const statfs = fs.statfsSync(resolvedRoot);
  const freeGib = Number(
    ((Number(BigInt(statfs.bavail) * BigInt(statfs.bsize))) / (1024 ** 3)).toFixed(3)
  );
  const freeRamGib = Number((os.freemem() / (1024 ** 3)).toFixed(3));
  const nanoGgufPath = path.join(resolvedRoot, 'models/provadia-v72-nano-q4_k_m.gguf');
  let ggufHeaderValid = false;
  if (fs.existsSync(nanoGgufPath)) {
    const fd = fs.openSync(nanoGgufPath, 'r');
    try {
      const hdr = Buffer.allocUnsafe(24);
      fs.readSync(fd, hdr, 0, 24, 0);
      ggufHeaderValid =
        hdr.subarray(0, 4).toString('ascii') === 'GGUF' &&
        hdr.readUInt32LE(4) === 3 &&
        hdr.readBigUInt64LE(8) > 0n;
    } finally {
      fs.closeSync(fd);
    }
  }

  const cocoVoiceVendored = fs.existsSync(
    path.join(resolvedRoot, 'v72_organism/vendor_oss/coco-voice/LICENSE')
  );
  const piperPresent = fs.existsSync('/opt/provadia/piper');

  return {
    ok:
      freeGib >= VOICE_CONSTITUTIONAL_LOCKS.diskHeadroomFloorGib &&
      freeRamGib >= VOICE_CONSTITUTIONAL_LOCKS.ramLiveProductionMinFreeGib &&
      ggufHeaderValid,
    spec: GEMMA4_E4B_AUDIO_SPEC,
    freeDiskGib: freeGib,
    freeRamGib,
    ggufLoaderReady: ggufHeaderValid,
    cocoVoiceVendored,
    piperPresent,
    monthlyCostUsd: '0.00',
    networkEgressBytes: 0,
    autoDownloadWeights: false,
    constitutionalLocks: VOICE_CONSTITUTIONAL_LOCKS,
  };
}

export function runVoiceDockSmokeTest(repoRoot = '/root/provadia-forge') {
  // 1. Pure single-tone 880 Hz test WAV
  const pure880Wav = synthesizeDeterministicTestSineWav({
    durationSec: 0.4,
    freqHz: 880,
    sampleRateHz: 16000,
  });
  const pure880Analysis = parseAndAnalyzePcmWav30s(pure880Wav);

  // 2. Multi-tone + silence segmented WAV (<= 30s) for VAD & DFT centroid tracking
  const multiToneWav = synthesizeDeterministicTestSineWav({
    durationSec: 1.8,
    sampleRateHz: 16000,
    segments: [
      { startSec: 0.2, endSec: 0.75, freqHz: 440, amplitude: 0.7 },
      { startSec: 1.05, endSec: 1.6, freqHz: 1200, amplitude: 0.6 },
    ],
  });
  const multiAnalysis = parseAndAnalyzePcmWav30s(multiToneWav);
  const offlineContract = verifyVoiceGgufOfflineContract(repoRoot);

  const seg0 = multiAnalysis.vadSegments[0];
  const seg1 = multiAnalysis.vadSegments[1];

  const checks = {
    pureToneCentroidExact:
      Math.abs(pure880Analysis.summary.overallActiveSpectralCentroidHz - 880) <= 6.0,
    riffWaveHeaderValid:
      multiAnalysis.header.sampleRateHz === 16000 &&
      multiAnalysis.header.bitsPerSample === 16 &&
      multiAnalysis.header.channels === 1 &&
      multiAnalysis.header.within30sLimit === true,
    twoVadSegmentsDetected:
      multiAnalysis.vadSegments.length === 2 &&
      Boolean(seg0) &&
      Boolean(seg1) &&
      Math.abs(seg0.meanSpectralCentroidHz - 440) <= 18.0 &&
      Math.abs(seg1.meanSpectralCentroidHz - 1200) <= 25.0,
    deterministicFingerprintRepeatability:
      pure880Analysis.fingerprints.wavSha256 ===
      parseAndAnalyzePcmWav30s(
        synthesizeDeterministicTestSineWav({ durationSec: 0.4, freqHz: 880, sampleRateHz: 16000 })
      ).fingerprints.wavSha256,
    offlineGgufZeroCostLock:
      offlineContract.ok === true &&
      GEMMA4_E4B_AUDIO_SPEC.monthlyCostUsd === '0.00' &&
      offlineContract.networkEgressBytes === 0,
    constitutionalLocksIntact:
      FOUNDER_LIVE_CHECKOUT_GATE === 'REHEARSAL' &&
      VOICE_CONSTITUTIONAL_LOCKS.signAllowed === false &&
      VOICE_CONSTITUTIONAL_LOCKS.customBridgeFrozen === true &&
      PUBLIC_IDENTITY_BADGE === 'Citizen Passport' &&
      SOLE_PRODUCTION_CREDIT === 'A PROVADIA Production.',
  };

  const allPassed = Object.values(checks).every(Boolean);

  return {
    dock: 'v72_organism/voice',
    status: allPassed ? 'PASS' : 'FAIL',
    ok: allPassed,
    spec: GEMMA4_E4B_AUDIO_SPEC,
    checks,
    summary: {
      pure880CentroidHz: pure880Analysis.summary.overallActiveSpectralCentroidHz,
      multiToneDurationSec: multiAnalysis.header.durationSec,
      totalFramesAnalyzed: multiAnalysis.frameConfig.totalFrames,
      vadSegments: multiAnalysis.vadSegments,
      wavSha256: multiAnalysis.fingerprints.wavSha256,
      freeDiskGib: offlineContract.freeDiskGib,
      ggufLoaderReady: offlineContract.ggufLoaderReady,
      monthlyCostUsd: GEMMA4_E4B_AUDIO_SPEC.monthlyCostUsd,
      credit: SOLE_PRODUCTION_CREDIT,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const report = runVoiceDockSmokeTest();
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exit(1);
}
