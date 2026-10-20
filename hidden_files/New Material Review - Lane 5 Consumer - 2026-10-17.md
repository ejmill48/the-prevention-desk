# New Material Review — Lane 5: Consumer Panel (Round 2)

**Date:** 2026-10-17 · **Lane:** Consumer (read-only walk of the baked pages) · **Surfaces walked:** `~/workspace/tmp-build/views/visitor/` (index, products, ff1, ff2, fi1, fi2, cfi, emt, hazmat-awareness, hazmat-operations) and `views/app/` (index, pricing, library) · **Design doc judged cold for Task 5:** `files/Career and Wellbeing Sections - IA and Content Design - 2026-10-17.md`

**Method:** Each persona walked cold, phone-first where that is their reality. Verdicts are PASS / HESITATE / FAIL per task. Every verdict quotes the actual baked text/structure it rests on. No edits were made; this file is the only write.

**Personas:**
- **A — Rural volunteer firefighter, 19.** Wants FF-I. Studies on a phone between calls. Little money.
- **B — Academy cadet, 23.** In a fire academy now. Needs FF-I + HazMat for graduation. Instructor told the class to "get reps."
- **C — Night-shift warehouse worker.** Career change into the fire service, studying on breaks. Tired, low patience for confusing sites.
- **D — Incumbent inspector, 52.** Already certified, considering the NFPA Certified Fire Inspector. Skeptical, reads fine print.

---

## 0. What the new material actually is (ground truth for all verdicts)

The baked cert bar, verbatim structure from `visitor/index.html`:

> `Certifications: [Firefighter] Firefighter 1 · Firefighter 2 | [Fire Inspector] NFPA Certified Fire Inspector · ICC Fire Inspector 1 · ICC Fire Inspector 2 | NREMT / EMT | [HazMat] Hazmat Awareness · Hazmat Operations`

Note the asymmetry baked in: Firefighter, Fire Inspector and HazMat are labelled groups (`cb-tab` + links); **NREMT / EMT is a bare link with no group label at all** — it reads as an orphan between two groups, not as a fourth tab of equal weight.

The baked Pathway block, verbatim from home:

> "🗺️ The pathways — every certification, one desk — Nobody certifies once. A firefighter climbs a stack of credentials; an inspector climbs a ladder of them."
> Firefighter Pathway: "**Firefighter 1 → Firefighter 2** — Tested alongside them in the academy stack: **Hazmat Awareness** [IN DEVELOPMENT] · **Hazmat Operations** [IN DEVELOPMENT] · **NREMT EMT** — To become a firefighter you need the whole stack — FF-I, FF-II, HazMat Awareness, HazMat Operations, and EMT."
> Inspector Pathway: "**ICC Fire Inspector 1 → ICC Fire Inspector 2 → NFPA Certified Fire Inspector** — Inspector I is the prerequisite rung, Inspector II the senior ICC credential, and the NFPA Certified Fire Inspector (NFPA 1030) — written exam plus its 17-activity practicum — tops the ladder."

The baked Practicals pattern, verbatim on ff1 / emt / ff2 / hazmat-operations:

> "🧰 Practicals — the hands-on half … **IN DEVELOPMENT — Skill Sheets — in development.** The Desk is building Skill Sheets for this credential: station-by-station objectives, the evaluator's step sequence, the critical-fail traps … They ship only after the same accuracy review as our question banks. Join the Desk List and we will tell you the day they open."

---

## 1. TASK 1 — Land cold. Find YOUR certification in the four-tab bar

### A — Volunteer, 19 (FF-I): **PASS, with one hesitation**
- **Steps to find: 1 tap** once the cert bar is seen — "Firefighter 1" is the first link under the "Firefighter" tab label. No wrong turn possible.
- **Hesitation before that tap:** the page he lands on does not sound like it is for him. Title tag: *"ICC & NFPA Exam Prep for Fire Inspectors — The Prevention Desk."* Hero lede: *"Original ICC and NFPA exam prep, built by fire-service professionals…"* Primary nav runs 12 items (Home · Products · Free Sample Pack · Members · Play & Practice · Glossary · Prevention Updates · **Inspector Advice** · Code Calculators · FAQ · About · Contact) *above* the cert bar, plus an app-promo banner above that. On a phone between calls he scrolls past an inspector-branded header to reach the one row that contains him. He finds it — but his first 3 seconds say "inspector site."
- Naming wobble: the bar says "Firefighter **1**" while every page body says "Firefighter **I**." Minor, but a 19-year-old checking "is this the same thing?" loses a beat.

