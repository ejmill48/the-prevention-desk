"""Bake-time tier scrub — Grand Audit L3-01 fix (Oct 18, 2026).

THE DEFECT (Lane 3, S1): the static bake copied files/site/ wholesale into
every tier view, so the visitor and member views carried the full PLUS
game datasets — with answer keys — as plaintext bytes under display:none
gates: the Lookup Racer set (RQ), both crossword data objects (CW/CW2),
the Word Search bank (WSBANK IIFE), the timed bank (timed-bank.js =
TBANK, the PLUS Exam Sim bank), the member flashcard decks (FC_DECKS,
visitor view), and the PLUS QOTD archive answers baked into
qotd-archive.html cards. Anyone with the preview ZIP (or, later, view
source) held the paid content without paying.

THE DISCIPLINE (mirrors F-08 / the app vault's envelope split): a tier's
bytes carry only the datasets at or below that tier.
  - PLUS datasets (RQ, CW, CW2, WSBANK, TBANK, archive answers):
    stubbed/removed in visitor + member views.
  - MEMBER datasets (VQ Spot the Violation, MQ Mini-Exam, TQ track
    games, FC_DECKS decks): stubbed in the visitor view only. TBANK
    stays in the MEMBER view — the Member Sprint (data-lock="member")
    draws from it, the same ruling that put TBANK in the app vault's
    MEMBER envelope (F3 correction pass).
  - The PLUS view is never scrubbed. The files/site SOURCES keep the
    full datasets (dev sources, never hosted — F2 containment).

FAIL-CLOSED: every pattern must match exactly once and every census
marker must read 0 after the scrub, or the build stops. The sources are
hand-maintained/generator-refreshed; if a dataset's shape changes, this
scrub fails loudly at bake time instead of silently leaking.
"""
import json
import re

EMPTY_CW = '{"size":0,"grid":[],"across":[],"down":[],"nums":{}}'
EMPTY_TQ = ('{F2:{qs:[]},F1:{qs:[]},FF1:{qs:[]},FF2:{qs:[]},'
            'CFI:{qs:[]},EMT:{qs:[]}}')

# Census markers: serialization-specific fragments of the real datasets.
M_CW = '".VENTILATION..I..."'
M_CW2 = 'const CW2 = {"size": 18'
M_RQ = '{"t":"Portable fire extinguishers'
M_VQ = '{"s":"A restaurant kitchen, 5:40 PM'
M_MQ = '"q":"After hot work ends, the fire watch must remain for at least:"'
M_TQ = ('"q": "Under the 2021 IFC, a fire watch must remain in place '
        'after hot work ends for:"')
M_WS = 'const WSBANK='
M_FC = '"fi2": {"name": "ICC Fire Inspector II"'
M_TB = '"q":"After hot work ends, the fire watch must remain at least:"'
M_ARCHIVE = '<b>Answer:'


def _fail(msg):
    raise SystemExit(f'tier scrub: {msg} — build stopped')


def _json_span(text, marker):
    """(start, end) of the strict-JSON value right after `marker`."""
    i = text.find(marker)
    if i < 0:
        _fail(f'marker not found: {marker[:40]!r}')
    start = i + len(marker)
    try:
        _, end = json.JSONDecoder().raw_decode(text, start)
    except json.JSONDecodeError as e:
        _fail(f'JSON span after {marker[:40]!r} did not parse: {e}')
    return start, end


def _stub_json(text, marker, stub, label):
    s, e = _json_span(text, marker)
    return text[:s] + stub + text[e:]


def _census(text, markers, label):
    for m in markers:
        n = text.count(m)
        if n != 0:
            _fail(f'{label}: census marker still present x{n}: {m[:50]!r}')


