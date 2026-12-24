#!/usr/bin/env bash
# =====================================================================================================
# PROVADIA FILE 316 (Hardened File 310 Kit) — STANDING PUBLIC API DOORWAY DEPLOY & WATCHDOG GATE
# Path on VPS: /usr/local/bin/api-gate-check.sh
# Cost: $0.00 · Dependencies: bash, curl, python3, flock (standard on Ubuntu 24.04 LTS)
#
# Hardening applied from File 316 Swarm Audit + DeepSeek File 311 Sharpenings:
#   1. External UDP RFC-1035 DNS lookup (1.1.1.1 / 8.8.8.8) rejecting loopback (127.0.0.0/8, ::1)
#   2. Layered failure reporting: DNS / TCP / TLS / TIMEOUT / HTTP_429 / HTTP_5XX / JSON_PAYLOAD
#   3. HTTP 429 distinguished as RATE_LIMITED_NOT_DARK (never triggers nginx bounce)
#   4. 3-attempt / 30s confirmation window in --watchdog mode before alerting or optional bounce
#   5. Optional --auto-bounce acquires /run/lock/provadia-deploy.lock via flock -n (zero deploy race)
#   6. Guaranteed trap cleanup of temporary probe files
# =====================================================================================================
set -euo pipefail

TIMEOUT="${API_GATE_TIMEOUT:-10}"
HOST_NAME="${API_GATE_HOST:-api.provadiacoin.com}"
PORT_NUM="${API_GATE_PORT:-443}"
WATCHDOG_MODE=0
AUTO_BOUNCE=0
RETRIES="${API_GATE_RETRIES:-}"
RETRY_DELAY_SEC="${API_GATE_RETRY_DELAY_SEC:-10}"

for arg in "$@"; do
  case "$arg" in
    --watchdog) WATCHDOG_MODE=1 ;;
    --auto-bounce) AUTO_BOUNCE=1 ;;
  esac
done

if [ -z "$RETRIES" ]; then
  if [ "$WATCHDOG_MODE" -eq 1 ]; then
    RETRIES=3
  else
    RETRIES=1
  fi
fi

LOG_FILE="${API_GATE_LOG_FILE:-/var/log/api-gate.log}"
MESH_LOG="${API_GATE_MESH_LOG:-/opt/provadia/comms-engine/data/messages.jsonl}"
LOCK_FILE="/run/lock/provadia-deploy.lock"

TMP_HEALTH=""
TMP_MINT=""
TMP_ERR=""
cleanup_tmp() {
  rm -f "${TMP_HEALTH:-}" "${TMP_MINT:-}" "${TMP_ERR:-}" 2>/dev/null || true
}
trap cleanup_tmp EXIT

ts_utc() {
  date -u +"%Y-%m-%dT%H:%M:%SZ"
}

log_msg() {
  local line="[$(ts_utc)] $*"
  echo "$line"
  if [ "$WATCHDOG_MODE" -eq 1 ]; then
    { echo "$line" >> "$LOG_FILE"; } 2>/dev/null || true
  fi
}

emit_mesh_alert() {
  local status_tag="$1"
  local reason="$2"
  if [ -d "$(dirname "$MESH_LOG")" ] && [ -w "$(dirname "$MESH_LOG")" ]; then
    python3 - "$MESH_LOG" "$status_tag" "$reason" <<'PY' 2>/dev/null || true
import datetime, json, sys, uuid
mesh_log, status_tag, reason = sys.argv[1], sys.argv[2], sys.argv[3]
rec = {
    "id": f"GATE-316-{uuid.uuid4().hex[:8].upper()}",
    "time": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "sender": "api-gate-watchdog",
    "recipient": "captain-muse",
    "status": status_tag,
    "route": "vps-front-door-watchdog",
    "subject": f"API FRONT DOOR {status_tag}: {reason[:160]}"
}
with open(mesh_log, "a", encoding="utf-8") as fh:
    fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
PY
  fi
}

