# Implementation Report 60 — Signup group and field hints wired as aria-describedby (4 sites)

Date: Dec 24, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `97e6cce`
(Increment 59) verified first-hand before any edit; tree clean apart
from preserved untracked items (SLAPPY2-ACCEPTANCE/, inc11-logs/,
incoming/increment-12-inc03r2-bank/ gate-rejected untouched, prior
inc*-logs/). Authorization: Eric Row 21 yes Dec 24, 2026 18:45 PST,
verbatim "Row 21: Yes — Inc60 runs in the isolated tree." (relayed
Slappy). Local commit only — no push, no merge, no deploy, no spend,
no deletions, no permission changes. Distinct Row 2 acceptance
packages NOT authorized, not built.
Posture unchanged: CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree
grain (416 objectives / 12 lessons / 0 tree bodies — three grains,
never collapsed), pricing DEFERRED (nothing re-priced),
scoredSimulationEligible:false, Talk to Dispatch dark, ERG quarantine
fenced (HM_AWARENESS-M2-L02, 5 items, not rewritten), FO1 70 governs /
165 candidate only, original-pool gate closed, Kids Corner entangled
filed not executed (move NOT made), journey-audit F2/F3 untouched
(Eric/policy), seating/bank-of-record untouched, heading-order 13 /
site-map 48 / lint-21 / brand 404 / contrast untouched (filed, not
guessed).

## 1. Audit — reproduced first

Inc59 filed: hint text under the new grouped controls (the cite
paragraphs inside the signup fieldsets) is not wired as
`aria-describedby` on the group; it remains readable in browse order
only. Census (`inc60-logs/census.py`, `census-before.txt` from
baseline HEAD bytes): **aria-describedby estate total 6, signup 0** —
the six existing sites are reader/flashcard/scenario/exercise
prompt association, the estate pattern of record; signup's four
always-present hints had no association:

- exam fieldset hint ("One question, on purpose … Pick every one
  you're working toward.")
- exam-date input hint ("Set the date and the first thing on your
  profile is a study plan …")
- desk-interest fieldset trailing hint ("No products exist for
  these desks yet … Nothing to buy, nothing charged.")
- Sprint fieldset trailing hint ("The Sprint Challenge is not on
  sale yet and joining charges nothing …")

Two further cite notes inside the desk/Sprint fieldsets render only
conditionally (`fromInterest` / `fromSprint`); wiring those as
describedby would dangle when absent, so they carry no describedby —
counted, deliberate.

Rendered before-proof (fresh production build, GATE_ENABLED=0, exit
0, 558 pages, BOUNDARIES HOLD; signup step-through probe, adult test
values entered locally, nothing submitted, headless Chrome 159,
0 page errors): step 2 rendered **describedby=none on all 3
fieldsets and the exam-date input**, geometry and body text captured
(`inc60-logs/signup-step-before.json`).

## 2. Cure — semantics only, visible copy unchanged

- Each of the three signup fieldsets gains
  `aria-describedby="signup-{exam,desk,sprint}-hint"` and its
  always-present hint paragraph gains the matching `id`.
- The exam-date input gains
  `aria-describedby="signup-exam-date-hint"`; its hint paragraph
  gains the matching `id`.
- No label, legend, hint text, href, order, handler or visible copy
  changed; conditional cite notes untouched (no dangling reference).

Census after (`inc60-logs/census-after.txt`): **aria-describedby
estate 6 → 10, signup 0 → 4, all four hint ids present**.

After (fresh production build, same probe): **all 4 describedby
resolve to their hint text**; body text SHA identical
(`6ae21cc7…`, 3,167 chars); **geometry exact** — group heads,
cert-checks blocks, submit Y and scroll height identical to before.

## 3. Verification (logs in `inc60-logs/`)

| Check | Result |
|---|---|
| Production build (before + after) | exit 0, 558 pages, BOUNDARIES HOLD |
| Signup step-through probe | before describedby none ×4 → after 4/4 resolved; body SHA + geometry identical; 0 page errors |
| Journey battery | **563/0** (+5 J-hint-describedby, incl. census pins estate 10 / signup 4; none weakened; F2/F3 pin untouched) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| Delivery leak probe | NO LEAKS FOUND (shipped script, after build) |
| Gate posture probe | ALL POSTURES AS SPECIFIED (shipped script, after build) |
| Served smoke | 19/0 |
| Prerender-warning probe | 17/0 |
| check-site-map | 48 problems, problem set identical to Inc59 (exit 1 by design, check unmodified) |
| tsc --noEmit | 0 |
| ESLint (app+components+lib) | **21 (17E/4W) — zero new** (problem keys identical before/after) |

- **No content bytes changed**: SHA-256 manifest of all 235 files
  under `webapp/data/` identical to the standing pin
  `9943d190d750fae11b342ad7769068e08621ebac01fb4eccf351cc290a32426d`
  (verified before and after, `inc60-logs/data-pin-*.txt`).
- **Browser/real-device/screen-reader NOT TESTED** (headless-Chrome,
  source, build, HTTP evidence only, labeled as such).
  Independent acceptance (Slappy2) still owed for Increments 11–60
  (Inc11 payloads PASS / Build-Journey HOLD as recorded; Row 2
  acceptance packages Inc28–59 still await Eric's distinct yes).

Files changed (1 app file + journey harness + this report).
`inc60-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6 (website increments): replace the Inc59 line with:
"Inc60 landed locally (isolated tree, no push/merge/deploy; Eric
Row 21 yes Dec 24 18:45 PST): signup group/field hints wired as
aria-describedby 4 sites (3 fieldsets + exam-date input),
aria-describedby estate 6→10, journey 563/0, lint 21 zero-new,
build 558 pages, data pin unchanged. Browser/device/screen-reader
NOT TESTED; Slappy2 acceptance owed Inc11–60; Row 2 packages
Inc28–59 still Eric's distinct yes."

## 5. Filed, not cured

- Conditional cite notes (fromInterest/fromSprint) remain
  browse-order only by design (describedby would dangle).
- Wider group-heading structure, Kids Corner generic-div
  aria-labels (5) + breadcrumb separators (61 bare) + WordGames
  typeless letter input (1) + grid required-children + Kids
  selected/correct state, breadcrumb ol/li structure, arrow
  glyphs, auth id-without-name, form error association
  (aria-invalid/aria-describedby), text-changing disclosure
  toggles, success legacy tab rows + WellbeingW4Draft row,
  DataExport aria-disabled span, unnamed InspectionGame aside,
  search-landmark structure, non-table scroll wrappers,
  right/wrong closer + placed chips, SizeUp visited chip, resume
  free-text expiry/end + legacy month values, Years-known,
  credential inputMode, City-State/signature/prior-names/
  reviewer-name purpose tokens, Phone-or-email fields,
  dynamic-route titles, heading-order skips (13), site-map 48,
  lint remainder 21, red-token conflict (#B3271E vs #C1272D),
  brand-image 404s, contrast: unchanged from Inc59 filings,
  Eric/design/product scope.
- Kids Corner move/root, F2/F3, seating / bank-of-record, pricing,
  R-02, plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416 objectives / 12 lessons / 0 tree) ·
DEV_ONLY_UNVERIFIED · scoredSimulationEligible:false · Talk to
Dispatch dark · ERG quarantine fenced · FO1 recovered set untouched ·
original-pool gate closed · pricing DEFERRED, nothing re-priced ·
Kids Corner entangled filed not executed, move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; this tree's HEAD is local-only.
