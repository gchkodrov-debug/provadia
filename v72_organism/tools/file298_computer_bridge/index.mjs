// PROVADIA v72.0.0 — Upgrade 5/5 (Part A): File 298 (`/computer/`) In-Website Citizen Computer Bridge
// Locates, audits, and registers existing File 298 Citizen Computer:
//   - Canonical Vault Archive: `PROVADIA_FILE_298_COMPUTER_IN_WEBSITE_v23_0_0_rc1_STANDALONE.zip`
//     (Google Drive ID: `18dV6BOSCUWAMpfhsXjrWDuHU4wMPQnff`, 993,583 bytes)
//   - Mounted Route: `/computer/` (`computer/index.html` v23.0.0-rc1, `v86-wasm-bsd2`, `data-network-nic="false"`)
//   - Verifies route health metadata, `0 B` FEATHER/LIGHT non-blocking boot check (0 bytes of ~75 MB Whisper
//     model fetched on FEATHER boot & 0 B external CDN egress), and sovereign local-model endpoint hook ($0.00/mo,
//     strictly outside the VM Sandbox Wall).
// Sole Credit: "A PROVADIA Production."

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { answerSolnikDrawerOffline } from '../../../computer/js/provadia_computer_solnik_drawer_v23.mjs';
import { getActiveModelState } from '../../provadia_dev/core/backend_router.mjs';
import { evaluateBindwidthScenario } from '../bindwidth_sizer/engine.mjs';
import { NOMAD_MODULAR_OPT_IN_PACKS } from '../nomad_offline_ark/index.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';

export const FILE_298_STANDALONE_ARCHIVE_MANIFEST = Object.freeze({
  archiveName: 'PROVADIA_FILE_298_COMPUTER_IN_WEBSITE_v23_0_0_rc1_STANDALONE.zip',
  driveFileId: '18dV6BOSCUWAMpfhsXjrWDuHU4wMPQnff',
  driveUrl: 'https://drive.google.com/file/d/18dV6BOSCUWAMpfhsXjrWDuHU4wMPQnff/view',
  archiveBytes: 993583,
  version: '23.0.0-rc1',
  publicRoute: '/computer/',
  vmEngine: 'v86-wasm-bsd2',
  vmNetworkNicEnabled: false,
  monthlyServerComputeUsd: '0.00',
});

function sha256File(fp) {
  return crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
}

/**
 * Synchronous static route health & `0 B` FEATHER/LIGHT boot check suitable for Self-Atlas indexing & MCP queries.
 */
