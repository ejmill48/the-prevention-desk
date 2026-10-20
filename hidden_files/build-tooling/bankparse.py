"""Shared parser for the master question banks (markdown -> question dicts).
Used by gen_flashcards.py; import_banks.py keeps its own copy for the webapp."""
import re

def clean_domain(h):
    h = re.sub(r'^Domain \d+ — ', '', h)
    h = re.sub(r'\s*\(\d+ questions\)$', '', h)
    return h.strip()

def parse_master(path):
    lines = open(path).read().split('\n')
    domain, subsection, qs, cur = None, None, [], None
    def flush():
        nonlocal cur
        if cur:
            qs.append(cur)
            cur = None
    for ln in lines:
        if ln.startswith('## '):
            flush()
            domain = clean_domain(ln[3:])
            subsection = None
        elif ln.startswith('### '):
            subsection = ln[4:].strip()
        elif re.match(r'\*\*Q\d+\.', ln):
            flush()
            cur = {'domain': domain, 'subsection': subsection,
                   'stem': re.sub(r'^⚠️ VERIFY —\s*', '', re.sub(r'^\*\*Q\d+\.\*\*\s*', '', ln).strip()),
                   'options': [], 'explanation': None, 'citation': None, 'answerIndex': None}
        elif cur is not None:
            m = re.match(r'- ([A-D])\.\s*(.*)', ln)
            if m:
                cur['options'].append(m.group(2).strip())
            elif ln.startswith('**Answer:'):
                letter = ln.split('**Answer:')[1].strip().rstrip('*').strip()
                cur['answerIndex'] = 'ABCD'.index(letter)
            elif ln.startswith('**Why:**'):
                cur['explanation'] = ln.split('**Why:**')[1].strip()
            elif ln.startswith('*Citation:') or ln.startswith('*Reference:'):
                cur['citation'] = re.sub(r'^\*(Citation|Reference):\s*', '', ln).rstrip('*').strip()
            elif ln.startswith('*Current-plan domain:'):
                # A per-question domain label (the remapped EMT bank carries
                # one under every question) overrides the section heading.
                m = re.match(r'\*Current-plan domain:\s*(.+?)\.\*\s*$', ln)
                if m:
                    cur['domain'] = m.group(1).strip()
    flush()
    return [q for q in qs if q['answerIndex'] is not None and len(q['options']) == 4]

def sample_proportional(qs, n=15):
    """Deterministic domain-proportional draw (largest remainder), evenly
    spaced within each domain — mirrors the webapp's sampleFor."""
    from collections import OrderedDict
    by = OrderedDict()
    for q in qs:
        by.setdefault(q['domain'], []).append(q)
    total = len(qs)
    alloc = {}
    remainders = []
    for d, lst in by.items():
        exact = n * len(lst) / total
        alloc[d] = int(exact)
        remainders.append((exact - int(exact), d))
    left = n - sum(alloc.values())
    for _frac, d in sorted(remainders, reverse=True)[:left]:
        alloc[d] += 1
    out = []
    for d, lst in by.items():
        k = alloc[d]
        if k == 0:
            continue
        step = len(lst) / k
        for i in range(k):
            out.append(lst[int(i * step)])
    return out
