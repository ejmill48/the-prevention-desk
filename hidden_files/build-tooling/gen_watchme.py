#!/usr/bin/env python3
"""WATCH ME FIRST (NGR-03) — generator + ship gate (Gold Games W4, 2026-10-19).

    python3 ~/workspace/tmp-build/gen_watchme.py

Form (build record G2 + research digest §4): a scripted replay player.
A script = ordered steps, each with a scene line, the expert's think-aloud
reasoning, and the expert's next action; some steps carry a freeze point
(predict the next move + "what are you watching for?", both keyed).
Exactly ONE step per script is the planted, recoverable error: in Replay 1
the expert catches it on the face of the script (Trust Law 4 — the autopsy
labels it as the planted error, with the catch).

Fade ladder:
  R1 full — think + action visible; at freezes the student predicts
     before the step reveals.
  R2 — think blanked at exactly 2 designated steps: the student picks the
     missing reasoning from 3 options before the step reveals.
  R3 — actions blanked at every step: the student picks the action from
     3 options at each step (thinks visible); on the error step the
     student must spot what is wrong (3 options, key = the scripted
     catch) before the catch reveals.
  R4 — a handoff screen launching the family's own existing activity,
     unaided, in that activity's own surface. Watch Me First records
     only that R4 was launched (launch-only, stated honestly on the
     face — the activity carries no completion signal this engine can
     read).

Production rule (Vf dissent, adopted): every script prints its SOURCE
BASIS verbatim on its opener screen, before Replay 1 starts.
SME-authored deterministic content only — never peer video, never an
AI debrief. The autopsy prints per-step facts only: no aggregates, no
percentages, no scores-as-grades language. Progress persists locally
under pd_wmf_ keys; resumable; >=42px targets; one-thumb beats (MS-8).

Content sources (named, never reproduced beyond the givens the scripts
are built from):
  - EMT "Oxygen, Start to Finish": the patient scene is authored FROM
    live bank item emt-008's stem/explanation (a 19-year-old who
    overdosed, breathing 6 times a minute, shallow, SpO2 84%); the
    ventilation rate and over-ventilation reasoning from emt-005; the
    seal-failure reasoning from emt-009; the assembly steps echo the
    Oxygen Path Gate Circuit's gate function lines (gen_lab.py OXYGEN).
  - Radio "The Ranch House, Watched First": steps follow RADIO1's
    authored truth fields and model order (gen_lab.py RADIO1 — brief,
    scene, fields, model, notes).

Emits:
  - files/site/watchme-data.js       (const WATCHME — full payload)
  - files/site/watchme.js            (PDWatchMe engine — site)
  - files/app/watchme.js             (the same engine, byte-identical)
  - files/app/data.js                (WMF span, PD-KEYED, appended/replaced)
  - webapp/lib/watchme-data.ts       (full scripts for the webapp)
  - hidden_files/gold-games/watch-me-first-bank.md  (audit appendix)

Ship gate (FAIL CLOSED): every script must have >=6 steps, exactly 1
error step, every freeze keyed (predict 3-4 options + key in range;
watch exactly 3 options + key in range), exactly 2 R2-blank steps
designated, a non-empty source basis, think + action text on every
step, an error step carrying its catch, R2 think-options and R3
action-options and error-spot options present wherever the ladder
needs them (3 options each, the true text among them). Any violation
stops the build before a single byte is emitted.
"""
import json, os, sys

GOAL = os.path.expanduser('~/workspace/goals/side-business-red-tag-prep-exam-products')

def Q(options, key):
    return {'options': options, 'key': key}

def S(scene, think, action, freeze=None, error=False, catch=None,
      r2=False, think_wrong=None, action_wrong=None, error_wrong=None):
    d = {'scene': scene, 'think': think, 'action': action}
    if freeze:
        d['freeze'] = freeze
    if error:
        d['error'] = True
        d['catch'] = catch
    if r2:
        d['r2'] = True
    if think_wrong:
        d['thinkWrong'] = think_wrong
    if action_wrong:
        d['actionWrong'] = action_wrong
    if error_wrong:
        d['errorWrong'] = error_wrong
    return d

SCRIPTS = {}

