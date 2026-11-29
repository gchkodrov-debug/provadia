/* ============================================================================
   PROVADIA — Shared Living Intelligence boot (captain integration, 2026-11-29)
   Builds ONE contract engine from Gemini 2's approved PCN-0141 shared engine
   (provadia_providers.js + provadia_shim.js), restores the customer's saved
   configuration from THIS DEVICE ONLY (localStorage), and publishes it as
   window.ProvadiaSharedEngine — the preload the #501 Living Software socket
   binds to (bindingMode "shared-external"), replacing the simulated harness.
   The customer's key never leaves this device except to the provider the
   customer chose. Nothing here ever throws: if the engine is unavailable the
   host application keeps its own fallback, and the failure stays visible via
   window.ProvadiaShared.engine === null.
   ============================================================================ */
(function () {
  "use strict";
  var KEY = "provadia.intelligence.config.v1";
  var FIELDS = ["provider", "model", "apiKey", "baseUrl", "freeOnly"];

  function pick(cfg) {
    var out = {};
    if (!cfg) return out;
    FIELDS.forEach(function (f) { if (cfg[f] !== undefined) out[f] = cfg[f]; });
    return out;
  }
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function save(cfg) {
    try {
      if (cfg) window.localStorage.setItem(KEY, JSON.stringify(pick(cfg)));
      else window.localStorage.removeItem(KEY);
    } catch (e) { /* storage unavailable: session-only configuration */ }
  }

  var engine = null;
  try {
    if (typeof window.createProvadiaProviders === "function") {
      var rawEngine = window.createProvadiaProviders();
      engine = (typeof window.normalizeProvadiaProviderEngine === "function")
        ? window.normalizeProvadiaProviderEngine(rawEngine)
        : rawEngine;
    }
  } catch (e) { engine = null; }

  if (engine) {
    window.ProvadiaSharedEngine = engine;
    var saved = load();
    if (saved && saved.provider) {
      try { engine.configure(pick(saved)); } catch (e) { /* surfaced by testConnection */ }
    }
  }

  /* Each room operation gets its own engine and immutable authorization predicate.
     A later grant cannot revive an older operation. No global fetch replacement. */
  function createOperation(cfg, authorized, signal) {
    if (typeof authorized !== "function" || !authorized() || (signal && signal.aborted)) {
      throw new Error("Provadia: operation authorization revoked");
    }
    var raw = window.createProvadiaProviders({fetch: function(input, init) {
      if (!authorized() || (signal && signal.aborted)) {
        return Promise.reject(new Error("Provadia: operation authorization revoked"));
      }
      var opts = Object.assign({}, init || {});
      if (signal) {
        if (opts.signal && typeof AbortSignal.any === "function") opts.signal = AbortSignal.any([opts.signal, signal]);
        else if (!opts.signal) opts.signal = signal;
        else {
          var ctrl = new AbortController();
          var signals = [opts.signal, signal];
          signals.forEach(function(s) { if (s.aborted) ctrl.abort(); else s.addEventListener("abort", function(){ctrl.abort();}, {once:true}); });
          opts.signal = ctrl.signal;
        }
      }
      // Last synchronous check before invoking the transport. Applies to every provider request.
      if (!authorized() || (signal && signal.aborted)) return Promise.reject(new Error("Provadia: operation authorization revoked"));
      return window.fetch(input, opts);
    }});
    var scoped = typeof window.normalizeProvadiaProviderEngine === "function"
      ? window.normalizeProvadiaProviderEngine(raw) : raw;
    scoped.configure(pick(cfg));
    return scoped;
  }

  window.ProvadiaShared = {
    engine: engine,
    configKey: KEY,
    load: load,
    save: save,
    createOperation: createOperation,
    apply: function (cfg) {
      save(cfg);
      if (engine && cfg) { try { engine.configure(pick(cfg)); } catch (e) {} }
    },
    clear: function () {
      save(null);
      if (engine) {
        try { engine.configure({ provider: null, model: null, apiKey: null, baseUrl: null }); } catch (e) {}
      }
    }
  };
})();
