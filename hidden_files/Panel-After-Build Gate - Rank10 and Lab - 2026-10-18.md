# Panel-After-Build Gate — Rank 10 + the Lab Bake — 2026-10-18

**Gate:** §6.1 Panel-After-Build, first application. Engineering-complete ≠ cycle-complete.
**Tree:** HEAD `bba2908`. **Method:** READ-ONLY walk of the built artifacts — the baked tier views (`~/workspace/tmp-build/views/` visitor/member/plus + app), `files/site/lab.html` + `lab.js` + `lab-data.js` as baked, and the webapp rank-10 components (`CountdownPlan`, `lib/countdownPlan.ts`, `lib/interpretation.ts`, `QuizEngine` end screen, signup). No source summaries were trusted; every claim below traces to a rendered string, a baked file, or engine code that produces the student's screen.
**Panel:** ROTATED composition — six new seats, none reused from the Fresh Games six or the Find Games seats: **Probie Week One** (brand-new FF-I recruit, phone-first, knows nothing) · **Retester** (failed ICC FI-II once; studies at night; allergic to fluff and to being sold to) · **Night-Shift EMT Student** (2 AM sessions between calls; EMT pathway only) · **Volunteer Chief / own TO** (evaluates for his crew; instructor-ease lens) · **Out-of-State Instructor** (teaches FF-I in another state; craft/standards lens; WA packets are foreign to him) · **Spouse** (family viewer; never sits an exam; judges clarity, warmth, and whether it looks worth the money).

Scores are 1–10 per question. Eric's seven: **MS** makes sense · **WK** works · **IN** interests me · **LN** am I learning · **CB** come back · **WI** worth it · **DI** draws people in.

---

## 1. What was walked

**Rank 10 (a):** signup asks the exam date (optional) beside the target-cert pick; `CountdownPlan` renders on the profile — pace-standard line printed on the card ("…last three measured runs averaging 75% or better, with every domain at 60% or better. Pace, not a promise"), rotation starting at the member's weakest measured domain, last three study days = measured runs, exam eve = light review, short runways stated in numbers ("covers X of Y domains"), today row first, full day list behind a details fold. Past-date and no-cert states render honest next-step cards; no date → the card renders nothing.

**Rank 10 (b):** the score-interpretation block on graded end screens, all three surfaces (webapp `ScoreInterpretation` in `QuizEngine`, immediately before `RunAutopsy`; static `PDMiss.interpretationHTML`; app mirror in `app.js`). Copy verified: score read against the two published lines (75% Desk Check line, 60% domain floor), "one run is a reading, not a standing," perfect runs name no weakest domain, ties named as ties, samples name the weakest openly but print no other domain's number until the report is saved. The block adds **no** buy anchor anywhere (runs close at the member Due-pile door; samples name the screen's own Fix CTA as "the door").

**Lab bake:** all 10 labeling packs (ladder · skeleton · SCBA — now 14 parts incl. the new open-circuit + closed-circuit parts and the distinction closer · airway · hose · PPE · pump panel · aerial · MWS), the MWS sequencer (8 steps, Learn/Drill/Timed), the Oxygen Path gate circuit (10 gates + altered-layout exit test + bank closer), Radio Reports ×3 (structured composer → self-critique beat → coverage readout + model transmission). Modes played as a student plays them: Learn → Drill (misses requeue, never crossed off) → Recall (name-the-part runs; due items lead) → Apply (per-part scenario prompts) → Timed (unlocks at Recall ≥ 80%). Tier bake verified by file: visitor `lab-data.js` = 430 B stub · member = member packs only · plus = full 112 KB. Working Heart sits behind its honest gate text. The app carries a Lab surface (`demo.html#lab`) and the webapp carries Lab components — this gate walked the bake, per its charter.

---

## 2. Seven-question tables

### Artifact A — Signup exam-date flow + CountdownPlan (webapp)

| Seat | MS | WK | IN | LN | CB | WI | DI |
|---|---|---|---|---|---|---|---|
| Probie Week One | 9 | 8 | 7 | 6 | 8 | 8 | 6 |
| Retester | 10 | 9 | 9 | 8 | 9 | 9 | 7 |
| Night-Shift EMT | 9 | 9 | 8 | 7 | 9 | 8 | 6 |
| Volunteer Chief / TO | 9 | 9 | 8 | 7 | 8 | 9 | 8 |
| Out-of-State Instructor | 9 | 8 | 7 | 6 | 7 | 8 | 6 |
| Spouse | 8 | 8 | 6 | 5 | 6 | 8 | 7 |

