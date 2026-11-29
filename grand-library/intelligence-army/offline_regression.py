#!/usr/bin/env python3
"""
offline_regression.py
Static offline‑regression checker for PROVADIA Living Software HTML builds.

- Uses only the Python 3 standard library.
- No network access; all scans are performed on local files.
- UTF‑8 reading with errors='replace' to handle malformed HTML.
- Implements the five pre‑flight gates and engine‑harness expectations
  as specified in the construction order.
"""

import sys
import os
import re
import json
from pathlib import Path

# ----------------------------------------------------------------------
# Configuration
# ----------------------------------------------------------------------
DEFAULT_FILES = [
    "/home/hatch/workspace/newwave/next-build/foundation/product-501/LIVING_501.html",
    "/home/hatch/workspace/newwave/next-build/foundation/product-502/LIVING_502.html",
]

DATA_PACK_DIR = "/home/hatch/workspace/newwave/next-build/assembly"
DATA_PACK_PATTERN = "PRODUCT_DATA_{pid}.json"

# ----------------------------------------------------------------------
# Helpers
# ----------------------------------------------------------------------
def read_file(path):
    try:
        with open(path, "rb") as f:
            raw = f.read()
        size = len(raw)
        text = raw.decode("utf-8", errors="replace")
        return text, size, None
    except Exception as e:
        return "", 0, str(e)


def extract_literal_urls_from_fetch(line):
    """Return list of literal http/https URLs used directly in a fetch call."""
    pattern = r"""fetch\(\s*(['"])(https?://[^'"]+)\1"""
    return re.findall(pattern, line, flags=re.IGNORECASE)


def extract_literal_urls_from_xhr(line):
    """Return list of literal http/https URLs used directly in XHR open calls."""
    pattern = r"""open\(\s*['"]?(GET|POST)?['"]?\s*,\s*(['"])(https?://[^'"]+)\2"""
    matches = re.findall(pattern, line, flags=re.IGNORECASE)
    return [(m[1], m[2]) for m in matches]  # (method, url)


def find_tag_attribute_lines(html, tag, attr):
    """
    Yield (line_number, line_text, attr_value) for each occurrence of
    <tag ... attr="value"...> where value starts with http:// or https://
    """
    regex = re.compile(
        rf"""<\s*{tag}\b[^>]*\b{attr}\s*=\s*(['"])(https?://[^'"]+)\1""",
        flags=re.IGNORECASE,
    )
    for i, line in enumerate(html.splitlines(), 1):
        for m in regex.finditer(line):
            yield i, line.strip(), m.group(2)


def count_interactive(html):
    """Return dict with counts for button, input, select, textarea, onclick."""
    counts = {"button": 0, "input": 0, "select": 0, "textarea": 0, "onclick": 0}
    tag_pat = re.compile(r"<\s*(button|input|select|textarea)\b", flags=re.IGNORECASE)
    onclick_pat = re.compile(r"\bonclick\s*=", flags=re.IGNORECASE)

    for line in html.splitlines():
        for m in tag_pat.finditer(line):
            counts[m.group(1).lower()] += 1
        if onclick_pat.search(line):
            counts["onclick"] += 1
    return counts


def find_canvas_info(html):
    """Return (count, [ids]) for <canvas> elements."""
    canvas_pat = re.compile(r"<\s*canvas\b([^>]*)>", flags=re.IGNORECASE)
    id_pat = re.compile(r"""id\s*=\s*(['"])([^'"]+)\1""", flags=re.IGNORECASE)
    ids = []
    count = 0
    for line in html.splitlines():
        for m in canvas_pat.finditer(line):
            count += 1
            attrs = m.group(1)
            id_match = id_pat.search(attrs)
            if id_match:
                ids.append(id_match.group(2))
    return count, ids


def load_data_pack(pid):
    """Load PRODUCT_DATA_{pid}.json and return the test_record dict."""
    path = Path(DATA_PACK_DIR) / DATA_PACK_PATTERN.format(pid=pid)
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data.get("test_record", {})
    except Exception:
        return {}


def detect_harness(html, pid):
    """Detect harness presence and return (present:bool, name:str)."""
    # Known explicit names
    explicit = {
        "501": "runResellerOSTests",
        "502": "runContractorTests",
    }.get(str(pid), None)

    pattern = re.compile(r"""run\w*Tests\s*\(""", flags=re.IGNORECASE)
    found = False
    name_used = None

    for line in html.splitlines():
        if explicit and explicit in line:
            found = True
            name_used = explicit
            break
        if pattern.search(line):
            found = True
            # capture the exact function name
            name_match = re.search(r"""(run\w*Tests)\s*\(""", line, flags=re.IGNORECASE)
            if name_match:
                name_used = name_match.group(1)
            break
    return found, name_used or ("run...Tests")  # fallback name


def truncate(text, length=80):
    return (text[:length] + "...") if len(text) > length else text


# ----------------------------------------------------------------------
# Gate Implementations
# ----------------------------------------------------------------------
def gate_1(html):
    """Gate 1 – No external fetch for core function."""
    fail_lines = []
    review_lines = []
    for i, line in enumerate(html.splitlines(), 1):
        lowered = line.lower()
        if "fetch(" in lowered:
            urls = extract_literal_urls_from_fetch(line)
            if urls:
                for _, url in urls:
                    fail_lines.append(f"Line {i}: {truncate(line)}")
            else:
                review_lines.append(f"Line {i}: {truncate(line)}")
        if "xmlhttprequest" in lowered:
            # look for open with literal URL
            urls = extract_literal_urls_from_xhr(line)
            if urls:
                for _, url in urls:
                    fail_lines.append(f"Line {i}: {truncate(line)}")
            else:
                review_lines.append(f"Line {i}: {truncate(line)}")
    if fail_lines:
        return False, fail_lines
    else:
        # PASS but we still give REVIEW if any network‑capable calls exist
        evidence = review_lines if review_lines else ["None"]
        return True, evidence


