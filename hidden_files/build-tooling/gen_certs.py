#!/usr/bin/env python3
"""Generate the six certification pages + qotd.html for The Prevention Desk site."""
import json, os, re

SITE = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/'

LOGO = '<svg viewBox="0 0 240 240" width="52" height="52" class="mark mark-lg" aria-hidden="true"><path d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z" fill="#B3271E"/><rect x="106" y="48" width="28" height="22" rx="4" fill="#F7F4EE"/><path d="M84 196 V134 C84 108 100 94 120 94 C140 94 156 108 156 134 V196 Z" fill="#F7F4EE"/><rect x="90" y="140" width="60" height="5" fill="#B3271E"/><rect x="90" y="158" width="60" height="5" fill="#B3271E"/><rect x="90" y="176" width="60" height="5" fill="#B3271E"/></svg>'

# E3 chrome (Cadet/Header, Oct 19, 2026): compact mark + header-row zones.
LOGO_C = '<svg viewBox="0 0 240 240" width="40" height="40" class="mark mark-c" aria-hidden="true"><g transform="translate(-13.2,-10.98) scale(1.11)"><path d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z" fill="#B3271E"/><path d="M88 204 V138 C88 110 102 84 120 84 C138 84 152 110 152 138 V204 Z" fill="#F7F4EE"/></g></svg>'
CHIP = '<a class="station-chip" href="index.html" aria-label="Back to the Station" title="Back to the Station"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5v-8.7L12 4.2l8.5 7.6v8.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 4.2V2.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 2.2l3.2 0.9-3.2 0.9z" fill="#f0765b"/><path d="M9.2 20.5v-4.6a2.8 2.8 0 0 1 5.6 0v4.6z" fill="#f0765b"/></svg><span class="st-short">Station</span><span class="st-full">Back to the Station</span></a>'
CAREER = '<a class="career-door" href="profile.html#note-signin"><span class="cd-state cd-login"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3.5h6.5v17H13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 12h10.5M10.5 8.5L14 12l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Log in</span></span><span class="cd-state cd-career"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 20.5H8v-5.2h5.2v-5.1H18.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.2 10.2h5.3" stroke="#e39b2d" stroke-width="1.9" stroke-linecap="round"/><path d="M19.8 2.6l0.62 1.42 1.55 0.17-1.15 1.03 0.33 1.52-1.35-0.76-1.35 0.76 0.33-1.52-1.15-1.03 1.55-0.17z" fill="#e39b2d"/></svg><span>My Career</span></span></a>'

