# PROVADIA v72.0.0 — UPGRADE 6: BINDWIDTH SOVEREIGN HARDWARE/TCO SIZER & JUXHIN ZERO-DOWNLOAD AUDIT BOOKMARKS PROOF

**Production Credit:** A PROVADIA Production.  
**Branch:** `v72-provadia-model-organism` (Isolated — `origin/main`, all `16/16` live `v59.0.0-LIVE` systemd units, all `17/17` frozen `BLUEPRINT_LOCK.json` files, and RunPod `valid_pink_swallow` 100% untouched)  
**Active Locks:** `$0.00/mo` cloud burn | Zero Legacy Proxy Backends | Zero Paid APIs | `autoDeployToLive: false` | `STRICT_MODULE_BOUNDARY: true` | `0 B` Model Weight Downloads | Anonymous `Citizen Passport` UI

---

## 1. Pure-JS Zero-Backend Bindwidth Hardware, Disk-Guard & TCO Sizer (`v72_organism/tools/bindwidth_sizer/`)

Modeled on MIT `juxhinr/bindwidth` engineering principles, `engine.mjs` runs identically in pure offline Browser ESM (`bindwidth_sizer.html` + `cockpit/index.html`) and Node 22 ESM (`index.mjs`) with zero backend dependencies, zero external telemetry (`0` external requests verified in Headless Chromium), and bit-exact pure-JS FIPS 180-4 SHA-256 parity.

### Verified Sizing Matrix Across All 4 Pre-Loaded Sovereign Hardware Profiles

| Hardware Profile | Target Model / Workload | Fast Memory & KV-Cache | Active MoE vs. Dense Decode Roofline | Disk Headroom & `save_total_limit` Guard | Monthly TCO (Owned vs. API) | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`hostinger_kvm8_cpu`** (`8 vCPU · 32 GiB RAM · 366 GiB Free NVMe`) | `Qwen3-30B-A3B` (`30.5B` total / `3.3B` active · `Q4_K_M`) | `19.72 / 23.50 GiB` (`FITS_IN_FAST_MEMORY`) | **`15.34 tok/s` MoE** vs. `1.70 tok/s` dense (**`9.0x`** MoE speedup) | `38.68 / 366.00 GiB` (`DISK_HEADROOM_SAFE`) | **`$0.00/mo`** incremental vs. `$34.81/mo` API | **`APPROVED_SOVEREIGN_READY`** |
| **`rtx_pro_6000_blackwell_96gb`** (`96 GiB GDDR7 · 200G Overlay Warning Baked In`) | `Qwen3-30B-A3B` 24h 3-Stage QLoRA + Merge + GGUF Export | `34.19 / 91.50 GiB` (`FITS_IN_FAST_MEMORY`) | **`566.68 tok/s` MoE** (`1,792 GB/s` GDDR7) | `limit=1`: **`223.17 GiB`** vs. `limit=2`: **`251.67 GiB`** (**`+28.50 GiB`** -> **`CRITICAL_SAVE_TOTAL_LIMIT_2_OVERLAY_CRASH_BLOCKED`** on `200G` overlay; **`APPROVED_SOVEREIGN_READY`** on `>=320G` volume) | `$45.36/mo` (`24h` burst) vs. `$1,013.68/mo` API | **`CRITICAL` 200G Guard Verified** |
| **`local_citizen_laptop_edge`** (`16 GiB Unified RAM · 128 GiB SSD`) | `IBM Granite 4.2 3B` (`512K` ctx · `<think>` · `Q4_K_M`) | `3.77 / 10.50 GiB` (`FITS_IN_FAST_MEMORY`) | **`41.67 tok/s`** (`110 GB/s` unified) | `18.81 / 128.00 GiB` (`DISK_HEADROOM_SAFE`) | **`$2.41/mo`** wall power (`$0.00/mo` API burn) | **`APPROVED_SOVEREIGN_READY`** |
| **`bobcat_g290_resonance_node_001`** (`2 GiB RAM · 64 GiB eMMC · Metadata Only`) | Resonance / DePIN Telemetry Witness (`#001`) | `BLOCKED_METADATA_ONLY_WITNESS_NODE` | `0 tok/s` (Inference Hard-Blocked) | Weight deployment blocked | `$0.51/mo` (`5 W` witness) | **`METADATA_ONLY_WITNESS_DO_NOT_DEPLOY_WEIGHTS`** |

---

## 2. Zero-Download (`0 B`) Post-RunPod Apache-2.0 Sovereign Candidate Registry & Lazy `Meetily` Bridge

