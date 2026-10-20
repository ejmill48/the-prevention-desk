#!/usr/bin/env python3
"""Full-site QA: link integrity, script syntax, tag balance, pack completeness."""
import glob, os, re, subprocess, sys

SITE = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/'
# The six pack review renders live OUTSIDE the deployable tree since
# Sweep #2 L2-01/L2-02 (build_pack.py writes them here). The pack
# completeness/balance gates below read them from the review dir so
# the checks keep their teeth without the pages shipping.
PACKDIR = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/pack-review/'
pages = sorted(glob.glob(SITE + '*.html'))
problems = []

def check(cond, msg):
    if not cond:
        problems.append(msg)

ids_cache = {}
def _object_keys(s, name):
    """Depth-1 keys of the object literal assigned to NAME in s, or None.

    String/template contents are skipped while scanning, so braces inside
    copy never move the depth. Returns None when the assignment or its
    closing brace cannot be found (callers then derive nothing).
    """
    m = re.search(r'(?:const\s+|let\s+|var\s+)?' + re.escape(name) + r'\s*=\s*\{', s)
    if not m:
        return None
    i = m.end()
    depth, keys, n = 1, [], len(s)
    while i < n and depth >= 1:
        c = s[i]
        if c in '"\'`':
            q = c
            j = i + 1
            buf = []
            while j < n and s[j] != q:
                if s[j] == '\\':
                    j += 1
                    if j < n:
                        buf.append(s[j])
                else:
                    buf.append(s[j])
                j += 1
            if depth == 1 and q != '`':
                k = j + 1
                while k < n and s[k] in ' \t\r\n':
                    k += 1
                if k < n and s[k] == ':':
                    keys.append(''.join(buf))
            i = j + 1
            continue
        if depth == 1 and (c.isalpha() or c in '_$'):
            j = i
            while j < n and (s[j].isalnum() or s[j] in '_$'):
                j += 1
            k = j
            while k < n and s[k] in ' \t\r\n':
                k += 1
            if k < n and s[k] == ':':
                keys.append(s[i:j])
            i = j
            continue
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
        i += 1
    return keys if depth == 0 else None

def runtime_ids(s):
    """Ids a page generates from its OWN inline data at render time.

    Anchor integrity (P13) is judged on the rendered page. Pages like
    buy.html render data-driven sections client-side: section ids are built
    by a template  id="PRE'+VAR+'POST"  inside a renderer function, applied
    to every key of an object literal the same file iterates via
    Object.keys(NAME).map(renderer) (or an inline map/forEach callback, or
    a for-in/of over the keys). Derive exactly {PRE + key + POST} for those
    keys - and nothing else. If the template, the iteration, or the data
    object cannot ALL be found in the file, derive nothing: the check fails
    closed and the static flags stand.
    (Reconciliation of the 5 buy.html #item-* flags, Oct 19, 2026: the
    doors resolve in the rendered DOM - proven by headless-CDP drive - the
    static id census simply could not see runtime ids. See the Expedited
    Redeploy record.)
    """
    out = set()
    templates = [(m.start(), m.group(1), m.group(2), m.group(3)) for m in
                 re.finditer(r'id="([^"\']*)\'\s*\+\s*([A-Za-z_$][\w$]*)\s*\+\s*\'([^"\']*)"', s)]
    if not templates:
        return out
    # Function definitions: name -> (first param, body start, body end).
    funcs = {}
    for m in re.finditer(r'function\s+([A-Za-z_$][\w$]*)\s*\(\s*([A-Za-z_$][\w$]*)', s):
        b = s.find('{', m.end())
        if b < 0:
            continue
        depth, i, n = 0, b, len(s)
        while i < n:
            c = s[i]
            if c in '"\'`':
                q = c
                i += 1
                while i < n and s[i] != q:
                    if s[i] == '\\':
                        i += 1
                    i += 1
            elif c == '{':
                depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0:
                    break
            i += 1
        funcs[m.group(1)] = (m.group(2), b, i)
    for pos, pre, var, post in templates:
        v = re.escape(var)
        names = set()
        for m in re.finditer(r'Object\.keys\(\s*([A-Za-z_$][\w$]*)\s*\)\s*\.\s*(?:map|forEach)\s*\(', s):
            data_name = m.group(1)
            cm = re.match(r'\s*([A-Za-z_$][\w$]*)', s[m.end():m.end() + 60])
            if cm and cm.group(1) in funcs:
                p0, bs, be = funcs[cm.group(1)]
                if p0 == var and bs <= pos <= be:
                    names.add(data_name)
            else:
                seg = s[m.end():m.end() + 6000]
                if (re.search(r'(?:function\s*\(\s*' + v + r'\b|\(?\s*' + v + r'\s*(?:\)\s*)?=>)', seg)
                        and m.end() <= pos <= m.end() + 6000):
                    names.add(data_name)
        for m in re.finditer(r'for\s*\(\s*(?:const\s+|let\s+|var\s+)?' + v + r'\s+(?:in|of)\s+(?:Object\.keys\(\s*)?([A-Za-z_$][\w$]*)', s):
            names.add(m.group(1))
        for name in names:
            keys = _object_keys(s, name)
            if keys:
                out.update(pre + k + post for k in keys)
    return out

_rid_noted = set()
def ids_of(path):
    if path not in ids_cache:
        s = open(path, encoding='utf-8', errors='replace').read()
        found = set(re.findall(r'id="([^"]+)"', s))
        rid = runtime_ids(s)
        if rid:
            found |= rid
            base = os.path.basename(path)
            if base not in _rid_noted:
                _rid_noted.add(base)
                print(f'NOTE: {base}: {len(rid)} runtime-generated ids derived from its own data template (counted for anchor checks; fail-closed if data/template/iteration diverge)')
        ids_cache[path] = found
    return ids_cache[path]