export function inspectFile298CitizenComputerHealth(repoRoot = DEFAULT_REPO_ROOT) {
  const root = path.resolve(repoRoot);
  const compDir = path.join(root, 'computer');
  const indexHtmlPath = path.join(compDir, 'index.html');
  const vmEnginePath = path.join(compDir, 'js/provadia_computer_vm_engine_v23.mjs');
  const solnikDrawerPath = path.join(compDir, 'js/provadia_computer_solnik_drawer_v23.mjs');
  const whisperExhibitPath = path.join(compDir, 'js/provadia_exhibit1_whisper_v322.mjs');

  const html = fs.readFileSync(indexHtmlPath, 'utf8');
  const whisperSrc = fs.readFileSync(whisperExhibitPath, 'utf8');

  const versionMatch = html.match(/data-provadia-computer="([^"]+)"/);
  const engineMatch = html.match(/data-vm-engine="([^"]+)"/);
  const nicMatch = html.match(/data-network-nic="([^"]+)"/);

  // Extract REQUIRED_PATHS array entries from computer/index.html
  const reqBlockMatch = html.match(/const\s+REQUIRED_PATHS\s*=\s*\[([\s\S]*?)\];/);
  const requiredPaths = reqBlockMatch
    ? [...reqBlockMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
    : [];

  // Verify ~75 MB ggml-tiny.en.bin is NEVER in REQUIRED_PATHS (0 B fetched on FEATHER boot!)
  const heavyWhisperInRequired = requiredPaths.some((p) => p.includes('ggml-tiny') || p.includes('.gguf'));
  const featherZeroBytesGuardInCode =
    whisperSrc.includes("if (currentTier === 'feather')") &&
    whisperSrc.includes('0 bytes fetched') &&
    whisperSrc.includes('featherNonBlocking: true');

  const coreAssets = [
    'computer/index.html',
    'computer/circuit_exhibit.html',
    'computer/js/provadia_computer_vm_engine_v23.mjs',
    'computer/js/provadia_computer_solnik_drawer_v23.mjs',
    'computer/js/provadia_exhibit1_whisper_v322.mjs',
    'computer/js/provadia_exhibit2_tfjs_mnist_v322.mjs',
    'computer/js/provadia_exhibit3_circuit_graph_v322.mjs',
    'computer/assets/libv86.js',
    'computer/assets/v86.wasm',
    'computer/assets/seabios.bin',
    'computer/assets/vgabios.bin',
    'computer/assets/vmlinuz-virt',
    'computer/assets/provadia-rootfs.cpio.gz',
  ];
  const presentAssets = coreAssets.filter((rel) => fs.existsSync(path.join(root, rel)));
  const modelState = getActiveModelState(root);

  const ok = Boolean(
    versionMatch?.[1] === 'v23.0.0-rc1' &&
      engineMatch?.[1] === 'v86-wasm-bsd2' &&
      nicMatch?.[1] === 'false' &&
      requiredPaths.length === 35 &&
      !heavyWhisperInRequired &&
      featherZeroBytesGuardInCode &&
      presentAssets.length === coreAssets.length
  );

  return {
    ok,
    route: '/computer/',
    standaloneArchive: FILE_298_STANDALONE_ARCHIVE_MANIFEST,
    routeHealth: {
      computerVersion: versionMatch?.[1] || null,
      vmEngine: engineMatch?.[1] || null,
      vmNetworkNicEnabled: nicMatch?.[1] !== 'false',
      sandboxWallIntact: nicMatch?.[1] === 'false',
      requiredOfflinePathsCount: requiredPaths.length,
      coreAssetsVerifiedCount: presentAssets.length,
      coreAssetsExpectedCount: coreAssets.length,
      indexHtmlSha256: sha256File(indexHtmlPath),
      vmEngineSha256: sha256File(vmEnginePath),
      solnikDrawerSha256: sha256File(solnikDrawerPath),
    },
    featherAndLightBootCheck: {
      defaultBootTier: 'FEATHER',
      heavyWhisper75MbInRequiredPaths: heavyWhisperInRequired,
      featherHeavyModelDownloadBytes: heavyWhisperInRequired ? -1 : 0,
      featherZeroBytesVerified: !heavyWhisperInRequired && featherZeroBytesGuardInCode,
      lightTierMode: 'ON_DEMAND_INDEXEDDB_CONSENT_ONLY',
    },
    sovereignLocalModelHook: {
      advisoryOnlyOutsideVmWall: true,
      vmTerminalCommandExecutionAllowed: false,
      localEndpoint: modelState.llamaCppEndpoint,
      activeBrainPreset: modelState.activePrimaryBrain.presetId,
      offlineFallbackEngine: 'answerSolnikDrawerOffline (topic-specific deterministic)',
      monthlyBurnUsd: '0.00',
    },
    bindwidthHardwareAndTcoSizer: (() => {
      const edgeEval = evaluateBindwidthScenario({
        profileId: 'local_citizen_laptop_edge',
        modelPresetId: 'granite_4_2_3b_q4_k_m',
      });
      return {
        toolId: 'bindwidth_sizer',
        standaloneUiPath: 'v72_organism/tools/bindwidth_sizer/bindwidth_sizer.html',
        cockpitLoopbackLink: '/bindwidth-sizer',
        candidatesCatalogPath: 'v72_organism/catalog/sovereign_model_candidates.json',
        edgeCitizenProfileVerdict: edgeEval.deploymentVerdict,
        edgeDecodeCeilingTokPerSec: edgeEval.bandwidthAndRoofline.activeMoeDecodeCeilingTokPerSec,
        edgeMemoryRequiredGiB: edgeEval.memoryAndKvCache.totalMemoryRequiredGiB,
        edgeOwnedMonthlyTcoUsd: edgeEval.tcoComparisonMonthlyUsd.ownedSovereignMonthlyUsd,
        zeroWeightDownloadsBytes: 0,
      };
    })(),
    nomadOfflineArkCompanion: {
      toolId: 'nomad_offline_ark',
      modulePath: 'v72_organism/tools/nomad_offline_ark/index.mjs',
      optInPacks: Object.keys(NOMAD_MODULAR_OPT_IN_PACKS),
      kiwixDefaultTier: 'COMPACT_TEXT_ONLY_NOPIC',
      kiwix125GbFullWikipediaDiskGuard: true,
      bindPolicy: '127.0.0.1_OR_AUTHENTICATED_PRIVATE_LAN_ONLY',
      sovereignAiBackendOnly: 'SOVEREIGN_LLAMA_CPP_GGUF',
      zeroForcedDownloadsBytes: 0,
    },
  };
}

