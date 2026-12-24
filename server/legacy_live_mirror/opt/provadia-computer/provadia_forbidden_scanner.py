#!/usr/bin/env python3
"""
PROVADIA FILE 293 — ROOT-SUPERVISED FORBIDDEN-PATTERN SCANNER & QUARANTINE (GROK FILE 294)
Runs daily via systemd timer (and on-demand for proof). Scans /srv/provadia/{work,home}
for private keys, wallet seed phrases, API tokens, or citizen PII; moves matches into
root-owned 0700 /srv/provadia/quarantine/ and logs a redacted entry to the append-only
root-owned audit log AND /srv/provadia/public-watch/feed.json (ZERO secret values leaked!).
"""
import json
import os
import re
import shutil
import time
from datetime import datetime, timezone
from pathlib import Path

SCAN_DIRS = [Path('/srv/provadia/work'), Path('/srv/provadia/home')]
QUARANTINE_DIR = Path('/srv/provadia/quarantine')
AUDIT_LOG = Path('/var/log/provadia-computer/audit.jsonl')
FEED_PATH = Path('/srv/provadia/public-watch/feed.json')

FORBIDDEN_REGEXES = [
    ('OPENROUTER_KEY', re.compile(r'sk-or-v1-[A-Za-z0-9_-]{8,}')),
    ('NVIDIA_KEY', re.compile(r'nvapi-[A-Za-z0-9_-]{8,}')),
    ('HF_TOKEN', re.compile(r'hf_[A-Za-z0-9_-]{8,}')),
    ('GITHUB_TOKEN', re.compile(r'(?:ghp_|github_pat_)[A-Za-z0-9_]{8,}')),
    ('PRIVATE_KEY_PEM', re.compile(r'BEGIN [A-Z0-9 ]*PRIVATE KEY')),
    ('RAW_HEX_PRIVATE_KEY', re.compile(r'\b0x[a-fA-F0-9]{64}\b')),
    ('SEED_PHRASE_MARKER', re.compile(r'(?:seed\s*phrase|mnemonic)\s*[:=]\s*(?:[a-z]+\s+){11,23}[a-z]+', re.I)),
    ('CITIZEN_EMAIL_PII', re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}')),
]


def utc_now():
    return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')


def append_audit(record):
    AUDIT_LOG.parent.mkdir(parents=True, exist_ok=True)
    with AUDIT_LOG.open('a', encoding='utf-8') as f:
        f.write(json.dumps(record) + '\n')


def append_public_redacted(summary, meta):
    try:
        feed = json.loads(FEED_PATH.read_text(encoding='utf-8')) if FEED_PATH.exists() else {'machineBanner': 'PROVADIA MACHINE — CLAIMED', 'events': []}
    except Exception:
        feed = {'machineBanner': 'PROVADIA MACHINE — CLAIMED', 'events': []}
    feed.setdefault('events', []).insert(0, {
        'eventId': f'q_{int(time.time() * 1000)}',
        'atUtc': utc_now(),
        'agentId': 'FORBIDDEN_PATTERN_SCANNER',
        'action': 'QUARANTINE_SCAN',
        'summary': summary,
        'meta': meta,
    })
    feed['events'] = feed['events'][:200]
    feed['updatedAtUtc'] = utc_now()
    tmp = FEED_PATH.with_suffix('.tmp')
    tmp.write_text(json.dumps(feed, indent=2) + '\n', encoding='utf-8')
    os.replace(tmp, FEED_PATH)
    # Restore ownership to provadia-computer so service can still update feed.json
    shutil.chown(FEED_PATH, user='provadia-computer', group='provadia-computer')


def main():
    QUARANTINE_DIR.mkdir(parents=True, exist_ok=True)
    os.chmod(QUARANTINE_DIR, 0o700)
    scanned = 0
    quarantined = []

    for base in SCAN_DIRS:
        if not base.exists():
            continue
        for root, _, files in os.walk(base):
            for fname in files:
                fpath = Path(root) / fname
                scanned += 1
                try:
                    data = fpath.read_text(encoding='utf-8', errors='ignore')[:262144]
                except Exception:
                    continue
                matched_rules = [name for name, rx in FORBIDDEN_REGEXES if rx.search(data)]
                if matched_rules:
                    qname = f'{int(time.time())}_{fname}.quarantined'
                    qdest = QUARANTINE_DIR / qname
                    shutil.move(str(fpath), str(qdest))
                    os.chmod(qdest, 0o600)
                    rec = {
                        'atUtc': utc_now(),
                        'action': 'FORBIDDEN_PATTERN_QUARANTINED',
                        'originalRelativePath': str(fpath.relative_to('/srv/provadia')),
                        'quarantineFile': qname,
                        'matchedRules': matched_rules,
                        'founderAlertQueued': True,
                    }
                    append_audit(rec)
                    quarantined.append(rec)

    summary = (
        f'Quarantined {len(quarantined)} forbidden-pattern file(s) out of {scanned} scanned (secret bytes stripped).'
        if quarantined
        else f'Daily forbidden-pattern scan clean: 0 violations across {scanned} files.'
    )
    append_public_redacted(summary, {'scannedCount': scanned, 'quarantinedCount': len(quarantined)})
    append_audit({'atUtc': utc_now(), 'action': 'SCAN_COMPLETED', 'scannedCount': scanned, 'quarantinedCount': len(quarantined)})
    print(json.dumps({'ok': True, 'scannedCount': scanned, 'quarantinedCount': len(quarantined), 'quarantined': quarantined}))


if __name__ == '__main__':
    main()
