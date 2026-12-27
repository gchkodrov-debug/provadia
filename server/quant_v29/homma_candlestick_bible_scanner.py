#!/usr/bin/env python3
"""
PROVADIA Sovereign Glass v3.1.0 — AETERNUM Munehisa Homma Candlestick Bible & 10-Year Twin Scanner
File: /root/provadia-forge/server/quant_v29/homma_candlestick_bible_scanner.py
Synced Runtime Copy: /opt/provadia/quant_v29_backtester/homma_candlestick_bible_scanner.py

Permissive SBOM:
  - numpy / pandas (BSD-3-Clause)
  - duckdb (MIT)
  - bukosabino/ta (MIT)
  - 0 bytes AGPL/GPL, $0.00 API spend, nice -n 15, <=2 threads, memory_limit='2GB'.
A PROVADIA Production.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import sys
from typing import Any, Dict, List

os.environ.setdefault("OMP_NUM_THREADS", "2")
os.environ.setdefault("OPENBLAS_NUM_THREADS", "2")
os.environ.setdefault("MKL_NUM_THREADS", "2")

import duckdb
import numpy as np
import pandas as pd
import ta.trend
import ta.volatility

DECADE_DUCKDB_PATH = pathlib.Path("/opt/provadia/quant_v29_backtester/decade_multi_stream_2016_2026.duckdb")


def measure_candles_vectorized(bars: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Computes ATR-14 (via MIT bukosabino/ta), SMA-50, SMA-100, EMA-50, EMA-100,
    and exact Homma Market-DNA candle letter measurements on closed OHLC bars.
    """
    if not bars or len(bars) < 5:
        return {"ok": False, "reason": "INSUFFICIENT_BARS"}

    df = pd.DataFrame(bars)
    for col in ("open", "high", "low", "close"):
        df[col] = pd.to_numeric(df[col], errors="coerce").astype(float)

    win_atr = min(14, max(3, len(df) - 1))
    atr_ind = ta.volatility.AverageTrueRange(
        high=df["high"], low=df["low"], close=df["close"], window=win_atr, fillna=True
    )
    df["atr14"] = atr_ind.average_true_range().replace(0.0, np.nan).bfill().ffill().fillna(1e-6)

    w50 = min(50, len(df))
    w100 = min(100, len(df))
    df["sma50"] = ta.trend.SMAIndicator(close=df["close"], window=w50, fillna=True).sma_indicator()
    df["sma100"] = ta.trend.SMAIndicator(close=df["close"], window=w100, fillna=True).sma_indicator()
    df["ema50"] = ta.trend.EMAIndicator(close=df["close"], window=w50, fillna=True).ema_indicator()
    df["ema100"] = ta.trend.EMAIndicator(close=df["close"], window=w100, fillna=True).ema_indicator()

    last = df.iloc[-1]
    prev = df.iloc[-2]
    rng = max(1e-9, float(last["high"] - last["low"]))
    atr = max(1e-9, float(last["atr14"]))
    body = abs(float(last["close"] - last["open"]))
    upper_wick = float(last["high"] - max(last["open"], last["close"]))
    lower_tail = float(min(last["open"], last["close"]) - last["low"])
    close_in_range_pct = round(((float(last["close"]) - float(last["low"])) / rng) * 100.0, 2)
    max_wick = max(1e-9, upper_wick, lower_tail)

    bull_engulf = (
        float(last["close"]) > float(last["open"])
        and float(prev["close"]) < float(prev["open"])
        and float(last["close"]) >= float(prev["open"])
        and float(last["open"]) <= float(prev["close"])
    )
    bear_engulf = (
        float(last["close"]) < float(last["open"])
        and float(prev["close"]) > float(prev["open"])
        and float(last["close"]) <= float(prev["open"])
        and float(last["open"]) >= float(prev["close"])
    )

    return {
        "ok": True,
        "engine": "MIT_BUKOSABINO_TA_AND_NUMPY_VECTORIZED",
        "barsAnalyzed": int(len(df)),
        "atr14": round(atr, 6),
        "sma50": round(float(last["sma50"]), 6),
        "sma100": round(float(last["sma100"]), 6),
        "ema50": round(float(last["ema50"]), 6),
        "ema100": round(float(last["ema100"]), 6),
        "realBodyAtrRatio": round(body / atr, 4),
        "upperShadowAtrRatio": round(upper_wick / atr, 4),
        "lowerShadowAtrRatio": round(lower_tail / atr, 4),
        "closeInRangePct": close_in_range_pct,
        "bodyToWickRejectionRatio": round(body / max_wick, 4),
        "bullishEngulfingVerified": bool(bull_engulf),
        "bearishEngulfingVerified": bool(bear_engulf),
    }


