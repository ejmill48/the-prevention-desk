# Implementation Report 116 — Ticking live-region cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `d5cf595`
(Increment 115, journey 837/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ isolated-tree scope); the
Inc115 §5 remainder was all filed/Eric-gated, so this class came
from a fresh census, verified first-hand before curing, as
Inc92–115 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of ticking countdown/elapsed text inside
`aria-live="polite"` regions (`inc116-logs/census-before.txt`):
exactly **5 sites** estate-wide. The standing correct patterns
were already in the tree: QuizEngine's timer is
`aria-live="off"` (readable on demand, never announced per
second) and GuidedBreathing announces the phase label politely
while its seconds are `aria-hidden`. The 5 defects:

- `IbcQuiz`: countdown `<p aria-live="polite">`, decrementing
  every 1000 ms — announced every second.
- `LabLabeling`: `labprompt` polite region whose prompt text
  embedded `ceil(timedLeft)s`, interval 250 ms.
- `LabSequencer`: same shape, timed seconds inside the polite
  step prompt.
- `BottleGame`: `labprompt` polite region embedding
  `ceil(workNow.left)s left`, 100 ms work-clock tick.
- `OralBoardRecorder`: whole recording block `aria-live="polite"`
  containing `formatPosition(elapsed)` (250 ms tick) and the
  Pause/Stop buttons.

Excluded, verified: MiniSim/TheCall/AssessmentInterview/
PhotoIdDeck clocks (not in live regions), ErgWalk/PumpPanel
score status (does not tick; ErgWalk ERG-fenced), GuidedBreathing
(already split), QuizEngine (already `aria-live="off"`).

## 2. Cure — timers off, state announcements preserved

- IbcQuiz countdown: `aria-live="polite"` → `"off"` (QuizEngine
  pattern verbatim).
- LabLabeling/LabSequencer: timer prefix split into its own
  `aria-live="off"` span; the prompt/step text stays in an
  `aria-live="polite"` span, so new-part/step announcements are
  preserved and only the per-second tick stops announcing.
- BottleGame: work seconds split into `aria-live="off"` span;
  label and rate stay polite.
- OralBoardRecorder: live region narrowed from the whole block
  to the Recording/Paused status span (polite); elapsed span is
  `aria-live="off"`; buttons leave the live region.
- Visible words unchanged at every site; no new copy, claim, or
  address. Diff: 5 component files + journey harness + this
  report.
- Journey pins J-ticking-live-regions (+5, none weakened), one
  per site.

Census after (`inc116-logs/census-after.txt`): **ticking
countdown/elapsed in polite live regions 5 → 0**.

## 3. Verification (logs in `inc116-logs/`)

| Check | Result |
|---|---|
| Journey battery | **842/0** (+5 J-ticking-live-regions; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc115 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | 1 pre-existing problem in IbcQuiz (set-state-in-effect at the untouched submit effect, line 112); other 5 changed files exit 0, 0 problems |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc115** |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; the live-region
  behavior itself is exactly what a screen reader would confirm).
  Slappy2 acceptance still owed Inc11–116.

