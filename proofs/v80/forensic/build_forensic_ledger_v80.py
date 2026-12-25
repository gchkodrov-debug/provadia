#!/usr/bin/env python3
"""PROVADIA V1->V79 forensic gap ledger generator (v80 audit, 2026-12-24).

Every measured number in the output JSON is computed by this script at run time:
  * bytes / sha256 / file counts / git-tracked counts  -> local filesystem + `git ls-files`
  * HTTP status                                        -> real GET against provadiacoin.com / api.provadiacoin.com (<=4 concurrent)
  * systemd state                                      -> `systemctl is-active`
Classification (bucket) + evidence prose are the auditor's judgement, recorded per item.
Read-only: never writes outside proofs/v80/forensic/, never reads secrets.
"""
import hashlib, json, os, subprocess, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

REPO = '/root/provadia-forge'
OUT_DIR = os.path.join(REPO, 'proofs/v80/forensic')
GH = 'https://provadiacoin.com'
API = 'https://api.provadiacoin.com'
B1, B2, B3, B4, B5 = ('LIVE_AND_VERIFIED_IN_GIT', 'LIVE_ON_SERVER_BUT_UNCOMMITTED_OR_OUTSIDE_GIT',
                      'BUILT_IN_DRIVE_OR_REPO_BUT_UNMOUNTED_IN_LIVE_WORLD', 'MOUNTED_BUT_OUTDATED_OR_REGRESSED',
                      'INTENTIONALLY_UNARMED_AWAITING_FOUNDER_KEYS_OR_RUNPOD_GO')
SKIP_PARTS = ('/secrets', '.env', '.captain_owner_token', '/node_modules/', '.gguf', '.safetensors')

os.chdir(REPO)
TRACKED = set(subprocess.run(['git', 'ls-files', '-z'], capture_output=True).stdout.decode().split('\0'))
HEAD = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
ORIGIN = subprocess.run(['git', 'rev-parse', 'origin/main'], capture_output=True, text=True).stdout.strip()


def sha256_file(p, limit=600 * 1024 * 1024):
    if os.path.getsize(p) > limit:
        return 'SKIPPED_OVER_600MB'
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def measure_path(p, hash_dirs=True):
    if any(s in p for s in SKIP_PARTS):
        return {'path': p, 'skipped': 'secret-or-model-path policy'}
    r = {'path': p, 'exists': os.path.exists(p) or os.path.islink(p)}
    if not r['exists']:
        return r
    if os.path.islink(p):
        r['symlinkTo'] = os.readlink(p)
    rp = os.path.realpath(p)
    rel = rp[len(REPO) + 1:] if rp.startswith(REPO + '/') else None
    if os.path.isfile(rp):
        r['kind'] = 'file'
        r['bytes'] = os.path.getsize(rp)
        r['sha256'] = sha256_file(rp)
        if rel is not None:
            r['gitTracked'] = rel in TRACKED
        return r
    r['kind'] = 'dir'
    files, total = [], 0
    for root, dirs, fs in os.walk(rp, followlinks=False):
        dirs[:] = [d for d in dirs if d not in ('node_modules', '.git', '__pycache__', 'secrets')]
        for f in fs:
            fp = os.path.join(root, f)
            if os.path.islink(fp) and not os.path.exists(fp):
                continue
            try:
                total += os.path.getsize(fp)
            except OSError:
                continue
            files.append(fp)
    r['fileCount'] = len(files)
    r['bytes'] = total
    if rel is not None:
        r['gitTrackedFiles'] = sum(1 for fp in files if fp[len(REPO) + 1:] in TRACKED)
    if hash_dirs and len(files) <= 4000 and total <= 400 * 1024 * 1024:
        h = hashlib.sha256()
        for fp in sorted(files):
            h.update((os.path.relpath(fp, rp) + ' ' + sha256_file(fp) + '\n').encode())
        r['treeSha256'] = h.hexdigest()
        r['treeShaMethod'] = 'sha256 over sorted "relpath sha256(file)" lines'
    else:
        r['treeSha256'] = 'SKIPPED_TOO_LARGE_FOR_TREE_HASH'
    return r


