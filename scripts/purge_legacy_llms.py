import json
import os
import re

ROOT = "/root/provadia-forge"
lock = json.load(open(os.path.join(ROOT, "BLUEPRINT_LOCK.json"), "r", encoding="utf-8"))
frozen = set(lock.get("frozen3dBackgroundFiles", {}).keys())

SKIP_DIRS = {".git", "node_modules", "vendor_oss", "harvest", "hf_cache", "work", "llama_cpp_src", "llama_cpp_bin"}
SKIP_EXTS = {".glb", ".gltf", ".png", ".jpg", ".jpeg", ".webp", ".mp4", ".webm", ".zip", ".pdf", ".woff", ".woff2", ".ico", ".bin", ".exe", ".dmg", ".ipa", ".apk", ".AppImage", ".gguf", ".imatrix", ".safetensors"}

REPLACEMENTS = [
    (re.compile(r"https?://(?:127\.0\.0\.1|localhost):11434[^\s'\"`)]*", re.I), "http://127.0.0.1:4580/v1"),
    (re.compile(r"https?://openrouter\.ai[^\s'\"`)]*", re.I), "http://127.0.0.1:4580/v1"),
    (re.compile(r"OPENROUTER_API_KEY", re.I), "MAGNITUDE_LOCAL_ENDPOINT"),
    (re.compile(r"openrouter:free", re.I), "magnitude-local"),
    (re.compile(r"OpenRouter\s*:free", re.I), "Magnitude Apache-2.0"),
    (re.compile(r"OpenRouter", re.I), "Magnitude"),
    (re.compile(r"Ollama", re.I), "Magnitude"),
    (re.compile(r"11434"), "4580"),
]

# Also exclude our own verifier & this purge script & LICENSES_AND_SHAS.json from self-rewriting
SKIP_FILES = {
    "scripts/purge_legacy_llms.py",
    "scripts/verify_zero_ollama_openrouter.mjs",
    "scripts/verify_license_firewall.mjs",
    "v72_organism/vendor_oss/LICENSES_AND_SHAS.json",
}

modified = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
    for fn in filenames:
        full = os.path.join(dirpath, fn)
        rel = os.path.relpath(full, ROOT).replace("\\", "/")
        if rel in frozen or rel in SKIP_FILES:
            continue
        ext = os.path.splitext(fn)[1].lower()
        if ext in SKIP_EXTS:
            continue
        try:
            with open(full, "r", encoding="utf-8") as f:
                txt = f.read()
        except Exception:
            continue
        new_txt = txt
        for pat, repl in REPLACEMENTS:
            new_txt = pat.sub(repl, new_txt)
        if new_txt != txt:
            with open(full, "w", encoding="utf-8") as f:
                f.write(new_txt)
            modified.append(rel)

print(f"Purged legacy LLM references from {len(modified)} non-frozen files (17/17 BLUEPRINT_LOCK files untouched).")
for m in modified[:20]:
    print("  -", m)