### B — Cadet, 23 (FF-I + HazMat): **PASS for FF-I / HESITATE for HazMat**
- FF-I: same 1-tap pass as A.
- HazMat: **not where he first expected it.** His academy files HazMat *inside* the firefighter stack ("FF-I + HazMat for graduation"), so his first scan is inside the Firefighter group — where HazMat is not. It is its own fourth tab. Once seen, a separate HazMat tab is arguably *clearer*, and the Pathway block reconciles it ("Tested alongside them in the academy stack"), but that reconciliation is halfway down the home page, not at the bar. Expectation ≠ placement = a hesitation, not a failure.
- Second hesitation: both HazMat links in the Pathway carry the badge **"IN DEVELOPMENT"** — his graduation requirement is visibly the unfinished part of the site (see Task 3).

### C — Warehouse worker, nights (FF-I, career change): **HESITATE**
- He can find FF-I, but it costs him the most steps of anyone because fatigue + chrome density compound: app banner → 12-item primary nav → utility row (Products · QOTD · Get the App · My Profile) → cert bar → *then* content — and on mobile a sticky "Try a free sample / Join free" bar and a 4-item bottom nav compete at the foot. Nothing is mislabelled; there is just a lot of *site* before there is any *help*.
- What saves him: the home card *"🚒 Headed to the academy? Written exams are where cadets fall behind."* speaks his exact situation in plain language. If he lands mid-page from search, he recovers fast. If he lands at the top, tired, he has to work for it.

