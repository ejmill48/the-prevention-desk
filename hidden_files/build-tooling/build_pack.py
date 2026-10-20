import re
#!/usr/bin/env python3
"""Build the 15-question free sample pack pages from the 50-question master banks.

Eric's decision (Oct 15, 2026): free samples carry 15 questions, not 50.
The 50-question masters stay untouched as the question banks; each sample
draws proportionally from every domain of its bank, renumbered Q1-Q15.
Internal 'Review summary for Eric' sections are excluded from the samples.

SOURCE OF TRUTH (Foundation fix F-15, Oct 17, 2026): the masters in
files/sample-pack/*.md are the question banks — the only place questions
are authored or edited. This script's packdata/*.json output is a GENERATED
15-Q sample sidecar (consumed by gen_diagdata.py and gen_flashcards.py);
never edit a question in a sidecar — the next build overwrites it and the
copies desync from the masters.
"""
import html, os, re

BASE = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/'
SRC_DIR = BASE + 'sample-pack/'
SITE = BASE + 'site/'
# Sweep #2 L2-01/L2-02 (Oct 19, 2026): the rendered pack pages are Eric's
# review furniture — DRAFT banner, internal drafting record and all.
# They are written to the internal-only review dir, NEVER into the
# deployable site root. The delivered artifacts of this script are the
# packdata/*.json sidecars (below) and files/site/sample-pack.html, the
# First-Due Samples directory page.
REVIEW_DIR = BASE + '../hidden_files/pack-review/'
SAMPLE_N = 15

PACKS = [
    ('Free Sample Pack v1 - DRAFT.md', 'fi2-pack.html', 'Free Sample Pack — ICC Fire Inspector II (Exam 67)'),
    ('Free Sample Pack FI-I v1 - DRAFT.md', 'fi1-pack.html', 'Free Sample Pack — ICC Fire Inspector I (Exam 66)'),
    ('Free Sample Pack NFPA CFI-I v1 - DRAFT.md', 'cfi-pack.html', 'Free Sample Pack — NFPA Certified Fire Inspector (CFI-I)'),
    ('Free Sample Pack Firefighter I v1 - DRAFT.md', 'ff1-pack.html', 'Free Sample Pack — Firefighter I'),
    ('Free Sample Pack Firefighter II v1 - DRAFT.md', 'ff2-pack.html', 'Free Sample Pack — Firefighter II'),
    ('Free Sample Pack NREMT EMT v1 - DRAFT.md', 'emt-pack.html', 'Free Sample Pack — NREMT EMT'),
]

LOGO = '<svg viewBox="0 0 240 240" width="52" height="52" class="mark mark-lg" aria-hidden="true"><path d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z" fill="#B3271E"/><rect x="106" y="48" width="28" height="22" rx="4" fill="#F7F4EE"/><path d="M84 196 V134 C84 108 100 94 120 94 C140 94 156 108 156 134 V196 Z" fill="#F7F4EE"/><rect x="90" y="140" width="60" height="5" fill="#B3271E"/><rect x="90" y="158" width="60" height="5" fill="#B3271E"/><rect x="90" y="176" width="60" height="5" fill="#B3271E"/></svg>'

# E3 chrome (Cadet/Header, Oct 19, 2026): compact mark + header-row zones.
LOGO_C = '<svg viewBox="0 0 240 240" width="40" height="40" class="mark mark-c" aria-hidden="true"><g transform="translate(-13.2,-10.98) scale(1.11)"><path d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z" fill="#B3271E"/><path d="M88 204 V138 C88 110 102 84 120 84 C138 84 152 110 152 138 V204 Z" fill="#F7F4EE"/></g></svg>'
CHIP = '<a class="station-chip" href="index.html" aria-label="Back to the Station" title="Back to the Station"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5v-8.7L12 4.2l8.5 7.6v8.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 4.2V2.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 2.2l3.2 0.9-3.2 0.9z" fill="#f0765b"/><path d="M9.2 20.5v-4.6a2.8 2.8 0 0 1 5.6 0v4.6z" fill="#f0765b"/></svg><span class="st-short">Station</span><span class="st-full">Back to the Station</span></a>'
CAREER = '<a class="career-door" href="profile.html#note-signin"><span class="cd-state cd-login"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3.5h6.5v17H13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 12h10.5M10.5 8.5L14 12l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Log in</span></span><span class="cd-state cd-career"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 20.5H8v-5.2h5.2v-5.1H18.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.2 10.2h5.3" stroke="#e39b2d" stroke-width="1.9" stroke-linecap="round"/><path d="M19.8 2.6l0.62 1.42 1.55 0.17-1.15 1.03 0.33 1.52-1.35-0.76-1.35 0.76 0.33-1.52-1.15-1.03 1.55-0.17z" fill="#e39b2d"/></svg><span>My Career</span></span></a>'


