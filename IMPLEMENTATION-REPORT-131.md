# Implementation Report 131 — Toggle-reveal checkout note state

Date: Dec 25, 2026. Tree: `~/workspace/website-construction-2026-12-19/`,
branch `isolated/integration-2026-12-19`, baseline HEAD `8a1ada4`
(Increment 130, journey 912/0) verified first-hand before any edit.
Authorization: Eric Row 21 yes (Inc60+ website construction scope,
local-only). Inc130 §5 remainder was all filed/Eric-gated,
so this class came from a fresh census, verified first-hand
before curing, as Inc92–130 did.
Local commit only — no push, no merge, no deploy, no spend, no
deletions, no permission changes. Posture unchanged:
CLOSURE_ACTIVE, DEV_ONLY_UNVERIFIED, SME 0/152 tree grain (416
objectives / 12 lessons / 0 tree bodies — three grains, never
collapsed), pricing DEFERRED, scoredSimulationEligible:false, Talk
to Dispatch dark, ERG quarantine fenced, FO1 70 governs / 165
candidate only, Kids Corner entangled filed not executed, F2/F3
untouched, seating/bank-of-record untouched.

## 1. Audit — verified first

Fresh census of toggle-reveal buttons — onClick toggles a
`show*` state revealing a note/panel, Kids/ERG fenced
(`inc131-logs/census-before.txt`): exactly **2** in-scope
buttons carried no `aria-expanded`. BuyButton's note-action
Buy button and GiftForm's note/window-action Give button each
toggle their checkout note (`setShowNote((s) => !s)`) with no
expanded state and no `aria-controls`, and the revealed note
spans carried no id — a screen-reader user got no indication
the tap had revealed (or hidden) anything, and no programmatic
link from button to note. The standing correct pattern is
TheCall's Fact sheet toggle (`aria-expanded={showRef}` +
conditional `aria-controls`), likewise InterviewHistory and
HamburgerMenu; the Inc54 census pin counted 10 aria-expanded
sites estate-wide, all paired.

Adjacent classes checked in the same census and found already
correct or filed: aria-controls pairing 10/10, selected-class
buttons (SizeUp visited state already sr-only "(read)"),
active links 0 bare, nav landmarks 108/108 labeled,
select/textarea/date/range labeling, own-data autocomplete,
role=tab/menu/switch 0, positive tabIndex 0. One-way reveals
(GiftForm attest note, DeleteAccount/MissJournalControl
open-only buttons) are not toggles and were filed, not cured.

## 2. Cure — expanded state only

- Both toggle buttons gained `aria-expanded={showNote}` and
  `aria-controls={showNote ? noteId : undefined}` (conditional,
  so never dangling), matching TheCall/InterviewHistory.
- Every revealed note variant gained `id={noteId}` — Buy 2/2
  (config-alert + launch note), Gift 3/3 (config-alert, launch
  note, window note) — with per-instance `useId()` ids
  (InterviewHistory pattern), so repeated BuyButtons on one
  page never collide. Button words, note words, toggle
  behavior, checkout logic, and pricing unchanged; no new
  copy, claim, or address. 2 source files + journey harness +
  this report.
- Journey pins J-note-toggle (+5, none weakened); 1 prior
  census pin updated to the cured count (J-expanded-controls.1
  sites 10→12, paired 10→12, same assertion).

Census after (`inc131-logs/census-after.txt`): toggle-reveal
buttons without expanded state **2 → 0**.

## 3. Verification (logs in `inc131-logs/`)

| Check | Result |
|---|---|
| Journey battery | **917/0** (+5 J-note-toggle, none weakened; 1 prior census pin updated 10→12) |
| Canonical route check | ALL CHECKS PASSED, census 152/152 bound |
| Practice-state | 65/0 |
| Delivery Guard | 33/0 |
| Miss-journal | 46/0 |
| Engines | PASS, 48/48 |
| Ingestion gate | 18/0/0 |
| Unified gate | 15/0 |
| check-site-map | log identical to Inc130 (exit 1 by design, 48 stale) |
| tsc --noEmit | **exit 0** (heap-capped 768 MB) |
| ESLint changed files | **exit 0, 0 problems** (3 files) |
| ESLint whole-estate | **completed, 112 problems, log identical to Inc130** |
| Production build | **exit 0, 558/558 pages** (single-worker temporary config `cpus: 1`, heap 1024 MB; `next.config.ts` restored byte-exact SHA `e8b6ad3a…`, git clean) |
| Served smoke | **19/0** |
| Prerender-warning probe | **17/0** |
| Delivery leak probe | **NOT completed** — EADDRINUSE fixed port 3120 (other-lane server, not killed); owed on port-free retry |
| Gate posture probe | **NOT completed** — port 3121 same occupancy; owed on port-free retry |

