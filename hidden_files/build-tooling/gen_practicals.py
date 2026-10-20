#!/usr/bin/env python3
"""gen_practicals.py — Desk Practicals content generator (PR-1, Oct 18, 2026).

The Practicals content lives HERE, once, as canonical data — the same
discipline as gen_lab.py: surfaces never hand-copy content, so the site,
the app, and the webapp can never drift apart (sync rule).

    python3 ~/workspace/tmp-build/gen_practicals.py

Emits:
  - files/site/practicals-data.js  const PRACDATA = {"member": {...}, "plus": {...}}
                                   (strict JSON; tier_scrub.py stubs the PLUS
                                   span out of visitor/member bakes and the
                                   member span out of visitor bakes, fail-closed)
  - files/app/data.js              the PRACM / PRACP PD-KEYED spans (the app
                                   vault encrypts them into the member / PLUS
                                   envelopes)
  - webapp/lib/practicals-data.ts  typed exports for the Next.js surface (the
                                   server pages slice by entitlement — PLUS
                                   data never crosses to a browser that hasn't
                                   earned it)

BATCH PR-3 — HazMat Awareness (2 sheets + ERG Lookup Drill L1).
Status of record: Eric PASSED the batch on Oct 18, 2026, with the settled
corrections from the PR-3 tie-break + double-checks folded at build (PR-1):

  (1) Drill card B1 key: Guide 127 (ERG 2024 p. 7 placard route — "Use
      GUIDE 127 for a FLAMMABLE (Class 3) placard"). By-number cards
      (A1/A4 = 128) unchanged.
  (2) Drill card B3 placard colors: white-over-black (Class 8 corrosive).
      The draft's "yellow/white" is the Class 7 radioactive coloring.
  (3) "four figures" -> "three figures" in all 5 censused places (drill
      Round C definition, Scoring, card C2 flag text, card C3, manifest
      F-1 row). A Table 1 read for one material at one spill size yields
      three figures: isolation + day PAD + night PAD.
  (4) WA attribution: both sheets' official pointers name the WA packet
      as NFPA 1072 (2017) Ch. 4, form 3000-420-066 (2/20), JPRs
      4.2.1/4.4.1 (HMA 1) + 4.3.1 (HMA 2). The Desk's NFPA 470 S5.x cites
      print as the current-standard layer and are NEVER attributed to
      the WA packet. (This also corrects the drafts' edition note, which
      claimed the posted WA packet is 470-keyed — it is 1072-keyed; the
      470 JPRs map 1:1 onto it.)
  (5) F-1 figures entered into drill card C2 (UN1005, small spill):
      isolate 100 ft all directions; protect 0.1 mi day; 0.1 mi night.

Panel-After-Build Gate fix pass (Oct 18, 2026) — content deltas here:
  - F5: Round B's reasoning card (B2) — the three DISTRACTORS were
    lengthened to parity with the keyed option (181-183 chars vs the
    key's 173) so the card cannot be solved by test-wiseness alone.
    The keyed option's text, the key, every fact, and the teaching
    note are UNCHANGED; each distractor keeps its original wrong core
    (class-as-identification · advance-to-read · driver-fetches-papers).
  - F2 (copy half): the Drill mode blurb now states the mechanic the
    engine implements — a card that runs out of time scores as a break.
    (The engine half lives in practicals.js / ErgDrill.tsx.)

SHIP GATES ENFORCED HERE, fail-closed (a violated gate stops the build):
  - every shipped record carries status "passed" (Eric's accuracy pass is
    the publication gate — PR-2 pipeline law);
  - the five settled corrections verified against the content itself;
  - zero-price discipline: no "$" anywhere in the emitted content (the
    HazMat desk sells nothing), no DRAFT markers, no readiness verdicts;
  - shape: HMA-1 9 steps / 6 traps, HMA-2 8 steps / 6 traps, drill
    rounds A/B/C with 6/3/3 cards.
"""
import json
import os
import re
import sys

HOME = '/home/hatch'
GOAL = f'{HOME}/workspace/goals/side-business-red-tag-prep-exam-products'
SITE = f'{GOAL}/files/site'
APP = f'{GOAL}/files/app'
WEBAPP = f'{GOAL}/webapp'

WA_PACKET_URL = ('https://wsp.wa.gov/wp-content/uploads/2021/07/'
                 'Skill_Sheets_Hazardous_Materials_Awareness_NFPA_1072_Ch_4_2017_Ed.pdf')