Seat notes: Retester — *"It tells me exactly what gets covered by when, and it never once promises I'll pass. The last plan I bought did the opposite."* Chief — *"The short-runway honesty is the whole game. A plan that admits it covers 4 of 6 domains is one I'd hand a recruit."* Probie docked LN/DI: the plan schedules work; it doesn't teach, and it only exists after signup. Spouse: *"I understood it in one read, which never happens with his study stuff."*

### Artifact B — Score-interpretation block (end screens, 3 surfaces)

| Seat | MS | WK | IN | LN | CB | WI | DI |
|---|---|---|---|---|---|---|---|
| Probie Week One | 9 | 9 | 8 | 9 | 9 | 8 | 7 |
| Retester | 10 | 9 | 9 | 9 | 9 | 9 | 7 |
| Night-Shift EMT | 9 | 9 | 8 | 9 | 9 | 8 | 7 |
| Volunteer Chief / TO | 9 | 9 | 7 | 8 | 8 | 8 | 7 |
| Out-of-State Instructor | 10 | 9 | 7 | 9 | 8 | 8 | 6 |
| Spouse | 9 | 8 | 6 | 7 | 6 | 7 | 7 |

Seat notes: Instructor — *"'A reading, not a standing' is the most honest sentence in test prep. It teaches the student how to read their own score — that's instruction, not decoration."* Retester — *"My failed attempt, nobody told me which number mattered. This names the floor, names the drag, names the next hour."* Probie — the tie language ("lowest domains, level") read clean on first contact. Nobody tripped on the save-gate: the weakest is named before saving; the blur on unsaved per-domain rows read as "yours when you save it," not as a tease (Spouse dissented mildly — *"the blurry numbers look like a ransom note until you read the line under them"* — preserved).

### Artifact C — Gate Circuit: The Oxygen Path (EMT)

| Seat | MS | WK | IN | LN | CB | WI | DI |
|---|---|---|---|---|---|---|---|
| Probie Week One | 8 | 8 | 9 | 9 | 9 | 8 | 9 |
| Retester | 8 | 8 | 7 | 8 | 7 | 7 | 7 |
| Night-Shift EMT | 10 | 9 | 10 | 10 | 10 | 9 | 9 |
| Volunteer Chief / TO | 9 | 9 | 8 | 9 | 8 | 8 | 8 |
| Out-of-State Instructor | 9 | 9 | 8 | 9 | 8 | 8 | 7 |
| Spouse | 9 | 8 | 9 | 6 | 7 | 8 | 9 |

