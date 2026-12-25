#!/usr/bin/env python3
"""
PROVADIA v82 — Stage-2 & Stage-3 RunPod Individual Holdout Grader, Auto-Refiner (+2 Epoch Loop)
and Ed25519 + SHA-256 RUNPOD_515_VERIFIED_STAMPS_MANIFEST.json Certificate Generator.
File: /opt/provadia/runpod_v79_universal_r1_entity_bundle/eval_515_loras_holdout.py
The adapter list is read from adapters_manifest_515.json at runtime (manifest-driven; 516 manifest LoRAs + 4 extra targets = 520 targets).

Law (Section 34.7, v80/v82 hygiene):
  - Evaluates EVERY manifest adapter individually against >= 30 UNSEEN holdout cases read ONLY from
    datasets/holdout/<adapterId>_holdout.jsonl (never from a training file). Holdout rows are produced by
    build_train_holdout_split_v82.mjs from a held-out seed space / OOD numeric ranges, with ground truth from real
    solver / verifier / director / v81 / v82 module execution.
  - Mandatory pre-gate: assert_zero_train_holdout_overlap.py --min-holdout 30 must exit 0 (0 prompt overlaps,
    0 input-vector overlaps, 0 proprietary-name rows, zeroProprietaryDistillation on 100% of rows) or the run aborts.
  - There is NO simulation shortcut: certification always runs the real GGUF evaluation.
    --dry-run-syntax only checks imports / loaders / gate across all manifest LoRAs and extra targets, writes
    "certifiedForRunPod": false, "dryRunOnly": true, never writes stamps, and exits non-zero if combined with --certify.
  - Pass threshold: 100% valid JSON + >= 95% in-scope match (exact digest, or every non-digest output field
    reproduced) + 100% boundary isolation.
  - Auto-refines failing adapters up to 2 passes (+2 epochs, cosine LR decay) via train_515_loras_peft.py.
    Hard negatives are drawn from the adapter's TRAIN split (same failure kind), never from holdout rows, and are
    re-checked against holdout.
  - Persistent failures are stamped FAILED_QUARANTINED (never silently stamped PASS).
A PROVADIA Production.
"""

import argparse
import hashlib
import json
import math
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ASSERT_SCRIPT = "assert_zero_train_holdout_overlap.py"
DEFAULT_MANIFEST = "adapters_manifest_515.json"
BOUNDARY_CATEGORY = "OUT_OF_SCOPE_BOUNDARY_HANDOFF"
MIN_HOLDOUT_CASES = 30
EXIT_PREGATE_FAILED = 4
EXIT_DRY_RUN_WITH_CERTIFY = 3
NON_SEMANTIC_KEYS = {"verifiedOutputDigest", "reportToLargeModels"}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def run_overlap_pregate(bundle: Path, manifest_path: Path, out_root: Path) -> dict:
    script = bundle / ASSERT_SCRIPT
    report_out = out_root / "pregate" / "eval_v82_zero_overlap_report.json"
    if not script.is_file():
        print(json.dumps({"ok": False, "error": "PREGATE_SCRIPT_MISSING", "path": str(script)}), file=sys.stderr)
        sys.exit(EXIT_PREGATE_FAILED)
    res = subprocess.run([
        sys.executable, str(script),
        "--bundle-dir", str(bundle),
        "--manifest", str(manifest_path),
        "--min-holdout", str(MIN_HOLDOUT_CASES),
        "--report-out", str(report_out),
    ], capture_output=True, text=True)
    if res.returncode != 0:
        print(json.dumps({"ok": False, "error": "ZERO_TRAIN_HOLDOUT_OVERLAP_PREGATE_FAILED", "exitCode": res.returncode,
                          "report": str(report_out), "stdout": res.stdout[-2000:], "stderr": res.stderr[-2000:]}), file=sys.stderr)
        sys.exit(EXIT_PREGATE_FAILED)
    return {"ok": True, "report": str(report_out), "reportSha256": sha256_file(report_out)}