- **No content bytes changed**: `git status` clean under
  `webapp/data/` (235 files; standing manifest pin
  `9943d190…a32426d` carried, not recomputed this increment).
- **Browser/real-device/screen-reader NOT TESTED** (source,
  harness, build, and HTTP-probe evidence only; the expanded
  state itself not driven in a browser).
  Slappy2 acceptance still owed Inc11–131.

Files changed (2 source files + journey harness + this
report). `inc131-logs/` untracked, as prior increments.

## 4. Desk Status Board — prepared edit text (not applied)

Card 6: "Inc131 landed locally (isolated tree, no push/merge/deploy;
Eric Row 21 yes): toggle-reveal checkout note state — fresh census
found exactly 2 toggle-reveal buttons without aria-expanded
(BuyButton note-action Buy, GiftForm note/window Give; standing
pattern TheCall Fact sheet); both now aria-expanded + conditional
aria-controls to per-instance useId note ids, all 5 revealed note
variants id'd, words/logic/pricing unchanged, no new
copy/claim/address; toggle-reveal without expanded state 2→0,
journey 917/0, data unchanged; tsc exit 0, changed-file ESLint
exit 0, whole-ESLint completed 112 log identical to Inc130,
production build exit 0 558/558 (config restored byte-exact),
served smoke 19/0, prerender 17/0; delivery-leak + gate-posture
probes NOT completed (fixed ports 3120/3121 occupied by
other-lane servers) — owed on port-free retry.
Browser/device/screen-reader NOT TESTED; Slappy2 acceptance owed
Inc11–131."

## 5. Filed, not cured

Note-toggle remainder: one-way reveal notes (GiftForm attest
note insertion announcement, DeleteAccount/MissJournalControl
open-only buttons) and whether the revealed launch note should
also announce via role=status on insertion — announcement
timing/copy calls, not guessed now. Inc130 §5 remainder
carried whole: inert-chip second-archetype selection state,
hydration status announcement timing, other aria-hidden
loading glyphs, skip-target focus outline, other fragment
targets (28), global-error main, reorder end-of-list no-ops +
spoken move-confirmation, bad-email signup generic error,
Twitter-descriptor Kids/ERG string form, og-image asset
absent, og:locale, ErgDrill locked reason (ERG fence),
clipboard failure announcement, form-result non-form-class
lines, error-boundary announcement/focus, modal inert
background, loading-fallback ERG/Kids/homepage-QOTD, Kids
heading skips, practice italic/code markdown, share-card
excluded 14, Kids/ERG OpenGraph/Twitter, viewport themeColor,
CSS scroll regions, form accessible names (27), table
captions, 9 pages without metadata, new-tab announcement,
external same-tab rel, autoCorrect prose, enterKeyHint
non-search, FlowMediaPlayer track default, iframe
sandbox/referrerPolicy, fetchPriority, img loading
Kids/plates/avatar, absent-page fragments, Kids decorative
SVGs, arrow glyphs (648), kids-consent inputMode, site-map 48,
lint remainder, red-token conflict, brand-image 404s, img
width/height 24, autoplay-without-muted, DeleteAccount
autoFocus, div onClick surfaces, contrast. Kids Corner
move/root, F2/F3, seating/bank-of-record, pricing, R-02,
plate E1–E9: policy/Eric-gated, not executed.

## 6. Holds

SME 0/152 tree (416/12/0) · DEV_ONLY_UNVERIFIED ·
scoredSimulationEligible:false · Talk to Dispatch dark · ERG
quarantine fenced · FO1 recovered set untouched · original-pool
gate closed · pricing DEFERRED · Kids Corner move not made · F2/F3
filed uncured · untracked tree items preserved unstaged · no
push/merge/deploy; HEAD local-only.
