#!/usr/bin/env python3
"""
PROVADIA v80 — Zero Train/Holdout Overlap Assert (mandatory pre-gate for train_495_loras_peft.py and
eval_495_loras_holdout.py).

File: /opt/provadia/runpod_v79_universal_r1_entity_bundle/assert_zero_train_holdout_overlap.py

Checks, across ALL training targets listed in adapters_manifest_515.json (`adapters` + `extraTrainingTargets`;
falls back to adapters_manifest_510.json if 515 is absent; the count is read from the manifest, never hardcoded):
  1. Every target has datasets/train/<adapterId>.jsonl and datasets/holdout/<adapterId>_holdout.jsonl,
     each holdout file has >= --min-holdout (default 20) rows, no orphan .jsonl files in train/ or holdout/.
  2. 0 holdout rows whose instruction (raw, exact) appears in ANY train file.
  3. 0 holdout rows whose whitespace/case/NFKC-normalized instruction appears in ANY train file.
  4. 0 holdout rows whose canonical input-parameter JSON vector (sorted keys, integral floats -> ints)
     appears in ANY train file.
  5. 0 holdout rows whose normalized full prompt (system + instruction + canonical input) appears in ANY train file.
  6. 0 rows (train or holdout) containing proprietary model names/traces
     (gpt|openai|claude|anthropic|gemini|chatgpt; case-insensitive, alphanumeric word boundary; ROW TEXT ONLY).
  7. 100% of rows (train and holdout) carry "zeroProprietaryDistillation": true.
  8. Row split labels / adapterIds are consistent with the file they live in.

Exit code 1 if even ONE leaked/invalid row or structural error is found; 0 otherwise. Always writes a JSON report.

Fast re-check mode (used by the eval auto-refine loop, which re-invokes the trainer per adapter):
  --verify-report <report.json> : require a previously written ok report, re-hash every listed train/holdout
  file (must be byte-identical), then check any --extra-train rows (e.g. hard negatives) against all holdout rows.

A PROVADIA Production.
"""

import argparse
import hashlib
import json
import re
import sys
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

DEFAULT_BUNDLE = "/opt/provadia/runpod_v79_universal_r1_entity_bundle"
PROPRIETARY_RE = re.compile(r"(?<![A-Za-z0-9])(gpt|openai|claude|anthropic|gemini|chatgpt)(?![A-Za-z0-9])", re.IGNORECASE)
MAX_EXAMPLES = 50
SCHEMA = "PROVADIA_V80_ZERO_TRAIN_HOLDOUT_OVERLAP_REPORT"


def norm_text(s) -> str:
    return " ".join(unicodedata.normalize("NFKC", "" if s is None else str(s)).lower().split())


def canon(v) -> str:
    if v is None or isinstance(v, bool):
        return json.dumps(v)
    if isinstance(v, int):
        return str(v)
    if isinstance(v, float):
        if v != v or v in (float("inf"), float("-inf")):
            return "null"
        if v.is_integer() and abs(v) < 1e21:
            return str(int(v))
        return repr(v)
    if isinstance(v, str):
        return json.dumps(v, ensure_ascii=False)
    if isinstance(v, list):
        return "[" + ",".join(canon(x) for x in v) + "]"
    if isinstance(v, dict):
        return "{" + ",".join(json.dumps(str(k), ensure_ascii=False) + ":" + canon(v[k]) for k in sorted(v, key=str)) + "}"
    return json.dumps(str(v), ensure_ascii=False)


def hkey(s: str) -> bytes:
    return hashlib.blake2b(s.encode("utf-8"), digest_size=16).digest()


def row_keys(row: dict):
    instr = row.get("instruction", "")
    instr = instr if isinstance(instr, str) else json.dumps(instr, sort_keys=True)
    cin = canon(row.get("input"))
    return {
        "exactInstruction": hkey("E\x00" + instr),
        "normalizedInstruction": hkey("N\x00" + norm_text(instr)),
        "canonicalInputVector": hkey("V\x00" + cin),
        "normalizedFullPrompt": hkey("F\x00" + norm_text(row.get("system", "")) + "\n" + norm_text(instr) + "\n" + cin),
    }


