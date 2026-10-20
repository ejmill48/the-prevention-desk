#!/usr/bin/env python3
"""THE WHY ROUND (NGR-04) — generator + ship gate (Gold Games W3, 2026-10-19).

    python3 ~/workspace/tmp-build/gen_whyround.py

Form (digest §5 + build record G4): inside the practice flow, AFTER the
answer commit (and after the Call Your Shot commit where it rides), BEFORE
any reveal — (1) build the causal chain by tapping clause tiles into order
(tile ORDER is the generation; never pick-the-explanation MCQ), then
(2) pick the one tile of three that states why the runner-up answer fails.
The reveal then lands as the host flow already does, plus a per-item why
readout (full match / one transposition naming the swapped pair / chain
broken with the authored order; runner-up tile right or wrong with the
correct fail reason). NO aggregates, NO percentages, NO cross-item
summaries anywhere.

Content source of truth lives HERE: 12 EMT items whose live-bank
explanations carry an explicit causal chain. Every tile is authored FROM
the item's own explanation/stem — no fact appears in a tile that is not in
the item's explanation or stem. Distractor tiles are plausible clauses
that are FALSE against the item's own explanation/citation. The runner-up
is the item's strongest wrong option (the bank carries no pick data, so
the choice is SME judgment — stated in the appendix).

Emits:
  - files/site/whyround-data.js      (const WHYROUND — full set payload)
  - files/site/whyround.js           (PDWhyRound engine — site)
  - files/app/whyround.js            (the same engine, byte-identical)
  - files/app/data.js                (WRM span, PD-KEYED, appended/replaced)
  - webapp/lib/whyround-data.ts      (tiles-only entries for the webapp)
  - hidden_files/gold-games/why-round-bank.md  (audit appendix)

Ship gate (FAIL CLOSED): every covered item must exist in the live EMT
bank with a non-empty explanation; carry 3-5 chain tiles; 2-3 distractor
tiles; exactly 3 fail tiles with exactly 1 marked correct; a runner-up
that is a real wrong option of the item; and tile texts unique per item.
Any violation stops the build before a single byte is emitted.
"""
import json, os, sys

GOAL = os.path.expanduser('~/workspace/goals/side-business-red-tag-prep-exam-products')
BANK_PATH = os.path.join(GOAL, 'webapp/data/questions/emt.json')

def W(chain, distractors, runner_up, fails):
    """fails = list of (text, is_correct) — exactly one True."""
    return {'chain': chain, 'distractors': distractors,
            'runnerUp': runner_up,
            'fails': [{'t': t, 'ok': bool(ok)} for t, ok in fails]}

ITEMS = {}

# =====================================================================
# emt-013 — nitro + sildenafil (the PDE5 chain; mandatory per G4)
# =====================================================================
ITEMS['emt-013'] = W(
    chain=[
        'He took sildenafil about 12 hours ago — inside the 24-hour window for that drug',
        'Nitroglycerin and erectile-dysfunction drugs both lower blood pressure',
        'Taken together, they can cause a severe, dangerous drop in blood pressure',
        'Recent use is a hard contraindication — and there is no half-dose workaround at the EMT level',
        'Withhold the nitro, transport promptly, and notify the hospital',
    ],
    distractors=[
        'His systolic of 118 is too low to risk any medication',
        'Sildenafil is fully out of his system after about 6 hours',
        'Severe chest pain matters more than the medication history',
    ],
    runner_up=1,  # "Assist with the nitroglycerin — 12 hours is long enough"
    fails=[
        ('Twelve hours is still inside the 24-hour window for sildenafil — the drug has not cleared, so the contraindication still stands.', True),
        ('His blood pressure of 118 is below the floor for nitro, so the dose was unsafe on pressure alone.', False),
        ('It would have been safe because he has taken nitroglycerin before without a problem.', False),
    ])

# =====================================================================
# emt-066 — nitro vs the blood-pressure floor (the digest's chain)
# =====================================================================
ITEMS['emt-066'] = W(
    chain=[
        'Nitroglycerin dilates blood vessels',
        'Dilation drops blood pressure further',
        'His systolic is 96 — already below the protocol floor of 110',
        'A pressure that low has no margin, so the dose is a contraindication, full stop',
        'Withhold the nitro, transport promptly, and recheck his blood pressure en route',
    ],
    distractors=[
        'Pain this severe waives the blood-pressure floor',
        'A half tablet would stay under the limit',
        'Once the nitro is withheld, his pressure no longer needs rechecking',
    ],
    runner_up=0,  # "Assist with the nitroglycerin anyway — the pain is severe"
    fails=[
        ('Pain severity does not waive the floor — a systolic below the protocol minimum is a contraindication, full stop.', True),
        ('Nitro stops relieving pain once the pressure is low, so the dose would do no good anyway.', False),
        ('The blood-pressure floor applies only to a patient’s first-ever dose of nitro.', False),
    ])

