# Implementation Report — Increment 36: journey-audit F1 + provable F4–F7 cures

Dec 23, 2026 · Isolated tree `website-construction-2026-12-19/`, branch
`isolated/integration-2026-12-19`, baseline HEAD `3f4b932` (Increment 35,
verified first-hand before any tree write). Local commit only — no push,
no merge, no deploy, no sends, no spend, no deletions. Authority: Batch 38
item 1 under the Standing Development Authorization, Eric Miller.
Audit cured from: Batch 37 item 3 journey polish audit (Catalog
`1cc4BKl-kVlSgebnjL0P6sxst7sOIGN3q`, report-only at Inc34 `a64935e`).
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree grains elsewhere, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk to
Dispatch dark, ERG quarantine fenced, original-pool gate closed
(`rulingReference` null, untouched), Kids Corner move NOT executed,
Inc28/29 packages NOT attempted, Gemini code not touched.

## 1. F1 (MEDIUM) — cured: "launches" wording

Reproduced first-hand on a fresh production build before the cure
(headless Chrome 159, GATE_ENABLED=0): lesson metadata description read
"… — Body bound — launches." with no DEV/SME label; 152 cards/chips
carried the same label.

- `lib/canonical.ts` `stateLabel("BODY_BOUND")` now returns
  **"Body bound — DEV_ONLY, SME not reviewed"** (single source; renders
  on academies cards, lesson chip, Passport ledger, prev/next cards).
  Prerender proof: 304 occurrences on `/academies` HTML (152 visible +
  152 RSC payload), zero "Body bound — launches".
- Academies index: lede rewritten ("development build … opens here for
  development inspection only, and no lesson is SME-reviewed yet");
  chip now "{bound} of {slots.length} bodies bound — development build,
  SME not reviewed".
- Lesson `generateMetadata` description appends "Development build —
  DEV_ONLY_UNVERIFIED, SME review pending (not reviewed)." — the
  snippet/share-card copy now carries the posture.
- Same DEV/SME sentence appended to metadata descriptions on academies
  index, search, objectives, Passport, remediation.
- Not-integrated lesson face "nothing to launch / this page launches
  it" → "nothing to open / opens it in the development build".
- Tutor site-map's two "bound body that launches / launches it" lines
  → development-build wording (Talk to Dispatch stays dark; copy
  honesty only).

## 2. F4 (LOW) — cured: silent empty states

`CanonicalFlashcards`, `CanonicalScenarios`, `CanonicalExercises` no
longer `return null` on empty; each renders a words-first empty state
in the practice pattern ("Flashcards/Scenarios — none bound yet for
this academy", "Exercises — none bound to this lesson", nothing
substituted, nothing invented). Flashcards/scenarios limbs are latent
(every academy bank binds both today); the exercises limb is live and
now speaks on lessons seating none (probe: FF1-M1-L01 gained the
section; FI2-M1-L01, which seats an exercise, did not).
Audit correction, first-hand: the practice totals line does **not**
promise exercises — at the audit's own HEAD it lists questions /
checks / flashcards / scenarios only. That limb needed no cure.

## 3. F5 (LOW) — cured: internal jargon on learner faces

- Objectives face: internal increment-history sentence removed
  (history lives in implementation reports); counting rule and
  quarantine flagging stay.
- Lesson face: "Delivery guard: learner delivery BLOCKED —
  CLOSURE_ACTIVE …; development inspection allowed (…)" → plain
  words driven by the same verdicts: "Not open to learners yet — the
  public site is closed while this content is in development and
  awaiting SME review. This development build can inspect it;
  inspection is not SME approval." Gate-posture and served-smoke pins
  updated to the plain wording with the same assertion (blocked under
  closure, raw policy string absent).
- Raw flag names off every learner face in scope: Passport page +
  `PassportPractice` + `PassportAcademyProgress` (all three sites) +
  `ResumeTraining` + `FlowMediaPlayer` now render "Not checked by the
  server" / "No credential is awarded", still conditional on the
  boundary values via props (no hardcoded literals — Inc34 F4 contract
  preserved); remediation page/panel, miss-journal, guided FI-I chip
  now "not eligible for scored simulation". Raw flags remain in
  code/data/comments only.
- Passport "S17" → "self-reported dimension record / Self-reported
  dimensions / claimed in the self-report" (lede, card heading, and
  sr-only AT text).

## 4. F6 (LOW) — cured: hardcoded objectives split