EDITION_NOTE_HMA1 = (
    "Washington's posted SFMO HazMat Awareness packet (form 3000-420-066 (2/20)) is "
    "keyed to NFPA 1072 (2017), Chapter 4 — this station carries JPRs 4.2.1/4.4.1 in "
    "that packet. This sheet is written to the current standard, NFPA 470 (2022), "
    "Chapter 5 (§5.2.1 · §5.4.1), whose three Awareness JPRs parallel the packet's — "
    "the same duties, in the same order (recognition and identification · protective "
    "actions · notification). Both "
    "editions print here, unblurred: the packet is the instrument Washington tests "
    "from; the 470 cites are the Desk's current-standard layer, not the packet's numbers.")

EDITION_NOTE_HMA2 = (
    "Washington's posted SFMO HazMat Awareness packet (form 3000-420-066 (2/20)) is "
    "keyed to NFPA 1072 (2017), Chapter 4 — this station carries JPR 4.3.1 in that "
    "packet. This sheet is written to the current standard, NFPA 470 (2022), "
    "Chapter 5 (§5.3.1), whose three Awareness JPRs parallel the packet's — the same "
    "duties, in the same order (recognition and identification · protective actions · "
    "notification). Both editions "
    "print here, unblurred: the packet is the instrument Washington tests from; "
    "the 470 cite is the Desk's current-standard layer, not the packet's number.")

POINTER_HMA1 = (
    "Your state publishes its actual grading sheets — read the real instrument before "
    "test day. In Washington: the SFMO HazMat Awareness skill-sheet packet (Washington "
    "State Patrol, Fire Protection Bureau), form 3000-420-066 (2/20), keyed to "
    "NFPA 1072 (2017), Chapter 4 — this station is HMA 1 (JPR 4.2.1/4.4.1) in that "
    "packet, and both of the packet's sheets are tested. Your state's packet governs "
    "where it differs from this sheet.")

POINTER_HMA2 = (
    "Your state publishes its actual grading sheets — read the real instrument before "
    "test day. In Washington: the SFMO HazMat Awareness skill-sheet packet (Washington "
    "State Patrol, Fire Protection Bureau), form 3000-420-066 (2/20), keyed to "
    "NFPA 1072 (2017), Chapter 4 — this station is HMA 2 (JPR 4.3.1) in that packet, "
    "and both of the packet's sheets are tested. Your state's packet governs where "
    "it differs from this sheet.")


def S(text, cue):
    return {"text": text, "cue": cue}


