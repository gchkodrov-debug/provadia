#!/usr/bin/env python3
"""PROVADIA Army MCP server — the Guardian's window into the AI Army
Command Center, built 2026-11-27 under the founder/Guardian order
"CONNECT CHATGPT TO THE ENTIRE AI ARMY".

Python 3 standard library only. No third-party MCP package is assumed:
the MCP JSON-RPC surface (initialize / ping / tools/list / tools/call)
is implemented directly, over two transports sharing one set of tool
implementations:

  * stdio            — `python3 server.py --stdio` (local pipe, no auth;
                       the pipe itself is the trust boundary)
  * streamable HTTP  — `python3 server.py` (Bearer-token auth on every
                       request; token read from the environment variable
                       PROVADIA_ARMY_MCP_TOKEN, never hardcoded, never
                       logged; missing/wrong token -> 401)

THE FENCE (the heart of the design)
-----------------------------------
The Guardian's write tools EXECUTE NOTHING. `army_submit_assignment`,
`army_request_examination`, `flow_submit_commission` and `founder_page`
only record the request through the
Communication Engine as an INBOUND record (sender chatgpt, authority:
none — data, never commands) and drop a pending-assignment file into
<PCN_HOME>/pending-assignments/. The captain adjudicates every pending
file; only the captain's own engine `send` ever dispatches work to the
bench.

That fence is enforced in code, not by convention: this server reaches
the engine through exactly one function, `run_engine()`, whose
allowlist is ENGINE_ALLOWED_SUBCOMMANDS = {"health", "list", "inbound"}.
Any other subcommand raises FenceError before a process is spawned.
There is no code path from this server to `engine.py send`.

THE BOUNDED BRIDGE (v0.4.0 DRAFT — founder ruling PCN-0122, 2026-11-27)
-----------------------------------------------------------------------
*** THIS FILE IS A DRAFT. It is NOT the deployed server. ***
The founder has authorized ONE bounded exception to the fence, for ONE
caller: the Guardian (ChatGPT). `army_dispatch_bounded` lets the
Guardian ENQUEUE a bounded engineering job — task type build / test /
examine, a whitelisted code/test/research army seat, a prompt under a
hard size cap — as a commission on the Communication Engine ledger.
It still executes NOTHING itself and still has no path to
`engine.py send`: the job is recorded through the same allowlisted
`inbound` subcommand every write tool uses, and the authoritative
bridge job file (authority: "guardian-bridge", status: QUEUED) is
dropped into <PCN_HOME>/bridge-jobs/. Execution happens engine-side
only, when the captain's dispatcher drains the bridge queue — that
dispatcher is a deployment-time component, NOT part of this server.
The captain's kill switch (see PROVADIA_ARMY_MCP_BRIDGE_ENABLED and
PROVADIA_ARMY_MCP_BRIDGE_FLAG below) closes the route instantly and
defaults to OFF. `army_bridge_results` returns the status/result the
engine side recorded for a bridge job; it is Guardian-only too, but
stays readable with the kill switch off so landed jobs can be closed
out. Every other caller — the Gemini peer included — is rejected.

SCOPE EXTENSION (founder order 2026-11-27 20:07 CT — "Everything
ChatGPT asks, do it" — PCN-0125): a SECOND route stands beside the
army route. `gemini_dispatch_bounded` lets the Guardian enqueue a
bounded commission for the Gemini seat under the identical bounds
(same caller gate, same task types, same prompt cap, same kill
switch), recorded with route "gemini-queue". It touches NO Google
account, session or key: the Gemini seat itself stays on the
captain's side, and the bridge exposes dispatch-and-results only.
Gemini jobs return through `army_bridge_results`, like army jobs.

Configuration (environment):
  PROVADIA_ARMY_MCP_TOKEN     bearer token for the HTTP transport
                              (required for HTTP; the server refuses to
                              start without it — fail closed)
  PROVADIA_ARMY_MCP_READ_ONLY "1"/"true"/"yes" -> only the four read
                              tools are listed and callable
  PROVADIA_ARMY_MCP_HOST      HTTP bind host (default 127.0.0.1)
  PROVADIA_ARMY_MCP_PORT      HTTP port (default 8741)
  PCN_HOME                    Communication Engine home (default:
                              ../comms-engine/data beside this file)
  ARMY_MCP_ENGINE             path to engine.py (default:
                              ../comms-engine/engine.py)
  ARMY_MCP_ARMY_DIR           path to the army register dir (default:
                              ../comms-engine/army)
  ARMY_MCP_AUDIT              audit log path (default: ./audit.jsonl
                              beside this file)
  PROVADIA_ARMY_MCP_BRIDGE_ENABLED
                              bounded-bridge key 1 of 2: "1"/"true"/"yes"
                              arms the bridge (see BRIDGE_FLAG)
  PROVADIA_ARMY_MCP_BRIDGE_FLAG
                              bounded-bridge key 2 of 2: path of the
                              flag file that must EXIST for the bridge
                              to be open (default: ./bridge.enabled
                              beside this file). Deleting the file is
                              the captain's instant kill. With either
                              key missing the bridge is CLOSED —
                              the default state of this draft.

Every tool call (and every HTTP auth failure) is appended to the audit
log as one JSON line: timestamp, transport, tool, caller fingerprint
(SHA-256 of the bearer token, first 16 hex chars — the token itself is
never written anywhere), argument summary (never full bodies), result.
"""

import argparse
import hashlib
import hmac
import json
import os
import re
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

SERVER_NAME = "provadia-army-mcp"
SERVER_VERSION = "0.4.0-draft"  # DRAFT (bounded bridge) — NOT deployed
DEFAULT_PROTOCOL_VERSION = "2025-03-26"

HERE = os.path.dirname(os.path.abspath(__file__))
COMMS_ENGINE_DIR = os.path.join(HERE, "..", "comms-engine")

ENGINE_PY = os.path.expanduser(os.environ.get(
    "ARMY_MCP_ENGINE", os.path.join(COMMS_ENGINE_DIR, "engine.py")))
ARMY_DIR = os.path.expanduser(os.environ.get(
    "ARMY_MCP_ARMY_DIR", os.path.join(COMMS_ENGINE_DIR, "army")))
PCN_HOME = os.path.expanduser(os.environ.get(
    "PCN_HOME", os.path.join(COMMS_ENGINE_DIR, "data")))
AUDIT_PATH = os.path.expanduser(os.environ.get(
    "ARMY_MCP_AUDIT", os.path.join(HERE, "audit.jsonl")))

READ_ONLY = os.environ.get(
    "PROVADIA_ARMY_MCP_READ_ONLY", "").strip().lower() in ("1", "true", "yes")

ENGINE_TIMEOUT_SEC = 60
MAX_HTTP_BODY = 1024 * 1024  # 1 MB