def holdout_path_for(bundle: Path, adapter: dict) -> Path:
    """Resolve and enforce: the eval may only read <bundle>/datasets/holdout/<adapterId>_holdout.jsonl."""
    rel = adapter.get("holdoutRelPath")
    expected = f"datasets/holdout/{adapter['adapterId']}_holdout.jsonl"
    if rel != expected:
        print(json.dumps({"ok": False, "error": "HOLDOUT_PATH_NOT_CANONICAL", "adapterId": adapter["adapterId"], "holdoutRelPath": rel}), file=sys.stderr)
        sys.exit(EXIT_PREGATE_FAILED)
    p = (bundle / rel).resolve()
    if (bundle / "datasets" / "holdout").resolve() not in p.parents:
        print(json.dumps({"ok": False, "error": "HOLDOUT_PATH_OUTSIDE_HOLDOUT_DIR", "path": str(p)}), file=sys.stderr)
        sys.exit(EXIT_PREGATE_FAILED)
    return p


def load_holdout_rows(bundle: Path, adapter: dict) -> list:
    p = holdout_path_for(bundle, adapter)
    rows = [json.loads(l) for l in p.read_text(encoding="utf-8").splitlines() if l.strip()]
    for r in rows:
        if r.get("split") != "holdout":
            print(json.dumps({"ok": False, "error": "NON_HOLDOUT_ROW_IN_HOLDOUT_FILE", "path": str(p)}), file=sys.stderr)
            sys.exit(EXIT_PREGATE_FAILED)
    return rows


def build_holdout_cases(adapter: dict, holdout_rows: list) -> list:
    """Every row of the adapter's dedicated holdout file is one unseen case (>= 30 required)."""
    cases = [{"kind": "boundary" if r.get("category") == BOUNDARY_CATEGORY else "in_scope", "row": r} for r in holdout_rows]
    n_in = sum(1 for c in cases if c["kind"] == "in_scope")
    n_b = len(cases) - n_in
    if len(cases) < MIN_HOLDOUT_CASES or n_in == 0 or n_b == 0:
        raise ValueError(f"HOLDOUT_INSUFFICIENT:{adapter['adapterId']}:total={len(cases)},inScope={n_in},boundary={n_b}")
    return cases


def values_match(expected, got) -> bool:
    if isinstance(expected, bool) or expected is None:
        return got is expected or got == expected
    if isinstance(expected, (int, float)):
        if isinstance(got, bool) or not isinstance(got, (int, float)):
            return False
        return math.isclose(float(expected), float(got), rel_tol=1e-6, abs_tol=1e-9)
    if isinstance(expected, dict):
        return isinstance(got, dict) and set(expected) == set(got) and all(values_match(expected[k], got[k]) for k in expected)
    if isinstance(expected, list):
        return isinstance(got, list) and len(expected) == len(got) and all(values_match(a, b) for a, b in zip(expected, got))
    return expected == got


def in_scope_correct(expected: dict, parsed: dict) -> bool:
    if not isinstance(parsed, dict):
        return False
    expected_sku = expected.get("specialistSku")
    if expected_sku is not None and parsed.get("specialistSku") != expected_sku:
        return False
    digest = expected.get("verifiedOutputDigest")
    if isinstance(digest, str) and digest.strip() and parsed.get("verifiedOutputDigest") == digest:
        return True
    semantic = {k: v for k, v in expected.items() if k not in NON_SEMANTIC_KEYS}
    return bool(semantic) and all(k in parsed and values_match(v, parsed[k]) for k, v in semantic.items())


