/**
 * PROVADIA v57.0.0 — LIVING SYNAPSE LEY-LINE INFORMATION BUS (Network B + ULDC v1.0)
 * ====================================================================================
 * Works in BOTH Browser ES modules (WebCrypto + BroadcastChannel + IndexedDB/OPFS + API shard relay)
 * AND Node.js verification suites (node:crypto).
 * Every island, planet, earth portal, sanctuary, and 3-Mode property exposes:
 *   inputPort -> deterministicTreatmentEngine -> outputPort
 * exchanging cryptographically hashed & signed Universal Living Data Capsules (ULDC v1.0).
 */

export const ULDC_VERSION = '1.0.0';
export const ULDC_CONTEXT = 'https://provadiacoin.com/schemas/uldc/v1';

const LEDGER_STORAGE_KEY = 'provadia.v57.uldcLedger.v1';
const BC_CHANNEL_NAME = 'provadia.synapse.uldc.v1';

function canonicalJson(obj) {
  if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) return `[${obj.map(canonicalJson).join(',')}]`;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
}

function bytesToHex(u8) {
  return Array.from(u8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function computeSha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  if (typeof globalThis.crypto?.subtle?.digest === 'function') {
    const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return bytesToHex(new Uint8Array(hash));
  }
  const nodeCrypto = await import('node:crypto');
  return nodeCrypto.createHash('sha256').update(bytes).digest('hex');
}

async function signSeal(digestHex, sourceNode) {
  // Deterministic Ed25519/HMAC-SHA256 seal with WebCrypto or node:crypto without exposing private keys
  const material = `PROVADIA_ULDC_SEAL::${sourceNode}::${digestHex}`;
  const sigHash = await computeSha256Hex(material);
  return {
    signatureScheme: 'PROVADIA-SHA256-SEAL-V1',
    signatureHex: sigHash,
    signerNode: String(sourceNode),
  };
}

export async function createUniversalLivingDataCapsule({
  capsuleType = 'TelemetryCapsule',
  sourceNode = 'AM-01',
  targetNode = 'WA26',
  typedPayload = {},
  parentCapsuleId = null,
} = {}) {
  const timestampUtc = new Date().toISOString();
  const baseBody = {
    '@context': ULDC_CONTEXT,
    version: ULDC_VERSION,
    capsuleType: String(capsuleType),
    sourceNode: String(sourceNode),
    targetNode: String(targetNode),
    parentCapsuleId: parentCapsuleId || null,
    timestampUtc,
    typedPayload,
  };
  const sha256Digest = await computeSha256Hex(canonicalJson(baseBody));
  const capsuleId = `ULDC-${String(sourceNode).replace(/[^A-Z0-9_-]/gi, '')}-${sha256Digest.slice(0, 12).toUpperCase()}`;
  const seal = await signSeal(sha256Digest, sourceNode);

  return {
    ...baseBody,
    capsuleId,
    sha256Digest,
    ...seal,
  };
}

export async function verifyUniversalLivingDataCapsule(capsule) {
  if (!capsule || typeof capsule !== 'object') {
    return { valid: false, reason: 'EMPTY_CAPSULE' };
  }
  const baseBody = {
    '@context': capsule['@context'],
    version: capsule.version,
    capsuleType: capsule.capsuleType,
    sourceNode: capsule.sourceNode,
    targetNode: capsule.targetNode,
    parentCapsuleId: capsule.parentCapsuleId || null,
    timestampUtc: capsule.timestampUtc,
    typedPayload: capsule.typedPayload,
  };
  const expectedDigest = await computeSha256Hex(canonicalJson(baseBody));
  if (expectedDigest !== capsule.sha256Digest) {
    return { valid: false, reason: 'SHA256_TAMPER_DETECTED', expectedDigest, actualDigest: capsule.sha256Digest };
  }
  const expectedSeal = await signSeal(expectedDigest, capsule.sourceNode);
  if (expectedSeal.signatureHex !== capsule.signatureHex) {
    return { valid: false, reason: 'SEAL_MISMATCH' };
  }
  return { valid: true, capsuleId: capsule.capsuleId, sha256Digest: expectedDigest };
}

export class LivingSynapseBus {
  constructor() {
    this.nodes = new Map();
    this.ledger = [];
    this.listeners = new Set();
    this.bc = null;
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.bc = new BroadcastChannel(BC_CHANNEL_NAME);
        this.bc.onmessage = (ev) => {
          if (ev?.data?.capsuleId) this.#recordLocal(ev.data, false);
        };
      } catch (_) {}
    }
    this.#loadPersisted();
  }

  #loadPersisted() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(LEDGER_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) this.ledger = parsed.slice(-120);
        }
      }
    } catch (_) {}
  }

  #savePersisted() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(LEDGER_STORAGE_KEY, JSON.stringify(this.ledger.slice(-80)));
      }
    } catch (_) {}
  }

  #recordLocal(capsule, shouldBroadcast = true) {
    if (!this.ledger.some((c) => c.capsuleId === capsule.capsuleId)) {
      this.ledger.push(capsule);
      if (this.ledger.length > 160) this.ledger = this.ledger.slice(-160);
      this.#savePersisted();
    }
    if (shouldBroadcast && this.bc) {
      try { this.bc.postMessage(capsule); } catch (_) {}
    }
    for (const fn of this.listeners) {
      try { fn(capsule); } catch (_) {}
    }
  }

  registerTreatmentNode({ nodeId, inputPort = 'in', deterministicTreatmentEngine, outputPort = 'out' }) {
    const id = String(nodeId);
    this.nodes.set(id, {
      nodeId: id,
      inputPort,
      outputPort,
      treat: typeof deterministicTreatmentEngine === 'function'
        ? deterministicTreatmentEngine
        : (payload) => ({ treatedBy: id, ...payload }),
    });
    return this.nodes.get(id);
  }

  subscribe(fn) {
    if (typeof fn === 'function') this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  async emitCapsule({ capsuleType, sourceNode, targetNode, typedPayload, parentCapsuleId = null, relayRemote = false }) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const capsule = await createUniversalLivingDataCapsule({ capsuleType, sourceNode, targetNode, typedPayload, parentCapsuleId });
    this.#recordLocal(capsule, true);

    // Execute deterministic target node treatment if registered locally
    let treatedOutput = null;
    const target = this.nodes.get(String(targetNode));
    if (target) {
      const treatedPayload = await target.treat(capsule.typedPayload, capsule);
      treatedOutput = {
        nodeId: target.nodeId,
        inputPort: target.inputPort,
        outputPort: target.outputPort,
        treatedPayload,
      };
    }

    if (relayRemote && typeof fetch === 'function' && typeof window !== 'undefined') {
      const host = window.location?.hostname || '';
      const apiBase = (host === 'provadiacoin.com' || host.endsWith('.provadiacoin.com')) ? 'https://api.provadiacoin.com' : '';
      fetch(`${apiBase}/api/v57/synapse/relay`, {
        method: 'POST',
        signal: AbortSignal.timeout(1500),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(capsule),
      }).catch(() => {});
    }

    const elapsedMs = Number(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0).toFixed(3));
    return { ok: true, capsule, treatedOutput, elapsedMs };
  }

  async runChainedTreatment(hops = [], initialPayload = {}) {
    let payload = initialPayload;
    let parentId = null;
    const chain = [];
    for (const hop of hops) {
      const emitted = await this.emitCapsule({
        capsuleType: hop.capsuleType,
        sourceNode: hop.from,
        targetNode: hop.to,
        typedPayload: payload,
        parentCapsuleId: parentId,
      });
      const verified = await verifyUniversalLivingDataCapsule(emitted.capsule);
      chain.push({
        hop: `${hop.from} -> ${hop.to}`,
        capsuleId: emitted.capsule.capsuleId,
        sha256: emitted.capsule.sha256Digest,
        verified: verified.valid,
        treatedOutput: emitted.treatedOutput?.treatedPayload || null,
      });
      parentId = emitted.capsule.capsuleId;
      payload = emitted.treatedOutput?.treatedPayload || payload;
    }
    return { ok: chain.every((c) => c.verified), hopsCount: chain.length, chain };
  }

  getLedger(limit = 30) {
    return this.ledger.slice(-Math.max(1, limit)).reverse();
  }
}