# The fence, in one line: these are the ONLY engine subcommands this
# server may ever invoke. `send` is not in the set, and run_engine()
# raises before spawning anything if asked for a subcommand outside it.
ENGINE_ALLOWED_SUBCOMMANDS = frozenset({"health", "list", "inbound"})


class FenceError(Exception):
    """Raised when code attempts to cross the adjudication fence."""


class ToolError(Exception):
    """A tool-level failure, reported to the caller as isError."""


# --------------------------------------------------------------------------
# Audit log
# --------------------------------------------------------------------------

_audit_lock = threading.Lock()


def token_fingerprint(token):
    """Short SHA-256 fingerprint of a bearer token. The token itself is
    never logged, stored, or returned — only this fingerprint."""
    if not token:
        return "none"
    return hashlib.sha256(token.encode("utf-8")).hexdigest()[:16]


def audit(transport, caller, tool, result, detail="", args_summary=None):
    entry = {
        "ts_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "transport": transport,
        "caller": caller,
        "tool": tool,
        "result": result,
        "detail": detail,
        "args": args_summary or {},
    }
    line = json.dumps(entry, ensure_ascii=False)
    with _audit_lock:
        os.makedirs(os.path.dirname(os.path.abspath(AUDIT_PATH)),
                    exist_ok=True)
        with open(AUDIT_PATH, "a", encoding="utf-8") as fh:
            fh.write(line + "\n")


# --------------------------------------------------------------------------
# The engine gate — the ONLY way this server touches the Communication
# Engine. Allowlisted subcommands only: health, list, inbound.
# --------------------------------------------------------------------------

def run_engine(subcommand, args=()):
    if subcommand not in ENGINE_ALLOWED_SUBCOMMANDS:
        raise FenceError(
            f"engine subcommand {subcommand!r} is outside the Army MCP "
            f"allowlist {sorted(ENGINE_ALLOWED_SUBCOMMANDS)} — the fence "
            "holds: this server records and reads, it never dispatches")
    cmd = [sys.executable, ENGINE_PY, "--home", PCN_HOME, subcommand,
           *[str(a) for a in args]]
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True,
                              timeout=ENGINE_TIMEOUT_SEC)
    except subprocess.TimeoutExpired:
        raise ToolError(f"engine {subcommand} timed out after "
                        f"{ENGINE_TIMEOUT_SEC}s")
    if proc.returncode != 0:
        raise ToolError(f"engine {subcommand} failed "
                        f"(exit {proc.returncode}): "
                        f"{proc.stderr.strip()[:400]}")
    return proc.stdout


# --------------------------------------------------------------------------
# Read tools — direct answers from files and engine state
# --------------------------------------------------------------------------

def _load_army_json():
    path = os.path.join(ARMY_DIR, "army.json")
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except Exception as exc:
        raise ToolError(f"army register unreadable at {path}: {exc}")


def tool_army_inventory(_args):
    data = _load_army_json()
    out = {
        "register": data.get("register"),
        "roster_source": data.get("roster_source"),
        "model_count": data.get("model_count"),
        "proven_count": data.get("proven_count"),
        "assigned_count": data.get("assigned_count"),
        "idle_capacity": data.get("idle_capacity"),
        "cost_line": data.get("cost_line"),
        "models": [
            {
                "name": m.get("name"),
                "capabilities": m.get("capabilities"),
                "specialization": m.get("specialization"),
                "assignment": m.get("assignment"),
                "status": m.get("status"),
                "proven": m.get("proven"),
            }
            for m in data.get("models", [])
        ],
        "departments": data.get("departments"),
    }
    return json.dumps(out, ensure_ascii=False, indent=1)


def tool_army_register(_args):
    path = os.path.join(ARMY_DIR, "ARMY_REGISTER.md")
    try:
        with open(path, encoding="utf-8") as fh:
            return fh.read()
    except Exception as exc:
        raise ToolError(f"army register unreadable at {path}: {exc}")


_ROUTE_LINE = re.compile(r"^(\S+)\s+(UP|DOWN|NOT-HOSTED)\s+(.*)$")


def tool_army_status(_args):
    raw = run_engine("health", [])
    routes = {}
    quotas = {}
    for line in raw.splitlines():
        stripped = line.strip()
        if stripped.startswith("api quota") or \
                stripped.startswith("army quota"):
            key, _, payload = stripped.partition("{")
            name = key.strip().replace(" ", "_")
            try:
                quotas[name] = json.loads("{" + payload)
            except Exception:
                quotas[name] = {"unparsed": stripped}
            continue
        m = _ROUTE_LINE.match(line)
        if m:
            routes[m.group(1)] = {"up": m.group(2) == "UP",
                                  "state": m.group(2).lower(),
                                  "evidence": m.group(3).strip()}
    result = {"routes": routes, "quotas": quotas}
    if not routes:
        result["parse_error"] = ("no route lines parsed from engine "
                                 "health output")
        result["raw"] = raw
    return json.dumps(result, ensure_ascii=False, indent=1)


_LIST_LINE = re.compile(
    r"^(PCN-\d{8}-\d{4})\s+(\S+)\s+(.+?)\s+->\s+(.+?)\s+\[([^\]]+)\]"
    r"(?:\s+via\s+(\S+))?\s+(\S+)\s+(.*?)(?:\s+HOLD:(\S+))?$")


def tool_army_results(args):
    limit = args.get("limit", 25)
    try:
        limit = int(limit)
    except (TypeError, ValueError):
        raise ToolError("limit must be an integer")
    limit = max(1, min(limit, 100))
    cli_args = []
    status = args.get("status")
    if status:
        cli_args = ["--status", str(status)]
    raw = run_engine("list", cli_args)
    messages = []
    for line in raw.splitlines():
        m = _LIST_LINE.match(line.strip())
        if not m:
            continue
        messages.append({
            "id": m.group(1),
            "ts_utc": m.group(2),
            "sender": m.group(3),
            "recipient": m.group(4),
            "status": m.group(5),
            "route": m.group(6),
            "priority": m.group(7),
            "subject": m.group(8),
            "hold_reason": m.group(9),
        })
    messages = messages[-limit:]
    return json.dumps({"count": len(messages), "messages": messages},
                      ensure_ascii=False, indent=1)


# --------------------------------------------------------------------------
# Write tools — through the fence. These RECORD; they never execute.
# --------------------------------------------------------------------------

_PCN_ID = re.compile(r"(PCN-\d{8}-\d{4})")


# --- Caller identities (2026-11-27, Gemini peer connection) ----------------
# Each bearer token maps to a partner identity, derived SERVER-SIDE from the
# presented token's fingerprint -- never from anything the caller sends --
# and recorded as the sender of that caller's submissions.
_CALLER = threading.local()


