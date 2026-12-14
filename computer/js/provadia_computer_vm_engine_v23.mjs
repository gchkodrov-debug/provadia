/**
 * PROVADIA — FILE 298 (v23.0.0-rc1): THE COMPUTER INSIDE THE WEBSITE
 * BROWSER LINUX VM ENGINE (v86 BSD-2-Clause + xterm.js MIT + Alpine x86 + IndexedDB 9p)
 * ====================================================================================
 * Pure Browser ES Module · Zero external CDN · Zero CheerpX · Zero Server Compute ($0.00).
 *
 * Standing Fences:
 *  - ZERO network NIC / ZERO network_relay_url inside the VM (strict Sandbox Wall).
 *  - ZERO access from VM to localStorage, cookies, wallets, Chain 777111, or VPS APIs.
 *  - Persists /home/citizen (VirtIO-9p host9p root) atomically to IndexedDB
 *    (`provadia_computer_fs_v23`) so citizen files survive true Airplane Mode reloads.
 *  - Exposes `window.PROVADIA_COMPUTER_V23` for UI & automated E2E verification.
 */

export const COMPUTER_VM_VERSION = '23.0.0-rc1';
export const COMPUTER_DB_NAME = 'provadia_computer_fs_v23';
export const COMPUTER_DB_STORE = 'citizen_files';
export const COMPUTER_CACHE_NAME = 'provadia-computer-v23-0';

export const DEFAULT_VM_ASSETS = Object.freeze({
  v86ScriptUrl: '/computer/assets/libv86.js',
  wasmUrl: '/computer/assets/v86.wasm',
  seabiosUrl: '/computer/assets/seabios.bin',
  vgabiosUrl: '/computer/assets/vgabios.bin',
  kernelUrl: '/computer/assets/vmlinuz-virt',
  initrdUrl: '/computer/assets/provadia-rootfs.cpio.gz',
  cmdline: 'console=ttyS0 rw quiet loglevel=3 rdinit=/init',
  memorySizeBytes: 128 * 1024 * 1024,
  vgaMemorySizeBytes: 2 * 1024 * 1024,
});

const S_IFMT = 0xf000;
const S_IFDIR = 0x4000;
const S_IFREG = 0x8000;
const MAX_PERSIST_FILE_BYTES = 16 * 1024 * 1024;
const MAX_BUFFER_CHARS = 120_000;

// ── IndexedDB Persistence Layer (`provadia_computer_fs_v23`) ─────────────────
function openCitizenDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('INDEXEDDB_UNAVAILABLE'));
      return;
    }
    const req = indexedDB.open(COMPUTER_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(COMPUTER_DB_STORE)) {
        db.createObjectStore(COMPUTER_DB_STORE, { keyPath: 'path' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('INDEXEDDB_OPEN_FAILED'));
  });
}

async function idbGetAllFiles() {
  try {
    const db = await openCitizenDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(COMPUTER_DB_STORE, 'readonly');
      const req = tx.objectStore(COMPUTER_DB_STORE).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? req.result : [];
        resolve(rows.map((r) => ({
          path: normalize9pPath(r.path),
          bytes: r.bytes instanceof Uint8Array ? r.bytes : new Uint8Array(r.bytes || []),
          mtime: Number(r.mtime || Date.now()),
        })).filter((r) => r.path && r.path !== '/'));
      };
      req.onerror = () => reject(req.error);
    });
  } catch (_) {
    return [];
  }
}

async function idbReplaceAllFiles(files) {
  try {
    const db = await openCitizenDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(COMPUTER_DB_STORE, 'readwrite');
      const store = tx.objectStore(COMPUTER_DB_STORE);
      store.clear();
      for (const f of files) {
        if (!f || !f.path || f.path === '/') continue;
        store.put({
          path: normalize9pPath(f.path),
          bytes: f.bytes instanceof Uint8Array ? f.bytes : new Uint8Array(f.bytes || []),
          mtime: Number(f.mtime || Date.now()),
        });
      }
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch (_) {
    return false;
  }
}

async function idbClearAllFiles() {
  try {
    const db = await openCitizenDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(COMPUTER_DB_STORE, 'readwrite');
      tx.objectStore(COMPUTER_DB_STORE).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch (_) {
    return false;
  }
}

function normalize9pPath(p) {
  let clean = String(p || '').replace(/\\/g, '/').replace(/\/+/g, '/').trim();
  if (!clean.startsWith('/')) clean = '/' + clean;
  if (clean.length > 1 && clean.endsWith('/')) clean = clean.slice(0, -1);
  return clean;
}

function stripAnsi(str) {
  return String(str || '').replace(/\x1b\[[0-9;?]*[ -/]*[@-~]/g, '').replace(/\r/g, '');
}

// ── Dynamic Script / Constructor Loaders (Self-Hosted Only) ──────────────────
function loadScriptOnce(src) {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') { reject(new Error('NO_DOM')); return; }
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing && existing.dataset.loaded === '1') { resolve(true); return; }
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => reject(new Error(`SCRIPT_LOAD_FAILED:${src}`)), { once: true });
      return;
    }
    const sc = document.createElement('script');
    sc.src = src;
    sc.async = true;
    sc.addEventListener('load', () => { sc.dataset.loaded = '1'; resolve(true); }, { once: true });
    sc.addEventListener('error', () => reject(new Error(`SCRIPT_LOAD_FAILED:${src}`)), { once: true });
    document.head.appendChild(sc);
  });
}

