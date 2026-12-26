#!/usr/bin/env bash
# PROVADIA v2.9.0 — Low-Priority (nice -n 19) Weekly Sliding 30d-Train / 7d-Val LightGBM & DI Drift Retrainer
# File: /root/provadia-forge/scripts/retrain_lgbm_v29_weekly_nice19.sh
# $0.00 spend, zero impact on live foreground services. A PROVADIA Production.
set -euo pipefail
exec nice -n 19 /opt/provadia/quant_v25/.venv/bin/python3 /root/provadia-forge/src/quant_v25/portfolio/calibrate_deterministic_systems_v29.py
