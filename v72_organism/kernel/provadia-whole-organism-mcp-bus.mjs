// PROVADIA v72.0.0 — Whole-Organism MCP Tool-Execution Bus
// Unites ALL 11 Deep Algorithmic Worker Lanes (Lanes 1-8 + Section 12 Lane 9 Aerospace 400 +
// Section 13 Lane 10 Architecture/Civil 500 + Section 14 Lane 11 Auto/EV/Rail 500) + All 51 Core Systems
// + 10,016-Bit Continual-Learning HDC Connectome + RFC-6962 Replay Journal + Hybrid Dense/BM25 RRF RAG
// + File 318 5-Role MoA Default-Reject Self-Verifier.
// Zero 1-line stubs | Zero floating-point financial drift | Strict Car Steering-Wheel boundaries.
// A PROVADIA Production.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as Lane1 from '../lanes/lane1_evolution/index.mjs';
import * as Lane2 from '../lanes/lane2_hexa_alphabet/index.mjs';
import * as Lane3 from '../lanes/lane3_core_1_142/index.mjs';
import * as Lane4 from '../lanes/lane4_nonweb3_enterprise/index.mjs';
import * as Lane5 from '../lanes/lane5_pure_web3/index.mjs';
import * as Lane6 from '../lanes/lane6_decacorn_hyperscale_176_203/index.mjs';
import * as Lane7 from '../lanes/lane7_titan_crown_204_221/index.mjs';
import * as Lane8 from '../lanes/lane8_council_coco_connectome/index.mjs';
import * as Lane9 from '../lanes/lane9_aerospace_400/index.mjs';
import * as Lane10 from '../lanes/lane10_architecture_500/index.mjs';
import * as Lane11 from '../lanes/lane11_auto_rail_500/index.mjs';
import * as Lane12 from '../lanes/lane12_energy_500/index.mjs';
import * as Lane13 from '../lanes/lane13_biotech_500/index.mjs';
import * as Lane14 from '../lanes/lane14_maritime_500/index.mjs';
import * as Lane15 from '../lanes/lane15_quantum_500/index.mjs';
import * as Lane16 from '../lanes/lane16_agri_water_500/index.mjs';
import * as Lane17 from '../lanes/lane17_telecom_sat_500/index.mjs';
import * as Lane18 from '../lanes/lane18_hyper_3d4d_400/index.mjs';
import * as Lane19 from '../lanes/lane19_cyber_soc_700/index.mjs';
import * as Lane20 from '../lanes/lane20_semi_eda_700/index.mjs';
import * as Lane21 from '../lanes/lane21_erp_crm_bi_700/index.mjs';
import * as Lane22 from '../lanes/lane22_insure_cat_500/index.mjs';
import * as Lane23 from '../lanes/lane23_robot_mes_500/index.mjs';
import * as Lane24 from '../lanes/lane24_supply_cold_500/index.mjs';
import * as Lane25 from '../lanes/lane25_mining_geo_500/index.mjs';
import * as Lane26 from '../lanes/lane26_health_ops_500/index.mjs';
import * as Lane27 from '../lanes/lane27_legal_tax_500/index.mjs';
import * as Lane28 from '../lanes/lane28_ai_factory_700/index.mjs';
import * as Lane28Runtime from '../lanes/lane28_ai_factory_700/node_runtime.mjs';
import * as Lane29 from '../lanes/lane29_spatial_audio_8d_500/index.mjs';
import * as Lane30 from '../lanes/lane30_omni_robotics_100/index.mjs';
import * as Lane31 from '../lanes/lane31_centaur_billion_100/index.mjs';
import * as VisionDock from '../vision/index.mjs';
import * as VoiceDock from '../voice/index.mjs';
import * as RlvrDock from '../rlvr/index.mjs';
import * as AgentHarnessDock from '../agent_harness/index.mjs';
import * as ReaSoftwareMcp from '../tools/rea_software_mcp/index.mjs';
import * as VideoUiWatcher from '../tools/video_ui_watcher/index.mjs';
import * as SovereignScrapeGraph from '../tools/sovereign_scrapegraph/index.mjs';
import * as RufloDeltas from '../tools/ruflo_deltas/index.mjs';
import * as File298ComputerBridge from '../tools/file298_computer_bridge/index.mjs';
import * as LazyMediaBridges from '../tools/lazy_media_bridges/index.mjs';
import * as BindwidthSizer from '../tools/bindwidth_sizer/index.mjs';
import * as BdoOutputCompressor from '../tools/bdo_output_compressor/index.mjs';
import * as NomadOfflineArk from '../tools/nomad_offline_ark/index.mjs';
import * as CubeSandboxProbe from '../tools/cubesandbox_probe/index.mjs';
import * as PaperclipCouncil from '../tools/paperclip_council/index.mjs';
import * as Core51 from '../lanes/core_51_engines/core_51_engines_registry_and_solvers.mjs';
import * as Section11Dist from '../distribution/index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export class ProvadiaWholeOrganismMcpBus {
  constructor(repoRoot = ROOT) {
    this.repoRoot = repoRoot;
    this.softwaresReg = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'v72_organism/catalog/softwares_221_registry.json'), 'utf8')
    );
    this.modulesReg = JSON.parse(
      fs.readFileSync(path.join(repoRoot, 'v72_organism/modules/modules_7276_registry.json'), 'utf8')
    );

    // Mount all 106 Flagship Expansion Suites (#222-#327) and all 10,600 Deterministic Modules
    // directly from Lanes 9..28 (while keeping this.softwaresReg / this.modulesReg backwards-compatible).
    this.expansionSuites = [
      ...Lane9.SUITES_REGISTRY,
      ...Lane10.SUITES_REGISTRY,
      ...Lane11.SUITES_REGISTRY,
      ...Lane12.SUITES_REGISTRY,
      ...Lane13.SUITES_REGISTRY,
      ...Lane14.SUITES_REGISTRY,
      ...Lane15.SUITES_REGISTRY,
      ...Lane16.SUITES_REGISTRY,
      ...Lane17.SUITES_REGISTRY,
      ...Lane18.SUITES_REGISTRY,
      ...Lane19.SUITES_REGISTRY,
      ...Lane20.SUITES_REGISTRY,
      ...Lane21.SUITES_REGISTRY,
      ...Lane22.SUITES_REGISTRY,
      ...Lane23.SUITES_REGISTRY,
      ...Lane24.SUITES_REGISTRY,
      ...Lane25.SUITES_REGISTRY,
      ...Lane26.SUITES_REGISTRY,
      ...Lane27.SUITES_REGISTRY,
      ...Lane28.SUITES_REGISTRY,
      ...Lane29.SUITES_REGISTRY,
      ...Lane30.SUITES_REGISTRY,
      ...Lane31.SUITES_REGISTRY,
    ];
    this.expansionMegaBundles = [
      Lane9.MEGA_BUNDLE,
      Lane10.MEGA_BUNDLE,
      Lane11.MEGA_BUNDLE,
      Lane12.MEGA_BUNDLE,
      Lane13.MEGA_BUNDLE,
      Lane14.MEGA_BUNDLE,
      Lane15.MEGA_BUNDLE,
      Lane16.MEGA_BUNDLE,
      Lane17.MEGA_BUNDLE,
      Lane18.MEGA_BUNDLE,
      Lane19.MEGA_BUNDLE,
      Lane20.MEGA_BUNDLE,
      Lane21.MEGA_BUNDLE,
      Lane22.MEGA_BUNDLE,
      Lane23.MEGA_BUNDLE,
      Lane24.MEGA_BUNDLE,
      Lane25.MEGA_BUNDLE,
      Lane26.MEGA_BUNDLE,
      Lane27.MEGA_BUNDLE,
      Lane28.MEGA_BUNDLE,
      Lane29.MEGA_BUNDLE,
      Lane30.MEGA_BUNDLE,
      Lane31.MEGA_BUNDLE,
    ];
    this.expansionModules = [
      ...Lane9.MODULES_REGISTRY,
      ...Lane10.MODULES_REGISTRY,
      ...Lane11.MODULES_REGISTRY,
      ...Lane12.MODULES_REGISTRY,
      ...Lane13.MODULES_REGISTRY,
      ...Lane14.MODULES_REGISTRY,
      ...Lane15.MODULES_REGISTRY,
      ...Lane16.MODULES_REGISTRY,
      ...Lane17.MODULES_REGISTRY,
      ...Lane18.MODULES_REGISTRY,
      ...Lane19.MODULES_REGISTRY,
      ...Lane20.MODULES_REGISTRY,
      ...Lane21.MODULES_REGISTRY,
      ...Lane22.MODULES_REGISTRY,
      ...Lane23.MODULES_REGISTRY,
      ...Lane24.MODULES_REGISTRY,
      ...Lane25.MODULES_REGISTRY,
      ...Lane26.MODULES_REGISTRY,
      ...Lane27.MODULES_REGISTRY,
      ...Lane28.MODULES_REGISTRY,
      ...Lane29.MODULES_REGISTRY,
      ...Lane30.MODULES_REGISTRY,
      ...Lane31.MODULES_REGISTRY,
    ];

    this.softwareMap = new Map(this.softwaresReg.softwares.map((s) => [s.softwareId, s]));
    for (const sw of this.expansionSuites) {
      this.softwareMap.set(sw.softwareId, sw);
    }

    this.moduleMap = new Map(this.modulesReg.modules.map((m) => [m.moduleId, m]));
    this.modulesBySuite = new Map();
    for (const m of this.modulesReg.modules) {
      if (!this.modulesBySuite.has(m.softwareId)) this.modulesBySuite.set(m.softwareId, []);
      this.modulesBySuite.get(m.softwareId).push(m);
    }
    for (const em of this.expansionModules) {
      this.moduleMap.set(em.moduleId, em);
      if (em.sequentialModuleId) {
        this.moduleMap.set(em.sequentialModuleId, em);
      }
      if (em.aliasModuleId) {
        this.moduleMap.set(em.aliasModuleId, em);
      }
      if (!this.modulesBySuite.has(em.softwareId)) this.modulesBySuite.set(em.softwareId, []);
      this.modulesBySuite.get(em.softwareId).push(em);
    }

    this._connectome = null;
    this._rag = null;
    this._distribution = null;
    this._mcpToolIndex = null;
    this._unifiedCatalog = null;
    this._selfAtlas = null;
    this.sandboxToolRegistry = new Map();
  }

  get selfAtlas() {
    if (!this._selfAtlas) {
      const atlasPath = path.join(this.repoRoot, 'v72_organism/brain_atlas/self_atlas.json');
      if (fs.existsSync(atlasPath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(atlasPath, 'utf8'));
          if (parsed?.counts?.totalSoftwares === this.softwaresReg.counts.totalSoftwares + this.expansionSuites.length) {
            this._selfAtlas = new Lane28Runtime.SelfAtlasEngine(parsed, atlasPath);
            return this._selfAtlas;
          }
        } catch {
          // rebuild below
        }
      }
      this._selfAtlas = Lane28Runtime.buildAndSaveSelfAtlas(this, this.repoRoot);
    }
    return this._selfAtlas;
  }

  refreshSelfAtlas(options = {}) {
    this._selfAtlas = Lane28Runtime.buildAndSaveSelfAtlas(this, this.repoRoot, options);
    return this._selfAtlas;
  }

  getUnifiedCatalog() {
    if (!this._unifiedCatalog) {
      const cat332Path = path.join(this.repoRoot, 'v72_organism/catalog/unified_softwares_332_catalog.json');
      const cat327Path = path.join(this.repoRoot, 'v72_organism/catalog/unified_softwares_327_catalog.json');
      const cat269Path = path.join(this.repoRoot, 'v72_organism/catalog/unified_softwares_269_catalog.json');
      const cat265Path = path.join(this.repoRoot, 'v72_organism/catalog/unified_softwares_265_catalog.json');
      const cat235Path = path.join(this.repoRoot, 'v72_organism/catalog/unified_softwares_235_catalog.json');
      const catPath = fs.existsSync(cat332Path)
        ? cat332Path
        : fs.existsSync(cat327Path)
          ? cat327Path
          : fs.existsSync(cat269Path)
            ? cat269Path
            : (fs.existsSync(cat265Path) ? cat265Path : cat235Path);
      if (fs.existsSync(catPath)) {
        this._unifiedCatalog = JSON.parse(fs.readFileSync(catPath, 'utf8'));
      } else {
        this._unifiedCatalog = {
          schema: 'PROVADIA_V72_UNIFIED_265_SOFTWARES_CATALOG_FALLBACK',
          counts: {
            totalSoftwares: this.softwaresReg.counts.totalSoftwares + this.expansionSuites.length,
            totalDeterministicModules: this.modulesReg.counts.totalModules + this.expansionModules.length,
            staged10PartShowroomsTotal: 79 + this.expansionSuites.length,
          },
          megaBundles: this.expansionMegaBundles,
          softwares: [...this.softwaresReg.softwares, ...this.expansionSuites],
        };
      }
    }
    return this._unifiedCatalog;
  }

  getUnifiedSoftwareEntry(idOrCode) {
    const cat = this.getUnifiedCatalog();
    const num = Number(idOrCode);
    const up = String(idOrCode ?? '').trim().toUpperCase();
    const sw = cat.softwares.find(
      (s) => s.softwareId === num || String(s.code || '').toUpperCase() === up
    );
    if (sw) return { kind: 'SOFTWARE', entry: sw };
    const bundle = (cat.megaBundles || []).find(
      (b) => String(b.bundleCode || '').toUpperCase() === up
    );
    if (bundle) return { kind: 'MEGA_BUNDLE', entry: bundle };
    throw new Error(`UNKNOWN_UNIFIED_CATALOG_ENTRY: ${idOrCode}`);
  }

  get distribution() {
    if (!this._distribution) {
      this._distribution = Section11Dist.createIntegratedSection11Stack(this.repoRoot);
    }
    return this._distribution;
  }

  get connectome() {
    if (!this._connectome) this._connectome = Lane8.buildOrganismConnectome(this.repoRoot);
    return this._connectome;
  }

  get rag() {
    if (!this._rag) this._rag = Lane8.buildOrganismHybridRag(this.repoRoot);
    return this._rag;
  }

  getOrganismSummary() {
    return {
      version: '72.0.0-DEEP-ORGANISM-332-SELF-KNOWING',
      credit: 'A PROVADIA Production.',
      totalSoftwares: this.softwaresReg.counts.totalSoftwares,
      expansionSoftwares: this.expansionSuites.length,
      totalSoftwaresExpanded: this.softwaresReg.counts.totalSoftwares + this.expansionSuites.length,
      totalModules: this.modulesReg.counts.totalModules,
      expansionModules: this.expansionModules.length,
      totalModulesExpanded: this.modulesReg.counts.totalModules + this.expansionModules.length,
      nonWeb3Modules: this.modulesReg.counts.nonWeb3,
      pureWeb3Modules: this.modulesReg.counts.pureWeb3,
      core51Engines: Core51.CORE_51_ENGINES_REGISTRY.length,
      file298Tools: 35,
      hdcBits: Lane8.HDC_DIMENSIONS,
      lanesMounted: 31,
      staged10PartShowroomsTotal: 79 + this.expansionSuites.length,
      vaultVideoSkinsTotal: 247 + this.expansionSuites.length,
      megaBundlesMounted: this.expansionMegaBundles.map((b) => b.bundleCode),
      multiBrainCouncil: VisionDock.MULTI_BRAIN_COUNCIL_REGISTRY,
      citizenComputerFile298: File298ComputerBridge.FILE_298_STANDALONE_ARCHIVE_MANIFEST,
      lazyOptionalMitMediaBridges: Object.keys(LazyMediaBridges.LAZY_MEDIA_ADAPTER_MANIFESTS),
      additiveUpgradeToolsMounted: [
        'rea_software_mcp',
        'video_ui_watcher',
        'sovereign_scrapegraph',
        'ruflo_deltas',
        'file298_computer_bridge',
        'lazy_media_bridges',
      ],
      sandboxToolsRegistered: this.sandboxToolRegistry.size,
      section11Platforms: Section11Dist.PLATFORM_IDS.length,
      w19CatalogSkus: Section11Dist.W19_TOTAL_SKUS,
      checkoutGate: 'REHEARSAL',
      publishingGate: Section11Dist.FOUNDER_LIVE_PUBLISHING_GATE,
      signAllowed: false,
      customBridgeFrozen: true,
    };
  }

  /**
   * Execute ANY of the 8,676 deterministic modules (MOD-0001..MOD-7276 + AE1-01..AE4-100 / AR1-01..AR5-100 / AU1-01..AU5-100 / MOD-7277..MOD-8676)!
   */
  executeModule(moduleId, input = {}, callerSuiteId = undefined) {
    const key = String(moduleId || '').trim();
    const mod = this.moduleMap.get(key) || this.moduleMap.get(key.toUpperCase());
    if (!mod) throw new Error(`UNKNOWN_MODULE_ID: ${moduleId}`);
    const sid = mod.softwareId;

    if (callerSuiteId !== undefined && callerSuiteId !== null && Number(callerSuiteId) !== sid) {
      throw new Error(`STRICT_MODULE_BOUNDARY_VIOLATION: suite #${callerSuiteId} cannot invoke ${mod.moduleId} owned by suite #${sid}`);
    }

    let raw;
    let laneId;
    if (sid === 143) {
      laneId = 2;
      raw = Lane2.executeLaneModule(mod, input);
    } else if (sid >= 144 && sid <= 175 && mod.track === 'NON_WEB3') {
      laneId = 4;
      raw = Lane4.executeLaneModule(mod, input);
    } else if (sid >= 148 && sid <= 175 && mod.track === 'PURE_WEB3') {
      laneId = 5;
      raw = Lane5.executeLaneModule(mod, input);
    } else if (sid >= 176 && sid <= 203) {
      laneId = 6;
      raw = Lane6.executeLaneModule(mod, input, callerSuiteId ?? sid);
    } else if (sid >= 204 && sid <= 221) {
      laneId = 7;
      raw = Lane7.executeLaneModule(mod, input, callerSuiteId ?? sid);
    } else if (sid >= 222 && sid <= 225) {
      laneId = 9;
      raw = Lane9.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 226 && sid <= 230) {
      laneId = 10;
      raw = Lane10.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 231 && sid <= 235) {
      laneId = 11;
      raw = Lane11.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 236 && sid <= 240) {
      laneId = 12;
      raw = Lane12.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 241 && sid <= 245) {
      laneId = 13;
      raw = Lane13.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 246 && sid <= 250) {
      laneId = 14;
      raw = Lane14.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 251 && sid <= 255) {
      laneId = 15;
      raw = Lane15.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 256 && sid <= 260) {
      laneId = 16;
      raw = Lane16.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 261 && sid <= 265) {
      laneId = 17;
      raw = Lane17.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 266 && sid <= 269) {
      laneId = 18;
      raw = Lane18.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 270 && sid <= 276) {
      laneId = 19;
      raw = Lane19.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 277 && sid <= 283) {
      laneId = 20;
      raw = Lane20.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 284 && sid <= 290) {
      laneId = 21;
      raw = Lane21.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 291 && sid <= 295) {
      laneId = 22;
      raw = Lane22.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 296 && sid <= 300) {
      laneId = 23;
      raw = Lane23.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 301 && sid <= 305) {
      laneId = 24;
      raw = Lane24.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 306 && sid <= 310) {
      laneId = 25;
      raw = Lane25.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 311 && sid <= 315) {
      laneId = 26;
      raw = Lane26.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 316 && sid <= 320) {
      laneId = 27;
      raw = Lane27.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 321 && sid <= 327) {
      laneId = 28;
      raw = Lane28.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid >= 328 && sid <= 332) {
      laneId = 29;
      raw = Lane29.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid === 334) {
      laneId = 30;
      raw = Lane30.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else if (sid === 335) {
      laneId = 31;
      raw = Lane31.executeLaneModule(mod.moduleId, input, callerSuiteId ?? sid);
    } else {
      throw new Error(`UNROUTED_MODULE: ${moduleId} (softwareId=${sid}, track=${mod.track})`);
    }

    const ok = Boolean(raw && (raw.ok === true || raw.status === 'PASS' || raw.passed === true || raw.valid === true));
    return {
      ok,
      laneId,
      moduleId: mod.moduleId,
      sequentialModuleId: mod.sequentialModuleId || mod.moduleId,
      softwareId: sid,
      suiteCode: mod.suiteCode,
      track: mod.track,
      deepResult: raw,
    };
  }

  /**
   * Execute ANY of the 235 Softwares (#1..#221 + #222..#235 Aerospace, Architecture/Civil & Auto/Rail Flagships)!
   */
  executeSoftware(softwareId, payload = {}) {
    const sid = Number(softwareId);
    const sw = this.softwareMap.get(sid);
    if (!sw) throw new Error(`UNKNOWN_SOFTWARE_ID: ${softwareId}`);

    if (sid >= 1 && sid <= 142) {
      const res = Lane3.executeCoreSoftware(sid, payload);
      return { ok: Boolean(res && (res.ok !== false)), laneId: 3, softwareId: sid, code: sw.code, result: res };
    }
    if (sid === 143) {
      const alphabet = payload.alphabet || 'LEAN4';
      const res = Lane2.executeHexaAlphabet(alphabet, payload);
      return { ok: Boolean(res && (res.ok !== false && res.status !== 'FAIL')), laneId: 2, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 212 && sid <= 221 && !payload.slot) {
      const res = Lane7.executeCrownSuite(sid, payload);
      return { ok: Boolean(res && (res.ok !== false && res.pass !== false)), laneId: 7, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 222 && sid <= 225) {
      const res = Lane9.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 9, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 226 && sid <= 230) {
      const res = Lane10.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 10, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 231 && sid <= 235) {
      const res = Lane11.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 11, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 236 && sid <= 240) {
      const res = Lane12.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 12, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 241 && sid <= 245) {
      const res = Lane13.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 13, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 246 && sid <= 250) {
      const res = Lane14.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 14, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 251 && sid <= 255) {
      const res = Lane15.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 15, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 256 && sid <= 260) {
      const res = Lane16.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 16, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 261 && sid <= 265) {
      const res = Lane17.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 17, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 266 && sid <= 269) {
      const res = Lane18.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 18, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 270 && sid <= 276) {
      const res = Lane19.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 19, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 277 && sid <= 283) {
      const res = Lane20.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 20, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 284 && sid <= 290) {
      const res = Lane21.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 21, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 291 && sid <= 295) {
      const res = Lane22.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 22, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 296 && sid <= 300) {
      const res = Lane23.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 23, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 301 && sid <= 305) {
      const res = Lane24.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 24, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 306 && sid <= 310) {
      const res = Lane25.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 25, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 311 && sid <= 315) {
      const res = Lane26.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 26, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 316 && sid <= 320) {
      const res = Lane27.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 27, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 321 && sid <= 327) {
      const res = Lane28.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 28, softwareId: sid, code: sw.code, result: res };
    }
    if (sid >= 328 && sid <= 332) {
      const res = Lane29.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 29, softwareId: sid, code: sw.code, result: res };
    }
    if (sid === 334) {
      const res = Lane30.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 30, softwareId: sid, code: sw.code, result: res };
    }
    if (sid === 335) {
      const res = Lane31.executeSuite(sid, payload);
      return { ok: Boolean(res && res.ok === true), laneId: 31, softwareId: sid, code: sw.code, result: res };
    }
    const mods = this.modulesBySuite.get(sid) || [];
    const slot = Math.max(1, Math.min(mods.length, Number(payload.slot || 1)));
    const targetMod = mods[slot - 1];
    return this.executeModule(targetMod.moduleId, payload, sid);
  }

  /**
   * Direct Domain Tool Executors & Exact BigInt 4-Rail REHEARSAL Quoter for Sections 12, 13 & 14 (#222-#235)
   */
  executeAerospaceTool(toolName, args = {}) {
    return Lane9.callMcpTool(toolName, args);
  }

  executeArchitectureTool(toolName, args = {}) {
    return Lane10.callMcpTool(toolName, args);
  }

  executeAutoRailTool(toolName, args = {}) {
    return Lane11.callMcpTool(toolName, args);
  }

  quoteMegaSuiteCheckout({ targetCodeOrSoftwareId, rail = 'STRIPE_PAYPAL_USD', sourceRealm = null, targetRealm = null } = {}) {
    const raw = String(targetCodeOrSoftwareId ?? '').trim().toUpperCase();
    const num = Number(raw);
    if ((num >= 222 && num <= 225) || raw.startsWith('SUITE-AERO') || raw.startsWith('AE')) {
      return Lane9.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 226 && num <= 230) || raw.startsWith('SUITE-ARCH') || raw.startsWith('AR')) {
      return Lane10.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 231 && num <= 235) || raw.startsWith('SUITE-AUTO') || raw.startsWith('AU')) {
      return Lane11.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 236 && num <= 240) || raw.startsWith('SUITE-ENERGY') || raw.startsWith('EN')) {
      return Lane12.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 241 && num <= 245) || raw.startsWith('SUITE-BIOTECH') || raw.startsWith('BT')) {
      return Lane13.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 246 && num <= 250) || raw.startsWith('SUITE-MARITIME') || raw.startsWith('MR')) {
      return Lane14.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 251 && num <= 255) || raw.startsWith('SUITE-QUANTUM') || raw.startsWith('QT')) {
      return Lane15.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 256 && num <= 260) || raw.startsWith('SUITE-AGRI') || raw.startsWith('AW')) {
      return Lane16.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 261 && num <= 265) || raw.startsWith('SUITE-TELECOM') || raw.startsWith('TS')) {
      return Lane17.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 266 && num <= 269) || raw.startsWith('SUITE-HYPER') || raw.startsWith('H3D')) {
      return Lane18.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 270 && num <= 276) || raw.startsWith('SUITE-CYBER') || raw.startsWith('CY')) {
      return Lane19.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 277 && num <= 283) || raw.startsWith('SUITE-SEMI') || raw.startsWith('SE')) {
      return Lane20.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 284 && num <= 290) || raw.startsWith('SUITE-ERP') || raw.startsWith('ER')) {
      return Lane21.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 291 && num <= 295) || raw.startsWith('SUITE-INSURE') || raw.startsWith('IN')) {
      return Lane22.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 296 && num <= 300) || raw.startsWith('SUITE-ROBOT') || raw.startsWith('RB')) {
      return Lane23.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 301 && num <= 305) || raw.startsWith('SUITE-SUPPLY') || raw.startsWith('SC')) {
      return Lane24.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 306 && num <= 310) || raw.startsWith('SUITE-MINING') || raw.startsWith('MN')) {
      return Lane25.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 311 && num <= 315) || raw.startsWith('SUITE-HEALTH') || raw.startsWith('HO')) {
      return Lane26.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 316 && num <= 320) || raw.startsWith('SUITE-LEGAL') || raw.startsWith('LT')) {
      return Lane27.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 321 && num <= 327) || raw.startsWith('SUITE-AI-FACTORY') || raw.startsWith('AF')) {
      return Lane28.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if ((num >= 328 && num <= 332) || raw.startsWith('SUITE-SPATIAL-AUDIO') || raw.startsWith('SA')) {
      return Lane29.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if (num === 334 || raw.startsWith('SUITE-OMNI-ROBOTICS') || raw.startsWith('OMNI-ROB')) {
      return Lane30.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    if (num === 335 || raw.startsWith('SUITE-CENTAUR-BILLION') || raw.startsWith('CENT-BIL') || raw.startsWith('CENTAUR-') || raw === 'BUNDLE-CROWN-334-335') {
      return Lane31.quoteSuiteCheckout({ targetCodeOrSoftwareId, rail, sourceRealm, targetRealm });
    }
    throw new Error(`UNKNOWN_MEGA_CHECKOUT_TARGET: ${targetCodeOrSoftwareId}`);
  }

  listMcpTools({ includeIndividualModules = true } = {}) {
    const laneNamedTools = [
      ...Lane9.listMcpTools().map((t) => ({ ...t, laneId: 9 })),
      ...Lane10.listMcpTools().map((t) => ({ ...t, laneId: 10 })),
      ...Lane11.listMcpTools().map((t) => ({ ...t, laneId: 11 })),
      ...Lane12.listMcpTools().map((t) => ({ ...t, laneId: 12 })),
      ...Lane13.listMcpTools().map((t) => ({ ...t, laneId: 13 })),
      ...Lane14.listMcpTools().map((t) => ({ ...t, laneId: 14 })),
      ...Lane15.listMcpTools().map((t) => ({ ...t, laneId: 15 })),
      ...Lane16.listMcpTools().map((t) => ({ ...t, laneId: 16 })),
      ...Lane17.listMcpTools().map((t) => ({ ...t, laneId: 17 })),
      ...Lane18.listMcpTools().map((t) => ({ ...t, laneId: 18 })),
      ...Lane19.listMcpTools().map((t) => ({ ...t, laneId: 19 })),
      ...Lane20.listMcpTools().map((t) => ({ ...t, laneId: 20 })),
      ...Lane21.listMcpTools().map((t) => ({ ...t, laneId: 21 })),
      ...Lane22.listMcpTools().map((t) => ({ ...t, laneId: 22 })),
      ...Lane23.listMcpTools().map((t) => ({ ...t, laneId: 23 })),
      ...Lane24.listMcpTools().map((t) => ({ ...t, laneId: 24 })),
      ...Lane25.listMcpTools().map((t) => ({ ...t, laneId: 25 })),
      ...Lane26.listMcpTools().map((t) => ({ ...t, laneId: 26 })),
      ...Lane27.listMcpTools().map((t) => ({ ...t, laneId: 27 })),
      ...Lane28.listMcpTools().map((t) => ({ ...t, laneId: 28 })),
      ...Lane29.listMcpTools().map((t) => ({ ...t, laneId: 29 })),
      ...Lane30.listMcpTools().map((t) => ({ ...t, laneId: 30, softwareId: 334 })),
      ...Lane31.listMcpTools().map((t) => ({ ...t, laneId: 31, softwareId: 335 })),
      ...ReaSoftwareMcp.listMcpTools().map((t) => ({ ...t, laneId: 28 })),
      ...VideoUiWatcher.listMcpTools().map((t) => ({ ...t, laneId: 28 })),
      ...SovereignScrapeGraph.listMcpTools().map((t) => ({ ...t, laneId: 28 })),
      ...RufloDeltas.listMcpTools().map((t) => ({ ...t, laneId: 28 })),
      ...File298ComputerBridge.listMcpTools().map((t) => ({ ...t, laneId: 3, softwareId: 298 })),
      ...LazyMediaBridges.listMcpTools().map((t) => ({ ...t, laneId: 1 })),
      ...BindwidthSizer.listMcpTools().map((t) => ({ ...t, laneId: 28, softwareId: 326 })),
      ...BdoOutputCompressor.listMcpTools().map((t) => ({ ...t, laneId: 28, softwareId: 323 })),
      ...NomadOfflineArk.listMcpTools().map((t) => ({ ...t, laneId: 3, softwareId: 298 })),
      ...CubeSandboxProbe.listMcpTools().map((t) => ({ ...t, laneId: 28, softwareId: 327 })),
      ...PaperclipCouncil.listMcpTools().map((t) => ({ ...t, laneId: 28, softwareId: 323 })),
    ];

    const suiteTools = this.expansionSuites.map((sw) => ({
      name: `suite.${sw.softwareId}.${sw.code.toLowerCase()}`,
      softwareId: sw.softwareId,
      suiteCode: sw.code,
      description: `Execute Flagship Suite #${sw.softwareId} (${sw.title}) deterministic multi-engine solver & 4-rail BigInt REHEARSAL quoter.`,
    }));

    const coreBusTools = [
      { name: 'organism.execute_module', description: 'Execute any deterministic module across MOD-0001..MOD-18376 / AE1-01..SA5-100.' },
      { name: 'organism.execute_software', description: 'Execute any Built Software across #1..#332.' },
      { name: 'organism.quote_mega_checkout', description: 'Quote exact BigInt 4-rail REHEARSAL pricing for #222..#332 or 21 MEGA Bundles.' },
      { name: 'organism.get_unified_catalog', description: 'Inspect unified 332-software / 18,376-module catalog & 190 staged 10-Part Showrooms.' },
      { name: 'organism.recall_verified_solutions', description: 'Sub-millisecond 10,016-bit continual-learning HDC cortex associative recall.' },
      { name: 'atlas.query', laneId: 28, softwareId: 321, description: 'Zero-hallucination Self-Atlas introspection query (lookupModule, listBySector, resolveDependencyGraph, verifyToolExists, diffFromSnapshot, summary).' },
      { name: 'factory.generateSoftwareSandbox', laneId: 28, softwareId: 322, description: '9-stage Software-Inside-Software deterministic codegen, unit-test, AST audit, showroom & RFC-6962 Merkle seal inside v72_organism/sandbox_generated/<jobId>/.' },
      { name: 'factory.testAndRepair', laneId: 28, softwareId: 323, description: 'Sandboxed multi-file edit-test-retry coding agent loop with file-lock conflict prevention and atomic rollback.' },
      { name: 'factory.registerToolSandbox', laneId: 28, softwareId: 324, description: 'Compile & register a verified sandbox module into the sandbox MCP registry + sub-ms 10,016-bit HDC Cortex embeddings.' },
      { name: 'forge.buildRlvrTuples', laneId: 28, softwareId: 325, description: 'Execute real unit-test RLVR / GRPO reward tuple synthesis with SimHash dedup, PII scrubber & license firewall.' },
      { name: 'forge.verifyModelArtifact', laneId: 28, softwareId: 326, description: 'Inspect local GGUF v3 / Safetensors magic header, tensor count, SHA-256 & zero-regression promotion matrix.' },
      { name: 'governor.auditSafety', laneId: 28, softwareId: 327, description: 'Constitutional Safety Sandbox, disk-headroom >=100 GiB governor, live production ReadOnly check & Founder Sign-Off card.' },
      { name: 'council.routeMultiBrain', laneId: 28, softwareId: 326, description: 'Route tasks across Brain #1 Qwen3-30B-A3B, Brain #2 Gemma-4-26B-A4B-MoE (vision/60s@1fps/256K), and Brain #3 Gemma-4-E4B-Audio (30s audio).' },
    ];

    const sandboxTools = Array.from(this.sandboxToolRegistry.values());

    if (!includeIndividualModules) {
      return [...coreBusTools, ...laneNamedTools, ...suiteTools, ...sandboxTools];
    }

    const moduleTools = this.expansionModules.map((m) => ({
      name: `module.${m.moduleId}`,
      moduleId: m.moduleId,
      sequentialModuleId: m.sequentialModuleId,
      softwareId: m.softwareId,
      suiteCode: m.suiteCode,
      engineFamily: m.engineFamily,
      description: `[#${m.softwareId} ${m.suiteCode}] ${m.title} (${m.standardRef}; invariant=${m.invariant})`,
    }));

    return [...coreBusTools, ...laneNamedTools, ...suiteTools, ...sandboxTools, ...moduleTools];
  }

  registerSandboxMcpTool(descriptor = {}, options = {}) {
    const compiled = Lane28.solveDeterministicMcpToolCompiler({
      toolName: descriptor.name || descriptor.toolName || 'sandbox.custom_tool',
      softwareId: Number(descriptor.softwareId || 9001),
      inputProperties: descriptor.inputSchema?.properties || descriptor.inputProperties,
    });
    const toolName = descriptor.name || compiled.toolDescriptor.name;
    const regEntry = {
      name: toolName,
      sandboxMode: true,
      approvedForLive: false,
      softwareId: Number(descriptor.softwareId || 9001),
      code: descriptor.code || 'SANDBOX_GENERATED_MODULE',
      sandboxEntrypoint: descriptor.sandboxEntrypoint || null,
      inputSchema: descriptor.inputSchema || compiled.toolDescriptor.inputSchema,
      strictModuleBoundary: true,
      registeredAtUtc: new Date().toISOString(),
      handler: typeof descriptor.handler === 'function' ? descriptor.handler : null,
      compiledProof: compiled,
    };
    this.sandboxToolRegistry.set(toolName, regEntry);

    // Immediately encode into 10,016-bit HDC Cortex (< 1 ms recall) without mutating live production
    const hdcEntity = this.connectome.encodeEntity({
      id: `SANDBOX-TOOL-${toolName.toUpperCase().replace(/[^A-Z0-9_-]+/g, '-')}`,
      kind: 'SANDBOX_MCP_TOOL',
      track: 'SUITE_AI_FACTORY_700_SANDBOX',
      title: `${toolName} (${regEntry.code})`,
      semanticText: `SANDBOX-TOOL ${toolName} ${regEntry.code} ${descriptor.description || ''} STRICT_MODULE_BOUNDARY sandbox registry`,
      metadata: {
        toolName,
        sandboxMode: true,
        sandboxEntrypoint: regEntry.sandboxEntrypoint,
      },
    });
    this.connectome.finalize();

    if (options.refreshSelfAtlas) {
      this.refreshSelfAtlas({ skipWrite: options.skipAtlasWrite === true });
    }

    return {
      ok: true,
      toolName,
      sandboxMode: true,
      approvedForLive: false,
      strictModuleBoundary: true,
      hdcEntityId: hdcEntity.id,
      hdcTotalEntities: this.connectome.size,
      compiledSchemaValid: Boolean(compiled.invariantVerified),
    };
  }

  callMcpTool(toolName, args = {}) {
    const name = String(toolName || '').trim();
    if (name === 'organism.execute_module') {
      return this.executeModule(args.moduleId, args.input || args, args.callerSuiteId);
    }
    if (name === 'organism.execute_software') {
      return this.executeSoftware(args.softwareId, args.payload || args);
    }
    if (name === 'organism.quote_mega_checkout') {
      return this.quoteMegaSuiteCheckout(args);
    }
    if (name === 'organism.get_unified_catalog') {
      if (args && args.idOrCode !== undefined) {
        return this.getUnifiedSoftwareEntry(args.idOrCode);
      }
      const cat = this.getUnifiedCatalog();
      return { schema: cat.schema, counts: cat.counts, pricingSubtotalsUsdCents: cat.pricingSubtotalsUsdCents, megaBundles: cat.megaBundles };
    }
    if (name === 'organism.recall_verified_solutions') {
      return this.recallVerifiedSolutions(args.query || '', args.topK || 5);
    }

    // Lane 28 High-Level Self-Knowing Meta-Factory & Multi-Brain Council MCP Tools
    if (name === 'atlas.query') {
      const atlas = args.rebuild ? this.refreshSelfAtlas({ skipWrite: Boolean(args.skipWrite) }) : this.selfAtlas;
      const action = String(args.action || 'summary');
      if (action === 'lookupModule') return atlas.lookupModule(args.id || args.moduleId);
      if (action === 'listBySector') return atlas.listBySector(args.sector);
      if (action === 'resolveDependencyGraph') return atlas.resolveDependencyGraph(args.softwareId);
      if (action === 'verifyToolExists') return atlas.verifyToolExists(args.toolName);
      if (action === 'diffFromSnapshot') return atlas.diffFromSnapshot(args.prevHash);
      return {
        ok: true,
        snapshotSha256: atlas.snapshotSha256,
        merkleRootHex: atlas.merkleRootHex,
        counts: atlas.counts,
        diskHeadroom: atlas.diskHeadroom,
        constitutionalLocks: atlas.constitutionalLocks,
      };
    }
    if (name === 'factory.generateSoftwareSandbox') {
      return Lane28Runtime.generateSoftwareInsideSoftwareSandbox(args.spec || args, {
        repoRoot: this.repoRoot,
        atlas: this.selfAtlas,
        ...(args.options || {}),
      });
    }
    if (name === 'factory.testAndRepair') {
      if (args.runHarnessSmoke || !args.sandboxDir) {
        return AgentHarnessDock.runAgentHarnessSmokeTest();
      }
      return AgentHarnessDock.runSandboxedEditTestRetryLoop(args);
    }
    if (name === 'factory.registerToolSandbox') {
      return this.registerSandboxMcpTool(args.descriptor || args, args.options || {});
    }
    if (name === 'forge.buildRlvrTuples') {
      if (args.candidates && args.testSource) {
        return RlvrDock.appendVerifiedRlvrTuplesToJsonl(args);
      }
      return Lane28.solveRlvrDatasetDedupAndDistillation(args);
    }
    if (name === 'forge.verifyModelArtifact') {
      if (args.ggufPath && fs.existsSync(args.ggufPath)) {
        return Lane28Runtime.inspectLocalGgufModelFile(args.ggufPath, args.manifestEntry || null, {
          repoRoot: this.repoRoot,
        });
      }
      return Lane28.solveGgufV3InspectorAndEvalArena(args);
    }
    if (name === 'governor.auditSafety') {
      const gov = Lane28.solveConstitutionalSafetyGovernor({
        diskFreeGib: this.selfAtlas.diskHeadroomGib,
        ...args,
      });
      return {
        ...gov,
        diskHeadroom: this.selfAtlas.diskHeadroom,
        constitutionalLocks: this.selfAtlas.constitutionalLocks,
      };
    }
    if (name === 'council.routeMultiBrain') {
      return VisionDock.routeMultiBrainCouncil(args);
    }

    // Additive Upgrades 1/5 .. 5/5 Sovereign Tool Bridges
    if (name.startsWith('rea.')) {
      if (name === 'rea.inspect_bundle') return ReaSoftwareMcp.inspectStaticJsAndElectronBundle(args);
      if (name === 'rea.inspect_binary_headers') {
        const safePath = ReaSoftwareMcp.assertSandboxedLocalInspectionPath(args.filePath);
        return ReaSoftwareMcp.inspectBinaryHeaderMetadata(safePath, args);
      }
      return ReaSoftwareMcp.callMcpTool(name, args);
    }
    if (name.startsWith('video_watcher.')) {
      return VideoUiWatcher.callMcpTool(name, args);
    }
    if (name.startsWith('scrapegraph.')) {
      return SovereignScrapeGraph.callMcpTool(name, args);
    }
    if (name.startsWith('ruflo_delta.')) {
      return RufloDeltas.callMcpTool(name, args);
    }
    if (name.startsWith('computer298.')) {
      if (name === 'computer298.health_and_feather_audit') {
        return File298ComputerBridge.inspectFile298CitizenComputerHealth(this.repoRoot);
      }
      return File298ComputerBridge.callMcpTool(name, { ...args, repoRoot: this.repoRoot });
    }
    if (name.startsWith('lazy_media.')) {
      return LazyMediaBridges.callMcpTool(name, args);
    }
    if (name.startsWith('bindwidth.')) {
      return BindwidthSizer.callMcpTool(name, { ...args, repoRoot: this.repoRoot });
    }
    if (name.startsWith('bdo.')) {
      return BdoOutputCompressor.callMcpTool(name, args);
    }
    if (name.startsWith('nomad_ark.')) {
      return NomadOfflineArk.callMcpTool(name, { ...args, repoRoot: this.repoRoot });
    }
    if (name.startsWith('cubesandbox.')) {
      return CubeSandboxProbe.callMcpTool(name, { ...args, repoRoot: this.repoRoot });
    }
    if (name.startsWith('paperclip.')) {
      return PaperclipCouncil.callMcpTool(name, { ...args, repoRoot: this.repoRoot });
    }

    if (this.sandboxToolRegistry.has(name)) {
      const sbTool = this.sandboxToolRegistry.get(name);
      if (sbTool.handler) {
        return { ok: true, sandboxMode: true, toolName: name, result: sbTool.handler(args) };
      }
      return { ok: true, sandboxMode: true, toolName: name, descriptor: sbTool };
    }

    if (name.startsWith('module.')) {
      const modId = name.slice('module.'.length);
      return this.executeModule(modId, args.input || args, args.callerSuiteId);
    }
    if (name.startsWith('suite.')) {
      const parts = name.split('.');
      const sid = Number(parts[1]);
      return this.executeSoftware(sid, args);
    }

    // Check Lane 9..28 named MCP tools
    const laneHandlers = {
      9: Lane9,
      10: Lane10,
      11: Lane11,
      12: Lane12,
      13: Lane13,
      14: Lane14,
      15: Lane15,
      16: Lane16,
      17: Lane17,
      18: Lane18,
      19: Lane19,
      20: Lane20,
      21: Lane21,
      22: Lane22,
      23: Lane23,
      24: Lane24,
      25: Lane25,
      26: Lane26,
      27: Lane27,
      28: Lane28,
      29: Lane29,
      30: Lane30,
      31: Lane31,
    };
    if (!this._mcpToolIndex) {
      this._mcpToolIndex = new Map();
      for (const [lid, lmod] of Object.entries(laneHandlers)) {
        for (const t of lmod.listMcpTools()) this._mcpToolIndex.set(t.name, Number(lid));
      }
    }
    const targetLane = this._mcpToolIndex.get(name);
    if (targetLane && laneHandlers[targetLane]) {
      return laneHandlers[targetLane].callMcpTool(name, args);
    }

    // Direct moduleId fallback (e.g. 'AE1-01', 'AR3-12', 'AU5-100', 'MOD-7277')
    if (this.moduleMap.has(name) || this.moduleMap.has(name.toUpperCase())) {
      return this.executeModule(name, args.input || args, args.callerSuiteId);
    }

    throw new Error(`UNKNOWN_MCP_TOOL: ${toolName}`);
  }

  /**
   * Execute ANY of the 51 Core Engines (#1..#51)
   */
  executeCoreEngine51(engineNumber, payload = {}) {
    return Core51.executeCoreEngine51(Number(engineNumber), payload);
  }

  /**
   * Execute ANY Lane 1 EVOLUTION / BVH / Omniforge / PBR / Optics / Involute tool
   */
  executeEvolutionOrSpatialTool(toolName, payload = {}) {
    return Lane1.executeLane1Tool(toolName, payload);
  }

  /**
   * Execute ANY File 298 (35/35) Offline Workbench utility
   */
  executeFile298Tool(toolIndexOrName, payload = {}) {
    return Lane3.executeFile298Tool(toolIndexOrName, payload);
  }

  /**
   * Execute Section 11 6-Platform Official OAuth MCP Command Wall, Watchdog 3-Strike / Proactive Coco Retention Loop,
   * or World W19 (529-SKU) Citizen OAuth Auto-Scheduler tools ($0.00 cost, FOUNDER_LIVE_PUBLISHING_GATE = REHEARSAL).
   */
  executeDistributionTool(toolName, payload = {}) {
    const stack = this.distribution;
    if (toolName === 'command_wall.snapshot') return stack.commandWall.getCommandWallSnapshot();
    if (toolName === 'command_wall.schedule') return stack.commandWall.scheduleApprovedPost(payload);
    if (toolName === 'command_wall.batch') return stack.commandWall.autoScheduleFolderBatch(payload);
    if (toolName === 'watchdog.health_check') return stack.watchdog.runHourlyOAuthHealthCheck(payload);
    if (toolName === 'watchdog.coco_retention_cycle') return stack.watchdog.runProactiveCocoEvolutionFeedbackCycle(payload);
    if (toolName === 'w19.connect_oauth') return stack.w19Scheduler.connectCitizenOfficialOAuth(payload);
    if (toolName === 'w19.schedule_affiliate_post') return stack.w19Scheduler.scheduleAffiliatePost(payload);
    if (toolName === 'w19.rollup_summary') return stack.w19Scheduler.getW19RollupSummary();
    return stack.commandWall.handleMcpRequest({ method: 'tools/call', params: { name: toolName, arguments: payload } });
  }

  /**
   * Query 10,016-Bit Continual-Learning VSA/HDC Hyperdimensional Connectome (< 1 ms) + Hybrid Dense/BM25 RRF RAG
   */
  retrieveContext(query, topK = 5) {
    const t0 = performance.now();
    const hdcHits = this.connectome.associativeQuery(query, topK);
    const hdcMs = performance.now() - t0;
    const t1 = performance.now();
    const ragHits = this.rag.search(query, topK);
    const ragMs = performance.now() - t1;
    return { query, hdcMs, ragMs, hdcHits, ragHits };
  }

  /**
   * Permanent $0.00/mo Post-GPU Continual Self-Learning:
   * Encodes a File 318 APPROVED_5_OF_5 verified solution into the 10,016-bit HDC cortex + RFC-6962 replay journal.
   */
  learnVerifiedSolution(episodeSpec, options = {}) {
    return this.connectome.learnVerifiedEpisode(episodeSpec, options);
  }

  learnVerifiedSolutionsBatch(episodeSpecs, options = {}) {
    return this.connectome.learnVerifiedEpisodesBatch(episodeSpecs, options);
  }

  recallVerifiedSolutions(query, topK = 5) {
    return this.connectome.recallVerifiedSolutions(query, topK);
  }

  getContinualLearningStatus() {
    return this.connectome.getContinualLearningStatus();
  }
}

export {
  Lane1,
  Lane2,
  Lane3,
  Lane4,
  Lane5,
  Lane6,
  Lane7,
  Lane8,
  Lane9,
  Lane10,
  Lane11,
  Lane12,
  Lane13,
  Lane14,
  Lane15,
  Lane16,
  Lane17,
  Lane18,
  Lane19,
  Lane20,
  Lane21,
  Lane22,
  Lane23,
  Lane24,
  Lane25,
  Lane26,
  Lane27,
  Lane28,
  Lane28Runtime,
  Lane29,
  Lane30,
  Lane31,
  VisionDock,
  VoiceDock,
  RlvrDock,
  AgentHarnessDock,
  ReaSoftwareMcp,
  VideoUiWatcher,
  SovereignScrapeGraph,
  RufloDeltas,
  File298ComputerBridge,
  LazyMediaBridges,
  BindwidthSizer,
  BdoOutputCompressor,
  NomadOfflineArk,
  CubeSandboxProbe,
  PaperclipCouncil,
  Core51,
  Section11Dist,
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const bus = new ProvadiaWholeOrganismMcpBus();
  console.log(JSON.stringify({
    summary: bus.getOrganismSummary(),
    sampleCore137: bus.executeSoftware(137).ok,
    sampleHexa143: bus.executeSoftware(143, { alphabet: 'ANCIENT_EXACT_MATH' }).ok,
    sampleCrown221: bus.executeSoftware(221).ok,
    sampleAero225: bus.executeSoftware(225).ok,
    sampleArch229: bus.executeSoftware(229).ok,
    sampleAutoRail234: bus.executeSoftware(234).ok,
    sampleEngine51: bus.executeCoreEngine51(51).ok,
    sampleContext: bus.retrieveContext('#221 FROST Lean 4', 2).hdcMs < 5,
  }, null, 2));
}