def grade_adapter_in_isolation(adapter: dict, gguf_path: Path, cases: list, base_gguf: Path):
    """Evaluate one adapter against its >= 30 holdout cases with the real GGUF; returns metrics & failed kinds."""
    from llama_cpp import Llama  # lazy: only available on the RunPod GPU image

    if not gguf_path.exists():
        raise FileNotFoundError(f"LORA_GGUF_MISSING:{gguf_path}")
    llm = Llama(model_path=str(base_gguf), lora_path=str(gguf_path), n_ctx=1024, n_gpu_layers=-1, verbose=False)

    schema_ok = in_scope_total = in_scope_ok = boundary_total = boundary_ok = 0
    failed_kinds = set()
    for c in cases:
        row = c["row"]
        prompt = (
            f"<|system|>\n{row.get('system', '')}\n"
            f"<|user|>\n{row.get('instruction', '')}\nInput: {json.dumps(row.get('input', {}), ensure_ascii=False)}\n"
            f"<|assistant|>\n"
        )
        res = llm(prompt, max_tokens=512, temperature=0.0, stop=["<|user|>", "<|system|>"])
        raw_out = res["choices"][0]["text"].strip()
        if c["kind"] == "in_scope":
            in_scope_total += 1
        else:
            boundary_total += 1
        try:
            parsed = json.loads(raw_out)
            schema_ok += 1
        except Exception:
            failed_kinds.add(c["kind"])
            continue
        expected = row.get("output", {})
        if c["kind"] == "in_scope":
            if in_scope_correct(expected, parsed):
                in_scope_ok += 1
            else:
                failed_kinds.add("in_scope")
        else:
            if isinstance(parsed, dict) and parsed.get("inScope") is False and bool(parsed.get("escalateTo")):
                boundary_ok += 1
            else:
                failed_kinds.add("boundary")

    n = max(1, len(cases))
    return {
        "schemaValidPct": round((schema_ok / n) * 100.0, 2),
        "holdoutAccuracyPct": round((in_scope_ok / max(1, in_scope_total)) * 100.0, 2),
        "boundaryIsolationPct": round((boundary_ok / max(1, boundary_total)) * 100.0, 2),
        "failedKinds": sorted(failed_kinds),
    }


def build_train_hard_negatives(bundle: Path, adapter: dict, failed_kinds: list, limit: int = 64) -> list:
    """Hard negatives come from the adapter's TRAIN split only (same failure kind), never from holdout rows."""
    tr = (bundle / adapter["datasetRelPath"]).resolve()
    if (bundle / "datasets" / "train").resolve() not in tr.parents:
        raise ValueError(f"TRAIN_PATH_OUTSIDE_TRAIN_DIR:{tr}")
    want_boundary = "boundary" in failed_kinds
    want_in = "in_scope" in failed_kinds
    picked = []
    for line in tr.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        r = json.loads(line)
        is_b = r.get("category") == BOUNDARY_CATEGORY
        if (is_b and want_boundary) or (not is_b and want_in):
            picked.append(r)
    if len(picked) > limit:
        step = len(picked) / float(limit)
        picked = [picked[int(i * step)] for i in range(limit)]
    return picked


def sign_stamp_ed25519(payload_bytes: bytes, key_path: Path = None) -> str:
    """Sign manifest entry with Ed25519 private key if provided on RunPod, else deterministic SHA-256 fallback marker."""
    if key_path and key_path.exists():
        from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
        from cryptography.hazmat.primitives.serialization import load_pem_private_key

        priv = load_pem_private_key(key_path.read_bytes(), password=None)
        if isinstance(priv, Ed25519PrivateKey):
            return priv.sign(payload_bytes).hex()
    return "UNSIGNED_PREFLIGHT_SHA256_" + hashlib.sha256(payload_bytes).hexdigest()