# --- A11Y REGRESSION GUARD (Round 2, Accessibility lane, Oct 16) ---
# Round 1 put a <main> landmark, a skip link, exactly one <h1>, and
# aria-live status regions on every page. This guard makes that state a
# build failure to lose. It runs over the BAKED views (what customers
# actually receive), so build_all.py invokes it as `qa.py --baked`
# AFTER the bake step; the normal source-level run above skips it.
# QA_VIEWS overrides the views root (used to prove the guard fires
# against a sabotaged scratch copy without touching the real tree).
#
# The aria-live floor is the measured Round 1/2 baked corpus:
#   3 tiers x 37 site regions + 15 app regions = 126 baked total,
#   i.e. 52 per source set (37 site + 15 app) — the Round 1 floor.
# Any drop fails loudly; raising content is free, removing a live
# region requires a deliberate floor edit with coordinator review.
BAKED_LIVE_FLOOR = 132
if '--baked' in sys.argv:
    _views = os.environ.get('QA_VIEWS', '/home/hatch/workspace/tmp-build/views')
    _baked = []
    for _tier in ('visitor', 'member', 'plus'):
        _baked += [(f'{_tier}/' + os.path.basename(f), f)
                   for f in sorted(glob.glob(f'{_views}/{_tier}/*.html'))]
    _baked += [('app/' + os.path.basename(f), f)
               for f in sorted(glob.glob(f'{_views}/app/*.html'))]
    check(bool(_baked), f'baked a11y guard: no baked pages found under {_views}')
    _live_total = 0
    # library.html left the set Oct 19, 2026 (Hub Structure Amendments):
    # Eric folded My Library into My Career and the hub lane removed the
    # Library link from the app top + bottom navs, so library.html is no
    # longer a bottom-nav destination and correctly carries NO stamp
    # (parity held via the app footer door). Deliberate set edit, recorded
    # in the Expedited Redeploy record - coordinator review on file.
    _APP_NAV = {'index.html', 'pricing.html', 'demo.html', 'departments.html', 'profile.html'}
    for _label, _f in _baked:
        _s = open(_f, encoding='utf-8', errors='replace').read()
        check(_s.count('<main id="main-content">') == 1,
              f'baked {_label}: <main id="main-content"> count != 1')
        check(_s.count('</main>') == 1,
              f'baked {_label}: </main> count != 1')
        check(len(re.findall(r'<h1(?=[\s>])', _s)) == 1,
              f'baked {_label}: <h1> count != 1')
        check(_s.count('class="skip-link"') == 1,
              f'baked {_label}: skip link count != 1')
        _live_total += len(re.findall(r'aria-live=', _s))
        # Round 2 bake stamp: app pages that are bottom-nav destinations
        # carry aria-current="page" on their own nav link; pages that are
        # not nav destinations carry none.
        if _label.startswith('app/'):
            _want = 1 if os.path.basename(_f) in _APP_NAV else 0
            check(_s.count('aria-current="page"') == _want,
                  f'baked {_label}: aria-current="page" count != {_want}')
    check(_live_total >= BAKED_LIVE_FLOOR,
          f'baked corpus: aria-live regions {_live_total} below floor {BAKED_LIVE_FLOOR}')
    # --- EXAM-EDITION TAB CENSUS (Oct 19, 2026) ---
    # The FI-I desk carries the [ 2021 | 2024 ] edition tab in every
    # tier's bake, with the Delta Brief + standing 2024 notice IN the
    # markup (the notice is part of the tab, not a footnote), the N-1
    # edition-named accuracy card, and the N-3 booking disclosure.
    # FI-II is the fence proof: NO tab, NO notice — its 2024 listing
    # is unverified (ET-1 owns it). The app bake carries the tab on
    # demo.html; the buy bake carries the N-2 edition sentence.
    _NOTICE = '2024-specific study material lands in the first post-launch wave'
    _N2 = 'the references for the 2021 code-year Exam 66'
    for _tier in ('visitor', 'member', 'plus'):
        _fi1p = f'{_views}/{_tier}/fi1.html'
        if os.path.exists(_fi1p):
            _fi1 = open(_fi1p, encoding='utf-8', errors='replace').read()
            for _needle in ('id="edition-tab"', 'id="edtab-2021"', 'id="edtab-2024"',
                            'id="edition-2024-panel"', 'Delta Brief', _NOTICE,
                            'Checked against the 2021 editions.',
                            'which code year to book',
                            'set your edition at the top of this page'):
                check(_needle in _fi1, f'baked {_tier}/fi1.html: edition tab census missing {_needle!r}')
        _fi2p = f'{_views}/{_tier}/fi2.html'
        if os.path.exists(_fi2p):
            _fi2 = open(_fi2p, encoding='utf-8', errors='replace').read()
            check('id="edition-tab"' not in _fi2,
                  f'baked {_tier}/fi2.html: FI-II carries an edition tab (fence breach)')
            check(_NOTICE not in _fi2,
                  f'baked {_tier}/fi2.html: FI-II carries the 2024 notice (fence breach)')
    _buy = f'{_views}/visitor/buy.html'
    if os.path.exists(_buy):
        check(_N2 in open(_buy, encoding='utf-8', errors='replace').read(),
              'baked visitor/buy.html: N-2 edition sentence missing from the FI-I purchase path')
    _demo = f'{_views}/app/demo.html'
    if os.path.exists(_demo):
        _d = open(_demo, encoding='utf-8', errors='replace').read()
        for _needle in ('id="edition-tabs"', 'id="edition-2024-panel"', 'Delta Brief', _NOTICE):
            check(_needle in _d, f'baked app/demo.html: edition tab census missing {_needle!r}')
    print(f'baked pages checked: {len(_baked)} | aria-live regions: {_live_total} (floor {BAKED_LIVE_FLOOR})')
    if problems:
        print(f'BAKED A11Y GUARD PROBLEMS ({len(problems)}):')
        for x in problems:
            print(' -', x)
        sys.exit(1)
    print('BAKED A11Y GUARD PASSED')
    sys.exit(0)