# =====================================================================
# EMT — "Oxygen, Start to Finish"
# Patient givens are emt-008's: a 19-year-old who overdosed, breathing
# 6 times a minute with shallow, barely visible chest rise, SpO2 84%.
# No vital beyond the source stems' givens is invented anywhere below.
# =====================================================================
SCRIPTS['oxygen'] = {
 'id': 'oxygen',
 'family': 'EMT · Primary Assessment',
 'title': 'Oxygen, Start to Finish',
 'blurb': ('Watch an EMT work an inadequate-breathing call from the door '
           'to a working bag — thinking out loud the whole way, freezing '
           'at the decisions, and once reaching for the wrong device and '
           'catching it. Then the help fades: you supply the reasoning, '
           'then the actions, then you run the Oxygen Path yourself.'),
 'sourceBasis': ('Built from the NREMT/NHTSA oxygen-administration and BVM '
                 'skill-sheet structure and this Desk\u2019s reviewed EMT bank '
                 '(items emt-005, 008, 009) \u2014 an authored '
                 'teaching replay, not a recording of a real call.'),
 'r4': {'label': 'Run the Oxygen Path \u2014 the Gate Circuit',
        'hrefSite': 'lab.html#lab-emt',
        'hrefApp': 'demo.html#lab',
        'hrefWeb': '/lab/oxygen',
        'note': ('Replay 4 is the family\u2019s own run, unaided, in its own '
                 'room: the Oxygen Path Gate Circuit, gate by gate, with '
                 'nobody thinking out loud for you.')},
 'steps': [
  S(scene=('You arrive to find a 19-year-old who overdosed. He is breathing '
           '6 times a minute, with shallow, barely visible chest rise. His '
           'SpO\u2082 is 84%.'),
    think=('First thing I look at is whether he is actually moving air \u2014 '
           'not just whether a number is low. Six breaths a minute, and '
           'shallow. I count, and I watch the chest, because the rate alone '
           'never tells me the volume.'),
    action=('I move to his head, watch the chest rise, and count his '
            'breaths while my partner gets the oxygen out.'),
    action_wrong=[
        'I put the oxygen mask on first and assess his breathing once it is on',
        'I sit him upright and coach him to breathe deeper while we watch']),

  S(scene=('Your partner hands you the nasal cannula first \u2014 it is the '
           'closest device in the bag.'),
    think=('A cannula is easy, and it would not disturb him \u2014 part of my '
           'brain reaches for easy. Wait. Stop. A cannula only adds oxygen '
           'to air the patient pulls in himself, and he is barely pulling '
           'any air in.'),
    action='I set the cannula back down and reach for the bag-valve mask instead.',
    error=True,
    catch='A cannula won\u2019t move air for him \u2014 he needs the bag.',
    error_wrong=[
        'The cannula is fine \u2014 the only problem is that its flow would be set too low',
        'A cannula won\u2019t move air for him \u2014 he needs the bag.',
        'The cannula would work, but only once he is sitting upright']),

  S(scene=('With the cannula set aside, you look at the breathing again: '
           '6 a minute, shallow, SpO\u2082 84%.'),
    think=('Now I say the judgement out loud, so we both work from it: his '
           'problem is ventilation, not just oxygenation. A mask only '
           'delivers oxygen to a patient who is moving air \u2014 and he is '
           'barely moving any. He needs me to breathe for him.'),
    action='I call for the bag-valve mask, connected to oxygen.',
    r2=True,
    think_wrong=[
        'His oxygen number is low, so the fix is the highest-flow mask we carry \u2014 a nonrebreather at 15 litres a minute will correct the hypoxia on its own',
        'He is still breathing on his own, so the move is to coach him to breathe deeper and reassess in a few minutes'],
    action_wrong=[
        'I agree to the nonrebreather at 15 L/min \u2014 it will correct the hypoxia',
        'I apply the nasal cannula after all, so he is not disturbed'],
    freeze={
        'predict': Q(['A bag-valve mask connected to oxygen',
                      'A nonrebreather mask at 15 L/min',
                      'The nasal cannula, turned up',
                      'Coaching \u2014 sit him up and have him breathe deeper'], 0),
        'watch': Q(['Whether the chest actually rises with each breath',
                    'Whether the oxygen tubing is the right length',
                    'Whether he can say his name'], 0)}),

  S(scene=('The bag is out. Before it goes on his face, the oxygen path '
           'gets built \u2014 in the order the oxygen travels.'),
    think=('Oxygen starts in the cylinder: it stores the oxygen under high '
           'pressure, the supply everything downstream meters. First the '
           'tank\u2019s own gate \u2014 I crack the cylinder valve briefly '
           'before the regulator goes on, to clear the port.'),
    action=('I take the oxygen cylinder, crack its valve briefly to clear '
            'the port, then seat the pressure regulator.'),
    action_wrong=[
        'I connect the tubing to the bag first and get to the cylinder last',
        'I open the flowmeter all the way before the regulator is seated']),

  S(scene='Regulator on. Its cylinder gauge shows what is left in the tank.',
    think=('The regulator steps full tank pressure down to a working '
           'pressure the flowmeter can meter. Then the flowmeter sets the '
           'dose in litres per minute \u2014 I read it at the center of the '
           'ball, because the number is the prescription. The tubing '
           'carries the metered oxygen to the device, and I check it as I '
           'go: a kink or a loose connection silently empties the path.'),
    action=('I set the flowmeter, connect the oxygen tubing to the '
            'bag-valve mask, and run a hand along it for kinks or loose '
            'ends.'),
    action_wrong=[
        'I skip the gauge \u2014 the tank felt heavy, and that is close enough',
        'I leave the tubing coiled as it came out of the bag to save time']),

  S(scene=('The mask is over his nose and mouth, connected to oxygen. He '
           'is not breathing enough on his own \u2014 the bag is now his '
           'breathing.'),
    think=('Rate is the discipline here. An adult who needs ventilating '
           'gets about ten breaths a minute \u2014 one breath every six '
           'seconds, just enough to make the chest rise. Faster is not '
           'better: over-ventilating raises the pressure inside the chest, '
           'drops blood return to the heart, and can cause vomiting and '
           'aspiration.'),
    action=('I squeeze the bag once every six seconds, watching for the '
            'chest to rise with each breath.'),
    r2=True,
    think_wrong=[
        'He has gone without enough air, so I squeeze fast at first to catch him up, then slow down once his colour improves',
        'The bag should be squeezed continuously, as fast as it refills \u2014 extra oxygen cannot hurt'],
    action_wrong=[
        'I squeeze the bag every three seconds until his SpO\u2082 climbs',
        'I squeeze continuously, as fast as the bag can be squeezed']),

  S(scene=('The first squeezes go in \u2014 but you hear air escaping around '
           'the mask, and the chest rise is poor.'),
    think=('Air leaking at the face and no chest rise \u2014 I do not squeeze '
           'harder or faster. No chest rise with air escaping around the '
           'mask means the seal is failing; that is the most common '
           'bag-valve mask problem there is. Speed and bag size do not '
           'matter if the air never reaches the lungs.'),
    action=('I reset the mask with a two-handed E-C clamp seal and '
            'reposition his head, while my partner takes over squeezing '
            'the bag.'),
    action_wrong=[
        'I squeeze the bag harder and faster to force the air past the leak',
        'I switch to a smaller bag, which should seal more easily']),

  S(scene=('With the seal reset, the chest rises with each squeeze. A '
           'minute in, you stop and look again.'),
    think=('Now I reassess the thing I came to fix: is air moving? I watch '
           'the chest rise, I recount the rate I am giving, and I notice '
           'whether he is starting to breathe with me. The job was never '
           'the bag \u2014 the job is air moving, and I keep checking that '
           'it is.'),
    action=('I reassess his breathing and chest rise, keep ventilating at '
            'one breath every six seconds, and get ready to move.'),
    action_wrong=[
        'I switch him to the nonrebreather now that the chest rises',
        'I stop ventilating \u2014 fixing the seal solved the problem'],
    freeze={
        'predict': Q(['Keep ventilating with the bag-valve mask and reassess as you go',
                      'Switch him to the nonrebreather now that the chest rises',
                      'Stop ventilating \u2014 the seal fix solved the problem',
                      'Turn the flow down and coach him to breathe on his own'], 0),
        'watch': Q(['Chest rise and air movement with every breath',
                    'The colour of the oxygen tubing',
                    'Whether anyone is filming the call'], 0)}),
 ],
}

