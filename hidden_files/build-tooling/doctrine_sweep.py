#!/usr/bin/env python3
"""Doctrine Fix Pass — mechanical static-chrome sweeps (Oct 18, 2026).

1. FIX-18: primary-nav "Members" -> "Membership" (dictionary label for
   the members.html explainer) in every static page's chrome copy.
2. FIX-16 (NAV-2): aria-current="page" on each page's own chrome door
   (primary nav / tab bar / certbar), first occurrence before <main>.
   gen_certs.py applies the same marking in-generator for its pages;
   this pass covers the hand-maintained files. Generated files are
   fully overwritten by the pipeline, so no double-marking can persist.
3. FIX-17 (NAV-3): wrap the existing text-crumb pattern in
   <nav aria-label="Breadcrumb"> with aria-current on the final item.
"""
import os, re, sys

SITE = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/'

changed = []
for fn in sorted(os.listdir(SITE)):
    if not fn.endswith('.html'):
        continue
    path = SITE + fn
    src = open(path, encoding='utf-8').read()
    out = src

    # 1 — nav label
    out = out.replace('href="members.html">Members</a>', 'href="members.html">Membership</a>')

    # 2 — aria-current in chrome (before <main)
    main_idx = out.find('<main')
    if main_idx > 0 and 'aria-current="page" href="' + fn + '"' not in out[:main_idx]:
        chrome, rest = out[:main_idx], out[main_idx:]
        pat = re.compile(r'<a href="' + re.escape(fn) + r'"')
        chrome, n = pat.subn('<a aria-current="page" href="' + fn + '"', chrome, count=1)
        if n:
            out = chrome + rest

    # 3 — breadcrumb wrap: <p style="color:var(--slate);font-size:.9rem">A › B › Tail</p>
    def wrap_crumb(m):
        inner = m.group(2)
        if 'aria-label="Breadcrumb"' in inner or '›' not in inner or '<a ' not in inner:
            return m.group(0)
        parts = inner.rsplit('›', 1)
        if len(parts) != 2:
            return m.group(0)
        tail = parts[1].strip()
        if not tail or '<' in tail:
            return m.group(0)
        new_inner = parts[0] + '› <span aria-current="page">' + tail + '</span>'
        return '<nav aria-label="Breadcrumb">' + m.group(1) + new_inner + '</p></nav>'
    out = re.sub(r'(<p style="color:var\(--slate\);font-size:\.9rem">)(.*?)</p>', wrap_crumb, out, flags=re.S)

    if out != src:
        open(path, 'w', encoding='utf-8').write(out)
        changed.append(fn)

print('changed:', len(changed))
for fn in changed:
    print(' -', fn)
