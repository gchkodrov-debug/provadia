/*!
 * provadia_providers.js
 * Canonical Unified AI Provider Engine for PROVADIA Shared Living Intelligence
 * Reconciled under PCN-0141 + Guardian Hardening (1–7) · Zero-dependency Vanilla JS (<script> & Node.js)
 *
 * Contract:
 *   - configure({ provider, model, apiKey, baseUrl }) -> undefined (void; unconditionally clears prior provider closure)
 *   - testConnection() -> Promise<{ ok, provider, model, latencyMs, code?, error }> (NEVER throws, including unconfigured)
 *   - chat(messages, opts) -> Promise<{ text, usage, provider, model }>
 *       usage = { promptTokens, completionTokens, totalTokens } | null
 *       error codes ONLY: NOT_CONFIGURED | PAID_MODEL_REFUSED | NETWORK_ERROR | HTTP_ERROR (.status) | BAD_RESPONSE
 *   - createProviders() / createProvadiaProviderEngine() -> isolated closure instance
 */
;(function (global) {
  'use strict';

  const CANONICAL_PROVIDERS = Object.freeze([
    'openrouter',
    'ollama-cloud',
    'ollama-local',
    'gemini',
    'deepseek',
    'openai',
    'grok',
    'generic'
  ]);

  const CONTRACT_ERROR_CODES = Object.freeze([
    'NOT_CONFIGURED',
    'PAID_MODEL_REFUSED',
    'NETWORK_ERROR',
    'HTTP_ERROR',
    'BAD_RESPONSE'
  ]);

  const PROVIDER_ALIASES = Object.freeze({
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
  });

  const FREE_CACHE_TTL_MS = 5 * 60 * 1000;

  const KEY_PREFIX_RE = new RegExp(
    '\\b(' + ['s', 'k'].join('') + '-[A-Za-z0-9._\\-]{8,}|' + ['AI', 'za'].join('') + '[A-Za-z0-9._\\-]{10,})\\b',
    'g'
  );

  function _now() {
    return Date.now();
  }

  function _clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function _getFetch() {
    if (typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function') {
      return globalThis.fetch;
    }
    if (typeof fetch === 'function') {
      return fetch;
    }
    if (typeof window !== 'undefined' && typeof window.fetch === 'function') {
      return window.fetch.bind(window);
    }
    return null;
  }

  function normalizeProviderId(raw) {
    if (raw === null || raw === undefined) return '';
    const trimmed = String(raw).trim();
    if (!trimmed) return '';
    const lowered = trimmed.toLowerCase();
    return PROVIDER_ALIASES[lowered] || lowered;
  }

  // Guardian Fix #6 & #7: Strict local loopback check (rejects userinfo/query/fragment URL tricks)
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

  // Final Security Repair (GUARDIAN-7): Verify canonical official cloud endpoints
  // so custom/unverified remote endpoints cannot spoof or bypass Zero-Cost Lock pricing verification.
  function isOfficialOpenRouterUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password || parsed.search || parsed.hash) return false;
      if ((parsed.hostname || '').toLowerCase() !== 'openrouter.ai') return false;
      if (parsed.port && parsed.port !== '443') return false;
      const cleanPath = (parsed.pathname || '').replace(/\/+$/, '');
      return cleanPath === '/api/v1';
    } catch (_) {
      return false;
    }
  }

  function isOfficialOllamaCloudUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password || parsed.search || parsed.hash) return false;
      if ((parsed.hostname || '').toLowerCase() !== 'ollama.com') return false;
      if (parsed.port && parsed.port !== '443') return false;
      const cleanPath = (parsed.pathname || '').replace(/\/+$/, '');
      return cleanPath === '';
    } catch (_) {
      return false;
    }
  }

  function isOfficialGeminiUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return false;
    try {
      const parsed = new URL(s);
      if (parsed.protocol !== 'https:') return false;
      if (parsed.username || parsed.password || parsed.search || parsed.hash) return false;
      if ((parsed.hostname || '').toLowerCase() !== 'generativelanguage.googleapis.com') return false;
      if (parsed.port && parsed.port !== '443') return false;
      const cleanPath = (parsed.pathname || '').replace(/\/+$/, '');
      return cleanPath === '/v1beta' || cleanPath === '/v1';
    } catch (_) {
      return false;
    }
  }

  function _toFiniteOrNull(val) {
    if (val === null || val === undefined || val === '') return null;
    if (typeof val === 'boolean' || typeof val === 'object') return null;
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }

  function _normalizeOpenAIUsage(rawUsage) {
    if (!rawUsage || typeof rawUsage !== 'object') return null;
    const promptTokens = _toFiniteOrNull(rawUsage.prompt_tokens ?? rawUsage.promptTokens);
    const completionTokens = _toFiniteOrNull(rawUsage.completion_tokens ?? rawUsage.completionTokens);
    let totalTokens = _toFiniteOrNull(rawUsage.total_tokens ?? rawUsage.totalTokens);
    if (totalTokens === null && promptTokens !== null && completionTokens !== null) {
      totalTokens = promptTokens + completionTokens;
    }
    if (promptTokens === null && completionTokens === null && totalTokens === null) {
      return null;
    }
    return { promptTokens, completionTokens, totalTokens };
  }

  function _extractOpenAIText(json) {
    if (json && json.message && typeof json.message.content === 'string') {
      return json.message.content;
    }
    const msg = json && Array.isArray(json.choices) && json.choices[0]
      ? json.choices[0].message
      : null;
    if (!msg) return '';
    if (typeof msg.content === 'string') return msg.content;
    if (Array.isArray(msg.content)) {
      return msg.content
        .map(part => (typeof part === 'string' ? part : (part && part.text ? part.text : '')))
        .join('');
    }
    return '';
  }

  // Guardian Fix #2: Strict zero-pricing validator.
  function _isExactZeroValue(val) {
    if (typeof val === 'number') {
      return Number.isFinite(val) && val === 0;
    }
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return false;
      if (!/^[+]?0+(\.0+)?([eE][+-]?0+)?$/.test(trimmed)) return false;
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) && parsed === 0;
    }
    return false;
  }

  function isStrictlyZeroPriced(pricing) {
    if (!pricing || typeof pricing !== 'object' || Array.isArray(pricing)) {
      return false;
    }
    if (
      !Object.prototype.hasOwnProperty.call(pricing, 'prompt') ||
      !Object.prototype.hasOwnProperty.call(pricing, 'completion')
    ) {
      return false;
    }
    const keys = Object.keys(pricing);
    if (keys.length === 0) return false;
    for (const key of keys) {
      if (!_isExactZeroValue(pricing[key])) {
        return false;
      }
    }
    return true;
  }

  class ProvadiaError extends Error {
    constructor(message, code, extra) {
      super(message);
      this.name = 'ProvadiaError';
      this.code = code;
      if (extra && typeof extra === 'object') {
        Object.assign(this, extra);
      }
    }
  }

  const PROVIDER_DEFS = {
    openrouter: {
      defaultModel: 'openrouter/free',
      base: 'https://openrouter.ai/api/v1',
      requiresKey: true,
      paidOnlyCloud: false,
      verifiesLivePricing: true,
      verifyRemotePricing: false,
      headers: (secret) => {
        const h = {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-Title': 'Provadia'
        };
        if (secret) h.Authorization = `Bearer ${secret}`;
        if (typeof location !== 'undefined' && typeof location.href === 'string' && /^https?:/i.test(location.href)) {
          h['HTTP-Referer'] = location.origin || location.href;
        }
        return h;
      },
      chatPath: '/chat/completions',
      testPath: () => '/models',
      listModelsPath: '/models',
      buildBody: (model, messages, opts) => {
        const body = { model, messages };
        if (typeof opts.temperature === 'number') body.temperature = opts.temperature;
        if (typeof opts.maxTokens === 'number' && opts.maxTokens > 0) body.max_tokens = opts.maxTokens;
        return body;
      },
      parseResponse: (json) => ({
        text: _extractOpenAIText(json),
        usage: _normalizeOpenAIUsage(json && json.usage)
      })
    },

    'ollama-cloud': {
      defaultModel: null,
      base: 'https://ollama.com',
      requiresKey: true,
      paidOnlyCloud: false,
      // Guardian Fix #3: Always verify $0.00 pricing under Zero-Cost Lock before sending
      verifiesLivePricing: true,
      verifyRemotePricing: false,
      headers: (secret) => {
        const h = { 'Content-Type': 'application/json', Accept: 'application/json' };
        if (secret) h.Authorization = `Bearer ${secret}`;
        return h;
      },
      chatPath: '/v1/chat/completions',
      testPath: () => '/api/tags',
      listModelsPath: '/v1/models',
      fallbackModelsPath: '/api/tags',
      buildBody: (model, messages, opts) => {
        const body = { model, messages };
        if (typeof opts.temperature === 'number') body.temperature = opts.temperature;
        if (typeof opts.maxTokens === 'number' && opts.maxTokens > 0) body.max_tokens = opts.maxTokens;
        return body;
      },
      parseResponse: (json) => ({
        text: _extractOpenAIText(json),
        usage: _normalizeOpenAIUsage(json && json.usage)
      })
    },

    'ollama-local': {
      defaultModel: null,
      base: 'http://localhost:11434',
      requiresKey: false,
      paidOnlyCloud: false,
      verifiesLivePricing: false,
      // Local loopback allowed directly; non-loopback remote URL requires $0.00 pricing check under Zero-Cost Lock
      verifyRemotePricing: true,
      headers: (secret) => {
        const h = { 'Content-Type': 'application/json', Accept: 'application/json' };
        if (secret) h.Authorization = `Bearer ${secret}`;
        return h;
      },
      chatPath: '/api/chat',
      testPath: () => '/api/tags',
      listModelsPath: '/api/tags',
      buildBody: (model, messages, opts) => {
        const body = { model, messages, stream: false };
        if (typeof opts.temperature === 'number') {
          body.options = { temperature: opts.temperature };
        }
        return body;
      },
      parseResponse: (json) => {
        const text = (json && json.message && typeof json.message.content === 'string')
          ? json.message.content
          : _extractOpenAIText(json);
        let usage = null;
        if (json && (json.prompt_eval_count !== undefined || json.eval_count !== undefined)) {
          const pTok = _toFiniteOrNull(json.prompt_eval_count);
          const cTok = _toFiniteOrNull(json.eval_count);
          if (pTok !== null || cTok !== null) {
            usage = {
              promptTokens: pTok,
              completionTokens: cTok,
              totalTokens: (pTok !== null && cTok !== null) ? pTok + cTok : null
            };
          }
        } else if (json && json.usage) {
          usage = _normalizeOpenAIUsage(json.usage);
        }
        return { text, usage };
      }
    },

    gemini: {
      defaultModel: null,
      base: 'https://generativelanguage.googleapis.com/v1beta',
      requiresKey: true,
      paidOnlyCloud: false,
      verifiesLivePricing: false,
      verifyRemotePricing: false,
      headers: (secret) => ({
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-goog-api-key': secret
      }),
      chatPath: (model) => {
        const clean = String(model || '').replace(/^models\//, '');
        return `/models/${encodeURIComponent(clean)}:generateContent`;
      },
      testPath: (model) => {
        const clean = String(model || '').replace(/^models\//, '');
        return `/models/${encodeURIComponent(clean)}`;
      },
      listModelsPath: null,
      buildBody: (_, messages, opts) => {
        const contents = [];
        const systemParts = [];
        for (const msg of messages) {
          if (!msg) continue;
          if (msg.role === 'system') {
            if (msg.content) systemParts.push({ text: String(msg.content) });
          } else {
            contents.push({
              role: (msg.role === 'assistant' || msg.role === 'model') ? 'model' : 'user',
              parts: [{ text: String(msg.content ?? '') }]
            });
          }
        }
        if (contents.length === 0) {
          contents.push({ role: 'user', parts: [{ text: 'Hello' }] });
        }
        const body = { contents };
        if (systemParts.length > 0) {
          body.systemInstruction = { parts: systemParts };
        }
        if (typeof opts.temperature === 'number' || (typeof opts.maxTokens === 'number' && opts.maxTokens > 0)) {
          body.generationConfig = {};
          if (typeof opts.temperature === 'number') body.generationConfig.temperature = opts.temperature;
          if (typeof opts.maxTokens === 'number' && opts.maxTokens > 0) body.generationConfig.maxOutputTokens = opts.maxTokens;
        }
        return body;
      },
      parseResponse: (json) => {
        const candidate = json && Array.isArray(json.candidates) ? json.candidates[0] : null;
        const parts = (candidate && candidate.content && Array.isArray(candidate.content.parts))
          ? candidate.content.parts
          : [];
        const text = parts.map(p => (p && typeof p.text === 'string' ? p.text : '')).join('');
        const usageMeta = (json && json.usageMetadata) || (candidate && candidate.usageMetadata) || null;
        let usage = null;
        if (usageMeta && typeof usageMeta === 'object') {
          const promptTokens = _toFiniteOrNull(usageMeta.promptTokenCount);
          const completionTokens = _toFiniteOrNull(usageMeta.candidatesTokenCount);
          let totalTokens = _toFiniteOrNull(usageMeta.totalTokenCount);
          if (totalTokens === null && promptTokens !== null && completionTokens !== null) {
            totalTokens = promptTokens + completionTokens;
          }
          if (promptTokens !== null || completionTokens !== null || totalTokens !== null) {
            usage = { promptTokens, completionTokens, totalTokens };
          }
        }
        return { text, usage };
      }
    },

    deepseek: {
      defaultModel: null,
      base: 'https://api.deepseek.com/v1',
      requiresKey: true,
      paidOnlyCloud: true,
      verifiesLivePricing: false,
      verifyRemotePricing: false,
      headers: (secret) => ({
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }),
      chatPath: '/chat/completions',
      testPath: () => '/models',
      listModelsPath: '/models',
      buildBody: (model, messages, opts) => {
        const body = { model, messages };
        if (typeof opts.temperature === 'number') body.temperature = opts.temperature;
        if (typeof opts.maxTokens === 'number' && opts.maxTokens > 0) body.max_tokens = opts.maxTokens;
        return body;
      },
      parseResponse: (json) => ({
        text: _extractOpenAIText(json),
        usage: _normalizeOpenAIUsage(json && json.usage)
      })
    },

    openai: {
      defaultModel: null,
      base: 'https://api.openai.com/v1',
      requiresKey: true,
      paidOnlyCloud: true,
      verifiesLivePricing: false,
      verifyRemotePricing: false,
      headers: (secret) => ({
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }),
      chatPath: '/chat/completions',
      testPath: () => '/models',
      listModelsPath: '/models',
      buildBody: (model, messages, opts) => {
        const body = { model, messages };
        if (typeof opts.temperature === 'number') body.temperature = opts.temperature;
        if (typeof opts.maxTokens === 'number' && opts.maxTokens > 0) body.max_tokens = opts.maxTokens;
        return body;
      },
      parseResponse: (json) => ({
        text: _extractOpenAIText(json),
        usage: _normalizeOpenAIUsage(json && json.usage)
      })
    },

    grok: {
      defaultModel: null,
      base: 'https://api.x.ai/v1',
      requiresKey: true,
      paidOnlyCloud: true,
      verifiesLivePricing: false,
      verifyRemotePricing: false,
      headers: (secret) => ({
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      }),
      chatPath: '/chat/completions',
      testPath: () => '/models',
      listModelsPath: '/models',
      buildBody: (model, messages, opts) => {
        const body = { model, messages };
        if (typeof opts.temperature === 'number') body.temperature = opts.temperature;
        if (typeof opts.maxTokens === 'number' && opts.maxTokens > 0) body.max_tokens = opts.maxTokens;
        return body;
      },
      parseResponse: (json) => ({
        text: _extractOpenAIText(json),
        usage: _normalizeOpenAIUsage(json && json.usage)
      })
    },

    generic: {
      defaultModel: null,
      base: '',
      requiresKey: false,
      paidOnlyCloud: false,
      verifiesLivePricing: false,
      // Guardian Fix #6: Remote generic endpoints must verify $0.00 pricing under Zero-Cost Lock;
      // local loopback endpoints (localhost / 127.0.0.0/8 / ::1) preserve offline/local operation.
      verifyRemotePricing: true,
      headers: (secret) => {
        const h = { 'Content-Type': 'application/json', Accept: 'application/json' };
        if (secret) h.Authorization = `Bearer ${secret}`;
        return h;
      },
      chatPath: '/chat/completions',
      testPath: () => '/models',
      listModelsPath: '/models',
      buildBody: (model, messages, opts) => {
        const body = { model, messages };
        if (typeof opts.temperature === 'number') body.temperature = opts.temperature;
        if (typeof opts.maxTokens === 'number' && opts.maxTokens > 0) body.max_tokens = opts.maxTokens;
        return body;
      },
      parseResponse: (json) => ({
        text: _extractOpenAIText(json),
        usage: _normalizeOpenAIUsage(json && json.usage)
      })
    }
  };

  function createProviders(options = {}) {
    // Optional operation-scoped transport. Existing callers retain the original default.
    const operationFetch = typeof options.fetch === "function" ? options.fetch : null;
    let _config = {
      provider: null,
      model: null,
      apiKey: null,
      baseUrl: null
    };

    let _scopeEpoch = 0;
    const _freeModelCacheByScope = new Map();

    function _scrubSecrets(text, explicitSecret) {
      let out = String(text ?? '');
      const sec = explicitSecret || (_config && _config.apiKey) || '';
      if (sec && sec.length >= 4) {
        out = out.split(sec).join('[REDACTED]');
      }
      out = out.replace(/Bearer\s+[A-Za-z0-9._\-]+/gi, 'Bearer [REDACTED]');
      out = out.replace(KEY_PREFIX_RE, '[REDACTED]');
      return out;
    }

    function _throwError(msg, code, extra, explicitSecret) {
      throw new ProvadiaError(_scrubSecrets(msg, explicitSecret), code, extra);
    }

    function _resolveEndpointBase(providerId, provDef, rawBaseUrl, explicitSecret) {
      let candidate = String(rawBaseUrl || provDef.base || '').trim().replace(/\/+$/, '');
      if (!candidate) {
        _throwError(`Base URL is required for provider "${providerId}"`, 'NOT_CONFIGURED', null, explicitSecret);
      }
      if (providerId === 'generic') {
        candidate = candidate.replace(/\/chat\/completions$/i, '').replace(/\/+$/, '');
        if (!/\/v\d+[a-z0-9._-]*$/i.test(candidate)) {
          candidate = `${candidate}/v1`;
        }
      } else if (providerId === 'deepseek' && /^https?:\/\/api\.deepseek\.com$/i.test(candidate)) {
        candidate = `${candidate}/v1`;
      } else if (providerId === 'ollama-cloud') {
        candidate = candidate.replace(/\/v1$/i, '');
      }
      return candidate;
    }

    function _assertReady(requireModel = true) {
      if (!_config.provider) {
        _throwError('Provider not configured', 'NOT_CONFIGURED');
      }
      const provDef = PROVIDER_DEFS[_config.provider];
      if (!provDef) {
        _throwError(`Unsupported provider "${_config.provider}"`, 'NOT_CONFIGURED');
      }
      if (requireModel && !_config.model) {
        _throwError(`Model not configured for provider "${_config.provider}"`, 'NOT_CONFIGURED');
      }
      if (provDef.requiresKey && !_config.apiKey) {
        _throwError(`API key is required for provider "${_config.provider}"`, 'NOT_CONFIGURED');
      }
      const base = _resolveEndpointBase(_config.provider, provDef, _config.baseUrl, _config.apiKey);
      return { provDef, base };
    }

    async function _timedFetch(url, init, timeoutMs = 30000, explicitSecret = '') {
      const fetchFn = operationFetch || _getFetch();
      if (!fetchFn) {
        _throwError('Global fetch is unavailable in this runtime', 'NETWORK_ERROR', null, explicitSecret);
      }
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
      try {
        const merged = ctrl ? Object.assign({}, init, { signal: ctrl.signal }) : init;
        return await fetchFn(url, merged);
      } catch (e) {
        const reason = (e && e.name === 'AbortError')
          ? `Request timed out after ${timeoutMs}ms`
          : (e && e.message ? e.message : 'Network error');
        _throwError(`Network error: ${reason}`, 'NETWORK_ERROR', null, explicitSecret);
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    // Guardian Fix #1: Unconditionally clear all prior provider closure fields first
    function configure(cfg = {}) {
      const prevProvider = _config.provider;
      const prevBaseUrl = _config.baseUrl;
      const prevApiKey = _config.apiKey;

      _config = { provider: null, model: null, apiKey: null, baseUrl: null };

      const next = (cfg && typeof cfg === 'object') ? cfg : {};
      const normProv = normalizeProviderId(next.provider);

      if (!normProv) {
        _scopeEpoch++;
        _freeModelCacheByScope.clear();
        return undefined;
      }

      const provDef = PROVIDER_DEFS[normProv];
      const nextBaseUrl = (typeof next.baseUrl === 'string' && next.baseUrl.trim())
        ? next.baseUrl.trim()
        : null;
      const nextApiKey = (typeof next.apiKey === 'string' && next.apiKey.trim())
        ? next.apiKey.trim()
        : null;

      _config.provider = normProv;
      _config.model = (typeof next.model === 'string' && next.model.trim())
        ? next.model.trim()
        : (provDef ? provDef.defaultModel : null);
      _config.apiKey = nextApiKey;
      _config.baseUrl = nextBaseUrl;

      if (prevProvider !== normProv || prevBaseUrl !== nextBaseUrl || prevApiKey !== nextApiKey) {
        _scopeEpoch++;
        _freeModelCacheByScope.clear();
      }

      return undefined;
    }

    function getConfig() {
      const provDef = _config.provider ? PROVIDER_DEFS[_config.provider] : null;
      let resolvedBase = _config.baseUrl;
      if (_config.provider === 'generic' && resolvedBase) {
        try {
          resolvedBase = _resolveEndpointBase('generic', provDef, resolvedBase, _config.apiKey);
        } catch (_) {}
      }
      return {
        provider: _config.provider,
        model: _config.model,
        baseUrl: resolvedBase,
        hasKey: Boolean(_config.apiKey)
      };
    }

    // Guardian Fix #4: Never throws; returns structured error when unconfigured or failing
    async function testConnection() {
      const start = _now();
      const snapProvider = _config ? _config.provider : null;
      const snapModel = _config ? _config.model : null;
      const snapSecret = _config ? _config.apiKey : null;

      if (!snapProvider) {
        return {
          ok: false,
          provider: null,
          model: null,
          latencyMs: 0,
          code: 'NOT_CONFIGURED',
          error: '[NOT_CONFIGURED] Provider not configured.'
        };
      }

      try {
        const { provDef, base } = _assertReady(true);
        const rawTestPath = typeof provDef.testPath === 'function'
          ? provDef.testPath(snapModel)
          : (provDef.listModelsPath || '/models');
        const url = base + rawTestPath;
        const headers = Object.assign({}, provDef.headers(snapSecret || ''));
        delete headers['Content-Type'];

        const resp = await _timedFetch(url, { method: 'GET', headers }, 15000, snapSecret || '');
        const latency = Math.max(0, _now() - start);
        if (!resp.ok) {
          let txt = '';
          try { txt = await resp.text(); } catch (_) {}
          return {
            ok: false,
            provider: snapProvider,
            model: snapModel,
            latencyMs: latency,
            code: 'HTTP_ERROR',
            error: _scrubSecrets(`HTTP ${resp.status}: ${txt.slice(0, 240)}`, snapSecret)
          };
        }
        return { ok: true, provider: snapProvider, model: snapModel, latencyMs: latency, error: null };
      } catch (e) {
        const latency = Math.max(0, _now() - start);
        const errCode = (e && typeof e.code === 'string' && CONTRACT_ERROR_CODES.includes(e.code))
          ? e.code
          : 'NETWORK_ERROR';
        return {
          ok: false,
          provider: snapProvider,
          model: snapModel,
          latencyMs: latency,
          code: errCode,
          error: _scrubSecrets(`[${errCode}] ${e && e.message ? e.message : 'Connection test failed'}`, snapSecret)
        };
      }
    }

    function _canCacheVerifiedScope(provider, base) {
      if (provider === 'openrouter') {
        return isOfficialOpenRouterUrl(base) || isLocalLoopbackUrl(base);
      }
      if (provider === 'ollama-cloud') {
        return isOfficialOllamaCloudUrl(base) || isLocalLoopbackUrl(base);
      }
      return true;
    }

    // Uses explicit snapshotted credentials (never mutable _config) to avoid async TOCTOU leaks
    async function _fetchScopedZeroPricedCatalogue(provider, provDef, base, snapApiKey) {
      const callEpoch = _scopeEpoch;
      const headers = Object.assign({}, provDef.headers(snapApiKey || ''));
      delete headers['Content-Type'];

      let resp = await _timedFetch(base + provDef.listModelsPath, { method: 'GET', headers }, 20000, snapApiKey || '');
      if (resp.status === 404 && provDef.fallbackModelsPath) {
        resp = await _timedFetch(base + provDef.fallbackModelsPath, { method: 'GET', headers }, 20000, snapApiKey || '');
      }

      if (!resp.ok) {
        let txt = '';
        try { txt = await resp.text(); } catch (_) {}
        _throwError(`HTTP ${resp.status}: ${txt.slice(0, 240)}`, 'HTTP_ERROR', { status: resp.status }, snapApiKey);
      }

      let json;
      try {
        json = await resp.json();
      } catch (_) {
        _throwError(`Bad JSON response from ${provider} model catalogue`, 'BAD_RESPONSE', null, snapApiKey);
      }

      const rawList = (json && Array.isArray(json.data))
        ? json.data
        : (json && Array.isArray(json.models) ? json.models : null);
      if (!rawList) {
        _throwError(`${provider} model catalogue missing models array`, 'BAD_RESPONSE', null, snapApiKey);
      }

      const rawMap = new Map();
      const verifiedFreeModels = [];
      for (const item of rawList) {
        if (!item || typeof item !== 'object') continue;
        const id = typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : (typeof item.name === 'string' && item.name.trim() ? item.name.trim() : '');
        if (!id) continue;
        rawMap.set(id, item);
        if (isStrictlyZeroPriced(item.pricing)) {
          verifiedFreeModels.push({
            id,
            name: item.name || id,
            contextLength: item.context_length ?? null
          });
        }
      }

      if (_scopeEpoch === callEpoch && _canCacheVerifiedScope(provider, base)) {
        const scopeKey = `${provider}::${base}`;
        _freeModelCacheByScope.set(scopeKey, {
          timestamp: _now(),
          models: verifiedFreeModels,
          rawMap
        });
      }
      return { verifiedFreeModels, rawMap };
    }

    async function listFreeModels() {
      if (
        !_config.provider ||
        (_config.provider !== 'openrouter' && _config.provider !== 'ollama-cloud' && _config.provider !== 'generic')
      ) {
        _throwError('listFreeModels is only supported for OpenRouter, Ollama Cloud, and Generic endpoints', 'NOT_CONFIGURED');
      }
      const snapProvider = _config.provider;
      const snapApiKey = _config.apiKey || '';
      const { provDef, base } = _assertReady(false);
      const { verifiedFreeModels } = await _fetchScopedZeroPricedCatalogue(snapProvider, provDef, base, snapApiKey);
      return _clone(verifiedFreeModels);
    }

    // Guardian Fix #5, #6 & #7:
    //   1. Custom, unverified remote endpoints on OpenRouter (or Ollama Cloud) fail closed immediately under Zero-Cost Lock.
    //   2. Remote OpenRouter calls (https://openrouter.ai/api/v1) NEVER skip live $0.00 catalogue verification, even for 'openrouter/free'.
    //   3. Local loopback ('localhost', '127.0.0.0/8', '::1') preserves legitimate local/offline operation while still rejecting
    //      any loopback catalogue entry with missing/invalid/non-zero pricing.
    //   4. Evaluates ONLY immutable `reqSnap.model` and aborts if `_config` mutated mid-verification.
    async function _ensureZeroPricedModelAllowed(reqSnap, provDef, base) {
      const { provider, model, apiKey, rawBaseUrl } = reqSnap;
      if (!model) {
        _throwError(`Model not configured for ${provider}`, 'NOT_CONFIGURED', null, apiKey);
      }

      const isLoopback = isLocalLoopbackUrl(base);

      if (provider === 'openrouter' && !isOfficialOpenRouterUrl(base) && !isLoopback) {
        _throwError(
          `Custom OpenRouter endpoint "${base}" has unverified remote pricing and is refused while Zero-Cost Lock (freeOnly) is active`,
          'PAID_MODEL_REFUSED',
          null,
          apiKey
        );
      }

      if (provider === 'ollama-cloud' && !isOfficialOllamaCloudUrl(base) && !isLoopback) {
        _throwError(
          `Custom Ollama Cloud endpoint "${base}" has unverified remote pricing and is refused while Zero-Cost Lock (freeOnly) is active`,
          'PAID_MODEL_REFUSED',
          null,
          apiKey
        );
      }

      const scopeKey = `${provider}::${base}`;
      const cached = _freeModelCacheByScope.get(scopeKey);
      const cacheFresh = Boolean(cached && (_now() - cached.timestamp) <= FREE_CACHE_TTL_MS);

      // Local loopback 'openrouter/free' preserves local offline harnesses where /models is empty,
      // while failing closed if loopback /models lists 'openrouter/free' without strict $0.00 pricing.
      if (isLoopback && provider === 'openrouter' && model === 'openrouter/free') {
        if (cacheFresh && cached.rawMap.has('openrouter/free')) {
          const entry = cached.rawMap.get('openrouter/free');
          if (!isStrictlyZeroPriced(entry.pricing)) {
            _throwError(
              'Model "openrouter/free" reported invalid or non-zero pricing in catalogue',
              'PAID_MODEL_REFUSED',
              null,
              apiKey
            );
          }
        }
        return;
      }

      let verifiedModels = cacheFresh ? cached.models : null;
      if (!cacheFresh) {
        try {
          const fetched = await _fetchScopedZeroPricedCatalogue(provider, provDef, base, apiKey);
          verifiedModels = fetched.verifiedFreeModels;
        } catch (err) {
          if (err && err.code === 'PAID_MODEL_REFUSED') throw err;
          _throwError(
            `Cannot verify "${model}" on ${provider} $0.00 catalogue while Zero-Cost Lock (freeOnly) is active (${err && err.message ? err.message : 'catalogue unavailable'})`,
            'PAID_MODEL_REFUSED',
            null,
            apiKey
          );
        }
      }

      // Check the IMMUTABLE snapshotted `model` from call entry — never `_config.model`!
      const allowed = Boolean(
        Array.isArray(verifiedModels) &&
        verifiedModels.some(m => m.id === model)
      );

      if (!allowed) {
        _throwError(
          `Model "${model}" on "${provider}" does not have verified $0.00 pricing in the live catalogue (paid, invalid, or unknown pricing refused under Zero-Cost Lock)`,
          'PAID_MODEL_REFUSED',
          null,
          apiKey
        );
      }

      // Post-await TOCTOU barrier: reject if session disconnected, provider changed, or model switched mid-verification
      if (!_config.provider || _config.provider !== provider || _config.baseUrl !== rawBaseUrl) {
        _throwError(
          'Provider session changed or disconnected during asynchronous pricing verification',
          'NOT_CONFIGURED',
          null,
          apiKey
        );
      }
      if (_config.model !== model) {
        _throwError(
          `Active model changed from "${model}" to "${_config.model}" during asynchronous pricing verification; request refused under Zero-Cost Lock`,
          'PAID_MODEL_REFUSED',
          null,
          apiKey
        );
      }
    }

    async function chat(messages, opts = {}) {
      const safeOpts = (opts && typeof opts === 'object') ? opts : {};
      const { provDef, base } = _assertReady(true);

      // Immutable request snapshot captured prior to any async boundary (Guardian Fix #5)
      const reqSnap = Object.freeze({
        provider: _config.provider,
        model: _config.model,
        apiKey: _config.apiKey,
        rawBaseUrl: _config.baseUrl
      });

      if (!Array.isArray(messages) || messages.length === 0) {
        _throwError('chat(messages) requires a non-empty messages array', 'BAD_RESPONSE', null, reqSnap.apiKey);
      }

      // Enforce Zero-Cost Lock BEFORE any chat request leaves the machine
      if (safeOpts.freeOnly) {
        if (reqSnap.provider === 'gemini' && !isOfficialGeminiUrl(base) && !isLocalLoopbackUrl(base)) {
          _throwError(
            `Custom Gemini endpoint "${base}" has unverified remote pricing and is refused while Zero-Cost Lock (freeOnly) is active`,
            'PAID_MODEL_REFUSED',
            null,
            reqSnap.apiKey
          );
        }
        const requiresRemotePricingCheck = Boolean(
          provDef.verifyRemotePricing && !isLocalLoopbackUrl(base)
        );
        if (provDef.verifiesLivePricing || requiresRemotePricingCheck) {
          await _ensureZeroPricedModelAllowed(reqSnap, provDef, base);
        } else if (provDef.paidOnlyCloud) {
          _throwError(
            `Provider "${reqSnap.provider}" requires paid billing and is refused while freeOnly is active`,
            'PAID_MODEL_REFUSED',
            null,
            reqSnap.apiKey
          );
        }
      }

      const path = typeof provDef.chatPath === 'function'
        ? provDef.chatPath(reqSnap.model)
        : provDef.chatPath;
      const url = base + path;
      const headers = provDef.headers(reqSnap.apiKey || '');
      const cleanMessages = messages.map(m => ({
        role: String((m && m.role) || 'user'),
        content: String((m && m.content) ?? '')
      }));
      const body = provDef.buildBody(reqSnap.model, cleanMessages, safeOpts);
      const timeoutMs = (typeof safeOpts.timeoutMs === 'number' && safeOpts.timeoutMs > 0)
        ? safeOpts.timeoutMs
        : 45000;

      const resp = await _timedFetch(
        url,
        {
          method: 'POST',
          headers,
          body: JSON.stringify(body)
        },
        timeoutMs,
        reqSnap.apiKey || ''
      );

      if (!resp.ok) {
        let txt = '';
        try { txt = await resp.text(); } catch (_) {}
        _throwError(`HTTP ${resp.status}: ${txt.slice(0, 260)}`, 'HTTP_ERROR', { status: resp.status }, reqSnap.apiKey);
      }

      let json;
      try {
        json = await resp.json();
      } catch (_) {
        _throwError('Bad JSON response', 'BAD_RESPONSE', null, reqSnap.apiKey);
      }

      let parsed;
      try {
        parsed = provDef.parseResponse(json);
      } catch (_) {
        _throwError('Failed to parse provider response', 'BAD_RESPONSE', null, reqSnap.apiKey);
      }

      const text = typeof parsed.text === 'string' ? parsed.text.trim() : '';
      if (!text) {
        _throwError(`Provider "${reqSnap.provider}" returned an empty completion`, 'BAD_RESPONSE', null, reqSnap.apiKey);
      }

      return {
        text: parsed.text,
        usage: parsed.usage || null,
        provider: reqSnap.provider,
        model: (json && typeof json.model === 'string' && json.model) ? json.model : reqSnap.model
      };
    }

    const instance = {
      configure,
      getConfig,
      testConnection,
      chat,
      listFreeModels
    };

    Object.defineProperty(instance, '__pcn0141Normalized', {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false
    });
    Object.defineProperty(instance, '__pcn0141OllamaCloudVerified', {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false
    });
    Object.defineProperty(instance, '__pcn0141Guardian6Verified', {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false
    });
    Object.defineProperty(instance, '__pcn0141Guardian7Verified', {
      value: true,
      enumerable: false,
      configurable: false,
      writable: false
    });

    return instance;
  }

  const defaultEngine = createProviders();
  const API = Object.assign(defaultEngine, {
    createProviders,
    createProvadiaProviderEngine: createProviders,
    normalizeProviderId,
    isStrictlyZeroPriced,
    isLocalLoopbackUrl,
    isOfficialOpenRouterUrl,
    CANONICAL_PROVIDERS,
    CONTRACT_ERROR_CODES
  });

  if (typeof window !== 'undefined') {
    window.ProvadiaProviders = API;
    window.ProvadiaProviderEngine = API;
    window.ProviderEngine = API;
    window.createProvadiaProviders = createProviders;
    window.createProvadiaProviderEngine = createProviders;
  }
  if (typeof global !== 'undefined' && global !== (typeof window !== 'undefined' ? window : null)) {
    global.ProvadiaProviders = API;
  }
  if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
    module.exports = API;
  }

  // --------------------- Repaired Node Self-Test ---------------------
  if (typeof module !== 'undefined' && typeof require !== 'undefined' && require.main === module) {
    const assert = (cond, msg) => {
      if (!cond) throw new Error('ASSERTION FAILED: ' + msg);
    };

    const recorded = [];

    function mockFetch(input, init = {}) {
      const url = typeof input === 'string' ? input : (input && input.url ? input.url : String(input));
      const method = (init.method || 'GET').toUpperCase();
      const headers = init.headers || {};
      let body = null;
      if (init.body) {
        try { body = JSON.parse(init.body); } catch (_) { body = init.body; }
      }
      recorded.push({ url, method, headers: _clone(headers), body });

      if (url === 'https://openrouter.ai/api/v1/models') {
        return Promise.resolve(new Response(JSON.stringify({
          data: [
            { id: 'openrouter/free', name: 'Free Models Router', context_length: 200000, pricing: { prompt: '0', completion: '0' } },
            { id: 'google/gemma-4-31b-it:free', name: 'Google: Gemma 4 31B (free)', context_length: 262144, pricing: { prompt: '0', completion: '0' } },
            { id: 'openrouter/paid', name: 'Paid Model', context_length: 16384, pricing: { prompt: '0.0005', completion: '0.0015' } }
          ]
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }

      if (url.endsWith('/api/tags')) {
        return Promise.resolve(new Response(JSON.stringify({
          models: [{ name: 'gemma4:26b' }]
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }

      if (url.endsWith('/api/chat')) {
        return Promise.resolve(new Response(JSON.stringify({
          model: (body && body.model) || 'gemma4:26b',
          message: { role: 'assistant', content: 'Ollama mock reply' }
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }

      if (url.includes('generativelanguage.googleapis.com')) {
        if (method === 'GET') {
          return Promise.resolve(new Response(JSON.stringify({
            name: 'models/gemini-2.5-flash'
          }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
        }
        return Promise.resolve(new Response(JSON.stringify({
          candidates: [{
            content: { parts: [{ text: 'Gemini mock reply' }] }
          }],
          usageMetadata: {
            promptTokenCount: 6,
            candidatesTokenCount: 2,
            totalTokenCount: 8
          }
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }

      if (method === 'GET' && url.endsWith('/models')) {
        return Promise.resolve(new Response(JSON.stringify({
          data: [{ id: 'test-model' }]
        }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }

      return Promise.resolve(new Response(JSON.stringify({
        choices: [{ message: { content: 'Mock reply' } }],
        usage: { prompt_tokens: 5, completion_tokens: 3, total_tokens: 8 }
      }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }

    const originalFetch = globalThis.fetch;
    globalThis.fetch = mockFetch;

    ;(async () => {
      let pass = 0;
      let fail = 0;
      const report = (ok, name) => {
        if (ok) {
          pass++;
          console.log(`PASS: ${name}`);
        } else {
          fail++;
          console.log(`FAIL: ${name}`);
        }
      };

      const allProviders = Object.keys(PROVIDER_DEFS);

      for (const prov of allProviders) {
        try {
          const cfg = {
            provider: prov,
            apiKey: prov === 'ollama-local' ? '' : 'TESTKEY',
            model: PROVIDER_DEFS[prov].defaultModel || 'test-model'
          };
          if (prov === 'generic') {
            cfg.baseUrl = 'http://localhost:8000';
          }
          const cfgRet = API.configure(cfg);
          assert(cfgRet === undefined, `${prov} configure() returns undefined`);

          recorded.length = 0;
          const result = await API.chat([
            { role: 'system', content: 'System rule' },
            { role: 'assistant', content: 'Prior turn' },
            { role: 'user', content: 'Hello' }
          ]);

          const req = recorded[0];
          assert(req && req.method === 'POST', `${prov} POST request recorded`);

          const expectedBase = prov === 'generic'
            ? 'http://localhost:8000/v1'
            : PROVIDER_DEFS[prov].base;
          const expectedPath = typeof PROVIDER_DEFS[prov].chatPath === 'function'
            ? PROVIDER_DEFS[prov].chatPath(API.getConfig().model)
            : PROVIDER_DEFS[prov].chatPath;
          assert(req.url === expectedBase + expectedPath, `${prov} URL correct (${req.url})`);

          if (prov === 'gemini') {
            assert(req.headers['x-goog-api-key'] === 'TESTKEY', 'gemini x-goog-api-key header present');
            assert(!req.headers.Authorization, 'gemini does not use Bearer header');
          } else if (prov === 'ollama-local') {
            assert(!req.headers.Authorization, 'ollama-local omits auth header when no key supplied');
          } else {
            assert(req.headers.Authorization === 'Bearer TESTKEY', `${prov} Bearer auth header present`);
          }

          if (prov === 'gemini') {
            assert(Array.isArray(req.body.contents), 'gemini body contains contents');
            assert(req.body.contents[0].role === 'model', 'gemini maps assistant role to model');
            assert(req.body.systemInstruction.parts[0].text === 'System rule', 'gemini sets systemInstruction');
          } else if (prov === 'ollama-local') {
            assert(req.body.stream === false, 'ollama-local sets stream:false');
            assert(Array.isArray(req.body.messages), 'ollama-local includes messages');
          } else {
            assert(req.body.model !== undefined, `${prov} includes model`);
            assert(Array.isArray(req.body.messages), `${prov} includes messages`);
          }

          assert(
            result.text === 'Mock reply' || result.text === 'Gemini mock reply' || result.text === 'Ollama mock reply',
            `${prov} result text parsed`
          );
          assert(result.provider === prov, `${prov} canonical provider returned`);
          if (prov === 'ollama-local') {
            assert(result.usage === null, 'ollama-local returns null usage when counts omitted');
          } else {
            assert(
              result.usage && typeof result.usage.promptTokens === 'number' && typeof result.usage.totalTokens === 'number',
              `${prov} normalized camelCase usage returned`
            );
          }
          report(true, `Provider ${prov} chat request`);
        } catch (e) {
          report(false, `Provider ${prov} chat request – ${e.message}`);
        }
      }

      try {
        API.configure({ provider: 'openrouter', apiKey: 'TESTKEY', model: 'openrouter/free' });
        const freeModels = await API.listFreeModels();
        assert(Array.isArray(freeModels) && freeModels.length === 2, 'listFreeModels filters strictly zero-priced models');
        assert(freeModels.some(m => m.id === 'google/gemma-4-31b-it:free'), 'Gemma 4 31B free included');

        API.configure({ provider: 'openrouter', apiKey: 'TESTKEY', model: 'openrouter/paid' });
        recorded.length = 0;
        let refusedWarm = false;
        try {
          await API.chat([{ role: 'user', content: 'Hello' }], { freeOnly: true });
        } catch (e) {
          refusedWarm = e.code === 'PAID_MODEL_REFUSED';
        }
        assert(refusedWarm, 'Warm-cache freeOnly refuses paid model with PAID_MODEL_REFUSED');
        assert(recorded.length === 0, 'Warm-cache refusal sends 0 requests');

        API.configure({});
        API.configure({ provider: 'openrouter', apiKey: 'TESTKEY', model: 'openrouter/paid' });
        recorded.length = 0;
        let refusedCold = false;
        try {
          await API.chat([{ role: 'user', content: 'Hello' }], { freeOnly: true });
        } catch (e) {
          refusedCold = e.code === 'PAID_MODEL_REFUSED';
        }
        const postCount = recorded.filter(r => r.method === 'POST' || r.url.includes('/chat/completions')).length;
        assert(refusedCold, 'Cold-cache freeOnly refuses paid model with PAID_MODEL_REFUSED');
        assert(postCount === 0, 'Cold-cache refusal sends 0 chat POST requests');

        recorded.length = 0;
        const paidAllowed = await API.chat([{ role: 'user', content: 'Hello' }], { freeOnly: false });
        assert(paidAllowed.text === 'Mock reply', 'Deliberate paid model allowed when freeOnly is false');
        report(true, 'OpenRouter freeOnly guard & deliberate paid freedom (Check 9 / 9b)');
      } catch (e) {
        report(false, `OpenRouter freeOnly guard – ${e.message}`);
      }

      try {
        const engA = API.createProviders();
        const engB = API.createProviders();
        engA.configure({ provider: 'ollama_local', model: 'gemma4:26b' });
        engB.configure({ provider: 'custom_openai', model: 'm2', baseUrl: 'http://127.0.0.1:9000/v1/' });
        assert(engA.getConfig().provider === 'ollama-local', 'ollama_local normalized to ollama-local');
        assert(engB.getConfig().provider === 'generic', 'custom_openai normalized to generic');
        assert(engB.getConfig().baseUrl === 'http://127.0.0.1:9000/v1', 'generic /v1 not duplicated');

        recorded.length = 0;
        await engB.chat([{ role: 'user', content: 'test' }], { freeOnly: true });
        assert(recorded[0].url === 'http://127.0.0.1:9000/v1/chat/completions', 'local loopback generic /v1/chat/completions exact under freeOnly');

        engB.configure({ provider: 'generic', model: 'test-model', baseUrl: 'https://remote-endpoint.invalid', apiKey: 'TESTKEY' });
        recorded.length = 0;
        let remRefused = false;
        try {
          await engB.chat([{ role: 'user', content: 'test' }], { freeOnly: true });
        } catch (e) {
          remRefused = e.code === 'PAID_MODEL_REFUSED';
        }
        assert(remRefused && recorded.filter(r => r.method === 'POST').length === 0, 'remote generic unknown pricing refused under freeOnly with 0 POSTs');

        recorded.length = 0;
        const remUnlocked = await engB.chat([{ role: 'user', content: 'test' }], { freeOnly: false });
        assert(remUnlocked.text === 'Mock reply' && recorded[0].url === 'https://remote-endpoint.invalid/v1/chat/completions', 'remote generic permitted when freeOnly is false');

        engB.configure({ provider: 'generic', model: 'm2' });
        let missingBaseCode = null;
        try {
          await engB.chat([{ role: 'user', content: 'test' }]);
        } catch (e) {
          missingBaseCode = e.code;
        }
        assert(missingBaseCode === 'NOT_CONFIGURED', 'generic without baseUrl throws NOT_CONFIGURED');
        report(true, 'PCN-0141 alias, generic /v1, loopback vs remote freeOnly, NOT_CONFIGURED & factory isolation');
      } catch (e) {
        report(false, `PCN-0141 checks – ${e.message}`);
      }

      try {
        const dummySecret = 'TEST_CREDENTIAL_SECRET_12345';
        API.configure({ provider: 'openrouter', apiKey: dummySecret, model: 'openrouter/free' });
        globalThis.fetch = () => Promise.resolve(new Response(`Unauthorized for ${dummySecret}`, { status: 401 }));
        const connResult = await API.testConnection();
        assert(connResult.ok === false && connResult.error.includes('401'), 'testConnection handles 401');
        assert(!connResult.error.includes(dummySecret), 'testConnection scrubs leaked API credential');

        globalThis.fetch = () => Promise.reject(new Error(`ECONNREFUSED Bearer ${dummySecret}`));
        const netResult = await API.testConnection();
        assert(netResult.ok === false && netResult.error.includes('NETWORK_ERROR'), 'testConnection never throws on network failure');
        assert(!netResult.error.includes(dummySecret), 'testConnection scrubs Bearer credential');
        report(true, 'testConnection 401/network handling & secret scrubbing');
      } catch (e) {
        report(false, `testConnection 401/network handling – ${e.message}`);
      }

      globalThis.fetch = originalFetch;

      console.log(`SELF-TEST: ${pass}/${pass + fail} PASS`);
      process.exit(fail === 0 ? 0 : 1);
    })();
  }
})(typeof window !== 'undefined' ? window : globalThis);
