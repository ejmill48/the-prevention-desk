#!/usr/bin/env python3
"""WALK THE PATH (GEN2-1 Egress Path, measurement mode) — generator + ship
gate (Gold Games W5, 2026-10-19).

    python3 ~/workspace/tmp-build/gen_walkpath.py

Deposit form (absolute): a MODE of the GEN2-1 Egress Path entry in the
Lab — NOT a standalone title, NOT its own game door. The Lab entry is
titled "Gate Circuit — The Egress Path" on all three surfaces; this
generator builds the measurement mode that entry carries. The
gate-by-gate Egress Path circuit run remains IM-3's separate follow-on
— the entry copy says so in one plain line, with no promise date.

Mechanic (build contract G5): an authored SVG floor diagram with a
node/segment graph underneath. The most remote point is marked. The
student taps connected segments to trace a route; each tapped segment
draws on the diagram and the running measured total accumulates on the
face. Undo-last + reset. Segments not connected to the current trace
head cannot be tapped (the graph enforces the path). >=42px effective
tap targets (fat invisible hit strokes). A straight-line dimension
prints on the diagram labeled as the straight-line ("as the crow
flies") distance to the nearest exit — a labeled distractor, never
used by any key.

Orientation first: one simple guided layout (segments light in order,
no commit, no score); completion stored locally under pd_wtp_ keys;
scored scenarios stay locked until orientation is done once.

Commit: when the trace reaches an exit entrance, the commit panel
opens: Compliant / Violation; if Violation, name the breached limit:
Travel distance / Common path. Keys are COMPUTED from the traced route
by the engine (never stored as verdicts): route total = segment sum;
common-path portion = the traced segments in the scenario's marked
common set (from the remote point until the path's branch node);
status = total vs the stem's travel limit AND common portion vs the
stem's common-path limit.

Autopsy (per-run facts, deterministic diagnostics): the traced total
and common portion printed against both stem limits; verdict
right/wrong; if violation, limit named right/wrong; named errors —
crow-flight error, common-path miss, far-exit error, over-call (the
exact conditions live in the engine and are mirrored in the webapp
component). Citations on the face: 2021 IBC §1017.3 and §1006.2.1. NO
code table is reproduced anywhere; every limit prints as a stem given
("The stem states the travel-distance limit as ___ ft — check it
against your adopted code").

Geometry law: node coordinates are SVG units where 2 units = 1 ft.
Every segment is axis-aligned; its length in feet IS the Manhattan
distance between its nodes divided by 2 — the gate recomputes every
length from the coordinates, so a diagram and its keys can never
disagree. The crow-flight figure is the Euclidean distance from the
remote point to the nearest exit, divided by 2 and rounded.

Emits:
  - files/site/walkpath-data.js    (const WALKPATH — full payload)
  - files/site/walkpath.js         (PDWalkPath engine — site)
  - files/app/walkpath.js          (the same engine, byte-identical)
  - files/app/data.js              (WTP span, PD-KEYED, appended/replaced)
  - webapp/lib/walkpath-data.ts    (full scenarios for the webapp)
  - hidden_files/gold-games/walk-the-path-bank.md  (audit appendix)

Ship gate (FAIL CLOSED): every scenario's graph is connected from the
remote point to every exit; every segment length equals its coordinate
distance; every authored route walks connected from the remote point
to an exit and its keyed total/common/status equal the recomputed
sums; each scenario has >=1 compliant route and >=1 decoy error route;
the crow-flight figure equals its recomputation, is under the travel
limit, and disagrees with every authored route total; limits +
citations + stem-given wording present; the orientation layout is
present, connected, and ordered. Any violation stops the build before
a single byte is emitted.
"""
import json, math, os

GOAL = os.path.expanduser('~/workspace/goals/side-business-red-tag-prep-exam-products')

CITES = ('2021 IBC §1017.3 (travel distance is measured along the natural '
         'and unobstructed path of egress travel) · 2021 IBC §1006.2.1 '
         '(common path of egress travel)')
TRAVEL_FORM = 'The stem states the travel-distance limit as {n} ft — check it against your adopted code.'
COMMON_FORM = 'The stem states the common-path limit as {n} ft — check it against your adopted code.'

def N(x, y, label=None, exit=False, remote=False):
    d = {'x': x, 'y': y}
    if label:
        d['label'] = label
    if exit:
        d['exit'] = True
    if remote:
        d['remote'] = True
    return d

def SG(sid, a, b, common=False):
    d = {'id': sid, 'a': a, 'b': b}
    if common:
        d['common'] = True
    return d

def RM(x, y, w, h, label):
    return {'x': x, 'y': y, 'w': w, 'h': h, 'label': label}

# =====================================================================
# ORIENTATION — one room, one exit, three segments lit in order.
# =====================================================================
ORIENTATION = {
 'id': 'orientation',
 'title': 'Orientation trace — one room, one exit',
 'intro': ('Unscored, and always first. This is how a trace works: the next '
           'segment lights up; tap it and the measured length adds itself to '
           'the running total on the face. Walk this one room to its exit '
           'once, and the scored scenarios open.'),
 'nodes': {
   'or': N(40, 120, 'Most remote point', remote=True),
   'o1': N(120, 120),
   'o2': N(120, 200),
   'oe': N(200, 200, 'EXIT', exit=True),
 },
 'segments': [SG('os1', 'or', 'o1'), SG('os2', 'o1', 'o2'), SG('os3', 'o2', 'oe')],
 'order': ['os1', 'os2', 'os3'],
 'remote': 'or',
 'exits': ['oe'],
 'rooms': [RM(10, 60, 220, 170, 'ONE ROOM — ORIENTATION LAYOUT')],
}