def short_name(heading):
    h = heading[3:].strip()
    h = re.sub(r'^Domain \d+ — ', '', h)
    h = re.sub(r'\(\d+ questions\)$', '', h).strip()
    h = re.sub(r' — .*wing$', '', h, flags=re.I)
    return h

def block_domain_label(blk):
    """Per-question domain label — the remapped EMT bank prints a
    '*Current-plan domain: X.*' line under every question — or None."""
    for bl in blk:
        m = re.match(r'\*Current-plan domain:\s*(.+?)\.\*\s*$', bl)
        if m:
            return m.group(1).strip()
    return None

def split_sections(lines):
    head, sections, cur = [], [], None
    for ln in lines:
        if ln.startswith('## '):
            cur = (ln, [])
            sections.append(cur)
        elif cur is None:
            head.append(ln)
        else:
            cur[1].append(ln)
    return head, sections

def qblocks(sec_lines):
    lead, blocks, cur = [], [], None
    for ln in sec_lines:
        if re.match(r'\*\*Q\d+\.', ln):
            cur = [ln]
            blocks.append(cur)
        elif cur is None:
            lead.append(ln)
        else:
            cur.append(ln)
    return lead, blocks

def allocate(counts, total):
    raw = [total * c / sum(counts) for c in counts]
    base = [int(x) for x in raw]
    rem = total - sum(base)
    order = sorted(range(len(counts)), key=lambda i: raw[i] - base[i], reverse=True)
    for i in order[:rem]:
        base[i] += 1
    return base

# EMT pediatric floor (Wave 2 integration, Oct 18, 2026 — audit item
# L5-02). The composed 150-item EMT bank carries 21 pediatric items
# (14.0%): the Wave 1B strict census Q6, 12, 19, 21, 27, 49, 55, 57, 69,
# 75, 80, 82, 86, 89 plus Q45 (pediatric patient involved), and the Wave 2
# additions at their composed-bank numbers Q100 (W2-11), Q108 (W2-22),
# Q111 (W2-25), Q116 (W2-31), Q118 (W2-36), Q127 (W2-47). The natural
# proportional draw put only one (Q49) into the free 15-question sample —
# 1/15 against a 14% bank share reads as none — so the EMT draw gets a
# floor of 2, reached by swapping in the earliest undrawn pediatric item
# of a domain for a same-domain non-pediatric donor (same answer letter
# preferred, so the key-balance pass above is left undisturbed). The
# per-domain allocation is preserved exactly; the choice is deterministic.
EMT_PEDIATRIC_QNUMS = {6, 12, 19, 21, 27, 45, 49, 55, 57, 69, 75, 80, 82, 86, 89,
                       100, 108, 111, 116, 118, 127}

