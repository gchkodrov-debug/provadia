# AGENTS.md — PROVADIA Permanent Constitutional Construction Protocol

> (Synced copy of CLAUDE.md for non-Claude agents — Antigravity, Gemini, Codex, Opus workers.) Read this before every task. Anything marked **[VERIFIED 2026-12-24]** was checked against the live host by the v80 forensic audit (`proofs/v80/forensic/`). Anything marked **[UNVERIFIED]** must be checked before you rely on it. `AGENTS.md` is a synced copy of this file for non-Claude agents. If you change one, change both.

---

## 0. Ten non-negotiable laws

1. **$0.00 spend.** Never start or rent RunPod and never call a paid API. Model training waits for an explicit Founder "RunPod GO".
2. **17/17 frozen files.** Never modify the files listed in `BLUEPRINT_LOCK.json → frozen3dBackgroundFiles`, and never modify their webroot copies. Verify before and after every change (see §5).
3. **Never touch GGUF weights:**
   - Model #1: `models/provadia-v72-qwen3-30b-a3b-96gb-q4_k_m.gguf`, 18,787,638,656 B.
   - Model #2: `/opt/provadia/models/model2_qwen36_v72/…agentic-coder-q4_k_m.gguf`, 21,574,490,496 B.
4. **Secrets law.**
   - Never read, print, copy, commit or upload `/opt/provadia/secrets/*`, any `*.env`, `/etc/credstore*` contents, `.captain_owner_token`, keys, tokens or personal emails.
   - You may refer to an env var only by its NAME.
   - The repo `gchkodrov-debug/provadia` is **PUBLIC**. Run `node scripts/scan_secrets_before_commit.mjs` before every commit; it exits 1 on any finding and masks values.
5. **Zero fake receipts.**
   - Every number in a proof must come from code you actually ran.
   - No hard-coded PASS strings, no `Math.random()` telemetry, no relabelling.
   - If something cannot be done honestly, write **NOT DONE + reason**.
6. **FVR-19 / signing.**
   - Sovereign Shield and Chain 777111 wallet mutations by AI stay `signAllowed:false` (LWIN ticks show `walletSigningAllowedForAi:false`).
   - In the v55/v56 docs, FVR-19 is also the `FOUNDER_LIVE_CHECKOUT_GATE`.
   - Checkout today reports `signAllowed:true` but `keysConfiguredByFounder:false`. Payments are therefore **unarmed** until the Founder installs keys. Never install, fabricate or test with real keys.
7. **Identity.** The public UI uses an anonymous **Citizen Passport** identity: 0 personal founder names and no personal emails. The sole credit is **"A PROVADIA Production."**
8. **No commits or pushes by workers.** Only the coordinator commits and pushes. Edit only inside your assigned scope.
9. **Backups before edits.** Before editing any hotbus, compiler, gateway, solver or checkout file, copy it to `/opt/provadia/backups/code_history/<basename>.bak_<UTC-timestamp>` (dir is chmod 700).
10. **Zero deletions.** Retire routes by parking them (redirect stub + `index.backburner_vNN.html`), never by deleting them. History shows 9 deletion commits in 4,286; keep it that way.

## 1. Where things are actually served [VERIFIED 2026-12-24]

| Host | Served by | Implication |
|---|---|---|
| `provadiacoin.com`, `www.` | **GitHub Pages** (185.199.108–111.153, `server: GitHub.com`) from `main` via `CNAME` | A repo file is live **only after commit + push**. Uncommitted work is invisible to the public. |
| `api.provadiacoin.com` | Hostinger VPS nginx → local daemons (`/etc/nginx/sites-enabled/api.provadiacoin.com` + `/etc/nginx/provadia-v12-api-locations.conf`) | Front-end code must call `API_BASE='https://api.provadiacoin.com'` when on GitHub Pages. |
| `brain.` / `nexus.` / `rpc.provadiacoin.com` | VPS nginx → :8750 / :3000 / :8577 (+ /devnet/ → :8742) | — |
| `/var/www/provadiacoin` | VPS webroot mirror. **NOT the public site.** Only these api-host aliases serve from it: `/vault-skins-495/`, `/softwares/app/`, `/softwares/manifests/`, `/assets/trophies/` | Kept fresh by the liquid healer; may lag the repo (8 stale files at audit time). |

**Liquid-healer sync rule.** `provadia-liquid-healer.service` (`v72_organism/healer/liquid_metal_healer.mjs`) copies `PROTECTED_LIVE_ROUTES` from the repo to `/var/www/provadiacoin` every 1,000 ms. Always edit the **repo** copy, then `rsync` any other changed web files into the webroot. Never edit the webroot copy directly; the healer will overwrite it.

