import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CANONICAL_SOLNIK_IDENTITY } from './sovereign_free_conduit.mjs';
import { SHIELD_GOVERNOR_WORLD } from './sovereign_shield_core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(PKG_ROOT, '..', '..');

export const APP_FACTORY_VERSION = '2.1.0';
export const RELEASE_CANDIDATE_VERSION = '1.0.1-rc1';
export const MSI_NUMERIC_VERSION = '1.0.1.1';
const CSC_NET4_PATH = 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe';
const WIX_BIN_DIR = process.env.WIX_BIN_DIR || path.join(WORKSPACE_ROOT, '.toolchain', 'wix314');

const STABLE_UPGRADE_CODES = {
  provadia_civilization: 'D4A8C72E-51B3-4F9A-9E61-10A2B3C4D501',
  evolution_studio: 'D4A8C72E-51B3-4F9A-9E61-10A2B3C4D502',
  provadia_chronometer: 'D4A8C72E-51B3-4F9A-9E61-10A2B3C4D503',
};

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function deterministicGuid(seed) {
  const h = crypto.createHash('sha256').update(seed).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`.toUpperCase();
}

function xmlEscape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const sp = path.join(src, entry.name);
    const dp = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(sp, dp);
    } else {
      fs.copyFileSync(sp, dp);
    }
  }
}

function walkRelativeFiles(rootDir, cur = rootDir, acc = []) {
  for (const entry of fs.readdirSync(cur, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(cur, entry.name);
    if (entry.isDirectory()) {
      walkRelativeFiles(rootDir, full, acc);
    } else {
      acc.push(path.relative(rootDir, full).replace(/\\/g, '/'));
    }
  }
  return acc;
}

export function locateWixToolset() {
  const candidates = [
    process.env.WIX_BIN_DIR,
    WIX_BIN_DIR,
    'C:\\Program Files (x86)\\WiX Toolset v3.14\\bin',
    'C:\\Program Files (x86)\\WiX Toolset v3.11\\bin',
  ].filter(Boolean);
  for (const dir of candidates) {
    const candle = path.join(dir, 'candle.exe');
    const light = path.join(dir, 'light.exe');
    if (fs.existsSync(candle) && fs.existsSync(light)) {
      return {
        available: true,
        binDir: dir,
        candlePath: candle,
        lightPath: light,
        wixUiExtPath: path.join(dir, 'WixUIExtension.dll'),
        version: '3.14.1.8722',
        licenseSpdx: 'MS-RL',
      };
    }
  }
  return { available: false, binDir: WIX_BIN_DIR, candlePath: null, lightPath: null, wixUiExtPath: null };
}

/**
 * Generates or loads a bench/RC Ed25519 publisher signing keypair outside the installed payload
 * (ONLY the public key `trusted_publisher_pub.pem` is embedded inside the installed application!).
 * Production releases must replace this bench keypair with the Founder's offline-stored release key.
 */
export function ensureReleaseCandidateSigningKeypair(keyStoreDir) {
  fs.mkdirSync(keyStoreDir, { recursive: true });
  const pubPath = path.join(keyStoreDir, 'rc_publisher_ed25519_pub.pem');
  const privPath = path.join(keyStoreDir, 'rc_publisher_ed25519_priv.pem');
  if (!fs.existsSync(pubPath) || !fs.existsSync(privPath)) {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
    fs.writeFileSync(pubPath, publicKey.export({ type: 'spki', format: 'pem' }), 'utf8');
    fs.writeFileSync(privPath, privateKey.export({ type: 'pkcs8', format: 'pem' }), 'utf8');
  }
  return {
    keyRole: 'BENCH_RELEASE_CANDIDATE_ED25519_KEY',
    productionReplacementRequired: true,
    pubPath,
    privPath,
    publicKeyPem: fs.readFileSync(pubPath, 'utf8'),
    privateKeyPem: fs.readFileSync(privPath, 'utf8'),
  };
}

/**
 * Forensic Investigation & Open-Source Windows Installer Framework Evaluation (Updated for v1.0.1-rc1 / GQ-001..GQ-006)
 */
export function buildInstallerForensicAuditAndFrameworkEvaluation() {
  const wix = locateWixToolset();
  return {
    schemaVersion: '2.1.0',
    releaseCandidate: RELEASE_CANDIDATE_VERSION,
    taskIds: ['EVO-TASK-040', 'EVO-TASK-041'],
    auditedAtIso: new Date().toISOString(),
    governedBy: SHIELD_GOVERNOR_WORLD,
    canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
    guardianExamination001Remediations: {
      GQ_001: 'Bundled pure-Node parametric 3D manufacturing engine (`engine/glb_writer.mjs`, `engine/studio_manufacturing_engine.mjs`, all 37 `SKILL.md` packages) inside EVOLUTION Studio MSI payload; wired bounded allowlisted `POST /api/manufacture/run` with explicit operator approval; replaced hardcoded counts with live dynamic counts; documented Studio vs Full CLI capability boundary.',
      GQ_002: 'Added strict `node.exe -v` major >= 22 version verification in Win32 launcher with clear user/probe errors; qualified offline claims honestly as offline-capable after supported runtime prerequisites (Node.js >= 22 LTS + OS Edge/Chrome); authored CLEAN_MACHINE_PREREQUISITES_AND_RELOCATION.md.',
      GQ_003: 'Upgraded `runtime/updater.mjs` with Ed25519 detached publisher signature verification (`trusted_publisher_pub.pem`), strict `appId` + monotonic SemVer validation, path-traversal/symlink blocks, complete payload directory membership enforcement (blocks unlisted extra files), atomic staging, and SHA-256 verified backup/rollback integrity with full negative acceptance tests.',
      GQ_004: 'Hardened `runtime/app_runtime_server.mjs` with per-launch 256-bit `X-PROVADIA-Session` authorization, strict `Host` (`127.0.0.1:<port>`) and `Origin` checks, 64 KB body limit (`413`), strict JSON/ID schema validation, atomic temp+rename persistence, and resilient malformed-JSON isolation with negative acceptance tests.',
      GQ_005: 'Eliminated all hardcoded workstation absolute paths from `.wxs` via WiX preprocessor variables (`$(var.PayloadDir)`, `$(var.IconFile)`, `$(var.LicenseRtf)`), deleted disposable `.wixobj` intermediates after link, added portable `scripts/rebuild_windows_msis.mjs`, and added independent Windows Installer COM MSI table + Authenticode signature + post-install SHA-256 equivalence inspection.',
      GQ_006: 'Published `SHA256SUMS_ARCHIVE.txt` matching 100.0% of ZIP members (`N/N`), `DISTRIBUTION_MANIFEST_AND_EXCLUSION_MAP.md/.json` for v1.0.1-rc1, and external `EVOLUTION_V1_0_MANIFEST_RECONCILIATION_MAP.md/.json` accounting for 1,390/1,390 frozen v1.0 lines without altering v1.0.',
    },
    installerFrameworksEvaluated: [
      {
        framework: 'WiX Toolset v3.14.1 (.msi)',
        publisher: '.NET Foundation / WiX Toolset',
        licenseSpdx: 'MS-RL ($0 commercial/open-source)',
        outputFormat: 'Single-file Native Microsoft Windows Installer Database (.msi)',
        installerEngine: 'Microsoft digitally signed OS C:\\Windows\\System32\\msiexec.exe',
        benchBuildableNow: wix.available,
        verdict: 'SELECTED_PRIMARY_WINDOWS_INSTALLER_FRAMEWORK',
      },
      {
        framework: 'Inno Setup 6.7.3 (.exe)',
        publisher: 'jrsoftware.org',
        licenseSpdx: 'Inno Setup License (Modified BSD/zlib — $0)',
        outputFormat: 'Single-file Win32 GUI Setup (.exe)',
        installerEngine: 'Compiled Win32 Setup binary',
        benchBuildableNow: true,
        verdict: 'RECOMMENDED_SECONDARY_GUI_EXE_ALTERNATIVE',
      },
      {
        framework: 'NSIS 3.13 (.exe)',
        publisher: 'Nullsoft and Contributors',
        licenseSpdx: 'zlib/libpng, bzip2, CPLv1 ($0)',
        outputFormat: 'Single-file Win32 Setup (.exe)',
        installerEngine: 'NSIS scriptable stub',
        benchBuildableNow: true,
        verdict: 'EVALUATED_NOT_SELECTED_HIGHER_UNSIGNED_FP_RISK',
      },
      {
        framework: 'MSIX (Windows App Packaging)',
        publisher: 'Microsoft',
        licenseSpdx: 'Apache-2.0 / MIT SDK ($0); mandatory signing required',
        outputFormat: 'Containerized .msix',
        installerEngine: 'Windows App Installer',
        benchBuildableNow: false,
        verdict: 'EVALUATED_FUTURE_MICROSOFT_STORE_TARGET_REQUIRES_SIGNING',
      },
      {
        framework: 'Velopack (Squirrel Successor)',
        publisher: 'Velopack Contributors',
        licenseSpdx: 'MIT ($0)',
        outputFormat: 'Setup.exe + Delta .nupkg',
        installerEngine: '.NET / Rust bootstrapper',
        benchBuildableNow: false,
        verdict: 'EVALUATED_REQUIRES_DOTNET_SDK_AND_CODE_SIGNING',
      },
      {
        framework: 'Tauri v2 Native Bundlers',
        publisher: 'Tauri Programme',
        licenseSpdx: 'MIT OR Apache-2.0 ($0)',
        outputFormat: '.msi / .exe / .dmg / .deb / .AppImage',
        installerEngine: 'Rust native WebView host + WiX/NSIS',
        benchBuildableNow: false,
        verdict: 'MAINTAINED_CROSS_OS_DESKTOP_SCAFFOLD',
      },
    ],
    legitimateDistributionAndSigningCosts: {
      zeroUnauthorizedSpendEnforced: true,
      note: 'All v1.0.1-rc1 MSIs and EXEs remain unsigned (NotSigned) pending Founder authorization of paid Authenticode signing ($9.99/mo Microsoft Artifact Signing, $130-$300+/yr OV CA, $350-$1,200+/yr EV CA, or $19/$99 Microsoft Store).',
    },
  };
}

export function buildArchitectureEvaluationReport() {
  const wix = locateWixToolset();
  return {
    schemaVersion: '2.1.0',
    releaseCandidate: RELEASE_CANDIDATE_VERSION,
    evaluatedAtIso: new Date().toISOString(),
    governedBy: SHIELD_GOVERNOR_WORLD,
    canonicalSolnikIdentity: CANONICAL_SOLNIK_IDENTITY,
    offlineQualification: 'Offline-capable AFTER supported runtime prerequisites are installed (Windows 10/11 x64, Node.js >= 22.0.0 LTS, OS Microsoft Edge / Chrome WebView host). Not a self-contained zero-prerequisite bundle.',
    selectedUnifiedArchitecture: {
      primaryWebAndOfflineCore: 'Shared Three.js / Babylon.js WebGL2 Living Signature PWA (Cache-First Service Worker + Web App Manifest)',
      immediateWindowsInstallerDelivery: 'Official .NET Foundation WiX Toolset v3.14.1 (MS-RL) Single-File Microsoft Windows Installer (.msi) with Portable Preprocessor Sources + Hardened Win32 GUI Launcher (Node.js >= 22 version check, PE AssemblyInfo, asInvoker UAC Manifest, embedded .ico) + Bundled Local Parametric Manufacturing Engine in EVOLUTION Studio',
      crossOsDesktopTarget: 'Tauri v2 (MIT / Apache-2.0) with Electron (MIT) optional fallback scaffold',
      mobileNativeTarget: 'Capacitor v6 (MIT) mobile wrapper scaffold',
    },
    frameworksEvaluated: [
      { framework: 'Progressive Web App (PWA)', licenseSpdx: 'W3C Web Standards ($0)', benchBuildableNow: true, verdict: 'SELECTED_CORE_AND_IMMEDIATE_DELIVERY' },
      { framework: 'WiX Toolset v3.14.1 (.msi) + Hardened Win32 GUI Launcher', licenseSpdx: 'MS-RL + PROVADIA-ORIGINAL', benchBuildableNow: fs.existsSync(CSC_NET4_PATH) && wix.available, verdict: 'SELECTED_PRIMARY_VERIFIED_WINDOWS_MSI_INSTALLER' },
      { framework: 'Tauri v2', licenseSpdx: 'MIT OR Apache-2.0', benchBuildableNow: false, verdict: 'SELECTED_PRIMARY_CROSS_OS_DESKTOP_SCAFFOLD' },
      { framework: 'Capacitor v6', licenseSpdx: 'MIT', benchBuildableNow: false, verdict: 'SELECTED_PRIMARY_MOBILE_NATIVE_WRAPPER' },
      { framework: 'Electron', licenseSpdx: 'MIT', benchBuildableNow: false, verdict: 'OPTIONAL_FALLBACK_SCAFFOLD' },
      { framework: 'Flutter', licenseSpdx: 'BSD-3-Clause', benchBuildableNow: false, verdict: 'NOT_SELECTED_AVOIDS_DUPLICATING_3D_ENGINE' },
    ],
    paidOrUnavailablePlatformDisclosure: {
      zeroUnauthorizedSpendEnforced: true,
      windowsSmartScreen: 'Compiled WiX .msi installers are Authenticode-ready (`NotSigned`); establishing public SmartScreen publisher trust requires Microsoft Artifact Signing ($9.99/mo), OV/EV CA cert ($130-$1,200/yr), or Microsoft Store ($19/$99).',
      macOsAndIos: 'Requires Mac hardware + Xcode + Apple Developer Program ($99/yr).',
      androidStore: 'Requires JDK + Android SDK/Gradle + optional Google Play ($25 one-time).',
    },
  };
}

function buildOfflinePwaBundle({ appId, appName, shortName, version, sourceWebDir, iconSuite, pwaOutDir }) {
  copyDirRecursive(sourceWebDir, pwaOutDir);
  const iconsDir = path.join(pwaOutDir, 'icons');
  fs.mkdirSync(iconsDir, { recursive: true });
  for (const s of [16, 32, 48, 64, 128, 192, 256, 512]) {
    const srcPng = iconSuite[`png_${s}`];
    if (srcPng && fs.existsSync(srcPng)) {
      fs.copyFileSync(srcPng, path.join(iconsDir, `icon-${s}.png`));
    }
  }
  if (iconSuite.ico && fs.existsSync(iconSuite.ico)) {
    fs.copyFileSync(iconSuite.ico, path.join(pwaOutDir, 'favicon.ico'));
  }

  const webManifest = {
    id: `/${appId}/`,
    name: appName,
    short_name: shortName,
    description: `${appName} — Offline-capable (after Node.js 22+ setup) PROVADIA Living Signature interactive 3D application.`,
    start_url: './index.html',
    scope: './',
    display: 'standalone',
    orientation: 'any',
    background_color: '#060a14',
    theme_color: '#060a14',
    icons: [
      { src: './icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: './icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
  fs.writeFileSync(path.join(pwaOutDir, 'manifest.webmanifest'), JSON.stringify(webManifest, null, 2));

  const allFiles = walkRelativeFiles(pwaOutDir).filter((f) => f !== 'sw.js');
  const cacheName = `provadia-${appId}-v${version}`;
  const swCode = `// PROVADIA EVOLUTION Service Worker (${appName} v${version})
const CACHE_NAME = ${JSON.stringify(cacheName)};
const PRECACHE_URLS = [
${allFiles.filter((f) => f !== 'index.html').map((f) => `  './${f}',`).join('\n')}
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) return;
  // Network-first for HTML navigation so fresh per-launch session token is delivered when loopback server is up;
  // graceful cache fallback when completely offline!
  if (event.request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('/index.html')) {
    event.respondWith(
      fetch(event.request).then((resp) => {
        if (resp && resp.status === 200 && url.origin === self.location.origin) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', clone));
        }
        return resp;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        if (resp && resp.status === 200 && url.origin === self.location.origin) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
`;
  fs.writeFileSync(path.join(pwaOutDir, 'sw.js'), swCode, 'utf8');

  const indexPath = path.join(pwaOutDir, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  const headInject = `\n  <link rel="manifest" href="./manifest.webmanifest" />\n  <link rel="icon" href="./favicon.ico" />\n  <link rel="apple-touch-icon" href="./icons/icon-192.png" />\n`;
  if (!html.includes('manifest.webmanifest') && html.includes('</head>')) {
    html = html.replace('</head>', `${headInject}</head>`);
  }
  const swRegisterScript = `
  <script>
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then(() => {
        window.__PROVADIA_SW_REGISTERED__ = true;
        const el = document.getElementById('swPill');
        if (el) el.textContent = 'PWA SW: ACTIVE OFFLINE';
      }).catch((err) => {
        window.__PROVADIA_SW_ERROR__ = String(err);
      });
    }
  </script>
`;
  if (!html.includes('serviceWorker.register') && html.includes('</body>')) {
    html = html.replace('</body>', `${swRegisterScript}</body>`);
  }
  fs.writeFileSync(indexPath, html, 'utf8');
  return { pwaOutDir, precachedFilesCount: allFiles.length, cacheName };
}

/**
 * Generates Hardened Loopback App Server (GQ-001, GQ-002, GQ-004) + Ed25519 Signed Atomic Updater/Rollback (GQ-003)
 */
function writeLocalAppRuntimeAndUpdater({ runtimeDir, appId, appName, version, includeManufacturingBridge, trustedPublisherPubPem }) {
  fs.mkdirSync(runtimeDir, { recursive: true });
  fs.writeFileSync(path.join(runtimeDir, 'trusted_publisher_pub.pem'), trustedPublisherPubPem, 'utf8');

  const serverCode = `import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, '..');
const WEB_DIR = path.join(APP_ROOT, 'pwa');
const ENGINE_DIR = path.join(APP_ROOT, 'engine');
const SKILLS_DIR = path.join(ENGINE_DIR, 'skills');
const PROJECTS_DIR = path.join(APP_ROOT, 'user_projects');
const VERSION_FILE = path.join(APP_ROOT, 'version_manifest.json');
fs.mkdirSync(PROJECTS_DIR, { recursive: true });

// GQ-002: Enforce Node.js >= 22.0.0 runtime check
const nodeMajor = Number(String(process.versions.node || '0').split('.')[0]);
if (!Number.isFinite(nodeMajor) || nodeMajor < 22) {
  console.error(JSON.stringify({ event: 'RUNTIME_PREREQUISITE_ERROR', code: 'NODE_VERSION_UNSUPPORTED', detected: process.versions.node, required: '>=22.0.0' }));
  process.exit(5);
}

// GQ-004: Fresh per-launch 256-bit cryptographic session token (never persisted to static HTML on disk)
const SESSION_TOKEN = crypto.randomBytes(32).toString('hex');
const MAX_BODY_BYTES = 65536;
const SAFE_ID_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9_-]{1,63}$/;
const ALLOWED_DEPARTMENTS = new Set([
  'D01_LIVING_3D', 'D02_AI_OPTUNA_ONNX', 'D03_LIVING_ARCH',
  'D04_GLOBAL_SKILLS', 'D05_FREE_sovereignlocal4680_AI', 'D06_APP_FACTORY', 'D07_SHIELD_SOLNIK',
]);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
};