# =====================================================================
# S1 — Mercantile + stockroom (the research case).
# Stem givens: travel 200 ft, common path 75 ft.
#   near route via the stockroom door: 170 total / 70 common — compliant
#   variant route (longer spine):      190 total / 90 common — common breach
#   far-exit route:                    215 total / 70 common — travel breach
#   crow flight to Exit A: 123 ft — disagrees with all three.
# =====================================================================
S1 = {
 'id': 's1-mercantile',
 'title': 'Mercantile + stockroom',
 'occupancy': 'Mercantile — sales floor with a stockroom at the back',
 'stem': ('The most remote point is the northwest corner of the sales floor, '
          'and it is marked. Two exits serve the floor: Exit A, at the back '
          'past the stockroom, and Exit B, at the east end of the sales '
          'floor. Trace the route an occupant actually walks — along the '
          'aisles, through the doors — from the marked remote point to an '
          'exit entrance. The tape runs segment by segment as you tap. When '
          'your trace reaches an exit entrance, make the call.'),
 'travelLimit': 200,
 'commonLimit': 75,
 'nodes': {
   'r':  N(30, 120, 'Most remote point', remote=True),
   'p1': N(110, 120),
   'p2': N(170, 120),
   'p3': N(210, 120),
   'sd': N(170, 170, 'Stockroom door'),
   'c':  N(240, 170),
   'ea': N(240, 250, 'EXIT A', exit=True),
   'q1': N(260, 120),
   'q2': N(260, 170),
   'f1': N(270, 120),
   'f2': N(270, 210),
   'eb': N(370, 210, 'EXIT B', exit=True),
 },
 'segments': [
   SG('s1', 'r', 'p1', common=True),
   SG('s2', 'p1', 'p2', common=True),
   SG('s3', 'p2', 'p3', common=True),
   SG('s4', 'p2', 'sd'),
   SG('s5', 'sd', 'c'),
   SG('s6', 'c', 'ea'),
   SG('s7', 'p3', 'q1'),
   SG('s8', 'q1', 'q2'),
   SG('s9', 'q2', 'c'),
   SG('s10', 'p2', 'f1'),
   SG('s11', 'f1', 'f2'),
   SG('s12', 'f2', 'eb'),
 ],
 'remote': 'r',
 'exits': ['ea', 'eb'],
 'nearExit': 'ea',
 'rooms': [
   RM(10, 70, 230, 85, 'SALES FLOOR'),
   RM(150, 155, 135, 120, 'STOCKROOM'),
   RM(245, 95, 150, 140, 'EAST AISLE'),
 ],
 'routes': [
   {'name': 'Near route — via the stockroom door to Exit A',
    'segs': ['s1', 's2', 's4', 's5', 's6']},
   {'name': 'Variant route — the long spine, then the rear corridor to Exit A',
    'segs': ['s1', 's2', 's3', 's7', 's8', 's9', 's6']},
   {'name': 'Far route — the east aisle to Exit B',
    'segs': ['s1', 's2', 's10', 's11', 's12']},
 ],
}

# =====================================================================
# S2 — Business office. Stem givens: travel 250 ft, common path 100 ft.
#   near route:          150 total /  60 common — compliant
#   workroom route:      170 total / 110 common — common-path breach ONLY
#                        (the lesson: travel fine ≠ legal)
#   north-corridor route: 265 total / 60 common — travel breach
#   crow flight to Exit A: 112 ft.
# =====================================================================
S2 = {
 'id': 's2-business',
 'title': 'Business office',
 'occupancy': 'Business — open office floor with enclosed offices',
 'stem': ('A business office floor: open workstations, enclosed offices '
          'along the north wall, and a workroom on the east side. The most '
          'remote point is the southwest workstation, and it is marked. Two '
          'exits serve the floor. Trace the route an occupant actually '
          'walks from the marked remote point to an exit entrance — the '
          'tape runs segment by segment — then make the call.'),
 'travelLimit': 250,
 'commonLimit': 100,
 'nodes': {
   'r':  N(30, 80, 'Most remote point', remote=True),
   'a':  N(110, 80),
   'b1': N(150, 80),
   'g':  N(150, 160),
   'j':  N(230, 160),
   'ea': N(230, 180, 'EXIT A', exit=True),
   'c':  N(210, 80),
   'd':  N(250, 80, 'Workroom door'),
   'h':  N(250, 160),
   'f1': N(150, 30),
   'f2': N(430, 30),
   'eb': N(430, 110, 'EXIT B', exit=True),
 },
 'segments': [
   SG('t1', 'r', 'a', common=True),
   SG('t2', 'a', 'b1', common=True),
   SG('t3', 'b1', 'g'),
   SG('t4', 'g', 'j'),
   SG('t5', 'j', 'ea'),
   SG('t6', 'b1', 'c', common=True),
   SG('t7', 'c', 'd', common=True),
   SG('t8', 'd', 'h'),
   SG('t9', 'h', 'j'),
   SG('t10', 'b1', 'f1'),
   SG('t11', 'f1', 'f2'),
   SG('t12', 'f2', 'eb'),
 ],
 'remote': 'r',
 'exits': ['ea', 'eb'],
 'nearExit': 'ea',
 'rooms': [
   RM(10, 10, 450, 50, 'ENCLOSED OFFICES — NORTH WALL'),
   RM(10, 60, 450, 140, 'OPEN OFFICE'),
   RM(200, 60, 70, 110, 'WORKROOM'),
 ],
 'routes': [
   {'name': 'Near route — the south aisle to Exit A',
    'segs': ['t1', 't2', 't3', 't4', 't5']},
   {'name': 'Workroom route — the long common spine, then down to Exit A',
    'segs': ['t1', 't2', 't6', 't7', 't8', 't9', 't5']},
   {'name': 'North-corridor route — the long way around to Exit B',
    'segs': ['t1', 't2', 't10', 't11', 't12']},
 ],
}

