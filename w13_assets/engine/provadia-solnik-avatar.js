/*
 * PROVADIA Solnik Avatar & Two-Layer Living Mind (MCR-0150 / 501 Template Law)
 * Clean-room decoupled module for Eye of Eternity (#944 & #945)
 * Status: CANDIDATE | Purchasing: CLOSED | Offline Built-in Mind Default: ON
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    var exported = factory();
    root.ProvadiaSolnikAvatar = exported.ProvadiaSolnikAvatar;
    root.SolnikLivingIntelligence = exported.SolnikLivingIntelligence;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var LIFECYCLE_STATES = Object.freeze([
    "materialize",
    "welcome",
    "float",
    "guide",
    "dissolve"
  ]);

  var CONSENT_SCOPES_DEFAULT = Object.freeze({
    observatory_mode: true,
    selected_feature: true,
    timeline_epoch: true
  });

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  class ProvadiaSolnikAvatar {
    constructor(canvasOrNull) {
      this.canvas = canvasOrNull || null;
      this.ctx = this.canvas && this.canvas.getContext ? this.canvas.getContext("2d") : null;
      this.state = "materialize";
      this.stateTime = 0;
      this.totalTime = 0;
      this.heartPulse = 0.85;
      this.materializeAlpha = 0.25;
      this.ribbonPhase = 0;
      this.gazeX = 0;
      this.gazeY = 0;
    }

    setLifecycleState(nextState) {
      if (LIFECYCLE_STATES.indexOf(nextState) === -1) {
        throw new Error("ERR_UNKNOWN_SOLNIK_STATE:" + String(nextState));
      }
      if (this.state !== nextState) {
        this.state = nextState;
        this.stateTime = 0;
      }
      return this.state;
    }

    step(dt) {
      var safeDt = clamp(Number(dt) || 0, 0, 0.25);
      this.totalTime += safeDt;
      this.stateTime += safeDt;
      this.ribbonPhase = (this.ribbonPhase + safeDt * 2.4) % (Math.PI * 2);
      this.heartPulse = 0.78 + 0.22 * Math.sin(this.totalTime * 3.4);

      if (this.state === "materialize") {
        this.materializeAlpha = clamp(0.25 + this.stateTime * 0.85, 0.25, 1.0);
        if (this.stateTime >= 1.1) {
          this.state = "welcome";
          this.stateTime = 0;
        }
      } else if (this.state === "welcome") {
        this.materializeAlpha = 1.0;
        if (this.stateTime >= 2.2) {
          this.state = "float";
          this.stateTime = 0;
        }
      } else if (this.state === "dissolve") {
        this.materializeAlpha = clamp(1.0 - this.stateTime * 0.65, 0.18, 1.0);
      } else {
        this.materializeAlpha = 1.0;
      }
    }

    getRenderSnapshot() {
      var bobY = Math.sin(this.totalTime * 2.1) * 4.5;
      var armLift = this.state === "guide" ? 0.85 : this.state === "welcome" ? 0.55 : 0.18;
      return {
        identity: "MCR-0150",
        state: this.state,
        alpha: Number(this.materializeAlpha.toFixed(4)),
        heartPulse: Number(this.heartPulse.toFixed(4)),
        bobY: Number(bobY.toFixed(3)),
        armLift: Number(armLift.toFixed(3)),
        ribbonPhase: Number(this.ribbonPhase.toFixed(4))
      };
    }

    render(targetCtx, width, height) {
      var ctx = targetCtx || this.ctx;
      if (!ctx) return;
      var w = width || (this.canvas ? this.canvas.width : 220);
      var h = height || (this.canvas ? this.canvas.height : 240);
      ctx.save();
      ctx.clearRect(0, 0, w, h);

      // Golden Sanctuary Alcove Arch
      var bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.46, w * 0.06, w * 0.5, h * 0.5, w * 0.56);
      bgGrad.addColorStop(0, "rgba(72, 52, 18, 0.92)");
      bgGrad.addColorStop(0.6, "rgba(24, 19, 14, 0.96)");
      bgGrad.addColorStop(1, "rgba(11, 9, 8, 0.99)");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Engraved Sanctuary Arch Frame
      ctx.strokeStyle = "rgba(218, 175, 55, 0.55)";
      ctx.lineWidth = Math.max(1.5, w * 0.01);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, w * 0.41, Math.PI, 0, false);
      ctx.lineTo(w * 0.91, h * 0.94);
      ctx.lineTo(w * 0.09, h * 0.94);
      ctx.closePath();
      ctx.stroke();

      var snap = this.getRenderSnapshot();
      var cx = w * 0.5;
      var cy = h * 0.52 + snap.bobY * (h / 240);
      var scale = Math.min(w / 210, h / 235);

      ctx.globalAlpha = snap.alpha;

      // Golden Aura & Stardust Motes
      var aura = ctx.createRadialGradient(cx, cy - 6 * scale, 4 * scale, cx, cy, 72 * scale);
      aura.addColorStop(0, "rgba(255, 223, 118, 0.42)");
      aura.addColorStop(0.55, "rgba(212, 160, 36, 0.16)");
      aura.addColorStop(1, "rgba(212, 160, 36, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, 72 * scale, 0, Math.PI * 2);
      ctx.fill();

      for (var m = 0; m < 14; m++) {
        var ang = (m / 14) * Math.PI * 2 + this.totalTime * 0.55;
        var rad = (44 + (m % 3) * 11) * scale;
        var mx = cx + Math.cos(ang) * rad;
        var my = cy - 6 * scale + Math.sin(ang * 1.3) * rad * 0.72;
        ctx.fillStyle = "rgba(255, 232, 150, " + (0.35 + 0.4 * Math.sin(this.totalTime * 2 + m)).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(mx, my, (1.4 + (m % 2) * 0.9) * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Guide Ribbons when in 'guide' or 'welcome' state
      if (this.state === "guide" || this.state === "welcome") {
        for (var r = 0; r < 2; r++) {
          ctx.strokeStyle = r === 0 ? "rgba(255, 219, 102, 0.82)" : "rgba(244, 178, 52, 0.52)";
          ctx.lineWidth = (2.2 - r * 0.7) * scale;
          ctx.beginPath();
          var startX = cx + 22 * scale;
          var startY = cy - 8 * scale;
          ctx.moveTo(startX, startY);
          for (var s = 1; s <= 18; s++) {
            var u = s / 18;
            var rx = startX + u * 54 * scale;
            var ry = startY - u * 24 * scale + Math.sin(u * 5.2 - this.ribbonPhase + r) * 8 * scale;
            ctx.lineTo(rx, ry);
          }
          ctx.stroke();
        }
      }

      // Child Proportions — Woven Golden Filigree Legs
      ctx.strokeStyle = "#E6B84C";
      ctx.lineCap = "round";
      ctx.lineWidth = 7.5 * scale;
      ctx.beginPath();
      ctx.moveTo(cx - 9 * scale, cy + 28 * scale);
      ctx.quadraticCurveTo(cx - 12 * scale, cy + 48 * scale, cx - 8 * scale, cy + 64 * scale);
      ctx.moveTo(cx + 9 * scale, cy + 28 * scale);
      ctx.quadraticCurveTo(cx + 12 * scale, cy + 48 * scale, cx + 8 * scale, cy + 64 * scale);
      ctx.stroke();

      // Woven Golden Filigree Torso (Textured Gold Skin + Filigree Weave)
      var torsoGrad = ctx.createLinearGradient(cx - 22 * scale, cy - 18 * scale, cx + 22 * scale, cy + 32 * scale);
      torsoGrad.addColorStop(0, "#FFF0A8");
      torsoGrad.addColorStop(0.45, "#E0A82E");
      torsoGrad.addColorStop(1, "#8C6214");
      ctx.fillStyle = torsoGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 19 * scale, cy - 12 * scale);
      ctx.quadraticCurveTo(cx, cy - 18 * scale, cx + 19 * scale, cy - 12 * scale);
      ctx.lineTo(cx + 14 * scale, cy + 30 * scale);
      ctx.quadraticCurveTo(cx, cy + 35 * scale, cx - 14 * scale, cy + 30 * scale);
      ctx.closePath();
      ctx.fill();

      // Filigree Weave Lines across Torso
      ctx.strokeStyle = "rgba(255, 245, 196, 0.55)";
      ctx.lineWidth = 1.05 * scale;
      for (var fw = -2; fw <= 2; fw++) {
        ctx.beginPath();
        ctx.moveTo(cx + fw * 6 * scale, cy - 12 * scale);
        ctx.quadraticCurveTo(cx - fw * 5 * scale, cy + 10 * scale, cx + fw * 4 * scale, cy + 29 * scale);
        ctx.stroke();
      }

      // Arms (Left gentle rest, Right guiding / welcoming)
      ctx.strokeStyle = "#E8B948";
      ctx.lineWidth = 7.0 * scale;
      ctx.beginPath();
      ctx.moveTo(cx - 18 * scale, cy - 9 * scale);
      ctx.quadraticCurveTo(cx - 32 * scale, cy + 6 * scale, cx - 26 * scale, cy + 22 * scale);
      ctx.stroke();

      var rightHandX = cx + (26 + snap.armLift * 18) * scale;
      var rightHandY = cy + (18 - snap.armLift * 30) * scale;
      ctx.beginPath();
      ctx.moveTo(cx + 18 * scale, cy - 9 * scale);
      ctx.quadraticCurveTo(cx + 31 * scale, cy + (4 - snap.armLift * 14) * scale, rightHandX, rightHandY);
      ctx.stroke();

      // Illuminated Golden Heart inside Chest
      var hx = cx;
      var hy = cy + 3 * scale;
      var heartGlow = ctx.createRadialGradient(hx, hy, 1.5 * scale, hx, hy, 20 * scale * snap.heartPulse);
      heartGlow.addColorStop(0, "rgba(255, 252, 220, 0.98)");
      heartGlow.addColorStop(0.38, "rgba(255, 209, 71, 0.85)");
      heartGlow.addColorStop(1, "rgba(255, 170, 0, 0)");
      ctx.fillStyle = heartGlow;
      ctx.beginPath();
      ctx.arc(hx, hy, 20 * scale * snap.heartPulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFF8D6";
      ctx.beginPath();
      var hs = 6.2 * scale * (0.92 + 0.12 * snap.heartPulse);
      ctx.moveTo(hx, hy + hs * 0.95);
      ctx.bezierCurveTo(hx - hs * 1.2, hy + hs * 0.1, hx - hs * 1.1, hy - hs * 0.95, hx, hy - hs * 0.32);
      ctx.bezierCurveTo(hx + hs * 1.1, hy - hs * 0.95, hx + hs * 1.2, hy + hs * 0.1, hx, hy + hs * 0.95);
      ctx.fill();

      // Sculpted Golden Child Head & Crown Filigree Curls
      var headY = cy - 34 * scale;
      var headGrad = ctx.createRadialGradient(cx - 5 * scale, headY - 6 * scale, 3 * scale, cx, headY, 21 * scale);
      headGrad.addColorStop(0, "#FFF4BA");
      headGrad.addColorStop(0.55, "#E5B23A");
      headGrad.addColorStop(1, "#996B18");
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(cx, headY, 19.5 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Woven Golden Hair Curls
      ctx.fillStyle = "#F5CA5B";
      var curls = [
        [-15, -12, 6.2], [-8, -17, 6.8], [0, -19, 7.2], [9, -17, 6.8], [15, -12, 6.2]
      ];
      for (var c = 0; c < curls.length; c++) {
        ctx.beginPath();
        ctx.arc(cx + curls[c][0] * scale, headY + curls[c][1] * scale, curls[c][2] * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glowing Expressive Amber Eyes
      var eyeOffsets = [-6.8, 6.8];
      for (var e = 0; e < 2; e++) {
        var ex = cx + eyeOffsets[e] * scale + this.gazeX * 2 * scale;
        var ey = headY - 1.5 * scale + this.gazeY * 1.5 * scale;
        var eyeGlow = ctx.createRadialGradient(ex, ey, 0.5 * scale, ex, ey, 6.2 * scale);
        eyeGlow.addColorStop(0, "#FFFFFF");
        eyeGlow.addColorStop(0.45, "#FFD166");
        eyeGlow.addColorStop(1, "rgba(255, 176, 20, 0)");
        ctx.fillStyle = eyeGlow;
        ctx.beginPath();
        ctx.arc(ex, ey, 6.2 * scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FFFDF0";
        ctx.beginPath();
        ctx.ellipse(ex, ey, 3.1 * scale, 2.3 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle Warm Smile
      ctx.strokeStyle = "#6E470B";
      ctx.lineWidth = 1.6 * scale;
      ctx.beginPath();
      ctx.arc(cx, headY + 4.2 * scale, 5.6 * scale, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();

      ctx.restore();
    }
  }

  class SolnikLivingIntelligence {
    constructor(options) {
      var opts = options || {};
      this.mode = "BUILT_IN"; // "BUILT_IN" | "CONNECTED"
      this.freeOnly = opts.freeOnly !== undefined ? Boolean(opts.freeOnly) : true; // Zero-Cost Lock ON by default
      this.provider = "gemini_compatible";
      this.modelName = "gemini-2.5-flash";
      this.endpointUrl = "";
      this._apiKey = ""; // Kept in closure; never shipped to house servers
      this.consentScopes = Object.assign({}, CONSENT_SCOPES_DEFAULT);
      this._activeRequestToken = 0;
      this.storageNamespace = "provadia.eye_of_eternity.solnik.v1";
    }

    getStatusBadge() {
      return {
        mode: this.mode,
        label: this.mode === "CONNECTED" ? "Connected Mind (Customer Key)" : "Built-in Mind (100% Offline)",
        freeOnly: this.freeOnly,
        hasKey: Boolean(this._apiKey && this._apiKey.length > 0),
        consentScopes: Object.assign({}, this.consentScopes)
      };
    }

    setZeroCostLock(enabled) {
      this.freeOnly = Boolean(enabled);
      if (this.freeOnly && this.mode === "CONNECTED" && this._isPaidModel(this.modelName)) {
        this.mode = "BUILT_IN";
      }
      return this.freeOnly;
    }

    _isPaidModel(modelName) {
      var lower = String(modelName || "").toLowerCase();
      return lower.indexOf("paid") !== -1 || lower.indexOf("ultra-paid") !== -1 || lower.indexOf("pro-paid") !== -1;
    }

    setConsentScope(scopeKey, allowed) {
      if (!Object.prototype.hasOwnProperty.call(CONSENT_SCOPES_DEFAULT, scopeKey)) {
        throw new Error("ERR_UNKNOWN_KEY:" + String(scopeKey));
      }
      this.consentScopes[scopeKey] = Boolean(allowed);
      // Revoking consent mid-flight invalidates pending connected responses immediately
      if (!allowed) {
        this._activeRequestToken += 1;
      }
      return Object.assign({}, this.consentScopes);
    }

    configureConduit(config) {
      var allowedKeys = ["provider", "modelName", "endpointUrl", "apiKey", "persistLocal"];
      var keys = Object.keys(config || {});
      for (var i = 0; i < keys.length; i++) {
        if (allowedKeys.indexOf(keys[i]) === -1) {
          throw new Error("ERR_UNKNOWN_KEY:" + keys[i]);
        }
      }
      if (config.provider !== undefined) this.provider = String(config.provider);
      if (config.modelName !== undefined) this.modelName = String(config.modelName).trim();
      if (config.endpointUrl !== undefined) this.endpointUrl = String(config.endpointUrl).trim();
      if (config.apiKey !== undefined) this._apiKey = String(config.apiKey).trim();

      if (config.persistLocal) {
        try {
          if (typeof localStorage !== "undefined") {
            localStorage.setItem(
              this.storageNamespace,
              JSON.stringify({
                provider: this.provider,
                modelName: this.modelName,
                endpointUrl: this.endpointUrl
              })
            );
          }
        } catch (_e) {
          // Ignore sandboxed storage denial cleanly
        }
      }
      return this.getStatusBadge();
    }

    activateConduit() {
      if (!this._apiKey) {
        return { ok: false, code: "ERR_MISSING_API_KEY", message: "Solnik stays on his Built-in Offline Mind until you supply your own API key." };
      }
      if (!this.endpointUrl || this.endpointUrl.indexOf("https:") !== 0) {
        return { ok: false, code: "ERR_HTTPS_ENDPOINT_REQUIRED", message: "The Conduit requires an explicit HTTPS endpoint URL controlled by you." };
      }
      if (this.freeOnly && this._isPaidModel(this.modelName)) {
        return { ok: false, code: "ERR_ZERO_COST_LOCK", message: "Zero-Cost Lock is ON and refused a paid-tier model route." };
      }
      this.mode = "CONNECTED";
      return { ok: true, status: this.getStatusBadge() };
    }

    disconnectConduit() {
      this._activeRequestToken += 1;
      this.mode = "BUILT_IN";
      return this.getStatusBadge();
    }

    purgeCredentials() {
      this._activeRequestToken += 1;
      this._apiKey = "";
      this.endpointUrl = "";
      this.mode = "BUILT_IN";
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.removeItem(this.storageNamespace);
        }
      } catch (_e) {
        // Ignore storage restrictions
      }
      return this.getStatusBadge();
    }

    narrateSelection(context) {
      var ctx = context || {};
      if (ctx.type === "stratum" && ctx.stratum) {
        return (
          "Stratum " + ctx.stratum.index + " — " + ctx.stratum.title + ": " +
          ctx.stratum.explanation + " Axial offset is currently " +
          Number(ctx.stratum.currentOffset || 0).toFixed(3) + " units."
        );
      }
      if (ctx.type === "country" && ctx.country) {
        var c = ctx.country;
        var popM = (Number(c.pop_est || 0) / 1e6).toFixed(2);
        return (
          c.name + " (" + c.iso_a3 + ", " + c.continent + ") sits near " +
          c.lat.toFixed(2) + "°, " + c.lon.toFixed(2) + "°. Bundled Natural Earth & World Bank baseline records ~" +
          popM + "M residents (Public Domain / CC BY 4.0)."
        );
      }
      if (ctx.type === "earth_feature" && ctx.feature) {
        var f = ctx.feature;
        return (
          f.name + " [" + f.era + " · " + f.metric + "] at " +
          f.lat.toFixed(3) + "°, " + f.lon.toFixed(3) + "°: " + f.summary +
          " (Source: " + (ctx.layerSource || "Bundled Offline Ledger") + ")."
        );
      }
      if (ctx.type === "provadia_world" && ctx.world) {
        var w = ctx.world;
        return (
          "Welcome to " + w.code + " — " + w.name + " on the " + w.ring + " ring! " +
          "Public landmark: " + w.public_building + ". Flagship work: " + w.flagship_product +
          ". Live now: " + w.live_event + ". Step through " + w.portal_route + " whenever you are ready."
        );
      }
      if (ctx.type === "portal_entered" && ctx.world) {
        return (
          "The golden portal has parted into " + ctx.world.code + " (" + ctx.world.name + "). " +
          "Before you stands " + ctx.world.public_building + " — " + ctx.world.summary
        );
      }
      if (ctx.type === "custom_observatory" && ctx.observatory) {
        return (
          "Your custom observatory '" + ctx.observatory.title + "' is live on the shared engine with " +
          ctx.observatory.beacons.length + " verified beacons, zero network dependencies, and full Ethics Fence protection."
        );
      }
      return (
        "I am Solnik, keeper of the Eye of Eternity. Rotate the globe, part the PROVADIA coin gate, " +
        "separate the six astronomical strata, scrub deep time from 9500 BCE to 2026 CE, or cross into PROVADIA's 28 worlds."
      );
    }

    async ask(question, engineSnapshot) {
      var q = String(question || "").trim();
      var lower = q.toLowerCase();
      var snap = engineSnapshot || {};

      // Connected Mind path only when explicitly activated by customer with HTTPS endpoint + key
      if (this.mode === "CONNECTED" && this._apiKey && this.endpointUrl.indexOf("https:") === 0) {
        if (this.freeOnly && this._isPaidModel(this.modelName)) {
          return {
            source: "BUILT_IN_FALLBACK",
            reply: "Zero-Cost Lock prevented a paid route. Answering from my offline mind: " + this._offlineReply(lower, snap)
          };
        }
        var token = ++this._activeRequestToken;
        var scopedContext = {};
        if (this.consentScopes.observatory_mode) scopedContext.observatory = snap.observatoryMode;
        if (this.consentScopes.selected_target && snap.selectedLabel) scopedContext.selected = snap.selectedLabel;
        if (this.consentScopes.timeline_epoch) scopedContext.year = snap.timelineYear;

        try {
          var payload = {
            model: this.modelName,
            messages: [
              { role: "system", content: "You are Solnik, golden boy guide inside PROVADIA's Eye of Eternity observatory. Context: " + JSON.stringify(scopedContext) },
              { role: "user", content: q }
            ]
          };
          var res = await fetch(this.endpointUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": "Bearer " + this._apiKey
            },
            body: JSON.stringify(payload)
          });
          if (token !== this._activeRequestToken) {
            return { source: "REVOKED", reply: "Consent or connection changed mid-flight; Built-in Offline Mind resumed: " + this._offlineReply(lower, snap) };
          }
          if (res && res.ok) {
            var data = await res.json();
            var text =
              (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) ||
              (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0].text) ||
              "";
            if (text) {
              return { source: "CONNECTED", reply: String(text).trim() };
            }
          }
        } catch (_err) {
          // Graceful offline fallback
        }
      }

      return {
        source: "BUILT_IN",
        reply: this._offlineReply(lower, snap)
      };
    }

    _offlineReply(lower, snap) {
      if (!lower) {
        return this.narrateSelection(snap.selectionContext || {});
      }
      if (lower.indexOf("price") !== -1 || lower.indexOf("944") !== -1 || lower.indexOf("945") !== -1 || lower.indexOf("cost") !== -1) {
        return (
          "Product #944 Eye of Eternity Professional Studio carries $999 USD on its brass face, and Product #945 Eye of Eternity Institutional Suite carries $2,499 USD (adding custom dataset import, custom observatory construction, presentation keyframe animation, and standalone project export). Both are CANDIDATE builds with Purchasing CLOSED."
        );
      }
      if (lower.indexOf("earthquake") !== -1 || lower.indexOf("usgs") !== -1 || lower.indexOf("valdivia") !== -1 || lower.indexOf("tohoku") !== -1 || lower.indexOf("kamchatka") !== -1) {
        return (
          "Our bundled USGS ComCat megathrust ledger (U.S. Public Domain) spans 9 landmark events led by 1960 Valdivia Chile (Mw 9.5), 1964 Alaska (Mw 9.2), 2004 Sumatra & 2011 Tōhoku (Mw 9.1), and the 2025 Kamchatka Peninsula rupture (Mww 8.8 at 52.495°N, 160.240°E)."
        );
      }
      if (lower.indexOf("climate") !== -1 || lower.indexOf("nasa") !== -1 || lower.indexOf("temperature") !== -1 || lower.indexOf("gistemp") !== -1) {
        return (
          "Bundled NASA GISTEMP v4 records (1951–1980 baseline, U.S. Public Domain) trace planetary warming from -0.16°C in 1880 to +1.02°C in 2016, +1.17°C in 2023, the +1.28°C peak in 2024 (+1.47°C above 1850–1900), and +1.19°C in 2025."
        );
      }
      if (lower.indexOf("ancient") !== -1 || lower.indexOf("varna") !== -1 || lower.indexOf("giza") !== -1 || lower.indexOf("gobekli") !== -1 || lower.indexOf("antikythera") !== -1) {
        return (
          "The Ancient Civilizations layer charts 10 sky-aligned sanctuaries from Göbekli Tepe (c. 9500 BCE) and the Varna Chalcolithic Gold Necropolis & Provadia-Solnitsata hearth (c. 4569 BCE) to Giza, Stonehenge, the Antikythera geared orrery (c. 150 BCE), El Caracol, and Machu Picchu."
        );
      }
      if (lower.indexOf("provadia") !== -1 || lower.indexOf("28") !== -1 || lower.indexOf("world") !== -1 || lower.indexOf("portal") !== -1) {
        return (
          "Switch to Application 2 — The PROVADIA Observatory to explore all 28 worlds (W01 Sovereign Coin Gate, W02 Solnik Sanctuary, W03 Dept. 3 Celestial Observatory Vault, W25 The Idea Foundry, W26 Sovereign Cadastral Estates, up to W28 The Eternal Horizon) and enter any world through its golden portal."
        );
      }
      if (lower.indexOf("separate") !== -1 || lower.indexOf("strata") !== -1 || lower.indexOf("surfer") !== -1 || lower.indexOf("coin") !== -1) {
        return (
          "The AI Surfer Living Mechanism signature opens through the parting 24k gold PROVADIA coin and separates the instrument into 6 concentric astronomical strata at 120 Hz fixed-step precision before reassembling to < 1e-6 alignment."
        );
      }
      if (lower.indexOf("fence") !== -1 || lower.indexOf("privacy") !== -1 || lower.indexOf("offline") !== -1) {
        return (
          "Eye of Eternity runs 100% offline on bundled Natural Earth, NASA, USGS, and World Bank datasets with zero compulsory subscriptions, while EthicsFenceGuard blocks personal surveillance, private-person tracking, facial recognition, and military targeting schemas."
        );
      }
      return (
        "Currently observing " + (snap.observatoryMode === "provadia" ? "PROVADIA's 28 Worlds" : snap.observatoryMode === "custom" ? "your Custom Institutional Observatory" : "Planet Earth (177 Natural Earth nations)") +
        " at timeline ceiling " + (snap.timelineYear < 0 ? Math.abs(snap.timelineYear) + " BCE" : snap.timelineYear + " CE") +
        (snap.selectedLabel ? ", focused on " + snap.selectedLabel : "") +
        ". Ask me about earthquakes, climate anomalies, ancient sky instruments, PROVADIA's 28 worlds, or the 6 mechanical strata!"
      );
    }
  }

  return {
    LIFECYCLE_STATES: LIFECYCLE_STATES,
    ProvadiaSolnikAvatar: ProvadiaSolnikAvatar,
    SolnikLivingIntelligence: SolnikLivingIntelligence
  };
});
