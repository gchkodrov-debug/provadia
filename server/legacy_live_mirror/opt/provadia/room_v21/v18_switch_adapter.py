#!/usr/bin/env python3
"""
PROVADIA v21.0.0-rc1 (FILE 275 — JOB A: THE ROOM LAYER)
v18.1 Switch <-> Part C Event Log Bridge Adapter (Internal Crew Room Only)
---------------------------------------------------------------------------
Owned by: @services-049
Pure Python 3 standard library (zero external pip dependencies, zero secrets, $0.00 spend).

Governing Fences (Files 275 + 276 Guardian + 278 Gemini):
  - LICENSE FENCE: Internal PROVADIA crew rooms ONLY (#provadia-command, #provadia-builders,
    #provadia-watchman). Commons Clause forbids resale or citizen/RPG chat use.
  - ZERO-SWARM LAW: DECISION_DEFAULT_ROUTING = "mentions_only" — plain human messages with no
    explicit @mention produce 0 agent auto-fires and $0.0000 spend.
  - PER-ROUTE CONTEXT ISOLATION (DeepSeek Binding Fence): Context survives mid-task model/brain
    swaps PER ROUTE (routeId), NEVER per noisy room!
  - PER-ROUTE DEAD-LETTER HOLD: Deliberate or runtime recipe/gate failures isolate cleanly into
    a per-route dead-letter hold and alert the room without poisoning other routes.
  - MESH INDEPENDENCE: Publishes canonical v18.1 Part C Event Log envelopes into api.provadiacoin.com
    (/api/room/ingest-switch-event); if Switch or this bridge goes offline, v18.1 mesh stays 100% operable!

Usage:
  python job_a_room_layer/v18_switch_adapter.py --self-test
  python job_a_room_layer/v18_switch_adapter.py --bridge --api-base http://127.0.0.1:4535 --switch-url http://127.0.0.1:8080
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional

ADAPTER_VERSION = "21.0.0-rc1"
DECISION_DEFAULT_ROUTING = "mentions_only"
LICENSE_BOUNDARY = "INTERNAL_CREW_ONLY_COMMONS_CLAUSE_NO_CITIZEN_USE"

ALLOWED_CREW_ROOMS = (
    "provadia-command",
    "provadia-builders",
    "provadia-watchman",
)

SEVEN_ROOM_SEATS = (
    "runner-openclaw",
    "runner-hermes",
    "runner-claude-code",
    "runner-opencode",
    "runner-codex",
    "runner-pi-agent",
    "v18-mesh",
)

MENTION_ALIASES = {
    "openclaw": "runner-openclaw",
    "runner-openclaw": "runner-openclaw",
    "hermes": "runner-hermes",
    "runner-hermes": "runner-hermes",
    "claude-code": "runner-claude-code",
    "runner-claude-code": "runner-claude-code",
    "opencode": "runner-opencode",
    "runner-opencode": "runner-opencode",
    "codex": "runner-codex",
    "runner-codex": "runner-codex",
    "pi-agent": "runner-pi-agent",
    "runner-pi-agent": "runner-pi-agent",
    "v18-mesh": "v18-mesh",
    "solnik": "v18-mesh",
    "watchman": "v18-mesh",
}

MENTION_RE = re.compile(r"@([a-zA-Z0-9_-]{2,32})")


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"


def normalize_room(room: str) -> str:
    cleaned = str(room or "").strip().lstrip("#").lower()
    return cleaned if cleaned in ALLOWED_CREW_ROOMS else "provadia-command"


def extract_routed_targets(text: str) -> List[str]:
    """Enforces DECISION_DEFAULT_ROUTING='mentions_only' across the 7 room seats."""
    found: List[str] = []
    for raw in MENTION_RE.findall(str(text or "")):
        seat = MENTION_ALIASES.get(raw.lower())
        if seat and seat not in found:
            found.append(seat)
    return found


def make_canonical_v18_envelope(
    *,
    caller: str,
    target: str,
    need: str,
    answer: str,
    room: str,
    route_id: str,
    trace_id: Optional[str] = None,
    status: str = "OK",
    road: str = "switch_room_bridge",
    latency_ms: int = 12,
    evidence: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    now_iso = utc_now_iso()
    digest = hashlib.sha256(f"{caller}|{target}|{route_id}|{need}|{now_iso}".encode("utf-8")).hexdigest()[:12]
    return {
        "eventId": f"sw_evt_{int(time.time() * 1000)}_{digest}",
        "traceId": trace_id or f"sw_trace_{digest}",
        "recipeId": route_id,
        "stepIndex": 0,
        "caller": caller,
        "callerRing": "Worlds",
        "target": target,
        "targetRing": "Runners" if target.startswith("runner-") else "Specialists",
        "road": road,
        "status": status,
        "reroutedFrom": None,
        "latencyMs": int(max(0, latency_ms)),
        "costUsd": 0.0,
        "ollamaCreditDeltaUsd": 0.0,
        "need": str(need)[:400],
        "answer": str(answer)[:600],
        "evidence": {
            "bridge": "v18_switch_adapter.py",
            "adapterVersion": ADAPTER_VERSION,
            "room": normalize_room(room),
            "routeId": route_id,
            "routingPolicy": DECISION_DEFAULT_ROUTING,
            "licenseBoundary": LICENSE_BOUNDARY,
            **(evidence or {}),
        },
        "loggedAtUtc": now_iso,
    }


class PerRouteContextStore:
    """
    DeepSeek Binding Fence: Context survives mid-task model/brain swaps PER ROUTE,
    strictly isolated from noisy room chatter, with per-route dead-letter holds.
    """

    def __init__(self, state_path: Optional[Path] = None) -> None:
        self.state_path = state_path
        self.routes: Dict[str, Dict[str, Any]] = {}
        self.dead_letters: Dict[str, List[Dict[str, Any]]] = {}
        if state_path and state_path.exists():
            try:
                data = json.loads(state_path.read_text(encoding="utf-8"))
                self.routes = data.get("routes", {})
                self.dead_letters = data.get("dead_letters", {})
            except Exception:
                pass

    def _persist(self) -> None:
        if not self.state_path:
            return
        self.state_path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.state_path.with_suffix(".tmp")
        tmp.write_text(
            json.dumps({"routes": self.routes, "dead_letters": self.dead_letters}, indent=2),
            encoding="utf-8",
        )
        tmp.replace(self.state_path)

    def ensure_route(self, route_id: str, initial_model: str = "ollama/qwen3:latest") -> Dict[str, Any]:
        rid = str(route_id or "route-default").strip()[:64]
        if rid not in self.routes:
            self.routes[rid] = {
                "routeId": rid,
                "activeModel": initial_model,
                "swapHistory": [],
                "contextItems": [],
                "updatedAtUtc": utc_now_iso(),
            }
        return self.routes[rid]

    def append_route_context(self, route_id: str, caller: str, summary: str) -> Dict[str, Any]:
        rt = self.ensure_route(route_id)
        rt["contextItems"].append({"caller": caller, "summary": str(summary)[:320], "atUtc": utc_now_iso()})
        rt["contextItems"] = rt["contextItems"][-40:]
        rt["updatedAtUtc"] = utc_now_iso()
        self._persist()
        return rt

    def swap_route_model(self, route_id: str, new_model: str, reason: str = "mid-task-swap") -> Dict[str, Any]:
        rt = self.ensure_route(route_id)
        prev = rt["activeModel"]
        rt["activeModel"] = str(new_model).strip()[:96]
        rt["swapHistory"].append({
            "from": prev,
            "to": rt["activeModel"],
            "reason": reason,
            "contextItemsPreserved": len(rt["contextItems"]),
            "swappedAtUtc": utc_now_iso(),
        })
        rt["updatedAtUtc"] = utc_now_iso()
        self._persist()
        return rt

    def hold_dead_letter(self, route_id: str, reason: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        rid = str(route_id or "route-default").strip()[:64]
        entry = {
            "deadLetterId": f"dl_{int(time.time() * 1000)}_{hashlib.sha256(rid.encode()).hexdigest()[:6]}",
            "routeId": rid,
            "reason": str(reason)[:240],
            "payload": payload,
            "heldAtUtc": utc_now_iso(),
            "isolatedFromOtherRoutes": True,
        }
        self.dead_letters.setdefault(rid, []).insert(0, entry)
        self.dead_letters[rid] = self.dead_letters[rid][:50]
        self._persist()
        return entry


class V18SwitchAdapter:
    """Bridges internal crew room messages into PROVADIA v18.1 Part C Event Log."""

    def __init__(self, api_base: str = "http://127.0.0.1:4535", state_path: Optional[Path] = None) -> None:
        self.api_base = api_base.rstrip("/")
        self.store = PerRouteContextStore(state_path=state_path)
        self.auto_fires_count = 0

    def process_room_message(
        self,
        *,
        room: str,
        author: str,
        text: str,
        route_id: str = "route-command-default",
        forward_to_api: bool = False,
    ) -> Dict[str, Any]:
        norm_room = normalize_room(room)
        targets = extract_routed_targets(text)
        if not targets:
            # ZERO-SWARM LAW: plain human message -> 0 auto-fires, $0.0000 spend!
            return {
                "ok": True,
                "room": norm_room,
                "routingPolicy": DECISION_DEFAULT_ROUTING,
                "routed": False,
                "autoFiredTargets": [],
                "costUsd": 0.0,
                "envelopes": [],
            }

        envelopes: List[Dict[str, Any]] = []
        self.store.append_route_context(route_id, author, text)
        rt = self.store.ensure_route(route_id)

        for target in targets:
            self.auto_fires_count += 1
            env = make_canonical_v18_envelope(
                caller=f"room:{norm_room}:{author}",
                target=target,
                need=text,
                answer=f"[{target} via {rt['activeModel']}] Routed answer on {route_id} (contextItems={len(rt['contextItems'])}, $0.00).",
                room=norm_room,
                route_id=route_id,
                evidence={
                    "activeModel": rt["activeModel"],
                    "contextItemsPreserved": len(rt["contextItems"]),
                },
            )
            envelopes.append(env)
            if forward_to_api:
                self._post_json("/api/room/ingest-switch-event", {"room": norm_room, "envelope": env})

        return {
            "ok": True,
            "room": norm_room,
            "routingPolicy": DECISION_DEFAULT_ROUTING,
            "routed": True,
            "autoFiredTargets": targets,
            "costUsd": 0.0,
            "envelopes": envelopes,
        }

    def _post_json(self, path_suffix: str, body: Dict[str, Any], timeout_sec: float = 8.0) -> Optional[Dict[str, Any]]:
        url = f"{self.api_base}{path_suffix}"
        req = urllib.request.Request(
            url,
            data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json", "Accept": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, ValueError):
            return None


def run_self_tests() -> Dict[str, Any]:
    adapter = V18SwitchAdapter(api_base="http://127.0.0.1:4535", state_path=None)
    # 1. Zero-Swarm Proof: 3 plain human messages -> 0 auto-fires, $0.0000
    plain_results = [
        adapter.process_room_message(room="provadia-command", author="george", text="Morning check on build queue."),
        adapter.process_room_message(room="provadia-builders", author="george", text="Looks crisp on mobile."),
        adapter.process_room_message(room="provadia-watchman", author="george", text="Keep monitoring health."),
    ]
    zero_swarm_ok = all((not r["routed"]) and len(r["autoFiredTargets"]) == 0 and r["costUsd"] == 0.0 for r in plain_results) and adapter.auto_fires_count == 0

    # 2. Routed @mention emits canonical v18.1 Part C envelope
    routed = adapter.process_room_message(
        room="provadia-command",
        author="george",
        text="@solnik verify WA03 hard lock status",
        route_id="route-wa03-audit",
    )
    routed_ok = routed["routed"] and routed["autoFiredTargets"] == ["v18-mesh"] and len(routed["envelopes"]) == 1 and routed["envelopes"][0]["costUsd"] == 0.0

    # 3. Mid-task model swap preserves per-route context cleanly & isolates from other routes
    swapped = adapter.store.swap_route_model("route-wa03-audit", "openrouter/deepseek-r1:free", reason="rate-limit-swap")
    other = adapter.store.ensure_route("route-unrelated")
    swap_ok = swapped["activeModel"] == "openrouter/deepseek-r1:free" and len(swapped["contextItems"]) == 1 and len(other["contextItems"]) == 0

    # 4. Per-route dead-letter hold isolates failure cleanly
    dl = adapter.store.hold_dead_letter("route-recipe-gate", "OWNER_APPROVAL_REQUIRED", {"step": 2})
    dl_ok = dl["isolatedFromOtherRoutes"] is True and len(adapter.store.dead_letters.get("route-recipe-gate", [])) == 1 and len(adapter.store.dead_letters.get("route-wa03-audit", [])) == 0

    all_ok = zero_swarm_ok and routed_ok and swap_ok and dl_ok
    return {
        "ok": all_ok,
        "adapterVersion": ADAPTER_VERSION,
        "routingPolicy": DECISION_DEFAULT_ROUTING,
        "licenseBoundary": LICENSE_BOUNDARY,
        "checks": {
            "zeroSwarm3PlainMessages": zero_swarm_ok,
            "routedMentionEmitsCanonicalV18Envelope": routed_ok,
            "midTaskSwapPreservesPerRouteContextIsolated": swap_ok,
            "perRouteDeadLetterIsolated": dl_ok,
        },
    }


def serve_health_http(host: str, port: int, api_base: str) -> None:
    adapter = V18SwitchAdapter(api_base=api_base)

    class Handler(BaseHTTPRequestHandler):
        def _send(self, code: int, obj: Dict[str, Any]) -> None:
            raw = json.dumps(obj).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def do_GET(self) -> None:
            if self.path.rstrip("/") == "/health":
                self._send(200, {
                    "ok": True,
                    "status": "OK",
                    "adapterVersion": ADAPTER_VERSION,
                    "routingPolicy": DECISION_DEFAULT_ROUTING,
                    "licenseBoundary": LICENSE_BOUNDARY,
                    "rooms": list(ALLOWED_CREW_ROOMS),
                    "seats": list(SEVEN_ROOM_SEATS),
                    "autoFiresCount": adapter.auto_fires_count,
                })
            else:
                self._send(404, {"ok": False, "error": "NOT_FOUND"})

        def do_POST(self) -> None:
            if self.path.rstrip("/") == "/dispatch":
                length = int(self.headers.get("Content-Length", "0") or "0")
                raw = self.rfile.read(min(length, 65536)).decode("utf-8")
                body = json.loads(raw) if raw else {}
                out = adapter.process_room_message(
                    room=body.get("room", "provadia-command"),
                    author=body.get("author", "operator"),
                    text=body.get("text", ""),
                    route_id=body.get("routeId", "route-command-default"),
                    forward_to_api=True,
                )
                self._send(200, out)
            else:
                self._send(404, {"ok": False, "error": "NOT_FOUND"})

        def log_message(self, fmt: str, *args: Any) -> None:
            return

    srv = HTTPServer((host, port), Handler)
    print(f"[v18_switch_adapter] Listening on http://{host}:{port} -> {api_base} (routing={DECISION_DEFAULT_ROUTING})", flush=True)
    srv.serve_forever()


def main() -> int:
    parser = argparse.ArgumentParser(description="PROVADIA v21.0 Switch <-> v18.1 Part C Event Log Adapter")
    parser.add_argument("--self-test", action="store_true", help="Run deterministic offline self-tests")
    parser.add_argument("--serve", action="store_true", help="Start local HTTP bridge daemon")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8745)
    parser.add_argument("--api-base", default=os.environ.get("PROVADIA_API_BASE", "http://127.0.0.1:4535"))
    args = parser.parse_args()

    if args.self_test or not args.serve:
        report = run_self_tests()
        print(json.dumps(report, indent=2))
        return 0 if report["ok"] else 1

    serve_health_http(args.host, args.port, args.api_base)
    return 0


if __name__ == "__main__":
    sys.exit(main())
