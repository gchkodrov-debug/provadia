#!/usr/bin/env python3
"""
PROVADIA v80 — backward-compatible wrapper.
The canonical holdout grader is eval_496_loras_holdout.py (manifest-driven adapter list, holdout split only,
mandatory zero-overlap pre-gate, no simulation shortcut). This file only forwards argv to it unchanged.
A PROVADIA Production.
"""

import runpy
import sys
from pathlib import Path

if __name__ == "__main__":
    target = Path(__file__).resolve().parent / "eval_496_loras_holdout.py"
    sys.argv[0] = str(target)
    runpy.run_path(str(target), run_name="__main__")
