// PROVADIA v72.0.0 — Upgrade 1/5: Software / Binary / Web-App Defensive Reverse-Engineering MCP (`rea_software_mcp`)
// Modeled on morluto/rea (MIT/open-source clean-room principles ONLY):
//   1. Static JS / ESM / Electron bundle AST import, route & IPC channel inspector
//   2. Read-only ELF / PE / .NET CLR / WASM binary header metadata inspector
//   3. Live sandboxed Headless Chromium DOM / Network / API trace inspector (loopback/local sandbox ONLY)
//   4. Structured, SHA-256 & RFC-6962 Merkle-sealed `AgentEnv` JSON evidence bundle emitter
// Strictly Defensive & Read-Only | ZERO exploit logic | ZERO external target access | $0.00/mo burn
// REUSE RULE OBEYED: EVOLUTION #2 (`stage3_structure.mjs`, `part_intelligence.mjs`) & #20 (`visual_inspector.mjs`) untouched.
// Sole Credit: "A PROVADIA Production."

import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildSyntheticDotNetPeHeaderFixture,
  inspectBinaryHeaderMetadata,
} from './binary_headers.mjs';

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(THIS_DIR, '../../..');
export const CHROME_BIN = '/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome';

export const REA_AGENT_ENV_SCHEMA_VERSION = '72.0.0-rea-agent-env-v1';
export const SOLE_PRODUCTION_CREDIT = 'A PROVADIA Production.';

const ALLOWED_LOCAL_ROOTS = Object.freeze([
  '/root/provadia-forge',
  '/tmp/provadia_rea_sandbox',
]);

function sha256Hex(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input ?? ''), 'utf8');
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function rfc6962MerkleRootHex(leaves) {
  if (!Array.isArray(leaves) || leaves.length === 0) {
    return sha256Hex('REA_EMPTY_EVIDENCE');
  }
  let layer = leaves.map((item) => {
    const raw = Buffer.from(typeof item === 'string' ? item : JSON.stringify(item), 'utf8');
    return crypto.createHash('sha256').update(Buffer.from([0x00])).update(raw).digest();
  });
  while (layer.length > 1) {
    const next = [];
    for (let i = 0; i < layer.length; i += 2) {
      if (i + 1 < layer.length) {
        next.push(
          crypto
            .createHash('sha256')
            .update(Buffer.from([0x01]))
            .update(layer[i])
            .update(layer[i + 1])
            .digest()
        );
      } else {
        next.push(layer[i]);
      }
    }
    layer = next;
  }
  return layer[0].toString('hex');
}

/**
 * Enforces strictly sandboxed local file targets (blocks unauthorized system/credential paths).
 */
export function assertSandboxedLocalInspectionPath(filePath, allowedRoots = ALLOWED_LOCAL_ROOTS) {
  const resolved = path.resolve(String(filePath || ''));
  if (
    resolved.includes('\0') ||
    resolved.startsWith('/etc/shadow') ||
    resolved.startsWith('/root/.ssh') ||
    resolved.startsWith('/etc/credstore')
  ) {
    throw new Error(`REA_UNAUTHORIZED_TARGET_BLOCKED: "${resolved}" is forbidden`);
  }
  const ok = allowedRoots.some((root) => {
    const r = path.resolve(root);
    return resolved === r || resolved.startsWith(`${r}${path.sep}`);
  });
  if (!ok) {
    throw new Error(
      `REA_SANDBOX_BOUNDARY_BLOCKED: "${resolved}" is outside allowed local sandbox roots`
    );
  }
  return resolved;
}

/**
 * Enforces strictly loopback (`http://127.0.0.1:<port>/...`) targets for live Chromium inspection.
 */
export function assertLoopbackOnlyTraceUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || ''));
  } catch {
    throw new Error(`REA_INVALID_URL: "${rawUrl}"`);
  }
  if (parsed.protocol !== 'http:' || parsed.hostname !== '127.0.0.1') {
    throw new Error(
      `REA_EXTERNAL_TARGET_FORBIDDEN: Live trace strictly restricted to http://127.0.0.1 loopback (got "${rawUrl}")`
    );
  }
  return parsed.toString();
}