def build_sample(text, pediatric_floor=False):
    # Samples show a subset: strip the master's "(N questions)" counts from
    # section headers so the header never promises more than the page shows.
    text = re.sub(r'(?m)^(## .*?)\s*\(\d+ questions\)$', r'\1', text)
    lines = text.split('\n')
    head, sections = split_sections(lines)
    preamble, domains, extras = [], [], []
    for heading, slines in sections:
        if 'DRAFT' in heading:
            preamble.append((heading, slines))
        elif 'Review summary' in heading:
            continue  # internal review material stays in the master only
        else:
            lead, blocks = qblocks(slines)
            if blocks:
                labels = [block_domain_label(b) for b in blocks]
                if any(labels):
                    # Labelled bank (EMT after the test-plan remap): the
                    # questions sit under one heading, so group the blocks by
                    # their own domain labels — the sample then draws
                    # proportionally per domain instead of collapsing into a
                    # single bucket. Only the first group re-emits the
                    # section heading and its lead.
                    from collections import OrderedDict
                    groups = OrderedDict()
                    for blk, lab in zip(blocks, labels):
                        groups.setdefault(lab or short_name(heading), []).append(blk)
                    first = True
                    for lab, gblocks in groups.items():
                        domains.append([heading if first else None,
                                        lead if first else [], gblocks, lab])
                        first = False
                else:
                    domains.append([heading, lead, blocks, short_name(heading)])
            else:
                extras.append((heading, slines))
    counts = [len(d[2]) for d in domains]
    picks = allocate(counts, SAMPLE_N)
    breakdown = ' · '.join(f'{d[3]} {p}' for d, p in zip(domains, picks) if p > 0)

    # Initial picks: evenly spaced within each domain (as before).
    def block_letter(blk):
        m = re.search(r'\*\*Answer:\s*([A-D])', '\n'.join(blk))
        return m.group(1) if m else None
    chosen = []
    for (heading, lead, blocks, _name), k in zip(domains, picks):
        n = len(blocks)
        chosen.append(sorted(set((j * n) // k for j in range(k))) if k else [])
    # Balance the sample's answer key: swap picks within a domain while any
    # letter is over-represented (> SAMPLE_N/4 + 1) and a swap helps. Masters
    # are untouched — only which questions the sample draws changes.
    from collections import Counter
    def key_counts():
        c = Counter()
        for di, idxs in enumerate(chosen):
            for ix in idxs:
                L = block_letter(domains[di][2][ix])
                if L: c[L] += 1
        return c
    for _ in range(40):
        c = key_counts()
        over = [L for L, v in c.items() if v > SAMPLE_N // 4 + 1]
        if not over: break
        improved = False
        for di, idxs in enumerate(chosen):
            blocks = domains[di][2]
            unpicked = [i for i in range(len(blocks)) if i not in idxs]
            for oi, ix in enumerate(list(idxs)):
                if block_letter(blocks[ix]) not in over: continue
                for ux in unpicked:
                    ul = block_letter(blocks[ux])
                    if ul and c[ul] < c[block_letter(blocks[ix])]:
                        idxs[oi] = ux; idxs.sort(); improved = True; break
                if improved: break
            if improved: break
        if not improved: break

    if pediatric_floor:
        def block_qnum(blk):
            m = re.match(r'\*\*Q(\d+)\.\*\*', blk[0])
            return int(m.group(1)) if m else None
        def chosen_peds():
            return sum(1 for di, idxs in enumerate(chosen) for ix in idxs
                       if block_qnum(domains[di][2][ix]) in EMT_PEDIATRIC_QNUMS)
        while chosen_peds() < 2:
            cands = []
            for di, (_h, _l, blocks, _n) in enumerate(domains):
                for ix, blk in enumerate(blocks):
                    qn = block_qnum(blk)
                    if ix not in chosen[di] and qn in EMT_PEDIATRIC_QNUMS:
                        cands.append((qn, di, ix))
            if not cands:
                break
            cands.sort()
            progressed = False
            for _qn, di, ix in cands:
                blocks = domains[di][2]
                donors = [jx for jx in chosen[di]
                          if block_qnum(blocks[jx]) not in EMT_PEDIATRIC_QNUMS]
                if not donors:
                    continue
                donors.sort(key=lambda jx: (block_letter(blocks[jx]) != block_letter(blocks[ix]), -jx))
                chosen[di].remove(donors[0])
                chosen[di].append(ix)
                chosen[di].sort()
                progressed = True
                break
            if not progressed:
                break

    out = list(head)
    for heading, slines in preamble:
        out.append(heading)
        for ln in slines:
            if ln.startswith('**Distribution:**'):
                out.append(f'**Distribution:** This free sample draws {SAMPLE_N} questions from across every domain of the full bank — {breakdown}.')
            else:
                out.append(re.sub(r'All \d+ questions in this (?:pack|bank)', f'All {SAMPLE_N} questions in this sample', ln))
    def qualify_refs(line):
        # ⚠️ VERIFY flags reference master-bank numbering; say so in the sample.
        if '⚠️' not in line:
            return line
        line = re.sub(r'Q(\d+)–Q(\d+)', r'master Q\1–Q\2', line)
        line = re.sub(r'(?<!master )Q(\d+)', r'master Q\1', line)
        return line
    counter = 0
    for di, (heading, lead, blocks, _name) in enumerate(domains):
        idxs = chosen[di]
        if not idxs:
            continue
        if heading is not None:
            out.append(heading)
        out.extend(lead)
        for ix in idxs:
            counter += 1
            blk = list(blocks[ix])
            blk[0] = re.sub(r'^\*\*Q\d+\.\*\*', f'**Q{counter}.**', blk[0])
            out.extend(blk[0:1] + [qualify_refs(ln) for ln in blk[1:]])
    for heading, slines in extras:
        out.append(heading)
        for ln in slines:
            out.append(qualify_refs(re.sub(r'You just worked \d+ original questions', f'You just worked {SAMPLE_N} original questions', ln)))
    return '\n'.join(out), counter

def inline(t):
    t = html.escape(t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'\*([^*]+)\*', r'<i>\1</i>', t)
    return t

def convert(text):
    lines = text.split('\n')
    out = []
    state = {'opts': False, 'q': False, 'qcount': 0}

    def close_opts():
        if state['opts']:
            out.append('</ul>')
            state['opts'] = False

    def close_q():
        close_opts()
        if state['q']:
            out.append('</div>')
            state['q'] = False

    for raw in lines:
        line = raw.rstrip()
        if line.startswith('- ') and re.match(r'- [A-D]\.', line):
            if not state['opts']:
                out.append('<ul class="opts-list">')
                state['opts'] = True
            out.append('<li>' + inline(line[2:]) + '</li>')
            continue
        if line.startswith('**Q') and re.match(r'\*\*Q\d+\.', line):
            close_q()
            state['qcount'] += 1
            state['q'] = True
            out.append('<div class="qblock"><p class="qtext">' + inline(line) + '</p>')
            continue
        if line.startswith('#') or line.strip() == '---':
            close_q()
        else:
            close_opts()
        if not line.strip():
            continue
        if line.strip() == '---':
            out.append('<hr>')
        elif line.startswith('### '):
            out.append('<h3>' + inline(line[4:]) + '</h3>')
        elif line.startswith('## '):
            out.append('<h2>' + inline(line[3:]) + '</h2>')
        elif line.startswith('# '):
            out.append('<h1>' + inline(line[2:]) + '</h1>')
        elif line.startswith('**Answer:'):
            out.append('<p class="qanswer">' + inline(line) + '</p>')
        elif line.startswith('**Why:**'):
            out.append('<p class="qwhy"><span class="citechip">CODE CHECK</span> ' + inline(line[len('**Why:**'):].strip()) + '</p>')
        elif line.startswith('*Citation:') or line.startswith('*Reference:'):
            out.append('<p class="qcite">' + inline(line) + '</p>')
            if state['q']:
                out.append('</div>')
                state['q'] = False
        elif line.startswith('- '):
            out.append('<p class="bullet">• ' + inline(line[2:]) + '</p>')
        else:
            out.append('<p>' + inline(line) + '</p>')
    close_q()
    return '\n'.join(out), state['qcount']

def page(title, body):
    return """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>""" + title + """ — The Prevention Desk</title>
<meta name="description" content="15 original practice questions with answer key, explanations, and citations. A free sample pack from The Prevention Desk.">
<meta name="theme-color" content="#B3271E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="stylesheet" href="styles.css">
<style>
.packwrap{max-width:820px;margin:0 auto;padding:10px 6vw 60px}
.packwrap h1{font-size:1.7rem}
.qblock{background:#fff;border:1px solid #e3ded2;border-left:5px solid #B3271E;border-radius:8px;padding:16px 20px;margin:18px 0}
.qtext{margin:0 0 8px}
.opts-list{margin:6px 0 10px 20px;padding:0}
.opts-list li{margin:3px 0}
.qanswer{color:#B3271E;font-weight:600;margin:8px 0 2px}
.qwhy{margin:2px 0;color:#22262A}
.qcite{color:#5A6570;font-size:.9rem;margin:4px 0 0}
.packbar{display:flex;gap:12px;flex-wrap:wrap;align-items:center;padding:18px 6vw 0;max-width:820px;margin:0 auto}
@media print{ .packbar,.apppromo,.tabs,.certbar,header nav{display:none} .qblock{break-inside:avoid} }
</style></head><body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<div class="apppromo"><b>📱 NEW — THE PREVENTION DESK APP</b><span>Free diagnostics, member games, and PLUS exam sims — in your pocket, works offline.</span><a href="app.html">Download the app →</a></div>
<header><div class="header-row">""" + CHIP + """<a class="brand" href="index.html" aria-label="The Prevention Desk — home" title="Back to the Station">""" + LOGO + LOGO_C + """<div class="wordmark">THE PREVENTION DESK<small>FIND IT FAST. KNOW WHY. WALK IN READY.</small></div></a>""" + CAREER + """</div>
<nav aria-label="Primary"><a href="index.html">Home</a><a href="products.html">Products</a><a href="sample-pack.html">First-Due Samples</a><a href="members.html">Membership</a><a href="games.html">Play &amp; Practice</a><a href="glossary.html">Glossary</a><a href="updates.html">The Code Watch</a><a href="advice.html">Inspector Advice</a><a href="calculators.html">Code Calculators</a><a href="faq.html">FAQ</a><a href="about.html">About</a><a href="contact.html">Contact</a></nav></header>
<nav class="tabs" aria-label="Quick links"><a href="cadet.html" class="tab">🎓 Cadet</a><a href="products.html" class="tab">🛒 Products</a><a href="qotd.html" class="tab">❓ The Daily Size-Up</a><a href="app.html" class="tab app">📱 Get the App</a><a href="profile.html" class="tab">👤 My Career</a></nav><nav class="certbar" aria-label="Certifications"><span>Certifications:</span><span class="cb-group" role="group" aria-label="Firefighter"><a class="cb-tab cb-lead gl-ff" href="ff1.html">Firefighter</a><a href="ff1.html">Firefighter 1</a><a href="ff2.html">Firefighter 2</a><a href="driver-operator.html">Driver/Operator</a></span><span class="cb-group" role="group" aria-label="Fire Inspector"><a class="cb-tab cb-lead gl-insp" href="cfi.html">Fire Inspector</a><a href="cfi.html">NFPA Certified Fire Inspector</a><a href="fi1.html">ICC Fire Inspector 1</a><a href="fi2.html">ICC Fire Inspector 2</a></span><span class="cb-group" role="group" aria-label="EMT"><a class="cb-tab cb-lead gl-emt" href="emt.html">EMT</a><a href="emt.html">NREMT / EMT</a></span><span class="cb-group" role="group" aria-label="HazMat"><a class="cb-tab cb-lead gl-haz" href="hazmat-awareness.html">HazMat</a><a href="hazmat-awareness.html">Hazmat Awareness</a><a href="hazmat-operations.html">Hazmat Operations</a></span></nav>
<main id="main-content"><div class="packbar"><a class="btn" href="sample-pack.html">← All free sample packs</a>
<button class="btn" onclick="window.print()">🖨 Print / save as PDF</button>
<span style="color:var(--slate)">Your free sample — 15 questions, answer key, and explanations.</span></div>
<div class="packwrap">
""" + body + """
</div></main>
<footer><span class="tag">Find it fast. Know why. Walk in ready.</span><br>The Prevention Desk · Original practice questions with source citations — no dumps, no recycled questions, no guaranteed-pass promises.<br><a href="profession.html">The Profession</a> · <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a><br><span style="font-size:12px">Not affiliated with ICC, NFPA, or NREMT.</span><br>© 2026 The Prevention Desk.</footer>
</body></html>
"""

for src, out_name, title in PACKS:
    src_path = SRC_DIR + src
    if not os.path.exists(src_path):
        print('SKIP (missing):', src)
        continue
    sample_text, n = build_sample(open(src_path).read(),
                                  pediatric_floor=('NREMT' in src))
    body, qc = convert(sample_text)
    # Sidecar JSON for the cert pages' playable sample (same delivered 15).
    import json as _json, bankparse as _bp, tempfile as _tf
    _slug = out_name.replace('-pack.html', '')
    with _tf.NamedTemporaryFile('w', suffix='.md', delete=False) as _f:
        _f.write(sample_text); _tmp = _f.name
    _qs = _bp.parse_master(_tmp); os.unlink(_tmp)
    assert len(_qs) == SAMPLE_N, (_slug, len(_qs))
    os.makedirs('/home/hatch/workspace/tmp-build/packdata', exist_ok=True)
    _data = [{'domain': q['domain'], 'stem': re.sub(r'^\s*⚠️\s*VERIFY\s*—\s*', '', q['stem']),
              'options': q['options'],
              'answerIndex': q['answerIndex'],
              'why': (q['explanation'] or '').split('⚠️')[0].strip(),
              'citation': (q['citation'] or '').split('⚠️')[0].rstrip('*').strip()} for q in _qs]
    open(f'/home/hatch/workspace/tmp-build/packdata/{_slug}.json', 'w').write(_json.dumps(_data, ensure_ascii=False))
    assert n == SAMPLE_N and qc == SAMPLE_N, (out_name, n, qc)
    os.makedirs(REVIEW_DIR, exist_ok=True)
    open(REVIEW_DIR + out_name, 'w').write(page(title, body))
    print('wrote review render', out_name, '| sample questions:', qc)
