#!/usr/bin/env python3
"""Published SAMPLE Run Autopsy artifacts (COMP2-2, Oct 18, 2026).

The weak-spot artifact, shown labeled on the cert pages: a real Run
Autopsy from a real recorded run of the free sample — the same runs
behind the published sample Desk Check reports (Proof Plan §3B).
Data transcribed from the dated run records in the goal's
hidden_files/ (see each entry's "record"), replayed against the
pack data and classified by the shipped missdeck rules (untimed,
answered, closed-book desk -> knowledge miss). REGENERABILITY RULE:
same recorded answers into the current sample -> same autopsy out;
if the sample changes, regenerate from the record in the same
build or the artifact comes down. A cert with no recorded run has
NO entry here and renders nothing.
"""

CHIP = 'SAMPLE AUTOPSY'
CAPTION = ('A sample Run Autopsy from a real run of the free 15-question '
           'diagnostic — the same run behind the sample Desk Check report '
           'above. Take the sample and your autopsy is built from your '
           'answers, miss by miss.')

AUTOPSIES = {'emt': {'cert_name': 'NREMT EMT', 'run_date': 'Oct 18, 2026', 'record': 'Sample Report Run Record - EMT (static) - 2026-10-18.md', 'score': 10, 'total': 15, 'weakest': 'Scene Size-Up & Safety', 'misses': [{'stem': 'A 58-year-old man complains of crushing substernal chest pressure radiating to his jaw, with nausea and sweating. His blood pressure is 128/82 and he has no allergies. Along with oxygen as needed and rapid transport, the EMT-level medication you should give (per protocol) is:', 'domain': 'Patient Treatment & Transport', 'cls': 'knowledge', 'yourAnswer': 'Oral glucose gel', 'correctAnswer': 'Chewable aspirin, 162–325 mg', 'why': "This is a textbook acute coronary syndrome presentation. Chewed aspirin — given early, if he is not allergic and hasn't just taken it — is the EMT intervention that changes outcomes, because it limits clot growth. Nitroglycerin may follow under protocol, glucose is for a diabetic emergency he isn't having, and epinephrine belongs to anaphylaxis.", 'citation': 'AHA Guidelines (2025) — Acute coronary syndromes.'}, {'stem': 'At a nursing home, staff hand you a signed, valid do-not-resuscitate (DNR) order for an 80-year-old resident who has just been found pulseless and apneic. Per standard practice you should:', 'domain': 'Operations', 'cls': 'knowledge', 'yourAnswer': 'Perform CPR until a family member arrives to confirm the order verbally', 'correctAnswer': 'Withhold CPR in accordance with the valid DNR and follow local protocol for documentation and notification', 'why': "A valid DNR order is a physician's order that travels with the patient and is honored in the field — the whole point is that it applies exactly here, outside the hospital. When a document is genuinely questionable or cannot be verified, standard practice is to begin resuscitation while it is sorted out; a clearly valid order is honored as written.", 'citation': 'National EMS Education Standards — Medical/legal; end-of-life care.'}, {'stem': 'You arrive first at a car-versus-pole crash. A power line is down across the hood of the car, and the driver is waving at you to hurry. The correct action is to:', 'domain': 'Scene Size-Up & Safety', 'cls': 'knowledge', 'yourAnswer': 'Pull the line off the car with the wooden handle of your extrication tool', 'correctAnswer': 'Keep everyone back, stay clear of the vehicle and line, and request the power company and additional resources', 'why': 'A downed line can energize the car and the ground around it. Scene safety outranks speed: stage back, keep bystanders away, coach the driver to stay inside the vehicle if it is not on fire, and let the utility company make the scene safe. Gloves and wooden handles are not rated protection against distribution lines.', 'citation': 'National EMS Education Standards — Scene safety; EMS operations.'}, {'stem': 'A car rolled over on a rural road. A restrained 4-year-old in a child seat is alert and crying, with no visible injuries. Your size-up determination should be:', 'domain': 'Scene Size-Up & Safety', 'cls': 'knowledge', 'yourAnswer': 'The mechanism is minor because the child was restrained and looks well', 'correctAnswer': 'This is a significant mechanism for a child — anticipate injuries that may not be visible, request appropriate resources, and transport to a trauma center per protocol', 'why': 'A rollover is a high-energy mechanism, and children hide serious injury behind an alert, crying presentation better than adults do. Size-up treats the *mechanism*, not the first impression: significant mechanism in a child earns resources and a trauma-center trip. No field assessment — primary or secondary — can rule out internal bleeding in a 4-year-old.', 'citation': 'National EMS Education Standards — Scene size-up; pediatric mechanism of injury.'}, {'stem': 'You arrive at a nighttime car crash. Gasoline is pooling under the wrecked car, the belted driver is alert inside, and two bystanders are standing in the fuel smoking. Your first size-up action is to:', 'domain': 'Scene Size-Up & Safety', 'cls': 'knowledge', 'yourAnswer': 'Begin extricating the driver immediately before the fuel can ignite', 'correctAnswer': 'Move the bystanders well back, keep every ignition source away from the fuel, and request the fire department', 'why': 'A leaking fuel pool plus a lit cigarette is a fire that has not happened yet — the scene-safety decision comes before any patient contact. Removing people and ignition sources and getting the fire department coming (A) controls the hazard; road flares (C) are themselves an ignition source in fuel vapor; extrication (B) and window triage (D) put rescuers inside the hazard zone the size-up exists to keep them out of.', 'citation': 'National EMS Education Standards — Scene safety; hazardous conditions.'}]}, 'ff1': {'cert_name': 'Firefighter I', 'run_date': 'Oct 18, 2026', 'record': 'Sample Report Run Record - FF-I (static) - 2026-10-18.md', 'score': 10, 'total': 15, 'weakest': 'Area 6 — Hose, Water Supply & Fire Streams', 'misses': [{'stem': 'In balloon-frame construction, the feature that most changes fire behavior compared with modern platform framing is:', 'domain': 'Area 3 — Building Construction', 'cls': 'knowledge', 'yourAnswer': 'The absence of a basement', 'correctAnswer': 'Wall studs that run continuously from the foundation to the roof, leaving open channels that let fire travel vertically inside walls', 'why': 'Balloon framing (common in older homes) has no built-in firestopping at each floor: fire in a first-floor wall can run the open stud channel straight to the attic, appearing two floors away from where it started. Platform framing builds one floor at a time, and the top and bottom plates act as natural firestops. Finding balloon framing changes the overhaul priority — check walls on every floor and the attic.', 'citation': 'NFPA 1010 §6.3 (wood-frame construction)'}, {'stem': 'The structural firefighting protective ensemble includes all of the following EXCEPT:', 'domain': 'Area 4 — PPE & SCBA', 'cls': 'knowledge', 'yourAnswer': 'A personal alert safety system (PASS) device', 'correctAnswer': 'A standard-issue dust mask in place of respiratory protection', 'why': 'The ensemble is a system: helmet, hood, coat, pants, boots, gloves, SCBA, and PASS. A dust mask filters particles and provides zero protection against the gases and oxygen-deficient atmosphere of a structure fire — respiratory protection at Firefighter I means the SCBA, every time the atmosphere is or may be hazardous.', 'citation': 'NFPA 1010 §6.3 (personal protective equipment)'}, {'stem': 'On a wood or metal ground ladder, the rope used to raise the fly section of an extension ladder is called the:', 'domain': 'Area 5 — Ladders', 'cls': 'knowledge', 'yourAnswer': 'Pawl line', 'correctAnswer': 'Halyard', 'why': 'Ladder vocabulary is tested directly: beams are the side rails, rungs are the crosspieces, the fly section slides inside the bed section, and the halyard is the rope that raises and lowers the fly — after which the pawls (dogs) lock it. Knowing the parts is what makes ladder commands unambiguous.', 'citation': 'NFPA 1010 §6.3 (ladder components)'}, {'stem': 'Water hammer — the damaging pressure surge in a hose line or water system — is most often caused by:', 'domain': 'Area 6 — Hose, Water Supply & Fire Streams', 'cls': 'knowledge', 'yourAnswer': 'Drafting from a static water source', 'correctAnswer': 'Closing a nozzle or valve too quickly', 'why': 'Moving water has momentum; slamming a nozzle or gate shut converts it into a shock wave that can burst hose, break fittings, and injure firefighters on the line. The prevention is procedural and is a Firefighter I skill point: open and close nozzles and valves slowly and deliberately.', 'citation': 'NFPA 1010 §6.3.10 (fire streams — water hammer)'}, {'stem': 'Friction loss in a hose line follows a predictable rule: if the flow through the line is doubled, friction loss will:', 'domain': 'Area 6 — Hose, Water Supply & Fire Streams', 'cls': 'knowledge', 'yourAnswer': 'Drop by half because the water moves faster', 'correctAnswer': 'Increase roughly four times — friction loss rises with the square of the flow', 'why': 'Friction loss is proportional to flow squared (and to length, and inversely to hose diameter) — double the gallons and the line eats about four times the pressure. That square law is why small increases in flow demand big jumps in pump pressure, and why stepping up to a larger-diameter line buys flow so cheaply: diameter attacks the loss that flow creates.', 'citation': 'NFPA 1010 §6.3 (water supply — friction loss principles)'}]}}