NAV = '<nav aria-label="Primary"><a href="index.html">Home</a><a href="products.html">Products</a><a href="sample-pack.html">First-Due Samples</a><a href="members.html">Membership</a><a href="games.html">Play &amp; Practice</a><a href="calculators.html">Code Calculators</a><a href="faq.html">FAQ</a><a href="about.html">About</a><a href="contact.html">Contact</a></nav>'
PROMO = '<div class="apppromo"><b>📱 NEW — THE PREVENTION DESK APP</b><span>Free diagnostics, member games, and PLUS exam sims — in your pocket, works offline.</span><a href="app.html">Download the app →</a></div>'
TABS = '<nav class="tabs" aria-label="Quick links"><a href="cadet.html" class="tab">🎓 Cadet</a><a href="products.html" class="tab">🛒 Products</a><a href="qotd.html" class="tab">❓ The Daily Size-Up</a><a href="app.html" class="tab app">📱 Get the App</a><a href="profile.html" class="tab">👤 My Career</a></nav>'
CERTBAR = '<nav class="certbar" aria-label="Certifications"><span>Certifications:</span><span class="cb-group" role="group" aria-label="Firefighter"><a class="cb-tab cb-lead gl-ff" href="ff1.html">Firefighter</a><a href="ff1.html">Firefighter 1</a><a href="ff2.html">Firefighter 2</a><a href="driver-operator.html">Driver/Operator</a></span><span class="cb-group" role="group" aria-label="Fire Inspector"><a class="cb-tab cb-lead gl-insp" href="cfi.html">Fire Inspector</a><a href="cfi.html">NFPA Certified Fire Inspector</a><a href="fi1.html">ICC Fire Inspector 1</a><a href="fi2.html">ICC Fire Inspector 2</a></span><span class="cb-group" role="group" aria-label="EMT"><a class="cb-tab cb-lead gl-emt" href="emt.html">EMT</a><a href="emt.html">NREMT / EMT</a></span><span class="cb-group" role="group" aria-label="HazMat"><a class="cb-tab cb-lead gl-haz" href="hazmat-awareness.html">HazMat</a><a href="hazmat-awareness.html">Hazmat Awareness</a><a href="hazmat-operations.html">Hazmat Operations</a></span></nav>'
SKIP = '<a class="skip-link" href="#main-content">Skip to main content</a>'
FOOTER = '<footer><span class="tag">Find it fast. Know why. Walk in ready.</span><br>The Prevention Desk · Exam prep for firefighters, EMTs, and fire inspectors. Original practice questions with source citations — no dumps, no recycled questions, no guaranteed-pass promises.<br><a href="contact.html">Contact</a> · <a href="help.html">Help &amp; Contact</a> · <a href="profile.html">Join the Desk List — free</a> · <a href="legal.html">Privacy, Terms &amp; Refunds</a> · <a href="glossary.html">Glossary</a> · <a href="updates.html">The Code Watch</a> · <a href="inspector-career.html">Inspector Careers</a> · <a href="profession.html">The Profession</a> · <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a><br><a href="wellbeing.html">First responder mental health resources — Mental Health Corner →</a> · <a href="help-now.html">Help Now →</a><br><span style="font-size:12px">Not affiliated with ICC, NFPA, or NREMT.</span><br>© 2026 The Prevention Desk.</footer>'
HEAD = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title} — The Prevention Desk</title><meta name="description" content="{desc}">
<meta property="og:title" content="{title} — The Prevention Desk">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://thepreventiondesk.com/og-image.png">
<meta name="theme-color" content="#B3271E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="stylesheet" href="styles.css"><link rel="manifest" href="manifest.webmanifest">{jsonld}</head><body>
{skip}
{promo}
<header><div class="header-row">{chip}<a class="brand" href="index.html" aria-label="The Prevention Desk — home" title="Back to the Station">{logo}{logo_c}<div class="wordmark">THE PREVENTION DESK<small>FIND IT FAST. KNOW WHY. WALK IN READY.</small></div></a>{career}</div>
{nav}</header>
{tabs}{certbar}
<main id="main-content">
"""

CERTS = [
 dict(slug='ff1', name='Firefighter I', org='NFPA 1010 · Chapter 6', emoji='🚒',
      tag='The academy core — fire behavior, ladders, hose, ventilation, and search, drilled the classroom way.',
      facts=['NFPA 1010 (2024)', 'WA certification keyed to NFPA 1001 (2019)', 'Chapter 6 JPRs', 'Written exam set by your academy / AHJ', 'The foundation every firefighter cert builds on', '150-question bank'],
      about="Firefighter I is where the job starts. The standard comes in two layers, and the Desk never blurs them: Washington certifies Firefighter I to NFPA 1001 (2019) — its published skills packet is a 1001 packet — while NFPA 1010 (2024), Chapter 6 is the successor standard where the Firefighter I job performance requirements now live, and the list this desk's bank is organized by. Those requirements spell out what every entry-level firefighter must prove: fire behavior, building construction, ladders, hose streams, ventilation, forcible entry, search and rescue, and the safety habits that tie them together. Your academy or authority having jurisdiction runs the testing; this desk exists to make the written side feel like a class you have already taken.",
      cards=[('The standard', 'Washington certifies to NFPA 1001 (2019) — its skills packet is a 1001 packet — and NFPA 1010 (2024), Chapter 6 carries the Firefighter I job performance requirements in the consolidated successor standard: the list this desk teaches to, including the manipulative skills your written questions are drawn from.'),
             ('What it tests', 'Fire behavior and building construction, ladders and hose, ventilation and forcible entry, search and rescue, water supply, and firefighter safety and communications.'),
             ('How the Desk helps', 'A 15-question free sample pack written at academy level, a Study Guide that teaches each JPR area in instructor language, and an Exam System that runs timed practice exams drawn from the full 150-question bank, scored by JPR area with a weak-spot report — so you know exactly what to drill next. Every rationale follows the Desk standard: why the right answer is right — and why the others fail.')],
      game='Size-Up Challenge'),
 dict(slug='ff2', name='Firefighter II', org='NFPA 1010 · Chapter 7', emoji='🧑‍🚒',
      tag='The step up — fuel fires, extrication, pre-incident planning, and leading the crew when the officer is committed.',
      facts=['NFPA 1010 (2024)', 'WA certification keyed to NFPA 1001 (2019)', 'Chapter 7 JPRs', 'Builds on Firefighter I', 'Written exam set by your academy / AHJ', '50-question bank'],
      about="Firefighter II is the senior-firefighter standard. The two-layer naming from Firefighter I holds here too: Washington certifies Firefighter II to NFPA 1001 (2019) — its published skills packet is a 1001 packet — while Chapter 7 of NFPA 1010 (2024), the successor standard, is where the Firefighter II requirements now live and the list this desk's bank is organized by. Chapter 7 assumes everything in Firefighter I and adds the judgment calls: flammable-liquids and gas fires, foam operations, vehicle extrication support, pre-incident planning, fire cause awareness — protecting the area of origin until the investigator takes it — and stepping into the acting-officer role with the crew accounted for. Candidates who stall here usually stall on the written scenarios — which is exactly what this desk drills.",
      cards=[('The standard', 'NFPA 1010 (2024), Chapter 7 — the second tier of the professional firefighter standard in the consolidated successor, taken after Firefighter I; Washington certifies Firefighter II to NFPA 1001 (2019), and its skills packet is a 1001 packet.'),
             ('What it tests', 'Advanced fire attack (Class B fuels, foam), vehicle extrication and stabilization, pre-incident surveys, incident scene roles, and basic fire-cause determination awareness.'),
             ('How the Desk helps', 'Scenario-first practice in the FF-II voice — every question is a call you might catch — plus a Study Guide that teaches the why behind each tactic, and timed Exam System runs scored by topic.')],
      game='The Senior Firefighter'),
 dict(slug='fi1', name='ICC Fire Inspector I', org='ICC Exam 66', emoji='🔰',
      tag='The first rung of the inspector ladder — and the prerequisite for Inspector II.',
      facts=['ICC Exam 66', '60 questions', '2 hours', 'Open book', 'Exam fee $320', '2021 IFC / IBC + IFSTA', 'The prerequisite rung for Exam 67'],
      about="Fire Inspector I is the working inspector's entry credential: the routine inspection workload — means of egress, alarms, extinguishers, fire protection basics, occupancy fundamentals, and documentation that holds up. It is also a gate: ICC lists Fire Inspector I as the prerequisite certification for Fire Inspector II, and NFPA's CFI-II wanted one too, while that program was open — it closed to new applications on June 30, 2026. Almost every prevention career in the country starts on this rung.",
      cards=[('The exam', '60 questions, open book, built on the 2021 International Fire Code and International Building Code and IFSTA\'s Fire Inspection and Code Enforcement, 9th edition. Speed with the books is the skill being graded.'),
             ('What it tests', 'General inspection administration, fire protection systems fundamentals, occupancy and egress basics, and the field-recognition skills a new inspector uses every shift. ICC\'s published Exam 66 blueprint weights the four areas 18% General Inspection Administration · 48% General Provisions for Fire Safety · 17% Occupancies · 17% Regulated Materials and Processes — this bank is allocated to match (9 / 24 / 9 / 8 of 50, the nearest whole-question split).'),
             ('How the Desk helps', 'A free 15-question sample pack at true Inspector I level, the $59 Study Guide + Flashcards, and the $99 Exam System — plus the tab-and-highlight system that turns your code books into exam tools.')],
      game='Code Basics Sprint'),
 dict(slug='fi2', name='ICC Fire Inspector II', org='ICC Exam 67', emoji='🏆',
      tag='The senior ICC inspector exam, on the 2021 IFC/IBC.',
      facts=['ICC Exam 67', '50 questions', '2 hours · Open book', 'Pass: scaled 75', 'Exam fee $320', '2021 IFC / IBC + IFSTA'],
      about="Fire Inspector II is the senior inspector credential — deeper systems knowledge, hazardous materials, complex occupancies, and the administrative side of a prevention bureau. The exam is 50 questions in 2 hours, open book, passed at a scaled score of 75, and it is unforgiving of slow lookups: the test is really measuring how fast you can find, read, and apply the right section. Note the gate: ICC lists Fire Inspector I certification as a prerequisite for Exam 67 — if you have not cleared Exam 66, start there.",
      cards=[('The exam', '50 questions · 2 hours · open book · scaled 75 to pass · $320 exam fee. References: the 2021 IFC and IBC, with the IFSTA inspection text.'),
             ('What it tests', 'Fire protection systems in depth, hazardous materials and processes, occupancy-specific requirements, and inspection administration — at the level of an inspector who signs the report.'),
             ('How the Desk helps', 'The senior rung of the ICC inspector ladder: a free 15-question sample pack, the Study Guide + Flashcards, and the Exam System — timed practice exams drawn from the full 50-question bank, scored by domain with a personal weak-spot report. A second 50-question bank — the timed bank — powers the Exam Sim, so this desk carries 100 Fire Inspector II questions in all.')],
      game='Exam 67 Sprint'),
 dict(slug='cfi', name='NFPA Certified Fire Inspector', org='NFPA CFI · NFPA 1030', emoji='📏', prodname='NFPA CFI-I',
      prodh2='CFI-I prep — for candidates finishing the closed program',
      tag='The NFPA track — the current Certified Fire Inspector credential (NFPA 1030), with labeled CFI-I prep for the pipeline finishing the closed program.',
      facts=['NFPA CFI · NFPA 1030 (2024)', '72 questions', '3 hours · Open book', 'Plus a 17-activity practicum', 'Exam fee $499', 'NFPA 1 (2024) · 13 · 25 · 72 · 101 + IFSTA 9th ed.'],
      about="This is the NFPA track, and it has a new shape. The credential is the Certified Fire Inspector (CFI) — built on NFPA 1030 (2024), the standard that consolidated NFPA's three inspector levels into one. NFPA closed the old ladder to new applications on June 30, 2026: nobody can newly apply for CFI-I or CFI-II anymore. Candidates already accepted into CFI-I are still finishing it — a 100-question written exam (4 hours, open book) plus 17 practical activities inside a 12-month window — and the prep on this page today is theirs, labeled CFI-I because that is exactly what it is. Our prep for the current CFI (1030) exam is in build. If your employer or AHJ names NFPA instead of ICC, this is your desk — and the first step is confirming which NFPA credential they want.",
      cards=[('The exam', 'The current CFI exam: 72 questions in 3 hours, open book, proctored on computer at Prometric centers, plus a 17-activity practicum (4 administration, 2 legal, 8 field inspection, 3 plan review) completed inside a 12-month window. Application and exam fee: $499. References: NFPA 1 (2024), 13 (2022), 25 (2023), 72 (2022), 101 (2024), and the IFSTA manual, 9th edition.'),
             ('What it tests', 'The CFI blueprint: administration 24%, legal 5%, field inspection 55%, and plans review 16% — conducting inspections, interpreting the codes, doing code research, and applying policy, at the level of an inspector whose work can be testified to.'),
             ('How the Desk helps', 'Two shelves, labeled plainly. In build: prep for the current CFI (1030) exam — join the Desk List and we will tell you the day it opens. On the shelf today, for candidates finishing the closed CFI-I program and for retesters: a free 15-question sample pack on the CFI-I blueprint, a plain-language CFI-I practicum guide so the 17 activities never blindside you, the CFI-I Study Guide, and the CFI-I Exam System.')],
      game='Which Standard?'),
 dict(slug='emt', name='NREMT EMT', org='NREMT Cognitive Exam', emoji='🚑',
      tag='The adaptive exam, drilled scenario by scenario — scene size-up, assessment, treatment, transport, and operations.',
      facts=['NREMT cognitive exam', 'Adaptive: 70–120 questions', 'Ends at 95% confidence', 'Taken at a testing center', 'EMT scope of practice', '150-question bank'],
      about="The NREMT cognitive exam does not work like a paper test. It adapts: answer well and the questions get harder; the exam ends — somewhere between 70 and 120 questions — when the computer is 95% confident about your ability level. That format rewards exactly one thing: calm, correct decisions on patient scenarios, over and over. This desk trains that rhythm with scenario-first questions in the exam's current domains: scene size-up & safety, primary assessment, secondary assessment, patient treatment & transport, and operations. In the field, always follow your local protocols — this page is exam prep, not medical direction.",
      cards=[('The exam', 'Computer-adaptive, 70–120 questions at a testing center. No two candidates see the same test; the exam stops when it is statistically sure where you stand.'),
             ('What it tests', 'Scene size-up and safety; primary assessment; secondary assessment; patient treatment and transport; and EMS operations — the current NREMT test plan, all at EMT scope.'),
             ('How the Desk helps', 'A free 15-scenario sample pack, a scenario-led Study Guide that teaches the reasoning out loud, and an Exam System that runs timed practice exams drawn from the full 150-question bank, scored by domain with a weak-spot report — so you rehearse the adaptive rhythm: question, decision, move on. Every question is drawn from the bank re-mapped to the domains of the current NREMT test plan, and reviewed by an instructor who taught EMT students for 14 years, and every rationale follows the Desk standard: why the right call is right — and why the others fail. Twenty of the 150 questions are the newer item types the real exam now uses — multi-select and ordering — graded all-or-nothing, the way the real exam grades them.')],
      game='Patient Call'),
]

import sys as _sys; _sys.path.insert(0, '/home/hatch/workspace/tmp-build')
from cert_questions import QUESTIONS
import qotd_pool as _qotd
from sample_report import report_html as _report_html
from autopsy_sample import autopsy_html as _autopsy_html



PRODNOTE = {
 'cfi': '<p style="max-width:680px;color:var(--slate)"><b>Read the shelf label:</b> everything sold on this page preps the <b>closed CFI-I program</b> — 100 questions, 4 hours, open book — for candidates already accepted into it and for retesters. None of it preps the current CFI (1030) exam (72 questions, 3 hours); CFI (1030) prep is in build, and the Desk List hears the day it opens.</p>',
 'emt': '<p style="max-width:680px;color:var(--slate)"><b>The subscription math:</b> Pocket Prep premium runs $15.99 a month, every month. The EMT Guide is $59 once — it breaks even in about 3.7 months, and it\'s yours permanently. No monthly bill, ever.</p>',
}

# ---- CFI-I pipeline-scope banner (Oct 17, 2026) -----------------------------
# NFPA closed CFI-I to new applications on June 30, 2026 (verified Oct 17,
# 2026 against NFPA's program pages — hidden_files/NFPA CFI Transition
# Verification - 2026-10-17.md). The desk's headline identity is the current
# Certified Fire Inspector (CFI) under NFPA 1030; everything sold today is
# CFI-I pipeline/retester prep, labeled CFI-I, and this dated banner rides
# the CFI cert page (top + at the buy decision) and the CFI buy pages
# (buy_gen.py carries the same wording).
CFI_BANNER = ('<div class="card" style="border-left:6px solid var(--ember);margin-top:16px"><span class="badge">PROGRAM UPDATE</span>'
 '<h3>⏰ Who the CFI-I prep on this page is for</h3>'
 '<p>NFPA closed CFI-I to new applications on June 30, 2026. This prep serves candidates already accepted into the program (your 12-month completion window) and retesters. New to NFPA inspector certification? The current credential is the NFPA Certified Fire Inspector (CFI) under NFPA 1030 — our CFI (1030) prep is in build; <a href="profile.html">join the Desk List</a> for its launch.</p>'
 '<p style="color:var(--slate);font-size:13px">Verified Oct 17, 2026 against NFPA\'s program pages.</p></div>')
# ---- Guardian orphan welcome (COMP2-5 market half, Oct 18, 2026) -----------
# Guardian Test Prep closes Oct 31, 2026 (primary-source verified on their
# own homepage — hidden_files/Guardian Test Prep Status Check - 2026-10-17.md).
# Rank 7 of the Next Cycle Build List: a factual note on the EMT surface —
# free diagnostic + First Reader door; facts only, no disparagement, no
# outcome claims, no affiliation. The note carries BOTH date states: the
# pre-close text is the no-JS default (true through Oct 31, 2026) and the
# inline script swaps in the past-tense state from Nov 1, 2026 local, so the
# copy never goes false on the calendar.
# PF-3 cure (Oct 19, 2026, Fresh Consumer Panel): the past-tense state no
# longer ships as page text next to the pre-close text — both tenses sat in
# the served page, so extracted/indexed text stated a future closure as
# already past. The post-close strings now live only as data inside the
# swap script and become page text only when they are true (Nov 1, 2026
# local) — the same contract the webapp note already proves
# (guardian_proofs #4: no post-state text in the prerender). Both states'
# wording is byte-identical to the approved text; only delivery changed. Wording is a public claim about a
# named competitor's closure — Eric's exact-wording approval gates publish
# (standing claims gate); the conduct half of COMP2-5 is policy, not build.
GUARDIAN_NOTE = ('<section id="guardian-note"><div class="card" style="border-left:6px solid #0E7C7B;max-width:760px"><span class="badge">FOR GUARDIAN TEST PREP STUDENTS</span>'
 '<h2 style="margin-top:8px">🚑 <span data-gpre>Your prep is closing. This desk is open.</span></h2>'
 '<p><span data-gpre>Guardian Test Prep has announced it is closing: its site closes for good on <b>October 31, 2026</b>, and it stopped billing its monthly subscribers back on September 30. If you were prepping there, you are mid-cycle through no fault of your own — and your exam date does not move just because your prep did.</span></p>'
 '<p>Credit where it is due: they announced the closing early, stopped charging first, and told their students there was nothing they needed to do. That is how a closing should be run — and it is the standard we have written down for ourselves, if this desk ever has to close anything.</p>'
 '<p><b>And if you paid ahead:</b> If you hold an annual or lifetime plan, this part is harder, and we won\'t dress it up. Guardian\'s announcement says you won\'t be charged again and that they\'ll reach out by email — but it offers no refund and no way to move what you paid for, and we can\'t recover it for you. What we can hand you is a free restart: the sample and Desk Check below, and a free account to keep them in — no card, starting today.</p>'
 '<p><b>The honest part:</b> The Prevention Desk is a different company. We are not affiliated with Guardian Test Prep, and nothing about your account there moves here — we cannot see it, import it, or recover it, and we never hold their data. What is yours stays yours: your own notes, and the hours you have already put in, still count. Only the room changed.</p>'
 '<p>Start again free, today. The <a href="#sampleplay">15-question EMT sample below</a> is this desk\'s diagnostic — play it and you get a Desk Check report: your score by domain and your weakest domain, named plainly. <a href="profile.html">Create a free account</a> (no card) and your report saves to your library, alongside the member games, flashcards, and the miss deck that brings your misses back until you own them. And if you want a say in what gets built here, <a href="products.html#first-readers">the First Reader Program</a> puts new packs in front of working candidates before launch — their straight feedback, good or bad, becomes the first review, published labeled and with permission.</p>'
 '<p style="color:var(--slate);font-size:13px">Facts taken from Guardian Test Prep\'s own closing announcement, checked Oct 18, 2026. The Prevention Desk is not affiliated with Guardian Test Prep.</p>'
 '</div></section>'
 '<script>(function(){if(new Date()>=new Date(2026,10,1)){var P=["Your prep closed. This desk is open.","Guardian Test Prep closed for good on <b>October 31, 2026</b>. It announced the closing ahead of time, and stopped billing its monthly subscribers back on September 30. If you were prepping there, you lost your prep home mid-cycle through no fault of your own — and your exam date did not move just because your prep did."];document.querySelectorAll("[data-gpre]").forEach(function(e,i){if(P[i]!==undefined){e.innerHTML=P[i];}});}})();</script>\n')
ORPHAN_NOTE = {'emt': GUARDIAN_NOTE}

SCOPE_BANNER = {'cfi': CFI_BANNER}
# Wave 1A (B8): the top placement follows the page h1, so its heading is an
# h2; the product placement sits under the products h2, so it keeps the h3.
CFI_BANNER_TOP = CFI_BANNER.replace('<h3>', '<h2>').replace('</h3>', '</h2>')

def scope_banner(c, top=False):
    b = SCOPE_BANNER.get(c['slug'], '')
    if top and c['slug'] == 'cfi':
        return CFI_BANNER_TOP
    return b

# Ruled products (Oct 17, 2026): extra product card on the cert page, after the
# Exam System card. fi2 = Exam Room Kit ($169); emt = Voucher Bundle ($229,
# inherits the EMT Assembly A gate — it ships with the EMT line).
KITCARDS = {
 'ff1': '<div class="card"><span class="badge">EXAM ROOM KIT</span><h3>Firefighter I — Exam Room Kit</h3><div class="price">$169</div><p><a class="btn" href="buy.html?item=ff1-exam-room-kit">Buy the Exam Room Kit — $169</a></p><p>The Guide + System above, plus the concierge layer: the exact-edition materials list (IFSTA Essentials of Fire Fighting, 8th ed.), the "Find your testing authority" walkthrough — there is no national FF-I ticket, and the Kit shows you who actually tests you — the JPR study map, and a written + skills-day checklist. One desk, deep. PLUS 10% doesn\'t stack on the Kit.</p><p><a href="kit-ff1.html">See everything inside the Kit →</a></p></div>',
 'fi2': '<div class="card"><span class="badge">EXAM ROOM KIT</span><h3>Fire Inspector II — Exam Room Kit</h3><div class="price">$169</div><p><a class="btn" href="buy.html?item=fi2-exam-room-kit">Buy the Exam Room Kit — $169</a></p><p>The Guide + System above, plus the concierge layer: the exact-edition books list (2021 IFC · 2021 IBC · IFSTA 9th ed.) with purchase links, a Tab &amp; Find plan, the scheduling walkthrough, and an exam-day checklist. One desk, deep — the Career Track ($187) is the wider buy. PLUS 10% doesn\'t stack on the Kit.</p><p><b>Exam booked? Kit. Still climbing? Track.</b> PLUS members: your Career Track price is $168.30 — check it before the Kit.</p><p><a href="kit-fi2.html">See everything inside the Kit →</a></p></div>',
 'emt': '<div class="card"><span class="badge">GUIDE + SYSTEM + EXAM VOUCHER</span><h3>NREMT EMT — Voucher Bundle</h3><div class="price">$229</div><p><a class="btn" href="buy.html?item=emt-voucher-bundle">Buy the EMT Voucher Bundle — $229</a></p><p>The Guide + System above, plus a genuine NREMT EMT exam voucher ($104) — the exam fee, prepaid. Your voucher code is prepared for your order after you buy — it lands in your library and your Day 0 email as soon as it is ready. NREMT voucher value never expires. Once the code is revealed, the $104 voucher portion is non-refundable — full terms on the purchase page, before you pay.</p></div>',
}

PATHFIT = {
 'fi2': 'Where this fits: Prerequisite: Fire Inspector I (Exam 66). This bank assumes that foundation — if you have not taken Exam 66 yet, the Inspector I desk is the on-ramp, and it comes first. <a class="doorlink" href="fi1.html">Start at the Inspector I desk →</a>',
 'fi1': 'Where this fits: The first rung of the prevention ladder — no inspector certification needed before it, and it is the required prerequisite for Fire Inspector II. <a class="doorlink" href="fi2.html">See the Inspector II desk →</a>',
 'cfi': 'Where this fits: NFPA\'s inspector credential — the Certified Fire Inspector (CFI) under NFPA 1030, the program that replaced the CFI-I/CFI-II ladder. Most candidates come to it with inspection experience already logged — it builds on the ICC inspector foundation rather than replacing it. New to NFPA certification? <a class="doorlink" href="profile.html">Join the Desk List</a> for the CFI (1030) prep launch. Already accepted into CFI-I? Your prep is below, labeled CFI-I.',
 'ff1': 'Where this fits: The entry credential for structural firefighting — the first desk for recruits, academy cadets, and volunteers. <a class="doorlink" href="ff2.html">See the Firefighter II desk →</a>',
 'ff2': 'Where this fits: The step up from Firefighter I: this material builds on the FF-I job performance requirements, so that desk comes first if you have not finished it. <a class="doorlink" href="ff1.html">See the Firefighter I desk →</a>',
 'emt': 'Where this fits: The gateway credential for most fire service careers — and the field background most inspectors started with. Headed for prevention? The Inspector I desk is the usual next step after this one. <a class="doorlink" href="fi1.html">See the Inspector I desk →</a>',
}

BOOK = {
 'fi2': dict(
  lead='Exam 67 is bought from ICC first, then scheduled with the testing center — two systems, in this order. Do the paperwork while your study plan is real, not someday.',
  steps=[
   'Hold the prerequisite: a current Fire Inspector I certification. ICC lists it as required for Exam 67 — no FI-I, no seat.',
   'Buy Exam 67 in myICC or the ICC Store: <b>$320</b>. The purchase gives you one year to schedule or reschedule.',
   'Schedule your sitting at a <a href="https://www.pearsonvue.com/icc">Pearson VUE test center</a>, or take it online through ICC PRONTO.',
   'Test day: bring a government-issued photo ID — the legal name on it must match your exam record exactly — and your printed references (2021 IFC, 2021 IBC, IFSTA). It is open book; knowing the books cold is the whole game.'],
  btn=('https://shop.iccsafe.org/fire-inspector-ii.html', 'Exam 67 at the ICC Store →'),
  note='Fail it and the retake costs the same $320 again. The fee does not care how close you were.'),
 'fi1': dict(
  lead='Exam 66 is the first rung of the ladder — bought from ICC, then scheduled with the testing center.',
  steps=[
   'No inspector certification is required before Exam 66. This is where the ladder starts.',
   'Create a free myICC account and buy Exam 66: <b>$320</b>. The purchase gives you one year to schedule or reschedule.',
   'Schedule at a <a href="https://www.pearsonvue.com/icc">Pearson VUE test center</a>, or take it online through ICC PRONTO. The sitting itself: <b>60 questions in 2 hours</b>, open book.',
   'Test day: government-issued photo ID with your legal name matching your exam record exactly, and your printed references — the 2021 IFC, the 2021 IBC, and IFSTA\'s Fire Inspection and Code Enforcement (9th edition) — it is open book.'],
  btn=('https://my.iccsafe.org', 'Buy Exam 66 in myICC →'),
  note='One thing to know before you book: Exam 66 is listed in two code years — 2021 and 2024 — and they are different exams. The Desk teaches the 2021 code year. If your sitting is the 2024 exam, <a href="#edition-tab">set your edition at the top of this page</a> — the 2024 tab shows exactly what carries over and what is new. Want the fine print first? <a href="https://www.iccsafe.org/certification-exam-catalog/">ICC\'s Exam Catalog</a> carries the official Exam 66 content outline and approved references.'),
 'cfi': dict(
  lead='CFI-I is not a simple booking — it is an application, an exam, and a practicum. And the program itself is in transition, so read this before you plan around it.',
  steps=[
   '<b>Check the door first:</b> NFPA stopped accepting new CFI-I applications after June 30, 2026. Candidates already accepted keep the standard 12 months to finish. NFPA\'s page (button below) carries the official notice.',
   'Already in the program? Everything runs through NFPA\'s certification management system — application, retest, and recertification all live there.',
   'The exam: 100 questions in 4 hours, open book, proctored at in-person testing centers. Eligibility starts with a high school diploma or equivalent.',
   'The practicum: 17 activities from NFPA\'s Practicum Workbook — 4 administration and 13 field inspection — completed inside your 12-month window — that\'s the closed CFI-I program\'s workbook split; the current CFI (1030) practicum splits differently: 4 administration, 2 legal, 8 field inspection, 3 plan review.',
   'New to NFPA inspector certification? NFPA now points new candidates to the Certified Fire Inspector (CFI, built on NFPA 1030) or the Certified First Responder Inspector (CFRI). Ask your AHJ or employer which credential they want before you spend anything.'],
  btn=('https://www.nfpa.org/for-professionals/certification/cfi-i', 'NFPA\'s CFI-I page →'),
  note='This desk\'s bank is built on the published CFI-I blueprint — the credential candidates in the pipeline are finishing now. If you need a retest, NFPA lists it at $249.'),
 'emt': dict(
  lead='The National Registry runs the gate; Pearson VUE runs the room. In this order:',
  steps=[
   'Finish a state-approved EMT course — your program director verifies your completion with the Registry. Course completion stays valid for two years.',
   'Create your account at nremt.org and submit the application. The EMT application fee is <b>$104</b>, charged for each attempt.',
   'When your application is marked complete, your Authorization to Test (ATT) posts to your account — usually within 1–2 business days.',
   'Schedule at a <a href="https://www.pearsonvue.com/nremt">Pearson VUE test center</a> and sit the exam inside your 90-day ATT window — let it lapse and the ATT and the fee are forfeited.'],
  btn=('https://www.nremt.org', 'Apply at nremt.org →'),
  note='Your ATT letter lists the ID the test center requires — read it before test day, and make sure the name on your ID matches your Registry account exactly. One more step after you pass: National Registry certification is not a license to practice — your state EMS office issues that separately.'),
 'ff1': dict(
  lead='There is no booking link for this one — and that is the truth, not a gap on this page. Firefighter I certification is issued through your state and academy system; no national testing company sells the seat.',
  steps=[
   'The door is an approved academy, a college fire program, or a department hiring process. Enrollment is how you enter the pipeline.',
   'You train to the NFPA 1010 Chapter 6 job performance requirements — the classroom knowledge and the hands-on skills together.',
   'Written and skills testing is scheduled by your academy or your state\'s fire training system (usually under the state fire marshal or state fire academy), and certification is recorded through the state and its IFSAC (International Fire Service Accreditation Congress) / Pro Board accreditation.',
   'Already on a department? Your training officer or state fire academy office has the next test dates. Dates, fees, and retakes are all set locally.'],
  note='What this desk controls is the written side: walk into your academy\'s test day already knowing the material cold.'),
 'ff2': dict(
  lead='Same honest answer as Firefighter I: there is no national booking link. Firefighter II certification runs through your state and academy system.',
  steps=[
   'Firefighter II builds on Firefighter I — your academy or state system tracks the sequence and your prerequisites.',
   'Training and testing run through the same channel as FF-I, this time to the NFPA 1010 Chapter 7 job performance requirements.',
   'Written and skills testing is scheduled by your academy or your state\'s fire training system; certification is recorded through the state and its IFSAC (International Fire Service Accreditation Congress) / Pro Board accreditation.',
   'Test dates, fees, and retake rules are set locally — your training officer or state fire academy office has the schedule.'],
  note='The Desk\'s job is the written side: scenario judgment, drilled until your academy test day feels familiar.'),
}

# ---- Practicals sections + Next-on-your-pathway (Oct 17, 2026, Eric's rulings) ----
# Every desk carries a Practicals section. FF/EMT desks: the credential has a
# hands-on half evaluated by the academy/program/state process; the Desk's
# Skill Sheets are in development (honest state, Desk List capture). CFI: the
# verified 17-activity NFPA 1030 practicum. ICC desks: NO practical exam —
# stated plainly; Spot the Violation is job-skills practice, labeled as such.
def _pract_skills(name, evaltxt, nums=''):
    return (f'<section><h2><span aria-hidden="true">🧰</span> Practicals — the hands-on half</h2>\n'
            f'<p style="max-width:680px;color:var(--slate)">{name} is proven in two halves: the written exam this desk drills, and a hands-on skills evaluation — {evaltxt} The written score alone does not certify you; the skills evaluation is where the job performance requirements stop being theory.</p>\n'
            + (f'<p style="max-width:680px;color:var(--slate)">{nums}</p>\n' if nums else '')
            + f'<div class="card" style="margin-top:16px"><span class="badge">IN DEVELOPMENT</span><h3>Skill Sheets — in development</h3><p>The Desk is building Skill Sheets for this credential: station-by-station objectives, the evaluator\'s step sequence, the critical-fail traps that end evaluations early, and a self-scoring rubric you can rehearse against before skills day. They ship only after the same accuracy review as our question banks.</p><p class="state-join"><a href="profile.html">Join the Desk List</a> and we will tell you the day they open.</p><p class="state-member">Members: Skill Sheets open in your library first — you are already on the list. Watch your library for launch day.</p></div>'
            + f'<p style="margin-top:14px">Every desk\'s hands-on half, gathered in one place: <a href="practicals.html">Open the Practicals hub →</a></p></section>\n')

PRACTICALS = {
 'ff1': _pract_skills('Firefighter I', 'the manipulative JPR skills stations your academy or state fire training system runs (ladders, hose, search, forcible entry — performed, not described).', 'How a real evaluation runs, in Washington\'s SFMO model: at least four stations, scored from a 59-sheet bank (SFMO form 3000-420-076) — seven mandatory sheets plus five drawn at random, 12 scored sheets in all, graded per-step Pass/Fail with Stop Safety fields, and a live-fire evaluation among the stations. Your state\'s set may differ; the shape — demonstrate it, don\'t just describe it — does not. One edition note, printed plainly: Washington\'s published skills packets are still keyed to NFPA 1001 (2019) — the packet above is a 1001 packet — while the certification framework now sits in NFPA 1010 (2024), where Firefighter I is Chapter 6. Both layers are real, and the Desk never blurs them.'),
 'ff2': _pract_skills('Firefighter II', 'the Chapter 7 skills stations your academy or state system runs — the senior-firefighter evolutions, performed under an evaluator\'s checklist.', 'How a real evaluation runs, in Washington\'s SFMO model: four stations drawn from a 19-sheet bank (SFMO form 3000-420-077) — two mandatory sheets plus five drawn at random, seven scored sheets in all, graded per-step Pass/Fail with Stop Safety fields, and a live-fire evaluation among the stations. One edition note, printed plainly: Washington\'s published skills packets are still keyed to NFPA 1001 (2019) — the packet above is a 1001 packet — while the certification framework now sits in NFPA 1010 (2024), where Firefighter II is Chapter 7. Both layers are real, and the Desk never blurs them.'),
 'emt': _pract_skills('The EMT credential', 'the hands-on skills sign-off your state-approved program completes alongside the cognitive exam — patient assessment and treatment skills, demonstrated on a patient or a manikin, not just answered.', 'One correction to the rumor mill: there is no single national EMT skills exam. Skills are verified inside your state-approved program — and that did not change when, on July 1, 2024, the Registry moved the AEMT and Paramedic levels to its portfolio model and retired their national psychomotor exams; the EMT level\'s skills verification runs through approved programs, as the Registry has said it will continue to do.'),
 'cfi': ('<section><h2><span aria-hidden="true">🧰</span> Practicals — the 17-activity practicum</h2>\n'
         '<p style="max-width:680px;color:var(--slate)">The current NFPA Certified Fire Inspector (CFI, NFPA 1030) is not written-only: alongside the 72-question exam it requires a <b>17-activity practicum</b> — 4 administration, 2 legal, 8 field inspection, and 3 plan review activities — completed inside a 12-month window. Candidates finishing the closed CFI-I program work their own 17-activity practicum inside their own window.</p>\n'
         '<div class="card" style="margin-top:16px"><span class="badge">IN DEVELOPMENT</span><h3>Practicum portfolio support — in development</h3><p>The Desk is building practicum-portfolio support for this desk: an activity-by-activity tracker for all 17 activities, documentation guidance, and worked examples of what a complete activity file looks like.</p><p class="state-join"><a href="profile.html">Join the Desk List</a> for its launch.</p><p class="state-member">Members: you are already on the list — the launch notice lands in your library the day this opens.</p></div><p style="margin-top:14px">Every desk\'s hands-on half, gathered in one place: <a href="practicals.html">Open the Practicals hub →</a></p></section>\n'),
 'fi1': ('<section><h2><span aria-hidden="true">🧰</span> Practicals — read this first</h2>\n'
         '<p style="max-width:680px;color:var(--slate)"><b>ICC Fire Inspector I has no practical exam.</b> Exam 66 is a written, open-book exam only — nobody will watch you inspect anything on test day, and any prep that sells you an "Exam 66 practical" is selling a thing that does not exist. The hands-on half of this credential is the job itself: real inspections, done right, from your first shift.</p>\n'
         '<div class="card" style="margin-top:16px"><h3>Job-skills practice: Spot the Violation</h3><p>The Desk\'s field-inspection walkthrough game — photographs and scenarios, find what the inspector finds — is practice for the job, not for an exam station. <a href="games.html">Play Spot the Violation and the other Desk games →</a></p></div><p style="margin-top:14px">Every desk\'s hands-on half, gathered in one place: <a href="practicals.html">Open the Practicals hub →</a></p></section>\n'),
 'fi2': ('<section><h2>🧰 Practicals — read this first</h2>\n'
         '<p style="max-width:680px;color:var(--slate)"><b>ICC Fire Inspector II has no practical exam.</b> Exam 67 is a written, open-book exam only — the grade is your speed and accuracy with the 2021 IFC and IBC, full stop. The hands-on half of this credential is the senior inspector\'s fieldwork: complex occupancies, systems in depth, reports that hold up.</p>\n'
         '<div class="card" style="margin-top:16px"><h3>Job-skills practice: Spot the Violation</h3><p>The Desk\'s field-inspection walkthrough game is practice for the job, not for an exam station — senior-level scenarios, the violations a working inspector is paid to catch. <a href="games.html">Play Spot the Violation and the other Desk games →</a></p></div><p style="margin-top:14px">Every desk\'s hands-on half, gathered in one place: <a href="practicals.html">Open the Practicals hub →</a></p></section>\n'),
}

# ---- Training Lab sections (Wave L1, Oct 18, 2026) ----
# LAB-13 placement law: a Lab activity surfaces inside the pathway it
# teaches. These cards sit on the pathway's own cert page and point into
# lab.html's per-pathway sections. Copy follows the A-12 pairing lines.
def _labsec(anchor, title, body):
    return (f'<section><h2><span aria-hidden="true">🧪</span> Training Lab — hands-on, in this pathway</h2>\n'
            f'<div class="card" style="margin-top:16px"><h3>{title}</h3><p>{body}</p>'
            f'<p><a href="lab.html#{anchor}">Open this pathway\'s Lab →</a></p></div></section>\n')


# Watch Me First (Gold W4, NGR-03): the pathway door, seated BEFORE the
# pathway's own Lab section — the opener runs before the attempt.
def _wmfsec(title, body):
    return (f'<section><h2><span aria-hidden="true">👀</span> Watch Me First — the opener for this pathway</h2>\n'
            f'<div class="card" style="margin-top:16px"><h3>{title}</h3><p>{body}</p>'
            f'<p><a href="watch-me-first.html"><b>Watch it first →</b></a></p></div></section>\n')

WMFSEC = {
 'ff1': _wmfsec('The Ranch House, Watched First',
   'Start here, before Radio Reports: watch an expert build the ranch-house size-up transmission thinking out loud, element by element — building, conditions, occupants, actions, needs — with one early transmit caught on the face of the script. Then the help fades, replay by replay, until the Radio Reports run is yours alone.'),
 'emt': _wmfsec('Oxygen, Start to Finish',
   'Start here, before the Oxygen Path circuit: watch an expert work an inadequate-breathing call thinking out loud — the device judgement, the path built gate by gate, the rate, the reassessment — with one wrong reach caught on the face of the script. Then the help fades, replay by replay, until the circuit run is yours alone.'),
}

LABSEC = {
 'ff1': WMFSEC['ff1'] + _labsec('lab-ff', 'Label the Gear — ladders, SCBA, hose, PPE',
   'The Lab\'s labeling engine, on the Firefighter I pathway: the 24-ft extension ladder pack is free to members, and the SCBA, hose &amp; nozzle, and PPE packs ride with PLUS and the Firefighter packets. Learn → Drill → Recall → job calls — Timed unlocks when your Recall earns it. Builds the knowledge the Firefighter I skill sheets test hands-on. Beside the packs sits <a href="lab.html#lab-bottle">The Bottle</a> — the SCBA air-management game: work a search on one bottle while the gauge drains in real time, and learn the push-deeper-or-start-out call against the rule of thirds. Its first scenario is free to members; the full set rides with PLUS.'),
 'ff2': _labsec('lab-ff', 'Label the Gear — the firefighter gear library',
   'The firefighter labeling library lives on the Lab\'s Firefighter pathway: ladder, SCBA, hose &amp; nozzles, and PPE packs on one engine, with a spaced review queue that brings your missed parts back the next day. <b>LAB-13 cross-listing:</b> these are Firefighter I gear packs, cross-listed for Firefighter II — the Firefighter II pathway trains on the same gear its sheets examine. The same cross-listing carries <a href="lab.html#lab-bottle">The Bottle</a>, the SCBA air-management game: one bottle, one search, and the rule of thirds.'),
 'emt': WMFSEC['emt'] + _labsec('lab-emt', 'The Oxygen Path — a Gate Circuit',
   'The Lab\'s first Gate Circuit is on this pathway: walk oxygen from the cylinder to the alveoli, naming every part at its gate — then prove it on a different layout. Beside it, the Anatomy Lab\'s skeleton and airway packs run on the labeling engine. Builds the knowledge the BVM Ventilation and Oxygen Administration stations test hands-on.'),
 # Doctrine Fix Pass FIX-02 (Oct 18, 2026): the Lab block mirrored onto the
 # inspector desks. The Lab page carries no inspector pathway section yet,
 # so the door lands on the Lab itself — named, never a dead anchor.
 'fi1': ('<section><h2><span aria-hidden="true">🧪</span> Training Lab — hands-on practice</h2>\n'
         '<div class="card" style="margin-top:16px"><h3>The Lab trains the lookup speed Exam 66 grades</h3><p>The Training Lab is the Desk\'s hands-on wing — labeling engines, gate circuits, and timed drills that train finding the right thing fast and naming it exactly. That is the inspector\'s core skill: Exam 66 is open book, and the grade is how fast you can find, read, and apply the right section. The Lab\'s pathways today are Firefighter, EMT, and Driver/Operator; inspector packs build on the same engines.</p>'
         '<p>On this pathway now: <a href="lab.html#lab-egress"><b>Gate Circuit — The Egress Path</b></a> — its measurement mode, <a href="walk-the-path.html">Walk the Path</a>, traces egress routes on floor diagrams and measures travel distance and common path against the limits each stem gives.</p><p><a href="lab.html">Open the Training Lab →</a></p></div></section>\n'),
 'fi2': ('<section><h2><span aria-hidden="true">🧪</span> Training Lab — hands-on practice</h2>\n'
         '<div class="card" style="margin-top:16px"><h3>The Lab trains the lookup speed Exam 67 grades</h3><p>The Training Lab is the Desk\'s hands-on wing — labeling engines, gate circuits, and timed drills that train finding the right thing fast and naming it exactly. Exam 67 gives you 50 questions in 2 hours, open book: the test is really measuring lookup speed under time, which is what the Lab\'s timed drills rehearse. The Lab\'s pathways today are Firefighter, EMT, and Driver/Operator; inspector packs build on the same engines.</p>'
         '<p>On this pathway now: <a href="lab.html#lab-egress"><b>Gate Circuit — The Egress Path</b></a> — its measurement mode, <a href="walk-the-path.html">Walk the Path</a>, traces egress routes on floor diagrams and measures travel distance and common path against the limits each stem gives.</p><p><a href="lab.html">Open the Training Lab →</a></p></div></section>\n'),
 'cfi': ('<section><h2><span aria-hidden="true">🧪</span> Training Lab — hands-on practice</h2>\n'
         '<div class="card" style="margin-top:16px"><h3>Hands-on reps for a credential with a practicum</h3><p>The Training Lab is the Desk\'s hands-on wing — labeling engines, gate circuits, and timed drills. The CFI credential pairs its written exam with a 17-activity practicum, and the Lab is where the Desk trains the hands-on half of the job: name the part, walk the system, put the report in the right shape. The Lab\'s pathways today are Firefighter, EMT, and Driver/Operator; inspector packs build on the same engines.</p>'
         '<p><a href="lab.html">Open the Training Lab →</a></p></div></section>\n'),
}

# ---- Doctrine Fix Pass blocks (Oct 18, 2026) --------------------------------
# FIX-01 (B-1): a named Ask the Desk block on every cert page. One door
# target, the same as the Run Autopsy's deep link: the app tutor page,
# labeled with the surface change. FIX-21 (N2): the short-session block,
# assembled from existing pieces only, honest times printed. FIX-07 (B-7):
# the in-flow PLUS block (PS-10 form: what PLUS adds + term prices + named
# door; neutral lock form, no badge, no pressure copy). FIX-22 (N3): the
# FF-II growth line at the price point — the standing bank-growth rule's
# trajectory only, no new numbers, no new promises.
TUTORSEC = ('<section><h2><span aria-hidden="true">🎓</span> Ask the Desk — the Desk\'s tutor</h2>\n'
 '<div class="card" style="margin-top:16px"><h3>Stuck on why an answer is right?</h3>'
 '<p><b>Ask the Desk</b> teaches only from the Desk\'s own questions, guides, and glossary, shows the code section behind every answer, and re-reads your Desk Check after each run. Free members get a taste; packet owners get a tutor for their exam; PLUS gets the full coach. It lives in the Desk app.</p>'
 '<p><a class="btn" href="../app/tutor.html">Ask the Desk →</a> <span style="color:var(--slate)">Continues in the Desk app</span></p></div></section>\n')

SHORTSEC = ('<section><h2><span aria-hidden="true">⏱</span> Ten minutes or less — a complete session</h2>\n'
 '<div class="cards" style="margin-top:16px">'
 '<div class="card"><h3>❓ The Daily Size-Up — about 2 minutes</h3><p>One question, the why, and the citation. <a href="qotd.html">Answer today\'s Daily Size-Up →</a></p></div>'
 '<div class="card"><h3>🧩 The Daily Board — about 3 minutes</h3><p>One grouping puzzle a day for this desk: 16 confusables, four groups of four, one right partition. No timer, no streak. <a href="daily-board.html">Play today\'s Daily Board →</a></p></div>'
 '<div class="card"><h3>🎮 The 10-question sprint — about 5 minutes</h3><p>Ten questions from the Desk\'s banks in the Mini-Exam — a complete session between calls. <a href="games.html#miniexam">Start the 10-question sprint →</a></p></div>'
 '<div class="card"><h3>🃏 Due cards — your Second Look — a few minutes</h3><p>The questions you missed, brought back until you own them. <a href="flashcards.html#missdesk">Review your due cards →</a></p></div>'
 '</div></section>\n')

PLUSSEC_FI2 = ('<div class="card" style="margin-top:16px"><span class="badge">PLUS</span><h3>Prevention Desk PLUS — the practice layer for this desk</h3>'
 '<p>PLUS adds the full 50-question Exam Sim — Fire Inspector II, at real Exam 67 pace — the complete game suite (Lookup Racer, crossword, word search), the puzzle and QOTD archives, and the full 50-card flashcard decks — and 10% off this desk\'s Guide, Exam System, and the Career Track while you are a member. PLUS is the practice layer only; the packets above are bought separately. One payment per term — never a subscription, never auto-renews.</p>'
 '<p><b>3 months $39 · 6 months $65 · 1 year $89</b> — rate locked for the whole term.</p>'
 '<p><a class="btn" href="buy.html?item=plus">See PLUS purchase options →</a></p></div>')

# SW-6 (Full-Team Sweep, Oct 19, 2026): the PLUS block is desk-aware. The
# Exam Sim lives on the Fire Inspector II desk; on every other desk it is
# named as the PLUS-wide benefit it is, never as "this desk's" suite.
PLUSSEC_DEFAULT = ('<div class="card" style="margin-top:16px"><span class="badge">PLUS</span><h3>Prevention Desk PLUS — the practice layer for this desk</h3>'
 '<p>PLUS adds the complete game suite (Lookup Racer, crossword, word search), the puzzle and QOTD archives, and the full 50-card flashcard decks — and 10% off this desk\'s Guide, Exam System, and the Career Track while you are a member. PLUS is the practice layer only; the packets above are bought separately. One payment per term — never a subscription, never auto-renews.</p>'
 '<p><b>3 months $39 · 6 months $65 · 1 year $89</b> — rate locked for the whole term.</p>'
 '<p><a class="btn" href="buy.html?item=plus">See PLUS purchase options →</a></p></div>')

PLUSSEC_BY_SLUG = {'fi2': PLUSSEC_FI2}


GROWTH = {
 'ff2': '<p style="max-width:680px;color:var(--slate)"><b>This bank is growing:</b> 50 questions today, on the Desk\'s standing growth path — 150, then 300, 600, and 1,000 — thin spots first, and every added question passes the same citation check as the first 50 before it ships.</p>',
}

def mark_current(html, fname):
    # FIX-16 (NAV-2): current-location cue in the static chrome — the
    # page's own door (primary nav, tab bar, or certbar) carries
    # aria-current="page"; first chrome occurrence only.
    pat = re.compile(r'<a href="' + re.escape(fname) + r'"')
    return pat.sub('<a aria-current="page" href="' + fname + '"', html, count=1)

# Next rung(s) on each desk's ladder (Eric's pathway ruling, Oct 17, 2026).
NEXTPATH = {
 'ff1': ('🧑‍🚒 Next on your pathway', 'Firefighter 1 is the first rung. Next on the pathway: <a href="ff2.html">Firefighter 2</a> — and the recruit stack that academies test alongside it: <a href="hazmat-awareness.html">Hazmat Awareness</a> and <a href="hazmat-operations.html">Hazmat Operations</a> (both desks open — their paid packets are in development) and <a href="emt.html">NREMT EMT</a>. Start where you are: the Firefighter 1 sample is free, the Study Guide is $59, the Exam System is $99 — start with one packet.'),
 'ff2': ('🧑‍🚒 Next on your pathway', 'Firefighter 2 completes the firefighter ladder\'s written rungs — and the operations ladder climbs one more: <a href="driver-operator.html">Driver/Operator</a>, the NFPA 1010 apparatus credential (its written bank is in development at the Desk — its page carries the build order and the Desk List join). The recruit stack around it: <a href="hazmat-awareness.html">Hazmat Awareness</a> and <a href="hazmat-operations.html">Hazmat Operations</a> (desks open — paid packets in development) and <a href="emt.html">NREMT EMT</a>. Prevention-bound after this? The Inspector Pathway opens at <a href="fi1.html">ICC Fire Inspector 1</a>. Its first step is free: the 15-question FI-I sample — then the $59 Guide when you are ready.'),
 'emt': ('🚑 Next on your pathway', 'EMT is the gateway rung — and half of the firefighter recruit stack. Firefighter-bound? The pathway continues at <a href="ff1.html">Firefighter 1</a>, with <a href="hazmat-awareness.html">Hazmat Awareness</a> and <a href="hazmat-operations.html">Hazmat Operations</a> (desks open — paid packets in development). Prevention-bound? The Inspector Pathway opens at <a href="fi1.html">ICC Fire Inspector 1</a> — free sample first, Guide $59 when you climb.'),
 'fi1': ('🔰 Next on your pathway', 'Inspector 1 is the first rung of the inspector ladder — and the prerequisite for the next one: <a href="fi2.html">ICC Fire Inspector 2</a>. Beside that ladder stands a second credential: the <a href="cfi.html">NFPA Certified Fire Inspector</a> (NFPA 1030) — separate from the ICC rungs, and you can sit it on a high-school diploma. The next step has a price on it: the FI-II sample is free, and owners of this desk\'s Guide get the FI-II Guide for $39 at the owner price. The FI-II Exam System is $69 once you own the FI-II Guide — the owner upgrade attaches to the Guide for the same title. Price the whole climb before you start: FI-I Guide $59 + FI-II Guide at the owner price $39 + the FI-I Exam System upgrade $69 + the FI-II Exam System upgrade $69 = $236 all-in on the owner path.'),
 'fi2': ('🔰 Next on your pathway', 'Inspector 2 is the senior ICC rung — and where the ICC inspector ladder ends. Beside it stands a second credential: the <a href="cfi.html">NFPA Certified Fire Inspector</a> — NFPA\'s credential under NFPA 1030, practicum and all, separate from the ICC rungs and open on a high-school diploma. CFI (1030) prep is in build — the Desk List hears the day it opens; the CFI-I packets on the CFI page serve pipeline candidates today.'),
 'cfi': ('🔰 Next on your pathway', 'The Certified Fire Inspector (NFPA 1030) is NFPA\'s inspector credential — a separate credential from the ICC rungs, not the top of their ladder: you can sit it on a high-school diploma. Newer inspectors often build the ICC foundation first: <a class="doorlink" href="fi1.html">ICC Fire Inspector 1 →</a> <a class="doorlink" href="fi2.html">ICC Fire Inspector 2 →</a> Start with one packet: the FI-I sample is free and its Study Guide is $59.'),
}

# Wave 1A (REVIEW-1): the Desk's first reader review — Codie Harrington,
# cleared for publication Oct 17, 2026 (record: hidden_files/launch-records/
# First Review - Coworker - received 2026-10-17.md). Text verbatim;
# attribution exactly "— Codie Harrington, preview tester". FI-I page only —
# she prepped for and passed ICC Fire Inspector I.
REVIEWS = {
 'fi1': '''<section><h2>⭐ The first review</h2>
<div class="card" style="max-width:760px"><p style="font-size:18px"><b>⭐️⭐️⭐️⭐️⭐️ An Exceptional Study Resource</b></p>
<p>Working in fire prevention, I understand the importance of having a strong foundation in code knowledge. Preparing for an ICC certification is no small undertaking, especially while balancing the responsibilities of an active fire inspector.</p>
<p>What impressed me most about The Prevention Desk was its approach to learning. Rather than focusing solely on memorizing questions and answers, the platform emphasizes understanding the material, identifying areas for improvement, and building confidence in navigating complex code concepts.</p>
<p>One of the biggest challenges with certification preparation is finding resources that feel relevant to the actual exam and the work we do in the field. The Prevention Desk bridges that gap by providing structured, practical study tools that make the preparation process much easier to digest.</p>
<p>I successfully passed my ICC Fire Inspector I exam. And I genuinely appreciate the effort that went into developing a resource specifically for our profession. It’s encouraging to see people investing in the education and professional development of the fire service community.</p>
<p>I would absolutely recommend The Prevention Desk to anyone preparing for an ICC certification. An excellent resource, a worthwhile investment, and a platform I’m happy to support.</p>
<p style="color:var(--slate)">— Codie Harrington, preview tester</p>
<p style="color:var(--slate);font-size:13px">Printed verbatim, with her permission. Codie prepped with a preview of the Desk, then passed her ICC Fire Inspector I exam.</p></div></section>
''',
}

def nextpath_html(c):
    h, t = NEXTPATH[c['slug']]
    _e, _, _rest = h.partition(' ')
    h = f'<span aria-hidden="true">{_e}</span> {_rest}'
    return f'<section><h2>{h}</h2><div class="card"><p>{t}</p></div></section>\n'

def book_html(c):
    b = BOOK[c['slug']]
    steps = ''.join(f'<li style="margin-top:8px">{s}</li>' for s in b['steps'])
    btn = f'<p style="margin-top:14px"><a class="btn" href="{b["btn"][0]}">{b["btn"][1]}</a></p>' if b.get('btn') else ''
    note = f'<p style="color:var(--slate);margin-top:12px">{b["note"]}</p>' if b.get('note') else ''
    return (f'<section><h2>🗓️ Book your exam</h2>\n'
            f'<p style="max-width:680px;color:var(--slate)">{b["lead"]}</p>\n'
            f'<div class="card" style="margin-top:16px"><ol style="margin:0;padding-left:20px">{steps}</ol>{btn}{note}</div></section>\n')

def qjson(qs):
    return json.dumps([{"q": q, "o": o, "a": a, "n": n} for (q, o, a, n) in qs])

# ---- Proof Plan Build C (Oct 17, 2026): the accuracy-proof block -------------
# Exact lines per Proof Plan §3C. Evidence rules: every line names a checkable
# artifact and traces to a dated internal file; competitor comparisons come
# only from the competitor's own current pages (re-verify on any edit — the
# Keeper logs the re-check date).
ACCURACY_EVIDENCE = {
 'fi1': 'The 2021 IFC renumbered its own enforcement sections. Material written to older editions still cites the dead numbers — this bank cites the current ones: stop work orders at §113.2, not the old §111.',
 'fi2': 'The 2021 IFC renumbered its own enforcement sections. Material written to older editions still cites the dead numbers — this bank cites the current ones: stop work orders at §113.2, not the old §111.',
 'ff1': 'This bank is written to NFPA 1010 (2024).',
 # FF-II line added Oct 19, 2026 (Hunt 3, H3-04): FF-II's card named no
 # edition while its facts strip and its bank header both sit on NFPA
 # 1010 (2024) Chapter 7. The line names exactly that basis — no
 # competitor clause (ff1's is FF-I-specific, unverified for this desk).
 'ff2': 'This bank is written to NFPA 1010 (2024), Chapter 7 — the Firefighter II job performance requirements.',
 # EMT line LIVE (gate event recorded Oct 17, 2026): Eric approved EMT
 # Assembly A with the full Desk Packet ("Do what you recommend") — the bank
 # was assembled to the current test plan (Assembly A + Wave 1, n=90, every
 # domain inside its published band; see the EMT Remap Report and the Packet
 # Integration record). The §3C gate is satisfied; the line renders.
 'emt': 'This bank is built on the NREMT test plan that launched April 7, 2025 — Scene Size-Up & Safety, Primary Assessment, Secondary Assessment, Patient Treatment & Transport, Operations — with every domain inside the exam\'s published weight bands.',
}

def accuracy_block(c):
    ev = ACCURACY_EVIDENCE.get(c['slug'])
    if c['slug'] == 'cfi':
        # Wave 1A (B6): the generic "current edition" header is false for the
        # CFI-I bank — its verified shelf is NFPA 1031 (2014), the 2021 code
        # set, and IFSTA 8th ed. Scope the claim to that shelf.
        h = ('<div class="card" style="margin-top:16px"><p><b>Checked against the standard this exam tests.</b> '
             'Every rationale in this bank carries its citation — the code section or standard behind the answer. '
             'The CFI-I bank\'s citations were verified against its published shelf: NFPA 1031 (2014), the 2021 '
             'code set, and IFSTA\'s Fire Inspection and Code Enforcement, 8th edition.</p>')
    elif c['slug'] == 'fi2':
        # Grand Audit L8-1 (Oct 18, 2026) scoped this claim to the Exam
        # System bank while the timed bank's citations were outstanding.
        # Citation pass closed Oct 18, 2026 (Recommendations Execution,
        # Eric's delegation): 44 of 50 timed items now carry the Wave 1B
        # drafted citations (15 pinpoint-traced, 9 at family level); the
        # remaining 6 test practice/terminology with no governing code
        # section and carry none by design. The claim below is worded to
        # exactly that state — restore no stronger wording.
        h = ('<div class="card" style="margin-top:16px"><p><b>Checked against the 2021 editions.</b> '
             'Every rationale in the Exam System bank carries its citation — the code section or standard behind the '
             'answer — and every one of those citations was verified against the 2021 IFC and 2021 IBC before this bank shipped. '
             'The desk\'s second bank — the 50 timed questions behind the Exam Sim — carries its citations the same '
             'way wherever a code section or standard governs the answer. A handful of its questions test inspection '
             'practice and terminology, where no code section governs; those rationales carry no citation rather '
             'than one we couldn\'t stand behind.</p>')
    elif c['slug'] == 'fi1':
        # N-1 (Exam 66 2024 Delta Audit): the shared card's "current
        # edition" sentence names neither code year and reads as the
        # newest — the FI-I card names the 2021 editions it was verified
        # against and points 2024 sitters at the edition tab.
        h = ('<div class="card" style="margin-top:16px"><p><b>Checked against the 2021 editions.</b> '
             'Every rationale in this bank carries its citation — the code section or standard behind the '
             'answer — and every citation was verified against the 2021 IFC and 2021 IBC before this bank '
             'shipped. Sitting the 2024 code-year Exam 66 instead? See <a href="#edition-tab">which code '
             'year to book</a> before you buy.</p>')
    else:
        h = ('<div class="card" style="margin-top:16px"><p><b>Checked against the current standard.</b> '
             'Every rationale in this bank carries its citation — the code section or standard behind the answer — '
             'and every citation was verified against the current edition before this bank shipped.</p>')
    if ev:
        h += f'<p>{ev}</p>'
    return h + '</div>'

# ---- Exam-Edition Tab (Eric's ruling, Oct 19, 2026) -------------------------
# [ 2021 edition | 2024 edition ] on the FI-I desk: the member declares
# which Exam 66 code year they are studying for. FI-I ONLY — the fence is
# "two exam editions verified live" (ET-1/ET-3); FI-II's 2024 listing is
# unverified and gets no tab. The 2021 posture renders by default (the
# desk exactly as it stands); the inline script restores a saved pick
# from localStorage (key shared with the app + webapp, so the pick
# carries into signup on this origin). The 2024 panel renders the
# inaugural Delta Brief IN PLACE (EX-11's first subject): the carried
# bank is never presented as a complete 2024 bank, and the standing
# notice is part of the tab, not a footnote.
EDITION_TAB_FI1 = (
 '<section id="edition-tab"><h2>📚 Which Exam 66 are you studying for?</h2>\n'
 '<p style="max-width:680px;color:var(--slate)">ICC lists Exam 66 in two code years — 2021 and 2024 — and they are different exams. Pick the one you\'ll sit: this desk names your edition as you study, and your pick is remembered on this device and carries into your account when you sign up. The tab is a study target, never a paywall — your access is the same on both.</p>\n'
 '<div class="card" style="margin-top:16px;max-width:760px">'
 '<div role="group" aria-label="Exam 66 edition">'
 '<button class="gbtn" type="button" id="edtab-2021" aria-pressed="true">2021 edition</button> '
 '<button class="gbtn alt" type="button" id="edtab-2024" aria-pressed="false">2024 edition</button></div>'
 '<p id="edition-line" style="margin-top:12px" role="status"><b>You\'re studying for the 2021 code-year Exam 66 — 2021 IFC · 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition. This is the full desk: the complete bank, fully taught.</b></p>'
 '<div id="edition-2024-panel" hidden>'
 '<h3 style="margin-top:14px">Delta Brief — Exam 66, 2021 → 2024: what changed, what didn\'t</h3>'
 '<p style="margin-top:8px">This bank is <b>carried from 2021</b> — not rebuilt for 2024. We walked all 50 items in it against the 2024 codes: <b>48 of 50 verified identical</b> — same facts, same keys.</p>'
 '<p style="margin-top:8px">Two items\' citations moved in 2024, noted here: panic hardware, 2021 IFC §1010.2.9 → 2024 §1010.2.8 (the rule itself is unchanged), and the dumpster-clearance item, whose home section (§304.3) was reorganized — the 5-foot clearance fact is confirmed for 2024; its exact subsection pin is being confirmed against the 2024 text.</p>'
 '<p style="margin-top:8px">What 2024 adds — new material this bank doesn\'t teach yet: the restructured carbon-monoxide program (§915, with §1103.9 for existing buildings) · battery storage (§320) · micromobility devices (§322) · the rewritten §510 emergency responder communication enhancement systems (ERCES) · expanded FDC sign detail (§§912.5.1–.4).</p>'
 '<p style="margin-top:10px"><b>2024-specific study material lands in the first post-launch wave — until then, this tab teaches the verified-identical core and names what\'s coming.</b></p>'
 '</div></div></section>\n'
 '<script>(function(){var K=\'pd_edition_fi1\';var b21=document.getElementById(\'edtab-2021\'),b24=document.getElementById(\'edtab-2024\'),line=document.getElementById(\'edition-line\'),panel=document.getElementById(\'edition-2024-panel\');if(!b21||!b24||!line||!panel)return;'
 'var L21="You\'re studying for the 2021 code-year Exam 66 — 2021 IFC · 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition. This is the full desk: the complete bank, fully taught.";'
 'var L24="You\'re studying for the 2024 code-year Exam 66 — 2024 IFC · 2024 IBC · IFSTA Fire Inspection and Code Enforcement, 9th edition.";'
 'function paint(ed){var is24=ed===\'2024\';b21.setAttribute(\'aria-pressed\',String(!is24));b24.setAttribute(\'aria-pressed\',String(is24));b21.className=is24?\'gbtn alt\':\'gbtn\';b24.className=is24?\'gbtn\':\'gbtn alt\';line.innerHTML=\'<b>\'+(is24?L24:L21)+\'</b>\';panel.hidden=!is24;}'
 'function pick(ed){try{localStorage.setItem(K,ed);}catch(e){}paint(ed);}'
 'var saved=null;try{saved=localStorage.getItem(K);}catch(e){}'
 'paint(saved===\'2024\'?\'2024\':\'2021\');'
 'b21.addEventListener(\'click\',function(){pick(\'2021\');});'
 'b24.addEventListener(\'click\',function(){pick(\'2024\');});})();</script>\n')

def edition_tab_html(c):
    return EDITION_TAB_FI1 if c['slug'] == 'fi1' else ''

def course_jsonld(c):
    data = {
        "@context": "https://schema.org",
        "@type": "Course",
        "name": c['name'] + " — Exam Prep",
        "description": c['tag'] + " Exam facts: " + "; ".join(c['facts']) + ".",
        "provider": {"@type": "Organization", "name": "The Prevention Desk", "sameAs": "https://thepreventiondesk.com/"},
        "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "online"},
        "offers": {"@type": "Offer", "category": "Free sample pack", "price": "0", "priceCurrency": "USD"},
    }
    return '\n<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>'

BODY = """
<section><h1>__EMOJI__ __NAME__</h1>
<p style="max-width:680px;color:var(--slate)">__TAG__</p>
<div class="strip" style="border-radius:10px;margin-top:20px">__FACTS__</div><p class="pathfit">__PATHFIT__</p>__TOPBANNER__</section>