for p in pages:
    name = os.path.basename(p)
    s = open(p, encoding='utf-8', errors='replace').read()

    # div balance
    check(s.count('<div') == s.count('</div>'), f'{name}: div imbalance open={s.count("<div")} close={s.count("</div>")}')
    check(s.count('<section') == s.count('</section>'), f'{name}: section imbalance')
    check(s.count('<button') == s.count('</button>'), f'{name}: button imbalance')

    # links
    for href in re.findall(r'(?:href|src)="([^"]+)"', s):
        if href.startswith(('http://', 'https://', 'mailto:', 'tel:', 'sms:', 'data:')):
            continue
        if '+' in href or "'" in href:
            continue  # JS-concatenated dynamic link, not a static target
        target, _, frag = href.partition('#')
        target = target.split('?')[0]
        # Host routes: the static tree is baked into / served by the webapp host,
        # whose routes are not files in this tree (FC-07 account CTA -> /signup).
        # Allowlist only; in-tree .html links are still existence-checked.
        if target in ('/signup', '/login'):
            continue
        if target:
            tp = os.path.normpath(os.path.join(SITE, target))
            check(os.path.exists(tp), f'{name}: missing target {href}')
            if frag and tp.endswith('.html') and os.path.exists(tp):
                check(frag in ids_of(tp), f'{name}: anchor #{frag} not found in {target}')
        elif frag:
            check(frag in ids_of(p), f'{name}: same-page anchor #{frag} missing')

    # inline scripts
    for i, b in enumerate(re.findall(r'<script>(.*?)</script>', s, re.S)):
        open('/tmp/qa-chk.js', 'w').write(b)
        r = subprocess.run(['node', '--check', '/tmp/qa-chk.js'], capture_output=True, text=True)
        check(r.returncode == 0, f'{name}: script block {i} syntax fail: {r.stderr[:100]}')

    # every btn anchor resolves (covered by link check, but flag empty hrefs)
    for m in re.findall(r'<a[^>]*class="btn"[^>]*>', s):
        check('href="' in m and 'href=""' not in m and 'href="#"' not in m, f'{name}: dead btn {m[:80]}')

# pack pages: exactly 15 question blocks (free samples, per Eric Oct 15)
for pk in ['fi2-pack.html', 'fi1-pack.html', 'cfi-pack.html', 'ff1-pack.html', 'emt-pack.html', 'ff2-pack.html']:
    p = PACKDIR + pk
    if not os.path.exists(p):
        print(f'NOTE: {pk} not built yet')
        continue
    s = open(p).read()
    check(s.count('class="qblock"') == 15, f'{pk}: qblocks != 15')


# runtime test: games.html track-game engine must actually answer clicks
harness = r"""
function makeEl(id){ return { id:id, _html:'', textContent:'',
  set innerHTML(v){ this._html=v; }, get innerHTML(){ return this._html; },
  insertAdjacentHTML(pos,html){ if(pos==='beforeend') this._html+=html; },
  querySelectorAll(sel){ const out=[]; const re=/<button class="optbtn" data-k="([^"]+)" data-i="(\d+)">/g; let m;
    while((m=re.exec(this._html))!==null){ const b={ dataset:{k:m[1], i:m[2]}, disabled:false, _cls:new Set(),
      classList:{ add:(c)=>b._cls.add(c) }, _fn:null, addEventListener:(ev,fn)=>{ b._fn=fn; } }; out.push(b); }
    this._btns=out; return out; } }; }
const boxes={}; const scores={};
global.document={ getElementById:(id)=>{ if(id.startsWith('tqs-')){ if(!scores[id]) scores[id]={textContent:''}; return scores[id]; }
  if(!boxes[id]) boxes[id]=makeEl(id); return boxes[id]; } };
"""
g = open(SITE + 'games.html').read()
gstart = g.index('const TQ=')
gend = g.index('</script>', gstart)
harness += g[gstart:gend] + r"""
tqStart('FF1'); const btns=boxes['tq-FF1']._btns;
if(!btns || btns.length!==4) { console.error('buttons missing'); process.exit(1); }
if(!tqState.FF1.qs || tqState.FF1.qs.length!==TQ.FF1.qs.length) { console.error('run not built from pool'); process.exit(1); }
btns[tqState.FF1.qs[0].a]._fn();
if(tqState.FF1.s!==1 || !scores['tqs-FF1'].textContent.startsWith('Correct.')) { console.error('click path broken'); process.exit(1); }
console.log('TRACK GAME RUNTIME OK');
"""
open('/tmp/qa-tq.js', 'w').write(harness)
r = subprocess.run(['node', '/tmp/qa-tq.js'], capture_output=True, text=True)
check(r.returncode == 0 and 'TRACK GAME RUNTIME OK' in r.stdout, 'games.html: track-game click path broken: ' + r.stderr[:120] + r.stdout[:80])