classify_curl_failure() {
  local rc="$1"
  local http_code="$2"
  case "$rc" in
    6) echo "LAYER=DNS_RESOLUTION curl_rc=6" ;;
    7) echo "LAYER=TCP_CONNECT curl_rc=7" ;;
    28) echo "LAYER=TIMEOUT curl_rc=28 http=${http_code}" ;;
    35|51|58|60|77|83) echo "LAYER=TLS_HANDSHAKE curl_rc=${rc}" ;;
    52|56) echo "LAYER=TCP_RESET_OR_EMPTY_REPLY curl_rc=${rc}" ;;
    0)
      if [ "$http_code" = "429" ]; then
        echo "LAYER=HTTP_429_RATE_LIMITED_NOT_DARK http=429"
      elif [[ "$http_code" =~ ^5 ]]; then
        echo "LAYER=HTTP_5XX_UPSTREAM http=${http_code}"
      else
        echo "LAYER=HTTP_UNEXPECTED http=${http_code}"
      fi
      ;;
    *) echo "LAYER=TRANSPORT_OTHER curl_rc=${rc} http=${http_code}" ;;
  esac
}

resolve_external_ipv4() {
  local domain="$1"
  python3 - "$domain" <<'PY'
import random, socket, struct, sys

domain = sys.argv[1].strip(".")
txid = random.randint(1, 65534)
qname = b"".join(bytes([len(lbl)]) + lbl.encode("ascii") for lbl in domain.split(".")) + b"\x00"
pkt = struct.pack("!HHHHHH", txid, 0x0100, 1, 0, 0, 0) + qname + struct.pack("!HH", 1, 1)

def skip_name(buf, off):
    while off < len(buf):
        ln = buf[off]
        if ln == 0:
            return off + 1
        if (ln & 0xC0) == 0xC0:
            return off + 2
        off += 1 + ln
    raise ValueError("truncated dns name")

for ns in ("1.1.1.1", "8.8.8.8"):
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(3.0)
        s.sendto(pkt, (ns, 53))
        data, _ = s.recvfrom(1024)
        s.close()
        rid, flags, qd, an, _, _ = struct.unpack("!HHHHHH", data[:12])
        if rid != txid or (flags & 0x000F) != 0 or an < 1:
            continue
        off = 12
        for _ in range(qd):
            off = skip_name(data, off) + 4
        for _ in range(an):
            off = skip_name(data, off)
            rtype, rclass, _ttl, rdlen = struct.unpack("!HHIH", data[off:off + 10])
            off += 10
            rdata = data[off:off + rdlen]
            off += rdlen
            if rtype == 1 and rclass == 1 and rdlen == 4:
                ip = socket.inet_ntoa(rdata)
                if ip.startswith("127.") or ip == "0.0.0.0":
                    raise RuntimeError(f"Refusing loopback/invalid A record: {ip}")
                print(f"{ip} {ns}")
                sys.exit(0)
    except Exception:
        continue
sys.exit(1)
PY
}

LAST_FAILURE_KIND="NONE"
LAST_FAILURE_DETAIL=""