async function resolveV86Constructor(scriptUrl) {
  if (typeof window === 'undefined') throw new Error('BROWSER_REQUIRED');
  if (typeof window.V86 === 'function') return window.V86;
  if (typeof window.V86Starter === 'function') return window.V86Starter;
  await loadScriptOnce(scriptUrl);
  const ctor = window.V86 || window.V86Starter;
  if (typeof ctor !== 'function') throw new Error('V86_CONSTRUCTOR_NOT_FOUND');
  return ctor;
}

async function resolveTerminalConstructor() {
  if (typeof window === 'undefined') return null;
  if (typeof window.Terminal === 'function') return window.Terminal;
  if (typeof window.xterm?.Terminal === 'function') return window.xterm.Terminal;
  try {
    const mod = await import('/computer/vendor/xterm.mjs');
    if (typeof mod?.Terminal === 'function') return mod.Terminal;
  } catch (_) {}
  try {
    await loadScriptOnce('/computer/vendor/xterm.js');
    return window.Terminal || window.xterm?.Terminal || null;
  } catch (_) {
    return null;
  }
}

async function checkOfflineCacheReady() {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(COMPUTER_CACHE_NAME);
    const keys = await cache.keys();
    const urls = keys.map((k) => k.url);
    const hasKernel = urls.some((u) => u.includes('vmlinuz-virt'));
    const hasRootfs = urls.some((u) => u.includes('provadia-rootfs.cpio.gz'));
    const hasWasm = urls.some((u) => u.includes('v86.wasm'));
    return hasKernel && hasRootfs && hasWasm;
  } catch (_) {
    return false;
  }
}

// ── VirtIO-9p Tree Seeding & Extraction Helpers ──────────────────────────────
function ensure9pParentDirs(emulator, filePath) {
  const fs9p = emulator?.fs9p;
  if (!fs9p || typeof fs9p.SearchPath !== 'function' || typeof fs9p.CreateDirectory !== 'function') return;
  const parts = normalize9pPath(filePath).split('/').filter(Boolean);
  parts.pop(); // drop filename
  let curPath = '';
  let parentIdx = 0; // root inode is 0
  for (const seg of parts) {
    curPath += '/' + seg;
    const found = fs9p.SearchPath(curPath);
    if (found && found.id >= 0) {
      parentIdx = found.id;
    } else {
      try {
        parentIdx = fs9p.CreateDirectory(seg, parentIdx);
      } catch (_) {
        break;
      }
    }
  }
}

async function seedIndexedDbInto9p(emulator, files) {
  if (!emulator || !Array.isArray(files) || !files.length) return 0;
  let seeded = 0;
  for (const f of files) {
    try {
      const p = normalize9pPath(f.path);
      if (!p || p === '/' || p.startsWith('/proc') || p.startsWith('/sys')) continue;
      ensure9pParentDirs(emulator, p);
      if (typeof emulator.create_file === 'function') {
        await emulator.create_file(p, f.bytes);
        seeded += 1;
      }
    } catch (_) {}
  }
  return seeded;
}