# =====================================================================
# S3 — Assembly (restaurant). Stem givens: travel 200 ft, common 75 ft.
#   near route (main entrance):  125 total / 65 common — compliant
#   far route (kitchen corridor): 215 total / 65 common — travel breach
#   crow flight to Exit A: 100 ft. Lesson: nearest-exit discipline.
# =====================================================================
S3 = {
 'id': 's3-assembly',
 'title': 'Assembly — restaurant',
 'occupancy': 'Assembly — restaurant dining room with a kitchen corridor',
 'stem': ('A restaurant: one dining room, a main entrance on the east side '
          '(Exit A), and a second exit reached through the kitchen corridor '
          'along the north side (Exit B). The most remote point is the '
          'northwest corner of the dining room, and it is marked. Trace the '
          'route an occupant actually walks from the marked remote point to '
          'an exit entrance — the tape runs segment by segment — then make '
          'the call.'),
 'travelLimit': 200,
 'commonLimit': 75,
 'nodes': {
   'r':  N(30, 160, 'Most remote point', remote=True),
   'a':  N(100, 160),
   'b':  N(160, 160),
   'n':  N(220, 160),
   'ea': N(220, 220, 'EXIT A — MAIN ENTRANCE', exit=True),
   'k1': N(160, 60),
   'k2': N(300, 60),
   'eb': N(300, 120, 'EXIT B', exit=True),
 },
 'segments': [
   SG('u1', 'r', 'a', common=True),
   SG('u2', 'a', 'b', common=True),
   SG('u3', 'b', 'n'),
   SG('u4', 'n', 'ea'),
   SG('u5', 'b', 'k1'),
   SG('u6', 'k1', 'k2'),
   SG('u7', 'k2', 'eb'),
 ],
 'remote': 'r',
 'exits': ['ea', 'eb'],
 'nearExit': 'ea',
 'rooms': [
   RM(10, 110, 240, 140, 'DINING ROOM'),
   RM(140, 40, 190, 80, 'KITCHEN CORRIDOR'),
 ],
 'routes': [
   {'name': 'Near route — across the dining room to the main entrance',
    'segs': ['u1', 'u2', 'u3', 'u4']},
   {'name': 'Far route — through the kitchen corridor to Exit B',
    'segs': ['u1', 'u2', 'u5', 'u6', 'u7']},
 ],
}

SCENARIOS = [S1, S2, S3]
ORDER = [s['id'] for s in SCENARIOS]

# =====================================================================
# Geometry + key computation (shared by the gate and the appendix —
# the engines on the three surfaces recompute the same sums at runtime
# from the traced segments; nothing anywhere stores a verdict).
# =====================================================================

def seg_len(sc, sg):
    a, b = sc['nodes'][sg['a']], sc['nodes'][sg['b']]
    return (abs(a['x'] - b['x']) + abs(a['y'] - b['y'])) / 2.0

def crow_feet(sc):
    r = sc['nodes'][sc['remote']]
    best = None
    for eid in sc['exits']:
        e = sc['nodes'][eid]
        d = math.hypot(e['x'] - r['x'], e['y'] - r['y']) / 2.0
        if best is None or d < best[0]:
            best = (d, eid)
    return int(round(best[0])), best[1]

def route_facts(sc, route):
    by_id = {s['id']: s for s in sc['segments']}
    total = sum(seg_len(sc, by_id[sid]) for sid in route['segs'])
    common = sum(seg_len(sc, by_id[sid]) for sid in route['segs'] if by_id[sid].get('common'))
    total, common = int(total), int(common)
    status = 'compliant'
    if total > sc['travelLimit']:
        status = 'travel'
    if common > sc['commonLimit']:
        status = 'common' if status == 'compliant' else 'both'
    return total, common, status

def walk_check(sc, route):
    """The route's segments must form one connected walk from the remote
    point to an exit. Returns the exit reached, or None."""
    by_id = {s['id']: s for s in sc['segments']}
    head = sc['remote']
    for sid in route['segs']:
        sg = by_id.get(sid)
        if sg is None:
            return None
        if sg['a'] == head:
            head = sg['b']
        elif sg['b'] == head:
            head = sg['a']
        else:
            return None
    return head if head in sc['exits'] else None

def reachable(sc):
    adj = {}
    for sg in sc['segments']:
        adj.setdefault(sg['a'], set()).add(sg['b'])
        adj.setdefault(sg['b'], set()).add(sg['a'])
    seen, stack = set(), [sc['remote']]
    while stack:
        n = stack.pop()
        if n in seen:
            continue
        seen.add(n)
        stack.extend(adj.get(n, ()))
    return seen

def validate():
    errs = []
    # ---- orientation ----
    o = ORIENTATION
    if len(o['segments']) < 3:
        errs.append('orientation: fewer than 3 segments')
    if [s['id'] for s in o['segments']] != o['order']:
        errs.append('orientation: segment order does not match the guided order')
    fake = {'id': o['id'], 'travelLimit': 10 ** 9, 'commonLimit': 10 ** 9,
            'nodes': o['nodes'], 'segments': o['segments'], 'remote': o['remote'],
            'exits': o['exits'], 'routes': [{'name': 'orientation', 'segs': o['order']}]}
    if walk_check(fake, fake['routes'][0]) is None:
        errs.append('orientation: the guided order does not walk from the remote point to the exit')
    seen = reachable(fake)
    for eid in o['exits']:
        if eid not in seen:
            errs.append(f'orientation: exit {eid} is not connected to the remote point')
    for sg in o['segments']:
        a, b = o['nodes'][sg['a']], o['nodes'][sg['b']]
        if a['x'] != b['x'] and a['y'] != b['y']:
            errs.append(f"orientation segment {sg['id']}: not axis-aligned")
    # ---- shared wording / citation law ----
    if '1017.3' not in CITES or '1006.2.1' not in CITES:
        errs.append('citations: §1017.3 and §1006.2.1 must both be cited')
    if 'The stem states the travel-distance limit as' not in TRAVEL_FORM:
        errs.append('wording: travel limit must print as a stem given')
    if 'The stem states the common-path limit as' not in COMMON_FORM:
        errs.append('wording: common-path limit must print as a stem given')
    if 'Table 1017' in json.dumps(SCENARIOS) or 'Table 1006' in json.dumps(SCENARIOS):
        errs.append('fence: a code table reference leaked into scenario content')
    # ---- scenarios ----
    for sc in SCENARIOS:
        tag = sc['id']
        if not (sc.get('stem') or '').strip():
            errs.append(f'{tag}: stem is empty')
        if not (sc['travelLimit'] > 0 and sc['commonLimit'] > 0):
            errs.append(f'{tag}: limits must be positive stem givens')
        ids = [s['id'] for s in sc['segments']]
        if len(set(ids)) != len(ids):
            errs.append(f'{tag}: duplicate segment ids')
        for sg in sc['segments']:
            a, b = sc['nodes'][sg['a']], sc['nodes'][sg['b']]
            if a['x'] != b['x'] and a['y'] != b['y']:
                errs.append(f"{tag} segment {sg['id']}: not axis-aligned (length would not be a path length)")
            if seg_len(sc, sg) <= 0:
                errs.append(f"{tag} segment {sg['id']}: zero length")
            if seg_len(sc, sg) != int(seg_len(sc, sg)):
                errs.append(f"{tag} segment {sg['id']}: length {seg_len(sc, sg)} is not a whole number of feet")
        seen = reachable(sc)
        for eid in sc['exits']:
            if eid not in seen:
                errs.append(f'{tag}: exit {eid} is not connected to the remote point')
        for nid in sc['nodes']:
            if nid not in seen:
                errs.append(f'{tag}: node {nid} is not connected to the remote point')
        if sc['nearExit'] not in sc['exits']:
            errs.append(f'{tag}: nearExit is not one of the exits')
        crow, crow_exit = crow_feet(sc)
        if crow_exit != sc['nearExit']:
            errs.append(f'{tag}: the crow-flight nearest exit is {crow_exit}, not the authored near exit {sc["nearExit"]}')
        if not crow < sc['travelLimit']:
            errs.append(f'{tag}: crow-flight figure {crow} must sit under the travel limit to work as a distractor')
        statuses = []
        for route in sc['routes']:
            end = walk_check(sc, route)
            if end is None:
                errs.append(f"{tag} route {route['name']!r}: does not walk connected from the remote point to an exit")
                continue
            total, common, status = route_facts(sc, route)
            statuses.append(status)
            if crow == total:
                errs.append(f"{tag} route {route['name']!r}: crow-flight figure equals the route total — the distractor must disagree")
        if 'compliant' not in statuses:
            errs.append(f'{tag}: no compliant route — every scenario needs at least one')
        if not any(s != 'compliant' for s in statuses):
            errs.append(f'{tag}: no decoy error route — every scenario needs at least one')
        if any(s == 'both' for s in statuses):
            errs.append(f'{tag}: an authored route breaches both limits — the naming lesson needs single-limit breaches')
    # ---- the research case, pinned (S1) ----
    s1 = SCENARIOS[0]
    if (s1['travelLimit'], s1['commonLimit']) != (200, 75):
        errs.append('s1: stem givens must be travel 200 ft / common path 75 ft (the research case)')
    try:
        facts = [route_facts(s1, r) for r in s1['routes']]
        if sorted(f[2] for f in facts) != ['common', 'compliant', 'travel']:
            errs.append(f's1: routes must key one compliant, one common-path breach, one travel breach — got {facts}')
    except (KeyError, TypeError) as ex:
        errs.append(f's1: route facts could not be recomputed ({ex})')
    return errs