check_once() {
  LAST_FAILURE_KIND="NONE"
  LAST_FAILURE_DETAIL=""

  local base_url=""
  local pub_ip="TEST_OVERRIDE"
  local dns_ns="TEST_OVERRIDE"
  local -a curl_extra=()

  if [ -n "${API_GATE_TEST_URL_BASE:-}" ]; then
    base_url="${API_GATE_TEST_URL_BASE%/}"
    if [ "${API_GATE_TEST_INSECURE:-0}" = "1" ]; then
      curl_extra+=("-k")
    fi
  else
    local resolved=""
    if ! resolved="$(resolve_external_ipv4 "$HOST_NAME")"; then
      LAST_FAILURE_KIND="DARK"
      LAST_FAILURE_DETAIL="LAYER=DNS_EXTERNAL_UDP failed for ${HOST_NAME} via 1.1.1.1 and 8.8.8.8"
      log_msg "DEPLOY GATE FAILED: ${LAST_FAILURE_DETAIL}"
      return 1
    fi
    pub_ip="${resolved%% *}"
    dns_ns="${resolved##* }"
    base_url="https://${HOST_NAME}"
    curl_extra+=("--resolve" "${HOST_NAME}:${PORT_NUM}:${pub_ip}")
  fi

  cleanup_tmp
  TMP_HEALTH="$(mktemp /tmp/api_gate_health.XXXXXX)"
  TMP_MINT="$(mktemp /tmp/api_gate_mint.XXXXXX)"
  TMP_ERR="$(mktemp /tmp/api_gate_err.XXXXXX)"

  local meta_health rc_health code_health t_health
  rc_health=0
  meta_health="$(curl "${curl_extra[@]}" -sS -o "$TMP_HEALTH" -w '%{http_code} %{time_connect} %{time_appconnect} %{time_total}' --connect-timeout 5 --max-time "$TIMEOUT" "${base_url}/api/health" 2>"$TMP_ERR")" || rc_health=$?
  code_health="$(echo "$meta_health" | awk '{print $1}')"
  t_health="$(echo "$meta_health" | awk '{print "tcp="$2"s tls="$3"s total="$4"s"}')"
  [ -z "$code_health" ] && code_health="000"

  if [ "$rc_health" -ne 0 ] || [ "$code_health" != "200" ]; then
    local cls
    cls="$(classify_curl_failure "$rc_health" "$code_health")"
    if [ "$code_health" = "429" ]; then
      LAST_FAILURE_KIND="RATE_LIMITED"
    else
      LAST_FAILURE_KIND="DARK"
    fi
    LAST_FAILURE_DETAIL="/api/health failed (${cls} ip=${pub_ip} dns=${dns_ns} ${t_health})"
    log_msg "DEPLOY GATE FAILED: ${LAST_FAILURE_DETAIL}"
    return 1
  fi

  if ! python3 - "$TMP_HEALTH" <<'PY'
import json, sys
raw = open(sys.argv[1], "r", encoding="utf-8").read().strip()
if not raw:
    sys.exit(1)
j = json.loads(raw)
if j.get("ok") is not True or j.get("status") != "OK" or int(j.get("degradedCount", 1)) != 0:
    sys.exit(1)
PY
  then
    LAST_FAILURE_KIND="DEGRADED_JSON"
    LAST_FAILURE_DETAIL="LAYER=JSON_PAYLOAD /api/health returned HTTP 200 but invalid or degraded JSON"
    log_msg "DEPLOY GATE FAILED: ${LAST_FAILURE_DETAIL}"
    return 1
  fi

  local meta_mint rc_mint code_mint t_mint
  rc_mint=0
  meta_mint="$(curl "${curl_extra[@]}" -sS -o "$TMP_MINT" -w '%{http_code} %{time_connect} %{time_appconnect} %{time_total}' --connect-timeout 5 --max-time "$TIMEOUT" "${base_url}/api/mint/status" 2>"$TMP_ERR")" || rc_mint=$?
  code_mint="$(echo "$meta_mint" | awk '{print $1}')"
  t_mint="$(echo "$meta_mint" | awk '{print "tcp="$2"s tls="$3"s total="$4"s"}')"
  [ -z "$code_mint" ] && code_mint="000"

  if [ "$rc_mint" -ne 0 ] || [ "$code_mint" != "200" ]; then
    local cls
    cls="$(classify_curl_failure "$rc_mint" "$code_mint")"
    if [ "$code_mint" = "429" ]; then
      LAST_FAILURE_KIND="RATE_LIMITED"
    else
      LAST_FAILURE_KIND="DARK"
    fi
    LAST_FAILURE_DETAIL="/api/mint/status failed (${cls} ip=${pub_ip} dns=${dns_ns} ${t_mint})"
    log_msg "DEPLOY GATE FAILED: ${LAST_FAILURE_DETAIL}"
    return 1
  fi

  if ! python3 - "$TMP_MINT" <<'PY'
import json, sys
raw = open(sys.argv[1], "r", encoding="utf-8").read().strip()
if not raw:
    sys.exit(1)
j = json.loads(raw)
phrase = "We respond within 24 to 48 hours."
if j.get("ok") is not True or j.get("purchaseEnabled") is not True:
    sys.exit(1)
if phrase not in json.dumps(j, ensure_ascii=False):
    sys.exit(1)
PY
  then
    LAST_FAILURE_KIND="DEGRADED_JSON"
    LAST_FAILURE_DETAIL="LAYER=JSON_PAYLOAD /api/mint/status missing purchaseEnabled:true or 'We respond within 24 to 48 hours.'"
    log_msg "DEPLOY GATE FAILED: ${LAST_FAILURE_DETAIL}"
    return 1
  fi

  log_msg "DEPLOY GATE PASSED: public API (${pub_ip} via ${dns_ns}) HTTP 200 verified on /api/health (${t_health}) and /api/mint/status (${t_mint})"
  return 0
}

