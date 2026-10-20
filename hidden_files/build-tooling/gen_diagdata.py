#!/usr/bin/env python3
"""Regenerate files/app/diagdata.js from the packdata sidecars.

diagdata.js is the app demo's copy of the six delivered 15-question sample
packs — the same sidecar data the site's cert pages play (build_pack.py
writes the sidecars). Wholesale regeneration from the sidecars is the
established method (Oct 17 pre-launch round); never hand-edit questions in
diagdata.js. Cert order and display names carry over from the file being
replaced; only the question data is refreshed.
"""
import json

PACK = '/home/hatch/workspace/tmp-build/packdata/'
OUT = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/app/diagdata.js'

cur = open(OUT).read()
marker = 'const DIAG = '
head = cur[:cur.index(marker) + len(marker)]
old = json.loads(cur[cur.index(marker) + len(marker):].rstrip().rstrip(';'))

diag = {}
for slug, pack in old.items():
    qs = json.load(open(PACK + slug + '.json'))
    assert len(qs) == 15, (slug, len(qs))
    diag[slug] = {'name': pack['name'], 'questions': qs}

open(OUT, 'w').write(head + json.dumps(diag, indent=1, ensure_ascii=False) + ';\n')
print('diagdata.js regenerated from packdata sidecars:',
      ', '.join(f'{s}={len(p["questions"])}' for s, p in diag.items()))