Registered in `v72_organism/catalog/sovereign_model_candidates.json` (`0 B` downloaded, `autoDownloadEnabled: false`):
- **`IBM Granite 4.2` (`3B`, `8B`, `30B` Dense · `Apache-2.0` · `512K` Context · Native `<think>` Reasoning):** Bookmarked for Citizen Edge / File 298 `/computer/` advisory hook (`3B`), Hostinger KVM 8 fast long-diff critic (`8B`), and post-RunPod 91-task `eval_v72_vs_base.mjs` dense challenger (`30B`).
- **`Thinking Machines Lab Inkling` (`Apache-2.0` Multimodal):** Bookmarked as post-RunPod vision-language challenger benchmarked directly against our `v72_organism/vision/index.mjs` (`Google Gemma 4 26B A4B` MoE) dock on 4K UI-defect (`video_ui_watcher`) and CAD/B-Rep inspection.
- **Explicit Hardware-Gated `SKIP` / `WATCH` Audit Cards:**
  - `Ornith-1.0` (`397B` MoE, `~224.1 GiB` `Q4_K_M`) -> `SKIP_HARDWARE_GATED` (`SKIP_HARDWARE_MEMORY_GATED` on single 96GB GPU; watch only for `<35B` Apache-2.0 distill).
  - `Tencent Hy3` (`295B` MoE, `~166.5 GiB` `Q4_K_M`) -> `SKIP_HARDWARE_AND_LICENSE_GATED` (exceeds single 96GB GPU + requires strict commercial/territory license audit).
  - `LongCat-2.0` (`1.6T` MoE, `~903.3 GiB` `Q4_K_M`) -> `SKIP_HARDWARE_GATED_CLUSTER_ONLY` (exceeds entire `387 GiB` Hostinger NVMe by `2.3x`).
- **Lazy-Only (`0 B`) `Meetily` Manifest (`v72_organism/tools/lazy_media_bridges/index.mjs`):** Added `provadia.media.meetily.mit` + `lazy_media.compile_meetily_local_manifest` alongside EVOLUTION `#8` (`ugc_engine.mjs`), pairing offline `Coco-Voice` STT + local `llama.cpp` action-item extraction (`0 B` forced downloads, `0 B` cloud audio egress).

---

## 3. Exact SHA-256 Cryptographic File & Artifact Manifest

| File / Artifact | SHA-256 Checksum |
| :--- | :--- |
| `v72_organism/tools/bindwidth_sizer/engine.mjs` | `29790052e4a3c0782045ff2ca05dc7b439935811429adc9abb0efd5e2cde552f` |
| `v72_organism/tools/bindwidth_sizer/bindwidth_sizer.html` | `e9969662289fb05b89052a4a128cc6b294448f53805ec21dae6515faad66062f` |
| `v72_organism/tools/bindwidth_sizer/index.mjs` | `064c612c1e74767788c20561ea1d203652c6efc249dcfb80067ac194434a5ff9` |
| `v72_organism/catalog/sovereign_model_candidates.json` | `6f27470817b4012296a7e9b1f42ebe02519e968453b6b986ba5e0724371202f7` |
| `v72_organism/tools/lazy_media_bridges/index.mjs` | `2e1594e4b275d3f6d81702b903a717ac8661df51861f3eb70e01c799290d04f7` |
| `v72_organism/tools/file298_computer_bridge/index.mjs` | `e7543ae250cdaefb7f59e2f68e6472fcd6bffcc3e1c677706ccfe402dedb79e6` |
| `v72_organism/provadia_dev/cockpit/index.html` | `96b9fc9f49f883c5f82f42df0b4a7b8b2c9a7f119c24a2d8d0d8aa839198deb3` |
| `v72_organism/provadia_dev/cockpit/server.mjs` | `5ed6c311c1d130e9c0d6107431c0c9ca5ef1a23cc0f03d7178404298bd3069cb` |
| **Lazy `Meetily` Offline Meeting Manifest Digest** | `612f5ac66df31a62e9c63631f7760246b6e3f915e6b4c9e01758696ba0fd60cb` |
| **Live Production `BLUEPRINT_LOCK.json` (`17/17` Frozen 3D Files Untouched)** | `07bbfe60f6883ac4ad4758f6c907d6df42b33651a4622af307e1799d40cab285` |

---

## 4. MCP Bus, Self-Atlas, Cockpit & Organism CI Gate Results (`18,739` Callable MCP Tools)

- **Mounted MCP Tools Verified in `self_atlas.json`:** `bindwidth.list_profiles_and_candidates`, `bindwidth.evaluate_scenario`, `bindwidth.export_decision_record`, `bindwidth.reload_scenario_json`, and `lazy_media.compile_meetily_local_manifest` (total callable MCP surface: **`18,739`**).
- **Surface Wiring Verified:** Loopback Cockpit (`v72_organism/provadia_dev/cockpit/index.html` sidebar widget + `/bindwidth-sizer` route) and File 298 `/computer/` health metadata (`bindwidthHardwareAndTcoSizer`) verified with `0` console errors and `0` external requests.
- **Full Organism CI Suite:** `verify_upgrade6_bindwidth_and_candidates.mjs` (`PASS`), `verify_additive_5_upgrades.mjs` (`PASS`), `verify_provadia_dev_cli_and_cockpit.mjs` (`PASS`), `verify_zero_ollama_openrouter.mjs` (`PASS`, `0` violations), `verify_license_firewall.mjs` (`PASS`), `verify_zero_dead_buttons.mjs` (`PASS`), `verify_constitutional_locks.mjs` (`PASS`), `verify_7276_modules.mjs` (`PASS`), `verify_hdc_continual_learning_10016.mjs` (`PASS`).
- **Live Production & RunPod Isolation:** `16/16` live `v59.0.0-LIVE` systemd units active & untouched; `provadia-v72-self-improve.timer` `active`; RunPod `valid_pink_swallow` untouched; `0 B` weights downloaded.

---

*Sealed autonomously on `v72-provadia-model-organism` — A PROVADIA Production.*
