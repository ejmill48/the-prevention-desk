# Gold Games Build — 2026-10-19

**Charge:** Eric's ruling, Oct 19, 2026 (~4:47 PM PDT): "Build the Gold next wave."
**Source of truth:** `files/New Game Ideas Research - 2026-10-19.md` + NEW-GAME-RESEARCH
deposits in `hidden_files/evolution-backlog.md`. Deposit form governs; where a
deposit conflicts with a hard fence in the charge, the fence wins and the
conflict is recorded (see Call Your Shot).
**Scope:** NGR-03 Watch Me First · NGR-01 The Daily Board · Call Your Shot
(Ledger merge mechanic) · NGR-04 The Why Round · Walk the Path (GEN2-1 Egress
Path measurement mode). First alternate NGR-09 is NOT in this wave.
**Posture:** builds land behind the password gate on the dev backend; NO deploy
in this wave — ends READY-TO-DEPLOY with commit ids. Tree work is serialized
in short windows behind the concurrently active lanes (Bottle build ·
build-everything wave · Doors Not Scrolls IA pass); explicit-path commits only.
**Standards:** MS-8 one-thumb beat law (60–90-second beats, phone-first,
resumable) · Trust Laws · no pass-prediction mechanics · no AI debrief ·
no dark patterns · designed / built / proven reported honestly; proven =
driven playthroughs + scoring verified + independent play-test hunting
exploits (Radio Reports standard).

---

## Design consolidation (coordinator, pre-build)

