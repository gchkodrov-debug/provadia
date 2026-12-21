"""Track B Karpathy autoresearch Nightly Evaluation & Synthetic-Curriculum Loop.
Runs deterministic unit checks against all 7,276 modules and logs benchmark scores.
Credit: A PROVADIA Production.
"""

import json
import subprocess
from datetime import datetime, timezone


def evaluate_once():
    out = subprocess.check_output(
        ["node", "/root/provadia-forge/scripts/verify_7276_modules.mjs"],
        text=True,
    )
    data = json.loads(out)
    return {
        "timestampUtc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "status": data.get("status"),
        "passedModules": data.get("passedModules"),
        "totalModules": data.get("totalModules"),
        "score": 1.0 if data.get("passedModules") == data.get("totalModules") else 0.0,
    }


if __name__ == "__main__":
    print(json.dumps(evaluate_once(), indent=2))