def scrub_games(text, tier):
    """games.html: PLUS sets out of visitor+member; MEMBER sets out of
    visitor. Load-time consumers (crossword builders, the word-search
    IIFE) get inert stubs / full removal so the page still parses and
    the member games still run in the tiers that own them."""
    if tier in ('visitor', 'member'):
        text = _stub_json(text, 'const CW = ', EMPTY_CW, 'CW')
        text = _stub_json(text, 'const CW2 = ', EMPTY_CW, 'CW2')
        text = _stub_json(text, 'const RQ=', '[]', 'RQ')
        # Word Search: remove the whole IIFE (it builds at load time).
        start = text.find('(function(){const WSBANK=')
        if start < 0:
            _fail('WSBANK IIFE start not found')
        if text.count('})();') != 1:
            _fail('expected exactly one })(); in games.html')
        end = text.find('})();', start) + len('})();')
        text = (text[:start]
                + '/* Word Search (PLUS): the word bank ships in the PLUS '
                  'view and the app vault only — Audit L3-01. */'
                + text[end:])
        _census(text, [M_CW, M_CW2, M_RQ, M_WS], f'games.html/{tier} PLUS')
    if tier == 'visitor':
        text = _stub_json(text, 'const VQ=', '[]', 'VQ')
        text = _stub_json(text, 'const MQ=', '[]', 'MQ')
        # TQ is a JS literal (unquoted keys): span to its closing before
        # the following `const tqState` anchor.
        pat = re.compile(r'const TQ=\{.*?\};(?=\nconst tqState)', re.S)
        text, n = pat.subn('const TQ=' + EMPTY_TQ + ';', text, count=1)
        if n != 1:
            _fail(f'TQ span matched {n}x (expected 1)')
        _census(text, [M_VQ, M_MQ, M_TQ], 'games.html/visitor MEMBER')
    return text


def scrub_flashcards(text, tier):
    if tier == 'visitor':
        text = _stub_json(text, 'var FC_DECKS=', '{}', 'FC_DECKS')
        _census(text, [M_FC], 'flashcards.html/visitor')
    return text


def scrub_timed_bank(text, tier):
    if tier == 'visitor':
        if M_TB not in text:
            _fail('timed-bank.js: TBANK marker absent before scrub')
        return ('/* Timed bank (Exam System Sprint + PLUS Exam Sim): the '
                'questions ship in the member/plus views and the app '
                'vault only — Audit L3-01. */\nconst TBANK=[];\n')
    return text


def scrub_archive(text, tier):
    """qotd-archive.html: PLUS answers sit in <div data-lock="plus">
    wrappers. Empty the .live contents in visitor+member views; the
    wrapper stays so view_template.js renders the lock note."""
    if tier in ('visitor', 'member'):
        pat = re.compile(
            r'(<div data-lock="plus"><div class="live">).*?(</div></div>)',
            re.S)
        text, n = pat.subn(r'\1\2', text)
        if n < 1:
            _fail('qotd-archive.html: no data-lock="plus" cards found')
        _census(text, [M_ARCHIVE], f'qotd-archive.html/{tier}')
    return text


M_LAB_MEMBER = '"Heat sensor label"'
M_LAB_PLUS = '"PASS device"'
LAB_STUB = '{"packs":[],"circuits":[],"radios":[],"heartGate":""}'

M_PRAC_MEMBER = '"Recognition, Identification, and Notification"'
M_PRAC_PLUS = '"Initiate Protective Actions"'
PRAC_STUB = '{"sheets":[],"drills":[]}'


def scrub_lab_data(text, tier):
    """lab-data.js (Wave L1, Oct 18, 2026): LABDATA = {"member": ..., "plus": ...}
    as one strict-JSON object (gen_lab.py). A tier's bytes carry only its own
    Lab slice: PLUS slice stubbed out of visitor+member, member slice stubbed
    out of visitor. Fail-closed with a post-scrub census, like every scrub
    here. The PLUS view is never scrubbed (dispatcher returns early)."""
    start = text.find('const LABDATA = ')
    if start < 0:
        _fail('lab-data.js: LABDATA marker not found')
    vstart = start + len('const LABDATA = ')
    try:
        data, vend = json.JSONDecoder().raw_decode(text, vstart)
    except json.JSONDecodeError as e:
        _fail(f'lab-data.js: LABDATA did not parse: {e}')
    if tier in ('visitor', 'member'):
        data['plus'] = json.loads(LAB_STUB)
    if tier == 'visitor':
        data['member'] = json.loads(LAB_STUB)
    out = text[:vstart] + json.dumps(data, ensure_ascii=False,
                                     separators=(',', ':')) + text[vend:]
    if tier == 'member':
        _census(out, [M_LAB_PLUS], 'lab-data.js/member PLUS')
    if tier == 'visitor':
        _census(out, [M_LAB_MEMBER, M_LAB_PLUS], 'lab-data.js/visitor')
    return out