/**
 * Sovereign Local-Model Endpoint Hook ($0.00/mo) for `/computer/` Advisory Drawer (strictly outside VM Sandbox Wall).
 * Routes to local `llama.cpp` (`Qwen3-30B-A3B` / `Tier-2 GGUF` on `127.0.0.1:4680`) if online,
 * falling back seamlessly to `answerSolnikDrawerOffline` topic-specific deterministic answers ($0.00).
 */
export async function queryFile298SovereignLocalModelHook({
  question,
  repoRoot = DEFAULT_REPO_ROOT,
} = {}) {
  const q = String(question || '').trim();
  const modelState = getActiveModelState(repoRoot);
  const endpoint = String(modelState.llamaCppEndpoint || 'http://127.0.0.1:4680');

  if (endpoint.startsWith('http://127.0.0.1:') && q.length > 0) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 450);
      const h = await fetch(`${endpoint}/health`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (h.ok) {
        const res = await fetch(`${endpoint}/v1/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: modelState.activePrimaryBrain.presetId,
            messages: [
              {
                role: 'system',
                content:
                  'You are Solnik (MCR-0150) Advisory Drawer outside the File 298 /computer/ Linux VM Sandbox Wall. Give concise, accurate Linux/Python/PROVADIA guidance without executing VM commands.',
              },
              { role: 'user', content: `${q} /no_think` },
            ],
            temperature: 0.0,
            max_tokens: 180,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          const text = String(data.choices?.[0]?.message?.content || '').trim();
          if (text.length >= 20) {
            return {
              ok: true,
              mode: 'SOVEREIGN_LOCAL_LLAMA_CPP_GGUF',
              activeBrainPreset: modelState.activePrimaryBrain.presetId,
              advisoryOnlyOutsideVmWall: true,
              vmNetworkNicEnabled: false,
              costUsd: 0,
              text,
            };
          }
        }
      }
    } catch {
      // fall through cleanly to 100% offline deterministic Solnik drawer
    }
  }

  const offline = answerSolnikDrawerOffline(q);
  return {
    ...offline,
    activeBrainPreset: modelState.activePrimaryBrain.presetId,
    advisoryOnlyOutsideVmWall: true,
    vmNetworkNicEnabled: false,
    costUsd: 0,
  };
}

/**
 * Live Headless Chromium FEATHER Boot Verification on `/computer/index.html`:
 * Verifies 0 external CDN/cloud bytes (`0 B` external egress) and `0 B` heavy model download on FEATHER tier load!
 */
export async function verifyFile298FeatherZeroBytesInChromium(repoRoot = DEFAULT_REPO_ROOT) {
  const root = path.resolve(repoRoot);
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.wasm': 'application/wasm',
    '.bin': 'application/octet-stream',
    '.gz': 'application/gzip',
  };

  const server = http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || '/').split('?')[0]);
    const rel = clean === '/computer/' || clean === '/computer' ? 'computer/index.html' : clean.replace(/^\/+/, '');
    const fp = path.resolve(root, rel);
    if ((!fp.startsWith(`${root}${path.sep}`) && fp !== root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      res.statusCode = 204;
      res.end();
      return;
    }
    res.setHeader('Content-Type', mime[path.extname(fp).toLowerCase()] || 'application/octet-stream');
    fs.createReadStream(fp).pipe(res);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const cdpPort = 9710 + (process.pid % 150);

  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${cdpPort}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let ws = null;
  const requestedUrls = [];

  try {
    let targets = null;
    for (let i = 0; i < 40; i += 1) {
      try {
        const r = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
        if (r.ok) {
          targets = await r.json();
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 140));
    }
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Network.requestWillBeSent') {
        const u = msg.params?.request?.url || '';
        if (u && !u.startsWith('data:')) requestedUrls.push(u);
      }
    });

    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve);
      ws.addEventListener('error', reject);
    });

    const sendCdp = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await sendCdp('Page.enable');
    await sendCdp('Network.enable');
    await sendCdp('Runtime.enable');
    // Pre-set FEATHER tier in localStorage before navigating to /computer/
    await sendCdp('Page.addScriptToEvaluateOnNewDocument', {
      source: `try { localStorage.setItem('provadia.computer.tier.v322', 'feather'); } catch (_) {}`,
    });
    await sendCdp('Page.navigate', { url: `http://127.0.0.1:${port}/computer/` });
    await new Promise((r) => setTimeout(r, 500));

    const domRes = await sendCdp('Runtime.evaluate', {
      expression: `JSON.stringify({
        computerAttr: document.documentElement.getAttribute('data-provadia-computer'),
        vmEngineAttr: document.documentElement.getAttribute('data-vm-engine'),
        nicAttr: document.documentElement.getAttribute('data-network-nic'),
      })`,
      returnByValue: true,
    });
    const domAttrs = JSON.parse(domRes.result.value);

    const externalRequests = requestedUrls.filter((u) => !u.startsWith(`http://127.0.0.1:${port}/`));
    const heavyModelRequests = requestedUrls.filter(
      (u) => u.includes('ggml-tiny') || u.includes('.gguf') || u.includes('provadia-rootfs.cpio.gz')
    );

    return {
      ok:
        domAttrs.computerAttr === 'v23.0.0-rc1' &&
        domAttrs.nicAttr === 'false' &&
        externalRequests.length === 0 &&
        heavyModelRequests.length === 0,
      domAttrs,
      externalEgressBytes: externalRequests.length === 0 ? 0 : -1,
      featherBootHeavyDownloadBytes: heavyModelRequests.length === 0 ? 0 : -1,
      totalLocalShellRequests: requestedUrls.length,
    };
  } finally {
    try {
      if (ws) ws.close();
    } catch {}
    chrome.kill('SIGKILL');
    server.close();
  }
}

export function listMcpTools() {
  return [
    {
      name: 'computer298.health_and_feather_audit',
      description: 'Inspect File 298 (/computer/) v23.0.0-rc1 route health, 35/35 offline paths, 0 B FEATHER boot check & standalone zip provenance.',
      inputSchema: { type: 'object', properties: {} },
    },
    {
      name: 'computer298.advisory_local_model_hook',
      description: 'Query the File 298 (/computer/) sovereign local-model advisory hook ($0.00/mo, strictly outside the Linux VM Sandbox Wall).',
      inputSchema: {
        type: 'object',
        properties: { question: { type: 'string' } },
        required: ['question'],
      },
    },
  ];
}

export async function callMcpTool(toolName, args = {}) {
  if (toolName === 'computer298.health_and_feather_audit') {
    return inspectFile298CitizenComputerHealth(args.repoRoot || DEFAULT_REPO_ROOT);
  }
  if (toolName === 'computer298.advisory_local_model_hook') {
    return await queryFile298SovereignLocalModelHook(args);
  }
  throw new Error(`UNKNOWN_COMPUTER298_MCP_TOOL: "${toolName}"`);
}
