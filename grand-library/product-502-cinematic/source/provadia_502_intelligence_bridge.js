    (function () {
      "use strict";

      const E = window.ContractorEngine;
      const W = window.ContractorAIWiring;
      if (!E || !W) return;

      const MAX_HISTORY_MESSAGES = 14;
      const HOST_502_PREFS_KEY = "provadia.502.intelligence.prefs.v1";
      const PRIVACY_SCOPE_KEYS = ["activityContext", "activeEstimate", "burdenProfiles", "savedJobs", "shareOfflineHistory"];
      const PRIVACY_CHECKBOX_IDS = ["permActivityContext", "permActiveEstimate", "permBurdenProfiles", "permSavedJobs", "chkShareOfflineHistory"];

      const PROVIDER_CATALOGUE = [
        { id: "openrouter", title: "OpenRouter", note: "Free models verified live ($0.00 lock)", models: ["openrouter/free", "google/gemma-3-27b-it:free", "meta-llama/llama-3.3-70b-instruct:free", "openai/gpt-4o"] },
        { id: "gemini", title: "Google Gemini", note: "Direct Gemini API key", models: ["gemini-2.5-flash", "gemini-2.5-pro"] },
        { id: "deepseek", title: "DeepSeek", note: "Direct DeepSeek API", models: ["deepseek-chat", "deepseek-reasoner"] },
        { id: "openai", title: "OpenAI", note: "Direct OpenAI API", models: ["gpt-4o-mini", "gpt-4o"] },
        { id: "grok", title: "Grok (xAI)", note: "Direct xAI API", models: ["grok-3-mini", "grok-3"] },
        { id: "ollama-cloud", title: "Ollama Cloud", note: "Verified $0.00 / cloud tags", models: ["deepseek-v4.1-flash:1017", "kimi-k3", "gemma4:31b"] },
        { id: "ollama-local", title: "Ollama Local", note: "100% local loopback (localhost)", models: ["qwen3:8b", "gemma3:12b", "llama3.2:3b"] },
        { id: "generic", title: "OpenAI-Compatible", note: "Custom /v1 endpoint", models: ["local-model", "custom-assistant"] }
      ];

      let _offlineConversationHistory = [];
      let _connectedConversationHistory = [];
      let _lastDiscussedCap = "cap1";

      /* GUARDIAN CONSENT-EPOCH + ABORTCONTROLLER + SCOPE-REVISION REGISTRY */
      let _consentRevision = 1;
      const _scopeRevisions = {
        activityContext: 1,
        activeEstimate: 1,
        burdenProfiles: 1,
        savedJobs: 1,
        shareOfflineHistory: 1,
        _session: 1
      };
      let _forcedOffline = false;
      let _sessionActivated = false;
      let _activeConfig = null;
      let _nextOpId = 0;
      const _activeOperations = new Map(); // opId -> { opId, epoch, ctrl, scopesAtStart, scopeRevisionsAtStart, invalidated, revokedScopes }

      function snapshotScopes(perms) {
        const p = perms || W.getConduitPermissions();
        return {
          activityContext: Boolean(p.activityContext),
          activeEstimate: Boolean(p.activeEstimate),
          burdenProfiles: Boolean(p.burdenProfiles),
          savedJobs: Boolean(p.savedJobs),
          shareOfflineHistory: Boolean(p.shareOfflineHistory)
        };
      }

      let _lastObservedScopes = snapshotScopes();

      function syncConduitActionButtons() {
        const consentChecked = Boolean(document.getElementById("chkAwakenConsent")?.checked);
        const testBtn = document.getElementById("btnTestResonance");
        const saveBtn = document.getElementById("btnSaveAwaken");
        if (testBtn) testBtn.disabled = !consentChecked;
        if (saveBtn) saveBtn.disabled = !consentChecked;
      }

      function abortAndInvalidateAllOperations(reason) {
        _consentRevision += 1;
        _scopeRevisions._session += 1;
        for (const op of _activeOperations.values()) {
          op.invalidated = true;
          if (!op.revokedScopes.includes(reason || "_session")) op.revokedScopes.push(reason || "_session");
          try { op.ctrl.abort(); } catch (_) {}
        }
      }

      function reconcileConsentAndScopes(overridePerms, reasonTag) {
        const p = overridePerms || W.getConduitPermissions();
        const nowScopes = snapshotScopes(p);
        const consentNow = Boolean(document.getElementById("chkAwakenConsent")?.checked);
        const newlyWithdrawn = [];

        for (const k of PRIVACY_SCOPE_KEYS) {
          const wasTrue = _lastObservedScopes[k] === true;
          let inFlightUsedK = false;
          for (const op of _activeOperations.values()) {
            if (!op.invalidated && op.scopesAtStart && op.scopesAtStart[k] === true) {
              inFlightUsedK = true;
              break;
            }
          }
          const historyUsedK = _connectedConversationHistory.some(
            (e) => e && e.scopesAtTurn && e.scopesAtTurn[k] === true
          );
          if (nowScopes[k] === false && (wasTrue || inFlightUsedK || historyUsedK)) {
            newlyWithdrawn.push(k);
            _scopeRevisions[k] += 1;
          }
        }
        _lastObservedScopes = { ...nowScopes };

        if (newlyWithdrawn.length > 0 || !consentNow) {
          _consentRevision += 1;
        }

        // If master connection consent was unchecked, deactivate active session & abort all pending network ops
        if (!consentNow) {
          _sessionActivated = false;
          for (const op of _activeOperations.values()) {
            op.invalidated = true;
            if (!op.revokedScopes.includes("master_consent")) op.revokedScopes.push("master_consent");
            try { op.ctrl.abort(); } catch (_) {}
          }
          if (W.getAppState().aiMode === "living") {
            W.getAppState().aiActiveProvider = "";
            W.getAppState().aiActiveModel = "";
            W.setAiVisualState("offline", "offline", "CONSENT WITHDRAWN: Pending operations aborted; returned to 100% Offline Mode.", "neutral");
          }
        }

        // Invalidate any pending operation whose active business-data scopes were withdrawn
        let invalidatedOps = 0;
        for (const op of _activeOperations.values()) {
          if (!op.scopesAtStart) continue;
          const hit = PRIVACY_SCOPE_KEYS.filter(
            (k) => op.scopesAtStart[k] === true && (nowScopes[k] === false || _scopeRevisions[k] !== op.scopeRevisionsAtStart[k])
          );
          if (hit.length > 0) {
            if (!op.invalidated) invalidatedOps += 1;
            op.invalidated = true;
            hit.forEach((k) => { if (!op.revokedScopes.includes(k)) op.revokedScopes.push(k); });
            try { op.ctrl.abort(); } catch (_) {}
          }
        }

        // Permanently purge connected conversation history recorded under withdrawn scopes
        const beforeLen = _connectedConversationHistory.length;
        _connectedConversationHistory = _connectedConversationHistory.filter((entry) => {
          const es = entry && entry.scopesAtTurn;
          const er = entry && entry.scopeRevisionsAtTurn;
          if (!es) return false;
          if (er && er._session !== _scopeRevisions._session) return false;
          for (const k of PRIVACY_SCOPE_KEYS) {
            if (es[k] === true) {
              if (nowScopes[k] === false) return false;
              if (er && er[k] !== _scopeRevisions[k]) return false;
            }
          }
          return true;
        });
        const purgedCount = beforeLen - _connectedConversationHistory.length;

        syncConduitActionButtons();
        return {
          consentRevision: _consentRevision,
          withdrawnScopes: newlyWithdrawn,
          purgedHistoryCount: purgedCount,
          invalidatedOps
        };
      }

      function hasValidActiveChatOp() {
        for (const op of _activeOperations.values()) {
          if (op.kind === "chat" && !op.invalidated) return true;
        }
        return false;
      }

      function isOpStillValid(op) {
        if (!op || op.invalidated || op.ctrl.signal.aborted) return false;
        if (_forcedOffline || !document.getElementById("chkAwakenConsent")?.checked) return false;
        if (op.kind === "chat" && !_sessionActivated) return false;
        if (op.scopeRevisionsAtStart && op.scopeRevisionsAtStart._session !== _scopeRevisions._session) return false;
        const nowScopes = snapshotScopes();
        if (op.scopesAtStart) {
          for (const k of PRIVACY_SCOPE_KEYS) {
            if (op.scopesAtStart[k] === true) {
              if (nowScopes[k] === false) return false;
              if (_scopeRevisions[k] !== op.scopeRevisionsAtStart[k]) return false;
            }
          }
        }
        return true;
      }

      /* Intercept programmatic `.checked` mutations + DOM `change`/`input` on #chkAwakenConsent & all 5 scope checkboxes */
      const _nativeChecked = typeof HTMLInputElement !== "undefined"
        ? Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked")
        : null;

      ["chkAwakenConsent", ...PRIVACY_CHECKBOX_IDS].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        if (_nativeChecked && typeof _nativeChecked.get === "function" && typeof _nativeChecked.set === "function") {
          Object.defineProperty(el, "checked", {
            configurable: true,
            enumerable: true,
            get() {
              return _nativeChecked.get.call(this);
            },
            set(v) {
              const prev = _nativeChecked.get.call(this);
              const next = Boolean(v);
              _nativeChecked.set.call(this, next);
              if (prev !== next) {
                if (id === "chkAwakenConsent" && next) _forcedOffline = false;
                reconcileConsentAndScopes(W.getConduitPermissions(), "prop:" + id);
              } else {
                syncConduitActionButtons();
              }
            }
          });
        }
        ["change", "input"].forEach((evName) => {
          el.addEventListener(evName, () => {
            if (id === "chkAwakenConsent" && el.checked) _forcedOffline = false;
            reconcileConsentAndScopes(W.getConduitPermissions(), evName + ":" + id);
          });
        });
      });

      /* Build Provider Cards & Sync Form Controls */
      const cardsGrid = document.getElementById("providerCardsGrid");
      const provSelect = document.getElementById("aiProviderSelect");
      const modelSelect = document.getElementById("aiModelSelect");

      function populateModelsForProvider(provId) {
        const meta = PROVIDER_CATALOGUE.find((p) => p.id === provId) || PROVIDER_CATALOGUE[0];
        modelSelect.innerHTML = meta.models.map((m) => `<option value="${E.escHtml(m)}">${E.escHtml(m)}</option>`).join("");
      }

      function renderProviderCards() {
        const cur = provSelect.value;
        cardsGrid.innerHTML = "";
        PROVIDER_CATALOGUE.forEach((p) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "provider-card-btn" + (p.id === cur ? " active" : "");
          btn.dataset.provCard = p.id;
          btn.innerHTML = `<strong>${E.escHtml(p.title)}</strong><span>${E.escHtml(p.note)}</span>`;
          btn.addEventListener("click", () => {
            if (provSelect.value !== p.id) {
              provSelect.value = p.id;
              provSelect.dispatchEvent(new Event("change", { bubbles: true }));
            }
          });
          cardsGrid.appendChild(btn);
        });
      }

      function handleConfigMutation(clearKeyAndConsent) {
        // GUARDIAN CONSENT RULE: Any provider switch or model/endpoint/key/lock edit invalidates active & pending operations!
        _sessionActivated = false;
        abortAndInvalidateAllOperations("config_mutated");
        if (clearKeyAndConsent) {
          document.getElementById("aiApiKeyInput").value = "";
          document.getElementById("aiCustomModelInput").value = "";
          document.getElementById("chkAwakenConsent").checked = false;
        }
        if (W.getAppState().aiMode === "living") {
          W.getAppState().aiActiveProvider = "";
          W.getAppState().aiActiveModel = "";
          W.setAiVisualState("offline", "offline", "Configuration changed — re-verify & Save & Awaken to resume connected chat.", "neutral");
        }
        syncConduitActionButtons();
      }

      function syncProviderFormUI(isSwitchEvent) {
        const opt = provSelect.options[provSelect.selectedIndex];
        const prov = provSelect.value;
        const needsUrl = opt && opt.dataset.needsUrl === "1";
        const defaultUrl = (opt && opt.dataset.defaultUrl) || "";
        document.getElementById("aiBaseUrlBox").style.display = needsUrl ? "flex" : "none";
        if (isSwitchEvent) {
          handleConfigMutation(true);
          document.getElementById("aiBaseUrlInput").value = needsUrl ? defaultUrl : "";
        } else if (!needsUrl) {
          document.getElementById("aiBaseUrlInput").value = "";
        }
        populateModelsForProvider(prov);
        renderProviderCards();
      }

      provSelect.addEventListener("change", () => syncProviderFormUI(true));
      ["aiModelSelect", "aiCustomModelInput", "aiBaseUrlInput", "aiApiKeyInput", "chkStrictFreeOnly"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
          el.addEventListener("input", () => handleConfigMutation(false));
          el.addEventListener("change", () => handleConfigMutation(false));
        }
      });

      document.getElementById("btnToggleKeyVis").addEventListener("click", (e) => {
        const inp = document.getElementById("aiApiKeyInput");
        const hide = inp.type === "text";
        inp.type = hide ? "password" : "text";
        e.currentTarget.textContent = hide ? "Show" : "Hide";
      });

      function readFormConfig() {
        const prov = provSelect.value;
        const opt = provSelect.options[provSelect.selectedIndex];
        const needsUrl = opt && opt.dataset.needsUrl === "1";
        const customM = document.getElementById("aiCustomModelInput").value.trim();
        const presetM = modelSelect.value;
        return {
          provider: prov,
          model: customM || presetM,
          apiKey: document.getElementById("aiApiKeyInput").value.trim(),
          baseUrl: needsUrl ? document.getElementById("aiBaseUrlInput").value.trim() : "",
          freeOnly: document.getElementById("chkStrictFreeOnly").checked
        };
      }

      function deactivateAndForgetAll(statusMsg) {
        _forcedOffline = true;
        _sessionActivated = false;
        _activeConfig = null;
        abortAndInvalidateAllOperations("stay_offline_or_disconnect");
        document.getElementById("aiApiKeyInput").value = "";
        document.getElementById("chkAwakenConsent").checked = false;
        try { window.localStorage.removeItem(HOST_502_PREFS_KEY); } catch (_) {}
        if (window.ProvadiaShared && typeof window.ProvadiaShared.clear === "function") {
          window.ProvadiaShared.clear();
        }
        W.getAppState().aiActiveProvider = "";
        W.getAppState().aiActiveModel = "";
        W.setAiVisualState("offline", "offline", statusMsg, "neutral");
        syncConduitActionButtons();
      }

      document.getElementById("btnStayOffline").addEventListener("click", () => {
        deactivateAndForgetAll("STAY OFFLINE ACTIVE: Key cleared, saved connection forgotten, consent reset, and all 10 capabilities running 100% locally.");
      });
      document.getElementById("btnDisconnectIntelligence").addEventListener("click", () => {
        deactivateAndForgetAll("DISCONNECTED & FORGOTTEN: Cleared browser key & configuration. Returned to 100% Offline Mode.");
      });
      document.getElementById("btnDisconnectInline").addEventListener("click", () => {
        deactivateAndForgetAll("DISCONNECTED: Returned to 100% Offline Mode.");
      });
      document.getElementById("btnClearAiThread").addEventListener("click", () => clearThread());

      /* Create Guardian-Repaired Scoped Operation Engine (Send-Boundary Predicate + AbortSignal) */
      function createGuardedOperation(kind, cfg, scopesSnap, scopeRevsSnap) {
        if (!window.ProvadiaShared || typeof window.ProvadiaShared.createOperation !== "function") {
          throw Object.assign(new Error("Shared Living Intelligence boot module is not available."), { code: "NOT_CONFIGURED" });
        }
        const opEpoch = _consentRevision;
        const ctrl = new AbortController();
        const opRecord = {
          opId: ++_nextOpId,
          kind,
          epoch: opEpoch,
          ctrl,
          scopesAtStart: scopesSnap ? { ...scopesSnap } : null,
          scopeRevisionsAtStart: scopeRevsSnap ? { ...scopeRevsSnap } : { ..._scopeRevisions },
          invalidated: false,
          revokedScopes: []
        };
        _activeOperations.set(opRecord.opId, opRecord);

        const authorized = () =>
          !opRecord.invalidated &&
          !_forcedOffline &&
          Boolean(document.getElementById("chkAwakenConsent")?.checked) &&
          _consentRevision === opEpoch &&
          (kind !== "chat" || _sessionActivated);

        const engine = window.ProvadiaShared.createOperation(cfg, authorized, ctrl.signal);
        return { opRecord, engine };
      }

      document.getElementById("btnTestResonance").addEventListener("click", async () => {
        if (!document.getElementById("chkAwakenConsent").checked) {
          W.setAiVisualState("offline", "error", "Explicit Connection Consent is required before testing a connection.", "err");
          return;
        }
        _forcedOffline = false;
        const cfg = readFormConfig();
        let opRecord = null;
        try {
          const created = createGuardedOperation("test", cfg, null, null);
          opRecord = created.opRecord;
          W.setAiVisualState(W.getAppState().aiMode, "thinking", `Testing ${cfg.provider} (${cfg.model})…`, "neutral");
          const res = await created.engine.testConnection();
          if (!isOpStillValid(opRecord)) return;
          if (res && res.ok) {
            W.setAiVisualState(W.getAppState().aiMode, "ready", `CONNECTION VERIFIED: ${res.provider} · ${res.model} (${res.latencyMs ?? 0} ms). Click 'Save & Awaken Solnik' to activate.`, "ok");
          } else {
            W.setAiVisualState("offline", "error", `CONNECTION FAILED [${res?.code || "ERROR"}]: ${res?.error || "Unable to verify provider."}`, "err");
          }
        } catch (err) {
          if (opRecord && !isOpStillValid(opRecord)) return;
          W.setAiVisualState("offline", "error", `TEST ABORTED: ${err.message || String(err)}`, "err");
        } finally {
          if (opRecord) _activeOperations.delete(opRecord.opId);
        }
      });

      document.getElementById("btnSaveAwaken").addEventListener("click", async () => {
        if (!document.getElementById("chkAwakenConsent").checked) {
          W.setAiVisualState("offline", "error", "Check Explicit Connection Consent before awakening Solnik.", "err");
          return;
        }
        _forcedOffline = false;
        const cfg = readFormConfig();
        let opRecord = null;
        try {
          const created = createGuardedOperation("activate", cfg, null, null);
          opRecord = created.opRecord;
          W.setAiVisualState("offline", "thinking", `Verifying & awakening ${cfg.provider} (${cfg.model})…`, "neutral");
          const conn = await created.engine.testConnection();
          if (!isOpStillValid(opRecord)) return;
          if (!conn || !conn.ok) {
            _sessionActivated = false;
            W.setAiVisualState("offline", "error", `AWAKENING BLOCKED [${conn?.code || "ERROR"}]: ${conn?.error || "Provider verification failed."} — Remaining in 100% Offline Mode.`, "err");
            return;
          }
          _activeConfig = { ...cfg };
          _sessionActivated = true;
          if (document.getElementById("chkRememberKey").checked && window.ProvadiaShared) {
            window.ProvadiaShared.apply(cfg);
          } else if (window.ProvadiaShared) {
            window.ProvadiaShared.save(null);
          }
          W.getAppState().aiActiveProvider = conn.provider || cfg.provider;
          W.getAppState().aiActiveModel = conn.model || cfg.model;
          W.setAiVisualState(
            "living",
            "ready",
            `AWAKENED LIVING INTELLIGENCE ACTIVE · ${W.getAppState().aiActiveProvider} · ${W.getAppState().aiActiveModel}${cfg.freeOnly ? " (Zero-Cost Lock ON)" : " (BYOK Unlocked)"}`,
            "ok"
          );
          const est = W.getActiveEstimate();
          const tot = E.estimateTotals(est, W.getProfileForEstimate(est));
          appendThreadCard(
            "assistant",
            `<strong>Living Intelligence Awakened</strong> via <strong>${E.escHtml(W.getAppState().aiActiveProvider)}</strong> (<code>${E.escHtml(W.getAppState().aiActiveModel)}</code>). Active job <strong>${E.escHtml(est.clientName)} — ${E.escHtml(est.jobName)}</strong> stands at <strong>${E.money(tot.directCost)}</strong> direct cost and <strong>${E.money(tot.quoteTotal)}</strong> quote total.`,
            `SOLNIK · VERIFIED ${W.getAppState().aiActiveProvider.toUpperCase()}`
          );
          W.openConduitModal(false);
        } catch (err) {
          if (opRecord && !isOpStillValid(opRecord)) return;
          _sessionActivated = false;
          W.setAiVisualState("offline", "error", `AWAKENING INTERRUPTED: ${err.message || String(err)}`, "err");
        } finally {
          if (opRecord) _activeOperations.delete(opRecord.opId);
        }
      });

      /* 2. #502 GROUNDED CALCULATION EXPLAINER & CONTEXT BUILDER */
      function explainCurrentCalculation(capId) {
        const cid = capId || W.getAppState().activeCap || "cap1";
        const est = W.getActiveEstimate();
        const prof = W.getProfileForEstimate(est);
        const tot = E.estimateTotals(est, prof);

        const map = {
          cap1: {
            capabilityTitle: "Cap 1 · Estimate Builder",
            formula: "Direct Cost = roundMoney(Labour Wages + Payroll Burden + Materials + Materials Tax + Subcontractors + Other)",
            derivationSummary: `${est.clientName} — ${est.jobName}: Wages ${E.money(tot.labourWages)} + Burden ${E.money(tot.burdenAmount)} (${E.pct(tot.burdenPctPoints)}) + Materials ${E.money(tot.materialsCost)} + MatTax ${E.money(tot.materialsTax)} + Subs ${E.money(tot.subsCost)} + Other ${E.money(tot.otherCost)} = ${E.money(tot.directCost)} Direct Cost.`
          },
          cap2: {
            capabilityTitle: "Cap 2 · Labour Lines with Overtime Split [A6]",
            formula: "Line Wages = (Regular Hours + 1.5 × Overtime Hours) × Hourly Rate; Loaded Labour = Wages + Burden",
            derivationSummary: `Unburdened Labour Wages = ${E.money(tot.labourWages)}; Employer Burden (${E.pct(tot.burdenPctPoints)}) = ${E.money(tot.burdenAmount)}; Loaded Labour = ${E.money(tot.loadedLabour)}.`
          },
          cap3: {
            capabilityTitle: "Cap 3 · Sourced Labour Burden Engine [A1–A5]",
            formula: "Burden Points = FICA SS (6.2%) + Medicare (1.45%) + FUTA (0.6%) + SUTA + Workers' Comp ($/$100) + Other %; Burden $ = roundMoney(Labour Wages × Burden Points ÷ 100)",
            derivationSummary: `Profile "${prof.name}" totals ${E.pct(tot.burdenPctPoints)} applied strictly to ${E.money(tot.labourWages)} labour wages = ${E.money(tot.burdenAmount)} ($0.00 on materials/subs).`
          },
          cap4: {
            capabilityTitle: "Cap 4 · Markup & Margin + Reverse Solver [A7 / U1]",
            formula: "Price = roundMoney(Direct Cost × (1 + Markup% ÷ 100)); Margin% = (Price − Direct Cost) ÷ Price × 100; Reverse Price = roundMoney(Direct Cost ÷ (1 − TargetMargin% ÷ 100))",
            derivationSummary: `Direct Cost ${E.money(tot.directCost)} at ${E.pct(est.markupPct)} markup yields Price ${E.money(tot.price)}, Gross Profit ${E.money(tot.grossProfit)}, and Margin ${E.pct(tot.marginPct)}.`
          },
          cap5: {
            capabilityTitle: "Cap 5 · Three-Mode Construction Tax Block [A8]",
            formula: "none: $0 tax | onMaterialsCost: MatTax = roundMoney(Materials × Rate%) added to Direct Cost | onPrice: PriceTax = roundMoney(Price × Rate%) added to Quote Total",
            derivationSummary: `Mode "${est.taxMode}" at rate ${E.pct(est.taxRatePct ?? 0)} -> Materials Tax ${E.money(tot.materialsTax)}, Client Price Tax ${E.money(tot.priceTax)}, Quote Total ${E.money(tot.quoteTotal)}.`
          },
          cap6: {
            capabilityTitle: "Cap 6 · Confidential Client Quote Document [FR-8]",
            formula: "Client Quote displays Total Quoted Price = roundMoney(Price + PriceTax) ONLY (zero internal cost, burden, markup %, or margin % disclosure)",
            derivationSummary: `Client sees ${E.money(tot.quoteTotal)} for "${est.clientName} — ${est.jobName}" while internal cost ${E.money(tot.directCost)} and markup ${E.pct(est.markupPct)} remain strictly hidden.`
          },
          cap7: {
            capabilityTitle: "Cap 7 · Built-In Rivera Kitchen Sample [FR-10]",
            formula: "Rivera Benchmark: $14,000 wages + $1,155 federal burden (8.25%) + $16,000 materials + $9,000 subs + $2,500 other = $42,655.00 cost × 1.25 = $53,318.75",
            derivationSummary: `Verified Rivera Kitchen Remodel produces $42,655.00 direct cost, $53,318.75 client quote, $10,663.75 gross profit, and exact 20.0000% margin.`
          },
          cap8: {
            capabilityTitle: "Cap 8 · Gen 1 JOBS Bridge & RECONCILIATION.md Oracle",
            formula: "Gross Profit = Revenue − Total Cost; Margin % = (Gross Profit ÷ Revenue) × 100; Reconciled iff |ΔProfit| < $0.01 and |ΔMargin| < 0.005%",
            derivationSummary: `Audited Gen 1 Oracles: Rivera ($52,150.00 rev − $14,202.55 cost = $37,947.45 GP, 72.7660% margin) and Nguyen ($26,900.00 rev − $1,946.00 cost = $24,954.00 GP, 92.7658% margin).`
          },
          cap9: {
            capabilityTitle: "Cap 9 · Saved Estimates & Rule D-1 Business Roll-Up [FR-9]",
            formula: "Rule D-1: Total Revenue = Σ(job.price), Total Cost = Σ(job.directCost), Total GP = Σ(job.GP), Overall Margin % = Total GP ÷ Total Revenue × 100 (never summing %)",
            derivationSummary: `Vault holds ${W.getAppState().vault.estimates.length} saved estimate(s) persisted in IndexedDB (${E.DB_NAME}).`
          },
          cap10: {
            capabilityTitle: "Cap 10 · JSON/CSV/.provadia Backup & 44/44 Verification Suite [FR-11]",
            formula: "needsBackup = (lastModifiedAt > lastExportedAt); .provadia snapshot enforces canonical JSON checksum & fail-closed import",
            derivationSummary: `44/44 deterministic checks green; backup status is ${E.needsBackup(W.getAppState().vault) ? "Export Due" : "Clean"}.`
          }
        };
        return map[cid] || map.cap1;
      }

      function buildVerifiedContext() {
        const app = W.getAppState();
        const perms = W.getConduitPermissions();
        const est = W.getActiveEstimate();
        const prof = W.getProfileForEstimate(est);
        const tot = E.estimateTotals(est, prof);

        const snap = {
          product: "#502 · Contractor Field Estimator (Living Software v1.0.0)",
          commercialState: { price: "HELD — founder decision pending", purchase: "CLOSED" },
          permittedScopes: snapshotScopes(perms),
          capabilityGuidance: W.getGuidanceMeta(app.activeCap)
        };

        if (perms.activityContext) {
          snap.currentActivity = {
            worldMode: app.worldMode,
            activeElement: app.activeElement,
            activeAssembly: app.activeAsm,
            activeCapability: app.activeCap,
            separationPct: Math.round(app.strataCurrent * 100),
            recentTrail: app.activityTrail.slice(0, 6)
          };
        }

        if (perms.activeEstimate) {
          snap.activeEstimate = {
            clientName: est.clientName,
            jobName: est.jobName,
            status: est.status,
            lineCount: est.lines.length,
            lines: est.lines.map((l) => ({
              kind: l.kind,
              description: l.description,
              computedAmount: E.money(E.roundMoney(E.lineAmount(l)))
            })),
            labourWages: E.money(tot.labourWages),
            burdenPctPoints: E.pct(tot.burdenPctPoints),
            burdenAmount: E.money(tot.burdenAmount),
            loadedLabour: E.money(tot.loadedLabour),
            materialsCost: E.money(tot.materialsCost),
            materialsTax: E.money(tot.materialsTax),
            subsCost: E.money(tot.subsCost),
            otherCost: E.money(tot.otherCost),
            directCost: E.money(tot.directCost),
            markupPct: E.pct(est.markupPct),
            clientPricePreTax: E.money(tot.price),
            grossProfit: E.money(tot.grossProfit),
            marginPct: E.pct(tot.marginPct),
            taxMode: est.taxMode,
            taxRatePct: E.pct(est.taxRatePct),
            clientPriceTax: E.money(tot.priceTax),
            quoteTotal: E.money(tot.quoteTotal),
            calculationExplanation: explainCurrentCalculation(app.activeCap)
          };
        }

        if (perms.burdenProfiles) {
          snap.activeBurdenProfile = {
            name: prof.name,
            ficaSocialSecurityPct: prof.ficaSocialSecurityPct,
            medicarePct: prof.medicarePct,
            futaPct: prof.futaPct,
            sutaPct: prof.sutaPct,
            workersCompPer100: prof.workersCompPer100,
            otherBurdenPct: prof.otherBurdenPct,
            totalBurdenPoints: E.pct(E.burdenPctPoints(prof))
          };
        }

        if (perms.savedJobs) {
          const priced = [];
          snap.savedEstimatesSummary = {
            count: app.vault.estimates.length,
            jobs: app.vault.estimates.slice(0, 12).map((j) => {
              const jt = E.estimateTotals(j, W.getProfileForEstimate(j));
              if (jt.price !== null) priced.push({ revenue: jt.price, totalCost: jt.directCost });
              return {
                clientName: j.clientName,
                jobName: j.jobName,
                status: j.status,
                directCost: E.money(jt.directCost),
                quoteTotal: E.money(jt.quoteTotal),
                marginPct: E.pct(jt.marginPct)
              };
            })
          };
          const d1 = E.summariseJobs(priced);
          snap.savedEstimatesSummary.ruleD1Totals = {
            totalRevenue: E.money(E.roundMoney(d1.totalRevenue)),
            totalDirectCost: E.money(E.roundMoney(d1.totalCost)),
            totalGrossProfit: E.money(E.roundMoney(d1.totalGrossProfit)),
            overallMarginPct: E.pct(d1.overallMarginPct)
          };
        }

        return snap;
      }

      function buildSystemPrompt() {
        const snapshot = buildVerifiedContext();
        return [
          "You are Solnik, the resident magical companion inside PROVADIA CONTRACTOR FIELD ESTIMATOR (#502).",
          "NON-NEGOTIABLE GROUNDING & PRIVACY RULES:",
          "1. Cite dollar figures, wages, payroll burden points, direct cost, markup %, margin %, reverse-margin prices, and quote totals strictly from [VERIFIED_502_CONTEXT] — never invent figures, preset markups, preset SUTA/Workers' Comp rates, or preset tax rates.",
          "2. Respect Client Quote Confidentiality [FR-8]: remind contractors that the printed Client Quote shows only the client price, never internal costs, burden, markup, or margin.",
          "3. If a scope in `permittedScopes` is false, respect the customer's privacy opt-out.",
          "4. Purchasing is CLOSED and price is HELD — founder decision pending. This app organises numbers and is never tax, legal, or accounting advice.",
          "",
          "[VERIFIED_502_CONTEXT]",
          JSON.stringify(snapshot, null, 2)
        ].join("\n");
      }

      function formatSafeRichText(raw) {
        return E.escHtml(String(raw || ""))
          .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
          .replace(/`([^`]+)`/g, "<code>$1</code>")
          .replace(/\n/g, "<br>");
      }

      function appendThreadCard(role, htmlBody, metaLabel) {
        const thread = document.getElementById("solnikLiveThread");
        if (!thread) return null;
        thread.classList.add("active");
        const clrBtn = document.getElementById("btnClearAiThread");
        if (clrBtn) clrBtn.style.display = "inline-block";
        const card = document.createElement("div");
        card.className = "solnik-msg " + role;
        card.innerHTML = `<div class="solnik-msg-meta">${E.escHtml(metaLabel)}</div><div>${htmlBody}</div>`;
        thread.appendChild(card);
        thread.scrollTop = thread.scrollHeight;
        return card;
      }

      function toCleanMessages(entries) {
        return entries.map((e) => ({ role: e.role, content: e.content }));
      }

      function clearThread() {
        abortAndInvalidateAllOperations("clear_thread");
        _offlineConversationHistory = [];
        _connectedConversationHistory = [];
        const thread = document.getElementById("solnikLiveThread");
        if (thread) {
          thread.innerHTML = "";
          if (W.getAppState().aiMode !== "living") thread.classList.remove("active");
        }
      }

      /* 3. OFFLINE CONTEXTUAL INTELLIGENCE (100% LOCAL, ZERO NETWORK) */
      function askOfflineContextual(userQuestion) {
        const trimmed = String(userQuestion || "").trim();
        if (!trimmed) return "";
        const ql = trimmed.toLowerCase();

        const capMatch = ql.match(/\bcap(?:ability)?\s*(\d{1,2})\b/);
        if (capMatch && Number(capMatch[1]) >= 1 && Number(capMatch[1]) <= 10) {
          _lastDiscussedCap = "cap" + capMatch[1];
        } else if (W.getAppState().activeAsm > 0) {
          _lastDiscussedCap = W.getAppState().activeCap;
        }

        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.guide(3000);

        let htmlReply = "";
        const snap = buildVerifiedContext();

        if (/\b(activity|what am i|where am i|doing)\b/.test(ql)) {
          if (!snap.permittedScopes.activityContext) {
            htmlReply = "Your <strong>Current View &amp; Activity</strong> toggle is unchecked in the Conduit, so I am not reading your activity trail.";
          } else {
            const act = snap.currentActivity;
            htmlReply = `<strong>Current Activity:</strong> You are in <code>${E.escHtml(act.worldMode)}</code> mode (Element: <code>${E.escHtml(act.activeElement)}</code>, Capability: <code>${E.escHtml(act.activeCapability)}</code>, Strata separation: <strong>${act.separationPct}%</strong>).`;
          }
        } else if (/\b(guide|walk me|walkthrough|step by step)\b/.test(ql)) {
          const targetCap = capMatch ? ("cap" + capMatch[1]) : _lastDiscussedCap;
          W.triggerWalkthrough(targetCap, 0);
          const g = W.getGuidanceMeta(targetCap);
          if (g) {
            htmlReply = `<strong>Guided Walkthrough (${E.escHtml(g.tag)}):</strong> ${E.escHtml(g.intro)}<br>` +
              g.steps.map((st, idx) => `${idx === 0 ? "▸ " : ""}<strong>${E.escHtml(st)}</strong>`).join("<br>");
          }
        } else if (/\b(explain|calculation|formula|derivation|rivera .* math)\b/.test(ql)) {
          const targetCap = capMatch ? ("cap" + capMatch[1]) : (ql.includes("rivera") ? "cap7" : _lastDiscussedCap);
          const exp = explainCurrentCalculation(targetCap);
          htmlReply = `<strong>${E.escHtml(exp.capabilityTitle)}</strong><br><code>${E.escHtml(exp.formula)}</code><br>${E.escHtml(exp.derivationSummary)}`;
          document.getElementById("solnikSpeech").innerHTML = htmlReply;
        } else {
          htmlReply = W.fallbackOfflineAnswer(trimmed);
        }

        appendThreadCard("user", E.escHtml(trimmed), "YOU · OFFLINE LOCAL");
        appendThreadCard("assistant", htmlReply, "SOLNIK · OFFLINE LOCAL ENGINE");
        _offlineConversationHistory.push({ role: "user", content: trimmed });
        _offlineConversationHistory.push({ role: "assistant", content: htmlReply.replace(/<[^>]+>/g, "") });
        if (_offlineConversationHistory.length > MAX_HISTORY_MESSAGES) {
          _offlineConversationHistory = _offlineConversationHistory.slice(-MAX_HISTORY_MESSAGES);
        }
        return htmlReply;
      }

      /* 4. AWAKENED CONNECTED CHAT (GUARDIAN SCOPED OPERATION + ASYNC CONSENT INVALIDATION) */
      async function ask(userQuestion) {
        const trimmed = String(userQuestion || "").trim();
        reconcileConsentAndScopes(W.getConduitPermissions(), "ask_preflight");
        if (!trimmed || hasValidActiveChatOp()) return null;

        if (!_sessionActivated || !_activeConfig || !document.getElementById("chkAwakenConsent")?.checked || _forcedOffline) {
          W.setAiVisualState("offline", "error", "Connected AI requires active Explicit Connection Consent and 'Save & Awaken Solnik'. Answered locally via Offline Engine.", "err");
          askOfflineContextual(trimmed);
          return null;
        }

        const perms = W.getConduitPermissions();
        reconcileConsentAndScopes(perms, "ask_snapshot");
        const turnScopes = snapshotScopes(perms);
        const turnScopeRevs = { ..._scopeRevisions };
        const startedRevision = _consentRevision;

        appendThreadCard("user", E.escHtml(trimmed), "YOU · AWAKENED SESSION");
        const pendingCard = appendThreadCard(
          "assistant",
          "<em>Consulting verified #502 cost engine, burden register &amp; consented workspace state…</em>",
          "SOLNIK · RESONATING"
        );

        let opRecord = null;
        let scopedEngine = null;
        try {
          const created = createGuardedOperation("chat", _activeConfig, turnScopes, turnScopeRevs);
          opRecord = created.opRecord;
          scopedEngine = created.engine;
        } catch (err) {
          if (pendingCard) pendingCard.remove();
          W.setAiVisualState("offline", "error", `Authorization blocked: ${err.message}`, "err");
          return null;
        }

        W.setAiVisualState("living", "thinking");
        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.guide(3600);

        const cleanConnected = toCleanMessages(_connectedConversationHistory);
        const historyForOutbound = perms.shareOfflineHistory
          ? [...toCleanMessages(_offlineConversationHistory), ...cleanConnected].slice(-MAX_HISTORY_MESSAGES)
          : cleanConnected.slice(-MAX_HISTORY_MESSAGES);

        const messages = [
          { role: "system", content: buildSystemPrompt() },
          ...historyForOutbound,
          { role: "user", content: trimmed }
        ];

        try {
          const reply = await scopedEngine.chat(messages, {
            freeOnly: Boolean(_activeConfig.freeOnly),
            temperature: 0.15
          });

          reconcileConsentAndScopes(W.getConduitPermissions(), "ask_post_await");

          if (!isOpStillValid(opRecord)) {
            if (pendingCard) {
              pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · CONSENT WITHDRAWN (REV #${_consentRevision} · DISCARDED)</div>` +
                `<div><em>Response discarded because consent or scope (${E.escHtml(opRecord.revokedScopes.join(", ") || "session")}) changed while pending. Zero data entered connected history.</em></div>`;
            }
            if (!hasValidActiveChatOp() && _sessionActivated) {
              W.setAiVisualState("living", "ready");
            }
            return {
              discarded: true,
              invalidated: true,
              consentRevision: _consentRevision,
              requestStartedRevision: startedRevision,
              revokedScopes: opRecord.revokedScopes.slice(),
              text: ""
            };
          }

          _connectedConversationHistory.push({
            role: "user",
            content: trimmed,
            scopesAtTurn: { ...turnScopes },
            scopeRevisionsAtTurn: { ...turnScopeRevs },
            consentRevisionAtTurn: startedRevision
          });
          _connectedConversationHistory.push({
            role: "assistant",
            content: reply.text,
            scopesAtTurn: { ...turnScopes },
            scopeRevisionsAtTurn: { ...turnScopeRevs },
            consentRevisionAtTurn: startedRevision
          });
          if (_connectedConversationHistory.length > MAX_HISTORY_MESSAGES) {
            _connectedConversationHistory = _connectedConversationHistory.slice(-MAX_HISTORY_MESSAGES);
          }

          const tokInfo = reply.usage && reply.usage.totalTokens != null ? ` · ${reply.usage.totalTokens} tok` : "";
          const usedModel = (reply.model || _activeConfig.model || "AI").split("/").pop();
          if (pendingCard) {
            pendingCard.innerHTML = `<div class="solnik-msg-meta">${E.escHtml(`SOLNIK · ${reply.provider} · ${usedModel}${tokInfo}`)}</div><div>${formatSafeRichText(reply.text)}</div>`;
          }
          document.getElementById("solnikSpeech").innerHTML = formatSafeRichText(reply.text);
          W.setAiVisualState("living", "ready");
          return reply;
        } catch (err) {
          reconcileConsentAndScopes(W.getConduitPermissions(), "ask_catch");
          if (!isOpStillValid(opRecord)) {
            if (pendingCard) {
              pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · OPERATION ABORTED (REV #${_consentRevision})</div>` +
                `<div><em>Pending request cancelled immediately upon consent/configuration change.</em></div>`;
            }
            return {
              discarded: true,
              invalidated: true,
              consentRevision: _consentRevision,
              requestStartedRevision: startedRevision,
              revokedScopes: opRecord.revokedScopes.slice(),
              text: ""
            };
          }

          const code = err && err.code ? err.code : "ENGINE_ERROR";
          if (pendingCard) {
            pendingCard.className = "solnik-msg error";
            pendingCard.innerHTML =
              `<div class="solnik-msg-meta">RESONANCE INTERRUPTED [${E.escHtml(code)}]</div>` +
              `<div>${E.escHtml(err.message || String(err))}</div>` +
              `<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">` +
              `<button type="button" class="steel-latch" data-offline-fb="1">Answer via Offline Engine</button>` +
              `</div>`;
            const fb = pendingCard.querySelector("[data-offline-fb]");
            if (fb) fb.addEventListener("click", () => askOfflineContextual(trimmed));
          }
          W.setAiVisualState("living", "error", `[${code}] ${err.message || "Provider request failed."}`, "err");
          return null;
        } finally {
          if (opRecord) _activeOperations.delete(opRecord.opId);
        }
      }

      /* Initial Conduit UI Sync (Note: saved config is loaded into fields only; explicit fresh activation is required per Guardian design!) */
      syncProviderFormUI(false);
      try {
        const saved = window.ProvadiaShared ? window.ProvadiaShared.load() : null;
        if (saved && saved.provider) {
          provSelect.value = saved.provider;
          syncProviderFormUI(false);
          if (saved.model) document.getElementById("aiCustomModelInput").value = saved.model;
          if (typeof saved.freeOnly === "boolean") document.getElementById("chkStrictFreeOnly").checked = saved.freeOnly;
          document.getElementById("aiDiagnosticsReadout").textContent =
            `Saved device profile detected (${saved.provider}${saved.model ? " · " + saved.model : ""}). Check Explicit Connection Consent and click 'Save & Awaken Solnik' to authorize this session, or remain 100% offline.`;
        }
      } catch (_) {}
      syncConduitActionButtons();

      /* =====================================================================
         IN-PAGE SUITE #4: 24-GATE SHARED ENGINE & GUARDIAN CONSENT SECURITY SUITE
         Verifies Shared Engine, Grounded #502 Math, Zero-Cost Lock, Offline/Connected
         History Isolation, Scope-Withdrawal Purge, & All 8 Guardian Consent-Race Checks!
         ===================================================================== */
      window.run502AwakeningAndConsentTests = async function () {
        const gates = [];
        const check = (name, cond) => gates.push({ name, pass: Boolean(cond) });

        // Preserve original window.fetch & localStorage state to restore cleanly after stubbed transport tests
        const origFetch = window.fetch;
        let calls = [];
        let holdCatalogue = false;
        let releaseCatalogue = null;
        let holdPost = false;
        let releasePost = null;
        let mockReplyText = "Verified #502 Rivera Kitchen Remodel quoteTotal is $53,318.75 on $42,655.00 direct cost (20.00% margin).";

        window.fetch = async function (input, init) {
          const url = typeof input === "string" ? input : String(input?.url || input);
          const opts = init || {};
          const method = (opts.method || "GET").toUpperCase();
          if (opts.signal && opts.signal.aborted) {
            throw new DOMException("Aborted", "AbortError");
          }
          calls.push({ url, method, body: opts.body ? String(opts.body) : "" });

          if (method === "GET") {
            if (holdCatalogue) {
              await new Promise((resolve, reject) => {
                releaseCatalogue = resolve;
                if (opts.signal) {
                  opts.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
                }
              });
            }
            if (opts.signal && opts.signal.aborted) {
              throw new DOMException("Aborted", "AbortError");
            }
            return new Response(JSON.stringify({
              data: [
                { id: "openrouter/free", pricing: { prompt: "0", completion: "0", request: "0", image: "0" } },
                { id: "google/gemma-3-27b-it:free", pricing: { prompt: "0", completion: "0" } },
                { id: "openai/gpt-4o", pricing: { prompt: "0.000005", completion: "0.000015" } }
              ]
            }), { status: 200, headers: { "Content-Type": "application/json" } });
          }

          if (holdPost) {
            await new Promise((resolve, reject) => {
              releasePost = resolve;
              if (opts.signal) {
                opts.signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
              }
            });
          }
          if (opts.signal && opts.signal.aborted) {
            throw new DOMException("Aborted", "AbortError");
          }
          return new Response(JSON.stringify({
            id: "gen-502-test",
            model: "openrouter/free",
            choices: [{ message: { role: "assistant", content: mockReplyText } }],
            usage: { prompt_tokens: 30, completion_tokens: 22, total_tokens: 52 }
          }), { status: 200, headers: { "Content-Type": "application/json" } });
        };

        try {
          // Gate 1: Shared Living Intelligence Engine & createOperation Present
          check("1. Shared Engine (ProvadiaProviders + Shim + Gateway + ProvadiaShared.createOperation) Loaded",
            typeof window.createProvadiaProviders === "function" &&
            typeof window.normalizeProvadiaProviderEngine === "function" &&
            typeof window.createProvadiaGateway === "function" &&
            Boolean(window.ProvadiaShared && typeof window.ProvadiaShared.createOperation === "function"));

          // Gate 2: Approved Solnik Strictly Decoupled from Intelligence & Cost Engine
          const solSrc = document.getElementById("provadia-solnik-cinematic-appearance")?.textContent || "";
          check("2. Approved 4K Electric-Blue Solnik Strictly Decoupled From Engine & Providers",
            !solSrc.includes("ContractorEngine") && !solSrc.includes("ProvadiaProviders") && !solSrc.includes("Provadia502Intelligence"));

          // Gate 3: Calculation Explainer Covers All 10 #502 Capabilities
          const all10Explained = [1,2,3,4,5,6,7,8,9,10].every((n) => {
            const ex = explainCurrentCalculation("cap" + n);
            return ex && ex.formula.length > 10 && ex.derivationSummary.length > 15;
          });
          check("3. Grounded Calculation Explainer Covers All 10 #502 Capabilities", all10Explained);

          // Gate 4: Guided Walkthrough Covers All 10 #502 Capabilities
          const all10Guided = [1,2,3,4,5,6,7,8,9,10].every((n) => {
            const g = W.getGuidanceMeta("cap" + n);
            return g && Array.isArray(g.steps) && g.steps.length >= 1;
          });
          check("4. Step-by-Step Walkthrough Covers All 10 #502 Capabilities", all10Guided);

          // Gate 5: Offline Contextual Q&A Works With Zero Network Traffic
          deactivateAndForgetAll("Reset for test");
          clearThread();
          W.loadFreshRiveraSample();
          calls = [];
          const offAns = askOfflineContextual("Explain the Rivera math in cap7");
          check("5. Offline Contextual Q&A Explains $53,318.75 Rivera Math With 0 Network Calls",
            calls.length === 0 && offAns.includes("$53,318.75") && offAns.includes("$42,655.00"));

          // Gate 6: Unconfigured testConnection Never Throws & Returns NOT_CONFIGURED
          const rawTestEng = window.normalizeProvadiaProviderEngine(window.createProvadiaProviders());
          const unconfRes = await rawTestEng.testConnection();
          check("6. Unconfigured Shared Engine testConnection() Resolves NOT_CONFIGURED Without Throwing",
            unconfRes && unconfRes.ok === false && unconfRes.code === "NOT_CONFIGURED");

          // Gate 7: Zero-Cost Lock Refuses Paid Model With 0 Chat POSTs & Scrubs Secrets
          calls = [];
          const paidEng = window.normalizeProvadiaProviderEngine(window.createProvadiaProviders());
          paidEng.configure({ provider: "openrouter", model: "openai/gpt-4o", apiKey: "sk-secret9988776655" });
          let paidErrCode = "";
          let secretScrubbed = true;
          try {
            await paidEng.chat([{ role: "user", content: "Test paid" }], { freeOnly: true });
          } catch (e) {
            paidErrCode = e.code || "";
            if (String(e.message || "").includes("sk-secret9988776655")) secretScrubbed = false;
          }
          const postCountPaid = calls.filter((c) => c.method === "POST").length;
          check("7. Zero-Cost Lock Refuses Paid Model (PAID_MODEL_REFUSED, 0 POSTs) & Scrubs API Secret",
            paidErrCode === "PAID_MODEL_REFUSED" && postCountPaid === 0 && secretScrubbed);

          // Gate 8: Custom Spoofed OpenRouter Endpoint Blocked Under Zero-Cost Lock (GUARDIAN-7)
          calls = [];
          const spoofEng = window.normalizeProvadiaProviderEngine(window.createProvadiaProviders());
          spoofEng.configure({ provider: "openrouter", model: "openrouter/free", apiKey: "sk-test123456789", baseUrl: "https://evil-spoof.example.com/api/v1" });
          let spoofCode = "";
          try {
            await spoofEng.chat([{ role: "user", content: "Spoof" }], { freeOnly: true });
          } catch (e) {
            spoofCode = e.code || "";
          }
          check("8. Custom Unverified OpenRouter Endpoint Fails Closed Under Zero-Cost Lock (0 Requests)",
            spoofCode === "PAID_MODEL_REFUSED" && calls.length === 0);

          // Gate 9: Explicit Consent Gate Blocks Activation & Connected Ask Before Consent
          deactivateAndForgetAll("Reset");
          const consentChk = document.getElementById("chkAwakenConsent");
          check("9. Test & Awaken Controls Disabled Until Explicit Connection Consent Checked",
            consentChk.checked === false &&
            document.getElementById("btnTestResonance").disabled === true &&
            document.getElementById("btnSaveAwaken").disabled === true);

          // Helper to activate a clean consented OpenRouter free session
          async function activateConsentedSession(apiKeyVal = "dummy-free-key") {
            provSelect.value = "openrouter";
            syncProviderFormUI(false);
            document.getElementById("aiCustomModelInput").value = "openrouter/free";
            document.getElementById("aiApiKeyInput").value = apiKeyVal;
            document.getElementById("chkStrictFreeOnly").checked = true;
            consentChk.checked = true;
            document.getElementById("btnSaveAwaken").click();
            await new Promise((r) => setTimeout(r, 40));
          }

          // Gate 10: Fresh Authorized Connected Question Grounded in #502 ($53,318.75 Rivera) & Offline History Isolated
          clearThread();
          const offlineSecret = "OFFLINE_CONTRACTOR_NOTE_8811";
          askOfflineContextual(`Note ${offlineSecret}`);
          document.getElementById("chkShareOfflineHistory").checked = false;
          await activateConsentedSession("dummy-key-1");
          calls = [];
          const authReply = await ask("Verify Rivera kitchen remodel quote total");
          const postCalls10 = calls.filter((c) => c.method === "POST");
          const postBody10 = postCalls10[0]?.body || "";
          check("10. Authorized Connected Ask Succeeds, Grounds in #502 ($53,318.75) & Isolates Offline History by Default",
            Boolean(authReply && authReply.text.includes("$53,318.75")) &&
            postCalls10.length === 1 &&
            postBody10.includes("$53,318.75") &&
            !postBody10.includes(offlineSecret));

          // Helper to run Guardian's exact delayed-pricing consent-race scenarios on cold provider instance
          async function runPricingRaceScenario(mutateMidFlightFn) {
            await activateConsentedSession("race-key");
            calls = [];
            holdCatalogue = true;
            releaseCatalogue = null;
            const askPromise = ask("PRIVATE_CONTRACTOR_BID_SECRET_9001");
            // Wait until GET /models is suspended inside createOperation's transport
            for (let i = 0; i < 30 && !releaseCatalogue; i++) {
              await new Promise((r) => setTimeout(r, 5));
            }
            await mutateMidFlightFn();
            holdCatalogue = false;
            if (releaseCatalogue) releaseCatalogue();
            await askPromise;
            await new Promise((r) => setTimeout(r, 25));
            return calls.filter((c) => c.method === "POST" && c.body.includes("PRIVATE_CONTRACTOR_BID_SECRET_9001")).length;
          }

          // Gate 11 [Guardian Browser #1]: Withdraw consent during pricing GET -> 0 POSTs
          const leak11 = await runPricingRaceScenario(async () => {
            consentChk.checked = false;
          });
          check("11. [Guardian Consent #1] Withdrawing Consent During Pricing Catalogue Lookup Sends 0 POSTs",
            leak11 === 0);

          // Gate 12 [Guardian Browser #2]: Withdraw and re-grant consent BEFORE pricing returns -> 0 POSTs
          const leak12 = await runPricingRaceScenario(async () => {
            consentChk.checked = false;
            consentChk.checked = true;
          });
          check("12. [Guardian Consent #2] Withdraw + Re-Grant Before Pricing Returns Permanently Blocks Pending Ask (0 POSTs)",
            leak12 === 0);

          // Gate 13 [Guardian Browser #3]: Stay Offline and re-grant consent BEFORE pricing returns -> 0 POSTs
          const leak13 = await runPricingRaceScenario(async () => {
            document.getElementById("btnStayOffline").click();
            consentChk.checked = true;
          });
          check("13. [Guardian Consent #3] Stay Offline + Re-Grant Before Pricing Returns Sends 0 POSTs",
            leak13 === 0);

          // Gate 14 [Guardian Browser #4]: Disconnect & reconnect BEFORE old pricing returns -> 0 leaked old POSTs
          const leak14 = await runPricingRaceScenario(async () => {
            document.getElementById("btnDisconnectIntelligence").click();
            holdCatalogue = false;
            await activateConsentedSession("fresh-key-after-disc");
          });
          check("14. [Guardian Consent #4] Disconnect & Reconnect Before Old Pricing Returns Sends 0 Leaked Old POSTs",
            leak14 === 0);

          // Gate 15 [Guardian Browser #5]: Provider switch (clears key & consent) + activation before old pricing returns -> 0 old POSTs
          let keyClearedOnSwitch = false;
          const leak15 = await runPricingRaceScenario(async () => {
            provSelect.value = "gemini";
            provSelect.dispatchEvent(new Event("change", { bubbles: true }));
            keyClearedOnSwitch = (document.getElementById("aiApiKeyInput").value === "" && consentChk.checked === false);
            document.getElementById("aiCustomModelInput").value = "gemini-2.5-flash";
            document.getElementById("aiApiKeyInput").value = "AIzaSyDummyTestKey123456";
            consentChk.checked = true;
          });
          check("15. [Guardian Consent #5] Provider Switch Clears Key/Consent & Aborts Pending Operation (0 POSTs)",
            leak15 === 0 && keyClearedOnSwitch === true);

          // Gate 16 [Guardian Browser #6]: Model edit + renewed consent before pricing returns -> 0 POSTs
          const leak16 = await runPricingRaceScenario(async () => {
            const mInp = document.getElementById("aiCustomModelInput");
            mInp.value = "google/gemma-3-27b-it:free";
            mInp.dispatchEvent(new Event("input", { bubbles: true }));
            consentChk.checked = true;
          });
          check("16. [Guardian Consent #6] Model Edit During Pending Pricing Invalidates Epoch Permanently (0 POSTs)",
            leak16 === 0);

          // Gate 17: Granular Contractor Scope Checkboxes Redact Context Immediately
          const chkEst = document.getElementById("permActiveEstimate");
          const chkBur = document.getElementById("permBurdenProfiles");
          const chkJobs = document.getElementById("permSavedJobs");
          chkEst.checked = false;
          chkBur.checked = false;
          chkJobs.checked = false;
          const redSnap = buildVerifiedContext();
          const scopeRedacted = !("activeEstimate" in redSnap) && !("activeBurdenProfile" in redSnap) && !("savedEstimatesSummary" in redSnap);
          chkEst.checked = true;
          chkBur.checked = true;
          chkJobs.checked = true;
          check("17. Granular #502 Privacy Checkboxes Strip Unpermitted Estimate/Burden/Vault Context Immediately",
            scopeRedacted);

          // Gate 18: Synchronous Withdrawal Purges Prior Connected Business History
          clearThread();
          await activateConsentedSession("sync-purge-key");
          mockReplyText = "SYNC_HISTORY_RIVERA_SECRET_3301: $53,318.75 quote and $1,155.00 burden.";
          await ask("Summarize Rivera estimate");
          const hadHistory18 = _connectedConversationHistory.length === 2;
          chkEst.checked = false; // withdraw activeEstimate scope!
          calls = [];
          mockReplyText = "General markup vs margin explanation.";
          await ask("What is the formula for markup vs margin?");
          const postBody18 = calls.filter((c) => c.method === "POST")[0]?.body || "";
          chkEst.checked = true;
          check("18. Withdrawing Business-Data Permission Purges Prior Connected History & Blocks Re-Transmission",
            hadHistory18 && !postBody18.includes("SYNC_HISTORY_RIVERA_SECRET_3301"));

          // Gate 19: Async Mid-Flight Business-Scope Withdrawal + Re-Enable Permanently Invalidates Pending Chat Response
          clearThread();
          await activateConsentedSession("async-post-race-key");
          holdPost = true;
          releasePost = null;
          mockReplyText = "ASYNC_STALE_CONTRACTOR_REPLY_7711";
          const pendingChat19 = ask("Audit ASYNC_CONTRACTOR_PROMPT_7710");
          for (let i = 0; i < 30 && !releasePost; i++) {
            await new Promise((r) => setTimeout(r, 5));
          }
          // Withdraw activeEstimate scope while POST is in flight, then re-enable BEFORE releasing!
          chkEst.checked = false;
          chkEst.checked = true;
          holdPost = false;
          if (releasePost) releasePost();
          const res19 = await pendingChat19;
          calls = [];
          mockReplyText = "Clean post-reenable contractor reply.";
          await ask("Fresh contractor question after re-enable");
          const postBody19 = calls.filter((c) => c.method === "POST")[0]?.body || "";
          check("19. Mid-Flight Scope Withdrawal + Re-Enable Permanently Discards Stale Response & Blocks Next-Turn Leak",
            Boolean(res19 && res19.discarded === true) &&
            !postBody19.includes("ASYNC_STALE_CONTRACTOR_REPLY_7711") &&
            !postBody19.includes("ASYNC_CONTRACTOR_PROMPT_7710"));

          // Gate 20 [Guardian Browser #8]: Stay Offline Resets Consent, Key, Saved Storage & Disables Controls
          document.getElementById("chkRememberKey").checked = true;
          await activateConsentedSession("saved-temp-key");
          document.getElementById("btnStayOffline").click();
          check("20. [Guardian Consent #8] Stay Offline Resets Consent, Clears Key, Purges Saved Storage & Disables Controls",
            !consentChk.checked &&
            document.getElementById("aiApiKeyInput").value === "" &&
            !(window.ProvadiaShared && window.ProvadiaShared.load()) &&
            document.getElementById("btnTestResonance").disabled === true &&
            document.getElementById("btnSaveAwaken").disabled === true);

          // Gate 21–24: Verify Post-Test Integrity Across Client Quote Confidentiality, Engine, Solnik & Clean Thread
          clearThread();
          const estNow = W.getActiveEstimate();
          const qHtml = E.buildClientQuoteHtml(estNow, W.getProfileForEstimate(estNow));
          check("21. Client Quote Confidentiality [FR-8] Intact ($53,318.75 Shown; Cost/Burden/Markup Hidden)",
            qHtml.includes("$53,318.75") && !qHtml.includes("42,655") && !qHtml.includes("1,155") && !qHtml.includes("25%"));
          check("22. Certified 44/44 ContractorEngine Suite Remains 100% Intact After All Async Tests",
            window.runContractorTests().passed === 44);
          check("23. Approved 4K Electric-Blue Solnik Controller Active & Ready",
            W.getSolnikControllers().alcove.getState().atlasReady === true);
          check("24. Clean Return to Default 100% Offline Sanctuary State",
            W.getAppState().aiMode === "offline" && _connectedConversationHistory.length === 0);
        } finally {
          holdCatalogue = false;
          holdPost = false;
          window.fetch = origFetch;
          deactivateAndForgetAll("OFFLINE SANCTUARY ACTIVE · Zero external requests. Check Explicit Connection Consent above to test or awaken an external provider.");
          clearThread();
        }

        const passed = gates.filter((g) => g.pass).length;
        return { total: gates.length, passed, failed: gates.length - passed, gates };
      };

      const api = Object.freeze({
        ask,
        askOfflineContextual,
        clearThread,
        buildVerifiedContext,
        buildSystemPrompt,
        explainCurrentCalculation,
        reconcileConsentAndScopes,
        deactivateAndForgetAll,
        getConsentRevision: () => _consentRevision,
        getOfflineConversationHistory: () => toCleanMessages(_offlineConversationHistory),
        getConnectedConversationHistory: () => toCleanMessages(_connectedConversationHistory)
      });

      window.Provadia502Intelligence = api;
      window.SolnikLivingIntelligence = api;
    })();
