/*
 * EYE OF ETERNITY — THE SHARED OBSERVATORY ENGINE v1.0.0
 * Clean-room original spatial observatory engine for PROVADIA (Department 3)
 * Powers Application 1 (The Earth Observatory) & Application 2 (The PROVADIA 28-World Observatory)
 * Editions: #944 Professional Studio ($999 USD) | #945 Institutional Suite ($2,499 USD)
 * Status: CANDIDATE | Purchasing: CLOSED | Core: 100% Offline
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    var api = factory();
    root.EyeOfEternityEngine = api.EyeOfEternityEngine;
    root.LivingMechanismCore = api.LivingMechanismCore;
    root.EthicsFenceGuard = api.EthicsFenceGuard;
    root.DatasetProvenanceRegistry = api.DatasetProvenanceRegistry;
    root.InstitutionalWorkbench = api.InstitutionalWorkbench;
    root.STRATA_DEFINITIONS = api.STRATA_DEFINITIONS;
    root.PRODUCT_EDITIONS = api.PRODUCT_EDITIONS;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var DEG2RAD = Math.PI / 180;
  var RAD2DEG = 180 / Math.PI;

  var PRODUCT_EDITIONS = Object.freeze({
    "944": Object.freeze({
      sku: "#944",
      id: "944",
      title: "Eye of Eternity Professional Studio",
      priceUsd: 999,
      priceDisplay: "$999 USD",
      status: "CANDIDATE",
      purchasing: "CLOSED",
      institutionalTools: false
    }),
    "945": Object.freeze({
      sku: "#945",
      id: "945",
      title: "Eye of Eternity Institutional Suite",
      priceUsd: 2499,
      priceDisplay: "$2,499 USD",
      status: "CANDIDATE",
      purchasing: "CLOSED",
      institutionalTools: true
    })
  });

  var STRATA_DEFINITIONS = Object.freeze([
    Object.freeze({
      index: 1,
      id: "STRATUM_01_COIN_HORIZON",
      shortTitle: "I · Sovereign Coin & Horizon",
      title: "Sovereign Coin Gate & Outer Horizon Meridian",
      vectorX: -1.12,
      vectorY: -0.18,
      color: "#FFD166",
      explanation: "Sculpted 24k gold PROVADIA entrance hemispheres and outer degree-graduated horizon meridian."
    }),
    Object.freeze({
      index: 2,
      id: "STRATUM_02_ARMILLARY_RINGS",
      shortTitle: "II · Celestial Armillary Rings",
      title: "Precession, Ecliptic & Colure Armillary Rings",
      vectorX: -0.68,
      vectorY: -0.46,
      color: "#F4C430",
      explanation: "Three counter-rotating brass and 24k gold celestial rings with epicycle precession gears."
    }),
    Object.freeze({
      index: 3,
      id: "STRATUM_03_CORE_GLOBE",
      shortTitle: "III · Planetary Core Sphere",
      title: "Living Geodetic & Civilization Core Globe",
      vectorX: 0.0,
      vectorY: -0.06,
      color: "#4CC9F0",
      explanation: "Shared spherical vector core rendering 177 Natural Earth nations or PROVADIA's 28 worlds."
    }),
    Object.freeze({
      index: 4,
      id: "STRATUM_04_DATA_MANTLE",
      shortTitle: "IV · Seismic & Climate Mantle",
      title: "Tectonic, Seismic & Environmental Data Mantle",
      vectorX: 0.74,
      vectorY: -0.42,
      color: "#FF595E",
      explanation: "Layered spatial shell projecting USGS megathrust ruptures, NASA thermal bands, and heritage beacons."
    }),
    Object.freeze({
      index: 5,
      id: "STRATUM_05_CHRONOMETER",
      shortTitle: "V · Deep-Time Chronometer",
      title: "Deep-Time Astrolabe Chronometer Ring",
      vectorX: 0.88,
      vectorY: 0.34,
      color: "#C77DFF",
      explanation: "Rotary epoch dial spanning 9500 BCE Neolithic sanctuaries through 2026 CE modern instruments."
    }),
    Object.freeze({
      index: 6,
      id: "STRATUM_06_HEART_FACE",
      shortTitle: "VI · Prime Lens & Brass Face",
      title: "Crystal Prime Lens, Solnik Heart & Engraved Price Plaque",
      vectorX: 0.0,
      vectorY: 0.68,
      color: "#06D6A0",
      explanation: "Optical prime reticle coupled to Solnik's Golden Sanctuary and the authoritative engraved price plate."
    })
  ]);

  var KNOWN_CONFIG_KEYS = Object.freeze([
    "editionId",
    "observatoryMode",
    "centerLat",
    "centerLon",
    "zoom",
    "autoRotate",
    "spinSpeedDegPerSec",
    "timelineYear",
    "timelineFilterEnabled",
    "coinPartingTarget",
    "separationTarget",
    "activeLayers",
    "provadiaRingFilter",
    "qualityTier"
  ]);

  var FORBIDDEN_FENCE_PATTERNS = Object.freeze([
    "surveillance",
    "person_track",
    "private_person",
    "individual_gps",
    "live_person",
    "stalker",
    "facial_recognition",
    "face_embedding",
    "faceprint",
    "biometric_id",
    "iris_scan",
    "gait_recognition",
    "imei",
    "imsi",
    "mac_address",
    "ssn",
    "passport_number",
    "license_plate",
    "military_target",
    "weapon_system",
    "kill_chain",
    "missile_guidance",
    "strike_coord",
    "warhead",
    "artillery_fire"
  ]);

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function wrapLon(lon) {
    var x = ((Number(lon) + 180) % 360 + 360) % 360 - 180;
    return x;
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function getCSPRNGBytes(length) {
    var cryptoObj =
      (typeof globalThis !== "undefined" && globalThis.crypto) ||
      (typeof require === "function" ? require("crypto").webcrypto : null);
    if (!cryptoObj || typeof cryptoObj.getRandomValues !== "function") {
      throw new Error("ERR_CSPRNG_UNAVAILABLE");
    }
    var arr = new Uint8Array(length);
    cryptoObj.getRandomValues(arr);
    return arr;
  }

  class EthicsFenceGuard {
    static inspectObject(payload, contextLabel) {
      var serialized = "";
      try {
        serialized = typeof payload === "string" ? payload : JSON.stringify(payload);
      } catch (_e) {
        throw new Error("ERR_FENCE_UNSERIALIZABLE:" + String(contextLabel || "payload"));
      }
      var lower = serialized.toLowerCase();
      for (var i = 0; i < FORBIDDEN_FENCE_PATTERNS.length; i++) {
        var pat = FORBIDDEN_FENCE_PATTERNS[i];
        if (lower.indexOf(pat) !== -1) {
          throw new Error(
            "ERR_FENCE_VIOLATION: Forbidden personal-surveillance, biometric, or military token '" +
            pat + "' detected in " + String(contextLabel || "input")
          );
        }
      }
      return { passed: true, checkedTokens: FORBIDDEN_FENCE_PATTERNS.length };
    }

    static validateConfigKeys(configObj) {
      if (!configObj || typeof configObj !== "object" || Array.isArray(configObj)) {
        throw new Error("ERR_INVALID_CONFIG_OBJECT");
      }
      var keys = Object.keys(configObj);
      for (var i = 0; i < keys.length; i++) {
        if (KNOWN_CONFIG_KEYS.indexOf(keys[i]) === -1) {
          throw new Error("ERR_UNKNOWN_KEY:" + keys[i]);
        }
      }
      return true;
    }
  }

  class LivingMechanismCore {
    constructor() {
      this.fixedStep = 1 / 120; // 120 Hz deterministic integration
      this.accumulator = 0;
      this.simTime = 0;
      this.stepCount = 0;
      this.coinParting = 0.0;
      this.coinPartingTarget = 1.0;
      this.separation = 0.0;
      this.separationTarget = 0.0;
      this.ringAngles = [0.0, 24.0, -38.0, 12.0];
      this.inputLatches = {
        pointerDown: false,
        dragStartX: 0,
        dragStartY: 0,
        activePointerId: null
      };
      this.latchPurgeCount = 0;
      this.sealHex = this.generateAlignmentSeal();
    }

    generateAlignmentSeal() {
      var bytes = getCSPRNGBytes(16);
      var hex = "";
      for (var i = 0; i < bytes.length; i++) {
        hex += bytes[i].toString(16).padStart(2, "0");
      }
      return hex;
    }

    purgeLatches(reason) {
      this.inputLatches.pointerDown = false;
      this.inputLatches.dragStartX = 0;
      this.inputLatches.dragStartY = 0;
      this.inputLatches.activePointerId = null;
      this.accumulator = 0;
      this.latchPurgeCount += 1;
      this.lastPurgeReason = String(reason || "manual");
    }

    stepFixedOnce(spinSpeedDegPerSec, autoRotate) {
      var dt = this.fixedStep;
      this.simTime += dt;
      this.stepCount += 1;

      // Coin gate smooth approach
      var coinDiff = this.coinPartingTarget - this.coinParting;
      if (Math.abs(coinDiff) < 1e-7) {
        this.coinParting = this.coinPartingTarget;
      } else {
        this.coinParting += coinDiff * clamp(dt * 3.2, 0, 1);
      }

      // Strata separation smooth approach with < 1e-6 snap lock
      var sepDiff = this.separationTarget - this.separation;
      if (Math.abs(sepDiff) < 5e-7) {
        this.separation = this.separationTarget;
      } else {
        this.separation += sepDiff * clamp(dt * 4.5, 0, 1);
      }

      // Celestial armillary ring rotations
      this.ringAngles[0] = (this.ringAngles[0] + dt * 9.0) % 360;
      this.ringAngles[1] = (this.ringAngles[1] - dt * 6.4 + 360) % 360;
      this.ringAngles[2] = (this.ringAngles[2] + dt * 4.2) % 360;
      this.ringAngles[3] = (this.ringAngles[3] - dt * 14.0 + 360) % 360;

      return autoRotate ? dt * spinSpeedDegPerSec : 0;
    }

    advance(deltaSeconds, spinSpeedDegPerSec, autoRotate) {
      var rawDt = Number(deltaSeconds) || 0;
      if (rawDt < 0) rawDt = 0;
      if (rawDt > 0.250) {
        // Clock suspension > 250 ms purges latches and clamps integration safely
        this.purgeLatches("clock_suspension_gt_250ms");
        rawDt = 0.250;
      }
      this.accumulator += rawDt;
      var lonAdvance = 0;
      while (this.accumulator + 1e-12 >= this.fixedStep) {
        lonAdvance += this.stepFixedOnce(spinSpeedDegPerSec, autoRotate);
        this.accumulator -= this.fixedStep;
      }
      if (this.accumulator < 0) this.accumulator = 0;
      return lonAdvance;
    }

    getStrataOffsets() {
      var s = smoothstep(0, 1, this.separation);
      return STRATA_DEFINITIONS.map(function (st) {
        return {
          index: st.index,
          id: st.id,
          shortTitle: st.shortTitle,
          title: st.title,
          color: st.color,
          explanation: st.explanation,
          offsetX: st.vectorX * s,
          offsetY: st.vectorY * s,
          currentOffset: Math.hypot(st.vectorX * s, st.vectorY * s)
        };
      });
    }
  }

  class DatasetProvenanceRegistry {
    constructor(earthLayersData, naturalEarthData, provadiaData) {
      this.records = [];
      this.onlineUpdatesEnabled = false;
      this._bootstrap(earthLayersData, naturalEarthData, provadiaData);
    }

    _bootstrap(earthLayersData, naturalEarthData, provadiaData) {
      var neCount = (naturalEarthData && naturalEarthData.countries ? naturalEarthData.countries.length : 0);
      this.records.push({
        id: "NATURAL_EARTH_110M",
        authority: "Natural Earth (Patterson, Kelso & Contributors)",
        dataset: "1:110m Cultural Vectors — Admin-0 Countries (" + neCount + " nations)",
        license: "Public Domain (NATURAL-EARTH-PD v1)",
        sourceTimestampUtc: (naturalEarthData && naturalEarthData.bundled_snapshot_utc) || "2026-12-04T00:00:00Z",
        deliveryMode: "BUNDLED_OFFLINE",
        freshnessPolicyHours: 8760,
        lastSyncUtc: null
      });

      var sources = (earthLayersData && earthLayersData.provenance_sources) || [];
      for (var i = 0; i < sources.length; i++) {
        if (sources[i].source_id === "NATURAL_EARTH") continue;
        this.records.push({
          id: sources[i].source_id,
          authority: sources[i].authority,
          dataset: sources[i].source_id,
          license: sources[i].license,
          sourceTimestampUtc: sources[i].snapshot_utc,
          deliveryMode: "BUNDLED_OFFLINE",
          freshnessPolicyHours: sources[i].freshness_policy_hours || 720,
          lastSyncUtc: null
        });
      }

      var wCount = (provadiaData && provadiaData.worlds ? provadiaData.worlds.length : 0);
      this.records.push({
        id: "PROVADIA_28_WORLDS",
        authority: "PROVADIA Department 3 — Operation Complete Civilization",
        dataset: "28-World Sovereign Observatory Atlas (" + wCount + " worlds)",
        license: "PROVADIA House Charter (Candidate · Purchasing CLOSED)",
        sourceTimestampUtc: (provadiaData && provadiaData.bundled_snapshot_utc) || "2026-12-04T00:00:00Z",
        deliveryMode: "BUNDLED_OFFLINE",
        freshnessPolicyHours: 8760,
        lastSyncUtc: null
      });
    }

    computeFreshness(record, referenceUtcIso) {
      var refMs = referenceUtcIso ? Date.parse(referenceUtcIso) : Date.now();
      var srcMs = Date.parse(record.sourceTimestampUtc);
      if (isNaN(srcMs)) {
        return { badge: "UNKNOWN_TIMESTAMP", ageHours: null };
      }
      var ageHours = Math.max(0, (refMs - srcMs) / 3600000);
      if (record.deliveryMode === "ONLINE_UPDATE") {
        if (ageHours <= 1.0) return { badge: "LIVE FRESH (<1h)", ageHours: Number(ageHours.toFixed(2)) };
        if (ageHours <= 24.0) return { badge: "ONLINE RECENT (<24h)", ageHours: Number(ageHours.toFixed(2)) };
        return { badge: "ONLINE CACHED (" + Math.round(ageHours) + "h)", ageHours: Number(ageHours.toFixed(2)) };
      }
      return {
        badge: "BUNDLED OFFLINE · VERIFIED",
        ageHours: Number(ageHours.toFixed(1))
      };
    }

    getLedgerSnapshot(referenceUtcIso) {
      var self = this;
      return this.records.map(function (r) {
        var f = self.computeFreshness(r, referenceUtcIso);
        return Object.assign({}, r, {
          freshnessBadge: f.badge,
          ageHours: f.ageHours
        });
      });
    }

    async syncOptionalHttpsFeed(feedUrl, targetLayerLabel) {
      if (!this.onlineUpdatesEnabled) {
        return { ok: false, code: "ERR_ONLINE_UPDATES_DISABLED", message: "Enable Optional Online Updates first; core remains 100% offline by default." };
      }
      var cleanUrl = String(feedUrl || "").trim();
      if (cleanUrl.indexOf("https:") !== 0) {
        return { ok: false, code: "ERR_HTTPS_REQUIRED", message: "Optional online feed updates require an explicit HTTPS URL." };
      }
      try {
        var res = await fetch(cleanUrl, { method: "GET" });
        if (!res || !res.ok) {
          return { ok: false, code: "ERR_FEED_HTTP_" + (res ? res.status : "0"), message: "Remote feed unreachable; continuing seamlessly on bundled offline dataset." };
        }
        var rawText = await res.text();
        EthicsFenceGuard.inspectObject(rawText, "optional_online_feed");
        var parsed = JSON.parse(rawText);
        var sourceTs =
          (parsed.metadata && parsed.metadata.generated ? new Date(parsed.metadata.generated).toISOString() : null) ||
          parsed.source_timestamp_utc ||
          parsed.updated ||
          new Date().toISOString();
        var syncIso = new Date().toISOString();

        var features = [];
        if (Array.isArray(parsed.features)) {
          for (var i = 0; i < Math.min(parsed.features.length, 200); i++) {
            var ft = parsed.features[i];
            if (ft && ft.geometry && ft.geometry.type === "Point" && Array.isArray(ft.geometry.coordinates)) {
              var props = ft.properties || {};
              features.push({
                id: "LIVE-" + (i + 1),
                name: String(props.title || props.place || props.name || "Live Event " + (i + 1)),
                lon: clamp(Number(ft.geometry.coordinates[0]) || 0, -180, 180),
                lat: clamp(Number(ft.geometry.coordinates[1]) || 0, -90, 90),
                year: new Date(sourceTs).getUTCFullYear() || 2026,
                era: "Live Feed (" + sourceTs.slice(0, 19) + "Z)",
                mag: Number(props.mag) || undefined,
                metric: props.mag ? "M " + Number(props.mag).toFixed(1) : String(props.metric || "Live Telemetry"),
                summary: String(props.summary || props.title || "Verified optional HTTPS feed record.")
              });
            }
          }
        }

        var rec = {
          id: "ONLINE_" + (targetLayerLabel || "CUSTOM").toUpperCase().replace(/[^A-Z0-9_]/g, "_"),
          authority: String((parsed.metadata && parsed.metadata.title) || targetLayerLabel || "Customer HTTPS Feed"),
          dataset: cleanUrl,
          license: String(parsed.license || "Source-governed HTTPS Feed"),
          sourceTimestampUtc: sourceTs,
          deliveryMode: "ONLINE_UPDATE",
          freshnessPolicyHours: 1,
          lastSyncUtc: syncIso
        };
        this.records.unshift(rec);
        return {
          ok: true,
          record: rec,
          freshness: this.computeFreshness(rec, syncIso),
          features: features
        };
      } catch (err) {
        if (String(err.message || "").indexOf("ERR_FENCE_VIOLATION") === 0) {
          throw err;
        }
        return {
          ok: false,
          code: "ERR_OFFLINE_FALLBACK",
          message: "Network unavailable; bundled offline observatory continues uninterrupted."
        };
      }
    }
  }

  class InstitutionalWorkbench {
    constructor(engine) {
      this.engine = engine;
      this.importedLayers = [];
      this.customObservatories = [];
      this.keyframes = [
        { id: "KF-1", label: "Sovereign Coin Opening", observatoryMode: "earth", lat: 24.0, lon: 18.0, zoom: 1.0, separation: 0.0, timelineYear: 2026, durationSec: 4.0 },
        { id: "KF-2", label: "Varna & Giza Sky Meridian", observatoryMode: "earth", lat: 36.0, lon: 29.5, zoom: 1.32, separation: 0.0, timelineYear: -2500, durationSec: 4.5 },
        { id: "KF-3", label: "6-Strata Living Separation", observatoryMode: "earth", lat: 20.0, lon: 10.0, zoom: 0.96, separation: 1.0, timelineYear: 2026, durationSec: 5.0 },
        { id: "KF-4", label: "PROVADIA 28-World Citadel", observatoryMode: "provadia", lat: 22.0, lon: 42.0, zoom: 1.15, separation: 0.0, timelineYear: 2026, durationSec: 4.5 }
      ];
      this.presentationPlaying = false;
      this.presentationElapsed = 0;
    }

    _assertInstitutionalUnlocked() {
      if (!this.engine.edition.institutionalTools) {
        throw new Error("ERR_EDITION_LOCKED: Requires #945 Eye of Eternity Institutional Suite ($2,499 USD)");
      }
    }

    importDataset(rawInput, formatHint, layerTitle) {
      this._assertInstitutionalUnlocked();
      var text = typeof rawInput === "string" ? rawInput.trim() : JSON.stringify(rawInput);
      if (!text) throw new Error("ERR_EMPTY_DATASET");
      EthicsFenceGuard.inspectObject(text, "imported_dataset:" + String(layerTitle || "custom"));

      var fmt = String(formatHint || "auto").toLowerCase();
      if (fmt === "auto") {
        fmt = text.charAt(0) === "{" || text.charAt(0) === "[" ? "json" : "csv";
      }

      var parsedFeatures = [];
      if (fmt === "csv") {
        var lines = text.split(/\r?\n/).filter(function (l) { return l.trim().length > 0; });
        if (lines.length < 2) throw new Error("ERR_CSV_HEADER_OR_ROWS_MISSING");
        var headers = lines[0].split(",").map(function (h) { return h.trim().toLowerCase(); });
        EthicsFenceGuard.inspectObject(headers.join(","), "csv_headers");
        var idxName = headers.indexOf("name") !== -1 ? headers.indexOf("name") : 0;
        var idxLat = headers.indexOf("lat") !== -1 ? headers.indexOf("lat") : headers.indexOf("latitude");
        var idxLon = headers.indexOf("lon") !== -1 ? headers.indexOf("lon") : (headers.indexOf("lng") !== -1 ? headers.indexOf("lng") : headers.indexOf("longitude"));
        var idxYear = headers.indexOf("year");
        var idxMetric = headers.indexOf("metric");
        var idxSummary = headers.indexOf("summary");
        if (idxLat === -1 || idxLon === -1) {
          throw new Error("ERR_CSV_COORDINATES_MISSING: Expected lat and lon columns");
        }
        for (var r = 1; r < lines.length; r++) {
          var cols = lines[r].split(",").map(function (c) { return c.trim(); });
          var lat = Number(cols[idxLat]);
          var lon = Number(cols[idxLon]);
          if (isNaN(lat) || isNaN(lon)) continue;
          parsedFeatures.push({
            id: "IMP-" + (this.importedLayers.length + 1) + "-" + r,
            name: cols[idxName] || ("Imported Point " + r),
            lat: clamp(lat, -90, 90),
            lon: clamp(lon, -180, 180),
            year: idxYear !== -1 && !isNaN(Number(cols[idxYear])) ? Number(cols[idxYear]) : 2026,
            era: "Customer Imported Dataset",
            metric: idxMetric !== -1 && cols[idxMetric] ? cols[idxMetric] : "Custom Record",
            summary: idxSummary !== -1 && cols[idxSummary] ? cols[idxSummary] : "Imported into #945 Institutional Suite."
          });
        }
      } else {
        var obj = JSON.parse(text);
        if (obj && obj.type === "FeatureCollection" && Array.isArray(obj.features)) {
          for (var g = 0; g < obj.features.length; g++) {
            var f = obj.features[g];
            if (!f || !f.geometry || !Array.isArray(f.geometry.coordinates)) continue;
            var p = f.properties || {};
            parsedFeatures.push({
              id: "IMP-GEO-" + (g + 1),
              name: String(p.name || p.title || "GeoJSON Feature " + (g + 1)),
              lon: clamp(Number(f.geometry.coordinates[0]) || 0, -180, 180),
              lat: clamp(Number(f.geometry.coordinates[1]) || 0, -90, 90),
              year: p.year !== undefined ? Number(p.year) : 2026,
              era: String(p.era || "Customer GeoJSON"),
              metric: String(p.metric || "GeoJSON Point"),
              summary: String(p.summary || p.description || "Verified customer GeoJSON feature.")
            });
          }
        } else if (Array.isArray(obj)) {
          for (var j = 0; j < obj.length; j++) {
            var item = obj[j] || {};
            if (isNaN(Number(item.lat)) || isNaN(Number(item.lon))) continue;
            parsedFeatures.push({
              id: "IMP-JSON-" + (j + 1),
              name: String(item.name || "Record " + (j + 1)),
              lat: clamp(Number(item.lat), -90, 90),
              lon: clamp(Number(item.lon), -180, 180),
              year: item.year !== undefined ? Number(item.year) : 2026,
              era: String(item.era || "Customer JSON"),
              metric: String(item.metric || "Custom Metric"),
              summary: String(item.summary || "Verified customer JSON record.")
            });
          }
        } else {
          throw new Error("ERR_UNSUPPORTED_JSON_SCHEMA");
        }
      }

      if (parsedFeatures.length === 0) {
        throw new Error("ERR_ZERO_VALID_FEATURES");
      }

      var layerId = "custom_layer_" + (this.importedLayers.length + 1);
      var newLayer = {
        id: layerId,
        label: String(layerTitle || ("Imported Dataset #" + (this.importedLayers.length + 1))),
        color: "#00F5D4",
        source: "CUSTOMER_INSTITUTIONAL_IMPORT",
        importedAtUtc: new Date().toISOString(),
        features: parsedFeatures
      };
      this.importedLayers.push(newLayer);
      this.engine.earthLayers.layers[layerId] = newLayer;
      this.engine.activeLayers[layerId] = true;
      return newLayer;
    }

    constructObservatory(spec) {
      this._assertInstitutionalUnlocked();
      var allowed = ["title", "subtitle", "oceanColor", "landColor", "ringColor", "spinSpeedDegPerSec", "beacons"];
      var keys = Object.keys(spec || {});
      for (var i = 0; i < keys.length; i++) {
        if (allowed.indexOf(keys[i]) === -1) {
          throw new Error("ERR_UNKNOWN_KEY:" + keys[i]);
        }
      }
      EthicsFenceGuard.inspectObject(spec, "custom_observatory_spec");
      var beacons = Array.isArray(spec.beacons) ? spec.beacons.map(function (b, idx) {
        return {
          id: "CUST-BCN-" + (idx + 1),
          code: "C" + String(idx + 1).padStart(2, "0"),
          name: String(b.name || ("Sanctuary " + (idx + 1))),
          lat: clamp(Number(b.lat) || 0, -90, 90),
          lon: clamp(Number(b.lon) || 0, -180, 180),
          color: String(b.color || "#FFD166"),
          metric: String(b.metric || "Custom Node"),
          summary: String(b.summary || "Customer-constructed spatial node.")
        };
      }) : [];

      var obs = {
        id: "OBS-CUST-" + (this.customObservatories.length + 1),
        title: String(spec.title || "Custom Institutional Observatory"),
        subtitle: String(spec.subtitle || "Constructed in #945 Institutional Suite"),
        oceanColor: String(spec.oceanColor || "#0B1E33"),
        landColor: String(spec.landColor || "#2A6F68"),
        ringColor: String(spec.ringColor || "#FFD166"),
        spinSpeedDegPerSec: clamp(Number(spec.spinSpeedDegPerSec) || 4.0, 0, 30),
        createdAtUtc: new Date().toISOString(),
        sealHex: this.engine.core.generateAlignmentSeal(),
        beacons: beacons
      };
      this.customObservatories.push(obs);
      this.engine.activeCustomObservatory = obs;
      this.engine.observatoryMode = "custom";
      return obs;
    }

    addKeyframe(kf) {
      this._assertInstitutionalUnlocked();
      EthicsFenceGuard.inspectObject(kf, "presentation_keyframe");
      var entry = {
        id: "KF-" + (this.keyframes.length + 1),
        label: String(kf.label || ("Stop " + (this.keyframes.length + 1))),
        observatoryMode: String(kf.observatoryMode || this.engine.observatoryMode),
        lat: clamp(Number(kf.lat !== undefined ? kf.lat : this.engine.centerLat), -85, 85),
        lon: wrapLon(kf.lon !== undefined ? kf.lon : this.engine.centerLon),
        zoom: clamp(Number(kf.zoom !== undefined ? kf.zoom : this.engine.zoom), 0.65, 2.6),
        separation: clamp(Number(kf.separation !== undefined ? kf.separation : this.engine.core.separationTarget), 0, 1),
        timelineYear: clamp(Number(kf.timelineYear !== undefined ? kf.timelineYear : this.engine.timelineYear), -9500, 2026),
        durationSec: clamp(Number(kf.durationSec) || 4.0, 1.0, 30.0)
      };
      this.keyframes.push(entry);
      return entry;
    }

    stepPresentation(dt) {
      if (!this.presentationPlaying || this.keyframes.length === 0) return null;
      this.presentationElapsed += dt;
      var totalDur = 0;
      for (var i = 0; i < this.keyframes.length; i++) totalDur += this.keyframes[i].durationSec;
      if (totalDur <= 0) return null;
      var t = this.presentationElapsed % totalDur;
      var acc = 0;
      var currIdx = 0;
      for (var k = 0; k < this.keyframes.length; k++) {
        if (t <= acc + this.keyframes[k].durationSec) {
          currIdx = k;
          break;
        }
        acc += this.keyframes[k].durationSec;
      }
      var curr = this.keyframes[currIdx];
      var next = this.keyframes[(currIdx + 1) % this.keyframes.length];
      var localU = smoothstep(0, 1, (t - acc) / curr.durationSec);

      this.engine.observatoryMode = curr.observatoryMode;
      this.engine.centerLat = curr.lat + (next.lat - curr.lat) * localU;
      var dLon = wrapLon(next.lon - curr.lon);
      this.engine.centerLon = wrapLon(curr.lon + dLon * localU);
      this.engine.zoom = curr.zoom + (next.zoom - curr.zoom) * localU;
      this.engine.core.separationTarget = curr.separation + (next.separation - curr.separation) * localU;
      this.engine.timelineYear = Math.round(curr.timelineYear + (next.timelineYear - curr.timelineYear) * localU);
      return curr;
    }

    exportProjectBundle() {
      this._assertInstitutionalUnlocked();
      return {
        bundleFormat: "PROVADIA_EYE_OF_ETERNITY_PROJECT_V1",
        exportedAtUtc: new Date().toISOString(),
        edition: this.engine.edition,
        sealHex: this.engine.core.generateAlignmentSeal(),
        fences: {
          personalSurveillance: "BLOCKED",
          privatePersonTracking: "BLOCKED",
          facialRecognition: "BLOCKED",
          militaryFeatures: "BLOCKED",
          offlineCore: "REQUIRED"
        },
        observatoryState: {
          observatoryMode: this.engine.observatoryMode,
          centerLat: this.engine.centerLat,
          centerLon: this.engine.centerLon,
          zoom: this.engine.zoom,
          timelineYear: this.engine.timelineYear,
          activeLayers: Object.assign({}, this.engine.activeLayers)
        },
        importedLayers: this.importedLayers,
        customObservatories: this.customObservatories,
        presentationKeyframes: this.keyframes,
        provenanceLedger: this.engine.provenance.getLedgerSnapshot("2026-12-04T00:00:00Z")
      };
    }

    exportStandaloneHtml() {
      var bundle = this.exportProjectBundle();
      var safeTitle = (this.engine.activeCustomObservatory ? this.engine.activeCustomObservatory.title : "Eye of Eternity Exported Observatory")
        .replace(/[<>&"]/g, "");
      var jsonStr = JSON.stringify(bundle, null, 2).replace(/<\//g, "<\\/");
      return [
        "<!DOCTYPE html>",
        "<html lang=\"en\"><head><meta charset=\"utf-8\">",
        "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">",
        "<title>" + safeTitle + " — Standalone Offline Observatory<" + "/title>",
        "<style>",
        "body{margin:0;background:#0D0B09;color:#F8F1DC;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;min-height:100vh}",
        "header{padding:14px 20px;border-bottom:1px solid rgba(218,175,55,0.35);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}",
        "canvas{width:100%;max-width:960px;height:520px;margin:16px auto;display:block;border:1px solid rgba(218,175,55,0.35);border-radius:12px;background:#13100C}",
        "pre{max-width:960px;margin:0 auto 24px;padding:14px;background:#17130E;border:1px solid rgba(218,175,55,0.25);border-radius:8px;overflow:auto;font-size:12px;color:#E7D7A7}",
        "<" + "/style><" + "/head><body>",
        "<header><strong>" + safeTitle + "</strong><span>Exported from #945 Eye of Eternity Institutional Suite ($2,499 USD) · 100% Offline</span><" + "/header>",
        "<canvas id=\"obsCanvas\" width=\"960\" height=\"520\"><" + "/canvas>",
        "<script id=\"projectBundle\" type=\"application/json\">" + jsonStr + "<" + "/script>",
        "<script>",
        "(function(){",
        "  var data = JSON.parse(document.getElementById('projectBundle').textContent);",
        "  var c = document.getElementById('obsCanvas'), ctx = c.getContext('2d'), rot = data.observatoryState.centerLon || 0;",
        "  var pts = [];",
        "  (data.importedLayers||[]).forEach(function(l){ (l.features||[]).forEach(function(f){ pts.push(f); }); });",
        "  (data.customObservatories||[]).forEach(function(o){ (o.beacons||[]).forEach(function(b){ pts.push(b); }); });",
        "  function draw(){",
        "    rot = (rot + 0.25) % 360;",
        "    ctx.clearRect(0,0,c.width,c.height);",
        "    var cx=c.width/2, cy=c.height/2, R=185;",
        "    ctx.strokeStyle='#D4AF37'; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(cx,cy,R*1.28,R*0.52,0.3,0,Math.PI*2); ctx.stroke();",
        "    var g=ctx.createRadialGradient(cx-40,cy-40,20,cx,cy,R); g.addColorStop(0,'#1D4E6E'); g.addColorStop(1,'#091522');",
        "    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fill();",
        "    pts.forEach(function(p){",
        "      var phi=p.lat*Math.PI/180, lam=(p.lon-rot)*Math.PI/180;",
        "      var z=Math.cos(phi)*Math.cos(lam);",
        "      if(z>0){ var x=cx+R*Math.cos(phi)*Math.sin(lam), y=cy-R*Math.sin(phi);",
        "        ctx.fillStyle='#FFD166'; ctx.beginPath(); ctx.arc(x,y,5,0,Math.PI*2); ctx.fill(); }",
        "    });",
        "    requestAnimationFrame(draw);",
        "  }",
        "  draw();",
        "})();",
        "<" + "/script><" + "/body><" + "/html>"
      ].join("\n");
    }
  }

  class EyeOfEternityEngine {
    constructor(options) {
      var opts = options || {};
      var edId = String(opts.editionId || "944");
      if (!PRODUCT_EDITIONS[edId]) {
        throw new Error("ERR_UNKNOWN_EDITION:" + edId);
      }
      this.edition = PRODUCT_EDITIONS[edId];
      this.naturalEarth = opts.naturalEarth || { countries: [] };
      this.earthLayers = JSON.parse(JSON.stringify(opts.earthLayers || { layers: {}, gistemp_annual_anomaly_c: [] }));
      this.provadiaAtlas = opts.provadiaAtlas || { worlds: [] };

      this.core = new LivingMechanismCore();
      this.provenance = new DatasetProvenanceRegistry(this.earthLayers, this.naturalEarth, this.provadiaAtlas);

      this.observatoryMode = opts.observatoryMode || "earth"; // "earth" | "provadia" | "custom"
      this.centerLat = opts.centerLat !== undefined ? Number(opts.centerLat) : 22.0;
      this.centerLon = opts.centerLon !== undefined ? Number(opts.centerLon) : 24.0;
      this.zoom = opts.zoom !== undefined ? Number(opts.zoom) : 1.0;
      this.autoRotate = opts.autoRotate !== undefined ? Boolean(opts.autoRotate) : true;
      this.spinSpeedDegPerSec = 5.5;
      this.timelineYear = 2026;
      this.timelineFilterEnabled = false;
      this.provadiaRingFilter = "ALL";
      this.qualityTier = "HIGH";

      this.activeLayers = {
        geography: true,
        ancient_civilizations: true,
        history: true,
        science: true,
        earthquakes: true,
        environmental_change: true
      };

      this.selectedItem = null;
      this.activePortalWorld = null;
      this.activeCustomObservatory = null;
      this.projectedInteractiveHits = [];

      this.institutional = new InstitutionalWorkbench(this);

      // Default rich populated selection on frame 1
      if (this.earthLayers.layers && this.earthLayers.layers.ancient_civilizations) {
        var firstAnc = this.earthLayers.layers.ancient_civilizations.features[1]; // Varna & Provadia-Solnitsata
        if (firstAnc) {
          this.selectedItem = {
            type: "earth_feature",
            feature: firstAnc,
            layerSource: this.earthLayers.layers.ancient_civilizations.source
          };
        }
      }
    }

    setEdition(editionId) {
      var id = String(editionId);
      if (!PRODUCT_EDITIONS[id]) {
        throw new Error("ERR_UNKNOWN_KEY:" + id);
      }
      this.edition = PRODUCT_EDITIONS[id];
      if (!this.edition.institutionalTools && this.observatoryMode === "custom") {
        this.observatoryMode = "earth";
      }
      return this.edition;
    }

    applyConfig(configObj) {
      EthicsFenceGuard.validateConfigKeys(configObj);
      EthicsFenceGuard.inspectObject(configObj, "engine_config");
      if (configObj.editionId !== undefined) this.setEdition(configObj.editionId);
      if (configObj.observatoryMode !== undefined) {
        if (["earth", "provadia", "custom"].indexOf(configObj.observatoryMode) === -1) {
          throw new Error("ERR_UNKNOWN_OBSERVATORY_MODE:" + configObj.observatoryMode);
        }
        this.observatoryMode = configObj.observatoryMode;
        this.activePortalWorld = null;
      }
      if (configObj.centerLat !== undefined) this.centerLat = clamp(Number(configObj.centerLat) || 0, -85, 85);
      if (configObj.centerLon !== undefined) this.centerLon = wrapLon(configObj.centerLon);
      if (configObj.zoom !== undefined) this.zoom = clamp(Number(configObj.zoom) || 1, 0.65, 2.6);
      if (configObj.autoRotate !== undefined) this.autoRotate = Boolean(configObj.autoRotate);
      if (configObj.spinSpeedDegPerSec !== undefined) this.spinSpeedDegPerSec = clamp(Number(configObj.spinSpeedDegPerSec) || 0, -45, 45);
      if (configObj.timelineYear !== undefined) this.timelineYear = clamp(Math.round(Number(configObj.timelineYear) || 2026), -9500, 2026);
      if (configObj.timelineFilterEnabled !== undefined) this.timelineFilterEnabled = Boolean(configObj.timelineFilterEnabled);
      if (configObj.coinPartingTarget !== undefined) this.core.coinPartingTarget = clamp(Number(configObj.coinPartingTarget), 0, 1);
      if (configObj.separationTarget !== undefined) this.core.separationTarget = clamp(Number(configObj.separationTarget), 0, 1);
      if (configObj.provadiaRingFilter !== undefined) this.provadiaRingFilter = String(configObj.provadiaRingFilter);
      if (configObj.qualityTier !== undefined) this.qualityTier = String(configObj.qualityTier);
      if (configObj.activeLayers && typeof configObj.activeLayers === "object") {
        var lKeys = Object.keys(configObj.activeLayers);
        for (var i = 0; i < lKeys.length; i++) {
          this.activeLayers[lKeys[i]] = Boolean(configObj.activeLayers[lKeys[i]]);
        }
      }
      return this.getSnapshot();
    }

    step(deltaSeconds) {
      if (this.institutional.presentationPlaying) {
        this.institutional.stepPresentation(clamp(Number(deltaSeconds) || 0, 0, 0.25));
      }
      var dLon = this.core.advance(deltaSeconds, this.spinSpeedDegPerSec, this.autoRotate && !this.core.inputLatches.pointerDown && !this.institutional.presentationPlaying);
      if (dLon !== 0) {
        this.centerLon = wrapLon(this.centerLon + dLon);
      }
    }

    projectLatLon(latDeg, lonDeg, radius, cx, cy) {
      var phi = latDeg * DEG2RAD;
      var phi0 = this.centerLat * DEG2RAD;
      var dLam = (lonDeg - this.centerLon) * DEG2RAD;

      var sinPhi = Math.sin(phi);
      var cosPhi = Math.cos(phi);
      var sinPhi0 = Math.sin(phi0);
      var cosPhi0 = Math.cos(phi0);
      var cosDLam = Math.cos(dLam);
      var sinDLam = Math.sin(dLam);

      var cosC = sinPhi0 * sinPhi + cosPhi0 * cosPhi * cosDLam;
      var x = radius * cosPhi * sinDLam;
      var y = -radius * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * cosDLam);
      return {
        x: cx + x,
        y: cy + y,
        z: cosC,
        visible: cosC > -0.02
      };
    }

    getVisibleFeatures() {
      var out = [];
      if (this.observatoryMode === "earth") {
        var layersObj = (this.earthLayers && this.earthLayers.layers) || {};
        var layerIds = Object.keys(layersObj);
        for (var i = 0; i < layerIds.length; i++) {
          var lid = layerIds[i];
          if (!this.activeLayers[lid]) continue;
          var layer = layersObj[lid];
          var feats = layer.features || [];
          for (var j = 0; j < feats.length; j++) {
            var ft = feats[j];
            if (this.timelineFilterEnabled && ft.year > this.timelineYear) continue;
            out.push({
              kind: "earth_feature",
              layerId: lid,
              color: layer.color || "#FFD166",
              layerSource: layer.source || "BUNDLED",
              data: ft
            });
          }
        }
      } else if (this.observatoryMode === "provadia") {
        var worlds = (this.provadiaAtlas && this.provadiaAtlas.worlds) || [];
        for (var w = 0; w < worlds.length; w++) {
          var world = worlds[w];
          if (this.provadiaRingFilter !== "ALL" && world.ring !== this.provadiaRingFilter) continue;
          out.push({
            kind: "provadia_world",
            color: world.color || "#FFD166",
            data: world
          });
        }
      } else if (this.observatoryMode === "custom" && this.activeCustomObservatory) {
        var b = this.activeCustomObservatory.beacons || [];
        for (var c = 0; c < b.length; c++) {
          out.push({
            kind: "custom_beacon",
            color: b[c].color || "#00F5D4",
            data: b[c]
          });
        }
      }
      return out;
    }

    enterWorldPortal(worldCode) {
      var worlds = (this.provadiaAtlas && this.provadiaAtlas.worlds) || [];
      for (var i = 0; i < worlds.length; i++) {
        if (worlds[i].code === worldCode) {
          this.observatoryMode = "provadia";
          this.activePortalWorld = worlds[i];
          this.centerLat = worlds[i].lat;
          this.centerLon = worlds[i].lon;
          this.selectedItem = { type: "portal_entered", world: worlds[i] };
          return worlds[i];
        }
      }
      throw new Error("ERR_UNKNOWN_WORLD_PORTAL:" + String(worldCode));
    }

    exitWorldPortal() {
      var prev = this.activePortalWorld;
      this.activePortalWorld = null;
      if (prev) {
        this.selectedItem = { type: "provadia_world", world: prev };
      }
      return prev;
    }

    getGistempAtTimeline() {
      var series = (this.earthLayers && this.earthLayers.gistemp_annual_anomaly_c) || [];
      if (series.length === 0) return { year: 2024, anomaly_c: 1.28 };
      var y = clamp(this.timelineYear, 1880, 2025);
      var best = series[0];
      for (var i = 0; i < series.length; i++) {
        if (Math.abs(series[i].year - y) <= Math.abs(best.year - y)) {
          best = series[i];
        }
      }
      return best;
    }

    getSnapshot() {
      var selectedLabel = "";
      if (this.selectedItem) {
        if (this.selectedItem.feature) selectedLabel = this.selectedItem.feature.name;
        else if (this.selectedItem.world) selectedLabel = this.selectedItem.world.code + " " + this.selectedItem.world.name;
        else if (this.selectedItem.country) selectedLabel = this.selectedItem.country.name;
        else if (this.selectedItem.stratum) selectedLabel = this.selectedItem.stratum.title;
      }
      return {
        edition: this.edition,
        observatoryMode: this.observatoryMode,
        centerLat: Number(this.centerLat.toFixed(4)),
        centerLon: Number(this.centerLon.toFixed(4)),
        zoom: Number(this.zoom.toFixed(4)),
        timelineYear: this.timelineYear,
        timelineFilterEnabled: this.timelineFilterEnabled,
        coinParting: Number(this.core.coinParting.toFixed(6)),
        separation: Number(this.core.separation.toFixed(6)),
        ringAngles: this.core.ringAngles.map(function (a) { return Number(a.toFixed(4)); }),
        strata: this.core.getStrataOffsets(),
        visibleFeatureCount: this.getVisibleFeatures().length,
        activePortalWorld: this.activePortalWorld,
        selectedLabel: selectedLabel,
        selectionContext: this.selectedItem,
        gistempCurrent: this.getGistempAtTimeline(),
        sealHex: this.core.sealHex
      };
    }

    /*
     * Deterministic 42.000-second choreography shared identically by:
     * 1) In-app "42s Walkthrough" button
     * 2) Offline 3840x2160 4K Evidence Plates & 42.000s 4K Film Renderer
     */
    evaluateWalkthroughAtTime(tSec) {
      var t = clamp(Number(tSec) || 0, 0, 42.0);
      this.autoRotate = false;
      this.activePortalWorld = null;

      if (t < 7.0) {
        // Act I (0.0s – 7.0s): PROVADIA Sovereign Coin Gate parts open and camera glides into the vault
        this.observatoryMode = "earth";
        this.core.coinParting = smoothstep(0.4, 6.2, t);
        this.core.coinPartingTarget = this.core.coinParting;
        this.core.separation = 0.0;
        this.core.separationTarget = 0.0;
        this.zoom = 0.78 + 0.28 * smoothstep(0.8, 6.8, t);
        this.centerLat = 24.0;
        this.centerLon = 10.0 + t * 4.5;
        this.timelineYear = 2026;
      } else if (t < 16.0) {
        // Act II (7.0s – 16.0s): Application 1 — The Earth Observatory across continents, ancient sites, seismic & climate layers
        var u2 = (t - 7.0) / 9.0;
        this.observatoryMode = "earth";
        this.core.coinParting = 1.0;
        this.core.separation = 0.0;
        this.zoom = 1.06 + 0.14 * Math.sin(u2 * Math.PI);
        this.centerLat = 24.0 - 16.0 * Math.sin(u2 * Math.PI * 1.2);
        this.centerLon = wrapLon(41.5 + u2 * 195.0);
        this.timelineYear = Math.round(-4569 + u2 * 6595);
      } else if (t < 27.0) {
        // Act III (16.0s – 27.0s): AI Surfer Signature — 6-Strata Separation, Inspection & Precision Reassembly
        this.observatoryMode = "earth";
        this.core.coinParting = 1.0;
        var sepUp = smoothstep(16.2, 19.8, t);
        var sepDown = 1.0 - smoothstep(23.6, 26.8, t);
        this.core.separation = sepUp * sepDown;
        this.core.separationTarget = this.core.separation;
        this.zoom = 1.06 - 0.14 * this.core.separation;
        this.centerLat = 22.0;
        this.centerLon = wrapLon(236.5 + (t - 16.0) * 8.5);
        this.timelineYear = 2024;
      } else if (t < 36.0) {
        // Act IV (27.0s – 36.0s): Application 2 — PROVADIA 28-World Observatory & Portal Approach
        var u4 = (t - 27.0) / 9.0;
        this.observatoryMode = "provadia";
        this.core.coinParting = 1.0;
        this.core.separation = 0.0;
        this.zoom = 1.0 + 0.34 * smoothstep(0.55, 0.98, u4);
        this.centerLat = 18.0 + 10.0 * Math.sin(u4 * Math.PI);
        this.centerLon = wrapLon(-30.0 + u4 * 145.0);
        if (t >= 33.4) {
          // Portal opening into W03 Celestial Observatory Vault
          this.activePortalWorld = (this.provadiaAtlas.worlds && this.provadiaAtlas.worlds[2]) || null;
        }
      } else {
        // Act V (36.0s – 42.0s): Grand Sovereign Reassembly & Harmonic Alignment Finale
        var u5 = (t - 36.0) / 6.0;
        this.activePortalWorld = null;
        this.observatoryMode = u5 < 0.45 ? "provadia" : "earth";
        this.core.coinParting = 1.0;
        this.core.separation = 0.0;
        this.zoom = 1.18 - 0.16 * smoothstep(0.0, 1.0, u5);
        this.centerLat = 26.0;
        this.centerLon = wrapLon(15.0 + u5 * 40.0);
        this.timelineYear = 2026;
      }

      this.core.ringAngles = [
        (t * 14.0) % 360,
        (24.0 - t * 9.5 + 3600) % 360,
        (-38.0 + t * 6.8 + 3600) % 360,
        (12.0 - t * 22.0 + 3600) % 360
      ];
      return this.getSnapshot();
    }

    /*
     * Interactive 2D/3D Hybrid Canvas Viewport Renderer
     * Renders the complete Ancient Astronomical Mechanism, 177-country Earth Globe / 28-World PROVADIA Globe,
     * 6-Strata Separation with Leader Lines, PROVADIA Coin Parting Gate, and Diegetic Brass Price Plaque.
     */
    renderViewport(ctx, width, height, options) {
      if (!ctx) return;
      var opts = options || {};
      var hideText = Boolean(opts.zeroText);
      var w = width;
      var h = height;
      var cx = w * 0.5;
      var cy = h * 0.44;
      var minDim = Math.min(w, h);
      var strata = this.core.getStrataOffsets();
      var sepScale = minDim * 0.22;

      ctx.save();
      ctx.clearRect(0, 0, w, h);

      // 1. Dark Obsidian & Gold Vault Studio Stage
      var stageGrad = ctx.createRadialGradient(cx, cy * 0.92, minDim * 0.05, cx, cy, Math.max(w, h) * 0.72);
      stageGrad.addColorStop(0, "#292016");
      stageGrad.addColorStop(0.48, "#15110D");
      stageGrad.addColorStop(1, "#090706");
      ctx.fillStyle = stageGrad;
      ctx.fillRect(0, 0, w, h);

      // Deterministic Celestial Starfield
      for (var s = 0; s < 110; s++) {
        var sx = ((s * 7919 + 104729) % 10000) / 10000 * w;
        var sy = ((s * 6271 + 51407) % 10000) / 10000 * h * 0.88;
        var tw = 0.22 + 0.45 * Math.abs(Math.sin(this.core.simTime * 0.9 + s));
        ctx.fillStyle = s % 5 === 0 ? "rgba(255,218,128," + tw.toFixed(3) + ")" : "rgba(220,235,255," + (tw * 0.75).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, (s % 3 === 0 ? 1.6 : 0.95) * (minDim / 720), 0, Math.PI * 2);
        ctx.fill();
      }

      // If inside a PROVADIA World Portal Chamber, render architectural sanctuary view
      if (this.activePortalWorld) {
        this._renderWorldPortalChamber(ctx, w, h, this.activePortalWorld, hideText);
        ctx.restore();
        return;
      }

      var baseR = minDim * 0.250 * this.zoom;
      var s1x = cx + strata[0].offsetX * sepScale;
      var s1y = cy + strata[0].offsetY * sepScale;
      var s2x = cx + strata[1].offsetX * sepScale;
      var s2y = cy + strata[1].offsetY * sepScale;
      var s3x = cx + strata[2].offsetX * sepScale;
      var s3y = cy + strata[2].offsetY * sepScale;
      var s4x = cx + strata[3].offsetX * sepScale;
      var s4y = cy + strata[3].offsetY * sepScale;
      var s5x = cx + strata[4].offsetX * sepScale;
      var s5y = cy + strata[4].offsetY * sepScale;
      var s6x = cx + strata[5].offsetX * sepScale;
      var s6y = cy + strata[5].offsetY * sepScale;


      // 3. Back Halves of Armillary Rings (Stratum II & V)
      this._renderArmillaryArc(ctx, s1x, s1y, baseR * 1.36, baseR * 1.36, 0, Math.PI, Math.PI * 2, "#B88928", 4.5, true);
      this._renderArmillaryArc(ctx, s2x, s2y, baseR * 1.24, baseR * 0.48, this.core.ringAngles[0] * DEG2RAD * 0.25, Math.PI, Math.PI * 2, "#E0AA3E", 3.4, true);
      this._renderArmillaryArc(ctx, s2x, s2y, baseR * 1.16, baseR * 0.66, -0.45 + this.core.ringAngles[1] * DEG2RAD * 0.18, Math.PI, Math.PI * 2, "#C9962B", 2.8, false);
      this._renderArmillaryArc(ctx, s5x, s5y, baseR * 1.30, baseR * 0.36, 0.22, Math.PI, Math.PI * 2, "#C77DFF", 2.6, true);

      // 4. Planetary Core Globe (Stratum III)
      this._renderCoreGlobe(ctx, s3x, s3y, baseR);

      // 5. Tectonic, Seismic & Environmental Mantle (Stratum IV)
      this.projectedInteractiveHits = [];
      this._renderDataMantle(ctx, s4x, s4y, baseR * 1.02, minDim, hideText);

      // 6. Front Halves of Armillary Rings & Precession Gears (Stratum I, II, V, VI)
      this._renderArmillaryArc(ctx, s5x, s5y, baseR * 1.30, baseR * 0.36, 0.22, 0, Math.PI, "#E0B0FF", 3.0, true);
      this._renderArmillaryArc(ctx, s2x, s2y, baseR * 1.16, baseR * 0.66, -0.45 + this.core.ringAngles[1] * DEG2RAD * 0.18, 0, Math.PI, "#F4C430", 3.2, false);
      this._renderArmillaryArc(ctx, s2x, s2y, baseR * 1.24, baseR * 0.48, this.core.ringAngles[0] * DEG2RAD * 0.25, 0, Math.PI, "#FFE17D", 3.8, true);
      this._renderArmillaryArc(ctx, s1x, s1y, baseR * 1.36, baseR * 1.36, 0, 0, Math.PI, "#FFD166", 4.8, true);

      // Epicycle Precession Gears on Stratum II
      this._renderGear(ctx, s2x - baseR * 1.20, s2y - baseR * 0.18, baseR * 0.11, 14, this.core.ringAngles[3] * DEG2RAD, "#F4C430");
      this._renderGear(ctx, s2x + baseR * 1.20, s2y + baseR * 0.18, baseR * 0.09, 12, -this.core.ringAngles[3] * DEG2RAD * 1.2, "#E0AA3E");

      // Foreground Carved Obsidian & Gold Pedestal + Diegetic Brass Price Face (Stratum VI)
      this._renderPedestalAndPriceFace(ctx, s6x, Math.min(h * 0.89, cy + baseR * 1.42 + strata[5].offsetY * sepScale * 0.30), baseR, minDim, hideText);

      // Crystal Prime Reticle Lens (Stratum VI)
      if (this.core.separation > 0.03) {
        ctx.save();
        ctx.strokeStyle = "rgba(144, 224, 239, 0.72)";
        ctx.lineWidth = Math.max(1.5, minDim * 0.0025);
        ctx.beginPath();
        ctx.arc(s6x, s6y - baseR * 0.15, baseR * 0.26, 0, Math.PI * 2);
        ctx.stroke();
        var lensFill = ctx.createRadialGradient(s6x - 8, s6y - baseR * 0.18, 2, s6x, s6y - baseR * 0.15, baseR * 0.26);
        lensFill.addColorStop(0, "rgba(220, 250, 255, 0.28)");
        lensFill.addColorStop(1, "rgba(6, 214, 160, 0.05)");
        ctx.fillStyle = lensFill;
        ctx.fill();
        ctx.restore();
      }

      // 7. AI Surfer Separation Leader Lines & Diegetic Plaques
      if (this.core.separation > 0.08) {
        this._renderSeparationPlaques(ctx, w, h, strata, [
          [s1x - baseR * 0.95, s1y],
          [s2x - baseR * 0.75, s2y - baseR * 0.25],
          [s3x, s3y],
          [s4x + baseR * 0.65, s4y - baseR * 0.20],
          [s5x + baseR * 0.85, s5y + baseR * 0.12],
          [s6x, s6y + baseR * 0.55]
        ], minDim, hideText);
      }

      // 8. Sculpted 24k Gold PROVADIA Sovereign Coin Gate (parts open as coinParting -> 1.0)
      if (this.core.coinParting < 0.995) {
        this._renderCoinGate(ctx, w, h, cx, cy, minDim, this.core.coinParting, hideText);
      }

      ctx.restore();
    }

    _renderCoreGlobe(ctx, cx, cy, r) {
      ctx.save();

      // Atmospheric Outer Halo
      var haloColor = this.observatoryMode === "provadia"
        ? "rgba(255, 209, 102, 0.26)"
        : this.observatoryMode === "custom"
          ? "rgba(0, 245, 212, 0.25)"
          : "rgba(76, 201, 240, 0.28)";
      var halo = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.16);
      halo.addColorStop(0, haloColor);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.16, 0, Math.PI * 2);
      ctx.fill();

      // Clip to Globe Sphere
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Sphere Ocean / Celestial Base
      var oceanGrad = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.08, cx, cy, r * 1.05);
      if (this.observatoryMode === "provadia") {
        oceanGrad.addColorStop(0, "#243B6B");
        oceanGrad.addColorStop(0.55, "#111D3B");
        oceanGrad.addColorStop(1, "#070B18");
      } else if (this.observatoryMode === "custom" && this.activeCustomObservatory) {
        oceanGrad.addColorStop(0, this.activeCustomObservatory.oceanColor);
        oceanGrad.addColorStop(1, "#060B12");
      } else {
        oceanGrad.addColorStop(0, "#194A7A");
        oceanGrad.addColorStop(0.58, "#0C2847");
        oceanGrad.addColorStop(1, "#051121");
      }
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // NASA GISTEMP Zonal Thermal Bands when environmental_change layer is on in Earth mode
      if (this.observatoryMode === "earth" && this.activeLayers.environmental_change) {
        var gist = this.getGistempAtTimeline();
        var heatAlpha = clamp((gist.anomaly_c + 0.3) / 2.2, 0.04, 0.32);
        var thermGrad = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
        thermGrad.addColorStop(0, "rgba(255, 94, 62, " + (heatAlpha * 1.25).toFixed(3) + ")");
        thermGrad.addColorStop(0.5, "rgba(255, 168, 38, " + (heatAlpha * 0.65).toFixed(3) + ")");
        thermGrad.addColorStop(1, "rgba(255, 120, 50, " + (heatAlpha * 0.85).toFixed(3) + ")");
        ctx.fillStyle = thermGrad;
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }

      // Graticule (Lat/Lon Parallels & Meridians)
      ctx.strokeStyle = this.observatoryMode === "provadia" ? "rgba(244, 196, 48, 0.18)" : "rgba(144, 224, 239, 0.15)";
      ctx.lineWidth = Math.max(0.7, r * 0.004);
      for (var lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        var started = false;
        for (var lon = -180; lon <= 180; lon += 8) {
          var p = this.projectLatLon(lat, lon, r, cx, cy);
          if (p.visible) {
            if (!started) { ctx.moveTo(p.x, p.y); started = true; }
            else ctx.lineTo(p.x, p.y);
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (var mLon = -150; mLon <= 180; mLon += 30) {
        ctx.beginPath();
        var mStart = false;
        for (var mLat = -80; mLat <= 80; mLat += 8) {
          var mp = this.projectLatLon(mLat, mLon, r, cx, cy);
          if (mp.visible) {
            if (!mStart) { ctx.moveTo(mp.x, mp.y); mStart = true; }
            else ctx.lineTo(mp.x, mp.y);
          } else {
            mStart = false;
          }
        }
        ctx.stroke();
      }

      // Mode-Specific Planetary Surface
      if (this.observatoryMode === "earth" || this.observatoryMode === "custom") {
        var countries = (this.naturalEarth && this.naturalEarth.countries) || [];
        var customLand = this.observatoryMode === "custom" && this.activeCustomObservatory ? this.activeCustomObservatory.landColor : null;
        for (var c = 0; c < countries.length; c++) {
          var country = countries[c];
          var centerPt = this.projectLatLon(country.lat, country.lon, r, cx, cy);
          if (centerPt.z < -0.35) continue; // Fast hemisphere cull

          var isSelectedCountry = this.selectedItem && this.selectedItem.country && this.selectedItem.country.id === country.id;
          ctx.fillStyle = isSelectedCountry
            ? "rgba(255, 214, 102, 0.78)"
            : customLand
              ? customLand
              : "#2A5C48";
          ctx.strokeStyle = isSelectedCountry ? "#FFF3B0" : "rgba(218, 196, 128, 0.46)";
          ctx.lineWidth = Math.max(0.65, r * 0.0042);

          var rings = country.rings || [];
          for (var ri = 0; ri < rings.length; ri++) {
            var ring = rings[ri];
            ctx.beginPath();
            var visCount = 0;
            for (var pi = 0; pi < ring.length; pi++) {
              var gp = this.projectLatLon(ring[pi][1], ring[pi][0], r, cx, cy);
              if (gp.z > -0.08) visCount++;
              if (pi === 0) ctx.moveTo(gp.x, gp.y);
              else ctx.lineTo(gp.x, gp.y);
            }
            if (visCount >= 2) {
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          }
        }
      } else if (this.observatoryMode === "provadia") {
        // PROVADIA 28-World Geodesic Orbital Bridges across the Celestial Sphere
        var worlds = (this.provadiaAtlas && this.provadiaAtlas.worlds) || [];
        ctx.strokeStyle = "rgba(255, 209, 102, 0.38)";
        ctx.lineWidth = Math.max(1.1, r * 0.006);
        for (var wi = 0; wi < worlds.length; wi++) {
          var wA = worlds[wi];
          var wB = worlds[(wi + 1) % worlds.length];
          var pA = this.projectLatLon(wA.lat, wA.lon, r, cx, cy);
          var pB = this.projectLatLon(wB.lat, wB.lon, r, cx, cy);
          if (pA.visible && pB.visible) {
            ctx.beginPath();
            ctx.moveTo(pA.x, pA.y);
            ctx.quadraticCurveTo((pA.x + pB.x) * 0.5, (pA.y + pB.y) * 0.5 - r * 0.06, pB.x, pB.y);
            ctx.stroke();
          }
        }
      }

      // Day/Night Specular & Rim Lighting Shade
      var shade = ctx.createRadialGradient(cx - r * 0.36, cy - r * 0.36, r * 0.1, cx + r * 0.25, cy + r * 0.25, r * 1.15);
      shade.addColorStop(0, "rgba(255, 248, 220, 0.16)");
      shade.addColorStop(0.62, "rgba(0, 0, 0, 0.05)");
      shade.addColorStop(1, "rgba(2, 4, 10, 0.68)");
      ctx.fillStyle = shade;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Gold Rim Ring on Sphere
      ctx.strokeStyle = "rgba(244, 196, 48, 0.52)";
      ctx.lineWidth = Math.max(1.4, r * 0.008);
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }

    _renderDataMantle(ctx, cx, cy, r, minDim, hideText) {
      var items = this.getVisibleFeatures();
      var pulse = 0.5 + 0.5 * Math.sin(this.core.simTime * 3.5);
      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var d = item.data;
        var pt = this.projectLatLon(d.lat, d.lon, r, cx, cy);
        if (!pt.visible) continue;

        var pinScale = clamp(minDim / 780, 0.7, 2.8);
        var baseDot = (item.kind === "provadia_world" ? 6.4 : 4.8) * pinScale;

        // Seismic ripple rings for earthquakes
        if (item.layerId === "earthquakes") {
          var magScale = ((d.mag || 8.5) - 8.2) * 10 * pinScale;
          ctx.strokeStyle = "rgba(255, 89, 94, " + (0.72 - pulse * 0.45).toFixed(3) + ")";
          ctx.lineWidth = 1.6 * pinScale;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, baseDot + magScale * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Portal Halo for PROVADIA 28 Worlds
        if (item.kind === "provadia_world") {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = 1.8 * pinScale;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, baseDot * (1.45 + 0.25 * pulse), 0, Math.PI * 2);
          ctx.stroke();
        }

        var isSel =
          (this.selectedItem && this.selectedItem.feature && this.selectedItem.feature.id === d.id) ||
          (this.selectedItem && this.selectedItem.world && this.selectedItem.world.code === d.code);

        if (isSel) {
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 2.2 * pinScale;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, baseDot * 2.2, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, baseDot, 0, Math.PI * 2);
        ctx.fill();

        if (!hideText && (isSel || item.kind === "provadia_world")) {
          ctx.font = "600 " + Math.round(10.5 * pinScale) + "px system-ui, -apple-system, sans-serif";
          ctx.fillStyle = "#FFF7DC";
          var tag = item.kind === "provadia_world" ? d.code : d.name.split(" ")[0];
          ctx.fillText(tag, pt.x + baseDot + 4 * pinScale, pt.y + 3.5 * pinScale);
        }

        this.projectedInteractiveHits.push({
          x: pt.x,
          y: pt.y,
          radius: Math.max(14, baseDot * 2.4),
          item: item
        });
      }
    }

    _renderArmillaryArc(ctx, cx, cy, rx, ry, tiltRad, startAng, endAng, color, widthPx, withTicks) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tiltRad);
      ctx.strokeStyle = color;
      ctx.lineWidth = widthPx * clamp(Math.min(cx, cy) / 360, 0.75, 2.8);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, startAng, endAng);
      ctx.stroke();

      if (withTicks) {
        ctx.lineWidth = Math.max(1, widthPx * 0.35);
        for (var deg = Math.ceil(startAng * RAD2DEG / 15) * 15; deg <= endAng * RAD2DEG; deg += 15) {
          var a = deg * DEG2RAD;
          var x1 = Math.cos(a) * rx * 0.965;
          var y1 = Math.sin(a) * ry * 0.965;
          var x2 = Math.cos(a) * rx * 1.025;
          var y2 = Math.sin(a) * ry * 1.025;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    _renderGear(ctx, cx, cy, radius, teeth, angleRad, color) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angleRad);
      ctx.strokeStyle = color;
      ctx.fillStyle = "rgba(38, 28, 14, 0.88)";
      ctx.lineWidth = Math.max(1.4, radius * 0.12);
      ctx.beginPath();
      for (var i = 0; i < teeth * 2; i++) {
        var r = i % 2 === 0 ? radius * 1.16 : radius * 0.90;
        var a = (i / (teeth * 2)) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    _renderPedestalAndPriceFace(ctx, cx, py, baseR, minDim, hideText) {
      ctx.save();
      var pw = Math.min(ctx.canvas.width * 0.78, baseR * 2.05);
      var ph = Math.max(36, baseR * 0.33);

      // Vertical Golden Cradle Support Stanchion linking Outer Horizon Ring to Pedestal
      ctx.strokeStyle = "#E5B94C";
      ctx.lineWidth = Math.max(3, minDim * 0.006);
      ctx.beginPath();
      ctx.moveTo(cx, py - ph * 0.85);
      ctx.lineTo(cx, py - ph * 0.46);
      ctx.stroke();

      // Obsidian & Gold Stepped Base
      var pedGrad = ctx.createLinearGradient(cx - pw * 0.5, py - ph * 0.5, cx + pw * 0.5, py + ph * 0.6);
      pedGrad.addColorStop(0, "#3D2E16");
      pedGrad.addColorStop(0.5, "#19130D");
      pedGrad.addColorStop(1, "#3A2B14");
      ctx.fillStyle = pedGrad;
      ctx.strokeStyle = "#F4C430";
      ctx.lineWidth = Math.max(1.8, minDim * 0.003);

      ctx.beginPath();
      ctx.moveTo(cx - pw * 0.46, py - ph * 0.48);
      ctx.lineTo(cx + pw * 0.46, py - ph * 0.48);
      ctx.lineTo(cx + pw * 0.53, py + ph * 0.52);
      ctx.lineTo(cx - pw * 0.53, py + ph * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Engraved 24k Gold Plaque on Instrument Face
      var plaqueW = pw * 0.88;
      var plaqueH = ph * 0.74;
      var plaqueGrad = ctx.createLinearGradient(cx - plaqueW * 0.5, py - plaqueH * 0.5, cx + plaqueW * 0.5, py + plaqueH * 0.5);
      plaqueGrad.addColorStop(0, "#C49114");
      plaqueGrad.addColorStop(0.5, "#FFE799");
      plaqueGrad.addColorStop(1, "#A6770B");
      ctx.fillStyle = plaqueGrad;
      ctx.fillRect(cx - plaqueW * 0.5, py - plaqueH * 0.36, plaqueW, plaqueH);
      ctx.strokeStyle = "#5C3D04";
      ctx.lineWidth = Math.max(1, minDim * 0.0018);
      ctx.strokeRect(cx - plaqueW * 0.5, py - plaqueH * 0.36, plaqueW, plaqueH);

      if (!hideText) {
        ctx.fillStyle = "#1C1102";
        ctx.textAlign = "center";
        ctx.font = "800 " + Math.max(9, Math.round(plaqueH * 0.34)) + "px system-ui, -apple-system, sans-serif";
        ctx.fillText(
          this.edition.sku + " " + this.edition.title.toUpperCase() + " — " + this.edition.priceDisplay,
          cx,
          py + plaqueH * 0.02,
          plaqueW * 0.94
        );
        ctx.font = "700 " + Math.max(8, Math.round(plaqueH * 0.23)) + "px system-ui, -apple-system, sans-serif";
        ctx.fillText(
          "STATUS: " + this.edition.status + " · PURCHASING: " + this.edition.purchasing,
          cx,
          py + plaqueH * 0.28,
          plaqueW * 0.92
        );
      }
      ctx.restore();
    }

    _renderSeparationPlaques(ctx, w, h, strata, anchors, minDim, hideText) {
      ctx.save();
      var alpha = smoothstep(0.08, 0.45, this.core.separation);
      ctx.globalAlpha = alpha;
      var scale = clamp(minDim / 760, 0.68, 2.6);

      var plaqueBoxes = [
        [w * 0.05, h * 0.14],
        [w * 0.05, h * 0.34],
        [w * 0.05, h * 0.56],
        [w * 0.73, h * 0.14],
        [w * 0.73, h * 0.36],
        [w * 0.73, h * 0.58]
      ];
      var boxW = w * 0.22;
      var boxH = Math.max(38, 48 * scale);

      for (var i = 0; i < strata.length; i++) {
        var st = strata[i];
        var anc = anchors[i];
        var bx = plaqueBoxes[i][0];
        var by = plaqueBoxes[i][1];
        var targetX = i < 3 ? bx + boxW : bx;
        var targetY = by + boxH * 0.5;

        // Thin Golden Leader Line on 2D Canvas (zero SVG xmlns)
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 1.5 * scale;
        ctx.beginPath();
        ctx.moveTo(anc[0], anc[1]);
        ctx.lineTo((anc[0] + targetX) * 0.5, targetY);
        ctx.lineTo(targetX, targetY);
        ctx.stroke();

        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.arc(anc[0], anc[1], 3.5 * scale, 0, Math.PI * 2);
        ctx.fill();

        // Glowing Parchment / Obsidian Plaque
        var pGrad = ctx.createLinearGradient(bx, by, bx + boxW, by + boxH);
        pGrad.addColorStop(0, "rgba(44, 34, 20, 0.90)");
        pGrad.addColorStop(1, "rgba(22, 17, 11, 0.92)");
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = "rgba(244, 196, 48, 0.72)";
        ctx.lineWidth = 1.3 * scale;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeRect(bx, by, boxW, boxH);

        if (!hideText) {
          ctx.fillStyle = "#FFE599";
          ctx.font = "700 " + Math.max(9, Math.round(11 * scale)) + "px system-ui, -apple-system, sans-serif";
          ctx.fillText(st.shortTitle, bx + 8 * scale, by + 17 * scale);
          ctx.fillStyle = "#E8DEC8";
          ctx.font = "400 " + Math.max(8, Math.round(9.5 * scale)) + "px system-ui, -apple-system, sans-serif";
          var clipExp = st.explanation.length > 56 ? st.explanation.slice(0, 54) + "…" : st.explanation;
          ctx.fillText(clipExp, bx + 8 * scale, by + 33 * scale);
        }
      }
      ctx.restore();
    }

    _renderCoinGate(ctx, w, h, cx, cy, minDim, parting, hideText) {
      var coinR = minDim * 0.42;
      var shift = parting * (w * 0.56);

      // Volumetric Golden Seam Light pouring through the opening
      var seamAlpha = (1.0 - parting) * 0.72;
      if (seamAlpha > 0.01) {
        var seamGrad = ctx.createRadialGradient(cx, cy, coinR * 0.05, cx, cy, coinR * 1.45);
        seamGrad.addColorStop(0, "rgba(255, 240, 175, " + seamAlpha.toFixed(3) + ")");
        seamGrad.addColorStop(0.45, "rgba(244, 180, 40, " + (seamAlpha * 0.45).toFixed(3) + ")");
        seamGrad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = seamGrad;
        ctx.fillRect(0, 0, w, h);
      }

      var halves = [-1, 1];
      for (var hi = 0; hi < 2; hi++) {
        var side = halves[hi];
        ctx.save();
        ctx.beginPath();
        if (side < 0) {
          ctx.rect(0, 0, cx - shift, h);
        } else {
          ctx.rect(cx + shift, 0, w - (cx + shift), h);
        }
        ctx.clip();

        var coinCenterX = cx + side * shift;
        // Outer Vault Door Backing
        ctx.fillStyle = "rgba(15, 12, 9, 0.94)";
        ctx.fillRect(0, 0, w, h);

        // Sculpted 24k Gold Coin Relief
        var cGrad = ctx.createRadialGradient(coinCenterX - coinR * 0.2, cy - coinR * 0.2, coinR * 0.06, coinCenterX, cy, coinR);
        cGrad.addColorStop(0, "#FFF1AD");
        cGrad.addColorStop(0.45, "#E0A82E");
        cGrad.addColorStop(0.85, "#9A6B12");
        cGrad.addColorStop(1, "#5C3D07");
        ctx.fillStyle = cGrad;
        ctx.beginPath();
        ctx.arc(coinCenterX, cy, coinR, 0, Math.PI * 2);
        ctx.fill();

        // Concentric Engraved Rings & 28 World Stars
        ctx.strokeStyle = "#FFF5CC";
        ctx.lineWidth = Math.max(2, coinR * 0.018);
        ctx.beginPath();
        ctx.arc(coinCenterX, cy, coinR * 0.90, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(coinCenterX, cy, coinR * 0.62, 0, Math.PI * 2);
        ctx.stroke();

        for (var st = 0; st < 28; st++) {
          var sa = (st / 28) * Math.PI * 2;
          var sx = coinCenterX + Math.cos(sa) * coinR * 0.76;
          var sy = cy + Math.sin(sa) * coinR * 0.76;
          ctx.fillStyle = "#FFF7D6";
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(2.2, coinR * 0.016), 0, Math.PI * 2);
          ctx.fill();
        }

        // Central Sun-burst Filigree Rays
        ctx.strokeStyle = "rgba(92, 61, 7, 0.75)";
        ctx.lineWidth = Math.max(1.5, coinR * 0.01);
        for (var ray = 0; ray < 24; ray++) {
          var ra = (ray / 24) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(coinCenterX + Math.cos(ra) * coinR * 0.16, cy + Math.sin(ra) * coinR * 0.16);
          ctx.lineTo(coinCenterX + Math.cos(ra) * coinR * 0.56, cy + Math.sin(ra) * coinR * 0.56);
          ctx.stroke();
        }

        if (!hideText) {
          ctx.fillStyle = "#3A2302";
          ctx.textAlign = "center";
          ctx.font = "800 " + Math.max(12, Math.round(coinR * 0.09)) + "px system-ui, -apple-system, sans-serif";
          ctx.fillText("PROVADIA", coinCenterX, cy - coinR * 0.04);
          ctx.font = "700 " + Math.max(9, Math.round(coinR * 0.052)) + "px system-ui, -apple-system, sans-serif";
          ctx.fillText("EYE OF ETERNITY", coinCenterX, cy + coinR * 0.07);
        }

        ctx.restore();
      }
    }

    _renderWorldPortalChamber(ctx, w, h, world, hideText) {
      var cx = w * 0.5;
      var cy = h * 0.38;
      var minDim = Math.min(w, h);

      // Luminous Spinning Golden Portal Rings
      for (var ring = 3; ring >= 1; ring--) {
        var rr = minDim * (0.14 + ring * 0.052);
        ctx.strokeStyle = ring === 2 ? world.color : "#FFD166";
        ctx.lineWidth = (5 - ring) * (minDim / 520);
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Architectural Colonnade Silhouette inside Portal
      var portalGrad = ctx.createRadialGradient(cx, cy, minDim * 0.03, cx, cy, minDim * 0.19);
      portalGrad.addColorStop(0, "rgba(255, 244, 198, 0.48)");
      portalGrad.addColorStop(0.55, "rgba(38, 60, 98, 0.80)");
      portalGrad.addColorStop(1, "rgba(12, 16, 28, 0.96)");
      ctx.fillStyle = portalGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.19, 0, Math.PI * 2);
      ctx.fill();

      // Monumental Golden Columns & Dome inside the World Sanctuary
      ctx.fillStyle = "#E8BC48";
      var colOffsets = [-0.10, -0.05, 0.05, 0.10];
      for (var ci = 0; ci < colOffsets.length; ci++) {
        var colX = cx + colOffsets[ci] * minDim;
        ctx.fillRect(colX - minDim * 0.008, cy - minDim * 0.035, minDim * 0.016, minDim * 0.125);
      }
      ctx.beginPath();
      ctx.arc(cx, cy - minDim * 0.035, minDim * 0.088, Math.PI, 0, false);
      ctx.fill();

      if (!hideText) {
        ctx.fillStyle = "#FFF6D6";
        ctx.textAlign = "center";
        ctx.font = "800 " + Math.max(13, Math.round(minDim * 0.026)) + "px system-ui, -apple-system, sans-serif";
        ctx.fillText(world.code + " · " + world.name.toUpperCase(), cx, cy + minDim * 0.355);
        ctx.fillStyle = "#FFD166";
        ctx.font = "600 " + Math.max(10, Math.round(minDim * 0.018)) + "px system-ui, -apple-system, sans-serif";
        ctx.fillText("PUBLIC LANDMARK: " + world.public_building + "  |  PORTAL URI: " + world.portal_route, cx, cy + minDim * 0.398);
      }

      this._renderPedestalAndPriceFace(ctx, cx, h * 0.90, minDim * 0.24, minDim, hideText);
    }

    pickAtCanvasPoint(px, py) {
      for (var i = this.projectedInteractiveHits.length - 1; i >= 0; i--) {
        var hit = this.projectedInteractiveHits[i];
        var d = Math.hypot(px - hit.x, py - hit.y);
        if (d <= hit.radius) {
          if (hit.item.kind === "provadia_world") {
            this.selectedItem = { type: "provadia_world", world: hit.item.data };
          } else {
            this.selectedItem = {
              type: "earth_feature",
              feature: hit.item.data,
              layerSource: hit.item.layerSource
            };
          }
          return this.selectedItem;
        }
      }
      return null;
    }
  }

  return {
    PRODUCT_EDITIONS: PRODUCT_EDITIONS,
    STRATA_DEFINITIONS: STRATA_DEFINITIONS,
    EthicsFenceGuard: EthicsFenceGuard,
    LivingMechanismCore: LivingMechanismCore,
    DatasetProvenanceRegistry: DatasetProvenanceRegistry,
    InstitutionalWorkbench: InstitutionalWorkbench,
    EyeOfEternityEngine: EyeOfEternityEngine
  };
});