# =====================================================================
# emt-025 — unresponsive diabetic: nothing by mouth
# =====================================================================
ITEMS['emt-025'] = W(
    chain=[
        'He is unresponsive, so he cannot protect his airway',
        'Anything placed in his mouth — gel included — can be aspirated into his lungs',
        'So nothing goes by mouth: manage his airway and provide oxygen',
        'Transport rapidly and request ALS for IV dextrose or glucagon',
    ],
    distractors=[
        'Glucose gel absorbs safely through the cheek, even in an unresponsive patient',
        'Because he is breathing adequately, his airway is protected',
        'Waiting is safe — low blood sugar corrects itself given time',
    ],
    runner_up=0,  # "Squirt glucose gel into his cheek so it absorbs slowly"
    fails=[
        ('An unresponsive patient cannot protect his airway — gel placed in the mouth can be aspirated into the lungs.', True),
        ('The gel would have worked, but it absorbs too slowly to matter here.', False),
        ('Oral glucose is only a problem once the patient stops breathing.', False),
    ])

# =====================================================================
# emt-080 — infant choking: back blows + chest thrusts, never abdominal
# =====================================================================
ITEMS['emt-080'] = W(
    chain=[
        'An infant’s liver sits exposed below the ribs',
        'Abdominal thrusts land where that liver sits and can rupture it',
        'So the adult technique is out for a baby under one year',
        'The sequence is 5 firm back blows, then 5 chest thrusts, repeated',
    ],
    distractors=[
        'Infants get the same abdominal thrusts as adults, just gentler',
        'A blind finger sweep clears whatever the back blows loosen',
        'Back blows are skipped because an infant’s ribs are too fragile for them',
    ],
    runner_up=0,  # "Abdominal thrusts, the same as for an adult"
    fails=[
        ('An infant’s liver sits exposed below the ribs, where abdominal thrusts can rupture it — that is why babies get back blows and chest thrusts instead.', True),
        ('Abdominal thrusts are fine for infants as long as they are gentle.', False),
        ('The technique changes because an infant cannot be held head-down for back blows.', False),
    ])

# =====================================================================
# emt-002 — snoring respirations: the tongue
# =====================================================================
ITEMS['emt-002'] = W(
    chain=[
        'An unresponsive patient loses muscle tone',
        'Without tone, the tongue falls against the back of the throat',
        'That partial blockage produces snoring respirations',
        'The fix is mechanical: open the airway with a head tilt–chin lift and keep it open',
    ],
    distractors=[
        'Snoring means fluid has pooled in the lower airways',
        'A completely obstructed airway produces the loudest snoring',
        'Snoring means the vocal cords have swollen shut',
    ],
    runner_up=0,  # "Fluid in the lower airways"
    fails=[
        ('Fluid in the airway produces gurgling, not snoring — snoring is the tongue fallen against the back of the throat.', True),
        ('Fluid is the cause, but it sits too deep to reach with suction.', False),
        ('Fluid causes snoring only in patients who are lying flat.', False),
    ])

# =====================================================================
# emt-003 — gurgling: suction, 15-second adult passes
# =====================================================================
ITEMS['emt-003'] = W(
    chain=[
        'Gurgling means liquid in the airway — suction it',
        'Suctioning also pulls oxygen out of the airway',
        'So the airway is cleared in short bursts, re-oxygenating between passes',
        'For an adult, each suction pass is limited to 15 seconds',
    ],
    distractors=[
        'Each adult suction pass may run a full 30 seconds',
        'The time limit exists to keep the suction unit from overheating',
        'Longer passes are fine as long as the catheter stays in the mouth',
    ],
    runner_up=2,  # "10 seconds at a time"
    fails=[
        ('10 seconds is the limit for a child — the adult limit is 15 seconds per pass.', True),
        ('10 seconds is too short to move any fluid at all.', False),
        ('The limit dropped to 10 seconds when suction units became stronger.', False),
    ])