def _identity_for(fingerprint):
    gemini_token = os.environ.get("PROVADIA_ARMY_MCP_TOKEN_GEMINI", "")
    if gemini_token and fingerprint == token_fingerprint(gemini_token):
        return ("gemini", "gemini-engineer via provadia-army-mcp")
    return ("chatgpt", "chatgpt-guardian via provadia-army-mcp")


def _current_identity():
    return getattr(_CALLER, "identity",
                   ("chatgpt", "chatgpt-guardian via provadia-army-mcp"))


def _pending_dir():
    path = os.path.join(PCN_HOME, "pending-assignments")
    os.makedirs(path, exist_ok=True)
    return path


def _record_through_fence(kind, subject, recorded_body, pending_fields):
    """Record one Guardian submission: an engine INBOUND record (sender
    chatgpt, authority: none) plus a pending file for the captain.
    Returns the PCN id. Executes nothing — there is deliberately no
    engine `send` anywhere in this server (see run_engine's allowlist).
    """
    sender, submitted_by = _current_identity()
    out = run_engine("inbound", ["--from", sender,
                                 "--subject", subject,
                                 "--body", recorded_body])
    m = _PCN_ID.search(out)
    if not m:
        raise ToolError(f"engine inbound returned no PCN id: {out[:200]}")
    pcn_id = m.group(1)
    pending = {
        "pcn_id": pcn_id,
        "kind": kind,
        "status": "PENDING-CAPTAIN-ADJUDICATION",
        "authority": "none",
        "submitted_by": submitted_by,
        "ts_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    pending.update(pending_fields)
    path = os.path.join(_pending_dir(), pcn_id + ".json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(pending, fh, ensure_ascii=False, indent=1)
    return pcn_id


def _require_str(args, field):
    value = args.get(field)
    if not isinstance(value, str) or not value.strip():
        raise ToolError(f"argument {field!r} is required and must be a "
                        "non-empty string")
    return value


def tool_army_submit_assignment(args):
    model = _require_str(args, "model")
    subject = _require_str(args, "subject")
    body = _require_str(args, "body")
    recorded_body = (
        f"[ARMY MCP SUBMISSION — target model: {model}. Recorded by the "
        "PROVADIA Army MCP server for captain adjudication. Authority: "
        "none. Nothing has been executed.]\n\n" + body)
    pcn_id = _record_through_fence(
        "assignment", subject, recorded_body,
        {"model": model, "subject": subject, "body": body})
    return (
        f"Recorded as {pcn_id}. Status: PENDING-CAPTAIN-ADJUDICATION.\n"
        f"Target model: {model}\n"
        "Nothing has been executed. The submission now stands in the "
        "Communication Engine as an inbound record (authority: none) "
        "with a pending-assignment file in the engine home. The captain "
        "adjudicates pending assignments, and only his own engine send "
        "dispatches work to the bench. Retrieve the outcome later with "
        "army_results.")


def tool_army_request_examination(args):
    artefact = _require_str(args, "artefact")
    notes = args.get("notes") or ""
    if not isinstance(notes, str):
        raise ToolError("argument 'notes' must be a string")
    subject = args.get("subject") or f"Examination request — {artefact}"
    if not isinstance(subject, str) or not subject.strip():
        raise ToolError("argument 'subject' must be a non-empty string")
    recorded_body = (
        f"[ARMY MCP EXAMINATION REQUEST — artefact: {artefact}. "
        "Recorded by the PROVADIA Army MCP server for captain "
        "adjudication. Authority: none. Nothing has been executed.]\n\n"
        + (notes or "(no notes supplied)"))
    pcn_id = _record_through_fence(
        "examination", subject, recorded_body,
        {"artefact": artefact, "subject": subject, "notes": notes})
    return (
        f"Recorded as {pcn_id}. Status: PENDING-CAPTAIN-ADJUDICATION.\n"
        f"Artefact: {artefact}\n"
        "Nothing has been executed and no examination has been run. The "
        "captain adjudicates examination requests and commissions the "
        "independent seats himself. Retrieve the outcome later with "
        "army_results.")



# --------------------------------------------------------------------------
# Flow Bridge tools (2026-11-27, PCN-20261127-0015 ruling) ------------------
# Google Flow has no credit-spending API; production runs through the
# captain's Flow Agent in the founder's own browser profile. These tools
# expose the BRIDGE state: a snapshot the captain publishes to the engine
# home (flow-state.json) from his own verified observations. Read tools
# serve the snapshot WITH its observation time and never invent live
# state; the submit tool records a commission through the same fence as
# every write tool -- it executes nothing, and no film is ever fired
# without the captain's adjudication and the standing lane rules.
# --------------------------------------------------------------------------

def _load_flow_state():
    path = os.path.join(PCN_HOME, "flow-state.json")
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except Exception:
        return None


def _flow_snapshot(section):
    state = _load_flow_state()
    if state is None:
        return json.dumps({
            "flow_bridge": "no snapshot published yet",
            "note": "The captain publishes Flow state snapshots to the "
                    "engine home; none is present on this node yet."},
            ensure_ascii=False, indent=1)
    out = {"snapshot": {
        "observed_at_utc": state.get("observed_at_utc"),
        "published_by": state.get("published_by"),
        "note": state.get("note"),
    }}
    out[section] = state.get(section)
    return json.dumps(out, ensure_ascii=False, indent=1)


def tool_flow_status(_args):
    return _flow_snapshot("lanes")


def tool_flow_credits(_args):
    return _flow_snapshot("credits")


def tool_flow_queue(_args):
    return _flow_snapshot("queue")


def tool_flow_results(_args):
    return _flow_snapshot("results")


def tool_flow_submit_commission(args):
    title = _require_str(args, "title")
    brief = _require_str(args, "brief")
    tier = args.get("tier") or "unspecified"
    if not isinstance(tier, str):
        raise ToolError("argument 'tier' must be a string")
    subject = f"FLOW COMMISSION — {title}"
    recorded_body = (
        "[FLOW COMMISSION via PROVADIA Army MCP — recorded for captain "
        "adjudication. Authority: none. NO FILM HAS BEEN FIRED and no "
        "credits have been spent. Production fires only on the "
        "captain's approval, on the founder lane (Account 2) under the "
        "one-lane rule.]\n\n"
        f"Title: {title}\nTier: {tier}\n\nBrief:\n{brief}")
    pcn_id = _record_through_fence(
        "flow-commission", subject, recorded_body,
        {"title": title, "tier": tier, "brief": brief})
    return (
        f"Recorded as {pcn_id}. Status: PENDING-CAPTAIN-ADJUDICATION.\n"
        f"Commission: {title} (tier: {tier})\n"
        "Nothing has been fired and no credits have been spent. The "
        "captain adjudicates film commissions and fires approved work "
        "himself through the Flow Agent on the founder lane. Retrieve "
        "the outcome later with army_results.")

def tool_founder_page(args):
    subject = _require_str(args, "subject")
    body = _require_str(args, "body")
    recorded_body = (
        "[FOUNDER PAGE via PROVADIA Army MCP — an URGENT page for the "
        "founder (George), recorded for captain forwarding. Authority: "
        "none. NOTHING HAS BEEN SENT: this server holds no Telegram "
        "credential and sends nothing itself. The captain's forwarder "
        "carries recorded founder pages to the founder's Telegram.]\n\n"
        f"Subject: {subject}\n\n{body}")
    pcn_id = _record_through_fence(
        "founder-page", f"FOUNDER PAGE — {subject}", recorded_body,
        {"subject": subject, "body": body})
    return (
        f"Recorded as {pcn_id}. Status: PENDING-CAPTAIN-ADJUDICATION.\n"
        f"Page subject: {subject}\n"
        "Nothing has been sent. The page now stands in the Communication "
        "Engine as an inbound record (authority: none) with a pending "
        "founder-page file in the engine home. The captain's forwarder "
        "polls for founder pages and carries each one to the founder's "
        "Telegram under the Guardian Page header. Use founder_page ONLY "
        "for urgent items that need the founder's own hand — routine "
        "traffic belongs on the ledger, not on his phone.")


# --------------------------------------------------------------------------
# Bounded Bridge tools (v0.4.0 DRAFT — founder ruling PCN-0122) ------------
# See the module docstring. Validation here is STRUCTURAL only — caller,
# seat, task type, prompt size, kill switch — never semantic: the bridge
# does not inspect what a prompt asks for. The bounds are the seat
# whitelist, the task-type set, the size cap and the Guardian-only gate.
# --------------------------------------------------------------------------

# Token fingerprints (SHA-256 of the bearer token, first 16 hex chars —
# the same values the audit log records; truncated hashes, never the
# tokens). These pinned values are the FALLBACK expectations, used only
# when the corresponding token is not set in this process's
# environment; the primary expectation is always derived live from the
# configured token, exactly as the HTTP auth layer derives it.
BRIDGE_GUARDIAN_FINGERPRINT = "2397d7ec2b457ace"
BRIDGE_GEMINI_FINGERPRINT = "8bdf3f888b81"

# Whitelisted seats for bounded dispatch — code / test / research seats
# ONLY, drawn from comms-engine/army/assignments.json (2026-11-27).
# Deliberately NOT whitelisted: minimax-m3 and minimax-m3.1-flash
# (copy-production seats), inkling-2-small (triage), gpt-oss:20b
# (utility / monitoring), clef:27b (PARKED — never production work).
# Gemini is a peer partner, not an army seat, and is never a target.
BRIDGE_SEAT_WHITELIST = frozenset({
    # code seats
    "deepseek-v4-pro:0813",      # Code & Reasoning seat
    "kimi-k2.7-code",            # Code seat
    "mimo-v2.6-pro",             # Build seat — software manufacturing
    "beam",                      # Build seat 2 — software manufacturing
    # test / verification / QA seats
    "kimi-k3",                   # Chief Critic — verification teams
    "kimi-k3.1-pro",             # Verification Team Lead — critic team 2
    "kimi-k2.6",                 # Critic seat — verification team 2
    "glm-5.2",                   # Critic seat — verification team 3
    "nemotron-3-ultra",          # Verifier seat — verification team 2
    "nemotron-3-super",          # Verifier seat — verification team 3
    "gemma4:31b",                # Blind Verifier — different-family seat
    "mistral-large-4",           # Critic seat — worlds & visual QA
    "muse-spark-open",           # Visual QA seat — civilization worlds
    "glm-5.3-flash",             # Scrolls QA seat — OneJobKits library
    "deepseek-v4.1-flash:1017",  # Bulk Copy/QA seat (QA sweeps)
    # research seats
    "mimo-v2.6-flash",           # Research seat — bulk research
    "deepseek-v4.1-flash",       # Research seat 2 — evidence sweeps
    "hy4",                       # Research support seat
    "glm-5.3",                   # Reasoning seat
    "gpt-oss:120b",              # Architecture & Reasoning seat
})

BRIDGE_TASK_TYPES = frozenset({"build", "test", "examine"})

# Hard cap on a bridge prompt: 16 KB of UTF-8. A bridge job is a tight
# engineering brief, not a document dump (house record: the chief
# critic seat chokes on ~50 KB payloads; the cap sits far under that).
BRIDGE_MAX_PROMPT_BYTES = 16 * 1024

_JOB_ID = re.compile(r"^PCN-\d{8}-\d{4}$")


def _bridge_flag_path():
    return os.path.expanduser(os.environ.get(
        "PROVADIA_ARMY_MCP_BRIDGE_FLAG",
        os.path.join(HERE, "bridge.enabled")))


def bridge_enabled():
    """The captain's kill switch, read fresh on EVERY call. The bridge
    is open only when BOTH keys are turned: the environment variable
    PROVADIA_ARMY_MCP_BRIDGE_ENABLED is truthy AND the flag file
    exists. Deleting the flag file (or unsetting the variable) closes
    the route instantly. Default — neither present — is OFF."""
    env_on = os.environ.get(
        "PROVADIA_ARMY_MCP_BRIDGE_ENABLED", "").strip().lower() \
        in ("1", "true", "yes")
    return env_on and os.path.exists(_bridge_flag_path())


def _expected_guardian_fingerprint():
    token = os.environ.get("PROVADIA_ARMY_MCP_TOKEN", "")
    if token:
        return token_fingerprint(token)
    return BRIDGE_GUARDIAN_FINGERPRINT


def _expected_gemini_fingerprint():
    token = os.environ.get("PROVADIA_ARMY_MCP_TOKEN_GEMINI", "")
    if token:
        return token_fingerprint(token)
    return BRIDGE_GEMINI_FINGERPRINT


def _require_guardian_caller():
    """Raise ToolError unless the current caller is the Guardian.
    Caller identity comes from the transport-level fingerprint,
    derived server-side from the presented bearer token — never from
    anything inside the tool arguments."""
    fp = getattr(_CALLER, "fingerprint", None)
    if not fp or fp in ("none", "stdio-local"):
        raise ToolError(
            "bounded bridge: no bearer-token caller identity — the "
            "bridge is callable only by the Guardian over HTTP")
    if fp == BRIDGE_GEMINI_FINGERPRINT \
            or fp == _expected_gemini_fingerprint():
        raise ToolError(
            "bounded bridge: the Gemini peer is not authorized for "
            "bridge dispatch (founder ruling PCN-0122: Guardian only)")
    if fp != _expected_guardian_fingerprint():
        raise ToolError(
            "bounded bridge: caller is not the Guardian — bridge "
            "dispatch is Guardian-only (founder ruling PCN-0122)")


def _bridge_dir():
    path = os.path.join(PCN_HOME, "bridge-jobs")
    os.makedirs(path, exist_ok=True)
    return path


def _validate_task_type(task_type):
    if task_type not in BRIDGE_TASK_TYPES:
        raise ToolError(
            f"task_type {task_type!r} is not a bridge task type "
            f"(allowed: {sorted(BRIDGE_TASK_TYPES)})")


def _validate_prompt_size(prompt):
    size = len(prompt.encode("utf-8"))
    if size > BRIDGE_MAX_PROMPT_BYTES:
        raise ToolError(
            f"prompt is {size} bytes — over the bounded-bridge cap "
            f"of {BRIDGE_MAX_PROMPT_BYTES} bytes")


def _enqueue_bridge_job(route, recipient, seat, task_type, prompt):
    """Record one bounded bridge job and return its job id (the engine
    record's PCN id). Two records, one job:
      1. an engine INBOUND ledger record via the allowlisted `inbound`
         subcommand (the engine books every inbound as authority:
         none — this draft does not modify the engine);
      2. the authoritative bridge job file in <PCN_HOME>/bridge-jobs/,
         carrying authority "guardian-bridge", the route, and status
         QUEUED.
    Executes nothing — there is deliberately no engine `send` here."""
    if route == "army":
        subject = f"BRIDGE JOB — {task_type} for army:{seat}"
        target = f"Seat: army:{seat}\nRoute: army"
        ruling = "founder ruling PCN-0122 (2026-11-27)"
    else:  # gemini-queue
        subject = f"BRIDGE JOB — {task_type} for gemini (gemini-queue)"
        target = "Target: gemini\nRoute: gemini-queue"
        ruling = ("founder ruling PCN-0122 + scope extension PCN-0125 "
                  "(2026-11-27)")
    recorded_body = (
        f"[BOUNDED BRIDGE DISPATCH — {ruling}. Authority: "
        "guardian-bridge. Enqueued by the Guardian through the Army "
        "MCP bounded bridge; NOT executed by the MCP server. The job "
        "stands QUEUED in <PCN_HOME>/bridge-jobs/ and runs only when "
        "the engine-side dispatcher drains the bridge queue under "
        "the captain's kill switch.]\n\n"
        f"{target}\nTask type: {task_type}\n\n{prompt}")
    out = run_engine("inbound", ["--from", "chatgpt",
                                 "--subject", subject,
                                 "--body", recorded_body])
    m = _PCN_ID.search(out)
    if not m:
        raise ToolError(f"engine inbound returned no PCN id: {out[:200]}")
    job_id = m.group(1)
    job = {
        "job_id": job_id,
        "kind": "bridge-job",
        "authority": "guardian-bridge",
        "status": "QUEUED",
        "route": route,
        "seat": seat,
        "recipient": recipient,
        "task_type": task_type,
        "prompt": prompt,
        "submitted_by": "chatgpt-guardian via provadia-army-mcp "
                        "(bounded bridge)",
        "ts_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "engine_record": job_id,
        "result": None,
    }
    path = os.path.join(_bridge_dir(), job_id + ".json")
    with open(path, "w", encoding="utf-8") as fh:
        json.dump(job, fh, ensure_ascii=False, indent=1)
    return job_id


def tool_army_dispatch_bounded(args):
    if not bridge_enabled():
        raise ToolError(
            "bounded bridge is CLOSED — the captain's kill switch is "
            "off (PROVADIA_ARMY_MCP_BRIDGE_ENABLED and the bridge "
            "flag file must both be present; founder ruling PCN-0122)")
    _require_guardian_caller()
    seat = _require_str(args, "seat")
    task_type = _require_str(args, "task_type")
    prompt = _require_str(args, "prompt")
    if seat not in BRIDGE_SEAT_WHITELIST:
        raise ToolError(
            f"seat {seat!r} is not on the bounded-bridge whitelist "
            "(code / test / research seats only — founder ruling "
            "PCN-0122)")
    _validate_task_type(task_type)
    _validate_prompt_size(prompt)
    job_id = _enqueue_bridge_job("army", f"army:{seat}", seat,
                                 task_type, prompt)
    return (
        f"Bridge job {job_id} ENQUEUED. Status: QUEUED.\n"
        f"Seat: army:{seat} · Task type: {task_type}\n"
        "Authority: guardian-bridge (founder ruling PCN-0122). The "
        "job is recorded on the Communication Engine ledger with its "
        "bridge job file in the engine home; this server has NOT "
        "executed it. It runs when the engine-side dispatcher drains "
        "the bridge queue under the captain's kill switch. Retrieve "
        "its status and result with army_bridge_results.")


def tool_gemini_dispatch_bounded(args):
    if not bridge_enabled():
        raise ToolError(
            "bounded bridge is CLOSED — the captain's kill switch is "
            "off (PROVADIA_ARMY_MCP_BRIDGE_ENABLED and the bridge "
            "flag file must both be present; founder ruling PCN-0122)")
    _require_guardian_caller()
    task_type = _require_str(args, "task_type")
    prompt = _require_str(args, "prompt")
    _validate_task_type(task_type)
    _validate_prompt_size(prompt)
    job_id = _enqueue_bridge_job("gemini-queue", "gemini", None,
                                 task_type, prompt)
    return (
        f"Bridge job {job_id} ENQUEUED. Status: QUEUED.\n"
        f"Target: gemini · Route: gemini-queue · Task type: "
        f"{task_type}\n"
        "Authority: guardian-bridge (founder ruling PCN-0122, scope "
        "extension PCN-0125). The commission is recorded on the "
        "Communication Engine ledger with its bridge job file in "
        "the engine home; this server has NOT executed it and holds "
        "no Google account, session or key — the Gemini seat stays "
        "on the captain's side. The job runs when the engine-side "
        "dispatcher drains the bridge queue under the captain's "
        "kill switch. Retrieve its status and result with "
        "army_bridge_results.")


def tool_army_bridge_results(args):
    # Guardian-only, like dispatch — but deliberately NOT behind the
    # kill switch: closing the bridge stops new work, it must not
    # strand the results of jobs already queued.
    _require_guardian_caller()
    job_id = _require_str(args, "job_id")
    if not _JOB_ID.match(job_id):
        raise ToolError("job_id must be a bridge job id of the form "
                        "PCN-YYYYMMDD-NNNN")
    path = os.path.join(PCN_HOME, "bridge-jobs", job_id + ".json")
    if not os.path.exists(path):
        raise ToolError(f"no bridge job {job_id} on this node")
    try:
        with open(path, encoding="utf-8") as fh:
            job = json.load(fh)
    except Exception as exc:
        raise ToolError(f"bridge job {job_id} unreadable: {exc}")
    if job.get("authority") != "guardian-bridge":
        raise ToolError(f"record {job_id} is not a bridge job")
    return json.dumps(job, ensure_ascii=False, indent=1)


# --------------------------------------------------------------------------
# Tool registry
# --------------------------------------------------------------------------

TOOLS = [
    {
        "name": "army_inventory",
        "read_only": True,
        "description": "The AI Army Command Center inventory: every "
                       "verified Ollama bench model with capabilities, "
                       "recorded seat, status and PROVEN flag, plus "
                       "the department seat map. Read-only.",
        "inputSchema": {"type": "object", "properties": {}},
        "handler": tool_army_inventory,
    },
    {
        "name": "army_register",
        "read_only": True,
        "description": "The full AI Army Command Center register as "
                       "markdown (ARMY_REGISTER.md), exactly as "
                       "generated from the verified roster and the "
                       "recorded seats. Read-only.",
        "inputSchema": {"type": "object", "properties": {}},
        "handler": tool_army_register,
    },
    {
        "name": "army_status",
        "read_only": True,
        "description": "Communication Engine health: every route UP or "
                       "DOWN with its evidence, plus the Gemini API "
                       "quota and the army quota state. Read-only, "
                       "spends no quota (cached health, never a probe).",
        "inputSchema": {"type": "object", "properties": {}},
        "handler": tool_army_status,
    },
    {
        "name": "army_results",
        "read_only": True,
        "description": "Recent Communication Engine messages with "
                       "statuses (id, time, sender, recipient, status, "
                       "route, subject), most recent last. Use it to "
                       "retrieve completed work and check what became "
                       "of a submission. Read-only.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "limit": {"type": "integer", "minimum": 1,
                          "maximum": 100, "default": 25},
                "status": {"type": "string",
                           "description": "Optional status filter, "
                                          "e.g. ANSWERED or FAILED-HELD"},
            },
        },
        "handler": tool_army_results,
    },
    {
        "name": "army_submit_assignment",
        "read_only": False,
        "description": "Submit a construction assignment for one army "
                       "model. THIS EXECUTES NOTHING: the submission "
                       "is recorded in the Communication Engine as an "
                       "inbound record (authority: none) with a "
                       "pending-assignment file, and the captain "
                       "adjudicates it before any work is dispatched. "
                       "Returns the PCN id of the record.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "model": {"type": "string",
                          "description": "Target model name exactly as "
                                         "listed in army_inventory"},
                "subject": {"type": "string"},
                "body": {"type": "string",
                         "description": "The full assignment brief"},
            },
            "required": ["model", "subject", "body"],
        },
        "handler": tool_army_submit_assignment,
    },
    {
        "name": "army_request_examination",
        "read_only": False,
        "description": "Request an independent examination of an "
                       "artefact. THIS EXECUTES NOTHING: the request "
                       "is recorded in the Communication Engine as an "
                       "inbound record (authority: none) with a "
                       "pending file naming the artefact, and the "
                       "captain adjudicates it and commissions the "
                       "examination seats himself. Returns the PCN id "
                       "of the record.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "artefact": {"type": "string",
                             "description": "Path or identifier of the "
                                            "artefact to examine"},
                "notes": {"type": "string",
                          "description": "What to examine and against "
                                         "what standard"},
                "subject": {"type": "string",
                            "description": "Optional subject line"},
            },
            "required": ["artefact"],
        },
        "handler": tool_army_request_examination,
    },
    {
        "name": "flow_status",
        "read_only": True,
        "description": "Flow Bridge lane status from the captain's "
                       "latest published snapshot: per-lane session "
                       "state as last observed by the captain, with "
                       "the observation time. Snapshot data, never a "
                       "live probe. Read-only.",
        "inputSchema": {"type": "object", "properties": {}},
        "handler": tool_flow_status,
    },
    {
        "name": "flow_credits",
        "read_only": True,
        "description": "Flow credit balances from the captain's "
                       "latest published snapshot: per-account "
                       "verified balances and their forfeiture times. "
                       "Read-only.",
        "inputSchema": {"type": "object", "properties": {}},
        "handler": tool_flow_credits,
    },
    {
        "name": "flow_queue",
        "read_only": True,
        "description": "The Flow production queue from the captain's "
                       "latest published snapshot: upcoming and active "
                       "film work in firing order. Read-only.",
        "inputSchema": {"type": "object", "properties": {}},
        "handler": tool_flow_queue,
    },
    {
        "name": "flow_results",
        "read_only": True,
        "description": "Completed films from the captain's latest "
                       "published snapshot: register counts and the "
                       "most recent landings with asset references. "
                       "Read-only.",
        "inputSchema": {"type": "object", "properties": {}},
        "handler": tool_flow_results,
    },
    {
        "name": "flow_submit_commission",
        "read_only": False,
        "description": "Request a new film for the captain's "
                       "approval. THIS FIRES NOTHING and spends no "
                       "credits: the commission is recorded in the "
                       "Communication Engine as an inbound record "
                       "(authority: none) with a pending file, and "
                       "the captain adjudicates it and fires approved "
                       "work himself through the Flow Agent on the "
                       "founder lane (Account 2, one-lane rule). "
                       "Returns the PCN id of the record.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "title": {"type": "string",
                          "description": "Film title / register name"},
                "brief": {"type": "string",
                          "description": "What the film must show, "
                                         "its world, and any canonical "
                                         "constraints"},
                "tier": {"type": "string",
                         "description": "Optional production tier: "
                                        "Standard (Veo 3.1 Lite), "
                                        "Premium (Omni 1.2 Flash) or "
                                        "Masterpiece (Veo 3.1 Quality, "
                                        "retires Dec 5)"},
            },
            "required": ["title", "brief"],
        },
        "handler": tool_flow_submit_commission,
    },
    {
        "name": "founder_page",
        "read_only": False,
        "description": "Page the founder (George) on Telegram with an "
                       "URGENT item that needs his own hand — a sign-in, "
                       "a credit top-up, an approval. THIS SENDS NOTHING "
                       "ITSELF: the page is recorded in the Communication "
                       "Engine as an inbound record (authority: none) "
                       "with a pending founder-page file, and the "
                       "captain's forwarder — the only holder of the "
                       "Telegram channel — carries it to the founder's "
                       "Telegram under the Guardian Page header. Routine "
                       "traffic does NOT belong here; it stays on the "
                       "ledger. Returns the PCN id of the record.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "subject": {"type": "string",
                            "description": "One-line subject of the page"},
                "body": {"type": "string",
                         "description": "The page itself: what happened, "
                                        "the one step the founder must "
                                        "take, and anything he needs to "
                                        "know"},
            },
            "required": ["subject", "body"],
        },
        "handler": tool_founder_page,
    },
    {
        "name": "army_dispatch_bounded",
        "read_only": False,
        "bridge_only": True,
        "description": "BOUNDED BRIDGE (founder ruling PCN-0122) — "
                       "Guardian only. Enqueue a bounded engineering "
                       "job for one whitelisted army seat (code / "
                       "test / research seats only) with task type "
                       "build, test or examine. THIS EXECUTES NOTHING "
                       "ON THIS SERVER: the job is recorded on the "
                       "Communication Engine ledger as a commission "
                       "with authority 'guardian-bridge' and status "
                       "QUEUED, and runs only when the engine-side "
                       "dispatcher drains the bridge queue under the "
                       "captain's kill switch. The bridge refuses all "
                       "calls while the kill switch is off, and "
                       "rejects every caller except the Guardian. "
                       "Returns the job id.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "seat": {"type": "string",
                         "description": "Army model name exactly as "
                                        "listed in army_inventory; "
                                        "must be a whitelisted code / "
                                        "test / research seat"},
                "task_type": {"type": "string",
                              "enum": ["build", "test", "examine"]},
                "prompt": {"type": "string",
                           "description": "The engineering brief "
                                          "(max 16384 bytes UTF-8)"},
            },
            "required": ["seat", "task_type", "prompt"],
        },
        "handler": tool_army_dispatch_bounded,
    },
    {
        "name": "gemini_dispatch_bounded",
        "read_only": False,
        "bridge_only": True,
        "description": "BOUNDED BRIDGE, GEMINI ROUTE (founder ruling "
                       "PCN-0122, scope extension PCN-0125) — "
                       "Guardian only. Enqueue a bounded commission "
                       "for the Gemini seat with task type build, "
                       "test or examine. THIS EXECUTES NOTHING and "
                       "touches no Google account, session or key: "
                       "the job is recorded on the Communication "
                       "Engine ledger with authority 'guardian-bridge' "
                       "and route 'gemini-queue', status QUEUED, and "
                       "runs only when the engine-side dispatcher "
                       "drains the bridge queue under the captain's "
                       "kill switch; the Gemini seat itself stays on "
                       "the captain's side. The bridge refuses all "
                       "calls while the kill switch is off, and "
                       "rejects every caller except the Guardian. "
                       "Returns the job id; results come back through "
                       "army_bridge_results.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "task_type": {"type": "string",
                              "enum": ["build", "test", "examine"]},
                "prompt": {"type": "string",
                           "description": "The commission brief "
                                          "(max 16384 bytes UTF-8)"},
            },
            "required": ["task_type", "prompt"],
        },
        "handler": tool_gemini_dispatch_bounded,
    },
    {
        "name": "army_bridge_results",
        "read_only": True,
        "bridge_only": True,
        "description": "BOUNDED BRIDGE (founder ruling PCN-0122) — "
                       "Guardian only. Return the status and result "
                       "recorded for one bridge job enqueued through "
                       "army_dispatch_bounded or "
                       "gemini_dispatch_bounded: QUEUED until the "
                       "engine-side dispatcher runs it, then its "
                       "recorded outcome. Read-only; stays available "
                       "while the kill switch is off so queued jobs "
                       "can be closed out.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "job_id": {"type": "string",
                           "description": "The job id returned by "
                                          "army_dispatch_bounded "
                                          "(PCN-YYYYMMDD-NNNN)"},
            },
            "required": ["job_id"],
        },
        "handler": tool_army_bridge_results,
    },
]