# =====================================================================
# Radio — "The Ranch House, Watched First"
# Steps follow RADIO1's authored truth fields in the model's own order:
# building -> conditions -> occupants -> actions -> needs, inside the
# who-and-where opening the model's notes describe. The model text is
# RADIO1's, carried as the final step's action (named, not reproduced
# anywhere else).
# =====================================================================
SCRIPTS['radio'] = {
 'id': 'radio',
 'family': 'Firefighter I · Size-up & reports',
 'title': 'The Ranch House, Watched First',
 'blurb': ('Watch a first-due officer build the ranch-house size-up '
           'transmission element by element \u2014 thinking out loud, '
           'freezing at the choices, and once reaching for the mic before '
           'the walk was done and catching it. Then the help fades: you '
           'supply the reasoning, then the moves, then you run Radio '
           'Reports yourself.'),
 'sourceBasis': ('Built from the Lab\u2019s authored ranch-house model '
                 'report (LAB-E) and standard size-up practice \u2014 an '
                 'authored teaching replay, not a recording of a real call.'),
 'r4': {'label': 'Run Radio Reports \u2014 The Ranch House',
        'hrefSite': 'lab.html#lab-radio',
        'hrefApp': 'demo.html#lab',
        'hrefWeb': '/lab/radio1',
        'note': ('Replay 4 is the family\u2019s own run, unaided, in its own '
                 'room: the ranch-house Radio Reports scenario \u2014 '
                 'compose it, critique it, then read the coverage readout '
                 'and the model. Nothing here walks it for you.')},
 'steps': [
  S(scene=('You arrive first. Smoke is pushing from the eaves of a '
           'one-story ranch; a neighbor on the lawn says everyone is out '
           'and the fire is in the kitchen. Your crew is ready to stretch. '
           'Dispatch \u2014 and every company still rolling \u2014 is '
           'waiting on your voice.'),
    think=('Before my mouth opens, my eyes do the work. I build the report '
           'in the order the next companies think: who and where, the '
           'building, what I see, what I\u2019m doing, what I need. Nothing '
           'extra \u2014 every extra word is airtime another company '
           'can\u2019t use.'),
    action=('I start the size-up walk \u2014 front of the house first, '
            'taking in the building and what is showing.'),
    action_wrong=[
        'I transmit the full report from the cab before stepping out',
        'I send my crew in first and size up while they stretch'],
    freeze={
        'predict': Q(['Who you are and where you are \u2014 Engine 12, on scene at 412 Alder Street',
                      'The full list of everything you need, before anything else',
                      'The smoke conditions, in as much detail as possible',
                      'Your crew\u2019s names and riding positions'], 0),
        'watch': Q(['The building, what is showing, and the sides you have not seen yet',
                    'The fastest place to park the second engine',
                    'Whether the neighbours are filming'], 0)}),

  S(scene=('From the front, the picture looks complete: smoke from the '
           'eaves, a kitchen fire reported. Your thumb is on the mic '
           'button.'),
    think=('It would be easy to transmit right now \u2014 the front looks '
           'complete, and everyone is waiting. Wait. I haven\u2019t seen '
           'the Charlie side yet \u2014 walk it first. A report built on '
           'three sides of a four-sided problem sends every company in '
           'with my blind spot built into it.'),
    action='I take my thumb off the mic and walk the C-side before I transmit anything.',
    error=True,
    catch='I haven\u2019t seen the Charlie side yet \u2014 walk it first.',
    error_wrong=[
        'The channel is the problem \u2014 dispatch may not be listening yet',
        'I haven\u2019t seen the Charlie side yet \u2014 walk it first.',
        'The order is the problem \u2014 the needs should go out before the building']),

  S(scene=('C-side walked \u2014 nothing from the rear changes the picture. '
           'Back at the front, the report starts to build.'),
    think=('First facts after who-and-where: the building, in one plain '
           'phrase. One-story single-family residence. Not a construction '
           'lecture, not a guess at what is inside \u2014 the shape of the '
           'problem, so a company still two blocks out can picture it.'),
    action='I put the building into the transmission: \u201cOne-story single-family residence\u2026\u201d',
    r2=True,
    think_wrong=[
        'The building element should carry everything I know \u2014 the house\u2019s age, its layout, and what I think the kitchen holds',
        'The building can wait \u2014 companies need my needs first, before they know what they are rolling to'],
    action_wrong=[
        'I describe the house\u2019s construction and likely layout in detail',
        'I skip the building and go straight to what I need']),

  S(scene='Building placed. Next element: what you can actually see.',
    think=('Conditions means what is showing \u2014 not what I was told, and '
           'not what I expect. Smoke showing from the eaves: that is what '
           'my eyes own. The caller reported a kitchen fire, and I carry '
           'it as a reported working fire \u2014 and I keep the seen and '
           'the reported separate in my own head.'),
    action='I add the conditions: \u201c\u2026smoke showing from the eaves, working kitchen fire.\u201d',
    action_wrong=[
        'I report flames through the roof \u2014 it will get companies moving faster',
        'I report only a light haze, to keep the response calm']),

  S(scene=('Building and conditions are in. The neighbour on the lawn '
           'said everyone is out.'),
    think=('Occupants get their own element, early and plain, because it '
           'changes what every following company does. Here it is '
           '\u201creported out\u201d \u2014 and I say \u201creported\u201d '
           'on purpose. That word is honest: a neighbour told me; I '
           'haven\u2019t searched the house. Dropping it would promise '
           'more than I know.'),
    action='I transmit the occupants element: \u201cOccupants are reported out of the house.\u201d',
    action_wrong=[
        'I transmit: \u201cAll occupants are confirmed out of the house\u201d',
        'I skip the occupants element \u2014 nobody asked, and airtime is short'],
    freeze={
        'predict': Q(['\u201cOccupants are reported out of the house\u201d \u2014 reported, because that is what I actually know',
                      '\u201cAll occupants are confirmed out\u201d \u2014 stronger words get a faster response',
                      'Skip occupants \u2014 nobody asked, and airtime is short',
                      '\u201cOccupants unknown\u201d \u2014 it commits me to nothing'], 0),
        'watch': Q(['Whether anyone is still unaccounted for, as more neighbours gather',
                    'Whether the first line is charged yet',
                    'How long the transmission is running'], 0)}),

  S(scene='Occupants placed. Now what your own company is doing.',
    think=('Actions are present tense, and they are mine: Engine 12 is '
           'stretching a line to the front door and has command. Saying '
           '\u201chas command\u201d out loud matters \u2014 it tells '
           'everyone listening who owns this scene until someone senior '
           'takes it, and it stops two companies from each assuming the '
           'other is in charge.'),
    action='I add our actions: \u201cEngine 12 is stretching a line to the front door and has command.\u201d',
    action_wrong=[
        'I announce a defensive master stream and an exterior-only attack',
        'I leave command unmentioned \u2014 it can be sorted out on arrival']),

  S(scene='One element left: what you need.',
    think=('Needs are the companies I cannot be. A second engine, because '
           'one crew cannot stretch, search, and back itself up. A truck '
           'company for ventilation and search, because that work runs '
           'beside the attack, not after it. I ask for the work, in the '
           'order it will be used \u2014 not for everything on the run '
           'card.'),
    action='I close with the request: \u201cSend me a second engine and a truck company for ventilation and search.\u201d',
    r2=True,
    think_wrong=[
        'Ask for everything available \u2014 a second alarm now is cheaper than asking twice',
        'Needs are dispatch\u2019s problem; my report ends at describing the fire'],
    action_wrong=[
        'I request a second alarm and every unit on the run card',
        'I request nothing \u2014 the first engine should handle a kitchen fire alone'],
    freeze={
        'predict': Q(['A second engine and a truck company for ventilation and search',
                      'A second alarm and every unit on the run card',
                      'Nothing \u2014 the first engine handles a kitchen fire alone',
                      'An ambulance first, before any more fire companies'], 0),
        'watch': Q(['Whether the companies I asked for are rolling toward the right jobs',
                    'Whether the neighbours approve of the plan',
                    'The clock \u2014 how long the transmission is taking'], 0)}),

  S(scene='All five elements are built. Now the whole thing goes out as one transmission.',
    think=('Now it runs as one piece, in the order the next companies '
           'think: who and where, the building, what I see, the '
           'occupants, what I\u2019m doing, what I need. I hear it as the '
           'second engine\u2019s officer would \u2014 if any element were '
           'missing, he would have to ask, and asking costs the airtime '
           'I was saving.'),
    action=('I transmit the full report: \u201cDispatch, Engine 12 on scene '
            'at 412 Alder Street. One-story single-family residence, '
            'smoke showing from the eaves, working kitchen fire. Occupants '
            'are reported out of the house. Engine 12 is stretching a '
            'line to the front door and has command. Send me a second '
            'engine and a truck company for ventilation and search.\u201d'),
    action_wrong=[
        'I transmit only the needs \u2014 the earlier elements were practice',
        'I add my crew\u2019s names and the hydrant\u2019s location for completeness']),
 ],
}