## 2. Directory map

| Path | What |
|---|---|
| `/root/provadia-forge` | Canonical git repo (branch `main`, remote `gchkodrov-debug/provadia`, PUBLIC). HEAD at audit: `903d8a9c` (v79.0.0-LIVE). |
| `index.html` (= `gate00_supreme.html`) | GATE-00 Citizen Passport landing — the single front door. |
| `v77-hypercity/` | Canonical 3D world plus the v78/v79 drop-in modules (`v79_*.mjs`). Debug hooks: `window.__v79PauseRaf`, `__v79SnapCameraBehindPlayer()`, `__v79StepOnce()`. |
| `softwares/`, `softwares/app/*.html` (495), `softwares/manifests/` | 495 Living-Book software workstations. |
| `world/`, `shaders/v53/` | Contains the 17 frozen 3D background files (see `BLUEPRINT_LOCK.json`). |
| `v72_organism/` | Runtime: gateway, hotbus, checkout, healer, daemons, skills, memory, master plates, surfer packs. |
| `server/opt_provadia/{v79,v78,forge,gateway,runpod_v79_universal_r1_entity_bundle}` | The server layer. `/opt/provadia/{v79,v78,forge,gateway,runpod…}` are **symlinks** into here, so either path edits the same file. **Untracked at audit time** (Phase A is committing it). |
| `server/legacy_live_mirror/` | Byte-for-byte mirror of legacy non-root services (api_v12, nexus, chain777111, gatehouse, computer, members, solnik, shim, room_v21, army-mcp, …). 271 rows in `LEGACY_LIVE_MIRROR_MANIFEST.json`. Refresh with `node scripts/sync_legacy_live_mirror.mjs` (`--check` to verify only). |
| `server/systemd/`, `server/nginx/` | Repo copies of unit and nginx files. **Incomplete:** 4 of 35 units and 2 nginx confs at audit time. |
| `/opt/provadia/` | Legacy services, `media/` (1.3 GB), `vault_mp4s/` (3.0 GB), `surfer_frames_v14/`, `models/`, `piper/`, `backups/`, `runtime_state/`, `secrets/` (**never read**). |
| `/var/www/provadiacoin/vault-skins-495/` | 495 SKU frame skins (561 MB). Outside git by design; the manifest is `softwares/manifests/provadia_495_unique_video_packages_v78.json`. |
| `proofs/v80/` | v80 receipts. Forensic audit: `proofs/v80/forensic/`. |
| `origin/archive/pre-overhaul-2026-12-11` | The intact pre-overhaul site (2,762 files removed from `main` on 2026-12-11). |

## 3. Port / service map [VERIFIED 2026-12-24 via `ss -ltnp` + systemd]

| Port | systemd unit | Entry file | Notes |
|---|---|---|---|
| 4572 | provadia-model-agentd | `v72_organism/runtime/provadia_v72_live_gateway.mjs` (+ `living_matrix_ws_and_chat.mjs`) | Gateway, chat, `/ws/models`, `/captain`, `/api/v72/*`, `/api/v78/*` |
| 4575 | provadia-all-softwares-hotbus | `v72_organism/hotbus/all_softwares_475_hotbus.mjs` | 495 SKUs hot |
| 4578 | provadia-live-checkout | `v72_organism/runtime/live_stripe_paypal_4rail_service.mjs` | Checkout, OTA, notifications, `/api/shield/*`, five-doors downloads |
| 4579 | provadia-support-bot | `/opt/provadia/v79/provadia_support_bot_daemon.mjs` | @ProvadiaSupportBot desk |
| 4680 | provadia-clerk-4680 | llama-server, `models/provadia-v72-nano-q4_k_m.gguf` | Clerk |
| 4681 | provadia-model1-llama | llama-server, Model #1 Qwen3-30B-A3B | CPU only, slow |
| 4682 | provadia-model2-llama | llama-server, Model #2 Qwen3.6-35B-A3B | CPU only, slow |
| 4683 | provadia-model3-llama | llama-server, `DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf` | **Untrained base** |
| 4535 | provadia-api-v12 | `/opt/provadia/api_v12/vps_api_server/provadia_civilization_api_server_v12.mjs` | Legacy API (File 218 agents, nervous system v18). **4 external LLM roads active**, see §9. |
| 4539 | provadia-room-adapter | `/opt/provadia/room_v21/v18_switch_adapter.py` | — |
| 4532, 8577 (+ hardhat 8576) | provadia-chain-777111 | `/opt/provadia/chain777111/scripts/launch_provadia_mainnet_777111.mjs` | `rpc.provadiacoin.com` |
| 8740 / 8742 | provadia-gatehouse-mainnet / -devnet | `/opt/provadia-gatehouse/gatehouse.mjs` | — |
| 8730 | provadia-solnik | `/opt/provadia/solnik/server.js` | `api.provadiacoin.com /` |
| 8731 | provadia-members | `/opt/provadia/members/server.js` | `/members/` |
| 8750 | provadia-solnik-brain | `/opt/provadia/solnik-brain/solnik-brain.mjs` | `brain.provadiacoin.com` (TTS/STT) |
| 8760 | provadia-army-mcp | `/opt/provadia/army-mcp/server.py` | MCP over brain host |
| 11435 | provadia-shim | `/opt/provadia/shim/solnik-shim.js` | — |
| 4595 | provadia-computer | `/opt/provadia-computer/provadia_computer_service.mjs` | — |
| 3000 | provadia-nexus | next-server 15.5 in `/opt/provadia/nexus` | `nexus.provadiacoin.com` |
| — | provadia-liquid-healer | `v72_organism/healer/liquid_metal_healer.mjs` | repo → webroot, 1 s |
| — | provadia-director-supervisor-v79 | `src/sovereign_director_supervisor_daemon_v79.mjs` | — |

