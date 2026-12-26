#!/usr/bin/env bash
set -euo pipefail
# 1-Click Non-Destructive Restoration of Pre-v2.5.0 Civilization Site
# Usage: bash _archive_civilization_vault_2026_12_26/restore_legacy_civilization_1click.sh
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ARCHIVE_DIR="$ROOT_DIR/_archive_civilization_vault_2026_12_26"
for rel in index.html gate00_supreme.html sitemap.xml v77-hypercity/index.html softwares/index.html tools/index.html open/index.html studio/index.html dashboard/index.html captain/index.html worlds/index.html world-01-prototype/index.html; do
  if [ -f "$ARCHIVE_DIR/$rel" ]; then
    cp -f "$ARCHIVE_DIR/$rel" "$ROOT_DIR/$rel"
  fi
done
node "$ROOT_DIR/scripts/verify_17_frozen_files.mjs"
echo "RESTORED_LEGACY_CIVILIZATION_CLEANLY"