HMA1 = {
    "id": "hma-1", "desk": "hazmat-awareness", "tier": "member",
    "station": "HMA 1 — Recognition, Identification, and Notification",
    "jprRef": "NFPA 470 §5.2.1 · §5.4.1",
    "editionNote": EDITION_NOTE_HMA1,
    "objective": ("Given a scenario with a hazardous material present, recognize that it is "
                  "there, identify it from a safe distance using the references an "
                  "Awareness responder actually carries, and make the notification that "
                  "brings the right help — without entering the problem."),
    "setup": [
        "A training scenario with a placarded vehicle or container (training placards), set so the first clear view of it is from distance — a marked stop line on the upwind, uphill side.",
        "A second, unmarked container in the same scenario (no placard visible from the stop line).",
        "Binoculars, or a phone camera zoom — the tool you use to read markings before your feet move.",
        "A current-edition DOT Emergency Response Guidebook (ERG) — yours, the one you will carry.",
        "A notepad, and a role-player (or a voice recorder) standing in for dispatch.",
        "Wind indicator: a streamer, flag, or windsock so 'upwind' is a fact, not a guess.",
    ],
    "steps": [
        S("Stop at distance and set your position. First look happens from outside the problem: upwind, uphill, and upstream of the scene, at or behind the stop line. Nothing gets read up close in this station.",
          "Candidate stops at the line, states position relative to wind and slope, and does not drift closer while thinking."),
        S("Scan for presence indicators. Work the scene with your eyes: placards and labels, container shape and profile (tanker, cylinder, tote, drum), the occupancy and setting (rail siding, loading dock, farm chemical shed), and any sign of release — vapor cloud, pooling liquid, frost line on a container, hissing, a crystalline or discolored patch.",
          "Candidate names out loud what they can see — and separates what they see from what they are guessing."),
        S("Conclude: a hazardous material is (or may be) present. Say it plainly. An unmarked container in a hazmat setting is 'unidentified,' never 'safe.'",
          "Candidate treats the unmarked container as unknown, not as cleared."),
        S("Capture the identification exactly. Through binoculars or zoom, read the four-digit ID number and the placard's hazard class; if a product name is stenciled on the container — or a driver at a safe remove offers shipping papers — capture the name exactly as spelled. Write it down; memory is not a reference.",
          "ID number and class recorded verbatim on the notepad before the ERG comes out."),
        S("Work the ERG by the path the information gives you. Number → the yellow (ID-number) pages. Name → the blue (name) pages. Placard only → the ERG's table of placards and recommended guides. Record the guide number you land on.",
          "Candidate opens the correct section first try and states the guide number — and how they got there."),
        S("Check the highlight. If the entry is highlighted in the index pages, the material is a toxic inhalation hazard (or water-reactive, producing toxic gas): the green Table 1 pages carry its initial isolation and protective action distances, and that fact goes in your notification and straight into HMA 2.",
          "Candidate states 'highlighted / not highlighted' out loud and, if highlighted, opens Table 1 without being prompted."),
        S("Collect the handoff facts. Container type and size; leaking or intact; fire involved or not; weather and wind direction; exposures — people hurt or exposed, other people at risk, drains and waterways in the path. Only what you can observe from your position.",
          "Facts are observations, not conclusions — 'liquid pooling under the rear valve,' not 'it's leaking bad.'"),
        S("Make the notification. To your dispatch / 911 / the authority your jurisdiction designates: what (material name, ID number, guide), where (exact location, plus the safe approach route — upwind side), conditions (release state, fire, injuries and exposures), and your position and callback. Answer their questions; do not hang up first.",
          "Notification is complete in one pass — what, where, conditions, callback — with no fact invented to fill a gap. 'Unknown' is an acceptable answer; a guess is not."),
        S("Hold position and hand off. Stay at your position until relieved. Brief the first arriving officer or crew with the same packet of facts, in the same order.",
          "Handoff repeats the notification's facts without drift — the numbers do not change between tellings."),
    ],
    "traps": [
        "Walking up to read a small label. If you had to get close to read it, you were the exposure. Distance tools exist for exactly this step.",
        "Identifying by smell, color, or folklore. 'Bitter almond,' 'green cloud means chlorine' — recognition by legend gets people hurt. Placard, number, name, book.",
        "Advancing to check on a casualty inside the area. Awareness recognizes, protects, and calls. Entry to rescue is a different level's job, with different gear — yours is the notification that brings them fast.",
        "Reporting the guide number as the whole notification. Responders need what, where, conditions, and people — the guide number alone tells them almost nothing.",
        "Approaching from downwind or low ground because it was the shorter walk.",
        "Leaving before handoff because 'dispatch has it.' The arriving crew's first facts come from you.",
    ],
    "drill": {
        "text": ("The break this station produces most: a slow or wrong-path ERG lookup — number in hand, "
                 "wrong section opened. Run the ERG Lookup Drill L1 (this batch's companion drill): "
                 "Round A (number/name → guide) until your page path is first-try, then Round C for the "
                 "highlight check. Ten minutes, book in hand — the drill trains the lookup, never the "
                 "memorized number."),
        "drillId": "erg-drill-l1",
    },
    "officialPointer": {"text": POINTER_HMA1, "href": WA_PACKET_URL},
    "provenance": {
        "authority": "NFPA 470 (2022) Ch. 5 JPRs §5.2.1 · §5.4.1 — citation only; WA packet layer: NFPA 1072 (2017) Ch. 4, JPRs 4.2.1/4.4.1",
        "source": "Original Desk teaching sheet on the station's JPRs (PR-3 draft, Eric's accuracy pass Oct 18, 2026); official-packet pointer names the WA SFMO packet, form 3000-420-066 (2/20)",
    },
    "status": "passed", "batch": "PR-3",
}

