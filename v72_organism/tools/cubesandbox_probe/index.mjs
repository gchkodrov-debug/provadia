// PROVADIA v72.0.0 — Upgrade 7 (Part 3): Read-Only Host Capability Probe for `TencentCloud/CubeSandbox`
// (`CubeVM` <60ms MicroVM Isolation Readiness Auditor).
//
// 100% READ-ONLY inspection (0 kernel mutations, 0 package/Docker pulls, 0 root daemon changes):
//   1. `/dev/kvm` character-device presence + R/W file-descriptor access + CPU `vmx`/`svm` flags
//   2. Nested virtualization sysfs status (`/sys/module/kvm_{intel,amd}/parameters/nested`)
//   3. `cgroups v2` unified hierarchy (`/sys/fs/cgroup/cgroup.controllers`)
//   4. `eBPF` & BTF kernel readiness (`os.release()`, `/sys/fs/bpf`, `/sys/kernel/btf/vmlinux`, sysctl)
//   5. Available System RAM (`/proc/meminfo`) and Free NVMe Disk Headroom (`fs.statfsSync`)
//
// Emits an honest, deterministic JSON verdict:
//   - `"READY_FOR_MICROVM"` when `/dev/kvm` is accessible + cgroups v2 + eBPF + RAM/disk headroom pass
//   - `"STAY_ON_WORKTREE_FIREWALL"` when nested `/dev/kvm` is absent/inaccessible inside a VPS guest
// Sole Credit: "A PROVADIA Production."

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const CUBESANDBOX_PROBE_SCHEMA = 'PROVADIA_V72_CUBESANDBOX_HOST_PROBE_V1';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

function readTextSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return fs.readFileSync(filePath, 'utf8').trim();
  } catch {
    return null;
  }
}

function parseKernelMajorMinor(releaseStr) {
  const m = /^(\d+)\.(\d+)/.exec(String(releaseStr || ''));
  if (!m) return { major: 0, minor: 0 };
  return { major: Number(m[1]), minor: Number(m[2]) };
}

/**
 * Performs a 100% read-only host capability audit for `<60ms` CubeVM microVM execution.
 * Accepts an optional `mockProbeOverrides` object strictly for deterministic unit testing of both
 * verdict branches (`READY_FOR_MICROVM` vs `STAY_ON_WORKTREE_FIREWALL`) without mutating `/dev/kvm`.
 */
