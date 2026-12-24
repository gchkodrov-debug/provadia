#!/usr/bin/env python3
"""
PROVADIA v80 — builds ZERO_TRAIN_HOLDOUT_OVERLAP_510_PROOF_2026-12-24.json from REAL runs only:
  * the real full assert report (must already exist from `python3 assert_zero_train_holdout_overlap.py`),
  * negative tests on temp copies (1 injected leaked row / proprietary name / missing flag / leaking hard negative),
  * positive control on an unmodified temp copy,
  * --simulate-preflight grep over the bundle (scripts, configs, manifests, tarball contents),
  * dry-run-syntax checks of train / eval (incl. the non-zero exit when combined with --certify).
Every number below is read from a process that actually ran. A PROVADIA Production.
"""
import hashlib
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

BUNDLE = Path("/opt/provadia/runpod_v79_universal_r1_entity_bundle")
REPO_BUNDLE = Path("/root/provadia-forge/server/opt_provadia/runpod_v79_universal_r1_entity_bundle")
ASSERT = BUNDLE / "assert_zero_train_holdout_overlap.py"
PROOF_DIR = Path("/root/provadia-forge/proofs/v80")
PROOF = PROOF_DIR / "ZERO_TRAIN_HOLDOUT_OVERLAP_510_PROOF_2026-12-24.json"
HASHES = PROOF_DIR / "ZERO_TRAIN_HOLDOUT_SPLIT_FILE_HASHES_2026-12-24.json"
REAL_REPORT_COPY = PROOF_DIR / "ZERO_TRAIN_HOLDOUT_ASSERT_REPORT_2026-12-24.json"