HMA2 = {
    "id": "hma-2", "desk": "hazmat-awareness", "tier": "plus",
    "station": "HMA 2 — Initiate Protective Actions",
    "jprRef": "NFPA 470 §5.3.1",
    "editionNote": EDITION_NOTE_HMA2,
    "objective": ("Given an identified hazardous material and your ERG, establish the initial isolation, "
                  "deny entry, and start the public protective actions — evacuation or sheltering — "
                  "that keep people out of the hazard until Operations- and Technician-level resources "
                  "arrive, acting only from outside the hazard area and taking no offensive action."),
    "setup": [
        "The HMA 1 scenario, continued: material identified, guide number known, highlight status known, notification made.",
        "Your current-edition ERG, open at the guide — and at Table 1 if the entry was highlighted.",
        "Perimeter tools for a drill setting: cones, tape, or apparatus placement to mark a boundary at a measured distance; a tape measure or paced distance so 'the distance' is real, not estimated by eye.",
        "A role-player as a member of the public approaching the scene, and one as an occupant inside the downwind area.",
        "A wind indicator, and a scenario card that can change the wind or add fire mid-rep.",
    ],
    "steps": [
        S("Confirm your own position before you act. Upwind, uphill, upstream, outside the release. If product is visible on you, or you can smell it, you are too close — move out first; a protective action run from inside the problem protects no one.",
          "Candidate re-states their position and the wind before touching the book for distances."),
        S("Pull the distances for THIS material. Highlighted entry → the green Table 1 pages: initial isolation distance in all directions, plus the downwind protective action distance for your spill size (small spill: a release of 55 gallons / 208 liters or less — generally a single small package, a small cylinder, or a small leak from a large package; large spill: a release of more than that) and your time of day (day/night — the table's distances differ). Not highlighted → the orange guide's public-safety isolation distance for that guide. Read them off the page in front of you — never from memory.",
          "Candidate reads all applicable cells (size × day/night) and states which cell they are using and why it is the right one."),
        S("Establish the initial isolation zone at that distance, in all directions. Mark it with what's at hand — cones, tape, apparatus, natural landmarks — working the perimeter from your safe side. Announce it: this is the isolation perimeter; nobody crosses it without the right training level and protective equipment, which at Awareness means nobody crosses it toward the problem at all.",
          "Zone is at the book's distance (not a round number from habit), closed in all directions — including the quiet side streets nobody is watching yet."),
        S("Deny entry. Position yourself at the access points that matter, redirect the public and traffic around the perimeter, and account for anyone already inside by directing them out — voice, hailer, hand signals. You do not go in to get them.",
          "The approaching-public role-player is stopped outside the tape, told what is happening in one calm sentence, and given somewhere to go — not just 'stop.'"),
        S("Start the public protective action inside the downwind distance. For occupants in the protective action zone: evacuate where a route exists that does not carry them through the plume (crosswind, then upwind); shelter in place where evacuation would cross the plume or cannot beat it — inside, windows and ventilation closed, and told why and for how long to expect it. Communicate the action, the reason, and the route or the shelter instructions; a bare order to 'leave' is not a protective action.",
          "Candidate picks evacuate vs. shelter from the plume's position and the available routes — and can say why, out loud, in one sentence."),
        S("Note what else the hazard threatens — and report it, don't engage it. Storm drains, waterways, and exposures in the path get identified and reported to dispatch and the arriving crew. Deploying absorbents, diking, or closing anything inside the zone is defensive Operations-level work; at Awareness your action is the report, made early enough to matter.",
          "Candidate names the drain/waterway exposures unprompted and reports them — and does not step inside the perimeter to 'just quickly' protect one."),
        S("Reassess when the scenario changes. Wind shift, fire involvement, a growing release: the distances and the protective action are re-read from the ERG for the new conditions, the zone expands as the book directs, and dispatch gets an update. If fire now involves the container, the guide's fire isolation/evacuation distances govern.",
          "On the mid-rep change, candidate goes back to the book instead of stretching the old numbers — and the zone actually moves."),
        S("Maintain the perimeter and hand off. Hold the isolation, keep a running account (who was evacuated, who sheltered, who is unaccounted for), and brief the arriving Operations crew: material, guide, distances in force, actions taken, exposures reported, unaccounted persons.",
          "Handoff is a status report, not a story — distances and people first, in the order the arriving officer needs them."),
    ],
    "traps": [
        "The universal hundred feet. Setting the zone by habit instead of this material's Table 1 or guide figure. Some materials isolate at less; the ones that end stations isolate at much more.",
        "Standing your post downwind because that's where the road is. The perimeter includes the downwind side; your position on it does not get to be inside the plume path.",
        "Ordering an evacuation through the plume. A route that crosses the hazard trades a shelter problem for an exposure. Crosswind first.",
        "Going in for one quick valve, one quick rescue, one quick anything. Offensive action is outside the Awareness level — full stop. The station ends, and on a real day so might more than the station.",
        "Reading only the day number at night (or the small-spill number for a large spill). Table 1 punishes the wrong cell, not the wrong book.",
        "Treating evacuation and sheltering as interchangeable. They are different actions for different geometry; picking by preference instead of plume position is a reasoning fail, not a style choice.",
    ],
    "drill": {
        "text": ("The break this station produces most: the distance read — right book, wrong cell (day for "
                 "night, small for large), or the guide's generic distance used for a highlighted material. "
                 "Run the ERG Lookup Drill L1, Round C (highlight → Table 1 read) with alternating day/night "
                 "and small/large cards until all four cells come out right twice in a row. Ten minutes, book "
                 "in hand — on the day, you read the book too."),
        "drillId": "erg-drill-l1",
    },
    "officialPointer": {"text": POINTER_HMA2, "href": WA_PACKET_URL},
    "provenance": {
        "authority": "NFPA 470 (2022) Ch. 5 JPR §5.3.1 — citation only; WA packet layer: NFPA 1072 (2017) Ch. 4, JPR 4.3.1",
        "source": "Original Desk teaching sheet on the station's JPR (PR-3 draft, Eric's accuracy pass Oct 18, 2026; step 5 evacuate-vs-shelter phrasing is Eric-approved Desk teaching judgment, F-7); official-packet pointer names the WA SFMO packet, form 3000-420-066 (2/20)",
    },
    "status": "passed", "batch": "PR-3",
}