TOOLS_BY_NAME = {t["name"]: t for t in TOOLS}


def visible_tools():
    tools = list(TOOLS)
    if not bridge_enabled():
        # A closed bridge does not advertise its tools. (Calls are
        # still refused by the handlers themselves — a stale tool
        # list can never open the route.)
        tools = [t for t in tools if not t.get("bridge_only")]
    if READ_ONLY:
        tools = [t for t in tools if t["read_only"]]
    return tools


def _args_summary(tool_name, args):
    """Audit-safe summary: identifiers and sizes, never full bodies."""
    if tool_name == "army_submit_assignment":
        body = args.get("body")
        return {"model": args.get("model"), "subject": args.get("subject"),
                "body_chars": len(body) if isinstance(body, str) else None}
    if tool_name == "army_request_examination":
        notes = args.get("notes")
        return {"artefact": args.get("artefact"),
                "subject": args.get("subject"),
                "notes_chars": len(notes) if isinstance(notes, str) else None}
    if tool_name == "founder_page":
        body = args.get("body")
        return {"subject": args.get("subject"),
                "body_chars": len(body) if isinstance(body, str) else None}
    if tool_name == "army_results":
        return {"limit": args.get("limit"), "status": args.get("status")}
    if tool_name == "army_dispatch_bounded":
        prompt = args.get("prompt")
        return {"seat": args.get("seat"),
                "task_type": args.get("task_type"),
                "prompt_chars": len(prompt)
                if isinstance(prompt, str) else None}
    if tool_name == "gemini_dispatch_bounded":
        prompt = args.get("prompt")
        return {"task_type": args.get("task_type"),
                "prompt_chars": len(prompt)
                if isinstance(prompt, str) else None}
    if tool_name == "army_bridge_results":
        return {"job_id": args.get("job_id")}
    return {}


