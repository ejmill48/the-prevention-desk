#!/usr/bin/env python3
"""gen_lab.py — Interactive Training Lab content generator (Wave L1, Oct 18, 2026).

The Lab's content lives HERE, once, as canonical data — the same discipline
as gen_certs / import_banks: surfaces never hand-copy content, so the site,
the app, and the webapp can never drift apart (sync rule).

    python3 ~/workspace/tmp-build/gen_lab.py

Emits:
  - files/site/lab-data.js     const LABDATA = {"member": {...}, "plus": {...}}
                               (strict JSON; tier_scrub.py stubs the PLUS span
                               out of visitor/member bakes, fail-closed)
  - files/app/data.js          the LABM / LABP PD-KEYED spans (the app vault
                               encrypts them into the member / PLUS envelopes)
  - webapp/lib/lab-data.ts     typed exports for the Next.js surface (the
                               server pages slice by entitlement — PLUS data
                               never crosses to a browser that hasn't earned it)

SHIP GATES ENFORCED HERE (Lab design A-3/A-4 + GEN2-1), fail-closed:
  - a pack ships only the modes it has earned: Apply requires an authored
    apply prompt on EVERY part; Timed requires >= 8 parts; every pack's
    closer is exactly 5 questions, >= 3 of them application/function;
  - every part sits inside the diagram's viewBox and names a real segment;
  - a circuit needs >= 8 gates, a function line on every gate, and closer
    items drawn verbatim from the live EMT bank (by id — never retyped);
  - a radio scenario's rubric fields each carry a checkable truth, and the
    model transmission is present (the §2 submit -> compare loop);
  - a Bottle scenario (FG-1) keeps the printed rule and the model in
    agreement (the low-air alarm IS the final third), every zone is
    reachable from the door, every beat is 5–90 seconds (MS-8), and the
    victim find is required work — the find is the job.
Content status: team-authored teaching content, pending Eric's reserved
accuracy pass per pack/circuit/scenario batch before any live ship (Lab
design §6) — the Working Heart is NOT authored here at all: it stays
dormant behind Eric's standalone heart-content pass (see HEART_GATE).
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

# The Working Heart gate, stated once and printed on every surface that
# carries the Anatomy Lab: the heart's teaching content is Eric's
# standalone-pass asset (Lab design §6 + amendment A-1/A-2). This build
# ships the Anatomy Lab WITHOUT it — no heart content is authored here.
HEART_GATE = ("The Working Heart — the Desk's animated blood-flow maze — is in "
              "final accuracy review and opens when it passes. It does not "
              "ship ahead of that pass.")

ART_NOTE = "Original Desk line art — a schematic teaching diagram, drawn for the Desk and checked against the real equipment. It teaches names and jobs; it is not a manufacturer's drawing."


def P(pid, name, x, y, seg, why, fn, apply=None):
    d = {"id": pid, "name": name, "x": x, "y": y, "seg": seg,
         "why": why, "fn": fn}
    if apply:
        d["apply"] = {"q": apply[0], "note": apply[1]}
    return d


def Q(q, o, a, n, app=True):
    return {"q": q, "o": o, "a": a, "n": n, "app": app}


# =====================================================================
# STAGE 1 — LAB-B Label the Gear: Firefighter packs (engine packs)
# =====================================================================

LADDER_ART = (
 '<path d="M70 262 L238 96 M84 272 L252 106 M232 104 L338 26 M246 114 L352 36" stroke="#22262A" stroke-width="5" fill="none" stroke-linecap="round"/>'
 '<path d="M96 236 L110 246 M122 210 L136 220 M148 184 L162 194 M174 158 L188 168 M200 132 L214 142 M262 88 L276 98 M288 64 L302 74 M314 40 L328 50" stroke="#22262A" stroke-width="4"/>'
 '<path d="M240 100 C226 140 216 158 212 184" stroke="#B3271E" stroke-width="2.5" fill="none"/>'
 '<circle cx="240" cy="100" r="7" fill="none" stroke="#22262A" stroke-width="2.5"/>'
 '<path d="M222 112 L236 118 L224 126 Z" fill="#5A6570"/>'
 '<rect x="226" y="94" width="12" height="10" fill="none" stroke="#5A6570" stroke-width="2"/>'
 '<rect x="240" y="106" width="12" height="10" fill="none" stroke="#5A6570" stroke-width="2"/>'
 '<path d="M58 262 L48 282 L68 272 Z M74 274 L66 292 L86 282 Z" fill="#5A6570"/>'
 '<rect x="124" y="190" width="17" height="11" fill="#E39B2D" stroke="#22262A" stroke-width="1.5"/>'
 '<rect x="246" y="86" width="10" height="8" fill="#5A6570"/>')

LADDER = {
 "id": "ladder", "kind": "label", "pathway": "ff1", "tier": "member",
 "title": "Label the Gear — 24-ft Extension Ladder",
 "pair": "SUBSTRATE",
 "pairline": "Builds the knowledge the Firefighter I ladder skill sheets test hands-on — names and jobs here; the raise itself is proven at the station, not on a screen.",
 "blurb": "The ladder every academy starts with. Learn its parts cold: on the fireground nobody has time to point twice.",
 "vb": "0 0 400 300", "art": LADDER_ART,
 "segments": [
   {"id": "butt", "name": "Butt segment", "box": "20 140 260 160"},
   {"id": "mid", "name": "Overlap segment", "box": "120 60 240 160"},
   {"id": "top", "name": "Top segment", "box": "200 0 200 150"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Firefighter I — Ladders",
 "parts": [
  P("bed", "Bed section", 112, 216, "butt",
    "The stationary lower section — the part that stays planted while the fly moves.",
    "Carries the fly section and takes the climber's weight into the ground.",
    ["Mid-raise, the ladder starts to feel unsteady at the base. Which section are you checking first?",
     "The bed section is the fixed base — its beams, spurs, and footing are what steadiness comes from."]),
  P("fly", "Fly section", 292, 56, "top",
    "The sliding section that extends to reach the working height.",
    "Rides in the bed section's guides, raised by the halyard, and locks at height on the pawls.",
    ["You need four more feet of reach without moving the ladder. Which section gives it to you?",
     "The fly section extends — raise it on the halyard and let the pawls lock it."]),
  P("beam", "Beam", 196, 130, "mid",
    "The side rail of a ladder section — the structure everything else hangs on.",
    "Carries the climber's load between the rungs; a cracked or bent beam takes the ladder out of service.",
    ["Your pre-use check finds a deep gouge in one rail. Name the part — and the call.",
     "That's the beam: the ladder's structure. Damage there means out of service, tagged, no debate."]),
  P("rung", "Rung", 160, 166, "mid",
    "The horizontal steps the climber's feet and hands work on.",
    "Spaced for a climbing rhythm; also what the pawls engage to lock the fly.",
    ["A climber's boot keeps slipping on one step. Which part are you inspecting for damage or ice?",
     "The rung — check it for cracks, looseness, and contamination before the ladder goes back up."]),
  P("halyard", "Halyard", 214, 180, "mid",
    "The rope that raises and lowers the fly section.",
    "Runs from the fly, over the pulley, down to the firefighter's hands — mechanical advantage in rope form.",
    ["The fly won't rise and the rope is in your hands, slack. Name the part you're working.",
     "The halyard — check it for fraying, a jumped pulley, or a snag before you force anything."]),
  P("pulley", "Halyard pulley", 240, 100, "mid",
    "The wheel at the top of the bed section that the halyard runs over.",
    "Changes the halyard's direction so you can pull down to raise the fly.",
    ["The halyard drags and squeals at the top of the bed section. Which part do you check?",
     "The pulley — it should spin free. A seized or damaged pulley gets the ladder tagged."]),
  P("pawls", "Pawls (locking dogs)", 228, 121, "mid",
    "The locking hooks at the base of the fly section.",
    "Drop onto a rung and hold the fly at the raised height — the lock your life hangs on while you climb.",
    ["The fly is up but keeps settling a rung at a time. Which part is failing?",
     "The pawls aren't engaging the rung — lower the fly, inspect the dogs and springs, and tag it if they won't lock."]),
  P("spurs", "Butt spurs", 62, 274, "butt",
    "The spikes at the butt end of the bed section.",
    "Bite into the ground so the base can't kick out under load.",
    ["You're setting the ladder on soft ground. Which part keeps the base from sliding away?",
     "The butt spurs — set them into the surface and heel the ladder before anyone climbs."]),
  P("heel", "Heel", 84, 258, "butt",
    "The very bottom end of the bed section's beams.",
    "The contact end that takes the ground load; wear or bends here show up first.",
    ["An instructor says 'check the heel before you heel the ladder.' What are you looking at?",
     "The bottom ends of the bed-section beams — the ground-contact ends, checked for wear and damage."]),
  P("heat", "Heat sensor label", 132, 196, "butt",
    "The small label on the beam that changes color when the ladder has been heat-exposed.",
    "A changed label is evidence the ladder may be weakened — it triggers testing or retirement, not a shrug.",
    ["After a working fire, one label on the beam has changed color. What is it telling you?",
     "The heat sensor label says this ladder took heat. It comes out of service for testing — aluminum loses strength without showing it."]),
  P("guides", "Section guides", 231, 99, "mid",
    "The brackets that keep the fly section aligned inside the bed section.",
    "Keep the fly tracking straight as it slides — bent guides make a ladder bind and twist.",
    ["The fly racks sideways every time it rises. Which part is bent?",
     "The section guides — they keep the fly tracking true inside the bed section."]),
  P("stops", "Fly stops", 251, 90, "top",
    "The blocks that stop the fly at its maximum extension.",
    "Prevent the fly from being raised clear out of the bed section — the last mechanical 'no' on the ladder.",
    ["A recruit keeps hauling the halyard past the ladder's rated reach. What physically stops the fly?",
     "The fly stops — they cap the extension before the fly can leave the bed section."])],
 "closer": [
  Q("The pawls on an extension ladder have one job. What is it?",
    ["Guide the fly section as it slides", "Lock the fly section at the raised height", "Keep the butt from kicking out", "Show whether the ladder has been heat-damaged"], 1,
    "The pawls (locking dogs) drop onto a rung and hold the fly at height. Guides align, spurs anchor, the heat label warns."),
  Q("After overhaul, you notice the heat sensor label on a ladder beam has changed color. The correct move is to:",
    ["Note it at the next monthly check", "Wipe it clean and return the ladder to service", "Remove the ladder from service for testing", "Paint over the label so the next crew isn't confused"], 2,
    "A changed heat sensor label means possible heat damage. The ladder comes out of service for testing — aluminum weakens without visible signs."),
  Q("The fly section binds and twists every time it is raised. The most likely culprit is:",
    ["A frayed halyard", "Bent section guides", "Worn butt spurs", "A changed heat sensor label"], 1,
    "The section guides keep the fly tracking straight inside the bed section. Bent guides = binding and twisting."),
  Q("Which part gives an extension ladder its extra reach?",
    ["The bed section", "The halyard", "The fly section", "The butt spurs"], 2,
    "The fly section slides and locks at height — that's where the reach comes from."),
  Q("Butt spurs matter most at the moment the ladder is:",
    ["Being carried", "Being set on the ground under load", "Being cleaned", "Being stored on the apparatus"], 1,
    "The spurs bite into the surface so the base can't kick out once climbers put weight on the ladder.")],
}

SCBA_ART = (
 '<rect x="100" y="50" width="120" height="250" rx="14" fill="none" stroke="#5A6570" stroke-width="2" stroke-dasharray="5 4"/>'
 '<rect x="140" y="70" width="40" height="200" rx="18" fill="#E9E4D8" stroke="#22262A" stroke-width="2.5"/>'
 '<rect x="152" y="46" width="16" height="24" fill="none" stroke="#22262A" stroke-width="2.5"/>'
 '<circle cx="160" cy="40" r="9" fill="none" stroke="#22262A" stroke-width="2.5"/>'
 '<circle cx="66" cy="96" r="17" fill="#fff" stroke="#22262A" stroke-width="2.5"/><path d="M66 96 L76 86" stroke="#B3271E" stroke-width="2.5"/>'
 '<path d="M152 58 C110 52 74 66 68 79" stroke="#22262A" stroke-width="2.5" fill="none"/>'
 '<path d="M112 66 C82 130 86 205 108 262 M208 66 C238 130 234 205 212 262" stroke="#22262A" stroke-width="4" fill="none"/>'
 '<path d="M96 292 H224" stroke="#22262A" stroke-width="5"/><rect x="150" y="285" width="20" height="13" fill="none" stroke="#22262A" stroke-width="2"/>'
 '<rect x="228" y="128" width="27" height="42" rx="4" fill="#E39B2D" stroke="#22262A" stroke-width="2"/><circle cx="241" cy="140" r="4" fill="#B3271E"/>'
 '<rect x="146" y="270" width="28" height="18" fill="none" stroke="#22262A" stroke-width="2.5"/>'
 '<circle cx="198" cy="302" r="13" fill="#fff" stroke="#22262A" stroke-width="2.5"/><rect x="206" y="292" width="9" height="9" fill="#B3271E"/>'
 '<rect x="216" y="54" width="22" height="13" fill="none" stroke="#5A6570" stroke-width="2"/>')

SCBA = {
 "id": "scba", "kind": "label", "pathway": "ff1", "tier": "plus",
 "title": "Label the Gear — SCBA",
 "pair": "SUBSTRATE",
 "pairline": "Builds the knowledge the Firefighter I SCBA skill sheets test hands-on — the donning, checks, and emergency procedures themselves are proven at the station.",
 "blurb": "The pack that keeps you breathing in the room nobody else can breathe in. Know every part before you ever need one in the dark. (Schematic: components grouped for teaching — on the rig, the low-air display lives in the facepiece.)",
 "vb": "0 0 320 360", "art": SCBA_ART,
 "segments": [
   {"id": "top", "name": "Top — air supply", "box": "30 10 260 130"},
   {"id": "frame", "name": "Frame & harness", "box": "40 100 260 170"},
   {"id": "low", "name": "Low — regulation", "box": "60 240 240 120"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Firefighter I — Respiratory protection",
 "parts": [
  P("cylinder", "Air cylinder", 160, 170, "frame",
    "The aluminum/composite bottle on your back, filled to 4,500 psi on a modern pack.",
    "Stores the breathing air — roughly 30–60 minutes of rated service, less under hard work.",
    ["Halfway through a search your low-air alarm sounds. Which part's contents are running out?",
     "The cylinder's — the alarm reads cylinder pressure. Air management means leaving before it's empty, not when."]),
  P("cvalve", "Cylinder valve", 160, 40, "top",
    "The handwheel on top of the cylinder.",
    "Opens and closes the air supply; opened fully (and backed a quarter-turn by some department habits — your SOP governs) before entry.",
    ["Your pack passes its checks but no air flows when you open your regulator. First part to check?",
     "The cylinder valve — a closed or barely-cracked valve starves everything downstream."]),
  P("gauge", "Cylinder pressure gauge", 66, 96, "top",
    "The gauge on the shoulder strap line that reads cylinder pressure directly.",
    "Tells you how much air you actually have — checked against the remote gauge at every check and every exit decision.",
    ["The gauge in your facepiece display and this gauge disagree. Which one do you believe for the exit call?",
     "The cylinder pressure gauge reads the bottle directly — believe the lower, more conservative reading and get out."]),
  P("hose", "High-pressure hose", 100, 58, "top",
    "The armored line from the cylinder valve to the pressure reducer and gauge.",
    "Carries full cylinder pressure — the one hose on the pack you never kink, crush, or ignore damage on.",
    ["A nick in this line is a bigger deal than a torn strap. Why?",
     "The high-pressure hose carries full cylinder pressure — damage here can fail catastrophically, not gradually."]),
  P("reducer", "Pressure reducer", 160, 279, "low",
    "The first-stage regulator at the base of the cylinder.",
    "Drops cylinder pressure to a working pressure (about 50–100 psi) the rest of the system can use.",
    ["Air leaves the cylinder at 4,500 psi but reaches your regulator gentle. Which part made that happen?",
     "The pressure reducer — first-stage regulation, before the air ever gets to your facepiece."]),
  P("regulator", "Regulator (second-stage)", 198, 302, "low",
    "The demand valve shown clipped at the waist — on the rig it mounts to your facepiece.",
    "Delivers air when you inhale and keeps the facepiece at positive pressure so smoke stays out.",
    ["You inhale and nothing comes. The valve is open and the bottle is full. Which part has failed?",
     "The second-stage regulator — the demand valve at the facepiece. Switch to bypass per your training and exit."]),
  P("bypass", "Bypass (purge) valve", 210, 296, "low",
    "The red manual valve on the regulator.",
    "Opens a free-flow of air by hand — your emergency air when the demand valve fails, and a way to clear the facepiece.",
    ["Your regulator free-flows weakly and breathing feels thin. Which control buys you air while you exit?",
     "The bypass (purge) valve — manual free-flow. It drains the bottle fast, so it's an exit tool, not a work mode."]),
  P("pass", "PASS device", 241, 149, "frame",
    "The motion-sensing alarm box on the harness (Personal Alert Safety System).",
    "Sounds a loud alarm when you stop moving — and can be triggered manually when you're in trouble and can't reach a radio.",
    ["A firefighter is down and motionless in a hallway. What is screaming for the rescue team?",
     "The PASS device — it alarms on stillness and leads rescuers to the downed firefighter by sound."]),
  P("backframe", "Backframe", 108, 180, "frame",
    "The rigid frame the cylinder and harness mount to.",
    "Carries the pack's weight on your hips and protects the cylinder — the pack's skeleton.",
    ["The pack feels like it's riding on your shoulders instead of your hips. Which structure is misadjusted or damaged?",
     "The backframe and harness system — the frame should put the load on your hips, not your shoulders."]),
  P("straps", "Shoulder harness", 88, 160, "frame",
    "The padded straps that hold the pack to your torso.",
    "Snugged in order (waist first on most packs) so the pack moves with you instead of shifting in a crawl.",
    ["In a tight hallway the pack keeps sliding sideways. Which part do you snug before re-entering?",
     "The shoulder harness (with the waist belt) — a shifting pack is a snag and balance hazard."]),
  P("belt", "Waist belt", 118, 292, "low",
    "The belt that closes at your front and carries the pack's weight.",
    "Transfers the load to your hips — the strongest carrying structure you have.",
    ["Instructors say 'let your hips carry the pack.' Which part makes that true?",
     "The waist belt — cinched first and tight, it puts the cylinder's weight on your pelvis."]),
  P("lowair", "Low-air warning", 227, 60, "top",
    "The warning system (heads-up display lights / vibrating alarm on the real rig; shown at the frame here for teaching).",
    "Fires at roughly a third of the bottle — the signal to wrap up and leave, with air to spare for the trip out.",
    ["The warning sounds while you're deep in a search. What is it ordering you to do?",
     "The low-air warning means begin your exit now — it's calibrated to leave you air for the way out, not for more work."]),
  P("openloop", "Open-circuit SCBA", 70, 330, "low",
    "The standard structural firefighting system — the set drawn on this page. Every breath is fresh air straight from the cylinder.",
    "Exhaled air vents out of the regulator to the atmosphere and is gone for good. Simple, positive-pressure, proven — but the cylinder is the clock: when the bottle is done, so is the set (roughly 30–60 minutes of work).",
    ["Mid-search, a firefighter's every exhale puffs out at the regulator and is lost. Which system is this, and what limits its working time?",
     "Open-circuit — exhaled air vents to the atmosphere, so the cylinder's supply is the limit. Air management is the discipline that respects it."]),
  P("closedloop", "Closed-circuit SCBA (rebreather)", 278, 330, "low",
    "A recirculating set built for work that outlasts a bottle — mine rescue, HazMat, tunnels, and other long-duration jobs.",
    "Exhaled air is captured, not vented: a chemical absorbent scrubs out the CO₂, oxygen is metered back in, and the same air is rebreathed for hours. The trade is complexity — more to maintain, more training, more that can degrade quietly.",
    ["A team expects to be underground for three hours. Why are rebreathers staged instead of standard structural packs?",
     "Closed-circuit sets recirculate scrubbed, oxygen-replenished air — hours of duration no open-circuit cylinder can carry."])],
 "closer": [
  Q("The PASS device alarms when:",
    ["The cylinder pressure drops", "The wearer stops moving for a set time", "The facepiece seal breaks", "The bypass valve is opened"], 1,
    "PASS = Personal Alert Safety System: a motion sensor that alarms on stillness (and can be set off manually)."),
  Q("Air management's core rule, taught by every SCBA program, is to:",
    ["Work until the low-air alarm, then exit", "Exit before the low-air alarm sounds, with reserve air", "Use the bypass to extend working time", "Share air with a partner to balance bottles"], 1,
    "Be out before the alarm — the alarm marks the reserve you need for the exit and the unexpected."),
  Q("One set vents every exhale out of the regulator, gone for good. Another captures the exhale, scrubs out the CO₂, adds oxygen back, and breathes it again — for hours. The second set is a:",
    ["Open-circuit SCBA", "Closed-circuit SCBA (rebreather)", "Supplied-air respirator (airline)", "Air-purifying respirator (filter mask)"], 1,
    "Where the exhale goes is the whole distinction: open-circuit vents it to the atmosphere, so the cylinder is the clock; closed-circuit recirculates it after CO₂ scrubbing — hours of air, at the price of complexity."),
  Q("Your demand regulator fails mid-search. Your immediate air comes from:",
    ["The PASS device", "The cylinder gauge line", "The bypass (purge) valve", "The section guides"], 2,
    "The bypass gives manual free-flow air — enough to exit on, which is exactly what you do."),
  Q("Positive pressure in the facepiece matters because it:",
    ["Makes breathing effortless at altitude", "Keeps contaminated air from leaking inward", "Extends cylinder duration", "Runs the heads-up display"], 1,
    "If the facepiece is always above outside pressure, leaks go outward — smoke can't seep in.")],
}

HOSE_ART = (
 '<path d="M110 86 H300 M110 114 H300" stroke="#22262A" stroke-width="3"/>'
 '<path d="M130 86 L142 114 M170 86 L182 114 M210 86 L222 114 M250 86 L262 114" stroke="#5A6570" stroke-width="1.5"/>'
 '<rect x="34" y="82" width="34" height="36" rx="4" fill="#E9E4D8" stroke="#22262A" stroke-width="2.5"/>'
 '<path d="M44 82 V118 M58 82 V118" stroke="#5A6570" stroke-width="1.5"/>'
 '<rect x="68" y="86" width="5" height="28" fill="#B3271E"/>'
 '<rect x="76" y="84" width="30" height="32" rx="3" fill="none" stroke="#22262A" stroke-width="2.5"/>'
 '<path d="M82 84 V116 M90 84 V116 M98 84 V116" stroke="#5A6570" stroke-width="1.5"/>'
 '<path d="M100 118 L106 126 L94 126 Z" fill="#B3271E"/>'
 '<path d="M300 84 L352 90 L368 95 L368 105 L352 110 L300 116 Z" fill="#E9E4D8" stroke="#22262A" stroke-width="2.5"/>'
 '<path d="M312 84 C312 62 344 62 346 82" stroke="#22262A" stroke-width="4" fill="none"/>'
 '<path d="M368 95 L382 97 L368 100 L382 103 L368 105" stroke="#22262A" stroke-width="2" fill="none"/>'
 '<path d="M300 152 L350 157 L350 165 L300 170 Z" fill="none" stroke="#5A6570" stroke-width="2"/>'
 '<circle cx="54" cy="158" r="10" fill="none" stroke="#22262A" stroke-width="2.5"/><path d="M61 152 L88 158 L61 164" stroke="#22262A" stroke-width="3" fill="none"/>'
 '<rect x="38" y="70" width="8" height="10" fill="#5A6570"/><rect x="56" y="70" width="8" height="10" fill="#5A6570"/>'
 '<rect x="38" y="120" width="8" height="10" fill="#5A6570"/><rect x="56" y="120" width="8" height="10" fill="#5A6570"/>')

HOSE = {
 "id": "hose", "kind": "label", "pathway": "ff1", "tier": "plus",
 "title": "Label the Gear — Hose & Nozzles",
 "pair": "SUBSTRATE",
 "pairline": "Builds the knowledge the Firefighter I hose and nozzle skill sheets test hands-on — the evolutions themselves are proven at the station.",
 "blurb": "Couplings, gaskets, and the business end of the line. Small parts, big leaks when they're wrong.",
 "vb": "0 0 400 200", "art": HOSE_ART,
 "segments": [
   {"id": "couplings", "name": "Couplings segment", "box": "15 45 160 115"},
   {"id": "line", "name": "Hose body segment", "box": "95 55 200 90"},
   {"id": "nozzle", "name": "Nozzle segment", "box": "235 25 165 155"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Firefighter I — Hose & nozzles",
 "parts": [
  P("female", "Female coupling (swivel)", 50, 100, "couplings",
    "The internally-threaded, free-spinning end of the coupling pair.",
    "The swivel lets you make a connection without twisting the hose; its threads take the male end.",
    ["You're connecting two lengths and the hose keeps twisting. Which end should be doing the turning?",
     "The female coupling's swivel — it spins so the hose doesn't have to."]),
  P("gasket", "Coupling gasket", 70, 100, "couplings",
    "The rubber ring seated inside the female coupling.",
    "Seals the connection under pressure; a missing or cracked gasket is a leak with a schedule.",
    ["A made connection weeps steadily at the joint. Which small part do you check first?",
     "The coupling gasket — seated, intact, and not doubled up. It's the seal; everything else is metal."]),
  P("male", "Male coupling", 90, 100, "couplings",
    "The externally-threaded end of the coupling pair.",
    "Threads into the female coupling; its exposed threads are why it's stored and handled with care.",
    ["One coupling end in your hands has threads you can see and damage. Which is it?",
     "The male coupling — exposed threads. A dented thread can ruin the connection and the next one."]),
  P("lugs", "Rocker lugs", 46, 75, "couplings",
    "The raised bumps around the coupling's outside.",
    "Give spanner wrenches (and gloved hands) something to grip when making or breaking a connection.",
    ["Your gloved hand slips trying to break a tight connection by hand. What were your fingers looking for?",
     "The rocker lugs — the grip points. That's also where the spanner bites."]),
  P("higbee", "Higbee indicator", 100, 124, "couplings",
    "The notch cut into the coupling that marks where the thread starts.",
    "Line up two Higbee indicators and the threads start true instead of cross-threading — the fastest tell in hose work.",
    ["Two couplings won't start without fighting. Which mark lines them up?",
     "The Higbee indicators — align the notches and the threads engage on the first try."]),
  P("jacket", "Hose jacket", 205, 100, "line",
    "The woven outer cover of the hose.",
    "Takes the abrasion of streets, corners, and doorways so the inner liner doesn't have to.",
    ["The line is charged and a section dragged over a curb is fraying. Which layer is sacrificing itself?",
     "The hose jacket — the woven armor. Fraying that reaches the liner takes the length out of service."]),
  P("nozzle", "Fog nozzle", 335, 100, "nozzle",
    "The adjustable-pattern nozzle at the end of the attack line.",
    "Shapes the stream from straight to wide fog by rotating the barrel — pattern is protection as much as reach.",
    ["You need a wide pattern for protection on approach, then reach at the seat. Which part changes both?",
     "The fog nozzle — rotate for pattern; the bale still runs the water."]),
  P("bale", "Bale handle (shutoff)", 322, 64, "nozzle",
    "The lever on top of the nozzle that opens and closes the waterway.",
    "The nozzle firefighter's throttle — forward/back for water on and off; opened slowly to avoid water hammer.",
    ["The line is charged and positioned. Which control actually starts the water?",
     "The bale handle — eased open, never slammed, unless you enjoy water hammer."]),
  P("teeth", "Fog teeth", 376, 100, "nozzle",
    "The ring of teeth around the fog nozzle's tip.",
    "Break the stream into the droplets that make a fog pattern absorb heat and turn to steam.",
    ["A fog pattern comes out as a ragged cone. Which parts do you inspect for damage or debris?",
     "The fog teeth — they shape the pattern. Bent or clogged teeth, broken pattern."]),
  P("smoothbore", "Smooth-bore tip", 325, 160, "nozzle",
    "The plain tapered tip (shown below the fog nozzle) that makes a solid stream.",
    "Trades pattern for reach and penetration — the stream stays together all the way to the seat of the fire.",
    ["Deep-seated fire, need reach and penetration over pattern. Which tip goes on?",
     "The smooth-bore tip — a solid stream that arrives intact instead of raining out."]),
  P("spanner", "Spanner wrench", 64, 158, "couplings",
    "The flat wrench sized to the couplings (shown below its work).",
    "Fits the rocker lugs to make and break connections hand-tight-plus — carried in a pocket or on the coupling.",
    ["A connection is a quarter-turn past hand-tight and leaking under test. Which tool finishes it?",
     "The spanner wrench — made for the lugs, no pipe-wrench improvisation."])],
 "closer": [
  Q("Two couplings keep cross-threading when you try to connect them. The alignment trick is to match the:",
    ["Gaskets", "Higbee indicators", "Rocker lugs", "Spanner flats"], 1,
    "Higbee indicators mark the thread starts — line them up and the threads engage cleanly."),
  Q("A charged connection leaks at the joint. Before blaming the threads, check the:",
    ["Hose jacket", "Nozzle bale", "Coupling gasket", "Fog teeth"], 2,
    "The gasket is the seal. Missing, cracked, or doubled gaskets are the classic joint leak."),
  Q("Fog teeth exist to:",
    ["Grip the coupling", "Break the stream into a heat-absorbing fog pattern", "Seal the nozzle threads", "Measure nozzle pressure"], 1,
    "The teeth shape the fog pattern — droplet surface area is what absorbs heat."),
  Q("The bale handle should be opened:",
    ["As fast as possible", "Slowly, to avoid water hammer", "Only by the officer", "After the line is fully extended and bled of pressure"], 1,
    "Slamming the bale sends a pressure spike (water hammer) back down the line — ease it."),
  Q("For reach and penetration on a deep-seated fire, the better choice is the:",
    ["Wide fog pattern", "Smooth-bore tip", "Broken stream", "Spanner"], 1,
    "A solid stream from a smooth-bore tip stays together — reach and penetration are its trade.")],
}

PPE_ART = (
 '<path d="M95 62 A55 42 0 0 1 205 62" fill="#E9E4D8" stroke="#22262A" stroke-width="2.5"/>'
 '<path d="M78 64 H222" stroke="#22262A" stroke-width="4"/>'
 '<rect x="137" y="28" width="26" height="24" rx="3" fill="#E39B2D" stroke="#22262A" stroke-width="2"/>'
 '<rect x="90" y="64" width="13" height="32" fill="#E9E4D8" stroke="#22262A" stroke-width="2"/>'
 '<rect x="197" y="64" width="13" height="32" fill="#E9E4D8" stroke="#22262A" stroke-width="2"/>'
 '<path d="M116 92 H184 V108 H116 Z" fill="#E9E4D8" stroke="#22262A" stroke-width="2"/>'
 '<circle cx="150" cy="102" r="6" fill="none" stroke="#B3271E" stroke-width="2.5"/>'
 '<rect x="102" y="112" width="96" height="118" rx="8" fill="#E9E4D8" stroke="#22262A" stroke-width="2.5"/>'
 '<path d="M102 150 H198 M102 192 H198" stroke="#E39B2D" stroke-width="5"/>'
 '<rect x="166" y="126" width="22" height="28" fill="none" stroke="#22262A" stroke-width="2"/>'
 '<path d="M124 112 V232 M176 112 V232" stroke="#5A6570" stroke-width="4"/>'
 '<rect x="106" y="232" width="88" height="98" fill="#E9E4D8" stroke="#22262A" stroke-width="2.5"/>'
 '<path d="M106 282 H194" stroke="#E39B2D" stroke-width="5"/>'
 '<path d="M106 330 V362 H142 V330 M158 330 V362 H194 V330" fill="#22262A"/>'
 '<circle cx="76" cy="206" r="13" fill="#E9E4D8" stroke="#22262A" stroke-width="2.5"/>'
 '<circle cx="224" cy="206" r="13" fill="#E9E4D8" stroke="#22262A" stroke-width="2.5"/>')

PPE = {
 "id": "ppe", "kind": "label", "pathway": "ff1", "tier": "plus",
 "title": "Label the Gear — PPE Ensemble",
 "pair": "SUBSTRATE",
 "pairline": "Builds the knowledge the Firefighter I PPE skill sheets test hands-on — donning against the clock is proven at the station, in the gear.",
 "blurb": "The ensemble is a system: every gap is a burn waiting for a doorway. Learn what each piece covers — and what it doesn't.",
 "vb": "0 0 300 400", "art": PPE_ART,
 "segments": [
   {"id": "head", "name": "Head segment", "box": "55 0 190 125"},
   {"id": "torso", "name": "Torso segment", "box": "55 90 190 165"},
   {"id": "legs", "name": "Legs segment", "box": "75 215 150 165"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Firefighter I — PPE",
 "parts": [
  P("helmet", "Helmet", 108, 50, "head",
    "The hard hat of the ensemble — impact, penetration, and heat protection for the head.",
    "Its shell and suspension spread impacts; the brim sheds water and debris away from the neck.",
    ["A chunk of ceiling plaster drops on you during overhaul. Which piece just earned its keep?",
     "The helmet — impact protection is its first job; inspect the shell and suspension afterward."]),
  P("shield", "Helmet front (shield)", 150, 40, "head",
    "The leather frontpiece mounted on the helmet's front.",
    "Carries company identification at a glance — tradition with a roster function.",
    ["At a mutual-aid fire, an officer picks your company out of a crowd instantly. What did she read?",
     "The helmet front (shield) — company ID, worn where everyone can see it."]),
  P("earflaps", "Ear covers", 96, 80, "head",
    "The fabric flaps that hang from the helmet over the ears and neck sides.",
    "Close the gap between helmet and hood — ears and neck are thin-skinned and burn early.",
    ["Your ears feel heat before anything else through a gap at the side of your head. Which part covers that gap?",
     "The ear covers — they bridge helmet to hood. A tucked-up flap is an open door."]),
  P("hood", "Protective hood", 150, 100, "head",
    "The knit hood worn under the helmet, over the facepiece straps.",
    "Covers the neck, ears, and jawline — the interface zone where helmet, coat, and facepiece meet.",
    ["Steam finds the ring of skin between your facepiece and your coat collar. Which part was supposed to be there?",
     "The protective hood — the interface piece. Interfaces are where ensembles fail."]),
  P("coat", "Turnout coat", 132, 178, "torso",
    "The thermal-protective coat: outer shell, moisture barrier, thermal liner as one system.",
    "Buys working time in heat — it manages exposure, it does not make you fireproof, and it has hard limits.",
    ["A new recruit calls the ensemble 'fireproof.' Which piece do you correct him about first, and how?",
     "The turnout coat — it's thermal protection with limits, not immunity. Respect the limits and it protects you."]),
  P("radiopocket", "Radio pocket", 177, 140, "torso",
    "The chest pocket sized for the portable radio (mic cord shown).",
    "Keeps the radio high, protected, and reachable — your link to command and to a MAYDAY.",
    ["Your radio ends up in a pants pocket under your coat. Why does that fail you twice?",
     "The radio pocket exists so the radio rides high, protected, and reachable — buried radios are missed transmissions and missed MAYDAYs."]),
  P("drd", "Drag rescue device (DRD)", 164, 102, "head",
    "The webbing handle built into the coat's collar (grip shown at the neck).",
    "Deploys into a harness point so a rescuer can drag a downed firefighter by the coat — no rigging under fire.",
    ["A firefighter is down and you need a drag NOW. Which built-in part gives you the pull point?",
     "The drag rescue device — deploy the handle at the collar and drag. It's sewn in for exactly this minute."]),
  P("suspenders", "Suspenders", 124, 168, "torso",
    "The H-back straps that carry the turnout pants.",
    "Hold the pants at working height through crawls and climbs — a belt alone won't once the gear is wet and heavy.",
    ["Mid-crawl your pants start migrating south despite a belt. What should have been carrying them?",
     "The suspenders — they carry the pants' weight on your shoulders, crawl-proof."]),
  P("pants", "Turnout pants", 150, 280, "legs",
    "The thermal-protective trousers, worn with suspenders, over station boots-off readiness.",
    "Same three-layer system as the coat — legs take the floor-level heat and the kneeling work.",
    ["Kneeling in a hot hallway, which part is between your knees and the floor's heat?",
     "The turnout pants — thermal liner over the knees is why you can work low at all."]),
  P("boots", "Structural boots", 125, 347, "legs",
    "Steel-toe, puncture-resistant boots rated for structural firefighting.",
    "Protect against punctures, impacts, and heat from below — the floor is a hazard surface too.",
    ["You step on a nail board in a dark hallway and keep working. Thank which part?",
     "The structural boots — puncture plate and steel toe. Check them after; hidden damage counts."]),
  P("gloves", "Structural gloves", 76, 206, "torso",
    "The gauntlet gloves that close the wrist interface with the coat.",
    "Hand protection with enough dexterity to work tools and couplings — the wristlet overlap is the point.",
    ["Your wrists flash-burn at the coat cuff while you work a line. Which interface failed?",
     "The gloves' gauntlet overlap with the coat sleeve — wrists are an interface, and interfaces get checked at donning."])],
 "closer": [
  Q("The protective hood's real job is to protect:",
    ["The radio", "The interface zone — neck, ears, and jawline", "The helmet suspension", "The coat's thermal liner"], 1,
    "The hood covers where helmet, coat, and facepiece meet — the gaps are what it closes."),
  Q("A downed firefighter needs an immediate drag. The pull point built into the coat is the:",
    ["Radio pocket", "Helmet front", "Drag rescue device", "Suspender loop"], 2,
    "The DRD deploys from the collar into a drag harness point — no rigging required."),
  Q("Turnout gear is best described as:",
    ["Fireproof clothing", "Thermal protection with hard limits", "Waterproof workwear", "A substitute for SCBA"], 1,
    "It buys time in heat. It does not make anyone fireproof — behavior still has to respect the limits."),
  Q("Why do turnout pants ride on suspenders instead of a belt?",
    ["Tradition only", "So they stay at working height through crawls and climbs when wet and heavy", "To hold the radio", "Belts are prohibited by the standard"], 1,
    "Wet, heavy gear migrates. Suspenders carry the load on the shoulders and keep the pants placed."),
  Q("Ear covers and the hood both exist because:",
    ["Two layers are required everywhere", "The head's interfaces — ears and neck — burn early and sit between other pieces", "Helmets run small", "They hold the facepiece on"], 1,
    "Interfaces are the ensemble's weak map: ears and neck sit between helmet, hood, coat, and facepiece."),
 ]
}

# ---------------------------------------------------------------------
# LAB-K packs (Stage 3) — DIRECT pairings off the WA SFMO D/O practical
# packets (Wave 1B record): pump-panel (form 3000-420-113), aerial
# (3000-420-231, sheets 9-12), MWS labeling + sequencer (3000-420-227,
# sheets 7-11). PLUS tier, Driver/Operator pathway. A-12 DIRECT line:
# structured practice for the named packet — never an evaluation,
# sign-off, or readiness verdict.
# ---------------------------------------------------------------------
PANEL_ART = (
 '<rect x="8" y="8" width="384" height="284" rx="14" fill="#E8E2D4" stroke="#8C8574" stroke-width="2"/>'
 '<circle cx="70" cy="70" r="34" fill="#fff" stroke="#5A6570" stroke-width="3"/><circle cx="70" cy="70" r="4" fill="#B3271E"/>'
 '<path d="M70 70 L52 48" stroke="#22262A" stroke-width="3"/>'
 '<circle cx="330" cy="70" r="34" fill="#fff" stroke="#5A6570" stroke-width="3"/><circle cx="330" cy="70" r="4" fill="#B3271E"/>'
 '<path d="M330 70 L346 50" stroke="#22262A" stroke-width="3"/>'
 '<circle cx="200" cy="80" r="22" fill="#fff" stroke="#5A6570" stroke-width="3"/><circle cx="200" cy="80" r="3" fill="#22262A"/>'
 '<rect x="255" y="118" width="30" height="42" rx="4" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<rect x="262" y="124" width="16" height="8" fill="#4C9A4C"/><rect x="262" y="136" width="16" height="8" fill="#E39B2D"/><rect x="262" y="148" width="16" height="8" fill="#E8E2D4"/>'
 '<rect x="66" y="128" width="48" height="44" rx="6" fill="#fff" stroke="#5A6570" stroke-width="2"/><circle cx="90" cy="150" r="12" fill="none" stroke="#22262A" stroke-width="3"/>'
 '<rect x="168" y="122" width="64" height="36" rx="6" fill="#fff" stroke="#5A6570" stroke-width="2"/><circle cx="200" cy="140" r="10" fill="none" stroke="#22262A" stroke-width="3"/>'
 '<g stroke="#5A6570" stroke-width="5" stroke-linecap="round">'
 '<path d="M140 205 h24"/><path d="M236 205 h24"/><path d="M306 178 v24"/><path d="M330 178 v24"/></g>'
 '<g fill="#B3271E"><circle cx="150" cy="205" r="9"/><circle cx="250" cy="205" r="9"/><circle cx="318" cy="190" r="9"/><circle cx="342" cy="190" r="9"/></g>'
 '<circle cx="45" cy="120" r="16" fill="#fff" stroke="#5A6570" stroke-width="3"/>'
 '<rect x="44" y="238" width="32" height="20" rx="4" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<rect x="330" y="238" width="44" height="24" rx="4" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<rect x="104" y="240" width="52" height="28" rx="5" fill="#fff" stroke="#5A6570" stroke-width="2"/><circle cx="130" cy="254" r="8" fill="none" stroke="#22262A" stroke-width="2"/>'
)

PUMPPANEL = {
 "id": "pumppanel", "kind": "label", "pathway": "do", "tier": "plus",
 "title": "Label the Gear — Pump Panel",
 "pair": "DIRECT",
 "pairline": "Structured practice for the WA SFMO Pumper practical packet (form 3000-420-113) — the panel knowledge those sheets examine. Never an evaluation, sign-off, or readiness verdict.",
 "blurb": "Every gauge, valve, and control on the pump panel, learned cold — because at 2 AM with the first line charged is the wrong time to hunt for the tank fill.",
 "vb": "0 0 400 300", "art": PANEL_ART,
 "segments": [
   {"id": "gauges", "name": "Gauges segment", "box": "10 10 380 130"},
   {"id": "controls", "name": "Controls segment", "box": "10 110 380 170"},
   {"id": "water", "name": "Water segment", "box": "10 165 380 125"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Driver/Operator — Pumper",
 "parts": [
  P("intakegauge", "Master intake gauge", 70, 70, "gauges",
    "Reads the pressure arriving at the pump from the supply side — hydrant, tank, or another engine.",
    "Tells the operator what the supply is giving before the throttle ever moves; falling intake pressure is the first warning the supply is failing.",
    ["Your intake gauge is sagging toward 20 psi while the attack line flows. What is it telling you?",
     "The supply is running out from under you — residual pressure collapsing means throttle down and call for more water before the line does it for you."]),
  P("dischargegauge", "Master discharge gauge", 330, 70, "gauges",
    "Reads the pressure the pump is putting out to every discharge at once.",
    "The panel's headline number: pump discharge pressure is set here, then trimmed line by line at the gates.",
    ["Two lines are flowing and the discharge gauge jumps when a nozzle closes. Why does the operator care?",
     "Closing flow raises pressure on everything still open — the master gauge shows the change the surviving line feels."]),
  P("throttle", "Throttle", 200, 80, "controls",
    "Raises and lowers engine RPM — and with it, pump pressure.",
    "The operator's pressure control: more throttle, more pressure; the governor then holds what the throttle sets.",
    ["The officer calls for 50 more pounds on the line. Which control answers first?",
     "The throttle — RPM makes pressure. The governor's job is holding it there once set."]),
  P("governor", "Pressure governor", 200, 140, "controls",
    "Automatically holds the set discharge pressure as lines open and close.",
    "Watches pressure and trims RPM so a closing nozzle doesn't spike the lines still flowing — the panel's autopilot, supervised by the operator.",
    ["A second line opens and pressure dips, then recovers on its own. What did the work?",
     "The governor sensed the drop and fed RPM back in to hold the set pressure."]),
  P("primer", "Primer", 90, 150, "controls",
    "Evacuates air from the pump and hard suction so water can be drawn up from a static source.",
    "Makes drafting possible: no prime, no lift. It pulls the vacuum that lets atmospheric pressure push water up the sleeve.",
    ["At the draft site the pump churns but no water comes. What's the first suspect on the panel?",
     "The primer and the prime itself — air in the pump or a suction leak means the lift never happens."]),
  P("tanktopump", "Tank-to-pump valve", 150, 205, "water",
    "Opens the apparatus water tank to the pump.",
    "The first water at most fires: tank water feeds the initial line while supply is being established.",
    ["First line makes entry on tank water while the supply crew hooks the hydrant. Which valve made that possible?",
     "Tank-to-pump — it puts the onboard tank on the pump's intake side."]),
  P("tankfill", "Tank fill valve", 250, 205, "water",
    "Routes supply water back into the apparatus tank to refill it.",
    "Keeps the tank topped off once supply is established, so a supply failure still leaves water on board.",
    ["Supply is hooked up and flowing. Before you forget it in the noise, which valve refills your tank?",
     "Tank fill — refill while the hydrant does the work, not after the tank runs dry."]),
  P("pumpdrain", "Pump drain", 60, 250, "water",
    "Drains the pump casing and low points of water.",
    "Freeze protection and maintenance: a drained pump doesn't crack in January or sit full of stagnant water.",
    ["First freeze of the year is tonight and the engine goes back in quarters wet. What gets opened?",
     "The pump drain — water left in the casing freezes, expands, and breaks castings."]),
  P("dischargevalves", "Discharge valve controls", 330, 190, "water",
    "The handles or switches that open each discharge gate — one per line out.",
    "Each line gets its own gate so lines can be charged, shut, and pressured individually from the panel.",
    ["Two attack lines, one needs water now and one is still being stretched. What lets you charge only the ready one?",
     "Individual discharge valves — each line is gated on its own at the panel."]),
  P("intakegate", "Intake gate", 45, 120, "water",
    "The valved intake where supply hose connects — commonly the large-diameter steamer port.",
    "Gates the incoming supply so the connection can be made, bled, and controlled instead of taking the full hydrant the moment the cap comes off.",
    ["The supply line is connected but the hydrant isn't charged yet. Which panel-side control keeps that orderly?",
     "The intake gate — it stays shut until the supply is ready to be admitted."]),
  P("deckgun", "Deck gun control", 355, 250, "controls",
    "Aims and flows the apparatus-mounted master stream device.",
    "Puts big water on target from the rig — the control works the monitor's elevation, rotation, and flow.",
    ["The captain wants the deck gun on the exposure while crews stretch handlines. Where is it run from?",
     "Its control at the panel or the device — the operator flows the master stream while handlines stay independent."]),
  P("foam", "Foam proportioner control", 130, 255, "controls",
    "Sets the percentage at which foam concentrate is educted into the water stream.",
    "Mixes the batch: too lean and the blanket fails, too rich and the concentrate tank empties for nothing.",
    ["The fuel fire needs a 3% blanket. Which control decides whether the stream is 3% or just wet?",
     "The foam proportioner — it sets the concentrate percentage the eductor draws."]),
  P("tanklevel", "Tank level gauge", 270, 130, "gauges",
    "The light bar or gauge showing how much water remains in the apparatus tank.",
    "The operator's fuel gauge for water: it drives the call for supply before the tank — and the fire attack — runs dry.",
    ["Halfway through the first tank, the interior crew asks how much water they have left. What do you read?",
     "The tank level gauge — and the honest answer shapes whether they keep pushing or back out on a plan."]),
 ],
 "closer": [
  Q("Discharge pressure is set and holding. A nozzle closes on the other line and pressure spikes on yours. What absorbed the change before the operator touched anything?",
    ["The primer", "The pressure governor", "The tank fill valve", "The intake gate"], 1,
    "The governor trims RPM against the set point — that's its whole job.", True),
  Q("You are drafting from a pond and cannot get water to move. The panel control at the center of that problem is:",
    ["The deck gun control", "The foam proportioner", "The primer", "The tank level gauge"], 2,
    "No prime, no lift: drafting lives and dies on evacuating air from pump and sleeve.", True),
  Q("The master intake gauge tells the operator:",
    ["Discharge pressure to all lines", "Pressure arriving from the supply side", "Foam percentage", "Tank water temperature"], 1,
    "Intake = what's coming in; discharge = what's going out. The two master gauges bracket the pump.", True),
  Q("Tank water is flowing to the first line. Which valve made the onboard tank available to the pump?",
    ["Tank fill", "Pump drain", "Tank-to-pump", "Intake gate"], 2,
    "Tank fill puts water INTO the tank; tank-to-pump takes it out to the pump.", False),
  Q("Why does the operator watch the tank level gauge even with a hydrant supply hooked up?",
    ["It controls the governor", "Supply can fail — the tank is the reserve that buys the exit", "It sets foam percentage", "It reads hydrant pressure"], 1,
    "Supplies fail: hydrants break, hose bursts. The tank level is the countdown if they do.", True),
 ]
}

AERIAL_ART = (
 '<rect x="20" y="225" width="300" height="34" rx="8" fill="#E8E2D4" stroke="#8C8574" stroke-width="2"/>'
 '<circle cx="52" cy="262" r="14" fill="#fff" stroke="#5A6570" stroke-width="3"/><circle cx="270" cy="262" r="14" fill="#fff" stroke="#5A6570" stroke-width="3"/>'
 '<path d="M60 250 L60 272 M100 262 L100 282" stroke="#5A6570" stroke-width="5"/>'
 '<rect x="88" y="176" width="66" height="34" rx="6" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<circle cx="100" cy="200" r="15" fill="none" stroke="#B3271E" stroke-width="4"/>'
 '<path d="M128 178 L330 62" stroke="#5A6570" stroke-width="9" stroke-linecap="round"/>'
 '<path d="M140 168 L342 54" stroke="#E39B2D" stroke-width="4" stroke-linecap="round"/>'
 '<path d="M160 205 L185 168" stroke="#22262A" stroke-width="6"/>'
 '<path d="M150 128 L330 66" stroke="#2563EB" stroke-width="3"/>'
 '<circle cx="355" cy="75" r="11" fill="#fff" stroke="#5A6570" stroke-width="3"/>'
 '<rect x="150" y="112" width="34" height="26" rx="3" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<rect x="196" y="226" width="30" height="20" rx="4" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<rect x="30" y="178" width="24" height="18" rx="3" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
)

AERIAL = {
 "id": "aerial", "kind": "label", "pathway": "do", "tier": "plus",
 "title": "Label the Gear — Aerial Device",
 "pair": "DIRECT",
 "pairline": "Structured practice for the WA SFMO Aerial practical packet (form 3000-420-231), sheets 9–12 — Position & Stabilize, control-station operation, the emergency system, and the elevated master stream. Never an evaluation, sign-off, or readiness verdict.",
 "blurb": "Turntable to tip: the parts of the aerial device the practical sheets examine — stabilization, controls, the waterway, and the system that brings it home when hydraulics fail.",
 "vb": "0 0 400 300", "art": AERIAL_ART,
 "segments": [
   {"id": "base", "name": "Base & stabilization segment", "box": "0 95 235 205"},
   {"id": "device", "name": "Device segment", "box": "100 20 300 200"},
   {"id": "tip", "name": "Tip & waterway segment", "box": "225 0 175 155"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Driver/Operator — Aerial",
 "parts": [
  P("turntable", "Turntable", 100, 200, "base",
    "The rotating base the whole device stands on — rotation happens here.",
    "Carries the ladder's load into the chassis and turns it; everything above this ring moves, everything below it must not.",
    ["The device swings but the truck rocks. Which part's foundation are you questioning?",
     "The turntable sits on the chassis through the stabilization system — swing loads land there first."]),
  P("pedestal", "Pedestal control station", 120, 160, "base",
    "The operator's station at the turntable: levers for rotation, elevation, and extension.",
    "Where the aerial operator flies the device from the ground — one of the control stations the sheets examine by name.",
    ["The tip operator calls for a correction. Who makes it from the ground station?",
     "The pedestal operator — the turntable station duplicates the tip's controls for exactly this."]),
  P("stabilizers", "Stabilizers (outriggers)", 60, 250, "base",
    "The jacks that level and anchor the apparatus before the device leaves its rest.",
    "Spread the load, level the truck, and take the ladder's overturning forces into the ground instead of the suspension.",
    ["Sloped street, device needs to work uphill. What gets set before the ladder ever rises?",
     "The stabilizers — leveled and loaded, they decide whether the load chart means anything."]),
  P("pads", "Stabilizer pads", 100, 275, "base",
    "The cribbing or pads placed under the stabilizer feet to spread the point load.",
    "Keep a jack from punching through asphalt, gravel, or soft ground mid-operation — footprint is safety.",
    ["Fresh asphalt on a hot day, full extension planned. What goes under the jacks?",
     "The pads — a stabilizer foot on soft asphalt is a slow-motion tip-over."]),
  P("liftcyl", "Lift cylinders", 175, 185, "device",
    "The hydraulic rams that raise and lower the ladder's elevation.",
    "Convert hydraulic pressure into the lift that takes the device from travel angle to working angle — and hold it there.",
    ["Elevation stops halfway up and holds. What's doing the holding?",
     "The lift cylinders, locked by their holding valves — hydraulics carry the angle."]),
  P("sections", "Ladder sections", 260, 110, "device",
    "The nested beams — bed and fly sections — that telescope to working length.",
    "Extension turns a truck-length ladder into a five-story reach; the sections slide on wear pads inside each other.",
    ["Same truck, need twelve more feet. What changes?",
     "The sections extend — the fly sections telescope out of the bed section to the needed length."]),
  P("rotation", "Rotation drive", 150, 225, "base",
    "The swing motor and gearing that turn the turntable.",
    "Rotates the device through its working arc — and the interlocks and charts assume it turns around a stabilized base.",
    ["The device needs to swing 90 degrees to the fire building. Which system answers?",
     "The rotation drive at the turntable — swing is a base function, not a tip function."]),
  P("waterway", "Waterway", 285, 140, "tip",
    "The pipe running the length of the ladder that carries water to the tip.",
    "Turns the aerial into a standpipe in the sky: pump in at the base, master stream out at the tip.",
    ["Water is at the pump panel and needed at the tip nozzle. What carries it up the ladder?",
     "The waterway — the telescoping pipe pinned under the sections."]),
  P("nozzle", "Elevated master-stream nozzle", 355, 75, "tip",
    "The monitor at the ladder tip that delivers the elevated master stream.",
    "Big water from height: defensive fires, exposure protection, and reach no handline has.",
    ["Defensive operation, nobody's going in. Which device puts the stream on the seat of the fire?",
     "The elevated master stream at the tip — that's the aerial's firefighting end."]),
  P("loadchart", "Load chart", 165, 130, "base",
    "The placard stating the device's rated loads by angle, extension, and water weight.",
    "The device's law in print: it converts 'looks fine' into numbers the operator must stay inside.",
    ["Full extension, low angle, water in the way, two firefighters at the tip. What settles whether that's allowed?",
     "The load chart — angle, extension, water, and personnel all come off its numbers, not off confidence."]),
  P("emerg", "Emergency operating system", 210, 240, "base",
    "The auxiliary power system that moves the device when the main hydraulics fail.",
    "The way home: it stows the ladder at reduced speed so a hydraulic failure never strands firefighters at the tip.",
    ["Main hydraulics quit with two members at the tip. What brings them down?",
     "The emergency operating system — auxiliary power exists for exactly this ride."]),
  P("interlock", "Stabilizer interlock", 45, 190, "base",
    "The safety system that limits or blocks device operation until stabilization is set.",
    "Makes the sequence honest: no set stabilizers, no aerial — the truck refuses to skip its own foundation.",
    ["The ladder won't leave the rest and the stabilizers aren't down. Bug or feature?",
     "Feature — the interlock is doing its one job: the device stays parked until its base exists."]),
 ],
 "closer": [
  Q("The aerial will not rotate off its rest because the stabilizers are not set. That behavior comes from:",
    ["The load chart", "The stabilizer interlock", "The waterway", "The lift cylinders"], 1,
    "Interlocks enforce the sequence: foundation first, device second.", True),
  Q("Before raising the device on a sloped street, the operator's foundation work is:",
    ["Extending the sections", "Setting stabilizers and pads to level and anchor the truck", "Charging the waterway", "Reading the tank gauge"], 1,
    "Level and anchored first — every chart number downstream assumes it.", True),
  Q("Main hydraulic power fails with firefighters at the tip. They are recovered by:",
    ["The rotation drive alone", "Climbing the waterway", "The emergency operating system", "The pedestal station's battery"], 2,
    "Auxiliary power stows the device at reduced speed — the designed way home.", True),
  Q("Whether two firefighters, full extension, and flowing water can be combined is decided by:",
    ["The officer's judgment call", "The load chart's ratings for that angle and extension", "The nozzle size", "The stabilizer pads"], 1,
    "The chart's numbers govern combinations — confidence is not a rating.", True),
  Q("Water reaches the elevated master-stream nozzle through:",
    ["The hard suction sleeve", "The telescoping waterway under the sections", "The stabilizer lines", "A handline carried up"], 1,
    "The waterway is the pipe that climbs with the ladder.", False),
 ]
}

MWS_ART = (
 '<rect x="18" y="52" width="108" height="150" rx="10" fill="#E8E2D4" stroke="#8C8574" stroke-width="2"/>'
 '<rect x="30" y="66" width="84" height="52" rx="6" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<path d="M38 82 h68 M38 92 h68 M38 102 h68" stroke="#2563EB" stroke-width="3"/>'
 '<rect x="140" y="66" width="118" height="150" rx="8" fill="#DCE9F5" stroke="#2563EB" stroke-width="2"/>'
 '<path d="M148 84 h102 M148 196 h102" stroke="#2563EB" stroke-width="2" stroke-dasharray="5 4"/>'
 '<rect x="284" y="66" width="98" height="150" rx="10" fill="#E8E2D4" stroke="#8C8574" stroke-width="2"/>'
 '<circle cx="338" cy="118" r="17" fill="#fff" stroke="#5A6570" stroke-width="3"/>'
 '<path d="M258 168 L288 178" stroke="#22262A" stroke-width="7"/>'
 '<circle cx="252" cy="158" r="9" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<path d="M196 214 q6 12 14 12 q8 0 12 -12" fill="none" stroke="#2563EB" stroke-width="3"/>'
 '<rect x="296" y="222" width="74" height="16" rx="4" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<circle cx="112" cy="150" r="10" fill="#B3271E"/>'
 '<circle cx="108" cy="50" r="7" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
)

MWS = {
 "id": "mws", "kind": "label", "pathway": "do", "tier": "plus",
 "title": "Label the Gear — Mobile Water Supply",
 "pair": "DIRECT",
 "pairline": "Structured practice for the WA SFMO Mobile Water Supply practical packet (form 3000-420-227), sheets 7–11 — the apparatus and dump-site equipment those sheets examine. Never an evaluation, sign-off, or readiness verdict.",
 "blurb": "The tender, the tank, and the transfer gear: the apparatus of the water shuttle, labeled part by part — because rural water is a relay race and every part is a handoff.",
 "vb": "0 0 400 300", "art": MWS_ART,
 "segments": [
   {"id": "tender", "name": "Tender segment", "box": "0 30 140 240"},
   {"id": "tank", "name": "Dump-site tank segment", "box": "132 58 160 168"},
   {"id": "suction", "name": "Suction & transfer segment", "box": "178 108 214 148"},
   {"id": "pumper", "name": "Dump-site pumper segment", "box": "272 58 126 168"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Driver/Operator — Mobile Water Supply",
 "parts": [
  P("folddtank", "Portable folding tank", 205, 140, "tank",
    "The collapsible open tank set at the dump site — the shuttle's reservoir at the fire.",
    "Decouples the fire's demand from the tenders' arrivals: the pumper drafts from the tank while tenders come and go.",
    ["The attack pumper never loses water even while tenders swap. What makes that possible?",
     "The folding tank buffers the flow — drafting continues from the tank, not from whichever tender happens to be present."]),
  P("dumpvalve", "Dump valve", 115, 150, "tank",
    "The large rear or side outlet that empties a tender's tank by gravity in about a minute.",
    "Speed is the shuttle's math: a fast dump keeps the tender rolling instead of parked and pumping.",
    ["A tender that takes ten minutes to unload breaks the shuttle. Which part exists to prevent that?",
     "The dump valve — gravity empties the tank in roughly a minute, no pump-off required."]),
  P("hardsleeve", "Hard suction sleeve", 300, 178, "suction",
    "The rigid hose that connects the drafting pumper to the folding tank or static source.",
    "Holds its shape against vacuum so the pump can lift water — soft hose would collapse flat under suction.",
    ["Why can't the dump-site pumper draft through regular supply hose?",
     "It would collapse under vacuum. The hard sleeve's rigid wall is what makes the lift possible."]),
  P("strainer", "Low-level strainer", 252, 158, "tank",
    "The flat strainer that sits on the tank bottom and draws water nearly to the last inches.",
    "Lets the pumper use almost the whole tank instead of sucking air off the surface — and keeps debris out of the pump.",
    ["The tank is nearly empty but the pumper is still flowing. Which part is buying those last inches?",
     "The low-level strainer — it drafts from the bottom film of water a floating strainer would waste."]),
  P("jetsiphon", "Jet siphon", 205, 225, "suction",
    "A venturi device that transfers water between folding tanks using a small pumped stream.",
    "Merges two tanks into one reservoir: water siphons from the far tank to the drafting tank without a second pump.",
    ["A second tank is set beside the first. What makes them one water supply?",
     "The jet siphon — it moves water between tanks using pump pressure as the engine."]),
  P("fillconn", "Fill connection", 55, 240, "tender",
    "Where the tender takes on water at the fill site — sized for a fast, full refill.",
    "The shuttle's other clock: fill time plus travel time plus dump time decides how many tenders the fire needs.",
    ["At the hydrant, the tender officer wants a two-minute fill. Which connection choice decides that?",
     "The fill connection — big, direct inlets fill fast; small adapters quietly tax every loop."]),
  P("watertank", "Onboard water tank", 65, 80, "tender",
    "The tender's own tank — its whole payload, typically thousands of gallons.",
    "The unit the shuttle moves: every handoff in the operation exists to keep this volume cycling.",
    ["Dispatch asks the tender's capacity. What single number answers it?",
     "The onboard tank's volume — capacity is the tender's reason to exist."]),
  P("baffles", "Tank baffles", 38, 118, "tender",
    "The internal walls, with flow-through openings, that break the tank into communicating compartments.",
    "Tame the surge: thousands of pounds of moving water would shove the truck at every stop and turn without them.",
    ["A half-full tender brakes hard and the truck lunges forward. What inside the tank is fighting that surge?",
     "The baffles — they slow the water's movement so the load shifts in portions, not as one wall."]),
  P("vent", "Tank vent", 110, 50, "tender",
    "The opening that lets air in and out of the tank as water dumps and fills.",
    "No vent, no flow: a sealed tank vacuum-locks on dump and pressure-locks on fill. Air must move so water can.",
    ["The dump slows to a trickle though the valve is wide open. What's the quiet suspect on top of the tank?",
     "The vent — if air can't get in, water can't get out. Physics collects its toll every time."]),
  P("intake", "Dump-site pumper intake", 340, 120, "pumper",
    "Where the hard sleeve lands on the pumper positioned at the dump site.",
    "The drafting connection: from this intake, tank water becomes attack water for the whole incident.",
    ["The pumper spots beside the folding tank. Which connection makes it the dump-site engine?",
     "Its intake, married to the hard sleeve — position is chosen around that connection."]),
  P("hosebed", "Supply hose bed", 345, 235, "pumper",
    "The pumper's carried supply hose — the shuttle's backup and the fill site's reach.",
    "Covers the gaps the shuttle can't: a lay to a hydrant, a fill-site connection, a burst length replaced.",
    ["The fill site needs a line from hydrant to tender that nobody planned. Where does it come from?",
     "The hose bed — carried supply hose is the operation's spare plan, already on wheels."]),
 ],
 "closer": [
  Q("A tender dumps in about a minute without its pump. That speed comes from:",
    ["The jet siphon", "The dump valve's gravity flow", "The baffles", "The fill connection"], 1,
    "Gravity through a large dump valve — the shuttle's math starts with a fast dump.", True),
  Q("The pumper at the dump site drafts from the folding tank through:",
    ["Soft supply hose", "The hard suction sleeve and low-level strainer", "The waterway", "The dump valve"], 1,
    "Rigid sleeve for the vacuum, low-level strainer to use the whole tank.", True),
  Q("Two folding tanks are set side by side. They act as one reservoir because of:",
    ["The baffles", "The tank vents", "The jet siphon transferring water between them", "The fill connection"], 2,
    "The jet siphon moves water tank-to-tank on a small pumped stream.", True),
  Q("Why do tenders carry baffles if baffles add no capacity?",
    ["They filter debris", "They control the surge of thousands of pounds of moving water", "They speed the dump", "They are required decoration"], 1,
    "Liquid surge is a handling force — baffles break it into compartments.", True),
  Q("The dump slows mid-flow with the valve wide open. Check first:",
    ["The strainer depth", "The tank vent — air must enter for water to leave", "The hose bed", "The load chart"], 1,
    "A sealed tank vacuum-locks. Air in, water out.", False),
 ]
}

SEQ_ART = (
 '<rect x="14" y="34" width="104" height="52" rx="8" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<rect x="148" y="34" width="104" height="52" rx="8" fill="#DCE9F5" stroke="#2563EB" stroke-width="2"/>'
 '<rect x="282" y="34" width="104" height="52" rx="8" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<path d="M120 60 h24 M254 60 h24" stroke="#B3271E" stroke-width="3"/>'
 '<path d="M386 92 q-186 26 -372 0" fill="none" stroke="#5A6570" stroke-width="2" stroke-dasharray="5 4"/>'
)

MWSSEQ = {
 "id": "mwsseq", "kind": "order", "pathway": "do", "tier": "plus",
 "title": "Sequence It — Establish the Water Shuttle",
 "pair": "DIRECT",
 "pairline": "Structured practice for the WA SFMO Mobile Water Supply packet (form 3000-420-227), sheets 9–11 — Maneuver & Position at the fill and dump sites (10.2.1, 10.2.2) and establishing the dump site (10.2.3). Never an evaluation, sign-off, or readiness verdict.",
 "blurb": "Eight moves turn a pond and a fleet of tenders into a continuous water supply. Produce them in order — the sequence is the skill.",
 "vb": "0 0 400 120", "art": SEQ_ART,
 "segments": [], "modes": ["learn", "drill", "timed"],
 "domain": "Driver/Operator — Mobile Water Supply",
 "steps": [
  {"id": "spot", "name": "Spot the dump site",
   "why": "Position the first-arriving apparatus and pick the tank location: level ground beside the fire, room for the pumper at the tank and tenders to pull through. Every later move inherits this geometry."},
  {"id": "settank", "name": "Set the portable folding tank",
   "why": "The tank goes down where the pumper can draft from it and tenders can dump into it without backing marathons — placed once, correctly, because moving it full is not an option."},
  {"id": "connect", "name": "Connect the hard sleeve & strainer",
   "why": "Marry the pumper's intake to the tank with the hard suction sleeve and the low-level strainer seated on the tank floor — the drafting path must exist before any water arrives."},
  {"id": "firstdump", "name": "First tender dumps its load",
   "why": "The first tender empties through its dump valve into the tank. Only now does the dump-site pumper have a reservoir to draft from."},
  {"id": "draft", "name": "Pumper drafts & attack flows",
   "why": "The dump-site pumper primes, drafts from the tank, and supplies the attack — the fire starts receiving shuttle water, and the tank level becomes the incident's clock."},
  {"id": "fillsite", "name": "Establish the fill site",
   "why": "At the hydrant or static source, the fill pumper (or hydrant crew) sets up fast-fill connections so tenders refill in minutes, not tens of minutes."},
  {"id": "cycle", "name": "Tenders cycle in turn",
   "why": "Empty tenders leave for the fill site as full ones arrive to dump — the rotation is choreographed so the tank never empties and never overflows idle tenders into a traffic jam."},
  {"id": "sustain", "name": "Sustain the loop & communicate",
   "why": "Tank level, tender ETAs, and fill-site status flow on the radio; the shuttle officer adjusts the tender count to the fire's demand. The loop runs until the fire — not the water — says stop."},
 ],
 "closer": [
  Q("Why is the folding tank placed before the first tender dumps?",
    ["So the tender has a target to aim at", "A full tank cannot be moved — and the dump has nowhere to go without it", "To mark the fill site", "Regulations require the order"], 1,
    "Sequence is physics: the reservoir must exist before the water arrives.", True),
  Q("The drafting connection between pumper and tank must be made with a hard sleeve because:",
    ["It is longer", "Soft hose collapses under the vacuum of drafting", "It is traditional", "It filters debris"], 1,
    "Vacuum is the whole game in drafting — rigid walls or no lift.", True),
  Q("The dump-site pumper can begin drafting only after:",
    ["All tenders have arrived", "The fill site is established", "The first tender has dumped into the tank", "The shuttle officer arrives"], 2,
    "No water in the tank, nothing to draft — the first dump starts the clock.", True),
  Q("What decides how many tenders a shuttle needs?",
    ["The number available", "Dump + travel + fill time versus the fire's flow demand", "The size of the folding tank alone", "The hydrant's pressure"], 1,
    "Loop time against demand: that ratio is the shuttle's staffing math.", True),
  Q("During the sustained loop, the tank level drops steadily despite tenders cycling. The correct response is:",
    ["Slow the attack without telling command", "Call for more tenders / a second fill site and tell command the water picture", "Draft harder", "Close the dump valve"], 1,
    "Water is logistics: raise capacity and report the picture — command plans around honest numbers.", True),
 ]
}

# ---------------------------------------------------------------------
# LAB-C Anatomy Lab (Stage 5) — skeleton (member) + airway (PLUS) on
# the labeling engine, EMT pathway. The Working Heart is NOT authored
# here: its content is gated on Eric's standalone heart-content pass
# (reserved gate). Only the dormant card ships, printing HEART_GATE.
# ---------------------------------------------------------------------
SKEL_ART = (
 '<circle cx="150" cy="34" r="24" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<path d="M138 56 h24 v10 h-24 z" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<path d="M150 84 v150" stroke="#5A6570" stroke-width="5"/>'
 '<path d="M104 96 q46 -12 92 0" fill="none" stroke="#5A6570" stroke-width="3"/>'
 '<path d="M150 100 v44" stroke="#B3271E" stroke-width="4"/>'
 '<g fill="none" stroke="#5A6570" stroke-width="3">'
 '<path d="M112 128 q38 -10 76 0"/><path d="M110 146 q40 -10 80 0"/><path d="M112 164 q38 -9 76 0"/></g>'
 '<path d="M196 100 q30 6 26 34" fill="none" stroke="#5A6570" stroke-width="3"/>'
 '<path d="M96 108 L84 190 M84 190 L58 240 M84 190 L96 244" stroke="#5A6570" stroke-width="4"/>'
 '<path d="M122 238 q28 -10 56 0 l4 14 q-32 10 -64 0 z" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
 '<path d="M132 254 L124 322 M124 322 L110 396 M168 254 L174 322 M174 322 L188 396" stroke="#5A6570" stroke-width="4"/>'
 '<circle cx="116" cy="332" r="7" fill="#fff" stroke="#5A6570" stroke-width="2"/>'
)

SKELETON = {
 "id": "skeleton", "kind": "label", "pathway": "emt", "tier": "member",
 "title": "Anatomy Lab — The Skeleton",
 "pair": "SUBSTRATE",
 "pairline": "Builds the anatomical knowledge the EMT trauma and splinting stations test hands-on — names and landmarks here; the splints themselves are proven on a partner and a manikin.",
 "blurb": "The bones an EMT actually works around: the skull that protects, the ribs that guard, the long bones that break and get splinted. EMT scope — the landmarks, not the whole 206.",
 "vb": "0 0 300 430", "art": SKEL_ART,
 "segments": [
   {"id": "skull", "name": "Skull segment", "box": "85 0 130 95"},
   {"id": "trunk", "name": "Trunk segment", "box": "55 70 205 205"},
   {"id": "limbs", "name": "Limbs segment", "box": "0 115 300 315"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Anatomy — Musculoskeletal",
 "parts": [
  P("cranium", "Cranium", 150, 32, "skull",
    "The fused bones of the skull that house the brain.",
    "A rigid vault: it protects the brain from most blows — and gives swelling nowhere to go when the brain is injured.",
    ["A patient took a bat to the head and now has a worsening headache. Which structure's rigidity is part of the danger?",
     "The cranium — a closed box. Bleeding or swelling inside it raises pressure with no room to expand."]),
  P("mandible", "Mandible", 150, 60, "skull",
    "The lower jaw — the only movable bone of the skull.",
    "It carries the lower teeth and shapes the front of the airway; a broken jaw threatens the airway it frames.",
    ["A jaw fracture patient is drooling and can't swallow well. Which bone's injury is putting the airway at risk?",
     "The mandible — jaw injuries bleed and swell into the floor of the mouth, right at the airway's front door."]),
  P("clavicle", "Clavicle", 105, 92, "trunk",
    "The collarbone — the strut between sternum and shoulder.",
    "The most commonly fractured bone in the body; it braces the shoulder away from the chest so the arm can move.",
    ["A fall onto an outstretched shoulder, pain over the collarbone, arm held tight to the body. Name the likely fracture.",
     "The clavicle — the shoulder's strut fails first, by design of the forces involved."]),
  P("sternum", "Sternum", 150, 118, "trunk",
    "The breastbone — the flat bone at the front center of the chest.",
    "The ribs' front anchor and the landmark under your hands in CPR: compressions land on its lower half.",
    ["Your hands go to the center of the chest for compressions. Which bone are you pressing on?",
     "The sternum — center of the chest, lower half, heel of the hand."]),
  P("ribs", "Ribs", 185, 150, "trunk",
    "The curved bones forming the chest cage around heart and lungs.",
    "They guard the organs and bellows the breathing — a flail segment of broken ribs moves the wrong way and steals ventilation.",
    ["Two ribs broken in two places each, and that section sucks in when the patient breathes in. Which structures form the flail?",
     "The ribs — a flail segment moves paradoxically and the lung underneath suffers for it."]),
  P("scapula", "Scapula", 222, 108, "trunk",
    "The shoulder blade — the flat triangular bone on the back of the ribs.",
    "The shoulder's rear foundation; breaking it takes real force, so its fracture is a marker for serious energy and hidden injury.",
    ["A scapula fracture on exam after a high-speed crash. Why does the crew slow down and look harder?",
     "The scapula is well protected — fracturing it signals major force, and associated chest injuries are common."]),
  P("column", "Vertebral column", 168, 198, "trunk",
    "The stacked vertebrae — 7 cervical, 12 thoracic, 5 lumbar — forming the spine.",
    "It carries the body's weight and armors the spinal cord; the cervical section's mobility is its vulnerability.",
    ["A neck injury after a shallow-water dive. Which section of the column is the concern?",
     "The cervical vertebrae — seven small bones whose cord injury changes everything below them."]),
  P("pelvis", "Pelvis", 150, 242, "trunk",
    "The ring of bone joining spine to legs and cradling the lower organs.",
    "A ring that bleeds: pelvic fractures can lose liters of blood into the pelvis itself, quietly.",
    ["A crushed pelvis, falling blood pressure, no external bleeding found. Where is the blood going?",
     "Into the pelvis itself — the ring's vessels can bleed massively into its own space."]),
  P("humerus", "Humerus", 82, 148, "limbs",
    "The long bone of the upper arm, shoulder to elbow.",
    "The arm's lever; its mid-shaft fractures threaten the radial nerve that runs with it.",
    ["A mid-arm fracture and the patient can't extend the wrist. Which bone — and which neighbor nerve?",
     "The humerus and the radial nerve — they travel together, so they get injured together."]),
  P("radius", "Radius", 56, 196, "limbs",
    "The lateral forearm bone — thumb side — that rotates around its partner.",
    "With the ulna it makes the forearm's rotating frame; its far end is the classic fall-on-outstretched-hand fracture.",
    ["Fell on an outstretched hand; the wrist looks like a dinner fork. Which bone's far end broke?",
     "The radius — the classic Colles pattern, thumb-side bone, wrist end."]),
  P("ulna", "Ulna", 94, 208, "limbs",
    "The medial forearm bone — pinky side — forming the elbow's hinge with the humerus.",
    "The forearm's stable post around which the radius rotates; its elbow end is the point of the elbow.",
    ["The bony point of the elbow you lean on. Which bone does it belong to?",
     "The ulna — its olecranon is the elbow's point."]),
  P("carpals", "Carpals", 60, 244, "limbs",
    "The eight small bones of the wrist, in two rows.",
    "They make the wrist a flexible joint instead of a hinge of two bones — small bones, intricate injuries.",
    ["Wrist pain in the anatomical snuffbox after a fall. Which bone group is under your thumb?",
     "The carpals — the scaphoid among them is famous for hiding fractures."]),
  P("phalanges", "Phalanges (hand)", 34, 282, "limbs",
    "The finger bones — three per finger, two in the thumb.",
    "They make grip and fine work possible; crushed fingers bleed impressively and splint simply.",
    ["A slammed door, a fingertip injury, brisk bleeding. Which bones are you splinting around?",
     "The phalanges — buddy-splint and direct pressure handle most of their injuries."]),
  P("femur", "Femur", 126, 292, "limbs",
    "The thigh bone — the longest and strongest bone in the body.",
    "Built for load, so breaking it takes force — and the thigh around it can hide a liter or more of blood.",
    ["A mid-thigh deformity after a crash and early signs of shock. Which fracture explains both?",
     "The femur — the thigh's compartment can bleed a liter-plus around the break."]),
  P("patella", "Patella", 110, 332, "limbs",
    "The kneecap — a sesamoid bone riding in the quadriceps tendon.",
    "It shields the knee joint and gives the quadriceps leverage; direct blows crack it like a dropped plate.",
    ["Knee struck the dashboard, kneecap in two pieces on the X-ray. Name the bone and its type.",
     "The patella — a sesamoid bone, grown inside a tendon, doing a shield's job."]),
  P("tibiafib", "Tibia & fibula", 108, 366, "limbs",
    "The lower leg's pair: the tibia bears the weight, the fibula braces the side.",
    "The tibia is the shin — subcutaneous and unforgiving; together they're the splinting unit of the lower leg.",
    ["A twisted ankle-to-knee injury with deformity mid-shin. Which pair of bones is the splint built for?",
     "Tibia and fibula — splint them as one unit, joints above and below included."]),
  P("tarsals", "Tarsals & foot", 124, 404, "limbs",
    "The ankle and foot bones — the tarsals behind, metatarsals and toes ahead.",
    "The body's foundation: seven tarsals make the ankle's complex joint that every step negotiates.",
    ["A fall from height, both heels shattered on landing. Which bone group took the landing?",
     "The tarsals — calcaneus first; check the spine too, the force went somewhere."]),
 ],
 "closer": [
  Q("A section of chest wall moves inward when the patient breathes in. The injury is in the:",
    ["Clavicles", "Ribs — a flail segment", "Carpals", "Vertebral column"], 1,
    "Multiple ribs broken in multiple places free a segment to move paradoxically.", True),
  Q("Which fracture is most associated with major hidden blood loss into its own body space?",
    ["Radius", "Mandible", "Pelvis", "Patella"], 2,
    "The pelvic ring can bleed liters internally — hypotension with no external source.", True),
  Q("Where do your hands land for adult CPR compressions?",
    ["On the clavicle", "On the lower half of the sternum", "On the ribs, left side", "On the xiphoid tip"], 1,
    "For adult CPR, place the heel of one hand in the center of the chest on the lower half of the breastbone (sternum), right between the nipples.", False),
  Q("The vertebral column's sections, neck to lower back, number:",
    ["5 cervical, 12 thoracic, 7 lumbar", "7 cervical, 12 thoracic, 5 lumbar", "7 cervical, 5 thoracic, 12 lumbar", "12 cervical, 7 thoracic, 5 lumbar"], 1,
    "7-12-5: breakfast at 7, lunch at 12, dinner at 5 — the old mnemonic holds.", True),
  Q("A patient fell on an outstretched hand and the wrist is deformed like a fork. The fractured bone is most likely the:",
    ["Ulna at the elbow", "Humerus mid-shaft", "Radius at the wrist", "Scapula"], 2,
    "The distal radius — the Colles fracture — is the classic FOOSH injury.", True),
 ]
}

AIRWAY_ART = (
 '<path d="M96 30 q60 -22 96 8 q10 8 2 20 l-16 10 q6 26 -2 52 l6 8 q-4 40 2 74" fill="none" stroke="#5A6570" stroke-width="3"/>'
 '<ellipse cx="118" cy="56" rx="16" ry="10" fill="#DCE9F5" stroke="#2563EB" stroke-width="2"/>'
 '<ellipse cx="138" cy="90" rx="20" ry="12" fill="#DCE9F5" stroke="#2563EB" stroke-width="2"/>'
 '<path d="M146 96 q26 -6 34 8 q-16 10 -34 2 z" fill="#E8A0A0" stroke="#B3271E" stroke-width="2"/>'
 '<path d="M188 108 q10 8 4 18" fill="none" stroke="#B3271E" stroke-width="4"/>'
 '<path d="M200 138 v96" stroke="#5A6570" stroke-width="7"/>'
 '<path d="M228 150 v66" stroke="#E39B2D" stroke-width="5"/>'
 '<path d="M200 234 l-34 30 M200 234 l38 26" stroke="#5A6570" stroke-width="6"/>'
 '<path d="M238 196 q56 -6 62 30 q2 26 -30 34 q-34 -2 -40 -28 z M162 200 q-40 0 -44 26 q-2 24 26 30 q30 0 34 -24 z" fill="#DCE9F5" stroke="#2563EB" stroke-width="2"/>'
 '<path d="M120 282 q90 16 190 0" fill="none" stroke="#4C7A34" stroke-width="5"/>'
)

AIRWAY = {
 "id": "airway", "kind": "label", "pathway": "emt", "tier": "plus",
 "title": "Anatomy Lab — The Airway",
 "pair": "SUBSTRATE",
 "pairline": "Builds the airway anatomy the EMT airway-management and ventilation stations test hands-on — structure here; suctioning, adjuncts, and the BVM are proven on the manikin.",
 "blurb": "Eleven structures between the nose and the alveoli — the anatomy behind every snore, gurgle, and stridor you'll ever hear, and behind where the OPA lands and the tube must not go.",
 "vb": "0 0 400 300", "art": AIRWAY_ART,
 "segments": [
   {"id": "upper", "name": "Upper airway segment", "box": "70 20 180 150"},
   {"id": "tube", "name": "Trachea & bronchi segment", "box": "145 125 135 165"},
   {"id": "chest", "name": "Chest segment", "box": "105 180 215 115"}],
 "modes": ["learn", "drill", "recall", "apply", "timed"],
 "domain": "Anatomy — Airway",
 "parts": [
  P("nasopharynx", "Nasopharynx", 112, 52, "upper",
    "The airway behind the nose, above the soft palate.",
    "The NPA's road: a nasopharyngeal airway travels this passage to sit behind the tongue — measured nose to earlobe.",
    ["You're sizing an NPA. Which passage does it follow, and what does it bypass?",
     "The nasopharynx, down behind the tongue — it holds the airway open without crossing the gag the same way an OPA does."]),
  P("oropharynx", "Oropharynx", 130, 88, "upper",
    "The airway behind the mouth — the space the tongue falls back into.",
    "Where the OPA lives and where suction works: most upper-airway obstruction in the unconscious patient happens here, by the tongue.",
    ["An unconscious patient's airway obstructs the moment you let go of the jaw thrust. Which space is the tongue blocking?",
     "The oropharynx — the tongue falls back into it; that's what airway positioning and adjuncts correct."]),
  P("tongue", "Tongue", 168, 94, "upper",
    "The muscle filling the floor of the mouth — the most common airway obstruction in the unconscious patient.",
    "Attached to the jaw, which is why jaw thrust works: move the jaw, move the tongue, open the airway.",
    ["The snoring sound in an unconscious patient is usually which structure vibrating against the airway?",
     "The tongue, fallen back — snoring is the sound of a partially blocked oropharynx."]),
  P("epiglottis", "Epiglottis", 196, 116, "upper",
    "The leaf-shaped flap guarding the larynx's opening.",
    "It folds over the airway when you swallow, steering food to the esophagus — the gatekeeper between the two tubes.",
    ["A swallowed bite goes down the esophagus instead of the trachea because which structure covers the airway?",
     "The epiglottis — the flap that closes the larynx's door during a swallow."]),
  P("larynx", "Larynx", 206, 146, "upper",
    "The voice box — cartilage housing the vocal cords, at the airway's narrow gate.",
    "The cords are the landmark and the checkpoint: anything passing to the lungs passes here, and swelling here is an emergency at any age.",
    ["Stridor — that harsh, high sound — localizes obstruction to which structure?",
     "The larynx and upper trachea: stridor is an upper-airway sound, and it is never ignored."]),
  P("trachea", "Trachea", 204, 190, "tube",
    "The windpipe — a single tube held open by C-shaped cartilage rings, open side back.",
    "It conducts air from larynx to carina; its rings keep it patent, and its open back lets the esophagus expand on a swallow.",
    ["Why don't the trachea's cartilage rings close into full circles?",
     "The open back lets the esophagus — directly behind — bulge forward when a food bolus passes."]),
  P("esophagus", "Esophagus", 232, 196, "tube",
    "The food tube, running directly behind the trachea to the stomach.",
    "The trachea's dangerous neighbor: tubes, air, and vomit that end up here instead of the airway define classic emergencies.",
    ["A BVM ventilation inflates the stomach instead of the chest. Which tube is the air traveling?",
     "The esophagus — mask seal and head position decide which of the two tubes the air chooses."]),
  P("carina", "Carina", 204, 244, "tube",
    "The ridge where the trachea forks into the two mainstem bronchi.",
    "The fork in the road — and a sensitive one: touching it with a tube or suction catheter provokes coughing and bronchospasm.",
    ["An advanced airway is advanced until resistance and the patient coughs hard. Which landmark is it touching?",
     "The carina — tubes stop short of it; it's among the most sensitive spots in the airway."]),
  P("bronchi", "Mainstem bronchi", 160, 268, "tube",
    "The left and right primary bronchi — the trachea's two branches to the lungs.",
    "The right runs wider, shorter, and straighter — which is why aspirated objects and deep tubes favor the right side.",
    ["A toddler aspirates a peanut. Which bronchus does the bronchoscopist check first, and why?",
     "The right mainstem — wider and straighter, it's the path of least resistance for anything falling past the carina."]),
  P("lungs", "Lungs", 288, 214, "chest",
    "The paired organs of gas exchange — three lobes right, two left, wrapped in pleura.",
    "Where ventilation becomes respiration; their compliance and their pleural seal decide whether air moves at all.",
    ["A penetrating chest wound hisses with each breath. Which organs' sealed space has been opened?",
     "The lungs' pleural space — an open pneumothorax; seal the hole and watch for tension."]),
  P("diaphragm", "Diaphragm", 288, 270, "chest",
    "The dome of muscle under the lungs — the primary muscle of breathing.",
    "It contracts down to draw air in and relaxes up to let it out; infants depend on it almost entirely.",
    ["A spinal injury high in the neck threatens breathing because which muscle loses its nerve supply?",
     "The diaphragm — driven from C3-C5; 'C3, 4, 5 keep the diaphragm alive' is anatomy, not trivia."]),
 ],
 "closer": [
  Q("The sound of snoring in an unconscious patient most often means:",
    ["The epiglottis is swollen", "The tongue has fallen back into the oropharynx", "Fluid is in the lower airway", "The carina is irritated"], 1,
    "Snoring = tongue against the oropharynx. Position the airway first.", True),
  Q("An aspirated foreign body most often lands in the right mainstem bronchus because it is:",
    ["Longer and narrower", "Wider, shorter, and straighter than the left", "Closer to the esophagus", "Lined with cartilage rings"], 1,
    "Right is the straighter road past the carina — objects and deep tubes both favor it.", True),
  Q("Which structure folds to protect the airway during swallowing?",
    ["Carina", "Diaphragm", "Epiglottis", "Nasopharynx"], 2,
    "The epiglottis covers the laryngeal opening as the bolus passes.", True),
  Q("The trachea's C-shaped rings open toward the back to allow:",
    ["The diaphragm to contract", "The esophagus to expand during swallowing", "The bronchi to branch", "Air to enter the pleura"], 1,
    "The esophagus sits directly behind; the open rings let it bulge on a swallow.", False),
  Q("The primary muscle of ventilation — the one infants depend on almost entirely — is the:",
    ["Intercostals", "Diaphragm", "Trapezius", "Abdominals"], 1,
    "The diaphragm does the work; that's why belly breathing in infants is normal — and why diaphragmatic fatigue is ominous.", True),
 ]
}

PACKS = [LADDER, SCBA, HOSE, PPE, PUMPPANEL, AERIAL, MWS, MWSSEQ, SKELETON, AIRWAY]

# ---------------------------------------------------------------------
# Gate Circuit 1 — the Oxygen Path (GEN2-1, EMT pathway, member tier:
# the first complete run of every circuit is free to members, A-2h).
# Equipment gates first, then the body's own airway gates — the path
# oxygen actually travels. The closer is drawn VERBATIM from the live
# EMT bank by ID (resolved in main()); never retyped here.
# ---------------------------------------------------------------------
def G(gid, name, fn, x, y, x2, y2):
    return {"id": gid, "name": name, "fn": fn, "x": x, "y": y, "x2": x2, "y2": y2}

OXYGEN = {
 "id": "oxygen", "pathway": "emt", "tier": "member",
 "title": "Gate Circuit — The Oxygen Path",
 "pair": "SUBSTRATE",
 "pairline": "Builds the knowledge the EMT BVM Ventilation and Oxygen Administration stations test hands-on — the path here; the skills themselves are proven on a manikin, with an evaluator.",
 "blurb": "Oxygen starts in a steel cylinder and ends in the blood. Walk the whole path, gate by gate: name each part to open its gate, and learn the job it does when you're right.",
 "domain": "Primary Assessment",
 "gates": [
  G("cylinder", "Oxygen cylinder",
    "Stores the oxygen under high pressure — the supply everything downstream meters. Size and pressure decide how long the path stays open.",
    50, 200, 350, 55),
  G("cvalve", "Cylinder valve",
    "The tank's on/off gate. Crack it briefly before the regulator goes on to clear the port, then open it fully in use.",
    50, 138, 350, 118),
  G("regulator", "Pressure regulator",
    "Steps full tank pressure down to a working pressure the flowmeter can meter — the cylinder gauge on it reads what's left.",
    98, 102, 298, 152),
  G("flowmeter", "Flowmeter",
    "Sets the dose in liters per minute. Read it at the center of the ball or the line of the float — the number is the prescription.",
    152, 102, 238, 148),
  G("tubing", "Oxygen tubing",
    "Carries the metered oxygen to the delivery device. A kink or a loose connection silently empties the path.",
    205, 128, 188, 118),
  G("device", "Delivery device",
    "Mask or cannula — puts the oxygen at the patient's airway. The device is chosen for the concentration the patient needs.",
    262, 108, 138, 138),
  G("airway", "Patient's airway",
    "Nose and mouth: where the path enters the body. An obstructed airway stops every gate downstream of it.",
    318, 88, 90, 108),
  G("trachea", "Trachea",
    "The single windpipe to the chest, held open by C-shaped cartilage rings — the rings open at the back, toward the esophagus.",
    330, 148, 86, 172),
  G("bronchi", "Bronchi",
    "The fork at the carina: left and right main bronchi. The right runs wider and straighter — tubes and aspirated objects favor it.",
    308, 198, 116, 222),
  G("alveoli", "Alveoli",
    "The air sacs where oxygen crosses into the blood and carbon dioxide crosses out. The entire path exists for this exchange.",
    252, 214, 182, 222),
 ],
 "closer_ids": ["emt-002", "emt-003", "emt-005", "emt-008", "emt-009"],
}

CIRCUITS = [OXYGEN]

# ---------------------------------------------------------------------
# LAB-E Radio Reports (Stage 4) — scenario card -> structured composer
# -> self-critique -> deterministic coverage readout -> model reveal.
# Scenario 1 is free to members WITH the full readout and full model
# (A-6); 2-3 ride PLUS + FF packet scope. Feedback splits missed vs
# reported-but-read-wrong (A-5d); a concision signal rides along.
# ---------------------------------------------------------------------
def F(fid, element, label, options, truth, multi=False):
    d = {"id": fid, "element": element, "label": label, "options": options, "truth": truth}
    if multi:
        d["multi"] = True
    return d

RADIO1 = {
 "id": "radio1", "pathway": "ff1", "tier": "member",
 "title": "Radio Reports — The Ranch House",
 "pair": "SUBSTRATE",
 "pairline": "Builds the size-up and reporting knowledge the Firefighter pathway's scene work tests in person — radio discipline itself is proven on the air and at the station, not on a screen.",
 "brief": "First-due engine on a reported house fire: single-story ranch, smoke pushing from the eaves, a kitchen fire reported by the caller, and the occupants reported out on the lawn.",
 "scene": "You arrive first. Smoke is pushing from the eaves of a one-story ranch; a neighbor on the lawn says everyone is out and the fire is in the kitchen. Your crew is ready to stretch. Dispatch — and every company still rolling — is waiting on your voice.",
 "fields": [
  F("building", "Building described", "The building",
    ["One-story single-family residence", "Two-story single-family residence", "Strip-mall commercial occupancy", "Garden-style apartment building"], 0),
  F("conditions", "Conditions reported", "What you see",
    ["Smoke showing from the eaves", "Flames through the roof", "Light haze only, nothing showing", "Smoke from a single rear window"], 0),
  F("occupants", "Occupants addressed", "Occupants",
    ["Occupants reported out of the house", "Occupants unaccounted for", "Occupants confirmed trapped inside", "No information about occupants"], 0),
  F("actions", "Actions stated", "What you are doing (all that apply)",
    ["Stretching a handline to the front door", "Laying a supply line from the hydrant", "Setting up a defensive master stream", "Beginning a primary search"], [0], True),
  F("needs", "Needs requested", "What you need (all that apply)",
    ["A second engine to the scene", "A truck company for ventilation and search", "An ambulance standing by", "The water shut off at the street"], [0, 1], True),
 ],
 "model": "Dispatch, Engine 12 on scene at 412 Alder Street. One-story single-family residence, smoke showing from the eaves, working kitchen fire. Occupants are reported out of the house. Engine 12 is stretching a line to the front door and has command. Send me a second engine and a truck company for ventilation and search.",
 "notes": "One transmission, in the order the next companies think: who and where, the building, what you see, what you're doing, what you need. Nothing extra — every extra word is airtime another company can't use.",
 "domain": "Size-up & reports",
}

RADIO2 = {
 "id": "radio2", "pathway": "ff1", "tier": "plus",
 "title": "Radio Reports — The Two-Story, Night",
 "pair": "SUBSTRATE",
 "pairline": "Builds the size-up and reporting knowledge the Firefighter pathway's scene work tests in person — radio discipline itself is proven on the air and at the station, not on a screen.",
 "brief": "2 AM, two-story colonial: fire showing from an upstairs bedroom window, two cars in the driveway, and nobody outside. Occupants are unaccounted for.",
 "scene": "You arrive first at night. Fire is showing from a second-floor window of a two-story colonial; two cars sit in the driveway and no one is outside to meet you. The unaccounted occupants change everything your first transmission must set in motion.",
 "fields": [
  F("building", "Building described", "The building",
    ["One-story single-family residence", "Two-story single-family residence", "Strip-mall commercial occupancy", "Three-story apartment building"], 1),
  F("conditions", "Conditions reported", "What you see",
    ["Smoke showing from the eaves", "Flames showing from a second-floor window", "Light smoke, nothing confirmed", "Fire through the roof on arrival"], 1),
  F("occupants", "Occupants addressed", "Occupants",
    ["Occupants reported out of the house", "Occupants unaccounted for — cars in the driveway", "Occupants confirmed out by a neighbor", "Occupants are firefighters' family"], 1),
  F("actions", "Actions stated", "What you are doing (all that apply)",
    ["Stretching a line to the stairs for fire attack", "Beginning a primary search of the second floor", "Setting up a defensive master stream", "Ventilating the roof before entry"], [0, 1], True),
  F("needs", "Needs requested", "What you need (all that apply)",
    ["A truck company for search and ladders", "A second engine for water supply and backup line", "An ambulance to the scene", "A chief officer to assume command so you can search"], [0, 1, 2], True),
 ],
 "model": "Dispatch, Engine 12 on scene at 88 Birchwood Lane. Two-story single-family residence, fire showing from a second-floor bedroom window. Occupants are unaccounted for — two cars in the driveway. Engine 12 is stretching a line to the stairs and starting a primary search. Send me a truck company for search and ladders, a second engine, and an ambulance to the scene.",
 "notes": "The occupants element is the pivot of this report: unaccounted people at 2 AM is what turns an engine's arrival into a rescue operation — say it early and say it plainly, because it changes what every following company brings up the driveway.",
 "domain": "Size-up & reports",
}

RADIO3 = {
 "id": "radio3", "pathway": "ff1", "tier": "plus",
 "title": "Radio Reports — The Strip Mall",
 "pair": "SUBSTRATE",
 "pairline": "Builds the size-up and reporting knowledge the Firefighter pathway's scene work tests in person — radio discipline itself is proven on the air and at the station, not on a screen.",
 "brief": "Daytime, a six-unit strip mall: smoke pushing from the roof line over the middle units, businesses evacuating, and fire in one occupancy threatening every neighbor it shares a wall and a roof with.",
 "scene": "You arrive first on a commercial strip. Smoke pushes from the roof line above the center units; shoppers and staff are coming out of the doors. In a strip mall the fire's address is one store — its ambition is all six, through the common attic and the shared walls.",
 "fields": [
  F("building", "Building described", "The building",
    ["One-story single-family residence", "Six-unit strip-mall commercial occupancy", "Two-story single-family residence", "Big-box retail warehouse"], 1),
  F("conditions", "Conditions reported", "What you see",
    ["Smoke showing from a rear window", "Flames from the front door", "Smoke pushing from the roof line over the center units", "Nothing showing on arrival"], 2),
  F("occupants", "Occupants addressed", "Occupants",
    ["Businesses reported evacuated", "Occupants unaccounted for inside", "All occupants confirmed out by police", "Occupants are re-entering for property"], 0),
  F("actions", "Actions stated", "What you are doing (all that apply)",
    ["Stretching a line into the fire unit", "Checking the exposures on both sides and the roof", "Setting up an aerial master stream", "Establishing a water supply"], [0, 1, 3], True),
  F("needs", "Needs requested", "What you need (all that apply)",
    ["A second alarm assignment", "A truck company for roof and exposure work", "Utility companies for power and gas control", "An ambulance for a reported burn victim"], [0, 1, 2], True),
 ],
 "model": "Dispatch, Engine 12 on scene at 1500 Commercial Way. Six-unit strip mall, smoke pushing from the roof line over the center units, businesses reported evacuated. Engine 12 is stretching a line into the fire unit, checking the exposures and the roof, and establishing a water supply. Start me a second alarm, a truck company for roof work, and the utility companies.",
 "notes": "Commercial size-ups live and die on exposures: the report that names the roof line and both neighbors is the one that gets the second alarm moving while it's still cheap. Say the fire, then say what the fire wants next.",
 "domain": "Size-up & reports",
}

RADIOS = [RADIO1, RADIO2, RADIO3]

# ---------------------------------------------------------------------
# FG-1 THE BOTTLE — SCBA air management as a resource you can feel
# (Fresh Games Concept Round, Oct 18, 2026: the panel's unanimous top
# pick, KEEP 9/9/9/9/9; Eric's build go, Oct 19, 2026). The design, as
# written there: work a job as a sequence of work cards on a floor plan;
# every choice breathes — exertion sets the consumption rate, the gauge
# drains in real time, the low-air alarm is a hard fact of the run; the
# skill played is the decision — push deeper or start out — against the
# rule of thirds; the readout grades air discipline (work completed vs.
# air margin vs. exit timing) and, on a dry run, names exactly which
# decision spent the air the student needed.
#
# THE MODEL (printed on every surface that carries the game — mechanic
# honesty: if a number prints, it is computed from the run, and the
# model is stated, not hidden):
#   cylinder  4500 psi — the 45-minute rated cylinder, full
#   air       1800 L nominal free air (the 45-minute rating is struck
#             at a 40 L/min average draw)
#   rates     move 50 L/min · work 75 L/min · heavy 100 L/min
#   thirds    the rule of thirds: 3000 psi starts the working third's
#             end-watch; 1500 psi — the final third — is where the
#             low-air alarm sounds and the reserve begins
# The model constants and every scenario truth below are authored
# inline and stand under Eric's reserved accuracy pass (the Fresh
# Games round's own flag: "the consumption model and scenario truths
# are new teaching content — his accuracy pass at build"), recorded as
# UNTRACED in PROVENANCE like the Radio scenarios. Nothing here is
# presented as passed.
#
# Beat law (MS-8): every work card and every leg is one beat,
# <= 90 seconds, one thumb. Air only ever decreases. Once the victim
# is found, the exit is a drag — heavier and slower — and there is no
# putting the victim down: the engine offers no such button.
# ---------------------------------------------------------------------
BOTTLE_MODEL = {
 "cylinderPsi": 4500,
 "liters": 1800,
 "alarmPsi": 1500,
 "rates": {"move": 50, "work": 75, "heavy": 100},
 "rateLabels": {"move": "Moving — about 50 L/min",
                "work": "Working — about 75 L/min",
                "heavy": "Heavy work — about 100 L/min"},
}


def Z(zid, name, x, y):
    return {"id": zid, "name": name, "x": x, "y": y}


def LEG(a, b, secs, rate):
    return {"a": a, "b": b, "secs": secs, "rate": rate}


def CARD(cid, zone, label, detail, secs, rate, need=False, finds=None,
         repeat=False):
    d = {"id": cid, "zone": zone, "label": label, "detail": detail,
         "secs": secs, "rate": rate, "need": bool(need),
         "repeat": bool(repeat)}
    if finds:
        d["finds"] = finds
    return d


_BOTTLE_PAIRLINE = ("Builds the knowledge the Firefighter I SCBA skill sheets test "
                    "hands-on — air management, the rule of thirds, and exit "
                    "discipline. The donning and the work itself are proven at "
                    "the station, in the gear.")
_BOTTLE_DOMAIN = "Firefighter I — SCBA air management"

BOTTLE1 = {
 "id": "bottle1", "pathway": "ff1", "tier": "member",
 "title": "The Bottle — The Bedroom Search",
 "pair": "SUBSTRATE",
 "pairline": _BOTTLE_PAIRLINE,
 "blurb": "Two flights up, a bedroom to search, a victim to bring down — and one bottle of air to do it all on. Every job you take spends the gauge. The skill is knowing when the next job is one too many.",
 "domain": _BOTTLE_DOMAIN,
 "scene": "Working fire in a two-story house. Your crew is assigned the primary search upstairs: two bedrooms and a bathroom off the upstairs hall, one occupant unaccounted for — reported to be in a bedroom. You are on air at the front door with a full bottle. The stairs are the heavy part; the bedrooms are the job. Bring the victim down and be standing outside when the gauge says so — not after.",
 "model": BOTTLE_MODEL,
 "dragFactor": 1.5, "dragRate": "heavy",
 "zones": [
  Z("door", "Front door", 40, 218),
  Z("entry", "Entry hall", 120, 218),
  Z("stairs", "Stairway", 205, 150),
  Z("hall", "Upstairs hall", 205, 62),
  Z("bath", "Bathroom", 92, 62),
  Z("bed1", "Front bedroom", 300, 52),
  Z("bed2", "Back bedroom", 330, 128)],
 "art": (
  '<rect x="18" y="18" width="364" height="224" fill="none" stroke="#22262A" stroke-width="3"/>'
  '<path d="M18 178 H168 M168 178 V96 M168 96 H382 M242 96 V18 M282 96 V178 M282 178 H382" stroke="#22262A" stroke-width="2" fill="none"/>'
  '<path d="M186 168 L224 108" stroke="#5A6570" stroke-width="3"/>'
  '<path d="M196 156 L214 128 M204 140 L222 112" stroke="#5A6570" stroke-width="2"/>'),
 "legs": [
  LEG("door", "entry", 10, "move"),
  LEG("entry", "stairs", 10, "move"),
  LEG("stairs", "hall", 30, "heavy"),
  LEG("hall", "bath", 10, "move"),
  LEG("hall", "bed1", 10, "move"),
  LEG("hall", "bed2", 15, "move")],
 "cards": [
  CARD("c-entry", "entry", "Sweep the entry hall", "A quick orientation sweep of the entry and the rooms off it — cheap insurance against searching the wrong floor.", 25, "work"),
  CARD("c-bed1", "bed1", "Search the front bedroom", "Wall-to-wall search of the front bedroom — under the bed, the closet line, behind the door.", 60, "work", need=True),
  CARD("c-closet", "bed1", "Search the closet", "The closet off the front bedroom — a classic hiding place, and a classic air spend.", 25, "work"),
  CARD("c-bed2", "bed2", "Search the back bedroom", "The reported bedroom. Search it wall to wall.", 75, "work", need=True, finds="victim"),
  CARD("c-bunk", "bed2", "Check under the bunk beds", "Low and slow under the bunks — the second look this room asks for.", 30, "work"),
  CARD("c-bath", "bath", "Search the bathroom", "Tub, linen closet, behind the door — small room, real minutes.", 30, "work"),
  CARD("c-again", "hall", "Search a room again", "Go back over ground you have already covered — slower and surer the second time. Sometimes right. Always expensive.", 60, "work", repeat=True)],
}

BOTTLE2 = {
 "id": "bottle2", "pathway": "ff1", "tier": "plus",
 "title": "The Bottle — The Basement",
 "pair": "SUBSTRATE",
 "pairline": _BOTTLE_PAIRLINE,
 "blurb": "Down is easy. The basement search runs long, the stairs run heavy, and everything you carry up them costs double. The gauge does the arguing.",
 "domain": _BOTTLE_DOMAIN,
 "scene": "Fire in a basement apartment, entered from an interior stair. Two rooms and a utility space to search, debris down from a partial ceiling collapse, and a resident unaccounted for. You are on air at the top of the stairs with a full bottle. Below-grade work runs long and the climb out is the heaviest leg of the run — plan the bottle for the stairs, not for the search.",
 "model": BOTTLE_MODEL,
 "dragFactor": 1.5, "dragRate": "heavy",
 "zones": [
  Z("door", "Front door", 40, 40),
  Z("stairs", "Basement stairs", 130, 92),
  Z("landing", "Basement landing", 205, 150),
  Z("living", "Living room", 300, 196),
  Z("bed", "Bedroom", 96, 208),
  Z("util", "Utility room", 330, 92)],
 "art": (
  '<rect x="18" y="18" width="364" height="224" fill="none" stroke="#22262A" stroke-width="3"/>'
  '<path d="M18 120 H168 M168 120 V178 M168 178 H382 M262 178 V120 M262 120 H382" stroke="#22262A" stroke-width="2" fill="none"/>'
  '<path d="M104 52 L156 116" stroke="#5A6570" stroke-width="3"/>'
  '<path d="M116 66 L138 94 M126 80 L148 106" stroke="#5A6570" stroke-width="2"/>'),
 "legs": [
  LEG("door", "stairs", 10, "move"),
  LEG("stairs", "landing", 25, "heavy"),
  LEG("landing", "living", 15, "move"),
  LEG("landing", "bed", 15, "move"),
  LEG("landing", "util", 15, "move")],
 "cards": [
  CARD("c-living", "living", "Search the living room", "The main room — couch, chairs, the floor along the walls.", 60, "work", need=True),
  CARD("c-debris", "living", "Move the fallen debris", "Ceiling debris across the living-room floor. Moving it is heavy work at a heavy rate.", 45, "heavy"),
  CARD("c-bed", "bed", "Search the bedroom", "The resident's bedroom — bed, closet, the floor beside the bed.", 70, "work", need=True, finds="victim"),
  CARD("c-util", "util", "Search the utility room", "Water heater, furnace, stored boxes — tight, hot, and slow.", 40, "work"),
  CARD("c-again", "landing", "Search a room again", "Back over covered ground, slower and surer. Sometimes right. Always expensive.", 60, "work", repeat=True)],
}

BOTTLE3 = {
 "id": "bottle3", "pathway": "ff1", "tier": "plus",
 "title": "The Bottle — The Far Bedroom",
 "pair": "SUBSTRATE",
 "pairline": _BOTTLE_PAIRLINE,
 "blurb": "A long ranch, a door that has to be forced, and the victim in the farthest room in the house. Every room on the way offers you a reason to stop. The bottle keeps the real score.",
 "domain": _BOTTLE_DOMAIN,
 "scene": "A long single-story ranch, fire in the kitchen at the front, and a child reported in the far back bedroom. The bedroom door is swollen shut and will have to be forced. Four rooms stand between you and the far bedroom, and every one of them can eat air if you let it. You are on air at the front door with a full bottle. The discipline this run grades is the simplest one there is: walk past work that is not yours — the bottle is for the bedroom at the end of the hall.",
 "model": BOTTLE_MODEL,
 "dragFactor": 1.5, "dragRate": "heavy",
 "zones": [
  Z("door", "Front door", 36, 128),
  Z("living", "Living room", 110, 128),
  Z("kitchen", "Kitchen", 110, 52),
  Z("hall", "Long hall", 205, 128),
  Z("bed1", "Middle bedroom", 205, 52),
  Z("den", "Den", 292, 196),
  Z("bed2", "Far bedroom", 340, 62)],
 "art": (
  '<rect x="18" y="18" width="364" height="224" fill="none" stroke="#22262A" stroke-width="3"/>'
  '<path d="M72 178 V78 M72 78 H168 M168 78 V178 M168 178 H382 M242 178 V96 M242 96 H382 M306 178 V242" stroke="#22262A" stroke-width="2" fill="none"/>'),
 "legs": [
  LEG("door", "living", 10, "move"),
  LEG("living", "kitchen", 10, "move"),
  LEG("living", "hall", 15, "move"),
  LEG("hall", "bed1", 10, "move"),
  LEG("hall", "den", 15, "move"),
  LEG("hall", "bed2", 20, "move")],
 "cards": [
  CARD("c-kitchen", "kitchen", "Check the kitchen", "The fire room's edge — a fast look for anyone down in it. Not your assignment, and the bottle knows it.", 35, "work"),
  CARD("c-bed1", "bed1", "Search the middle bedroom", "A full bedroom search on the way past. Thorough — and not where the child was reported.", 60, "work"),
  CARD("c-den", "den", "Search the den", "Couches and a recliner in the den off the hall. Another room that is not the far bedroom.", 45, "work"),
  CARD("c-force", "hall", "Force the far bedroom door", "The far bedroom door, at the end of the hall, is swollen shut. Forcing it is heavy work at a heavy rate — the price of the room that matters.", 45, "heavy", need=True),
  CARD("c-bed2", "bed2", "Search the far bedroom", "The reported room. Search it wall to wall.", 75, "work", need=True, finds="victim"),
  CARD("c-again", "hall", "Search a room again", "Back over covered ground, slower and surer. Sometimes right. Always expensive.", 60, "work", repeat=True)],
}

BOTTLES = [BOTTLE1, BOTTLE2, BOTTLE3]

# =====================================================================
# PROVENANCE (Standards Provenance Audit F-8, Oct 18, 2026)
# =====================================================================
# Every Lab unit names its governing authority in the data model — not
# only in prose pairlines. `closers` states the trace status honestly:
# the Oxygen Path's closers are drawn verbatim from the live EMT bank by
# ID (generator-enforced); every other unit's closer/rubric items are
# authored inline in this file, carry no bank ID and no pinpoint
# citation, and are flagged UNTRACED here — they stand under Eric's
# reserved Lab accuracy pass, and this field never silently passes them.
_UNTRACED = ("Authored inline in gen_lab.py — no bank ID, no pinpoint "
             "citation; UNTRACED — held under Eric's reserved Lab "
             "accuracy pass (Lab batch gate).")
PROVENANCE = {
    "ladder": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — ladders; IFSTA Essentials teaching line",
        "source": "Pairs to the WA SFMO Firefighter I ladder skill sheets (packet form 3000-420-076 family)",
        "closers": _UNTRACED},
    "scba": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — SCBA; IFSTA Essentials teaching line",
        "source": "Pairs to the WA SFMO Firefighter I SCBA skill sheets (packet form 3000-420-076 family)",
        "closers": _UNTRACED},
    "hose": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — hose, nozzles & streams; IFSTA Essentials teaching line",
        "source": "Pairs to the WA SFMO Firefighter I hose & nozzle skill sheets (packet form 3000-420-076 family)",
        "closers": _UNTRACED},
    "ppe": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — PPE; IFSTA Essentials teaching line",
        "source": "Pairs to the WA SFMO Firefighter I PPE skill sheets (packet form 3000-420-076 family)",
        "closers": _UNTRACED},
    "pumppanel": {
        "authority": "NFPA 1010 (2024) Ch. 11–17 Driver/Operator JPRs; IFSTA PADO 4th ed. teaching line",
        "source": "WA SFMO Pumper practical packet, form 3000-420-113 (packet keyed to the NFPA 1002 lineage / PADO 3rd ed. — both bases printed, never blurred)",
        "closers": _UNTRACED},
    "aerial": {
        "authority": "NFPA 1010 (2024) Ch. 11–17 Driver/Operator JPRs; IFSTA PADO 4th ed. teaching line",
        "source": "WA SFMO Aerial practical packet, form 3000-420-231, sheets 9–12 (packet keyed to the NFPA 1002 lineage / PADO 3rd ed. — both bases printed, never blurred)",
        "closers": _UNTRACED},
    "mws": {
        "authority": "NFPA 1010 (2024) Ch. 11–17 Driver/Operator JPRs; IFSTA PADO 4th ed. teaching line",
        "source": "WA SFMO Mobile Water Supply practical packet, form 3000-420-227, sheets 7–11 (packet keyed to the NFPA 1002 lineage / PADO 3rd ed. — both bases printed, never blurred)",
        "closers": _UNTRACED},
    "mwsseq": {
        "authority": "NFPA 1010 (2024) Ch. 11–17 Driver/Operator JPRs; IFSTA PADO 4th ed. teaching line",
        "source": "WA SFMO Mobile Water Supply packet, form 3000-420-227, sheets 9–11 — packet §§10.2.1–10.2.3 (packet keyed to the NFPA 1002 lineage / PADO 3rd ed. — both bases printed, never blurred)",
        "closers": _UNTRACED},
    "skeleton": {
        "authority": "National EMS Education Standards / NREMT EMT Test Plan — anatomy (skeletal system)",
        "source": "Pairs to the EMT trauma and splinting skills stations",
        "closers": _UNTRACED},
    "airway": {
        "authority": "National EMS Education Standards / NREMT EMT Test Plan — airway anatomy",
        "source": "Pairs to the EMT airway-management and ventilation skills stations",
        "closers": _UNTRACED},
    "oxygen": {
        "authority": "National EMS Education Standards + AHA Guidelines for CPR & ECC (2025), via the live EMT bank",
        "source": "Gate Circuit on the EMT oxygen-administration teaching line — pairs to the BVM Ventilation and Oxygen Administration stations",
        "closers": "TRACED — closer items drawn verbatim from the live EMT bank by ID (emt-002, emt-003, emt-005, emt-008, emt-009), enforced by this generator's circuit validator"},
    "radio1": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — size-up and the initial radio report",
        "source": "Scenario and rubric truths authored inline in gen_lab.py — no bank ID",
        "closers": "Not a closer set — rubric fields carry checkable truths, authored inline; UNTRACED to a pinpoint citation, held under the founder's reserved Lab accuracy pass"},
    "radio2": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — size-up and the initial radio report",
        "source": "Scenario and rubric truths authored inline in gen_lab.py — no bank ID",
        "closers": "Not a closer set — rubric fields carry checkable truths, authored inline; UNTRACED to a pinpoint citation, held under the founder's reserved Lab accuracy pass"},
    "radio3": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — size-up and the initial radio report",
        "source": "Scenario and rubric truths authored inline in gen_lab.py — no bank ID",
        "closers": "Not a closer set — rubric fields carry checkable truths, authored inline; UNTRACED to a pinpoint citation, held under the founder's reserved Lab accuracy pass"},
    "bottle1": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — SCBA use and air management; IFSTA Essentials teaching line (rule of thirds, consumption under exertion, exit discipline)",
        "source": "Pairs to the WA SFMO Firefighter I SCBA skill sheets (packet form 3000-420-076 family)",
        "closers": "Not a closer set — a consumption model + scenario truths (BOTTLE_MODEL: 4500 psi / 1800 L cylinder, 50/75/100 L/min exertion rates, low-air alarm at the final third) authored inline in gen_lab.py; UNTRACED to pinpoint citations — the Fresh Games round's Eric-pass batch for FG-1 (consumption model + scenarios), held under Eric's reserved accuracy pass"},
    "bottle2": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — SCBA use and air management; IFSTA Essentials teaching line (rule of thirds, consumption under exertion, exit discipline)",
        "source": "Pairs to the WA SFMO Firefighter I SCBA skill sheets (packet form 3000-420-076 family)",
        "closers": "Not a closer set — scenario truths authored inline on the shared BOTTLE_MODEL; UNTRACED — Eric's reserved FG-1 accuracy pass batch (see bottle1)"},
    "bottle3": {
        "authority": "NFPA 1010 (2024) Firefighter I JPRs — SCBA use and air management; IFSTA Essentials teaching line (rule of thirds, consumption under exertion, exit discipline)",
        "source": "Pairs to the WA SFMO Firefighter I SCBA skill sheets (packet form 3000-420-076 family)",
        "closers": "Not a closer set — scenario truths authored inline on the shared BOTTLE_MODEL; UNTRACED — Eric's reserved FG-1 accuracy pass batch (see bottle1)"},
}


# =====================================================================
# Ship gates — enforced here, fail-closed (see module docstring)
# =====================================================================

def fail(msg):
    print(f'gen_lab: SHIP GATE FAILED — {msg}')
    sys.exit(1)


def _require_provenance(u):
    pr = u.get("provenance") or {}
    for k in ("authority", "source", "closers"):
        if not pr.get(k):
            fail(f'{u["id"]}: provenance missing {k} — every Lab unit names its governing authority in the data (F-8)')


def validate_pack(p):
    _require_provenance(p)
    vb = [float(v) for v in p["vb"].split()]
    segs = {s["id"] for s in p["segments"]}
    if p["kind"] == "label":
        if len(p["parts"]) < 5:
            fail(f'{p["id"]}: only {len(p["parts"])} parts')
        for part in p["parts"]:
            if part["seg"] not in segs:
                fail(f'{p["id"]}/{part["id"]}: segment {part["seg"]!r} not declared')
            if not (vb[0] <= part["x"] <= vb[0] + vb[2] and vb[1] <= part["y"] <= vb[1] + vb[3]):
                fail(f'{p["id"]}/{part["id"]}: hotspot outside viewBox')
            if not part["why"] or not part["fn"]:
                fail(f'{p["id"]}/{part["id"]}: missing why/fn teaching lines')
        if "apply" in p["modes"] and any("apply" not in part for part in p["parts"]):
            fail(f'{p["id"]}: ships Apply mode but a part has no apply prompt — a pack does not ship a mode it has not earned')
        if "timed" in p["modes"] and len(p["parts"]) < 8:
            fail(f'{p["id"]}: ships Timed mode with < 8 parts')
    elif p["kind"] == "order":
        if len(p["steps"]) < 6:
            fail(f'{p["id"]}: sequencer with < 6 steps')
        for st in p["steps"]:
            if not st["why"]:
                fail(f'{p["id"]}/{st["id"]}: sequencer step missing its why line')
    if len(p["closer"]) != 5:
        fail(f'{p["id"]}: closer must be exactly 5 questions, has {len(p["closer"])}')
    napp = sum(1 for q in p["closer"] if q.get("app"))
    if napp < 3:
        fail(f'{p["id"]}: closer needs >= 3 application/function items, has {napp}')
    for q in p["closer"]:
        if not (0 <= q["a"] < len(q["o"])) or len(q["o"]) != 4:
            fail(f'{p["id"]}: closer item with bad options/answer')


def validate_circuit(c, bank):
    _require_provenance(c)
    if len(c["gates"]) < 8:
        fail(f'{c["id"]}: circuit needs >= 8 gates')
    for g in c["gates"]:
        if not g["fn"]:
            fail(f'{c["id"]}/{g["id"]}: gate missing its function line')
        for k in ("x", "y", "x2", "y2"):
            if k not in g:
                fail(f'{c["id"]}/{g["id"]}: gate missing layout coordinate {k}')
    ids = {q["id"] for q in bank}
    for q in c["closer"]:
        if q["id"] not in ids:
            fail(f'{c["id"]}: closer item {q["id"]} is not in the live EMT bank — closers are drawn from the bank, never retyped')


def validate_radio(r):
    _require_provenance(r)
    if not r["model"] or not r["brief"]:
        fail(f'{r["id"]}: radio scenario missing brief or model transmission')
    for f in r["fields"]:
        if f.get("multi"):
            if not f["truth"]:
                fail(f'{r["id"]}/{f["id"]}: multi field with empty truth set')
        elif not (0 <= f["truth"] < len(f["options"])):
            fail(f'{r["id"]}/{f["id"]}: field truth out of range')


def validate_bottle(b):
    _require_provenance(b)
    m = b["model"]
    # The printed rule and the model's alarm are the same fact: the
    # low-air alarm sounds where the final third begins. Content may
    # not drift from the rule the surface teaches.
    if m["alarmPsi"] * 3 != m["cylinderPsi"]:
        fail(f'{b["id"]}: alarmPsi {m["alarmPsi"]} is not the final third of cylinderPsi {m["cylinderPsi"]} — the alarm and the rule of thirds must agree')
    zones = {z["id"] for z in b["zones"]}
    if "door" not in zones:
        fail(f'{b["id"]}: no door zone — every Bottle run starts and ends at the door')
    adj = {z: set() for z in zones}
    for lg in b["legs"]:
        if lg["a"] not in zones or lg["b"] not in zones:
            fail(f'{b["id"]}: leg {lg["a"]}>{lg["b"]} names an undeclared zone')
        if not (5 <= lg["secs"] <= 90):
            fail(f'{b["id"]}: leg {lg["a"]}>{lg["b"]} is {lg["secs"]}s — a beat is 5–90 seconds (MS-8)')
        if lg["rate"] not in m["rates"]:
            fail(f'{b["id"]}: leg rate {lg["rate"]!r} not in the model rates')
        adj[lg["a"]].add(lg["b"]); adj[lg["b"]].add(lg["a"])
    seen, stack = set(), ["door"]
    while stack:
        z = stack.pop()
        if z in seen:
            continue
        seen.add(z); stack.extend(adj[z] - seen)
    if seen != zones:
        fail(f'{b["id"]}: zones unreachable from the door: {sorted(zones - seen)}')
    needs = 0
    for c in b["cards"]:
        if c["zone"] not in zones:
            fail(f'{b["id"]}/{c["id"]}: card zone {c["zone"]!r} not declared')
        if not (5 <= c["secs"] <= 90):
            fail(f'{b["id"]}/{c["id"]}: card is {c["secs"]}s — a beat is 5–90 seconds (MS-8)')
        if c["rate"] not in m["rates"]:
            fail(f'{b["id"]}/{c["id"]}: rate {c["rate"]!r} not in the model rates')
        if c["need"]:
            needs += 1
        if c.get("finds") and not c["need"]:
            fail(f'{b["id"]}/{c["id"]}: finds the victim but is not required — the find IS the job')
    if needs < 1:
        fail(f'{b["id"]}: no required work cards — a Bottle run must have a job')
    if not any(c.get("finds") == "victim" for c in b["cards"]):
        fail(f'{b["id"]}: no card finds the victim — the design\'s run ends with a drag or a named miss')


def load_emt_bank():
    p = os.path.join(WEBAPP, 'data', 'questions', 'emt.json')
    with open(p, encoding='utf-8') as fh:
        return json.load(fh)


def bank_closer(ids_wanted, bank):
    by_id = {q["id"]: q for q in bank}
    out = []
    for qid in ids_wanted:
        q = by_id[qid]
        out.append({"id": q["id"], "domain": q["domain"], "q": q["stem"],
                    "o": q["options"], "a": q["answerIndex"], "n": q["explanation"]})
    return out


def slices():
    def pick(items, tier):
        return [i for i in items if i["tier"] == tier]
    return {
        "member": {"packs": pick(PACKS, "member"), "circuits": pick(CIRCUITS, "member"),
                   "radios": pick(RADIOS, "member"), "bottles": pick(BOTTLES, "member"),
                   "heartGate": HEART_GATE},
        "plus": {"packs": pick(PACKS, "plus"), "circuits": pick(CIRCUITS, "plus"),
                 "radios": pick(RADIOS, "plus"), "bottles": pick(BOTTLES, "plus"),
                 "heartGate": HEART_GATE},
    }


# =====================================================================
# Emitters
# =====================================================================

def emit_site(s):
    body = json.dumps(s, ensure_ascii=False, separators=(",", ":"))
    txt = ("/* GENERATED by gen_lab.py — do not hand-edit. Lab content source of truth:\n"
           "   ~/workspace/tmp-build/gen_lab.py (Wave L1, Oct 18, 2026).\n"
           "   Tier shape: LABDATA.member ships in member+plus bakes; LABDATA.plus is\n"
           "   stubbed out of visitor/member bakes by tier_scrub.py (fail-closed). */\n"
           f"const LABDATA = {body};\n")
    with open(os.path.join(SITE, 'lab-data.js'), 'w', encoding='utf-8') as fh:
        fh.write(txt)


def emit_app(s):
    path = os.path.join(APP, 'data.js')
    src = open(path, encoding='utf-8').read()
    for name, key in (("LABM", "member"), ("LABP", "plus")):
        body = json.dumps(s[key], ensure_ascii=False, separators=(",", ":"))
        span = (f"/*PD-KEYED-BEGIN:{name}*/\nconst {name} = {body};\n/*PD-KEYED-END:{name}*/")
        pat = re.compile(r"/\*PD-KEYED-BEGIN:" + name + r"\*/.*?/\*PD-KEYED-END:" + name + r"\*/", re.S)
        if not pat.search(src):
            fail(f'app data.js: PD-KEYED span for {name} not found — insert the markers first')
        src = pat.sub(lambda m: span, src, count=1)
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(src)


def emit_webapp(s):
    header = ("/* GENERATED by gen_lab.py — do not hand-edit. Lab content source of truth:\n"
              " * ~/workspace/tmp-build/gen_lab.py (Wave L1, Oct 18, 2026).\n"
              " * Server pages slice this by entitlement: PLUS content never crosses\n"
              " * to a browser that has not earned it (the getServerAccess seam). */\n\n"
              "export interface LabPart { id: string; name: string; x: number; y: number; seg: string; why: string; fn: string; apply?: { q: string; note: string } }\n"
              "export interface LabStep { id: string; name: string; why: string }\n"
              "export interface LabCloser { q: string; o: string[]; a: number; n: string; app?: boolean; id?: string; domain?: string }\n"
              "export interface LabProvenance { authority: string; source: string; closers: string }\n"
              "export interface LabPack { id: string; kind: string; pathway: string; tier: string; title: string; pair: string; pairline: string; blurb: string; vb: string; art: string; segments: { id: string; name: string; box: string }[]; modes: string[]; domain: string; parts?: LabPart[]; steps?: LabStep[]; closer: LabCloser[]; provenance: LabProvenance }\n"
              "export interface LabGate { id: string; name: string; fn: string; x: number; y: number; x2: number; y2: number }\n"
              "export interface LabCircuit { id: string; pathway: string; tier: string; title: string; pair: string; pairline: string; blurb: string; domain: string; gates: LabGate[]; closer: LabCloser[]; provenance: LabProvenance }\n"
              "export interface LabRadioField { id: string; element: string; label: string; options: string[]; truth: number | number[]; multi?: boolean }\n"
              "export interface LabRadio { id: string; pathway: string; tier: string; title: string; pair: string; pairline: string; brief: string; scene: string; fields: LabRadioField[]; model: string; notes: string; domain: string; provenance: LabProvenance }\n"
              "export interface LabBottleModel { cylinderPsi: number; liters: number; alarmPsi: number; rates: Record<string, number>; rateLabels: Record<string, string> }\n"
              "export interface LabBottleZone { id: string; name: string; x: number; y: number }\n"
              "export interface LabBottleLeg { a: string; b: string; secs: number; rate: string }\n"
              "export interface LabBottleCard { id: string; zone: string; label: string; detail: string; secs: number; rate: string; need: boolean; repeat: boolean; finds?: string }\n"
              "export interface LabBottle { id: string; pathway: string; tier: string; title: string; pair: string; pairline: string; blurb: string; domain: string; scene: string; model: LabBottleModel; dragFactor: number; dragRate: string; zones: LabBottleZone[]; art: string; legs: LabBottleLeg[]; cards: LabBottleCard[]; provenance: LabProvenance }\n"
              "export interface LabSlice { packs: LabPack[]; circuits: LabCircuit[]; radios: LabRadio[]; bottles: LabBottle[]; heartGate: string }\n\n")
    txt = (header
           + f"export const LAB_MEMBER: LabSlice = {json.dumps(s['member'], ensure_ascii=False, indent=1)};\n\n"
           + f"export const LAB_PLUS: LabSlice = {json.dumps(s['plus'], ensure_ascii=False, indent=1)};\n")
    with open(os.path.join(WEBAPP, 'lib', 'lab-data.ts'), 'w', encoding='utf-8') as fh:
        fh.write(txt)


def main():
    bank = load_emt_bank()
    for c in CIRCUITS:
        if "closer_ids" in c:
            c["closer"] = bank_closer(c.pop("closer_ids"), bank)
    # Provenance injection (F-8): fail-closed — a Lab unit with no
    # provenance record does not ship.
    for unit in PACKS + CIRCUITS + RADIOS + BOTTLES:
        prov = PROVENANCE.get(unit["id"])
        if prov is None:
            fail(f'{unit["id"]}: no PROVENANCE record — every Lab unit names its governing authority (F-8)')
        unit["provenance"] = prov
    for p in PACKS:
        validate_pack(p)
    for c in CIRCUITS:
        validate_circuit(c, bank)
    for r in RADIOS:
        validate_radio(r)
    for b in BOTTLES:
        validate_bottle(b)
    s = slices()
    emit_site(s)
    emit_app(s)
    emit_webapp(s)
    n = lambda sl: (len(sl["packs"]), len(sl["circuits"]), len(sl["radios"]), len(sl["bottles"]))
    print(f'gen_lab: OK — member (packs/circuits/radios/bottles) {n(s["member"])}, plus {n(s["plus"])}; '
          f'ship gates passed for {len(PACKS)} packs, {len(CIRCUITS)} circuits, {len(RADIOS)} radio scenarios, {len(BOTTLES)} bottle scenarios.')


if __name__ == '__main__':
    main()