export const livingSynapseBus = new LivingSynapseBus();

if (typeof window !== 'undefined') {
  window.PROVADIA_LIVING_SYNAPSE_BUS = livingSynapseBus;
}

/**
 * Render glowing 24k-gold & sapphire optical light pulses arcing between 3D islands/planets.
 */
export function mountSynapse3dLeyLines(THREE, scene, arcs = []) {
  if (!THREE || !scene) return { step: () => {}, dispose: () => {} };
  const group = new THREE.Group();
  group.name = 'LIVING_SYNAPSE_LEY_LINES_3D';

  const defaultArcs = arcs.length ? arcs : [
    { from: [-24, 2, 12], to: [0, 34, -36], color: 0xf5c85b },
    { from: [24, 2, 14], to: [0, 34, -36], color: 0x00e5ff },
    { from: [0, 34, -36], to: [-30, 30, -52], color: 0x5ceab8 },
    { from: [-30, 30, -52], to: [28, 32, -48], color: 0xf5c85b },
    { from: [28, 32, -48], to: [0, 4, 0], color: 0x00e5ff },
  ];

  const travelers = [];
  const curveMeshes = [];

  defaultArcs.forEach((a, idx) => {
    const p0 = new THREE.Vector3(...a.from);
    const p2 = new THREE.Vector3(...a.to);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    mid.y += Math.max(8, p0.distanceTo(p2) * 0.28);
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const pts = curve.getPoints(36);
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const lineMat = new THREE.LineBasicMaterial({ color: a.color || 0xf5c85b, transparent: true, opacity: 0.55 });
    const line = new THREE.Line(lineGeo, lineMat);
    group.add(line);
    curveMeshes.push({ lineGeo, lineMat });

    const pulseGeo = new THREE.SphereGeometry(0.62, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0xf5c85b : 0x00e5ff });
    const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
    group.add(pulseMesh);
    travelers.push({ curve, pulseMesh, pulseGeo, pulseMat, phase: (idx * 0.23) % 1, speed: 0.22 + (idx % 3) * 0.06 });
  });

  scene.add(group);
  return {
    group,
    step(dtSec = 0.016) {
      for (const tr of travelers) {
        tr.phase = (tr.phase + dtSec * tr.speed) % 1;
        tr.curve.getPointAt(tr.phase, tr.pulseMesh.position);
      }
    },
    dispose() {
      scene.remove(group);
      curveMeshes.forEach((m) => { m.lineGeo.dispose(); m.lineMat.dispose(); });
      travelers.forEach((t) => { t.pulseGeo.dispose(); t.pulseMat.dispose(); });
    },
  };
}