async function extract9pRegularFiles(emulator) {
  const fs9p = emulator?.fs9p;
  if (!fs9p) return [];
  const results = [];
  const visited = new Set();

  async function walkDir(dirPath) {
    if (visited.has(dirPath)) return;
    visited.add(dirPath);
    let entries = null;
    try {
      if (typeof fs9p.read_dir === 'function') {
        entries = fs9p.read_dir(dirPath);
      } else if (typeof fs9p.SearchPath === 'function') {
        const info = fs9p.SearchPath(dirPath);
        const inode = info && info.id >= 0 ? fs9p.inodes?.[info.id] : null;
        if (inode && inode.direntries) {
          entries = Array.from(inode.direntries.keys());
        }
      }
    } catch (_) {
      entries = null;
    }
    if (!Array.isArray(entries)) return;

    for (const name of entries) {
      if (!name || name === '.' || name === '..') continue;
      const childPath = dirPath === '/' ? `/${name}` : `${dirPath}/${name}`;
      if (childPath.startsWith('/proc') || childPath.startsWith('/sys') || childPath.startsWith('/dev')) continue;

      let mode = 0;
      let mtime = Date.now();
      let size = 0;
      try {
        const info = fs9p.SearchPath?.(childPath);
        const inode = info && info.id >= 0 ? fs9p.inodes?.[info.id] : null;
        if (!inode) continue;
        mode = Number(inode.mode || 0);
        mtime = Number(inode.mtime ? inode.mtime * 1000 : Date.now());
        size = Number(inode.size || 0);
      } catch (_) {
        continue;
      }

      const ftype = mode & S_IFMT;
      if (ftype === S_IFDIR) {
        await walkDir(childPath);
      } else if (ftype === S_IFREG && size <= MAX_PERSIST_FILE_BYTES) {
        try {
          let bytes = null;
          if (typeof emulator.read_file === 'function') {
            bytes = await emulator.read_file(childPath);
          } else if (typeof fs9p.read_file === 'function') {
            bytes = await fs9p.read_file(childPath);
          }
          if (bytes) {
            const u8 = bytes instanceof Uint8Array ? new Uint8Array(bytes) : new Uint8Array(bytes);
            results.push({ path: normalize9pPath(childPath), bytes: u8, mtime });
          }
        } catch (_) {}
      }
    }
  }

  await walkDir('/');
  return results;
}

