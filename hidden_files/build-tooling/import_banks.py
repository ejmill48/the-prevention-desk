#!/usr/bin/env python3
"""Import the master question banks (markdown) into the webapp's content format (JSON).

Each question: id, cert, domain, subsection, stem, options, answerIndex,
explanation, citation, flagged (carries a VERIFY flag), reviewStatus.
The masters stay the source of truth until the admin review console exists;
re-running this importer refreshes the app's data from them.

reviewStatus is DERIVED FROM THE GATE RECORD (gate_record.json, beside this
script) — Foundation fix F-05, Oct 17, 2026. It is never hardcoded here and
never patched into the generated JSON: a bank's status changes only by
editing the gate record with its basis, and every import (and re-import)
reproduces the recorded distribution exactly.

The FI-II timed bank (fi2-timed.json) is imported here too, from its
canonical source — the static TBANK in files/site/timed-bank.js — so it can
never again be the one bank the regeneration leaves behind (Foundation fix
F-03). Its provenance (source, the option-order divergence, the citation
defect and its partial repair) is recorded in
hidden_files/Timed Bank Provenance - 2026-10-17.md.

EMT TEI items (Wave 2 integration, Oct 18, 2026): the EMT master's TEI
sections (Wave 1 pilots + Wave 2, all keys Eric-passed) convert through
parse_tei() into engine records (type multi/order with their key fields)
and join emt.json with continuing ids. The standard parsers (here and in
bankparse.py) deliberately never see them: QOTD's pool and the static
sample draw are single-answer surfaces.
"""
import json, os, re

SRC = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/sample-pack/'
OUT = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/webapp/data/questions/'
os.makedirs(OUT, exist_ok=True)

GATE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                   'gate_record.json')))

def _plain(t):
    """Unwrap markdown emphasis for the shipped JSON (F-GAME S4-4): every
    surface renders bank text as plain text, so **bold** / *italic* markers
    authored in the masters would print literally. Masters keep their
    formatting; the shipped data carries the words only."""
    if not isinstance(t, str):
        return t
    t = re.sub(r'\*\*([^*]+)\*\*', r'\1', t)
    t = re.sub(r'\*(\S(?:[^*]*\S)?)\*', r'\1', t)
    return t

def _plain_item(q):
    for k in ('stem', 'explanation'):
        if k in q:
            q[k] = _plain(q[k])
    if isinstance(q.get('options'), list):
        q['options'] = [_plain(o) for o in q['options']]
    return q

def status_for(bank):
    """The reviewStatus the gate record assigns this bank ('pending' if the
    record does not name it)."""
    return GATE.get('banks', {}).get(bank, {}).get(
        'reviewStatus', GATE.get('default', 'pending'))

BANKS = {
    'fi2': 'Free Sample Pack v1 - DRAFT.md',
    'fi1': 'Free Sample Pack FI-I v1 - DRAFT.md',
    'cfi': 'Free Sample Pack NFPA CFI-I v1 - DRAFT.md',
    'ff1': 'Free Sample Pack Firefighter I v1 - DRAFT.md',
    'ff2': 'Free Sample Pack Firefighter II v1 - DRAFT.md',
    'emt': 'Free Sample Pack NREMT EMT v1 - DRAFT.md',
}

def clean_domain(h):
    h = re.sub(r'^Domain \d+ — ', '', h)
    h = re.sub(r'\s*\(\d+ questions\)$', '', h)
    return h.strip()