# runtime test: Retention & Delight (RD-1..RD-5) — the site retention.js
# and the GENERATED QOTD pool engine must agree on the whole freeze
# matrix; the due engine must migrate pre-change pile saves sanely.
rharness = r"""
const store = {};
global.localStorage = { getItem:(k)=> (k in store ? store[k] : null), setItem:(k,v)=>{ store[k]=String(v); }, removeItem:(k)=>{ delete store[k]; } };
global.window = global;
const R = require('/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/retention.js');
require('/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/qotd-pool.js');
function eq(a,b,msg){ if(JSON.stringify(a)!==JSON.stringify(b)){ console.error('FAIL '+msg+': '+JSON.stringify(a)+' != '+JSON.stringify(b)); process.exit(1); } }
function fields(r){ return [r.event, r.state.last, r.state.streak, r.state.fzMonth, r.state.fzDay]; }
const cases = [
  [null, "2026-03-10", "started", 1],
  [{last:"2026-03-10",streak:5,fzMonth:null,fzDay:null}, "2026-03-10", "already", 5],
  [{last:"2026-03-10",streak:5,fzMonth:null,fzDay:null}, "2026-03-11", "continued", 6],
  [{last:"2026-03-10",streak:5,fzMonth:null,fzDay:null}, "2026-03-12", "freeze", 7],
  [{last:"2026-03-12",streak:7,fzMonth:"2026-03",fzDay:"2026-03-11"}, "2026-03-14", "reset", 1],
  [{last:"2026-03-10",streak:9,fzMonth:null,fzDay:null}, "2026-03-13", "reset", 1],
  [{last:"2026-01-30",streak:12,fzMonth:null,fzDay:null}, "2026-02-01", "freeze", 14],
  [{last:"2026-02-28",streak:3,fzMonth:"2026-02",fzDay:"2026-02-14"}, "2026-03-01", "continued", 4],
  [{last:"2026-03-10",streak:5,fzMonth:null,fzDay:null}, "2026-03-09", "already", 5]
];
for (const [prev, today, ev, streak] of cases) {
  const a = R.advanceStreak(prev ? JSON.parse(JSON.stringify(prev)) : null, today);
  const b = window.pdStreakAdvance(prev ? JSON.parse(JSON.stringify(prev)) : null, today);
  eq(a.event, ev, 'retention event for '+today); eq(a.state.streak, streak, 'retention streak for '+today);
  eq(fields(b), fields(a), 'pool engine agrees for '+today);
}
eq(R.FREEZE_RULE_LINE, "One freeze a month — life happens. It covers a missed day automatically.", 'freeze rule copy');
// RD-2 due engine: intervals + graduation + early-know + old-save migration
const e = {know:[], learn:[2], due:{}, stage:{}};
R.onMark(e, 2, "learn", "2026-03-10");
eq([e.due[2], e.stage[2]], ["2026-03-11", 0], 'learn schedules +1d');
R.onMark(e, 2, "know", "2026-03-11"); eq([e.due[2], e.stage[2]], ["2026-03-14", 1], 'know at due +3d');
R.onMark(e, 2, "know", "2026-03-14"); eq([e.due[2], e.stage[2]], ["2026-03-21", 2], 'know again +7d');
R.onMark(e, 2, "know", "2026-03-21"); eq([2 in e.due, 2 in e.stage], [false, false], 'stage 2 know graduates');
const old = JSON.parse('{"fi2":{"know":[0,1],"learn":[2,3]},"emt":{"know":[],"learn":[0]}}');
Object.keys(old).forEach(s => R.ensureSchedule(old[s], "2026-03-10"));
eq(R.dueCount(old, "2026-03-10"), 3, 'old-save migration dues');
eq(Object.keys(old.fi2.due).length, 2, 'old-save know pile unscheduled');
// RD-3 static marks + RD-1 mission + RD-5 lines
const earned = R.marksFromStaticEvidence({ diags:[{date:"Mar 3, 2026"},{date:"Mar 8, 2026"}], streak:{streak:7}, piles:{emt:{know:[0,1],learn:[]}}, deckTotals:{emt:2}, today:"2026-03-10" });
eq(earned.map(m=>m.id).sort(), ["deck-cleared","first-rep","streak7"], 'static marks set');
eq(earned.find(m=>m.id==="first-rep").earnedOn, "2026-03-03", 'first-rep uses earliest diag date');
const m = R.composeMission({ qotdDone:false, weakestDomain:"Field Inspection", drillDone:false, dueCount:3, examDays:23, plusSim:false, simDone:false, paceHolds:false });
eq(m.segments.map(s=>s.kind), ["qotd","drill","due"], 'mission order');
eq(m.countdownLine, "Exam in 23 days", 'mission countdown');
for (let last=0; last<R.INSTRUCTOR_LINES.length; last++) for (let seed=0; seed<300; seed++)
  if (R.pickInstructorLine(last, seed) === last) { console.error('FAIL instructor repeat'); process.exit(1); }
console.log('RETENTION HARNESS OK');
"""
open('/tmp/qa-retention.js', 'w').write(rharness)
r = subprocess.run(['node', '/tmp/qa-retention.js'], capture_output=True, text=True)
check(r.returncode == 0 and 'RETENTION HARNESS OK' in r.stdout, 'retention harness broken: ' + r.stderr[:200] + r.stdout[:120])
_pool_src = open(SITE + 'qotd-pool.js').read()
check('pdStreakAdvance' in _pool_src and 'One freeze a month — life happens. It covers a missed day automatically.' in _pool_src,
      'qotd-pool.js: freeze engine/copy missing from the generated pool')
check('Freeze used — streak held at' in _pool_src, 'qotd-pool.js: freeze-held line missing')


# buy-item cross-check: every buy.html?item=X link must exist in the ITEMS table
buy_src = open(SITE + 'buy.html').read()
item_keys = set(re.findall(r'"([a-z0-9-]+)": \{"name":', buy_src))
linked = set()
for pth in pages:
    linked |= set(re.findall(r'buy\.html\?item=([a-z0-9-]+)', open(pth).read()))
linked = {x for x in linked if not x.endswith('-')}  # drop JS-concatenated prefixes like 'byob-'+n
missing_items = linked - item_keys
check(not missing_items, f'buy.html: linked items missing from ITEMS: {missing_items}')
print('buy items linked:', len(linked), '| in table:', len(item_keys))

# playable sample pack on every cert page: 15 own questions, balanced keys
import json as _json
for _slug in ['ff1', 'emt', 'ff2', 'fi1', 'fi2', 'cfi']:
    _s = open(SITE + _slug + '.html').read()
    _m = re.search(r'const sp' + _slug + r'Q=(\[.*?\]);\n', _s, re.S)
    check(_m is not None, f'{_slug}.html: playable sample data missing')
    if _m:
        _data = _json.loads(_m.group(1))
        check(len(_data) == 15, f'{_slug}.html: playable sample != 15 questions')
        _bal = {}
        for _q in _data: _bal[_q['answerIndex']] = _bal.get(_q['answerIndex'], 0) + 1
        check(max(_bal.values()) <= 6, f'{_slug}.html: sample key balance off: {_bal}')
    check('Play the free' in _s and 'href="sample-pack.html"' in _s, f'{_slug}.html: sample section or sample-pack link missing')