### D — Incumbent inspector, 52 (NFPA CFI): **PASS to find / FAIL on what finding it promises**
- **Findability: clean pass.** "NFPA Certified Fire Inspector" is the **first** link inside the Fire Inspector group. The app pricing page makes the intent explicit: *"Tab 2 · Fire Inspector — NFPA Certified Fire Inspector — listed first at this tab."*
- **Does first placement feel right?** To him, yes as a *destination* ("tops the ladder" in the Pathway) — it reads as the flagship, which flatters an incumbent. But it inverts the ladder he knows: the Pathway itself says *"Inspector I is the prerequisite rung."* Listing the top rung first in the bar while teaching "start at I" in the Pathway is a small contradiction a fine-print reader notices.
- **The fail is downstream (see Friction #1):** the home "Pick your track" card he can buy from still describes the *closed* program — *"100 questions · 4 hours · open book · plus a 17-activity practicum. Blueprint: administration 25% · systems 30% · hazardous materials 15% · occupancy & life safety 30%"* with **"Buy the NFPA Certified Fire Inspector Guide — $59"** buttons — while `cfi.html` itself says the current credential is *"72 questions in 3 hours, open book … plus a 17-activity practicum (4 administration, 2 legal, 8 field inspection, 3 plan review) … Application and exam fee: $499"* and *"NFPA closed CFI-I to new applications on June 30, 2026 … our CFI (1030) prep is in build."* He finds his cert in 1 tap, then finds two different exams depending on which card he trusted. For this persona, that is the walk's biggest trust event.

---

## 2. TASK 2 — Read the Pathway map for your ladder

### A — Volunteer: **HESITATE — motivating sentence, expensive-looking whole**
- Motivating: *"Pass one rung here and the next rung is the same library, the same CODE CHECK system, the same Desk Check standard."* One home for everything is exactly what a volunteer with no training officer wants to hear.
- Overwhelming: the same block tells him *"To become a firefighter you need the whole stack — FF-I, FF-II, HazMat Awareness, HazMat Operations, and EMT"* — five credentials, two of them IN DEVELOPMENT — and the Products page re-draws it as a single 6-rung ladder (*"Rung 1 Firefighter I · Rung 2 NREMT EMT · Rung 3 Firefighter II · Rung 4 ICC Fire Inspector I · Rung 5 ICC Fire Inspector II · Rung 6 NFPA Certified Fire Inspector"*) ending at *"All-Access Pass $499 — Every packet on the shelf … list $948."* On little money, the journey reads as a $499 wall with $59/$99 tolls, even though the honest per-step advice exists elsewhere on Products (*"Most buyers need one packet, not the whole shelf"*). That reassurance is **not on the Pathway itself**.
- **Does it tell him what to do FIRST?** Half. FF-I first is unambiguous. What "first" means in money terms — *free sample first, one packet only* — is not said in the Pathway block.

### B — Cadet: **HESITATE — matches academy reality in content, not in shape**
- **Match:** Yes on inventory — FF-I, HazMat Awareness, HazMat Operations and EMT are exactly his academy's concurrent stack, and the Pathway's *"Tested alongside them in the academy stack"* is the single most reality-aware sentence in the new material. The FF-I page reinforces it: *"Area 12 — Hazardous Materials Awareness Interface"* appears in its own Desk Check breakdown.
- **Mismatch:** The *shape* is a ladder (FF1 → FF2, with the rest "alongside"), but his reality is *simultaneous* — HazMat is not a later rung or a side dish, it is a graduation gate running in parallel *now*. And the two HazMat rungs in his gate are the two marked IN DEVELOPMENT. The map describes his world correctly and then tells him the part he needs this semester isn't built.
- **First step:** clear for FF-I (start the free sample on the desk). Not clear for HazMat — there is no first step, only a mailing list (Task 3).

### C — Warehouse worker: **HESITATE — achievable in words, daunting in arithmetic**
- He is the persona the Pathway should convert: he has no academy yet, so *"The door is an approved academy, a college fire program, or a department hiring process. Enrollment is how you enter the pipeline"* (ff1 "Book your exam" block) is genuinely the most useful paragraph on the site for him — it answers "where do I even start?" honestly: *"There is no booking link for this one — and that is the truth, not a gap on this page."*
- But the Pathway + Products arithmetic he meets in the same sitting — 5-cert stack, 6-rung ladder, bundles from $82, Career Track $187, All-Access $499, PLUS $39/$65/$89 — reads, at 3 a.m. on a break, as "this career costs a lot before it pays anything." Nothing in the Pathway block sequences *time* either: no "you do not buy these all at once / EMT comes with your program" pacing. Achievable? Yes, if he already believes it. The map alone does not make him believe it.

### D — Inspector: **PASS — the one ladder that works exactly as drawn**
- *"ICC Fire Inspector 1 → ICC Fire Inspector 2 → NFPA Certified Fire Inspector"* with *"Inspector I is the prerequisite rung, Inspector II the senior ICC credential"* matches how he lived it. The CFI page's own pathway footer agrees: *"Newer inspectors start lower on the same ladder: ICC Fire Inspector 1 → ICC Fire Inspector 2 → this desk."*
- His reservation is not the ladder, it is the top rung's labelling (Task 1): the ladder tops out at a credential whose *current* prep, by the Desk's own page, does not exist yet — *"In build: prep for the current CFI (1030) exam — join the Desk List."* A ladder to a desk that is "in build" feels, to a skeptic, like a funnel to a mailing list wearing a ladder's clothes.

---

## 3. TASK 3 — HazMat Awareness page (B + C primarily; A/D noted)

Page evidence (`hazmat-awareness.html`), the genuinely useful-today content:

> "Hazmat Awareness is the recognition level … their job is the disciplined first five minutes: recognize that a HazMat problem exists, identify what it is from a safe distance (placards, labels, shipping papers, and the DOT Emergency Response Guidebook — the ERG), protect themselves and isolate the area, and call for the responders trained to go closer."
> "🗓️ How certification works — There is no national HazMat ticket to book — and that is the truth, not a gap on this page. HazMat Awareness is taught and certified through your academy, your department, or your state's fire training system, usually inside the Firefighter I pipeline…"
> "🧰 Practicals — Awareness is the knowledge level … its evaluation is recognition- and decision-based — read the placard, find the ERG guide, choose the protective action — rather than hands-on skills stations."

And the in-development block:

> "🚧 This desk is in development — There is nothing to buy here yet, on purpose. Join the Desk List — free — for the launch notice. Desk List members hear first when this desk opens, and the free Question of the Day covers the live desks in the meantime."

### B — Cadet: **HESITATE (served as a reader, brushed off as a student)**
- **Served:** The process explanation is real value *today* — NFPA 470 Chapter 5 named, the "first five minutes" framing, ERG-centred, and the honest "no national ticket" block tells him his academy *is* the certifier, which his instructor would endorse. The Practicals paragraph correctly tells him Awareness has no skills stations — that alone prevents a category error.
- **Brushed off:** His instructor sent him to *"get reps."* This page offers **zero reps**: no sample questions, no ERG drill, no flashcards — despite the page itself saying the desk will be *"heavy ERG reps — finding the right guide page fast is the Awareness skill."* The one exercisable skill the page names is the one thing he cannot practise here. QOTD "covers the live desks in the meantime" is not a substitute; HazMat is not a live desk.
- **Desk List ask — would he join?** The ask is *clear* (free, email only — home confirms *"An email address is the whole price"*) and *honest* ("nothing to buy here yet, on purpose" earns trust). But it has **no date, no waitlist position, no "what you get while you wait."** For a graduation deadline this semester, "we will tell you the day it opens" is a maybe he cannot plan around. He joins — it costs nothing — with low expectation it helps him graduate.

### C — Warehouse worker: **FAIL-to-HESITATE (polite dead end)**
- Everything B found, amplified by fatigue and no academy context. He is not *in* a pipeline yet, so "your training officer has the next scheduled Awareness course" (Operations page) / "scheduled for you as part of the recruit stack" assumes a life he doesn't have yet. For him the page explains a credential he cannot start, for a job he does not hold, and offers an email signup as the only action. He will not join a list for an undated product at 3 a.m.; he will close the tab and remember the site as "not ready." The honesty is respected; the usefulness *today* is one good explainer page and nothing to *do*.

### A — Volunteer (secondary): **HESITATE**
Same shape as B without the deadline: the explainer helps him understand what his department's Awareness night will cover, but there is nothing to study ahead with.

### D — Inspector (secondary): **PASS on standards, notes the pattern**
He notices HazMat Awareness is cited as *"an eligibility input for NFPA's Certified First Responder Inspector (CFRI)"* — a sophisticated, correct-feeling cross-link. He also notices this is the **second** "in development / join the list" desk in a row (Awareness, Operations, CFI-1030, Skill Sheets, practicum support) and starts counting how much of the "new material" is promises. Skeptic's tally matters for Friction #4.

---

## 4. TASK 4 — Practicals section on your cert page: "What does the hands-on test actually look like for me?"

### D / FI-I & FI-II — **PASS (the best Practicals writing on the site)**
> FI-I: "🧰 Practicals — read this first — **ICC Fire Inspector I has no practical exam.** Exam 66 is a written, open-book exam only — nobody will watch you inspect anything on test day, and **any prep that sells you an 'Exam 66 practical' is selling a thing that does not exist.**"
> FI-II: same structure for Exam 67, redirecting to *"Job-skills practice: Spot the Violation … practice for the job, not for an exam station."*

Plain language, answers the question by *removing* a false fear, and inoculates against competitors. This is the standard the other desks should be judged against.

### D / CFI — **PASS on structure, HESITATE on help**
> "🧰 Practicals — the 17-activity practicum — The current NFPA Certified Fire Inspector (CFI, NFPA 1030) … requires a 17-activity practicum — **4 administration, 2 legal, 8 field inspection, and 3 plan review activities** — completed inside a 12-month window."

The breakdown, the window, the $499 fee, the Prometric detail elsewhere on the page — this *does* tell him what the hands-on half looks like. Hesitation: the actual help is again *"IN DEVELOPMENT — Practicum portfolio support … an activity-by-activity tracker … Join the Desk List for its launch."* He knows *what* it is; the Desk cannot yet help him *do* it.

### A + B / FF-I — **HESITATE (true, but generic)**
> "Firefighter I is proven in two halves: the written exam this desk drills, and a hands-on skills evaluation — the manipulative JPR skills stations your academy or state fire training system runs (**ladders, hose, search, forcible entry — performed, not described**). The written score alone does not certify you…"

True and well-phrased, but it does **not** answer the cadet's actual question — *which stations, in what order, what fails you instantly, how is it scored?* The section itself concedes this by promising exactly those things later: *"station-by-station objectives, the evaluator's step sequence, the critical-fail traps that end evaluations early, and a self-scoring rubric … [IN DEVELOPMENT]."* Today: a paragraph of reassurance where a skill sheet was promised by the section heading.

### C / EMT (his likely second cert) — **HESITATE (vaguest of the live desks)**
> "The EMT credential is proven in two halves … a hands-on skills evaluation — the hands-on skills sign-off your state-approved program completes alongside the cognitive exam — patient assessment and treatment skills, demonstrated on a patient or a manikin, not just answered."

No stations named, no mention of what a skills day feels like, and the same IN DEVELOPMENT Skill Sheets block. A career-changer with no programme yet learns the least here of any persona on any desk.

### B / HazMat — **split: Awareness PASS / Operations HESITATE**
- Awareness Practicals **passes** precisely by saying there are none (quoted in Task 3) — the line *"awareness personnel recognize, protect, and call — they do not advance on the problem"* is exam content disguised as orientation.
- Operations names real stations — *"donning and working in PPE, setting up and running decontamination, defensive product-control evolutions — scored against the NFPA 470 job performance requirements"* and *"the stations are the half that ends evaluations early when a critical step is missed"* — the most concrete skills description outside CFI, then defers all rehearsal value to the unbuilt Skill Sheets hub.

**Task 4 summary:** Practicals *explains* well everywhere and *equips* nowhere yet. Where there is no practical (ICC), it is excellent. Where there is one, the answer is "here is the shape, the tool is in development" — repeated verbatim on five desks.

---

## 5. TASK 5 — Cold test: the hub name "The Profession"

Source judged: the IA doc proposes one hub, **"The Profession"** (subtitle on the hub only: *"Getting in — and staying in"*), placed in the utility row — *"Products · **The Profession** · QOTD · Get the App · My Profile"* — housing two sections: **"Set Yourself Up for Success"** (hiring road, interviews/oral boards, resume, backgrounds, watch-outs, physical/CPAT, ride-alongs, life setup, inspector careers) and the **"Mental Health Corner"** (Help Now / 988, support systems, families, resources). The doc itself flags the risk: *"R1 — 'The Profession' reads as a seventh certification"* and *"R4 — Mental Health Corner buried in a career hub."* Its mitigations are the hub subtitle and a sitewide footer line for the Corner. **The hub is not built in the baked pages** — there is no "The Profession" link in the baked chrome — so this is a pure name/contents judgement.

### Would you know what it's for, sitting next to Products? **No persona would.**
- **A (19, volunteer):** "The Profession" sounds like *trade talk / about-the-job / maybe a blog for people already in.* He is trying to *enter* the profession; a noun that assumes he is already in it does not invite him. Might tap out of idle curiosity between calls — might equally assume it's not for recruits.
- **B (cadet):** Closest to tapping — he is professionally socialising right now and "the profession" is academy language. But what he'd expect is *etiquette/standards/career talk in general*, not the specific gold the doc puts inside (oral-board prep, resume, background packet). He would not go there *looking* for interview help; he'd look under FF-I or Products.
- **C (warehouse, tired):** **Least likely to tap.** An abstract, vaguely grand label next to concrete labels (Products = buy things, QOTD = a question, Get the App = the app) fails his 3 a.m. test: every neighbouring label says what it *does*; "The Profession" says what it *is about*, in the most general possible words. The contents he needs most in the whole new programme — *"How Fire Department Hiring Actually Works," "Watch-Outs: The Things That Quietly End Candidacies," "Set Up Your Life: The 12–24 Month Runway"* — are hidden behind the label he'd least interrogate.
- **D (inspector, 52):** Reads it as *for entrants, or as association/standards content* — either way, not for him, despite the doc intending inspectors to use its Inspector Careers page and the Corner. He is also the persona most likely to misread it as *ethics/conduct* content. He cares least, and says so.

### Who cares most / least (if they knew the contents)
- **Cares most: C, then B.** The Success section is *written for the career-changer and the cadet* — hiring road, interviews, resumes, watch-outs, life setup. The tragedy of the name is that it hides the material from exactly its audience.
- **Cares least: D** for Success (he's in, promoted past it) — **but D is a prime audience for the Mental Health Corner after 20+ years**, and *no* persona, cold, would ever guess "mental health support, 988, peer support, for families" lives inside a hub called "The Profession." The Corner's discoverability in the design rests entirely on the footer rule (*"First responder mental health resources — Mental Health Corner →" on every page*), not on the hub. That footer — not the hub name — is what will actually save the Corner, and the panel's verdict is: **keep the hub if you love it, but never let the hub be the Corner's or Success's only labelled door.** In chrome, "The Profession" needs its subtitle with it (*"The Profession — getting in & staying in"*) or a plainer label; as a bare two-word chip it is the weakest label in the row it joins.

**Task 5 verdict (all personas): HESITATE on the hub concept (one door, two siblings = sound), FAIL on the bare name as a findability device.**

---

## 6. TASK 6 — Eric's three questions, per persona, FROM the new material only

### A — Rural volunteer, 19
- **"What do you want to see?"** — *"FF-I reps I can run on my phone for free until payday"* — grounded: the FF-I desk gives him a playable *"15-question free sample pack … Finish all 15 and you get a Desk Check report"* and a 100-question bank behind $99. He wants the Skill Sheets the Practicals section promises (*"a self-scoring rubric you can rehearse against before skills day"*) — for a volunteer, skills day *is* the exam that scares him — and HazMat reps that don't exist yet.
- **"What makes you want to come back?"** — The daily loop that exists: *"❓ Question of the Day — One question a day …"* plus Today's Mission (*"about 10 minutes … a drill in the weakest Desk Check domain, and the flashcards that are due"*). A streak he can keep from the station couch. The Pathway promise — *"the same library, the same CODE CHECK system"* at the next rung — is the long-term reason.
- **"What helps you learn?"** — The Desk Check verdict in plain words: *"Sample complete: 10 of 15. Verdict: Close — one domain is dragging. Weakest: Area 6 — Hose, Water Supply & Fire Streams, 0/2 — that is where the next study hour goes"* — and every rationale carrying *"why the right answer is right — and why the others fail"* with its standard cited. Being told where the next hour goes is the whole product for a time-poor volunteer.

### B — Academy cadet, 23
- **"What do you want to see?"** — HazMat reps, full stop: the Awareness page promises *"heavy ERG reps — finding the right guide page fast"* and delivers none yet. Plus the FF-I Skill Sheets (stations, critical-fail traps) his academy skills days will grade him on. The new material *names* his two wants and dates neither.
- **"What makes you want to come back?"** — If HazMat opened, the Pathway structure would: *"Pass one rung here and the next rung is the same library"* — one account through FF-I → HazMat → EMT is a semester-long habit. Today, the FF-I sample + Desk Check by JPR area (*"Area 12 — Hazardous Materials Awareness Interface"* included) is the return hook that actually exists.
- **"What helps you learn?"** — Reps at academy level with the standard attached: *"15 questions drawn from every domain of the bank, each with the why and the standard behind it"* and timed Exam System runs *"scored by JPR area with a weak-spot report — so you know exactly what to drill next."* That is literally his instructor's instruction ("get reps") operationalised — on the FF-I desk. Not yet on HazMat.

### C — Night-shift warehouse worker
- **"What do you want to see?"** — The *"Book your exam"* honesty blocks and the (unbuilt) Success contents: how hiring actually works, what quietly ends candidacies, how to set up his life for a 12–24-month runway. Of the *baked* new material, the FF-I process block — *"There is no national Firefighter I ticket … The door is an approved academy, a college fire program, or a department hiring process"* — is the only page that treats his real first problem (he has no academy) as the problem.
- **"What makes you want to come back?"** — Small, completable, phone-sized wins on a break: the 10-minute Mission, QOTD, the 6-question track games (*"Six questions in this certification's own language"*), offline app use (*"drill lookups in a dead zone … keep the streak alive anywhere"* — a warehouse *is* a dead zone). Anything requiring him to decode a 6-rung price ladder at 3 a.m. does the opposite.
- **"What helps you learn?"** — Scenario-first, one decision at a time, with the reasoning said out loud — the EMT desk's formula (*"question, decision, move on"*) and the FF-I sample's worked mayday question with CODE CHECK. Short explanations he can finish before the break ends; the *"one useful thing, free"* tip per desk (*"Set the ladder at 75 degrees…"*) is perfectly sized for him.

### D — Incumbent inspector, 52
- **"What do you want to see?"** — The *current* CFI (1030) prep, not the closed programme's: a 72-question blueprint (*"administration 24% · legal 5% · field inspection 55% · plans review 16%"*), the 17-activity practicum broken into a trackable portfolio, and straight talk like the FI-I/FI-II Practicals blocks. He also wants the fine print to agree with itself — home card vs. desk page (Friction #1) is the kind of discrepancy that ends his visit.
- **"What makes you want to come back?"** — Precision he can verify: citations checked against current editions (*"stop work orders at §113.2, not the old §111"* on FI-II), the *"13 builds it, 25 maintains it"* class of tip, and a Desk that corrects itself in public (the CFI page's dated *"Verified Oct 17, 2026 against NFPA's program pages"* program-update box is the most trust-building block on the site for him).
- **"What helps you learn?"** — At his level, not more questions — *discrimination* training: which book, which section, why the other answers fail on a real inspection (*"every explanation tells you why the right answer is right — and why the other three would fail you on a real inspection"*), plus practicum documentation guidance. The promised portfolio support, when built, is his product; the question bank is his warm-up.

---

## 7. Ranked friction list (severity × reach, with the fix)

Severity = damage when hit (trust / task failure / abandonment). Reach = share of the four personas (and their real-world equivalents) who hit it.

| # | Friction | Severity × Reach | Evidence | Fix |
|---|---|---|---|---|
| 1 | **CFI stale-card bait-and-switch.** Home "Pick your track" + Products track sell the closed CFI-I exam (100 Q / old blueprint / Buy $59–$99) while `cfi.html` says the current CFI is 72 Q, new blueprint, prep "in build." A buyer can pay for the wrong programme's prep from the home page. | **Critical × D + all inspector traffic** | Home: *"100 questions · 4 hours … administration 25% · systems 30%…"* + Buy buttons. CFI desk: *"72 questions in 3 hours … NFPA closed CFI-I to new applications on June 30, 2026."* | Rebuild the home/Products CFI cards from the desk page's own two-shelf language ("In build: CFI 1030 — join the list · On the shelf for pipeline/retesters: CFI-I"). No Buy button on any surface without the pipeline/retester label attached. |
| 2 | **Bundle math contradiction a shopper can catch.** Products sells an "Exam Systems Bundle $135 (List $198 — save $63)" on the same page that offers *"any 2 packets $119"* build-your-own — the same two systems cost $16 *less* DIY. EMT Voucher Bundle sits at $259 against a $262 DIY sum (Guide $59 + System $99 + voucher $104), a "bundle" that saves $3. | **High × all buyers (A/C worst — least money, most counting)** | Products: *"Systems Bundle — $135"* vs *"any 2 packets $119 flat"*; *"NREMT EMT — Voucher Bundle $259."* | Price the set bundles at or below BYOB for identical contents (Systems ≤ $119; Voucher visibly below DIY), or remove the undercut set bundle. Re-check every "save $X" claim against the cheapest alternative path on the same page. |
| 3 | **HazMat is a polite dead end for the people who need it on a deadline.** Two desks, both IN DEVELOPMENT, no date, no interim reps, no ERG drill — despite the pages naming ERG speed as the core skill. Cadets/volunteers with graduation/department deadlines get an explainer + a mailing list. | **High × B + A + C (3 of 4 personas touch HazMat)** | *"There is nothing to buy here yet, on purpose. Join the Desk List — free — for the launch notice."* No sample, no drill, no date anywhere on either HazMat page. | Ship a free interim taste on the Awareness page (e.g., 5-question ERG/placard mini-drill from the live QOTD pool or a printable ERG worksheet) so the desk *does* something today; add a dated expectation ("first bank in review — Desk List hears the date first") even if the date is a month, not a day. |
| 4 | **Practicals promises more than it delivers, five times in the same words.** The identical IN DEVELOPMENT Skill Sheets block on FF-I, FF-II, EMT, HazMat Ops (+ CFI portfolio variant) teaches returning visitors that "🧰 Practicals" means "not yet." | **High × all personas** | Verbatim block quoted in §0/§4 on every skills-bearing desk. | Differentiate or shrink: on desks without sheets, cut the block to two lines (what the evaluation *is* + one honest line) and put the full promise only where a date/scope exists. Publish ONE desk's sheets first (FF-I) so the pattern has a proof. Keep the ICC "no practical exists" blocks untouched — they are the model. |
| 5 | **Two contradictory ladders.** Home/app teach *two* pathways (recruit stack with HazMat/EMT "alongside"; inspector ladder). Products teaches *one* 6-rung ladder (FF-I → EMT → FF-II → FI-I → FI-II → CFI) that implies a volunteer must climb into inspection, and prices the top at All-Access $499. | **Medium-High × A + C (cost-anxious) + B (sequence confusion)** | Home Pathway (§0) vs Products: *"The ladder — Rung 1 Firefighter I · Rung 2 NREMT EMT · Rung 3 Firefighter II · Rung 4 ICC Fire Inspector I…"* | Make Products use the same two-pathway drawing as home. If a single ladder is kept for bundles, label it "the whole shelf, in catalogue order — you only climb your own pathway." Add the existing *"Most buyers need one packet, not the whole shelf"* line *inside* the Pathway block itself. |
| 6 | **Inspector-first framing vs. the expanded audience.** Title, hero, primary nav ("Inspector Advice") and footer ("Exam prep for fire inspectors and prevention professionals") still describe the old inspector-only Desk, while the new tabs/pathways recruit firefighters, cadets and EMTs. FF/EMT visitors feel like guests on someone else's site for their first screen. | **Medium × A + B + C** | Title: *"ICC & NFPA Exam Prep for Fire Inspectors"*; footer: *"Exam prep for fire inspectors and prevention professionals."* | Retitle/re-lede to the four-tab reality (firefighters · inspectors · EMTs · HazMat) — the app H1/description already gestures wider. Keep inspector credibility in the proof strip, not the headline. |
| 7 | **"The Profession" as a bare chrome label is undiscoverable for its own contents** (Task 5). Nobody cold-guesses interviews/resume/backgrounds *or* mental-health support from those two words; its neediest audiences (C, B) are least likely to tap it. | **Medium (High for the Mental Health Corner specifically) × all** | IA doc §A2/A6 + Confusion Register R1/R4 (the doc's own flags). Mitigations in-doc: hub subtitle + X6 footer rule — neither is in the chrome label itself. | Ship the chrome item with its subtitle attached ("The Profession — getting in & staying in") or use a plainer hub label; keep the X6 footer Corner line as a *launch-blocking* requirement, and add a Success pointer from the FF-I desk / home "Start where you are" row where cadets/career-changers already look. |
| 8 | **Cert-bar asymmetry + naming drift.** NREMT/EMT has no tab label (orphan link); "Firefighter 1" (bar) vs "Firefighter I" (everywhere else); "HazMat" (bar) vs "Hazmat" (links/pages). Small, but the bar is the site's map — maps must be exact. | **Low-Medium × all, worst for C (tired scanning)** | Cert-bar structure (§0); app pricing repeats the grouping but explicitly numbers the tabs, proving a cleaner form exists. | Give EMT its own labelled group like the other three; standardise on "Firefighter I/II" and one HazMat capitalisation across bar, app and pages. |
| 9 | **Chrome crowding on mobile.** App banner + 12-item primary nav + utility tabs + cert bar + sticky sample/join bar + 4-item bottom nav = six navigation layers before/with content. Tired and one-handed users pay the tax on every page. | **Low-Medium × A + C (phone-primary)** | `visitor/index.html` header/nav structure; `bottomnav.js` (Products · QOTD · App · Profile — duplicating the utility tabs). | No new chrome (the IA doc's Profession placement respects this — hold that line); consider collapsing the primary nav behind the cert bar's priority on mobile, and merge the sticky CTA bar with the bottom nav so there is one foot, not two. |
| 10 | **Desk List ask is everywhere, value-today is thin where it matters most.** On live desks the list buys samples, games, streaks and a library — a fair trade, well explained (*"An email address is the whole price"*). On HazMat/CFI-1030/Skill Sheets it buys only a future notice, with no date — the same ask at a fraction of the value, repeated per page. | **Low × B + D primarily** | HazMat/CFI/Practicals blocks (Tasks 3–4). | Tier the ask: where nothing is live, say what list members get *now* (e.g., the live desks' QOTD + sample access) in the same block, not just "hear first." Never ask twice on one page without adding information. |

### What passed cleanly (recorded so it is not "fixed" away)
- The ICC Practicals blocks (FI-I/FI-II) — best-in-site plain-language honesty.
- The CFI desk page itself — dated program-update box, two labelled shelves, correct current-exam facts. The failure is the *cards pointing to it*, not the page.
- "Book your exam / How certification works" blocks on FF-I, EMT and HazMat — the "no national ticket, and that is the truth" pattern respects every persona, especially C.
- Desk Check sample reports — concrete, per-domain, "that is where the next study hour goes" — the strongest learning device in the new material, on every live desk.
- The four-tab bar's *existence and grouping logic* (HazMat as its own tab; CFI first under Fire Inspector as the flagship) — findability passes; the frictions are labelling polish (#8) and what the CFI card sells (#1), not the IA.

---

*Lane 5 — Consumer. Read-only; no builds run, no files edited except this report.*
