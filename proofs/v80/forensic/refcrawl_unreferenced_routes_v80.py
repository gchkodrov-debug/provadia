#!/usr/bin/env python3
"""Crawl local references from entry pages; report refs missing from git HEAD / worktree / webroot."""
import os, re, subprocess, json, sys, posixpath
REPO = '/root/provadia-forge'; WEB = '/var/www/provadiacoin'
os.chdir(REPO)
tracked = set(subprocess.run(['git', 'ls-files', '-z'], capture_output=True).stdout.decode().split('\0'))
tracked_dirs = set()
for t in tracked:
    p = t
    while '/' in p:
        p = p.rsplit('/', 1)[0]; tracked_dirs.add(p)
REF = re.compile(r'''(?:src|href|data-src|poster)\s*=\s*["']([^"'#?]+)|(?:import\s*(?:[^'"]*?from\s*)?|import\s*\(\s*|fetch\s*\(\s*|new\s+URL\s*\(\s*|url\(\s*)["'`]([^"'`#?$]+)|["'`](/[A-Za-z0-9_\-./]+\.(?:mjs|js|json|glb|gltf|webp|jpg|jpeg|png|mp4|webm|html|css|hdr|ktx2|wasm|bin|svg|mp3|ogg|wav))["'`]''')
def refs(path):
    try: txt = open(path, encoding='utf-8', errors='ignore').read()
    except Exception: return []
    out = []
    for m in REF.finditer(txt):
        r = m.group(1) or m.group(2) or m.group(3)
        if not r or r.startswith(('http:', 'https:', 'data:', 'blob:', 'mailto:', 'tel:', 'javascript:', '//', 'wss:', 'ws:')): continue
        if '${' in r or ' ' in r or len(r) > 200: continue
        out.append(r)
    return out
def resolve(base, r):
    if r.startswith('/'): p = r[1:]
    else: p = posixpath.normpath(posixpath.join(posixpath.dirname(base), r))
    return p
def status(p):
    q = p.rstrip('/')
    if p.endswith('/') or q in tracked_dirs:
        idx = (q + '/index.html').lstrip('/')
        return {'git': idx in tracked, 'wt': os.path.exists(idx), 'web': os.path.exists(os.path.join(WEB, idx)), 'path': idx}
    return {'git': q in tracked, 'wt': os.path.exists(q), 'web': os.path.exists(os.path.join(WEB, q)), 'path': q}
entries = sys.argv[1:]
seen = {}; queue = [(e, 0) for e in entries]; edges = []
while queue:
    f, depth = queue.pop()
    if f in seen: continue
    seen[f] = depth
    for r in refs(f):
        p = resolve(f, r)
        if p.startswith('api/') or p.startswith('ws/') or p == '' : continue
        st = status(p)
        edges.append({'from': f, 'ref': r, **st})
        if depth < 3 and st['wt'] and st['path'].endswith(('.mjs', '.js', '.html')) and not st['path'].startswith(('three/', 'vendor/', 'lib/three')):
            queue.append((st['path'], depth + 1))
missing = [e for e in edges if not e['git']]
uniq = {}
for e in missing: uniq.setdefault(e['path'], e)
print(json.dumps({'entries': entries, 'filesCrawled': len(seen), 'refs': len(edges), 'missingFromGitUnique': len(uniq),
                  'missing': sorted(uniq.values(), key=lambda e: e['path'])}, indent=1))