def gate_2(html):
    """Gate 2 – No external assets."""
    tags_attrs = {
        "script": "src",
        "link": "href",
        "img": "src",
        "source": "src",
        "video": "src",
        "audio": "src",
        "use": "href",
    }
    fail_lines = []
    for tag, attr in tags_attrs.items():
        for lineno, line, url in find_tag_attribute_lines(html, tag, attr):
            # Exclude namespace strings and generic w3.org URLs
            if any(ns in url for ns in ("www.w3.org", "xmlns")):
                continue
            fail_lines.append(f"Line {lineno}: {truncate(line)}")
    if fail_lines:
        return False, fail_lines
    else:
        return True, ["None"]


def gate_3(html):
    """Gate 3 – No external iframes."""
    iframe_pat = re.compile(r"<\s*iframe\b([^>]*)>", flags=re.IGNORECASE)
    src_pat = re.compile(r"""src\s*=\s*(['"])(https?://[^'"]+)\1""", flags=re.IGNORECASE)
    fail_lines = []
    any_iframe = False
    for i, line in enumerate(html.splitlines(), 1):
        for m in iframe_pat.finditer(line):
            any_iframe = True
            attrs = m.group(1)
            src_match = src_pat.search(attrs)
            if src_match:
                fail_lines.append(f"Line {i}: {truncate(line)}")
            else:
                # list iframe even if not external as per spec
                fail_lines.append(f"Line {i}: {truncate(line)} (non‑external)")
    if fail_lines:
        return False, fail_lines
    else:
        return True, ["None"]


def gate_4(html):
    """Gate 4 – Interactive surface."""
    counts = count_interactive(html)
    total = sum(counts.values())
    evidence = [
        f"buttons: {counts['button']}",
        f"inputs: {counts['input']}",
        f"selects: {counts['select']}",
        f"textareas: {counts['textarea']}",
        f"onclick attrs: {counts['onclick']}",
        f"TOTAL interactive controls: {total}",
    ]
    if total >= 10:
        return True, evidence
    else:
        return False, evidence


def gate_5(html):
    """Gate 5 – Canvas present."""
    cnt, ids = find_canvas_info(html)
    if cnt >= 1:
        ids_part = ", ".join(ids) if ids else "None"
        evidence = [f"canvas count: {cnt}", f"ids: {ids_part}"]
        return True, evidence
    else:
        evidence = [f"canvas count: {cnt}"]
        return False, evidence


# ----------------------------------------------------------------------
# Main Processing
# ----------------------------------------------------------------------
def process_file(path):
    html, size, err = read_file(path)
    header = f"FILE: {path} (size: {size} bytes)"
    if err:
        gate_results = [("ERROR", False, [f"Cannot read file: {err}"])]
        verdict = "FAIL"
        return header, gate_results, None, verdict

    # run gates
    gates = [
        ("GATE 1", gate_1),
        ("GATE 2", gate_2),
        ("GATE 3", gate_3),
        ("GATE 4", gate_4),
        ("GATE 5", gate_5),
    ]
    gate_results = []
    all_pass = True
    for name, func in gates:
        passed, evidence = func(html)
        gate_results.append((name, passed, evidence))
        if not passed:
            all_pass = False

    # harness / expectations
    # extract product id from filename (assumes LIVING_<pid>.html)
    pid_match = re.search(r"LIVING_(\d+)\.html$", path)
    pid = pid_match.group(1) if pid_match else None
    harness_present = False
    harness_name = None
    expected_total = None
    harness_block = []
    if pid:
        data_pack = load_data_pack(pid)
        expected_total = data_pack.get("total")
        harness_present, harness_name = detect_harness(html, pid)
        present_str = "PRESENT" if harness_present else "ABSENT"
        harness_block.append(f"HARNESS: {present_str} ({harness_name})")
        harness_block.append(f"EXPECTED TOTAL TESTS: {expected_total if expected_total is not None else 'UNKNOWN'}")
        harness_block.append(
            "EXECUTION: STATIC ONLY — in-page harness execution is verified separately by headless run."
        )
    else:
        harness_block.append("HARNESS: UNKNOWN (could not determine product id)")

    verdict = "PASS" if all_pass else "FAIL"
    return header, gate_results, harness_block, verdict


def main(argv):
    if len(argv) > 1:
        files = argv[1:]
    else:
        files = DEFAULT_FILES

    results = []
    passed_files = 0

    for f in files:
        header, gates, harness, verdict = process_file(f)
        print(header)
        for gate_name, passed, evidence in gates:
            status = "PASS" if passed else "FAIL"
            ev_str = "; ".join(evidence)
            print(f"{gate_name} — {status} — {ev_str}")
        if harness:
            for line in harness:
                print(line)
        print(f"VERDICT {f}: {verdict}")
        print("-" * 60)
        results.append((f, verdict))
        if verdict == "PASS":
            passed_files += 1

    total = len(results)
    print(f"SUMMARY: {passed_files}/{total} files PASS")

    # exit code handling
    if any(v == "FAIL" for _, v in results):
        sys.exit(1)
    elif any(v == "ERROR" for _, v in results):
        sys.exit(2)
    else:
        sys.exit(0)


if __name__ == "__main__":
    main(sys.argv)