Seat notes: Night-Shift — *"This is the BVM station with the fear taken out. The exit test on the new layout is the first time a study tool checked whether I know the system or just the route."* Probie — the circuit's first gate is a pure guess for a true novice (ten names, no teaching pass first); teach-on-error and the hint button carry it, but his first minute was guessing (→ Finding F3). Instructor praised the wrong-answer pedagogy: a wrong chip teaches the tapped part's job and never crosses a name off. Closers verified as bank questions; the panel does not re-adjudicate keys (Eric's passed bank).

### Artifact D — Labeling packs (incl. SCBA open/closed-circuit) + D/O packs + sequencer

| Seat | MS | WK | IN | LN | CB | WI | DI |
|---|---|---|---|---|---|---|---|
| Probie Week One | 9 | 9 | 9 | 9 | 9 | 8 | 9 |
| Retester | 8 | 8 | 6 | 8 | 7 | 7 | 6 |
| Night-Shift EMT | 9 | 9 | 9 | 10 | 9 | 9 | 8 |
| Volunteer Chief / TO | 9 | 9 | 9 | 9 | 9 | 9 | 8 |
| Out-of-State Instructor | 9 | 8 | 8 | 9 | 8 | 8 | 7 |
| Spouse | 8 | 8 | 7 | 6 | 6 | 7 | 8 |

Seat notes: Night-Shift on Skeleton/Airway — *"Seventeen bones, but only the ones I'll actually splint around. Somebody chose. That's the teaching."* The new SCBA parts landed with every seat that opened the pack: Probie — *"Open vs closed was one of those things I was nodding along about without knowing. Now I know what a rebreather is for"*; Instructor — the distinction closer ("where the exhale goes is the whole distinction") is the pack's best question. Eric's Anatomy C3 CPR wording reads in the skeleton closer set as written. D/O packs: Chief scored them highest of anything in the Lab (*"the pump panel at 2 AM line — that's written by somebody who has stood at one"*); Out-of-State Instructor docked WI one point because the packs key to WA SFMO packet forms by number — accurate and labeled, but a non-WA student must translate (by design; recorded, not a defect). The sequencer's Timed lock explains itself in words; the label packs' Timed gate (Recall ≥ 80%) is stated in the Lab hero but the panel could not find the lock's reason on the pack's own mode bar (→ Finding F6).

### Artifact E — Radio Reports (FF-I)

| Seat | MS | WK | IN | LN | CB | WI | DI |
|---|---|---|---|---|---|---|---|
| Probie Week One | 9 | 8 | 9 | 9 | 8 | 8 | 8 |
| Retester | 8 | 8 | 7 | 8 | 7 | 7 | 6 |
| Night-Shift EMT | 7 | 7 | 6 | 7 | 6 | 6 | 6 |
| Volunteer Chief / TO | 10 | 9 | 10 | 10 | 9 | 9 | 9 |
| Out-of-State Instructor | 9 | 9 | 9 | 10 | 8 | 8 | 7 |
| Spouse | 8 | 7 | 8 | 6 | 6 | 7 | 8 |

Seat notes: Chief — *"The 'before you send it' beat is the whole course. Read it once, the way the next company hears it, no rewind. I will assign this."* Instructor — the coverage readout + model transmission teaches the shape without a percentage or a verdict; the typed-practice honesty line ("does not by itself prove oral readiness") is exactly right. Night-Shift (EMT seat, out-of-pathway by design) scored it as a visitor to another cert's room — recorded as cross-pathway color, **not** a segregation event: she was never served it inside her EMT path. Craft notes routed, not adjudicated (→ Findings F4/F5).

### Standing grades (panel means)

| Artifact | Clean | Fun (as-play) | Makes Sense |
|---|---|---|---|
| CountdownPlan + signup | 9.2 | 5.4 | 9.0 |
| Interpretation block | 9.4 | 5.9 | 9.5 |
| Oxygen Path circuit | 9.0 | 7.9 | 9.2 |
| Labeling packs + sequencer | 9.1 | 7.0 | 9.1 |
| Radio Reports | 8.9 | 6.4 | 9.0 |
| **Lab bake overall** | **9.1** | **7.1** | **9.1** |

(Fun for the two rank-10 artifacts is graded for completeness; neither is a game and neither seat treated them as one — their pull is utility, visible in WI/CB instead.)

---

## 3. MANDATED JUDGMENT 1 — The Fun re-grade (Lab bake)

Panel history on record: Fun has read **7.5 → 7.4 → 7.4**, and F-GAME's **"No"** stands for fun-as-play. The A2 split governs: fun-as-play and compelling-as-training are graded separately and never averaged together.

**Fun-as-play, Lab bake: 7.1 (panel mean).** The Lab does **not** lift fun-as-play above the standing line. What the Lab is: a labeling engine with excellent manners (Learn/Drill/Recall/Apply/Timed), one genuinely game-shaped artifact (the Oxygen Path — gate-opening, a token that travels, an exit test that rearranges the world: fun-as-play **7.9**, the Lab's high), and one workbench (Radio Reports: 6.4 — a composer, not a game, and it doesn't pretend otherwise). Labeling sits at 7.0: satisfying, completable, replayable in Timed — a good drill wearing game clothes honestly.

**Compelling-as-training: 8.8 (panel mean).** This is where the Lab is exceptional. Every seat that trains people (Chief, Instructor) and every seat that is one (Night-Shift, Probie) rated the Lab's training pull at or above its fun pull by 1.5–3 points. The mechanisms: misses never cross off, they resurface; mastery means two clean runs in different sessions; the exit test changes the layout; the radio readout grades coverage and hands over the model. Students will finish these because they feel themselves getting competent — a different engine than fun, and for this audience arguably the stronger one.

**Verdict:** F-GAME's "No" for fun-as-play **stands** — the Lab does not change it. The Lab's contribution to the A2 question is on the other side of the split: it is the most compelling-as-training surface the Desk has built, and the panel's judgment is that the Desk should stop apologizing for the Fun number on Lab-class artifacts and report the split, exactly as A2 requires. **Dissent preserved:** Probie (circuit fun 9) and Spouse (circuit DI 9) hold that for a true beginner the circuit *is* play — the 7.1 mean does not erase that the Lab's front door game-tests as fun for the audience with the least scar tissue. Retester dissents the other way: *"Don't chase fun on my account. Chase the feeling I got from the exit test."*

---

## 4. MANDATED JUDGMENT 2 — The end-screen buy anchors (static sample end screen)

**The artifact as built** (FF-I sample shown; the pattern is the standing baseline): the finished-sample screen carries, in render order — the Desk Check report with the **Fix CTA** ("Fix Area 6 — Hose, Water Supply & Fire Streams: get the Firefighter I Study Guide — $59"), the save block, the QOTD line, then **"Buy the Firefighter I Guide — $59"** (the same Guide, generic label), then **"Buy the Firefighter I Exam System — $99"**, then Play Again. Below them, the interpretation block and the Run Autopsy. The rank-10 block added zero anchors and names the Fix CTA as the screen's door. (Scope note: the webapp run screens carry no paid pointer in the block — the Due-pile door only — and the app end screens carry no Desk buy anchors at all. This judgment is about the static sample screen's baseline trio.)