SHEETS = [HMA1, HMA2]


def G(prompt, path, options, key, note):
    return {"type": "guide", "prompt": prompt, "path": path,
            "options": options, "key": key, "note": note}


ERG_DRILL = {
    "id": "erg-drill-l1", "desk": "hazmat-awareness", "tier": "member",
    "title": "ERG Lookup Drill — Level 1",
    "pairline": ("Pairs with HMA 1 (identification path) and HMA 2 (distance read). At the Awareness "
                 "level the practical IS an ERG performance — this drill is the desk's core "
                 "practical exercise."),
    "rule": ("Train the lookup, never the number. On the real day you will read the book. This drill "
             "makes the reading fast and first-try — it does not ask you to memorize a single distance."),
    "basis": ("Built on the DOT Emergency Response Guidebook's published organization — white how-to "
              "pages · yellow ID-number index · blue name index · orange guides · green Table 1 / "
              "Table 3 distance tables. No ERG page text is reproduced: every answer is read from "
              "your own current-edition ERG. Keys key to ERG 2024, the current edition."),
    "modes": [
        {"id": "learn", "name": "Learn", "blurb": "Untimed. Each card is checked as you answer it; missed cards re-deal at the end of the round."},
        {"id": "drill", "name": "Drill", "blurb": "Timed per card — 30 seconds on Rounds A and B, 60 on Round C. A card that runs out of time scores as a break. Missed cards re-deal at the end of the round."},
        {"id": "timed", "name": "Timed", "blurb": "The full round against the clock, first answers only. Unlocks after one clean Drill round."},
    ],
    "scoring": ("A card is clean when the guide (Rounds A/B) or all three figures + the correct "
                "row/column call (Round C) are right on the first answer. A round clears — as a "
                "practice standard, never as an evaluation — on two consecutive clean rounds. The "
                "drill reports pace and accuracy against your own last round; it never predicts "
                "an exam outcome."),
    "rounds": [
        {
            "id": "A", "name": "Round A — Number/name → guide", "targetSec": 30,
            "intro": ("Card gives an ID number or a material name. Open the section the information "
                      "gives you — yellow pages by number, blue pages by name — and land on the guide."),
            "cards": [
                G("Tanker placard reads 1203 (gasoline).", "Yellow pages — by ID number",
                  ["Guide 115", "Guide 122", "Guide 125", "Guide 128"], 3,
                  "Gasoline, UN1203 → Guide 128 (flammable liquids, water-immiscible), read by number."),
                G("Bobtail placard reads 1075 (liquefied petroleum gas).", "Yellow pages — by ID number",
                  ["Guide 115", "Guide 122", "Guide 124", "Guide 128"], 0,
                  "LPG, UN1075 → Guide 115 (gases — flammable), read by number."),
                G("Shipping name: Ammonia, anhydrous.", "Blue pages — by name → UN1005",
                  ["Guide 115", "Guide 125", "Guide 127", "Guide 154"], 1,
                  "Anhydrous ammonia, UN1005 → Guide 125 — and the name is highlighted in the index: a toxic inhalation hazard, so its Table 1 distances ride along. Round C reads them."),
                G("Placard reads 1202 (diesel fuel / gas oil).", "Yellow pages — by ID number",
                  ["Guide 122", "Guide 124", "Guide 128", "Guide 153"], 2,
                  "Diesel fuel / gas oil, UN1202 → Guide 128, read by number."),
                G("Cylinder placard reads 1072 (oxygen, compressed).", "Yellow pages — by ID number",
                  ["Guide 115", "Guide 122", "Guide 125", "Guide 128"], 1,
                  "Oxygen, compressed, UN1072 → Guide 122 (gases — inert/oxidizing), read by number."),
                G("Name on a nurse tank: Chlorine.", "Blue pages — by name → UN1017",
                  ["Guide 115", "Guide 122", "Guide 124", "Guide 127"], 2,
                  "Chlorine, UN1017 → Guide 124 — highlighted in the index: a toxic inhalation hazard. Round C reads its Table 1 row."),
            ],
        },
        {
            "id": "B", "name": "Round B — Placard only → guide", "targetSec": 30,
            "intro": ("Card shows a placard — class and division, no number, or the number unreadable, "
                      "as it so often is. Route: the ERG's table of placards and recommended guides. "
                      "A placard class narrows the book; it does not identify the material. The number "
                      "is the identification — B2 is the round's real lesson."),
            "cards": [
                G("Red FLAMMABLE placard (Class 3), number panel blank.",
                  "Table of placards — the route used only when the ID number or shipping name is not available",
                  ["Guide 115", "Guide 127", "Guide 128", "Guide 154"], 1,
                  "Guide 127. The placard table's own worked example (ERG 2024, p. 7): 'Use GUIDE 127 for a FLAMMABLE (Class 3) placard.' Guide 128 is the by-number answer for the common Class 3 fuels (gasoline, diesel) — with no number to read, the placard route governs."),
                {"type": "reasoning",
                 "prompt": "Green NON-FLAMMABLE GAS placard (Class 2.2), number unreadable at distance.",
                 "path": "Scored on the reasoning, not a number",
                 "options": [
                     "Treat it as unidentified: hold your position, close the distance with optics, and get the number — the placard table's class guide is a starting point, not an identification",
                     "Name the material from the placard class and work that class's guide as the identification — the class is the one thing you can read from here, so let the placard table be the answer",
                     "Move closer in stages until the number panel is readable, then look it up — the number is the identification, and a short walk up the shoulder beats waiting on optics you may not have",
                     "Have the driver bring the shipping papers out to you at your position — the papers name the material outright, which beats any placard read at distance, and he can tell you his load"],
                 "key": 0,
                 "note": "The conservative move is HMA 1's: a placard class is not an identification. Distance and optics first; the number is the identification."},
                G("White-over-black CORROSIVE placard (Class 8) on a tote; the number reads 1760.",
                  "Number beats placard class: yellow pages by 1760",
                  ["Guide 124", "Guide 127", "Guide 153", "Guide 154"], 3,
                  "UN1760 (corrosive liquid, n.o.s.) → Guide 154, read by number. Placard-only, a CORROSIVE placard would start at Guide 153 — but a readable number always beats the class."),
            ],
        },
        {
            "id": "C", "name": "Round C — Highlight → Table 1 read", "targetSec": 60,
            "intro": ("Card gives a highlighted material, a spill size, and day or night. Read out all "
                      "three working figures: initial isolation (all directions) + the downwind "
                      "protective action distance for the stated size — the day and the night column — "
                      "and state which spill-size row and day/night column you read."),
            "cards": [
                {"type": "figures", "id": "C1",
                 "prompt": "Chlorine (UN1017) — highlighted entry. Small spill — a release of 55 gal / 208 L or less. Read ERG 2024 Table 1.",
                 "path": "Green pages — Table 1, chlorine row, small-spill columns",
                 "fields": [
                     {"label": "Initial isolation, all directions",
                      "options": ["100 ft", "200 ft", "500 ft", "1000 ft"], "key": 1},
                     {"label": "Protect downwind — day",
                      "options": ["0.1 mi", "0.2 mi", "0.5 mi", "0.9 mi"], "key": 1},
                     {"label": "Protect downwind — night",
                      "options": ["0.2 mi", "0.5 mi", "0.9 mi", "1.5 mi"], "key": 2},
                 ],
                 "followup": {
                     "q": "Same material, LARGE spill — where does Table 1 send you?",
                     "options": ["Stay on Table 1 and scale the small-spill figures up",
                                 "Table 3 — initial isolation and protective action distances for large spills",
                                 "The orange guide's fire distances only",
                                 "Double the night figure and hold the day figure"],
                     "key": 1,
                     "note": "ERG 2024's Table 1 refers large chlorine spills to Table 3. When the table sends you onward, go — the referral itself is the lesson."},
                 "note": "Three figures, read from ERG 2024 Table 1: isolate 200 ft in all directions; protect 0.2 mi downwind by day, 0.9 mi by night."},
                {"type": "figures", "id": "C2",
                 "prompt": "Anhydrous ammonia (UN1005) — highlighted entry. Small spill. Read ERG 2024 Table 1 — the stated size, both day and night columns.",
                 "path": "Green pages — Table 1, ammonia row, small-spill columns",
                 "fields": [
                     {"label": "Initial isolation, all directions",
                      "options": ["100 ft", "200 ft", "330 ft", "500 ft"], "key": 0},
                     {"label": "Protect downwind — day",
                      "options": ["0.1 mi", "0.2 mi", "0.4 mi", "0.9 mi"], "key": 0},
                     {"label": "Protect downwind — night",
                      "options": ["0.1 mi", "0.3 mi", "0.6 mi", "1.0 mi"], "key": 0},
                 ],
                 "note": "Three figures, read from ERG 2024 Table 1: isolate 100 ft in all directions; protect 0.1 mi downwind by day, 0.1 mi by night. On ammonia's small-spill row the day and night distances are the same — which is exactly why you read both columns instead of assuming they differ."},
                {"type": "self", "id": "C3",
                 "prompt": "Deal your own card. Take your own ERG: pick any highlighted material, call the spill-size row and the day/night column out loud BEFORE you open Table 1, then read the three figures and check yourself against the row you named.",
                 "path": "Your book, your call — scored on the row/column call and the three figures matching the book in hand, whichever edition that book is",
                 "checks": [
                     "I named the material and its ID number",
                     "I called the row (small / large) and the column (day / night) before opening Table 1",
                     "I read all three figures from the book — isolation, day, night",
                     "The figures I read match the row and column I called"],
                 "note": "This card trains the read itself. There is no key to memorize — the book in your hand is the key."},
            ],
        },
    ],
    "provenance": {
        "authority": "DOT Emergency Response Guidebook (ERG 2024) — published organization and Table 1 reads; no ERG page text reproduced",
        "source": "PR-3 draft (Eric's accuracy pass Oct 18, 2026) with the tie-break settlements folded at build: B1 = Guide 127 (ERG 2024 p. 7 placard route) · C2 figures from the verified ERG 2024 Table 1 read (F-1)",
    },
    "status": "passed", "batch": "PR-3",
}


