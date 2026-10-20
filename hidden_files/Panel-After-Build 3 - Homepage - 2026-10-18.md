# Panel-After-Build 3 — Homepage + Audience Re-Walk — 2026-10-18

**INTERNAL QA ONLY.** Panel personas are simulations. Their words steer the build; they are **never** published as customer voices, quoted in marketing, or presented as real feedback (Reviews law).

**Gate:** §6.1 Panel-After-Build, **third application** — the homepage build (`3b6702c`), which passed its finder recheck (`0f5a68d`, all 9 items confirmed). This gate (a) walks the three homepages with a **fresh, rotated panel**, (b) discharges the **Audience Panel Round's re-walk obligation** for seats 2 / 3 / 7, and (c) emits the fix list for the homepage fix pass that follows. **This pass fixes nothing** — the panel reports; builders fix after; a finder rechecks (nobody verifies their own work).

**Artifacts walked (current bakes, censused fresh for this gate):** the baked tier views `~/workspace/tmp-build/views/{visitor,member,plus}/index.html` + `views/app/index.html`, and the webapp production build's prerendered `/` (`.next/server/app/index.html`). Tree HEAD at walk time: `4e4a807`. Homepage sources are unchanged since the build commit — `git diff 0f5a68d..HEAD` touches no homepage source (ops-repairs / merch / docs commits only) — so these bakes are the build the finder rechecked, re-censused here from the files, not from either prior record.

**Panel:** ROTATED composition — six new seats, none reused from the Rank 10 + Lab panel (Probie Week One · Retester · Night-Shift EMT · Volunteer Chief/TO · Out-of-State Instructor · Spouse), the PR-1 panel (Switcher · Rural Volunteer · Training Captain · Tech Skeptic · HazMat-Aware Recruit · Father), the Consumer Panel roster, or the Audience Panel (whose seats 2/3/7 return in §3 under their standing re-walk obligation — a different instrument, not a rotation violation):
**The Dispatcher** (Maya, 27 — 911 dispatcher, four years; EMT course starts in January, fire academy after; lands static cold from a search at 2 AM after shift, phone) · **The Lateral** (Tom, 34 — Oregon EMT-B relocating to Washington; desktop; lands webapp; wants the WA reciprocity picture) · **The Second-Career Teacher** (Denise, 44 — taught high-school science 15 years; academy starts in spring; reads every word, tablet, lands static) · **The New Hire** (Jordan, 25 — three months into probation at a career department; the IFSAC FF-I written is a condition of keeping his job; app-first, department iPhone) · **The Inspector-Curious Medic** (Rosa, 36 — paramedic nine years, knees going; eyeing the prevention/inspector track; lands webapp; hunts the CFI placement) · **The Counselor** (David Okafor, 41 — high-school counselor; students ask him how to become firefighters; lands static hunting the road-in for a 17-year-old).

**Scales:** Eric's seven questions per surface (MS makes sense · WK works · IN interests me · LN am I learning · CB come back · WI worth it · DI draws people in / benefits someone) + the standing grades **Clean · Makes Sense · Fun-as-play · Compelling-as-training · Am I Learning**, reported as a **split, never averaged**. The Fun standing line is **7.4**; F-GAME's "No" for fun-as-play stands until a panel lifts it on evidence.

---

## 1. Verification of the build's claims — from the current bakes

Every claim re-derived from the artifacts for this gate (heading censuses, href censuses, string counts, file-existence sweep). The finder's verdicts are not re-graded here; this is the panel's own artifact base, and it agrees with the recheck on every load-bearing point.