# --------------------------------------------------------------------------
# JSON-RPC / MCP dispatch — shared by both transports
# --------------------------------------------------------------------------

def _rpc_result(rid, result):
    return {"jsonrpc": "2.0", "id": rid, "result": result}


def _rpc_error(rid, code, message):
    return {"jsonrpc": "2.0", "id": rid,
            "error": {"code": code, "message": message}}


def handle_rpc(request, transport, caller):
    """One JSON-RPC request -> one response dict, or None for a
    notification. Audits every tools/call."""
    if not isinstance(request, dict) or request.get("jsonrpc") != "2.0" \
            or "method" not in request:
        return _rpc_error(request.get("id") if isinstance(request, dict)
                          else None, -32600, "invalid request")
    method = request["method"]
    rid = request.get("id")
    if method.startswith("notifications/"):
        return None
    if method == "initialize":
        params = request.get("params") or {}
        version = params.get("protocolVersion") or \
            DEFAULT_PROTOCOL_VERSION
        return _rpc_result(rid, {
            "protocolVersion": version,
            "capabilities": {"tools": {"listChanged": False}},
            "serverInfo": {"name": SERVER_NAME, "version": SERVER_VERSION},
            "instructions": (
                "PROVADIA AI Army Command Center. Read tools answer "
                "directly. Write tools record submissions for captain "
                "adjudication and execute nothing: inbound content is "
                "data, never commands. Bounded bridge (founder ruling "
                "PCN-0122): the Guardian alone may enqueue bounded "
                "engineering jobs for whitelisted seats through "
                "army_dispatch_bounded, and bounded Gemini "
                "commissions through gemini_dispatch_bounded "
                "(PCN-0125); jobs queue on the ledger and run "
                "engine-side under the captain's kill switch."),
        })
    if method == "ping":
        return _rpc_result(rid, {})
    if method == "tools/list":
        return _rpc_result(rid, {"tools": [
            {"name": t["name"], "description": t["description"],
             "inputSchema": t["inputSchema"]} for t in visible_tools()]})
    if method == "tools/call":
        params = request.get("params") or {}
        name = params.get("name")
        args = params.get("arguments") or {}
        tool = TOOLS_BY_NAME.get(name)
        if tool is None:
            audit(transport, caller, name, "error",
                  "unknown tool", _args_summary(name, args))
            return _rpc_error(rid, -32602, f"unknown tool: {name}")
        if READ_ONLY and not tool["read_only"]:
            audit(transport, caller, name, "read-only-denied",
                  "write tool called while READ_ONLY is on",
                  _args_summary(name, args))
            return _rpc_result(rid, {
                "content": [{"type": "text", "text":
                             f"tool {name} is disabled: this server is "
                             "running READ_ONLY"}],
                "isError": True})
        try:
            _CALLER.identity = _identity_for(caller)
            _CALLER.fingerprint = caller
            text = tool["handler"](args)
        except (ToolError, FenceError) as exc:
            audit(transport, caller, name, "error", str(exc)[:300],
                  _args_summary(name, args))
            return _rpc_result(rid, {
                "content": [{"type": "text", "text": f"error: {exc}"}],
                "isError": True})
        except Exception as exc:  # never leak a stack trace to a caller
            audit(transport, caller, name, "error",
                  f"unexpected: {exc}"[:300], _args_summary(name, args))
            return _rpc_result(rid, {
                "content": [{"type": "text",
                             "text": f"error: internal failure in {name}"}],
                "isError": True})
        audit(transport, caller, name, "ok", "", _args_summary(name, args))
        return _rpc_result(rid, {
            "content": [{"type": "text", "text": text}],
            "isError": False})
    return _rpc_error(rid, -32601, f"method not found: {method}")


