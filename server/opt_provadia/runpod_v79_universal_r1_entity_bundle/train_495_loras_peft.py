#!/usr/bin/env python3
"""
PROVADIA v80 — Turnkey RunPod PEFT / QLoRA Trainer (manifest LoRAs + Universal Entity Base + M1/M2 Master LoRAs)
Clean-Room Commercial-Safe: DeepSeek-R1-Distill-Qwen-1.5B (MIT) + Qwen3/3.6 (Apache-2.0).

v80 changes (train/holdout hygiene):
  * Trains ONLY on datasets/train/<adapterId>.jsonl (paths from adapters_manifest_510.json `adapters` and
    `extraTrainingTargets`); any path under datasets/holdout/ or ending in _holdout.jsonl is refused.
  * Mandatory pre-gate: assert_zero_train_holdout_overlap.py must exit 0 before any data is loaded
    (full check, or --pregate-report fast re-verification of file hashes when invoked by the eval refine loop).
    Hard-negative files are checked against every holdout row before use.
  * --dry-run-syntax (local CPU import / loader check, alias: --dry-run) never trains, writes
    "certifiedForRunPod": false, "dryRunOnly": true, and exits non-zero if combined with --certify.
  * torch / transformers / peft / datasets are imported lazily (only for a real training run).

Supports initial training and targeted +2-epoch refinement (--refine-adapter) with cosine LR decay
and hard-negative oversampling (hard negatives are TRAIN rows, never holdout rows).
A PROVADIA Production.
"""

import argparse
import hashlib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path


DEFAULT_BASE_R1 = "deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B"
DEFAULT_M1_BASE = "Qwen/Qwen3-30B-A3B"
DEFAULT_M2_BASE = "Qwen/Qwen3.6-35B-A3B"
ASSERT_SCRIPT = "assert_zero_train_holdout_overlap.py"
EXIT_PREGATE_FAILED = 4
EXIT_DRY_RUN_WITH_CERTIFY = 3