def slices():
    def pick(items, tier):
        return [i for i in items if i["tier"] == tier]
    return {
        "member": {"sheets": pick(SHEETS, "member"), "drills": [ERG_DRILL]},
        "plus": {"sheets": pick(SHEETS, "plus"), "drills": []},
    }


# =====================================================================
# Ship gates — fail closed
# =====================================================================

def fail(msg):
    print(f'gen_practicals: SHIP GATE FAILED — {msg}')
    sys.exit(1)


def validate(s):
    blob = json.dumps(s, ensure_ascii=False)
    # Gate 1: publication status (Eric's pass is the gate).
    for sh in SHEETS:
        if sh["status"] != "passed":
            fail(f'{sh["id"]}: status is {sh["status"]!r}, not "passed" — unpassed sheets do not ship')
    if ERG_DRILL["status"] != "passed":
        fail('erg-drill-l1: status is not "passed"')
    # Gate 2: zero-price + no draft furniture + no verdict language.
    if '$' in blob:
        fail('a "$" appears in Practicals content — the HazMat desk prints no prices')
    for bad in ('DRAFT', 'four figures', 'Four figures', 'Yellow/white CORROSIVE',
                'yellow/white CORROSIVE'):
        if bad in blob:
            fail(f'forbidden string in shipped content: {bad!r}')
    # Gate 3: settled correction (1) — B1 keys 127, never 128.
    b = {c.get("id") or c["prompt"][:6]: c for c in ERG_DRILL["rounds"][1]["cards"]}
    b1 = ERG_DRILL["rounds"][1]["cards"][0]
    if b1["options"][b1["key"]] != "Guide 127":
        fail('B1 does not key Guide 127 (tie-break settlement)')
    a1 = ERG_DRILL["rounds"][0]["cards"][0]
    if a1["options"][a1["key"]] != "Guide 128":
        fail('A1 must still key Guide 128 (by-number route unchanged)')
    # Gate 4: settled correction (5) — C2 figures (F-1).
    c2 = ERG_DRILL["rounds"][2]["cards"][1]
    got = [f["options"][f["key"]] for f in c2["fields"]]
    if got != ["100 ft", "0.1 mi", "0.1 mi"]:
        fail(f'C2 figures are {got}, expected the F-1 read [100 ft, 0.1 mi, 0.1 mi]')
    c1 = ERG_DRILL["rounds"][2]["cards"][0]
    got1 = [f["options"][f["key"]] for f in c1["fields"]]
    if got1 != ["200 ft", "0.2 mi", "0.9 mi"]:
        fail(f'C1 figures are {got1}, expected the verified chlorine row')
    # Gate 5: settled corrections (2)+(4) — B3 colors; WA packet attribution.
    b3 = ERG_DRILL["rounds"][1]["cards"][2]
    if "White-over-black CORROSIVE" not in b3["prompt"]:
        fail('B3 does not describe the Class 8 placard as white-over-black')
    for sh in SHEETS:
        ptr = sh["officialPointer"]["text"]
        if "3000-420-066" not in ptr or "NFPA 1072 (2017)" not in ptr:
            fail(f'{sh["id"]}: official pointer does not name the WA packet (1072 Ch. 4, form 3000-420-066)')
        note = sh["editionNote"]
        if "one-to-one" in note:
            fail(f'{sh["id"]}: edition note carries the retired "map one-to-one" identity claim '
                 f'(Eric-approved correction: the 470 JPRs parallel the packet\'s, Oct 18, 2026)')
        if "NFPA 1072 (2017)" not in note or "three Awareness JPRs parallel the packet's" not in note:
            fail(f'{sh["id"]}: edition note does not carry the corrected 1072-packet / 470-layer split')
        if "packet is keyed to NFPA 470" in note:
            fail(f'{sh["id"]}: edition note attributes the WA packet to NFPA 470 (tie-break: packet is 1072-keyed)')
    # Gate 6: shape.
    if len(HMA1["steps"]) != 9 or len(HMA1["traps"]) != 6:
        fail('HMA-1 shape drift (9 steps / 6 traps expected)')
    if len(HMA2["steps"]) != 8 or len(HMA2["traps"]) != 6:
        fail('HMA-2 shape drift (8 steps / 6 traps expected)')
    counts = [len(r["cards"]) for r in ERG_DRILL["rounds"]]
    if counts != [6, 3, 3]:
        fail(f'drill round card counts {counts}, expected [6, 3, 3]')