Search face no longer hardcodes "43 … 1 …". The index builder counts
`objectivesInBoundBody` / `objectivesInReadingComponent` from the same
`objectivesForSlot` status reader the objectives face uses; new fields
on `LearnerSearchIndex`; search page renders them. Proof: search
body-text SHA-256 identical before/after (`2101206c…`, derived values
render 43/1) while the source echo is gone. Objectives lede verb
agreement made count-dependent ("1 more states" / "N more state").

## 5. F7 (LOW) — cured: zero-state census framing

Academies "0 fail closed" / "0 not integrated yet" chips and Passport
"0 slots awaiting bodies" chip are now conditional (`> 0`), suppressed
at 152/152, code reachable if slots reopen; bound chips state
"of 152 bodies bound — development build". Fail-closed copy itself
retained in code.

## 6. F2 + F3 (MEDIUM) — FILED, not cured (Eric/policy choices)

- **F2** XP finalizes with zero answers / zero items / quarantined
  body: earning-rule choice (require ≥1 answered item vs reframe as
  visited marker; quarantine suppression) is Eric/policy. Untouched;
  journey pin J-journey-polish.6 holds the filed state exact.
- **F3** Legacy faces (home, flashcards, sample practice) carry no
  DEV_ONLY/SME label; DevRibbon conditional on auth mode and about
  payments only: form/placement is Eric's design call. Untouched;
  same pin.
- K1 home dead doors and R1/R2 ruling items: not re-filed, unchanged.

## 7. Verification (logs in `inc36-logs/`)

Playwright headless before/after on fresh production builds
(GATE_ENABLED=0, headless Chrome 159), 10 faces, **0 page errors both
runs**; body-text diffs fully accounted
(`inc36-logs/body-text-diff-accounting.txt`):

| Face | Len before→after | Accounted diff |
|---|---|---|
| /academies | 22858→25643 (+2785) | 152× LAUNCHES→DEV_ONLY, SME NOT REVIEWED; lede; chips (zero chips gone); ResumeTraining plain flags; metadata +DEV sentence |
| /academies/FF1-M1-L01 | 19323→19507 (+184) | label; delivery plain words; +exercises empty state; metadata cured |
| /academies/FI2-M1-L01 | 13351→13263 (−88) | label; delivery plain words; metadata cured (exercise seated, no empty state) |
| /academies/search | 2520→2520 (0) | **body SHA identical** — derived 43/1 renders same; metadata +DEV sentence |
| /academies/objectives | 20914→20759 (−155) | increment-history sentence removed; metadata +DEV |
| /academies/passport | 101885→100019 (−1866) | 152× label; plain boundary chips; zero chip gone; S17→self-reported |
| /academies/remediation | 3153→3160 (+7) | plain flags; metadata +DEV |
| /profile/miss-journal | 2947→2950 (+3) | plain flag |
| guided FI-I | 8836→8839 (+3) | plain flag |
| / home control | 4769→4769 (0) | SHA identical |

Full regression on the after build, all exit 0:

| Check | Result |
|---|---|
| Production build (before + after) | exit 0 ×2, 558 pages, BOUNDARIES HOLD |
| Journey battery | **443/0** (+7 J-journey-polish; 5 pins updated to cured wording, none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND |
| Gate posture probe | ALL POSTURES AS SPECIFIED |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 (gate-on signed-out 401) |
| tsc --noEmit | 0 |
| ESLint full tree | **21 (17E/4W, 12 files) — zero new** vs Inc35 |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical before/after and to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`.
- Holds intact: zero `origpool:` in prerendered academies faces;
  gate-on signed-out 401.
- Orphaned `next-server` processes on ports 3120–3123 (probe pattern)
  killed; ports verified clear. No check weakened or skipped; the two
  probe pins that quoted the old delivery wording were updated to
  assert the plain wording plus absence of the raw policy string.
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP and server-log evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 12–36.

Files changed (22 source + report): `lib/canonical.ts`,
`lib/learner-search.ts`, `lib/learner-search-index.ts`,
`lib/tutor/site-map.ts`, academies index/lesson/search/objectives/
passport/remediation/guided-FI-I pages, miss-journal page,
`CanonicalFlashcards/Scenarios/Exercises`, `PassportPractice`,
`PassportAcademyProgress`, `ResumeTraining`, `RemediationPanel`,
`FlowMediaPlayer`, journey harness (+7 pins, 5 updated),
gate-posture + served-smoke probe pins, plus this report.
`inc36-logs/` untracked, as prior increments.

## 8. Holds

SME 0/152 tree · DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false ·
Talk to Dispatch dark · ERG quarantine fenced · FO1 recovered set
untouched · original-pool gate closed (`rulingReference` null,
untouched) · pricing DEFERRED, nothing re-priced · untracked tree
items preserved unstaged · no push/merge/deploy; this tree's HEAD is
local-only.