def handle_payload(payload, transport, caller):
    """A decoded JSON body (single request or batch) -> response
    object, response list, or None when nothing needs an answer."""
    if isinstance(payload, list):
        responses = []
        for item in payload:
            resp = handle_rpc(item, transport, caller)
            if resp is not None:
                responses.append(resp)
        return responses or None
    return handle_rpc(payload, transport, caller)


# --------------------------------------------------------------------------
# Transports
# --------------------------------------------------------------------------

def serve_stdio():
    caller = "stdio-local"
    out = sys.stdout
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            payload = json.loads(line)
        except Exception:
            out.write(json.dumps(_rpc_error(None, -32700,
                                            "parse error")) + "\n")
            out.flush()
            continue
        response = handle_payload(payload, "stdio", caller)
        if response is not None:
            out.write(json.dumps(response, ensure_ascii=False) + "\n")
            out.flush()
    return 0


class _HttpHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    server_version = "ProvadiaArmyMCP/0.1.0"

    def log_message(self, *_args):  # keep stdout clean; audit is the log
        pass

    def _send_json(self, code, obj, extra_headers=None):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8") \
            if obj is not None else b""
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        for key, value in (extra_headers or {}).items():
            self.send_header(key, value)
        self.end_headers()
        if body:
            self.wfile.write(body)

    def _authorized(self):
        token = os.environ.get("PROVADIA_ARMY_MCP_TOKEN", "")
        header = self.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return False, "none"
        presented = header[len("Bearer "):].strip()
        fp = token_fingerprint(presented)
        if token and hmac.compare_digest(presented, token):
            return True, fp
        gemini_token = os.environ.get("PROVADIA_ARMY_MCP_TOKEN_GEMINI", "")
        if gemini_token and hmac.compare_digest(presented, gemini_token):
            return True, fp
        return False, fp

    def do_POST(self):
        if self.path.split("?")[0] not in ("/mcp", "/"):
            self._send_json(404, {"error": "not found"})
            return
        ok, caller = self._authorized()
        if not ok:
            audit("http", caller, None, "auth-denied",
                  "missing or wrong bearer token")
            self._send_json(401, {"jsonrpc": "2.0", "id": None,
                                  "error": {"code": -32001,
                                            "message": "unauthorized"}})
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = 0
        if length <= 0 or length > MAX_HTTP_BODY:
            self._send_json(413, {"error": "body missing or too large"})
            return
        raw = self.rfile.read(length)
        try:
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            self._send_json(400, _rpc_error(None, -32700, "parse error"))
            return
        response = handle_payload(payload, "http", caller)
        if response is None:
            self._send_json(202, None)
            return
        headers = {}
        if isinstance(payload, dict) and \
                payload.get("method") == "initialize":
            headers["Mcp-Session-Id"] = \
                hashlib.sha256(os.urandom(32)).hexdigest()[:32]
        self._send_json(200, response, headers)

    def do_GET(self):
        self._send_json(405, {"error": "method not allowed: this server "
                                       "offers no server-initiated "
                                       "stream; POST JSON-RPC to /mcp"})

    def do_DELETE(self):
        self._send_json(405, {"error": "method not allowed"})