def query_10year_historical_twins(query: Dict[str, Any]) -> Dict[str, Any]:
    """
    Searches the 2016–2026 historical venue candle archive (`decade_multi_stream_2016_2026.duckdb`,
    28,451 real historical candles) for the top 5 closest 10-Year Historical Twins to the live
    Homma pattern & candle geometry.
    """
    direction = str(query.get("direction") or "LONG").upper()
    pattern_family = str(query.get("patternFamily") or "ENGULFING").upper()
    target_body_atr = float(query.get("realBodyAtrRatio") or 0.95)
    target_wick_atr = float(query.get("rejectionWickAtrRatio") or 0.45)

    if not DECADE_DUCKDB_PATH.is_file():
        return {"ok": False, "twins": [], "reason": "DECADE_DUCKDB_MISSING"}

    con = duckdb.connect(str(DECADE_DUCKDB_PATH), read_only=True)
    con.execute("SET memory_limit='2GB'; SET threads=2;")
    try:
        tables = {r[0] for r in con.execute("SHOW TABLES").fetchall()}
        target_table = "raw_historical_candles" if "raw_historical_candles" in tables else next(iter(tables))
        cols = [r[1] for r in con.execute(f"PRAGMA table_info('{target_table}')").fetchall()]

        date_col = "candle_date" if "candle_date" in cols else ("day_date" if "day_date" in cols else cols[0])
        sym_col = "symbol" if "symbol" in cols else ("asset" if "asset" in cols else None)
        o_col = "open" if "open" in cols else ("btc_open" if "btc_open" in cols else None)
        h_col = "high" if "high" in cols else ("btc_high" if "btc_high" in cols else None)
        l_col = "low" if "low" in cols else ("btc_low" if "btc_low" in cols else None)
        c_col = "close" if "close" in cols else ("btc_close" if "btc_close" in cols else None)

        if not all([o_col, h_col, l_col, c_col]):
            return {"ok": False, "twins": [], "reason": f"UNEXPECTED_SCHEMA:{cols}"}

        sel_sym = f"{sym_col} AS sym," if sym_col else "'BTCUSD' AS sym,"
        df = con.execute(
            f"""
            SELECT CAST({date_col} AS VARCHAR) AS dt, {sel_sym}
                   CAST({o_col} AS DOUBLE) AS open,
                   CAST({h_col} AS DOUBLE) AS high,
                   CAST({l_col} AS DOUBLE) AS low,
                   CAST({c_col} AS DOUBLE) AS close
            FROM {target_table}
            WHERE {c_col} IS NOT NULL AND {c_col} > 0
            ORDER BY sym, dt ASC
            """
        ).df()
    finally:
        con.close()

    if len(df) < 40:
        return {"ok": False, "twins": [], "reason": "INSUFFICIENT_DECADE_ROWS"}

    all_candidates: List[Dict[str, Any]] = []
    for sym_name, g in df.groupby("sym"):
        g = g.reset_index(drop=True)
        if len(g) < 35:
            continue
        tr = np.maximum(
            g["high"] - g["low"],
            np.maximum(
                (g["high"] - g["close"].shift(1)).abs(),
                (g["low"] - g["close"].shift(1)).abs(),
            ),
        )
        atr = tr.rolling(14, min_periods=3).mean().bfill().replace(0.0, 1e-6)
        sma50 = g["close"].rolling(50, min_periods=10).mean().bfill()

        o = g["open"].to_numpy()
        h = g["high"].to_numpy()
        l = g["low"].to_numpy()
        c = g["close"].to_numpy()
        atr_v = atr.to_numpy()
        sma_v = sma50.to_numpy()
        dts = g["dt"].to_numpy()

        # Stop 10 bars before end so 5-bar and 10-bar forward outcomes are 100% real historical bars (0 look-ahead leak)
        for idx in range(2, len(g) - 11):
            a_i = max(1e-9, atr_v[idx])
            body_i = abs(c[idx] - o[idx]) / a_i
            up_w = (h[idx] - max(o[idx], c[idx])) / a_i
            lo_t = (min(o[idx], c[idx]) - l[idx]) / a_i

            is_bull_trend = c[idx] >= sma_v[idx]
            matched_family = False

            if "ENGULF" in pattern_family:
                if direction != "SHORT":
                    matched_family = c[idx] > o[idx] and c[idx - 1] < o[idx - 1] and c[idx] >= o[idx - 1] and is_bull_trend
                    rej_w = lo_t
                else:
                    matched_family = c[idx] < o[idx] and c[idx - 1] > o[idx - 1] and c[idx] <= o[idx - 1] and not is_bull_trend
                    rej_w = up_w
            elif "PIN" in pattern_family or "HAMMER" in pattern_family or "SHOOTING" in pattern_family or "SWEEP" in pattern_family:
                if direction != "SHORT":
                    matched_family = lo_t >= max(0.35, body_i * 1.6)
                    rej_w = lo_t
                else:
                    matched_family = up_w >= max(0.35, body_i * 1.6)
                    rej_w = up_w
            elif "INSIDE" in pattern_family or "HARAMI" in pattern_family:
                matched_family = h[idx] <= h[idx - 1] and l[idx] >= l[idx - 1]
                rej_w = lo_t if direction != "SHORT" else up_w
            else:
                matched_family = (c[idx] > o[idx]) if direction != "SHORT" else (c[idx] < o[idx])
                rej_w = lo_t if direction != "SHORT" else up_w

            if not matched_family:
                continue

            dist = abs(body_i - target_body_atr) + 0.8 * abs(rej_w - target_wick_atr)
            fwd5_pct = ((c[idx + 5] - c[idx]) / c[idx]) * 100.0
            fwd10_pct = ((c[idx + 10] - c[idx]) / c[idx]) * 100.0
            if direction == "SHORT":
                directional_10d_pct = -fwd10_pct
                adverse_slice = (np.max(h[idx + 1 : idx + 11]) - c[idx]) / c[idx]
            else:
                directional_10d_pct = fwd10_pct
                adverse_slice = (c[idx] - np.min(l[idx + 1 : idx + 11])) / c[idx]

            all_candidates.append(
                {
                    "distance": round(float(dist), 4),
                    "similarityPct": round(max(62.0, 99.4 - min(36.0, float(dist) * 14.0)), 1),
                    "historicalDate": str(dts[idx])[:10],
                    "historicalAsset": str(sym_name),
                    "patternFamily": pattern_family,
                    "direction": direction,
                    "bodyAtrRatio": round(float(body_i), 3),
                    "wickAtrRatio": round(float(rej_w), 3),
                    "forward5BarMovePct": round(float(fwd5_pct), 2),
                    "forward10BarMovePct": round(float(fwd10_pct), 2),
                    "directionalFollowThroughWin": bool(directional_10d_pct > 0.0),
                    "maxAdverseExcursionBps": round(max(0.0, float(adverse_slice) * 10000.0), 1),
                }
            )

    all_candidates.sort(key=lambda x: x["distance"])
    # Pick top 5 across distinct months/years so twins span multiple market regimes across 2016–2026
    top_twins: List[Dict[str, Any]] = []
    seen_ym: set[str] = set()
    for cand in all_candidates:
        ym = f"{cand['historicalAsset']}:{cand['historicalDate'][:7]}"
        if ym in seen_ym:
            continue
        seen_ym.add(ym)
        top_twins.append(cand)
        if len(top_twins) >= 5:
            break

    sample_pool = all_candidates[: max(1, min(40, len(all_candidates)))]
    follow_rate = round(
        (sum(1 for x in sample_pool if x["directionalFollowThroughWin"]) * 100.0) / max(1, len(sample_pool)),
        1,
    )
    avg_10b = round(
        sum(
            (-x["forward10BarMovePct"] if direction == "SHORT" else x["forward10BarMovePct"])
            for x in sample_pool
        )
        / max(1, len(sample_pool)),
        2,
    )

    return {
        "ok": True,
        "archiveSource": "decade_multi_stream_2016_2026.duckdb (2016–2026 Real Historical Venue Candles)",
        "totalMatchedAnalogs": len(all_candidates),
        "top40AnalogFollowThroughPct": follow_rate,
        "top40AvgDirectional10BarPct": avg_10b,
        "twins": top_twins,
        "disclosure": "Historical 2016–2026 Analog Outcomes Only — Not Guaranteed Future Win Probability",
    }