def scrub_practicals_data(text, tier):
    """practicals-data.js (PR-1, Oct 18, 2026): PRACDATA = {"member": ...,
    "plus": ...} as one strict-JSON object (gen_practicals.py). A tier's
    bytes carry only its own Practicals slice: PLUS slice stubbed out of
    visitor+member, member slice stubbed out of visitor - the same law as
    lab-data.js. Fail-closed with a post-scrub census. The PLUS view is
    never scrubbed (dispatcher returns early)."""
    start = text.find('const PRACDATA = ')
    if start < 0:
        _fail('practicals-data.js: PRACDATA marker not found')
    vstart = start + len('const PRACDATA = ')
    try:
        data, vend = json.JSONDecoder().raw_decode(text, vstart)
    except json.JSONDecodeError as e:
        _fail(f'practicals-data.js: PRACDATA did not parse: {e}')
    if tier in ('visitor', 'member'):
        data['plus'] = json.loads(PRAC_STUB)
    if tier == 'visitor':
        data['member'] = json.loads(PRAC_STUB)
    out = text[:vstart] + json.dumps(data, ensure_ascii=False,
                                     separators=(',', ':')) + text[vend:]
    if tier == 'member':
        _census(out, [M_PRAC_PLUS], 'practicals-data.js/member PLUS')
    if tier == 'visitor':
        _census(out, [M_PRAC_MEMBER, M_PRAC_PLUS], 'practicals-data.js/visitor')
    return out


def _div_span_end(text, start):
    """Index just past the </div> matching the <div ...> at `start`.
    Depth-counted, so nested divs inside the span are handled."""
    depth = 0
    for m in re.finditer(r'<div\b[^>]*>|</div>', text[start:]):
        if m.group(0).startswith('</'):
            depth -= 1
            if depth == 0:
                return start + m.end()
        else:
            depth += 1
    _fail('unbalanced <div> nesting while scrubbing page bodies')


def _empty_live_spans(inner):
    """Replace every <div class="live">...</div> span in `inner` with
    the empty shell. Returns (new_text, replacements)."""
    pat = re.compile(r'<div\s+class="live">')
    out, cursor, n = [], 0, 0
    while True:
        m = pat.search(inner, cursor)
        if not m:
            out.append(inner[cursor:])
            break
        span_end = _div_span_end(inner, m.start())
        out.append(inner[cursor:m.start()])
        out.append('<div class="live"></div>')
        n += 1
        cursor = span_end
    return ''.join(out), n


MEMBER_LOCK_NOTE = ('<p class="locknote">\U0001f512 Members only — become a member '
    '(free, just your email) to unlock this. Members get the limited games, '
    'the flashcard decks, the code calculators, and a library for their '
    'free 15-question packs.</p>'
    '<a class="btn joinbtn" href="profile.html">Join free</a>')


def _empty_member_live(text, label):
    """Empty the .live bodies inside every data-lock="member" wrapper.
    The wrapper + its heading/teaser chrome stay (view.js hangs the lock
    note + Join free button on the wrapper, exactly as it does today);
    only the member body bytes go."""
    pat = re.compile(r'<div\b[^>]*\bdata-lock="member"[^>]*>')
    out, cursor, emptied = [], 0, 0
    while True:
        m = pat.search(text, cursor)
        if not m:
            out.append(text[cursor:])
            break
        span_end = _div_span_end(text, m.start())
        inner, n = _empty_live_spans(text[m.end():span_end - len('</div>')])
        emptied += n
        out.append(text[cursor:m.end()])
        out.append(inner)
        if n:
            # F-06 (Site Review, Oct 18, 2026): the visitor bake carries the
            # lock note + Join free door IN THE BYTES (mirroring view.js
            # NOTES.member.visitor + the C1 button) — a no-JS reader meets a
            # closed door with its reason, not a blank card. view.js skips
            # its runtime append when a .locknote is already present.
            out.append(MEMBER_LOCK_NOTE)
        out.append('</div>')
        cursor = span_end
    if emptied < 1:
        _fail(f'{label}: no member-locked .live body found — shape changed')
    return ''.join(out)