# =====================================================================
# emt-005 — apneic with a pulse: one breath every 6 seconds
# =====================================================================
ITEMS['emt-005'] = W(
    chain=[
        'She is apneic but has a strong pulse — she needs ventilation, about 10 breaths a minute',
        'Each breath is just enough to make the chest rise',
        'Over-ventilating raises the pressure inside the chest',
        'That pressure drops blood return to the heart — and squeezing too hard or fast can cause vomiting and aspiration',
    ],
    distractors=[
        'Faster ventilation makes up for the minutes she went without breathing',
        'Raised pressure inside the chest pushes more blood back to the heart',
        'Extra oxygen cannot hurt, so faster is always safer',
    ],
    runner_up=1,  # "Every 3 seconds"
    fails=[
        ('Every 3 seconds doubles the rate — over-ventilation raises pressure inside the chest, drops blood return to the heart, and risks vomiting and aspiration.', True),
        ('The rate only starts to matter once she is breathing on her own again.', False),
        ('Every 3 seconds is right, but only for the first minute of ventilations.', False),
    ])

# =====================================================================
# emt-008 — 6 shallow breaths a minute: ventilation, not just oxygen
# =====================================================================
ITEMS['emt-008'] = W(
    chain=[
        'A mask only delivers oxygen to a patient who is moving air',
        'At 6 shallow breaths a minute, he is barely moving air',
        'His problem is ventilation, not just oxygenation',
        'He needs you to breathe for him — a bag-valve mask with high-flow oxygen',
    ],
    distractors=[
        'A nonrebreather at 15 L/min corrects any hypoxia by itself',
        'Shallow breaths still move plenty of air as long as the rate is steady',
        'Coaching him to breathe deeper fixes inadequate ventilation',
    ],
    runner_up=0,  # "Agree — a nonrebreather at 15 L/min will correct the hypoxia"
    fails=[
        ('A mask only delivers oxygen to a patient who is moving air — at 6 shallow breaths a minute he needs ventilation, not just oxygen.', True),
        ('The nonrebreather fails because 15 L/min is too low a flow rate.', False),
        ('Oxygen through a tight-sealing mask would reverse the overdose itself.', False),
    ])

# =====================================================================
# emt-033 — prolapsed cord: take the pressure off
# =====================================================================
ITEMS['emt-033'] = W(
    chain=[
        'A loop of cord is presenting ahead of the baby',
        'With every contraction, the cord gets squeezed between the baby and the pelvis',
        'That squeeze cuts off the baby’s oxygen',
        'Take the pressure off — a gloved hand lifting the presenting part, the mother positioned hips-up — and hold it all the way to the hospital',
    ],
    distractors=[
        'Pushing harder delivers the baby before the cord is harmed',
        'The cord should be pushed back inside to protect it',
        'Clamping and cutting the cord removes the obstruction',
    ],
    runner_up=2,  # "Have the mother push as hard as possible…"
    fails=[
        ('Pushing drives the baby down onto the cord and squeezes it harder with every contraction — the opposite of taking the pressure off it.', True),
        ('Pushing is the right move, but only between contractions.', False),
        ('The cord is in danger only during the delivery itself, not before it.', False),
    ])

# =====================================================================
# emt-074 — post-naloxone, breathing but unprotected: the recovery position
# =====================================================================
ITEMS['emt-074'] = W(
    chain=[
        'He is breathing on his own but cannot reliably protect his airway',
        'On his side, gravity drains vomit and secretions out of the mouth',
        'So drainage goes out instead of into his lungs',
        'The position also helps keep the tongue forward — on his side, with suction ready',
    ],
    distractors=[
        'Flat on his back, secretions drain safely down the throat',
        'Sitting upright is safest because his breathing is adequate',
        'Prone is the draining position for a patient who cannot protect his airway',
    ],
    runner_up=0,  # "Flat on his back with a pillow under his head"
    fails=[
        ('Flat on his back, vomit and secretions pool at the back of the throat — the aspiration setup for a patient who cannot protect his airway.', True),
        ('Lying flat is fine because his breathing rate is normal.', False),
        ('A pillow under his head opens the airway enough to make his back safe.', False),
    ])

# =====================================================================
# emt-100 — epiglottitis: change nothing
# =====================================================================
ITEMS['emt-100'] = W(
    chain=[
        'His epiglottis is swollen and balanced over his airway',
        'Agitation, lying flat, or anything in his mouth can tip swelling and spasm into complete obstruction',
        'So the care is to change nothing',
        'Keep him upright and calm in his parent’s arms, give oxygen as tolerated, and transport rapidly',
    ],
    distractors=[
        'A quick look in the throat confirms the swelling before transport',
        'Lying him flat makes the airway easier to manage',
        'An oral airway holds the swollen epiglottis open',
    ],
    runner_up=0,  # "Look in his throat with a tongue depressor to check for swelling"
    fails=[
        ('Anything in the mouth — a tongue depressor included — can tip the swollen epiglottis into spasm and complete obstruction.', True),
        ('Looking in the throat is unsafe only while he is crying.', False),
        ('A tongue depressor is too soft to trigger a spasm.', False),
    ])