# runtime test: fi2 playable sample must answer clicks and finish.
# Gold W2 (Call Your Shot): the drive is pick -> mark -> reveal, with
# the real missdeck.js loaded so PDMiss (and its shot control) exists —
# the pick alone must reveal nothing; the mark lands the feedback.
spharness = r"""
function makeEl(id){ return { id:id, _html:'', textContent:'',
  set innerHTML(v){ this._html=v; }, get innerHTML(){ return this._html; },
  insertAdjacentHTML(pos,html){ if(pos==='beforeend') this._html+=html; },
  querySelectorAll(sel){ const out=[]; const re=/<button class=\"optbtn\" onclick=\"spfi2ans\((\d+)\)\">/g; let m;
    while((m=re.exec(this._html))!==null){ const b={ disabled:false, _cls:new Set(),
      classList:{ add:(c)=>b._cls.add(c), remove:(c)=>b._cls.delete(c),
        toggle:(c,f)=>{ if(f===undefined) f=!b._cls.has(c); if(f) b._cls.add(c); else b._cls.delete(c); },
        contains:(c)=>b._cls.has(c) } }; out.push(b); }
    return out; } }; }
const boxes={};
global.document={ getElementById:(id)=>{ if(!boxes[id]) boxes[id]=makeEl(id); return boxes[id]; },
  addEventListener:()=>{}, body:{ classList:{ add:()=>{}, remove:()=>{} } } };
global.window=global;
const _ls={};
global.localStorage={ getItem:(k)=>_ls[k]??null, setItem:(k,v)=>{ _ls[k]=String(v); }, removeItem:(k)=>{ delete _ls[k]; } };
"""
spharness += open(SITE + 'missdeck.js').read() + '\n'
_fi2 = open(SITE + 'fi2.html').read()
_sp0 = _fi2.index('const spfi2Q=')
_sp1 = _fi2.index('</script>', _sp0)
spharness += _fi2[_sp0:_sp1] + r"""
spfi2start();
if(!boxes['spfi2body']._html.includes('Question 1 of 15')) { console.error('no Q1 render'); process.exit(1); }
for(let k=0;k<15;k++){
  spfi2ans(spfi2Q[k].answerIndex);
  if((boxes['spfi2fb']?._html||'').includes('Correct.')) { console.error('pick revealed before the mark at Q'+(k+1)); process.exit(1); }
  if(!(boxes['spfi2shot']?._html||'').includes('data-shot=')) { console.error('no shot control after the pick at Q'+(k+1)); process.exit(1); }
  spfi2shot('sure');
  if(!(boxes['spfi2fb']?._html||'').includes('Correct.')) { console.error('mark did not reveal at Q'+(k+1)); process.exit(1); }
  spfi2next();
  /* The real page re-renders the item (fresh feedback + shot boxes in
     the body HTML); the stub boxes persist, so reset them by hand. */
  if(boxes['spfi2fb']) boxes['spfi2fb']._html='';
  if(boxes['spfi2shot']) boxes['spfi2shot']._html='';
}
if(!boxes['spfi2body']._html.includes('Sample complete: 15 of 15')) { console.error('no end screen'); process.exit(1); }
if(!boxes['spfi2body']._html.includes('Buy the ICC Fire Inspector II Guide — $59') || !boxes['spfi2body']._html.includes('buy.html?item=fi2-system')) { console.error('end screen buy buttons missing'); process.exit(1); }
console.log('SP RUNTIME OK');
"""
open('/tmp/qa-sp.js', 'w').write(spharness)
_r = subprocess.run(['node', '/tmp/qa-sp.js'], capture_output=True, text=True)
check(_r.returncode == 0 and 'SP RUNTIME OK' in _r.stdout, 'fi2.html: playable sample click path broken: ' + _r.stderr[:160])

# dead-button audit: every <button> needs onclick, a script-referenced id, data-k, or a form
for pth in pages:
    name = os.path.basename(pth)
    src = open(pth).read()
    scripts = ' '.join(re.findall(r'<script>(.*?)</script>', src, re.S))
    # external scripts a page loads are wiring too (e.g. flashcards.js) —
    # a button whose id is handled there is not dead
    for _sm in re.finditer(r'<script src="([^"]+)"', src):
        _sp = os.path.join(SITE, _sm.group(1))
        if os.path.exists(_sp):
            scripts += ' ' + open(_sp).read()
    src_noscript = re.sub(r'<script>.*?</script>', '', src, flags=re.S)
    for bm in re.finditer(r'<button[^>]*>', src_noscript):
        tag = bm.group(0)
        if 'onclick=' in tag or 'data-k=' in tag:
            continue
        mid = re.search(r'id="([^"]+)"', tag)
        if mid and (f"'{mid.group(1)}'" in scripts or f'"{mid.group(1)}"' in scripts):
            continue
        check(False, f'{name}: possibly dead button {tag[:90]}')

# buy.html runtime test: item render + FC-07 account CTA + FC-12 single recommendation
harness = r"""
const els={};
function mk(id){ return { id:id, innerHTML:'', style:{}, _fn:null,
  addEventListener:(e,f)=>{ els[id]._fn=f; } }; }
global.document={ getElementById:(id)=>{ if(!els[id]) els[id]=mk(id); return els[id]; } };
global.location={ search:'?item=fi2-guide' };
global.URLSearchParams=URLSearchParams;
"""
bsrc = open(SITE + 'buy.html').read()
bstart = bsrc.index('const ITEMS=')
bend = bsrc.index('</script>', bstart)
harness += bsrc[bstart:bend] + r"""
const __r=els['buyroot'];
if(!__r.innerHTML.includes('ICC Fire Inspector II Study Guide')) { console.error('item render failed'); process.exit(1); }
if(!__r.innerHTML.includes('Create your free account — $59') || !__r.innerHTML.includes('signup?next=%2Fproducts')) { console.error('account CTA missing'); process.exit(1); }
if(__r.innerHTML.includes('Continue to checkout') || __r.innerHTML.includes('checkoutBtn') || __r.innerHTML.includes('checkoutNote') || __r.innerHTML.includes('Other ways to buy')) { console.error('checkout/upsell surface leaked'); process.exit(1); }
if((__r.innerHTML.match(/Recommended for this step/g)||[]).length!==1 || (__r.innerHTML.match(/See purchase options/g)||[]).length!==1) { console.error('recommendation is not exactly one card'); process.exit(1); }
if(!__r.innerHTML.includes('Compare everything on Products')) { console.error('compare link missing'); process.exit(1); }
console.log('BUY PAGE RUNTIME OK');
"""
open('/tmp/qa-buy.js', 'w').write(harness)
r = subprocess.run(['node', '/tmp/qa-buy.js'], capture_output=True, text=True)
check(r.returncode == 0 and 'BUY PAGE RUNTIME OK' in r.stdout, 'buy.html runtime: ' + r.stderr[:150] + r.stdout[:80])