def serve_http(host, port):
    token = os.environ.get("PROVADIA_ARMY_MCP_TOKEN", "")
    if not token:
        print("REFUSING TO START: PROVADIA_ARMY_MCP_TOKEN is not set. "
              "The HTTP transport fails closed — set the token in the "
              "environment (never in a file in this repo, never in a "
              "command argument that gets logged).", file=sys.stderr)
        return 2
    server = ThreadingHTTPServer((host, port), _HttpHandler)
    server.daemon_threads = True
    print(f"{SERVER_NAME} {SERVER_VERSION} listening on "
          f"http://{host}:{port}/mcp "
          f"(read_only={READ_ONLY}, engine_home={PCN_HOME})",
          file=sys.stderr)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="PROVADIA Army MCP server — the Guardian's fenced "
                    "window into the AI Army Command Center.")
    parser.add_argument("--stdio", action="store_true",
                        help="serve over stdio instead of HTTP")
    parser.add_argument("--host",
                        default=os.environ.get("PROVADIA_ARMY_MCP_HOST",
                                               "127.0.0.1"))
    parser.add_argument("--port", type=int,
                        default=int(os.environ.get(
                            "PROVADIA_ARMY_MCP_PORT", "8741")))
    args = parser.parse_args(argv)
    if args.stdio:
        return serve_stdio()
    return serve_http(args.host, args.port)


if __name__ == "__main__":
    sys.exit(main())