FALLBACK_EXTRA_TARGETS = {
    "universal_entity_base": {"adapterId": "universal_entity_base", "datasetRelPath": "datasets/train/universal_entity_base.jsonl", "outputSubdir": "universal_entity_base_lora"},
    "m1_v79_master": {"adapterId": "m1_v79_master", "datasetRelPath": "datasets/train/m1_v79_master.jsonl", "outputSubdir": "m1_v79_master_lora"},
    "m2_v79_master": {"adapterId": "m2_v79_master", "datasetRelPath": "datasets/train/m2_v79_master.jsonl", "outputSubdir": "m2_v79_master_lora"},
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def load_jsonl_rows(path: Path):
    rows = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
    return rows


def assert_train_path(bundle: Path, path: Path) -> Path:
    """Refuse anything that is not a train-split file inside <bundle>/datasets/train/."""
    rp = path.resolve()
    train_root = (bundle / "datasets" / "train").resolve()
    if rp.name.endswith("_holdout.jsonl") or "holdout" in rp.parts or train_root not in rp.parents:
        print(json.dumps({"ok": False, "error": "REFUSED_NON_TRAIN_DATASET_PATH", "path": str(rp)}), file=sys.stderr)
        sys.exit(EXIT_PREGATE_FAILED)
    return rp


def run_overlap_pregate(bundle: Path, out_root: Path, label: str, pregate_report: str = None, extra_train=None) -> dict:
    """Mandatory zero-overlap gate. Aborts the process on any failure."""
    script = bundle / ASSERT_SCRIPT
    if not script.is_file():
        print(json.dumps({"ok": False, "error": "PREGATE_SCRIPT_MISSING", "path": str(script)}), file=sys.stderr)
        sys.exit(EXIT_PREGATE_FAILED)
    report_out = out_root / "pregate" / f"{label}_zero_overlap_report.json"
    cmd = [sys.executable, str(script), "--bundle-dir", str(bundle), "--report-out", str(report_out)]
    if pregate_report:
        cmd += ["--verify-report", str(pregate_report)]
    for x in extra_train or []:
        cmd += ["--extra-train", str(x)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        print(json.dumps({"ok": False, "error": "ZERO_TRAIN_HOLDOUT_OVERLAP_PREGATE_FAILED", "exitCode": res.returncode,
                          "report": str(report_out), "stdout": res.stdout[-2000:], "stderr": res.stderr[-2000:]}), file=sys.stderr)
        sys.exit(EXIT_PREGATE_FAILED)
    return {"ok": True, "report": str(report_out), "reportSha256": sha256_file(report_out)}


def format_sft_text(row: dict) -> str:
    sys_msg = row.get("system", "You are a PROVADIA sovereign entity agent.")
    inst = row.get("instruction", "")
    inp = row.get("input", {})
    out = row.get("output", {})
    inp_s = json.dumps(inp, ensure_ascii=False) if not isinstance(inp, str) else inp
    out_s = json.dumps(out, ensure_ascii=False) if not isinstance(out, str) else out
    return (
        f"<|system|>\n{sys_msg}\n"
        f"<|user|>\n{inst}\nInput: {inp_s}\n"
        f"<|assistant|>\n{out_s}\n"
    )


def train_single_lora(
    bundle: Path,
    base_model: str,
    dataset_path: Path,
    out_dir: Path,
    epochs: int = 3,
    lr: float = 2e-4,
    rank: int = 16,
    alpha: int = 32,
    hard_negatives_path: Path = None,
    dry_run: bool = False,
    pregate: dict = None,
):
    dataset_path = assert_train_path(bundle, dataset_path)
    rows = load_jsonl_rows(dataset_path)
    if any(r.get("split") not in (None, "train") for r in rows):
        print(json.dumps({"ok": False, "error": "NON_TRAIN_ROW_IN_TRAIN_FILE", "path": str(dataset_path)}), file=sys.stderr)
        sys.exit(EXIT_PREGATE_FAILED)
    hard_rows = []
    if hard_negatives_path and hard_negatives_path.exists():
        hard_rows = load_jsonl_rows(hard_negatives_path)
        # Hard-negative 3x oversampling (TRAIN-split rows only; checked against holdout by the pre-gate)
        rows = rows + (hard_rows * 3)

    out_dir.mkdir(parents=True, exist_ok=True)
    meta = {
        "baseModel": base_model,
        "datasetPath": str(dataset_path),
        "datasetSha256": sha256_file(dataset_path),
        "trainingRows": len(rows),
        "hardNegativeRows": len(hard_rows),
        "loraRank": rank,
        "loraAlpha": alpha,
        "epochs": epochs,
        "learningRate": lr,
        "lrScheduler": "cosine",
        "zeroProprietaryDistillation": True,
        "zeroTrainHoldoutOverlapPregate": pregate,
        "dryRunOnly": bool(dry_run),
        "certifiedForRunPod": False,
        "writtenAtUtc": datetime.now(timezone.utc).isoformat(),
    }
    (out_dir / "training_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

    if dry_run:
        return meta

    import torch
    from datasets import Dataset
    from peft import LoraConfig, TaskType, get_peft_model, PeftModel
    from transformers import (
        AutoModelForCausalLM,
        AutoTokenizer,
        TrainingArguments,
        Trainer,
        DataCollatorForLanguageModeling,
    )

    tokenizer = AutoTokenizer.from_pretrained(base_model, trust_remote_code=False)
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token

    texts = [format_sft_text(r) for r in rows]
    ds = Dataset.from_dict({"text": texts}).map(
        lambda b: tokenizer(b["text"], truncation=True, max_length=1024, padding="max_length"),
        batched=True,
        remove_columns=["text"],
    )

    dtype = torch.bfloat16 if torch.cuda.is_available() else torch.float32
    model = AutoModelForCausalLM.from_pretrained(base_model, torch_dtype=dtype, device_map="auto")

    if (out_dir / "adapter_config.json").exists():
        model = PeftModel.from_pretrained(model, str(out_dir), is_trainable=True)
    else:
        lora_cfg = LoraConfig(
            task_type=TaskType.CAUSAL_LM,
            r=rank,
            lora_alpha=alpha,
            lora_dropout=0.05,
            target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        )
        model = get_peft_model(model, lora_cfg)

    args = TrainingArguments(
        output_dir=str(out_dir / "checkpoints"),
        num_train_epochs=epochs,
        per_device_train_batch_size=4,
        gradient_accumulation_steps=4,
        learning_rate=lr,
        lr_scheduler_type="cosine",
        warmup_ratio=0.06,
        bf16=torch.cuda.is_available(),
        logging_steps=10,
        save_strategy="no",
        report_to=[],
    )
    trainer = Trainer(
        model=model,
        args=args,
        train_dataset=ds,
        data_collator=DataCollatorForLanguageModeling(tokenizer=tokenizer, mlm=False),
    )
    trainer.train()
    model.save_pretrained(str(out_dir))
    tokenizer.save_pretrained(str(out_dir))
    meta["trainedAtUtc"] = datetime.now(timezone.utc).isoformat()
    (out_dir / "training_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    return meta


def main():
    ap = argparse.ArgumentParser(description="PROVADIA v80 RunPod manifest-LoRA + Base Trainer (train split only, zero-overlap pre-gate)")
    ap.add_argument("--bundle-dir", default="/opt/provadia/runpod_v79_universal_r1_entity_bundle")
    ap.add_argument("--output-dir", default="/workspace/provadia_v79_out")
    ap.add_argument("--base-r1", default=DEFAULT_BASE_R1)
    ap.add_argument("--base-m1", default=DEFAULT_M1_BASE)
    ap.add_argument("--base-m2", default=DEFAULT_M2_BASE)
    ap.add_argument("--refine-adapter", default=None, help="Single adapterId for +2 epoch targeted refinement")
    ap.add_argument("--extra-epochs", type=int, default=2)
    ap.add_argument("--hard-negatives", default=None, help="TRAIN-split hard-negative rows (verified against holdout)")
    ap.add_argument("--pregate-report", default=None, help="ok FULL_CHECK report from the overlap assert (fast re-verify)")
    ap.add_argument("--train-m1-m2", action="store_true")
    ap.add_argument("--certify", action="store_true", help="Real training run whose artifacts feed RunPod certification")
    ap.add_argument("--dry-run-syntax", action="store_true", help="Local import/loader/gate check only; never certifiable")
    ap.add_argument("--dry-run", action="store_true", help="Deprecated alias of --dry-run-syntax")
    args = ap.parse_args()
    dry = bool(args.dry_run_syntax or args.dry_run)

    bundle = Path(args.bundle_dir)
    out_root = Path(args.output_dir)
    out_root.mkdir(parents=True, exist_ok=True)

    if dry and args.certify:
        rep = {"ok": False, "error": "DRY_RUN_SYNTAX_CANNOT_BE_COMBINED_WITH_CERTIFY", "certifiedForRunPod": False, "dryRunOnly": True}
        (out_root / "TRAIN_DRY_RUN_SYNTAX_REPORT.json").write_text(json.dumps(rep, indent=2), encoding="utf-8")
        print(json.dumps(rep), file=sys.stderr)
        sys.exit(EXIT_DRY_RUN_WITH_CERTIFY)

    # ---- Mandatory zero train/holdout overlap pre-gate (before any dataset is read) ----
    hn_path = Path(args.hard_negatives) if args.hard_negatives else None
    pregate = run_overlap_pregate(
        bundle,
        out_root,
        label=f"train_refine_{args.refine_adapter}" if args.refine_adapter else "train",
        pregate_report=args.pregate_report,
        extra_train=[hn_path] if hn_path else None,
    )

    manifest = json.loads((bundle / "adapters_manifest_510.json").read_text(encoding="utf-8"))
    adapters = manifest["adapters"]
    extra = {e["adapterId"]: e for e in manifest.get("extraTrainingTargets", [])}
    for k, v in FALLBACK_EXTRA_TARGETS.items():
        extra.setdefault(k, v)

    if args.refine_adapter:
        match = [a for a in adapters if a["adapterId"] == args.refine_adapter]
        if not match:
            print(f"ERROR: Unknown adapterId {args.refine_adapter}", file=sys.stderr)
            sys.exit(2)
        a = match[0]
        ds_path = bundle / a["datasetRelPath"]
        out_dir = out_root / "peft_adapters" / a["adapterId"]
        meta = train_single_lora(bundle, args.base_r1, ds_path, out_dir, epochs=args.extra_epochs, lr=8e-5,
                                 hard_negatives_path=hn_path, dry_run=dry, pregate=pregate)
        print(json.dumps({"ok": True, "refined": a["adapterId"], "dryRunOnly": dry, "certifiedForRunPod": False, "meta": meta}))
        return

    # Train Universal Entity Base (:4683)
    ub = extra["universal_entity_base"]
    train_single_lora(bundle, args.base_r1, bundle / ub["datasetRelPath"], out_root / ub.get("outputSubdir", "universal_entity_base_lora"),
                      epochs=2, lr=1.5e-4, dry_run=dry, pregate=pregate)

    # Train every manifest specialist & subsystem LoRA
    for a in adapters:
        train_single_lora(bundle, args.base_r1, bundle / a["datasetRelPath"], out_root / "peft_adapters" / a["adapterId"],
                          epochs=3, lr=2e-4, dry_run=dry, pregate=pregate)

    if args.train_m1_m2:
        for key, base in (("m1_v79_master", args.base_m1), ("m2_v79_master", args.base_m2)):
            e = extra[key]
            train_single_lora(bundle, base, bundle / e["datasetRelPath"], out_root / e.get("outputSubdir", f"{key}_lora"),
                              epochs=2, lr=1e-4, dry_run=dry, pregate=pregate)

    summary = {
        "ok": True,
        "adaptersTrained": len(adapters),
        "universalEntityBase": True,
        "m1m2Trained": bool(args.train_m1_m2),
        "dryRunOnly": dry,
        "certifiedForRunPod": False,
        "zeroTrainHoldoutOverlapPregate": pregate,
    }
    if dry:
        (out_root / "TRAIN_DRY_RUN_SYNTAX_REPORT.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary))


if __name__ == "__main__":
    main()