**Timers:**

- api-door-watchdog (5 min, `/usr/local/bin/api-gate-check.sh`)
- autonomous-governor (30 min)
- computer-scanner (daily)
- karpathy-healer-v54 (15 min)
- self-heal-v50 (60 s)
- v72-self-improve (hourly)
- v79-watchdog (60 s, `/opt/provadia/v79/watchdog_and_daily_pqc_backup.mjs`)

**Operating a service:**

- After an edit: `systemctl restart <unit>`, then check `systemctl is-active <unit>` and its port (`ss -ltnp | grep :<port>`).
- **Never restart :4681/:4682 casually**: model load is slow and the watchdog marks them `allowAutoRestart:false`.

## 4. Version lineage (git; no tags exist — lineage is by commit message)

| Era | Versions | Commits |
|---|---|---|
| Genesis | v1–v10 | 2026-11-19 → 2026-11-22 |
| Overhaul | v8.3.0-rc1 | `48574127` 2026-12-11 (old site → `archive/pre-overhaul-2026-12-11`) |
| Civilization build | v11 → v54 | `05944997` … `3f4ca7b0` (v48 `71ba1a18`, v49 `7ed9e894`, v50 `e9510859`, v51 `c05c1edc`, v52 `b0adf423`, v54.1 `312cf12b`) |
| Showroom | v55 → v68 | v65 `8b2ffa16`, v65.5 `a69cafac`, v65.6 `84bb22d3`, v68 `5341e509` |
| Organism | v72 | `89cfb634` 2026-12-21 |
| Hyper-city | v73 → v77 | v73 `7d844f36`, v74 `8fb0f0d1`, v75 `d4ae0403`, v76 `a7d1c7e9`, v77 `be2b6c19`, v77.0.1 `cd52902c` |
| Cutover | — | `4a08a07e` (2-page cutover: GATE-00 → v77; v75/v76/world-01/nervous-system/dashboard/worlds parked as redirects) |
| Living-Book / LIVE | v78 → v79 | v78 `76a41a47`, v79 `e956beaf` … `903d8a9c` (HEAD) |

Versions v5, v9, v33–38, v42–44, v46, v56, v58, v60–64, v66, v67 and v69–71 are not named in any commit message **[UNVERIFIED in git]**.

## 5. Firewall & parity verification (run them; paste real output in proofs)

```bash
node scripts/verify_17_frozen_files.mjs        # expect frozenFilesInLock 17, failures 0, zeroDrift true
node /opt/provadia/verify_blueprint_wall.mjs   # expect "failures": []
node scripts/verify_git_to_live_server_parity.mjs [--out f.json] [--remote]   # exit 1 on drift
node scripts/sync_legacy_live_mirror.mjs --check                               # legacy live == mirror
node scripts/scan_secrets_before_commit.mjs [--all]                            # before EVERY commit
```

- **Git ↔ live parity** means three things:
  1. Every systemd ExecStart realpath resolves to a tracked repo file whose worktree sha == HEAD blob sha, either directly or through the `/opt/provadia/* → server/opt_provadia/*` symlinks.
  2. Every legacy non-root service file equals its `server/legacy_live_mirror/<abs path>` copy.
  3. GitHub Pages bytes == HEAD after push. Spot-check this with `curl -s https://provadiacoin.com/<f> | sha256sum` against `git show HEAD:<f> | sha256sum`.
