#!/usr/bin/env bash
set -u
if curl -sf --max-time 5 http://127.0.0.1:4535/api/autonomy/watchdog/status >/dev/null; then
  exit 0
fi
sleep 3
if curl -sf --max-time 5 http://127.0.0.1:4535/api/autonomy/watchdog/status >/dev/null; then
  exit 0
fi
logger -t provadia-self-heal-v50 "API watchdog probe failed twice; restarting provadia-api-v12.service"
flock -w 30 /run/lock/provadia-deploy.lock systemctl restart provadia-api-v12.service
