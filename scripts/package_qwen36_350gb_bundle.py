#!/usr/bin/env python3
"""PROVADIA v72.0.0 — Upgrade 8 (Phase 3C): Packager & Isolated Portability Verifier for
`PROVADIA_v72_QWEN36_35B_A3B_WHOLE_UNIVERSE_350GB_BUNDLE.tar.gz`

1. Packages under top-level directory `provadia_v72_qwen36_350gb_bundle/` with root
   `LAUNCH_QWEN36_350GB_ONE_COMMAND.sh` + `README.md`, the 100% Whole-Universe Master Corpus
   (`provadia_v72_whole_universe_qwen36_master_corpus.jsonl` + `WHOLE_UNIVERSE_COVERAGE_AUDIT.json` +
   `held_out_20_whole_universe_eval.jsonl`), all 29 deterministic lanes, Whole-Organism MCP Bus,
   Upgrades 1–8 tools (including `paperclip_council`), and `generate_stage_b_verified_self_play.mjs`.
2. Unpacks into `/tmp/test_isolated_qwen36_unpack` (completely outside `/root/provadia-forge`!) and executes:
     a) `bash LAUNCH_QWEN36_350GB_ONE_COMMAND.sh --preflight` (verifying all 5 bug fixes!)
     b) `node scripts/generate_stage_b_verified_self_play.mjs --count 36 ...` (proving 0 missing imports!)
3. Writes `v72_organism/qwen36_350gb_forge/BUNDLE_QWEN36_350GB_MANIFEST.json`.
Sole Credit: A PROVADIA Production.
"""