let manufacturingMod = null;
const mfgEnginePath = path.join(ENGINE_DIR, 'studio_manufacturing_engine.mjs');
if (${includeManufacturingBridge ? 'true' : 'false'} && fs.existsSync(mfgEnginePath)) {
  manufacturingMod = await import(pathToFileURL(mfgEnginePath).href);
}

function readVersion() {
  try { return JSON.parse(fs.readFileSync(VERSION_FILE, 'utf8')); } catch { return { appId: ${JSON.stringify(appId)}, version: ${JSON.stringify(version)} }; }
}

function isContainedPath(baseDir, candidatePath) {
  const absBase = path.resolve(baseDir);
  const absCand = path.resolve(candidatePath);
  return absCand.startsWith(absBase + path.sep);
}

function atomicWriteJson(targetPath, obj) {
  const tmpPath = targetPath + '.' + process.pid + '.' + crypto.randomBytes(6).toString('hex') + '.tmp';
  const data = JSON.stringify(obj, null, 2);
  fs.writeFileSync(tmpPath, data, 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

// GQ-004: Resilient listing — malformed JSON files never crash the server
function listProjectsSafe() {
  if (!fs.existsSync(PROJECTS_DIR)) return { projects: [], corruptedFiles: [] };
  const projects = [];
  const corruptedFiles = [];
  for (const fname of fs.readdirSync(PROJECTS_DIR)) {
    if (!fname.endsWith('.json')) continue;
    const fp = path.join(PROJECTS_DIR, fname);
    if (!isContainedPath(PROJECTS_DIR, fp)) continue;
    try {
      const stat = fs.statSync(fp);
      if (!stat.isFile() || stat.size > MAX_BODY_BYTES * 4) {
        corruptedFiles.push({ file: fname, reason: 'INVALID_FILE_OR_OVERSIZED' });
        continue;
      }
      const parsed = JSON.parse(fs.readFileSync(fp, 'utf8'));
      if (!parsed || typeof parsed !== 'object' || typeof parsed.id !== 'string' || !SAFE_ID_REGEX.test(parsed.id)) {
        corruptedFiles.push({ file: fname, reason: 'SCHEMA_INVALID' });
        continue;
      }
      projects.push(parsed);
    } catch {
      corruptedFiles.push({ file: fname, reason: 'MALFORMED_JSON' });
    }
  }
  projects.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  return { projects, corruptedFiles };
}

function sendJson(res, status, obj) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
  });
  res.end(JSON.stringify(obj));
}