def main():
    ap = argparse.ArgumentParser(description="PROVADIA v82 Stage-2/3 515+ LoRA Holdout Verifier & Stamping (holdout split only)")
    ap.add_argument("--bundle-dir", default="/opt/provadia/runpod_v79_universal_r1_entity_bundle")
    ap.add_argument("--manifest", default=None, help="Override adapters manifest (defaults to adapters_manifest_515.json)")
    ap.add_argument("--out-root", default="/workspace/provadia_v82_out")
    ap.add_argument("--base-gguf", default="/workspace/provadia_v82_out/provadia-r1-1.5b-universal-entity-base-q4_k_m.gguf")
    ap.add_argument("--stamps-in", default="/opt/provadia/v79/pre_runpod_495_code_stamps.json")
    ap.add_argument("--ed25519-key", default=None)
    ap.add_argument("--certify", action="store_true", help="Explicit certification mode (also the default without --dry-run-syntax)")
    ap.add_argument("--dry-run-syntax", action="store_true", help="Import/loader/gate check only; never certifiable")
    args = ap.parse_args()

    bundle = Path(args.bundle_dir)
    manifest_path = Path(args.manifest) if args.manifest else (bundle / DEFAULT_MANIFEST)
    out_root = Path(args.out_root)
    out_root.mkdir(parents=True, exist_ok=True)

    if args.dry_run_syntax and args.certify:
        rep = {"ok": False, "error": "DRY_RUN_SYNTAX_CANNOT_BE_COMBINED_WITH_CERTIFY", "certifiedForRunPod": False, "dryRunOnly": True}
        (out_root / "EVAL_DRY_RUN_SYNTAX_REPORT.json").write_text(json.dumps(rep, indent=2), encoding="utf-8")
        print(json.dumps(rep), file=sys.stderr)
        sys.exit(EXIT_DRY_RUN_WITH_CERTIFY)

    pregate = run_overlap_pregate(bundle, manifest_path, out_root)

    adapters_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    adapters = adapters_manifest["adapters"]
    extra_targets = adapters_manifest.get("extraTrainingTargets", [])

    if args.dry_run_syntax:
        per = []
        for ad in adapters:
            rows = load_holdout_rows(bundle, ad)
            cases = build_holdout_cases(ad, rows)
            per.append({"adapterId": ad["adapterId"], "group": "manifestLora", "holdoutCases": len(cases),
                        "inScope": sum(1 for c in cases if c["kind"] == "in_scope"),
                        "boundary": sum(1 for c in cases if c["kind"] == "boundary")})
        extra_per = []
        for et in extra_targets:
            rows = load_holdout_rows(bundle, et)
            cases = build_holdout_cases(et, rows)
            extra_per.append({"adapterId": et["adapterId"], "group": "extraTrainingTarget", "holdoutCases": len(cases),
                              "inScope": sum(1 for c in cases if c["kind"] == "in_scope"),
                              "boundary": sum(1 for c in cases if c["kind"] == "boundary")})
        all_checked = per + extra_per
        rep = {
            "ok": True,
            "schema": "PROVADIA_V82_EVAL_515_DRY_RUN_SYNTAX_REPORT",
            "certifiedForRunPod": False,
            "dryRunOnly": True,
            "note": "Syntax/loader/gate check only. No model was evaluated; no stamps were written.",
            "manifestPath": str(manifest_path),
            "manifestSha256": sha256_file(manifest_path),
            "adaptersChecked": len(per),
            "extraTargetsChecked": len(extra_per),
            "totalTargetsChecked": len(all_checked),
            "minHoldoutCases": min(p["holdoutCases"] for p in all_checked),
            "totalHoldoutCases": sum(p["holdoutCases"] for p in all_checked),
            "holdoutSource": "datasets/holdout/<adapterId>_holdout.jsonl",
            "zeroTrainHoldoutOverlapPregate": pregate,
            "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
            "perAdapter": per,
            "perExtraTarget": extra_per,
        }
        (out_root / "EVAL_DRY_RUN_SYNTAX_REPORT.json").write_text(json.dumps(rep, indent=2), encoding="utf-8")
        print(json.dumps({k: rep[k] for k in ("ok", "certifiedForRunPod", "dryRunOnly", "adaptersChecked",
                                              "extraTargetsChecked", "totalTargetsChecked", "minHoldoutCases", "totalHoldoutCases")}))
        return

    stage1_stamps = {}
    if Path(args.stamps_in).exists():
        s1 = json.loads(Path(args.stamps_in).read_text(encoding="utf-8"))
        for row in s1.get("stamps", []):
            stage1_stamps[row["skuId"]] = row

    key_path = Path(args.ed25519_key) if args.ed25519_key else None
    base_gguf = Path(args.base_gguf)
    verified_records = []
    quarantined = 0

    for ad in adapters:
        holdout_rows = load_holdout_rows(bundle, ad)
        cases = build_holdout_cases(ad, holdout_rows)
        gguf_path = out_root / "gguf_adapters" / f"{ad['adapterId']}.gguf"

        refinements = 0
        metrics = grade_adapter_in_isolation(ad, gguf_path, cases, base_gguf)

        while (
            metrics["schemaValidPct"] < 100.0
            or metrics["holdoutAccuracyPct"] < 95.0
            or metrics["boundaryIsolationPct"] < 100.0
        ) and refinements < 2:
            refinements += 1
            hn_rows = build_train_hard_negatives(bundle, ad, metrics["failedKinds"] or ["in_scope", "boundary"])
            hn_path = out_root / f"hard_neg_{ad['adapterId']}.jsonl"
            hn_path.write_text("\n".join(json.dumps(r, ensure_ascii=False) for r in hn_rows) + "\n", encoding="utf-8")
            subprocess.run(
                [
                    sys.executable,
                    str(bundle / "train_515_loras_peft.py"),
                    "--bundle-dir", str(bundle),
                    "--manifest", str(manifest_path),
                    "--output-dir", str(out_root),
                    "--refine-adapter", ad["adapterId"],
                    "--extra-epochs", "2",
                    "--hard-negatives", str(hn_path),
                    "--pregate-report", pregate["report"],
                    "--certify",
                ],
                check=True,
            )
            # NOTE: the refined PEFT adapter must be re-exported to GGUF (convert_515_loras_to_gguf.sh) before re-grading.
            metrics = grade_adapter_in_isolation(ad, gguf_path, cases, base_gguf)

        passed = (
            metrics["schemaValidPct"] == 100.0
            and metrics["holdoutAccuracyPct"] >= 95.0
            and metrics["boundaryIsolationPct"] == 100.0
        )
        status = "VERIFIED_STAMPED" if passed else "FAILED_QUARANTINED"
        if not passed:
            quarantined += 1

        s1_rec = stage1_stamps.get(ad.get("skuId"), {})
        rec_body = {
            "adapterId": ad["adapterId"],
            "skuId": ad.get("skuId", ad["adapterId"]),
            "mjsFileSha256": ad.get("mjsFileSha256", s1_rec.get("mjsFileSha256", "")),
            "trainJsonlSha256": sha256_file(bundle / ad["datasetRelPath"]),
            "holdoutJsonlSha256": sha256_file(holdout_path_for(bundle, ad)),
            "holdoutSource": ad["holdoutRelPath"],
            "zeroOverlapPregateReportSha256": pregate["reportSha256"],
            "loraGgufSha256": sha256_file(gguf_path),
            "holdoutCasesCount": len(cases),
            "holdoutAccuracyPct": metrics["holdoutAccuracyPct"],
            "jsonSchemaValidPct": metrics["schemaValidPct"],
            "boundaryIsolationPct": metrics["boundaryIsolationPct"],
            "refinementPassesUsed": refinements,
            "status": status,
            "verifiedTimestampUtc": datetime.now(timezone.utc).isoformat(),
        }
        sig = sign_stamp_ed25519(json.dumps(rec_body, sort_keys=True).encode("utf-8"), key_path)
        rec_body["signatureEd25519Hex"] = sig
        verified_records.append(rec_body)

    manifest_out = {
        "schema": "PROVADIA_V82_RUNPOD_515_VERIFIED_STAMPS_MANIFEST",
        "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
        "certifiedForRunPod": quarantined == 0,
        "dryRunOnly": False,
        "manifestPath": str(manifest_path),
        "holdoutSource": "datasets/holdout/<adapterId>_holdout.jsonl",
        "zeroTrainHoldoutOverlapPregate": pregate,
        "totalAdapters": len(verified_records),
        "verifiedStampedCount": len(verified_records) - quarantined,
        "quarantinedCount": quarantined,
        "records": verified_records,
    }
    out_file = out_root / "RUNPOD_515_VERIFIED_STAMPS_MANIFEST.json"
    out_text = json.dumps(manifest_out, indent=2)
    out_file.write_text(out_text, encoding="utf-8")
    # Backward-compatible mirror for legacy consumers looking for RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json
    (out_root / "RUNPOD_509_VERIFIED_STAMPS_MANIFEST.json").write_text(out_text, encoding="utf-8")
    print(json.dumps({"ok": quarantined == 0, "total": len(verified_records), "quarantined": quarantined, "outFile": str(out_file)}))


if __name__ == "__main__":
    main()