CHECKS = ("exactInstruction", "normalizedInstruction", "canonicalInputVector", "normalizedFullPrompt")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def iter_rows_with_hash(path: Path):
    """Yield (line_no, raw_line_str, parsed_or_None, error) and return the sha256 via a holder list."""
    h = hashlib.sha256()
    holder = {"sha256": None}

    def gen():
        with path.open("rb") as f:
            for i, raw in enumerate(f, 1):
                h.update(raw)
                line = raw.decode("utf-8", errors="replace").strip()
                if not line:
                    continue
                try:
                    yield i, line, json.loads(line), None
                except Exception as e:  # noqa: BLE001
                    yield i, line, None, f"JSON_PARSE_ERROR:{e}"
        holder["sha256"] = h.hexdigest()

    return gen(), holder


def resolve_rel(bundle: Path, datasets_dir: Path, rel: str) -> Path:
    rel = str(rel)
    if rel.startswith("datasets/"):
        return datasets_dir / rel[len("datasets/"):]
    return bundle / rel


def load_targets(bundle: Path, manifest_path: Path):
    doc = json.loads(manifest_path.read_text(encoding="utf-8"))
    targets = []
    for a in doc.get("adapters", []):
        targets.append({**a, "_group": "manifestLora"})
    for a in doc.get("extraTrainingTargets", []):
        targets.append({**a, "_group": "extraTrainingTarget"})
    return doc, targets


class Scanner:
    def __init__(self):
        self.report_rows = {"train": 0, "holdout": 0}
        self.proprietary = {"train": 0, "holdout": 0}
        self.missing_flag = {"train": 0, "holdout": 0}
        self.parse_errors = {"train": 0, "holdout": 0}
        self.label_mismatch = {"train": 0, "holdout": 0}
        self.examples = []

    def example(self, rec):
        if len(self.examples) < MAX_EXAMPLES:
            self.examples.append(rec)

    def row_hygiene(self, split, adapter_id, fname, line_no, line, row, err):
        """Returns True if row has a hygiene violation (counts as a leaked/invalid row)."""
        bad = False
        self.report_rows[split] += 1
        if err:
            self.parse_errors[split] += 1
            self.example({"type": "parseError", "split": split, "file": fname, "line": line_no, "error": err})
            return True
        m = PROPRIETARY_RE.search(line)
        if m:
            self.proprietary[split] += 1
            bad = True
            self.example({"type": "proprietaryName", "split": split, "file": fname, "line": line_no, "match": m.group(0)})
        if row.get("zeroProprietaryDistillation") is not True:
            self.missing_flag[split] += 1
            bad = True
            self.example({"type": "missingZeroProprietaryDistillation", "split": split, "file": fname, "line": line_no})
        if adapter_id is not None:
            if row.get("split") not in (None, split) or (row.get("adapterId") not in (None, adapter_id)):
                self.label_mismatch[split] += 1
                bad = True
                self.example({"type": "splitOrAdapterLabelMismatch", "split": split, "file": fname, "line": line_no,
                              "rowSplit": row.get("split"), "rowAdapterId": row.get("adapterId"), "expectedAdapterId": adapter_id})
        return bad


def default_manifest_for(bundle: Path) -> Path:
    m515 = bundle / "adapters_manifest_515.json"
    return m515 if m515.is_file() else bundle / "adapters_manifest_510.json"


