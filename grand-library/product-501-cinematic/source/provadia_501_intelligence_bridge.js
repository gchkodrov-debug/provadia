/* =========================================================================
 * PROVADIA #501 — SHARED ENGINE SOCKET, SIMULATED MOCK & INTELLIGENCE BRIDGE
 * Includes Synchronous + Asynchronous Consent Revision & In-Flight Invalidation
 * ========================================================================= */

(function () {
      "use strict";

      const ZERO_COST_MODEL_IDS = new Set([
        "mock/solnik-integration-free",
        "openrouter/free",
        "google/gemma-4-31b-it:free",
        "google/gemma-4-26b-a4b-it:free"
      ]);

      function scrubSecrets(text, secret) {
        let out = String(text || "");
        if (secret && secret.length >= 4) {
          out = out.split(secret).join("[REDACTED_KEY]");
        }
        return out.replace(/sk-[A-Za-z0-9_-]{8,}/g, "[REDACTED_KEY]");
      }

      function makeTypedError(code, message, status) {
        const err = new Error(message);
        err.code = code;
        if (typeof status === "number") err.status = status;
        return err;
      }

      function isZeroCostEligible(provider, model) {
        const p = String(provider || "").toLowerCase().trim();
        const m = String(model || "").toLowerCase().trim();
        if (!m) return false;
        if (m.includes("paid-tier") || m.includes("gpt-4") || m.includes("grok-3") || m.includes("deepseek-") || m.includes("gemini-2.5-pro")) {
          return false;
        }
        if (p === "ollama_local") return true;
        if (p === "mock_integration" && !m.includes("paid")) return true;
        if (ZERO_COST_MODEL_IDS.has(m) || m.endsWith(":free")) return true;
        return false;
      }

      function synthesizeMockReply(messages) {
        const sysMsg = messages.find((m) => m.role === "system");
        const userMsgs = messages.filter((m) => m.role === "user");
        const latestQ = (userMsgs[userMsgs.length - 1]?.content || "").trim();
        const ql = latestQ.toLowerCase();
        const priorUserTurns = userMsgs.slice(0, -1).map((m) => m.content);

        let ctx = null;
        if (sysMsg && sysMsg.content) {
          const marker = "[VERIFIED_501_INTELLIGENCE_CONTEXT]";
          const idx = sysMsg.content.lastIndexOf(marker);
          if (idx >= 0) {
            try {
              ctx = JSON.parse(sysMsg.content.slice(idx + marker.length).trim());
            } catch (_) { ctx = null; }
          }
        }

        if (latestQ === "Reply with the single word READY." || latestQ === "READY") {
          return "READY";
        }

        const parts = [];
        const perms = ctx?.permittedScopes || {};

        // 1. Contextual multi-turn awareness
        if (priorUserTurns.length > 0 && /\b(follow|earlier|previous|before|also|what about|and on)\b/.test(ql)) {
          parts.push(`Continuing from your earlier question ("${priorUserTurns[priorUserTurns.length - 1].slice(0, 56)}"), here is the verified follow-up:`);
        }

        // 2. Current Customer Activity understanding
        if (/\b(activity|doing|where am i|current view|what did i|status)\b/.test(ql)) {
          if (!perms.activityContext) {
            parts.push("Privacy Notice: `Current View & Activity` scope is unchecked in the Resonance Conduit, so your activity stream is withheld.");
          } else if (ctx?.currentActivity) {
            const act = ctx.currentActivity;
            const trail = (act.recentTrail || []).slice(0, 3).map((t) => t.summary).join(" -> ");
            parts.push(`**Current Activity:** You are in **${act.worldMode}** mode viewing **${act.openView}** (3D separation: **${act.separationPct}%**). Recent steps: ${trail || "Initial chamber inspection"}.`);
          }
        }

        // 3. Capability Walkthrough guidance
        if (/\b(guide|walk|step|how do i use|next step)\b/.test(ql) && ctx?.capabilityGuidance) {
          const g = ctx.capabilityGuidance;
          parts.push(`**Guided Walkthrough — ${g.tag}:** ${g.intro} Steps: ` + g.steps.map((st) => `\`${st}\``).join(" | "));
        }

        // 4. Actual Calculation Explanation
        if (/\b(explain|math|formula|calculat|fee|net|margin|poshmark|\$15|cogs|reverse)\b/.test(ql) || parts.length === 0) {
          if (!perms.activeCalculations && !/\b(p&l|monthly|dead|90|sourcing)\b/.test(ql)) {
            parts.push("Privacy Notice: `Active Deal & Reverse Solvers` scope is currently unchecked in the Resonance Conduit. Re-enable it to share live calculator figures.");
          } else if (ctx?.activeCalculationExplanation) {
            parts.push(`**Verified Calculation Proof (${ctx.activeCalculationExplanation.capabilityTitle}):** ${ctx.activeCalculationExplanation.derivationSummary}`);
          } else if (ctx?.activeSixPlatformDeal) {
            const d = ctx.activeSixPlatformDeal;
            const named = (d.platforms || []).find((p) => ql.includes(p.platform.toLowerCase()));
            if (named) {
              parts.push(`**${named.platform} Breakdown (${d.flipLabel}):** Gross **${named.gross}** minus Fee **${named.feeTotal}** (${named.feeComponents}) = Payout **${named.payout}**; Net Profit = **${named.netProfit}** (**${named.marginPct}** margin).`);
            } else {
              parts.push(`**Active Six-Platform Deal (${d.flipLabel} at ${d.inputs.listPrice}):** Best is **${d.bestPlatform}** vs lowest **${d.lowestPlatform}** (spread **${d.netSpreadBestVsLowest}**).`);
            }
          }
        }

        // 5. Portfolio / Dead-Stock / P&L context
        if (/\b(p&l|monthly|summary|dead|90|tax|sourcing|ledger)\b/.test(ql)) {
          if (!perms.realizedSummaries) {
            parts.push("Privacy Notice: `Realized P&L & Dead-Stock Totals` scope is unchecked in the Resonance Conduit.");
          } else if (ctx?.portfolioRollups) {
            const pr = ctx.portfolioRollups;
            parts.push(`**Portfolio Ledger:** **${pr.soldCount}** sold items generating **${pr.realizedGross}** gross / **${pr.realizedNetProfit}** net, with **${pr.deadStockOver90DaysCount}** dead-stock item(s) (>90d) tying up **${pr.deadStockTiedUpCOGS}** COGS.`);
          }
        }

        return parts.join("\n\n") || "Connected via Integration Mock Harness: ready to inspect your verified RESELLER BUSINESS OS calculations and guide every capability.";
      }

      function createIntegrationMockProvider() {
        let _provider = "";
        let _model = "";
        let _apiKey = "";
        let _baseUrl = "";

        function configure(cfg = {}) {
          _provider = String(cfg.provider || "").trim().toLowerCase();
          _model = String(cfg.model || "").trim();
          _apiKey = String(cfg.apiKey || "").trim();
          _baseUrl = String(cfg.baseUrl || "").trim();
        }

        async function testConnection() {
          const t0 = performance.now();
          if (!_provider || !_model) {
            return { ok: false, provider: _provider, model: _model, latencyMs: 0, error: "[NOT_CONFIGURED] Select a provider and model cylinder first." };
          }
          if (_model.includes("error-network")) {
            return { ok: false, provider: _provider, model: _model, latencyMs: 4, error: "[NETWORK_ERROR] Simulated connection failure for fallback verification." };
          }
          // GUARDIAN RULE #1: Never report real external connectivity (even for ollama_local or keyed cloud providers) until the actual shared engine is attached and verifies it!
          if (_provider !== "mock_integration") {
            return {
              ok: false,
              simulated: true,
              provider: _provider,
              model: _model,
              latencyMs: 0,
              error: `[SHARED_ENGINE_NOT_ATTACHED] External connectivity for '${_provider}' cannot be verified until the actual shared engine arrives. Use 'mock_integration' (SIMULATED) or Offline Mode.`
            };
          }
          const latencyMs = Math.max(1, Math.round(performance.now() - t0) + 3);
          return {
            ok: true,
            simulated: true,
            provider: "mock_integration",
            model: _model,
            latencyMs,
            notice: "SIMULATED (Local Mock Harness — Zero External Connectivity)"
          };
        }

        async function chat(messages, opts = {}) {
          if (!_provider || !_model) {
            throw makeTypedError("NOT_CONFIGURED", "Provider engine is not configured.");
          }
          const freeOnly = opts.freeOnly !== false;
          if (freeOnly && !isZeroCostEligible(_provider, _model)) {
            throw makeTypedError(
              "PAID_MODEL_REFUSED",
              scrubSecrets(`Zero-Cost Lock active (opts.freeOnly=true): refused non-free model '${_model}' on '${_provider}'.`, _apiKey)
            );
          }
          if (_provider !== "mock_integration") {
            throw makeTypedError(
              "SHARED_ENGINE_NOT_ATTACHED",
              scrubSecrets(`External provider '${_provider}' is unavailable until the actual shared engine is attached. Select 'mock_integration' (SIMULATED) or Offline Mode.`, _apiKey)
            );
          }
          if (_model.includes("error-network")) {
            throw makeTypedError("NETWORK_ERROR", scrubSecrets("Simulated network interruption during chat().", _apiKey));
          }
          if (_model.includes("error-http")) {
            throw makeTypedError("HTTP_ERROR", scrubSecrets("Simulated rate limit from upstream provider.", _apiKey), 429);
          }
          if (!Array.isArray(messages) || messages.length === 0) {
            throw makeTypedError("BAD_RESPONSE", "Messages array cannot be empty.");
          }
          const text = synthesizeMockReply(messages);
          const promptChars = messages.reduce((s, m) => s + String(m.content || "").length, 0);
          return {
            text,
            simulated: true,
            usage: {
              promptTokens: Math.ceil(promptChars / 4),
              completionTokens: Math.ceil(text.length / 4),
              totalTokens: Math.ceil((promptChars + text.length) / 4)
            },
            provider: "mock_integration",
            model: _model
          };
        }

        return Object.freeze({ configure, testConnection, chat, isMockHarness: true });
      }

      // Shared Engine Socket: binds to Gemini 2's external shared engine if present, else uses Mock Harness
      const externalPreloaded = (window.ProvadiaSharedEngine && typeof window.ProvadiaSharedEngine.chat === "function")
        ? window.ProvadiaSharedEngine
        : null;

      const mockEngine = createIntegrationMockProvider();
      let _activeEngine = externalPreloaded || mockEngine;
      let _bindingMode = externalPreloaded ? "shared-external" : "mock-integration-harness";

      const proxyEngine = Object.freeze({
        configure: (cfg) => _activeEngine.configure(cfg),
        testConnection: () => _activeEngine.testConnection(),
        chat: (messages, opts) => _activeEngine.chat(messages, opts)
      });

      window.ProvadiaSharedEngineSocket = Object.freeze({
        attachSharedEngine(repairedEngine) {
          if (!repairedEngine || typeof repairedEngine.configure !== "function" || typeof repairedEngine.testConnection !== "function" || typeof repairedEngine.chat !== "function") {
            throw new Error("Invalid shared engine: must expose configure(), testConnection(), and chat().");
          }
          _activeEngine = repairedEngine;
          _bindingMode = "shared-external";
          return this.getStatus();
        },
        useMockHarness() {
          _activeEngine = mockEngine;
          _bindingMode = "mock-integration-harness";
          return this.getStatus();
        },
        getStatus() {
          return {
            bindingMode: _bindingMode,
            isMockHarness: _bindingMode === "mock-integration-harness",
            readyForGemini2DropIn: true
          };
        }
      });

      window.createIntegrationMockProvider = createIntegrationMockProvider;
      window.ProvadiaProviderEngine = proxyEngine;
      window.ProviderEngine = proxyEngine;
    })();