__EDITIONTAB____ORPHANNOTE__<section><h2>About this certification</h2>
<p style="max-width:680px;color:var(--slate)">__ABOUT__</p>
<div class="cards" style="margin-top:20px">__CARDS__</div></section>

__SPSECTION__
__PRACTICALS__
__LABSEC__
<section><h2>🛒 __PRODH2__</h2>__PRODNOTE____GROWTH____PRODBANNER__
<div class="cards">
<div class="card" data-lock="member"><span class="badge free">FREE</span><h3>__PRODNAME__ Sample Pack</h3><div class="price">$0</div><p>15 original practice questions for this certification, with a full answer key and citations. Play them right on this page — then keep the pack: a free account (no card, ever) saves it to your library, next to anything you buy later.</p><div class="live"><p><a class="btn" href="sample-pack.html">Get the free pack</a></p></div></div>
<div class="card"><span class="badge">GUIDE</span><h3>__PRODNAME__ Study Guide + Flashcards</h3><div class="price">$59</div><p><a class="btn" href="buy.html?item=__SLUG__-guide">Buy the __PRODNAME__ Guide — $59</a></p><p class="plusprice">PLUS members pay $53.10 (10% off)</p><p>Chapter-by-chapter teaching for this exam, in instructor language, with the complete flashcard deck.</p></div>
<div class="card"><span class="badge">EXAM SYSTEM</span><h3>__PRODNAME__ Exam System</h3><div class="price">$99</div><p><a class="btn" href="buy.html?item=__SLUG__-system">Buy the __PRODNAME__ Exam System — $99</a></p><p class="plusprice">PLUS members pay $89.10 (10% off)</p><p>Full timed practice exams with domain scoring and a personal weak-spot report.</p></div>
__KITCARD__
</div>
__SAMPLEREPORT____SAMPLEAUTOPSY____PLUSSEC__<p style="margin-top:16px;color:var(--slate)">Buy more, save more — the math, exact: the Guides Bundle is $82 against $118 bought separately (save $36 — 30.5%); the Systems Bundle is $119 against $198 (save $79 — 39.9%); the Full Career Track is $187 against $316 (save $129 — 40.8%); All-Access is $499 against $948 (save $449 — 47.4%) — see <a href="products.html">Products</a>. PLUS members save 10% on Guides, Exam Systems, and the Career Track (3 months $39 · 6 months $65 · 1 year $89, rate locked).</p>__ACCURACY__</section>