- Some scripts are untracked at audit time; they are committed in Phase A.

## 6. Two-Regime payment law

| Regime | What | Rails |
|---|---|---|
| **A** | Software licences/deeds, OneJobKits PDFs, Pro tiers, **WA03 Living Mint $245 (→ $196 with −20% PROVADIA Coin)**, #333 EVOLUTION licences, 1,086-Video Quote Studio $149/$399/$1,250, merchant services | **4 rails:** Stripe hosted (LIVE, automatic tax), PayPal hosted, Solana PROVADIA Coin, Chain 777111 |
| **B** | Virtual property (WA26, resales, planets, islands, sky-apartments), **vehicles**, 1/1 NFTs, balcony/plaza ads | **2 rails only:** Solana PROVADIA Coin or Chain 777111. Fiat → HTTP 403 `ERR_REGIME_B_FIAT_FORBIDDEN` |
| Free | **2 WA13 citizen homes at $0** (`WA13-FREE` #1 F4 Villa, #2 Waterfall Suite); all 495 in-city softwares $0.00 | — |

- **Enforcement point:** `REGIME_B_PREFIXES` / `REGIME_B_TYPES` in `v72_organism/runtime/live_stripe_paypal_4rail_service.mjs`, checked before and after the server-side price lookup. Prices are always looked up server-side; never trust the client's `priceUsd`.
- **Known gap [VERIFIED]:** there is no vehicle/vessel/aircraft rule yet. Add one before selling any vehicle or #336 naval asset.
- **Fulfilment:** only on a cryptographically verified webhook, never on a browser redirect.
- Do not arm any SKU whose deliverable file does not exist. OJK-PDF-01..10 have no files at audit time.

## 7. Citizen Passport & credit

- The anonymous `Citizen Passport` session gate is held in `sessionStorage` key `provadia_citizen_passport`. Redirect stubs send passport holders to `/v77-hypercity/` and everyone else to `/`.
- Public UI: 0 personal founder names, 0 personal emails (support status reports `exposedPublicEmailCount:0`), and the sole credit **"A PROVADIA Production."**
- Support handle: `@ProvadiaSupportBot`. The legacy `@OneJobKitsBot` was purged in v79.

## 8. CPU-model usage tips (Hostinger KVM 8: 8 vCPU, 31 GiB RAM, CPU-only)

- llama.cpp on CPU is slow. Use `stream:true` and a top-level `maxTokens`. Never interleave probes of the two big models (4681/4682); finish one before starting the other.
- Probe `GET /health` on 4680–4683 for liveness. Do not use a full completion as a health check.
- Watchdog timeouts under 5 s produce false "down" readings while a model is busy. Prefer 2 consecutive failures before alarming.
- Headless Chrome: `/root/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome` (SwiftShader). Use a 30 s timeout per page and a separate `--window-size=390,844` process for mobile.

## 9. Open policy flags (Founder decision; do not "fix" silently) [VERIFIED 2026-12-24]

- **api_v12 :4535** has 4 active external LLM roads: ollama.com (`gpt-oss:20b`), OpenRouter `:free`, NVIDIA NIM (nemotron) and the HF router. The env NAMES are `OLLAMA_API_KEY`, `OPENROUTER_API_KEY`, `NVIDIA_API_KEY`, `HF_TOKEN`. This conflicts with the v72 lock (`scripts/verify_zero_ollama_openrouter.mjs`).
- **Solnik :8730 / Solnik-brain :8750** report an external Claude model and Gemini TTS. Local alternatives already exist on the host: piper TTS (`/opt/provadia/piper`), faster-whisper `tiny.en` STT, and the local models.
- **No ruflo/claude-flow** is installed on the host; only the read-only bridge `v72_organism/tools/ruflo_deltas/` exists. **No Kokoro weights** are present.

## 10. Working protocol for any agent

1. Read the shared brief plus this file, then run the §5 verifiers to get a baseline.
2. Confirm your file scope and that it does not overlap other workers (see `proofs/v80/forensic/REMEDIATION_WORKLIST.json` lanes).
3. Back up (law 9), then edit the repo copy, then sync the webroot if needed, then restart the unit, then verify the port and `/health`.
4. Write receipts to `proofs/v80/` with the exact filename your task names. Include the commands you ran and their real results.
5. Report to the coordinator: files changed, commands + results, proof paths, NOT-DONE items with reasons.

*A PROVADIA Production.*
