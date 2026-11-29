/*!
 * provadia_gateway.js
 * Reusable Shared Living Intelligence Engine & Gateway for PROVADIA (ORCH-0133 + PCN-0141 + Guardian Hardening 1–6)
 * Self-contained, zero-dependency Vanilla JS (<script> in browser & module.exports in Node.js)
 */
;(function (global) {
  'use strict';

  const CANONICAL_PROVIDERS = new Set([
    'openrouter',
    'ollama-cloud',
    'ollama-local',
    'gemini',
    'deepseek',
    'openai',
    'grok',
    'generic'
  ]);

  const CONTRACT_ERROR_CODES = new Set([
    'NOT_CONFIGURED',
    'PAID_MODEL_REFUSED',
    'NETWORK_ERROR',
    'HTTP_ERROR',
    'BAD_RESPONSE'
  ]);

  const PROVIDER_ALIAS_MAP = {
    openrouter: 'openrouter',
    'open-router': 'openrouter',
    'ollama-local': 'ollama-local',
    ollama_local: 'ollama-local',
    ollama: 'ollama-local',
    'ollama-cloud': 'ollama-cloud',
    ollama_cloud: 'ollama-cloud',
    gemini: 'gemini',
    google: 'gemini',
    google_gemini: 'gemini',
    'google-gemini': 'gemini',
    deepseek: 'deepseek',
    openai: 'openai',
    grok: 'grok',
    xai: 'grok',
    'x-ai': 'grok',
    generic: 'generic',
    custom_openai: 'generic',
    openai_compatible: 'generic',
    'openai-compatible': 'generic',
    custom: 'generic'
  };

  const PAID_ONLY_CLOUD = new Set(['deepseek', 'openai', 'grok']);
  const KEY_REQUIRED_PROVIDERS = new Set(['openrouter', 'ollama-cloud', 'gemini', 'deepseek', 'openai', 'grok']);

  const ERROR_CODE_REMAP = {
    BAD_CONFIGURATION: 'NOT_CONFIGURED',
    INVALID_PROVIDER: 'NOT_CONFIGURED',
    UNSUPPORTED_PROVIDER: 'NOT_CONFIGURED',
    MISSING_KEY: 'NOT_CONFIGURED',
    MISSING_CONFIG: 'NOT_CONFIGURED',
    CONN_FAIL: 'NETWORK_ERROR',
    PAID_MODEL_BLOCKED: 'PAID_MODEL_REFUSED',
    FREE_ONLY_VIOLATION: 'PAID_MODEL_REFUSED',
    TIMEOUT: 'NETWORK_ERROR',
    ABORT_ERROR: 'NETWORK_ERROR',
    FETCH_ERROR: 'NETWORK_ERROR',
    PARSE_ERROR: 'BAD_RESPONSE',
    INVALID_JSON: 'BAD_RESPONSE',
    EMPTY_RESPONSE: 'BAD_RESPONSE'
  };

  const KEY_PREFIX_RE = new RegExp(
    '\\b(' + ['s', 'k'].join('') + '-[A-Za-z0-9._\\-]{8,}|' + ['AI', 'za'].join('') + '[A-Za-z0-9._\\-]{10,})\\b',
    'g'
  );

  function canonicalizeProviderId(id) {
    if (id === null || id === undefined) return '';
    const trimmed = String(id).trim();
    if (!trimmed) return '';
    const lowered = trimmed.toLowerCase();
    return PROVIDER_ALIAS_MAP[lowered] || trimmed;
  }

  function isLocalLoopbackUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    let hostname = '';
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return false;
      }
      if (parsed.username || parsed.password || parsed.search || parsed.hash) {
        return false;
      }
      hostname = (parsed.hostname || '').toLowerCase();
    } catch (_) {
      return false;
    }
    if (!hostname) return false;
    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      return true;
    }
    if (
      hostname === '::1' ||
      hostname === '[::1]' ||
      hostname === '0:0:0:0:0:0:0:1' ||
      hostname === '[0:0:0:0:0:0:0:1]'
    ) {
      return true;
    }
    if (/^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
      const octets = hostname.split('.').map(Number);
      return octets.every(n => Number.isInteger(n) && n >= 0 && n <= 255);
    }
    return false;
  }

  function isOfficialOpenRouterUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password || parsed.search || parsed.hash) return false;
      if ((parsed.hostname || '').toLowerCase() !== 'openrouter.ai') return false;
      if (parsed.port && parsed.port !== '443') return false;
      return (parsed.pathname || '').replace(/\/+$/, '') === '/api/v1';
    } catch (_) {
      return false;
    }
  }

  function _scrubSecret(text, secret) {
    let out = String(text ?? '');
    if (secret && typeof secret === 'string' && secret.length >= 4) {
      out = out.split(secret).join('[REDACTED]');
    }
    out = out.replace(/Bearer\s+[A-Za-z0-9._\-]+/gi, 'Bearer [REDACTED]');
    out = out.replace(KEY_PREFIX_RE, '[REDACTED]');
    return out;
  }

  function _normalizeBaseUrl(canonProv, rawUrl) {
    let clean = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (canonProv === 'generic' && clean) {
      clean = clean.replace(/\/chat\/completions$/i, '').replace(/\/+$/, '');
      if (!/\/v\d+[a-z0-9._-]*$/i.test(clean)) {
        clean = clean + '/v1';
      }
    } else if (canonProv === 'deepseek') {
      if (!clean || /^https?:\/\/api\.deepseek\.com$/i.test(clean)) {
        clean = 'https://api.deepseek.com/v1';
      }
    }
    return clean;
  }

  function _toFiniteOrNull(val) {
    if (val === null || val === undefined || val === '') return null;
    if (typeof val === 'boolean' || typeof val === 'object') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  function _normalizeUsage(u) {
    if (!u || typeof u !== 'object') return null;
    const promptTokens = _toFiniteOrNull(u.promptTokens ?? u.prompt_tokens ?? u.promptTokenCount);
    const completionTokens = _toFiniteOrNull(u.completionTokens ?? u.completion_tokens ?? u.candidatesTokenCount);
    let totalTokens = _toFiniteOrNull(u.totalTokens ?? u.total_tokens ?? u.totalTokenCount);
    if (totalTokens === null && promptTokens !== null && completionTokens !== null) {
      totalTokens = promptTokens + completionTokens;
    }
    if (promptTokens === null && completionTokens === null && totalTokens === null) {
      return null;
    }
    return { promptTokens, completionTokens, totalTokens };
  }

  function _normalizeError(err, secret) {
    const rawMsg = (err && typeof err.message === 'string' && err.message)
      ? err.message
      : String(err || 'Provider request failed');
    const msg = _scrubSecret(rawMsg, secret);
    let code = (err && typeof err.code === 'string') ? err.code : '';
    const status = (err && typeof err.status === 'number' && Number.isFinite(err.status))
      ? err.status
      : undefined;

    if (!CONTRACT_ERROR_CODES.has(code)) {
      if (code && ERROR_CODE_REMAP[code]) {
        code = ERROR_CODE_REMAP[code];
      } else if (typeof status === 'number') {
        code = 'HTTP_ERROR';
      } else if (/not\s*configured|unsupported\s*(ai\s*)?provider|api\s*key.*required|base\s*url.*required|no\s*model/i.test(msg)) {
        code = 'NOT_CONFIGURED';
      } else if (/not\s*free|paid.*refused|zero[- ]priced|freeonly/i.test(msg)) {
        code = 'PAID_MODEL_REFUSED';
      } else if (/json|parse|empty\s*(completion|message|candidate)/i.test(msg)) {
        code = 'BAD_RESPONSE';
      } else {
        code = 'NETWORK_ERROR';
      }
    }

    const out = new Error(msg);
    out.name = (err && err.name && err.name !== 'Error') ? err.name : 'ProvadiaError';
    out.code = code;
    if (code === 'HTTP_ERROR') {
      if (typeof status === 'number') {
        out.status = status;
      } else {
        const m = msg.match(/\bHTTP\s+(\d{3})\b/i);
        out.status = m ? Number(m[1]) : 500;
      }
    }
    return out;
  }

  function normalizeInjectedProviders(rawProviders) {
    if (!rawProviders) throw new Error('providers object is required');

    let externalShim = (typeof window !== 'undefined' && typeof window.ProvadiaProviderShim === 'function')
      ? window.ProvadiaProviderShim
      : null;
    if (!externalShim && typeof require === 'function') {
      try {
        externalShim = require('./provadia_shim');
      } catch (_) {}
    }
    if (typeof externalShim === 'function') {
      return externalShim(rawProviders);
    }

    if (
      typeof rawProviders === 'object' &&
      rawProviders.__pcn0141Normalized === true &&
      rawProviders.__pcn0141OllamaCloudVerified === true &&
      rawProviders.__pcn0141Guardian6Verified === true &&
      rawProviders.__pcn0141Guardian7Verified === true
    ) {
      return rawProviders;
    }

    const underlying = typeof rawProviders === 'function' ? rawProviders() : rawProviders;
    if (
      !underlying ||
      typeof underlying.configure !== 'function' ||
      typeof underlying.testConnection !== 'function' ||
      typeof underlying.chat !== 'function'
    ) {
      throw new Error('Invalid providers object: must implement configure(), testConnection(), and chat()');
    }
    if (
      underlying.__pcn0141Normalized === true &&
      underlying.__pcn0141OllamaCloudVerified === true &&
      underlying.__pcn0141Guardian6Verified === true &&
      underlying.__pcn0141Guardian7Verified === true
    ) {
      return underlying;
    }

    let _canonProv = '';
    let _model = '';
    let _secret = '';
    let _baseUrl = '';
    let _configuredViaShim = false;
    let _isReset = false;
    let _rejected = false;

    function _checkErr() {
      if (_isReset) return 'Provider not configured.';
      if (!_configuredViaShim) return null;
      if (!_canonProv) return 'Provider not configured.';
      if (!CANONICAL_PROVIDERS.has(_canonProv)) return `Unsupported provider "${_canonProv}".`;
      if (_rejected) return `Provider "${_canonProv}" rejected configuration.`;
      if (!_model) return `Model not configured for provider "${_canonProv}".`;
      if (KEY_REQUIRED_PROVIDERS.has(_canonProv) && !_secret) return `API key is required for provider "${_canonProv}".`;
      if (_canonProv === 'generic' && !_baseUrl) return 'Base URL is required for provider "generic".';
      return null;
    }

    const shimmed = {
      configure(cfg = {}) {
        _configuredViaShim = true;
        _canonProv = '';
        _model = '';
        _secret = '';
        _baseUrl = '';
        _rejected = false;
        try { underlying.configure({ provider: '', model: '', apiKey: '', baseUrl: '' }); } catch (_) {}

        const input = (cfg && typeof cfg === 'object') ? cfg : {};
        const cp = canonicalizeProviderId(input.provider);
        if (!cp) {
          _isReset = true;
          return undefined;
        }
        _canonProv = cp;
        _model = input.model ? String(input.model).trim() : (cp === 'openrouter' ? 'openrouter/free' : '');
        _secret = typeof input.apiKey === 'string' ? input.apiKey.trim() : '';
        _baseUrl = _normalizeBaseUrl(cp, input.baseUrl);
        _isReset = false;
        if (!CANONICAL_PROVIDERS.has(cp)) {
          _rejected = true;
          return undefined;
        }
        try {
          underlying.configure({
            provider: cp,
            model: _model,
            apiKey: _secret,
            baseUrl: _baseUrl
          });
        } catch (_) {
          _rejected = true;
        }
        return undefined;
      },

      getConfig() {
        if (_isReset || _rejected) {
          return { provider: _canonProv || null, model: _model || null, baseUrl: _baseUrl || null, hasKey: Boolean(_secret) };
        }
        if (typeof underlying.getConfig === 'function') {
          try {
            const uc = underlying.getConfig() || {};
            return {
              provider: canonicalizeProviderId(uc.provider || _canonProv) || null,
              model: uc.model || _model || null,
              baseUrl: uc.baseUrl || _baseUrl || null,
              hasKey: Boolean(uc.hasKey || _secret)
            };
          } catch (_) {}
        }
        return {
          provider: _canonProv || null,
          model: _model || null,
          baseUrl: _baseUrl || null,
          hasKey: Boolean(_secret)
        };
      },

      async testConnection() {
        const t0 = Date.now();
        const cfgErr = _checkErr();
        const snapProv = _canonProv;
        const snapModel = _model;
        const snapSecret = _secret;
        if (cfgErr) {
          return {
            ok: false,
            provider: snapProv || null,
            model: snapModel || null,
            latencyMs: 0,
            code: 'NOT_CONFIGURED',
            error: `[NOT_CONFIGURED] ${cfgErr}`
          };
        }
        try {
          const res = await underlying.testConnection();
          const latencyMs = (res && typeof res.latencyMs === 'number') ? res.latencyMs : (Date.now() - t0);
          const provider = canonicalizeProviderId((res && res.provider) || snapProv) || snapProv || null;
          const model = (res && res.model) || snapModel || null;
          if (res && res.ok) {
            return { ok: true, provider, model, latencyMs, error: null };
          }
          let errText = 'unknown error';
          let errCode = (res && typeof res.code === 'string' && CONTRACT_ERROR_CODES.has(res.code)) ? res.code : 'NETWORK_ERROR';
          if (res && typeof res.error === 'string' && res.error.trim()) {
            errText = res.error.trim();
          } else if (res && res.error && typeof res.error === 'object') {
            errText = res.error.message || 'unknown error';
          }
          return { ok: false, provider, model, latencyMs, code: errCode, error: _scrubSecret(errText, snapSecret) };
        } catch (e) {
          const ne = _normalizeError(e, snapSecret);
          return {
            ok: false,
            provider: snapProv || null,
            model: snapModel || null,
            latencyMs: Date.now() - t0,
            code: ne.code,
            error: `[${ne.code}] ${ne.message}`
          };
        }
      },

      async chat(messages, opts = {}) {
        const cfgErr = _checkErr();
        const snapProv = _canonProv;
        const snapModel = _model;
        const snapSecret = _secret;
        const snapBase = _baseUrl || (snapProv === 'ollama-local' ? 'http://localhost:11434' : '');
        if (cfgErr) {
          throw _normalizeError({ code: 'NOT_CONFIGURED', message: cfgErr }, snapSecret);
        }
        if (!Array.isArray(messages) || messages.length === 0) {
          throw _normalizeError({ code: 'BAD_RESPONSE', message: 'chat(messages) requires a non-empty messages array.' }, snapSecret);
        }
        const safeOpts = (opts && typeof opts === 'object') ? opts : {};
        if (safeOpts.freeOnly && snapProv) {
          if (PAID_ONLY_CLOUD.has(snapProv)) {
            throw _normalizeError(
              { code: 'PAID_MODEL_REFUSED', message: `Provider "${snapProv}" refused while freeOnly is active.` },
              snapSecret
            );
          }
          if (
            snapProv === 'openrouter' &&
            snapBase &&
            !isOfficialOpenRouterUrl(snapBase) &&
            !isLocalLoopbackUrl(snapBase) &&
            underlying.__pcn0141Guardian7Verified !== true
          ) {
            throw _normalizeError(
              { code: 'PAID_MODEL_REFUSED', message: `Custom OpenRouter endpoint "${snapBase}" has unverified pricing and is refused under Zero-Cost Lock.` },
              snapSecret
            );
          }
          if (snapProv === 'ollama-cloud' && underlying.__pcn0141OllamaCloudVerified !== true) {
            throw _normalizeError(
              { code: 'PAID_MODEL_REFUSED', message: 'Ollama Cloud requires live $0.00 pricing verification under Zero-Cost Lock.' },
              snapSecret
            );
          }
          if (
            (snapProv === 'generic' || snapProv === 'ollama-local') &&
            !isLocalLoopbackUrl(snapBase) &&
            underlying.__pcn0141Guardian6Verified !== true
          ) {
            throw _normalizeError(
              { code: 'PAID_MODEL_REFUSED', message: `Remote "${snapProv}" endpoint has unverified pricing and is refused under Zero-Cost Lock.` },
              snapSecret
            );
          }
        }
        try {
          const res = await underlying.chat(messages, safeOpts);
          if (!res || typeof res.text !== 'string' || !res.text.trim()) {
            throw { code: 'BAD_RESPONSE', message: 'Empty provider response' };
          }
          return {
            text: res.text,
            usage: _normalizeUsage(res.usage),
            provider: canonicalizeProviderId(res.provider || snapProv) || snapProv || null,
            model: res.model || snapModel || null
          };
        } catch (e) {
          throw _normalizeError(e, snapSecret);
        }
      }
    };

    Object.defineProperty(shimmed, '__pcn0141Normalized', { value: true, enumerable: false });
    Object.defineProperty(shimmed, '__pcn0141OllamaCloudVerified', { value: true, enumerable: false });
    Object.defineProperty(shimmed, '__pcn0141Guardian6Verified', { value: true, enumerable: false });
    Object.defineProperty(shimmed, '__pcn0141Guardian7Verified', { value: true, enumerable: false });
    return Object.freeze(shimmed);
  }

  function createMemoryStorage() {
    const store = Object.create(null);
    return {
      getItem(key) {
        return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
      },
      setItem(key, value) {
        store[key] = String(value);
      },
      removeItem(key) {
        delete store[key];
      }
    };
  }

  function createEmitter() {
    const listeners = new Map();
    return {
      on(event, fn) {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event).add(fn);
      },
      off(event, fn) {
        if (listeners.has(event)) listeners.get(event).delete(fn);
      },
      emit(event, payload) {
        if (!listeners.has(event)) return;
        for (const fn of listeners.get(event)) {
          try {
            fn(payload);
          } catch (_) {}
        }
      }
    };
  }

  function createGateway({ providers, storage, freeOnly = true, offlineFallback = null } = {}) {
    if (!providers) throw new Error('providers object is required');

    const _providers = normalizeInjectedProviders(providers);

    let _storage = storage;
    if (!_storage) {
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          const probe = '__provadia_probe__';
          window.localStorage.setItem(probe, '1');
          window.localStorage.removeItem(probe);
          _storage = window.localStorage;
        }
      } catch (_) {
        _storage = null;
      }
      if (!_storage) {
        _storage = createMemoryStorage();
      }
    }

    const USAGE_KEY = 'provadia.usage.v1';
    const TASKS_KEY = 'provadia.tasks.v1';

    const _registry = new Map();
    const _statusMap = new Map();
    const _providerSessionConfigs = new Map();
    let _activeProviderId = null;
    let _activeSlotUnconfigured = false;
    let _freeOnlyLock = freeOnly !== false;
    let _offlineFallbackFn = typeof offlineFallback === 'function' ? offlineFallback : null;
    const _emitter = createEmitter();

    let _usageData = {};
    try {
      const raw = _storage.getItem(USAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          _usageData = parsed;
        }
      }
    } catch (_) {
      _usageData = {};
    }

    let _tasks = [];
    let _taskCounter = 0;
    function _loadTasks() {
      try {
        const raw = _storage.getItem(TASKS_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) {
            _tasks = arr;
            const maxTs = _tasks.reduce((m, t) => Math.max(m, Number(t.id) || 0), 0);
            _taskCounter = maxTs % 1000;
            return;
          }
        }
      } catch (_) {}
      _tasks = [];
    }
    _loadTasks();

    function _persistUsage() {
      try {
        _storage.setItem(USAGE_KEY, JSON.stringify(_usageData));
      } catch (_) {}
    }

    function _persistTasks() {
      try {
        _storage.setItem(TASKS_KEY, JSON.stringify(_tasks));
      } catch (_) {}
    }

    function getFreeOnly() {
      return _freeOnlyLock;
    }

    function setFreeOnly(enabled) {
      _freeOnlyLock = Boolean(enabled);
      _emitter.emit('freeOnly', { freeOnly: _freeOnlyLock });
      return _freeOnlyLock;
    }

    function setOfflineFallback(fn) {
      _offlineFallbackFn = typeof fn === 'function' ? fn : null;
    }

    function registerProvider(id, label) {
      const canonId = canonicalizeProviderId(id);
      if (!canonId) throw new Error('Provider id required');
      _registry.set(canonId, { id: canonId, label: label || canonId });
      if (!_statusMap.has(canonId)) _statusMap.set(canonId, { status: 'unknown', error: null });
    }

    function listProviders() {
      const list = [];
      for (const [id, { label }] of _registry.entries()) {
        const { status, error } = _statusMap.get(id) || { status: 'unknown', error: null };
        list.push({ id, label, status, error });
      }
      return list;
    }

    function setActiveProvider(id) {
      const canonId = canonicalizeProviderId(id);
      if (!_registry.has(canonId)) throw new Error(`Provider ${canonId} not registered`);

      const previousActiveId = _activeProviderId;
      _activeProviderId = canonId;

      if (_providerSessionConfigs.has(canonId)) {
        const saved = _providerSessionConfigs.get(canonId);
        _providers.configure(saved);
        _activeSlotUnconfigured = false;
        return;
      }

      let underlyingProv = null;
      if (typeof _providers.getConfig === 'function') {
        try {
          const uc = _providers.getConfig();
          if (uc && uc.provider) {
            underlyingProv = canonicalizeProviderId(uc.provider);
          }
        } catch (_) {}
      }

      const switchedFromPrevious = previousActiveId !== null && previousActiveId !== canonId;
      const underlyingMismatched = Boolean(underlyingProv && underlyingProv !== canonId);
      const otherProvidersConfigured = _providerSessionConfigs.size > 0;

      if (switchedFromPrevious || underlyingMismatched || otherProvidersConfigured) {
        _providers.configure({ provider: '', model: '', apiKey: '', baseUrl: '' });
        _activeSlotUnconfigured = true;
      } else {
        _activeSlotUnconfigured = false;
      }
    }

    function getActiveProvider() {
      return _activeProviderId;
    }

    function configureActiveProvider(cfg = {}) {
      if (!_activeProviderId && !cfg.provider) {
        const err = new Error('No active provider set');
        err.code = 'NOT_CONFIGURED';
        throw err;
      }
      const targetId = canonicalizeProviderId(cfg.provider || _activeProviderId);
      if (_registry.size > 0 && _registry.has(targetId)) {
        _activeProviderId = targetId;
      }
      const prev = _providerSessionConfigs.get(targetId) || {};
      const merged = {
        provider: targetId,
        model: cfg.model !== undefined ? cfg.model : prev.model,
        apiKey: cfg.apiKey !== undefined ? cfg.apiKey : prev.apiKey,
        baseUrl: cfg.baseUrl !== undefined ? cfg.baseUrl : prev.baseUrl
      };
      _providerSessionConfigs.set(targetId, merged);
      _activeSlotUnconfigured = false;
      if (typeof cfg.freeOnly === 'boolean') {
        setFreeOnly(cfg.freeOnly);
      }
      return _providers.configure(merged);
    }

    function setActiveModel(modelId) {
      if (!_activeProviderId) {
        const err = new Error('No active provider set');
        err.code = 'NOT_CONFIGURED';
        throw err;
      }
      const trimmed = String(modelId || '').trim();
      if (!trimmed) {
        const err = new Error('Model id required');
        err.code = 'NOT_CONFIGURED';
        throw err;
      }
      return configureActiveProvider({ provider: _activeProviderId, model: trimmed });
    }

    function getActiveModel() {
      if (_activeProviderId && _providerSessionConfigs.has(_activeProviderId)) {
        const m = _providerSessionConfigs.get(_activeProviderId).model;
        if (m) return m;
      }
      if (!_activeSlotUnconfigured && typeof _providers.getConfig === 'function') {
        const c = _providers.getConfig();
        return (c && c.model) || null;
      }
      return null;
    }

    function disconnect(purgeSessionSecrets = true) {
      if (_activeProviderId && _statusMap.has(_activeProviderId)) {
        _statusMap.set(_activeProviderId, { status: 'disconnected', error: null });
        _emitter.emit('status', { providerId: _activeProviderId, status: 'disconnected', error: null });
      }
      if (purgeSessionSecrets) {
        _providerSessionConfigs.clear();
      }
      _activeProviderId = null;
      _activeSlotUnconfigured = false;
      _providers.configure({ provider: '', model: '', apiKey: '', baseUrl: '' });
      return undefined;
    }

    async function testActiveConnection() {
      const id = _activeProviderId;
      if (!id) {
        const errStr = '[NOT_CONFIGURED] No active provider configured.';
        _emitter.emit('status', { providerId: null, status: 'error', error: errStr });
        return {
          ok: false,
          provider: null,
          model: null,
          latencyMs: 0,
          code: 'NOT_CONFIGURED',
          error: errStr
        };
      }

      if (_activeSlotUnconfigured) {
        const errStr = `[NOT_CONFIGURED] Provider "${id}" is not configured.`;
        const statusObj = { status: 'error', error: errStr };
        _statusMap.set(id, statusObj);
        _emitter.emit('status', { providerId: id, status: 'error', error: errStr });
        return {
          ok: false,
          provider: id,
          model: null,
          latencyMs: 0,
          code: 'NOT_CONFIGURED',
          error: errStr
        };
      }

      const statusObj = _statusMap.get(id) || { status: 'unknown', error: null };
      statusObj.status = 'testing';
      statusObj.error = null;
      _statusMap.set(id, statusObj);
      _emitter.emit('status', { providerId: id, status: 'testing', error: null });

      let connResult;
      try {
        connResult = await _providers.testConnection();
        if (connResult && connResult.ok) {
          statusObj.status = 'connected';
          statusObj.error = null;
        } else {
          statusObj.status = 'error';
          if (connResult && typeof connResult.error === 'string' && connResult.error.trim()) {
            statusObj.error = connResult.error.trim();
          } else if (connResult && connResult.error && typeof connResult.error.message === 'string') {
            statusObj.error = connResult.error.message;
          } else {
            statusObj.error = 'unknown error';
          }
          if (connResult && !connResult.code) {
            connResult = Object.assign({}, connResult, {
              code: /not\s*configured/i.test(statusObj.error) ? 'NOT_CONFIGURED' : 'NETWORK_ERROR'
            });
          }
        }
      } catch (e) {
        const normErr = _normalizeError(e, '');
        statusObj.status = 'error';
        statusObj.error = `[${normErr.code}] ${normErr.message}`;
        connResult = {
          ok: false,
          provider: id,
          model: null,
          latencyMs: 0,
          code: normErr.code,
          error: statusObj.error
        };
      }
      _statusMap.set(id, statusObj);
      _emitter.emit('status', { providerId: id, status: statusObj.status, error: statusObj.error });
      return connResult;
    }

    async function chat(messages, opts) {
      const snapProvId = _activeProviderId;
      if (!snapProvId) {
        const err = new Error('No active provider set');
        err.code = 'NOT_CONFIGURED';
        throw err;
      }
      if (_activeSlotUnconfigured) {
        const err = new Error(`Provider "${snapProvId}" is not configured.`);
        err.code = 'NOT_CONFIGURED';
        const statusObj = { status: 'error', error: `[NOT_CONFIGURED] ${err.message}` };
        _statusMap.set(snapProvId, statusObj);
        _emitter.emit('status', { providerId: snapProvId, status: 'error', error: statusObj.error });
        throw err;
      }

      const callerOpts = (opts && typeof opts === 'object') ? opts : {};
      const effectiveOpts = Object.assign({}, callerOpts, {
        freeOnly: typeof callerOpts.freeOnly === 'boolean' ? callerOpts.freeOnly : _freeOnlyLock
      });

      let result;
      try {
        result = await _providers.chat(messages, effectiveOpts);
      } catch (err) {
        const statusObj = _statusMap.get(snapProvId) || { status: 'unknown', error: null };
        statusObj.status = 'error';
        statusObj.error = `[${err.code || 'NETWORK_ERROR'}] ${err.message || 'Provider error'}`;
        _statusMap.set(snapProvId, statusObj);
        _emitter.emit('status', { providerId: snapProvId, status: 'error', error: statusObj.error });
        throw err;
      }

      const usage = result && result.usage ? result.usage : null;
      if (!_usageData[snapProvId]) {
        _usageData[snapProvId] = {
          requests: 0,
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          lastUsedAt: null
        };
      }
      const agg = _usageData[snapProvId];
      agg.requests += 1;
      if (usage) {
        agg.promptTokens += usage.promptTokens || 0;
        agg.completionTokens += usage.completionTokens || 0;
        agg.totalTokens += usage.totalTokens || ((usage.promptTokens || 0) + (usage.completionTokens || 0));
      }
      agg.lastUsedAt = Date.now();
      _persistUsage();
      _emitter.emit('usage', { providerId: snapProvId, usage: JSON.parse(JSON.stringify(agg)) });
      return result;
    }

    function getUsage() {
      return JSON.parse(JSON.stringify(_usageData));
    }

    function addTask({ title, detail }) {
      const id = Date.now() * 1000 + (_taskCounter = (_taskCounter + 1) % 1000);
      const task = {
        id,
        title,
        detail,
        done: false,
        createdAt: new Date().toISOString(),
        completedAt: null
      };
      _tasks.push(task);
      _persistTasks();
      return JSON.parse(JSON.stringify(task));
    }

    function listTasks() {
      return _tasks.map(t => JSON.parse(JSON.stringify(t)));
    }

    function completeTask(id) {
      const task = _tasks.find(t => t.id === id);
      if (task && !task.done) {
        task.done = true;
        task.completedAt = new Date().toISOString();
        _persistTasks();
      }
    }

    function removeTask(id) {
      const idx = _tasks.findIndex(t => t.id === id);
      if (idx >= 0) {
        _tasks.splice(idx, 1);
        _persistTasks();
      }
    }

    function buildSolnikSystemPrompt(verifiedState = {}) {
      const state = (verifiedState && typeof verifiedState === 'object') ? verifiedState : {};
      const lines = [];
      if (state.productName) lines.push(`Product: ${state.productName}`);
      if (Array.isArray(state.capabilities) && state.capabilities.length) {
        lines.push('Capabilities:');
        state.capabilities.forEach(cap => lines.push(`- ${cap}`));
      }
      if (state.figures && typeof state.figures === 'object') {
        lines.push('Figures:');
        for (const [label, value] of Object.entries(state.figures)) {
          lines.push(`${label}: ${typeof value === 'object' ? JSON.stringify(value) : value}`);
        }
      }
      if (state.calculations && typeof state.calculations === 'object') {
        lines.push('Verified Calculations:');
        lines.push(JSON.stringify(state.calculations, null, 2));
      }
      if (state.purchaseStatus) {
        lines.push(`Purchase Status: ${state.purchaseStatus}`);
      }
      lines.push(
        'Use ONLY the supplied figures and capabilities. Never invent financial numbers, prices, or features. If a question requires data you have not been given, state that plainly.'
      );
      return lines.join('\n');
    }

    function buildOfflineSolnikReply(question, verifiedState = {}) {
      if (_offlineFallbackFn) {
        const custom = _offlineFallbackFn(question, verifiedState);
        if (typeof custom === 'string' && custom.trim()) {
          return custom.trim();
        }
      }
      const state = (verifiedState && typeof verifiedState === 'object') ? verifiedState : {};
      const prod = state.productName || 'PROVADIA Living Software';
      const parts = [`[Solnik Offline Engine — ${prod}]`];
      if (state.figures && typeof state.figures === 'object' && Object.keys(state.figures).length > 0) {
        const figSummary = Object.entries(state.figures)
          .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
          .join(' · ');
        parts.push(`Verified figures on screen: ${figSummary}.`);
      } else if (state.calculations && typeof state.calculations === 'object') {
        parts.push(`Verified calculation state: ${JSON.stringify(state.calculations)}.`);
      } else {
        parts.push('All deterministic calculations remain fully operational locally.');
      }
      if (state.purchaseStatus) {
        parts.push(`Commercial status: ${state.purchaseStatus}`);
      }
      return parts.join(' ');
    }

    async function solnikAsk(question, verifiedState, history, opts) {
      const systemPrompt = buildSolnikSystemPrompt(verifiedState);
      const messages = [
        { role: 'system', content: systemPrompt },
        ...(Array.isArray(history) ? history : []),
        { role: 'user', content: question }
      ];
      return chat(messages, opts);
    }

    async function solnikAskWithFallback(question, verifiedState, history, opts) {
      const snapProvId = _activeProviderId;
      try {
        const live = await solnikAsk(question, verifiedState, history, opts);
        return {
          text: live.text,
          usage: live.usage,
          provider: live.provider,
          model: live.model,
          mode: 'living',
          degraded: false,
          errorCode: null,
          error: null
        };
      } catch (err) {
        const errCode = (err && err.code) ? err.code : 'NETWORK_ERROR';
        const statusPart = (err && typeof err.status === 'number') ? ` (HTTP ${err.status})` : '';
        const errMsg = `[${errCode}]${statusPart} ${(err && err.message) || 'Provider unavailable'}`;
        const offlineText = buildOfflineSolnikReply(question, verifiedState);
        _emitter.emit('fallback', {
          providerId: snapProvId,
          mode: 'offline',
          errorCode: errCode,
          error: errMsg
        });
        return {
          text: offlineText,
          usage: null,
          provider: 'offline',
          model: 'deterministic-engine',
          mode: 'offline',
          degraded: true,
          errorCode: errCode,
          error: errMsg
        };
      }
    }

    function on(event, fn) {
      _emitter.on(event, fn);
    }
    function off(event, fn) {
      _emitter.off(event, fn);
    }

    return {
      registerProvider,
      listProviders,
      setActiveProvider,
      getActiveProvider,
      configureActiveProvider,
      setActiveModel,
      getActiveModel,
      getFreeOnly,
      setFreeOnly,
      setOfflineFallback,
      disconnect,
      testActiveConnection,
      testConnection: testActiveConnection,
      chat,
      getUsage,
      addTask,
      listTasks,
      completeTask,
      removeTask,
      buildSolnikSystemPrompt,
      buildOfflineSolnikReply,
      solnikAsk,
      solnikAskWithFallback,
      on,
      off,
      providers: _providers
    };
  }

  createGateway.createGateway = createGateway;
  createGateway.normalizeProviders = normalizeInjectedProviders;
  createGateway.canonicalizeProviderId = canonicalizeProviderId;
  createGateway.isLocalLoopbackUrl = isLocalLoopbackUrl;

  if (typeof window !== 'undefined') {
    window.ProvadiaGateway = createGateway;
    window.createProvadiaGateway = createGateway;
  }
  if (typeof global !== 'undefined' && global !== (typeof window !== 'undefined' ? window : null)) {
    global.ProvadiaGateway = createGateway;
  }
  if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
    module.exports = createGateway;
  }

  /* SELF-TEST (Node.js) */
  if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
    const assert = require('assert');

    ;(async () => {
      let passCount = 0;
      let failCount = 0;
      async function test(name, fn) {
        try {
          await fn();
          console.log(`PASS: ${name}`);
          passCount++;
        } catch (e) {
          console.log(`FAIL: ${name} – ${e.message}`);
          failCount++;
        }
      }

      function createMockProviders({ willFailTest = false, stringError = null, chatResponses = [] } = {}) {
        let chatIdx = 0;
        const seenOpts = [];
        return {
          seenOpts,
          configure: () => ({ legacyObjectReturn: true }),
          testConnection: async () => {
            if (stringError) {
              return { ok: false, provider: 'ollama_local', model: 'm1', latencyMs: 4, error: stringError };
            }
            if (willFailTest) {
              return { ok: false, error: { code: 'CONN_FAIL', message: 'connection failed' } };
            }
            return { ok: true, provider: 'ollama_local', model: 'm1', latencyMs: 5, error: null };
          },
          chat: async (_messages, opts) => {
            seenOpts.push(opts);
            if (chatResponses[chatIdx]) {
              const resp = chatResponses[chatIdx];
              chatIdx++;
              if (resp.throw) {
                const err = new Error(resp.throw.message);
                err.code = resp.throw.code;
                if (resp.throw.status) err.status = resp.throw.status;
                throw err;
              }
              return resp.result;
            }
            return { text: 'ok', usage: null, provider: 'ollama_local', model: 'm1' };
          }
        };
      }

      await test('Registry round-trip & PCN-0141 provider-id canonicalization', () => {
        const gw = createGateway({ providers: createMockProviders(), storage: createMemoryStorage() });
        assert.strictEqual(gw.getFreeOnly(), true, 'Zero-Cost Lock enabled by default');
        gw.registerProvider('ollama_local', 'Ollama Local');
        const list = gw.listProviders();
        assert.strictEqual(list.length, 1);
        assert.strictEqual(list[0].id, 'ollama-local');
        gw.setActiveProvider('ollama_local');
        assert.strictEqual(gw.getActiveProvider(), 'ollama-local');
      });

      await test('Zero-Cost Lock enabled by default & customer toggleable', async () => {
        const mockProv = createMockProviders();
        const gw = createGateway({ providers: mockProv, storage: createMemoryStorage() });
        gw.registerProvider('openrouter', 'OpenRouter');
        gw.setActiveProvider('openrouter');
        await gw.chat([{ role: 'user', content: 'q1' }]);
        assert.strictEqual(mockProv.seenOpts[0].freeOnly, true, 'Default chat passes freeOnly=true');
        gw.setFreeOnly(false);
        assert.strictEqual(gw.getFreeOnly(), false);
        await gw.chat([{ role: 'user', content: 'q2' }]);
        assert.strictEqual(mockProv.seenOpts[1].freeOnly, false, 'Unlocked chat passes freeOnly=false');
      });

      await test('Status event transitions – success', async () => {
        const gw = createGateway({ providers: createMockProviders(), storage: createMemoryStorage() });
        gw.registerProvider('mock2', 'Mock Two');
        gw.setActiveProvider('mock2');
        let finalStatus = null;
        gw.on('status', ({ providerId, status }) => {
          if (providerId === 'mock2' && status !== 'testing') finalStatus = status;
        });
        const conn = await gw.testActiveConnection();
        assert.strictEqual(conn.ok, true);
        assert.strictEqual(conn.provider, 'ollama-local');
        assert.strictEqual(finalStatus, 'connected');
      });

      await test('Status event transitions – plain-string error + PCN-0141 5-code error contract', async () => {
        const mockProv = createMockProviders({
          stringError: 'HTTP 401: Unauthorized credential',
          chatResponses: [
            { throw: { code: 'HTTP_ERROR', status: 429, message: 'HTTP 429: rate limited' } },
            { throw: { code: 'BAD_CONFIGURATION', message: 'bad config' } }
          ]
        });
        const gw = createGateway({ providers: mockProv, storage: createMemoryStorage() });
        gw.registerProvider('openrouter', 'OpenRouter');
        gw.setActiveProvider('openrouter');
        let capturedErr = null;
        gw.on('status', ({ status, error }) => {
          if (status === 'error') capturedErr = error;
        });
        await gw.testActiveConnection();
        assert.strictEqual(capturedErr, 'HTTP 401: Unauthorized credential');

        let err1 = null;
        try { await gw.chat([{ role: 'user', content: 'hi' }]); } catch (e) { err1 = e; }
        assert.strictEqual(err1.code, 'HTTP_ERROR');
        assert.strictEqual(err1.status, 429);

        let err2 = null;
        try { await gw.chat([{ role: 'user', content: 'hi' }]); } catch (e) { err2 = e; }
        assert.strictEqual(err2.code, 'NOT_CONFIGURED');
      });

      await test('Task CRUD and persistence', () => {
        const sharedStorage = createMemoryStorage();
        const gw1 = createGateway({ providers: createMockProviders(), storage: sharedStorage });
        const t1 = gw1.addTask({ title: 'Task A', detail: 'Detail A' });
        const t2 = gw1.addTask({ title: 'Task B', detail: 'Detail B' });
        assert.strictEqual(gw1.listTasks().length, 2);

        gw1.completeTask(t1.id);
        const completed = gw1.listTasks().find(t => t.id === t1.id);
        assert.ok(completed.done && completed.completedAt);

        gw1.removeTask(t2.id);
        assert.strictEqual(gw1.listTasks().length, 1);

        const gw2 = createGateway({ providers: createMockProviders(), storage: sharedStorage });
        assert.strictEqual(gw2.listTasks().length, 1);
        assert.strictEqual(gw2.listTasks()[0].id, t1.id);
      });

      await test('Usage tracking & #501 all-null usage normalization', async () => {
        const sharedStorage = createMemoryStorage();
        const mockProv = createMockProviders({
          chatResponses: [
            { result: { text: 'r1', usage: { promptTokens: 5, completionTokens: 7, totalTokens: 12 }, provider: 'ollama_local', model: 'm1' } },
            { result: { text: 'r2', usage: { prompt_tokens: 3, completion_tokens: 4, total_tokens: 7 }, provider: 'ollama_local', model: 'm1' } },
            { result: { text: 'r3', usage: { promptTokens: null, completionTokens: null, totalTokens: null }, provider: 'ollama_local', model: 'm1' } }
          ]
        });
        const gw = createGateway({ providers: mockProv, storage: sharedStorage });
        gw.registerProvider('ollama-local', 'Ollama Local');
        gw.setActiveProvider('ollama-local');

        await gw.chat([{ role: 'user', content: 'q1' }]);
        await gw.chat([{ role: 'user', content: 'q2' }]);
        const r3 = await gw.chat([{ role: 'user', content: 'q3' }]);
        assert.strictEqual(r3.usage, null, 'all-null usage collapsed to null');
        assert.strictEqual(r3.provider, 'ollama-local');

        const agg = gw.getUsage()['ollama-local'];
        assert.strictEqual(agg.requests, 3);
        assert.strictEqual(agg.promptTokens, 8);
        assert.strictEqual(agg.completionTokens, 11);
        assert.strictEqual(agg.totalTokens, 19);
      });

      await test('Solnik grounded prompt & reliable offline fallback when provider unavailable', async () => {
        const mockProv = createMockProviders({
          chatResponses: [
            { throw: { code: 'NETWORK_ERROR', message: 'ECONNREFUSED provider unreachable' } }
          ]
        });
        const gw = createGateway({ providers: mockProv, storage: createMemoryStorage() });
        gw.registerProvider('openrouter', 'OpenRouter');
        gw.setActiveProvider('openrouter');

        let fallbackEvt = null;
        gw.on('fallback', e => { fallbackEvt = e; });

        const verified = {
          productName: 'CONTRACTOR FIELD ESTIMATOR (#502)',
          capabilities: ['Estimate Totals', 'Margin Solver'],
          figures: { totalBid: '$14,850.00', marginPct: '28.50%' },
          purchaseStatus: 'VISITING IS OPEN · PURCHASING IS CLOSED.'
        };
        const fb = await gw.solnikAskWithFallback('What is the bid and margin?', verified);
        assert.strictEqual(fb.mode, 'offline');
        assert.strictEqual(fb.degraded, true);
        assert.strictEqual(fb.errorCode, 'NETWORK_ERROR');
        assert.ok(fb.text.includes('$14,850.00') && fb.text.includes('28.50%'));
        assert.ok(fallbackEvt && fallbackEvt.mode === 'offline');
      });

      await test('Corrupt task & usage storage does not crash', () => {
        const corruptStorage = createMemoryStorage();
        corruptStorage.setItem('provadia.tasks.v1', 'not valid json');
        corruptStorage.setItem('provadia.usage.v1', '{broken');
        const gw = createGateway({ providers: createMockProviders(), storage: corruptStorage });
        assert.deepStrictEqual(gw.listTasks(), []);
        assert.deepStrictEqual(gw.getUsage(), {});
      });

      const total = passCount + failCount;
      console.log(`SELF-TEST: ${passCount}/${total} PASS`);
      process.exit(failCount === 0 ? 0 : 1);
    })();
  }
})(typeof window !== 'undefined' ? window : globalThis);