Files changed (5 component files + journey harness + this
report). `inc116-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc116 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): ticking live-region cured — fresh census found
5 countdown/elapsed displays inside aria-live polite regions
announcing every second (IBC quiz timer, LabLabeling and
LabSequencer timed prompts, BottleGame work seconds, oral-board
recorder elapsed with buttons inside the live region); timers are
now aria-live off spans (QuizEngine pattern) while prompt/step/
label/rate/recording-status announcements stay polite, visible
words unchanged, no new copy/claim/address; ticking polite live
regions 5→0, journey 842/0, data unchanged; tsc exit 0,
changed-file ESLint 1 pre-existing IbcQuiz problem (other 5 files
clean), whole-ESLint completed 112 identical to Inc115,
production build exit 0 558/558 (config restored byte-exact),
served smoke 19/0, prerender 17/0; delivery-leak + gate-posture
probes NOT completed (fixed ports 3120/3121 occupied by
other-lane servers) — owed on port-free retry.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–116."

## 5. Filed, not cured

Per-second live-region remainder: none found in census (MiniSim/TheCall/
AssessmentInterview/PhotoIdDeck clocks are not in live regions;
GuidedBreathing already splits phase label from seconds; ErgWalk/
PumpPanel score status does not tick — ErgWalk ERG-fenced regardless),
Kids prerender heading skips (4: coloring, lessons, library,
stories h1→h3 — Kids fence), practice-text italic/code markdown
(single `*` is multiplication/footnote-ambiguous and backticks
census zero in the recovered banks — bold-only was the verified
defect; not guessed), excluded share-card remainder
(14: junior-fire-academy consent 1, profile miss-journal private
2, academies DEV_ONLY faces 11 — public share card is a product
call), Kids form-control name (1, Kids fence), controls without
id (name would need an invented identifier — not guessed), Kids
OpenGraph image type/url/type+siteName/Twitter alt (26 bare sites
each, Kids fence), ERG same four (2 bare sites each, ERG fence),
layout OpenGraph url (no layout canonical; a layout url would
misclaim fallback pages), viewport themeColor export (manifest
theme_color `#B3271E` has no matching layout viewport export —
chrome-color/design call, not guessed), CSS-class scroll regions
(`.tutor-log` — Talk to Dispatch dark fence; `.fc-face` flashcard
faces — aria-hidden flip pattern; `.cert-menu`/`.certbar` —
focusable children carry keyboard access; `.ob-rubric-wrap`/
`.ob-deck` — no JSX usage found, dead CSS), form accessible names
(27 forms unnamed — form-landmark naming is a rotor-noise/product
call), visible table captions (copy/design call; region naming
already carries the name), 9 pages without metadata export
(forgot-password, lab/studio, profile + 6 profile children —
client components, layout-wrapper + title copy call), new-tab
announcement copy on the 14 non-SocialFollow anchors
(visible/aria copy call, not guessed), external same-tab link rel
(no rel needed same-tab), autoCorrect on prose/search inputs,
enterKeyHint on non-search inputs (form-flow call), FlowMediaPlayer
captions track without `default` (descriptive-captions-not-
transcript labeling makes default-on a product call, not guessed),
iframe sandbox/referrerPolicy (behavior/security call),
fetchPriority on eager hero images (LCP call), img loading
remainder: Kids 6 (Kids fence) + InspectionGame/KnotGame/TicScene
scene plates and ProfilePhoto avatar (position-dependent),
absent-page fragment links + `/profile#ask-the-desk` (Inc94 §5),
Kids decorative SVGs (8), ERG-drill breadcrumb pair (ERG fence),
WellbeingW4Draft row + success legacy tab rows (correctly
unchanged, Inc53), Kids Corner generic-div aria-labels (5) +
breadcrumb separators (61 bare) + grid required-children + Kids
selected/correct state, arrow glyphs (648, design call), ErgWalk
right/wrong closer (ERG fence), kids-consent email inputMode
(1 site, Kids fence), site-map 48, lint remainder 21
(app+components; 112 at `eslint .` grain), red-token conflict
(#B3271E vs #C1272D), brand-image 404s, img width/height missing
on 24 (intrinsic heights not measurable in isolated copy — brand
files absent; not guessed), hero/popup video autoplay-without-muted
(behavior/design call, not changed), DeleteAccount autoFocus
(1 site — focus-management behavior call), div onClick surfaces
(FlashcardsPlayer card, InspectionGame zoom, HoverTutor scrim,
Kids coloring stage — interaction-pattern/Kids calls), contrast:
unchanged, Eric/design/product scope. Kids Corner move/root,
F2/F3, seating/bank-of-record, pricing, R-02, plate E1–E9:
policy/Eric-gated, not executed.

## 6. Holds

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