function readBoundedJsonBody(req) {
  return new Promise((resolve, reject) => {
    const ct = String(req.headers['content-type'] || '').toLowerCase();
    if (!ct.includes('application/json')) {
      reject({ status: 415, code: 'CONTENT_TYPE_MUST_BE_JSON' });
      return;
    }
    let total = 0;
    const chunks = [];
    let aborted = false;
    req.on('data', (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        aborted = true;
        req.destroy();
        reject({ status: 413, code: 'PAYLOAD_TOO_LARGE', maxBytes: MAX_BODY_BYTES });
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (aborted) return;
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject({ status: 400, code: 'JSON_OBJECT_REQUIRED' });
          return;
        }
        resolve(parsed);
      } catch {
        reject({ status: 400, code: 'MALFORMED_JSON_BODY' });
      }
    });
    req.on('error', () => {
      if (!aborted) reject({ status: 400, code: 'REQUEST_STREAM_ERROR' });
    });
  });
}

function checkSessionAuth(req) {
  const provided = String(req.headers['x-provadia-session'] || '');
  if (provided.length !== SESSION_TOKEN.length) return false;
  return crypto.timingSafeEqual(Buffer.from(provided, 'utf8'), Buffer.from(SESSION_TOKEN, 'utf8'));
}

const requestedPort = Number(process.env.APP_PORT || 0);
const probeOnly = process.argv.includes('--probe-once');
let boundPort = 0;

const server = http.createServer(async (req, res) => {
  // GQ-004: Strict Host header validation prevents DNS rebinding
  const expectedHost = '127.0.0.1:' + boundPort;
  const hostHeader = String(req.headers.host || '').trim();
  if (hostHeader !== expectedHost) {
    sendJson(res, 403, { ok: false, code: 'INVALID_HOST_HEADER', expectedHost });
    return;
  }

  // GQ-004: Strict Origin validation on non-GET mutations prevents cross-origin localhost CSRF
  const originHeader = req.headers.origin;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const allowedOrigin = 'http://' + expectedHost;
    if (originHeader && originHeader !== allowedOrigin) {
      sendJson(res, 403, { ok: false, code: 'CROSS_ORIGIN_MUTATION_BLOCKED' });
      return;
    }
  }

  const urlObj = new URL(req.url || '/', 'http://' + expectedHost);

  // Public loopback health endpoint (non-sensitive metadata only)
  if (urlObj.pathname === '/api/health' && req.method === 'GET') {
    const vm = readVersion();
    sendJson(res, 200, {
      ok: true,
      appId: vm.appId,
      appName: ${JSON.stringify(appName)},
      version: vm.version,
      nodeVersion: process.versions.node,
      manufacturingBridgeAvailable: Boolean(manufacturingMod),
      offlineQualification: 'offline-capable after Node.js >= 22.0.0 LTS prerequisite setup',
      subscriptionRequired: false,
    });
    return;
  }

  // All operational /api/* endpoints require the per-launch X-PROVADIA-Session header
  if (urlObj.pathname.startsWith('/api/')) {
    if (!checkSessionAuth(req)) {
      sendJson(res, 401, { ok: false, code: 'SESSION_AUTHORIZATION_REQUIRED' });
      return;
    }
  }

  if (urlObj.pathname === '/api/projects' && req.method === 'GET') {
    const vm = readVersion();
    const { projects, corruptedFiles } = listProjectsSafe();
    sendJson(res, 200, { ok: true, version: vm.version, projects, corruptedFilesCount: corruptedFiles.length, corruptedFiles });
    return;
  }

  if (urlObj.pathname === '/api/projects' && req.method === 'POST') {
    try {
      const proj = await readBoundedJsonBody(req);
      const id = String(proj.id || ('proj_' + Date.now())).trim();
      if (!SAFE_ID_REGEX.test(id)) {
        sendJson(res, 400, { ok: false, code: 'INVALID_PROJECT_ID' });
        return;
      }
      const name = String(proj.name || 'PROVADIA Project').trim().slice(0, 120);
      if (name.length < 2) {
        sendJson(res, 400, { ok: false, code: 'INVALID_PROJECT_NAME' });
        return;
      }
      const dept = String(proj.department || 'D01_LIVING_3D');
      if (!ALLOWED_DEPARTMENTS.has(dept)) {
        sendJson(res, 400, { ok: false, code: 'INVALID_DEPARTMENT_ID' });
        return;
      }
      const pPath = path.join(PROJECTS_DIR, id + '.json');
      if (!isContainedPath(PROJECTS_DIR, pPath)) {
        sendJson(res, 400, { ok: false, code: 'PATH_CONTAINMENT_VIOLATION' });
        return;
      }
      const record = { id, name, department: dept, createdAt: new Date().toISOString() };
      atomicWriteJson(pPath, record);
      record.sha256 = crypto.createHash('sha256').update(fs.readFileSync(pPath)).digest('hex');
      sendJson(res, 201, { ok: true, project: record });
    } catch (err) {
      sendJson(res, err.status || 400, { ok: false, code: err.code || 'BAD_REQUEST' });
    }
    return;
  }

  if (urlObj.pathname === '/api/skills' && req.method === 'GET') {
    if (!manufacturingMod) {
      sendJson(res, 404, { ok: false, code: 'SKILLS_BRIDGE_NOT_IN_THIS_APP' });
      return;
    }
    sendJson(res, 200, manufacturingMod.runBoundedManufacturingAction({ action: 'inspect_bundled_skills', skillsDir: SKILLS_DIR }));
    return;
  }

  if (urlObj.pathname === '/api/manufacture/run' && req.method === 'POST') {
    if (!manufacturingMod) {
      sendJson(res, 404, { ok: false, code: 'MANUFACTURING_BRIDGE_NOT_IN_THIS_APP' });
      return;
    }
    try {
      const body = await readBoundedJsonBody(req);
      const action = String(body.action || '');
      const projectId = String(body.projectId || ('mfg_' + Date.now())).trim();
      if (!SAFE_ID_REGEX.test(projectId)) {
        sendJson(res, 400, { ok: false, code: 'INVALID_PROJECT_ID' });
        return;
      }
      const outDir = path.join(PROJECTS_DIR, 'manufactured', projectId);
      if (!isContainedPath(PROJECTS_DIR, outDir)) {
        sendJson(res, 400, { ok: false, code: 'PATH_CONTAINMENT_VIOLATION' });
        return;
      }
      const result = manufacturingMod.runBoundedManufacturingAction({
        action,
        approvedByOperator: body.approvedByOperator === true,
        params: body.params || {},
        outputDir: outDir,
        skillsDir: SKILLS_DIR,
      });
      if (!result.ok) {
        sendJson(res, 400, result);
        return;
      }
      if (action === 'manufacture_parametric_product') {
        const pm = result.packageManifest;
        const projRecord = {
          id: projectId,
          name: pm.productName,
          department: ALLOWED_DEPARTMENTS.has(pm.productCategory) ? pm.productCategory : 'D01_LIVING_3D',
          createdAt: pm.createdAtIso,
          manufacturedDir: 'manufactured/' + projectId,
          manufacturedGlbSha256: pm.filesSha256['model.glb'],
          manufacturedGlbBytes: pm.glbVerification.bytes,
          manufacturedGlbTriangles: pm.glbVerification.totalTriangles,
          safetyFactor: pm.computedPhysics.structuralSafetyFactor,
        };
        atomicWriteJson(path.join(PROJECTS_DIR, projectId + '.json'), projRecord);
        sendJson(res, 201, {
          ok: true,
          projectId,
          outputDir: 'user_projects/manufactured/' + projectId,
          glbBytes: pm.glbVerification.bytes,
          glbTriangles: pm.glbVerification.totalTriangles,
          glbNodes: pm.glbVerification.nodeCount,
          glbSha256: pm.filesSha256['model.glb'],
          massGrams: pm.computedPhysics.totalMassGrams,
          safetyFactor: pm.computedPhysics.structuralSafetyFactor,
          packageManifest: pm,
        });
        return;
      }
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, err.status || 400, { ok: false, code: err.code || 'MANUFACTURE_REQUEST_FAILED' });
    }
    return;
  }

  // Static PWA file serving with strict containment + per-launch session injection into index.html
  const rel = urlObj.pathname === '/' ? 'index.html' : urlObj.pathname.replace(/^\\/+/, '');
  const full = path.resolve(WEB_DIR, rel);
  if (!isContainedPath(WEB_DIR, full) && full !== path.join(WEB_DIR, 'index.html')) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(full).toLowerCase();
  if (full === path.join(WEB_DIR, 'index.html')) {
    const html = fs.readFileSync(full, 'utf8').replace('__PROVADIA_SESSION_TOKEN__', SESSION_TOKEN);
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
    });
    res.end(html);
    return;
  }
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
  });
  fs.createReadStream(full).pipe(res);
});