export function probeCubeSandboxHostCapabilities({
  repoRoot = DEFAULT_REPO_ROOT,
  mockProbeOverrides = null,
} = {}) {
  const root = path.resolve(repoRoot);

  // 1. `/dev/kvm` & CPU hardware virtualization flags
  let devKvmExists = false;
  let devKvmReadWriteAccessible = false;
  try {
    devKvmExists = fs.existsSync('/dev/kvm');
    if (devKvmExists) {
      fs.accessSync('/dev/kvm', fs.constants.R_OK | fs.constants.W_OK);
      devKvmReadWriteAccessible = true;
    }
  } catch {
    devKvmReadWriteAccessible = false;
  }

  const cpuInfo = readTextSafe('/proc/cpuinfo') || '';
  const hasVmxFlag = /\bvmx\b/.test(cpuInfo);
  const hasSvmFlag = /\bsvm\b/.test(cpuInfo);
  const hasHypervisorFlag = /\bhypervisor\b/.test(cpuInfo);

  // 2. Nested virtualization sysfs check
  const intelNested = readTextSafe('/sys/module/kvm_intel/parameters/nested');
  const amdNested = readTextSafe('/sys/module/kvm_amd/parameters/nested');
  const nestedParamRaw = intelNested ?? amdNested ?? null;
  const nestedVirtualizationEnabled =
    nestedParamRaw === 'Y' || nestedParamRaw === '1' || (devKvmExists && devKvmReadWriteAccessible);

  // 3. `cgroups v2` unified hierarchy
  const cgroupControllersRaw = readTextSafe('/sys/fs/cgroup/cgroup.controllers');
  const cgroupControllers = cgroupControllersRaw
    ? cgroupControllersRaw.split(/\s+/).filter(Boolean)
    : [];
  const cgroupsV2Ready =
    cgroupControllers.length > 0 &&
    cgroupControllers.includes('memory') &&
    cgroupControllers.includes('cpu');

  // 4. `eBPF` & BTF kernel support
  const kernelRelease = os.release();
  const kVer = parseKernelMajorMinor(kernelRelease);
  const kernelAtLeast515 = kVer.major > 5 || (kVer.major === 5 && kVer.minor >= 15);
  const sysFsBpfExists = fs.existsSync('/sys/fs/bpf');
  const btfVmlinuxExists = fs.existsSync('/sys/kernel/btf/vmlinux');
  const unprivilegedBpfDisabledRaw = readTextSafe('/proc/sys/kernel/unprivileged_bpf_disabled');
  const ebpfKernelSupportReady = Boolean(kernelAtLeast515 && (sysFsBpfExists || btfVmlinuxExists));

  // 5. Available System RAM & NVMe Disk Headroom
  const totalRamGiB = Number((os.totalmem() / (1024 ** 3)).toFixed(2));
  const availRamGiB = Number((os.freemem() / (1024 ** 3)).toFixed(2));
  let memAvailableProcGiB = availRamGiB;
  const memInfoRaw = readTextSafe('/proc/meminfo') || '';
  const mAvail = memInfoRaw.match(/^MemAvailable:\s+(\d+)\s+kB/m);
  if (mAvail) {
    memAvailableProcGiB = Number((Number(mAvail[1]) / (1024 ** 2)).toFixed(2));
  }

  let freeDiskGiB = 0;
  let totalDiskGiB = 0;
  try {
    const st = fs.statfsSync(root);
    freeDiskGiB = Number(((Number(BigInt(st.bavail) * BigInt(st.bsize))) / (1024 ** 3)).toFixed(2));
    totalDiskGiB = Number(((Number(BigInt(st.blocks) * BigInt(st.bsize))) / (1024 ** 3)).toFixed(2));
  } catch {
    freeDiskGiB = 0;
  }

  const ramAndDiskSufficient = memAvailableProcGiB >= 4.0 && freeDiskGiB >= 50.0;

  // Apply deterministic unit-test mock overrides ONLY when explicitly supplied
  const checks = {
    devKvmExists: mockProbeOverrides?.devKvmExists ?? devKvmExists,
    devKvmReadWriteAccessible:
      mockProbeOverrides?.devKvmReadWriteAccessible ?? devKvmReadWriteAccessible,
    cpuVirtFlags: {
      vmx: hasVmxFlag,
      svm: hasSvmFlag,
      insideHypervisorGuest: hasHypervisorFlag,
    },
    nestedVirtualization: {
      sysfsParameter: nestedParamRaw,
      effectiveReady:
        mockProbeOverrides?.nestedVirtualizationEnabled ?? nestedVirtualizationEnabled,
    },
    cgroupsV2: {
      ready: mockProbeOverrides?.cgroupsV2Ready ?? cgroupsV2Ready,
      controllers: cgroupControllers,
    },
    ebpfSupport: {
      ready: mockProbeOverrides?.ebpfKernelSupportReady ?? ebpfKernelSupportReady,
      kernelRelease,
      kernelAtLeast515,
      sysFsBpfExists,
      btfVmlinuxExists,
      unprivilegedBpfDisabled:
        unprivilegedBpfDisabledRaw !== null ? Number(unprivilegedBpfDisabledRaw) : null,
    },
    resources: {
      totalRamGiB,
      availableRamGiB: memAvailableProcGiB,
      totalDiskGiB,
      freeDiskGiB,
      ramAndDiskSufficient:
        mockProbeOverrides?.ramAndDiskSufficient ?? ramAndDiskSufficient,
    },
  };

  const allMicroVmPrereqsMet = Boolean(
    checks.devKvmExists &&
      checks.devKvmReadWriteAccessible &&
      checks.nestedVirtualization.effectiveReady &&
      checks.cgroupsV2.ready &&
      checks.ebpfSupport.ready &&
      checks.resources.ramAndDiskSufficient
  );

  const verdict = allMicroVmPrereqsMet
    ? 'READY_FOR_MICROVM'
    : 'STAY_ON_WORKTREE_FIREWALL';

  const blockers = [];
  if (!checks.devKvmExists) {
    blockers.push('/dev/kvm device absent inside current VPS guest (nested KVM passthrough disabled by outer hypervisor)');
  } else if (!checks.devKvmReadWriteAccessible) {
    blockers.push('/dev/kvm exists but lacks R/W permissions for current UID');
  }
  if (!checks.cgroupsV2.ready) {
    blockers.push('cgroups v2 unified cpu/memory controllers missing');
  }
  if (!checks.ebpfSupport.ready) {
    blockers.push('Kernel < 5.15 or /sys/fs/bpf & BTF vmlinux unavailable');
  }
  if (!checks.resources.ramAndDiskSufficient) {
    blockers.push('Insufficient RAM (<4 GiB) or Disk (<50 GiB) headroom for microVM pool');
  }

  const report = {
    ok: true,
    schema: CUBESANDBOX_PROBE_SCHEMA,
    targetProject: 'TencentCloud/CubeSandbox (CubeVM <60ms MicroVM)',
    readOnlyProbeOnly: true,
    downloadedBytes: 0,
    hostname: os.hostname(),
    arch: os.arch(),
    verdict,
    blockers,
    activeFallbackIsolation:
      'PROVADIA-DEV Isolated Git Worktree (`sandbox/dev_<ts>`) + Read-Only Live-Production Path Firewall + AST Safety Scanner',
    capabilities: checks,
    credit: SOLE_PRODUCTION_CREDIT,
  };

  report.probeSha256 = crypto
    .createHash('sha256')
    .update(JSON.stringify({ verdict: report.verdict, capabilities: report.capabilities }))
    .digest('hex');

  return report;
}

export function listMcpTools() {
  return [
    {
      name: 'cubesandbox.probe_host_capabilities',
      description:
        'Read-only host capability probe for TencentCloud/CubeSandbox (<60ms CubeVM microVM): audits /dev/kvm, nested virtualization, cgroups v2, eBPF/BTF, and RAM/NVMe headroom -> emits READY_FOR_MICROVM vs STAY_ON_WORKTREE_FIREWALL.',
      inputSchema: { type: 'object', properties: {} },
    },
  ];
}

export function callMcpTool(toolName, args = {}) {
  if (toolName === 'cubesandbox.probe_host_capabilities') {
    return probeCubeSandboxHostCapabilities(args);
  }
  throw new Error(`UNKNOWN_CUBESANDBOX_PROBE_TOOL: "${toolName}"`);
}