def http(url):
    t0 = time.time()
    req = urllib.request.Request(url, headers={'User-Agent': 'provadia-forensic-audit-v80/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            body = resp.read(4 * 1024 * 1024)
            return {'url': url, 'status': resp.status, 'bytesRead': len(body), 'ms': round((time.time() - t0) * 1000)}
    except urllib.error.HTTPError as e:
        return {'url': url, 'status': e.code, 'ms': round((time.time() - t0) * 1000)}
    except Exception as e:  # noqa
        return {'url': url, 'status': None, 'error': type(e).__name__ + ': ' + str(e)[:120]}


def unit_state(u):
    a = subprocess.run(['systemctl', 'is-active', u], capture_output=True, text=True).stdout.strip()
    e = subprocess.run(['systemctl', 'is-enabled', u], capture_output=True, text=True).stdout.strip()
    res = subprocess.run(['systemctl', 'show', '-p', 'Result', '--value', u], capture_output=True, text=True).stdout.strip()
    return {'unit': u, 'active': a, 'enabled': e, 'lastResult': res}


W_PAGES = sorted(f for f in os.listdir(REPO) if f.startswith('w') and f.endswith('_world.html')) + \
    ['w13_social_universe.html', 'w15_agents.html', 'w_aet_01_aeternum_dna.html']
V65_ROUTES = ['affiliate-seo-v65', 'agents-v65', 'avatar-wardrobe-v65', 'avatars-v65', 'cities-v65', 'codex-501x',
              'embassies-aeternum-v65', 'facades-v65', 'interiors-v65', 'islands-v65', 'living-earth-v65',
              'omni-search-autofactory-v65', 'planets-v65', 'showroom-v65', 'treasury-v65', 'worlds-v65']
LEGACY_DIRS = ['orbital_hangar', 'walkin_estates', 'sanctuaries', 'museums', 'planets', 'sea_cities', 'earth_cities',
               'embassy_row', 'heraclea_serdica', 'the_arch', 'abyss_trident', 'harmonic-atlas', 'living-showroom',
               'living_solnik', 'living_canvas', 'computer', 'vault-quote']
LEGACY_PAGES = ['my_home.html', 'living_book.html', 'passport.html', 'wallet.html', 'coin.html', 'blockchain.html',
                'contracts_22.html', 'support_panel.html', 'status.html', 'rpg_comms.html', 'globe_film.html',
                'eye_of_eternity.html', 'founder-cockpit.html', 'command_wall_6platform.html', 'crew_room.html',
                'crew_university.html', 'karpathy_self_healer_v54.html', 'karpathy_loop_proof.html',
                'provadia_222_225_aerospace_mega_os.html', 'provadia_226_230_architecture_mega_os.html',
                'provadia_231_235_auto_rail_mega_os.html', 'three_dimensions_v70.html', 'v59_classic_civilization.html',
                'multiverse_v62_rev4.html', 'living_earth_v58_rev3.html', 'connected_empire_v63.html',
                'ep01_threshold_arch.html', 'ep02_animated_kingdom.html', 'ep03_cosmic_nebula.html',
                'ep04_ancient_origins.html', 'ep05_sky_megacity.html', 'surfer.html', 'telegram_panel.html',
                'house_panels.html', 'living_map.html', 'harmonic_atlas.html', 'nervous_system.html', 'worlds.html',
                's141_spatial_depth_window.html', 'explorer.html', 'badge_verifier.html', 'mint.html',
                'ai_capabilities_honesty_v26_1.html', 'dashboard.html', 'computer.html']

ITEMS = []


def add(id, category, title, bucket, evidence, paths=(), urls=(), units=(), v80=None, priority=None, era=None, hash_dirs=True):
    ITEMS.append(dict(id=id, category=category, title=title, bucket=bucket, era=era, evidence=evidence,
                      paths=list(paths), urls=list(urls), units=list(units), v80Overlap=v80, priority=priority,
                      hash_dirs=hash_dirs))


# ---------------- Bucket 1: live + verified in git (served by GitHub Pages from origin/main) ----------------
add('R-001', 'route', 'GATE-00 Citizen Passport landing (/)', B1,
    'index.html tracked; provadiacoin.com resolves to GitHub Pages (185.199.108-111.153) and serves HEAD bytes (sha match verified during audit).',
    paths=['index.html', 'gate00_supreme.html'], urls=[GH + '/'], era='v73->v79 cutover')
add('R-002', 'route', 'Canonical v77 Hyper-City world + 17 v78/v79 drop-in modules', B1,
    'v77-hypercity/index.html (HEAD sha == GH Pages sha). NOTE 3 modules have uncommitted edits (rpg engine, reliquary HUD, genesis hub) -> public site still shows HEAD versions until coordinator commits+pushes.',
    paths=['v77-hypercity'], urls=[GH + '/v77-hypercity/'], v80='Phase A git parity / hygiene (trophies wiring in rpg engine)', era='v77-v79')
add('R-003', 'software-suite', '495 Living-Book software workstations (/softwares/ + softwares/app/*.html)', B1,
    '495 app pages tracked and served (sample AP-01 200). All 495 carry an UNCOMMITTED support-desk edit (Phase A hygiene) -> live = HEAD until push.',
    paths=['softwares/index.html', 'softwares/app', 'softwares/manifests'], urls=[GH + '/softwares/', GH + '/softwares/app/AP-01.html'],
    v80='Phase A hygiene (support desk honesty)', era='v78-v79')
add('R-004', 'route', '/tools/ free tools shelf', B1, 'Referenced from v79 main menu (location.href=/tools/).', paths=['tools'], urls=[GH + '/tools/'])
add('R-005', 'route', '/captain/ founder gate (static shell on GH Pages; api.provadiacoin.com/captain -> :4572, 401 without token)', B1,
    'Static page 200; API route returns 401 (auth gate working).', paths=['captain'], urls=[GH + '/captain/', API + '/captain/'])
add('R-006', 'route', 'Referenced legacy destinations still linked from the v77 bundle (mint, book, suites, grand_prix, islands, archipelago, great_wall)', B1,
    'String references found in index.html + v77-hypercity bundle (counts recorded in audit scratch); pages tracked and 200.',
    paths=['mint', 'book', 'suites', 'grand_prix', 'islands', 'archipelago', 'great_wall'],
    urls=[GH + '/mint/', GH + '/book/', GH + '/suites/', GH + '/grand_prix/', GH + '/islands/', GH + '/archipelago/', GH + '/great_wall/'])
add('F-017', 'firewall', '17/17 BLUEPRINT_LOCK frozen 3D background files', B1,
    '`node scripts/verify_17_frozen_files.mjs` -> frozenFilesInLock 17, checks 34, failures 0, zeroDrift true (run 2026-12-24T21:25Z). `node /opt/provadia/verify_blueprint_wall.mjs` -> failures [].',
    paths=['BLUEPRINT_LOCK.json', 'world/celestial-citadel-orbit-v53.mjs', 'world/celestial_shaders_g_a1_03_v53.mjs'])
add('D-001', 'daemon', 'All-softwares hotbus :4575 (495 SKUs hot, 18,612 inner modules per /health)', B1, 'ExecStart file tracked in git.',
    paths=['v72_organism/hotbus/all_softwares_475_hotbus.mjs'], urls=[API + '/api/all-softwares/health'], units=['provadia-all-softwares-hotbus.service'])
add('D-002', 'daemon', 'Living-Matrix gateway + chat :4572 (Model #1/#2 router, 238 W15 agents)', B1, 'ExecStart tracked; /api/models/status 200 on api host.',
    paths=['v72_organism/runtime/provadia_v72_live_gateway.mjs', 'v72_organism/runtime/living_matrix_ws_and_chat.mjs'],
    urls=[API + '/api/models/status'], units=['provadia-model-agentd.service'])
add('D-003', 'daemon', '4-rail checkout service :4578 (code; Two-Regime enforcement)', B1,
    'Tracked. Regime B fiat block = REGIME_B_PREFIXES/REGIME_B_TYPES -> HTTP 403 on stripe/paypal. WA03 $245 Regime A tuple present. Arming status is item U-001.',
    paths=['v72_organism/runtime/live_stripe_paypal_4rail_service.mjs'], urls=[API + '/api/checkout/live/health'], units=['provadia-live-checkout.service'])
add('D-004', 'daemon', 'Liquid-metal healer (repo->webroot PROTECTED_LIVE_ROUTES every 1 s)', B1, 'Tracked.',
    paths=['v72_organism/healer/liquid_metal_healer.mjs'], units=['provadia-liquid-healer.service'])
add('D-005', 'daemon', 'Autonomous governor (30 min) + v72 self-improvement (hourly) timers', B1, 'Tracked; last runs Result=success.',
    paths=['v72_organism/daemons/autonomous_civilization_governor.mjs', 'v72_organism/daemons/self_improvement_daemon.mjs'],
    units=['provadia-autonomous-governor.timer', 'provadia-v72-self-improve.timer'])
add('A-001', 'asset-pack', 'W15 agent GLBs + Atlantis GLBs (models/w15_agents, models/atlantis)', B1, 'Tracked; /models/w15_agents/w15_captain_hero.glb 200 on GH Pages.',
    paths=['models/w15_agents', 'models/atlantis'], urls=[GH + '/models/w15_agents/w15_captain_hero.glb'])
add('A-002', 'asset-pack', 'Gemini master plates (v72_organism/assets/gemini_master_plates) + 6 vault 240-frame skin sequences (1,440 WebP)', B1,
    'Tracked (2a6d451a untracked 47 host-local symlinks only; real frames committed in 611c914a/eb861b96). Frame f0001 of skin_vid_0016 -> 200.',
    paths=['v72_organism/assets/gemini_master_plates', 'v72_organism/surfer_packs_247'],
    urls=[GH + '/v72_organism/assets/gemini_master_plates/plate_11.jpg', GH + '/v72_organism/surfer_packs_247/skin_vid_0016/f0001.webp'])
add('A-003', 'asset-pack', 'Drive v65.0 vault-skin live overlay drop-in + 1,086-video quote-studio drop-in & catalog (code/data parts)', B1,
    'Drive<->local name+size: provadia_1086_video_software_quote_dropin_v65.mjs EXACT, catalog EXACT; provadia_v65_live_suites_dropin.mjs 116,341 B local vs 116,342 B Drive (1-byte sanitize drift).',
    paths=['v65_lamborghini_visuals/provadia_1086_video_software_quote_dropin_v65.mjs', 'v65_lamborghini_visuals/provadia_1086_videos_custom_software_catalog_v65.json',
           'v65_lamborghini_visuals/provadia_v65_live_suites_dropin.mjs'])

# ---------------- Bucket 2: live on server but uncommitted / outside git ----------------
add('S-001', 'server-layer', 'server/opt_provadia/{v79,v78,runpod_v79_universal_r1_entity_bundle,forge,gateway} (targets of /opt/provadia symlinks)', B2,
    'Whole server/ tree untracked (git ls-files server -> 0). Runs support bot :4579, v79 watchdog, real-skills executors, 495-SKU registry. Public repo: must pass scan_secrets_before_commit before commit.',
    paths=['server/opt_provadia/v79', 'server/opt_provadia/v78', 'server/opt_provadia/runpod_v79_universal_r1_entity_bundle'],
    units=['provadia-support-bot.service', 'provadia-v79-watchdog.timer'], v80='Phase A git parity', priority='P0', hash_dirs=False)
add('S-002', 'daemon', 'Sovereign Director Supervisor v79 daemon (running, file untracked)', B2,
    'provadia-director-supervisor-v79.service ExecStart=/root/provadia-forge/src/sovereign_director_supervisor_daemon_v79.mjs which is `??` in git status; 903d8a9c commit message claims "Director Supervisor".',
    paths=['src/sovereign_director_supervisor_daemon_v79.mjs', 'src/sovereign_director_supervisor_v79.mjs'],
    units=['provadia-director-supervisor-v79.service'], v80='Phase A git parity', priority='P0')
add('S-003', 'tooling', 'v80 constitutional scripts (verify_17_frozen_files, verify_git_to_live_server_parity, scan_secrets_before_commit, sync_legacy_live_mirror, v80_*)', B2,
    'Present in worktree, untracked (`??`).',
    paths=['scripts/verify_17_frozen_files.mjs', 'scripts/verify_git_to_live_server_parity.mjs', 'scripts/scan_secrets_before_commit.mjs',
           'scripts/sync_legacy_live_mirror.mjs', 'scripts/v80_build_trophy_glbs.mjs', 'scripts/v80_support_desk_honesty.mjs', 'scripts/v80_vault_mp4_dedup.mjs'],
    v80='Phase A git parity', priority='P0')
add('S-004', 'server-layer', 'Legacy live mirror (271 files: api_v12, nexus, chain777111, gatehouse, computer, army-mcp, members, solnik, shim, room_v21, self-heal probe, api-gate-check.sh)', B2,
    'server/legacy_live_mirror/LEGACY_LIVE_MIRROR_MANIFEST.json rows=271 all MIRRORED, untracked. Gaps: solnik-brain mirrors only solnik-brain.mjs (tts-*.mjs, stt_worker.py, tts_piper_worker.py missing); comms-engine (173 MB) and state_v12 not mirrored.',
    paths=['server/legacy_live_mirror'], v80='Phase A git parity', priority='P0')
add('S-005', 'git', '514 tracked files modified + 2 staged deletions, not committed/pushed (public GH Pages = HEAD 903d8a9c)', B2,
    'git status: 514 " M" (495 softwares/app, 3 v77 modules, 5 daemons, 3 runtime, config/v79_3600 quests manifest, downloads/five_doors_manifest_v79.json, .gitignore) + D v72_organism/memory/{paperclip_council_wal,ruflo_delta_reasoning_bank_wal}.sqlite + 12 untracked roots.',
    paths=['.gitignore', 'config/v79_3600_multifloor_quests_manifest.json', 'downloads/five_doors_manifest_v79.json'], v80='Phase A (coordinator commit)', priority='P0')
add('S-006', 'asset-pack', 'v80 trophy GLBs (assets/trophies, 12 GLB + manifest) wired into v79 RPG engine', B2,
    'Untracked; GH Pages /assets/trophies/* -> 404; api host alias /assets/trophies/ serves webroot copy. Modified rpg engine references them -> must commit trophies together with the engine edit or public world gets 404s.',
    paths=['assets/trophies', '/var/www/provadiacoin/assets/trophies'], urls=[GH + '/assets/trophies/trophies_manifest_v80.json', API + '/assets/trophies/trophies_manifest_v80.json'],
    v80='Phase A hygiene (trophies)', priority='P0')
add('S-007', 'asset-pack', 'vault-skins-495 (495 SKU 48-frame skins + holo previews) served from webroot via api.provadiacoin.com alias', B2,
    'Intentionally outside git (size). softwares/app/*.html load API_BASE + /vault-skins-495/<SKU>/frames/f_NN.webp; CORS * verified; GH Pages path 404 (expected). Manifest softwares/manifests/provadia_495_unique_video_packages_v78.json is tracked.',
    paths=['/var/www/provadiacoin/vault-skins-495', 'softwares/manifests/provadia_495_unique_video_packages_v78.json'],
    urls=[API + '/vault-skins-495/SW-164/frames/f_01.webp', GH + '/vault-skins-495/SW-164/frames/f_01.webp'], priority='P2', hash_dirs=False)
add('S-008', 'asset-pack', '/opt/provadia media stores (vault_mp4s 3.0 GB, media 1.3 GB, surfer_frames_v14 338 MB)', B2,
    'Outside git by design (binary). /media/ and /surfer_frames_v14/ aliased on api host. Needs a hashed manifest committed instead of bytes.',
    paths=['/opt/provadia/vault_mp4s', '/opt/provadia/media', '/opt/provadia/surfer_frames_v14'], priority='P2', hash_dirs=False)
add('S-009', 'daemon', 'Legacy civilization API v12 :4535 (File 218 provadia_rpg_agents_v15.mjs, nervous system v18, model plant v13, ruflo v47, living grid)', B2,
    'Running (/opt/provadia/api_v12, outside repo; mirror untracked). POLICY FLAG: /api/models/router reports 4 ACTIVE external LLM roads (ollama.com default gpt-oss:20b callsOk=33,580; openrouter :free; NVIDIA NIM nemotron; HF router) with encrypted creds in /etc/credstore.encrypted (names only inspected). Contradicts v72 "zero Ollama/OpenRouter" lock (scripts/verify_zero_ollama_openrouter.mjs) and the sovereign dual-model claim.',
    paths=['/opt/provadia/api_v12/vps_api_server/provadia_civilization_api_server_v12.mjs', '/opt/provadia/api_v12/vps_api_server/provadia_rpg_agents_v15.mjs',
           '/opt/provadia/api_v12/vps_api_server/provadia_model_plant_v13.mjs', '/opt/provadia/api_v12/src/ruflo_v47_cleanroom.mjs'],
    units=['provadia-api-v12.service'], priority='P0')
add('S-010', 'daemon', 'Solnik keeper :8730 (api.provadiacoin.com /) + Solnik-brain :8750 (brain.provadiacoin.com)', B2,
    'Outside repo. POLICY FLAG ($): /health on both reports model "claude-sonnet-5-5" (llm:true) and solnik-brain tts:"gemini" (generativelanguage.googleapis.com) -> external paid APIs reachable from public endpoints; conflicts with $0.00 law. stt: faster-whisper tiny.en local (CPU).',
    paths=['/opt/provadia/solnik/server.js', '/opt/provadia/solnik-brain/solnik-brain.mjs', '/opt/provadia/solnik-brain/tts-gemini.mjs',
           '/opt/provadia/solnik-brain/tts-kokoro.mjs', '/opt/provadia/solnik-brain/tts-piper.mjs', '/opt/provadia/solnik-brain/stt_worker.py'],
    units=['provadia-solnik.service', 'provadia-solnik-brain.service'], urls=[API + '/'], priority='P0')
add('S-011', 'daemon', 'Chain 777111 mainnet (:8577 rpc proxy, :4532) + hardhat node :8576 + gatehouse mainnet :8740 / devnet :8742', B2,
    'Outside repo (mirror has 3 chain777111 files + gatehouse.mjs). rpc.provadiacoin.com / -> 200 GET (502 on HEAD).',
    paths=['/opt/provadia/chain777111/scripts/launch_provadia_mainnet_777111.mjs', '/opt/provadia-gatehouse/gatehouse.mjs'],
    units=['provadia-chain-777111.service', 'provadia-gatehouse-mainnet.service', 'provadia-gatehouse-devnet.service'], urls=['https://rpc.provadiacoin.com/'], priority='P1')
add('S-012', 'daemon', 'Misc legacy daemons: army-mcp :8760, members :8731, solnik-shim :11435, room adapter :4539, computer :4595, nexus (next-server) :3000', B2,
    'All active; code outside repo (mirrored, uncommitted).',
    paths=['/opt/provadia/army-mcp/server.py', '/opt/provadia/members/server.js', '/opt/provadia/shim/solnik-shim.js', '/opt/provadia/room_v21/v18_switch_adapter.py',
           '/opt/provadia-computer/provadia_computer_service.mjs'],
    units=['provadia-army-mcp.service', 'provadia-members.service', 'provadia-shim.service', 'provadia-room-adapter.service', 'provadia-computer.service', 'provadia-nexus.service'],
    urls=['https://nexus.provadiacoin.com/'], priority='P2')
add('S-013', 'infra', 'systemd unit files (35 provadia* units on host; 4 in server/systemd)', B2,
    'Only provadia-director-supervisor-v79, model3-llama, v72-self-improve(.service/.timer) are copied into server/systemd (untracked). 31 units (incl. checkout, hotbus, gateway, models, api-v12 + drop-in v50-autonomy.conf) exist only in /etc/systemd/system.',
    paths=['server/systemd', '/etc/systemd/system/provadia-live-checkout.service', '/etc/systemd/system/provadia-api-v12.service'], v80='Phase A git parity', priority='P1')
add('S-014', 'infra', 'nginx config for api.provadiacoin.com (+ provadia-v12-api-locations.conf, v12-zones) and brain/nexus/rpc vhosts', B2,
    'Host-only; server/nginx holds only provadia-v80-gltf-mime.conf + provadia-v80-trophies-location.conf. brain vhost contains capability-style army-mcp URL paths -> redact before committing.',
    paths=['server/nginx', '/etc/nginx/sites-enabled/api.provadiacoin.com', '/etc/nginx/provadia-v12-api-locations.conf'], v80='Phase A git parity', priority='P1')
add('S-015', 'model', 'llama.cpp model services: clerk :4680 (nano), Model #1 :4681, Model #2 :4682, Model #3 :4683 (DeepSeek-R1-Distill-Qwen-1.5B base, untrained)', B2,
    'GGUF weights intentionally outside git (frozen law: never touch). Unit files for 4680/4681/4682 not in repo.',
    units=['provadia-clerk-4680.service', 'provadia-model1-llama.service', 'provadia-model2-llama.service', 'provadia-model3-llama.service'], priority='P2')
add('S-016', 'voice', 'Local voice stack: piper TTS (/opt/provadia/piper, en_US-ryan high/medium), faster-whisper tiny.en STT venv, kokoro TTS shim', B2,
    'Outside git. kokoro: only solnik-brain/tts-kokoro.mjs + llama.cpp kokoro sources; no kokoro weights located. Live solnik-brain currently uses TTS_MODE=gemini (external).',
    paths=['/opt/provadia/piper/voices', '/opt/provadia/solnik-brain/stt_worker.py'], v80='later: local Whisper + Kokoro voice (v80 Prompt #2)', priority='P1')
add('S-017', 'tooling', 'RuFlo: no npm/global ruflo or claude-flow install on host; in-repo read-only bridge only', B2,
    '`npm ls -g` -> corepack, npm only; no ~/.npm/_npx; find / -iname "*ruflo*|*claude-flow*" -> only v72_organism/tools/ruflo_deltas/* (tracked) + /opt/provadia/api_v12/src/ruflo_v47_cleanroom.mjs (outside git) + backups. v80 blueprint asks for MIT ruvnet/ruflo 98-agent swarm.',
    paths=['v72_organism/tools/ruflo_deltas', '/opt/provadia/api_v12/src/ruflo_v47_cleanroom.mjs'], v80='Phase A skills/shield (/ruflo trigger pending)', priority='P1')

# ---------------- Bucket 3: built (Drive / repo) but unmounted from the live canonical world ----------------
add('U-W29', 'world', '29 World pages W01-W29 + W13 social + W15 agents + W-AET-01 Aeternum DNA', B3,
    'All tracked and HTTP 200 on GH Pages, but 0 string references from index.html or the v77-hypercity bundle (2-page cutover 4a08a07e made / -> passport -> v77 the only path). Reachable only by direct URL.',
    paths=W_PAGES, urls=[GH + '/' + p for p in ('w01_eternal_archive_world.html', 'w15_agents.html', 'w29_sovereign_shield_world.html')], priority='P1', era='v8-v54')
add('U-V65', 'asset-pack', 'v65.x suite routes (agents, interiors, facades, treasury, living-earth, embassies-aeternum, cities, islands, planets, worlds, showroom, avatars, wardrobe, affiliate-seo, omni-search, codex-501x)', B3,
    'Drive v65.2/v65.3/v65.5 packages match local files EXACT by name+size (interiors 13/15, facades 14/16, treasury 13/14, agents 10/13, living-earth 14/18, embassies 13/17). Routes 200 but 0 references from the canonical v77 bundle; drop-ins are loaded only by legacy hubs (e.g. living_book.html loads the Lamborghini autoloader).',
    paths=V65_ROUTES, urls=[GH + '/' + r + '/' for r in ('interiors-v65', 'agents-v65', 'treasury-v65')], priority='P1', era='v65.0-v65.6')
add('U-LEG', 'route', 'Legacy hubs & engines (orbital_hangar, walkin_estates, sanctuaries, museums, planets, sea/earth cities, embassy_row, heraclea_serdica, the_arch, abyss_trident, harmonic-atlas, living-showroom, living_solnik, living_canvas, computer (File 298 offline Linux workbench), vault-quote (1,086-video Quote Studio))', B3,
    'Tracked, 200, unreferenced from canonical world. v79 Master Drop Section 23 items 10-13 say these are "folded into" the v79 hub, but v79_genesis_to_head_nothing_left_behind_hub.mjs only renders descriptive panels + OJK PDF tiles; it never links/mounts these built pages.',
    paths=LEGACY_DIRS, urls=[GH + '/computer/', GH + '/vault-quote/', GH + '/living_solnik/'], priority='P1', era='v12-v63')
add('U-PAG', 'route', 'Legacy single pages (my_home, living_book, passport, wallet, coin, contracts_22, rpg_comms, eye_of_eternity, globe_film, mega-OS 222-235, ep01-ep05, v59/v62/v63/v70 era pages ...)', B3,
    'Tracked, 200, unreferenced from canonical world.', paths=LEGACY_PAGES, urls=[GH + '/my_home.html', GH + '/living_book.html'], priority='P2')
add('U-GA106', 'asset-pack', 'Drive G-A1-06 Magical Mechanical Architecture Lab (8 MECH GLBs + lab HTML + test results)', B3,
    'Drive folder 1GjtNw2b7evXYqMv4nu_K5Werj3oLEiss: 17 files, 0 found locally by name (ABSENT: G-A1-06-MECH-01..08 .glb, PROVADIA_G_A1_06_Magical_Mechanical_Architecture_Lab.html, test suite JSON).',
    priority='P1', era='2026-12-05')
add('U-GA103', 'asset-pack', 'Drive G-A1-03 Cinematic Atmosphere workbench/dossier (shader wrapper itself IS live & frozen)', B3,
    'Drive folder 16EjlZZpN5kIyL5qOzAuvtnTZbPmSFIdg: 16 files, 0 found locally by name; but world/celestial_shaders_g_a1_03_v53.mjs + shaders/v53/*.glsl are tracked & frozen (BLUEPRINT_LOCK). Workbench HTML + 6 4K plates unmounted.',
    paths=['world/celestial_shaders_g_a1_03_v53.mjs', 'shaders/v53'], priority='P2', era='2026-12-05/v53')
add('U-V650', 'asset-pack', 'Drive v65.0 every-world 4K cinema engine HTML + 139-software vault-video surfer workstation HTML', B3,
    'ABSENT locally: PROVADIA_EVERY_WORLD_4K_VIDEO_AND_ANIMATED_CINEMA_ENGINE_v65.html (4,399,253 B), PROVADIA_V65_ALL_139_SOFTWARES_REAL_VAULT_VIDEO_SURFER_WORKSTATION.html (4,503,741 B). Sky-dome drop-in + registry are EXACT in repo; 4 WORLD_PLATE jpgs present by name (sizes differ).',
    paths=['v65_lamborghini_visuals/provadia_4k_world_skydome_dropin_v65.mjs', 'v65_lamborghini_visuals/assets/worlds_4k_v65/plates'], priority='P2', era='v65.0')
add('U-QS', 'software-suite', '1,086-video Free Vault & Custom Software Quote Studio (full HTML studio)', B3,
    'Drive HTML PROVADIA_1086_VIDEOS_FREE_VAULT_AND_CUSTOM_SOFTWARE_QUOTE_STUDIO_v65.html (1,536,940 B) ABSENT; /vault-quote/index.html exists (route 200) but is unreferenced; checkout sells QUOTE-STUDIO-149/399/1250 (Regime A).',
    paths=['vault-quote/index.html'], urls=[GH + '/vault-quote/'], priority='P1', era='v65.0')
add('U-F218', 'agent-cohort', 'File 218 Agents-inside-RPG v15 pilot (W15 interactive agents)', B3,
    'Module live inside api_v12 (:4535) outside git: provadia_rpg_agents_v15.mjs 82,915 B (sha recorded); lib/pilot_interactive_agents.json EXACT vs Drive; Drive dossier/proof JSONs (FILE_218_*) ABSENT locally; external roads = OpenRouter/NVIDIA/Ollama/HF (env NAMES: OPENROUTER_API_KEY, NVIDIA_API_KEY, OLLAMA_API_KEY, HF_TOKEN). v77 world does not call /api/rpg/* of v12.',
    paths=['/opt/provadia/api_v12/vps_api_server/provadia_rpg_agents_v15.mjs', 'lib/pilot_interactive_agents.json', 'vps-kit/PROVADIA_v12_2_API_BACKSERVER_VPS_KIT.zip'], priority='P1', era='v15/File 218')
add('U-ARCH', 'git-history', 'Pre-overhaul site (2,762 files deleted 2026-12-11 in 48574127: listings 1,679, grand-library 450, scroll-demo 241, knock 123, design 54, worlds 44, engines 20 ...)', B3,
    'Preserved on origin/archive/pre-overhaul-2026-12-11 (f2ba3e1b). Not live. Only 9 deletion commits in 4,286; other deletions: 47 host-local symlinks (2a6d451a), 2 orphaned v22 js modules (abd5a42f), 5 unused mint frames, gate-devnet temp page.',
    priority='P3', era='v1-v8')
add('U-LWIN', 'agent-cohort', 'LWIN-001 World Wardens (WA01..WA30) - skill + patrol ticks exist, no embodied cohort module', B3,
    'v72_organism/skills/living-world-lwin/SKILL.md (1,395 B) + /opt/provadia/runtime_state/lwin_patrol_ticks.jsonl; no "v0.3.0" string found; v80 target = 286 agents (246 CLASS_07 + 30 LWIN + 10 specialists) vs 238 live.',
    paths=['v72_organism/skills/living-world-lwin/SKILL.md', '/opt/provadia/runtime_state/lwin_patrol_ticks.jsonl'], v80='later: 286 agents', priority='P1')

# ---------------- Bucket 4: mounted but outdated / regressed ----------------
add('M-HAE01', 'world', 'HA-E01 exhibition station: live v11.5, Drive has v12.0 RC1 Founder-complete', B4,
    '/ha_e01/ (200) carries HA_E01_V11_5_* reports, last touched b0adf423 (v52). Drive FILE_330 (19 files) has v12.0 dossier/telemetry/soundscape - ABSENT locally except HA_E01_V12_0_COMPLETE_VERIFICATION_REPORT.json. V25 register: live promotion on Guardian HOLD -> Founder decision.',
    paths=['ha_e01', 'v65_lamborghini_visuals/HA_E01_V12_0_COMPLETE_VERIFICATION_REPORT.json'], urls=[GH + '/ha_e01/'], priority='P2', era='v11.5/v12')
add('M-CUT', 'route', 'Cutover redirect stubs: /v75-hypercity/, /v76-hypercity/, /world-01-prototype/, /nervous-system/, /dashboard/, /worlds/', B4,
    '1,106-1,393 B location.replace stubs since 4a08a07e (Founder Section 12 cutover). Full pages preserved as index.backburner_v73/v78.html (unrouted). Intentional regression by order - listed so nothing is forgotten.',
    paths=['v75-hypercity', 'v76-hypercity', 'world-01-prototype', 'nervous-system', 'dashboard', 'worlds'],
    urls=[GH + '/v75-hypercity/', GH + '/v76-hypercity/', GH + '/world-01-prototype/', GH + '/nervous-system/', GH + '/worlds/'], priority='P3')
add('M-IDX', 'route', 'Directory routes without index.html: /engines/, /downloads/, /legal/ (404) while their files are 200', B4,
    'GH Pages 404 on directory URL; legal/privacy.html, downloads/The_Book_of_PROVADIA_v54.pdf 200.',
    paths=['engines', 'downloads', 'legal'], urls=[GH + '/engines/', GH + '/downloads/', GH + '/legal/', GH + '/legal/privacy.html'], priority='P2')
add('M-API', 'route', 'Broken client endpoint: v79 main menu calls /api/security/sessions/list (404 on api host)', B4,
    'v77-hypercity/v79_main_menu_five_doors_and_notification_center.mjs line ~585; GET returns 404 {"ok":false,...}.',
    paths=['v77-hypercity/v79_main_menu_five_doors_and_notification_center.mjs'], urls=[API + '/api/security/sessions/list?passportId=audit'], priority='P1')
add('M-5DR', 'software-suite', 'Five Native Doors: UI says v79, installers are v59.0.0 binaries (302 -> Google Drive)', B4,
    '/api/ota/latest-manifest -> binaryBuildVersion 59.0.0, status FIVE_DOORS_V79_OTA_MANIFEST_ACTIVE_BASE_V59_BINARIES (honest note present). /downloads/five-doors/*.exe -> 302 to drive.google.com.',
    urls=[API + '/api/ota/latest-manifest'], v80='Phase A hygiene (five doors)', priority='P2')
add('M-REG', 'commerce', 'Two-Regime enforcement misses vehicles', B4,
    'REGIME_B_PREFIXES/REGIME_B_TYPES cover property, NFTs, ads, planets, islands - no vehicle/hypercar/eVTOL/vessel prefix or type; Founder law puts virtual vehicles in Regime B (Coin/Chain 777111 only). Must be added before v80 vehicles/#336 naval commerce.',
    paths=['v72_organism/runtime/live_stripe_paypal_4rail_service.mjs'], v80='later: vehicles / #336 naval / commerce', priority='P1')
add('M-WR', 'infra', 'Hostinger webroot mirror stale vs repo (8 files older; 98 vs 186 top-level entries)', B4,
    'Webroot is NOT the public site (GH Pages is). 2,388 shared files identical, 8 differ (webroot older: 404.html, css/provadia_mechanical_horology_v54.css, src/solnik_dual_brain_v56.mjs, src/suites/engine/evolution_20blade_hologram_dock.mjs, v59_classic_civilization.html, w28_constellation_of_minds_world.html, v75/v76 backburner). Only api-host aliases (vault-skins-495, softwares/app, softwares/manifests, assets/trophies) are publicly served from webroot.',
    paths=['/var/www/provadiacoin/404.html', '404.html'], priority='P3')
add('M-WD', 'daemon', 'v79 watchdog intermittently exits 1 (servicesUp 6/7)', B4,
    'journalctl: 1 failure in last 15 min of 60 s cadence; probe timeout 4.5 s on model endpoints while workers restart gateway. Not a hard outage.',
    paths=['/opt/provadia/v79/watchdog_and_daily_pqc_backup.mjs'], units=['provadia-v79-watchdog.timer', 'provadia-v79-watchdog.service'], priority='P2')
add('M-AGT', 'agent-cohort', 'W15 embodied agents: 238 live vs v80 target 286 (+98 ruflo swarm)', B4,
    '/api/models/status w15Agents.totalEmbodiedAgents=238; v80 Master Blueprint Prompt #2 requires 286 (246 CLASS_07 + 30 LWIN-001 wardens + 10 specialists).',
    urls=[API + '/api/models/status'], v80='later: 286 agents', priority='P1')

# ---------------- Bucket 5: intentionally unarmed ----------------
add('U-001', 'commerce', 'LIVE 4-rail checkout (Stripe/PayPal hosted + Solana PROVADIA Coin + Chain 777111)', B5,
    '/api/checkout/live/health: checkoutMode LIVE, signAllowed true, keysConfiguredByFounder false, gate23Status WEBHOOK_AND_SERVICE_VERIFIED_AWAITING_FOUNDER_LIVE_KEYS, receiptsStoredCount 0, activeFallbackRails [solana_provadia_coin, chain_777111].',
    urls=[API + '/api/checkout/live/health'], units=['provadia-live-checkout.service'], priority='FOUNDER')
add('U-002', 'commerce', 'OneJobKits Living PDFs #01-#10 priced ($19/$49, Regime A) with NO deliverable files', B5,
    '0 matching PDFs on host (only The_Book_of_PROVADIA_v54.pdf); Drive name search "Living PDF" -> 0 results. Must not arm these SKUs until real files exist (zero-fake-receipt law).',
    paths=['v77-hypercity/v79_genesis_to_head_nothing_left_behind_hub.mjs'], priority='P0-before-arming')
add('U-003', 'support', '@ProvadiaSupportBot Telegram long-polling', B5,
    '/api/panel/support/status: telegramLongPollingActive false, emailDeskRelayActive true, envVaultStatus exists+chmod600, exposedPublicEmailCount 0.',
    urls=[API + '/api/panel/support/status'], units=['provadia-support-bot.service'], priority='FOUNDER')
add('U-004', 'model', 'RunPod v79 universal R1 entity bundle (staged, never launched; $0.00)', B5,
    'server/opt_provadia/runpod_v79_universal_r1_entity_bundle staged (untracked); no RunPod spend.',
    paths=['server/opt_provadia/runpod_v79_universal_r1_entity_bundle'], priority='RUNPOD_GO', hash_dirs=False)
add('U-005', 'blockchain', 'Golden Wall 0/47 bricks, Day-Book 0 entries, PMUSD pool seed / cross-chain bridge held; AI wallet signing disabled', B5,
    'solnik /health wall.bricks 0 of 47; checkout goldenWallDayBookEntries 0; LWIN ticks walletSigningAllowedForAi false; V25 register item 10.',
    urls=[API + '/'], priority='FOUNDER')
add('U-006', 'auth', 'OAuth doors 2-7 (Apple, Microsoft, X, YouTube, TikTok, Instagram)', B5,
    'Encrypted creds present only for Google (+ model roads) in /etc/credstore.encrypted (names only). V25 register: doors 2-7 answer honest 503.', priority='FOUNDER')
add('U-007', 'model', 'Model #3 :4683 DeepSeek-R1-Distill-Qwen-1.5B base (untrained)', B5,
    'Health 200; weights untrained base -> not to be presented as trained PROVADIA model until RunPod GO.', units=['provadia-model3-llama.service'], priority='RUNPOD_GO')


def main():
    t0 = time.time()
    urls = sorted({u for it in ITEMS for u in it['urls']})
    with ThreadPoolExecutor(max_workers=4) as ex:
        http_res = dict(zip(urls, ex.map(http, urls)))
    out_items = []
    for it in ITEMS:
        hd = it.pop('hash_dirs')
        rec = dict(it)
        rec['measuredPaths'] = [measure_path(p if p.startswith('/') else os.path.join(REPO, p), hash_dirs=hd) for p in it['paths']]
        rec['http'] = [http_res[u] for u in it['urls']]
        rec['systemd'] = [unit_state(u) for u in it['units']]
        out_items.append(rec)
    counts = {}
    for r in out_items:
        counts[r['bucket']] = counts.get(r['bucket'], 0) + 1
    doc = {
        'schema': 'provadia.v80.forensic_gap_ledger.v1',
        'title': 'PROVADIA V1->V79 Complete Historical Forensic Audit & Gap Ledger',
        'generatedAtUtc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        'generator': 'proofs/v80/forensic/build_forensic_ledger_v80.py',
        'gitHead': HEAD, 'originMain': ORIGIN, 'trackedFiles': len(TRACKED),
        'publicHosting': {'provadiacoin.com': 'GitHub Pages (gchkodrov-debug/provadia main, CNAME) - live == pushed origin/main',
                          'api.provadiacoin.com': 'Hostinger VPS nginx -> local daemons + selected webroot aliases',
                          'brain/nexus/rpc.provadiacoin.com': 'Hostinger VPS nginx -> :8750 / :3000 / :8577'},
        'bucketCounts': counts, 'itemCount': len(out_items), 'httpChecks': len(urls),
        'elapsedSec': round(time.time() - t0, 1),
        'items': out_items, 'credit': 'A PROVADIA Production.'
    }
    path = os.path.join(OUT_DIR, 'PROVADIA_V1_TO_V79_COMPLETE_FORENSIC_AUDIT_AND_GAP_LEDGER_2026-12-24.json')
    with open(path, 'w') as f:
        json.dump(doc, f, indent=1)
    print(json.dumps({'written': path, 'items': len(out_items), 'bucketCounts': counts, 'httpChecks': len(urls), 'elapsedSec': doc['elapsedSec']}, indent=1))


if __name__ == '__main__':
    main()