server.listen(requestedPort, '127.0.0.1', () => {
  boundPort = server.address().port;
  const readyMsg = {
    event: 'APP_SERVER_READY',
    appId: ${JSON.stringify(appId)},
    url: 'http://127.0.0.1:' + boundPort + '/',
    port: boundPort,
    nodeVersion: process.versions.node,
    sessionProtected: true,
    manufacturingBridgeAvailable: Boolean(manufacturingMod),
  };
  if (process.env.PROVADIA_EXPOSE_TEST_SESSION === '1') {
    readyMsg.sessionToken = SESSION_TOKEN;
  }
  console.log(JSON.stringify(readyMsg));
  if (probeOnly) {
    setTimeout(() => server.close(() => process.exit(0)), 150);
  }
});
`;
  fs.writeFileSync(path.join(runtimeDir, 'app_runtime_server.mjs'), serverCode, 'utf8');

  // GQ-003: Authenticated Ed25519 Signed, Complete-Membership, Path-Contained, Atomic Updater & Verified Rollback
  const updaterCode = `import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

function parseSemver(v) {
  const m = String(v || '').trim().match(/^(\\d+)\\.(\\d+)\\.(\\d+)(?:-([a-zA-Z0-9.-]+))?$/);
  if (!m) return null;
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), pre: m[4] || '' };
}

function compareSemver(aStr, bStr) {
  const a = parseSemver(aStr);
  const b = parseSemver(bStr);
  if (!a || !b) return null;
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  if (a.pre === b.pre) return 0;
  if (!a.pre && b.pre) return 1;
  if (a.pre && !b.pre) return -1;
  return a.pre.localeCompare(b.pre);
}

export function canonicalUpdateSigningPayload(manifest) {
  const sortedFiles = {};
  for (const k of Object.keys(manifest.filesSha256 || {}).sort()) {
    sortedFiles[k] = manifest.filesSha256[k];
  }
  return JSON.stringify({
    schemaVersion: manifest.schemaVersion || '2.0.0',
    appId: manifest.appId,
    targetVersion: manifest.targetVersion,
    issuedAtIso: manifest.issuedAtIso,
    filesSha256: sortedFiles,
  });
}

export function signUpdateManifest({ manifest, privateKeyPem }) {
  const canonical = canonicalUpdateSigningPayload(manifest);
  const sig = crypto.sign(null, Buffer.from(canonical, 'utf8'), privateKeyPem);
  return {
    ...manifest,
    signatureAlgorithm: 'Ed25519',
    signatureBase64: sig.toString('base64'),
  };
}

function isSafeRelativeManifestPath(rel) {
  if (typeof rel !== 'string' || rel.length === 0 || rel.length > 260) return false;
  if (rel.includes('\\0') || rel.includes('\\\\') || rel.startsWith('/') || /^[a-zA-Z]:/.test(rel)) return false;
  const segments = rel.split('/');
  for (const s of segments) {
    if (!s || s === '.' || s === '..') return false;
  }
  return true;
}