def full_check(args) -> int:
    bundle = Path(args.bundle_dir)
    datasets_dir = Path(args.datasets_dir) if args.datasets_dir else bundle / "datasets"
    manifest_path = Path(args.manifest) if args.manifest else default_manifest_for(bundle)
    structural = []
    _, targets = load_targets(bundle, manifest_path)
    if not targets:
        structural.append("MANIFEST_HAS_NO_TARGETS")

    ids = [t.get("adapterId") for t in targets]
    if len(set(ids)) != len(ids):
        structural.append("DUPLICATE_ADAPTER_IDS_IN_MANIFEST")

    # ---- resolve + validate file layout ----
    pairs = []
    for t in targets:
        aid = t.get("adapterId")
        tr_rel, ho_rel = t.get("datasetRelPath"), t.get("holdoutRelPath")
        if tr_rel != f"datasets/train/{aid}.jsonl":
            structural.append(f"TRAIN_PATH_NOT_CANONICAL:{aid}:{tr_rel}")
        if ho_rel != f"datasets/holdout/{aid}_holdout.jsonl":
            structural.append(f"HOLDOUT_PATH_NOT_CANONICAL:{aid}:{ho_rel}")
        tr = resolve_rel(bundle, datasets_dir, tr_rel or f"datasets/train/{aid}.jsonl")
        ho = resolve_rel(bundle, datasets_dir, ho_rel or f"datasets/holdout/{aid}_holdout.jsonl")
        if not tr.is_file():
            structural.append(f"MISSING_TRAIN_FILE:{aid}")
        if not ho.is_file():
            structural.append(f"MISSING_HOLDOUT_FILE:{aid}")
        pairs.append((t, tr, ho))

    referenced = {p.resolve() for _, tr, ho in pairs for p in (tr, ho)}
    for sub in ("train", "holdout"):
        d = datasets_dir / sub
        if d.is_dir():
            for f in sorted(d.glob("*.jsonl")):
                if f.resolve() not in referenced:
                    structural.append(f"ORPHAN_{sub.upper()}_FILE_NOT_IN_MANIFEST:{f.name}")

    sc = Scanner()
    train_sets = {c: {} for c in CHECKS}  # key -> adapterId (first seen)
    file_hashes = []
    per_target = {}

    # ---- pass 1: all train files (+ extra train files) ----
    train_inputs = [(t.get("adapterId"), tr) for t, tr, _ in pairs if tr.is_file()]
    train_inputs += [(None, Path(p)) for p in (args.extra_train or [])]
    train_hash_by_path = {}
    for aid, tr in train_inputs:
        gen, holder = iter_rows_with_hash(tr)
        n = 0
        for line_no, line, row, err in gen:
            n += 1
            label_aid = aid
            sc.row_hygiene("train", label_aid, tr.name, line_no, line, row if row is not None else {}, err)
            if row is None:
                continue
            ks = row_keys(row)
            owner = aid or f"EXTRA:{tr.name}"
            for c in CHECKS:
                train_sets[c].setdefault(ks[c], owner)
        train_hash_by_path[str(tr)] = (holder["sha256"], n)

    # ---- pass 2: holdout files ----
    overlaps = {c: 0 for c in CHECKS}
    leaked_holdout_rows = 0
    hygiene_bad_rows = 0
    below_min = []
    for t, tr, ho in pairs:
        aid = t.get("adapterId")
        if not ho.is_file():
            continue
        gen, holder = iter_rows_with_hash(ho)
        n = 0
        leaked_here = 0
        for line_no, line, row, err in gen:
            n += 1
            if sc.row_hygiene("holdout", aid, ho.name, line_no, line, row if row is not None else {}, err):
                hygiene_bad_rows += 1
            if row is None:
                continue
            ks = row_keys(row)
            hit = [c for c in CHECKS if ks[c] in train_sets[c]]
            for c in hit:
                overlaps[c] += 1
            if hit:
                leaked_holdout_rows += 1
                leaked_here += 1
                sc.example({"type": "trainHoldoutOverlap", "adapterId": aid, "file": ho.name, "line": line_no, "checks": hit,
                            "trainOwnerAdapterId": train_sets[hit[0]][ks[hit[0]]],
                            "instruction": str(row.get("instruction", ""))[:200]})
        if n < args.min_holdout:
            below_min.append({"adapterId": aid, "holdoutRows": n})
        tr_sha, tr_n = train_hash_by_path.get(str(tr), (None, 0))
        file_hashes.append({
            "adapterId": aid,
            "group": t.get("_group"),
            "train": {"relPath": t.get("datasetRelPath"), "sha256": tr_sha, "rows": tr_n},
            "holdout": {"relPath": t.get("holdoutRelPath"), "sha256": holder["sha256"], "rows": n},
        })
        per_target[aid] = {"trainRows": tr_n, "holdoutRows": n, "leakedHoldoutRows": leaked_here}

    train_hygiene_bad = sc.proprietary["train"] + sc.missing_flag["train"] + sc.parse_errors["train"] + sc.label_mismatch["train"]
    for b in below_min:
        structural.append(f"HOLDOUT_BELOW_MIN:{b['adapterId']}:{b['holdoutRows']}<{args.min_holdout}")

    total_rows = sc.report_rows["train"] + sc.report_rows["holdout"]
    flagged_ok = total_rows - sc.missing_flag["train"] - sc.missing_flag["holdout"]
    total_leaked = leaked_holdout_rows + hygiene_bad_rows + train_hygiene_bad
    file_manifest_bytes = json.dumps(file_hashes, sort_keys=True, separators=(",", ":")).encode("utf-8")
    holdout_counts = [f["holdout"]["rows"] for f in file_hashes] or [0]
    ok = total_leaked == 0 and not structural

    report = {
        "schema": SCHEMA,
        "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
        "ok": ok,
        "mode": "FULL_CHECK",
        "bundleDir": str(bundle),
        "datasetsDir": str(datasets_dir),
        "manifestPath": str(manifest_path),
        "manifestSha256": sha256_file(manifest_path),
        "assertScriptSha256": sha256_file(Path(__file__).resolve()),
        "trainingTargets": len(targets),
        "manifestLoras": sum(1 for t in targets if t.get("_group") == "manifestLora"),
        "extraTrainingTargets": sum(1 for t in targets if t.get("_group") == "extraTrainingTarget"),
        "extraTrainFilesChecked": [str(p) for p in (args.extra_train or [])],
        "trainFiles": len([1 for _, tr in train_inputs if tr.is_file()]),
        "holdoutFiles": len(file_hashes),
        "trainRows": sc.report_rows["train"],
        "holdoutRows": sc.report_rows["holdout"],
        "minHoldoutRowsRequired": args.min_holdout,
        "minHoldoutRowsPerAdapter": min(holdout_counts),
        "maxHoldoutRowsPerAdapter": max(holdout_counts),
        "overlapsFound": overlaps,
        "overlapsFoundTotal": sum(overlaps.values()),
        "leakedHoldoutRows": leaked_holdout_rows,
        "proprietaryNameRows": sc.proprietary,
        "proprietaryNameRowsTotal": sc.proprietary["train"] + sc.proprietary["holdout"],
        "missingZeroProprietaryDistillationRows": sc.missing_flag,
        "zeroProprietaryDistillationPct": round(100.0 * flagged_ok / total_rows, 6) if total_rows else 0.0,
        "jsonParseErrorRows": sc.parse_errors,
        "splitOrAdapterLabelMismatchRows": sc.label_mismatch,
        "totalLeakedOrInvalidRows": total_leaked,
        "structuralErrors": structural,
        "examples": sc.examples,
        "proprietaryNamePattern": PROPRIETARY_RE.pattern,
        "fileHashManifestSha256": sha256_bytes(file_manifest_bytes),
        "fileHashes": file_hashes,
        "perTarget": per_target,
    }
    write_report(args, report)
    print(json.dumps({k: report[k] for k in ("ok", "trainingTargets", "manifestLoras", "extraTrainingTargets",
                                             "trainRows", "holdoutRows", "minHoldoutRowsPerAdapter",
                                             "overlapsFoundTotal", "leakedHoldoutRows", "proprietaryNameRowsTotal",
                                             "totalLeakedOrInvalidRows",
                                             "zeroProprietaryDistillationPct", "fileHashManifestSha256")}
                     | {"structuralErrors": structural[:10], "reportOut": args.report_out}))
    return 0 if ok else 1