attempt=1
while [ "$attempt" -le "$RETRIES" ]; do
  if check_once; then
    exit 0
  fi
  if [ "$attempt" -lt "$RETRIES" ]; then
    log_msg "RETRY ${attempt}/${RETRIES}: waiting ${RETRY_DELAY_SEC}s before confirming (${LAST_FAILURE_KIND})..."
    sleep "$RETRY_DELAY_SEC"
  fi
  attempt=$((attempt + 1))
done

# Never auto-bounce nginx over a 429 rate-limit burst!
if [ "$LAST_FAILURE_KIND" = "RATE_LIMITED" ]; then
  if [ "$WATCHDOG_MODE" -eq 1 ]; then
    emit_mesh_alert "WARN" "RATE_LIMITED_NOT_DARK: ${LAST_FAILURE_DETAIL}"
  fi
  exit 1
fi

if [ "$AUTO_BOUNCE" -eq 1 ] && [ "$(id -u)" -eq 0 ]; then
  mkdir -p /run/lock
  exec 201>"$LOCK_FILE"
  if ! flock -n 201; then
    log_msg "WATCHDOG: skipping --auto-bounce because ${LOCK_FILE} is held by an active deploy."
    if [ "$WATCHDOG_MODE" -eq 1 ]; then
      emit_mesh_alert "WARN" "SKIPPED_BOUNCE_DEPLOY_IN_PROGRESS: ${LAST_FAILURE_DETAIL}"
    fi
    exit 1
  fi
  # Only bounce front-door proxy if localhost:4535 backend itself is alive
  if curl -fsS --max-time 3 "http://127.0.0.1:4535/api/mint/status" >/dev/null 2>&1; then
    log_msg "WATCHDOG: localhost:4535 alive while public door confirmed dark (${RETRIES}/${RETRIES}); testing config and bouncing ONLY front-door proxy..."
    if command -v nginx >/dev/null 2>&1 && nginx -t >/dev/null 2>&1; then
      systemctl restart nginx
      sleep 2
    elif command -v caddy >/dev/null 2>&1 && systemctl is-active caddy >/dev/null 2>&1; then
      systemctl restart caddy
      sleep 2
    fi
    if check_once; then
      emit_mesh_alert "RECOVERED" "front-door proxy restarted cleanly after confirmed public gate stall."
      exit 0
    fi
  fi
fi

if [ "$WATCHDOG_MODE" -eq 1 ]; then
  emit_mesh_alert "ALERT" "CONFIRMED_DARK (${RETRIES}/${RETRIES}): ${LAST_FAILURE_DETAIL}"
fi
exit 1
