# Implementation Report 118 — Modal containment cure

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `84361f5`
(Increment 117, journey 847/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ execution in the isolated
tree, local-only). Inc117 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–117 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of modal dialogs (`inc118-logs/census-before.txt`):
exactly **one `aria-modal="true"` dialog estate-wide** —
`SignInFilmPopup` (role="dialog", "The Prevention Desk film") —
plus two `aria-modal="false"` non-modal dialogs (DispatchChatBox,
HoverTutor) that already carry Escape + focus handling. The sole
modal moved focus to Close on arm and dismissed on Escape/
backdrop, but had **no Tab containment** (keyboard focus walked
out of the modal into the page behind, contradicting
aria-modal), **no focus restore** on dismiss (focus dropped to
`<body>`), and **no body scroll lock** while presented.

Adjacent censuses checked clean/filed: disclosure
aria-expanded pattern sites correct, nested interactive 0,
focusable-in-aria-hidden 1 (honeypot, tabindex=-1, correct),
heading-in-link 13 (valid card pattern), double-h1 21 all
Kids-fenced, credential autocomplete complete, dangling
aria/label/fragment references 0.

## 2. Cure — Tab containment, focus restore, scroll lock

- While the dialog is armed (presented — J-1 mount-window
  behavior preserved exactly): Tab/Shift+Tab wrap within the
  dialog's visible focusable elements (focus outside the dialog
  is pulled back to first/last), body overflow is locked
  (`hidden`, prior value restored on cleanup), and the element
  holding focus before presentation is captured and refocused
  on cleanup (guarded by `isConnected`). Escape, backdrop
  dismissal, words, and presentation timing unchanged; no new
  copy, claim, or address. 1 source file + journey harness +
  this report.
- Journey pins J-modal-containment (+5, none weakened).

Census after (`inc118-logs/census-after.txt`): modal containment
defects **3 → 0**; non-modal dialogs untouched.

## 3. Verification (logs in `inc118-logs/`)

| Check | Result |
|---|---|
| Journey battery | **852/0** (+5 J-modal-containment; none weakened) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc117 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **1 pre-existing problem** in SignInFilmPopup (set-state-in-effect at the untouched presentation effect, line 202), harness clean |
| ESLint whole-estate | **completed, 112 problems, same set as Inc117** (diff is only that problem's line shift +2 from the added refs) |
| Production build | **exit 0, 558/558 pages**, BOUNDARIES HOLD (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; Tab containment
  itself is exactly what a real keyboard/browser pass would
  confirm). Slappy2 acceptance still owed Inc11–118.

Files changed (1 source file + journey harness + this
report). `inc118-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc118 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): modal containment cured — fresh census found
exactly one aria-modal=true dialog estate-wide (SignInFilmPopup
film dialog; two aria-modal=false non-modal dialogs already carry
Escape/focus handling), and it had no Tab containment (focus walked
into the page behind), no focus restore on dismiss, and no body
scroll lock; while armed Tab now wraps in the dialog, body scroll
locks, and cleanup restores prior overflow and pre-presentation
focus, Escape/backdrop/words/J-1 timing unchanged, no new
copy/claim/address; modal containment defects 3→0, journey 852/0,
data unchanged; tsc exit 0, changed-file ESLint 1 pre-existing
SignInFilmPopup problem, whole-ESLint completed 112 same set as
Inc117, production build exit 0 558/558 (config restored
byte-exact), served smoke 19/0, prerender 17/0; delivery-leak +
gate-posture probes NOT completed (fixed ports 3120/3121 occupied
by other-lane servers) — owed on port-free retry.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–118."

## 5. Filed, not cured

Modal remainder: non-modal dialogs (DispatchChatBox, HoverTutor,
aria-modal="false") intentionally not Tab-trapped — trapping a
non-modal panel would break its pattern; inert background for the
film modal (Tab containment + scroll lock landed instead; inert
would also need the overlay moved out of the app root — not
guessed), Loading-fallback remainder: ERG-drill fallback (ERG fence),
junior-fire-academy Loading… fallback (Kids fence), homepage
QOTD descriptive fallback (not a loading line — no status
role guessed), fallback={null} sites (no visible loading text to
announce — adding copy is a product call), Per-second live-region remainder: none found in census (MiniSim/TheCall/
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

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