def verify_report(args) -> int:
    bundle = Path(args.bundle_dir)
    datasets_dir = Path(args.datasets_dir) if args.datasets_dir else bundle / "datasets"
    errors = []
    try:
        prev = json.loads(Path(args.verify_report).read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        prev = {}
        errors.append(f"REPORT_UNREADABLE:{e}")
    if prev.get("schema") != SCHEMA or prev.get("ok") is not True or prev.get("mode") != "FULL_CHECK":
        errors.append("PREVIOUS_REPORT_NOT_OK_FULL_CHECK")
    if prev.get("assertScriptSha256") != sha256_file(Path(__file__).resolve()):
        errors.append("ASSERT_SCRIPT_CHANGED_SINCE_REPORT")
    manifest_path = Path(args.manifest) if args.manifest else default_manifest_for(bundle)
    _, targets = load_targets(bundle, manifest_path)
    listed = {f["adapterId"]: f for f in prev.get("fileHashes", [])}
    if set(listed) != {t.get("adapterId") for t in targets}:
        errors.append("MANIFEST_TARGET_SET_DIFFERS_FROM_REPORT")
    holdout_sets = {c: set() for c in CHECKS}
    for aid, f in listed.items():
        for split in ("train", "holdout"):
            p = resolve_rel(bundle, datasets_dir, f[split]["relPath"])
            if not p.is_file():
                errors.append(f"MISSING:{p}")
                continue
            if sha256_file(p) != f[split]["sha256"]:
                errors.append(f"FILE_CHANGED_SINCE_REPORT:{f[split]['relPath']}")
            if split == "holdout":
                for line in p.read_text(encoding="utf-8").splitlines():
                    if line.strip():
                        ks = row_keys(json.loads(line))
                        for c in CHECKS:
                            holdout_sets[c].add(ks[c])
    sc = Scanner()
    extra_leaks = 0
    for xp in args.extra_train or []:
        gen, _ = iter_rows_with_hash(Path(xp))
        for line_no, line, row, err in gen:
            bad = sc.row_hygiene("train", None, Path(xp).name, line_no, line, row if row is not None else {}, err)
            hit = [] if row is None else [c for c in CHECKS if row_keys(row)[c] in holdout_sets[c]]
            if hit:
                sc.example({"type": "extraTrainRowOverlapsHoldout", "file": Path(xp).name, "line": line_no, "checks": hit})
            if bad or hit:
                extra_leaks += 1
    ok = not errors and extra_leaks == 0
    report = {
        "schema": SCHEMA,
        "generatedAtUtc": datetime.now(timezone.utc).isoformat(),
        "ok": ok,
        "mode": "VERIFY_REPORT",
        "verifiedAgainstReport": str(args.verify_report),
        "verifiedReportFileHashManifestSha256": prev.get("fileHashManifestSha256"),
        "assertScriptSha256": sha256_file(Path(__file__).resolve()),
        "extraTrainFilesChecked": [str(p) for p in (args.extra_train or [])],
        "extraTrainRowsChecked": sc.report_rows["train"],
        "extraTrainLeakedOrInvalidRows": extra_leaks,
        "structuralErrors": errors,
        "examples": sc.examples,
    }
    write_report(args, report)
    print(json.dumps({"ok": ok, "mode": "VERIFY_REPORT", "extraTrainLeakedOrInvalidRows": extra_leaks, "structuralErrors": errors[:10]}))
    return 0 if ok else 1


def write_report(args, report):
    out = Path(args.report_out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")


def main() -> int:
    ap = argparse.ArgumentParser(description="PROVADIA v80 zero train/holdout overlap assert (exit 1 on any leak)")
    ap.add_argument("--bundle-dir", default=DEFAULT_BUNDLE)
    ap.add_argument("--datasets-dir", default=None, help="Override datasets/ root (e.g. a temp copy for negative tests)")
    ap.add_argument("--manifest", default=None, help="Override adapters manifest path")
    ap.add_argument("--report-out", default=None)
    ap.add_argument("--min-holdout", type=int, default=30)
    ap.add_argument("--extra-train", action="append", default=[], help="Additional train-side .jsonl (e.g. hard negatives)")
    ap.add_argument("--verify-report", default=None, help="Fast mode: verify file hashes against an ok FULL_CHECK report")
    args = ap.parse_args()
    if not args.report_out:
        args.report_out = str(Path(args.bundle_dir) / "reports" / (
            "zero_train_holdout_overlap_verify.json" if args.verify_report else "zero_train_holdout_overlap_report.json"))
    if args.min_holdout < 20:
        print("ERROR: --min-holdout may not be lowered below 20", file=sys.stderr)
        return 2
    return verify_report(args) if args.verify_report else full_check(args)


if __name__ == "__main__":
    sys.exit(main())