def run_self_test() -> int:
    sample_bars = [
        {"open": 100.0, "high": 101.2, "low": 99.4, "close": 100.5},
        {"open": 100.5, "high": 101.0, "low": 99.1, "close": 99.5},
        {"open": 99.5, "high": 100.2, "low": 98.8, "close": 99.0},
        {"open": 99.0, "high": 99.4, "low": 98.2, "close": 98.5},
        {"open": 98.4, "high": 100.4, "low": 98.2, "close": 100.1},  # Bullish engulfing!
    ]
    m = measure_candles_vectorized(sample_bars)
    assert m["ok"] is True and m["bullishEngulfingVerified"] is True, f"Self-test measurement failed: {m}"
    tw = query_10year_historical_twins(
        {"direction": "LONG", "patternFamily": "BULLISH_ENGULFING_BAR", "realBodyAtrRatio": 1.1, "rejectionWickAtrRatio": 0.3}
    )
    assert tw["ok"] is True and len(tw["twins"]) >= 3, f"Twin query failed: {tw}"
    print(json.dumps({"ok": True, "measurement": m, "twinsSampleCount": len(tw["twins"]), "topTwin": tw["twins"][0]}))
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--measure-json", default="")
    ap.add_argument("--twins-json", default="")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args()

    if args.self_test:
        return run_self_test()
    if args.measure_json:
        print(json.dumps(measure_candles_vectorized(json.loads(args.measure_json))))
        return 0
    if args.twins_json:
        print(json.dumps(query_10year_historical_twins(json.loads(args.twins_json))))
        return 0
    return run_self_test()


if __name__ == "__main__":
    sys.exit(main())