ORDER = ['oxygen', 'radio']

# =====================================================================
# Ship gate — fail closed
# =====================================================================

def validate():
    errs = []
    if set(SCRIPTS) != set(ORDER):
        errs.append(f'ORDER does not match SCRIPTS: {sorted(set(SCRIPTS) ^ set(ORDER))}')
    for fid in ORDER:
        sc = SCRIPTS.get(fid)
        if sc is None:
            continue
        steps = sc['steps']
        if len(steps) < 6:
            errs.append(f'{fid}: {len(steps)} steps, need >= 6')
        if not (sc.get('sourceBasis') or '').strip():
            errs.append(f'{fid}: source basis is empty')
        n_err = sum(1 for s in steps if s.get('error'))
        if n_err != 1:
            errs.append(f'{fid}: {n_err} error steps, need exactly 1')
        n_r2 = sum(1 for s in steps if s.get('r2'))
        if n_r2 != 2:
            errs.append(f'{fid}: {n_r2} R2-blank steps designated, need exactly 2')
        for i, s in enumerate(steps, 1):
            tag = f'{fid} step {i}'
            if not (s.get('scene') or '').strip():
                errs.append(f'{tag}: scene is empty')
            if not (s.get('think') or '').strip():
                errs.append(f'{tag}: think text is empty')
            if not (s.get('action') or '').strip():
                errs.append(f'{tag}: action text is empty')
            if s.get('error'):
                if not (s.get('catch') or '').strip():
                    errs.append(f'{tag}: error step carries no catch')
                ew = s.get('errorWrong') or []
                if len(ew) != 3:
                    errs.append(f'{tag}: error-spot options {len(ew)}, need exactly 3')
                elif s['catch'] not in ew:
                    errs.append(f'{tag}: the scripted catch is not among the error-spot options')
            if s.get('r2'):
                tw = s.get('thinkWrong') or []
                if len(tw) != 2:
                    errs.append(f'{tag}: R2 think-wrongs {len(tw)}, need exactly 2 (true think + 2 = 3 options)')
                if s['think'] in tw:
                    errs.append(f'{tag}: the true think appears among its own wrongs')
            aw = s.get('actionWrong') or []
            if s.get('error'):
                pass  # R3 gates the error step on the spot, not the action
            elif len(aw) != 2:
                errs.append(f'{tag}: R3 action-wrongs {len(aw)}, need exactly 2 (true action + 2 = 3 options)')
            if s['action'] in aw:
                errs.append(f'{tag}: the true action appears among its own wrongs')
            fz = s.get('freeze')
            if fz:
                for kind, lo, hi in (('predict', 3, 4), ('watch', 3, 3)):
                    q = fz.get(kind)
                    if q is None:
                        errs.append(f'{tag}: freeze is missing its {kind} question')
                        continue
                    opts = q.get('options') or []
                    if not (lo <= len(opts) <= hi):
                        errs.append(f'{tag}: freeze {kind} has {len(opts)} options, need {lo}-{hi}')
                    if not (0 <= q.get('key', -1) < len(opts)):
                        errs.append(f'{tag}: freeze {kind} key is out of range')
                    if any(not o.strip() for o in opts):
                        errs.append(f'{tag}: freeze {kind} has an empty option')
                    if len(set(opts)) != len(opts):
                        errs.append(f'{tag}: freeze {kind} has duplicate options')
    return errs