Shared seams (the Bottle pattern, commit 52b73df): content authored in the
generator layer (`~/workspace/tmp-build/`, mirrored to
`hidden_files/build-tooling/`), emitted to `files/site/lab-data.js`-family
data, `files/app/data.js`, `webapp/lib/lab-data.ts`; engines in
`files/site/lab.js`, `files/app/lab.js`, webapp components/lib. Day-key law =
the QOTD law (one UTC day-key, ×3 surfaces; QOTD EPOCH 20742 / STEP 89 is
QOTD's own — each daily mechanic carries its own constants, never shared).

### G1 — The Daily Board (NGR-01)
- Certs = the six live banks: FF-I · FF-II · EMT · FI-I · FI-II · CFI.
  Per cert: a launch bank of 10 boards in deterministic UTC-day rotation
  (own epoch/stride constants) + 1 starter board (8 items, 2 groups of 4).
- Board form: 16 items → 4 groups of 4; every group carries a printed rule
  statement shown when the group locks; every item drawn from the cert's
  live-bank confusable families (the bank's own distractor families — meds vs
  contraindication classes, findings vs code families, placard/ERG families,
  occupancy vs code families). Decoy discipline: ≥4 items per board plausibly
  fit a second group on surface similarity but fail its rule as written.
- Play: tap 4 → submit. Correct locks + rule prints. Wrong = a mistake;
  "one away" signal when exactly 3 of 4 match one group. **4-mistake budget,
  then the board ends and all rules print. No timer anywhere. No streak** —
  nothing is written to streak machinery; completion state exists only so the
  archive can show attempted/solved.
- Archive: past boards from the launch epoch forward, playable, PLUS tier
  (QOTD-archive tier terms, per the auditor's seam ruling). Today's board:
  free member. Starter board: member.
- Share: copies a spoiler-free grid shape (solve-order color squares +
  mistake marks) + cert + date. **Never a score, never a time.** No comments
  or social layer (A6).
- Ship gate: generator validation fails the build unless every board is
  16 unique items / 4×4 partition / rule present per group, and the starter
  is 8 / 2×4. Independent SME read checks every item against every other
  group's rule on its board (cross-fit audit) before the content is proven.

### G2 — Watch Me First (NGR-03)
- Engine: a scripted replay player. A script = ordered steps, each with
  scene text + expert think-aloud + optional freeze point. Freeze point =
  predict the next move (pick from options) + "what are you watching for?"
  (pick). One step per script is the planted error: in Replay 1 the expert
  voice catches it on the face of the script (labeled as a catch in the
  autopsy, Trust Law 4); in faded replays the student must spot it.
- Fade ladder: **R1** full (reasoning + actions visible, predicts at
  freezes) → **R2** reasoning blanked at two steps (student supplies the
  missing reasoning step from options) → **R3** actions blanked too
  (student supplies the action at every step) → **R4** the family's own
  playable run, unaided. Progress persists locally per family.
- **Production rule (Vf dissent, adopted): every script prints its source
  basis on its opener screen.** SME-authored deterministic content only;
  never peer video, never an AI debrief.
- Families in this wave (coverage stated honestly — the engine is the
  product; remaining families are an authoring program):
  1. **EMT — Oxygen, Start to Finish.** Built on the Gate Circuit Oxygen
     Path substrate; R4 = the Oxygen Path circuit itself. Source basis
     printed: NREMT/NHTSA oxygen-administration + BVM skill-sheet structure
     and live bank items emt-002/003/005/008/009 (named, never reproduced).
     Planted error: reaching for a nasal cannula on a patient whose
     breathing is inadequate — caught on the face ("a cannula won't move
     air for her — she needs the bag").
  2. **Radio Reports — The Ranch House, Watched First.** Think-aloud of
     the size-up transmission built from LAB-E's authored ranch-house
     model (A-6); R4 = the ranch-house Radio Reports run. Temporal seam
     honored: this opener runs BEFORE the attempt; the activity's own
     model-after-readout rule is untouched. Planted error: beginning to
     transmit before the C-side is seen — caught on the face.
- Doors: Lab + Play & Practice, per family, seated BEFORE the family's own
  activity door.

### G3 — Call Your Shot (Ledger merge — mechanic only)
- Control: in **practice modes only — never the scored Exam Sim** — after
  the student picks an answer and before any reveal/grade, a one-tap
  confidence commit: **Sure / Think so / Guessing** (≥42px targets). The
  commit is required to reveal; it costs exactly one tap (MS-8).
- Surfaces: webapp practice runs (quizrun practice kinds — NOT exam-sim
  kinds), static practice flows, app practice flows. The builder maps run
  kinds per surface and records the map here; any flow whose kind cannot
  be proven practice-only is excluded, and the exclusion is recorded.
- Storage: confidence rides the attempt/run record (runstate family +
  local mirrors per surface convention). **Miss-deck prioritization:**
  confident-and-wrong (Sure + wrong) sorts first in the miss deck, then
  Think-so wrong, then Guessing wrong — silently. No label, no banner,
  no explanation of the ordering prints anywhere.
- **THE FENCE AS IMPLEMENTED:** no calibration readout, no percentages,
  no aggregates, no pattern language, the word "calibration" appears in
  no user-facing string. Per-item confidence marks may echo in the run's
  own review as raw facts (the student's own input), with no aggregation.
  Pattern printing waits for The Ledger's threshold machinery
  (n ≥ 20 scored answers in family across ≥ 3 sessions) — that machinery
  is NOT built in this wave.
- ⚠️ **CONFLICT RECORDED:** research digest §1 says that below threshold
  the readout "prints 'not enough data yet'." The charge's fence is
  stricter — no readout surface at all until the threshold machinery
  exists — and per the charge, the fence wins. Nothing prints.
- Build condition from the panel dissent (adopted): the control appears
  on the FIRST practice item a student meets — never behind a Ledger door
  (Nothing Buried applies to merged features).

### G4 — The Why Round (NGR-04)
- Form: cert-keyed rounds inside the practice flow. After the answer
  commit (and after the Call Your Shot commit where both ride), BEFORE
  the reveal: (1) build the causal chain — tap clause tiles into order
  (3–5 true clauses + 2–3 plausible distractor clauses); (2) pick the
  tile that states why the runner-up answer fails (1 correct of 3).
  Then the reveal lands and is scored against the student's own stated
  reasoning: chain exact-order = full match; one transposition = partial
  (readout names the swapped link); runner-up tile right/wrong stated
  as a per-item fact. No aggregates print (per-run facts only).
- Generation form only — never pick-the-explanation multiple choice
  (Bisra: the weak form is not built). Tile ORDER is the generation.
- Coverage v1: **12 EMT items** whose live-bank rationales carry an
  explicit causal chain; tiles are authored FROM those rationales
  (source = the item's own rationale; item IDs listed in the build
  record). The digest's nitro chain is one of them ("nitro vasodilates
  → preload falls → a pressure already at 88 systolic has no margin").
  Items without an authored chain offer no Why Round — honest coverage,
  never backfilled with invented chains.
- Placement: EMT practice flow on all three surfaces + a "Why Rounds"
  door on the EMT desk / Play & Practice listing the covered set.
  Positioned as solo study (Drill-Night dissent, recorded in research).

### G5 — Walk the Path (GEN2-1 Egress Path, measurement mode)
- Deposit form honored: this is a **mode of the GEN2-1 Egress Path
  entry in the Lab — not a new standalone title, not a new game door of
  its own.** (The gate-by-gate Egress Path circuit run remains IM-3's
  follow-on authoring; this wave builds the measurement mode that the
  research round deposited. Recorded as the scoping line.)
- Mechanic: an SVG floor diagram; the most remote point is marked. The
  student taps connected path segments to trace the route to an exit
  entrance; the measured length accumulates segment by segment on the
  face. A straight-line "as the crow flies" dimension prints on the
  diagram as a labeled distractor. Then the commit: **Compliant /
  Violation**, and if violation, name the breached limit — **Travel
  distance** or **Common path**. Scoring keys on the route the student
  actually traced: totals vs the stem-given limits; tracing to a farther
  exit when a nearer compliant route exists is the far-exit error and
  the autopsy names it; a commit that matches crow-flight math against
  a traced total over the limit is named as the crow-flight error.
  Autopsy prints the measured path, both limits, and the citations.
- **Every limit is given in the stem** as a given ("the stem states the
  limit as 200 ft — verify against your adopted code"). Sections cited
  on the face: IBC §1017.3 (measurement along the natural and
  unobstructed path) and §1006.2.1 (common path). **No code table is
  ever reproduced.** FI-I/FI-II cert-keyed doors; no CFI/NFPA-101 deck
  (rides the rank-23 re-base, never blended).
- **Unscored orientation trace first** (panel's accepted scaffold
  condition): a guided trace on a variant layout before any scored
  trace; orientation completion is required once, then scored traces
  open.
- Scenarios (geometry must be diagram-consistent; the generator gate
  verifies segment-graph connectivity and that every keyed total equals
  the sum of its segments):
  - **S1 Mercantile + stockroom** (the research digest's case): stem
    givens — travel limit 200 ft, common-path limit 75 ft. Near route
    via the stockroom door keys compliant; the common-path segment on
    one variant route keys a common-path breach; the far-exit route
    keys a travel breach; crow-flight dimension disagrees with all
    three.
  - **S2 Business office:** travel keys compliant on the traced route;
    the common path keys the breach (the lesson: travel fine ≠ legal).
  - **S3 Assembly (restaurant):** nearest-exit discipline — near route
    compliant, far route over the travel limit; both limits stem-given.
- Ship gate: graph validation (connectivity from the remote point to
  every exit; every keyed number = segment sum; every scenario has at
  least one compliant route and at least one decoy error route).

---

## Build windows (serialized)

| Window | Item | State |
|---|---|---|
| W1 | G1 Daily Board | BUILT (the W1 commit carrying this record update) — 6 certs × 10 boards + 6 starters, generator gate green, harness 34/34, webapp build+lint green; proven verdict waits on W6 |
| W2 | G3 Call Your Shot | BUILT (this window's commit) — control on sample + miss-deck drills ×3 surfaces, silent deck prioritization ×3 miss modules, fence grep-clean; harness 91/91, webapp build green, app tests 142/142; proven verdict waits on W6 |
| W3 | G4 Why Round | BUILT (this window's commit) — 12 EMT items authored from their live-bank rationales (both nitro chains in), why step after the answer + shot commits and before the reveal ×3 surfaces, 12-item study set ×3 surfaces, generator gate green, harness 35/35, W2 harness 91/91 unchanged, webapp build+lint green, app tests 142/142; proven verdict waits on W6 |
| W4 | G2 Watch Me First | BUILT (this window's commit) — engine + 2 families (EMT Oxygen 8 steps / 2 freezes, Radio Ranch House 8 steps / 3 freezes), generator gate green, harness 36/36, W2 91/91 + W3 35/35 unchanged, webapp build+lint green, app tests 142/142; proven verdict waits on W6 |
| W5 | G5 Walk the Path | BUILT (this window's commit) — measurement mode of the GEN2-1 Egress Path Lab entry ×3 surfaces, generator gate green, harness 53/53, W2 91/91 + W3 35/35 + W4 36/36 unchanged, webapp build+lint green, app tests 142/142; 4 door files carry foreign (logo-lane) hunks and ride the next sweep — recorded below; proven verdict waits on W6 |
| W5.5 | Vault wiring (DBM/WRM/WMF/WTP) + W5 hunk sweep | LANDED — Task A commit `ca822e1` (vault_bake lists learn all four Gold datasets, member tier; both copies cmp-identical; marker census 14/14) and Task B commit `a93fc4f` (only the Gold hunks of the 4 pending W5 door files; foreign hunks left unstaged); record commit follows. Detail in the W5.5 section below |
| W6 | Independent play-test (all five) | LANDED — all five PROVEN WITH NOTES, no S1; defects DB-1/DB-2 (S2, Daily Board content), WR-1/CYS-1 (S3) + notes in the Play-test section below |

- **G3 Call Your Shot — designed + built (W2), not yet proven** (proven =
  the W6 independent play-test). **Final run-kind map as built:**
  - **ATTACH — webapp `sample`** (client-graded, per-item reveal;
    `QuizEngine` `isClient` shape): single picks AND TEI items (multi /
    order arm via their Check button, then the mark commits; an
    untouched order item has no pick to mark and checks straight
    through, as before). The pick no longer reveals — it stays
    changeable until the one-tap mark lands the reveal.
  - **ATTACH — Miss Deck drill re-answers ×3 surfaces** (webapp
    `MissDeck.tsx`, site `missdeck.js` mountReview on flashcards.html,
    app `app.js` PDMiss.mountReview on demo.html): pick → mark →
    reveal; a wrong re-answer re-arms and the drill mark rides the
    entry.
  - **ATTACH — static cert-page samples ×6** (ff1/ff2/emt/fi1/fi2/cfi,
    via `gen_certs.py` `sp_section`, regenerated byte-clean apart from
    this change) **and the app sample diagnostic** (demo.html
    `diag*`): pick → mark → per-item feedback; the mark rides the
    saved run (`pd_run_<cert>` / `pd_app_diag_run_<cert>`, legacy saves
    without the field resume and reveal with no echo, no crash). If
    the miss-deck module failed to load there is no control to tap, so
    the item commits straight through — pre-W2 behavior, never a
    stuck item.
  - **EXCLUDE — webapp `sim`** (the scored Exam Sim): never attaches,
    per the charge. **EXCLUDE — webapp `system`**: its per-question
    dwell feeds the GF-2 miss classifier (`webapp/lib/missdeck.ts`
    header), and a required confidence tap would corrupt that signal.
    Both server paths are provably untouched: `finishServer` contains
    no mark reference, `app/api/grade/route.ts` is byte-identical to
    HEAD, grading / timing / dwell / deadlines / attempt semantics
    unchanged (autopsy items from those modes carry `shot: null`).
  - **EXCLUDE — timed / scored engines whose answers do not reveal
    per item:** static `members.html` timed engine, static
    `timed-test.html`, site timed/mini flows, app demo timed Sprint /
    Exam Sim / Mini-Exam / Domain Drill (end-of-run reveal only),
    app + site QOTD (a one-per-day streak artifact, not a practice
    run record), flashcards (self-graded flips — no answer commit to
    mark), and every Lab / game engine (no bank-item answer commit).
    Each excluded on the same rule: the flow cannot be proven
    per-item-reveal practice.
  - **Storage + silent order (×3 miss modules, lockstep):** `shot` ∈
    `"sure" | "think" | "guess"` rides the attempt record; a graded
    miss files it on the deck entry (latest mark wins; a markless
    re-miss never erases a mark; entries with no mark store no `shot`
    key and keep exact legacy dedupe / re-arm / ladder semantics —
    harness-proven on all three stores). `dueEntries` order = shot
    band (sure → think → guess → unmarked), stable within band by
    the existing due/domain order; the grouped pile presentation is
    band-sorted within its domain groups the same way. **No label,
    banner, tooltip, or string anywhere names or explains the
    ordering** (harness asserts the drill surface carries none).
  - **THE FENCE, as implemented:** no readout surface, no percentages,
    no aggregates, no pattern language; `calibration` / `calibrated`
    appear in **no** user-facing string in the W2 change set
    (grep-proven over all 18 touched files + the generator; the one
    substring hit in the wider repo is the pre-existing bank word
    "recalibrated" inside a CFI sample question, byte-identical at
    HEAD — Eric-passed bank content, not a W2 string). Per-item marks
    echo only as raw facts in the run's own feedback / review /
    saved full autopsy ("You said: **Sure**.") — the unsaved
    domain-level autopsy stays echo-free, per the GF-2 tier line.
    The control appears on the **first** practice item (harness
    drives item 1 on the site sample, the app diagnostic, and the
    drill) — no unlocking, no settings, no Ledger door.
  - **Proofs:** harness `hidden_files/build-tooling/pd_gold_w2_harness.mjs`
    (mirror of the tmp-build run): **91/91** — miss semantics ×3
    stores (field gain, band order, dedupe/re-arm, legacy ladder),
    drill gate ×2 jsdom surfaces + webapp source gates, real ff1.html
    sample played end-to-end (first-item gate, echo, filing, legacy
    resume), real demo.html diagnostic played end-to-end, fence +
    ≥42px target greps. Webapp `npm run build` **green**; ESLint on
    the W2 file set **clean** (the full-repo lint run currently stops
    on one error in `components/TgFixWork.tsx` — another lane's
    untracked in-flight file, not in this change set). App tests
    **142/142**. Pipeline (`build_all.py`, run 3×; tree verified
    unchanged outside this change set): every step through gen_lab /
    gen_practicals / corpus freshness green, including the updated
    `qa.py` SP runtime drive (pick → mark → reveal, gate asserted
    per item), stopping at **site qa** on exactly the 5 known
    pre-existing failures, verbatim: `buy.html: same-page anchor
    #item-ff1-guide missing` · `#item-fi1-guide missing` ·
    `#item-emt-guide missing` · `#item-guides-bundle missing` ·
    `#item-plus missing` (buy.html byte-identical to HEAD; not this
    window's to fix). **QA change recorded:** `qa.py`'s sample
    click-path stub predated the mechanic (fake buttons lacked
    `classList.toggle`; PDMiss never loaded) — the driver now loads
    the real `missdeck.js`, completes the stub, and asserts the gate
    on every item; the product code was not bent to fit the stub.

- **G4 The Why Round — designed + built (W3), not yet proven** (proven =
  the W6 independent play-test, incl. the content audit against
  `hidden_files/gold-games/why-round-bank.md`). Build facts:
  - **Coverage v1 (12 EMT items, all tiles authored FROM the item's own
    live-bank explanation — no tile fact appears that is not in the
    item's explanation or stem):** emt-013 (nitro + sildenafil — the
    PDE5 chain) · emt-066 (nitro vs the 110 systolic floor — the
    digest's chain) · emt-025 (unresponsive diabetic, nothing by mouth)
    · emt-080 (infant choking — the liver under the ribs) · emt-002
    (snoring = the tongue) · emt-003 (suction, 15-second adult passes)
    · emt-005 (over-ventilation drops venous return) · emt-008 (a mask
    only feeds a patient moving air) · emt-033 (prolapsed cord —
    pressure off) · emt-074 (recovery position drains out, not in) ·
    emt-100 (epiglottitis — change nothing) · emt-124 (the boggy uterus
    cannot clamp its vessels). Per item: 3–5 chain tiles in causal
    order, 2–3 plausible-but-false distractor tiles (each false against
    the item's own explanation), the runner-up wrong option + exactly
    3 "why it fails" tiles with exactly 1 correct, traceable to the
    explanation. **Runner-up selection is SME judgment — the bank
    carries no pick data, and no "most-chosen" claim prints anywhere.**
  - **Generator + ship gate:** `gen_whyround.py` (tmp-build, mirrored
    to `hidden_files/build-tooling/`) fails closed unless every covered
    item exists in the live bank with a non-empty explanation, 3–5
    chain tiles, 2–3 distractors, exactly 3 fail tiles with exactly 1
    correct, a runner-up that is a real wrong option, and per-item
    tile-text uniqueness. Emits `files/site/whyround-data.js`,
    `webapp/lib/whyround-data.ts` (tiles only), the app WRM PD-KEYED
    span in `files/app/data.js`, the shared engine
    `whyround.js` (byte-identical site + app), and the appendix.
  - **Engine placement (the W2-mapped flows; the why step sits AFTER
    the answer commit and AFTER the shot commit where it exists,
    BEFORE any reveal; W2's behavior, fence, and exclusions
    undisturbed — the grade route is byte-identical to HEAD and the
    server finish path carries no why reference):**
    - **Webapp sample** (`QuizEngine`, client-graded only): the page
      passes `whyData` only for covered items in the draw — the EMT
      sample-15 carries four covered items (emt-013, emt-066, emt-025,
      emt-080), so the in-flow why step is live there today.
      `commitShot` diverts to the why panel; `commitWhy` owns the
      reveal; the readout prints with the feedback as per-item facts.
    - **Static cert-page samples ×6** (`gen_certs.py` sp_section): the
      same interception in `{S}commit()` (guarded by
      `typeof PDWhyRound`, with a busy flag so a mid-why tap cannot
      re-enter), readout appended in `paintFb`; only emt.html loads
      `whyround-data.js`/`whyround.js`. **Honest coverage note:** the
      static sample pack is the delivered sidecar set, whose items are
      not bank items — no sidecar item carries why-data in v1, so the
      hook passes every item straight through (harness-proven zero why
      UI on the real page; the wiring itself is proven by a stem-keyed
      injection on the same real page). Coverage on this surface
      arrives the day a sidecar item is authored into the bank set;
      the study set below carries the full 12 today.
    - **App sample diagnostic** (demo.html `diagCommit`): same
      interception + busy guards + readout in `diagPaintFb`; the app
      diag pack is the same sidecar set, so the same honest-coverage
      note applies (engine loaded, `forQuestion` returns null for
      every sidecar item — harness-asserted).
    - **The study set (the digest's "rounds inside existing games" in
      set form):** exactly the 12 covered items, solo, the why layer
      on every item — site `why-rounds.html`, app `why-rounds.html`
      (shared `PDWhyRound.mountSet`), webapp `/why-rounds`
      (server-gated like the Daily Board: signed-out = locknote +
      zero set data; signed-in runs `QuizEngine` over the 12 in
      authored order). The set's own flow is answer → shot → chain →
      runner-up → reveal; its end screen prints no score and no
      aggregate.
    - **Readout law, as built:** per-item facts only — chain full
      match / one transposition naming the swapped link pair / chain
      broken with the authored order shown; runner-up tile right or
      wrong with the correct fail reason. NO aggregates, NO
      percentages, NO cross-item summaries anywhere (harness-asserted
      over the driven readouts + source). No "calibration" string in
      any W3 user-facing file (grep/harness-proven).
    - **Tier discipline:** `tier_scrub` learned `whyround-data.js` —
      visitor bake = empty stub (a visitor's EMT sample flow is
      byte-equivalent to pre-W3), member/PLUS = full set. The app WRM
      span follows the DBM PD-KEYED pattern; **vault note (same as
      W1's DBM flag):** `vault_bake.mjs`'s KEYED / MEMBER_DATASETS
      lists do not yet name WRM, so a baked app would carry WRM in
      plaintext until the vault lists learn it — flagged, not silently
      left. **WIRED in mini-window W5.5 (commit `ca822e1`)** — WRM now
      named in KEYED + MEMBER_DATASETS (extraction maps
      `WRM: WHYROUND`); see the W5.5 section below.
  - **Doors landed:** static emt.html (in the sample section, via
    `gen_certs.py`, EMT only) + static games.html card (Play &
    Practice listing) + app demo.html card (under the diagnostic) +
    webapp EMT sample page card + webapp Lab index (Play & Practice
    section). All other cert pages regenerated byte-clean apart from
    the shared sp_section hook.
  - **Proofs:** harness `hidden_files/build-tooling/pd_gold_w3_harness.mjs`
    (mirror of the tmp-build run): **35/35** — ship gate green +
    fail-closed on 4 mutations; both set pages driven end-to-end
    (exact chain = full match; one swap = the pair named; distractor
    in chain = broken with the authored order; wrong runner-up tile =
    correct reason shown; all 12 items complete; end screen
    aggregate-free); real emt.html sample with zero why UI on
    non-covered items + the stem-keyed wiring proof; real demo.html
    diagnostic with zero why UI; webapp source gates + fence +
    ≥42px targets. W2 harness re-run unchanged: **91/91**. Webapp
    `npm run build` **green** (`/why-rounds` route present), ESLint on
    the W3 file set **clean**. App tests **142/142**. Pipeline
    (`build_all.py`, run once at the end): every step through gen_lab /
    gen_practicals / corpus freshness green, stopping at **site qa**
    on exactly the 5 known pre-existing failures, verbatim:
    `buy.html: same-page anchor #item-ff1-guide missing` ·
    `#item-fi1-guide missing` · `#item-emt-guide missing` ·
    `#item-guides-bundle missing` · `#item-plus missing` (buy.html
    outside this change set; not this window's to fix). QA note: the
    pipeline's page count rose to 66 with the new set page and qa
    raised no new problem on it.

- **G2 Watch Me First — designed + built (W4), not yet proven** (proven =
  the W6 independent play-test, incl. the script audit against
  `hidden_files/gold-games/watch-me-first-bank.md`). Build facts:
  - **Coverage honesty:** the engine plus exactly these 2 families —
    **EMT "Oxygen, Start to Finish"** (8 steps, freezes at the device
    decision and the reassessment; R2-blank steps 3 and 6; planted
    error at step 2) and **Radio "The Ranch House, Watched First"**
    (8 steps, freezes at the first element, the occupants element, and
    the needs element; R2-blank steps 3 and 7; planted error at
    step 2). The remaining families are an authoring program, not a
    backlog of built content — nothing else is claimed.
  - **Script sources:** the EMT patient scene is authored FROM live
    bank item emt-008's stem/explanation (19-year-old, overdose,
    6 shallow breaths/min, SpO₂ 84% — no vital beyond the source
    stems' givens is invented); the ventilation rate and
    over-ventilation reasoning from emt-005, the seal-failure reasoning
    from emt-009, the assembly steps echo the Oxygen Path circuit's
    gate function lines (cylinder → valve → regulator → flowmeter →
    tubing → device). The planted error is emt-008's own trap: reaching
    for the nasal cannula — caught on the face ("A cannula won't move
    air for him — he needs the bag"; pronoun matched to emt-008's
    patient). The radio script follows RADIO1's authored truth fields
    and model order (who/where → building → conditions → occupants →
    actions → needs; the full model transmission is the final step's
    action); its planted error is transmitting before the C-side is
    seen — caught on the face ("I haven't seen the Charlie side yet —
    walk it first"). **Source basis prints verbatim on each family's
    opener screen before Replay 1** (Vf production rule), exactly as
    specified in the build charge.
  - **Generator + ship gate:** `gen_watchme.py` (tmp-build, mirrored
    to `hidden_files/build-tooling/`) fails closed unless every script
    has ≥6 steps, exactly 1 error step carrying its catch, every freeze
    keyed (predict 3–4 options, watch exactly 3, keys in range),
    exactly 2 designated R2-blank steps, a non-empty source basis,
    think + action text on every step, and the R2/R3 option sets the
    ladder needs (true text + exactly 2 wrongs; the catch among the
    spot options). Emits `files/site/watchme-data.js`,
    `webapp/lib/watchme-data.ts`, the app WMF PD-KEYED span in
    `files/app/data.js`, the shared engine `watchme.js` (byte-identical
    site + app), and the audit appendix. **Vault note (same as W1/W3):**
    `vault_bake.mjs`'s KEYED / MEMBER_DATASETS lists do not yet name
    WMF, so a baked app would carry WMF in plaintext until the vault
    lists learn it — flagged, not silently left. **WIRED in
    mini-window W5.5 (commit `ca822e1`)** — WMF now named in KEYED +
    MEMBER_DATASETS (extraction maps `WMF: WATCHME`); see the W5.5
    section below.
  - **The ladder, as built (×3 surfaces — static `watch-me-first.html`,
    app `watch-me-first.html`, webapp `/watch-me-first` server-gated
    with the locknote and zero script data for signed-out):** R1 full
    (think + action visible; freezes gate the reveal — predict, then
    what-are-you-watching-for; on the error step the catch is part of
    the script text). R2 blanks the think at the 2 designated steps
    (pick the missing reasoning from 3 before the reveal; wrong picks
    persist as facts). R3 blanks the action at every step (thinks
    visible; on the error step the student spots what is wrong from 3
    options, key = the scripted catch, before the catch reveals). R4 is
    a handoff screen launching the family's own existing activity
    (EMT → the Oxygen Path circuit; Radio → the ranch-house Radio
    Reports run) in that activity's own surface; **Watch Me First
    records only the launch** — the activity carries no completion
    signal this engine can read, and the handoff says so on its face.
    Autopsy per replay: per-step facts only (predictions, reasoning
    picks, action picks, error spotted or shown; the error step labeled
    as the planted error with its catch, Trust Law 4) — no aggregates,
    no percentages, no grades language. Progress persists locally
    under `pd_wmf_` keys on all three surfaces, resumable (a finished
    replay resumes at its autopsy), ≥42px targets, one-thumb beats.
    `tier_scrub` learned `watchme-data.js` (visitor bake = empty stub;
    member/PLUS = full scripts) and `build_all.py` scrubs it.
  - **Doors landed (all seated BEFORE the family's own activity
    door):** static lab.html (WMF cards directly above `#lab-oxygen`
    and `#lab-radio1`) + static games.html (Play & Practice card +
    training-lab links) + static emt.html / ff1.html pathway sections
    (via `gen_certs.py` WMFSEC, regenerated — the other four cert pages
    byte-clean; the sections sit before each pathway's Training Lab
    section) + app index linkcard + app demo.html (Play & Practice card
    + Lab cards directly above the Oxygen Path and Ranch House cards)
    + webapp Lab index block + webapp practice-page cards (EMT and
    FF1). Note recorded: hand edits to cert pages do not survive —
    a concurrent regeneration wiped the first hand-edit attempt
    during this window, which is why the doors live in `gen_certs.py`.
  - **Proofs:** harness `hidden_files/build-tooling/pd_gold_w4_harness.mjs`
    (mirror of the tmp-build run): **36/36** — ship gate green +
    fail-closed on 6 mutations; content shape (steps/freezes/R2/error
    counts); the real site page driven end-to-end (opener basis before
    any step; R1 freeze gating; error labeled in the autopsy; progress
    persisted and resumed at the autopsy after a reload; R2 blanked
    think picked before reveal with a wrong pick recorded as a fact;
    R3 action gate at every step and the catch hidden until spotted;
    R4 handoff rendering the family's real Lab door and recording
    launch-only); the radio R1 driven end-to-end on the same engine;
    webapp source gates + ≥42px targets + byte-identical app engine.
    W2 harness re-run unchanged: **91/91**; W3 harness re-run
    unchanged: **35/35**. Webapp `npm run build` **green**
    (`/watch-me-first` route present), ESLint on the W4 file set
    **clean**. App tests **142/142**. Pipeline (`build_all.py`, run
    once at the end): every step through gen_lab / gen_practicals /
    corpus freshness green (page count rose to 67 — the new replay
    page — with no QA problem raised on it), stopping at **site qa**
    on 11 problems: the 5 known pre-existing failures, verbatim:
    `buy.html: same-page anchor #item-ff1-guide missing` ·
    `#item-fi1-guide missing` · `#item-emt-guide missing` ·
    `#item-guides-bundle missing` · `#item-plus missing` — **plus 6
    in files outside this change set, from a concurrent lane's
    in-flight work** (logo-mark swap in `retention.js`, `profile.html`
    anchors `#my-library` / `#resume-builder` / `#application-support`
    / `#my-record` / `#my-dates` missing, and the retention harness
    break at `retention.js:242` those edits caused). None of the 11
    touches a W4 file; not this window's to fix.

- **G5 Walk the Path — designed + built (W5), not yet proven** (proven =
  the W6 independent play-test, incl. the scenario audit against
  `hidden_files/gold-games/walk-the-path-bank.md`). **Scoping line
  (deposit form, absolute): the measurement mode is built; the
  gate-by-gate Egress Path circuit run remains IM-3's separate
  follow-on** — the Lab entry copy says exactly that in one plain line,
  with no hype and no promise date. Build facts:
  - **Placement as built (deposit form — a MODE of the GEN2-1 entry,
    not a standalone title, not its own game door):** the Lab's
    Inspector pathway area carries the entry titled **"Gate Circuit —
    The Egress Path"** on all three surfaces — static `lab.html` (new
    `#lab-inspector` section; the entry itself at `#lab-egress`,
    mirroring the Oxygen Path entry's form: game block, pairline, live
    door) · app `demo.html` Lab section (card in the Oxygen Path card
    form) · webapp Lab index (Inspector section block). The play
    surface is reached from that entry, following the W1/W3/W4 pattern:
    static `walk-the-path.html`, app `walk-the-path.html`, webapp
    `/walk-the-path` (server-gated: signed-out = locknote + zero
    scenario data). **FI-I + FI-II cert pages carry the door**
    (cert-keyed, inside each page's Lab card, and in `gen_certs.py`'s
    LABSEC so regeneration reproduces it — the rendered door text is
    byte-identical in generator and HTML); **no CFI door and no
    NFPA-101 content anywhere** (rides the rank-23 re-base, never
    blended). Entry copy carries the §2c job-skills framing (a job
    skill, trained as a job skill; training aid, never an evaluation).
  - **Mechanic, as built (×3 surfaces):** authored SVG floor diagrams
    over a node/segment graph; the most remote point is marked; tapping
    a segment connected to the trace head draws it and adds its length
    to the running total printed on the face (total + common-path
    subtotal); segments not connected to the head cannot be tapped (the
    graph enforces the path); undo-last + reset restore the totals;
    ≥42px effective targets (52px buttons, 46-unit fat invisible hit
    strokes on every segment). A straight-line dimension prints on each
    diagram labeled as the straight-line ("as the crow flies") distance
    to the nearest exit — a labeled distractor, never used by any key.
    **Orientation first:** one guided layout (three segments, 40 + 40 +
    40 = 120 ft, lit in order, no commit, no score); completion stored
    at `pd_wtp_orientation`; scored scenarios stay locked until it is
    done once. **Commit:** at an exit entrance — Compliant / Violation,
    and if Violation, name the breached limit (Travel distance /
    Common path). **Keys are COMPUTED from the traced route by the
    engine, never stored as verdicts:** total = segment sum; common
    portion = traced segments in the scenario's marked common set;
    status = total vs the stem's travel limit AND common portion vs
    the stem's common-path limit. **Autopsy** prints the traced total
    and common portion against both stem limits, verdict right/wrong,
    the named limit right/wrong, and the named errors under their
    exact conditions — crow-flight error (Compliant call while the
    traced total breaches travel and the printed straight-line figure
    sits under it; the line states the measured total, the limit, and
    that §1017.3 measures along the natural and unobstructed path, not
    the straight line) · common-path miss (common-only breach called
    compliant or named travel) · far-exit error (trace ends at the
    farther exit and breaches, while the nearer route keys compliant —
    its total prints) · over-call (traced route compliant on both
    limits, called violation — both numbers shown under their limits).
    Citations on the face of every scenario: **2021 IBC §1017.3 and
    §1006.2.1**. No code table is reproduced anywhere; every limit
    prints as a stem given ("The stem states the travel-distance limit
    as ___ ft — check it against your adopted code").
  - **Scenario inventory, final numbers (all recomputed by the gate
    from coordinates — 2 SVG units = 1 ft, every segment axis-aligned,
    its length the Manhattan distance of its drawing):**
    - **S1 Mercantile + stockroom** (the research case) — stem givens
      travel **200 ft** / common path **75 ft**. Near route via the
      stockroom door: **170 total / 70 common — compliant**. Variant
      route (long spine): **190 / 90 — common-path breach only**. Far
      route to Exit B: **215 / 70 — travel breach only**. Crow flight
      **123 ft** — disagrees with all three.
    - **S2 Business office** — stem givens travel **250 ft** / common
      path **100 ft**. Near route: **150 / 60 — compliant**. Workroom
      route: **170 / 110 — common-path breach only** (the lesson:
      travel fine ≠ legal). North-corridor route to Exit B: **265 /
      60 — travel breach only**. Crow flight **112 ft**.
    - **S3 Assembly (restaurant)** — stem givens travel **200 ft** /
      common path **75 ft**. Near route to the main entrance: **125 /
      65 — compliant on both**. Far route through the kitchen
      corridor: **215 / 65 — travel breach only**. Crow flight
      **100 ft**. Lesson: nearest-exit discipline.
  - **Generator + ship gate:** `gen_walkpath.py` (tmp-build, mirrored
    to `hidden_files/build-tooling/`) fails closed unless every
    scenario's graph is connected from the remote point to every exit,
    every segment length equals its coordinate distance, every
    authored route walks connected to an exit and its keyed
    total/common/status equal the recomputed sums, each scenario has
    ≥1 compliant route and ≥1 decoy error route (and no authored route
    breaches both limits — the naming lesson needs single-limit
    breaches), the crow-flight figure equals its recomputation, points
    at the authored near exit, sits under the travel limit, and
    disagrees with every route total, limits + citations + stem-given
    wording are present, the S1 research-case keys are pinned
    (200/75; one compliant, one common, one travel), and the
    orientation layout is present, connected, and ordered. Emits
    `files/site/walkpath-data.js`, `webapp/lib/walkpath-data.ts`, the
    app WTP PD-KEYED span in `files/app/data.js`, the shared engine
    `walkpath.js` (byte-identical site + app), and the audit appendix.
    `tier_scrub` learned `walkpath-data.js` (visitor bake = empty
    stub; member/PLUS = full scenarios) and `build_all.py` scrubs it.
    **Vault note (same as W1/W3/W4):** `vault_bake.mjs`'s KEYED /
    MEMBER_DATASETS lists do not yet name WTP, so a baked app would
    carry WTP in plaintext until the vault lists learn it — flagged,
    not silently left. **WIRED in mini-window W5.5 (commit
    `ca822e1`)** — WTP now named in KEYED + MEMBER_DATASETS
    (extraction maps `WTP: WALKPATH`); see the W5.5 section below.
  - **Doors landed vs pending:** landed and committed in this window —
    webapp Lab Inspector block, the generator door in `gen_certs.py`,
    and every play-surface file. **In the working tree, harness-proven,
    but NOT in this window's commit (pending, precise):**
    `files/site/lab.html` (my `#lab-inspector`/`#lab-egress` section,
    +5 lines — the file also carries the logo lane's uncommitted
    1-line header-logo swap), `files/site/fi1.html` and
    `files/site/fi2.html` (my 1-line door splice in each Lab card —
    each file also carries the logo lane's uncommitted header hunks),
    and `files/app/demo.html` (my 1-line Egress Path card — the file
    also carries the logo lane's uncommitted header swap). Tree
    discipline (dirty target → work around, record pending) kept those
    foreign hunks out of this commit; the four files ride the next
    coordinator sweep exactly as prior lanes' hunks have, and the
    cert doors survive regardless because they live in `gen_certs.py`.
    `gen_lab.py` was NOT touched (Bottle lane's file) — the webapp Lab
    Inspector block is hand-written in `page.tsx` for the same reason
    the W4 blocks are. **LANDED in mini-window W5.5 (commit
    `a93fc4f`):** all four pending files' Gold hunks are now committed
    — `files/site/lab.html` (`#lab-inspector`/`#lab-egress` section,
    +5 lines), `files/site/fi1.html` and `files/site/fi2.html` (the
    1-line Lab-card door splice in each), and `files/app/demo.html`
    (the 1-line Egress Path card). They were staged as extracted
    per-hunk patches (`git apply --cached`) and the staged diff was
    verified line by line: every staged line is Gold content, zero
    foreign lines. The four files' remaining unstaged diff is foreign
    work only — the logo lane's header swaps (all four files) plus,
    in fi1/fi2, the Hub lane's Profession tab removal (header nav)
    and Profession footer-link addition — left in the working tree
    for its own lanes. See the W5.5 section below.
  - **Proofs:** harness `hidden_files/build-tooling/pd_gold_w5_harness.mjs`
    (mirror of the tmp-build run): **53/53** — ship gate green +
    fail-closed on 7 mutations with the design keys pinned; orientation
    gating (locked buttons + lock line, non-lit segment unwalkable,
    40/80/120 accumulation, `pd_wtp_orientation` persisted, unlock);
    the real site page driven end-to-end (stem-given lines + both
    citations + the labeled 123 ft distractor on the face; a
    non-connected segment untappable; totals equal segment sums at
    every tap; undo/reset restore; the compliant trace commits clean);
    the S1 common-path variant keys the breach and the autopsy names
    it when mislabeled travel; the S1 far-exit trace + Compliant
    verdict produces both the crow-flight and far-exit lines; S2's
    common-only breach prints the travel-fine-≠-legal line with no
    crow-flight line; S3's over-call prints both numbers under their
    limits; doors + webapp source gates + ≥42px targets + byte-identical
    engines. W2 harness re-run unchanged: **91/91**; W3: **35/35**;
    W4: **36/36**. Webapp `npm run build` **green** (`/walk-the-path`
    route present; the first two attempts found the build lock held by
    another lane's running server and the build completed on the third,
    once it released), ESLint on the W5 file set **clean**, `tsc
    --noEmit` **clean**. App tests **142/142**. Pipeline (`build_all.py`):
    the first run passed every step through gen_lab / gen_practicals /
    corpus freshness, then site qa died writing its check file —
    `OSError: [Errno 28] No space left on device` (/tmp tmpfs at 100%,
    a concurrent lane's 471M recheck directory; not a QA finding). After
    clearing a 21M node compile cache the re-run completed site qa:
    pages checked **75** (the new play page among them, no problem
    raised on it), stopping at **site qa** on 7 problems — the 5 known
    pre-existing failures, verbatim: `buy.html: same-page anchor
    #item-ff1-guide missing` · `#item-fi1-guide missing` ·
    `#item-emt-guide missing` · `#item-guides-bundle missing` ·
    `#item-plus missing` — **plus 2 in a file outside this change set,
    from the Hub lane's in-flight work**: `profile.html: missing
    target /profile/resume` · `profile.html: missing target
    /profile/practice-application`. None of the 7 touches a W5 file;
    the pipeline's regenerated outputs verified byte-clean against the
    working tree outside this change set.

### Mini-window W5.5 — vault wiring + W5 hunk sweep (LANDED)

- **Task A — vault wiring (commit `ca822e1`).** `vault_bake.mjs`
  (both copies: `~/workspace/tmp-build/vault_bake.mjs` and
  `hidden_files/build-tooling/vault_bake.mjs` — note tmp-build is
  not a git repo, so only the mirror is committed) now names
  **DBM, WRM, WMF, WTP** in the KEYED list and in MEMBER_DATASETS
  (all four are MEMBER-tier, mirroring LABM's placement in both
  lists). Two consistency lines in the same file were updated with
  them, so the bake's own fail-closed checks stay coherent: the
  extraction expression now picks the four datasets up (as
  `DBM, WRM: WHYROUND, WMF: WATCHME, WTP: WALKPATH` — discovered
  during this window: three of the four marker names are NOT the
  variable names inside their spans; DBM's is), and the
  post-redaction probe names all four. **Verification (no bake run
  against the live tree):** `cmp` on the two copies = identical;
  `node --check` clean on both copies; marker census (scratch
  script under /tmp replicating vault_bake's marker search over a
  COPY of `files/app/data.js`) = **14/14** names in the final KEYED
  list have both `/*PD-KEYED-BEGIN:<name>*/` and END markers, in
  order — no pre-existing KEYED name lacks markers, and all four
  Gold names are present; a redact+probe simulation on the same
  copy = all 14 KEYED spans redact to null with public data intact
  (`byobQuote([59,99]).flat` = 119). The four vault flags recorded
  in the W1/W3/W4/W5 entries above are therefore **WIRED**.
- **Task B — W5 hunk sweep (commit `a93fc4f`).** All four pending
  files landed, none carried: `files/site/lab.html` Gold hunk =
  the `#lab-inspector`/`#lab-egress` section (+5 lines, pure
  insertion); `files/site/fi1.html` and `files/site/fi2.html` Gold
  hunk = the 1-line Lab-card door splice in each (patch mid-diff
  proves a pure insertion into that line — deleted text empty, the
  inserted text is exactly the `lab.html#lab-egress` / Walk the
  Path door paragraph); `files/app/demo.html` Gold hunk = the
  1-line Egress Path card (pure insertion). Foreign hunks were
  never staged. Post-commit check: the four files' remaining
  unstaged diff contains zero Gold strings (`Egress Path` /
  `walk-the-path` / `lab-egress` / `lab-inspector`) and only the
  foreign work named in the W5 doors bullet above, and HEAD now
  contains the Egress Path content in all four files.
- **Unexpected in the diffs (recorded, not acted on):** fi1/fi2
  carry more foreign work than the W5 entry described — beyond the
  logo header swap, each also carries the Hub lane's Profession
  tab removal in the header nav and a Profession link addition in
  the footer. Both were left unstaged with the rest of the foreign
  work.

## Play-test — W6 independent play-test (2026-10-19, play-tester built NONE of this)

**Baseline (builders' harnesses re-run first, via the tmp-build jsdom rig —
from the repo directory they fail `ERR_MODULE_NOT_FOUND: jsdom`, an
environment note, not a product defect):** W1 Daily Board **34/34** · W2
Call Your Shot **91/91** · W3 Why Round **35/35** · W4 Watch Me First
**36/36** · W5 Walk the Path **53/53**. The play-tester then drove every
game independently (own jsdom drivers against the REAL engines/pages,
wrong-answer paths the builders did not drive, storage tampering, and
full content audits). Per-game results below; defects carry severity
(S1 blocker / S2 scoring-or-truth / S3 cosmetic-or-edge), exact
reproduction, and location. **No S1 found in any game.**

### G1 — The Daily Board
- **Content audit (the big one): ALL 66 boards read in full** (6 starters +
  60 boards in `hidden_files/gold-games/daily-board-bank.md`), every
  group's rule judged against its cert domain and the live banks, and
  every item cross-checked against the other three rules on its board.
  A scripted keyword-overlap pass flagged 32 candidate pairs; every one
  was cleared on the full rule text (surface-similarity decoys that fail
  the other rule as written) except the one defect below. The appendix
  was also machine-compared to the shipped `dailyboard-data.js`: all 66
  boards identical, 16 unique items per board, no duplicates anywhere.
  **Cross-fit tally: 66/66 boards read; 1 cross-fit defect (DB-2) + 1
  rule/item truth defect (DB-1).**
- **Play (own drive, 30/30):** today's board solved clean for ALL SIX
  certs on the real static engine (today = UTC day 20746 = the epoch
  day; pick index 0 = appendix Board 1 per cert, matching the day law —
  the double-mod pick is also safe pre-epoch, and the archive is
  correctly empty before the epoch). One group locked + 2 mistakes,
  reload: **locked group AND mistake count persist** (no reset exploit).
  Brute force across the reload ends the board at exactly 4 total
  mistakes with all rules printed; lost board marks `attempted`, never
  `solved`; post-end there are no tiles and no submit. Share text on a
  lost board: cert + date + squares + ✖ marks only — no numeric score,
  no time. Archive both ways: member body = PLUS locknote, zero day
  buttons; PLUS body = exactly the epoch day, playable.
- **Defect DB-1 (S2, truth) — FF1 Board 7, Group 4 "Adapters &
  appliances"** (`gen_dailyboard.py`; appendix Board 7, FF-I): the
  printed rule is "These fittings change size, direction, or split of a
  hose line," but the group's item **"Spanner wrench"** satisfies none
  of that — a spanner wrench is a coupling tool; it changes no size,
  direction, or split. A player applying the printed rule literally
  cannot place this item. (Reducer / double-female / gated wye all
  satisfy the rule.) Fix belongs to the builder lane: widen the rule or
  swap the item.
- **Defect DB-2 (S2, cross-fit) — FI1 Board 9** (appendix, ICC Fire
  Inspector I): item **"Storage inside a stair enclosure"** (keyed to
  Group 2, Storage hazards) satisfies Group 3's rule as written —
  "These hazards block, lock, or hide the way out" — since storage in
  an exit enclosure does block the way out. The board's own decoy note
  concedes the block and keys on citation family (IFC Ch. 31/§315 vs
  Ch. 10), a discriminator the printed rules never state. A 4-set of
  the three exit items + this item reads rule-true yet scores a
  mistake.
- **Note DB-3 (S3):** EMT Board 3, BVM group item "Adult ventilations
  about every 5–6 seconds" uses the legacy range; the Desk's own live
  bank key (emt-005) teaches "every 6 seconds" (~10/min). Wording
  tension, not a falsehood.
- **Note DB-4 (S3):** FI2 Board 7, Group 1 source cites "2021 IFC
  §107" for impairments; impairment procedures live in IFC §901.7 /
  NFPA 25 Ch. 15. Items themselves are true; citation is imprecise.
- **Note DB-5 (S3):** the waterflow switch is framed as a sprinkler
  component (CFI starter + Board 1) and as an initiating device (CFI
  Board 7). Each board is internally consistent; the framing differs
  across boards.
- **Tamper observation (S3, estate convention):** a forged
  localStorage state (`pd_gold_w1_db_state_*` with status `won`) is
  accepted and marks the board solved in the on-device archive.
  Device-local self-state only — no server, no reward, no other user
  affected; recorded, not blocking.

### G4 — The Why Round
- **Content audit: all 12 chains verified against the live bank.** The
  appendix's quoted source for every item is byte-identical to
  `webapp/data/questions/emt.json`'s explanation for that item
  (12/12 machine-compared). Chain tile order = each explanation's
  causal order (12/12 read and judged); every distractor tile is false
  against its item's explanation (36/36); the marked-correct fail tile
  is the one each explanation supports (12/12).
- **Play (own drive, study set end-to-end on the real engine):** exact
  chain → "matched the full causal order" readout; one transposition →
  readout names BOTH swapped tiles; distractor in chain → broken
  readout with the authored order printed; wrong fail tile → the
  correct reason printed and the readout does NOT confirm the pick.
  End screen (visible text): no score, no aggregate, no percentage.
  The set writes zero localStorage keys.
- **Defect WR-1 (S3, content consistency) — emt-005** (`gen_whyround.py`;
  appendix emt-005): the item's patient is a 55-year-old **woman**
  (stem: "You begin ventilating **her**…"), but the chain tiles,
  distractors, and fail tiles all say "He/him" ("He is apneic but has
  a strong pulse…", "the minutes he went without breathing"). The
  causal content is right; the pronouns contradict the stem on the
  face of the item.

### G2 — Watch Me First
- **Fact audit: every think/action line traced.** Oxygen: scene =
  emt-008's givens verbatim (19-year-old, overdose, 6 shallow
  breaths/min, SpO₂ 84%); ventilation-rate reasoning = emt-005's
  explanation; seal reasoning = emt-009's explanation (near-verbatim);
  assembly order echoes the Oxygen Path gate order (cylinder → valve →
  regulator → flowmeter → tubing → device). Radio: step 8's action is
  RADIO1's model transmission **verbatim** (`gen_lab.py` line 1233),
  element order who/where → building → conditions → occupants →
  actions → needs. No untraceable fact found in any teaching line.
- **Play (own drive, 20/20, WRONG answers everywhere):** both families,
  R1 with every freeze pick wrong → autopsy records the wrong picks as
  facts and labels the planted error; R2 with wrong reasoning picks →
  recorded as facts; R3 with wrong actions and a WRONG spot pick → the
  catch is NOT revealed before the spot pick (probed on the spot
  screen: question shown, no catch text, no planted-error label), and
  the autopsy honestly records "the planted error was shown to you."
  Autopsies carry no percentage and no numeric score. Source basis
  prints verbatim on both openers before R1. R4 handoffs land on the
  families' real activities (oxygen → `lab.html#lab-emt`, radio →
  `lab.html#lab-radio`; both anchors exist in lab.html) and record
  launch only, stated on the face. Only `pd_wmf_` keys written.
- **Note WMF-1 (S3):** the oxygen source basis cites emt-002/003,
  whose content (tongue/snoring; suction limits) does not visibly
  appear in the 8 steps — an over-citation in the basis line; every
  taught line itself traces to emt-005/008/009 or the skill-sheet
  structure.

### G3 — Call Your Shot
- **Exploit hunt (own drive on the real ff1.html sample + the real
  PDMiss store):** keyboard events alone reveal nothing; a pick (even
  changed twice) reveals nothing before the mark; the mark commits and
  reveals with the student's own echo. **Deck manipulation:**
  miss-as-Guessing → re-miss-as-Sure → re-miss markless → re-miss-as-
  Think-so: the stored mark follows the LATEST mark each time, a
  markless re-miss never erases, and due order is sure → think →
  guess → unmarked, with **no string on any user-facing surface
  explaining the order** (only code comments, which never print).
- **Fence grep (all shipped site/app/webapp source, excluding
  node_modules/.next):** "calibration"/"calibrated" appear ONLY inside
  pre-existing Eric-passed bank content (the CFI "recalibrated"
  detector question, a foam "calibration curve" question, the Bottle
  low-air note in lab data) — zero hits in any Gold UI string,
  generator, or engine. No aggregate confidence readout exists
  anywhere (no percentages of marks, no counts by mark, no pattern
  language).
- **Exclusions code-proven:** webapp sim and system pages pass
  `grading="server"`; the control renders only behind
  `shotPending = isClient && …`, so neither scored flow can render
  it; `finishServer` carries no mark reference; and
  **`webapp/app/api/grade/route.ts` at HEAD is byte-identical to its
  pre-W2 state** (`git show 4ec38cc^:…` vs HEAD, `cmp` clean).
- **Defect CYS-1 (S3, hardening) — static cert samples ×6**
  (`gen_certs.py` `sp_section` template; e.g. `files/site/ff1.html`
  `spff1shot`): the handler assigns the mark BEFORE the reveal guard
  inside commit (`spff1shots[i]=v; spff1commit();` — commit returns
  early once revealed, but the assignment has already landed). A
  programmatic click dispatched on the detached Guessing button after
  a Sure reveal silently rewrites the in-memory mark, and the next
  Next-click persists it (`pd_run_ff1` shots[0] "sure" → "guess",
  reproduced in jsdom), so the end-of-run deck filing and saved
  autopsy echo would carry a mark the student never committed at
  reveal. **Not finger-reachable** — the control is wiped from the DOM
  at reveal, so no tap can land on it; the webapp `commitShot`, the
  app `diagShot` (guards `DG.answered` first), and the miss-deck
  drill (guards `mdShot === null` first) all guard before assignment
  and are NOT affected. Fix: one-line guard reorder in the template.

### G5 — Walk the Path
- **Independent recomputation (own script over
  `files/site/walkpath-data.js`):** every segment length equals its
  coordinate Manhattan distance ÷ 2 (31/31); EVERY simple route from
  the remote point to an exit was enumerated and summed — the graph
  contains exactly the authored routes and no hidden others. All keys
  match the appendix: **S1 near 170/70 compliant · variant 190/90
  common-only · far 215/70 travel-only · crow 123** (recomputed
  123.5, stored rounded) · **S2 near 150/60 · workroom 170/110
  common-only · north 265/60 travel-only · crow 112** · **S3 near
  125/65 · far 215/65 travel-only · crow 100**. Orientation = 120 ft.
- **Play (own drive, 22/22):** fresh state — all 3 scored buttons
  disabled with the lock line; a programmatic click on a disabled
  button opens nothing; orientation ignores non-lit segment taps and
  completes at 120; a non-connected segment tap mid-scenario is
  ignored (total stays 0); undo/reset restore totals exactly; totals
  and common subtotals on the face equal segment sums at every tap.
  **Crow key traced:** S1 far trace (215, over the 200 limit) called
  Compliant while the printed crow figure (123) sits under the limit
  → the autopsy names the crow-flight error (the key follows the
  TAPE, never the crow figure) and the far-exit error. S1 variant
  mislabeled "travel" → common-path named. S2 common-only breach
  called compliant → common-path line with NO crow line. S3 compliant
  route called violation → over-call autopsy with both numbers under
  their limits.
- **Tamper observation (S3, estate convention):** pre-seeding
  `pd_wtp_orientation=done` opens the scored set without playing the
  orientation. Device-local self-state (the estate's standing
  convention for local progress); no score, reward, or server state
  is affected. Recorded as found; severity honestly low.

### Cross-cutting
- **Doors:** every Gold door resolves — Lab index (static anchors
  `#lab-egress`, `#lab-wmf-oxygen`, `#lab-wmf-radio`, `#lab-emt`,
  `#lab-radio` all present), games/Play & Practice listings, all six
  cert pages (Daily Board ×6; Watch Me First on ff1/emt; Why Rounds
  on emt only; Walk the Path on fi1/fi2 only — **no CFI door, as
  ruled**), EMT desk, app index/demo, webapp Lab index + QOTD page +
  all four webapp routes (`/daily-board`, `/why-rounds`,
  `/watch-me-first`, `/walk-the-path`) present.
- **Tier behavior:** `tier_scrub` carries visitor stubs for all four
  Gold data files (dailyboard/whyround/watchme/walkpath — census
  fail-closed in the scrubber); webapp Gold pages are server-gated
  (signed-out = locknote + zero data, harness-proven + source-read);
  the Daily Board archive gate verified both ways on the real engine.
- **Streaks & language:** no Gold game writes any streak key (watched
  during every drive: only `pd_gold_w1_*`, `pd_wmf_*`, `pd_wtp_*`
  keys; the Why Round set writes none). No "calibration", no
  pass-prediction language, and no AI-debrief language in any Gold UI
  string (the only "streak" occurrences in Gold pages are the negated
  "No timer. No streak." lines).

## Verdicts
_(per game: designed / built / proven, with commit ids.)_

- **G1 The Daily Board — PROVEN** (W6 play-test above; the W7 fixes
  DB-1/DB-2/DB-3/DB-4 independently re-verified in the W7b recheck
  below — both fixed boards cross-fit clean 16×4 on the shipped data.
  Carried notes, standing: **DB-5 framing variance** — the waterflow
  switch is framed as a sprinkler component (CFI starter + Board 1)
  and as an initiating device (CFI Board 7); each board is internally
  consistent, not fixed, per the W7 brief; and the **device-local
  tamper observation** — a forged `pd_gold_w1_db_state_*` state is
  accepted on-device (self-state only, no server / reward / other
  user; estate convention, not blocking).)
- **G4 The Why Round — PROVEN** (12/12 chains verified byte-for-byte
  against the live bank; all four readout cases driven; WR-1
  independently re-verified fixed in W7b. Carried note, standing:
  **static/app in-flow coverage rides the sidecar packs** — no
  sidecar item carries why-data in v1, so the in-flow hook passes
  items straight through on those surfaces and full 12-item coverage
  there rides the study set; webapp sample in-flow is live with the
  four covered items in its draw.)
- **G2 Watch Me First — PROVEN** (both families driven R1–R4 on
  wrong-answer paths; all teaching lines traced to source; WMF-1
  independently re-verified fixed in W7b. Carried note, standing:
  **coverage = the engine + 2 families** (EMT Oxygen, Radio Ranch
  House); the remaining families are an authoring program, not built
  content.)
- **G3 Call Your Shot — PROVEN** (gate, latest-wins deck order,
  fence, and the grade-route byte-identity all proven; CYS-1
  independently re-verified fixed in W7b — the W6 attack re-driven
  against the real current ff1.html fails, normal flow unchanged.)
- **G5 Walk the Path — PROVEN** (every key independently recomputed
  and traced in play, crow figure proven never keyed. Carried notes,
  standing: **this verdict covers the measurement mode only** — the
  gate-by-gate Egress Path circuit run remains IM-3's separate
  follow-on; and the **device-local tamper observation** — pre-seeding
  `pd_wtp_orientation=done` opens the scored set (device-local
  self-state, estate convention, S3, not blocking).)

- **G1 The Daily Board — designed + built (W1), not yet proven** (proven =
  the W6 independent play-test, incl. the cross-fit audit against
  `hidden_files/gold-games/daily-board-bank.md`). Build facts: content in
  `gen_dailyboard.py` (tmp-build, mirrored to `hidden_files/build-tooling/`),
  ship gate fail-closed (16 unique / 4×4 / rule+cite per group / ≥4 decoys
  with fail-reasons; starters 8 / 2×4). Day law: own constants EPOCH 20746
  (2026-10-20 UTC) · STEP 37; pick proven identical across site/app/webapp
  data (byte-equal payloads; harness in `hidden_files/build-tooling/
  dailyboard_harness.mjs`, 34/34: clean solve, one-away, 4-mistake ending
  with all rules printed, resume, starter, PLUS archive gate, share text
  with no score/time, zero streak-key writes, no timer code). Surfaces:
  static `daily-board.html` + `dailyboard.js` + `dailyboard-data.js`; app
  `daily-board.html` + byte-identical engine + DBM PD-KEYED span in
  `data.js` (archive rides the same bank data with the PLUS tier check in
  the engine — no separate DBP span); webapp `/daily-board` route (server
  gate: signed-out = locknote + zero board data; archive boards serialize
  only for PLUS). Bake discipline: `tier_scrub` learned
  `dailyboard-data.js` (visitor = stub, member = today's board only per
  cert at its true index + starters, PLUS = full) and `build_all.py`
  scrubs it. Doors landed: static index + games.html + all six cert pages
  (via `gen_certs.py` SHORTSEC card, per-cert LAB-13) + app index + app
  demo + webapp QOTD page + webapp Lab index. Pipeline note: the W1
  end-of-build `build_all.py` run passed every step through gen_lab and
  stopped at **site qa** on 5 pre-existing `buy.html` same-page anchor
  failures (`#item-ff1-guide`, `#item-fi1-guide`, `#item-emt-guide`,
  `#item-guides-bundle`, `#item-plus`) — files outside the W1 change set
  (buy.html on disk is byte-identical to HEAD; the failure predates W1 and
  belongs to the buy/IA lanes; not fixed here). App tests run standalone:
  142/142. **Vault note for the coordinator:** the app DBM span follows
  the LABM pattern in the sources, but `vault_bake.mjs`'s KEYED /
  MEMBER_DATASETS lists do not yet name DBM, so a baked app would carry
  DBM in plaintext until the vault lists learn it — same wiring step
  LABM/LABP once needed; flagged, not silently left. **WIRED in
  mini-window W5.5 (commit `ca822e1`)** — DBM now named in
  `vault_bake.mjs`'s KEYED + MEMBER_DATASETS; see the W5.5 section
  below for the verification evidence.

## Fix pass — W7 gold defect fixes (2026-10-19, fixer built none of the originals)

All seven W6 defects fixed at the generator level (`hidden_files/build-tooling/`
mirrors, kept byte-identical with the `~/workspace/tmp-build/` working copies);
emitted data/pages regenerated through the generators only, never hand-edited.
DB-5 and the two device-local tamper observations were NOT touched, as briefed.
Pipeline (`build_all.py`) NOT run — known foreign failures in other lanes;
stated here rather than run into their work.

- **DB-1 (S2) — FF1 Board 7, Group 4:** item "Spanner wrench" swapped for
  **"Increaser"**. Grounds: the swap (not a rule widening) keeps the printed
  rule ("fittings change size, direction, or split") exactly as the play-test
  cleared it for the other three items; the increaser is from the FF-I bank's
  own adapter family — ff1-075's verified explanation names it ("an increaser
  steps it up") — a pure size change, satisfying the rule as written. Cross-fit
  re-verified on the emitted board (all 16 items × all 4 rules): the increaser
  is not a nozzle/applicator (not end-of-line discharge hardware), not a stream
  pattern (no water shape), not a hose line by job (it is a fitting, not a
  line); the other 15 items are unchanged from the play-test's cleared read.
  Appendix regenerated.
- **DB-2 (S2) — FI1 Board 9:** BOTH legs used. (1) Item swapped:
  "Storage inside a stair enclosure" → **"Combustible storage kept in a boiler
  room"** — a §315-family storage prohibition (combustible storage in equipment
  rooms) that names no egress component, so it cannot read as exit obstruction.
  (2) Both rules reworded so the printed rules themselves carry the distinction
  the old decoy note keyed on citations alone: Storage now enumerates its
  breaches (equipment room where storage is prohibited / too close to sprinkler
  deflectors or ignition sources / piled high without a permit — the Ch. 31 /
  §315 family); Exit now enumerates egress-component failures (a door locked or
  wedged open, a corridor choked with stock, a sign dark — the Ch. 10 family).
  Cross-fit matrix re-verified on the emitted board (16 × 4): the boiler-room
  item fits Storage only (not electrical-system/clearance, not an egress
  component, not the cooking line/hood); "Corridor blocked by stock" fits Exit
  only (a choked egress component — none of the Storage rule's enumerated
  breaches); every other item keys to exactly one rule as written. The decoy
  for the new item now targets Cooking hazards (boiler-room heat vs the
  cooking line) with its fail-reason stated in the printed rules' own terms.
  Appendix regenerated, decoy note included.
- **DB-3 (S3) — EMT Board 3:** BVM item "Adult ventilations about every
  5–6 seconds" → **"Adult ventilations about every 6 seconds"**, aligned to
  the live bank's emt-005 key ("Every 6 seconds", ~10/min — the bank is the
  source of truth). Group/rule truth unchanged (still a BVM fact). Appendix
  regenerated.
- **DB-4 (S3) — FI2 Board 7:** Impairment actions source citation
  "2021 IFC §107 / NFPA 25" → **"2021 IFC §901.7 / NFPA 25"** in the generator
  data; appendix regenerated (items themselves were already true).
- **WR-1 (S3) — gen_whyround.py emt-005:** all three masculine tiles corrected
  to the stem's 55-year-old woman — chain tile 1 "She is apneic but has a
  strong pulse — she needs ventilation…", distractor "…the minutes she went
  without breathing", fail tile "…once she is breathing on her own again."
  Regenerated; grep proof on the emitted why-data (site + webapp + app span):
  the three corrected "she" strings present, the three old "he" strings at
  0 hits in all three surfaces. Appendix regenerated.
- **CYS-1 (S3) — gen_certs.py `sp` template:** the shot handler now guards
  BEFORE assignment — `function {S}shot(v){if({S}fb||{S}whyBusy)return;
  {S}shots[{S}i]=v;{S}commit();}` — the same reveal guard the webapp
  `commitShot`, app `diagShot`, and miss-deck drill already carry ({S}fb is
  the template's revealed flag). All six cert pages regenerated through
  gen_certs.py (each page's diff = exactly that one handler line; qotd pages
  regenerated byte-identical). Proof: the play-test's exact repro re-driven
  in the tmp-build jsdom rig against the real regenerated ff1.html — pick →
  Sure mark (commit + reveal) → programmatic click on the detached Guessing
  button → Next persists: in-memory mark stays "sure", persisted
  `pd_run_ff1` shots[0] = "sure" (10/10 checks); control case pick →
  Think-so → reveal unchanged, echo intact.
- **WMF-1 (S3) — gen_watchme.py oxygen sourceBasis:** trimmed per the
  coordinator's approved spec correction to cite only what the script teaches:
  "(items emt-005, 008, 009)" (was "emt-002, 003, 005, 008, 009"); the
  NREMT/NHTSA skill-sheet-structure half of the basis is unchanged.
  Regenerated; old basis string at 0 hits in site data, webapp data, app
  span, and appendix; new string present in all.

**Verification tallies (W7):** generator gates green — gen_dailyboard (6 certs ·
60 boards · 960 items), gen_whyround (12 items · 50 chain / 36 distractor /
36 fail tiles), gen_watchme (oxygen + radio, both gate-green). All five builder
harnesses re-run via the tmp-build jsdom rig (copies byte-identical to the repo
harnesses): Daily Board **34/34** · Call Your Shot (W2) **91/91** · Why Round
(W3) **35/35** · Watch Me First (W4) **36/36** · Walk the Path (W5) **53/53**.
Webapp build green (`next build`, exit 0) — webapp data files changed
(dailyboard / whyround / watchme). Targeted repros: DB-1 and DB-2 boards
cross-fit clean (above); CYS-1 attack fails with normal flow unchanged
(above); WR-1 / WMF-1 grep proofs (above).

## Recheck — W7b independent spot-recheck of the W7 fixes (2026-10-19, rechecker built none of the Gold games and fixed none of the defects)

Scope: commit `6694776` only. Every check below was re-derived by the
rechecker from the SHIPPED data/pages — no fixer claim was taken on
trust. Nothing was fixed in this window; findings + record only.

- **DB-1 — CONFIRMED.** From shipped `files/site/dailyboard-data.js`
  FF1 Board 7: "Spanner wrench" at **0 hits in the entire shipped
  board payload**; Group 4 "Adapters & appliances" =
  Increaser / Reducer / Double-female adapter / Gated wye, and its
  rule is **byte-identical to the pre-fix rule** ("These fittings
  change size, direction, or split of a hose line" — the fix swapped
  the item, not the rule; pre/post diff of the board shows Group 4's
  item list as the ONLY change on the board). Full 16×4 cross-fit,
  rechecker's own judgment, item vs every rule as written: every
  nozzle is end-of-line discharge hardware only (not a pattern, not
  a line, not a fitting); every stream pattern is water in the air
  only; every hose line is named by its job only (the high-rise pack
  is a line, not a fitting); Reducer / Double-female / Gated wye
  satisfy the adapter rule as the play-test already cleared them;
  **Increaser satisfies exactly one rule — a pure size change** (it
  is not discharge hardware, not a water shape, not a hose line).
  16/16 items key to exactly one rule. **Cross-fit clean.** The same
  payload parses **identical** in `webapp/lib/dailyboard-data.ts` and
  in the app DBM span (the one "Spanner wrench" string elsewhere in
  `files/app/data.js` is a Lab gear item, id `spanner`, in a
  different dataset — not the Daily Board).
- **DB-2 — CONFIRMED.** From shipped data, FI1 Board 9: new item
  **"Combustible storage kept in a boiler room"** present in Group 2
  (×2 — group + decoy), "Storage inside a stair enclosure" gone;
  BOTH rules reworded on the face — Storage now enumerates its
  breaches (equipment room where storage is prohibited / too close
  to sprinkler deflectors or ignition sources / piled high without
  a permit), Exit now enumerates egress-component failures (a door
  locked or wedged open, a corridor choked with stock, a sign dark);
  pre/post diff shows only Groups 2+3 and the one decoy changed.
  Full 16×4 cross-fit, rechecker's own judgment: **"Corridor blocked
  by stock" keys Exit only** — it matches none of the Storage rule's
  enumerated breaches (not an equipment room, not deflector or
  ignition proximity, not high-piled storage), and it is literally
  the Exit rule's "corridor choked with stock"; **the boiler-room
  item satisfies exactly one rule as written** — Storage (combustible
  storage in an equipment room where storage is prohibited), not
  Electrical (no electrical system or clearance), not Exit (a boiler
  room is not an egress component — no door/corridor/sign in the
  item), not Cooking (no cooking line or hood; the new decoy records
  exactly this surface similarity and its fail-reason). The remaining
  14 items each key to exactly one rule as written (incl. the
  deliberate look-alikes: blocked electrical panel → Electrical,
  its clearance being the electrical rule's own term, not an egress
  component; extension cord through a doorway → Electrical, none of
  Exit's enumerated component failures; combustibles next to
  ignition sources → Storage, enumerated there verbatim). 16/16.
  **Cross-fit clean.**
- **DB-3 — CONFIRMED.** Shipped EMT Board 3, BVM group item reads
  **"Adult ventilations about every 6 seconds"** (old "5–6 seconds"
  at 0 hits, site + webapp + app DBM span). The live bank item was
  read directly: `webapp/data/questions/emt.json` emt-005 key =
  options[answerIndex 0] **"Every 6 seconds"**, explanation "one
  breath every 6 seconds" (~10/min). Board wording matches the key.
- **DB-4 — CONFIRMED.** Shipped FI2 Board 7, Group 1 "Impairment
  actions" cite reads **"2021 IFC §901.7 / NFPA 25 — impairments"**
  on site, webapp, and the app DBM span; the pre-fix string
  "2021 IFC §107 / NFPA 25" is at **0 hits** in the board payload on
  all three (§107 strings elsewhere in `files/app/data.js` are
  unrelated bank distractor options, not this item). Rule text and
  items unchanged from the play-test's true read.
- **WR-1 — CONFIRMED.** Emitted why-data parsed per surface (site
  `whyround-data.js`, webapp `whyround-data.ts`, app WRM span) and
  emt-005's tiles read individually: the three corrected strings are
  present on all three surfaces — chain tile 1 "She is apneic but
  has a strong pulse — she needs ventilation…", distractor "…the
  minutes she went without breathing", fail tile "…once she is
  breathing on her own again." — and the three old he/him tile
  strings (extracted from the pre-fix file, not from the fix entry)
  are at **0 hits on all three surfaces**; no he/him pronoun remains
  in any emt-005 tile (chain + distractors + fails). Pronouns now
  match the item's stem (55-year-old woman, "ventilating her").
- **CYS-1 — CONFIRMED.** The play-test's exact attack re-driven in
  the rechecker's own jsdom rig (`/tmp/w7b_cys.cjs`, tmp-build rig)
  against the REAL current `files/site/ff1.html`: item 1 completed
  with a **Sure** mark → reveal landed ("You said: Sure") → the
  Guessing button (verified detached from the DOM at that point)
  clicked programmatically → in-memory `spff1shots[0]` still
  **"sure"**, and after Next persisted the run,
  `pd_run_ff1`.shots[0] = **"sure"** (rig 11/11). Control case in the
  same rig: a normal item (pick → Think so → reveal) flows unchanged
  with its echo intact ("Correct. You said: Think so."). Source:
  all six shipped cert pages AND the `gen_certs.py` template now
  guard before assignment —
  `function sp{S}shot(v){if(sp{S}fb||sp{S}whyBusy)return;{S}shots…=v;…}`.
  (The rig's `pdRenderQOTD is not defined` stderr is the harness
  environment — the QOTD script is not inlined in this rig pattern,
  the same pattern the builders' W2 harness uses; the sample flow
  itself drove clean.)
- **WMF-1 — CONFIRMED.** Shipped EMT oxygen `sourceBasis` read on
  all three surfaces (site `watchme-data.js`, webapp
  `watchme-data.ts`, app WMF span): all three read "…reviewed EMT
  bank **(items emt-005, 008, 009)**…" with the NREMT/NHTSA
  skill-sheet-structure half unchanged; "emt-002"/"emt-003" at
  **0 hits** in the basis — and at 0 hits in the entire shipped
  Watch Me First data on site/webapp and the app WMF span. The Radio
  family's basis ("Built from the Lab's authored ranch-house model
  report (LAB-E)…") is **byte-identical pre/post fix — untouched**.
- **Baselines — ALL REPRODUCED.** The five builder harnesses re-run
  by the rechecker via the tmp-build jsdom rig (each tmp-build copy
  first `cmp`-verified byte-identical to its repo mirror in
  `hidden_files/build-tooling/`): Daily Board (W1)
  **34/34** · Call Your Shot (W2) **91/91** · Why Round (W3)
  **35/35** · Watch Me First (W4) **36/36** · Walk the Path (W5)
  **53/53** — exactly the W6 baseline and the W7 claimed tallies,
  zero failures.

**W7b summary: 7/7 fixes CONFIRMED, 0 refuted.** No new defect found.
The final Verdicts section above is updated accordingly: all five
games now stand **PROVEN**, with the standing carried notes recorded
on the games they belong to (DB-5 framing variance and the Daily
Board device-local tamper observation on G1; the sidecar/study-set
coverage note on G4; coverage = engine + 2 families on G2; Walk the
Path = measurement mode with the circuit run as IM-3's follow-on,
plus its device-local orientation-flag observation, on G5).