function walkRelativeNoSymlinks(rootDir, cur = rootDir, acc = []) {
  for (const e of fs.readdirSync(cur, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(cur, e.name);
    const lst = fs.lstatSync(full);
    if (lst.isSymbolicLink()) {
      throw Object.assign(new Error('Symlink forbidden in update payload'), { code: 'UPDATE_SYMLINK_FORBIDDEN', file: full });
    }
    if (e.isDirectory()) {
      walkRelativeNoSymlinks(rootDir, full, acc);
    } else if (e.isFile()) {
      acc.push(path.relative(rootDir, full).replace(/\\\\/g, '/'));
    }
  }
  return acc;
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

function atomicWriteJson(targetPath, obj) {
  const tmpPath = targetPath + '.' + process.pid + '.' + crypto.randomBytes(6).toString('hex') + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

/**
 * GQ-003 Hardened Update Engine:
 *  1. Verifies Ed25519 detached publisher signature against installed runtime/trusted_publisher_pub.pem.
 *  2. Verifies exact appId match and strict forward SemVer progression (targetVersion > currentVersion).
 *  3. Verifies every manifest path is strictly contained (no .., no absolute path, no backslash, no symlinks).
 *  4. Verifies COMPLETE 1:1 payload membership — rejects if ANY extra unlisted file exists in payload/ OR any listed file is missing.
 *  5. Verifies SHA-256 of EVERY payload file into an isolated atomic staging directory BEFORE touching live pwa/.
 *  6. Captures SHA-256 integrity manifest of the backup snapshot before applying the update.
 */
export function applyVerifiedUpdate({ installDir, updateBundleDir, trustedPublicKeyPath = null }) {
  const absInstall = path.resolve(installDir);
  const absUpdate = path.resolve(updateBundleDir);
  const curManifestPath = path.join(absInstall, 'version_manifest.json');
  const updManifestPath = path.join(absUpdate, 'update_manifest.json');
  const pubKeyPath = trustedPublicKeyPath ? path.resolve(trustedPublicKeyPath) : path.join(absInstall, 'runtime', 'trusted_publisher_pub.pem');

  if (!fs.existsSync(pubKeyPath)) return { ok: false, code: 'TRUSTED_PUBLISHER_KEY_MISSING' };
  if (!fs.existsSync(curManifestPath) || !fs.existsSync(updManifestPath)) return { ok: false, code: 'MANIFEST_MISSING' };

  const curManifest = JSON.parse(fs.readFileSync(curManifestPath, 'utf8'));
  const updManifest = JSON.parse(fs.readFileSync(updManifestPath, 'utf8'));
  const pubKeyPem = fs.readFileSync(pubKeyPath, 'utf8');

  // 1. Cryptographic Ed25519 Publisher Signature Verification
  if (updManifest.signatureAlgorithm !== 'Ed25519' || typeof updManifest.signatureBase64 !== 'string' || !updManifest.signatureBase64) {
    return { ok: false, code: 'UPDATE_SIGNATURE_MISSING_OR_INVALID' };
  }
  try {
    const canonical = canonicalUpdateSigningPayload(updManifest);
    const sigBuf = Buffer.from(updManifest.signatureBase64, 'base64');
    const verified = crypto.verify(null, Buffer.from(canonical, 'utf8'), pubKeyPem, sigBuf);
    if (!verified) return { ok: false, code: 'UPDATE_SIGNATURE_MISSING_OR_INVALID' };
  } catch {
    return { ok: false, code: 'UPDATE_SIGNATURE_MISSING_OR_INVALID' };
  }

  // 2. Product identity & strict forward SemVer validation
  if (updManifest.appId !== curManifest.appId) {
    return { ok: false, code: 'UPDATE_APP_ID_MISMATCH', expectedAppId: curManifest.appId, receivedAppId: updManifest.appId };
  }
  const semCmp = compareSemver(updManifest.targetVersion, curManifest.version);
  if (semCmp === null || semCmp <= 0) {
    return { ok: false, code: 'UPDATE_VERSION_DOWNGRADE_OR_REPLAY', currentVersion: curManifest.version, targetVersion: updManifest.targetVersion };
  }

  const payloadDir = path.join(absUpdate, 'payload');
  if (!fs.existsSync(payloadDir)) return { ok: false, code: 'UPDATE_PAYLOAD_DIR_MISSING' };

  // 3. Validate all manifest paths before touching filesystem
  const expectedEntries = Object.entries(updManifest.filesSha256 || {});
  if (expectedEntries.length === 0) return { ok: false, code: 'UPDATE_EMPTY_MANIFEST' };
  const expectedSet = new Set();
  for (const [rel] of expectedEntries) {
    if (!isSafeRelativeManifestPath(rel)) {
      return { ok: false, code: 'UPDATE_PATH_TRAVERSAL_BLOCKED', file: rel };
    }
    expectedSet.add(rel);
  }

  // 4. Complete payload membership check — reject ANY extra unlisted file or symlink in payload/
  let actualPayloadFiles;
  try {
    actualPayloadFiles = walkRelativeNoSymlinks(payloadDir);
  } catch (err) {
    return { ok: false, code: err.code || 'UPDATE_PAYLOAD_WALK_ERROR', file: err.file };
  }
  for (const actualRel of actualPayloadFiles) {
    if (!expectedSet.has(actualRel)) {
      return { ok: false, code: 'UPDATE_UNLISTED_PAYLOAD_FILE_BLOCKED', file: actualRel };
    }
  }

  // 5. Verify SHA-256 of EVERY file into atomic staging directory
  const stageDir = path.join(absInstall, '.update_stage_' + crypto.randomBytes(6).toString('hex'));
  try {
    fs.mkdirSync(stageDir, { recursive: true });
    for (const [rel, expectedHash] of expectedEntries) {
      const srcFile = path.resolve(payloadDir, rel);
      if (!srcFile.startsWith(payloadDir + path.sep) || !fs.existsSync(srcFile)) {
        return { ok: false, code: 'UPDATE_FILE_MISSING', file: rel };
      }
      const actualHash = sha256File(srcFile);
      if (actualHash !== expectedHash) {
        return { ok: false, code: 'UPDATE_SHA256_MISMATCH', file: rel, expectedHash, actualHash };
      }
      const dstFile = path.resolve(stageDir, rel);
      if (!dstFile.startsWith(stageDir + path.sep)) {
        return { ok: false, code: 'UPDATE_PATH_TRAVERSAL_BLOCKED', file: rel };
      }
      fs.mkdirSync(path.dirname(dstFile), { recursive: true });
      fs.copyFileSync(srcFile, dstFile);
    }

    // 6. Snapshot current release into rollback_backups/<version> with SHA-256 integrity manifest
    const backupDir = path.join(absInstall, 'rollback_backups', curManifest.version);
    fs.rmSync(backupDir, { recursive: true, force: true });
    copyDir(path.join(absInstall, 'pwa'), path.join(backupDir, 'pwa'));
    fs.copyFileSync(curManifestPath, path.join(backupDir, 'version_manifest.json'));
    const backupPwaFiles = walkRelativeNoSymlinks(path.join(backupDir, 'pwa'));
    const backupHashes = {};
    for (const rel of backupPwaFiles) {
      backupHashes[rel] = sha256File(path.join(backupDir, 'pwa', rel));
    }
    atomicWriteJson(path.join(backupDir, 'backup_integrity.json'), {
      backedUpVersion: curManifest.version,
      appId: curManifest.appId,
      createdAtIso: new Date().toISOString(),
      filesSha256: backupHashes,
    });

    // 7. Apply staged verified files cleanly into live pwa/
    copyDir(stageDir, path.join(absInstall, 'pwa'));
    const nextManifest = {
      ...curManifest,
      previousVersion: curManifest.version,
      version: updManifest.targetVersion,
      updatedAtIso: new Date().toISOString(),
      updateBundleSha256: sha256File(updManifestPath),
      verifiedPublisherSignatureAlg: 'Ed25519',
    };
    atomicWriteJson(curManifestPath, nextManifest);
    return { ok: true, previousVersion: curManifest.version, activeVersion: nextManifest.version, backupDir, verifiedFilesCount: expectedEntries.length };
  } finally {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
}

export function rollbackToPreviousVersion({ installDir }) {
  const absInstall = path.resolve(installDir);
  const curManifestPath = path.join(absInstall, 'version_manifest.json');
  const curManifest = JSON.parse(fs.readFileSync(curManifestPath, 'utf8'));
  const prev = curManifest.previousVersion;
  if (!prev) return { ok: false, code: 'NO_PREVIOUS_VERSION_BACKUP' };
  const backupDir = path.join(absInstall, 'rollback_backups', prev);
  const integrityPath = path.join(backupDir, 'backup_integrity.json');
  if (!fs.existsSync(backupDir) || !fs.existsSync(integrityPath)) {
    return { ok: false, code: 'BACKUP_INTEGRITY_MANIFEST_MISSING', backupDir };
  }

  // Verify SHA-256 of EVERY backed-up file before touching live pwa/
  const integrity = JSON.parse(fs.readFileSync(integrityPath, 'utf8'));
  for (const [rel, expectedHash] of Object.entries(integrity.filesSha256 || {})) {
    const fp = path.resolve(backupDir, 'pwa', rel);
    if (!fp.startsWith(path.join(backupDir, 'pwa') + path.sep) || !fs.existsSync(fp)) {
      return { ok: false, code: 'ROLLBACK_BACKUP_INTEGRITY_FAILED', file: rel, reason: 'MISSING' };
    }
    const actualHash = sha256File(fp);
    if (actualHash !== expectedHash) {
      return { ok: false, code: 'ROLLBACK_BACKUP_INTEGRITY_FAILED', file: rel, expectedHash, actualHash };
    }
  }

  // Atomic swap via temp backup of current pwa
  const pwaDir = path.join(absInstall, 'pwa');
  const swapOld = path.join(absInstall, '.pwa_pre_rollback_' + crypto.randomBytes(4).toString('hex'));
  fs.renameSync(pwaDir, swapOld);
  try {
    copyDir(path.join(backupDir, 'pwa'), pwaDir);
    const restored = JSON.parse(fs.readFileSync(path.join(backupDir, 'version_manifest.json'), 'utf8'));
    restored.rolledBackFrom = curManifest.version;
    restored.rolledBackAtIso = new Date().toISOString();
    atomicWriteJson(curManifestPath, restored);
    fs.rmSync(swapOld, { recursive: true, force: true });
    return { ok: true, rolledBackFrom: curManifest.version, activeVersion: restored.version };
  } catch (err) {
    if (!fs.existsSync(pwaDir) && fs.existsSync(swapOld)) fs.renameSync(swapOld, pwaDir);
    return { ok: false, code: 'ROLLBACK_SWAP_FAILED', error: String(err) };
  }
}
`;
  fs.writeFileSync(path.join(runtimeDir, 'updater.mjs'), updaterCode, 'utf8');
}

/**
 * Compiles Hardened Native Windows x64 GUI Launcher (<ExeBase>.exe) — GQ-002 Upgraded:
 *  - Verifies Node.js >= 22.0.0 BEFORE launching local server (both GUI MessageBox and --headless-probe JSON error)
 *  - /target:winexe (zero console flash), full PE AssemblyInfo, asInvoker UAC Manifest, original .ico
 *  - ZERO powershell.exe, ZERO cmd.exe, ZERO WScript.Shell
 */
function compileHardenedWindowsLauncher({ appId, appName, exeBase, version, iconIcoPath, payloadStageDir, windowsOutDir }) {
  if (!fs.existsSync(CSC_NET4_PATH)) {
    return { ok: false, code: 'CSC_COMPILER_UNAVAILABLE' };
  }
  fs.mkdirSync(windowsOutDir, { recursive: true });
  const srcDir = path.join(windowsOutDir, 'cs_src');
  fs.rmSync(srcDir, { recursive: true, force: true });
  fs.mkdirSync(srcDir, { recursive: true });

  const version4 = MSI_NUMERIC_VERSION;
  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<assembly manifestVersion="1.0" xmlns="urn:schemas-microsoft-com:asm.v1">
  <assemblyIdentity version="${version4}" name="PROVADIA.${exeBase}"/>
  <description>${xmlEscape(appName)} — PROVADIA Living Signature Desktop Application</description>
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v2">
    <security>
      <requestedPrivileges xmlns="urn:schemas-microsoft-com:asm.v3">
        <requestedExecutionLevel level="asInvoker" uiAccess="false" />
      </requestedPrivileges>
    </security>
  </trustInfo>
  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1">
    <application>
      <supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}" />
      <supportedOS Id="{1f676c76-80e1-4239-95bb-83d0f6d0da78}" />
    </application>
  </compatibility>
  <application xmlns="urn:schemas-microsoft-com:asm.v3">
    <windowsSettings>
      <dpiAware xmlns="http://schemas.microsoft.com/SMI/2005/WindowsSettings">true/pm</dpiAware>
      <dpiAwareness xmlns="http://schemas.microsoft.com/SMI/2016/WindowsSettings">PerMonitorV2</dpiAwareness>
    </windowsSettings>
  </application>
</assembly>
`;

  const launcherCs = `using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Text;
using System.Windows.Forms;

[assembly: AssemblyTitle("${appName}")]
[assembly: AssemblyDescription("${appName} — PROVADIA Living Signature Desktop Application (Requires Node.js >= 22 LTS)")]
[assembly: AssemblyConfiguration("ReleaseCandidate")]
[assembly: AssemblyCompany("PROVADIA EVOLUTION")]
[assembly: AssemblyProduct("${appName}")]
[assembly: AssemblyCopyright("Copyright (c) 2026 PROVADIA EVOLUTION")]
[assembly: AssemblyTrademark("PROVADIA")]
[assembly: AssemblyVersion("${version4}")]
[assembly: AssemblyFileVersion("${version4}")]

namespace ProvadiaDesktopHost {
  internal static class Program {
    private const int MIN_NODE_MAJOR = 22;

    private static string FindNodeExecutable(string appRoot) {
      string localAppData = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
      string programFiles = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
      string programFilesX86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);

      string[] canonicalCandidates = new string[] {
        Path.Combine(appRoot, "runtime", "node.exe"),
        Path.Combine(programFiles, "nodejs", "node.exe"),
        Path.Combine(programFilesX86, "nodejs", "node.exe"),
        Path.Combine(localAppData, "Programs", "nodejs", "node.exe")
      };
      foreach (string candidate in canonicalCandidates) {
        if (!string.IsNullOrEmpty(candidate) && File.Exists(candidate)) return Path.GetFullPath(candidate);
      }

      string pathEnv = Environment.GetEnvironmentVariable("PATH") ?? string.Empty;
      foreach (string entry in pathEnv.Split(Path.PathSeparator)) {
        if (string.IsNullOrWhiteSpace(entry)) continue;
        try {
          string probe = Path.Combine(entry.Trim(), "node.exe");
          if (File.Exists(probe)) return Path.GetFullPath(probe);
        } catch {}
      }
      return null;
    }

    private static bool CheckNodeVersion(string nodeExe, out string rawVersion, out int majorVersion) {
      rawVersion = "unknown";
      majorVersion = 0;
      try {
        var psi = new ProcessStartInfo();
        psi.FileName = nodeExe;
        psi.Arguments = "-v";
        psi.UseShellExecute = false;
        psi.RedirectStandardOutput = true;
        psi.RedirectStandardError = true;
        psi.CreateNoWindow = true;
        using (Process p = Process.Start(psi)) {
          if (p == null) return false;
          rawVersion = (p.StandardOutput.ReadToEnd() ?? string.Empty).Trim();
          p.WaitForExit(5000);
          string clean = rawVersion.StartsWith("v", StringComparison.OrdinalIgnoreCase) ? rawVersion.Substring(1) : rawVersion;
          string[] parts = clean.Split('.');
          if (parts.Length > 0 && int.TryParse(parts[0], out majorVersion)) {
            return majorVersion >= MIN_NODE_MAJOR;
          }
        }
      } catch {}
      return false;
    }

    private static string FindChromiumBrowser() {
      string programFiles = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
      string programFilesX86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
      string[] candidates = new string[] {
        Path.Combine(programFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"),
        Path.Combine(programFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
        Path.Combine(programFiles, "Google", "Chrome", "Application", "chrome.exe"),
        Path.Combine(programFilesX86, "Google", "Chrome", "Application", "chrome.exe")
      };
      foreach (string c in candidates) {
        if (!string.IsNullOrEmpty(c) && File.Exists(c)) return Path.GetFullPath(c);
      }
      return null;
    }

    private static string ExtractValidatedLoopbackUrl(string readyJsonLine) {
      if (string.IsNullOrEmpty(readyJsonLine)) return null;
      int idx = readyJsonLine.IndexOf("http://127.0.0.1:", StringComparison.Ordinal);
      if (idx < 0) return null;
      int end = readyJsonLine.IndexOf('"', idx);
      if (end <= idx) return null;
      string rawUrl = readyJsonLine.Substring(idx, end - idx);
      Uri parsed;
      if (!Uri.TryCreate(rawUrl, UriKind.Absolute, out parsed)) return null;
      if (!string.Equals(parsed.Scheme, "http", StringComparison.OrdinalIgnoreCase)) return null;
      if (!string.Equals(parsed.Host, "127.0.0.1", StringComparison.Ordinal)) return null;
      if (parsed.Port < 1024 || parsed.Port > 65535) return null;
      return parsed.AbsoluteUri;
    }

    private static void ShowError(string message, bool silent, string probeOutPath, string code) {
      if (silent && !string.IsNullOrEmpty(probeOutPath)) {
        string escaped = message.Replace("\\\\", "\\\\\\\\").Replace("\\"", "\\\\\\"").Replace("\\r", "").Replace("\\n", " ");
        File.WriteAllText(probeOutPath, "{\\"ok\\":false,\\"code\\":\\"" + code + "\\",\\"message\\":\\"" + escaped + "\\"}", Encoding.UTF8);
      }
      if (!silent) {
        MessageBox.Show(message, "${appName}", MessageBoxButtons.OK, MessageBoxIcon.Error);
      }
    }

    [STAThread]
    private static int Main(string[] args) {
      bool headlessProbe = false;
      string probeOutPath = null;
      for (int i = 0; i < args.Length; i++) {
        if (args[i] == "--headless-probe") {
          headlessProbe = true;
          if (i + 1 < args.Length && !args[i + 1].StartsWith("--", StringComparison.Ordinal)) {
            probeOutPath = Path.GetFullPath(args[++i]);
          }
        } else if (args[i] == "--version") {
          string verJson = "{\\"appId\\":\\"${appId}\\",\\"appName\\":\\"${appName}\\",\\"version\\":\\"${version}\\"}";
          if (i + 1 < args.Length && !args[i + 1].StartsWith("--", StringComparison.Ordinal)) {
            File.WriteAllText(Path.GetFullPath(args[++i]), verJson, Encoding.UTF8);
          }
          return 0;
        }
      }

      string appRoot = AppDomain.CurrentDomain.BaseDirectory;
      string serverScript = Path.Combine(appRoot, "runtime", "app_runtime_server.mjs");
      if (!File.Exists(serverScript)) {
        ShowError("Application runtime file not found:\\n" + serverScript, headlessProbe, probeOutPath, "RUNTIME_SCRIPT_MISSING");
        return 2;
      }

      string nodeExe = FindNodeExecutable(appRoot);
      if (nodeExe == null) {
        ShowError("${appName} requires Node.js >= 22.0.0 LTS (https://nodejs.org/) or a portable node.exe placed in runtime\\\\node.exe.", headlessProbe, probeOutPath, "NODE_RUNTIME_MISSING");
        return 4;
      }

      string detectedVer;
      int detectedMajor;
      if (!CheckNodeVersion(nodeExe, out detectedVer, out detectedMajor)) {
        ShowError("${appName} requires Node.js >= 22.0.0 LTS, but detected " + detectedVer + " at " + nodeExe + ".", headlessProbe, probeOutPath, "NODE_VERSION_TOO_OLD");
        return 5;
      }

      var psi = new ProcessStartInfo();
      psi.FileName = nodeExe;
      psi.Arguments = "\\"" + serverScript + "\\"" + (headlessProbe ? " --probe-once" : string.Empty);
      psi.WorkingDirectory = appRoot;
      psi.UseShellExecute = false;
      psi.RedirectStandardOutput = true;
      psi.RedirectStandardError = true;
      psi.CreateNoWindow = true;

      var stderrBuf = new StringBuilder();
      Process nodeProc = null;
      try {
        nodeProc = Process.Start(psi);
        if (nodeProc == null) {
          ShowError("Failed to launch local application server.", headlessProbe, probeOutPath, "SERVER_START_FAILED");
          return 3;
        }
        nodeProc.ErrorDataReceived += (sender, e) => {
          if (!string.IsNullOrEmpty(e.Data) && stderrBuf.Length < 4096) stderrBuf.AppendLine(e.Data);
        };
        nodeProc.BeginErrorReadLine();

        string firstLine = nodeProc.StandardOutput.ReadLine();
        string validatedUrl = ExtractValidatedLoopbackUrl(firstLine);
        if (string.IsNullOrEmpty(validatedUrl)) {
          ShowError("Local server did not report a valid 127.0.0.1 loopback endpoint.\\n" + stderrBuf.ToString(), headlessProbe, probeOutPath, "LOOPBACK_ENDPOINT_INVALID");
          return 3;
        }

        if (headlessProbe) {
          if (!string.IsNullOrEmpty(probeOutPath)) {
            File.WriteAllText(probeOutPath, firstLine, Encoding.UTF8);
          }
          nodeProc.WaitForExit(5000);
          return nodeProc.ExitCode;
        }

        string browser = FindChromiumBrowser();
        if (browser != null) {
          string profileDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "PROVADIA",
            "${exeBase}_WebViewProfile"
          );
          Directory.CreateDirectory(profileDir);
          var bpsi = new ProcessStartInfo();
          bpsi.FileName = browser;
          bpsi.Arguments = "--app=" + validatedUrl + " --user-data-dir=\\"" + profileDir + "\\" --window-size=1360,820 --no-first-run";
          bpsi.UseShellExecute = false;
          using (Process bProc = Process.Start(bpsi)) {
            if (bProc != null) bProc.WaitForExit();
          }
        } else {
          Process.Start(new ProcessStartInfo(validatedUrl) { UseShellExecute = true });
          nodeProc.WaitForExit();
        }
        return 0;
      } finally {
        try { if (nodeProc != null && !nodeProc.HasExited) nodeProc.Kill(); } catch {}
        if (nodeProc != null) nodeProc.Dispose();
      }
    }
  }
}
`;

  const manifestPath = path.join(srcDir, `${exeBase}.manifest`);
  const launcherCsPath = path.join(srcDir, `${exeBase}_Launcher.cs`);
  fs.writeFileSync(manifestPath, manifestXml, 'utf8');
  fs.writeFileSync(launcherCsPath, launcherCs, 'utf8');

  const launcherExe = path.join(payloadStageDir, `${exeBase}.exe`);
  execFileSync(
    CSC_NET4_PATH,
    [
      '/nologo',
      '/target:winexe',
      '/platform:x64',
      '/optimize+',
      '/reference:System.Windows.Forms.dll',
      `/win32icon:${iconIcoPath}`,
      `/win32manifest:${manifestPath}`,
      `/out:${launcherExe}`,
      launcherCsPath,
    ],
    { encoding: 'utf8' }
  );

  return {
    ok: fs.existsSync(launcherExe),
    launcherCsPath,
    manifestPath,
    launcherExe,
    launcherExeBytes: fs.statSync(launcherExe).size,
    launcherExeSha256: sha256File(launcherExe),
    subsystem: 'winexe',
    uacExecutionLevel: 'asInvoker',
    enforcesNode22Check: true,
    zeroPowerShellOrWScript: !launcherCs.includes('powershell') && !launcherCs.includes('WScript.Shell'),
    embeddedWin32Icon: iconIcoPath,
  };
}

/**
 * GQ-005 Portable WiX Toolset v3.14.1 .msi Compiler:
 *  - ZERO hardcoded workstation absolute paths inside `.wxs` (uses `$(var.PayloadDir)`, `$(var.IconFile)`, `$(var.LicenseRtf)`).
 *  - Cleans up disposable `.wixobj` & `.wixpdb` intermediates immediately after linking!
 */
function buildWixMsiInstaller({ appId, appName, exeBase, version, iconIcoPath, payloadStageDir, windowsOutDir }) {
  const wix = locateWixToolset();
  if (!wix.available) {
    return { ok: false, code: 'WIX_TOOLSET_UNAVAILABLE', expectedDir: wix.binDir };
  }

  const wixStageDir = path.join(windowsOutDir, 'wix_src');
  fs.rmSync(wixStageDir, { recursive: true, force: true });
  fs.mkdirSync(wixStageDir, { recursive: true });

  const licenseRtfPath = path.join(wixStageDir, 'LICENSE.rtf');
  const licenseRtf = `{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Segoe UI;}}\\fs20
\\b ${appName} v${version} — PROVADIA EVOLUTION\\b0\\par
\\par
Copyright (c) 2026 PROVADIA EVOLUTION. All rights reserved.\\par
Canonical Identity: PROVADIA Living Signature (https://provadiacoin.com).\\par
\\par
1. Runtime Prerequisites: Offline-capable after supported runtime prerequisites are present (Windows 10/11 x64, Node.js >= 22.0.0 LTS, and OS Microsoft Edge or Google Chrome WebView host).\\par
2. Per-User Sovereign Install: Installs per-user into your local profile with zero mandatory subscription and preserves user_projects during uninstallation.\\par
3. Open-Source Attribution: Uses .NET Foundation WiX Toolset v3.14.1 (MS-RL) and Three.js (MIT) documented in LICENSES.md.\\par
}`;
  fs.writeFileSync(licenseRtfPath, licenseRtf, 'utf8');

  const upgradeCode = STABLE_UPGRADE_CODES[appId] || deterministicGuid(`upgrade:${appId}`);
  const relFiles = walkRelativeFiles(payloadStageDir);

  const dirTree = { name: '', relPath: '', id: 'INSTALLFOLDER', files: [], subdirs: new Map() };
  let dirCounter = 0;
  for (const rel of relFiles) {
    const parts = rel.split('/');
    let node = dirTree;
    let curRel = '';
    for (let i = 0; i < parts.length - 1; i++) {
      const seg = parts[i];
      curRel = curRel ? `${curRel}/${seg}` : seg;
      if (!node.subdirs.has(seg)) {
        dirCounter += 1;
        node.subdirs.set(seg, {
          name: seg,
          relPath: curRel,
          id: `DIR_${String(dirCounter).padStart(3, '0')}`,
          files: [],
          subdirs: new Map(),
        });
      }
      node = node.subdirs.get(seg);
    }
    node.files.push({
      fileName: parts[parts.length - 1],
      relPathWin: parts.join('\\'),
    });
  }

  const componentIds = [];
  const componentBlocks = [];
  let fileCounter = 0;

  function renderDirectoryXml(node, indent) {
    const lines = [];
    for (const child of node.subdirs.values()) {
      lines.push(`${indent}<Directory Id="${child.id}" Name="${xmlEscape(child.name)}">`);
      lines.push(...renderDirectoryXml(child, `${indent}  `));
      lines.push(`${indent}</Directory>`);
    }
    return lines;
  }

  function buildComponentsForDir(node) {
    const compId = `CMP_${node.id}`;
    const compGuid = deterministicGuid(`comp:${appId}:${node.relPath || 'root'}`);
    componentIds.push(compId);

    // Portable WiX variable $(var.PayloadDir) — ZERO hardcoded workstation paths!
    const fileLines = node.files.map((f) => {
      fileCounter += 1;
      const fid = `FIL_${String(fileCounter).padStart(4, '0')}`;
      return `          <File Id="${fid}" Name="${xmlEscape(f.fileName)}" Source="$(var.PayloadDir)\\${xmlEscape(f.relPathWin)}" KeyPath="no" />`;
    });

    const removeFolderLine =
      node.id === 'INSTALLFOLDER'
        ? `          <RegistryValue Root="HKCU" Key="Software\\PROVADIA\\${xmlEscape(appId)}" Name="InstallFolder" Type="string" Value="[INSTALLFOLDER]" />\n          <RemoveFolder Id="RM_INSTALLFOLDER" Directory="INSTALLFOLDER" On="uninstall" />\n          <RemoveFolder Id="RM_VENDORFOLDER" Directory="ProvadiaVendorDir" On="uninstall" />`
        : `          <RemoveFolder Id="RM_${node.id}" Directory="${node.id}" On="uninstall" />`;

    componentBlocks.push(`      <DirectoryRef Id="${node.id}">
        <Component Id="${compId}" Guid="${compGuid}" Win64="yes">
          <RegistryValue Root="HKCU" Key="Software\\PROVADIA\\${xmlEscape(appId)}\\Components" Name="${compId}" Type="integer" Value="1" KeyPath="yes" />
${removeFolderLine}
${fileLines.join('\n')}
        </Component>
      </DirectoryRef>`);

    for (const child of node.subdirs.values()) {
      buildComponentsForDir(child);
    }
  }

  buildComponentsForDir(dirTree);

  const startMenuCompGuid = deterministicGuid(`comp:${appId}:startmenu`);
  const desktopCompGuid = deterministicGuid(`comp:${appId}:desktop`);
  componentIds.push('CMP_StartMenuShortcut', 'CMP_DesktopShortcut');

  const wxsXml = `<?xml version="1.0" encoding="UTF-8"?>
<Wix xmlns="http://schemas.microsoft.com/wix/2006/wi">
  <Product Id="*"
           Name="${xmlEscape(appName)}"
           Language="1033"
           Version="${MSI_NUMERIC_VERSION}"
           Manufacturer="PROVADIA EVOLUTION"
           UpgradeCode="${upgradeCode}">
    <Package InstallerVersion="500"
             Compressed="yes"
             InstallScope="perUser"
             Platform="x64"
             Manufacturer="PROVADIA EVOLUTION"
             Description="${xmlEscape(appName)} v${xmlEscape(version)} — Portable WiX v3.14.1 Windows Installer"
             Comments="Built with .NET Foundation WiX Toolset v3.14.1 (MS-RL). Portable preprocessor variables; zero hardcoded paths; zero PowerShell." />

    <MajorUpgrade DowngradeErrorMessage="A newer version of ${xmlEscape(appName)} is already installed."
                  AllowSameVersionUpgrades="yes" />
    <MediaTemplate EmbedCab="yes" CompressionLevel="high" />

    <Icon Id="AppIcon.ico" SourceFile="$(var.IconFile)" />
    <Property Id="ARPPRODUCTICON" Value="AppIcon.ico" />
    <Property Id="ARPHELPLINK" Value="https://provadiacoin.com" />
    <Property Id="ARPURLINFOABOUT" Value="https://provadiacoin.com" />
    <Property Id="ARPNOREPAIR" Value="yes" Secure="yes" />
    <Property Id="INSTALLFOLDER" Secure="yes">
      <RegistrySearch Id="FindSavedInstallFolder" Root="HKCU" Key="Software\\PROVADIA\\${xmlEscape(appId)}" Name="InstallFolder" Type="raw" Win64="yes" />
    </Property>
    <Property Id="WIXUI_INSTALLDIR" Value="INSTALLFOLDER" />
    <WixVariable Id="WixUILicenseRtf" Value="$(var.LicenseRtf)" />

    <Directory Id="TARGETDIR" Name="SourceDir">
      <Directory Id="LocalAppDataFolder">
        <Directory Id="ProvadiaVendorDir" Name="PROVADIA">
          <Directory Id="INSTALLFOLDER" Name="${xmlEscape(exeBase)}">
${renderDirectoryXml(dirTree, '            ').join('\n')}
          </Directory>
        </Directory>
      </Directory>
      <Directory Id="ProgramMenuFolder">
        <Directory Id="ApplicationProgramsFolder" Name="PROVADIA" />
      </Directory>
      <Directory Id="DesktopFolder" Name="Desktop" />
    </Directory>

${componentBlocks.join('\n\n')}

    <DirectoryRef Id="ApplicationProgramsFolder">
      <Component Id="CMP_StartMenuShortcut" Guid="${startMenuCompGuid}" Win64="yes">
        <Shortcut Id="StartMenuAppShortcut"
                  Name="${xmlEscape(appName)}"
                  Description="Launch ${xmlEscape(appName)} — PROVADIA Living Signature"
                  Target="[INSTALLFOLDER]${xmlEscape(exeBase)}.exe"
                  WorkingDirectory="INSTALLFOLDER"
                  Icon="AppIcon.ico" />
        <RemoveFolder Id="RM_ApplicationProgramsFolder" Directory="ApplicationProgramsFolder" On="uninstall" />
        <RegistryValue Root="HKCU" Key="Software\\PROVADIA\\${xmlEscape(appId)}\\Shortcuts" Name="StartMenu" Type="integer" Value="1" KeyPath="yes" />
      </Component>
    </DirectoryRef>

    <DirectoryRef Id="DesktopFolder">
      <Component Id="CMP_DesktopShortcut" Guid="${desktopCompGuid}" Win64="yes">
        <Shortcut Id="DesktopAppShortcut"
                  Name="${xmlEscape(appName)}"
                  Description="Launch ${xmlEscape(appName)} — PROVADIA Living Signature"
                  Target="[INSTALLFOLDER]${xmlEscape(exeBase)}.exe"
                  WorkingDirectory="INSTALLFOLDER"
                  Icon="AppIcon.ico" />
        <RegistryValue Root="HKCU" Key="Software\\PROVADIA\\${xmlEscape(appId)}\\Shortcuts" Name="Desktop" Type="integer" Value="1" KeyPath="yes" />
      </Component>
    </DirectoryRef>

    <Feature Id="MainApplicationFeature" Title="${xmlEscape(appName)}" Level="1">
${componentIds.map((id) => `      <ComponentRef Id="${id}" />`).join('\n')}
    </Feature>

    <UIRef Id="WixUI_InstallDir" />
    <UIRef Id="WixUI_ErrorProgressText" />
  </Product>
</Wix>
`;

  const wxsPath = path.join(wixStageDir, `${exeBase}_Installer.wxs`);
  const wixobjPath = path.join(wixStageDir, `${exeBase}_Installer.wixobj`);
  const versionSlug = version.replace(/[^a-zA-Z0-9]+/g, '_');
  const msiName = `${exeBase}_v${versionSlug}_x64.msi`;
  const msiPath = path.join(windowsOutDir, msiName);
  fs.writeFileSync(wxsPath, wxsXml, 'utf8');

  // Remove any legacy v1_0_0 MSI files from windowsOutDir in RC1
  for (const f of fs.readdirSync(windowsOutDir)) {
    if (f.endsWith('.msi') && f !== msiName) fs.rmSync(path.join(windowsOutDir, f), { force: true });
  }

  execFileSync(
    wix.candlePath,
    [
      '-nologo',
      '-arch', 'x64',
      '-ext', wix.wixUiExtPath,
      `-dPayloadDir=${payloadStageDir}`,
      `-dIconFile=${iconIcoPath}`,
      `-dLicenseRtf=${licenseRtfPath}`,
      '-out', wixobjPath,
      wxsPath,
    ],
    { encoding: 'utf8', cwd: wixStageDir }
  );

  execFileSync(
    wix.lightPath,
    ['-nologo', '-ext', wix.wixUiExtPath, '-sice:ICE91', '-out', msiPath, wixobjPath],
    { encoding: 'utf8', cwd: wixStageDir }
  );

  // GQ-005 & GQ-006: Clean up disposable compiler intermediates immediately
  if (fs.existsSync(wixobjPath)) fs.rmSync(wixobjPath, { force: true });
  const wixpdbPath = msiPath.replace(/\.msi$/i, '.wixpdb');
  if (fs.existsSync(wixpdbPath)) fs.rmSync(wixpdbPath, { force: true });

  return {
    ok: fs.existsSync(msiPath),
    framework: 'WiX Toolset v3.14.1 (MS-RL)',
    portableWxsZeroAbsolutePaths: !/[A-Za-z]:\\/.test(wxsXml),
    wxsPath,
    msiPath,
    msiName,
    msiBytes: fs.statSync(msiPath).size,
    msiSha256: sha256File(msiPath),
    upgradeCode,
    installScope: 'perUser',
    packagedFilesCount: relFiles.length,
    embeddedWin32Icon: iconIcoPath,
  };
}

function generateCrossOsScaffolds({ appId, appName, bundleIdentifier, version, outDir }) {
  const tauriDir = path.join(outDir, 'tauri_v2', 'src-tauri');
  fs.mkdirSync(path.join(tauriDir, 'src'), { recursive: true });
  fs.writeFileSync(path.join(tauriDir, 'tauri.conf.json'), JSON.stringify({
    $schema: 'https://schema.tauri.app/config/2',
    productName: appName,
    version,
    identifier: bundleIdentifier,
    build: { frontendDist: '../../pwa' },
    app: {
      windows: [{ title: `${appName} — PROVADIA Living Signature`, width: 1360, height: 820, resizable: true }],
      security: { csp: "default-src 'self' 'unsafe-inline' blob: data:; connect-src 'self' http://127.0.0.1:*" },
    },
    bundle: { active: true, targets: ['msi', 'nsis', 'dmg', 'appimage', 'deb'], icon: ['../../pwa/favicon.ico', '../../pwa/icons/icon-512.png'] },
  }, null, 2));
  fs.writeFileSync(path.join(tauriDir, 'Cargo.toml'), `[package]\nname = "${appId}"\nversion = "1.0.1"\nedition = "2021"\nlicense = "MIT OR Apache-2.0"\n\n[dependencies]\ntauri = { version = "2", features = [] }\n`);
  fs.writeFileSync(path.join(tauriDir, 'src', 'main.rs'), `#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]\nfn main() {\n    tauri::Builder::default().run(tauri::generate_context!()).expect("error running ${appName}");\n}\n`);

  const elecDir = path.join(outDir, 'electron_fallback');
  fs.mkdirSync(elecDir, { recursive: true });
  fs.writeFileSync(path.join(elecDir, 'package.json'), JSON.stringify({
    name: `${appId}-electron`,
    version,
    main: 'main.cjs',
    license: 'MIT',
    scripts: { start: 'electron .' },
    devDependencies: { electron: '^33.0.0' },
  }, null, 2));
  fs.writeFileSync(path.join(elecDir, 'main.cjs'), `const { app, BrowserWindow } = require('electron');\nconst path = require('path');\napp.whenReady().then(() => {\n  const win = new BrowserWindow({ width: 1360, height: 820, backgroundColor: '#050811', title: '${appName}', webPreferences: { contextIsolation: true, nodeIntegration: false } });\n  win.loadFile(path.join(__dirname, '..', 'pwa', 'index.html'));\n});\n`);

  const capDir = path.join(outDir, 'capacitor_mobile');
  fs.mkdirSync(path.join(capDir, 'android', 'app', 'src', 'main'), { recursive: true });
  fs.mkdirSync(path.join(capDir, 'ios', 'App', 'App'), { recursive: true });
  fs.writeFileSync(path.join(capDir, 'capacitor.config.json'), JSON.stringify({
    appId: bundleIdentifier,
    appName,
    webDir: '../pwa',
    bundledWebRuntime: false,
    server: { androidScheme: 'https' },
  }, null, 2));
  fs.writeFileSync(path.join(capDir, 'android', 'app', 'src', 'main', 'AndroidManifest.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="${bundleIdentifier}">\n  <application android:label="${appName}" android:hardwareAccelerated="true" android:usesCleartextTraffic="false" />\n</manifest>\n`);
  fs.writeFileSync(path.join(capDir, 'ios', 'App', 'App', 'Info.plist'), `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict><key>CFBundleDisplayName</key><string>${appName}</string><key>CFBundleIdentifier</key><string>${bundleIdentifier}</string><key>CFBundleShortVersionString</key><string>${version}</string></dict></plist>\n`);

  return {
    tauriConfig: path.join(tauriDir, 'tauri.conf.json'),
    electronMain: path.join(elecDir, 'main.cjs'),
    capacitorConfig: path.join(capDir, 'capacitor.config.json'),
  };
}

export function manufactureCrossPlatformApp({
  appId,
  appName,
  shortName = appName,
  exeBase,
  bundleIdentifier,
  version = RELEASE_CANDIDATE_VERSION,
  sourceWebDir,
  iconSuite,
  outDir,
  includeManufacturingBridge = false,
  trustedPublisherPubPem,
}) {
  const absOut = path.resolve(outDir);
  fs.mkdirSync(absOut, { recursive: true });

  // 1. Offline-First PWA
  const pwaOutDir = path.join(absOut, 'pwa');
  fs.rmSync(pwaOutDir, { recursive: true, force: true });
  const pwa = buildOfflinePwaBundle({ appId, appName, shortName, version, sourceWebDir, iconSuite, pwaOutDir });

  // 2. Windows Payload Stage + Optional Self-Contained Parametric Manufacturing Engine (GQ-001)
  const winOutDir = path.join(absOut, 'windows_installer');
  const payloadStageDir = path.join(winOutDir, 'payload');
  fs.rmSync(payloadStageDir, { recursive: true, force: true });
  copyDirRecursive(pwaOutDir, path.join(payloadStageDir, 'pwa'));
  writeLocalAppRuntimeAndUpdater({
    runtimeDir: path.join(payloadStageDir, 'runtime'),
    appId,
    appName,
    version,
    includeManufacturingBridge,
    trustedPublisherPubPem,
  });

  if (includeManufacturingBridge) {
    const engineDst = path.join(payloadStageDir, 'engine');
    fs.mkdirSync(engineDst, { recursive: true });
    fs.copyFileSync(path.join(PKG_ROOT, 'src', 'glb_writer.mjs'), path.join(engineDst, 'glb_writer.mjs'));
    fs.copyFileSync(path.join(PKG_ROOT, 'src', 'studio_manufacturing_engine.mjs'), path.join(engineDst, 'studio_manufacturing_engine.mjs'));
    const skillsDst = path.join(engineDst, 'skills');
    fs.mkdirSync(skillsDst, { recursive: true });
    for (const srcSkillRoot of [path.join(PKG_ROOT, 'skills'), path.join(PKG_ROOT, 'skills_imported')]) {
      if (!fs.existsSync(srcSkillRoot)) continue;
      for (const entry of fs.readdirSync(srcSkillRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const md = path.join(srcSkillRoot, entry.name, 'SKILL.md');
        if (fs.existsSync(md)) {
          fs.mkdirSync(path.join(skillsDst, entry.name), { recursive: true });
          fs.copyFileSync(md, path.join(skillsDst, entry.name, 'SKILL.md'));
        }
      }
    }
  }

  const versionManifest = {
    schemaVersion: '2.1.0',
    appId,
    appName,
    version,
    bundleIdentifier,
    installerFramework: 'WiX Toolset v3.14.1 (MS-RL)',
    manufacturingBridgeBundled: includeManufacturingBridge,
    offlineQualification: 'Offline-capable after Node.js >= 22.0.0 LTS prerequisite setup',
    livingSignatureCompliant: true,
    canonicalSolnikPreserved: CANONICAL_SOLNIK_IDENTITY,
    subscriptionRequired: false,
    builtAtIso: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(payloadStageDir, 'version_manifest.json'), JSON.stringify(versionManifest, null, 2));

  const launcher = compileHardenedWindowsLauncher({
    appId,
    appName,
    exeBase,
    version,
    iconIcoPath: iconSuite.ico,
    payloadStageDir,
    windowsOutDir: winOutDir,
  });

  const msi = buildWixMsiInstaller({
    appId,
    appName,
    exeBase,
    version,
    iconIcoPath: iconSuite.ico,
    payloadStageDir,
    windowsOutDir: winOutDir,
  });

  const windowsBinaries = {
    ok: launcher.ok && msi.ok,
    installerFramework: msi.framework,
    portableWxsZeroAbsolutePaths: msi.portableWxsZeroAbsolutePaths,
    msiPath: msi.msiPath,
    msiName: msi.msiName,
    msiBytes: msi.msiBytes,
    msiSha256: msi.msiSha256,
    upgradeCode: msi.upgradeCode,
    wxsPath: msi.wxsPath,
    launcherExe: launcher.launcherExe,
    launcherExeBytes: launcher.launcherExeBytes,
    launcherExeSha256: launcher.launcherExeSha256,
    launcherCsPath: launcher.launcherCsPath,
    launcherManifestPath: launcher.manifestPath,
    zeroPowerShellOrWScript: launcher.zeroPowerShellOrWScript,
    enforcesNode22Check: launcher.enforcesNode22Check,
    embeddedWin32Icon: iconSuite.ico,
  };

  const crossOs = generateCrossOsScaffolds({ appId, appName, bundleIdentifier, version, outDir: absOut });

  const buildManifest = {
    schemaVersion: '2.1.0',
    factoryVersion: APP_FACTORY_VERSION,
    appId,
    appName,
    version,
    bundleIdentifier,
    manufacturingBridgeBundled: includeManufacturingBridge,
    pwa: { dir: path.relative(PKG_ROOT, pwaOutDir).replace(/\\/g, '/'), precachedFilesCount: pwa.precachedFilesCount, cacheName: pwa.cacheName },
    windowsNative: {
      ok: windowsBinaries.ok,
      installerFramework: windowsBinaries.installerFramework,
      portableWxsZeroAbsolutePaths: windowsBinaries.portableWxsZeroAbsolutePaths,
      msiInstaller: path.relative(PKG_ROOT, windowsBinaries.msiPath).replace(/\\/g, '/'),
      msiBytes: windowsBinaries.msiBytes,
      msiSha256: windowsBinaries.msiSha256,
      upgradeCode: windowsBinaries.upgradeCode,
      launcherExe: path.relative(PKG_ROOT, windowsBinaries.launcherExe).replace(/\\/g, '/'),
      launcherExeBytes: windowsBinaries.launcherExeBytes,
      launcherExeSha256: windowsBinaries.launcherExeSha256,
      zeroPowerShellOrWScript: windowsBinaries.zeroPowerShellOrWScript,
      enforcesNode22Check: windowsBinaries.enforcesNode22Check,
      uacExecutionLevel: 'asInvoker',
      subsystem: 'winexe',
    },
    crossOsScaffolds: {
      tauriV2: path.relative(PKG_ROOT, crossOs.tauriConfig).replace(/\\/g, '/'),
      electronFallback: path.relative(PKG_ROOT, crossOs.electronMain).replace(/\\/g, '/'),
      capacitorMobile: path.relative(PKG_ROOT, crossOs.capacitorConfig).replace(/\\/g, '/'),
    },
  };
  const manifestPath = path.join(absOut, 'app_factory_manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(buildManifest, null, 2));
  return { ok: windowsBinaries.ok, manifestPath, buildManifest, pwaOutDir, winOutDir, windowsBinaries };
}