# =====================================================================
# Payload + emission
# =====================================================================

def with_lengths(sc):
    out = dict(sc)
    out['segments'] = []
    for sg in sc['segments']:
        d = dict(sg)
        d['len'] = int(seg_len(sc, sg))
        out['segments'].append(d)
    crow, _ = crow_feet(sc)
    out['crowFeet'] = crow
    out['cites'] = CITES
    out['travelForm'] = TRAVEL_FORM
    out['commonForm'] = COMMON_FORM
    return out

def payload():
    o = dict(ORIENTATION)
    obase = {'nodes': ORIENTATION['nodes'], 'segments': ORIENTATION['segments'],
             'remote': ORIENTATION['remote']}
    o['segments'] = [dict(sg, len=int(seg_len(obase, sg))) for sg in ORIENTATION['segments']]
    return {'order': ORDER,
            'orientation': o,
            'scenarios': {sc['id']: with_lengths(sc) for sc in SCENARIOS}}

def emit_site_data(data):
    p = os.path.join(GOAL, 'files/site/walkpath-data.js')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* WALK THE PATH (GEN2-1 Egress Path, measurement mode) — scenario\n')
        f.write('   data, generated by gen_walkpath.py (Gold Games W5). Do not hand-edit;\n')
        f.write('   regenerate. Keys are computed from the traced route at runtime —\n')
        f.write('   this payload carries lengths and stem givens, never verdicts. */\n')
        f.write('const WALKPATH = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    return p

def emit_webapp(data):
    p = os.path.join(GOAL, 'webapp/lib/walkpath-data.ts')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* WALK THE PATH (GEN2-1 Egress Path, measurement mode) — generated by\n')
        f.write('   gen_walkpath.py (Gold Games W5). Do not hand-edit; regenerate. Full\n')
        f.write('   scenarios: the webapp page gates on the server, so a signed-out\n')
        f.write('   response carries none of this. Keys are computed from the traced\n')
        f.write('   route at runtime — this payload carries no verdicts. */\n')
        f.write('export interface WpNode { x: number; y: number; label?: string; exit?: boolean; remote?: boolean }\n')
        f.write('export interface WpSegment { id: string; a: string; b: string; common?: boolean; len: number }\n')
        f.write('export interface WpRoom { x: number; y: number; w: number; h: number; label: string }\n')
        f.write('export interface WpRoute { name: string; segs: string[] }\n')
        f.write('export interface WpScenario {\n  id: string; title: string; occupancy: string; stem: string;\n'
                '  travelLimit: number; commonLimit: number;\n'
                '  nodes: Record<string, WpNode>; segments: WpSegment[];\n'
                '  remote: string; exits: string[]; nearExit: string;\n'
                '  rooms: WpRoom[]; routes: WpRoute[]; crowFeet: number;\n'
                '  cites: string; travelForm: string; commonForm: string;\n}\n')
        f.write('export interface WpOrientation {\n  id: string; title: string; intro: string;\n'
                '  nodes: Record<string, WpNode>; segments: WpSegment[];\n'
                '  order: string[]; remote: string; exits: string[]; rooms: WpRoom[];\n}\n')
        f.write('export interface WalkPathData { order: string[]; orientation: WpOrientation; scenarios: Record<string, WpScenario> }\n')
        f.write('export const WALKPATH_DATA: WalkPathData = ' +
                json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    return p

SPAN_BEGIN = '/*PD-KEYED-BEGIN:WTP*/'
SPAN_END = '/*PD-KEYED-END:WTP*/'
def emit_app(data):
    p = os.path.join(GOAL, 'files/app/data.js')
    src = open(p, encoding='utf-8').read()
    span = (SPAN_BEGIN + '\nconst WALKPATH = ' + json.dumps(data, ensure_ascii=False) +
            ';\n' + SPAN_END + '\n')
    if SPAN_BEGIN in src:
        a = src.index(SPAN_BEGIN); b = src.index(SPAN_END) + len(SPAN_END) + 1
        src = src[:a] + span + src[b:]
    else:
        if not src.endswith('\n'):
            src += '\n'
        src += '\n' + span
    open(p, 'w', encoding='utf-8').write(src)
    return p

def emit_engine():
    paths = []
    for p in (os.path.join(GOAL, 'files/site/walkpath.js'),
              os.path.join(GOAL, 'files/app/walkpath.js')):
        with open(p, 'w', encoding='utf-8') as f:
            f.write(ENGINE_JS)
        paths.append(p)
    return paths

def emit_appendix():
    p = os.path.join(GOAL, 'hidden_files/gold-games/walk-the-path-bank.md')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    lines = ['# Walk the Path — scenario bank appendix (GEN2-1 Egress Path, measurement mode; Gold Games W5)',
             '',
             'Generated by `gen_walkpath.py` from the authored scenarios in that file — do not hand-edit;',
             'regenerate. Keys below are RECOMPUTED by the generator from segment sums (never authored',
             'verdicts); the engines on all three surfaces recompute the same sums from the traced route',
             'at runtime. Every limit is a stem given; no code table is reproduced anywhere.',
             '',
             f'Citations on the face of every scenario: {CITES}.',
             '',
             'Orientation: one room, one exit, three segments (40 + 40 + 40 = 120 ft), lit in order,',
             'unscored, no commit. Completion is stored locally (pd_wtp_orientation) and gates the',
             'scored scenarios.',
             '']
    for sc in SCENARIOS:
        crow, _ = crow_feet(sc)
        lines.append(f'## {sc["id"]} — {sc["title"]} ({sc["occupancy"]})')
        lines.append('')
        lines.append(f'- **Stem givens:** travel-distance limit {sc["travelLimit"]} ft · common-path limit {sc["commonLimit"]} ft')
        lines.append(f'- **Straight-line distractor:** {crow} ft to the nearest exit ({sc["nodes"][sc["nearExit"]]["label"]}) — labeled on the diagram, never used by any key')
        lines.append(f'- **Segments:** ' + ' · '.join(
            f'{sg["id"]} {sg["a"]}–{sg["b"]} = {int(seg_len(sc, sg))} ft' + (' (common)' if sg.get('common') else '')
            for sg in sc['segments']))
        lines.append('- **Authored routes, as computed:**')
        for route in sc['routes']:
            total, common, status = route_facts(sc, route)
            key = {'compliant': 'COMPLIANT', 'travel': 'VIOLATION — travel distance',
                   'common': 'VIOLATION — common path'}[status]
            lines.append(f'  - {route["name"]}: {" + ".join(route["segs"])} = {total} ft total, {common} ft common path → {key}')
        lines.append('')
    open(p, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    return p


ENGINE_JS = r'''/* WALK THE PATH (GEN2-1 Egress Path, measurement mode) — PDWalkPath
   engine (Gold Games W5, 2026-10-19). Generated by gen_walkpath.py —
   do not hand-edit; regenerate. Byte-identical on the site and in the
   app (the Watch Me First pattern).

   The measurement mode of the Lab's Gate Circuit — The Egress Path
   entry. An authored floor diagram with a node/segment graph: tap
   connected segments to trace the route from the most remote point to
   an exit entrance; the measured total accumulates on the face. Keys
   are COMPUTED from the traced route (total = segment sum; common
   portion = the traced segments in the scenario's marked common set;
   status = total vs the stem's travel limit AND common portion vs the
   stem's common-path limit) — no verdict is stored anywhere. The
   straight-line figure on the diagram is a labeled distractor and is
   never used by any key. An unscored orientation trace comes first;
   its completion (pd_wtp_orientation) unlocks the scored scenarios.
   The autopsy prints per-run facts and deterministic diagnostics
   only — no aggregates, no percentages. */
(function () {
  "use strict";
  function esc(s) {
    return String(s).replace(/[&<>\"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function data() { return (typeof WALKPATH !== "undefined") ? WALKPATH : null; }
  function orientDone() {
    try { return window.localStorage.getItem("pd_wtp_orientation") === "done"; } catch (e) { return false; }
  }
  function setOrientDone() {
    try { window.localStorage.setItem("pd_wtp_orientation", "done"); } catch (e) {}
  }
  function segMap(sc) { var m = {}; sc.segments.forEach(function (s) { m[s.id] = s; }); return m; }
  function headAfter(sc, traced) {
    var head = sc.remote;
    traced.forEach(function (sid) {
      var s = segMap(sc)[sid];
      head = (s.a === head) ? s.b : s.a;
    });
    return head;
  }
  function sums(sc, traced) {
    var m = segMap(sc), total = 0, common = 0;
    traced.forEach(function (sid) { total += m[sid].len; if (m[sid].common) common += m[sid].len; });
    return { total: total, common: common };
  }
  function routeStatus(sc, segs) {
    var s = sums(sc, segs);
    return { total: s.total, common: s.common,
             bT: s.total > sc.travelLimit, bC: s.common > sc.commonLimit };
  }
  function nearCompliantTotal(sc) {
    var best = null;
    sc.routes.forEach(function (r) {
      if (headAfter(sc, r.segs) !== sc.nearExit) return;
      var st = routeStatus(sc, r.segs);
      if (!st.bT && !st.bC && (best === null || st.total < best)) best = st.total;
    });
    return best;
  }
  function autopsyLines(sc, traced, verdict, named) {
    var st = routeStatus(sc, traced);
    var exitNode = headAfter(sc, traced);
    var violation = st.bT || st.bC;
    var lines = [];
    lines.push("Traced route: " + st.total + " ft of path, of which " + st.common + " ft is common path.");
    lines.push(sc.travelForm.replace("{n}", sc.travelLimit) + " Your traced total is " + st.total +
      " ft — " + (st.bT ? "over the limit." : "under the limit."));
    lines.push(sc.commonForm.replace("{n}", sc.commonLimit) + " Your common path is " + st.common +
      " ft — " + (st.bC ? "over the limit." : "under the limit."));
    var callOK = (verdict === "violation") === violation;
    if (callOK) {
      lines.push("Your call — " + (verdict === "violation" ? "Violation" : "Compliant") +
        " — matches the measured route.");
    } else if (violation) {
      lines.push("Your call — Compliant — does not match the measured route: this route breaches " +
        (st.bT && st.bC ? "both limits." : st.bT ? "the travel-distance limit." : "the common-path limit."));
    } else {
      lines.push("Your call — Violation — does not match the measured route: this route is compliant on both limits.");
    }
    if (violation && verdict === "violation") {
      var namedOK = (named === "travel" && st.bT) || (named === "common" && st.bC);
      if (namedOK) {
        lines.push("You named the breached limit — " + (named === "travel" ? "travel distance" : "common path") +
          " — and that is a limit this route breaches.");
      } else {
        lines.push("You named " + (named === "travel" ? "travel distance" : "common path") +
          ", but the limit this route breaches is " +
          (st.bT && st.bC ? "both travel distance and common path." : st.bT ? "travel distance." : "common path."));
      }
    }
    if (verdict === "compliant" && st.bT && sc.crowFeet < sc.travelLimit) {
      lines.push("Crow-flight error: the straight-line figure printed on the diagram is " + sc.crowFeet +
        " ft, under the " + sc.travelLimit + " ft travel limit — but §1017.3 measures along the natural " +
        "and unobstructed path, not the straight line. Your measured path is " + st.total + " ft, over the limit.");
    }
    if (!st.bT && st.bC && (verdict === "compliant" || named === "travel")) {
      lines.push("Common-path miss: the travel distance holds at " + st.total + " ft, but the common path is " +
        st.common + " ft against the stem's " + sc.commonLimit + " ft common-path limit (§1006.2.1) — " +
        "travel fine is not the same as legal.");
    }
    var nearTotal = nearCompliantTotal(sc);
    if (exitNode !== sc.nearExit && st.bT && nearTotal !== null) {
      lines.push("Far-exit error: you traced to the farther exit, at " + st.total + " ft. The nearer exit " +
        "keys compliant at " + nearTotal + " ft — the measurement runs to the nearest exit entrance.");
    }
    if (!violation && verdict === "violation") {
      lines.push("Over-call: your traced route is compliant on both limits — " + st.total + " ft against the " +
        sc.travelLimit + " ft travel limit, and " + st.common + " ft against the " + sc.commonLimit +
        " ft common-path limit. Both numbers sit under their limits.");
    }
    lines.push("Citations: " + sc.cites + ".");
    return lines;
  }
  function styleOnce() {
    if (document.getElementById("pd-wtp-style")) return;
    var st = document.createElement("style");
    st.id = "pd-wtp-style";
    st.textContent =
      ".wp-box{border:2px solid var(--ink,#22262A);border-radius:10px;padding:14px;margin-top:12px;background:#fff}" +
      ".wp-opt{display:block;width:100%;min-height:52px;border:2px solid var(--ink,#22262A);border-radius:10px;padding:10px 12px;margin:8px 0;font:inherit;font-weight:600;text-align:left;background:#fff;cursor:pointer}" +
      ".wp-opt:disabled{opacity:.5;cursor:default}" +
      ".wp-opt.on{background:#22262A;color:#F7F4EE}" +
      ".wp-btn{min-height:52px;padding:12px 22px;border-radius:10px;border:2px solid #B3271E;background:#B3271E;color:#fff;font:inherit;font-weight:700;cursor:pointer;margin:6px 6px 0 0}" +
      ".wp-btn.alt{background:#fff;color:var(--ink,#22262A);border-color:var(--ink,#22262A)}" +
      ".wp-btn:disabled{opacity:.45;cursor:default}" +
      ".wp-head{font-weight:800;margin:0 0 4px}" +
      ".wp-sub{color:var(--slate,#5A6570);margin:0 0 6px}" +
      ".wp-total{font-weight:800;font-size:1.05em;margin:8px 0}" +
      ".wp-givens{border:2px dashed #9aa3ab;border-radius:10px;padding:10px 12px;background:#F7F4EE;margin:10px 0}" +
      ".wp-fact{margin:6px 0}" +
      ".wp-diagram{width:100%;height:auto;display:block;background:#fff;border:2px solid var(--ink,#22262A);border-radius:10px}" +
      ".wp-seghit{cursor:pointer}";
    document.head.appendChild(st);
  }
  function svgFor(sc, opts) {
    var xs = [], ys = [];
    Object.keys(sc.nodes).forEach(function (k) { xs.push(sc.nodes[k].x); ys.push(sc.nodes[k].y); });
    (sc.rooms || []).forEach(function (r) { xs.push(r.x, r.x + r.w); ys.push(r.y, r.y + r.h); });
    var pad = 34;
    var x0 = Math.min.apply(null, xs) - pad, y0 = Math.min.apply(null, ys) - pad;
    var x1 = Math.max.apply(null, xs) + pad, y1 = Math.max.apply(null, ys) + pad + 16;
    var out = ['<svg class="wp-diagram" viewBox="' + x0 + " " + y0 + " " + (x1 - x0) + " " + (y1 - y0) +
      '" role="img" aria-label="Floor diagram">'];
    (sc.rooms || []).forEach(function (r) {
      out.push('<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h +
        '" fill="#F7F4EE" stroke="#9aa3ab" stroke-width="2"/>');
      out.push('<text x="' + (r.x + 8) + '" y="' + (r.y + 18) + '" font-size="11" fill="#5A6570">' + esc(r.label) + "</text>");
    });
    if (opts.crow) {
      var rn = sc.nodes[sc.remote], en = sc.nodes[sc.nearExit];
      out.push('<line x1="' + rn.x + '" y1="' + rn.y + '" x2="' + en.x + '" y2="' + en.y +
        '" stroke="#888" stroke-width="2" stroke-dasharray="5 5"/>');
      out.push('<text x="' + ((rn.x + en.x) / 2) + '" y="' + ((rn.y + en.y) / 2 - 8) +
        '" font-size="11" fill="#5A6570" text-anchor="middle">straight-line ' + opts.crow + " ft</text>");
    }
    sc.segments.forEach(function (s) {
      var a = sc.nodes[s.a], b = sc.nodes[s.b];
      var cls = "wp-seg", stroke = "#b9c0c6", wdt = 3;
      if (opts.traced.indexOf(s.id) >= 0) { stroke = "#B3271E"; wdt = 6; }
      else if (opts.guide === s.id) { stroke = "#e39b2d"; wdt = 7; }
      else if (opts.avail.indexOf(s.id) >= 0) { stroke = "#5A6570"; wdt = 4; }
      out.push('<line class="' + cls + '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y +
        '" stroke="' + stroke + '" stroke-width="' + wdt + '"/>');
      out.push('<text x="' + ((a.x + b.x) / 2) + '" y="' + ((a.y + b.y) / 2 - 6) +
        '" font-size="10" fill="#5A6570" text-anchor="middle">' + s.len + " ft</text>");
    });
    sc.segments.forEach(function (s) {
      var a = sc.nodes[s.a], b = sc.nodes[s.b];
      out.push('<line class="wp-seghit" data-seg="' + s.id + '" x1="' + a.x + '" y1="' + a.y +
        '" x2="' + b.x + '" y2="' + b.y + '" stroke="rgba(0,0,0,0)" stroke-width="46"/>');
    });
    Object.keys(sc.nodes).forEach(function (k) {
      var n = sc.nodes[k];
      if (n.exit) {
        out.push('<rect x="' + (n.x - 9) + '" y="' + (n.y - 9) + '" width="18" height="18" fill="#2e7d32"/>');
      } else if (n.remote) {
        out.push('<circle cx="' + n.x + '" cy="' + n.y + '" r="8" fill="#B3271E"/>');
      } else {
        out.push('<circle cx="' + n.x + '" cy="' + n.y + '" r="4" fill="#22262A"/>');
      }
      if (n.label) {
        out.push('<text x="' + n.x + '" y="' + (n.y + 26) + '" font-size="11" font-weight="700" ' +
          'fill="#22262A" text-anchor="middle">' + esc(n.label) + "</text>");
      }
    });
    out.push("</svg>");
    return out.join("");
  }
  function mount(el) {
    var d = data();
    if (!d || !d.order.length) {
      el.innerHTML = "<p>Walk the Path — the Egress Path measurement mode — is member content on this surface.</p>";
      return;
    }
    styleOnce();
    var phase = "picker"; // picker | orient | play | autopsy
    var cur = null, traced = [], verdict = null, named = null, oIdx = 0, oTraced = [];
    function availSegs(sc, tr) {
      var head = headAfter(sc, tr), m = segMap(sc), out = [];
      sc.segments.forEach(function (s) {
        if (tr.indexOf(s.id) < 0 && (s.a === head || s.b === head)) out.push(s.id);
      });
      return out;
    }
    function render() {
      if (phase === "picker") return renderPicker();
      if (phase === "orient") return renderOrient();
      return renderPlay();
    }
    function renderPicker() {
      var done = orientDone();
      el.innerHTML = '<div class="wp-box"><p class="wp-head">🚪 Walk the Path — measure the egress route</p>' +
        '<p class="wp-sub">The measurement mode of the Gate Circuit — The Egress Path. Trace the real ' +
        'egress path with your finger, segment by segment, and get scored on the errors inspectors ' +
        'actually make in the field: crow-flight distance, measuring to the far exit, forgetting the ' +
        'common-path limit. Every limit is given in the stem; no code table is reproduced.</p>' +
        '<button type="button" class="wp-opt" data-orient-start>Orientation trace — one room, one exit ' +
        "(unscored)" + (done ? " — done ✓, run it again any time" : "") + "</button>" +
        d.order.map(function (id) {
          var s = d.scenarios[id];
          var last = null;
          try { last = JSON.parse(window.localStorage.getItem("pd_wtp_" + id) || "null"); } catch (e) {}
          var state = !done ? "Locked — finish the orientation trace first."
            : (last ? "Last trace: " + last.total + " ft traced — your call " +
                (last.ok ? "matched the measured route." : "did not match the measured route.")
              : "Not traced yet.");
          return '<button type="button" class="wp-opt" data-scenario="' + id + '"' +
            (done ? "" : " disabled") + "><b>" + esc(s.title) + "</b> — " + esc(s.occupancy) +
            '<br><span class="wp-sub">' + esc(state) + "</span></button>";
        }).join("") + "</div>";
      var ob = el.querySelector("[data-orient-start]");
      if (ob) ob.addEventListener("click", function () { phase = "orient"; oIdx = 0; oTraced = []; render(); });
      el.querySelectorAll("[data-scenario]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (!orientDone()) return;
          cur = d.scenarios[b.getAttribute("data-scenario")];
          traced = []; verdict = null; named = null; phase = "play"; render();
        });
      });
    }
    function renderOrient() {
      var o = d.orientation;
      var guide = oIdx < o.order.length ? o.order[oIdx] : null;
      var s = sums(o, oTraced);
      var html = '<div class="wp-box" data-orient><p class="wp-head">Orientation — ' + esc(o.title) + "</p>" +
        '<p class="wp-sub">' + esc(o.intro) + "</p>" +
        svgFor(o, { traced: oTraced, avail: guide ? [guide] : [], guide: guide, crow: null }) +
        '<p class="wp-total" data-wtp-total>Measured so far: ' + s.total + " ft</p>";
      if (guide) {
        html += '<p class="wp-sub">Tap the lit segment to walk it. No commit, no score — this one only teaches the tape.</p>';
      } else {
        html += '<div data-orient-done><p class="wp-fact"><b>Orientation complete</b> — you walked ' + s.total +
          ' ft of path to the exit, and the tape added it up segment by segment. The scored scenarios are open.</p>' +
          '<button type="button" class="wp-btn" data-orient-finish>Pick a scored scenario →</button></div>';
      }
      html += '<p><button type="button" class="wp-btn alt" data-back>← All scenarios</button></p></div>';
      el.innerHTML = html;
      el.querySelectorAll("[data-seg]").forEach(function (ln) {
        ln.addEventListener("click", function () {
          var sid = ln.getAttribute("data-seg");
          if (sid !== guide) return; // only the lit segment can be walked
          oTraced.push(sid); oIdx++;
          if (!guide || oIdx >= o.order.length) setOrientDone();
          render();
        });
      });
      var fin = el.querySelector("[data-orient-finish]");
      if (fin) fin.addEventListener("click", function () { phase = "picker"; render(); });
      var bk = el.querySelector("[data-back]");
      if (bk) bk.addEventListener("click", function () { phase = "picker"; render(); });
    }
    function renderPlay() {
      var sc = cur;
      var s = sums(sc, traced);
      var head = headAfter(sc, traced);
      var atExit = sc.exits.indexOf(head) >= 0 && traced.length > 0;
      var html = '<div class="wp-box" data-scenario-play="' + sc.id + '"><p class="wp-head">🚪 ' +
        esc(sc.title) + "</p>" +
        '<p class="wp-sub">' + esc(sc.occupancy) + "</p><p>" + esc(sc.stem) + "</p>" +
        '<div class="wp-givens"><p class="wp-fact">' + esc(sc.travelForm.replace("{n}", sc.travelLimit)) + "</p>" +
        '<p class="wp-fact">' + esc(sc.commonForm.replace("{n}", sc.commonLimit)) + "</p>" +
        '<p class="wp-fact">Citations: ' + esc(sc.cites) + ".</p></div>" +
        svgFor(sc, { traced: traced, avail: phase === "play" ? availSegs(sc, traced) : [], guide: null, crow: sc.crowFeet }) +
        '<p class="wp-sub">Straight-line ("as the crow flies") to the nearest exit: ' + sc.crowFeet +
        ' ft — printed on the diagram as a labeled distractor. It is never the measurement.</p>' +
        '<p class="wp-total" data-wtp-total>Measured so far: ' + s.total + ' ft</p>' +
        '<p class="wp-total" data-wtp-common>Common path so far: ' + s.common + " ft</p>";
      if (phase === "play") {
        html += '<p><button type="button" class="wp-btn alt" data-undo ' + (traced.length ? "" : "disabled") +
          '>Undo last segment</button> <button type="button" class="wp-btn alt" data-reset ' +
          (traced.length ? "" : "disabled") + '>Reset the trace</button></p>';
        if (atExit) {
          html += '<div data-commit-panel><p class="wp-head">Your trace reached an exit entrance. Make the call:</p>' +
            '<button type="button" class="wp-opt' + (verdict === "compliant" ? " on" : "") +
            '" data-verdict="compliant">Compliant</button>' +
            '<button type="button" class="wp-opt' + (verdict === "violation" ? " on" : "") +
            '" data-verdict="violation">Violation</button>';
          if (verdict === "violation") {
            html += '<p class="wp-sub">Name the breached limit:</p>' +
              '<button type="button" class="wp-opt' + (named === "travel" ? " on" : "") +
              '" data-limit="travel">Travel distance</button>' +
              '<button type="button" class="wp-opt' + (named === "common" ? " on" : "") +
              '" data-limit="common">Common path</button>';
          }
          var ready = verdict === "compliant" || (verdict === "violation" && named);
          html += '<p><button type="button" class="wp-btn" data-commit-final ' + (ready ? "" : "disabled") +
            ">Commit the call</button></p></div>";
        } else {
          html += '<p class="wp-sub">Tap a segment that connects to your trace to walk it. The tape adds each segment as you go.</p>';
        }
      }
      if (phase === "autopsy") {
        var lines = autopsyLines(sc, traced, verdict, named);
        html += '<div data-autopsy><p class="wp-head">Autopsy — ' + esc(sc.title) + "</p>" +
          lines.map(function (ln) { return '<p class="wp-fact">' + esc(ln) + "</p>"; }).join("") +
          '<p><button type="button" class="wp-btn" data-again>Trace it again</button> ' +
          '<button type="button" class="wp-btn alt" data-back>Pick another scenario →</button></p></div>';
      }
      if (phase === "play") {
        html += '<p><button type="button" class="wp-btn alt" data-back>← All scenarios</button></p>';
      }
      html += "</div>";
      el.innerHTML = html;
      if (phase === "play") {
        el.querySelectorAll("[data-seg]").forEach(function (ln) {
          ln.addEventListener("click", function () {
            var sid = ln.getAttribute("data-seg");
            if (traced.indexOf(sid) >= 0) return;
            if (availSegs(sc, traced).indexOf(sid) < 0) return; // the graph enforces the path
            traced.push(sid); verdict = null; named = null; render();
          });
        });
        var un = el.querySelector("[data-undo]");
        if (un) un.addEventListener("click", function () { traced.pop(); verdict = null; named = null; render(); });
        var rs = el.querySelector("[data-reset]");
        if (rs) rs.addEventListener("click", function () { traced = []; verdict = null; named = null; render(); });
        el.querySelectorAll("[data-verdict]").forEach(function (b) {
          b.addEventListener("click", function () { verdict = b.getAttribute("data-verdict"); if (verdict === "compliant") named = null; render(); });
        });
        el.querySelectorAll("[data-limit]").forEach(function (b) {
          b.addEventListener("click", function () { named = b.getAttribute("data-limit"); render(); });
        });
        var cf = el.querySelector("[data-commit-final]");
        if (cf) cf.addEventListener("click", function () {
          var st = routeStatus(sc, traced);
          var ok = (verdict === "violation") === (st.bT || st.bC);
          try {
            window.localStorage.setItem("pd_wtp_" + sc.id, JSON.stringify(
              { total: st.total, common: st.common, verdict: verdict, named: named, ok: ok }));
          } catch (e) {}
          phase = "autopsy"; render();
        });
      }
      var ag = el.querySelector("[data-again]");
      if (ag) ag.addEventListener("click", function () { traced = []; verdict = null; named = null; phase = "play"; render(); });
      var bk2 = el.querySelector("[data-back]");
      if (bk2) bk2.addEventListener("click", function () { phase = "picker"; render(); });
    }
    render();
  }
  window.PDWalkPath = { mount: mount, _autopsyLines: autopsyLines, _sums: sums };
})();
'''

def main():
    errs = validate()
    if errs:
        print('SHIP GATE FAILED — nothing emitted:')
        for e in errs:
            print('  -', e)
        raise SystemExit(1)
    data = payload()
    made = [emit_site_data(data), emit_webapp(data), emit_app(data),
            emit_appendix()] + emit_engine()
    for sc in SCENARIOS:
        crow, _ = crow_feet(sc)
        facts = '; '.join(
            f'{r["name"].split(" — ")[0]}: {route_facts(sc, r)[0]} ft / {route_facts(sc, r)[1]} ft common / {route_facts(sc, r)[2]}'
            for r in sc['routes'])
        print(f'  {sc["id"]}: crow {crow} ft · {facts}')
    print('gen_walkpath: gate green; wrote')
    for p in made:
        print('  ', p)

if __name__ == '__main__':
    main()