# =====================================================================
# emt-124 — postpartum hemorrhage: the boggy uterus
# =====================================================================
ITEMS['emt-124'] = W(
    chain=[
        'Her uterus is soft and boggy — a relaxed muscle',
        'A relaxed uterus cannot clamp its own vessels',
        'That is why she is bleeding heavily',
        'Fundal massage mechanically stimulates the uterus to contract and firm up',
    ],
    distractors=[
        'Packing the vagina stops the bleeding at its source',
        'The bleeding stops on its own once the placenta delivers',
        'A boggy uterus is exhausted and cannot contract again',
    ],
    runner_up=0,  # "Pack the vagina tightly with towels to stop the bleeding"
    fails=[
        ('Packing hides the bleeding without stopping it — the relaxed uterus keeps bleeding behind the pack, out of sight.', True),
        ('Packing fails only because towels are not sterile.', False),
        ('Packing would work if it were simply tight enough.', False),
    ])

ORDER = ['emt-013', 'emt-066', 'emt-025', 'emt-080', 'emt-002', 'emt-003',
         'emt-005', 'emt-008', 'emt-033', 'emt-074', 'emt-100', 'emt-124']

# =====================================================================
# Ship gate — fail closed
# =====================================================================

def load_bank():
    bank = json.load(open(BANK_PATH, encoding='utf-8'))
    return {q['id']: q for q in bank}

def validate(bank):
    errs = []
    if set(ITEMS) != set(ORDER):
        errs.append(f'ORDER does not match ITEMS: {sorted(set(ITEMS) ^ set(ORDER))}')
    if len(ORDER) != 12:
        errs.append(f'coverage must be exactly 12 items, got {len(ORDER)}')
    for qid in ORDER:
        w = ITEMS.get(qid)
        if w is None:
            continue
        q = bank.get(qid)
        if q is None:
            errs.append(f'{qid}: not in the live EMT bank')
            continue
        if not (q.get('explanation') or '').strip():
            errs.append(f'{qid}: live-bank explanation is empty')
        if not (3 <= len(w['chain']) <= 5):
            errs.append(f'{qid}: chain has {len(w["chain"])} tiles, need 3-5')
        if not (2 <= len(w['distractors']) <= 3):
            errs.append(f'{qid}: {len(w["distractors"])} distractor tiles, need 2-3')
        if len(w['fails']) != 3:
            errs.append(f'{qid}: {len(w["fails"])} fail tiles, need exactly 3')
        n_ok = sum(1 for f in w['fails'] if f['ok'])
        if n_ok != 1:
            errs.append(f'{qid}: {n_ok} correct fail tiles, need exactly 1')
        ru = w['runnerUp']
        if not (0 <= ru < len(q['options'])):
            errs.append(f'{qid}: runnerUp index {ru} out of range')
        elif ru == q['answerIndex']:
            errs.append(f'{qid}: runnerUp is the correct option')
        texts = w['chain'] + w['distractors'] + [f['t'] for f in w['fails']]
        if any(not t.strip() for t in texts):
            errs.append(f'{qid}: an empty tile text')
        if len(set(texts)) != len(texts):
            errs.append(f'{qid}: duplicate tile texts within the item')
    return errs

# =====================================================================
# Payload + emission
# =====================================================================

def norm_stem(s):
    return ' '.join((s or '').lower().split())

def payload(bank):
    items = {}
    by_stem = {}
    for qid in ORDER:
        q = bank[qid]
        w = ITEMS[qid]
        items[qid] = {
            'chain': w['chain'], 'distractors': w['distractors'],
            'runnerUp': w['runnerUp'], 'fails': w['fails'],
            'item': {'id': qid, 'domain': q['domain'], 'stem': q['stem'],
                     'options': q['options'], 'answerIndex': q['answerIndex'],
                     'explanation': q['explanation'],
                     'citation': q.get('citation')},
        }
        by_stem[norm_stem(q['stem'])] = qid
    return {'order': ORDER, 'items': items, 'byStem': by_stem}