M_GLOSS = '<h3>Occupant Load</h3>'
M_PLAN = '<h3>Week 2 — Systems'
M_CALC = 'id="ext-haz"'
PAGE_BODY_MARKERS = {
    'glossary.html': M_GLOSS,
    'study-plan.html': M_PLAN,
    'calculators.html': M_CALC,
}


def scrub_page_bodies(text, tier, name):
    """Member-tier page BODIES in the visitor bake (Tier Funnel B2,
    Oct 18, 2026). tier_scrub's dataset discipline left one residual:
    the glossary definitions (Eric's member-lock ruling, explicit),
    the study plan's Weeks 2–8 body, and the calculator forms shipped
    inside the visitor view's bytes under display locks. Display-hidden
    is not scrubbed — the visitor bake must not carry the bytes at all.
    Visitor tier only; member + plus views keep their bodies untouched.
    Fail-closed both ways: the census marker must be present before the
    scrub (shape drift fails loudly) and absent after it."""
    if tier != 'visitor':
        return text
    marker = PAGE_BODY_MARKERS[name]
    if marker not in text:
        _fail(f'{name}: pre-scrub census marker absent: {marker[:40]!r}')
    text = _empty_member_live(text, name)
    _census(text, [marker], f'{name}/visitor member body')
    return text


M_MISSION = 'id="homemission"'
M_MISSION_H = "Today's Mission — about 10 minutes"


def scrub_home(text, tier):
    """index.html: Today's Mission is a member surface (Homepage Build,
    Oct 18, 2026). The visitor bake must not carry the section at all —
    the visitor page stops explaining a retention tool to people who
    have not joined. Member + PLUS views keep the section untouched.
    The homepage's inline mission script guards on the element's
    absence, so the removal is inert there. Fail-closed both ways: the
    markers must be present before the scrub (shape drift fails loudly)
    and absent after it."""
    if M_MISSION not in text or M_MISSION_H not in text:
        _fail('index.html: mission markers absent before scrub — shape changed')
    if tier != 'visitor':
        return text
    i = text.find(M_MISSION)
    start = text.rfind('<section', 0, i)
    end = text.find('</section>', i)
    if start < 0 or end < 0:
        _fail('index.html: mission section span not found')
    text = text[:start] + text[end + len('</section>'):]
    _census(text, [M_MISSION, M_MISSION_H], 'index.html/visitor mission')
    return text


# --- The Daily Board (NGR-01, Gold Games W1, Oct 19, 2026) -----------------
# dailyboard-data.js carries the full 10-board bank per cert + starters.
# Tier discipline (G1): today's board + starter = member; the archive
# (every other board day) = PLUS. So the member bake keeps, per cert, only
# today's board (at its true rotation index; the other slots become null —
# the engine's PLUS gate means a member never asks for them) plus the full
# starter; the visitor bake stubs the dataset out entirely. Fail-closed
# with a census, like every scrub above.
M_DB = 'Class A fires burn ordinary solid combustibles'

def scrub_dailyboard_data(text, tier):
    import datetime
    s, e = _json_span(text, 'const DAILYBOARD = ')
    try:
        data = json.loads(text[s:e])
    except json.JSONDecodeError as ex:
        _fail(f'dailyboard-data.js: DAILYBOARD did not parse: {ex}')
    if tier == 'visitor':
        out = {'epoch': data['epoch'], 'step': data['step'],
               'order': data['order'], 'certs': {}}
        new = text[:s] + json.dumps(out, ensure_ascii=False) + text[e:]
        _census(new, [M_DB], 'dailyboard-data.js/visitor')
        return new
    if tier == 'member':
        day = datetime.datetime.now(datetime.timezone.utc).toordinal() - 719163
        for cert, c in data['certs'].items():
            n = len(c['boards'])
            idx = ((day - data['epoch']) * data['step']) % n
            c['boards'] = [b if i == idx else None for i, b in enumerate(c['boards'])]
        new = text[:s] + json.dumps(data, ensure_ascii=False) + text[e:]
        # proof: per cert exactly one non-null board survived the trim
        chk = json.loads(new[new.find('const DAILYBOARD = ') + len('const DAILYBOARD = '):].rstrip().rstrip(';'))
        for cert, c in chk['certs'].items():
            kept = [b for b in c['boards'] if b is not None]
            if len(kept) != 1:
                _fail(f'dailyboard-data.js/member: cert {cert} kept {len(kept)} boards, need exactly 1 (today)')
        return new
    return text