def sha(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    return r.returncode, r.stdout, r.stderr


def make_temp_datasets(tmp: Path) -> Path:
    d = tmp / "datasets"
    d.mkdir(parents=True)
    os.symlink(BUNDLE / "datasets" / "train", d / "train")  # train side read-only via symlink
    shutil.copytree(BUNDLE / "datasets" / "holdout", d / "holdout")
    return d


def mutate_first_line(path: Path, fn):
    lines = path.read_text(encoding="utf-8").splitlines()
    lines[0] = json.dumps(fn(json.loads(lines[0])), ensure_ascii=False)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def assert_on(tmp: Path, d: Path, extra=()):
    rep = tmp / "report.json"
    code, out, err = run([sys.executable, str(ASSERT), "--bundle-dir", str(BUNDLE), "--datasets-dir", str(d), "--report-out", str(rep), *extra])
    return code, json.loads(rep.read_text()) if rep.exists() else {"stdout": out, "stderr": err}


def main():
    PROOF_DIR.mkdir(parents=True, exist_ok=True)
    real_report_path = BUNDLE / "reports" / "zero_train_holdout_overlap_report.json"
    real = json.loads(real_report_path.read_text())
    assert real["mode"] == "FULL_CHECK"
    shutil.copyfile(real_report_path, REAL_REPORT_COPY)

    negatives = {}
    # A) inject exactly 1 leaked row: first train row of sku_001 appended to its holdout file
    with tempfile.TemporaryDirectory(prefix="v80neg_") as t:
        tmp = Path(t)
        d = make_temp_datasets(tmp)
        tr_first = json.loads((BUNDLE / "datasets/train/sku_001.jsonl").open(encoding="utf-8").readline())
        tr_first["split"] = "holdout"
        with (d / "holdout/sku_001_holdout.jsonl").open("a", encoding="utf-8") as f:
            f.write(json.dumps(tr_first, ensure_ascii=False) + "\n")
        code, rep = assert_on(tmp, d)
        negatives["injectedTrainRowIntoHoldout"] = {"injected": "datasets/train/sku_001.jsonl line 1 -> holdout/sku_001_holdout.jsonl",
                                                    "exitCode": code, "leakedHoldoutRows": rep.get("leakedHoldoutRows"),
                                                    "overlapsFound": rep.get("overlapsFound"), "ok": rep.get("ok")}
    # B) proprietary model name in 1 holdout row
    with tempfile.TemporaryDirectory(prefix="v80neg_") as t:
        tmp = Path(t)
        d = make_temp_datasets(tmp)
        mutate_first_line(d / "holdout/lora-509-director-protocol_holdout.jsonl",
                          lambda r: {**r, "instruction": r["instruction"] + " (answer distilled from ChatGPT)"})
        code, rep = assert_on(tmp, d)
        negatives["proprietaryNameInOneRow"] = {"exitCode": code, "proprietaryNameRows": rep.get("proprietaryNameRows"), "ok": rep.get("ok")}
    # C) zeroProprietaryDistillation removed from 1 holdout row
    with tempfile.TemporaryDirectory(prefix="v80neg_") as t:
        tmp = Path(t)
        d = make_temp_datasets(tmp)
        mutate_first_line(d / "holdout/entity_security_shield_holdout.jsonl",
                          lambda r: {k: v for k, v in r.items() if k != "zeroProprietaryDistillation"})
        code, rep = assert_on(tmp, d)
        negatives["missingZeroProprietaryDistillationFlag"] = {"exitCode": code, "missingRows": rep.get("missingZeroProprietaryDistillationRows"), "ok": rep.get("ok")}
    # D) positive control on an unmodified temp copy
    with tempfile.TemporaryDirectory(prefix="v80pos_") as t:
        tmp = Path(t)
        d = make_temp_datasets(tmp)
        code, rep = assert_on(tmp, d)
        positive = {"exitCode": code, "ok": rep.get("ok"), "leakedHoldoutRows": rep.get("leakedHoldoutRows"), "holdoutRows": rep.get("holdoutRows")}
    # E) fast verify mode: hard-negative file that contains a holdout row must be rejected
    with tempfile.TemporaryDirectory(prefix="v80neg_") as t:
        tmp = Path(t)
        hn = tmp / "hard_neg.jsonl"
        ho_first = json.loads((BUNDLE / "datasets/holdout/sku_002_holdout.jsonl").open(encoding="utf-8").readline())
        ho_first["split"] = "train"
        hn.write_text(json.dumps(ho_first) + "\n", encoding="utf-8")
        code, out, err = run([sys.executable, str(ASSERT), "--verify-report", str(real_report_path), "--extra-train", str(hn), "--report-out", str(tmp / "v.json")])
        v = json.loads((tmp / "v.json").read_text())
        negatives["hardNegativeContainingHoldoutRow_verifyMode"] = {"exitCode": code, "extraTrainLeakedOrInvalidRows": v.get("extraTrainLeakedOrInvalidRows"), "ok": v.get("ok")}
        okhn = tmp / "ok_hn.jsonl"
        okhn.write_text((BUNDLE / "datasets/train/sku_002.jsonl").open(encoding="utf-8").readline(), encoding="utf-8")
        code2, _, _ = run([sys.executable, str(ASSERT), "--verify-report", str(real_report_path), "--extra-train", str(okhn), "--report-out", str(tmp / "v2.json")])
        negatives["hardNegativeFromTrainSplit_verifyMode_control"] = {"exitCode": code2}

    # --simulate-preflight grep (scripts, configs, manifests, split manifest, tarball members)
    code, out, _ = run(["grep", "-rIn", "--exclude-dir=datasets", "--exclude-dir=__pycache__", "simulate-preflight\\|simulate_preflight", str(REPO_BUNDLE)])
    grep_hits = [l for l in out.splitlines() if l.strip()]
    tar_code, tar_out, _ = run(["bash", "-c", f"tar -xzOf {BUNDLE}/RUNPOD_V79_SCRIPTS_AND_SAMPLE_DATASETS.tar.gz | grep -c 'simulate-preflight\\|simulate_preflight' || true"])
    tar_members_code, tar_members, _ = run(["tar", "-tzf", str(BUNDLE / "RUNPOD_V79_SCRIPTS_AND_SAMPLE_DATASETS.tar.gz")])

    # dry-run-syntax checks (CPU host; torch/peft are imported lazily and are not required)
    dry = {}
    with tempfile.TemporaryDirectory(prefix="v80dry_") as t:
        tmp = Path(t)
        c, o, e = run([sys.executable, str(BUNDLE / "train_495_loras_peft.py"), "--output-dir", str(tmp / "train"), "--dry-run-syntax", "--train-m1-m2"])
        trep = json.loads((tmp / "train" / "TRAIN_DRY_RUN_SYNTAX_REPORT.json").read_text()) if (tmp / "train" / "TRAIN_DRY_RUN_SYNTAX_REPORT.json").exists() else {}
        metas = list((tmp / "train").rglob("training_meta.json"))
        dry["trainDryRunSyntax"] = {"exitCode": c, "certifiedForRunPod": trep.get("certifiedForRunPod"), "dryRunOnly": trep.get("dryRunOnly"),
                                    "adaptersTrained": trep.get("adaptersTrained"), "trainingMetaFilesWritten": len(metas),
                                    "allMetaDryRunOnly": all(json.loads(m.read_text()).get("dryRunOnly") is True for m in metas)}
        c, o, e = run([sys.executable, str(BUNDLE / "train_495_loras_peft.py"), "--output-dir", str(tmp / "train2"), "--dry-run-syntax", "--certify"])
        dry["trainDryRunSyntaxWithCertify"] = {"exitCode": c, "stderr": e.strip()[-300:]}
        c, o, e = run([sys.executable, str(BUNDLE / "eval_496_loras_holdout.py"), "--out-root", str(tmp / "eval"), "--dry-run-syntax"])
        erep = json.loads((tmp / "eval" / "EVAL_DRY_RUN_SYNTAX_REPORT.json").read_text())
        dry["evalDryRunSyntax"] = {"exitCode": c, "certifiedForRunPod": erep.get("certifiedForRunPod"), "dryRunOnly": erep.get("dryRunOnly"),
                                   "adaptersChecked": erep.get("adaptersChecked"), "minHoldoutCases": erep.get("minHoldoutCases"),
                                   "totalHoldoutCases": erep.get("totalHoldoutCases"), "holdoutSource": erep.get("holdoutSource")}
        c, o, e = run([sys.executable, str(BUNDLE / "eval_496_loras_holdout.py"), "--out-root", str(tmp / "eval2"), "--dry-run-syntax", "--certify"])
        dry["evalDryRunSyntaxWithCertify"] = {"exitCode": c, "stderr": e.strip()[-300:]}
        c, o, e = run([sys.executable, str(BUNDLE / "eval_495_loras_holdout.py"), "--out-root", str(tmp / "eval3"), "--dry-run-syntax", "--certify"])
        dry["eval495WrapperDryRunSyntaxWithCertify"] = {"exitCode": c}
        c, o, e = run([sys.executable, str(BUNDLE / "eval_496_loras_holdout.py"), "--out-root", str(tmp / "eval4"), "--simulate-preflight"])
        dry["evalSimulatePreflightFlagRejectedByArgparse"] = {"exitCode": c, "stderr": e.strip()[-200:]}
    dry["torchInstalledOnHost"] = importlib.util.find_spec("torch") is not None
    dry["peftInstalledOnHost"] = importlib.util.find_spec("peft") is not None

    split_manifest = BUNDLE / "datasets" / "SPLIT_MANIFEST.json"
    sm = json.loads(split_manifest.read_text())
    HASHES.write_text(json.dumps({"schema": "PROVADIA_V80_SPLIT_FILE_HASHES", "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
                                  "source": str(real_report_path), "fileHashManifestSha256": real["fileHashManifestSha256"],
                                  "files": real["fileHashes"]}, indent=2) + "\n", encoding="utf-8")

    neg_all_exit1 = all(negatives[k]["exitCode"] == 1 for k in negatives if not k.endswith("_control"))
    proof = {
        "schema": "PROVADIA_V80_ZERO_TRAIN_HOLDOUT_OVERLAP_PROOF",
        "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
        "verdict": "PASS" if (real["ok"] and real["totalLeakedOrInvalidRows"] == 0 and neg_all_exit1 and positive["exitCode"] == 0
                              and not grep_hits and tar_out.strip() == "0" and dry["evalDryRunSyntaxWithCertify"]["exitCode"] != 0
                              and dry["trainDryRunSyntaxWithCertify"]["exitCode"] != 0) else "FAIL",
        "regenerateCommand": sm["regenerateCommand"],
        "assertCommand": sm["overlapAssertCommand"],
        "realAssertRun": {
            "exitCode": 0 if real["ok"] else 1,
            "reportPath": str(real_report_path),
            "reportCopy": str(REAL_REPORT_COPY),
            "reportGeneratedAtUtc": real["generatedAtUtc"],
            "trainingTargets": real["trainingTargets"],
            "manifestLoras": real["manifestLoras"],
            "extraTrainingTargets": real["extraTrainingTargets"],
            "trainFiles": real["trainFiles"],
            "holdoutFiles": real["holdoutFiles"],
            "trainRows": real["trainRows"],
            "holdoutRows": real["holdoutRows"],
            "minHoldoutRowsPerAdapter": real["minHoldoutRowsPerAdapter"],
            "maxHoldoutRowsPerAdapter": real["maxHoldoutRowsPerAdapter"],
            "overlapsFound": real["overlapsFound"],
            "overlapsFoundTotal": real["overlapsFoundTotal"],
            "leakedHoldoutRows": real["leakedHoldoutRows"],
            "proprietaryNameRows": real["proprietaryNameRows"],
            "missingZeroProprietaryDistillationRows": real["missingZeroProprietaryDistillationRows"],
            "zeroProprietaryDistillationPct": real["zeroProprietaryDistillationPct"],
            "totalLeakedOrInvalidRows": real["totalLeakedOrInvalidRows"],
            "structuralErrors": real["structuralErrors"],
        },
        "negativeTests": negatives,
        "positiveControlUnmodifiedTempCopy": positive,
        "simulatePreflightRemoved": {
            "grepCommand": f"grep -rIn --exclude-dir=datasets 'simulate-preflight|simulate_preflight' {REPO_BUNDLE}",
            "grepHits": len(grep_hits),
            "grepHitLines": grep_hits,
            "tarballMemberHits": int(tar_out.strip() or 0),
            "tarballMembers": [m for m in tar_members.splitlines() if not m.startswith("configs/")],
        },
        "dryRunSyntaxChecks": dry,
        "generationStats": {k: v for k, v in sm["generationStats"].items() if k != "volatileTimingFieldsExcludedBySku"},
        "volatileTimingFieldsExcludedBySku": sm["generationStats"].get("volatileTimingFieldsExcludedBySku"),
        "groundTruthSources": sm["groundTruthSources"],
        "splitPolicy": sm["splitPolicy"],
        "sha256": {
            "assert_zero_train_holdout_overlap.py": sha(ASSERT),
            "build_train_holdout_split_v80.mjs": sha(BUNDLE / "build_train_holdout_split_v80.mjs"),
            "train_495_loras_peft.py": sha(BUNDLE / "train_495_loras_peft.py"),
            "eval_496_loras_holdout.py": sha(BUNDLE / "eval_496_loras_holdout.py"),
            "eval_495_loras_holdout.py": sha(BUNDLE / "eval_495_loras_holdout.py"),
            "adapters_manifest_510.json": sha(BUNDLE / "adapters_manifest_510.json"),
            "datasets/SPLIT_MANIFEST.json": sha(split_manifest),
            "assertReportFileHashManifestSha256": real["fileHashManifestSha256"],
            "ZERO_TRAIN_HOLDOUT_SPLIT_FILE_HASHES_2026-12-24.json": sha(HASHES),
            "solverRegistryFingerprintSha256": sm["solverRegistryFingerprintSha256"],
        },
        "assertScriptSha256MatchesReport": real["assertScriptSha256"] == sha(ASSERT),
        "runpodSpendUsd": 0,
        "credit": "A PROVADIA Production.",
    }
    PROOF.write_text(json.dumps(proof, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"verdict": proof["verdict"], "proof": str(PROOF), "negatives": {k: v["exitCode"] for k, v in negatives.items()},
                      "positive": positive["exitCode"], "grepHits": len(grep_hits), "tarHits": tar_out.strip(), "dry": {k: v.get("exitCode") if isinstance(v, dict) else v for k, v in dry.items()}}))
    return 0 if proof["verdict"] == "PASS" else 1


if __name__ == "__main__":
    sys.exit(main())
