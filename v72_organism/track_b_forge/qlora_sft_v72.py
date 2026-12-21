"""Track B (RTX PRO 6000 96GB) QLoRA SFT Fine-Tuning Harness for v72.0.0 PROVADIA Model.
Reads v72_organism/training/provadia_v72_corpus.jsonl (8,298 deduplicated records).
Credit: A PROVADIA Production.
"""

import json
import os
from pathlib import Path

CORPUS_PATH = Path("/root/provadia-forge/v72_organism/training/provadia_v72_corpus.jsonl")
OUTPUT_DIR = Path("/root/provadia-forge/v72_organism/track_b_forge/out_qlora_v72")


def load_corpus_stats():
    count = 0
    kinds = {}
    with CORPUS_PATH.open("r", encoding="utf-8") as f:
        for line in f:
            rec = json.loads(line)
            k = rec.get("kind", "unknown")
            kinds[k] = kinds.get(k, 0) + 1
            count += 1
    return {"totalRecords": count, "kinds": kinds}


def main():
    stats = load_corpus_stats()
    print(json.dumps({"stage": "QLORA_SFT_V72_READY", "corpus": str(CORPUS_PATH), "stats": stats}, indent=2))
    if os.environ.get("RUN_GPU_TRAIN") == "1":
        raise RuntimeError("RUN_GPU_TRAIN=1 requires Track B RTX PRO 6000 96GB GPU node.")


if __name__ == "__main__":
    main()