**Per-seat verdicts:**

| Seat | Verdict | Line |
|---|---|---|
| Probie Week One | **Clutter** | "I thought the Fix button and the Buy button were two different books. I almost didn't tap either — I couldn't tell which one I was supposed to want." |
| Retester | **Clutter** | "You told me exactly what to fix, then asked for the same $59 again in different words, then $99. The second ask cheapens the first one — and the first one was good." |
| Night-Shift EMT | **Directing** | "The Fix button named my weak domain. That's not an ad, that's a prescription. I never read far enough to be bothered by the rest." |
| Volunteer Chief / TO | **Directing, with a reservation** | "A funnel is fine. But if you show two doors, write what each room is on the door. One line — 'the Guide teaches it; the System tests it' — and the pair stops looking like a repeat." |
| Out-of-State Instructor | **Clutter** | "The repeated Guide reads as a template error, not a strategy. My students would screenshot it as a joke." |
| Spouse | **Clutter** | "It asked him for $59 twice on one screen. I know it's the same book because I read carefully. He won't." |

**Panel judgment: CLUTTER, 4–2** — with precision about *which* anchor is the clutter. No seat objected to the Fix CTA (it is the funnel law working: named domain, named fix, one door) and no seat objected to the System button existing (a genuinely different product at a genuinely different job). The clutter is the **middle anchor**: the generic "Buy the … Guide — $59" duplicating the Fix CTA's destination with a weaker label. Three doors, but two of them open into the same room — the screen reads as asking twice, and two seats independently misread the pair as two different products, which is worse than clutter: it's confusion at the exact moment of highest intent. The interpretation block's own line — "the door for it on this screen is the Study Guide — this report's Fix button" — already anoints the right door; the generic twin competes with it. Dissent (Night-Shift, Chief) preserved above: the Fix CTA's personalization is doing the directing, and the pair is tolerable if the doors are labeled by job.

---

## 5. Findings for manager disposition