# =====================================================================
# Emitters
# =====================================================================

def emit_site(s):
    body = json.dumps(s, ensure_ascii=False, separators=(",", ":"))
    txt = ("/* GENERATED by gen_practicals.py — do not hand-edit. Practicals content source of truth:\n"
           "   ~/workspace/tmp-build/gen_practicals.py (PR-1, Oct 18, 2026; batch PR-3, Eric's pass).\n"
           "   Tier shape: PRACDATA.member ships in member+plus bakes; PRACDATA.plus is\n"
           "   stubbed out of visitor/member bakes by tier_scrub.py (fail-closed). */\n"
           f"const PRACDATA = {body};\n")
    with open(os.path.join(SITE, 'practicals-data.js'), 'w', encoding='utf-8') as fh:
        fh.write(txt)


def emit_app(s):
    path = os.path.join(APP, 'data.js')
    src = open(path, encoding='utf-8').read()
    for name, key in (("PRACM", "member"), ("PRACP", "plus")):
        body = json.dumps(s[key], ensure_ascii=False, separators=(",", ":"))
        span = (f"/*PD-KEYED-BEGIN:{name}*/\nconst {name} = {body};\n/*PD-KEYED-END:{name}*/")
        pat = re.compile(r"/\*PD-KEYED-BEGIN:" + name + r"\*/.*?/\*PD-KEYED-END:" + name + r"\*/", re.S)
        if not pat.search(src):
            fail(f'app data.js: PD-KEYED span for {name} not found — insert the markers first')
        src = pat.sub(lambda m: span, src, count=1)
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(src)


