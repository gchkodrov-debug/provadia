#!/usr/bin/env bash
# Wrapper delegating directly to LAUNCH_96GB_GPU_ONE_COMMAND.sh for backward compatibility.
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
exec bash "${SCRIPT_DIR}/LAUNCH_96GB_GPU_ONE_COMMAND.sh" "$@"