def emit_site_data(data):
    p = os.path.join(GOAL, 'files/site/whyround-data.js')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* THE WHY ROUND (NGR-04) — covered-item data, generated by\n')
        f.write('   gen_whyround.py (Gold Games W3). Do not hand-edit; regenerate.\n')
        f.write('   Tiles are authored FROM each item\'s live-bank explanation. */\n')
        f.write('const WHYROUND = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    return p

def emit_webapp(data):
    p = os.path.join(GOAL, 'webapp/lib/whyround-data.ts')
    slim = {'order': data['order'],
            'items': {qid: {'chain': e['chain'], 'distractors': e['distractors'],
                            'runnerUp': e['runnerUp'], 'fails': e['fails']}
                      for qid, e in data['items'].items()}}
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* THE WHY ROUND (NGR-04) — generated by gen_whyround.py (Gold Games W3).\n')
        f.write('   Do not hand-edit; regenerate. Tiles-only: stems/options/explanations\n')
        f.write('   come from the live bank (webapp/data/questions/emt.json). */\n')
        f.write('export interface WhyFail { t: string; ok: boolean }\n')
        f.write('export interface WhyEntry {\n  chain: string[]; distractors: string[];\n'
                '  runnerUp: number; fails: WhyFail[];\n}\n')
        f.write('export interface WhyRoundData { order: string[]; items: Record<string, WhyEntry> }\n')
        f.write('export const WHYROUND_DATA: WhyRoundData = ' +
                json.dumps(slim, ensure_ascii=False, indent=1) + ';\n')
    return p

SPAN_BEGIN = '/*PD-KEYED-BEGIN:WRM*/'
SPAN_END = '/*PD-KEYED-END:WRM*/'
def emit_app(data):
    p = os.path.join(GOAL, 'files/app/data.js')
    src = open(p, encoding='utf-8').read()
    span = (SPAN_BEGIN + '\nconst WHYROUND = ' + json.dumps(data, ensure_ascii=False) +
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
    for p in (os.path.join(GOAL, 'files/site/whyround.js'),
              os.path.join(GOAL, 'files/app/whyround.js')):
        with open(p, 'w', encoding='utf-8') as f:
            f.write(ENGINE_JS)
        paths.append(p)
    return paths

def emit_appendix(bank):
    p = os.path.join(GOAL, 'hidden_files/gold-games/why-round-bank.md')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    lines = ['# The Why Round — content bank appendix (NGR-04, Gold Games W3)',
             '',
             'Generated by `gen_whyround.py` from the authored content in that file — do not hand-edit;',
             'regenerate. Every tile is authored FROM the item\'s own live-bank explanation (the causal',
             'source text); no fact appears in a tile that is not in the item\'s explanation or stem.',
             'The runner-up is the item\'s strongest wrong option, chosen by SME judgment — the bank',
             'carries no pick data, so no "most-chosen" claim is made anywhere. Distractor tiles are',
             'plausible clauses that are false against the item\'s own explanation/citation.',
             'The W6 play-tester audits chain order, distractor falsity, and fail-tile keys from this file.',
             '',
             f'Coverage: {len(ORDER)} EMT items — ' + ', '.join(ORDER) + '.',
             '']
    for qid in ORDER:
        q = bank[qid]
        w = ITEMS[qid]
        lines.append(f'## {qid} — {q["stem"][:90]}…')
        lines.append('')
        lines.append(f'- **Stem (short):** {q["stem"]}')
        lines.append(f'- **Correct answer:** {q["options"][q["answerIndex"]]}')
        lines.append(f'- **Runner-up (option {w["runnerUp"] + 1}):** {q["options"][w["runnerUp"]]}')
        lines.append('- **Chain, in authored order:**')
        for i, t in enumerate(w['chain'], 1):
            lines.append(f'  {i}. {t}')
        lines.append('- **Distractor tiles (plausible, false):**')
        for t in w['distractors']:
            lines.append(f'  - {t}')
        lines.append('- **"Why it fails" tiles (exactly one correct):**')
        for f in w['fails']:
            lines.append(f'  - {"✓ CORRECT — " if f["ok"] else "✗ "}{f["t"]}')
        lines.append(f'- **Source (the item\'s live-bank explanation):** {q["explanation"]}')
        lines.append(f'- **Citation:** {q.get("citation")}')
        lines.append('')
    open(p, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    return p

ENGINE_JS = r'''/* THE WHY ROUND (NGR-04) — PDWhyRound engine (Gold Games W3, 2026-10-19).
   Generated by gen_whyround.py — do not hand-edit; regenerate.
   Byte-identical on the site and in the app (the Daily Board pattern).

   In-flow contract: a host practice flow calls PDWhyRound.forQuestion(q)
   after the answer commit (and the Call Your Shot commit where it rides).
   An entry means the why step runs BEFORE any reveal; runFlow renders it
   into the host's feedback host and calls done(result) when both steps
   commit; the host then reveals exactly as it always did and appends
   PDWhyRound.readoutHTML(entry, result) — per-item facts only.
   No entry (or no data) means the host flow is untouched, byte for byte. */
(function () {
  "use strict";
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function hash(t) {
    var h = 0x811c9dc5;
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }
  function shuffled(arr, seed) {
    var a = arr.slice(), s = (seed % 2147483646) + 1, i, j, t;
    for (i = a.length - 1; i > 0; i--) {
      s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
      j = s % (i + 1); t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function normStem(s) { return String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); }
  function data() { return (typeof WHYROUND !== "undefined") ? WHYROUND : null; }
  function styleOnce() {
    if (document.getElementById("pd-why-style")) return;
    var st = document.createElement("style");
    st.id = "pd-why-style";
    st.textContent =
      ".wr-box{border:2px solid var(--ink,#22262A);border-radius:10px;padding:14px;margin-top:12px;background:#fff}" +
      ".wr-slots{display:flex;flex-direction:column;gap:8px;margin:10px 0}" +
      ".wr-slot{min-height:48px;border:2px dashed #9aa3ab;border-radius:10px;padding:10px 12px;font:inherit;text-align:left;background:#F7F4EE;cursor:pointer}" +
      ".wr-slot.filled{border-style:solid;border-color:var(--ink,#22262A);background:#fff;font-weight:600}" +
      ".wr-slot .wr-n{color:#B3271E;font-weight:800;margin-right:8px}" +
      ".wr-pool{display:flex;flex-direction:column;gap:8px;margin:10px 0}" +
      ".wr-tile{min-height:48px;border:2px solid var(--ink,#22262A);border-radius:10px;padding:10px 12px;font:inherit;font-weight:600;text-align:left;background:#fff;cursor:pointer}" +
      ".wr-tile:disabled{opacity:.4;cursor:default}" +
      ".wr-check{min-height:52px;padding:12px 22px;border-radius:10px;border:2px solid #B3271E;background:#B3271E;color:#fff;font:inherit;font-weight:700;cursor:pointer}" +
      ".wr-check:disabled{opacity:.45;cursor:default}" +
      ".wr-fail{display:block;width:100%;margin:8px 0}" +
      ".wr-head{font-weight:800;margin:0 0 4px}" +
      ".wr-sub{color:var(--slate,#5A6570);margin:0 0 6px}";
    document.head.appendChild(st);
  }
  function entryFor(id) {
    var d = data(); if (!d || !d.items[id]) return null;
    var e = d.items[id];
    return { id: id, chain: e.chain, distractors: e.distractors,
             runnerUp: e.runnerUp, runnerUpText: e.item.options[e.runnerUp],
             fails: e.fails, item: e.item };
  }
  function forQuestion(q) {
    var d = data(); if (!d || !q) return null;
    if (q.id && d.items[q.id]) {
      var e = entryFor(q.id);
      if (q.options && q.options[e.runnerUp] != null) e.runnerUpText = q.options[e.runnerUp];
      return e;
    }
    var id = d.byStem && d.byStem[normStem(q.stem)];
    if (id) {
      var e2 = entryFor(id);
      if (q.options && q.options[e2.runnerUp] != null) e2.runnerUpText = q.options[e2.runnerUp];
      return e2;
    }
    return null;
  }
  function scoreChain(entry, placedIds) {
    var want = entry.chain.map(function (_, i) { return "c" + i; });
    var i, same = placedIds.length === want.length;
    if (same) { for (i = 0; i < want.length; i++) if (placedIds[i] !== want[i]) { same = false; break; } }
    if (same) return { kind: "full", pair: null };
    var a = placedIds.slice().sort().join("|"), b = want.slice().sort().join("|");
    if (a === b) {
      var diff = [];
      for (i = 0; i < want.length; i++) if (placedIds[i] !== want[i]) diff.push(i);
      if (diff.length === 2) {
        return { kind: "swap", pair: [entry.chain[diff[0]], entry.chain[diff[1]]] };
      }
    }
    return { kind: "broken", pair: null };
  }
  function readoutHTML(entry, r) {
    if (!r) return "";
    var chainLine = entry.chain.join(" → ");
    var h = '<div class="wr-readout">';
    if (r.kind === "full") {
      h += '<p><b>Why Round:</b> your chain matched the full causal order, link for link.</p>';
    } else if (r.kind === "swap") {
      h += '<p><b>Why Round:</b> your chain had one swap — <b>“' + esc(r.pair[0]) + '”</b> and <b>“' +
           esc(r.pair[1]) + '”</b> trade places. The chain runs: ' + esc(chainLine) + '.</p>';
    } else {
      h += '<p><b>Why Round:</b> the chain runs: ' + esc(chainLine) + '.</p>';
    }
    var cf = entry.fails.filter(function (f) { return f.ok; })[0];
    if (r.runnerOk) {
      h += '<p><b>Runner-up:</b> you had it — “' + esc(entry.runnerUpText) + '” fails because ' +
           esc(cf ? cf.t : "") + '</p>';
    } else {
      h += '<p><b>Runner-up:</b> “' + esc(entry.runnerUpText) + '” fails because ' +
           esc(cf ? cf.t : "") + '</p>';
    }
    return h + "</div>";
  }
  /* Step 1 (chain builder) then step 2 (runner-up), rendered into host.
     done(result) fires once, after the runner-up tile commits. */
  function runFlow(host, entry, done) {
    styleOnce();
    var tiles = entry.chain.map(function (t, i) { return { id: "c" + i, t: t }; })
      .concat(entry.distractors.map(function (t, i) { return { id: "d" + i, t: t }; }));
    tiles = shuffled(tiles, hash("wr:" + entry.id));
    var placed = []; // tile ids, in slot order
    var byId = {}; tiles.forEach(function (x) { byId[x.id] = x; });
    function renderStep1() {
      var slots = "";
      for (var i = 0; i < entry.chain.length; i++) {
        var pid = placed[i];
        slots += '<button type="button" class="wr-slot' + (pid ? " filled" : "") +
          '" data-slot="' + i + '"' + (pid ? "" : " disabled") + '><span class="wr-n">' + (i + 1) +
          "</span>" + (pid ? esc(byId[pid].t) : "Tap a tile below to place link " + (i + 1)) + "</button>";
      }
      var pool = tiles.map(function (x) {
        var used = placed.indexOf(x.id) >= 0;
        return '<button type="button" class="wr-tile" data-tile="' + x.id + '"' +
          (used ? " disabled" : "") + ">" + esc(x.t) + "</button>";
      }).join("");
      host.innerHTML = '<div class="wr-box"><p class="wr-head">🧩 The Why Round — build the why</p>' +
        '<p class="wr-sub">Put the causal chain in order. Some tiles do not belong — leave them out. ' +
        "Tap a placed link to send it back.</p>" +
        '<div class="wr-slots">' + slots + '</div><div class="wr-pool">' + pool + "</div>" +
        '<p><button type="button" class="wr-check" id="wr-check"' +
        (placed.length === entry.chain.length ? "" : " disabled") + ">Check my chain</button></p></div>";
      host.querySelectorAll("[data-tile]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (placed.length < entry.chain.length) { placed.push(b.getAttribute("data-tile")); renderStep1(); }
        });
      });
      host.querySelectorAll("[data-slot]").forEach(function (b) {
        b.addEventListener("click", function () {
          var i = parseInt(b.getAttribute("data-slot"), 10);
          if (placed[i]) { placed.splice(i, 1); renderStep1(); }
        });
      });
      var chk = document.getElementById("wr-check");
      if (chk) chk.addEventListener("click", function () {
        if (placed.length !== entry.chain.length) return;
        var res = scoreChain(entry, placed.slice());
        renderStep2(res);
      });
    }
    function renderStep2(chainRes) {
      var fails = shuffled(entry.fails.map(function (f, i) { return { i: i, t: f.t, ok: f.ok }; }),
        hash("wf:" + entry.id));
      host.innerHTML = '<div class="wr-box"><p class="wr-head">🧩 The Why Round — the runner-up</p>' +
        '<p class="wr-sub">Why does this answer fail?</p>' +
        '<p><b>“' + esc(entry.runnerUpText) + '”</b></p>' +
        fails.map(function (f) {
          return '<button type="button" class="wr-tile wr-fail" data-fail="' + f.i + '">' + esc(f.t) + "</button>";
        }).join("") + "</div>";
      host.querySelectorAll("[data-fail]").forEach(function (b) {
        b.addEventListener("click", function () {
          var f = entry.fails[parseInt(b.getAttribute("data-fail"), 10)];
          done({ kind: chainRes.kind, pair: chainRes.pair, runnerOk: !!(f && f.ok) });
        });
      });
    }
    renderStep1();
  }
  /* The study set: exactly the covered items, solo, the why layer on
     every item — answer, mark (Call Your Shot labels), why, reveal. */
  function mountSet(el) {
    var d = data();
    if (!d || !d.order.length) {
      el.innerHTML = "<p>The Why Rounds set is member content on this surface.</p>";
      return;
    }
    styleOnce();
    var idx = 0, pick = null, shot = null;
    var SHOTS = [["sure", "Sure"], ["think", "Think so"], ["guess", "Guessing"]];
    function renderItem() {
      var entry = entryFor(d.order[idx]);
      var it = entry.item;
      pick = null; shot = null;
      el.innerHTML = '<div class="wr-box"><p class="wr-sub">Why Round ' + (idx + 1) + " of " +
        d.order.length + " · " + esc(it.domain) + "</p>" +
        '<p style="font-weight:700">' + esc(it.stem) + "</p>" +
        '<div class="wr-pool">' + it.options.map(function (o, j) {
          return '<button type="button" class="wr-tile" data-pick="' + j + '">' +
            String.fromCharCode(65 + j) + ". " + esc(o) + "</button>";
        }).join("") + '</div><div id="wr-set-flow"></div></div>';
      el.querySelectorAll("[data-pick]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (shot) return;
          pick = parseInt(b.getAttribute("data-pick"), 10);
          el.querySelectorAll("[data-pick]").forEach(function (x) {
            x.style.background = parseInt(x.getAttribute("data-pick"), 10) === pick ? "#22262A" : "";
            x.style.color = parseInt(x.getAttribute("data-pick"), 10) === pick ? "#F7F4EE" : "";
          });
          renderShot();
        });
      });
    }
    function renderShot() {
      var host = document.getElementById("wr-set-flow");
      host.innerHTML = '<p class="wr-head">Call your shot</p><div class="wr-pool">' +
        SHOTS.map(function (s) {
          return '<button type="button" class="wr-tile" data-shot="' + s[0] + '">' + s[1] + "</button>";
        }).join("") + "</div>";
      host.querySelectorAll("[data-shot]").forEach(function (b) {
        b.addEventListener("click", function () {
          shot = b.getAttribute("data-shot");
          var entry = entryFor(d.order[idx]);
          runFlow(host, entry, function (res) { renderReveal(entry, res); });
        });
      });
    }
    function renderReveal(entry, res) {
      var it = entry.item;
      var right = pick === it.answerIndex;
      var shotLabel = { sure: "Sure", think: "Think so", guess: "Guessing" }[shot] || "";
      var host = document.getElementById("wr-set-flow");
      host.innerHTML = '<p><b>' + (right ? "Correct. " : "Not quite — the answer is " +
        String.fromCharCode(65 + it.answerIndex) + ". ") + "</b>" + esc(it.explanation) + "</p>" +
        (shotLabel ? "<p>You said: <b>" + shotLabel + "</b>.</p>" : "") +
        readoutHTML(entry, res) +
        (it.citation ? '<p class="wr-sub">Reference: ' + esc(it.citation) + "</p>" : "") +
        '<p><button type="button" class="wr-check" id="wr-set-next">' +
        (idx === d.order.length - 1 ? "Finish the set" : "Next round") + " →</button></p>";
      document.getElementById("wr-set-next").addEventListener("click", function () {
        idx++;
        if (idx < d.order.length) renderItem();
        else el.innerHTML = '<div class="wr-box"><p class="wr-head">That’s the set — ' +
          d.order.length + ' Why Rounds, each one built from its own rationale.</p>' +
          '<p class="wr-sub">Solo study: run it again any time. The chains are the exam’s reasoning, ' +
          "in the order the reasoning actually runs.</p>" +
          '<p><button type="button" class="wr-check" id="wr-set-again">↻ Run the set again</button></p></div>';
        var ag = document.getElementById("wr-set-again");
        if (ag) ag.addEventListener("click", function () { idx = 0; renderItem(); });
      });
    }
    renderItem();
  }
  window.PDWhyRound = { forQuestion: forQuestion, entryFor: entryFor, runFlow: runFlow,
    readoutHTML: readoutHTML, scoreChain: scoreChain, mountSet: mountSet };
})();
'''

def main():
    bank = load_bank()
    errs = validate(bank)
    if errs:
        print('*** WHY ROUND SHIP GATE FAILED — nothing emitted ***')
        for e in errs:
            print('  -', e)
        sys.exit(1)
    data = payload(bank)
    paths = [emit_site_data(data), emit_webapp(data), emit_app(data),
             emit_appendix(bank)] + emit_engine()
    for p in paths:
        print('  wrote', p)
    print(f'WHY ROUND GATE GREEN: {len(ORDER)} EMT items · '
          f'chain tiles {sum(len(ITEMS[q]["chain"]) for q in ORDER)} · '
          f'distractors {sum(len(ITEMS[q]["distractors"]) for q in ORDER)} · '
          f'fail tiles {sum(len(ITEMS[q]["fails"]) for q in ORDER)} (1 correct each)')

if __name__ == '__main__':
    main()