# --- The Why Round (NGR-04, Gold Games W3, Oct 19, 2026) ------------------
# whyround-data.js carries the 12 covered EMT items with their full bank
# payload (stem/options/key/explanation) plus the authored tiles. Tier
# discipline: the study set is member content, and the in-flow why step on
# the EMT sample page rides the same data — so the visitor bake stubs the
# dataset out entirely (a visitor's sample flow is byte-equivalent to the
# pre-W3 flow) and member/PLUS keep the full set. Fail-closed, census-checked.
M_WR = 'Nitroglycerin dilates blood vessels'

def scrub_whyround_data(text, tier):
    if tier != 'visitor':
        return text
    s, e = _json_span(text, 'const WHYROUND = ')
    try:
        json.loads(text[s:e])
    except json.JSONDecodeError as ex:
        _fail(f'whyround-data.js: WHYROUND did not parse: {ex}')
    out = {'order': [], 'items': {}, 'byStem': {}}
    new = text[:s] + json.dumps(out, ensure_ascii=False) + text[e:]
    _census(new, [M_WR], 'whyround-data.js/visitor')
    return new



# --- Watch Me First (NGR-03, Gold Games W4, Oct 19, 2026) ----------------
# watchme-data.js carries both authored replay scripts in full (steps,
# freeze keys, catches). Tier discipline: the replays are member content,
# so the visitor bake stubs the dataset out entirely and member/PLUS keep
# the full scripts. Fail-closed, census-checked.
M_WM = 'A cannula won\u2019t move air for him'

def scrub_watchme_data(text, tier):
    if tier != 'visitor':
        return text
    s, e = _json_span(text, 'const WATCHME = ')
    try:
        json.loads(text[s:e])
    except json.JSONDecodeError as ex:
        _fail(f'watchme-data.js: WATCHME did not parse: {ex}')
    out = {'order': [], 'scripts': {}}
    new = text[:s] + json.dumps(out, ensure_ascii=False) + text[e:]
    _census(new, [M_WM], 'watchme-data.js/visitor')
    return new

# --- Walk the Path (GEN2-1 Egress Path measurement mode, Gold Games W5) --
# walkpath-data.js carries all three authored scenarios in full (diagrams,
# segment lengths, stem givens). Tier discipline: the traces are member
# content, so the visitor bake stubs the dataset out entirely and
# member/PLUS keep the full scenarios. Fail-closed, census-checked.
M_WP = 'Mercantile + stockroom'

def scrub_walkpath_data(text, tier):
    if tier != 'visitor':
        return text
    s, e = _json_span(text, 'const WALKPATH = ')
    try:
        json.loads(text[s:e])
    except json.JSONDecodeError as ex:
        _fail(f'walkpath-data.js: WALKPATH did not parse: {ex}')
    out = {'order': [], 'orientation': None, 'scenarios': {}}
    new = text[:s] + json.dumps(out, ensure_ascii=False) + text[e:]
    _census(new, [M_WP], 'walkpath-data.js/visitor')
    return new


def scrub_tier_file(name, text, tier):
    if tier == 'plus':
        return text
    if name == 'index.html':
        return scrub_home(text, tier)
    if name in PAGE_BODY_MARKERS:
        return scrub_page_bodies(text, tier, name)
    if name == 'games.html':
        return scrub_games(text, tier)
    if name == 'flashcards.html':
        return scrub_flashcards(text, tier)
    if name == 'timed-bank.js':
        return scrub_timed_bank(text, tier)
    if name == 'qotd-archive.html':
        return scrub_archive(text, tier)
    if name == 'lab-data.js':
        return scrub_lab_data(text, tier)
    if name == 'practicals-data.js':
        return scrub_practicals_data(text, tier)
    if name == 'dailyboard-data.js':
        return scrub_dailyboard_data(text, tier)
    if name == 'whyround-data.js':
        return scrub_whyround_data(text, tier)
    if name == 'watchme-data.js':
        return scrub_watchme_data(text, tier)
    if name == 'walkpath-data.js':
        return scrub_walkpath_data(text, tier)
    return text