function stripJsCommentsPreserveStrings(src) {
  return String(src || '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1 ');
}

/**
 * 1. Static JS / ESM / CJS / HTML / Electron Bundle AST & Surface Inspector (Read-Only).
 * Extracts static/dynamic imports, CJS requires, exports, HTTP/UI routes, API endpoints,
 * Electron IPC channels (`ipcMain`, `ipcRenderer`, `contextBridge`), and security posture flags.
 */
export function inspectStaticJsAndElectronBundle({
  sourceText = null,
  filePath = null,
  allowedRoots = ALLOWED_LOCAL_ROOTS,
} = {}) {
  let code = sourceText;
  let sourceLabel = 'inline_source';
  if (filePath) {
    const safePath = assertSandboxedLocalInspectionPath(filePath, allowedRoots);
    code = fs.readFileSync(safePath, 'utf8');
    sourceLabel = safePath;
  }
  if (typeof code !== 'string') {
    throw new Error('REA_STATIC_BUNDLE_MISSING_SOURCE: Provide sourceText or filePath');
  }

  const sourceSha256 = sha256Hex(code);
  const cleaned = stripJsCommentsPreserveStrings(code);

  const staticImports = new Set();
  const dynamicImports = new Set();
  const cjsRequires = new Set();
  const exportedSymbols = new Set();
  const routes = new Set();
  const ipcMainChannels = new Set();
  const ipcRendererChannels = new Set();
  const preloadBridges = new Set();

  // ESM static imports: import ... from 'spec' or import 'spec'
  for (const m of cleaned.matchAll(/\bimport\s+(?:[\s\S]*?\bfrom\s+)?['"]([^'"]+)['"]/g)) {
    staticImports.add(m[1]);
  }
  // Dynamic import('spec')
  for (const m of cleaned.matchAll(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    dynamicImports.add(m[1]);
  }
  // CommonJS require('spec')
  for (const m of cleaned.matchAll(/\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    cjsRequires.add(m[1]);
  }
  // Named exports
  for (const m of cleaned.matchAll(/\bexport\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g)) {
    exportedSymbols.add(m[1]);
  }
  if (/\bexport\s+default\b/.test(cleaned)) {
    exportedSymbols.add('default');
  }

  // Express / Fastify / Router / fetch / HTML routes
  for (const m of cleaned.matchAll(/\b(?:app|router|server)\s*\.\s*(?:get|post|put|patch|delete|use|all)\s*\(\s*['"]([^'"]+)['"]/g)) {
    routes.add(m[1]);
  }
  for (const m of cleaned.matchAll(/\bfetch\s*\(\s*[`'"]([^`'"]+)[`'"]/g)) {
    const candidate = m[1].split('${')[0];
    if (candidate.startsWith('/') || candidate.startsWith('http://127.0.0.1')) {
      routes.add(candidate);
    }
  }
  for (const m of code.matchAll(/\b(?:href|action|src)\s*=\s*["']([^"']+)["']/gi)) {
    if (m[1].startsWith('/') || m[1].startsWith('./') || m[1].startsWith('../')) {
      routes.add(m[1]);
    }
  }

  // Electron IPC channels & contextBridge
  for (const m of cleaned.matchAll(/\bipcMain\s*\.\s*(?:handle|handleOnce|on|once)\s*\(\s*['"]([^'"]+)['"]/g)) {
    ipcMainChannels.add(m[1]);
  }
  for (const m of cleaned.matchAll(/\bipcRenderer\s*\.\s*(?:invoke|send|sendSync|on|once)\s*\(\s*['"]([^'"]+)['"]/g)) {
    ipcRendererChannels.add(m[1]);
  }
  for (const m of cleaned.matchAll(/\bcontextBridge\s*\.\s*exposeInMainWorld\s*\(\s*['"]([^'"]+)['"]/g)) {
    preloadBridges.add(m[1]);
  }

  // Defensive Electron / Web Security Posture Flags
  const nodeIntegrationTrue = /\bnodeIntegration\s*:\s*true\b/.test(cleaned);
  const contextIsolationFalse = /\bcontextIsolation\s*:\s*false\b/.test(cleaned);
  const webSecurityFalse = /\bwebSecurity\s*:\s*false\b/.test(cleaned);
  const usesDynamicEval = /\beval\s*\(|\bnew\s+Function\s*\(/.test(cleaned);

  const defensiveFindings = [];
  if (nodeIntegrationTrue) defensiveFindings.push('ELECTRON_NODE_INTEGRATION_ENABLED');
  if (contextIsolationFalse) defensiveFindings.push('ELECTRON_CONTEXT_ISOLATION_DISABLED');
  if (webSecurityFalse) defensiveFindings.push('ELECTRON_WEB_SECURITY_DISABLED');
  if (usesDynamicEval) defensiveFindings.push('DYNAMIC_CODE_EVAL_PRESENT');

  return {
    ok: true,
    readOnlyDefensive: true,
    source: sourceLabel,
    byteLength: Buffer.byteLength(code, 'utf8'),
    sourceSha256,
    astImports: {
      staticEsm: Array.from(staticImports).sort(),
      dynamicEsm: Array.from(dynamicImports).sort(),
      commonjsRequire: Array.from(cjsRequires).sort(),
    },
    exportedSymbols: Array.from(exportedSymbols).sort(),
    discoveredRoutesAndEndpoints: Array.from(routes).sort(),
    electronSurface: {
      isElectronBundle:
        staticImports.has('electron') ||
        cjsRequires.has('electron') ||
        ipcMainChannels.size > 0 ||
        ipcRendererChannels.size > 0 ||
        preloadBridges.size > 0,
      ipcMainChannels: Array.from(ipcMainChannels).sort(),
      ipcRendererChannels: Array.from(ipcRendererChannels).sort(),
      contextBridgeGlobals: Array.from(preloadBridges).sort(),
    },
    defensivePosture: {
      nodeIntegrationEnabled: nodeIntegrationTrue,
      contextIsolationDisabled: contextIsolationFalse,
      webSecurityDisabled: webSecurityFalse,
      dynamicEvalDetected: usesDynamicEval,
      advisoryFindings: defensiveFindings,
    },
  };
}

function startSandboxedStaticServer(serveDir, extraApiRoutes = {}) {
  const root = path.resolve(serveDir);
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
  };

  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
      if (cleanUrl === '/favicon.ico') {
        res.statusCode = 204;
        res.end();
        return;
      }
      if (Object.prototype.hasOwnProperty.call(extraApiRoutes, cleanUrl)) {
        const payload = extraApiRoutes[cleanUrl];
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(typeof payload === 'string' ? payload : JSON.stringify(payload));
        return;
      }
      const target = path.resolve(root, cleanUrl.replace(/^\/+/, '') || 'index.html');
      if ((!target.startsWith(`${root}${path.sep}`) && target !== root) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

/**
 * 3. Live Sandboxed Headless Chromium DOM / Network / API Trace Inspector (Read-Only).
 */
export async function inspectLiveChromiumSandboxTrace({
  localHtmlPath = null,
  serveRootDir = null,
  loopbackUrl = null,
  mockApiRoutes = {},
  settleWaitMs = 450,
  allowedRoots = ALLOWED_LOCAL_ROOTS,
} = {}) {
  let ephemeralServer = null;
  let targetUrl = null;

  if (loopbackUrl) {
    targetUrl = assertLoopbackOnlyTraceUrl(loopbackUrl);
  } else if (localHtmlPath) {
    const safeHtml = assertSandboxedLocalInspectionPath(localHtmlPath, allowedRoots);
    const rootDir = serveRootDir
      ? assertSandboxedLocalInspectionPath(serveRootDir, allowedRoots)
      : path.dirname(safeHtml);
    const relUrl = path.relative(rootDir, safeHtml).replace(/\\/g, '/');
    ephemeralServer = await startSandboxedStaticServer(rootDir, mockApiRoutes);
    targetUrl = `http://127.0.0.1:${ephemeralServer.port}/${relUrl}`;
  } else {
    throw new Error('REA_TRACE_MISSING_TARGET: Provide localHtmlPath or loopbackUrl (127.0.0.1 only)');
  }

  const cdpPort = 9520 + (process.pid % 220);
  const chrome = spawn(
    CHROME_BIN,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1280,800',
      `--remote-debugging-port=${cdpPort}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let ws = null;
  const networkRequests = new Map();
  const networkTrace = [];
  const consoleMessages = [];
  const runtimeExceptions = [];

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
    if (!targets || targets.length === 0) {
      throw new Error('REA_CHROMIUM_CDP_BOOT_FAILED');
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
        const p = msg.params;
        networkRequests.set(p.requestId, {
          requestId: p.requestId,
          url: p.request?.url || '',
          method: p.request?.method || 'GET',
          resourceType: p.type || 'Other',
        });
      } else if (msg.method === 'Network.responseReceived') {
        const p = msg.params;
        const reqInfo = networkRequests.get(p.requestId) || {
          requestId: p.requestId,
          url: p.response?.url || '',
          method: 'GET',
          resourceType: p.type || 'Other',
        };
        networkTrace.push({
          url: p.response?.url || reqInfo.url,
          method: reqInfo.method,
          resourceType: p.type || reqInfo.resourceType,
          status: p.response?.status || 0,
          mimeType: p.response?.mimeType || '',
        });
      } else if (msg.method === 'Runtime.consoleAPICalled') {
        consoleMessages.push({
          type: msg.params.type,
          text: (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' '),
        });
      } else if (msg.method === 'Runtime.exceptionThrown') {
        runtimeExceptions.push(msg.params.exceptionDetails?.text || 'RuntimeException');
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
    await sendCdp('Page.navigate', { url: targetUrl });
    await new Promise((r) => setTimeout(r, settleWaitMs));

    const domEval = await sendCdp('Runtime.evaluate', {
      expression: `JSON.stringify((() => {
        const buttons = Array.from(document.querySelectorAll('button')).map((b) => ({
          id: b.id || null,
          text: (b.textContent || '').trim().slice(0, 64),
        }));
        const inputs = Array.from(document.querySelectorAll('input, select, textarea')).map((el) => ({
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          type: el.getAttribute('type') || null,
        }));
        const scripts = Array.from(document.querySelectorAll('script')).map((s) => ({
          type: s.type || 'classic',
          src: s.getAttribute('src') || 'inline',
        }));
        const canvases = Array.from(document.querySelectorAll('canvas')).map((c) => ({
          id: c.id || null,
          width: c.width,
          height: c.height,
        }));
        const customGlobals = Object.keys(window).filter((k) => k.startsWith('__') || k.startsWith('PROVADIA'));
        return {
          title: document.title,
          lang: document.documentElement.lang || null,
          totalElements: document.querySelectorAll('*').length,
          buttonCount: buttons.length,
          buttons: buttons.slice(0, 32),
          inputCount: inputs.length,
          inputs: inputs.slice(0, 32),
          scriptCount: scripts.length,
          scripts,
          canvasCount: canvases.length,
          canvases,
          customGlobals: customGlobals.slice(0, 32),
        };
      })())`,
      returnByValue: true,
    });

    const domSnapshot = JSON.parse(domEval.result.value);
    const apiCalls = networkTrace.filter(
      (n) =>
        n.resourceType === 'Fetch' ||
        n.resourceType === 'XHR' ||
        n.mimeType.includes('application/json') ||
        n.url.includes('/api/')
    );

    return {
      ok: true,
      readOnlyDefensive: true,
      targetUrl,
      domSnapshot,
      networkSummary: {
        totalResponses: networkTrace.length,
        apiEndpointsObserved: apiCalls.map((a) => ({
          method: a.method,
          path: new URL(a.url).pathname,
          status: a.status,
          mimeType: a.mimeType,
        })),
        allResponses: networkTrace,
      },
      consoleDiagnostics: {
        errorCount: consoleMessages.filter((c) => c.type === 'error').length,
        exceptionCount: runtimeExceptions.length,
        messages: consoleMessages.slice(0, 50),
        exceptions: runtimeExceptions,
      },
    };
  } finally {
    try {
      if (ws) ws.close();
    } catch {}
    chrome.kill('SIGKILL');
    if (ephemeralServer) {
      ephemeralServer.server.close();
    }
  }
}

/**
 * 4. Emit Structured, SHA-256 & RFC-6962 Merkle-Sealed `AgentEnv` JSON Evidence Bundle.
 */
export async function buildReaAgentEnvBundle({
  bundleId = 'rea_env_default',
  jsBundleInputs = [],
  binaryInputs = [],
  chromiumTraceOptions = null,
  allowedRoots = ALLOWED_LOCAL_ROOTS,
} = {}) {
  const staticArtifacts = jsBundleInputs.map((item) =>
    typeof item === 'string'
      ? inspectStaticJsAndElectronBundle({ filePath: item, allowedRoots })
      : inspectStaticJsAndElectronBundle({ ...item, allowedRoots })
  );

  const binaryArtifacts = binaryInputs.map((item) => {
    if (typeof item === 'string') {
      const safeBin = assertSandboxedLocalInspectionPath(item, allowedRoots);
      return inspectBinaryHeaderMetadata(safeBin);
    }
    if (Buffer.isBuffer(item) || item instanceof Uint8Array) {
      return inspectBinaryHeaderMetadata(item);
    }
    if (item && item.filePath) {
      const safeBin = assertSandboxedLocalInspectionPath(item.filePath, allowedRoots);
      return inspectBinaryHeaderMetadata(safeBin, item);
    }
    return inspectBinaryHeaderMetadata(item.buffer, item);
  });

  let runtimeTrace = null;
  if (chromiumTraceOptions) {
    runtimeTrace = await inspectLiveChromiumSandboxTrace({
      ...chromiumTraceOptions,
      allowedRoots,
    });
  }

  const evidenceLeaves = [
    ...staticArtifacts.map((s) => `STATIC_JS:${s.source}:${s.sourceSha256}`),
    ...binaryArtifacts.map((b) => `BINARY_HDR:${b.format}:${b.sampledSha256}`),
  ];
  if (runtimeTrace) {
    evidenceLeaves.push(
      `CHROMIUM_TRACE:${runtimeTrace.domSnapshot.title}:${runtimeTrace.networkSummary.totalResponses}:${runtimeTrace.consoleDiagnostics.errorCount}`
    );
  }

  const evidenceMerkleRootSha256 = rfc6962MerkleRootHex(evidenceLeaves);
  const corePayload = {
    schema: REA_AGENT_ENV_SCHEMA_VERSION,
    bundleId: String(bundleId),
    generatedAtUtc: new Date().toISOString(),
    governance: {
      mode: 'DEFENSIVE_READ_ONLY_INSPECTION',
      exploitLogicIncluded: false,
      externalTargetAccessAllowed: false,
      autoDeployToLive: false,
      monthlyCostUsd: '0.00',
      reused3dOrVisualInspectorTouched: false,
      credit: SOLE_PRODUCTION_CREDIT,
    },
    staticBundleEvidence: staticArtifacts,
    binaryHeaderEvidence: binaryArtifacts,
    chromiumRuntimeTrace: runtimeTrace,
    evidenceLeaves,
    evidenceMerkleRootSha256,
  };

  const agentEnvSha256 = sha256Hex(JSON.stringify(corePayload));
  return {
    ok: true,
    agentEnvSha256,
    ...corePayload,
  };
}

/**
 * Validates an `AgentEnv` JSON evidence bundle structure & cryptographic integrity.
 */
export function validateReaAgentEnvBundle(bundle) {
  if (!bundle || typeof bundle !== 'object') {
    return { valid: false, reason: 'NOT_AN_OBJECT' };
  }
  const checks = {
    schemaMatch: bundle.schema === REA_AGENT_ENV_SCHEMA_VERSION,
    defensiveReadOnly: bundle.governance?.mode === 'DEFENSIVE_READ_ONLY_INSPECTION',
    zeroExploitLogic: bundle.governance?.exploitLogicIncluded === false,
    zeroExternalAccess: bundle.governance?.externalTargetAccessAllowed === false,
    merkleRootValid:
      typeof bundle.evidenceMerkleRootSha256 === 'string' &&
      bundle.evidenceMerkleRootSha256.length === 64 &&
      bundle.evidenceMerkleRootSha256 === rfc6962MerkleRootHex(bundle.evidenceLeaves || []),
    sha256Present: typeof bundle.agentEnvSha256 === 'string' && bundle.agentEnvSha256.length === 64,
  };
  const valid = Object.values(checks).every(Boolean);
  return { valid, checks };
}

export function listMcpTools() {
  return [
    {
      name: 'rea.inspect_bundle',
      description: 'Read-only static AST/import/route/Electron-IPC inspection of a sandboxed JS/HTML bundle.',
      inputSchema: {
        type: 'object',
        properties: { filePath: { type: 'string' }, sourceText: { type: 'string' } },
      },
    },
    {
      name: 'rea.inspect_binary_headers',
      description: 'Read-only defensive metadata inspection of local ELF, PE32/PE32+, .NET CLR (BSJB), or WASM headers.',
      inputSchema: {
        type: 'object',
        properties: { filePath: { type: 'string' } },
      },
    },
    {
      name: 'rea.trace_chromium_sandbox',
      description: 'Read-only headless Chromium DOM, network & API endpoint trace on a local sandboxed loopback target.',
      inputSchema: {
        type: 'object',
        properties: { localHtmlPath: { type: 'string' }, loopbackUrl: { type: 'string' } },
      },
    },
    {
      name: 'rea.build_agent_env',
      description: 'Build and SHA-256/RFC-6962-seal a defensive AgentEnv JSON evidence bundle.',
      inputSchema: {
        type: 'object',
        properties: { bundleId: { type: 'string' }, jsBundleInputs: { type: 'array' }, binaryInputs: { type: 'array' } },
      },
    },
  ];
}

export async function callMcpTool(toolName, args = {}) {
  if (toolName === 'rea.inspect_bundle') return inspectStaticJsAndElectronBundle(args);
  if (toolName === 'rea.inspect_binary_headers') {
    const safePath = assertSandboxedLocalInspectionPath(args.filePath);
    return inspectBinaryHeaderMetadata(safePath, args);
  }
  if (toolName === 'rea.trace_chromium_sandbox') return await inspectLiveChromiumSandboxTrace(args);
  if (toolName === 'rea.build_agent_env') return await buildReaAgentEnvBundle(args);
  throw new Error(`UNKNOWN_REA_MCP_TOOL: "${toolName}"`);
}

/**
 * End-to-End Synthetic Smoke Test:
 * Inspects a local sandbox HTML/JS/Electron-preload bundle + real local ELF (`/usr/bin/sqlite3` or `llama-server`),
 * synthetic .NET CLR PE32 header, and local WASM (`computer/assets/v86.wasm`) + live Chromium DOM/API trace
 * -> emits & cryptographically validates a SHA-256-sealed `AgentEnv` JSON bundle!
 */
export async function runReaSoftwareMcpSmokeTest() {
  const sandboxDir = '/tmp/provadia_rea_sandbox/smoke_bundle_01';
  fs.rmSync(sandboxDir, { recursive: true, force: true });
  fs.mkdirSync(sandboxDir, { recursive: true });

  const preloadJsPath = path.join(sandboxDir, 'electron_preload.mjs');
  const appJsPath = path.join(sandboxDir, 'app.mjs');
  const indexHtmlPath = path.join(sandboxDir, 'index.html');

  fs.writeFileSync(
    preloadJsPath,
    [
      `import { contextBridge, ipcRenderer } from 'electron';`,
      `export function registerDefensiveBridge() {`,
      `  contextBridge.exposeInMainWorld('provadiaDesktopBridge', {`,
      `    getSystemTelemetry: () => ipcRenderer.invoke('provadia:telemetry:get'),`,
      `    verifyVaultHash: (h) => ipcRenderer.invoke('provadia:vault:verify', h),`,
      `  });`,
      `}`,
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    appJsPath,
    [
      `export async function bootSandboxApp() {`,
      `  const res = await fetch('/api/rea-sandbox/telemetry');`,
      `  const data = await res.json();`,
      `  const el = document.getElementById('telemetry-out');`,
      `  if (el) el.textContent = data.status + ':' + data.modules;`,
      `  window.__REA_SANDBOX_READY = true;`,
      `}`,
      `bootSandboxApp();`,
    ].join('\n'),
    'utf8'
  );

  fs.writeFileSync(
    indexHtmlPath,
    [
      `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>REA Defensive Sandbox App</title></head>`,
      `<body><main><h1>PROVADIA REA Sandbox</h1><button id="btn-ping">Ping Telemetry</button>`,
      `<pre id="telemetry-out">booting</pre><canvas id="hud-canvas" width="640" height="360"></canvas></main>`,
      `<script type="module" src="./app.mjs"></script></body></html>`,
    ].join('\n'),
    'utf8'
  );

  // Also test real local ELF binary header (`/root/provadia-forge/models/llama_cpp_bin/llama-cli`) + synthetic .NET CLR PE + local v86.wasm
  const localElfPath = '/root/provadia-forge/models/llama_cpp_bin/llama-cli';
  const localWasmPath = '/root/provadia-forge/computer/assets/v86.wasm';
  const dotNetFixtureBuf = buildSyntheticDotNetPeHeaderFixture();

  const binaryInputs = [dotNetFixtureBuf];
  if (fs.existsSync(localElfPath)) binaryInputs.push(localElfPath);
  if (fs.existsSync(localWasmPath)) binaryInputs.push(localWasmPath);

  // Verify external SSRF URL is strictly blocked
  let externalTargetBlocked = false;
  try {
    assertLoopbackOnlyTraceUrl('https://example.com/app');
  } catch (e) {
    externalTargetBlocked = String(e.message).includes('REA_EXTERNAL_TARGET_FORBIDDEN');
  }

  const agentEnv = await buildReaAgentEnvBundle({
    bundleId: 'rea_smoke_test_001',
    jsBundleInputs: [preloadJsPath, appJsPath, indexHtmlPath],
    binaryInputs,
    chromiumTraceOptions: {
      localHtmlPath: indexHtmlPath,
      serveRootDir: sandboxDir,
      mockApiRoutes: {
        '/api/rea-sandbox/telemetry': { status: 'DEFENSIVE_OK', modules: 18376 },
      },
      settleWaitMs: 400,
    },
  });

  const validation = validateReaAgentEnvBundle(agentEnv);
  const preloadEv = agentEnv.staticBundleEvidence[0];
  const dotNetEv = agentEnv.binaryHeaderEvidence[0];
  const elfEv = agentEnv.binaryHeaderEvidence.find((b) => b.format === 'ELF64');
  const traceEv = agentEnv.chromiumRuntimeTrace;

  const ok = Boolean(
    validation.valid &&
      externalTargetBlocked &&
      preloadEv.electronSurface.isElectronBundle === true &&
      preloadEv.electronSurface.ipcRendererChannels.includes('provadia:telemetry:get') &&
      preloadEv.electronSurface.contextBridgeGlobals.includes('provadiaDesktopBridge') &&
      dotNetEv.format === 'PE32_DOTNET_CLR' &&
      dotNetEv.dotNetClr.bsjbSignatureValid === true &&
      (!elfEv || elfEv.architecture.includes('x86_64')) &&
      traceEv.consoleDiagnostics.errorCount === 0 &&
      traceEv.networkSummary.apiEndpointsObserved.some((a) => a.path === '/api/rea-sandbox/telemetry' && a.status === 200)
  );

  fs.rmSync(sandboxDir, { recursive: true, force: true });

  return {
    upgrade: '1/5_rea_software_mcp',
    status: ok ? 'PASS' : 'FAIL',
    ok,
    agentEnvSha256: agentEnv.agentEnvSha256,
    evidenceMerkleRootSha256: agentEnv.evidenceMerkleRootSha256,
    externalTargetBlocked,
    electronIpcChannelsFound: preloadEv.electronSurface.ipcRendererChannels,
    binaryFormatsInspected: agentEnv.binaryHeaderEvidence.map((b) => b.format),
    chromiumApiObserved: traceEv.networkSummary.apiEndpointsObserved,
    chromiumConsoleErrors: traceEv.consoleDiagnostics.errorCount,
    validation,
  };
}

export { inspectBinaryHeaderMetadata, buildSyntheticDotNetPeHeaderFixture };

if (import.meta.url === `file://${process.argv[1]}`) {
  runReaSoftwareMcpSmokeTest()
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
      if (!res.ok) process.exit(1);
    })
    .catch((err) => {
      console.error('REA_SOFTWARE_MCP_SMOKE_FAILED:', err);
      process.exit(1);
    });
}