import hashlib
import io
import json
import os
import shutil
import subprocess
import tarfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path("/root/provadia-forge")
BUNDLE_NAME = "PROVADIA_v72_QWEN36_35B_A3B_WHOLE_UNIVERSE_350GB_BUNDLE.tar.gz"
TMP_TAR = Path(f"/tmp/{BUNDLE_NAME}")
REPO_TAR = ROOT / "v72_organism/qwen36_350gb_forge" / BUNDLE_NAME
TOP_DIR = "provadia_v72_qwen36_350gb_bundle"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(8 * 1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def add_text_file(tf: tarfile.TarFile, arcname: str, content: str, mode: int = 0o644):
    raw = content.encode("utf-8")
    ti = tarfile.TarInfo(name=arcname)
    ti.size = len(raw)
    ti.mode = mode
    ti.mtime = int(datetime.now(timezone.utc).timestamp())
    tf.addfile(ti, io.BytesIO(raw))


def main():
    launcher_sh = ROOT / "v72_organism/qwen36_350gb_forge/LAUNCH_QWEN36_350GB_ONE_COMMAND.sh"
    os.chmod(launcher_sh, 0o755)

    audit = json.loads((ROOT / "v72_organism/datasets/WHOLE_UNIVERSE_COVERAGE_AUDIT.json").read_text(encoding="utf-8"))
    total_traj = audit["totalDeduplicatedTrajectories"]

    readme_md = "\n".join([
        "# PROVADIA v72.0.0 — ZERO-BUG QWEN3.6-35B-A3B WHOLE-UNIVERSE 350GB RUNPOD BUNDLE",
        "",
        "**Production Credit:** A PROVADIA Production.  ",
        "**Target Model #2 (Paperclip Seat 2):** `Qwen/Qwen3.6-35B-A3B` (`Apache-2.0`, `35B` Total / `3B` Active Sparse-MoE)  ",
        f"**Whole-Universe Corpus:** `{total_traj:,}` SHA-256 deduplicated trajectories (`332` Softwares, `18,376` Modules across `29` Lanes, `172` 3D Worlds/Cities/Multiverse, `36/36` EVOLUTION, Upgrades `1–8` + Paperclip 2-Seat Handoffs)  ",
        "**Target Pod:** `1x NVIDIA RTX PRO 6000 Blackwell 96 GB` + **`>= 300–350 GB` Container Disk** (`~2.5–3.5 hours` = `~$7–$10`)  ",
        "",
        "## One-Command Launch on RunPod (350GB Container Disk)",
        "```bash",
        f"tar -xzf {BUNDLE_NAME} && cd {TOP_DIR} && bash LAUNCH_QWEN36_350GB_ONE_COMMAND.sh",
        "```",
        "",
        "## Export Output (Zero Drive Token Needed on Pod)",
        "All verified deliverables are staged automatically inside `/workspace/EXPORT_READY/`:",
        "- `provadia-v72-qwen3.6-35b-a3b-agentic-coder-q4_k_m.gguf`",
        "- `best_adapter.tar.zst`",
        "- `qwen36_sft_metrics.json`",
        "- `SHA256SUMS_QWEN36.txt`",
        "",
    ])
    (ROOT / "v72_organism/qwen36_350gb_forge/README_QWEN36_350GB.md").write_text(readme_md, encoding="utf-8")

    include_files = [
        "ORGANISM_GENESIS_TO_HEAD_GRAPH.json",
        "BLUEPRINT_LOCK.json",
        "v68/autoSproutVein.mjs",
        "api_static/services51.json",
        "computer/index.html",
        "computer/circuit_exhibit.html",
        "scripts/generate_stage_b_verified_self_play.mjs",
        "v72_organism/datasets/provadia_v72_whole_universe_qwen36_master_corpus.jsonl",
        "v72_organism/datasets/WHOLE_UNIVERSE_COVERAGE_AUDIT.json",
        "v72_organism/datasets/held_out_20_whole_universe_eval.jsonl",
        "v72_organism/catalog/softwares_221_registry.json",
        "v72_organism/catalog/softwares_222_235_expansion_registry.json",
        "v72_organism/catalog/sovereign_model_candidates.json",
        "v72_organism/modules/modules_7276_registry.json",
        "v72_organism/modules/modules_1400_mega_engineering_registry.json",
        "v72_organism/engines/ProvadiaDynastySeal221.lean",
        "v72_organism/commerce/world_graph_156plus.json",
        "v72_organism/brain_atlas/self_atlas.json",
        "v72_organism/memory/verified_episodes_rfc6962_journal.jsonl",
        "v72_organism/vendor_oss/LICENSES_AND_SHAS.json",
        "v72_organism/vendor_oss/proactive-coco/LICENSE",
        "v72_organism/vendor_oss/coco-voice/LICENSE",
    ]

    include_dirs = [
        "computer/js",
        "computer/assets",
        "v72_organism/qwen36_350gb_forge",
        "v72_organism/constitution",
        "v72_organism/lanes",
        "v72_organism/kernel",
        "v72_organism/distribution",
        "v72_organism/evolution",
        "v72_organism/vision",
        "v72_organism/voice",
        "v72_organism/rlvr",
        "v72_organism/agent_harness",
        "v72_organism/tools",
        "v72_organism/provadia_dev/core",
        "v72_organism/vendor_oss/proactive-coco/lib/sensing",
    ]

    TMP_TAR.unlink(missing_ok=True)
    added_count = 0

    with tarfile.open(TMP_TAR, "w:gz", compresslevel=6) as tf:
        root_launcher = (
            "#!/usr/bin/env bash\n"
            "set -euo pipefail\n"
            "DIR=\"$(cd \"$(dirname \"${BASH_SOURCE[0]}\")\" && pwd)\"\n"
            "exec bash \"${DIR}/v72_organism/qwen36_350gb_forge/LAUNCH_QWEN36_350GB_ONE_COMMAND.sh\" \"$@\"\n"
        )
        add_text_file(tf, f"{TOP_DIR}/LAUNCH_QWEN36_350GB_ONE_COMMAND.sh", root_launcher, mode=0o755)
        add_text_file(tf, f"{TOP_DIR}/README.md", readme_md, mode=0o644)
        added_count += 2

        for rel in include_files:
            src = ROOT / rel
            if not src.exists():
                raise FileNotFoundError(f"Missing required bundle file: {src}")
            tf.add(src, arcname=f"{TOP_DIR}/{rel}")
            added_count += 1

        for drel in include_dirs:
            base = ROOT / drel
            if not base.exists():
                raise FileNotFoundError(f"Missing required bundle dir: {base}")
            for fp in sorted(base.rglob("*")):
                if fp.is_dir():
                    continue
                if (
                    "__pycache__" in fp.parts
                    or "out_qwen36_v72" in fp.parts
                    or fp.name == BUNDLE_NAME
                    or fp.suffix in (".pyc", ".gguf", ".imatrix", ".zst", ".sqlite-wal", ".sqlite-shm")
                ):
                    continue
                rel_p = fp.relative_to(ROOT).as_posix()
                tf.add(fp, arcname=f"{TOP_DIR}/{rel_p}")
                added_count += 1

    # Isolated unpack & preflight + Stage B self-play smoke test outside /root/provadia-forge!
    test_dir = Path("/tmp/test_isolated_qwen36_unpack")
    shutil.rmtree(test_dir, ignore_errors=True)
    test_dir.mkdir(parents=True, exist_ok=True)
    with tarfile.open(TMP_TAR, "r:gz") as tf:
        tf.extractall(test_dir)

    unpacked_root = test_dir / TOP_DIR
    pf = subprocess.run(
        ["bash", "LAUNCH_QWEN36_350GB_ONE_COMMAND.sh", "--preflight"],
        cwd=str(unpacked_root),
        capture_output=True,
        text=True,
    )
    if pf.returncode != 0:
        print("PREFLIGHT STDOUT:", pf.stdout)
        print("PREFLIGHT STDERR:", pf.stderr)
        raise RuntimeError(f"Isolated Qwen3.6 bundle preflight failed (rc={pf.returncode})")

    sp = subprocess.run(
        [
            "node",
            "scripts/generate_stage_b_verified_self_play.mjs",
            "--count",
            "36",
            "--held-out-count",
            "10",
            "--out-train",
            str(test_dir / "sp_train.jsonl"),
            "--out-held-out",
            str(test_dir / "sp_held.jsonl"),
        ],
        cwd=str(unpacked_root),
        capture_output=True,
        text=True,
    )
    if sp.returncode != 0:
        print("SELF-PLAY STDOUT:", sp.stdout)
        print("SELF-PLAY STDERR:", sp.stderr)
        raise RuntimeError(f"Isolated Qwen3.6 Stage-B self-play smoke test failed (rc={sp.returncode})")

    shutil.rmtree(test_dir, ignore_errors=True)
    shutil.copy2(TMP_TAR, REPO_TAR)
    TMP_TAR.unlink(missing_ok=True)

    bundle_bytes = REPO_TAR.stat().st_size
    bundle_sha = sha256_file(REPO_TAR)

    manifest = {
        "schema": "PROVADIA_V72_QWEN36_350GB_BUNDLE_MANIFEST_V1",
        "bundleFilename": BUNDLE_NAME,
        "bundleRelPath": f"v72_organism/qwen36_350gb_forge/{BUNDLE_NAME}",
        "createdAtUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "bytes": bundle_bytes,
        "mib": round(bundle_bytes / (1024 ** 2), 3),
        "sha256": bundle_sha,
        "filesPackaged": added_count,
        "targetModel": "Qwen/Qwen3.6-35B-A3B",
        "license": "Apache-2.0",
        "wholeUniverseTrajectories": total_traj,
        "stagesIncluded": ["STAGE_A_WHOLE_UNIVERSE_SFT", "STAGE_B_VERIFIED_SELF_PLAY", "DISK_SAFE_GPU_Q4_K_M_GGUF_EXPORT"],
        "stageCExcludedZeroWaste": True,
        "minContainerDiskGiB": 300,
        "targetRuntimeHours": "2.5 to 3.5 hours",
        "all5ProductionBugFixesPreflightVerified": True,
        "isolatedUnpackAndStageBSelfPlayVerified": True,
        "oneCommandRunPodLaunch": (
            f"tar -xzf {BUNDLE_NAME} && cd {TOP_DIR} && bash LAUNCH_QWEN36_350GB_ONE_COMMAND.sh"
        ),
        "credit": "A PROVADIA Production.",
    }
    (ROOT / "v72_organism/qwen36_350gb_forge/BUNDLE_QWEN36_350GB_MANIFEST.json").write_text(
        json.dumps(manifest, indent=2), encoding="utf-8"
    )
    print(json.dumps(manifest, indent=2), flush=True)


if __name__ == "__main__":
    main()
