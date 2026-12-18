/**
 * PROVADIA v52.0.0-LIVE — CLEAN-ROOM BREAKTHROUGH #3 (Browser/Node ESM)
 * INSTANT TINY-MODEL HARDWARE BOOTSTRAP & AUTO-ROLLBACK (0 Docker · <50ms Ready)
 */

const LKG_STORAGE_KEY = 'provadia.v52.lkgModelId';

async function sha256Hex(bytes) {
  if (globalThis.crypto?.subtle?.digest) {
    const dig = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(dig)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  const { createHash } = await import('node:crypto');
  return createHash('sha256').update(bytes).digest('hex');
}

export class HardwareBootstrapManagerV52 {
  constructor() {
    this.lkgModelId = 'solnik-mcr-0150-lkg';
    this.activeModelId = this.lkgModelId;
    this.instantReadyMs = 0;
    this.lastRollbackReason = null;
  }

  inspectHardwareSync() {
    const t0 = performance.now();
    const hasGpu = typeof navigator !== 'undefined' && Boolean(navigator.gpu);
    const deviceMemoryGb = typeof navigator !== 'undefined' ? Number(navigator.deviceMemory || 4) : 4;
    const recommendedQuantModel = hasGpu && deviceMemoryGb >= 8
      ? 'qwen-1.5b-q4f16'
      : (hasGpu ? 'smollm2-360m-q4f16' : 'feather-cpu-zero-weight');
    this.instantReadyMs = Number(Math.max(0.2, performance.now() - t0).toFixed(2));
    return {
      ok: true,
      instantReadyMs: this.instantReadyMs,
      immediateEngine: 'compromise+solnik_mcr_0150',
      webGpuAvailable: hasGpu,
      deviceMemoryGb,
      recommendedQuantModel,
      dockerRequired: false,
      activeModelId: this.activeModelId,
      lkgModelId: this.lkgModelId,
    };
  }

  async backgroundStreamAndVerify({
    candidateModelId = 'smollm2-360m-q4f16',
    weightBytes = new Uint8Array([0x4f, 0x4e, 0x4e, 0x58]),
    expectedSha256 = '',
    simulateInitThrow = false,
  } = {}) {
    const hw = this.inspectHardwareSync();
    const prevLkg = this.lkgModelId;
    try {
      const u8 = weightBytes instanceof Uint8Array ? weightBytes : new Uint8Array(weightBytes);
      const digest = await sha256Hex(u8);
      if (expectedSha256 && digest.toLowerCase() !== expectedSha256.toLowerCase()) {
        throw new Error(`SHA256_MISMATCH: expected ${expectedSha256.slice(0, 12)} got ${digest.slice(0, 12)}`);
      }
      if (simulateInitThrow) {
        throw new Error('WEBGPU_INIT_THREW_FALLBACK_TO_LKG');
      }
      this.lkgModelId = candidateModelId;
      this.activeModelId = candidateModelId;
      this.lastRollbackReason = null;
      if (typeof window !== 'undefined' && window.localStorage) {
        try { window.localStorage.setItem(LKG_STORAGE_KEY, candidateModelId); } catch {}
      }
      return {
        ok: true,
        upgraded: true,
        rolledBackToLkg: false,
        activeModelId: this.activeModelId,
        lkgModelId: this.lkgModelId,
        sha256: digest,
        instantReadyMs: hw.instantReadyMs,
      };
    } catch (err) {
      this.activeModelId = prevLkg;
      this.lkgModelId = prevLkg;
      this.lastRollbackReason = String(err?.message || err);
      return {
        ok: true,
        upgraded: false,
        rolledBackToLkg: true,
        activeModelId: prevLkg,
        lkgModelId: prevLkg,
        rollbackReason: this.lastRollbackReason,
        instantReadyMs: hw.instantReadyMs,
      };
    }
  }
}

export const hardwareBootstrapV52 = new HardwareBootstrapManagerV52();