# --- answer-position balance guards (ported from the app checks, Oct 15 cross-review) ---
# The flagship timed bank once sat at 54% position B. These guards make a skew a build failure.
import importlib.util
def _balance(name, answers, npos=4):
    if not answers:
        check(False, f'{name}: no answers found to balance-check')
        return
    from collections import Counter
    c = Counter(answers)
    used = set(c)
    check(used == set(range(npos)), f'{name}: answer positions used {sorted(used)}, expected all {npos}')
    worst = max(c.values()) / len(answers)
    check(worst <= 0.40, f'{name}: position skew — most common position is {worst:.0%} of answers (limit 40%)')

_spec = importlib.util.spec_from_file_location('cert_questions', '/home/hatch/workspace/tmp-build/cert_questions.py')
_cq = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_cq)
for _cert, _set in _cq.QUESTIONS.items():
    _balance(f'cert bank {cert}' if False else f'cert bank {_cert}', [q[2] for q in _set])

_tb = open(SITE + 'timed-bank.js').read()
import json as _json
_tbank = _json.loads(_tb.replace('const TBANK = ', '').rstrip().rstrip(';'))
_balance('timed bank', [q['a'] for q in _tbank])

for _pack in sorted(glob.glob(PACKDIR + '*-pack.html')):
    # the review renders only — sample-pack.html (the delivered samples
    # directory) lives in the site root and is not a pack render.
    _letters = re.findall(r'<b>Answer: ([A-D])</b>', open(_pack).read())
    _balance('pack ' + os.path.basename(_pack), ['ABCD'.index(x) for x in _letters])




# --- affiliation disclaimer coverage (Oct 16 sweep) ---
import glob as _glob
_site = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/'
for _f in _glob.glob(_site + '*.html'):
    if 'Not affiliated with ICC, NFPA, or NREMT' not in open(_f).read():
        problems.append(_f.split('/')[-1] + ': missing affiliation disclaimer')

# --- diagnostic gate + calculators guards (Oct 16) ---
_site = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/'
_calc = open(_site + 'calculators.html').read()
for _t in ['Occupant Load', 'Extinguisher Sizing', 'Sprinkler Coverage', 'Table 1004.5', 'pd_calc_']:
    if _t not in _calc: problems.append(f'calculators.html missing {_t}')
for _sl in ['ff1','emt','ff2','fi1','fi2','cfi']:
    _pg = open(_site + _sl + '.html').read()
    if 'Your diagnostic report' not in _pg: problems.append(f'{_sl}.html missing diagnostic report gate')
    if 'pd_diag_' + _sl not in _pg: problems.append(f'{_sl}.html missing pd_diag storage')
    if 'pd_run_' + _sl not in _pg: problems.append(f'{_sl}.html missing pd_run in-progress persistence (Panel F-1)')
    if 'Pick up where I left off' not in _pg: problems.append(f'{_sl}.html missing sample resume prompt (Panel F-1)')
    if _pg.count('instructorLineHTML(') != 1: problems.append(f'{_sl}.html instructor line must be picked once per run (Panel F-3)')
_prof = open(_site + 'profile.html').read()
if 'id="diaglist"' not in _prof or 'id="calclist"' not in _prof:
    problems.append('profile.html missing diagnostics/worksheets lists')


# --- BYOB anchor-math guard (Oct 16) ---
import subprocess as _sp, re as _re2
_prod2 = open(_site + 'products.html').read()
_m = _re2.search(r'var BYOB_PRICES=\{[^}]+\};.*?function byobCalc.*?save:price\?list-price:0\};\}', _prod2, _re2.S)
if not _m:
    problems.append('products.html BYOB picker logic missing')
else:
    _js = _m.group(0) + """
const cases=[[[99,99],198,119,79],[[59,99],158,119,39],[[99,99,99],297,169,128],[[59,59,99],217,169,48],
[[99,99,99,99],396,219,177],[[59,59,99,99],316,219,97],[[99,99,99,99,99],495,269,226],[[59,59,59,99,99],375,269,106],
[[99,99,99,99,99,99],594,319,275],[[59,59,59,99,99,99],474,319,155]];
for(const [sel,list,price,save] of cases){const r=byobCalc(sel);
 if(r.list!==list||r.price!==price||r.save!==save){console.error('BYOB anchor fail',sel,r);process.exit(1);}}
for(const sel of [[99],[99,99,99,99,99,99,99]]){const r=byobCalc(sel);
 if(r.price!==null||r.save!==0){console.error('BYOB out-of-range fail',sel,r);process.exit(1);}}
if(typeof BYOB_TRACK4==='undefined'||BYOB_TRACK4.length!==4){console.error('BYOB Track-four set missing');process.exit(1);}
console.log('BYOB anchors OK');"""
    _r = _sp.run(['node','-e',_js], capture_output=True, text=True)
    if _r.returncode != 0:
        problems.append('BYOB anchor math failed: ' + (_r.stderr or _r.stdout)[:200])
if 'buy.html?item=byob-' not in _prod2:
    problems.append('products.html BYOB buy button missing')
if 'Career Track</a> — $187 there beats the $219 bundle price' not in _prod2:
    problems.append('products.html BYOB Track-four honesty note missing')



# --- QOTD guards (Oct 16, Eric: one QOTD a day, any category, PLUS archive) ---
import json as _json, re as _re2
_qp_site = open(SITE + 'qotd-pool.js').read() if os.path.exists(SITE + 'qotd-pool.js') else ''
check(_qp_site != '', 'qotd-pool.js missing from site files')
if _qp_site:
    check('⚠️' not in _qp_site, 'qotd-pool.js contains a VERIFY flag')
    _m = _re2.search(r'window\.QOTD_POOL=(\[.*?\]);\n', _qp_site, _re2.S)
    check(_m is not None, 'qotd-pool.js pool JSON unparseable')
    if _m:
        _pool = _json.loads(_m.group(1))
        check(len(_pool) >= 200, f'QOTD pool too small: {len(_pool)}')
        _step = int(_re2.search(r'QOTD_STEP=(\d+)', _qp_site).group(1))
        _epoch = int(_re2.search(r'QOTD_EPOCH=(\d+)', _qp_site).group(1))
        _picks = {_pool[((d - _epoch) * _step) % len(_pool)]['q'] for d in range(_epoch, _epoch + 60)}
        check(len(_picks) == 60, 'QOTD repeats within 60 days')
        check({p['c'] for p in _pool} == {'ff1', 'emt', 'ff2', 'fi1', 'fi2', 'cfi'}, 'QOTD pool missing a category')
