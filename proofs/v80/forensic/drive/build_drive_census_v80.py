#!/usr/bin/env python3
"""Drive package census vs local host (read-only). Inputs: gdrive readonly info/ls JSON captured under the auditor scratch dir.
Output: proofs/v80/forensic/drive/DRIVE_CENSUS_2026-12-24.json. Match rule: same filename AND same byte size => EXACT;
same filename, different size => NAME_ONLY; no filename match anywhere in repo/webroot//opt/provadia => ABSENT."""
import json, glob, os, collections, sys, time
SCR = sys.argv[1]  # scratch dir containing drive_raw/ and local_index.tsv
OUT = '/root/provadia-forge/proofs/v80/forensic/drive/DRIVE_CENSUS_2026-12-24.json'
idx = collections.defaultdict(list)
for l in open(os.path.join(SCR, 'local_index.tsv'), errors='ignore'):
    p = l.rstrip('\n').split('\t')
    if len(p) == 3 and '/secrets/' not in p[2]:
        idx[p[0]].append((int(p[1]), p[2]))
info = {}
for f in glob.glob(os.path.join(SCR, 'drive_raw/info/*.json')):
    try:
        info[os.path.basename(f)[:-5]] = json.load(open(f))
    except Exception:
        pass
pkgs = []
for fid, j in sorted(info.items(), key=lambda kv: kv[1].get('name', '')):
    rec = {'id': fid, 'name': j.get('name'), 'mimeType': j.get('mimeType'), 'sizeBytes': int(j['size']) if j.get('size') else None,
           'modifiedTime': j.get('modifiedTime')}
    lf = os.path.join(SCR, 'drive_raw/listings', fid + '.json')
    if os.path.exists(lf):
        L = [k for k in json.load(open(lf)) if not k['mimeType'].endswith('folder')]
        rec['driveFileCount'] = len(L)
        rec['driveBytes'] = sum(int(k.get('size') or 0) for k in L)
        big = fid in ('1kDCVhI1_Ar4Lxsk0IHLHlxKHVtGigKua', '1watAatPAG11GjEKx4rcdj3WjVgogsLFo', '1kRf-yFIqty4_h4idbktZDZ094cRCuoNJ')
        if not big:
            files = []
            c = collections.Counter()
            for k in L:
                n = k['name']; sz = int(k.get('size') or 0); hits = idx.get(n, [])
                exact = [p for s, p in hits if s == sz]
                tag = 'EXACT' if exact else ('NAME_ONLY' if hits else 'ABSENT')
                c[tag] += 1
                files.append({'name': n, 'bytes': sz, 'match': tag, 'local': (exact or [p for s, p in hits])[:2]})
            rec['matchCounts'] = dict(c)
            rec['files'] = files
        else:
            rec['matchCounts'] = 'NOT_COMPARED (archive/sync-desk root; listed for counts only)'
            rec['mimeBreakdown'] = dict(collections.Counter(k['mimeType'].split('/')[-1] for k in L).most_common(10))
    elif j.get('mimeType', '').endswith('document') or j.get('mimeType', '').startswith('text/'):
        rec['exportedForReading'] = any(os.path.exists(os.path.join(SCR, 'drive_raw/docs', fid + ext)) for ext in ('.txt', '.raw'))
    pkgs.append(rec)
doc = {'schema': 'provadia.v80.drive_census.v1', 'generatedAtUtc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
       'method': 'gdrive readonly info + ls (metadata only; no video/zip downloads); docs exported as text for heading/deliverable extraction.',
       'matchRule': __doc__.split('\n', 1)[1].strip(), 'packages': pkgs, 'credit': 'A PROVADIA Production.'}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(doc, open(OUT, 'w'), indent=1)
print(OUT, len(pkgs), 'packages')
for p in pkgs:
    print(f"{p['id'][:14]} {str(p.get('driveFileCount','-')):>5} {str(p.get('matchCounts',''))[:70]:70} {p['name'][:70]}")
