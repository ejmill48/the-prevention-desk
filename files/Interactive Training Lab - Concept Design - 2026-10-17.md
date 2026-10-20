# Interactive Training Lab — Concept Design — 2026-10-17

**Eric's directive (Oct 17, 2026, ~10:30 PM):** build differentiators — interactive training, not just questions: (1) 360° size-up scenarios a drill leader can reconfigure (house style, fire placement, smoke type), with the student performing size-ups and writing short reports; (2) FF-I labeling games (ladder and equipment parts); (3) EMT anatomy labeling (body parts, bones, a *working* heart, the airway). His explicit charge: **"think of more things like this that could work… these are things that would separate us."**

**Method (the evidence rule):** every concept below carries its buyer evidence from primary sources read Oct 17, 2026 — vendor figures are labeled **claims**, never facts. Existing Desk research is reused, not repeated: `hidden_files/Competitor Practicals and Process Sweep - 2026-10-17.md`, `hidden_files/Incumbent Build Study - ICC NFPA IFSTA - 2026-10-17.md` (§3.3–3.4), the Officer Area design (`files/Officer Area - Deep Training Section Design - 2026-10-17.md`), and the Practicals dossiers. **Research + design only — nothing here is built, and no Lab content ships without Eric's accuracy pass (per-concept gates in §6).**

**The one-sentence thesis:** the incumbents sell interactive training to *departments and instructors as standalone software*; nobody sells it to the *candidate*, inside the prep product they already bought, on their phone, keyed to the cert they are studying for. That gap is the Lab.

---

## §1 — Eric's three seeds, developed into buildable specs

### LAB-A — Size-Up Studio (the flagship)

**What it is.** A reconfigurable 360° size-up trainer with two halves that share one scenario format:

- **The student run.** The student gets a structure and a set of conditions, walks the building (see "360" below), then files a size-up: a structured report form (conditions / actions / needs, plus occupancy, construction, life-hazard, and smoke-reading prompts) **and** a short free-text report in their own words, optionally delivered as a typed radio report. On submit, the student gets a **coverage readout** (which report elements they hit, which they missed — §2's rubric model) and then the **model size-up reveal**: the SME's model report for that exact configuration, with teaching notes on the cues that mattered (smoke behavior, fire location vs. construction, exposure risk). Missed elements feed the review queue (the IBS-5 miss-deck pattern).
- **The TO configurator.** The drill leader builds the scenario: **structure archetype** (single-story ranch, two-story colonial, split-level, garden apartment, strip mall at v1; more later) × **fire location** (kitchen, bedroom, living room, garage, basement, attic where the archetype allows) × **smoke preset** (color × density × velocity — the three things a size-up actually reads) × **conditions** (time of day, occupants reported / not reported, exposures, wind). The configurator emits a **scenario code/link** the TO hands to the crew; each firefighter runs it on their own phone, on their own account. Every run can be re-rolled — Eric's requirement: "the person running the drill can make the house and situation different."

**What "360" means on a phone (honest build shape).** Not VR (killed, §3.3). V1 = the **360° walk-around**: four side views (A/B/C/D) the student must visit before reporting — the report form asks what each side showed — with drag-pan inside each side view. The panoramic (equirectangular) version of each archetype is a stretch goal on the same art. This matches how the skill is actually taught: SimsUshare's own instructor literature describes building scenarios from "four separate photos of the structure (sides A, B, C, and D)… allow firefighters to practice a 360° size-up" [instructor article, portals7.gomembers.com].

**Scene art without a photo problem.** Scenes are **layered generated illustrations**: one base render per archetype per side, with fire/smoke overlays (per fire location × smoke preset) composited on top. Combinatorics do the variety work: 5 archetypes × ~4 fire locations × 9 smoke presets × conditions flags = hundreds of distinct scenarios from ~20 base renders + an overlay library. Every scene is labeled an illustration in-product. No real-department or real-incident photography, ever (rights + dignity, §5).

**Who runs it.** Solo candidates (PLUS — flagship tier content; one free demo scenario for members) and training officers (configurator in the **Officers & Departments** area — the officer library is free per the Officer Pricing consensus: "free library, paid console"; assignment, rosters, and report collection arrive with the **Bureau console (O-3)**, where this configurator is the natural assignment engine). Solo mode also ships a **scenario of the day** and a random-configuration run so a candidate without a TO still gets Eric's "different every time."

**Grading.** Coverage rubric + model comparison only — §2. The Desk never scores a size-up as pass/fail and never calls the readout an evaluation. When a TO assigns a scenario, the TO sees the student's submission beside the same rubric (Bureau wave); the *officer* judges, the Desk organizes.

**SME content (Eric-gated).** The rubric (10–12 report elements) once, SME + Eric pass. Then per archetype: model size-ups for its fire-location set (v1: 5 archetypes × 3 fire locations = **15 model reports**) + smoke-reading notes for the 9 presets. Estimate **25–40 SME hours** for v1 content, batched to Eric **per archetype**. Scenario *conditions* text (occupants, exposures) is generated from SME-written templates, not free-invented per run.

**Build shape / effort.** Webapp-first (accounts, configurator, scenario codes, submissions are server objects — the attempts pattern extends). The baked app gets the **student player** with downloadable scenario packs (vault-style post-unlock delivery; WebP art, per-scenario size discipline). Configurator = form + live layered preview (the same compositor the player uses). **Effort: L** (art pipeline M, configurator M, player M, rubric integration S). The report/rubric layer is shared with LAB-E, which ships first and de-risks it.

**Buyer evidence.** The configurator concept is *proven* — by instructor software the candidate never sees: **SimsUshare** (Equipment Simulations) sells exactly "take a photo, place fire/smoke, practice size-up" to instructors/departments [claim: Platinum Enterprise ≈ $75/yr, Mobile app $10, per instructor-press summaries]; **Fire Studio** (Digital Combustion) sells custom scenario production from local photos [firehouse.com]; **Fireground Lab** is a new low-price entrant ($79.99/yr Core / $99.99/yr Pro, vendor's own page) with branching scenarios and AI-image generation — and the telling line on its homepage: **"It does not grade firefighters or score promotional candidates."** Even the newest entrant leaves the solo student ungraded, uncoached, and outside any cert product. None of the set is candidate-facing, phone-first, bundled with written prep, or keyed to a Desk Check. The open chair is the same one the Practicals sweep found: *the candidate cannot buy this anywhere.*

### LAB-B — Label the Gear (FF-I / FF-II labeling games) — the engine play

**What it is.** One **hotspot labeling engine**, many content packs. An original SVG line diagram with tap targets; three modes:

1. **Learn** — tap a part, get its name + a one-line "why it matters on the job/exam."
2. **Drill** — "Show me the fly section" — tap the right part; misses are re-queued inside the run.
3. **Timed** — 10 random parts, no hints, personal best only (no public leaderboard — house law).

**V1 packs (FF-I first, per Eric):** 24-ft extension ladder (~15 labels: beams, rungs, pawls/dogs, halyard, fly section, butt spurs, heat sensor label…) · SCBA (~12: cylinder, PASS, regulator, facepiece, backframe, pressure gauge…) · Hose & nozzles (~12: couplings, spanner, fog nozzle parts, hose loads at overview level) · PPE ensemble (~10). FF-II wave adds tools (axe, Halligan, pike pole parts) and a **knots step-order pack** riding the shipped TEI "order" format (labeling's cousin: put the bowline's steps in order).

**Why this is the first wave.** The engine is built **once** and then eats content packs — the same engine carries LAB-C (EMT anatomy), LAB-G (construction), and LAB-H (plan review). Build cost concentrates in one M-sized engine; every later pack is S. SVG hotspots are light (bake-friendly), work one-handed in portrait, and need no media pipeline.

**Buyer evidence.** The format is core curriculum, proven by the incumbent's own catalog: **IFSTA's Identification tool ships 300 photo-ID questions for Essentials 8 alone** (605 flashcard terms) and IFSTA gives Identification away free inside its app [Incumbent Study §3.4, verified from IFSTA/Play sources]. IFSTA's version is per-title, photo-based, and stops at identification — no game loop, no miss-queue, no cross-desk engine, nothing keyed to the student's weak domains. Ours is original line art (not IFSTA photos — §5), exam-scoped per desk, and wired into the student's review queue and Desk Marks.

**SME content (Eric-gated).** Per pack: verified diagram + label list + why-lines, **~2–4 SME hours per pack** including art direction. Eric's pass = **one pack per batch** (~10–15 labels ≈ the standing ~10-item batch rule). Diagram accuracy is the whole game: a mislabeled pawl is worse than no pack.

**Tier placement (proposed, funnel law).** Free members: **one starter pack** (the ladder — Eric's example, and IBS-10's free-opening-unit discipline). PLUS: the full library. Packet owners: their cert's packs included with the packet (the pack *is* study material for that cert — same scoping logic as the tutor's owner tier).

### LAB-C — EMT Anatomy Lab (same engine + the working heart)

**What it is.** LAB-B's engine wearing scrubs, plus the Lab's poster asset:

- **Label packs:** body-systems overview · the skeleton (EMT-scope major bones, ~20 — the ones the exam and splinting actually use) · the airway (upper/lower, ~10 labels, plus an OPA/BVM placement view) · capnography (label the waveform's phases; normal vs. shark-fin recognition).
- **The Working Heart.** An original animated SVG heart: chambers fill and empty, valves open and close, flow arrows show the path (body → right side → lungs → left side → body), beating in a steady cycle the student can **pause at systole/diastole**, speed up, and — the teaching point — flip into label mode on the same art. The animation is labeled on-page as what it is: **a schematic teaching model; timing and motion are illustrative, not clinical.** Beside it, the loop closes: each anatomy pack ends with **five questions from the EMT bank on that structure** — label it, recall it, answer it.
- **Why EMT-scope matters.** The generic anatomy market is enormous and useless to our buyer: 3D atlases (Anatomy Learning claims 18M installs; Visible Body's Human Anatomy Atlas) are med-school depth at atlas prices, and free web labelers (e.g., MedSkillBuilder) are generic healthcare worksheets. Per the Oct 17 sweeps, **no named EMT prep product ships anatomy labeling at all** — Pocket Prep, Limmer, MedicTests, EMTprep are questions-only. An EMT student doesn't need 600 structures; they need the ~60 the exam and the job use, animated where motion teaches (heart, airway, breathing), and connected to the bank they're graded by.

**SME content (Eric-gated).** Anatomy is the most stable content we own — textbook facts, low flag risk. Full EMT set estimate **15–25 SME hours** including the heart-animation spec (cycle sequence, valve timing, label set ~12 structures). Eric's pass per pack; the heart gets its own pass before build (it is the asset everyone will screenshot).

**Build shape / effort.** Engine = LAB-B's. Heart = hand-built SVG + CSS keyframe cycle (no video, no external assets — light, offline-capable, bakes cleanly). **Effort: S–M beyond the engine** (heart M, packs S each). Ships in the same first wave as LAB-B — the shared engine is the whole point.


---

## §2 — The grading honesty model (shared by every report-based concept)

Eric's seeds include *written work* — size-up reports, radio reports, MAYDAY transmissions. How the Desk responds to written work is a trust decision, so it is specified once, here, and every Lab concept inherits it:

1. **Deterministic coverage rubric, not an AI judge.** Each report type has a fixed element list (SME-written, Eric-passed). The structured report form maps 1:1 to the rubric, so coverage is computed from what the student actually entered — no model guesses about free text in v1. The free-text box is the student's own words, kept for the model comparison and (later) their officer.
2. **Readout in Desk Check language.** Verdicts from the house family — *Covers the ground · One element missing · Early days* — naming the missed elements and pointing at the teaching note for each. **Never a percentage that mimics an exam score, never pass/fail, never the word "evaluation."** This is the same discipline as the CW-8 line (MedicTests' "replaces in-person sessions" claim is the anti-pattern) and the Practicals claim rule: the Lab *prepares* candidates for hands-on evaluation; it is not one.
3. **Submit → compare.** Feedback completes with the model answer for that exact scenario (the pattern the published sample weak-spot reports already prove). The learning is in the gap between the student's report and the model — shown, not scored.
4. **The officer judges; the Desk organizes.** When the Bureau console exists, a TO sees crew submissions beside the same rubric and adds their own judgment. No Desk surface ever presents rubric coverage as an officer's or an evaluator's verdict.
5. **Tutor-assisted feedback is a later option, not v1** — and if it ever ships, it wears the tutor's existing discipline (grounded in our reviewed material, refusal-scripted, labeled as coaching, never as evaluation).

---

## §3 — The team's own concepts (Eric's charge: "think of more things like this")

### LAB-D — Triage Sort (EMT)
A timed card-sort on the shipped timed-engine pattern: patient cards present stepwise findings (the student walks R-P-M: respirations → perfusion → mental status, with only START's permitted interventions), the student taps the category (red / yellow / green / black), and every patient resolves with *why* — the algorithm step that decided it. Modes: Learn (algorithm coach visible), Timed Drill (10 patients), MCI Set (20 patients, mixed adult + JumpSTART-flagged pediatric cards in a later pack). **Evidence:** free generic START simulators exist on the open web (e.g., Simulations4All's START/hemorrhage sim) — demand is real, but they are generic healthcare tools inside nothing; no named EMT prep product in the Oct 17 sweeps ships triage practice, and Fisdap's version is program-side. Ours is EMT-desk-native, scored against the algorithm, and feeds the same miss-queue. **SME:** 30–40 short patient cards at v1 (~6–10 SME hours); Eric's pass per 10-card batch. **Tier:** Learn mode free to members (Operations is an EMT domain — this doubles as exam prep); Timed/MCI in PLUS. **Effort: M** (card-sort engine #2; reusable for sorting mechanics elsewhere).

### LAB-E — Radio Reports (FF-I / FF-II) — ships before the Studio
The Size-Up Studio's report layer, text-first, with **zero scene-art dependency**: a scenario card (conditions brief + one still illustration) → the student composes the initial radio report in a structured composer (who / where / what I have / what I'm doing / what I need) plus a free transmission box → §2 coverage readout → model transmission reveal. A second mode adds the follow-up **CAN / progress report**. **Evidence:** typed radio reports are a proven mechanic in instructor software (FullyInvolvedFire's Online Command Simulator has students transmit the initial report in a dialogue box [firerescue1.com review]); the MAYDAY literature's core finding is that the *transmission itself* is the trainable skill (LAB-F). Nobody offers it to a solo candidate. **SME:** 12 scenarios + model transmissions (~8–12 hours); Eric's pass per 6-scenario batch. **Tier:** PLUS + FF packet owners. **Effort: M** — and it de-risks LAB-A: the Studio inherits this composer and rubric wholesale.

### LAB-F — MAYDAY Transmitter (FF-I / FF-II)
A branching scenario trainer for the worst five minutes: conditions degrade across short beats (low-air alarm, lost orientation, entanglement — text + sound cues, no gore), and the student must (1) **call it or not** at decision points (the literature's first lesson: declare early), (2) **compose the MAYDAY transmission** in a structured builder — the student picks **LUNAR or UCAN**, both taught, with the printed rule that *your department's format governs*; (3) work the **self-rescue decision chain** that follows (air management, orientation, exit cues) as SME-written choices. **Evidence:** LUNAR/UCAN are the taught standards across the training literature (FireRescue1's 100-maydays research piece: "drill the full sequence until it is automatic"); no candidate-facing digital trainer was found in any Oct 17 sweep. **SME care is highest here:** air-management content and SOP variance get explicit on-page framing ("training aid — your department's MAYDAY policy is the standard"), and every scenario batch is Eric-gated. **Tier:** PLUS + FF packet owners. **Effort: M** (rides LAB-E's composer + a branching shell).

### LAB-G — Construction ID (FF + Inspector crossover) — engine packs
On LAB-B's engine: the five construction types as labeled diagrams (what the members are, what fire does to them), truss and component ID (wood truss, steel bar joist, bowstring), and a "what fails first" teach card per type. **Pathways: FF-I, FF-II, FI-I, FI-II** — construction is examined on both ladders, making this the Lab's first deliberate crossover pack set. **SME:** 5 type diagrams + ~15 component labels (~6–8 hours); Eric's pass per type. **Tier:** as LAB-B. **Effort: S** (pure content on the shipped engine).

### LAB-H — Plan Review Label Lab (FI-I / FI-II / CFI)
The inspector analog of labeling, and the Lab's first inspector-native interactive: an original SVG floor plan; in **Label mode** the student taps egress components (exit access, exit, exit discharge, corridor, door swing); in **Find mode** they tap the planted violations, then check each against the key — every finding resolves with its code citation in the CODE CHECK pattern. Directly feeds the CFI practicum story (plan review is 3 of the 17 activities; IBS-4's third layer). **Evidence:** the inspector prep set is written-only end to end (Building Code Trainer's practice exams; Udemy Q&A) — no plan-reading interactive exists in it. **SME:** 4 plans at v1, 6–10 findings each (~10–15 hours; plans are original drafts, every citation verified before Eric's pass). **Tier:** PLUS + inspector packet owners. **Effort: S–M** (engine reuse; plan art is the work).

### LAB-I — Pre-Plan Walk (FF-II / Inspector / Officer) — later
Rides LAB-A's scene art: walk a building's sides and interior views collecting pre-plan data (construction, FDC location, hydrant, hazards, access, utilities) into a pre-plan form; completeness readout per §2. A TO-facing variant becomes an Officer Development drill (OFF-3 family). **Effort: M** after the Studio exists; pointless before it. **SME:** one data key per building (~2 hours each).

### LAB-J — Vitals Trends (EMT) — later
A monitor-strip trainer: vitals evolve across 3–4 snapshots and the student calls the trend (compensated → decompensating shock; improving vs. deteriorating respiratory) and picks the next action. The *trend* mechanic is what bank questions can't do. Ranked later honestly: it overlaps scenario-bank territory more than any other concept here, and LAB-D/LAB-C carry the EMT Lab first. **SME:** 10 trend cases (~8 hours). **Effort: S–M.**

### LAB-K — Pump & Hydraulics Sandbox (**Driver/Operator desk** — disposition revised by Eric's Oct 17 ruling)
Eric ruled a **Driver/Operator desk under the Firefighter tab** (NFPA 1010 lineage, formerly NFPA 1002) on Oct 17, ~10:33 PM. That ruling gives this concept the cert home it previously lacked, and its specs move here in full:
- **The sandbox:** build a hose lay (length × diameter × nozzle × elevation), watch pump discharge pressure compute live off the Desk's existing hydraulics math (the calculator lineage), then **"set the panel" challenges** — given a lay and a target nozzle pressure, the student sets PDP against the clock; the panel answers with the resulting stream quality (under-pumped / on pressure / over-pumped).
- **Apparatus labeling packs** on LAB-B's engine: pump panel (every gauge, valve, and control), aerial device (turntable, rungs, controls — overview scope), cab & compartments — D/O's Label the Gear.
- **Mobile water supply module** (later): tender shuttle / relay pumping sequencer — order-the-steps (TEI format) plus a flow-math challenge.
**Evidence, stated against us honestly:** this is the most contested space in the Lab — **PumpForge** sells a browser pump simulator with auto-scored NFPA 1002 scenarios to departments [vendor claims, pump-forge.com], FAAC/Sim-Tech sell hardware sims, and FireOps Calc gives the math away with printable scenarios. A Desk sandbox wins only as *the candidate's* version: inside the D/O desk, keyed to its bank, phone-first, priced inside PLUS/packets instead of per-seat department licensing. Ranked accordingly — real, but sequenced **with the D/O desk build-out** (the desk's banks/products come first, per the build-up discipline Eric set; Lab content follows SME content, never precedes it). **SME:** hydraulics content rides verified calculator math; challenge sets ~10 lays (~6 hours) + label packs per LAB-B rates; Eric-gated per batch. **Tier:** D/O packet owners + PLUS. **Effort: M** (panel UI is the work; math exists).

### §3.3 — Considered and killed, on evidence
- **VR / headset 360 simulation — KILLED.** Our buyers are phone-first candidates; the XR incumbents (FAAC, Sim-Tech) are department hardware at department prices; the build cost dwarfs the rest of the Lab combined, and no candidate-side willingness-to-pay evidence exists. The 360 that matters is the *walk-around*, delivered as sides + pan (LAB-A).
- **AI-scored pass/fail on written work — KILLED.** No model we ship can certify a size-up, and claiming otherwise breaks the house claim law (§2). Fireground Lab's own "does not grade" stance shows even entrants feel this line. Replaced by coverage rubric + model comparison + officer judgment.
- **Public drill leaderboards — KILLED.** Already rejected by house law (Retention slate, Oct 17). Personal bests only.
- **Live multiplayer crew drills — KILLED for the Lab horizon.** Realtime infrastructure and moderation for a pre-revenue user base fails the evidence rule; the scenario code/link gives the drill 90% of its value asynchronously. Revisit only on Bureau-console evidence.


---

## §4 — Ranking, waves, and roadmap sequence

Scored on differentiation (does a candidate-facing rival exist?) × buildability (engine reuse, art load) × buyer evidence (proven demand in adjacent markets). All waves are **post-launch**; the Lab never jumps the sitting, the Grand Audit, or the first-revenue line.

| Rank | Concept | Pathways | Diff. | Build | Evidence |
|---|---|---|---|---|---|
| 1 | LAB-B Label the Gear (engine + FF packs) | FF-I, FF-II (+ engine for all) | High | M once, S per pack | IFSTA Identification (300 Q/title) proves format |
| 2 | LAB-C EMT Anatomy Lab (+ Working Heart) | EMT | High | S–M on the engine | 3D-atlas demand; zero EMT-prep rivals |
| 3 | LAB-E Radio Reports | FF-I, FF-II | High | M, no art | Typed-report mechanic proven instructor-side |
| 4 | LAB-D Triage Sort | EMT | Med-High | M | Free generic sims prove demand; none in-product |
| 5 | LAB-A Size-Up Studio (flagship) | FF-I, FF-II + Officer | Highest | L | SimsUshare/Fireground Lab prove the configurator |
| 6 | LAB-G Construction ID packs | FF-I/II, FI-I/II | Med | S on the engine | Core examined domain, both ladders |
| 7 | LAB-F MAYDAY Transmitter | FF-I, FF-II | High | M on LAB-E | Training literature; no digital rival found |
| 8 | LAB-H Plan Review Label Lab | FI-I, FI-II, CFI | High | S–M on the engine | Inspector set is written-only end to end |
| 9 | LAB-K Pump & Hydraulics Sandbox | Driver/Operator | Med | M | Strong incumbents; wins candidate-side only |
| 10 | LAB-I Pre-Plan Walk | FF-II, FI, Officer | Med | M after LAB-A | Rides Studio art |
| 11 | LAB-J Vitals Trends | EMT | Med | S–M | Closest to bank overlap |

**Wave L1 (first Lab build — the engine wave).** The hotspot labeling engine + LAB-B FF packs + LAB-C EMT Anatomy Lab (incl. the Working Heart) + LAB-E Radio Reports. One engine, two desks served, the report/rubric loop proven in text before any scene art exists. Lanes: Platform/Code builds engines; SME authors packs in Eric-passed batches — the two run in parallel without touching the same files.
**Wave L2.** LAB-D Triage Sort (second engine: card-sort) + LAB-G Construction packs + the Studio's **student player** with SME-authored fixed scenarios (configurator not yet).
**Wave L3 (flagship completion).** The **TO configurator** — landing with the officer O-waves, its assignment hooks reserved for the Bureau console (O-3) — + LAB-F MAYDAY Transmitter + LAB-H Plan Review Label Lab.
**D/O track (parallel, desk-paced).** LAB-K + D/O apparatus labeling packs sequence **with the Driver/Operator desk build-out** — after that desk's banks and products exist and pass Eric's gate, never before.
**Later / evidence-gated.** LAB-I (needs Studio art), LAB-J (needs a gap the bank doesn't already fill, shown by Learning Loop data).

**Relations, not duplicates:** the timed **ERG lookup drill is PR-3** (HazMat's core exercise) — the Lab does not re-spec it; it appears in the §7 map as the HazMat pathways' first Lab-class game. OFF-3 Company Drills and OFF-6 evaluator checklists are the officer face of the same JPR map the Lab trains candidate-side. IBS-4's "third assessment layer" (Practicals capstone) is the Lab's ceiling: Lab games train toward the Skills Check; they never impersonate it.

---

## §5 — Honesty rails (all Lab concepts)

1. **Training aids, never evaluations.** Every Lab surface that involves a skill carries the Practicals discipline: this prepares you for the hands-on evaluation; it is not one, and no Lab result is a sign-off, a grade, or a prediction. (MedicTests' replacement claim remains the anti-pattern, CW-8.)
2. **Media sourcing.** Diagrams are **original Desk artwork** (SVG line art authored for the Desk and SME-verified) — never IFSTA/competitor imagery. Scene art is **generated illustration, labeled as illustration in-product**. Licensed stock only with documented rights on file. **No real-department, real-incident, or real-patient photography without rights — and for incidents, not even then: dignity is a rail, not a rights question.** The Working Heart is labeled a schematic teaching model wherever it appears.
3. **Department variance is printed, not buried.** MAYDAY formats, triage systems, and size-up conventions vary by department and protocol; Lab surfaces say so at the point of play ("your department's procedure governs") — the same local-protocol line the EMT desk already carries.
4. **Mobile-first, honestly.** Tap targets ≥44px; every game playable one-handed in portrait; panorama = drag-pan, never gyro-required; baked-app assets stay light (SVG first, WebP scene art in downloadable scenario packs, nothing heavy in the precache).
5. **Scores stay private.** Personal bests and coverage readouts belong to the student (and, at Bureau, their officer under the consent whitelist). No public rankings, ever.

---

## §6 — Eric's gates (summary)

Every Lab content unit is SME-authored educational material and passes **Eric's reserved accuracy pass before it ships**, batched as: one labeling pack · one archetype's model size-ups · 10 triage cards · 6 radio scenarios · one MAYDAY scenario set · one plan-review plan · one D/O challenge set. The Working Heart gets a standalone pass (it is the most-shared asset the Lab will make). Engines and UI carry no gate — content does. Nothing in this dossier authorizes a build; waves enter the Coordinator's queue as post-launch proposals (deposits below).

---

## §7 — Games-to-Pathways Map (Eric's rule, Oct 17, 2026: "The interactive games should be in their correct certification pathways")

**Placement law that follows from the rule:** a game (1) surfaces **inside its pathway** — a section on that cert's page and a shelf in that pathway's app/library space; (2) appears in the Games hub **grouped by pathway** (the hub's existing "Games by track" structure is this law already working); and (3) is **never orphaned onto a pathway it doesn't teach** — no anatomy on an inspector page, no code-lookup on the EMT page. Cross-pathway games are labeled as such and surface on each pathway they genuinely serve.

*Boundary of this map: kid games are not Lab/Play inventory — they live in Kids Corner (placement law, Eric Oct 19, 2026). They never enter this map and are never counted in the exam-games census.*

### Already-shipped games and study interactives

| Game / interactive | Pathway(s) | Placement today + notes |
|---|---|---|
| Exam 67 Sprint (track game) | FI-II | Cert page + Games hub (by track). |
| Code Basics Sprint (track game) | FI-I | Cert page + Games hub (by track). |
| Size-Up Challenge (track game) | FF-I | Cert page + Games hub. Scenario-style; the Studio (LAB-A) is its deep successor, not a replacement. |
| The Senior Firefighter (track game) | FF-II | Cert page + Games hub (by track). |
| Which Standard? (track game) | CFI | Cert page + Games hub. Content is the CFI-I reference shelf today; re-points to CFI (1030) at the re-base. |
| Patient Call (track game) | EMT | Cert page + Games hub (by track). |
| Spot the Violation | FI-I · FI-II · CFI (primary) | Signature system on inspector cert pages + hub. Inspection-scenario content; not an FF/EMT game. |
| Mini-Exam | FI-II (content today) | Timed-test surface + hub. Engine is portable; today's bank is Exam 67 material — map says FI-II until other banks are authored. |
| Member Sprint (25Q timed) | FI-II (bank today) | Timed Test page. Same note as Mini-Exam: placement follows the bank, not the engine. |
| Exam Sim (50Q timed, PLUS) | FI-II (bank today) | Timed Test page + `/practice/fi2/sim`. The Desk Check readout's home; other pathways' sims arrive with their timed banks. |
| Lookup Racer (PLUS) | FI-I · FI-II · CFI | Code-section lookup is an inspector skill; surfaces on inspector pages + hub. |
| Crossword № 1 — Prevention terms | Cross-pathway (inspector-leaning) | PLUS Archive; hub-listed under inspector group with cross-pathway label. |
| Crossword № 2 — Chapter 9 systems | FI-I · FI-II | PLUS Archive; systems content is Exam 66/67 material. |
| Word Search № 1 — Means of egress | FI-I · FI-II (primary) | PLUS Archive. Egress is examined on both FF and inspector ladders; primary placement inspector, FF cross-listing is honest. |
| Flashcards (per-cert decks) | Every live desk: FF-I · FF-II · EMT · FI-I · FI-II · CFI-I | Flashcards hub + cert pages + app; free starter decks (member), full decks (PLUS). HazMat and Driver/Operator decks arrive with those desks' banks — not before. |
| Question of the Day + QOTD Archive | All pathways (by design) | One global question rotating the certs — the map's one deliberate exception: QOTD is the cross-pathway commons, labeled as such everywhere. Archive = PLUS. |
| 15-Q samples / diagnostic runs | Every live desk | Cert pages + app demo; per-desk by construction. Sample weak-spot reports are the "submit → compare" precedent LAB §2 inherits. |
| Calculators (occupant load · extinguisher · sprinkler) | FI-I · FI-II · CFI | Calculators page + inspector cert pages. Study tools, listed here so the map is complete. |
| ERG Lookup Drill (**PR-3**, existing deposit — not a Lab concept) | HazMat Awareness · HazMat Operations | The HazMat pathways' first Lab-class game when PR-3 builds; HazMat has no shipped game today because the desks carry no products yet (HAZ-W discipline). |

### Lab concepts (this dossier)

| Concept | Pathway(s) | Surfaces inside the pathway |
|---|---|---|
| LAB-B Label the Gear | FF-I · FF-II (engine: all) | FF cert pages (Games section) + pathway game shelf in app/library. |
| LAB-C EMT Anatomy Lab | EMT | EMT cert page + app shelf; the Working Heart also anchors the EMT Guide's anatomy chapter. |
| LAB-E Radio Reports | FF-I · FF-II | FF cert pages + officer area (as a TO drill asset, OFF-3 family). |
| LAB-D Triage Sort | EMT (HazMat Ops crossover note) | EMT cert page + app shelf; crossover-listed on HazMat Operations once that desk has products. |
| LAB-A Size-Up Studio | FF-I · FF-II + **Officer channel** | Student player on FF pages/app; configurator in Officers & Departments (Bureau assignment hooks at O-3). |
| LAB-G Construction ID | FF-I · FF-II · FI-I · FI-II | Both ladders' cert pages — the map's first deliberate crossover pack set, labeled on both. |
| LAB-F MAYDAY Transmitter | FF-I · FF-II | FF cert pages + app shelf. |
| LAB-H Plan Review Label Lab | FI-I · FI-II · CFI | Inspector cert pages; CFI placement strengthens at the (1030) re-base with the practicum. |
| LAB-K Pump & Hydraulics Sandbox + apparatus labeling | **Driver/Operator** (FF-II support) | D/O cert page + app shelf, sequenced with the D/O desk build-out. |
| LAB-I Pre-Plan Walk | FF-II · FI-I/FI-II · Officer | Cert pages (FF-II + inspector) + officer area variant. |
| LAB-J Vitals Trends | EMT | EMT cert page + app shelf. |

**Map gaps the map itself exposes (recorded, not hidden):** HazMat pathways have no shipped game (PR-3 is their first; desks are product-less by ruling until HAZ-W). Driver/Operator has nothing yet — correctly: the desk itself is new (ruled Oct 17, ~10:33 PM) and builds banks-first like every desk. CFI's game shelf is one track game until the (1030) re-base. The map is re-issued whenever a desk or a game ships.

*Dossier compiled Oct 17, 2026 — research + design only. Competitor figures are those brands' claims as read on their own pages that day; SimsUshare tier prices are as summarized in instructor-press coverage and are labeled claims accordingly.*


---

## REVIEW AMENDMENTS — Oct 17, 2026 (Team + Consumer Review Round)

*Appended after the five-lane review (consumer panel · SME/practicals pairing · learning validity · phone UX · conversion/return; designer lane recused). Full evidence: `hidden_files/Interactive Training Lab - Team and Consumer Review - 2026-10-17.md`. These amendments modify the sections they name; the original text above is preserved as history. Eric's accuracy gates (§6) are unchanged and apply to everything below.*

**A-1 — LAB-C: Eric's Working Heart specification (Eric-specified mechanics, Oct 17, 2026, ~10:37 PM — recorded as given).** Eric, verbatim substance: "Make a maze that shows the blood flow and a name the part game. Ventricles. Atrium. Valves. When you get them right it tells you what they do. An interactive teachable game." As specified: the heart experience is a **blood-flow maze** on the animated SVG — the student travels the circuit **vena cava → right atrium → tricuspid valve → right ventricle → pulmonary valve → lungs → pulmonary veins → left atrium → mitral valve → left ventricle → aortic valve → body**, naming each part at its gate to proceed; **correct = the gate opens AND the game teaches what that part does** (function feedback is the reward); **wrong = rationale + retry**, misses feeding the review queue. The cardiac-cycle art carries three modes: watch, label, maze. The standalone Eric pass for all Working Heart content stands.

**A-2 — LAB-C maze, build shape as amended by the review (supersedes any label-mode-only reading of §1 LAB-C for the heart).** (a) Maze and label modes run on **frozen, label-layout art** (label-optimized phase, structures given schematic room, leader-line dots) — nothing required is tapped on a moving image; the blood-token animates *between* gates, and a correct answer *plays* the gate's transition (freeze for the decision, animate on correct). (b) **Guided gate journey:** the engine travels; each gate auto-zooms to 2.5–3×; naming is by **large chips drawn from the full 12-name circuit bank** (scrollable, ≥56 px) — never typed, never 3–4 displayed options (that collapses recall back to recognition). (c) **Anti-brute-force:** wrong options do not persist as eliminated; clean clears and assisted clears are distinguished; **mastery = two consecutive clean full-circuit runs, the second in a later session**; misses resurface as Recall prompts on the still diagram. (d) **Scaffolding:** mode order is watch → label → maze; first maze run is assisted (hint after two misses gives a function clue or first letter, never the answer); exit-to-Learn at the exact stuck gate, returning to the same gate. (e) **Exit test:** a post-maze spatial Recall round on the still diagram, then the pack's 5-question bank closer. (f) **Bank-tie condition:** the maze's closing bank items are drawn from Primary Assessment and Patient Treatment & Transport (circulation / cardiac arrest / AED), and maze misses are domain-tagged to those two domains in the review queue — without this tie the maze floats free of the bank. (g) Heart Watch controls: named phase detents (◀/▶ Phase) + ½×/1×/2× segmented speed + play/pause in one bottom bar; the scrub slider is cut. (h) **Tier:** the maze's **first complete run is free to members**; label packs remain on the LAB-B tier model.

**A-3 — The labeling engine (LAB-B/LAB-C/LAB-G, and LAB-K packs when they re-enter): production modes are now part of the engine (amends §1 LAB-B's three modes).** Modes become a **progression, not parallel options: Learn → Drill → Recall → Timed.** New modes: **Recall** (part highlighted, no name shown; student produces the name from the full-pack name bank or by typing; reveal + why-line only after commitment) and **Apply / Function Recall** (job-situation prompts — "the ladder won't stay raised, which part do you check first?" — and "what does this do / what happens if it fails?"). Mastery = a clean Recall run in a later session (F-1's two-clean-reps logic). Miss handling: in-run re-queue stays, but the system of record is a **cross-session spaced queue** with confusable-pair interleaving (tricuspid/mitral, adjacent SCBA components, truss members). The 5-question bank closer **generalizes to every pack on the engine**, ≥half of its items application/function rather than definition repeats, all misses feeding the same queue, plus a delayed re-test (Recall + 3 bank items) in a later session. Timed unlocks on Recall accuracy. **Wave L1 ship gate: the engine does not ship until Recall mode is in it.**

**A-4 — Presentation law for dense diagrams (new engine requirement, all labeling/Find surfaces).** No whole-diagram play surface for tall or dense art. The engine owns three reusable patterns: **segment-and-auto-frame** (e.g., the ladder = Butt / Overlap / Top segments, overlapping ~15%, Drill/Timed auto-frame the target's segment; SCBA splits front/back views), **cluster→magnified callout** (visual marker ≠ hit area; 48 px hit areas; clusters <52 px apart resolve in a 2.5–3× inset where the answer is tapped), and **freeze-then-decide** for anything animated (A-2). LAB-H Find mode runs **room-by-room tiled at 200–300%** on phones (overview = navigation + per-tile found counts; per-tile check with CODE CHECK citation); whole-plan Find is a tablet/desktop supplement only. Engine-wide interruption armour: timers auto-pause on backgrounding; every run/composer/maze/triage set autosaves locally and resumes at the exact step.

**A-5 — LAB-A Studio: configurator budget + assigned-run placement rule (amends §1 LAB-A).** (a) **Build-time budget is spec:** a scenario builds in **≤4 taps from presets** (archetype → fire location → smoke preset → conditions flags), with **duplicate-last-with-one-change**, a **one-tap TO randomize**, live preview carrying the A-4 smoke inset, and a stealable **scenario of the day** for zero-prep nights. (b) **Distribution:** tappable link first (deep link; web player if the app is absent), **QR second** (drill-night, bay tablet), typed code as fallback only (6 characters, grouped 3-3, unambiguous alphabet). Pack size and on-device state show before Start; downloads are atomic and resumable per scenario; a downloaded scenario plays fully offline including readout and reveal; **no scene art in the precache** (per-scenario target ≤2.5 MB). (c) **Assigned-run placement rule — RUN FIRST, REVEAL FULLY, REGISTER TO SAVE:** an assigned scenario opens instantly with no account and no app install, plays in full, and shows the complete coverage readout **and** model reveal to every runner; the account ask comes after the reveal, in exchange for saving the run and keeping the miss-queue. **Assigned runs are exempt from the one-demo limit and from PLUS gating.** Solo-mode placement (PLUS flagship, one member demo) is unchanged. (d) **Rubric upgrades (amends §2 for report concepts):** fields with a scenario truth are value-checked, splitting the readout into *missed* vs. *reported but read wrong*; a scored prioritization element (first action / top life hazard) is added; a student self-critique step sits between submit and readout; the labeled form fades on advanced runs; missed *cue types* (not just elements) feed the queue and re-test on a different archetype. (e) **Smoke legibility:** density is redundantly encoded (texture/edge/silhouette, not opacity alone); velocity is taught via a tappable-plume **animated smoke-reading inset** — a cue the screen cannot render may not be graded. (f) The report composer is LAB-E's chunked composer only (A-6); drafts are local-first and sync later.

**A-6 — LAB-E Radio Reports (amends §3 LAB-E).** Tier: **one scenario free to members with full readout + full model reveal** (the §2 model's demo); remainder PLUS + FF owners as before. Feedback gains a **concision signal** (elements-per-transmission vs. the model) so completeness stops rewarding padded reports; structured fields with scenario truths are value-checked (A-5d applies). The **typed-vs-spoken gap is named in-product**: typed composition is v1; a spoken, single-take, no-editing mode is the recorded v2, and no copy implies typed practice equals oral readiness.

**A-7 — LAB-F MAYDAY Transmitter (amends §3 LAB-F).** Every scenario ends with a **structured debrief** (model transmission; where the call should have gone out vs. where the student sent it; the one decision that most changed the outcome; the printed transfer limit) followed by a **clean re-run of the same scenario** — the mastery loop. The self-rescue chain gains order-the-steps (TEI) and transmission-production beats so it is not recognition wrapped around one production moment. Choosing LUNAR vs. UCAN is **never** marked wrong. **Audio demotion rule (Lab-wide for LAB-F):** no information is carried by audio alone; every sound cue has a simultaneous visual state banner of equal prominence; audio defaults to the device's mute state.

**A-8 — LAB-G Construction ID (amends §3 LAB-G).** The "what fails first" teach card becomes a **committed prediction** (which member, in what order, under what exposure) required before the card reveals. Placement pairings split per A-12: SUBSTRATE on FF/CFI; on ICC FI-I/FI-II the packs are **JOB-SKILLS ONLY** and carry the §2c honesty line (A-12).

**A-9 — LAB-H Plan Review Label Lab (conditions, §3 LAB-H).** Find mode is **tiled** per A-4. On the CFI placement the pairing is DIRECT-partial and its limit prints (rehearses the identification core of Activities 2/15/16/17; does not rehearse application processing, evidence assembly, or proctor verification). On ICC placements it is **JOB-SKILLS ONLY** with the §2c line; never marketed as practical or practicum prep. Library growth past 4 plans and compliant near-miss distractors (tapping a non-violation earns feedback on why it is not one) are recorded build requirements, not options.

**A-10 — LAB-I / LAB-J (amendments recorded; sequencing unchanged — both stay later-wave).** LAB-I: no hotspot affordances or checklist prompts during the walk (the form is filled from observation; completeness readout comes after); deterministic fields value-checked against the building's data key; a top-hazards / tactical-implication field compared against the model pre-plan at reveal; transfer tested on a *different* building. LAB-J: **sequential prediction** — after each snapshot the student commits to a trend call and predicted direction before the next reveals; feedback explains the physiological driver; stable and improving cases included in proportion.

**A-11 — LAB-D Triage Sort (build notes; concept KEEP as designed).** Interaction is tap-to-assign — one patient card at a time, stepwise finding reveal, fixed 2×2 category grid (word + symbol + color, never color alone), one-step Undo, MCI sets resumable mid-set. On a subset of patients the student taps the deciding R/P/M step alongside the category. Card sets are weighted toward borderline/exception cases. Copy carries substrate framing (A-12): no triage station is claimed.

**A-12 — THE PAIRING RULE (adopted with classification amendment; governs every Lab concept on every pathway — new standing section).** *No Lab concept ships on a pathway without a practical pairing recorded for that pathway, classified DIRECT, SUBSTRATE, or JOB-SKILLS ONLY.* **DIRECT** ships as structured practice for the named sheet/JPR/activity — never an evaluation, sign-off, or readiness verdict. **SUBSTRATE** ships if the supporting practical is cited by number, the concept routes the student to that station's Desk sheet/activity card, and all copy uses knowledge language only ("Builds the knowledge [station/activity] tests hands-on" — never "trains / rehearses / covers" the station). **JOB-SKILLS ONLY** ships only where the process dossier verifies no practical exists (today: ICC FI-I/FI-II), and only with the §2c line printed: *"Exam 66/67 have no practical component — certification is the written exam alone. What follows is job-skills practice for the work the credential certifies, not exam prep."* **NONE** does not ship on that pathway until its recorded gap action closes the pairing. Pairing follows placement (Games-to-Pathways law, §7). *The game teaches the knowledge; the practical — where one exists — proves the hands; where none exists, we say so and teach the job skill honestly.* The full pairing map and gap-action register live in the Review (§3, §7). Eric's rule candidate as originally worded was amended, not adopted raw, because the inventory shows it would otherwise force false DIRECT claims on substrate concepts and ban honest interactives from the two desks that verifiably have no practical.

**A-13 — LAB-K D/O set: HELD under the Pairing Rule (amends §3 LAB-K disposition).** LAB-K ships nowhere until a Driver/Operator pairing is recorded. Re-entry condition: a D/O practicals entry joins the Practicals inventory — the reconciliation path runs through the D/O workstream's verified WA Pumper packet (SFMO form 3000-420-113, per the D/O build-up design; Aerial/MWS pulls still open under DO-7) and DO-4's teaching sheets — then each LAB-K component's pairing is recorded and the set re-enters its D/O-desk-sequenced place. Borrowing FF-II 5.3.1 sheets as a substitute pair is rejected. When it re-enters, the sandbox carries the review's learning amendments: **estimate-first** (predict direction/size of the PDP/stream change before any input takes effect; structured one-variable contrasts, not free wandering), **hidden computed answer until commitment** in challenge mode with limited adjustments, **diagnostic feedback** localizing error to a calculation component (friction loss / elevation / appliance-nozzle), and an occasional state-your-number-and-why step — converging with DO-6's already-deposited Friction-Loss Trainer (prediction-then-reveal). UX for "set the panel" is stepper (±5 psi, hold-accelerate, coarse/fine) + numeric keypad entry, a ±10 psi tolerance band, and a settled-for-1-second timed rule; sliders and dials are disqualified. Panel verdict for the record: the concept was positively reviewed by every lane — this is a pairing hold, not a merit cut.

---

## LAB-K PAIRING RECORD — Oct 17, 2026 (Wave 1B, DO-7 pulls complete)

The A-13 re-entry condition is now **satisfiable on the pairing side**: the DO-7 pulls are complete and the D/O practicals inventory is verified for all three LAB-K levels — **Pumper: 16 sheets** (WA SFMO form 3000-420-113, verified in the D/O build) · **Aerial: 12 sheets** (form 3000-420-231 (3/20), NFPA 1002 (2017) Ch. 6 + Ch. 4; 8 tested = 4 random + 4 mandatory, ≥3 stations) · **Mobile Water Supply: 11 sheets** (form 3000-420-227 (3/20), NFPA 1002 (2017) Ch. 10; 8 tested = 4 random + 4 mandatory, ≥3 stations). Full matrices are recorded in the D/O build-up design §5. (Tiller's packet remains unpulled — nothing in LAB-K pairs to Tiller, and no Tiller pairing is recorded or implied.)

Pairings recorded per component, classified under A-12:

| LAB-K component | Pathway | Pairing | Classification | Basis (verified sheets) |
|---|---|---|---|---|
| Pump & Hydraulics Sandbox | Driver/Operator — Pumper | The Pumper packet's pump-operation sheets (form 3000-420-113 matrix) | **SUBSTRATE** | The sandbox practices the calculation layer (friction loss, elevation, appliance/nozzle, PDP) that the packet's hands-on pump-operation sheets execute. It teaches the math the station tests with water moving; it is not the station, rehearses no sheet step-for-step, and copy must stay in knowledge language per A-12 ("Builds the knowledge the pump-operation sheets test hands-on"). Never a readiness claim. |
| Apparatus labeling packs — pump panel | Driver/Operator — Pumper | Pumper packet sheets (form 3000-420-113) | **DIRECT** | Component identification on the exact apparatus the packet evaluates: the labeling pack drills the panel/valve/gauge set the sheets name, structured practice for the sheet content — never an evaluation. |
| Apparatus labeling packs — aerial device | Driver/Operator — Aerial | Aerial sheets 9–12 (form 3000-420-231): Position & Stabilize (6.2.1/6.2.2) · Maneuver/Position from Each Control Station (6.2.3) · Emergency Operating System (6.2.4) · Elevated Master Stream (6.2.5) | **DIRECT** | The pack drills the aerial device's controls/stabilizers/systems by name — the same components those four mandatory sheets operate. |
| Apparatus labeling packs — MWS apparatus | Driver/Operator — Mobile Water Supply | MWS sheets 7–11 (form 3000-420-227) | **DIRECT** | Apparatus-system identification for the tender/MWS apparatus the mandatory sheets position and operate. |
| Mobile-water sequencer (fill-site / dump-site / shuttle ordering) | Driver/Operator — Mobile Water Supply | MWS sheets 9–11: Maneuver & Position — Fill Site (10.2.1) · Dump Site Position (10.2.2) · Establish Water Shuttle Dump Site (10.2.3) | **DIRECT** | The sequencer drills the ordering logic of the same three operations those sheets evaluate — structured practice for the named sheets, sequenced knowledge only; the hands are proven at the station, not here. |

**Effect:** A-13's *recording* condition is met — each LAB-K component now has a recorded pairing on its pathway. **LAB-K still does not ship**: it re-enters only in its D/O-desk-sequenced place (after the D/O desk's banks/products exist and pass Eric's gate, per §3's D/O track note and DO-4's teaching sheets), carrying A-13's learning amendments (estimate-first, hidden answer until commitment, diagnostic feedback, stepper UX). This record changes no ship order and authorizes no build.