# =====================================================================
# Payload + emission
# =====================================================================

def payload():
    return {'order': ORDER, 'scripts': {fid: SCRIPTS[fid] for fid in ORDER}}

def emit_site_data(data):
    p = os.path.join(GOAL, 'files/site/watchme-data.js')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* WATCH ME FIRST (NGR-03) \u2014 scripted replay data, generated by\n')
        f.write('   gen_watchme.py (Gold Games W4). Do not hand-edit; regenerate.\n')
        f.write('   Every script prints its source basis on its opener screen. */\n')
        f.write('const WATCHME = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    return p

def emit_webapp(data):
    p = os.path.join(GOAL, 'webapp/lib/watchme-data.ts')
    with open(p, 'w', encoding='utf-8') as f:
        f.write('/* WATCH ME FIRST (NGR-03) \u2014 generated by gen_watchme.py (Gold Games W4).\n')
        f.write('   Do not hand-edit; regenerate. Full scripts: the webapp page gates\n')
        f.write('   on the server, so a signed-out response carries none of this. */\n')
        f.write('export interface WmFreezeQ { options: string[]; key: number }\n')
        f.write('export interface WmFreeze { predict: WmFreezeQ; watch: WmFreezeQ }\n')
        f.write('export interface WmStep {\n  scene: string; think: string; action: string;\n'
                '  freeze?: WmFreeze; error?: boolean; catch?: string; r2?: boolean;\n'
                '  thinkWrong?: string[]; actionWrong?: string[]; errorWrong?: string[];\n}\n')
        f.write('export interface WmScript {\n  id: string; family: string; title: string; blurb: string;\n'
                '  sourceBasis: string;\n'
                '  r4: { label: string; hrefSite: string; hrefApp: string; hrefWeb: string; note: string };\n'
                '  steps: WmStep[];\n}\n')
        f.write('export interface WatchMeData { order: string[]; scripts: Record<string, WmScript> }\n')
        f.write('export const WATCHME_DATA: WatchMeData = ' +
                json.dumps(data, ensure_ascii=False, indent=1) + ';\n')
    return p

SPAN_BEGIN = '/*PD-KEYED-BEGIN:WMF*/'
SPAN_END = '/*PD-KEYED-END:WMF*/'
def emit_app(data):
    p = os.path.join(GOAL, 'files/app/data.js')
    src = open(p, encoding='utf-8').read()
    span = (SPAN_BEGIN + '\nconst WATCHME = ' + json.dumps(data, ensure_ascii=False) +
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
    for p in (os.path.join(GOAL, 'files/site/watchme.js'),
              os.path.join(GOAL, 'files/app/watchme.js')):
        with open(p, 'w', encoding='utf-8') as f:
            f.write(ENGINE_JS)
        paths.append(p)
    return paths

def emit_appendix():
    p = os.path.join(GOAL, 'hidden_files/gold-games/watch-me-first-bank.md')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    lines = ['# Watch Me First \u2014 script bank appendix (NGR-03, Gold Games W4)',
             '',
             'Generated by `gen_watchme.py` from the authored scripts in that file \u2014 do not hand-edit;',
             'regenerate. Every script prints its source basis on its opener screen (Vf production rule).',
             'The W6 play-tester audits step order, freeze keys, the planted errors and their catches,',
             'and the R2/R3 option sets from this file.',
             '',
             f'Coverage: {len(ORDER)} families \u2014 ' + ', '.join(ORDER) +
             '. The engine is the product; the remaining families are an authoring program.',
             '']
    for fid in ORDER:
        sc = SCRIPTS[fid]
        lines.append(f'## {fid} \u2014 {sc["title"]} ({sc["family"]})')
        lines.append('')
        lines.append(f'- **Source basis (printed verbatim on the opener):** {sc["sourceBasis"]}')
        lines.append(f'- **R4 handoff:** {sc["r4"]["label"]} \u2014 site `{sc["r4"]["hrefSite"]}` \u00b7 '
                     f'app `{sc["r4"]["hrefApp"]}` \u00b7 webapp `{sc["r4"]["hrefWeb"]}`')
        lines.append(f'- **Steps:** {len(sc["steps"])} \u00b7 **freezes:** '
                     f'{sum(1 for s in sc["steps"] if s.get("freeze"))} \u00b7 **R2-blank steps:** '
                     f'{[i + 1 for i, s in enumerate(sc["steps"]) if s.get("r2")]} \u00b7 **error step:** '
                     f'{[i + 1 for i, s in enumerate(sc["steps"]) if s.get("error")][0]}')
        lines.append('')
        for i, s in enumerate(sc['steps'], 1):
            marks = []
            if s.get('error'):
                marks.append('PLANTED ERROR')
            if s.get('r2'):
                marks.append('R2-BLANK')
            if s.get('freeze'):
                marks.append('FREEZE')
            lines.append(f'### Step {i}' + (f' \u2014 {" \u00b7 ".join(marks)}' if marks else ''))
            lines.append(f'- **Scene:** {s["scene"]}')
            lines.append(f'- **Think:** {s["think"]}')
            lines.append(f'- **Action:** {s["action"]}')
            if s.get('error'):
                lines.append(f'- **Catch:** {s["catch"]}')
                lines.append('- **R3 spot options (key = the catch):**')
                for o in s['errorWrong']:
                    lines.append(f'  - {"\u2713 KEY \u2014 " if o == s["catch"] else "\u2717 "}{o}')
            if s.get('freeze'):
                for kind in ('predict', 'watch'):
                    q = s['freeze'][kind]
                    lines.append(f'- **Freeze \u00b7 {kind}:**')
                    for j, o in enumerate(q['options']):
                        lines.append(f'  - {"\u2713 KEY \u2014 " if j == q["key"] else "\u2717 "}{o}')
            if s.get('r2'):
                lines.append('- **R2 wrong-reasoning options (the true think is the third):**')
                for o in s['thinkWrong']:
                    lines.append(f'  - \u2717 {o}')
            if s.get('actionWrong'):
                lines.append('- **R3 wrong-action options (the true action is the third):**')
            for o in s.get('actionWrong') or []:
                lines.append(f'  - \u2717 {o}')
            lines.append('')
    open(p, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    return p

ENGINE_JS = r'''/* WATCH ME FIRST (NGR-03) — PDWatchMe engine (Gold Games W4, 2026-10-19).
   Generated by gen_watchme.py — do not hand-edit; regenerate.
   Byte-identical on the site and in the app (the Why Round pattern).

   A scripted replay player. Replay 1 full (thinks + actions visible,
   predicts at the freezes) -> Replay 2 (the think is blanked at exactly
   two designated steps; the student supplies the missing reasoning from
   three options) -> Replay 3 (the action is blanked at every step; on
   the planted-error step the student must spot what is wrong before the
   catch reveals) -> Replay 4 (a handoff screen launching the family's
   own existing activity, unaided, in its own surface; this engine
   records only that the launch happened — launch-only, stated on the
   face). The autopsy prints per-step facts only: no aggregates, no
   percentages, no grades. Progress persists locally under pd_wmf_
   keys and resumes where it stopped. */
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
  function data() { return (typeof WATCHME !== "undefined") ? WATCHME : null; }
  function surface() { return (typeof window !== "undefined" && window.PD_WMF_SURFACE === "app") ? "app" : "site"; }
  function styleOnce() {
    if (document.getElementById("pd-wmf-style")) return;
    var st = document.createElement("style");
    st.id = "pd-wmf-style";
    st.textContent =
      ".wm-box{border:2px solid var(--ink,#22262A);border-radius:10px;padding:14px;margin-top:12px;background:#fff}" +
      ".wm-opt{display:block;width:100%;min-height:48px;border:2px solid var(--ink,#22262A);border-radius:10px;padding:10px 12px;margin:8px 0;font:inherit;font-weight:600;text-align:left;background:#fff;cursor:pointer}" +
      ".wm-btn{min-height:52px;padding:12px 22px;border-radius:10px;border:2px solid #B3271E;background:#B3271E;color:#fff;font:inherit;font-weight:700;cursor:pointer}" +
      ".wm-btn.alt{background:#fff;color:var(--ink,#22262A);border-color:var(--ink,#22262A)}" +
      ".wm-head{font-weight:800;margin:0 0 4px}" +
      ".wm-sub{color:var(--slate,#5A6570);margin:0 0 6px}" +
      ".wm-scene{font-weight:700}" +
      ".wm-think{border-left:4px solid #B3271E;padding:6px 10px;margin:10px 0;background:#F7F4EE}" +
      ".wm-basis{border:2px dashed #9aa3ab;border-radius:10px;padding:10px 12px;background:#F7F4EE}" +
      ".wm-fact{margin:4px 0}";
    document.head.appendChild(st);
  }
  function load(fid) {
    try {
      var raw = window.localStorage.getItem("pd_wmf_" + fid);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { replay: 1, step: 0, facts: [], done: {}, r4: false };
  }
  function save(fid, p) {
    try { window.localStorage.setItem("pd_wmf_" + fid, JSON.stringify(p)); } catch (e) {}
  }
  function opts3(trueText, wrongs, seedKey) {
    var all = [{ t: trueText, ok: true }].concat((wrongs || []).map(function (t) { return { t: t, ok: false }; }));
    return shuffled(all, hash(seedKey));
  }
  function freezeOpts(q, seedKey) {
    return shuffled(q.options.map(function (t, i) { return { t: t, ok: i === q.key }; }), hash(seedKey));
  }
  /* The gate queue for one step in one replay, in order. */
  function gatesFor(script, replay, idx) {
    var st = script.steps[idx], g = [];
    if (st.freeze) { g.push("predict"); g.push("watch"); }
    if (replay === 2 && st.r2) g.push("think");
    if (replay === 3) g.push(st.error ? "spot" : "action");
    return g;
  }
  function factLine(script, replay, f) {
    var st = script.steps[f.step];
    var n = "Step " + (f.step + 1) + ": ";
    if (f.kind === "predict") return n + (f.ok ? "your prediction matched the expert\u2019s next move." : "your prediction differed \u2014 the expert\u2019s next move was: " + st.action);
    if (f.kind === "watch") return n + (f.ok ? "you were watching for the right thing." : "you were watching elsewhere \u2014 the expert was watching for: " + st.freeze.watch.options[st.freeze.watch.key]);
    if (f.kind === "think") return n + (f.ok ? "you supplied the expert\u2019s reasoning." : "the reasoning you picked was not the expert\u2019s \u2014 the expert\u2019s reasoning is printed with the step above.");
    if (f.kind === "action") return n + (f.ok ? "you supplied the expert\u2019s action." : "the action you picked was not the expert\u2019s \u2014 the expert\u2019s action is printed with the step above.");
    if (f.kind === "spot") return n + (f.ok ? "you spotted the planted error before the catch." : "the planted error was shown to you \u2014 the catch is printed with the step above.");
    return n + "watched in full.";
  }
  function mount(el) {
    var d = data();
    if (!d || !d.order.length) {
      el.innerHTML = "<p>Watch Me First is member content on this surface.</p>";
      return;
    }
    styleOnce();
    var fid = null, script = null, prog = null;
    var gatePos = 0, gateDone = false, phase = "picker"; // picker|opener|step|feedback|autopsy|r4
    var pendingFact = null;
    function render() {
      if (phase === "picker") return renderPicker();
      if (phase === "opener") return renderOpener();
      if (phase === "step") return renderStep(false);
      if (phase === "feedback") return renderStep(true);
      if (phase === "autopsy") return renderAutopsy();
      if (phase === "r4") return renderR4();
    }
    function renderPicker() {
      el.innerHTML = '<div class="wm-box"><p class="wm-head">\uD83D\uDC40 Watch Me First</p>' +
        '<p class="wm-sub">Watch an expert work the call, thinking out loud. Predict at the freezes. ' +
        'Then the help fades \u2014 replay by replay \u2014 until the last run is yours alone.</p>' +
        d.order.map(function (id) {
          var s = d.scripts[id], p = load(id);
          var state = p.r4 ? "Replay 4 launched \u2014 the unaided run lives in its own room."
            : (p.done && Object.keys(p.done).length ? "In progress \u2014 Replay " + p.replay + "."
            : (p.step > 0 || p.facts.length ? "In progress \u2014 Replay " + p.replay + "." : "Not started."));
          return '<button type="button" class="wm-opt" data-family="' + id + '"><b>' + esc(s.title) +
            '</b> \u2014 ' + esc(s.family) + '<br><span class="wm-sub">' + esc(state) + "</span></button>";
        }).join("") + "</div>";
      el.querySelectorAll("[data-family]").forEach(function (b) {
        b.addEventListener("click", function () {
          fid = b.getAttribute("data-family"); script = d.scripts[fid]; prog = load(fid);
          phase = "opener"; render();
        });
      });
    }
    function renderOpener() {
      var started = prog.step > 0 || prog.facts.length > 0 || Object.keys(prog.done || {}).length > 0;
      el.setAttribute("data-family-open", fid);
      el.innerHTML = '<div class="wm-box"><p class="wm-sub">' + esc(script.family) + " \u00B7 Watch Me First</p>" +
        '<p class="wm-head" style="font-size:1.25rem">' + esc(script.title) + "</p>" +
        "<p>" + esc(script.blurb) + "</p>" +
        '<p class="wm-head">Source basis</p><p class="wm-basis">' + esc(script.sourceBasis) + "</p>" +
        '<p class="wm-sub">The ladder: <b>Replay 1</b> \u2014 full, reasoning and actions visible, you predict at the freezes. ' +
        '<b>Replay 2</b> \u2014 the reasoning is blanked at two steps; you supply it. ' +
        '<b>Replay 3</b> \u2014 the actions are blanked at every step; you supply them, and you spot the planted error. ' +
        '<b>Replay 4</b> \u2014 the family\u2019s own run, unaided.</p>' +
        '<p><button type="button" class="wm-btn" data-start="1">' +
        (started ? "Resume \u2014 Replay " + prog.replay : "Start Replay 1") + "</button> " +
        '<button type="button" class="wm-btn alt" data-back="1">All families</button></p></div>';
      el.querySelector("[data-start]").addEventListener("click", function () {
        if (prog.replay >= 4) { phase = "r4"; }
        else if (prog.done && prog.done[prog.replay] && prog.step === 0 && !prog.facts.length) { phase = "autopsy"; }
        else { phase = "step"; gatePos = 0; gateDone = false; }
        render();
      });
      el.querySelector("[data-back]").addEventListener("click", function () { phase = "picker"; render(); });
    }
    function gateQuestion(kind, st, idx) {
      if (kind === "predict") return { head: "\u2744 Freeze \u2014 predict the next move", sub: "What does the expert do next?", opts: freezeOpts(st.freeze.predict, "wp:" + fid + ":" + idx) };
      if (kind === "watch") return { head: "\u2744 Freeze \u2014 what are you watching for?", sub: "As this step plays, what is the expert watching for?", opts: freezeOpts(st.freeze.watch, "ww:" + fid + ":" + idx) };
      if (kind === "think") return { head: "Replay 2 \u2014 the reasoning is blanked", sub: "Which line is the expert\u2019s missing reasoning at this step?", opts: opts3(st.think, st.thinkWrong, "wt:" + fid + ":" + idx) };
      if (kind === "action") return { head: "Replay 3 \u2014 the action is blanked", sub: "What does the expert do at this step?", opts: opts3(st.action, st.actionWrong, "wa:" + fid + ":" + idx) };
      return { head: "Replay 3 \u2014 this move is wrong. Spot it.", sub: "The expert is about to make the planted error at this step. What is wrong with this move?", opts: opts3(st.catch, (st.errorWrong || []).filter(function (t) { return t !== st.catch; }), "ws:" + fid + ":" + idx) };
    }
    function renderStep(showFeedback) {
      var idx = prog.step, st = script.steps[idx], replay = prog.replay;
      var gates = gatesFor(script, replay, idx);
      el.setAttribute("data-replay", String(replay));
      el.setAttribute("data-step", String(idx));
      var h = '<div class="wm-box"><p class="wm-sub">' + esc(script.title) + " \u00B7 Replay " + replay +
        " of 4 \u00B7 Step " + (idx + 1) + " of " + script.steps.length + "</p>" +
        '<p class="wm-scene">' + esc(st.scene) + "</p>";
      var inGate = !showFeedback && gatePos < gates.length;
      if (replay === 3 && !inGate) {
        h += '<div class="wm-think"><b>Thinking:</b> ' + esc(st.think) + "</div>";
      }
      if (replay === 3 && inGate && gates[gatePos] !== "predict" && gates[gatePos] !== "watch") {
        h += '<div class="wm-think"><b>Thinking:</b> ' + esc(st.think) + "</div>";
      }
      if (inGate) {
        var q = gateQuestion(gates[gatePos], st, idx);
        h += '<p class="wm-head">' + q.head + "</p><p class=\"wm-sub\">" + q.sub + "</p>" +
          q.opts.map(function (o, j) {
            return '<button type="button" class="wm-opt" data-gate="' + gates[gatePos] + '" data-ok="' + (o.ok ? "1" : "0") + '">' + esc(o.t) + "</button>";
          }).join("");
      } else if (showFeedback && gatePos < gates.length) {
        h += '<p class="wm-fact">' + esc(factLine(script, replay, pendingFact)) + "</p>" +
          '<p><button type="button" class="wm-btn" data-cont="1">Continue</button></p>';
      } else {
        if (replay !== 3) h += '<div class="wm-think"><b>Thinking:</b> ' + esc(st.think) + "</div>";
        h += "<p><b>Action:</b> " + esc(st.action) + "</p>";
        if (st.error) {
          h += '<p class="wm-fact"><b>The catch:</b> \u201C' + esc(st.catch) + "\u201D</p>";
        }
        h += '<p><button type="button" class="wm-btn" data-next-step="1">' +
          (idx === script.steps.length - 1 ? "Finish this replay \u2014 see the autopsy" : "Next step") + "</button></p>";
      }
      h += "</div>";
      el.innerHTML = h;
      el.querySelectorAll("[data-gate]").forEach(function (b) {
        b.addEventListener("click", function () {
          var kind = b.getAttribute("data-gate");
          pendingFact = { step: idx, kind: kind, ok: b.getAttribute("data-ok") === "1" };
          prog.facts = prog.facts.filter(function (f) { return !(f.step === idx && f.kind === kind); });
          prog.facts.push(pendingFact);
          save(fid, prog);
          phase = "feedback"; render();
        });
      });
      var cont = el.querySelector("[data-cont]");
      if (cont) cont.addEventListener("click", function () { gatePos++; phase = "step"; render(); });
      var nxt = el.querySelector("[data-next-step]");
      if (nxt) nxt.addEventListener("click", function () {
        prog.step = idx + 1; gatePos = 0;
        if (prog.step >= script.steps.length) {
          prog.done[replay] = prog.facts.slice();
          prog.step = 0; prog.facts = [];
          save(fid, prog);
          phase = "autopsy";
        } else {
          save(fid, prog);
          phase = "step";
        }
        render();
      });
    }
    function renderAutopsy() {
      var replay = prog.replay;
      var facts = (prog.done && prog.done[replay]) || [];
      var byStep = {};
      facts.forEach(function (f) { (byStep[f.step] = byStep[f.step] || []).push(f); });
      var lines = script.steps.map(function (st, i) {
        var out = [];
        if (st.error) {
          out.push("Step " + (i + 1) + " was the planted error \u2014 the expert makes the wrong move and catches it on the face of the script: \u201C" + st.catch + "\u201D (Trust Law 4: the trap is labeled, never hidden.)");
        }
        var fs = byStep[i] || [];
        if (!fs.length && !st.error) out.push("Step " + (i + 1) + ": watched in full.");
        fs.forEach(function (f) { out.push(factLine(script, replay, f)); });
        if (st.error && replay !== 3 && !fs.some(function (f) { return f.kind === "spot"; })) {
          out.push("Step " + (i + 1) + ": the catch was part of the script text in this replay.");
        }
        return out.map(function (t) { return '<p class="wm-fact">' + esc(t) + "</p>"; }).join("");
      }).join("");
      el.innerHTML = '<div class="wm-box"><p class="wm-head">Replay ' + replay + " autopsy \u2014 " + esc(script.title) + "</p>" +
        '<p class="wm-sub">Per-step facts from this replay only. Nothing here is a grade.</p>' + lines +
        (replay < 3
          ? '<p><button type="button" class="wm-btn" data-advance="1">Start Replay ' + (replay + 1) + "</button></p>"
          : '<p><button type="button" class="wm-btn" data-advance="1">Replay 4 \u2014 the handoff</button></p>') +
        '<p><button type="button" class="wm-btn alt" data-back="1">All families</button></p></div>';
      el.querySelector("[data-advance]").addEventListener("click", function () {
        prog.replay = replay + 1; prog.step = 0; prog.facts = []; save(fid, prog);
        phase = prog.replay >= 4 ? "r4" : "step"; gatePos = 0; render();
      });
      el.querySelector("[data-back]").addEventListener("click", function () { phase = "picker"; render(); });
    }
    function renderR4() {
      var href = surface() === "app" ? script.r4.hrefApp : script.r4.hrefSite;
      el.innerHTML = '<div class="wm-box"><p class="wm-sub">' + esc(script.title) + " \u00B7 Replay 4 of 4</p>" +
        '<p class="wm-head">The handoff \u2014 this run is yours alone</p>' +
        "<p>" + esc(script.r4.note) + "</p>" +
        (prog.r4 ? '<p class="wm-fact">Replay 4: launched. Watch Me First records the launch only \u2014 the run itself is read in its own room, by its own rules.</p>' : "") +
        '<p><a class="wm-btn" data-r4link="1" href="' + esc(href) + '" style="display:inline-block;text-decoration:none">' +
        esc(script.r4.label) + " \u2192</a></p>" +
        '<p class="wm-sub">Honest note: this family\u2019s activity carries no completion signal this page can read, ' +
        "so Watch Me First records only that Replay 4 was launched \u2014 never that it was completed.</p>" +
        '<p><button type="button" class="wm-btn alt" data-back="1">All families</button></p></div>';
      var link = el.querySelector("[data-r4link]");
      if (link) link.addEventListener("click", function () { prog.r4 = true; save(fid, prog); });
      el.querySelector("[data-back]").addEventListener("click", function () { phase = "picker"; render(); });
    }
    render();
  }
  window.PDWatchMe = { mount: mount, gatesFor: gatesFor };
})();
'''

def main():
    errs = validate()
    if errs:
        print('*** WATCH ME FIRST SHIP GATE FAILED \u2014 nothing emitted ***')
        for e in errs:
            print('  -', e)
        sys.exit(1)
    data = payload()
    paths = [emit_site_data(data), emit_webapp(data), emit_app(data),
             emit_appendix()] + emit_engine()
    for p in paths:
        print('  wrote', p)
    for fid in ORDER:
        sc = SCRIPTS[fid]
        print(f'WATCH ME GATE GREEN: {fid} \u00b7 {len(sc["steps"])} steps \u00b7 '
              f'{sum(1 for s in sc["steps"] if s.get("freeze"))} freezes \u00b7 '
              f'1 error step \u00b7 2 R2-blank steps \u00b7 source basis printed')

if __name__ == '__main__':
    main()