def parse_tei(lines):
    """TEI conversion pass (Wave 2 integration, Oct 18, 2026).

    The EMT master keeps its technology-enhanced items in their own
    sections in authoring form (W1-/W2- numbered): ordering items carry
    numbered steps in the stem plus lettered sequence options; multi-select
    items carry 5-6 options and a letter-set answer line. This converts
    each block to the TEI engine's record shape (lib/tei.ts):
      - order: options = the numbered steps; correctOrder = the keyed
        sequence as 0-based indices; the stem keeps its scenario lead-in
        and its closing question with the "which option" scaffolding
        replaced by the engine's instruction ("Put the steps in the
        correct order ...").
      - multi: options as authored; answerIndices = the keyed set.
    Keys come from the master alone — every TEI key in the EMT bank was
    passed explicitly by Eric (Wave 1 in the Desk Packet, Oct 17, 2026;
    Wave 2 keys + the W2-15 FBAO ruling the same evening)."""
    items, cur = [], None
    def flush():
        nonlocal cur
        if cur:
            items.append(cur)
            cur = None
    for ln in lines:
        m = re.match(r'\*\*(W[12]-\d+)\.\*\*\s*(.*)', ln)
        if m:
            flush()
            cur = {'wid': m.group(1), 'head': m.group(2), 'options': [],
                   'raw': [ln]}
        elif ln.startswith('## '):
            flush()
        elif cur is not None:
            cur['raw'].append(ln)
            mo = re.match(r'- ([A-F])\.\s*(.*)', ln)
            if mo:
                cur['options'].append(mo.group(2).strip())
            elif ln.startswith('**Answer:'):
                cur['answer'] = ln.split('**Answer:')[1].strip().rstrip('*').strip()
            elif ln.startswith('**Why:**'):
                cur['explanation'] = ln.split('**Why:**')[1].strip()
            elif ln.startswith('*Reference:'):
                cur['citation'] = re.sub(r'^\*Reference:\s*', '', ln).rstrip('*').strip()
            elif ln.startswith('*Current-plan domain:'):
                md = re.match(r'\*Current-plan domain:\s*(.+?)\.\*\s*$', ln)
                if md:
                    cur['domain'] = md.group(1).strip()
    flush()
    out = []
    for it in items:
        header_line = it['raw'][0]
        raw = '\n'.join(it.pop('raw'))
        assert '⚠️' not in raw and 'VERIFY' not in raw, it['wid']
        head = re.sub(r'^\*\[[^\]]*\]\*\s*', '', it['head'])
        if '(multi-select)' in header_line:
            letters = [c.strip() for c in it['answer'].split(',')]
            key = sorted('ABCDEF'.index(c) for c in letters)
            out.append({'domain': it['domain'], 'stem': head,
                        'options': it['options'], 'answerIndex': -1,
                        'explanation': it['explanation'],
                        'citation': it.get('citation'), 'type': 'multi',
                        'answerIndices': key})
        elif '(ordering)' in header_line:
            tail_at = head.index('Which option gives the correct')
            steps_at = head.index('(1)')
            region = head[steps_at:tail_at]
            steps = [s.strip() for _n, s in re.findall(
                r'\((\d+)\)\s*(.+?)(?=\s*\(\d+\)\s*|$)', region, re.S)]
            letter = it['answer'].split(' ')[0]
            seq_txt = it['options']['ABCDEF'.index(letter)]
            seq = [int(x) - 1 for x in re.findall(r'\d+', seq_txt)]
            spelled = re.search(r'correct sequence:\s*([\d\s→]+)', it['answer'])
            if spelled:
                assert [int(x) - 1 for x in re.findall(r'\d+', spelled.group(1))] == seq, it['wid']
            assert sorted(seq) == list(range(len(steps))), it['wid']
            lead = re.sub(r'\s*(Numbered steps:|the numbered steps are [^:]*:)\s*$',
                          '', head[:steps_at]).strip()
            tail = head[tail_at:]
            tail = tail.replace('Which option gives the correct',
                                'Put the steps in the correct', 1)
            stem = (lead + ' ' + tail).strip() if lead else tail
            out.append({'domain': it['domain'], 'stem': stem,
                        'options': steps, 'answerIndex': -1,
                        'explanation': it['explanation'],
                        'citation': it.get('citation'), 'type': 'order',
                        'correctOrder': seq})
        else:
            raise AssertionError(f"unrecognized TEI block {it['wid']}")
    return out

total = 0
for cert, fname in BANKS.items():
    lines = open(SRC + fname).read().split('\n')
    domain, subsection, qs, cur = None, None, [], None
    def flush():
        global cur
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
                   'stem': re.sub(r'^\*\*Q\d+\.\*\*\s*', '', ln).strip(),
                   'options': [], 'raw': [ln]}
        elif cur is not None:
            cur['raw'].append(ln)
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
                # Per-question domain label (remapped EMT bank) beats the
                # section heading — same rule as bankparse.parse_master.
                m = re.match(r'\*Current-plan domain:\s*(.+?)\.\*\s*$', ln)
                if m:
                    cur['domain'] = m.group(1).strip()
    flush()
    out = []
    for i, q in enumerate(qs, 1):
        raw = '\n'.join(q.pop('raw'))
        q['id'] = f'{cert}-{i:03d}'
        q['cert'] = cert
        q['flagged'] = '⚠️' in raw or 'VERIFY' in raw
        q['reviewStatus'] = status_for(cert)
        q.setdefault('citation', None)
        out.append({k: q[k] for k in ['id', 'cert', 'domain', 'subsection', 'stem', 'options',
                                      'answerIndex', 'explanation', 'citation', 'flagged', 'reviewStatus']})
    if cert == 'emt':
        # TEI items (Wave 2 integration, Oct 18, 2026): the master's TEI
        # sections convert through parse_tei and join the bank with
        # continuing ids, in master order (Wave 1 pilots, then Wave 2).
        for j, tq in enumerate(parse_tei(lines), start=len(out) + 1):
            rec = {'id': f'emt-{j:03d}', 'cert': 'emt', 'domain': tq['domain'],
                   'subsection': None, 'stem': tq['stem'], 'options': tq['options'],
                   'answerIndex': -1, 'explanation': tq['explanation'],
                   'citation': tq['citation'], 'flagged': False,
                   'reviewStatus': status_for('emt'), 'type': tq['type']}
            if tq['type'] == 'multi':
                rec['answerIndices'] = tq['answerIndices']
            else:
                rec['correctOrder'] = tq['correctOrder']
            out.append(rec)
    if cert == 'emt':
        # Provenance (Standards Provenance Audit F-9, Oct 18, 2026): the
        # bank's domains ARE the current NREMT test-plan domains, but no item
        # named the plan. The plan now rides as record metadata on every EMT
        # item; the item's test-plan domain is its own (remapped) domain
        # field, so the two can never drift apart.
        for q in out:
            q['testPlan'] = 'NREMT EMT Test Plan'
    out = [_plain_item(q) for q in out]
    json.dump(out, open(OUT + cert + '.json', 'w'), indent=1, ensure_ascii=False)
    total += len(out)
    print(cert, len(out), 'questions | flagged:', sum(1 for q in out if q['flagged']),
          '| domains:', len(set(q['domain'] for q in out)))