- **F1 — S3 — Duplicate Guide anchor, static sample end screens.** Fix CTA + generic Buy-Guide button point at the same item (`buy.html?item=<cert>-guide`) on one screen; panel 4–2 clutter; two seats misread them as different products. Recommendation for disposition: retire the generic Guide button wherever the Fix CTA renders (non-perfect runs); a perfect run has no Fix CTA, so the generic button is the door there and stays. System upsell untouched. (Builder-flagged at rank 10; the block itself added none.)
- **F2 — S4 — Reading order on the static sample screen.** The interpretation block renders *below* the anchor stack (it is appended after the report HTML, immediately before the autopsy as designed), while its copy calls the Fix button — which sits above it — "the door on this screen." The score's meaning finishes after the commerce. Manager/QA to disposition against the rank-10 composition law; the panel's read is that the block belongs directly under the report rows, above the anchors.
- **F3 — S4 — Oxygen Circuit's first gate is a pure guess for a true novice.** No learn pass precedes the first naming attempt (ten-name chip bank); teach-on-error + the Hint button carry it, and an assisted clear is honestly labeled. Probie-seat finding; the design's intent is on record — disposition is a judgment call, not a defect claim.
- **F4 — S4 — Radio readout counts only the five structured fields.** Unit and address are collected but unscored, and the readout's "carried X of Y elements" refers to the fields alone — a report with a blank address can read as complete. The model transmissions include address (and, Ranch House, "has command") with no scored field for either. Craft observation for Eric's pass/design queue; panel does not adjudicate radio doctrine.
- **F5 — S4 — Radio section header doesn't name its pathway.** Every other Lab section names its cert family in the header/intro; the Radio Reports section header and intro do not say Firefighter I (the pairlines carry it). Findability nit; no content is mis-served.
- **F6 — S4 — Label-pack Timed lock reason lives in the page hero, not on the pack.** The sequencer explains its own lock in words ("Timed unlocks after one clean Drill run"); the label packs' mode bar shows Timed without its unlock condition on the pack itself (hero copy states the Recall rule globally). QA check item: confirm the label engine's locked-Timed affordance explains itself; panel could not find it in the walk.
- **F7 — S4 — CountdownPlan discoverability when the date is skipped.** The signup date is optional; with no date (or a past date handled — that state is covered) the profile renders no plan card and no prompt to set one; the only route is the profile details form. Retester seat: *"I skipped the date because I hadn't booked yet. Nothing ever asked me again."* Observation for disposition.

**Accuracy smells — routed, NOT adjudicated (Eric's gate + the audits'):**
- SCBA part 2 (cylinder valve): "opened fully (and backed a quarter-turn by some department habits — your SOP governs)" — the back-off practice is contested in current training; the sentence hedges to SOP. Route to Eric's SCBA eye.
- SCBA part 5 (pressure reducer): "about 50–100 psi" intermediate pressure — plausible range across makers; route with the same pass.
- MWS sequencer: fill site is established at step 6, after the first tender dumps (step 4) — Instructor seat noted some departments establish fill first/parallel. The pack keys to the WA packet's own sequence (form 3000-420-227, sheets 9–11) — provenance question for the audit trail, not a panel ruling.
- No other seat tripped on a fact. CountdownPlan, interpretation, and Lab copy contain zero prediction/readiness language anywhere the panel read.

**Segregation:** no slip found. No seat was served content outside its cert inside any run; tier bakes verified by file size and content (visitor stub 430 B · member-only data in the member bake · full data only in plus). The Lab page displays all pathway sections with locks and labels — display, not serving; the EMT seat's Radio scores are recorded as cross-pathway color only.

**"Couldn't find the next step" moments:** Probie's first circuit gate (F3) · Retester's missing countdown prompt (F7) · Spouse reading the sample screen's blurred rows (resolved by the line beneath them; dissent recorded in §2B). No dead ends anywhere else: every Lab finish state names its next move (closer, exit test, due queue, or the model).

**Positives the manager should hear:** the CountdownPlan's short-runway honesty and the interpretation block's "a reading, not a standing" were the two most praised strings in the entire walk, by the two most skeptical seats (Retester, Instructor). Eric's Anatomy C3 wording and the SCBA open/closed-circuit addition both read as authored-by-a-practitioner to the seats that opened those packs.

---

## 6. Gate disposition (for the manager)

Cycle status after this gate: rank 10 and the Lab bake have been **walked by a rotated panel on the built artifacts**; every material finding above is listed with severity for manager disposition. Nothing in this report changes the tree. The Fun question is answered on the A2 split (Judgment 1) and the anchor question is answered with a named culprit and a scoped recommendation (Judgment 2 / F1). Eric's reserved gates are untouched: no accuracy item in this report is adjudicated, and the smells in §5 route to his pass and the audit trail.

*Panel-After-Build Gate record — Rank 10 + Lab Bake — Oct 18, 2026.*