__TUTORSEC__
<section><h2>❓ The Daily Size-Up</h2>
<div class="qotd"><div id="cqbody"></div>
<p style="margin-top:12px">One question a day for the whole Desk, drawn from any certification's bank — some days it's this desk's, some days it's the desk next door. That mix is the job. <a href="qotd.html">Today's question, and the PLUS archive of past questions →</a></p></div></section>

__SHORTSEC__
<section><h2>🎮 The __NAME__ game__GQUAL__ — __GAME__</h2>
<div class="game" data-lock="member"><h3>__EMOJI__ __GAME__</h3>
<p>Six questions in this certification's own language. Members play it right here.</p>
<div class="live"><div id="cgbody"></div><p><span class="score" id="cgscore" role="status" aria-live="polite"></span></p>
<button class="gbtn" id="cgstart">Start the game</button></div></div>
<p style="margin-top:14px">🃏 Prefer cards? <a href="flashcards.html?deck=__SLUG__">Flip the __PRODNAME__ flashcard deck →</a> — the same bank, five minutes a round, every back carries the why and the citation.</p></section>

__TIPSECTION__


__REVIEW__
__NEXTPATH__
__BOOKSECTION__
<section><h2>Other certifications</h2>
<p>__OTHERS__</p></section>
""" + "</main>" + FOOTER + """
<script src="qotd-pool.js"></script>
<script>
const CERTQ=__QJSON__;
pdRenderQOTD(document.getElementById('cqbody'));
let ci=0,cs=0,cgRun=[];const cgbody=document.getElementById('cgbody'),cgscore=document.getElementById('cgscore');
function cgShuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function cgShuffleOpts(q){const idx=cgShuffle(q.o.map((_,i)=>i));const c={};for(const k in q)c[k]=q[k];c.o=idx.map(i=>q.o[i]);c.a=idx.indexOf(q.a);return c;}
function cgShow(){if(ci>=cgRun.length){cgbody.innerHTML='<p><b>Done!</b> You scored '+cs+' of '+cgRun.length+'. '+(cs>=5?'Certification pace. The full study system for this track is in the products above.':'Good reps — the Study Guide for this track drills exactly this.')+'</p>';cgscore.textContent='';document.getElementById('cgstart').textContent='Play again';return;}
 const q=cgRun[ci];cgbody.innerHTML='<p><b>Question '+(ci+1)+' of '+cgRun.length+':</b> '+q.q+'</p><div class="opts">'+q.o.map((o,i)=>'<button class="optbtn" onclick="cgAns('+i+')">'+o+'</button>').join('')+'</div>';}