| # | Build claim | This gate's census | Verdict |
|---|---|---|---|
| 1 | One canonical 17-step story, same order, all three surfaces | Static H2 sequence: Hero → QOTD → Start where you are → How it works → Math+proof → Two front doors → Pick your track → Play & Practice → Ask the Desk → Pathways → The Profession → Practicals → What members get → Pricing → Built for the prevention side → Before you ask → Start free band → Get the app — the §6a order. Webapp: same order (tutor H2 at position 9, Play & Practice at 8, Practicals at 12). App: the §6d-sanctioned rendering (pathways in words high, QOTD after the Mission cluster, who-builds between tutor and Practicals). | **CONFIRMED** |
| 2 | Tutor door at step 9 | Static: "Ask the Desk" is H2 #9 (door → the account library). Webapp: "Meet the tutor that reads your runs" is H2 #9, taste still early in the QOTD section. App: Ask the Desk directly after the whole-Desk explainer (door → `tutor.html`). | **CONFIRMED** |
| 3 | Play & Practice block with real doors; Lab's first named static door | Static: Games → `games.html` · Training Lab → `lab.html` (×1; pre-build ×0) · Flashcards → `flashcards.html` · Calculators → `calculators.html` — all files exist in all three baked trees. Webapp: Lab → `/lab` · Games → `/lab` (label honestly reads "Open the Training Lab →") · Flashcards → `/library` · Calculators → `/calculators`. **App: the Lab is not named at all — see Finding P3-F1.** | **CONFIRMED on static + webapp; GAP on app (P3-F1)** |
| 4 | Static buy links 16 → 8 | Exactly 8 `buy.html` hrefs in each static bake: ff1-guide, ff1-system, emt-guide, emt-system, ff2-guide, fi1-guide, fi2-guide, cfi-guide. Price tokens 45 (was 60); the $320 argument prints once. Webapp's price figures all reconcile with the ruled catalog ($129 = Career Track saving $316→$187 · $275 = BYOB max saving · $449 = All-Access saving $948→$499 · $319 = BYOB-6). | **CONFIRMED** |
| 5 | Codie byte-identical, unmoved | Her review text + "— Codie Harrington, preview tester" + permission line extract **identically on all four renders** (this gate's span md5 `e6c36130…`, same extraction applied uniformly); placement unchanged — inside the step-6 math block on static + app, her own section between Who-builds and FAQ on webapp. | **CONFIRMED** |
| 6 | Today's Mission member-state only (static) | Visitor bake: "Today's Mission" occurs **0 times**; the only `homemission` byte-string is the inline guard script's no-op `getElementById` reference — no member markup ships. Member + plus bakes: Mission present (17 sections). | **CONFIRMED** |
| — | Link integrity | Full sweep of every internal target + fragment on all four baked homepages: **zero dead file targets, zero dead fragments** (the only non-resolving strings are JS template fragments inside a script, not links — same as the recheck found). | **CONFIRMED** |

---

## 2. The fresh panel walk — three homepages

### 2a. Static homepage (visitor bake; member beats noted per seat)

| Seat | MS | WK | IN | LN | CB | WI | DI |
|---|---|---|---|---|---|---|---|
| Dispatcher (Maya) | 9 | 9 | 8 | 7 | 8 | 8 | 7 |
| Lateral (Tom) | 8 | 8 | 6 | 6 | 6 | 7 | 6 |
| Teacher (Denise) | 9 | 9 | 8 | 8 | 8 | 9 | 8 |
| New Hire (Jordan) | 9 | 9 | 9 | 8 | 9 | 9 | 8 |
| Medic (Rosa) | 8 | 9 | 8 | 7 | 7 | 8 | 7 |
| Counselor (Okafor) | 7 | 8 | 6 | 6 | 5 | 7 | 8 |
| **Mean** | **8.3** | **8.7** | **7.7** | **7.0** | **7.3** | **8.0** | **7.3** |

**Standing grades (means): Clean 8.8 · Makes Sense 8.7 · Fun-as-play 6.9 · Compelling-as-training 8.6 · Am I Learning 7.2.**

Seat notes. **Maya** landed at 2 AM with no cert and an EMT course in January: the QOTD (step 3) hooked her before the catalogue could assume anything about her; "Start where you are" speaks to her January self ("EMT class coming up?") but not her tonight self — she filed the adult version of the dreamer gap (see §3, N1). **Denise** read all 17 steps top to bottom — the only seat who did — and graded the discipline: *"One claim per stop, the math once, the prices once. My students won't read all of it, but everything they stop on is true and in the order they'd ask."* She docked LN: the homepage *routes* to learning more than it teaches, QOTD excepted. **Jordan** treated static as "the store building" — front doors, sample, done in four minutes; his center of gravity is the app (§2c). **Rosa** found the inspector ladder complete and honestly priced; her one mark is the track grid (see Finding P3-F6 — recorded, not adjudicated). **Tom** (lateral) found no rung addressed to an already-certified mover — "Start where you are" sorts by *entering*, not by *arriving* — a note, not a defect: his answer lives on the EMT page and the Profession hub, and he found both in two taps. **Okafor** is §3's corroborating seat (below).

### 2b. Webapp homepage (prerendered `/`)

| Seat | MS | WK | IN | LN | CB | WI | DI |
|---|---|---|---|---|---|---|---|
| Dispatcher (Maya) | 9 | 9 | 8 | 8 | 9 | 8 | 8 |
| Lateral (Tom) | 9 | 9 | 7 | 7 | 7 | 8 | 7 |
| Teacher (Denise) | 9 | 8 | 8 | 8 | 8 | 8 | 8 |
| New Hire (Jordan) | 8 | 8 | 8 | 7 | 8 | 8 | 7 |
| Medic (Rosa) | 9 | 9 | 9 | 8 | 8 | 9 | 8 |
| Counselor (Okafor) | 7 | 8 | 6 | 6 | 6 | 7 | 8 |
| **Mean** | **8.5** | **8.7** | **7.8** | **7.3** | **7.8** | **8.0** | **7.7** |

**Standing grades (means): Clean 8.9 · Makes Sense 8.8 · Fun-as-play 7.0 · Compelling-as-training 8.7 · Am I Learning 7.4.**

Seat notes. The webapp graded highest of the three — the tutor's taste living inside the QOTD section (early) with its named door at step 9 is the version of the story two seats (Maya, Rosa) independently called *"the one that shows its best thing twice: once to taste, once to enter."* **Rosa's** inspector hunt ended satisfied: CFI named in the catalogue with its own door, the ladder drawn as "Two ladders, one Desk." Two lived frictions, both already known to the queue and now walked, not just inventoried: **Maya and Jordan both tapped the Games door expecting a games room and landed in the Training Lab** — the card's label ("Open the Training Lab →") kept it honest rather than baited, but the Games door and the Lab door are *the same door* on this surface (Finding P3-F3 → Doctrine Audit B-4). And the Flashcards door's label is the generic "Open your library →" — the door is real, the label doesn't say flashcards (Finding P3-F4).

### 2c. App homepage (baked app view)

| Seat | MS | WK | IN | LN | CB | WI | DI |
|---|---|---|---|---|---|---|---|
| Dispatcher (Maya) | 8 | 8 | 8 | 6 | 8 | 7 | 7 |
| Lateral (Tom) | 8 | 8 | 6 | 6 | 6 | 7 | 6 |
| Teacher (Denise) | 8 | 8 | 7 | 6 | 7 | 8 | 7 |
| New Hire (Jordan) | 9 | 9 | 9 | 7 | 9 | 8 | 8 |
| Medic (Rosa) | 8 | 8 | 7 | 6 | 6 | 7 | 6 |
| Counselor (Okafor) | 8 | 8 | 7 | 6 | 7 | 7 | 8 |
| **Mean** | **8.2** | **8.3** | **7.3** | **6.3** | **7.3** | **7.3** | **7.0** |

**Standing grades (means): Clean 8.6 · Makes Sense 8.3 · Fun-as-play 7.1 · Compelling-as-training 8.2 · Am I Learning 6.3.**

Seat notes. The app home is the persona surface — its first screen sorts *people* ("Headed to the academy?" / "EMT class coming up?" / "Switching to prevention?") before it sorts products, and the seats it fits (Jordan, Maya, Okafor's students) felt addressed a full screen earlier than on static. **Jordan** graded it his home surface: no buy links at all on the app home (pricing doors only) read to him as *"it wants me trained, the store is one tap over when I want it"* — the consumption shape working as designed. The app's Am-I-Learning is the lowest of the three (6.3) and the panel is precise about why: the app home is all doors — the learning itself lives one tap in (demo decks, library), including the QOTD block, which is a door to the playable daily rather than the question in place. That is the app's pattern, not a hidden flaw — except for the one absence no seat could route around: **the Training Lab is never named on the app home** (Finding P3-F1).

### 2d. Eric's three questions (per seat, across surfaces)

- **Maya (Dispatcher):** *Want to see:* "The EMT desk from the dispatch chair — what the field crew wishes the voice on the radio knew." *Come back:* "The daily question at 2 AM. It's awake when I am." *Helps you learn:* "The sample telling me which third of the subject I'm missing before I've paid anyone."
- **Tom (Lateral):** *Want to see:* "One line for people like me: already certified somewhere else, what's my Washington path." *Come back:* "If the EMT page answers the reciprocity question straight, I'll live there until I test." *Helps you learn:* "Questions that cite the standard. I can check the citation; I can't check a vibe."
- **Denise (Teacher):** *Want to see:* "How a topic is taught, not just tested — one full lesson, open." *Come back:* "The plan that knows my academy start date the way the countdown knows an exam date." *Helps you learn:* "Being shown my error pattern. I've graded enough papers to know that's the whole job."
- **Jordan (New Hire):** *Want to see:* "The skills stations my evaluator will actually run — the sheets, in the app, offline." *Come back:* "The streak and the Mission. My department phone is the only desk I have." *Helps you learn:* "Timed runs that end when they say they end."
- **Rosa (Medic):** *Want to see:* "The inspector ladder priced and sequenced like the fire ladder is — it's mostly there; the CFI corner still reads like a footnote." *Come back:* "A desk that treats nine years of ALS as an asset, not a restart." *Helps you learn:* "Code sections behind answers. Prevention is a citation job; prep like it."
- **Okafor (Counselor):** *Want to see:* "The road in, on the front door, in words a 16-year-old uses." *Come back:* "I come back when a student asks. I need the answer to be one link I can hand them." *Helps you learn:* (his students) "Anything that starts where they are instead of where the test is."

### 2e. The Fun judgment — split, never averaged

**Fun-as-play, homepages: static 6.9 · webapp 7.0 · app 7.1 — no surface lifts the 7.4 standing line. F-GAME's "No" STANDS for the homepages.** The panel's precision, unanimous: a homepage is a lobby, and grading a lobby as a game is the wrong instrument — what a lobby owes is that the play is *named and one tap away*, which the Play & Practice block now does on static + webapp and the demo door does (unnamed, for the Lab) on the app. The play surfaces themselves were graded at their own gates (Lab 7.1 · ERG Drill 7.0); nothing in this walk contradicts those numbers. **Compelling-as-training is the homepages' axis and it is strong: 8.6 · 8.7 · 8.2** — the story order itself teaches what the Desk is before it asks for anything. **Dissent preserved:** Jordan holds the app home *is* playful for a new hire (persona cards + streak cluster, his Fun 7.8 personal grade) and that the line should be read per-surface-age, not per-surface; the panel records his vote and does not adopt it — the standing line is a line, and 7.1 does not cross it.

---

## 3. Audience re-walk — seats 2, 3, 7 against the six covered findings

*The obligation from the Audience Panel Round: the six findings the homepage build claimed to cover are re-walked by the seats whose walks produced them, on the current bakes. Verdicts are per finding; each seat's evidence is their own.*

| # | Covered finding | Verdict | Evidence |
|---|---|---|---|
| 1 | **Tutor's missing door** (was: last block on static + app) | **CLOSED** | All three seats: static Ask the Desk sits at step 9 with a named door; app Ask the Desk follows the whole-Desk explainer with its `tutor.html` door; webapp TutorDemo at step 9. Jayden, who never looked for a tutor: *"It's in the middle of the page now, with a name. Before it was like a basement."* |
| 2 | **Lab has zero homepage links** | **CLOSED on static + webapp · STILL OPEN on the app home (→ P3-F1)** | Static: the Play & Practice block names the Training Lab with a door (`lab.html` ×1, was ×0). Webapp: named, doored (`/lab`). **App: the word "Lab" occurs 0 times on the baked app homepage** — no name, no lab href; the Lab exists only inside `demo.html` behind the generic Demo button. Sofia: *"On the website the Lab has a door with its name on it. In the app it's a room inside another room and nobody says its name."* |
| 3 | **Duplicate catalogue / $320 twice / 16 buy links** | **CLOSED** | Alvarez re-read the full static home: the $320 argument prints once, buy doors are 8, one catalogue. Jayden: *"The price wall is shorter. I got to the games before my eyes glazed this time."* Counts verified in §1 (45 price tokens, 8 buy hrefs). |
| 4 | **Crew card in the app hero** | **CLOSED** | Alvarez: the app hero row is the three candidate cards; the "For departments & training officers" card sits in the row directly below, officer path still 1 tap. He notes the app home no longer prints the $69.00/seat figure (finder's RC-2) and that it costs him nothing — his door is the static home (which still prints the crew line in the math block and a "See crew packs →" door) and pricing. *"The app is the candidate's building. It should be."* |
| 5 | **App QOTD depth** | **CLOSED** | Sofia: QOTD now sits directly after the Mission cluster, in the page's upper half (was ~block 10 of 11, near the bottom). Her one note, accepted as the app's pattern and recorded, not scored as a defect: the block is a *door* to the playable daily in the demo, not the question in place — one extra tap, streak intact. |
| 6 | **Today's Mission rendering for static visitors** | **CLOSED** | Artifact-verified in §1: the visitor bake carries no Mission markup at all (string count 0; guard-script reference only). Jayden, visiting signed-out: *"Nothing on the page pretends to know me. Before, there was a box that felt like it was somebody else's homework."* |

**Re-walk grades on the new homepages (per seat):** Jayden (static) — Clean 7.6 · Makes Sense 7.0 · Fun 8.0 · Compelling 6.8 (up from 6.2; the games block and the shorter price wall moved him; N1 below caps it). Alvarez (static) — Clean 9.0 · Makes Sense 9.2 · Fun 5.5 (not his axis, as before) · Compelling 8.8. Sofia (app) — Clean 8.7 · Makes Sense 8.6 · Fun 7.8 · Compelling 8.6 (up from 8.3; QOTD placement and the findable tutor; the unnamed Lab is her remaining splinter).

### N1 — the pre-cert door: STILL OPEN (S2), exact current state

The re-walk confirms the expectation: **the build changed no part of N1**, and the state is now documented precisely, including one correction-in-detail to the Audience Round's census:

- **Source counts are identical before and after the build** (`git show fb1e201` vs `3b6702c` vs HEAD, `files/site/index.html`): `profession.html` ×1 → ×1 · `hiring-road.html` ×0 → ×0 · `success.html` ×1 → ×1. The build neither fixed nor worsened N1; it was never in the build's 11 items.
- **Correction-in-detail:** the Audience Round recorded that profession.html "does not appear at all" in the homepage's link census. On the artifact, the hub has exactly **one** link on the static homepage — in the **quick-links tab bar** directly under the header (`🧭 The Profession`, beside Products / Question of the Day / Get the App) — and it existed pre-build. The correction changes the census, not the finding: a bare chrome tab labeled "The Profession" is not a door addressed to a pre-cert visitor. Okafor, this gate's fresh seat, read that tab the way Jayden's cohort would: *"'The Profession' sounds like it's for professionals. A kid reads it as 'not you.'"*
- **hiring-road.html has zero links from the static homepage** — exactly as the Audience Round found. The Hiring Road page is reachable at **2 taps** via the step-11 Profession section's card ("🎯 Set Yourself Up for Success — The road in, walked in order — hiring, interviews, the packet, and the traps that end candidacies early" → `success.html`, which links Hiring Road ×4), or 3 taps via the hub. The road-in content is *named* at step 11 under the name "Set Yourself Up for Success" — below the catalogue, in the story's back third, addressed to no one in particular.
- **What is still missing is the rung itself:** nothing in the first screenful, and nothing in "Start where you are" (whose three cards all presume motion already begun — academy-bound, EMT class, switching), speaks to the visitor with no cert, no class, and no academy date. Jayden's re-walk, verbatim in substance: *"The page is better. The games have a door now, the prices shut up sooner. But the first thing it still says to me is 'Pass the exam,' and I still don't have one. The road page is in there — I found it this time because I knew it existed. A kid who doesn't know won't."*
- **Cross-surface state, for the fix pass's brief:** the webapp homepage doors the Profession hub in its body (step 11, "More than the exam," → `/profession` + `/profession/success`) but the webapp has **no hiring-road route at all**; the app homepage doors the hub via its persona card (→ the webapp `/profession`) and likewise names no road. N1's fix is therefore a *static-first* rung with a cross-surface naming decision, not three separate fixes.

**Verdict: N1 STANDS at S2.** The 18-year-old test still fails on the static front door — mitigated in fact (a chrome tab, a step-11 card, a 2-tap path for a reader who already knows) and unmitigated in address (no rung speaks to the dreamer). It routes to the homepage fix pass as tasked.

---

## 4. Findings & fix list output

*Every confirmed defect from §§1–3, dispositioned for the fix pass that follows. This panel built nothing and fixed nothing.*

| # | Finding | Severity | Disposition |
|---|---|---|---|
| P3-F1 | **The Lab is unnamed on the app homepage.** "Training Lab" and "Lab" occur 0 times in the baked app index; no lab href exists there. The Lab is reachable only inside `demo.html` via the generic Demo button, while static + webapp name it with a door. The build's headline — Play & Practice doors the Lab from *every* homepage — holds on two of three surfaces. (The §6d disposition sanctioned dooring via the Demo button; the panel grades the *claim against the artifact*: an unnamed flagship inside a demo is a Nothing-Buried miss on this surface.) | **S3** | **Homepage fix pass** — name the Lab in the app whole-Desk explainer and door it (`demo.html#lab` anchor exists). One-line class. |
| P3-F2 | **N1 — no pre-cert door on the static homepage** (§3, full state). | **S2** | **Homepage fix pass** (as tasked — the fix pass absorbs N1). Brief carries: the exact current state (§3), Okafor's tab-wording evidence, and the cross-surface naming decision (webapp has no hiring-road route; app doors the hub only). The panel does not draft the rung. |
| P3-F3 | **Webapp Games door and Lab door are the same door.** Both Play & Practice cards land on `/lab`; the Games card's label honestly names the Lab, but a visitor tapping "Games" gets the Lab — walked live by two seats this gate. This is doctrine item **B-4** (webapp has no games route though copy names games), confirmed as lived experience, not just inventory. | **S3** | **Route to Doctrine Audit** — B-4 is already in its fix list; the real cure is the games route, a build decision above fix-pass scope. The panel adds: no copy change in the fix pass should pretend otherwise; the honest label stays until the route exists. |
| P3-F4 | **Webapp Flashcards door label is generic.** The door is real (`/library`) but labeled "Open your library →" — the only Play & Practice door whose label doesn't name its destination's content. | **S4** | **Homepage fix pass** — label copy only (e.g., name the decks), if the manager wants it in this pass; otherwise Doctrine Audit sweep. No structural work. |
| P3-F5 | **Static tutor door leaves the static surface.** Ask the Desk's door is an absolute webapp URL (`thepreventiondesk.com/profile`) amid otherwise-local doors — by design (the tutor lives in the account library; recheck-confirmed), and seats understood it *after* the click; the click itself reads as leaving the site. | **S4** | **Record-only** — design as built. Revisit only if the sitting's hosting shape changes what that URL resolves to; the hard gate's live checks own that question. |
| P3-F6 | **CFI's place in the static track grid** (Rosa's observation): the grid runs FF-II · FI-I · FI-II · CFI with the CFI card last, while the Inspector tab/certbar order puts CFI first. | — | **Record-only, routed to Eric's reserved open decision (track-grid cert order).** The grid was untouched by the build on Eric's instruction and is untouched by this panel's authority; the observation is preserved for the day he rules. No severity assigned — it is a policy question wearing a layout's clothes. |
| P3-F7 | **App Profession card exits the app** (absolute webapp URL) — the app home's only persona card that leaves the app; Tom's context-switch note. Profession content lives on the web by design; the app carries no profession pages. | **S4** | **Record-only** — design property, honestly arrived at (the card names its destination). Revisit if the app ever grows native profession pages. |

**Nothing else.** No dead links, no wrong prices, no moved Codie, no member state leaking to visitors, on any of the three homepages, found by six fresh seats or three returning ones. The trust floor the Audience Round recorded held through a second, rotated walk.

---

## 5. Gate disposition (for the manager)

Cycle status after this gate: the homepage build has been **(a)** verified against its claims on the current bakes (§1 — all confirmed, one gap: the app Lab naming), **(b)** walked and graded by a rotated six-seat panel on all three surfaces (§2 — Clean 8.6–8.9 · Makes Sense 8.3–8.8 · Compelling-as-training 8.2–8.7 · Fun-as-play 6.9–7.1, **F-GAME's "No" stands**), and **(c)** re-walked by Audience seats 2/3/7 (§3 — five of six covered findings **CLOSED**, the Lab door closed on two surfaces and open in miniature on the app, **N1 STILL OPEN at S2** with its exact state documented). The fix list (§4) is sized for the homepage fix pass: two items in-pass (P3-F1, P3-F2/N1; P3-F4 at the manager's option), one routed to the Doctrine Audit (P3-F3/B-4), three record-only. Eric's reserved calls are untouched: the grid order (P3-F6) routes to his open decision exactly as found, and no seat's words anywhere in this record are customer evidence.

*Panel-After-Build Gate, Application 3 — Homepage — Oct 18, 2026. Nobody verified their own work: this panel walked baked artifacts and censused them fresh; the builder's record and the finder's recheck were read only after the censuses were taken.*