_qpg = open(SITE + 'qotd.html').read()
check('qotd-pool.js' in _qpg and 'const SETS' not in _qpg, 'qotd.html not on the global QOTD')
_idx = open(SITE + 'index.html').read()
check('homeqotd' in _idx and 'qotd-pool.js' in _idx, 'index.html missing global QOTD section')
check(os.path.exists(SITE + 'qotd-archive.html'), 'site qotd-archive.html missing')
if os.path.exists(SITE + 'qotd-archive.html'):
    check('data-lock="plus"' in open(SITE + 'qotd-archive.html').read(), 'qotd-archive answers not PLUS-gated')

# --- VERIFY-flag leak guard (Oct 16) ---
# Customer-facing baked pages must never render Eric's internal review flags.
# Exempt: *-pack.html review masters (banner-marked DRAFT / NOT FOR PUBLICATION).
import glob as _g3
for _f in _g3.glob(_site + '*.html'):
    if _f.endswith('-pack.html'):
        continue
    if '⚠️ VERIFY' in open(_f).read():
        problems.append(f'{_f.split("/")[-1]}: renders an internal ⚠️ VERIFY flag')

# --- VERIFY-flag leak guard extension (Oct 17, Code Pro security round) ---
# The original guard scanned only site *.html. The static APP ships data and
# logic in .js files (diagdata.js carried 30 flagged citations that the app
# demo renders verbatim into its CODE CHECK chip — a live leak the html-only
# guard could not see). Scan every customer-facing text asset in the app
# source and the site's .js files too. No exemptions: the app has no
# banner-marked DRAFT masters.
_app = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/app/'
for _f in _g3.glob(_app + '*.html') + _g3.glob(_app + '*.js') + _g3.glob(_site + '*.js'):
    if '⚠️ VERIFY' in open(_f).read():
        problems.append(f'{_f.split("/")[-1]}: renders an internal ⚠️ VERIFY flag')

# --- retired-claim census: "map one-to-one" (Oct 18, 2026, RC-W1) ---
# Eric approved replacing the NFPA 470 <-> 1072 "map one-to-one" identity
# claim with the parallel phrasing ("whose three Awareness JPRs parallel the
# packet's — the same duties, in the same order"). gen_practicals' ship gate
# guards the sheets' editionNote fields only; the claim escaped it in
# hand-maintained Test Day prose (defect RC-W1, S3) because that page is not
# a generator output. This census lives at the QA layer — the pipeline's
# cross-surface guard layer — and scans every shipped surface (site + app
# sources, webapp source) so the retired claim fails the build wherever it
# reappears, in any hand or generator. Exempt: the *-pack.html DRAFT masters
# (never shipped; excluded at bake by the F1 guard).
import glob as _g4
_wapp = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/webapp/'
_retired = re.compile(r'maps? one-to-one', re.I)
for _f in (_g4.glob(_site + '*.html') + _g4.glob(_site + '*.js')
           + _g4.glob(_app + '*.html') + _g4.glob(_app + '*.js')
           + _g4.glob(_wapp + 'app/**/*.ts', recursive=True)
           + _g4.glob(_wapp + 'app/**/*.tsx', recursive=True)
           + _g4.glob(_wapp + 'components/**/*.ts', recursive=True)
           + _g4.glob(_wapp + 'components/**/*.tsx', recursive=True)
           + _g4.glob(_wapp + 'lib/**/*.ts', recursive=True)
           + _g4.glob(_wapp + 'lib/**/*.tsx', recursive=True)):
    if _f.endswith('-pack.html'):
        continue
    if _retired.search(open(_f, encoding='utf-8', errors='replace').read()):
        problems.append(f'{_f.split("/")[-1]}: carries the retired '
                        f'"map one-to-one" claim (RC-W1)')

# --- status badge purity guard (Oct 16, Eric screenshot) ---
import glob as _g2
for _f in _g2.glob(_site + '*.html'):
    _t = open(_f).read()
    for _m in re.finditer(r'<span class="status">(.*?)</span>', _t):
        if '<' in _m.group(1):
            problems.append(f'{_f.split("/")[-1]}: markup inside .status badge: {_m.group(1)[:60]}')

# --- funnel model guards (Eric, Oct 16): packs live on cert pages; products sells; tips library exists ---
import re as _re
_site = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/'
_prod = open(_site + 'products.html').read()
if _re.findall(r'href="(?:ff1|ff2|emt|fi1|fi2|cfi)-pack\.html"', _prod):
    problems.append('products.html links a sample pack page (packs belong on cert pages only)')
if 'free sample pack' not in _prod.lower() or 'certification' not in _prod.lower():
    problems.append('products.html missing the free-pack pointer note')
_dir = open(_site + 'sample-pack.html').read()
if _re.findall(r'href="(?:ff1|ff2|emt|fi1|fi2|cfi)-pack\.html"', _dir):
    problems.append('sample-pack.html directory links a pack page directly')
for _sl in ['ff1','emt','ff2','fi1','fi2','cfi']:
    _pg = open(_site + _sl + '.html').read()
    if 'id="sampleplay"' not in _pg: problems.append(f'{_sl}.html missing #sampleplay anchor')
    if 'Save my full diagnostic report to my library' not in _pg and 'Save this pack to my library' not in _pg:
        problems.append(f'{_sl}.html missing the save-to-library action')
    if 'A free ' not in _pg or ' tip</h2>' not in _pg:
        problems.append(f'{_sl}.html missing its free tip card')