def _esc(s):
    return (str(s if s is not None else '').replace('&', '&amp;')
            .replace('<', '&lt;').replace('>', '&gt;'))


def autopsy_html(slug):
    """The labeled sample autopsy for a cert page, or '' when no
    recorded run exists for the cert."""
    a = AUTOPSIES.get(slug)
    if not a:
        return ''
    counts = {}
    for m in a['misses']:
        counts[m['cls']] = counts.get(m['cls'], 0) + 1
    read = ' · '.join(
        '📕 Knowledge miss × %d' % n for c, n in counts.items() if c == 'knowledge')
    by_domain = {}
    order = []
    for m in a['misses']:
        if m['domain'] not in by_domain:
            by_domain[m['domain']] = []
            order.append(m['domain'])
        by_domain[m['domain']].append(m)
    order.sort(key=lambda d: -len(by_domain[d]))
    parts = [
        '<figure style="margin:26px 0 0" aria-label="Sample Run Autopsy for '
        + _esc(a['cert_name']) + '">'
        '<div class="card" style="border:2px dashed var(--amber)">'
        '<span class="status">' + CHIP + '</span>'
        '<h3 style="margin-top:8px">🩺 Run Autopsy — your weak-spot report</h3>'
        '<p style="color:var(--slate)">' + _esc(a['cert_name'])
        + ' · Free sample diagnostic · internal review run, '
        + _esc(a['run_date']) + ' · ' + str(a['score']) + ' of '
        + str(a['total']) + '</p>'
        '<p>Every miss from the run, sorted by domain and read by the Desk. '
        'A miss is labeled only when the run carried the signal — where it '
        'didn\'t, the Desk says so instead of guessing.</p>'
        '<p><b>Miss read:</b> ' + read + '</p>'
        '<p><b>Fix 1.</b> Fix the gap — it concentrates in <b>'
        + _esc(a['weakest']) + '</b>. These exact questions are now in the '
        'candidate\'s Due at the Desk pile; clearing them there is the rep '
        'that sticks. <a href="flashcards.html#missdesk">Review the due '
        'misses →</a></p>'
    ]
    for d in order:
        ms = by_domain[d]
        parts.append('<h4>' + _esc(d) + ' — ' + str(len(ms))
                     + (' miss' if len(ms) == 1 else ' misses') + '</h4>')
        for m in ms:
            parts.append(
                '<div style="border-top:1px solid #C9D2DB;padding:10px 0">'
                '<p><b>' + _esc(m['stem']) + '</b></p>'
                '<p>Your answer: ' + _esc(m['yourAnswer'])
                + ' · Correct: <b>' + _esc(m['correctAnswer']) + '</b></p>'
                '<p><span style="display:inline-block;font-weight:700;'
                'border:1.5px solid var(--ink);border-radius:20px;'
                'padding:2px 10px;font-size:.85rem">📕 Knowledge miss</span> '
                '<span style="color:var(--slate)">Not known, and not findable '
                'in time — this one is learned, not looked up.</span></p>'
                '<p>'
                + ('<span class="citechip">SOURCE CHECK</span> ' if m['citation'] else '')
                + _esc(m['why'])
                + (' <i>(' + _esc(m['citation']) + ')</i>'
                   if m['citation'] and m['citation'] not in m['why'] else '')
                + '</p></div>')
    parts.append('</div><figcaption style="color:var(--slate);margin-top:8px">'
                 + CAPTION + '</figcaption></figure>')
    return ''.join(parts)