# --- FI-II timed bank (Foundation fix F-03, Oct 17, 2026) -------------------
# Canonical source: the static TBANK (files/site/timed-bank.js; the identical
# copy in files/app/bank.js is the same dataset). Canonical option order is
# TBANK's order (answer balance 13/13/12/12, guarded by qa.py) — the webapp
# copy's unrecorded reshuffle is retired here. Citations are split out of the
# TBANK note string where the note carries a code reference; where it carries
# none, citation stays null (never invented — completion is SME authoring
# under Eric's accuracy gate; see the provenance record).
TBANK_SRC = ('/home/hatch/workspace/goals/side-business-red-tag-prep-exam-'
             'products/files/site/timed-bank.js')

def _norm_cite(ref):
    ref = ref.strip().rstrip('.')
    if re.match(r'^(IFC|IBC|IEBC)\b', ref):
        return '2021 ' + ref  # the FI-II bank's governing editions
    return ref

def split_timed_note(n):
    """(explanation, citation|None) for one TBANK note string."""
    m = re.match(r'^(.*?)\s+—\s+((?:20\d\d\s+)?(?:IFC|IBC|NFPA\s+\d+).*)$', n)
    if m and ('§' in m.group(2) or 'Table' in m.group(2)):
        return m.group(1).strip() + '.', _norm_cite(m.group(2))
    # Family-level citations (Wave 1B drafts, integrated Oct 18, 2026 under
    # Eric's delegation): chapter-form and NFPA-standard suffixes whose
    # governing text honestly states no § pinpoint — cited at the level the
    # draft states, never narrowed to an invented sub-section.
    m = re.match(r'^(.*?)\s+—\s+((?:20\d\d\s+)?(?:IFC|IBC)\s+Ch\.\s*\d+.*)$', n)
    if m:
        return m.group(1).strip() + '.', _norm_cite(m.group(2))
    m = re.match(r'^(.*?)\s+—\s+(NFPA\s+\d+.*)$', n)
    if m:
        return m.group(1).strip() + '.', _norm_cite(m.group(2))
    # Teaching-layer citations (Provenance fix F-1, Oct 18, 2026): items whose
    # governing layer is honestly the ICC-listed study text (administration /
    # procedure / ethics material with no code pinpoint) carry an IFSTA tail,
    # cited at exactly the level the note states — never narrowed, never null.
    m = re.match(r'^(.*?)\s+—\s+(IFSTA,?\s+Fire Inspection and Code Enforcement.*)$', n)
    if m:
        return m.group(1).strip() + '.', m.group(2).strip().rstrip('.')
    m = re.match(r'^((?:20\d\d\s+)?(?:IFC|IBC)\s+§[\d.]+)\.$', n)
    if m:
        return n, _norm_cite(m.group(1))
    m = re.match(r'^Chapter\s+(\d+)(\s+covers\s+.+)?\.$', n)
    if m:
        return n, f'2021 IFC Ch. {m.group(1)}'
    m = re.search(r'\b(IFC|IBC)\s+§([\d.]+)', n)
    if m:
        return n, _norm_cite(f'{m.group(1)} §{m.group(2)}')
    m = re.search(r'\b(IFC|IBC)\s+Table\s+([\d.]+)', n)
    if m:
        return n, _norm_cite(f'{m.group(1)} Table {m.group(2)}')
    m = re.search(r'\bIFC\s+Chapter\s+(\d+)', n)
    if m:
        return n, f'2021 IFC Ch. {m.group(1)}'
    m = re.search(r'\bChapter\s+(\d+)\s+covers\b', n)
    if m:
        return n, f'2021 IFC Ch. {m.group(1)}'
    return n, None

_tb_src = open(TBANK_SRC).read()
TBANK = json.loads(_tb_src.replace('const TBANK = ', '').rstrip().rstrip(';'))
timed = []
for i, q in enumerate(TBANK, 1):
    explanation, citation = split_timed_note(q['n'])
    timed.append({
        'id': f'fi2-timed-{i:03d}', 'cert': 'fi2', 'domain': q['d'],
        'subsection': None, 'stem': q['q'], 'options': q['o'],
        'answerIndex': q['a'], 'explanation': explanation,
        'citation': citation, 'flagged': False,
        'reviewStatus': status_for('fi2-timed'), 'source': 'timed-bank'})
json.dump(timed, open(OUT + 'fi2-timed.json', 'w'), indent=1, ensure_ascii=False)
print('fi2-timed', len(timed), 'questions | citations split:',
      sum(1 for q in timed if q['citation']), '/', len(timed))
print('TOTAL bank questions:', total, '+ timed:', len(timed))