// ── Main Browser Linux VM Engine Factory ─────────────────────────────────────
export function createProvadiaComputerVmV23(options = {}) {
  const assets = { ...DEFAULT_VM_ASSETS, ...(options.assets || {}) };
  const terminalHost = typeof options.terminalContainer === 'string'
    ? (typeof document !== 'undefined' ? document.querySelector(options.terminalContainer) : null)
    : (options.terminalContainer || null);

  const onStatusChange = typeof options.onStatusChange === 'function' ? options.onStatusChange : () => {};
  const onSerialOutput = typeof options.onSerialOutput === 'function' ? options.onSerialOutput : () => {};

  const state = {
    emulator: null,
    term: null,
    booting: false,
    booted: false,
    offlineReady: false,
    persistedFiles: [],
    terminalBuffer: '',
    lastError: null,
    syncTimer: null,
    syncing: false,
    bootWaiters: [],
    serialListeners: new Set(),
    disposed: false,
  };

  function emitStatus() {
    try { onStatusChange(getStatus()); } catch (_) {}
  }

  function appendBuffer(chunk) {
    state.terminalBuffer += chunk;
    if (state.terminalBuffer.length > MAX_BUFFER_CHARS) {
      state.terminalBuffer = state.terminalBuffer.slice(-MAX_BUFFER_CHARS);
    }
    if (!state.booted) {
      const clean = stripAnsi(state.terminalBuffer);
      if (
        clean.includes('PROVADIA_LINUX_READY') ||
        /citizen@provadia:[^\n]*[\$#]\s*$/.test(clean) ||
        /\/home\/citizen\s*[\$#]\s*$/.test(clean)
      ) {
        state.booted = true;
        state.booting = false;
        const waiters = state.bootWaiters.splice(0, state.bootWaiters.length);
        waiters.forEach((w) => w.resolve(true));
        emitStatus();
      }
    }
    for (const fn of state.serialListeners) {
      try { fn(chunk); } catch (_) {}
    }
    try { onSerialOutput(chunk); } catch (_) {}
  }

  async function initTerminal() {
    if (state.term || !terminalHost) return state.term;
    const TermCtor = await resolveTerminalConstructor();
    if (!TermCtor) return null;
    terminalHost.innerHTML = '';
    const term = new TermCtor({
      cursorBlink: true,
      convertEol: true,
      fontFamily: '"JetBrains Mono", "Cascadia Code", Consolas, monospace',
      fontSize: 13.5,
      lineHeight: 1.28,
      theme: {
        background: '#050911',
        foreground: '#edf4ff',
        cursor: '#f0c975',
        selectionBackground: 'rgba(84, 236, 255, 0.25)',
        black: '#08101c',
        brightBlack: '#4a627a',
        red: '#ff6b7a',
        green: '#5ceab8',
        yellow: '#f0c975',
        blue: '#54ecff',
        magenta: '#d4a6ff',
        cyan: '#54ecff',
        white: '#edf4ff',
      },
    });
    term.open(terminalHost);
    term.onData((data) => {
      if (state.emulator && typeof state.emulator.serial0_send === 'function') {
        state.emulator.serial0_send(data);
      }
    });
    state.term = term;
    return term;
  }

  async function syncPersistenceNow() {
    if (!state.emulator || state.syncing) {
      return { ok: true, count: state.persistedFiles.length, files: listPersistedFiles() };
    }
    state.syncing = true;
    try {
      const files = await extract9pRegularFiles(state.emulator);
      await idbReplaceAllFiles(files);
      state.persistedFiles = files;
      emitStatus();
      return { ok: true, count: files.length, files: listPersistedFiles() };
    } catch (err) {
      return { ok: false, error: String(err?.message || err), count: state.persistedFiles.length };
    } finally {
      state.syncing = false;
    }
  }

  function listPersistedFiles() {
    return state.persistedFiles.map((f) => ({
      path: f.path,
      fullLinuxPath: `/home/citizen${f.path}`,
      bytes: f.bytes.byteLength,
      mtime: f.mtime,
    }));
  }

  async function exportCitizenFiles() {
    await syncPersistenceNow();
    const decoder = new TextDecoder('utf-8', { fatal: false });
    return {
      version: COMPUTER_VM_VERSION,
      exportedAtUtc: new Date().toISOString(),
      mountPoint: '/home/citizen',
      count: state.persistedFiles.length,
      files: state.persistedFiles.map((f) => ({
        path: f.path,
        fullLinuxPath: `/home/citizen${f.path}`,
        size: f.bytes.byteLength,
        mtime: f.mtime,
        previewText: f.bytes.byteLength <= 65536 ? decoder.decode(f.bytes) : '[binary or >64KB]',
      })),
    };
  }

  async function stopEmulator() {
    if (state.syncTimer) { clearInterval(state.syncTimer); state.syncTimer = null; }
    if (state.emulator) {
      try {
        if (typeof state.emulator.stop === 'function') await state.emulator.stop();
        if (typeof state.emulator.destroy === 'function') state.emulator.destroy();
      } catch (_) {}
      state.emulator = null;
    }
    state.booted = false;
    state.booting = false;
  }

  async function boot() {
    if (state.booting) return waitForPrompt(60_000);
    if (state.booted && state.emulator) return true;

    state.booting = true;
    state.booted = false;
    state.lastError = null;
    state.terminalBuffer = '';
    state.offlineReady = await checkOfflineCacheReady();
    emitStatus();

    try {
      await initTerminal();
      if (state.term) {
        state.term.reset();
        state.term.writeln('\x1b[33m[PROVADIA Computer v23.0]\x1b[0m Booting local x86-in-Wasm Alpine Linux (0 server compute · 0 NIC)…');
      }

      const savedFiles = await idbGetAllFiles();
      state.persistedFiles = savedFiles;
      const V86Ctor = await resolveV86Constructor(assets.v86ScriptUrl);

      // STRICT SANDBOX WALL: ZERO network_relay_url, ZERO NIC, ZERO external URLs
      const emulator = new V86Ctor({
        wasm_path: assets.wasmUrl,
        memory_size: assets.memorySizeBytes,
        vga_memory_size: assets.vgaMemorySizeBytes,
        bios: { url: assets.seabiosUrl },
        vga_bios: { url: assets.vgabiosUrl },
        bzimage: { url: assets.kernelUrl },
        initrd: { url: assets.initrdUrl },
        cmdline: assets.cmdline,
        filesystem: {},
        disable_speaker: true,
        autostart: true,
      });

      state.emulator = emulator;

      emulator.add_listener('emulator-ready', async () => {
        if (savedFiles.length > 0) {
          await seedIndexedDbInto9p(emulator, savedFiles);
        }
        emitStatus();
      });

      const serialUtf8Decoder = new TextDecoder('utf-8', { fatal: false });
      const serialByteBuf = new Uint8Array(1);
      emulator.add_listener('serial0-output-byte', (byte) => {
        serialByteBuf[0] = byte & 0xff;
        const ch = serialUtf8Decoder.decode(serialByteBuf, { stream: true });
        if (!ch) return;
        if (state.term) state.term.write(ch);
        appendBuffer(ch);
      });

      state.syncTimer = setInterval(() => {
        if (state.booted && !state.disposed) {
          syncPersistenceNow().catch(() => {});
        }
      }, 1500);

      emitStatus();
      return await waitForPrompt(90_000);
    } catch (err) {
      state.booting = false;
      state.lastError = String(err?.message || err);
      if (state.term) state.term.writeln(`\x1b[31m[Boot Error]\x1b[0m ${state.lastError}`);
      emitStatus();
      throw err;
    }
  }

  async function reboot() {
    await syncPersistenceNow();
    await stopEmulator();
    return boot();
  }

  async function resetCitizenStorage() {
    await stopEmulator();
    await idbClearAllFiles();
    state.persistedFiles = [];
    emitStatus();
    return boot();
  }

  function waitForPrompt(timeoutMs = 60_000) {
    if (state.booted) return Promise.resolve(true);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        state.bootWaiters = state.bootWaiters.filter((w) => w.timer !== timer);
        reject(new Error(`LINUX_BOOT_TIMEOUT_${timeoutMs}MS`));
      }, timeoutMs);
      state.bootWaiters.push({
        timer,
        resolve: (val) => { clearTimeout(timer); resolve(val); },
      });
    });
  }

  async function runCommand(cmd, timeoutMs = 20_000) {
    if (!state.booted || !state.emulator) {
      await waitForPrompt(60_000);
    }
    const cleanCmd = String(cmd || '').trim();
    const uid = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const startMarker = `__PRV_START_${uid}__`;
    const token = `__PRV_DONE_${uid}__`;
    // Split markers with shell empty-quotes ('') so echoed command input never prematurely matches!
    const wireStart = `__PRV_START_''${uid}__`;
    const wireEnd = `__PRV_DONE_''${uid}__`;
    let captured = '';

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        state.serialListeners.delete(onChunk);
        reject(new Error(`COMMAND_TIMEOUT:${cleanCmd}`));
      }, timeoutMs);

      function onChunk(ch) {
        captured += ch;
        const stripped = stripAnsi(captured);
        const endIdx = stripped.indexOf(token);
        if (endIdx >= 0) {
          clearTimeout(timer);
          state.serialListeners.delete(onChunk);
          const startIdx = stripped.indexOf(startMarker);
          let body = startIdx >= 0
            ? stripped.slice(startIdx + startMarker.length, endIdx)
            : stripped.slice(0, endIdx);
          body = body.replace(/^\n+/, '').replace(/\n+$/, '');
          resolve(body);
        }
      }

      state.serialListeners.add(onChunk);
      const wire = `printf '\\n'${wireStart}'\\n'; ${cleanCmd}; printf '\\n'${wireEnd}'\\n'\n`;
      state.emulator.serial0_send(wire);
    });
  }

  function getStatus() {
    return {
      version: COMPUTER_VM_VERSION,
      booted: state.booted,
      booting: state.booting,
      offlineReady: state.offlineReady,
      navigatorOnline: typeof navigator !== 'undefined' ? Boolean(navigator.onLine) : false,
      persistedFileCount: state.persistedFiles.length,
      engine: 'v86-wasm-bsd2',
      kernel: 'alpine-x86-linux-virt',
      networkNicAttached: false,
      serverComputeUsed: false,
      cheerpxLoaded: false,
      lastError: state.lastError,
    };
  }

  function onPageHide() {
    if (state.emulator && state.booted) {
      syncPersistenceNow().catch(() => {});
    }
  }
  function onNetworkChange() {
    checkOfflineCacheReady().then((ok) => {
      state.offlineReady = ok;
      emitStatus();
    });
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('beforeunload', onPageHide);
    window.addEventListener('online', onNetworkChange);
    window.addEventListener('offline', onNetworkChange);
  }

  const api = {
    boot,
    reboot,
    isBooted: () => state.booted,
    waitForPrompt,
    runCommand,
    syncPersistenceNow,
    listPersistedFiles,
    resetCitizenStorage,
    exportCitizenFiles,
    getTerminalBuffer: () => stripAnsi(state.terminalBuffer),
    getStatus,
    refreshOfflineCacheStatus: async () => {
      state.offlineReady = await checkOfflineCacheReady();
      emitStatus();
      return state.offlineReady;
    },
    sendRawInput: (text) => {
      if (state.emulator && typeof state.emulator.serial0_send === 'function') {
        state.emulator.serial0_send(String(text || ''));
      }
    },
    dispose: async () => {
      state.disposed = true;
      if (typeof window !== 'undefined') {
        window.removeEventListener('pagehide', onPageHide);
        window.removeEventListener('beforeunload', onPageHide);
        window.removeEventListener('online', onNetworkChange);
        window.removeEventListener('offline', onNetworkChange);
      }
      await syncPersistenceNow();
      await stopEmulator();
    },
  };

  if (typeof window !== 'undefined') {
    window.PROVADIA_COMPUTER_V23 = api;
  }

  return api;
}