function cgAns(i){const q=cgRun[ci];cgbody.querySelectorAll('.optbtn').forEach((b,j)=>{b.disabled=true;if(j===q.a)b.classList.add('right');else if(j===i)b.classList.add('wrong');});
 if(i===q.a)cs++;cgscore.innerHTML='<span class="citechip">SOURCE CHECK</span> '+(i===q.a?'Correct. ':'Not quite. ')+q.n+'  Score: '+cs+'/'+(ci+1);ci++;setTimeout(cgShow,1500);}
document.getElementById('cgstart').onclick=()=>{ci=0;cs=0;cgRun=cgShuffle(CERTQ.slice()).map(cgShuffleOpts);cgscore.textContent='';cgShow();};
</script>
<script>if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}</script></body></html>
"""


def sp_section(c):
    import json as _json, os as _os
    slug = c['slug']
    data = _json.load(open(f'/home/hatch/workspace/tmp-build/packdata/{slug}.json'))
    S = 'sp' + slug
    PN = c.get('prodname') or c['name']
    js = _json.dumps(data, ensure_ascii=False)
    # Why Round (Gold W3, NGR-04): the EMT page — the only cert with an
    # authored why bank in v1 — loads the why data + engine and carries
    # the study-set door. Every other cert's section is byte-identical.
    why_scripts = ''
    why_door = ''
    if slug == 'emt':
        why_scripts = '\n<script src="whyround-data.js"></script>\n<script src="whyround.js"></script>'
        why_door = ('\n<p style="max-width:680px"><b>🧩 The Why Round:</b> twelve EMT questions on this desk '
                    'carry a second step — after you commit an answer, you build the causal chain from tiles '
                    'and name why the runner-up fails, before the reveal. '
                    '<a href="why-rounds.html"><b>Play the Why Rounds study set →</b></a></p>')
    _sp = f'''<section id="sampleplay"><h2>🎁 Play the free {PN} sample pack — right here</h2>
<p style="max-width:680px;color:var(--slate)">The full free sample for this certification, playable on the page: 15 questions drawn from every domain of the bank, each with the why and its code citation. Finish all 15 and you get a <b>Desk Check report</b> — the Desk's readiness verdict: your score plus your strongest and weakest domains, right on this page. <a href="profile.html">Create a free account</a> (no card) to save the report and the pack to your library — the printable version lives there too.</p>{why_door}
<div class="game"><div class="spdots" id="{S}dots"></div>
<div id="{S}body"><p>Fifteen questions. No timer, no tricks — just you and the code.</p><button class="gbtn" onclick="{S}start()">▶ Start the sample pack</button></div>
<p><span class="score" id="{S}score" role="status" aria-live="polite"></span></p></div>
<script src="retention.js"></script>
<script src="missdeck.js"></script>{why_scripts}
<script>
const {S}Q={js};
let {S}i=0,{S}sc=0,{S}streak=0,{S}doms={{}},{S}res=[],{S}picks=[],{S}fb=false,{S}lineHtml=null,{S}fed=false,{S}shots=[],{S}whyDone=false,{S}whyRes=null,{S}whyEntry=null,{S}whyBusy=false;
const {S}b=document.getElementById('{S}body'),{S}s=document.getElementById('{S}score'),{S}d=document.getElementById('{S}dots');
function {S}dots(){{{S}d.innerHTML={S}Q.map((q,j)=>'<span class="'+(j<{S}i?({S}res[j]?'ok':'no'):j==={S}i?'cur':'')+'"></span>').join('');}}
function {S}saveRun(){{try{{if({S}i<{S}Q.length)localStorage.setItem('pd_run_{slug}',JSON.stringify({{i:{S}i,picks:{S}picks,fb:{S}fb,shots:{S}shots}}));}}catch(e){{}}}}
function {S}loadRun(){{try{{const v=localStorage.getItem('pd_run_{slug}');return v?JSON.parse(v):null;}}catch(e){{return null;}}}}
function {S}clearRun(){{try{{localStorage.removeItem('pd_run_{slug}');}}catch(e){{}}}}
function {S}rebuild(){{{S}sc=0;{S}streak=0;{S}doms={{}};{S}res=[];
 {S}picks.forEach((p,j)=>{{const q={S}Q[j];if(!q)return;const right=p===q.answerIndex;{S}res[j]=right;{S}doms[q.domain]={S}doms[q.domain]||{{r:0,t:0}};{S}doms[q.domain].t++;if(right){{{S}sc++;{S}streak++;{S}doms[q.domain].r++;}}else{{{S}streak=0;}}}});}}
function {S}resume(){{const r={S}loadRun();if(!r||!r.picks||!r.picks.length){{{S}start();return;}}{S}picks=r.picks.slice(0,15);{S}shots=(r.shots||[]).slice(0,15);{S}i=Math.min(r.i||0,{S}picks.length);{S}fb=!!r.fb;{S}rebuild();
 if({S}i>={S}Q.length){{{S}end();return;}}{S}show();if({S}fb){{{S}paintFb();}}else{{{S}s.textContent='Picked up where you left off — question '+({S}i+1)+' of 15 · score '+{S}sc+'/'+{S}picks.length+'.';}}}}
function {S}start(){{{S}i=0;{S}sc=0;{S}streak=0;{S}doms={{}};{S}res=[];{S}picks=[];{S}shots=[];{S}fb=false;{S}whyDone=false;{S}whyRes=null;{S}whyEntry=null;{S}lineHtml=null;{S}fed=false;{S}clearRun();{S}s.textContent='';{S}show();}}
function {S}show(){{if({S}i>={S}Q.length){{{S}end();return;}}const q={S}Q[{S}i];
 {S}b.innerHTML='<p><b>Question '+({S}i+1)+' of 15 · '+q.domain+'</b></p><p>'+q.stem+'</p><div class="opts">'+q.options.map((o,j)=>'<button class="optbtn" onclick="{S}ans('+j+')">'+o+'</button>').join('')+'</div><div id="{S}shot"></div><div id="{S}fb" aria-live="polite"></div>';
 {S}paintShot();{S}dots();}}
function {S}ans(j){{if({S}fb||{S}whyBusy)return;{S}picks[{S}i]=j;{S}b.querySelectorAll('.optbtn').forEach((b,k)=>{{b.classList.toggle('picked',k===j);}});
 /* Call Your Shot (Gold W2): the pick no longer reveals on its own —
    the one-tap mark ({S}shot) commits it and the reveal lands with
    the mark. If the miss-deck module failed to load there is no
    control to tap, so the item commits straight through, exactly
    as it behaved before the mark existed. */
 if(typeof PDMiss==="undefined"){{{S}commit();return;}}{S}paintShot();{S}saveRun();}}
function {S}shot(v){{if({S}fb||{S}whyBusy)return;{S}shots[{S}i]=v;{S}commit();}}
function {S}commit(){{if({S}fb||{S}picks[{S}i]==null)return;
 /* Why Round (Gold W3, NGR-04): when the item carries why-data, the why
    step runs after the answer commit (and the shot commit that called
    us) and BEFORE any reveal; the reveal below then lands exactly as it
    always did, with the why readout appended in paintFb. Items without
    why-data — and every page that never loads the engine — pass straight
    through, byte-equivalent to before. Mid-why state is not saved: the
    run record keeps the host convention (picks/shots/fb only). */
 if(!{S}whyDone&&typeof PDWhyRound!=="undefined"){{const _we=PDWhyRound.forQuestion({S}Q[{S}i]);if(_we){{{S}whyDone=true;{S}whyBusy=true;{S}whyEntry=_we;PDWhyRound.runFlow(document.getElementById('{S}fb'),_we,function(_wr){{{S}whyRes=_wr;{S}whyBusy=false;{S}commit();}});return;}}}}
 const q={S}Q[{S}i];const j={S}picks[{S}i];const right=j===q.answerIndex;{S}res[{S}i]=right;{S}fb=true;
 {S}doms[q.domain]={S}doms[q.domain]||{{r:0,t:0}};{S}doms[q.domain].t++;if(right){{{S}sc++;{S}streak++;{S}doms[q.domain].r++;}}else{{{S}streak=0;}}
 {S}paintFb();{S}saveRun();}}
function {S}paintShot(){{const el=document.getElementById('{S}shot');if(!el)return;if({S}fb||{S}picks[{S}i]==null||typeof PDMiss==="undefined"){{el.innerHTML='';return;}}el.innerHTML=PDMiss.shotHTML('{S}shot');}}
function {S}paintFb(){{const q={S}Q[{S}i];const j={S}picks[{S}i];const right=j===q.answerIndex;
 {S}b.querySelectorAll('.optbtn').forEach((b,k)=>{{b.disabled=true;if(k===q.answerIndex)b.classList.add('right');else if(k===j)b.classList.add('wrong');}});
 const fb=document.getElementById('{S}fb');const cited=q.citation&&q.citation.length>2;
 const _shEl=document.getElementById('{S}shot');if(_shEl)_shEl.innerHTML='';
 fb.innerHTML='<p style="margin-top:10px">'+(cited?'<span class="citechip">SOURCE CHECK</span> ':'')+'<b>'+(right?'Correct. ':'Not quite. ')+'</b>'+({S}shots[{S}i]&&typeof PDMiss!=="undefined"?'<b>You said: '+PDMiss.shotLabel({S}shots[{S}i])+'.</b> ':'')+q.why+(cited&&!q.why.includes('§')?' <i>('+q.citation+')</i>':'')+'</p>'+({S}whyRes&&typeof PDWhyRound!=="undefined"?PDWhyRound.readoutHTML({S}whyEntry,{S}whyRes):'')+'<p><button class="gbtn" onclick="{S}next()">'+({S}i===14?'See my results':'Next question')+' →</button></p>';
 {S}s.textContent='Score: '+{S}sc+'/'+({S}i+1)+({S}streak>=3?' · 🔥 '+{S}streak+' in a row':'');{S}dots();}}
function {S}next(){{{S}i++;{S}fb=false;{S}whyDone=false;{S}whyRes=null;{S}whyEntry=null;{S}saveRun();{S}show();}}
function {S}sv(btn){{{S}saveDiag();{S}end();}}
function {S}upd(btn){{{S}saveDiag();{S}end();}}
function {S}saveDiag(){{try{{const srt=Object.keys({S}doms).slice().sort((a,b)=>({S}doms[b].r/{S}doms[b].t)-({S}doms[a].r/{S}doms[a].t));
 const minR={S}doms[srt[srt.length-1]].r/{S}doms[srt[srt.length-1]].t;
 const weak=minR>=1?null:srt[srt.length-1];
 localStorage.setItem('pd_lib_{slug}','1');
 localStorage.setItem('pd_diag_{slug}',JSON.stringify({{score:{S}sc,total:15,doms:{S}doms,weak:weak,date:new Date().toLocaleDateString('en-US',{{month:'short',day:'numeric',year:'numeric'}})}}));}}catch(e){{}}}}
function {S}diag(){{try{{const v=localStorage.getItem('pd_diag_{slug}');return v?JSON.parse(v):null;}}catch(e){{return null;}}}}
function {S}end(){{{S}clearRun();const rows=Object.keys({S}doms).map(d=>'<p>'+d+': <b>'+{S}doms[d].r+' / '+{S}doms[d].t+'</b></p>').join('');
 const verdict={S}sc>=13?'Exam pace — this is what ready feels like.':{S}sc>=10?'Close. The breakdown below is your study map.':{S}sc>=6?'Solid reps. The full guide builds from exactly here.':'Everyone starts somewhere — now you have seen the terrain, and the breakdown shows where to dig in.';
 const srt=Object.keys({S}doms).slice().sort((a,b)=>({S}doms[b].r/{S}doms[b].t)-({S}doms[a].r/{S}doms[a].t));
 const strong=srt[0], weak=srt[srt.length-1];
 const minR={S}doms[weak].r/{S}doms[weak].t;
 const lowDoms=srt.filter(d=>({S}doms[d].r/{S}doms[d].t)===minR);
 const perfect=minR>=1;
 const weakLine=perfect?'<p>No weak domain in this sample — every domain came back at 100%.</p>':(lowDoms.length>1?'<p>Lowest domains, level: <b>'+lowDoms.join('</b> and <b>')+'</b> — that is where the next study hour goes.</p>':'<p>Weakest domain: <b>'+weak+'</b> — that is where the next study hour goes.</p>');
 const fixCta=perfect?'':'<p><a class="btn" href="buy.html?item={slug}-guide">Fix '+weak+': get the {PN} Study Guide — $59</a></p>';
 const saved={S}diag();
 const pct15=Math.round({S}sc/15*100);
 const rdDoms=Object.keys({S}doms).map(d=>({{domain:d,correct:{S}doms[d].r,total:{S}doms[d].t,pct:{S}doms[d].t?Math.round({S}doms[d].r/{S}doms[d].t*100):0}})).sort((a,b)=>b.pct-a.pct);
 if({S}lineHtml===null){{{S}lineHtml=typeof PDRetention!=="undefined"?PDRetention.instructorLineHTML({S}sc*31+105):'';}}
 const readout=typeof PDRetention!=="undefined"?'<div class="readout-head">'+PDRetention.ringSVG(pct15,'__ACCENT__','this sample')+'<div>'+{S}lineHtml+'</div></div>':'';
 let reportRows, saveBlock;
 if(saved){{ reportRows=(typeof PDRetention!=="undefined"?PDRetention.barsHTML(rdDoms):rows)+weakLine+fixCta;
   saveBlock='<p>✓ <b>Desk Check report saved to your library</b> — '+saved.date+'. <button class="gbtn" onclick="{S}upd(this)" type="button">Update it with this run</button></p>'; }}
 else {{ reportRows='<p>Strongest domain: <b>'+strong+'</b> ('+{S}doms[strong].r+' / '+{S}doms[strong].t+')</p>'+Object.keys({S}doms).filter(d=>d!==strong).map(d=>(!perfect&&lowDoms.indexOf(d)>=0)?'<p>'+(lowDoms.length>1?'Lowest domain':'Weakest domain')+': <b>'+d+'</b>: <span style="filter:blur(4px)" aria-hidden="true">'+{S}doms[d].r+' / '+{S}doms[d].t+'</span></p>':'<p style="filter:blur(4px)" aria-hidden="true">'+d+': '+{S}doms[d].r+' / '+{S}doms[d].t+'</p>').join('')+(perfect?'<p>No weak domain in this sample — every domain came back at 100%.</p>':'')+'<p style="color:var(--slate)">The full per-domain report — every score, and where to study next — saves to your library with a free account.</p>'+fixCta;
   saveBlock='<p><button class="gbtn" onclick="{S}sv(this)" type="button">💾 Save my full diagnostic report to my library — free</button> <span style="color:var(--slate)">Free account, no card. Saves the report and the pack.</span></p>'; }}
 /* Panel Gate F1/F2 (Oct 18, 2026): the anchor tail no longer sits
    inside the report HTML — it is appended AFTER the interpretation
    block and the Run Autopsy (end of this function), so the block
    renders directly under the report rows, above the anchors, and
    immediately before the autopsy. F1: the generic Guide button is
    retired on non-perfect runs — the Fix CTA in the report is the
    screen's one Guide door there (the panel read the pair as the
    same $59 asked twice, and two seats misread them as two
    products). On a perfect run there is no Fix CTA, so the generic
    Guide button stays as the door. The System button is untouched
    in every state. */
 const guideBtn=perfect?'<p><a class="btn" href="buy.html?item={slug}-guide">Buy the {PN} Guide — $59</a></p>':'';
 const anchorTail='<p>🔥 One question a day keeps the streak — the next <a href="qotd.html">Daily Size-Up</a> comes from a different desk. That mix is the job.</p>'+guideBtn+'<p><a class="btn" href="buy.html?item={slug}-system">Buy the {PN} Exam System — $99</a></p><p><button class="gbtn" onclick="{S}start()">↻ Play it again</button></p>';
 {S}b.innerHTML='<p><b>📊 Your diagnostic report — the Desk Check verdict</b></p><p><b>Sample complete: '+{S}sc+' of 15.</b> '+verdict+'</p><p style="color:var(--slate)">A 15-question sample diagnostic — a snapshot, not a prediction.</p>'+readout+reportRows+saveBlock;
 {S}s.textContent='';{S}d.innerHTML={S}Q.map((q,j)=>'<span class="'+({S}res[j]?'ok':'no')+'"></span>').join('');if(typeof PDRetention!=="undefined")PDRetention.mountReadout({S}b);
 /* IBS-5 + GF-2 + COMP2-2 (Oct 18, 2026): every miss feeds the Due at
    the Desk miss pile automatically, and the Run Autopsy renders here —
    full when the report is saved, domain-level before (GF-2 tier line).
    Samples are untimed: classification signals are the desk type
    (open-book for fi1/fi2/cfi) and the question's own citation. */
 if(typeof PDMiss!=="undefined"){{const _mq=[];{S}Q.forEach((q,j)=>{{if({S}res[j]===false)_mq.push(j);}});
  /* COMP2-4 half 1 (Oct 18, 2026): the score-interpretation block —
     the score read against the published standard, immediately
     before the autopsy. Renders on EVERY finished sample (a perfect
     run has no autopsy but still gets its read); the save-gate is
     the autopsy's own: full when a report is saved, weakest-named-
     only before. Panel Gate F1/F2 (Oct 18, 2026): the block renders
     directly under the report rows — the anchor tail (QOTD line,
     System button, Play Again, and on perfect runs the Guide
     button) now appends after the autopsy. On non-perfect runs the
     block names the report's Fix button as the door for the weakest
     domain — true in that state because F1 retired the duplicate
     generic Guide button; on perfect runs the block names no door
     and the generic Guide button below is the screen's Guide door. */
  const _interpDoms=Object.keys({S}doms).map(d=>({{domain:d,correct:{S}doms[d].r,total:{S}doms[d].t}}));
  {S}b.insertAdjacentHTML('beforeend',PDMiss.interpretationHTML({{score:{S}sc,total:15,domains:_interpDoms,kind:'sample',full:!!saved,guideName:'{PN} Study Guide'}}));
  if(_mq.length){{const _open=('{slug}'==='fi1'||'{slug}'==='fi2'); // M-2 segregation scoping (Oct 18, 2026): the Lookup Racer's content shelf is the ICC IFC/IBC lookup set — its fix-pointer fires ONLY for fi1/fi2. CFI is excluded until the rank-23 CFI (1030) re-base gives it its own shelf; never by flag coincidence.
   const _items=_mq.map(j=>{{const q={S}Q[j];const cls=PDMiss.classify({{answered:true,dwellSec:null}},{{timed:false,paceBudgetSec:null,openBook:_open,hasCitation:!!(q.citation&&q.citation.length>2)}});
    return {{cert:'{slug}',qid:'sample:{slug}:'+j,stem:q.stem,options:q.options,answerIndex:q.answerIndex,why:q.why,citation:q.citation||null,domain:q.domain,cls:cls,shot:{S}shots[j]||null,yourAnswer:{S}picks[j]!=null?q.options[{S}picks[j]]:null,correctAnswer:q.options[q.answerIndex]}};}});
   if(!{S}fed){{{S}fed=true;PDMiss.addMisses(_items,PDMiss.localDay());}}
   const _weakA=perfect?null:weak;
   const _fixesA=PDMiss.fixesFor(_items,{{pacing:null,lookup:_open?{{href:'games.html#racer',label:'Open Lookup Racer'}}:null,deck:{{href:'flashcards.html#missdesk',label:'Review the due misses'}}}},_weakA);
   const _dateA=new Date().toLocaleDateString('en-US',{{month:'short',day:'numeric',year:'numeric'}});
   const _snapA={{certName:'{PN}',runLabel:'Free sample diagnostic',dateStr:_dateA,score:{S}sc,total:15,weakestDomain:_weakA,misses:_items.map(it=>({{stem:it.stem,domain:it.domain,cls:it.cls,yourAnswer:it.yourAnswer,correctAnswer:it.correctAnswer,why:it.why,citation:it.citation,shot:it.shot||null}})),fixes:_fixesA}};
   PDMiss.saveSnapshot('{slug}',_snapA);
   {S}b.insertAdjacentHTML('beforeend',PDMiss.autopsyHTML({{certName:'{PN}',runLabel:'Free sample diagnostic',dateStr:_dateA,score:{S}sc,total:15,misses:_snapA.misses,fixes:_fixesA,full:!!saved,tutorHref:'../app/tutor.html'}}));
   const _tb={S}b.querySelector('[data-autopsy-tutor]');if(_tb)_tb.addEventListener('click',()=>PDMiss.seedTutor('{slug}',PDMiss.tutorSeedText(_snapA)));
  }}}}
 /* Panel Gate F2 (Oct 18, 2026): the anchor tail lands last — below
    the interpretation block and the Run Autopsy — in every render
    state, PDMiss present or not. */
 {S}b.insertAdjacentHTML('beforeend',anchorTail);
 /* Taste-Cutoff Pattern (Oct 18, 2026): the visitor's artifact — the
    report, the interpretation block, the Run Autopsy — renders in full
    first; the invitation is the end screen's final element, in the founder's words. Visitor state only: a saved report is this surface's member
    state, and its screen carries no invitation. */
 if(!saved){{ {S}b.insertAdjacentHTML('beforeend','<p class="taste-invite"><b>Like it? Sign up to become a member and join the team.</b> <a class="btn" href="profile.html">Join free</a></p>'); }} }}
(function(){{const r={S}loadRun();if(!r||!r.picks||!r.picks.length)return;
 {S}b.innerHTML='<p><b>⏸ You left a sample run in progress</b> — '+r.picks.length+' of 15 answered. Your place is saved on this device.</p><p><button class="gbtn" onclick="{S}resume()">▶ Pick up where I left off</button> <button class="gbtn" onclick="{S}start()">↻ Start over</button></p>';}})();
</script></section>'''
    if slug == 'emt':
        _sp = _sp.replace('each with the why and its code citation', 'each with the why and the guideline behind it').replace('just you and the code.', 'just you and the patient in front of you.')
    if slug == 'ff1':
        _sp = _sp.replace('each with the why and its code citation', 'each with the why and the standard behind it').replace('just you and the code.', 'just you and the standard.')
    if slug == 'ff2':
        _sp = _sp.replace('each with the why and its code citation', 'each with the why and the standard behind it').replace('just you and the code.', 'just you and the standard.')
    if slug == 'cfi':
        _sp = _sp.replace('15 questions drawn from every domain of the bank', '15 questions drawn from every domain of the CFI-I bank — the closed program\'s blueprint, for candidates already in it and for retesters').replace('each with the why and its code citation', 'each with the why and the standard behind it')
    _accents = {'fi2': '#B3271E', 'fi1': '#E4572E', 'cfi': '#2563EB', 'ff1': '#E39B2D', 'ff2': '#3E5C7A', 'emt': '#0E7C7B'}
    _sp = _sp.replace('__ACCENT__', _accents.get(slug, '#B3271E'))
    return _sp


TIPS = {
 'ff1': 'Set the ladder at 75 degrees: base out about a quarter of the working length — roughly 6 feet for a 24-foot ladder. Too flat slides, too steep tips.',
 'emt': 'Chest pain with a systolic under ~90–100? Hold the nitro, transport promptly, and consult medical control. Aspirin is the time-critical move; nitro with a low BP makes it worse.',
 'ff2': 'Friction loss climbs with the square of the flow: double the GPM and you get roughly four times the loss in the same line. When the line feels dead, check the math before the nozzle.',
 'fi1': "Two extinguisher duties, two clocks: the owner's documented monthly visual check, and certified annual maintenance. Current tags with five missing months of initials is still a violation (75 ft max travel for Class A).",
 'fi2': "Hot work ends, the fire watch doesn't — it stays 30 more minutes (2021 IFC §3504.2.1). And in the warehouse: storage 18 inches below sprinkler deflectors, every aisle, every time.",
 'cfi': '13 builds it, 25 maintains it. Design and installation questions live in NFPA 13; inspection, testing, and maintenance questions live in NFPA 25. Half of CFI prep is knowing which book the question is in.',
}
for c in CERTS:
    facts = ''.join(f'<span>{f}</span>' for f in c['facts'])
    cards = ''.join(f'<div class="card"><h3>{t}</h3><p>{b}</p></div>' for (t, b) in c['cards'])
    others = ' · '.join(f'<a href="{o["slug"]}.html">{o["name"]}</a>' for o in CERTS if o['slug'] != c['slug'])
    tip_html = f'<section><h2>💡 A free {c["name"]} tip</h2><div class="card"><p>{TIPS[c["slug"]]}</p><p style="color:var(--slate)">One useful thing, free — that\u2019s the deal here. More like it in <a href="../app/library.html">the free tips library</a>, plus a new Tip of the Week. Create a free account and your saved packs and starter materials live in <a href="profile.html">your library</a>.</p></div></section>'
    body_html = BODY.replace('__EMOJI__', c['emoji']).replace('__PRODNAME__', c.get('prodname', c['name'])).replace('__NAME__', c['name']).replace('__PRODH2__', c.get('prodh2', c['name'] + ' — products')).replace('__TAG__', c['tag']).replace('__FACTS__', facts).replace('__PATHFIT__', PATHFIT[c['slug']]).replace('__PRODNOTE__', PRODNOTE.get(c['slug'], '')).replace('__TOPBANNER__', scope_banner(c, top=True)).replace('__PRODBANNER__', scope_banner(c)).replace('__ABOUT__', c['about']).replace('__CARDS__', cards).replace('__BOOKSECTION__', book_html(c)).replace('__PRACTICALS__', PRACTICALS[c['slug']]).replace('__LABSEC__', LABSEC.get(c['slug'], '')).replace('__TUTORSEC__', TUTORSEC).replace('__SHORTSEC__', SHORTSEC).replace('__PLUSSEC__', PLUSSEC_BY_SLUG.get(c['slug'], PLUSSEC_DEFAULT)).replace('__GROWTH__', GROWTH.get(c['slug'], '')).replace('__REVIEW__', REVIEWS.get(c['slug'], '')).replace('__ORPHANNOTE__', ORPHAN_NOTE.get(c['slug'], '')).replace('__NEXTPATH__', nextpath_html(c)).replace('__GQUAL__', ' (the CFI-I reference shelf)' if c['slug'] == 'cfi' else '').replace('__GAME__', c['game']).replace('__QJSON__', qjson(QUESTIONS[c['slug']])).replace('__SLUG__', c['slug']).replace('__OTHERS__', others).replace('__SPSECTION__', sp_section(c)).replace('__TIPSECTION__', tip_html).replace('__SAMPLEREPORT__', _report_html(c['slug'], 'cert')).replace('__SAMPLEAUTOPSY__', _autopsy_html(c['slug'])).replace('__ACCURACY__', accuracy_block(c)).replace('__EDITIONTAB__', edition_tab_html(c)).replace('__KITCARD__', KITCARDS.get(c['slug'], ''))
    html = HEAD.format(title=c['name'], desc=c['tag'], logo=LOGO, logo_c=LOGO_C, chip=CHIP, career=CAREER, nav=NAV, promo=PROMO, tabs=TABS, certbar=CERTBAR, skip=SKIP, jsonld=course_jsonld(c)) + body_html
    html = mark_current(html, c['slug'] + '.html')
    open(SITE + c['slug'] + '.html', 'w').write(html)
    print('wrote', c['slug'] + '.html', len(html))

# ---- Question of the Day page: ONE daily question, any certification (Eric, Oct 16) ----
desks = ''.join(f"""<div class="card acc-{c['slug']}"><span class="status">{c['org']}</span><h3>{c['emoji']} {c['name']}</h3><p style="margin-top:10px"><a href="{c['slug']}.html">Open the {c['name']} desk →</a></p></div>\n""" for c in CERTS)
qotd = HEAD.format(title='The Daily Size-Up', desc='One practice question a day for the whole Desk, drawn from any certification bank: Firefighter I & II, NREMT EMT, ICC Fire Inspector I & II, NFPA CFI.', logo=LOGO, logo_c=LOGO_C, chip=CHIP, career=CAREER, nav=NAV, promo=PROMO, tabs=TABS, certbar=CERTBAR, skip=SKIP, jsonld='') + f"""
<section><h1>❓ The Daily Size-Up</h1>
<p style="max-width:680px;color:var(--slate)">One question a day for the whole Desk — drawn from any certification's bank, and the same question everywhere you open the Desk today. Inspectors get firefighter days, firefighters get inspector days: that mix is the job. Every question is an original from the Desk's banks, with the why and the citation when you answer. And this is the product, inspectable before you spend a cent: an original question, the full explanation, the code section — the same standard as every paid bank.</p>
<div class="qotd" style="margin-top:20px"><div id="qotd-main"></div></div>
<div data-lock="plus" style="margin-top:26px"><h3>📚 Missed a day? The archive has it</h3><div class="live"><p style="color:var(--slate)">Every past Daily Size-Up — question, answer, explanation, and citation — is filed in the <a href="qotd-archive.html">Size-Up Archive</a>, a PLUS member shelf. Miss a day and it is never lost.</p></div></div>
</section>
<section><h2>Pick your desk</h2>
<div class="cards" style="margin-top:20px">{desks}</div>
</section>
""" + "</main>" + FOOTER + """
<script src="qotd-pool.js"></script>
<script>pdRenderQOTD(document.getElementById('qotd-main'));</script>
<script>if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}</script></body></html>
"""
open(SITE + 'qotd.html', 'w').write(mark_current(qotd, 'qotd.html'))
print('wrote qotd.html', len(qotd))

# ---- QOTD Archive (PLUS shelf): past questions with answers, baked daily ----
arch = HEAD.format(title='Size-Up Archive — PLUS', desc='Every past Daily Size-Up from The Prevention Desk, with answers, explanations, and citations. A Prevention Desk PLUS member shelf.', logo=LOGO, logo_c=LOGO_C, chip=CHIP, career=CAREER, nav=NAV, promo=PROMO, tabs=TABS, certbar=CERTBAR, skip=SKIP, jsonld='') + """
<section><h1>📚 Size-Up Archive</h1>
<p style="max-width:680px;color:var(--slate)">The paid members' shelf for past Daily Size-Ups: every question the Desk has served, newest first, each with its answer, the explanation, and its source citation. Study them like flashcards — they are the same banks the exams draw on. The most recent 90 days are filed here. The archive begins October 16, 2026 — the first day of the one-question system; there are no earlier entries, and the Desk does not backdate.</p>
<div id="archfilter" style="margin-top:16px;display:flex;gap:8px;flex-wrap:wrap"><button class="gbtn" data-f="all" aria-pressed="true" onclick="archFilter(\'all\',this)">All desks</button><button class="gbtn alt" aria-pressed="false" data-f="ff1" onclick="archFilter(\'ff1\',this)">🚒 Firefighter I</button><button class="gbtn alt" aria-pressed="false" data-f="emt" onclick="archFilter(\'emt\',this)">🚑 EMT</button><button class="gbtn alt" aria-pressed="false" data-f="ff2" onclick="archFilter(\'ff2\',this)">🧑‍🚒 Firefighter II</button><button class="gbtn alt" aria-pressed="false" data-f="fi1" onclick="archFilter(\'fi1\',this)">🔰 Inspector I</button><button class="gbtn alt" aria-pressed="false" data-f="fi2" onclick="archFilter(\'fi2\',this)">🏆 Inspector II</button><button class="gbtn alt" aria-pressed="false" data-f="cfi" onclick="archFilter(\'cfi\',this)">📏 NFPA CFI-I</button></div>
<div class="cards" style="margin-top:20px" id="archcards">
""" + _qotd.archive_entries_html() + """
</div>
<p style="margin-top:18px;color:var(--slate)">Today's question is on the <a href="qotd.html">The Daily Size-Up</a> page — it joins this archive tomorrow.</p>
</section>
""" + "</main>" + FOOTER + """
<script>if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}</script></body></html>
"""
arch = arch.replace('</body>', '<script>function archFilter(f,b){document.querySelectorAll("#archfilter [data-f]").forEach(function(x){x.classList.toggle("alt",x!==b);x.setAttribute("aria-pressed",x===b?"true":"false");});document.querySelectorAll("#archcards .card").forEach(function(c){c.style.display=(f==="all"||c.classList.contains("acc-"+f))?"":"none";});}</script></body>')
open(SITE + 'qotd-archive.html', 'w').write(arch)
print('wrote qotd-archive.html', len(arch))