# advice.html is a permanent redirect into inspector-career.html (IA ruling,
# Profession Hub build, Oct 17, 2026) -- its career content was absorbed by
# the Inspector Careers page and the free tips live on the cert pages (guarded
# above) and the app library. Guard the redirect itself so it cannot regress.
_adv = open(_site + 'advice.html').read()
if 'url=inspector-career.html' not in _adv or 'Inspector Careers' not in _adv:
    problems.append('advice.html is not the ruled redirect to inspector-career.html')

# --- FOUR-TAB NAV + PATHWAY + HAZMAT HONESTY GUARDS (Oct 17, 2026, Eric's rulings) ---
# The flat cert bar became four tabs (Firefighter / Fire Inspector / NREMT-EMT /
# HazMat), home + products carry Pathway maps, every cert page carries a
# Practicals section + a Next-on-your-pathway block, and the two HazMat desks
# exist ONLY as honest in-development pages: no prices, no buy path, no
# samples, no bank counts. Losing any of that state is a build failure.
# E2 (Cadet/Header, Oct 19, 2026): the four group labels are LINKS to the lead
# desks now — the markers assert the lead-link shape and the group order.
_TAB_MARKERS = ['cb-lead gl-ff" href="ff1.html">Firefighter<', 'cb-lead gl-insp" href="cfi.html">Fire Inspector<', 'cb-lead gl-emt" href="emt.html">EMT<', 'cb-lead gl-haz" href="hazmat-awareness.html">HazMat<']
for _f in pages:
    _s = open(_f, encoding='utf-8', errors='replace').read()
    _base = _f.split('/')[-1]
    if 'class="certbar"' in _s:
        _cb0 = _s.find('class="certbar"')
        _cb = _s[_cb0:_s.find('</nav>', _cb0)]
        _idx = [_cb.find(m) for m in _TAB_MARKERS]
        check(all(i >= 0 for i in _idx) and _idx == sorted(_idx),
              f'{_base}: four-tab certbar missing or out of order')
        check('hazmat-awareness.html' in _cb and 'hazmat-operations.html' in _cb,
              f'{_base}: certbar missing HazMat links')
        check('<span>Certifications:</span><a href=' not in _cb,
              f'{_base}: old flat certbar survived')
for _hz in ['hazmat-awareness.html', 'hazmat-operations.html']:
    _p = _site + _hz
    check(os.path.exists(_p), f'{_hz} missing')
    if os.path.exists(_p):
        _s = open(_p).read()
        check('IN DEVELOPMENT' in _s and 'in development' in _s, f'{_hz}: in-development state not stated')
        check('$' not in _s, f'{_hz}: contains a $ figure (HazMat prints no prices)')
        check('buy.html' not in _s and 'class="price"' not in _s, f'{_hz}: contains a buy path or price element')
        _main = _s[_s.find('<main'):].lower()
        check('sample pack' not in _main and 'free sample' not in _main,
              f'{_hz}: claims a sample inside its own content')
        check('🧰' in _s and 'Practicals —' in _s, f'{_hz}: missing its Practicals section')

# --- DRIVER/OPERATOR DESK GUARDS (DO-1, Oct 17, 2026, Eric's ruling) ---
# The Firefighter tab gains a third desk — FF-I, FF-II, Driver/Operator —
# and the D/O desk exists ONLY as an honest in-development page (the
# HazMat pattern): no prices, no buy path, no samples, no bank counts.
# Its Practicals section carries verified facts only (NFPA 1010 Ch. 11-17;
# WA SFMO's published Pumper packet, form 3000-420-113). Losing any of
# that state is a build failure, at the same strength as the HazMat guards.
for _f in pages:
    _s = open(_f, encoding='utf-8', errors='replace').read()
    _base = _f.split('/')[-1]
    if 'class="certbar"' in _s:
        _cb0 = _s.find('class="certbar"')
        _cb = _s[_cb0:_s.find('</nav>', _cb0)]
        check('driver-operator.html' in _cb,
              f'{_base}: certbar missing the Driver/Operator link')
        _ord = [_cb.find(x) for x in ['ff1.html', 'ff2.html', 'driver-operator.html', 'cfi.html']]
        check(all(i >= 0 for i in _ord) and _ord == sorted(_ord),
              f'{_base}: Firefighter tab order wrong (FF-I, FF-II, Driver/Operator)')
_p = _site + 'driver-operator.html'
check(os.path.exists(_p), 'driver-operator.html missing')
if os.path.exists(_p):
    _s = open(_p).read()
    check('IN DEVELOPMENT' in _s and 'in development' in _s, 'driver-operator.html: in-development state not stated')
    check('$' not in _s, 'driver-operator.html: contains a $ figure (D/O prints no prices)')
    check('buy.html' not in _s and 'class="price"' not in _s, 'driver-operator.html: contains a buy path or price element')
    _main = _s[_s.find('<main'):].lower()
    check('sample pack' not in _main and 'free sample' not in _main,
          'driver-operator.html: claims a sample inside its own content')
    check('🧰' in _s and 'Practicals —' in _s, 'driver-operator.html: missing its Practicals section')
    check('NFPA 1010' in _s and '3000-420-113' in _s,
          'driver-operator.html: missing its verified facts (NFPA 1010 / WA Pumper packet)')
for _sl in ['ff1', 'ff2', 'emt', 'fi1', 'fi2', 'cfi']:
    _pg = open(_site + _sl + '.html').read()
    check('🧰' in _pg and 'Practicals —' in _pg, f'{_sl}.html missing its Practicals section')
    check(any(m in _pg for m in ['Next on your pathway', 'The Firefighter Pathway', 'The Inspector Pathway']),
          f'{_sl}.html missing its Next-on-your-pathway block')
for _pgname in ['index.html', 'products.html']:
    _pg = open(_site + _pgname).read()
    check('id="pathways"' in _pg and 'Firefighter Pathway' in _pg and 'Inspector Pathway' in _pg,
          f'{_pgname} missing the Pathway maps')

print(f'pages checked: {len(pages)}')
if problems:
    print(f'PROBLEMS ({len(problems)}):')
    for x in problems:
        print(' -', x)
    sys.exit(1)
print('ALL CHECKS PASSED')