def emit_webapp(s):
    header = ("/* GENERATED by gen_practicals.py — do not hand-edit. Practicals content source of truth:\n"
              " * ~/workspace/tmp-build/gen_practicals.py (PR-1, Oct 18, 2026; batch PR-3, Eric's pass).\n"
              " * Server pages slice this by entitlement: PLUS data never crosses\n"
              " * to a browser that has not earned it (the getServerAccess seam). */\n"
              "import type { SkillSheet } from \"@/lib/skillsheet\";\n\n"
              "export interface ErgOptionCard { type: \"guide\" | \"reasoning\"; prompt: string; path: string; options: string[]; key: number; note: string }\n"
              "export interface ErgField { label: string; options: string[]; key: number }\n"
              "export interface ErgFiguresCard { type: \"figures\"; id: string; prompt: string; path: string; fields: ErgField[]; followup?: { q: string; options: string[]; key: number; note: string }; note: string }\n"
              "export interface ErgSelfCard { type: \"self\"; id: string; prompt: string; path: string; checks: string[]; note: string }\n"
              "export type ErgCard = ErgOptionCard | ErgFiguresCard | ErgSelfCard;\n"
              "export interface ErgRound { id: string; name: string; targetSec: number; intro: string; cards: ErgCard[] }\n"
              "export interface ErgDrill { id: string; desk: string; tier: string; title: string; pairline: string; rule: string; basis: string; modes: { id: string; name: string; blurb: string }[]; scoring: string; rounds: ErgRound[]; provenance: { authority: string; source: string }; status: string; batch: string }\n\n")
    sheets = SHEETS
    txt = (header
           + f"export const HMA_SHEETS: (SkillSheet & {{ tier: string; provenance: {{ authority: string; source: string }} }})[] = {json.dumps(sheets, ensure_ascii=False, indent=1)};\n\n"
           + f"export const ERG_DRILL: ErgDrill = {json.dumps(ERG_DRILL, ensure_ascii=False, indent=1)};\n")
    with open(os.path.join(WEBAPP, 'lib', 'practicals-data.ts'), 'w', encoding='utf-8') as fh:
        fh.write(txt)


def main():
    s = slices()
    validate(s)
    emit_site(s)
    emit_app(s)
    emit_webapp(s)
    print(f'gen_practicals: OK — member sheets {[sh["id"] for sh in s["member"]["sheets"]]}, '
          f'plus sheets {[sh["id"] for sh in s["plus"]["sheets"]]}, '
          f'drill {ERG_DRILL["id"]} (rounds A/B/C = 6/3/3 cards); ship gates passed.')


if __name__ == '__main__':
    main()