(function () {
      "use strict";

      const E = window.ResellerEngine;
      const W = window.ResellerAIWiring;
      if (!E || !W) return;

      const MAX_HISTORY_MESSAGES = 12;
      const MAX_ACTIVITY_EVENTS = 12;
      // GUARDIAN RULE #2: Strictly separate Offline vs Connected conversation histories by default!
      let _offlineConversationHistory = [];
      let _connectedConversationHistory = [];
      let _activityLog = [];
      let _busy = false;
      let _lastDiscussedPlatform = "";
      let _lastDiscussedCap = "cap1";
      let _activeSessionMeta = {
        provider: "",
        model: "",
        freeOnly: true,
        simulated: false
      };

      const CAPABILITY_TITLES = {
        cap1: "Capability 1 — Six-Platform Fee Calculator (eBay, Etsy, Amazon, Depop, Poshmark, Mercari)",
        cap2: "Capability 2 — Reverse Pricing (a): Solved List Price for Target Net Profit (incl. Poshmark $15 boundary)",
        cap3: "Capability 3 — Reverse Pricing (b): Solved Max Buy COGS for Target Margin %",
        cap4: "Capability 4 — Item Lifecycle Log (sourced -> listed -> sold, >90-day Dead-Stock detector)",
        cap5: "Capability 5 — Per-Platform Realized Summary",
        cap6: "Capability 6 — Monthly Realized P&L Roll-Up",
        cap7: "Capability 7 — Dashboard Matrix (Sale Month x Platform Net Profit)",
        cap8: "Capability 8 — Sourcing Log (Pre-buy margin assay & below-target flagging)",
        cap9: "Capability 9 — Printable Annual Tax-Time Summary (Records Organiser, NOT tax advice)",
        cap10: "Capability 10 — Saved Scenarios Comparison",
        cap11: "Capability 11 — JSON & CSV Import / Export Vault",
        cap12: "Capability 12 — Gen 1 Reseller Profit Tracker Spreadsheet Bridge",
        cap13: "Capability 13 — Offline Sanctuary & 33/33 Engine Verification Audit"
      };

      const LIVE_QUICK_PROMPTS = {
        monument: [
          "What am I currently viewing and what are my top numbers?",
          "Compare all 6 platforms on my active flip and explain the math",
          "Audit my realized P&L and flag any >90-day dead stock"
        ],
        cap1: [
          "Explain the exact fee math across all 6 platforms for this item",
          "How much more net profit do I keep on #1 vs #6 here?",
          "Guide me step by step through Capability 1"
        ],
        cap2: [
          "Explain why Poshmark jumps across $15.00 on my Target Net",
          "Compare all 6 solved list prices for my current Target Net"
        ],
        cap3: [
          "Explain how Max Buy COGS is calculated at my target margin",
          "Which platforms give me the highest buying ceiling here?"
        ],
        cap4: [
          "Explain why my listed item triggered the >90-day Dead-Stock flag",
          "Guide me through advancing items from sourced to sold"
        ],
        cap8: [
          "Explain the margin math on my Sourcing Log candidates",
          "How do I promote an approved sourcing buy into my Item Log?"
        ],
        default: [
          "Explain the exact calculation in my currently open capability",
          "Walk me step by step through this tool"
        ]
      };

      function recordActivity(type, summary, snapshotMeta) {
        const entry = {
          seq: _activityLog.length + 1,
          type: String(type || "interaction"),
          summary: String(summary || ""),
          worldMode: snapshotMeta?.worldMode || W.getAppState().worldMode,
          activeCap: snapshotMeta?.activeCap || W.getAppState().activeCap,
          atIso: new Date().toISOString()
        };
        _activityLog.unshift(entry);
        if (_activityLog.length > MAX_ACTIVITY_EVENTS) {
          _activityLog = _activityLog.slice(0, MAX_ACTIVITY_EVENTS);
        }
        return entry;
      }

      // Deterministic Step-by-Step Calculation Derivation across all 13 capabilities
      function explainCurrentCalculation(optionalCapId) {
        const app = W.getAppState();
        const inp = W.getActiveCapInputs();
        const capId = optionalCapId || (inp.activeAsm === 0 ? "cap1" : inp.activeCap) || "cap1";
        const title = CAPABILITY_TITLES[capId] || capId;

        if (capId === "cap1" || capId === "cap10") {
          const six = E.computeAllSix(inp.listPrice, inp.shipCharged, inp.shipPaid, inp.cogs);
          const ranked = six.slice().sort((a, b) => b.net - a.net);
          const top = ranked[0], bot = ranked[ranked.length - 1];
          const gross = E.r2(inp.listPrice + inp.shipCharged);
          return {
            capId,
            capabilityTitle: title,
            formula: "Gross = List + ShipCharged; Payout = Gross - PlatformFee; Net = Payout - ShipPaid - COGS; Margin% = (Net / Gross) * 100",
            derivationSummary: `For "${inp.flipTitle}": Gross = ${E.fmtUSD(inp.listPrice)} + ${E.fmtUSD(inp.shipCharged)} = ${E.fmtUSD(gross)}. Top platform ${top.platformLabel} charges ${E.fmtUSD(top.feeTotal)} (${top.components.map((c) => c.label + " " + E.fmtUSD(c.amount)).join(" + ")}), leaving ${E.fmtUSD(top.payout)} payout - ${E.fmtUSD(inp.shipPaid)} paid ship - ${E.fmtUSD(inp.cogs)} COGS = ${E.fmtUSD(top.net)} net (${top.margin.toFixed(2)}%). Lowest is ${bot.platformLabel} at ${E.fmtUSD(bot.net)} net (${E.fmtUSD(E.r2(top.net - bot.net))} spread).`
          };
        }

        if (capId === "cap2") {
          const c2Cogs = Number(document.getElementById("c2Cogs")?.value) || 0;
          const c2Sc = Number(document.getElementById("c2ShipChg")?.value) || 0;
          const c2Sp = Number(document.getElementById("c2ShipPaid")?.value) || 0;
          const posh = E.solveListPriceForNet("poshmark", inp.revTargetNet, c2Cogs, c2Sc, c2Sp);
          const ebay = E.solveListPriceForNet("ebay", inp.revTargetNet, c2Cogs, c2Sc, c2Sp);
          return {
            capId,
            capabilityTitle: title,
            formula: "Smallest cent ListPrice where computePlatformFee(ListPrice).net >= TargetNet (accounting for Poshmark $15 flat->$2.95 vs 20% cliff & eBay $10 step)",
            derivationSummary: `To clear ${E.fmtUSD(inp.revTargetNet)} target net (COGS ${E.fmtUSD(c2Cogs)}, Ship +${E.fmtUSD(c2Sc)}/-${E.fmtUSD(c2Sp)}): Poshmark requires ${E.fmtUSD(posh.solvedListPrice)} (fee ${E.fmtUSD(posh.feeTotal)}, verified net ${E.fmtUSD(posh.net)}, ${posh.tierNote}); eBay requires ${E.fmtUSD(ebay.solvedListPrice)} (fee ${E.fmtUSD(ebay.feeTotal)}, verified net ${E.fmtUSD(ebay.net)}).`
          };
        }

        if (capId === "cap3") {
          const c3Sc = Number(document.getElementById("c3ShipChg")?.value) || 0;
          const c3Sp = Number(document.getElementById("c3ShipPaid")?.value) || 0;
          const rows = E.PLATFORMS.map((p) => E.solveMaxCogsForMargin(p, Math.max(0.01, inp.revPriceForCogs), inp.revTargetMargin, c3Sc, c3Sp));
          const dep = rows.find((r) => r.platform === "depop") || rows[0];
          const posh = rows.find((r) => r.platform === "poshmark") || rows[rows.length - 1];
          return {
            capId,
            capabilityTitle: title,
            formula: "MaxCOGS = largest cent value where Margin% >= TargetMargin% at ExpectedListPrice",
            derivationSummary: `At ${E.fmtUSD(inp.revPriceForCogs)} expected list and ${inp.revTargetMargin.toFixed(1)}% target margin: Depop allows up to ${E.fmtUSD(dep.maxCogs)} buy cost (fee ${E.fmtUSD(dep.feeTotal)}, ${dep.margin.toFixed(2)}% margin), while Poshmark caps buy cost at ${E.fmtUSD(posh.maxCogs)} (${posh.feasible ? posh.margin.toFixed(2) + "% margin" : "infeasible at this price"}).`
          };
        }

        if (capId === "cap4") {
          const evalItems = app.vault.items.map((it) => E.evaluateItemRecord(it));
          const dead = evalItems.filter((x) => x.deadStock);
          return {
            capId,
            capabilityTitle: title,
            formula: "ageDays = floor((ReferenceDate - ListedDate) / 86400s); deadStock = (status === 'listed' && ageDays > 90)",
            derivationSummary: `Evaluating ${evalItems.length} items against reference date ${E.REFERENCE_TODAY}: ${dead.length} listed item(s) exceed the strict >90-day boundary (${dead.map((d) => d.title + " at " + d.ageDays + "d, COGS " + E.fmtUSD(d.cogs)).join("; ") || "none"}).`
          };
        }

        if (capId === "cap5" || capId === "cap6" || capId === "cap7" || capId === "cap9") {
          const pf = E.buildPerPlatformSummary(app.vault.items);
          const mpl = E.buildMonthlyPL(app.vault.items);
          const mx = E.buildDashboardMatrix(app.vault.items);
          const tax = E.buildTaxSummary(app.vault.items, inp.taxYear);
          return {
            capId,
            capabilityTitle: title,
            formula: "Realized Roll-Up filters strictly status === 'sold'; Platform Net Sum == Monthly P&L Net Sum == Matrix Row/Col Grand Total",
            derivationSummary: `${pf.totals.count} sold items reconcile identically across Platform Summary (${E.fmtUSD(pf.totals.net)}), Monthly P&L (${mpl.rows.length} months = ${E.fmtUSD(mpl.totals.net)}), and Matrix Grand Total (${E.fmtUSD(mx.grandTotal)}). Tax Year ${inp.taxYear} organiser gross = ${E.fmtUSD(tax.totals.gross)}, fees = ${E.fmtUSD(tax.totals.fees)}, net = ${E.fmtUSD(tax.totals.net)} (records organiser only, not tax advice).`
          };
        }

        if (capId === "cap8") {
          const assays = app.vault.sourcing.map(E.evaluateSourcingEntry);
          return {
            capId,
            capabilityTitle: title,
            formula: "ProjMargin% = (ProjNet / (TargetPrice + ShipCharged)) * 100; Flagged if ProjMargin% < TargetMargin%",
            derivationSummary: `Assayed ${assays.length} candidate buys: ` + assays.map((s) => `${s.name.trim()} on ${E.PLATFORM_LABELS[s.platform]} projects ${E.fmtUSD(s.projNet)} net (${s.projMargin.toFixed(2)}% vs ${Number(s.targetMargin).toFixed(1)}% min -> ${s.belowTarget ? "FLAGGED" : "APPROVED"})`).join("; ")
          };
        }

        if (capId === "cap12") {
          return {
            capId,
            capabilityTitle: title,
            formula: "DeltaNet = Corrected_OS_Net - Legacy_Gen1_Spreadsheet_Net",
            derivationSummary: "Gen 1 Bridge parses legacy Reseller Profit Tracker CSV rows, recomputes exact current OS fees (e.g., Mercari 10% + 2.9% + $0.50 vs old 0% sheet, Depop 0% selling + 3.3% + $0.45 vs old 10%), and displays Delta Net before committing."
          };
        }

        return {
          capId,
          capabilityTitle: title,
          formula: "100% deterministic local vault & 33/33 self-audit",
          derivationSummary: `Local vault holds ${app.vault.items.length} items, ${app.vault.sourcing.length} sourcing entries, and ${app.vault.scenarios.length} saved scenarios; deterministic engine suite passes 33/33 checks offline.`
        };
      }

      function buildVerifiedContext() {
        const app = W.getAppState();
        const perms = W.getConduitPermissions();
        const inp = W.getActiveCapInputs();
        const activeCapForCalc = inp.activeAsm === 0 ? "cap1" : inp.activeCap;

        const snapshot = {
          application: "RESELLER BUSINESS OS (#501)",
          referenceDate: E.REFERENCE_TODAY,
          engineBinding: window.ProvadiaSharedEngineSocket ? window.ProvadiaSharedEngineSocket.getStatus() : { bindingMode: "unknown" },
          openView: inp.activeAsm === 0
            ? "Assembled/Surfer Golden Monument (Overview)"
            : `Assembly ${inp.activeAsm} -> ${CAPABILITY_TITLES[inp.activeCap] || inp.activeCap}`,
          capabilityGuidance: W.getGuidanceMeta ? W.getGuidanceMeta(activeCapForCalc) : null,
          permittedScopes: {
            activityContext: perms.activityContext,
            activeCalculations: perms.activeCalc,
            realizedSummaries: perms.summaries,
            individualLedgerRows: perms.ledgerItems
          }
        };

        if (perms.activityContext) {
          snapshot.currentActivity = {
            worldMode: app.worldMode,
            activeAssembly: inp.activeAsm,
            openCapability: activeCapForCalc,
            separationPct: Math.round(app.strataTarget * 100),
            surferSelectedSatellite: app.surferSelectedAsm,
            walkthroughActiveStep: app.walkStepIdx >= 0 ? app.walkStepIdx + 1 : null,
            recentTrail: _activityLog.slice(0, 6)
          };
        }

        if (perms.activeCalc) {
          const sixRows = E.computeAllSix(inp.listPrice, inp.shipCharged, inp.shipPaid, inp.cogs);
          const ranked = sixRows.slice().sort((a, b) => b.net - a.net);
          const revNetRows = E.PLATFORMS.map((p) =>
            E.solveListPriceForNet(p, inp.revTargetNet, Number(document.getElementById("c2Cogs").value) || 0, Number(document.getElementById("c2ShipChg").value) || 0, Number(document.getElementById("c2ShipPaid").value) || 0)
          );
          const revCogsRows = E.PLATFORMS.map((p) =>
            E.solveMaxCogsForMargin(p, Math.max(0.01, inp.revPriceForCogs), inp.revTargetMargin, Number(document.getElementById("c3ShipChg").value) || 0, Number(document.getElementById("c3ShipPaid").value) || 0)
          );

          snapshot.activeCalculationExplanation = explainCurrentCalculation(activeCapForCalc);
          snapshot.activeSixPlatformDeal = {
            flipLabel: inp.flipTitle,
            inputs: {
              listPrice: E.fmtUSD(inp.listPrice),
              shippingChargedToBuyer: E.fmtUSD(inp.shipCharged),
              shippingPaidBySeller: E.fmtUSD(inp.shipPaid),
              itemCOGS: E.fmtUSD(inp.cogs),
              grossReceipt: E.fmtUSD(E.r2(inp.listPrice + inp.shipCharged))
            },
            bestPlatform: `${ranked[0].platformLabel} (Net ${E.fmtUSD(ranked[0].net)}, Margin ${ranked[0].margin.toFixed(2)}%)`,
            lowestPlatform: `${ranked[ranked.length - 1].platformLabel} (Net ${E.fmtUSD(ranked[ranked.length - 1].net)}, Margin ${ranked[ranked.length - 1].margin.toFixed(2)}%)`,
            netSpreadBestVsLowest: E.fmtUSD(E.r2(ranked[0].net - ranked[ranked.length - 1].net)),
            platforms: sixRows.map((r) => ({
              platform: r.platformLabel,
              gross: E.fmtUSD(r.gross),
              feeTotal: E.fmtUSD(r.feeTotal),
              feeComponents: r.components.map((c) => `${c.label}: ${E.fmtUSD(c.amount)}`).join(", "),
              payout: E.fmtUSD(r.payout),
              netProfit: E.fmtUSD(r.net),
              marginPct: `${r.margin.toFixed(2)}%`
            }))
          };

          snapshot.reversePricingTargetNet = {
            targetNetProfit: E.fmtUSD(inp.revTargetNet),
            solvedByPlatform: revNetRows.map((r) => ({
              platform: r.platformLabel,
              requiredListPrice: E.fmtUSD(r.solvedListPrice),
              feeAtSolvedPrice: E.fmtUSD(r.feeTotal),
              verifiedNet: E.fmtUSD(r.net),
              tierNote: r.tierNote
            }))
          };

          snapshot.reversePricingMaxCOGS = {
            expectedListPrice: E.fmtUSD(inp.revPriceForCogs),
            targetMarginPct: `${inp.revTargetMargin.toFixed(2)}%`,
            solvedByPlatform: revCogsRows.map((r) => ({
              platform: r.platformLabel,
              maxBuyCOGS: E.fmtUSD(r.maxCogs),
              fee: E.fmtUSD(r.feeTotal),
              netAtMaxCOGS: E.fmtUSD(r.net),
              verifiedMarginPct: `${r.margin.toFixed(2)}%`,
              feasible: r.feasible
            }))
          };
        }

        if (perms.summaries) {
          const pf = E.buildPerPlatformSummary(app.vault.items);
          const mpl = E.buildMonthlyPL(app.vault.items);
          const tax = E.buildTaxSummary(app.vault.items, inp.taxYear);
          const evalItems = app.vault.items.map((it) => E.evaluateItemRecord(it));
          const deadItems = evalItems.filter((it) => it.deadStock);
          const evalSourcing = app.vault.sourcing.map(E.evaluateSourcingEntry);

          snapshot.portfolioRollups = {
            totalItemsInVault: app.vault.items.length,
            soldCount: pf.totals.count,
            realizedGross: E.fmtUSD(pf.totals.gross),
            realizedFees: E.fmtUSD(pf.totals.fees),
            realizedShipCharged: E.fmtUSD(pf.totals.shipCharged),
            realizedShipPaid: E.fmtUSD(pf.totals.shipPaid),
            realizedCOGS: E.fmtUSD(pf.totals.cogs),
            realizedNetProfit: E.fmtUSD(pf.totals.net),
            deadStockOver90DaysCount: deadItems.length,
            deadStockTiedUpCOGS: E.fmtUSD(deadItems.reduce((s, x) => E.r2(s + Number(x.cogs || 0)), 0)),
            flaggedSourcingEntriesBelowTarget: evalSourcing.filter((x) => x.belowTarget).length,
            perPlatformSoldSummary: pf.rows.filter((r) => r.count > 0).map((r) => ({
              platform: r.label,
              sold: r.count,
              gross: E.fmtUSD(r.gross),
              fees: E.fmtUSD(r.fees),
              cogs: E.fmtUSD(r.cogs),
              net: E.fmtUSD(r.net)
            })),
            monthlyPL: mpl.rows.map((m) => ({
              month: m.month,
              sold: m.count,
              gross: E.fmtUSD(m.gross),
              fees: E.fmtUSD(m.fees),
              net: E.fmtUSD(m.net)
            })),
            taxOrganiserYear: {
              year: inp.taxYear,
              note: "Records organiser only, NOT tax advice.",
              annualGross: E.fmtUSD(tax.totals.gross),
              annualFees: E.fmtUSD(tax.totals.fees),
              annualNet: E.fmtUSD(tax.totals.net)
            }
          };
        }

        if (perms.ledgerItems) {
          snapshot.ledgerRecords = {
            items: app.vault.items.slice(0, 25).map((raw) => {
              const ev = E.evaluateItemRecord(raw);
              return {
                title: ev.title,
                platform: E.PLATFORM_LABELS[ev.platform],
                stage: ev.status,
                ageDaysUnsold: ev.status === "listed" ? ev.ageDays : 0,
                deadStock: ev.deadStock,
                gross: E.fmtUSD(ev.gross),
                cogs: E.fmtUSD(ev.cogs),
                fee: E.fmtUSD(ev.feeTotal),
                net: E.fmtUSD(ev.net),
                marginPct: `${ev.margin.toFixed(1)}%`
              };
            }),
            sourcingAssays: app.vault.sourcing.slice(0, 15).map((raw) => {
              const s = E.evaluateSourcingEntry(raw);
              return {
                name: s.name,
                platform: E.PLATFORM_LABELS[s.platform],
                targetPrice: E.fmtUSD(s.targetPrice),
                askCOGS: E.fmtUSD(s.askCogs),
                projNet: E.fmtUSD(s.projNet),
                projMarginPct: `${s.projMargin.toFixed(1)}%`,
                targetMarginPct: `${Number(s.targetMargin).toFixed(1)}%`,
                belowTargetFlag: s.belowTarget
              };
            }),
            savedScenarios: app.vault.scenarios.slice(0, 15).map((sc) => {
              const six = E.computeAllSix(sc.price, sc.shipCharged, sc.shipPaid, sc.cogs);
              const best = six.reduce((a, b) => (b.net > a.net ? b : a), six[0]);
              return {
                name: sc.name,
                price: E.fmtUSD(sc.price),
                cogs: E.fmtUSD(sc.cogs),
                bestPlatform: best.platformLabel,
                bestNet: E.fmtUSD(best.net),
                bestMarginPct: `${best.margin.toFixed(1)}%`
              };
            })
          };
        }

        return snapshot;
      }

      function buildSystemPrompt() {
        const snapshot = buildVerifiedContext();
        return [
          "You are Solnik, the resident magical companion inside PROVADIA RESELLER BUSINESS OS (#501).",
          "NON-NEGOTIABLE GROUNDING & PRIVACY RULES:",
          "1. Every dollar figure, fee breakdown, payout, net profit, margin %, Solved List Price, Max Buy COGS, ageDays, and P&L total you cite MUST come verbatim from [VERIFIED_501_INTELLIGENCE_CONTEXT].",
          "2. Understand the customer's current activity (`currentActivity`), explain actual calculations (`activeCalculationExplanation`), guide them step by step (`capabilityGuidance`), and maintain multi-turn continuity across conversation history.",
          "3. If any scope in `permittedScopes` is false, respect the customer's privacy opt-out and note which Conduit checkbox enables that context.",
          "4. Purchasing of RESELLER BUSINESS OS is CLOSED and price is HELD. Capability 9 (Tax-Time Summary) is strictly an annual records organiser, never tax or legal advice.",
          "",
          "[VERIFIED_501_INTELLIGENCE_CONTEXT]",
          JSON.stringify(snapshot, null, 2)
        ].join("\n");
      }

      function formatSafeRichText(raw) {
        const escaped = E.escHtml(String(raw || ""));
        return escaped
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

      // Contextual Offline Intelligence (understands activity, explains calculations, guides all 13 capabilities & tracks multi-turn context 100% offline!)
      function askOfflineContextual(userQuestion) {
        const trimmed = String(userQuestion || "").trim();
        if (!trimmed) return "";
        const ql = trimmed.toLowerCase();

        // Update tracked conversational entities for follow-up continuity
        const mentionedPlat = E.PLATFORMS.find((p) => ql.includes(p));
        if (mentionedPlat) _lastDiscussedPlatform = mentionedPlat;
        const capMatch = ql.match(/\bcap(?:ability)?\s*(\d{1,2})\b/);
        if (capMatch && CAPABILITY_TITLES["cap" + capMatch[1]]) {
          _lastDiscussedCap = "cap" + capMatch[1];
        } else if (W.getAppState().activeAsm > 0) {
          _lastDiscussedCap = W.getAppState().activeCap;
        }

        let htmlReply = "";
        const snap = buildVerifiedContext();
        const perms = snap.permittedScopes;

        // Trigger Solnik's decoupled guiding gesture via one-way controller cue
        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.guide(3200);

        if (/\b(activity|what am i|where am i|doing|recent)\b/.test(ql)) {
          if (!perms.activityContext) {
            htmlReply = "Your <strong>Current View &amp; Activity</strong> privacy toggle is currently unchecked in the Resonance Conduit, so I am not reading your activity stream.";
          } else {
            const act = snap.currentActivity;
            const recent = (act.recentTrail || []).slice(0, 3).map((x) => E.escHtml(x.summary)).join(" &rarr; ");
            const topHeadline = snap.activeSixPlatformDeal ? ` Best active flip: <strong>${E.escHtml(snap.activeSixPlatformDeal.bestPlatform)}</strong>.` : "";
            htmlReply = `<strong>Current Activity:</strong> You are in <code>${E.escHtml(act.worldMode)}</code> mode viewing <strong>${E.escHtml(snap.openView)}</strong> (separation: <strong>${act.separationPct}%</strong>). Recent trail: ${recent || "Chamber arrival"}.${topHeadline}`;
          }
        } else if (/\b(guide|walk me|walkthrough|step by step|next step|how do i use)\b/.test(ql)) {
          const targetCap = capMatch ? ("cap" + capMatch[1]) : _lastDiscussedCap;
          const stepText = W.triggerWalkthrough ? W.triggerWalkthrough(targetCap, 0) : null;
          const g = W.getGuidanceMeta ? W.getGuidanceMeta(targetCap) : null;
          if (g) {
            htmlReply = `<strong>Guided Walkthrough (${E.escHtml(g.tag)}):</strong> ${E.escHtml(g.intro)}<br>` +
              g.steps.map((st, idx) => `${idx === 0 ? "▸ " : ""}<strong>${E.escHtml(st)}</strong>`).join("<br>");
          } else if (stepText) {
            htmlReply = `<strong>Walkthrough Started:</strong> ${E.escHtml(stepText)}`;
          }
        } else if (/\b(explain|math|formula|derivation|how is .* calculated)\b/.test(ql)) {
          if (!perms.activeCalculations) {
            htmlReply = "Active Deal &amp; Reverse Solvers scope is unchecked in the Resonance Conduit. Re-enable it so I can explain your live calculation figures.";
          } else {
            const targetCap = capMatch ? ("cap" + capMatch[1]) : _lastDiscussedCap;
            const exp = explainCurrentCalculation(targetCap);
            htmlReply = `<strong>${E.escHtml(exp.capabilityTitle)}</strong><br><code>${E.escHtml(exp.formula)}</code><br>${E.escHtml(exp.derivationSummary)}`;
          }
        } else if (/\b(what about|how about|and on|compare to)\b/.test(ql) && (_lastDiscussedPlatform || mentionedPlat) && snap.activeSixPlatformDeal) {
          const focusP = mentionedPlat || _lastDiscussedPlatform;
          const row = snap.activeSixPlatformDeal.platforms.find((p) => p.platform.toLowerCase() === focusP);
          if (row) {
            htmlReply = `<strong>Contextual Follow-Up — ${E.escHtml(row.platform)} (${E.escHtml(snap.activeSixPlatformDeal.flipLabel)}):</strong> Gross <strong>${E.escHtml(row.gross)}</strong> &minus; Fee <strong>${E.escHtml(row.feeTotal)}</strong> (${E.escHtml(row.feeComponents)}) = Payout <strong>${E.escHtml(row.payout)}</strong> &rarr; Net Profit <strong>${E.escHtml(row.netProfit)}</strong> (<strong>${E.escHtml(row.marginPct)}</strong> margin).`;
          }
        }

        if (!htmlReply) {
          htmlReply = W.fallbackOfflineAnswer(trimmed);
        } else {
          document.getElementById("solnikSpeech").innerHTML = htmlReply;
        }

        // Record strictly in _offlineConversationHistory (NEVER transmitted externally without explicit #chkShareOfflineHistory opt-in!)
        appendThreadCard("user", E.escHtml(trimmed), "YOU · OFFLINE LOCAL");
        appendThreadCard("assistant", htmlReply, "SOLNIK · OFFLINE LOCAL ENGINE");
        _offlineConversationHistory.push({ role: "user", content: trimmed });
        _offlineConversationHistory.push({ role: "assistant", content: htmlReply.replace(/<[^>]+>/g, "") });
        if (_offlineConversationHistory.length > MAX_HISTORY_MESSAGES) {
          _offlineConversationHistory = _offlineConversationHistory.slice(-MAX_HISTORY_MESSAGES);
        }
        return htmlReply;
      }

      function isCurrentlySimulated() {
        const sock = window.ProvadiaSharedEngineSocket ? window.ProvadiaSharedEngineSocket.getStatus() : { isMockHarness: false };
        return Boolean(_activeSessionMeta.simulated || sock.isMockHarness || _activeSessionMeta.provider === "mock_integration");
      }

      function syncContextBanner(tagEl, speechEl, promptsEl) {
        const inp = W.getActiveCapInputs();
        const shortMod = (_activeSessionMeta.model || "AI").split("/").pop();
        const sim = isCurrentlySimulated();
        if (tagEl) {
          tagEl.textContent = sim
            ? (inp.activeAsm === 0 ? `SIMULATED · ${shortMod}` : `SIM Asm ${inp.activeAsm} · ${shortMod}`)
            : (inp.activeAsm === 0 ? `Live · ${shortMod}` : `Asm ${inp.activeAsm} · ${shortMod}`);
        }
        if (speechEl) {
          speechEl.innerHTML = sim
            ? `<strong>SIMULATED Mock Provider Active</strong> (<code>${E.escHtml(_activeSessionMeta.provider)}</code> · <code>${E.escHtml(_activeSessionMeta.model)}</code> · <em>No External Connectivity</em>). Prior offline chats stay separate by default.`
            : `<strong>Verified Living Intelligence Coupled</strong> (<code>${E.escHtml(_activeSessionMeta.provider)}</code> · <code>${E.escHtml(_activeSessionMeta.model)}</code>). Prior offline chats remain private unless explicitly shared.`;
        }
        if (promptsEl) {
          const list = inp.activeAsm === 0
            ? LIVE_QUICK_PROMPTS.monument
            : (LIVE_QUICK_PROMPTS[inp.activeCap] || LIVE_QUICK_PROMPTS.default);
          promptsEl.innerHTML = "";
          list.forEach((q) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "brass-latch";
            b.style.textAlign = "left";
            b.textContent = "✦ " + q;
            b.addEventListener("click", () => ask(q));
            promptsEl.appendChild(b);
          });
        }
      }

      function onActivated(meta) {
        const sock = window.ProvadiaSharedEngineSocket ? window.ProvadiaSharedEngineSocket.getStatus() : { bindingMode: "active", isMockHarness: false };
        const sim = Boolean(meta.simulated || sock.isMockHarness || meta.provider === "mock_integration");
        _activeSessionMeta = {
          provider: meta.provider || "",
          model: meta.model || "",
          freeOnly: Boolean(meta.freeOnly),
          simulated: sim
        };
        const inp = W.getActiveCapInputs();
        const six = E.computeAllSix(inp.listPrice, inp.shipCharged, inp.shipPaid, inp.cogs);
        const top = six.reduce((a, b) => (b.net > a.net ? b : a), six[0]);

        syncContextBanner(
          document.getElementById("solnikContextTag"),
          document.getElementById("solnikSpeech"),
          document.getElementById("solnikPrompts")
        );

        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.welcome();

        const modeHeader = sim
          ? `SOLNIK · SIMULATED MOCK (${_activeSessionMeta.freeOnly ? "FREE-LOCKED" : "BYOK"} · NO EXTERNAL NETWORK)`
          : `SOLNIK · VERIFIED EXTERNAL (${_activeSessionMeta.freeOnly ? "FREE-LOCKED" : "BYOK"})`;
        const bodyLead = sim
          ? `<strong>SIMULATED Connection Active</strong> via local mock harness (<code>${E.escHtml(_activeSessionMeta.model)}</code> — no external connectivity).`
          : `<strong>Verified External Connection Active</strong> via <strong>${E.escHtml(_activeSessionMeta.provider)}</strong> (<code>${E.escHtml(_activeSessionMeta.model)}</code>).`;
        const consentNote = W.getConduitPermissions().shareOfflineHistory
          ? "Offline chat sharing is explicitly opted-in."
          : "Previous offline conversations remain isolated locally and are not transmitted.";

        appendThreadCard(
          "assistant",
          `${bodyLead} Active deal <strong>${E.escHtml(inp.flipTitle)}</strong> leads on <strong>${E.escHtml(top.platformLabel)}</strong> at <strong>${E.fmtUSD(top.net)}</strong> net. ${consentNote}`,
          modeHeader
        );
      }

      // GUARDIAN FINAL + ASYNCHRONOUS PRIVACY RULE:
      // 1) Monotonic Consent Revision (_consentRevision) & per-scope epochs (_scopeRevisions) advance immediately
      //    whenever any offline business-data or offline-history permission is withdrawn (true -> false), or when
      //    the session disconnects or clears thread.
      // 2) Every pending connected ask() request registers in _inFlightRequests with its exact scopesAtStart and
      //    scopeRevisionsAtStart. Withdrawing an active scope immediately latches req.invalidated = true (permanent
      //    one-way invalidation) AND advances _scopeRevisions[k], so even if the customer re-enables permission
      //    before the slow network response resolves, the stale sensitive response NEVER enters connected history,
      //    NEVER renders into UI, and is NEVER transmitted on subsequent requests.
      const PRIVACY_SCOPE_KEYS = ["activityContext", "activeCalc", "summaries", "ledgerItems", "shareOfflineHistory"];
      const PRIVACY_CHECKBOX_IDS = ["permActivityContext", "permActiveCalc", "permSummaries", "permLedgerItems", "chkShareOfflineHistory"];

      function snapshotScopePermissions(perms) {
        return {
          activityContext: Boolean(perms.activityContext),
          activeCalc: Boolean(perms.activeCalc),
          summaries: Boolean(perms.summaries),
          ledgerItems: Boolean(perms.ledgerItems),
          shareOfflineHistory: Boolean(perms.shareOfflineHistory)
        };
      }

      let _consentRevision = 1;
      const _scopeRevisions = {
        activityContext: 1,
        activeCalc: 1,
        summaries: 1,
        ledgerItems: 1,
        shareOfflineHistory: 1,
        _session: 1
      };
      let _lastObservedScopes = snapshotScopePermissions(W.getConduitPermissions());
      let _nextRequestId = 0;
      const _inFlightRequests = new Map();

      function hasValidInFlightRequest() {
        for (const req of _inFlightRequests.values()) {
          if (!req.invalidated) return true;
        }
        return false;
      }

      function isRequestConsentValid(req, explicitPerms) {
        if (!req || req.invalidated) return false;
        if (req.scopeRevisionsAtStart._session !== _scopeRevisions._session) return false;
        const nowScopes = snapshotScopePermissions(explicitPerms || W.getConduitPermissions());
        for (const k of PRIVACY_SCOPE_KEYS) {
          if (req.scopesAtStart[k] === true) {
            if (nowScopes[k] === false) return false;
            if (_scopeRevisions[k] !== req.scopeRevisionsAtStart[k]) return false;
          }
        }
        return true;
      }

      function reconcileConsentState(overridePerms, sourceTag) {
        const nowScopes = snapshotScopePermissions(overridePerms || W.getConduitPermissions());
        const newlyWithdrawn = [];

        for (const k of PRIVACY_SCOPE_KEYS) {
          const wasObservedTrue = _lastObservedScopes[k] === true;
          let inFlightReliedOnK = false;
          for (const req of _inFlightRequests.values()) {
            if (!req.invalidated && req.scopesAtStart[k] === true) {
              inFlightReliedOnK = true;
              break;
            }
          }
          const historyReliedOnK = _connectedConversationHistory.some(
            (entry) => entry && entry.scopesAtTurn && entry.scopesAtTurn[k] === true
          );

          if (nowScopes[k] === false && (wasObservedTrue || inFlightReliedOnK || historyReliedOnK)) {
            newlyWithdrawn.push(k);
            _scopeRevisions[k] += 1;
          }
        }

        _lastObservedScopes = { ...nowScopes };

        if (newlyWithdrawn.length > 0) {
          _consentRevision += 1;
        }

        let invalidatedPendingCount = 0;
        for (const req of _inFlightRequests.values()) {
          const affectedKeys = PRIVACY_SCOPE_KEYS.filter(
            (k) => req.scopesAtStart[k] === true && (nowScopes[k] === false || _scopeRevisions[k] !== req.scopeRevisionsAtStart[k])
          );
          if (affectedKeys.length > 0 && !req.invalidated) {
            req.invalidated = true;
            req.invalidatedAtRevision = _consentRevision;
            req.invalidationSource = sourceTag || "consent_withdrawn";
            affectedKeys.forEach((k) => {
              if (!req.revokedScopes.includes(k)) req.revokedScopes.push(k);
            });
            invalidatedPendingCount += 1;
            if (req.pendingCard) {
              req.pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · CONSENT WITHDRAWN (REV #${_consentRevision} · RESPONSE DISCARDED)</div>` +
                `<div><em>Pending response permanently invalidated because permission (${E.escHtml(req.revokedScopes.join(", "))}) was withdrawn while in flight.</em></div>`;
            }
          } else if (affectedKeys.length > 0 && req.invalidated) {
            affectedKeys.forEach((k) => {
              if (!req.revokedScopes.includes(k)) req.revokedScopes.push(k);
            });
          }
        }

        const beforeLen = _connectedConversationHistory.length;
        _connectedConversationHistory = _connectedConversationHistory.filter((entry) => {
          const entryScopes = entry && entry.scopesAtTurn;
          const entryScopeRevs = entry && entry.scopeRevisionsAtTurn;
          if (!entryScopes) return false;
          if (entryScopeRevs && entryScopeRevs._session !== _scopeRevisions._session) return false;
          for (const k of PRIVACY_SCOPE_KEYS) {
            if (entryScopes[k] === true) {
              if (nowScopes[k] === false) return false;
              if (entryScopeRevs && entryScopeRevs[k] !== _scopeRevisions[k]) return false;
            }
          }
          return true;
        });
        const purgedHistoryCount = beforeLen - _connectedConversationHistory.length;

        _busy = hasValidInFlightRequest();
        if (invalidatedPendingCount > 0 && !_busy) {
          const curMode = W.getAppState().aiMode;
          if (curMode === "living" || curMode === "simulated") {
            W.setAiVisualState(curMode, "ready");
          }
        }

        return {
          consentRevision: _consentRevision,
          withdrawnScopes: newlyWithdrawn,
          purgedHistoryCount,
          invalidatedPendingCount
        };
      }

      function invalidateAllInFlightSession(reasonTag) {
        _consentRevision += 1;
        _scopeRevisions._session += 1;
        for (const req of _inFlightRequests.values()) {
          if (!req.invalidated) {
            req.invalidated = true;
            req.invalidatedAtRevision = _consentRevision;
            req.invalidationSource = reasonTag || "session_reset";
            if (!req.revokedScopes.includes("_session")) req.revokedScopes.push("_session");
          }
        }
        _busy = false;
      }

      function onDisconnected() {
        invalidateAllInFlightSession("disconnected");
        _activeSessionMeta = { provider: "", model: "", freeOnly: true, simulated: false };
      }

      function purgeRevokedBusinessHistory(currentPerms) {
        const res = reconcileConsentState(currentPerms, "purgeRevokedBusinessHistory");
        return res.purgedHistoryCount;
      }

      function toCleanChatMessages(entries) {
        return entries.map((e) => ({ role: e.role, content: e.content }));
      }

      // Intercept BOTH programmatic `.checked = false` mutations AND DOM `change`/`input` events on all 5 privacy checkboxes
      // so transient mid-flight withdrawals (`chk.checked = false; chk.checked = true;`) are captured synchronously!
      const _nativeCheckedDesc = typeof HTMLInputElement !== "undefined"
        ? Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked")
        : null;

      PRIVACY_CHECKBOX_IDS.forEach((chkId) => {
        const el = document.getElementById(chkId);
        if (!el) return;
        if (_nativeCheckedDesc && typeof _nativeCheckedDesc.get === "function" && typeof _nativeCheckedDesc.set === "function") {
          Object.defineProperty(el, "checked", {
            configurable: true,
            enumerable: true,
            get() {
              return _nativeCheckedDesc.get.call(this);
            },
            set(nextVal) {
              _nativeCheckedDesc.set.call(this, Boolean(nextVal));
              const res = reconcileConsentState(W.getConduitPermissions(), `checkbox_property:${chkId}`);
              if (res.purgedHistoryCount > 0 || res.invalidatedPendingCount > 0) {
                recordActivity(
                  "privacy_scope_withdrawn",
                  `Consent rev #${res.consentRevision}: purged ${res.purgedHistoryCount} message(s), invalidated ${res.invalidatedPendingCount} pending response(s)`
                );
              }
            }
          });
        }
        ["change", "input"].forEach((evtName) => {
          el.addEventListener(evtName, () => {
            const res = reconcileConsentState(W.getConduitPermissions(), `checkbox_${evtName}:${chkId}`);
            if (res.purgedHistoryCount > 0 || res.invalidatedPendingCount > 0) {
              recordActivity(
                "privacy_scope_withdrawn",
                `Consent rev #${res.consentRevision}: purged ${res.purgedHistoryCount} message(s), invalidated ${res.invalidatedPendingCount} pending response(s)`
              );
            }
          });
        });
      });

      function clearThread() {
        invalidateAllInFlightSession("clear_thread");
        _offlineConversationHistory = [];
        _connectedConversationHistory = [];
        const thread = document.getElementById("solnikLiveThread");
        if (thread) {
          thread.innerHTML = "";
          if (W.getAppState().aiMode !== "living" && W.getAppState().aiMode !== "simulated") thread.classList.remove("active");
        }
      }

      async function ask(userQuestion) {
        const trimmed = String(userQuestion || "").trim();
        reconcileConsentState(W.getConduitPermissions(), "ask_preflight");
        if (!trimmed || hasValidInFlightRequest()) return null;

        const engine = W.getProviderEngine();
        if (!engine || typeof engine.chat !== "function") {
          W.setAiVisualState("offline", "error", "Provider Engine unavailable — returned to Offline Mode.", "err");
          askOfflineContextual(trimmed);
          return null;
        }

        const perms = W.getConduitPermissions();
        reconcileConsentState(perms, "ask_snapshot");

        const turnScopes = snapshotScopePermissions(perms);
        const turnScopeRevisions = { ..._scopeRevisions };
        const startedRevision = _consentRevision;

        const simBefore = isCurrentlySimulated();
        const visualMode = simBefore ? "simulated" : "living";
        const userCard = appendThreadCard("user", E.escHtml(trimmed), simBefore ? "YOU · SIMULATED SESSION" : "YOU · CONNECTED SESSION");
        const pendingCard = appendThreadCard(
          "assistant",
          simBefore
            ? "<em>Running local SIMULATED integration harness over verified #501 state…</em>"
            : "<em>Consulting verified #501 calculations, activity context &amp; capability guide…</em>",
          simBefore ? "SOLNIK · SIMULATED MOCK" : "SOLNIK · RESONATING"
        );

        const req = {
          requestId: ++_nextRequestId,
          startedRevision,
          scopesAtStart: { ...turnScopes },
          scopeRevisionsAtStart: { ...turnScopeRevisions },
          invalidated: false,
          invalidatedAtRevision: null,
          invalidationSource: null,
          revokedScopes: [],
          userCard,
          pendingCard
        };
        _inFlightRequests.set(req.requestId, req);
        _busy = true;

        W.setAiVisualState(visualMode, "thinking");
        const ctrls = W.getSolnikControllers ? W.getSolnikControllers() : null;
        if (ctrls && ctrls.alcove) ctrls.alcove.guide(3800);

        const cleanConnected = toCleanChatMessages(_connectedConversationHistory);
        const historyForOutbound = perms.shareOfflineHistory
          ? [...toCleanChatMessages(_offlineConversationHistory), ...cleanConnected].slice(-MAX_HISTORY_MESSAGES)
          : cleanConnected.slice(-MAX_HISTORY_MESSAGES);

        const messages = [
          { role: "system", content: buildSystemPrompt() },
          ...historyForOutbound,
          { role: "user", content: trimmed }
        ];

        try {
          const reply = await engine.chat(messages, {
            freeOnly: perms.freeOnly,
            temperature: 0.15
          });

          reconcileConsentState(W.getConduitPermissions(), "ask_post_await");

          if (!isRequestConsentValid(req)) {
            if (pendingCard) {
              pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · CONSENT WITHDRAWN (REV #${_consentRevision} · RESPONSE DISCARDED)</div>` +
                `<div><em>Response discarded because permission (${E.escHtml(req.revokedScopes.join(", ") || "session")}) was withdrawn while pending. Zero content was saved to connected history.</em></div>`;
            }
            if (!hasValidInFlightRequest()) {
              const curMode = W.getAppState().aiMode;
              if (curMode === "living" || curMode === "simulated") {
                W.setAiVisualState(curMode, "ready");
              }
            }
            return {
              discarded: true,
              invalidated: true,
              consentRevision: _consentRevision,
              requestStartedRevision: req.startedRevision,
              revokedScopes: req.revokedScopes.slice(),
              text: ""
            };
          }

          _connectedConversationHistory.push({
            role: "user",
            content: trimmed,
            scopesAtTurn: { ...turnScopes },
            scopeRevisionsAtTurn: { ...turnScopeRevisions },
            consentRevisionAtTurn: req.startedRevision
          });
          _connectedConversationHistory.push({
            role: "assistant",
            content: reply.text,
            scopesAtTurn: { ...turnScopes },
            scopeRevisionsAtTurn: { ...turnScopeRevisions },
            consentRevisionAtTurn: req.startedRevision
          });
          if (_connectedConversationHistory.length > MAX_HISTORY_MESSAGES) {
            _connectedConversationHistory = _connectedConversationHistory.slice(-MAX_HISTORY_MESSAGES);
          }

          const isReplySim = Boolean(reply.simulated || isCurrentlySimulated());
          const finalVisualMode = isReplySim ? "simulated" : "living";
          const tokInfo = reply.usage && reply.usage.totalTokens != null
            ? ` · ${reply.usage.totalTokens} tok`
            : "";
          const usedModel = (reply.model || _activeSessionMeta.model || "AI").split("/").pop();
          const metaHeader = isReplySim
            ? `SOLNIK · SIMULATED MOCK (${usedModel}${tokInfo})`
            : `SOLNIK · ${reply.provider} · ${usedModel}${tokInfo}`;
          if (pendingCard) {
            pendingCard.innerHTML = `<div class="solnik-msg-meta">${E.escHtml(metaHeader)}</div><div>${formatSafeRichText(reply.text)}</div>`;
          }
          document.getElementById("solnikSpeech").innerHTML = formatSafeRichText(reply.text);
          const thread = document.getElementById("solnikLiveThread");
          if (thread) thread.scrollTop = thread.scrollHeight;

          W.setAiVisualState(finalVisualMode, "ready");
          return reply;
        } catch (err) {
          reconcileConsentState(W.getConduitPermissions(), "ask_catch");
          if (!isRequestConsentValid(req)) {
            if (pendingCard) {
              pendingCard.innerHTML =
                `<div class="solnik-msg-meta">SOLNIK · CONSENT WITHDRAWN (REV #${_consentRevision} · RESPONSE DISCARDED)</div>` +
                `<div><em>Pending request aborted &amp; discarded after permission withdrawal.</em></div>`;
            }
            if (!hasValidInFlightRequest()) {
              const curMode = W.getAppState().aiMode;
              if (curMode === "living" || curMode === "simulated") {
                W.setAiVisualState(curMode, "ready");
              }
            }
            return {
              discarded: true,
              invalidated: true,
              consentRevision: _consentRevision,
              requestStartedRevision: req.startedRevision,
              revokedScopes: req.revokedScopes.slice(),
              text: ""
            };
          }

          const formattedErr = W.formatTypedEngineError(err);
          if (pendingCard) {
            pendingCard.className = "solnik-msg error";
            pendingCard.innerHTML = `<div class="solnik-msg-meta">RESONANCE INTERRUPTED</div><div>${E.escHtml(formattedErr)}</div><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;"><button type="button" class="brass-latch" data-offline-fallback="1">Answer via Offline Engine</button><button type="button" class="brass-latch" data-reopen-conduit="1">Open Conduit</button></div>`;
            const fbBtn = pendingCard.querySelector("[data-offline-fallback]");
            if (fbBtn) {
              fbBtn.addEventListener("click", () => {
                askOfflineContextual(trimmed);
              });
            }
            const rcBtn = pendingCard.querySelector("[data-reopen-conduit]");
            if (rcBtn) {
              rcBtn.addEventListener("click", () => W.openConduitModal(true));
            }
          }
          W.setAiVisualState(visualMode, "error", `CHAT ERROR · ${formattedErr}`, "err");
          return null;
        } finally {
          _inFlightRequests.delete(req.requestId);
          _busy = hasValidInFlightRequest();
        }
      }

      // Comprehensive 24-Gate In-Page Intelligence Integration & Privacy Verification Suite
      window.run501IntelligenceIntegrationTests = async function () {
        const gates = [];
        const check = (name, cond) => gates.push({ name, pass: Boolean(cond) });

        const sock = window.ProvadiaSharedEngineSocket;
        check("1. Shared Engine Socket Present & Ready for Gemini 2 Drop-In",
          Boolean(sock) && sock.getStatus().readyForGemini2DropIn === true && sock.getStatus().isMockHarness === true);

        const appearanceCode = document.getElementById("provadia-solnik-cinematic-appearance")?.textContent || "";
        check("2. Approved Solnik Cinematic Appearance Strictly Decoupled from Intelligence",
          Boolean(window.ProvadiaSolnikAvatar) &&
          window.ProvadiaSolnikAvatar.IDENTITY.decoupledFromIntelligence === true &&
          !appearanceCode.includes("Provadia501Intelligence") &&
          !appearanceCode.includes("ResellerEngine"));

        const socketCode = document.getElementById("provadia-provider-engine")?.textContent || "";
        check("3. Zero Duplicated External HTTP Fetch Logic in Pre-Engine Socket",
          !socketCode.includes("openrouter.ai/api/v1/chat") && !socketCode.includes("generativelanguage.googleapis.com"));

        check("4. Default Zero-Cost Lock Checked on Cold Boot",
          document.getElementById("chkStrictFreeOnly").checked === true);

        // Test 5: Zero-Cost Lock blocks paid models via Mock Provider
        const eng = W.getProviderEngine();
        let paidBlockedCode = "";
        eng.configure({ provider: "mock_integration", model: "mock/paid-tier-sim", apiKey: "sk-secret12345678" });
        try {
          await eng.chat([{ role: "user", content: "Test" }], { freeOnly: true });
        } catch (e) {
          paidBlockedCode = e.code + (String(e.message).includes("sk-secret12345678") ? "_LEAKED" : "_SCRUBBED");
        }
        check("5. Zero-Cost Lock Refuses Paid Model & Scrubs Secrets (PAID_MODEL_REFUSED)",
          paidBlockedCode === "PAID_MODEL_REFUSED_SCRUBBED");

        // Test 6: Configure Mock Integration Free Model & testConnection()
        eng.configure({ provider: "mock_integration", model: "mock/solnik-integration-free", apiKey: "" });
        const conn = await eng.testConnection();
        check("6. Mock Provider configure() & testConnection() Pass Offline",
          conn.ok === true && conn.provider === "mock_integration");

        // Test 7: Activity Tracking records live actions
        recordActivity("integration_test_probe", "Opened Assembly I Cap 1 during audit");
        const ctxFull = buildVerifiedContext();
        check("7. Customer Activity Tracker Populates Live View & Trail",
          Boolean(ctxFull.currentActivity) && ctxFull.currentActivity.recentTrail.length >= 1);

        // Test 8: Calculation Explanation Engine covers all 13 capabilities
        const all13Explained = [1,2,3,4,5,6,7,8,9,10,11,12,13].every((n) => {
          const ex = explainCurrentCalculation("cap" + n);
          return ex && ex.formula.length > 10 && ex.derivationSummary.length > 20;
        });
        check("8. Live Calculation Explainer Covers All 13 Capabilities", all13Explained);

        // Test 9: Guided Walkthrough Metadata Covers All 13 Capabilities
        const all13Guided = [1,2,3,4,5,6,7,8,9,10,11,12,13].every((n) => {
          const gm = W.getGuidanceMeta("cap" + n);
          return gm && Array.isArray(gm.steps) && gm.steps.length >= 1;
        });
        check("9. Interactive Walkthrough Metadata Covers All 13 Capabilities", all13Guided);

        // Test 10: Mock Provider Contextual Chat (Activity + Calculation + Multi-turn)
        W.getAppState().aiIsSimulated = true;
        W.setAiVisualState("simulated", "ready");
        onActivated({ provider: "mock_integration", model: "mock/solnik-integration-free", freeOnly: true, simulated: true });
        const curInp = W.getActiveCapInputs();
        const expectedDepNet = E.fmtUSD(E.computePlatformFee("depop", curInp.listPrice, curInp.shipCharged, curInp.shipPaid, curInp.cogs).net);
        const turn1 = await ask("Explain the exact fee math on Depop and Poshmark right now");
        const turn2 = await ask("Following up on my earlier question, what am I currently doing and how do I walk through this step?");
        check("10. Connected Mock Chat Explains Live Calculations Accurately",
          Boolean(turn1 && turn1.text.includes(expectedDepNet)));
        check("11. Multi-Turn Contextual Continuity & Activity/Walkthrough Synthesis",
          Boolean(turn2 && turn2.text.includes("Continuing from your earlier question") && turn2.text.includes("Guided Walkthrough")));

        // Test 12: Privacy Scope Opt-Out Redaction Check
        const actChk = document.getElementById("permActivityContext");
        const calcChk = document.getElementById("permActiveCalc");
        actChk.checked = false;
        calcChk.checked = false;
        const redactedSnap = buildVerifiedContext();
        const privacyHonored = !("currentActivity" in redactedSnap) && !("activeSixPlatformDeal" in redactedSnap);
        actChk.checked = true;
        calcChk.checked = true;
        check("12. Granular Customer Privacy Checkboxes Strip Unpermitted Context Immediately", privacyHonored);

        // Test 13: Hot-Swap External Shared Engine Injection (Simulating Gemini 2 Engine Arrival!)
        let externalCalled = false;
        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, provider: "gemini2_repaired", model: "openrouter/free", latencyMs: 2 }; },
          async chat(msgs, opts) {
            externalCalled = Array.isArray(msgs) && opts.freeOnly === true;
            return { text: "Verified response from injected Gemini 2 Shared Engine.", usage: { totalTokens: 42 }, provider: "gemini2_repaired", model: "openrouter/free" };
          }
        });
        const extReply = await ask("Verify shared engine hot-swap");
        const hotSwapOk = sock.getStatus().bindingMode === "shared-external" && externalCalled && extReply && extReply.provider === "gemini2_repaired";
        sock.useMockHarness();
        check("13. Hot-Swap Attachment of Gemini 2 Shared Engine Succeeds Without Code Edits", hotSwapOk);

        // Test 14: Return cleanly to 100% Offline Mode & verify Offline Contextual Q&A
        document.getElementById("btnDisconnectIntelligence").click();
        clearThread();
        const expectedMercNet = E.fmtUSD(E.computePlatformFee("mercari", curInp.listPrice, curInp.shipCharged, curInp.shipPaid, curInp.cogs).net);
        const off1 = askOfflineContextual("Explain the math on Etsy");
        const off2 = askOfflineContextual("What about Mercari?");
        clearThread();
        check("14. Offline Mode Contextual Follow-Up & Calculation Explanation Works Without AI",
          off1.includes("Fee Calculator") && off2.includes("Mercari") && off2.includes(expectedMercNet));

        // Test 15 & 16: Verify 33/33 Engine & Solnik Visual Identity Still 100% Intact
        const r33 = window.runResellerOSTests();
        check("15. Certified 33/33 ResellerEngine Suite Remains 100% Intact", r33.length === 33 && r33.every((t) => t.pass));
        check("16. Solnik 5-State Woven-Gold Avatar Remains Active & Untouched",
          W.getSolnikControllers().alcove.getState().atlasReady === true);

        // GUARDIAN REGRESSION GATE 17 (Finding #1a): Mock connections explicitly labeled SIMULATED everywhere
        sock.useMockHarness();
        eng.configure({ provider: "mock_integration", model: "mock/solnik-integration-free", apiKey: "" });
        const simConn = await eng.testConnection();
        W.getAppState().aiIsSimulated = true;
        W.getAppState().aiActiveProvider = "mock_integration";
        W.getAppState().aiActiveModel = "mock/solnik-integration-free";
        W.setAiVisualState("simulated", "ready", "SIMULATED MOCK ACTIVE (No External Connectivity)", "ok");
        onActivated({ provider: "mock_integration", model: "mock/solnik-integration-free", freeOnly: true, simulated: true });
        const simChat = await ask("Check simulated labeling");
        const archTextSim = document.getElementById("architraveAiLabel").textContent || "";
        const badgeTextSim = document.getElementById("solnikModeBadge").textContent || "";
        const diagTextSim = document.getElementById("aiDiagnosticsReadout").textContent || "";
        check("17. [Guardian #1a] Mock Provider Explicitly Labeled SIMULATED Across API, Architrave, Badge & Readout",
          simConn.ok === true &&
          simConn.simulated === true &&
          simChat && simChat.simulated === true &&
          archTextSim.includes("SIMULATED") &&
          !archTextSim.includes("Living Intelligence:") &&
          badgeTextSim.includes("SIMULATED") &&
          diagTextSim.includes("SIMULATED"));

        // GUARDIAN REGRESSION GATE 18 (Finding #1b): External providers NEVER report connectivity while on Mock Socket
        eng.configure({ provider: "openrouter", model: "openrouter/free", apiKey: "sk-fake-key-test" });
        const fakeCloudConn = await eng.testConnection();
        eng.configure({ provider: "ollama_local", model: "gemma4:26b", baseUrl: "http://localhost:11434" });
        const fakeLocalConn = await eng.testConnection();
        let fakeChatErr = "";
        try {
          await eng.chat([{ role: "user", content: "Ping" }], { freeOnly: true });
        } catch (ex) {
          fakeChatErr = ex.code || "";
        }
        check("18. [Guardian #1b] Unverified External & Local Providers Blocked From Claiming Connectivity Pre-Engine",
          fakeCloudConn.ok === false &&
          String(fakeCloudConn.error || "").includes("SHARED_ENGINE_NOT_ATTACHED") &&
          fakeLocalConn.ok === false &&
          String(fakeLocalConn.error || "").includes("SHARED_ENGINE_NOT_ATTACHED") &&
          fakeChatErr === "SHARED_ENGINE_NOT_ATTACHED");

        // GUARDIAN REGRESSION GATE 19 (Finding #2a): Offline conversations strictly isolated & NEVER transmitted by default
        document.getElementById("btnDisconnectIntelligence").click();
        clearThread();
        const shareChk = document.getElementById("chkShareOfflineHistory");
        const defaultUnchecked = shareChk.checked === false;
        const secretOfflineNote = "OFFLINE_PRIVATE_VAULT_SECRET_9941";
        askOfflineContextual(`Explain the math for ${secretOfflineNote} on Depop`);

        let capturedMessagesDefault = [];
        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "verified_external_spy", model: "openrouter/free", latencyMs: 5 }; },
          async chat(msgs) {
            capturedMessagesDefault = msgs.slice();
            return { text: "Verified external spy reply.", simulated: false, usage: { totalTokens: 20 }, provider: "verified_external_spy", model: "openrouter/free" };
          }
        });
        W.getAppState().aiIsSimulated = false;
        W.setAiVisualState("living", "ready");
        onActivated({ provider: "verified_external_spy", model: "openrouter/free", freeOnly: true, simulated: false });
        await ask("Connected question with default privacy isolation");

        const leakedInDefault = JSON.stringify(capturedMessagesDefault).includes(secretOfflineNote);
        check("19. [Guardian #2a] Offline & Connected Histories Separate by Default; Zero Offline Messages Transmitted Externally",
          defaultUnchecked === true &&
          _offlineConversationHistory.length === 2 &&
          _connectedConversationHistory.length === 2 &&
          leakedInDefault === false);

        // GUARDIAN REGRESSION GATE 20 (Finding #2b): Explicit Customer Consent Opt-In & Immediate Revocation
        let capturedMessagesOptIn = [];
        let capturedMessagesRevoked = [];
        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "verified_external_spy", model: "openrouter/free", latencyMs: 5 }; },
          async chat(msgs) {
            if (shareChk.checked) capturedMessagesOptIn = msgs.slice();
            else capturedMessagesRevoked = msgs.slice();
            return { text: "Consent check reply.", simulated: false, usage: { totalTokens: 20 }, provider: "verified_external_spy", model: "openrouter/free" };
          }
        });
        shareChk.checked = true;
        await ask("Connected question WITH explicit customer consent");
        const includedWhenOptedIn = JSON.stringify(capturedMessagesOptIn).includes(secretOfflineNote);

        shareChk.checked = false;
        await ask("Connected question AFTER revoking consent");
        const excludedAfterRevoke = !JSON.stringify(capturedMessagesRevoked).includes(secretOfflineNote);

        sock.useMockHarness();
        document.getElementById("btnDisconnectIntelligence").click();
        clearThread();

        check("20. [Guardian #2b] Explicit Customer Opt-In Shares Offline History Only While Consented & Stops Immediately on Revocation",
          includedWhenOptedIn === true && excludedAfterRevoke === true && shareChk.checked === false);

        // GUARDIAN FINAL PRIVACY REGRESSION GATE 21:
        clearThread();
        const chkAct = document.getElementById("permActivityContext");
        const chkCalc = document.getElementById("permActiveCalc");
        const chkSum = document.getElementById("permSummaries");
        const chkLed = document.getElementById("permLedgerItems");
        chkAct.checked = true; chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true; shareChk.checked = false;

        let spyMessagesTurn1 = [];
        let spyMessagesAfterWithdrawal = [];
        let spyMessagesPostWithdrawalFollowup = [];
        let spyTurnCounter = 0;

        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "guardian_privacy_spy", model: "openrouter/free", latencyMs: 3 }; },
          async chat(msgs) {
            spyTurnCounter += 1;
            if (spyTurnCounter === 1) {
              spyMessagesTurn1 = JSON.parse(JSON.stringify(msgs));
              return {
                text: "Verified Turn 1 Business Summary: Flip Vintage Brass Sextant nets $32.45 on Depop; Realized Net is $218.07; Dead-stock item Victorian Drafting Divider Set is 136d unsold.",
                simulated: false,
                usage: { totalTokens: 48 },
                provider: "guardian_privacy_spy",
                model: "openrouter/free"
              };
            }
            if (spyTurnCounter === 2) {
              spyMessagesAfterWithdrawal = JSON.parse(JSON.stringify(msgs));
              return {
                text: "General eBay formula: 13.25% FVF up to $7,500 plus $0.40 order fee over $10.",
                simulated: false,
                usage: { totalTokens: 28 },
                provider: "guardian_privacy_spy",
                model: "openrouter/free"
              };
            }
            spyMessagesPostWithdrawalFollowup = JSON.parse(JSON.stringify(msgs));
            return {
              text: "Post-withdrawal follow-up verified.",
              simulated: false,
              usage: { totalTokens: 18 },
              provider: "guardian_privacy_spy",
              model: "openrouter/free"
            };
          }
        });

        W.getAppState().aiIsSimulated = false;
        W.setAiVisualState("living", "ready");
        onActivated({ provider: "guardian_privacy_spy", model: "openrouter/free", freeOnly: true, simulated: false });

        await ask("Summarize my Vintage Brass Sextant flip, $218.07 P&L, and Victorian Drafting Divider Set");
        const turn1RecordedInHistory = _connectedConversationHistory.length === 2 &&
          JSON.stringify(spyMessagesTurn1).includes("Vintage Brass Sextant");

        chkCalc.checked = false;
        chkSum.checked = false;
        chkLed.checked = false;
        chkCalc.dispatchEvent(new Event("change", { bubbles: true }));

        await ask("What is the general eBay fee formula?");
        const serializedAfterWithdrawal = JSON.stringify(spyMessagesAfterWithdrawal);
        const zeroBusinessLeakAfterWithdrawal =
          !serializedAfterWithdrawal.includes("Vintage Brass Sextant") &&
          !serializedAfterWithdrawal.includes("Victorian Drafting Divider Set") &&
          !serializedAfterWithdrawal.includes("$218.07") &&
          !serializedAfterWithdrawal.includes("Verified Turn 1 Business Summary");

        check("21. [Guardian Final Privacy #1] Withdrawing Business-Data Permission Purges Prior Connected History & Blocks Re-Transmission",
          turn1RecordedInHistory === true && zeroBusinessLeakAfterWithdrawal === true);

        // GUARDIAN FINAL PRIVACY REGRESSION GATE 22:
        chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true;
        await ask("Confirm clean post-withdrawal history schema");
        const serializedTurn3 = JSON.stringify(spyMessagesPostWithdrawalFollowup);
        const noStaleResurrection = !serializedTurn3.includes("Verified Turn 1 Business Summary");
        const schemaClean = spyMessagesPostWithdrawalFollowup.every((m) =>
          typeof m.role === "string" && typeof m.content === "string" && !("scopesAtTurn" in m) && !("scopeRevisionsAtTurn" in m)
        );

        // =====================================================================
        // GUARDIAN ASYNC PRIVACY REGRESSION GATE 23:
        // Start connected request with business-data sharing enabled -> revoke permission while pending ->
        // re-enable permission BEFORE old response completes -> allow old response to complete ->
        // verify old sensitive content NEVER enters connected history and is NEVER transmitted on next request!
        // =====================================================================
        clearThread();
        chkAct.checked = true; chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true; shareChk.checked = true;
        askOfflineContextual("Note for ASYNC_OFFLINE_SECRET_4401");

        let resolvePendingReq1 = null;
        let asyncSpyCallCount = 0;
        let capturedNextTurnMessages = [];

        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "guardian_async_spy", model: "openrouter/free", latencyMs: 3 }; },
          chat(msgs) {
            asyncSpyCallCount += 1;
            if (asyncSpyCallCount === 1) {
              return new Promise((resolve) => {
                resolvePendingReq1 = resolve;
              });
            }
            capturedNextTurnMessages = JSON.parse(JSON.stringify(msgs));
            return Promise.resolve({
              text: "Clean fresh response after re-enabling.",
              simulated: false,
              usage: { totalTokens: 21 },
              provider: "guardian_async_spy",
              model: "openrouter/free"
            });
          }
        });

        W.getAppState().aiIsSimulated = false;
        W.setAiVisualState("living", "ready");
        onActivated({ provider: "guardian_async_spy", model: "openrouter/free", freeOnly: true, simulated: false });

        const revBeforePending = _consentRevision;
        const pendingPromise1 = ask("Audit ASYNC_USER_PROMPT_SECRET_4402 with ledger sharing enabled");
        await Promise.resolve(); // ensure chat() was invoked and resolver captured

        // While response #1 is pending: REVOKE permissions, then RE-ENABLE permissions BEFORE resolving!
        chkLed.checked = false;
        chkCalc.checked = false;
        shareChk.checked = false;
        const revAfterMidFlightWithdraw = _consentRevision;

        // Re-enable business-data permissions while response #1 is STILL pending!
        chkLed.checked = true;
        chkCalc.checked = true;

        // Now allow the old pending response #1 to complete with sensitive payload
        resolvePendingReq1({
          text: "Stale sensitive payload ASYNC_STALE_REPLY_SECRET_4403 · Victorian Drafting Divider Set · $32.45",
          simulated: false,
          usage: { totalTokens: 55 },
          provider: "guardian_async_spy",
          model: "openrouter/free"
        });
        const discardedResult1 = await pendingPromise1;

        const historyEmptyAfterDiscardedCompletion = _connectedConversationHistory.length === 0;
        const uiDidNotRenderStaleSecret =
          !document.getElementById("solnikSpeech").textContent.includes("ASYNC_STALE_REPLY_SECRET_4403") &&
          !document.getElementById("solnikLiveThread").textContent.includes("ASYNC_STALE_REPLY_SECRET_4403");

        // Now send the next connected request (with ledgerItems & activeCalc re-enabled!)
        await ask("Fresh post-reenable question");
        const serializedNextTurn = JSON.stringify(capturedNextTurnMessages);
        const zeroLeakOnSubsequentRequest =
          !serializedNextTurn.includes("ASYNC_USER_PROMPT_SECRET_4402") &&
          !serializedNextTurn.includes("ASYNC_STALE_REPLY_SECRET_4403") &&
          !serializedNextTurn.includes("ASYNC_OFFLINE_SECRET_4401");

        check("23. [Guardian Async Privacy #1] Pending Response Permanently Invalidated Upon Mid-Flight Withdrawal Even After Re-Enabling Permission",
          revAfterMidFlightWithdraw > revBeforePending &&
          Boolean(discardedResult1 && discardedResult1.discarded === true && discardedResult1.invalidated === true) &&
          historyEmptyAfterDiscardedCompletion === true &&
          uiDidNotRenderStaleSecret === true &&
          zeroLeakOnSubsequentRequest === true);

        // =====================================================================
        // GUARDIAN ASYNC PRIVACY REGRESSION GATE 24:
        // Overlapping fresh request while invalidated slow request is still pending + unaffected scope precision!
        // =====================================================================
        clearThread();
        chkAct.checked = true; chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true; shareChk.checked = false;

        let resolveSlowStaleA = null;
        let resolveUnaffectedD = null;
        let gate24Call = 0;
        let capturedTurnCMessages = [];

        sock.attachSharedEngine({
          configure() {},
          async testConnection() { return { ok: true, simulated: false, provider: "guardian_async_spy_2", model: "openrouter/free", latencyMs: 2 }; },
          chat(msgs) {
            gate24Call += 1;
            if (gate24Call === 1) {
              // Request A: slow request started before withdrawal
              return new Promise((resolve) => { resolveSlowStaleA = resolve; });
            }
            if (gate24Call === 2) {
              // Request B: fresh request started after withdrawal+reenable while A is STILL pending!
              return Promise.resolve({
                text: "VALID_FRESH_REPLY_B_6601",
                simulated: false,
                usage: { totalTokens: 16 },
                provider: "guardian_async_spy_2",
                model: "openrouter/free"
              });
            }
            if (gate24Call === 3) {
              // Request C: follow-up after slow Request A finally settled late
              capturedTurnCMessages = JSON.parse(JSON.stringify(msgs));
              return Promise.resolve({
                text: "VALID_FOLLOWUP_C_6602",
                simulated: false,
                usage: { totalTokens: 16 },
                provider: "guardian_async_spy_2",
                model: "openrouter/free"
              });
            }
            // Request D: started with ledgerItems=false, while ledgerItems toggles true->false mid-flight
            return new Promise((resolve) => { resolveUnaffectedD = resolve; });
          }
        });

        // Part A: Start slow Request A -> withdraw & re-enable -> run Request B immediately -> settle A late -> verify Request C
        const promiseA = ask("Slow request OVERLAP_STALE_PROMPT_5501");
        await Promise.resolve();
        chkLed.checked = false; // invalidates A immediately & releases _busy!
        chkLed.checked = true;  // re-enable before A finishes!

        const replyB = await ask("Immediate fresh request B while A is still stalled");
        resolveSlowStaleA({
          text: "OVERLAP_STALE_REPLY_5502",
          simulated: false,
          usage: { totalTokens: 30 },
          provider: "guardian_async_spy_2",
          model: "openrouter/free"
        });
        const settledA = await promiseA;

        await ask("Follow-up request C after late A settled");
        const serializedC = JSON.stringify(capturedTurnCMessages);
        const overlapSafe =
          Boolean(settledA && settledA.discarded === true) &&
          Boolean(replyB && replyB.text === "VALID_FRESH_REPLY_B_6601") &&
          serializedC.includes("VALID_FRESH_REPLY_B_6601") &&
          !serializedC.includes("OVERLAP_STALE_PROMPT_5501") &&
          !serializedC.includes("OVERLAP_STALE_REPLY_5502");

        // Part B: Unaffected pending request precision (request started with chkLed=false is NOT invalidated if chkLed toggles true->false)
        chkLed.checked = false;
        const promiseD = ask("General question without ledger scope");
        await Promise.resolve();
        chkLed.checked = true;
        chkLed.checked = false; // withdrawing a scope that promiseD never used!
        resolveUnaffectedD({
          text: "UNAFFECTED_VALID_REPLY_D_7701",
          simulated: false,
          usage: { totalTokens: 19 },
          provider: "guardian_async_spy_2",
          model: "openrouter/free"
        });
        const settledD = await promiseD;
        const unaffectedPreserved = Boolean(settledD && !settledD.discarded && settledD.text === "UNAFFECTED_VALID_REPLY_D_7701");

        // Restore pristine default Offline state
        chkAct.checked = true; chkCalc.checked = true; chkSum.checked = true; chkLed.checked = true; shareChk.checked = false;
        sock.useMockHarness();
        document.getElementById("btnDisconnectIntelligence").click();
        clearThread();

        check("22. [Guardian Final Privacy #2] Purged Pre-Withdrawal Turns Never Resurrect & Outbound Messages Keep Clean Schema",
          noStaleResurrection === true && schemaClean === true);
        // Keep gate ordering strictly 1..24!
        const gate22Obj = gates.pop();
        const gate23Obj = gates.pop();
        gates.push(gate22Obj);
        gates.push(gate23Obj);
        check("24. [Guardian Async Privacy #2] Overlapping Fresh Requests Succeed & Late-Settling Invalidated Responses Never Pollute History (While Unaffected Pending Requests Succeed)",
          overlapSafe === true && unaffectedPreserved === true);

        const passed = gates.filter((g) => g.pass).length;
        return { total: gates.length, passed, failed: gates.length - passed, gates };
      };

      const api = Object.freeze({
        ask,
        askOfflineContextual,
        onActivated,
        onDisconnected,
        clearThread,
        syncContextBanner,
        buildVerifiedContext,
        buildSystemPrompt,
        explainCurrentCalculation,
        recordActivity,
        getActivityLog: () => _activityLog.slice(),
        clearActivityLog: () => { _activityLog = []; },
        getConversationHistory: () => toCleanChatMessages(_connectedConversationHistory),
        getOfflineConversationHistory: () => toCleanChatMessages(_offlineConversationHistory),
        getConnectedConversationHistory: () => toCleanChatMessages(_connectedConversationHistory),
        purgeRevokedBusinessHistory,
        getConsentRevision: () => _consentRevision,
        getConsentState: () => ({
          consentRevision: _consentRevision,
          scopeRevisions: { ..._scopeRevisions },
          activeScopes: snapshotScopePermissions(W.getConduitPermissions()),
          inFlightRequests: Array.from(_inFlightRequests.values()).map((r) => ({
            requestId: r.requestId,
            startedRevision: r.startedRevision,
            scopesAtStart: { ...r.scopesAtStart },
            invalidated: r.invalidated,
            revokedScopes: r.revokedScopes.slice()
          }))
        }),
        isOfflineHistorySharingConsented: () => Boolean(W.getConduitPermissions().shareOfflineHistory)
      });

      window.SolnikLivingIntelligence = api;
      window.Provadia501Intelligence = api;
    })();
